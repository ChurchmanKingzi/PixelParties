// ═══════════════════════════════════════════
//  CARD EFFECT: "Keys of The Hierophant"
//  Artifact (Equipment) — „Talismans of Fate" (PP MBS1)
//
//  "While you have exactly 5 cards in your hand, you may once per turn gain Gold equal to 2 times the number of
//  other Artifacts equipped to Heroes you control."
// ═══════════════════════════════════════════

const T = require('./_talisman-shared');

const CARD_NAME = 'Keys of The Hierophant';
const GOLD_JE = 2;

const andere = (engine, pi, selbst) => T.angelegteArtefakte(engine, pi).filter(i => i.id !== selbst?.id).length;

module.exports = {
  ...T.aktivierbar(5),

  canActivateEquipEffect(ctx) {
    const engine = ctx._engine;
    return T.handBedingung(ctx, 5) && andere(engine, ctx.cardOwner, ctx.card) > 0;
  },

  async onEquipEffect(ctx) {
    const engine = ctx._engine, pi = ctx.cardOwner, inst = ctx.card;
    const gold = GOLD_JE * andere(engine, pi, inst);
    if (gold <= 0) return false;
    await T.zeige(engine, 'keys', { from: T.ort(engine, inst), n: gold }, 700);
    await engine.actionGainGold(pi, gold, { source: CARD_NAME });
    engine.log('talisman', { player: engine.gs.players[pi].username, card: CARD_NAME, what: `gained ${gold} Gold` });
    engine.sync();
    return true;
  },
};
