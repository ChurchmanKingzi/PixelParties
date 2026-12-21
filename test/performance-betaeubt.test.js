'use strict';
// Performance an einem betäubten/gefrorenen Helden: der Anlegeschaden (50) fällt immer an, eine Fighting-Kopie gibt ihren ATK-Bonus
// wie die echte Fighting (Spielgestalter 21.12.2026). Echter Handler `doPlayAbility` (server.js) in `performance-betaeubt.spielweg.js`.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'performance-betaeubt.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => { assert.ok(E, r.stderr || r.stdout); });

for (const [fall, text] of [['normal', 'ohne Status'], ['betaeubt', 'betäubt'], ['gefroren', 'gefroren']]) {
  test(`Performance auf Alchemy, Träger ${text}: angelegt, 50 Schaden`, () => {
    assert.equal(E[fall].gespielt, true);
    assert.deepEqual(E[fall].zone, ['Alchemy', 'Alchemy', 'Performance']);
    assert.equal(E[fall].hp, 620);
  });
}

test('Performance auf Fighting, Träger betäubt: Schaden und ATK-Bonus wie ohne Status', () => {
  assert.equal(E.fightingBetaeubt.hp, 620);
  assert.ok(E.fightingNormal.atkPlus > 0);
  assert.equal(E.fightingBetaeubt.atkPlus, E.fightingNormal.atkPlus);
});
