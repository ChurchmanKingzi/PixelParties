'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n18.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n18.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Wird nur der Schaden verhindert (Storm Piano, Carris, Cheat Chair, Versteinerung, Little Lyta, Mary Crestmas), friert Icebolt den Hero trotzdem ein; Heavy Hit betäubt ihn', 'nurSchadenHero', [["Storm Piano", 0, true], ["Cheat Chair", 0, true], ["Carris", 0, true], ["Stein", 0, true], ["Lyta", 0, true], [400, true], [true, 250, true]]);
gleich('Dasselbe an Creatures: Diamond und Divine Gift of the Guardian negieren nur den Schaden, Icebolt friert die Creature ein', 'nurSchadenCreature', [[1, 50, true], [1, 50, true]]);
gleich('Key holt ein vorher gestohlenes eigenes Artifact zurück: es bleibt die eigene Karte und geht später in die eigene Ablage (Equip und Artifact mit Zielwahl, beide Sitze)', 'keyZurueck', [[true, true, true, false], [true, true, true, false], [true, true, true, false], [true, true, true, false]]);
gleich('Saint Nicolas: auch eine per Effekt „as an additional Action" beschworene Creature kostet eine Potion (Necromancy, Elven Druid, Resilient Monkee, Pyramid of Schemers), ohne Potion geht sie nicht; Abbruch der Potionwahl kostet nichts', 'nicolasZusatz', [["Necromancy", 0, 0, 0, 0], ["Necromancy", 1, 1, 1, 0], ["Necromancy", 2, 1, 1, 1], ["Druid", 0, 0, 0, 0], ["Druid", 1, 1, 1, 0], ["Druid", 2, 1, 1, 1], ["Monkee", 0, 0, 0, 0], ["Monkee", 1, 1, 1, 0], ["Monkee", 2, 1, 1, 1], ["Pyramid", 0, 0, 0, 0], ["Pyramid", 1, 1, 1, 0], ["Pyramid", 2, 1, 1, 1], ["", [], 3], ["Bird", ["Healing Potion"]]]);
gleich('Kettenfrage: wer auf eine Reaktion antwortet, liest in der Frage auch deren Namen', 'kettenFrage', ["Icebolt was activated. Activate The Master's Plan?", "Icebolt was activated. The Master's Plan was activated in response. Activate Cute Camera?"]);
