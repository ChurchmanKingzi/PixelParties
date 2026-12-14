'use strict';
// Hilfsprozess zu `zusatzaktion-tore.test.js` (kein eigener Test): spielt Handkarten über die echten Handler aus server.js (`skillTestHandlers`, Simulationsmodus
// ohne Serverstart) und gibt den Stand als eine Zeile `ERGEBNIS {…}` aus. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
// Spielgestalter 14.12.2026: „Hauptaktion zuerst" (Quick Attack, Geber, Fire Bolts' freiwillige Zusatzaktion) und „place ist keine Aktion" (500 Piranhas: kein Bleed, kein Flashbang, kein Zähler).
const path = require('path');
process.env.PP_ST_SIM = '1';
if (!process.env.NODE_ENV) process.env.NODE_ENV = 'production';
const log = console.log;
console.log = () => {};
const H = require(path.join(__dirname, '..', 'server.js')).skillTestHandlers;
const { GameEngine } = require(path.join(__dirname, '..', 'cards', 'effects', '_engine.js'));

function neu({ hand = [], dm3 = false } = {}) {
  const leer = () => [[], [], []];
  const held = (name) => ({ name, hp: 400, maxHp: 400, atk: 50, baseAtk: 50, statuses: {} });
  const spieler = (username, h) => ({
    username, socketId: null, hand: [...h], heroes: ['Andras, the Human Weapon', 'Alex, Trainer of Heroes', 'Arnold, the Maximum Lotl'].map(held), heroesActedThisTurn: [],
    abilityZones: [dm3 ? [['Destruction Magic', 'Destruction Magic', 'Destruction Magic'], [], []] : [['Fighting'], [], []], [['Summoning Magic'], ['Summoning Magic'], ['Summoning Magic']], [['Fighting'], [], []]],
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
    // ★ Spielgestalter 14.12.2026 („'place' gilt nicht als Action … Bleed würde hier sowieso keinen Sinn ergeben"): Held 0 blutet, ein Flashbang des Gegners ist scharf.
    t.ps.heroes[0].statuses.bleeding = { duration: 3 };
    const fb = t.e._trackCard('Flashbang', 1, 'deleted', -1, -1);
    fb.counters = { flashbangTargetIdx: 0, flashbangArmedTurn: t.gs.turn };
    const zugVorher = t.ps._actionsPlayedThisTurn || 0;
    let aktionsMeldungen = 0;
    const _rh = t.e.runHooks.bind(t.e);
    t.e.runHooks = async (name, ctx) => { if (name === 'onActionUsed') aktionsMeldungen++; return _rh(name, ctx); };
    const gespielt = await H.doPlayCreature(t.room, 0, { cardName: '500 Piranhas in a Monster Suit', handIndex: 0, heroIdx: 0, zoneSlot: 0 });
    await t.e._runPostChainActions();
    t.e.runHooks = _rh;
    out.piranhas = { gespielt, aufBrett: t.e.cardInstances.some(i => i.name === '500 Piranhas in a Monster Suit' && i.zone === 'support'), folge: folge(t), phase: t.gs.currentPhase,
      zweiteOffen: t.e.zweiteAktionOffen(0), missionLadungen: t.ps._missionCharges };
    out.piranhasAusloeser = { hpHeld0: t.ps.heroes[0].hp, zugZaehler: (t.ps._actionsPlayedThisTurn || 0) - zugVorher, flashbangScharf: fb.counters.flashbangArmedTurn === t.gs.turn, aktionsMeldungen };
  }
  // ★ Spielgestalter 14.12.2026 (Fire Bolts): als erste Aktion der Action Phase wird die 200-Rückstoß-Zusatzaktion angeboten — „Ja": Zusatzaktion, die Hauptaktion bleibt;
  // „Nein": die Hauptaktion zahlt. Gerrymander kann die Wahl umleiten.
  for (const ja of [true, false]) {
    const t = neu({ hand: ['Fire Bolts'], dm3: true });
    t.ps.heroes.forEach(h => { h.hp = 600; h.maxHp = 600; });
    const fragen = [];
    const _pg = t.e.promptGeneric.bind(t.e);
    t.e.promptGeneric = async (pi, data) => {
      if (data?.title !== 'Fire Bolts — Enhanced Mode') return _pg(pi, data);
      const g = t.e._findActiveGerrymander;
      t.e._findActiveGerrymander = () => ({ id: 'g', name: 'Gerrymander' });
      const umleitung = !!t.e._tryGerrymanderRedirect(pi, { ...data });
      t.e._findActiveGerrymander = g; delete t.gs.gerryUsed;
      fragen.push({ pi, umleitung });
      return ja ? { confirmed: true } : { cancelled: true };
    };
    const gespielt = await H.doPlaySpell(t.room, 0, { cardName: 'Fire Bolts', handIndex: 0, heroIdx: 0 });
    await t.e._runPostChainActions();
    out[ja ? 'fireBoltsJa' : 'fireBoltsNein'] = { gespielt, fragen, folge: folge(t), hauptaktionFrei: t.e.hauptaktionZuerst(0), gehandelt: t.ps.heroesActedThisTurn, phase: t.gs.currentPhase, hpHeld0: t.ps.heroes[0].hp };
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
