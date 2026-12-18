'use strict';
// Definitely not Andras, the Human Weapon: Aufstieg (Andras + Wanted Poster, alle anderen Helden besiegt), Attacks treffen alle gegnerischen Ziele, nie mehr als 100 Schaden, Treffer-Effekte je Ziel, Kugelhagel.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/definitely-not-andras-the-human-weapon');
const AR = require('../cards/effects/_arrows-shared');

const CARD = 'Definitely not Andras, the Human Weapon';
const BASIS = 'Andras, the Human Weapon';
const ALLE = require('../data/cards.json');
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu({ held = CARD, poster = true, andere = [0, 0] } = {}) {
  const leer = () => [[], [], []];
  const gs = { turn: 5, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: [
      { name: held, hp: 400, maxHp: 400, atk: 500, baseAtk: 500, statuses: {} },
      { name: 'I1', hp: andere[0], maxHp: 400, atk: 40, statuses: {} },
      { name: 'I2', hp: andere[1], maxHp: 400, atk: 40, statuses: {} },
    ], abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
    { username: 'Gegner', socketId: 's2', hand: [], mainDeck: [], discardPile: [], deletedPile: [], heroes: [0, 1, 2].map(i => ({ name: `G${i}`, hp: 400, maxHp: 400, atk: 40, statuses: {} })), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []] },
  ] };
  if (poster) gs.players[0].supportZones[0][0] = ['Wanted Poster'];
  gs.players[1].supportZones[0][0] = ['Archer']; gs.players[1].supportZones[1][1] = ['Cavalry'];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.isCpuPlayer = () => true; e.showTriggeredEffect = async () => {};
  const heroInst = e._trackCard(held, 0, 'hero', 0, -1);
  if (poster) e._trackCard('Wanted Poster', 0, 'support', 0, 0);
  const archer = e._trackCard('Archer', 1, 'support', 0, 0), cav = e._trackCard('Cavalry', 1, 'support', 1, 1);
  const erster = { id: 'hero-1-0' };
  e._getCpuTargetResponse = async (liste) => [(liste.find(t => t.id === erster.id) || liste[0]).id];
  const fragen = [];
  e.promptGeneric = async (pi, p) => { fragen.push(p); return true; };
  return { e, gs, events, heroInst, archer, cav, erster, fragen, hero: gs.players[0].heroes[0], gegner: gs.players[1] };
}

/** Eine Attack („Attack") spielen: Hauptwurf, danach der Heldenhaken (wie `afterSpellResolved` des Servers). */
async function spieleAttack(t, name = 'Attack') {
  const gs = t.gs, e = t.e;
  gs._spellDamageLog = [];
  const inst = e._trackCard(name, 0, 'hand', 0, -1);
  await e.runHooks('onPlay', { _onlyCard: inst, playedCard: inst, cardName: name, zone: 'hand', heroIdx: 0, _skipReactionCheck: true });
  e._untrackCard(inst.id);
  const unique = []; const seen = new Set();
  for (const x of (gs._spellDamageLog || [])) if (!seen.has(x.id)) { seen.add(x.id); unique.push(x); }
  const card = ALLE.find(c => c.name === name);
  await e.runHooks('afterSpellResolved', { heroOwner: 0, spellName: name, spellCardData: card, heroIdx: 0, casterIdx: 0, damageTargets: unique, fremdTreffer: 0, isSecondCast: false, _skipReactionCheck: true });
  delete gs._spellDamageLog;
  return unique;
}

test('Kartendaten: Text (100), Fullart, Art, Skript', () => {
  const k = ALLE.find(c => c.name === CARD);
  assert.match(k.effect, /they can never deal more than 100 damage\.$/);
  assert.equal(k.cardType, 'Ascended Hero'); assert.equal(k.startingAbility1, 'Toughness 3');
  assert.equal(require('../data/card-render.json').cards[CARD].f, 'fullartHero');
  assert.equal(require('../data/card-art/index.json')[CARD].id, 'Definitely_not_Andras_the_Human_Weapon');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data/card-art/native/Definitely_not_Andras_the_Human_Weapon.png')));
  assert.match(require('../data/i18n/de-cards.json')[CARD].effect, /100 Schaden verursachen\.$/);
  assert.equal(S.attackSchadenDeckel, 100); assert.equal(S.kugelhagel, true);
});

test('Aufstieg: Andras + Wanted Poster + alle anderen Helden besiegt; sonst nicht', () => {
  const ok = neu({ held: BASIS });
  assert.equal(S.ascensionCondition(ok.gs, 0, 0, ok.e, 0), true);
  const ohne = neu({ held: BASIS, poster: false }); assert.equal(S.ascensionCondition(ohne.gs, 0, 0, ohne.e, 0), false, 'ohne Wanted Poster');
  const lebt = neu({ held: BASIS, andere: [0, 50] });
  assert.equal(S.ascensionCondition(lebt.gs, 0, 0, lebt.e, 0), false, 'ein anderer Held lebt');
  const falsch = neu({ held: 'Alex, Trainer of Heroes' }); assert.equal(S.ascensionCondition(falsch.gs, 0, 0, falsch.e, 0), false, 'falsche Basis');
  const e = ok.e;
  assert.ok(e.getAscendedFormsFor(BASIS).includes(CARD));
  assert.equal(e.isAscensionConditionUnskippable(CARD), true, 'kann nicht ignoriert/ersetzt werden');
});

