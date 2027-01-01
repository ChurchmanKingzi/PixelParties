// ═══════════════════════════════════════════
//  CARD EFFECT: "Ancestral Murder Spell"
//  Spell (Decay Magic Lv3, Normal) — „Ancestral" (PP MBS1), Regeln: `_ancestral-shared.js`
//
//  "Inflict 1 Stack of Poison a target. If you choose a Hero you control, draw 1 card. If this is the third card you
//  play from your hand during your turn, this counts as an additional Action."
// ═══════════════════════════════════════════

const A = require('./_ancestral-shared');

const CARD_NAME = 'Ancestral Murder Spell';

module.exports = {
  // ★ CPU-Lücke (siehe `_cpu-leitplanken.js`): wer Rails für ein Deck mit dieser Karte baut, muss sie behandeln.
  cpuLuecke: 'Die CPU plant die Karte nicht als dritte Karte des Zuges ein und zielt nicht bewusst auf eigene Helden.',

  requiresTarget: true,
  inherentAction: (gs, pi) => A.istNteKarte(gs, pi, 3),

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine, gs = engine.gs, pi = ctx.cardOwner, heroIdx = ctx.cardHeroIdx;
      const hero = ctx.attachedHero || gs.players[pi]?.heroes?.[heroIdx];
      if (!hero?.name || engine.wirkerBesiegt(hero)) return;
      const ziel = await ctx.promptDamageTarget({
        side: 'any', types: ['hero', 'creature'], damageType: 'decay_spell', dealsDamage: false, appliesStatus: 'poisoned',
        title: CARD_NAME, description: 'Inflict 1 Stack of Poison to a target. Choose a Hero you control to draw 1 card.', confirmLabel: '🗡️ Strike', confirmClass: 'btn-danger', cancellable: true,
      });
      if (!ziel || A.abgebrochen(engine)) return;
      const eigener = A.istHeldVon(engine, ziel, pi);
      await A.zeige(engine, 'murder', { from: A.ortHeld(ctx.cardHeroOwner, heroIdx), to: [A.ortZiel(ziel)] }, 900);
      if (ziel.type === 'hero') await engine.addHeroStatus(ziel.owner, ziel.heroIdx, 'poisoned', { addStacks: 1, appliedBy: pi });
      else {
        const inst = ziel.cardInstance || engine.kreaturAnBrett(ziel.owner, ziel.heroIdx, ziel.slotIdx);
        if (inst) await engine.applyCreatureStatus(inst, 'poisoned', { addStacks: true, stacks: 1, sourceOwner: pi, source: CARD_NAME });
      }
      if (eigener) await A.zieheEine(engine, pi, CARD_NAME);
    },
  },
};
