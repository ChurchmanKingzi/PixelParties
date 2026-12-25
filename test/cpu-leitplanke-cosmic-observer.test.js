'use strict';
// CPU-Leitplanke „OP Cosmic Depths" (Boss Akt 2): Counter-Reserve, Gerrymander-Rechnung, Rangliste, Token-Zonen — Engine-Attrappe.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const Leitplanken = require('../cards/effects/_cpu-leitplanken');
const LP = require('../cards/effects/_leitplanke-cosmic-observer');

const ARGOS = 'Argos, the Eye of the Cosmos';
const ALICE = 'Alice, the Puppeteer Girl';
const COOLDIN = 'Cooldin, King of Coolness';
const ANALYZER = 'Analyzer from the Cosmic Depths';
const GATHERER = 'Gatherer from the Cosmic Depths';
const TOKEN = 'Invader Token';

const held = (name, hp = 400) => ({ name, hp, maxHp: 400, statuses: {} });
let naechsteId = 1;

function attrappe({ hand = [], deck = [ANALYZER, GATHERER, 'Life-Searcher from the Cosmic Depths', 'Invader from the Cosmic Depths'],
  phase = 2, turn = 5, gold = 0, gegnerHand = 5 } = {}) {
  const players = [
    { username: 'CPU', heroes: [held(ALICE), held(ARGOS), held(COOLDIN)], gold,
      hand: [...hand], mainDeck: [...deck], discardPile: [],
      supportZones: [[[], [], []], [[], [], []], [[], [], []]], abilityZones: [[['Summoning Magic']], [['Summoning Magic']], [[]]] },
    { username: 'Gegner', heroes: [held('Gegner A', 300), held('Gegner B', 300), held('Gegner C', 300)],
      hand: Array(gegnerHand).fill('Leadership'), mainDeck: ['Leadership'], discardPile: [],
      supportZones: [[[], [], []], [[], [], []], [[], [], []]] },
  ];
  return {
    gs: { turn, activePlayer: 0, currentPhase: phase, players, hoptUsed: {} },
    cardInstances: [],
    _inMctsSim: true,
    _getCardDB: () => getCardDB(),
    playerCount: () => 2,
    physicalSide: (inst) => inst.owner,   // Attrappe ohne Übernahmen
    kontrolleurVon: (inst) => inst.controller ?? inst.owner, heroSideOf: (seite) => seite, surpriseKontrolleur: (seite) => seite,
    heroHoptKey: (n, pi) => `hero-effect:${n}:${pi}`,
    creatureEffectStillAvailable: () => true,
  };
}
function kreatur(engine, name, { owner = 0, heroIdx = 0, zoneSlot = 0, counter = 0, turnPlayed = 1 } = {}) {
  const inst = { id: naechsteId++, name, zone: 'support', owner, controller: owner, heroIdx, zoneSlot, turnPlayed,
    counters: counter ? { changeCounter: counter } : {} };
  engine.cardInstances.push(inst);
  engine.gs.players[owner].supportZones[heroIdx][zoneSlot] = [name];
  return inst;
}

test('Gilt nur für Decks mit Argos UND Alice, the Puppeteer Girl', () => {
  const e = attrappe();
  assert.ok(Leitplanken.aktive(e, 0).some(l => l.name === 'cosmic-observer'));
  assert.ok(!Leitplanken.aktive(e, 1).some(l => l.name === 'cosmic-observer'));
});

test('Regel 5: Mulligan ohne Analyzer bzw. ohne Gatherer + Summoning Magic', () => {
  const e = attrappe();
  assert.equal(Leitplanken.mulligan(e, 0, [ANALYZER, 'Leadership']), 'keep');
  assert.equal(Leitplanken.mulligan(e, 0, [GATHERER, 'Summoning Magic']), 'keep');
  assert.equal(Leitplanken.mulligan(e, 0, ['Gerrymander', 'Deepsea Idol', 'Rain of Arrows', 'Rain of Arrows', GATHERER]), 'mulligan');
});

