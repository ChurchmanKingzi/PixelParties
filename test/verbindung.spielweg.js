'use strict';
// Verbindung und Sätze am echten Server (Wegwerf-Datenbank, eigener Port, echte Sockets, Wartezeiten × 0,02): schwere Funde der dritten Fehlersuche (31.12.2026).
// Aufgerufen von verbindung.test.js; NUR=<regex> spielt einzelne Szenen.
const path = require('path'), fs = require('fs'), os = require('os'), Module = require('module');
const R = path.join(__dirname, '..') + path.sep;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pp-verb-'));
const PORT = 21000 + process.pid % 20000;
Object.assign(process.env, { PP_DB_PATH: path.join(dir, 'x.db'), PORT: String(PORT), HOST: '127.0.0.1', NODE_ENV: 'production', PP_DEMO_RECORD: '0', PP_NO_PRELOAD: '1', PP_NO_WATCH: '1', PP_ST_BOT_DELAY_MS: '40', PP_ST_WATCH_MS: '30' });
process.on('exit', () => { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* egal */ } });
const F = 0.02, RT = global.setTimeout, sleep = ms => new Promise(r => RT(r, ms));
global.setTimeout = (f, ms, ...a) => RT(f, (ms || 0) * F, ...a);
const out = console.log.bind(console), errs = [];
console.log = console.warn = () => {}; console.error = (...a) => errs.push(a.map(x => (x && x.stack) || String(x)).join(' '));
process.on('unhandledRejection', e => errs.push('UNHANDLED ' + (e && e.stack)));
const org = Module._extensions['.js'];
Module._extensions['.js'] = (m, f) => (f === R + 'server.js'
  ? m._compile(fs.readFileSync(f, 'utf8') + '\n;global.__PP={rooms,activeGames,sessions,db,io,skillTestHost,loadSampleDecks,_userIp};', f) : org(m, f));
const until = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { let v; try { v = f(); } catch { v = null; } if (v) return v; await sleep(10); } return null; };

