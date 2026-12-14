'use strict';
// Salt Grappler: überlebt er Schaden, darf der Besitzer ein Ziel wählen und für 1 Zug betäuben (aufgeschoben, nach dem ganzen Treffer).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');

const CARD = 'Salt Grappler';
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
  const wahl = { ziel: 'creature' };   // 'creature' | 'hero' | null (ablehnen)
  const zielfragen = [];
  e._getCpuTargetResponse = async (ziele, ...a) => {
    zielfragen.push(ziele.length);
    if (!wahl.ziel) return [];
    const z = ziele.find(x => x.owner === 1 && (wahl.ziel === 'hero' ? x.type === 'hero' : x.type !== 'hero'));
    return z ? [z.id] : [];
  };
  const schaden = async (n) => {
    await e.actionDealCreatureDamage({ name: 'Test', owner: 1, heroIdx: 0 }, w, n, 'creature', { sourceOwner: 1, canBeNegated: true });
    await e._flushDeferredReactionSummons();
  };
  return { e, gs, w, feind, wahl, zielfragen, schaden };
}

test('Kartendaten: Creature, Lv2, Decay/Summoning, 180 HP, Archetyp Salt', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Creature'); assert.equal(k.level, 2); assert.equal(k.hp, 180);
  assert.equal(k.spellSchool1, 'Decay Magic'); assert.equal(k.spellSchool2, 'Summoning Magic');
  assert.equal(k.archetype, 'Salt');
  assert.match(k.effect, /Stun it for one turn\.$/);
});

test('Überlebter Treffer: gewählte gegnerische Creature wird betäubt', async () => {
  const t = neu();
  await t.schaden(50);
  assert.ok(t.zielfragen.length >= 1, 'Zielwahl wurde angeboten');
  assert.ok(t.feind.counters?.stunned, 'Ziel ist betäubt');
});

test('Überlebter Treffer: ein gegnerischer Held darf betäubt werden', async () => {
  const t = neu();
  t.wahl.ziel = 'hero';
  await t.schaden(50);
  assert.ok(t.gs.players[1].heroes[0].statuses?.stunned, 'Held ist betäubt');
  assert.ok(!t.feind.counters?.stunned);
});

test('„you may": Ablehnen betäubt niemanden', async () => {
  const t = neu();
  t.wahl.ziel = null;
  await t.schaden(50);
  assert.ok(t.zielfragen.length >= 1);
  assert.ok(!t.feind.counters?.stunned);
  assert.ok(!t.gs.players[1].heroes[0].statuses?.stunned);
});

test('Tödlicher Treffer: kein Effekt', async () => {
  const t = neu();
  await t.schaden(180);
  assert.equal(t.zielfragen.length, 0);
  assert.ok(!t.feind.counters?.stunned);
});

test('0 Schaden löst nichts aus', async () => {
  const t = neu();
  await t.schaden(0);
  assert.equal(t.zielfragen.length, 0);
});

test('Kein Once-per-turn: jeder überlebte Treffer löst erneut aus', async () => {
  const t = neu();
  t.wahl.ziel = null;
  await t.schaden(20);
  await t.schaden(20);
  assert.equal(t.zielfragen.length, 2);
});

test('Knochenhand: das Ziel wird als play_salt_grappler_grab gemeldet, der Stun liegt erst nach dem Zugriff', async () => {
  const t = neu();
  const ereignisse = []; const pausen = [];
  t.e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  t.e._delay = async (ms) => { pausen.push([ms, !!t.feind.counters?.stunned]); };
  await t.schaden(50);
  const grab = ereignisse.find(([n]) => n === 'play_salt_grappler_grab');
  assert.ok(grab, 'Ereignis gesendet');
  assert.deepEqual(grab[1].to, { owner: 1, heroIdx: 0, zoneSlot: 0 });
  assert.equal(ereignisse.some(([n, d]) => n === 'play_zone_animation' && d.type === 'electric_strike'), false, 'kein Blitz mehr');
  const vor = pausen.find(([ms]) => ms === 1050);
  assert.ok(vor && vor[1] === false, 'erst warten (Hand greift), dann Stun');
  assert.ok(t.feind.counters?.stunned);
  assert.ok(pausen.some(([ms]) => ms === 850), 'Rest der Animation wird abgewartet');
});

test('Knochenhand (Held als Ziel): zoneSlot -1', async () => {
  const t = neu();
  t.wahl.ziel = 'hero';
  const ereignisse = [];
  t.e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  await t.schaden(50);
  assert.equal(ereignisse.find(([n]) => n === 'play_salt_grappler_grab')[1].to.zoneSlot, -1);
});
