'use strict';
// Testermeldung 1.1.2027: wurde eine Surprise/Reaction negiert, die mitten in einer Karte antwortet, fiel auch diese Karte aus.
// Gespielt als kleine Partien (`surprise-negiert.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'surprise-negiert.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("Tier 3 - Plague → Spider Avalanche → MOE Shield: die Avalanche ist negiert, Plague wirkt", 'plague', [[[60, 60, 60], [20, 20, 20], null, true], [[60, 60, 60], [0, 0, 0], true, true]]);
gleich("… ebenso Flame Avalanche (MOE Shield) und Icebolt (Anti Magic Shield)", 'spells', [[[150, 150, 150], [0, 0, 0], true, true], [[120, 0, 0], [0, 0, 0], true, true]]);
gleich("… und Quick Attack (Divine Gift of Rain)", 'attack', [[[50, 0, 0], [0, 0, 0], true, true]]);
gleich("Mountain Tear River, mit Anti Magic Shield negiert: die Attack trifft trotzdem", 'tearRiver', [[[50, 0, 0], [0, 0, 0], true, true]]);
gleich("MOE Shield direkt gegen den Spell negiert ihn weiterhin ganz", 'direkt', [0, false]);
gleich("Enhanced Guard Dog negiert Afflicted Pests, nicht den Curse, auf den sie antworten", 'guardDog', [[true, "-", true], [true, "Club of Gobbo", true]]);
