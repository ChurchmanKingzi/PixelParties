'use strict';
// The Master's Spy: „At the start of each turn, both players choose a random card from their opponent's hand. Trade those cards. This effect only activates if both players have at least 1 card in their hand."
// Gewählt wird blind (sichtbare Karten gezielt); beide Karten wechseln die Hand; Ursprungsbesitz bleibt.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/the-master-s-spy');

const CARD = "The Master's Spy";

function neu(handA, handB) {
  const leer = () => [[], [], []];
  const hs = (pre) => [0, 1, 2].map(i => (i < 2 ? { name: `${pre}${i}`, hp: 400, maxHp: 400, atk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 1, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [...handA], heroes: hs('I'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'Gegner', socketId: 's2', hand: [...handB], heroes: hs('G'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [], prompts = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e.wahl = {};                                                  // wahl[spielerIdx] = Index in der GEGNERhand
  e.promptGeneric = async (pi, d) => { prompts.push([pi, d.type, d.title, d]); if (d.type === 'blindHandPick') return { selectedIndices: [e.wahl[pi] ?? 0] }; return true; };
  for (const [p, h] of [[0, handA], [1, handB]]) h.forEach(n => e._trackCard(n, p, 'hand'));
  const spy = (pi) => { gs.players[pi].supportZones[0][0] = [CARD]; return e._trackCard(CARD, pi, 'support', 0, 0); };
  return { e, gs, events, prompts, spy };
}

test('Kartentext, Art und Skript', () => {
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.level, 0); assert.equal(k.hp, 80);
  assert.equal(k.effect, "At the start of each turn, both players choose a random card from their opponent's hand. Trade those cards. This effect only activates if both players have at least 1 card in their hand.");
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'The_Masters_Spy');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'The_Masters_Spy.png')));
  assert.equal(typeof S.hooks.onTurnStart, 'function');
});

test('Tausch: beide wählen blind (Kontrolleur zuerst) und die gewählten Karten wechseln die Hand', async () => {
  const t = neu(['Fireball', 'Heal', 'Quick Attack'], ['Spearman', 'Cure']);
  t.spy(0);
  t.e.wahl = { 0: 1, 1: 2 };                                    // Ich nehme Gegnerkarte 1 (Cure), der Gegner meine Karte 2 (Quick Attack)
  await t.e.runHooks('onTurnStart', {});
  const picks = t.prompts.filter(p => p[1] === 'blindHandPick');
  assert.deepEqual(picks.map(p => p[0]), [0, 1], 'beide wählen, der Kontrolleur zuerst');
  assert.equal(picks[0][2], CARD);
  assert.deepEqual([...t.gs.players[0].hand].sort(), ['Cure', 'Fireball', 'Heal']);
  assert.deepEqual([...t.gs.players[1].hand].sort(), ['Quick Attack', 'Spearman']);
  assert.ok(t.events.some(([n]) => n === 'play_spy_trade'), 'dunkle Partikel');
  assert.equal(t.events.filter(([n]) => n === 'play_spy_flight').length, 1, 'ein Flugereignis mit beiden Richtungen');
  assert.equal(t.events.find(([n]) => n === 'play_spy_flight')[1].flights.length, 2);
});

test('Wirkt auch zu Beginn des Zuges des Gegners; nur mit mindestens 1 Karte in BEIDEN Händen', async () => {
  const t = neu(['Fireball'], ['Spearman']);
  t.spy(0); t.gs.activePlayer = 1;
  await t.e.runHooks('onTurnStart', {});
  assert.deepEqual(t.gs.players[0].hand, ['Spearman']); assert.deepEqual(t.gs.players[1].hand, ['Fireball']);

  const leer = neu([], ['Spearman']);
  leer.spy(0);
  await leer.e.runHooks('onTurnStart', {});
  assert.deepEqual(leer.gs.players[1].hand, ['Spearman'], 'eigene Hand leer: kein Tausch');
  assert.equal(leer.prompts.length, 0, 'keine Wahl, keine Anzeige');
  const leer2 = neu(['Fireball'], []);
  leer2.spy(0);
  await leer2.e.runHooks('onTurnStart', {});
  assert.deepEqual(leer2.gs.players[0].hand, ['Fireball']);
});

test('Sichtbare Karten werden der CPU angeboten und gezielt gewählt; ohne Sicht bleibt es bei der Zufallswahl', () => {
  const t = neu(['Fireball'], ['Spearman', 'Fireball', 'Heal']);
  t.gs.players[1]._revealedHandIndices = { 1: true, 2: true };
  const gewaehlt = S.cpuResponse(t.e, 'generic', { type: 'blindHandPick', title: CARD, sichtbar: [{ index: 1, name: 'Fireball' }, { index: 2, name: 'Heal' }] });
  assert.equal(gewaehlt.selectedIndices.length, 1);
  assert.ok([1, 2].includes(gewaehlt.selectedIndices[0]));
  assert.equal(S.cpuResponse(t.e, 'generic', { type: 'blindHandPick', title: CARD, sichtbar: [] }), undefined, 'ohne sichtbare Karte: Standard (zufällig)');
  assert.equal(S.cpuResponse(t.e, 'generic', { type: 'blindHandPick', title: 'Anderes' }), undefined);
});

