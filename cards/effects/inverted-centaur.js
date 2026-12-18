'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Inverted Centaur"
//  Creature (Normal, Lv1, 100 HP, Summoning Magic) — PP MBS1
//
//  „While you control this Creature, any healing your opponent's targets would receive is applied as damage instead."
//  (18.12.2026: HP 80 → 100.)
//
//  ── Auslegung ───────────────────────────────────────────────────────────
//  • Reine Brett-Karte (Passiv, keine Hooks): der Vertrag `invertsOpponentHealing: true` wird von `engine.healInverterFuer(zielKontrolleur)` gelesen.
//  • „Opponent's targets" = Helden UND Kreaturen eines Gegners des Kontrolleurs dieser Kreatur. Eigene Ziele (und Verbündete) werden normal geheilt.
//  • Die Umkehr sitzt in `_actionHealHeroImpl` und `actionHealCreature`, NACH allen Sperren (Immunität, Anti Magic, Heilsperren) und VOR dem Anti-Grav-Fenster: die Heilung findet nicht statt,
//    stattdessen derselbe Betrag als Schaden (Typ `other`, Quelle = der Heiler) — auch bei vollen HP (wie Anti Grav Trap / Overheal Shock). Schaden unterliegt den üblichen Schilden/Reduktionen.
//  • Passiv: ruht, solange der Centaur negiert/gefroren/betäubt ist (`isCardPassiveDormant`) oder seine Effekte unterdrückt sind. Mehrere Centaurs wirken nicht doppelt (eine Umkehr je Heilung).
//  • Bild: Animation `inverted_heal` (app-board.jsx) auf dem Ziel — grüne Heil-Kreuze steigen auf, kippen rot und schlagen ein; der Schaden fällt beim Einschlag (820 ms).
//  • CPU: `heroHealReversed` / das Heil-Gate (`_cpu.js`) kennen die Umkehr — die CPU heilt unter einem gegnerischen Centaur nicht mehr eigene Ziele und heilt (wie bei Overheal Shock) Gegnerziele, wenn sie selbst den Centaur hat.
// ═══════════════════════════════════════════

const CARD_NAME = 'Inverted Centaur';

module.exports = {
  activeIn: ['support'],
  invertsOpponentHealing: true,
  _test: { CARD_NAME },
};
