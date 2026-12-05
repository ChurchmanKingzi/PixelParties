'use strict';
// Soul Absorption: Reaktion im Fenster „Held wird besiegt" — löscht den gefallenen Helden samt Ability-Zonen-Karten (echte Engine, Besiegen-Ablauf).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/soul-absorption');

const CARD = 'Soul Absorption';

function neu({ hand = [CARD], extraLife = false } = {}) {
  const leer = () => [[], [], []];
  const hs = (namen, hp) => [0, 1, 2].map(i => (i < namen.length ? { name: namen[i], hp, maxHp: hp, atk: 50, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], players: [
    { username: 'Gegner', socketId: null, hand: [], heroes: hs(['G1', 'G2'], 300),
      abilityZones: [[['Fighting', 'Fighting'], [], []], leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'Ich', socketId: 's1', hand: [...hand], heroes: hs(['H1', 'H2'], 400),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = 1;
  e._canHeroActivateSurprise = () => true;
  e.promptGeneric = async () => ({ confirmed: true });
  e._rxCastWirkerWaehlen = async () => true;
  if (extraLife) e.addExtraLife(gs.players[0].heroes[0], { by: 'Test' });
  return { e, gs, events };
}
const toete = (t, seite, hi) => t.e.actionDefeatHero({ name: 'Fireball', owner: 1 - seite, controller: 1 - seite, heroIdx: 0 }, t.gs.players[seite].heroes[hi], {});

test('Skript-Vertrag und Kartentext', () => {
  assert.equal(S.isHeroDefeatWindowReaction, true);
  assert.equal(S.canActivate(), false);
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Reaction'); assert.equal(k.level, 2);
  assert.match(k.effect, /Delete that Hero and all cards in its Ability Zones/);
});

test('Besiegter GEGNERHELD: gelöscht samt Ability-Karten, Platz leer, Karte verbraucht', async () => {
  const t = neu();
  const r = await toete(t, 0, 0);
  assert.ok(!t.gs.players[0].heroes[0].name, 'Platz leer');
  assert.ok(t.gs.players[0].deletedPile.includes('G1'), 'Heldenkarte im Deleted Pile');
  assert.equal(t.gs.players[0].deletedPile.filter(c => c === 'Fighting').length, 2, 'beide Ability-Karten gelöscht');
  assert.deepEqual(t.gs.players[0].abilityZones[0].flat(), []);
  assert.deepEqual(t.gs.players[1].hand, [], 'Soul Absorption gespielt');
  assert.ok(t.gs.players[1].discardPile.includes(CARD));
  assert.equal(t.gs.players[0].heroes[1].hp, 300, 'der andere Held bleibt');
  const typen = t.events.filter(([n]) => n === 'play_zone_animation').map(([, d]) => d.type);
  assert.ok(typen.includes('soul_absorb'));
  assert.equal(r.defeated, true);
});

test('auch der EIGENE besiegte Held kann gelöscht werden (a Hero is defeated)', async () => {
  const t = neu();
  await toete(t, 1, 1);
  assert.ok(!t.gs.players[1].heroes[1].name);
  assert.ok(t.gs.players[1].deletedPile.includes('H2'));
});

test('Extra Life rettet nicht mehr: der Held ist gelöscht, bevor es greift', async () => {
  const t = neu({ extraLife: true });
  await toete(t, 0, 0);
  assert.ok(!t.gs.players[0].heroes[0].name);
});

test('Ohne Soul Absorption auf der Hand: der Held bleibt normal besiegt liegen', async () => {
  const t = neu({ hand: [] });
  await toete(t, 0, 0);
  assert.equal(t.gs.players[0].heroes[0].name, 'G1');
  assert.equal(t.gs.players[0].heroes[0].hp, 0);
  assert.equal(t.gs.players[0].deletedPile.length, 0);
});

test('Absage: der Held bleibt, die Karte bleibt auf der Hand', async () => {
  const t = neu();
  t.e.promptGeneric = async () => ({ confirmed: false });
  await toete(t, 0, 0);
  assert.equal(t.gs.players[0].heroes[0].name, 'G1');
  assert.deepEqual(t.gs.players[1].hand, [CARD]);
});

test('CPU: löscht nur gegnerische Helden', () => {
  const t = neu();
  t.gs.players[0].heroes[0].hp = 0;   // gefallener Gegnerheld
  assert.deepEqual(S.cpuResponse(t.e, 'generic', { type: 'confirm', title: CARD, showCardLeft: 'G1' }), { confirmed: true });
  t.gs.players[0].heroes[0].hp = 300; t.gs.players[1].heroes[0].hp = 0;
  assert.deepEqual(S.cpuResponse(t.e, 'generic', { type: 'confirm', title: CARD, showCardLeft: 'H1' }), { confirmed: false });
});
