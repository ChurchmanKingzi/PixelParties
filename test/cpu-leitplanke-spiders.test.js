'use strict';
// Spielgestalter 30.12.2026 („Creepy Crawlies"): entbehrliche Surprises für Spiders opfern, nie leichtfertig Spider Avalanche; Diamond Spider zuerst; Baby Spider löst Avalanche oder ein tödliches
// Booby Trap aus; Alleria trägt möglichst immer eine nutzbare Surprise und lenkt um, außer es schadet; Wheels/Glove bleiben Cybug-Futter; Golden Ankh gilt Alice nach ihrem Schaden.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const L = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-spiders');

const BABY = 'Baby Spider', BOX = 'Box Spider', SKULL = 'Crimson Skull Spider', DIAMOND = 'Diamond Spider', AVA = 'Spider Avalanche', TRAP = 'Booby Trap', CAMEL = 'Pure Advantage Camel', CENT = 'Cybug CENTIPEDE', BEE = 'Cybug BEE',
  JUMPER = 'Jumper Spider', RAIN = 'Rain of Arrows', HIVE = 'Spider Hive', ANKH = 'Golden Ankh', WHEELS = 'Wheels';
const COOLDIN = 0, ALLERIA = 1, ALICE = 2, NAMEN = ['Cooldin, King of Coolness', 'Alleria, the Queen of Spiders', 'Alice, the Puppeteer Girl'];
let id = 1;
/** `brett`/`geg`: [[Name, heroIdx, slot], …]; `verdeckt`: { heroIdx: Surprise } */
function lage({ hand = [], brett = [], geg = [], verdeckt = {}, hive = true, phase = 2, gold = 4, hp = [400, 400, 400], gegHp = [400, 400, 400], gegAb = [[], [], []], fertig = ['free-ability:Trapping:0'], deck, sm = [ALLERIA, ALICE] } = {}) {
  const zonen = () => [0, 1, 2].map(() => [[], [], []]);
  const start = [['Alchemy', 'Leadership'], ['Decay Magic', 'Trapping'], ['Destruction Magic']].map((l, i) => [...l, ...(sm.includes(i) ? ['Summoning Magic'] : [])]);
  const e = {
    gs: { turn: 5, activePlayer: 0, currentPhase: phase, firstTurnProtectedPlayer: -1, hoptUsed: Object.fromEntries(fertig.map(k => [k, 5])), areaZones: [hive ? [HIVE] : [], []], players: [
      { username: 'CPU', gold, hand: [...hand], mainDeck: deck || [BABY, BABY, BOX, BOX, SKULL, SKULL, DIAMOND, DIAMOND, HIVE, AVA, TRAP, CAMEL, CENT, BEE, WHEELS, 'Magnetic Glove'], discardPile: [], supportZones: zonen(),
        surpriseZones: [[], [], []], abilityZones: start.map(l => l.map(n => [n])), heroes: NAMEN.map((name, i) => ({ name, hp: hp[i], maxHp: 400, statuses: {} })) },
      { username: 'Gegner', hand: ['x'], mainDeck: [], discardPile: [], supportZones: zonen(), surpriseZones: [[], [], []], abilityZones: gegAb.map(l => l.map(n => [n])), heroes: gegHp.map((h, i) => ({ name: `G${i}`, hp: h, maxHp: 400, statuses: {} })) }] },
    cardInstances: hive ? [{ id: id++, name: HIVE, zone: 'area', owner: 0, controller: 0, counters: {} }] : [],
    opponentOf: (pi) => 1 - pi,   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(), getEffectiveCardData: (c) => getCardDB()[c.name], zaehltAlsCreature: () => true, isOmniImmune: () => false, canReviveHero: () => true, kreaturWert: () => 60,
    heroHoptKey: (n, pi) => `hero:${n}:${pi}`, physicalSide: (c) => c.owner, effectiveCardLevel: (cd) => cd.level || 0,
    surprisesAufBrett: () => e.cardInstances.filter(c => c.zone === 'surprise').map(c => ({ inst: c, heroIdx: c.heroIdx, cardName: c.name, seite: 0 })),
    heroMeetsLevelReq: (pi, hi, cd, o) => {
      const minus = o?.surpriseAufBrett && e.gs.areaZones[0].length ? e.cardInstances.filter(c => c.zone === 'support' && /Spider/.test(c.name)).length : 0, st = Math.max(0, (cd.level || 0) - minus);
      return st === 0 || st <= (e.gs.players[pi].abilityZones[hi].find(z => z[0] === cd.spellSchool1)?.length || 0);
    },
    _canHeroActivateSurprise: (pi, hi, n) => e.gs.players[pi].heroes[hi].hp > 0 && e.heroMeetsLevelReq(pi, hi, getCardDB()[n], { surpriseAufBrett: true }),
  };
  const leg = (seite, [name, hi, s]) => { e.cardInstances.push({ id: id++, name, zone: 'support', owner: seite, controller: seite, heroIdx: hi, zoneSlot: s, turnPlayed: 3, counters: {} }); e.gs.players[seite].supportZones[hi][s] = [name]; };
  brett.forEach(b => leg(0, b)); geg.forEach(b => leg(1, b));
  for (const [hi, n] of Object.entries(verdeckt)) { e.cardInstances.push({ id: id++, name: n, zone: 'surprise', faceDown: true, owner: 0, controller: 0, heroIdx: +hi, zoneSlot: 0, counters: {} }); e.gs.players[0].surpriseZones[hi] = [n]; }
  return e;
}
const karte = (n, zusatz = true) => ({ art: 'karte', cardName: n, cardType: 'Creature', heroIdx: ALICE, zusatz });
const galerie = (title, namen) => ({ type: 'cardGallery', title, cards: namen.map(name => ({ name, source: 'deck' })) });

