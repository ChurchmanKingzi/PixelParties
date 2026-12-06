'use strict';
// Hook-Up Haunting: beide Spieler wählen (geheim) je einen Helden; wird einer der beiden besiegt, fällt der andere sofort mit. Einmal pro Spiel, für beide gemeinsam.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/hook-up-haunting');
const SM = require('../cards/effects/_soulmates-shared');

const cards = require('../data/cards.json');
const karte = (n) => (cards.cards || cards).find(c => c.name === n);

function neu({ meine = 2, seine = 2 } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre, n) => [0, 1, 2].map(i => (i < n ? { name: `${pre}${i}`, hp: 300, maxHp: 300, atk: 10 * (i + 1), baseAtk: 10 * (i + 1), statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: null, hand: [], heroes: hs('Ha', meine), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], areaZone: [] },
    { username: 'B', socketId: 's1', hand: [], heroes: hs('Hb', seine), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], areaZone: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => { SM.abgleichen(e); }; e._delay = async () => {};
  const events = []; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = 0; e.showTriggeredEffect = async () => {};
  const inst = e._trackCard('Hook-Up Haunting', 0, 'support', 0, 0);
  gs.players[0].supportZones[0][0] = ['Hook-Up Haunting'];
  return { e, gs, events, inst };
}
const ctxFuer = (t, owner = 0) => ({ _engine: t.e, cardOwner: owner, card: t.inst, cardName: 'Hook-Up Haunting', cardHeroIdx: 0, cardHeroOwner: owner });
/** Wahl je Spieler: `wahl[pi]` = heroIdx; protokolliert Konfiguration und Reihenfolge. */
function waehlen(t, wahl) {
  const log = [];
  t.e.promptEffectTarget = async (pi, ziele, cfg) => { log.push({ pi, n: ziele.length, cfg }); return [`hero-${pi}-${wahl[pi]}`]; };
  return log;
}

test('Kartendaten: Creature Lv1, 1 HP, Summoning Magic, Set PP ART', () => {
  const k = karte('Hook-Up Haunting');
  assert.equal(k.cardType, 'Creature'); assert.equal(k.subtype, 'Normal'); assert.equal(k.level, 1); assert.equal(k.hp, 1);
  assert.equal(k.spellSchool1, 'Summoning Magic'); assert.equal(k.setID, 'PP ART');
  assert.match(k.effect, /simultaneously/);
});

test('Beide wählen GEHEIM und nicht abbrechbar; danach sind die zwei Helden Soulmates mit Abzeichen und Partnername', async () => {
  const t = neu();
  const log = waehlen(t, { 0: 1, 1: 0 });
  await S.hooks.onPlay(ctxFuer(t));
  assert.equal(log.length, 2);
  assert.deepEqual(log.map(l => l.pi), [0, 1]);
  assert.ok(log.every(l => l.cfg.geheimeWahl === true && l.cfg.cancellable === false && l.cfg.maxTotal === 1 && l.n === 2));
  assert.deepEqual(t.gs.soulmates, { a: { owner: 0, heroIdx: 1 }, b: { owner: 1, heroIdx: 0 }, by: 0 });
  assert.deepEqual(t.gs.players[0].heroes[1]._soulmate, { partnerName: 'Hb0', partnerOwner: 1, partnerHeroIdx: 0 });
  assert.deepEqual(t.gs.players[1].heroes[0]._soulmate, { partnerName: 'Ha1', partnerOwner: 0, partnerHeroIdx: 1 });
  assert.equal(t.gs.players[0].heroes[0]._soulmate, undefined);
  assert.equal(t.events.filter(([n, d]) => n === 'play_zone_animation' && d.type === 'pink_hearts').length, 2, 'beide Helden werden hervorgehoben');
});

test('Hat ein Spieler nur einen Kandidaten, entfällt seine Frage', async () => {
  const t = neu({ meine: 1, seine: 2 });
  const log = waehlen(t, { 0: 0, 1: 1 });
  await S.hooks.onPlay(ctxFuer(t));
  assert.deepEqual(log.map(l => l.pi), [1]);
  assert.deepEqual(t.gs.soulmates.a, { owner: 0, heroIdx: 0 });
});

