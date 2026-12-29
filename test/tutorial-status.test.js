'use strict';
// Fehlermeldung 29.12.2026: Reizas Effekt lief vor dem von „Blow of the Venom Snake“ — Blow fand immer schon Poison vor, das Status-Tutorial war unlösbar.
// Gespielt als kleine Partien (`tutorial-status.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'tutorial-status.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("Blow of the Venom Snake: 1/2/3 Stacks als erste/zweite/dritte Attack", 'ohneReiza', [1, 2, 3]);
gleich("… mit Reiza: erst Blows eigenes Poison, dann ihres (je eins mehr)", 'mitReiza', [2, 3, 4]);
gleich("… ebenso an einer Creature (zweite Attack: mit Reiza 3, ohne 2)", 'creature', [3, 2]);
gleich("… ein schon vergiftetes Ziel bekommt von Blow nichts, von Reiza ihren Stack", 'schonVergiftet', [1, 2]);
gleich("Status-Tutorial: Quick Attack, Divine Gift of Fire, Poison Vial, Blow — alle drei gegnerischen Heroes fallen zu Beginn ihres Zugs", 'tutorial', [[2, 1, 3], [0, 0, 0], 0]);
