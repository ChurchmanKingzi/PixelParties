'use strict';
// Spielgestalter 29.12.2026 („Cute Commando"): Bird nicht töten, wenn die Hand im Gegnerzug unter 2 läge (außer Frolake füllt auf); Monia nie für Bird, immer für Phoenix und Field Cannon;
// Forceful Revival mit Fighting 3 für Cannon/Phoenix; Triceras und Turtle sind Futter; Ability-Verteilung und freie Zonen für die Schlüsselkarten.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const L = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-cute-aufbau');

const BIRD = 'Cute Bird', PHOENIX = 'Cute Phoenix', CANNON = 'Field Cannon', FROLAKE = 'Frolake', SM = 'Summoning Magic', FI = 'Fighting';
const HEINZ = 0, MINI = 1, MONIA = 2;
let id = 1;
/** `ab`: { heroIdx: { Schule: Stufe } }, `brett`: [[Name, heroIdx, slot], …] */
function lage({ hand = [], deck = [PHOENIX, PHOENIX, BIRD, FROLAKE, CANNON, 'Forceful Revival'], ablage = [], phase = 2, zug = 5, ab = {}, brett = [], tot = [], gegHp = 400, geschuetzt = false } = {}) {
  const stufen = { [HEINZ]: {}, [MINI]: { [SM]: 1 }, [MONIA]: { [FI]: 1 }, ...ab }, zonen = () => [0, 1, 2].map(() => [[], [], []]);
  const h = (name, i) => ({ name, hp: tot.includes(i) ? 0 : 350, maxHp: 350, statuses: {} });
  const e = {
    gs: { turn: zug, activePlayer: 0, currentPhase: phase, hoptUsed: {}, firstTurnProtectedPlayer: geschuetzt ? 1 : -1, players: [
      { username: 'CPU', gold: 12, heroes: ['Visionary Genius Heinz', 'Cute Annoyance Mini', 'Cool Rescuer Monia'].map(h), hand: [...hand], mainDeck: [...deck], discardPile: [...ablage], supportZones: zonen() },
      { username: 'Gegner', heroes: [{ name: 'A', hp: gegHp, statuses: {} }], hand: [], mainDeck: [], discardPile: [], supportZones: zonen() }] },
    cardInstances: [],
    opponentOf: (pi) => 1 - pi,   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(),
    heroSchoolLevel: (s, pi, hi) => (pi === 0 && stufen[hi]?.[s]) || 0,
    heroMeetsLevelReq: (pi, hi, cd) => (cd?.level || 0) <= (stufen[hi]?.[cd?.spellSchool1] || 0),
    physicalSide: (c) => c.owner,
    nurEinerSchonKontrolliert(pi, n) { return this.cardInstances.some(c => c.name === n && c.owner === pi); },
    _handIndizesOhneAufloesende: (ps) => ps.hand.map((_, i) => i),
  };
  for (const [name, hi, s] of brett) {
    e.cardInstances.push({ id: id++, name, zone: 'support', owner: 0, controller: 0, heroIdx: hi, zoneSlot: s, counters: {} });
    e.gs.players[0].supportZones[hi][s] = [name];
  }
  return e;
}

test('Bird stirbt nur, wenn danach 2 Handkarten bleiben — oder Frolake die Hand auffüllt', () => {
  const b = [[BIRD, MINI, 0]];
  assert.equal(LP.toetenErlaubt(lage({ hand: [FI, FI, SM, SM], brett: b }), 0), true);
  assert.equal(LP.toetenErlaubt(lage({ hand: [FI, FI, SM], brett: b }), 0), false);
  assert.equal(LP.toetenErlaubt(lage({ hand: [FI, FI, SM], brett: [...b, [FROLAKE, MINI, 1]] }), 0), true, 'Frolake liegt');
  assert.equal(LP.toetenErlaubt(lage({ hand: [FI, FI, FROLAKE], brett: b }), 0), true, 'Frolake kommt als Aktion');
  assert.equal(LP.toetenErlaubt(lage({ hand: [FI, FI, FROLAKE], brett: b }), 0, { aktion: true }), false, 'der Slap verbraucht die Aktion');
  assert.equal(LP.toetenErlaubt(lage({ hand: [FI, 'Glass of Marbles'], brett: b }), 0), true, 'Glass of Marbles zieht 2 nach');
});

