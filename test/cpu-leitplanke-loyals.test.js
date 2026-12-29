'use strict';
// Spielgestalter 29.12.2026 („Man's Best Friends"): Book of Doom besiegt die eigenen Loyals, solange Loyal Terrier liegt; erst schießt Alice, dann verlässt eine eigene Creature das Brett;
// Golden Ankh holt Alice zurück; Orthos' zweite Beschwörung geht vor; Rottweiler holt Pinpom, Hountriever oder Terrier.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const L = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-loyals');

const HOUNT = 'Loyal Hountriever', PINPOM = 'Loyal Pinpom', TERRIER = 'Loyal Terrier', ROTT = 'Loyal Rottweiler', LABRA = 'Loyal Labradoodle', BONE = 'Loyal Bone Dog';
const DOOM = 'Book of Doom', ANKH = 'Golden Ankh', INGO = 0, ORTHOS = 1, ALICE = 2, ALICEN = 'Alice, the Puppeteer Girl', ORTHOSN = 'Orthos, the Loyal Guard Dog';
let id = 1;
/** `brett`: [[Name, heroIdx, slot, frisch?], …], `geg`: [[Name, heroIdx, slot], …] */
function lage({ hand = [], brett = [], geg = [], phase = 2, zug = 5, gold = 20, tot = [], gegHp = [400, 400, 400], hopt = {}, ab = {} } = {}) {
  const zonen = () => [0, 1, 2].map(() => [[], [], []]), h = (name, hp) => ({ name, hp, maxHp: 400, statuses: {} });
  const e = {
    gs: { turn: zug, activePlayer: 0, currentPhase: phase, firstTurnProtectedPlayer: -1, hoptUsed: Object.fromEntries(Object.entries(hopt).map(([k]) => [k, zug])), players: [
      { username: 'CPU', gold, hand: [...hand], mainDeck: Array(12).fill(TERRIER), discardPile: [], supportZones: zonen(), abilityZones: [0, 1, 2].map(i => Object.entries(ab[i] || {}).map(([n, k]) => Array(k).fill(n))),
        heroes: ['Ingo, Investor of Evil', ORTHOSN, ALICEN].map((n, i) => h(n, tot.includes(i) ? 0 : 400)) },
      { username: 'Gegner', gold: 0, hand: [], mainDeck: [], discardPile: [], supportZones: zonen(), abilityZones: [[], [], []], heroes: ['A', 'B', 'C'].map((n, i) => h(n, gegHp[i])) }] },
    cardInstances: [],
    opponentOf: (pi) => 1 - pi,   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(), getEffectiveCardData: (c) => getCardDB()[c.name], zaehltAlsCreature: () => true, isOmniImmune: () => false, canReviveHero: () => true,
    heroHoptKey: (n, pi) => `hero:${n}:${pi}`, physicalSide: (c) => c.owner, kreaturWert: () => 60,
  };
  const leg = (seite, [name, hi, s, frisch]) => {
    e.cardInstances.push({ id: id++, name, zone: 'support', owner: seite, controller: seite, originalOwner: seite, heroIdx: hi, zoneSlot: s, turnPlayed: frisch ? zug : zug - 2, counters: {} });
    e.gs.players[seite].supportZones[hi][s] = [name];
  };
  brett.forEach(b => leg(0, b)); geg.forEach(b => leg(1, b));
  return e;
}
const ziele = (e) => [...[0, 1].flatMap(p => e.gs.players[p].heroes.map((h, i) => ({ id: `h${p}${i}`, type: 'hero', owner: p, heroIdx: i })).filter(t => e.gs.players[t.owner].heroes[t.heroIdx].hp > 0)),
  ...e.cardInstances.map(c => ({ id: `${c.owner}:${c.name}`, type: 'equip', owner: c.owner, heroIdx: c.heroIdx, slotIdx: c.zoneSlot, cardName: c.name, cardInstance: c }))];
const geschossen = { [`hero:${ALICEN}:0`]: 1 };

test('Book of Doom: mit zwei Terriern sterben die eigenen Loyals, um einen Hero zu besiegen', () => {
  const e = lage({ hopt: geschossen, brett: [[TERRIER, INGO, 0], [TERRIER, INGO, 1], [PINPOM, ORTHOS, 0], [HOUNT, ORTHOS, 1]], gegHp: [400, 250, 400] });
  const p = LP.doomPlan(e, 0, ziele(e), 3);
  assert.deepEqual([...p.ids].sort(), ['0:Loyal Hountriever', '0:Loyal Pinpom', 'h11'], '1 direkter Treffer + 2 Tode × 2 Terrier = 250');
  assert.equal(p.fokus, '1-1');
  assert.ok(!p.ids.includes(`0:${TERRIER}`), 'die Terrier bleiben');
});

