// Szenen-Index für das Schreibsystem (academy/writing/). Liest alle Szenen wie tools/lib.js und liefert je Szene, was sie
// voraussetzt und was sie bewirkt – jeweils mit dem BEDINGUNGSPFAD (unbedingt / nur bei Option „…“ / nur wenn …).
//   const X = require('./extract'); const I = X.index();   →  { scenes: { id: {...} }, story, talk, cast, facts, ... }
// Kein Schreiben, kein Zustand: sync.js, brief.js und state.js bauen darauf auf.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), SRC = path.join(ROOT, 'src');
const { load } = require('../lib');
const C = require('./cards');

// ── Einteilung der Szenen-Dateien ─────────────────────────────────────────────────────────────────────────────────────────
// story:  erzählte Szenen mit Karte in writing/scenes/ (Makrostruktur)
// talk:   Freetime-Gespräche je Figur (writing/characters/<id>/freetime.md)
// system: Mechanik-Module (Jobs, Handel, Ladder, Geschenke …) – nur als Modul-Übersicht in writing/SYSTEMS.md
// wrap:   automatisch erzeugte Hüllen (99-talk-route.js) – unsichtbar für Schreibende
const KIND = (f) => {
  f = path.basename(f);
  if (/^99-talk-route/.test(f)) return 'wrap';
  if (/^93-talk|^91-ambient/.test(f)) return 'talk';
  if (/^(1\d|3\d|4[0-7]|5[0-9]|97)/.test(f) && !/^50l/.test(f)) return 'story';
  // Figuren-Quests (QUESTS.md „Bau einer Quest“): 71-q-<id>.js und Folgedateien 71-q-<id>-b.js … sind erzählt (Szenenkarten);
  // ihre geschlossenen Module mit längerem Zusatz (71-q-<id>-case.js o. ä.) bleiben Systeme
  if (/^71-q-[a-z]+(-[a-z])?\.js$/.test(f)) return 'story';
  return 'system';
};

// Lesbare Bedingungen (wie tools/dump.js)
const fn = (f) => {
  if (f == null) return '';
  let t = typeof f === 'function' ? f.toString().replace(/^\(s(,\s*io)?\)\s*=>\s*/, '') : JSON.stringify(f);
  return t.replace(/!!!s\.flags\["([^"]+)"\]/g, '!$1').replace(/!!s\.flags\["([^"]+)"\]/g, '$1').replace(/s\.flags\["([^"]+)"\]/g, '$1')
    .replace(/s\.flags\.(\w+)/g, '$1').replace(/\(s\.vars\["([^"]+)"\]\s*\|\|\s*0\)/g, '$$$1').replace(/s\.vars\["([^"]+)"\]/g, '$$$1')
    .replace(/\(s\.flags \|\| \{\}\)\["([^"]+)"\]/g, '$1').replace(/\s+/g, ' ').trim();
};
const short = (t, n) => { t = String(t == null ? '' : t).replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1) + '…' : t; };

// Gelesene Zustände in einer Bedingung (Flags, Variablen, Wissen)
function reads(src) {
  const out = new Set(); if (!src) return out; const t = String(src);
  for (const m of t.matchAll(/s\.flags\[["']([^"']+)["']\]|s\.flags\.(\w+)|\(s\.flags \|\| \{\}\)\[["']([^"']+)["']\]/g)) out.add('flag:' + (m[1] || m[2] || m[3]));
  for (const m of t.matchAll(/s\.vars\[["']([^"']+)["']\]/g)) out.add('var:' + m[1]);
  for (const m of t.matchAll(/KNOWS\(s,\s*["']([^"']+)["']\)/g)) out.add('knows:' + m[1]);
  for (const m of t.matchAll(/HEARD\(s,\s*["']([^"']+)["'],\s*["']([^"']+)["']\)/g)) out.add('heard:' + m[1] + ':' + m[2]);
  for (const m of t.matchAll(/BONDV?\((?:s,\s*)?["']([^"']+)["'](?:,\s*(\d))?\)/g)) out.add('aff:' + m[1] + ' Stufe' + (m[2] ? '>=' + m[2] : ''));
  for (const m of t.matchAll(/AFFV\(["']([^"']+)["'],\s*(\d+)\)/g)) out.add('aff:' + m[1] + '>=' + m[2]);
  for (const m of t.matchAll(/scenesDone\s*\|\|\s*\{\}\)\[["']([^"']+)["']\]|scenesDone\[["']([^"']+)["']\]/g)) out.add('scene:' + (m[1] || m[2]));
  return out;
}

