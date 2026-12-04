'use strict';
// Assault for Teocuilatl (app-fx-83): jede Phase der Schwarm-Animation hat einen Klang, und alle Klänge existieren als Datei.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const quelle = fs.readFileSync(path.join(__dirname, '..', 'public', 'app-fx-83.jsx'), 'utf8');

test('app-fx-83: jede Phase (Aufbruch, Hand, Tragen, Ablegen, Auflösen) ruft einen Klang', () => {
  for (const [phase, muster] of [
    ['Aufbruch', /elem_dark/], ['Umkreisen', /elem_wind/], ['Lauf', /attack_ram/], ['Aufheben', /creature_destroyed|'draw'/],
    ['Ablegen', /'discard'/], ['Auflösen', /status_remove/],
  ]) assert.match(quelle, muster, `Klang für ${phase} fehlt`);
});

test('app-fx-83: alle verwendeten Klangnamen liegen in public/sounds', () => {
  const namen = new Set([...quelle.matchAll(/klang\('([a-z_0-9]+)'/g)].map(m => m[1]));
  assert.ok(namen.size >= 6);
  for (const n of namen) assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', 'sounds', n + '.ogg')), `${n}.ogg fehlt`);
});
