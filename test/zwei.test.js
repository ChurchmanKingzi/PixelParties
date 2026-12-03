'use strict';
// Zwei, the Lucky Thief: Rückgabe/Löschung der geborgten Ability am Ende des nächsten Gegnerzuges (`_zwei-shared.js`) — Engine-Attrappe.
const test = require('node:test');
const assert = require('node:assert/strict');
const Z = require('../cards/effects/_zwei-shared');

function aufbau({ heroHp = 100, ort = { art: 'ability', slot: 0 } } = {}) {
  const log = { geloescht: [], belegt: [], entfernt: [], events: [] };
  const traeger = { id: 7, name: 'Performance', zone: 'ability', owner: 0, heroIdx: 0, zoneSlot: 0, counters: {} };
  const eintrag = { id: 'e1', name: 'Fighting', basis: 'Fighting', stapelBesitzer: 1, seite: 1, heroIdx: 0, zoneKind: 'ability', slotIdx: 0, heroName: 'Nao', zugspieler: 1, armedOnTurn: 1, traegerId: 7, nehmer: 0 };
  traeger.counters.zweiLeihe = eintrag;
  const gs = { turn: 2, activePlayer: 1, _zweiLeihen: [eintrag], players: [{ heroes: [{ name: 'Zwei, the Lucky Thief', hp: 400 }] }, { heroes: [{ name: 'Nao', hp: heroHp }] }] };
  const engine = {
    gs, cardInstances: [traeger],
    abilityZielOrt: () => ort, physicalSide: (i) => i.owner,
    _broadcastEvent: (n, d) => log.events.push([n, d.type || d.to]), _delay: async () => {}, sync() {}, log() {},
    runHooks: async () => {}, _removeCardFromState: (i) => log.entfernt.push(i.id), _untrackCard() { engine.cardInstances.length = 0; },
    legeInStapel: (pi, pile, name) => log.geloescht.push([pi, pile, name]),
    abilityOrtBelegen: (s, h, n) => { log.belegt.push([s, h, n]); return { counters: {} }; }, abilityOrtHooks: async () => {},
  };
  return { engine, log, gs };
}

test('Zwei: am Ende des nächsten Gegnerzuges kehrt die Ability zurück', async () => {
  const { engine, log, gs } = aufbau();
  await Z.faelligAbarbeiten(engine);
  assert.deepEqual(log.belegt, [[1, 0, 'Fighting']]);
  assert.deepEqual(log.geloescht, []);
  assert.equal(gs._zweiLeihen.length, 0);
  assert.deepEqual(log.entfernt, [7]);
});

test('Zwei: nicht im Zug der Entstehung und nicht am Ende des eigenen Zuges', async () => {
  const a = aufbau(); a.gs.turn = 1;
  await Z.faelligAbarbeiten(a.engine);
  assert.equal(a.gs._zweiLeihen.length, 1);
  const b = aufbau(); b.gs.activePlayer = 0;
  await Z.faelligAbarbeiten(b.engine);
  assert.equal(b.gs._zweiLeihen.length, 1);
});

test('Zwei: Stapel schon auf Level 3 → die Ability wird gelöscht', async () => {
  const { engine, log } = aufbau({ ort: null });
  await Z.faelligAbarbeiten(engine);
  assert.deepEqual(log.geloescht, [[1, 'deleted', 'Fighting']]);
  assert.deepEqual(log.belegt, []);
});

test('Zwei: besiegter Held → die Ability wird gelöscht', async () => {
  const { engine, log } = aufbau({ heroHp: 0 });
  await Z.faelligAbarbeiten(engine);
  assert.deepEqual(log.geloescht, [[1, 'deleted', 'Fighting']]);
});
