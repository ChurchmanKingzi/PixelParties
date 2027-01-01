'use strict';
// Spielgestalter 1.1.2027 („Flying Sparks"): die Queen zuerst, Opfer Worker > Architect > Attendant (nicht absolut), Potions ansagen, wenn der Gegner welche im Deck hat, Trade nur ab 20 Karten
// und nur, wenn das Gold gebraucht wird, Summoning Magic verteilen, Performance auf Infiltration oder Charme, geliehen wird am liebsten Alchemy.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const L = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-sparkfly');

const QUEEN = 'Sparkfly Queen', ARCHITECT = 'Sparkfly Architect', WORKER = 'Sparkfly Worker', ATTENDANT = 'Sparkfly Attendant', CROWN = "Hive's Crown", CHEESE = 'Cute Cheese';
const SUMMONING = 'Summoning Magic', PERF = 'Performance', INFIL = 'Infiltration', CHARME = 'Charme', TRADE = 'Trade', ALCHEMY = 'Alchemy', LEADERSHIP = 'Leadership', PREMO = 'Premonition';
const ENIGMA = 0, LILLY = 1, ALICE = 2, NAMEN = ['Enigma, the Seller of Secrets', 'Lilly, the Charming Infiltrator', 'Alice, the Puppeteer Girl'], MAX = [350, 450, 400];
const START = [[PREMO, TRADE], [CHARME, INFIL], ['Destruction Magic', SUMMONING]], TEILE = [QUEEN, CROWN, ARCHITECT, WORKER, ATTENDANT], DECK = TEILE.flatMap(n => [n, n, n, n]);
let id = 1;
/** `brett`: [Name, Hero, Platz, frisch?]; `geg`: Abilities je gegnerischem Hero als [Name, Stufe] */
function lage({ hand = [], hp = MAX, brett = [], deck = DECK, gold = 20, phase = 2, schutz = null, mehr = [[], [], []], stufen = {}, gegDeck = ['Wheels'], gegHand = ['Wheels', 'Wheels', 'Wheels'], geg = [[], [], []], angelegt = [], potions = ['Elixir of Quickness'] } = {}) {
  const zonen = () => [0, 1, 2].map(() => [[], [], []]), db = getCardDB();
  const gs = { turn: 7, activePlayer: 0, currentPhase: phase, firstTurnProtectedPlayer: schutz, hoptUsed: {}, players: [
    { username: 'CPU', gold, hand: [...hand], mainDeck: [...deck], potionDeck: [...potions], discardPile: [], supportZones: zonen(), abilityGivenThisTurn: [0, 1, 2].map(i => angelegt.includes(i)),
      abilityZones: START.map((s, i) => [...s.map(n => Array(stufen[n] || 1).fill(n)), ...mehr[i].map(n => [n])]), heroes: NAMEN.map((name, i) => ({ name, hp: hp[i], maxHp: MAX[i], statuses: {} })) },
    { username: 'Gegner', gold: 0, hand: [...gegHand], mainDeck: [...gegDeck], potionDeck: [], discardPile: [], supportZones: zonen(), abilityZones: geg.map(l => l.map(([n, k]) => Array(k).fill(n))),
      heroes: ['Kit, the Shark Researcher', 'Layn, Defender of Deri', 'Ingo, Investor of Evil'].map(name => ({ name, hp: 400, maxHp: 400, statuses: {} })) }] };
  const e = {
    gs, cardInstances: [], _ertragsbuch: [null, {}], opponentOf: (pi) => 1 - pi,   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => db, getEffectiveCardData: () => null, zaehltAlsCreature: (c) => db[c.name]?.cardType === 'Creature', isOmniImmune: () => false, kreaturWert: () => 60, aktuelleStufe: (cd) => cd.level || 0,   // stufe-ok: Attrappe
    canAttachAbilityToHero: (pi, n, hi) => { const z = gs.players[pi].abilityZones[hi]; return n === PERF ? z.some(s => s.length < 3) : z.length < 3 || z.some(s => s[0] === n && s.length < 3); },
    heroMeetsLevelReq: (pi, hi, cd) => (cd.level || 0) <= (gs.players[pi].abilityZones[hi].find(s => s[0] === cd.spellSchool1)?.length || 0),   // stufe-ok: Attrappe
  };
  brett.forEach(([name, hi, s, frisch]) => { e.cardInstances.push({ id: id++, name, zone: 'support', owner: 0, controller: 0, heroIdx: hi, zoneSlot: s, turnPlayed: frisch ? 7 : 5, counters: {} }); gs.players[0].supportZones[hi][s] = [name]; });
  return e;
}
const v = (o, a) => !!L.veto(lage(o), 0, a), vr = (o, a) => L.vorrang(lage(o), 0, a);
const an = (o, n) => [0, 1, 2].filter(i => !v(o, { art: 'faehigkeitAnlegen', cardName: n, heroIdx: i }));
const suche = (o, title, namen = TEILE) => L.antwort(lage(o), 0, { type: 'cardGallery', title, cards: namen.map(name => ({ name, source: 'deck' })) })?.cardName;
const opfer = (o) => { const e = lage(o), l = e.cardInstances.map(c => ({ id: c.name, type: 'equip', owner: 0, heroIdx: c.heroIdx, slotIdx: c.zoneSlot, cardName: c.name })); return L.ziel(e, 0, { validTargets: l, config: { title: CROWN } })?.[0]; };
const ALT = [[ARCHITECT, ENIGMA, 0]], LIEGT = [[QUEEN, LILLY, 0]], DREI = [[WORKER, ENIGMA, 0], [ARCHITECT, ENIGMA, 1], [ATTENDANT, ALICE, 0]], krone = { art: 'artefakt', cardName: CROWN };

