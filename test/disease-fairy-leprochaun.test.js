'use strict';
// Disease Fairy Leprochaun + Leprochaun Token: Token-Aussaat zu Beginn jedes eigenen Zuges, Gift auf alle Ziele beim Tod des Tokens (echte Engine).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const FEE = require('../cards/effects/disease-fairy-leprochaun');
const TOKEN = require('../cards/effects/leprochaun-token');

const cards = require('../data/cards.json');
const karte = (n) => (cards.cards || cards).find(c => c.name === n);

function neu() {
  const leer = () => [[], [], []];
  const hs = (namen) => [0, 1, 2].map(i => (i < namen.length ? { name: namen[i], hp: 300, maxHp: 300, atk: 0, baseAtk: 0, statuses: {} } : { name: null, hp: 0, atk: 0 }));
  const gs = { turn: 3, activePlayer: 1, currentPhase: 0, log: [], players: [
    { username: 'Gegner', socketId: null, hand: [], heroes: hs(['G1', 'G2']), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'Ich', socketId: 's1', hand: [], heroes: hs(['H1', 'H2']), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e.showTriggeredEffect = async () => {};
  return { e, gs };
}
const platziere = (t, name, side, hi, slot) => { const r = t.e.summonCreature(name, side, hi, slot, {}); assert.ok(r, name + ' platziert'); return r.inst; };
const tokenIn = (t, side, hi) => t.e.cardInstances.filter(c => c.name === 'Leprochaun Token' && c.zone === 'support' && c.heroIdx === hi && t.e.physicalSide(c) === side);

test('Kartendaten: Fee Lv2 mit Token-Definition, Token Lv1 / 50 HP / Todes-Effekt', () => {
  const f = karte('Disease Fairy Leprochaun'), k = karte('Leprochaun Token');
  assert.equal(f.level, 2); assert.equal(f.hp, 50);
  assert.match(f.effect, /place 1 Leprochaun Token into a free Support Zone of each Hero you control, if possible\. Leprochaun Tokens are Creatures with level 1, 50 HP and this effect: "When this Creature is defeated, inflict 1 Stack of Poison to all targets on the board\."$/);
  assert.equal(k.level, 1); assert.equal(k.hp, 50);
  assert.equal(k.effect, 'When this Creature is defeated, inflict 1 Stack of Poison to all targets on the board.');
});

test('Zugbeginn des Besitzers: jeder eigene lebende Held bekommt einen Token in seine erste freie Zone', async () => {
  const t = neu();
  const fee = platziere(t, 'Disease Fairy Leprochaun', 1, 0, 0);
  platziere(t, 'Cute Bunny', 1, 1, 0);                       // belegt Zone 0 von H2
  await FEE.hooks.onTurnStart({ _engine: t.e, card: fee, cardOwner: 1, activePlayer: 1 });
  assert.equal(tokenIn(t, 1, 0).length, 1);
  assert.equal(tokenIn(t, 1, 0)[0].zoneSlot, 1);              // Zone 0 hat die Fee
  assert.equal(tokenIn(t, 1, 1).length, 1);
  assert.equal(tokenIn(t, 1, 1)[0].zoneSlot, 1);              // Zone 0 hat den Bunny
  assert.equal(tokenIn(t, 0, 0).length + tokenIn(t, 0, 1).length, 0, 'Gegnerhelden bekommen keinen');
});

test('Zug des Gegners: nichts', async () => {
  const t = neu();
  const fee = platziere(t, 'Disease Fairy Leprochaun', 1, 0, 0);
  await FEE.hooks.onTurnStart({ _engine: t.e, card: fee, cardOwner: 1, activePlayer: 0 });
  assert.equal(t.e.cardInstances.filter(c => c.name === 'Leprochaun Token').length, 0);
});

test('Keine freie Zone: der Held bleibt ohne Token; jeder Zugbeginn legt einen weiteren', async () => {
  const t = neu();
  const fee = platziere(t, 'Disease Fairy Leprochaun', 1, 0, 0);
  for (let i = 0; i < 3; i++) await FEE.hooks.onTurnStart({ _engine: t.e, card: fee, cardOwner: 1, activePlayer: 1 });
  assert.equal(tokenIn(t, 1, 0).length, 2, 'Zonen 1 und 2, danach voll');
  assert.equal(tokenIn(t, 1, 1).length, 3);
});

test('Tod eines Tokens: 1 Giftstapel auf jeden lebenden Helden und jede Creature, der Token selbst nicht', async () => {
  const t = neu();
  const bunny = platziere(t, 'Cute Bunny', 0, 0, 0);
  const tok = platziere(t, 'Leprochaun Token', 1, 0, 1);
  const tok2 = platziere(t, 'Leprochaun Token', 1, 1, 1);
  await t.e.actionDestroyCard({ name: 'Test', owner: 0, controller: 0 }, tok, { fireCreatureDeath: true });
  for (const [side, hi] of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
    assert.equal(t.gs.players[side].heroes[hi].statuses?.poisoned?.stacks, 1, `Held ${side}/${hi}`);
  }
  assert.equal(bunny.counters.poisonStacks, 1);
  assert.equal(tok2.counters.poisonStacks, 1, 'der zweite Token vergiftet, stirbt aber nicht');
  assert.ok(!t.e.cardInstances.includes(tok));
});
