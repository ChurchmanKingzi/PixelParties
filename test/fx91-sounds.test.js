'use strict';
// Metamorphosis of Serket (app-fx-91): jede Phase der Verwandlungs-Animation hat einen Klang, alle Klänge existieren als Datei, die Anbindung steht.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const wurzel = path.join(__dirname, '..');
const quelle = fs.readFileSync(path.join(wurzel, 'public', 'app-fx-91.jsx'), 'utf8');

test('app-fx-91: jede Phase (Verwandlung, Sprung, Aufsetzen, Rückkehr) ruft einen Klang', () => {
  for (const [phase, muster] of [
    ['Verwandlung', /klang\('ascension'/], ['Verwandlung (Blitz)', /klang\('reveal'/], ['Verwandlung (fertig)', /klang\('ping'/], ['Sprung', /klang\('slash'/],
    ['Aufsetzen', /klang\('heavy_impact'/], ['Platzieren', /klang\('placement'/], ['Rückkehr', /klang\('status_remove'/],
  ]) assert.match(quelle, muster, `Klang für ${phase} fehlt`);
});

test('app-fx-91: alle verwendeten Klangnamen liegen in public/sounds', () => {
  const namen = new Set([...quelle.matchAll(/klang\('([a-z_0-9]+)'/g)].map(m => m[1]));
  assert.ok(namen.size >= 6);
  for (const n of namen) assert.ok(fs.existsSync(path.join(wurzel, 'public', 'sounds', n + '.ogg')), `${n}.ogg fehlt`);
});

test('app-fx-91: ist gebaut, eingebunden und am Socket-Ereignis angeschlossen; die Heldentod-Animation und der Auftritt kennen die Übergabe', () => {
  assert.match(fs.readFileSync(path.join(wurzel, 'scripts', 'build.js'), 'utf8'), /'app-fx-91'/);
  assert.match(fs.readFileSync(path.join(wurzel, 'public', 'index.html'), 'utf8'), /dist\/app-fx-91\.js/);
  const board = fs.readFileSync(path.join(wurzel, 'public', 'app-board.jsx'), 'utf8');
  assert.match(board, /socket\.on\('play_serket_morph', onSerketMorph\)/);
  assert.match(board, /socket\.off\('play_serket_morph', onSerketMorph\)/);
  assert.match(fs.readFileSync(path.join(wurzel, 'public', 'app-fx-32.jsx'), 'utf8'), /platz\._ppSerket/);
  assert.match(fs.readFileSync(path.join(wurzel, 'public', 'app-fx-46.jsx'), 'utf8'), /_ppOhneAuftritt/);
});

test('app-fx-91: Pixelart — kein Alpha, keine Drehung, keine Verläufe, keine weichen Schatten', () => {
  assert.equal(/globalAlpha|rotate\(|createLinearGradient|createRadialGradient|shadowBlur|rgba\(/.test(quelle), false);
  assert.match(quelle, /imageSmoothingEnabled = false/);
  assert.match(quelle, /image-rendering:pixelated/);
});
