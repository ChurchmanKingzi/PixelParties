'use strict';
// Muscle Training: die Fighting-Kopie geht an „the user" — ein Held, der keine weitere Kopie aufnehmen kann (Fighting schon Lv3), ist kein Nutzer.
// Spielgestalter 20.12.2026: die Karte leuchtete als spielbar, obwohl alle möglichen Nutzer (Main Phase: Helden mit Equipment) Fighting schon auf Lv3 hatten.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'muscle-training-nutzer.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => { assert.ok(E, r.stderr || r.stdout); });

test('Main Phase, einziger Equipment-Held mit Fighting Lv3: keine Zusatzaktion, nicht spielbar', () => {
  assert.deepEqual(E.lv3Main, { zusatzaktion: [], spielbar: [] });
});

test('Action Phase: nur die Helden, die Fighting noch aufnehmen können', () => {
  assert.deepEqual(E.lv3Aktion.spielbar, [1, 2]);
});

test('Fighting Lv2 beim Equipment-Helden: Zusatzaktion und spielbar wie bisher', () => {
  assert.deepEqual(E.lv2Main, { zusatzaktion: [0], spielbar: [0] });
});
