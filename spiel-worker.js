'use strict';
// ═══════════════════════════════════════════════════════════════════
//  SPIEL-WORKER: CPU-Partien in eigenen Threads (5.12.2026)
//
//  WARUM: Die CPU-KI (Suche, Stellungsbewertung) rechnete im selben
//  Thread wie alle Sockets. Gemessen (netbench + CPU-Profil): rund zwei
//  Drittel der Rechenzeit des Servers gehen an die KI, Regel-Engine
//  und Zustandsversand sind klein. Schon drei gleichzeitige CPU-Partien
//  liessen ALLE Spieler (auch PvP) ruckeln, waehrend drei der vier
//  Kerne der Maschine nichts taten.
//
//  WIE: Jeder Spiel-Worker ist ein Worker-Thread, der `server.js` ein
//  zweites Mal laedt — im Worker-Modus: ohne HTTP-Port, ohne eigene
//  Datenbankverbindung, ohne Wartungs-Timer. Statt socket.io bekommt er
//  ein nachgebautes `io` (`fakeIo`) mit nachgebauten Sockets. Der
//  Hauptthread leitet die Socket-Ereignisse der Spieler, deren
//  CPU-Partie in einem Worker laeuft, dorthin weiter; alles, was der
//  Worker sendet (emit, join/leave, disconnect, Acks), fuehrt der
//  Hauptthread auf den echten Sockets aus. Die Spiel-Handler in
//  server.js bleiben dadurch UNVERAENDERT — sie laufen im Worker genau
//  so wie bisher im Hauptthread.
//
//  Datenbank: Der Worker schickt jede Abfrage an den Hauptthread, der
//  sie ueber SEINE Verbindung ausfuehrt (`db`-Nachrichten). So bleibt
//  es bei einer einzigen SQLite-Verbindung; eine zweite haette sich mit
//  der ersten um die Schreibsperre gestritten (busy_timeout = 0,
//  im Belastungstest verhungerten einzelne Anweisungen).
//
//  Was im Worker laeuft: CPU-Partien und Kampagnen-Duelle
//  (`START_EREIGNISSE`). Tutorials, Puzzles, PvP, Cube, Skill Test,
//  Freunde/DMs, Shop und Menues bleiben im Hauptthread.
//
//  Schalter: PP_SPIEL_WORKER=<Anzahl> (Vorgabe 2; 0 = aus, alles wie
//  frueher im Hauptthread). Speicher: jeder Worker hat seinen eigenen
//  V8-Heap, begrenzt per `resourceLimits` auf PP_SPIEL_WORKER_HEAP_MB
//  (Vorgabe siehe `WORKER_HEAP_MB`). Alle Threads teilen sich EINEN
//  Prozess und damit die Speichergrenze der systemd-Slice (MemoryMax):
//  ohne eigenes Limit erbte jeder Worker das `--max-old-space-size` aus
//  NODE_OPTIONS (live 2560) — drei Heaps zu je 2,5 GB in einer 3-GB-Slice.
//  Achtung (Node 22, gemessen 5.12.2026): ein gesetztes
//  `--max-old-space-size` UEBERSTEUERT `resourceLimits`; deshalb wird das
//  Flag vor dem Start der Worker auf 0 (= „nicht gesetzt") gestellt. Der
//  bereits laufende Hauptthread behaelt sein Limit. `heap_size_limit` im
//  Worker meldet dann die Worker-Grenze, die Heap-Waechter der Engine
//  (`_engine.js`, `_cpu.js`) rechnen also je Worker richtig. Laeuft ein
//  Worker trotzdem voll, endet er mit ERR_WORKER_OUT_OF_MEMORY: seine
//  Partien bekommen `room_closed`, der Prozess (PvP, Menues) lebt weiter.
//  Startet kein Worker oder stirbt einer, faellt das Routing auf den
//  Hauptthread zurueck (neue Partien); laufende Partien eines
//  gestorbenen Workers enden mit `room_closed`.
// ═══════════════════════════════════════════════════════════════════
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const EventEmitter = require('events');
const path = require('path');

const istWorker = () => !isMainThread && !!(workerData && workerData.ppSpielWorker);

