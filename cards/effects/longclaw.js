// ═══════════════════════════════════════════
//  CARD EFFECT: "Longclaw"
//  Creature (Normal, Summoning Magic Lv1, 50 HP) — PP MSTR
//
//  „The effects of your Thieving Abilities steal double the amount of Gold."
//
//  Passiv, solange Longclaw (von dir kontrolliert) im Support liegt und nicht ruht (Frost, Betäubung, Negierung … — `engine.isCardPassiveDormant`). Der Vertrag ist `thievingGoldFaktor` (hier 2):
//  `thieving.js` multipliziert die Menge seines Effekts (4/8/12) mit dem Produkt ALLER aktiven Longclaws des Diebes — MEHRERE SKALIEREN MULTIPLIKATIV (2 Longclaws = ×4, 3 = ×8, Spielgestalter 21.12.2026).
//  Die Menge wird danach wie immer auf das Gold des Gegners geklemmt (`actionStealGold`), Sperren (Erste-Runden-Schutz, Gold-Gewinn-Sperre des Diebes) bleiben unverändert.
//  „Your Thieving Abilities": nur die Ability „Thieving" stiehlt Gold als Effekt einer Ability (Thieving Strike ist eine Attack und stiehlt Karten). Künftige Gold-stehlende Ability-Effekte lesen
//  `engine.thievingGoldFaktor(pi)` (`_thieving-shared.js`).
// ═══════════════════════════════════════════

module.exports = {
  activeIn: ['support'],
  thievingGoldFaktor: 2,
};
