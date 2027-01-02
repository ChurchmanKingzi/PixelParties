'use strict';
// Overflowing Chalice, Text vom 2.1.2027: „During this Action Phase, the first time a Hero you control uses a Spell, you may immediately use a Spell of a different Spell School with it afterwards …“
// Gespielt als kleine Partien (`overflowing-chalice.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'overflowing-chalice.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("nach Fireball darf derselbe Hero einen Spell einer anderen Schule von der Hand benutzen", 'grund', [["Heal+Icebolt+Venom Infusion"], [150, 0, 0], true, false, 4, [true, false], true]);
gleich("nur der erste Spell der Action Phase; ein Spell in Main Phase 1 zählt nicht, ohne passenden Spell oder abgelehnt ist es vorbei", 'erstesMal', [["Main Phase 1", 0, true], ["danach Action Phase", 1], ["keine andere Schule", 0, false], ["abgelehnt", 1, false, true]]);
gleich("der Hero braucht die Abilities dafür; eine Attack löst nichts aus", 'hero', [0, 0]);
gleich("zwei Schulen: der zweite Spell braucht mindestens eine Schule, die der erste nicht hat", 'zweiSchulen', [["Heal"], ["Icebolt"], [270, 0, 0]]);
gleich("auch ein negierter erster Spell ist benutzt", 'negiert', [[0, 0, 0], 1, true]);
gleich("zwei Kelche antworten beide auf denselben ersten Spell", 'zwei', [["Heal+Venom Infusion", "Heal"], 1]);
gleich("in Main Phase 2 nicht aktivierbar; endet mit der Action Phase", 'phasen', [true, false, false]);
gleich("Victory Phoenix Cannon: ist beides möglich, wählt der Spieler eins von beiden (oder keins)", 'kanone', [["cannon", "cannon/chalice", ["Burning Finger"], [], 0, 0, 200, "Heal+Quick Attack+Venom Infusion", false], ["chalice", "cannon/chalice", [], ["Heal+Venom Infusion"], 0, 0, 0, "Burning Finger+Heal+Quick Attack", false], [null, "cannon/chalice", [], [], 0, 0, 0, "Burning Finger+Heal+Quick Attack+Venom Infusion", false]]);
gleich("… ist nur eins möglich, gibt es keine Wahl", 'kanoneAllein', [[0, 0, 1, 0], [0, 1, 0, 200], [0, 1, 0, 200]]);
gleich("… als zweiter Spell des Kelchs hat sie ihren eigenen Folgezauber", 'kanoneDanach', [0, 1, 1, "Venom Infusion+Quick Attack"]);
