'use strict';
// Spielgestalter 27.12.2026 („Mawstruck"): erst alle Creatures legen, dann opfern; Shark vor Infected, die Daggers warten auf Infecteds Opfer; Rocket Fist nur mit Kill vor eine Creature.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const LP = require('../cards/effects/_leitplanke-greatmaw');

const [INF, SHARK, REM, CHOIR, SKA, CAMEL] = ['Infected Greatmaw', 'Greatmaw Shark', 'Greatmaw Remora', 'Harpyformer Choir', 'Ska Harpyformer', 'Pure Advantage Camel'];
const [DAG, FIST, STD, ANKH, SM] = ['Sacrificial Dagger', 'Rocket Fist', 'Field Standard', 'Golden Ankh', 'Summoning Magic'];
const DECK = [INF, SHARK, REM, CHOIR, SKA, CAMEL, DAG, FIST, STD, ANKH, SM, 'Leadership', 'Wheels', 'Tea', 'The Yeeting', 'Cute Cheese', 'Performance'];
const [I, Z, M] = [0, 1, 2];

/** `brett`: [[Hero, Zone, Name, frisch?], …]; frisch = diesen Zug gelegt. */
function neu({ hand = [], brett = [], phase = 2, hp = [400, 450, 400], atk = 130, geg = [400, 400, 400], verbraucht = [], gelegt = 0 } = {}) {
  const leer = () => [[], [], []];
  const seite = (u, h, namen, hps, d) => ({ username: u, socketId: null, hand: [...h], heroes: namen.map((name, i) => ({ name, hp: hps[i], maxHp: 500, atk: 40, baseAtk: 40, statuses: {}, buffs: {} })),
    abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: leer(), abilityGivenThisTurn: [false, false, false], mainDeck: [...d], potionDeck: [], discardPile: [], deletedPile: [], gold: 30 });
  const gs = { turn: 5, activePlayer: 0, currentPhase: phase, hoptUsed: {}, areaZones: [[], []], players: [seite('CPU', hand, ['Ingo, Investor of Evil', 'Nero Zira, the Mastermind', 'Cool Rescuer Monia'], hp, DECK),
    seite('Gegner', ['Juice'], ['Toras, Master of all Weapons', 'Fiona, the Princess of Blackport', 'Willy, the Valiant Leprechaun'], geg, [])] };
  const p = gs.players[0];
  p.heroes[Z].atk = atk; p.abilityZones[I][0] = [SM, SM]; p.abilityZones[Z][0] = ['Fighting']; p._creaturesSummonedThisTurn = gelegt;
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {};
  for (const [hi, z, n, frisch] of brett) { p.supportZones[hi][z] = [n]; const c = e._trackCard(n, 0, 'support', hi, z); c.turnPlayed = frisch ? 5 : 1; if (verbraucht.includes(n)) gs.hoptUsed[`creature-effect:${c.id}`] = 5; }
  return e;
}
const inst = (e, n) => e.cardInstances.find(c => c.name === n && c.zone === 'support');
const karte = (e, n, heroIdx, zusatz = false) => !!LP.veto(e, 0, { art: 'karte', cardName: n, heroIdx, zusatz });
const effekt = (e, n) => !!LP.veto(e, 0, { art: 'kreaturEffekt', cardName: n, inst: inst(e, n) });

test('Die Leitplanke gilt für Zira mit Infected Greatmaw', () => {
  assert.equal(LP.gilt(neu(), 0), true);
  assert.equal(LP.gilt(neu(), 1), false);
});

test('Opfer: nichts von diesem Zug außer Remora, Harpyformers zuerst, Infected zuletzt', () => {
  const e = neu({ brett: [[I, 0, INF], [I, 1, CHOIR], [I, 2, SKA, true], [M, 0, REM, true], [M, 1, CAMEL]] });
  assert.deepEqual(LP.opfer(e, 0).map(c => c.name), [CHOIR, REM, CAMEL, INF]);
});

