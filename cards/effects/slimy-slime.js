// ═══════════════════════════════════════════
//  CARD EFFECT: "Slimy Slime"
//  Creature — On summon, choose any target on
//  the board (Hero or Creature) and heal it for
//  80 HP. At the start of owner's turn, gain 1
//  level.
// ═══════════════════════════════════════════

const { slimeLevelUpHook, slimeGelandet } = require('./_slime-shared');

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'slimy_heal_goo' }, impactMs: 260,
  },

  activeIn: ['support'],

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      await slimeGelandet(ctx);   // erst steht der Slime samt Figur auf dem Brett, dann wirkt er

      const selected = await ctx.promptMultiTarget({
        types: ['hero', 'creature'],
        side: 'any',
        max: 1,
        // ★ v1470 (Als Heal-Befund 28.9.): als HEILUNG markieren, wie Heal —
        // sonst greifen die CPU-Heil-Sicherungen (Gegner nur mit
        // healReversed) für diesen Prompt nicht.
        isHealing: true,
        title: 'Slimy Slime',
        description: 'Select a target to heal for 80 HP.',
        confirmLabel: 'Heal!',
        confirmClass: 'btn-success',
        cancellable: false,   // pflichtwahl: „When you summon this Creature, choose …" ohne „may"
        condition: (t, eng) => {
          if (t.type === 'hero') {
            const hero = eng.gs.players[t.owner]?.heroes?.[t.heroIdx];
            return !!(hero && hero.hp > 0);
          }
          if (t.type === 'equip' && t.cardInstance) {
            return !t.cardInstance.faceDown;
          }
          return false;
        },
      });

      if (selected.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm
      const target = selected[0];

      if (target.type === 'hero') {
        const hero = engine.gs.players[target.owner]?.heroes?.[target.heroIdx];
        if (!hero) return;
        engine._broadcastEvent('play_zone_animation', {
          type: 'slimy_heal_goo',
          owner: target.owner, heroIdx: target.heroIdx, zoneSlot: -1,
        });
        await ctx.healHero(hero, 80);
      } else if (target.type === 'equip') {
        const inst = target.cardInstance || engine.zielKreatur(target);
        if (!inst) return;
        engine._broadcastEvent('play_zone_animation', {
          type: 'slimy_heal_goo',
          owner: target.owner, heroIdx: target.heroIdx, zoneSlot: target.slotIdx,
        });
        await ctx.healCreature(inst, 80);
      }
      engine.log('slimy_slime_heal', {
        target: target.cardName, type: target.type, amount: 80,
      });
    },

    // Als Ruling (Al 26.10.): „you may increase this Creature's level by 1" = Ja/Nein-Frage (Nein/Abbruch: Stufe bleibt) — `_slime-shared`.
    onTurnStart: slimeLevelUpHook('Slimy Slime'),
  },
};
