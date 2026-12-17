'use strict';
// Balloons: Artifact-Reaction — „1 or more targets you control or yourself would be affected by an opponent's Surprise or Ability. Choose a target or yourself. That target is unaffected."
// Echte Engine: Helden (Status), Kreaturen (Statuseffekt/Zerstören), der Spieler selbst (Gold-Diebstahl, Hand-Zugriff); nur Surprises/Abilities des Gegners.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');
const B = require('../cards/effects/balloons');

const CARD = 'Balloons';

function neu({ ballons = true, gold = 5, p1hand = [] } = {}) {
  const leer = () => [[], [], []];
  const hs = (namen, hp) => [0, 1, 2].map(i => (i < namen.length ? { name: namen[i], hp, maxHp: hp, atk: 50, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, players: [
    { username: 'Angreifer', socketId: null, hand: ['X', 'Y'], gold: 20, heroes: hs(['A1', 'A2'], 400),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] },
    { username: 'Opfer', socketId: 's1', hand: [...(ballons ? [CARD] : []), ...p1hand], gold, heroes: hs(['V1', 'V2'], 400),
      abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: [], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [], prompts = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e.promptGeneric = async (pi, d) => { prompts.push([pi, d.type, d.title]); if (d.type === 'optionPicker') return { optionId: 'hero-0' }; return true; };
  e.promptEffectTarget = async (pi, ziele) => { prompts.push([pi, 'effectTarget', 'Balloons']); return [ziele[0].id]; };
  return { e, gs, events, prompts };
}
const wirkt = (t, name, owner = 0) => { t.e._activationSource = { cardName: name, owner, turn: t.gs.turn }; };
const hatAnim = (t) => t.events.some(([n, d]) => n === 'play_zone_animation' && d.type === 'balloons_lift');

test('Skript-Vertrag, Kartentext, Kosten 2 und Kartenbild', () => {
  assert.equal(B.surpriseAbilityReaktion, true);
  assert.equal(B.isPostTargetReaction, true);
  assert.equal(B.canActivate(), false);
  const cd = require('../data/cards.json');
  const k = (cd.cards || cd).find(c => c.name === CARD);
  assert.equal(k.cardType, 'Artifact'); assert.equal(k.subtype, 'Reaction'); assert.equal(k.cost, 2);
  assert.match(k.effect, /or yourself would be affected by an opponent's Surprise or Ability/);
  const art = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'card-art', 'index.json'), 'utf8'));
  assert.equal(art[CARD].id, 'Balloons');
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'data', 'card-art', 'native', 'Balloons.png')));
  const fx = fs.readFileSync(path.join(__dirname, '..', 'public', 'app-fx-128.jsx'), 'utf8');
  assert.match(fx, /ppFxUeberschreiben\('balloons_lift'/);
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'public', 'app-shared.jsx'), 'utf8'), /balloons_lift: \[/);
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'scripts', 'build.js'), 'utf8'), /'app-fx-128'/);
  assert.match(fs.readFileSync(path.join(__dirname, '..', 'public', 'index.html'), 'utf8'), /app-fx-128\.js/);
});

test('Quelle: nur Surprise oder Ability des GEGNERS', () => {
  const t = neu();
  const q = (name, owner) => B._test.quelleIstGegnerSA(t.e, 1, { name, owner });
  assert.equal(q('Thieving', 0), true, 'Ability des Gegners');
  assert.equal(q('Frost Rune', 0), true, 'Surprise des Gegners');
  assert.equal(q('Cybug BEE', 0), true, 'Creature-Surprise des Gegners');
  assert.equal(q('Thieving', 1), false, 'eigene Ability');
  assert.equal(q('Fireball', 0), false, 'Spell');
  assert.equal(q('Flashbang', 0), false, 'Potion');
});

