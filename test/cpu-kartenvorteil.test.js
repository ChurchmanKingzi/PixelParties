'use strict';
// Handwert von Karten mit Kartenvorteil (Elixir of Quickness: „Draw 3 cards.") — nicht unter dem Tutor-Deckel für reine Zieh-Karten.
// Spielgestalter 8.12.2026: die CPU warf Quickness als Kosten ab, statt drei Karten zu ziehen.
const test = require('node:test');
const assert = require('node:assert/strict');
const { getCardDB } = require('../cards/effects/_card-db');
const { _test: cpu } = require('../cards/effects/_cpu');

function attrappe({ deck = 30, hand = ['Elixir of Quickness', 'Fighting', 'Frolake'], potionLocked = false, handLocked = false } = {}) {
  const players = [
    { username: 'CPU', heroes: [{ name: 'Cute Annoyance Mini', hp: 300, maxHp: 300, statuses: {} }], hand: [...hand], mainDeck: Array(deck).fill('Frolake'),
      potionDeck: [], discardPile: [], deletedPile: [], supportZones: [[[], [], []]], gold: 0, potionLocked, handLocked },
    { username: 'Gegner', heroes: [{ name: 'Gegner A', hp: 300, maxHp: 300, statuses: {} }], hand: [], mainDeck: ['Leadership'], potionDeck: [], discardPile: [], deletedPile: [], supportZones: [[[], [], []]], gold: 0 },
  ];
  return {
    gs: { turn: 3, activePlayer: 0, currentPhase: 2, players, hoptUsed: {} },
    cardInstances: [],
    opponentOf(pi) { return pi === 0 ? 1 : 0; },   // n-player-ok: Attrappe mit genau zwei Spielern
    _getCardDB: () => getCardDB(),
    arePotionsLockedFor(pi) { return !!players[pi].potionLocked; },
  };
}

test('Elixir of Quickness: Kartenvorteil statt Tutor-Deckel', () => {
  assert.equal(cpu.kartenvorteilHandwert(attrappe(), 0, 'Elixir of Quickness'), 65, '25 + 2 Netto-Karten × 20');
  assert.equal(cpu.kartenvorteilHandwert(attrappe({ deck: 2 }), 0, 'Elixir of Quickness'), 45, 'nur noch 2 Karten im Deck');
  assert.equal(cpu.kartenvorteilHandwert(attrappe({ handLocked: true }), 0, 'Elixir of Quickness'), 10, 'Hand-Sperre: wertlos');
  assert.ok(cpu.kartenvorteilHandwert(attrappe({ potionLocked: true }), 0, 'Elixir of Quickness') > 25, 'Trank-Sperre nur für diesen Zug');
  assert.equal(cpu.kartenvorteilHandwert(attrappe(), 0, 'Magnetic Potion'), null, 'Suchkarten behalten den Tutor-Deckel');
});

test('Elixir of Quickness ist mehr wert als eine gewöhnliche spielbare Karte (wird nicht zuerst abgeworfen)', () => {
  const e = attrappe();
  const quickness = cpu.estimateHandCardValueFor(e, 0, 'Elixir of Quickness');
  const magnet = cpu.estimateHandCardValueFor(e, 0, 'Magnetic Potion');
  assert.ok(quickness >= 60, `Quickness ${quickness}`);
  assert.ok(magnet <= 12, `Magnetic Potion ${magnet}`);
});
