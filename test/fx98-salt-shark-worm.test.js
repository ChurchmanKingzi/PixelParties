'use strict';
// app-fx-98 (Salt Shark: Biss, Salt Worm: Salz-Heilung): Klänge je Bildzeitpunkt, Anbindung, Zeiten passend zu den Kartenskripten, Pixelart-Regeln.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const wurzel = path.join(__dirname, '..');
const lies = (...p) => fs.readFileSync(path.join(wurzel, ...p), 'utf8');
const quelle = lies('public', 'app-fx-98.jsx');

test('app-fx-98: jede Phase ruft einen Klang; alle Klänge existieren als Datei', () => {
  const namen = new Set([...quelle.matchAll(/zt\([^,]+,\s*'([a-z_0-9]+)'/g)].map(m => m[1]));
  for (const n of ['booster_card_whoosh', 'elem_water', 'slash', 'heavy_impact', 'pull_sparkle', 'heal', 'pull_crack', 'damage', 'booster_glitter']) assert.ok(namen.has(n), `Klang ${n} fehlt`);
  for (const n of namen) assert.ok(fs.existsSync(path.join(wurzel, 'public', 'sounds', n + '.ogg')), `${n}.ogg fehlt`);
});

test('app-fx-98: gebaut, eingebunden, an beide Socket-Ereignisse angeschlossen', () => {
  assert.match(lies('scripts', 'build.js'), /'app-fx-98'/);
  assert.match(lies('public', 'index.html'), /dist\/app-fx-98\.js/);
  const board = lies('public', 'app-board.jsx');
  for (const [ev, fn] of [['play_salt_shark_bite', 'onSaltSharkBite'], ['play_salt_worm_heal', 'onSaltWormHeal'], ['play_salt_ray_summon', 'onSaltRaySummon']]) {
    assert.match(board, new RegExp(`socket\\.on\\('${ev}', ${fn}\\)`));
    assert.match(board, new RegExp(`socket\\.off\\('${ev}', ${fn}\\)`));
  }
});

test('app-fx-98: Zeiten stimmen mit salt-shark.js und salt-worm.js überein', () => {
  const zahl = (re, text) => +text.match(re)[1];
  const hai = lies('cards', 'effects', 'salt-shark.js'), wurm = lies('cards', 'effects', 'salt-worm.js');
  assert.equal(zahl(/ANIM_MS\s*=\s*(\d+)/, hai), zahl(/\bRUECK_MS\s*=\s*(\d+)/, quelle));   // der Server wartet bis zum Start des Heimwegs; er läuft danach nebenher
  assert.equal(zahl(/BISS_NACH_MS\s*=\s*(\d+)/, hai), zahl(/\bBISS_MS\s*=\s*(\d+)/, quelle));
  assert.equal(zahl(/ANIM_MS\s*=\s*(\d+)/, wurm), zahl(/GESAMT_MS_SALZ\s*=\s*(\d+)/, quelle));
  assert.equal(zahl(/HEIL_NACH_MS\s*=\s*(\d+)/, wurm), zahl(/\bHEIL_MS\s*=\s*(\d+)/, quelle));
  const rochen = lies('cards', 'effects', 'salt-ray.js');
  assert.equal(zahl(/ANIM_MS\s*=\s*(\d+)/, rochen), zahl(/\bRO_ZERFALL_MS\s*=\s*(\d+)/, quelle));   // der Server wartet bis zum Start des Heimflugs
  assert.equal(zahl(/TREFFER_NACH_MS\s*=\s*(\d+)/, rochen), zahl(/\bRO_TREFFER_MS\s*=\s*(\d+)/, quelle));
});

test('app-fx-98: Pixelart — kein Alpha, keine Drehung, keine Verläufe, keine weichen Schatten', () => {
  assert.equal(/globalAlpha|rotate\(|createLinearGradient|createRadialGradient|shadowBlur|rgba\(/.test(quelle), false);
  assert.match(quelle, /imageSmoothingEnabled = false/);
  assert.match(quelle, /image-rendering:pixelated/);
});
