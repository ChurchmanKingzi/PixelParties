// Briefing für Schreibende: stellt genau den Lesestoff zusammen, den eine Szene braucht, und druckt ihn (Markdown, stdout).
//   node academy/tools/writing/brief.js <karten-id>                         für eine bestehende Szenenkarte
//   node academy/tools/writing/brief.js --new --day N [--time HH:MM] --strand main|spine|side|character|frame [--thread t] --cast a,b
//                                                                          für eine neue Szene (vor dem Anlegen der Karte)
//   node academy/tools/writing/brief.js --freetime <figur> [--day N]       für Freetime-Gespräche einer Figur
// Regeln, die dahinterstehen: academy/writing/README.md (Lesepflicht).
const fs = require('fs'), path = require('path');
const MD = require('./model'), C = require('./cards'), ST = require('./state'), OP = require('./open');
const M = MD.model(), I = M.I, a = process.argv.slice(2);
const opt = (k) => { const i = a.indexOf('--' + k); return i >= 0 ? a[i + 1] : null; };
const rel = (p) => 'academy/' + path.relative(path.join(C.WR, '..'), p).split(path.sep).join('/');
const out = [];
const cardsSorted = MD.sortCards(Object.values(M.cards), I);
const startDay = (c) => { const r = C.dayRange(c.fm.day); return r ? r.a : (/^rahmen$/i.test(c.fm.day) ? 0 : 999); };
const keyOf = (c) => MD.cardSortKey(c, I);
const before = (x, y) => { const p = keyOf(x), q = keyOf(y); for (let i = 0; i < 3; i++) if (p[i] !== q[i]) return p[i] < q[i]; return false; };
const cardBlock = (c, full) => {
  const s = c.sec, o = ['#### ' + MD.dayStr(c.fm.day) + (c.fm.time ? ' ' + c.fm.time : '') + ' — ' + (c.fm.title || c.id) + ' (`' + c.id + '`, ' + c.fm.strand + '/' + c.fm.duty + (c.fm.thread ? ', Faden ' + c.fm.thread : '') + ')', s['Kurzfassung'] || '_(keine Kurzfassung)_'];
  if (s['Festgelegt']) o.push('', '_Festgelegt:_', s['Festgelegt']);
  if (full && s['Ton']) o.push('', '_Ton:_ ' + s['Ton']);
  if (full && s['Offene Fäden']) o.push('', '_Offene Fäden:_', s['Offene Fäden']);
  return o.join('\n');
};

// Geplante Figuren-Quests (academy/writing/QUESTS.md, von Hand): Abschnitt „### <Name> (…)“ je Klassenkamerad
const QPLAN = (ids) => { const f = path.join(C.WR, 'QUESTS.md'); if (!fs.existsSync(f)) return []; const t = fs.readFileSync(f, 'utf8');
  return ids.filter(w => M.mates.includes(w)).map(w => w[0].toUpperCase() + w.slice(1)).filter(n => new RegExp('^### ' + n + '\\b', 'm').test(t)); };
