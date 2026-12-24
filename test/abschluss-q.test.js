'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-q.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-q.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('The Salt Dunes: eine Creature, die am Zugende durch den Schaden der Area schon besiegt ist, löst ihren eigenen Zugende-Effekt nicht mehr aus und liegt nur einmal in der Ablage', 'salzduenen', [["Moonlight Butterfly", 1, ["Moonlight Butterfly"], 0, [[360, 360, 360], [360, 360, 360]]], ["Bomb Mite", 1, ["Bomb Mite"], 0, [[360, 360, 360], [360, 360, 360]]], ["Frolake", 1, ["Frolake"], 0, [[360, 360, 360], [360, 360, 360]]]]);
gleich('The Salt Dunes besiegt den Träger: seine Crusader\'s-Artifacts und der Excavator Bucket verdoppeln sich am Zugende nicht mehr', 'salzAusruestung', [["Crusader's Cutlass", 0, 1], ["Crusader's Arm-Cannon", 0, 1], ["Crusader's Flintlock", 0, 1], ["Crusader's Hookshot", 0, 1], ["Excavator Bucket", 0, 1]]);
gleich('Taunting Elephant besiegt zu Zugbeginn eine Creature: Jumper Spider, Mimic, Night Mare und Disease Fairy Leprochaun handeln danach nicht mehr', 'elefant', [["Jumper Spider", 1, [["Taunting Elephant", "", ""], ["", "", ""], ["", "", ""]], 4, 0, [[400, 400, 400], [400, 400, 400]]], ["Mimic", 1, [["Taunting Elephant", "", ""], ["", "", ""], ["", "", ""]], 0, 0, [[400, 400, 400], [400, 400, 400]]], ["Night Mare", 1, [["Taunting Elephant", "", ""], ["", "", ""], ["", "", ""]], 0, 0, [[400, 400, 400], [250, 400, 400]]], ["Disease Fairy Leprochaun", 1, [["Taunting Elephant", "", ""], ["", "", ""], ["", "", ""]], 0, 0, [[400, 400, 400], [400, 400, 400]]]]);
gleich('Bomblebee, Carpet und Dive Bomblebee: hat der Todes-Effekt des Exploding Skull sie schon besiegt, reagieren sie nicht mehr auf dessen Niederlage; der Skull selbst wirkt weiter im Fallen', 'totenkopf', [[0, "", [[400, 400, 400], [320, 320, 320]], ["Fighting"]], [0, "", [[400, 400, 400], [320, 320, 320]], ["Fighting"]], [0, "", [[400, 400, 400], [320, 320, 320]], ["Fighting"]]]);
gleich('Blade of the Swamp Witch: lenkt der Gegner den Schaden einer Attack von einer Creature weg, bekommt die gewählte Creature trotzdem ihren Gift-Stapel und die Attack läuft zu Ende', 'sumpfhexe', [[1, 120, 40, 0], [1, 120, 40, 0]]);