test('Book of Doom: ohne Terrier, unter Labradoodle oder vor Alices Schuss kein eigenes Ziel', () => {
  const eigene = (o) => { const e = lage({ hopt: geschossen, gegHp: [100, 400, 400], ...o }); return (LP.doomPlan(e, 0, ziele(e), 4)?.ids || []).filter(x => x.startsWith('0:')); };
  const b = [[TERRIER, INGO, 0], [PINPOM, ORTHOS, 0]];
  assert.deepEqual(eigene({ brett: b }), [`0:${PINPOM}`]);
  assert.deepEqual(eigene({ brett: b.slice(1) }), []);
  assert.deepEqual(eigene({ brett: [...b, [LABRA, ORTHOS, 1]] }), []);
  assert.deepEqual(eigene({ brett: b, hopt: {} }), [], 'Alice schießt zuerst');
});

test('Erst Alice, dann Book of Doom und Rottweiler', () => {
  const b = [[TERRIER, INGO, 0], [ROTT, ORTHOS, 0]], vor = lage({ hand: [DOOM], brett: b, gegHp: [50, 400, 400] }), nach = lage({ hand: [DOOM], brett: b, gegHp: [50, 400, 400], hopt: geschossen });
  assert.equal(L.vorrang(vor, 0, { art: 'heldEffekt', cardName: ALICEN, heroIdx: ALICE }), 10);
  assert.ok(L.veto(vor, 0, { art: 'artefakt', cardName: DOOM }));
  assert.ok(L.veto(vor, 0, { art: 'kreaturEffekt', cardName: ROTT }));
  assert.ok(!L.veto(nach, 0, { art: 'kreaturEffekt', cardName: ROTT }));
  assert.equal(L.vorrang(nach, 0, { art: 'kreaturEffekt', cardName: ROTT }), 3);
  assert.ok(!L.veto(lage({ brett: [[ROTT, ORTHOS, 0, true]] }), 0, { art: 'kreaturEffekt', cardName: ROTT }), 'nichts zu verschießen');
});

test('Volles Brett: Gold bleibt für Book of Doom, und die Suche holt es', () => {
  const voll = [[TERRIER, INGO, 0], [TERRIER, INGO, 1], [PINPOM, INGO, 2], [PINPOM, ORTHOS, 0], [HOUNT, ORTHOS, 1], [ROTT, ORTHOS, 2], [PINPOM, ALICE, 0], [HOUNT, ALICE, 1], [PINPOM, ALICE, 2]];
  const e = lage({ hand: [DOOM, 'Wheels', HOUNT], gold: 18, brett: voll });
  assert.ok(L.veto(e, 0, { art: 'artefakt', cardName: 'Wheels' }), 'erst Alice, dann Book of Doom');
  assert.ok(!L.veto(lage({ hand: [DOOM, 'Wheels', HOUNT], gold: 28, brett: voll }), 0, { art: 'artefakt', cardName: 'Wheels' }));
  const ohne = lage({ hand: [HOUNT], geg: [['Field Cannon', 0, 0]], gold: 30, brett: voll });
  assert.equal(LP.suchWert(ohne, 0, 'Dark Gear', 0), 0, 'kein Platz für die gestohlene Creature');
  assert.ok(LP.suchWert(ohne, 0, DOOM, 0) > LP.suchWert(ohne, 0, TERRIER, 0));
  const nach = lage({ hopt: geschossen, hand: [DOOM, HOUNT, TERRIER], gold: 12, brett: voll });
  assert.ok(LP.doomPlan(nach, 0, ziele(nach), 3).opfer >= 2);
});

