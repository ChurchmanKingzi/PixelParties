'use strict';
// Spielgestalter 1.1.2027 („Join our Cult!"): Klaus wirkt, dann liegt eine Creature. Decay Magic und Performance zuerst auf Klaus, immer ein Decay-Spell als Action, The Master's Plan gegen Action-Karten und
// Such-/Zieh-Effekte, Crimson Web zu Klaus, Alchemy als erste Suche, Creatures und eine Reaction bleiben auf der Hand, Golden Ankh nur für einen sofortigen Nutzen.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const L = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-klaus');
const Ertrag = require('../cards/effects/_ertragsbuch');

const PLAN = "The Master's Plan", WEB = 'Crimson Web', ZONE = 'Forbidden Zone', FORGET = 'Divine Gift of Forgetting', GRAB = 'Icy Grave', JIGGLES = 'Mr. Jiggles', HARE = 'Haressassin', COSMIC = 'Cosmic Skeleton';
const DECAY = 'Decay Magic', PERF = 'Performance', SM = 'Summoning Magic', ALCHEMY = 'Alchemy', LEAD = 'Leadership', WHEELS = 'Wheels', GLOVE = 'Magnetic Glove', ANKH = 'Golden Ankh';
const THARX = 0, KLAUS = 1, INGO = 2, NAMEN = ['Tharx, the Never-Losing General', 'Klaus, the Cult Leader', 'Ingo, Investor of Evil'], MAX = [450, 400, 400];
const DECK = [...Array(8).fill(DECAY), ...Array(4).fill(PLAN), ...Array(4).fill(WEB), ZONE, ZONE, FORGET, GRAB, GRAB, ...Array(4).fill(JIGGLES), ...Array(4).fill(HARE), ...Array(4).fill(COSMIC), ALCHEMY, ALCHEMY, PERF, LEAD, WHEELS, GLOVE];
let id = 1;
/** `brett`: [Name, Hero, Platz, frisch?] */
function lage({ hand = [], hp = MAX, decay = 1, sm = 1, alchemy = 0, brett = [], gegHp = [400, 400, 400], gegAb = [[], [], []], gegHeroes = ['Alice, the Puppeteer Girl', 'Kit, the Shark Researcher', 'Layn, Defender of Deri'], angelegt = [], phase = 2, deck = DECK, genutzt = [], kette = [], decayIngo = 0 } = {}) {
  const zonen = () => [0, 1, 2].map(() => [[], [], []]);
  const e = {
    chain: kette.map(cardName => ({ cardName, owner: 1 })),
    gs: { turn: 7, activePlayer: 0, currentPhase: phase, firstTurnProtectedPlayer: -1, hoptUsed: Object.fromEntries(genutzt.map(k => [k, 7])), players: [
      { username: 'CPU', gold: 20, hand: [...hand], mainDeck: [...deck], discardPile: [], supportZones: zonen(), surpriseZones: [[], [], []], abilityGivenThisTurn: [0, 1, 2].map(i => angelegt.includes(i)),
        abilityZones: [[[LEAD, LEAD], Array(alchemy).fill(ALCHEMY), []], [Array(decay).fill(DECAY), [SM], []], [Array(sm).fill(SM), ['Wealth'], Array(decayIngo).fill(DECAY)]],
        heroes: NAMEN.map((name, i) => ({ name, hp: hp[i], maxHp: MAX[i], statuses: {} })) },
      { username: 'Gegner', gold: 0, hand: [], mainDeck: [], discardPile: [], supportZones: zonen(), abilityZones: gegAb, heroes: gegHp.map((h, i) => ({ name: gegHeroes[i], hp: h, maxHp: 400, statuses: {} })) }] },
    cardInstances: [], _ertragsbuch: [null, {}],
    opponentOf: (pi) => 1 - pi,   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(), getEffectiveCardData: () => null, zaehltAlsCreature: (c) => getCardDB()[c.name]?.cardType === 'Creature', isOmniImmune: () => false, kreaturWert: () => 60, canAttachAbilityToHero: () => true, canReviveHero: () => true, heroHoptKey: (n) => n,
    heroMeetsLevelReq: (pi, hi, cd) => (e.gs.players[pi].abilityZones[hi].find(z => z[0] === cd.spellSchool1)?.length || 0) >= (cd.level || 0),   // stufe-ok: Attrappe
  };
  brett.forEach(([name, hi, s, frisch]) => { e.cardInstances.push({ id: id++, name, zone: 'support', owner: 0, controller: 0, heroIdx: hi, zoneSlot: s, turnPlayed: frisch ? 7 : 5, counters: {} }); e.gs.players[0].supportZones[hi][s] = [name]; });
  return e;
}
const v = (o, a) => !!L.veto(lage(o), 0, a);
const an = (o, n) => [0, 1, 2].filter(i => !v(o, { art: 'faehigkeitAnlegen', cardName: n, heroIdx: i }));
const spell = (n, heroIdx) => ({ art: 'karte', cardName: n, cardType: 'Spell', heroIdx });
const creature = (n, heroIdx) => ({ art: 'karte', cardName: n, cardType: 'Creature', heroIdx });
const galerie = (o, title, namen) => L.antwort(lage(o), 0, { type: 'cardGallery', title, cards: namen.map(name => ({ name, source: 'deck' })) })?.cardName;

