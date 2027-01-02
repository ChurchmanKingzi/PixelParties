'use strict';
// Grand Inquisitor Karian, Text vom 2.1.2027 (ohne den Stunned/Frozen-Satz, 100 ATK).
// Gespielt als kleine Partien (`karian.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'karian.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("Snow Cannon, Icebolt und Heavy Hit: Karian nimmt den Schaden, wird aber weder Frozen noch Stunned", 'frostUndStun', [["Karian", "Snow Cannon", 0, []], ["Karian", "Icebolt", 120, []], ["Karian", "Heavy Hit", 40, []], ["anderer", "Snow Cannon", 0, ["frozen"]], ["anderer", "Icebolt", 120, ["frozen"]], ["anderer", "Heavy Hit", 40, ["stunned"]]]);
gleich("nur Burn, Poison und Bleed haften an ihm", 'alle', ["burned", "poisoned", "bleeding"]);
gleich("Poison und Burn heilen ihn statt zu schaden", 'heilt', [420, 180]);
gleich("schon liegendes Frozen ruht: er handelt normal, ohne zweite Action; Angriffswert 100", 'keineZweite', [true, 100, 4, 0]);
gleich("ein Mummy Token ersetzt den Effekt: dann ist er wie jeder andere betroffen", 'mummy', ["stunned"]);
gleich("Bleed heilt ihn nach jeder Action um 50, höchstens bis zum Maximum; jeder andere verliert 50", 'blutet', [["Karian", 300, 350, 400, 0], ["Karian", 480, 500, 500, 0], ["anderer", 300, 250, 200, 2]]);
