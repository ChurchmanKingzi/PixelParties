'use strict';
// 24.12.2026: Die CPU erkannte ein geglücktes Ausspielen nur an der kleineren Hand. Zieht die Karte selbst nach (Heat Wave mit Luna Pele, Ziehzauber),
// galt sie als „nicht gespielt": Der Rollout brach im selben Zug ab, in simulierten Zügen bekam sie −∞.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const ScTracking = require('../cards/effects/_sc-tracking');
const { applyActionCandidate, handStand, handGespielt } = require('../cards/effects/_cpu');

function neu() {
  const leer = () => [[], [], []];
  const spieler = (n) => ({ username: n, socketId: null, hand: ['Heat Wave', 'Coffee'], heroes: [0, 1, 2].map(i => ({ name: 'Held ' + i, hp: 300, maxHp: 300, statuses: {}, buffs: {} })),
    abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Tea', 'Tea', 'Tea'], discardPile: [], deletedPile: [], gold: 0 });
  const e = new GameEngine({ gameState: { turn: 5, activePlayer: 0, currentPhase: 3, log: [], players: [spieler('CPU'), spieler('Gegner')] } }, null, () => {});
  e.sync = () => {};
  e._cpuPlayerIdx = 0;
  e.gs._scTracking = [ScTracking.neu(), ScTracking.neu()];   // legt sonst der Spielstart an
  return e;
}
const kandidat = { cardName: 'Heat Wave', cardType: 'Spell', handIdx: 0, heroIdx: 0 };
const spielen = (zieht) => async (room, pi) => {
  const e = room.engine;
  e.gs.players[pi].hand.splice(0, 1);
  e.notePlayedFromHand(pi);
  for (let i = 0; i < zieht; i++) e.gs.players[pi].hand.push(e.gs.players[pi].mainDeck.pop());
  return true;
};
const lauf = (e, doPlaySpell) => applyActionCandidate(e, { room: { engine: e }, doPlaySpell }, kandidat);

test('Ein Spell, der beim Wirken nachzieht, gilt als gespielt', async () => {
  for (const zieht of [0, 1, 3]) assert.equal(await lauf(neu(), spielen(zieht)), true, `zieht ${zieht}`);
});

test('Ein verpuffter Versuch gilt weiter als nicht gespielt', async () => {
  assert.equal(await lauf(neu(), async () => false), false);
});

test('Der Zähler wandert mit dem Schnappschuss zurück', () => {
  const e = neu(), snap = e.snapshot(), vorher = handStand(e, 0);
  e.notePlayedFromHand(0);
  assert.equal(handGespielt(e, 0, vorher), true);
  e.restore(snap);
  assert.equal(handGespielt(e, 0, vorher), false);
});
