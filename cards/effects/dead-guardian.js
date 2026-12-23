// ═══════════════════════════════════════════
//  CARD EFFECT: "Dead Guardian"
//  Artifact (Normal, Cost 4) — PP MBS1
//
//  Send the top 3 cards from your deck to your
//  discard pile.
//
//  • Mill, kein Abwurf (Self-Mill-Prozedere der Engine, `actionSelfMill`, wie Cute Cat): `actionMillCards` bewegt die obersten Karten (höchstens so viele, wie das
//    Deck hat) in die Ablage, feuert ON_MILL (nicht ON_DISCARD) und kennt die Stapel-Sperren.
//  • „Nutzlos ist nicht spielbar" (Spielgestalter-Entscheidung, Welle 12): bei leerem Deck lässt sich
//    die Karte nicht spielen — nichts würde sich bewegen.
// ═══════════════════════════════════════════

const CARD_NAME = 'Dead Guardian';
const MILL_AMOUNT = 3;

module.exports = {
  activeIn: ['hand'],
  blockedByPileLock: true,   // Knight of Kings [B]: nichts darf das Deck verlassen → ausgegraut (wie Cool Cheese)

  canActivate(gs, pi) {
    return (gs.players[pi]?.mainDeck?.length || 0) > 0;
  },

  resolve: async (engine, pi) => {
    // Self-Mill-Prozedere der Engine (wie Cute Cat): nacheinander Deck → Bildschirmmitte → Ablage, je Karte ein Klang.
    await engine.actionSelfMill(pi, MILL_AMOUNT, { source: CARD_NAME });
  },
};
