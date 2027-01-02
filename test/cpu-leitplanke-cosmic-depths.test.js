'use strict';
// Spielgestalter 26.12.2026 („Depths of the Cosmos"): so früh wie möglich so viele Invader Tokens wie möglich, zuerst in die Zonen des Gegners (außer gegen Alice und Opfer-Decks);
// The Cosmic Depths immer. Sonst gelten die Regeln des Observer-Bosses.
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

test('Die Regeln des Bosses gelten: Rangliste, Mulligan, Life-Searcher nie aus der Hand, Token-Schaden auf den schwächsten Hero', () => {
  const e = neu({ hand: [AN, LI] }), R = [AN, GA, 'Gerrymander', LI].map(n => LP.rang(e, 0, n));
  assert.deepEqual(R, [...R].sort((a, b) => b - a), 'Analyzer vor Gatherer vor Gerrymander vor Life-Searcher');
  assert.equal(LP.veto(neu({ hand: [LI], sm: [0, 3, 0] }), 0, { art: 'karte', cardName: LI, heroIdx: 1 }), true);
  assert.equal(LP.mulligan(e, 0, [AN, 'Coffee']), 'keep');
  assert.equal(LP.mulligan(e, 0, [LI, 'Coffee']), 'mulligan');
  e.gs.players[1].heroes[1].hp = 120;
  const ziele = [0, 1, 2].map(i => ({ id: `hero-1-${i}`, type: 'hero', owner: 1, heroIdx: i }));
  assert.deepEqual(LP.ziel(e, 0, { validTargets: ziele, config: { title: TOKEN } }), ['hero-1-1']);
});

test('Kein Zug ohne Beschwörung: jede legbare Creature hat Vorrang', () => {
  const e = neu({ hand: [AN, GA, 'Gerrymander'], brett: [[0, 0, AN], [0, 1, GA], [0, 2, 'Gerrymander']] });
  for (const n of [AN, GA, 'Gerrymander']) assert.ok(LP.vorrang(e, 0, { art: 'karte', cardName: n }) > 0, n);
});

test('Tokens zuerst zum Gegner, zum Beschwörer zuerst — nicht gegen Alice oder Opfer-Decks', () => {
  const alle = [0, 1].flatMap(owner => [0, 1, 2].map(heroIdx => ({ owner, heroIdx, slotIdx: 0 })));
  const wahl = (vorher = () => {}) => { const e = neu({ brett: [[1, 0, AN]] }); vorher(e.gs.players[1], e); return LP.antwort(e, 0, { type: 'zonePick', title: AN, zones: alle }); };
  assert.equal(wahl().owner, 1);
  assert.equal(wahl(g => { g.abilityZones[2][0] = [SM, SM]; }).heroIdx, 2, 'wer beschwören kann, wird zuerst dichtgemacht');
  const eigene = (r) => { assert.equal(r.owner ?? 0, 0); assert.equal(r.heroIdx, 2, 'Boss-Regel 7: erst Cooldin'); };
  eigene(wahl(g => { g.heroes[0].name = ALICE; }));
  eigene(wahl(g => { g.heroes[0].name = 'Calamitusk, the Chaorc War Chief'; }));
  eigene(wahl(g => { g.discardPile.push('Infected Greatmaw'); }));
  assert.equal(wahl(g => { g.heroes[0].name = ALICE; g.heroes[0].hp = 0; }).owner, 1, 'eine besiegte Alice teilt keine Zonen mehr');
  assert.equal(wahl(g => { g.mainDeck.push('Infected Greatmaw'); }).owner, 1, 'ins verdeckte Deck schaut die CPU nicht');
});

test('Argos behält seine letzte freie Zone, wenn ein anderer Hero beschwören kann', () => {
  const voll = [[1, 0, AN], [1, 1, GA]];
  const v = (sm) => LP.veto(neu({ hand: [AN], brett: voll, sm }), 0, { art: 'karte', cardName: AN, heroIdx: 1 });
  assert.equal(v([1, 2, 0]), true);
  assert.equal(v([0, 2, 0]), false, 'sonst verfiele die Aktion');
  const zonen = [{ owner: 0, heroIdx: 1, slotIdx: 2 }, { owner: 0, heroIdx: 0, slotIdx: 0 }];
  assert.equal(LP.antwort(neu({ brett: voll }), 0, { type: 'zonePick', title: AN, zones: zonen }).heroIdx, 0);
});

