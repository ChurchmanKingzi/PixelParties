'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Call of the Deepsea"  (v1358, neuer Text von Al 24.9.)
//  Spell — Summoning Magic Lv3, Attachment
//
//  "Attach this card to a Hero you control. Once per turn, when a Creature
//   in one of your Heroes' Support Zones is defeated, you may delete it and
//   summon a Creature with a different name from your hand or discard pile
//   into the same Support Zone as an additional Action."
//
//  ── AUSLEGUNG ─────────────────────────────────────────────────────
//  · Anlegen: Attachment-Bauform (Light Ball / Prophecy of Tempeste) —
//    die Karte liegt in einer freien Support Zone eines eigenen Helden.
//  · Ausloeser: `onCreatureDeath` einer Creature, die in einer Support Zone
//    EINES EIGENEN Helden lag (die Seite des Platzes, nicht der Besitzer —
//    „in one of your Heroes' Support Zones"). Jede Todesart, auch Opfer.
//    Im eigenen wie im gegnerischen Zug.
//  · „Once per turn" = WEICH (v249): pro Karte (Instanz), nicht pro
//    Spieler. Verbraucht erst, wenn wirklich beschworen wird; Ablehnen
//    kostet nichts, der naechste Tod fragt erneut.
//  · „delete it": die besiegte Karte aus der Ablage in den Deleted Pile.
//    „delete it AND summon" ist EIN Paket: geht eins nicht (Ablage
//    gesperrt, Karte nicht mehr in der Ablage, kein Kandidat), bietet die
//    Karte gar nicht erst an (Leerlauf-Regel).
//  · „summon … as an additional Action": eine ECHTE Beschwoerung durch den
//    Helden DIESES Platzes — lebend, handlungsfaehig, keine Beschwoerungs-
//    oder Aktionssperre, Stufe reicht (`canHeroSummon`, `alsAktion`) —
//    gemeldet als Aktion (`alsZusatzaktion`, Madame Guillotine & Co.).
//  · „a different name": anderer Name als die besiegte Creature.
//  · Im selben Schlag gefallene Creatures sind wählbar, auch die danach
//    abgewickelten (Entscheidung 233, Spielgestalter 26.12.2026, wie
//    Undurdle): gefragt wird, wenn alle Tode des Schlags durch sind
//    (`engine.nachNiederlagen`).
//  · Bild: Tiefsee-Strudel auf dem Platz beim Ausloesen
//    (`deepsea_summon_whirlpool`), danach der normale Beschwoerungsflug.
// ═══════════════════════════════════════════
const { isSummonablePileCreature, sameCardName, inDerAblageGelandet } = require('./_hooks');
const { attachmentHostsFor, attachToHero } = require('./_attachment-shared');
const { canHeroSummon } = require('./_summon-eligibility');
const { ablageAusgangGesperrt } = require('./_pfad-shared');
const { getResolvingHandIndex } = require('./_hand-resolve');

const CARD_NAME = 'Call of the Deepsea';

/** HOPT-Schluessel je Instanz (weiche Form). */
const hoptKey = (inst) => `call-of-the-deepsea:${inst.id}`;

