'use strict';
// Fire Bolts über Bomb Berserker Bartas (zwei Ziele): Hauptwurf 50 oder 200 Rückstoß, Zweitwurf IMMER 50 (Spielgestalter 20.12.2026).
// Echter Handler `doPlaySpell` (server.js) in einem eigenen Prozess (`fire-bolts-zweitwurf.spielweg.js`).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'fire-bolts-zweitwurf.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => { assert.ok(E, r.stderr || r.stdout); });

for (const [fall, text] of [['main200', 'Main Phase, 200 inhärent'], ['action200', 'Action Phase, 200 gewählt']]) {
  test(`${text}: zwei Ziele getroffen, Rückstoß 200 dann 50`, () => {
    assert.equal(E[fall].gespielt, true);
    assert.deepEqual(E[fall].hpB.slice(0, 2), [300, 300]);
    assert.deepEqual(E[fall].rueckstoss, [200, 50]);
    assert.equal(E[fall].hpBartas, 400 - 250);
  });
}

test('ohne 200er-Weg (Destruction Magic 2): beide Rückstöße 50', () => {
  assert.deepEqual(E.ohne.rueckstoss, [50, 50]);
});
