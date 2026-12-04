'use strict';
// Expedition: eigene Creatures ins Deck mischen; am Ende des nächsten eigenen Zuges 50 × n Attack-Schaden auf EIN Ziel, danach n Karten ziehen (echte Engine).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/expedition');

const CARD = 'Expedition';

function neu(eigene, { gegner = [] } = {}) {
  const leer = () => [[], [], []];
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: null, hand: [CARD], heroes: [{ name: 'Held', hp: 400, maxHp: 400, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['X1', 'X2', 'X3', 'X4'], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: 's1', hand: [], heroes: [{ name: 'Gegner', hp: 600, maxHp: 600, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = 0;
  const meine = eigene.map((n, i) => { gs.players[0].supportZones[0][i] = [n]; return e._trackCard(n, 0, 'support', 0, i); });
  const deren = gegner.map((n, i) => { gs.players[1].supportZones[0][i] = [n]; return e._trackCard(n, 1, 'support', 0, i); });
  return { e, gs, meine, deren };
}
const ctxFuer = (e, gs) => ({ _engine: e, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0, cardZone: 'hand', card: { id: 1 }, playedCard: { id: 1 }, attachedHero: gs.players[0].heroes[0] });

test('Skript-Vertrag und Kartentext', () => {
  assert.equal(S.neverMultiTarget, true);
  assert.equal(typeof S.faelligAbarbeiten, 'function');
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Attack');
  assert.match(k.effect, /then draw as many cards as you returned Creatures\. This Attack can never hit more than 1 target\.$/);
});

test('spellPlayCondition: braucht mindestens eine eigene Creature', () => {
  const ohne = neu([]);
  assert.equal(S.spellPlayCondition(ohne.gs, 0, ohne.e), false);
  const mit = neu(['Cavalry']);
  assert.equal(S.spellPlayCondition(mit.gs, 0, mit.e), true);
});

test('Teil 1: gewählte Creatures verlassen das Brett, gehen ins Deck, der Auftrag merkt n', async () => {
  const t = neu(['Cavalry', 'Cavalry', 'Cannon Tower']);
  t.e._getCpuTargetResponse = async (ziele) => ziele.slice(0, 2).map(z => z.id);
  await S.hooks.onPlay(ctxFuer(t.e, t.gs));
  const ps = t.gs.players[0];
  assert.equal(ps.mainDeck.length, 6, 'zwei Karten im Deck');
  assert.equal(ps.mainDeck.filter(n => n === 'Cavalry').length, 2);
  assert.equal(t.meine.filter(i => t.e.cardInstances.includes(i)).length, 1, 'die dritte bleibt stehen');
  assert.equal(t.gs._spellCancelled, undefined);
  assert.equal(t.gs._expeditionen.length, 1);
  assert.equal(t.gs._expeditionen[0].n, 2);
  assert.equal(t.gs._expeditionen[0].armedOnTurn, 3);
  assert.deepEqual(t.gs._expeditionen[0].karten, [{ name: 'Cavalry', deck: 0 }, { name: 'Cavalry', deck: 0 }], 'Name + Deck für den Ansturm');
});

test('Teil 1: keine Wahl → Karte wird nicht gespielt (kein Auftrag)', async () => {
  const t = neu(['Cavalry']);
  t.e._getCpuTargetResponse = async () => [];
  await S.hooks.onPlay(ctxFuer(t.e, t.gs));
  assert.equal(t.gs._spellCancelled, true);
  assert.equal(t.gs._expeditionen, undefined);
  assert.ok(t.e.cardInstances.includes(t.meine[0]));
});

test('Teil 2: nicht im selben Zug fällig; im nächsten eigenen Zug 50 × n Schaden, danach n Karten ziehen', async () => {
  const t = neu([]);
  const gegnerHero = t.gs.players[1].heroes[0];
  t.gs._expeditionen = [{ pi: 0, armedOnTurn: 3, heroIdx: 0, heroOwner: 0, n: 3, karten: [{ name: 'Cavalry', deck: 0 }, { name: 'Cavalry', deck: 0 }, { name: 'Cannon Tower', deck: 1 }] }];
  const ereignisse = []; t.e._broadcastEvent = (typ, d) => ereignisse.push([typ, d]);
  t.e._fireAttackDeclare = async (q, tg, d) => d;
  t.e._createContext = () => ({ promptDamageTarget: async () => ({ type: 'hero', owner: 1, heroIdx: 0, cardName: 'Gegner' }) });

  await S.faelligAbarbeiten(t.e);                       // Zug 3 (derselbe Zug): nichts
  assert.equal(gegnerHero.hp, 600);
  assert.equal(t.gs._expeditionen.length, 1);

  t.gs.turn = 5; t.gs.activePlayer = 1;                 // Zug des Gegners: nichts
  await S.faelligAbarbeiten(t.e);
  assert.equal(gegnerHero.hp, 600);

  t.gs.turn = 5; t.gs.activePlayer = 0;                 // eigener nächster Zug: fällig
  const handVorher = t.gs.players[0].hand.length;
  await S.faelligAbarbeiten(t.e);
  assert.equal(gegnerHero.hp, 450, '3 × 50 Schaden');
  assert.equal(t.gs.players[0].hand.length, handVorher + 3, 'drei Karten gezogen');
  assert.equal(t.gs._expeditionen.length, 0, 'Auftrag verbraucht');
  const rammen = ereignisse.filter(([typ]) => typ === 'play_ram_animation').map(([, d]) => d);
  assert.deepEqual(rammen.map(d => [d.cardName, d.sourceDeck]), [['Cavalry', 0], ['Cavalry', 0], ['Cannon Tower', 1]], 'jede Creature rast aus ihrem Deck');
  assert.ok(rammen.every(d => d.targetOwner === 1 && d.sourceHeroIdx === -1));
  assert.equal(ereignisse.filter(([typ, d]) => typ === 'play_zone_animation' && d.type === 'udp_impact').length, 3, 'je Creature ein Einschlag');
  assert.equal(ereignisse.filter(([typ]) => typ === 'play_screen_shake').length, 3, 'je Creature ein Wackeln');
});

test('Teil 2: besiegter Wirker-Held → Auftrag verfällt (kein Schaden, kein Ziehen)', async () => {
  const t = neu([]);
  t.gs.players[0].heroes[0].hp = 0;
  t.gs._expeditionen = [{ pi: 0, armedOnTurn: 3, heroIdx: 0, heroOwner: 0, n: 2 }];
  t.gs.turn = 5;
  await S.faelligAbarbeiten(t.e);
  assert.equal(t.gs.players[1].heroes[0].hp, 600);
  assert.equal(t.gs.players[0].hand.length, 1);
  assert.equal(t.gs._expeditionen.length, 0);
});