// Wörtliche Rede aus Texten (auch aus Funktionen: alle längeren Zeichenketten)
function literals(x) {
  if (x == null) return [];
  if (typeof x === 'string') return [x];
  if (typeof x !== 'function') return [];
  const t = x.toString(), out = [];
  for (const m of t.matchAll(/"((?:[^"\\]|\\.){12,})"|`((?:[^`\\]|\\.){12,})`/g)) out.push((m[1] || m[2]).replace(/\\"/g, '"').replace(/\$\{[^}]*\}/g, '…'));
  return out;
}

function scanScene(id, sc) {
  const r = { cast: new Set(), lines: [], fx: [], choices: [], calls: [], reads: new Set(), duels: [], narr: 0, words: 0 };
  if (typeof sc.when === 'function') for (const x of reads(sc.when)) r.reads.add(x);
  // Pfade folgen auch Sprungmarken: { label }, { jump } (mit/ohne when), Optionen mit goto und Duelle mit gotoWin/gotoLose. Eine Marke
  // gilt unter dem gemeinsamen Anfang aller Wege, die zu ihr führen (Durchfall eingeschlossen); Rücksprünge (Schleifen) zählen nicht.
  const lcp = (ps) => { let n = 0; while (ps.every(q => n < q.length && q[n] === ps[0][n])) n++; return ps[0].slice(0, n); };
  const walk = (steps, pathA) => {
    const pending = {}; let cur = pathA;
    const edge = (l, q) => { if (l != null) (pending[l] = pending[l] || []).push(q); };
    for (const st of steps || []) {
      if (!st) continue;
      if (st.label != null) { const inc = (pending[st.label] || []).slice(); if (cur) inc.push(cur); cur = inc.length ? lcp(inc) : pathA.concat('nur über Rücksprung'); }
      if (!cur) cur = pathA.concat('nur über Rücksprung');
      let p = cur;
      if (st.when != null) { const c = fn(st.when); p = cur.concat('wenn ' + short(c, 140)); for (const x of reads(st.when)) r.reads.add(x); }
      if (st.jump != null) { edge(st.jump, p); cur = st.when != null ? cur.concat('wenn nicht ' + short(fn(st.when), 140)) : null; continue; }
      const txt = st.text;
      for (const k of ['text', 'think', 'run', 'say']) if (typeof st[k] === 'function') for (const x of reads(st[k])) r.reads.add(x);
      if (st.say) {
        if (st.say !== 'rowan') r.cast.add(st.say);
        for (const l of literals(txt)) { r.lines.push({ who: st.say, text: l, path: p }); r.words += l.split(/\s+/).length; }
      } else if (st.think || txt) { r.narr++; for (const l of literals(st.think || txt)) r.words += l.split(/\s+/).length; }
      if (st.enter) for (const e of [].concat(st.enter)) { const eid = typeof e === 'string' ? e : (e && (e.id || e.who)); if (eid && eid !== 'rowan') r.cast.add(eid); }
      if (st._h) {
        const [k, ...a] = st._h;
        r.fx.push({ k, a: a.map(v => v == null ? '' : String(v)), path: p });
        if (k === 'aff' || k === 'met' || k === 'deck') r.cast.add(a[0]);
      }
      if (st.flag) r.fx.push({ k: 'flag', a: [st.flag], path: p });
      if (st.unflag) r.fx.push({ k: 'unflag', a: [st.unflag], path: p });
      for (const k of Object.keys(st.add || {})) if (!/^aff_/.test(k) || !st._h) r.fx.push({ k: 'var+', a: [k, String(st.add[k])], path: p });
      for (const k of Object.keys(st.set || {})) r.fx.push({ k: 'var=', a: [k, JSON.stringify(st.set[k])], path: p });
      if (st.run && !st._h) { const t = st.run.toString(); for (const m of t.matchAll(/s\.flags\[["']([^"']+)["']\]\s*=\s*true/g)) r.fx.push({ k: 'flag', a: [m[1]], path: p }); }
      if (st.scene) r.calls.push({ to: st.scene, path: p });
      if (st.duel) { r.duels.push({ opp: st.opponent || st.duel, path: p }); walk(st.onWin, p.concat('Sieg')); walk(st.onLose, p.concat('Niederlage'));
        edge(st.gotoWin, p.concat('Sieg')); edge(st.gotoLose, p.concat('Niederlage')); if (st.gotoWin && st.gotoLose && st.when == null) cur = null; }
      if (st.choice) {
        const ch = { prompt: short(typeof st.prompt === 'string' ? st.prompt : '', 160), path: p, options: [] };
        for (const o of st.choice) {
          const label = short(typeof o.text === 'string' ? o.text : (literals(o.text)[0] || '(dynamisch)'), 120);
          let q = p.concat('Option „' + label + '“');
          if (o.when != null) { q = q.concat('wenn ' + short(fn(o.when), 120)); for (const x of reads(o.when)) r.reads.add(x); }
          if (o.flag) r.fx.push({ k: 'flag', a: [o.flag], path: q });
          const before = r.fx.length;
          walk(o.steps, q); edge(o.goto, q);
          ch.options.push({ text: label, cond: o.when != null ? short(fn(o.when), 120) : '', fxFrom: before, fxTo: r.fx.length, flag: o.flag || '' });
        }
        r.choices.push(ch);
      }
      if (st.end && st.when == null) cur = null;
    }
  };
  walk(sc.steps, []);
  return r;
}

