'use strict';
// Spielgestalter 27.12.2026 („Big Stomp!"): Kit schnell auf Summoning Magic 3, King Trex in Kits Zonen, immer ein möglicher Hero für Chimera, danach ein zweiter Beschwörer.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-gigantisaur');

const G = (n) => `Gigantisaur ${n}`, CHI = G('Chimera'), TREX = G('King Trex'), TRI = G('Triceras'), RAP = G('Raptoren'), ANK = G('Ankylos'), PTE = G('Pteranos'), STE = G('Stegon');
const KIT = 'Kit, the Shark Researcher', ALEX = 'Alex, Trainer of Heroes', KING = 'Güldefaber, the King of Dwarfs', SM = 'Summoning Magic', PIER = "Smuggler's Pier";
const DECK = [CHI, CHI, TREX, TREX, TRI, TRI, RAP, ANK, PTE, STE, SM, SM, SM, 'Performance', 'Training', 'Fighting', PIER, 'Cute Cheese', 'Divine Gift of the Deepsea', G('Stomp'), 'Giga Steroids', 'Juice', 'Golden Ankh'];
const [GOLD, K, A] = [0, 1, 2];

/** `sm`: Summoning Magic je Hero [Güldefaber, Kit, Alex]; `brett`: [[Hero, Zone, Name], …]. */
function neu({ hand = [], sm = [0, 1, 0], brett = [], phase = 2, gold = 0, hp = [550, 400, 500], ablage = [], deck = DECK, area = false } = {}) {
  const leer = () => [[], [], []];
  const seite = (u, h, namen, hps, d) => ({ username: u, socketId: null, hand: [...h], heroes: namen.map((name, i) => ({ name, hp: hps[i], maxHp: 600, atk: 70, baseAtk: 70, statuses: {}, buffs: {} })),
    abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: leer(), abilityGivenThisTurn: [false, false, false], mainDeck: [...d], potionDeck: [], discardPile: [], deletedPile: [], gold: 0 });
  const gs = { turn: 5, activePlayer: 0, currentPhase: phase, hoptUsed: {}, areaZones: [[], []], players: [seite('CPU', hand, [KING, KIT, ALEX], hp, deck),
    seite('Gegner', ['Juice', 'Tea', 'Beer'], ['Toras, Master of all Weapons', 'Fiona, the Princess of Blackport', 'Willy, the Valiant Leprechaun'], [400, 400, 400], [])] };
  Object.assign(gs.players[0], { gold, discardPile: [...ablage] });
  gs.players[0].abilityZones[A][0] = ['Training'];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {};
  sm.forEach((n, i) => { if (n) gs.players[0].abilityZones[i][1] = Array(n).fill(SM); });
  for (const [hi, z, n] of brett) { gs.players[0].supportZones[hi][z] = [n]; e._trackCard(n, 0, 'support', hi, z); }
  if (area) { gs.areaZones[0].push(PIER); e._trackCard(PIER, 0, 'area', -1, -1); }
  return e;
}
const karte = (e, n, heroIdx) => LP.veto(e, 0, { art: 'karte', cardName: n, heroIdx });
const anlegen = (e, n, heroIdx) => LP.veto(e, 0, { art: 'faehigkeitAnlegen', cardName: n, heroIdx });

test('Abilities zuerst an Alex; er sucht Summoning Magic für Kit, danach für einen zweiten Beschwörer', () => {
  const e = neu({ hand: [SM] });
  assert.equal(LP.gilt(e, 0), true);
  assert.equal(anlegen(e, SM, K), true);
  assert.equal(anlegen(e, SM, A), false);
  assert.equal(anlegen(neu({ hand: [SM, SM] }), SM, K), false, 'zwei auf der Hand: eine für jeden');
  const alle = [...new Set(DECK)];
  assert.deepEqual(LP.alexWahl(e, 0, alle), { cardName: SM, heroIdx: K });
  assert.deepEqual(LP.alexWahl(neu({ sm: [0, 3, 0] }), 0, alle), { cardName: SM, heroIdx: GOLD }, 'Kit ist fertig: der Nächste');
  assert.equal(LP.alexWahl(neu({ sm: [0, 3, 0], brett: [[K, 0, TREX]] }), 0, alle).heroIdx, K, 'Trex macht alle zu Beschwörern: wieder Kits Effekt');
});

