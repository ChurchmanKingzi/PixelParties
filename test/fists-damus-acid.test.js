'use strict';
// Future Tech Fists wieder aktivierbar (synchroner Trockenlauf der Zielwahl) und Damus' Ifrit-Schutz gegen Acid Vial (Spielgestalter 22.12.2026).
// Echte Handler (server.js) in `fists-damus-acid.spielweg.js`.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'fists-damus-acid.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => { assert.ok(E, r.stderr || r.stdout); });

test('Future Tech Fists mit einer Fists in der Ablage: aktivierbar, trifft mit dem Basis-Angriff', () => {
  assert.equal(E.fistsEcht.ok, true);
  assert.deepEqual(E.fistsEcht.hpB, [200, 400, 400]);
});

test('Future Tech Fists mit einer zu Fists umbenannten Future Tech Prototypes in der Ablage: aktivierbar', () => {
  assert.equal(E.fistsAlias.ok, true);
  assert.deepEqual(E.fistsAlias.hpB, [200, 400, 400]);
});

test('Damus schützt den Ifrit vor gewöhnlichem gegnerischem Schaden (Fists)', () => {
  assert.equal(E.damusFists.ok, true);
  assert.equal(E.damusFists.ifritHp, 200);
});

test('Acid Vial schlägt Damus\' Schutz durch (unreduzierbarer Schaden)', () => {
  assert.equal(E.damusAcid.bestaetigt, true);
  assert.equal(E.damusAcid.ifritHp, 50);
});

test('Future Tech Fists ist hart einmal pro Zug: Mecha Pilot Heinz bietet keinen zweiten Lauf an', () => {
  assert.equal(E.fistsEcht.zweiterLauf, false);
  assert.equal(E.fistsAlias.zweiterLauf, false);
});
