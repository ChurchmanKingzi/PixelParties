'use strict';
// Possessed Blade of Sinister Vengeance: Preis = 4 × Abilities des Zielhelden, +20 Schaden je Ability bei genau einem getroffenen Ziel (echte Engine).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/possessed-blade-of-sinister-vengeance');

const NAME = 'Possessed Blade of Sinister Vengeance';
const cards = require('../data/cards.json');
const karte = (n) => (cards.cards || cards).find(c => c.name === n);

function neu(abilities = [['Fighting', 'Fighting'], ['Fighting'], []]) {
  const leer = () => [[], [], []];
  const hs = () => [0, 1, 2].map(i => ({ name: ['A', 'B', 'C'][i], hp: 300, maxHp: 300, atk: 0, baseAtk: 0, statuses: {} }));
  const ab = abilities.map(st => [st, [], []]);        // Stapel in Ability Zone 0 des Helden
  const gs = { turn: 3, activePlayer: 1, currentPhase: 3, log: [], players: [
    { username: 'Gegner', socketId: null, hand: [], heroes: hs(), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'Ich', socketId: 's1', hand: [NAME], heroes: hs(), abilityZones: ab, supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  return { e, gs };
}
const preis = (t, hi, owner = 1) => t.e.artifactPlayCost(1, NAME, 0, { heroIdx: hi, heroOwner: owner });

test('Kartendaten: Equipment, Kostenfeld 4X, Text', () => {
  const k = karte(NAME);
  assert.equal(k.cardType, 'Artifact'); assert.equal(k.subtype, 'Equipment');
  assert.equal(k.cost, 4); assert.equal(k.costLabel, '4X');
  assert.match(k.effect, /^This Artifact's Cost is multiplied by the number of Abilities currently attached to the Hero you equip it to\. Whenever the equipped Hero hits exactly 1 target with an Attack, increase its damage by 20 times the number of Abilities attached to the user\.$/);
});

test('Preis: 4 × Abilities des Zielhelden (Stapel zählt mit Höhe), 0 Abilities = gratis', () => {
  const t = neu();
  assert.equal(preis(t, 0).cost, 8);          // 2 Karten
  assert.equal(preis(t, 1).cost, 4);          // 1 Karte
  assert.equal(preis(t, 2).cost, 0);          // keine
  assert.equal(preis(t, 0).heroNetReduction, -4, 'Client sieht den Mehrpreis als negativen Rabatt');
  assert.equal(preis(t, 2).heroNetReduction, 4);
  assert.equal(t.e.artifactPlayCost(1, NAME, 0).cost, 4, 'ohne Zielheld: Grundpreis');
});

test('Preis: Rabatte werden vom vervielfachten Preis abgezogen', () => {
  const t = neu([['Fighting', 'Fighting', 'Fighting'], [], []]);
  t.gs.players[1]._handCostReductions = { 0: 5 };
  assert.equal(preis(t, 0).cost, 12 - 5);
});

test('Schaden: genau ein Ziel → +20 je Ability des Nutzers; mehrere Ziele → nichts', () => {
  const t = neu();
  const mk = (n) => { let add = 0; return { type: 'attack', sourceHeroIdx: 0, cardHeroIdx: 0, cardOwner: 1, cardHeroOwner: 1, source: { heroIdx: 0, owner: 1 }, attachedHero: t.gs.players[1].heroes[0], _engine: t.e, modifyAmount: (x) => { add += x; }, get add() { return add; } }; };
  t.e.quelleIstHeld = () => true;
  t.gs._spellDamageLog = [{}];
  const c1 = mk(); S.hooks.beforeDamage(c1); assert.equal(c1.add, 40);
  t.gs._spellDamageLog = [{}, {}];
  const c2 = mk(); S.hooks.beforeDamage(c2); assert.equal(c2.add, 0);
  t.gs._spellDamageLog = [{}];
  t.gs.players[1].abilityZones[0] = [[], [], []];              // Abilities weg → kein Bonus mehr (zählt zum Trefferzeitpunkt)
  const c3 = mk(); S.hooks.beforeDamage(c3); assert.equal(c3.add, 0);
});

test('Schaden: Kreaturenstapel wie Held, nur Attacks des Trägers', () => {
  const t = neu();
  t.e.quelleIstHeld = () => true;
  t.gs._spellDamageLog = [{}];
  const treffer = []; const ent = (src, type) => ({ source: src, type, modifyAmount: (x) => treffer.push(x) });
  S.hooks.beforeCreatureDamageBatch({ _engine: t.e, attachedHero: t.gs.players[1].heroes[0], cardHeroIdx: 0, cardOwner: 1, cardHeroOwner: 1,
    entries: [ent({ heroIdx: 0 }, 'attack'), ent({ heroIdx: 1 }, 'attack'), ent({ heroIdx: 0 }, 'spell')] });
  assert.deepEqual(treffer, [40]);
});

test('Schadensvorschau (estimateDamageBonus)', () => {
  const t = neu();
  assert.equal(S.estimateDamageBonus(t.e, 1, 0, 100, 'attack', { isSingleTarget: true }), 140);
  assert.equal(S.estimateDamageBonus(t.e, 1, 0, 100, 'attack', { isSingleTarget: false }), 100);
  assert.equal(S.estimateDamageBonus(t.e, 1, 0, 100, 'spell', { isSingleTarget: true }), 100);
});
