// ═══════════════════════════════════════════
//  CARD EFFECT: "Medea, the Swamp Witch"
//  Hero — Passive effect:
//
//  For each living, non-negated Medea a player
//  controls, all Poison damage dealt to their
//  OPPONENT is doubled.
//
//  1 Medea: ×2 (60 per stack)
//  2 Medeas: ×4 (120 per stack)
//  3 Medeas: ×8 (240 per stack)
//
//  Implemented via the modifyPoisonDamage hook.
//  The hook fires for the player TAKING damage;
//  we count living non-negated Medeas on the
//  opponent's side to determine the multiplier.
// ═══════════════════════════════════════════

const { frostStumm } = require('./_hooks');   // Frost unter Chilly Dog negiert nicht
module.exports = {
  activeIn: ['hero'],

  // CPU threat assessment (damage supporter). Each Medea doubles poison
  // damage dealt to the CPU's side — so the more poison stacks on OUR
  // heroes, the more extra damage she pumps through. Modeled as
  // 30 damage × poison-stacks on cpuIdx's heroes (a single Medea's ×2
  // contribution above baseline).
  supportYield(ctx) {
    const { engine, cpuIdx } = ctx;
    if (cpuIdx == null || cpuIdx < 0) return { damagePerTurn: 0 };
    const cpuPs = engine.gs.players[cpuIdx];
    if (!cpuPs) return { damagePerTurn: 0 };
    let stacks = 0;
    for (const h of (cpuPs.heroes || [])) {
      // Engine-Form: statuses.poisoned = { stacks: N } (der alte Lesezugriff
      // auf statuses.poison lieferte immer 0 → supportYield meldete 0 Schaden).
      const pz = h?.statuses?.poisoned;
      if (pz) stacks += (Number(pz.stacks) > 0 ? Number(pz.stacks) : 1);
    }
    return { damagePerTurn: 30 * stacks };
  },

  hooks: {
    /**
     * Modify poison damage dealt to a player.
     * ctx.playerIdx = the player taking poison damage.
     * We count Medeas on the OPPONENT's side.
     * Each card only needs to report itself — the hook
     * fires once per registered card instance, so we
     * just double the amount each time this card's
     * hook fires (if the Medea is alive and un-negated).
     */
    modifyPoisonDamage(ctx) {
      // This hook fires for the card instance (Medea) that owns it.
      // Check this Medea is alive and not negated
      const hero = ctx.attachedHero;
      if (!hero || !hero.name || hero.hp <= 0) return;

      // Only boost if this Medea belongs to the OPPONENT of the player taking damage.
      // Kontrolle statt Seite (Styx 28.9.): zaehlt fuer Medeas KONTROLLEUR.
      const medeaSide = ctx._engine?.heroSideOf
        ? ctx._engine.heroSideOf(ctx.cardOwner, hero) : ctx.cardOwner;
      if (medeaSide === ctx.playerIdx) return;
      if (frostStumm(ctx._engine, hero) || hero.statuses?.stunned || hero.statuses?.negated) return;

      // Double the damage
      ctx.setAmount(ctx.amount * 2);
    },
  },
};
