'use strict';
/**
 * Roboter-Umfrage – abhängigkeitsfreier Server (nur Node ≥ 18).
 *
 *   node server.js                (Port 3000)
 *   PORT=8080 ADMIN_TOKEN=geheim node server.js
 *
 * - liefert public/ aus und config/study.json als /study.json
 * - vergibt pro Teilnehmer eine ausbalancierte Zufallszuordnung (Block-Randomisierung)
 * - speichert jeden Zwischenstand append-only in data/events.jsonl (nichts geht verloren)
 * - Export (CSV/JSON) nur mit Admin-Token
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, 'public');
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, 'data');
// Standard: Master-Version = alle Sprachfassungen (config/study.json = de, config/study.en.json = en).
// STUDY_CONFIG=<datei> startet stattdessen nur diese eine Konfiguration.
const CONFIG_FILES = process.env.STUDY_CONFIG
  ? [path.resolve(process.env.STUDY_CONFIG)]
  : ['study.json', 'study.en.json'].map((f) => path.join(ROOT, 'config', f)).filter((f) => fs.existsSync(f));
const EVENTS_PATH = path.join(DATA_DIR, 'events.jsonl');
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0'; // hinter einem Proxy auf dem selben Rechner: 127.0.0.1
const TRUST_PROXY = process.env.TRUST_PROXY === '1'; // nur setzen, wenn ein eigener Reverse-Proxy (Caddy/nginx) davorsteht
const MAX_BODY = 256 * 1024;

fs.mkdirSync(DATA_DIR, { recursive: true });

// ---------------------------------------------------------------- Konfiguration
function loadConfigs() {
  const out = {};
  for (const f of CONFIG_FILES) {
    const c = JSON.parse(fs.readFileSync(f, 'utf8'));
    out[c.lang || 'de'] = c;
  }
  const list = Object.values(out);
  // Alle Sprachen müssen dieselben Roboter, Stimmen und Items (IDs) haben – sonst sind die Daten nicht vergleichbar
  const sig = (c) => JSON.stringify([c.robots.map((r) => r.id), c.voices.map((v) => v.id), c.robotItems.map((i) => [i.id, i.construct])]);
  if (list.some((c) => sig(c) !== sig(list[0]))) throw new Error('Die Sprachfassungen haben unterschiedliche Roboter/Stimmen/Item-IDs.');
  return out;
}
let CONFIGS = loadConfigs();
const primary = () => CONFIGS.de || Object.values(CONFIGS)[0];
let CONFIG = primary();
const labelOf = (lang, kind, id) => {
  const a = ((CONFIGS[lang] || CONFIG)[kind] || []).find((x) => x.id === id);
  return a ? a.label : '';
};
const reloadConfigs = () => {
  CONFIGS = loadConfigs(); // Texte gelten sofort; ID-Listen nur nach Neustart
  CONFIG = primary();
};

// ---------------------------------------------------------------- Admin-Token
function getAdminToken() {
  if (process.env.ADMIN_TOKEN) return process.env.ADMIN_TOKEN;
  const p = path.join(DATA_DIR, 'admin-token.txt');
  if (fs.existsSync(p)) return fs.readFileSync(p, 'utf8').trim();
  const t = crypto.randomBytes(12).toString('hex');
  fs.writeFileSync(p, t + '\n', { encoding: 'utf8', mode: 0o600 });
  return t;
}
const ADMIN_TOKEN = getAdminToken();

function tokenOk(given) {
  if (typeof given !== 'string') return false;
  const a = Buffer.from(given);
  const b = Buffer.from(ADMIN_TOKEN);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---------------------------------------------------------------- Zuordnung
function permutations(arr) {
  if (arr.length <= 1) return [arr.slice()];
  const out = [];
  arr.forEach((x, i) => {
    const rest = arr.slice(0, i).concat(arr.slice(i + 1));
    permutations(rest).forEach((p) => out.push([x].concat(p)));
  });
  return out;
}

/** Alle Zellen = (Reihenfolge der Roboter) × (Stimme je Roboter). Bei 3×3: 6 × 6 = 36. */
function buildCells(cfg) {
  const robotIds = cfg.robots.map((r) => r.id);
  const voiceIds = cfg.voices.map((v) => v.id);
  if (robotIds.length !== voiceIds.length) {
    throw new Error('Anzahl Roboter und Stimmen muss gleich sein (jeder Roboter bekommt eine eigene Stimme).');
  }
  const cells = [];
  for (const order of permutations(robotIds)) {
    for (const vp of permutations(voiceIds)) {
      const voiceByRobot = {};
      robotIds.forEach((rid, i) => (voiceByRobot[rid] = vp[i]));
      cells.push({
        key: order.join('>') + '|' + robotIds.map((r) => r + '=' + voiceByRobot[r]).join(','),
        robotOrder: order,
        voiceByRobot,
      });
    }
  }
  return cells;
}
let CELLS = buildCells(CONFIG);

