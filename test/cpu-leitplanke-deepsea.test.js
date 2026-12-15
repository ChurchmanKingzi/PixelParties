'use strict';
// Spielgestalter 14.12.2026 (Deepsea Terror):
//  1. Wird die Action „beschwöre Sandy Blob", dann VOR den Tauschen (jeder Tausch löst einen On-Summon-Effekt aus).
//  2. Siphem früh nur mit Kill, sonst erst nach allen Tauschen (so viele Counter wie möglich).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-deepsea');

// Held 0 Siphem, Held 1 Teppes (optional mit Summoning Magic Lv 1), Held 2 Barker. Deepsea Pirate (Lv 1) alt auf h0s0.
function neu({ hand = ['Sandy Blob', 'Deepsea Witch'], sm = false, counter = 0, phase = 2 } = {}) {
  const leer = () => [[], [], []];
  const hs = () => ['Siphem, the Deepsea Demon', 'Teppes, the Deepsea Vampire', 'Barker, the Monster Tamer']
    .map(name => ({ name, hp: 300, maxHp: 300, atk: 0, baseAtk: 0, statuses: {}, buffs: {} }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: phase, log: [], players: [
    { username: 'CPU', socketId: null, hand: [...hand], heroes: hs(),
      abilityZones: [leer(), sm ? [['Summoning Magic'], [], []] : leer(), leer()],
      supportZones: [[['Deepsea Pirate'], [], []], leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Coffee'], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs(), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {};
  if (sm) e._trackCard('Summoning Magic', 0, 'ability', 1, 0);
  e._trackCard('Deepsea Pirate', 0, 'support', 0, 0).turnPlayed = 2;
  if (counter) gs.players[0].heroes[0].deepseaCounters = counter;
  return e;
}
const tausch = { art: 'karte', cardName: 'Deepsea Witch', cardType: 'Creature', heroIdx: 0, zusatz: true, zoneSlot: 0 };
const siphem = { art: 'heldEffekt', cardName: 'Siphem, the Deepsea Demon', heroIdx: 0 };

test('Sandy Blob beschwörbar → in Main Phase 1 nicht tauschen, erst in Main Phase 2', () => {
  const e = neu();
  assert.equal(LP.istTauscher('Deepsea Witch'), true);
  assert.equal(LP.tauschMoeglich(e, 0), true);
  assert.equal(LP.blobBereit(e, 0), true);
  assert.equal(LP.veto(e, 0, tausch), true, 'kein Tausch vor der Action Phase');
  assert.equal(LP.veto(e, 0, { ...tausch, zoneSlot: 1 }), false, 'freier Platz: kein Tausch, nicht betroffen');
  assert.equal(LP.veto(e, 0, { ...tausch, cardName: 'Sandy Blob' }), false);
  // Auch wenn danach noch eine Deepsea für die Action Phase bliebe (Summoning Magic auf Teppes): die Suche wählt die Action.
  assert.equal(LP.veto(neu({ sm: true }), 0, tausch), true);
  // Kein Zwang zum Blob: die Leitplanke gibt ihm keinen Vorrang.
  e.gs.currentPhase = 3;
  assert.equal(LP.vorrang(e, 0, { art: 'karte', cardName: 'Sandy Blob', heroIdx: 2 }), 0);
});

test('Sandy Blob: Tausche sofort, wenn keine Main Phase 2 kommt oder der Blob nicht beschwörbar ist', () => {
  // Flashbang: der Zug endet mit der ersten Action — aufgeschoben fielen die Tausche weg.
  const f = neu();
  f.gs.players[0]._flashbangedDebuff = true;
  assert.equal(LP.main2Kommt(f, 0), false);
  assert.equal(LP.veto(f, 0, tausch), false);
  // Main Phase 2: frei.
  assert.equal(LP.veto(neu({ phase: 4 }), 0, tausch), false);
  // Action schon verbraucht: der Blob käme ohnehin nicht mehr.
  const v = neu();
  v.mainActionSpent = () => true;
  assert.equal(LP.veto(v, 0, tausch), false);
  // Ohne Blob auf der Hand: nichts zu schützen.
  assert.equal(LP.veto(neu({ hand: ['Deepsea Witch'] }), 0, tausch), false);
  // Kein Held könnte den Blob normal beschwören (alle Zonen voll): kein Grund zu warten.
  const z = neu();
  for (let hi = 0; hi < 3; hi++) z.gs.players[0].supportZones[hi] = [['X'], ['X'], ['X']];
  assert.equal(LP.blobBereit(z, 0), false);
});

test('Siphem: ohne Kill erst nach allen Tauschen, mit Kill sofort, im Zugschluss immer', () => {
  const e = neu({ counter: 2 });
  assert.equal(LP.siphemToetet(e, 0, 2), false, '100 Schaden töten keinen 300-HP-Helden');
  assert.equal(LP.veto(e, 0, siphem), true, 'Tausch noch möglich → warten');
  e._cpuZugSchluss = e.gs.turn;
  assert.equal(LP.veto(e, 0, siphem), false, 'Zugschluss: frei');
  e._cpuZugSchluss = null;
  // Kill möglich: angeschlagene Creature des Gegners mit 100 HP.
  const k = e._trackCard('Deepsea Mummy', 1, 'support', 0, 0);
  k.counters.currentHp = 100;
  e.gs.players[1].supportZones[0][0] = ['Deepsea Mummy'];
  assert.equal(LP.siphemToetet(e, 0, 2), true);
  assert.equal(LP.veto(e, 0, siphem), false, 'Kill → sofort');
  // Kein Tausch mehr möglich: frei.
  assert.equal(LP.veto(neu({ counter: 2, hand: ['Sandy Blob'] }), 0, siphem), false);
});
