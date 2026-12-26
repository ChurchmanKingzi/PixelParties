'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Anti Intruder System"
//  Artifact (Reaction, Kosten 2)
//
//  „You must play this card immediately when you draw it, if possible. If you cannot do that, reveal it and shuffle it back into your deck.
//   You cannot activate this card, except through its own effect.
//   Choose any Creature on the board and delete it, ignoring any effects that would prevent that Creature from being chosen or deleted."
//
//  ── ZWANGSSPIEL BEIM ZIEHEN ─────────────────────────────────────────────
//  Die Karte ist nie von Hand aus spielbar (`neverPlayable`, `canActivate: () => false`) und fehlt in jedem Reaktions-/Kettenfenster — sie wirkt NUR über den eigenen
//  Ziehhaken: `hooks.onDraw` (gilt für JEDES Ziehen des Besitzers — Ressourcenphase, Effekte, auch im GEGNERZUG, etwa wenn ein Gegnereffekt ihn ziehen lässt) und
//  `startingHand` (die Starthand zählt als gezogen).
//  „If possible" = drei Bedingungen gleichzeitig: (1) mindestens ein gültiges Ziel — jede aufgedeckte Creature auf dem Brett, AUCH die eigene; (2) das Gold reicht
//  (`_rxCanAfford`: Kreditrahmen, Goldsperre und Gratis-Scopes wie bei jeder Hand-Reaktion); (3) die Hand-Spielsperren (Artefakt-Sperre, Item Lock …) lassen es zu.
//  • Möglich → die Karte wird sofort ausgespielt wie jede Hand-Reaktion (Flug in die Ablage, Kosten, Aufdecken, Gegenreaktionsfenster `_reaktionGespielt`; eine
//    negierte Karte liegt in der Ablage, ohne Wirkung). Dann ist die Wahl ZWANGSWEISE (nicht abbrechbar) und darf die eigene Creature treffen — man kann so gezwungen
//    sein, die eigene zu löschen. Mit genau einem Ziel entfällt die Abfrage.
//  • Nicht möglich → die Karte wird aufgedeckt (alle sehen sie), fliegt ins Deck und das Deck wird gemischt (Distracting Crystal sperrt das Mischen — dann bleibt sie
//    auf der Hand liegen).
//
//  ── „DELETE … IGNORING ANY EFFECTS THAT WOULD PREVENT …" ───────────────────
//  • Wählbarkeit: die Zielwahl läuft mit `ignoreUntargetable`/`ignoreBlinded` und ohne die Nach-Ziel-Fenster (Surprises, Umleitungen) — Unwählbarkeit (Thicket), Taunt, Blendung
//    und Zielschutz zählen nicht. Die eigene Zielliste (`ziele`) ist NICHT `getCreatureTargets`: sie enthält auch Creatures, die nur „wählbar als Creature" oder unwählbar sind.
//  • Löschen: `actionDestroyCard` mit `unaufhaltsam` (überspringt Unzerstörbarkeit, Immunitäten, Wächter, Rettungsfenster) und `loeschend` (Engine, neu): ein LÖSCHEN ist kein
//    Besiegen — Extra Life wird nicht ausgelöst, die „beforeDelete"-Rettung (Cute Hydra) greift nicht, die Karte geht in den Deleted Pile. Sie zählt trotzdem als vom Brett
//    gegangen: ihre Abgangs-/Todeseffekte (`onCreatureDeath`) laufen wie bei jeder anderen Löschung im Engine-Weg. Bleibt: die Erstrunden-Schonung (Spielregel, kein Effekt) —
//    Creatures des geschützten Spielers sind trotzdem gültige Ziele (Spielgestalter 4.12.2026): die Pfeile fliegen, der Effekt prallt ab, die Creature bleibt stehen.
//
//  ── CPU ─────────────────────────────────────────────────────────────────
//  Die CPU wählt die wertvollste GEGNER-Creature (Stufe, HP, ATK); nur ohne Gegner-Ziel trifft es zwangsweise die wertloseste eigene.
//
//  ── BILD ────────────────────────────────────────────────────────────────
//  `play_zone_animation { type: 'anti_intruder_arrows' }` (Client `ANIM_REGISTRY`, Hülle `ppSalve`): goldene Pfeile fliegen in drei Salven aus allen Richtungen durch die
//  Creature, jeder lässt ein Loch zurück; danach (`LOESCHEN_NACH_MS`) verlässt die Karte das Brett.
// ═══════════════════════════════════════════

