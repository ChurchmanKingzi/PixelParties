'use strict';
// Future Tech Potion Launcher: eine Potion, die nicht wirken kann, verpufft sichtbar und wird nicht ausgeführt (Spielgestalter 20.12.2026).
// Echter Handler `doActivateEquipEffect` (server.js) in einem eigenen Prozess (`potion-launcher-fizzle.spielweg.js`).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'potion-launcher-fizzle.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => { assert.ok(E, r.stderr || r.stdout); });

test('ohne Sperre: Magnetic Potion wirkt (Suche, Karte auf der Hand), kein Verpuffen', () => {
  assert.equal(E.frei.r, true);
  assert.deepEqual(E.frei.hand, ['Alchemy']);   // die Galerie listet alphabetisch, der Test nimmt die erste Karte
  assert.deepEqual(E.frei.aufgedeckt, [{ karte: 'Magnetic Potion', verpufft: false }]);
  assert.equal(E.frei.fizzleLog, false);
});

test('Hand gesperrt (Kazena): keine Suche, sichtbares Verpuffen, Potion gelöscht', () => {
  assert.equal(E.gesperrt.r, true);
  assert.deepEqual(E.gesperrt.hand, []);
  assert.deepEqual(E.gesperrt.fragen, ['Future Tech Potion Launcher/cardGallery']);
  assert.deepEqual(E.gesperrt.aufgedeckt, [{ karte: 'Magnetic Potion', verpufft: false }, { karte: 'Magnetic Potion', verpufft: true }]);
  assert.equal(E.gesperrt.fizzleLog, true);
  assert.deepEqual(E.gesperrt.geloescht, ['Magnetic Potion']);
});
