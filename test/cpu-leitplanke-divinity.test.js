'use strict';
// Spielgestalter 29.12.2026 („To Attain Divinity"): Divinity immer an Archibald, Performance auf Divinity statt Wisdom; Barker legt Hell Fox; erst wirken, dann Kazena, außer es fehlt ein
// starker Spell; Adventurousness nie statt eines großen Spells; Guardian Angel auf Archibald, Prophecy auf Barker oder Kazena; Golden Ankh für Archibalds großen Zug.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const L = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-divinity');

const CHAIN = 'Chain Lightning', HAMMER = 'Magic Hammer', GUARDIAN = 'Guardian Angel', SAC = 'Sacrifice to Divinity', DIV = 'Divinity', WIS = 'Wisdom', PERF = 'Performance', FOX = 'Hell Fox', SKA = 'Ska Harpyformer', ANKH = 'Golden Ankh';
const BARKER = 0, ARCHI = 1, KAZENA = 2, BN = 'Barker, the Monster Tamer', AN = 'Archibald, the Archmage', KN = 'Kazena, the Storming Rebel';
let id = 1;
function lage({ hand = [], brett = [], phase = 2, gold = 20, tot = [], hps = [450, 350, 400], gegHp = [400, 400, 400], fertig = [], ab = {}, geschuetzt = false } = {}) {
  const zonen = () => [0, 1, 2].map(() => [[], [], []]), start = { [BARKER]: { 'Summoning Magic': 1, Training: 1 }, [ARCHI]: { [WIS]: 3 }, [KAZENA]: { Adventurousness: 1, 'Support Magic': 1 }, ...ab };
  const stapel = [0, 1, 2].map(i => Object.entries(start[i]).map(([n, k]) => Array(k).fill(n))), st = (hi, n) => stapel[hi].find(z => z[0] === n)?.length || 0;
  const luecke = (hi, cd) => Math.max(0, Math.max(...[cd.spellSchool1, cd.spellSchool2].filter(Boolean).map(s => (cd.level || 0) - st(hi, s))) - st(hi, DIV));
  const e = {
    gs: { turn: 5, activePlayer: 0, currentPhase: phase, firstTurnProtectedPlayer: geschuetzt ? 1 : -1, hoptUsed: Object.fromEntries(fertig.map(k => [k, 5])), players: [
      { username: 'CPU', gold, hand: [...hand], mainDeck: [...Array(18).fill(WIS), SAC, SAC, DIV, ANKH], discardPile: [], supportZones: zonen(), abilityZones: stapel, abilityGivenThisTurn: [false, false, false],
        heroes: [BN, AN, KN].map((name, i) => ({ name, hp: tot.includes(i) ? 0 : hps[i], maxHp: 450, statuses: {} })) },
      { username: 'Gegner', hand: [], mainDeck: [], discardPile: [], supportZones: zonen(), abilityZones: [[], [], []], heroes: gegHp.map((hp, i) => ({ name: `G${i}`, hp, maxHp: 400, statuses: {} })) }] },
    cardInstances: [],
    opponentOf: (pi) => 1 - pi,   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(), getEffectiveCardData: (c) => getCardDB()[c.name], zaehltAlsCreature: () => true, isOmniImmune: () => false, canReviveHero: () => true, kreaturWert: () => 60,
    heroHoptKey: (n, pi) => `hero:${n}:${pi}`, physicalSide: (c) => c.owner,
    heroMeetsLevelReq: (pi, hi, cd) => luecke(hi, cd) <= st(hi, WIS),
    getWisdomDiscardCost: (pi, hi, cd) => luecke(hi, cd),
  };
  brett.forEach(([name, hi, s]) => { e.cardInstances.push({ id: id++, name, zone: 'support', owner: 0, controller: 0, heroIdx: hi, zoneSlot: s, counters: {} }); e.gs.players[0].supportZones[hi][s] = [name]; });
  return e;
}
const D2 = { [ARCHI]: { [WIS]: 3, [DIV]: 2 } };
const karte = (cardName, heroIdx, o) => ({ art: 'karte', cardName, heroIdx, zusatz: false, ...o });

test('Divinity geht an Archibald; ohne ihn wartet Sacrifice to Divinity auf Golden Ankh', () => {
  const pd = { type: 'abilityAttachTarget', title: SAC, cardName: DIV, eligibleHeroIdxs: [0, 1, 2] };
  assert.deepEqual(L.antwort(lage(), 0, pd), { heroIdx: ARCHI });
  assert.equal(L.vorrang(lage(), 0, karte(SAC, KAZENA, { zusatz: true })), 12);
  assert.ok(L.veto(lage({ ab: { [ARCHI]: { [WIS]: 3, [DIV]: 3 } } }), 0, karte(SAC, KAZENA)));
  assert.ok(L.veto(lage({ tot: [ARCHI] }), 0, karte(SAC, KAZENA)));
});

test('Performance verstärkt Divinity, nie Wisdom, und nie einen anderen Hero', () => {
  const v = (hi, ab) => !!L.veto(lage({ ab }), 0, { art: 'faehigkeitAnlegen', cardName: PERF, heroIdx: hi });
  assert.deepEqual([v(ARCHI, D2), v(BARKER, D2), v(ARCHI)], [false, true, true]);
  const k = [{ zoneSlot: 0, supportSlot: -1 }, { zoneSlot: 1, supportSlot: -1 }];
  assert.equal(L.jokerPlatz(lage({ ab: D2 }), 0, { cardName: PERF, heroIdx: ARCHI, kandidaten: k }), k[1]);
  assert.equal(L.jokerPlatz(lage({ ab: D2 }), 0, { cardName: PERF, heroIdx: BARKER, kandidaten: k }), undefined);
});

