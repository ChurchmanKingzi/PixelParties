// ═══════════════════════════════════════════
//  CARD EFFECT: "Tier 1 - Mend"
//  Spell (Magic Arts / Support Magic Lv1, Normal) — „Tiered Spells" (PP MBS1), Regeln: `_tier-shared.js`
//
//  "Heal a target for 50 HP. For the rest of the game, all "Tier 2 - Healing Touch" Spells also heal each target
//  that they remove at least 1 negative status effect from for 80 HP. If this is the first "Tier" Spell you use
//  since the beginning of the game, this counts as an additional Action. This Spell can never be used as an
//  additional Action, except through its own effect."
//
//  Der Bonus für „Healing Touch" gilt für beide Spieler und stapelt: 80 Heilung JE zuvor gelöstem Mend
//  (`gs.tierBoni.touch`).
// ═══════════════════════════════════════════

const T = require('./_tier-shared');

const CARD_NAME = 'Tier 1 - Mend';
const HEILUNG = 50;

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU plant die Reihenfolge Tier 1 → 2 → 3 nicht und heilt nach allgemeiner Zielwahl.',

  requiresTarget: true,
  includesHealing: true,
  spellVisual: { impact: { type: 'heal_sparkle' }, impactMs: 260 },
  nurEigeneZusatzaktion: true,
  inherentAction: (gs, pi) => T.erstesMalTier(gs, pi),

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine, gs = engine.gs, pi = ctx.cardOwner, heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || gs.players[pi]?.heroes?.[heroIdx];
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;
      const ziel = await ctx.promptDamageTarget({
        side: 'any', types: ['hero', 'creature'], damageType: 'support_spell', dealsDamage: false, isHealing: true,
        title: CARD_NAME, description: `Heal a target for ${HEILUNG} HP.`, confirmLabel: `💚 Mend! (${HEILUNG})`, confirmClass: 'btn-success', cancellable: true,
      });
      if (!ziel || T.abgebrochen(engine)) return;
      await T.zeige(engine, 'mend', { from: T.ortHeld(ctx.cardHeroOwner, heroIdx), to: [T.ortZiel(ziel)] }, 800);
      const geschuetzt = gs.firstTurnProtectedPlayer != null && ziel.owner === gs.firstTurnProtectedPlayer && ziel.owner !== pi;
      if (!geschuetzt && ziel.type === 'hero') {
        const h = gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
        if (h && h.hp > 0) await ctx.healHero(h, HEILUNG);
      } else if (!geschuetzt) {
        const inst = ziel.cardInstance || engine.kreaturAnBrett(ziel.owner, ziel.heroIdx, ziel.slotIdx);
        if (inst) await ctx.healCreature(inst, HEILUNG);
      }
      T.gibBonus(engine, pi, 'touch', CARD_NAME);
    },
  },
};