const CARD_NAME = 'Anti Intruder System';
const ANIM_MS = 1350;              // Länge der Client-Animation (ENDE in app-board.jsx)
const LOESCHEN_NACH_MS = 1050;     // so lange sind die Pfeile unterwegs, bevor die Creature das Brett verlässt (Löcher blenden danach aus)
const ZIEHFLUG_MS = 500;               // Zieh-Animation Deck → Hand (CARD_FLOW_SETTLE_MS der Engine), bevor die Karte ausgespielt wird

/** Gültige Ziele: jede aufgedeckte Creature in einer Support Zone — beide Seiten, ohne Rücksicht auf Unwählbarkeit. */
function ziele(engine) {
  const out = [];
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support' || inst.faceDown || inst.counters?.treatAsEquip) continue;
    if (!engine.isChoosableAsCreature(inst, engine.getEffectiveCardData(inst))) continue;   // ohne Pollution Tokens
    const seite = engine.physicalSide(inst);
    out.push({
      id: `equip-${seite}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip', owner: seite,
      heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst,
    });
  }
  return out;
}

/** Grober Wert einer Creature (CPU). */
function kreaturWert(engine, t) {
  const inst = t.cardInstance;
  const cd = (inst ? engine.getEffectiveCardData(inst) : null) || engine._getCardDB()[t.cardName] || {};
  return (cd.level || 0) * 2 + (cd.hp || 0) / 60 + (cd.atk || 0) / 40;   // stufe-ok: CPU-Wert einer Kreatur
}

/** CPU-Wahl: wertvollste Gegner-Creature; nur ohne Gegner-Ziel die wertloseste eigene. */
function cpuWahl(engine, pi, liste) {
  const gegner = liste.filter(t => engine.kontrolleurVon(t.cardInstance) !== pi);
  const pool = gegner.length ? gegner : liste;
  if (pool.length === 0) return null;
  let best = pool[0], bestV = gegner.length ? -Infinity : Infinity;
  for (const t of pool) {
    const v = kreaturWert(engine, t);
    if (gegner.length ? v > bestV : v < bestV) { bestV = v; best = t; }
  }
  return best;
}

/** Preis wie bei jedem Reaktions-Artifact (Rusting Crystal, Rabatt der Handkopie). */
const preis = (engine, ps, cardName) => engine._rxArtefaktPreis(ps, cardName, engine._getCardDB()[cardName]?.cost || 0);

/** Ist das Ausspielen jetzt möglich („if possible")? */
function moeglich(engine, pi, cardName) {
  const ps = engine.gs.players[pi];
  if (!ps) return false;
  if (engine._handPlayLockedFor(ps, cardName)) return false;
  if (ziele(engine).length === 0) return false;
  const kosten = preis(engine, ps, cardName);
  return kosten <= 0 || engine._rxCanAfford(ps, kosten, cardName);
}

/** Aufdecken, ins Deck fliegen lassen, mischen. */
async function zurueckMischen(engine, pi, cardName) {
  const gs = engine.gs, ps = gs.players[pi];
  const q = engine._rxQuelleFuer(ps, cardName);
  if (!q || q.ausVorrat) return;
  engine._broadcastEvent('card_reveal', { cardName, playerIdx: pi });
  engine.log('anti_intruder_reveal', { player: ps.username, card: cardName });
  await engine._delay(700);
  if (!ps.hand.includes(cardName)) return;            // die Karte hat die Hand schon verlassen (Reaktion auf das Aufdecken)
  const idx = ps.hand.indexOf(cardName);
  const _pilePs = engine.handKartenBesitzerPs(ps, cardName, idx);   // gestohlene Karte: ins Deck ihres Besitzers (EINMAL lesen: der Aufruf verbraucht die Herkunft; mit Platz)
  if (require('./_crystals-shared').shuffleIntoDeckBlocked(engine, pi)
    || (_pilePs === ps && engine.shuffleBackIntoOwnDeckBlocked(pi, { fromHandOrDiscard: true }))) {   // Distracting Crystal / Hatusbal des Gegners: kein Zurückmischen — die Karte bleibt liegen
    engine.log('anti_intruder_stays', { player: ps.username, reason: 'shuffle_blocked' });
    return;
  }
  const _pileIdx = gs.players.indexOf(_pilePs);
  engine._broadcastEvent('play_pile_transfer', { owner: pi, cardName, from: 'hand', to: 'deck', fromHandIdx: idx });
  engine.takeFromPileSync(ps, 'hand', idx);
  await engine._delay(650);
  engine.legeInStapel(_pileIdx >= 0 ? _pileIdx : pi, 'deck', cardName, { mischen: true, quelle: CARD_NAME, still: true });
  engine.log('anti_intruder_shuffled_back', { player: ps.username, card: cardName });
  engine.sync();
}

/** Zielwahl (zwangsweise) + Pfeil-Animation + Löschen. */
async function wirkung(engine, pi) {
  const gs = engine.gs, ps = gs.players[pi];
  const liste = ziele(engine);
  if (liste.length === 0) { engine.log('anti_intruder_fizzle', { player: ps.username }); return; }
  let ziel = liste.length === 1 ? liste[0] : null;
  if (!ziel) {
    const wahl = await engine.promptEffectTarget(pi, liste, {
      title: CARD_NAME, source: CARD_NAME, triggerCardName: CARD_NAME,
      description: 'Choose any Creature on the board. It is deleted — nothing can prevent it.',
      confirmLabel: 'Delete!', confirmClass: 'btn-danger',
      maxSelect: 1, maxTotal: 1, minRequired: 1, exclusiveTypes: true, maxPerType: { equip: 1 },
      cancellable: false,
      ignoreUntargetable: true, ignoreBlinded: true,
      _skipPostTargetReactions: true, _skipSurpriseCheck: true, _callerHandlesSurprise: true,
    });
    const id = Array.isArray(wahl) ? wahl[0] : wahl;
    ziel = id ? liste.find(t => t.id === id) : null;
    if (!ziel) {
      if (engine._aborted) return;
      ziel = cpuWahl(engine, pi, liste);            // keine Antwort (Zeitablauf): die Wahl ist trotzdem Pflicht
    }
  }
  const inst = ziel.cardInstance;
  const name = inst.name;
  const seite = engine.physicalSide(inst);
  // Goldene Pfeile durchlöchern die Creature; die Karte verlässt das Brett, wenn der letzte Pfeil durch ist.
  engine._broadcastEvent('play_zone_animation', {
    type: 'anti_intruder_arrows', zoneType: 'board', owner: pi, heroIdx: -1, zoneSlot: -1, duration: ANIM_MS,
    targets: [{ owner: seite, heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot, cardName: name }],
    originOwner: seite, originHeroIdx: inst.heroIdx, originZoneSlot: inst.zoneSlot,
  });
  engine.sync();
  await engine._delay(LOESCHEN_NACH_MS);
  const noch = engine.cardInstances.find(c => c.id === inst.id && c.zone === 'support');
  if (!noch) { engine.log('anti_intruder_fizzle', { player: ps.username, creature: name }); engine.sync(); return; }
  await engine.actionDestroyCard({ name: CARD_NAME, owner: pi }, noch, {
    unaufhaltsam: true, loeschend: true, sourceOwner: pi, sourceName: CARD_NAME,
  });
  const weg = !(engine.cardInstances.includes(noch) && noch.zone === 'support');
  engine.log(weg ? 'anti_intruder_system' : 'anti_intruder_bounced', { player: ps.username, creature: name, owner: noch.owner });   // Erstrunden-Schonung: abgeprallt
  await engine._delay(ANIM_MS - LOESCHEN_NACH_MS);   // Rest der Löcher-Animation
  engine.sync();
}

/** Ablauf beim Ziehen: ausspielen, wenn möglich, sonst aufdecken und zurückmischen. */
async function beimZiehen(engine, pi, cardName) {
  const gs = engine.gs, ps = gs.players[pi];
  if (!ps || gs.result) return;
  if (!ps.hand.includes(cardName)) return;
  if (!moeglich(engine, pi, cardName)) { await zurueckMischen(engine, pi, cardName); return; }

  const script = module.exports;
  const cardData = engine._getCardDB()[cardName];
  const cost = preis(engine, ps, cardName);
  const rxCast = engine._rxCastPlan(ps, cardName, script) || { casterIdx: null, wisdomCost: 0 };
  const q = engine._rxQuelleFuer(ps, cardName);
  if (!q) return;
  // Hand → Ablage (wie jede Hand-Reaktion), Kosten, Aufdecken.
  engine._broadcastEvent('play_pile_transfer', {
    owner: pi, cardName, from: q.ausVorrat ? 'creation' : 'hand', to: 'discard', asPlay: true, fromHandIdx: q.idx,
    ...engine._rxPileOwnerFlug(pi, cardName, q),
  });
  engine._rxAbgang(ps, q);
  engine.legeInStapel(gs.players.indexOf(engine._rxAblagePs(ps, cardName, q)), 'discard', cardName, { quelle: CARD_NAME, still: true });   // Stapel des permanenten Besitzers
  await engine._rxPay(ps, cost, { cardName });
  await engine._rxPayWisdom(ps, rxCast);
  engine.notePlayedFromHand(pi);
  engine.sync();
  engine._broadcastEvent('card_reveal', { cardName, playerIdx: pi });
  await engine._delay(300);
  engine.log('anti_intruder_played', { player: ps.username, card: cardName });

  // Gegenreaktionsfenster: eine negierte Karte liegt in der Ablage, ohne Wirkung.
  if (await engine._reaktionGespielt(pi, cardName, cardData?.cardType, { casterIdx: rxCast.casterIdx, casterSeite: rxCast.casterSeite, goldCost: cost })) { engine.sync(); return; }

  try { await wirkung(engine, pi); }
  catch (err) { if (!err?._reaktionNegiert) throw err; }   // im Trefferfenster negiert (`_rxTrefferFenster`)
  await engine._rxAufgeloest(ps, cardName, rxCast.casterIdx, { heroOwner: rxCast.casterSeite });
  engine.sync();
}

module.exports = {
  // Nie von Hand spielbar, nie Kettenglied: nur der eigene Ziehhaken wirkt („You cannot activate this card, except through its own effect").
  canActivate: () => false,
  neverPlayable: true,
  activeIn: ['hand'],

  // Hilfen für Tests/Engine.
  ziele, moeglich,

  hooks: {
    /** Gezogen (egal wann, auch im Gegnerzug): sofort ausspielen oder aufdecken + zurückmischen. Nur für die EIGENE gerade gezogene Kopie. */
    onDraw: async (ctx) => {
      const engine = ctx._engine;
      if (!ctx.drawnCard || !ctx.card || ctx.drawnCard.id !== ctx.card.id) return;
      const pi = ctx.playerIdx;
      if (!Number.isInteger(pi) || pi !== ctx.cardOwner) return;
      // Erst die Zieh-Animation (Deck → Hand) zeigen: die Engine synchronisiert normalerweise erst NACH den Ziehhaken — dann erschiene die Karte nie
      // sichtbar auf der Hand und löste sofort aus. Sync + Wartezeit für den Flug (CARD_FLOW_SETTLE_MS der Engine), dann erst ausspielen.
      engine.sync();
      await engine._delay(ZIEHFLUG_MS);
      await beimZiehen(engine, pi, CARD_NAME);
    },
  },

  /** Die Starthand zählt als gezogen. */
  startingHand: {
    async resolve(engine, pi) {
      await beimZiehen(engine, pi, CARD_NAME);
      return null;
    },
  },

  /** CPU: die wertvollste Gegner-Creature (nur ohne Gegner-Ziel die wertloseste eigene). */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'effectTarget' || promptData?.config?.title !== CARD_NAME) return undefined;
    const frei = (promptData.validTargets || []).filter(t => !t.ineligible);
    const w = cpuWahl(engine, promptData.playerIdx, frei);
    return w ? [w.id] : [];
  },
};
