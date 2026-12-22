'use strict';
// Elixir of Immortality und Tempeste Moanas Equipment-/Attachment-Creatures (Spielgestalter 22.12.2026): fallen Moana und ihre Creature zugleich, steht die
// Creature nur zur Wahl, solange noch ein Moana-Effekt im Spiel ist (Moana beim Gegner, Pseudonia mit aufgenommenem Moana-Effekt).
// Echter Handler `doPlaySpell` (Boiling Oil) in `elixir-moana-kreatur.spielweg.js`.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'elixir-moana-kreatur.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const MOANA = 'Tempeste Moana, the Rain Singer';
const KAT = 'Pocket Catapult';

test('Hilfsprozess liefert ein Ergebnis', () => { assert.ok(E, r.stderr || r.stdout); });

test('kein Moana-Effekt mehr im Spiel: keine Wahl, Moana kommt zurück, die Creature bleibt in der Ablage', () => {
  assert.equal(E.ohne.gespielt, true);
  assert.deepEqual(E.ohne.galerien, []);
  assert.equal(E.ohne.moanaHp, 200);
  assert.equal(E.ohne.katAblage, true);
  assert.equal(E.ohne.elixirDa, false);
});

test('Moana beim Gegner: die Creature steht zur Wahl', () => {
  assert.deepEqual(E.gegner.galerien, [[MOANA, KAT]]);
});

test('Pseudonia nimmt Moanas Effekt im selben Schlag auf: die Creature steht zur Wahl', () => {
  assert.equal(E.pseudonia.pseudoniaHat, true);
  assert.deepEqual(E.pseudonia.galerien, [[MOANA, KAT]]);
});

test('gewählte Creature kommt als Moana-Creature zurück', () => {
  assert.equal(E.gegnerKat.katAufBrett, true);
  assert.equal(E.gegnerKat.katMoana, true);
  assert.equal(E.gegnerKat.moanaHp, 0);
});