test('Erst legen, dann zuschlagen', () => {
  const brett = [[I, 0, INF], [M, 0, CHOIR]];
  assert.equal(effekt(neu({ brett, hand: [SHARK] }), INF), true, 'die Aktion bringt noch eine Creature');
  assert.equal(effekt(neu({ brett, hand: [SHARK], phase: 4 }), INF), false);
  assert.equal(effekt(neu({ brett }), INF), false, 'nichts mehr zu legen');
  assert.equal(effekt(neu({ brett: [[I, 0, INF], [M, 0, CHOIR, true]], phase: 4 }), INF), true, 'kein erlaubtes Opfer');
});

test('Shark vor Infected; die Daggers warten bei seinem Opfer', () => {
  const brett = [[I, 0, INF], [I, 1, SHARK], [M, 0, CHOIR], [M, 1, SKA], [Z, 0, DAG]], e = neu({ brett, phase: 4 });
  assert.equal(effekt(e, SHARK), false);
  assert.equal(effekt(e, INF), true);
  const ziele = [{ id: 'g', type: 'hero', owner: 1, heroIdx: 0 }], opfern = (n) => LP.ziel(e, 0, { validTargets: [{ id: 'x', cardInstance: inst(e, CHOIR) }], config: { title: `${n} — Sacrifice` } });
  opfern(SHARK);
  assert.deepEqual(LP.ziel(e, 0, { validTargets: ziele, config: { title: DAG } }), []);
  opfern(INF);
  assert.equal(LP.ziel(e, 0, { validTargets: ziele, config: { title: DAG } }), undefined, 'jetzt schlagen sie zu');
});

test('Rocket Fist geht nur mit einem Kill vor eine Creature, und nicht blind', () => {
  const fist = (o) => karte(neu({ phase: 3, ...o }), FIST, Z);
  assert.equal(fist({ hand: [FIST, SHARK] }), true, 'kein Kill');
  assert.equal(fist({ hand: [FIST] }), false, 'keine Creature da');
  assert.equal(fist({ hand: [FIST, SHARK], geg: [100, 400, 400] }), false, 'Kill');
  assert.equal(fist({ hand: [FIST, INF], geg: [100, 400, 400] }), true, 'erst der Motor');
  assert.equal(fist({ hand: [FIST, INF], geg: [100, 0, 0] }), false, 'gewinnt die Partie');
  assert.equal(fist({ hand: [FIST, SHARK], geg: [100, 400, 400], brett: [[I, 0, INF], [M, 0, CHOIR]] }), true, 'Infected schafft ihn umsonst');
});

test('Harpyformer zuerst, Remora erst nach der Aktion einer anderen Creature', () => {
  const e = neu({ hand: [CHOIR, REM], brett: [[I, 0, INF]] });
  assert.equal(karte(e, REM, I, true), true);
  assert.equal(karte(neu({ hand: [SKA, REM], brett: [[I, 0, INF]], gelegt: 1 }), REM, I, true), true, 'Ska braucht noch die Aktion');
  assert.equal(karte(neu({ hand: [SKA, REM], brett: [[I, 0, INF]], gelegt: 2, phase: 4 }), REM, I, true), false);
});

test('Daggers nur an Zira, ihre Zonen bleiben dafür frei; Field Standard nach dem Schlag', () => {
  assert.equal(!!LP.veto(neu({ hand: [DAG] }), 0, { art: 'ausruesten', cardName: DAG, heroIdx: I }), true);
  assert.equal(!!LP.veto(neu({ hand: [DAG], hp: [400, 0, 400] }), 0, { art: 'ausruesten', cardName: DAG, heroIdx: I }), false);
  const brett = [[I, 0, INF], [M, 0, CHOIR]];
  assert.equal(LP.standardLohnt(neu({ brett, phase: 4 }), 0), false, 'Infected hat noch nicht zugeschlagen');
  assert.equal(LP.standardLohnt(neu({ brett, phase: 4, verbraucht: [INF] }), 0), true);
  assert.equal(LP.standardLohnt(neu({ brett: [[I, 0, INF]], phase: 4, verbraucht: [INF] }), 0), false, 'nichts mehr zu opfern');
});

