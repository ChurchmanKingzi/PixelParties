'use strict';
// Abschlussprüfung über den ganzen Kartenpool (24.12.2026): je Fund eine echte Partie (`abschluss.spielweg.js`).
const test = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const path = require('node:path');

let erg;
test.before(() => {
  const aus = execFileSync(process.execPath, [path.join(__dirname, 'abschluss.spielweg.js')], { encoding: 'utf-8', maxBuffer: 1 << 26, timeout: 170000 });
  erg = JSON.parse(aus.split('\n').find(z => z.startsWith('ERGEBNIS ')).slice(9));
});

test('Chosen Sacrifice: ausgespielt nicht mehr „aus der Hand" opferbar', () => {
  assert.deepStrictEqual(erg.chosenSacrifice, { ziele: ['equip-0-0-1'], handInstanzen: 0 });
  assert.deepStrictEqual(erg.chosenSacrificeZwei, { ziele: ['equip-0-0-1', 'hand-0-0'], hand: 0, ablage: ['Chosen Sacrifice'] });
});
