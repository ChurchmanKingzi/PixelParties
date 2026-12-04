'use strict';
// Mana-Consuming Blade: +10 ATK, und „whenever the equipped Hero is hit by a Spell, it heals for 100 HP (before the Spell resolves)" (echte Engine, Brett-Post-Target-Fenster).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');

const BLADE = 'Mana-Consuming Blade';

/** Spieler 0 trägt die Klinge an Held 0; Spieler 1 wirkt. Held 0 steht bei 300/500 HP. */
function neu({ hp = 300 } = {}) {
  const leer = () => [[], [], []];
  const held = (n, h) => [{ name: n, hp: h, maxHp: 500, statuses: {} }, { name: 'Held ' + n + '2', hp: h, maxHp: 500, statuses: {} }, { name: null, hp: 0 }];
  const gs = { turn: 4, activePlayer: 1, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: null, gold: 0, hand: [], heroes: held('A', hp), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Cavalry', 'Cavalry'], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: null, gold: 0, hand: [], heroes: held('B', 500), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Cavalry', 'Cavalry'], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = 1;
  gs.players[0].supportZones[0][4] = [BLADE];
  const inst = e._trackCard(BLADE, 0, 'support', 0, 4);
  return { e, gs, inst };
}
const heldZiel = (pi = 0, hi = 0) => ({ type: 'hero', owner: pi, heroIdx: hi, cardName: 'x' });
const quelle = (name, owner = 1) => ({ name, owner, controller: owner, heroIdx: 0 });

test('Skript und Kartentext', () => {
  const k = require('../data/cards.json').find(c => c.name === BLADE);
  assert.equal(k.cardType, 'Artifact'); assert.equal(k.subtype, 'Equipment'); assert.equal(k.cost, 10);
  assert.match(k.effect, /whenever the equipped Hero is hit by a Spell, it heals for 100 HP \(before the Spell resolves\)\.$/);
  const s = require('../cards/effects/mana-consuming-blade');
  assert.equal(s.isEquip, true); assert.equal(s.isPostTargetBoardNachReaktion, true); assert.equal(s.affectFenster, true);
});

test('Spell trifft den Träger (Schadens-Fenster): 100 HP Heilung VOR dem Effekt', async () => {
  const t = neu();
  await t.e.preDamageMultiTargetWindow(quelle('Fireball'), [heldZiel()]);
  assert.equal(t.gs.players[0].heroes[0].hp, 400);
});

test('auch ein EIGENER Spell zählt', async () => {
  const t = neu();
  await t.e.preDamageMultiTargetWindow(quelle('Fireball', 0), [heldZiel()]);
  assert.equal(t.gs.players[0].heroes[0].hp, 400);
});

test('nur ein Mal je Spell-Auflösung und Held — ein zweites Fenster derselben Auflösung heilt nicht erneut', async () => {
  const t = neu();
  t.e._currentEffectSource = { cardName: 'Fireball', cardType: 'Spell', owner: 1 };
  await t.e.preDamageMultiTargetWindow(quelle('Fireball'), [heldZiel()]);
  await t.e.preDamageMultiTargetWindow(quelle('Fireball'), [heldZiel()]);
  assert.equal(t.gs.players[0].heroes[0].hp, 400);
  t.e._currentEffectSource = { cardName: 'Fireball', cardType: 'Spell', owner: 1 };   // neuer Spell: wieder eine Heilung
  await t.e.preDamageMultiTargetWindow(quelle('Fireball'), [heldZiel()]);
  assert.equal(t.gs.players[0].heroes[0].hp, 500);
});

test('kein Spell (Attack) heilt nicht', async () => {
  const t = neu();
  await t.e.preDamageMultiTargetWindow(quelle('Alliance'), [heldZiel()]);
  assert.equal(t.gs.players[0].heroes[0].hp, 300);
});