// ---------------------------------------------------------------- Sitzungen
/** @type {Map<string, {sessionId:string, cellKey:string, assignedAt:string, state:object|null, completed:boolean}>} */
const sessions = new Map();

function loadEvents() {
  if (!fs.existsSync(EVENTS_PATH)) return;
  const lines = fs.readFileSync(EVENTS_PATH, 'utf8').split('\n');
  for (const line of lines) {
    if (!line.trim()) continue;
    try {
      applyEvent(JSON.parse(line));
    } catch (_) {
      /* defekte Zeile überspringen */
    }
  }
}

function applyEvent(ev) {
  if (ev.type === 'session') {
    sessions.set(ev.sessionId, {
      sessionId: ev.sessionId,
      cellKey: ev.cellKey,
      assignedAt: ev.t,
      state: null,
      completed: false,
    });
  } else if (ev.type === 'save') {
    const s = sessions.get(ev.sessionId);
    if (!s) return;
    s.state = ev.state;
    s.lastSavedAt = ev.t;
    if (ev.final) s.completed = true;
  }
}

function logEvent(ev) {
  applyEvent(ev);
  fs.appendFileSync(EVENTS_PATH, JSON.stringify(ev) + '\n', 'utf8');
}

function cellCounts() {
  const counts = new Map(CELLS.map((c) => [c.key, 0]));
  for (const s of sessions.values()) {
    if (counts.has(s.cellKey)) counts.set(s.cellKey, counts.get(s.cellKey) + 1);
  }
  return counts;
}

/** Block-Randomisierung: zufällig unter den bisher am seltensten vergebenen Zellen. */
function pickCell() {
  const counts = cellCounts();
  const min = Math.min(...counts.values());
  const candidates = CELLS.filter((c) => counts.get(c.key) === min);
  return candidates[crypto.randomInt(candidates.length)];
}