// ── Nutzlasten ────────────────────────────────────────────────────
// socket.io schickt JSON. Damit der Client exakt dasselbe bekommt wie
// bisher (toJSON, weggelassene Funktionen/undefined), packt der Worker
// die Argumente als JSON — bis auf Binaerdaten (Buffer), die socket.io
// als Anhang verschickt: die gehen per structured clone.
function packen(args) {
  let binaer = false;
  let json;
  try {
    json = JSON.stringify(args, (k, v) => {
      if (v && typeof v === 'object' && v.type === 'Buffer' && Array.isArray(v.data)) binaer = true;
      return v;
    });
  } catch (e) { binaer = true; }
  if (!binaer) return { json };
  try { return { roh: args }; } catch { return { json: '[]' }; }
}
function auspacken(p) {
  if (!p) return [];
  if (typeof p.json === 'string') return JSON.parse(p.json);
  return p.roh || [];
}

// ═══════════════════════════════════════════════════════════════════
//  WORKER-SEITE
// ═══════════════════════════════════════════════════════════════════
const _sockets = new Map();          // sid -> FakeSocket
const _verbindungsListener = [];
const _warteschlange = [];
const _dbWartend = new Map();
let _dbNr = 0, _bereit = false, _hooks = {}, _letzterStand = '';

function post(msg) {
  try { parentPort.postMessage(msg); }
  catch (e) { console.error('[spiel-worker] Nachricht nicht sendbar:', msg && msg.t, msg && msg.ev, e.message); }
}
function senden(kopf, ev, args) { post({ ...kopf, ev, daten: packen(args) }); }

class FakeSocket extends EventEmitter {
  constructor(sid, info) {
    super();
    this.setMaxListeners(0);
    this.id = sid;
    this.data = {};
    this.connected = true;
    this.disconnected = false;
    this.handshake = {
      address: info.ip || 'unknown',
      headers: info.xff ? { 'x-forwarded-for': info.xff } : {},
      query: {}, auth: {}, time: new Date().toString(), issued: Date.now(),
    };
    this.rooms = new Set([sid]);
    this._any = [];
    this._mw = [];
  }
  // Senden an den echten Client (ueber den Hauptthread).
  emit(ev, ...args) {
    if (!this.connected) return false;
    senden({ t: 'emit', ziel: this.id }, ev, args);
    return true;
  }
  join(raeume) {
    for (const r of [].concat(raeume)) {
      if (this.rooms.has(r)) continue;
      this.rooms.add(r);
      post({ t: 'join', sid: this.id, raum: r });
    }
  }
  leave(r) { if (this.rooms.delete(r)) post({ t: 'leave', sid: this.id, raum: r }); }
  to(raum) { return { emit: (ev, ...a) => { senden({ t: 'emit', ziel: raum, ausser: this.id }, ev, a); return true; } }; }
  use(fn) { this._mw.push(fn); return this; }
  onAny(fn) { this._any.push(fn); return this; }
  prependAny(fn) { this._any.unshift(fn); return this; }
  offAny(fn) { this._any = fn ? this._any.filter(f => f !== fn) : []; return this; }
  disconnect() {
    if (!this.connected) return this;
    post({ t: 'trenne', sid: this.id });
    this._abbau('server namespace disconnect');
    return this;
  }
  // Eingehendes Ereignis — Reihenfolge wie socket.io 4: onAny, Middleware, dann (nextTick) die Handler.
  _eingang(ev, args) {
    if (!this.connected) return;
    for (const f of this._any.slice()) {
      try { f.call(this, ev, ...args); } catch (e) { console.error('[spiel-worker] onAny:', e && e.stack || e); }
    }
    const paket = [ev, ...args];
    let i = 0;
    const weiter = (err) => {
      if (err) return;
      if (i < this._mw.length) { const fn = this._mw[i++]; fn(paket, weiter); return; }
      process.nextTick(() => { if (this.connected) EventEmitter.prototype.emit.apply(this, paket); });
    };
    weiter();
  }
  _abbau(grund) {
    if (!this.connected) return;
    EventEmitter.prototype.emit.call(this, 'disconnecting', grund);
    this.connected = false;
    this.disconnected = true;
    this.rooms.clear();
    _sockets.delete(this.id);
    EventEmitter.prototype.emit.call(this, 'disconnect', grund);
  }
}

