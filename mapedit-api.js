'use strict';
// ═══════════════════════════════════════════════════════════════
//  MAPEDIT-API — Speicher-Endpunkte des Karten-Editors der Pixel Academy (public/academy/mapedit/).
//
//    GET /api/mapedit/status            → { canSave }
//    PUT /api/mapedit/sheet/<datei>.png   Tileset-Blatt einer Karte (rohes PNG) → public/academy/assets/map/ts/
//    PUT /api/mapedit/map/<id>            { map, tileset|null } → maps/<id>.json, ts/<id>.json, maps/_bundle.json
//    PUT /api/mapedit/common              { events } → maps/_bundle.json › common (Fundus: gemeinsame Ereignisse)
//    DELETE /api/mapedit/map/<id>         löscht eine selbst angelegte Karte (Originalkarten aus world.json bleiben) samt Tileset
//    POST /api/mapedit/rename/<id>        { to } benennt die Kennung einer selbst angelegten Karte um und zieht alle Verweise nach
//
//  Das ist ein Entwickler-Werkzeug: es schreibt in den Quellbaum (public/academy/assets/map/). Es ist deshalb nur AN, wenn
//  PP_MAPEDIT=1 gesetzt ist, oder (ohne Produktivmodus) für Anfragen von localhost. Sonst gibt status { canSave: false } zurück
//  und alle Schreib-Routen antworten 403. Alles wird streng geprüft (Karten-ID, Dateiname, PNG-Kopf, Größen, Feldlängen).
// ═══════════════════════════════════════════════════════════════
const fs = require('fs');
const path = require('path');

const MAPDIR = process.env.PP_MAPEDIT_DIR || path.join(__dirname, 'public', 'academy', 'assets', 'map');   // PP_MAPEDIT_DIR: nur für Tests
const ID_RE = /^[a-z0-9_]{1,64}$/;
const SHEET_RE = /^([a-z0-9_]{1,64}?)(?:_(p0|p1|p3|p4|in_dusk|in_night))?\.png$/;
const MAX_SHEET = 12 * 1024 * 1024;
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function isLoopback(req) {
  const a = String(req.socket && req.socket.remoteAddress || '');
  const fwd = req.headers['x-forwarded-for'];
  if (fwd) return false;                                  // hinter einem Proxy gilt „lokal“ nicht
  return a === '127.0.0.1' || a === '::1' || a === '::ffff:127.0.0.1';
}
function allowed(req) {
  if (process.env.PP_MAPEDIT === '1') return true;
  return process.env.NODE_ENV !== 'production' && isLoopback(req);
}

let queue = Promise.resolve();
const serial = fn => { const p = queue.then(fn, fn); queue = p.catch(() => { }); return p; };

function atomicWrite(file, data) {
  const tmp = file + '.' + process.pid + '.tmp';
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, file);
}

let worldCache = null;
function world() {
  const f = path.join(MAPDIR, 'world.json'), st = fs.statSync(f);
  if (!worldCache || worldCache.m !== st.mtimeMs) { const D = JSON.parse(fs.readFileSync(f, 'utf8')); worldCache = { m: st.mtimeMs, names: D.names.length, ids: new Set(Object.keys(D.maps)) }; }
  return worldCache;
}

const EVID_RE = /^[A-Za-z0-9_]{1,40}$/;
const CMD_TYPES = new Set(['say', 'text', 'think', 'choice', 'if', 'flag', 'var', 'wait', 'end', 'scene', 'time', 'aff', 'coins', 'item', 'card', 'clothes', 'duel', 'teleport', 'goto', 'camera', 'lock', 'playerMove', 'playerFace', 'screen',
  'evctl', 'evMove', 'spawn', 'portrait', 'sidechar', 'fade', 'sound', 'menu', 'call', 'npcTalk', 'screenFx', 'weather', 'music', 'shop']);   // Befehle der Events (public/academy/mapedit/cmds.js, academy/src/core/map-events.js)
const TRIGS = ['talk', 'touch', 'auto', 'spawn', 'remove', 'call', 'arrive', 'start', 'parallel'];
function b64len(s) { if (typeof s !== 'string' || !/^[A-Za-z0-9+/]*={0,2}$/.test(s)) return -1; return Buffer.from(s, 'base64').length; }

