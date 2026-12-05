'use strict';
// Kent, the Indebted Apprentice — Ruling des Spielgestalters 2.12.2026 (ersetzt die „Korrektur 16.8."):
// „If you spend Gold on a card or effect while you have 0 or more Gold, you may spend up to 20 Gold more than you own."
// Der Kredit gilt nur, wenn das Gold zu Beginn der Zahlung >= 0 ist; im Minus ist nichts mit Kosten > 0 mehr bezahlbar
// (Kosten 0 schon, „Debt-O-Tron Damage Fees" finanziert sich selbst). Eine Zahlung in zwei Buchungen (Aufpreis vor dem
// Grundpreis, Grundpreis nach der Auflösung) rechnet gegen den Kontostand vor der ersten Buchung (Zahlungsanker).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');

const KENT = 'Kent, the Indebted Apprentice';

function neu(gold, { kent = true } = {}) {
  const held = (name) => ({ name, hp: 400, maxHp: 400, atk: 40, statuses: {} });
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: 's0', gold, hand: [], heroes: [held(kent ? KENT : 'Visionary Genius Heinz'), held('Legendary Explorer Dajan')],
      supportZones: [[[], [], []], [[], [], []]], abilityZones: [[[], [], []], [[], [], []]], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: 's1', gold: 0, hand: [], heroes: [held('Visionary Genius Heinz')],
      supportZones: [[[], [], []]], abilityZones: [[[], [], []]], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {};
  return { e, ps: gs.players[0] };
}

test('Kent: Kredit 20 ab Gold >= 0 (5 Gold → bis 25 zahlbar, landet bei −20)', async () => {
  const { e, ps } = neu(5);
  assert.equal(e.goldOverdraftLimit(0), 20);
  assert.equal(e.canAffordGold(0, 25, 'Pocket Catapult'), true);
  assert.equal(e.canAffordGold(0, 26, 'Pocket Catapult'), false);
  assert.equal(e.goldBudget(0, 'Pocket Catapult'), 25);
  assert.equal(await e._payCardCost(0, 25, { cardName: 'Pocket Catapult' }), 25);
  assert.equal(ps.gold, -20);
});

test('Kent: im Minus kein Kredit — Kosten > 0 unbezahlbar, Kosten 0 bleiben, Buchung klemmt', async () => {
  const { e, ps } = neu(-4);
  assert.equal(e.goldOverdraftLimit(0), 0, 'der Server schickt im Minus goldOverdraft 0');
  assert.equal(e.canAffordGold(0, 4, 'Pocket Catapult'), false);
  assert.equal(e.canAffordGold(0, 1, 'Pocket Catapult'), false);
  assert.equal(e.canAffordGold(0, 0, 'Debt-O-Tron Model Scrap Plow'), true);
  assert.equal(e.goldBudget(0, 'Pocket Catapult'), 0);
  assert.equal(await e.actionSpendGold(0, 4), false);
  assert.equal(await e._payCardCost(0, 4, { cardName: 'Pocket Catapult' }), 0);
  assert.equal(ps.gold, -4);
});

test('Debt-O-Tron Damage Fees zahlt sich auch im Minus selbst (eigener Kartentext)', async () => {
  const { e, ps } = neu(-4);
  assert.equal(e.canAffordGold(0, 10, 'Debt-O-Tron Damage Fees'), true);
  assert.equal(await e._payCardCost(0, 10, { cardName: 'Debt-O-Tron Damage Fees' }), 10);
  assert.equal(ps.gold, -14);
});

test('Ohne Kent bleibt alles beim Alten (kein Minus)', async () => {
  const { e, ps } = neu(3, { kent: false });
  assert.equal(e.canAffordGold(0, 4, 'Pocket Catapult'), false);
  assert.equal(await e._payCardCost(0, 4, { cardName: 'Pocket Catapult' }), 3);
  assert.equal(ps.gold, 0);
});

test('Zahlungsanker: Aufpreis vor dem Grundpreis ist EINE Zahlung (Cool Cheese: 4 + 4 bei 0 Gold → −8)', async () => {
  const { e, ps } = neu(0);
  assert.equal(await e._payCardCost(0, 4, { cardName: 'Cool Cheese', teilzahlung: true }), 4);
  assert.equal(ps.gold, -4);
  assert.equal(e.canAffordGold(0, 4, 'Pocket Catapult'), false, 'fremde Karte: im Minus kein Kredit');
  assert.equal(e.canAffordGold(0, 4, 'Cool Cheese'), true, 'Rest derselben Zahlung: Bezug 0');
  assert.equal(await e._payCardCost(0, 4, { cardName: 'Cool Cheese' }), 4);
  assert.equal(ps.gold, -8);
  // Der Grundpreis hat den Anker geschlossen: eine neue Cool-Cheese-Zahlung beginnt im Minus.
  assert.equal(e.canAffordGold(0, 4, 'Cool Cheese'), false);
});

test('Zahlungsanker: Gesamtzahlung bleibt bei −20 gedeckelt; Zwischenzahlung einer anderen Karte rechnet für sich', async () => {
  const { e, ps } = neu(0);
  e.goldAnkerOeffnen(0, 'MOE Bomb');                       // Server: Normal-Artefakt, Grundpreis nach der Auflösung
  assert.equal(await e._payCardCost(0, 4, { cardName: 'Deepsea Idol' }), 4);   // Reaktion mitten in der Auflösung, Gold 0 → −4
  assert.equal(ps.gold, -4);
  assert.equal(await e._payCardCost(0, 20, { cardName: 'MOE Bomb' }), 16);     // Bezug 0, Boden −20
  assert.equal(ps.gold, -20);
  e.goldAnkerSchliessen(0, 'MOE Bomb');
});

test('Cute Camera (Kette): +3 nach dem Preis rechnen gegen den Kontostand vor dem Preis', async () => {
  const { e, ps } = neu(2);
  assert.equal(await e._payCardCost(0, 4, { cardName: 'Cute Camera' }), 4);
  assert.equal(ps.gold, -2);
  const bezugsGold = e.goldBezugLetzterZahlung(0, 'Cute Camera');
  assert.equal(bezugsGold, 2);
  assert.equal(e.canAffordGold(0, 3, 'Cute Camera', { bezugsGold }), true);
  assert.equal(await e._payCardCost(0, 3, { cardName: 'Cute Camera', bezugsGold }), 3);
  assert.equal(ps.gold, -5);
  assert.equal(e.canAffordGold(0, 3, 'Cute Camera'), false, 'ohne Bezug: im Minus kein Kredit');
});
