'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { describeChanges, textChanges } = require('../lib/patch-diff');

const karte = { name: 'A', level: 1, cost: 4, hp: 200, atk: 40, subtype: 'Normal', banned: '', spellSchool1: 'Summoning Magic', spellSchool2: '', effect: 'At the start of your turn, deal 10 damage to any target.' };

test('Werte: alter Wert, Pfeil, neuer Wert', () => {
  assert.deepEqual(describeChanges(karte, { ...karte, level: 2, cost: 6, hp: 150, atk: 60 }), ['Level: 1 → 2', 'Cost: 4 → 6', 'HP: 200 → 150', 'ATK: 40 → 60']);
  assert.deepEqual(describeChanges(karte, { ...karte, banned: 'Banned', spellSchool2: 'Support Magic' }), ['Spell school: Summoning Magic → Summoning Magic / Support Magic', 'Ban status: legal → banned']);
  assert.deepEqual(describeChanges(karte, { ...karte, cost: 0, costLabel: '4X' }), ['Cost: 4 → 4X']);
  assert.deepEqual(describeChanges(karte, { ...karte, atk: null }), ['ATK: 40 → —']);
  assert.deepEqual(describeChanges(karte, { ...karte, setID: 'x' }, new Set(['setID'])), []);
});

test('Effekttext: nur die geänderte Stelle — Gestrichenes durchgestrichen, Neues fett, mit Umfeld', () => {
  assert.deepEqual(textChanges(karte.effect, 'At the start of your turn, deal 20 damage to any target.'), ['Effect: … start of your turn, deal ~~10~~ **20** damage to any target.']);
  assert.deepEqual(textChanges('Draw a card.', 'Draw a card. This counts as an additional Action.'), ['Effect: Draw a card. **This counts as an additional Action.**']);
  assert.deepEqual(textChanges('Choose a Hero your opponent controls.', 'Choose an undefeated Hero your opponent controls.'), ['Effect: Choose ~~a~~ **an undefeated** Hero your opponent controls.']);
});

test('Effekttext: zwei weit auseinanderliegende Änderungen ergeben zwei Zeilen', () => {
  const a = 'Deal 10 damage to a target. Then choose one card from your discard pile and add it to your hand. You may do this once per turn.';
  const z = textChanges(a, a.replace('10', '30').replace('once', 'twice'));
  assert.equal(z.length, 2);
  assert.match(z[0], /~~10~~ \*\*30\*\*/);
  assert.match(z[1], /~~once~~ \*\*twice\*\*/);
});

test('Effekttext: weitgehend neu → ganz vorher und nachher; Sternchen und Aufzählungen verfälschen nichts', () => {
  const z = textChanges('Once per turn: Deal damage equal to this Token\'s HP to any target on the board.', 'You may choose a target and deal damage to it, based on the level of the Biomancy that placed it.');
  assert.deepEqual(z.map(x => x.split(':')[0]), ['Effect rewritten', 'Before', 'Now']);
  assert.deepEqual(textChanges('Choose:\n* draw', 'Choose:\n* discard'), ['Effect: Choose: \\* ~~draw~~ **discard**']);
  assert.deepEqual(textChanges('a b', 'a\nb'), ['Effect: only the layout changed']);
});
