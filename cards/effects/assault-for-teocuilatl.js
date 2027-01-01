'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Assault for Teocuilatl"
//  Attack (Surprise, Lv1, Fighting)
//
//  „Activate this Surprise when your opponent activates the effect of a Creature while you control more Creatures than them. Negate the effect.
//   Your opponent then has to discard 2 cards or the Creature is defeated."
//
//  ── DAS FENSTER: KETTE UM DIE AKTIVIERUNG ───────────────────────────────
//  Eine Creature, die ihren aktiven Effekt benutzt (`doActivateCreatureEffect`), öffnet eine Kette (`cardType: 'CreatureEffect'`) — dasselbe Fenster wie bei
//  Spearman, Gigantisaur Skull und Dark Deal. Diese Surprise nimmt als Kettenglied direkt aus ihrer verdeckten Zone daran teil (`isSurprise` + `isReaction`
//  + `reactionCondition`, Bauform Lunar Eclipse): die Engine bietet sie an, sobald die Bedingung stimmt und ihr Wirtsheld sie aktivieren darf
//  (Fighting Lv 1, nicht eingefroren/betäubt …; Dark Ocean sperrt das Fenster, wie bei jeder Surprise gegen Creature-Effekte).
//  • Bedingung: das Initialglied ist die Aktivierung einer GEGNERISCHEN Creature (die noch auf dem Brett steht, vom Gegner kontrolliert), und die Anzahl der
//    Creatures, die ich KONTROLLIERE, ist größer als die des Aktivierenden („more Creatures than them" — beim Aktivieren geprüft, nicht beim Auflösen).
//    Gezählt werden aufgedeckte Creatures in Support Zones nach KONTROLLE (gestohlene zählen beim Dieb); verdeckte Surprise-Creatures liegen nicht auf dem Brett.
//  • Wirkung („Negate the effect"): `negateChainLink` auf das Initialglied — der Server überspringt `onCreatureEffect`, stempelt die Rundengrenze der negierten
//    Creature (Spielgestalter-Entscheidung 16.11.2026: eine negierte Aktivierung ist verbraucht) und erstattet eine verbrauchte Zusatzaktion.
//  • „Your opponent then has to discard 2 cards or the Creature is defeated": der aktivierende Spieler WÄHLT — „Discard 2 cards" (Zwangsabwurf über
//    `actionPromptForceDiscard`, er sucht die Karten selbst aus) oder „Let <Creature> fall" (die Creature wird besiegt, `actionDestroyCard`, Schutzwege greifen).
//    Hat er weniger als 2 Handkarten, gibt es keine Wahl: die Creature wird besiegt.
//    Wählt er den Abwurf und er wird nicht ausgeführt (eine Reaktion negiert ihn, Boris ignoriert ihn), bleibt die Creature stehen: er hat die Wahl getroffen,
//    nur ihre Folge ist ausgefallen. Wirft er weniger als 2 Karten ab (Hand schrumpft unterwegs), gilt der Abwurf trotzdem als geleistet.
//  • Ist beim Auflösen die Aktivierung schon durch eine andere Karte negiert (Spearman, Skull …) oder die Creature nicht mehr auf dem Brett, fizzelt die Karte
//    (wie Spearman): es gibt nichts mehr zu negieren und keine Creature mehr zu besiegen.
//
//  ── OHNE ECHTEN AUSLÖSER (Telekinesis, Cute Spider, Baby Spider, Sabrina) ──
//  Wie Rolling Boulder (Nr. 119; Entscheidung 236, Spielgestalter 26.12.2026: „NUR Surprises, die auch einen Effekt hätten"): der Spieler wählt eine Creature des Gegners, zu negieren gibt
//  es nichts, der Gegner wirft 2 Karten ab oder sie wird besiegt (`onSurpriseActivate`). Create Secret Room: hat eine Creature des Gegners den Nutzer gewählt, ist sie es, und ihr Effekt
//  ist negiert.
//
//  ── CPU ─────────────────────────────────────────────────────────────────
//  Die CPU nimmt die Aktivierung immer an (Negation + Druck ist ein klarer Gewinn). Die Wahl des Gegners (`_cpuOptionId`): Abwurf nur, wenn die Hand danach
//  noch gut gefüllt ist und die Creature etwas wert ist; sonst lässt sie die Creature fallen.
// ═══════════════════════════════════════════

