'use strict';
// Salt Shark: überlebt er Schaden, wählt der Besitzer verbindlich ein Ziel: Held −100 HP, Creature −(aktuelle HP − 1) (aufgeschoben, nach dem ganzen Treffer).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');

const CARD = 'Salt Shark';
const cards = () => (require('../data/cards.json').cards || require('../data/cards.json'));
const karte = (n) => cards().find(c => c.name === n);

function neu({ turn = 5 } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 1 ? { name: `${pre}${i}`, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn, activePlayer: 1, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: null, hand: [], heroes: hs('I', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: [], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs('G', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  gs.players[0].supportZones[0][0] = [CARD];
  gs.players[1].supportZones[0][0] = ['Loyal Rottweiler'];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = 0;
  e.performKettenfenster = async () => ({ negated: false });
  e._trackCard('I0', 0, 'hero', 0);
  e._trackCard('G0', 1, 'hero', 0);
  const w = e._trackCard(CARD, 0, 'support', 0, 0); w.turnPlayed = turn - 1;
  const feind = e._trackCard('Loyal Rottweiler', 1, 'support', 0, 0); feind.turnPlayed = turn - 1;
  const wahl = { ziel: 'creature' };   // 'creature' | 'hero' | 'eigen' (der Hai selbst)
  const zielfragen = [];
  e._getCpuTargetResponse = async (ziele, ...a) => {
    zielfragen.push(ziele.length);
    const z = wahl.ziel === 'eigen' ? ziele.find(x => x.owner === 0 && x.type !== 'hero')
      : ziele.find(x => x.owner === 1 && (wahl.ziel === 'hero' ? x.type === 'hero' : x.type !== 'hero'));
    return z ? [z.id] : [];
  };
  const schaden = async (n) => {
    await e.actionDealCreatureDamage({ name: 'Test', owner: 1, heroIdx: 0 }, w, n, 'creature', { sourceOwner: 1, canBeNegated: true });
    await e._flushDeferredReactionSummons();
  };
  return { e, gs, w, feind, wahl, zielfragen, schaden };
}

test('Kartendaten: Creature, Lv3, Decay/Summoning, 130 HP, Archetyp Salt', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Creature'); assert.equal(k.level, 3); assert.equal(k.hp, 130);
  assert.equal(k.spellSchool1, 'Decay Magic'); assert.equal(k.spellSchool2, 'Summoning Magic');
  assert.equal(k.archetype, 'Salt');
  assert.match(k.effect, /current HP minus 1\.$/);
});

test('Creature als Ziel: Schaden = aktuelle HP − 1 (bleibt mit 1 HP stehen)', async () => {
  const t = neu();
  const maxHp = t.e.creatureCurrentHp(t.feind);
  assert.ok(maxHp > 1);
  await t.schaden(50);
  assert.ok(t.zielfragen.length >= 1, 'Zielwahl wurde angeboten');
  assert.equal(t.e.creatureCurrentHp(t.feind), 1);
});

test('Creature mit schon beschädigten HP: es zählt die AKTUELLE HP', async () => {
  const t = neu();
  t.feind.counters.currentHp = 37;
  await t.schaden(50);
  assert.equal(t.e.creatureCurrentHp(t.feind), 1);
});

test('Creature mit 1 HP: 0 Schaden, kein Tod', async () => {
  const t = neu();
  t.feind.counters.currentHp = 1;
  await t.schaden(50);
  assert.equal(t.e.creatureCurrentHp(t.feind), 1);
  assert.equal(t.feind.zone, 'support');
});

test('Held als Ziel: 100 Schaden', async () => {
  const t = neu();
  t.wahl.ziel = 'hero';
  const vorher = t.gs.players[1].heroes[0].hp;
  await t.schaden(50);
  assert.equal(t.gs.players[1].heroes[0].hp, vorher - 100);
  assert.ok(t.e.creatureCurrentHp(t.feind) > 1, 'die Creature blieb unberührt');
});

test('Verbindlich („choose", kein „may"): die Zielwahl ist nicht abbrechbar', () => {
  const quelle = require('fs').readFileSync(require('path').join(__dirname, '..', 'cards', 'effects', 'salt-shark.js'), 'utf8');
  assert.match(quelle, /cancellable: false/);
});

test('Der Hai darf sich selbst wählen (HP − 1)', async () => {
  const t = neu();
  t.wahl.ziel = 'eigen';
  await t.schaden(50);   // Hai: 130 → 80, dann beißt er sich selbst auf 1
  assert.equal(t.e.creatureCurrentHp(t.w), 1);
});

test('Tödlicher Treffer: kein Effekt', async () => {
  const t = neu();
  const vorher = t.e.creatureCurrentHp(t.feind);
  await t.schaden(130);
  assert.equal(t.zielfragen.length, 0);
  assert.equal(t.e.creatureCurrentHp(t.feind), vorher);
});

test('0 Schaden löst nichts aus', async () => {
  const t = neu();
  await t.schaden(0);
  assert.equal(t.zielfragen.length, 0);
});

test('Kein Once-per-turn: jeder überlebte Treffer löst erneut aus', async () => {
  const t = neu();
  await t.schaden(20);
  await t.schaden(20);
  assert.equal(t.zielfragen.length, 2);
});

test('Biss: Ereignis play_salt_shark_bite (von Hai zu Ziel), der Schaden fällt erst beim Zuschnappen (860 ms)', async () => {
  const t = neu();
  const ereignisse = []; const pausen = [];
  t.e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  t.e._delay = async (ms) => { pausen.push([ms, t.e.creatureCurrentHp(t.feind)]); };
  const vorher = t.e.creatureCurrentHp(t.feind);
  await t.schaden(50);
  const ev = ereignisse.find(([n]) => n === 'play_salt_shark_bite');
  assert.ok(ev, 'Ereignis gesendet');
  assert.deepEqual(ev[1].from, { owner: 0, heroIdx: 0, zoneSlot: 0 });
  assert.deepEqual(ev[1].to, { owner: 1, heroIdx: 0, zoneSlot: 0 });
  const vor = pausen.find(([ms]) => ms === 860);
  assert.ok(vor && vor[1] === vorher, 'erst die Flosse, Schaden noch nicht');
  assert.equal(t.e.creatureCurrentHp(t.feind), 1);
  assert.ok(pausen.some(([ms]) => ms === 440), 'Rest der Animation wird abgewartet');
});

test('Biss auf einen Helden: zoneSlot −1', async () => {
  const t = neu();
  t.wahl.ziel = 'hero';
  const ereignisse = [];
  t.e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  await t.schaden(50);
  assert.equal(ereignisse.find(([n]) => n === 'play_salt_shark_bite')[1].to.zoneSlot, -1);
});