test('Erste Runde: Gravedigger Slap tötet Bird vor jeder anderen Aktion; ohne Handreserve kommt Frolake', () => {
  const slap = { art: 'karte', cardName: 'Gravedigger Slap', heroIdx: MONIA }, fro = { art: 'karte', cardName: FROLAKE, heroIdx: MINI };
  const voll = lage({ phase: 3, hand: ['Gravedigger Slap', FROLAKE, FI, SM, FI], ablage: ['Cute Cat'], brett: [[BIRD, MINI, 0]] });
  assert.ok(L.vorrang(voll, 0, slap) > L.vorrang(voll, 0, fro));
  const knapp = lage({ phase: 3, hand: ['Gravedigger Slap', FROLAKE, FI], ablage: ['Cute Cat'], brett: [[BIRD, MINI, 0]] });
  assert.equal(L.vorrang(knapp, 0, slap), 0);
  assert.equal(!!L.veto(knapp, 0, slap), true, 'für Bird aufheben');
  assert.ok(L.vorrang(knapp, 0, fro) > 0);
  const da = lage({ phase: 3, hand: [FROLAKE, CANNON, FI], ab: { [MINI]: { [SM]: 3 } }, brett: [[PHOENIX, MINI, 0]] });
  assert.ok(L.vorrang(da, 0, fro) > L.vorrang(da, 0, { art: 'karte', cardName: CANNON, heroIdx: MINI }), 'Phoenix draußen: Frolake ist die beste Aktion');
});

test('Monia: nie für Bird, immer für Phoenix und Field Cannon', () => {
  const pd = (...namen) => ({ type: 'optionPicker', options: [{ id: 'save-all' }], _moniaInfo: { pi: 0, quelleOwner: 1, bilanz: 90, posten: namen.map(name => ({ name, eigen: true, gewinn: 30 })) } });
  const e = lage({ hand: [FI, FI, SM, SM, FI], brett: [[BIRD, MINI, 0]] });
  assert.equal(L.antwort(e, 0, pd(BIRD, 'Cute Dog')), null);
  assert.ok(L.beansprucht(e, 0, pd(BIRD)));
  assert.deepEqual(L.antwort(e, 0, pd(CANNON)), { optionId: 'save-all' });
  assert.deepEqual(L.antwort(e, 0, pd(BIRD, CANNON)), { optionId: 'save-all' });
  assert.deepEqual(L.antwort(e, 0, pd(PHOENIX)), { optionId: 'save-all' });
  const knapp = lage({ hand: [FI, FI, SM], brett: [[PHOENIX, MINI, 0]] });
  assert.equal(L.antwort(knapp, 0, pd('Cute Dog')), null, 'die Karten gehören Phoenix');
});

test('Forceful Revival: mit Fighting 3 Field Cannon oder Phoenix, sonst höchstens Frolake; nie tödlich für den Nutzer', () => {
  const ab = { [MONIA]: { [FI]: 3 } }, w = (o, hi = MONIA) => LP.revivalWahl(lage({ hand: [FI, SM, SM], ...o }), 0, hi)?.n;
  assert.equal(w({ ab, ablage: [CANNON, PHOENIX, 'Cute Cat'] }), CANNON);
  assert.equal(w({ ab, ablage: [CANNON, PHOENIX, 'Cute Cat', 'Cute Dog', 'Cute Bunny', FROLAKE, BIRD, 'Grave Worm', 'Harpyformer Choir'] }), PHOENIX, '9 Namen: Phoenix trifft härter');
  assert.equal(w({ ab, ablage: [PHOENIX, 'Cute Cat', 'Cute Dog'], brett: [[PHOENIX, MINI, 0]] }), undefined, 'nur ein Phoenix');
  assert.equal(w({ ablage: [CANNON, 'Cute Cat'] }), undefined, 'Fighting 1 reicht nicht: für Field Cannon aufheben');
  assert.equal(w({ ablage: [FROLAKE, 'Cute Cat'] }), FROLAKE);
  const schwach = lage({ ab, ablage: [CANNON] }); schwach.gs.players[0].heroes[MONIA].hp = 50;
  assert.equal(LP.revivalWahl(schwach, 0, MONIA), null);
  const e = lage({ ab, hand: [FI], ablage: [CANNON, 'Cute Cat'] });
  assert.deepEqual(L.antwort(e, 0, { type: 'cardGallery', title: 'Forceful Revival', cards: [{ name: 'Cute Cat' }, { name: CANNON }] }), { cardName: CANNON, source: 'discard' });
});

test('Triceras und Turtle werden abgeworfen, nicht beschworen', () => {
  const e = lage({ phase: 3, ab: { [MINI]: { [SM]: 3 } }, hand: ['Gigantisaur Triceras', 'Populated Island Turtle', CANNON, FI] });
  for (const n of ['Gigantisaur Triceras', 'Populated Island Turtle']) assert.equal(!!L.veto(e, 0, { art: 'karte', cardName: n, heroIdx: MINI }), true);
  assert.equal(!!L.veto(e, 0, { art: 'karte', cardName: CANNON, heroIdx: MINI }), false);
  assert.ok(LP.abwurfWert(e, 0, 'Gigantisaur Triceras') < 0 && LP.abwurfWert(e, 0, CANNON) > 50);
});

