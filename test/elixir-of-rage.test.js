'use strict';
// Elixir of Rage (Potion, Reaction) — „Play this card immediately when a Hero takes damage during your opponent's turn. That Hero's Attack stat is permanently increased by the damage it took.
// Additionally, that Hero's HP cannot drop below 1 through that damage."
// Echte Engine: spätes Vor-Schaden-Fenster, HP-Boden 1 (amountOverride), ATK-Zuwachs = gedeckelter Schaden (afterDamage), nur im Gegnerzug, Wegräumen der Marke, Animations-Ereignis.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const script = require('../cards/effects/elixir-of-rage');

const CARD = 'Elixir of Rage';
const raw = require('../data/cards.json');
const karte = (n) => (raw.cards || raw).find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu({ hp = 100, aktiv = 1, hand = [CARD], antwort = true } = {}) {
  const leer = () => [[], [], []];
  const held = (n, h) => ({ name: n, hp: h, maxHp: 600, atk: 40, baseAtk: 40, statuses: {}, buffs: {} });
  const gs = { turn: 5, activePlayer: aktiv, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's0', hand: [...hand], heroes: [held('I0', hp), { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: [held('G0', 600), { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e.isPuzzle = true; e.showTriggeredEffect = async () => {};
  e.effectSourceGlow = async () => {};
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  e._trackCard('I0', 0, 'hero', 0); e._trackCard('G0', 1, 'hero', 0);
  for (const n of hand) e._trackCard(n, 0, 'hand', -1, -1);
  const t = { e, gs, ereignisse, fragen: 0, antwort };
  e.promptGeneric = async (_pi, o) => { t.fragen++; t.letzte = o; return t.antwort ? { confirmed: true } : { confirmed: false }; };
  return t;
}
const quelle = { name: 'Fireball', owner: 1, controller: 1, heroIdx: 0 };
const schlag = (t, betrag, typ = 'spell', opts) => t.e.actionDealDamage(quelle, t.gs.players[0].heroes[0], betrag, typ, opts);

test('Kartendaten: Potion, Reaction, neuer Text', () => {
  const c = karte(CARD);
  assert.equal(c.cardType, 'Potion');
  assert.equal(c.subtype, 'Reaction');
  assert.match(c.effect, /Play this card immediately when a Hero takes damage during your opponent's turn/);
  assert.match(c.effect, /permanently increased by the damage it took/);
  assert.match(c.effect, /cannot drop below 1/);
  assert.match(lies('data/i18n/de-cards.json'), /"Elixir of Rage": \{\s*"name": "Elixier der Wut",\s*"effect": "Spiele diese Karte sofort/);
});

test('Skript: Vor-Schaden-Reaktion im späten Fenster, kein manuelles Spielen', () => {
  assert.equal(script.isPotion, true);
  assert.equal(script.isPreDamageReaction, true);
  assert.ok(!script.preDamageEarly);
  assert.equal(script.canActivate(), false);
  assert.deepEqual(script.activeIn, ['hand']);
  assert.equal(typeof script.nachTreffer, 'function');
});

test('Tödlicher Treffer im Gegnerzug: LP bleiben bei 1, ATK +gedeckelter Schaden (10 LP, 100 Schaden → 1 LP, +9 ATK)', async () => {
  const t = neu({ hp: 10 });
  await schlag(t, 100);
  const h = t.gs.players[0].heroes[0];
  assert.equal(t.fragen, 1);
  assert.equal(h.hp, 1);
  assert.equal(h.atk, 49);
  assert.equal(h.permAtkDelta, 9);
  assert.deepEqual(t.gs.players[0].hand, []);
  assert.deepEqual(t.gs.players[0].deletedPile, [CARD]);   // Potion → Löschstapel
});

test('Nicht tödlicher Treffer: voller Schaden, ATK + Schaden', async () => {
  const t = neu({ hp: 100 });
  await schlag(t, 30);
  const h = t.gs.players[0].heroes[0];
  assert.equal(h.hp, 70);
  assert.equal(h.atk, 70);
});

test('Treffer exakt auf die LP: Held behält 1 LP, ATK + (LP − 1)', async () => {
  const t = neu({ hp: 50 });
  await schlag(t, 50);
  const h = t.gs.players[0].heroes[0];
  assert.equal(h.hp, 1);
  assert.equal(h.atk, 40 + 49);
});

test('Held auf 1 LP: Schaden wird auf 0 gedeckelt, kein ATK-Zuwachs', async () => {
  const t = neu({ hp: 1 });
  await schlag(t, 80);
  const h = t.gs.players[0].heroes[0];
  assert.equal(h.hp, 1);
  assert.equal(h.atk, 40);
  assert.equal(t.ereignisse.filter(([n]) => n === 'play_elixir_rage').length, 0);
});

test('Nur im Gegnerzug: im eigenen Zug kein Angebot, Karte bleibt auf der Hand', async () => {
  const t = neu({ hp: 100, aktiv: 0 });
  await schlag(t, 30);
  assert.equal(t.fragen, 0);
  assert.deepEqual(t.gs.players[0].hand, [CARD]);
  assert.equal(t.gs.players[0].heroes[0].hp, 70);
  assert.equal(t.gs.players[0].heroes[0].atk, 40);
});

test('Ablehnen: kein Effekt, Karte bleibt', async () => {
  const t = neu({ hp: 10, antwort: false });
  await schlag(t, 100);
  assert.equal(t.fragen, 1);
  assert.equal(t.gs.players[0].heroes[0].hp, 0);
  assert.deepEqual(t.gs.players[0].hand, [CARD]);
});

test('„a Hero": auch ein Held des Gegners bekommt das Angebot (Spielgestalter 23.12.2026); im eigenen Zug nicht', async () => {
  const t = neu({ hp: 100 });
  await t.e.actionDealDamage({ name: 'Fireball', owner: 0, controller: 0, heroIdx: 0 }, t.gs.players[1].heroes[0], 50, 'spell');
  assert.equal(t.fragen, 1);
  assert.equal(t.gs.players[1].heroes[0].atk, 90);
  const eigen = neu({ hp: 100, aktiv: 0 });
  await eigen.e.actionDealDamage({ name: 'Fireball', owner: 0, controller: 0, heroIdx: 0 }, eigen.gs.players[1].heroes[0], 50, 'spell');
  assert.equal(eigen.fragen, 0);
  assert.equal(eigen.gs.players[1].heroes[0].atk, 40);
});

test('Unaufhaltsamer Schaden, auch auf Monia Bot umgeleiteter: der Held bleibt auf 1 HP und gewinnt 9 ATK (Spielgestalter 1.1.2027)', async () => {
  const t = neu({ hp: 10 });
  t.gs._redirectedTrueDamage = { turn: 5, owner: 0, heroIdx: 0 };   // True Damage: weder verringer- noch negierbar
  await schlag(t, 100, 'other');
  const h = t.gs.players[0].heroes[0];
  assert.equal(h.hp, 1);
  assert.equal(h.atk, 49);
});

test('Animations-Ereignis mit Held und Zuwachs; zweiter Treffer ohne Elixir bleibt ohne Folgen', async () => {
  const t = neu({ hp: 100 });
  await schlag(t, 25);
  const ev = t.ereignisse.filter(([n]) => n === 'play_elixir_rage');
  assert.equal(ev.length, 1);
  assert.deepEqual(ev[0][1], { owner: 0, heroIdx: 0, gain: 25 });
  await schlag(t, 10);
  assert.equal(t.gs.players[0].heroes[0].atk, 65);
  assert.equal(t.fragen, 1);
});

test('Verdrahtung: Client-Modul, build.js, index.html, Handler, Klänge', () => {
  const js = lies('public/app-fx-112.jsx');
  assert.match(js, /ppFx112Start/);
  assert.match(js, /PP_FX112/);
  assert.match(js, /playSFX/);
  assert.match(lies('scripts/build.js'), /'app-fx-112'/);
  assert.match(lies('public/index.html'), /app-fx-112\.js/);
  const ab = lies('public/app-board.jsx');
  assert.match(ab, /socket\.on\('play_elixir_rage', onElixirRage\)/);
  assert.match(ab, /socket\.off\('play_elixir_rage', onElixirRage\)/);
  assert.match(lies('cards/effects/elixir-of-rage.js'), /RAGE_MS = 1300/);
  assert.match(js, /RAGE_MS = 1300/);
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/Elixir_of_Rage.png')));
});
