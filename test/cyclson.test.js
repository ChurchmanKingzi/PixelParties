'use strict';
// Cyclson: „When this Creature is defeated by a Creature effect, deal 100 damage to all targets on the board. At the start of each of their turns, your opponent must choose one of the following
// effects: * Choose a target you control and deal 150 damage to it. * This Creature is defeated." — Selbsttod ist ein Creature-Effekt und löst die Explosion aus.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/cyclson');

const CARD = 'Cyclson';

function neu() {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 2 ? { name: `${pre}${i}`, hp, maxHp: hp, atk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], heroes: hs('I', 400), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'Gegner', socketId: 's2', hand: [], heroes: hs('G', 400), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [], prompts = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e.antwort = { optionId: 'damage' };
  e.promptGeneric = async (pi, d) => { prompts.push([pi, d.type, d.title]); if (d.type === 'optionPicker') return e.antwort; if (d.type === 'confirm') return { confirmed: true }; return true; };
  e.promptEffectTarget = async (pi, liste, cfg) => { prompts.push([pi, 'effectTarget', cfg.title, cfg.damage ?? cfg.baseDamage]); return [liste[e.zielIdx ?? 0].id]; };
  const kreatur = (pi, hi, slot, name) => { gs.players[pi].supportZones[hi][slot] = [name]; return e._trackCard(name, pi, 'support', hi, slot); };
  return { e, gs, events, prompts, kreatur };
}
const steht = (t, inst) => ((t.gs.players[inst.owner].supportZones[inst.heroIdx] || [])[inst.zoneSlot] || []).length > 0;
const hpH = (t, pi, hi) => t.gs.players[pi].heroes[hi].hp;
const quelle = (name, owner) => ({ name, owner, controller: owner, heroIdx: 0 });
const knall = (t) => t.events.filter(([n, d]) => n === 'play_zone_animation' && d.type === 'cyclson_blast');

test('Kartentext (Punkte als `*`), Art und Skript', () => {
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.level, 1); assert.equal(k.hp, 1);
  assert.equal(k.effect, 'When this Creature is defeated by a Creature effect, deal 100 damage to all targets on the board. At the start of each of their turns, your opponent must choose one of the following effects:\n* Choose a target you control and deal 150 damage to it.\n* This Creature is defeated.');
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'Cyclson');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Cyclson.png')));
  assert.equal(typeof S.hooks.onCreatureDeath, 'function'); assert.equal(typeof S.hooks.onTurnStart, 'function');
});

test('Tod durch einen Creature-Effekt: 100 Schaden an ALLE Ziele (Helden beider Seiten, Kreaturen beider Seiten), Explosion auf Cyclson', async () => {
  const t = neu();
  const cy = t.kreatur(0, 0, 0, CARD), meine = t.kreatur(0, 0, 1, 'Spearman'), feind = t.kreatur(1, 0, 0, 'Spearman');
  await t.e.actionDealCreatureDamage(quelle('Spearman', 1), cy, 50, 'creature', { sourceOwner: 1 });
  assert.equal(steht(t, cy), false);
  assert.equal(hpH(t, 0, 0), 300); assert.equal(hpH(t, 0, 1), 300); assert.equal(hpH(t, 1, 0), 300); assert.equal(hpH(t, 1, 1), 300);
  assert.equal(steht(t, meine), false); assert.equal(steht(t, feind), false);   // Spearman hat 50 HP
  assert.equal(knall(t).length, 1);
  const k = knall(t)[0][1];
  assert.deepEqual([k.owner, k.heroIdx, k.zoneSlot], [0, 0, 0], 'Explosion zentriert auf Cyclsons Zone');
});

test('Tod durch einen SPELL (oder Attack/Heldeneffekt): keine Explosion', async () => {
  const t = neu();
  const cy = t.kreatur(0, 0, 0, CARD);
  await t.e.actionDealCreatureDamage(quelle('Fireball', 1), cy, 50, 'spell', { sourceOwner: 1 });
  assert.equal(steht(t, cy), false);
  assert.equal(hpH(t, 0, 0), 400); assert.equal(hpH(t, 1, 0), 400);
  assert.equal(knall(t).length, 0);
});

test('Zerstören durch eine Kreatur (Quelle = Kreaturen-Karte) löst aus; durch einen Spell nicht', async () => {
  const t = neu();
  const cy = t.kreatur(0, 0, 0, CARD);
  await t.e.actionDestroyCard(quelle('Fireball', 1), cy, { sourceOwner: 1, fireCreatureDeath: true });
  assert.equal(hpH(t, 1, 0), 400, 'Spell: keine Explosion');
  const t2 = neu();
  const cy2 = t2.kreatur(0, 0, 0, CARD);
  await t2.e.actionDestroyCard(quelle('Spearman', 1), cy2, { sourceOwner: 1, fireCreatureDeath: true });
  assert.equal(hpH(t2, 1, 0), 300, 'Creature-Effekt: Explosion');
});

