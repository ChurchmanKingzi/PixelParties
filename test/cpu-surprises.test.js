'use strict';
// Allgemein, ohne Deck-Leitplanke: Die CPU bezahlt „send N Surprises you control to the discard pile" (vorher brach sie immer ab) und legt Surprises zu Heroes, die sie verdeckt auf dem Brett
// benutzen können (Spider Hive senkt die Stufe erst dort).
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const { cpuGenericChoice, pickSurprisePlacement } = require('../cards/effects/_cpu')._test;

function lage({ hive = false } = {}) {
  const e = {
    _cpuPlayerIdx: 0, gs: { turn: 5, activePlayer: 0, currentPhase: 2, hoptUsed: {}, players: [
      { username: 'CPU', gold: 4, hand: [], mainDeck: ['Fireball', 'Fireball'], discardPile: [], surpriseZones: [[], [], []], abilityZones: [[], [], []], supportZones: [0, 1, 2].map(() => [[], [], []]),
        heroes: ['A', 'B', 'C'].map(name => ({ name, hp: 400, maxHp: 400, statuses: {} })) },
      { username: 'Gegner', hand: [], mainDeck: [], discardPile: [], heroes: [] }] },
    cardInstances: [{ id: 1, name: 'Booby Trap', zone: 'surprise', faceDown: true, heroIdx: 0 }, { id: 2, name: 'Tharxian Horse', zone: 'surprise', faceDown: true, heroIdx: 1 }, { id: 3, name: 'Jumper Spider', zone: 'surprise', faceDown: true, heroIdx: 2 }],
    opponentOf: (pi) => 1 - pi,   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(), _canHeroActivateSurprise: (pi, hi, n) => n !== 'Tharxian Horse',
    heroMeetsLevelReq: (pi, hi, cd, o) => hi === 0 || (hive && o?.surpriseAufBrett === true),
  };
  return e;
}
const frage = (surprises, n) => ({ type: 'pickSurprise', title: 'Box Spider', surprises, selectCount: n, minSelect: n, cancellable: true });

test('Opferkosten werden bezahlt, zuerst mit einer Surprise, die ihr Hero nicht benutzen kann', () => {
  const l = [1, 2, 3].map(instId => ({ owner: 0, heroIdx: instId - 1, instId })), e = lage();
  assert.deepEqual(cpuGenericChoice(e, frage(l, 1), 0).selectedSurprises.map(x => x.instId), [2]);
  assert.equal(cpuGenericChoice(e, frage(l, 3), 0).selectedSurprises.length, 3);
  assert.equal(cpuGenericChoice(e, frage(l.slice(0, 2), 3), 0), null, 'zu wenige Surprises: nicht zahlbar');
});

test('Mit Spider Hive kommt eine Surprise auch zu Heroes ohne die Schule', () => {
  const cd = getCardDB()['Booby Trap'], orte = (o) => new Set(Array.from({ length: 60 }, () => pickSurprisePlacement(lage(o), 0, cd).heroIdx));
  assert.deepEqual([...orte({})], [0]);
  assert.equal(orte({ hive: true }).size, 3);
});