const QLINE = (names) => names.length ? '`academy/writing/QUESTS.md`, Abschnitt' + (names.length > 1 ? 'e ' : ' ') + names.map(n => '„' + n + '“').join(', ') : '';
let target = null, day, strand, thread = null, cast = [], timeStr = '';
if (a.includes('--freetime')) {
  const id = opt('freetime'); day = +(opt('day') || 8);
  if (!M.mates.includes(id)) { console.error('Unbekannte Figur (Freetime-Dateien gibt es für die Klassenkameraden): ' + id); process.exit(1); }
  out.push('# Briefing: Freetime von ' + id + ' (Stand Tag ' + day + ')', '');
  out.push('## 1. Pflichtlektüre (in dieser Reihenfolge)', '',
    '1. `academy/writing/README.md` (Regeln), `academy/writing/STYLE.md` (Ton und Prosa), `academy/writing/FREETIME.md` (Freetime-Regeln)',
    '2. `academy/writing/characters/' + id + '/profile.md` (ganz) und `academy/writing/characters/' + id + '/freetime.md` (ganz)',
    '3. Der vorhandene Freetime-Code der Figur (Fundstellen in freetime.md, Tabelle „Gesprächsstufen“ und „Zeilenvorrat“): `node academy/tools/dump.js talk_' + id + '_week2` usw.',
    '4. `academy/writing/MAIN_PLOT.md` bis Tag ' + day + ' (was die Figur von großen Ereignissen mitbekommen hat)', ...(QPLAN([id]).length ? ['5. Geplante Quest der Figur (Plan, noch nicht im Spiel): ' + QLINE(QPLAN([id]))] : []), '');
  out.push('## 2. Zustand', '', ST.render(ST.stateOf(id, day, M), M, false), '');
  out.push('## 3. Was um Tag ' + day + ' herum passiert (Karten Tag ' + (day - 2) + '–' + day + ')', '');
  for (const c of cardsSorted) { const d = startDay(c); if (d >= day - 2 && d <= day && c.fm.strand !== 'frame') out.push('- ' + MD.dayStr(c.fm.day) + ' `' + c.id + '` ' + I.short((c.sec['Kurzfassung'] || '').split('\n')[0], 180)); }
  out.push('');
  openPoints([id, ...Object.keys(I.scenes).filter(s => s.startsWith('talk_' + id + '_') || s === 'talk_' + id)]);
  finish(); process.exit(0);
}
if (a.includes('--new')) {
  day = +(opt('day') || 0); strand = opt('strand') || 'spine'; thread = opt('thread'); cast = (opt('cast') || '').split(',').filter(Boolean); timeStr = opt('time') || '';
  target = { id: '(neu)', fm: { day: String(day), time: timeStr, strand, thread, duty: opt('duty') || '?' }, covers: [], sec: {} };
} else {
  const id = a.find(x => !x.startsWith('--'));
  target = M.cards[id];
  if (!target) { console.error('Karte nicht gefunden: ' + id + '\nAufruf: brief.js <karten-id> | --new --day N --strand S [--thread T] --cast a,b | --freetime <figur>'); process.exit(1); }
  day = startDay(target); strand = target.fm.strand; thread = target.fm.thread || null;
  const cs = new Set(); for (const sid of target.covers) for (const w of I.scenes[sid].cast) cs.add(w); cast = [...cs].filter(w => w !== 'rowan');
}
const act = MD.actOf(String(day), I.bible);
out.push('# Briefing: ' + (target.fm.title && !/TODO/.test(target.fm.title) ? target.fm.title + ' ' : '') + '`' + target.id + '` — ' + MD.dayStr(target.fm.day) + (target.fm.time ? ' ' + target.fm.time : '') + ', Strang ' + strand + (thread ? ', Faden ' + thread : ''), '');
// 1. Lesepflicht
const prev = cardsSorted.filter(c => c !== target && before(c, target.covers.length ? target : { fm: target.fm, covers: [] }) || (c !== target && startDay(c) < day));
const prevStory = prev.filter(c => c.fm.strand !== 'frame');
const tone = prevStory.filter(c => c.fm.strand === strand || (thread && c.fm.thread === thread)).slice(-2);
const tone2 = tone.length ? tone : prevStory.slice(-2);
out.push('## 1. Pflichtlektüre (in dieser Reihenfolge, vollständig)', '');
out.push('1. `academy/writing/README.md` und `academy/writing/STYLE.md`');
out.push('2. ' + (strand === 'main' ? '`academy/writing/MAIN_PLOT.md` **ganz** (Hauptplot-Szene: der gesamte bisherige Hauptplot ist Pflicht)' : '`academy/writing/MAIN_PLOT.md` bis Tag ' + day + ' (Abschnitt „Verlauf“)'));
out.push('3. Unten Abschnitt 3–5 (Vorgeschichte, Zustand der Figuren, Regeln des Akts) – sie sind Teil dieses Briefings.');
const HASPROF = (w) => M.mates.includes(w) || fs.existsSync(path.join(C.WR, 'characters', w, 'profile.md'));   // auch Personal mit Akte (Odalys)
out.push('4. Profile der beteiligten Figuren: ' + (cast.filter(HASPROF).map(w => '`academy/writing/characters/' + w + '/profile.md`').join(', ') || '—') + (cast.some(w => !HASPROF(w)) ? '; ohne eigene Datei (Bibel `cast.CAST.<id>`: voice, lines, traits, secret): ' + cast.filter(w => !HASPROF(w)).map(w => '`' + w + '`').join(', ') : ''));
{ const q = QPLAN(cast); if (q.length) out.push('4b. Geplante Figuren-Quests der Beteiligten (Plan, noch nicht im Spiel; Kanon geht vor): ' + QLINE(q)); }
out.push('5. **Tonvorlage: den Code der letzten Szenen davor ganz lesen** (Prosa, Rhythmus, Humor übernehmen): ' + (tone2.map(c => '`node academy/tools/dump.js ' + c.covers.slice(0, 3).join(' ') + '` (' + c.id + ')').join(', ') || '—'));
if (target.covers.length) out.push('6. Die Szene selbst: `node academy/tools/dump.js ' + target.covers.slice(0, 6).join(' ') + '` und ihre Karte `' + rel(target.path) + '`');
out.push('');
// 2. Akt
if (act) {
  out.push('## 2. Akt ' + act.n + ': ' + act.title + ' (Tag ' + act.days.join('–') + ')', '', '_Stimmung:_ ' + act.mood, '');
  if (act.foreground) out.push('_Im Vordergrund:_', ...act.foreground.map(x => '- ' + x), '');
  if (act.mustNotHint) out.push('**Darf NICHT angedeutet werden:**', ...act.mustNotHint.map(x => '- ' + x), '');
}
// 3. Vorgeschichte
out.push('## 3. Vorgeschichte', '');
if (strand === 'main') { out.push('### Hauptplot bisher (alle `main`-Karten)', ''); for (const c of prevStory.filter(c => c.fm.strand === 'main')) out.push(cardBlock(c, false), ''); }
if (thread) { out.push('### Derselbe Faden „' + thread + '“', ''); for (const c of prevStory.filter(c => c.fm.thread === thread)) out.push(cardBlock(c, true), ''); }
out.push('### Zeitlich drumherum (Tag ' + Math.max(1, day - 1) + '–' + (day + 1) + ')', '');
for (const c of cardsSorted) { const d = startDay(c); if (c !== target && d >= day - 1 && d <= day + 1 && c.fm.strand !== 'frame' && !(strand === 'main' && c.fm.strand === 'main' && d < day)) out.push(cardBlock(c, d === day), ''); }
out.push('### Frühere Szenen mit denselben Figuren', '');
const seenC = new Set();
for (const w of cast.filter(w => M.mates.includes(w) || I.CAST[w])) {
  const cs = prevStory.filter(c => startDay(c) < day - 1 && c.covers.some(sid => I.scenes[sid] && I.scenes[sid].lines.filter(l => l.who === w).length >= 3));
  const fresh = cs.filter(c => !seenC.has(c.id)); fresh.forEach(c => seenC.add(c.id));
  if (fresh.length) { out.push('**' + w + ':**'); for (const c of fresh.slice(-8)) out.push('- ' + MD.dayStr(c.fm.day) + ' `' + c.id + '`: ' + I.short((c.sec['Kurzfassung'] || '').replace(/\n/g, ' '), 220) + (c.sec['Festgelegt'] ? ' — Festgelegt: ' + I.short(c.sec['Festgelegt'].replace(/\n/g, ' '), 260) : '')); if (fresh.length > 8) out.push('- … ältere: ' + fresh.slice(0, -8).map(c => '`' + c.id + '`').join(', ')); out.push(''); }
}
// 4. Zustand
out.push('## 4. Zustand der Figuren am Tag ' + day, '', 'Für jede Figur gilt: **sicher** Gewusstes nicht neu erzählen und keine zweite Vorstellung; *vielleicht* Gewusstes nur mit `KNOWS`/Flag-Bedingung voraussetzen; Nähe mit `BONDV` staffeln.', '');
for (const w of cast) if (I.CAST[w] || I.W.cast[w]) out.push(ST.render(ST.stateOf(w, day, M), M, true), '');
// 5. Entscheidungen, die die Szene berücksichtigen muss
if (target.covers.length) {
  const gen = C.split(fs.readFileSync(target.path, 'utf8')).gen;
  const m = /\*\*Liest[\s\S]*?(?=\n\*\*Entscheidungen)/.exec(gen); if (m) out.push('## 5. Frühere Entscheidungen, die hier gelesen werden', '', m[0].replace(/^\*\*[^\n]*\n/, ''), '');
}
openPoints([target.id, ...target.covers, ...cast]);
finish();