test('Golden Ankh: Alice für einen Schuss ab 100, sonst aufheben; Gold dafür zurücklegen', () => {
  const b = [[TERRIER, INGO, 0], [PINPOM, ORTHOS, 0], [HOUNT, ORTHOS, 1]], e = lage({ hand: [ANKH], tot: [ALICE], brett: b });
  assert.equal(LP.ankhHeld(e, 0), ALICE);
  assert.equal(L.vorrang(e, 0, { art: 'artefakt', cardName: ANKH }), 6);
  assert.deepEqual(L.ziel(e, 0, { validTargets: [{ id: 'o', type: 'hero', owner: 0, heroIdx: ORTHOS }, { id: 'a', type: 'hero', owner: 0, heroIdx: ALICE }], config: { title: ANKH } }), ['a']);
  assert.ok(L.veto(lage({ hand: [ANKH], tot: [ALICE], brett: b.slice(0, 1) }), 0, { art: 'artefakt', cardName: ANKH }), 'nur 50 Schaden');
  assert.ok(LP.suchWert(e, 0, ANKH, 0) > LP.suchWert(e, 0, DOOM, 0));
});

test('Orthos beschwört, wenn er zwei Loyals bringen kann; ein einzelner geht zu den anderen', () => {
  const v = (e, n, hi) => L.vorrang(e, 0, { art: 'karte', cardName: n, heroIdx: hi });
  const zwei = lage({ phase: 3, hand: [HOUNT, PINPOM, TERRIER] });
  assert.ok(v(zwei, HOUNT, ORTHOS) > v(zwei, HOUNT, ALICE));
  assert.ok(v(zwei, HOUNT, ORTHOS) > v(zwei, PINPOM, ORTHOS), 'Hountriever zuerst: er zieht für jeden weiteren');
  const einer = lage({ phase: 3, hand: [HOUNT] });
  assert.ok(v(einer, HOUNT, ALICE) > v(einer, HOUNT, ORTHOS));
  assert.deepEqual(L.antwort(lage({ phase: 3, hand: [PINPOM, BONE, TERRIER], brett: [[HOUNT, ORTHOS, 0]] }), 0, { type: 'cardGallery', title: ORTHOSN, cards: [BONE, PINPOM, TERRIER].map(name => ({ name, source: 'hand' })) }), { cardName: PINPOM, source: 'hand' });
});

test('Rottweiler: Pinpom mit Nachschub auf der Hand, sonst Terrier oder Hountriever', () => {
  const alle = [BONE, HOUNT, LABRA, PINPOM, TERRIER];
  assert.equal(LP.rottweilerWahl(lage({ hand: [HOUNT], brett: [[TERRIER, INGO, 0]] }), 0, alle), PINPOM);
  assert.equal(LP.rottweilerWahl(lage({ hand: [], brett: [[TERRIER, INGO, 0]] }), 0, alle), HOUNT);
  assert.equal(LP.rottweilerWahl(lage({ hand: [], brett: [[HOUNT, INGO, 0]] }), 0, alle), TERRIER);
});

test('Bone Dog rettet, aber nicht den für Rottweiler geopferten Platz; Performance nie auf Alice', () => {
  const pd = (von) => ({ type: 'confirm', title: BONE, message: `${PINPOM} is about to be defeated by ${von}! Activate ${BONE}?` });
  assert.equal(L.antwort(lage(), 0, pd(ROTT)), null);
  assert.deepEqual(L.antwort(lage(), 0, pd('Fireball')), { confirmed: true });
  const v = (n, hi, o) => !!L.veto(lage(o), 0, { art: 'faehigkeitAnlegen', cardName: n, heroIdx: hi });
  assert.deepEqual([v('Performance', ALICE), v('Performance', ORTHOS), v('Alchemy', ALICE), v('Alchemy', INGO)], [true, false, true, false]);
  assert.equal(v('Alchemy', ALICE, { tot: [INGO, ORTHOS] }), false);
});

test('Terrier: Todesstoß vor allem anderen; Magic Lamp zeigt nur Loyals', () => {
  const e = lage({ gegHp: [300, 50, 400], geg: [['Cute Cat', 0, 0]] }), vt = ziele(e).filter(t => t.owner === 1);
  assert.deepEqual(L.ziel(e, 0, { validTargets: vt, config: { title: TERRIER, baseDamage: 50 } }), ['h11']);
  const r = L.antwort(e, 0, { type: 'cardGalleryMulti', title: 'Magic Lamp', selectCount: 3, cards: [DOOM, 'Wheels', HOUNT, PINPOM, TERRIER, BONE].map(name => ({ name })) });
  assert.equal(r.selectedCards.length, 3);
  assert.ok(r.selectedCards.every(n => n.startsWith('Loyal ')));
});
