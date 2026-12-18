'use strict';
// Tri Ad, the Puppet Mistress — „Cards cannot be placed into this Hero's Support Zones, except by the effect of 'Puppet' Tokens."
// Spielgestalter 18.12.2026: Equips dürfen dort gar nicht erst platzierbar sein (vorher: Kosten bezahlt, Karte sprang danach auf die Hand zurück).
// Echter Handler `doPlayArtifact` (server.js) in einem eigenen Prozess (`tri-ad-equip.spielweg.js`), dazu die Listen, mit denen der Client ausgraut.
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'tri-ad-equip.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => { assert.ok(E, r.stderr || r.stdout); });

test('Equip auf die eigene Tri-Ad-Spalte: abgelehnt, kein Gold, Karte bleibt auf der Hand, Spalte ausgegraut', () => {
  assert.equal(E.eigen.ok, false);
  assert.equal(E.eigen.gold, 0);
  assert.deepEqual(E.eigen.hand, ['Anti-Magnetic Armor']);
  assert.deepEqual(E.eigen.zone, []);
  assert.deepEqual(E.eigen.liste, [0, 2]);   // equipEligibleHeroes: Tri Ad (Held 1) fehlt
  assert.equal(E.eigen.hatZiel, true);       // andere Helden bleiben Ziele
});

test('Equip auf einen anderen eigenen Helden geht wie bisher', () => {
  assert.equal(E.anderer.ok, true);
  assert.equal(E.anderer.gold, 8);
  assert.deepEqual(E.anderer.zone, ['Anti-Magnetic Armor']);
});

test('Freiseitiges Equip auf Tri Ad des Gegners: abgelehnt und ausgegraut', () => {
  assert.equal(E.gegner.ok, false);
  assert.equal(E.gegner.gold, 0);
  assert.deepEqual(E.gegner.zone, []);
  assert.deepEqual(E.gegner.liste, [0, 2]);
  assert.equal(E.gegner.eigeneListe, null);
});

test('Ohne gesperrte Spalte steht ein gewöhnliches Equip in keiner Liste', () => {
  assert.equal(E.ohne.liste, null);
  assert.equal(E.ohne.opp, null);
});