test('ein anderer Held (nicht der Träger) löst nichts aus; Kreaturen im Support des Trägers auch nicht', async () => {
  const t = neu();
  await t.e.preDamageMultiTargetWindow(quelle('Fireball'), [heldZiel(0, 1)]);
  await t.e.preDamageMultiTargetWindow(quelle('Fireball'), [{ type: 'creature', owner: 0, heroIdx: 0, slotIdx: 0, cardName: 'Cavalry' }]);
  assert.equal(t.gs.players[0].heroes[0].hp, 300);
  assert.equal(t.gs.players[0].heroes[1].hp, 300);
});

test('Heilung deckelt bei Max-HP; bei vollen HP geschieht nichts', async () => {
  const a = neu({ hp: 450 });
  await a.e.preDamageMultiTargetWindow(quelle('Fireball'), [heldZiel()]);
  assert.equal(a.gs.players[0].heroes[0].hp, 500);
  const b = neu({ hp: 500 });
  const logs = []; const l0 = b.e.log.bind(b.e); b.e.log = (typ, d) => { logs.push(typ); return l0(typ, d); };
  await b.e.preDamageMultiTargetWindow(quelle('Fireball'), [heldZiel()]);
  assert.equal(b.gs.players[0].heroes[0].hp, 500);
  assert.ok(!logs.includes('mana_consuming_blade_heal'));
});

test('Spell-Wirkung ohne Zielwahl („Affected"-Fenster, z. B. Heilung/Status/Buff) löst ebenfalls aus', async () => {
  const t = neu();
  t.e._currentEffectSource = { cardName: 'Cure', cardType: 'Spell', owner: 1 };
  await t.e.heroAffectWindow(0, 0);
  assert.equal(t.gs.players[0].heroes[0].hp, 400);
});

test('gefallener Träger: keine Heilung', async () => {
  const t = neu({ hp: 0 });
  await t.e.preDamageMultiTargetWindow(quelle('Fireball'), [heldZiel()]);
  assert.equal(t.gs.players[0].heroes[0].hp, 0);
});

test('NEGIERTER Treffer zählt nicht: Effekt-Immunität dieser Auflösung (Accidental Dodge, Test Flight, Escape Device) → keine Heilung', async () => {
  const t = neu();
  const q = quelle('Fireball');
  t.e.grantEffectImmunity(0, 0, q, { ueberFenster: true });   // wie die Reaktion es im Fenster tut
  await t.e.preDamageMultiTargetWindow(q, [heldZiel()]);
  assert.equal(t.gs.players[0].heroes[0].hp, 300, 'ausgewichen: nicht getroffen');
});

test('NEGIERTE Quelle zählt nicht', async () => {
  const t = neu();
  const q = quelle('Fireball'); q._attackNegated = true;
  await t.e.preDamageMultiTargetWindow(q, [heldZiel()]);
  assert.equal(t.gs.players[0].heroes[0].hp, 300);
});

test('Anti Magic am Träger (Spell unterhalb der Schranke): unberührbar, also nicht getroffen', async () => {
  const t = neu();
  t.gs.players[0].heroes[0].buffs = { magic_immune: { level: 3 } };
  await t.e.preDamageMultiTargetWindow(quelle('Fireball'), [heldZiel()]);
  assert.equal(t.gs.players[0].heroes[0].hp, 300);
});

test('Umlenkung: nur der Held in der Zielliste NACH den Reaktionen zählt (hier: Ziel ist nur Held 1, nicht der Träger)', async () => {
  const t = neu();
  await t.e._checkPostTargetBoardNach([{ type: 'hero', owner: 0, heroIdx: 1, cardName: 'x' }], quelle('Fireball'), {});
  assert.equal(t.gs.players[0].heroes[0].hp, 300);
  await t.e._checkPostTargetBoardNach([{ type: 'hero', owner: 0, heroIdx: 0, cardName: 'x' }], quelle('Fireball'), {});
  assert.equal(t.gs.players[0].heroes[0].hp, 400);
});
