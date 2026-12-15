'use strict';
// ★ Spielgestalter 16.12.2026: „You cannot interact with your opponent's hand for the rest of the turn" (Slow, Spreading Rumor, At the Source of the Light) sperrt auch Effekte, die den Gegner
// zwingen, Karten auf seine Hand zu NEHMEN (Pillar of Light, Magic Lamp) oder ihm Karten auf die Hand legen (Birthday Present, Cool Presents, Chatty Town Guard, actionTransferCardToOppHand).
// Den Gegner Karten ZIEHEN zu lassen bleibt erlaubt.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const { gegnerHandGesperrt } = require('../cards/effects/_gegnerhand-sperre');
const pillar = require('../cards/effects/pillar-of-light');
const lamp = require('../cards/effects/magic-lamp');
const birthday = require('../cards/effects/birthday-present');
const cool = require('../cards/effects/cool-presents');
const chatty = require('../cards/effects/chatty-town-guard');
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu(hand0 = ['Pillar of Light', 'Fireball', 'Heal']) {
  const leer = () => [[], [], []];
  const held = (n) => ({ name: n, hp: 600, maxHp: 600, atk: 40, baseAtk: 40, statuses: {}, buffs: {} });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's0', hand: [...hand0], heroes: [held('I0'), held('I1'), held('I2')], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()],
      surpriseZones: [[], [], []], mainDeck: ['A', 'B', 'C', 'D'], discardPile: [], deletedPile: [], gold: 0, heroesActedThisTurn: [], _actionsPlayedThisPhase: 0 },
    { username: 'Gegner', socketId: 's1', hand: ['Fireball'], heroes: [held('G0'), { name: null, hp: 0 }, { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()],
      surpriseZones: [[], [], []], mainDeck: ['Fireball', 'Heal'], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e.isPuzzle = true; e.showTriggeredEffect = async () => {}; e.effectSourceGlow = async () => {};
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  e._trackCard('I0', 0, 'hero', 0); e._trackCard('I1', 0, 'hero', 1); e._trackCard('I2', 0, 'hero', 2); e._trackCard('G0', 1, 'hero', 0);
  for (const n of hand0) e._trackCard(n, 0, 'hand', -1, -1);
  e._trackCard('Fireball', 1, 'hand', -1, -1);
  return { e, gs, ereignisse };
}
const sperren = (gs) => { gs.players[0].oppHandLocked = true; gs.players[0]._oppHandInteractionLockedTurn = gs.turn; };

test('Hilfsfunktion: beide Flaggen, nur im Sperr-Zug', () => {
  const t = neu();
  assert.equal(gegnerHandGesperrt(t.gs, 0), false);
  t.gs.players[0]._oppHandInteractionLockedTurn = 5;
  assert.equal(gegnerHandGesperrt(t.gs, 0), true);
  t.gs.turn = 6;
  assert.equal(gegnerHandGesperrt(t.gs, 0), false, 'nächster Zug: frei');
  t.gs.players[0].oppHandLocked = true;
  assert.equal(gegnerHandGesperrt(t.gs, 0), true, 'Flagge allein genügt (Slow setzt beide)');
  assert.equal(gegnerHandGesperrt(t.gs, 1), false, 'betrifft nur den Wirker');
});

test('Pillar of Light: unter der Sperre ausgegraut (und beim Auflösen abgebrochen), sonst spielbar', async () => {
  const t = neu();
  assert.equal(pillar.spellPlayCondition(t.gs, 0, t.e), true);
  sperren(t.gs);
  assert.equal(pillar.spellPlayCondition(t.gs, 0, t.e), false);
  const ctx = { _engine: t.e, cardOwner: 0, cardHeroIdx: 0 };
  await pillar.hooks.onPlay(ctx);
  assert.equal(t.gs._spellCancelled, true);
  assert.equal(t.gs.players[1].hand.length, 1);
});

test('Pillar of Light: Lichtsäule (play_source_light, schlanke Fassung) vor der Suche', async () => {
  const t = neu();
  t.e.promptGeneric = async (_pi, cfg) => (cfg.type === 'cardNamePicker' ? { cardName: 'Heal' } : { confirmed: false });
  const ctx = { _engine: t.e, cardOwner: 0, cardHeroIdx: 0 };
  await pillar.hooks.onPlay(ctx);
  const ev = t.ereignisse.find(x => x[0] === 'play_source_light');
  assert.ok(ev); assert.equal(ev[1].variant, 'pillar'); assert.equal(ev[1].owner, 0);
  assert.ok(t.gs.players[1].hand.includes('Heal'), 'der Gegner hat die Karte aus dem Deck genommen');
});

test('Magic Lamp, Birthday Present, Cool Presents: unter der Sperre nicht aktivierbar', () => {
  const t = neu(['Magic Lamp', 'Fireball', 'Heal']);
  t.gs.players[0].mainDeck = ['A', 'B', 'C', 'D'];
  assert.equal(lamp.canActivate(t.gs, 0), true);
  assert.equal(birthday.canActivate(t.gs, 0), true);
  sperren(t.gs);
  assert.equal(lamp.canActivate(t.gs, 0), false);
  assert.equal(birthday.canActivate(t.gs, 0), false);
  assert.equal(cool.canActivate(t.gs, 0, t.e), false);
});

test('Chatty Town Guard: unter der Sperre nicht aktivierbar', () => {
  const t = neu(['Fireball', 'Heal']);
  const ctx = { _engine: t.e, cardOwner: 0 };
  assert.equal(chatty.canActivateCreatureEffect(ctx), true);
  sperren(t.gs);
  assert.equal(chatty.canActivateCreatureEffect(ctx), false);
});

test('Zentral: actionTransferCardToOppHand legt unter der Sperre nichts in die Gegnerhand', async () => {
  const t = neu(['Fireball', 'Heal']);
  sperren(t.gs);
  const ok = await t.e.actionTransferCardToOppHand(0, 0, { source: 'Test' });
  assert.equal(ok, false);
  assert.equal(t.gs.players[1].hand.length, 1);
  assert.equal(t.gs.players[0].hand.length, 2);
});

test('Ziehen bleibt erlaubt: die Sperre betrifft nur das Hinzufügen/Legen, nicht den Gegner-Zug (Draw)', () => {
  assert.doesNotMatch(lies('cards/effects/_gegnerhand-sperre.js'), /drawLocked/);
});

test('Saint Nicolas: unter der Sperre kann er nicht agieren (wie ohne Potion), sonst schon', () => {
  const nicolas = require('../cards/effects/saint-nicolas');
  const t = neu(['Fireball', 'Elixir of Immortality']);
  t.gs.players[0].heroes[0].name = 'Saint Nicolas';
  t.e._trackCard('Saint Nicolas', 0, 'hero', 0);
  const db = t.e._getCardDB();
  const potion = Object.keys(db).find(n => db[n].cardType === 'Potion');
  t.gs.players[0].hand = ['Fireball', potion];
  assert.equal(nicolas.canPerformAction(t.gs, 0, 0, t.e), true, 'Potion in der Hand: Aktion möglich');
  sperren(t.gs);
  assert.equal(nicolas.canPerformAction(t.gs, 0, 0, t.e), false, 'Sperre: nicht aktivierbar');
  assert.equal(nicolas.canPlayCard(t.gs, 0, 0, db['Fireball'], t.e), false, 'Sperre: Spell nicht spielbar');
});

test('Santa Klaus: unter der Sperre nicht spielbar', () => {
  const santa = require('../cards/effects/santa-klaus');
  const t = neu(['Fireball', 'Heal', 'Fireball', 'Heal']);
  t.gs.players[0].heroes[0].name = 'Santa Klaus';
  const db = t.e._getCardDB();
  assert.equal(santa.canPlayCard(t.gs, 0, 0, db['Fireball'], t.e), true);
  sperren(t.gs);
  assert.equal(santa.canPlayCard(t.gs, 0, 0, db['Fireball'], t.e), false);
});

test('Crystal Well: unter der Sperre nicht aktivierbar', () => {
  const well = require('../cards/effects/crystal-well');
  const t = neu(['Fireball', 'Heal']);
  const ctx = { _engine: t.e, cardOwner: 0, _activator: 0 };
  assert.equal(well.canActivateAreaEffect(ctx), true);
  sperren(t.gs);
  assert.equal(well.canActivateAreaEffect(ctx), false);
});

test('Nicolas-Aura: wer die Gegnerhand nicht anruehren darf, spielt keine Traenke (nur solange die Aura aktiv ist)', () => {
  const t = neu(['Fireball']);
  assert.equal(t.e.arePotionsLockedFor(0), false);
  sperren(t.gs);
  assert.equal(t.e.arePotionsLockedFor(0), false, 'ohne Aura: Traenke bleiben erlaubt');
  t.gs.players[1].heroes[0].name = 'Saint Nicolas';
  assert.equal(t.e.arePotionsLockedFor(0), true, 'Aura des GEGNERS aktiv: Gesperrter darf keine Traenke spielen');
  assert.equal(t.e.arePotionsLockedFor(1), false, 'der Nicht-Gesperrte darf weiter');
  t.gs.players[1].heroes[0].statuses.negated = true;
  assert.equal(t.e.arePotionsLockedFor(0), false, 'negierter Nicolas: keine Aura');
  t.gs.players[1].heroes[0].statuses.negated = false;
  t.gs.players[0].heroes[0].name = 'Saint Nicolas';
  assert.equal(t.e.arePotionsLockedFor(0), true, 'eigener Nicolas gilt ebenso');
  t.gs.players[0].oppHandLocked = false; t.gs.turn = 6;
  assert.equal(t.e.arePotionsLockedFor(0), false, 'naechster Zug: frei');
});
