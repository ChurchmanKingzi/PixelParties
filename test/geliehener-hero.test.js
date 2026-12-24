'use strict';
// Beschwören mit einem übernommenen Hero in echten Partien (`geliehener-hero.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'geliehener-hero.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("Ein übernommener Hero beschwört: das Protokoll nennt den Kontrolleur, nicht die Brettseite", 'protokoll', [["", "Bird", ""], [["A", "Bird", "Gon, the Frostbringer"]]]);
gleich("Stufenabzug „nur dieser Hero“ gilt am übernommenen Hero; der Client erfährt dessen Brettseite (nur der Handbesitzer)", 'stufe', [false, [{"0": 1}, {}], true, ["", "Deepsea Monstrosity", ""]]);
