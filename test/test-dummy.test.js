'use strict';
// Test Dummy: „Once per turn, when the corresponding Hero would be chosen by an Attack, Spell or Creature effect, you may redirect that Attack/Spell/effect to this Creature instead.
// Damage this Creature takes cannot be reduced or negated. If this Creature is defeated by redirected damage, draw as many cards as there are Artifacts equipped to all your Heroes."
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/test-dummy');

const CARD = 'Test Dummy';

function neu() {
  const leer = () => [[], [], []];
  const hs = (pre) => [0, 1, 2].map(i => (i < 2 ? { name: `${pre}${i}`, hp: 400, maxHp: 400, atk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 1, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], heroes: hs('I'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Fireball', 'Fireball', 'Fireball', 'Fireball', 'Fireball'], discardPile: [], deletedPile: [] },
    { username: 'Gegner', socketId: 's2', hand: [], heroes: hs('G'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [], prompts = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e.antwort = { confirmed: true };
  e.promptGeneric = async (pi, d) => { prompts.push([pi, d.type, d.title, d.message]); return e.antwort; };
  const kreatur = (pi, hi, slot, name) => { gs.players[pi].supportZones[hi][slot] = [name]; return e._trackCard(name, pi, 'support', hi, slot); };
  return { e, gs, events, prompts, kreatur };
}
const heldZiel = (pi, hi, name) => ({ id: `hero-${pi}-${hi}`, type: 'hero', owner: pi, heroIdx: hi, cardName: name });
const kreaturZiel = (inst) => ({ id: `equip-${inst.owner}-${inst.heroIdx}-${inst.zoneSlot}`, type: 'equip', owner: inst.owner, heroIdx: inst.heroIdx, slotIdx: inst.zoneSlot, cardName: inst.name, cardInstance: inst });
const quelle = (name, owner, zone = 'hand') => ({ name, owner, controller: owner, heroIdx: 0, zone });
const steht = (t, inst) => ((t.gs.players[inst.owner].supportZones[inst.heroIdx] || [])[inst.zoneSlot] || []).length > 0;

test('Kartentext, Level 0, Art und Skript', () => {
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.level, 0); assert.equal(k.hp, 1);
  assert.equal(k.effect, 'Once per turn, when the corresponding Hero would be chosen by an Attack, Spell or Creature effect, you may redirect that Attack/Spell/effect to this Creature instead. Damage this Creature takes cannot be reduced or negated. If this Creature is defeated by redirected damage, draw as many cards as there are Artifacts equipped to all your Heroes.');
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'TestDummy');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'TestDummy.png')));
  assert.equal(S.isBoardRedirect, true);
});

test('Umleitung: gewählter Held der Spalte wird auf die Kreatur umgeleitet (Spell, Attack, Creature-Effekt), einmal pro Zug', async () => {
  const t = neu();
  const d = t.kreatur(0, 0, 0, CARD);
  const held = heldZiel(0, 0, 'I0'), valid = [held, heldZiel(0, 1, 'I1'), kreaturZiel(d)];
  const r = await t.e._checkTargetRedirectOnce(0, held, valid, {}, quelle('Fireball', 1));
  assert.ok(r, 'umgeleitet'); assert.equal(r.id, `equip-0-0-0`);
  assert.equal(t.events.filter(([n, x]) => n === 'play_zone_animation' && x.type === 'test_dummy_lure').length, 1);
  const noch = await t.e._checkTargetRedirectOnce(0, held, valid, {}, quelle('Fireball', 1));
  assert.equal(noch, null, 'einmal pro Zug');
  // nächster Zug: wieder frei
  t.gs.turn++;
  assert.ok(await t.e._checkTargetRedirectOnce(0, held, valid, {}, quelle('Quick Attack', 1)), 'Attack');
  t.gs.turn++;
  assert.ok(await t.e._checkTargetRedirectOnce(0, held, valid, {}, quelle('Spearman', 1, 'support')), 'Creature-Effekt');
});