/** prüft die Ereignisse einer Karte (oder des Fundus); bad wirft */
function checkEvents(events, bad) {
  {
    if (!Array.isArray(events) || events.length > 400) bad('events ungültig');
    const ids = new Set(); let nCmd = 0;
    const walk = (list, depth) => {
      if (!Array.isArray(list) || depth > 8) bad('events: Befehlsliste ungültig');
      for (const c of list) {
        if (!c || typeof c !== 'object' || typeof c.t !== 'string' || !CMD_TYPES.has(c.t)) bad('events: unbekannter Befehl ' + (c && c.t));
        if (++nCmd > 6000) bad('events: zu viele Befehle');
        for (const k of ['text', 'name', 'id', 'who', 'map', 'bg']) if (c[k] != null && (typeof c[k] !== 'string' || c[k].length > 4000)) bad('events: Feld ' + k + ' ungültig');
        for (const k of ['then', 'else', 'win', 'lose']) if (c[k] != null) walk(c[k], depth + 1);
        if (c.opts != null) { if (!Array.isArray(c.opts) || c.opts.length > 30) bad('events: Antworten ungültig'); for (const o of c.opts) { if (!o || typeof o !== 'object') bad('events: Antwort ungültig'); walk(o.cmds || [], depth + 1); } }
      }
    };
    for (const e of events) {
      if (!e || typeof e !== 'object' || typeof e.id !== 'string' || !EVID_RE.test(e.id) || !Number.isInteger(e.x) || !Number.isInteger(e.y) || !Array.isArray(e.pages) || (e.pages.length < 1 && typeof e.use !== 'string') || e.pages.length > 60) bad('events: ungültiger Eintrag');
      if (e.use != null && (typeof e.use !== 'string' || !EVID_RE.test(e.use))) bad('events: use ungültig');
      if (ids.has(e.id)) bad('events: doppelte ID ' + e.id); ids.add(e.id);
      if (e.look != null && (typeof e.look !== 'object' || !['person', 'sprite', 'drop', 'none'].includes(e.look.k))) bad('events: Aussehen ungültig');
      for (const pg of e.pages) { if (!pg || typeof pg !== 'object') bad('events: Seite ungültig'); if (pg.trig != null && !TRIGS.includes(pg.trig)) bad('events: Auslöser ungültig'); walk(pg.cmds || [], 0); }
    }
  }
}

/** prüft einen Kartendatensatz (wie in world.json + events/tileset); wirft bei Fehlern */
function checkMap(id, m) {
  const bad = msg => { const e = new Error(msg); e.status = 400; throw e; };
  if (!m || typeof m !== 'object' || Array.isArray(m)) bad('map fehlt');
  const w = m.w, h = m.h;
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 4 || h < 4 || w > 400 || h > 400) bad('Kartengröße ungültig');
  if (b64len(m.terr) !== w * h) bad('terr: falsche Länge');
  if (b64len(m.block) !== w * h) bad('block: falsche Länge');
  if (b64len(m.deco) !== w * h * 2) bad('deco: falsche Länge');
  if (!Array.isArray(m.objs) || m.objs.length > 20000) bad('objs ungültig');
  const nNames = world().names;
  for (const o of m.objs) if (!Array.isArray(o) || o.length !== 3 || !o.every(Number.isFinite) || o[0] < 0 || o[0] >= nNames || !Number.isInteger(o[0])) bad('objs: ungültiger Eintrag');
  if (typeof m.name !== 'string' || m.name.length > 120) bad('name ungültig');
  if (m.events != null) checkEvents(m.events, bad);
  // Laufzeit-Objekte (Editor › Spezial): nach Namen, mit Fußzellen der Sperre; rtHide = was der Code setzt und hier wegfällt; rt = Datensatz ersetzt die Karte nach den Code-Patches
  const NAME_RE = /^[A-Za-z0-9_~.\-]{1,80}$/;
  if (m.xobjs != null) {
    if (!Array.isArray(m.xobjs) || m.xobjs.length > 5000) bad('xobjs ungültig');
    for (const o of m.xobjs) if (!Array.isArray(o) || typeof o[0] !== 'string' || !NAME_RE.test(o[0]) || !Number.isInteger(o[1]) || !Number.isInteger(o[2]) || (o[3] != null && (typeof o[3] !== 'object' || (o[3].stamp != null && !EVID_RE.test(String(o[3].stamp)))))) bad('xobjs: ungültiger Eintrag');
  }
  if (m.rtHide != null) {
    if (!Array.isArray(m.rtHide) || m.rtHide.length > 5000) bad('rtHide ungültig');
    for (const o of m.rtHide) if (!Array.isArray(o) || typeof o[0] !== 'string' || !NAME_RE.test(o[0]) || !Number.isInteger(o[1]) || !Number.isInteger(o[2]) || !Array.isArray(o[3] || []) || (o[3] || []).some(c => !Array.isArray(c) || !Number.isInteger(c[0]) || !Number.isInteger(c[1]))) bad('rtHide: ungültiger Eintrag');
  }
  if (m.rt != null && m.rt !== 1) bad('rt ungültig');
  if (m.inside != null && typeof m.inside !== 'boolean') bad('inside ungültig');
  if (m.out != null && !(Array.isArray(m.out) && m.out.length === 3 && typeof m.out[0] === 'string' && Number.isInteger(m.out[1]) && Number.isInteger(m.out[2]))) bad('out ungültig');
  if (m.spawn != null && !(Array.isArray(m.spawn) && m.spawn.length === 2 && m.spawn.every(Number.isInteger))) bad('spawn ungültig');
  if (m.exits != null && (typeof m.exits !== 'object' || Array.isArray(m.exits) || !Object.entries(m.exits).every(([k, v]) => ['N', 'S', 'W', 'E'].includes(k) && typeof v === 'string'))) bad('exits ungültig');
  if (m.tileset != null && (!m.tileset || !Array.isArray(m.tileset.obj))) bad('tileset ungültig');
}

