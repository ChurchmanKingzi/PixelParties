// Wie steht eine Figur an Tag N zu Rowan, und was weiß wer?
//   node academy/tools/writing/state.js <figur> --day N          Übersicht (Markdown)
//   node academy/tools/writing/state.js <figur> --day N --short  kompakt (für brief.js)
// „sicher“ = in einer Pflichtszene (duty: mandatory) ohne Bedingung bis einschließlich Tag N; „möglich“ = auf manchen Pfaden.
// Szenen ohne festen Tag (Spanne „7-20“) zählen ab ihrem ersten Tag als möglich. Freetime-Gespräche zählen ab dem ersten Tag ihrer Stufe.
const MD = require('./model'), C = require('./cards');
const EPOCH_FIRST = { post_placement: 1, evening1: 1, day2: 2, classes: 3, club_fair: 3, bonfire: 5, town: 6, beach: 7, week2: 8, tod: 3 };

function unitDay(u, M) {
  if (M.cards[u]) { const r = C.dayRange(M.cards[u].fm.day); return r ? r.a : (/^rahmen$/i.test(M.cards[u].fm.day) ? 1 : 99); }
  return 99;
}
function srcDay(x, M) {
  if (M.cards[x.u]) return unitDay(x.u, M);
  const m = /^talk_[a-z]+_([a-z0-9_]+?)(?:@|$)/.exec(x.sid || ''); if (m && EPOCH_FIRST[m[1]]) return EPOCH_FIRST[m[1]];
  if (/^amb_/.test(x.sid || '')) return 2;
  return 99;   // System/Hülle: Tag unbekannt
}

function stateOf(id, day, M) {
  M = M || MD.model(); const I = M.I;
  const upTo = (xs) => xs.filter(x => srcDay(x, M) <= day);
  const P = I.CAST[id] || null, name = P ? P.name : ((I.W.cast[id] || {}).name || id);
  const start = (I.bible && I.bible.system.START_AFFINITY[id] != null) ? I.bible.system.START_AFFINITY[id] : 8;
  const met = upTo(M.setters['flag:met_' + id] || []);
  const aff = upTo(M.eff.filter(x => x.e.k === 'aff' && x.e.a[0] === id));
  let sure = 0, plus = 0, minus = 0; for (const x of aff) { const v = Number(x.e.a[1]) || 0; if (x.sure) sure += v; else if (v > 0) plus += v; else minus += v; }
  const lo = Math.max(0, start + sure + minus), hi = Math.min(100, start + sure + plus);
  const stage = (v) => v <= 25 ? 'Stranger' : v <= 50 ? 'Friendly' : v <= 75 ? 'Friend' : 'Trusted';
  const facts = Object.entries(I.facts).filter(([k, f]) => f.who === id).map(([k, f]) => {
    const xs = upTo(M.setters['knows:' + k] || []);
    return { k, f, sure: xs.some(x => x.sure), poss: xs.filter(x => !x.sure), xs };
  });
  const aboutRowan = {};
  for (const x of upTo(M.eff.filter(x => (x.e.k === 'tell' && x.e.a[0] === id) || (x.e.k === 'witness' && x.e.a[0].split(',').includes(id))))) for (const k of x.e.a.slice(1)) if (/^rowan/.test(k)) { const o = aboutRowan[k] = aboutRowan[k] || { sure: false, xs: [] }; o.sure = o.sure || x.sure; o.xs.push(x); }
  const cards = MD.sortCards(Object.values(M.cards).filter(c => unitDay(c.id, M) <= day && c.covers.some(sid => I.scenes[sid] && I.scenes[sid].lines.some(l => l.who === id))), I);
  const flags = Object.keys(M.setters).filter(k => /^flag:/.test(k) && new RegExp('(^|_)' + id + '(_|$)').test(k.slice(5)) && !/_(seen|done|\d+|intro|x)$/.test(k) && !/^flag:(talk|chat|shop|deck_known|met)_/.test(k))
    .map(k => ({ k: k.slice(5), xs: upTo(M.setters[k]) })).filter(o => o.xs.length);
  return { id, name, day, P, start, met, metSure: met.some(x => x.sure), aff: { start, sure, lo, hi, stageLo: stage(lo), stageHi: stage(hi), list: aff }, facts, aboutRowan, cards, flags };
}

