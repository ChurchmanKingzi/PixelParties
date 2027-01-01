'use strict';
// Spielgestalter 1.1.2027 („Spell Industrialization"): Pyroblast nur auf wertvolle Ziele, Spewer vor dem Entfernen der Tokens, Alchemy 1 wartet auf ihn, Eraser Beam auf den gefährlichsten
// Gegner (nie auf ein ohnehin besiegbares Ziel), Rain of Death gegen wertvolle Abilities, Golden Ankh für Victorica mit großem Spell oder einen starken Cooldin.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const L = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-pollution');

const PYRO = 'Pyroblast', ERASER = 'Eraser Beam', ROD = 'Rain of Death', PIRANHA = 'Pollution Piranha', SPEWER = 'Pollution Spewer', TOKEN = 'Pollution Token', REINC = 'Reincarnation', WINGS = 'Golden Wings';
const MINING = 'Mana Mining', ALCHEMY = 'Alchemy', LEADERSHIP = 'Leadership', GLOVE = 'Magnetic Glove', ANKH = 'Golden Ankh', SHARD = 'Shard of Chaos', WHEELS = 'Wheels', ELIXIR = 'Elixir of Quickness';
const COOLDIN = 0, VIC = 1, INGO = 2, NAMEN = ['Cooldin, King of Coolness', 'Victorica, the Eternal Empress', 'Ingo, Investor of Evil'], MAX = [400, 350, 400];
const START = [[ALCHEMY, LEADERSHIP], [MINING, 'Wisdom'], ['Summoning Magic', 'Wealth']];
const DECK = [PYRO, PIRANHA, SPEWER].flatMap(n => [n, n, n, n]).concat([ERASER, ROD, REINC]), DREI = ['Kit, the Shark Researcher', 'Layn, Defender of Deri', 'Ingo, Investor of Evil'];
let id = 1;
/** `mehr`: je Hero zusätzliche Stufen `{ Ability: n }`; `brett`/`gegBrett`: [Name, Hero, Platz, frisch?] */
function lage({ hand = [], hp = MAX, brett = [], gegBrett = [], mehr = [{}, {}, {}], gegHeroes = DREI, gegHp = [400, 400, 400], gegMehr = [{}, {}, {}], gegDeck = [], gold = 20, ablage = [], phase = 2, schutz = null, angelegt = [], eraserWeg = false } = {}) {
  const zonen = () => [0, 1, 2].map(() => [[], [], []]), db = getCardDB();
  const faehig = (start, plus) => { const l = start.filter(Boolean).map(n => Array(1 + (plus[n] || 0)).fill(n)); for (const [n, k] of Object.entries(plus)) if (!start.includes(n)) l.push(Array(k).fill(n)); return l; };
  const gs = { turn: 7, activePlayer: 0, currentPhase: phase, firstTurnProtectedPlayer: schutz, hoptUsed: {}, players: [
    { username: 'CPU', gold, hand: [...hand], mainDeck: [...DECK], potionDeck: [ELIXIR], discardPile: [...ablage], supportZones: zonen(), abilityGivenThisTurn: [0, 1, 2].map(i => angelegt.includes(i)), _oncePerGameUsed: new Set(eraserWeg ? ['eraserBeam'] : []),
      abilityZones: START.map((s, i) => faehig(s, mehr[i])), heroes: NAMEN.map((name, i) => ({ name, hp: hp[i], maxHp: MAX[i], statuses: {} })) },
    { username: 'Gegner', gold: 0, hand: [], mainDeck: [...gegDeck], potionDeck: [], discardPile: [], supportZones: zonen(), abilityZones: gegHeroes.map((n, i) => faehig([db[n]?.startingAbility1, db[n]?.startingAbility2], gegMehr[i])),
      heroes: gegHp.map((h, i) => ({ name: gegHeroes[i], hp: h, maxHp: 400, statuses: {} })) }] };
  const e = {
    gs, cardInstances: [], _ertragsbuch: [null, {}], opponentOf: (pi) => 1 - pi,   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => db, getEffectiveCardData: () => null, zaehltAlsCreature: (c) => db[c.name]?.cardType === 'Creature' || c.name === SPEWER, zaehltAlsAbility: (c) => c.zone === 'ability', isOmniImmune: () => false, kreaturWert: () => 60,
    canAttachAbilityToHero: (pi, n, hi) => { const z = gs.players[pi].abilityZones[hi]; return z.length < 3 || z.some(s => s[0] === n && s.length < 3); },
    heroMeetsLevelReq: (pi, hi, cd) => { const z = (n) => gs.players[pi].abilityZones[hi].find(s => s[0] === n)?.length || 0; return (cd.level || 0) <= z(cd.spellSchool1) + z('Wisdom') + ([PYRO, ERASER, ROD, REINC, 'Goldify', WINGS].includes(cd.name) ? z(MINING) : 0); },   // stufe-ok: Attrappe
    getWisdomDiscardCost: () => 0, canReviveHero: () => true, kreaturLevelJetzt: (c) => db[c.name].level || 0,   // stufe-ok: Attrappe
  };
  const lege = (pi) => ([name, hi, s, frisch]) => { e.cardInstances.push({ id: id++, name, zone: 'support', owner: pi, controller: pi, heroIdx: hi, zoneSlot: s, turnPlayed: frisch ? 7 : 5, counters: name === TOKEN ? { placedOnTurn: frisch ? 7 : 5 } : {} }); gs.players[pi].supportZones[hi][s] = [name]; };
  brett.forEach(lege(0)); gegBrett.forEach(lege(1));
  gs.players.forEach((ps, pi) => ps.abilityZones.forEach((zonenH, hi) => zonenH.forEach((z, slot) => z.forEach(name => e.cardInstances.push({ id: id++, name, zone: 'ability', owner: pi, controller: pi, heroIdx: hi, zoneSlot: slot, counters: {} })))));
  return e;
}
const v = (o, a) => !!L.veto(lage(o), 0, a), vr = (o, a) => L.vorrang(lage(o), 0, a);
const an = (o, n) => [0, 1, 2].filter(i => !v(o, { art: 'faehigkeitAnlegen', cardName: n, heroIdx: i }));
const suche = (o, namen) => L.antwort(lage(o), 0, { type: 'cardGallery', title: GLOVE, cards: namen.map(name => ({ name, source: 'deck' })) })?.cardName;
const ziele = (o, title, config = {}) => { const e = lage(o), t = [0, 1].flatMap(p => e.gs.players[p].heroes.map((h, i) => ({ id: `h${p}${i}`, type: 'hero', owner: p, heroIdx: i })).concat(e.cardInstances.filter(c => c.zone === 'support' && c.owner === p).map(c => ({ id: `c${p}${c.heroIdx}${c.zoneSlot}`, type: 'equip', owner: p, heroIdx: c.heroIdx, slotIdx: c.zoneSlot })))); return L.ziel(e, 0, { validTargets: t, config: { title, ...config } }); };
const MM2 = [{}, { [MINING]: 2 }, {}], ZWEI_TOKENS = [[TOKEN, INGO, 0], [TOKEN, INGO, 1]], HARMLOS = [['Fiery Slime', 0, 0], ['Fiery Slime', 1, 0], ['Fiery Slime', 2, 0]];

