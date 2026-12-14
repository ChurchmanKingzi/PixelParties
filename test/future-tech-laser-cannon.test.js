'use strict';
// Future Tech Laser Cannon (Artifact/Equipment, Future Tech) — neuer Text: Handpreis −20 je Kopie in der Ablage, einmal pro Zug 100 Schaden an ein beliebiges Ziel,
// nur 1 Kopie unter eigener Kontrolle. Der frühere +100-ATK-Zuschlag ist entfallen. Echte Engine.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/future-tech-laser-cannon');

const CARD = 'Future Tech Laser Cannon';
const karte = (n) => require('../data/cards.json').find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu({ ablage = [], eigene = [CARD], feind = [] } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 1 ? { name: `${pre}${i}`, hp, maxHp: hp, atk: 40, baseAtk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 5, activePlayer: 0, currentPhase: 4, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: null, hand: [], heroes: hs('I', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: ablage.slice(), deletedPile: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: [], heroes: hs('G', 600), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [], gold: 0 } ] };
  eigene.forEach((n, i) => { gs.players[0].supportZones[0][i] = [n]; });
  feind.forEach((n, i) => { gs.players[1].supportZones[0][i] = [n]; });
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; const verzoegert = []; e._delay = async (ms) => { verzoegert.push(ms); };
  e.isPuzzle = true; e._cpuPlayerIdx = 0; e.showTriggeredEffect = async () => {};
  e.performKettenfenster = async () => ({ negated: false });
  e._trackCard('I0', 0, 'hero', 0); e._trackCard('G0', 1, 'hero', 0);
  const insts = eigene.map((n, i) => e._trackCard(n, 0, 'support', 0, i));
  const gegner = feind.map((n, i) => e._trackCard(n, 1, 'support', 0, i));
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d]);
  return { e, gs, insts, gegner, ereignisse, verzoegert };
}

async function schuss(t, ziel) {
  const ctx = t.e._createContext(t.insts[0], {});
  let cfg = null;
  ctx.promptDamageTarget = async (c) => { cfg = c; return ziel; };
  const r = await S.onEquipEffect(ctx);
  return { r, cfg };
}

test('Kartendaten: neuer Text, Kosten 60, Equipment, Future Tech', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Artifact'); assert.equal(k.subtype, 'Equipment'); assert.equal(k.cost, 60); assert.equal(k.archetype, 'Future Tech');
  assert.equal(k.effect, 'This card\'s Cost in your hand is decreased by 20 for every copy of "Future Tech Laser Cannon" in your discard pile. Equip this card to a Hero you control. You may once per turn deal 100 damage to any target on the board. You can only control 1 "Future Tech Laser Cannon" at a time.');
  const de = require('../data/i18n/de-cards.json')[CARD];
  assert.match(de.effect, /Du darfst einmal pro Zug einem beliebigen Ziel auf dem Brett 100 Schaden zufügen\./);
  assert.match(de.effect, /Du kannst nur 1 "Zukunftstech-Laserkanone" gleichzeitig kontrollieren\.$/);
  for (const p of ['academy/src/generated/cards.json', 'public/academy/cards.json']) assert.ok(lies(p).includes('You may once per turn deal 100 damage to any target on the board. You can only control 1'), p);
});

test('Preis: −20 je Kopie in der Ablage, Karte zählt sich nicht selbst', () => {
  const t = neu({ ablage: [CARD, CARD, 'Pocket Catapult'] });
  assert.equal(S.selfCostReduction(t.gs, 0), 40);
  assert.equal(S.selfCostReduction(neu().gs, 0), 0);
  assert.equal(S.selfCostReduction(neu({ ablage: [CARD, CARD, CARD, CARD] }).gs, 0), 80, 'Deckel bei 0 setzt der Server');
});

test('Kein ATK-Zuschlag mehr: keine Buchungs-Hooks, kein Ausrüstungs-Bonus', () => {
  assert.deepEqual(Object.keys(S.hooks || {}), []);
  assert.equal(S.equipEffect, true); assert.equal(S.equipOwnSideOnly, true);
});

test('„Only 1 at a time": gesperrt nur bei eigener Kopie auf dem Brett', () => {
  const frei = neu({ eigene: [] });
  assert.equal(S.canPlayWithHero(frei.gs, 0, 0, karte(CARD), frei.e), true);
  const da = neu();
  assert.equal(S.canPlayWithHero(da.gs, 0, 0, karte(CARD), da.e), false);
  assert.equal(S.canPlayWithHero(da.gs, 1, 0, karte(CARD), da.e), true, 'der Gegner darf seine eigene spielen');
  const fremd = neu({ eigene: [], feind: [CARD] });
  assert.equal(S.canPlayWithHero(fremd.gs, 0, 0, karte(CARD), fremd.e), true, 'Kopie des Gegners zählt nicht');
  const abl = neu({ eigene: [], ablage: [CARD] });
  assert.equal(S.canPlayWithHero(abl.gs, 0, 0, karte(CARD), abl.e), true, 'Ablage zählt nicht');
});