test('Regel 1: Analyzer legt nur so viele Tokens, dass 1 Counter bleibt', () => {
  const e = attrappe();
  const a = kreatur(e, ANALYZER, { counter: 6 });
  assert.equal(LP.analyzerTokens(e, 0, a), 2, '6 Counter, Reserve 1 → 2 Tokens (4 Counter)');
  const antwort = Leitplanken.antwort(e, 0, { type: 'optionPicker', title: ANALYZER,
    description: 'Remove 2 Counters per Invader Token (max 6 / 3 Tokens).', options: [{ id: '1' }, { id: '2' }, { id: '3' }] });
  assert.deepEqual(antwort, { optionId: '2' });
  kreatur(e, GATHERER, { heroIdx: 2, counter: 1 });
  assert.equal(LP.analyzerTokens(e, 0, a), 3, 'mit einem Counter woanders darf der Analyzer alles verbrennen');
});

test('Regel 1: Gatherer zieht mit Reserve, sobald ein Token liegt', () => {
  const e = attrappe();
  const g = kreatur(e, GATHERER, { counter: 3 });
  assert.equal(LP.gathererZiehbar(e, 0, g), 3, 'ohne Token: alles verbrennen');
  kreatur(e, TOKEN, { heroIdx: 2, zoneSlot: 0 });
  assert.equal(LP.gathererZiehbar(e, 0, g), 2);
  const antwort = Leitplanken.antwort(e, 0, { type: 'optionPicker', title: GATHERER,
    description: 'Remove up to 3 Change Counters from Gatherer to draw that many cards.', options: [{ id: '1' }, { id: '2' }, { id: '3' }] });
  assert.deepEqual(antwort, { optionId: '2' });
});

test('Regel 3/6: Argos platziert nach Rangliste und hält die Reserve', () => {
  const e = attrappe();
  e.gs.players[0].heroes[1]._changeCounters = 4;
  assert.equal(LP.argosBestesLevel(e, 0), 1, 'ohne Analyzer: Analyzer zuerst');
  kreatur(e, ANALYZER, { heroIdx: 0 });
  assert.equal(LP.argosBestesLevel(e, 0), 2, 'dann Gatherer');
  kreatur(e, GATHERER, { heroIdx: 0, zoneSlot: 1 });
  kreatur(e, TOKEN, { heroIdx: 2 });
  assert.equal(LP.argosBestesLevel(e, 0), 1, 'Invader (4) ginge nur mit 0 Rest — zweiter Analyzer statt dessen');
  e.gs.players[0].heroes[1]._changeCounters = 5;
  assert.equal(LP.argosBestesLevel(e, 0), 4, 'mit 5 Countern: Invader, 1 bleibt');
});

test('Regel 4: Life-Searcher nie aus der Hand, Summoning Magic nie Stufe 3', () => {
  const e = attrappe();
  assert.ok(Leitplanken.veto(e, 0, { art: 'karte', cardName: 'Life-Searcher from the Cosmic Depths', heroIdx: 0 }));
  assert.ok(!Leitplanken.veto(e, 0, { art: 'faehigkeitAnlegen', cardName: 'Summoning Magic', heroIdx: 0 }));
  e.gs.players[0].abilityZones[0] = [['Summoning Magic', 'Summoning Magic']];
  assert.ok(Leitplanken.veto(e, 0, { art: 'faehigkeitAnlegen', cardName: 'Summoning Magic', heroIdx: 0 }));
});

test('Regel 7: Tokens erst zu Cooldin, dann Neben-, dann Hauptbeschwörer, zuletzt zum Gegner', () => {
  const e = attrappe();
  e.gs.players[0].abilityZones[0] = [['Summoning Magic', 'Summoning Magic']];   // Alice Stufe 2 → Hauptbeschwörerin
  assert.equal(LP.hauptBeschwoerer(e, 0), 0);
  const zonen = [
    { owner: 1, heroIdx: 0, slotIdx: 0 },
    { owner: 0, heroIdx: 0, slotIdx: 1 },
    { owner: 0, heroIdx: 1, slotIdx: 1 },
    { owner: 0, heroIdx: 2, slotIdx: 2 },
  ];
  const wahl = (z) => Leitplanken.antwort(e, 0, { type: 'zonePick', title: ANALYZER, zones: z });
  assert.equal(wahl(zonen).heroIdx, 2, 'Cooldin');
  assert.equal(wahl(zonen.filter(z => z.heroIdx !== 2)).heroIdx, 1, 'Argos (Nebenbeschwörer)');
  assert.deepEqual(wahl(zonen.filter(z => z.owner === 0 && z.heroIdx === 0)), { heroIdx: 0, slotIdx: 1, owner: 0 });
  assert.equal(wahl(zonen.slice(0, 1)).owner, 1, 'Gegner zuletzt');
});

