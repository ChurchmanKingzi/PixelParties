'use strict';
// Spielgestalter 31.12.2026 („Steam Dwarf Mines"): Dragon Pilot vor jedem Abwurf und nach Alices Schuss, nie ein Exterminator als Opfer, Engineer tauscht sich gegen den Piloten, Exterminator ist die beste Action,
// Magenta wirft Glass of Marbles ab und schickt Mystery Box, Bottled-Kette bis zum Ende, Leadership bis Stufe 3, danach Performance für Ska.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const L = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-steamdwarfs');

const PILOT = 'Steam Dwarf Dragon Pilot', EXT = 'Steam Dwarf Exterminator', ENG = 'Steam Dwarf Engineer', MINER = 'Steam Dwarf Miner', DIVER = 'Steam Dwarf Diver', BREWER = 'Steam Dwarf Brewer';
const SKA = 'Ska Harpyformer', GUARD = 'Aggressive Town Guard', CHEESE = 'Cute Cheese', GLASS = 'Glass of Marbles', BOX = 'Mystery Box', ANKH = 'Golden Ankh', FLAME = 'Bottled Flame', JUICE = 'Juice';
const LEAD = 'Leadership', PERF = 'Performance', SM = 'Summoning Magic';
const MAGENTA = 0, LAYN = 1, ALICE = 2, NAMEN = ['Cute Nerd Magenta', 'Layn, Defender of Deri', 'Alice, the Puppeteer Girl'], MAX = [350, 550, 400];
const DECK = [PILOT, PILOT, PILOT, PILOT, EXT, EXT, EXT, ENG, MINER, MINER, MINER, DIVER, DIVER, DIVER, SKA, GUARD, BOX, BOX, GLASS, LEAD, LEAD, PERF, SM, SM, JUICE];
let id = 1;
/** `brett`: [Name, Hero, Platz, HP, frisch?] */
function lage({ hand = [], hp = MAX, leader = 1, brett = [], gegHand = [], gegHp = [400, 400, 400], gegBrett = [], angelegt = [], phase = 2, deck = DECK, genutzt = [], sm = [1, 1, 1], beschworen = 0 } = {}) {
  const zonen = () => [0, 1, 2].map(() => [[], [], []]);
  const e = {
    gs: { turn: 7, activePlayer: 0, currentPhase: phase, firstTurnProtectedPlayer: -1, hoptUsed: Object.fromEntries(genutzt.map(k => [k, 7])), players: [
      { username: 'CPU', gold: 20, hand: [...hand], mainDeck: [...deck], discardPile: [], supportZones: zonen(), abilityGivenThisTurn: [0, 1, 2].map(i => angelegt.includes(i)), _creaturesSummonedThisTurn: beschworen,
        abilityZones: [[['Charme'], ['Creativity'], Array(sm[0]).fill(SM)], [Array(leader).fill(LEAD), ['Toughness'], Array(sm[1]).fill(SM)], [['Destruction Magic'], Array(sm[2]).fill(SM)]],
        heroes: NAMEN.map((name, i) => ({ name, hp: hp[i], maxHp: MAX[i], statuses: {} })) },
      { username: 'Gegner', gold: 0, hand: [...gegHand], mainDeck: [], discardPile: [], supportZones: zonen(), abilityZones: [[], [], []], heroes: gegHp.map((h, i) => ({ name: `G${i}`, hp: h, maxHp: 400, statuses: {} })) }] },
    cardInstances: [], _ertragsbuch: [null, {}],
    opponentOf: (pi) => 1 - pi,   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(), zaehltAlsCreature: (c) => getCardDB()[c.name]?.cardType === 'Creature', isOmniImmune: () => false, kreaturWert: () => 60, canAttachAbilityToHero: () => true, canReviveHero: () => true,
    heroHoptKey: (n) => n, heroMeetsLevelReq: () => true,
    creatureEffectStillAvailable: (c) => c.turnPlayed !== 7 && !c.genutzt && [EXT, ENG, DIVER, BREWER, SKA, GUARD].includes(c.name),
    getSacrificableCreatures: (pi) => e.cardInstances.filter(c => c.controller === pi).map(inst => ({ inst, cardName: inst.name, maxHp: inst.counters.maxHp, level: getCardDB()[inst.name].level || 0, hasLevel: true })),   // stufe-ok: Attrappe
  };
  const legen = (l, owner) => l.forEach(([name, hi, s, h = 150, frisch = false, genutztC = false]) => { e.cardInstances.push({ id: id++, name, zone: 'support', owner, controller: owner, heroIdx: hi, zoneSlot: s, turnPlayed: frisch ? 7 : 5, genutzt: genutztC, counters: { maxHp: h, currentHp: h } }); e.gs.players[owner].supportZones[hi][s] = [name]; });
  legen(brett, 0); legen(gegBrett, 1);
  return e;
}
const v = (o, a) => !!L.veto(lage(o), 0, a);
const an = (o, n) => [0, 1, 2].filter(i => !v(o, { art: 'faehigkeitAnlegen', cardName: n, heroIdx: i }));
const pilot = { art: 'karte', cardName: PILOT, cardType: 'Creature', heroIdx: 0, zusatz: true };
const galerie = (o, title, namen) => L.antwort(lage(o), 0, { type: 'cardGallery', title, cards: namen.map(name => ({ name, source: 'deck' })) })?.cardName;
const GESCHOSSEN = [NAMEN[ALICE]];
const ZWEI = [[SKA, 0, 0], [GUARD, 0, 1, 150, false, true], [EXT, 1, 0]];

