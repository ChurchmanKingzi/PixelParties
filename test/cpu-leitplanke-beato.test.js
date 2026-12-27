'use strict';
// Spielgestalter 27.12.2026 („Dance of the Butterflies"): schnell alle fünf Schulen abhaken und aufsteigen; Graveyard Gathering bringt die Ascended-Karte von selbst; Slippery Skates
// gehören AUF Beato und verteilen die Beasts; Camel nicht auf ihren Surprise-Platz; Baihu, Qinglong, Zhuque, Xuanwu.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-beato');

const WITCH = 'Beato, the Butterfly Witch', ETERNAL = 'Beato, the Eternal Butterfly', ELANA = 'Elana, the Rocky Rebel', WILLY = 'Willy, the Valiant Leprechaun';
const [BAIHU, QING, XUAN, ZHU] = ['Baihu', 'Qinglong', 'Xuanwu', 'Zhuque'].map(n => `Cardinal Beast ${n}`);
const SCHULEN = ['Destruction Magic', 'Decay Magic', 'Magic Arts', 'Support Magic', 'Summoning Magic'];
const GIFT = 'Divine Gift of Creation', GG = 'Graveyard Gathering', SKATES = 'Slippery Skates', GUARD = 'Aggressive Town Guard', CAMEL = 'Pure Advantage Camel';
const DECK = [BAIHU, QING, XUAN, ZHU, ETERNAL, GG, GG, 'Burning Finger', 'Controlled Attack', 'Torchure', GIFT, 'Brilliant Idea', GUARD, CAMEL, SKATES, 'Booby Trap', 'Juice', 'Alchemy', 'Alchemy', 'Fireshield'];

/** `fertig`: schon abgehakte Schulen; `oben`: aufgestiegen; `brett`: [[Held, Zone, Name], …]. */
function neu({ hand = [], fertig = [], oben = false, brett = [], phase = 2, hp = [400, 300, 400], deck = DECK } = {}) {
  const leer = () => [[], [], []];
  const held = (name, h) => ({ name, hp: h, maxHp: 600, atk: 40, baseAtk: 40, statuses: {}, buffs: {} });
  const seite = (u, h, namen, hps, d) => ({ username: u, socketId: null, hand: [...h], heroes: namen.map((n, i) => held(n, hps[i])), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()],
    surpriseZones: leer(), abilityGivenThisTurn: [false, false, false], mainDeck: [...d], potionDeck: [], discardPile: [], deletedPile: [], gold: 0 });
  const gs = { turn: 5, activePlayer: 0, currentPhase: phase, hoptUsed: {}, areaZones: [[], []], players: [
    seite('CPU', hand, [ELANA, oben ? ETERNAL : WITCH, WILLY], hp, deck), seite('Gegner', [], ['Toras, Master of all Weapons', 'Kit, the Shark Researcher', 'Fiona, the Princess of Blackport'], [400, 400, 400], [])] };
  if (!oben) gs.players[0].heroes[1].ascensionOrbs = SCHULEN.map(school => ({ school, collected: fertig.includes(school) }));
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {};
  for (const [hi, z, n] of brett) { gs.players[0].supportZones[hi][z] = [n]; e._trackCard(n, 0, 'support', hi, z); }
  return e;
}
const ohne = (...s) => SCHULEN.filter(x => !s.includes(x));
const karte = (e, n, heroIdx = 1, mehr = {}) => LP.veto(e, 0, { art: 'karte', cardName: n, heroIdx, ...mehr });
const gift = (e) => LP.antwort(e, 0, { type: 'cardGalleryMulti', title: GIFT, selectCount: 2, cards: [...new Set(DECK)].map(name => ({ name })) }).selectedCards;

test('Gilt für Beato mit den Beasts; fehlende Schulen haben Vorrang, und zwar bei Beato selbst', () => {
  const e = neu({ hand: [GUARD, 'Controlled Attack'], fertig: ohne('Summoning Magic', 'Decay Magic') });
  assert.equal(LP.gilt(e, 0), true);
  assert.equal(LP.gilt(e, 1), false);
  assert.ok(LP.vorrang(e, 0, { art: 'karte', cardName: GUARD, heroIdx: 1 }) > 0);
  assert.equal(karte(e, GUARD, 0), true, 'nur Beatos eigene Beschwörung zählt');
  assert.equal(karte(e, GUARD, 1), false);
});

test('Divine Gift: fehlt genau eine Schule, holt sie EINE Karte (nicht gesperrt), sonst zwei; die Ascended-Karte sucht sie nicht, wenn Gathering da ist', () => {
  assert.deepEqual(gift(neu({ hand: [GG], fertig: ohne('Destruction Magic', 'Magic Arts', 'Support Magic') })), ['Burning Finger']);
  const zwei = gift(neu({ hand: [GG], fertig: [] }));
  assert.equal(zwei.length, 2);
  assert.ok(!zwei.includes(ETERNAL));
  assert.ok(gift(neu({ hand: [], fertig: ohne('Magic Arts', 'Support Magic', 'Decay Magic') })).includes(GG), 'Gathering hakt Magic Arts ab und bringt sie mit');
});

test('Aufstiegsbonus und Suchen: Beasts in der Reihenfolge Baihu, Qinglong, Zhuque, Xuanwu', () => {
  const bonus = (hand) => LP.antwort(neu({ hand, oben: true }), 0, { type: 'cardGalleryMulti', title: 'Ascension Bonus — Eternal Butterfly', selectCount: 2, cards: DECK.map(name => ({ name })) }).selectedCards;
  assert.deepEqual(bonus([]), [BAIHU, QING]);
  assert.deepEqual(bonus([BAIHU]), [QING, ZHU]);
  const e = neu({ oben: true, hand: [BAIHU, 'Burning Finger'] });
  assert.ok(LP.vorrang(e, 0, { art: 'karte', cardName: BAIHU, heroIdx: 1 }) > LP.vorrang(e, 0, { art: 'karte', cardName: XUAN, heroIdx: 1 }));
  assert.equal(karte(e, 'Burning Finger', 1, { zusatz: false }), true, 'jede Aktion ist ein Beast');
});

