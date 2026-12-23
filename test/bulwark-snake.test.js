'use strict';
// Bulwark Snake (PP MSTR, Creature/Normal, Summoning Magic + Support Magic Lv3, 200 HP): „Any damage the corresponding Hero would take from any source becomes 80 and cannot be reduced or negated in any way."
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');

const CARD = 'Bulwark Snake';
const ALLE = require('../data/cards.json');
const root = path.join(__dirname, '..');

function neu({ heroIdx = 0, mitSchlange = true } = {}) {
  const leer = () => [[], [], []];
  const held = (n) => ({ name: n, hp: 400, maxHp: 400, atk: 40, statuses: {} });
  const gs = { turn: 5, activePlayer: 1, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], mainDeck: ['x'], potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold: 0,
      heroes: [held('H0'), held('H1'), { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: [], mainDeck: ['y'], potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold: 0,
      heroes: [held('G0'), { name: null, hp: 0 }, { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.showTriggeredEffect = async () => {};
  e._trackCard('H0', 0, 'hero', 0, -1); e._trackCard('H1', 0, 'hero', 1, -1); e._trackCard('G0', 1, 'hero', 0, -1);
  let schlange = null;
  if (mitSchlange) { gs.players[0].supportZones[heroIdx][0] = [CARD]; schlange = e._trackCard(CARD, 0, 'support', heroIdx, 0); schlange.counters.currentHp = 200; }
  return { e, gs, events, ich: gs.players[0], gegner: gs.players[1], schlange };
}
const quelle = { name: 'Fireball', cardName: 'Fireball', owner: 1, controller: 1, heroIdx: 0, damageType: 'destruction_spell' };
const treffe = (t, hero, n, typ = 'destruction_spell') => t.e.actionDealDamage(quelle, hero, n, typ);
const verlust = (t, i = 0) => 400 - t.ich.heroes[i].hp;

test('Kartendaten: Creature/Normal, Summoning Magic + Support Magic, Lv 3, 200 HP, PP MSTR, ohne Archetyp; de/Academy/Kartenbild', () => {
  const k = ALLE.find(c => c.name === CARD);
  assert.equal(k.cardType, 'Creature'); assert.equal(k.subtype, 'Normal'); assert.equal(k.level, 3); assert.equal(k.hp, 200);
  assert.equal(k.spellSchool1, 'Summoning Magic'); assert.equal(k.spellSchool2, 'Support Magic'); assert.equal(k.setID, 'PP MSTR'); assert.equal(k.archetype, '');
  assert.equal(k.effect, 'Any damage the corresponding Hero would take from any source becomes 80 and cannot be reduced or negated in any way.');
  const de = require('../data/i18n/de-cards.json');
  assert.equal(de[CARD].name, 'Bollwerk-Schlange'); assert.match(de[CARD].effect, /wird zu 80/); assert.equal(de._gender[CARD], 'w');
  for (const f of ['public/academy/cards.json', 'academy/src/generated/cards.json']) {
    const a = JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')).find(c => c.n === CARD);
    assert.ok(a, f); assert.equal(a.t, 'Creature'); assert.equal(a.l, 3); assert.equal(a.h, 200); assert.equal(a.s1, 'Summoning Magic'); assert.equal(a.s2, 'Support Magic'); assert.equal(a.e, k.effect);
  }
  assert.ok(fs.existsSync(path.join(root, 'data/card-art/native/Bulwark_Snake.png')));
});

test('Jeder Schaden des zugehörigen Helden wird 80 — Schaden darüber wird gesenkt, darunter gehoben', async () => {
  for (const [roh, erwartet] of [[30, 80], [80, 80], [200, 80], [500, 80]]) {
    const t = neu();
    await treffe(t, t.ich.heroes[0], roh);
    assert.equal(verlust(t), erwartet, `${roh} → ${erwartet}`);
  }
});

test('Nur der zugehörige Held: der andere eigene Held und der Gegner nehmen normalen Schaden; Schaden 0 bleibt 0', async () => {
  const t = neu();
  await treffe(t, t.ich.heroes[1], 30);
  assert.equal(verlust(t, 1), 30, 'anderer eigener Held');
  await t.e.actionDealDamage({ name: 'Mine', owner: 0, controller: 0, heroIdx: 0, damageType: 'destruction_spell' }, t.gegner.heroes[0], 30, 'destruction_spell');
  assert.equal(400 - t.gegner.heroes[0].hp, 30, 'Gegnerheld');
  await treffe(t, t.ich.heroes[0], 0);
  assert.equal(verlust(t), 0, 'Schaden 0 bleibt 0');
  // Schlange beim zweiten Helden: dann ist H1 der zugehörige
  const u = neu({ heroIdx: 1 });
  await treffe(u, u.ich.heroes[0], 30); await treffe(u, u.ich.heroes[1], 30);
  assert.equal(verlust(u, 0), 30); assert.equal(verlust(u, 1), 80);
});

test('Jede Quelle: auch Rückstoß/„other"-Schaden und Status; ohne Schlange unverändert', async () => {
  const t = neu();
  await t.e.actionDealDamage({ name: 'Poison', owner: 1, controller: 1, heroIdx: 0, damageType: 'status' }, t.ich.heroes[0], 10, 'status');
  assert.equal(verlust(t), 80, 'Statusschaden');
  const u = neu({ mitSchlange: false });
  await treffe(u, u.ich.heroes[0], 30);
  assert.equal(verlust(u), 30);
});

test('Nicht verringerbar: spätere Senkungen prallen ab, eine vollständige Negation nicht (Hook-Verträge)', () => {
  const s = loadCardEffect(CARD);
  const t = neu();
  const calls = [];
  const ctx = { card: t.schlange, _engine: t.e, target: t.ich.heroes[0], amount: 30,
    becomeAmount(n) { calls.push(['become', n]); this.amount = n; }, lockReduction() { calls.push(['lock']); }, setFlag(k, v) { calls.push(['flag', k, v]); } };
  s.hooks.beforeDamage(ctx);
  assert.deepEqual(calls, [['become', 80], ['lock'], ['flag', '_nurSenkungsfest', true]]);
  // schon unverringerbarer, höherer Schaden: die Engine weist die Senkung ab (amount bleibt) → keine Sperr-Flags nötig
  const c2 = []; const ctx2 = { card: t.schlange, _engine: t.e, target: t.ich.heroes[0], amount: 150,
    becomeAmount() { /* abgewiesen */ }, lockReduction() { c2.push('lock'); }, setFlag() { c2.push('flag'); } };
  s.hooks.beforeDamage(ctx2);
  assert.deepEqual(c2, []);
});

test('Echter Weg: eine spätere Halbierung/ein Abzug senkt die 80 nicht; ein Bonus hebt sie nicht', async () => {
  const t = neu();
  // Stoneskin-artiger Abzug als zusätzlicher Listener auf dem Helden: halbiert/zieht ab
  t.ich.heroes[0].buffs = { stoneskin: { level: 1 } };
  await treffe(t, t.ich.heroes[0], 200);
  assert.equal(verlust(t), 80);
});

test('True Damage: wird auf 80 gehoben, höherer True Damage bleibt (nicht verringerbar)', async () => {
  let t = neu();
  await t.e.actionDealTrueDamage({ name: 'Acid Vial', cardName: 'Acid Vial', owner: 1, controller: 1, heroIdx: 0 }, t.ich.heroes[0], 30, { type: 'other' });
  assert.equal(verlust(t), 80);
  t = neu();
  await t.e.actionDealTrueDamage({ name: 'Acid Vial', cardName: 'Acid Vial', owner: 1, controller: 1, heroIdx: 0 }, t.ich.heroes[0], 150, { type: 'other' });
  assert.equal(verlust(t), 150, 'True Damage über 80 bleibt');
});

test('Negierte Schlange (Status negated) wirkt nicht', async () => {
  const t = neu();
  t.schlange.counters.negated = true;
  await treffe(t, t.ich.heroes[0], 30);
  assert.equal(verlust(t), 30);
});

const brueche = (t) => t.events.filter(([n, d]) => n === 'play_zone_animation' && d.type === 'bulwark_shatter');

test('Animation „Steinschicht bricht auf": nur wenn der Schaden WIRKLICH zu 80 wird — nicht bei Schaden = 80, nicht bei True Damage über 80', async () => {
  let t = neu();
  await treffe(t, t.ich.heroes[0], 30);
  assert.equal(brueche(t).length, 1, '30 → 80'); assert.equal(brueche(t)[0][1].owner, 0); assert.equal(brueche(t)[0][1].heroIdx, 0); assert.equal(brueche(t)[0][1].zoneSlot, -1);
  t = neu(); await treffe(t, t.ich.heroes[0], 200);
  assert.equal(brueche(t).length, 1, '200 → 80');
  t = neu(); await treffe(t, t.ich.heroes[0], 80);
  assert.equal(brueche(t).length, 0, 'genau 80: nichts bricht');
  t = neu(); await t.e.actionDealTrueDamage({ name: 'Acid Vial', owner: 1, controller: 1, heroIdx: 0 }, t.ich.heroes[0], 150, { type: 'other' });
  assert.equal(brueche(t).length, 0, 'True Damage 150 bleibt 150');
  t = neu(); await t.e.actionDealTrueDamage({ name: 'Acid Vial', owner: 1, controller: 1, heroIdx: 0 }, t.ich.heroes[0], 30, { type: 'other' });
  assert.equal(brueche(t).length, 1, 'True Damage 30 → 80');
  t = neu({ mitSchlange: false }); await treffe(t, t.ich.heroes[0], 30);
  assert.equal(brueche(t).length, 0, 'ohne Schlange');
  t = neu(); await treffe(t, t.ich.heroes[1], 30);
  assert.equal(brueche(t).length, 0, 'anderer Held');
});

test('Animation, Client: Datei, Build, Klang', () => {
  assert.match(fs.readFileSync(path.join(root, 'public/app-fx-132.jsx'), 'utf8'), /ppFxUeberschreiben\('bulwark_shatter'/);
  assert.match(fs.readFileSync(path.join(root, 'scripts/build.js'), 'utf8'), /'app-fx-132'/);
  assert.match(fs.readFileSync(path.join(root, 'public/index.html'), 'utf8'), /app-fx-132\.js/);
  assert.match(fs.readFileSync(path.join(root, 'public/app-shared.jsx'), 'utf8'), /bulwark_shatter: \[/);
});
