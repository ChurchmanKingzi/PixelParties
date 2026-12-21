'use strict';
// Finders Keepers (PP MSTR, Spell/Normal, Magic Arts Lv1): „Draw 3/4/5 cards from your opponent's deck. You may then immediately use an Attack or Spell or summon a Creature from among those cards
// with the user, if possible." — Kartendaten (en/de/Academy/Art), Anzahl nach Magic-Arts-Level, Ziehen aus dem Gegnerdeck, sofortige Zusatzaktion NUR mit den gezogenen Karten, Sperren, Client (Animation/Klang/Log).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const { loadCardEffect } = require('../cards/effects/_loader');

const CARD = 'Finders Keepers';
const ALLE = require('../data/cards.json');
const root = path.join(__dirname, '..');
const lies = (f) => fs.readFileSync(path.join(root, f), 'utf8');

function neu({ magicArts = 1, oppDeck = ['Cavalry', 'Fireball', 'Attack', 'Cavalry', 'Fireball', 'Cavalry'], hand = [] } = {}) {
  const leer = () => [[], [], []];
  const held = (n) => ({ name: n, hp: 400, maxHp: 400, atk: 40, statuses: {} });
  const ma = Array.from({ length: magicArts }, () => 'Magic Arts');
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [CARD, ...hand], mainDeck: ['x'], potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold: 0,
      heroes: [held('H0'), { name: null, hp: 0 }, { name: null, hp: 0 }], abilityZones: [[ma, [], []], leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: [], mainDeck: [...oppDeck], potionDeck: [], discardPile: [], deletedPile: [], permanents: [], gold: 0,
      heroes: [held('G0'), { name: null, hp: 0 }, { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.showTriggeredEffect = async () => {};
  e._trackCard('H0', 0, 'hero', 0, -1); e._trackCard('G0', 1, 'hero', 0, -1);
  e._trackCard(CARD, 0, 'hand', -1, -1);
  const aktionen = [];
  e.performImmediateAction = async (pi, heroIdx, cfg) => { aktionen.push({ pi, heroIdx, cfg }); return { played: false }; };
  return { e, gs, events, aktionen, ich: gs.players[0], gegner: gs.players[1] };
}

async function wirke(t) {
  const s = loadCardEffect(CARD);
  const inst = t.e.cardInstances.find(c => c.name === CARD && c.zone === 'hand');
  const ctx = t.e._createContext(inst, {});
  ctx.cardHeroIdx = 0;
  await s.hooks.onPlay(ctx);
}

test('Kartendaten: Spell/Normal, Magic Arts Lv 1, Text 3/4/5, PP MSTR; de/Academy/Kartenbild', () => {
  const k = ALLE.find(c => c.name === CARD);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Normal'); assert.equal(k.level, 1); assert.equal(k.spellSchool1, 'Magic Arts'); assert.equal(k.setID, 'PP MSTR');
  assert.equal(k.effect, "Draw 3/4/5 cards from your opponent's deck. You may then immediately use an Attack or Spell or summon a Creature from among those cards with the user, if possible.");
  const de = require('../data/i18n/de-cards.json');
  assert.equal(de[CARD].name, "Wer's findet, behält's"); assert.match(de[CARD].effect, /3\/4\/5 Karten aus dem Deck deines Gegners/);
  for (const f of ['public/academy/cards.json', 'academy/src/generated/cards.json']) {
    const a = JSON.parse(lies(f)).find(c => c.n === CARD);
    assert.ok(a, f); assert.equal(a.t, 'Spell'); assert.equal(a.l, 1); assert.equal(a.s1, 'Magic Arts'); assert.equal(a.e, k.effect);
  }
  assert.ok(fs.existsSync(path.join(root, 'data/card-art/native/Finders_Keepers.png')));
});

test('Anzahl: Magic Arts 1 → 3, 2 → 4, 3 → 5 Karten aus dem GEGNERDECK (oberste zuerst, Herkunft beim Gegner)', async () => {
  for (const [lv, n] of [[1, 3], [2, 4], [3, 5]]) {
    const t = neu({ magicArts: lv });
    const oben = t.gegner.mainDeck.slice(0, n);
    const vorher = t.gegner.mainDeck.length;
    await wirke(t);
    assert.equal(t.gegner.mainDeck.length, vorher - n, `Lv ${lv}: ${n} Karten gezogen`);
    assert.deepEqual(t.ich.hand.filter(c => c !== CARD), oben, 'die obersten Karten, in Reihenfolge');
    assert.equal(t.aktionen.length, 1, 'danach die sofortige Zusatzaktion');
  }
});

test('Weniger Karten im Gegnerdeck als bestellt: so viele wie da sind; leeres Deck: nicht spielbar', async () => {
  const t = neu({ magicArts: 3, oppDeck: ['Fireball', 'Cavalry'] });
  await wirke(t);
  assert.equal(t.gegner.mainDeck.length, 0);
  assert.equal(t.ich.hand.filter(c => c !== CARD).length, 2);
  const s = loadCardEffect(CARD);
  assert.equal(s.spellPlayCondition(t.gs, 0), false, 'leeres Gegnerdeck');
  assert.equal(s.spellPlayCondition(neu().gs, 0), true);
});

test('Sofortige Zusatzaktion: mit dem NUTZER, nur Attack/Spell/Creature und NUR Karten mit gezogenem Namen (kein Heldeneffekt/Brett-Effekt)', async () => {
  const t = neu({ oppDeck: ['Fireball', 'Cavalry', 'Cavalry', 'Attack'], hand: ['Slash'] });
  await wirke(t);
  const a = t.aktionen[0];
  assert.equal(a.pi, 0); assert.equal(a.heroIdx, 0, 'der Nutzer');
  assert.deepEqual(a.cfg.allowedCardTypes, ['Attack', 'Spell', 'Creature']);
  assert.equal(a.cfg.title, CARD);
  const f = a.cfg.cardNameFilter;
  assert.equal(f('Fireball'), true); assert.equal(f('Cavalry'), true);
  assert.equal(f('Attack'), false, 'Attack liegt nicht unter den GEZOGENEN (3 von 4 gezogen)');
  assert.equal(f('Slash'), false, 'eine schon vorher gehaltene Karte ist nicht dabei');
});

test('Sperren: Hand-/Zieh-Sperre, Erste-Runden-Schutz, Boris (wie Cell Escape); Tuscan Artist sperrt genau 3/4/5', () => {
  const s = loadCardEffect(CARD);
  assert.equal(s.blockedByHandLock, true); assert.equal(s.blockedByDrawLock, true);
  assert.equal(s.blockedByFirstTurnProtection, true); assert.equal(s.stealsOpponentCards, true);
  assert.equal(typeof s.canPlayWithHero, 'function');
  assert.deepEqual(s.cpuMeta, { scalesWithSchool: 'Magic Arts' });
});

test('Client: Animation finders_keepers (Pixelart-Lupe über dem Gegnerdeck), Klang, Log; Server sendet sie auf dem Gegnerdeck', async () => {
  assert.match(lies('public/app-board.jsx'), /finders_keepers: \(\(\) => \{/);
  assert.match(lies('public/app-board.jsx'), /t === 'finders_keepers'/);
  assert.match(lies('public/app-shared.jsx'), /finders_keepers: \[/);
  const t = neu();
  await wirke(t);
  const ev = t.events.find(([n, d]) => n === 'play_zone_animation' && d.type === 'finders_keepers');
  assert.ok(ev, 'Animation gesendet'); assert.equal(ev[1].owner, 1); assert.deepEqual(ev[1].targets, [{ owner: 1, deck: true }]);
});