test('Dragon Pilot: Opfer sind die entbehrlichsten Creatures, nie Exterminator oder Pilot, nichts Frisches', () => {
  assert.deepEqual(LP.opferSatz(lage({ brett: ZWEI }), 0).map(c => c.name).sort(), [GUARD, SKA].sort());
  assert.equal(LP.opferSatz(lage({ brett: [[EXT, 0, 0], [PILOT, 0, 1, 250], [SKA, 0, 2]] }), 0), null);
  assert.equal(LP.opferSatz(lage({ brett: [[SKA, 0, 0], [GUARD, 0, 1, 150, true]] }), 0), null);
  assert.equal(LP.opferSatz(lage({ brett: [[SKA, 0, 0], [GUARD, 0, 1, 140]] }), 0), null, '290 HP reichen nicht');
});

test('Dragon Pilot: erst Alice und die Effekte der Opfer, erst die Gratis-Creature, nie als Action', () => {
  assert.ok(v({ hand: [PILOT], brett: ZWEI }, pilot), 'Alice schießt zuerst');
  assert.ok(!v({ hand: [PILOT], brett: ZWEI, genutzt: GESCHOSSEN }, pilot));
  assert.ok(v({ hand: [PILOT], brett: [[SKA, 0, 0], [GUARD, 0, 1]], genutzt: GESCHOSSEN }, pilot), 'Town Guard schießt vorher');
  assert.ok(v({ hand: [PILOT, SKA], brett: ZWEI, genutzt: GESCHOSSEN }, pilot), 'Ska zählt nur als erste Creature gratis');
  assert.ok(!v({ hand: [PILOT, SKA], brett: ZWEI, genutzt: GESCHOSSEN, beschworen: 1 }, pilot));
  assert.ok(v({ hand: [PILOT], brett: ZWEI, genutzt: GESCHOSSEN, phase: 3 }, pilot));
  assert.ok(L.vorrang(lage({ hand: [PILOT], brett: ZWEI, genutzt: GESCHOSSEN }), 0, pilot) > 0);
});

test('Opferwahl im Spiel: genau der billigste Satz, sonst Abbruch', () => {
  const e = lage({ brett: [[MINER, 0, 0], [SKA, 0, 1], [GUARD, 0, 2], [EXT, 1, 0]] });
  const t = e.cardInstances.map(c => ({ id: `e${c.heroIdx}${c.zoneSlot}`, type: 'equip', owner: 0, heroIdx: c.heroIdx, slotIdx: c.zoneSlot, cardInstance: c, istOpfer: true, _meta: { maxHp: 150 } }));
  assert.deepEqual(L.ziel(e, 0, { validTargets: t, config: { title: PILOT, minRequired: 2, minSumMaxHp: 300 } }).sort(), ['e01', 'e02']);
  assert.deepEqual(L.ziel(e, 0, { validTargets: t.slice(3), config: { title: PILOT, minRequired: 1, minSumMaxHp: 100 } }), []);
});

test('Engineer: Pilot ab 150 HP, knapp darunter warten, sonst Exterminator', () => {
  const z = (h, deck = DECK) => { const e = lage({ brett: [[ENG, 0, 0, h]], deck }); return LP.engineerZiel(e, 0, e.cardInstances[0]); };
  assert.equal(z(150), PILOT);
  assert.equal(z(130), null);
  assert.equal(z(50), EXT);
  assert.equal(z(150, [EXT, MINER]), EXT);
  assert.equal(galerie({}, ENG, [EXT, MINER, PILOT]), PILOT);
});

