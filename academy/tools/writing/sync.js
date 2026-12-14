// Hält das Schreibsystem (academy/writing/) mit dem Code in Einklang.
//   node academy/tools/writing/sync.js           legt fehlende Szenenkarten/Figurendateien an, erneuert alle erzeugten Blöcke,
//                                                 STRUCTURE.md, MAIN_PLOT.md (Verlauf) und SYSTEMS.md
//   node academy/tools/writing/sync.js --check   ändert nichts; Exit 1, wenn etwas fehlt, veraltet oder unvollständig ist (npm test)
// Handgeschriebenes (Frontmatter, Abschnitte über dem GEN-Block) bleibt unangetastet; nur Karten, deren Tag nicht zum Ordner passt,
// werden verschoben.
const fs = require('fs'), path = require('path');
const C = require('./cards'), { proposeUnits } = require('./units');
const MD = require('./model');
const CHECK = process.argv.includes('--check');
const WR = C.WR, REL = (p) => path.relative(path.join(WR, '..', '..'), p);
const problems = [], writes = [];
const put = (p, text) => { const old = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; if (old === text) return; if (CHECK) problems.push((old == null ? 'fehlt: ' : 'veraltet: ') + REL(p)); else { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text, 'utf8'); writes.push(REL(p)); } };
const CARD_ORDER = ['id', 'title', 'day', 'time', 'block', 'strand', 'duty', 'thread', 'covers', 'status'];
const TODO = (t) => /\bTODO\b/.test(t || '');

// ── 1. Fehlende Szenenkarten anlegen ──────────────────────────────────────────────────────────────────────────────────────
const FILE_DAY = [[/^(1\d|3\d|40|46-isle|47)/, '1'], [/^(46-day2|50|51|97)/, '2'], [/^42-/, '3'], [/^42b/, '3-5'], [/^52-|^52b/, '5'], [/^53/, '6'],
  [/^54/, '11'], [/^55-/, '12'], [/^55b/, '26'], [/^56/, '2-14'], [/^57/, '7-20'], [/^58/, '15-23'], [/^59/, '24-26'], [/^4[134]-|^52c/, '2-26'], [/^45/, 'rahmen']];
const FILE_STRAND = [[/^5[6-9]-arc1/, 'main'], [/^(41|42|42b|43|44|52b|52c)-/, 'side'], [/^45-/, 'frame']];
function createMissing() {
  const M = MD.model(), I = M.I;
  const story = Object.values(I.scenes).filter(s => s.kind === 'story'), loose = story.filter(s => !M.unitOf[s.id]);
  if (!loose.length) return 0;
  const units = proposeUnits(I), made = [];
  for (const [u, ids] of Object.entries(units)) {
    const free = ids.filter(id => !M.unitOf[id]); if (!free.length) continue;
    const uid = M.cards[u] ? u + '_2' : u;
    const f = I.scenes[free[0]].file;
    let w = null; for (const id of free) { w = M.X.when(I.scenes[id]); if (w) break; }
    let day = w ? String(w.day) : null;
    if (!day) for (const [re, d] of FILE_DAY) if (re.test(f)) { day = d; break; }
    let strand = /^meet_/.test(uid) ? 'character' : 'spine'; for (const [re, s] of FILE_STRAND) if (re.test(f)) { strand = s; break; }
    const ev = free.some(id => I.scenes[id].events.some(e => e.day != null));
    const fm = { id: uid, title: 'TODO', day: day || '?', time: (w && w.from) || '', block: '', strand, duty: ev ? 'mandatory' : 'optional', covers: free, status: 'neu' };
    const hand = '\n# ' + 'TODO Titel' + '\n\n## Kurzfassung\nTODO: ein bis drei Sätze – was passiert, aus Rowans Sicht.\n\n## Festgelegt\n- TODO: was ab hier als Kanon gilt (Fakten, Folgen der Entscheidungen, wer was weiß).\n\n## Ton\nTODO: Stimmung, Tempo, Humorlage, wer die Szene trägt.\n\n## Offene Fäden\n- TODO (oder „keine“)\n';
    const card = { fm, hand, gen: '' };
    const p = cardPath(fm);
    if (!CHECK) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, C.join(fm, CARD_ORDER, hand, ''), 'utf8'); writes.push(REL(p)); }
    made.push(uid);
  }
  if (CHECK) problems.push('Code-Szenen ohne Szenenkarte: ' + loose.map(s => s.id).slice(0, 30).join(', ') + (loose.length > 30 ? ' …' : '') + ' → node academy/tools/writing/sync.js');
  return made.length;
}
function cardPath(fm) {
  const r = C.dayRange(fm.day), M = MD.model();
  if (!r) return path.join(WR, 'scenes', /^rahmen$/i.test(fm.day) ? 'rahmen' : 'ohne-tag', fm.id + '.md');
  const act = MD.actOf(fm.day, M.I.bible), a = act ? 'a' + act.n : 'a?';
  return path.join(WR, 'scenes', a, 'd' + String(r.a).padStart(2, '0'), fm.id + '.md');
}

