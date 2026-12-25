'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-mn.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-mn.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Loyal Bone Dog lässt sich aus der Hand beschwören wie jede Lv-1-Creature (Handkarte nicht grau); die Reaktion aus der Hand bleibt', 'boneDog', [false, true, "Loyal Bone Dog", false]);
gleich('Zwei Loyal Bone Dogs: je gefallener Creature genau eine Frage; die zweite Kopie bleibt für das nächste Opfer', 'boneDogZwei', [1, 1, ["Loyal Beagle", "", ""], 2, 0, ["Loyal Beagle", "Loyal Rottweiler", ""]]);
gleich('Guardian Beast Niu verstärkt die ganze nächste Attack (alle Ziele, auch das zweite Ziel von Andras); Capture und eine negierte Attack verbrauchen den Bonus', 'niu', [[140, 140, 140], [140, 140, 0], false, [0, 0, 0], false]);
gleich('Loyal Labradoodle verringert auch den Schaden am Mut-Ant King\'s Egg („cannot be negated (but it can still be reduced)")', 'labradoodle', 60);
gleich('Wird eine Ausrüstung für 4 Gold in die letzte freie Zone gelegt, kann Criminal Monkee diese Zone nicht nehmen (Handspiel, Cool Repair, Dajan); bei der Löschung für Hammer Throw nimmt auch Cute Hydra sie nicht', 'zoneVergeben', ["Cloak of Edge", true, "Warhorse", 20, "Cloak of Edge"]);
gleich('Gift stapelt sich auch beim Weitergeben: Tea (Creature 1 + 3, Hero 1 + 3), Cactus Creature und Reflection dürfen ein schon stärker vergiftetes Ziel wählen, dessen Stapel wachsen', 'giftWeiter', [4, 7, [0, 7, 0], true, 0]);
gleich('Javelin Throw: ein Hero, der in diesem Zug keine Action ausführen darf (Treasure Hunter\'s Backpack, Bound, spielerweite Sperre), wirft nicht', 'javelin', [false, true, true, true]);
gleich('Skull Necklace und Glass of Marbles lösen aus, wenn Pollution Tokens oder Pollution Piranha sie aus der Hand löschen; für Hammer Throw gelöscht macht Skull Necklace 200, das Handlimit am Zugende löst nicht aus', 'handGeloescht', [[50], 0, [50], 0, [], 2, [], 2, [200], true, []]);
gleich('Uncool Malfunction verpufft gegen den Spieler mit Erste-Runden-Immunität: sein Trade bleibt im ersten Zug nutzbar', 'uncool', [true, true]);
gleich('Open Invitation legt Champion, the Eye of the Storm nur auf: 50 + 300 HP, nach der Rückgabe wieder 50', 'einladungChampion', [[350, 700], [50, 400]]);
gleich('Open Invitation geht auch auf einen dauerhaft übernommenen Hero; am Ende des nächsten Zuges kommt der Ascended Hero in MEIN Deck zurück', 'einladungFremd', ["Arthor, Inheritor of the Barbarian Sword", 1, "Arthor, the King of Blackport", true, false]);
gleich('Fern, the Liberated Fairy (per Open Invitation gelegt) hat sich als Artifact angelegt: sie wird trotzdem ins Deck zurückgemischt und Fern, the Ship Slave steht wieder da', 'einladungFern', [true, false, "Fern, the Ship Slave", true]);
gleich('Unter „You cannot draw or add cards to your hand" bleiben Karten spielbar, die noch etwas anderes tun: Fake Legendary Sword, Uncool Malfunction, Mystery Box, Heart of Cards, Elixir of Recovery, Cleansing of the Land (Such-Sperre, solange Areas liegen)', 'handSperre', [[], [], false, 0, 0, true, 0, 0]);
gleich('Planet in a Bottle bleibt unter Knight of Kings [B] mit einer Area auf der Hand spielbar', 'planet', [["The Bonegrinder:hand"], ["The Bonegrinder"]]);
gleich('Beer: „Cancel" beim zweiten Ziel führt zur Zielwahl zurück, wenn das erste Ziel nur einen Status hat; die Karte bleibt auf der Hand', 'beer', [1, true, 24]);
gleich('Ein gestohlener Trank, der ins Potion Deck des Gegners zurückgeht, wird aus dem Hauptdeck ersetzt: Staff of the Teleporter, Leadership und Elana ziehen die volle Zahl', 'trankZurueck', [2, 3, 2, 3, 2, 3]);
gleich('Guardian Beast Shu: liegen in Deck und Ablage mehr Kopien, als sie holt, wählt der Spieler den Stapel je Kopie', 'shu', [true, false, true, true, true, false]);
gleich('Zwei Kopien derselben Reaction: die zweite wird nicht mehr angeboten, wenn sie gegen dasselbe Ereignis nichts mehr tun kann (Barrier of Faith, Golden Wings, Reverse Prism, REVENGE!!!, Nasty Prank, Zombified Assault, Vampire on Fire, Stealthy Pursuit)', 'zweiteKopie', ["Barrier of Faith 1", "Golden Wings 1", "Reverse Prism 1", "REVENGE!!! 1", "Nasty Prank 1", "Zombified Assault 1", "Vampire on Fire 1", "Stealthy Pursuit 1"]);
gleich('Aurora Borealis löscht zwei Spells auf einmal aus der Hand: Cute Bunny zieht dafür 1 Karte', 'auroraBunny', [2, 1]);