const { oberstesGlied } = require('./_kette-shared');   // Reactions antworten nur auf die oberste Karte der Kette
const { hasCardType, isCreatureSource, resolveSourceCreature } = require('./_hooks');
const { freierAusloeser, negiertAusloeser } = require('./_freier-ausloeser-shared');

const CARD_NAME = 'Assault for Teocuilatl';
const DISCARD_COUNT = 2;
const OPT_DISCARD = 'discard';
const OPT_FALL = 'fall';
// ── Bild (Client app-fx-83, Pixelart): `play_assault_swarm` + Abgangs-Flüge mit `flightStyle: 'assault'` ──
const SCHWARM_MS = 1300;   // Aufbruch aus der Surprise (6 × 90 ms versetzt, 600 ms Lauf) + ein Stück Umlauf, dann erscheint die Wahl des Gegners
const HAND_MS = 1100;      // Lauf zur Hand (700 ms + 60 ms je Krieger) + Ankunft, bevor die Abwurf-Auswahl aufgeht
const TRAG_MS = 1900;      // Aufnehmen 200 ms + Weg bis 1500 ms + Auflösen 200 ms

/** Aufgedeckte Creatures auf dem Brett, die `pi` kontrolliert. */
function countControlledCreatures(engine, pi) {
  const db = engine._getCardDB();
  let n = 0;
  for (const inst of engine.creaturesMitHeld()) {
    if (inst.zone !== 'support' || inst.faceDown) continue;
    if ((inst.controller ?? inst.owner) !== pi) continue;
    const cd = inst.counters?._cardDataOverride || db[inst.name];   // Token-Override-bewusst (wie `countOwnCreatures`)
    if (!cd || !hasCardType(cd, 'Creature')) continue;
    n++;
  }
  return n;
}

/** Die aktivierende Creature dieser Kette (noch auf dem Brett, vom Gegner von `pi` kontrolliert) — sonst null. */
function aktivierendeCreature(gs, pi) {
  const inst = gs._creatureEffectActivationContext?.activatingInst;
  if (!inst || inst.zone !== 'support') return null;
  if ((inst.controller ?? inst.owner) === pi) return null;
  return inst;
}

/** CPU-Heuristik für die Wahl des Gegners: Abwurf nur bei gut gefüllter Hand und werthaltiger Creature. */
function cpuWahl(engine, oppIdx, inst) {
  const hand = (engine.gs.players[oppIdx]?.hand || []).length;
  const cd = (inst && (engine.getEffectiveCardData?.(inst) || engine._getCardDB()[inst.name])) || null;
  const stufe = Number.isFinite(cd?.level) ? cd.level : 0;   // stufe-ok: CPU-Heuristik, Kreatur
  if (hand >= 6) return OPT_DISCARD;
  if (hand >= 4 && stufe >= 2) return OPT_DISCARD;
  return OPT_FALL;
}

