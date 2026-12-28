// ═══════════════════════════════════════════
//  CARD EFFECT: "Staff of The Magician"
//  Artifact (Equipment) — „Talismans of Fate" (PP MBS1)
//
//  "While you have exactly 1 card in your hand, any effect that would let you draw 1 or more cards lets you draw
//  that many cards +1 instead."
//
//  Nur Effekt-Züge (Spielgestalter 28.12.2026: das normale Ziehen der Resource Phase ist kein „effect"); Potion-Deck-Züge zählen. Zwei Staffs: +2.
//  Ein kombinierter Zug (Haupt + Potion) zählt nur einmal (`zweiterTeil`).
// ═══════════════════════════════════════════

const T = require('./_talisman-shared');

const CARD_NAME = 'Staff of The Magician';

module.exports = {
  isEquip: true,
  activeIn: ['support'],

  hooks: {
    beforeDrawBatch: async (ctx) => {
      const engine = ctx._engine, inst = ctx.card;
      if (ctx.zweiterTeil || !(ctx.amount > 0)) return;
      if (ctx.playerIdx !== ctx.cardOwner || !T.wirksam(engine, inst, CARD_NAME)) return;
      if (!ctx.drawBonus || T.handZahl(engine, ctx.cardOwner) !== 1) return;
      ctx.drawBonus(1);
      await T.zeige(engine, 'staff', { from: T.ort(engine, inst) }, 350);
      engine.log('talisman', { player: engine.gs.players[ctx.cardOwner].username, card: CARD_NAME, what: 'draws 1 extra card' });
    },
  },
};
