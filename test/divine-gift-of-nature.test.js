'use strict';
// Divine Gift of Nature: Kartendaten (PP MSCH, Summoning Magic Lv1, Texte en/de/Academy), Platzierung als Permanent, +50 aktuelle UND maximale HP für JEDE beschworene Kreatur
// (beide Spieler, auch Platzieren/Tokens über das Beschwörungsfenster), nur solange das Permanent liegt; Animation `nature_bloom` (Client, Build, Klang).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');

const CARD = 'Divine Gift of Nature';
const ALLE = require('../data/cards.json');
const root = path.join(__dirname, '..');

function neu() {
  const leer = () => [[], [], []];
  const held = (n) => ({ name: n, hp: 400, maxHp: 400, atk: 40, statuses: {} });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [CARD], mainDeck: ['x'], potionDeck: [], discardPile: [], deletedPile: [], permanents: [],
      heroes: [held('H0'), { name: null, hp: 0 }, { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: [], mainDeck: [], potionDeck: [], discardPile: [], deletedPile: [], permanents: [],
      heroes: [held('G0'), { name: null, hp: 0 }, { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.showTriggeredEffect = async () => {};
  e._trackCard('H0', 0, 'hero', 0, -1); e._trackCard('G0', 1, 'hero', 0, -1);
  return { e, gs, events, ich: gs.players[0], gegner: gs.players[1] };
}

async function legeAus(t) {
  const s = loadCardEffect(CARD);
  const inst = t.e._trackCard(CARD, 0, 'hand', -1, -1);
  const ctx = t.e._createContext(inst, {});
  ctx.cardHeroIdx = 0;
  await s.hooks.onPlay(ctx);
  return t.e.cardInstances.find(c => c.name === CARD && c.zone === 'permanent');
}

/** Eine Kreatur kommt über den normalen Weg aufs Brett (Zone + onCardEnterZone — wie jede Platzier-/Beschwörungsroutine). */
async function beschwoere(t, pi, name, heroIdx, slot) {
  const ps = t.gs.players[pi];
  ps.supportZones[heroIdx][slot] = [name];
  const inst = t.e._trackCard(name, pi, 'support', heroIdx, slot);
  await t.e.runHooks('onCardEnterZone', { enteringCard: inst, toZone: 'support', toHeroIdx: heroIdx, _skipReactionCheck: true });
  return inst;
}

test('Kartendaten: PP MSCH, Spell/Normal, Lv 1, Summoning Magic, Text, Deutsch, Academy', () => {
  const k = ALLE.find(c => c.name === CARD);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Normal'); assert.equal(k.level, 1);
  assert.equal(k.spellSchool1, 'Summoning Magic'); assert.equal(k.setID, 'PP MSCH');
  assert.equal(k.effect, 'You can only activate 1 "Divine Gift" card per game.\nPlace this card openly in front of you. While this card remains in play, the current and max HP of any Creature that is summoned are increased by 50. This counts as an additional Action.');
  const de = require('../data/i18n/de-cards.json')[CARD];
  assert.equal(de.name, 'Göttliche Gabe der Natur'); assert.match(de.effect, /um 50 erhöht\. Dies zählt als zusätzliche Aktion\.$/);
  for (const f of ['public/academy/cards.json', 'academy/src/generated/cards.json']) {
    const a = JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')).find(c => c.n === CARD);
    assert.ok(a, f); assert.equal(a.t, 'Spell'); assert.equal(a.l, 1); assert.equal(a.set, 'PP MSCH'); assert.equal(a.e, k.effect);
  }
  const s = loadCardEffect(CARD);
  assert.equal(s.oncePerGame, true); assert.equal(s.oncePerGameKey, 'divineGift'); assert.equal(s.inherentAction, true);
});

test('Ausspielen: offen als Permanent vor dem Spieler, nicht in die Ablage', async () => {
  const t = neu();
  const perm = await legeAus(t);
  assert.ok(perm, 'Permanent-Instanz'); assert.equal(t.ich.permanents.length, 1); assert.equal(t.ich.permanents[0].name, CARD);
  assert.equal(t.gs._spellPlacedOnBoard, true);
  assert.ok(!t.e.cardInstances.some(c => c.name === CARD && c.zone === 'hand'));
});

test('Jede beschworene Kreatur beider Spieler: +50 aktuelle UND maximale HP, mit Animation; mehrfach', async () => {
  const t = neu();
  await legeAus(t);
  const a = await beschwoere(t, 0, 'Cavalry', 0, 0);                  // Cavalry: 150 HP
  assert.equal(a.counters.maxHp, 200); assert.equal(a.counters.currentHp, 200);
  const b = await beschwoere(t, 1, 'Cavalry', 0, 1);                  // die des Gegners ebenso („any Creature")
  assert.equal(b.counters.maxHp, 200); assert.equal(b.counters.currentHp, 200);
  const c = await beschwoere(t, 0, 'Cavalry', 0, 2);
  assert.equal(c.counters.maxHp, 200);
  const anim = t.events.filter(([n, d]) => n === 'play_zone_animation' && d.type === 'nature_bloom');
  assert.equal(anim.length, 3);
  assert.deepEqual(anim.map(([, d]) => [d.owner, d.heroIdx, d.zoneSlot]), [[0, 0, 0], [1, 0, 1], [0, 0, 2]]);
});

test('Geschädigt gespielt: aktuelle HP steigen um denselben Betrag (nicht auf das Maximum aufgefüllt)', async () => {
  const t = neu();
  await legeAus(t);
  t.ich.supportZones[0][0] = ['Cavalry'];
  const inst = t.e._trackCard('Cavalry', 0, 'support', 0, 0);
  inst.counters.currentHp = 100;                                       // vorab geschädigt (z. B. Token/Umsetzen mit eigenem Wert)
  await t.e.runHooks('onCardEnterZone', { enteringCard: inst, toZone: 'support', toHeroIdx: 0, _skipReactionCheck: true });
  assert.equal(inst.counters.maxHp, 200); assert.equal(inst.counters.currentHp, 150);
});

test('Ohne liegendes Permanent oder bei Umsetzen/verdeckter Karte: kein Bonus', async () => {
  const t = neu();
  const ohne = await beschwoere(t, 0, 'Cavalry', 0, 0);
  assert.ok(!ohne.counters.maxHp || ohne.counters.maxHp === 150);
  await legeAus(t);
  t.ich.supportZones[0][1] = ['Cavalry'];
  const umgesetzt = t.e._trackCard('Cavalry', 0, 'support', 0, 1);
  await t.e.runHooks('onCardEnterZone', { enteringCard: umgesetzt, toZone: 'support', toHeroIdx: 0, _skipReactionCheck: true, _isMove: true });
  assert.ok(!umgesetzt.counters.maxHp || umgesetzt.counters.maxHp === 150, 'Umsetzen ist keine Beschwörung');
  t.ich.supportZones[0][2] = ['Cavalry'];
  const verdeckt = t.e._trackCard('Cavalry', 0, 'support', 0, 2);
  verdeckt.faceDown = true;
  await t.e.runHooks('onCardEnterZone', { enteringCard: verdeckt, toZone: 'support', toHeroIdx: 0, _skipReactionCheck: true });
  assert.ok(!verdeckt.counters.maxHp || verdeckt.counters.maxHp === 150, 'verdeckt Gesetztes ist keine Beschwörung');
});

test('Keine Kreatur (Equipment, Spell) bekommt etwas; die Handkopie hört nicht mit', async () => {
  const t = neu();
  t.e._trackCard(CARD, 0, 'hand', -1, -1);                              // nur die Handkopie, kein Permanent
  const k = await beschwoere(t, 0, 'Cavalry', 0, 0);
  assert.ok(!k.counters.maxHp || k.counters.maxHp === 150);
  await legeAus(t);
  t.ich.supportZones[0][1] = ['Sacred Hammer'];
  const equip = t.e._trackCard('Sacred Hammer', 0, 'support', 0, 1);
  await t.e.runHooks('onCardEnterZone', { enteringCard: equip, toZone: 'support', toHeroIdx: 0, _skipReactionCheck: true });
  assert.ok(!equip.counters.maxHp);
});

test('Animation: Client-Modul, Build, Klang, Platzierungsbild', () => {
  const lies = (f) => fs.readFileSync(path.join(root, f), 'utf8');
  assert.match(lies('public/app-fx-130.jsx'), /ppFxUeberschreiben\('nature_bloom'/);
  const fx = lies('public/app-fx-130.jsx');
  for (const n of ['ppFx130Bluete', 'PP_FX130_GRUEN', 'PP_FX130_ROT', 'ranken']) assert.ok(fx.includes(n), n);
  assert.ok(lies('scripts/build.js').includes("'app-fx-130'"));
  assert.ok(lies('public/index.html').includes('/dist/app-fx-130.js'));
  assert.match(lies('public/app-shared.jsx'), /nature_bloom: \[/);
  assert.ok(lies('cards/effects/divine-gift-of-nature.js').includes("type: 'nature_bloom'"));
});
