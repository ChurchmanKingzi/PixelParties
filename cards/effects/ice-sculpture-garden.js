// ═══════════════════════════════════════════
//  CARD EFFECT: "Ice Sculpture Garden"
//  Spell — Magic Arts Lv1
//
//  Draw as many cards as there are Frozen
//  targets on the board. If there are at least
//  2 Frozen targets, this counts as an
//  additional Action. After resolving, the
//  caster's hand is locked for the rest of the
//  turn (handLocked = true) — blocks further
//  draws AND deck searches per the engine's
//  standard hand-lock semantics.
// ═══════════════════════════════════════════

const { countFrozenTargets } = require('./_mischief-militia-shared');
const { drawBlockedFor } = require('./_draw-block-shared');   // D1: Regel von Al

const CARD_NAME = 'Ice Sculpture Garden';

module.exports = {
  // D1 (Regel von Al): Zug + Zusatzaktion + Folgesperre - der Zug ist der ganze Nutzen; unter Hand-/Zieh-Sperre nicht spielbar
  // (Praezedenz Haste/Supply Chain). Bewusst ueber das Karten-Gate statt ueber die Loader-Flaggen `blockedBy*Lock` (die die KI
  // auf "immer spielen" stellen wuerden).
  canPlayWithHero(gs, pi, heroIdx, cardData, engine) {
    return !drawBlockedFor(engine, pi);
  },
  // Ohne Frozen Ziel gäbe es nur die Folgesperre: komplett nutzlos, also nicht spielbar.
  spellPlayCondition: (gs, pi, engine) => !engine || countFrozenTargets(engine) > 0,

  // Free-action when there are ≥2 Frozen targets on the board.
  inherentAction(gs, pi, heroIdx, engine) {
    if (!engine) return false;
    return countFrozenTargets(engine) >= 2;
  },

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = engine.gs.players[pi];
      if (!ps) return;

      const n = countFrozenTargets(engine);
      if (n > 0) {
        // Animated draw — paces each card by `CARD_FLOW_PACE_MS`
        // (250 ms) and adds a matching trailing settle so the last
        // draw's reveal animation finishes before Garden itself heads
        // to the discard pile. The canonical wrapper for any "draw N
        // then run another animation" card.
        await ctx.drawCardsAnimated(pi, n);
      }

      // Hand-lock for the rest of this turn — the engine clears
      // `handLocked` at the player's next turn-start (see _engine.js
      // turn-boundary cleanup). Blocks draws AND hand-additions, which
      // matches the updated card text.
      ps.handLocked = true;

      engine.log('ice_sculpture_garden', {
        player: ps.username, drawn: n,
      });
      engine.sync();
    },
  },
};
