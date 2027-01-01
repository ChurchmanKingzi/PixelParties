// ═══════════════════════════════════════════
//  CARD EFFECT: "Ancestral Healing Spell"
//  Spell (Support Magic Lv1, Normal) — „Ancestral" (PP MBS1), Regeln: `_ancestral-shared.js`
//
//  "Choose a target and heal it for 50 HP. If you choose an opponent's Hero, draw 1 card. If this is the first card
//  you play from your hand during your turn, this counts as an additional Action."
// ═══════════════════════════════════════════

const A = require('./_ancestral-shared');

const CARD_NAME = 'Ancestral Healing Spell';
const HEILUNG = 50;

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU heilt nach allgemeiner Zielwahl und wählt nicht bewusst gegnerische Helden, um zu ziehen.',

  requiresTarget: true,
  includesHealing: true,
  spellVisual: { impact: { type: 'heal_sparkle' }, impactMs: 260 },
  inherentAction: (gs, pi) => A.istNteKarte(gs, pi, 1),

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine, gs = engine.gs, pi = ctx.cardOwner, heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || gs.players[pi]?.heroes?.[heroIdx];
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;
      const ziel = await ctx.promptDamageTarget({
        side: 'any', types: ['hero', 'creature'], damageType: 'support_spell', dealsDamage: false, isHealing: true,
        title: CARD_NAME, description: `Heal a target for ${HEILUNG} HP. Choose an opponent's Hero to draw 1 card.`, confirmLabel: `💚 Bless! (${HEILUNG})`, confirmClass: 'btn-success', cancellable: true,
      });
      if (!ziel || A.abgebrochen(engine)) return;
      const gegnerHeld = ziel.type === 'hero' && !A.istHeldVon(engine, ziel, pi);
      await A.zeige(engine, 'healing', { from: A.ortHeld(ctx.cardHeroOwner, heroIdx), to: [A.ortZiel(ziel)] }, 800);
      const geschuetzt = gs.firstTurnProtectedPlayer != null && ziel.owner === gs.firstTurnProtectedPlayer && ziel.owner !== pi;
      if (!geschuetzt && ziel.type === 'hero') {
        const h = gs.players[ziel.owner]?.heroes?.[ziel.heroIdx];
        if (h && h.hp > 0) await ctx.healHero(h, HEILUNG);
      } else if (!geschuetzt) {
        const inst = ziel.cardInstance || engine.kreaturAnBrett(ziel.owner, ziel.heroIdx, ziel.slotIdx);
        if (inst) await ctx.healCreature(inst, HEILUNG);
      }
      if (gegnerHeld) await A.zieheEine(engine, pi, CARD_NAME);
    },
  },
};
