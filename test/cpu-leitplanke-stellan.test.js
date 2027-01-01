'use strict';
// Spielgestalter 1.1.2027 („Slimy Infestation"): Stellans Plätze bleiben frei, Performance zündet ihn erst mit zwei verschiedenen Slimes, ab zwei legt er aus der Hand, Shiny ab drei Namen, Rancher zuerst suchen,
// Fiery verbrennt Heroes (nicht Burn-Immune, keinen gegnerischen Stellan) und nur gegen Räum-Decks den eigenen, Rain of Arrows ab drei Creatures, das Level wird nie erhöht.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const { heldenSperreKey } = require('../cards/effects/_hero-hopt-shared');
const L = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-stellan');

const CLOUDY = 'Cloudy Slime', FIERY = 'Fiery Slime', ICY = 'Icy Slime', SHADOWY = 'Shadowy Slime', SHINY = 'Shiny Slime', SPARKY = 'Sparky Slime', SPLASHY = 'Splashy Slime', RANCHER = 'Slime Rancher';
const RAIN = 'Rain of Arrows', PERF = 'Performance', ALCHEMY = 'Alchemy', CHEESE = 'Cute Cheese', GLOVE = 'Magnetic Glove', MARTYRY = 'Martyry';
const ALICE = 0, STELLAN = 1, BARKER = 2, NAMEN = ['Alice, the Puppeteer Girl', 'Stellan, the Calm Cat', 'Barker, the Monster Tamer'], MAX = [400, 400, 450];
const DECK = [CLOUDY, FIERY, ICY, SHADOWY, SHINY, SPARKY, SPLASHY].flatMap(n => [n, n, n]).concat([RANCHER, RAIN, RAIN, PERF, ALCHEMY, CHEESE, 'Wheels']);
let id = 1;
/** `brett`: [Name, Hero, Platz, frisch?] */
function lage({ hand = [], hp = MAX, brett = [], gegHeroes = ['Kit, the Shark Researcher', 'Layn, Defender of Deri', 'Ingo, Investor of Evil'], gegHp = [400, 400, 400], gegStatus = [{}, {}, {}], angelegt = [], phase = 2, aktiv = 0, deck = DECK, ablage = [], ausgeloest = false, alchemy = [0, 0, 0], schutz = -1 } = {}) {
  const zonen = () => [0, 1, 2].map(() => [[], [], []]), gs = { turn: 7, activePlayer: aktiv, currentPhase: phase, firstTurnProtectedPlayer: schutz, hoptUsed: {} };
  if (ausgeloest) gs.hoptUsed[heldenSperreKey('stellanTriggeredThisTurn', 0)] = 7;
  const e = {
    gs: Object.assign(gs, { players: [
      { username: 'CPU', gold: 20, hand: [...hand], mainDeck: [...deck], discardPile: [...ablage], supportZones: zonen(), surpriseZones: [[], [], []], abilityGivenThisTurn: [0, 1, 2].map(i => angelegt.includes(i)),
        abilityZones: [['Destruction Magic', 'Summoning Magic'], ['Leadership', 'Support Magic'], ['Summoning Magic', 'Training']].map((l, i) => [...l.map(n => [n]), Array(alchemy[i]).fill(ALCHEMY)]),
        heroes: NAMEN.map((name, i) => ({ name, hp: hp[i], maxHp: MAX[i], statuses: {} })) },
      { username: 'Gegner', gold: 0, hand: [], mainDeck: [], discardPile: [], supportZones: zonen(), abilityZones: [[], [], []], heroes: gegHp.map((h, i) => ({ name: gegHeroes[i], hp: h, maxHp: 400, statuses: gegStatus[i] })) }] }),
    cardInstances: [], _ertragsbuch: [null, {}],
    opponentOf: (pi) => 1 - pi,   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(), getEffectiveCardData: () => null, zaehltAlsCreature: (c) => getCardDB()[c.name]?.cardType === 'Creature', isOmniImmune: () => false, kreaturWert: () => 60, canAttachAbilityToHero: () => true, heroMeetsLevelReq: () => true,
  };
  brett.forEach(([name, hi, s, frisch]) => { e.cardInstances.push({ id: id++, name, zone: 'support', owner: 0, controller: 0, heroIdx: hi, zoneSlot: s, turnPlayed: frisch ? 7 : 5, counters: {} }); gs.players[0].supportZones[hi][s] = [name]; });
  return e;
}
const v = (o, a) => !!L.veto(lage(o), 0, a);
const an = (o, n) => [0, 1, 2].filter(i => !v(o, { art: 'faehigkeitAnlegen', cardName: n, heroIdx: i }));
const creature = (n, heroIdx) => ({ art: 'karte', cardName: n, cardType: 'Creature', heroIdx });
const galerie = (o, title, namen) => L.antwort(lage(o), 0, { type: 'cardGallery', title, cards: namen.map(name => ({ name, source: 'deck' })) })?.cardName;
const stellan = (o, handN, deckN, max = 3) => L.antwort(lage(o), 0, { type: 'cardGalleryMulti', title: NAMEN[STELLAN], sourceMax: { hand: max, deck: 1 }, cards: [...handN.map(name => ({ name, source: 'hand' })), ...deckN.map(name => ({ name, source: 'deck' }))] });
const gegner = [0, 1, 2].map(i => ({ id: `g${i}`, type: 'hero', owner: 1, heroIdx: i })), eigene = [0, 1, 2].map(i => ({ id: `e${i}`, type: 'hero', owner: 0, heroIdx: i }));
const ziel = (o, title) => L.ziel(lage(o), 0, { validTargets: [...eigene, ...gegner], config: { title } });
const DREI = [[SPARKY, ALICE, 0], [SPLASHY, ALICE, 1], [CLOUDY, BARKER, 0]];