// Text ab der öffnenden Klammer bis zur passenden schließenden (Zeichenketten, Template-Strings und Kommentare übersprungen)
function balanced(t, i) {
  let d = 0, q = null;
  for (let j = i; j < t.length; j++) {
    const ch = t[j];
    if (q) { if (ch === '\\') { j++; continue; } if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'" || ch === '`') { q = ch; continue; }
    if (ch === '/' && t[j + 1] === '/') { const e = t.indexOf('\n', j); if (e < 0) return t.slice(i); j = e; continue; }
    if (ch === '[' || ch === '{' || ch === '(') d++;
    else if (ch === ']' || ch === '}' || ch === ')') { d--; if (d === 0) return t.slice(i, j + 1); }
  }
  return t.slice(i);
}

// Aufrufpfade vererben (innerhalb einer Erzähleinheit): Eine Szene, die nur über { scene: X } aus einer anderen Szene DERSELBEN
// Szenenkarte erreicht wird, läuft nur unter der Bedingung dieses Aufrufs (z. B. dock_cases_lost nur nach dem Sprung „wenn nicht
// !ferry_table_lost“ in dock_consequences, Karte ferry_docks). Die Bedingung wird allen Wirkungen, Zeilen, Auswahlen und Duellen der
// aufgerufenen Szene vorangestellt; unbedingt bleibt sie nur, wenn mindestens ein Aufruf ohne Bedingung aus einer selbst unbedingten
// Szene kommt. Zwei Aufrufe derselben Szene, die sich nur in „wenn X“ / „wenn nicht X“ am Ende unterscheiden, gelten zusammen als
// unbedingt. Wurzeln (Pfad wie bisher, über „sicher“ entscheidet die Karte): Szenen mit eigenem Auslöser (Ereignis, Platz auf der
// Karte), ohne Aufrufer, ohne Karte, mit Aufruf aus einer Hülle (99-talk-route.js) oder aus einer anderen Karte.
function inheritCallPaths(scenes, unitOf) {
  const unit = (id) => unitOf[id] || null;
  const root = (s) => !unit(s.id) || s.events.length || s.places.length || !s.callers.length
    || s.callers.some(c => !scenes[c] || scenes[c].kind === 'wrap' || unit(c) !== unit(s.id));
  const neg = (a, b) => a === 'wenn nicht ' + b.slice(5) && /^wenn /.test(b);
  const merge = (paths) => {     // Pfade eines Aufrufers: Gegenstücke „wenn X“ / „wenn nicht X“ am Ende zusammenlegen
    let ps = paths.map(p => p.slice());
    for (let again = true; again;) {
      again = false;
      for (let i = 0; i < ps.length && !again; i++) for (let j = 0; j < ps.length && !again; j++) {
        const p = ps[i], q = ps[j], n = p.length;
        if (i === j || !n || q.length !== n || !neg(p[n - 1], q[n - 1])) continue;
        if (p.slice(0, -1).some((x, k) => x !== q[k])) continue;
        ps = ps.filter((_, k) => k !== i && k !== j).concat([p.slice(0, -1)]); again = true;
      }
    }
    return ps;
  };
  const ip = {};
  for (const s of Object.values(scenes)) if (root(s)) ip[s.id] = [];
  for (let changed = true, round = 0; changed && round < 50; round++) {
    changed = false;
    for (const s of Object.values(scenes)) {
      if (root(s)) continue;
      let best = null;
      for (const cid of s.callers) {
        if (ip[cid] == null) continue;
        for (const cp of merge(scenes[cid].calls.filter(c => c.to === s.id).map(c => c.path))) {
          const p = ip[cid].length || cp.length ? ip[cid].concat(['über ' + cid], cp) : [];
          if (!best || p.length < best.length) best = p;
        }
      }
      if (best && (ip[s.id] == null || best.length < ip[s.id].length)) { ip[s.id] = best; changed = true; }
    }
  }
  for (const s of Object.values(scenes)) {
    const p = ip[s.id]; if (!p || !p.length) continue;
    s.inherited = p;
    for (const x of s.fx) x.path = p.concat(x.path);
    for (const x of s.lines) x.path = p.concat(x.path);
    for (const x of s.choices) x.path = p.concat(x.path);
    for (const x of s.duels) x.path = p.concat(x.path);
  }
}

let CACHE = null;
function index() {
  if (CACHE) return CACHE;
  const S = load(SRC), W = S.world;
  const bible = fs.existsSync(path.join(ROOT, 'pa-data.json')) ? JSON.parse(fs.readFileSync(path.join(ROOT, 'pa-data.json'), 'utf8')) : null;
  const kn = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'knowledge.json'), 'utf8'));
  const scenes = {};
  for (const id of S.order) {
    const sc = S.scenes[id], f = S.from[id];
    const x = scanScene(id, sc);
    scenes[id] = { id, file: f, kind: KIND(f), cast: [...x.cast].filter(Boolean).sort(), lines: x.lines, fx: x.fx, choices: x.choices,
      calls: x.calls, reads: [...x.reads].sort(), duels: x.duels, words: x.words, events: [], places: [], callers: [], src: [] };
  }
  // Auslöser: Ereignisse (Tag/Zeit), Plätze auf der Karte, aufrufende Szenen
  for (const ev of W.events || []) {
    const t = scenes[ev.scene]; if (!t) continue;
    t.events.push({ id: ev.id, day: ev.day == null ? null : ev.day, from: ev.from || null, to: ev.to || null, once: ev.once !== false, at: ev.at || null });
  }
  for (const [lid, loc] of Object.entries(W.locations || {})) for (const o of (loc.objects || []).concat(loc.actions || [])) {
    const d = Object.getOwnPropertyDescriptor(o, 'scene'); if (!d || d.get) continue;
    const t = scenes[d.value]; if (!t) continue;
    if (t.places.length < 12 && !t.places.some(p => p.lid === lid && p.who === (o.sprite || ''))) t.places.push({ lid, who: o.sprite || '', label: o.label || '' });
  }
  for (const s of Object.values(scenes)) for (const c of s.calls) if (scenes[c.to] && !scenes[c.to].callers.includes(s.id)) scenes[c.to].callers.push(s.id);
  { const unitOf = {}; for (const c of Object.values(C.readCards())) for (const id of c.covers) unitOf[id] = c.id; inheritCallPaths(scenes, unitOf); }
  // Fundstellen aus dem Wissenskatalog (von Hand gepflegte Tage/Zeiten)
  for (const [key, f] of Object.entries(kn.facts)) for (const s of f.sources || []) {
    const t = scenes[s.scene]; if (!t) continue;
    if (t.src.length < 6 && !t.src.some(x => x.day === s.day && x.from === s.from)) t.src.push({ day: s.day || null, from: s.from || null, to: s.to || null });
  }
  // Textscan: Flags, die außerhalb von when-Funktionen gelesen werden (Ereignis-Bedingungen, Helfer, Plätze sind Closures und
  // im geladenen Objekt nicht lesbar). Jede Erwähnung eines anderswo gesetzten Flags zählt als Lesen – in einem Szenen-Block für diese
  // Szene, sonst für die Szene(n), die in derselben Zeile genannt werden, sonst für die Datei („Logik in <datei>“).
  const flagNames = new Set();
  for (const s of Object.values(scenes)) for (const e of s.fx) { if (e.k === 'flag' || e.k === 'unflag') flagNames.add(e.a[0]); if (e.k === 'met') flagNames.add('met_' + e.a[0]); }
  const fileReads = {};
  const tok = /["'`.]([a-z][a-z0-9_]{3,})(?=["'`\]\s,;)&|!=<>?:])/g;
  const defRe = /^(?:scene\("([^"]+)"|TALK\("([a-z]+)",\s*"([a-z0-9_@]+)")/gm;
  const noSet = (x) => x.replace(/\b(LEARN|TELL|WITNESS|FEEL|NOTE)\((?:[^()]|\([^()]*\))*\)/g, '');
  for (const f of require('../lib').files(SRC)) {
    const text = fs.readFileSync(path.join(SRC, f), 'utf8'), ranges = [];
    for (const m of text.matchAll(defRe)) {
      const id = m[1] || ('talk_' + m[2] + '_' + m[3]), open = m.index + m[0].indexOf('(');
      const seg = balanced(text, open); ranges.push([m.index, open + seg.length]);
      const s = scenes[id]; if (!s) continue;
      const own = new Set(s.fx.filter(e => e.k === 'flag').map(e => e.a[0])), body = noSet(seg);
      for (const x of body.matchAll(tok)) { if (flagNames.has(x[1]) && !own.has(x[1])) s.reads.push('flag:' + x[1]); else if (kn.facts[x[1]]) s.reads.push('knows:' + x[1]); }
    }
    // außerhalb der Szenen: Zeile für Zeile (Ereignisse, Plätze, Helfer)
    let pos = 0;
    for (const line of text.split('\n')) {
      const at = pos; pos += line.length + 1;
      if (ranges.some(([x, y]) => at >= x && at < y) || /^\s*\/\//.test(line)) continue;
      const fl = [...line.matchAll(tok)].map(m => m[1]).filter(x => flagNames.has(x)); if (!fl.length) continue;
      const sc = [...line.matchAll(/["'`]([a-z][a-z0-9_@]{2,})["'`]/g)].map(m => m[1]).filter(x => scenes[x] && !flagNames.has(x));
      const sets = /flag:\s*["'`]|flags\[[^\]]+\]\s*=(?!=)|flags\.\w+\s*=(?!=)/.test(line);
      if (sets && !/(when|if|\?|&&|\|\|)/.test(line.replace(/flag:\s*["'`][^"'`]+["'`]/, ''))) continue;
      if (sc.length) for (const x of sc) scenes[x].reads.push(...fl.map(v => 'flag:' + v));
      else (fileReads[path.basename(f)] = fileReads[path.basename(f)] || new Set()), fl.forEach(v => fileReads[path.basename(f)].add(v));
    }
  }
  for (const s of Object.values(scenes)) s.reads = [...new Set(s.reads)].sort();
  // Ids der Figuren (Bibel) – Klassenkameraden = Erstsemester-Studierende außer Rowan
  const CAST = bible ? bible.cast.CAST : {};
  const classmates = Object.keys(CAST).filter(k => CAST[k].group === 'student' && CAST[k].year === 1 && k !== 'rowan');
  CACHE = { S, W, scenes, fileReads, bible, CAST, classmates, facts: kn.facts, relBase: kn.relBase || {}, relEvents: kn.relEvents || [], fn, short, reads, literals };
  return CACHE;
}

// Effekte lesbar
function fxText(e, I) {
  const F = I && I.facts, a = e.a;
  const fact = (k) => (F && F[k]) ? k + ' („' + short(F[k].text, 90) + '“)' : k;
  switch (e.k) {
    case 'aff': return 'Affection ' + a[0] + ' ' + (Number(a[1]) > 0 ? '+' : '') + a[1] + (a[2] ? ' (' + short(a[2], 80) + ')' : '');
    case 'met': return 'lernt ' + a[0] + ' kennen' + (a[1] ? ' (' + a[1] + ')' : '');
    case 'deck': return 'kennt Deck von ' + a[0];
    case 'note': return 'Notiz ' + a[0] + ': „' + short(a[1], 90) + '“';
    case 'rel': return 'weiß von Beziehung ' + a[0] + '–' + a[1];
    case 'learn': return 'Rowan erfährt ' + a.map(fact).join(', ');
    case 'tell': return a[0] + ' erfährt von Rowan ' + a.slice(1).map(fact).join(', ');
    case 'witness': return a[0] + ' bezeugt ' + a.slice(1).map(fact).join(', ');
    case 'feel': return 'Haltung ' + a[0] + '→' + a[1] + ' ' + (Number(a[2]) > 0 ? '+' : '') + a[2] + (a[3] ? ' (' + short(a[3], 60) + ')' : '');
    case 'photo': return 'Pippa-Foto „' + short(a[1], 60) + '“';
    case 'flag': return '+' + a[0];
    case 'unflag': return '−' + a[0];
    case 'var+': return '$' + a[0] + ' += ' + a[1];
    case 'var=': return '$' + a[0] + ' = ' + short(a[1], 40);
    default: return e.k + ' ' + a.join(' ');
  }
}

// Zeitpunkt einer Szene (nur Hinweise aus dem Code; die Karte führt den maßgeblichen Wert)
function when(s) {
  const e = s.events.find(e => e.day != null);
  if (e) return { day: e.day, from: e.from, to: e.to, how: 'Ereignis ' + e.id };
  const k = s.src.find(x => x.day != null);
  if (k) return { day: k.day, from: k.from, to: k.to, how: 'Wissenskatalog' };
  return null;
}

function reset() { CACHE = null; }

module.exports = { balanced, index, reset, fxText, when, KIND, ROOT, SRC };
