'use strict';
// Spielgestalter 26.12.2026: Unter „You cannot draw cards" warf die CPU mit Frolake am Zugende trotzdem ihre Hand ab. Ohne mögliches Nachziehen
// bleiben die Karten auf der Hand — außer denen, die in der Ablage liegen WOLLEN.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const { _test: cpu, installCpuBrain } = require('../cards/effects/_cpu');
const { loadCardEffect } = require('../cards/effects/_loader');

function neu({ hand, brett = [], deck = Array(20).fill('Fire Bolts'), ablage = [], sperre = null, abilities = [[], [], []], held = 'Held' }) {
  const leer = () => [[], [], []];
  const hs = (n) => [0, 1, 2].map(i => ({ name: i === 0 ? n : null, hp: i === 0 ? 400 : 0, maxHp: 400, atk: 0, baseAtk: 0, statuses: {}, buffs: {} }));
  const sp = (o) => ({ username: 'P', socketId: null, hand: [], heroes: hs('Held'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
    mainDeck: [], potionDeck: [], discardPile: [], deletedPile: [], gold: 0, abilityGivenThisTurn: [false, false, false], ...o });
  const gs = { turn: 5, activePlayer: 0, currentPhase: 5, log: [], players: [
    sp({ username: 'CPU', hand: [...hand], heroes: hs(held), mainDeck: [...deck], discardPile: [...ablage], abilityZones: [abilities, leer(), leer()] }), sp({ username: 'Gegner', mainDeck: ['Fire Bolts'] })] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  abilities.forEach((st, z) => st.forEach(n => e._trackCard(n, 0, 'ability', 0, z)));
  for (const n of hand) e._trackCard(n, 0, 'hand');
  brett.forEach((n, i) => { gs.players[0].supportZones[0][i] = [n]; e._trackCard(n, 0, 'support', 0, i); });
  if (sperre) gs.players[0][sperre] = true;
  e._cpuPlayerIdx = 0;
  installCpuBrain(e);
  return e;
}
const frolakeEnde = async (e) => {
  const inst = e.cardInstances.find(c => c.name === 'Frolake' && c.zone === 'support');
  await loadCardEffect('Frolake').hooks.onTurnEnd({ _engine: e, card: inst, cardOwner: 0, activePlayer: 0 });
  return e.gs.players[0];
};
const HAND = ['Fire Bolts', 'Fireball', 'Coffee', 'Tea', 'Magnetic Potion'];

test('Frolake unter Zieh- oder Hand-Sperre: die CPU behält ihre Hand', async () => {
  for (const sperre of ['drawLocked', 'handLocked']) {
    const ps = await frolakeEnde(neu({ hand: HAND, brett: ['Frolake'], sperre }));
    assert.deepEqual(ps.hand, HAND, sperre);
    assert.deepEqual(ps.discardPile, []);
  }
});

test('Frolake ohne Sperre: tauscht weiter und füllt auf 4 auf', async () => {
  const ps = await frolakeEnde(neu({ hand: HAND, brett: ['Frolake'] }));
  assert.ok(ps.discardPile.length > 0, 'wirft ab');
  assert.ok(ps.hand.length >= 4);
});

test('Frolake: nie so viele abwerfen, dass das Deck beim Auffüllen leer läuft', async () => {
  const e = neu({ hand: HAND.slice(0, 4), brett: ['Frolake'], deck: ['Tea', 'Tea'] });
  let verloren = false; e.onGameOver = () => { verloren = true; };
  const ps = await frolakeEnde(e);
  assert.equal(verloren, false);
  assert.equal(ps.hand.length, 4);
});

test('Sonderfälle unter Sperre: Karten, die in die Ablage wollen, wirft sie trotzdem ab', () => {
  const wahl = (o) => { const e = neu({ sperre: 'drawLocked', ...o }); return cpu.abwurfOhneNachziehen(e, 0, { type: 'forceDiscardCancellable', title: 'Frolake', cancellable: true, nachziehen: { bis: 4 } })?.cardName ?? null; };
  assert.equal(wahl({ hand: ['Fire Bolts', 'Skull Necklace'] }), 'Skull Necklace', 'eigener Abwurf-Effekt');
  assert.equal(wahl({ hand: ['Fire Bolts', 'Grave Worm'] }), 'Grave Worm', 'wirkt aus der Ablage');
  assert.equal(wahl({ hand: ['Grave Worm'], ablage: ['Grave Worm'] }), null, 'die zweite Kopie bringt nichts');
  assert.equal(wahl({ hand: ['Cute Dog'], abilities: [['Summoning Magic'], [], []] }), 'Cute Dog', 'beschwört sich beim Abwurf');
  assert.equal(wahl({ hand: ['Cute Dog'] }), null, 'kein Held kann ihn beschwören');
  assert.equal(wahl({ hand: ['Fire Bolts', 'Cats of the Pharaoh'], brett: ['Frolake'] }), null, 'nur ohne eigene Creatures');
  assert.equal(wahl({ hand: ['Glass of Marbles'] }), null, 'zieht nur — unter der Sperre wertlos');
});

test('Cute Phoenix auf dem Brett: neue Creatures füttern die Ablage, Spells bleiben', () => {
  const pd = { type: 'forceDiscardCancellable', title: 'Frolake', cancellable: true, nachziehen: { bis: 4 } };
  const mit = neu({ hand: ['Fire Bolts', 'Cute Bunny', 'Tea', 'Coffee', 'Fireball', 'Magnetic Potion'], brett: ['Cute Phoenix'], sperre: 'drawLocked' });
  assert.equal(cpu.abwurfOhneNachziehen(mit, 0, pd)?.cardName, 'Cute Bunny');
  const ohne = neu({ hand: ['Fire Bolts', 'Cute Bunny', 'Cute Phoenix'], sperre: 'drawLocked' });
  assert.equal(cpu.abwurfOhneNachziehen(ohne, 0, pd), null, 'Phoenix nur auf der Hand: kein Grund');
});

test('Heinz und Future Tech Drone unter Zieh-Sperre: nichts abwerfen', async () => {
  const h = neu({ hand: ['Tea', 'Tea', 'Coffee'], held: 'Visionary Genius Heinz', sperre: 'drawLocked' });
  const inst = h._trackCard('Visionary Genius Heinz', 0, 'hero', 0, 0);
  await loadCardEffect('Visionary Genius Heinz').onHeroEffect(h._createContext(inst, {}));
  assert.equal(h.gs.players[0].hand.length, 3);
  const d = neu({ hand: ['Tea', 'Coffee'], brett: ['Future Tech Drone'], ablage: ['Future Tech Drone', 'Future Tech Drone'], sperre: 'drawLocked' });
  await loadCardEffect('Future Tech Drone').onCreatureEffect(d._createContext(d.cardInstances.find(c => c.zone === 'support'), {}));
  assert.equal(d.gs.players[0].hand.length, 2);
});

test('Andere Abwürfe bleiben unberührt', () => {
  const e = neu({ hand: ['Tea', 'Coffee'], sperre: 'drawLocked' });
  assert.equal(cpu.abwurfOhneNachziehen(e, 0, { type: 'forceDiscardCancellable', costFor: 'Training', costKind: 'tutor', cancellable: true }), undefined);
  assert.equal(cpu.abwurfOhneNachziehen(e, 0, { type: 'forceDiscard', title: 'x', costKind: 'draw' }), undefined);
});
