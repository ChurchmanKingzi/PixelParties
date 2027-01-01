// ═══════════════════════════════════════════
//  CARD EFFECT: "Tier 1 - Virus"
//  Spell (Decay Magic / Magic Arts Lv1, Normal) — „Tiered Spells" (PP MBS1), Regeln: `_tier-shared.js`
//
//  "Inflict 1 Stack of Poison to a target. For the rest of the game, all "Tier 2 - Sickness" Spells make your
//  opponent discard 1 additional card from their hand. If this is the first "Tier" Spell you use since the
//  beginning of the game, this counts as an additional Action. This Spell can never be used as an additional
//  Action, except through its own effect."
//
//  Der Bonus für „Sickness" gilt für beide Spieler und stapelt (`gs.tierBoni.sickness`).
// ═══════════════════════════════════════════

const T = require('./_tier-shared');

const CARD_NAME = 'Tier 1 - Virus';

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU plant die Reihenfolge Tier 1 → 2 → 3 nicht und vergiftet nach allgemeiner Zielwahl.',

  requiresTarget: true,
  nurEigeneZusatzaktion: true,
  inherentAction: (gs, pi) => T.erstesMalTier(gs, pi),

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine, gs = engine.gs, pi = ctx.cardOwner, heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || gs.players[pi]?.heroes?.[heroIdx];
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;
      const ziel = await ctx.promptDamageTarget({
        side: 'any', types: ['hero', 'creature'], damageType: 'decay_spell', dealsDamage: false, appliesStatus: 'poisoned',
        title: CARD_NAME, description: 'Inflict 1 Stack of Poison to a target.', confirmLabel: '☠️ Infect', confirmClass: 'btn-danger', cancellable: true,
      });
      if (!ziel || T.abgebrochen(engine)) return;
      await T.zeige(engine, 'virus', { from: T.ortHeld(ctx.cardHeroOwner, heroIdx), to: [T.ortZiel(ziel)] }, 800);
      if (ziel.type === 'hero') await engine.addHeroStatus(ziel.owner, ziel.heroIdx, 'poisoned', { addStacks: 1, appliedBy: pi });
      else {
        const inst = ziel.cardInstance || engine.kreaturAnBrett(ziel.owner, ziel.heroIdx, ziel.slotIdx);
        if (inst) await engine.applyCreatureStatus(inst, 'poisoned', { addStacks: true, stacks: 1, sourceOwner: pi, source: CARD_NAME });
      }
      T.gibBonus(engine, pi, 'sickness', CARD_NAME);
    },
  },
};