test('The Cosmic Depths: immer nutzen, Futter ist der Invader; keine Aktion dafür ausgeben', () => {
  const e = neu({ hand: [AN, IN, SM, 'Deepsea Idol'], area: true });
  assert.ok(LP.vorrang(e, 0, { art: 'areaEffekt', cardName: AREA }) > 0);
  assert.deepEqual(LP.antwort(e, 0, { type: 'handPick', title: AREA, eligibleIndices: [0, 1, 2, 3] }).selectedCards, [{ cardName: IN, handIndex: 1 }]);
  assert.equal(LP.antwort(e, 0, { type: 'cardGallery', title: AREA, cards: [{ name: LI }, { name: AN }, { name: GA }] }).cardName, AN);
  assert.equal(LP.veto(e, 0, { art: 'karte', cardName: AREA, heroIdx: 1 }), true, 'Cooldin legt sie gratis');
});

test('Summoning Magic: Argos auf 2, wenn ein Gatherer wartet, sonst erst Blackstache; nie Stufe 3', () => {
  const v = (hi, sm, hand = [SM, GA]) => LP.veto(neu({ hand, sm }), 0, { art: 'faehigkeitAnlegen', cardName: SM, heroIdx: hi });
  assert.equal(v(0, [0, 1, 0]), true);
  assert.equal(v(1, [0, 1, 0]), false);
  assert.equal(v(0, [0, 1, 0], [SM]), false, 'ohne Gatherer bringt Stufe 2 nichts');
  assert.equal(v(1, [0, 1, 0], [SM]), true);
  assert.equal(v(0, [0, 1, 0], [SM, SM]), false, 'zwei auf der Hand: beide bekommen eine');
  assert.equal(v(1, [0, 2, 0]), true);
  assert.equal(v(0, [1, 2, 0]), false);
  for (const hi of [0, 1]) assert.equal(v(hi, [2, 2, 0]), true, 'nie Stufe 3 (Boss-Regel 4)');
});

test('Der letzte freie Ability-Platz gehört Summoning Magic: weder Infiltration noch Toughness nehmen ihn Blackstache weg', () => {
  const e = (sm) => { const x = neu({ hand: ['Infiltration', 'Toughness'], sm: [sm, 2, 1], phase: 4 }); const z = x.gs.players[0].abilityZones[0]; z[1] = ['Terror', 'Terror']; if (!sm) z[2] = ['Leadership']; return x; };
  for (const n of ['Infiltration', 'Toughness']) {
    assert.equal(LP.veto(e(0), 0, { art: 'faehigkeitAnlegen', cardName: n, heroIdx: 0 }), true, n);
  }
  assert.equal(LP.veto(e(1), 0, { art: 'faehigkeitAnlegen', cardName: 'Toughness', heroIdx: 0 }), false);
});

test('Reihenfolge im Zug: Tokens erst in Main Phase 2, Infiltration erst nach der Creature', () => {
  const v = (phase, a, hand = [AN]) => LP.veto(neu({ hand, phase, brett: [[1, 0, AN]] }), 0, a);
  const e = neu({ phase: 2, brett: [[1, 0, AN]] }), inst = e.cardInstances.find(c => c.name === AN);
  assert.equal(LP.veto(e, 0, { art: 'kreaturEffekt', cardName: AN, heroIdx: 1, inst }), true);
  assert.equal(v(2, { art: 'faehigkeit', cardName: 'Infiltration', heroIdx: 0 }), true, 'der neue Analyzer soll mitzählen');
  assert.equal(v(2, { art: 'faehigkeit', cardName: 'Infiltration', heroIdx: 0 }, []), false, 'ohne Creature auf der Hand sucht sie eine');
  assert.equal(v(4, { art: 'faehigkeit', cardName: 'Infiltration', heroIdx: 0 }), false);
});

