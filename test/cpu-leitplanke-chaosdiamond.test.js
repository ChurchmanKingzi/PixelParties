'use strict';
// Spielgestalter 28.12.2026 („Spellbound Chaos"): Chaos-Diamond nicht gegen den Erste-Runden-Schutz, außer die Aktion verfiele; Null Zone nach den eigenen Spells; Beer nur, wenn es nötig ist;
// Fighting auf Tryse, Performance auf Fighting/Leadership; Dangerous Knowledge je Hero bewertet; Victorica und Piranha immer; Curse nie auf eigene Heroes.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-chaosdiamond');
const Wissen = require('../cards/effects/_helden-wissen');
const karte = (n) => require(`../cards/effects/${n}`);

const VIC = 'Victorica, the Eternal Empress', CHAOS = 'Chaos-Diamond, the Cracked Keeper', TRYSE = 'Tryse, the Shadow Slayer';
const NZ = 'Null Zone', BEER = 'Beer', STEROIDS = 'Giga Steroids', DK = 'Dangerous Knowledge', HEAVY = 'Heavy Hit', QUICK = 'Quick Attack', GUARD = 'Aggressive Town Guard';
const DECK = [...Array(6).fill('Fighting'), ...Array(6).fill('Leadership'), ...Array(4).fill(GUARD), ...Array(4).fill(QUICK), DK, NZ, 'Performance', 'Wisdom', ...Array(20).fill('Treasure Chest')];
const STAPEL = ['Magic Hammer', 'Laser Volley', 'Pyroblast', 'Curse', 'Intrude'];

function lage({ hand = [], gold = 8, phase = 3, turn = 5, status = {}, fight = [2], gegner = ['Alice, the Puppeteer Girl', 'Ingo, Investor of Evil', 'Barker, the Monster Tamer'], gegAb = {}, feind = [], verbraucht = false, geschuetzt = false, hp = [350, 450, 400], stapel = STAPEL } = {}) {
  const leer = () => [[], [], []];
  const seite = (u, h, namen, hps, d) => ({ username: u, socketId: null, hand: [...h], heroes: namen.map((name, i) => ({ name, hp: hps[i], maxHp: 500, atk: [30, 80, 120][i], baseAtk: [30, 80, 120][i], statuses: {}, buffs: {} })), abilityZones: [leer(), leer(), leer()],
    supportZones: [leer(), leer(), leer()], surpriseZones: leer(), abilityGivenThisTurn: [false, false, false], heroesActedThisTurn: [], mainDeck: [...d], potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold });
  const gs = { turn, activePlayer: 0, currentPhase: phase, hoptUsed: {}, areaZones: [[], []], players: [seite('CPU', hand, [VIC, CHAOS, TRYSE], hp, DECK), seite('Gegner', ['Juice', 'Juice', 'Juice'], gegner, [400, 400, 400], ['Quick Attack', 'Fighting', 'Juice'])] };
  gs.players[0].potionDeck = [...stapel];
  gs.players[0].abilityZones = [[['Mana Mining'], ['Wisdom'], []], [['Destruction Magic'], ['Terror'], []], [['Stealth', 'Stealth'], [], []]];
  for (const i of fight) gs.players[0].abilityZones[i][2] = ['Fighting'];
  for (const [i, n] of Object.entries(gegAb)) gs.players[1].abilityZones[i][0] = n;
  for (const [i, s] of Object.entries(status)) gs.players[0].heroes[i].statuses = s;
  if (geschuetzt) gs.firstTurnProtectedPlayer = 1;
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {}; e._cpuPlayerIdx = 0;
  if (verbraucht) gs.hoptUsed[e.heroHoptKey(CHAOS, 0)] = turn;
  feind.forEach(([h, z, n]) => { gs.players[1].supportZones[h][z] = [n]; e._trackCard(n, 1, 'support', h, z).turnPlayed = turn - 2; });
  return e;
}
const chaos = { art: 'heldAktion', cardName: CHAOS, heroIdx: 1 };

test('Chaos-Diamond: jede Runde, aber nicht gegen den Erste-Runden-Schutz — außer die Aktion verfiele sonst', () => {
  assert.ok(LP.vorrang(lage(), 0, chaos) > 50);
  assert.equal(LP.vorrang(lage({ geschuetzt: true }), 0, chaos), 0);
  assert.equal(LP.veto(lage({ geschuetzt: true, hand: [GUARD] }), 0, chaos), true, 'die Creature ist die bessere Aktion');
  assert.equal(LP.veto(lage({ geschuetzt: true, hand: [HEAVY] }), 0, chaos), false, 'kein anderes Ziel für die Aktion');
  assert.equal(LP.veto(lage({ status: { 1: { nulled: {} } } }), 0, chaos), true, 'unter Null Zone verpufften beide Spells');
});

