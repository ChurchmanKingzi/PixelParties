'use strict';
// Deck-gebundene CPU-Profile für Campaign-Decks (`deck: "campaign:<slug>"`): sie gelten nur für genau dieses Deck,
// nie über das Helden-Trio — und verdrängen das Profil eines Sample-Decks mit denselben Helden nicht.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-profile-campaign-'));
const HELDEN = ['Held A', 'Held B', 'Held C'];
const schreibe = (datei, deck) => fs.writeFileSync(path.join(dir, datei),
  JSON.stringify({ deck, heroes: HELDEN, games: 100, cardValues: {} }), { encoding: 'utf-8' });
schreibe('sample-deck.json', 'Sample Deck');
schreibe('campaign-academy-test.json', 'campaign:academy_test');

process.env.PP_PROFILE_DIR = dir;
delete process.env.PP_DISABLE_PROFILES;
const DP = require('../cards/effects/_deck-profile');

const engine = (deckName) => ({
  gs: { turn: 1, players: [{ heroes: HELDEN.map(name => ({ name })) }, { heroes: HELDEN.map(name => ({ name })) }] },
  _profileDeckBySide: deckName ? [undefined, deckName] : undefined,
});

test('Campaign-Deck mit eigenem Profil bekommt genau dieses', () => {
  assert.equal(DP.profileFor(engine('campaign:academy_test'), 1)?.deck, 'campaign:academy_test');
});

test('Gleiche Helden ohne eigenes Profil: weiter das Profil des Helden-Trios', () => {
  assert.equal(DP.profileFor(engine(null), 1)?.deck, 'Sample Deck');
  assert.equal(DP.profileFor(engine('campaign:academy_anderes'), 1)?.deck, 'Sample Deck');
  assert.equal(DP.profileForHeroes(HELDEN)?.deck, 'Sample Deck');
});

test.after(() => fs.rmSync(dir, { recursive: true, force: true }));
