'use strict';
// Creatures, die in eine freie Zone des GEGNERS beschworen werden (Elusive Hind, Plant Golem, Hot Skull Potato), in Runde 1 gegen den Erste-Runden-Geschützten.
// Spielgestalter 20.12.2026: Elusive Hind war spielbar, verpuffte und lag dann in der Ablage — sie soll gar nicht spielbar sein (Ausnahme von „nutzlose
// Aktivierungen erlaubt“, 16.11.2026). Echter Handler `doPlayCreature` (server.js) in einem eigenen Prozess (`ersterunde-gegnerzone.spielweg.js`).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'ersterunde-gegnerzone.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => { assert.ok(E, r.stderr || r.stdout); });

for (const k of ['Elusive Hind', 'Plant Golem', 'Hot Skull Potato']) {
  test(`${k}: Runde 1 gegen den Geschützten ausgegraut und abgelehnt, bleibt auf der Hand`, () => {
    assert.deepEqual(E[k].r1, { gesperrt: true, inHand: true, beimGegner: false, inAblage: false });
  });
  test(`${k}: später wie bisher beim Gegner`, () => {
    assert.deepEqual(E[k].spaeter, { gesperrt: false, inHand: false, beimGegner: true, inAblage: false });
  });
}
