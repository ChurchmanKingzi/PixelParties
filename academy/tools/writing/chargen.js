// Figurendateien des Schreibsystems: writing/characters/<id>/profile.md (Profil + Wissen + Affection) und freetime.md
// (Orte, Gesprächsstufen, Zeilenvorrat, Abdeckung). Handteil bleibt, der GEN-Block wird erneuert. Aufruf über sync.js.
const fs = require('fs'), path = require('path');
const C = require('./cards'), MD = require('./model');
const WR = C.WR;
const LIM = (arr, n, more) => arr.length > n ? arr.slice(0, n).concat([more(arr.length - n)]) : arr;

// Tage der Gesprächsstufen (06-talk.js); week2 gilt bis zum Ende von Akt 1, solange es keine späteren Stufen gibt
const EPOCH_DAYS = { arrival: '1', post_placement: '1', evening1: '1', day2: '2', classes: '3, 5', club_fair: '3–4', bonfire: '5–6', town: '6–7', beach: '7', week2: 'ab 8', tod: 'Abend/Tag nach Truth or Dare (3–4)' };
const EPOCH_FIRST = { arrival: 1, post_placement: 1, evening1: 1, day2: 2, classes: 3, club_fair: 3, bonfire: 5, town: 6, beach: 7, week2: 8, tod: 3 };
// Phasen, die das Schreibsystem für Akt 1 vorsieht (feiner als der Motor heute: week2 deckt 8–26 ab)
const PLAN_PHASES = [['week2', 'Woche 2 (Tag 8–14)'], ['week3', 'Woche 3 (Tag 15–21)'], ['week4', 'Woche 4 bis Aktende (Tag 22–26)']];

