'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-mt.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-mt.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Entscheidung 136: Telekinesis, Baby Spider, Sabrina und Cute Spider aktivieren auch Cybug LADYBUG, RHINOCEROS (beliebiges Ziel) und SCARAB (nur mit eigenem besiegtem Hero); die Löschkosten sind immer zu bezahlen', 'cybugFrei', {"Telekinesis/LADYBUG": [true, 3, 2, true, true, 0, 0], "Telekinesis/RHINOCEROS": [true, "Bird", "", true, true, 0, 0], "Telekinesis/AREA": [true, 1, 0, true, true, 0, 0], "Telekinesis/SCARAB": [true, 0, 100, true, true, 0, 0], "Telekinesis/ohne Kosten": [false, 3, 3, false, false, 0, 0], "Telekinesis/keiner besiegt": [false, 400, 400, false, false, 0, 0], "Baby/LADYBUG": [true, 3, 2, true, true, 0, 0], "Baby/RHINOCEROS": [true, "Bird", "", true, true, 0, 0], "Baby/SCARAB": [true, 0, 100, true, true, 0, 0], "Sabrina/LADYBUG": [true, 3, 2, true, true, 0, 0], "Sabrina/RHINOCEROS": [true, "Bird", "", true, true, 0, 0], "Sabrina/SCARAB": [true, 0, 100, true, true, 0, 0], "Cute/LADYBUG": [true, 3, 2, true, false, 0, 0], "Cute/RHINOCEROS": [true, "Bird", "", true, false, 0, 0], "Cute/SCARAB": [true, 0, 100, true, false, 0, 0]});
gleich('Entscheidung 136: Cybug RHINOCEROS darf ohne Auslöser auch eigene Karten nehmen', 'cybugEigene', [["equip-0-0-0"], "", true]);
gleich('Entscheidung 137: Resistance schützt die Abilities nicht vor Crusader\'s Arm-Cannon', 'armCannon', [["ohne", 820, 0], ["Resistance 1", 820, 0]]);
gleich('Entscheidung 138: Exorcism und Inheritance Ceremony lösen Swarm Trap und Party Crasher nur aus, wenn keine Karte mitgewählt wurde; gibt es nichts mitzuwählen, wie bisher', 'mitgewaehlt', {"Flesh/Exorcism/Karte": [0, 240, false, "", 0], "Flesh/Exorcism/keine": [1, 90, false, "Curse", 0], "Flesh/Inheritance Ceremony/Karte": [0, 240, false, "Slippery Skates", 0], "Flesh/Inheritance Ceremony/keine": [1, 90, false, "", 0], "Party/Exorcism/Karte": [0, 240, false, "", 0], "Party/Exorcism/keine": [1, 200, false, "Curse", 0], "Party/Inheritance Ceremony/Karte": [0, 240, false, "Slippery Skates", 0], "Party/Inheritance Ceremony/keine": [1, 200, false, "", 0]});
