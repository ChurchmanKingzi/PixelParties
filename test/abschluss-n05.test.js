'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n05.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n05.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Beschwörungssperre (Shadowy Slime, Grinning Cat auf der Hand): Argos, Arrival, Life-Searcher und Infinitely Reproducing Slime sind dann nicht nutzbar, nichts wird bezahlt, keine Karte verschwindet', 'sperreKeineKarteWeg', [[["Shadowy Slime", "Bird"], 0, false, 3, 4], ["Arrival", true, 4, true], ["Life-Searcher", true, true, "Invader from the Cosmic Depths", 5], ["Slime", 1, 2], ["Arrival", false, 4, false], ["Life-Searcher", false, false, "Life-Searcher from the Cosmic Depths", 5], ["Slime", 0, 2]]);
gleich('Paraseed Greenhouse: unter einer Beschwörungssperre lässt sich nichts pflanzen, der Abwurf wird nicht verlangt', 'greenhouseSperre', [[true, ["Bird"], true], [false, [], false]]);
gleich('Arrival: gesperrt ist, wer beschwört — eine Grinning Cat auf der Hand des GEGNERS hält die erste Creature nicht auf', 'arrivalGegnerKatze', [["Analyzer from the Cosmic Depths", "Gatherer from the Cosmic Depths", 1, 1], ["Analyzer from the Cosmic Depths", "Gatherer from the Cosmic Depths", 1, 1]]);
gleich('Life-Searcher: der aktive Effekt legt die Creature aufs Brett, nichts auf die Hand — Siege und eine Hand-Sperre halten ihn nicht auf', 'lifeSearcherSiege', [["frei", "Invader from the Cosmic Depths", 1], ["Siege", "Invader from the Cosmic Depths", 1], ["Handsperre", "Invader from the Cosmic Depths", 1]]);
gleich('Zwei Kopien mit verschiedenem Level (Rocky Slime): Life-Searcher holt die Lv-3-Kopie statt ihrer eigenen gesenkten, Argos findet die Lv-1-Kopie neben einer gesenkten', 'kopieMitLevel', [["Life-Searcher from the Cosmic Depths", 3, 2], [1, true, 1]]);
gleich('Dieselbe Lage mit der gesuchten Kopie ganz oben im Deck: die Stufen der beiden Kopien vertauschen sich nicht', 'kopieObenImDeck', ['Life-Searcher from the Cosmic Depths', 3, 2]);
gleich('Spider Silk Bridge: offen liegend ist sie ausgelöst — weder Brain Spider (jedes Gegnerzugende) noch Baby Spider oder Telekinesis aktivieren sie noch einmal', 'bridgeNurEinmal', [[1, 4, 6], ["Baby Spider", false, 0], ["Telekinesis", false, 0]]);
gleich('Glass Wall, über Brain Spider von einem anderen Hero benutzt: offen liegend schützt sie IHN, nicht den Hero, in dessen Surprise Zone sie liegt', 'glassWallNutzer', [[0, 0, 360, 1], [0, 1, 400, 0], [1, 0, 360, 1], [1, 1, 400, 0]]);
gleich('Idej Projector: antwortet auch auf die Aktivierung einer Surprise-Creature (Cybug ANTS lenkt den Schaden auf den Lord), auf eine Spell-Surprise wie bisher genau einmal', 'projectorCreatureSurprise', [["Cybug ANTS", 1, 100], ["Booby Trap", 1, 100]]);
gleich('Cosmic Manipulation: kein Angebot, wenn sie nichts bewirkt (Level 0; Level 1 unter einer Ziehsperre), sonst wie bisher', 'manipulationNutzlos', [[0, 0, 0], [1, 0, 1], [1, 1, 0], [2, 1, 1]]);
gleich('Sandy Blob: ein abgelehntes „you may" (Shiny Slime zieht nicht, Invader legt 0 Tokens) ist kein ausgelöster Einsatz-Effekt', 'blobAbgelehnt', [["Shiny", 0, 0], ["Invader", 0, 0], ["Shiny", 1, 1], ["Invader", 1, 1]]);
gleich('Slime Rancher: findet die zusätzliche Auslösung kein Ziel mehr, zählt Sandy Blob trotzdem die erste — egal, wer zuerst lag', 'rancherVorBlob', [["Slime Rancher", 1, 1, 350], ["Sandy Blob", 1, 1, 350]]);
gleich('Analyzer: Invader Tokens gehen auch in die Zonen eines gelöschten Heroes („either player\'s free Support Zone")', 'analyzerGeloescht', [true, null, ["Invader Token"], 4]);
gleich('The Cosmic Depths: eine gestohlene Handkarte wirkt weiter, wenn die Area nur ausliegt (Nimble Monkee fragt), und neben ihr geht die eigene Kopie ins eigene Deck, die gestohlene in das ihres Besitzers', 'areaGestohleneKarte', [[false, 1, "Nimble Monkee"], [true, 1, "Nimble Monkee"], [0, 1, 0], [1, 0, 1]]);