test('Gegner-Zugbeginn, Wahl „Schaden": der Gegner wählt EIN eigenes Ziel und es nimmt 150 Schaden; Cyclson bleibt', async () => {
  const t = neu();
  t.gs.activePlayer = 1;
  const cy = t.kreatur(0, 0, 0, CARD);
  t.e.antwort = { optionId: 'damage' };
  await t.e.runHooks('onTurnStart', {});
  assert.deepEqual(t.prompts.map(p => p[1]), ['optionPicker', 'effectTarget']);
  assert.equal(t.prompts[1][3], 150);
  assert.equal(hpH(t, 1, 0), 250, 'das gewählte eigene Ziel (Held G0) nimmt 150');
  assert.equal(hpH(t, 0, 0), 400);
  assert.equal(steht(t, cy), true);
  assert.equal(t.events.filter(([n, d]) => n === 'play_zone_animation' && d.type === 'explosion' && d.owner === 1 && d.heroIdx === 0 && d.zoneSlot === -1).length, 1, 'kleine Explosion auf dem Ziel');
});

test('Cyclsons 150 Schaden läuft durch die Zielwahl-Fenster: ein Test Dummy leitet ihn um (Held bleibt heil, Explosion auf dem Dummy)', async () => {
  const t = neu();
  t.gs.activePlayer = 1;
  t.kreatur(0, 0, 0, CARD);
  const dummy = t.kreatur(1, 0, 0, 'Test Dummy');
  t.e.antwort = { optionId: 'damage' };
  await t.e.runHooks('onTurnStart', {});
  assert.equal(hpH(t, 1, 0), 400, 'der gewählte Held wurde nicht getroffen');
  assert.equal(steht(t, dummy), false, 'der Dummy hat den Treffer genommen');
  assert.ok(t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'test_dummy_lure'), 'Umleitung ausgelöst');
  assert.ok(t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'explosion' && d.owner === 1 && d.zoneSlot === 0), 'Explosion auf dem Dummy');
});

test('Gegner-Zugbeginn, Wahl „besiegen": Cyclson stirbt durch SEINEN EIGENEN Effekt und explodiert (100 an alle)', async () => {
  const t = neu();
  t.gs.activePlayer = 1;
  const cy = t.kreatur(0, 0, 0, CARD);
  t.e.antwort = { optionId: 'defeat' };
  await t.e.runHooks('onTurnStart', {});
  assert.equal(steht(t, cy), false);
  assert.equal(hpH(t, 0, 0), 300); assert.equal(hpH(t, 1, 0), 300);
  assert.equal(knall(t).length, 1);
});

test('Eigener Zugbeginn: keine Wahl; negierte Cyclson: keine Wirkung', async () => {
  const t = neu();
  t.gs.activePlayer = 0;
  t.kreatur(0, 0, 0, CARD);
  await t.e.runHooks('onTurnStart', {});
  assert.equal(t.prompts.length, 0);
  const t2 = neu();
  t2.gs.activePlayer = 1;
  const cy = t2.kreatur(0, 0, 0, CARD);
  cy.counters = { ...(cy.counters || {}), negated: true };
  await t2.e.runHooks('onTurnStart', {});
  assert.equal(t2.prompts.length, 0);
});

test('Kette: zwei Cyclson — die Explosion des ersten tötet den zweiten (Creature-Effekt), jeder explodiert genau einmal', async () => {
  const t = neu();
  const a = t.kreatur(0, 0, 0, CARD), b = t.kreatur(1, 0, 0, CARD);
  await t.e.actionDealCreatureDamage(quelle('Spearman', 1), a, 50, 'creature', { sourceOwner: 1 });
  assert.equal(steht(t, a), false); assert.equal(steht(t, b), false);
  assert.equal(knall(t).length, 2);
  assert.equal(hpH(t, 0, 0), 200); assert.equal(hpH(t, 1, 0), 200);
});

test('CPU-Wahl: Bilanz aus Verlusten (inkl. Todesstrafe) — gleiche Seiten: besiegen lohnt; ein eigener Held mit 1 HP macht Schaden-wählen teuer, die Explosion aber auch', () => {
  const t = neu();
  t.e._cpuPlayerIdx = 1;
  t.kreatur(0, 0, 0, CARD);
  // nur Helden beider Seiten (400 HP): Explosion kostet beide Seiten gleich (+ Cyclson selbst zählt dem Gegner) → besiegen billiger als 150 Schaden
  assert.equal(S._test.cpuBesiegenLohnt(t.e, 1), true);
  // CPU-Held mit 1 HP: die Explosion tötet ihn (1000), 150 Schaden auf den anderen Helden kostet nur 150 → Schaden wählen
  t.gs.players[1].heroes[1].hp = 1;
  assert.equal(S._test.cpuBesiegenLohnt(t.e, 1), false);
});
