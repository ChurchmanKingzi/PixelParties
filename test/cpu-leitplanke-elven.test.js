'use strict';
// Spielgestalter 30.12.2026 („Elven Vanguard"): Barkers Start, Druid und Rider suchen nach Lage, Mayas HP nach Lage, Treffer erst auf Besiegbares, Necromancy bis Stufe 2 auf dem Hero mit der höchsten
// Summoning Magic, Golden Ankh für Tharx oder einen Beschwörer, Stufe-0-Creatures zum Hero mit der wenigsten Summoning Magic.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const L = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-elven');
const Treffer = require('../cards/effects/_treffer-plan');

const LEADER = 'Elven Leader', DRUID = 'Elven Druid', ARCHER = 'Elven Archer', FORAGER = 'Elven Forager', RIDER = 'Elven Rider', GUARD = 'Aggressive Town Guard', SM = 'Summoning Magic', NECRO = 'Necromancy', ANKH = 'Golden Ankh';
const BARKER = 0, MAYA = 1, THARX = 2, NAMEN = ['Barker, the Monster Tamer', 'Maya, the Nature Fairy', 'Tharx, the Never-Losing General'];
let id = 1;
function lage({ hand = [], brett = [], geg = [], phase = 2, gold = 10, hp = [450, 350, 450], gegHp = [400, 400, 400], gegNamen = ['G0', 'G1', 'G2'], ab = {}, status = {}, deck, ertrag = {} } = {}) {
  const zonen = () => [0, 1, 2].map(() => [[], [], []]), start = [{ [SM]: 1, Training: 1 }, { Friendship: 1, [SM]: 1 }, { Leadership: 2 }].map((s, i) => ab[i] || s);
  const e = {
    gs: { turn: 5, activePlayer: 0, currentPhase: phase, firstTurnProtectedPlayer: -1, hoptUsed: {}, players: [
      { username: 'CPU', gold, hand: [...hand], mainDeck: deck || [LEADER, LEADER, DRUID, DRUID, ARCHER, ARCHER, FORAGER, FORAGER, RIDER, GUARD], discardPile: [], supportZones: zonen(),
        abilityZones: start.map(s => Object.entries(s).map(([n, k]) => Array(k).fill(n))), heroes: NAMEN.map((name, i) => ({ name, hp: hp[i], maxHp: 450, statuses: status[i] || {} })) },
      { username: 'Gegner', hand: [], mainDeck: [], discardPile: [], supportZones: zonen(), abilityZones: [[], [], []], heroes: gegHp.map((h, i) => ({ name: gegNamen[i], hp: h, maxHp: 400, statuses: {} })) }] },
    cardInstances: [], _ertragsbuch: [null, ertrag],
    opponentOf: (pi) => 1 - pi,   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(), getEffectiveCardData: (c) => getCardDB()[c.name], zaehltAlsCreature: () => true, isOmniImmune: () => false, canReviveHero: () => true, kreaturWert: () => 60,
    heroHoptKey: (n, pi) => `hero:${n}:${pi}`, physicalSide: (c) => c.owner, canAttachAbilityToHero: () => true,
    heroMeetsLevelReq: (pi, hi, cd) => {
      const minus = /Elven/.test(cd.name) ? e.cardInstances.filter(c => c.name === FORAGER && c.owner === pi).length : 0;
      return Math.max(0, (cd.level || 0) - minus) <= (e.gs.players[pi].abilityZones[hi].find(z => z[0] === SM)?.length || 0);
    },
  };
  const leg = (seite, [name, hi, s, neu]) => { e.cardInstances.push({ id: id++, name, zone: 'support', owner: seite, controller: seite, heroIdx: hi, zoneSlot: s, turnPlayed: neu ? 5 : 3, counters: {} }); e.gs.players[seite].supportZones[hi][s] = [name]; };
  brett.forEach(b => leg(0, b)); geg.forEach(b => leg(1, b));
  return e;
}
const galerie = (title, namen) => ({ type: 'cardGallery', title, cards: namen.map(name => ({ name, source: 'deck' })) });
const wahl = (o, title, namen) => L.antwort(lage(o), 0, galerie(title, namen)).cardName;