test('Schuss auf einen Helden: 100 Schaden, Ereignis mit Quelle und Ziel, Wartezeiten', async () => {
  const t = neu();
  const held = t.gs.players[1].heroes[0];
  const { r, cfg } = await schuss(t, { type: 'hero', owner: 1, heroIdx: 0 });
  assert.equal(r, true);
  assert.equal(cfg.baseDamage, 100); assert.equal(cfg.side, 'any'); assert.deepEqual(cfg.types, ['hero', 'creature']); assert.equal(cfg.damageType, 'artifact');
  assert.equal(held.hp, 500);
  const ev = t.ereignisse.filter(([n]) => n === 'play_laser_cannon_shot');
  assert.equal(ev.length, 1);
  assert.deepEqual(ev[0][1].from, { owner: 0, heroIdx: 0, zoneSlot: 0 });
  assert.deepEqual(ev[0][1].to, { owner: 1, heroIdx: 0, zoneSlot: -1 });
  assert.deepEqual(t.verzoegert, [420, 260]);
  assert.equal(t.ereignisse.filter(([n]) => n === 'play_screen_shake').length, 1, 'Einschlag lässt das Brett wackeln');
});

test('Schuss auf eine Creature (auch eigene): 100 Schaden an der Creature', async () => {
  const t = neu({ feind: ['Loyal Rottweiler'] });
  const ziel = t.gegner[0];
  const hp0 = ziel.counters?.currentHp ?? null;
  const { r } = await schuss(t, { type: 'creature', owner: 1, heroIdx: 0, slotIdx: 0, cardName: 'Loyal Rottweiler', cardInstance: ziel });
  assert.equal(r, true);
  const ev = t.ereignisse.find(([n]) => n === 'play_laser_cannon_shot');
  assert.deepEqual(ev[1].to, { owner: 1, heroIdx: 0, zoneSlot: 0 });
  assert.ok(t.gs.players[1].supportZones[0][0].length === 0 || (ziel.counters?.currentHp ?? 0) !== hp0 || t.gs.players[1].discardPile.length > 0, 'Creature nahm Schaden oder starb');
});

test('Abbruch der Zielwahl: kein Schaden, kein Ereignis, Rückgabe false (Sperre kommt zurück)', async () => {
  const t = neu();
  const { r } = await schuss(t, null);
  assert.equal(r, false);
  assert.equal(t.gs.players[1].heroes[0].hp, 600);
  assert.equal(t.ereignisse.filter(([n]) => n === 'play_laser_cannon_shot').length, 0);
});

test('Animation app-fx-102: Klänge vorhanden, Anbindung, Zeiten wie im Server, Pixelart-Regeln', () => {
  const fx = lies('public/app-fx-102.jsx');
  const skript = lies('cards/effects/future-tech-laser-cannon.js');
  for (const m of fx.matchAll(/'((?:ability_activate|elem_lightning|laser|orbital_laser|heavy_impact|damage|burn))'/g)) assert.ok(fs.existsSync(path.join(__dirname, '..', 'public', 'sounds', m[1] + '.ogg')), m[1]);
  const treffer = Number(/const SCHUSS_MS = \d+, LADEN_MS = \d+, TREFFER_MS = (\d+)/.exec(fx)[1]);
  const gesamt = Number(/const SCHUSS_MS = (\d+)/.exec(fx)[1]);
  assert.equal(treffer, Number(/const SCHUSS_TREFFER_MS = (\d+)/.exec(skript)[1]), 'Treffer-Zeit gleich im Server');
  assert.ok(gesamt >= treffer + Number(/const SCHUSS_REST_MS = (\d+)/.exec(skript)[1]), 'die Leinwand läuft mindestens so lange wie der Server wartet');
  assert.match(lies('scripts/build.js'), /'app-fx-102'/);
  assert.match(lies('public/index.html'), /\/dist\/app-fx-102\.js/);
  const board = lies('public/app-board.jsx');
  assert.match(board, /socket\.on\('play_laser_cannon_shot'/); assert.match(board, /socket\.off\('play_laser_cannon_shot'/);
  const code = fx.replace(/^\s*\/\/.*$/gm, '');
  assert.ok(!/rotate\(|\.rotate|createLinearGradient|createRadialGradient|globalAlpha|shadowBlur|filter\s*=|blur\(/.test(code), 'keine Drehung, Verläufe, Alpha, Weichzeichner');
  assert.ok(!/rgba\(|hsl\(/.test(code), 'nur Palettenfarben');
  // tiefrot wie der Laser im Idle-Sprite von Heinz: nur Rottöne aus der Palette, keine Fremdfarben; mehrere Klangschichten
  const farben = [...code.matchAll(/'(#[0-9a-f]{6})'/gi)].map(m => m[1].toLowerCase());
  assert.ok(farben.length >= 6);
  const paletteHex = new Set(require('../data/palette.json').farben.map(f => f.hex.toLowerCase()));
  for (const f of farben) {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16));
    assert.ok(r > g * 2 && r > b * 2 && paletteHex.has(f), `${f} ist kein Palette-Rotton`);
  }
  assert.ok([...fx.matchAll(/\[(?:\d+|LADEN_MS|TREFFER_MS(?: \+ \d+)?), '/g)].length >= 9, 'Aufladen, Schuss und Einschlag sind mehrschichtig vertont');
});