test('Giga Steroids: erst Tryse, dann Chaos-Diamond', () => {
  const v = (o) => LP.veto(lage({ phase: 2, ...o }), 0, { art: 'artefakt', cardName: STEROIDS });
  assert.equal(v({ hand: [STEROIDS, HEAVY] }), false);
  assert.equal(v({ hand: [STEROIDS] }), true);
  assert.equal(v({ hand: [STEROIDS, HEAVY], fight: [] }), true);
  const e = lage({ hand: [HEAVY] }); e.gs.players[0].onSteroids = true;
  assert.ok(LP.vorrang(e, 0, { art: 'karte', cardName: HEAVY, zusatz: false }) > LP.vorrang(e, 0, chaos));
});

test('Null Zone: nach den eigenen Spells; davor nur mit Beer und gegen eine verteidigende Creature', () => {
  const schul = { gegAb: { 0: ['Destruction Magic', 'Destruction Magic'], 1: ['Magic Arts', 'Magic Arts'] } }, v = (o) => LP.veto(lage({ hand: [NZ], ...schul, ...o }), 0, { art: 'karte', cardName: NZ, zusatz: true });
  assert.equal(v({ phase: 2 }), true, 'Chaos-Diamond kommt erst noch');
  assert.equal(v({ phase: 4, verbraucht: true, hand: [NZ, BEER] }), false);
  assert.equal(v({ phase: 4, verbraucht: true, gegAb: {} }), true, 'trifft den Gegner nicht');
  assert.equal(v({ phase: 2, hand: [NZ, BEER], feind: [[0, 0, 'Priest of Tempeste'], [1, 0, 'Vinepire']] }), false);
  assert.equal(v({ phase: 2, hand: [NZ, BEER] }), true, 'ohne Verteidigung reicht die Reihenfolge');
});

test('Null Zone: stark bevorzugt mit Beer, und vor neuen Piranhas', () => {
  const PIR = 'Pollution Piranha', gegAb = { 0: ['Destruction Magic', 'Destruction Magic'], 1: ['Magic Arts', 'Magic Arts'] };
  const preis = (hand) => LP.nullPreis(lage({ hand }), 0);
  assert.ok(preis([NZ]) > preis([NZ, BEER]) + 40);
  const wartet = (o) => LP.veto(lage({ phase: 2, ...o }), 0, { art: 'karte', cardName: PIR, zusatz: true });
  assert.equal(wartet({ hand: [NZ, BEER, PIR], gegAb }), true);
  assert.equal(wartet({ hand: [PIR, BEER], gegAb }), false);
  assert.equal(wartet({ hand: [NZ, BEER, PIR], gegAb: {} }), false, 'Null Zone lohnt hier nicht');
  assert.deepEqual(LP.beerZiele(lage({ phase: 2, hand: [BEER, NZ], status: { 2: { burned: {} } } }), 0), [], 'das einzige Beer bleibt für Null Zone');
});

test('Beer: für den gesperrten Chaos-Diamond, nicht für bloßes Nulled nach seinem Zug', () => {
  const z = (o) => LP.beerZiele(lage({ phase: 2, hand: [BEER], ...o }), 0).map(x => x.i);
  assert.deepEqual(z({ status: { 0: { nulled: {} }, 1: { nulled: {} }, 2: { nulled: {} } } }), [1]);
  assert.deepEqual(z({ status: { 1: { nulled: {} } }, verbraucht: true }), []);
  assert.deepEqual(z({ status: { 1: { nulled: {} } }, gold: 3 }), []);
  assert.equal(LP.veto(lage({ hand: [BEER] }), 0, { art: 'artefakt', cardName: BEER }), true);
});

test('Abilities: Fighting auf Tryse, Leadership auf Chaos-Diamond, Performance nie auf Stealth oder Terror', () => {
  const v = (cardName, heroIdx, o = {}) => LP.veto(lage({ phase: 2, ...o }), 0, { art: 'faehigkeitAnlegen', cardName, heroIdx });
  assert.deepEqual([0, 1, 2].map(i => v('Fighting', i, { fight: [] })), [true, true, false]);
  assert.deepEqual([0, 1, 2].map(i => v('Leadership', i)), [true, false, true]);
  assert.equal(LP.performanceWahl(lage(), 0).n, 'Fighting');
  assert.equal(v('Performance', 1), true);
  assert.equal(v('Performance', 2, { fight: [] }), true, 'nur Stealth 2 da');
});

