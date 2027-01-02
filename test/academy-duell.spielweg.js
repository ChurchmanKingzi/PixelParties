'use strict';
// Duelle der Pixel Academy am echten Server (Wegwerf-Datenbank, eigener Port, echte Sockets, Wartezeiten × 0,02): welches Deck startet, Aufgeben, verlorener Raum.
// Aufgerufen von academy-duell.test.js; NUR=<regex> spielt einzelne Szenen.
const path = require('path'), fs = require('fs'), os = require('os'), Module = require('module');
const R = path.join(__dirname, '..') + path.sep;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-acad-'));
const PORT = 23000 + process.pid % 20000;
Object.assign(process.env, { PP_DB_PATH: path.join(dir, 'x.db'), PORT: String(PORT), HOST: '127.0.0.1', NODE_ENV: 'production', PP_DEMO_RECORD: '0', PP_NO_PRELOAD: '1', PP_NO_WATCH: '1', PP_ST_BOT_DELAY_MS: '40', PP_ST_WATCH_MS: '30' });
process.on('exit', () => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* egal */ } });
const F = 0.02, RT = global.setTimeout, sleep = ms => new Promise(r => RT(r, ms));
global.setTimeout = (f, ms, ...a) => RT(f, (ms || 0) * F, ...a);
const out = console.log.bind(console), errs = [];
console.log = console.warn = () => {}; console.error = (...a) => errs.push(a.map(x => (x && x.stack) || String(x)).join(' '));
process.on('unhandledRejection', e => errs.push('UNHANDLED ' + (e && e.stack)));
const org = Module._extensions['.js'];
Module._extensions['.js'] = (m, f) => (f === R + 'server.js'
  ? m._compile(fs.readFileSync(f, 'utf8') + '\n;global.__PP={rooms,activeGames,sessions,db,io,loadCampaignDeck,cleanupRoom};', f) : org(m, f));
const until = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { let v; try { v = f(); } catch { v = null; } if (v) return v; await sleep(10); } return null; };

let P, n = 0;
async function user() {
  const id = 'u-' + (++n), token = 'tok-' + n;
  await P.db.run('INSERT INTO users (id, username, password_hash, color, email, email_verified) VALUES (?,?,?,?,?,1)', [id, 'Spieler' + n, 'x', '#00f0ff', id + '@t.x']);
  P.sessions.set(token, { userId: id, username: 'Spieler' + n });
  const u = { id, ev: [], st: null };
  // schmaler Socket.IO-Client (Engine.IO 4 über WebSocket)
  u.connect = async () => {
    const ws = new WebSocket(`ws://127.0.0.1:${PORT}/socket.io/?EIO=4&transport=websocket`); u.ws = ws; u.st = null;
    ws.onmessage = ({ data }) => {
      const s = String(data);
      if (s[0] === '0') ws.send('40'); else if (s === '2') ws.send('3'); else if (s.startsWith('40')) u.emit('auth', token);
      else if (s.startsWith('42')) { const [ev, d] = JSON.parse(s.slice(2)); u.ev.push([ev, d]); if (ev === 'game_state') u.st = d; }
    };
    const von = u.ev.length; await until(() => u.ev.slice(von).some(e => e[0] === 'auth_ok')); return u;
  };
  u.off = async () => { u.ws.close(); await sleep(80); };
  u.emit = (ev, d) => u.ws.send('42' + JSON.stringify(d === undefined ? [ev] : [ev, d]));
  u.get = (ev, von = 0) => u.ev.slice(von).filter(e => e[0] === ev).map(e => e[1]);
  return u.connect();
}
const zahl = (l) => { const o = {}; for (const x of l || []) o[x] = (o[x] || 0) + 1; return o; };
/** Figurendeck in der Form, in der die Academy es schickt (game-bridge.js deckForServer), wie nach dem Kauf im Campus Store. */
const deck = (figur, mehr = {}) => { const d = P.loadCampaignDeck('academy_' + figur); return { name: d.name, heroes: d.heroes.map(h => h.hero).filter(Boolean), main: zahl(d.mainDeck), potions: zahl(d.potionDeck), ...mehr }; };
/** Duell starten; liefert die Ablehnung oder null. */
async function start(u, x = {}) {
  const von = u.ev.length, alt = u.raum; u.st = null;   // ein nachzüglicher Zustand des vorigen Duells ist keine Antwort
  u.emit('start_campaign_duel', { duelId: 'd1', opponent: 'nathan', opponentName: 'Nathan', academy: true, deck: deck('rowan'), playerName: 'Rowan Vance', playerFirst: 'Rowan', playerLast: 'Vance', ...x });
  await until(() => (u.st && u.st.roomId !== alt) || u.get('cpu_battle_error', von).length); if (u.st && u.st.roomId !== alt) u.raum = u.st.roomId; else u.st = null;
  return u.get('cpu_battle_error', von)[0] || null;
}
const geh = async (u) => { const id = u.st?.roomId; for (let i = 0; i < 2 && P.rooms.has(id); i++) { u.emit('leave_game', { roomId: id }); await sleep(60); } };
/** Rowans Deck mit `k` Kopien von `rein` statt so vieler Leadership. */
const statt = (rein, k, mehr) => { const d = deck('rowan', mehr); return { ...d, main: { ...d.main, Leadership: d.main.Leadership - k, [rein]: k } }; };

