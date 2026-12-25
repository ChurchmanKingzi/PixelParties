'use strict';
// White Dragoneer: Opfer-Summon (nur ein „Dragonegg", auch frisch beschworen), Deck-Suche ohne Kopie des geopferten Eis,
// Karte ziehen, wenn der Dragoneer geopfert wird, um eine „Drago"-Kreatur zu beschwören.
// Echte Engine: `_payCreatureSummonCost` + `summonCreatureWithHooks` (derselbe Weg wie der Server).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/white-dragoneer');
const T = require('../cards/effects/_teocuilatl-shared');

const CARD = 'White Dragoneer';
const cards = () => (require('../data/cards.json').cards || require('../data/cards.json'));
const karte = (n) => cards().find(c => c.name === n);

function neu({ brett = [], deck = [], hand = [CARD], turn = 5 } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 1 ? { name: `${pre}${i}`, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: null, hand: [...hand], heroes: hs('I', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: [...deck], discardPile: [], deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs('G', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []],
      mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  gs.players[0].abilityZones[0][0] = ['Destruction Magic'];
  gs.players[0].abilityZones[0][1] = ['Summoning Magic'];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = 0;
  e.performKettenfenster = async () => ({ negated: false });
  e._trackCard('I0', 0, 'hero', 0);
  const fragen = [];
  const antw = { galerie: null, confirm: true };
  e.promptGeneric = async (pi, d) => {
    fragen.push(d);
    if (d.type === 'confirm') return { confirmed: antw.confirm };
    if (d.type === 'cardGallery') return antw.galerie ? { cardName: antw.galerie } : { cancelled: true };
    return { cancelled: true };
  };
  const wahlen = { name: null };
  e._getCpuTargetResponse = async (ziele) => {
    const z = (wahlen.name ? ziele.find(x => (x.cardName || x.cardInstance?.name) === wahlen.name) : null) || ziele[0];
    return z ? [z.id] : [];
  };
  const inst = brett.map((b, i) => {
    const n = typeof b === 'string' ? b : b.name;
    gs.players[0].supportZones[0][i] = [n];
    const c = e._trackCard(n, 0, 'support', 0, i);
    c.turnPlayed = (typeof b === 'object' && b.turn != null) ? b.turn : turn - 1;
    return c;
  });
  return { e, gs, ps: gs.players[0], inst, fragen, antw, wahlen };
}

async function beschwoere(t, slot, { sonderfall = true } = {}) {
  const e = t.e;
  const extras = { isInherentAction: sonderfall, _isNormalSummon: false };
  const ok = await e._payCreatureSummonCost(CARD, 0, 0, extras, slot);
  if (!ok) return null;
  const hi = t.ps.hand.indexOf(CARD);
  if (hi >= 0) t.ps.hand.splice(hi, 1);
  return await e.summonCreatureWithHooks(CARD, 0, 0, slot, { hookExtras: extras, controller: 0 });
}

const EIER = ['Icy Dragonegg', 'Flaming Dragonegg', 'Shimmering Dragonegg'];

test('Kartendaten: Creature, Lv1, 50 HP, Schulen, Drago, MBS1, Skript-Vertrag', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Creature'); assert.equal(k.level, 1); assert.equal(k.hp, 50);
  assert.equal(k.spellSchool1, 'Destruction Magic'); assert.equal(k.spellSchool2, 'Summoning Magic');
  assert.equal(k.archetype, 'Drago'); assert.equal(k.setID, 'PP MBS1');
  assert.match(k.effect, /sacrifice a "Dragonegg" Creature you control to summon this Creature as an additional Action/);
  assert.deepEqual(S.activeIn, ['hand', 'support']);
  assert.equal(typeof S.paySummonCost, 'function');
  assert.equal(typeof S.hooks.onPlay, 'function');
  assert.equal(typeof S.hooks.onCreatureSacrificed, 'function');
});

test('Tribut: nur Dragonegg-Kreaturen, auch im selben Zug beschworen; andere Kreaturen nicht', () => {
  const t = neu({ brett: ['Loyal Rottweiler', { name: EIER[0], turn: 5 }] });
  assert.equal(T.hasTribute(t.e, 0, CARD), true, 'frisches Ei zählt');
  const slots = T.sacrificeableSlots(t.e, 0, CARD).map(s => s.slotIdx);
  assert.deepEqual(slots, [1], 'nur das Ei, nicht der Rottweiler');
  const t2 = neu({ brett: ['Loyal Rottweiler'] });
  assert.equal(T.hasTribute(t2.e, 0, CARD), false);
  // Standardrichtlinie der anderen Teocuilatl-Karten bleibt: im selben Zug beschworene Kreaturen sind kein Tribut.
  const t3 = neu({ brett: [{ name: 'Loyal Rottweiler', turn: 5 }] });
  assert.equal(T.hasTribute(t3.e, 0, 'Archer of Teocuilatl'), false);
  assert.equal(T.hasTribute(t3.e, 0), false);
  const t4 = neu({ brett: ['Loyal Rottweiler'] });
  assert.equal(T.hasTribute(t4.e, 0, 'Archer of Teocuilatl'), true);
});

test('Opfer-Summon: Ei wird geopfert, Dragoneer landet; Deck-Suche bietet keine Kopie des geopferten Eis', async () => {
  const t = neu({ brett: [{ name: EIER[0], turn: 5 }], deck: [EIER[0], EIER[0], EIER[1], 'Loyal Rottweiler'] });
  t.wahlen.name = EIER[0];
  t.antw.galerie = EIER[1];
  const r = await beschwoere(t, 1);
  assert.ok(r && r.inst, 'Dragoneer beschworen');
  assert.equal(t.e.cardInstances.filter(c => c.name === EIER[0] && c.zone === 'support').length, 0, 'Ei geopfert');
  assert.ok(t.ps.discardPile.includes(EIER[0]));
  const gal = t.fragen.find(f => f.type === 'cardGallery');
  assert.ok(gal, 'Galerie geöffnet');
  assert.deepEqual(gal.cards.map(c => c.name), [EIER[1]], 'nur andere Eier, keine Kopie des geopferten');
  assert.ok(t.ps.hand.includes(EIER[1]), 'Ei kam auf die Hand');
  assert.equal(t.ps.mainDeck.includes(EIER[1]), false);
  assert.equal(t.ps._whiteDragoneerOpfer, undefined, 'Merker geräumt');
});

test('Nur ein Ei im Deck, und zwar eine Kopie des geopferten: Effekt verpufft ohne Karte', async () => {
  const t = neu({ brett: [EIER[0]], deck: [EIER[0], 'Loyal Rottweiler'] });
  const r = await beschwoere(t, 0);
  assert.ok(r && r.inst);
  assert.equal(t.fragen.filter(f => f.type === 'cardGallery').length, 0);
  assert.equal(t.ps.hand.includes(EIER[0]), false);
  assert.ok(t.ps.mainDeck.includes(EIER[0]));
});

test('Abbruch der Galerie: nichts kommt auf die Hand', async () => {
  const t = neu({ brett: [EIER[0]], deck: [EIER[1], EIER[2]] });
  t.antw.galerie = null;
  const r = await beschwoere(t, 0);
  assert.ok(r && r.inst);
  assert.deepEqual(t.ps.mainDeck.sort(), [EIER[1], EIER[2]].sort());
  assert.equal(t.ps.hand.length, 0);
});

test('Ohne Opfer (normal beschworen): jede Dragonegg-Kreatur im Deck darf geholt werden', async () => {
  const t = neu({ brett: [], deck: [EIER[0], EIER[1], 'Loyal Rottweiler'] });
  t.antw.galerie = EIER[0];
  const r = await beschwoere(t, 0, { sonderfall: false });
  assert.ok(r && r.inst);
  const gal = t.fragen.find(f => f.type === 'cardGallery');
  assert.deepEqual(gal.cards.map(c => c.name).sort(), [EIER[0], EIER[1]].sort());
  assert.ok(t.ps.hand.includes(EIER[0]));
});

test('Wird der Dragoneer geopfert, um eine „Drago"-Kreatur zu beschwören: 1 Karte ziehen', async () => {
  const t = neu({ brett: [CARD], deck: ['X1', 'X2'], hand: [] });
  const dr = t.inst[0];
  const vorher = t.ps.hand.length;
  t.e._beforeSummonInFlight = { cardName: 'Red Dragoneer', playerIdx: 0, turn: t.e.gs.turn };   // das Opfer zahlt gerade diese Beschwörung
  assert.equal(await t.e.opfereKreatur(dr, { name: 'Red Dragoneer', owner: 0, heroIdx: 0 }), true);   // echtes Opfer: gezogen wird erst, wenn er wirklich weg ist
  assert.equal(t.ps.hand.length, vorher + 1);
});

test('Geopfert für den EFFEKT einer „Drago"-Kreatur (Green Dragoneer), nicht für eine Beschwörung: nichts ziehen', async () => {
  const t = neu({ brett: [CARD], deck: ['X1', 'X2'], hand: [] });
  assert.equal(await t.e.opfereKreatur(t.inst[0], { name: 'Green Dragoneer', owner: 0, heroIdx: 0 }), true);
  assert.equal(t.ps.hand.length, 0);
});

test('Geopfert für eine Nicht-Drago-Kreatur oder fremdes Opfer: nichts ziehen', async () => {
  const t = neu({ brett: [CARD], deck: ['X1', 'X2'], hand: [] });
  const dr = t.inst[0];
  t.e._beforeSummonInFlight = { cardName: 'Archer of Teocuilatl', playerIdx: 0, turn: t.e.gs.turn };
  await t.e.runHooks('onCreatureSacrificed', {
    creature: dr, cardName: CARD, owner: 0, heroIdx: 0, zoneSlot: 0,
    source: { name: 'Archer of Teocuilatl', owner: 0, heroIdx: 0 }, _skipReactionCheck: true,
  });
  assert.equal(t.ps.hand.length, 0, 'Archer ist keine Drago-Kreatur');
  delete t.e._beforeSummonInFlight;
  await t.e.runHooks('onCreatureSacrificed', {
    creature: dr, cardName: CARD, owner: 0, heroIdx: 0, zoneSlot: 0,
    source: { name: 'Fireball', owner: 0, heroIdx: 0 }, _skipReactionCheck: true,
  });
  assert.equal(t.ps.hand.length, 0, 'ein Zauber ist keine Kreatur');
});

test('Anderes Opfer (nicht der Dragoneer selbst) löst das Ziehen nicht aus', async () => {
  const t = neu({ brett: [CARD, EIER[0]], deck: ['X1', 'X2'], hand: [] });
  t.e._beforeSummonInFlight = { cardName: 'Red Dragoneer', playerIdx: 0, turn: t.e.gs.turn };
  await t.e.runHooks('onCreatureSacrificed', {
    creature: t.inst[1], cardName: EIER[0], owner: 0, heroIdx: 0, zoneSlot: 1,
    source: { name: 'Red Dragoneer', owner: 0, heroIdx: 0 }, _skipReactionCheck: true,
  });
  assert.equal(t.ps.hand.length, 0);
});

test('Tausch-Weg (Dragoneer auf das belegte Ei-Feld): der Todeseffekt des geopferten Eis feuert (Shimmering: +8 Gold)', async () => {
  const t = neu({ brett: [{ name: 'Shimmering Dragonegg', turn: 5 }], deck: [EIER[0]] });
  t.antw.galerie = EIER[0];
  t.ps._requestedBouncePlaceSlot = { heroIdx: 0, slotIdx: 0, heroOwner: 0 };
  const r = await beschwoere(t, 0);
  assert.ok(r && r.inst, 'Dragoneer beschworen');
  assert.equal(t.ps.gold, 8, 'Gold vom Todeseffekt des Eis');
  assert.ok(t.ps.discardPile.includes('Shimmering Dragonegg'));
  assert.equal(t.e.cardInstances.filter(c => c.name === 'Shimmering Dragonegg' && c.zone !== 'discard').length, 0, 'Ei liegt nur noch in der Ablage (wie jedes Opfer)');
  assert.ok(t.ps.hand.includes(EIER[0]), 'Suche lief danach trotzdem');
});

test('Tausch-Weg: Icy Dragonegg bietet seine Zielwahl (Freeze) an', async () => {
  const t = neu({ brett: [{ name: EIER[0], turn: 5 }], deck: [EIER[1]] });
  t.antw.galerie = EIER[1];
  t.ps._requestedBouncePlaceSlot = { heroIdx: 0, slotIdx: 0, heroOwner: 0 };
  let zielfragen = 0;
  const alt = t.e._getCpuTargetResponse;
  t.e._getCpuTargetResponse = async (ziele, ...a) => { zielfragen++; return alt(ziele, ...a); };
  const r = await beschwoere(t, 0);
  assert.ok(r && r.inst);
  assert.ok(zielfragen >= 1, 'Zielwahl des Eis wurde geöffnet');
  const frozen = t.gs.players[1].heroes.some(h => h.statuses?.frozen) || t.e.cardInstances.some(c => c.counters?.frozen);
  assert.ok(frozen, 'das gewählte Ziel ist eingefroren');
});

test('Gegnerrunde: ein im Tausch geopfertes Ei löst weiterhin nichts aus (Ruling: nur eigene Runde)', async () => {
  const t = neu({ brett: [{ name: 'Shimmering Dragonegg', turn: 5 }], deck: [] });
  t.gs.activePlayer = 1;
  t.ps._requestedBouncePlaceSlot = { heroIdx: 0, slotIdx: 0, heroOwner: 0 };
  await beschwoere(t, 0);
  assert.equal(t.ps.gold, 0);
});

// ★ 15.12.2026 (Demonic Invasion): die Opfer-Beschwörung öffnet das On-Summon-Fenster (`onCreatureSummoned`) mit dem Zähler „vorher beschworen" — auch im Tausch-Weg (Dragoneer auf das Ei-Feld).
for (const [name, tausch] of [['Tausch-Weg', true], ['Sonderfall im freien Feld', false]]) {
  test(`${name}: On-Summon-Fenster öffnet, Zähler kennt das zuvor beschworene Ei`, async () => {
    const t = neu({ brett: [{ name: 'Shimmering Dragonegg', turn: 5 }, ...(tausch ? [] : [])], deck: [EIER[0]] });
    const fenster = [];
    const orig = t.e.runHooks.bind(t.e);
    t.e.runHooks = async (h, c) => { if (h === 'onCreatureSummoned') fenster.push({ vorher: c.vorher, name: c.cardName }); return orig(h, c); };
    // Das Ei wurde "gerade eben" beschworen (Zähler: 1 Kreatur in diesem Zug)
    await orig('onCardEnterZone', { _engine: t.e, toZone: 'support', enteringCard: t.inst[0], cardOwner: 0, _skipReactionCheck: true });
    t.antw.galerie = EIER[0];
    if (tausch) t.ps._requestedBouncePlaceSlot = { heroIdx: 0, slotIdx: 0, heroOwner: 0 };
    const r = await beschwoere(t, tausch ? 0 : 1);
    assert.ok(r && r.inst, 'Dragoneer beschworen');
    const f = fenster.find(x => x.name === CARD);
    assert.ok(f, 'Fenster für den Dragoneer geöffnet');
    assert.equal(f.vorher, 1, 'das Ei zählt als zuvor beschworen');
  });
}
