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
  e.promptGeneric = async (pi, p) => (p.type === 'zonePick' ? p.zones[0] : null);   // „Welche Support Zone?": die erste freie
  return { e, gs, fragen, antw, gegner: gs.players[1] };
}

test('Baustein: Ziele = je Held alle freien Zonen + der Held; Wahl: Held → linkeste Zone, Zone → genau diese', () => {
  const ziele = Z.zonenZiele(1, [{ heroIdx: 0, heroName: 'A', frei: [1, 2] }, { heroIdx: 2, heroName: 'B', frei: [0] }, { heroIdx: 1, heroName: 'C', frei: [] }]);
  assert.deepEqual(ziele.map(t => t.id), ['equip-1-0-1', 'equip-1-0-2', 'hero-1-0', 'equip-1-2-0', 'hero-1-2']);
  assert.deepEqual(Z.zonenWahl(ziele, ['hero-1-0']), { owner: 1, heroIdx: 0, slotIdx: 1 });
  assert.deepEqual(Z.zonenWahl(ziele, ['equip-1-0-2']), { owner: 1, heroIdx: 0, slotIdx: 2 });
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

// ── Audit 18.12.2026: weitere Karten ──────────────────────────────────────────────────────────────

function eigene({ heroes = 3 } = {}) {
  const t = neu({ heldenGegner: 0 });
  const leer = () => [[], [], []];
  const me = t.gs.players[0];
  me.heroes = [0, 1, 2].map(i => i < heroes ? { name: i === 0 ? 'Rha\'Bi, the Living Skeleton' : 'Idej Lord Daiyo', hp: 500, maxHp: 500, atk: 40, statuses: {} } : { name: null, hp: 0 });
  me.supportZones = [leer(), leer(), leer()];
  return t;
}

test('Idej-Baustein: opts.slot legt in die gewählte freie Zone, sonst die linkeste', async () => {
  const { attachIdejCardToHero } = require('../cards/effects/_idej-shared');
  const t = eigene();
  const inst = await attachIdejCardToHero(t.e, 0, 1, 'Idej Projection', { slot: 2 });
  assert.equal(inst.zoneSlot, 2);
  const inst2 = await attachIdejCardToHero(t.e, 0, 1, 'Idej Projection', { slot: 2 });   // belegt → linkeste
  assert.equal(inst2.zoneSlot, 0);
  const inst3 = await attachIdejCardToHero(t.e, 0, 2, 'Idej Projection');
  assert.equal(inst3.zoneSlot, 0);
});

test('anhaengselUmziehen: opts.zoneSlot = gewählte freie Zone; belegt/fehlt → linkeste freie', async () => {
  const t = neu({ heldenGegner: 2 });
  const spiel = (slot, optionen) => {
    const ps = t.gs.players[1];
    ps.supportZones[0] = [[], [], []]; ps.supportZones[1] = [[], [], []];
    ps.supportZones[0][0] = ['Gathering Storm'];
    const inst = t.e._trackCard('Gathering Storm', 1, 'support', 0, 0);
    return t.e.anhaengselUmziehen(inst, 1, 1, optionen).then(ok => ({ ok, inst, ps }));
  };
  const r = await spiel(0, { zoneSlot: 2 });
  assert.equal(r.ok, true); assert.deepEqual(r.ps.supportZones[1][2], ['Gathering Storm']); assert.deepEqual(r.ps.supportZones[1][0], []);
  t.e.cardInstances = t.e.cardInstances.filter(c => c.name !== 'Gathering Storm');
  const r2 = await spiel(0, {});
  assert.equal(r2.ok, true); assert.deepEqual(r2.ps.supportZones[1][0], ['Gathering Storm'], 'ohne Wahl: linkeste');
});

test('Rha\'Bi: Picker bietet Helden UND freie Zonen der Gegnerhelden; gewählte Zone trägt die verdeckte Karte', async () => {
  const t = neu({ heldenGegner: 2 });
  const me = t.gs.players[0];
  me.heroes[0] = { name: 'Rha\'Bi, the Living Skeleton', hp: 500, maxHp: 500, atk: 40, statuses: {} };
  me.mainDeck = ['Cavalry', 'Cavalry', 'Cavalry', 'Cavalry'];
  t.e._trackCard('Rha\'Bi, the Living Skeleton', 0, 'hero', 0, -1);
  t.gegner.supportZones[1][0] = ['Belegt'];
  t.antw.ziel = (l) => [l.find(x => x.type === 'equip' && x.heroIdx === 1 && x.slotIdx === 2).id];
  const s = loadCardEffect('Rha\'Bi, the Living Skeleton');
  const inst = t.e.cardInstances.find(c => c.zone === 'hero' && c.owner === 0);
  const ctx = t.e._createContext(inst, {});
  ctx.cardHeroIdx = 0;
  await s.onHeroEffect(ctx);
  const f = t.fragen[0];
  assert.equal(f.liste.filter(x => x.type === 'hero').length, 2);
  assert.equal(f.liste.filter(x => x.type === 'equip' && x.heroIdx === 1).length, 2, 'nur die freien Zonen von Held 1');
  assert.equal(f.liste.filter(x => x.type === 'equip' && x.heroIdx === 0).length, 3);
  assert.deepEqual(f.cfg.maxPerType, { hero: 1, equip: 1 });
  assert.equal(t.gegner.supportZones[1][2].length, 1, 'verdeckte Karte in der gewählten Zone');
  assert.deepEqual(t.gegner.supportZones[1][1], []);
});

test('Fern: Wirt ODER freie Zone des Wirts; Heldenklick → linkeste Zone', async () => {
  const t = eigene();
  const s = loadCardEffect('Fern, the Liberated Fairy');
  t.gs.players[0].heroes[0] = { name: 'Fern, the Liberated Fairy', hp: 500, maxHp: 500, atk: 40, statuses: {} };
  t.gs.players[0].supportZones[1][0] = ['Belegt'];
  t.e._trackCard('Fern, the Liberated Fairy', 0, 'hero', 0, -1);
  t.antw.ziel = (l) => [l.find(x => x.type === 'equip' && x.heroIdx === 2 && x.slotIdx === 1).id];
  const inst = t.e.cardInstances.find(c => c.zone === 'hero' && c.owner === 0 && c.name === 'Fern, the Liberated Fairy');
  const ctx = t.e._createContext(inst, {});
  ctx.cardHeroIdx = 0; ctx.cardZone = 'hero'; ctx.attachedHero = t.gs.players[0].heroes[0];
  await s.onHeroEffect(ctx);
  const f = t.fragen[0];
  assert.equal(f.liste.filter(x => x.type === 'hero').length, 2);
  assert.equal(f.liste.filter(x => x.type === 'equip' && x.heroIdx === 1).length, 2);
  assert.deepEqual(t.gs.players[0].supportZones[2][1], ['Fern, the Liberated Fairy']);
});
