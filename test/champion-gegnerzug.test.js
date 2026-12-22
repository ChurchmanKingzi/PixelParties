'use strict';
// Champion, the Stormbringer: der Gegner zieht höchstens so viele Karten, wie er vorher auf der Hand hatte (Spielgestalter 22.12.2026).
// Echter Handler (server.js) in `champion-gegnerzug.spielweg.js`; Champion wirft je Fall 4 eigene Karten ab.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'champion-gegnerzug.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => { assert.ok(E, r.stderr || r.stdout); });

test('Gegner mit 2 Handkarten gegen 4: wirft 2 ab und zieht 2 (nicht 4)', () => {
  assert.deepEqual(E.zwei, { vor: 2, handA: 4, handB: 2, ablageB: 2, deckB: 10 });
});

test('Gegner mit 5 Handkarten gegen 4: wirft 4 ab und zieht 4', () => {
  assert.deepEqual(E.fuenf, { vor: 5, handA: 4, handB: 5, ablageB: 4, deckB: 8 });
});

test('Gegner mit leerer Hand: zieht nichts', () => {
  assert.deepEqual(E.leer, { vor: 0, handA: 4, handB: 0, ablageB: 0, deckB: 12 });
});
