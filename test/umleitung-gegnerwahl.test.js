'use strict';
// Umleitung bei Effekten, bei denen der GEGNER die Ziele wählt (Spielgestalter 19.12.2026):
//   Invader Token: umleitbar · Gathering Storm: NICHT umleitbar · Kit (Modus B): umleitbar · Ricochet: jeder Hit einzeln umleitbar · Chain/Bottled Lightning, Qinglong: jeder Hit einzeln umleitbar.
// Echte Engine; die Zielwahl-Kerne laufen (CPU-Weg als Naht: `isCpuPlayer` + `_getCpuTargetResponse`), die Umleiter sind ein Test Dummy (jede Quelle) und Empty Armor (nur gegnerische Quelle).
const test = require('node:test');
const assert = require('node:assert/strict');
const { GameEngine } = require('../cards/effects/_engine');

function neu() {
  const leer = () => [[], [], []];
  const hs = (pre) => [0, 1, 2].map(i => (i < 2 ? { name: `${pre}${i}`, hp: 400, maxHp: 400, atk: 40, statuses: {} } : { name: null, hp: 0 }));
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [[], []], players: [
    { username: 'Ich', socketId: 's1', hand: [], heroes: hs('I'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Fireball'], discardPile: [], deletedPile: [] },
    { username: 'Gegner', socketId: 's2', hand: [], heroes: hs('G'), abilityZones: [leer(), leer(), leer()], supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Fireball'], discardPile: [], deletedPile: [] } ] };
  const e = new GameEngine({ gameState: gs }, null, () => {});
  e.io = { to: () => ({ emit() {} }), emit() {} };
  const events = [], prompts = [];
  e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = (n, d) => events.push([n, d]);
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  e.isCpuPlayer = () => true;                                   // Naht: die echte Zielwahl (`_zielwahlAbschliessen`) mit Antworten aus dem Test
  e.waehle = (liste) => [liste[0].id];                           // Standard: das erste wählbare Ziel; pro Test überschreibbar
  e._getCpuTargetResponse = async (liste, cfg, pi) => e.waehle(liste, cfg, pi);
  e.promptGeneric = async (pi, d) => { prompts.push([pi, d.type, d.title]); if (d.type === 'optionPicker') return { optionId: d.options?.[d.options.length - 1]?.id }; if (d.type === 'confirm') return { confirmed: true }; return true; };
  const kreatur = (pi, hi, slot, name) => { gs.players[pi].supportZones[hi][slot] = [name]; return e._trackCard(name, pi, 'support', hi, slot); };
  const gefragt = (titel) => prompts.filter(p => p[1] === 'confirm' && p[2] === titel).length;
  return { e, gs, events, prompts, kreatur, gefragt };
}
const hpH = (t, pi, hi) => t.gs.players[pi].heroes[hi].hp;
const steht = (t, inst) => ((t.gs.players[inst.owner].supportZones[inst.heroIdx] || [])[inst.zoneSlot] || []).length > 0;

test('Invader Token: der Gegner wählt den Helden → ein Test Dummy darf umleiten; der Dummy nimmt den Schaden', async () => {
  const t = neu();
  t.gs.activePlayer = 1;                                  // Zugende des Spielers 1 → Spieler 0 (Besitzer des Tokens) wählt unter den Zielen von Spieler 1
  t.kreatur(0, 0, 0, 'Invader Token');
  const dummy = t.kreatur(1, 0, 0, 'Test Dummy');
  t.e.waehle = (liste) => [liste.find(x => x.type === 'hero' && x.heroIdx === 0).id];
  await t.e.runHooks('onTurnEnd', { activePlayer: 1 });
  assert.equal(t.gefragt('Test Dummy'), 1, 'Umleitungsfenster geöffnet');
  assert.equal(hpH(t, 1, 0), 400, 'der Held bleibt heil');
  assert.equal(steht(t, dummy), false, 'der Dummy hat getroffen genommen');
});

test('Gathering Storm: NICHT umleitbar (die Wahl des Gegners öffnet kein Umleitungsfenster)', async () => {
  const t = neu();
  t.gs.activePlayer = 1;
  t.kreatur(0, 0, 0, 'Gathering Storm');
  const dummy = t.kreatur(1, 0, 0, 'Test Dummy');
  t.e.waehle = (liste) => [liste.find(x => x.type === 'hero' && x.heroIdx === 0).id];
  await t.e.runHooks('onTurnStart', {});
  assert.equal(t.gefragt('Test Dummy'), 0, 'kein Umleitungsangebot');
  assert.ok(hpH(t, 1, 0) < 400, 'der gewählte Held nimmt den Schaden');
  assert.equal(t.events.filter(([n, d]) => n === 'play_zone_animation' && d.type === 'test_dummy_lure').length, 0, 'keine Umleitung');
  void dummy;
});

test('Kit (Modus B): der Gegner wählt zwei eigene Ziele → Umleiter greifen (Heldeneffekt zählt als „card or effect": Anti-Magnetic Armor)', async () => {
  const t = neu();
  t.kreatur(1, 0, 1, 'Anti-Magnetic Armor');
  t.kreatur(1, 1, 0, 'Spearman');                       // ein freies Ausweichziel für die Rüstung
  t.e.waehle = (liste) => [liste.find(x => x.type === 'hero' && x.heroIdx === 0).id, liste.find(x => x.type === 'hero' && x.heroIdx === 1).id];
  const { _runModeB } = require('../cards/effects/kit-the-shark-researcher')._test;
  await _runModeB(t.e, 0, 1, 0, 0);
  assert.equal(t.gefragt('Anti-Magnetic Armor'), 1, 'Umleitungsfenster geöffnet (Quelle = Kit, Besitzer = der Gegner der Rüstung)');
});

// ── Ricochet / Kettenblitze: jeder einzelne Hit ist umleitbar ──
const ricochetCtx = (t) => {
  const inst = t.e._trackCard('Ricochet', 0, 'hand', 0, -1);
  const ctx = t.e._createContext(inst, { playedCard: inst, heroIdx: 0 });
  return ctx;
};

test('Ricochet: jeder Hit ist einzeln umleitbar — Test Dummy bei Held 0 des Gegners fängt den ersten Hit ab', async () => {
  const t = neu();
  const S = require('../cards/effects/ricochet');
  const dummy = t.kreatur(1, 0, 0, 'Test Dummy');
  t.gs.players[0].heroes[0].atk = 100;
  let n = 0;
  t.e.waehle = (liste) => {                                   // Kette aus zwei Gliedern: Held 0 des Gegners, dann ein Held des Angreifers; danach ist Schluss
    if (++n > 2) return [];
    const hero0 = liste.find(x => x.type === 'hero' && x.heroIdx === 0);
    return [(hero0 || liste[0]).id];
  };
  await S.hooks.onPlay(ricochetCtx(t));
  assert.equal(t.gefragt('Test Dummy'), 1, 'Umleitungsfenster beim Hit geöffnet');
  assert.equal(hpH(t, 1, 0), 400, 'der Held des ersten Hits bleibt heil');
  assert.equal(steht(t, dummy), false, 'der Dummy hat den Hit genommen');
});

test('Ricochet: der Quellbesitzer ist der Angreifer — sein EIGENER Empty Armor fängt den Hit des eigenen Ricochet nicht ab, der gegnerische schon', async () => {
  const S = require('../cards/effects/ricochet');
  const t = neu();
  const meine = t.kreatur(0, 0, 0, 'Empty Armor');          // Rüstung des Angreifers (Held 0)
  t.gs.players[0].heroes[0].atk = 100;
  let n = 0;
  t.e.waehle = (liste) => { if (++n > 2) return []; return [liste.find(x => x.type === 'hero' && x.heroIdx === 0).id]; };
  await S.hooks.onPlay(ricochetCtx(t));
  assert.equal(hpH(t, 0, 0) < 400, true, 'der eigene Held (zweites Glied) nimmt den Hit: die eigene Rüstung hält Ricochet des Besitzers nicht für gegnerisch');
  void meine;

  const u = neu();
  u.kreatur(1, 0, 0, 'Empty Armor');                        // Rüstung des Gegners fängt den ersten Hit ab (gegnerische Quelle)
  u.gs.players[0].heroes[0].atk = 100;
  let m = 0;
  u.e.waehle = (liste) => { if (++m > 2) return []; return [liste.find(x => x.type === 'hero' && x.heroIdx === 0).id]; };
  await S.hooks.onPlay(ricochetCtx(u));
  assert.equal(hpH(u, 1, 0), 400, 'Empty Armor des Gegners fängt den Hit auf Held 0 ab');
});

const spielZiele = (t, pi) => {
  const l = [];
  for (const h of t.e.getHeroTargets(pi)) l.push(h);
  for (const c of t.e.getCreatureTargets(pi)) l.push(c);
  return l;
};

test('Chain Lightning: jeder einzelne Blitz ist umleitbar (Test Dummy fängt den Blitz auf Held 0 ab)', async () => {
  const S = require('../cards/effects/chain-lightning');
  const t = neu();
  const dummy = t.kreatur(1, 0, 0, 'Test Dummy');
  t.e.promptChainTargets = async (pi, targets) => [targets.find(x => x.id === 'hero-1-0'), targets.find(x => x.id === 'hero-1-1')];
  const inst = t.e._trackCard('Chain Lightning', 0, 'hand', 0, -1);
  await S.hooks.onPlay(t.e._createContext(inst, { playedCard: inst }));
  assert.equal(t.gefragt('Test Dummy'), 1);
  assert.equal(hpH(t, 1, 0), 400, 'Held 0 bleibt heil');
  assert.ok(hpH(t, 1, 1) < 400, 'der zweite Blitz trifft Held 1');
  assert.equal(steht(t, dummy), false);
});

test('Cardinal Beast Qinglong: jeder einzelne Blitz ist umleitbar (Creature-Effekt)', async () => {
  const S = require('../cards/effects/cardinal-beast-qinglong');
  const t = neu();
  const dummy = t.kreatur(1, 0, 0, 'Test Dummy');
  const qing = t.kreatur(0, 0, 0, 'Cardinal Beast Qinglong');
  t.e.promptChainTargets = async (pi, targets) => [targets.find(x => x.id === 'hero-1-0'), targets.find(x => x.id === 'hero-1-1')];
  await S.onCreatureEffect(t.e._createContext(qing, {}));
  assert.equal(t.gefragt('Test Dummy'), 1);
  assert.equal(hpH(t, 1, 0), 400);
  assert.equal(steht(t, dummy), false);
});

test('Bottled Lightning (Trank): die Blitze laufen durch denselben Kettenblitz — ein Umleiter für „card or effect" (Anti-Magnetic Armor) greift', async () => {
  const { kettenblitz } = require('../cards/effects/_kettenblitz-shared');
  const t = neu();
  t.kreatur(1, 0, 1, 'Anti-Magnetic Armor');
  t.kreatur(1, 1, 0, 'Spearman');                      // Ausweichziel
  const ziele = spielZiele(t, 1);
  const erste = ziele.find(x => x.id === 'hero-1-0');
  await kettenblitz(t.e, { quelle: { name: 'Bottled Lightning', owner: 0 }, zone: 'hand', ziele: [erste], alleZiele: ziele, schaden: [150], typ: 'potion' });
  assert.equal(t.gefragt('Anti-Magnetic Armor'), 1, 'Umleitungsfenster für den Blitz');
});

test('Night Mare: der Zugspieler wählt ein eigenes Ziel → umleitbar', async () => {
  const t = neu();
  t.gs.activePlayer = 1;
  t.kreatur(0, 0, 0, 'Night Mare');
  const dummy = t.kreatur(1, 0, 0, 'Test Dummy');
  t.e.waehle = (liste) => [liste.find(x => x.type === 'hero' && x.heroIdx === 0).id];
  await t.e.runHooks('onTurnStart', {});
  assert.equal(t.gefragt('Test Dummy'), 1);
  assert.equal(hpH(t, 1, 0), 400);
  assert.equal(steht(t, dummy), false);
});

test('Assault Eagle: die Antwort des Gegners (50 Schaden auf Ziele seiner Wahl) ist umleitbar', async () => {
  const S = require('../cards/effects/assault-eagle');
  const t = neu();
  const adler = t.kreatur(0, 0, 0, 'Assault Eagle');
  const dummy = t.kreatur(1, 0, 0, 'Test Dummy');
  let n = 0;
  t.e.waehle = (liste) => (++n === 1 ? [liste.find(x => x.id === 'hero-1-1').id] : [liste.find(x => x.id === 'hero-1-0').id]);
  await S.onCreatureEffect(t.e._createContext(adler, {}));
  assert.equal(t.gefragt('Test Dummy') >= 1, true, 'Umleitungsfenster bei der Antwort');
  assert.equal(hpH(t, 1, 0), 400, 'der vom Gegner gewählte Held 0 bleibt heil');
  assert.equal(steht(t, dummy), false);
});

test('Sacred Cattle: Opfer-Effekt („choose a target your opponent controls and Stun it") ist umleitbar; die Niederlage-Wahl des Zugspielers bleibt es nicht', async () => {
  const t = neu();
  const rind = t.kreatur(0, 0, 0, 'Sacred Cattle');
  const dummy = t.kreatur(1, 0, 0, 'Test Dummy');
  t.e.waehle = (liste) => [liste.find(x => x.type === 'hero' && x.heroIdx === 0).id];
  await t.e.opfereKreatur(rind, { name: 'Gloomy Village', owner: 0, controller: 0 }, { animation: false });
  assert.equal(t.gefragt('Test Dummy'), 1, 'Umleitungsfenster beim Betäuben des gegnerischen Ziels');
  assert.notEqual(t.gs.players[1].heroes[0].statuses?.stunned != null, true, 'der Held 0 wurde nicht betäubt (der Dummy fing es ab)');
  void dummy;
});
