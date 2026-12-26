'use strict';
// Stubborn Getaway: Kettenreaktion — negiert den Effekt des Gegners, der einen Attack/Spell eines eigenen Helden negieren, umleiten oder seinen Schaden senken/negieren würde (echte Engine, Kettenfenster).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/stubborn-getaway');
const N = require('../cards/effects/_negation-shared');

const CARD = 'Stubborn Getaway';

function neu({ oppHand = [], myHand = [CARD], stufeOk = true } = {}) {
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
  e._canHeroActivateSurprise = () => true;
  e.heroMeetsLevelReq = (seite, hi, cd) => cd?.name !== CARD || stufeOk === true || (Array.isArray(stufeOk) && stufeOk.includes(hi));   // für Getaway: nur diese Helden wirken Destruction Magic 1 (alle anderen Karten: immer)
  e.promptGeneric = async (pi, d) => {
    prompts.push([pi, d.type, d.title]);
    if (d.type === 'optionPicker') return { optionId: 'hero-0' };
    if (d.type === 'cardGallery') return { cardName: d.cards[0].name };
    return true;
  };
  return { e, gs, events, prompts };
}
const glied = (cardName, owner, extra = {}) => ({ id: `l-${cardName}-${owner}`, cardName, owner, heroIdx: 0, casterHeroIdx: 0, casterOwner: owner, cardType: 'Spell',
  isInitialCard: false, negated: false, chainClosed: false, goldCost: 0, wisdomCost: 0, fromBoard: false, resolve: null, ...extra });
const bed = (t, chain, pi = 1) => S.reactionCondition(t.gs, pi, t.e, { chain });
const ursache = (name = 'Fireball', owner = 1, heroIdx = 0, cardType = 'Spell') => ({ name, owner, heroIdx, cardType });

test('Skript-Vertrag und Kartentext', () => {
  assert.equal(S.isReaction, true);
  assert.equal(S.canActivate(), false);
  assert.equal(S.reactsToSurpriseActivation, true);
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Spell'); assert.equal(k.subtype, 'Reaction'); assert.equal(k.level, 1); assert.equal(k.spellSchool1, 'Destruction Magic');
  assert.equal(k.effect, 'Play this card immediately when an Attack or Spell of a Hero you control that can use this Spell would be negated or redirected or have its damage reduced or negated. Negate the effect that would negate or redirect the Attack or Spell or reduce or negate its damage.');
  const de = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'i18n', 'de-cards.json'), 'utf8'));
  assert.match(de[CARD].effect, /Schaden verringert oder negiert würde/);
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'Stubborn_Getaway');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Stubborn_Getaway.png')));
});

test('Register: Negationen, Umleiter und Senker zählen — Status/Bewegung nicht; alle Namen sind echte Karten', () => {
  const cd = require('../data/cards.json');
  const namen = new Set((cd.cards || cd).map(c => c.name));
  for (const n of [...N.UMLEITUNG_NAMEN, ...N.SENKUNG_NAMEN]) assert.ok(namen.has(n), `${n} fehlt in cards.json`);
  for (const n of ['Silence', 'Flooding', 'Martyry', 'Challenge', 'Anti-Magnet', 'Spectral Armor', 'Cloud in a Bottle', 'Aquatic Shield', 'Strong Shield', 'Invisibility Cloak']) assert.equal(N.vereiteltAttackSpell(n), true, n);
  for (const n of ['Fireball', 'Cure', 'Juice', 'Healing Melody', 'Nasty Prank']) assert.equal(N.vereiteltAttackSpell(n), false, n);
});

test('Bedingung (Kette): Silence auf MEINEN Spell — ja, auch meine eigene Negation; auf seinen eigenen, schon negiert — nein', () => {
  const t = neu();
  assert.equal(bed(t, [glied('Fireball', 1, { isInitialCard: true }), glied('Silence', 0)]), true);
  assert.equal(bed(t, [glied('Fireball', 0, { isInitialCard: true }), glied('Silence', 0)]), false, 'Spell des Gegners');
  assert.equal(bed(t, [glied('Fireball', 1, { isInitialCard: true }), glied('Silence', 1)]), true, 'eigene Negation: darf ich zurücknehmen (Spielgestalter 24.12.2026)');
  assert.equal(bed(t, [glied('Fireball', 1, { isInitialCard: true }), glied('Silence', 0, { negated: true })]), false, 'schon negiert');
  assert.equal(bed(t, [glied('Fireball', 1, { isInitialCard: true }), glied('Healing Melody', 0)]), false, 'keine Negation/Umleitung/Senkung');
  assert.equal(bed(t, []), false);
});

test('Bedingung (Kette): auch ein eigener ATTACK zählt, ein eigener Artifact/Potion/Creature nicht', () => {
  const t = neu();
  assert.equal(bed(t, [glied('Quick Attack', 1, { isInitialCard: true, cardType: 'Attack' }), glied('Silence', 0)]), true);
  assert.equal(bed(t, [glied('Healing Potion', 1, { isInitialCard: true, cardType: 'Potion' }), glied('Silence', 0)]), false);
  assert.equal(bed(t, [glied('Spearman', 1, { isInitialCard: true, cardType: 'Creature' }), glied('Silence', 0)]), false);
});

