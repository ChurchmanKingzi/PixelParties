'use strict';
// Tutorial-Duell auf der Fähre (academy-tutorial.js + public/app-academy-tutorial.jsx): Schritte auf beiden Seiten gleich,
// die festgelegten Karten stehen wirklich in den Decks, und das Tor lässt nur den Zug des laufenden Schritts durch.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const T = require('../academy-tutorial');

const root = path.join(__dirname, '..');
const lies = (p) => fs.readFileSync(path.join(root, p), 'utf-8');

/** Deckdatei → { abschnitt: [namen…] } (Zeilen „3x Name“ oder „Name“ unter „== Abschnitt ==“). */
function deck(name) {
  const teile = {}; let ab = '';
  for (const z of lies(`public/campaign/decks/${name}.txt`).split(/\r?\n/)) {
    const kopf = z.match(/^==\s*(.+?)\s*==$/); if (kopf) { ab = kopf[1].toUpperCase(); teile[ab] = []; continue; }
    const m = z.match(/^(?:(\d+)x?\s+)?(.+?)\s*$/); if (!m || !ab) continue;
    for (let i = 0; i < Number(m[1] || 1); i++) teile[ab].push(m[2]);
  }
  return teile;
}
const abschnitt = (d, re) => d[Object.keys(d).find(k => re.test(k))] || [];
const spieler = (d) => ({
  heroes: abschnitt(d, /^HERO/).slice(0, 3).map(z => ({ name: z.split(/\s*\|\s*/)[0].trim() })),
  mainDeck: abschnitt(d, /^MAIN/).slice(), potionDeck: abschnitt(d, /^POTION/).slice(),
  hand: [], abilityZones: [[], [], []], supportZones: [[], [], []], surpriseZones: [[], [], []],
});
function partie() {
  const my = deck('academy_rowan'), foe = spieler(deck('academy_nathan'));
  T.prepareDecks('ferry_nathan', null, foe);
  return { academyDuel: true, players: [spieler(my), foe], turn: 1, activePlayer: 0, currentPhase: 2 };
}

test('Tutorial: jeder Server-Schritt hat Rowans Gedanken im Client (und umgekehrt)', () => {
  const src = lies('public/app-academy-tutorial.jsx');
  const block = src.slice(src.indexOf('const ACADEMY_TUTORIAL = {'), src.indexOf('const ACADEMY_TUTORIAL_NO'));
  assert.deepStrictEqual([...block.matchAll(/^ {2}(\w+): \{ hint:/gm)].map(m => m[1]), T.STEPS);
});

test('Tutorial: die festgelegten Karten liegen in den ausgelieferten Decks und kommen nach oben', () => {
  const gs = partie();
  assert.strictEqual(T.setup(gs, 'ferry_nathan'), true, 'Decks passen nicht mehr zum Drehbuch (MY_TOP/FOE_TOP in academy-tutorial.js)');
  assert.deepStrictEqual(gs.players[0].mainDeck.slice(0, T.MY_TOP.length), T.MY_TOP);
  assert.deepStrictEqual(gs.players[1].mainDeck.slice(0, T.FOE_TOP.length), T.FOE_TOP);
  assert.deepStrictEqual(gs.players[0].potionDeck.slice(0, 2), ['Magnetic Potion', 'Elixir of Mana']);
  assert.ok(gs.players[0].mainDeck.includes('Gathering Storm'));
});

test('Tutorial: nur die bekannte Kennung zählt, und nur in Academy-Duellen', () => {
  assert.strictEqual(T.fromClient('ferry_nathan'), 'ferry_nathan');
  for (const x of ['x', '', null, undefined, 1, {}, ['ferry_nathan']]) assert.strictEqual(T.fromClient(x), null);
  const gs = partie(); gs.academyDuel = false;
  assert.strictEqual(T.setup(gs, 'ferry_nathan'), false);
  assert.strictEqual(T.gate({ gameState: gs }, 'advance_phase', {}), null);
});

test('Tutorial: falsche Züge werden abgewiesen, der richtige geht durch, Aufgeben bleibt frei', () => {
  const gs = partie(); T.setup(gs, 'ferry_nathan'); const room = { gameState: gs };
  assert.strictEqual(T.gate(room, 'advance_phase', { targetPhase: 3 }), 'attach1');
  assert.strictEqual(T.gate(room, 'play_ability', { cardName: 'Destruction Magic', heroIdx: 0 }), 'attach1');
  assert.strictEqual(T.gate(room, 'play_ability', { cardName: 'Destruction Magic', heroIdx: 1 }), null);
  assert.strictEqual(T.gate(room, 'surrender', {}), null);
  gs.players[0].abilityZones[1] = [['Destruction Magic', 'Destruction Magic'], [], []];
  assert.strictEqual(T.view(room).step, 'alchemy1');
  gs.academyTutorial.i = T.STEPS.length - 1;
  assert.strictEqual(T.gate(room, 'advance_phase', { targetPhase: 5 }), null);
});

test('Tutorial: die Kampagne startet genau dieses Duell', () => {
  assert.match(lies('academy/src/story/10-10-ferry-deck.js'), /tutorial: "ferry_nathan"/);
});
