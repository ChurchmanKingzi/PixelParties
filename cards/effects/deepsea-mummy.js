// ═══════════════════════════════════════════
//  CARD EFFECT: "Deepsea Mummy"
//  Creature (Summoning Magic Lv1) — 100 HP
//
//  Signature Deepsea bounce-placement.
//  On-summon (optional): stun a chosen target
//  for 1 turn. 1 per turn.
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
  promptOptionalOnSummon,
} = require('./_deepsea-shared');
const { szene, zielZone, kartenZone, WICKEL_MS } = require('./_film-szenen-shared');
const { slimeGelandet: gelandet } = require('./_slime-shared');

const CARD_NAME = 'Deepsea Mummy';

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'electric_strike' }, impactMs: 260,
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
      await gelandet(ctx);   // erst steht sie mit ihrer Figur auf dem Brett, dann wirkt sie (Spielgestalter 24.12.2026)

      if (!(await promptOptionalOnSummon(ctx, CARD_NAME, 'Stun a target for 1 turn?'))) return;

      const target = await ctx.promptDamageTarget({
        side: 'any', types: ['hero', 'creature'],
        title: CARD_NAME,
        // CPU-Vertrag: deklariert den anzuwendenden Status, damit der
        // Ziel-Picker immune Ziele aussortiert (Als Demo: Stun an
        // negative_status_immune-Bill wäre verschwendet).
        appliesStatus: 'stunned',
        dealsDamage: false,
        description: 'Choose a target to Stun for 1 turn.',
        confirmLabel: '💫 Stun!',
        confirmClass: 'btn-info',
        cancellable: true,
      });
      if (!target) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      const engine = ctx._engine;
      // Bandagen schießen aus ihr heraus und wickeln das Ziel ein (app-fx-146); sie bleiben an ihm, solange DIESE Betäubung anhält (`optik`). Liegt sie in keiner Support Zone, bleibt der frühere Blitz.
      const von = kartenZone(engine, ctx.card), optik = von ? 'bandagen' : undefined;
      if (von) await szene(engine, 'play_mummy_wrap', { from: von, to: zielZone(target) }, WICKEL_MS);
      if (target.type === 'hero') {
        await engine.addHeroStatus(target.owner, target.heroIdx, 'stunned', {
          duration: 1, appliedBy: ctx.cardOwner, ...(von ? { optik } : { animationType: 'electric_strike' }),
        });
      } else if (target.cardInstance) {
        // Animation plays unconditionally — fizzles silently on
        // Cardinal-immune / shielded targets but the strike is visible.
        if (!von) engine._broadcastEvent('play_zone_animation', {
          type: 'electric_strike', owner: target.owner,
          heroIdx: target.heroIdx, zoneSlot: target.slotIdx,
        });
        const applied = await engine.applyCreatureStatus(target.cardInstance, 'stunned', {
          sourceOwner: ctx.cardOwner,
          source: CARD_NAME, optik,
        });
        if (applied) engine.log('stun', { target: target.cardInstance.name, by: CARD_NAME, type: 'creature' });
      }
      engine.sync();
    },
  },
};
