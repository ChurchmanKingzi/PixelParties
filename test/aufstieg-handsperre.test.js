'use strict';
// Aufstiegs-Boni „… to your hand" unter Handsperre (Kazena): sichtbar fizzeln statt still entfallen (Spielgestalter 22.12.2026).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'aufstieg-handsperre.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => { assert.ok(E, r.stderr || r.stdout); });

test('unter Handsperre: kein Angebot, nichts auf der Hand, sichtbares Fizzeln mit der Aufstiegskarte', () => {
  for (const [name, v] of Object.entries(E)) {
    assert.equal(v.gesperrt.fragen, 0, name);
    assert.equal(v.gesperrt.neu, 0, name);
    assert.deepEqual(v.gesperrt.fizzle, [name], name);
  }
});

test('ohne Handsperre: kein Fizzeln; Mecha Pilot Heinz, Styx und die Waflavs holen ihre Karten', () => {
  for (const [name, v] of Object.entries(E)) assert.deepEqual(v.frei.fizzle, [], name);
  assert.equal(E['Future Tech Mecha Pilot Heinz'].frei.neu, 1);
  assert.equal(E['Styx, the Opened Gate'].frei.neu, 2);
  assert.equal(E['Deep-Drowned Waflav'].frei.neu, 1);
  assert.equal(E['Stormkissed Waflav'].frei.neu, 1);
});
