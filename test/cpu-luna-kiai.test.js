'use strict';
// Spielgestalter 23.12.2026 (Burning Inferno, Luna Pele in der Mitte): Die CPU zeigte Luna Kiai kaum vor, um einen eigenen Helden zu
// verbrennen — das Gate sah nur die Brand-Strafe der Bewertung, nicht den Lohn des Decks. `cpuMeta.activationScoreBonus` bepreist die
// Lage (Pele-Ladungen, Kiai auf dem Brett, „alle verbrannt" → Gratis-Beschwörung, Brand-Zähler-Karten), `brandTickNeutral` nimmt die
// Strafe weg, solange Kiai auf dem Brett liegt.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const { _test } = require('../cards/effects/_cpu');
const KIAI = require('../cards/effects/luna-kiai');

const PELE = 'Luna Pele, the Flame Dancer';
function neu({ helden = ['Alex, Trainer of Heroes', PELE, 'Barker, the Monster Tamer'], hand = ['Luna Kiai'], brennt = [], kiaiBrett = false, sm = 0 } = {}) {
  const leer = () => [[], [], []];
  const hs = (namen) => namen.map((name, i) => ({ name, hp: 400, maxHp: 400, atk: 0, baseAtk: 0, statuses: brennt.includes(i) ? { burned: { permanent: true } } : {}, buffs: {} }));
  const ab = [leer(), leer(), leer()];
  if (sm) ab[2][0] = Array(sm).fill('Summoning Magic');
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, players: [
    { username: 'CPU', socketId: null, hand: [...hand], heroes: hs(helden), abilityZones: ab, supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Heat Wave'], discardPile: [], deletedPile: [], areaZone: [], gold: 10 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs(['Barker, the Monster Tamer', 'Barker, the Monster Tamer', 'Barker, the Monster Tamer']).map(h => ({ ...h, statuses: {} })),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], areaZone: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {};
  for (let i = 0; i < sm; i++) e._trackCard('Summoning Magic', 0, 'ability', 2, 0);
  if (kiaiBrett) {
    gs.players[0].supportZones[0][0] = ['Luna Kiai'];
    e.cardInstances.push({ id: 901, name: 'Luna Kiai', zone: 'support', owner: 0, controller: 0, heroIdx: 0, zoneSlot: 0, counters: {} });
  }
  return e;
}
const bonus = (e) => KIAI.cpuMeta.activationScoreBonus(e, 0, _test.CPU_META_HELPERS);

test('Ohne Lohn kein Bonus: kein Pele, nichts auf dem Brett, nichts in der Hand', () => {
  const e = neu({ helden: ['Alex, Trainer of Heroes', 'Barker, the Monster Tamer', 'Barker, the Monster Tamer'] });
  assert.equal(bonus(e), 0);
});

test('Luna Pele mit Ladungen und Kiai auf dem Brett heben den Wert', () => {
  assert.equal(bonus(neu()), 20, 'Pele zieht noch');
  assert.equal(bonus(neu({ kiaiBrett: true })), 40, 'dazu Kiai auf dem Brett');
});

test('Der Brand, der „alle verbrannt" vollendet, zählt nur, wenn Kiai dann beschworen werden kann', () => {
  assert.equal(bonus(neu({ brennt: [0, 1] })), 20, 'ohne Summoning Magic: keine Gratis-Beschwörung');
  assert.equal(bonus(neu({ brennt: [0, 1], sm: 1 })), 60, 'mit Summoning Magic: +40');
});

test('Brand-Zähler-Karten in der Hand zählen mit (Heart of the Mountain, Candlestick Squire, Waitress)', () => {
  assert.equal(bonus(neu({ hand: ['Luna Kiai', 'Heart of the Mountain', 'Candlestick Squire', 'Waitress'] })), 20 + 10 + 10 + 8);
});

test('Bewertung: eigener Brand ist mit Kiai auf dem Brett neutral', () => {
  assert.equal(_test.eigenerBrandNeutral(neu({ kiaiBrett: true }), 0), true);
  assert.equal(_test.eigenerBrandNeutral(neu(), 0), false);
  assert.equal(_test.eigenerBrandNeutral(neu({ kiaiBrett: true }), 1), false, 'nur für den Kontrolleur');
});