// ---------------------------------------------------------------- CSV-Export
function csvCell(v, sep) {
  if (v === null || v === undefined) return '';
  const s = String(v);
  return s.includes(sep) || /["\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function toCsv(rows, columns, sep) {
  const head = columns.map((c) => csvCell(c, sep)).join(sep);
  const body = rows.map((r) => columns.map((c) => csvCell(r[c], sep)).join(sep));
  return '﻿' + [head].concat(body).join('\r\n') + '\r\n';
}

function mean(nums) {
  const v = nums.filter((n) => typeof n === 'number' && !Number.isNaN(n));
  return v.length ? Math.round((v.reduce((a, b) => a + b, 0) / v.length) * 1000) / 1000 : '';
}

function sessionBase(s) {
  const st = s.state || {};
  return {
    session_id: s.sessionId,
    study_id: st.studyId || CONFIG.studyId,
    language: st.language || '',
    config_version: st.configVersion || '',
    placeholder_mode: st.placeholderMode ? 1 : 0,
    class_code: st.code || '',
    completed: s.completed ? 1 : 0,
    started_at: st.startedAt || s.assignedAt,
    completed_at: st.completedAt || '',
    duration_s: st.startedAt && st.completedAt ? Math.round((Date.parse(st.completedAt) - Date.parse(st.startedAt)) / 1000) : '',
    cell: s.cellKey,
    robot_order: (st.assignment && st.assignment.robotOrder || []).join('>'),
    audiocheck_heard: (st.audioCheck && st.audioCheck.heard) || '',
    audiocheck_attempts: (st.audioCheck && st.audioCheck.attempts) ?? '',
    audiocheck_error: st.audioCheck && st.audioCheck.playError ? 1 : 0,
    quiz_answer: st.quiz ? st.quiz.answer ?? '' : '',
    quiz_correct: st.quiz && st.quiz.correct !== null && st.quiz.correct !== undefined ? (st.quiz.correct ? 1 : 0) : '',
    quiz_options_order: st.quiz && st.quiz.order ? st.quiz.order.join('>') : '',
    quiz_rt_ms: st.quiz ? st.quiz.rtMs ?? '' : '',
    voice_order: ((st.assignment && st.assignment.robotOrder) || []).map((r) => st.assignment.voiceByRobot[r]).join('>'),
    sequence: ((st.assignment && st.assignment.robotOrder) || []).map((r) => r + '+' + st.assignment.voiceByRobot[r]).join('>'),
    offline_assignment: st.assignment && st.assignment.offline ? 1 : 0,
    viewport: st.device ? st.device.viewport : '',
    user_agent: st.device ? st.device.userAgent : '',
  };
}

/** Eine Zeile pro Teilnehmer × Roboter: Hauptdatei für die Auswertung. */
function buildTrialRows() {
  const cfg = CONFIG;
  const constructs = [...new Set(cfg.robotItems.map((i) => i.construct))];
  const rows = [];
  for (const s of sessions.values()) {
    const st = s.state;
    if (!st || !Array.isArray(st.trials)) continue;
    const base = sessionBase(s);
    const bg = {};
    Object.entries(st.background || {}).forEach(([k, v]) => (bg['bg_' + k] = v));
    const pre = {};
    Object.entries(st.pre || {}).forEach(([k, v]) => (pre['pre_' + k] = v));
    const post = {};
    Object.entries(st.post || {}).forEach(([k, v]) => (post['post_' + k] = v));
    st.trials.forEach((t) => {
      const row = Object.assign({}, base, bg, pre, post, {
        trial_position: t.position,
        robot_id: t.robotId,
        robot_label: labelOf(st.language, 'robots', t.robotId),
        voice_id: t.voiceId,
        voice_label: labelOf(st.language, 'voices', t.voiceId),
        pairing: t.robotId + '+' + t.voiceId,
        audio_plays: t.audioPlays,
        listened_fully: t.audioCompleted ? 1 : 0,
        audio_error: t.audioError ? 1 : 0,
        rating_time_s: t.ratingMs != null ? Math.round(t.ratingMs / 100) / 10 : '',
      });
      const ratings = t.ratings || {};
      cfg.robotItems.forEach((it) => (row['item_' + it.id] = ratings[it.id] ?? ''));
      constructs.forEach((c) => {
        row['score_' + c] = mean(cfg.robotItems.filter((i) => i.construct === c).map((i) => ratings[i.id]));
      });
      if (cfg.attentionCheck && cfg.attentionCheck.enabled && t.position === cfg.attentionCheck.onTrial) {
        row.attention_passed = ratings[cfg.attentionCheck.id] === cfg.attentionCheck.correctValue ? 1 : 0;
      } else {
        row.attention_passed = '';
      }
      (cfg.comparison || []).forEach((c) => {
        const chosen = st.comparison ? st.comparison[c.id] : undefined;
        row['chosen_' + c.id] = chosen === undefined ? '' : chosen === t.robotId ? 1 : 0;
      });
      row.open_text = st.openText || '';
      rows.push(row);
    });
  }
  const columns = [];
  rows.forEach((r) => Object.keys(r).forEach((k) => columns.includes(k) || columns.push(k)));
  return { rows, columns };
}

/** Eine Zeile pro Teilnehmer × Roboter × Item (Long-Format). */
function buildLongRows() {
  const cfg = CONFIG;
  const itemMeta = Object.fromEntries(cfg.robotItems.map((i) => [i.id, i]));
  if (cfg.attentionCheck) itemMeta[cfg.attentionCheck.id] = { construct: 'attention' };
  const rows = [];
  for (const s of sessions.values()) {
    const st = s.state;
    if (!st || !Array.isArray(st.trials)) continue;
    const base = sessionBase(s);
    st.trials.forEach((t) => {
      Object.entries(t.ratings || {}).forEach(([id, value]) => {
        rows.push({
          session_id: base.session_id,
          placeholder_mode: base.placeholder_mode,
          class_code: base.class_code,
          completed: base.completed,
          trial_position: t.position,
          robot_id: t.robotId,
          voice_id: t.voiceId,
          construct: (itemMeta[id] || {}).construct || '',
          item_id: id,
          value,
          rt_ms: t.rtMs ? t.rtMs[id] ?? '' : '',
        });
      });
    });
  }
  const columns = ['session_id', 'placeholder_mode', 'class_code', 'completed', 'trial_position', 'robot_id', 'voice_id', 'construct', 'item_id', 'value', 'rt_ms'];
  return { rows, columns };
}

/** Hauptformat: EINE Zeile je Person (nur abgeschlossene Sitzungen).
 *  Spalten: ID, Klassenstufe, Alter, Geschlecht, dann je Durchgang (in der Reihenfolge, in der die Roboter kamen)
 *  die Kombination „Roboter + Stimme“ als EINE Schlüsselspalte und jede Frage als Spalte „Durchgang n – <Fragentext>“ mit dem Score, am Ende die Antwort der Zwischenfrage. */
function buildPersonRows() {
  const cfg = CONFIG;
  const optLabel = (qid, v) => {
    const q = (cfg.background || []).find((x) => x.id === qid);
    const o = q && q.options && q.options.find((o) => o.value === v);
    return o ? o.label : v ?? '';
  };
  const columns = ['ID', 'Klassenstufe', 'Alter', 'Geschlecht'];
  for (let p = 1; p <= cfg.robots.length; p++) {
    columns.push(`Durchgang ${p} – Kombination (Roboter + Stimme)`);
    cfg.robotItems.forEach((i) => columns.push(`Durchgang ${p} – ${i.text}`));
  }
  const quizQ = cfg.attentionQuiz && cfg.attentionQuiz.text;
  if (quizQ) columns.push(quizQ);
  // Am Ende: je Kombination Roboter + Stimme eine Spalte pro Frage. Gefüllt nur bei den Personen, die diese Kombination
  // erlebt haben (jede Person sieht 3 der 9 Kombinationen) – so lässt sich jede Kombination über alle Personen auswerten.
  const comboCol = (r, v, i) => `${r.label} + ${v.label} – ${i.text}`;
  for (const r of cfg.robots) for (const v of cfg.voices) cfg.robotItems.forEach((i) => columns.push(comboCol(r, v, i)));
  const rows = [];
  for (const s of sessions.values()) {
    const st = s.state;
    if (!s.completed || !st || !Array.isArray(st.trials)) continue;
    const bg = st.background || {};
    const row = { ID: s.sessionId, Klassenstufe: optLabel('grade', bg.grade), Alter: bg.age ?? '', Geschlecht: optLabel('gender', bg.gender) };
    st.trials.forEach((t) => {
      const p = t.position;
      row[`Durchgang ${p} – Kombination (Roboter + Stimme)`] = `${labelOf(st.language, 'robots', t.robotId)} + ${labelOf(st.language, 'voices', t.voiceId)}`;
      cfg.robotItems.forEach((i) => (row[`Durchgang ${p} – ${i.text}`] = (t.ratings || {})[i.id] ?? ''));
    });
    if (quizQ) row[quizQ] = st.quiz && st.quiz.answer !== null && st.quiz.answer !== undefined ? st.quiz.answer : '';
    st.trials.forEach((t) => {
      const r = cfg.robots.find((x) => x.id === t.robotId);
      const v = cfg.voices.find((x) => x.id === t.voiceId);
      if (r && v) cfg.robotItems.forEach((i) => (row[comboCol(r, v, i)] = (t.ratings || {})[i.id] ?? ''));
    });
    rows.push(row);
  }
  return { rows, columns };
}

function statusReport() {
  const counts = cellCounts();
  const all = [...sessions.values()];
  const perPairing = {};
  all.forEach((s) => {
    const trials = s.completed && s.state && s.state.trials ? s.state.trials : [];
    trials.forEach((t) => {
      const k = t.robotId + '+' + t.voiceId;
      perPairing[k] = (perPairing[k] || 0) + 1;
    });
  });
  return {
    studyId: CONFIG.studyId,
    placeholderMode: !!CONFIG.placeholderMode,
    assigned: all.length,
    started: all.filter((s) => s.state).length,
    completed: all.filter((s) => s.completed).length,
    cells: CELLS.length,
    minPerCell: Math.min(...counts.values()),
    maxPerCell: Math.max(...counts.values()),
    completedPerPairing: perPairing,
  };
}

// ---------------------------------------------------------------- HTTP
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.ico': 'image/x-icon',
};

