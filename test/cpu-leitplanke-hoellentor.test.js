'use strict';
// Spielgestalter 31.12.2026 („Gates to Hell"): Mizune zuerst auf Summoning Magic 3, Ska nie zu ihr, Mizune wirft offene Kamele ab und lässt Defending the Gate liegen, Flame Avalanche bei genau
// einem bereiten Tor, Potions nach Rang (nur zwei je Zug), Divine Gift nur für Tore, Adventurousness nie statt eines Tores.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const L = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-hoellentor');

const TOR = "Demon's Gate", TACKLE = 'Phoenix Tackle', CHAIN = 'Chain Lightning', AVALANCHE = 'Flame Avalanche', SKA = 'Ska Harpyformer', KAMEL = 'Pure Advantage Camel', WACHE = 'Defending the Gate', SM = 'Summoning Magic', PERF = 'Performance';
const PRESSED = 'Pressed Skill', BOTTLE = 'Monster in a Bottle', MAGPOT = 'Magnetic Potion', ACID = 'Acid Vial';
const NICOLAS = 0, MIZUNE = 1, SEMI = 2, NAMEN = ['Nicolas, the Hidden Alchemist', 'Silent Water Mizune', 'Treasure Huntress Semi'];
const DREI = { [MIZUNE]: { 'Magic Arts': 1, [SM]: 3 } }, ZWEI = { [MIZUNE]: { 'Magic Arts': 1, [SM]: 2 } };
let id = 1;
function lage({ hand = [], brett = [], geg = [], sur = [], ab = {}, phase = 2, hp = [400, 400, 400], gegHp = [400, 400, 400], ablage = [], angelegt = [], deck, hopt = {} } = {}) {
  const zonen = () => [0, 1, 2].map(() => [[], [], []]), start = [{ Alchemy: 2 }, { 'Magic Arts': 1, [SM]: 1 }, { Adventurousness: 2 }].map((s, i) => ab[i] || s);
  const e = {
    gs: { turn: 7, activePlayer: 0, currentPhase: phase, firstTurnProtectedPlayer: -1, hoptUsed: { ...hopt }, players: [
      { username: 'CPU', gold: 10, hand: [...hand], mainDeck: deck || [TOR, TOR, TOR, SKA, SM, PERF, CHAIN, CHAIN, TACKLE, TACKLE, AVALANCHE, WACHE], potionDeck: [], discardPile: [...ablage], supportZones: zonen(), abilityGivenThisTurn: [0, 1, 2].map(i => angelegt.includes(i)),
        abilityZones: start.map(s => Object.entries(s).map(([n, k]) => Array(k).fill(n))), heroes: NAMEN.map((name, i) => ({ name, hp: hp[i], maxHp: 400, statuses: {} })) },
      { username: 'Gegner', hand: [], mainDeck: [], discardPile: [], supportZones: zonen(), abilityZones: [[], [], []], heroes: gegHp.map((h, i) => ({ name: `G${i}`, hp: h, maxHp: 400, statuses: {} })) }] },
    cardInstances: [], _ertragsbuch: [null, {}],
    opponentOf: (pi) => 1 - pi,   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(), getEffectiveCardData: (c) => getCardDB()[c.name], zaehltAlsCreature: () => true, isOmniImmune: () => false, kreaturWert: () => 60,
    beschwoerungsSchlaf: (c) => c.turnPlayed === 7, heroHoptKey: (n, pi) => `hero:${n}:${pi}`, canAttachAbilityToHero: () => true,
    heroMeetsLevelReq: (pi, hi, cd) => (cd.level || 0) <= (e.gs.players[pi].abilityZones[hi].find(z => z[0] === SM)?.length || 0),
  };
  const leg = (seite, [name, hi, s, leben, neu]) => { e.cardInstances.push({ id: id++, name, zone: 'support', owner: seite, controller: seite, heroIdx: hi, zoneSlot: s, turnPlayed: neu ? 7 : 5, counters: leben ? { currentHp: leben } : {} }); e.gs.players[seite].supportZones[hi][s] = [name]; };
  brett.forEach(b => leg(0, b)); geg.forEach(b => leg(1, b));
  sur.forEach(([name, hi]) => e.cardInstances.push({ id: id++, name, zone: 'surprise', owner: 0, controller: 0, heroIdx: hi, faceDown: true, counters: {} }));
  return e;
}
const v = (o, a) => !!L.veto(lage(o), 0, a);
const galerie = (title, namen) => ({ type: 'cardGallery', title, cards: namen.map(name => ({ name, source: 'deck' })) });

