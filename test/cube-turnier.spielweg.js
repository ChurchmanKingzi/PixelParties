'use strict';
// Cube-Turnier am echten Server (Wegwerf-Datenbank, eigener Port, echte Sockets, Wartezeiten × 0,02; Gerüst wie verbindung.spielweg.js): Testrunde 7 (2.1.2027).
// Aufgerufen von cube-turnier.test.js; NUR=<regex> spielt einzelne Szenen.
const path = require('path'), fs = require('fs'), os = require('os'), Module = require('module');
const R = path.join(__dirname, '..') + path.sep;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-cube-'));
const PORT = 22000 + process.pid % 20000;
Object.assign(process.env, { PP_DB_PATH: path.join(dir, 'x.db'), PORT: String(PORT), HOST: '127.0.0.1', NODE_ENV: 'production', PP_DEMO_RECORD: '0', PP_NO_PRELOAD: '1', PP_NO_WATCH: '1', PP_ST_BOT_DELAY_MS: '40', PP_ST_WATCH_MS: '30' });
process.on('exit', () => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* egal */ } });
const F = 0.02, RT = global.setTimeout, sleep = ms => new Promise(r => RT(r, ms));
global.setTimeout = (f, ms, ...a) => RT(f, (ms || 0) * F, ...a);
const out = console.log.bind(console), errs = [];
console.log = console.warn = () => {}; console.error = (...a) => errs.push(a.map(x => (x && x.stack) || String(x)).join(' '));
process.on('unhandledRejection', e => errs.push('UNHANDLED ' + (e && e.stack)));
const org = Module._extensions['.js'];
Module._extensions['.js'] = (m, f) => (f === R + 'server.js'
  ? m._compile(fs.readFileSync(f, 'utf8') + '\n;global.__PP={rooms,activeGames,sessions,db,io,skillTestHost,cubeDraftFinalize,cubeAutoBuildDeck,validateDraftedDeck,getCardDB,_userIp,_eloPaare};', f) : org(m, f));
const until = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { let v; try { v = f(); } catch { v = null; } if (v) return v; await sleep(10); } return null; };

