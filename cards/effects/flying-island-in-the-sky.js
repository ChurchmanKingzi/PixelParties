// ═══════════════════════════════════════════
//  CARD EFFECT: "Flying Island in the Sky"
//  Artifact (Equipment) — Equip to a Hero.
//  Adds 2 creature-only Support Zones.
//  When removed, creatures in those zones
//  are defeated and go to discard.
// ═══════════════════════════════════════════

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
      // Fire-site shapes vary (some pass fromOwner/fromZoneSlot, some
      // don't) — only REJECT when a field is explicitly present and
      // mismatches. Engine fire sites that set `_onlyCard` have already
      // filtered this down to the actual leaving instance, so in that
      // case all of these checks pass trivially.
      if (ctx.fromZone !== 'support' || ctx._teleportBewegung) return;   // Teleport: „cards in their Support Zones remain where they were"
      if (ctx.fromOwner !== undefined && ctx.fromOwner !== ctx.cardOwner && ctx.fromOwner !== ctx.cardHeroOwner) return;   // Styx 28.9.: Brettseite
      if (ctx.fromHeroIdx !== undefined && ctx.fromHeroIdx !== ctx.cardHeroIdx) return;
      if (ctx.fromZoneSlot !== undefined && ctx.card?.zoneSlot !== undefined
          && ctx.fromZoneSlot !== ctx.card.zoneSlot) return;
      // Remove ONLY the 2 islands this specific card added. Passing the
      // explicit count keeps stacked Flying Islands from wiping each other
      // out when just one is destroyed.
      const engine = ctx._engine;
      await engine.removeIslandZones(ctx.cardHeroOwner ?? ctx.cardOwner, ctx.cardHeroIdx, 2);   // Styx 28.9.: Brettseite
    },
  },
};
