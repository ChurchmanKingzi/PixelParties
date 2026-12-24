'use strict';
// PP SOD: leichte Fehler (23.12.2026), gespielt als kleine Partien (`sod-4.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'sod-4.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("???, the Shapeshifter: verwandelt besiegt und wiederbelebt ist er wieder ???", 'wiederbelebt', ["Layn, Defender of Deri", "???, the Shapeshifter", 100, 120, 1]);
gleich("Shattering Strike: das Folgefenster nennt den Schaden mit Warhorse", 'shattering', [true]);
gleich("Field Standard: gleichnamige Creatures sind einzeln wählbar, höchstens eine je Name", 'standard', [[2, 2, [false, true]], [2, 2, [true, false]]]);
gleich("Gravedigger ist bei leerem Gegnerdeck nicht aktivierbar", 'gravedigger', [[[true], true, 1], [[false], false, 0]]);
gleich("Spike Trap: wer abwerfen will, darf mit Ambush the Scout antworten und behält die Karten", 'spikeAmbush', [[1, 2, 1, true, 400], [1, 0, 3, true, 400]]);
gleich("Spy in the Enemy's Camp wird bei Cardinal Beasts nicht angeboten", 'spyCardinal', [true, 0, []]);
gleich("Spy in the Enemy's Camp wirkt auch bei einer Creature unter meinem übernommenen Hero", 'spyHeim', [true, [true], true, 250, 1, 0, null]);
gleich("Prayer ist ohne mögliches Ziehen nicht aktivierbar", 'prayer', [["normal", true, 1, 1], ["drawLocked", false, 0, 0], ["handLocked", false, 0, 0], ["leer", false, 0, 0]]);
gleich("Mass Routing ist ohne passende Creature nicht spielbar", 'massRouting', [[null, false, false], ["Cannon Tower", false, false], ["Bird", true, true], ["Cardinal Beast Baihu", false, false]]);
gleich("Cute Annoyance Mini und Lunatic Cycle - New Moon sind unter Siege nicht aktivierbar", 'siegeAbwurf', [["Mini", true], ["New Moon", true], ["Mini", false], ["New Moon", false]]);
