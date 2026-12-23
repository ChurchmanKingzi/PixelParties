// ═══════════════════════════════════════════
//  CARD EFFECT: "Bakhm, the Desert Digger"
//  Hero — PACMAN archetype
//
//  Effect 1: Whenever ANY Surprise is activated,
//  Bakhm chains: prompt owner to deal 100 damage
//  to a single target. Als Ruling (Al 26.10.): Schadenstyp
//  'hero' (Heldeneffekt) — Zielwahl und beide Schadensaufrufe.
//
//  Effect 2: Bakhm's own Support Zones can also
//  hold face-down Surprise Creatures (acting as
//  extra Surprise Zones). Handled by engine via
//  the bakhmSurpriseSlots system.
// ═══════════════════════════════════════════

const { frostStumm } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht
module.exports = {
  requiresTarget: true,
  // ^ Tagged for Blinded gating — see cards/effects/_hooks.js (blinded status).
  activeIn: ['hero'],

  // CPU threat assessment (damage supporter). 100 damage per Surprise
  // activation; rough per-turn yield scales with the owner's current
  // Surprise count (face-down Creatures in surprise zones + bakhm slots).
  supportYield(ctx) {
    const { engine, pi } = ctx;
    // Ruling 2.12.2026: die verdeckten Surprises in Bakhms Support Zones zählen mit (`surprisesAufBrett`; vorher nur die Surprise Zones, entgegen dem Kommentar oben).
    if (typeof engine?.surprisesAufBrett !== 'function') return { damagePerTurn: 0 };
    const surprises = engine.surprisesAufBrett({ kontrolleur: pi, nurVerdeckt: false, nurSurprises: false }).length;
    return { damagePerTurn: 50 * surprises };
  },

  hooks: {
    /**
     * After any Surprise is activated (by any player),
     * Bakhm prompts its owner to deal 100 damage to a target.
     */
    onSurpriseActivated: async (ctx) => {
      const engine = ctx._engine;
      const gs = engine.gs;
      const pi = ctx.cardOwner;
      const heroIdx = ctx.cardHeroIdx;
      const feld = ctx.cardHeroOwner ?? pi;   // Styx 28.9.: Brettseite des Helden
      const hero = ctx.attachedHero ?? gs.players[feld]?.heroes?.[heroIdx];

      // Bakhm must be alive and not incapacitated
      if (!hero?.name || hero.hp <= 0) return;
      if (frostStumm(ctx._engine, hero) || hero.statuses?.stunned || hero.statuses?.negated) return;

      // Sand twister animation on Bakhm
      engine._broadcastEvent('play_zone_animation', {
        type: 'sand_twister', owner: feld,
        heroIdx, zoneSlot: -1,
      });
      await engine._delay(300);

      // Prompt for damage target
      const target = await ctx.promptDamageTarget({
        side: 'any',
        types: ['hero', 'creature'],
        damageType: 'hero',   // Als Ruling (Al 26.10.): „Auf Hero umstellen" — ein Heldeneffekt (CARD_API Schadenstypen), kein Angriff und kein 'other'
        baseDamage: 100,
        title: 'Bakhm, the Desert Digger',
        description: 'A Surprise was activated! Deal 100 damage to a target.',
        confirmLabel: '🌪️ Strike! (100)',
        confirmClass: 'btn-danger',
        cancellable: false,
        noSpellCancel: true,
      });

      if (!target) return;

      // Sand twister animation on the target
      if (target.type === 'hero') {
        engine._broadcastEvent('play_zone_animation', {
          type: 'sand_twister', owner: target.owner,
          heroIdx: target.heroIdx, zoneSlot: -1,
        });
      } else if (target.type === 'equip') {
        engine._broadcastEvent('play_zone_animation', {
          type: 'sand_twister', owner: target.owner,
          heroIdx: target.heroIdx, zoneSlot: target.slotIdx,
        });
      }
      await engine._delay(400);

      // Deal damage
      if (target.type === 'hero') {
        const targetHero = gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (targetHero && targetHero.hp > 0) {
          await ctx.dealDamage(targetHero, 100, 'hero');
        }
      } else if (target.type === 'equip') {
        const inst = target.cardInstance || engine.cardInstances.find(c =>
          c.owner === target.owner && c.zone === 'support' &&
          c.heroIdx === target.heroIdx && c.zoneSlot === target.slotIdx
        );
        if (inst) {
          await engine.actionDealCreatureDamage(
            { name: 'Bakhm, the Desert Digger', owner: pi, heroIdx, heroOwner: ctx.cardHeroOwner ?? pi },   // Als Befund 29.9.: Brettseite des Wirkers
            inst, 100, 'hero',
            { sourceOwner: pi, canBeNegated: true },
          );
        }
      }

      engine.sync();
      await engine._delay(200);
    },
  },

  /**
   * Check if a hero is Bakhm and can use support zones as surprise zones.
   * Called by the engine to determine if a support zone can hold face-down surprises.
   */
  isBakhmHero: true,
};
