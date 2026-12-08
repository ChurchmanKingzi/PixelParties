'use strict';
// Sprites der Academy (academy/src/sprites-*.js): nur Palettenfarben, gleich breite Zeilen, Größen je Sorte, Pflichtfelder,
// keine doppelten Ids/Namen — Prüfung durch academy/tools/sprites.js. Die ausgelieferte Kopie (public/academy) gleicht der Quelle.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const ROOT = path.join(__dirname, '..');

test('Academy-Sprites sind gültig (academy/tools/sprites.js)', () => {
  const r = spawnSync('node', [path.join(ROOT, 'academy', 'tools', 'sprites.js')], { encoding: 'utf8' });
  assert.equal(r.status, 0, (r.stderr || '') + (r.stdout || ''));
});

test('public/academy enthält dieselben Sprite-Dateien wie academy/src', () => {
  const src = path.join(ROOT, 'academy', 'src'), dst = path.join(ROOT, 'public', 'academy');
  for (const f of fs.readdirSync(src).filter(f => /^sprites-.*\.js$/.test(f)))
    assert.equal(fs.readFileSync(path.join(dst, f), 'utf8'), fs.readFileSync(path.join(src, f), 'utf8'), f + ' veraltet → node academy/tools/build-game.js .');
});
