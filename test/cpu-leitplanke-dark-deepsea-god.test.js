'use strict';
// Spielgestalter 14.12.2026 (Deepsea Terror): „DDG ist die größte Win Condition des Decks, die muss sauber funktionieren!"
// Die CPU tauschte in Main Phase 1 genau die Creatures weg, die Dark Deepsea God als Tribut braucht (2+ Creatures, Levelsumme ≥ 4,
// nicht in diesem Zug beschworen), und konnte ihn in der Action Phase dann nicht mehr beschwören.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-dark-deepsea-god');

// Witch (Lv 2) auf h0s0, Werewolf (Lv 2) auf h1s0, Pirate (Lv 1) auf h2s0 — alle aus Vorrunden.
function neu({ phase = 2, mitPirat = true } = {}) {
  const leer = () => [[], [], []];
  const hs = () => ['Teppes, the Deepsea Vampire', 'Siphem, the Deepsea Demon', 'Barker, the Monster Tamer']
    .map(name => ({ name, hp: 300, maxHp: 300, atk: 0, baseAtk: 0, statuses: {}, buffs: {} }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: phase, log: [], players: [
    { username: 'CPU', socketId: null, hand: ['Dark Deepsea God', 'Deepsea Mummy'], heroes: hs(), abilityZones: [leer(), leer(), leer()],
      supportZones: [[['Deepsea Witch'], [], []], [['Deepsea Werewolf'], [], []], [mitPirat ? ['Deepsea Pirate'] : [], [], []]],
      surpriseZones: [[], [], []], mainDeck: ['Coffee'], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs(), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {};
  const leg = (name, hi) => { const i = e._trackCard(name, 0, 'support', hi, 0); i.turnPlayed = 2; return i; };
  leg('Deepsea Witch', 0); leg('Deepsea Werewolf', 1);
  if (mitPirat) leg('Deepsea Pirate', 2);
  return e;
}
const tausch = (heroIdx, zoneSlot = 0) => ({ art: 'karte', cardName: 'Deepsea Mummy', cardType: 'Creature', heroIdx, zusatz: true, zoneSlot });

test('kein Tausch in Main Phase 1, der DDG die Tribute nimmt', () => {
  const e = neu();
  assert.equal(e.isCreatureSummonable('Dark Deepsea God', 0), true, 'Ausgangslage: DDG beschwörbar');
  assert.equal(LP.veto(e, 0, tausch(0)), true, 'Witch weg → Werewolf + Pirate = Lv 3, zu wenig');
  assert.equal(LP.veto(e, 0, tausch(1)), true, 'Werewolf weg → Witch + Pirate = Lv 3, zu wenig');
  assert.equal(LP.veto(e, 0, tausch(2)), false, 'Pirate weg → Witch + Werewolf = Lv 4, reicht');
  assert.equal(e.isCreatureSummonable('Dark Deepsea God', 0), true, 'die Prüfung hat den Zustand nicht verändert');
});

test('frei bleiben: leerer Platz, Main Phase 2, verbrauchte Aktion, DDG schon unmöglich', () => {
  assert.equal(LP.veto(neu(), 0, tausch(0, 1)), false, 'leerer Platz: kein Tausch');
  assert.equal(LP.veto(neu({ phase: 4 }), 0, tausch(0)), false, 'Main Phase 2: DDG kommt in diesem Zug nicht mehr');
  const e = neu();
  e.gs.players[0].heroesActedThisTurn = [0];
  assert.equal(LP.veto(e, 0, tausch(0)), false, 'Aktion schon verbraucht');
  const ohne = neu({ mitPirat: false });
  ohne.cardInstances.find(c => c.name === 'Deepsea Werewolf').turnPlayed = 5;
  assert.equal(ohne.isCreatureSummonable('Dark Deepsea God', 0), false);
  assert.equal(LP.veto(ohne, 0, tausch(0)), false, 'DDG ohnehin nicht beschwörbar: nichts zu schützen');
});

test('DDG selbst und Nicht-Creatures sind nie betroffen', () => {
  const e = neu();
  assert.equal(LP.veto(e, 0, { ...tausch(0), cardName: 'Dark Deepsea God' }), false);
  assert.equal(LP.veto(e, 0, { art: 'karte', cardName: 'Fireball', cardType: 'Spell', heroIdx: 0, zusatz: true }), false);
  assert.equal(LP.gilt(e, 0), true);
  assert.equal(LP.gilt(e, 1), false);
});
