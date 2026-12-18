'use strict';
// „Held ODER freie Support Zone" als Ziel (Spielgestalter 18.12.2026): Mummy Maker Machine, Mummy Token und Boulder in a Bottle bieten neben den Helden
// auch jede freie Support Zone der wählbaren Helden an; ein Held nimmt seine linkeste freie Zone, ein Held allein wird ohne Fenster belegt.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');
const Z = require('../cards/effects/_zonen-ziele-shared');

function neu({ heldenGegner = 2, belegt = {} } = {}) {
  const leer = () => [[], [], []];
  const held = (i, n) => i < n ? { name: 'G' + i, hp: 300, maxHp: 300, atk: 40, statuses: {} } : { name: null, hp: 0 };
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], mainDeck: ['x'], potionDeck: [], discardPile: [], deletedPile: [], heroes: [held(0, 1), held(1, 0), held(2, 0)],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: [], mainDeck: [], potionDeck: [], discardPile: [], deletedPile: [], heroes: [held(0, heldenGegner), held(1, heldenGegner), held(2, heldenGegner)],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  for (const [k, v] of Object.entries(belegt)) { const [h, s] = k.split('-').map(Number); gs.players[1].supportZones[h][s] = [v]; }
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e._trackCard('G0', 0, 'hero', 0, -1);
  const fragen = [];
  const antw = { ziel: (l) => [l[0].id] };
  e.promptEffectTarget = async (pi, liste, cfg) => { fragen.push({ liste, cfg }); return antw.ziel(liste); };
  return { e, gs, fragen, antw, gegner: gs.players[1] };
}

test('Baustein: Ziele = je Held alle freien Zonen + der Held; Wahl: Held → linkeste Zone, Zone → genau diese', () => {
  const ziele = Z.zonenZiele(1, [{ heroIdx: 0, heroName: 'A', frei: [1, 2] }, { heroIdx: 2, heroName: 'B', frei: [0] }, { heroIdx: 1, heroName: 'C', frei: [] }]);
  assert.deepEqual(ziele.map(t => t.id), ['equip-1-0-1', 'equip-1-0-2', 'hero-1-0', 'equip-1-2-0', 'hero-1-2']);
  assert.deepEqual(Z.zonenWahl(ziele, ['hero-1-0']), { heroIdx: 0, slotIdx: 1 });
  assert.deepEqual(Z.zonenWahl(ziele, ['equip-1-0-2']), { heroIdx: 0, slotIdx: 2 });
  assert.equal(Z.zonenWahl(ziele, []), null);
  assert.deepEqual(Z.ZONEN_CONFIG.maxPerType, { hero: 1, equip: 1 });
});

for (const [name, aufruf] of [
  ['Mummy Maker Machine', async (t) => loadCardEffect('Mummy Maker Machine').onSurpriseActivate({ _engine: t.e, cardOwner: 0 }, { activatorIdx: 1, heroIdx: 0 })],
  ['Mummy Token', async (t) => loadCardEffect('Mummy Token').onHeroEffect({ _engine: t.e, cardOwner: 0 })],
]) {
  test(`${name}: Held- UND Zonenziele, gewählte freie Zone wird belegt`, async () => {
    const t = neu({ belegt: { '0-0': 'Belegt' } });
    t.antw.ziel = (l) => [l.find(x => x.type === 'equip' && x.heroIdx === 1 && x.slotIdx === 2).id];
    await aufruf(t);
    const f = t.fragen[0];
    assert.equal(f.liste.filter(x => x.type === 'hero').length, 2);
    assert.equal(f.liste.filter(x => x.type === 'equip' && x.heroIdx === 0).length, 2, 'Held 0: nur die zwei freien Zonen');
    assert.equal(f.liste.filter(x => x.type === 'equip' && x.heroIdx === 1).length, 3);
    assert.deepEqual(f.cfg.maxPerType, { hero: 1, equip: 1 });
    assert.deepEqual(t.gegner.supportZones[1][2], ['Mummy Token']);
    assert.deepEqual(t.gegner.supportZones[1][0], []);
  });
  test(`${name}: Heldenklick → linkeste freie Zone; ein einziger Held → ohne Fenster`, async () => {
    const t = neu({ belegt: { '0-0': 'Belegt' } });
    t.antw.ziel = (l) => [l.find(x => x.type === 'hero' && x.heroIdx === 0).id];
    await aufruf(t);
    assert.deepEqual(t.gegner.supportZones[0][1], ['Mummy Token']);
    const u = neu({ heldenGegner: 1 });
    await aufruf(u);
    assert.equal(u.fragen.length, 0);
    assert.deepEqual(u.gegner.supportZones[0][0], ['Mummy Token']);
  });
}

test('Boulder in a Bottle: Zonenziele für Menschen (CPU nur Helden); gewählte Zone ist der Landeplatz, alle freien werden blockiert', async () => {
  const t = neu({ heldenGegner: 1 });
  const s = loadCardEffect('Boulder in a Bottle');
  const alle = s.getValidTargets(t.gs, 0);
  assert.equal(alle.filter(x => x.type === 'hero').length, 1); assert.equal(alle.filter(x => x.type === 'equip').length, 3);
  assert.deepEqual(s.targetingConfig.maxPerType, { hero: 1, equip: 1 });
  t.e.isCpuPlayer = () => true;
  assert.ok(s.getValidTargets(t.gs, 0).every(x => x.type === 'hero'), 'CPU: nur Heldenziele');
  t.e.isCpuPlayer = () => false;
  // Zone 2 gewählt → der Fels liegt in Zone 2 (sonst: Mitte bei drei freien Zonen)
  await s.resolve(t.e, 0, ['equip-1-0-2'], alle);
  const inst = t.e.cardInstances.find(c => c.name === 'Boulder in a Bottle' && c.zone === 'support');
  assert.equal(inst.zoneSlot, 2);
  const t2 = neu({ heldenGegner: 1 });
  await s.resolve(t2.e, 0, ['hero-1-0'], s.getValidTargets(t2.gs, 0));
  assert.equal(t2.e.cardInstances.find(c => c.name === 'Boulder in a Bottle' && c.zone === 'support').zoneSlot, 1, 'Heldenklick: üblicher Landeplatz (Mitte)');
});