/** Ersatz fuer das socket.io-`Server`-Objekt im Worker (nur die Teile, die server.js und die Engine benutzen). */
function fakeIo() {
  const an = (ziel) => ({ emit: (ev, ...a) => { senden({ t: 'emit', ziel }, ev, a); return true; } });
  return {
    on(ev, fn) { if (ev === 'connection' || ev === 'connect') _verbindungsListener.push(fn); return this; },
    use() { return this; },
    to: an,
    in: an,
    emit(ev, ...a) {
      // Die Raumliste baut der Hauptthread aus allen Threads zusammen — die des Workers allein wuerde die der anderen ueberschreiben.
      if (ev === 'rooms') { standMelden(true); return true; }
      senden({ t: 'emit_alle' }, ev, a);
      return true;
    },
    sockets: { sockets: _sockets },
    engine: { on() {}, clientsCount: 0 },
  };
}

function fehlerAus(f) {
  const e = new Error(f && f.message || 'db-Fehler');
  if (f) { if (f.code) e.code = f.code; if (f.rawCode != null) e.rawCode = f.rawCode; }
  return e;
}
function dbRufen(op, a) {
  return new Promise((res, rej) => {
    const id = ++_dbNr;
    _dbWartend.set(id, { res, rej });
    post({ t: 'db', id, op, a });
  });
}
/** Gleiche Schnittstelle wie db.js — ausgefuehrt im Hauptthread. */
function dbProxy() {
  const tx = (txId) => ({
    run: (sql, args = []) => dbRufen('tx_run', [txId, sql, args]),
    get: (sql, args = []) => dbRufen('tx_get', [txId, sql, args]),
    all: (sql, args = []) => dbRufen('tx_all', [txId, sql, args]),
  });
  return {
    run: (sql, args = []) => dbRufen('run', [sql, args]),
    get: (sql, args = []) => dbRufen('get', [sql, args]),
    all: (sql, args = []) => dbRufen('all', [sql, args]),
    execute: (sql) => dbRufen('execute', [sql]),
    async transaction(fn) {
      const txId = await dbRufen('tx_beginn', []);
      try {
        await fn(tx(txId));
        await dbRufen('tx_commit', [txId]);
      } catch (err) {
        await dbRufen('tx_rollback', [txId]).catch(() => {});
        throw err;
      }
    },
    client: null,
    isRemote: false,
  };
}

function verarbeite(msg) {
  switch (msg.t) {
    case 'verbinden': {
      if (_sockets.has(msg.sid)) return;
      const s = new FakeSocket(msg.sid, msg);
      _sockets.set(msg.sid, s);
      if (msg.token && msg.session && _hooks.sitzungSetzen) _hooks.sitzungSetzen(msg.token, msg.session);
      if (msg.uhr && msg.session && _hooks.uhrSetzen) _hooks.uhrSetzen(msg.session.userId, msg.uhr);
      for (const f of _verbindungsListener) {
        try { f(s); } catch (e) { console.error('[spiel-worker] connection-Handler:', e && e.stack || e); }
      }
      return;
    }
    case 'ereignis': {
      const s = _sockets.get(msg.sid);
      if (!s) return;
      const args = auspacken(msg.daten);
      if (msg.ackId != null) args.push((...a) => senden({ t: 'ack', ackId: msg.ackId }, null, a));
      s._eingang(msg.ev, args);
      return;
    }
    case 'trennen': {
      const s = _sockets.get(msg.sid);
      if (s) s._abbau(msg.grund || 'transport close');
      return;
    }
    default:
      console.warn('[spiel-worker] unbekannte Nachricht:', msg && msg.t);
  }
}

