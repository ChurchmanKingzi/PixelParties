'use strict';
// Salt Grappler (app-fx-97): Knochenhand greift von oben — Klänge, Anbindung, Pixelart-Regeln.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const wurzel = path.join(__dirname, '..');
const quelle = fs.readFileSync(path.join(wurzel, 'public', 'app-fx-97.jsx'), 'utf8');

test('app-fx-97: Klänge für Abstieg, Zugriff, Aufprall und Rückzug; alle Dateien existieren', () => {
  const namen = new Set([...quelle.matchAll(/klang\('([a-z_0-9]+)'/g), ...quelle.matchAll(/zt\([^,]+,\s*'([a-z_0-9]+)'/g)].map(m => m[1]));
  assert.ok(namen.size >= 4, 'mindestens vier verschiedene Klänge');
  for (const n of namen) assert.ok(fs.existsSync(path.join(wurzel, 'public', 'sounds', n + '.ogg')), `${n}.ogg fehlt`);
});

test('app-fx-97: gebaut, eingebunden, am Socket-Ereignis angeschlossen, Zeiten passen zum Kartenskript', () => {
  assert.match(fs.readFileSync(path.join(wurzel, 'scripts', 'build.js'), 'utf8'), /'app-fx-97'/);
  assert.match(fs.readFileSync(path.join(wurzel, 'public', 'index.html'), 'utf8'), /dist\/app-fx-97\.js/);
  const board = fs.readFileSync(path.join(wurzel, 'public', 'app-board.jsx'), 'utf8');
  assert.match(board, /socket\.on\('play_salt_grappler_grab', onSaltGrapplerGrab\)/);
  assert.match(board, /socket\.off\('play_salt_grappler_grab', onSaltGrapplerGrab\)/);
  const karte = fs.readFileSync(path.join(wurzel, 'cards', 'effects', 'salt-grappler.js'), 'utf8');
  const gesamt = +quelle.match(/GESAMT_MS\s*=\s*(\d+)/)[1], greif = +quelle.match(/GREIF_MS\s*=\s*(\d+)/)[1];
  assert.equal(+karte.match(/ANIM_MS\s*=\s*(\d+)/)[1], gesamt);
  assert.equal(+karte.match(/STUN_NACH_MS\s*=\s*(\d+)/)[1], greif);
});

test('app-fx-97: Pixelart — kein Alpha, keine Drehung, keine Verläufe, keine weichen Schatten', () => {
  assert.equal(/globalAlpha|rotate\(|createLinearGradient|createRadialGradient|shadowBlur|rgba\(/.test(quelle), false);
  assert.match(quelle, /imageSmoothingEnabled = false/);
  assert.match(quelle, /image-rendering:pixelated/);
});