module.exports = {
  isSurprise: true,
  isReaction: true,
  // Bleibt für die ganze Kette aufgedeckt in ihrer Zone; das Kettenende legt sie ab (wie Lunar Eclipse, Reverse Trap).
  skipPostResolveDiscard: true,
  nurKettenfenster: true,   // Engine: nicht im Fenster „der Hero wurde gewählt"
  // Nie ein proaktiver Zug — sie wird nur im Kettenfenster aus ihrer verdeckten Zone aktiviert.
  canActivate: () => false,

  reactionCondition(gs, pi, engine, chainCtx) {
    const chain = chainCtx?.chain;
    if (!chain || chain.length < 1) return false;
    const initial = oberstesGlied(chain);
    if (!initial?.isInitialCard || initial.cardType !== 'CreatureEffect' || initial.negated) return false;
    if (initial.owner === pi) return false;
    const ziel = aktivierendeCreature(gs, pi);
    if (!ziel) return false;
    const gegner = ziel.controller ?? ziel.owner;
    return countControlledCreatures(engine, pi) > countControlledCreatures(engine, gegner);
  },

  /** Create Secret Room: die Wahl ist die Aktivierung einer gegnerischen Creature, und ich kontrolliere mehr Creatures. */
  surpriseTrigger(gs, pi, heroIdx, sourceInfo, engine) {
    const inst = isCreatureSource(engine, sourceInfo) ? resolveSourceCreature(engine, sourceInfo) : null;
    if (!inst || inst.zone !== 'support') return false;
    const gegner = inst.controller ?? inst.owner;
    return gegner !== pi && countControlledCreatures(engine, pi) > countControlledCreatures(engine, gegner);
  },

  canTelekinesisActivate(engine, pi) {
    return engine.opponentsOf(pi).some(oi => engine.getCreatureTargets(oi).some(t => t.cardInstance?.zone === 'support' && !t.cardInstance.faceDown));
  },

  async onSurpriseActivate(ctx, ausloeser) {
    const engine = ctx._engine, pi = ctx.cardController ?? ctx.cardOwner;
    const quelle = await freierAusloeser(ctx, ausloeser, {
      side: 'enemy', types: ['creature'], title: CARD_NAME, confirmLabel: '🗡️ Assault!',
      description: `Choose a Creature your opponent controls. They discard ${DISCARD_COUNT} cards or it is defeated.`,
    });
    const ziel = quelle ? (ausloeser?.telekinesis ? quelle.cardInstance : resolveSourceCreature(engine, quelle)) : null;
    if (!ziel || ziel.zone !== 'support') return null;
    await schwarm(engine, pi, { owner: ctx.cardHeroOwner ?? pi, heroIdx: ctx.cardHeroIdx ?? 0 }, ziel);
    return negiertAusloeser(ausloeser);
  },

  resolve: async (engine, pi, selectedIds, validTargets, chain, myIndex) => {
    const gs = engine.gs;
    const idx = (chain || []).findIndex(l => l.isInitialCard);
    const ziel = aktivierendeCreature(gs, pi);
    // Zwischen Aktivieren und Auflösen kann sich etwas geändert haben (Aktivierung schon negiert, Creature weg).
    if (idx < 0 || chain[idx].negated || !ziel) {
      engine.log('assault_teocuilatl_fizzle', { player: gs.players[pi]?.username });
      return false;
    }

    // „Negate the effect."
    engine.negateChainLink(chain, idx);
    engine.sync();

    const meinLink = chain[myIndex];
    await schwarm(engine, pi, { owner: meinLink?.casterOwner ?? pi, heroIdx: meinLink?.casterHeroIdx ?? 0 }, ziel);
    return true;
  },

  /** CPU: die Aktivierung des Angebots „Activate Assault for Teocuilatl?" immer annehmen. */
  cpuResponse(engine, kind, promptData) {
    if (kind !== 'generic' || promptData?.title !== CARD_NAME) return undefined;
    if (promptData.type === 'confirm') return { confirmed: true };
    if (promptData.type === 'optionPicker' && promptData._cpuOptionId != null) return { optionId: String(promptData._cpuOptionId) };
    return undefined;
  },
};

