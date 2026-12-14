'use strict';
// Hilfsprozess zu `zusatzaktion-tore.test.js` (kein eigener Test): spielt Handkarten über die echten Handler aus server.js (`skillTestHandlers`, Simulationsmodus
// ohne Serverstart) und gibt den Stand als eine Zeile `ERGEBNIS {…}` aus. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
// Spielgestalter 14.12.2026: „Hauptaktion zuerst" (Quick Attack, Geber) und „place ist keine Aktion" (500 Piranhas).
const path = require('path');
process.env.PP_ST_SIM = '1';
if (!process.env.NODE_ENV) process.env.NODE_ENV = 'production';
const log = console.log;
console.log = () => {};
const H = require(path.join(__dirname, '..', 'server.js')).skillTestHandlers;
const { GameEngine } = require(path.join(__dirname, '..', 'cards', 'effects', '_engine.js'));

function neu({ hand = [] } = {}) {
  const leer = () => [[], [], []];
  const held = (name) => ({ name, hp: 400, maxHp: 400, atk: 50, baseAtk: 50, statuses: {} });
  const spieler = (username, h) => ({
    username, socketId: null, hand: [...h], heroes: ['Andras, the Human Weapon', 'Alex, Trainer of Heroes', 'Arnold, the Maximum Lotl'].map(held), heroesActedThisTurn: [],
    abilityZones: [[['Fighting'], [], []], [['Summoning Magic'], ['Summoning Magic'], ['Summoning Magic']], [['Fighting'], [], []]],
    supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Quick Attack', 'Quick Attack'], discardPile: [], deletedPile: [], potionDeck: [], gold: 10,
  });
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, players: [spieler('A', hand), spieler('B', [])], areaZones: [] };
  const room = { id: 'zt', players: [{ username: 'A', socketId: null }, { username: 'B', socketId: null }], spectators: [], gameState: gs, status: 'playing', type: 'unranked' };
  const io = { to: () => ({ emit() {} }), emit() {} };
  const e = new GameEngine(room, io, () => {});
  e.io = io; e.sync = () => {}; e._delay = async () => {}; e._broadcastEvent = () => {};
  e._isSelfPlay = true; e.isPuzzle = true;
  e._promptEffectTargetKern = async (pi, valid) => { const z = (valid || []).find(v => v && v.owner !== pi) || (valid || [])[0]; return z ? [z.id] : null; };
  room.engine = e;
  e._aktionsfolgeNeu();
  return { room, e, gs, ps: gs.players[0] };
}
const folge = (t) => t.e.aktionsfolge(0).map(x => x.bezahlt);

(async () => {
  const out = {};
  {
    const t = neu({ hand: ['Quick Attack'] });
    t.e.registerAdditionalActionType('zt_zweite', { isSecondActionGrant: true, allowedCategories: ['spell', 'attack', 'creature'], heroRestricted: false, filter: () => true });
    t.e.grantAdditionalAction(t.e._trackCard('Zhigao, the Heavenly Emperor', 0, 'hero', 2), 'zt_zweite');
    const gespielt = await H.doPlaySpell(t.room, 0, { cardName: 'Quick Attack', handIndex: 0, heroIdx: 0 });
    await t.e._runPostChainActions();
    out.quickAttack = { gespielt, folge: folge(t), gehandelt: t.ps.heroesActedThisTurn, phase: t.gs.currentPhase, zuschlagOffen: t.e._isSecondActionGrantAvailable(0, { isSecondActionGrant: true }) };
  }
  {
    const t = neu({ hand: ['500 Piranhas in a Monster Suit'] });
    t.ps._missionLockTurn = t.gs.turn; t.ps._missionCharges = 1;
    t.gs.players[1].supportZones[0][0] = ['Nimble Monkee'];
    t.e._trackCard('Nimble Monkee', 1, 'support', 0, 0).turnPlayed = 1;
    t.ps._actionsPlayedThisPhase = 1; t.ps.heroesActedThisTurn.push(1);   // die bezahlte Hauptaktion lief schon
    await t.e.runHooks('onAnyActionResolved', { actionType: 'spell', playerIdx: 0, heroIdx: 1, cardName: 'X', isAdditional: false, isInherent: false, isFree: false, _skipReactionCheck: true, _missionGebucht: true });
    const gespielt = await H.doPlayCreature(t.room, 0, { cardName: '500 Piranhas in a Monster Suit', handIndex: 0, heroIdx: 0, zoneSlot: 0 });
    await t.e._runPostChainActions();
    out.piranhas = { gespielt, aufBrett: t.e.cardInstances.some(i => i.name === '500 Piranhas in a Monster Suit' && i.zone === 'support'), folge: folge(t), phase: t.gs.currentPhase,
      zweiteOffen: t.e.zweiteAktionOffen(0), missionLadungen: t.ps._missionCharges };
  }
  {
    const t = neu({ hand: ['Nimble Monkee'] });
    t.e.registerAdditionalActionType('zt_frei', { allowedCategories: ['creature'], heroRestricted: false, filter: (cd) => cd?.cardType === 'Creature' });
    const g = t.e._trackCard('Deepsea Primordium', 0, 'support', 2, 0); t.ps.supportZones[2][0] = ['Deepsea Primordium'];
    t.e.grantAdditionalAction(g, 'zt_frei');
    const gespielt = await H.doPlayCreature(t.room, 0, { cardName: 'Nimble Monkee', handIndex: 0, heroIdx: 1, zoneSlot: 0 });
    await t.e._runPostChainActions();
    out.geber = { gespielt, folge: folge(t), phase: t.gs.currentPhase, geberLadung: g.counters?.aaGrants?.zt_frei };
  }
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})().catch((err) => { log('FEHLER ' + (err && err.stack)); process.exit(1); });