test('Kein Angebot: anderer Held, Heldeneffekt, Kreatur nicht wählbar; „Nein" verbraucht nichts; auch eigene Spells zählen', async () => {
  const t = neu();
  const d = t.kreatur(0, 0, 0, CARD);
  const andere = heldZiel(0, 1, 'I1'), held = heldZiel(0, 0, 'I0');
  assert.equal(await t.e._checkTargetRedirectOnce(0, andere, [held, andere, kreaturZiel(d)], {}, quelle('Fireball', 1)), null, 'nur der zugehörige Held');
  assert.equal(await t.e._checkTargetRedirectOnce(0, held, [held, kreaturZiel(d)], {}, quelle('Fireball', 1, 'hero')), null, 'Heldeneffekt: kein Angebot');
  assert.equal(await t.e._checkTargetRedirectOnce(0, held, [held, { ...kreaturZiel(d), ineligible: true }], {}, quelle('Fireball', 1)), null, 'Kreatur nicht wählbar');
  t.e.antwort = { confirmed: false };
  assert.equal(await t.e._checkTargetRedirectOnce(0, held, [held, kreaturZiel(d)], {}, quelle('Fireball', 1)), null, 'Nein');
  t.e.antwort = { confirmed: true };
  assert.ok(await t.e._checkTargetRedirectOnce(0, held, [held, kreaturZiel(d)], {}, quelle('Fireball', 1)), 'Nein hat nichts verbraucht');
  const u = neu(); const d2 = u.kreatur(0, 0, 0, CARD);
  assert.ok(await u.e._checkTargetRedirectOnce(0, heldZiel(0, 0, 'I0'), [heldZiel(0, 0, 'I0'), kreaturZiel(d2)], {}, quelle('Fireball', 0)), 'eigener Spell auf den eigenen Helden: kein Gegnerzwang');
});

test('Negierte Kreatur leitet nicht um', async () => {
  const t = neu();
  const d = t.kreatur(0, 0, 0, CARD); d.counters.negated = true;
  const held = heldZiel(0, 0, 'I0');
  assert.equal(await t.e._checkTargetRedirectOnce(0, held, [held, kreaturZiel(d)], {}, quelle('Fireball', 1)), null);
});

test('Schaden an der Kreatur ist unreduzierbar und nicht negierbar (jeder Schaden)', () => {
  const t = neu();
  const d = t.kreatur(0, 0, 0, CARD);
  const entries = [{ inst: d, source: quelle('X', 1), cancelled: false }, { inst: { id: 'anderer' }, source: quelle('X', 1) }];
  S.hooks.beforeCreatureDamageBatch({ card: d, cardZone: 'support', _engine: t.e, entries });
  assert.equal(entries[0].cannotBeReduced, true); assert.equal(entries[0].canBeNegated, false); assert.equal(entries[0].cannotBeNegated, true);
  assert.equal(entries[1].cannotBeReduced, undefined, 'andere Ziele unberührt');
});

test('Tod durch umgeleiteten Schaden: so viele Karten ziehen wie Artefakte an ALLEN eigenen Helden (nicht an Gegnerhelden)', async () => {
  const t = neu();
  const d = t.kreatur(0, 0, 0, CARD);
  t.kreatur(0, 0, 1, 'Heart of Ice'); t.kreatur(0, 1, 0, 'Heart of Ice'); t.kreatur(1, 0, 0, 'Heart of Ice');   // 2 eigene, 1 gegnerisches
  assert.equal(S._test.ausgeruesteteArtefakte(t.e, 0), 2);
  const held = heldZiel(0, 0, 'I0');
  const r = await t.e._checkTargetRedirectOnce(0, held, [held, kreaturZiel(d)], {}, quelle('Fireball', 1));
  assert.ok(r);
  const hand0 = t.gs.players[0].hand.length;
  await t.e.actionDealCreatureDamage(quelle('Fireball', 1), d, 100, 'spell', { sourceOwner: 1 });
  assert.equal(steht(t, d), false);
  assert.equal(t.gs.players[0].hand.length - hand0, 2, 'zwei Karten gezogen');
});

test('Tod durch NICHT umgeleiteten Schaden (direkt gewählt): kein Kartenzug', async () => {
  const t = neu();
  const d = t.kreatur(0, 0, 0, CARD);
  t.kreatur(0, 0, 1, 'Heart of Ice');
  await t.e.actionDealCreatureDamage(quelle('Fireball', 1), d, 100, 'spell', { sourceOwner: 1 });
  assert.equal(steht(t, d), false);
  assert.equal(t.gs.players[0].hand.length, 0);
});

test('Umgeleiteter Schaden ohne Artefakte: nichts zu ziehen; Umleitung einer anderen Karte verfällt', async () => {
  const t = neu();
  const d = t.kreatur(0, 0, 0, CARD);
  const held = heldZiel(0, 0, 'I0');
  await t.e._checkTargetRedirectOnce(0, held, [held, kreaturZiel(d)], {}, quelle('Fireball', 1));
  await t.e.actionDealCreatureDamage(quelle('Fireball', 1), d, 100, 'spell', { sourceOwner: 1 });
  assert.equal(t.gs.players[0].hand.length, 0);
});
