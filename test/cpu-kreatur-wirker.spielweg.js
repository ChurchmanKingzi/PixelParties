'use strict';
// Hilfsprozess zu `cpu-kreatur-wirker.test.js` (kein eigener Test): lässt die CPU die Action Phase bzw. Main Phase über die echten Handler aus server.js
// spielen (`skillTestHandlers`, Simulationsmodus ohne Serverstart) und gibt den Stand als eine Zeile `ERGEBNIS {…}` aus. Eigener Prozess, weil der geladene
// Server Zeitgeber offen hält.
// Spielgestalter 14.12.2026: Wolflesias Gewährung zahlt nur Spells, die SIE wirkt (`viaCreatureInstId`). Die CPU muss diesen Guss selbst finden — und in der
// Action Phase bleibt die Hauptaktion dabei für den Helden-Zug offen.
const path = require('path');
process.env.PP_ST_SIM = '1';
if (!process.env.NODE_ENV) process.env.NODE_ENV = 'production';
const log = console.log;
console.log = () => {};
console.warn = () => {};
const H = require(path.join(__dirname, '..', 'server.js')).skillTestHandlers;
const { GameEngine } = require(path.join(__dirname, '..', 'cards', 'effects', '_engine.js'));
const cpu = require(path.join(__dirname, '..', 'cards', 'effects', '_cpu.js'));
const WOLF = 'Wolflesia, the Canine Flower';

function neu({ hand, phase }) {
  const leer = () => [[], [], []];
  const held = (name) => ({ name, hp: 400, maxHp: 400, atk: 50, baseAtk: 50, statuses: {} });
  const helden = ['Andras, the Human Weapon', 'Alex, Trainer of Heroes', 'Arnold, the Maximum Lotl'];
  // Held 0 (Wolflesias Spalte) hat KEINE Support Magic: Brilliant Idea geht nur über Wolflesia. Held 1 kann Nimble Monkee beschwören.
  const spieler = (username, h) => ({
    username, socketId: null, hand: [...h], heroes: helden.map(held), heroesActedThisTurn: [],
    abilityZones: [[['Fighting'], [], []], [['Summoning Magic'], [], []], [['Fighting'], [], []]],
    supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Quick Attack', 'Quick Attack', 'Quick Attack'], discardPile: [], deletedPile: [], potionDeck: [], gold: 0,
  });
  const gs = { turn: 3, activePlayer: 0, currentPhase: phase, log: [], hoptUsed: {}, players: [spieler('A', hand), spieler('B', [])], areaZones: [] };
  const room = { id: 'kw', players: [{ username: 'A', socketId: null }, { username: 'B', socketId: null }], spectators: [], gameState: gs, status: 'playing', type: 'unranked' };
  const io = { to: () => ({ emit() {} }), emit() {} };
  const e = new GameEngine(room, io, () => {});
  e.io = io; e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e._isSelfPlay = true; e.isPuzzle = true; e._fastMode = true;
  e._cpuPlayerIdx = 0;
  e._deckProfileCache = [null, null];
  room.engine = e;
  e._aktionsfolgeNeu();
  const w = e._trackCard(WOLF, 0, 'support', 0, 1); gs.players[0].supportZones[0][1] = [WOLF];
  w.turnPlayed = 1;
  w.counters.attachedHero = 'Rafflesia, the Poison Princess';
  require(path.join(__dirname, '..', 'cards', 'effects', 'wolflesia-the-canine-flower.js')).onAttachHero(e, { card: w, _engine: e });
  cpu.installCpuBrain(e);
  const helpers = { room, ...H };
  return { room, e, gs, ps: gs.players[0], w, helpers };
}

(async () => {
  const out = {};
  // Action Phase: Brilliant Idea über Wolflesia (ihre Gewährung), Nimble Monkee mit der Hauptaktion.
  {
    const t = neu({ hand: ['Brilliant Idea', 'Nimble Monkee'], phase: 3 });
    const typ = `creature_spell_cast_${t.w.id}`;
    const vorher = t.w.counters?.aaGrants?.[typ];
    const gussWege = [];
    const _ps = t.helpers.doPlaySpell;
    t.helpers.doPlaySpell = async (room, pi, a) => { if (!t.e._inMctsSim) gussWege.push({ karte: a.cardName, via: a.viaCreatureInstId ?? null }); return _ps(room, pi, a); };
    await cpu._test.runActionPhase(t.e, t.helpers);
    await t.e._runPostChainActions();
    out.ap = {
      vorher, nachher: t.w.counters?.aaGrants?.[typ] || 0, gussWege, wolfId: t.w.id,
      ablage: [...t.ps.discardPile], hand: [...t.ps.hand],
      monkee: t.e.cardInstances.some(i => i.name === 'Nimble Monkee' && i.zone === 'support' && (i.controller ?? i.owner) === 0),
      folge: t.e.aktionsfolge(0).map(x => x.bezahlt), gehandelt: [...t.ps.heroesActedThisTurn],
    };
  }
  // Main Phase: derselbe Guss läuft auch dort über Wolflesia (vorher gab es keinen Weg, die Gewährung zu nutzen).
  {
    const t = neu({ hand: ['Brilliant Idea'], phase: 2 });
    const typ = `creature_spell_cast_${t.w.id}`;
    const vorher = t.w.counters?.aaGrants?.[typ];
    await cpu._test.fireCreatureCasts(t.e, t.helpers);
    await t.e._runPostChainActions();
    out.mp = { vorher, nachher: t.w.counters?.aaGrants?.[typ] || 0, ablage: [...t.ps.discardPile] };
  }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})().catch(err => { log('FEHLER ' + (err && err.stack || err)); process.exit(1); });
