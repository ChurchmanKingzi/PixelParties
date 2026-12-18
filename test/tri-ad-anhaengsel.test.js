'use strict';
// Tri Ad, the Puppet Mistress — „Cards cannot be placed into this Hero's Support Zones, except by the effect of 'Puppet' Tokens." (Tri Fecta: dieselbe Sperre)
// Spielgestalter 18.12.2026: nach den Equips (`tri-ad-equip.test.js`) auch Attachment-Spells — die Spalte ist kein Wirt, weder als Drop-Ziel noch in der Wirtswahl
// noch über den direkten Anlegeweg. Dazu Pollution Tokens: die Spalte zählt nicht als freie Zone (vorher wurde der Token dort gelöscht, die Strafe entfiel).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'tri-ad-anhaengsel.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => { assert.ok(E, r.stderr || r.stdout); });

test('Drop-Ziele der Attachments: keine Zone der Tri-Ad-Spalte (eigene und gegnerische), andere Helden bleiben', () => {
  for (const [n, v] of Object.entries(E.hosts)) {
    assert.equal(v.triAd, 0, n);
    assert.ok(v.gesamt > 0, n);
  }
  assert.equal(E.kandidatenGegner, 0);
});

test('Direkter Anlegeweg (placeAttachment) an Tri Ad legt nichts an', () => {
  assert.equal(E.direkt.inst, false);
  assert.deepEqual(E.direkt.zone, []);
});

test('Echter Spielweg: Regeneration mit Drop-Hinweis auf Tri Ad landet an einem erlaubten Helden', () => {
  assert.equal(E.spiel.ok, true);
  assert.equal(E.spiel.wo.length, 1);
  assert.deepEqual(E.spiel.triAd, []);
});

test('Pollution Tokens: Tri-Ad-Spalte ist keine freie Zone', () => {
  assert.equal(E.pollution.frei, 6);
  assert.equal(E.pollution.zonen, 0);
  assert.equal(E.pollution.gelegt, 6);
  assert.deepEqual(E.pollution.triAd, []);
});
