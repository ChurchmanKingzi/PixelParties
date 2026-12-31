'use strict';
// Hilfsprozess zu `runde2-funde.test.js` (kein eigener Test): Funde der zweiten Fehlersuche vom 31.12.2026. Eine Zeile `ERGEBNIS {…}`.
// Der Mulligan läuft über den echten Socket-Handler: dafür geben Verbindungs-Haken und Raumliste von server.js hier nach außen.
const Module = require('module'), uebersetze = Module.prototype._compile;
Module.prototype._compile = function (quelle, datei) { return uebersetze.call(this, /[\\/]server\.js$/.test(datei) && !/node_modules/.test(datei) ? quelle + '\n;module.exports.__int = { rooms, sessions };' : quelle, datei); };
const { Server } = require('socket.io'); let verbinde = null; const an = Server.prototype.on;
Server.prototype.on = function (ev, fn) { if (ev === 'connection') { verbinde = fn; return this; } return an.call(this, ev, fn); };
const { game, out, errs } = require('./partie.spielweg.js'); const { rooms, sessions } = require('../server.js').__int;
const x3 = (s) => [s, s, s];
const MA = x3('Magic Arts'), DM = x3('Destruction Magic'), SU = x3('Summoning Magic'), SM = x3('Support Magic'), DC = x3('Decay Magic');

let nr = 0;
/** Angemeldeter Spieler am echten Verbindungs-Handler; `senden(ereignis, daten)`. */
async function spieler(g, i) {
  const h = {}, t = 'tok' + (++nr), u = g.room.players[i], leer = () => {};
  const s = { id: u.socketId, data: {}, handshake: { address: '1.1.1.' + nr, headers: {} }, rooms: new Set(), on(e, f) { (h[e] = h[e] || []).push(f); return s; }, emit: () => true, to: () => ({ emit: leer }), conn: { on: leer, remoteAddress: 'x' } };
  for (const k of ['onAny', 'use', 'join', 'leave', 'disconnect', 'once', 'off', 'removeListener']) s[k] = leer;
  verbinde(s); sessions.set(t, { userId: u.userId, username: u.username }); g.gs.players[i].userId = u.userId;
  const senden = async (e, d) => { for (const f of h[e] || []) await f(d); }; await senden('auth', t); return senden;
}