test('Leadership und Inventing tauschen nur Reservekarten; The Yeeting trifft nie Zira', () => {
  const lead = (hand) => LP.antwort(neu({ hand }), 0, { type: 'handPick', title: 'Leadership Lv1', eligibleIndices: hand.map((_, i) => i), maxSelect: 1 });
  assert.equal(lead([INF, 'Tea']).selectedCards[0].cardName, 'Tea');
  assert.deepEqual(lead([INF]), { cancelled: true });
  assert.equal(!!LP.veto(neu({ hand: [INF] }), 0, { art: 'faehigkeit', cardName: 'Inventing', heroIdx: Z }), true);
  const yeet = (hp) => !!LP.veto(neu({ hand: ['The Yeeting'], hp }), 0, { art: 'artefakt', cardName: 'The Yeeting' });
  assert.equal(yeet([400, 450, 400]), true);
  assert.equal(yeet([400, 300, 400]), false);
});

test('Ein gerade gelegter Shark schläft noch: Infected wartet nicht auf ihn', () => {
  const e = neu({ brett: [[I, 0, INF], [I, 1, SHARK, true], [M, 0, CHOIR], [M, 1, SKA]], phase: 4 });
  assert.equal(effekt(e, SHARK), true);
  assert.equal(effekt(e, INF), false);
  e.gs.players[0].heroes[Z].statuses.stunned = { duration: 1 };
  assert.equal(effekt(e, INF), true, 'für 40 Attack wird nichts geopfert');
});

test('Erzwungener Abwurf trifft Reservekarten, nicht Wheels', () => {
  const hand = ['Wheels', INF, 'Tea'];
  assert.equal(LP.antwort(neu({ hand }), 0, { type: 'forceDiscard', title: 'Strong Ox Headbutt', eligibleIndices: [0, 1, 2] }).cardName, 'Tea');
});

test('Golden Ankh ist Ziras Sicherheitsleine: behalten, bezahlen können, vor dem Legen spielen', () => {
  const tausch = (hp) => LP.antwort(neu({ hand: [ANKH, 'Tea'], hp }), 0, { type: 'handPick', title: 'Leadership Lv2', eligibleIndices: [0, 1], maxSelect: 3 }).selectedCards.map(c => c.cardName);
  assert.deepEqual(tausch([400, 450, 400]), ['Tea'], 'auch solange Zira lebt');
  const tot = (o) => neu({ hp: [400, 0, 400], hand: [ANKH, SHARK], brett: [[Z, 0, INF], [M, 0, CHOIR]], ...o });
  const kauf = (e, n) => ({ veto: !!LP.veto(e, 0, { art: 'artefakt', cardName: n }), vorrang: LP.vorrang(e, 0, { art: 'artefakt', cardName: n }) });
  assert.deepEqual(kauf(tot(), ANKH), { veto: false, vorrang: 20 });
  assert.equal(karte(tot(), SHARK, I), true, 'erst Zira, dann zählt jede Creature +30');
  assert.equal(kauf(tot({ brett: [[M, 0, CHOIR]] }), ANKH).veto, true, 'nichts, womit er zuschlagen könnte');
  assert.equal(kauf(neu({ hp: [0, 450, 400], hand: [ANKH], brett: [[M, 0, INF]] }), ANKH).veto, true, 'nicht für Ingo');
  const arm = tot({ hand: [ANKH, 'Wheels'] }); arm.gs.players[0].gold = 12;
  assert.equal(kauf(arm, 'Wheels').veto, true, 'das Gold ist für den Ankh');
  assert.equal(LP.bedarf(tot({ hand: [] }), 0, ANKH) > LP.bedarf(tot({ hand: [] }), 0, REM), true);
});

test('Ein gelähmtes Infected ist kein Grund für den Ankh', () => {
  const e = neu({ hp: [400, 0, 400], hand: [ANKH], brett: [[I, 0, INF], [M, 0, CHOIR]] });
  assert.equal(LP.ankhLohnt(e, 0), true);
  inst(e, INF).counters.stunned = 1;
  assert.equal(LP.ankhLohnt(e, 0), false);
});

test('Zwei Ankhs: der erste legt Infected zu Zira, wenn kein anderer Hero ihn tragen kann', () => {
  const bau = (hand) => { const e = neu({ hp: [0, 0, 400], hand }); e.gs.players[0].abilityZones[Z][1] = [SM]; return LP.ankhLohnt(e, 0); };
  assert.equal(bau([ANKH, ANKH, INF]), true);
  assert.equal(bau([ANKH, INF]), false);
});
