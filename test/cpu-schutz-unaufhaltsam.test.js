'use strict';
// Spielgestalter 11.12.2026: Karten, die Schaden verhindern (Strong Shield …), setzt die CPU nie gegen Schaden ein, der nicht verhindert
// werden kann (Rockfall …). Die Engine bietet sie weiter an (nutzlose Aktivierungen sind für Menschen erlaubt), markiert sie aber `_nutzlos`.
// Spielgestalter 25.12.2026 (Nr. 92): Karten, die ALLE Effekte auf dem Ziel negieren (Accidental Dodge, Homerun! …), halten auch diesen Schaden auf und sind darum nicht nutzlos.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');

const DODGE = 'Accidental Dodge';

/** Spieler 0: ein Held mit Luck 2 und Fighting (kann Accidental Dodge wirken), Dodge auf der Hand. Spieler 1 = Gegner. */
function neu() {
  const leer = () => [[], [], []];
  const hs = () => [0, 1, 2].map(i => ({ name: i === 0 ? 'Held' : null, hp: i === 0 ? 400 : 0, maxHp: 400, atk: 0, baseAtk: 0, statuses: {}, buffs: {} }));
  const gs = { turn: 3, activePlayer: 1, currentPhase: 3, log: [], players: [
    { username: 'Ich', socketId: null, hand: [DODGE], heroes: hs(), abilityZones: [[['Luck', 'Luck'], ['Fighting'], []], leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs(), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e._trackCard('Luck', 0, 'ability', 0, 0); e._trackCard('Luck', 0, 'ability', 0, 0); e._trackCard('Fighting', 0, 'ability', 0, 1);
  const fragen = [];
  e.promptGeneric = async (pi, cfg) => { fragen.push({ pi, cfg }); return null; };   // ablehnen: wir prüfen nur die Frage
  return { e, gs, fragen };
}
const ziel = [{ type: 'hero', owner: 0, heroIdx: 0, cardName: 'Held' }];

test('Accidental Dodge gegen Rockfall: negiert die ganze Karte, also auch für die CPU wählbar', async () => {
  const t = neu();
  await t.e._checkPostTargetHandReactions(ziel, { name: 'Rockfall', owner: 1, heroIdx: 0 }, { damageType: 'destruction_spell' });
  const f = t.fragen.find(q => q.cfg.title === DODGE);
  assert.ok(f, 'die Engine bietet Dodge an');
  assert.ok(!f.cfg._nutzlos);
  assert.doesNotMatch(f.cfg.message, /cannot be reduced or negated/);
});

test('Accidental Dodge gegen einen normalen Zauber: wählbar', async () => {
  const t = neu();
  await t.e._checkPostTargetHandReactions(ziel, { name: 'Fireball', owner: 1, heroIdx: 0 }, { damageType: 'destruction_spell' });
  const f = t.fragen.find(q => q.cfg.title === DODGE);
  assert.ok(f);
  assert.ok(!f.cfg._nutzlos);
});

test('Welche Reaktionen verhindern nur Schaden (gegen unverhinderbaren Schaden nutzlos)?', () => {
  const e = neu().e;
  const nur = (n) => e._reaktionVerhindertNurWirkung(loadCardEffect(n), n);
  for (const n of ['Strong Shield', 'Bamboo Shield', 'Spectral Armor']) assert.equal(nur(n), true, n);
  // Karten, die alle Effekte auf dem Ziel negieren (Nr. 92), ganz negierende Karten (der Zauber selbst wird negiert), Umleiter und Karten mit anderem Nutzen bleiben wählbar.
  for (const n of [DODGE, 'Test Flight', 'Barrier of Faith', 'Divine Gift of Rain', 'Reverse Prism', 'Future Tech Escape Device', 'Sculpture Guards', 'Anti Magic Shield', 'Invisibility Cloak', 'Dream World Switcheroo', 'Deepsea Encounter', 'Unreasonable Anger']) assert.equal(nur(n), false, n);
});

test('Unverhinderbarer Schaden: Rockfall, Acid Vial, Pressure Projectile, Piercer of Heavens, Glasowt tragen das Flag', () => {
  for (const n of ['Rockfall', 'Acid Vial', 'Pressure Projectile', 'Piercer of Heavens', 'Glasowt']) assert.equal(loadCardEffect(n)?.damageCannotBeReducedOrNegated, true, n);
});
