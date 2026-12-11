'use strict';
// Karten tauschen (Slippery Snobbit: „discard any number of cards and draw the same number"): die CPU wirft nur nutzlose Karten ab und solche,
// für die mindestens 80 % des Restdecks Upgrades wären (Spielgestalter 11.12.2026: vorher warf sie fast die ganze Hand ab).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const { _test: cpu } = require('../cards/effects/_cpu');

/** Spieler 0: ein Held mit Destruction Magic 1 (Fire Bolts wirkbar, Fireball Stufe 2 nicht). */
function neu({ hand, deck }) {
  const leer = () => [[], [], []];
  const hs = () => [0, 1, 2].map(i => ({ name: i === 0 ? 'Held' : null, hp: i === 0 ? 400 : 0, maxHp: 400, atk: 0, baseAtk: 0, statuses: {}, buffs: {} }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], players: [
    { username: 'CPU', socketId: null, hand: [...hand], heroes: hs(), abilityZones: [[['Destruction Magic'], [], []], leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [...deck], potionDeck: [], discardPile: [], deletedPile: [], gold: 10, abilityGivenThisTurn: [false, false, false] },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs(), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Fire Bolts'], potionDeck: [], discardPile: [], deletedPile: [], gold: 0, abilityGivenThisTurn: [false, false, false] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e._cpuPlayerIdx = 0;
  e._trackCard('Destruction Magic', 0, 'ability', 0, 0);
  return e;
}
const prompt = (bisher = 0, bonusNamen = []) => ({ type: 'forceDiscardCancellable', title: 'Slippery Snobbit', cancellable: true, kartenTausch: { bisher, bonusNamen } });
const wahl = (e, pd = prompt()) => cpu.kartenTauschWahl(e, 0, pd, e.gs.players[0].hand.map((_, i) => i));

test('Nutzlos: kein Held kann die Karte wirken → abwerfen; brauchbare Karten bleiben', () => {
  const e = neu({ hand: ['Fire Bolts', 'Fireball'], deck: Array(10).fill('Fire Bolts') });
  assert.equal(cpu.tauschKarteNutzlos(e, 0, 'Fireball', 20), 'kein Held kann sie wirken');
  assert.equal(cpu.tauschKarteNutzlos(e, 0, 'Fire Bolts', 20), null);
  assert.equal(wahl(e)?.cardName, 'Fireball');
  e.gs.players[0].hand = ['Fire Bolts'];
  assert.equal(wahl(e), null, 'danach: Fertig');
});

test('Mit passender Schul-Ability auf der Hand ist der Zauber nicht nutzlos', () => {
  const e = neu({ hand: ['Fireball', 'Destruction Magic'], deck: Array(10).fill('Fire Bolts') });
  assert.equal(cpu.tauschKarteNutzlos(e, 0, 'Fireball', 20), null);
});

test('Upgrade-Regel: nur abwerfen, wenn mindestens 80 % des Decks besser sind', () => {
  const e = neu({ hand: ['Magnetic Potion'], deck: Array(10).fill('Fire Bolts') });
  const mag = cpu.estimateHandCardValueFor(e, 0, 'Magnetic Potion');
  const bolts = cpu.estimateHandCardValueFor(e, 0, 'Fire Bolts');
  assert.ok(bolts > mag, `Fire Bolts ${bolts} > Magnetic Potion ${mag}`);
  assert.equal(wahl(e)?.cardName, 'Magnetic Potion');
  // Nur 70 % des Decks besser → behalten
  e.gs.players[0].mainDeck = [...Array(7).fill('Fire Bolts'), ...Array(3).fill('Magnetic Potion')];
  assert.equal(wahl(e), null);
});

test('Kein Nachziehen möglich → nichts abwerfen', () => {
  const e = neu({ hand: ['Fireball'], deck: ['Fire Bolts'] });
  assert.equal(wahl(e, prompt(1)), null, 'Deck schon aufgebraucht');
  e.gs.players[0].handLocked = true;
  assert.equal(wahl(e, prompt(0)), null, 'Hand-Sperre');
});

test('Die Karte für die Zusatzkarte wird gegen den halben Wert verglichen', () => {
  const e = neu({ hand: ['Fire Bolts'], deck: [...Array(9).fill('Fire Bolts'), 'Magnetic Potion'] });
  assert.equal(wahl(e), null, 'ohne Zusatzkarte: Fire Bolts bleibt');
  // Mit Zusatzkarte (Vergleich gegen den halben Wert) zählen alle Fire Bolts im Deck als Upgrade.
  assert.equal(wahl(e, prompt(0, ['Fire Bolts']))?.cardName, 'Fire Bolts');
});
