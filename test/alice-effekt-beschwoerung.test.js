'use strict';
// Alice, the Transfer Student — „Creatures with identical names in the Support Zones of a Hero you control share 1 Support Zone."
// Spielgestalter 18.12.2026: Beschwörungs-/Platzier-EFFEKTE (Barker …) müssen die Zone einer gleichnamigen Creature genauso nutzen können wie Monster in a Bottle —
// geteilte Zone zuerst (W63a). Echte Kartenskripte in einem eigenen Prozess (`alice-effekt-beschwoerung.spielweg.js`).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'alice-effekt-beschwoerung.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => { assert.ok(E, r.stderr || r.stdout); });

test('Barker, alle Zonen belegt, eine mit Royal Corgi: die Kopie stapelt sich dort', () => {
  assert.deepEqual(E.voll.zonen, [['Royal Corgi', 'Royal Corgi'], ['Elven Forager'], ['Mimic']]);
  assert.deepEqual(E.voll.kopien, [0, 0]);
  assert.deepEqual(E.voll.hand, []);
  assert.deepEqual(E.voll.angebot, [['0g']]);
});

test('Barker mit freier Zone: geteilte Zone vorn angeboten (W63a), Kopie stapelt sich', () => {
  assert.deepEqual(E.frei.angebot, [['1g', '2']]);
  assert.deepEqual(E.frei.zonen, [['Elven Forager'], ['Royal Corgi', 'Royal Corgi'], []]);
});

test('Barker ohne freie und ohne geteilte Zone: nichts geschieht', () => {
  assert.deepEqual(E.ohne.zonen, [['Elven Forager'], ['Mimic'], ['Bird']]);
  assert.deepEqual(E.ohne.hand, ['Royal Corgi']);
  assert.deepEqual(E.ohne.angebot, []);
});

test('Randfall: gehaltener Platz nach dem Kettenfenster — gleichnamig bleibt, sonst geteilte Zone vor der ersten leeren', () => {
  assert.equal(E.rand.gehaltenGleichnamig, 1);
  assert.equal(E.rand.gehaltenFremd, 1);
  assert.equal(E.rand.ohneGleichnamige, 2);
});

test('Creepy Clown in the Box: Platzieren beim Gegner mit dessen Alice stapelt, der Gegner führt die Kopie', () => {
  assert.deepEqual(E.rand.clownZone, ['Royal Corgi', 'Royal Corgi']);
  assert.deepEqual(E.rand.clownGefuehrt, [1, 1]);
});