test('Performance zündet Stellan erst mit zwei verschiedenen Slimes und freien Plätzen', () => {
  assert.deepEqual(an({ hand: [PERF, FIERY, ICY] }, PERF), [STELLAN]);
  assert.deepEqual(an({ hand: [PERF, FIERY, FIERY] }, PERF), [], 'nur eine Sorte');
  assert.deepEqual(an({ hand: [PERF, FIERY, ICY], ausgeloest: true }, PERF), [], 'heute schon ausgelöst');
  assert.deepEqual(an({ hand: [PERF, FIERY, ICY], brett: [[ICY, STELLAN, 0], [SPARKY, STELLAN, 1]] }, PERF), [], 'kein Platz');
  assert.ok(L.vorrang(lage({ hand: [PERF, FIERY, ICY] }), 0, { art: 'faehigkeitAnlegen', cardName: PERF, heroIdx: STELLAN }) > 0);
  assert.deepEqual(an({ hand: [ALCHEMY] }, ALCHEMY), [BARKER]);
  assert.deepEqual(an({ hand: [ALCHEMY], alchemy: [1, 0, 0] }, ALCHEMY), [ALICE]);
});

test('Creatures der Action gehen nie auf Stellans Plätze, solange andere Platz haben', () => {
  assert.ok(v({ hand: [FIERY] }, creature(FIERY, STELLAN)));
  assert.ok(!v({ hand: [FIERY] }, creature(FIERY, BARKER)));
  assert.ok(!v({ hand: [FIERY], hp: [0, 400, 0] }, creature(FIERY, STELLAN)), 'nur noch Stellan');
  const z = L.antwort(lage({ hp: [0, 400, 450] }), 0, { type: 'zonePick', title: CLOUDY, zones: [1, 2, 0].map(heroIdx => ({ heroIdx, slotIdx: 0, owner: 0 })) });
  assert.equal(z.heroIdx, ALICE, '„place" nutzt zuerst die Plätze besiegter Heroes');
});

test('Stellan: ab zwei Slimes aus der Hand, sonst aus dem Deck; Shiny ab drei Namen, sonst Fiery', () => {
  const a = stellan({ hand: [ICY, FIERY, SPARKY] }, [ICY, FIERY, SPARKY], [SHINY, FIERY]);
  assert.deepEqual(a.selectedCards, [FIERY, ICY, SPARKY]);
  assert.deepEqual(a.selectedSources, ['hand', 'hand', 'hand']);
  assert.deepEqual(a.selectedIndices, [1, 0, 2]);
  assert.deepEqual(stellan({ hand: [ICY] }, [ICY], [SHINY, FIERY, SPARKY]).selectedCards, [FIERY]);
  assert.deepEqual(stellan({ hand: [], brett: DREI.slice(0, 2) }, [], [SHINY, FIERY]).selectedCards, [SHINY], 'drittes Level 0');
});