const sz = {
  // Jedes kaufbare Figurendeck startet, auch mit Heroes im Main Deck (Felix, Wren, Branden) und voller Potion-Zahl (Rafa)
  decks: async () => { const u = await user(), r = {}; for (const f of ['felix', 'wren', 'branden', 'rafa']) { r[f] = [await start(u, { deck: deck(f) }), u.st?.roomId ? P.rooms.get(u.st.roomId)._currentDecks[0].mainDeck.length : 0]; await geh(u); } return r; },
  // Dieselben Regeln wie im Deck-Builder, mit Grund; gedraftete Decks begrenzt ihr Pool; auch das Gegnerdeck beim Decktausch
  regeln: async () => {
    const u = await user(), r = {}, d = deck('rowan');
    const proben = { fuenf: { deck: statt('Fireball', 5) }, gedraftet: { deck: statt('Fireball', 5, { drafted: true }) }, zuviel: { deck: { ...d, main: { ...d.main, Fighting: 1 } } }, token: { deck: statt('Pollution Token', 1) },
      held: { deck: { ...d, heroes: [d.heroes[0], d.heroes[0], d.heroes[2]] } }, tausch: { deck: deck('felix'), opponentDeck: { ...d, heroes: d.heroes.slice(0, 2) } }, tauschOk: { deck: d, opponentDeck: deck('wren') } };
    for (const [k, x] of Object.entries(proben)) { r[k] = await start(u, x); await geh(u); }
    return r;
  },
  // Aufgeben: Ergebnis wie ein reguläres Ende, keine Statistik [campaign_duel_result, Ergebnis, npc_stats]
  aufgeben: async () => {
    const u = await user(), r = [];
    for (const goal of [null, { winBy: 5 }, { survive: 3 }]) {
      await start(u, { goal, drinkFx: { first: true } }); const id = u.st.roomId; u.emit('mulligan_decision', { roomId: id, accept: false }); await until(() => u.st.currentPhase >= 2 && !u.st.mulliganPending);
      const von = u.ev.length; u.emit('leave_game', { roomId: id }); await until(() => u.st.result); await sleep(60);
      const e = u.get('campaign_duel_result', von); r.push([e.length, e[0] && [e[0].duelId, e[0].won, e[0].reason, e[0].turns, e[0].goalMet], u.st.result.isCampaign === true, u.st.result.winnerIdx]);
      u.emit('leave_game', { roomId: id }); await until(() => !P.rooms.has(id)); r.at(-1).push(P.rooms.has(id));
    }
    return [r, (await P.db.all('SELECT * FROM npc_stats')).length];
  },
  // Kurz getrennt: der Zustand kommt noch einmal. Raum weg (Frist, Neustart) oder nie entstanden: klare Antwort
  raumWeg: async () => {
    const u = await user(), frage = async (roomId) => { const von = u.ev.length; u.st = null; u.emit('academy_room_check', { roomId }); await until(() => u.get('academy_room_state', von).length); return [u.get('academy_room_state', von)[0].alive, !!u.st]; };
    /** Erst fragen, wenn vom Spielstart nichts mehr nachkommt (sonst zählt dessen Zustand als Antwort). */
    const ruhe = async () => { for (let n = -1; n !== u.ev.length;) { n = u.ev.length; await sleep(400); } };
    await start(u); await ruhe(); const id = u.st.roomId, r = [await frage(id), await frage('anderer'), await frage(null)];
    await u.off(); await u.connect(); r.push(await frage(id));
    await u.off(); P.cleanupRoom(id); await u.connect(); r.push(await frage(id), await frage(null)); return r;
  },
  // Skill-Test-Runde in der Vorbereitung: nach einer Trennung ist der Raum abgebaut, auch das erfährt die Academy
  skilltest: async () => {
    const u = await user(); u.emit('start_campaign_skilltest', { stId: 'x', seats: [{ id: 'dorrit', name: 'Dorrit' }], playerName: 'Rowan' }); const id = (await until(() => u.get('room_joined')[0])).id;
    const frage = async () => { const von = u.ev.length; u.emit('academy_room_check', { roomId: id }); await until(() => u.get('academy_room_state', von).length); return u.get('academy_room_state', von)[0].alive; };
    await sleep(100); const da = await frage(); await u.off(); await u.connect(); return [da, await frage()];
  },
};

(async () => {
  require(R + 'server.js'); P = global.__PP; const erg = {};
  await until(() => P.io.engine, 30000); P.io.engine.opts.pingTimeout = 1e8;
  for (let i = 0; i < 300; i++) { try { if (await fetch(`http://127.0.0.1:${PORT}/api/version`)) break; } catch { await sleep(100); } }
  const nur = process.env.NUR && new RegExp(process.env.NUR);
  for (const k of Object.keys(sz)) {
    if (nur && !nur.test(k)) continue; errs.length = 0;
    try { erg[k] = await sz[k](); if (errs.length) erg[k] = { fehler: errs.slice(0, 3).join(' | ').slice(0, 900), erg: erg[k] }; } catch (e) { erg[k] = { fehler: String(e && e.stack).slice(0, 900) }; }
  }
  out('ERGEBNIS ' + JSON.stringify(erg)); process.exit(0);
})();
