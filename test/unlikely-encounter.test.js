'use strict';
// Unlikely Encounter: Held/Aufgestiegenen Helden mit abweichendem Namen aus dem Deck suchen (aufgedeckt), danach bis Zugende kein Aufstieg — echte Engine.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/unlikely-encounter');

const CARD = 'Unlikely Encounter';
const EIGENER = 'Alex, Trainer of Heroes';
const FREMD = 'Alice, the Puppeteer Girl';
const AUFGESTIEGEN = 'Beato, the Eternal Butterfly';

function neu(deck = [FREMD, AUFGESTIEGEN, EIGENER, 'Cavalry']) {
  const leer = () => [[], [], []];
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: 's0', hand: [CARD], heroes: [{ name: EIGENER, hp: 400, maxHp: 400, atk: 60, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: deck.slice(), discardPile: [], deletedPile: [] },
    { username: 'B', socketId: 's1', hand: [], heroes: [{ name: 'Gegner', hp: 300, statuses: {} }], abilityZones: [leer()], supportZones: [leer()], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  return { e, gs };
}
const ctxFuer = (e, gs) => ({ _engine: e, cardOwner: 0, cardController: 0, cardHeroOwner: 0, cardHeroIdx: 0, attachedHero: gs.players[0].heroes[0],
  promptCardGallery: async (cards, cfg) => e.promptGeneric(0, { type: 'cardGallery', cards, ...cfg }) });

test('Skript-Vertrag: Normal-Attack, Zusatzaktion, Kartentext', () => {
  assert.equal(S.inherentAction, true);
  assert.equal(S.dealsNoAttackDamage, true);
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.subtype, 'Normal');
  assert.match(k.effect, /You cannot Ascend Heroes for the rest of the turn afterwards\. This counts as an additional Action\./);
});

test('Kandidaten: nur Held/Aufgestiegener Held mit Namen ungleich jedem kontrollierten Helden', async () => {
  const { e, gs } = neu();
  let angebot = null;
  e.promptGeneric = async (pi, p) => { if (p.type !== 'cardGallery') return { confirmed: true }; angebot = p.cards.map(c => c.name); return { cardName: FREMD }; };
  await S.hooks.onPlay(ctxFuer(e, gs));
  assert.deepEqual(angebot.sort(), [AUFGESTIEGEN, FREMD].sort());   // EIGENER (gleicher Name) und Cavalry (kein Held) fehlen
});

test('Wahl: Karte geht aufgedeckt auf die Hand, Aufstieg ist für den Zug gesperrt', async () => {
  const { e, gs } = neu();
  e.promptGeneric = async () => ({ cardName: AUFGESTIEGEN });
  assert.equal(e.aufstiegGesperrt(0), false);
  await S.hooks.onPlay(ctxFuer(e, gs));
  assert.ok(gs.players[0].hand.includes(AUFGESTIEGEN));
  assert.ok(!gs.players[0].mainDeck.includes(AUFGESTIEGEN));
  assert.equal(e.aufstiegGesperrt(0), true);
  assert.equal(gs._spellCancelled, undefined);
});

test('Sperre wirkt in performAscension (nur dieser Zug) und lässt Helden-Formen zu', async () => {
  const { e, gs } = neu();
  gs.players[0].hand.push(AUFGESTIEGEN);
  e.sperreAufstieg(0);
  const r = await e.performAscension(0, 0, AUFGESTIEGEN, gs.players[0].hand.indexOf(AUFGESTIEGEN), { cheat: true });
  assert.equal(r.success, false);
  assert.equal(r.gesperrt, true);
  assert.equal(e._aufstiegMoeglich(0, 0, 0, AUFGESTIEGEN, 1, false), false);
  gs.turn += 1;   // nächster Zug: die Sperre ist abgelaufen
  assert.equal(e.aufstiegGesperrt(0), false);
});

test('Abbruch lässt die Karte auf der Hand und sperrt nichts', async () => {
  const { e, gs } = neu();
  e.promptGeneric = async () => ({ cancelled: true });
  await S.hooks.onPlay(ctxFuer(e, gs));
  assert.equal(gs._spellCancelled, true);
  assert.equal(e.aufstiegGesperrt(0), false);
  assert.equal(gs.players[0].hand.length, 1);
});

test('spellPlayCondition: ohne Kandidaten oder unter Hand-Sperre nicht spielbar', () => {
  const a = neu([EIGENER, 'Cavalry']);
  assert.equal(S.spellPlayCondition(a.gs, 0, a.e), false);
  const b = neu();
  assert.equal(S.spellPlayCondition(b.gs, 0, b.e), true);
  b.gs.players[0].handLocked = true;
  assert.equal(S.spellPlayCondition(b.gs, 0, b.e), false);
});