test('Regel 9: Gatherer schichtet Argos-Counter auf den Analyzer, bevor der Tokens legt', () => {
  const e = attrappe();
  e.gs.players[0].heroes[1]._changeCounters = 3;
  const a = kreatur(e, ANALYZER, { counter: 2 });
  const g = kreatur(e, GATHERER, { zoneSlot: 1, counter: 1 });
  // Argos will zuerst platzieren (Gatherer fehlt nicht, Analyzer liegt → zweiter Analyzer/Invader?) — Platzierung abschalten:
  e.gs.hoptUsed['hero-effect:' + ARGOS + ':0'] = e.gs.turn;
  const plan = LP.umschichtPlan(e, 0, g);
  assert.equal(plan.quelle.kind, 'hero');
  assert.equal(plan.ziel.id, a.id);
  assert.ok(Leitplanken.veto(e, 0, { art: 'kreaturEffekt', cardName: ANALYZER, heroIdx: 0, inst: a }), 'Analyzer wartet');
  assert.ok(!Leitplanken.veto(e, 0, { art: 'kreaturEffekt', cardName: GATHERER, heroIdx: 0, inst: g }));
  assert.ok(Leitplanken.vorrang(e, 0, { art: 'kreaturEffekt', cardName: GATHERER, heroIdx: 0, inst: g }) > 0);
  assert.deepEqual(Leitplanken.antwort(e, 0, { type: 'optionPicker', title: GATHERER, options: [{ id: 'move' }, { id: 'draw' }] }), { optionId: 'move' });
  const quelle = Leitplanken.ziel(e, 0, { validTargets: [
    { id: 'hero-0-1', type: 'hero', owner: 0, heroIdx: 1 },
    { id: 'equip-0-0-1', type: 'equip', owner: 0, heroIdx: 0, slotIdx: 1, cardInstance: g },
  ], config: { title: GATHERER, description: 'Move Change Counters FROM which of your cards?' } });
  assert.deepEqual(quelle, ['hero-0-1']);
  // Nach dem Umschichten: Analyzer hat 5 → legt jetzt.
  e.gs.players[0].heroes[1]._changeCounters = 0;
  a.counters.changeCounter = 5;
  e.gs.hoptUsed['gatherer-move:' + g.id] = e.gs.turn;
  assert.ok(!Leitplanken.veto(e, 0, { art: 'kreaturEffekt', cardName: ANALYZER, heroIdx: 0, inst: a }));
  assert.ok(Leitplanken.veto(e, 0, { art: 'kreaturEffekt', cardName: GATHERER, heroIdx: 0, inst: g }), 'Gatherer zieht erst nach den Tokens');
});

test('Regel 8: 4 Gold für Deepsea Idol, sobald 2 Kreaturen zu schützen sind', () => {
  const e = attrappe({ hand: ['Deepsea Idol'], gold: 7 });
  e.gs.players[0].abilityZones[2] = [['Alchemy', 'Alchemy']];   // Alchemy Stufe 2: 4 Gold
  const alchemy = { art: 'faehigkeit', cardName: 'Alchemy', heroIdx: 2 };
  kreatur(e, ANALYZER);
  assert.ok(!Leitplanken.veto(e, 0, alchemy), 'eine Kreatur: noch kein Idol-Fall');
  kreatur(e, TOKEN, { heroIdx: 2 });
  assert.ok(Leitplanken.veto(e, 0, alchemy), '7 − 4 < 4');
  e.gs.players[0].gold = 8;
  assert.ok(!Leitplanken.veto(e, 0, alchemy), '8 − 4 = 4 reicht');
});

