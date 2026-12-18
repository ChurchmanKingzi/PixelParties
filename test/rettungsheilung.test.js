'use strict';
// „Fully heal INSTEAD"-Rettungen (Great Immortal Hydra, Infallible Oracle Pythia, Animal Training) laufen über `engine.rettungsHeilung` → `actionHealCreature`:
// Inverted Centaur / Anti Grav Trap kehren sie um; keine Endlosschleife (Umkehr wird nie erneut angeboten).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');

function neu() {
  const leer = () => [[], [], []];
  const hs = (pre) => [0, 1, 2].map(i => (i < 2 ? { name: `${pre}${i}`, hp: 400, maxHp: 400, atk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 1, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], heroes: hs('I'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'Gegner', socketId: 's2', hand: [], heroes: hs('G'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  let opferAnfragen = 0;
  e.promptEffectTarget = async (pi, liste) => { opferAnfragen++; return [liste[0].id]; };
  e.promptGeneric = async () => true;
  const kreatur = (pi, hi, slot, name) => { gs.players[pi].supportZones[hi][slot] = [name]; return e._trackCard(name, pi, 'support', hi, slot); };
  return { e, gs, events, kreatur, anfragen: () => opferAnfragen };
}
const steht = (t, inst) => ((t.gs.players[inst.owner].supportZones[inst.heroIdx] || [])[inst.zoneSlot] || []).length > 0;
const quelle = (name, owner) => ({ name, owner, controller: owner, heroIdx: 0 });

test('Hydra: ohne Centaur gerettet (voll geheilt, +50), mit gegnerischem Centaur NICHT gerettet und ohne Endlosschleife', async () => {
  const t = neu();
  const hy = t.kreatur(0, 0, 0, 'Great Immortal Hydra');
  await t.e.actionDealCreatureDamage(quelle('Spearman', 1), hy, 5000, 'creature', { sourceOwner: 1 });
  assert.equal(steht(t, hy), true, 'ohne Centaur: gerettet');
  assert.ok((hy.counters.currentHp ?? 0) > 0);

  const u = neu();
  const hy2 = u.kreatur(0, 0, 0, 'Great Immortal Hydra');
  u.kreatur(1, 0, 0, 'Inverted Centaur');
  await u.e.actionDealCreatureDamage(quelle('Spearman', 1), hy2, 5000, 'creature', { sourceOwner: 1 });
  assert.equal(steht(u, hy2), false, 'Centaur des Gegners: die Heilung würde zu Schaden, keine Rettung');
  assert.equal(hy2.counters._hydraRettung, undefined, 'kein Rettungsversuch verbraucht');
});

test('Hydra: Anti-Grav-Marke am Ziel verhindert die Rettung ebenfalls', async () => {
  const t = neu();
  const hy = t.kreatur(0, 0, 0, 'Great Immortal Hydra');
  t.e.healAsDamageMark(hy);
  await t.e.actionDealCreatureDamage(quelle('Spearman', 1), hy, 5000, 'creature', { sourceOwner: 1 });
  assert.equal(steht(t, hy), false);
});

test('Pythia: ohne Centaur Opferangebot und Rettung, mit gegnerischem Centaur kein Angebot und Tod', async () => {
  const t = neu();
  const py = t.kreatur(0, 0, 0, 'Infallible Oracle Pythia'); t.kreatur(0, 0, 1, 'Spearman');
  await t.e.actionDealCreatureDamage(quelle('Spearman', 1), py, 5000, 'creature', { sourceOwner: 1 });
  assert.equal(t.anfragen(), 1); assert.equal(steht(t, py), true, 'gerettet');

  const u = neu();
  const py2 = u.kreatur(0, 0, 0, 'Infallible Oracle Pythia'); u.kreatur(0, 0, 1, 'Spearman'); u.kreatur(1, 0, 0, 'Inverted Centaur');
  await u.e.actionDealCreatureDamage(quelle('Spearman', 1), py2, 5000, 'creature', { sourceOwner: 1 });
  assert.equal(u.anfragen(), 0, 'kein Opferangebot unter dem Centaur');
  assert.equal(steht(u, py2), false);
});

test('rettungsHeilung: Umkehr wird einmal gezählt, ohneSchaden schlägt nicht zu, mit Schaden einmal (keine Schleife)', async () => {
  const t = neu();
  const k = t.kreatur(0, 0, 0, 'Spearman'); k.counters.currentHp = 20;
  t.kreatur(1, 0, 0, 'Inverted Centaur');
  const ok = await t.e.rettungsHeilung(quelle('X', 0), k, 50, { ohneSchaden: true });
  assert.equal(ok, false);
  assert.equal(k.counters.currentHp, 20, 'ohneSchaden: kein Umkehr-Schaden');
  assert.equal(t.e._rettungsHeilungZiele.has(k), false, 'Schalter zurückgesetzt');
  const ok2 = await t.e.rettungsHeilung(quelle('X', 0), k, 5);
  assert.equal(ok2, false);
  assert.equal(k.counters.currentHp, 15, 'mit Schaden: genau einmal 5 Schaden');
  // ohne Centaur: echte Heilung
  const u = neu(); const k2 = u.kreatur(0, 0, 0, 'Spearman'); k2.counters.currentHp = 20;
  assert.equal(await u.e.rettungsHeilung(quelle('X', 0), k2, 10), true);
  assert.equal(k2.counters.currentHp, 30);
});
