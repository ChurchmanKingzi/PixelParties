'use strict';
// Spielgestalter 30.12.2026: „Normalerweise beendet Aufstieg die Runde. … Stelle sicher, dass Decks, die ‚normale' Ascended Heroes nutzen, NICHT früh im Zug schon aufsteigen und ihren Zug so verschwenden."
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');
const Leitplanken = require('../cards/effects/_cpu-leitplanken');
const { _test: { aufstiegImZug } } = require('../cards/effects/_cpu');

const alle = Object.values(JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../data/cards.json'), 'utf8'))).filter(c => c.cardType === 'Ascended Hero');

/** Stellt `basis` mit der Aufstiegsform auf der Hand auf, erfüllt ihre Bedingung und lässt die Leitplanke IMMER „jetzt aufsteigen" rufen. Rückgabe: Versuche, aufzusteigen. */
async function versuche(basis, form, vorbereiten = () => {}) {
  const leer = () => [[], [], []];
  const seite = (u, h, namen) => ({ username: u, socketId: null, hand: [...h], heroes: namen.map(name => ({ name, hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {}, buffs: {}, ascensionReady: true, ascensionTarget: form })), abilityZones: [leer(), leer(), leer()],
    supportZones: [leer(), leer(), leer()], surpriseZones: leer(), abilityGivenThisTurn: [false, false, false], heroesActedThisTurn: [], mainDeck: ['Juice', 'Juice'], potionDeck: [], discardPile: [], deletedPile: [], gold: 8 });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, hoptUsed: {}, areaZones: [[], []], players: [seite('CPU', [form], [basis]), seite('Gegner', ['Juice'], ['Hel, the Bound Specter'])] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} }; e.sync = () => {}; e._cpuPlayerIdx = 0; e._fastMode = true; e._delay = async () => {};
  vorbereiten(gs.players[0].heroes[0]);
  let k = 0; e.performAscension = async () => { k++; return { success: false }; };
  const alt = Leitplanken.vorrang;
  Leitplanken.vorrang = () => 99;
  try { await aufstiegImZug(e, { room: { gameState: gs, engine: e } }); } finally { Leitplanken.vorrang = alt; }
  return k;
}

test('Die Flagge „beendet den Zug nicht" tragen genau die Formen, deren Kartentext es für den eigenen Aufstieg sagt', () => {
  const text = alle.filter(c => /Ascending this Hero does not end your turn/i.test(c.effect || '')).map(c => c.name).sort();
  assert.deepEqual(alle.filter(c => loadCardEffect(c.name)?.blockEndPhaseOnAscend).map(c => c.name).sort(), text);
  assert.ok(text.length >= 5 && text.length < alle.length / 2);
});

test('Normale Ascended Heroes steigen in der Main Phase nie auf, selbst wenn eine Leitplanke es verlangt', async () => {
  assert.equal(await versuche('Arthor, the King of Blackport', 'Arthor, Inheritor of the Barbarian Sword'), 0);
  for (const c of alle.filter(x => !loadCardEffect(x.name)?.blockEndPhaseOnAscend)) assert.equal(await versuche('Waflav, the Metamorphing Monstrosity', c.name, h => { h._evolutionCounters = 9; }), 0, c.name);
});

test('Gegenprobe: Stormkissed Waflav darf es', async () => {
  assert.equal(await versuche('Waflav, the Metamorphing Monstrosity', 'Stormkissed Waflav', h => { h._evolutionCounters = 1; }), 1);
});

test('Ohne Waflav im Deck verlangt keine Leitplanke einen frühen Aufstieg', () => {
  const dir = require('path').join(__dirname, '../cards/effects');
  const quellen = require('fs').readdirSync(dir).filter(f => /^_leitplanke-.*\.js$/.test(f) && require('fs').readFileSync(require('path').join(dir, f), 'utf8').includes("'aufstieg'"));
  assert.deepEqual(quellen, ['_leitplanke-waflav.js']);
});
