// ═══════════════════════════════════════════
//  CARD EFFECT: "Ancestral Scroll"
//  Artifact, Normal (Cost 4) — „Ancestral" (PP MBS1), Regeln: `_ancestral-shared.js`
//
//  "Draw as many cards as you activated Spells of different levels this turn (max 3). If you drew fewer than 3 cards
//  this way, discard 2 cards afterwards."
//
//  Ohne einen Spell in diesem Zug ist sie nicht spielbar (Spielgestalter 31.12.2026).
// ═══════════════════════════════════════════

const A = require('./_ancestral-shared');
const { handIndicesWithoutResolving } = require('./_hand-resolve');

const CARD_NAME = 'Ancestral Scroll';
const MAX = 3, ABWURF = 2;

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU spielt die Rolle, sobald sie darf, ohne vorher Spells verschiedener Stufen zu sammeln.',

  isTargetingArtifact: true,
  blockedByHandLock: true,
  blockedByDrawLock: true,

  canActivate(gs, pi) {
    const ps = gs.players[pi];
    return !!ps && !ps.handLocked && !ps.drawLocked && A.spellStufen(gs, pi) > 0;
  },

  animationType: 'gold_sparkle',

  resolve: async (engine, pi) => {
    const ps = engine.gs.players[pi];
    const n = Math.min(MAX, A.spellStufen(engine.gs, pi));
    if (!ps || n <= 0) return { cancelled: true };
    const gezogen = ((await engine.actionDrawCards(pi, n, { source: CARD_NAME })) || []).length;   // „drew … this way": die gezogenen Karten, nicht der Handzuwachs (Pollution Tokens, Ancestral Ruins)
    if (gezogen < MAX) {
      const weg = Math.min(ABWURF, engine.handSizeWithoutResolving(pi));
      if (weg > 0) await engine.actionPromptForceDiscard(pi, weg, {
        source: CARD_NAME, selfInflicted: true, title: `${CARD_NAME}`, description: `You drew fewer than ${MAX} cards — discard ${weg} card${weg === 1 ? '' : 's'}.`,
        eligibleIndices: () => handIndicesWithoutResolving(ps),
      });
    }
    engine.sync();
    return true;
  },
};
