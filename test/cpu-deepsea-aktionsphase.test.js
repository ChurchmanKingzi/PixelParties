'use strict';
// Spielgestalter 14.12.2026: die CPU mit Deepsea Terror beschwor in der Action Phase nichts, obwohl Deepseas auf der Hand und Plätze frei waren.
// Ursache: die Action Phase prüfte Creatures OHNE Zielplatz; die Engine hält eine Deepsea-Beschwörung dann für „inhärent" (Bounce-Place), sobald
// irgendein tauschbarer Deepsea auf dem Brett liegt — und inhärente Karten überspringt die Action Phase.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const { _test } = require('../cards/effects/_cpu');

function neu() {
  const leer = () => [[], [], []];
  const hs = () => ['Teppes, the Deepsea Vampire', 'Siphem, the Deepsea Demon', 'Barker, the Monster Tamer']
    .map(name => ({ name, hp: 300, maxHp: 300, atk: 0, baseAtk: 0, statuses: {}, buffs: {} }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], players: [
    { username: 'CPU', socketId: null, hand: ['Deepsea Witch'], heroes: hs(), abilityZones: [[['Summoning Magic', 'Summoning Magic'], [], []], [['Summoning Magic', 'Summoning Magic'], [], []], leer()],
      supportZones: [[['Deepsea Pirate'], [], []], leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Coffee'], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs(), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {};
  for (const hi of [0, 1]) { e._trackCard('Summoning Magic', 0, 'ability', hi, 0); e._trackCard('Summoning Magic', 0, 'ability', hi, 0); }
  const pirat = e._trackCard('Deepsea Pirate', 0, 'support', 0, 0);
  pirat.turnPlayed = 2;   // tauschbar (nicht in diesem Zug beschworen)
  return e;
}

test('Deepsea auf einen freien Platz ist in der Action Phase eine normale Beschwörung', () => {
  const e = neu();
  const platz = _test.aktionsPhasePruefPlatz(e, 0, 1, 'Deepsea Witch');
  assert.equal(platz, 0, 'erster freier Platz des Helden');
  const v = e.validateActionPlay(0, 'Deepsea Witch', 0, 1, ['Creature'], { zoneSlot: platz });
  assert.ok(v && v.isActionPhase);
  assert.equal(v.isInherentAction, false, 'kein Bounce-Place → kostet die Action, wird also nicht übersprungen');
  // Gegenprobe: ohne Platz meldet die Engine „inhärent" (der alte Fehler).
  assert.equal(e.validateActionPlay(0, 'Deepsea Witch', 0, 1, ['Creature']).isInherentAction, true);
});

test('Held ohne freien Platz: kein Prüfplatz', () => {
  const e = neu();
  e.gs.players[0].supportZones[1] = [['Coffee'], ['Coffee'], ['Coffee']];
  assert.equal(_test.aktionsPhasePruefPlatz(e, 0, 1, 'Deepsea Witch'), undefined);
});