test('Summoning Magic: erst Mizune bis Stufe 3, dann ein zweiter Hero', () => {
  const an = (o) => [0, 1, 2].filter(i => !v(o, { art: 'faehigkeitAnlegen', cardName: SM, heroIdx: i }));
  assert.deepEqual(an({ hand: [SM] }), [MIZUNE]);
  assert.deepEqual(an({ hand: [SM], ab: ZWEI, angelegt: [MIZUNE] }), [], 'die Kopie bleibt für Mizune liegen');
  assert.equal(an({ hand: [SM, SM, SM], ab: ZWEI, angelegt: [MIZUNE] }).length, 1);
  assert.equal(an({ hand: [SM], ab: DREI }).includes(MIZUNE), false);
  const joker = L.jokerPlatz(lage(), 0, { cardName: PERF, heroIdx: MIZUNE, kandidaten: [{ zoneSlot: 0 }, { zoneSlot: 1 }] });
  assert.equal(joker.zoneSlot, 1);
});

test('Ska und Kamel kommen nie zu Mizune, das Tor immer', () => {
  const a = (n, i) => ({ art: 'karte', cardName: n, cardType: 'Creature', heroIdx: i, zusatz: true });
  assert.ok(v({ hand: [SKA] }, a(SKA, MIZUNE)));
  assert.ok(!v({ hand: [SKA] }, a(SKA, LP.nebenWirt(lage(), 0, SKA))));
  assert.ok(!v({ hand: [TOR], ab: DREI }, a(TOR, MIZUNE)));
  assert.ok(v({ hand: [TOR], ab: { ...DREI, [SEMI]: { [SM]: 3 } } }, a(TOR, SEMI)));
  assert.ok(v({ hand: [TOR], ab: DREI, phase: 3 }, { art: 'karte', cardName: 'Adventurousness', cardType: 'AbilityAction', heroIdx: SEMI }));
  assert.ok(!v({ hand: [TOR] , phase: 3 }, { art: 'karte', cardName: 'Adventurousness', cardType: 'AbilityAction', heroIdx: SEMI }));
});

test('Mizune: offenes Kamel ja, verdecktes nein, Defending the Gate nur in der Not', () => {
  const eff = (o) => !v(o, { art: 'heldEffekt', cardName: NAMEN[MIZUNE], heroIdx: MIZUNE }), T = [[TOR, MIZUNE, 0]], H = [SM, CHAIN, TACKLE];
  assert.ok(eff({ hand: H, brett: [...T, [KAMEL, SEMI, 0]] }));
  assert.ok(!eff({ hand: H, brett: T, sur: [[KAMEL, SEMI]] }));
  assert.ok(!eff({ hand: H, brett: [[TOR, MIZUNE, 0, 200]], sur: [[WACHE, MIZUNE]] }));
  assert.ok(eff({ hand: [...H, WACHE], brett: T, sur: [[WACHE, MIZUNE]] }), 'eine zweite Kopie rückt nach');
  assert.ok(eff({ hand: [], brett: T, sur: [[WACHE, MIZUNE]] }));
  const alt = lage({ hand: H, brett: T, sur: [[WACHE, MIZUNE]] });
  alt.cardInstances[0].turnPlayed = 3;
  assert.ok(!L.veto(alt, 0, { art: 'heldEffekt', cardName: NAMEN[MIZUNE], heroIdx: MIZUNE }), 'der Gegner lässt die Tore in Ruhe');
});

