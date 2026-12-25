// ═══════════════════════════════════════════
//  CARD EFFECT: "Deepsea Reaper"
//  Creature (Summoning Magic Lv2) — 10 HP
//
//  Signature Deepsea bounce-placement.
//  On-summon (optional): pick any Creature on
//  the board and defeat it (send to discard).
//  1 per turn.
// ═══════════════════════════════════════════

const { hasCardType } = require('./_hooks');
const {
  inherentActionIfBounceable,
  canBypassLevelReqIfBounceable,
  canBypassFreeZoneIfBounceable,
  canPlaceOnOccupiedSlotIfBounceable,
  getBouncePlacementTargetsList,
  tryBouncePlace,
  canSummonPerTurnLimit,
  markSummonedPerTurnLimit,
  promptOptionalOnSummon,
} = require('./_deepsea-shared');

const CARD_NAME = 'Deepsea Reaper';

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'scythe_cut' }, impactMs: 260,
  },

  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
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
      const cardDB = engine._getCardDB();

      const creatures = [];   // „any Creature on the board" schließt ihn selbst ein (Spielgestalter 25.12.2026)
      for (const inst of engine.cardInstances) {
        if (inst.zone !== 'support') continue;
        const cd = inst.counters?._cardDataOverride || cardDB[inst.name]; // token-override-aware (Biomancy Token — Als AoE-Report)
        if (!cd || !hasCardType(cd, 'Creature')) continue;
        if (inst.faceDown) continue;
        creatures.push(inst);
      }
      if (creatures.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      if (!(await promptOptionalOnSummon(ctx, CARD_NAME,
        'Defeat any Creature on the board?'
      ))) return;

      const target = await ctx.promptDamageTarget({
        side: 'any', types: ['creature'],
        title: CARD_NAME,
        description: 'Pick a Creature to defeat.',
        confirmLabel: '💀 Defeat!',
        confirmClass: 'btn-danger',
        cancellable: true,
      });
      if (!target || !target.cardInstance) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      // Scythe cut animation on the victim BEFORE destruction so the
      // player sees the blade that killed the creature.
      const victim = target.cardInstance;
      engine._broadcastEvent('play_zone_animation', {
        type: 'scythe_cut', owner: victim.controller ?? victim.owner,
        heroIdx: victim.heroIdx, zoneSlot: victim.zoneSlot,
      });
      await engine._delay(550);

      await engine.actionDestroyCard(ctx.card, victim);
      engine.sync();
    },
  },
};
