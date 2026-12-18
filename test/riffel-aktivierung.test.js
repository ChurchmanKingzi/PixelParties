'use strict';
// Future Tech Gunslinger Riffel: der Heldeneffekt ist nur aktivierbar, wenn es einen Kandidaten gibt (Menü bei mehreren Effekten, z. B. Night).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/future-tech-gunslinger-riffel');
const fs = require('fs');
const path = require('path');

const CARD = 'Future Tech Gunslinger Riffel';
const EQUIP = 'Future Tech Gun';

function neu({ ablage = [], deck = [] } = {}) {
  const leer = () => [[], [], []];
  const hs = (p) => [0, 1, 2].map(i => ({ name: i === 0 && p === 'I' ? CARD : `${p}${i}`, hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {} }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], mainDeck: deck.slice(), discardPile: ablage.slice(), deletedPile: [], heroes: hs('I'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: hs('G'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.sync = () => {}; e._delay = async () => {}; e.isPuzzle = true; e._cpuPlayerIdx = -1;
  const inst = e._trackCard(CARD, 0, 'hero', 0, -1);
  return { e, gs, ctx: () => e._createContext(inst, {}) };
}

test('Ohne Kandidaten nicht aktivierbar (steht nicht im Menü)', () => {
  assert.equal(S.canActivateHeroEffect(neu().ctx()), false);
  assert.equal(S.canActivateHeroEffect(neu({ ablage: [EQUIP] }).ctx()), false, 'Kopie im Deck fehlt');
});

test('Mit Equipment in der Ablage und einer Kopie im Deck aktivierbar', () => {
  assert.equal(S.canActivateHeroEffect(neu({ ablage: [EQUIP], deck: [EQUIP] }).ctx()), true);
});

test('Ohne freien Platz nicht aktivierbar', () => {
  const t = neu({ ablage: [EQUIP], deck: [EQUIP] });
  for (let z = 0; z < 3; z++) t.gs.players[0].supportZones[0][z] = ['Pocket Catapult'];
  assert.equal(S.canActivateHeroEffect(t.ctx()), false);
});

test('Effektwahl-Menü: keine undefinierte CSS-Variable `--warning` mehr (die Taste wäre unsichtbar)', () => {
  for (const f of ['server.js', 'cards/effects/kit-the-shark-researcher.js', 'cards/effects/the-spawn-mother.js']) {
    assert.ok(!/var\(--warning\)/.test(fs.readFileSync(path.join(__dirname, '..', f), 'utf8')), f);
  }
});