test('Barker: Forager für einen Elf der Stufe 2 auf der Hand, sonst Archer, nie Town Guard', () => {
  const alle = [GUARD, 'Psychic Scout', ARCHER, FORAGER];
  assert.equal(wahl({ hand: [LEADER] }, NAMEN[BARKER], alle), FORAGER);
  assert.equal(wahl({ hand: [LEADER, SM] }, NAMEN[BARKER], alle), ARCHER);
  assert.equal(wahl({ hand: [GUARD] }, NAMEN[BARKER], alle), ARCHER);
});

test('Druid holt Leader, sonst Forager; mit Forager auf der Hand wartet er auf ihn', () => {
  assert.equal(wahl({}, DRUID, [ARCHER, FORAGER, LEADER]), LEADER);
  assert.equal(wahl({}, DRUID, [ARCHER, FORAGER]), FORAGER);
  const eff = (o) => { const e = lage({ brett: [[DRUID, BARKER, 0]], ...o }); return L.veto(e, 0, { art: 'kreaturEffekt', cardName: DRUID, heroIdx: BARKER, inst: e.cardInstances[0] }); };
  assert.ok(eff({ hand: [FORAGER] }));
  assert.ok(!eff({ hand: [FORAGER], phase: 4 }));
  assert.ok(!eff({ hand: [] }));
});

test('Rider ist viel wert, solange Elven liegen, und sucht Leader', () => {
  assert.ok(LP.handWert(lage({ brett: [[ARCHER, 0, 0], [ARCHER, 0, 1]] }), 0, RIDER) > LP.handWert(lage(), 0, RIDER) + 30);
  assert.equal(wahl({ brett: [[FORAGER, 0, 0]] }, RIDER, [ARCHER, FORAGER, DRUID, LEADER]), LEADER);
  assert.equal(wahl({ hand: [DRUID] }, RIDER, [ARCHER, FORAGER, DRUID, LEADER]), FORAGER, 'Leader ist erst mit Forager beschwörbar');
});

test('Maya: Leader und Maya nach Lage, sonst der Hero, den Burn besiegen würde', () => {
  const ziel = (o) => { const e = lage(o), l = [0, 1, 2].map(i => ({ id: `h${i}`, type: 'hero', owner: 0, heroIdx: i })).concat(e.cardInstances.map(c => ({ id: c.name, type: 'equip', owner: 0, heroIdx: c.heroIdx, slotIdx: c.zoneSlot, cardInstance: c }))); return L.ziel(e, 0, { validTargets: l, config: { title: NAMEN[MAYA] } })[0]; };
  assert.equal(ziel({ brett: [[LEADER, 0, 0]] }), LEADER);
  assert.equal(ziel({ brett: [[LEADER, 0, 0]], hp: [450, 140, 450] }), 'h1');
  assert.equal(ziel({ brett: [[LEADER, 0, 0]], hp: [450, 350, 50], status: { [THARX]: { burned: true } } }), 'h2');
});

test('Treffer: erst was fällt, harmlose Creatures nur vor einer Alice', () => {
  const ALICE = 'Alice, the Puppeteer Girl', V = 'Psychic Scout', tot = (o, n) => Treffer.plan(lage(o), 0, n);
  assert.equal(tot({ gegHp: [400, 100, 400] }, 2)[0].ziel.heroIdx, 1);
  assert.equal(tot({ gegHp: [400, 100, 400] }, 2)[0].tot, true);
  assert.equal(tot({ geg: [[V, 0, 0], [V, 1, 0]] }, 2)[0].ziel.type, 'hero', 'ohne Nutznießer lohnen harmlose Creatures nicht');
  assert.deepEqual(tot({ geg: [[V, 0, 0], [V, 1, 0]], gegNamen: [ALICE, 'G1', 'G2'] }, 2).map(z => z.ziel.type), ['equip', 'equip']);
  assert.equal(tot({ geg: [[ARCHER, 0, 0]], ertrag: { [ARCHER]: { schaden: 300, karten: 0, suchen: 0, nutzungen: 3, seit: 1 } } }, 1)[0].ziel.type, 'equip', 'eine Creature, die Schaden macht');
});

