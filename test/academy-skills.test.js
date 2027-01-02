'use strict';
// Academy-Skills (academy-skills.js): die 37 Skills der Figuren-Quests auf einer echten Engine. Rowan ist Spieler 0, die CPU Spieler 1.
// Abfragen (Ashton, Leona, Pippa, Viktor) werden hier beantwortet; die Flüge und Pausen der Engine sind stumm geschaltet.
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');
const { HOOKS } = require('../cards/effects/_hooks');
const SK = require('../academy-skills');

const KREATUR = 'Bird';            // Creature, Stufe 0, 120 HP, ohne Effekt
const ARTEFAKT = 'Angry Cheese';   // Artifact (Normal), Kosten 4
const AUSRUESTUNG = 'Crocodile Race Boat';   // Equipment, Kosten 12

function neu(id, { card = null, hand = [], deck = null, gegnerHand = [], gegnerDeck = null, gold = 0, fremd = false } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre) => [0, 1, 2].map(i => ({ name: `${pre}${i}`, hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {} }));
  const spieler = (name, h, d, sock) => ({ username: name, socketId: sock, hand: [...h], heroes: hs(name[0]), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()],
    surpriseZones: [[], [], []], mainDeck: d, potionDeck: [], discardPile: [], deletedPile: [], gold });
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    spieler('Rowan', hand, deck || ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8'], null),
    spieler('Gegner', gegnerHand, gegnerDeck || ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7', 'G8'], 's1')] };
  gs.players[1].gold = 0;
  if (!fremd) gs.academyDuel = true;   // Marke des Servers: nur Academy-Duelle
  SK.setup(gs, { id, card });
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [], fragen = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = 1;
  e.performKettenfenster = async () => ({ negated: false });
  e.antwort = () => null;
  e.promptGeneric = async (pi, data) => { fragen.push({ pi, data }); return e.antwort(pi, data); };
  e.promptDeckReorder = async (pi, owner, names, opts) => { fragen.push({ pi, owner, names, opts, reorder: true }); return e.sortiere ? e.sortiere(names) : { top: names, bottom: [] }; };
  for (const pi of [0, 1]) for (const n of gs.players[pi].hand) e._trackCard(n, pi, 'hand');
  SK.install(e);
  const k = gs.academySkill;
  const zug = async (pi) => { gs.activePlayer = pi; await e.runHooks(HOOKS.ON_TURN_START, { turn: gs.turn, activePlayer: pi }); };
  return { e, gs, k, events, fragen, zug, me: gs.players[0], op: gs.players[1] };
}
const angesagt = (t) => t.events.some(([n]) => n === 'hero_announcement');

test('Schnittstelle: 37 Skills, skillFx-Prüfung, Ziel-Duelle und fremde Gegnerdecks ohne Skill', () => {
  assert.equal(SK.IDS.length, 37);
  assert.deepEqual(SK.fromClient({ id: 'ed' }), { id: 'ed', card: null });
  assert.deepEqual(SK.fromClient({ id: 'teobalt', card: 'Fireball' }), { id: 'teobalt', card: 'Fireball' });
  assert.equal(SK.fromClient({ id: 'ed', card: 'X' }).card, null, 'nur Teobalt und Magnus tragen eine Karte');
  assert.equal(SK.fromClient({ id: 'nope' }), null);
  assert.equal(SK.fromClient({ id: 'ed' }, { goal: { winBy: 3 } }), null);
  assert.equal(SK.fromClient({ id: 'ed' }, { opponentDeck: true }), null);
  assert.equal(SK.fromClient('ed'), null);
  assert.deepEqual(SK.magnusTop(['a', 'b', 'b', 'c', 'c', 'c', 'd', 'e', 'f']), ['c', 'b', 'a', 'd', 'e']);
});

test('Ausgangswerte: Dare Ya 6 Gold, Deep Roots +60 HP, Rehearsed +1 Mulligan, Mise en Place 7 Karten, Head Start', () => {
  assert.equal(neu('ed').me.gold, 6);
  const h = neu('hedda'); assert.equal(h.me.heroes[0].hp, 460); assert.equal(h.me.heroes[0].maxHp, 460); assert.equal(h.op.heroes[0].hp, 400);
  const m = neu('mikoto'); assert.deepEqual(m.gs.mulliganExtra, [1, 0]);
  const gs = { academyDuel: true, players: [{ heroes: [] }, { heroes: [] }], mulliganExtra: [2, 0] }; SK.setup(gs, { id: 'mikoto' }); assert.deepEqual(gs.mulliganExtra, [3, 0], 'zählt zum Getränk dazu');
  const r = neu('rafa'); assert.equal(SK.openingHand(r.gs, 0), 7); assert.equal(SK.openingHand(r.gs, 1), 5); assert.equal(SK.openingHand(neu('ed').gs, 0), 5);
  assert.equal(SK.firstPlayer({ id: 'sunny' }), 0); assert.equal(SK.firstPlayer({ id: 'ed' }), null); assert.equal(SK.firstPlayer(null), null);
});

test('Earned +3 / Toll −2 im Rundeneinkommen, nicht bei Effekt-Gold', async () => {
  const l = neu('livvie');
  await l.e.actionGainGold(0, 4, { _isResourceGain: true }); assert.equal(l.me.gold, 7);
  await l.e.actionGainGold(0, 4, {}); assert.equal(l.me.gold, 11, 'Effekt-Gold unverändert');
  await l.e.actionGainGold(1, 4, { _isResourceGain: true }); assert.equal(l.op.gold, 4);
  const t = neu('tomi');
  await t.e.actionGainGold(1, 4, { _isResourceGain: true }); assert.equal(t.op.gold, 2);
  await t.e.actionGainGold(0, 4, { _isResourceGain: true }); assert.equal(t.me.gold, 4);
});

test('Overdraft: ≤ 0 Gold zu Beginn der Resource Phase → +6; am Zugende positives Gold → 0', async () => {
  const t = neu('maisie');
  await t.e.runHooks(HOOKS.ON_PHASE_START, { phase: 'RESOURCE', phaseIndex: 1 }); assert.equal(t.me.gold, 6);
  await t.e.runHooks(HOOKS.ON_PHASE_START, { phase: 'RESOURCE', phaseIndex: 1 }); assert.equal(t.me.gold, 6, 'mit Gold kein Nachschlag');
  await t.e.runHooks(HOOKS.ON_TURN_END, { turn: 3, activePlayer: 0 }); assert.equal(t.me.gold, 0);
  t.gs.activePlayer = 1; t.me.gold = 5;
  await t.e.runHooks(HOOKS.ON_TURN_END, { turn: 4, activePlayer: 1 }); assert.equal(t.me.gold, 5, 'nur am Ende des eigenen Zugs');
});

test('Old Money: Artifacts −2 (min. 0); On the Beat: Equipment bis −5, nie unter die Hälfte', () => {
  const j = neu('jessica');
  assert.equal(j.e.artifactPlayCost(0, ARTEFAKT, -1).cost, 2);
  assert.equal(j.e.artifactPlayCost(0, AUSRUESTUNG, -1, { heroIdx: 0, heroOwner: 0 }).cost, 10);
  assert.equal(j.e.artifactPlayCost(1, ARTEFAKT, -1).cost, 4, 'nur Rowan');
  assert.equal(SK.handCostCut(j.e, 0, ARTEFAKT), 2);
  const b = neu('eberhart');
  assert.equal(b.e.artifactPlayCost(0, AUSRUESTUNG, -1, { heroIdx: 0, heroOwner: 0 }).cost, 7, '12 → 7');
  assert.equal(b.e.artifactPlayCost(0, ARTEFAKT, -1).cost, 4, 'kein Equipment');
  assert.equal(b.e.artifactPlayCost(0, AUSRUESTUNG, -1, { heroIdx: 0, heroOwner: 0 }).heroNetReduction, 5);
});

test('Good Dog +10 HP je Beschwörung, Plant Your Feet +100 nur für die erste', async () => {
  const a = neu('anni');
  const i1 = (await a.e.summonCreatureWithHooks(KREATUR, 0, 0, 0)).inst;
  assert.equal(i1.counters.currentHp, 130);
  const b = neu('baylee');
  const x1 = (await b.e.summonCreatureWithHooks(KREATUR, 0, 0, 0)).inst, x2 = (await b.e.summonCreatureWithHooks(KREATUR, 0, 1, 0)).inst;
  assert.equal(x1.counters.currentHp, 220); assert.equal(x2.counters.currentHp ?? 120, 120);
  const g = neu('anni'); const y = (await g.e.summonCreatureWithHooks(KREATUR, 1, 0, 0)).inst; assert.equal(y.counters.currentHp ?? 120, 120, 'Gegner-Creature nicht');
});

test('Hop Wide: die erste Creature der Stufe ≤ 1 holt eine Kopie aus dem Deck', async () => {
  const t = neu('inya', { deck: [KREATUR, 'D1', 'D2'] });
  await t.e.summonCreatureWithHooks(KREATUR, 0, 0, 0);
  const auf = t.e.cardInstances.filter(c => c.zone === 'support' && c.name === KREATUR && c.owner === 0);
  assert.equal(auf.length, 2); assert.ok(!t.me.mainDeck.includes(KREATUR)); assert.ok(t.k.used.inya);
});

test('Platzierte Creatures zählen als beschworen: Good Dog, Plant Your Feet, Hop Wide; Umsetzen und Verdecktes nicht', async () => {
  const platziere = (t, extra = {}) => t.e.summonCreatureWithHooks(KREATUR, 0, 0, 0, { isPlacement: true, hookExtras: { _isPlacement: true, ...extra } });
  const a = neu('anni'); assert.equal((await platziere(a)).inst.counters.currentHp, 130);
  const b = neu('baylee'); assert.equal((await platziere(b)).inst.counters.currentHp, 220); assert.ok(b.k.used.baylee);
  const i = neu('inya', { deck: [KREATUR, 'D1'] }); await platziere(i);
  assert.equal(i.e.cardInstances.filter(c => c.zone === 'support' && c.name === KREATUR).length, 2);
  const u = neu('anni'); assert.equal((await platziere(u, { _isMove: true })).inst.counters.currentHp ?? 120, 120);
});

test('Hatchling (nur im eigenen Zug), Chain Reaction, Well Swum', async () => {
  const g = neu('georgie');
  await g.e.runHooks(HOOKS.ON_CREATURE_DEATH, { creature: { name: KREATUR, owner: 0, controller: 0 } }); assert.equal(g.me.hand.length, 1);
  g.gs.activePlayer = 1; await g.e.runHooks(HOOKS.ON_CREATURE_DEATH, { creature: { name: KREATUR, owner: 0, controller: 0 } }); assert.equal(g.me.hand.length, 1);
  const c = neu('trixie');
  await c.e.runHooks(HOOKS.ON_CREATURE_DEATH, { creature: { name: KREATUR, owner: 0, controller: 0 } });
  assert.equal(c.op.heroes.reduce((s, h) => s + (400 - h.hp), 0), 50);
  const f = neu('freddie');
  f.me.heroes[1].hp = 0; await f.e.runHooks(HOOKS.ON_HERO_KO, { hero: f.me.heroes[1] }); assert.equal(f.me.hand.length, 2);
  f.op.heroes[1].hp = 0; await f.e.runHooks(HOOKS.ON_HERO_KO, { hero: f.op.heroes[1] }); assert.equal(f.me.hand.length, 2, 'nur eigene Heroes');
});

test('Only a Painting: der letzte stehende Hero überlebt einmal mit 1 HP', async () => {
  const t = neu('eloise');
  t.me.heroes[0].hp = 0; await t.e._heldKoAbwickeln(t.me.heroes[0], { name: 'X' });
  assert.equal(t.me.heroes[0].hp, 0, 'nicht der letzte → fällt');
  t.me.heroes[1].hp = 0;
  t.me.heroes[2].hp = 0; await t.e._heldKoAbwickeln(t.me.heroes[2], { name: 'X' });
  assert.equal(t.me.heroes[2].hp, 1); assert.ok(angesagt(t));
});

test('Match Point ×1,5 auf den letzten Gegner-Hero; Too Much +10 auf Burn', async () => {
  const r = neu('rana');
  await r.e.actionDealDamage({ name: 'X', owner: 0 }, r.op.heroes[0], 100, 'other'); assert.equal(r.op.heroes[0].hp, 300);
  r.op.heroes[1].hp = 0; r.op.heroes[2].hp = 0;
  await r.e.actionDealDamage({ name: 'X', owner: 0 }, r.op.heroes[0], 100, 'other'); assert.equal(r.op.heroes[0].hp, 150);
  const b = neu('branden');
  await b.e.actionDealDamage({ name: 'Burn' }, b.op.heroes[0], 60, 'fire'); assert.equal(b.op.heroes[0].hp, 330);
  await b.e.actionDealDamage({ name: 'Burn' }, b.me.heroes[0], 60, 'fire'); assert.equal(b.me.heroes[0].hp, 340);
});

test('Waking Hour: Stun endet an eigenem Hero → 1 Karte; Cold Open: erster eigener Freeze +1 Zug', async () => {
  const d = neu('dmitri');
  await d.e.addHeroStatus(0, 0, 'stunned', { duration: 1 }); await d.e.removeHeroStatus(0, 0, 'stunned');
  assert.equal(d.me.hand.length, 1);
  const f = neu('freya');
  await f.e.addHeroStatus(1, 0, 'frozen', { duration: 1, sourceOwner: 0 });
  assert.equal(f.op.heroes[0].statuses.frozen.duration, 2);
  await f.e.addHeroStatus(1, 1, 'frozen', { duration: 1, sourceOwner: 0 });
  assert.equal(f.op.heroes[1].statuses.frozen.duration, 1, 'nur der erste');
  const c = neu('freya'), inst = (await c.e.summonCreatureWithHooks(KREATUR, 1, 0, 0)).inst;
  await c.e.applyCreatureStatus(inst, 'frozen', { duration: 1, sourceOwner: 0 });
  assert.equal(inst.counters.frozenDuration, 2, 'auch an einer Creature'); assert.ok(c.k.used.freya);
});

test('The Wheel Turns einmal je Zug; Hotfix einmal je Partie; Straight In', async () => {
  const f = neu('fiona');
  await f.e.runHooks(HOOKS.ON_DISCARD, { playerIdx: 0, _fromHand: true }); await f.e.runHooks(HOOKS.ON_DISCARD, { playerIdx: 0, _fromHand: true });
  assert.equal(f.me.hand.length, 1); f.gs.turn++;
  await f.e.runHooks(HOOKS.ON_DISCARD, { playerIdx: 0, _fromHand: true }); assert.equal(f.me.hand.length, 2);
  const j = neu('junho', { hand: ['A'], deck: ['A', 'B', 'B', 'B'] });
  await j.e.actionDrawCards(0, 1);
  assert.ok(j.k.used.junho); assert.equal(j.me.hand.length, 2); assert.equal(j.me.mainDeck.length, 3);
  const n = neu('nathan', { deck: ['D1', KREATUR, 'D2'] });
  await n.e.actionDrawCards(0, 2);
  assert.ok(n.e.cardInstances.some(c => c.zone === 'support' && c.name === KREATUR), 'gezogene Creature steht auf dem Brett');
  assert.ok(!n.me.hand.includes(KREATUR));
});

test('On the List, Light Fingers (zweiter Zug), Borrowed Brilliance (erster Zug)', async () => {
  const t = neu('teobalt', { card: 'D5' });
  await t.zug(0); assert.ok(!t.me.hand.includes('D5')); await t.zug(1); await t.zug(0);
  assert.ok(t.me.hand.includes('D5')); assert.ok(!t.me.mainDeck.includes('D5'));
  const l = neu('tobias', { gegnerHand: ['H1', 'H2'] });
  await l.zug(0); await l.zug(0);
  assert.equal(l.me.hand.length, 1); assert.equal(l.op.hand.length, 1);
  const b = neu('leona');
  b.e.antwort = (pi, d) => (d.type === 'cardGallery' ? { cardName: 'G3' } : null);
  await b.zug(0);
  assert.ok(b.me.hand.includes('G3')); assert.deepEqual(b.op.mainDeck.slice(0, 4), ['G1', 'G2', 'G4', 'G5']);
});

test('Read the Replays und Shifting Sands sortieren oben/unten', async () => {
  const a = neu('ashton');
  a.e.sortiere = (names) => ({ top: [names[4]], bottom: names.slice(0, 4) });
  await a.e.runHooks(HOOKS.ON_GAME_START, {});
  assert.deepEqual(a.op.mainDeck, ['G5', 'G6', 'G7', 'G8', 'G1', 'G2', 'G3', 'G4']);
  const v = neu('viktor');
  v.e.sortiere = (names) => ({ top: [names[1]], bottom: [names[0]] });
  await v.zug(0);
  assert.deepEqual(v.me.mainDeck.slice(0, 2), ['D1', 'D2'], 'nicht schon zu Zugbeginn');
  v.gs.activePlayer = 0; await v.e.runHooks(HOOKS.ON_PHASE_START, { phase: 'RESOURCE', phaseIndex: 1 });
  assert.deepEqual(v.me.mainDeck, ['D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D1']);
});

test('Scouting Report millt die Hälfte der Kopien einer der fünf häufigsten Gegnerkarten', async () => {
  const t = neu('magnus', { card: 'X', gegnerDeck: ['X', 'X', 'X', 'X', 'Y', 'Z'] });
  await t.e.runHooks(HOOKS.ON_BEFORE_HAND_DRAW, {});
  assert.equal(t.op.mainDeck.filter(c => c === 'X').length, 2); assert.equal(t.op.discardPile.filter(c => c === 'X').length, 2);
});

test('Adjourned: der fünfte Gegnerzug fällt aus; Called Turn: 100 Schaden zu Beginn des achten Zugs', async () => {
  const g = neu('gideon');
  for (let i = 0; i < 4; i++) { await g.zug(0); await g.zug(1); }
  g.gs.activePlayer = 0; await g.e.runHooks(HOOKS.ON_TURN_END, { turn: 9, activePlayer: 0 });
  assert.equal(g.op._skipNextTurn, true);
  const n = neu('noor');
  for (let i = 0; i < 7; i++) await n.zug(0);
  assert.equal(n.op.heroes[0].hp, 400);
  await n.zug(0);
  assert.deepEqual(n.op.heroes.map(h => h.hp), [300, 300, 300]); assert.equal(n.me.heroes[0].hp, 400);
});

test('Denied annulliert nur den ersten Gegner-Spell aus der Hand', async () => {
  const t = neu('sammy');
  const r = await t.e.executeCardWithChain({ cardName: 'Fireball', owner: 1, cardType: 'Spell', heroIdx: 0 });
  assert.equal(r.negated, true); assert.ok(t.k.used.sammy);
  const r2 = await t.e.executeCardWithChain({ cardName: 'Fireball', owner: 1, cardType: 'Spell', heroIdx: 0, resolve: async () => null });
  assert.notEqual(r2.negated, true);
});

test('Denied: ist der erste Gegner-Spell eine Reaction, trifft es sie — als Kettenglied und im Hand-Fenster ohne Kette', async () => {
  const t = neu('sammy'); let lief = 0;
  const glied = (x) => ({ id: x.cardName, cardType: 'Spell', heroIdx: -1, casterHeroIdx: -1, negated: false, resolve: async () => { lief++; }, ...x });
  const kette = [glied({ cardName: 'Fireball', owner: 0, isInitialCard: true }), glied({ cardName: 'Silence', owner: 1 })];
  await t.e._resolveReactionChain(kette);
  assert.deepEqual([kette[0].negated, kette[1].negated, lief, t.k.used.sammy], [false, true, 1, true]);
  const h = neu('sammy');
  assert.equal(await h.e._zentralesKettenfenster(0, 'MOE Shield', 'Spell', {}), null, 'eigene Reaction nicht'); assert.ok(!h.k.used.sammy);
  assert.equal((await h.e._zentralesKettenfenster(1, 'MOE Shield', 'Spell', {})).negated, true); assert.ok(h.k.used.sammy);
  assert.notEqual((await h.e._zentralesKettenfenster(1, 'MOE Shield', 'Spell', {}))?.negated, true, 'nur die erste');
});

test('All the Pretty Things: vier Kartentypen in einem Zug → 2 Karten am Zugende', async () => {
  const t = neu('victoria');
  for (const n of [KREATUR, 'Fireball', ARTEFAKT]) await t.e.runHooks('onHandPlaySignal', { playedCardName: n, playedByOwner: 0 });
  await t.e.runHooks(HOOKS.ON_TURN_END, { turn: 3, activePlayer: 0 }); assert.equal(t.me.hand.length, 0, 'drei Typen reichen nicht');
  t.gs.turn = 5;
  const potion = Object.values(t.e._getCardDB()).find(c => c.cardType === 'Potion').name;
  for (const n of [KREATUR, 'Fireball', ARTEFAKT, potion]) await t.e.runHooks('onHandPlaySignal', { playedCardName: n, playedByOwner: 0 });
  await t.e.runHooks(HOOKS.ON_TURN_END, { turn: 5, activePlayer: 0 }); assert.equal(t.me.hand.length, 2);
});

test('Encore: Extraleben-Marke an eigenen Creatures, die erste Rückkehr mit halben HP, danach keine Marken mehr', async () => {
  const t = neu('marit');
  const a = (await t.e.summonCreatureWithHooks(KREATUR, 0, 0, 0)).inst, b = (await t.e.summonCreatureWithHooks(KREATUR, 0, 1, 0)).inst;
  assert.equal(t.e.countExtraLives(a.counters), 1); assert.equal(t.e.countExtraLives(b.counters), 1);
  await t.e.actionDealCreatureDamage({ name: 'X', owner: 1, controller: 1 }, a, 500, 'other', { sourceOwner: 1 });
  const zurueck = t.e.cardInstances.find(c => c.zone === 'support' && c.name === KREATUR && c.heroIdx === 0);
  assert.ok(zurueck, 'zurück in ihrer Zone'); assert.equal(zurueck.counters.currentHp, 60);
  assert.ok(t.k.used.marit); assert.equal(t.e.countExtraLives(b.counters), 0, 'die übrigen Marken fallen');
});

test('Split: eine Kopie aus der Hand neben die überlebende Creature', async () => {
  const t = neu('pippa', { hand: [KREATUR] });
  t.e.antwort = (pi, d) => (d.type === 'cardGallery' ? { cardName: KREATUR, source: 'hand' } : null);
  const a = (await t.e.summonCreatureWithHooks(KREATUR, 0, 0, 0)).inst;
  await t.e.actionDealCreatureDamage({ name: 'X', owner: 1, controller: 1 }, a, 30, 'other', { sourceOwner: 1 });
  assert.equal(t.e.cardInstances.filter(c => c.zone === 'support' && c.name === KREATUR && c.heroIdx === 0).length, 2);
  assert.ok(t.k.used.pippa); assert.equal(t.me.hand.length, 0);
});

test('Commentary Box: Rowan sieht die Gegnerhand (ohne „aufgedeckt“)', () => {
  const t = neu('cas');
  assert.equal(SK.seesHand(t.gs, 0, 1), true); assert.equal(SK.seesHand(t.gs, 1, 0), false);
  assert.equal(t.e.handsRevealedTo(0, 1), false);
  assert.equal(SK.seesHand(neu('ed').gs, 0, 1), false);
});

test('In einer MCTS-Simulation wirkt kein Skill (nur die Kostenregel)', async () => {
  const l = neu('livvie'); l.e._inMctsSim = true;
  await l.e.actionGainGold(0, 4, { _isResourceGain: true }); assert.equal(l.me.gold, 4);
});

test('Nur in der Kampagne: ohne Academy-Marke (Online-Partie, andere CPU-Partie) wirkt kein Skill', async () => {
  const t = neu('rafa', { fremd: true });
  assert.equal(t.gs.academySkill, undefined, 'setup schreibt ohne Marke nichts');
  // auch ein untergeschobener Zustand bleibt ohne Marke wirkungslos
  const gs = { players: [{ heroes: [] }, { heroes: [] }], academySkill: { id: 'rafa', card: null, turns: [0, 0], used: {} } };
  assert.equal(SK.openingHand(gs, 0), 5);
  assert.equal(SK.seesHand(Object.assign({}, gs, { academySkill: { id: 'cas', used: {} } }), 0, 1), false);
  const h = neu('jessica', { fremd: true, hand: [ARTEFAKT] }); h.gs.academySkill = { id: 'jessica', card: null, turns: [0, 0], used: {} };
  SK.install(h.e);
  assert.equal(SK.handCostCut(h.e, 0, ARTEFAKT), 0);
  assert.equal(h.e._academySkillsInstalled, undefined, 'install hängt sich nicht ein');
});
