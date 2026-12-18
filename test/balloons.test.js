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

// ── Weitere Spieler-Effekte (18.12.2026): Pillage (Mill), Infiltration (Deck-Zugriff), Terror (Zugende) — und die CPU bekommt ein eigenes Fenster ──
function cpuOpfer(opts) {
  const t = neu(opts);
  delete t.e.promptGeneric;          // die ECHTE Abfrage: für Spieler 1 antwortet das CPU-Gehirn
  t.e._cpuPlayerIdx = 1;
  t.e.isPuzzle = false;
  return t;
}

test('Pillage (Ability des Gegners mahlt das Deck): Balloons schützt den Spieler — nichts wird gemahlen', async () => {
  const t = neu({ gold: 9 });
  t.gs.players[1].mainDeck = ['A', 'B', 'C', 'D'];
  wirkt(t, 'Pillage');
  const r = await t.e.actionMillCards(1, 3, { source: 'Pillage' });
  assert.deepEqual(r, []);
  assert.deepEqual(t.gs.players[1].mainDeck, ['A', 'B', 'C', 'D']);
  assert.ok(t.gs.players[1].discardPile.includes(CARD));
  const ohne = neu({ ballons: false });
  ohne.gs.players[1].mainDeck = ['A', 'B', 'C', 'D'];
  wirkt(ohne, 'Pillage');
  const r2 = await ohne.e.actionMillCards(1, 3, { source: 'Pillage' });
  assert.equal(r2.length, 3);
});

test('Mill durch einen Spell oder eigenen Effekt: kein Angebot', async () => {
  const t = neu({ gold: 9 });
  t.gs.players[1].mainDeck = ['A', 'B', 'C'];
  t.e._currentEffectSource = { cardName: 'Fireball', owner: 0, cardType: 'Spell' };
  assert.equal((await t.e.actionMillCards(1, 2, { source: 'Fireball' })).length, 2);
  const t2 = neu({ gold: 9 });
  t2.gs.players[1].mainDeck = ['A', 'B', 'C'];
  wirkt(t2, 'Pillage', 1);   // eigene Pillage des Balloons-Spielers
  assert.equal((await t2.e.actionMillCards(1, 2, { source: 'Pillage', selfInflicted: true })).length, 2);
  assert.deepEqual(t2.gs.players[1].hand, [CARD]);
});

test('Infiltration (Deck-Zugriff über den gemeinsamen Baustein): Balloons schützt, die Karte bleibt im Deck', async () => {
  const OD = require('../cards/effects/_opponent-deck-shared');
  const fn = OD.takeTopFromOpponentDeck || OD.nimmObersteKarte || Object.values(OD).find(f => typeof f === 'function');
  assert.ok(fn);
  const t = neu({ gold: 9 });
  t.gs.players[1].mainDeck = ['Fireball', 'Heal'];
  wirkt(t, 'Infiltration');
  const r = await fn(t.e, 0, { source: 'Infiltration' });
  assert.equal(r ?? null, null);
  assert.deepEqual(t.gs.players[1].mainDeck, ['Fireball', 'Heal']);
  assert.deepEqual(t.gs.players[0].hand, ['X', 'Y']);
});

test('Terror der Gegnerseite: bei Schwelle öffnet sich das Fenster — mit Balloons wird das Zugende NICHT erzwungen (bis Zugende immun); ohne Balloons wie bisher sofort', async () => {
  const mk = (ballons) => {
    const t = neu({ ballons, gold: 9 });
    t.gs.activePlayer = 1;
    t.gs.players[0].abilityZones[0][0] = ['Terror'];   // Terror des Gegners (Spieler 0) — Schwelle 7
    t.e._getHeroScript = undefined;
    return t;
  };
  const ohne = mk(false);
  for (let i = 0; i < 7; i++) ohne.e._trackTerrorResolvedEffect(1, 'Karte' + i);
  assert.equal(ohne.gs._terrorForceEndTurn, 1, 'ohne Balloons sofort');
  const mit = mk(true);
  for (let i = 0; i < 7; i++) mit.e._trackTerrorResolvedEffect(1, 'Karte' + i);
  assert.equal(mit.gs._terrorForceEndTurn ?? null, null, 'Marke erst nach dem Fenster');
  await mit.e._runPostChainActions();
  assert.equal(mit.gs._terrorForceEndTurn ?? null, null, 'Balloons: kein Zwangsende');
  assert.ok(mit.gs.players[1].discardPile.includes(CARD));
  assert.equal(mit.gs._terrorImmun.pi, 1);
  mit.e._trackTerrorResolvedEffect(1, 'Karte8');
  await mit.e._runPostChainActions();
  assert.equal(mit.gs._terrorForceEndTurn ?? null, null, 'bis Zugende immun');
});