test('gilt für Sparkfly-Decks', () => { assert.ok(LP.gilt(lage(), 0)); assert.ok(!LP.gilt(lage(), 1)); });

test('Die Queen kommt sofort, wenn alles da ist — nur eine Gratis-Creature geht vor', () => {
  assert.ok(vr({ hand: [CROWN], brett: ALT }, krone) > 0);
  assert.equal(vr({ hand: [CROWN], brett: [[ARCHITECT, ENIGMA, 0, true]] }, krone), 0, 'frisches Opfer ohne Queen auf der Hand');
  assert.ok(vr({ hand: [CROWN, QUEEN], brett: [[ARCHITECT, ENIGMA, 0, true]] }, krone) > 0);
  assert.ok(v({ hand: [CROWN, CHEESE], brett: ALT, gold: 6 }, { art: 'artefakt', cardName: CHEESE }), 'das Gold gehört der Krone');
});

test('Suche: erst das fehlende Teil, dann Attendant neben die Queen', () => {
  assert.equal(suche({ hand: [] }, CHEESE, [QUEEN, ARCHITECT, WORKER, ATTENDANT]), ARCHITECT);
  assert.equal(suche({ brett: [[ARCHITECT, ENIGMA, 0, true]] }, ARCHITECT), CROWN);
  assert.equal(suche({ hand: [CROWN], brett: [[ARCHITECT, ENIGMA, 0, true]] }, ARCHITECT), QUEEN, 'dann steht sie noch in diesem Zug');
  assert.equal(suche({ hand: [], brett: ALT, phase: 4 }, PREMO, [...TEILE, SUMMONING]), CROWN);
  assert.equal(suche({ brett: LIEGT }, ARCHITECT), ATTENDANT);
  assert.notEqual(suche({ brett: LIEGT, phase: 4 }, PREMO, [...TEILE, SUMMONING]), CROWN);
});

test('Opfer: Worker, bei leerer Hand Architect, gegen viel Removal Attendant', () => {
  const voll = [CROWN, 'Juice', 'Juice', 'Juice'];
  assert.equal(opfer({ hand: voll, brett: DREI }), WORKER);
  assert.equal(opfer({ hand: [CROWN], brett: DREI, gegHand: Array(5).fill('Wheels') }), ARCHITECT);
  assert.equal(opfer({ hand: voll, brett: DREI, gegDeck: Array(6).fill('Dark Gear') }), ATTENDANT);
});

test('Kartentyp: Potion vor allem anderen, Heroes auf einen Schlag, sonst wirkbare Karten, sonst Artifact', () => {
  const t = (gegDeck, o = {}) => LP.typWahl(lage({ brett: LIEGT, gegDeck, ...o }), 0), S3 = 'Chain Lightning', ASC = Object.values(getCardDB()).find(c => c.cardType === 'Ascended Hero').name;
  assert.equal(t([S3, S3, 'Wheels', 'Elixir of Quickness', ASC]), 'potion');
  assert.equal(t([S3, 'Wheels', ASC]), 'hero');
  assert.equal(t([S3, 'Wheels', ASC, ASC, ASC]), 'attack-spell-creature', 'nur ein Sparkfly: nicht alle auf einmal');
  assert.equal(t([S3, 'Wheels', LEADERSHIP], { hp: [350, 0, 400] }), 'artifact', 'ihr Hero ist besiegt');
});

test('Trade nur ab 20 Karten und nur, wenn das Gold gebraucht wird', () => {
  const a = { art: 'faehigkeit', cardName: TRADE, heroIdx: ENIGMA }, voll = [...DECK, 'Juice', 'Juice'];
  assert.ok(!v({ hand: [CHEESE], gold: 0, deck: voll }, a));
  assert.ok(v({ hand: [CHEESE], gold: 10, deck: voll }, a), 'das Gold reicht schon');
  assert.ok(v({ hand: [], gold: 0, deck: voll }, a));
  assert.ok(v({ hand: [CHEESE], gold: 0, deck: DECK.slice(0, 19) }, a));
});