/** Galerie: beschwoerbare Creatures aus Hand und Ablage, ohne den Namen der besiegten. */
function kandidaten(engine, pi, heroIdx, ausserName, seite = pi) {
  const ps = engine.gs.players[pi];
  const db = engine._getCardDB();
  const out = [];
  for (const quelle of ['hand', 'discard']) {
    // Spielgestalter-Entscheidung 18.11.2026 (ein gesperrter Weg ist nicht wählbar): auch die Stab-Sperre (Staff of the Teleporter) schliesst die Ablage als Quelle (früher nur Knight of Kings [B]).
    if (quelle === 'discard' && ablageAusgangGesperrt(engine, pi, { sourceOwner: pi })) continue;
    // ★ 12.11. (Al: „Effekte, die Karten aus der Hand benutzen — hier: beschwoeren —, auch aus der Extra-Hand“): Hand + Crestinas Vorrat.
    const pool = quelle === 'hand' ? [...engine.handUndVorratListe(pi)] : (ps?.discardPile || []);
    // Die Creature, deren Beschwörungskosten gerade bezahlt werden, liegt noch in der Hand, wird aber schon gespielt: keine Handkarte mehr.
    if (quelle === 'hand' && getResolvingHandIndex(ps) >= 0) {
      const i = pool.indexOf(ps._resolvingCard.name);
      if (i >= 0) pool.splice(i, 1);
    }
    const zaehler = new Map();
    for (const n of pool) {
      if (sameCardName(n, ausserName)) continue;
      const cd = db[n];
      if (!cd || !isSummonablePileCreature(cd)) continue;
      if (quelle === 'discard' && !engine.darfAusAblageAufsFeld(n)) continue;   // Ifrit, Gigantisaur Brachion
      // Kontrolle statt Seite (Styx 28.9.): Held an seiner physischen Adresse.
      if (!canHeroSummon(engine, pi, heroIdx, cd, { alsAktion: true, physOwner: seite, quelle })) continue;
      if (!engine.isCreatureSummonable(n, seite, heroIdx, { _festeZone: true })) continue;   // „into the same Support Zone": die Zone steht fest (CARD_API „Feste Zone")
      zaehler.set(n, (zaehler.get(n) || 0) + 1);
    }
    for (const [name, count] of [...zaehler.entries()].sort(([a], [b]) => a.localeCompare(b))) {
      out.push({ name, source: quelle, count });
    }
  }
  return out;
}

/** Der Auslöser selbst, nachdem alles gefallen ist, was im selben Schlag fällt. */
async function ruf(engine, self, tod) {
  if (!self || self.zone !== 'support') return;
  const gs = engine.gs;
  const pi = self.controller ?? self.owner;
  // In der Support Zone eines Helden, den `pi` KONTROLLIERT.
  // Kontrolle statt Seite (Styx 28.9.): auch ein uebernommener Held
  // der Gegenspalte; ein an den Gegner abgegebener eigener nicht.
  const heroIdx = tod.heroIdx, slotIdx = tod.zoneSlot;
  if (heroIdx == null || heroIdx < 0 || slotIdx == null || slotIdx < 0) return;
  const seite = tod.owner;
  const platzHeld = gs.players[seite]?.heroes?.[heroIdx];
  if (!platzHeld?.name || engine.heroSideOf(seite, platzHeld) !== pi) return;
  if (gs.hoptUsed?.[`${hoptKey(self)}:${pi}`] === gs.turn) return;
  const ps = gs.players[pi];

  // „delete it": die besiegte Karte muss in einer Ablage liegen.
  const stapelBesitzer = inDerAblageGelandet(engine, tod);
  if (stapelBesitzer < 0) return;
  // „delete it" und „summon" sind EIN Paket: kann die besiegte Karte die Ablage nicht verlassen (Knight of Kings [B], Stab-Sperre des Staff of the Teleporter), wird gar nicht angeboten —
  // früher kam die Wahl, die Kosten wurden gezahlt und das Löschen scheiterte danach (`delete_failed`).
  if (ablageAusgangGesperrt(engine, stapelBesitzer, { sourceOwner: pi })) return;
  // Derselbe Platz muss frei sein.
  if (engine.supportSlotBelegt(seite, heroIdx, slotIdx)) return;
  if (kandidaten(engine, pi, heroIdx, tod.name, seite).length === 0) return;

  const muss = await engine.gerrymanderMay(pi, CARD_NAME, `${tod.name} was defeated. Delete it and summon a Creature with a different name into the same Support Zone?`);
  if (muss === false) return;
  await beschwoere(engine, self, tod, { muss, pi, heroIdx, slotIdx, seite, stapelBesitzer, platzHeld }, new Map());
}

