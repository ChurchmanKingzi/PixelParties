'use strict';
// Deckbau-Regeln am echten Server (Wegwerf-Datenbank, eigener Port, echte Sockets, Wartezeiten × 0,02): gespeicherte Decks beim Start einer Partie, Seitendeck-Tausch.
// Aufgerufen von deckregeln.test.js; NUR=<regex> spielt einzelne Szenen.
const path = require('path'), fs = require('fs'), os = require('os'), Module = require('module');
const R = path.join(__dirname, '..') + path.sep;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-deck-'));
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
  ? m._compile(fs.readFileSync(f, 'utf8') + '\n;global.__PP={rooms,activeGames,sessions,db,io,skillTestHost,loadSampleDecks};', f) : org(m, f));
const until = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { let v; try { v = f(); } catch { v = null; } if (v) return v; await sleep(10); } return null; };

let P, n = 0;
async function user() {
  const id = 'u-' + (++n), name = 'Spieler' + n, token = 'tok-' + n;
  await P.db.run('INSERT INTO users (id, username, password_hash, color, email, email_verified) VALUES (?,?,?,?,?,1)', [id, name, 'x', '#00f0ff', name + '@t.x']);
  P.sessions.set(token, { userId: id, username: name });
  const u = { id, name, ev: [], st: null };
  // schmaler Socket.IO-Client (Engine.IO 4 über WebSocket)
  u.connect = async () => {
    const ws = new WebSocket(`ws://127.0.0.1:${PORT}/socket.io/?EIO=4&transport=websocket`); u.ws = ws; u.st = null;
    ws.onmessage = ({ data }) => {
      const s = String(data);
      if (s[0] === '0') ws.send('40'); else if (s === '2') ws.send('3'); else if (s.startsWith('40')) u.emit('auth', token);
      else if (s.startsWith('42')) { const [ev, d] = JSON.parse(s.slice(2)); u.ev.push([ev, d]); if (ev === 'game_state' || ev === 'spectator_game_state') u.st = d; if (ev === 'room_joined') u.rj = d; }
    };
    const von = u.ev.length; await until(() => u.ev.slice(von).some(e => e[0] === 'auth_ok')); return u;
  };
  u.off = async () => { u.ws.close(); await sleep(80); };
  u.emit = (ev, d) => u.ws.send('42' + JSON.stringify(d === undefined ? [ev] : [ev, d]));
  u.has = (ev, von = 0) => u.ev.slice(von).some(e => e[0] === ev);
  return u.connect();
}
async function los(g) { await until(() => g.gs()?.mulliganPending); for (const u of [g.a, g.b]) u.emit('mulligan_decision', { roomId: g.id, accept: false }); return until(() => !g.gs().mulliganPending && g.gs().currentPhase >= 2); }

const DB = Object.fromEntries(require(R + 'data/cards.json').map(c => [c.name, c]));
const SLIME = 'Infinitely Reproducing Slime', TEAM = ['Gon, the Frostbringer', 'Zamorin, the Spice Rajah', 'Lord Mithuru, the Rotten Mastermind'];
const helden = (...n) => n.map(hero => ({ hero, ability1: DB[hero]?.startingAbility1 || null, ability2: DB[hero]?.startingAbility2 || null }));
const voll = (team, main = [], side = []) => ({ mainDeck: [...main, ...Array(Math.max(0, 60 - main.length)).fill(SLIME)], heroes: helden(...team), potionDeck: [], sideDeck: side, skins: {} });
const speichern = (u, id, d) => P.db.run('INSERT OR REPLACE INTO decks (id,user_id,name,mode,main_deck,heroes,potion_deck,side_deck) VALUES (?,?,?,?,?,?,?,?)',
  [id, u.id, id, d.mode || 'standard', JSON.stringify(d.mainDeck), JSON.stringify(d.heroes), '[]', JSON.stringify(d.sideDeck)]);
const meldung = (u, ev, von = 0) => (u.ev.slice(von).find(e => e[0] === ev) || [])[1];

/** Zwei Spieler mit gespeicherten Decks; startet die Partie? [gestartet, Meldung] */
async function start(type, dA, dB, danach) {
  const a = await user(), b = await user(); await speichern(a, 'A' + a.id, dA); await speichern(b, 'B' + b.id, dB);
  a.emit('create_room', { type, format: 3, deckId: 'A' + a.id }); await until(() => a.rj); const id = a.rj.id, room = P.rooms.get(id);
  b.emit('join_room', { roomId: id, deckId: 'B' + b.id }); await until(() => room.players.length === 2);
  const g = { a, b, id, room, gs: () => room.gameState };
  a.emit('start_game', { roomId: id }); await until(() => room.gameState || b.has('join_error'));
  const r = [!!room.gameState, (meldung(b, 'join_error') || '').replace(/Spieler\d+/, 'X')];
  return danach ? danach(g, r) : r;
}
/** Bo3-Partie, b gibt Spiel 1 auf; `tausche` schickt Tausche und liefert nach jedem die offenen Gründe (oder die Ablehnung). */
async function seite(dA, lauf) {
  return start('unranked', dA, voll(TEAM, [], ['Heal']), async (g) => {
    await los(g); g.b.emit('surrender_game', { roomId: g.id }); await until(() => g.a.has('side_deck_phase'));
    const warte = async (ev, d) => { const v = g.a.ev.length; g.a.emit(ev, { roomId: g.id, ...d }); await until(() => g.a.has('side_deck_update', v) || g.a.has('side_deck_rejected', v) || g.room._sideDeckDone?.[0], 1500);
      return meldung(g.a, 'side_deck_rejected', v)?.reason || meldung(g.a, 'side_deck_update', v)?.problems || (g.room._sideDeckDone?.[0] ? 'fertig' : 'still'); };
    const deck = () => g.room._currentDecks[0];
    return lauf({ g, deck, held: (i, s = 0) => warte('side_deck_swap', { from: 'hero', fromIdx: i, to: 'side', toIdx: s }), main: (i, s = 0) => warte('side_deck_swap', { from: 'main', fromIdx: i, to: 'side', toIdx: s }),
      raus: (i) => warte('side_deck_move', { from: 'main', fromIdx: i, to: 'side' }), fertig: () => warte('side_deck_done', {}), zurueck: () => warte('side_deck_reset', {}) });
  });
}