test('Held: Status durch eine Ability des Gegners → Balloons schützt (Held unaffected); ohne Balloons wirkt es', async () => {
  const mit = neu();
  wirkt(mit, 'Occultism');
  await mit.e.addHeroStatus(1, 0, 'frozen', { source: { name: 'Occultism', owner: 0 } });
  assert.equal(!!mit.gs.players[1].heroes[0].statuses?.frozen, false, 'geschützt');
  assert.ok(mit.gs.players[1].discardPile.includes(CARD), 'Balloons bezahlt (Ablage)');
  assert.equal(mit.gs.players[1].gold, 3, 'Kosten 2');
  assert.ok(hatAnim(mit));
  const ohne = neu({ ballons: false });
  wirkt(ohne, 'Occultism');
  await ohne.e.addHeroStatus(1, 0, 'frozen', { source: { name: 'Occultism', owner: 0 } });
  assert.ok(ohne.gs.players[1].heroes[0].statuses?.frozen, 'ohne Balloons wirkt der Status');
});

test('Held: Effekt eines SPELLS wird nicht angeboten (nur Surprise/Ability)', async () => {
  const t = neu();
  t.e._currentEffectSource = { cardName: 'Fireball', owner: 0, cardType: 'Spell' };
  await t.e.addHeroStatus(1, 0, 'frozen', { source: { name: 'Fireball', owner: 0 } });
  assert.ok(t.gs.players[1].heroes[0].statuses?.frozen);
  assert.deepEqual(t.gs.players[1].hand, [CARD]);
});

test('Spieler selbst: Gold-Diebstahl durch Thieving → Balloons schützt den Spieler (keine Wahl, kein Gold weg)', async () => {
  const t = neu({ gold: 9 });
  wirkt(t, 'Thieving');
  const r = await t.e.actionStealGold(0, 4, { sourceName: 'Thieving' });
  assert.equal(r.stolen, 0);
  assert.equal(t.gs.players[1].gold, 7, '9 − 2 (Kosten), nichts gestohlen');
  assert.equal(t.gs.players[0].gold, 20);
  assert.equal(t.prompts.filter(p => p[1] === 'effectTarget').length, 0, 'keine Zielwahl');
  assert.ok(hatAnim(t));
  const ohne = neu({ ballons: false, gold: 9 });
  wirkt(ohne, 'Thieving');
  const r2 = await ohne.e.actionStealGold(0, 4, { sourceName: 'Thieving' });
  assert.equal(r2.stolen, 4);
});

test('Spieler selbst: Gold-Diebstahl ohne Surprise/Ability-Quelle (z. B. ein Spell) → kein Angebot', async () => {
  const t = neu({ gold: 9 });
  t.e._currentEffectSource = { cardName: 'Fireball', owner: 0, cardType: 'Spell' };
  const r = await t.e.actionStealGold(0, 4, { sourceName: 'Fireball' });
  assert.equal(r.stolen, 4);
  assert.deepEqual(t.gs.players[1].hand, [CARD]);
});

test('Spieler selbst: ein Fenster je Auflösung — zweiter Diebstahl derselben Quelle ist ebenfalls abgeprallt', async () => {
  const t = neu({ gold: 9 });
  wirkt(t, 'Thieving');
  await t.e.actionStealGold(0, 4, { sourceName: 'Thieving' });
  const r = await t.e.actionStealGold(0, 4, { sourceName: 'Thieving' });
  assert.equal(r.stolen, 0);
  assert.equal(t.gs.players[1].gold, 7);
  t.e.endeEffektImmunitaeten();
  assert.equal(t.gs.players[1].gold, 7);
});

test('Nicht genug Gold (Kosten 2): Balloons wird nicht angeboten', async () => {
  const t = neu({ gold: 1 });
  wirkt(t, 'Thieving');
  const r = await t.e.actionStealGold(0, 4, { sourceName: 'Thieving' });
  assert.equal(r.stolen, 1);
});

