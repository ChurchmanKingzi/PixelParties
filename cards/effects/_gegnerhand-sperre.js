'use strict';
// ════════════════════════════════════════════════════════════════
//  Sperre der Gegnerhand (cannot interact with your opponent's hand for the rest of the turn) — EINE Abfrage
//
//  Gesetzt von Slow, Spreading Rumor und At the Source of the Light (`ps.oppHandLocked` + `ps._oppHandInteractionLockedTurn = gs.turn`).
//  ★ Spielgestalter 16.12.2026: Die Sperre verbietet auch Effekte, die den GEGNER zwingen, Karten auf seine Hand zu NEHMEN, oder ihm Karten auf die Hand legen
//  (Pillar of Light, Magic Lamp, Birthday Present, Cool Presents, Chatty Town Guard, `actionTransferCardToOppHand`). Den Gegner Karten ZIEHEN zu lassen bleibt erlaubt.
//  Karten, die so etwas tun, fragen `gegnerHandGesperrt(gs, pi)` in ihrer Spielbarkeit UND beim Auflösen.
// ════════════════════════════════════════════════════════════════

/** Ist `pi` für den Rest dieses Zuges von der Gegnerhand ausgesperrt? */
function gegnerHandGesperrt(gs, pi) {
  const ps = gs?.players?.[pi];
  return !!ps && (!!ps.oppHandLocked || ps._oppHandInteractionLockedTurn === gs.turn);
}

module.exports = { gegnerHandGesperrt };
