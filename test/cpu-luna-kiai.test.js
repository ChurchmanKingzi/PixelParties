'use strict';
// Spielgestalter 23.12.2026 (Burning Inferno, Luna Pele in der Mitte): Die CPU zeigte Luna Kiai kaum vor, um einen eigenen Helden zu
// verbrennen — das Gate sah nur die Brand-Strafe der Bewertung, nicht den Lohn des Decks. Nachtrag 23.12.: Das Deck gewinnt über
// verbrannte GEGNER, Goff (doppelter Brand mit Gon) und Heat Wave (150 an Verbrannten, auch an eigenen) — beim Heat Wave sollen möglichst
// wenige eigene Ziele brennen. `_brand-cpu.js` liest die Verträge; Kiai verbrennt bevorzugt den Heat-Wave-Wirker.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const { _test } = require('../cards/effects/_cpu');
const KIAI = require('../cards/effects/luna-kiai');

const PELE = 'Luna Pele, the Flame Dancer';
function neu({ helden = ['Alex, Trainer of Heroes', PELE, 'Barker, the Monster Tamer'], hand = ['Luna Kiai'], brennt = [], gegnerBrennt = [], kiaiBrett = false, sm = 0, dm = null, deck = [] } = {}) {
  const leer = () => [[], [], []];
  const hs = (namen, b = brennt) => namen.map((name, i) => ({ name, hp: 400, maxHp: 400, atk: 0, baseAtk: 0, statuses: b.includes(i) ? { burned: { permanent: true } } : {}, buffs: {} }));
  const ab = [leer(), leer(), leer()];
  if (sm) ab[2][0] = Array(sm).fill('Summoning Magic');
  if (dm) ab[dm.held][1] = Array(dm.lv).fill('Destruction Magic');
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, players: [
    { username: 'CPU', socketId: null, hand: [...hand], heroes: hs(helden), abilityZones: ab, supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [...deck], discardPile: [], deletedPile: [], areaZone: [], gold: 10 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs(['Barker, the Monster Tamer', 'Barker, the Monster Tamer', 'Barker, the Monster Tamer'], gegnerBrennt),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], areaZone: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {};
  for (let i = 0; i < sm; i++) e._trackCard('Summoning Magic', 0, 'ability', 2, 0);
  if (dm) for (let i = 0; i < dm.lv; i++) e._trackCard('Destruction Magic', 0, 'ability', dm.held, 1);
  if (kiaiBrett) {
    gs.players[0].supportZones[0][0] = ['Luna Kiai'];
    e.cardInstances.push({ id: 901, name: 'Luna Kiai', zone: 'support', owner: 0, controller: 0, heroIdx: 0, zoneSlot: 0, counters: {} });
  }
  return e;
}
const bonus = (e) => KIAI.cpuMeta.activationScoreBonus(e, 0, _test.CPU_META_HELPERS);
const BC = require('../cards/effects/_brand-cpu');
const HW = require('../cards/effects/heat-wave');

test('Ohne Lohn kein Bonus: kein Pele, nichts auf dem Brett, nichts in der Hand', () => {
  const e = neu({ helden: ['Alex, Trainer of Heroes', 'Barker, the Monster Tamer', 'Barker, the Monster Tamer'] });
  assert.equal(bonus(e), 0);
});

test('Luna Pele mit Ladungen und Kiai auf dem Brett heben den Wert', () => {
  assert.equal(bonus(neu()), 20, 'Pele zieht noch');
  assert.equal(bonus(neu({ kiaiBrett: true })), 40, 'dazu Kiai auf dem Brett');
});

test('„Alle verbrannt" ist nur ein kleiner Zuschlag und zählt nur, wenn Kiai beschworen werden kann', () => {
  assert.equal(bonus(neu({ brennt: [0, 1] })), 20, 'ohne Summoning Magic');
  assert.equal(bonus(neu({ brennt: [0, 1], sm: 1 })), 30, 'mit Summoning Magic: +10');
});

test('Brand-Zähler-Karten in der Hand zählen mit (Heart of the Mountain, Candlestick Squire, Waitress)', () => {
  assert.equal(bonus(neu({ hand: ['Luna Kiai', 'Heart of the Mountain', 'Candlestick Squire', 'Waitress'] })), 20 + 10 + 10 + 8);
});

test('Heat Wave noch im Spiel: eigener Brand kostet — außer am Heat-Wave-Wirker (höchste Destruction Magic)', () => {
  // Heat Wave auf der Hand, kein Wirker bestimmbar: Pele-Zuschlag 20 − 30.
  assert.equal(bonus(neu({ hand: ['Luna Kiai', 'Heat Wave'] })), -10);
  // Nur im Deck: −10.
  assert.equal(bonus(neu({ deck: ['Heat Wave'] })), 10);
  // Pele hat Destruction Magic 3 → sie wirkt Heat Wave, Kiai verbrennt sie: keine Kosten.
  const e = neu({ hand: ['Luna Kiai', 'Heat Wave', 'Heat Wave'], dm: { held: 1, lv: 3 } });
  assert.deepEqual(BC.brandFlaechenWirker(e, 0), [1]);
  assert.equal(bonus(e), 20);
  const wert = (hi) => KIAI.cpuStatusSelfValueInHand('burned', { engine: e, owner: 0, hero: e.gs.players[0].heroes[hi], heroIdx: hi });
  assert.ok(wert(1) > 0 && wert(1) > wert(0) && wert(1) > wert(2), `Wirker zuerst: ${[0, 1, 2].map(wert)}`);
  assert.ok(wert(0) < 0, 'ein anderer eigener Held ist mit zwei Heat Waves auf der Hand kein gutes Brandziel');
});

test('Heat Wave: das erste (alle Gegner unverbrannt) wird gespielt, eines mit verbrannten eigenen Helden und unverbrannten Gegnern nicht', () => {
  const erst = neu({ hand: ['Heat Wave'], dm: { held: 1, lv: 3 } });
  erst.gs.currentPhase = 3;
  assert.equal(HW.cpuPlayVeto(erst, 0, 1, {}), false, 'Aufbau: 3 Gegner neu verbrannt, Pele zieht');
  const schlecht = neu({ hand: ['Heat Wave'], dm: { held: 1, lv: 3 }, brennt: [0, 2] });
  schlecht.gs.currentPhase = 3;
  assert.equal(HW.cpuPlayVeto(schlecht, 0, 1, {}), true, 'eigene Verbrannte nähmen 2 × 150');
  const ernte = neu({ hand: ['Heat Wave'], dm: { held: 1, lv: 3 }, gegnerBrennt: [0, 1, 2] });
  ernte.gs.currentPhase = 3;
  assert.equal(HW.cpuPlayVeto(ernte, 0, 1, {}), false, 'Ernte: 3 × 150 an verbrannten Gegnern');
});

test('Goff mit Gon verdoppelt gegnerischen Brand in Bewertung und Abwägung', () => {
  const e = neu();
  e.cardInstances.push({ id: 902, name: 'Goff, the Burnbringer', zone: 'support', owner: 0, controller: 0, heroIdx: 2, zoneSlot: 0, counters: {} });
  assert.equal(BC.gegnerBrandFaktor(e, 0), 1, 'ohne Gon');
  e.cardInstances.find(i => i.id === 902).counters.attachedHero = 'Gon, the Frostbringer';
  assert.equal(BC.gegnerBrandFaktor(e, 0), 2, 'mit Gon');
  assert.equal(BC.gegnerBrandFaktor(e, 1), 1, 'nur für den Kontrolleur');
});

test('Bewertung: eigener Brand ist mit Kiai auf dem Brett neutral', () => {
  assert.equal(_test.eigenerBrandNeutral(neu({ kiaiBrett: true }), 0), true);
  assert.equal(_test.eigenerBrandNeutral(neu(), 0), false);
  assert.equal(_test.eigenerBrandNeutral(neu({ kiaiBrett: true }), 1), false, 'nur für den Kontrolleur');
});
