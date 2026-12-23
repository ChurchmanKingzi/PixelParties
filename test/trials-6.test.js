'use strict';
// „Trials and Tribulations": vier Entscheidungen vom 23.12.2026, gespielt als kleine Partien (`trials-6.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'trials-6.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich('Biomancy Token: Level = Biomancy-Stufe − 1; das Token von Biomancy 1 zählt für Splashy und Shiny Slime als Level-0-Creature', 'tokenStufe',
  [['', 4, -1], [0, 8, -1], [1, 4, -1], [2, 4, -1], ['', 0, 0], [0, 0, 1], [1, 0, 0], [2, 0, 0]]);

// [Fall, Karte, Sicht des Übernehmers, wer gefragt wird, Karte auf der Hand, noch in der Surprise Zone, Ablage nach dem Abwerfen, HP des Heroes, HP des Angreifers]
gleich('Create Secret Room: bei dauerhafter Übernahme gehört die Karte dem neuen Kontrolleur, bei zeitweiser Kontrolle nicht, nach der Rückgabe wieder dem Einsetzenden', 'raum', [
  ['dauerhaft', 'Bird', 'Bird', [1], [false, true], 0, [true, false], 360, 400],
  ['dauerhaft', 'Booby Trap', 'Booby Trap', [1], [false, false], 0, [true, false], 360, 300],
  ['zeitweise', 'Bird', '?', [], [false, false], 1, [false, false], 360, 400],
  ['zurueck', 'Bird', '?', [0], [true, false], 0, [false, false], 360, 400],
]);

gleich('Future Tech Escape Device: ein Hero, der dem Treffer schon entgeht, wird nicht mehr angeboten; ein zweiter getroffener Hero schon', 'ausweg',
  [[1, 'yes', 1, 0, 400, ''], [1, 'no', 1, 1, 400, ''], [2, 'yes', 1, 1, 400, 400]]);