test('ein bereites Tor: Flame Avalanche; zwei Tore: erst die anderen Spells', () => {
  const plan = (o) => LP.zauberPlan(lage(o), 0)?.spell, alle = [CHAIN, TACKLE, AVALANCHE];
  assert.equal(plan({ hand: alle, brett: [[TOR, 1, 0]] }), AVALANCHE);
  assert.notEqual(plan({ hand: alle, brett: [[TOR, 1, 0], [TOR, 1, 1]] }), AVALANCHE);
  assert.equal(plan({ hand: [AVALANCHE], brett: [[TOR, 1, 0], [TOR, 1, 1]] }), AVALANCHE);
  assert.equal(plan({ hand: alle, brett: [[TOR, 1, 0]], gegHp: [300, 400, 400] }), TACKLE, 'ein sicherer Hero-Kill geht vor');
  assert.equal(plan({ hand: alle, brett: [[TOR, 1, 0, null, true]] }), undefined, 'frisch beschworen');
});

test('Phoenix Tackle nimmt das Tor mit den meisten HP', () => {
  const e = lage({ hand: [TACKLE], brett: [[TOR, 1, 0, 100], [TOR, 1, 1, 250]], gegHp: [300, 400, 400] }), plan = LP.zauberPlan(e, 0);
  assert.equal(LP.naechstesTor(e, 0, plan).zoneSlot, 1);
  const wahl = L.antwort(e, 0, { type: 'handPick', title: TOR, eligibleIndices: [0] });
  assert.equal(wahl.selectedCards[0].cardName, TACKLE);
  const ziele = [0, 1, 2].map(i => ({ id: `h${i}`, type: 'hero', owner: 1, heroIdx: i }));
  assert.deepEqual(L.ziel(e, 0, { validTargets: ziele, config: { title: TACKLE } }), ['h0']);
});

test('Potions: Pressed Skill nur zuerst, wenn es freischaltet; Monster in a Bottle nur für ein Tor', () => {
  const r = (n, o) => LP.trankRang(lage(o), 0, n);
  assert.ok(r(PRESSED, { hand: [TOR], ab: ZWEI }) > r(MAGPOT, { hand: [TOR], ab: ZWEI }));
  assert.ok(r(PRESSED, { hand: [TOR], ab: DREI }) < r(ACID, { hand: [TOR], ab: DREI }));
  assert.ok(r(BOTTLE, { hand: [TOR], ab: DREI }) > r(MAGPOT, { hand: [TOR], ab: DREI }));
  assert.ok(r(BOTTLE, { ablage: [TOR], ab: DREI }) > 0);
  assert.equal(r(BOTTLE, { hand: [KAMEL], ab: DREI }), 0);
  assert.ok(r(MAGPOT, {}) > r(ACID, {}));
  assert.equal(r(ACID, { hand: [ACID, AVALANCHE], brett: [[TOR, 1, 0]] }), 0, 'Avalanche braucht den ersten Schaden des Zuges');
});

test('Suche: Tore, solange beschwörbar; ohne Beschwörer am Anfang Ska', () => {
  const c = (o) => L.antwort(lage(o), 0, galerie('Cute Cheese', [TOR, SKA, KAMEL])).cardName, m = (o) => L.antwort(lage(o), 0, galerie(MAGPOT, [TOR, SM, CHAIN, AVALANCHE, WACHE, PRESSED])).cardName;
  assert.equal(c({ ab: DREI, brett: [[TOR, 1, 0]] }), TOR);
  assert.equal(c({}), SKA);
  assert.equal(m({ ab: DREI }), TOR);
  assert.equal(m({ hand: [TOR], ab: ZWEI }), SM);
  assert.ok([CHAIN, AVALANCHE].includes(m({ ab: DREI, brett: [[TOR, 1, 0]] })));
});

test('Divine Gift of the Guardian nur für Tore', () => {
  const g = (o) => L.antwort(lage(o), 0, { type: 'confirm', title: 'Divine Gift of the Guardian' }).confirmed;
  assert.equal(g({ brett: [[SKA, 0, 0]] }), false);
  assert.equal(g({ brett: [[TOR, 1, 0]] }), true);
});

test('Magic Lamp verlangt genau drei Karten', () => {
  const src = require('node:fs').readFileSync(require.resolve('../cards/effects/magic-lamp.js'), 'utf-8');
  assert.match(src, /validCounts: \[3\]/);
  assert.equal(L.antwort(lage({ ab: DREI }), 0, { ...galerie('Magic Lamp', [TOR, ACID, CHAIN, AVALANCHE, WACHE]), type: 'cardGalleryMulti' }).selectedCards.length, 3);
});
