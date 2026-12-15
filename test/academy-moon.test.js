'use strict';
// Mondkalender der Pixel Academy (academy/src/moon.js): Vollmond Tag 62, Umlauf 29,5 Tage, Phase für jeden Tag.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = { STORY: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(require('../academy/tools/lib').find(path.join(__dirname, '..', 'academy', 'src'), 'moon.js'), 'utf8'), ctx);
const M = ctx.STORY.moon;

test('Vollmonde liegen um Tag 3, 33, 62, 92, 121, Neumonde dazwischen', () => {
  const voll = [], neu = [];
  for (let d = 1; d <= 200; d++) { if (M.isFull(d)) voll.push(d); if (M.isNew(d)) neu.push(d); }
  assert.deepEqual(voll, [3, 33, 62, 92, 121, 151, 180]);
  assert.deepEqual(neu, [18, 47, 77, 106, 136, 165, 195]);
  assert.equal(M.phase(62), 'full'); assert.equal(M.phase(47), 'new');
  assert.equal(M.nextFull(34), 62); assert.equal(M.nextNew(62), 77);
});

test('Jeder Tag hat eine Phase in der richtigen Reihenfolge', () => {
  const ORDER = ['new', 'waxing_crescent', 'first_quarter', 'waxing_gibbous', 'full', 'waning_gibbous', 'last_quarter', 'waning_crescent'];
  let prev = ORDER.indexOf(M.phase(1));
  for (let d = 2; d <= 200; d++) {
    const i = ORDER.indexOf(M.phase(d)); assert.ok(i >= 0, 'Tag ' + d);
    assert.ok(i === prev || i === (prev + 1) % 8, 'Tag ' + d + ': ' + ORDER[prev] + ' → ' + ORDER[i]);
    prev = i;
  }
  assert.equal(M.light(62), 1); assert.equal(M.light(47), 0);
  assert.equal(M.waxing(55), true); assert.equal(M.waxing(66), false);
});

test('Die Nacht nach Mitternacht gehört zum Vortag; sichtbar nur nachts und nicht bei Neumond', () => {
  assert.equal(M.today({ day: 63, minutes: 120 }), 'full');
  assert.equal(M.visible({ day: 62, minutes: 22 * 60 }), true);
  assert.equal(M.visible({ day: 62, minutes: 12 * 60 }), false);
  assert.equal(M.visible({ day: 47, minutes: 22 * 60 }), false);
});