/**
 * Wahl und Beschwörung. `gescheitert`: Karten, deren Kostenwahl abgebrochen wurde (Anzahl). Hat Gerrymander mit „Ja" entschieden, ist ein solcher Abbruch kein Ausweg — es wird neu gewählt;
 * eine immer wieder abgebrochene Karte (Automat: sofort) fällt heraus.
 */
async function beschwoere(engine, self, tod, lage, gescheitert) {
  const { muss, pi, heroIdx, slotIdx, seite, stapelBesitzer, platzHeld } = lage;
  const gs = engine.gs, ps = gs.players[pi];
  const grenze = engine.isCpuPlayer(pi) || engine._inMctsSim || engine._fastMode ? 1 : 24;
  const karten = kandidaten(engine, pi, heroIdx, tod.name, seite).filter(k => (gescheitert.get(`${k.source}:${k.name}`) || 0) < grenze);
  if (karten.length === 0) return;
  const wahl = await engine.promptGeneric(pi, {
    type: 'cardGallery', title: CARD_NAME, source: CARD_NAME,
    description: `${tod.name} was defeated. Delete it and summon a Creature with a different name from your hand or discard pile into the same Support Zone as an additional Action?`,
    cards: karten, confirmLabel: '🌊 Summon!', cancellable: muss !== true, cancelLabel: 'No',
  });
  if (!wahl || wahl.cancelled || !wahl.cardName) return;
  const quelle = wahl.source === 'discard' ? 'discard' : 'hand';
  const name = wahl.cardName;
  // Brett kann sich waehrend der Wahl gedreht haben.
  if (!kandidaten(engine, pi, heroIdx, tod.name, seite).some(k => k.name === name && k.source === quelle)) {
    await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'no_target' });   // v1360
    return;
  }
  if (engine.supportSlotBelegt(seite, heroIdx, slotIdx)) {
    await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'zone_taken' });   // v1360
    return;
  }
  // ★ W66b (Al, 23.10.2026): „Wird einer der Effekte abgebrochen, werden dadurch alle Limits nicht verbraucht." Die Kosten-/Opfer-/Tribut-Wahl der beschworenen Kreatur ist die
  // letzte Abbruchstelle: `summonFromPile` fragt sie ZUERST (Abbruch = Karte zurück, Einmal-Sperre unberührt, nichts gezeigt, die besiegte Karte bleibt in der Ablage).
  // Erst HINTER ihr (`nachKostenAnim`, committed) kommen: Anspruch (HOPT), Banner, Strudel — und „delete it" (Löschen der besiegten Karte).
  let abgesagt = null;
  const neu = await engine.summonFromPile(pi, quelle, name, heroIdx, slotIdx, {
    source: CARD_NAME, alsZusatzaktion: true, hookExtras: { _festeZone: true },
    ...(seite !== pi ? { heldSeite: seite } : {}),   // Kontrolle statt Seite (Styx 28.9.)
    nachKostenAnim: async () => {
      if (inDerAblageGelandet(engine, tod) < 0) { abgesagt = 'delete_failed'; return false; }
      engine.claimHOPT(hoptKey(self), pi);
      await engine.showTriggeredEffect(CARD_NAME, { playerIdx: pi });
      engine._broadcastEvent('play_zone_animation', {
        type: 'deepsea_summon_whirlpool', owner: seite, heroIdx, zoneSlot: slotIdx,
      });
      await engine._delay(450);
      // ① delete it
      const geloescht = await engine.deleteFromPile(stapelBesitzer, 'discard', tod.name, { source: CARD_NAME });
      if (!geloescht) { abgesagt = 'delete_failed'; return false; }
      // v1359: der Platz kann waehrend des Loeschens belegt worden sein.
      if (engine.supportSlotBelegt(seite, heroIdx, slotIdx)) { abgesagt = 'zone_taken'; return false; }
      return true;
    },
  });
  if (!neu) {
    if (abgesagt === 'delete_failed') {
      if (gs.hoptUsed) delete gs.hoptUsed[`${hoptKey(self)}:${pi}`];
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'delete_failed' });
      return;
    }
    if (abgesagt === 'zone_taken') {
      engine.log('call_of_the_deepsea_fizzle', { player: ps.username, card: name });
      await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'zone_taken' });
      return;
    }
    // Kostenwahl abgebrochen / gesperrt (vor dem Commit): nichts verbraucht, nichts gezeigt — „you may" abgelehnt (unter Gerrymanders „Ja" geht das nicht).
    if (!gs.hoptUsed || gs.hoptUsed[`${hoptKey(self)}:${pi}`] !== gs.turn) {
      if (muss !== true) return;
      gescheitert.set(`${quelle}:${name}`, (gescheitert.get(`${quelle}:${name}`) || 0) + 1);
      return beschwoere(engine, self, tod, lage, gescheitert);
    }
    engine.log('call_of_the_deepsea_fizzle', { player: ps.username, card: name });
    await engine.zeigeFizzle(CARD_NAME, { playerIdx: pi, grund: 'summon_refused' });
    return;
  }
  engine.log('call_of_the_deepsea', {
    player: ps.username, card: CARD_NAME, deleted: tod.name, target: name, from: quelle,
    hero: platzHeld?.name || null,
  });
  engine.sync();
}

