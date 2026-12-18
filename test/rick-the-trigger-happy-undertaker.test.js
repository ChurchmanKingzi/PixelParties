'use strict';
// Rick, the Trigger Happy Undertaker: einen anderen Helden opfern; zu Beginn des nächsten eigenen Zuges mit der HP beim Opfern wiederbelebt, nur wenn er dann noch tot ist und Rick nicht besiegt wurde.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/rick-the-trigger-happy-undertaker');
const G = require('../cards/effects/_rick-grab-shared');

const CARD = 'Rick, the Trigger Happy Undertaker';
const DB = require('../data/cards.json');
const ALLE = DB.cards || DB;

function neu() {
  const leer = () => [[], [], []];
  const hs = (pre, rick) => [0, 1, 2].map(i => (i < 3 ? { name: i === 0 && rick ? CARD : `${pre}${i}`, hp: i === 1 ? 250 : 400, maxHp: 400, atk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: hs('I', true), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: hs('G'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.isCpuPlayer = () => true;
  e.showTriggeredEffect = async () => {};
  const inst = e._trackCard(CARD, 0, 'hero', 0, -1);
  const wahl = { id: 'hero-0-1' };
  e._getCpuTargetResponse = async () => [wahl.id];
  const ctx = (extra = {}) => e._createContext(inst, { ...extra });
  const start = (spieler, turn) => { gs.activePlayer = spieler; gs.turn = turn; return S.hooks.onTurnStart(ctx({ turn, activePlayer: spieler })); };
  return { e, gs, events, ctx, start, wahl, rick: gs.players[0].heroes[0], h1: gs.players[0].heroes[1], h2: gs.players[0].heroes[2] };
}

test('Kartendaten, Art und Skript', () => {
  const k = ALLE.find(c => c.name === CARD);
  assert.equal(k.atk, 80); assert.equal(k.hp, 400);
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'Rick_the_Trigger_Happy_Undertaker');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Rick_the_Trigger_Happy_Undertaker.png')));
  assert.equal(S.heroEffect, true); assert.equal(S.bypassDeadHeroFilter, true);
});

test('Gate: nur mit einem ANDEREN lebenden eigenen Helden', () => {
  const t = neu();
  assert.equal(S.canActivateHeroEffect(t.ctx()), true);
  t.h1.hp = 0; t.h2.hp = 0;
  assert.equal(S.canActivateHeroEffect(t.ctx()), false, 'Rick selbst zählt nicht');
});

test('Opfern: der Held fällt, die HP beim Opfern wird vorgemerkt', async () => {
  const t = neu();
  assert.equal(await S.onHeroEffect(t.ctx()), true);
  assert.ok(t.h1.hp <= 0, 'geopfert');
  assert.equal(t.rick._rickRevive.length, 1);
  assert.equal(t.rick._rickRevive[0].hp, 250, 'HP beim Opfern');
  assert.ok(t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'rick_buried'), 'Eingebuddelt: Erde fällt auf den Helden');
  assert.equal(t.h1._rickGrab, true, 'Marke für das Loch');
  G.abgleichen(t.e);
  assert.equal(t.h1._rickGrab, true, 'bleibt, solange er wegen Rick tot ist');
  assert.equal(t.rick.hp, 400, 'Rick lebt');
});

test('Wiederbelebung erst zu Beginn des NÄCHSTEN EIGENEN Zuges — weder im selben Zug noch im Gegnerzug', async () => {
  const t = neu();
  await S.onHeroEffect(t.ctx());
  await t.start(0, 5); assert.ok(t.h1.hp <= 0, 'derselbe Zug');
  await t.start(1, 6); assert.ok(t.h1.hp <= 0, 'Gegnerzug');
  await t.start(0, 7);
  assert.equal(t.h1.hp, 250, 'mit der HP von beim Opfern');
  assert.equal(t.rick._rickRevive.length, 0);
  assert.ok(t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'rick_dug_out'), 'Ausgebuddelt');
  assert.equal(t.gs.heroRevivalCount, 1);
  assert.equal(t.h1._rickGrab, undefined, 'das Loch ist zu');
});

test('Nur wenn der Held dann noch TOT ist: wurde er schon anders wiederbelebt, passiert nichts', async () => {
  const t = neu();
  await S.onHeroEffect(t.ctx());
  t.h1.hp = 100;                                         // von etwas anderem zurückgeholt
  await t.start(0, 7);
  assert.equal(t.h1.hp, 100, 'unverändert');
  assert.equal(t.gs.heroRevivalCount, undefined);
});

test('Wird RICK besiegt, bevor es soweit ist, wird der Held nicht wiederbelebt — auch nicht, wenn Rick zurückkehrt', async () => {
  const t = neu();
  await S.onHeroEffect(t.ctx());
  t.rick.hp = 0;
  S.hooks.onHeroDefeatFinal(t.ctx({ hero: t.rick }));
  assert.equal(t.rick._rickRevive.length, 0, 'Vormerkung geräumt');
  t.rick.hp = 400;                                       // später wiederbelebt
  await t.start(0, 7);
  assert.ok(t.h1.hp <= 0, 'der Geopferte bleibt tot');
  // Tod eines ANDEREN Helden räumt nichts ab
  const u = neu(); await S.onHeroEffect(u.ctx());
  S.hooks.onHeroDefeatFinal(u.ctx({ hero: u.h2 }));
  assert.equal(u.rick._rickRevive.length, 1);
});

test('Ist Rick zu Beginn des Zuges tot, wird nichts wiederbelebt', async () => {
  const t = neu();
  await S.onHeroEffect(t.ctx());
  t.rick.hp = 0;
  await t.start(0, 7);
  assert.ok(t.h1.hp <= 0);
});

test('Rettung beim Opfern (Extra-Leben o. ä.): lebt der Held danach, wird nichts vorgemerkt', async () => {
  const t = neu();
  t.e.actionDefeatHero = async (q, h) => { h.hp = 1; return { defeated: true }; };   // eine Rettung greift
  assert.equal(await S.onHeroEffect(t.ctx()), true);
  assert.equal((t.rick._rickRevive || []).length, 0);
});

test('Abbruch der Wahl und „cannot be defeated": nichts verbraucht (`false`)', async () => {
  const t = neu();
  t.e._getCpuTargetResponse = async () => [];
  assert.equal(await S.onHeroEffect(t.ctx()), false);
  assert.equal(t.h1.hp, 250);
  const u = neu(); u.e.actionDefeatHero = async () => ({ defeated: false, blocked: true });
  assert.equal(await S.onHeroEffect(u.ctx()), false);
});

test('CPU nutzt den Effekt nie', () => {
  assert.equal(S.cpuShouldUseHeroEffect(), false);
});

test('Das Loch: solange tot wegen Rick; verschwindet, wenn Rick besiegt wird oder der Held anders zurückkehrt; bei gescheitertem/gerettetem Opfer nie gesetzt', async () => {
  // Rick fällt → keine Vormerkung → kein Loch mehr (der Held bleibt normal tot)
  let t = neu(); await S.onHeroEffect(t.ctx());
  t.rick.hp = 0; S.hooks.onHeroDefeatFinal(t.ctx({ hero: t.rick })); G.abgleichen(t.e);
  assert.equal(t.h1._rickGrab, undefined);
  // anderer Weg zurück: erst tot gesehen, dann lebendig → Loch weg
  t = neu(); await S.onHeroEffect(t.ctx()); G.abgleichen(t.e);
  assert.equal(t.h1._rickGrab, true);
  t.h1.hp = 100; G.abgleichen(t.e);
  assert.equal(t.h1._rickGrab, undefined);
  // Rettung beim Opfern: kein Loch
  t = neu(); t.e.actionDefeatHero = async (q, h) => { h.hp = 1; return { defeated: true }; };
  await S.onHeroEffect(t.ctx()); G.abgleichen(t.e);
  assert.equal(t.h1._rickGrab, undefined);
  // Opfer scheitert: kein Loch, keine Vormerkung
  t = neu(); t.e.actionDefeatHero = async () => ({ defeated: false, blocked: true });
  assert.equal(await S.onHeroEffect(t.ctx()), false);
  assert.equal(t.h1._rickGrab, undefined); assert.equal(t.rick._rickRevive.length, 0);
});

test('Client: Loch-Komponente, Animationen und Klänge sind eingehängt', () => {
  const rd = (f) => fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8');
  assert.ok(/window\.PpRickLoch = /.test(rd('app-fx-37.jsx')));
  assert.ok(/hero\._rickGrab && window\.PpRickLoch/.test(rd('app-board.jsx')));
  assert.ok(/rick_buried: \(\(\) =>/.test(rd('app-board.jsx')) && /rick_dug_out: \(\(\) =>/.test(rd('app-board.jsx')));
  assert.ok(/rick_buried: \[/.test(rd('app-shared.jsx')) && /rick_dug_out: \[/.test(rd('app-shared.jsx')));
});