/** Ganz oben in server.js aufrufen: setzt den db-Proxy ein, BEVOR irgendein Modul `./db` laedt. */
function workerVorbereiten() {
  const Module = require('module');
  const dbPfad = require.resolve('./db');
  const m = new Module(dbPfad, module);
  m.filename = dbPfad;
  m.loaded = true;
  m.exports = dbProxy();
  require.cache[dbPfad] = m;

  // Protokollzeilen kenntlich machen (alle Threads schreiben in dasselbe Journal).
  const kennung = `[w${workerData.nr}]`;
  for (const k of ['log', 'info', 'warn', 'error', 'debug']) {
    const orig = console[k].bind(console);
    console[k] = (...a) => orig(kennung, ...a);
  }

  parentPort.on('message', (msg) => {
    if (msg && msg.t === 'db_antwort') {
      const w = _dbWartend.get(msg.id);
      if (!w) return;
      _dbWartend.delete(msg.id);
      if (msg.ok) w.res(msg.wert); else w.rej(fehlerAus(msg.fehler));
      return;
    }
    if (!_bereit) { _warteschlange.push(msg); return; }
    verarbeite(msg);
  });
}

/** Am Ende von server.js (Worker-Modus): ab jetzt Verbindungen annehmen. */
function bereit(hooks) {
  _hooks = hooks || {};
  _bereit = true;
  while (_warteschlange.length) verarbeite(_warteschlange.shift());
  post({ t: 'bereit' });
  const t = setInterval(() => standMelden(false), 2000);
  if (t.unref) t.unref();
}

/** Zahlen und Raumliste dieses Workers an den Hauptthread. */
function standMelden(sofort) {
  if (!_hooks.stand) return;
  let st;
  try { st = _hooks.stand(); } catch (e) { console.error('[spiel-worker] Stand:', e.message); return; }
  const roh = JSON.stringify(st);
  if (!sofort && roh === _letzterStand) return;
  _letzterStand = roh;
  post({ t: 'stand', json: roh });
}

/** activeGames des Workers spiegeln: wer hier spielt, gilt auch im Hauptthread als „im Spiel". */
function beobachteAktiv(map) {
  const setzen = map.set.bind(map);
  const loeschen = map.delete.bind(map);
  let standTimer = null;
  const standBald = () => { if (!standTimer) standTimer = setTimeout(() => { standTimer = null; standMelden(true); }, 100); };   // Lastverteilung frisch halten
  map.set = (k, v) => { setzen(k, v); post({ t: 'aktiv', uid: k, raum: v }); standBald(); return map; };
  map.delete = (k) => {
    const v = map.get(k);
    const r = loeschen(k);
    if (r) { post({ t: 'inaktiv', uid: k, raum: v }); standBald(); }
    return r;
  };
}

/** Funnel-Zaehler im Hauptthread fuehren (dort kennt er Quelle/Geraet der Sitzung). */
function funnelProxy() {
  return {
    record(ev, o = {}) { post({ t: 'funnel', ev, o: { userId: o.userId || null, n: o.n || 0, once: !!o.once } }); return Promise.resolve(); },
    remember() {},
    forget() {},
  };
}

/** Ereignis an ALLE Verbindungen eines Spielers (auch an Tabs, die nie im Worker waren). */
function anUser(uid, ev, payload) { senden({ t: 'an_user', uid }, ev, [payload]); }

// ═══════════════════════════════════════════════════════════════════
//  HAUPTTHREAD-SEITE
// ═══════════════════════════════════════════════════════════════════
// Ereignisse, die IMMER der Hauptthread bearbeitet, auch waehrend der
// Spieler eine Worker-Partie hat (Menues, Lobby, Cube, Puzzles/Tutorials
// — die starten neue Raeume im Hauptthread und lehnen dort mit „Already in
// a game" ab). Freundes-/DM- und Skill-Test-Ereignisse werden zusaetzlich
// automatisch erkannt (`hauptEreignisseMerken`).
const HAUPT_EREIGNISSE = new Set([
  'auth', 'disconnect', 'client_clock', 'get_rooms', 'refresh_identity', 'create_room', 'spectate_lookup',
  'start_cube_draft', 'cube_promote_player', 'cube_draft_pick', 'cube_surrender_match', 'cube_spectate_match',
  'cube_draft_ready', 'cube_draft_vote_kick', 'get_puzzles', 'get_tutorials', 'export_puzzle',
  'start_puzzle', 'start_puzzle_attempt', 'start_tutorial_attempt',
]);
// Ereignisse, die eine NEUE Worker-Partie anlegen.
const START_EREIGNISSE = new Set(['start_cpu_battle', 'start_campaign_duel']);
// Ereignisse, die nur ueber ihren Raum zugeordnet werden (Beitritt als Zuschauer): ein Spieler mit Worker-Partie,
// der einem Raum im Hauptthread beitreten will, bekommt die Antwort des Hauptthreads.
const NUR_PER_RAUM = new Set(['join_room']);

