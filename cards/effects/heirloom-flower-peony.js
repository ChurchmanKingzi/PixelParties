// ═══════════════════════════════════════════
//  CARD EFFECT: "Heirloom Flower Peony"
//  Artifact (Equipment, Cost 12) — Archetype "Heirloom Flowers", PP MBS1
//
//  „Up to 2 times per turn, when a player gains Gold through an effect while this card is equipped to a Hero, place 1 Bloom Counter onto this card. If there are ever 4 or more
//   Bloom Counters on this card, both players have to discard until they have 4 cards left in their hand, then gain Gold equal to 4 times the number of cards discarded, then this
//   card is sent to the discard pile. Up to two times per turn, when either player gains Gold through an effect, that player then draws as many cards as there are Bloom Counters
//   on this card."
//
//  ── ABLAUF JE GOLD-EFFEKT (Spielgestalter-Reihenfolge 19.12.2026) ─────────────────────────────────
//    Auslöser (Gold durch einen Effekt, JEDER Spieler) → Counter auflegen (höchstens 2× je Zug) → bei 4+ Countern: Abschluss und ABBRUCH (kein Ziehen)
//    → sonst der skalierende Effekt: der Spieler, der das Gold bekam, zieht so viele Karten wie Counter liegen (höchstens 2× je Zug, eigener Zähler).
//  „Gold durch einen Effekt": nicht das Rundeneinkommen (`_isResourceGain`). Die Zähler „2× je Zug" sind frisch in JEDEM Spielerzug (`_charges.js`, Regel 16.8.) und gelten für die Karte
//  insgesamt, nicht je Spieler.
//  Abschluss: erst der Zugspieler, dann die übrigen werfen bis auf 4 Handkarten ab (`actionPromptForceDiscard`, CPU wählt selbst), dann bekommt jeder 4 Gold je EIGENER abgeworfener Karte
//  (Goldregen), danach geht die Karte in die Ablage. Das Abschluss-Gold löst die Pfingstrose selbst nicht mehr aus (Marke `_abschluss`).
//  Anzeige: Blüten-Plakette (`bloomCounter`, app-fx-96) wie die Bomb Counter; Goldregen `heirloom_goldrain` (app-fx-131) bei Abschluss-Gold und beim Ziehen.
// ═══════════════════════════════════════════

const { usesLeft, spendUse } = require('./_charges');

const CARD_NAME = 'Heirloom Flower Peony';
const KEY_ZAEHLER = 'peonyZaehler';
const KEY_ZIEHEN = 'peonyZiehen';
const MAX_JE_ZUG = 2;
const SCHWELLE = 4;
const HANDGRENZE = 4;
const GOLD_JE_KARTE = 4;
const REGEN_MS = 1500;   // = GESAMT_MS von `heirloom_goldrain` (app-fx-131)

/** Goldregen über der Zone der ausgerüsteten Karte (die Quelle des Effekts). */
function goldregen(engine, inst) {
  engine._broadcastEvent('play_zone_animation', {
    type: 'heirloom_goldrain', owner: engine.physicalSide(inst), heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot, duration: REGEN_MS,
  });
}

/** Der Abschluss bei 4+ Countern: Abwurf (Zugspieler zuerst), Gold, Karte in die Ablage. */
async function abschluss(engine, inst) {
  const gs = engine.gs;
  inst.counters._abschluss = true;
  try {
    const n = gs.players.length;
    const erster = Number.isInteger(gs.activePlayer) ? gs.activePlayer : 0;
    const quelle = { name: CARD_NAME, owner: inst.controller ?? inst.owner };
    engine.log('heirloom_peony_finish', { player: gs.players[quelle.owner]?.username, counters: inst.counters.bloomCounter });
    for (let k = 0; k < n; k++) {
      const pi = (erster + k) % n;
      const ps = gs.players[pi];
      if (!ps) continue;
      const vorher = engine._handOhneAufloesendeKarte(ps).length;   // die gerade auflösende Karte (Cosmic Skeleton …) ist gespielt, keine Handkarte
      const zuViel = vorher - HANDGRENZE;
      if (zuViel <= 0) continue;
      await engine.actionPromptForceDiscard(pi, zuViel, { source: CARD_NAME, sourceName: CARD_NAME, sourceOwner: quelle.owner });
      const weg = Math.max(0, vorher - engine._handOhneAufloesendeKarte(ps).length);
      if (weg > 0) {
        goldregen(engine, inst);
        await engine.actionGainGold(pi, weg * GOLD_JE_KARTE, { source: CARD_NAME });
        await engine._delay(350);
      }
    }
    if (inst.zone === 'support') await engine.sendBoardCardToDiscard(inst, { flightStyle: 'welken', source: quelle, sourceName: CARD_NAME, sourceOwner: quelle.owner });
  } finally {
    if (inst.counters) delete inst.counters._abschluss;
  }
  engine.sync();
}

module.exports = {
  activeIn: ['support'],
  // Puzzle-Editor: Bloom Counter per Klick auf die Karte (0–3; bei 4 welkt sie sofort, deshalb nie als Ausgangszustand).
  puzzleCounters: [{ key: 'bloomCounter', label: 'Bloom Counters', icon: '🌹', max: 3 }],
  // Ladungsanzeige „noch X× in diesem Zug" (Zähler `peonyZaehler`).
  chargesPerTurn: MAX_JE_ZUG,
  chargeKey: KEY_ZAEHLER,

  hooks: {
    afterResourceGain: async (ctx) => {
      const inst = ctx.card;
      if (!inst || inst.zone !== 'support' || inst.counters?._abschluss) return;
      if (ctx._isResourceGain || !((ctx.amount || 0) > 0)) return;   // nur Gold DURCH EINEN EFFEKT
      const engine = ctx._engine;
      const gs = engine.gs;
      const spieler = ctx.playerIdx;
      if (!gs.players[spieler]) return;

      // ① Counter auflegen (höchstens 2× je Zug).
      if (usesLeft(inst, gs, { key: KEY_ZAEHLER, max: MAX_JE_ZUG }) > 0) {
        spendUse(inst, gs, { key: KEY_ZAEHLER, max: MAX_JE_ZUG });
        await engine.showTriggeredEffect(CARD_NAME, { playerIdx: inst.controller ?? inst.owner });
        inst.counters.bloomCounter = (inst.counters.bloomCounter || 0) + 1;
        engine.log('heirloom_counter', { card: CARD_NAME, counters: inst.counters.bloomCounter });
        engine.sync();
        await engine._delay(300);
        // ② 4+ Counter: Abschluss, dann ABBRUCH.
        if (inst.counters.bloomCounter >= SCHWELLE) { await abschluss(engine, inst); return; }
      }

      // ③ Der skalierende Effekt: ziehen (höchstens 2× je Zug), wenn Counter liegen.
      const anzahl = inst.counters.bloomCounter || 0;
      if (anzahl < 1 || usesLeft(inst, gs, { key: KEY_ZIEHEN, max: MAX_JE_ZUG }) <= 0) return;
      spendUse(inst, gs, { key: KEY_ZIEHEN, max: MAX_JE_ZUG });
      goldregen(engine, inst);
      await engine._delay(450);
      await engine.actionDrawCards(spieler, anzahl, { source: CARD_NAME });
      engine.log('heirloom_peony_draw', { player: gs.players[spieler]?.username, cards: anzahl });
      engine.sync();
    },
  },
};
