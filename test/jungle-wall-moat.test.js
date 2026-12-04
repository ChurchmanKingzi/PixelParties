'use strict';
// Jungle Wall / Jungle Moat: Wall sperrt den eigenen Todes-Effekt der Creatures des Träger-Kontrolleurs, Moat verschiebt ihren Einsatz-Effekt auf den Tod (echte Engine).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const J = require('../cards/effects/_jungle-shared');

const WALL = 'Jungle Wall', MOAT = 'Jungle Moat', SLIME = 'Frolake', MITE = 'Bomb Mite';

/** Spieler 0 und 1 mit je einem Helden; `traeger` legt Ausrüstungen aus. Frolake: „When you summon this Creature, draw 2 cards." (Einsatz-Effekt, `onPlay`; liest nichts vom Brett — Effekte, die die Creature selbst auf dem Brett zählen, finden sie beim Tod nicht mehr). */
function neu() {
  const leer = () => [[], [], []];
  const held = (n) => [{ name: n, hp: 500, maxHp: 500, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }];
  const gs = { turn: 4, activePlayer: 0, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: null, gold: 0, hand: [], heroes: held('Held A'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Cavalry', 'Cavalry', 'Cavalry', 'Cavalry', 'Cavalry', 'Cavalry'], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: null, gold: 0, hand: [], heroes: held('Held B'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Cavalry', 'Cavalry', 'Cavalry', 'Cavalry', 'Cavalry', 'Cavalry'], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = 0;
  return { e, gs };
}
/** Legt `name` als Ausrüstung in die Support Zone von Held 0 der Seite `seite` (Slot `slot`). */
function ausruesten(t, name, seite = 0, slot = 4) {
  t.gs.players[seite].supportZones[0][slot] = [name];
  return t.e._trackCard(name, seite, 'support', 0, slot);
}
const gold = (t, pi = 0) => t.gs.players[pi].hand.length;   // gezogene Karten
async function beschwoere(t, name = SLIME, pi = 0, slot = 0) {
  const r = await t.e.summonCreatureWithHooks(name, pi, 0, slot);
  return r.inst;
}
const vernichte = (t, inst, von = 1) => t.e.actionDestroyCard({ name: 'Quelle', owner: von }, inst);

test('Skripte und Kartentexte', () => {
  const cd = require('../data/cards.json');
  const k = (n) => cd.find(c => c.name === n);
  for (const n of [WALL, MOAT]) {
    assert.equal(k(n).cardType, 'Artifact'); assert.equal(k(n).subtype, 'Equipment'); assert.equal(k(n).cost, 2);
    const s = require(`../cards/effects/${n.toLowerCase().replace(/ /g, '-')}`);
    assert.equal(s.isEquip, true); assert.equal(s.equipOwnSideOnly, undefined, 'Text sagt „a Hero", nicht „you control" — keine Seitenbindung');
  }
});

test('Grundlinie: der Einsatz-Effekt feuert beim Beschwören, kein Todes-Effekt zusätzlich', async () => {
  const t = neu();
  const s = await beschwoere(t);
  assert.equal(gold(t), 2);
  await vernichte(t, s);
  assert.equal(gold(t), 2, 'ohne Moat kein zweiter Einsatz-Effekt');
});

test('Moat: Einsatz-Effekt entfällt beim Beschwören und läuft stattdessen beim Tod', async () => {
  const t = neu();
  ausruesten(t, MOAT);
  const s = await beschwoere(t);
  assert.equal(gold(t), 0, 'beim Beschwören nichts');
  await vernichte(t, s);
  assert.equal(gold(t), 2, 'beim Tod der Effekt');
});

test('Moat: eine Creature, die VOR dem Moat kam, bekommt ihren Einsatz-Effekt beim Tod trotzdem noch einmal', async () => {
  const t = neu();
  const s = await beschwoere(t);
  assert.equal(gold(t), 2);
  ausruesten(t, MOAT);
  await vernichte(t, s);
  assert.equal(gold(t), 4);
});

test('Moat wirkt nur für den Kontrolleur des Trägers: am Gegner-Helden betrifft er DESSEN Creatures', async () => {
  const t = neu();
  ausruesten(t, MOAT, 1);                    // liegt bei Held B (Seite 1)
  const meine = await beschwoere(t, SLIME, 0, 0);
  assert.equal(gold(t, 0), 2, 'meine Creature ist unberührt');
  const seine = await beschwoere(t, SLIME, 1, 0);
  assert.equal(gold(t, 1), 0, 'seine Creature: Einsatz-Effekt verschoben');
  await vernichte(t, seine, 0);
  assert.equal(gold(t, 1), 2);
  await vernichte(t, meine, 1);
  assert.equal(gold(t, 0), 2, 'meine Creature bekommt keinen Tod-Effekt');
});

test('Moat + Wall: Einsatz-Effekt wird zum Todes-Effekt und von der Wall gesperrt — er feuert nie', async () => {
  const t = neu();
  ausruesten(t, MOAT, 0, 4); ausruesten(t, WALL, 0, 3);
  const logs = []; const log0 = t.e.log.bind(t.e); t.e.log = (typ, d) => { logs.push(typ); return log0(typ, d); };
  const s = await beschwoere(t);
  assert.equal(gold(t), 0);
  await vernichte(t, s);
  assert.equal(gold(t), 0);
  assert.ok(logs.includes('jungle_wall_negated'), 'die gesperrte Verschiebung wird protokolliert');
});

test('Wall: der eigene Todes-Effekt der Creature (Bomb Mite: Rückschlag bei Gegner-Kill) wird negiert', async () => {
  const ohne = neu();
  const m0 = await beschwoere(ohne, MITE, 0, 0);
  await vernichte(ohne, m0, 1);
  const verlust = 500 - ohne.gs.players[0].heroes[0].hp;
  assert.ok(verlust > 0, 'Grundlinie: der Rückschlag trifft');
  const mit = neu();
  ausruesten(mit, WALL);
  const m1 = await beschwoere(mit, MITE, 0, 0);
  await vernichte(mit, m1, 1);
  assert.equal(mit.gs.players[0].heroes[0].hp, 500, 'mit Wall: kein Rückschlag');
});

test('Wall sperrt nicht die Todes-Effekte der GEGNER-Creatures und nicht den Einsatz-Effekt', async () => {
  const t = neu();
  ausruesten(t, WALL);
  const s = await beschwoere(t);
  assert.equal(gold(t), 2, 'Einsatz-Effekt unberührt');
  const m = await beschwoere(t, MITE, 1, 0);
  await vernichte(t, m, 0);
  assert.ok(t.gs.players[1].heroes[0].hp < 500, 'Gegner-Mite schlägt zurück (Wall gehört dem Spieler 0)');
  void s;
});

test('nur ein lebender Träger wirkt', async () => {
  const t = neu();
  ausruesten(t, MOAT);
  assert.equal(J.aktiv(t.e, MOAT, 0), true);
  t.gs.players[0].heroes[0].hp = 0;
  assert.equal(J.aktiv(t.e, MOAT, 0), false);
});

test('Moat: Creatures, deren onPlay nur eine Dauerwirkung stempelt (Royal Corgi, Handgröße +3), behalten sie beim Beschwören', async () => {
  const t = neu();
  ausruesten(t, MOAT);
  const c = await beschwoere(t, 'Royal Corgi');
  assert.equal(c.counters.handLimitReduction, -3, 'Dauerwirkung steht trotz Moat');
});
