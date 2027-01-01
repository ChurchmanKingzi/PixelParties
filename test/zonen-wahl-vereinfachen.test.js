'use strict';
// Zentrale Regel (Spielgestalter 1.1.2027, ersetzt 20.12.2026): die Support Zone wird immer gewählt, außer es gibt nur eine mögliche — die gilt ohne Frage.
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

test('Ein Held, mehrere freie Zonen: der Spieler wählt, alle sind wählbar; die CPU nimmt die linkeste', () => {
  const { e } = neu();
  const frage = { type: 'zonePick', zones: [z(0, 2), z(0, 1), z(0, 0)], cancellable: false };
  const v = e._zonenWahlVereinfachen(0, frage);
  assert.equal(v.auto, undefined);
  assert.equal(v.promptData.zones.length, 3);
  e.isCpuPlayer = (pi) => pi === 0;
  assert.deepEqual(e._zonenWahlVereinfachen(0, frage).auto, { heroIdx: 0, slotIdx: 0 });
});

test('Mehrere Helden zur Wahl: die Abfrage bleibt, ALLE freien Zonen sind wählbar (nicht nur die linkeste)', () => {
  const { e } = neu();
  const v = e._zonenWahlVereinfachen(0, { type: 'zonePick', zones: [z(0, 1), z(0, 2), z(1, 0), z(1, 2)] });
  assert.equal(v.auto, undefined);
  assert.equal(v.promptData.zones.length, 4);
});

test('Nur eine Zone: ohne Frage, die Antwort trägt den Besitzer', () => {
  const { e } = neu();
  const v = e._zonenWahlVereinfachen(0, { type: 'zonePick', zones: [z(0, 2, { owner: 1 })], cancellable: false });
  assert.deepEqual(v.auto, { heroIdx: 0, slotIdx: 2, owner: 1 });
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

test('Nur eine Zone, aber abbrechbar: die Frage bleibt (der Spieler darf noch ablehnen)', () => {
  const { e } = neu();
  const v = e._zonenWahlVereinfachen(0, { type: 'zonePick', zones: [z(0, 1)], cancellable: true });
  assert.equal(v.auto, undefined);
});

test('promptGeneric antwortet ohne Abfrage, wenn es nur eine Zone gibt; `zoneWaehlen` fragt erst ab zwei', async () => {
  const { e } = neu();
  const r = await e.promptGeneric(0, { type: 'zonePick', zones: [z(0, 1)], title: 'X', cancellable: false });
  assert.deepEqual(r, { heroIdx: 0, slotIdx: 1 });
  assert.equal(e.gs.effectPrompt ?? null, null, 'kein Fenster geöffnet');
  const fragen = [];
  e.promptGeneric = async (pi, p) => { fragen.push(p); return { heroIdx: 1, slotIdx: 2 }; };
  assert.equal(await e.platzAmHeldWaehlen(0, 0, 1, [1], 'Bird', 'X'), 1);
  assert.equal(fragen.length, 0);
  assert.equal(await e.platzAmHeldWaehlen(0, 0, 1, [0, 1, 2], 'Bird', 'X'), 2);
  assert.equal(fragen.length, 1);
  assert.equal(fragen[0].cancellable, false);
});

test('Opt-out: zonenWahlBehalten', () => {
  const { e } = neu();
  const v = e._zonenWahlVereinfachen(0, { type: 'zonePick', zones: [z(0, 1), z(0, 2)], zonenWahlBehalten: true });
  assert.equal(v.auto, undefined); assert.equal(v.promptData.zones.length, 2);
});
