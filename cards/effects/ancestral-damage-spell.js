// ═══════════════════════════════════════════
//  CARD EFFECT: "Ancestral Damage Spell"
//  Spell (Destruction Magic Lv2, Normal) — „Ancestral" (PP MBS1), Regeln: `_ancestral-shared.js`
//
//  "Deal 50 damage to a target. If you choose a Hero you control, draw 1 card. If this is the second card you play
//  from your hand during your turn, this counts as an additional Action."
// ═══════════════════════════════════════════

const A = require('./_ancestral-shared');

const CARD_NAME = 'Ancestral Damage Spell';
const SCHADEN = 50;

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU plant die Karte nicht als zweite Karte des Zuges ein und zielt nicht bewusst auf eigene Helden.',

  requiresTarget: true,
  inherentAction: (gs, pi) => A.istNteKarte(gs, pi, 2),

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine, gs = engine.gs, pi = ctx.cardOwner, heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || gs.players[pi]?.heroes?.[heroIdx];
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;
      const ziel = await ctx.promptDamageTarget({
        side: 'any', types: ['hero', 'creature'], damageType: 'destruction_spell', baseDamage: SCHADEN,
        title: CARD_NAME, description: `Deal ${SCHADEN} damage to a target. Choose a Hero you control to draw 1 card.`, confirmLabel: `🔥 Strike! (${SCHADEN})`, confirmClass: 'btn-danger', cancellable: true,
      });
      if (!ziel || A.abgebrochen(engine)) return;
      const eigener = A.istHeldVon(engine, ziel, pi);
      await A.zeige(engine, 'damage', { from: A.ortHeld(ctx.cardHeroOwner, heroIdx), to: [A.ortZiel(ziel)] }, 800);
      await engine.dealDamageToTargets(ctx.card, [ziel.type === 'hero' ? { type: 'hero', owner: ziel.owner, heroIdx: ziel.heroIdx } : { type: 'creature', inst: ziel.cardInstance || engine.kreaturAnBrett(ziel.owner, ziel.heroIdx, ziel.slotIdx) }], {
        damage: SCHADEN, damageType: 'destruction_spell', sourceName: CARD_NAME, surpriseCheck: false, postTargetCheck: false, animDelay: 0, hitDelay: 0,
      });
      if (eigener) await A.zieheEine(engine, pi, CARD_NAME);
    },
  },
};