// 6. Bekannte offene Punkte (academy/writing/OPEN.md) zu diesen Szenen und Figuren
function openPoints(ids) {
  const items = OP.about(ids);
  out.push('## 6. Bekannte offene Punkte (`academy/writing/OPEN.md`)', '');
  if (!items.length) { out.push('_keine_', ''); return; }
  out.push('Nicht auf diesen Punkten aufbauen, als wären sie richtig. `fix`: beim Schreiben gleich mit beheben, wenn die Stelle berührt wird; `entscheidung`: nicht selbst entscheiden, die Lesart offen lassen; `ausbau`: hier anknüpfen, wenn es passt. Erledigte Punkte aus OPEN.md löschen.', '', OP.render(items), '');
}

function finish() {
  out.push('## Nach dem Schreiben (Pflicht)', '',
    '1. Szenenkarte anlegen/ergänzen: Titel, Kurzfassung, **Festgelegt** (jede neue Tatsache, jede Folge einer Entscheidung, wer jetzt was weiß), Ton, Offene Fäden; `strand`, `duty`, `day`, `time`, `thread` (README.md).',
    '2. Neues Wissen im Code mit `LEARN`/`TELL`/`WITNESS` und im Wissenskatalog (`data/knowledge/*.json`, dann `python3 academy/tools/knowledge.py`) eintragen; neue Fakten über Figuren auch in deren `profile.md` (Kontinuität/Wissenstore).',
    '3. `node academy/tools/writing/sync.js`, dann `node academy/tools/check.js <ids>`, `python3 academy/tools/knowledge_check.py`, `node academy/tools/exits.js`, `python3 academy/tools/us_spelling.py --dry`.',
    '4. Erledigte Punkte aus `academy/writing/OPEN.md` löschen; neu entdeckte Widersprüche, die du nicht behebst, dort eintragen (Format siehe Kopf der Datei).',
    '5. Selbstprüfung gegen dieses Briefing: Wird etwas wiederholt, das Rowan sicher weiß? Stellt sich jemand ein zweites Mal vor? Wird eine frühere Entscheidung ignoriert, die oben unter „Liest“ oder „Festgelegt“ steht? Passt der Ton zur Tonvorlage?');
  console.log(out.join('\n'));
}
