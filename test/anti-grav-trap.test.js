'use strict';
// Anti Grav Trap (Spell, Surprise, Magic Arts/Support Magic Lv1) — „Activate this Surprise when the HP of any target would be healed. That heal is applied as damage instead.
// Additionally, any healing that target would receive for the rest of the turn is applied as damage." Echte Engine: neues Heil-Fenster `surpriseHealTrigger` (Helden und Kreaturen,
// beide Seiten), Zugmarke `healAsDamageMark`, Umkehr in `_actionHealHeroImpl`/`actionHealCreature`.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const script = require('../cards/effects/anti-grav-trap');

const CARD = 'Anti Grav Trap';
const raw = require('../data/cards.json');
const karte = (n) => (raw.cards || raw).find(c => c.name === n);

/**
 * Spieler 0 ist am Zug. Spieler 1 hält die Falle verdeckt bei seinem Helden 0 (hat Magic Arts 1). Held A (Spieler 0) hat 300/500 HP, Held B (Spieler 1) 300/500;
 * Spieler 0 hat in Support-Slot 0 eine Cavalry (150 HP, Schaden 50 vorweg), `fallenBei` = Seite der Falle.
 */
function neu({ fallenBei = 1, hpA = 300, ja = true } = {}) {
  const leer = () => [[], [], []];
  const held = (n, hp) => [{ name: n, hp, maxHp: 500, atk: 40, baseAtk: 40, statuses: {}, buffs: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }];
  const gs = { turn: 4, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'A', socketId: null, gold: 5, hand: [], heroes: held('Held A', hpA), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: null, gold: 5, hand: [], heroes: held('Held B', 300), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push({ name: n, ...d });
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  const fragen = [];
  e.promptGeneric = async (pi, o) => { fragen.push({ pi, o }); return t.antwort(o); };
  const t = { e, gs, events, fragen, antwort: () => ({ confirmed: ja }) };
  // Falle verdeckt in der Surprise Zone von Held 0 der Seite `fallenBei`, Held mit Magic Arts 1
  const ps = gs.players[fallenBei];
  ps.abilityZones[0][0] = ['Magic Arts'];
  e._trackCard('Magic Arts', fallenBei, 'ability', 0, 0);
  ps.surpriseZones[0] = [CARD];
  const inst = e._trackCard(CARD, fallenBei, 'surprise', 0, -1); inst.faceDown = true;
  t.heldA = gs.players[0].heroes[0]; t.heldB = gs.players[1].heroes[0];
  // Kreatur von Spieler 0 (nur für die Kreaturen-Tests)
  t.kreatur = () => { gs.players[0].supportZones[0][0] = ['Cavalry']; const c = e._trackCard('Cavalry', 0, 'support', 0, 0); c.counters.currentHp = 100; c.counters.maxHp = 150; return c; };
  t.heile = (ziel, n = 100) => e.actionHealHero({ name: 'Healing Potion', owner: 0, heroIdx: 0 }, ziel, n);
  return t;
}
const frage = (t) => t.fragen.filter(f => f.o.title === CARD);

test('Kartendaten: Surprise-Spell, Schulen Magic Arts + Support Magic, Text, Kartenbild', () => {
  const c = karte(CARD);
  assert.equal(c.cardType, 'Spell'); assert.equal(c.subtype, 'Surprise'); assert.equal(c.level, 1);
  assert.equal(c.spellSchool1, 'Magic Arts'); assert.equal(c.spellSchool2, 'Support Magic');
  assert.match(c.effect, /Activate this Surprise when the HP of any target would be healed/);
  assert.equal(script.isSurprise, true);
  assert.equal(typeof script.surpriseHealTrigger, 'function');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Anti_Grav_Trap.png')));
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'Anti_Grav_Trap');
});

test('Heilung eines Helden wird nach Bestätigung zu Schaden (gleicher Betrag), Falle in der Ablage, Animation gesendet', async () => {
  const t = neu();
  await t.heile(t.heldA, 100);
  assert.equal(t.heldA.hp, 200);   // 300 − 100 statt 300 + 100
  assert.equal(frage(t).length, 1);
  assert.equal(frage(t)[0].pi, 1);   // die Besitzerin der Falle wird gefragt
  const ev = t.events.find(x => x.name === 'play_anti_grav');
  assert.deepEqual({ owner: ev.owner, heroIdx: ev.heroIdx, zoneSlot: ev.zoneSlot }, { owner: 0, heroIdx: 0, zoneSlot: -1 });
  assert.deepEqual(t.gs.players[1].discardPile, [CARD]);
  assert.deepEqual(t.gs.players[1].surpriseZones[0], []);
});

