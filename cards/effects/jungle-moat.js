'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Jungle Moat"
//  Artifact (Equipment, Cost 2)
//
//  „Equip this card to a Hero. The effects of Creatures the controller of the equipped Hero controls that would activate when they are summoned activate when they are
//   defeated instead."
//
//  Rein passive Ausrüstung (Form wie Cute Wings): die Wirkung liest die Engine zentral über `_jungle-shared.js` (`moatVerschiebtEinsatz` im Zuhörer-Filter,
//  `moatTodEinsatz` im Nachlauf von `onCreatureDeath`) — hier steht keine Logik. Auch Creatures, die schon VOR dem Moat auf dem Brett lagen, bekommen ihren Einsatz-Effekt
//  beim Fallen noch einmal (Spielgestalter 4.12.2026). Mit „Jungle Wall" am selben Kontrolleur wird dieser Todes-Effekt gesperrt: Lockdown-Kombo.
//  Keine Seitenbindung („Equip this card to a Hero", nicht „you control"): auch am gegnerischen Helden erlaubt; wirksam ist sie für den Kontrolleur des Trägers.
// ═══════════════════════════════════════════

module.exports = {
  isEquip: true,
  activeIn: ['support'],
};
