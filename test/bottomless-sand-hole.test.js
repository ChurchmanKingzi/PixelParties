'use strict';
// Bottomless Sand Hole (Area): Creatures, die das Brett verlassen, werden gelöscht — auch auf den Sonderwegen (Deepsea-Bounce, Expedition) (echte Engine).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/bottomless-sand-hole');
const EXP = require('../cards/effects/expedition');
const { returnSupportCreatureToHand, fireReturnedBatch } = require('../cards/effects/_deepsea-shared');

const NAME = 'Bottomless Sand Hole';
const cards = require('../data/cards.json');
const karte = (n) => (cards.cards || cards).find(c => c.name === n);

async function neu(eigene, { gegner = [], mitLoch = true, hand = [] } = {}) {
  const leer = () => [[], [], []];
  const hs = (n) => [0, 1, 2].map(i => (i === 0 ? { name: n, hp: 400, maxHp: 400, atk: 0, baseAtk: 0, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: null, hand: [...hand], heroes: hs('Held'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['X1', 'X2'], discardPile: [], deletedPile: [], areaZone: [] },
    { username: 'B', socketId: 's1', hand: [], heroes: hs('Gegner'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], areaZone: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {};
  const events = []; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = 0; e.showTriggeredEffect = async () => {};
  const meine = eigene.map((n, i) => { gs.players[0].supportZones[0][i] = [n]; return e._trackCard(n, 0, 'support', 0, i); });
  const deren = gegner.map((n, i) => { gs.players[1].supportZones[0][i] = [n]; return e._trackCard(n, 1, 'support', 0, i); });
  let loch = null;
  if (mitLoch) { loch = e._trackCard(NAME, 1, 'hand'); await e.placeArea(1, loch); }
  return { e, gs, meine, deren, loch, events };
}

test('Kartendaten und Skript-Vertrag', () => {
  const k = karte(NAME);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Area'); assert.equal(k.level, 2);
  assert.equal(k.effect, 'While this card remains on the board, all Creatures that are moved from the board to anywhere else are deleted instead.');
  assert.equal(S.deletesCreaturesMovedFromBoard, true);
  assert.deepEqual(S.activeIn, ['hand', 'area']);
});

test('Die Area liegt in der Area-Zone und wirkt für Karten beider Seiten', async () => {
  const t = await neu(['Cavalry'], { gegner: ['Cannon Tower'] });
  assert.equal(t.loch.zone, 'area');
  assert.equal(t.e.areaLoeschtKreatur(t.meine[0]), true);
  assert.equal(t.e.areaLoeschtKreatur(t.deren[0]), true);
  assert.equal(t.e.ankhotaLoeschtVomBrett(t.meine[0]), true);
});

test('Zerstört: Creature kommt in den Gelöscht-Stapel statt in die Ablage', async () => {
  const t = await neu(['Cavalry']);
  await t.e.actionDestroyCard({ name: 'X', owner: 1 }, t.meine[0]);
  assert.deepEqual(t.gs.players[0].deletedPile, ['Cavalry']);
  assert.deepEqual(t.gs.players[0].discardPile, []);
});

test('Ohne Area: wie gewohnt in die Ablage', async () => {
  const t = await neu(['Cavalry'], { mitLoch: false });
  await t.e.actionDestroyCard({ name: 'X', owner: 1 }, t.meine[0]);
  assert.deepEqual(t.gs.players[0].discardPile, ['Cavalry']);
  assert.deepEqual(t.gs.players[0].deletedPile, []);
});

test('Besiegt durch Schaden: gelöscht', async () => {
  const t = await neu(['Cavalry']);
  await t.e.actionDealCreatureDamage({ name: 'Quelle', owner: 1 }, t.meine[0], 9999, 'attack', { sourceOwner: 1 });
  assert.deepEqual(t.gs.players[0].deletedPile, ['Cavalry']);
  assert.deepEqual(t.gs.players[0].discardPile, []);
});

test('Zurück auf die Hand (Deepsea-Baustein, wie Dark Deepsea Gods Tribut): gelöscht, die Hand bekommt nichts', async () => {
  const t = await neu(['Cavalry', 'Cannon Tower']);
  const batch = [];
  for (const inst of t.meine) await returnSupportCreatureToHand(t.e, inst, 'Dark Deepsea God', { toPlayer: 0, batch, sourceOwner: 0, kosten: true });
  assert.deepEqual(t.gs.players[0].hand, []);
  assert.deepEqual(t.gs.players[0].deletedPile.sort(), ['Cannon Tower', 'Cavalry']);
  await fireReturnedBatch(t.e, batch, 'Dark Deepsea God');
  assert.deepEqual(t.events.filter(([n, d]) => n === 'play_pile_transfer').map(([, d]) => d.to), ['deleted', 'deleted'], 'Flug ins Gelöscht, nicht auf die Hand');
  assert.equal(t.e.cardInstances.some(i => i.zone === 'support'), false, 'Plätze sind frei — Dark Deepsea God kann einziehen');
});

test('Zentraler Move (z. B. Ablage → Hand/Deck-Ziel) wird zu Gelöscht', async () => {
  const t = await neu(['Cavalry']);
  await t.e.actionMoveCard(t.meine[0], 'hand', -1, -1, { source: { name: 'X', owner: 1 } });
  assert.deepEqual(t.gs.players[0].hand, []);
  assert.deepEqual(t.gs.players[0].deletedPile, ['Cavalry']);
});

test('Von Areas ausgenommen (Diver Helmet/Shipwrecked): nicht gelöscht', async () => {
  const t = await neu(['Cavalry']);
  t.e.spielerIstVonAreasAusgenommen = () => true;
  assert.equal(t.e.areaLoeschtKreatur(t.meine[0]), false);
  await t.e.actionDestroyCard({ name: 'X', owner: 1 }, t.meine[0]);
  assert.deepEqual(t.gs.players[0].discardPile, ['Cavalry']);
});

test('Tokens zählen nicht (eigene Wege)', async () => {
  const t = await neu(['Cavalry']);
  assert.equal(t.e.ankhotaLoeschtVomBrett(null, 'Leprochaun Token'), false);
});

test('Expedition: Creatures werden gelöscht statt ins Deck gemischt — zählen trotzdem; Flug und Ansturm kommen aus dem Gelöscht-Stapel', async () => {
  const t = await neu(['Cavalry', 'Cannon Tower'], { hand: ['Expedition'] });
  t.e._getCpuTargetResponse = async (ziele) => ziele.map(z => z.id);
  const ctx = { _engine: t.e, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0, cardZone: 'hand', card: { id: 1 }, playedCard: { id: 1 }, attachedHero: t.gs.players[0].heroes[0] };
  await EXP.hooks.onPlay(ctx);
  const ps = t.gs.players[0];
  assert.deepEqual(ps.mainDeck, ['X1', 'X2'], 'nichts im Deck');
  assert.deepEqual(ps.deletedPile.sort(), ['Cannon Tower', 'Cavalry']);
  assert.equal(t.gs._expeditionen[0].n, 2, 'Schaden und Karten zählen beide Creatures');
  assert.deepEqual(t.gs._expeditionen[0].karten.map(k => !!k.geloescht), [true, true]);
  const fluege = t.events.filter(([n, d]) => n === 'play_pile_transfer' && d.from === 'support');
  assert.deepEqual(fluege.map(([, d]) => d.to), ['deleted', 'deleted'], 'Flug ins Gelöscht, nicht ins Deck');

  // Auslösung: die Figuren kommen aus dem Gelöscht-Stapel, solange die Karte dort liegt
  t.events.length = 0;
  t.gs.activePlayer = 0; t.gs.turn = 5;
  t.e._getCpuTargetResponse = undefined;
  t.e.heldenEffektZielwahl = async () => ({ target: { type: 'hero', owner: 1, heroIdx: 0, cardName: 'Gegner' }, negiert: false });
  t.e._fireAttackDeclare = async (q, z, d) => d;
  t.e.actionDrawCards = async () => {};
  ps.deletedPile.splice(ps.deletedPile.indexOf('Cannon Tower'), 1);   // diese Karte ist inzwischen weg (z. B. zurückgeholt)
  await EXP.faelligAbarbeiten(t.e);
  const rams = t.events.filter(([n]) => n === 'play_ram_animation').map(([, d]) => ({ name: d.cardName, pile: d.sourcePile }));
  assert.deepEqual(rams.find(r => r.name === 'Cavalry'), { name: 'Cavalry', pile: 'deleted' });
  assert.deepEqual(rams.find(r => r.name === 'Cannon Tower'), { name: 'Cannon Tower', pile: undefined }, 'nicht mehr im Gelöscht-Stapel → aus dem Deck');
});