test('Fällt einer der beiden, fällt der andere sofort mit (in beide Richtungen); die übrigen Helden bleiben', async () => {
  for (const [opfer, partner] of [[['a', 0, 1], ['b', 1, 0]], [['b', 1, 0], ['a', 0, 1]]]) {
    const t = neu();
    waehlen(t, { 0: 1, 1: 0 });
    await S.hooks.onPlay(ctxFuer(t));
    const h = (x) => t.gs.players[x[1]].heroes[x[2]];
    const r = await t.e.actionDefeatHero({ name: 'Feind', owner: 1 - opfer[1] }, h(opfer), {});
    assert.equal(r.defeated, true);
    assert.equal(h(opfer).hp, 0);
    assert.equal(h(partner).hp, 0, 'der Soulmate fällt sofort mit');
    assert.ok(t.gs.players[0].heroes[0].hp > 0 && t.gs.players[1].heroes[1].hp > 0, 'unbeteiligte Helden leben');
  }
});

test('Auch Schaden tötet den Soulmate mit; ein bloßer Immunitäts-Status des Partners hilft nicht', async () => {
  const t = neu();
  waehlen(t, { 0: 0, 1: 0 });
  await S.hooks.onPlay(ctxFuer(t));
  const partner = t.gs.players[1].heroes[0];
  partner.statuses.immune = { duration: 3 };
  await t.e.actionDealDamage({ name: 'Feind', owner: 1 }, t.gs.players[0].heroes[0], 999, 'spell');
  assert.equal(t.gs.players[0].heroes[0].hp, 0);
  assert.equal(partner.hp, 0, 'Immunität verhindert den Mit-Tod nicht');
  assert.ok(t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'dark_hearts' && d.owner === 1 && d.heroIdx === 0), 'beim Partner-Tod steigen DUNKLE Herzen auf');
});

test('Spielgestalter 6.12.: Smug Coin am Partner verhindert den Mit-Tod (Partner bleibt bei 1 HP, die Münze ist weg)', async () => {
  const t = neu();
  waehlen(t, { 0: 0, 1: 0 });
  await S.hooks.onPlay(ctxFuer(t));
  const partner = t.gs.players[1].heroes[0];
  t.e._trackCard('Smug Coin', 1, 'support', 0, 0);
  t.gs.players[1].supportZones[0][0] = ['Smug Coin'];
  await t.e.actionDefeatHero({ name: 'Feind', owner: 1 }, t.gs.players[0].heroes[0], {});
  assert.equal(t.gs.players[0].heroes[0].hp, 0, 'der Gefallene bleibt gefallen');
  assert.equal(partner.hp, 1, 'Smug Coin: „they drop to 1 instead“');
  assert.deepEqual(t.gs.players[1].supportZones[0][0], [], 'die Münze wurde gelöscht');
  assert.ok(t.gs.soulmates, 'die Verbindung besteht weiter');
  assert.ok(!t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'dark_hearts'), 'kein Tod, keine dunklen Herzen');
});

test('Erstrunden-Schonung (Turn-1-Immunität) eines der beiden Spieler: die Beschwörung fizzelt und verbraucht nichts', async () => {
  for (const geschuetzt of [1, 0]) {
    const t = neu();
    t.gs.firstTurnProtectedPlayer = geschuetzt;
    const log = waehlen(t, { 0: 0, 1: 0 });
    await S.hooks.onPlay(ctxFuer(t));
    assert.equal(log.length, 0, 'keine Wahl');
    assert.equal(t.gs.soulmates, undefined, 'nicht verbraucht');
    assert.equal(t.inst.counters._summonFizzledTurn, 3);
  }
});

test('Extra Life des Gefallenen ändert nichts: der Partner fällt trotzdem', async () => {
  const t = neu();
  waehlen(t, { 0: 0, 1: 0 });
  await S.hooks.onPlay(ctxFuer(t));
  const a = t.gs.players[0].heroes[0];
  t.e.addExtraLife(a, { by: 'Test' });
  await t.e.actionDefeatHero({ name: 'Feind', owner: 1 }, a, {});
  assert.ok(a.hp > 0, 'Extra Life holt ihn zurück');
  assert.equal(t.gs.players[1].heroes[0].hp, 0, 'der Partner ist trotzdem gefallen');
  assert.ok(a._soulmate, 'die Verbindung besteht weiter (für den Rest des Spiels)');
});

test('Einmal pro Spiel, für BEIDE Spieler gemeinsam: die zweite Beschwörung fizzelt und ändert nichts', async () => {
  const t = neu();
  waehlen(t, { 0: 1, 1: 0 });
  await S.hooks.onPlay(ctxFuer(t));
  const vorher = JSON.stringify(t.gs.soulmates);
  const log = waehlen(t, { 0: 0, 1: 1 });
  await S.hooks.onPlay(ctxFuer(t, 1));                 // der GEGNER beschwört sie jetzt
  assert.equal(log.length, 0, 'keine Wahl mehr');
  assert.equal(JSON.stringify(t.gs.soulmates), vorher);
});