test('King Trex gehört in Kits Zonen und frisst nie Chimera', () => {
  const e = neu({ hand: [TREX], sm: [0, 3, 3], brett: [[K, 0, TRI]] });
  assert.equal(karte(e, TREX, K), false);
  assert.equal(karte(e, TREX, A), true);
  assert.equal(karte(neu({ hand: [TREX], sm: [0, 3, 0], brett: [[K, 0, CHI]] }), TREX, K), true);
  assert.equal(karte(neu({ hand: [TREX], sm: [0, 3, 0], brett: [[K, 0, TREX]] }), TREX, A), true, 'ein zweiter bringt nichts');
});

test('Für Chimera bleibt immer ein Hero frei, und sie kommt erst nach der Aktion', () => {
  const zwei = neu({ hand: [CHI, TRI], brett: [[K, 0, TREX]] }), einer = neu({ hand: [CHI, TRI], brett: [[K, 0, TREX], [A, 0, ANK]] });
  assert.deepEqual(LP.wirte(zwei, 0, CHI), [GOLD, A], 'Stufe 0 durch Trex');
  assert.equal(karte(zwei, TRI, A), false);
  assert.equal(karte(einer, TRI, GOLD), true, 'der letzte Platz gehört Chimera');
  assert.equal(karte(neu({ hand: [CHI, TRI, RAP, ANK], brett: [[K, 0, TREX]] }), TRI, A), true, 'genau diese drei zahlen sie');
  assert.equal(karte(zwei, CHI, A), true, 'Main Phase 1: die Aktion ist noch frei');
  zwei.gs.currentPhase = 4;
  assert.equal(karte(zwei, CHI, A), false);
});

test('Kits Platz ist für Trex reserviert und zählt nicht als Platz für Chimera — sonst bliebe alles auf der Hand', () => {
  const e = neu({ hand: [CHI, TREX, TRI, RAP], sm: [0, 3, 0] });
  assert.equal(karte(e, TRI, K), false, 'erst ein kleiner, dann Trex');
  e.gs.currentPhase = 4;
  assert.equal(karte(e, CHI, K), true);
});

test('Performance (50 Schaden) nie an einen angeschlagenen Hero, auch nicht aus dem Deck', () => {
  const e = neu({ hand: ['Performance'], hp: [90, 90, 90], sm: [1, 2, 0] });
  assert.equal(anlegen(e, 'Performance', A), true);
  assert.notEqual(LP.alexWahl(e, 0, ['Performance', 'Fighting']).cardName, 'Performance');
  assert.equal(LP.antwort(e, 0, { type: 'cardGallery', title: 'Training', cards: ['Fighting', 'Performance', 'Training'].map(name => ({ name })) }).cardName, 'Training');
});

test('Kit: erst holt er, was fehlt; danach ein Name, der noch nicht in der Ablage liegt', () => {
  const e = neu({ hand: [TRI], sm: [0, 3, 0], ablage: [CHI] }), karten = [...new Set(DECK.filter(n => n.startsWith('Gigantisaur') && n !== G('Stomp')))].map(name => ({ name }));
  assert.equal(LP.antwort(e, 0, { type: 'cardGallery', title: KIT, cards: karten }).cardName, TREX);
  assert.equal(LP.antwort(e, 0, { type: 'optionPicker', title: KIT, options: ['A', 'B', 'C'].map(id => ({ id })) }).optionId, 'A');
  e.gs.hoptUsed['kit-mode-A:0'] = 5;
  assert.notEqual(LP.antwort(e, 0, { type: 'cardGallery', title: KIT, cards: karten }).cardName, CHI);
  assert.equal(LP.antwort(e, 0, { type: 'optionPicker', title: KIT, options: ['B', 'C'].map(id => ({ id })) }).optionId, 'C');
});