test('Suche: Rancher, wenn keiner liegt, dann ein neuer Slime; Cloudy und Shadowy nur mit Ziel', () => {
  assert.equal(galerie({ hand: [FIERY] }, CHEESE, [RANCHER, SHINY, FIERY]), RANCHER);
  const R = [[RANCHER, BARKER, 0]];
  assert.notEqual(galerie({ hand: [FIERY], brett: R }, CHEESE, [RANCHER, FIERY, ICY]), RANCHER);
  assert.equal(galerie({ hand: [FIERY], brett: R }, CHEESE, [FIERY, ICY]), ICY, 'eine neue Sorte');
  assert.equal(galerie({ hand: [], brett: [[RANCHER, BARKER, 0], ...DREI.slice(0, 2)] }, CHEESE, [SHINY, FIERY, ICY]), SHINY);
  assert.ok(LP.suchWert(lage({ hand: [FIERY], brett: R }), 0, CLOUDY) > LP.suchWert(lage({ hand: [], brett: R }), 0, CLOUDY));
  assert.ok(LP.suchWert(lage({ ablage: [FIERY] }), 0, SHADOWY) > LP.suchWert(lage(), 0, SHADOWY));
  assert.equal(galerie({}, NAMEN[BARKER], [SHINY, RANCHER, FIERY]), RANCHER);
});

test('Action: Rain of Arrows ab drei Creatures vor einem einfachen Slime', () => {
  const w = (o, n) => L.vorrang(lage({ phase: 3, hand: [RAIN, SPARKY], ...o }), 0, { art: 'karte', cardName: n, heroIdx: ALICE });
  assert.ok(w({ brett: DREI }, RAIN) > w({ brett: DREI }, SPARKY));
  assert.ok(w({ brett: DREI.slice(0, 1) }, RAIN) < w({ brett: DREI.slice(0, 1) }, SPARKY));
  assert.equal(w({ brett: DREI, schutz: 1 }, RAIN), 0);
});

test('Fiery Slime: Heroes zuerst, nicht Burn-Immune und keinen gegnerischen Stellan; den eigenen nur gegen Räum-Decks', () => {
  assert.deepEqual(ziel({ gegStatus: [{ burned: true }, { burn_immune: true }, {}] }, FIERY), ['g2']);
  assert.deepEqual(ziel({ gegHeroes: [NAMEN[STELLAN], 'Layn, Defender of Deri', 'Ingo, Investor of Evil'], gegStatus: [{}, { burned: true }, {}] }, FIERY), ['g2']);
  assert.deepEqual(ziel({ ablage: [FIERY, ICY, SPARKY, SHINY] }, FIERY), ['e1'], 'der Gegner räumt die Slimes ab');
  assert.match(ziel({ ablage: [FIERY, ICY, SPARKY, SHINY], hp: [400, 200, 450] }, FIERY)[0], /^g/, 'zu wenig HP');
  assert.deepEqual(ziel({ gegStatus: [{ frozen: true }, { stunned: true }, {}] }, ICY), ['g2'], 'wer noch handeln kann');
});

test('Martyry wirft Stellan in den Schaden, solange er noch auslösen kann', () => {
  const m = (o, d = 100) => L.antwort(lage(o), 0, { type: 'confirm', title: MARTYRY, protMeta: { d, hp: 30, pi: 0 } });
  assert.ok(m({ aktiv: 1 }).confirmed);
  assert.equal(m({ aktiv: 1, ausgeloest: true }), undefined);
  assert.ok(L.antwort(lage({ aktiv: 1, ausgeloest: true }), 0, { type: 'confirm', title: MARTYRY, message: 'Chain Lightning targets Alice, the Puppeteer Girl', protMeta: { d: 150, hp: 400, pi: 0 } }).confirmed, 'für Alice immer');
  assert.equal(m({ aktiv: 1 }, 400), undefined, 'daran stürbe er');
  assert.deepEqual(ziel({}, MARTYRY), ['e1']);
});

test('Ziehen: nichts wert über das Handlimit hinaus oder mit knappem Deck', () => {
  const w = (o) => LP.slimeWert(lage({ brett: DREI, ...o }), 0, SHINY);
  assert.ok(w({ hand: [ICY] }) > w({ hand: Array(8).fill(ICY) }) + 20);
  assert.equal(w({ deck: DECK.slice(0, 12) }), 0);
  const t = { art: 'trank', cardName: 'Resuscitation Potion' };
  assert.ok(v({ hp: [400, 0, 450] }, t), 'der Trank gehört Alice');
  assert.ok(!v({ hp: [0, 400, 450] }, t));
});

test('Das Level der Slimes wird nie erhöht, ihre Effekte schon genutzt', () => {
  const j = (title, message) => L.antwort(lage(), 0, { type: 'confirm', title, message });
  assert.equal(j(SHINY, "Increase Shiny Slime's level by 1?").confirmed, false);
  assert.equal(j(SHINY, 'Draw 2 cards?').confirmed, true);
});
