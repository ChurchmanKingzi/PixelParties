'use strict';
// Gewonnene Heldeneffekte (Night, Pseudonia): ein Heldenskript darf seine Wirkung nicht an `hero.name === CARD_NAME` binden — der Erbe trägt einen anderen Namen.
// Wächter: die hier geprüften Skripte nutzen `hatEffekt(hero, CARD_NAME)` (eigener Name ODER gewonnener Effekt). Ausnahmen (Aufstiegs-Bereitschaft und -Bedingungen) sind absichtlich namensgebunden.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { hatEffekt } = require('../cards/effects/_gained-effects-shared');

const DATEIEN = [
  'sas-za-the-snaka-adventurer', 'serket-dread-of-the-desert', 'sparrow-the-bumbling-buffoon', 'logan-the-investment-monkee', 'future-tech-mecha-pilot-heinz',
  'kent-the-indebted-apprentice', 'boris-the-guardian-of-blackport', 'archibald-the-archmage', 'mirjam-the-fallen-cute-angel', 'saint-nicolas', 'santa-klaus',
  'friedhelm-the-misled-avenger', 'pinta-the-singing-ship', 'chaos-diamond-the-cracked-keeper', 'siphem-the-deepsea-demon', 'alex-trainer-of-heroes',
];

test('hatEffekt: eigener Name oder gewonnener Effekt', () => {
  assert.equal(hatEffekt({ name: 'Night, the Herald of Chess', gainedEffectNames: ['Logan, the Investment Monkee'] }, 'Logan, the Investment Monkee'), true);
  assert.equal(hatEffekt({ name: 'Logan, the Investment Monkee' }, 'Logan, the Investment Monkee'), true);
  assert.equal(hatEffekt({ name: 'Night, the Herald of Chess' }, 'Logan, the Investment Monkee'), false);
});

for (const d of DATEIEN) {
  test(`${d}: keine eigene Wirkung hängt am blanken Heldennamen`, () => {
    const q = fs.readFileSync(path.join(__dirname, '..', 'cards', 'effects', `${d}.js`), 'utf8');
    const code = q.split('\n').filter(l => !l.trim().startsWith('//')).join('\n');
    assert.ok(/hatEffekt/.test(code), 'nutzt hatEffekt');
    assert.ok(!/\bh(?:ero)?\??\.name\s*[!=]==\s*CARD_NAME\b/.test(code), 'kein `hero.name ===/!== CARD_NAME` mehr');
    assert.ok(!/\be\.hero\.name\s*[!=]==\s*CARD_NAME\b/.test(code), 'kein `e.hero.name === CARD_NAME` mehr');
    assert.ok(!/heroes\[hi\]\?\.name\s*===\s*CARD_NAME/.test(code));
  });
}
