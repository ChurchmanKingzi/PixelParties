'use strict';
// Salt Worm: überlebt er Schaden, wählt der Besitzer zwischen (a) zufällige Karte der Gegnerhand klauen und (b) eine Handkarte abwerfen → volle Heilung.
// Echte Engine: Schaden über `actionDealCreatureDamage`, Wirkung aufgeschoben (`_flushDeferredReactionSummons`).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');

const CARD = 'Salt Worm';
const cards = () => (require('../data/cards.json').cards || require('../data/cards.json'));
const karte = (n) => cards().find(c => c.name === n);

function neu({ hand = ['Fireball', 'Cure'], oppHand = ['Slow', 'Heal'], turn = 5 } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 1 ? { name: `${pre}${i}`, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn, activePlayer: 1, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: null, hand: [...hand], heroes: hs('I', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: ['X1', 'X2'], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [...oppHand], heroes: hs('G', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  gs.players[0].supportZones[0][0] = [CARD];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = 0;
  e.performKettenfenster = async () => ({ negated: false });
  e._trackCard('I0', 0, 'hero', 0);
  e._trackCard('G0', 1, 'hero', 0);
  const worm = e._trackCard(CARD, 0, 'support', 0, 0);
  worm.turnPlayed = turn - 1;
  const fragen = [];
  const antw = { option: null, hand: 0 };
  e.promptGeneric = async (pi, d) => {
    fragen.push(d);
    if (d.type === 'optionPicker') return antw.option ? { optionId: antw.option } : { cancelled: true };
    if (d.type === 'handPick') return antw.hand == null ? { cancelled: true } : { selectedCards: [{ handIndex: antw.hand, cardName: gs.players[pi].hand[antw.hand] }] };
    return { cancelled: true };
  };
  const schaden = async (n) => {
    await e.actionDealCreatureDamage({ name: 'Test', owner: 1, heroIdx: 0 }, worm, n, 'creature', { sourceOwner: 1, canBeNegated: true });
    await e._flushDeferredReactionSummons();
  };
  const hp = () => e.creatureCurrentHp(worm);
  return { e, gs, ps: gs.players[0], ops: gs.players[1], worm, fragen, antw, schaden, hp };
}

test('Kartendaten: Creature, Lv2, Decay/Summoning, 100 HP, Archetyp Salt', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Creature'); assert.equal(k.level, 2); assert.equal(k.hp, 100);
  assert.equal(k.spellSchool1, 'Decay Magic'); assert.equal(k.spellSchool2, 'Summoning Magic');
  assert.equal(k.archetype, 'Salt');
  assert.match(k.effect, /^Whenever this Creature takes damage and is not defeated by it, choose a random card from your opponent's hand/);
});

test('Treffer mit Überleben, Wahl „klauen": zufällige Gegnerkarte wandert auf die eigene Hand, Wurm bleibt verletzt', async () => {
  const t = neu();
  t.antw.option = 'steal';
  await t.schaden(30);
  assert.equal(t.hp(), 70);
  assert.equal(t.ps.hand.length, 3);
  assert.equal(t.ops.hand.length, 1);
  assert.ok(['Slow', 'Heal'].includes(t.ps.hand[t.ps.hand.length - 1]) || t.ps.hand.some(c => c === 'Slow' || c === 'Heal'));
  assert.equal(t.fragen.filter(f => f.type === 'optionPicker').length, 1);
});

test('Wahl „abwerfen": gewählte Handkarte geht in die Ablage, der Wurm ist voll geheilt', async () => {
  const t = neu();
  t.antw.option = 'heal'; t.antw.hand = 1;
  await t.schaden(60);
  assert.equal(t.hp(), 100, 'voll geheilt');
  assert.deepEqual(t.ps.discardPile, ['Cure']);
  assert.deepEqual(t.ps.hand, ['Fireball']);
  assert.equal(t.ops.hand.length, 2, 'Gegnerhand unberührt');
});

test('Tödlicher Treffer: kein Effekt', async () => {
  const t = neu();
  t.antw.option = 'steal';
  await t.schaden(100);
  assert.equal(t.fragen.length, 0);
  assert.equal(t.ps.hand.length, 2);
  assert.equal(t.ops.hand.length, 2);
});

test('Gegnerhand leer: kein Klauen möglich, Abwerfen ist die einzige (ablehnbare) Wahl', async () => {
  const t = neu({ oppHand: [] });
  t.antw.option = null;   // ablehnen
  await t.schaden(20);
  const f = t.fragen.find(x => x.type === 'optionPicker');
  assert.ok(f, 'Auswahl wird gezeigt');
  assert.deepEqual(f.options.map(o => o.id), ['heal']);
  assert.equal(f.cancellable, true);
  assert.equal(t.hp(), 80, 'abgelehnt: keine Heilung');
  assert.equal(t.ps.hand.length, 2, 'nichts abgeworfen');
});

test('Eigene Hand leer: nur Klauen möglich, es läuft ohne Rückfrage', async () => {
  const t = neu({ hand: [] });
  await t.schaden(20);
  assert.equal(t.fragen.filter(f => f.type === 'optionPicker').length, 0, 'keine Auswahl bei nur einem Weg');
  assert.equal(t.ps.hand.length, 1);
  assert.equal(t.ops.hand.length, 1);
});

test('Beide Wege unmöglich: nichts passiert', async () => {
  const t = neu({ hand: [], oppHand: [] });
  await t.schaden(20);
  assert.equal(t.fragen.length, 0);
});

test('Hand-Sperre (handLocked): Klauen entfällt', async () => {
  const t = neu();
  t.ps.handLocked = true;
  t.antw.option = null;
  await t.schaden(20);
  const f = t.fragen.find(x => x.type === 'optionPicker');
  assert.deepEqual(f.options.map(o => o.id), ['heal']);
});

test('Kein Treffer (0 Schaden) löst nichts aus', async () => {
  const t = neu();
  await t.schaden(0);
  assert.equal(t.fragen.length, 0);
});

test('Heilen: Animation play_salt_worm_heal am Wurm, die HP springen erst nach HEIL_NACH_MS (520) auf voll', async () => {
  const t = neu();
  t.antw.option = 'heal';
  const ereignisse = []; const pausen = [];
  t.e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  t.e._delay = async (ms) => { pausen.push([ms, t.hp()]); };
  await t.schaden(60);
  const ev = ereignisse.find(([n]) => n === 'play_salt_worm_heal');
  assert.ok(ev, 'Ereignis gesendet');
  assert.deepEqual(ev[1].to, { owner: 0, heroIdx: 0, zoneSlot: 0 });
  const vor = pausen.find(([ms]) => ms === 520);
  assert.ok(vor && vor[1] === 40, 'erst Salzregen (HP noch verletzt) …');
  assert.equal(t.hp(), 100, '… dann volle Heilung');
  assert.ok(pausen.some(([ms]) => ms === 680), 'Rest der Animation wird abgewartet');
});

test('Klauen: keine Heil-Animation', async () => {
  const t = neu();
  t.antw.option = 'steal';
  const ereignisse = [];
  t.e._broadcastEvent = (n) => ereignisse.push(n);
  await t.schaden(30);
  assert.equal(ereignisse.includes('play_salt_worm_heal'), false);
});
