'use strict';
// Spielgestalter 29.12.2026 („Bone Rush"): Skeleton Necromancer ist das beste Ziel für Magenta und Vacarn, WENN ein zweites Skeleton in der Ablage liegt; Cosmic Skeleton immer zu Alice;
// Vacarns freie Zone gehört Summoning Magic; normale Beschwörungen zu den anderen Heroes; Divine Gift of Fire sofort; Golden Ankh für jeden nützlichen Hero.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const L = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-skeletons');

const NEKRO = 'Skeleton Necromancer', COSMIC = 'Cosmic Skeleton', MAGE = 'Skeleton Mage', BARD = 'Skeleton Bard', GUARD = 'Aggressive Town Guard', RAIN = 'Rain of Arrows', GIFT = 'Divine Gift of Fire', ANKH = 'Golden Ankh';
const SM = 'Summoning Magic', DM = 'Destruction Magic', NECRO = 'Necromancy';
const MAGENTA = 0, VACARN = 1, ALICE = 2, MN = 'Cute Nerd Magenta', VN = 'Vacarn, the Dark Goblin Necromancer', AN = 'Alice, the Puppeteer Girl';
let id = 1;
/** `brett`: [[Name, heroIdx, slot], …]; `ab`: überschreibt die Abilities je Hero */
function lage({ hand = [], deck, ablage = [], brett = [], geg = [], phase = 2, gold = 12, tot = [], gegHp = [400, 400, 400], fertig = [], ab = {}, geschuetzt = false } = {}) {
  const zonen = () => [0, 1, 2].map(() => [[], [], []]), start = { [MAGENTA]: { Charme: 1, Creativity: 1 }, [VACARN]: { Leadership: 1, [NECRO]: 1, [SM]: 1 }, [ALICE]: { [DM]: 1, [SM]: 1 }, ...ab };
  const stapel = [0, 1, 2].map(i => Object.entries(start[i]).map(([n, k]) => Array(k).fill(n)));
  const e = {
    gs: { turn: 5, activePlayer: 0, currentPhase: phase, firstTurnProtectedPlayer: geschuetzt ? 1 : -1, hoptUsed: Object.fromEntries(fertig.map(k => [k, 5])), players: [
      { username: 'CPU', gold, hand: [...hand], mainDeck: deck || [NEKRO, NEKRO, COSMIC, COSMIC, MAGE, MAGE, BARD, 'Skeleton Archer', 'Skeleton Reaper', GUARD, 'Mystery Box', GIFT], discardPile: [...ablage], supportZones: zonen(), abilityZones: stapel,
        heroes: [MN, VN, AN].map((name, i) => ({ name, hp: tot.includes(i) ? 0 : 300, maxHp: 400, statuses: {} })) },
      { username: 'Gegner', hand: ['x'], mainDeck: [], discardPile: [], supportZones: zonen(), abilityZones: [[], [], []], heroes: gegHp.map((hp, i) => ({ name: `G${i}`, hp, maxHp: 400, statuses: {} })) }] },
    cardInstances: [],
    opponentOf: (pi) => 1 - pi,   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(), getEffectiveCardData: (c) => getCardDB()[c.name], zaehltAlsCreature: () => true, isOmniImmune: () => false, canReviveHero: () => true, kreaturWert: () => 60,
    heroHoptKey: (n, pi) => `hero:${n}:${pi}`, physicalSide: (c) => c.owner,
    heroMeetsLevelReq: (pi, hi, cd) => (cd.level || 0) <= (stapel[hi].find(z => z[0] === cd.spellSchool1)?.length || 0),
  };
  const leg = (seite, [name, hi, s]) => { e.cardInstances.push({ id: id++, name, zone: 'support', owner: seite, controller: seite, heroIdx: hi, zoneSlot: s, turnPlayed: 3, counters: {} }); e.gs.players[seite].supportZones[hi][s] = [name]; };
  brett.forEach(b => leg(0, b)); geg.forEach(b => leg(1, b));
  return e;
}
const galerie = (title, namen) => ({ type: 'cardGallery', title, cards: namen.map(name => ({ name, source: 'deck' })) });
const abwurf = (title, hand) => ({ type: 'forceDiscard', title, eligibleIndices: hand.map((_, i) => i) });

