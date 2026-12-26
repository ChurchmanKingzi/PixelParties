'use strict';
// Spielgestalter 26.12.2026 („Depths of the Cosmos"): so früh wie möglich so viele Invader Tokens wie möglich; Life-Searcher niedrige Priorität; Summoning Magic 3 nur nebenbei;
// The Cosmic Depths spielen wir trotzdem immer.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-cosmic-depths');
const Observer = require('../cards/effects/_leitplanke-cosmic-observer');

const BLACK = 'Blackstache, Scourge of the Pixel Seas', ARGOS = 'Argos, the Eye of the Cosmos', COOLDIN = 'Cooldin, King of Coolness', ALICE = 'Alice, the Puppeteer Girl';
const [AN, GA, LI, IN] = ['Analyzer', 'Gatherer', 'Life-Searcher', 'Invader'].map(n => `${n} from the Cosmic Depths`);
const SM = 'Summoning Magic', AREA = 'The Cosmic Depths', TOKEN = 'Invader Token', MALF = 'Cosmic Malfunction';
const DECK = [AN, AN, AN, GA, GA, GA, LI, LI, IN, IN, 'Gerrymander', AREA, SM, SM, 'Alchemy', 'Deepsea Idol', MALF, 'Coffee'];

/** `brett`: [[Heldenplatz, Zone, Name], …] auf unserer Seite; `sm`: Stufe je Held. */
function neu({ hand = [], brett = [], sm = [0, 1, 0], gold = 0, helden = [BLACK, ARGOS, COOLDIN], phase = 2, area = false } = {}) {
  const leer = () => [[], [], []];
  const held = (name) => ({ name, hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {}, buffs: {} });
  const seite = (h, namen, deck) => ({ username: 'CPU', socketId: null, hand: [...h], heroes: namen.map(held), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()],
    surpriseZones: [[], [], []], abilityGivenThisTurn: [false, false, false], mainDeck: [...deck], potionDeck: [], discardPile: [], deletedPile: [], gold });
  const gs = { turn: 5, activePlayer: 0, currentPhase: phase, hoptUsed: {}, areaZones: [[], []], players: [
    seite(hand, helden, DECK), seite([], ['Toras, Master of all Weapons', 'Kit, the Shark Researcher', 'Fiona, the Princess of Blackport'], [])] };
  sm.forEach((n, i) => { if (n) gs.players[0].abilityZones[i][0] = Array(n).fill(SM); });
  for (const [hi, z, n] of brett) gs.players[0].supportZones[hi][z] = [n];
  if (area) gs.areaZones[0].push(AREA);
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {};
  gs.players[0].heroes.forEach((h, i) => { if (!e.cardInstances.some(c => c.zone === 'hero' && c.owner === 0 && c.heroIdx === i)) e._trackCard(h.name, 0, 'hero', i, 0); });
  for (const [hi, z, n] of brett) if (!e.cardInstances.some(c => c.zone === 'support' && c.owner === 0 && c.heroIdx === hi && c.zoneSlot === z)) e._trackCard(n, 0, 'support', hi, z);
  return e;
}

test('Gilt für Argos ohne Alice; der Kampagnen-Boss behält sein Regelwerk und seine Rangliste', () => {
  assert.equal(LP.gilt(neu(), 0), true);
  assert.equal(Observer.gilt(neu(), 0), false);
  const boss = neu({ helden: [ALICE, ARGOS, COOLDIN] });
  assert.equal(LP.gilt(boss, 0), false);
  assert.equal(Observer.gilt(boss, 0), true);
});

test('Rang: Analyzer zuerst, Life-Searcher zuletzt, Gerrymander erst mit Tokens', () => {
  const leer = neu();
  assert.ok(LP.rang(leer, 0, AN) > LP.rang(leer, 0, IN) && LP.rang(leer, 0, IN) > LP.rang(leer, 0, GA) && LP.rang(leer, 0, GA) > LP.rang(leer, 0, 'Gerrymander'));
  assert.ok(LP.rang(leer, 0, 'Gerrymander') > LP.rang(leer, 0, LI));
  const mit = neu({ brett: [[0, 0, AN], [2, 0, TOKEN]] });
  assert.ok(LP.rang(mit, 0, 'Gerrymander') > LP.rang(mit, 0, AN), 'der zweite Analyzer wartet');
  assert.equal(LP.rang(neu({ brett: [[0, 0, IN]] }), 0, IN), 0, 'nur einer erlaubt');
});

test('Kein Zug ohne Beschwörung: jede Creature hat Vorrang, Life-Searcher nur, wenn sonst nichts geht', () => {
  const v = (n, o) => LP.veto(neu(o), 0, { art: 'karte', cardName: n, heroIdx: 1 });
  assert.equal(v(LI, { hand: [LI, AN], sm: [0, 3, 0] }), true);
  assert.equal(v(LI, { hand: [LI, IN], sm: [0, 3, 0] }), false);
  const e = neu({ hand: [AN, GA] });
  assert.ok(LP.vorrang(e, 0, { art: 'karte', cardName: AN }) > LP.vorrang(e, 0, { art: 'karte', cardName: GA }));
  assert.ok(LP.vorrang(e, 0, { art: 'karte', cardName: LI }) > 0);
});