function checkTileset(id, ts) {
  const bad = msg => { const e = new Error(msg); e.status = 400; throw e; };
  if (!ts || typeof ts !== 'object' || ts.id !== id || !Array.isArray(ts.obj) || typeof ts.rows !== 'object' || !ts.rows || typeof ts.h !== 'object') bad('tileset ungültig');
  if (ts.w !== 2048) bad('tileset: Breite');
}

function readBundle() {
  const f = path.join(MAPDIR, 'maps', '_bundle.json');
  try { const j = JSON.parse(fs.readFileSync(f, 'utf8')); if (j && j.maps) return j; } catch (e) { /* neu */ }
  return { v: 1, maps: {} };
}

/** Dateien des Tilesets einer Karte (ts/<id>.json und die Blätter in allen Fassungen) */
function tsFiles(id) {
  let l = []; try { l = fs.readdirSync(path.join(MAPDIR, 'ts')); } catch (e) { }
  return l.filter(f => { const m = SHEET_RE.exec(f); return f === id + '.json' || (m && m[1] === id); });
}
/** ändert in einem Kartendatensatz (oder dem gemeinsamen Bündel) jeden Verweis auf die Karte from zu to; liefert die Zahl der Änderungen */
function rewriteRefs(m, from, to) {
  let n = 0;
  const walk = x => {
    if (Array.isArray(x)) { x.forEach(walk); return; }
    if (!x || typeof x !== 'object') return;
    for (const k of Object.keys(x)) {
      if ((k === 'map') && x[k] === from) { x[k] = to; n++; } else walk(x[k]);
    }
  };
  walk(m.events);
  if (Array.isArray(m.doors)) for (const d of m.doors) if (d && d[2] === from) { d[2] = to; n++; }
  if (m.exits) for (const k of Object.keys(m.exits)) if (m.exits[k] === from) { m.exits[k] = to; n++; }
  if (Array.isArray(m.out) && m.out[0] === from) { m.out[0] = to; n++; }
  return n;
}