// Heap-Grenze je Worker in MB. Gemessen 5.12.2026: ~40 MB je laufender CPU-Partie, 4 Partien je Worker → ~170 MB Spitze.
// 1024 MB tragen die Obergrenze (PP_MAX_CPU_GAMES 30, also ~15 je Worker), bevor die Heap-Waechter (60 % used) bremsen;
// zwei Worker plus Hauptthread (der ohne CPU-Partien wenig braucht) bleiben in der Slice (MemoryMax 3G).
// PP_SPIEL_WORKER_HEAP_MB ueberschreibt; /api/health zeigt je Worker `heap` (aktuell, Spitze, Grenze).
const WORKER_HEAP_MB = Math.max(128, parseInt(process.env.PP_SPIEL_WORKER_HEAP_MB || '', 10) || 1024);

function starteSpielWorker({ anzahl, serverDatei, io, db, hooks }) {
  // Siehe Kopf: sonst uebersteuert ein --max-old-space-size aus NODE_OPTIONS das resourceLimits der Worker.
  try { require('v8').setFlagsFromString('--max-old-space-size=0'); } catch { /* egal: dann gilt das geerbte Limit */ }
  // Ab jetzt steckt im Prozess-RSS der Speicher mehrerer Threads: die RSS-Schwelle der Engine-Heap-Waechter gilt hier nicht mehr (`_engine.js`, `rssGeteilt`).
  globalThis.__ppRssGeteilt = true;
  const workers = [];                // { id, w, bereit, stand, lebend }
  const orte = new Map();            // userId -> { wid, raum }
  const vorlaeufig = new Map();      // userId -> { wid, bis }  (Start weitergeleitet, Partie noch nicht gemeldet)
  const raumOrt = new Map();         // roomId -> wid
  const offeneAcks = new Map();
  const txe = new Map();
  let ackNr = 0, txNr = 0, beenden = false;

  const istHauptEreignis = (socket, ev) => HAUPT_EREIGNISSE.has(ev) || ev.startsWith('debug_')
    || !!(socket.data.ppHaupt && socket.data.ppHaupt.has(ev));

  function dbAusfuehren(w, msg) {
    const { op, a } = msg;
    const antworten = (ok, wert, fehler) => {
      if (!w.lebend) return;
      try { w.w.postMessage({ t: 'db_antwort', id: msg.id, ok, wert, fehler }); }
      catch (e) { w.w.postMessage({ t: 'db_antwort', id: msg.id, ok: false, fehler: { message: 'Antwort nicht uebertragbar: ' + e.message } }); }
    };
    const fehler = (e) => antworten(false, undefined, { message: e && e.message, code: e && e.code, rawCode: e && e.rawCode });
    const nurZahlen = (r) => ({ rowsAffected: r.rowsAffected, lastInsertRowid: r.lastInsertRowid });
    let p;
    switch (op) {
      case 'run': p = db.run(a[0], a[1]); break;
      case 'get': p = db.get(a[0], a[1]); break;
      case 'all': p = db.all(a[0], a[1]); break;
      case 'execute': p = db.execute(a[0]); break;
      case 'tx_beginn': {
        // Gleiche Mechanik wie db.transaction, nur ueber Nachrichten gestreckt.
        p = db.client.transaction('write').then(tx => { const id = ++txNr; txe.set(id, { tx, wid: w.id }); return id; });
        break;
      }
      case 'tx_run': case 'tx_get': case 'tx_all': {
        const e = txe.get(a[0]);
        if (!e) { p = Promise.reject(new Error('Transaktion unbekannt')); break; }
        p = e.tx.execute({ sql: a[1], args: a[2] || [] }).then(r => op === 'tx_run' ? nurZahlen(r) : op === 'tx_get' ? (r.rows[0] || undefined) : r.rows);
        break;
      }
      case 'tx_commit': case 'tx_rollback': {
        const e = txe.get(a[0]);
        txe.delete(a[0]);
        p = e ? (op === 'tx_commit' ? e.tx.commit() : e.tx.rollback()).then(() => null) : Promise.resolve(null);
        break;
      }
      default: p = Promise.reject(new Error('unbekannte db-Operation ' + op));
    }
    p.then(wert => antworten(true, wert), fehler);
  }

  function nachricht(w, msg) {
    switch (msg.t) {
      case 'bereit':
        w.bereit = true;
        console.log(`[spiel-worker] w${w.id} bereit`);
        return;
      case 'emit': {
        let op = io.to(msg.ziel);
        if (msg.ausser) op = op.except(msg.ausser);
        op.emit(msg.ev, ...auspacken(msg.daten));
        return;
      }
      case 'emit_alle': io.emit(msg.ev, ...auspacken(msg.daten)); return;
      case 'join': {
        const s = io.sockets.sockets.get(msg.sid);
        if (s) s.join(msg.raum);
        if (typeof msg.raum === 'string' && msg.raum.startsWith('room:')) raumOrt.set(msg.raum.slice(5), w.id);
        return;
      }
      case 'leave': { const s = io.sockets.sockets.get(msg.sid); if (s) s.leave(msg.raum); return; }
      case 'trenne': { const s = io.sockets.sockets.get(msg.sid); if (s) s.disconnect(true); return; }
      case 'ack': {
        const cb = offeneAcks.get(msg.ackId);
        offeneAcks.delete(msg.ackId);
        if (cb) { try { cb(...auspacken(msg.daten)); } catch (e) { console.error('[spiel-worker] Ack:', e.message); } }
        return;
      }
      case 'aktiv':
        orte.set(msg.uid, { wid: w.id, raum: msg.raum });
        vorlaeufig.delete(msg.uid);
        if (msg.raum) raumOrt.set(msg.raum, w.id);
        hooks.aktiv(msg.uid, msg.raum);
        return;
      case 'inaktiv': {
        const o = orte.get(msg.uid);
        if (o && o.wid === w.id) orte.delete(msg.uid);
        hooks.inaktiv(msg.uid, msg.raum);
        return;
      }
      case 'stand': {
        let st;
        try { st = JSON.parse(msg.json); } catch { return; }
        const alt = JSON.stringify(w.stand.raeume);
        w.stand = { cpu: st.cpu || 0, solo: st.solo || 0, raeume: Array.isArray(st.raeume) ? st.raeume : [] };
        for (const r of w.stand.raeume) if (r && r.id) raumOrt.set(r.id, w.id);
        if (JSON.stringify(w.stand.raeume) !== alt) hooks.raeumeGeaendert();
        return;
      }
      case 'db': dbAusfuehren(w, msg); return;
      case 'funnel': hooks.funnel(msg.ev, msg.o || {}); return;
      case 'an_user': hooks.anUser(msg.uid, msg.ev, auspacken(msg.daten)[0]); return;
      default: console.warn('[spiel-worker] unbekannte Nachricht aus w' + w.id + ':', msg && msg.t);
    }
  }

  function workerWeg(w, grund) {
    if (!w.lebend) return;
    w.lebend = false;
    w.bereit = false;
    console.error(`[spiel-worker] w${w.id} beendet (${grund}) — laufende Partien dort sind verloren`);
    for (const [uid, o] of [...orte]) {
      if (o.wid !== w.id) continue;
      orte.delete(uid);
      try { hooks.workerWeg(uid, o.raum); } catch (e) { console.error('[spiel-worker] Aufraeumen:', e.message); }
    }
    for (const [uid, v] of [...vorlaeufig]) if (v.wid === w.id) vorlaeufig.delete(uid);
    for (const [rid, wid] of [...raumOrt]) if (wid === w.id) raumOrt.delete(rid);
    for (const [id, e] of [...txe]) if (e.wid === w.id) { txe.delete(id); e.tx.rollback().catch(() => {}); }
    for (const s of io.sockets.sockets.values()) if (s.data.ppWorker) s.data.ppWorker.delete(w.id);
    w.stand = { cpu: 0, solo: 0, raeume: [] };
    hooks.raeumeGeaendert();
    if (!beenden) setTimeout(() => starte(w.id), 5000).unref?.();
  }

  function starte(id) {
    const w = { id, w: null, bereit: false, lebend: true, stand: { cpu: 0, solo: 0, raeume: [] }, heap: null };
    workers[id] = w;
    w.w = new Worker(serverDatei, { workerData: { ppSpielWorker: true, nr: id }, resourceLimits: { maxOldGenerationSizeMb: WORKER_HEAP_MB } });
    w.w.on('message', (msg) => { try { nachricht(w, msg); } catch (e) { console.error('[spiel-worker] Nachricht', msg && msg.t, e && e.stack || e); } });
    w.w.on('error', (e) => { console.error(`[spiel-worker] w${id} Fehler:`, e && e.stack || e); workerWeg(w, 'Fehler: ' + (e && e.message)); });
    w.w.on('exit', (code) => workerWeg(w, 'Exit ' + code));
  }

  // Heap je Worker fuer /api/health (aktuell, Spitze seit Start, Grenze), alle 5 s.
  function heapMessen(w) {
    if (!w || !w.lebend || !w.w || typeof w.w.getHeapStatistics !== 'function') return;
    w.w.getHeapStatistics().then((h) => {
      const mb = (x) => Math.round(x / 1048576);
      const spitze = Math.max(w.heap ? w.heap.spitzeMb : 0, mb(h.used_heap_size));
      w.heap = { mb: mb(h.used_heap_size), spitzeMb: spitze, grenzeMb: mb(h.heap_size_limit) };
    }).catch(() => {});
  }

  for (let i = 0; i < anzahl; i++) starte(i);
  setInterval(() => { for (const w of workers) heapMessen(w); }, 5000).unref();
  const beendenAlle = () => { beenden = true; for (const w of workers) if (w && w.w) w.w.terminate().catch(() => {}); };
  process.once('exit', beendenAlle);

  const lebendig = (wid) => { const w = workers[wid]; return !!(w && w.lebend && w.bereit); };

  /** Bereiter Worker mit den wenigsten Partien — gemeldete plus gerade erst hingeschickte (der Stand kommt nur alle 2 s). */
  function waehle() {
    const jetzt = Date.now();
    const unterwegs = new Map();
    for (const v of vorlaeufig.values()) if (v.bis > jetzt) unterwegs.set(v.wid, (unterwegs.get(v.wid) || 0) + 1);
    let best = null, bestLast = Infinity;
    for (const w of workers) {
      if (!w || !w.lebend || !w.bereit) continue;
      const last = w.stand.solo + (unterwegs.get(w.id) || 0);
      if (last < bestLast) { best = w; bestLast = last; }
    }
    return best ? best.id : null;
  }

  function workerVonUser(uid) {
    const o = orte.get(uid);
    if (o && lebendig(o.wid)) return o.wid;
    const v = vorlaeufig.get(uid);
    if (v && v.bis > Date.now() && lebendig(v.wid)) return v.wid;
    return null;
  }

  return {
    /**
     * Wohin gehoert dieses Ereignis? Worker-Nummer oder null (Hauptthread).
     * `hauptSpiel(uid)`: hat der Spieler eine Partie im HAUPTthread (dann bleibt alles dort)?
     */
    ziel(socket, user, ev, nutzlast, hauptSpiel) {
      if (!user || istHauptEreignis(socket, ev)) return null;
      const uid = user.userId;
      const rid = nutzlast && typeof nutzlast === 'object' ? nutzlast.roomId : null;
      const perRaum = rid && raumOrt.has(rid) && lebendig(raumOrt.get(rid)) ? raumOrt.get(rid) : null;
      if (NUR_PER_RAUM.has(ev)) return perRaum;
      const eigen = workerVonUser(uid);
      if (eigen != null) return eigen;
      if (perRaum != null) return perRaum;
      if (START_EREIGNISSE.has(ev) && !hauptSpiel(uid)) {
        const wid = waehle();
        if (wid != null) vorlaeufig.set(uid, { wid, bis: Date.now() + 15000 });
        return wid;
      }
      return null;
    },
    /** Ereignis an den Worker; beim ersten Mal den Socket dort anmelden (inkl. stiller Wiederholung von `auth`). */
    weiterleiten(socket, wid, ev, args) {
      const w = workers[wid];
      if (!w || !w.lebend) return;
      if (!socket.data.ppWorker) socket.data.ppWorker = new Set();
      if (!socket.data.ppWorker.has(wid)) {
        socket.data.ppWorker.add(wid);
        const sitzung = hooks.sitzungVon(socket);
        w.w.postMessage({
          t: 'verbinden', sid: socket.id,
          ip: socket.handshake && socket.handshake.address,
          xff: socket.handshake && socket.handshake.headers && socket.handshake.headers['x-forwarded-for'],
          token: sitzung && sitzung.token, session: sitzung && sitzung.session, uhr: sitzung && sitzung.uhr,
        });
        if (ev !== 'auth' && sitzung && sitzung.token) {
          w.w.postMessage({ t: 'ereignis', sid: socket.id, ev: 'auth', daten: packen([sitzung.token]) });
        }
      }
      let ackId = null;
      if (args.length && typeof args[args.length - 1] === 'function') {
        ackId = ++ackNr;
        offeneAcks.set(ackId, args[args.length - 1]);
        setTimeout(() => offeneAcks.delete(ackId), 60000).unref?.();
        args = args.slice(0, -1);
      }
      w.w.postMessage({ t: 'ereignis', sid: socket.id, ev, daten: packen(args), ackId });
    },
    /** Nach erfolgreicher Anmeldung: hat der Spieler eine laufende Worker-Partie, holt der Worker ihn zurueck (Reconnect). */
    nachAuth(socket, user) {
      const wid = user ? workerVonUser(user.userId) : null;
      if (wid != null) this.weiterleiten(socket, wid, 'auth', [hooks.sitzungVon(socket).token]);
    },
    /** Uhr des Clients zusaetzlich an alle Worker, bei denen der Socket angemeldet ist. */
    anAlleAngemeldeten(socket, ev, args) {
      for (const wid of socket.data.ppWorker || []) {
        const w = workers[wid];
        if (w && w.lebend) w.w.postMessage({ t: 'ereignis', sid: socket.id, ev, daten: packen(args) });
      }
    },
    trennen(socket, grund) {
      for (const wid of socket.data.ppWorker || []) {
        const w = workers[wid];
        if (w && w.lebend) w.w.postMessage({ t: 'trennen', sid: socket.id, grund });
      }
      if (socket.data.ppWorker) socket.data.ppWorker.clear();
    },
    /** Ereignisse merken, die `fn` (z. B. social.onConnection) am Socket anmeldet — die bleiben im Hauptthread. */
    hauptEreignisseMerken(socket, fn) {
      const vor = new Set(socket.eventNames());
      try { return fn(); } finally {
        if (!socket.data.ppHaupt) socket.data.ppHaupt = new Set();
        for (const e of socket.eventNames()) if (!vor.has(e)) socket.data.ppHaupt.add(e);
      }
    },
    istWorkerRaum: (rid) => raumOrt.has(rid),
    raeume: () => workers.flatMap(w => (w && w.lebend ? w.stand.raeume : [])),
    zaehler: () => workers.reduce((z, w) => (w && w.lebend ? { cpu: z.cpu + w.stand.cpu, solo: z.solo + w.stand.solo } : z), { cpu: 0, solo: 0 }),
    info: () => workers.map(w => w && { id: w.id, bereit: w.bereit, lebend: w.lebend, cpu: w.stand.cpu, solo: w.stand.solo, heap: w.heap }),
    bereitAnzahl: () => workers.filter(w => w && w.lebend && w.bereit).length,
  };
}

module.exports = {
  istWorker, workerVorbereiten, fakeIo, bereit, beobachteAktiv, funnelProxy, anUser, standMelden,
  starteSpielWorker, HAUPT_EREIGNISSE, START_EREIGNISSE,
  _intern: { packen, auspacken, FakeSocket },
};