test('Decay Magic und Performance: erst Klaus bis Stufe 3, danach Summoning Magic für Ingo', () => {
  assert.deepEqual(an({ hand: [DECAY] }, DECAY), [KLAUS]);
  assert.deepEqual(an({ hand: [DECAY], angelegt: [KLAUS] }, DECAY), [], 'die Kopie wartet auf Klaus');
  assert.deepEqual(an({ hand: [PERF], decay: 2 }, PERF), [KLAUS], 'ohne Decay Magic zählt Performance als Decay Magic');
  assert.deepEqual(an({ hand: [PERF, DECAY], decay: 1 }, PERF), [], 'beide werden für Klaus gebraucht');
  assert.deepEqual(an({ hand: [PERF, DECAY], decay: 2 }, PERF), [INGO], 'Klaus ist versorgt');
  assert.deepEqual(an({ hand: [PERF], decay: 3 }, PERF), [INGO]);
  assert.deepEqual(an({ hand: [PERF, JIGGLES], decay: 2, angelegt: [KLAUS] }, PERF), [INGO], 'sonst fiele die Action dieses Zuges aus');
  assert.deepEqual(an({ hand: [DECAY], decay: 3 }, DECAY), [INGO]);
  assert.deepEqual(an({ hand: [ALCHEMY] }, ALCHEMY), [THARX]);
  assert.ok(L.vorrang(lage({ hand: [PERF], decay: 2 }), 0, { art: 'faehigkeitAnlegen', cardName: PERF, heroIdx: KLAUS }) > 0);
});

test('Action: immer ein Decay-Spell mit Klaus, erst dann eine Creature', () => {
  const o = { hand: [GRAB, COSMIC, JIGGLES], decay: 2, phase: 3, sm: 2 };
  assert.ok(L.vorrang(lage(o), 0, spell(GRAB, KLAUS)) > L.vorrang(lage(o), 0, creature(JIGGLES, INGO)));
  assert.ok(v({ ...o, decayIngo: 2 }, spell(GRAB, INGO)), 'nur Klaus legt dabei eine Creature');
  const w = (hand, c) => L.vorrang(lage({ hand, decay: 2, phase: 3, sm: 2 }), 0, c);
  assert.ok(w([GRAB, JIGGLES], creature(JIGGLES, INGO)) > w([GRAB, JIGGLES], spell(GRAB, KLAUS)), 'Icy Grave allein bringt keine Creature');
  assert.equal(LP.klausGuss(lage({ hand: [ZONE, GRAB, JIGGLES], decay: 3 }), 0).n, ZONE);
  assert.equal(LP.klausGuss(lage({ hand: [ZONE, PLAN], decay: 2 }), 0), null);
});

test("Klaus' letzte freie Zone gehört dem Platzieren; Cosmic Skeleton braucht eine Zauberschule", () => {
  const voll = [[HARE, KLAUS, 0], [HARE, KLAUS, 1]];
  assert.ok(v({ hand: [COSMIC], brett: voll, decayIngo: 1 }, creature(COSMIC, KLAUS)));
  assert.ok(!v({ hand: [COSMIC], decayIngo: 1 }, creature(COSMIC, KLAUS)));
  assert.ok(v({ hand: [COSMIC] }, creature(COSMIC, INGO)), 'Ingo hat keine Zauberschule');
});