test('„für den Rest des Zuges": weitere Heilungen desselben Ziels werden ebenfalls Schaden, ohne neue Frage; andere Ziele heilen normal', async () => {
  const t = neu();
  await t.heile(t.heldA, 100);
  await t.heile(t.heldA, 50);
  assert.equal(t.heldA.hp, 150);
  assert.equal(frage(t).length, 1);
  await t.heile(t.heldB, 100);   // anderes Ziel: Falle ist verbraucht, normale Heilung
  assert.equal(t.heldB.hp, 400);
});

test('Neuer Zug: die Marke ist verfallen, das Ziel heilt wieder normal', async () => {
  const t = neu();
  await t.heile(t.heldA, 100);
  assert.equal(t.heldA.hp, 200);
  t.gs.turn++;
  await t.heile(t.heldA, 100);
  assert.equal(t.heldA.hp, 300);
});

test('Abgelehnt: normale Heilung, Falle bleibt liegen und bietet sich bei der nächsten Heilung wieder an', async () => {
  const t = neu({ ja: false });
  await t.heile(t.heldA, 100);
  assert.equal(t.heldA.hp, 400);
  assert.deepEqual(t.gs.players[1].surpriseZones[0], [CARD]);
  await t.heile(t.heldA, 50);
  assert.equal(frage(t).length, 2);
  assert.ok(!t.events.some(x => x.name === 'play_anti_grav'));
});

test('Auch bei vollen HP: die Heilung (0 Zuwachs) wird zu Schaden', async () => {
  const t = neu({ hpA: 500 });
  await t.heile(t.heldA, 100);
  assert.equal(t.heldA.hp, 400);
});

test('Kein Fenster ohne echte Heilung: Betrag 0 oder gefallenes Ziel', async () => {
  const t = neu();
  await t.heile(t.heldA, 0);
  t.heldA.hp = 0;
  await t.heile(t.heldA, 100);
  assert.equal(frage(t).length, 0);
});

test('Die Falle gehört beiden Seiten: auch der aktive Spieler darf mit seiner eigenen Falle die Heilung des Gegners umkehren', async () => {
  const t = neu({ fallenBei: 0 });
  await t.e.actionHealHero({ name: 'Healing Potion', owner: 1, heroIdx: 0 }, t.heldB, 100);
  assert.equal(t.heldB.hp, 200);
  assert.equal(frage(t)[0].pi, 0);
});

test('Kreatur: die Heilung wird zu Schaden (Support Zone, Animation mit Slot)', async () => {
  const t = neu();
  const c = t.kreatur();
  await t.e.actionHealCreature({ name: 'Healing Potion', owner: 0, heroIdx: 0 }, c, 30);
  assert.equal(c.counters.currentHp, 70);   // 100 − 30
  const ev = t.events.find(x => x.name === 'play_anti_grav');
  assert.deepEqual({ owner: ev.owner, heroIdx: ev.heroIdx, zoneSlot: ev.zoneSlot }, { owner: 0, heroIdx: 0, zoneSlot: 0 });
  await t.e.actionHealCreature({ name: 'Healing Potion', owner: 0, heroIdx: 0 }, c, 20);
  assert.equal(c.counters.currentHp, 50);   // Rest des Zuges
  assert.equal(frage(t).length, 1);
});

test('CPU: aktiviert gegen Heilungen der Gegenseite, lässt eigene Ziele heilen', () => {
  const e = { _cpuPlayerIdx: 1 };
  const p = (seite) => ({ type: 'confirm', title: CARD, _healTargetSeite: seite });
  assert.equal(script.cpuResponse(e, 'generic', p(0)), true);
  assert.equal(script.cpuResponse(e, 'generic', p(1)), false);
  assert.equal(script.cpuResponse(e, 'generic', { type: 'confirm', title: 'Anderes' }), undefined);
});

test('Client: Handler und Animation (app-fx-114) sind verdrahtet', () => {
  const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
  assert.match(lies('public/app-board.jsx'), /socket\.on\('play_anti_grav', onAntiGrav\)/);
  assert.match(lies('scripts/build.js'), /'app-fx-114'/);
  assert.match(lies('public/index.html'), /app-fx-114\.js/);
  assert.match(lies('public/app-fx-114.jsx'), /ppFx114Start/);
});

test('Client: das Brett-Wackeln nutzt ppFxBrettStil als { style } (sonst wirft der Aufprall und die ganze Animation bricht ab)', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'public/app-fx-114.jsx'), 'utf8');
  assert.match(src, /return stil \? \{ style: stil \} : null/, 'ppFxBrettStil liefert das Stil-Objekt selbst — in { style } hüllen wie app-fx-59');
  assert.match(src, /try \{ wackeln\(s, t - T_LAND\); \} catch/, 'Wackeln ist nur Optik und darf die Animation nie abbrechen');
});
