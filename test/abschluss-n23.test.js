'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n23.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n23.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Vinepire rechnet jeden Spell einzeln ab: spielt derselbe Hero mitten im Angriff einen weiteren (Grand Feast, Folgezauber von Victory Phoenix Cannon), bleibt die Heilung des äußeren erhalten', 'vinepireInnen', [160, 240, 150, 200, 100]);
gleich('Performance auf Hunting zählt als Kopie: Stufe 1 wird 2 (Übernahme, negiert), Stufe 2 wird 3 (Übernahme ohne Negation)', 'huntingPerformance', [[true, null, false], [false, "Bird", true], [false, "Bird", false]]);
gleich('„from outside the game" und „any Creature" bieten auch Karten ohne eigenes Skript an: Zauberschulen und Interference (Chuck, the Storyteller), Bird (Crestina, Omikron); [B] und [W] sind für Crestina derselbe Name', 'ausserhalb', [[true, true, true, true, false], [true, true, true, true, false], [true, true, true, true, false], 3, [true, true, false], true, false, [true, true], "Bird", []]);
gleich('Lifeforce Howitzer: umgehängt (Arms Trade, Inheritance Ceremony) schießt er im selben Zug kein zweites Mal, im nächsten wieder', 'howitzerUmgehaengt', [200, true, 200, 200, 200, true, 200, 200]);
gleich('Champion, the Eye of the Storm: „heal its HP completely" ist eine Heilung — Overheal Shock kehrt sie um, Lifeforce Howitzer schießt, Tarleinn\'s Floating Island lässt ziehen', 'championHeilt', [[700, 700, 400, 1], [700, 700, 200, 1], [100, 700, 400, 0]]);
gleich('Rick holt einen Hero, den Divine Gift of Death inzwischen auf 50 HP begrenzt hat, nicht mit mehr als 50 HP zurück; ohne Grenze mit genau denselben HP', 'rickDeckel', [0, [50, 50], 0, [77, 400]]);
gleich('Gerrymander entscheidet auch bei Liberation, Gather Intel, Cyclson, Gravedigger, Meditation und Hunting („choose one", „may") für den Gegner', 'gerrymanderWahl', [[1], true, [1], [0], [0], [0], [1]]);
gleich('Deepsea Treasure bietet Reaction-Artifacts nicht zum sofortigen Spielen an, andere schon', 'treasureReaktionen', [[], true, [["Treasure Chest"]], true]);
gleich('„draw 2 cards" (Chuck, the Storyteller) und „draw 1 card" (Gabby, the Boarding Broad) sind Pflicht: bei leerem Deck verliert man wie bei jedem anderen Ziehen', 'leeresDeck', ["deck_out", "deck_out"]);
gleich('Elixir of Immortality: nur was derselbe Schlag besiegt, steht zur Wahl — nicht, was erst der Folgezauber besiegt', 'elixirErster', [["Bird"], 0, ["Archer"], 1]);
gleich('Stealthy Pursuit wird auch angeboten, wenn der Hero als Reaction Martyry, Barrier of Faith oder Reverse Prism benutzt', 'pursuitReaktion', [[1, true], [1, true], [1, true]]);
gleich('Arms Trade: eine Future Tech Copy Device, die gerade Future Tech Gun ist, bringt deren 10 Gold', 'tradeKopie', [true, 10]);
