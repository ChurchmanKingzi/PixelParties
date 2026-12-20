'use strict';
// Hilfsprozess zu `cpu-instanz-zurueckspulen.test.js` (kein eigener Test). Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
// Spielgestalter 20.12.2026: Zwei Slippery-Kreaturen der CPU standen ohne Alice in EINER Zone. Ursache: Slippery Pengus Zusatz merkte sich das Ziel vor der
// Zielwahl; die CPU antwortet mit Simulation, `restore` baute alle Instanzen neu — Pengu bewegte das abgehängte Objekt (Zone gewandert, Instanz stehen
// geblieben), das Feld galt als frei und die nächste Kreatur landete darauf. Geprüft: echter Hook mit CPU-Antwort (Rollouts) und die Identität beim Zurückspulen.
const path = require('path');
process.env.PP_ST_SIM = '1';
if (!process.env.NODE_ENV) process.env.NODE_ENV = 'production';
const log = console.log;
console.log = () => {};
console.warn = () => {};
require(path.join(__dirname, '..', 'server.js'));
const { GameEngine } = require(path.join(__dirname, '..', 'cards', 'effects', '_engine.js'));
const cpu = require(path.join(__dirname, '..', 'cards', 'effects', '_cpu.js'));
cpu.setRolloutHorizon(0);
const mctsOrig = cpu.mctsPickFromOptions;

function neu() {
  const leer = () => [[], [], []];
  const helden = ['Cooldin, King of Coolness', 'Hel, the Bound Specter', 'Ingo, Investor of Evil'];
  const held = (n) => ({ name: n, hp: 400, maxHp: 400, atk: 50, baseAtk: 50, statuses: {} });
  const spieler = (u) => ({ username: u, socketId: null, hand: [], heroes: helden.map(held), heroesActedThisTurn: [],
    abilityZones: [[['Summoning Magic'], [], []], [['Summoning Magic'], [], []], [['Summoning Magic'], [], []]],
    supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: Array(10).fill('Juice'), discardPile: [], deletedPile: [], potionDeck: [], gold: 20 });
  const gs = { turn: 11, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, players: [spieler('CPU'), spieler('B')], areaZones: [[], []] };
  const room = { id: 'iz', players: [{ username: 'CPU', socketId: null }, { username: 'B', socketId: null }], spectators: [], gameState: gs, status: 'playing', type: 'unranked' };
  const io = { to: () => ({ emit() {} }), emit() {} };
  const e = new GameEngine(room, io, () => {});
  e.io = io; e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e.isPuzzle = true; e._cpuPlayerIdx = 0; e._deckProfileCache = [null, null];
  room.engine = e;
  e._aktionsfolgeNeu();
  helden.forEach((n, i) => { e._trackCard(n, 0, 'hero', i).zone = 'hero'; });
  const setz = (n, h, z) => { gs.players[0].supportZones[h][z] = [n]; const i = e._trackCard(n, 0, 'support', h, z); i.zone = 'support'; i.turnPlayed = 1; return i; };
  return { e, gs, setz };
}

/** Pengu wurde verschoben: die CPU wählt (mit Simulation) eine zweite Kreatur, der Gegner das Ziel. `wahl` = welche Option die CPU nimmt. */
async function pengu(reihe, wahl) {
  const { e, gs, setz } = neu();
  const p = setz('Slippery Pengu', 0, 0);
  const alle = reihe === 'polarZuerst' ? [setz('Slippery Polar', 0, 2), setz('Slippery Snowman', 1, 0)] : [setz('Slippery Snowman', 1, 0), setz('Slippery Polar', 0, 2)];
  cpu.installCpuBrain(e);
  cpu.mctsPickFromOptions = async (eng, opts, f, x) => { const b = await mctsOrig(eng, opts, f, x); return wahl === 'letzte' ? opts[opts.length - 1] : b; };
  const orig = e.promptGeneric.bind(e);
  e.promptGeneric = async (pi, cfg) => (pi === 1 && cfg?.type === 'zonePick') ? (cfg.zones || [])[0] : orig(pi, cfg);
  const vorher = gs.players[0].supportZones.map(h => h.map(z => z.join('+'))).join('|');
  await e.runHooks('onCardEnterZone', { enteringCard: p, toZone: 'support', toHeroIdx: 0, _skipReactionCheck: true, _isMove: true });
  cpu.mctsPickFromOptions = mctsOrig;
  const brett = e.cardInstances.filter(i => i.zone === 'support');
  const zonen = gs.players[0].supportZones;
  return {
    bewegt: zonen.map(h => h.map(z => z.join('+'))).join('|') !== vorher,
    // jede Instanz steht in der Zone, die sie meldet, und keine Zone hält mehr als eine Kreatur
    stimmig: brett.every(i => (zonen[i.heroIdx]?.[i.zoneSlot] || []).includes(i.name)),
    einzeln: zonen.every(h => h.every(z => z.length <= 1)) && new Set(brett.map(i => `${i.heroIdx},${i.zoneSlot}`)).size === brett.length,
    dieselbenObjekte: [p, ...alle].every(o => e.cardInstances.includes(o)),
  };
}

(async () => {
  const out = {};
  for (const reihe of ['polarZuerst', 'schneemannZuerst']) for (const wahl of ['mcts', 'letzte']) out[`${reihe}/${wahl}`] = await pengu(reihe, wahl);
  // Zurückspulen direkt: dieselben Objekte, Felder auf dem Stand des Schnappschusses, Rollout-Zusätze weg, Rollout-Instanzen weg.
  {
    const { e, setz } = neu();
    const a = setz('Slippery Polar', 0, 1);
    const snap = e.snapshot();
    a.heroIdx = 2; a.zoneSlot = 2; a.counters.frozen = 1; a._rolloutMerker = 7;
    e.cardInstances = e.cardInstances.filter(c => c !== a);
    const neuImRollout = e._trackCard('Slippery Snowman', 0, 'support', 1, 1);
    e.restore(snap);
    const b = e.cardInstances.find(c => c.id === a.id);
    // Das Schattenspiel (zweite Engine aus demselben Schnappschuss) bekommt eigene Objekte.
    const sh = e._neuesSchattenSpiel(snap);
    const s = sh.cardInstances.find(c => c.id === a.id);
    out.restore = {
      dasselbe: b === a, ort: [b.heroIdx, b.zoneSlot], frozen: b.counters.frozen ?? null, merker: '_rolloutMerker' in b,
      rolloutInstanzWeg: !e.cardInstances.some(c => c.id === neuImRollout.id), schattenEigen: !!s && s !== a,
      json: Object.keys(JSON.parse(JSON.stringify(snap))).includes('instRefs'),
    };
  }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})().catch(err => { log('FEHLER ' + (err && err.stack || err)); process.exit(1); });