test('Magenta wirft Cosmic Skeleton ab und schickt Skeleton Necromancer hinterher', () => {
  const hand = [GUARD, COSMIC, RAIN];
  assert.equal(L.antwort(lage({ hand }), 0, abwurf(MN, hand)).cardName, COSMIC);
  assert.equal(L.antwort(lage({ hand: [GUARD, RAIN], ablage: [COSMIC] }), 0, galerie(MN, [GIFT, GUARD, MAGE, NEKRO])).cardName, NEKRO);
  assert.notEqual(L.antwort(lage({ hand: [RAIN], ablage: ['Glass of Marbles'] }), 0, galerie(MN, [GIFT, GUARD, MAGE, NEKRO])).cardName, NEKRO, 'ohne zweites Skeleton kein Necromancer');
  assert.equal(LP.futterWert(lage(), 0, GIFT, 'deck'), -300);
});

test('Vacarn holt Necromancer nur mit zweitem Skeleton, sonst eines, das selbst wirkt', () => {
  const w = (o) => L.antwort(lage({ hand: [GUARD], ...o }), 0, galerie(NECRO, [...new Set(o.ablage)])).cardName;
  assert.equal(w({ ablage: [NEKRO, COSMIC, MAGE, GUARD] }), NEKRO);
  assert.equal(w({ ablage: [NEKRO, MAGE], hand: [] }), MAGE, 'ohne Handkarte kann Necromancer nicht bezahlen');
  assert.notEqual(w({ ablage: [GUARD, 'Skeleton Archer'] }), GUARD, 'Town Guard käme negiert');
  assert.equal(w({ ablage: [COSMIC, 'Skeleton Healer'] }), 'Skeleton Healer', 'Cosmic wartet auf Alice');
});

test('Erst Magenta, dann Necromancy', () => {
  const nec = { art: 'faehigkeit', cardName: NECRO, heroIdx: VACARN }, vor = lage({ hand: [GUARD], ablage: [MAGE] }), nach = lage({ hand: [GUARD], ablage: [MAGE], fertig: [`hero:${MN}:0`] });
  assert.equal(L.vorrang(vor, 0, { art: 'heldEffekt', cardName: MN, heroIdx: MAGENTA }), 10);
  assert.ok(L.veto(vor, 0, nec));
  assert.ok(!L.veto(nach, 0, nec));
  assert.ok(L.vorrang(nach, 0, nec) > 0);
});

test('Cosmic Skeleton liegt bei Alice, andere Skeletons bei Magenta', () => {
  const pd = (o) => ({ type: 'zonePick', title: NEKRO, zones: [0, 1, 2].map(heroIdx => ({ heroIdx, slotIdx: 0, owner: 0 })), ...o });
  assert.equal(L.antwort(lage({ ablage: [COSMIC] }), 0, pd()).heroIdx, ALICE);
  assert.equal(L.antwort(lage({ ablage: [MAGE] }), 0, pd()).heroIdx, MAGENTA);
  const v = (n, hi) => !!L.veto(lage({ hand: [n], ab: { [MAGENTA]: { [SM]: 1 } } }), 0, { art: 'karte', cardName: n, heroIdx: hi });
  assert.deepEqual([v(COSMIC, ALICE), v(COSMIC, VACARN), v(COSMIC, MAGENTA)], [false, true, true]);
  assert.deepEqual([v(MAGE, MAGENTA), v(MAGE, VACARN)], [false, true]);
});