test('Kann die Karte nicht auflösen (Gegner ohne lebenden Helden), fizzelt sie und verbraucht nichts', async () => {
  const t = neu();
  t.gs.players[1].heroes.forEach(h => { if (h.name) h.hp = 0; });
  const log = waehlen(t, { 0: 0, 1: 0 });
  await S.hooks.onPlay(ctxFuer(t));
  assert.equal(log.length, 0);
  assert.equal(t.gs.soulmates, undefined, 'nicht verbraucht');
  assert.equal(t.inst.counters._summonFizzledTurn, 3);
});

test('Die Creature ist danach Vanille: Tod der Creature ändert nichts an der Verbindung', async () => {
  const t = neu();
  waehlen(t, { 0: 0, 1: 0 });
  await S.hooks.onPlay(ctxFuer(t));
  t.e._untrackCard(t.inst.id);
  t.gs.players[0].supportZones[0][0] = [];
  t.e.sync();
  assert.ok(t.gs.players[0].heroes[0]._soulmate && t.gs.players[1].heroes[0]._soulmate);
  await t.e.actionDefeatHero({ name: 'Feind', owner: 1 }, t.gs.players[1].heroes[0], {});
  assert.equal(t.gs.players[0].heroes[0].hp, 0);
});

test('Liegt der Partner schon am Boden (beide im selben Schlag), gibt es keine Doppelauslösung', async () => {
  const t = neu();
  waehlen(t, { 0: 0, 1: 0 });
  await S.hooks.onPlay(ctxFuer(t));
  t.gs.players[1].heroes[0].hp = 0;
  const vorher = t.events.length;
  await SM.folge(t.e, t.gs.players[0].heroes[0]);
  assert.equal(t.events.length, vorher, 'kein weiterer Tod, keine Animation');
});

test('CPU wählt ihren WERTLOSESTEN eigenen Helden (Heldenbewertung der CPU: Fähigkeiten, Bedrohung …)', () => {
  const t = neu();
  const h = t.gs.players[0].heroes;
  h[0].name = 'Ida'; h[1].name = 'Gon';
  const ziele = [0, 1].map(i => ({ id: `hero-0-${i}`, type: 'hero', owner: 0, heroIdx: i }));
  const cfg = { config: { title: 'Hook-Up Haunting', _soulmates: true }, validTargets: ziele };
  t.gs.players[0].abilityZones[0] = [['Destruction Magic', 'Destruction Magic'], ['Destruction Magic'], []];   // Held 0 ist der wertvollere
  assert.ok(require('../cards/effects/_cpu').cpuHeroWert(t.e, 0, 0) > require('../cards/effects/_cpu').cpuHeroWert(t.e, 0, 1));
  assert.deepEqual(S.cpuResponse(t.e, 'effectTarget', cfg), ['hero-0-1']);
  t.gs.players[0].abilityZones[0] = [[], [], []];
  t.gs.players[0].abilityZones[1] = [['Destruction Magic', 'Destruction Magic'], ['Destruction Magic'], []];   // jetzt Held 1
  assert.deepEqual(S.cpuResponse(t.e, 'effectTarget', cfg), ['hero-0-0']);
  assert.equal(S.cpuResponse(t.e, 'effectTarget', { config: { title: 'Duel' }, validTargets: ziele }), undefined);
});

test('Jungle Moat am Beschwörer: der Einsatz-Effekt entfällt beim Beschwören und läuft erst, wenn das Haunting fällt (Moat-Regel, kein Fehler)', async () => {
  const t = neu();
  const moat = t.e._trackCard('Jungle Moat', 0, 'support', 0, 1);
  t.gs.players[0].supportZones[0][1] = ['Jungle Moat'];
  const log = waehlen(t, { 0: 1, 1: 0 });
  await t.e.runHooks('onPlay', { _onlyCard: t.inst, playedCard: t.inst, cardName: 'Hook-Up Haunting', zone: 'support', heroIdx: 0, zoneSlot: 0 });
  assert.equal(log.length, 0, 'beim Beschwören keine Frage');
  assert.equal(t.gs.soulmates, undefined);
  await require('../cards/effects/_jungle-shared').moatTodEinsatz(t.e, { instId: t.inst.id, controller: 0, heroIdx: 0, zoneSlot: 0 });
  assert.equal(log.length, 2, 'beim Fallen kommt der Einsatz-Effekt');
  assert.deepEqual(t.gs.soulmates, { a: { owner: 0, heroIdx: 1 }, b: { owner: 1, heroIdx: 0 }, by: 0 });
  assert.ok(moat);
});