test('Terror der EIGENEN Seite: kein Angebot, Zwangsende wie bisher', async () => {
  const t = neu({ gold: 9 });
  t.gs.activePlayer = 1;
  t.gs.players[1].abilityZones[0][0] = ['Terror'];
  for (let i = 0; i < 7; i++) t.e._trackTerrorResolvedEffect(1, 'Karte' + i);
  assert.equal(t.gs._terrorForceEndTurn, 1);
  assert.deepEqual(t.gs.players[1].hand, [CARD]);
});

test('CPU bekommt ein eigenes Fenster: der Gold-Diebstahl wird von einer CPU mit Balloons abgewehrt', async () => {
  const t = cpuOpfer({ gold: 9 });
  wirkt(t, 'Thieving');
  const r = await t.e.actionStealGold(0, 4, { sourceName: 'Thieving' });
  assert.equal(r.stolen, 0, 'CPU hat Balloons eingesetzt');
  assert.ok(t.gs.players[1].discardPile.includes(CARD));
});

test('CPU bekommt ein eigenes Fenster in den „Affected"-Fenstern (Held): Status durch eine Ability des Gegners wird abgewehrt', async () => {
  const t = cpuOpfer({ gold: 9 });
  wirkt(t, 'Occultism');
  await t.e.addHeroStatus(1, 0, 'frozen', { source: { name: 'Occultism', owner: 0 } });
  assert.equal(!!t.gs.players[1].heroes[0].statuses?.frozen, false);
  assert.ok(t.gs.players[1].discardPile.includes(CARD));
});

test('CPU: Spell-Quelle bleibt ohne Fenster (Balloons bleibt in der Hand)', async () => {
  const t = cpuOpfer({ gold: 9 });
  t.e._currentEffectSource = { cardName: 'Fireball', owner: 0, cardType: 'Spell' };
  await t.e.addHeroStatus(1, 0, 'frozen', { source: { name: 'Fireball', owner: 0 } });
  assert.ok(t.gs.players[1].heroes[0].statuses?.frozen);
  assert.deepEqual(t.gs.players[1].hand, [CARD]);
});

test('CPU wählt bei mehreren eigenen getroffenen Zielen selbst (kein Hängen) — und schützt genau EINES', async () => {
  const t = cpuOpfer({ gold: 9 });
  t.gs.players[1].supportZones[0][0] = ['Spearman'];
  const inst = t.e._trackCard('Spearman', 1, 'support'); inst.heroIdx = 0; inst.zoneSlot = 0;
  const ziele = [{ id: 'hero-1-0', type: 'hero', owner: 1, heroIdx: 0 }, { id: 'equip-1-0-0', type: 'equip', owner: 1, heroIdx: 0, slotIdx: 0, cardName: 'Spearman', cardInstance: inst }];
  const src = { name: 'Occultism', owner: 0, controller: 0 };
  await Promise.race([B.postTargetResolve(t.e, 1, ziele, src, {}), new Promise((_, rej) => setTimeout(() => rej(new Error('CPU-Zielwahl hängt')), 3000))]);
  const geschuetzt = (t.e.hasEffectImmunity(1, 0, src) ? 1 : 0) + (t.e.creatureHasEffectImmunity(inst) ? 1 : 0);
  assert.equal(geschuetzt, 1);
});