test('The Cosmic Depths wartet, wenn der Gegner nur Creatures einer Stufe spielt und noch keine liegt', () => {
  const e = neu(), g = e.gs.players[1];
  g.mainDeck = [AN, AN, 'Lamenting Knight'];
  assert.equal(LP.areaZuFrueh(e, 0), true);
  assert.equal(LP.wunschArea(e, 0), null);
  g.supportZones[0][0] = ['Lamenting Knight']; e._trackCard('Lamenting Knight', 1, 'support', 0, 0);
  assert.equal(LP.wunschArea(e, 0), AREA);
  g.mainDeck.push(GA); g.supportZones[0][0] = [];
  assert.equal(LP.areaZuFrueh(e, 0), false, 'zwei Stufen: nicht warten');
});

test('Schutz wird gespielt; 4 Gold bleiben für Deepsea Idol, sobald zwei eigene Creatures liegen', () => {
  const e = neu({ hand: ['Deepsea Idol', MALF], gold: 4 });
  for (const title of ['Deepsea Idol', MALF]) assert.equal(LP.antwort(e, 0, { type: 'confirm', title }).confirmed, true);
  const alchemy = (brett) => { const x = neu({ hand: ['Deepsea Idol'], gold: 4, brett }); x.gs.players[0].abilityZones[2][0] = ['Alchemy', 'Alchemy']; return LP.veto(x, 0, { art: 'faehigkeit', cardName: 'Alchemy', heroIdx: 2 }); };
  assert.equal(alchemy([[0, 0, AN]]), false);
  assert.equal(alchemy([[0, 0, AN], [1, 0, GA]]), true);
});

test('Invader wirft den stärksten Spell ab und trifft einen Hero, am liebsten tödlich', () => {
  const e = neu({ hand: [AREA, MALF, SM], brett: [[0, 0, IN]] }), wurf = () => LP.antwort(e, 0, { type: 'pickHandCard', title: IN, eligibleIndices: [0, 1] }).cardName;
  assert.equal(wurf(), AREA, 'die letzte Schutzkarte bleibt');
  e.gs.players[1].heroes[2].hp = 150;
  assert.equal(wurf(), MALF, 'außer für einen Kill');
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

test('Dark Gear: die letzte Kopie aufheben, solange der Gegner selbst noch eine hat; ist ein Analyzer gestohlen, zuerst und mit gespartem Gold', () => {
  const e = neu({ hand: ['Dark Gear', 'Cute Cheese'], gold: 5 }), gear = { art: 'artefakt', cardName: 'Dark Gear' }, cheese = { art: 'artefakt', cardName: 'Cute Cheese' };
  assert.equal(LP.veto(e, 0, gear), false);
  e.gs.players[1].mainDeck.push('Dark Gear');
  assert.equal(LP.veto(e, 0, gear), true);
  assert.equal(LP.veto(e, 0, cheese), false);
  e.gs.players[1].supportZones[0][0] = [AN]; e._trackCard(AN, 1, 'support', 0, 0);
  assert.equal(LP.veto(e, 0, gear), false);
  assert.ok(LP.vorrang(e, 0, gear) > LP.vorrang(e, 0, cheese));
  assert.equal(LP.veto(e, 0, cheese), true);
});

test('Magic Lamp bietet dem Gegner nie einen Analyzer oder Gatherer an', () => {
  const r = LP.antwort(neu(), 0, { type: 'cardGalleryMulti', title: 'Magic Lamp', cards: [AN, GA, SM, 'Toughness', 'Angler Angel', 'Lamenting Knight'].map(name => ({ name })) });
  assert.equal(r.selectedCards.length, 3);
  assert.ok(!r.selectedCards.includes(AN) && !r.selectedCards.includes(GA));
});

test('Tokens: erst zu lebenden Heroes des Gegners, dann zu seinen besiegten, erst danach auf die eigene Seite', () => {
  const e = neu({ phase: 4, brett: [[1, 0, AN]] }); e.gs.players[1].heroes[0].hp = 0;
  const wahl = (zones) => LP.antwort(e, 0, { type: 'zonePick', title: AN, zones });
  const eigen = { owner: 0, heroIdx: 2, slotIdx: 0 }, tot = { owner: 1, heroIdx: 0, slotIdx: 0 }, lebend = { owner: 1, heroIdx: 1, slotIdx: 0 };
  assert.equal(wahl([eigen, tot, lebend]).heroIdx, 1);
  assert.deepEqual(wahl([eigen, tot]), { heroIdx: 0, slotIdx: 0, owner: 1 });
});
