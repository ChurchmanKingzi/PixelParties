'use strict';
// Spielgestalter 21.12.2026 (Chaos-Diamond): Die CPU wirkte im ersten Zug Curse aus dem Potion Deck (Pflicht-Wirken) an den eigenen Helden,
// weil alle Gegner unter dem Erstzug-Schutz standen. Regel: Ein rein negativer Effekt verpufft lieber an einem geschützten Gegner (bzw. wird
// abgebrochen), als einen eigenen Helden zu schwächen — außer der Status nützt dem eigenen Helden (Fiona-Muster) oder die CPU hat GELERNT,
// dass ein eigenes Ziel gut ist (Ziel-Prior, Combo-Decks): das gewinnt über die Sperre.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const cpu = require('../cards/effects/_cpu');
const { _test } = cpu;

const FIONA = 'Fiona, the Princess of Blackport';

function neu({ eigene = ['Victorica, the Eternal Empress', 'Chaos-Diamond, the Cracked Keeper', 'Tryse, the Shadow Slayer'], gold = 0 } = {}) {
  const leer = () => [[], [], []];
  const hs = (namen) => namen.map(name => ({ name, hp: 300, maxHp: 300, atk: 50, baseAtk: 50, statuses: {}, buffs: {} }));
  const gs = { turn: 1, activePlayer: 1, currentPhase: 3, log: [], hoptUsed: {}, firstTurnProtectedPlayer: 0, players: [
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs(['Tempeste Moana, the Rain Singer', 'Visionary Genius Heinz', 'Kazena, the Storming Rebel']),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Heal'], discardPile: [], deletedPile: [], areaZone: [], gold: 0 },
    { username: 'CPU', socketId: null, hand: [], heroes: hs(eigene),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Heal'], potionDeck: [], discardPile: [], deletedPile: [], areaZone: [], gold } ] };
  for (const h of gs.players[0].heroes) h.statuses.shielded = true;
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {}; e.showTriggeredEffect = async () => {};
  e._cpuPlayerIdx = 1;
  e._deckProfileCache = [null, null];
  e.actionLog = [];
  return e;
}

// Zielliste wie Curse (`pickAttachmentHost`): eigene Seite zuerst, je Held drei Anhängsel-Plätze und der Held selbst.
function curseZiele(e) {
  const vt = [];
  for (const side of [1, 0]) for (let hi = 0; hi < 3; hi++) {
    for (let s = 0; s < 3; s++) vt.push({ id: `equip-${side}-${hi}-${s}`, type: 'equip', owner: side, heroIdx: hi, slotIdx: s });
    vt.push({ id: `hero-${side}-${hi}`, type: 'hero', owner: side, heroIdx: hi, cardName: e.gs.players[side].heroes[hi].name });
  }
  return vt;
}
const cfg = (extra = {}) => ({ title: 'Curse', description: 'Attach Curse to any Hero.', cancellable: true, exclusiveTypes: true,
  maxPerType: { hero: 1, equip: 1 }, maxTotal: 1, greenSelect: false, appliesStatus: 'cursed', ...extra });
const seite = (vt, ids) => ids.map(id => vt.find(t => t.id === id).owner);

test('Curse, Gegner alle geschützt: abbrechbar → Abbruch, Pflicht-Wahl → verpufft am Gegner, nie die eigene Seite', () => {
  const e = neu();
  const vt = curseZiele(e);
  for (let i = 0; i < 20; i++) {
    assert.deepEqual(_test.cpuPickTargets(e, vt, cfg(), 1), []);
    const pflicht = _test.cpuPickTargets(e, vt, cfg({ cancellable: false }), 1);
    assert.equal(pflicht.length, 1);
    assert.deepEqual(seite(vt, pflicht), [0], `Pflicht-Wahl traf ${pflicht}`);
  }
});

test('CPU-Wrapper: auch ein MCTS-Plan mit eigenem Ziel kommt nicht durch', async () => {
  const e = neu();
  cpu.installCpuBrain(e);
  for (let i = 0; i < 10; i++) {
    e._mctsTargetPlan = [{ kind: 'target', ids: ['equip-1-0-0'] }];
    const a = await e.promptEffectTarget(1, curseZiele(e), cfg({ cancellable: false }));
    assert.ok(Array.isArray(a) && a.length === 1, JSON.stringify(a));
    assert.ok(a[0].includes('-0-'), `eigenes Ziel gewählt: ${a}`);
  }
});

const ANDERE = 'Forbidden Curse of Aging';   // eine rein negative Karte ohne eigene Zielregel
test('Gelernt: bevorzugt der Ziel-Prior der CPU ein eigenes Ziel, gewinnt das über Sperre und MCTS-Plan', async () => {
  const alt = process.env.PP_TRAIN;
  delete process.env.PP_TRAIN;
  try {
    const e = neu();
    cpu.installCpuBrain(e);
    e._deckProfileCache = [null, { targetPriors: { [ANDERE]: { 'side:own': 8, 'side:opp': -6, 'pos:1': 6 } } }];
    for (let i = 0; i < 10; i++) {
      e._mctsTargetPlan = [{ kind: 'target', ids: ['hero-0-1'] }];
      const a = await e.promptEffectTarget(1, curseZiele(e), cfg({ cancellable: false, title: ANDERE }));
      assert.deepEqual(a, ['hero-1-1'], `gelerntes eigenes Ziel verworfen: ${a}`);
    }
    // Gelernt „Gegner": der Plan behält Vorrang wie bisher.
    e._deckProfileCache = [null, { targetPriors: { [ANDERE]: { 'side:own': -12, 'side:opp': 6 } } }];
    e._mctsTargetPlan = [{ kind: 'target', ids: ['hero-0-1'] }];
    assert.deepEqual(await e.promptEffectTarget(1, curseZiele(e), cfg({ cancellable: false, title: ANDERE })), ['hero-0-1']);
  } finally { if (alt != null) process.env.PP_TRAIN = alt; }
});

test('Curse selbst: nie auf einen eigenen Hero, auch wenn ein gelernter Prior oder der MCTS-Plan es will (Spielgestalter 28.12.2026)', async () => {
  const alt = process.env.PP_TRAIN;
  delete process.env.PP_TRAIN;
  try {
    const e = neu();
    cpu.installCpuBrain(e);
    e._deckProfileCache = [null, { targetPriors: { Curse: { 'side:own': 8, 'side:opp': -6, 'pos:1': 6 } } }];
    e._mctsTargetPlan = [{ kind: 'target', ids: ['hero-1-1'] }];
    const vt = curseZiele(e);
    assert.deepEqual(seite(vt, await e.promptEffectTarget(1, vt, cfg({ cancellable: false }))), [0]);
    assert.deepEqual(await e.promptEffectTarget(1, vt, cfg()), [], 'abbrechbar und alle geschützt: die Karte bleibt');
  } finally { if (alt != null) process.env.PP_TRAIN = alt; }
});

test('Ausnahme: nützt der negative Status dem eigenen Helden (Fiona), bleibt er als Ziel erhalten', () => {
  const e = neu({ eigene: [FIONA, 'Chaos-Diamond, the Cracked Keeper', 'Tryse, the Shadow Slayer'] });
  const vt = curseZiele(e);
  const rest = _test.negativOhneEigeneZiele(e, 1, vt, cfg({ appliesStatus: 'poisoned' }));
  const eigene = rest.filter(t => t.owner === 1);
  assert.ok(eigene.length > 0 && eigene.every(t => t.heroIdx === 0), 'nur Fionas Ziele bleiben auf der eigenen Seite');
  assert.equal(rest.filter(t => t.owner === 0).length, 12);
});

test('Ohne negativen Status (Heilung, Schaden, eigene Seite erlaubt) bleibt die Liste unverändert', () => {
  const e = neu();
  const vt = curseZiele(e);
  for (const c of [cfg({ appliesStatus: undefined }), cfg({ baseDamage: 50 }), cfg({ allowOwnSide: true }), cfg({ appliesStatus: 'shielded' })]) {
    assert.equal(_test.negativOhneEigeneZiele(e, 1, vt, c), vt);
  }
});