test('Action: Exterminator vor Engineer, Miner, Diver, Brewer', () => {
  const e = lage({ phase: 3 }), w = [EXT, ENG, MINER, DIVER, BREWER].map(n => L.vorrang(e, 0, { art: 'karte', cardName: n, cardType: 'Creature', heroIdx: 0 }));
  assert.deepEqual(w.slice().sort((a, b) => b - a), w);
  assert.ok(w[4] > L.vorrang(e, 0, { art: 'karte', cardName: GUARD, cardType: 'Creature', heroIdx: 0 }));
});

test('Magenta: nach Action und Pilot, Glass of Marbles abwerfen, Mystery Box schicken', () => {
  const m = { art: 'heldEffekt', cardName: NAMEN[MAGENTA], heroIdx: MAGENTA };
  assert.ok(v({ hand: [EXT, GLASS] }, m), 'erst die Action');
  assert.ok(!v({ hand: [JUICE] }, m), 'ohne Creature für die Action gleich nachziehen');
  assert.ok(!v({ hand: [EXT, GLASS], phase: 4 }, m));
  assert.ok(v({ hand: [PILOT, GLASS], phase: 4, brett: ZWEI }, m), 'erst der Pilot');
  const wirf = (o) => L.antwort(lage(o), 0, { type: 'forceDiscard', title: NAMEN[MAGENTA] })?.cardName;
  assert.equal(wirf({ hand: [EXT, GLASS, BOX] }), GLASS);
  assert.equal(wirf({ hand: [EXT, GLASS, BOX], genutzt: ['glass-of-marbles:0'] }), BOX);
  assert.equal(galerie({}, NAMEN[MAGENTA], [EXT, LEAD, BOX, PILOT]), BOX);
  assert.notEqual(galerie({}, NAMEN[MAGENTA], [EXT, JUICE, PILOT]), PILOT);
});

test('Bottled-Tränke: in Main Phase 2 mit Pilot oder Dwarfs, die Kette läuft bis zum Ende', () => {
  const t = { art: 'trank', cardName: FLAME }, B = [[PILOT, 0, 0, 250], [EXT, 0, 1]];
  assert.ok(v({ hand: [FLAME, JUICE, JUICE], brett: B }, t));
  assert.ok(!v({ hand: [FLAME, JUICE, JUICE], brett: B, phase: 4, gegHand: ['a', 'b', 'c', 'd'] }, t));
  assert.ok(v({ hand: [FLAME, JUICE, JUICE], phase: 4, gegHand: ['a', 'b', 'c', 'd'] }, t), 'niemand profitiert, der Gegner hat mehr Karten');
  assert.ok(!v({ hand: [FLAME], phase: 4 }, t), 'leere Hand: der Gegner nimmt den Effekt sofort');
  const a = L.antwort(lage({ hand: [EXT, FLAME, GLASS], brett: B, gegHand: ['a', 'b', 'c', 'd'] }), 0, { type: 'forceDiscardCancellable', title: FLAME, alternatingChain: true, eligibleIndices: [0, 2] });
  assert.deepEqual(a, { cardName: GLASS, handIndex: 2 });
  assert.equal(L.antwort(lage({ hand: [EXT, FLAME], brett: B, gegHand: ['a', 'b', 'c', 'd'] }), 0, { type: 'forceDiscardCancellable', title: FLAME, alternatingChain: true, eligibleIndices: [0] }).cardName, EXT);
});

test('Abilities: Leadership bis 3 bei Layn, danach bleibt Performance für Ska', () => {
  assert.deepEqual(an({ hand: [LEAD] }, LEAD), [LAYN]);
  assert.deepEqual(an({ hand: [PERF], leader: 2 }, PERF), [LAYN]);
  assert.deepEqual(an({ hand: [PERF, LEAD], leader: 2 }, PERF), [], 'Leadership kostet keine HP');
  assert.deepEqual(an({ hand: [PERF, SKA], leader: 3 }, PERF), []);
  assert.deepEqual(an({ hand: [PERF], leader: 3 }, PERF), [MAGENTA], 'ohne Ska auf Creativity');
  assert.deepEqual(an({ hand: [SM], sm: [0, 0, 1] }, SM), [MAGENTA]);
  const allein = { hp: [0, 550, 0], sm: [1, 0, 1] };
  assert.deepEqual(an({ ...allein, hand: [SM, PERF, LEAD] }, SM), [LAYN], 'nur noch Layn: erst Summoning Magic');
  assert.deepEqual(an({ ...allein, hand: [SM, PERF] }, PERF), []);
  assert.ok(L.vorrang(lage({ hand: [PERF], leader: 2 }), 0, { art: 'faehigkeitAnlegen', cardName: PERF, heroIdx: LAYN }) > 0, 'der Anlegeschaden lohnt sich');
  assert.deepEqual(LP.skaPlan(lage({ leader: 2 }), 0), { n: LEAD, hi: LAYN });
  assert.deepEqual(LP.skaPlan(lage({ leader: 3, sm: [0, 1, 1] }), 0), { n: SM, hi: MAGENTA });
});

