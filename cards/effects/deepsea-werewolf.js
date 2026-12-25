// ═══════════════════════════════════════════
//  CARD EFFECT: "Deepsea Werewolf"
//  Creature (Summoning Magic Lv2) — 80 HP
//
//  Signature Deepsea bounce-placement.
//  On-summon: deal 80 damage to a target
//  (hero or creature). 1 per turn.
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
const { szene, zielZone, kartenZone, WOLF_MS } = require('./_film-szenen-shared');
const { slimeGelandet: gelandet } = require('./_slime-shared');

const CARD_NAME = 'Deepsea Werewolf';
const DAMAGE = 80;

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'claw_maul' }, impactMs: 260,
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
      await gelandet(ctx);   // erst steht er mit seiner Figur auf dem Brett, dann greift er an (Spielgestalter 24.12.2026)

      const target = await ctx.promptDamageTarget({
        side: 'any', types: ['hero', 'creature'],
        damageType: 'creature',
        baseDamage: DAMAGE,
        title: CARD_NAME,
        description: `Deal ${DAMAGE} damage to a target.`,
        confirmLabel: `🐺 ${DAMAGE} Damage!`,
        confirmClass: 'btn-danger',
        cancellable: false,   // pflichtwahl: „choose a target and deal 80 damage to it" (kein „may")
      });
      if (!target) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm

      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      // Die Figur springt aufs Ziel und schlägt dreimal zu (app-fx-146), der Schaden fällt mit dem dritten Hieb; ohne eigene Zone die Krallenstriche von früher.
      const von = kartenZone(engine, ctx.card);
      if (von) await szene(engine, 'play_werewolf_maul', { from: von, to: zielZone(target) }, WOLF_MS);
      else await szene(engine, 'play_zone_animation', { type: 'claw_maul', ...zielZone(target) }, 450);

      if (target.type === 'hero') {
        const tHero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (tHero?.name && tHero.hp > 0) {
          await ctx.dealDamage(tHero, DAMAGE, 'creature');
        }
      } else if (target.cardInstance) {
        await engine.actionDealCreatureDamage(
          ctx.card, target.cardInstance, DAMAGE, 'creature',
          { sourceOwner: pi, canBeNegated: true },
        );
      }
      engine.sync();
    },
  },
};