test('Barker legt Hell Fox; geopfert wird zuerst Hell Fox', () => {
  assert.equal(L.antwort(lage(), 0, { type: 'cardGallery', title: BN, cards: [{ name: SKA, source: 'deck' }, { name: FOX, source: 'deck' }] }).cardName, FOX);
  assert.deepEqual(L.ziel(lage(), 0, { validTargets: [{ id: 's', cardName: SKA }, { id: 'f', cardName: FOX }], config: { title: `${SAC} — Sacrifice` } }), ['f']);
  const cards = [ANKH, CHAIN, DIV, PERF, SAC, SKA].map(name => ({ name, source: 'deck' }));
  assert.equal(L.antwort(lage({ hand: [SAC, CHAIN] }), 0, { type: 'cardGallery', title: FOX, cards }).cardName, SKA, 'Ersatz-Opfer');
  assert.equal(L.antwort(lage({ hand: [CHAIN], brett: [[FOX, BARKER, 0]] }), 0, { type: 'cardGallery', title: 'Idol of Crestina', cards }).cardName, SAC);
});

test('Kazena: erst wirken, wenn ein starker Spell bereitliegt, sonst zuerst ziehen', () => {
  const k = { art: 'heldEffekt', cardName: KN, heroIdx: KAZENA };
  const bereit = lage({ hand: [CHAIN, 'Tea', 'Tea', 'Tea'] });
  assert.ok(L.veto(bereit, 0, k));
  const leer = lage({ hand: ['Tea', 'Martyry'] });
  assert.ok(!L.veto(leer, 0, k));
  assert.equal(L.vorrang(leer, 0, k), 5);
  assert.ok(!L.veto(lage({ phase: 4, hand: [CHAIN, 'Tea', 'Tea', 'Tea'] }), 0, k), 'nach der Aktion auffüllen');
});

test('Adventurousness nie statt eines großen Spells', () => {
  const a = { art: 'karte', cardName: 'Adventurousness', cardType: 'AbilityAction', heroIdx: KAZENA, zusatz: false };
  assert.ok(L.veto(lage({ phase: 3, hand: [CHAIN, 'Tea', 'Tea', 'Tea'] }), 0, a));
  assert.ok(!L.veto(lage({ phase: 3, hand: [CHAIN, 'Tea'] }), 0, a), 'die Wisdom-Kosten sind nicht bezahlbar');
});

test('Doppelter Spell: der zweite Normal Spell geht zuerst als Wisdom-Kosten in die Ablage', () => {
  const e = lage({ phase: 3, ab: D2, hand: [CHAIN, HAMMER, 'Tea', 'Martyry'] }), b = LP.besterSpell(e, 0);
  assert.ok(b.doppel, 'Divinity 2 + Wisdom 3: Stufe 4 ist erreichbar');
  assert.ok(L.vorrang(e, 0, karte(b.n, b.hi)) > 2);
  const kosten = (hand, ab, o) => L.antwort(lage({ phase: 3, ab, hand, ...o }), 0, { type: 'forceDiscard', title: 'Wisdom Cost', description: 'You must discard 1 more card.', eligibleIndices: hand.map((_, i) => i) }).cardName;
  assert.equal(kosten(['Tea', HAMMER, 'Martyry'], D2), HAMMER);
  assert.equal(kosten(['Tea', HAMMER, 'Martyry'], D2, { fertig: ['archibald-discard-cast:0'] }), 'Tea', 'schon benutzt');
  assert.equal(kosten(['Tea', HAMMER, 'Martyry', 'Martyry'], {}), 'Tea', 'ohne Divinity ist Stufe 4 außer Reichweite');
});

test('Guardian Angel auf Archibald, Prophecy auf Barker oder Kazena; Schaden geht vor', () => {
  const vt = [0, 1, 2].map(i => ({ id: `h${i}`, type: 'hero', owner: 0, heroIdx: i })), z = (titel, o) => L.ziel(lage(o), 0, { validTargets: vt, config: { title: titel } })[0];
  assert.equal(z(GUARDIAN), 'h1');
  assert.equal(z('Prophecy of Tempeste'), 'h0');
  assert.equal(z('Prophecy of Tempeste', { hps: [350, 350, 400] }), 'h0', 'ähnliche Werte: Barker');
  assert.equal(z('Prophecy of Tempeste', { hps: [150, 350, 400] }), 'h2');
  assert.ok(LP.spellWert(lage(), 0, CHAIN) > LP.spellWert(lage(), 0, GUARDIAN));
  assert.equal(LP.besterSpell(lage({ geschuetzt: true, hand: [CHAIN, GUARDIAN, 'Tea', 'Tea', 'Tea'] }), 0).n, GUARDIAN, 'der Gegner ist geschützt');
});

test('Golden Ankh: Archibald kommt für einen großen Spell zurück', () => {
  const nur = { [ARCHI]: { [WIS]: 3, [DIV]: 2 }, [BARKER]: {}, [KAZENA]: {} };
  const e = lage({ tot: [ARCHI], ab: nur, hand: [ANKH, CHAIN, HAMMER, 'Tea', 'Martyry'] });
  assert.equal(LP.ankhHeld(e, 0), ARCHI);
  assert.equal(e.gs.players[0].heroes[ARCHI].hp, 0, 'die Probe lässt keine Spur');
  assert.equal(LP.ankhHeld(lage({ tot: [ARCHI], ab: nur, hand: [ANKH, 'Tea'] }), 0), -1);
});
