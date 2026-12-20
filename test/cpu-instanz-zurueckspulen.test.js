'use strict';
// Zwei Slippery-Kreaturen der CPU in EINER Zone ohne Alice (Spielgestalter 20.12.2026): Slippery Pengus Zusatz bewegte nach der CPU-Zielwahl (mit Simulation)
// ein durch `restore` abgehängtes Instanz-Objekt. `restore` hält die Instanzen jetzt an Ort und Stelle (wie `gs`/`players[i]`), Pengu schlägt das Ziel neu nach.
// Echter Hook mit CPU-Antwort in einem eigenen Prozess (`cpu-instanz-zurueckspulen.spielweg.js`).
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { spawnSync } = require('child_process');

const r = spawnSync(process.execPath, [path.join(__dirname, 'cpu-instanz-zurueckspulen.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;

test('Hilfsprozess liefert ein Ergebnis', () => { assert.ok(E, r.stderr || r.stdout); });

for (const fall of ['polarZuerst/mcts', 'polarZuerst/letzte', 'schneemannZuerst/mcts', 'schneemannZuerst/letzte']) {
  test(`Slippery Pengu (CPU wählt mit Simulation, ${fall}): Kreatur wird bewegt, Zonen und Instanzen stimmen überein`, () => {
    assert.deepEqual(E[fall], { bewegt: true, stimmig: true, einzeln: true, dieselbenObjekte: true });
  });
}

test('restore: dieselben Instanz-Objekte, Stand des Schnappschusses, Rollout-Spuren weg, Schattenspiel eigenständig', () => {
  assert.deepEqual(E.restore, { dasselbe: true, ort: [0, 1], frozen: null, merker: false, rolloutInstanzWeg: true, schattenEigen: true, json: false });
});
