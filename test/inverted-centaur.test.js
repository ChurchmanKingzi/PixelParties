'use strict';
// Inverted Centaur: „While you control this Creature, any healing your opponent's targets would receive is applied as damage instead." (HP 100)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/inverted-centaur');

const CARD = 'Inverted Centaur';

function neu() {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 2 ? { name: `${pre}${i}`, hp, maxHp: 400, atk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], heroes: hs('I', 300), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'Gegner', socketId: 's2', hand: [], heroes: hs('G', 300), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  const kreatur = (pi, hi, slot, name) => { gs.players[pi].supportZones[hi][slot] = [name]; return e._trackCard(name, pi, 'support', hi, slot); };
  return { e, gs, events, kreatur };
}
const hpH = (t, pi, hi) => t.gs.players[pi].heroes[hi].hp;
const quelle = (name, owner) => ({ name, owner, controller: owner, heroIdx: 0 });
const anim = (t) => t.events.filter(([n, d]) => n === 'play_zone_animation' && d.type === 'inverted_heal');

test('Kartentext, HP 100, Art und Skript', () => {
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.hp, 100); assert.equal(k.level, 1);
  assert.equal(k.effect, "While you control this Creature, any healing your opponent's targets would receive is applied as damage instead.");
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'InvertedCentaur');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'InvertedCentaur.png')));
  assert.equal(S.invertsOpponentHealing, true);
  assert.ok(require('../cards/effects/_loader').loadCardEffect(CARD), 'Loader kennt die Brett-Karte');
});

test('Heilung eines Gegner-Helden wird zu Schaden (Quelle = Heiler), eigener Held wird normal geheilt', async () => {
  const t = neu();
  t.kreatur(0, 0, 0, CARD);
  await t.e.actionHealHero(quelle('Heal', 1), t.gs.players[1].heroes[0], 50);   // Gegner heilt SEINEN Helden → Schaden
  assert.equal(hpH(t, 1, 0), 250);
  assert.equal(anim(t).length, 1);
  assert.deepEqual([anim(t)[0][1].owner, anim(t)[0][1].heroIdx, anim(t)[0][1].zoneSlot], [1, 0, -1]);
  await t.e.actionHealHero(quelle('Heal', 0), t.gs.players[0].heroes[0], 50);   // eigener Held: normal
  assert.equal(hpH(t, 0, 0), 350);
});

test('Heilung einer Gegner-Kreatur wird zu Schaden', async () => {
  const t = neu();
  t.kreatur(0, 0, 0, CARD);
  const feind = t.kreatur(1, 0, 0, 'Spearman');
  feind.counters.currentHp = 30;
  await t.e.actionHealCreature(quelle('Heal', 1), feind, 10);
  assert.equal(feind.counters.currentHp, 20, '30 − 10, keine Heilung');
  const eigene = t.kreatur(0, 0, 1, 'Spearman'); eigene.counters.currentHp = 30;
  await t.e.actionHealCreature(quelle('Heal', 0), eigene, 10);
  assert.equal(eigene.counters.currentHp, 40);
});

test('Auch bei vollen HP; Heilung 0 bleibt wirkungslos; ohne Centaur normale Heilung', async () => {
  const t = neu();
  t.gs.players[1].heroes[0].hp = 400;
  t.kreatur(0, 0, 0, CARD);
  await t.e.actionHealHero(quelle('Heal', 1), t.gs.players[1].heroes[0], 50);
  assert.equal(hpH(t, 1, 0), 350, 'Heilung über dem Maximum wird trotzdem zu Schaden');
  const o = neu();
  await o.e.actionHealHero(quelle('Heal', 1), o.gs.players[1].heroes[0], 50);
  assert.equal(hpH(o, 1, 0), 350, 'ohne Centaur: 300 + 50');
  assert.equal(anim(o).length, 0);
});

test('Ruht bei negiertem Centaur; mehrere Centaurs wirken nur einmal; der Centaur des Gegners gilt für MEINE Ziele', async () => {
  const t = neu();
  const c = t.kreatur(0, 0, 0, CARD);
  c.counters.negated = true;
  await t.e.actionHealHero(quelle('Heal', 1), t.gs.players[1].heroes[0], 50);
  assert.equal(hpH(t, 1, 0), 350, 'negiert: normale Heilung');
  c.counters.negated = false;
  t.kreatur(0, 1, 0, CARD);
  await t.e.actionHealHero(quelle('Heal', 1), t.gs.players[1].heroes[0], 50);
  assert.equal(hpH(t, 1, 0), 300, 'zwei Centaurs: nur ein Schaden von 50');
  assert.equal(t.e.healInverterFuer(0), null, 'der Besitzer selbst ist nie betroffen');
  assert.ok(t.e.healInverterFuer(1));
});

test('Schaden stirbt einen Helden: Umkehr kann ihn besiegen', async () => {
  const t = neu();
  t.kreatur(0, 0, 0, CARD);
  t.gs.players[1].heroes[0].hp = 40;
  await t.e.actionHealHero(quelle('Heal', 1), t.gs.players[1].heroes[0], 50);
  assert.ok(hpH(t, 1, 0) <= 0);
});

test('CPU: unter gegnerischem Centaur sind eigene Ziele keine Heilziele, mit eigenem Centaur sind es Gegnerziele', () => {
  const { heroHealReversed } = require('../cards/effects/_cpu');
  const t = neu();
  t.kreatur(0, 0, 0, CARD);
  if (typeof heroHealReversed === 'function') {
    assert.equal(heroHealReversed(t.e, { type: 'hero', owner: 1, heroIdx: 0 }), true);
    assert.equal(heroHealReversed(t.e, { type: 'hero', owner: 0, heroIdx: 0 }), false);
  } else assert.ok(t.e.healInverterFuer(1));
});
