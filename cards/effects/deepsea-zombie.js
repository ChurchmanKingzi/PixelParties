// ═══════════════════════════════════════════
//  CARD EFFECT: "Deepsea Zombie"
//  Creature (Summoning Magic Lv1) — 50 HP
//
//  Signature Deepsea bounce-placement.
//  On-summon: opponent must discard 1 card
//  from their hand (THEIR choice via the
//  standard forceDiscard prompt).
//  1 per turn.
// ═══════════════════════════════════════════

const {
  inherentActionIfBounceable,
  canBypassLevelReqIfBounceable,
  canBypassFreeZoneIfBounceable,
  canPlaceOnOccupiedSlotIfBounceable,
  getBouncePlacementTargetsList,
  tryBouncePlace,
  canSummonPerTurnLimit,
  markSummonedPerTurnLimit,
} = require('./_deepsea-shared');

const CARD_NAME = 'Deepsea Zombie';

module.exports = {
  inherentAction: inherentActionIfBounceable,
  canBypassLevelReq: canBypassLevelReqIfBounceable,
  canBypassFreeZoneRequirement: canBypassFreeZoneIfBounceable,
  canPlaceOnOccupiedSlot: canPlaceOnOccupiedSlotIfBounceable,
  getBouncePlacementTargets: getBouncePlacementTargetsList,
  beforeSummon: tryBouncePlace,
  canSummon: (ctx) => canSummonPerTurnLimit(ctx, CARD_NAME),
  playLimitKey: `deepsea-summon:${CARD_NAME}`,   // „You can only summon 1 … per turn": jeder Eintritt zählt, auch negiert

  hooks: {
    onPlay: async (ctx) => {
      markSummonedPerTurnLimit(ctx, CARD_NAME);

      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const oi = engine.opponentOf(pi);
      const ops = engine.gs.players[oi];
      if (!ops || (ops.hand || []).length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      await engine.actionPromptForceDiscard(oi, 1, {
        title: CARD_NAME,
        description: 'Your opponent summoned Deepsea Zombie — discard 1 card.',
        source: CARD_NAME,
      });
      engine.sync();
    },
  },
};
