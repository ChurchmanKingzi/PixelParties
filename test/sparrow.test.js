'use strict';
// Sparrow, the Bumbling Buffoon: keine Aufstufung durch Kopien (Engine-Sperre), Tränke als Ability-Kopien (höchstens 2× je Zug), Abgang vom Brett löscht den Trank — echte Engine.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/sparrow-the-bumbling-buffoon');

const NAME = 'Sparrow, the Bumbling Buffoon';

function neu({ ab = [['Alchemy'], ['Stealth'], []], held = NAME } = {}) {
  const leer = () => [[], [], []];
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: 's0', hand: [], heroes: [{ name: held, hp: 400, maxHp: 400, atk: 60, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [ab, leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['x'], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: 's1', hand: [], heroes: [{ name: 'Gegner', hp: 300, statuses: {} }], abilityZones: [leer()], supportZones: [leer()], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  const events = [];
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._paceHandDiscard = async () => {};
  e._broadcastEvent = (n, d) => events.push([n, d]);
  // vorhandene Abilities als getrackte Instanzen anlegen
  gs.players[0].abilityZones[0] = [[], [], []];
  ab.forEach((namen, z) => namen.forEach(n => e.abilityOrtBelegen(0, 0, n, { art: 'ability', slot: z })));
  return { e, gs, events };
}

test('Sperre: eine zweite Kopie einer vorhandenen Ability kommt nicht an Sparrow, eine NEUE Ability schon', () => {
  const { e } = neu({ ab: [['Alchemy'], [], []] });
  assert.equal(e.abilityZielOrt(0, 0, 'Alchemy'), null);
  assert.deepEqual(e.abilityZielOrte(0, 0, 'Alchemy'), []);
  assert.equal(e.abilityZielZone(0, 0, 'Alchemy'), -1);
  assert.equal(e.abilitySupportZielZone(0, 0, 'Alchemy'), -1);
  assert.deepEqual(e.abilityZielOrt(0, 0, 'Luck'), { art: 'ability', slot: 1 });
  assert.equal(e.abilityAufstufenGesperrt(0, 0, 'Performance'), true, 'Performance kann nur aufleveln');
});

test('Sperre: andere Helden bleiben unberührt', () => {
  const { e } = neu({ ab: [['Alchemy'], [], []], held: 'Gegner' });
  assert.deepEqual(e.abilityZielOrt(0, 0, 'Alchemy'), { art: 'ability', slot: 0 });
});

function ctxFuer(e, gs, extra = {}) {
  const ctx = { _engine: e, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0, attachedHero: gs.players[0].heroes[0],
    potionName: 'Healing Potion', potionOwner: 0, pileOwner: 0, flugMs: 0, setFlag(k, v) { ctx[k] = v; }, ...extra };
  return ctx;
}

test('Hook: Ja → der Trank liegt als Kopie auf der gewählten Ability (Stufe +1), nicht mehr im Gelöscht-Stapel, `placed`', async () => {
  const { e, gs } = neu();
  e.promptGeneric = async () => ({ confirmed: true });
  e.promptEffectTarget = async (pi, ziele) => ziele.find(t => t.cardName === 'Stealth').id;
  const ctx = ctxFuer(e, gs);
  await S.hooks.afterPotionUsed(ctx);
  assert.deepEqual(gs.players[0].abilityZones[0][1], ['Stealth', 'Stealth']);
  assert.deepEqual(gs.players[0].deletedPile, []);
  assert.equal(ctx.placed, true);
  assert.equal(ctx.imStapel, false);
  const kopie = e.cardInstances.find(c => c._sparrowTrank);
  assert.equal(kopie.name, 'Stealth');
  assert.equal(kopie._sparrowTrank, 'Healing Potion');
});

test('Hook: Nein → der Trank bleibt im Gelöscht-Stapel (Server übernimmt), nichts platziert', async () => {
  const { e, gs } = neu();
  e.promptGeneric = async () => ({ cancelled: true });
  const ctx = ctxFuer(e, gs);
  await S.hooks.afterPotionUsed(ctx);
  assert.deepEqual(gs.players[0].abilityZones[0][0], ['Alchemy']);
  assert.deepEqual(gs.players[0].deletedPile, ['Healing Potion']);
  assert.equal(ctx.imStapel, true);
  assert.equal(ctx.placed, undefined);
});

test('Hook: höchstens 2× je Zug, im nächsten Zug wieder', async () => {
  const { e, gs } = neu({ ab: [['Alchemy'], ['Stealth'], []] });
  e.promptGeneric = async () => ({ confirmed: true });
  e.promptEffectTarget = async (pi, ziele) => ziele[0].id;
  for (let i = 0; i < 3; i++) await S.hooks.afterPotionUsed(ctxFuer(e, gs));
  assert.equal(e.cardInstances.filter(c => c._sparrowTrank).length, 2);
  gs.turn = 4;
  await S.hooks.afterPotionUsed(ctxFuer(e, gs));
  assert.equal(e.cardInstances.filter(c => c._sparrowTrank).length, 3);
});

test('Hook: ein Stapel auf Stufe 3 ist kein Ziel; sind alle voll, gibt es kein Angebot', async () => {
  const { e, gs } = neu({ ab: [['Alchemy', 'Alchemy', 'Alchemy'], [], []] });
  let gefragt = false;
  e.promptGeneric = async () => { gefragt = true; return { confirmed: true }; };
  const ctx = ctxFuer(e, gs);
  await S.hooks.afterPotionUsed(ctx);
  assert.equal(gefragt, false);
  assert.equal(ctx.placed, undefined);
  assert.deepEqual(gs.players[0].deletedPile, []);
});

test('Hook: schon übernommener Trank (`placed`), toter oder fremder Besitzer → nichts', async () => {
  const { e, gs } = neu();
  let gefragt = false;
  e.promptGeneric = async () => { gefragt = true; return { confirmed: true }; };
  await S.hooks.afterPotionUsed(ctxFuer(e, gs, { placed: true }));
  await S.hooks.afterPotionUsed(ctxFuer(e, gs, { potionOwner: 1 }));
  gs.players[0].heroes[0].hp = 0;
  await S.hooks.afterPotionUsed(ctxFuer(e, gs));
  assert.equal(gefragt, false);
});

async function mitTrank() {
  const t = neu({ ab: [['Alchemy'], [], []] });
  t.e.promptGeneric = async () => ({ confirmed: true });
  t.e.promptEffectTarget = async (pi, ziele) => ziele[0].id;
  await S.hooks.afterPotionUsed(ctxFuer(t.e, t.gs));
  assert.deepEqual(t.gs.players[0].abilityZones[0][0], ['Alchemy', 'Alchemy']);
  return t;
}

test('Abgang: die Trank-Kopie wird gelöscht (Abwurf) — unter dem Namen der Potion, Stufe sinkt', async () => {
  const { e, gs } = await mitTrank();
  const kopie = e.cardInstances.find(c => c._sparrowTrank);
  await e.sendBoardCardToDiscard(kopie);
  assert.deepEqual(gs.players[0].abilityZones[0][0], ['Alchemy']);
  assert.deepEqual(gs.players[0].deletedPile, ['Healing Potion']);
  assert.deepEqual(gs.players[0].discardPile, []);
});

test('Abgang: „oberste Kopie abwerfen" trifft die Trank-Kopie, nicht die echte Karte', async () => {
  const { e, gs } = await mitTrank();
  await e.discardAbilityTopCopy({ owner: 0, heroIdx: 0, slotIdx: 0, zoneKind: 'ability' });
  assert.deepEqual(gs.players[0].deletedPile, ['Healing Potion']);
  assert.deepEqual(gs.players[0].discardPile, []);
  assert.deepEqual(gs.players[0].abilityZones[0][0], ['Alchemy']);
});

test('Abgang: Zerstören, Hand und Deck ändern daran nichts — immer Gelöscht', async () => {
  for (const ziel of ['destroy', 'hand', 'deck']) {
    const { e, gs } = await mitTrank();
    const kopie = e.cardInstances.find(c => c._sparrowTrank);
    if (ziel === 'destroy') await e.actionDestroyCard({ name: 'Test', owner: 1 }, kopie);
    else await e.actionMoveCard(kopie, ziel === 'hand' ? 'hand' : 'deck', -1, -1, {});
    assert.deepEqual(gs.players[0].deletedPile, ['Healing Potion'], ziel);
    assert.deepEqual(gs.players[0].hand, [], ziel);
    assert.deepEqual(gs.players[0].mainDeck, ['x'], ziel);
    assert.deepEqual(gs.players[0].discardPile, [], ziel);
    assert.deepEqual(gs.players[0].abilityZones[0][0], ['Alchemy'], ziel);
  }
});

test('Abgang: eine gewöhnliche Kopie (ohne Trank) geht wie immer in die Ablage', async () => {
  const { e, gs } = neu({ ab: [['Alchemy', 'Alchemy'], [], []] });
  const inst = e.cardInstances.filter(c => c.zone === 'ability').pop();
  await e.sendBoardCardToDiscard(inst);
  assert.deepEqual(gs.players[0].discardPile, ['Alchemy']);
  assert.deepEqual(gs.players[0].deletedPile, []);
});

test('CPU: bestätigt immer, wählt den Stapel mit der höchsten Stufe', () => {
  assert.deepEqual(S.cpuResponse({}, 'generic', { type: 'confirm', title: NAME }), { confirmed: true });
  const ids = S.cpuResponse({}, 'effectTarget', { config: { title: NAME }, validTargets: [{ id: 'a', level: 1 }, { id: 'b', level: 2 }] });
  assert.deepEqual(ids, ['b']);
  assert.equal(S.cpuResponse({}, 'generic', { type: 'confirm', title: 'Anderes' }), undefined);
});

test('Eigenbau-Wege: `sparrowKopieLoeschen` löscht die Trank-Kopie als Potion (Stufe sinkt)', async () => {
  const { e, gs } = await mitTrank();
  const tk = e.sparrowTrankInstanz(0, 0, 0, 'Alchemy');
  assert.ok(tk);
  assert.equal(await e.sparrowKopieLoeschen(tk, { source: 'Fire Bomb', sourceOwner: 1 }), true);
  assert.deepEqual(gs.players[0].deletedPile, ['Healing Potion']);
  assert.deepEqual(gs.players[0].discardPile, []);
  assert.deepEqual(gs.players[0].abilityZones[0][0], ['Alchemy']);
  assert.equal(e.sparrowTrankInstanz(0, 0, 0, 'Alchemy'), null);
});

test('Madame Guillotine: das zeitweise Entfernen lässt die Trank-Kopie eine Ability — sie kommt als Trank-Kopie zurück', async () => {
  const V = require('../cards/effects/_ability-verwahrung-shared');
  const { e, gs } = await mitTrank();
  const ok = await V.verwahren(e, { owner: 0, heroIdx: 0, slotIdx: 0, zoneKind: 'ability', cardName: 'Alchemy' }, { quelle: 'Madame Guillotine', quelleBesitzer: 1 });
  assert.equal(ok, true);
  assert.deepEqual(gs.players[0].deletedPile, ['Alchemy'], 'verwahrt als Ability, nicht als Potion');
  assert.deepEqual(gs.players[0].abilityZones[0][0], ['Alchemy']);
  await V.alleZurueckgeben(e);
  assert.deepEqual(gs.players[0].abilityZones[0][0], ['Alchemy', 'Alchemy']);
  assert.deepEqual(gs.players[0].deletedPile, []);
  const kopie = e.sparrowTrankInstanz(0, 0, 0, 'Alchemy');
  assert.equal(kopie?._sparrowTrank, 'Healing Potion', 'bleibt ein Trank');
  await e.sendBoardCardToDiscard(kopie);
  assert.deepEqual(gs.players[0].deletedPile, ['Healing Potion']);
});
