'use strict';
// At the Source of the Light (Spell, Magic Arts Lv1) — „Declare a card name. Your opponent adds all copies of the declared card from their hand to yours. If they add at least 1 card to your
// hand with this effect, this counts as an additional Action. You cannot interact with your opponent's hand for the rest of the turn afterwards."
// Echte Engine: Hinüberholen über `actionStealFromHand`, BEDINGTE Zusatzaktion (Treffer → bleibt, sonst `_pendingActionBurn`), Selbstsperre, Ambush-Negation, Spielbarkeit, Animation.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const script = require('../cards/effects/at-the-source-of-the-light');

const CARD = 'At the Source of the Light';
const raw = require('../data/cards.json');
const karte = (n) => (raw.cards || raw).find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu({ phase = 2, gegnerHand = ['Fireball', 'Fireball', 'Heal'], gold = 0 } = {}) {
  const leer = () => [[], [], []];
  const held = (n, hp = 600) => ({ name: n, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {}, buffs: {} });
  const gs = { turn: 5, activePlayer: 0, currentPhase: phase, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's0', hand: [CARD], heroes: [held('I0'), held('I1'), held('I2')], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()],
      surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold, heroesActedThisTurn: [], _actionsPlayedThisPhase: 0 },
    { username: 'Gegner', socketId: 's1', hand: [...gegnerHand], heroes: [held('G0'), { name: null, hp: 0 }, { name: null, hp: 0 }], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()],
      surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e.isPuzzle = true; e.showTriggeredEffect = async () => {}; e.effectSourceGlow = async () => {};
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  e._trackCard('I0', 0, 'hero', 0); e._trackCard('I1', 0, 'hero', 1); e._trackCard('I2', 0, 'hero', 2); e._trackCard('G0', 1, 'hero', 0);
  e._trackCard(CARD, 0, 'hand', -1, -1);
  for (const n of gegnerHand) e._trackCard(n, 1, 'hand', -1, -1);
  const t = { e, gs, ereignisse, name: 'Fireball', abbrechen: false };
  e.promptGeneric = async (_pi, cfg) => (cfg.type === 'cardNamePicker' ? (t.abbrechen ? { cancelled: true } : { cardName: t.name }) : {});
  t.spiele = async () => { const ctx = { _engine: e, cardOwner: 0, cardHeroIdx: 0, cardHeroOwner: 0 }; await script.hooks.onPlay(ctx); return ctx; };
  return t;
}

test('Kartendaten, Kartenbild und Skript-Vertrag', () => {
  const c = karte(CARD);
  assert.ok(c); assert.equal(c.cardType, 'Spell'); assert.equal(c.spellSchool1, 'Magic Arts');
  assert.match(c.effect, /adds all copies of the declared card from their hand to yours/);
  const idx = JSON.parse(lies('data/card-art/index.json'));
  assert.equal((idx.cards || idx)[CARD].id, 'At_the_Source_of_the_Light');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/At_the_Source_of_the_Light.png')));
  assert.equal(script.blockedByFirstTurnProtection, true);
  assert.equal(script.stealsOpponentCards, true);
  assert.equal(script.blockedByHandLock, true);
});

test('Treffer: ALLE Kopien wandern auf die eigene Hand, die Zusatzaktion bleibt, die Gegnerhand ist danach gesperrt', async () => {
  const t = neu();
  await t.spiele();
  assert.deepEqual(t.gs.players[0].hand.filter(n => n === 'Fireball'), ['Fireball', 'Fireball']);
  assert.deepEqual(t.gs.players[1].hand, ['Heal']);
  assert.equal(t.gs._pendingActionBurn, undefined, 'Treffer: die kommende Aktion bleibt unangetastet');
  assert.equal(t.gs.players[0].oppHandLocked, true);
  assert.equal(t.gs.players[0]._oppHandInteractionLockedTurn, 5);
  const ev = t.ereignisse.find(x => x[0] === 'play_source_light');
  assert.ok(ev, 'Lichtsäule gesendet'); assert.equal(ev[1].owner, 0);
  assert.ok(t.ereignisse.some(x => x[0] === 'play_hand_steal'), 'Karten fliegen');
});

test('Kein Treffer: die kommende Aktion wird NACHTRÄGLICH verbraucht, die Sperre gilt trotzdem', async () => {
  const t = neu(); t.name = 'Gold Fountain';
  await t.spiele();
  assert.deepEqual(t.gs.players[1].hand, ['Fireball', 'Fireball', 'Heal']);
  assert.deepEqual(t.gs._pendingActionBurn, { pi: 0, heroIdx: 0 });
  assert.equal(t.gs.players[0]._oppHandInteractionLockedTurn, 5);
});

