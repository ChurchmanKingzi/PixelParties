'use strict';
// Sacred Cattle (Creature, Lv 0, 10 HP): Tod → wer am Zug ist wirft 1 Karte ab und betäubt ein eigenes Ziel bis zum Ende seines nächsten Zuges (Dauer 2);
// Opfer → „you may" ein gegnerisches Ziel für 1 Zug betäuben (Dauer 1). Opfern gilt als defeat: ② (Opfer) zuerst, dann ① (Tod) — echte Engine.
// Animation: `play_cattle_ram` (app-fx-109.jsx), erst zum Ziel von ②, dann zum Ziel von ①, jeweils mit Aufprall vor dem Stun.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { GameEngine } = require('../cards/effects/_engine');

const CARD = 'Sacred Cattle';
const karte = (n) => require('../data/cards.json').find(c => c.name === n);
const lies = (p) => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

function neu({ aktiv = 0, hand0 = ['H0a', 'H0b'], hand1 = ['H1a', 'H1b'], gegnerKreatur = false, eigeneKreatur = true } = {}) {
  const leer = () => [[], [], []];
  const hs = (pre) => [0, 1, 2].map(i => (i < 2 ? { name: `${pre}${i}`, hp: 400, maxHp: 400, atk: 40, baseAtk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 5, activePlayer: aktiv, currentPhase: 4, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: null, hand: hand0.slice(), heroes: hs('I'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['D1', 'D2', 'D3'], discardPile: [], deletedPile: [], potionDeck: [], gold: 0 },
    { username: 'Gegner', socketId: 's1', hand: hand1.slice(), heroes: hs('G'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['E1', 'E2', 'E3'], discardPile: [], deletedPile: [], potionDeck: [], gold: 0 } ] };
  gs.players[0].supportZones[0][1] = [CARD];
  if (eigeneKreatur) gs.players[0].supportZones[1][0] = ['Sparkfly Worker'];
  if (gegnerKreatur) gs.players[1].supportZones[0][0] = ['Sparkfly Worker'];
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  e.sync = () => {}; const verzoegert = []; e._delay = async (ms) => { verzoegert.push(ms); };
  e.isPuzzle = true; e._cpuPlayerIdx = 0; e.showTriggeredEffect = async () => {}; e.effectSourceGlow = async () => {};
  e.performKettenfenster = async () => ({ negated: false });
  e.executeCardWithChain = async () => ({ negated: false });
  for (let p = 0; p < 2; p++) for (let i = 0; i < 2; i++) e._trackCard(`${p ? 'G' : 'I'}${i}`, p, 'hero', i);
  const rind = e._trackCard(CARD, 0, 'support', 0, 1);
  if (eigeneKreatur) e._trackCard('Sparkfly Worker', 0, 'support', 1, 0);
  if (gegnerKreatur) e._trackCard('Sparkfly Worker', 1, 'support', 0, 0);
  for (const n of hand0) e._trackCard(n, 0, 'hand', -1, -1);
  for (const n of hand1) e._trackCard(n, 1, 'hand', -1, -1);
  const ereignisse = []; e._broadcastEvent = (n, d) => ereignisse.push([n, d, verzoegert.length]);
  const fragen = [];
  const antwort = { ziel: null };   // Zielwahl-Antwort (Effekt-Ziele): (pi, optionen) → Index
  e.promptGeneric = async (pi, p) => {
    fragen.push([pi, p]);
    if (p.type === 'forceDiscard') { const h = gs.players[pi].hand; return { cardName: h[0], handIndex: 0 }; }
    return true;
  };
  e.promptEffectTarget = async (pi, optionen, cfg) => {
    fragen.push([pi, { ...cfg, type: 'effectTarget', optionen }]);
    const i = antwort.ziel ? antwort.ziel(pi, optionen) : 0;
    return [optionen[i].id];
  };
  const inst = e.cardInstances.find(c => c.id === rind.id) || rind;
  return { e, gs, ereignisse, fragen, antwort, verzoegert, inst, ps0: gs.players[0], ps1: gs.players[1] };
}
const rammen = (t) => t.ereignisse.filter(([n]) => n === 'play_cattle_ram');

test('Kartendaten und Skript: Lv 0, 10 HP, Text; Skript hat beide Hooks', () => {
  const k = karte(CARD);
  assert.equal(k.cardType, 'Creature'); assert.equal(k.level, 0); assert.equal(k.hp, 10);
  assert.match(k.effect, /When this Creature is defeated, the player whose turn it is must immediately discard 1 card/);
  const s = require('../cards/effects/sacred-cattle');
  assert.equal(typeof s.hooks.onCreatureDeath, 'function'); assert.equal(typeof s.hooks.onCreatureSacrificed, 'function');
  assert.ok(require('../cards/effects/_loader').loadCardEffect(CARD));
});

test('Tod in der EIGENEN Runde: der Besitzer wirft 1 Karte ab und betäubt ein eigenes Ziel (Dauer 2 = bis Ende seines nächsten Zuges)', async () => {
  const t = neu({ aktiv: 0 });
  t.antwort.ziel = (pi, o) => o.findIndex(x => x.type === 'hero' && x.heroIdx === 1);   // eigener Held 1
  await t.e.actionDestroyCard({ name: 'Test Spell', owner: 1, heroIdx: 0 }, t.inst);
  assert.equal(t.ps0.hand.length, 1, 'eine Karte abgeworfen');
  assert.ok(t.ps0.discardPile.includes('H0a'));
  const held = t.ps0.heroes[1];
  assert.ok(held.statuses.stunned, 'Held betäubt');
  assert.equal(held.statuses.stunned.duration, 2);
  assert.equal(t.fragen.filter(([, p]) => p.type === 'effectTarget')[0][0], 0, 'der Spieler am Zug wählt');
  assert.ok(t.ps0.discardPile.includes(CARD), 'das Rind liegt in der Ablage');
});

test('Tod in der Runde des GEGNERS: der Gegner (am Zug) wirft ab und betäubt SEIN Ziel', async () => {
  const t = neu({ aktiv: 1, gegnerKreatur: true });
  t.antwort.ziel = (pi, o) => o.findIndex(x => x.type === 'equip');                       // seine Kreatur
  await t.e.actionDestroyCard({ name: 'Test Spell', owner: 1, heroIdx: 0 }, t.inst);
  assert.equal(t.ps1.hand.length, 1, 'der Gegner wirft ab'); assert.equal(t.ps0.hand.length, 2, 'der Besitzer nicht');
  const kreatur = t.e.cardInstances.find(c => c.name === 'Sparkfly Worker' && c.owner === 1);
  assert.ok(kreatur.counters.stunned, 'seine Kreatur ist betäubt');
  assert.equal(kreatur.counters.stunnedDuration, 2);
  assert.ok(t.fragen.filter(([, p]) => p.type === 'effectTarget')[0][0] === 1, 'der Gegner wählt');
  assert.ok(!t.ps0.heroes.some(h => h.statuses?.stunned), 'Besitzer unberührt');
});

test('Leere Hand: kein Abwurf, der Stun gilt trotzdem; kein stunnbares Ziel: nichts passiert', async () => {
  const t = neu({ aktiv: 0, hand0: [] });
  await t.e.actionDestroyCard({ name: 'Test Spell', owner: 1, heroIdx: 0 }, t.inst);
  assert.equal(t.fragen.filter(([, p]) => p.type === 'forceDiscard').length, 0);
  assert.ok(t.ps0.heroes.some(h => h.statuses?.stunned) || t.e.cardInstances.some(c => c.counters?.stunned), 'trotzdem ein Ziel betäubt');
  const k = neu({ aktiv: 0, eigeneKreatur: false });
  k.ps0.heroes[0].statuses.immune = true; k.ps0.heroes[1].statuses.immune = true;
  await k.e.actionDestroyCard({ name: 'Test Spell', owner: 1, heroIdx: 0 }, k.inst);
  assert.equal(k.fragen.filter(([, p]) => p.type === 'effectTarget').length, 0, 'keine Wahl, wenn nichts betäubbar ist');
});

// Entscheidung 229 (Spielgestalter 26.12.2026)
test('Schon Stunned: weiter wählbar, der längere Stun gilt', async () => {
  const t = neu({ aktiv: 0, eigeneKreatur: false });
  for (const h of t.ps0.heroes) if (h?.name) h.statuses.stunned = { duration: 1, appliedTurn: t.gs.turn };
  await t.e.actionDestroyCard({ name: 'Test Spell', owner: 1, heroIdx: 0 }, t.inst);
  assert.deepEqual(t.ps0.heroes.filter(h => h?.name).map(h => h.statuses.stunned.duration).sort(), [1, 2]);
});

test('Opfer in der EIGENEN Runde: ② gegnerisches Ziel (Dauer 1) UND ① Abwurf + eigenes Ziel (Dauer 2), ② zuerst', async () => {
  const t = neu({ aktiv: 0 });
  t.gs._forcedDamageTarget = { type: 'hero', owner: 1, heroIdx: 0 };                       // Wahl von ②: gegnerischer Held 0
  t.antwort.ziel = (pi, o) => o.findIndex(x => x.type === 'hero' && x.heroIdx === 0);      // Wahl von ①: eigener Held 0
  const ok = await t.e.opfereKreatur(t.inst, { name: 'Test Opfer', owner: 0, heroIdx: 0 });
  assert.equal(ok, true);
  const gegnerHeld = t.ps1.heroes[0];
  assert.ok(gegnerHeld.statuses.stunned, '② betäubt das gegnerische Ziel'); assert.equal(gegnerHeld.statuses.stunned.duration, 1);
  assert.ok(t.ps0.heroes[0].statuses.stunned, '① betäubt das eigene Ziel'); assert.equal(t.ps0.heroes[0].statuses.stunned.duration, 2);
  assert.equal(t.ps0.hand.length, 1, '① Abwurf');
  const r = rammen(t);
  assert.equal(r.length, 2, 'zwei Rammen');
  assert.equal(r[0][1].to.owner, 1, 'zuerst zum Ziel von ② (Gegner)'); assert.equal(r[0][1].ende, 'heim');
  assert.equal(r[1][1].to.owner, 0, 'danach zum Ziel von ① (eigen)'); assert.equal(r[1][1].ende, 'weg');
  assert.deepEqual(r[0][1].from, { owner: 0, heroIdx: 0, zoneSlot: 1 }, 'Start am Platz des Rindes');
  assert.deepEqual(r[1][1].from, { owner: 0, heroIdx: 0, zoneSlot: 1 }, 'auch der Geist startet am Todesplatz');
});

test('Opfer: ② ist „you may" — Abbrechen lässt nur ① übrig; kein Ziel für ②: keine Ramme', async () => {
  const t = neu({ aktiv: 0 });
  t.e.promptDamageTarget = async () => null;
  t.gs._forcedDamageTarget = undefined;
  // abbrechbare Wahl: Das Skript fragt über ctx.promptDamageTarget; ohne erzwungenes Ziel und ohne Antwort bricht der Test-Stub ab
  const ctxCancel = require('../cards/effects/sacred-cattle').hooks.onCreatureSacrificed;
  const ctx = { _engine: t.e, creature: t.inst, card: t.inst, cardController: 0, cardOwner: 0, promptDamageTarget: async () => null };
  await ctxCancel(ctx);
  assert.equal(rammen(t).length, 0, 'ohne Wahl keine Ramme');
  assert.ok(!t.ps1.heroes.some(h => h.statuses?.stunned));
});

test('Reihenfolge der Ramme: erst Ramme bis zum Aufprall, DANN der Stun; Rücktrab bei ②, Auflösen bei ①', async () => {
  const t = neu({ aktiv: 0 });
  t.gs._forcedDamageTarget = { type: 'hero', owner: 1, heroIdx: 1 };
  t.antwort.ziel = () => 0;
  await t.e.opfereKreatur(t.inst, { name: 'Test Opfer', owner: 0, heroIdx: 0 });
  assert.ok(t.verzoegert.includes(700), 'Wartezeit bis zum Aufprall (700 ms)');
  assert.ok(t.verzoegert.includes(150 + 520), 'bei ② wartet der Server den Rücktrab ab (Rind kommt heim, dann Ablage)');
  assert.ok(t.verzoegert.includes(220), 'bei ① nur kurz (Auflösen läuft im Hintergrund)');
});

test('Animation: app-fx-109 (Zeiten, Klänge, Verdrahtung) und Spiegel im Skript', () => {
  const js = lies('public/app-fx-109.jsx');
  assert.match(js, /SCHARREN_MS = 150, AUFPRALL_MS = 700, PAUSE_MS = 150, HEIM_MS = 520, WEG_MS = 360/);
  const sk = lies('cards/effects/sacred-cattle.js');
  assert.match(sk, /RAMM_AUFPRALL_MS = 700/); assert.match(sk, /RAMM_PAUSE_MS = 150/); assert.match(sk, /RAMM_HEIM_MS = 520/);
  for (const klang of ['placement', 'attack_ram', 'heavy_impact', 'status_remove']) assert.match(js, new RegExp(`klang\\('${klang}'`), `Klang ${klang}`);
  assert.match(js, /window\.ppFxHeldPixel|root\.ppFxHeldPixel/, 'Pixelgröße = Hero-Pixel');
  assert.match(js, /image-rendering:pixelated/); assert.match(js, /data-pp-px', 'aus'/);
  assert.match(lies('scripts/build.js'), /'app-fx-109'/);
  assert.match(lies('public/index.html'), /app-fx-109\.js/);
  assert.match(lies('public/app-board.jsx'), /socket\.on\('play_cattle_ram', onCattleRam\)/);
  assert.match(lies('public/app-board.jsx'), /socket\.off\('play_cattle_ram', onCattleRam\)/);
});

test('CPU: wählt für den Pflicht-Stun eine eigene Creature statt eines Helden', () => {
  const s = require('../cards/effects/sacred-cattle');
  const e = { creatureCurrentHp: (i) => i.hp };
  const frage = (ziele) => s.cpuResponse(e, 'effectTarget', { validTargets: ziele, config: { source: CARD, title: CARD }, playerIdx: 0 });   // so fragt die Engine (`_getCpuTargetResponse`); Antwort = Liste der Ziel-Ids
  assert.deepEqual(frage([{ id: 'hero-0-0', owner: 0, type: 'hero' }, { id: 'equip-0-1-0', owner: 0, type: 'equip', cardInstance: { hp: 50 } }, { id: 'equip-0-1-1', owner: 0, type: 'equip', cardInstance: { hp: 10 } }]), ['equip-0-1-1']);
  assert.equal(frage([{ id: 'hero-1-0', owner: 1, type: 'hero' }]), undefined, 'Opfer-Stun auf den Gegner: allgemeine Zielwahl');
});

test('Kartenbild: Sacred Cattle hat natives Raster (76×51) und Index-Eintrag', () => {
  const idx = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data/card-art/index.json'), 'utf8'));
  assert.deepEqual(idx['Sacred Cattle'], { id: 'Sacred_Cattle', kind: 'a' });
  const png = fs.readFileSync(path.join(__dirname, '..', 'data/card-art/native/Sacred_Cattle.png'));
  assert.equal(png.readUInt32BE(16), 76); assert.equal(png.readUInt32BE(20), 51);
});
