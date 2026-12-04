'use strict';
// Rescue Mission: dauerhafte Kontrolle über ein Ziel zurück, das der Gegner kontrolliert und das ursprünglich mir gehörte (Held oder Kreatur) — echte Engine.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/rescue-mission');

const CARD = 'Rescue Mission';

function neu({ gestohlenerHeld = false, gestohleneKreatur = false, eigeneKreatur = false } = {}) {
  const leer = () => [[], [], []];
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: 's0', hand: [CARD], heroes: [{ name: 'Held', hp: 400, maxHp: 400, atk: 60, statuses: {} }, { name: 'Zweiter', hp: 300, maxHp: 300, statuses: {} }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: 's1', hand: [], heroes: [{ name: 'Gegner', hp: 300, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  let kreatur = null;
  if (gestohleneKreatur) {   // von mir beschworen, vom Gegner gestohlen: steht auf SEINER Seite, gehört ursprünglich mir
    gs.players[1].supportZones[0][0] = ['Cavalry'];
    kreatur = e._trackCard('Cavalry', 1, 'support', 0, 0);
    kreatur.originalOwner = 0; kreatur.controller = 1;
  }
  if (eigeneKreatur) {       // eine Kreatur des Gegners, die er selbst beschworen hat → kein Ziel
    gs.players[1].supportZones[0][1] = ['Cavalry'];
    e._trackCard('Cavalry', 1, 'support', 0, 1);
  }
  if (gestohlenerHeld) { gs.players[0].heroes[1].permaControlBy = 1; gs.players[0].heroes[1].permaControlFrom = 0; gs.players[0].heroes[1].charmedBy = 1; }
  return { e, gs, kreatur };
}
const ctxFuer = (e, gs, wahl) => ({ _engine: e, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0, attachedHero: gs.players[0].heroes[0],
  promptDamageTarget: async (cfg) => { ctxFuer.letzte = cfg; return typeof wahl === 'function' ? wahl(cfg) : wahl; } });

test('Skript-Vertrag: Reaction ohne Auslöser → proaktiv, Zusatzaktion-frei; Kartentext', () => {
  assert.equal(S.proactivePlay, true);
  // Kein `isReaction`: ohne `reactionCondition` hieße das „reagiert auf ALLES" — das Kettenfenster (`_engine`, `script.isReaction`) böte die Karte (und die CPU spielte sie) auch ohne Ziel an.
  assert.ok(!S.isReaction);
  assert.ok(!S.reactionCondition);
  assert.equal(S.takesControlOfTargets, true);
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Attack');
  assert.equal(k.subtype, 'Reaction');
  assert.match(k.effect, /originally controlled by you and take permanent control of it\./);
});

test('spellPlayCondition: nur spielbar, wenn der Gegner etwas kontrolliert, das ursprünglich mir gehörte', () => {
  const nichts = neu({ eigeneKreatur: true });
  assert.equal(S.spellPlayCondition(nichts.gs, 0, nichts.e), false);
  assert.equal(S.spellPlayCondition(...(({ gs, e }) => [gs, 0, e])(neu({ gestohlenerHeld: true }))), true);
  assert.equal(S.spellPlayCondition(...(({ gs, e }) => [gs, 0, e])(neu({ gestohleneKreatur: true }))), true);
});

test('Zielfilter: nur gestohlene eigene Ziele; Gegners eigene Kreatur und eigene Helden fallen weg', async () => {
  const { e, gs, kreatur } = neu({ gestohleneKreatur: true, eigeneKreatur: true, gestohlenerHeld: true });
  let ergebnisse = null;
  await S.hooks.onPlay(ctxFuer(e, gs, (cfg) => {
    const eigeneKr = e.cardInstances.find(c => c.owner === 1 && c.zoneSlot === 1);
    ergebnisse = {
      geklauterHeld: cfg.condition({ type: 'hero', owner: 0, heroIdx: 1 }),
      freierHeld: cfg.condition({ type: 'hero', owner: 0, heroIdx: 0 }),
      gegnerHeld: cfg.condition({ type: 'hero', owner: 1, heroIdx: 0 }),
      geklauteKreatur: cfg.condition({ type: 'equip', cardInstance: kreatur }),
      gegnersKreatur: cfg.condition({ type: 'equip', cardInstance: eigeneKr }),
    };
    return null;   // abgebrochen
  }));
  assert.deepEqual(ergebnisse, { geklauterHeld: true, freierHeld: false, gegnerHeld: false, geklauteKreatur: true, gegnersKreatur: false });
  assert.equal(gs._spellCancelled, true);
});

test('Held: dauerhafte Kontrolle kehrt zurück (alle Marken weg)', async () => {
  const { e, gs } = neu({ gestohlenerHeld: true });
  assert.equal(e.heroSideOf(0, gs.players[0].heroes[1]), 1);
  await S.hooks.onPlay(ctxFuer(e, gs, { id: 'hero-0-1', type: 'hero', owner: 0, heroIdx: 1 }));
  const h = gs.players[0].heroes[1];
  assert.equal(e.heroSideOf(0, h), 0);
  assert.equal(h.permaControlBy, undefined);
  assert.equal(h.charmedBy, undefined);
  assert.equal(gs._spellCancelled, undefined);
});

test('Kreatur ohne Umsetzen: Kontrolle wechselt dauerhaft, die Karte bleibt liegen', async () => {
  const { e, gs, kreatur } = neu({ gestohleneKreatur: true });
  kreatur.stolenBy = 1; kreatur.stolenFromOwner = 0;
  e.promptGeneric = async () => ({ cancelled: true });
  await S.hooks.onPlay(ctxFuer(e, gs, { id: 'equip-1-0-0', type: 'equip', owner: 1, heroIdx: 0, slotIdx: 0, cardInstance: kreatur }));
  assert.equal(kreatur.controller, 0);
  assert.equal(kreatur.stolenBy, undefined);
  assert.equal(kreatur.owner, 1);   // steht weiter auf der Gegenseite
});

test('Kreatur mit Umsetzen: fliegt in eine freie Zone eines eigenen Helden', async () => {
  const { e, gs, kreatur } = neu({ gestohleneKreatur: true });
  e.promptGeneric = async (pi, p) => (p.type === 'zonePick' ? { owner: 0, heroIdx: 0, slotIdx: 0 } : { confirmed: true });
  await S.hooks.onPlay(ctxFuer(e, gs, { id: 'equip-1-0-0', type: 'equip', owner: 1, heroIdx: 0, slotIdx: 0, cardInstance: kreatur }));
  assert.equal((kreatur.controller ?? kreatur.owner), 0);
  assert.equal(kreatur.owner, 0);
  assert.deepEqual(gs.players[0].supportZones[0][0], ['Cavalry']);
  assert.deepEqual(gs.players[1].supportZones[0][0], []);
});

test('Regression: ohne gestohlenes Ziel weder spielbar noch im Kettenfenster anbietbar (CPU)', () => {
  const { e, gs } = neu({ eigeneKreatur: true });
  gs.players[0].abilityZones[0][0] = ['Fighting'];
  e._trackCard('Fighting', 0, 'ability', 0, 0);
  const { loadCardEffect } = require('../cards/effects/_engine');
  const sc = (loadCardEffect || (() => null))(CARD) || S;
  assert.ok(!sc.isReaction, 'das Kettenfenster fragt nur Karten mit isReaction');
  assert.equal(e.validateActionPlay(0, CARD, 0, 0, ['Attack']), null, 'ohne Ziel lehnt das autoritative Tor die Karte ab');
  // Mit Ziel: spielbar
  const mit = neu({ gestohlenerHeld: true });
  mit.gs.players[0].abilityZones[0][0] = ['Fighting'];
  mit.e._trackCard('Fighting', 0, 'ability', 0, 0);
  assert.equal(S.spellPlayCondition(mit.gs, 0, mit.e), true);
  assert.ok(mit.e.validateActionPlay(0, CARD, 0, 0, ['Attack']), 'mit Ziel ist sie spielbar');
});
