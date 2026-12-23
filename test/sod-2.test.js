'use strict';
// PP SOD: Entscheidungen des Spielgestalters (23.12.2026), gespielt als kleine Partien (`sod-2.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'sod-2.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("Null, the Mage Slayer: „2 turns\" sind zwei Züge des Kontrolleurs (Gegner: bis Ende seines übernächsten Zuges, eigenes Ziel: bis Ende des eigenen nächsten Zuges)", 'nullDauer', [[5, 6, 7, 8], [5, 6, 7, 8], [5, 6, 7], [5, 6, 7]]);
gleich("Golden Apple: der übernommene Hero steigt nicht mit eigenen Karten auf, sein Besitzer danach schon", 'apfelAufstieg', [[true, 0, true], false, "Layn, Defender of Deri", true, "Layn, Master of Deri's Relic"]);
gleich("Layn, Defender of Deri: zwei Layns geben neuen Creatures zusammen +200 HP", 'zweiLayns', [220, 320]);
gleich("Spearman darf auf einen Creature-Effekt aus Great Offensive reagieren", 'spearman', [[1, 100, 400], [1, 150, 350]]);
gleich("Archer: Magic Topaz bezahlt die Zusatzaktion nicht, ein echter Arrow schon", 'topaz', [[false, []], [true, ["Racket Arrow"]]]);
gleich("Defending the Gate schützt Support Zones kontrollierter Heroes, nicht die eigene Creature unter einem Hero des Gegners", 'torZonen', [["normal", 1, 120], ["verloren", 0, 70], ["uebernommen", 1, 120]]);
gleich("Siege sperrt Karten aus dem Gelöscht-Stapel nicht (Liberation, The Second Circle of Hell), aus der Ablage schon", 'siegeGeloescht', [["deleted", true, 2], ["discard", false, 0], ["Circle", true, false]]);
gleich("The White Eye bleibt unter Siege in der Ablage", 'whiteEye', [[true, false], [false, true]]);
