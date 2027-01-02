'use strict';
// Runde 8, Nr. 29: Die Zustandssendung rechnet gleiche Fragen nur einmal (`engine.leseFenster`). Was die Spieler bekommen, ändert sich dadurch nicht.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'lesefenster.spielweg.js')], { encoding: 'utf-8', timeout: 180000 });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Zufallsbretter mit vier Spielern: jede Sendung ist mit und ohne Merkzettel gleich', () => {
  assert.ok(E && !E.fehler, E ? E.fehler : (lauf.stderr || '').slice(-2000));
  assert.ok(E.verglichen >= 60, `nur ${E.verglichen} Sendungen verglichen`);
  assert.deepEqual(E.ungleich, []);
  assert.deepEqual(E.konsole, []);
});
test('der Merkzettel gilt nur, solange das Fenster offen ist', () => { assert.ok(E.gemerkt > 0); assert.equal(E.zu, true); });

test('`require` mitten in Funktionen liefert dasselbe Modul, auch nach dem Neuladen', () => {
  require('../cards/effects/_loader');
  const pfad = require.resolve('../cards/effects/_opp'), a = require('../cards/effects/_opp');
  assert.equal(require('../cards/effects/_opp'), a);
  delete require.cache[pfad];
  const b = require('../cards/effects/_opp');
  assert.notEqual(b, a); assert.equal(require('../cards/effects/_opp'), b);
  assert.throws(() => require('./gibt-es-nicht'), { code: 'MODULE_NOT_FOUND' });
});
