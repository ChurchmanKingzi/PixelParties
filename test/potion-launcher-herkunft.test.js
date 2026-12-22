'use strict';
// Vom Trankstapel gespielte Potions (Future Tech Potion Launcher): Animationen beginnen am Trankstapel (Spielgestalter 22.12.2026);
// Elixir of Quickness löscht keine gleichnamige Handkarte; Boulder in a Bottle fliegt in seine Zone und liegt nicht zusätzlich im Gelöscht-Stapel.
// Echter Handler (server.js) in `potion-launcher-herkunft.spielweg.js`.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'potion-launcher-herkunft.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => { assert.ok(E, r.stderr || r.stdout); });

test('Acid Vial vom Trankstapel: die Säurekugel startet am Trankstapel', () => {
  assert.equal(E.acid.ok, true);
  assert.deepEqual(E.acid.anim, [{ type: 'acid_spit', von: { owner: 0, pile: 'potion-deck' } }]);
  assert.deepEqual(E.acid.geloescht, ['Acid Vial']);
  assert.deepEqual(E.acid.hpB, [250, 400, 400]);
});

test('Life Serum vom Trankstapel: die Kugel startet am Trankstapel', () => {
  assert.deepEqual(E.serum.anim, [{ type: 'life_serum_shot', von: { owner: 0, pile: 'potion-deck' } }]);
});

test('Elixir of Quickness vom Trankstapel: die gleichnamige Handkarte bleibt', () => {
  assert.equal(E.quick.ok, true);
  assert.deepEqual(E.quick.fluege, ['potionDeck>deleted']);
  assert.deepEqual(E.quick.geloescht, ['Elixir of Quickness']);
  assert.equal(E.quick.hand.filter(n => n === 'Elixir of Quickness').length, 1);
  assert.equal(E.quick.hand.length, 4);
});

test('Boulder in a Bottle vom Trankstapel: fliegt vom Trankstapel in die Zone, keine zweite Kopie im Gelöscht-Stapel', () => {
  assert.equal(E.boulder.fels, 1);
  assert.deepEqual(E.boulder.fluege, ['potionDeck>support']);
  assert.deepEqual(E.boulder.geloescht, []);
});
