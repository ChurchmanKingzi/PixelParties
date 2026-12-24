// ═══════════════════════════════════════════
//  CARD EFFECT: "Cool Birthday Girl Monia"
//  Hero (400 HP / 40 ATK, Charme + Inventing, Archetyp Cool)
//
//  „Up to three times per turn, when a card in one of your Heroes' Support Zones would be affected by your opponent's card or effect, you may send a copy of that card from your
//   deck to the discard pile to make your card unaffected by that card/effect."                                      (Fassung Spielgestalter 20.12.2026)
//
//  Rein PASSIV — die ganze Wirkung steckt im Baustein `_monia-geburtstag-shared.js`, den die Engine an ihren Tor-Stellen (Zerstören, Verschieben, Kontrollwechsel, Status,
//  Negieren, Buffs, Schadens-Batches auf Karten in Support Zonen; Brett → Hand, Ablegen und Umhängen über `supportKarteGeschuetzt`) aufruft:
//   • EIN Fenster je betroffener KARTE (ein AoE auf drei Karten fragt dreimal), jede Annahme verbraucht EINE von 3 Ladungen je Monia und Zug (Spielgestalter 22.12.2026: zwei Monias = 6).
//   • Zahlung: eine Kopie der Karte vom Deck in die Ablage (kein Abwurf). Ohne Kopie im Deck kein Angebot.
//   • Angenommen: die Karte ist für den GANZEN Effekt unbetroffen; abgelehnt: für diesen Effekt keine zweite Frage zur selben Karte.
//   • Defending the Gate hat Vorrang (nimmt man das Tor an, kostet Monia keine Ladung).
//   • Anzeige: `hero._moniaLadungen` (verbleibende Ladungen) → Plakette am Helden (app-fx-96.jsx, `schutz`).
//   • Animation: bei jeder Annahme ihr Kartenbild links neben dem Feld (`showTriggeredEffect`), danach der Dash — Monia rammt zur geschützten Karte (`play_ram_animation`, wie Cool Rescuer Monia).
//
//  CPU: nimmt jedes Angebot an (die Zahlung — eine Kopie aus dem Deck — ist billig gegen den Verlust der Karte).
// ═══════════════════════════════════════════

const CARD_NAME = 'Cool Birthday Girl Monia';

module.exports = {
  activeIn: ['hero'],

  cpuResponse(engine, kind, payload) {
    if (kind === 'generic' && payload?.type === 'confirm' && payload?.title === CARD_NAME) return true;
    return undefined;
  },
};
