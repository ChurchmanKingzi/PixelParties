'use strict';
// Loot the Princess: Schlag wie Thieving Strike, danach darf der Nutzer ein Artifact/einen angehängten Spell eines gegnerischen Helden umhängen (echte Engine).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const S = require('../cards/effects/loot-the-princess');

const CARD = 'Loot the Princess';
const BEUTE = 'Blade of the Frostbringer';

function neu({ gegnerBeute = [BEUTE], eigeneBeute = [] } = {}) {
  const leer = () => [[], [], []];
  const gs = { turn: 3, activePlayer: 0, currentPhase: 2, log: [], players: [
    { username: 'A', socketId: null, hand: [CARD], heroes: [{ name: 'Dieb', hp: 400, maxHp: 400, atk: 50, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'B', socketId: 's1', hand: [], heroes: [{ name: 'Gegner', hp: 600, maxHp: 600, atk: 10, statuses: {} }, { name: null, hp: 0 }, { name: null, hp: 0 }],
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = 0;
  const deren = gegnerBeute.map((n, i) => { gs.players[1].supportZones[0][i] = [n]; return e._trackCard(n, 1, 'support', 0, i); });
  const meine = eigeneBeute.map((n, i) => { gs.players[0].supportZones[0][i] = [n]; return e._trackCard(n, 0, 'support', 0, i); });
  return { e, gs, deren, meine, events };
}

// Beutewahl: die Karte selbst; bei der Zonenwahl danach die erste freie Zone.
const waehleBeute = async (pi, ziele, cfg) => [(/Place/.test(cfg?.title || '') ? ziele.find(z => z.type === 'equip') : ziele.find(z => !z.ineligible && z.cardName === BEUTE)).id];

test('Skript-Vertrag und Kartentext', () => {
  assert.equal(S.requiresTarget, true);
  assert.ok(!S.blockedByDamageLock);   // unter der Schadenssperre bleibt die Beute (Spielgestalter 2.1.2027)
  assert.equal(typeof S.hooks.onPlay, 'function');
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Attack');
  assert.match(k.effect, /equip\/attach it to the user\.$/);
});

test('Beute: Artifact am gegnerischen Helden steht zur Wahl, das eigene nicht', () => {
  const t = neu({ eigeneBeute: ['Anti-Magnetic Armor'] });
  const ziele = S._zielInstanzen(t.e, 0, 0, 0);
  assert.deepEqual(ziele.map(i => i.name), [BEUTE]);
});

test('Beute: ohne Gegner-Ausrüstung entfällt die Frage', async () => {
  const t = neu({ gegnerBeute: [] });
  let gefragt = false;
  t.e.promptEffectTarget = async () => { gefragt = true; return []; };
  const r = await S._nimmBeute(t.e, 0, 0, 0, t.gs.players[0].heroes[0]);
  assert.equal(r, false);
  assert.equal(gefragt, false);
});

test('Beute: Abbrechen nimmt nichts', async () => {
  const t = neu();
  t.e.promptEffectTarget = async () => [];
  const r = await S._nimmBeute(t.e, 0, 0, 0, t.gs.players[0].heroes[0]);
  assert.equal(r, false);
  assert.equal(t.deren[0].heroIdx, 0);
  assert.equal(t.e.physicalSide(t.deren[0]), 1, 'bleibt beim Gegner');
  assert.equal(t.events.filter(([n, d]) => d && d.type === 'loot_snatch').length, 0, 'keine Diebstahl-Animation');
});

test('Beute: das Artifact wechselt zum Nutzer, Animation und Funkeln laufen', async () => {
  const t = neu();
  t.e.promptEffectTarget = waehleBeute;
  const r = await S._nimmBeute(t.e, 0, 0, 0, t.gs.players[0].heroes[0]);
  assert.equal(r, true);
  const inst = t.deren[0];
  assert.equal(t.e.physicalSide(inst), 0, 'liegt jetzt beim Nutzer');
  assert.equal(inst.heroIdx, 0);
  assert.ok(t.gs.players[0].supportZones[0].some(z => z && z[0] === BEUTE), 'Karte in der Zone des Nutzers');
  assert.ok(!t.gs.players[1].supportZones[0].some(z => z && z[0] === BEUTE), 'beim Gegner weg');
  const typen = t.events.filter(([n]) => n === 'play_zone_animation').map(([, d]) => d.type);
  assert.deepEqual(typen.filter(x => x.startsWith('loot_')), ['loot_snatch', 'loot_stow']);
  const sn = t.events.find(([, d]) => d && d.type === 'loot_snatch')[1];
  assert.equal(sn.owner, 1);
  assert.equal(sn.nachOwner, 0);
  assert.equal(sn.nachHeroIdx, 0);
});

test('onPlay: Schlag richtet ATK-Schaden an, danach wird geplündert', async () => {
  const t = neu();
  const ctx = {
    _engine: t.e, cardOwner: 0, cardHeroOwner: 0, cardHeroIdx: 0, cardZone: 'hand', card: { id: 1 }, playedCard: { id: 1 },
    attachedHero: t.gs.players[0].heroes[0],
    promptDamageTarget: async () => ({ type: 'hero', owner: 1, heroIdx: 0, cardName: 'Gegner' }),
  };
  t.e._fireAttackDeclare = async (_q, _z, d) => (typeof d === 'function' ? d() : d);   // der Betrag wird erst nach den Pfeilen gelesen
  t.e.promptEffectTarget = waehleBeute;
  await S.hooks.onPlay(ctx);
  assert.equal(t.gs.players[1].heroes[0].hp, 550, '600 − 50 ATK');
  assert.equal(t.e.physicalSide(t.deren[0]), 0, 'Beute genommen');
});

test('onPlay: Zielwahl abgebrochen → kein Schaden, kein Diebstahl', async () => {
  const t = neu();
  const ctx = { _engine: t.e, cardOwner: 0, cardHeroOwner: 0, cardHeroIdx: 0, card: { id: 1 }, attachedHero: t.gs.players[0].heroes[0], promptDamageTarget: async () => null };
  await S.hooks.onPlay(ctx);
  assert.equal(t.gs.players[1].heroes[0].hp, 600);
  assert.equal(t.e.physicalSide(t.deren[0]), 1);
});

test('CPU: wählt die teuerste Beute', () => {
  const t = neu({ gegnerBeute: [BEUTE, 'Anti-Magnetic Armor'] });
  const cfg = { title: 'Loot the Princess — Loot' };
  const ziele = t.deren.map(i => ({ id: `equip-1-0-${i.zoneSlot}`, type: 'equip', cardName: i.name, cardInstance: i }));
  const r = S.cpuResponse(t.e, 'effectTarget', { validTargets: ziele, config: cfg });
  assert.deepEqual(r, [ziele.find(z => z.cardName === 'Anti-Magnetic Armor').id]);
});

test('Angelegter Cloak of Edge ist eine Ability, kein Artifact: keine Beute (Spielgestalter 23.12.2026)', () => {
  const t = neu({ gegnerBeute: ['Cloak of Edge'] });
  assert.deepEqual(S._zielInstanzen(t.e, 0, 0, 0), []);
});