test('Kreatur: Effekt einer Ability des Gegners → Balloons schützt sie (kreaturBetroffen = false); Spell-Quelle nicht angeboten', async () => {
  const t = neu();
  t.gs.players[1].supportZones[0][0] = ['Spearman'];
  const inst = t.e._trackCard('Spearman', 1, 'support'); inst.heroIdx = 0; inst.zoneSlot = 0;
  wirkt(t, 'Occultism');
  assert.equal(await t.e.kreaturBetroffen(inst, 'destroy', 'Occultism', { sourceOwner: 0 }), false);
  assert.ok(t.gs.players[1].discardPile.includes(CARD));
  const t2 = neu();
  t2.gs.players[1].supportZones[0][0] = ['Spearman'];
  const i2 = t2.e._trackCard('Spearman', 1, 'support'); i2.heroIdx = 0; i2.zoneSlot = 0;
  t2.e._currentEffectSource = { cardName: 'Fireball', owner: 0, cardType: 'Spell' };
  assert.equal(await t2.e.kreaturBetroffen(i2, 'destroy', 'Fireball', { sourceOwner: 0 }), true);
  assert.deepEqual(t2.gs.players[1].hand, [CARD]);
});

test('Wahl nur unter Zielen: zwei eigene getroffene Ziele → EINE Wahl; der Spieler selbst wird nie zur Wahl gestellt', async () => {
  const t = neu({ gold: 9 });
  t.gs.players[1].supportZones[0][0] = ['Spearman'];
  const inst = t.e._trackCard('Spearman', 1, 'support'); inst.heroIdx = 0; inst.zoneSlot = 0;
  wirkt(t, 'Occultism');
  const ziele = [{ id: 'hero-1-0', type: 'hero', owner: 1, heroIdx: 0 }, { id: 'equip-1-0-0', type: 'equip', owner: 1, heroIdx: 0, slotIdx: 0, cardName: 'Spearman', cardInstance: inst }];
  const src = { name: 'Occultism', owner: 0, controller: 0 };
  assert.equal(B.postTargetCondition(t.gs, 1, t.e, ziele, src, {}), true);
  await B.postTargetResolve(t.e, 1, ziele, src, {});
  assert.equal(t.prompts.filter(p => p[1] === 'effectTarget').length, 1, 'genau eine Zielwahl');
  assert.equal(t.e.hasEffectImmunity(1, 0, src), true, 'gewählt: der Held (erstes Ziel der Testantwort)');
  assert.equal(t.e.creatureHasEffectImmunity(inst), false, 'die andere Kreatur bleibt betroffen');
  // ein Ziel: keine Wahl
  const t2 = neu();
  await B.postTargetResolve(t2.e, 1, [ziele[0]], src, {});
  assert.equal(t2.prompts.filter(p => p[1] === 'effectTarget').length, 0);
});

// ── Echter Spielweg: Frost Rune (gegnerische Surprise) friert den Angreifer — Balloons schützt ihn ──
const { spawnSync } = require('child_process');
const r = spawnSync(process.execPath, [path.join(__dirname, 'balloons.spielweg.js')], { encoding: 'utf8', timeout: 180000, env: { ...process.env, PP_ST_SIM: '1' } });
const zeile = (r.stdout || '').split('\n').find(l => l.startsWith('ERGEBNIS '));
const E = zeile ? JSON.parse(zeile.slice('ERGEBNIS '.length)) : null;

test('Spielweg: Frost Rune friert den Angreifer — mit Balloons bleibt er unberührt (Balloons in der Ablage, 2 Gold bezahlt)', () => {
  assert.ok(E, 'Spielweg lief nicht: ' + (r.stderr || '').slice(-500));
  assert.equal(E.ohne.frozen, true);
  assert.equal(E.mit.frozen, false);
  assert.deepEqual(E.mit.ablageA, ['Balloons', 'Fireball']);
  assert.equal(E.mit.goldA, 8);
  assert.deepEqual(E.mit.fragen, ['Frost Rune', 'Balloons']);
});
