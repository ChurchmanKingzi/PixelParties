'use strict';
// Spielgestalter 31.12.2026 („Idej Illusions"): Daiyo zuerst auf Fighting 3, Projections nur gegen tödlichen Schaden oder für den Platz von Kogarasu, Elana mischt nach der Action und bekommt jede übrige Ability,
// Eraser Beam gilt dem Carry, Body Swap tauscht Lizbeth, Martyry wirkt Lizbeth, Divinity bleibt auf der Hand, Quetzahuitl beim letzten Hero, Projector nie auf den letzten Platz des Schwerts.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const L = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-idej');

const SCHWERT = 'Idej Sword - Kogarasu', PROJ = 'Idej Projection', PROJECTOR = 'Idej Projector', CHAIN = 'Chain Lightning', AVALANCHE = 'Flame Avalanche', ERASER = 'Eraser Beam', CRIT = 'Critical Strike', QUICK = 'Quick Attack', SWAP = 'Compulsory Body Swap', GIFT = 'Divine Gift of Sacrifice';
const RUNE = 'Frost Rune', FALLE = 'Booby Trap', QUETZA = 'Quetzahuitl, Receiver of Sacrifices', FIGHTING = 'Fighting', PERF = 'Performance', SKA = 'Ska Harpyformer', METAL = 'Metal Harpyformer';
const LIZ = 0, DAIYO = 1, ELANA = 2, NAMEN = ['Lizbeth, the Reaper of the Light', 'Idej Lord Daiyo', 'Elana, the Rocky Rebel'], MAX = [500, 100, 400];
const DREI = [[PROJ, DAIYO, 0], [PROJ, DAIYO, 1], [PROJ, DAIYO, 2]], BEREIT = [[SCHWERT, DAIYO, 0], [PROJ, DAIYO, 1], [PROJ, DAIYO, 2]];
let id = 1;
function lage({ hand = [], hp = MAX, fighting = 1, brett = DREI, gegHp = [400, 400, 400], gegAb = [[], [], []], angelegt = [], phase = 2, deck = [SCHWERT, SCHWERT, FIGHTING, FIGHTING, PERF, CHAIN, 'Divinity'] } = {}) {
  const zonen = () => [0, 1, 2].map(() => [[], [], []]);
  const e = {
    gs: { turn: 7, activePlayer: 0, currentPhase: phase, firstTurnProtectedPlayer: -1, hoptUsed: {}, players: [
      { username: 'CPU', gold: 20, hand: [...hand], mainDeck: deck, discardPile: [], supportZones: zonen(), abilityGivenThisTurn: [0, 1, 2].map(i => angelegt.includes(i)),
        abilityZones: [[['Resistance'], ['Support Magic']], [Array(fighting).fill(FIGHTING), ['Wisdom']], [['Creativity', 'Creativity']]],
        heroes: NAMEN.map((name, i) => ({ name, hp: hp[i], maxHp: MAX[i], atk: i === DAIYO ? 160 : 60, baseAtk: i === DAIYO ? 120 : 60, statuses: {} })) },
      { username: 'Gegner', gold: 0, hand: [], mainDeck: [], discardPile: [], supportZones: zonen(), abilityZones: gegAb, heroes: gegHp.map((h, i) => ({ name: `G${i}`, hp: h, maxHp: 400, statuses: {} })) }] },
    cardInstances: [], _ertragsbuch: [null, {}],
    opponentOf: (pi) => 1 - pi,   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(), zaehltAlsCreature: (c) => getCardDB()[c.name]?.cardType === 'Creature', isOmniImmune: () => false, kreaturWert: () => 60, canAttachAbilityToHero: () => true, getWisdomDiscardCost: () => 0,
    beschwoerungsSchlaf: () => false,
    heroMeetsLevelReq: (pi, hi, cd) => {
      const F = e.gs.players[pi].abilityZones[hi].find(z => z[0] === FIGHTING)?.length || 0, s = e.cardInstances.some(c => c.name === SCHWERT && c.heroIdx === hi);
      return cd.cardType === 'Attack' ? (cd.level || 0) <= F : (cd.level || 0) <= (s ? F : 0);
    },
  };
  brett.forEach(([name, hi, s]) => { e.cardInstances.push({ id: id++, name, zone: 'support', owner: 0, controller: 0, heroIdx: hi, zoneSlot: s, counters: {} }); e.gs.players[0].supportZones[hi][s] = [name]; });
  return e;
}
const v = (o, a) => !!L.veto(lage(o), 0, a);
const ja = (o, pd) => !!L.antwort(lage(o), 0, { type: 'confirm', ...pd })?.confirmed;
const an = (o, n) => [0, 1, 2].filter(i => !v(o, { art: 'faehigkeitAnlegen', cardName: n, heroIdx: i }));
const gegner = [0, 1, 2].map(i => ({ id: `hero-1-${i}`, type: 'hero', owner: 1, heroIdx: i, cardName: `G${i}` })), eigene = [0, 1, 2].map(i => ({ id: `hero-0-${i}`, type: 'hero', owner: 0, heroIdx: i, cardName: NAMEN[i] }));

