// ═══════════════════════════════════════════
//  SPELL: "Cool Rescue"
//  Add the top card of your Coolness Stack to your
//  hand. This counts as an additional Action.
// ═══════════════════════════════════════════

const CARD_NAME = 'Cool Rescue';

module.exports = {
  inherentAction: true,
  blockedByHandLock: true,

  spellPlayCondition(gs, pi, engine) {
    if ((engine || gs._engineRef)?.handZugangGesperrt?.(pi)) return false;   // „You cannot add cards to your hand": nichts zu holen
    return Array.isArray(gs.players[pi]?.coolnessStack) && gs.players[pi].coolnessStack.length > 0;
  },

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      // Als Ruling (Al 26.10.): `hasCoolnessStack` ist bei liegender Wowhalla auch fuer einen LEEREN Stack wahr — hier braucht es eine Karte.
      if (!(engine.getCoolnessStackSize(pi) > 0) || engine.handZugangGesperrt(pi)) {
        engine.gs._spellCancelled = true;
        return;
      }
      await ctx.popCoolnessStackTo(pi, 'hand', { source: CARD_NAME });
      engine.gs._spellFreeAction = true;
    },
  },
};