test('Leadership: erst Pilot und Anlegen, dann Mystery Box und Überzähliges mischen', () => {
  const l = { art: 'faehigkeit', cardName: LEAD, heroIdx: LAYN }, F = { leader: 3, angelegt: [0, 1, 2] };
  assert.ok(v({ ...F, hand: [PILOT, BOX], brett: ZWEI }, l));
  assert.ok(v({ ...F, hand: [EXT] }, l), 'nichts Entbehrliches');
  const w = L.antwort(lage({ ...F, hand: [EXT, BOX, SM, MINER, SM] }), 0, { type: 'handPick', title: 'Leadership Lv3', maxSelect: 5, eligibleIndices: [0, 1, 2, 3, 4] }).selectedCards.map(c => c.cardName);
  assert.deepEqual(w.sort(), [BOX, SM, SM].sort());
});

test('Suche: Pilot mit fertigen Opfern, sonst Exterminator für die Action, Diver holt Pilot, dann Engineer', () => {
  assert.equal(galerie({ hand: [EXT], brett: ZWEI }, CHEESE, [PILOT, EXT, SKA]), PILOT);
  assert.equal(galerie({ hand: [] }, CHEESE, [PILOT, EXT, SKA]), EXT);
  assert.equal(galerie({ hand: [EXT] }, CHEESE, [PILOT, EXT, SKA, GUARD]), SKA);
  assert.equal(galerie({ hand: [] }, DIVER, [PILOT, ENG, EXT, JUICE]), PILOT);
  assert.equal(galerie({ hand: [PILOT] }, DIVER, [PILOT, ENG, EXT, JUICE]), ENG);
});

test('Golden Ankh weckt Alice, wenn mindestens zwei Creatures für ihren Schuss zählen', () => {
  const a = { art: 'artefakt', cardName: ANKH }, tot = [350, 550, 0];
  assert.ok(!v({ hand: [ANKH], hp: tot, brett: ZWEI }, a));
  assert.ok(v({ hand: [ANKH], hp: tot, brett: [[EXT, 0, 0]] }, a));
  assert.ok(v({ hand: [ANKH], brett: ZWEI }, a), 'Alice lebt');
});

test('Ziele: 100er-Schüsse dürfen wertvolle Creatures treffen, Exterminator bleibt bei Heroes', () => {
  const ziele = (e) => [...[0, 1, 2].map(i => ({ id: `h${i}`, type: 'hero', owner: 1, heroIdx: i })), ...e.cardInstances.map(c => ({ id: `c${c.zoneSlot}`, type: 'equip', owner: 1, heroIdx: c.heroIdx, slotIdx: c.zoneSlot }))];
  const e = lage({ gegBrett: [[MINER, 0, 0, 100]] });
  assert.match(L.ziel(e, 0, { validTargets: ziele(e), config: { title: EXT, baseDamage: 200 } })[0], /^h/);
  const k = lage({ gegHp: [400, 90, 400] });
  assert.deepEqual(L.ziel(k, 0, { validTargets: ziele(k), config: { title: PILOT } }), ['h1']);
});

test('Brewer füllt den Diver wieder auf, wenn das am meisten bringt', () => {
  const e = lage({ brett: [[BREWER, 0, 0, 200], [DIVER, 0, 1, 50, false, true], [MINER, 0, 2, 180]] });
  assert.equal(LP.brauZiel(e, 0, e.cardInstances[0]).c.name, DIVER);
});

test('Engine: Handplatz einer Karte trotz überzähliger Instanz (Bottled-Kette fragte sonst endlos)', () => {
  const { GameEngine } = require('../cards/effects/_engine');
  const P = GameEngine.prototype, e = Object.create(P);
  e.gs = { players: [{ hand: [JUICE, BOX] }] };
  e.istSpielInstanz = () => false;
  e.cardInstances = [{ id: 'alt', name: BOX, owner: 0, zone: 'hand', _ausHandEntnommen: true }, { id: 'neu', name: BOX, owner: 0, zone: 'hand' }];
  assert.equal(P._findHandInstanceAt.call(e, 0, 1).id, 'neu');
  assert.equal(P._findHandIndexForInst.call(e, e.cardInstances[1]), 1);
  assert.equal(P._findHandIndexForInst.call(e, e.cardInstances[0]), 1, 'die markierte Instanz selbst: Rang unter allen, wie bisher');
});
