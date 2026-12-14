'use strict';
// Hilfsprozess zu `zusatzaktion-angebot.test.js` (kein eigener Test): spielt Handkarten über die echten Handler aus server.js (`skillTestHandlers`,
// Simulationsmodus ohne Serverstart) und gibt den Stand als eine Zeile `ERGEBNIS {…}` aus. Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
// ★ Spielgestalter 14.12.2026 („das Angebot muss bleiben, solange die Kosten bezahlbar und die Bedingungen erfüllt sind"): als erste Aktion der Action
// Phase bieten Karten mit „you may <Kosten> to … as an additional Action" die Zusatzaktion weiter an — „Ja" zahlt, die Hauptaktion bleibt frei;
// „Nein" = die Hauptaktion zahlt, keine Kosten. Bezahlt eine Gewährung das Spiel oder sperrt Duigno Zusatzaktionen: kein Angebot.
// Je Familie ein Vertreter: Archer of Teocuilatl (Special/Normal), Brain Spider (Surprise), Archer (Pfeil-Abwurf, sonst inhärent),
// Board of Kings (Zauber, Opfer), Priest of Luna (Ablage zurückmischen); Goldify (Bedingung (c) ohne Kostenwahl) bekommt kein Angebot.
const path = require('path');
process.env.PP_ST_SIM = '1';
if (!process.env.NODE_ENV) process.env.NODE_ENV = 'production';
const log = console.log;
console.log = () => {};
const H = require(path.join(__dirname, '..', 'server.js')).skillTestHandlers;
const { GameEngine } = require(path.join(__dirname, '..', 'cards', 'effects', '_engine.js'));

