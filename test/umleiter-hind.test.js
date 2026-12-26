'use strict';
// Spielgestalter 24.12.2026: „Bubbles darf JEDEN Schaden abfangen“ (Regel „kein Doppeltreffer durch Umleitung“ zurückgenommen) und „There can only be 1 Elusive Hind on the board at a time“.
// Gespielt als kleine Partien (`umleiter-hind.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'umleiter-hind.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich("Bubbles fängt den Schaden von The Salt Dunes an Creatures ab, obwohl sie selbst getroffen wird (500 − 40 − 2 × 40)", 'bubbles', [2, 380, 70, 70]);
gleich("Bubbles fängt auch die 50 Schaden an der eigenen Creature beim Ausspielen von The Salt Dunes ab", 'bubblesKosten', [1, 400, 70]);
gleich("Bubbles darf sich dabei auch besiegen lassen und zieht dann auf 7 (+ 1 Karte des nächsten Zuges)", 'bubblesStirbt', [true, 8]);
gleich("Johanna nimmt die Hälfte des Schadens eines anderen Heroes, auch wenn der Schlag sie selbst trifft", 'johanna', [true, 570]);
gleich("Gigantisaur Brachion fängt den Schaden seines Heroes ab, auch wenn der Schlag Brachion selbst trifft", 'brachion', [true, 200, 320]);
gleich("Prophecy of Tempeste lenkt um, auch wenn der Schlag den Träger selbst trifft", 'tempeste', [true, 220, 200, 30]);
gleich("Mean Cute Cat lenkt auf eine Creature, die derselbe Schlag selbst trifft", 'katze', [true, 300, 320]);
gleich("Elusive Hind: liegt schon eine auf dem Brett (egal auf welcher Seite), ist die Handkopie ausgegraut und unspielbar", 'hind', [["keine", false, true, 1, false], ["Gegner", true, false, 1, true], ["eigene", true, false, 1, true]]);
gleich("Elusive Hind: erst wenn die erste weg ist, kommt die nächste", 'hindNacheinander', [true, 1, false, 1, 0, true, 1]);
gleich("Elusive Hind: auch Effekte beschwören oder platzieren keine zweite", 'hindEffekt', [[false, 1], [false, 1]]);
gleich("Elusive Hind: rettet der Gegner sie mit zwei Handkarten vor 500 Piranhas, sind die Piranhas verbraucht (Ablage, kein zweiter Versuch im selben Zug)", 'hindPiranhas', [["Elusive Hind", 0, 2, 1, false], ["500 Piranhas in a Monster Suit", 3, 2, 0, false]]);