test('Dangerous Knowledge: Nachziehen zuerst, Aktionseffekte und Startspiel-Effekte kaum', () => {
  const w = (name, o) => Wissen.wissensWert(lage(o), 0, 0, name);
  assert.ok(w('Kazena, the Storming Rebel') > 90);
  assert.ok(w('Elana, the Rocky Rebel') > 34);
  assert.ok(w('Tempeste, the Weather Fairy') > 60 && w('Johanna, Crusader of Light') > 34);
  for (const n of ['Idej Lord Daiyo', 'Hel, the Bound Specter', 'Barker, the Monster Tamer', 'Toras, Master of all Weapons', 'Champion, the Stormbringer', 'Timeless King Zi']) assert.ok(w(n) < 34, `${n}: ${w(n)}`);
  assert.ok(w('Carris, the Time Keeper') < 0, 'verliert die Partie');
  assert.ok(w('Kazena, the Storming Rebel', { hand: [QUICK, HEAVY, BEER, DK, NZ, GUARD] }) < w('Kazena, the Storming Rebel'), 'volle Hand: weniger wert');
  const e = lage({ gegner: ['Barker, the Monster Tamer', 'Kazena, the Storming Rebel', 'Elana, the Rocky Rebel'] });
  const D = karte('dangerous-knowledge'), validTargets = [0, 1, 2].map(i => ({ id: `hero-1-${i}`, type: 'hero', owner: 1, heroIdx: i, cardName: e.gs.players[1].heroes[i].name }));
  assert.deepEqual(D.cpuResponse(e, 'effectTarget', { validTargets, config: { title: DK }, playerIdx: 0 }), ['hero-1-1']);
  e.gs.players[0]._dangerousKnowledgeGained = new Set(['Kazena, the Storming Rebel']);
  assert.deepEqual(D.cpuResponse(e, 'effectTarget', { validTargets, config: { title: DK }, playerIdx: 0 }), ['hero-1-2'], 'je Hero nur einmal');
});

test('Dangerous Knowledge: alle Namen der Tabelle gibt es', () => {
  const c = require('../data/cards.json'), H = (Array.isArray(c) ? c : c.cards).filter(x => /Hero/.test(x.cardType)).map(x => x.name);
  for (const n of Object.keys(Wissen.WERT)) assert.ok(H.some(h => h === n || h.split(',')[0] === n), n);
});

test('Curse (jede CPU): nie auf einen eigenen Hero, solange ein gegnerischer wählbar ist — auch wenn alle geschützt sind', () => {
  const C = karte('curse'), e = lage({ geschuetzt: true }), platz = (o, h) => ({ id: `equip-${o}-${h}-0`, type: 'equip', owner: o, heroIdx: h, slotIdx: 0 });
  const r = C.cpuResponse(e, 'effectTarget', { validTargets: [platz(0, 0), platz(0, 2), platz(1, 1), platz(1, 2)], config: { title: 'Curse', cancellable: false }, playerIdx: 0 });
  assert.equal(r[0], 'equip-1-2-0', 'der stärkste Angreifer');
  assert.deepEqual(C.cpuResponse(e, 'effectTarget', { validTargets: [platz(0, 0), platz(0, 2)], config: { title: 'Curse', cancellable: true }, playerIdx: 0 }), []);
});

test('Wheels: bei leerer Hand zuerst, bei voller Hand nicht vorgezogen; das Structure Deck bleibt bei 60 Karten', () => {
  const v = (hand) => LP.vorrang(lage({ phase: 2, gold: 10, hand }), 0, { art: 'artefakt', cardName: 'Wheels' });
  assert.ok(v(['Wheels', QUICK]) > 0);
  assert.equal(v(['Wheels', QUICK, HEAVY, DK, NZ, BEER, GUARD]), 0);
  const t = require('fs').readFileSync(require('path').join(__dirname, '../data/SampleDecks/Structure Deck Spellbound Chaos.txt'), 'utf8').split('== MAIN DECK ==')[1].split('==')[0];
  assert.equal([...t.matchAll(/^(\d+)x/gm)].reduce((k, m) => k + +m[1], 0), 60);
  assert.match(t, /3x Wheels/);
});

test('Victorica und Pollution Piranha: jede CPU nutzt sie immer', () => {
  assert.ok(karte('victorica-the-eternal-empress').cpuMeta.forcePlay() > 0);
  assert.ok(karte('pollution-piranha').cpuMeta.forcePlay() > 0);
});

test('„Immediately end your turn" im Heldeneffekt (Chaos-Diamond + Spontaneous Reappearance): der Zug endet erst, wenn die Aktivierung gebucht ist', async () => {
  const e = lage(), gs = e.gs, inst = e._trackCard(CHAOS, 0, 'hero', 1, -1), key = e.heroHoptKey(CHAOS, 0), folge = [];
  e._delay = async () => {}; e._broadcastEvent = () => {};
  e.advanceToPhase = async (pi, ph) => { folge.push([ph, gs.hoptUsed[key] === gs.turn, !!gs._heroEffectInProgress?.['0:1']]); gs.turn++; return true; };
  gs._heroEffectInProgress = { '0:1': true };
  const script = { heroEffect: true, heroEffectActionCost: true, onHeroEffect: async () => { gs._spellEndsTurn = true; await e._zugendeEinloesen(0, false); folge.push('zweiter Spell'); return true; } };
  await e.resolveHeroEffectActivation(0, 1, { name: CHAOS, script, inst, hoptKey: key }, { isActionCost: true, isActionPhase: true, hauptSlotVerbraucht: true, onCancel() {} });
  assert.deepEqual(folge, ['zweiter Spell', [5, true, false]]);
  assert.equal(gs._spellEndsTurn, undefined);
});
