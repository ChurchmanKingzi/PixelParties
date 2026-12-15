'use strict';
// ═══════════════════════════════════════════════════════════════
//  MAPEDIT-API — Speicher-Endpunkte des Karten-Editors der Pixel Academy (public/academy/mapedit/).
//
//    GET /api/mapedit/status            → { canSave }
//    PUT /api/mapedit/sheet/<datei>.png   Tileset-Blatt einer Karte (rohes PNG) → public/academy/assets/map/ts/
//    PUT /api/mapedit/map/<id>            { map, tileset|null } → maps/<id>.json, ts/<id>.json, maps/_bundle.json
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

function b64len(s) { if (typeof s !== 'string' || !/^[A-Za-z0-9+/]*={0,2}$/.test(s)) return -1; return Buffer.from(s, 'base64').length; }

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
  if (m.events != null) {
    if (!Array.isArray(m.events) || m.events.length > 400) bad('events ungültig');
    for (const e of m.events) if (!e || typeof e !== 'object' || typeof e.id !== 'string' || !Number.isInteger(e.x) || !Number.isInteger(e.y) || !Array.isArray(e.pages)) bad('events: ungültiger Eintrag');
  }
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
};
module.exports._test = { checkMap, checkTileset, SHEET_RE };
