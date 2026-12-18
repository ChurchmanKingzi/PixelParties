'use strict';
// Zentrale Regel (Spielgestalter 20.12.2026): zwischen freien Support Zones DESSELBEN Helden wird nicht gewählt — die linkeste freie gilt.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');

function neu() {
  const leer = () => [[], [], []];
  const hs = (p) => [0, 1, 2].map(i => ({ name: `${p}${i}`, hp: 400, maxHp: 400, atk: 40, statuses: {} }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'A', socketId: 's1', hand: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: hs('A'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'B', socketId: 's2', hand: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: hs('B'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.sync = () => {}; e._delay = async () => {};
  return { e, gs };
}
const z = (heroIdx, slotIdx, extra = {}) => ({ heroIdx, slotIdx, label: `${heroIdx}-${slotIdx}`, ...extra });

test('Ein Held, mehrere freie Zonen: keine Abfrage, die linkeste gilt', () => {
  const { e } = neu();
  const v = e._zonenWahlVereinfachen(0, { type: 'zonePick', zones: [z(0, 2), z(0, 1), z(0, 0)], cancellable: false });
  assert.deepEqual(v.auto, { heroIdx: 0, slotIdx: 0 });
});

test('Mehrere Helden zur Wahl: die Abfrage bleibt, ALLE freien Zonen sind wählbar (nicht nur die linkeste)', () => {
  const { e } = neu();
  const v = e._zonenWahlVereinfachen(0, { type: 'zonePick', zones: [z(0, 1), z(0, 2), z(1, 0), z(1, 2)] });
  assert.equal(v.auto, undefined);
  assert.equal(v.promptData.zones.length, 4);
});

test('Gegnerseite (`owner`) gilt als eigene Gruppe, die Antwort trägt den Besitzer', () => {
  const { e } = neu();
  const v = e._zonenWahlVereinfachen(0, { type: 'zonePick', zones: [z(0, 2, { owner: 1 }), z(0, 0, { owner: 1 })] });
  assert.deepEqual(v.auto, { heroIdx: 0, slotIdx: 0, owner: 1 });
});

test('Alice: bestehender Stack (`shared`) → Wahl MUSS bleiben, mit Stack UND allen freien Zonen', async () => {
  const { e, gs } = neu();
  gs.players[0].supportZones[0][2] = ['Gleichnamig'];
  const zonen = [z(0, 2, { shared: true }), z(0, 0), z(0, 1)];
  const v = e._zonenWahlVereinfachen(0, { type: 'zonePick', zones: zonen });
  assert.equal(v.auto, undefined);
  assert.equal(v.promptData.zones.length, 3);
  const w = e._zonenWahlVereinfachen(0, { type: 'zonePick', zones: [z(0, 2, { shared: true }), z(0, 1)] });
  assert.equal(w.promptData.zones.length, 2, 'auch bei nur einer freien Zone neben dem Stack: echte Wahl');
});

test('Liegt eine Karte in der Gruppe (Wahl einer KARTE dort): unberührt', () => {
  const { e, gs } = neu();
  gs.players[0].supportZones[0][0] = ['Ausruestung'];
  const zonen = [z(0, 0), z(0, 1)];
  const v = e._zonenWahlVereinfachen(0, { type: 'zonePick', zones: zonen, heroShortcut: false });
  assert.equal(v.auto, undefined);
  assert.equal(v.promptData.zones.length, 2);
});

test('Nur eine Zone von Anfang an: unverändert (der Aufrufer entscheidet über die Abfrage)', () => {
  const { e } = neu();
  const v = e._zonenWahlVereinfachen(0, { type: 'zonePick', zones: [z(0, 1)], cancellable: true });
  assert.equal(v.auto, undefined);
});

test('promptGeneric antwortet ohne Abfrage, wenn nur noch eine Zone übrig bleibt', async () => {
  const { e } = neu();
  const r = await e.promptGeneric(0, { type: 'zonePick', zones: [z(0, 1), z(0, 2)], title: 'X', cancellable: true });
  assert.deepEqual(r, { heroIdx: 0, slotIdx: 1 });
  assert.equal(e.gs.effectPrompt ?? null, null, 'kein Fenster geöffnet');
});

test('Opt-out: zonenWahlBehalten', () => {
  const { e } = neu();
  const v = e._zonenWahlVereinfachen(0, { type: 'zonePick', zones: [z(0, 1), z(0, 2)], zonenWahlBehalten: true });
  assert.equal(v.auto, undefined); assert.equal(v.promptData.zones.length, 2);
});
