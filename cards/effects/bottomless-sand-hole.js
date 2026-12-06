'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Bottomless Sand Hole"
//  Spell (Magic Arts Lv2, Area)
//
//  „While this card remains on the board, all Creatures that are moved from the board to anywhere else are deleted instead."
//
//  Dieselbe Ersatzwirkung wie Ankhota, the Burier — nur ohne Ankhotas Zuwachs und als Area (beide Seiten):
//   • besiegt (Schaden, Brand, Gift, Zerstörung, Opfer) → gelöscht statt abgelegt (`engine.areaLoeschtKreatur`, Todespfade in `_engine.js`);
//   • JEDER andere Weg vom Brett (zurück auf die Hand, ins Deck, in die Ablage, …) → `_actionMoveCardKern` biegt das Ziel auf den Gelöscht-Stapel um;
//   • die Sonderwege, die den zentralen Move umgehen (Dark Deepsea God & Deepsea-Bounce, Expedition, Mass Routing, Tengu Windstorm, Dive Bomblebee, Gold Trap …),
//     fragen `engine.ankhotaLoeschtVomBrett` / `ankhotaLoeschtSonderweg` — die Area zählt dort mit. Die Wirkung der Karte selbst läuft weiter (Dark Deepsea God wird beschworen,
//     Expedition macht ihren Schaden); nur die Creature landet im Gelöscht-Stapel.
//   • Nicht betroffen: Creatures, die von Areas ausgenommen sind (Diver Helmet, Shipwrecked), Umzug innerhalb der Support Zones, Tokens (landen ohnehin im Gelöscht-Stapel).
//  Die Area wirkt, solange sie in einer Area-Zone liegt (`activeIn: 'area'`; `isCardPassiveDormant` gilt wie bei jeder Karte).
//
//  Bild: Hintergrund `BottomlessSandHoleOverlay` (public/app-areas.jsx, Pixelart): Wüste mit einem riesigen, kreisenden Sandtrichter, in den der Sand rieselt.
// ═══════════════════════════════════════════

module.exports = {
  // 'hand' für das Selbstlegen, 'area' für die passive Wirkung (die Engine liest das Flag, die Hooks sind leer).
  activeIn: ['hand', 'area'],
  neverMultiTarget: true,                  // ständige Ersatzwirkung, kein Flächenschlag (Text-Wächter liest „all Creatures")
  deletesCreaturesMovedFromBoard: true,    // Engine `ankhotaLoeschtVomBrett` / `areaLoeschtKreatur`

  hooks: {
    onPlay: async (ctx) => {
      if (ctx.cardZone !== 'hand') return;
      if (ctx.playedCard?.id !== ctx.card.id) return;
      await ctx._engine.placeArea(ctx.cardOwner, ctx.card);
    },
  },
};