test("The Master's Plan: Action-Karten und Such-/Zieh-Effekte, keine Abilities", () => {
  const ja = (n) => !!L.antwort(lage({ kette: [n] }), 0, { type: 'confirm', title: PLAN, showCard: n })?.confirmed;
  for (const n of ['Chain Lightning', 'Aggressive Town Guard', WHEELS, 'Cute Cheese', 'Magnetic Potion', 'Elixir of Quickness']) assert.ok(ja(n), n);
  for (const n of [LEAD, DECAY, 'Beer', 'Shield of Life']) assert.ok(!ja(n), n);
});

test('Crimson Web liegt bei Klaus und löst aus', () => {
  assert.ok(v({ hand: [WEB] }, { art: 'ueberraschung', cardName: WEB, heroIdx: THARX }));
  assert.ok(!v({ hand: [WEB] }, { art: 'ueberraschung', cardName: WEB, heroIdx: KLAUS }));
  assert.ok(L.antwort(lage(), 0, { type: 'confirm', title: WEB }).confirmed);
});

test('Suche: Alchemy, solange keine da ist, dann was Klaus fehlt; Klaus legt Mr. Jiggles vor Haressassin', () => {
  assert.equal(galerie({ hand: [COSMIC] }, GLOVE, [ALCHEMY, DECAY, ZONE, JIGGLES]), ALCHEMY);
  assert.equal(galerie({ hand: [] }, GLOVE, [ALCHEMY, DECAY, COSMIC, JIGGLES]), COSMIC, 'die Action fehlt');
  assert.equal(galerie({ hand: [ZONE], decay: 3 }, GLOVE, [ALCHEMY, COSMIC, JIGGLES]), JIGGLES, 'die Ladung für Forbidden Zone');
  assert.equal(galerie({ hand: [JIGGLES], decay: 3 }, GLOVE, [ALCHEMY, ZONE, COSMIC]), ZONE);
  assert.equal(galerie({ hand: [COSMIC], alchemy: 1 }, GLOVE, [ALCHEMY, DECAY, JIGGLES]), DECAY);
  assert.equal(galerie({}, NAMEN[KLAUS], [COSMIC, HARE, JIGGLES]), JIGGLES);
  assert.equal(L.antwort(lage(), 0, { type: 'optionPicker', title: WHEELS, options: [{ id: 'draw3' }, { id: 'draw4' }] }).optionId, 'draw4');
});

test('Leadership: zwei Creatures und eine Reaction bleiben auf der Hand', () => {
  const F = { decay: 3, alchemy: 1, angelegt: [0, 1, 2], hand: [JIGGLES, HARE, COSMIC, COSMIC, PLAN, PLAN, ANKH] };
  const w = L.antwort(lage(F), 0, { type: 'handPick', title: 'Leadership Lv3', maxSelect: 5, eligibleIndices: [0, 1, 2, 3, 4, 5, 6] }).selectedCards.map(c => c.cardName);
  assert.ok(!w.includes(JIGGLES) && w.filter(n => n === COSMIC).length === 1, 'eine beschwörbare und die beste zum Platzieren bleiben');
  assert.equal(w.filter(n => n === PLAN).length, 1);
  assert.ok(w.includes(ANKH) && w.includes(HARE));
});

test('Fehlt die Action, wird danach gegraben: Cute Cheese holt eine beschwörbare Creature, überzählige Level-2-Creatures gehen zurück', () => {
  assert.equal(galerie({ hand: [JIGGLES, HARE], alchemy: 1 }, 'Cute Cheese', [JIGGLES, HARE, COSMIC]), COSMIC);
  assert.equal(galerie({ hand: [ZONE], decay: 3, alchemy: 1 }, 'Cute Cheese', [JIGGLES, HARE, COSMIC]), JIGGLES);
  const w = L.antwort(lage({ hand: [JIGGLES, HARE, JIGGLES, PLAN], angelegt: [0, 1, 2] }), 0, { type: 'handPick', title: 'Leadership Lv2', maxSelect: 3, eligibleIndices: [0, 1, 2, 3] }).selectedCards.map(c => c.cardName);
  assert.equal(w.length, 2);
  assert.ok(!w.includes(PLAN));
  const l = { art: 'faehigkeit', cardName: LEAD, heroIdx: THARX }, F = { hand: [ANKH, ANKH], angelegt: [0, 1, 2], brett: [[HARE, INGO, 0]] };
  assert.ok(v(F, l), 'erst zieht Tharx');
  assert.ok(!v({ ...F, genutzt: [NAMEN[THARX]] }, l));
});

