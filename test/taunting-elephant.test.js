'use strict';
// Taunting Elephant: zu Beginn jedes eigenen Zuges ein Ziel wählen und 40 × (Creatures ohne aktiven Effekt auf dem Brett) Schaden zufügen; der Elefant zählt mit.
// Dazu die Stampede-Animation (app-fx-92): Anbindung, Klänge, Pixelart.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/taunting-elephant');

const NAME = 'Taunting Elephant';
const karte = (n) => require('../data/cards.json').find(c => c.name === n);

/** Spieler 0 (am Zug) mit Held 0; Spieler 1 mit Held 0. `dazu`: Support-Karten [pi, slot, name]. Der Elefant steht bei Spieler 0 in Zone 0. */
function neu({ aktiv = 0, dazu = [] } = {}) {
  const leer = () => [[], [], []];
  const spieler = (n, pre) => ({
    username: n, socketId: n === 'A' ? null : 's1', gold: 0, hand: [], heroes: [{ name: `${pre}0`, hp: 500, maxHp: 500, atk: 10, baseAtk: 10, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
    abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], areaZone: [],
  });
  const gs = { turn: 3, activePlayer: aktiv, currentPhase: 0, log: [], hoptUsed: {}, areaZones: [[], []], players: [spieler('A', 'Ha'), spieler('B', 'Hb')] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {};
  const events = []; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = 1; e.showTriggeredEffect = async () => {};
  const setze = (pi, slot, name) => {
    gs.players[pi].supportZones[0][slot] = [name];
    return e._trackCard(name, pi, 'support', 0, slot);
  };
  const elefant = setze(0, 0, NAME);
  const andere = dazu.map(([pi, slot, name]) => setze(pi, slot, name));
  return { e, gs, events, elefant, andere };
}
const ctxFuer = (t, inst = t.elefant, extra = {}) => ({
  _engine: t.e, card: inst, cardOwner: inst.owner, cardController: inst.owner, cardHeroOwner: inst.owner, cardHeroIdx: 0, cardName: NAME,
  promptDamageTarget: async (cfg) => { t.fragen.push(cfg); return t.wahl; },
  dealDamage: async (h, n) => { t.treffer.push(['hero', h.name, n]); h.hp -= n; },
  ...extra,
});
function vorbereiten(t, wahl) {
  t.fragen = []; t.treffer = [];
  t.wahl = wahl;
  t.e.actionDealCreatureDamage = async (src, inst, n) => { t.treffer.push(['creature', inst.name, n]); };
}
const heldZiel = (t, owner = 1) => ({ type: 'hero', owner, heroIdx: 0, cardName: t.gs.players[owner].heroes[0].name });

test('Kartendaten: Creature Lv2, 100 HP, Summoning Magic; Text nach Spielgestalter-Vorgabe', () => {
  const k = karte(NAME);
  assert.equal(k.cardType, 'Creature'); assert.equal(k.level, 2); assert.equal(k.hp, 100); assert.equal(k.spellSchool1, 'Summoning Magic');
  assert.equal(k.effect, 'At the beginning of each of your turns, choose a target and deal damage to it equal to 40 times the number of Creatures on the board that do not have an active effect.');
  assert.deepEqual(S.activeIn, ['support']);
  assert.equal(typeof S.hooks.onTurnStart, 'function');
});

test('Allein auf dem Brett: der Elefant zählt sich selbst — 40 Schaden', async () => {
  const t = neu();
  vorbereiten(t, heldZiel(t));
  await S.hooks.onTurnStart(ctxFuer(t));
  assert.equal(t.fragen.length, 1);
  assert.equal(t.fragen[0].baseDamage, 40);
  assert.equal(t.fragen[0].cancellable, false, 'Pflichtwahl');
  assert.deepEqual(t.treffer, [['hero', 'Hb0', 40]]);
});

test('Zählung: beide Seiten, nur offene Creatures OHNE aktiven Effekt', async () => {
  // Archer (ohne), Skeleton Mage (aktiver Effekt), Cheeky Monkee (aktiver Effekt) auf beiden Seiten gemischt
  const ohne = ['Archer'];
  const mit = ['Skeleton Mage', 'Cheeky Monkee'];
  for (const n of [...ohne, ...mit]) assert.ok(karte(n), n);
  const t = neu({ dazu: [[0, 1, 'Archer'], [1, 0, 'Archer'], [0, 2, 'Skeleton Mage'], [1, 1, 'Cheeky Monkee']] });
  assert.equal(S.hatAktivenEffekt(t.andere[0]), false);
  assert.equal(S.hatAktivenEffekt(t.andere[2]), true);
  assert.equal(S.hatAktivenEffekt(t.andere[3]), true);
  const liste = S.creaturesOhneAktivenEffekt(t.e);
  assert.deepEqual(liste.map(c => c.name).sort(), ['Archer', 'Archer', NAME]);
  vorbereiten(t, heldZiel(t));
  await S.hooks.onTurnStart(ctxFuer(t));
  assert.equal(t.fragen[0].baseDamage, 120);
  assert.deepEqual(t.treffer, [['hero', 'Hb0', 120]]);
});

test('Verdeckte Karten und Nicht-Creatures zählen nicht', async () => {
  const t = neu({ dazu: [[0, 1, 'Archer'], [1, 0, 'Archer']] });
  t.andere[1].faceDown = true;
  assert.deepEqual(S.creaturesOhneAktivenEffekt(t.e).map(c => c.name).sort(), ['Archer', NAME]);
  const equip = t.e._trackCard('Wooden Sword', 0, 'support', 0, 2);   // irgendein Nicht-Creature in der Support Zone
  t.gs.players[0].supportZones[0][2] = ['Wooden Sword'];
  const karteDaten = karte('Wooden Sword');
  if (karteDaten && karteDaten.cardType !== 'Creature') assert.equal(S.creaturesOhneAktivenEffekt(t.e).includes(equip), false);
});

test('Nur im EIGENEN Zug: im Gegnerzug passiert nichts', async () => {
  const t = neu({ aktiv: 1 });
  vorbereiten(t, heldZiel(t));
  await S.hooks.onTurnStart(ctxFuer(t));
  assert.equal(t.fragen.length, 0); assert.deepEqual(t.treffer, []);
});

test('Ziel Creature: Creature-Schaden mit voller Summe; Stampede-Ereignis mit allen Läufern und dem Ziel', async () => {
  const t = neu({ dazu: [[0, 1, 'Archer'], [1, 0, 'Archer']] });
  const gegner = t.andere[1];
  vorbereiten(t, { type: 'equip', owner: 1, heroIdx: 0, slotIdx: 0, cardName: 'Archer', cardInstance: gegner });
  await S.hooks.onTurnStart(ctxFuer(t));
  assert.deepEqual(t.treffer, [['creature', 'Archer', 120]]);
  const ev = t.events.find(([n]) => n === 'play_stampede');
  assert.ok(ev, 'play_stampede gesendet');
  assert.equal(ev[1].runners.length, 3);
  assert.deepEqual(ev[1].runners.map(r => r.name).sort(), ['Archer', 'Archer', NAME]);
  assert.deepEqual(ev[1].target, { owner: 1, heroIdx: 0, zoneSlot: 0 });
  assert.ok(ev[1].hitMs > 0);
});

test('Ziel Held: Heldenzone (zoneSlot −1)', async () => {
  const t = neu();
  vorbereiten(t, heldZiel(t));
  await S.hooks.onTurnStart(ctxFuer(t));
  const ev = t.events.find(([n]) => n === 'play_stampede');
  assert.deepEqual(ev[1].target, { owner: 1, heroIdx: 0, zoneSlot: -1 });
});

test('Kein Ziel gewählt: kein Schaden, keine Animation', async () => {
  const t = neu();
  vorbereiten(t, null);
  await S.hooks.onTurnStart(ctxFuer(t));
  assert.deepEqual(t.treffer, []);
  assert.equal(t.events.filter(([n]) => n === 'play_stampede').length, 0);
});

// ── Animation (app-fx-92) ──
const wurzel = path.join(__dirname, '..');
const quelle = fs.readFileSync(path.join(wurzel, 'public', 'app-fx-92.jsx'), 'utf8');

test('app-fx-92: jede Phase (Aufbruch, Hufschläge, Aufprall, Rücktrab) ruft einen Klang; alle Klänge existieren', () => {
  for (const [phase, muster] of [['Aufbruch', /klang\('attack_ram'/], ['Hufschläge', /klang\('placement'/], ['Aufprall', /klang\('heavy_impact'/]]) assert.match(quelle, muster, `Klang für ${phase} fehlt`);
  const namen = new Set([...quelle.matchAll(/klang\('([a-z_0-9]+)'/g)].map(m => m[1]));
  for (const n of namen) assert.ok(fs.existsSync(path.join(wurzel, 'public', 'sounds', n + '.ogg')), `${n}.ogg fehlt`);
});

test('app-fx-92: gebaut, eingebunden, am Socket-Ereignis angeschlossen; Aufprallzeit stimmt mit dem Server überein', () => {
  assert.match(fs.readFileSync(path.join(wurzel, 'scripts', 'build.js'), 'utf8'), /'app-fx-92'/);
  assert.match(fs.readFileSync(path.join(wurzel, 'public', 'index.html'), 'utf8'), /dist\/app-fx-92\.js/);
  const board = fs.readFileSync(path.join(wurzel, 'public', 'app-board.jsx'), 'utf8');
  assert.match(board, /socket\.on\('play_stampede', onStampede\)/);
  assert.match(board, /socket\.off\('play_stampede', onStampede\)/);
  const skript = fs.readFileSync(path.join(wurzel, 'cards', 'effects', 'taunting-elephant.js'), 'utf8');
  assert.match(skript, /STAMPEDE_AUFPRALL_MS = 820/);
  assert.match(quelle, /Number\(o\.hitMs\) \|\| 820/);
});

test('app-fx-92: Pixelart — kein Alpha, keine Drehung, keine Verläufe, keine weichen Schatten', () => {
  assert.equal(/globalAlpha|rotate\(|createLinearGradient|createRadialGradient|shadowBlur|rgba\(/.test(quelle), false);
  assert.match(quelle, /imageSmoothingEnabled = false/);
  assert.match(quelle, /image-rendering:pixelated/);
});