test('Argos behält seine letzte freie Zone, wenn ein anderer Hero beschwören kann', () => {
  const voll = [[1, 0, AN], [1, 1, GA]];
  const v = (sm) => LP.veto(neu({ hand: [AN], brett: voll, sm }), 0, { art: 'karte', cardName: AN, heroIdx: 1 });
  assert.equal(v([1, 2, 0]), true);
  assert.equal(v([0, 2, 0]), false, 'sonst verfiele die Aktion');
  const zonen = [{ owner: 0, heroIdx: 1, slotIdx: 2 }, { owner: 1, heroIdx: 0, slotIdx: 0 }];
  assert.equal(LP.antwort(neu({ brett: voll }), 0, { type: 'zonePick', title: AN, zones: zonen }).owner, 1, 'lieber beim Gegner als in Argos’ letzter Zone');
});

test('The Cosmic Depths: immer nutzen, Futter ist der Invader; keine Aktion dafür ausgeben', () => {
  const e = neu({ hand: [AN, IN, SM, 'Deepsea Idol'], area: true });
  assert.ok(LP.vorrang(e, 0, { art: 'areaEffekt', cardName: AREA }) > 0);
  assert.deepEqual(LP.antwort(e, 0, { type: 'handPick', title: AREA, eligibleIndices: [0, 1, 2, 3] }).selectedCards, [{ cardName: IN, handIndex: 1 }]);
  assert.equal(LP.antwort(e, 0, { type: 'cardGallery', title: AREA, cards: [{ name: LI }, { name: AN }, { name: GA }] }).cardName, AN);
  assert.equal(LP.veto(e, 0, { art: 'karte', cardName: AREA, heroIdx: 1 }), true, 'Cooldin legt sie gratis');
});

test('Summoning Magic: erst Argos auf 2, dann Blackstache, Stufe 3 nur nebenbei', () => {
  const v = (hi, sm, hand = [SM]) => LP.veto(neu({ hand, sm }), 0, { art: 'faehigkeitAnlegen', cardName: SM, heroIdx: hi });
  assert.equal(v(0, [0, 1, 0]), true);
  assert.equal(v(1, [0, 1, 0]), false);
  assert.equal(v(0, [0, 1, 0], [SM, SM]), false, 'zwei auf der Hand: beide bekommen eine');
  assert.equal(v(1, [0, 2, 0]), true);
  assert.equal(v(1, [1, 2, 0]), false);
});

test('Schutz wird gespielt; die Goldreserve für Deepsea Idol gilt erst mit Tokens', () => {
  const e = neu({ hand: ['Deepsea Idol', MALF], gold: 4 });
  for (const title of ['Deepsea Idol', MALF]) assert.equal(LP.antwort(e, 0, { type: 'confirm', title }).confirmed, true);
  const alchemy = (brett) => { const x = neu({ hand: ['Deepsea Idol'], gold: 4, brett }); x.gs.players[0].abilityZones[2][0] = ['Alchemy', 'Alchemy']; return LP.veto(x, 0, { art: 'faehigkeit', cardName: 'Alchemy', heroIdx: 2 }); };
  assert.equal(alchemy([[0, 0, AN], [1, 0, GA]]), false);
  assert.equal(alchemy([[0, 0, AN], [2, 0, TOKEN]]), true);
});

test('Invader wirft den stärksten Spell ab und trifft einen Hero, am liebsten tödlich', () => {
  const e = neu({ hand: [AREA, MALF, SM], brett: [[0, 0, IN]] });
  assert.equal(LP.antwort(e, 0, { type: 'pickHandCard', title: IN, eligibleIndices: [0, 1] }).cardName, MALF);
  e.gs.players[1].heroes[2].hp = 150;
  const ziele = [0, 1, 2].map(i => ({ id: `hero-1-${i}`, type: 'hero', owner: 1, heroIdx: i }));
  assert.deepEqual(LP.ziel(e, 0, { validTargets: ziele, config: { title: IN, description: 'Deal 160 damage to which target?' } }), ['hero-1-2']);
});

test('Ein gestohlener Analyzer macht den Gegner immun gegen Tokens: Dark Gear und Invader holen ihn sich zuerst', () => {
  const e = neu({ hand: ['Dark Gear'], gold: 5 });
  e.gs.players[1].supportZones[0][0] = [AN];
  const inst = e._trackCard(AN, 1, 'support', 0, 0);
  const ziele = [{ id: 'hero-1-0', type: 'hero', owner: 1, heroIdx: 0 }, { id: 'equip-1-0-0', type: 'equip', owner: 1, heroIdx: 0, slotIdx: 0, cardName: AN, cardInstance: inst }];
  assert.deepEqual(LP.ziel(e, 0, { validTargets: ziele, config: { title: IN, description: 'Deal 80 damage to which target?' } }), ['equip-1-0-0']);
  assert.deepEqual(LP.ziel(e, 0, { validTargets: ziele, config: { description: "Select an opponent's Creature to take control of." } }), ['equip-1-0-0']);
});