test('Gold: Alchemy wartet, solange Cute Cheese die Action holt', () => {
  const a = { art: 'faehigkeit', cardName: ALCHEMY, heroIdx: THARX }, mit = (o, gold) => { const e = lage({ alchemy: 1, ...o }); e.gs.players[0].gold = gold; return !!L.veto(e, 0, a); };
  assert.ok(mit({ hand: ['Cute Cheese', JIGGLES] }, 8));
  assert.ok(!mit({ hand: ['Cute Cheese', JIGGLES] }, 12), 'für beides reicht es');
  assert.ok(!mit({ hand: ['Cute Cheese', COSMIC, JIGGLES] }, 8), 'die Action ist da');
  assert.ok(mit({ hand: [WHEELS, COSMIC, JIGGLES] }, 16));
  assert.ok(!mit({ hand: [WHEELS, COSMIC, JIGGLES] }, 8), 'Wheels ist ohnehin zu teuer');
  assert.ok(!mit({ hand: [WHEELS, COSMIC, JIGGLES], genutzt: ['wheels:0'] }, 16), 'Wheels nur einmal je Zug');
});

test('Golden Ankh: Klaus nur mit etwas zum Wirken, Tharx nur für mehrere Karten', () => {
  const tot = [450, 0, 400];
  assert.equal(LP.ankhHeld(lage({ hand: [ANKH, ZONE], hp: tot, decay: 3 }), 0), KLAUS);
  assert.equal(LP.ankhHeld(lage({ hand: [ANKH, ZONE], hp: tot, decay: 2 }), 0), -1);
  assert.equal(LP.ankhHeld(lage({ hand: [ANKH, JIGGLES], hp: tot, decay: 3 }), 0), -1);
  assert.equal(LP.ankhHeld(lage({ hand: [ANKH], hp: [0, 400, 400], brett: [[HARE, INGO, 0], [JIGGLES, INGO, 1]] }), 0), THARX);
  assert.equal(LP.ankhHeld(lage({ hand: [ANKH], hp: [0, 400, 400], brett: [[HARE, INGO, 0]] }), 0), -1);
});

test('Ertragsbuch: Performance zählt als die Ability darunter, eine unbenutzte Schule nach den Karten des Decks, Gold und Karten nach ihrem Ertrag', () => {
  const wert = (zone, top, deck = []) => {
    const e = lage({ gegAb: [[zone], [], []] });
    e.gs.players[1].mainDeck = deck;
    return Ertrag.verlust(e, { name: top, zone: 'ability', owner: 1, controller: 1, heroIdx: 0, zoneSlot: 0, counters: {} });
  };
  const D = [...Array(6).fill('Chain Lightning'), ...Array(14).fill(JIGGLES)], LV = getCardDB()['Chain Lightning'].level, DM = getCardDB()['Chain Lightning'].spellSchool1, voll = Array(LV).fill(DM);
  assert.ok(wert(voll, DM, D) > wert(voll, DM, Array(20).fill(JIGGLES)) + 30, 'ohne die Stufe sind sechs Karten tot');
  assert.equal(wert([...voll.slice(0, -1), PERF], PERF, D), wert(voll, DM, D), 'Performance ist dieselbe Stufe');
  assert.ok(wert(['Wealth', 'Wealth'], 'Wealth') > wert(['Toughness', 'Toughness'], 'Toughness'));
  assert.ok(wert([LEAD, LEAD, LEAD], LEAD) > wert([LEAD, LEAD], LEAD) + 20, 'erst Stufe 3 bringt eine Karte mehr');
});