// ── 2. Erzeugter Block einer Szenenkarte ──────────────────────────────────────────────────────────────────────────────────
const LIM = (arr, n, more) => arr.length > n ? arr.slice(0, n).concat([more(arr.length - n)]) : arr;
function srcLine(file, id) {
  const t = fs.readFileSync(require('../lib').find(MD.model().X.SRC, file), 'utf8'), i = t.indexOf('scene("' + id + '"');
  return i < 0 ? file : file + ':' + (t.slice(0, i).split('\n').length);
}
function fxShort(e, M) {
  if (e.k === 'witness') { const w = e.a[0].split(','); const who = w.length > 4 ? (w.includes('rowan') ? 'Rowan und ' : '') + (w.length - (w.includes('rowan') ? 1 : 0)) + ' Anwesende' : w.join(', '); return who + ' bezeugen ' + e.a.slice(1).map(k => k + (M.I.facts[k] ? ' („' + M.I.short(M.I.facts[k].text, 70) + '“)' : '')).join(', '); }
  return M.X.fxText(e, M.I);
}
function genCard(c) {
  const M = MD.model(), I = M.I, out = [];
  const sc = c.covers.map(id => I.scenes[id]).filter(Boolean);
  const words = sc.reduce((n, s) => n + s.words, 0);
  out.push('## Aus dem Code', '');
  out.push('**Code-Szenen** (' + sc.length + ', zusammen ~' + words + ' Wörter; lesen: `node academy/tools/dump.js <id>`):');
  out.push(...LIM(sc.map(s => '- `' + s.id + '` — ' + srcLine(s.file, s.id) + ' · ~' + s.words + ' Wörter'), 40, n => '- … und ' + n + ' weitere (siehe `covers`)'));
  // Auslöser
  const trig = [];
  for (const s of sc) {
    for (const e of s.events) trig.push('Ereignis `' + e.id + '` → `' + s.id + '`' + (e.day != null ? ', Tag ' + e.day : '') + (e.from ? ' ' + e.from + (e.to ? '–' + e.to : '') : '') + (e.once ? '' : ', wiederholbar'));
    for (const p of s.places) trig.push('Platz `' + p.lid + '`' + (p.who ? ' (' + p.who + ')' : '') + ' → `' + s.id + '`');
    for (const k of s.callers) if (!c.covers.includes(k)) trig.push('aufgerufen von `' + k + '` in ' + MD.label(M.owner(k), M));
  }
  out.push('', '**Auslöser:**'); out.push(...(trig.length ? LIM([...new Set(trig)], 25, n => '- … und ' + n + ' weitere').map(t => /^- /.test(t) ? t : '- ' + t) : ['- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)']));
  // Voraussetzungen: was diese Szene liest, und wo es entsteht
  const rd = [...new Set(sc.flatMap(s => s.reads))].filter(r => !/^flag:(chat|talk|shop|deck_known|pl_|or_)\w*_(seen|done|\d)$/.test(r));
  const pre = [];
  for (const r of rd) {
    const set = (M.setters[r] || []).filter(x => x.u !== c.id);
    const where = [...new Set(set.map(x => MD.label(x.u, M) + (x.e.path.length ? ' [' + M.I.short(MD.pathStr(x.e.path), 70) + ']' : '')))];
    if (/^flag:/.test(r) && !where.length && (M.setters[r] || []).length) continue;     // nur innerhalb dieser Szene gesetzt
    pre.push('- ' + rlabel(r, M) + (where.length ? ' ← ' + LIM(where, 4, n => '+' + n).join('; ') : ' ← (Motor/Hülle oder nie gesetzt)'));
  }
  out.push('', '**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**'); out.push(...(pre.length ? LIM(pre, 40, n => '- … und ' + n + ' weitere') : ['- nichts']));
  // Entscheidungen
  const ch = [];
  for (const s of sc) for (const x of s.choices) {
    ch.push('- ' + (sc.length > 1 ? '`' + s.id + '` ' : '') + (x.prompt ? '„' + x.prompt + '“' : 'Auswahl') + (x.path.length ? ' [' + M.I.short(MD.pathStr(x.path), 90) + ']' : ''));
    for (const o of x.options) {
      const fx = s.fx.slice(o.fxFrom, o.fxTo).filter(e => e.path.length === x.path.length + 1 + (o.cond ? 1 : 0)).map(e => fxShort(e, M));
      if (o.flag) fx.unshift('+' + o.flag);
      ch.push('  - „' + o.text + '“' + (o.cond ? ' (nur wenn ' + o.cond + ')' : '') + (fx.length ? ' → ' + M.I.short(fx.join('; '), 260) : ''));
    }
  }
  out.push('', '**Entscheidungen des Spielers:**'); out.push(...(ch.length ? LIM(ch, 80, n => '- … und ' + n + ' weitere Zeilen') : ['- keine']));
  // Wirkungen außerhalb von Optionen
  const fx = [];
  for (const s of sc) for (const e of s.fx) {
    if (e.path.some(p => /^Option /.test(p))) continue;
    if (['unflag'].includes(e.k) && /^follow_/.test(e.a[0])) continue;
    fx.push('- ' + fxShort(e, M) + (e.path.length ? ' — ' + M.I.short(MD.pathStr(e.path), 110) : '') + (sc.length > 1 ? ' (`' + s.id + '`)' : ''));
  }
  out.push('', '**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**'); out.push(...(fx.length ? LIM([...new Set(fx)], 60, n => '- … und ' + n + ' weitere') : ['- keine']));
  // Figuren
  const cast = {};
  for (const s of sc) { for (const w of s.cast) cast[w] = cast[w] || 0; for (const l of s.lines) cast[l.who] = (cast[l.who] || 0) + 1; }
  const fig = Object.entries(cast).filter(([w]) => w !== 'rowan').sort((a, b) => b[1] - a[1]).map(([w, n]) => w + ' (' + n + ')');
  out.push('', '**Figuren (Anzahl Redezeilen):** ' + (fig.length ? fig.join(', ') : '—'));
  // Wirkt weiter
  const later = [];
  const mine = new Set(); for (const s of sc) for (const e of s.fx) { if (e.k === 'flag') mine.add('flag:' + e.a[0]); if (e.k === 'learn') e.a.forEach(k => mine.add('knows:' + k)); if (e.k === 'var+' || e.k === 'var=') mine.add('var:' + e.a[0]); }
  for (const r of mine) { const rs = [...new Set((M.readers[r] || []).map(x => x.u).filter(u => u !== c.id))]; if (rs.length) later.push('- ' + rlabel(r, M) + ' → ' + LIM(rs.map(u => MD.label(u, M)), 6, n => '+' + n).join(', ')); }
  out.push('', '**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**'); out.push(...(later.length ? LIM(later, 40, n => '- … und ' + n + ' weitere') : ['- nirgends (noch)']));
  return out.join('\n') + '\n';
}
function rlabel(r, M) {
  const [k, ...v] = r.split(':'); const x = v.join(':');
  if (k === 'knows') return 'weiß `' + x + '`' + (M.I.facts[x] ? ' („' + M.I.short(M.I.facts[x].text, 70) + '“)' : '');
  if (k === 'heard') return 'hat gehört `' + x + '`';
  if (k === 'aff') return 'Affection ' + x;
  if (k === 'scene') return 'Szene `' + x + '` gesehen';
  if (k === 'var') return '$' + x;
  return '`' + x + '`';
}

