'use strict';
// PP SOD: schwere Fehler (23.12.2026), gespielt als kleine Partien (`sod-1.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'sod-1.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("???, the Shapeshifter: ein Aufstieg in geliehener Gestalt bleibt bestehen, die angelegte Karte geht trotzdem ab, ein Abstieg führt zu ??? zurück", 'aufstieg', [
  [["Layn, Master of Deri's Relic", 800, 800], ["Layn, Defender of Deri", "Earth-Shattering Hammer, Relic of Deri"]],
  [7, ["Layn, Master of Deri's Relic", 800, 800], ["Earth-Shattering Hammer, Relic of Deri"], true, []],
  [true, "???, the Shapeshifter"],
  [["Layn, Master of Deri's Relic", 800, 800], ["Layn, Defender of Deri", "Earth-Shattering Hammer, Relic of Deri"]],
  [6, ["Layn, Master of Deri's Relic", 800, 800], ["Earth-Shattering Hammer, Relic of Deri"], true, []],
  [true, "???, the Shapeshifter"],
]);
gleich("???, the Shapeshifter: ohne Aufstieg endet die Gestalt am Ende der Gegnerrunde", 'ohneAufstieg', ["Layn, Defender of Deri", "???, the Shapeshifter", [], true]);
gleich("Jean: zwei Kopien derselben Karte sind wählbar, die Pflichtwahl ist immer erfüllbar", 'jean', [
  [["Bluff", "Bluff"], 2, ["Bird", "Bluff", "Bluff"], ["Bluff"]],
  [["Bluff", "Duel", "Duel"], 2, ["Bird", "Duel", "Duel"], ["Bluff", "Duel"]],
  [["Bluff"], 1, ["Bird", "Bluff"], []],
]);
gleich("Raise the Minions!: gleichnamige Skeletons sind mehrfach wählbar", 'minions', [[3], ["Skeleton Archer", "Skeleton Archer"], 2]);
gleich("Sparkfly Queen: Pflichtwahl aus einem Deck mit nur einem Creature-Namen ist erfüllbar", 'queen', [[[2, 2]], 2]);