test('Bedingung: der Held des Attacks/Spells muss diesen Spell wirken können (Destruction Magic Lv1)', () => {
  const t = neu({ stufeOk: [1] });
  const kette = (hero) => [glied('Fireball', 1, { isInitialCard: true, heroIdx: hero, casterHeroIdx: hero }), glied('Silence', 0)];
  assert.equal(bed(t, kette(0)), false, 'Held 0 kann es nicht');
  assert.equal(bed(t, kette(1)), true, 'Held 1 kann es');
  t.gs.players[1].heroes[1].statuses = { frozen: { turns: 1 } };
  assert.equal(bed(t, kette(1)), false, 'Frozen');
  t.gs.players[1].heroes[1].statuses = {}; t.gs.players[1].heroes[1].hp = 0;
  assert.equal(bed(t, kette(1)), false, 'besiegt');
});

test('Bedingung: Umleiter (Martyry, Challenge, Anti-Magnet) und Senker (Spectral Armor, Cloud in a Bottle) als Hand-Reaktion (Platzhalter)', () => {
  const t = neu();
  for (const n of ['Martyry', 'Challenge', 'Anti-Magnet', 'Dream World Switcheroo', 'Spectral Armor', 'Cloud in a Bottle', 'Strong Shield', 'Invisibility Cloak']) {
    assert.equal(bed(t, [glied(n, 0, { _zentral: true, ursache: ursache() })]), true, n);
    assert.equal(bed(t, [glied(n, 0, { _zentral: true, ursache: ursache('Fireball', 0) })]), false, `${n} gegen seinen EIGENEN Spell`);
    assert.equal(bed(t, [glied(n, 0, { _zentral: true })]), false, `${n} ohne bekannte Ursache`);
  }
  assert.equal(bed(t, [glied('Cure', 0, { _zentral: true, ursache: ursache() })]), false, 'Cure verhindert nichts');
  assert.equal(bed(t, [glied('Silence', 0, { _zentral: true, ursache: ursache('Healing Potion', 1, -1, 'Potion') })]), false, 'Potion ist kein Attack/Spell');
});

test('Bedingung: Surprise-Aktivierung (Flooding, Aquatic Shield) wird beantwortet, eine beschworene Kreatur nicht', () => {
  const t = neu();
  assert.equal(bed(t, [glied('Flooding', 0, { isInitialCard: true, fromBoard: true, isSurpriseActivation: true, ursache: ursache() })]), true);
  assert.equal(bed(t, [glied('Aquatic Shield', 0, { isInitialCard: true, fromBoard: true, isSurpriseActivation: true, ursache: ursache() })]), true);
  assert.equal(bed(t, [glied('Flooding', 0, { isInitialCard: true, fromBoard: true, isSurpriseActivation: true, ursache: ursache('Fireball', 0) })]), false, 'ausgelöst durch SEINEN Spell');
  assert.equal(bed(t, [glied('Spearman', 0, { cardType: 'Creature', isInitialCard: true, ursache: ursache() })]), false, 'Beschwörung negiert nichts');
});

test('Ursache wird von der Engine gesetzt: Platzhalter-Glied der Hand-Reaktion trägt den laufenden Effekt (`_currentEffectSource`)', async () => {
  const t = neu({ oppHand: [] });
  t.e._currentEffectSource = { cardName: 'Fireball', owner: 1, cardType: 'Spell', heroIdx: 0 };
  assert.deepEqual(t.e._ursacheKurz(), { name: 'Fireball', owner: 1, heroIdx: 0, cardType: 'Spell' });
  assert.deepEqual(t.e._ursacheKurz({ name: 'Quick Attack', owner: 0, heroIdx: 2 }), { name: 'Quick Attack', owner: 0, heroIdx: 2, cardType: 'Attack' });
  t.e._currentEffectSource = null;
  assert.equal(t.e._ursacheKurz(), null);
});

test('Zentrales Kettenfenster: Martyry gegen MEINEN laufenden Spell wird negiert (Platzhalter mit Ursache)', async () => {
  const t = neu();
  t.e._currentEffectSource = { cardName: 'Fireball', owner: 1, cardType: 'Spell', heroIdx: 0 };
  const r = await t.e._zentralesKettenfenster(0, 'Martyry', 'Spell', { sourceOwner: 1 });
  assert.equal(r?.negated, true);
  assert.deepEqual(t.gs.players[1].hand, []);
  assert.ok(t.gs.players[1].discardPile.includes(CARD));
  const anim = t.events.find(([n, d]) => n === 'play_zone_animation' && d.type === 'getaway_burrow');
  assert.ok(anim, 'Animation gesendet');
  assert.equal(anim[1].owner, 1); assert.equal(anim[1].heroIdx, 0);
});