test('gilt für Spell Industrialization und nicht ohne Victorica', () => {
  assert.ok(LP.gilt(lage(), 0));
  assert.ok(!LP.gilt(lage(), 1));
});

test('Abilities: Mana Mining zu Victorica, Alchemy und Leadership zu Cooldin, Ingo erst als Reserve', () => {
  assert.deepEqual(an({ hand: [MINING] }, MINING), [VIC]);
  assert.deepEqual(an({ hand: [ALCHEMY] }, ALCHEMY), [COOLDIN]);
  assert.deepEqual(an({ hand: [LEADERSHIP, ALCHEMY] }, LEADERSHIP), [], 'je Zug eine: Alchemy zuerst');
  assert.deepEqual(an({ hand: [LEADERSHIP], angelegt: [COOLDIN] }, LEADERSHIP), [], 'kommt nächsten Zug zu Cooldin');
  assert.deepEqual(an({ hand: [LEADERSHIP], mehr: [{ [LEADERSHIP]: 2 }, {}, {}] }, LEADERSHIP), [INGO], 'Cooldin ist fertig');
  assert.deepEqual(an({ hand: [ALCHEMY], hp: [0, 350, 400] }, ALCHEMY), [INGO], 'Cooldin ist besiegt');
});

test('Pyroblast: nur wertvolle Ziele, und weniger davon, wenn die Tokens Karten kosten', () => {
  const heroes = ziele({ hand: [PYRO], phase: 3, gegBrett: HARMLOS }, PYRO, { max: 9 });
  assert.ok(heroes.length >= 1 && heroes.every(x => x.startsWith('h1')), `harmlose Creatures bleiben liegen: ${heroes}`);
  const e = lage({ hand: [PYRO], phase: 3 }), voll = lage({ hand: [PYRO, WINGS, WINGS, WINGS, WINGS, WINGS, WINGS, WINGS], phase: 3 });
  assert.ok(LP.pyroWahl(voll, 0).ziele.length < LP.pyroWahl(e, 0).ziele.length);
  assert.ok(LP.pyroWahl(lage({ hand: [PYRO], gegHp: [90, 400, 400] }), 0).ziele[0].heroIdx === 0, 'was fällt, zuerst');
  assert.equal(LP.pyroWahl(lage({ hand: [PYRO], schutz: 1 }), 0).ziele.length, 0, 'geschützte erste Runde');
});

