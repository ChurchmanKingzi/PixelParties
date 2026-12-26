// ═══════════════════════════════════════════
//  CARD EFFECT: "Shiny Slime"
//  Creature — On summon: Draw 1 card for each
//  unique lv 0 Creature (by original level) you
//  control, including this one. Cards drawn 1 by
//  1 with delay.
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
      if (count === 0 || !require('./_draw-block-shared').ziehFrageLohnt(engine, pi, count)) return engine.summonEffektFizzelt(ctx.card, 'Shiny Slime', { stumm: true });   // unter Hand-/Zieh-Sperre (Tuscan Artist: 2/3 Karten) zöge man nichts: kein Angebot, nichts verbraucht
      // „you MAY draw …": Ja/Nein-Frage, wie beim Stufenanstieg (die CPU zieht wie bisher immer).
      const ja = await ctx.promptConfirmEffect({
        title: 'Shiny Slime',
        message: `Draw ${count} card${count === 1 ? '' : 's'}?`,
        cpuAutoConfirm: true,
      });
      if (!ja) return engine.summonEffektFizzelt(ctx.card, 'Shiny Slime', { stumm: true });   // W11/R4: abgelehntes „you may" → Blob stumm

      engine.log('shiny_draw', { player: ps.username, count, creatures: [...uniqueNames] });

      slimeSzene(ctx, 'shiny');
      // Draw cards
      await engine.actionDrawCards(pi, count);
    },

    // Als Ruling (Al 26.10.): „you may increase this Creature's level by 1" = Ja/Nein-Frage (Nein/Abbruch: Stufe bleibt) — `_slime-shared`.
    onTurnStart: slimeLevelUpHook('Shiny Slime'),
  },
};
