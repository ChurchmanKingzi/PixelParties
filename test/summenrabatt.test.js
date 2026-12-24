'use strict';
// Rabatte auf Artifacts mit veränderlichen Kosten gehen einmal vom Gesamtpreis ab (`summenrabatt.spielweg.js`, eigener Prozess).
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const lauf = spawnSync(process.execPath, [path.join(__dirname, 'summenrabatt.spielweg.js')], { encoding: 'utf-8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (lauf.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice(9)) : null;
const gleich = (name, k, soll) => test(name, () => assert.deepEqual(E[k], soll));

test('der Hilfsprozess liefert ein Ergebnis ohne Fehler', () => {
  assert.ok(E, `kein Ergebnis: ${(lauf.stderr || '').slice(-2000)}`);
  for (const [k, v] of Object.entries(E)) assert.ok(!v?.fehler, `${k}: ${v?.fehler}`);
});

gleich("Book of Doom: Rabatt einmal auf die Summe (Zielzahl, Anzeige, Zahlung, Goldsperre)", 'book', {"normal": [true, 16, 4, 4, [4, 0], 3], "pm": [true, 4, 4, 6, [4, 20], 3], "pmVier": [true, 12, 8, 8, [4, 20], 6], "shu": [true, 9, 7, 4, [4, 10], 3], "rost": [true, 8, 4, 3, [8, 20], 3], "sperre": [true, 4, 4, 5, [4, 20], 3]});
gleich("Beer: Rabatt einmal auf die Summe", 'beer', {"normal": [true, 16, 4, 4, 0], "pm": [true, 4, 4, 6, 0], "shu": [true, 8, 4, 4, 0], "frei": [true, 4, 4, 99, 0]});
gleich("Cool Presents: Rabatt einmal auf die Summe", 'presents', {"normal": [true, 16, 0, 4, 4], "pm": [true, 7, 7, 6, 4], "pmViele": [true, 7, 3, 6, 6]});
gleich("Staff of Illusions: Rabatt einmal auf den Stufenpreis, samt Kents Kredit", 'staff', {"normal": [true, 34, 4, "(cost: 10 × its level)", true], "pm": [true, 14, 4, "(cost: 10 × its level − 20)", true], "pmArm": [false, 9, 9, null, false], "kent": [true, 9, -1, "(cost: 10 × its level − 20)", true]});
gleich("Cool Repair: Rabatt auf den halben Preis", 'repair', {"normal": [true, 25, true], "shu": [true, 22, true], "pm": [true, 5, true]});