test('Summoning Magic zuerst auf Vacarn; seine freie Zone bleibt dafür frei', () => {
  const ohne = { [VACARN]: { Leadership: 1, [NECRO]: 1 } }, v = (n, hi, o) => !!L.veto(lage(o), 0, { art: 'faehigkeitAnlegen', cardName: n, heroIdx: hi });
  assert.deepEqual([v(SM, VACARN, { ab: ohne }), v(SM, MAGENTA, { ab: ohne }), v('Inventing', VACARN, { ab: ohne }), v('Inventing', ALICE, { ab: ohne })], [false, true, true, false]);
  assert.equal(v(SM, MAGENTA), false);
  assert.equal(L.antwort(lage({ ab: ohne }), 0, galerie('Cute Cheese', [COSMIC, GUARD, 'Harpyformer Choir', MAGE])).cardName, 'Harpyformer Choir', 'sie sucht Summoning Magic');
});

test('Rain of Arrows gegen die beste Creature abgewogen', () => {
  const r = { art: 'karte', cardName: RAIN, heroIdx: ALICE, zusatz: false }, b = [[GUARD, MAGENTA, 0], [MAGE, MAGENTA, 1], [BARD, MAGENTA, 2], [COSMIC, ALICE, 0]];
  assert.ok(L.veto(lage({ phase: 3, hand: [RAIN, MAGE], brett: b.slice(0, 1) }), 0, r));
  const toedlich = lage({ phase: 3, hand: [RAIN, MAGE], brett: b, gegHp: [120, 400, 400] });
  assert.ok(!L.veto(toedlich, 0, r));
  assert.ok(L.vorrang(toedlich, 0, r) > L.vorrang(toedlich, 0, { art: 'karte', cardName: MAGE, heroIdx: ALICE, zusatz: false }));
});

test('Divine Gift of Fire: sofort, aber nicht gegen den geschützten Gegner; nie abwerfen oder zurückmischen', () => {
  const g = { art: 'karte', cardName: GIFT, heroIdx: ALICE, zusatz: true };
  assert.equal(L.vorrang(lage(), 0, g), 20);
  assert.ok(L.veto(lage({ geschuetzt: true }), 0, g));
  const hand = [GIFT, 'Necromancy'];
  assert.equal(L.antwort(lage({ hand }), 0, abwurf(MN, hand)).cardName, 'Necromancy');
  assert.deepEqual(L.antwort(lage({ hand }), 0, { type: 'handPick', title: 'Leadership Lv1', eligibleIndices: [0, 1], maxSelect: 1 }).selectedCards.map(c => c.cardName), ['Necromancy']);
});

test('Golden Ankh: jeder Hero, dessen Rückkehr in diesem Zug etwas bringt', () => {
  assert.equal(LP.ankhHeld(lage({ hand: [ANKH], tot: [VACARN], ablage: [NEKRO, COSMIC] }), 0), VACARN);
  assert.equal(LP.ankhHeld(lage({ hand: [ANKH, GIFT], tot: [ALICE] }), 0), ALICE);
  assert.equal(LP.ankhHeld(lage({ hand: [ANKH], tot: [ALICE], brett: [[COSMIC, ALICE, 0]] }), 0), ALICE, 'Cosmic Skeleton schießt wieder');
  assert.equal(LP.ankhHeld(lage({ hand: [ANKH], tot: [VACARN] }), 0), -1, 'leere Ablage');
  assert.ok(L.veto(lage({ hand: [ANKH] }), 0, { art: 'artefakt', cardName: ANKH }));
});

test('Skeleton Bard wählt den stärksten Effekt', () => {
  const e = lage({ hand: [], brett: [[COSMIC, ALICE, 0], [MAGE, MAGENTA, 0], [BARD, MAGENTA, 1]], gegHp: [150, 400, 400] });
  assert.deepEqual(L.ziel(e, 0, { validTargets: [{ id: 'm', cardName: MAGE, heroIdx: MAGENTA }, { id: 'c', cardName: COSMIC, heroIdx: ALICE }], config: { title: BARD } }), ['c']);
});
