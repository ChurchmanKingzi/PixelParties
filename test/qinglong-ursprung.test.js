'use strict';
// Spielgestalter 24.12.2026: Der Kettenblitz von Cardinal Beast Qinglong begann bei seinem Hero statt bei ihm (das Skript las `ctx.cardZoneSlot`, das es nicht gibt).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const EFF = path.join(__dirname, '..', 'cards', 'effects');

test('Qinglong: der erste Blitz startet auf seinem eigenen Platz (Brettseite, Hero, Slot), der zweite am ersten Ziel', async () => {
  const skript = require('../cards/effects/cardinal-beast-qinglong.js');
  const gegner = [{ name: 'A', hp: 400 }, { name: 'B', hp: 400 }, { name: 'C', hp: 400 }];
  const blitze = [];
  const engine = {
    gs: { players: [{ heroes: [], username: 'ich' }, { heroes: gegner, username: 'du' }] }, cardInstances: [], io: { to: () => ({ emit() {} }) },
    opponentOf: (p) => 1 - p, _getCardDB: () => ({}), _delay: async () => {}, log() {}, sync() {}, physicalSide: (i) => i.owner, zielSeite: (t) => t.owner,
    heroesControlledBy: (p) => gegner.map((hero, heroIdx) => ({ physOwner: p, heroIdx, hero })),
    promptChainTargets: async (p, t) => t.slice(0, 3), preDamageMultiTargetWindow: async () => {},
    beginAoeStrike: async () => {}, endMultiHit: async () => {}, trefferAlsWahl: async (t) => t, actionDealDamage: async () => ({}),
    _broadcastEvent: (n, d) => { if (n === 'qinglong_lightning') blitze.push(d); },
  };
  await skript.onCreatureEffect({ _engine: engine, card: { name: 'Cardinal Beast Qinglong', owner: 0, controller: 0, heroIdx: 2, zoneSlot: 1, zone: 'support' }, cardOwner: 0, cardHeroOwner: 0, cardHeroIdx: 2 });
  assert.equal(blitze.length, 3);
  assert.deepEqual([blitze[0].srcOwner, blitze[0].srcHeroIdx, blitze[0].srcZoneSlot], [0, 2, 1]);
  assert.deepEqual([blitze[1].srcOwner, blitze[1].srcHeroIdx, blitze[1].srcZoneSlot], [1, 0, -1]);
});

test('Kein Kartenskript liest `ctx.cardZoneSlot` (der Kontext kennt den Platz nur über `ctx.card.zoneSlot`)', () => {
  const treffer = fs.readdirSync(EFF).filter((f) => f.endsWith('.js') && /\bctx\.cardZoneSlot\b/.test(fs.readFileSync(path.join(EFF, f), 'utf8')));
  assert.deepEqual(treffer, []);
});
