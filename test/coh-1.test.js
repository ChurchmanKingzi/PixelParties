'use strict';
// Clash of Heroes: schwere Fehler (24.12.2026), gespielt als kleine Partien (`coh-1.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'coh-1.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("Timeless King Zi ist unter Knight of Kings [B] nicht aktivierbar", 'zi', [[true, 7], [false, 7]]);
gleich("Nieht: Alliance als Bonus-Attack liegt nur auf dem Brett, die erste Attack in der Ablage", 'niehtAlliance', [{"hand": 0, "ablage": 1, "geloescht": 0, "brett": 0}, {"hand": 0, "ablage": 0, "geloescht": 0, "brett": 1}]);
gleich("Nieht: ebenso mit Divine Gift of Coolness", 'niehtCoolness', [{"hand": 0, "ablage": 1, "geloescht": 0, "brett": 0}, {"hand": 0, "ablage": 0, "geloescht": 0, "brett": 1}]);
gleich("Nieht: Rocket Fist kehrt nach einem Kill auf die Hand zurück, die erste Attack nicht", 'niehtRocket', [{"hand": 0, "ablage": 1, "geloescht": 0, "brett": 0}, {"hand": 1, "ablage": 0, "geloescht": 0, "brett": 0}]);
gleich("Nieht: eine gewöhnliche Bonus-Attack geht in die Ablage", 'niehtNormal', [{"hand": 0, "ablage": 1, "geloescht": 0, "brett": 0}, {"hand": 0, "ablage": 1, "geloescht": 0, "brett": 0}]);
gleich("Inya: Mass Multiplication liegt nur als Fantasy Buddy da", 'inyaMass', [{"hand": 0, "ablage": 0, "geloescht": 0, "brett": 1}, 1]);
gleich("Inya: Chaos Magic ohne Fund liegt nur als Fantasy Buddy da", 'inyaChaos', [{"hand": 0, "ablage": 0, "geloescht": 0, "brett": 1}, 1, 0]);
gleich("Chaos Magic mit Forbidden Zone: jede Karte genau einmal", 'chaosForbidden', [{"hand": 0, "ablage": 1, "geloescht": 0, "brett": 0}, 1, 350]);
gleich("Chaos Magic mit Divine Gift of Balance: jede Karte genau einmal", 'chaosBalance', [{"hand": 0, "ablage": 1, "geloescht": 0, "brett": 0}, 1, 0]);
gleich("Chaos Magic ohne Fund wirft die übrige Hand ab und geht selbst regulär in die Ablage", 'chaosNichts', [{"hand": 0, "ablage": 1, "geloescht": 0, "brett": 0}, 0, 4, 5]);
gleich("Nieht: die laufende erste Attack steht nicht als Bonus-Attack zur Wahl", 'niehtSelbst', [[0, 1, 800], [1, 2, 700]]);