test('Regel 2: Gerrymander wählt Abwurf, wenn der Schaden danach nicht kleiner wird', () => {
  // Graveyard of Limited Power liegt, Ablagen gleich groß: ein Abwurf macht jeden folgenden Token-Treffer zu 100.
  const e = attrappe({ gegnerHand: 3 });
  e.cardInstances.push({ id: naechsteId++, name: 'Graveyard of Limited Power', zone: 'area', owner: 0 });
  for (let i = 0; i < 3; i++) kreatur(e, TOKEN, { heroIdx: 2, zoneSlot: i });
  assert.equal(LP.wirksamerSchaden(e, 0, 1, 3, 0), 150);
  assert.equal(LP.wirksamerSchaden(e, 0, 1, 3, 1), 200);
  assert.equal(LP.besteAbwurfZahl(e, 0, 1, 3), 1);
  const pd = { type: 'optionPicker', _gerryRewritten: true, _gerryOriginalTitle: TOKEN, _gerryOriginalPromptedPi: 1,
    options: [{ id: 'discard' }, { id: 'damage' }] };
  assert.deepEqual(Leitplanken.gerryAntwort(e, 0, pd), { optionId: 'discard' }, '1. Token: abwerfen');
  e.gs.players[1].discardPile.push('Leadership'); e.gs.players[1].hand.pop();
  assert.deepEqual(Leitplanken.gerryAntwort(e, 0, pd), { optionId: 'damage' }, '2. Token: jetzt 100 Schaden');
  // Ohne Graveyard: Überschuss zählt nicht — ein Held mit 50 HP stirbt am ersten Treffer, der Rest geht auf 300er.
  const f = attrappe({ gegnerHand: 2 });
  f.gs.players[1].heroes = [held('Gegner A', 40)];
  kreatur(f, TOKEN, { heroIdx: 2 }); kreatur(f, TOKEN, { heroIdx: 2, zoneSlot: 1 });
  assert.equal(LP.wirksamerSchaden(f, 0, 1, 2, 0), 40, 'zweiter Treffer hat kein Ziel mehr');
  assert.equal(LP.besteAbwurfZahl(f, 0, 1, 2), 1, 'gleicher Schaden, dazu eine Karte weniger');
});

test('Nachtrag G: Gatherer zieht nur bei vollem Brett (und nie über das Handlimit)', () => {
  const e = attrappe({ hand: ['Leadership', 'Leadership', 'Leadership', 'Leadership', 'Leadership'] });
  const g = kreatur(e, GATHERER, { heroIdx: 1, counter: 3 });
  kreatur(e, ANALYZER, { heroIdx: 0, counter: 0 });
  assert.equal(LP.gathererZiehbar(e, 0, g), 0, 'freie Zonen + Analyzer liegt: Counter gehören dem Analyzer');
  assert.ok(Leitplanken.veto(e, 0, { art: 'kreaturEffekt', cardName: GATHERER, inst: g }) || LP.umschichtPlan(e, 0, g),
    'kein Ziehen ohne Grund');
  for (const ps of e.gs.players) for (const zonen of ps.supportZones) for (let z = 0; z < 3; z++) if (!zonen[z].length) zonen[z] = ['Belegt'];
  assert.equal(LP.gathererZiehbar(e, 0, g), 2, 'volles Brett: ziehen erlaubt, aber nur bis Handlimit 7 (5 auf der Hand)');
});