test('Abbruch der Namenswahl: nichts geschieht', async () => {
  const t = neu(); t.abbrechen = true;
  await t.spiele();
  assert.equal(t.gs._spellCancelled, true);
  assert.equal(t.gs._pendingActionBurn, undefined);
  assert.equal(t.gs.players[0]._oppHandInteractionLockedTurn, undefined);
  assert.equal(t.gs.players[1].hand.length, 3);
});

test('Ambush the Scout negiert das Hinüberholen: keine Karte, KEINE Selbstsperre, Aktion verbraucht', async () => {
  const t = neu();
  t.e.checkHandInteractionReaction = async () => { t.e._handInteraktionNegiert = (t.e._handInteraktionNegiert || 0) + 1; return true; };
  await t.spiele();
  assert.equal(t.gs.players[1].hand.length, 3);
  assert.equal(t.gs.players[0]._oppHandInteractionLockedTurn, undefined);
  assert.deepEqual(t.gs._pendingActionBurn, { pi: 0, heroIdx: 0 });
});

test('Erste-Runden-Schutz des Gegners: nichts wandert (Aktion verbraucht)', async () => {
  const t = neu(); t.gs.firstTurnProtectedPlayer = 1;
  await t.spiele();
  assert.equal(t.gs.players[1].hand.length, 3);
  assert.deepEqual(t.gs._pendingActionBurn, { pi: 0, heroIdx: 0 });
});

test('Spielbarkeit: nur mit kommender regulärer Aktion, nichtleerer Gegnerhand und ohne Sperre', () => {
  const m1 = neu({ phase: 2 });
  assert.equal(script.spellPlayCondition(m1.gs, 0, m1.e), true);
  assert.equal(script.inherentAction(m1.gs, 0, 0, m1.e), true);
  const m2 = neu({ phase: 4 });
  assert.equal(script.spellPlayCondition(m2.gs, 0, m2.e), false, 'Main Phase 2: keine Aktion mehr');
  assert.equal(script.inherentAction(m2.gs, 0, 0, m2.e), false);
  const gehandelt = neu({ phase: 2 }); gehandelt.gs.players[0].heroesActedThisTurn = [0];
  assert.equal(script.spellPlayCondition(gehandelt.gs, 0, gehandelt.e), false, 'Main 1 nach einer Aktion: nichts mehr offen');
  const aktion = neu({ phase: 3 });
  assert.equal(script.spellPlayCondition(aktion.gs, 0, aktion.e), true, 'Action Phase, Aktion offen');
  aktion.gs.players[0]._actionsPlayedThisPhase = 1;
  assert.equal(script.spellPlayCondition(aktion.gs, 0, aktion.e), false, 'Action Phase, Aktion schon genutzt');
  const leer = neu({ gegnerHand: [] });
  assert.equal(script.spellPlayCondition(leer.gs, 0, leer.e), false, 'leere Gegnerhand: nutzlos');
  const gesperrt = neu(); gesperrt.gs.players[0]._oppHandInteractionLockedTurn = 5;
  assert.equal(script.spellPlayCondition(gesperrt.gs, 0, gesperrt.e), false, 'Sperre (Slow, Spreading Rumor, diese Karte)');
  const flagge = neu(); flagge.gs.players[0].oppHandLocked = true;
  assert.equal(script.spellPlayCondition(flagge.gs, 0, flagge.e), false);
});

test('Die Karte sperrt sich selbst für den Rest des Zuges (zweites Ausspielen abgebrochen)', async () => {
  const t = neu();
  await t.spiele();
  assert.equal(script.spellPlayCondition(t.gs, 0, t.e), false);
  t.gs.players[0].hand.push(CARD);
  const ctx = await t.spiele();
  assert.equal(t.gs._spellCancelled, true);
});

test('CPU nennt die häufigste Karte im Gegnerdeck', () => {
  const t = neu(); t.gs.players[0].isCPU = true; t.gs.players[1].mainDeck = ['Heal', 'Fireball', 'Fireball'];
  const r = script.cpuResponse(t.e, 'generic', { title: CARD, type: 'cardNamePicker' });
  assert.deepEqual(r, { cardName: 'Fireball' });
});

test('Client: Handler, Build und Animation (app-fx-116) verdrahtet; Lichtsäule aus der Feldmitte', () => {
  assert.match(lies('public/app-board.jsx'), /socket\.on\('play_source_light', onSourceLight\)/);
  assert.match(lies('public/app-board.jsx'), /socket\.off\('play_source_light', onSourceLight\)/);
  assert.match(lies('scripts/build.js'), /'app-fx-116'/);
  assert.match(lies('public/index.html'), /app-fx-116\.js/);
  const fx = lies('public/app-fx-116.jsx');
  assert.match(fx, /TOTAL_MS = 2100/);
  assert.match(fx, /board-center/);
  assert.match(fx, /ppFx116Start/);
  assert.match(lies('cards/effects/at-the-source-of-the-light.js'), /ANIM_MS = 2100/);
});
