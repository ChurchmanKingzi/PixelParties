// ═══════════════════════════════════════════
//  CARD EFFECT: "Shiny Slime"
//  Creature — On summon: Draw 1 card for each
//  unique lv 0 Creature (by original level) you
//  control, including this one. Cards drawn 1 by
//  1 with delay.
//  At the start of owner's turn, gain 1 level.
// ═══════════════════════════════════════════


const { hasCardType, isArtifactCreature } = require('./_hooks');

const { slimeLevelUpHook } = require('./_slime-shared');

module.exports = {
  activeIn: ['support'],

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      const pi = ctx.cardOwner;
      const ps = ctx.players[pi];

      // Count unique level-0 Creature names across our Support Zones.
      // Delegate enumeration to `engine.getCreatureTargets` — it
      // already iterates every Support Zone regardless of host-Hero
      // state (creatures are independent of their Hero) and filters
      // down to actual Creatures, so we only need to layer the
      // level-0 condition on top.
      const cardDB = engine._getCardDB();
      const uniqueNames = new Set();
      for (const t of engine.getCreatureTargets(pi)) {
        // Wirksame Kartendaten (Biomancy-Token tragen den Namen einer Potion).
        // Puppets (nur „waehlbar als Creature") und Artifact Creatures (kein
        // Level — Als Ruling 9.10.) zaehlen nicht als „Creature mit Level 0".
        const c = (t.cardInstance ? engine.getEffectiveCardData(t.cardInstance) : null) || cardDB[t.cardName];
        if (c && hasCardType(c, 'Creature') && !isArtifactCreature(c) && (c.level || 0) === 0) uniqueNames.add(t.cardName); // stufe-ok: Kreatur, kein Spell
      }

      const count = uniqueNames.size;
      if (count === 0) return;
      // „you MAY draw …": Ja/Nein-Frage, wie beim Stufenanstieg (die CPU zieht wie bisher immer).
      const ja = await ctx.promptConfirmEffect({
        title: 'Shiny Slime',
        message: `Draw ${count} card${count === 1 ? '' : 's'}?`,
        cpuAutoConfirm: true,
      });
      if (!ja) return;

      engine.log('shiny_draw', { player: ps.username, count, creatures: [...uniqueNames] });

      // Draw cards
      await engine.actionDrawCards(pi, count);
    },

    // Als Ruling (Al 26.10.): „you may increase this Creature's level by 1" = Ja/Nein-Frage (Nein/Abbruch: Stufe bleibt) — `_slime-shared`.
    onTurnStart: slimeLevelUpHook('Shiny Slime'),
  },
};
