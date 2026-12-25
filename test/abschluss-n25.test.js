'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n25.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n25.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Monster Nest: wandert die aufgelegte Creature weiter (Plant Golem, Hot Skull Potato) oder geht sie sofort (Cute Cat), liegt genau EIN Nest gleich wieder da', 'nestWandert', [["Monster Nest", ["Monster Nest"], ["Plant Golem"]], ["Monster Nest", ["Monster Nest"], ["Hot Skull Potato"]], ["Monster Nest", ["Monster Nest"], []]]);
gleich('Monster Nest: Capture Net auf die aufgelegte Creature — das Nest ist sofort wieder eine Creature und kann geopfert werden', 'nestNetz', ["Monster Nest", true, ["Capture Net", "Monster Nest"]]);
gleich('Monster Nest auf Monster Nest: am Zugende geht alles Aufgelegte, das untere Nest bleibt allein liegen', 'nestAufNest', [["Monster Nest"], ["Bird", "Monster Nest"]]);
gleich('Sparrow, the Buffoon of the Treasure Cave: beschworene Potions haben kein Level — kein Ziel für Dark Gear, Capture Net und Singing', 'potionOhneLevel', ["Acid Vial", [false], ["Capture Net", "Dark Gear"], false]);
gleich('Embodiment of Aeterna: kostet der Effekt der platzierten Creature eine Action (The Spawn Mother), wird er nicht gratis angeboten', 'aeternaAction', [[0, "The Spawn Mother", false], [1, "Suspicious Monster", false]]);
gleich('Doomed Town Guard: andere Creatures sind auch für Effekte gesperrt, die die Wache selbst nicht wählen können (Singing, Aligning Goals, Enemy of my Enemy); Ausrüstung bleibt wählbar', 'townGuard', [[true], [true, true], [false], [false, false], ["equip-0-0-0", "equip-0-0-2"]]);
gleich('Sentient Bomb Golems: Shroomasaur mit ihrem Namen zählt als dritte Kopie; mit Blackport Soldier #55 (sie lassen sich nicht alle besiegen) geht keiner verloren', 'golems', [[0, ["", "", ""]], [400, ["Sentient Bomb Golems", "Sentient Bomb Golems", "Sentient Bomb Golems"]]]);
gleich('Chasing the Legend ist „your own card": Shroomasaur zieht; mit Blackport Soldier #55 bleibt die eigene Creature unbeeinflusst und die Karte wird nicht angeboten', 'chasing', [[1, ["Heal", "Shroomasaur"]], [0, ["Chasing the Legend"]]]);
gleich('Divine Gift of the Guardian schützt keine Creature, die durch Blackport Soldier #55 von eigenen Karten unbeeinflusst ist; Einzahl/Mehrzahl in der Frage stimmt', 'guardian', [[["1 of your Creatures would take damage! Negate it and grant all your Creatures damage immunity?"], ["Bird", "", ""]], [[], ["", "Blackport Soldier #55", ""]]]);
gleich('Shroomasaur: zweiter Name im selben Zug (Field Standard) — beide gelten bis zum Zugende, danach keiner', 'zweiNamen', [[], ["Ethan, the Prodigy", "Tobi, the Average Student"]]);
gleich('Beato, the Eternal Butterfly: „Add up to 2" — beim Aufstieg darf man auch keine Karte nehmen', 'beatoKeine', ["Beato, the Eternal Butterfly", 0, false]);
gleich('Shapeshift mit einer gestohlenen Handkarte: die Creature gehört weiter ihrem Besitzer und geht in dessen Ablage', 'shapeshift', ["Doomed Town Guard", [true, false]]);
gleich('Priest of Tempeste negiert keinen Schaden an Creatures, die durch Blackport Soldier #55 von eigenen Karten unbeeinflusst sind', 'priester', [[true, "Bird"], [false, ""]]);
