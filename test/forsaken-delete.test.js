'use strict';
// Madaga (Forsaken): Karten, die in die Ablage kämen, werden gelöscht — auch Abwürfe von der Hand (Navigation …), unabhängig davon, in welcher Reihenfolge
// die Ablage-Überlagerung (Verfolgung/Umleitung) angelegt wird, und auch nach dem Zurückspulen eines Schnappschusses. Der Flug zeigt den Gelöscht-Stapel.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine, CardInstance } = require('../cards/effects/_engine');

function neu() {
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: 's0', hand: ['Fireball', 'Fireball', 'Ice'], heroes: [{ hp: 10, name: 'H1' }], mainDeck: ['x'], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: 's1', hand: [], heroes: [{ hp: 7, name: 'H2' }], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  const gesendet = [];
  e.io = { to: () => ({ emit: (ev, d) => gesendet.push([ev, d]) }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._paceHandDiscard = async () => {};
  for (const n of gs.players[0].hand) e.cardInstances.push(new CardInstance(n, 0, 'hand'));
  return { e, gs, gesendet };
}

for (const variante of ['nur Debuff', 'Verfolgung vor dem Debuff', 'Verfolgung nach dem Debuff', 'nach restore()']) {
  test(`Forsaken: Handabwurf wird gelöscht (${variante})`, async () => {
    const { e, gs, gesendet } = neu();
    if (variante === 'Verfolgung vor dem Debuff') e._ablageVerfolgen(0);
    e.enableDiscardToDelete(0);
    if (variante === 'Verfolgung nach dem Debuff') e._ablageVerfolgen(0);
    if (variante === 'nach restore()') e.restore(e.snapshot());
    await e.actionDiscardHandCard(0, 'Fireball', 0, { source: 'Navigation', _noGlow: true });
    assert.deepEqual(gs.players[0].discardPile, []);
    assert.deepEqual(gs.players[0].deletedPile, ['Fireball']);
    const flug = gesendet.find(([ev]) => ev === 'play_pile_transfer');
    assert.equal(flug && flug[1].to, 'deleted', 'der Flug endet im Gelöscht-Stapel');
  });
}

test('Forsaken endet mit dem Zug: danach landet der Abwurf wieder in der Ablage', async () => {
  const { e, gs } = neu();
  e.enableDiscardToDelete(0);
  e.disableDiscardToDelete(0);
  await e.actionDiscardHandCard(0, 'Ice', 2, { source: 'Navigation', _noGlow: true });
  assert.deepEqual(gs.players[0].discardPile, ['Ice']);
  assert.deepEqual(gs.players[0].deletedPile, []);
});

// Gathering Storm: die CPU (Wählender) muss `minRequired` Ziele wählen; die Karten-Antwort wird für `kind: 'effectTarget'` (so ruft die Engine sie auf) gegeben.
test('Gathering Storm: cpuResponse antwortet auf effectTarget mit allen geforderten Zielen', () => {
  const storm = require('../cards/effects/gathering-storm');
  const eng = { gs: { players: [{ heroes: [] }, { heroes: [{ hp: 60 }, { hp: 400 }, { hp: 500 }] }] }, _getCardDB: () => ({}), cardInstances: [] };
  const valid = [0, 1, 2].map(i => ({ id: `hero-1-${i}`, type: 'hero', owner: 1, heroIdx: i, cardName: 'H' + i }));
  const ids = storm.cpuResponse(eng, 'effectTarget', { validTargets: valid, config: { damage: 70, minRequired: 3, maxTotal: 3 } });
  assert.equal(ids.length, 3);
  assert.equal(new Set(ids).size, 3);
});