test('Erst Spewer, dann Tokens entfernen; Alchemy 1 wartet auf ihn, Alchemy 2 nicht', () => {
  const vic = { art: 'heldEffekt', cardName: NAMEN[VIC], heroIdx: VIC }, al = { art: 'faehigkeit', cardName: ALCHEMY, heroIdx: COOLDIN };
  assert.ok(v({ hand: [SPEWER], brett: ZWEI_TOKENS }, vic));
  assert.ok(!v({ hand: [SPEWER], brett: ZWEI_TOKENS, gold: 6 }, vic), 'kein Gold: nicht warten');
  assert.ok(vr({ brett: ZWEI_TOKENS }, vic) > 0);
  assert.ok(v({ hand: [SPEWER], gold: 12 }, al));
  assert.ok(!v({ hand: [SPEWER], gold: 18 }, al));
  assert.ok(!v({ hand: [SPEWER], gold: 12, mehr: [{ [ALCHEMY]: 1 }, {}, {}] }, al));
});

test('Suche: Piranha bei mehreren Tokens, sonst Pyroblast, wenn die Action fehlt', () => {
  assert.equal(suche({ hand: [] }, [PYRO, PIRANHA, SPEWER, WINGS]), PYRO);
  assert.equal(suche({ hand: [], mehr: MM2 }, [PYRO, ERASER, PIRANHA]), ERASER, 'einmal je Partie, so früh wie möglich');
  assert.equal(suche({ hand: [PYRO], brett: ZWEI_TOKENS }, [PYRO, PIRANHA, WINGS, ALCHEMY]), PIRANHA);
});