module.exports = function registerMapedit(app, express) {
  app.get('/api/mapedit/status', (req, res) => { res.setHeader('Cache-Control', 'no-store'); res.json({ canSave: allowed(req) }); });

  app.put('/api/mapedit/sheet/:file', express.raw({ type: '*/*', limit: MAX_SHEET }), (req, res) => {
    if (!allowed(req)) return res.status(403).json({ error: 'Speichern ist hier ausgeschaltet.' });
    const m = SHEET_RE.exec(String(req.params.file || ''));
    if (!m || !ID_RE.test(m[1])) return res.status(400).json({ error: 'Dateiname ungültig' });
    const buf = req.body;
    if (!Buffer.isBuffer(buf) || buf.length < 100 || buf.length > MAX_SHEET || !buf.subarray(0, 8).equals(PNG_MAGIC)) return res.status(400).json({ error: 'Kein PNG' });
    const W = buf.readUInt32BE(16), H = buf.readUInt32BE(20);
    if (W !== 2048 || H < 1 || H > 16384) return res.status(400).json({ error: 'Blattgröße ungültig' });
    serial(() => { atomicWrite(path.join(MAPDIR, 'ts', req.params.file), buf); }).then(() => res.json({ ok: true }), e => res.status(500).json({ error: String(e.message || e) }));
  });

  app.put('/api/mapedit/map/:id', (req, res) => {
    if (!allowed(req)) return res.status(403).json({ error: 'Speichern ist hier ausgeschaltet.' });
    const id = String(req.params.id || '');
    if (!ID_RE.test(id)) return res.status(400).json({ error: 'Karten-ID ungültig' });
    const body = req.body || {};
    try {
      checkMap(id, body.map);
      if (body.tileset != null) checkTileset(id, body.tileset);
    } catch (e) { return res.status(e.status || 400).json({ error: e.message }); }
    serial(() => {
      const b = readBundle();
      b.maps[id] = body.map;
      atomicWrite(path.join(MAPDIR, 'maps', id + '.json'), JSON.stringify(body.map));
      if (body.tileset) atomicWrite(path.join(MAPDIR, 'ts', id + '.json'), JSON.stringify(body.tileset));
      atomicWrite(path.join(MAPDIR, 'maps', '_bundle.json'), JSON.stringify(b));
    }).then(() => res.json({ ok: true }), e => res.status(500).json({ error: String(e.message || e) }));
  });

  // Fundus: gemeinsame Ereignisse (bundle.common.events), Vorlagen und Aufrufziele für alle Karten
  app.put('/api/mapedit/common', (req, res) => {
    if (!allowed(req)) return res.status(403).json({ error: 'Speichern ist hier ausgeschaltet.' });
    const events = (req.body || {}).events;
    try { checkEvents(events, msg => { const e = new Error(msg); e.status = 400; throw e; }); } catch (e) { return res.status(e.status || 400).json({ error: e.message }); }
    serial(() => { const b = readBundle(); b.common = { events }; atomicWrite(path.join(MAPDIR, 'maps', '_bundle.json'), JSON.stringify(b)); })
      .then(() => res.json({ ok: true }), e => res.status(500).json({ error: String(e.message || e) }));
  });

  // Eine selbst angelegte Karte (nicht in world.json) löschen: Datensatz, Tileset und Blätter, Eintrag im Bündel
  app.delete('/api/mapedit/map/:id', (req, res) => {
    if (!allowed(req)) return res.status(403).json({ error: 'Speichern ist hier ausgeschaltet.' });
    const id = String(req.params.id || '');
    if (!ID_RE.test(id)) return res.status(400).json({ error: 'Karten-ID ungültig' });
    if (world().ids.has(id)) return res.status(409).json({ error: 'Das ist eine Originalkarte des Spiels – sie kann nicht gelöscht werden.' });
    serial(() => {
      const b = readBundle(); delete b.maps[id];
      for (const f of tsFiles(id)) fs.rmSync(path.join(MAPDIR, 'ts', f), { force: true });
      fs.rmSync(path.join(MAPDIR, 'maps', id + '.json'), { force: true });
      atomicWrite(path.join(MAPDIR, 'maps', '_bundle.json'), JSON.stringify(b));
    }).then(() => res.json({ ok: true }), e => res.status(500).json({ error: String(e.message || e) }));
  });

  app.post('/api/mapedit/rename/:id', (req, res) => {
    if (!allowed(req)) return res.status(403).json({ error: 'Speichern ist hier ausgeschaltet.' });
    const id = String(req.params.id || ''), to = String((req.body || {}).to || '');
    if (!ID_RE.test(id) || !ID_RE.test(to)) return res.status(400).json({ error: 'Karten-ID ungültig' });
    if (world().ids.has(id)) return res.status(409).json({ error: 'Originalkarten behalten ihre Kennung (Geschichte und Orte verweisen darauf). Den Namen kannst du ändern.' });
    const b0 = readBundle();
    if (!b0.maps[id]) return res.status(404).json({ error: 'Karte nicht gespeichert' });
    if (world().ids.has(to) || b0.maps[to]) return res.status(409).json({ error: 'Es gibt schon eine Karte mit dieser Kennung.' });
    serial(() => {
      const b = readBundle(); const m = b.maps[id]; delete b.maps[id]; b.maps[to] = m;
      let n = 0;
      for (const [k, v] of Object.entries(b.maps)) { n += rewriteRefs(v, id, to); }
      if (b.common) n += rewriteRefs(b.common, id, to);
      for (const f of tsFiles(id)) {
        const nf = to + f.slice(id.length);
        if (/\.json$/.test(f)) { const ts = JSON.parse(fs.readFileSync(path.join(MAPDIR, 'ts', f), 'utf8')); ts.id = to; atomicWrite(path.join(MAPDIR, 'ts', nf), JSON.stringify(ts)); fs.rmSync(path.join(MAPDIR, 'ts', f), { force: true }); }
        else fs.renameSync(path.join(MAPDIR, 'ts', f), path.join(MAPDIR, 'ts', nf));
      }
      fs.rmSync(path.join(MAPDIR, 'maps', id + '.json'), { force: true });
      for (const [k, v] of Object.entries(b.maps)) atomicWrite(path.join(MAPDIR, 'maps', k + '.json'), JSON.stringify(v));
      atomicWrite(path.join(MAPDIR, 'maps', '_bundle.json'), JSON.stringify(b));
      return n;
    }).then(n => res.json({ ok: true, refs: n }), e => res.status(500).json({ error: String(e.message || e) }));
  });
};
module.exports._test = { checkMap, checkTileset, checkEvents, SHEET_RE };
