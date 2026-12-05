'use strict';
// CPU-Leitplanke Elven Leader: erst nach allen Beschwörungen, vor dem Opfern — Engine-Attrappe.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const Leitplanken = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-elven-leader');

const LEADER = 'Elven Leader';
const held = (name) => ({ name, hp: 300, maxHp: 300, statuses: {} });
let naechsteId = 1;

function attrappe({ hand = [], deck = [LEADER, 'Elven Archer'], phase = 2, freieZonen = true } = {}) {
  const players = [
    { username: 'CPU', heroes: [held('Barker, the Monster Tamer'), held('Maya, the Nature Fairy'), held('Tharx, the Never-Losing General')],
      hand: [...hand], mainDeck: [...deck], discardPile: [], supportZones: [[[], [], []], [[], [], []], [[], [], []]], _creaturesSummonedThisTurn: 0 },
    { username: 'Gegner', heroes: [held('Gegner A')], hand: [], mainDeck: ['Leadership'], discardPile: [], supportZones: [[[], [], []]] },
  ];
  return {
    gs: { turn: 5, activePlayer: 0, currentPhase: phase, players, hoptUsed: {} },
    cardInstances: [],
    _getCardDB: () => getCardDB(),
    heroMeetsLevelReq: () => true,
    isCreatureSummonable: (name) => name !== 'Elven Rider',
    beschwoerZonenFuer: () => (freieZonen ? [{ slotIdx: 2 }] : []),
    creatureEffectStillAvailable: (inst) => !inst._benutzt,
  };
}
function kreatur(engine, name, heroIdx = 0, zoneSlot = 0, extra = {}) {
  const inst = { id: naechsteId++, name, zone: 'support', owner: 0, controller: 0, heroIdx, zoneSlot, turnPlayed: 1, counters: {}, ...extra };
  engine.cardInstances.push(inst);
  return inst;
}
const leaderEffekt = (inst) => ({ art: 'kreaturEffekt', cardName: LEADER, heroIdx: inst.heroIdx, inst });

test('Gilt für jedes Deck mit Elven Leader', () => {
  assert.ok(Leitplanken.aktive(attrappe(), 0).some(l => l.name === 'elven-leader'));
  assert.ok(!Leitplanken.aktive(attrappe({ deck: ['Elven Archer'] }), 0).some(l => l.name === 'elven-leader'));
  const brett = attrappe({ deck: ['Elven Archer'] });
  kreatur(brett, LEADER);
  assert.ok(Leitplanken.aktive(brett, 0).some(l => l.name === 'elven-leader'), 'auch wenn alle Leader schon liegen');
});

test('Main Phase 1: Leader wartet, solange eine Kreatur der Hand in der Action Phase kommen kann', () => {
  const e = attrappe({ hand: ['Elven Forager'] });
  const l = kreatur(e, LEADER);
  assert.ok(Leitplanken.veto(e, 0, leaderEffekt(l)));
  e.gs.currentPhase = 4;   // Main Phase 2: die Action Phase ist vorbei
  assert.ok(!Leitplanken.veto(e, 0, leaderEffekt(l)));
  assert.ok(Leitplanken.vorrang(e, 0, leaderEffekt(l)) > 0, 'dann aber sicher');
  const voll = attrappe({ hand: ['Elven Forager'], freieZonen: false });
  const l2 = kreatur(voll, LEADER);
  assert.ok(!Leitplanken.veto(voll, 0, leaderEffekt(l2)), 'keine freie Zone → nichts abzuwarten');
});