let P, n = 0;
const alle = [];   // nach jeder Szene trennen: der Server begrenzt die Verbindungen je IP
async function user() {
  const id = 'u-' + (++n), name = 'Spieler' + n, token = 'tok-' + n;
  await P.db.run('INSERT INTO users (id, username, password_hash, color, email, email_verified) VALUES (?,?,?,?,?,1)', [id, name, 'x', '#00f0ff', name + '@t.x']);
  P.sessions.set(token, { userId: id, username: name });
  const u = { id, name, ev: [], st: null }; alle.push(u);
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
const deck = () => { const d = P.loadSampleDecks().find(s => !s.isStructure); return JSON.parse(JSON.stringify({ mainDeck: d.mainDeck, heroes: d.heroes, potionDeck: d.potionDeck || [], sideDeck: ['Fireball', 'Heal'], skins: {} })); };
/** Partie zweier Menschen bis in die erste Main Phase. */
async function partie(format, sideDecks) {
  const a = await user(), b = await user();
  a.emit('create_room', { type: 'unranked', format }); await until(() => a.rj); const id = a.rj.id, room = P.rooms.get(id);
  b.emit('join_room', { roomId: id }); await until(() => room.players.length === 2);
  if (sideDecks) { room._currentDecks = [deck(), deck()]; room._originalDecks = [deck(), deck()]; }
  const g = { a, b, id, room, gs: () => room.gameState };
  a.emit('start_game', { roomId: id }); await los(g); return g;
}
async function los(g) { await until(() => g.gs()?.mulliganPending); for (const u of [g.a, g.b]) u.emit('mulligan_decision', { roomId: g.id, accept: false }); return until(() => !g.gs().mulliganPending && g.gs().currentPhase >= 2); }
/** Der Verlierer (b) gibt das Spiel auf und wählt, dass er im nächsten beginnt. */
async function naechstes(g, von) { await until(() => g.b.has('rematch_choose_first', von)); g.b.emit('rematch_first_choice', { roomId: g.id, goFirst: true }); await los(g); }

const sz = {
  // Revanche nach 2:0: der Satz beginnt bei 0:0, der Verlierer des ersten Satzes gewinnt Spiel 1 → 0:1, es geht weiter
  revanche: async () => {
    const g = await partie(3); let v = g.b.ev.length;
    g.b.emit('surrender_game', { roomId: g.id }); await naechstes(g, v); g.b.emit('surrender_match', { roomId: g.id }); await until(() => g.gs().result?.setOver);
    const ende = [...g.room.setScore]; v = g.b.ev.length; for (const u of [g.a, g.b]) u.emit('request_rematch', { roomId: g.id }); await naechstes(g, v);
    g.a.emit('surrender_game', { roomId: g.id }); await until(() => g.gs().result); const nach = [[...g.room.setScore], g.gs().result.setOver];
    return [ende, nach, !!(await until(() => !g.gs().result, 3000))];
  },
  // Neuladen im Ergebnis bzw. in der Side-Deck-Phase: beide Sitze bleiben, die Phase und die Startspieler-Wahl stehen im Zustand, Spiel 2 beginnt
  neuladen: async () => {
    const r = [];
    for (const wer of ['a', 'b']) {
      const g = await partie(3, true); g.b.emit('surrender_game', { roomId: g.id }); await until(() => g.b.has('side_deck_phase'));
      await g[wer].off(); const da = P.rooms.has(g.id) && g.room.players.length; await g[wer].connect(); await until(() => g[wer].st);
      const phase = g[wer].st.sideDeck?.currentDeck?.sideDeck?.length; for (const u of [g.a, g.b]) u.emit('side_deck_done', { roomId: g.id });
      await until(() => g.gs() && !g.gs().result && g.b.has('rematch_choose_first')); await g.b.off(); await g.b.connect(); await until(() => g.b.st);
      const wahl = g.b.st.firstChoicePending; g.b.emit('rematch_first_choice', { roomId: g.id, goFirst: true }); r.push([da, phase, wahl, !!(await los(g))]);
    }
    return r;
  },
  // Wer zwischen zwei Spielen oder mitten im Spiel nicht zurückkommt, verliert nach der Frist den Satz; der andere behält sein Ergebnis
  weg: async () => {
    const r = [];
    for (const wann of ['side', 'spiel']) {
      const g = await partie(3, true); if (wann === 'side') { g.b.emit('surrender_game', { roomId: g.id }); await until(() => g.b.has('side_deck_phase')); }
      await g.a.off(); await until(() => g.gs().result?.setOver); await until(() => g.gs().players[0].left);
      r.push([g.gs().result.winnerIdx, g.gs().result.reason, g.room.status, P.activeGames.has(g.a.id), g.b.has('room_closed')]);
      g.b.emit('leave_game', { roomId: g.id }); r.push(!!(await until(() => !P.rooms.has(g.id), 2000)));
    }
    return r;
  },
  // Der Gastgeber schaut nur zu und geht: die Partie der beiden anderen läuft weiter
  zuschauer: async () => {
    const h = await user(), a = await user(), b = await user();
    h.emit('create_room', { type: 'unranked', format: 1 }); await until(() => h.rj); const id = h.rj.id, room = P.rooms.get(id);
    h.emit('swap_to_spectator', { roomId: id }); await until(() => !room.players.length); a.emit('join_room', { roomId: id }); await until(() => room.players.length === 1); b.emit('join_room', { roomId: id }); await until(() => room.players.length === 2);
    h.emit('start_game', { roomId: id }); const g = { a, b, id, room, gs: () => room.gameState }; await los(g); await h.off();
    return [P.rooms.has(id), a.has('room_closed'), room.spectators.length, room.hostId === a.id, !!room.gameState.result];
  },
  // Tab auf dem Ergebnis eines CPU-Duells zu: der Raum verschwindet nach der Frist; wer zurückkommt, sieht das Ergebnis noch
  solo: async () => {
    const s = P.loadSampleDecks().filter(x => !x.isStructure), r = [];
    for (const zurueck of [false, true]) {
      const a = await user(); a.emit('start_cpu_battle', { playerDeckId: s[0].id, cpuDeckId: s[1].id }); await until(() => a.st); const id = a.st.roomId;
      a.emit('leave_game', { roomId: id }); await until(() => P.rooms.get(id).gameState.result); await a.off(); r.push(P.rooms.has(id));
      if (zurueck) { await a.connect(); await until(() => a.st); await sleep(4200); r.push(!!a.st.result, P.rooms.has(id)); } else r.push(!!(await until(() => !P.rooms.has(id), 6000)), P.activeGames.has(a.id));
    }
    return r;
  },
  // „Start" doppelt geklickt und ein Start mitten im Spiel: eine Partie, je 5 Karten; Zuschauen mitten im Spiel geht nicht; wer den Raum mitten im Spiel verlässt, gibt auf
  riegel: async () => {
    const a = await user(), b = await user(); a.emit('create_room', { type: 'unranked', format: 1 }); await until(() => a.rj); const id = a.rj.id, room = P.rooms.get(id);
    b.emit('join_room', { roomId: id }); await until(() => room.players.length === 2); a.emit('start_game', { roomId: id }); a.emit('start_game', { roomId: id });
    const g = { a, b, id, room, gs: () => room.gameState }; await until(() => room.gameState?.mulliganPending); await sleep(100); const haende = room.gameState.players.map(p => p.hand.length); await los(g);
    const e = room.engine; a.emit('start_game', { roomId: id }); a.emit('swap_to_spectator', { roomId: id }); await sleep(150); const gleich = room.engine === e, sitze = room.players.length;
    a.emit('leave_room', { roomId: id }); await until(() => room.gameState.result); return [haende, gleich, sitze, room.gameState.result?.winnerIdx, room.gameState.result?.reason, b.has('room_closed')];
  },
  // Zwei schnelle Klicks auf ein Tutorial bzw. CPU-Duell: eine Partie; ein zweiter Tab geht zu: der eigene Warteraum bleibt [Tutorial, CPU, Raum nach Tab 2, nach Tab 1]
  doppeltab: async () => {
    const raeume = (u) => [...P.rooms.values()].filter(x => x.players.some(p => p.userId === u.id)).length, r = [];
    const a = await user(), t = 'tutorial/' + fs.readdirSync(R + 'data/puzzles/tutorial').sort()[0].replace('.json', ''); for (let i = 0; i < 2; i++) a.emit('start_tutorial_attempt', { tutorialId: t });
    await until(() => a.st); await sleep(300); r.push(raeume(a));
    const b = await user(), s = P.loadSampleDecks().filter(x => !x.isStructure); for (let i = 0; i < 2; i++) b.emit('start_cpu_battle', { playerDeckId: s[0].id, cpuDeckId: s[1].id });
    await until(() => b.st); await sleep(300); r.push(raeume(b));
    const c = await user(); c.emit('create_room', { type: 'unranked', format: 1 }); await until(() => c.rj); const erster = c.ws; await c.connect(); await c.off(); r.push(P.rooms.has(c.rj.id)); erster.close(); await until(() => !P.rooms.has(c.rj.id), 2000); r.push(P.rooms.has(c.rj.id));
    return r;
  },
  // Aufgabe mitten im Mulligan-Tausch und schnelle Revanche: die neue Partie wartet auf ihren eigenen Mulligan
  tausch: async () => {
    const a = await user(), b = await user(); a.emit('create_room', { type: 'unranked', format: 1 }); await until(() => a.rj); const id = a.rj.id, room = P.rooms.get(id);
    b.emit('join_room', { roomId: id }); await until(() => room.players.length === 2); a.emit('start_game', { roomId: id }); await until(() => room.gameState?.mulliganPending);
    b.emit('mulligan_decision', { roomId: id, accept: false }); a.emit('mulligan_decision', { roomId: id, accept: true }); await sleep(20); b.emit('surrender_game', { roomId: id }); await until(() => room.gameState.result);
    for (const u of [a, b]) u.emit('request_rematch', { roomId: id }); await until(() => b.has('rematch_choose_first')); b.emit('rematch_first_choice', { roomId: id, goFirst: true }); await until(() => room.gameState.mulliganPending && !room.gameState.result);
    await sleep(600); return [room.gameState.mulliganPending, room.gameState.currentPhase];
  },
  // Doppelklick auf „Confirm": die zweite Antwort trägt die Nummer der ersten Zielwahl und beantwortet die nächste nicht; Antworten ohne Nummer gelten weiter
  doppelklick: async () => {
    const r = [];
    for (const alt of [false, true]) {
      const g = await partie(1), gs = g.gs(), pi = gs.activePlayer, u = pi === 0 ? g.a : g.b, e = g.room.engine;
      const frage = (n) => e.promptEffectTarget(pi, e.getControlledHeroTargets(pi), { title: n, description: n, maxTotal: 1, minRequired: 1, cancellable: true, _skipRedirectCheck: true, _skipSurpriseCheck: true, _skipPostTargetReactions: true });
      let zweite = 'offen'; const p = frage('Eins').then(x => { const q = frage('Zwei').then(y => { zweite = y; }); return [x, q]; });
      await until(() => gs.potionTargeting && u.st?.potionTargeting?.nr); const nr = u.st.potionTargeting.nr, id = gs.potionTargeting.validTargets[0].id;
      u.emit('confirm_potion', { roomId: g.id, zielNr: nr, selectedIds: [id] }); await p; await until(() => gs.potionTargeting?.nr > nr);
      u.emit('confirm_potion', { roomId: g.id, ...(alt ? {} : { zielNr: nr }), selectedIds: [id] }); await sleep(120); r.push(zweite === 'offen' ? 'offen' : 'beantwortet');
    }
    return r;
  },
  // Zuschauer nach einem Verbindungsabbruch: wieder dabei ohne Passwort, aktueller Stand, laufende Kette bzw. keine; Probezüge einer CPU nehmen ihm die Verbindung nicht
  wiederda: async () => {
    const r = {}, g = await partie(1), c = await user(); g.room.specPw = 'geheim'; const e = g.room.engine;
    c.emit('join_room', { roomId: g.id, asSpectator: true }); await sleep(60); r.ohnePasswort = !!c.st;
    c.emit('join_room', { roomId: g.id, asSpectator: true, password: 'geheim' }); await until(() => c.st); r.neu = [c.st.isSpectator, c.st.kette];
    const snap = e.snapshot(); e.enterFastMode(); e.restore(snap); e.exitFastMode(); r.probe = [!!g.room.spectators[0].socketId, e._fastMode];
    await c.off(); await until(() => !g.room.spectators.length); g.gs().players[0].gold = 77; e._ketteAnzeige = { links: [], geister: [] };
    await c.connect(); c.emit('join_room', { roomId: g.id, asSpectator: true }); await until(() => c.st); r.zurueck = [c.st.players[0].gold, !!c.st.kette]; e._ketteAnzeige = null;
    e.sync(); await sleep(60); r.danach = 'kette' in c.st; await g.a.off(); await g.a.connect(); await until(() => g.a.st); r.spieler = [g.a.st.reconnected, g.a.st.kette];
    return r;
  },
  // Neuladen nach der Mulligan-Antwort: nicht noch einmal fragen; wer auf die Startspieler-Wahl wartet, erfährt, wer wählt [vorher, nachher, Gegner], [Gewinner, Verlierer]
  entschieden: async () => {
    const a = await user(), b = await user(); a.emit('create_room', { type: 'unranked', format: 3 }); await until(() => a.rj); const id = a.rj.id, room = P.rooms.get(id);
    b.emit('join_room', { roomId: id }); await until(() => room.players.length === 2); a.emit('start_game', { roomId: id }); await until(() => a.st?.mulliganPending && b.st?.mulliganPending);
    const vorher = a.st.mulliganEntschieden; a.emit('mulligan_decision', { roomId: id, accept: false }); await until(() => room.gameState.mulliganDecisions[0] === false); await a.off(); await a.connect(); await until(() => a.st);
    const mull = [vorher, a.st.mulliganEntschieden, b.st.mulliganEntschieden]; b.emit('mulligan_decision', { roomId: id, accept: false }); await until(() => !room.gameState.mulliganPending);
    b.emit('surrender_game', { roomId: id }); await until(() => b.has('side_deck_phase') || b.has('rematch_choose_first')); for (const u of [a, b]) u.emit('side_deck_done', { roomId: id });
    await until(() => b.has('rematch_choose_first')); await until(() => a.st.choosingPlayerName, 1500); return [mull, [a.st.choosingPlayerName === b.name, b.st.choosingPlayerName || null]];
  },
  // Skill Test: in der Vorbereitung neu geladen → der Server führt in den Raum zurück (`wieder`) und schickt die Basis
  vorbereitung: async () => {
    const a = await user(), b = await user(); a.emit('create_room', { type: 'unranked', skillTest: { prepTimerDisabled: true, turnTimerDisabled: true } }); await until(() => a.rj); const id = a.rj.id, room = P.rooms.get(id);
    b.emit('join_room', { roomId: id }); await until(() => room.players.length === 2); a.emit('st_start', { roomId: id }); await until(() => a.has('st_prep_state')); const erst = !!a.rj.wieder;
    await a.off(); const v = a.ev.length; await a.connect(); await until(() => a.has('st_prep_state', v)); return [erst, a.rj.wieder, a.rj.skillTest.phase, a.ev.filter(x => x[0] === 'st_prep_state').pop()[1].me.hand.length > 0];
  },
  // Single Hero: ein gebannter äußerer Hero lässt sich nicht ins Side Deck tauschen (Spiel 2 startete sonst nicht)
  singlehero: async () => {
    const r = [];
    for (const aussen of ['Kohta, Master of Super-Killing', 'Gon, the Frostbringer']) {
      const g = await partie(3, true); g.room.singleHero = true; g.b.emit('surrender_game', { roomId: g.id }); await until(() => g.b.has('side_deck_phase'));
      const d = g.room._currentDecks[0]; d.heroes[0] = { hero: aussen, ability1: null, ability2: null }; d.sideDeck = ['Zamorin, the Spice Rajah'];
      g.a.emit('side_deck_swap', { roomId: g.id, from: 'hero', fromIdx: 0, to: 'side', toIdx: 0 }); await until(() => g.a.has('side_deck_rejected') || g.a.has('side_deck_update'), 1500); r.push(d.sideDeck[0] === aussen);
    }
    return r;
  },
  // Revanche nach einem Satz mit Seitendeck-Tausch: sie beginnt mit dem Ausgangsdeck [Tausch wirkte im Satz, Deck der Revanche = Ausgangsdeck]
  ausgangsdeck: async () => {
    const g = await partie(3, true), vorher = JSON.stringify(g.room._originalDecks[0].mainDeck); let v = g.b.ev.length;
    g.b.emit('surrender_game', { roomId: g.id }); await until(() => g.b.has('side_deck_phase')); const d = g.room._currentDecks[0]; d.mainDeck[0] = d.sideDeck[0]; d.sideDeck[0] = JSON.parse(vorher)[0];
    for (const u of [g.a, g.b]) u.emit('side_deck_done', { roomId: g.id }); await naechstes(g, v); const getauscht = JSON.stringify(g.room._currentDecks[0].mainDeck) !== vorher;
    g.b.emit('surrender_match', { roomId: g.id }); await until(() => g.gs().result?.setOver); v = g.b.ev.length; for (const u of [g.a, g.b]) u.emit('request_rematch', { roomId: g.id }); await naechstes(g, v);
    return [getauscht, JSON.stringify(g.room._currentDecks[0].mainDeck) === vorher];
  },
  // Skill Test: der Spieler am Zug geht mit offener Zielwahl (Aufgabe, LEAVE, Verbindung weg) → niemand hängt, der Nächste greift an
  skilltest: async () => {
    const zu = g => { g.gs.result ||= { winnerIdx: 0, reason: 'test' }; g.us.forEach(u => u.ws.close()); };   // Raum beenden: sonst spielen ihn die CPUs im Hintergrund weiter und bremsen die nächste Szene (Hook-Zeitgrenze × 0,02)
    const r = {}, x3 = s => [s, s, s], Rules = require(R + 'public/skilltest-rules.js'), battle = require(R + 'skilltest/battle.js'), { CardPool } = require(R + 'skilltest/pool.js'), { getCardDB } = require(R + 'cards/effects/_card-db');
    const HD = ['Gon, the Frostbringer', 'Zamorin, the Spice Rajah', 'Lord Mithuru, the Rotten Mastermind'];
    const kampf = async (sup) => {
      const us = [await user(), await user(), await user()]; us[0].emit('create_room', { type: 'unranked', skillTest: { prepTimerDisabled: true, turnTimerDisabled: true } }); await until(() => us[0].rj);
      const id = us[0].rj.id, room = P.rooms.get(id); for (let i = 1; i < 3; i++) { us[i].emit('join_room', { roomId: id }); await until(() => room.players.length === i + 1); }
      const players = us.map((_, i) => { const p = Rules.emptyPlayer(); HD.forEach((h, k) => { p.heroes[k] = h; p.supportZones[k] = [i === 1 && !k && sup ? [sup] : [], [], []]; }); Object.assign(p, { hand: i ? ['Bird'] : ['Smoke Vial', 'Fireball', 'Heal'], areaZone: [], recycled: i ? 0 : 5, recycledCards: [], ready: true }); return p; });
      const prep = { pool: new CardPool(getCardDB()), done: true, autoTimers: {}, players }; Object.assign(room.skillTest, { phase: 'prep', prep }); room.status = 'playing'; us.forEach(u => P.activeGames.set(u.id, id));
      const ab = Rules.abilityStacks; Rules.abilityStacks = () => [0, 1, 2].map(() => ['Destruction Magic', 'Magic Arts', 'Support Magic'].map(x3));
      try { await battle.start(room, P.skillTestHost, prep); } finally { Rules.abilityStacks = ab; }
      const e = room.engine, d = e._delay; e._delay = () => d.call(e, 0); return { us, id, gs: room.gameState, st: room.gameState.skillTest, e };
    };
    for (const art of ['surrender_game', 'leave_game', 'weg']) {
      const g = await kampf(); g.us[0].emit('play_spell', { roomId: g.id, cardName: 'Fireball', handIndex: 1, heroIdx: 0 }); const offen = !!(await until(() => g.gs.potionTargeting));
      if (art === 'weg') await g.us[0].off(); else g.us[0].emit(art, { roomId: g.id });
      const weiter = !!(await until(() => g.gs.activePlayer === 1 && !g.st.busy && !g.gs.potionTargeting, 4000)); g.us[1].emit('st_attack', { roomId: g.id, heroIdx: 0 });
      r[art] = [offen, weiter, !!(await until(() => g.gs.potionTargeting?.ownerIdx === 1, 2000)), g.st.eliminated.length]; zu(g);
    }
    // Neuladen mit offener Zielwahl: binnen der Frist (15 s, hier × 0,02) antwortet die CPU nicht, der Zurückgekehrte wählt selbst [noch offen, im Bild, kein Bot, Ziel getroffen]
    { const g = await kampf(), u = g.us[0]; u.emit('play_spell', { roomId: g.id, cardName: 'Fireball', handIndex: 1, heroIdx: 0 }); const pt = await until(() => g.gs.potionTargeting);
      await u.off(); await u.connect(); await until(() => u.st?.potionTargeting); await sleep(600);
      r.neuladen = [g.gs.potionTargeting === pt, !!u.st?.potionTargeting, !g.st.botSeats.includes(0)]; const h = g.gs.players[2].heroes[0], vor = h.hp;
      u.emit('confirm_potion', { roomId: g.id, selectedIds: ['hero-2-0'] }); r.neuladen.push(!!(await until(() => h.hp < vor, 4000))); zu(g); }
    // „your opponent": der Wirker wählt, wen er meint (hier den Übernächsten) — betroffen ist nur er
    { const g = await kampf(); g.us[0].emit('use_potion', { roomId: g.id, cardName: 'Smoke Vial', handIndex: 0 }); const f = await until(() => g.gs.effectPrompt);
      g.us[0].emit('effect_prompt_response', { roomId: g.id, promptId: f?.promptId, response: { playerIdx: 2 } }); await until(() => g.gs.players[2].heroes[0].statuses?.blinded);
      // Nach der freien Karte sieht der Spieler weiter die Ruhephase und seine Spells; nach einer abgebrochenen Karte ist die Aktion auch im Bild vorbei (END MY ROUND) [Phase beim Spieler, Fireball spielbar, offen, danach frei]
      const u = g.us[0], frei = () => u.st?.currentPhase === 3 && (u.st.heroPlayableCards?.own?.[0] || []).includes('Fireball'); await until(() => !g.e._aktionsTiefe && !g.st.busy && !g.st.frei && !u.st.skillTest.busy && frei()); r.danach = [u.st.currentPhase, frei()];
      let offen = false;   // unter Last laufen die Bilder der Smoke Vial noch: dann verfällt der Klick, und der Spieler klickt noch einmal
      for (let i = 0; i < 4 && !offen; i++) { u.emit('play_spell', { roomId: g.id, cardName: 'Fireball', handIndex: u.st.players.find(p => p.userId === u.id || p.username === u.name).hand.indexOf('Fireball'), heroIdx: 0 }); offen = !!(await until(() => u.st?.potionTargeting && u.st.skillTest.busy, 2000)); }
      r.danach.push(offen);
      u.emit('cancel_potion', { roomId: g.id }); r.danach.push(!!(await until(() => !u.st?.potionTargeting && !u.st.skillTest.busy && frei(), 3000)));
      r.gegnerwahl = [f?.type, ...g.gs.players.map(p => p.heroes.filter(h => h.statuses?.blinded).length)]; zu(g); }
    // Dauer-Auslöser („your opponent" ohne Zielwahl): der Besitzer wählt bei jedem Auslösen, hier den, der nicht der nächste Sitz ist [Auswahl, Gold aller]
    { const g = await kampf('Mimic'); g.gs.players.forEach(p => { p.gold = 20; }); let f = null;
      for (let i = 0; i < 6 && !f; i++) { const pi = g.gs.activePlayer; g.us[pi].emit('st_pass_round', { roomId: g.id }); await until(() => (f = g.gs.effectPrompt?.type === 'playerPicker' ? g.gs.effectPrompt : null) || (g.gs.activePlayer !== pi && !g.st.busy), 3000); }
      if (f) { g.us[1].emit('effect_prompt_response', { roomId: g.id, promptId: f.promptId, response: { playerIdx: 0 } }); await until(() => g.gs.players[0].gold === 10, 3000); }
      r.dauer = [f?.ownerIdx, f?.allowedPlayers, g.gs.players.map(p => p.gold)]; zu(g); }
    // „At the end of your opponent's turn" fragt nach dem Zug jedes Gegners; getroffen wird genau dieser; „at the start of each of their turns" trifft jeden [gefragt nach dem Zug von, verlorene HP je Spieler]
    for (const [n, k] of [['Moonlight Butterfly', 'butterfly'], ['Gathering Storm', 'storm']]) {
      const g = await kampf(); g.gs.players[1].supportZones[0][0] = [n]; g.e._trackCard(n, 1, 'support', 0, 0);   // erst jetzt: der Sturm fragte sonst schon beim Start
      const vor = g.gs.players.map(p => p.heroes.reduce((s, h) => s + h.hp, 0)), runde = g.st.round, gefragt = [];
      for (const ende = Date.now() + 8000; Date.now() < ende;) {
        const ep = g.gs.effectPrompt, pt = g.gs.potionTargeting;
        if (ep) { gefragt.push(g.gs.activePlayer); g.us[ep.ownerIdx].emit('effect_prompt_response', { roomId: g.id, promptId: ep.promptId, response: gefragt.length === 2 ? { confirmed: true } : { cancelled: true } }); await until(() => g.gs.effectPrompt !== ep, 1000); }
        else if (pt) { g.us[pt.ownerIdx].emit('confirm_potion', { roomId: g.id, selectedIds: pt.validTargets.slice(0, 3).map(t => t.id) }); await until(() => g.gs.potionTargeting !== pt, 1000); }
        else if (g.st.busy) await sleep(10);
        else if (g.st.round !== runde) { if (!await until(() => g.gs.effectPrompt || g.gs.potionTargeting || g.st.busy, 700)) break; }   // Rundenwechsel abwarten
        else { const pi = g.gs.activePlayer; g.us[pi].emit('st_pass_round', { roomId: g.id }); await until(() => g.gs.activePlayer !== pi || g.st.busy || g.st.round !== runde, 1000); }
      }
      r[k] = [gefragt, g.gs.players.map((p, i) => vor[i] - p.heroes.reduce((s, h) => s + h.hp, 0))]; zu(g);
    }
    // LEAVE nach dem Ausscheiden: die CPU führt die Creature (Haressassin) weiter
    const g = await kampf('Haressassin'); for (const h of g.gs.players[1].heroes) h.hp = 0; await g.e.checkAllHeroesDead(); g.us[1].emit('leave_game', { roomId: g.id });
    await until(() => g.gs.players[1].left); g.us[0].emit('st_pass_round', { roomId: g.id });
    r.ausgeschieden = [g.st.eliminated, g.st.botSeats, !!(await until(() => g.gs.activePlayer === 2, 6000))]; zu(g);
    return r;
  },
  // ── Testrunde 8 (2.1.2027) ──
  // Warteraum: eine kurze Trennung kostet weder Raum noch Platz noch Gastgeberrolle; ein Start wartet so lange; wer wegbleibt, verliert den Platz, der Gastgeber den Raum, und wer danach zurückkommt, erfährt es
  warteraum: async () => {
    const r = {}, raum = async (o = {}) => { const a = await user(), b = await user(); a.emit('create_room', { type: 'unranked', ...o }); await until(() => a.rj); const id = a.rj.id, room = P.rooms.get(id); b.emit('join_room', { roomId: id }); await until(() => room.players.length === 2); return { a, b, id, room, sitzt: () => room.players.map(p => p.userId) }; };
    for (const [art, o] of [['duell', {}], ['skilltest', { skillTest: {} }]]) {
      const g = await raum(o); await g.a.off(); await g.b.off(); const halten = g.room.players.length; for (const u of [g.a, g.b]) await u.connect(); await sleep(900);
      r[art] = [halten, g.room.players.length, g.room.hostId === g.a.id, g.room.players.every(p => p.socketId), [g.a, g.b].every(u => u.rj.wieder)];
    }
    let g = await raum(); await g.b.off(); g.a.emit('start_game', { roomId: g.id }); await until(() => g.a.has('join_error')); const gesperrt = !g.room.gameState; await until(() => g.room.players.length === 1, 3000); let v = g.b.ev.length; await g.b.connect(); g.b.emit('room_sync', { roomId: g.id }); await sleep(80); r.platzWeg = [gesperrt, g.room.players.length, g.b.has('room_gone', v)];
    g = await raum(); await g.a.off(); await until(() => !P.rooms.has(g.id), 3000); v = g.a.ev.length; await g.a.connect(); g.a.emit('room_sync', { roomId: g.id }); await sleep(80); r.raumWeg = [P.rooms.has(g.id), g.b.has('room_closed'), g.a.has('room_gone', v)];
    return r;
  },
  // Spieler-Passwort: auch beim Wechsel vom Zuschauerplatz; einmal richtig angegeben, nie wieder gefragt. „Switch to player" doppelt: ein Sitz. [gefragt, sitzt, falsch gemeldet, sitzt, sitzt mit Passwort, Sitze nach Doppelklick, danach ohne Passwort wieder]
  passwort: async () => {
    const a = await user(), b = await user(); a.emit('create_room', { type: 'unranked', playerPw: 'geheim', skillTest: {} }); await until(() => a.rj); const id = a.rj.id, room = P.rooms.get(id), da = () => room.players.filter(p => p.userId === b.id).length, r = [];
    b.emit('join_room', { roomId: id, asSpectator: true }); await sleep(60); b.emit('swap_to_player', { roomId: id }); await sleep(60); r.push(b.has('room_password'), da()); b.emit('swap_to_player', { roomId: id, password: 'falsch' }); await sleep(60); r.push(b.has('join_error'), da());
    b.emit('swap_to_player', { roomId: id, password: 'geheim' }); b.emit('swap_to_player', { roomId: id, password: 'geheim' }); await sleep(60); r.push(da()); b.emit('swap_to_spectator', { roomId: id }); b.emit('swap_to_spectator', { roomId: id }); await sleep(60); r.push(room.spectators.length); b.emit('swap_to_player', { roomId: id }); await sleep(60); r.push(da()); b.emit('leave_room', { roomId: id }); await sleep(40); b.emit('join_room', { roomId: id }); await sleep(60); return [...r, da()];
  },
  // Revanche: nur die beiden Spieler stimmen ab, und nur nach einem entschiedenen Satz; `leave_game` eines Zuschauers beendet nichts [Stimmen des Zuschauers, Stand im laufenden Satz, Raum steht]
  revancheSitz: async () => {
    const g = await partie(3), c = await user(); c.emit('join_room', { roomId: g.id, asSpectator: true }); await sleep(60); g.b.emit('surrender_game', { roomId: g.id }); await until(() => g.gs().result); for (const u of [c, g.b, g.a]) u.emit('request_rematch', { roomId: g.id }); await sleep(20); const stand = [...g.room.setScore];
    g.b.emit('surrender_match', { roomId: g.id }); await until(() => g.gs().result?.setOver); c.emit('request_rematch', { roomId: g.id }); c.emit('leave_game', { roomId: g.id }); await sleep(40); return [g.gs().rematchRequests.length, stand, P.rooms.has(g.id)];
  },
  // Ranked Skill Test: derselbe Elo-Schutz wie im Duell. Plätze 1–4; frei; 1 und 2 mit gleicher IP zählen nur gegen 3 und 4; Platz 4 ist ein Gast; alle dieselbe IP [Elo-Änderung je Platz, null = nicht gewertet]
  eloSkilltest: async () => {
    const r = {}, battle = require(R + 'skilltest/battle.js');
    for (const [k, ips, gast] of [['frei', 'abcd'], ['ip', 'aacd'], ['gast', 'abcd', 3], ['alle', 'aaaa']]) {
      const us = [await user(), await user(), await user(), await user()]; us.forEach((u, i) => P._userIp.set(u.id, ips[i])); if (gast) await P.db.run('UPDATE users SET is_guest = 1 WHERE id = ?', [us[gast].id]);
      const room = { id: 'elo-' + k, type: 'ranked', skillTest: {}, spectators: [], players: us.map(u => ({ userId: u.id, username: u.name })), gameState: { players: us.map(u => ({ userId: u.id, username: u.name })), skillTest: { round: 1, eliminated: [3, 2, 1], eliminatedRound: {}, eliminatedGroup: {} } } };
      await battle.finishGame(room, 0, 'test', { ...P.skillTestHost, eloTisch: P.skillTestHost.eloTisch, sendGameState() {}, sendSpectatorGameState() {}, sanitizeRoom: () => ({}), getRoomList: () => [] });
      r[k] = us.map(u => { const e = (room.gameState.result.eloChanges || []).find(x => x.username === u.name); return e ? e.newElo - e.oldElo : null; });
    }
    return r;
  },
  // Kaputte Nachrichten: kein Handler wirft; nach Spielende und mit Text statt Zahl geschieht nichts; eine Pflicht-Zielwahl nimmt weder nichts noch erfundene Ziele an
  nachrichten: async () => {
    const g = await partie(1), e = g.room.engine, pi = g.gs().activePlayer, u = [g.a, g.b].find(x => x.id === g.gs().players[pi].userId); g.gs().firstTurnProtectedPlayer = null; errs.length = 0;
    for (const [ev, d] of [['reorder_hand', { roomId: g.id }], ['chat_message', { roomId: g.id, text: 5 }], ['play_creature', []], ['emote'], ['st_add_cpu'], ['st_start', 'x'], ['dm_history', { peer: { toString: 1 } }], ['play_creature', { roomId: g.id, cardName: 1, heroIdx: 0 }]]) u.emit(ev, d); await sleep(100);
    let v = 'offen'; e.promptEffectTarget(pi, e.getControlledHeroTargets(1 - pi), { title: 'X', maxTotal: 1, minRequired: 1, cancellable: false, _skipRedirectCheck: true, _skipSurpriseCheck: true, _skipPostTargetReactions: true }).then(y => { v = y; }); await until(() => g.gs().potionTargeting);
    for (const selectedIds of [[], ['gibts-nicht'], null]) u.emit('confirm_potion', { roomId: g.id, selectedIds }); await sleep(80); const offen = v; u.emit('confirm_potion', { roomId: g.id, selectedIds: [`hero-${1 - pi}-0`] }); await until(() => v !== 'offen');
    const geworfen = errs.splice(0); g.b.emit('surrender_game', { roomId: g.id }); await until(() => g.gs().result); const ph = g.gs().currentPhase; u.emit('advance_phase', { roomId: g.id, targetPhase: 5 }); await sleep(80); return [geworfen.map(x => x.slice(0, 200)), offen, v[0] === `hero-${1 - pi}-0`, g.gs().currentPhase === ph];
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
    alle.splice(0).forEach(u => u.ws.close()); await sleep(50);
  }
  out('ERGEBNIS ' + JSON.stringify(erg)); process.exit(0);
})();
