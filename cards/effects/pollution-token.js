// ═══════════════════════════════════════════
//  CARD EFFECT: "Pollution Token"
//  Token — Placed into Support Zones by various
//  Destruction Magic spells (Pyroblast, etc.).
//
//  Each Pollution Token reduces the owner's max
//  hand size by 1 (minimum 1). If the owner ever
//  has more cards than their max hand size, they
//  must immediately delete cards from hand.
//
//  The hand limit reduction is tracked via the
//  generic handLimitReduction counter, which the
//  engine's _checkReactiveHandLimits() reads.
// ═══════════════════════════════════════════

module.exports = {
  activeIn: ['support'],

  hooks: {
    /**
     * When placed on the board, set the handLimitReduction counter.
     * This is read by the engine's generic hand limit system.
     */
    onPlay: async (ctx) => {
      ctx.card.counters.handLimitReduction = 1;
    },

    /**
     * „When a Pollution Token is removed from your side of the board" (Pollution Spewer): auch zerstört, abgelegt oder
     * gelöscht. Die Verdunstung (`_pollution-shared._removeTokenInstance`) trägt den Token VOR ihrem Abgangs-Haken aus
     * und meldet selbst — hier läuft sie nicht doppelt durch.
     */
    onCardLeaveZone: async (ctx) => {
      const inst = ctx.card;
      if (ctx.leavingCard?.id !== inst.id || ctx.fromZone !== 'support' || ctx.toZone === 'support') return;
      await ctx._engine.runHooks('onPollutionTokenRemoved', {
        removedInst: inst, ownerIdx: ctx._engine.kontrolleurVon(inst),
        heroIdx: inst.heroIdx, zoneSlot: inst.zoneSlot, by: null,
        _skipReactionCheck: true,
      });
    },

    // Puzzle mode pre-places support-zone cards directly without firing
    // onPlay, so the counter wouldn't otherwise be set. Mirrors Royal
    // Corgi's idempotent onGameStart restore pattern.
    onGameStart: async (ctx) => {
      if (ctx.card.counters.handLimitReduction === 1) return;
      ctx.card.counters.handLimitReduction = 1;
    },
  },
};