test('Projections: nur gegen tödlichen Schaden oder für den Platz des Schwerts', () => {
  const p = (d, hp) => ({ title: PROJ, protMeta: { d, hp, pi: 0 } });
  assert.ok(ja({ brett: BEREIT }, p(100, 100)));
  assert.ok(!ja({ brett: BEREIT }, p(60, 100)));
  assert.ok(ja({ hand: [SCHWERT] }, p(50, 100)), 'Kogarasu braucht den Platz');
  assert.ok(!ja({ deck: [CHAIN] }, p(50, 100)), 'kein Schwert mehr im Deck');
});

test('Weg frei: Metal Harpyformer und Quick Attack treffen Daiyo selbst', () => {
  const l = lage({ hand: [SCHWERT, FIGHTING], fighting: 3, brett: [...DREI, [METAL, LIZ, 0]] });
  assert.deepEqual(L.ziel(l, 0, { validTargets: [...gegner, ...eigene], config: { title: METAL } }), ['hero-0-1']);
  assert.deepEqual(L.ziel(l, 0, { validTargets: [...gegner, ...eigene], config: { title: QUICK, baseDamage: 100 } }), ['hero-0-1']);
  const f = lage({ hand: [], fighting: 3, brett: BEREIT, gegHp: [400, 90, 400] });
  assert.deepEqual(L.ziel(f, 0, { validTargets: [...gegner, ...eigene], config: { title: QUICK, baseDamage: 120 } }), ['hero-1-1']);
});

test('Abilities: Daiyo bis Fighting 3, dann Elana, Lizbeth zuletzt', () => {
  assert.deepEqual(an({ hand: [FIGHTING], brett: BEREIT }, FIGHTING), [DAIYO]);
  assert.deepEqual(an({ hand: [FIGHTING], brett: BEREIT, fighting: 3 }, FIGHTING), [ELANA]);
  assert.deepEqual(an({ hand: [FIGHTING], brett: BEREIT, fighting: 3, angelegt: [ELANA] }, FIGHTING), [LIZ]);
  assert.deepEqual(an({ hand: [PERF, FIGHTING], brett: BEREIT }, PERF), [ELANA], 'Fighting kostet Daiyo keine HP');
  assert.deepEqual(an({ hand: [PERF, FIGHTING] }, PERF), [DAIYO], 'Performance macht den Platz frei');
  assert.equal(L.jokerPlatz(lage(), 0, { cardName: PERF, heroIdx: ELANA, kandidaten: [{ zoneSlot: 0 }] }).zoneSlot, 0);
});

test('Elana mischt nach der Action, Quetzahuitl bleibt beim letzten Hero', () => {
  const el = (o) => !v(o, { art: 'heldEffekt', cardName: NAMEN[ELANA], heroIdx: ELANA });
  assert.ok(!el({ hand: [CHAIN], brett: BEREIT, fighting: 3 }));
  assert.ok(el({ hand: [CHAIN], brett: BEREIT, fighting: 3, phase: 4 }));
  assert.ok(el({ hand: [CHAIN], fighting: 1 }), 'Chain Lightning ist noch nicht spielbar');
  assert.ok(!el({ hand: [FIGHTING], brett: BEREIT }), 'erst anlegen');
  assert.ok(!el({ hand: [QUETZA], hp: [0, 0, 200], phase: 4 }));
  assert.ok(el({ hand: [QUETZA], phase: 4 }));
});