// ── Zeilenvorrat (Wiederholungsbesuche) aus dem Quelltext: P_<ID> = [ … ], POOL.<id> = [ … ], SMALL.<id> = [ … ], SMALL = { <id>: [ … ] }
function arrayAt(t, i) {            // t[i] === '[' → Text bis zur passenden Klammer (Zeichenketten/Template-Strings werden übersprungen)
  let d = 0, q = null;
  for (let j = i; j < t.length; j++) {
    const ch = t[j];
    if (q) { if (ch === '\\') { j++; continue; } if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'" || ch === '`') { q = ch; continue; }
    if (ch === '/' && t[j + 1] === '/') { j = t.indexOf('\n', j); if (j < 0) return t.slice(i); continue; }
    if (ch === '[' || ch === '{' || ch === '(') d++;
    else if (ch === ']' || ch === '}' || ch === ')') { d--; if (d === 0) return t.slice(i, j + 1); }
  }
  return t.slice(i);
}
function topItems(arr) {             // Elemente der obersten Ebene eines Array-Literals
  const out = []; let d = 0, q = null, start = 1;
  for (let j = 1; j < arr.length - 1; j++) {
    const ch = arr[j];
    if (q) { if (ch === '\\') { j++; continue; } if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'" || ch === '`') { q = ch; continue; }
    if (ch === '/' && arr[j + 1] === '/') { const e = arr.indexOf('\n', j); j = e < 0 ? arr.length : e; continue; }
    if ('[{('.includes(ch)) d++; else if (']})'.includes(ch)) d--;
    else if (ch === ',' && d === 0) { out.push(arr.slice(start, j)); start = j + 1; }
  }
  out.push(arr.slice(start, arr.length - 1));
  return out.map(x => x.replace(/^\s*(\/\/[^\n]*\n\s*)*/g, '').trim()).filter(Boolean);
}
function pools(id, srcDir) {
  const out = [];
  for (const f of require('../lib').files(srcDir).filter(f => /^93-talk-g\d\.js$/.test(path.basename(f)))) {
    const t = fs.readFileSync(path.join(srcDir, f), 'utf8');
    const res = [new RegExp('const P_' + id.toUpperCase() + '\\s*=\\s*\\[', 'g'), new RegExp('(?:POOL|SMALL)\\.' + id + '\\s*=\\s*\\[', 'g'), new RegExp('^\\s+' + id + ':\\s*\\[', 'gm')];
    for (const re of res) for (const m of t.matchAll(re)) {
      const i = m.index + m[0].length - 1; const arr = arrayAt(t, i), line = t.slice(0, i).split('\n').length;
      if (arr.length < 40) continue;
      const items = topItems(arr).map(x => {
        const w = /^\{\s*when:\s*([\s\S]*?),\s*t:\s*/.exec(x);
        const cond = w ? w[1].replace(/\s+/g, ' ').trim() : '';
        const lit = [...x.matchAll(/"((?:[^"\\]|\\.){8,})"|`((?:[^`\\]|\\.){8,})`/g)].map(m => (m[1] || m[2]).replace(/\$\{[^}]*\}/g, '…'));
        return { cond, text: lit.join(' … ') || x.replace(/\s+/g, ' ').slice(0, 120) };
      });
      out.push({ file: path.basename(f), line, items });
    }
  }
  return out;
}

function profileTemplate(id, M) {
  const P = M.I.CAST[id] || {}, name = P.name || (M.I.W.cast[id] || {}).name || id;
  return [
    '', '# ' + name + ' — Profil', '',
    '> Grundlage: Bibel `cast.CAST.' + id + '` in `academy/pa-data.json` (look, voice, lines, traits, secret, likes/dislikes, gifts, events, bonds). Diese Datei **vertieft** die Bibel und wiederholt sie nicht; bei Widerspruch gilt die Bibel (Kanon: `plot.CANON`). Ab dem GEN-Block steht, was der Code über die Figur festlegt.',
    '', '## Kern', 'TODO: Wer sie ist, in drei bis fünf Sätzen; was sie antreibt.',
    '', '## Stimme', 'TODO: Sprachregeln (Satzlänge, Wortwahl, Ticks, Anrede für Rowan, was sie NIE sagt), mit je einem kurzen Beleg.',
    '', '## Dialogproben', 'TODO: 8–12 neue Beispielzeilen nach Lage (Begrüßung je Stufe, Ärger, Verlegenheit, Freude, über Karten/ihr Deck, wenn Rowan ein Geheimnis kennt).',
    '', '## Geheimnisse', 'TODO: was, wer es weiß, wie und ab wann es herauskommen darf.',
    '', '## Wünsche und Ängste', 'TODO',
    '', '## Stärken und Schwächen', 'TODO',
    '', '## Haltung zu Rowan nach Stufe', 'TODO: Stranger (≤25) / Friendly (≤50) / Friend (≤75) / Trusted (≤100): wie sie ihn behandelt, was sie anbietet, welche Themen sie öffnet, welche Dialogoptionen Rowan bekommen sollte.',
    '', '## Wissenstore', 'TODO: Schlüsselwissen (Faktenschlüssel) → wie die Figur reagiert, sobald Rowan es weiß, und wie sie reagiert, wenn er es NICHT weiß.',
    '', '## Kontinuität', 'TODO: was bereits gesagt/erlebt ist und nicht wiederholt werden darf; Running Gags; feste Details (Namen, Zahlen, Orte).',
    '', '## Beziehungen', 'TODO: zu den anderen Figuren (kurz; Grundhaltungen stehen unten im GEN-Block).', ''
  ].join('\n');
}
function freetimeTemplate(id, M) {
  const P = M.I.CAST[id] || {}, name = P.name || (M.I.W.cast[id] || {}).name || id;
  return [
    '', '# ' + name + ' — Freetime', '',
    '> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_' + id + '_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.',
    '', '## Leitfaden', 'TODO: wie die Figur in der Freetime klingt und worüber sie je Phase redet (Woche 1 nach Stufen, Woche 2, 3, 4); was sie Rowan je Affection-Stufe anbietet.',
    '', '## Lücken und Ideen', 'TODO: konkrete fehlende Zellen der Abdeckung unten (Phase × Stufe × Wissen) mit je einer Gesprächsidee.', ''
  ].join('\n');
}

function genProfile(id, M) {
  const I = M.I, P = I.CAST[id], out = [];
  const name = P ? P.name : ((I.W.cast[id] || {}).name || id);
  out.push('## Aus Bibel und Code', '');
  const SEX = (x) => x === 'f' ? '**weiblich (she/her)**' : x === 'm' ? '**männlich (he/him)**' : x ? '**' + x + '**' : '⚠ Geschlecht fehlt in der Bibel';
  if (P) out.push('**Stammdaten (Bibel):** ' + [P.age + ' J.', SEX(P.sex), P.major, P.dorm + (P.room ? ' ' + P.room : ''), 'Deck „' + P.deck + '“', P.romance ? 'romanceable' : 'nicht romanceable'].filter(Boolean).join(' · '));
  else out.push('**Stammdaten:** ⚠ Kein Eintrag in der Bibel (`cast.CAST.' + id + '` fehlt). Alles über ' + name + ' steht bisher nur im Code und in den Fakten unten.');
  const start = (I.bible && I.bible.system.START_AFFINITY[id] != null) ? I.bible.system.START_AFFINITY[id] : (I.bible ? I.bible.system.START_AFFINITY.default : 8);
  // Auftritte
  const cards = MD.sortCards(Object.values(M.cards).filter(c => c.covers.some(sid => { const s = I.scenes[sid]; return s && (s.cast.includes(id)); })), I);
  out.push('', '### Auftritte in erzählten Szenen (' + cards.length + ')', '');
  const minor = [];
  for (const c of cards) {
    const n = c.covers.reduce((k, sid) => k + I.scenes[sid].lines.filter(l => l.who === id).length, 0);
    if (n <= 2 && !/^meet_/.test(c.id) || (/^meet_/.test(c.id) && c.id !== 'meet_' + id && n <= 2)) { minor.push('`' + c.id + '`'); continue; }
    const sum = (c.sec['Kurzfassung'] || '').split('\n')[0];
    out.push('- ' + MD.dayStr(c.fm.day) + (c.fm.time ? ' ' + c.fm.time : '') + ' · `' + c.id + '` (' + c.fm.strand + '/' + c.fm.duty + ', ' + n + ' Zeilen)' + (sum && !/TODO/.test(sum) ? ' — ' + I.short(sum, 160) : ''));
  }
  if (minor.length) out.push('- Kurzauftritte (1–2 Zeilen): ' + minor.join(', '));
  // Kennenlernen
  const met = (M.setters['flag:met_' + id] || []);
  const sure = met.filter(x => x.sure).map(x => MD.label(x.u, M));
  out.push('', '### Kennenlernen (`met_' + id + '`)', '');
  out.push(sure.length ? '- **Sicher** kennengelernt in: ' + [...new Set(sure)].join(', ') + '. Ab dann stellt sich ' + name + ' **nie wieder vor**.' : '- Kein sicheres Kennenlernen (keine Pflichtszene ohne Bedingung). Jede Szene muss `met_' + id + '` prüfen, bevor sie die Figur vorstellt oder voraussetzt.');
  const poss = [...new Set(met.filter(x => !x.sure).map(x => MD.label(x.u, M)))];
  if (poss.length) out.push('- Möglich auch in: ' + LIM(poss, 30, n => '+' + n).join(', '));
  // Wissen über die Figur
  const facts = Object.entries(I.facts).filter(([k, f]) => f.who === id);
  out.push('', '### Was Rowan über ' + name + ' erfahren kann (' + facts.length + ' Fakten)', '', 'Legende: **sicher** = in einer Pflichtszene ohne Bedingung; *möglich* = nur auf manchen Pfaden (dann im Text mit `KNOWS(s, "<schlüssel>")` prüfen); **offen** = noch nirgends erzählt (Stoff für neue Szenen). „tief“ = Geheimnis/innerer Kern, nicht beiläufig preisgeben.', '');
  const catOrder = ['trait', 'event', 'opinion', 'want', 'fear', 'like', 'dislike', 'secret', 'deck'];
  facts.sort((a, b) => (catOrder.indexOf(a[1].cat) - catOrder.indexOf(b[1].cat)) || a[0].localeCompare(b[0], 'en', { numeric: true }));
  for (const [k, f] of facts) {
    const src = (M.setters['knows:' + k] || []);
    const sureU = [...new Set(src.filter(x => x.sure).map(x => MD.label(x.u, M)))];
    const possU = [...new Set(src.filter(x => !x.sure).map(x => MD.label(x.u, M) + (x.e.path.length ? ' [' + I.short(MD.pathStr(x.e.path), 80) + ']' : '')))];
    const st = sureU.length ? '**sicher**: ' + sureU.join(', ') + (possU.length ? '; *möglich*: ' + LIM(possU, 4, n => '+' + n).join('; ') : '') : possU.length ? '*möglich*: ' + LIM(possU, 5, n => '+' + n).join('; ') : '**offen**';
    out.push('- `' + k + '` [' + f.cat + (f.deep ? ', tief' : '') + '] ' + (f.text || '_(nur Spielleitung, Bibel `secret`)_') + ' — ' + st);
  }
  // Was die Figur über Rowan erfährt
  const tells = M.eff.filter(x => (x.e.k === 'tell' && x.e.a[0] === id) || (x.e.k === 'witness' && x.e.a[0].split(',').includes(id) && x.e.a.slice(1).some(k => /^rowan_/.test(k))));
  out.push('', '### Was ' + name + ' über Rowan erfahren kann', '');
  const tk = {};
  for (const x of tells) for (const k of x.e.a.slice(1)) { if (!/^rowan/.test(k) && x.e.k === 'witness') continue; (tk[k] = tk[k] || []).push(x); }
  if (!Object.keys(tk).length) out.push('- nichts im Code');
  for (const [k, xs] of Object.entries(tk)) out.push('- `' + k + '` ' + I.short((I.facts[k] || {}).text || '', 110) + ' — ' + LIM([...new Set(xs.map(x => (x.sure ? '**sicher** ' : '') + MD.label(x.u, M) + (x.e.path.length ? ' [' + I.short(MD.pathStr(x.e.path), 70) + ']' : '')))], 4, n => '+' + n).join('; '));
  // Affection
  const aff = M.eff.filter(x => x.e.k === 'aff' && x.e.a[0] === id);
  const dayOf = (u) => { if (M.cards[u]) { const r = C.dayRange(M.cards[u].fm.day); return r ? r.a : 99; } return 99; };
  let sureSum = 0; for (const x of aff) if (x.sure) sureSum += Number(x.e.a[1]) || 0;
  out.push('', '### Affection zu Rowan', '', '- Start: **' + start + '** (Bibel `system.START_AFFINITY`). Stufen: Stranger ≤25, Friendly ≤50, Friend ≤75, Trusted ≤100' + (P && P.romance ? ' (Romanze: `system.ROMANCE_STAGES`)' : '') + '. Im Code: `AFFV("' + id + '", n)` prüft den Zuwachs ab Start (n = Zielwert − ' + start + ').');
  out.push('- Sicher erreicht (Pflichtszenen ohne Bedingung): ' + (sureSum >= 0 ? '+' : '') + sureSum + ' → mindestens ' + (start + sureSum) + '.');
  const rows = aff.map(x => ({ d: dayOf(x.u), t: (x.sure ? '**' : '') + (Number(x.e.a[1]) > 0 ? '+' : '') + x.e.a[1] + (x.sure ? '**' : '') + ' ' + MD.label(x.u, M) + (x.e.a[2] ? ' „' + I.short(x.e.a[2], 70) + '“' : '') + (x.e.path.length ? ' [' + I.short(MD.pathStr(x.e.path), 80) + ']' : '') }));
  rows.sort((a, b) => a.d - b.d);
  out.push('- Quellen (' + rows.length + '):'); out.push(...LIM(rows.map(r => '  - ' + r.t), 70, n => '  - … und ' + n + ' weitere'));
  // Haltungen
  const rb = Object.entries(I.relBase).filter(([k]) => k.startsWith(id + '>') || k.endsWith('>' + id));
  out.push('', '### Grundhaltungen (Wissenskatalog `relBase`)', '');
  out.push(...(rb.length ? rb.map(([k, v]) => '- ' + k + ' ' + (v.v > 0 ? '+' : '') + v.v + ' ab Tag ' + v.from + ' „' + v.label + '“: ' + I.short(v.text, 140)) : ['- keine']));
  const fe = M.eff.filter(x => x.e.k === 'feel' && (x.e.a[0] === id || x.e.a[1] === id));
  if (fe.length) { out.push('', 'Änderungen in Szenen:'); out.push(...LIM(fe.map(x => '- ' + M.X.fxText(x.e, I) + ' — ' + MD.label(x.u, M) + (x.e.path.length ? ' [' + I.short(MD.pathStr(x.e.path), 60) + ']' : '')), 30, n => '- … +' + n)); }
  // Flags rund um die Figur
  const fl = Object.keys(M.setters).filter(k => /^flag:/.test(k) && new RegExp('(^|_)' + id + '(_|$)').test(k.slice(5)) && !/_(seen|done|\d+|intro|x)$/.test(k) && !/^flag:(talk|chat|shop|deck_known|met)_/.test(k));
  out.push('', '### Flags rund um ' + name + ' (gesetzt → gelesen)', '');
  out.push(...(fl.length ? LIM(fl.sort().map(k => '- `' + k.slice(5) + '` ← ' + LIM([...new Set(M.setters[k].map(x => MD.label(x.u, M)))], 3, n => '+' + n).join(', ') + ' → ' + (LIM([...new Set((M.readers[k] || []).map(x => MD.label(x.u, M)))], 4, n => '+' + n).join(', ') || 'nirgends gelesen')), 60, n => '- … +' + n) : ['- keine']));
  out.push('', 'Freetime-Details: `freetime.md` (nur für Freetime-Arbeit).');
  return out.join('\n') + '\n';
}

function genFreetime(id, M) {
  const I = M.I, P = I.CAST[id], out = [];
  out.push('## Aus Bibel und Code', '');
  // Orte
  out.push('### Wo die Figur steht', '');
  if (P && P.schedule) out.push('**Bibel-Tagesplan** (`cast.CAST.' + id + '.schedule`): ' + Object.entries(P.schedule).map(([k, v]) => k + ': ' + Object.entries(v).map(([a, b]) => a + ' ' + b).join(', ')).join(' · '));
  const ta = (I.S.talkAt || []).filter(t => t.id === id);
  out.push('', '**Plätze im Spiel** (`STORY.talkAt`, ' + ta.length + '): ' + (ta.length ? LIM([...new Set(ta.map(t => '`' + t.lid + '` (' + (t.tag || '') + ')'))], 40, n => '… +' + n).join(', ') : '—'));
  const ev = I.S.evening || {};
  const dep = ev.dep && ev.dep[id], home = ev.HOME && ev.HOME[id];
  if (dep || home) out.push('', '**Abendregel** (`91-ambient.js`): Aufbruch ' + (dep != null ? (typeof dep === 'number' ? Math.floor(dep / 60) + ':' + String(dep % 60).padStart(2, '0') : JSON.stringify(dep)) : '?') + (home ? ', danach am Wohnort `' + JSON.stringify(home) + '`' : '') + '; ab 23:00 schlafen alle.');
  out.push('', 'Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js ' + id + ' --day N`.');
  // Gesprächsstufen
  const pl = pools(id, M.X.SRC);
  const talk = Object.values(I.scenes).filter(s => (s.kind === 'talk') && (new RegExp('^talk_' + id + '_').test(s.id) || s.id === 'amb_' + id));
  const byEp = {};
  for (const s of talk) { const m = /^talk_[a-z]+_([a-z0-9_]+?)(?:@(.+))?$/.exec(s.id); const ep = m ? m[1] : 'ambient'; (byEp[ep] = byEp[ep] || []).push(s); }
  out.push('', '### Gesprächsstufen (`talk_' + id + '_<stufe>`, Rahmen `06-talk.js`)', '');
  out.push('| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |', '|---|---|---|---|---|---|---|---|');
  const eps = (I.S.epochs || []).concat(['ambient']);
  const gaps = [];
  for (const ep of eps) {
    const ss = byEp[ep] || [];
    if (ep === 'arrival') continue;
    if (!ss.length) { gaps.push(ep); out.push('| ' + ep + ' | ' + (EPOCH_DAYS[ep] || '—') + ' | **fehlt** | | | | | |'); continue; }
    const lines = ss.reduce((n, s) => n + s.lines.filter(l => l.who === id).length, 0);
    const opts = ss.reduce((n, s) => n + s.choices.reduce((k, c) => k + c.options.length, 0), 0);
    const kn = ss.reduce((n, s) => n + s.reads.filter(r => /^knows:|^heard:/.test(r)).length, 0);
    const af = ss.reduce((n, s) => n + s.reads.filter(r => /^aff:|^var:aff_/.test(r)).length, 0);
    const lk = [...new Set(ss.flatMap(s => s.fx.filter(e => e.k === 'learn').flatMap(e => e.a)))];
    out.push('| ' + ep + ' | ' + (EPOCH_DAYS[ep] || '—') + ' | ' + ss.map(s => '`' + (s.id.split('@')[1] || 'Grund') + '`').join(' ') + ' | ' + lines + ' | ' + opts + ' | ' + kn + ' | ' + (af || '**0**') + ' | ' + (lk.length ? lk.length + ' Fakten' : '—') + ' |');
  }
  for (const [k, lbl] of PLAN_PHASES.slice(1)) { const n = pl.reduce((a, p) => a + p.items.filter(x => /s\.day\s*>=?\s*(1[5-9]|2\d)|s\.day\s*===?\s*(1[5-9]|2\d)/.test(x.cond)).length, 0); out.push('| ' + k + ' | ' + lbl + ' | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= ' + (k === 'week3' ? 15 : 22) + '`) | ' + (n ? n + ' Vorrat-Zeilen' : '**keine eigenen**') + ' | | | | |'); }
  // Zeilenvorrat
    out.push('', '### Zeilenvorrat für Wiederholungsbesuche', '');
  if (!pl.length) out.push('- keiner gefunden');
  for (const p of pl) {
    out.push('`' + p.file + ':' + p.line + '` (' + p.items.length + ' Zeilen):', '');
    out.push(...LIM(p.items.map(x => '- ' + (x.cond ? '[' + I.short(x.cond, 90) + '] ' : '[immer] ') + I.short(x.text, 160)), 40, n => '- … +' + n), '');
  }
  // Abdeckung
  out.push('### Abdeckung (Ziel: für jede Phase × Stufe eigene Zeilen)', '');
  const anyAff = talk.some(s => s.reads.some(r => /^aff:|^var:aff_/.test(r))) || pl.some(p => p.items.some(x => /AFFV|aff_|BOND/.test(x.cond)));
  out.push('| Phase | Stranger | Friendly | Friend | Trusted |', '|---|---|---|---|---|');
  const cell = (ep) => { const ss = byEp[ep] || []; if (!ss.length) return '—'; return 'Grundfassung'; };
  for (const ep of ['post_placement', 'evening1', 'day2', 'classes', 'club_fair', 'bonfire', 'town', 'beach', 'tod']) { const c = cell(ep); out.push('| ' + ep + ' | ' + c + ' | ' + (anyAff ? c : c + ' (gleich)') + ' | ' + (anyAff ? c : c + ' (gleich)') + ' | ' + (anyAff ? c : c + ' (gleich)') + ' |'); }
  for (const [k, lbl] of PLAN_PHASES) { const lo = k === 'week2' ? 8 : k === 'week3' ? 15 : 22, hi = lo + 6; const n = pl.reduce((a, p) => a + p.items.filter(x => { const m = /s\.day\s*(>=|===|==|>)\s*(\d+)/.exec(x.cond); return m && +m[2] >= lo && +m[2] <= hi; }).length, 0); const c = k === 'week2' && (byEp.week2 || []).length ? 'week2' + (n ? ' + ' + n + ' Tageszeilen' : ' + Vorrat') : (n ? n + ' Tageszeilen' : '—'); out.push('| ' + lbl + ' | ' + c + ' | ' + c + ' | ' + c + ' | ' + c + ' |'); }
  out.push('', anyAff ? 'Einige Zeilen prüfen Affection.' : '**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("' + id + '", n)` bzw. `BOND(s, "' + id + '")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.');
  if (gaps.length) out.push('', 'Fehlende Stufen: ' + gaps.join(', ') + ' (es gilt dann die jüngste frühere Stufe).');
  // Wissenstore in der Freetime
  const kr = {}; for (const s of talk) for (const r of s.reads) if (/^knows:|^heard:/.test(r)) (kr[r] = kr[r] || new Set()).add(s.id);
  out.push('', '### Wissenstore, die die Freetime schon nutzt', '');
  out.push(...(Object.keys(kr).length ? LIM(Object.entries(kr).map(([r, s]) => '- `' + r + '`' + (I.facts[r.split(':')[1]] ? ' „' + I.short(I.facts[r.split(':')[1]].text, 80) + '“' : '') + ' in ' + [...s].map(x => '`' + x + '`').join(', ')), 40, n => '- … +' + n) : ['- keine']));
  return out.join('\n') + '\n';
}

// Figurenakten außerhalb der Klassenkameraden (Personal, keine Freetime-Stufen): nur profile.md, und nur, wenn die Akte von Hand angelegt ist
const PROFILE_ONLY = ['odalys'];
function sync(M, o) {
  const extra = PROFILE_ONLY.filter(id => !M.mates.includes(id) && fs.existsSync(path.join(WR, 'characters', id, 'profile.md')));
  for (const id of M.mates.concat(extra)) {
    const dir = path.join(WR, 'characters', id);
    const files = [['profile.md', profileTemplate, genProfile], ['freetime.md', freetimeTemplate, genFreetime]].filter(f => M.mates.includes(id) || f[0] === 'profile.md');
    for (const [file, tpl, gen] of files) {
      const p = path.join(dir, file);
      const old = fs.existsSync(p) ? C.split(fs.readFileSync(p, 'utf8')) : { fm: { id, kind: file.replace('.md', '') }, hand: tpl(id, M) };
      if (o.CHECK && /\bTODO\b/.test(old.hand)) o.problems.push(o.REL(p) + ': Handteil unvollständig (TODO)');
      o.put(p, C.join(old.fm, ['id', 'kind'], old.hand, gen(id, M)));
    }
  }
}
module.exports = { sync, pools, genProfile, genFreetime };