let P, n = 0;
const alle = [];   // nach jeder Szene trennen: der Server begrenzt die Verbindungen je IP
async function user() {
  const id = 'u-' + (++n), name = 'Spieler' + n, token = 'tok-' + n;
  await P.db.run('INSERT INTO users (id, username, password_hash, color, email, email_verified) VALUES (?,?,?,?,?,1)', [id, name, 'x', '#00f0ff', name + '@t.x']);
  P.sessions.set(token, { userId: id, username: name });
  const u = { id, name, token, ev: [], st: null }; alle.push(u);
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
const http = async (u, m, p, b) => (await fetch(`http://127.0.0.1:${PORT}${p}`, { method: m, headers: { 'content-type': 'application/json', 'x-auth-token': u.token }, body: b ? JSON.stringify(b) : undefined })).status;
const KARTEN = require(R + 'data/cards.json'), DB = Object.fromEntries(KARTEN.map(c => [c.name, c]));
const HELDEN = ['Gon, the Frostbringer', 'Zamorin, the Spice Rajah', 'Lord Mithuru, the Rotten Mastermind'], FUELL = 'Infinitely Reproducing Slime';
const POOL = [...HELDEN, ...Array(60).fill(FUELL), 'Fireball', 'Heal', 'Iceage'];
const zahl = (l) => Object.fromEntries([...new Set(l)].sort().map(n => [n, l.filter(x => x === n).length]));
/** Turnier mit `n` Menschen, der Draft ist übersprungen (jeder hat `POOL`); alle geben dasselbe Deck ab, mit erfundenen Starting Abilities. */
async function turnier(n, o = {}) {
  const us = []; for (let i = 0; i < n; i++) us.push(await user());
  const cube = Array.from({ length: 512 }, (_, i) => KARTEN.filter(c => /Spell|Creature/.test(c.cardType))[i].name);
  await P.db.run('INSERT INTO decks (id,user_id,name,mode,main_deck,heroes,potion_deck,side_deck) VALUES (?,?,?,?,?,?,?,?)', ['CUBE' + us[0].id, us[0].id, 'Cube', 'cube', JSON.stringify(cube), '[]', '[]', '[]']);
  us[0].emit('create_room', { type: o.type || 'unranked', cubeDraft: { cubeId: 'CUBE' + us[0].id, packTimerSec: 30, pickTimerSec: 0, prelimsBo: 1, finaleBo: 1, buildTimerSec: 0, ...o } }); await until(() => us[0].rj);
  const id = us[0].rj.id, room = P.rooms.get(id), zeiten = [room.cubeDraft.pickTimerSec, room.cubeDraft.packTimerSec];
  for (const u of us.slice(1)) u.emit('join_room', { roomId: id });
  await until(() => room.players.length === n); us[0].emit('start_cube_draft', { roomId: id }); await until(() => room.cubeDraft.draftState?.pools);
  if (o.nurDraft) return { us, id, room, sitz: u => room.players.findIndex(p => p.userId === u.id) };
  room.cubeDraft.draftState.pools = room.players.map(() => POOL.slice()); P.cubeDraftFinalize(room, P.io);
  const abgabe = { name: 'Draft', heroes: HELDEN.map(hero => ({ hero, ability1: 'Wealth', ability2: null })), mainDeck: [...Array(59).fill(FUELL), 'Fireball'], potionDeck: [], sideDeck: ['Heal'] };
  const kinder = () => [...P.rooms.values()].filter(r => r.parentCubeRoomId === id && r.engine && r.gameState?.players?.length === 2);
  return { us, id, room, kinder, zeiten, von: p => us.find(u => u.name === p.username),
    fertig: async () => { for (const u of us) { u.emit('cube_draft_ready', { roomId: id, deck: abgabe }); await until(() => room.cubeDraft.readySeats?.[room.players.findIndex(p => p.userId === u.id)]); } await until(() => kinder().length === n / 2); } };
}
/** Der zweite Spieler gibt das Match auf; zurück kommt der Sieger. */
async function gewinnt(t, k) { const sieger = t.von(k.players[0]); t.von(k.players[1]).emit('cube_surrender_match', { parentRoomId: t.id, childRoomId: k.id }); await until(() => !P.rooms.has(k.id)); return sieger; }
const gespielt = (k, u) => { const p = k.gameState.players.find(q => q.username === u.name); return [p.heroes.map(h => h.name).join() === HELDEN.join(), p.heroes.map(h => h.ability1).join() === HELDEN.map(n => DB[n].startingAbility1 || '').join(), zahl([...p.hand, ...p.mainDeck]), p.sideDeck, p.deckSkins]; };
const gedraftet = (u) => P.db.get("SELECT * FROM decks WHERE user_id = ? AND mode = 'drafted'", [u.id]);

const sz = {
  // Zwischen Halbfinale und Finale: einer ändert sein Deck in der Datenbank (samt Skin), der andere löscht es. Gespielt wird das abgegebene.
  deck: async () => {
    const t = await turnier(4); await t.fertig(); const [x, y] = t.kinder(), a = await gewinnt(t, x);
    const traum = { mainDeck: Array(60).fill('Fireball'), heroes: ['Ida, the Adept of Destruction', 'Ida, the Adept of Destruction', 'Gon, the Frostbringer'].map(hero => ({ hero, ability1: 'Wealth', ability2: null })), skins: { 'Gon, the Frostbringer': 'Test' } };
    const s1 = await http(a, 'PUT', '/api/decks/' + (await gedraftet(a)).id, traum); await P.db.run('UPDATE decks SET skins = ? WHERE id = ?', [JSON.stringify(traum.skins), (await gedraftet(a)).id]);
    const b = t.von(y.players[0]); const s2 = await http(b, 'DELETE', '/api/decks/' + (await gedraftet(b)).id); await gewinnt(t, y);
    const f = await until(() => t.kinder()[0]); return [s1, s2, gespielt(f, a), gespielt(f, b)];
  },
  // Side Decking im Best of 3 des Turniers geht weiter; das nächste Spiel nimmt das getauschte Deck
  seitendeck: async () => {
    const t = await turnier(2, { finaleBo: 3 }); await t.fertig(); const k = t.kinder()[0], a = t.von(k.players[0]), b = t.von(k.players[1]);
    await until(() => k.gameState.mulliganPending); b.emit('surrender_game', { roomId: k.id }); await until(() => k._sideDeckPhase);
    a.emit('side_deck_swap', { roomId: k.id, from: 'main', fromIdx: k._currentDecks[0].mainDeck.indexOf('Fireball'), to: 'side', toIdx: 0 }); await sleep(60);
    const alt = k.gameState; for (const u of [a, b]) u.emit('side_deck_done', { roomId: k.id }); await until(() => b.has('rematch_choose_first')); b.emit('rematch_first_choice', { roomId: k.id, goFirst: true });
    await until(() => k.gameState !== alt && k.gameState?.players?.length === 2); return [gespielt(k, a).slice(2, 4), gespielt(k, b).slice(2, 4)];
  },
  // Trennung zwischen zwei Matches und vor dem ersten: 60 s Frist (hier 1,2 s), danach gewinnt der andere und das Turnier geht weiter; Rückkehr in der Frist spielt normal
  frist: async () => {
    const r = {};
    for (const wie of ['weg', 'zurueck']) {
      const t = await turnier(4); await t.fertig(); const [x, y] = t.kinder(), a = await gewinnt(t, x); await a.off(); await gewinnt(t, y);
      const f = await until(() => t.kinder()[0]), i = f.players.findIndex(p => p.userId === a.id), getrennt = f.gameState.players[i].disconnected;
      if (wie === 'zurueck') { await sleep(300); await a.connect(); await sleep(1500); r[wie] = [getrennt, f.gameState.players[i].disconnected, !!f.gameState.result, P.rooms.has(f.id), t.room.cubeDraft.phase]; } else { await until(() => !P.rooms.has(f.id), 6000); r[wie] = [getrennt, t.room.cubeDraft.bracket.rounds.at(-1).every(m => m.resolved && t.room.players[m.winnerSeat].userId !== a.id)]; }
    }
    const t = await turnier(2); await t.us[1].off(); await sleep(50);   // vor dem ersten Match, beim Deckbau
    t.us[0].emit('cube_draft_ready', { roomId: t.id, deck: { name: 'x', heroes: HELDEN.map(hero => ({ hero })), mainDeck: Array(60).fill(FUELL), potionDeck: [], sideDeck: [] } });
    const f = await until(() => t.kinder()[0], 12000), weg = f.gameState.players.map(p => p.disconnected && p.userId === t.us[1].id); await until(() => !P.rooms.has(f.id), 6000); r.vorher = [weg.filter(Boolean).length, !P.rooms.has(f.id)];
    return r;
  },
  // „Bonus per Pick" 0 bleibt 0, ein zu kleiner Wert wird auf die Grenze gehoben, Unsinn nimmt den Standard
  zeiten: async () => [(await turnier(2)).zeiten, (await turnier(2, { pickTimerSec: 'x', packTimerSec: 0 })).zeiten],
  // Zufallsdeck nach Ablauf der Deckbau-Zeit: immer erlaubt (auch wenn der Pool nur Balta, Pinta, Chaos-Diamond hergibt); Gabby nur mit ihrer Partnerin
  auto: async () => {
    const db = P.getCardDB(), k = KARTEN.filter(c => c.cardType !== 'Token' && (c.cardType !== 'Ability' || c.name === 'Performance')).map(c => c.name);
    let z = 7; const zufall = n => { z = (z * 1103515245 + 12345) % 2147483648; return Math.floor(z / 2147483648 * n); };
    const [BALTA, ASAR, PINTA, CHAOS, ZHIGAO, GABBY, BROAD] = ['Balta, the Ancestral Student', 'Asar, the Ancestral Mentor', 'Pinta, the Singing Ship', 'Chaos-Diamond, the Cracked Keeper', 'Zhigao, the Heavenly Emperor', 'Gabby, the Pirate Zombie', 'Gabby, the Boarding Broad'];
    const fest = [[BALTA], [PINTA], [CHAOS], [ZHIGAO], [GABBY], [BALTA, ASAR], [PINTA, CHAOS, ZHIGAO]], keinHeld = k.filter(n => DB[n].cardType !== 'Hero'), schlecht = [];
    for (let i = 0; i < 500; i++) { const quelle = i % 2 ? keinHeld : k; const pool = [...fest[i % fest.length], ...(i % 2 ? HELDEN.slice(0, i % 3) : []), ...Array.from({ length: 60 }, () => quelle[zufall(quelle.length)])];
      const d = P.cubeAutoBuildDeck(pool, db, 'x'), v = P.validateDraftedDeck(d, pool, db); if (d.heroes.some(h => h.hero) && !v.ok) schlecht.push(v.reason); }
    const d = (heroes, main) => P.validateDraftedDeck({ heroes: heroes.map(hero => ({ hero })), mainDeck: [main, ...Array(59).fill(FUELL)], potionDeck: [], sideDeck: [] }, [...heroes, main, ...Array(60).fill(FUELL), 'Acid Vial'], db);
    return [schlecht.slice(0, 3), d(HELDEN, GABBY).ok, d([BROAD, ...HELDEN.slice(0, 2)], GABBY).ok, d(HELDEN, 'Acid Vial').ok, d([BALTA, ...HELDEN.slice(0, 2)], 'Heal').reason, d([...HELDEN.slice(0, 2)], 'Heal').ok];
  },
  // Satz zwischen zwei Spielen zweimal im selben Moment aufgegeben: einmal gewertet
  doppelt: async () => {
    const a = await user(), b = await user(); const d = { mainDeck: Array(60).fill(FUELL), heroes: HELDEN.map(hero => ({ hero, ability1: DB[hero].startingAbility1, ability2: DB[hero].startingAbility2 })) };
    for (const u of [a, b]) await P.db.run('INSERT INTO decks (id,user_id,name,mode,main_deck,heroes,potion_deck,side_deck) VALUES (?,?,?,?,?,?,?,?)', ['D' + u.id, u.id, 'D', 'standard', JSON.stringify(d.mainDeck), JSON.stringify(d.heroes), '[]', '["Heal"]']);
    a.emit('create_room', { type: 'ranked', format: 3, deckId: 'D' + a.id }); await until(() => a.rj); const id = a.rj.id, room = P.rooms.get(id); b.emit('join_room', { roomId: id, deckId: 'D' + b.id }); await until(() => room.players.length === 2);
    a.emit('start_game', { roomId: id }); await until(() => room.gameState?.mulliganPending); room.gameState._playerIPs = ['1.1.1.1', '2.2.2.2']; b.emit('surrender_game', { roomId: id }); await until(() => room._sideDeckPhase);
    b.emit('surrender_match', { roomId: id }); b.emit('surrender_match', { roomId: id }); await until(() => room.status === 'finished'); await sleep(250);
    return (await P.db.all('SELECT elo, ranked_games FROM users WHERE id IN (?,?) ORDER BY elo', [a.id, b.id])).map(x => [x.elo, x.ranked_games]);
  },
  // ── Testrunde 8 (2.1.2027) ──
  // Kurzer Verbindungsabbruch: ein neues `auth` genügt, der Stand kommt von selbst [Draft: pausiert, danach, Draft-Stand, Raum mit `wieder`; Deckbau: Sitz, Stand, Raum]
  wiederkehr: async () => {
    const neu = async (u) => { await u.off(); const v = u.ev.length; await u.connect(); await sleep(150); return u.ev.slice(v); };
    const t = await turnier(2, { nurDraft: true }), d = t.room.cubeDraft.draftState, u = t.us[1]; await u.off(); const weg = d.suspended; let v = u.ev.length; await u.connect(); await sleep(150);
    const r = { draft: [weg, d.suspended, u.has('cube_draft_state', v), !!u.rj.wieder] };
    const b = await turnier(2), w = b.us[1], ev = await neu(w); r.bau = [!!b.room.players[1].socketId, ev.some(e => e[0] === 'cube_build_state'), ev.some(e => e[0] === 'room_joined' && e[1].wieder)];
    // wer den Draft mit LEAVE verlassen hat, wird nicht zurückgeholt
    u.emit('leave_room', { roomId: t.id }); await sleep(60); v = u.ev.length; await u.off(); await u.connect(); await sleep(100); r.verlassen = [d.suspended, u.has('room_joined', v)]; return r;
  },
  // Ohne Draft-Timer fehlen zwei; der erste wird entfernt: der Draft wartet auf den zweiten, auch er lässt sich entfernen, dann geht es weiter
  voteKick: async () => {
    const t = await turnier(4, { nurDraft: true, timerDisabled: true }), d = t.room.cubeDraft.draftState, kick = async (i) => { for (const u of t.us.slice(0, 2)) u.emit('cube_draft_vote_kick', { roomId: t.id, targetSeat: t.sitz(t.us[i]) }); await sleep(80); };
    await t.us[2].off(); await t.us[3].off(); await kick(2); const r = [d.suspended, d.suspendReason === t.us[3].name + ' disconnected']; await kick(3); return [...r, d.suspended, t.room.players.filter(p => /^Bot \(was/.test(p.username)).length];
  },
  // LEAVE nach dem Halbfinale: im Finale läuft die 60-s-Frist. Rückkehr über die Raumliste oder mit neuem `auth` bindet das wartende Match; wer inzwischen etwas anderes spielt, bleibt dort
  // [Finale hält ihn für weg, danach noch weg, Match steht, Spielzustand kam] bzw. [weg, der andere gewinnt, das CPU-Duell läuft weiter]
  verlassen: async () => {
    const r = {};
    for (const wie of ['liste', 'neu', 'cpu', 'match']) {
      const t = await turnier(4); await t.fertig(); const [x, y] = t.kinder(), a = await gewinnt(t, x); let cpu;
      if (wie !== 'match') a.emit('leave_room', { roomId: t.id });
      if (wie === 'cpu') { const s = await fetch(`http://127.0.0.1:${PORT}/api/sample-decks`).then(q => q.json()), ids = (s.decks || s).filter(q => !q.isStructure).map(q => q.id); await sleep(30); a.emit('start_cpu_battle', { playerDeckId: ids[0], cpuDeckId: ids[1] }); await until(() => a.st?.isCpuBattle); cpu = a.st.roomId; }
      await sleep(40); await gewinnt(t, y); const f = await until(() => t.kinder()[0]); if (wie === 'match') { a.emit('leave_room', { roomId: t.id }); await sleep(40); }
      const i = f.players.findIndex(p => p.userId === a.id), weg = f.gameState.players[i].disconnected, v = a.ev.length;
      if (wie === 'liste') a.emit('join_room', { roomId: t.id, asSpectator: true }); if (wie === 'neu') { await a.off(); await a.connect(); }
      if (wie === 'liste' || wie === 'neu') { await sleep(1600); r[wie] = [weg, f.gameState.players[i].disconnected, P.rooms.has(f.id), a.has('game_state', v)]; continue; }
      await until(() => !P.rooms.has(f.id), 6000); const m = t.room.cubeDraft.bracket.rounds.at(-1)[0]; r[wie] = [weg, m.resolved && t.room.players[m.winnerSeat].userId !== a.id, cpu ? P.activeGames.get(a.id) === cpu && P.rooms.has(cpu) : null];
    }
    return r;
  },
  // Ergebnisbild eines Matches: keine Revanche; verlassen es beide, steht das Match bis zum Umbau (die Zuschauer warten darauf), und beide bleiben im Turnier [Revanche-Stimmen, Match steht, Sitze verbunden]
  ergebnis: async () => {
    const t = await turnier(4); await t.fertig(); const k = t.kinder()[0], [a, b] = k.players.map(t.von); await until(() => k.gameState.mulliganPending); b.emit('surrender_game', { roomId: k.id }); await until(() => k.gameState.result?.setOver && a.st?.result);
    for (const u of [a, b]) u.emit('request_rematch', { roomId: k.id }); await sleep(20); const r = [!!k.gameState.result && k.gameState.rematchRequests.length]; let steht = true;   // gemessen in dem Moment, in dem der Zweite geht: später baut `cubeMatchEnd` das Match ohnehin ab
    const ps = k.gameState.players, [x, y] = ps; for (const p of [x, y]) { let weg = p.left; Object.defineProperty(p, 'left', { configurable: true, enumerable: true, get: () => weg, set: v => { weg = v; if (ps.every(q => q.left)) setImmediate(() => { steht = P.rooms.has(k.id); }); } }); }
    for (const u of [a, b]) u.emit('leave_game', { roomId: k.id }); await until(() => ps.every(p => p.left)); await sleep(20);
    return [...r, steht, [a, b].every(u => t.room.players.find(p => p.userId === u.id).socketId)];
  },
  // Neu dazukommender Zuschauer: Stand der Phase und das laufende Match; ohne Platz im Turnier kein Weg in ein Match [Draft, Turnierbaum, Match, direkt ins Match]
  zuschauer: async () => {
    const t = await turnier(2, { nurDraft: true }), c = await user(); c.emit('join_room', { roomId: t.id, asSpectator: true }); await sleep(100);
    const q = await turnier(2); await q.fertig(); const k = q.kinder()[0], d = await user(), x = await user(); d.emit('join_room', { roomId: q.id, asSpectator: true }); await until(() => d.st);
    x.emit('join_room', { roomId: k.id, asSpectator: true }); x.emit('cube_spectate_match', { parentRoomId: q.id, childRoomId: k.id }); await sleep(100); return [c.has('cube_draft_state'), d.has('cube_tournament_state'), !!d.st?.isSpectator, !!x.st];
  },
  // READY doppelt im selben Moment: ein Deck, ein Baum; gelöschter Cube: die Lobby bleibt offen, alle erfahren warum
  start: async () => {
    const t = await turnier(2), [a, b] = t.us, ab = { name: 'x', heroes: HELDEN.map(hero => ({ hero })), mainDeck: Array(60).fill(FUELL), potionDeck: [], sideDeck: [] };
    a.emit('cube_draft_ready', { roomId: t.id, deck: ab }); for (let i = 0; i < 2; i++) b.emit('cube_draft_ready', { roomId: t.id, deck: ab }); await until(() => t.kinder().length); await sleep(200);
    const r = [(await P.db.all("SELECT id FROM decks WHERE user_id = ? AND mode = 'drafted'", [b.id])).length, t.kinder().length];
    const c = await user(), e = await user(); await P.db.run('INSERT INTO decks (id,user_id,name,mode,main_deck,heroes,potion_deck,side_deck) VALUES (?,?,?,?,?,?,?,?)', ['CUBEX', c.id, 'Cube', 'cube', JSON.stringify(Array(512).fill('Fireball')), '[]', '[]', '[]']);
    c.emit('create_room', { type: 'unranked', cubeDraft: { cubeId: 'CUBEX' } }); await until(() => c.rj); const room = P.rooms.get(c.rj.id); e.emit('join_room', { roomId: room.id }); await until(() => room.players.length === 2); await P.db.run("DELETE FROM decks WHERE id = 'CUBEX'");
    c.emit('start_cube_draft', { roomId: room.id }); await until(() => e.has('join_error')); errs.length = 0; return [...r, room.cubeDraft.phase, room.status, room.players.length, e.has('join_error')];
  },
  // Elo-Schutz wie im Duell: gleiche IP, Gast oder das sechste Mal in 24 h zählen nicht gegeneinander; die anderen werten nach ihrem Platz unter den Zählenden [Elo-Änderung nach Platz]
  elo: async () => {
    const spiel = async (vorher) => { const t = await turnier(2, { type: 'ranked' }); t.us.forEach(u => P._userIp.set(u.id, 'ip' + u.id)); await vorher(t); await t.fertig(); const s = await gewinnt(t, t.kinder()[0]); await until(() => t.room.cubeDraft.finalStandings); await sleep(150); const e = async u => { const z = await P.db.get('SELECT elo, ranked_games FROM users WHERE id = ?', [u.id]); return [z.elo - 1000, z.ranked_games]; }; return [await e(s), await e(t.us.find(u => u !== s))]; };
    const paar = t => t.us.map(u => u.id).sort().join('|');
    return { frei: await spiel(() => {}), ip: await spiel(t => t.us.forEach(u => P._userIp.set(u.id, 'gleich'))), gast: await spiel(t => P.db.run('UPDATE users SET is_guest = 1 WHERE id = ?', [t.us[1].id])), fuenfmal: await spiel(t => P._eloPaare.set(paar(t), Array(5).fill(Date.now()))) };
  },
  // Geteilte Plätze zählen als Durchschnitt: die Verlierer des Halbfinales teilen Platz 3,5 [Elo-Änderung, sortiert]
  eloGeteilt: async () => {
    const t = await turnier(4, { type: 'ranked' }); t.us.forEach(u => P._userIp.set(u.id, 'ip' + u.id)); await t.fertig(); for (const k of t.kinder()) await gewinnt(t, k);
    await gewinnt(t, await until(() => t.kinder()[0])); await until(() => t.room.cubeDraft.finalStandings); await sleep(150);
    const r = []; for (const u of t.us) r.push((await P.db.get('SELECT elo FROM users WHERE id = ?', [u.id])).elo - 1000); return r.sort((a, b) => b - a);
  },
};

(async () => {
  require(R + 'server.js'); P = global.__PP; await until(() => P.io.engine, 30000); P.io.engine.opts.pingTimeout = 1e8;
  for (let i = 0; i < 300; i++) { try { if (await fetch(`http://127.0.0.1:${PORT}/api/version`)) break; } catch { await sleep(100); } }
  const nur = process.env.NUR && new RegExp(process.env.NUR), E = {};
  for (const [k, f] of Object.entries(sz)) { if (nur && !nur.test(k)) continue; errs.length = 0; try { E[k] = await f(); } catch (e) { E[k] = { fehler: String(e && e.stack).slice(0, 800) }; } if (errs.length) E[k] = { fehler: errs[0].slice(0, 800), wert: E[k] }; alle.splice(0).forEach(u => u.ws.close()); await sleep(50); }
  out('ERGEBNIS ' + JSON.stringify(E)); process.exit(0);
})();
