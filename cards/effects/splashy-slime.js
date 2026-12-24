// ═══════════════════════════════════════════
//  CARD EFFECT: "Splashy Slime"
//  Creature — On summon: Gain 4 Gold × number
//  of unique lv 0 Creatures (by original level)
//  you control.
//  At the start of owner's turn, gain 1 level.
// ═══════════════════════════════════════════


const { slimeLevelUpHook, levelNullNamen, slimeSzene, slimeGelandet } = require('./_slime-shared');

module.exports = {
  activeIn: ['support'],

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      await slimeGelandet(ctx);   // erst steht der Slime samt Figur auf dem Brett, dann wirkt er
      const pi = ctx.cardOwner;
      const ps = ctx.players[pi];

      const uniqueNames = levelNullNamen(engine, pi);
      const count = uniqueNames.size;
      if (count === 0) return; // Shouldn't happen since Splashy Slime itself is lv 0

      const goldAmount = 4 * count;
      engine.log('splashy_gold', { player: ps.username, count, amount: goldAmount, creatures: [...uniqueNames] });

      slimeSzene(ctx, 'splashy', null, count);
      // Use standard gold gain action — triggers the +X animation automatically
      await engine.actionGainGold(pi, goldAmount);
    },

    // Als Ruling (Al 26.10.): „you may increase this Creature's level by 1" = Ja/Nein-Frage (Nein/Abbruch: Stufe bleibt) — `_slime-shared`.
    onTurnStart: slimeLevelUpHook('Splashy Slime'),
  },
};