/** Sechs Krieger brechen aus der Surprise Zone (`von`) hervor und umschwärmen die Creature, solange der Gegner wählt. */
async function schwarm(engine, pi, von, ziel) {
  engine._broadcastEvent('play_assault_swarm', {
    phase: 'start', from: von,
    target: { owner: engine.physicalSide(ziel), heroIdx: ziel.heroIdx, zoneSlot: ziel.zoneSlot },
  });
  try {
    await engine._delay(SCHWARM_MS);
    await entscheideUndFuehreAus(engine, pi, ziel.controller ?? ziel.owner, ziel, ziel.name);
  } finally {
    engine._broadcastEvent('play_assault_swarm', { phase: 'end' });
  }
  engine.sync();
}

/** „Your opponent then has to discard 2 cards or the Creature is defeated." — Wahl und Ausführung samt Bild (Krieger verschleppen die Karten). */
async function entscheideUndFuehreAus(engine, pi, gegner, ziel, creatureName) {
  const gs = engine.gs;
  const oppPs = gs.players[gegner];
  const handGroesse = (oppPs?.hand || []).length;
  let wahl = OPT_FALL;
  if (handGroesse >= DISCARD_COUNT) {
    const antwort = await engine.promptGeneric(gegner, {
      type: 'optionPicker',
      title: CARD_NAME, gerrymanderEligible: true,
      triggerCardName: CARD_NAME,
      showCard: creatureName,
      description: `${CARD_NAME} negated the effect of ${creatureName}. Discard ${DISCARD_COUNT} cards, or ${creatureName} is defeated.`,
      options: [
        { id: OPT_DISCARD, label: `Discard ${DISCARD_COUNT} cards`, description: `Choose ${DISCARD_COUNT} cards from your hand to discard.`, color: '#e0b040' },
        { id: OPT_FALL, label: `Let ${creatureName} fall`, description: `${creatureName} is defeated.`, color: '#e04040' },
      ],
      cancellable: false,
      _cpuOptionId: cpuWahl(engine, gegner, ziel),
    });
    wahl = antwort?.optionId === OPT_DISCARD ? OPT_DISCARD : OPT_FALL;
  }

  if (wahl === OPT_DISCARD) {
    // Die Krieger laufen zur Hand und warten dort; jede abgeworfene Karte tragen sie (je drei) zum Ablagestapel (`flightStyle: 'assault'`).
    engine._broadcastEvent('play_assault_swarm', { phase: 'hand', handOwner: gegner });
    await engine._delay(HAND_MS);
    // Ambush the Scout: das Fenster öffnet, sobald der Gegner „Discard 2 cards" gewählt hat (wie Spike Trap) — mitten in der Kette, darum `verschachtelt`.
    const abgeworfen = await engine.actionPromptForceDiscard(gegner, DISCARD_COUNT, {
      title: CARD_NAME, source: CARD_NAME, sourceOwner: pi, flightStyle: 'assault', verschachtelt: true,
      description: `Discard ${DISCARD_COUNT} cards, or ${creatureName} is defeated.`,
    });
    const n = Array.isArray(abgeworfen) ? abgeworfen.length : 0;
    if (n > 0) await engine._delay(TRAG_MS);   // die letzte Karte ist noch unterwegs
    engine.log('assault_teocuilatl', {
      player: gs.players[pi]?.username, negated: creatureName, owner: gegner, choice: 'discard', discarded: n,
    });
  } else {
    // Die Krieger heben die Karte der Creature auf und tragen sie zum Ablage- bzw. Gelöscht-Stapel (Ziel bestimmt die Engine).
    if (ziel.zone === 'support' && !ziel._deathResolved) {
      await engine.actionDestroyCard({ name: CARD_NAME, owner: pi }, ziel, { flightStyle: 'assault' });
      if (ziel.zone !== 'support') await engine._delay(TRAG_MS);
    }
    engine.log('assault_teocuilatl', {
      player: gs.players[pi]?.username, negated: creatureName, owner: gegner,
      choice: handGroesse >= DISCARD_COUNT ? 'fall' : 'forced_fall',
    });
  }
}