const SZENEN = {
  // Der Gegner behält seine Hand, während A noch tauscht: die Partie beginnt erst mit As fertiger neuer Hand
  mulligan: async () => {
    const r = [];
    for (const beide of [false, true]) {
      const g = await game({ rawDeck: Array(12).fill('Cavalry'), hand: Array(5).fill('Bird') }, { rawDeck: Array(12).fill('Cute Dog'), hand: Array(5).fill('Heal') }, { start: false });
      for (const i of [...g.e.cardInstances]) if (i.zone === 'hand') g.e._untrackCard(i.id);
      rooms.set(g.room.id, g.room); g.room.status = 'playing'; Object.assign(g.gs, { turn: 1, currentPhase: 0, activePlayer: 0, mulliganPending: true, mulliganDecisions: [null, null] });
      const A = await spieler(g, 0), B = await spieler(g, 1); let beimStart = null; const start = g.e.startGame.bind(g.e);
      g.e.startGame = () => { beimStart = g.ps.map(p => p.hand.length); return start(); };
      await A('mulligan_decision', { roomId: g.room.id, accept: true }); await A('mulligan_decision', { roomId: g.room.id, accept: false }); await B('mulligan_decision', { roomId: g.room.id, accept: beide });
      const sofort = beimStart; for (const bis = Date.now() + 8000; Date.now() < bis && !beimStart;) await new Promise(f => setImmediate(f)); await g.settle();
      r.push([sofort, beimStart, g.ps.map((p, i) => p.hand.length === g.e.cardInstances.filter(c => c.zone === 'hand' && c.owner === i).length)]); rooms.delete(g.room.id);
    }
    return r;
  },
  // Null Zone, Crown, Sparky Slime: die Immunität nach der Negierung endet zu Beginn des nächsten eigenen Zuges
  immun: async () => {
    const r = {}, lauf = async (g, inst) => { const v = []; for (let k = 0; k < 6; k++) { await g.end(); v.push(inst()?.counters.cc_immune ? 1 : 0); } return v; };
    let g = await game({ hand: ['Null Zone'], heroes: [{ abil: [MA, DC, SM] }, {}, {}] }, { heroes: [{ sup: ['Bird'] }, {}, {}] }, { phase: 3 }); await g.play(0, 'Null Zone', { hero: 0 }); r.nullZone = await lauf(g, () => g.inst(1, 0, 0));
    g = await game({ hand: ['Beer', 'Heal', 'Bird'], heroes: [{ sup: ['Crown of The Emperor'] }, {}, {}] }, { heroes: [{ sup: ['Haressassin'] }, {}, {}] }, { phase: 2 }); while (g.ps[0].hand.length < 4) g.give(0, 'Beer'); await g.settle();
    g.on(/Crown/, 'equip-1-0-0', { kind: 'target' }); await g.equip(0, 0, 0); r.crown = await lauf(g, () => g.inst(1, 0, 0)); return r;
  },
  // Karten aus dem Gegnerdeck und gezogene Potions: der andere Spieler erfährt den Namen nirgends
  geheim: async () => {
    const r = {}, D = ['Tuscan Artist', 'Dream Dust', 'Shanty Harpyformer', 'Lone Survivor', 'Memory Wipe', 'Goldify', 'Thicket', 'Paraseed'], P = 'Elixir of Cold';
    const verraten = (g, namen) => g.events[1].filter(e => namen.some(n => JSON.stringify(e).includes(`"${n}"`))).map(e => e[0]), server = (g, namen) => g.e.actionLog.some(e => namen.includes(e.card));
    for (const lv of [1, 3]) { const g = await game({ heroes: [{ abil: [Array(lv).fill('Infiltration')] }, {}, {}] }, { rawDeck: D }, { phase: 2 }); await g.freeAbility(0, 0, 0); r['Infiltration ' + lv] = [g.ps[0].hand.some(n => D.includes(n)), verraten(g, D), server(g, D)]; }
    for (const n of ['Cell Escape', 'Finders Keepers']) { const g = await game({ hand: [n], heroes: [{ abil: [MA, x3('Charme'), DM] }, {}, {}] }, { rawDeck: D }, { phase: 3 }); await g.play(0, n, { hero: 0 }); r[n] = [g.ps[0].hand.some(x => D.includes(x)), verraten(g, D)]; }
    const g = await game({ hand: ['Alchemic Journal'], potions: [P, P], gold: 60 }, {}, { phase: 2 }); g.on(/Journal/, { optionId: 'draw' }, { kind: 'optionPicker' }); await g.play(0, 'Alchemic Journal'); r.potion = [g.ps[0].hand.includes(P), verraten(g, [P])]; return r;
  },
  // Scales of Justice auf dem Brett verfälscht „was not sent there this turn" nicht: Teal Fishing Rod bleibt spielbar
  rod: async () => {
    const r = [], R = 'Teal Fishing Rod';
    for (const sup of [[], ['Scales of Justice']]) { const g = await game({ gold: 300, hand: [R, 'Beer', 'Beer'], discard: [R, 'Bird'], heroes: [{ abil: [DM, SU, SM], sup }, {}, {}] }, { hand: ['Heal', 'Bird', 'Bird', 'Heal'] }, { phase: 2 }); r.push([await g.play(0, R, { hero: 0 }), g.sup(0).flat().includes('Bird')]); }
    return r;
  },
  // Hulijing als Fun-Fun Circus Clown zählt sich nicht als „other" Creature
  clown: async () => {
    const r = [], C = 'Fun-Fun Circus Clown';
    for (const andere of [[], ['Fun-Fun Circus Strongman']]) { const g = await game({ hand: [C], heroes: [{ name: 'Hulijing, the Foxdemon', abil: [MA] }, { sup: andere }, {}] }, {}, { phase: 2 }); g.on(/Hulijing/, { cardName: C, source: 'hand' }, { kind: 'cardGallery' }); await g.heroFx(0, 0); r.push(!!g.e.getActivatableCreatures(0).find(c => c.cardName === C)?.canActivate); }
    return r;
  },
};
(async () => {
  const E = {}, nur = process.env.NUR && new RegExp(process.env.NUR);
  for (const [k, f] of Object.entries(SZENEN)) { if (nur && !nur.test(k)) continue; try { E[k] = await f(); } catch (e) { E[k] = { fehler: String(e.stack).slice(0, 500) }; } }
  out('ERGEBNIS ' + JSON.stringify(E)); if (errs.filter(e => !/unlockable skin/.test(e)).length) out('FEHLER ' + JSON.stringify(errs.slice(0, 5).map(e => e.slice(0, 300)))); process.exit(0);
})();