test('Treffer: gerechnet wird, was ankommt (Echo, Tempeste, Schilde)', () => {
  const tot = (o, n) => Treffer.plan(lage(o), 0, n)[0].ziel.heroIdx;
  assert.equal(tot({ gegNamen: ['Echo, Child of the Salt Dunes', 'G1', 'G2'], gegHp: [100, 200, 400] }, 4), 1);
  assert.equal(tot({ gegNamen: ['Tempeste, the Weather Fairy', 'G1', 'G2'], gegHp: [400, 50, 50] }, 2), 0, 'ihre Mitstreiter nehmen keinen Schaden');
  const e = lage({ gegHp: [100, 200, 400] }), ziele = [0, 1, 2].map(i => ({ id: `h${i}`, type: 'hero', owner: 1, heroIdx: i }));
  assert.deepEqual(Treffer.naechstes(e, 0, ziele, 4), ['h0']);
  assert.deepEqual(Treffer.naechstes(e, 0, ziele, 4), ['h1'], 'der erste Treffer kam nicht an');
});

test('Leadership vor der Action Phase, wenn eine Creature fehlt, aber erst nach Tharx', () => {
  const a = { art: 'faehigkeit', cardName: 'Leadership', heroIdx: THARX };
  assert.ok(L.vorrang(lage({ hand: ['Boots of Hermes'] }), 0, a) > 0);
  assert.ok(L.veto(lage({ hand: ['Boots of Hermes'], brett: [[ARCHER, 0, 0]] }), 0, a));
  assert.equal(L.vorrang(lage({ hand: [LEADER, ARCHER], ab: { [BARKER]: { [SM]: 2 } } }), 0, a), 0);
});

test('Necromancy sammelt sich beim Hero mit der höchsten Summoning Magic, nie über Stufe 2', () => {
  const v = (hi, ab) => !!L.veto(lage({ ab }), 0, { art: 'faehigkeitAnlegen', cardName: NECRO, heroIdx: hi });
  const zwei = { [MAYA]: { Friendship: 1, [SM]: 2 } };
  assert.deepEqual([v(BARKER, zwei), v(MAYA, zwei), v(THARX, zwei)], [true, false, true]);
  assert.deepEqual([0, 1, 2].map(i => v(i, { [BARKER]: { [SM]: 2, [NECRO]: 2 } })), [true, true, true]);
  assert.equal(LP.performanceWert(lage(), 0, BARKER, NECRO, 2), 0);
  const training = (karten, ab) => L.antwort(lage({ hand: karten, ab }), 0, { type: 'abilityAttach', title: 'Training', heroIdx: BARKER, eligibleCards: karten, cancellable: true });
  assert.equal(training([NECRO, SM], { [BARKER]: { [SM]: 1, [NECRO]: 2 } }).cardName, SM);
  assert.equal(training([NECRO], { [BARKER]: { [SM]: 2, [NECRO]: 2 } }).cancelled, true);
  assert.equal(wahl({}, NECRO, [ARCHER, FORAGER, DRUID, LEADER]), LEADER);
});

test('Golden Ankh: Tharx für Karten, sonst ein Beschwörer mit freien Zonen', () => {
  const b = [[ARCHER, 0, 0], [ARCHER, 0, 1], [GUARD, 1, 0]];
  assert.equal(LP.ankhPlan(lage({ hand: [ANKH], brett: b, hp: [450, 350, 0] }), 0).heroIdx, THARX);
  assert.equal(LP.ankhPlan(lage({ hand: [ANKH], brett: b.slice(0, 1), hp: [450, 350, 0] }), 0), null);
  assert.equal(LP.ankhPlan(lage({ hand: [ANKH, LEADER], hp: [0, 0, 450], ab: { [BARKER]: { [SM]: 2 } } }), 0).heroIdx, BARKER);
});

test('Town Guard gehört zu Tharx, der ohne Summoning Magic keine Zone braucht', () => {
  const v = (hi) => !!L.veto(lage({ hand: [GUARD] }), 0, { art: 'karte', cardName: GUARD, cardType: 'Creature', heroIdx: hi, zusatz: true });
  assert.deepEqual([v(BARKER), v(MAYA), v(THARX)], [true, true, false]);
});
