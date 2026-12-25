// ═══════════════════════════════════════════
//  CARD EFFECT: "Fiery Slime"
//  Creature — On summon, choose any target
//  that is not already Burned and Burn it.
//  Burned ignores Immune.
//  At the start of owner's turn, gain 1 level.
// ═══════════════════════════════════════════

const { slimeLevelUpHook, slimeSzene, zielZone, KLUMPEN_MS, slimeGelandet } = require('./_slime-shared');

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'flame_strike' }, impactMs: 260,
  },

  activeIn: ['support'],

  hooks: {
    onPlay: async (ctx) => {
      const engine = ctx._engine;
      await slimeGelandet(ctx);   // erst steht der Slime samt Figur auf dem Brett, dann wirkt er

      // Note: Burned ignores Immune — so we do NOT filter out immune heroes
      const selected = await ctx.promptMultiTarget({
        types: ['hero', 'creature'],
        side: 'any',
        max: 1,
        title: 'Fiery Slime',
        // Sagt dem CPU-Ziel-Gate, WELCHEN Status diese Abfrage anwendet
        // (Als Auftrag 9.8.). Ohne die Angabe lief das Gate nicht, und
        // die CPU verbrannte Status an Zielen, die Johanna schuetzt.
        appliesStatus: 'burned',
        description: 'Select a target to Burn.',
        confirmLabel: 'Burn!',
        confirmClass: 'btn-danger',
        cancellable: false,   // pflichtwahl: „When you summon this Creature, choose …" ohne „may"
        condition: (t, eng) => {
          if (t.type === 'hero') {
            const hero = eng.gs.players[t.owner]?.heroes?.[t.heroIdx];
            return hero && !hero.statuses?.burned;
          }
          if (t.type === 'equip' && t.cardInstance) {
            // Already-burned creatures don't qualify (no stacking on
            // creature burns). Cardinal-immune / face-down / shielded
            // targets are deliberately NOT filtered — the player picks,
            // the animation plays, the status fizzles. Visual feedback
            // beats silent target absence.
            return !t.cardInstance.counters?.burned;
          }
          return true;
        },
      });

      if (selected.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm
      const target = selected[0];
      slimeSzene(ctx, 'fiery', zielZone(target));   // brennender Klumpen fliegt zum Ziel, der Brand beginnt beim Einschlag
      await engine._delay(KLUMPEN_MS);

      if (target.type === 'hero') {
        await engine.addHeroStatus(target.owner, target.heroIdx, 'burned', {
          appliedBy: ctx.cardOwner,
          animationType: 'flame_strike',
        });
      } else if (target.type === 'equip') {
        const inst = target.cardInstance || engine.zielKreatur(target);
        if (inst) {
          // Animation plays unconditionally — the player needs to see
          // their effect "land" on the target even when the status
          // itself fizzles against an immune creature.
          engine._broadcastEvent('play_zone_animation', { type: 'flame_strike', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: target.slotIdx });
          await engine.applyCreatureStatus(inst, 'burned', {
            sourceOwner: ctx.cardOwner,
            source: 'Fiery Slime',
          });
        }
      }
      engine.log('burn', { target: target.cardName, by: 'Fiery Slime', type: target.type });
    },

    // Als Ruling (Al 26.10.): „you may increase this Creature's level by 1" = Ja/Nein-Frage (Nein/Abbruch: Stufe bleibt) — `_slime-shared`.
    onTurnStart: slimeLevelUpHook('Fiery Slime'),
  },
};