test('Sichtbare Handkarten stehen im Prompt (`sichtbar`) und sind wählbar', async () => {
  const t = neu(['Fireball'], ['Spearman', 'Heal']);
  t.spy(0);
  t.gs.players[1]._revealedHandIndices = { 1: true };           // Heal liegt offen
  t.e.wahl = { 0: 1, 1: 0 };
  await t.e.runHooks('onTurnStart', {});
  const erster = t.prompts.find(p => p[1] === 'blindHandPick' && p[0] === 0)[3];
  assert.deepEqual(erster.sichtbar, [{ index: 1, name: 'Heal' }]);
  assert.deepEqual(t.gs.players[0].hand, ['Heal'], 'die gezielt gewählte sichtbare Karte kommt zum Kontrolleur');
});

test('Sperren: Hand-Aussperrung (Slow …), Erste-Runden-Schutz oder Hand-Sperre → ganzer Tausch entfällt; negierte Kreatur ruht', async () => {
  const mk = (f) => { const t = neu(['Fireball'], ['Spearman']); t.spy(0); f(t); return t; };
  for (const [name, f] of [
    ['Slow', (t) => { t.gs.players[1]._oppHandInteractionLockedTurn = t.gs.turn; }],
    ['Erste-Runden-Schutz', (t) => { t.gs.firstTurnProtectedPlayer = 1; }],
    ['Hand-Sperre', (t) => { t.gs.players[0].handLocked = true; t.e.handZugangGesperrt = (p) => p === 0; }],
  ]) {
    const t = mk(f);
    await t.e.runHooks('onTurnStart', {});
    assert.deepEqual(t.gs.players[0].hand, ['Fireball'], name);
    assert.deepEqual(t.gs.players[1].hand, ['Spearman'], name);
  }
  const t = neu(['Fireball'], ['Spearman']); const spy = t.spy(0); spy.counters.negated = true;
  await t.e.runHooks('onTurnStart', {});
  assert.deepEqual(t.gs.players[0].hand, ['Fireball']);
});

test('Ursprungsbesitzer bleibt erhalten (wie beim Klauen) und es feuert kein „card taken"-Hook', async () => {
  const t = neu(['Fireball'], ['Spearman']);
  t.spy(0);
  let hooks = 0;
  const orig = t.e.runHooks.bind(t.e);
  t.e.runHooks = async (n, c) => { if (n === 'onCardTakenFromOpponent') hooks++; return orig(n, c); };
  await orig('onTurnStart', {});
  const speer = t.e.cardInstances.find(c => c.name === 'Spearman' && c.zone === 'hand');
  const feuer = t.e.cardInstances.find(c => c.name === 'Fireball' && c.zone === 'hand');
  assert.equal(speer.owner, 0); assert.equal(speer.originalOwner, 1);
  assert.equal(feuer.owner, 1); assert.equal(feuer.originalOwner, 0);
  assert.equal(hooks, 0);
});

test('Ablauf des Tauschs: 0,1 s nach der zweiten Wahl, beide Karten für beide markiert, dann verlassen beide SOFORT ihre Hand (die anderen rücken nach) und landen am Ende der Zielhand', async () => {
  const t = neu(['Fireball', 'Heal', 'Quick Attack'], ['Spearman', 'Cure', 'Teleport']);
  t.spy(0);
  t.e.wahl = { 0: 1, 1: 0 };                                    // ich: Gegnerkarte 1 (Cure); der Gegner: meine Karte 0 (Fireball)
  const log = [];
  t.e._delay = async (ms) => { log.push(['delay', ms, t.events.length, [...t.gs.players[0].hand], [...t.gs.players[1].hand]]); };
  const send = t.e._broadcastEvent;
  t.e._broadcastEvent = (n, d) => { log.push(['event', n]); send(n, d); };
  await t.e.runHooks('onTurnStart', {});
  const namen = log.map(l => (l[0] === 'event' ? l[1] : `delay${l[1]}`));
  const iPartikel = namen.indexOf('play_spy_trade');
  assert.deepEqual(namen.slice(iPartikel, iPartikel + 5), ['play_spy_trade', 'delay100', 'play_spy_highlight', 'delay450', 'play_spy_flight'], '0,1 s Pause, dann Markierung beider Karten, dann Flug');
  const hl = t.events.find(([n]) => n === 'play_spy_highlight')[1];
  assert.deepEqual(hl.picks, [{ player: 1, idx: 1 }, { player: 0, idx: 0 }], 'beide gewählten Karten (je eine aus jeder Hand) sind markiert');
  const flug = t.events.find(([n]) => n === 'play_spy_flight')[1];
  assert.deepEqual(flug.flights.map(f => [f.from, f.fromIdx, f.to, f.toIdx, f.toTotal, f.name]), [[1, 1, 0, 2, 3, 'Cure'], [0, 0, 1, 2, 3, 'Fireball']], 'alter Platz → neuer Platz am Ende der Zielhand');
  // Während des Flugs sind die Karten schon aus ihren Händen (die anderen rücken nach), erst nach der Flugzeit liegen sie am Ziel.
  const waehrendFlug = log.find(l => l[0] === 'delay' && l[1] === 840);
  assert.deepEqual(waehrendFlug[3], ['Heal', 'Quick Attack'], 'meine Hand: Fireball ist weg, Heal und Quick Attack rücken nach');
  assert.deepEqual(waehrendFlug[4], ['Spearman', 'Teleport'], 'Gegnerhand: Cure ist weg, Teleport rückt nach');
  assert.deepEqual(t.gs.players[0].hand, ['Heal', 'Quick Attack', 'Cure']);
  assert.deepEqual(t.gs.players[1].hand, ['Spearman', 'Teleport', 'Fireball']);
});
