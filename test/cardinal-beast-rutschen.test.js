'use strict';
// Spielgestalter 27.12.2026: Slippery Skates und Slippery Ice dürfen Cardinal Beasts verschieben — nur so passen vier Beasts einer Beato (drei Support Zones) aufs Brett.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');

const [BAIHU, QING, XUAN, ZHU] = ['Baihu', 'Qinglong', 'Xuanwu', 'Zhuque'].map(n => `Cardinal Beast ${n}`);
const SKATES = 'Slippery Skates', ICE = 'Slippery Ice';

function neu(brett, area = false) {
  const leer = () => [[], [], []];
  const held = (name) => ({ name, hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {}, buffs: {} });
  const seite = (username, namen) => ({ username, socketId: null, hand: [], heroes: namen.map(held), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()],
    surpriseZones: leer(), abilityGivenThisTurn: [false, false, false], mainDeck: [], potionDeck: [], discardPile: [], deletedPile: [], gold: 0 });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, hoptUsed: {}, areaZones: [area ? [ICE] : [], []], players: [
    seite('Ich', ['Elana, the Rocky Rebel', 'Beato, the Eternal Butterfly', 'Willy, the Valiant Leprechaun']),
    seite('Gegner', ['Toras, Master of all Weapons', 'Kit, the Shark Researcher', 'Fiona, the Princess of Blackport'])] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {}; e._delay = async () => {};
  for (const [hi, z, n] of brett) {
    gs.players[0].supportZones[hi][z] = [n];
    const inst = e._trackCard(n, 0, 'support', hi, z);
    if (n.startsWith('Cardinal')) inst.counters._cardinalImmune = true;   // wie nach dem eigenen onPlay
  }
  if (area) e._trackCard(ICE, 0, 'area', -1, -1);
  return e;
}
const inst = (e, n) => e.cardInstances.find(c => c.name === n);
const gesperrt = (e, n, quelle, besitzer, ziel = 0) => e.kreaturVersetzenGesperrt(inst(e, n), 0, ziel, 0, { source: { name: quelle, owner: besitzer }, sourceOwner: besitzer, still: true });

test('Skates schieben ein Cardinal Beast zum Nachbar-Hero; es bleibt immun und wirkt dort weiter', async () => {
  const e = neu([[1, 0, SKATES], [1, 1, BAIHU]]);
  let angebot;
  e.promptGeneric = async (_pi, pd) => { angebot = pd; return { creatureSlot: 1, destHeroIdx: 0, destSlot: 2 }; };
  assert.equal(await loadCardEffect(SKATES).onEquipEffect(e._createContext(inst(e, SKATES), { event: 'equip' })), true);
  assert.deepEqual(angebot.creatures.map(c => c.name), [BAIHU]);
  assert.deepEqual([inst(e, BAIHU).heroIdx, inst(e, BAIHU).zoneSlot], [0, 2]);
  assert.deepEqual(e.gs.players[0].supportZones[0][2], [BAIHU]);
  assert.deepEqual(e.gs.players[0].supportZones[1][1], []);
  assert.equal(inst(e, BAIHU).counters._cardinalImmune, true);
});

test('Nur diese beiden Karten und nur das eigene Beast: alles andere prallt weiter ab', () => {
  const e = neu([[1, 0, QING], [1, 1, 'Aggressive Town Guard']]);
  assert.equal(gesperrt(e, QING, SKATES, 0), false);
  assert.equal(gesperrt(e, QING, ICE, 0), false);
  assert.equal(gesperrt(e, QING, SKATES, 1), 'unaffected', 'fremde Skates');
  for (const n of ['Guard Change', 'Slippery Pengu', 'Teleportation Powder']) assert.equal(gesperrt(e, QING, n, 0), 'unaffected', n);
  assert.equal(gesperrt(e, 'Aggressive Town Guard', SKATES, 0), false);
});

test('Slippery Ice verschiebt Beasts beider Nachbarn', async () => {
  const e = neu([[1, 0, XUAN], [1, 1, ZHU]], true);
  const ice = loadCardEffect(ICE), ctx = Object.assign(e._createContext(inst(e, ICE), { event: 'area' }), { _activator: 0 });
  assert.equal(ice.canActivateAreaEffect(ctx), true);
  const vorher = e.cardInstances.filter(c => c.zone === 'support').map(c => c.heroIdx);
  e.isCpuPlayer = () => false;
  e.promptGeneric = async (_pi, pd) => ({ ...pd.zones[0] });
  await ice.onAreaEffect(ctx);
  assert.deepEqual(vorher, [1, 1]);
  assert.ok(e.cardInstances.filter(c => c.zone === 'support').every(c => c.heroIdx !== 1), 'beide sind gerutscht');
});

test('Mit verteilten Beasts gewinnt das vierte', async () => {
  const e = neu([[0, 0, BAIHU], [2, 0, QING], [1, 0, SKATES], [1, 1, XUAN], [1, 2, ZHU]]);
  let sieger = null;
  e.onGameOver = async (_r, pi, grund) => { sieger = [pi, grund]; };
  await e.runHooks('onCardEnterZone', { enteringCard: inst(e, ZHU), toZone: 'support', toHeroIdx: 1, _skipReactionCheck: true, _isMove: true });
  assert.deepEqual(sieger, [0, 'cardinal_beast']);
});
