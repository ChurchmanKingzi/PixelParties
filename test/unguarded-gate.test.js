'use strict';
// Unguarded Gate: Kettenreaktion — negiert den Negations-Effekt des Gegners gegen eine eigene Karte/gegen Schaden (echte Engine, Kettenfenster).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/unguarded-gate');
const N = require('../cards/effects/_negation-shared');

const CARD = 'Unguarded Gate';

function neu({ oppHand = [], myHand = [CARD] } = {}) {
  const leer = () => [[], [], []];
  const hs = (namen, hp) => [0, 1, 2].map(i => (i < namen.length ? { name: namen[i], hp, maxHp: hp, atk: 50, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], players: [
    { username: 'Gegner', socketId: null, hand: [...oppHand], heroes: hs(['G1', 'G2'], 300),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'Ich', socketId: 's1', hand: [...myHand], heroes: hs(['H1', 'H2'], 400),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [], prompts = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e._canHeroActivateSurprise = () => true; e.heroMeetsLevelReq = () => true;
  e.promptGeneric = async (pi, d) => {
    prompts.push([pi, d.type, d.title]);
    if (d.type === 'optionPicker') return { optionId: 'hero-0' };
    if (d.type === 'cardGallery') return { cardName: d.cards[0].name };
    return true;
  };
  return { e, gs, events, prompts };
}
const glied = (cardName, owner, extra = {}) => ({ id: `l-${cardName}`, cardName, owner, heroIdx: 0, casterHeroIdx: 0, casterOwner: owner, cardType: 'Spell',
  isInitialCard: false, negated: false, chainClosed: false, goldCost: 0, wisdomCost: 0, fromBoard: false, resolve: null, ...extra });
const bed = (t, chain, pi = 1) => S.reactionCondition(t.gs, pi, t.e, { chain });

test('Skript-Vertrag und Kartentext', () => {
  assert.equal(S.isReaction, true);
  assert.equal(S.canActivate(), false);
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Reaction'); assert.equal(k.level, 1);
  assert.match(k.effect, /would negate one of your cards or effects or any damage one or more targets would take/);
  assert.match(k.effect, /Negate your opponent's negation effect\.$/);
});

test('Negations-Liste: jeder Name ist eine echte Karte, Schadens-Negationen sind Teilmenge', () => {
  const cd = require('../data/cards.json');
  const namen = new Set((cd.cards || cd).map(c => c.name));
  for (const n of N.NEGATION_NAMEN) assert.ok(namen.has(n), `${n} fehlt in cards.json`);
  for (const n of N.SCHADEN_NAMEN) assert.ok(N.NEGATION_NAMEN.has(n), `${n} (Schaden) steht nicht in der Negations-Liste`);
  assert.equal(N.istNegationsEffekt('Silence'), true);
  assert.equal(N.istNegationsEffekt('Fireball'), false);
  assert.equal(N.istNegationsEffekt('Spectral Armor'), false, 'Halbieren ist keine Negation');
  assert.equal(N.istNegationsEffekt('Golden Wings'), false, 'Immunität ist keine Negation');
  assert.equal(N.negiertSchaden('Bamboo Shield'), true);
  assert.equal(N.negiertSchaden('Silence'), false);
});

test('Bedingung (Kette): nur wenn eine EIGENE Karte negiert würde, vom Gegner oder von mir selbst', () => {
  const t = neu();
  assert.equal(bed(t, [glied('Fireball', 1, { isInitialCard: true }), glied('Silence', 0)]), true, 'Silence auf meinen Spell');
  assert.equal(bed(t, [glied('Fireball', 0, { isInitialCard: true }), glied('Silence', 0)]), false, 'Silence auf seine EIGENE Karte');
  assert.equal(bed(t, [glied('Fireball', 1, { isInitialCard: true }), glied('Silence', 1)]), true, 'meine eigene Negation: darf ich zurücknehmen (Spielgestalter 24.12.2026)');
  assert.equal(bed(t, [glied('Fireball', 1, { isInitialCard: true }), glied('Healing Melody', 0)]), false, 'keine Negation');
  assert.equal(bed(t, [glied('Fireball', 1, { isInitialCard: true }), glied('Silence', 0, { negated: true })]), false, 'schon negiert');
  assert.equal(bed(t, []), false);
});

test('Bedingung: Schadens-Negation wird immer beantwortet', () => {
  const t = neu();
  assert.equal(bed(t, [glied('Bamboo Shield', 0, { cardType: 'Artifact', _zentral: true, sourceOwner: 0 })]), true, 'auch gegen SEINEN eigenen Schaden-Treffer');
  assert.equal(bed(t, [glied('Bamboo Shield', 1, { cardType: 'Artifact', _zentral: true })]), true, 'auch die eigene Karte (Spielgestalter 24.12.2026)');
});

test('Bedingung: Hand-Reaktion (Platzhalter) zählt nur gegen eine EIGENE Quelle', () => {
  const t = neu();
  assert.equal(bed(t, [glied('Invisibility Cloak', 0, { cardType: 'Artifact', _zentral: true, sourceOwner: 1 })]), true);
  assert.equal(bed(t, [glied('Invisibility Cloak', 0, { cardType: 'Artifact', _zentral: true, sourceOwner: 0 })]), false);
  assert.equal(bed(t, [glied('Invisibility Cloak', 0, { cardType: 'Artifact', _zentral: true })]), true, 'Quelle unbekannt');
});

test('Bedingung: Surprise-Aktivierung (Flooding) wird beantwortet, eine beschworene Kreatur nicht', () => {
  const t = neu();
  assert.equal(bed(t, [glied('Flooding', 0, { isInitialCard: true, fromBoard: true })]), true);
  assert.equal(bed(t, [glied('Spearman', 0, { cardType: 'Creature', isInitialCard: true })]), false, 'Beschwörung negiert nichts');
});

test('Zentrales Kettenfenster: Invisibility Cloak gegen MEINE Karte wird negiert, die Karte kommt in die Ablage', async () => {
  const t = neu();
  const r = await t.e._zentralesKettenfenster(0, 'Invisibility Cloak', 'Artifact', { sourceOwner: 1 });
  assert.equal(r?.negated, true);
  assert.deepEqual(t.gs.players[1].hand, []);
  assert.ok(t.gs.players[1].discardPile.includes(CARD));
  assert.ok(t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'gate_open'));
});

test('Zentrales Kettenfenster: gegen eine Quelle des Gegners selbst wird nichts angeboten', async () => {
  const t = neu();
  const r = await t.e._zentralesKettenfenster(0, 'Invisibility Cloak', 'Artifact', { sourceOwner: 0 });
  assert.equal(r, null);
  assert.deepEqual(t.gs.players[1].hand, [CARD]);
  assert.equal(t.prompts.length, 0);
});

test('Echte Kette: Silence auf meinen Spell → Gate negiert Silence, der Spell bleibt stehen', async () => {
  const t = neu({ oppHand: ['Silence'] });
  const fireball = glied('Fireball', 1, { isInitialCard: true, heroIdx: 0 });
  const chain = await t.e._runReactionWindow(fireball, 'Player played Fireball');
  assert.deepEqual(chain.map(l => [l.cardName, l.negated]), [['Fireball', false], ['Silence', true], [CARD, false]]);
  assert.equal(fireball.negated, false);
  assert.ok(t.gs.players[1].discardPile.includes(CARD));
  assert.ok(t.gs.players[0].discardPile.includes('Silence'));
});

test('Echte Kette: der Gegner kontert mit eigenem Unguarded Gate → Silence gilt wieder, der Spell wird negiert', async () => {
  const t = neu({ oppHand: ['Silence', CARD] });
  const fireball = glied('Fireball', 1, { isInitialCard: true, heroIdx: 0 });
  const chain = await t.e._runReactionWindow(fireball, 'Player played Fireball');
  assert.deepEqual(chain.map(l => [l.cardName, l.negated]), [['Fireball', true], ['Silence', false], [CARD, true], [CARD, false]]);
  assert.equal(fireball.negated, true);
});

test('Ohne Unguarded Gate auf der Hand bleibt Silence wirksam', async () => {
  const t = neu({ oppHand: ['Silence'], myHand: [] });
  const fireball = glied('Fireball', 1, { isInitialCard: true, heroIdx: 0 });
  await t.e._runReactionWindow(fireball, 'Player played Fireball');
  assert.equal(fireball.negated, true);
});
