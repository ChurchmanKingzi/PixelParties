'use strict';
// Clash of Heroes: Nachträge zu Tail Slap, Beer, Mizune und Dajan (`coh-5.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'coh-5.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("Tail Slap mit Andras: der Gegner darf vor jedem der beiden Treffer Creatures besiegen", 'tailSlap', [[150, 100, 2], [150, 150, 2], [200, 200, 2], [100, 100, 1]]);
gleich("Tail Slap gegen alle Ziele (eine Attack): der Gegner wird einmal gefragt, der Schaden ist für alle gleich", 'tailSlapAlle', [[100, 100, 100], "Bird", true, 1]);
gleich("Beer lässt sich mit 0 Zielen gratis ablegen", 'beer', [[false, true, 0, false, true], [false, true, 0, false, true]]);
gleich("Mizune räumt unter einer Ziehsperre eine Zone, ohne zu ziehen", 'mizune', [1, true, 0, 0, ["Booby Trap"]]);
gleich("Dajan spielt Book of Doom für den fertigen Preis minus 10", 'dajanBook', [[true, 0, [50, 50, 0], ["Book of Doom"]], [true, 2, [50, 50, 50], ["Book of Doom"]], [true, 10, [50, 50, 50], ["Book of Doom"]]]);
gleich("Dajan: ohne Gold reichen die 10 für zwei Ziele von Book of Doom", 'dajanBookArm', [true, 0, 2]);
gleich("Dajan spielt Beer mit 0 bis 3 Zielen, auch ohne heilbares Ziel", 'dajanBeer', [[true, 0, 0, ["Beer"]], [true, 0, 1, ["Beer"]], [true, 2, 3, ["Beer"]], [true, 0, 0, ["Beer"]]]);
gleich("Dajan spielt Dark Gear, Capture Net, Staff of Illusions, Cool Repair und Cool Presents für den fertigen Preis minus 10", 'dajanStufen', {"darkGear": [true, 5, "", true], "captureNet": [true, 2, ""], "staff": [true, 20, true], "coolRepair": [true, 15, true], "coolPresents": [true, 6, 4]});