test('Summoning Magic auf Mini, Fighting auf Monia, bis Stufe 3', () => {
  const e = lage({ hand: [SM, FI] }), v = (n, hi, x = e) => !!L.veto(x, 0, { art: 'faehigkeitAnlegen', cardName: n, heroIdx: hi });
  assert.deepEqual([v(SM, MINI), v(SM, MONIA), v(SM, HEINZ)], [false, true, true]);
  assert.deepEqual([v(FI, MONIA), v(FI, MINI), v(FI, HEINZ)], [false, true, true]);
  assert.equal(v(SM, HEINZ, lage({ ab: { [MINI]: { [SM]: 3 } } })), false, 'Mini ist fertig');
  assert.equal(v(SM, HEINZ, lage({ tot: [MINI] })), false, 'Mini ist tot: der Nächste übernimmt');
});

test('Kleine Creatures nehmen den Schlüsselkarten keinen Platz', () => {
  const e = lage({ hand: ['Harpyformer Choir', FI, SM, SM] }), v = (x, n, hi) => !!L.veto(x, 0, { art: 'karte', cardName: n, heroIdx: hi, zusatz: true });
  assert.equal(v(e, 'Harpyformer Choir', HEINZ), false);
  assert.equal(v(e, 'Harpyformer Choir', MINI), true);
  const dog = { type: 'confirm', title: 'Cute Dog', cancellable: true };
  assert.equal(L.antwort(lage({ hand: [FI, SM, SM], brett: [['Cute Bunny', MINI, 0]] }), 0, dog), null, 'die letzten zwei Plätze gehören Bird und Frolake');
  assert.equal(L.antwort(lage({ hand: [FI, SM, SM] }), 0, dog), undefined);
  assert.equal(v(lage({ hand: ['Harpyformer Choir', FI], brett: [[PHOENIX, MINI, 0]] }), 'Harpyformer Choir', HEINZ), true, 'die letzten 2 Karten sind Phoenix\' Wiederbelebung');
});

test('Freiwilliger Schaden trifft auf der eigenen Seite nur Bird', () => {
  const e = lage({ brett: [[PHOENIX, MINI, 0], [BIRD, MINI, 1]] }), eigen = (i) => ({ id: `e${i}`, type: 'equip', owner: 0, heroIdx: MINI, slotIdx: i, cardName: e.cardInstances[i].name, cardInstance: e.cardInstances[i] });
  const vt = [eigen(0), eigen(1), { id: 'h', type: 'hero', owner: 1, heroIdx: 0, cardName: 'A' }, { id: 'k', type: 'equip', owner: 1, heroIdx: 0, slotIdx: 0, cardName: 'Cute Cat' }], config = { title: 'Skull Necklace' };
  assert.deepEqual(L.zielAnpassen(e, 0, { validTargets: vt, config }, ['e0']), ['k'], 'die Creature fällt, der Hero nicht');
  assert.deepEqual(LP.zielAnpassen(e, 0, { validTargets: vt, config: { title: CANNON, baseDamage: 400 } }, ['e0']), ['h'], 'Todesstoß am Hero');
  assert.equal(LP.zielAnpassen(e, 0, { validTargets: vt, config }, ['e1']), undefined, 'Bird darf');
  assert.equal(LP.zielAnpassen(e, 0, { validTargets: vt, config }, ['h']), undefined);
  assert.equal(LP.zielAnpassen(e, 0, { validTargets: vt.slice(0, 2), config }, ['e0']), undefined, 'erzwungen: nur eigene Ziele');
});

test('Golden Ankh: der tote Hero mit Summoning Magic 3 bringt Field Cannon aus der Hand', () => {
  const ab = { [MINI]: { [SM]: 3 } }, e = lage({ ab, tot: [MINI], hand: ['Golden Ankh', CANNON] });
  assert.equal(LP.ankhHeld(e, 0), MINI);
  assert.equal(L.vorrang(e, 0, { art: 'artefakt', cardName: 'Golden Ankh' }), 3);
  assert.deepEqual(L.ziel(e, 0, { validTargets: [{ id: 'a', type: 'hero', owner: 0, heroIdx: HEINZ }, { id: 'b', type: 'hero', owner: 0, heroIdx: MINI }], config: { title: 'Golden Ankh' } }), ['b']);
  assert.equal(LP.ankhHeld(lage({ ab, tot: [MINI], hand: ['Golden Ankh', FI] }), 0), -1);
  assert.equal(LP.ankhHeld(lage({ ab, hand: ['Golden Ankh', CANNON] }), 0), -1);
});