// ---------------------------------------------------------------- Missbrauchsschutz (im Speicher, nichts wird gespeichert)
function clientIp(req) {
  if (TRUST_PROXY) {
    const f = req.headers['x-forwarded-for'];
    if (f) return String(f).split(',')[0].trim();
  }
  return req.socket.remoteAddress || '?';
}
const buckets = new Map(); // "name|ip" -> { n, reset }
/** true = erlaubt. Grenzen großzügig: eine ganze Klasse sitzt oft hinter derselben IP (Schul-NAT). */
function allow(name, ip, max, windowMs) {
  const key = name + '|' + ip;
  const now = Date.now();
  let b = buckets.get(key);
  if (!b || b.reset < now) {
    b = { n: 0, reset: now + windowMs };
    buckets.set(key, b);
  }
  b.n += 1;
  return b.n <= max;
}
setInterval(() => {
  const now = Date.now();
  for (const [k, b] of buckets) if (b.reset < now) buckets.delete(k);
}, 60 * 1000).unref();

function baseHeaders(extra) {
  return Object.assign(
    {
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy':
        "default-src 'self'; img-src 'self' data:; media-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
    },
    extra
  );
}

function sendJson(res, code, obj) {
  res.writeHead(code, baseHeaders({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }));
  res.end(JSON.stringify(obj));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('too large'), { status: 413 }));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {});
      } catch (e) {
        reject(Object.assign(new Error('bad json'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function bearer(req, url) {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7) : ''; // nur per Header – Adressen landen in Protokollen
}

const SESSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

async function handleApi(req, res, url) {
  const route = url.pathname;

  const ip = clientIp(req);
  if (req.method === 'POST' && route === '/api/session' && !allow('session', ip, 300, 60 * 1000)) return sendJson(res, 429, { error: 'zu viele Anfragen' });
  if (req.method === 'POST' && route === '/api/save' && !allow('save', ip, 1500, 60 * 1000)) return sendJson(res, 429, { error: 'zu viele Anfragen' });

  if (req.method === 'POST' && route === '/api/session') {
    await readBody(req).catch(() => ({}));
    reloadConfigs();
    const cell = pickCell();
    const sessionId = crypto.randomUUID();
    logEvent({
      type: 'session',
      t: new Date().toISOString(),
      sessionId,
      cellKey: cell.key,
    });
    return sendJson(res, 200, {
      sessionId,
      assignment: { robotOrder: cell.robotOrder, voiceByRobot: cell.voiceByRobot, cell: cell.key },
    });
  }

  if (req.method === 'POST' && route === '/api/save') {
    const body = await readBody(req);
    if (!SESSION_ID.test(body.sessionId || '')) return sendJson(res, 400, { error: 'bad session id' });
    if (!sessions.has(body.sessionId)) {
      // Notfall-Sitzung: der Client hat lokal zugeteilt, weil /api/session nicht erreichbar war
      const a = body.state && body.state.assignment;
      if (!(a && a.offline)) return sendJson(res, 404, { error: 'unknown session' });
      logEvent({ type: 'session', t: new Date().toISOString(), sessionId: body.sessionId, cellKey: 'offline' });
    }
    if (typeof body.state !== 'object' || body.state === null) return sendJson(res, 400, { error: 'state missing' });
    logEvent({
      type: 'save',
      t: new Date().toISOString(),
      sessionId: body.sessionId,
      final: !!body.final,
      state: body.state,
    });
    return sendJson(res, 200, { ok: true });
  }

  // ---- ab hier nur mit Token
  if (route.startsWith('/api/admin/')) {
    // Brute-Force-Bremse: nach 10 falschen Tokens ist die IP 10 Minuten gesperrt – auch für den RICHTIGEN Token,
    // sonst könnte ein Angreifer einfach weiterraten.
    const fail = buckets.get('adminfail|' + ip);
    if (fail && fail.reset > Date.now() && fail.n >= 10) return sendJson(res, 429, { error: 'zu viele Versuche, bitte später erneut' });
    if (!tokenOk(bearer(req, url))) {
      allow('adminfail', ip, 10, 10 * 60 * 1000);
      return sendJson(res, 401, { error: 'unauthorized' });
    }

    if (req.method === 'GET' && route === '/api/admin/status') return sendJson(res, 200, statusReport());

    if (req.method === 'GET' && route === '/api/admin/export') {
      reloadConfigs();
      const format = url.searchParams.get('format') || 'persons';
      const sep = url.searchParams.get('sep') === 'semicolon' ? ';' : ',';
      const stamp = new Date().toISOString().slice(0, 10);
      if (format === 'json') {
        const raw = [...sessions.values()].map((s) => ({ sessionId: s.sessionId, cell: s.cellKey, completed: s.completed, state: s.state }));
        res.writeHead(200, baseHeaders({ 'Content-Type': 'application/json; charset=utf-8', 'Content-Disposition': `attachment; filename="roboter-roh-${stamp}.json"`, 'Cache-Control': 'no-store' }));
        return res.end(JSON.stringify(raw, null, 2));
      }
      const built = format === 'long' ? buildLongRows() : format === 'trials' ? buildTrialRows() : buildPersonRows();
      const fname = { persons: 'personen', trials: 'detail', long: 'long' }[format] || 'personen';
      res.writeHead(200, baseHeaders({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="roboter-${fname}-${stamp}.csv"`, 'Cache-Control': 'no-store' }));
      return res.end(toCsv(built.rows, built.columns, sep));
    }
  }

  return sendJson(res, 404, { error: 'not found' });
}

function serveStatic(req, res, url) {
  let rel;
  try {
    rel = decodeURIComponent(url.pathname);
  } catch (_) {
    res.writeHead(400);
    return res.end();
  }
  if (rel === '/study.json') {
    reloadConfigs();
    res.writeHead(200, baseHeaders({ 'Content-Type': MIME['.json'], 'Cache-Control': 'no-store' }));
    // eine Sprache: die Konfiguration selbst; mehrere (Master): { de: …, en: … }
    return res.end(JSON.stringify(Object.keys(CONFIGS).length > 1 ? CONFIGS : CONFIG));
  }
  if (rel === '/') rel = '/index.html';
  const file = path.normalize(path.join(PUBLIC_DIR, rel));
  if (!file.startsWith(PUBLIC_DIR + path.sep)) {
    res.writeHead(403);
    return res.end();
  }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404, baseHeaders({ 'Content-Type': 'text/plain; charset=utf-8' }));
      return res.end('Nicht gefunden');
    }
    const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range; // Safari/iOS braucht Range für Audio
    const media = /^\/(audio|assets)\//.test(rel); // Bilder/Töne ändern sich selten: 1 h im Browser-Cache entlastet das Schul-WLAN
    const headers = baseHeaders({ 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': media ? 'public, max-age=3600' : 'no-cache' });
    const m = range && /^bytes=(\d*)-(\d*)$/.exec(range);
    if (m) {
      let start = m[1] === '' ? Math.max(st.size - Number(m[2]), 0) : Number(m[1]);
      let end = m[1] === '' || m[2] === '' ? st.size - 1 : Math.min(Number(m[2]), st.size - 1);
      if (start > end || start >= st.size) {
        res.writeHead(416, { 'Content-Range': `bytes */${st.size}` });
        return res.end();
      }
      res.writeHead(206, Object.assign(headers, { 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 }));
      return fs.createReadStream(file, { start, end }).pipe(res);
    }
    res.writeHead(200, Object.assign(headers, { 'Content-Length': st.size }));
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/healthz') return sendJson(res, 200, { ok: true, sessions: sessions.size });
    if (process.env.HSTS === '1' && TRUST_PROXY && req.headers['x-forwarded-proto'] === 'https') res.setHeader('Strict-Transport-Security', 'max-age=31536000');
    if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405);
      return res.end();
    }
    return serveStatic(req, res, url);
  } catch (e) {
    const code = e.status || 500;
    if (!res.headersSent) sendJson(res, code, { error: code === 500 ? 'server error' : e.message });
    if (code === 500) console.error(e);
  }
});

loadEvents();
server.listen(PORT, HOST, () => {
  console.log(`Roboter-Umfrage läuft:   http://localhost:${PORT}/  (Host ${HOST}${TRUST_PROXY ? ', hinter Proxy' : ''})`);
  console.log(`Admin / Export:          http://localhost:${PORT}/admin.html`);
  console.log(process.env.ADMIN_TOKEN ? 'Admin-Token:             (aus ADMIN_TOKEN)' : `Admin-Token:             ${ADMIN_TOKEN}`);
  console.log(`Zellen (Reihenfolge × Stimmenzuordnung): ${CELLS.length}; bisher ${sessions.size} Sitzungen geladen`);
  if (CONFIG.placeholderMode) console.log('ACHTUNG: placeholderMode ist an – Daten sind nur Testdaten.');
});

// Sauberes Beenden (docker stop / systemctl restart): offene Anfragen fertig bearbeiten, dann Prozess beenden
for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, () => {
    console.log(`${sig} empfangen – beende…`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
process.on('unhandledRejection', (e) => console.error('unhandledRejection', e));
