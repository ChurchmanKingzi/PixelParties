'use strict';
// Bad Birthday Girl Cecilia: Karte des Gegners wählen, der Gegner nennt Gold (0–sein Gold), Cecilia zahlt diese Menge und nimmt die Karte ODER stiehlt sie als Gold; danach sofort Zugende.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/bad-birthday-girl-cecilia');

const CARD = 'Bad Birthday Girl Cecilia';
const DB = require('../data/cards.json');
const ALLE = DB.cards || DB;

function neu({ gold = [10, 8] } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre, name) => [0, 1, 2].map(i => (i < 2 ? { name: i === 0 && name ? name : `${pre}${i}`, hp: 300, maxHp: 400, atk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', gold: gold[0], hand: [], deck: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: hs('I', CARD), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', gold: gold[1], hand: [], deck: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: hs('G'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = []; const advanced = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.advanceToPhase = async (pi, ph, o) => { advanced.push([pi, ph, o]); };
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e.isCpuPlayer = () => true;
  const kreatur = (pi, hi, slot, name) => { gs.players[pi].supportZones[hi][slot] = [name]; const i = e._trackCard(name, pi, 'support', hi, slot); i.turnPlayed = gs.turn - 2; return i; };
  const heroInst = e.cardInstances.find(c => c.zone === 'hero' && c.owner === 0 && c.heroIdx === 0) || e._trackCard(CARD, 0, 'hero', 0, -1);
  // Antworten: N = Zahl des Gegners, wahl = Cecilias Wahl
  const antwort = { N: 3, wahl: 'take', gewaehlt: null, gefragt: [] };
  e.promptGeneric = async (pi, cfg) => {
    antwort.gefragt.push([pi, cfg._ceciliaPhase]);
    if (cfg._ceciliaPhase === 'declare') return { optionId: String(antwort.N) };
    if (cfg._ceciliaPhase === 'choose') return antwort.wahl === null ? null : { optionId: antwort.wahl };
    return true;
  };
  e._getCpuTargetResponse = async (list) => [(antwort.gewaehlt ? list.find(x => x._cardInstance === antwort.gewaehlt) : list[0]).id];
  return { e, gs, events, advanced, kreatur, antwort, ctx: () => e._createContext(heroInst, {}) };
}

test('Kartendaten: ATK 80, Text „from your opponent", Art, Skript', () => {
  const k = ALLE.find(c => c.name === CARD);
  assert.equal(k.atk, 80); assert.equal(k.hp, 400);
  assert.ok(/steal that amount of Gold from your opponent\./.test(k.effect));
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'Bad_Birthday_Girl_Cecilia');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Bad_Birthday_Girl_Cecilia.png')));
  assert.equal(S.heroEffect, true); assert.equal(S.stealsOpponentCards, true); assert.equal(S.heroEffectEndsTurn, true);
});

test('Gate: Gegner braucht Gold UND eine Nicht-Helden-Karte auf seiner Seite', () => {
  const t = neu();
  assert.equal(S.canActivateHeroEffect(t.ctx()), false, 'keine Karte auf der Gegnerseite');
  t.kreatur(1, 0, 0, 'Cute Princess');
  assert.equal(S.canActivateHeroEffect(t.ctx()), true);
  t.gs.players[1].gold = 0;
  assert.equal(S.canActivateHeroEffect(t.ctx()), false, 'Gegner ohne Gold');
  t.gs.players[1].gold = 5; t.gs.firstTurnProtectedPlayer = 1;
  assert.equal(S.canActivateHeroEffect(t.ctx()), false, 'Erstrundenschutz des Gegners');
  const u = neu(); u.kreatur(0, 1, 0, 'Cute Princess');                 // nur EIGENE Karte
  assert.equal(S.canActivateHeroEffect(u.ctx()), false, 'eigene Seite zählt nicht');
});

test('Zahlen: Cecilia zahlt die genannte Menge, die Karte kommt auf ihre Hand, Zugende', async () => {
  const t = neu(); t.antwort.N = 3; t.antwort.wahl = 'take';
  const karte = t.kreatur(1, 0, 0, 'Cute Princess');
  const ok = await S.onHeroEffect(t.ctx());
  assert.equal(ok, true);
  assert.equal(t.gs.players[0].gold, 7, 'Cecilia zahlt 3'); assert.equal(t.gs.players[1].gold, 11, 'der Gegner bekommt 3');
  assert.ok(t.gs.players[0].hand.includes('Cute Princess'), 'Karte auf der Hand');
  assert.ok(!t.e.cardInstances.some(c => c.id === karte.id && c.zone === 'support'), 'nicht mehr auf dem Brett');
  assert.deepEqual(t.advanced.map(a => [a[0], a[1]]), [[0, 5]], 'Zugende (End Phase)');
  assert.equal(t.advanced[0][2].turnEndSource.name, CARD, 'Zugende als Karteneffekt');
  assert.equal(t.gs.hoptUsed[t.e.heroHoptKey(CARD, 0)], t.gs.turn, 'Einmal-Sperre vor dem Zugende gestempelt');
  assert.deepEqual(t.antwort.gefragt.map(g => g[1]), ['declare', 'choose']);
  assert.equal(t.antwort.gefragt[0][0], 1, 'die Zahl nennt der GEGNER'); assert.equal(t.antwort.gefragt[1][0], 0);
});

test('Stehlen: Cecilia nimmt die genannte Menge Gold, die Karte bleibt liegen, Zugende', async () => {
  const t = neu(); t.antwort.N = 4; t.antwort.wahl = 'steal';
  const karte = t.kreatur(1, 0, 0, 'Cute Princess');
  assert.equal(await S.onHeroEffect(t.ctx()), true);
  assert.equal(t.gs.players[0].gold, 14); assert.equal(t.gs.players[1].gold, 4);
  assert.equal(karte.zone, 'support'); assert.ok(!t.gs.players[0].hand.includes('Cute Princess'));
  assert.equal(t.advanced.length, 1);
});

test('Die Zahl ist auf das aktuelle Gold des Gegners geklemmt', async () => {
  const t = neu({ gold: [10, 6] }); t.antwort.N = 99; t.antwort.wahl = 'steal';
  t.kreatur(1, 0, 0, 'Cute Princess');
  await S.onHeroEffect(t.ctx());
  assert.equal(t.gs.players[1].gold, 0); assert.equal(t.gs.players[0].gold, 16);
});

test('Nennt der Gegner 0: die Karte kostet nichts (keine Frage, kein Gold-Stehlen)', async () => {
  const t = neu(); t.antwort.N = 0;
  t.kreatur(1, 0, 0, 'Cute Princess');
  assert.equal(await S.onHeroEffect(t.ctx()), true);
  assert.equal(t.gs.players[0].gold, 10); assert.equal(t.gs.players[1].gold, 8);
  assert.ok(t.gs.players[0].hand.includes('Cute Princess'));
  assert.deepEqual(t.antwort.gefragt.map(g => g[1]), ['declare']);
});

test('Zu wenig Gold zum Zahlen: nur „Steal" (keine Frage)', async () => {
  const t = neu({ gold: [2, 8] }); t.antwort.N = 5; t.antwort.wahl = 'take';
  const karte = t.kreatur(1, 0, 0, 'Cute Princess');
  await S.onHeroEffect(t.ctx());
  assert.equal(karte.zone, 'support', 'konnte nicht zahlen → keine Karte');
  assert.equal(t.gs.players[0].gold, 7, 'stattdessen gestohlen'); assert.equal(t.gs.players[1].gold, 3);
  assert.deepEqual(t.antwort.gefragt.map(g => g[1]), ['declare']);
});

test('Hand gesperrt: nur Gold stehlen', async () => {
  const t = neu(); t.antwort.N = 3;
  t.gs.players[0].handLocked = true; t.e.handZugangGesperrt = () => true;
  const karte = t.kreatur(1, 0, 0, 'Cute Princess');
  await S.onHeroEffect(t.ctx());
  assert.equal(karte.zone, 'support'); assert.equal(t.gs.players[0].gold, 13);
});

test('Abbruch bei Cecilias Wahl: nichts verbraucht (kein Gold bewegt, kein Zugende, `false` = Einmal-Sperre bleibt frei)', async () => {
  const t = neu(); t.antwort.N = 3; t.antwort.wahl = null;
  t.kreatur(1, 0, 0, 'Cute Princess');
  assert.equal(await S.onHeroEffect(t.ctx()), false);
  assert.equal(t.gs.players[0].gold, 10); assert.equal(t.gs.players[1].gold, 8);
  assert.equal(t.advanced.length, 0); assert.equal(t.gs.hoptUsed[t.e.heroHoptKey(CARD, 0)], undefined);
});

test('Server-Haken: Server hält `_heroEffectInProgress`, das Skript löscht ihn vor dem Zugende (sonst blockiert die End Phase)', async () => {
  const t = neu(); t.antwort.N = 1; t.antwort.wahl = 'steal';
  t.kreatur(1, 0, 0, 'Cute Princess');
  t.gs._heroEffectInProgress = { '0:0': true };
  await S.onHeroEffect(t.ctx());
  assert.equal(t.gs._heroEffectInProgress['0:0'], undefined);
});

test('CPU-Antworten: Zahl ≤ Gold, bei kleiner Zahl Karte, bei großer Gold', () => {
  const r1 = S.cpuResponse({}, 'generic', { type: 'optionPicker', _ceciliaPhase: 'declare', sliderMax: 9 });
  assert.ok(Number(r1.optionId) >= 1 && Number(r1.optionId) <= 9);
  assert.equal(S.cpuResponse({}, 'generic', { type: 'optionPicker', _ceciliaPhase: 'choose', _ceciliaN: 3, options: [{ id: 'take' }, { id: 'steal' }] }).optionId, 'take');
  assert.equal(S.cpuResponse({}, 'generic', { type: 'optionPicker', _ceciliaPhase: 'choose', _ceciliaN: 9, options: [{ id: 'take' }, { id: 'steal' }] }).optionId, 'steal');
});

test('Defending the Gate schützt NUR Support-Zonen: Ability in einer Ability Zone löst das Tor nicht aus, eine Kreatur schon', async () => {
  // Ability in der Ability Zone des Gegners
  const t = neu(); t.antwort.N = 2; t.antwort.wahl = 'take';
  t.gs.players[1].abilityZones[0][0] = ['Divinity'];
  const ab = t.e._trackCard('Divinity', 1, 'ability', 0, 0);
  const gate = [];
  t.e._triggerGateCheck = async (...a) => { gate.push(a); return false; };
  t.antwort.gewaehlt = ab;
  assert.equal(await S.onHeroEffect(t.ctx()), true);
  assert.equal(gate.length, 0, 'kein Tor-Fenster für eine Ability Zone');
  assert.ok(t.gs.players[0].hand.includes('Divinity'), 'die Ability kam auf die Hand');
  // Kreatur in der Support Zone: das Tor wird gefragt
  const u = neu(); u.antwort.N = 2; u.antwort.wahl = 'take';
  const k = u.kreatur(1, 0, 0, 'Cute Princess');
  const gate2 = [];
  u.e._triggerGateCheck = async (...a) => { gate2.push(a); return false; };
  u.antwort.gewaehlt = k;
  await S.onHeroEffect(u.ctx());
  assert.equal(gate2.length, 1, 'Support Zone: das Tor darf reagieren');
});

test('Ability in einer SUPPORT Zone (Xal, Xalibur): ist eine Support-Zone-Karte — das Tor darf reagieren, und die Ability wandert auf die Hand', async () => {
  const t = neu(); t.antwort.N = 2; t.antwort.wahl = 'take';
  t.gs.players[1].supportZones[0][0] = ['Divinity'];
  const ab = t.e._trackCard('Divinity', 1, 'support', 0, 0);
  assert.equal(t.e.istAbilityImSupport(ab), true, 'Testaufbau: Ability in einer Support Zone');
  const gate = [];
  t.e._triggerGateCheck = async (...a) => { gate.push(a); return false; };
  t.antwort.gewaehlt = ab;
  assert.equal(await S.onHeroEffect(t.ctx()), true);
  assert.equal(gate.length, 1, 'Support Zone → das Tor wird gefragt');
  assert.ok(t.gs.players[0].hand.includes('Divinity'));
  // Und ist das Tor aktiv, schützt es sie wirklich
  const u = neu(); u.antwort.N = 2; u.antwort.wahl = 'take';
  u.gs.players[1].supportZones[0][0] = ['Divinity'];
  const ab2 = u.e._trackCard('Divinity', 1, 'support', 0, 0);
  u.e._triggerGateCheck = async () => true; u.e._isGateShielded = () => true;
  u.antwort.gewaehlt = ab2;
  await S.onHeroEffect(u.ctx());
  assert.ok(!u.gs.players[0].hand.includes('Divinity'), 'vom Tor geschützt');
});
