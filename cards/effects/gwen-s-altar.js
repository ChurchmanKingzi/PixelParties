// ═══════════════════════════════════════════
//  CARD EFFECT: "Gwen's Altar"
//  Spell / AREA (Decay Magic Lv1) — PP MBS1, `_blut-shared.js`
//
//  "All Bleed damage is increased by 50."
//
//  Gilt für beide Seiten, über `beforeBleedDamage` (also jeder Bleed-Schaden, auch die Kette der Shared Blood Tanks).
//  Zwei Altäre (einer je Spieler) erhöhen um 100. Hintergrund: `app-areas.jsx` (AREA_OVERLAYS).
// ═══════════════════════════════════════════

const B = require('./_blut-shared');

const CARD_NAME = "Gwen's Altar";
const PLUS = 50;

module.exports = {
  activeIn: ['hand', 'area'],

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand' || ctx.playedCard?.id !== ctx.card?.id) return;
      await ctx._engine.placeArea(ctx.cardOwner, ctx.card);
      ctx._engine.log('gwens_altar_placed', { player: ctx._engine.gs.players[ctx.cardOwner]?.username, card: CARD_NAME });
      ctx._engine.sync();
    },

    beforeBleedDamage: async (ctx) => {
      if (ctx.card?.zone !== 'area') return;
      const z = ctx.bleedTarget, engine = ctx._engine;
      // Ausgenommen wie bei jeder Spell-Area: Diver Helmet, Shipwrecked, Anti Magic, Black-Thorn Dragon (Entscheidung 226); Energy Aura fängt die Erhöhung ab (Entscheidung 240).
      if (z?.kind === 'creature') { if (engine.karteIstVonAreasAusgenommen(z.inst)) return; }
      else if (z) {
        if (engine.heldIstVonAreasAusgenommen(z.owner, z.heroIdx, ctx.card)) return;
        const hero = engine.gs.players[z.owner]?.heroes?.[z.heroIdx];
        if (hero?.hp > 0 && await engine.spellSchildFaengtAb(hero, CARD_NAME)) return;
      }
      ctx.modifyAmount(PLUS);
      if (z) {
        const ort = { owner: z.owner, heroIdx: z.heroIdx, zoneSlot: z.kind === 'creature' ? (z.inst?.zoneSlot ?? -1) : -1 };
        await B.zeige(ctx._engine, 'altar', { from: ort, to: [ort] }, 0);
      }
    },
  },
};