test('Eraser Beam: Ascended Hero sofort, nie ein Ziel, das ohnehin fällt', () => {
  const o = { hand: [ERASER], phase: 3, mehr: MM2 };
  assert.deepEqual(ziele({ ...o, gegHeroes: [DREI[0], 'Beato, the Eternal Butterfly', DREI[2]] }, ERASER), ['h11']);
  assert.notDeepEqual(ziele({ ...o, gegHp: [80, 400, 400] }, ERASER), ['h10']);
  assert.ok(v({ ...o, gegHp: [80, 0, 90] }, { art: 'karte', cardName: ERASER, heroIdx: VIC }), 'beide fallen auch so');
  assert.ok(vr(o, { art: 'karte', cardName: ERASER, heroIdx: VIC }) > vr({ ...o, hand: [PYRO] }, { art: 'karte', cardName: PYRO, heroIdx: VIC }));
  assert.ok(v({ ...o, phase: 2, hand: [ERASER, 'Divine Gift of Fire'] }, { art: 'karte', cardName: 'Divine Gift of Fire', heroIdx: VIC, zusatz: true }), 'der einzige Spell des Zuges');
});

test('Rain of Death: gegen Divinity und Schulen für hohe Spells, nicht gegen Wertloses', () => {
  const a = { art: 'karte', cardName: ROD, heroIdx: VIC }, o = { hand: [ROD], phase: 3, mehr: MM2 }, hoch = Object.values(getCardDB()).filter(c => c.cardType === 'Spell' && c.level === 3 && c.spellSchool1 === 'Magic Arts').slice(0, 6).map(c => c.name);
  assert.ok(v(o, a), 'nichts zu löschen');
  assert.ok(!v({ ...o, gegMehr: [{ Divinity: 1 }, {}, {}] }, a));
  assert.ok(!v({ ...o, gegMehr: [{ 'Magic Arts': 3 }, {}, {}], gegDeck: hoch }, a), 'seine hohen Spells werden unspielbar');
  assert.ok(v({ ...o, gegMehr: [{ 'Magic Arts': 1 }, {}, {}], gegDeck: [WINGS] }, a), 'niemand braucht sie');
});

test('Golden Ankh: Victorica für einen großen Spell, ein starker Cooldin, sonst nie', () => {
  const a = { art: 'artefakt', cardName: ANKH }, eigene = (o) => L.ziel(lage(o), 0, { validTargets: [0, 1, 2].map(i => ({ id: `h0${i}`, type: 'hero', owner: 0, heroIdx: i })), config: { title: ANKH } });
  assert.ok(v({ hand: [ANKH] }, a));
  assert.ok(v({ hand: [ANKH], hp: [0, 350, 400] }, a), 'Cooldin mit Stufe 1 lohnt nicht');
  const o = { hand: [ANKH, ERASER], hp: [400, 0, 400], mehr: MM2 }, c = { hand: [ANKH, WINGS, WINGS], hp: [0, 350, 400], mehr: [{ [ALCHEMY]: 2, [LEADERSHIP]: 2 }, {}, {}] };
  assert.ok(vr(o, a) > 0); assert.deepEqual(eigene(o), ['h01']);
  assert.ok(vr(c, a) > 0); assert.deepEqual(eigene(c), ['h00']);
});

test('Piranha: eine wichtige Creature darf auch in zwei Treffern fallen', () => {
  const z = { art: 'creature', hp: 100, e: 60, nutzen: 0 };
  assert.ok(LP.trefferWert(z, 50) > LP.trefferWert({ ...z, e: 3 }, 50));
  assert.ok(LP.trefferWert(z, 50) > LP.trefferWert({ art: 'hero', hp: 400, g: 0.3 }, 50));
});

test('Abwurf und Shard of Chaos: entbehrliche Karten zuerst, zurück kommen die besten', () => {
  const ab = L.antwort(lage({ hand: [PYRO, WINGS, PIRANHA] }), 0, { type: 'forceDiscard', title: 'Wisdom Cost' });
  assert.equal(ab.cardName, WINGS);
  const o = { hand: [SHARD, WINGS, ANKH], ablage: [PYRO, WHEELS] };
  assert.ok(!v(o, { art: 'artefakt', cardName: SHARD }));
  assert.ok(v({ ...o, ablage: [] }, { art: 'artefakt', cardName: SHARD }));
  assert.deepEqual(LP.shardPlan(lage(o), 0).plan.map(x => x.fuer).sort(), [PYRO, WHEELS]);
});