test('Nachtrag J: The Sacred Jewel nur im Zugschluss-Durchgang und nur mit Analyzer/Gatherer', () => {
  const e = attrappe({ hand: ['The Sacred Jewel'], phase: 4 });
  assert.ok(Leitplanken.veto(e, 0, { art: 'artefakt', cardName: 'The Sacred Jewel' }), 'ohne Empfänger nie');
  kreatur(e, ANALYZER, { heroIdx: 0 });
  assert.ok(Leitplanken.veto(e, 0, { art: 'artefakt', cardName: 'The Sacred Jewel' }), 'mitten im Zug: noch nicht');
  e._cpuZugSchluss = e.gs.turn;
  assert.ok(Leitplanken.veto(e, 0, { art: 'artefakt', cardName: 'The Sacred Jewel' }), 'nur ein Empfänger: warten');
  kreatur(e, GATHERER, { heroIdx: 1 });
  assert.ok(!Leitplanken.veto(e, 0, { art: 'artefakt', cardName: 'The Sacred Jewel' }), 'im Zugschluss mit 2 Empfängern: jetzt');
  assert.ok(Leitplanken.vorrang(e, 0, { art: 'artefaktZugschluss', cardName: 'The Sacred Jewel' }) > 0);
  assert.equal(Leitplanken.vorrang(e, 0, { art: 'artefaktZugschluss', cardName: 'Cute Cheese' }), 0);
  e.gs.players[0].drawLocked = true;
  assert.ok(Leitplanken.veto(e, 0, { art: 'artefakt', cardName: 'The Sacred Jewel' }), 'zweite Kopie unter der Ziehsperre: nie');
});

test('Nachtrag A: Alice trifft gegnerische Karten mit Change Countern zuerst', () => {
  const e = attrappe();
  const leer = kreatur(e, 'Gerrymander', { owner: 1, heroIdx: 0, zoneSlot: 0 });
  const viel = kreatur(e, ANALYZER, { owner: 1, heroIdx: 1, zoneSlot: 0, counter: 4 });
  const wenig = kreatur(e, GATHERER, { owner: 1, heroIdx: 2, zoneSlot: 0, counter: 1 });
  const ziele = [
    { id: 'h0', type: 'hero', owner: 1, heroIdx: 0 },
    { id: 'k1', type: 'equip', owner: 1, heroIdx: 0, slotIdx: 0, cardInstance: leer },
    { id: 'k2', type: 'equip', owner: 1, heroIdx: 1, slotIdx: 0, cardInstance: viel },
    { id: 'k3', type: 'equip', owner: 1, heroIdx: 2, slotIdx: 0, cardInstance: wenig },
  ];
  const cfg = (dmg) => ({ title: ALICE, baseDamage: dmg });
  assert.deepEqual(Leitplanken.ziel(e, 0, { validTargets: ziele, config: cfg(10) }), ['k2'], 'kein Kill möglich: die meisten Counter');
  const gHp = getCardDB()[GATHERER].hp, aHp = getCardDB()[ANALYZER].hp;
  if (gHp < aHp) {
    assert.deepEqual(Leitplanken.ziel(e, 0, { validTargets: ziele, config: cfg(gHp) }), ['k3'], 'Kill vor Counterzahl');
  }
  viel.counters.changeCounter = 0; wenig.counters.changeCounter = 0;
  assert.equal(Leitplanken.ziel(e, 0, { validTargets: ziele, config: cfg(10) }), undefined, 'ohne Counter: keine Meinung');
});

test('Nachtrag H: Token-Schaden am Rundenende trifft immer einen Helden', () => {
  const e = attrappe();
  e.gs.players[1].heroes = [held('Gegner A', 300), held('Gegner B', 120), held('Gegner C', 0)];
  const schwach = kreatur(e, GATHERER, { owner: 1, heroIdx: 0, zoneSlot: 0 });
  schwach.counters.currentHp = 10;
  const ziele = [
    { id: 'h0', type: 'hero', owner: 1, heroIdx: 0 },
    { id: 'h1', type: 'hero', owner: 1, heroIdx: 1 },
    { id: 'k1', type: 'equip', owner: 1, heroIdx: 0, slotIdx: 0, cardInstance: schwach },
  ];
  const cfg = { title: TOKEN };
  assert.deepEqual(Leitplanken.ziel(e, 0, { validTargets: ziele, config: cfg }), ['h1'], 'Kreatur-Kill möglich, trotzdem der Held');
  e.gs.players[1].heroes[1].hp = 40;
  assert.deepEqual(Leitplanken.ziel(e, 0, { validTargets: ziele, config: cfg }), ['h1'], 'Helden-Kill');
  assert.deepEqual(Leitplanken.ziel(e, 0, { validTargets: ziele.filter(z => z.id !== 'h1'), config: cfg }), ['h0'],
    'nicht wählbarer Held: der nächste Held, nicht die Kreatur');
});
