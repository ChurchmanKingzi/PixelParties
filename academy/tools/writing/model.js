// Gemeinsames Modell des Schreibsystems: Code-Index (extract.js) + Szenenkarten (writing/scenes/**) → Zuordnungen, Quellen von Flags,
// Wissen und Affection, „sicher“ vs. „möglich“. Benutzt von sync.js, brief.js und state.js.
const fs = require('fs'), path = require('path');
const X = require('./extract'), C = require('./cards');

const STRANDS = ['main', 'spine', 'side', 'character', 'frame'];
const DUTIES = ['mandatory', 'branch', 'skippable', 'optional'];
const STRAND_DE = { main: 'Hauptplot', spine: 'Schuljahr', side: 'Nebenplot', character: 'Figur', frame: 'Rahmen' };
const DUTY_DE = { mandatory: 'Pflicht', branch: 'Verzweigung', skippable: 'überspringbar', optional: 'optional' };

let M = null;
function model() {
  if (M) return M;
  const I = X.index(), cards = C.readCards();
  // Klassenkameraden: Erstsemester der Bibel ohne Rowan, dazu Erstsemester, die nur im Spiel stehen (Freddie)
  const mates = I.classmates.slice(); for (const extra of ['freddie']) if (!mates.includes(extra) && I.scenes['ferry_' + extra]) mates.push(extra);
  const unitOf = {};
  for (const c of Object.values(cards)) for (const id of c.covers) unitOf[id] = c.id;
  const owner = (sid) => {
    if (unitOf[sid]) return unitOf[sid];
    const s = I.scenes[sid]; if (!s) return '?' + sid;
    if (s.kind === 'talk' || s.kind === 'wrap') { const m = /^(?:talkw?|amb|eve|home)_([a-z]+)/.exec(sid); return 'talk:' + (m ? m[1] : sid); }
    return 'sys:' + s.file;
  };
  const dutyOf = (u) => cards[u] ? (cards[u].fm.duty || 'optional') : 'optional';
  // Effekte und Lesezugriffe je Einheit, mit Sicherheit
  const eff = [];          // { u, sid, e, sure }
  const readers = {}, setters = {};
  const add = (m, k, v) => { (m[k] = m[k] || []).push(v); };
  for (const s of Object.values(I.scenes)) {
    if (s.kind === 'wrap') continue;
    const u = owner(s.id);
    for (const e of s.fx) {
      const sure = cards[u] && dutyOf(u) === 'mandatory' && e.path.length === 0;
      const rec = { u, sid: s.id, e, sure }; eff.push(rec);
      if (e.k === 'flag') add(setters, 'flag:' + e.a[0], rec);
      if (e.k === 'met') add(setters, 'flag:met_' + e.a[0], rec);
      if (e.k === 'deck') add(setters, 'flag:deck_known_' + e.a[0], rec);
      if (e.k === 'learn') for (const k of e.a) add(setters, 'knows:' + k, rec);
      if (e.k === 'witness' && e.a[0].split(',').includes('rowan')) for (const k of e.a.slice(1)) add(setters, 'knows:' + k, rec);
      if (e.k === 'var+' || e.k === 'var=') add(setters, 'var:' + e.a[0], rec);
      if (e.k === 'aff') add(setters, 'var:aff_' + e.a[0], rec);
    }
    for (const r of s.reads) add(readers, r, { u, sid: s.id });
  }
  for (const [f, set] of Object.entries(I.fileReads || {})) for (const v of set) add(readers, 'flag:' + v, { u: 'file:' + f, sid: null });
  M = { I, X, C, cards, mates, unitOf, owner, dutyOf, eff, readers, setters, STRANDS, DUTIES, STRAND_DE, DUTY_DE };
  return M;
}

// Anzeige einer Einheit/Quelle
function label(u, M) {
  if (M.cards[u]) { const c = M.cards[u]; return '`' + u + '` (' + dayStr(c.fm.day) + (c.fm.title && !/^TODO/.test(c.fm.title) ? ', „' + c.fm.title + '“' : '') + ')'; }
  if (/^talk:/.test(u)) return 'Freetime ' + u.slice(5);
  if (/^sys:/.test(u)) return 'System ' + u.slice(4);
  if (/^file:/.test(u)) return 'Logik in ' + u.slice(5);
  return '`' + u + '`';
}
function dayStr(d) { if (d == null || d === '') return 'Tag ?'; if (/^rahmen$/i.test(d)) return 'täglich'; return 'Tag ' + String(d).replace('-', '–'); }
function pathStr(p) { return p.length ? p.join(' › ') : 'immer'; }
function cardSortKey(c, I) {
  const r = C.dayRange(c.fm.day); const t = /^(\d\d):(\d\d)/.exec(c.fm.time || '');
  const first = Math.min(...c.covers.map(id => I.S.order.indexOf(id)).filter(i => i >= 0).concat([1e9]));
  return [r ? r.a : 999, t ? (+t[1] * 60 + +t[2]) : 9999, first];
}
function sortCards(list, I) { return list.slice().sort((a, b) => { const x = cardSortKey(a, I), y = cardSortKey(b, I); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; }); }
function actOf(day, bible) { const r = C.dayRange(day); if (!r || !bible) return null; for (const a of bible.plot.ACTS) if (r.a >= a.days[0] && r.a <= a.days[1]) return a; return null; }

function reset() { M = null; X.reset(); }
module.exports = { model, reset, label, dayStr, pathStr, sortCards, cardSortKey, actOf, STRANDS, DUTIES, STRAND_DE, DUTY_DE };