test('gilt für das Spider-Deck, nicht für Decks mit einzelnen Spiders', () => {
  assert.ok(LP.gilt(lage(), 0));
  assert.ok(!LP.gilt(lage({ deck: [BOX, SKULL, WHEELS] }), 0));
});

test('Entbehrliche Surprises zahlen Diamond Spider, Spider Avalanche bleibt liegen', () => {
  const o = { hand: [DIAMOND, BOX], brett: [[BABY, 0, 0]] };
  assert.ok(!L.veto(lage({ ...o, verdeckt: { 0: CAMEL, 1: CENT, 2: AVA } }), 0, karte(DIAMOND)));
  assert.ok(L.veto(lage({ hand: [SKULL, BOX], brett: [[BABY, 0, 0]], verdeckt: { 0: AVA, 1: TRAP, 2: CENT } }), 0, karte(SKULL)), 'dafür müsste Avalanche weg');
  const e = lage({ ...o, verdeckt: { 0: AVA, 1: CENT, 2: CAMEL } }), l = e.cardInstances.filter(c => c.zone === 'surprise').map(c => ({ owner: 0, heroIdx: c.heroIdx, instId: c.id }));
  const w = L.antwort(e, 0, { type: 'pickSurprise', title: DIAMOND, surprises: l, selectCount: 2, minSelect: 2 }).selectedSurprises.map(x => x.heroIdx).sort();
  assert.deepEqual(w, [1, 2]);
});

test('Ohne andere Verwendung für die Aktion wird vor der Action Phase nichts geopfert', () => {
  const o = { brett: [[BABY, 0, 0]], verdeckt: { 0: CAMEL, 1: CENT } };
  assert.ok(L.veto(lage({ ...o, hand: [DIAMOND] }), 0, karte(DIAMOND)));
  assert.ok(!L.veto(lage({ ...o, hand: [DIAMOND], phase: 4 }), 0, karte(DIAMOND)), 'nach der Aktion schon');
  assert.ok(!L.veto(lage({ ...o, hand: [DIAMOND] }), 0, karte(DIAMOND, false)), 'die normale Beschwörung bleibt frei');
});

test('Trapping holt eine entbehrliche Surprise, wenn damit ein Spider bezahlt wird, sonst Avalanche', () => {
  const namen = [TRAP, CAMEL, CENT, AVA];
  assert.equal(L.antwort(lage({ hand: [DIAMOND, BOX], brett: [[BABY, 0, 0]], verdeckt: { 0: CENT } }), 0, galerie('Trapping (Lv1)', namen)).cardName, CAMEL);
  assert.equal(L.antwort(lage({ hand: [], brett: [[BABY, 0, 0]] }), 0, galerie('Trapping (Lv1)', namen)).cardName, AVA);
});

test('Diamond Spider vor Box und Crimson Skull', () => {
  const v = (n) => L.vorrang(lage({ hand: [DIAMOND, BOX, SKULL] }), 0, karte(n, false));
  assert.ok(v(DIAMOND) > v(BOX) && v(DIAMOND) > v(SKULL));
});

test('Alleria bekommt zuerst eine nutzbare Surprise; bei offenem Trapping bleibt ihre Zone frei', () => {
  assert.deepEqual((({ cardName, heroIdx }) => [cardName, heroIdx])(LP.naechsteAblage(lage({ hand: [AVA], brett: [[BABY, 0, 0]] }), 0)), [AVA, ALLERIA]);
  assert.notEqual(LP.naechsteAblage(lage({ hand: [AVA], brett: [[BABY, 0, 0]], fertig: [] }), 0).heroIdx, ALLERIA);
  assert.equal(LP.naechsteAblage(lage({ hand: [TRAP], hive: false, deck: [BABY] }), 0).heroIdx, ALICE, 'ohne Spider Hive kann nur Alice Booby Trap benutzen');
  const e = lage({ hand: [TRAP], hive: false, brett: [[BABY, 0, 0]], verdeckt: { 2: CAMEL } });
  assert.ok(L.vorrang(e, 0, { art: 'ueberraschung', cardName: TRAP, heroIdx: ALLERIA }) > 0, 'Cooldin legt Spider Hive am Zugende');
});

