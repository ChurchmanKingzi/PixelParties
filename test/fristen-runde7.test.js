'use strict';
// Testrunde 7 (2.1.2027): Dauer von Wirkungen („until …", „for the rest of the turn", „for N turns"). Kleine Partien (`fristen-runde7.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'fristen-runde7.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

const bis = [[5, 6], [5], [5, 6, 8]];   // niemand überspringt · ich überspringe Zug 6 · der Gegner überspringt Zug 7
gleich('„until the beginning of your next turn" zählt übersprungene Züge nicht: Locke, Sparky Slime (Hero), Jack', 'uebersprungen', { Locke: bis, Sparky: bis, Jack: bis });
gleich('Lockes Negation hält auch am eigenen Hero (Reflection) bis zum Beginn seines nächsten Zuges', 'umgelenkt', [[5, 6], true]);
gleich('Nach Lockes Negation ist der Hero einen Zug lang immun', 'immun', [5, 6, 9, 10]);
gleich('Mehrere Negationen am selben Ziel stehen nebeneinander: negiert, solange irgendeine gilt', 'nebeneinander', {
  'Bishop+Sparky': [5, 6], 'Bishop+Null': [5, 6, 7, 8], 'Bishop+Null spät': [5, 6, 7, 8, 9], 'Decisive Defeat+Null': [5, 6, 7, 8], 'Golem+Null': [5, 6, 7, 8], 'Null+Golem': [5, 6, 7, 8, 9, 10],
});
gleich('„until the end of …" endet vor Burn und Poison des folgenden Zuges; Cloud Pillow umfasst sie', 'brand', {
  'Cloud in a Bottle hero': [60, 0, 60, 0], 'Cloud in a Bottle creature': [60, 0, 60, 0], 'Cloud Pillow hero': [0, 30, 0, 60], 'Cloud Pillow creature': [0, 30, 0, 60],
  'Disruption Ray hero': [120, 0, 60, 0], 'Disruption Ray creature': [120, 0, 60, 0], 'Rool hero': [0, 60, 0, 60],
});
gleich('Storm Piano und Cheat Chair schützen auch am Ende des letzten geschützten Zuges', 'zugende', [[0, 0, 0, 0, 100], [400, false]]);
