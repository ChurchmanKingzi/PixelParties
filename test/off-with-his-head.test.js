'use strict';
// Off with His Head!: einzige Aktion des Zuges, nur solange der Gegner mehr unbesiegte Helden kontrolliert; besiegt einen Gegnerhelden, danach endet der Zug (echte Engine).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/off-with-his-head');

const CARD = 'Off with His Head!';

function neu({ meine = 1, gegner = 2, schonGehandelt = false } = {}) {
  const leer = () => [[], [], []];
  const hs = (n, namen, hp) => [0, 1, 2].map(i => (i < n ? { name: namen[i], hp, maxHp: hp, atk: 50, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], players: [
    { username: 'A', socketId: null, hand: [CARD], heroes: hs(meine, ['Dieb', 'Dieb2', 'Dieb3'], 400), heroesActedThisTurn: schonGehandelt ? [0] : [],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: 's1', hand: [], heroes: hs(gegner, ['Gegner1', 'Gegner2', 'Gegner3'], 300),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = 0;
  return { e, gs, events };
}
const ctxFuer = (t, wahl) => ({
  _engine: t.e, cardOwner: 0, cardHeroOwner: 0, cardHeroIdx: 0, card: { id: 1 }, attachedHero: t.gs.players[0].heroes[0],
  promptDamageTarget: async (cfg) => {
    t.cfg = cfg;
    if (wahl == null) return null;
    return { type: 'hero', owner: 1, heroIdx: wahl, cardName: t.gs.players[1].heroes[wahl].name };
  },
});

test('Skript-Vertrag und Kartentext (Level 2)', () => {
  assert.equal(S.oncePerGame, true);
  assert.equal(S.neverMultiTarget, true);
  assert.equal(S.dealsNoAttackDamage, true);
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Attack');
  assert.equal(k.level, 2);
  assert.match(k.effect, /Immediately end your turn afterwards\./);
});

test('spellPlayCondition: nur wenn der Gegner mehr unbesiegte Helden kontrolliert', () => {
  assert.equal(S.spellPlayCondition(null, 0, neu({ meine: 1, gegner: 2 }).e), true);
  assert.equal(S.spellPlayCondition(null, 0, neu({ meine: 2, gegner: 2 }).e), false, 'gleich viele');
  assert.equal(S.spellPlayCondition(null, 0, neu({ meine: 2, gegner: 1 }).e), false, 'ich habe mehr');
  const t = neu({ meine: 2, gegner: 3 });
  t.gs.players[1].heroes[2].hp = 0;                       // ein besiegter Gegnerheld zählt nicht
  assert.equal(S.spellPlayCondition(null, 0, t.e), false);
  const u = neu({ meine: 2, gegner: 3 });
  u.gs.players[0].heroes[1].hp = 0;                       // mein besiegter Held zählt auch nicht
  assert.equal(S.spellPlayCondition(null, 0, u.e), true);
});

test('spellPlayCondition: nicht, wenn in diesem Zug schon eine Aktion gespielt wurde', () => {
  assert.equal(S.spellPlayCondition(null, 0, neu({ schonGehandelt: true }).e), false);
});

test('onPlay: der gewählte Gegnerheld wird besiegt, danach endet der Zug', async () => {
  const t = neu();
  await S.hooks.onPlay(ctxFuer(t, 1));
  assert.equal(t.gs.players[1].heroes[1].hp, 0, 'Gegner2 besiegt');
  assert.ok(t.gs.players[1].heroes[0].hp > 0, 'Gegner1 unberührt');
  assert.equal(t.gs._spellEndsTurn, true);
  assert.equal(t.cfg.types.join(), 'hero');
  assert.equal(t.cfg.dealsDamage, false);
  const typen = t.events.filter(([n]) => n === 'play_zone_animation').map(([, d]) => d.type);
  assert.ok(typen.includes('decapitation'));
});

test('onPlay: nur Helden, die der Gegner kontrolliert, sind wählbar', async () => {
  const t = neu();
  await S.hooks.onPlay(ctxFuer(t, 0));
  const eigen = { type: 'hero', owner: 0, heroIdx: 0 }, fremd = { type: 'hero', owner: 1, heroIdx: 0 }, kreatur = { type: 'creature', owner: 1, heroIdx: 0 };
  assert.equal(t.cfg.condition(eigen), false);
  assert.equal(t.cfg.condition(fremd), true);
  assert.equal(t.cfg.condition(kreatur), false);
});

test('onPlay: Zielwahl abgebrochen → nichts passiert, kein Zugende', async () => {
  const t = neu();
  await S.hooks.onPlay(ctxFuer(t, null));
  assert.ok(t.gs.players[1].heroes.every((h, i) => i > 1 || h.hp > 0));
  assert.equal(t.gs._spellEndsTurn, undefined);
});

test('CPU: der Held mit den meisten HP', () => {
  const t = neu();
  t.gs.players[1].heroes[1].hp = 500;
  const ziele = [0, 1].map(i => ({ id: `hero-1-${i}`, type: 'hero', owner: 1, heroIdx: i, cardName: `Gegner${i + 1}` }));
  assert.deepEqual(S.cpuResponse(t.e, 'effectTarget', { validTargets: ziele, config: { title: CARD } }), ['hero-1-1']);
});