function render(st, M, short) {
  const I = M.I, o = [], lab = (x) => MD.label(x.u, M) + (x.e && x.e.path.length ? ' [' + I.short(MD.pathStr(x.e.path), 70) + ']' : '');
  const P = (M.I.CAST || {})[st.id] || {};
  o.push('### ' + st.name + ' (`' + st.id + '`) am Tag ' + st.day + (P.sex ? ' — ' + (P.sex === 'f' ? 'weiblich, she/her' : P.sex === 'm' ? 'männlich, he/him' : P.sex) + (P.age ? ', ' + P.age + ' J.' : '') : ''));
  o.push('- Kennt Rowan: ' + (st.metSure ? '**sicher** (stellt sich nicht mehr vor)' : st.met.length ? '*vielleicht* — mit `met_' + st.id + '` prüfen (' + [...new Set(st.met.map(x => MD.label(x.u, M)))].slice(0, 5).join(', ') + ')' : '**nein** — erste Begegnung, Vorstellung nötig'));
  o.push('- Affection: Start ' + st.start + ', bis Tag ' + st.day + ' Spanne **' + st.aff.lo + '–' + st.aff.hi + '** (' + (st.aff.stageLo === st.aff.stageHi ? st.aff.stageLo : st.aff.stageLo + ' bis ' + st.aff.stageHi) + '); sicher +' + st.aff.sure + '. Text, der eine bestimmte Nähe voraussetzt, mit `BONDV("' + st.id + '", n)` absichern.');
  const sure = st.facts.filter(f => f.sure), poss = st.facts.filter(f => !f.sure && f.poss.length);
  o.push('- Rowan weiß **sicher** (' + sure.length + '): ' + (sure.length ? sure.map(f => '`' + f.k + '` ' + I.short(f.f.text, short ? 60 : 110)).join('; ') : '—') + '. → Nicht neu erzählen; darauf aufbauen.');
  o.push('- Rowan weiß *vielleicht* (' + poss.length + ', nur mit `KNOWS(s, key)` voraussetzen): ' + (poss.length ? (short ? poss.slice(0, 25) : poss).map(f => '`' + f.k + '` ' + I.short(f.f.text, short ? 50 : 100) + (short ? '' : ' ← ' + [...new Set(f.poss.map(lab))].slice(0, 2).join('; '))).join('; ') + (short && poss.length > 25 ? ' … (+' + (poss.length - 25) + ', state.js)' : '') : '—'));
  const ar = Object.entries(st.aboutRowan);
  o.push('- ' + st.name.split(' ')[0] + ' weiß über Rowan: ' + (ar.length ? ar.map(([k, v]) => '`' + k + '`' + (v.sure ? ' (sicher)' : ' (vielleicht)')).join(', ') : '—'));
  if (!short) {
    o.push('', '**Szenen mit ' + st.name + ' bis Tag ' + st.day + ':**');
    for (const c of st.cards) o.push('- ' + MD.dayStr(c.fm.day) + ' `' + c.id + '` (' + c.fm.duty + ') ' + I.short((c.sec['Kurzfassung'] || '').split('\n')[0], 160));
    o.push('', '**Affection-Quellen bis Tag ' + st.day + ':**');
    for (const x of st.aff.list) o.push('- ' + (Number(x.e.a[1]) > 0 ? '+' : '') + x.e.a[1] + (x.sure ? ' (sicher)' : '') + ' ' + lab(x) + (x.e.a[2] ? ' „' + I.short(x.e.a[2], 60) + '“' : ''));
    o.push('', '**Flags rund um die Figur, die bis dahin gesetzt sein können:**');
    for (const f of st.flags) o.push('- `' + f.k + '` ← ' + [...new Set(f.xs.map(lab))].slice(0, 3).join('; '));
    const open = st.facts.filter(f => !f.xs.length && f.f.text);
    o.push('', '**Noch nirgends erzählt (Stoff, statt Neues zu erfinden):** ' + (open.length ? open.map(f => '`' + f.k + '` [' + f.f.cat + (f.f.deep ? ', tief' : '') + '] ' + I.short(f.f.text, 100)).join('; ') : '—'));
  } else {
    const lastC = st.cards.slice(-3).map(c => '`' + c.id + '`');
    o.push('- Zuletzt erlebt: ' + (lastC.length ? lastC.join(', ') : '—') + ' (alles: `node academy/tools/writing/state.js ' + st.id + ' --day ' + st.day + '`)');
  }
  return o.join('\n');
}

module.exports = { stateOf, render, unitDay };
if (require.main === module) {
  const a = process.argv.slice(2), id = a.find(x => !x.startsWith('--') && !/^\d+$/.test(x)), di = a.indexOf('--day');
  const day = di >= 0 ? +a[di + 1] : 999; const M = MD.model();
  if (!id || !(M.I.CAST[id] || M.I.W.cast[id])) { console.error('Aufruf: node academy/tools/writing/state.js <figur> --day N [--short]'); process.exit(1); }
  console.log(render(stateOf(id, day, M), M, a.includes('--short')));
}