test('Gold: jede Beschwörung geht vor; Steroids nur mit Beschwörung; Pier macht Karten daraus, aber erst nach den anderen Ziehern', () => {
  const e = neu({ hand: [TRI, 'Giga Steroids'], sm: [0, 3, 0], gold: 30, area: true });
  assert.ok(LP.vorrang(e, 0, { art: 'karte', cardName: TRI, heroIdx: K }) > 0);
  assert.equal(LP.steroidsLohnt(e, 0), true);
  assert.equal(LP.steroidsLohnt(neu({ hand: [TRI] }), 0), false, 'Kit kann noch nichts beschwören');
  assert.equal(LP.pierKarten(neu({ gold: 30, deck: [...DECK, ...DECK] }), 0), 6);
  assert.equal(LP.pierKarten(neu({ gold: 30, deck: DECK.slice(0, 11) }), 0), 1, 'das Deck nicht leer ziehen');
  assert.ok(LP.vorrang(neu({ hand: [PIER] }), 0, { art: 'artefakt', cardName: PIER }) > 0);
  assert.equal(LP.veto(neu({ hand: ['Elixir of Quickness'], gold: 30, area: true }), 0, { art: 'areaEffekt', cardName: PIER }), true, 'Pier sperrt danach das Ziehen');
});

test('Divine Gift of the Deepsea: Trex in Kits Zone, danach Chimera, sobald die Ablage trägt', () => {
  assert.equal(LP.giftPlan(neu({ brett: [[K, 0, TRI]] }), 0).her, TREX);
  const e = neu({ brett: [[K, 0, TREX], [A, 0, TRI]], ablage: [RAP, ANK, PTE] });
  assert.deepEqual([LP.giftPlan(e, 0).weg.name, LP.giftPlan(e, 0).her], [TRI, CHI]);
  assert.equal(LP.giftPlan(neu({ brett: [[K, 0, TREX], [A, 0, TRI]] }), 0), null);
});

test('Abwerfen: Doppelte und schon Entbehrliches zuerst, Trex und die erste Chimera zuletzt', () => {
  const e = neu({ hand: [TREX, CHI, 'Juice', TRI, TRI], sm: [0, 3, 0] });
  const reihe = [TREX, CHI, 'Juice', TRI].sort((a, b) => LP.behalten(e, 0, a) - LP.behalten(e, 0, b));
  assert.deepEqual(new Set(reihe.slice(0, 2)), new Set(['Juice', TRI]));
  assert.equal(LP.mulligan(e, 0, [TRI, CHI, 'Juice']), 'mulligan');
  assert.equal(LP.mulligan(e, 0, [TRI, SM]), undefined);
});

test('Training besiegt den eigenen Hero nicht mit Performance (für jedes Deck)', () => {
  const T = require('../cards/effects/training');
  const e = neu({ hp: [550, 400, 50] }), pd = (karten) => ({ type: 'abilityAttach', title: 'Training', ownerIdx: 0, heroIdx: A, eligibleCards: karten, canFinish: true });
  assert.deepEqual(T.cpuResponse(e, 'generic', pd(['Performance'])), { finished: true });
  assert.equal(T.cpuResponse(e, 'generic', pd(['Performance', 'Fighting'])).cardName, 'Fighting');
  assert.equal(T.cpuResponse(neu(), 'generic', pd(['Performance'])).cardName, 'Performance');
  assert.equal(LP.veto(neu({ hp: [550, 400, 50], hand: ['Performance'] }), 0, { art: 'faehigkeit', cardName: 'Training', heroIdx: A }), true);
});
