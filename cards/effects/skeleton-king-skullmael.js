// ═══════════════════════════════════════════
//  CARD EFFECT: "Skeleton King Skullmael"  *(BANNED)*
//  Creature (Summoning Magic Lv1, Skeletons) — 50 HP
//
//  You can only control 1 "Skeleton King Skullmael". While you control
//  this Creature that was summoned from the discard pile, "Skeleton"
//  Creatures that are summoned from the discard pile may use their
//  active effects the turn they are summoned and don't have their
//  effects negated by the effect of Necromancy.
//
//  Implementation: `canSummon` enforces the 1-controlled cap; the aura
//  is a CONTINUOUS effect in `_skullmael-shared.js` (also covers
//  Skeletons revived before him, ends when he leaves).
// ═══════════════════════════════════════════

const { NAME: CARD_NAME } = require('./_skullmael-shared');

/** Already controlling a Skullmael? */
function ownerHasSkullmael(engine, pi) {
  for (const inst of engine.cardInstances) {
    if (inst.zone !== 'support') continue;
    if (inst.name !== CARD_NAME) continue;
    if ((inst.controller ?? inst.owner) !== pi) continue;
    return true;
  }
  return false;
}

module.exports = {
  activeIn: ['support'],

  /** Hard one-per-controller cap. */
  canSummon(ctx) {
    return !ownerHasSkullmael(ctx._engine, ctx.cardOwner);
  },
};
