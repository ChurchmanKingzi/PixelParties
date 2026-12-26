// ═══════════════════════════════════════════
//  CARD EFFECT: "Flying Island in the Sky"
//  Artifact (Equipment) — Equip to a Hero.
//  Adds 2 creature-only Support Zones.
//  When removed, creatures in those zones
//  are defeated and go to discard.
// ═══════════════════════════════════════════

const { verlaesstSelbst } = require('./_hooks');

module.exports = {
  activeIn: ['support'],
  isEquip: true,

  /**
   * „Equip this card to a Hero YOU CONTROL." — ohne diese Fahne war die
   * Insel auch auf gegnerische Helden zu legen (Als Befund 5.9.):
   * gewoehnliche Ausruestung ohne eigene Beschraenkung darf im Haus auf
   * BEIDE Seiten, und die Insel fiel als unbeschraenkt durch.
   */
  equipOwnSideOnly: true,

  hooks: {
    onPlay: async (ctx) => {
      if (ctx._teleportBewegung) return;   // Teleport: die Insel und ihre Extra-Zonen sind in der Spalte liegen geblieben
      // Add 2 island zones to the equipped hero
      const engine = ctx._engine;
      engine.addIslandZones(ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, 2);   // Styx 28.9.: Brettseite
    },

    onCardLeaveZone: async (ctx) => {
      // Only react to Flying Island's own departure from a Support Zone.
      if (ctx._teleportBewegung || !verlaesstSelbst(ctx)) return;   // Teleport: „cards in their Support Zones remain where they were"
      // Remove ONLY the 2 islands this specific card added. Passing the
      // explicit count keeps stacked Flying Islands from wiping each other
      // out when just one is destroyed.
      const engine = ctx._engine;
      await engine.removeIslandZones(ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, 2, ctx.fromZoneSlot ?? ctx.card.zoneSlot);   // Styx 28.9.: Brettseite
    },
  },
};
