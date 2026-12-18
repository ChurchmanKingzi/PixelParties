'use strict';
// Crying Seagulls (Lv0): „Any damage the corresponding Hero would take, except from Spells, is halved (rounded up)."
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');

const CARD = 'Crying Seagulls';

function neu({ mit = true } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre, hp) => [0, 1, 2].map(i => (i < 2 ? { name: `${pre}${i}`, hp, maxHp: hp, atk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 1, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], heroes: hs('I', 400), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'Gegner', socketId: null, hand: [], heroes: hs('G', 400), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = -1; e.promptGeneric = async () => true;
  let vogel = null;
  if (mit) { gs.players[0].supportZones[0][0] = [CARD]; vogel = e._trackCard(CARD, 0, 'support', 0, 0); }
  return { e, gs, vogel };
}
const hp = (t, pi, hi) => t.gs.players[pi].heroes[hi].hp;
const treffer = async (t, quelle, betrag, art, ziel = [0, 0]) => {
  const h = t.gs.players[ziel[0]].heroes[ziel[1]];
  const v = h.hp;
  await t.e.actionDealDamage(quelle, h, betrag, art);
  return v - h.hp;
};
const gq = (name, owner = 1) => ({ name, owner, controller: owner, heroIdx: 0 });

test('Kartendaten, Art und Skript', () => {
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.level, 0); assert.equal(k.hp, 30);
  assert.equal(k.effect, 'Any damage the corresponding Hero would take, except from Spells, is halved (rounded up).');
  const de = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'i18n', 'de-cards.json'), 'utf8'));
  assert.match(de[CARD].effect, /außer von Zaubern, wird halbiert \(aufgerundet\)/);
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'Crying_Seagulls');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Crying_Seagulls.png')));
  assert.equal(typeof require('../cards/effects/crying-seagulls').hooks.beforeDamage, 'function');
});

test('Attack-Schaden an den zugehörigen Helden wird halbiert, aufgerundet (50 → 25, 25 → 13)', async () => {
  const t = neu();
  assert.equal(await treffer(t, gq('Quick Attack'), 50, 'attack'), 25);
  assert.equal(await treffer(t, gq('Quick Attack'), 25, 'attack'), 13);
  assert.equal(await treffer(t, gq('Quick Attack'), 1, 'attack'), 1);
});

test('Ohne Seagulls voller Schaden', async () => {
  const t = neu({ mit: false });
  assert.equal(await treffer(t, gq('Quick Attack'), 50, 'attack'), 50);
});

test('Schaden von SPELLS wird nicht halbiert', async () => {
  const t = neu();
  assert.equal(await treffer(t, gq('Fireball'), 100, 'spell'), 100);
});

test('Creature-Effekt, Status- und andere Quellen werden halbiert', async () => {
  const t = neu();
  assert.equal(await treffer(t, gq('Spearman'), 60, 'creature'), 30);
  assert.equal(await treffer(t, { name: null, owner: -1 }, 40, 'burn'), 20);
});

test('Nur der ZUGEHÖRIGE Held: der andere Held derselben Seite und die Gegner-Helden nehmen vollen Schaden', async () => {
  const t = neu();
  assert.equal(await treffer(t, gq('Quick Attack'), 50, 'attack', [0, 1]), 50);
  assert.equal(await treffer(t, gq('Quick Attack'), 50, 'attack', [1, 0]), 50);
});

test('Ruht bei Negation', async () => {
  const t = neu();
  t.vogel.counters = { ...(t.vogel.counters || {}), negated: true };
  assert.equal(await treffer(t, gq('Quick Attack'), 50, 'attack'), 50);
});

test('Zwei Seagulls beim selben Helden: jede halbiert', async () => {
  const t = neu();
  t.gs.players[0].supportZones[0][1] = [CARD];
  t.e._trackCard(CARD, 0, 'support', 0, 1);
  assert.equal(await treffer(t, gq('Quick Attack'), 80, 'attack'), 20);
});

// ── Echter Spielweg ──
const { spawnSync } = require('child_process');
const r = spawnSync(process.execPath, [path.join(__dirname, 'crying-seagulls.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice('ERGEBNIS '.length)) : null;

test('Spielweg: Fireball (Spell) trifft voll, Quick Attack (Attack) halbiert — Held mit Seagulls', () => {
  assert.ok(E, 'Spielweg lief nicht: ' + (r.stderr || '').slice(-500));
  assert.equal(E.ohne.fireball, 150);
  assert.equal(E.mit.fireball, 150);
  assert.ok(E.ohne.attack > 0);
  assert.equal(E.mit.attack, Math.ceil(E.ohne.attack / 2));
});
