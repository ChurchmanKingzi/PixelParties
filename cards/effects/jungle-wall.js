'use strict';
// ═══════════════════════════════════════════
//  CARD EFFECT: "Jungle Wall"
//  Artifact (Equipment, Cost 2)
//
//  „Equip this card to a Hero. The effects of Creatures the controller of the equipped Hero controls that activate when they are defeated are negated."
//
//  Rein passive Ausrüstung (Form wie Cute Wings): die Wirkung liest die Engine zentral über `_jungle-shared.js` (`wallSperrtTod`, Zuhörer-Filter in `_runHooksImpl`) —
//  hier steht keine Logik. Zusammen mit „Jungle Moat" (Einsatz-Effekte werden zu Todes-Effekten) feuern die Einsatz-Effekte der Creatures dieses Spielers nie.
//  Keine Seitenbindung („Equip this card to a Hero", nicht „you control"): auch am gegnerischen Helden erlaubt; wirksam ist sie für den Kontrolleur des Trägers.
// ═══════════════════════════════════════════

module.exports = {
  isEquip: true,
  activeIn: ['support'],
};