module.exports = {
  requiresTarget: true,
  activeIn: ['hand', 'support'],

  spellPlayCondition(gs, pi, engine) {
    return attachmentHostsFor(gs, pi, engine).length > 0;
  },
  attachmentHosts(gs, pi, engine) { return attachmentHostsFor(gs, pi, engine); },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand' || ctx.playedCard?.id !== ctx.card.id) return;
      const engine = ctx._engine;
      const ps = engine.gs.players[ctx.cardOwner];
      const res = await attachToHero(ctx, CARD_NAME, {
        preferCaster: true,
        description: 'Choose a Hero you control (leftmost free Support Zone) or a specific empty Support Zone to attach Call of the Deepsea to.',
        confirmLabel: '🌊 Attach!', animationType: 'deep_sea_bubbles', animOnHero: true,
      });
      if (!res) return;
      engine.log('call_of_the_deepsea_attached', { player: ps?.username, hero: ps?.heroes?.[res.host.heroIdx]?.name });
      engine.sync();
    },

    onCreatureDeath: (ctx) => {
      const self = ctx.card, tod = ctx.creature, engine = ctx._engine;
      if (!self || self.zone !== 'support' || !tod?.name) return;
      return engine.nachNiederlagen(() => ruf(engine, self, tod));
    },
  },

  // CPU: nimmt immer an und waehlt die staerkste Creature (Level, dann HP).
  cpuResponse(engine, kind, p) {
    if (kind !== 'generic' || p?.title !== CARD_NAME || p?.type !== 'cardGallery') return undefined;
    const db = engine._getCardDB();
    let best = null, bestWert = -Infinity;
    for (const c of (p.cards || [])) {
      const cd = db[c.name];
      if (!cd) continue;
      // Stufen-Regel: aktuelle Stufe der Kopie (Hand: erste Kopie dieses Namens; Ablage: Ablage-Seite)
      const me = engine._cpuPlayerIdx;
      const hIdx = c.source === 'hand' ? (engine.gs.players[me]?.hand || []).indexOf(c.name) : -1;
      const stufe = engine.aktuelleStufe(cd, me, hIdx >= 0 ? { handIdx: hIdx } : { pileSide: c.source === 'discard' ? 'discard' : 'deck' });
      const wert = stufe * 1000 + (cd.hp || 0) + (c.source === 'discard' ? 1 : 0);
      if (wert > bestWert) { bestWert = wert; best = c; }
    }
    return best ? { cardName: best.name, source: best.source } : undefined;
  },
};