test('Skates nur auf Beato, eine Kopie; sie schieben zuerst den Town Guard, dann die Beasts zum Nachbarn mit dem meisten Platz', () => {
  const e = neu({ hand: [SKATES] });
  assert.deepEqual([0, 1, 2].map(heroIdx => LP.veto(e, 0, { art: 'ausruesten', cardName: SKATES, heroIdx })), [true, false, true]);
  assert.equal(LP.veto(neu({ hand: [SKATES], brett: [[1, 0, SKATES]] }), 0, { art: 'artefakt', cardName: SKATES }), true);
  const b = neu({ oben: true, brett: [[1, 0, SKATES], [1, 1, BAIHU], [1, 2, GUARD], [0, 0, GUARD]] });
  const pd = { type: 'skatesMove', heroIdx: 1, destZones: [{ heroIdx: 0, slotIdx: 1 }, { heroIdx: 2, slotIdx: 0 }] };
  assert.deepEqual(LP.antwort(b, 0, { ...pd, creatures: [{ zoneSlot: 1, name: BAIHU }, { zoneSlot: 2, name: GUARD }] }), { creatureSlot: 2, destHeroIdx: 2, destSlot: 0 });
  assert.equal(LP.antwort(b, 0, { ...pd, creatures: [{ zoneSlot: 1, name: BAIHU }] }).creatureSlot, 1);
  assert.ok(LP.vorrang(b, 0, { art: 'ausruestungsEffekt', cardName: SKATES, heroIdx: 1 }) > 0);
});

test('Ohne Skates bleibt Beatos letzte Zone für sie frei — sonst wäre das vierte Beast unmöglich', () => {
  const brett = [[1, 0, BAIHU], [1, 1, QING]];
  const e = neu({ oben: true, hand: [ZHU], brett });
  assert.equal(karte(e, ZHU), true);
  assert.ok(LP.bedarf(e, 0, SKATES) > LP.bedarf(e, 0, XUAN));
  assert.equal(karte(neu({ oben: true, hand: [ZHU], brett, deck: DECK.filter(n => n !== SKATES) }), ZHU), false, 'gibt es keine mehr, kommt das dritte Beast');
  assert.equal(karte(neu({ oben: true, hand: [ZHU], brett: [[1, 0, BAIHU], [1, 1, SKATES]] }), ZHU), false);
});

test('Camel nicht auf Beatos Surprise-Platz — außer sie hakt als Einzige die Schule ab', () => {
  const v = (o) => LP.veto(neu(o), 0, { art: 'ueberraschung', cardName: CAMEL, heroIdx: 1 });
  assert.equal(v({ fertig: SCHULEN }), true);
  assert.equal(v({ hand: [GUARD] }), true);
  assert.equal(v({ hand: [CAMEL] }), false);
  assert.equal(LP.veto(neu({}), 0, { art: 'ueberraschung', cardName: 'Booby Trap', heroIdx: 1 }), false);
});

test('Torchure auf Elana/Willy für die zweite Aktion; Juice heilt das Gift erst danach', () => {
  const e = neu({ oben: true, hand: [BAIHU, QING, 'Juice'] });
  assert.equal(LP.torchureLohnt(e, 0), true);
  const ziele = [0, 1, 2].map(i => ({ id: `hero-0-${i}`, type: 'hero', owner: 0, heroIdx: i }));
  assert.notDeepEqual(LP.ziel(e, 0, { validTargets: ziele, config: { title: 'Torchure' } }), ['hero-0-1']);
  e.gs.players[0].heroes[0].statuses.poisoned = { stacks: 4, _torchure: { owner: 0, turn: 3 } };
  assert.equal(LP.nurOffenesGift(e, 0), true, 'Runde der zweiten Aktion, sie steht noch aus');
  assert.equal(LP.antwort(e, 0, { type: 'confirm', title: 'Juice' }).confirmed, false);
  e.gs.currentPhase = 4;
  assert.equal(LP.nurOffenesGift(e, 0), false);
  assert.ok(LP.vorrang(e, 0, { art: 'artefakt', cardName: 'Juice' }) > 0);
});

test('Elana mischt keine Beasts weg und zieht das Deck nicht leer; Combo-Teile werden zuletzt abgeworfen', () => {
  assert.equal(LP.elanaLohnt(neu({ oben: true, hand: [BAIHU] }), 0), false);
  assert.equal(LP.elanaLohnt(neu({ oben: true, hand: ['Juice'] }), 0), true);
  assert.equal(LP.elanaLohnt(neu({ oben: true, hand: ['Juice'], deck: [BAIHU, QING, XUAN, ZHU] }), 0), false);
  assert.equal(LP.elanaLohnt(neu({ hand: [GG, 'Burning Finger', 'Controlled Attack', GIFT, GUARD] }), 0), false);
  assert.equal(LP.elanaLohnt(neu({ hand: ['Alchemy', 'Juice', 'Fireshield'] }), 0), true);
  const e = neu({ hand: [BAIHU, ETERNAL, 'Burning Finger', 'Controlled Attack', 'Juice'], fertig: ohne('Destruction Magic') });
  assert.ok(['Controlled Attack', 'Juice'].includes(LP.antwort(e, 0, { type: 'forceDiscard' }).cardName));
});