test('Eraser Beam, Body Swap, Martyry und Divine Gift of Sacrifice', () => {
  const o = { brett: BEREIT, fighting: 3, gegAb: [[], [['Destruction Magic', 'Destruction Magic', 'Destruction Magic'], ['Wisdom', 'Wisdom']], []] };
  assert.deepEqual(L.ziel(lage(o), 0, { validTargets: [...gegner, ...eigene], config: { title: SWAP } }), ['hero-0-0', 'hero-1-1']);
  assert.equal(L.ziel(lage(o), 0, { validTargets: gegner, config: { title: ERASER } }).length, 1);
  assert.deepEqual(L.ziel(lage(o), 0, { validTargets: eigene, config: { title: 'Martyry' } }), ['hero-0-0']);
  assert.ok(!ja(o, { title: 'Martyry', protMeta: { d: 200, hp: 100, pi: 0 }, message: 'Your Idej Lord Daiyo was targeted by X!' }), 'eine Projection reicht');
  assert.ok(ja({ brett: [] }, { title: 'Martyry', protMeta: { d: 200, hp: 100, pi: 0 }, message: 'Your Idej Lord Daiyo was targeted by X!' }));
  assert.equal(LP.opfer(lage({ brett: BEREIT }), 0), -1);
  assert.equal(LP.opfer(lage({ brett: BEREIT, hp: [500, 100, 90] }), 0), ELANA);
  assert.equal(LP.opfer(lage({ brett: [[SCHWERT, DAIYO, 0]] }), 0), LIZ);
  assert.deepEqual(L.ziel(lage(o), 0, { validTargets: eigene, config: { title: GIFT, description: 'Choose a Hero to receive +500 max HP.' } }), ['hero-0-1']);
});

test('Die Action: der Kill geht vor, Flame Avalanche hält den übrigen Schaden zurück', () => {
  const b = (o) => LP.besteAktion(lage({ brett: BEREIT, fighting: 3, ...o }), 0)?.n;
  assert.equal(b({ hand: [CHAIN, CRIT] }), CHAIN);
  assert.equal(b({ hand: [CHAIN, CRIT], gegHp: [310, 400, 400] }), CRIT);
  assert.equal(b({ hand: [CHAIN, AVALANCHE], gegHp: [150, 140, 400] }), AVALANCHE);
  assert.ok(v({ brett: BEREIT, fighting: 3, hand: [AVALANCHE, QUICK], gegHp: [150, 140, 400] }, { art: 'karte', cardName: QUICK, cardType: 'Attack', heroIdx: DAIYO }));
});

test('Platz, Surprises und Abwurf', () => {
  const pr = { art: 'artefakt', cardName: PROJECTOR };
  assert.ok(v({ hand: [PROJECTOR], brett: DREI.slice(0, 2) }, pr), 'der letzte Platz gehört Kogarasu');
  assert.ok(!v({ hand: [PROJECTOR], brett: BEREIT.slice(0, 2) }, pr));
  assert.ok(v({ hand: [SKA] }, { art: 'karte', cardName: SKA, cardType: 'Creature', heroIdx: DAIYO }));
  const s = (n, hi, o) => !v({ brett: BEREIT, fighting: 3, ...o }, { art: 'ueberraschung', cardName: n, heroIdx: hi });
  assert.ok(s(RUNE, DAIYO, { hand: [RUNE] }) && !s(RUNE, LIZ, { hand: [RUNE] }));
  assert.ok(!s(FALLE, DAIYO, { hand: [RUNE, FALLE] }) && s(FALLE, DAIYO, { hand: [FALLE] }));
  const w = (n, o = {}) => LP.handWert(lage(o), 0, n);
  assert.ok(w('Divinity') > w(ERASER) && w(SCHWERT, { brett: BEREIT }) < w(QUICK));
});