test('Deckel: Angriffsschaden dieses Helden ist nie über 100 — Held und Kreatur', async () => {
  const t = neu();
  const src = { name: 'Attack', owner: 0, heroIdx: 0, controller: 0 };
  const h = t.gegner.heroes[0];
  await t.e.actionDealDamage(src, h, 500, 'attack');
  assert.equal(h.hp, 300, 'nur 100');
  await t.e.actionDealCreatureDamage(src, t.cav, 500, 'attack', { sourceOwner: 0, canBeNegated: true });
  assert.equal(t.cav.counters._damageTakenAmount, 100, 'Kreatur: höchstens 100');
  const h2 = t.gegner.heroes[1];
  await t.e.actionDealDamage({ name: 'Zauber', owner: 0, heroIdx: 0, controller: 0 }, h2, 500, 'destruction_spell');
  assert.equal(h2.hp, 0, 'Spells sind kein Angriff: kein Deckel');
});

test('Hit all: die Attack trifft ALLE gegnerischen Helden und Kreaturen, je höchstens 100', async () => {
  const t = neu();
  const hp0 = [0, 1, 2].map(i => t.gegner.heroes[i].hp);
  await spieleAttack(t);
  for (let i = 0; i < 3; i++) assert.equal(t.gegner.heroes[i].hp, hp0[i] - 100, `Held ${i}: 100 Schaden`);
  assert.ok(t.archer.counters._damageTakenAmount > 0 && t.archer.counters._damageTakenAmount <= 100, 'Archer getroffen, höchstens 100');
  assert.equal(t.cav.counters._damageTakenAmount, 100, 'Cavalry getroffen, genau 100');
});

test('Kein Hit-all, wenn die Attack nichts getroffen hat', async () => {
  const t = neu();
  const hpVor = t.gegner.heroes.map(h => h.hp);
  const ctx = t.e._createContext(t.heroInst, { spellName: 'Attack', spellCardData: ALLE.find(c => c.name === 'Attack'), heroIdx: 0, casterIdx: 0, heroOwner: 0, damageTargets: [], isSecondCast: false });
  await S.hooks.afterSpellResolved(ctx);
  assert.deepEqual(t.gegner.heroes.map(h => h.hp), hpVor);
});

test('Treffer-Effekt „genau 1 Ziel" läuft je Ziel: Blade of the Frostbringer friert JEDES getroffene Ziel ein', async () => {
  const t = neu();
  t.gs.players[0].supportZones[0][1] = ['Blade of the Frostbringer'];
  t.e._trackCard('Blade of the Frostbringer', 0, 'support', 0, 1);
  await spieleAttack(t);
  const gefroren = t.gegner.heroes.filter(h => h.statuses?.frozen).length;
  assert.equal(gefroren, 3, 'alle drei Helden eingefroren');
  assert.ok(t.archer.counters.frozen || t.archer.zone !== 'support', 'Kreatur ebenfalls');
});

test('Anzeige: Heldenvertrag `kugelhagel` öffnet das Schild; der Hagel kommt einmal, Folgetreffer ohne Bild', async () => {
  const t = neu();
  t.e.room = { players: [], spectators: [] };
  const link = { isInitialCard: true, cardType: 'Attack', owner: 0, casterHeroIdx: 0 };
  const schild = AR.pfeilSchildOeffnen(t.e, [link], link);
  assert.ok(schild && schild.kugel, 'Schild offen');
  t.e._broadcastEvent = (n, d) => t.events.push([n, d]);
  const src = { name: 'Attack', owner: 0, heroIdx: 0, heroOwner: 0, controller: 0 };
  const ziele = AR.kugelhagelZiele(t.e, 0);
  assert.equal(ziele.length, 5, '3 Helden + 2 Kreaturen');
  assert.equal(await AR.kugelhagel(t.e, src), true);
  assert.equal(t.events.filter(([n]) => n === 'play_bullet_storm').length, 1);
  assert.equal(t.events.find(([n]) => n === 'play_bullet_storm')[1].targets.length, 5);
  await AR.kugelhagel(t.e, src);
  assert.equal(t.events.filter(([n]) => n === 'play_bullet_storm').length, 1, 'kein zweiter Hagel');
  AR.pfeilSchildSchliessen(t.e, schild);
  assert.equal(t.e._pfeilSchild || null, null);
});

test('Client: Handler und Klang für `play_bullet_storm`', () => {
  const b = lies('public/app-board.jsx');
  assert.ok(/socket\.on\('play_bullet_storm', onBulletStorm\)/.test(b));
  assert.ok(/socket\.off\('play_bullet_storm', onBulletStorm\)/.test(b));
  assert.ok(/art: 'geschoss'/.test(b));
});
