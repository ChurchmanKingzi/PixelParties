// ═══════════════════════════════════════════
//  CARD EFFECT: "Icy Slime"
//  Creature — On summon, choose any target
//  that is not Frozen or Immune and Freeze it.
//  At the start of owner's turn, gain 1 level.
// ═══════════════════════════════════════════

/**
 * „until the end of your next turn": der Frost hängt am Ende MEINES nächsten Zuges, gleich auf welcher Seite das Ziel steht und in wessen Zug der Slime kommt
 * (`endetMitZugVon`, Engine `_taueMitZugende`) — nicht an den Zugenden des Ziel-Kontrolleurs, sonst taute ein gegnerisches Ziel schon am Ende seines Zuges auf.
 */
const frostDauer = (casterIdx) => ({ duration: 1, endetMitZugVon: casterIdx });

const { getrageneStatus } = require('./_hooks');   // auch der stillgelegte Frost/Stun von Grand Inquisitor Karian
const { slimeLevelUpHook, slimeGelandet } = require('./_slime-shared');

module.exports = {
  // ★★ v1182 — ENTKOPPELTE BILDER (CARD_API): wird die Karte NEGIERT,
  // laeuft ihr Effekt-Rumpf nie — die Engine spielt dann diese Bilder.
  // Im normalen Weg bleibt es bei den Broadcasts im Effekt selbst.
  spellVisual: {
    impact: { type: 'ice_encase' }, impactMs: 260,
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
        title: 'Icy Slime',
        description: 'Select a target to Freeze.',
        // Sagt dem CPU-Ziel-Gate, WELCHEN Status diese Abfrage anwendet.
        // Ohne die Angabe lief das Gate gar nicht, und die CPU verbrannte
        // ihre Freezes an Helden, die Johanna schuetzt (Als Demo 9.8.).
        appliesStatus: 'frozen',
        confirmLabel: 'Freeze!',
        confirmClass: 'btn-info',
        cancellable: false,   // pflichtwahl: „When you summon this Creature, choose …" ohne „may"
        condition: (t, eng) => {
          if (t.type === 'hero') {
            const hero = eng.gs.players[t.owner]?.heroes?.[t.heroIdx];
            return hero && !getrageneStatus(hero).frozen && !hero.statuses?.immune;
          }
          if (t.type === 'equip' && t.cardInstance) {
            return !t.cardInstance.counters?.frozen;
          }
          return true;
        },
      });

      if (selected.length === 0) return ctx._engine.summonEffektFizzelt(ctx.card, ctx.cardName, { stumm: true });   // W11/R4: wirkt nicht → Blob stumm
      const target = selected[0];

      if (target.type === 'hero') {
        await engine.addHeroStatus(target.owner, target.heroIdx, 'frozen', {
          ...frostDauer(ctx.cardOwner),
          appliedBy: ctx.cardOwner, animationType: 'ice_encase' });
      } else if (target.type === 'equip') {
        const inst = target.cardInstance || engine.zielKreatur(target);
        if (inst) {
          // Animation plays unconditionally so the player sees the
          // freeze land even when the status fizzles on an immune target.
          engine._broadcastEvent('play_zone_animation', { type: 'ice_encase', owner: target.owner, heroIdx: target.heroIdx, zoneSlot: target.slotIdx });
          await engine.applyCreatureStatus(inst, 'frozen', {
            sourceOwner: ctx.cardOwner,
            source: 'Icy Slime',
            ...frostDauer(ctx.cardOwner),
          });
        }
      }
      engine.log('freeze', { target: target.cardName, by: 'Icy Slime', type: target.type });
    },

    // Als Ruling (Al 26.10.): „you may increase this Creature's level by 1" = Ja/Nein-Frage (Nein/Abbruch: Stufe bleibt) — `_slime-shared`.
    onTurnStart: slimeLevelUpHook('Icy Slime'),
  },
};
