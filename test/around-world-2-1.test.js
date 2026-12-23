'use strict';
// „Around the World 2": die schweren Fehler (23.12.2026), gespielt als kleine Partien (`around-world-2-1.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'around-world-2-1.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Androphobia: die beantwortete Attack bzw. der Spell landet in der Ablage, keine Karte verschwindet', 'androphobia', [[true, 0], [true, 0]]);
gleich('Tengu Windstorm: eine Cardinal Beast ist kein Ziel, andere Creatures schon', 'cardinal', [false, true, true]);
gleich('Chaorc Interception antwortet auf eine Attack, nicht auf ein Artifact', 'interception', [true, false]);
gleich('Dirty Smuggler: zwei Gegner ohne Gold lösen je einmal aus, statt sich die Decks leer zu ziehen', 'smuggler', 2);
gleich('First Contact: „1 per turn"-Creatures bekommen keine Kopien, andere schon', 'firstContact', [[false, 1], [false, 1], [true, 3]]);
gleich('Idej Projector antwortet auf den aktiven Creature-Effekt, nicht auf die bloße Beschwörung', 'projector', [1, 0]);
gleich('Chilly Dog: eingefrorene Heroes behalten ihren Effekt (Jean millt mit)', 'dog', [[true, 1], [false, 3]]);
gleich('Colored Snow: die Potion aus dem Deck zählt als gespielt und lässt die gleichnamige Handkarte in Ruhe', 'schnee', [[true, true, ['Elixir of Quickness'], 3, 5, 1], [true, true, ['Potion of Greed'], 0, 4, 1]]);
gleich('Pollution Piranha: die gerade gespielte Karte steht nicht zum Löschen bereit', 'piranha', [[0, true, [], 0], [1, true, ['Quick Attack'], 0]]);
gleich('Preserving Puppet Vinny: die negierte Karte ist gespielt und bezahlt, nicht zurück auf der Hand', 'vinny', [[true, false, true, true], [true, false, true, true], [true, false, true, false], [true, false, true, false]]);
gleich('Sculpture Guards: jeder von zwei Creature-Effekten fragt neu', 'waechter', [2]);
gleich('Sculpture Theft holt auch eine Creature vom Platz eines übernommenen Heroes', 'theft', ['', true, 0]);
gleich('Smugness: tödlicher Treffer löst aus, Basis ist der erlittene Schaden; zwei Smugness spielen sich bis zum Ende', 'smugness', [300, 0, 0]);
gleich('The Stormblade und Monsieur Pete lösen auch bei einem tödlichen Treffer aus', 'toedlich', [true, 2, 2]);
gleich('Tempeluna: Menüwahl „attach" wirkt; beim Abstieg gehen gewonnene Effekte und angehängte Feen', 'tempeluna', [['Jenny, the Class Fairy', 'Maya, the Nature Fairy', ''], 'abgestiegen', null, ['', '', '']]);
gleich('Time Bomblebee mit Bomb Counters ist nicht opferbar, solange ihr Schutz wirkt', 'bombe', [['Bird'], ['Time Bomblebee', 'Bird']]);
gleich('Wolflesia: sie selbst ist die Wirkerin, die Falle trifft sie und nicht den Hero', 'wolf', [400, 100, true]);