const SM = ['Summoning Magic'];
function neu({ hand = [], ab0 = [SM, [], []] } = {}) {
  const leer = () => [[], [], []];
  const held = (name) => ({ name, hp: 400, maxHp: 400, atk: 50, baseAtk: 50, statuses: {} });
  const helden = ['Andras, the Human Weapon', 'Alex, Trainer of Heroes', 'Arnold, the Maximum Lotl'];
  const spieler = (username, h, ab) => ({
    username, socketId: null, hand: [...h], heroes: helden.map(held), heroesActedThisTurn: [],
    abilityZones: ab, supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Quick Attack', 'Quick Attack'],
    discardPile: [], deletedPile: [], potionDeck: [], gold: 10,
  });
  const gs = { turn: 3, activePlayer: 0, currentPhase: 3, log: [], hoptUsed: {}, areaZones: [],
    players: [spieler('A', hand, [ab0, [SM, [], []], [SM, [], []]]), spieler('B', [], [[SM, [], []], [SM, [], []], [SM, [], []]])] };
  const room = { id: 'za', players: [{ username: 'A', socketId: null }, { username: 'B', socketId: null }], spectators: [], gameState: gs, status: 'playing', type: 'unranked' };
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
// Kreatur aufs Brett legen (in einem früheren Zug beschworen = opferbar).
function kreatur(t, name, owner, heroIdx, slot) {
  t.gs.players[owner].supportZones[heroIdx][slot] = [name];
  const inst = t.e._trackCard(name, owner, 'support', heroIdx, slot);
  inst.turnPlayed = 1;
  return inst;
}
// Gewährung, die genau diese Karte bezahlt (Muster Nimble Monkee/Deepsea Primordium in `zusatzaktion-tore.spielweg.js`).
function gewaehrung(t, karte, kategorie) {
  t.e.registerAdditionalActionType('za_frei', { allowedCategories: [kategorie], heroRestricted: false, filter: (cd) => cd?.name === karte });
  const g = t.e._trackCard('Deepsea Primordium', 0, 'support', 2, 2); t.ps.supportZones[2][2] = ['Deepsea Primordium'];
  t.e.grantAdditionalAction(g, 'za_frei');
  return () => g.counters?.aaGrants?.za_frei;
}

// Spielt `karte` mit Antwort `ja` (true/false) auf das Angebot; `fall`: 'frei' (erste Aktion), 'duigno', 'gewaehrung'.
async function lauf({ karte, art, hand, ab0, vorher, kosten, heroIdx = 0, zoneSlot = 0, fall = 'frei', ja = true }) {
  const t = neu({ hand: hand || [karte], ab0 });
  const extra = (await vorher(t)) || {};
  let ladung = null;
  if (fall === 'duigno') t.ps._additionalActionsLockedTurn = t.gs.turn;
  if (fall === 'gewaehrung') ladung = gewaehrung(t, karte, art === 'spell' ? 'spell' : 'creature');
  const angebote = [];
  const _pg = t.e.promptGeneric.bind(t.e);
  t.e.promptGeneric = async (pi, data) => {
    if (data?.zusatzaktionKosten) {
      angebote.push({ title: data.title, art: data.zusatzaktionKosten.art, key: data.decisionKey });
      return ja ? { confirmed: true } : null;   // Mensch: „Abbrechen"/zweiter Knopf löst zu null auf
    }
    if (data?.type === 'forceDiscardCancellable') {
      const i = data.eligibleIndices[0];
      return { cardName: t.gs.players[pi].hand[i], handIndex: i };
    }
    if (data?.type === 'pickSurprise') return { selectedSurprises: data.surprises.slice(0, data.selectCount) };
    if (data?.type === 'cardGallery' && data.title === karte) return { cardName: data.cards[0].name };
    return _pg(pi, data);
  };
  const handIndex = t.ps.hand.indexOf(karte);
  const gespielt = art === 'spell'
    ? await H.doPlaySpell(t.room, 0, { cardName: karte, handIndex, heroIdx })
    : await H.doPlayCreature(t.room, 0, { cardName: karte, handIndex, heroIdx, zoneSlot });
  await t.e._runPostChainActions();
  return {
    gespielt: !!gespielt, angebote, folge: folge(t), hauptaktionFrei: t.e.hauptaktionZuerst(0), phase: t.gs.currentPhase,
    kostenBezahlt: kosten(t), ...(ladung ? { ladung: ladung() } : {}),
    ...Object.fromEntries(Object.entries(extra).map(([k, f]) => [k, f()])),
  };
}

const FAELLE = {
  // Special/Normal-Wahl (`_teocuilatl-shared.frageSpecial`): Opfer einer früher beschworenen Kreatur.
  archerOfTeocuilatl: {
    karte: 'Archer of Teocuilatl', art: 'creature', heroIdx: 1,
    vorher: (t) => { kreatur(t, 'Nimble Monkee', 0, 0, 0); },
    kosten: (t) => !t.e.cardInstances.some(i => i.name === 'Nimble Monkee' && i.owner === 0 && i.zone === 'support'),
  },
  // Surprise-Kosten (`_spider-shared.makeSurpriseCostSummon`).
  brainSpider: {
    karte: 'Brain Spider', art: 'creature',
    vorher: (t) => { t.ps.surpriseZones[1] = ['Cactus Creature']; t.e._trackCard('Cactus Creature', 0, 'surprise', 1, 0).faceDown = true; },
    kosten: (t) => t.ps.surpriseZones[1].length === 0,
  },
  // Inhärent, wann immer bezahlbar (`archer.js`): Pfeil abwerfen, keine Kreaturen.
  archer: {
    karte: 'Archer', art: 'creature', hand: ['Archer', 'Flame Arrow'],
    vorher: () => {},
    kosten: (t) => !t.ps.hand.includes('Flame Arrow'),
  },
  // Priester (`_priest-shared`): 5 Creatures verschiedener Namen aus der Ablage zurückmischen (Muster Archer).
  priestOfLuna: {
    karte: 'Priest of Luna', art: 'creature',
    vorher: (t) => { t.ps.discardPile = ['Nimble Monkee', 'Cute Dog', 'Cavalry', 'Archer', 'Brain Spider']; },
    kosten: (t) => t.ps.discardPile.length === 0,
  },
  // Zauber (`board-of-kings.js`): Opfer einer „of Kings"-Kreatur.
  boardOfKings: {
    karte: 'Board of Kings', art: 'spell', ab0: [['Magic Arts', 'Magic Arts', 'Magic Arts'], [], []],
    vorher: (t) => { kreatur(t, 'Pawn of Kings [W]', 0, 1, 0); },
    kosten: (t) => !t.e.cardInstances.some(i => i.name === 'Pawn of Kings [W]' && i.zone === 'support'),
  },
};

(async () => {
  const out = {};
  for (const [name, fall] of Object.entries(FAELLE)) {
    out[name] = {
      ja: await lauf({ ...fall, ja: true }),
      nein: await lauf({ ...fall, ja: false }),
      duigno: await lauf({ ...fall, fall: 'duigno' }),
      gewaehrung: await lauf({ ...fall, fall: 'gewaehrung' }),
    };
  }
  // Goldify: Bedingung (Pollution Token) ohne Kostenwahl — kein Angebot, die Hauptaktion zahlt.
  out.goldify = await lauf({
    karte: 'Goldify', art: 'spell', ab0: [['Decay Magic'], [], []],
    vorher: (t) => { kreatur(t, 'Nimble Monkee', 1, 0, 0); },
    kosten: (t) => t.ps.supportZones.flat(2).filter(n => n === 'Pollution Token').length,
  });
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})().catch((err) => { log('FEHLER ' + (err && err.stack)); process.exit(1); });