const sz = {
  // Ranked und Unranked: ein unerlaubtes Deck (Gastgeber oder Gast) startet keine Partie, beide erfahren den Grund; berichtigt geht es im selben Raum los
  start: async () => {
    const gut = voll(TEAM), asc = voll(['Beato, the Eternal Butterfly', 'Beato, the Eternal Butterfly', 'Quetzahuitl, Receiver of Sacrifices']);
    const r = [await start('ranked', asc, gut), await start('unranked', gut, voll([TEAM[0], TEAM[0], TEAM[0]])), await start('ranked', gut, voll(TEAM, Array(5).fill('Fireball'))), await start('ranked', gut, { ...voll(TEAM, Array(5).fill('Fireball')), mode: 'drafted' }), await start('unranked', gut, voll(TEAM, ['Pollution Token']))];
    r.push(await start('unranked', gut, voll([TEAM[0], TEAM[1]]), async (g, v) => { await speichern(g.b, 'B' + g.b.id, gut); g.a.emit('start_game', { roomId: g.id }); await until(() => g.gs()?.mulliganPending); return [v[0], !!g.gs()]; }));
    return r;
  },
  // Gespeicherte Starting Abilities zählen nicht, die der Karte gelten
  abilities: async () => {
    const d = voll(TEAM); d.heroes[0].ability1 = 'Wealth'; d.heroes[0].ability2 = 'Wealth';
    return start('unranked', d, voll(TEAM), async (g) => [g.gs().players[0].heroes[0].ability1 === DB[TEAM[0]].startingAbility1, g.gs().players[0].heroes[0].ability2 === DB[TEAM[0]].startingAbility2]);
  },
  // CPU-Duell: das eigene Deck wird genauso geprüft; ein gedraftetes darf mehr als 4 Kopien haben
  cpu: async () => {
    const r = [], s = P.loadSampleDecks().find(x => !x.isStructure);
    for (const d of [voll([TEAM[0], TEAM[0], TEAM[1]]), { ...voll(TEAM, Array(5).fill('Fireball')), mode: 'drafted' }]) {
      const a = await user(); await speichern(a, 'C' + a.id, d); a.emit('start_cpu_battle', { playerDeckId: 'C' + a.id, cpuDeckId: s.id }); await until(() => a.st || a.has('cpu_battle_error')); r.push(a.st ? true : meldung(a, 'cpu_battle_error'));
    }
    return r;
  },
  // Derselbe Hero zweimal: erlaubt als Zwischenschritt, nicht beim Bestätigen; mit dem zweiten Tausch stimmt es wieder
  held: async () => seite(voll(TEAM, [], [TEAM[1], 'Ida, the Adept of Destruction']), async (t) => [await t.held(0), await t.fertig(), t.g.room._sideDeckDone[0], t.deck().heroes.map(h => h.hero), await t.held(1, 1), await t.fertig()]),
  zhigao: async () => seite(voll(TEAM, [], ['Zhigao, the Heavenly Emperor']), async (t) => [await t.held(0), await t.fertig()]),
  // Sacred Blade raus bei 5 Kopien: erst wenn auch die fünfte Fireball draußen ist
  klinge: async () => seite(voll(TEAM, [...Array(4).fill('The Sacred Blade'), ...Array(5).fill('Fireball')], ['Heal', 'Heal']), async (t) => [await t.main(0), await t.fertig(), await t.main(4, 1), await t.fertig()]),
  groesse: async () => seite(voll(TEAM, [], ['Heal']), async (t) => [await t.raus(0), await t.fertig(), await t.zurueck(), await t.fertig()]),
  // Heroes fürs Main Deck (Tri Ad, Quetzahuitl) gehen hinein und hinaus
  mainhero: async () => seite(voll(TEAM, ['Quetzahuitl, Receiver of Sacrifices'], ['Tri Ad, the Puppet Mistress']), async (t) => [await t.main(0), t.deck().mainDeck[0], await t.main(0), t.deck().mainDeck[0], await t.main(1), await t.fertig()]),
  // Mitten im Satz wechselt niemand das Deck
  deckwechsel: async () => seite(voll(TEAM, [], ['Heal']), async (t) => { t.g.a.emit('change_deck', { roomId: t.g.id, deckId: 'nix' }); await sleep(80); return [!!t.deck(), t.g.room.players[0].deckId !== 'nix']; }),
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