test('Baby Spider: Avalanche mit Crimson Skull, tödliches Booby Trap, sonst nichts', () => {
  const eff = (e) => { const inst = e.cardInstances.find(c => c.name === BABY); return { art: 'kreaturEffekt', cardName: BABY, heroIdx: 0, inst }; }, schuss = `hero:${NAMEN[ALICE]}:0`, fertig = ['free-ability:Trapping:0', schuss];
  const gross = lage({ brett: [[BABY, 0, 0], [SKULL, 1, 0], [DIAMOND, 2, 0]], verdeckt: { 0: TRAP, 1: AVA }, fertig });
  assert.ok(L.vorrang(gross, 0, eff(gross)) > 0);
  assert.equal(LP.babyPlan(gross, 0).cardName, AVA);
  const klein = lage({ brett: [[BABY, 0, 0], [BOX, 1, 0]], verdeckt: { 0: AVA, 2: TRAP }, fertig });
  assert.ok(L.veto(klein, 0, eff(klein)));
  const tod = lage({ brett: [[BABY, 0, 0], [BOX, 1, 0]], verdeckt: { 0: AVA, 2: TRAP }, gegHp: [90, 100, 400], gegAb: [['Fighting'], ['Support Magic'], []], fertig });
  assert.equal(LP.babyPlan(tod, 0).cardName, TRAP);
  const ziele = [0, 1, 2].map(i => ({ id: `hero-1-${i}`, type: 'hero', owner: 1, heroIdx: i }));
  assert.deepEqual(L.ziel(tod, 0, { validTargets: ziele, config: { title: TRAP } }), ['hero-1-1'], 'der Hero, der selbst nicht angreift');
});

test('Baby Spider wartet auf Alices Schuss und Rain of Arrows', () => {
  const o = { brett: [[BABY, 0, 0], [SKULL, 1, 0], [DIAMOND, 2, 0]], verdeckt: { 1: AVA } }, a = { art: 'kreaturEffekt', cardName: BABY, heroIdx: 0 }, schuss = [`hero:${NAMEN[ALICE]}:0`];
  assert.ok(L.veto(lage(o), 0, a));
  assert.ok(L.veto(lage({ ...o, hand: [RAIN], fertig: schuss }), 0, a));
  assert.ok(!L.veto(lage({ ...o, hand: [RAIN], fertig: schuss, phase: 4 }), 0, a));
});

test('Alleria lenkt um, außer der neue Hero fiele dadurch', () => {
  const frage = (o, ziel, d) => L.antwort(lage({ brett: [[BOX, 0, 0]], ...o }), 0, { type: 'confirm', title: NAMEN[ALLERIA], protMeta: { d, hp: 400, pi: 0 }, umleitung: { quelle: 'Heavy Hit', ziel } }).confirmed;
  assert.equal(frage({ verdeckt: { 1: TRAP } }, { type: 'hero', heroIdx: ALICE }, 100), true);
  assert.equal(frage({ verdeckt: { 1: TRAP }, hp: [400, 80, 400] }, { type: 'hero', heroIdx: ALICE }, 100), false);
  assert.equal(frage({ verdeckt: { 1: CAMEL }, hp: [400, 300, 60] }, { type: 'hero', heroIdx: ALICE }, 100), true, 'rettet Alice');
});

test('Spider Avalanche verpufft nicht für eine einzelne Creature', () => {
  const pd = { type: 'confirm', title: AVA, _hostHeroIdx: 1 };
  assert.equal(L.antwort(lage({ brett: [[CAMEL, 0, 0]] }), 0, pd).confirmed, false);
  assert.equal(L.antwort(lage({ brett: [[SKULL, 0, 0], [BOX, 1, 0]] }), 0, pd).confirmed, true);
  assert.equal(L.antwort(lage({ brett: [[CAMEL, 0, 0]], hp: [400, 90, 400] }), 0, pd).confirmed, true, 'der Hero stirbt sonst womöglich damit');
});

test('Wheels bleibt Futter für Cybug CENTIPEDE, Golden Ankh holt Alice ab 150 Schaden', () => {
  assert.ok(L.veto(lage({ hand: [WHEELS], gold: 20, deck: [BABY, BABY, BOX, BOX, SKULL, SKULL, DIAMOND, DIAMOND, CENT] }), 0, { art: 'artefakt', cardName: WHEELS }));
  const ankh = { art: 'artefakt', cardName: ANKH }, tot = [400, 400, 0], b = (n) => [[BOX, 0, 0], [SKULL, 1, 0], [DIAMOND, 0, 1]].slice(0, n);
  assert.ok(L.vorrang(lage({ hand: [ANKH], gold: 10, hp: tot, brett: b(3) }), 0, ankh) > 0);
  assert.ok(L.veto(lage({ hand: [ANKH], gold: 10, hp: tot, brett: b(1) }), 0, ankh));
  assert.ok(LP.aliceWert(lage({ hand: [ANKH, BOX], hp: tot, brett: b(2), sm: [ALICE] }), 0) > LP.aliceWert(lage({ hand: [ANKH, BOX], hp: tot, brett: b(2) }), 0), 'Zuschlag, wenn nur sie beschwören kann');
});
