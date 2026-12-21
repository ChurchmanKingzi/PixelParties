'use strict';
// Hilfsprozess zu `potion-launcher-fizzle.test.js` (kein eigener Test). Eigener Prozess, weil der geladene Server Zeitgeber offen hält.
// Spielgestalter 20.12.2026: Feuert der Future Tech Potion Launcher eine Potion, die nicht wirken kann (Magnetic Potion, nachdem Kazena die Hand gesperrt
// hat), verpufft sie SICHTBAR (Aufdeck-Anzeige mit Negier-Bild) und wird gar nicht erst ausgeführt. Echter Handler `doActivateEquipEffect` (server.js).
const path = require('path');
process.env.PP_ST_SIM = '1';
if (!process.env.NODE_ENV) process.env.NODE_ENV = 'production';
const log = console.log;
console.log = () => {};
console.warn = () => {};
const H = require(path.join(__dirname, '..', 'server.js')).skillTestHandlers;
const { GameEngine } = require(path.join(__dirname, '..', 'cards', 'effects', '_engine.js'));

async function lauf(handGesperrt) {
  const leer = () => [[], [], []];
  const held = (n) => ({ name: n, hp: 400, maxHp: 400, atk: 50, baseAtk: 50, statuses: {} });
  const spieler = (u, helden) => ({ username: u, socketId: null, hand: [], heroes: helden.map(held), heroesActedThisTurn: [], abilityZones: [leer(), leer(), leer()],
    supportZones: [leer(), leer(), leer()], surpriseZones: [[], [], []], mainDeck: ['Golden Ankh', 'Alchemy'], discardPile: ['Future Tech Potion Launcher'], deletedPile: [],
    potionDeck: ['Magnetic Potion', 'Acid Vial'], gold: 0 });
  const gs = { turn: 4, activePlayer: 0, currentPhase: 2, log: [], hoptUsed: {}, areaZones: [[], []],
    players: [spieler('A', ['Alex, Trainer of Heroes', 'Visionary Genius Heinz', 'Kazena, the Storming Rebel']), spieler('B', ['Ida, the Adept of Destruction', 'Bomb Berserker Bartas', 'Treasure Huntress Semi'])] };
  const room = { id: 'pl', players: [{ username: 'A', socketId: null }, { username: 'B', socketId: null }], spectators: [], gameState: gs, status: 'playing', type: 'unranked' };
  const io = { to: () => ({ emit() {} }), emit() {} };
  const e = new GameEngine(room, io, () => {});
  const aufgedeckt = [];
  e.io = io; e.sync = () => {}; e._delay = async () => {};
  e._broadcastEvent = (n, d) => { if (n === 'card_reveal') aufgedeckt.push({ karte: d.cardName, verpufft: !!d.fizzled }); };
  e.isPuzzle = true; e._cpuPlayerIdx = -1;
  room.engine = e; e._aktionsfolgeNeu();
  for (const pi of [0, 1]) gs.players[pi].heroes.forEach((h, i) => { e._trackCard(h.name, pi, 'hero', i).zone = 'hero'; });
  gs.players[0].supportZones[1][0] = ['Future Tech Potion Launcher'];
  e._trackCard('Future Tech Potion Launcher', 0, 'support', 1, 0).zone = 'support';
  if (handGesperrt) gs.players[0].handLocked = true;   // wie nach Kazenas Effekt
  const fragen = [];
  e.promptGeneric = async (pi, cfg) => { fragen.push(cfg?.title + '/' + cfg?.type); if (cfg?.type === 'cardGallery') return { cardName: cfg.cards[0].name, source: cfg.cards[0].source }; if (cfg?.type === 'confirm') return { confirmed: true }; return null; };
  const r = await H.doActivateEquipEffect(room, 0, { heroIdx: 1, zoneSlot: 0 });
  const ps = gs.players[0];
  return { r, hand: [...ps.hand], geloescht: [...ps.deletedPile], fragen, aufgedeckt, fizzleLog: gs.log.concat(e.actionLog || []).some(x => x && x.type === 'effect_fizzled' && x.card === 'Magnetic Potion') };
}

(async () => {
  const out = { frei: await lauf(false), gesperrt: await lauf(true) };
  log('ERGEBNIS ' + JSON.stringify(out));
  process.exit(0);
})().catch((err) => { log('FEHLER ' + (err && err.stack)); process.exit(1); });
