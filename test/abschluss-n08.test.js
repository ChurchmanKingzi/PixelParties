'use strict';
// „Trials and Tribulations": Funde der Abschlussprüfung (23.12.2026), gespielt als kleine Partien (`abschluss-n08.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'abschluss-n08.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});
gleich('Lehnt jemand den ausgelösten „you may"-Effekt einer Creature oder eines Heroes ab (Ferocious Jaguar Warrior, Loyal Terrier, Maya), bleibt der laufende Spell gespielt: keine Rückgabe, keine freie Action', 'schussAbgelehnt', [[true, "Temple of Sacrifice", false, false, true, 3, 400], [true, "Metamorphosis of Serket", false, true, false, 4, 400], [true, "Fireball", false, true, false, 4, 400], [true, "Begin the Race!", false, true, false, 2, ["Bird", "Eager Oarsman", ""], 350], [false, "Temple of Sacrifice", false, false, true, 3, 350], [false, "Metamorphosis of Serket", false, true, false, 4, 300], [false, "Fireball", false, true, false, 4, 350], [false, "Begin the Race!", false, true, false, 2, ["Bird", "Eager Oarsman", ""], 450], ["Icebolt", true, 3], ["Fireball", true, 3]]);
gleich('Slippery Skates und Declare the Winner: ein negiertes Verschieben ist verbraucht (Skates für diesen Zug, bei Declare the Winner für diese Creature)', 'verschiebenNegiert', [[true, 1, "Bird"], [false, 1, "Bird"], [false, 1, "Bird"], [2, ["Whale Race Boat"]]]);
gleich('Slippery Skates an einem übernommenen Hero: Verursacher ist, wer sie nutzt — eine eigene Creature mit Golden Wings lässt sich verschieben', 'skatesUebernommen', [[false, [["Slippery Skates"], ["Bird"], []]], [true, [["Slippery Skates"], ["Bird"], []]]]);
gleich('Non-Fungible Monkee zahlt, wenn die Monkee wirklich weg ist: eine sterbende Cheeky Monkee schießt nicht mehr, Resilient Monkee kommt auch nach Zerstörung und Opfer aus der Ablage zurück', 'monkeeWeg', [["Cheeky Monkee", "schaden", 0, 0, "", 14], ["Cheeky Monkee", "zerstört", 0, 0, "", 18], ["Cheeky Monkee", "opfer", 0, 0, "", 18], ["Resilient Monkee", "schaden", 0, 1, "Resilient Monkee", 14], ["Resilient Monkee", "zerstört", 0, 1, "Resilient Monkee", 18], ["Resilient Monkee", "opfer", 0, 1, "Resilient Monkee", 18], ["Nimble Monkee", "schaden", 0, 0, "", 14], ["Nimble Monkee", "zerstört", 0, 0, "", 18], ["Nimble Monkee", "opfer", 0, 0, "", 18], ["Flame Avalanche", 0, 34]]);
gleich('Golden Bananas kostet, bevor es Gold gibt: der Preis lässt sich nicht mit den Gewinnen ausgeben, Logan verliert bei 0 Gold seine Counter, Criminal Monkee fragt auf die 4 Gold des Preises', 'bananenPreis', [[4, 0, 3, 3, ["Cheeky Monkee", "Nimble Monkee", "Resilient Monkee"]], [8, 0, 3, 4, ["Criminal Monkee", "Cheeky Monkee", "Nimble Monkee", "Resilient Monkee"]], [4, 12, 0], [5, 13, 10], ["Tool Freezer", 10, true]]);
gleich('Ushabti: die eingelagerte Creature leuchtet nur in den Phasen, in denen sie sich auch beschwören lässt', 'ushabtiPhase', [[2, 1], [3, 0], [4, 1]]);
gleich('Fragen mit Antwortliste tragen ihren Text dort, wo der Client ihn anzeigt (zwei Doom Clocks, Doom Prophecy, Gravedigger)', 'frageText', [["Place a counter onto which Doom Clock?"], ["Remove 1 counter from which Doom Clock?"], ["Into which Area Zone? (Decay Magic 3)"]]);