test('Zusatz-Beschwörungen (Aggressive Town Guard, Elven Druid) kommen vor dem Leader', () => {
  const e = attrappe({ hand: ['Aggressive Town Guard'], phase: 4 });
  const l = kreatur(e, LEADER);
  assert.deepEqual(LP.offeneZusatzKarten(e, 0), ['Aggressive Town Guard']);
  assert.ok(Leitplanken.veto(e, 0, leaderEffekt(l)));
  assert.ok(Leitplanken.vorrang(e, 0, { art: 'karte', cardName: 'Aggressive Town Guard', heroIdx: 0 }) > 0);
  e.gs.players[0]._creaturesSummonedThisTurn = 1;   // nicht mehr die erste Kreatur des Zuges
  assert.ok(!Leitplanken.veto(e, 0, leaderEffekt(l)));

  const d = attrappe({ phase: 4, deck: [LEADER, 'Elven Archer'] });
  const l3 = kreatur(d, LEADER);
  const druide = kreatur(d, 'Elven Druid', 1, 0);
  assert.ok(Leitplanken.veto(d, 0, leaderEffekt(l3)));
  assert.ok(Leitplanken.vorrang(d, 0, { art: 'kreaturEffekt', cardName: 'Elven Druid', heroIdx: 1, inst: druide }) > 0);
  druide._benutzt = true;
  assert.ok(!Leitplanken.veto(d, 0, leaderEffekt(l3)));
});

test('Opfern wartet, solange ein eigener Leader in der Main Phase feuern kann', () => {
  assert.ok(LP.opfert(attrappe(), 'Occultism'));
  assert.ok(LP.opfert(attrappe(), 'Blue-Ice Dragon'));
  assert.ok(!LP.opfert(attrappe(), 'Sacred Cattle'), 'nur „when sacrificed"');
  assert.ok(!LP.opfert(attrappe(), 'Chosen Sacrifice'), 'nur „when you would sacrifice"');
  const e = attrappe({ phase: 4 });
  const l = kreatur(e, LEADER);
  assert.ok(Leitplanken.veto(e, 0, { art: 'faehigkeit', cardName: 'Occultism', heroIdx: 0 }));
  l._benutzt = true;
  assert.ok(!Leitplanken.veto(e, 0, { art: 'faehigkeit', cardName: 'Occultism', heroIdx: 0 }));
  const frisch = attrappe({ phase: 4 });
  kreatur(frisch, LEADER, 0, 0, { turnPlayed: 5 });   // Beschwörungskrankheit: kann nicht feuern
  assert.ok(!Leitplanken.veto(frisch, 0, { art: 'faehigkeit', cardName: 'Occultism', heroIdx: 0 }));
  const action = attrappe({ phase: 3 });
  kreatur(action, LEADER);
  assert.ok(!Leitplanken.veto(action, 0, { art: 'karte', cardName: 'Blue-Ice Dragon', heroIdx: 0 }), 'Action Phase: Aktion nicht verschenken');
});

test('Maya gibt die +50 HP einem eigenen Elven Leader, bis er 150 hat', () => {
  const e = attrappe({ phase: 3 });
  const archer = kreatur(e, 'Elven Archer', 0, 0, { counters: { currentHp: 50 } });
  const klein = kreatur(e, LEADER, 0, 1, { counters: { currentHp: 50 } });
  const mittel = kreatur(e, LEADER, 1, 0, { counters: { currentHp: 100 } });
  const ziele = [
    { id: 'h0', type: 'hero', owner: 0, heroIdx: 0, cardName: 'Barker, the Monster Tamer' },
    ...[archer, klein, mittel].map(c => ({ id: 'c' + c.id, type: 'equip', owner: 0, heroIdx: c.heroIdx, slotIdx: c.zoneSlot, cardName: c.name, cardInstance: c })),
  ];
  const maya = { title: 'Maya, the Nature Fairy', cancellable: true };
  assert.deepEqual(Leitplanken.ziel(e, 0, { validTargets: ziele, config: maya }), ['c' + mittel.id], 'erst einen Leader fertig machen');
  mittel.counters.currentHp = 150;
  assert.deepEqual(Leitplanken.ziel(e, 0, { validTargets: ziele, config: maya }), ['c' + klein.id]);
  klein.counters.currentHp = 200;
  assert.equal(Leitplanken.ziel(e, 0, { validTargets: ziele, config: maya }), undefined, 'alle Leader haben 150 → frei');
  klein.counters.currentHp = 50;
  assert.equal(Leitplanken.ziel(e, 0, { validTargets: ziele, config: { title: 'Bottled Lightning' } }), undefined, 'nur Mayas Wahl');
});
