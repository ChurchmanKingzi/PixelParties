// ═══════════════════════════════════════════
//  CARD EFFECT: "Tier 1 - Spark"
//  Spell (Destruction Magic / Magic Arts Lv1, Normal) — „Tiered Spells" (PP MBS1), Regeln: `_tier-shared.js`
//
//  "Deal 50 damage to any target on the board. For the rest of the game, all "Tier 2 - Flare" Spells deal 30
//  additional damage to targets your opponent controls. If this is the first "Tier" Spell you use since the
//  beginning of the game, this counts as an additional Action. This Spell can never be used as an additional
//  Action, except through its own effect."
//
//  Der Bonus für „Flare" gilt für beide Spieler und stapelt (`gs.tierBoni.flare`).
// ═══════════════════════════════════════════

const T = require('./_tier-shared');

const CARD_NAME = 'Tier 1 - Spark';
const SCHADEN = 50;

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU plant die Reihenfolge Tier 1 → 2 → 3 nicht (erster Tier-Spell als Zusatzaktion, Bonus aufbauen).',

  requiresTarget: true,
  nurEigeneZusatzaktion: true,
  inherentAction: (gs, pi) => T.erstesMalTier(gs, pi),

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine, gs = engine.gs, pi = ctx.cardOwner, heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || gs.players[pi]?.heroes?.[heroIdx];
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;
      const ziel = await ctx.promptDamageTarget({
        side: 'any', types: ['hero', 'creature'], damageType: 'destruction_spell', baseDamage: SCHADEN,
        title: CARD_NAME, description: `Deal ${SCHADEN} damage to any target on the board.`,
        confirmLabel: `✨ Spark! (${SCHADEN})`, confirmClass: 'btn-danger', cancellable: true,
      });
      if (!ziel || T.abgebrochen(engine)) return;
      await T.zeige(engine, 'spark', { from: T.ortHeld(ctx.cardHeroOwner, heroIdx), to: [T.ortZiel(ziel)] }, 650);
      await engine.dealDamageToTargets(ctx.card, [ziel.type === 'hero' ? { type: 'hero', owner: ziel.owner, heroIdx: ziel.heroIdx } : { type: 'creature', inst: ziel.cardInstance || engine.kreaturAnBrett(ziel.owner, ziel.heroIdx, ziel.slotIdx) }], {
        damage: SCHADEN, damageType: 'destruction_spell', sourceName: CARD_NAME, surpriseCheck: false, postTargetCheck: false, animDelay: 0, hitDelay: 0,
      });
      T.gibBonus(engine, pi, 'flare', CARD_NAME);
    },
  },
};
