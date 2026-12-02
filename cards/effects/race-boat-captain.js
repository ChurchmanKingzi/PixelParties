'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Race Boat Captain"
//  Creature (Normal, Lv0, 50 HP, Summoning Magic) — Race Boats
//
//  „The Cost of "Race Boat" Artifacts in your hand and on your side of the board becomes 4."
//
//  ── Auslegung ─────────────────────────────────────────────────
//  · Passiv, ohne eigenen Hook: die Wirkung sitzt an den zwei Stellen, an denen ein Preis gelesen wird (`_race-boat-shared.js`: `kapitaenAktiv`, `kapitaenPreis`).
//    - HAND: `applyRustingCrystalCostMultiplier` (_crystals-shared.js; Engine `artifactPlayCost`, Server, CPU, Copy Device, Lolek) setzt den Grundpreis jedes Race Boats
//      zuerst auf 4. Danach folgt Rusting Crystal (×2 → 8) und die Rabatte (Shu'Chaku, Play Money, Tsu'Ki …), Boden 0. Der Client spiegelt das in `applyCrystalCostMods`.
//    - BRETT: `engine.getEffectiveCardData` liefert für ein Race Boat auf einer Brettseite mit wirksamem Captain `cost: 4`.
//  · „Your side of the board": der Captain steht (physisch) auf der Seite des Spielers, dem Hand bzw. Boot gehören. Negierte/genullte Captains wirken nicht.
//  · „becomes 4" setzt fest — kein Abzug: alle Boote kosten 12, ein Boot mit Grundpreis unter 4 würde teurer. Mehrere Captains ändern nichts.
//  · Nur Karten mit dem Namensende „Race Boat" (Artifacts); der Captain selbst ist keins.
// ═══════════════════════════════════════════

module.exports = {
  // Rein passiv: siehe Kopfkommentar.
  passiveCostSetter: true,
};