test('Zentrales Kettenfenster: gegen eine Reaction auf den Spell des GEGNERS wird nichts angeboten', async () => {
  const t = neu();
  t.e._currentEffectSource = { cardName: 'Fireball', owner: 0, cardType: 'Spell', heroIdx: 0 };
  const r = await t.e._zentralesKettenfenster(0, 'Martyry', 'Spell', { sourceOwner: 0 });
  assert.equal(r, null);
  assert.deepEqual(t.gs.players[1].hand, [CARD]);
  assert.equal(t.prompts.length, 0);
});

test('Echte Kette: Silence auf meinen Spell → Getaway negiert Silence, der Spell bleibt stehen', async () => {
  const t = neu({ oppHand: ['Silence'] });
  const fireball = glied('Fireball', 1, { isInitialCard: true, heroIdx: 0 });
  const chain = await t.e._runReactionWindow(fireball, 'Player played Fireball');
  assert.deepEqual(chain.map(l => [l.cardName, l.negated]), [['Fireball', false], ['Silence', true], [CARD, false]]);
  assert.equal(fireball.negated, false);
  assert.ok(t.gs.players[1].discardPile.includes(CARD));
  assert.ok(t.gs.players[0].discardPile.includes('Silence'));
  assert.ok(t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'getaway_burrow'));
});

test('Echte Kette: der Gegner kontert mit einem zweiten Silence-Effekt (Unguarded Gate) → Getaway wird negiert, Silence gilt wieder', async () => {
  const t = neu({ oppHand: ['Silence', 'Unguarded Gate'] });
  const fireball = glied('Fireball', 1, { isInitialCard: true, heroIdx: 0 });
  const chain = await t.e._runReactionWindow(fireball, 'Player played Fireball');
  assert.deepEqual(chain.map(l => [l.cardName, l.negated]), [['Fireball', true], ['Silence', false], [CARD, true], ['Unguarded Gate', false]]);
});

test('Kein Angebot, wenn kein Held den Spell wirken kann', async () => {
  const t = neu({ oppHand: ['Silence'], stufeOk: false });
  const fireball = glied('Fireball', 1, { isInitialCard: true, heroIdx: 0 });
  const chain = await t.e._runReactionWindow(fireball, 'Player played Fireball');
  assert.deepEqual(chain.map(l => [l.cardName, l.negated]), [['Fireball', true], ['Silence', false]]);
  assert.deepEqual(t.gs.players[1].hand, [CARD]);
});

// ── Echte Spielwege (server.js `doPlaySpell`, echte Reaktionsfenster): Silence (Kette), Flooding (Surprise), Martyry (Umleitung), Spectral Armor (Senkung) ──
const { spawnSync } = require('child_process');
const r = spawnSync(process.execPath, [path.join(__dirname, 'stubborn-getaway.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice('ERGEBNIS '.length)) : null;

test('Spielweg: Silence — ohne Getaway wird mein Fireball negiert, mit Getaway wirkt er (Getaway und Silence in der Ablage)', () => {
  assert.ok(E, 'Spielweg lief nicht: ' + (r.stderr || '').slice(-500));
  assert.deepEqual(E.ohneSilence.hp, [150, 0, 0]);
  assert.deepEqual(E.silenceOhneGetaway.hp, [0, 0, 0]);
  assert.deepEqual(E.silenceMitGetaway.hp, [150, 0, 0]);
  assert.ok(E.silenceMitGetaway.ablageA.includes(CARD) && E.silenceMitGetaway.ablageB.includes('Silence'));
  assert.deepEqual(E.silenceMitGetaway.fragen, ['Silence', CARD]);
});

test('Spielweg: Flooding (Surprise-Aktivierung) wird negiert, mein Fireball trifft', () => {
  assert.deepEqual(E.floodingOhne.hp, [0, 0, 0]);
  assert.deepEqual(E.floodingMit.hp, [150, 0, 0]);
  assert.ok(E.floodingMit.ablageA.includes(CARD));
});

test('Spielweg: Martyry (Umleitung, Hand-Reaktion im Zielfenster) wird negiert — der Treffer bleibt auf dem gewählten Helden', () => {
  assert.deepEqual(E.martyryOhne.hp, [0, 150, 0], 'ohne Getaway auf den Martyry-Helden umgeleitet');
  assert.deepEqual(E.martyryMit.hp, [150, 0, 0]);
  assert.ok(E.martyryMit.ablageA.includes(CARD) && E.martyryMit.ablageB.includes('Martyry'));
});

test('Spielweg: Spectral Armor (Schadenssenkung, Hand-Reaktion im Schadensfenster) wird beantwortet', () => {
  assert.deepEqual(E.armorMit.fragen, ['Spectral Armor', CARD]);
  assert.ok(E.armorMit.ablageA.includes(CARD));
  assert.deepEqual(E.armorMit.hp, [150, 0, 0]);
});
