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
gleich('Schläge gegen beide Seiten (MOE Bomb, Cataclysm) treffen und besiegen die Seite des Zugspielers zuerst: Bomblebee, Cheering Rabbit und Bubbles wirken auf beiden Sitzen gleich', 'reihenfolge', [true, [[[400, 400, 400], [400, 400, 400]], [[0, 250, 250], [250, 250, 250]], ["Bird", ""]]]);
gleich('Bomblebee, Carpet, Dive und Time Bomblebee: fallen sie im selben Schlag wie das gegnerische Ziel, reagieren sie nicht; überleben sie ihn, schon', 'bienen', [["Bomblebee", false, "", 0, [300, 300, 300], 3, 0], ["Bomblebee", true, "Bomblebee", 1, [150, 300, 300], 3, 0], ["Carpet Bomblebee", false, "", 0, [300, 300, 300], 3, 0], ["Carpet Bomblebee", true, "Carpet Bomblebee", 0, [220, 220, 220], 3, 0], ["Dive Bomblebee", false, "", 0, [300, 300, 300], 3, 0], ["Dive Bomblebee", true, "Dive Bomblebee", 1, [300, 300, 300], 2, 0], ["Time Bomblebee", false, "", 0, [300, 300, 300], 3, 0], ["Time Bomblebee", true, "Time Bomblebee", 0, [300, 300, 300], 3, 1]]);
gleich('Sacred Hammer of the Volcano: fällt der Träger durch den Rückschlag mitten in seinem eigenen Flächenschlag, gilt sein Bonus für die Creatures desselben Schlags weiter', 'hammer', [[400, 360, 370, 440], [20, 0, 370, 440]]);
gleich('Heat Wave und Poison Pollen: treffen sie beide Seiten, wird auf jedem Sitz zuerst der Zugspieler nach seinen Reaktionen gefragt', 'hitzewelle', [["Heat Wave", ["Zugspieler", "Zugspieler", "Gegner", "Gegner"]], ["Heat Wave", ["Zugspieler", "Zugspieler", "Gegner", "Gegner"]], ["Poison Pollen", ["Zugspieler", "Gegner"]], ["Poison Pollen", ["Zugspieler", "Gegner"]]]);
gleich('Zugende läuft genau einmal: Doppelklick auf „End Turn" und ein Klick während Terrors erzwungenem Zugende lassen Handlimit und Zugende-Effekte nicht doppelt laufen', 'einZugende', [["einfach", 1, 1, 3, 7, 6, 0], ["doppelt", 1, 1, 3, 7, 6, 0], ["terror", 1, 1, 3, 7, 6, 0]]);