// ── 3. STRUCTURE.md, MAIN_PLOT.md (Verlauf), SYSTEMS.md ───────────────────────────────────────────────────────────────────
function genStructure() {
  const M = MD.model(), I = M.I, cards = MD.sortCards(Object.values(M.cards), I), out = [];
  out.push('# Makrostruktur der Kampagne', '', '> ERZEUGT von `node academy/tools/writing/sync.js` aus den Szenenkarten (`writing/scenes/**`). Nicht von Hand ändern: Titel, Tag, Zeit, Block, Strang, Pflicht und Kurzfassung stehen in der jeweiligen Karte.', '',
    'Legende: **Strang** ' + Object.entries(MD.STRAND_DE).map(([k, v]) => '`' + k + '` ' + v).join(', ') + ' · **Pflicht** ' + Object.entries(MD.DUTY_DE).map(([k, v]) => '`' + k + '` ' + v).join(', ') + '. Bedeutung und Leseregeln: `writing/README.md`.', '');
  const acts = I.bible ? I.bible.plot.ACTS : [];
  let lastAct = null, lastDay = null, lastBlock = null;
  const stats = {}; for (const c of cards) { const k = (c.fm.strand || '?') + '/' + (c.fm.duty || '?'); stats[k] = (stats[k] || 0) + 1; }
  out.push('Karten: ' + cards.length + ' · ' + Object.entries(stats).sort().map(([k, n]) => k + ' ' + n).join(' · '), '');
  for (const c of cards) {
    const r = C.dayRange(c.fm.day), act = MD.actOf(c.fm.day, I.bible);
    const actKey = act ? act.id : (/^rahmen$/i.test(c.fm.day) ? 'rahmen' : 'ohne');
    if (actKey !== lastAct) { out.push('', act ? '## Akt ' + act.n + ': ' + act.title + ' (Tag ' + act.days[0] + '–' + act.days[1] + ')' : (actKey === 'rahmen' ? '## Rahmen (täglich)' : '## Ohne Tag'), ''); if (act) out.push('_Stimmung:_ ' + act.mood, ''); lastAct = actKey; lastDay = null; }
    const dk = r ? (r.a === r.b ? 'Tag ' + r.a : 'Tag ' + r.a + '–' + r.b + ' (frei im Zeitraum)') : '';
    if (dk !== lastDay) { if (dk) out.push('### ' + dk, ''); lastDay = dk; lastBlock = null; }
    if ((c.fm.block || '') !== lastBlock) { if (c.fm.block) out.push('**' + c.fm.block + '**', ''); lastBlock = c.fm.block || ''; }
    const sum = (c.sec['Kurzfassung'] || '').split('\n')[0];
    const rel = path.relative(WR, c.path).split(path.sep).join('/');
    out.push('- ' + (c.fm.time ? c.fm.time + ' ' : '') + '[' + (c.fm.title || c.id) + '](' + rel + ') `' + (c.fm.strand || '?') + '` `' + (c.fm.duty || '?') + '` — ' + (TODO(sum) ? '_(Kurzfassung fehlt)_' : sum));
  }
  return out.join('\n') + '\n';
}
function genMainPlot() {
  const M = MD.model(), I = M.I, cards = MD.sortCards(Object.values(M.cards).filter(c => c.fm.strand === 'main'), I), out = [];
  out.push('## Verlauf des Hauptplots (aus den Karten, Strang `main`)', '');
  for (const c of cards) {
    out.push('### ' + MD.dayStr(c.fm.day) + (c.fm.time ? ', ' + c.fm.time : '') + ' — ' + (c.fm.title || c.id) + ' (`' + c.id + '`, ' + (MD.DUTY_DE[c.fm.duty] || c.fm.duty) + ')', '');
    out.push(c.sec['Kurzfassung'] || '_(Kurzfassung fehlt)_', '');
    if (c.sec['Festgelegt']) out.push('Festgelegt:', c.sec['Festgelegt'], '');
  }
  return out.join('\n');
}
function genSystems() {
  const M = MD.model(), I = M.I, byFile = {};
  for (const s of Object.values(I.scenes)) if (s.kind === 'system') (byFile[s.file] = byFile[s.file] || []).push(s.id);
  const files = require('../lib').files(M.X.SRC).filter(f => M.X.KIND(f) === 'system');
  const out = ['# Systeme und Module (kein Erzählstrang)', '', '> ERZEUGT von `node academy/tools/writing/sync.js`. Diese Dateien sind Mechanik (Jobs, Handel, Geschenke, Ladder, Stadtfiguren …).', '> Sie haben keine Szenenkarten; ihr Kopfkommentar ist die Schnittstelle. Wer dort schreibt, liest den Kopfkommentar der Datei und', '> die Figurendatei der beteiligten Figur. Die Ladder (`50l-*`, `99z-*`) ist ein geschlossenes Modul (siehe `CLAUDE.md`).', ''];
  for (const f of files) {
    const t = fs.readFileSync(path.join(M.X.SRC, f), 'utf8').split('\n').slice(1, 4).map(l => l.replace(/^\(function\(world,scene\)\{\s*/, '').replace(/^\/\/\s?/, '').trim()).filter(Boolean).join(' ');
    const ids = byFile[path.basename(f)] || [];
    out.push('## `' + path.basename(f) + '`', '', M.I.short(t, 400), '', ids.length ? 'Szenen (' + ids.length + '): ' + LIM(ids.map(i => '`' + i + '`'), 25, n => '… +' + n).join(' ') : 'Keine eigenen Szenen (Daten/Helfer).', '');
  }
  return out.join('\n') + '\n';
}

// ── 4. Figurendateien ────────────────────────────────────────────────────────────────────────────────────────────────────
const CH = require('./chargen');

// ── Ablauf ───────────────────────────────────────────────────────────────────────────────────────────────────────────────
const n = createMissing();
if (n) MD.reset();
const M = MD.model();
// Karten prüfen, verschieben, GEN erneuern
const allStory = new Set(Object.values(M.I.scenes).filter(s => s.kind === 'story').map(s => s.id)), seen = {};
for (const c of Object.values(M.cards)) {
  for (const id of c.covers) { if (!M.I.scenes[id]) problems.push(REL(c.path) + ': covers nennt unbekannte Szene `' + id + '`'); if (seen[id]) problems.push('Szene `' + id + '` steht in zwei Karten: ' + seen[id] + ', ' + c.id); seen[id] = c.id; }
  if (!MD.STRANDS.includes(c.fm.strand)) problems.push(REL(c.path) + ': strand „' + c.fm.strand + '“ unbekannt (' + MD.STRANDS.join('|') + ')');
  if (!MD.DUTIES.includes(c.fm.duty)) problems.push(REL(c.path) + ': duty „' + c.fm.duty + '“ unbekannt (' + MD.DUTIES.join('|') + ')');
  if (!C.dayRange(c.fm.day) && !/^rahmen$/i.test(c.fm.day)) problems.push(REL(c.path) + ': day „' + c.fm.day + '“ (Zahl, Spanne „7-20“ oder „rahmen“)');
  if (CHECK && (TODO(c.fm.title) || TODO(c.hand))) problems.push(REL(c.path) + ': Handteil unvollständig (TODO)');
  const want = cardPath(c.fm);
  const text = C.join(c.fm, CARD_ORDER, c.hand, genCard(c));
  if (want !== c.path) { if (CHECK) problems.push(REL(c.path) + ' gehört nach ' + REL(want)); else { fs.mkdirSync(path.dirname(want), { recursive: true }); fs.renameSync(c.path, want); writes.push('verschoben: ' + REL(want)); c.path = want; } }
  put(c.path, text);
}
for (const id of allStory) if (!seen[id] && CHECK) { /* oben gemeldet */ }
// Offene Punkte (writing/OPEN.md): jedes Kennzeichen muss eine Szene, Karte oder Figur sein, jede Nummer einmalig
{ const OP = require('./open'), ids = new Set();
  for (const o of OP.load()) {
    if (ids.has(o.id)) problems.push('writing/OPEN.md: ' + o.id + ' doppelt'); ids.add(o.id);
    if (!o.tags.length) problems.push('writing/OPEN.md: ' + o.id + ' ohne Kennzeichen {…}');
    for (const t of o.tags) if (!M.I.scenes[t] && !M.cards[t] && !M.I.CAST[t] && !(M.I.W.cast || {})[t] && !M.mates.includes(t)) problems.push('writing/OPEN.md: ' + o.id + ' nennt unbekanntes Kennzeichen `' + t + '` (Szene, Karte oder Figur)');
  } }
put(path.join(WR, 'STRUCTURE.md'), genStructure());
put(path.join(WR, 'SYSTEMS.md'), genSystems());
{ const p = path.join(WR, 'MAIN_PLOT.md'); if (fs.existsSync(p)) { const s = C.split(fs.readFileSync(p, 'utf8')); put(p, C.join(s.fm, ['title'], s.hand, genMainPlot())); } else problems.push('fehlt: ' + REL(p)); }
CH.sync(M, { put, problems, CHECK, REL });
// leere Ordner aufräumen
if (!CHECK) { const rm = (d) => { if (!fs.existsSync(d)) return; for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) rm(path.join(d, e.name)); if (d !== path.join(WR, 'scenes') && !fs.readdirSync(d).length) fs.rmdirSync(d); }; rm(path.join(WR, 'scenes')); }
if (CHECK) {
  if (problems.length) { console.error('Schreibsystem nicht aktuell (' + problems.length + '):\n  ' + problems.slice(0, 60).join('\n  ') + (problems.length > 60 ? '\n  …' : '') + '\nBeheben: node academy/tools/writing/sync.js, dann die TODO-Stellen von Hand füllen (writing/README.md).'); process.exit(1); }
  console.log('Schreibsystem aktuell: ' + Object.keys(M.cards).length + ' Szenenkarten, ' + M.mates.length + ' Figuren.');
} else console.log((n ? n + ' neue Karten; ' : '') + writes.length + ' Dateien geschrieben.' + (problems.length ? '\nHinweise:\n  ' + problems.join('\n  ') : ''));
