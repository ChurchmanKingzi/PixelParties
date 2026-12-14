'use strict';
// app-fx-99 (The Salt Dunes: Salzsturm): Klänge, Anbindung, Zeiten passend zum Kartenskript, Pixelart-Regeln.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const wurzel = path.join(__dirname, '..');
const lies = (...p) => fs.readFileSync(path.join(wurzel, ...p), 'utf8');
const quelle = lies('public', 'app-fx-99.jsx');

test('app-fx-99: Wind, Kuppel und Treffer tragen Klänge; alle Klänge existieren als Datei', () => {
  const namen = new Set([...quelle.matchAll(/zt\([^,]+,\s*'([a-z_0-9]+)'/g)].map(m => m[1]));
  for (const n of ['elem_wind', 'pull_sparkle', 'negate', 'damage', 'pull_crack']) assert.ok(namen.has(n), `Klang ${n} fehlt`);
  for (const n of namen) assert.ok(fs.existsSync(path.join(wurzel, 'public', 'sounds', n + '.ogg')), `${n}.ogg fehlt`);
});

test('app-fx-99: gebaut, eingebunden, an das Socket-Ereignis angeschlossen', () => {
  assert.match(lies('scripts', 'build.js'), /'app-fx-99'/);
  assert.match(lies('public', 'index.html'), /dist\/app-fx-99\.js/);
  const board = lies('public', 'app-board.jsx');
  assert.match(board, /socket\.on\('play_salt_dunes_storm', onSaltDunesStorm\)/);
  assert.match(board, /socket\.off\('play_salt_dunes_storm', onSaltDunesStorm\)/);
});

test('app-fx-99: Zeiten stimmen mit the-salt-dunes.js überein', () => {
  const zahl = (re, text) => +text.match(re)[1];
  const skript = lies('cards', 'effects', 'the-salt-dunes.js');
  assert.equal(zahl(/\bANIM_MS\s*=\s*(\d+)/, skript), zahl(/\bGESAMT_MS\s*=\s*(\d+)/, quelle));
  assert.equal(zahl(/\bTREFFER_NACH_MS\s*=\s*(\d+)/, skript), zahl(/\bTREFFER_MS\s*=\s*(\d+)/, quelle));
});

test('app-fx-99: Pixelart — kein Alpha, keine Drehung, keine Verläufe, keine weichen Schatten', () => {
  assert.equal(/globalAlpha|rotate\(|createLinearGradient|createRadialGradient|shadowBlur|rgba\(/.test(quelle), false);
  assert.match(quelle, /imageSmoothingEnabled = false/);
  assert.match(quelle, /image-rendering:pixelated/);
});