test('Abilities: Summoning Magic verteilen, Performance auf Infiltration oder Charme, nie auf Premonition', () => {
  assert.deepEqual(an({ hand: [SUMMONING] }, SUMMONING).includes(ALICE), false);
  assert.deepEqual(an({ hand: [SUMMONING], mehr: [[SUMMONING], [SUMMONING], []] }, SUMMONING), [], 'alle drei haben Stufe 1');
  assert.deepEqual(an({ hand: [PERF] }, PERF), [LILLY]);
  const platz = (o) => { const k = [{ zoneSlot: 0 }, { zoneSlot: 1 }]; return L.jokerPlatz(lage(o), 0, { cardName: PERF, heroIdx: LILLY, kandidaten: k })?.zoneSlot; };
  assert.equal(platz({ geg: [[[ALCHEMY, 3]], [], []] }), 1, 'Charme 1 leiht ein starkes Alchemy: lieber Infiltration');
  assert.equal(platz({ geg: [[['Fighting', 1]], [], []] }), 0, 'nichts zu leihen: Charme 2');
});

test('Charme 1 leiht Alchemy, wenn bezahlbar, sonst Leadership', () => {
  const leihe = (gold) => L.ziel(lage({ gold, geg: [[[ALCHEMY, 2]], [[LEADERSHIP, 2]], []] }), 0, { validTargets: [{ id: 'a', type: 'ability', owner: 1, heroIdx: 0, slotIdx: 0, cardName: ALCHEMY }, { id: 'l', type: 'ability', owner: 1, heroIdx: 1, slotIdx: 0, cardName: LEADERSHIP }], config: { title: `${NAMEN[LILLY]} — Charme Lv1`, source: CHARME } });
  assert.deepEqual(leihe(10), ['a']);
  assert.deepEqual(leihe(2), ['l']);
});

test('Stehlen: Potions zuerst; unspielbare Karten fliegen vor eigenen Teilen aus der Hand', () => {
  assert.equal(suche({}, NAMEN[ENIGMA], ['Wheels', 'Elixir of Quickness', 'Fighting']), 'Elixir of Quickness');
  const e = lage({ hand: [CROWN, QUEEN, QUEEN, ARCHITECT] });
  assert.equal(L.antwort(e, 0, { type: 'forceDiscard', title: 'Hand Limit' }).cardName, QUEEN, 'die zweite Queen');
});

test('Wettlauf ums leere Deck: wer hinten liegt, hört mit dem Tausch eins zu eins auf', () => {
  const a = { art: 'heldEffekt', cardName: NAMEN[ENIGMA], heroIdx: ENIGMA }, k = (n) => Array(n).fill('Juice'), w = (o, x) => LP.veto(lage(o), 0, x);   // direkt: Decks nur aus Juice erfüllen `gilt` nicht
  assert.ok(!w({ deck: k(30), gegDeck: k(35) }, a));
  assert.ok(w({ deck: k(8), gegDeck: k(12) }, a));
  assert.ok(!w({ deck: k(8), gegDeck: k(5) }, a), 'der Gegner ist zuerst leer');
  assert.ok(!w({ deck: k(8), gegDeck: k(12) }, { art: 'faehigkeit', cardName: INFIL, heroIdx: LILLY }), 'hier zieht der Gegner mit');
  assert.ok(LP.stehlWert(lage(), 0, 'Golden Ankh') < LP.stehlWert(lage(), 0, 'Magnetic Glove'), 'ohne besiegten Hero nutzlos');
});

test('Divine Gift of Fire wird gesucht, sobald die Queen liegt; Dark Gear nimmt die Creature mit dem besten Ertrag', () => {
  const FIRE = 'Divine Gift of Fire', e = lage({ hand: ['Dark Gear'], gold: 20 }), a = { art: 'artefakt', cardName: 'Dark Gear' };
  assert.equal(suche({ brett: [...LIEGT, [ATTENDANT, ENIGMA, 0]], phase: 4 }, PREMO, [...TEILE, FIRE, SUMMONING]), FIRE);
  assert.ok(L.veto(e, 0, a), 'nichts zu holen');
  ['Fiery Slime', 'Aggressive Town Guard'].forEach((name, s) => { e.cardInstances.push({ id: 900 + s, name, zone: 'support', owner: 1, controller: 1, heroIdx: 0, zoneSlot: s, turnPlayed: 5, counters: {} }); e.gs.players[1].supportZones[0][s] = [name]; });
  assert.ok(!L.veto(e, 0, a)); assert.ok(L.vorrang(e, 0, a) > 0);
  assert.ok(LP.gearZiel(e, 0).w > 24);
});

test('Attendant kommt vor dem Worker neben die Queen und wird dort nicht geopfert', () => {
  const k = (n, o) => vr({ phase: 3, hand: [n], brett: LIEGT, ...o }, { art: 'karte', cardName: n, heroIdx: ALICE });
  assert.ok(k(ATTENDANT) > k(WORKER));
  assert.equal(k(ATTENDANT, { brett: [...LIEGT, [ATTENDANT, ENIGMA, 0]] }), 0);
  assert.equal(suche({ brett: LIEGT, phase: 4 }, PREMO, [...TEILE, 'Divine Gift of Fire']), ATTENDANT);
});
