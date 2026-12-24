// ═══════════════════════════════════════════
//  CARD EFFECT: "Deepsea Pirate"
//  Creature (Summoning Magic Lv1) — 40 HP
//
//  Signature Deepsea bounce-placement.
//  On-summon: steal 6 Gold from the opponent.
//  Uses the shared stealGoldFromOpponent helper,
//  which fizzles on Turn-1 protection or when
//  the opponent is already at 0 Gold. 1 per
//  turn.
//
//  Gold-Gewinn-Sperre des Diebes (Tuscan Aristocrat, Golden Arrow) —
//  Spielgestalter-Entscheidung 16.11.2026 (wie Thieving): der Gegner
//  VERLIERT die 6 Gold trotzdem, der Dieb bekommt nichts
//  (`verlustBleibtBeiSperre`). Erstzug-Schutz des Gegners: der
//  Diebstahl fizzelt weiter (Gegner verliert nichts).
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

const CARD_NAME = 'Deepsea Pirate';
const STEAL_AMOUNT = 6;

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
      const r = await ctx._engine.actionStealGold(ctx.cardOwner, STEAL_AMOUNT, {
        sourceName: CARD_NAME,
        verlustBleibtBeiSperre: true,   // Spielgestalter-Entscheidung 16.11.2026: unter Gold-Gewinn-Sperre verliert der Gegner, der Dieb bekommt nichts
      });
      if (r?.fizzled) await ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // nichts zu holen (0 Gold, Erstzug-Schutz): wirkt nicht → Sandy Blob stumm
    },
  },
};
