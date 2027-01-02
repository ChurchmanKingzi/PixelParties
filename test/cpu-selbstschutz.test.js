'use strict';
// Testrunde 7 (2.1.2027): Die CPU im Duell besiegt sich nicht selbst — auch nicht durch Hand-Effekte und nicht erst am Ende des eigenen Zuges (`verliertDamit` in _cpu.js).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'cpu-selbstschutz.spielweg.js')], { encoding: 'utf-8', timeout: 180000 });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
  assert.deepEqual(E.konsole, []);
});

gleich('Mana Absorbing Crystal: 200 Selbstschaden nur, wenn er einen Spell freischaltet und ein Hero ihn verkraftet', 'kristall', [
  [false, '60/0/0', true], [false, '180/0/0', true], [false, '400/300/60', true], [false, '200/300/60', false]]);
gleich('Blood Rock bleibt liegen, wenn sie am Zugende die eigene Niederlage wäre', 'bloodRock', [[[false, true], [false, true]], [false, true], true]);
gleich('The Seventh Circle of Hell: eine Creature trägt den Pflichtschaden, nicht der letzte Hero', 'circle', [60, 60, 60, 60, 60, 60]);
