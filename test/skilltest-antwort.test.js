'use strict';
// Skill Test, Testrunde 4 (1.1.2027): wer im Zug eines anderen antwortet, meint mit „your opponent" dessen Spieler (`skilltest/antwort-gegner.js`).
// Vier Spieler, S0 greift S1 an, S1 antwortet (`skilltest-antwort.spielweg.js`, eigener Prozess); der nächste Sitz wäre S2.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'skilltest-antwort.spielweg.js')], { encoding: 'utf-8', timeout: 180000 });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich('Front Soldier: er und der Spieler der negierten Reaction ziehen 2 [Handkarten je Sitz]', 'frontSoldier', [0, 0, 0, 0]);
gleich('Spike Trap: der Angreifer entscheidet über den Abwurf', 'spikeTrap', [0]);
gleich('Reverse Prism: der Angreifer wählt das Ziel', 'reversePrism', [0]);
gleich('Loot the Leftovers stiehlt beim Angreifer [Handkarten je Sitz]', 'lootTheLeftovers', [-3, 1, 0, 0]);
gleich('Punch in the Box trifft den Angreifer [HP je Sitz]', 'punchInTheBox', [2625, 2400, 2700, 2700]);
gleich('Rocket Sneeze: auch ein Spieler, der nicht direkt nach dem Getroffenen sitzt, wird gefragt [Schaden je Hero]', 'rocketSneeze', [[0, 0, 0], [0, 0, 0], [0, 0, 0], [50, 50, 50]]);
