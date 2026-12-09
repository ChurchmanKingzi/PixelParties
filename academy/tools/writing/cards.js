// Lesen/Schreiben der Markdown-Dokumente des Schreibsystems (academy/writing/): Frontmatter, Handabschnitte, erzeugte Blöcke.
// Format einer Datei:   ---\n key: value\n ---\n <Handteil> \n<!-- GEN:BEGIN … -->\n <erzeugt> \n<!-- GEN:END -->
const fs = require('fs'), path = require('path');
const WR = path.join(__dirname, '..', '..', 'writing');
const GEN_BEGIN = '<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->';
const GEN_END = '<!-- GEN:END -->';

function parseFm(text) {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(text); if (!m) return { fm: {}, rest: text };
  const fm = {};
  for (const line of m[1].split('\n')) {
    const k = /^([A-Za-z_]+):\s*(.*)$/.exec(line); if (!k) continue;
    let v = k[2].trim();
    if (/^\[.*\]$/.test(v)) v = v.slice(1, -1).split(',').map(x => x.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
    else v = v.replace(/^["']|["']$/g, '');
    fm[k[1]] = v;
  }
  return { fm, rest: text.slice(m[0].length) };
}
function fmText(fm, order) {
  const keys = order.filter(k => fm[k] !== undefined).concat(Object.keys(fm).filter(k => !order.includes(k)));
  return '---\n' + keys.map(k => k + ': ' + (Array.isArray(fm[k]) ? '[' + fm[k].join(', ') + ']' : (/[:#\[\]]|^\s|\s$/.test(String(fm[k])) ? JSON.stringify(String(fm[k])) : fm[k]))).join('\n') + '\n---\n';
}
function split(text) {
  const { fm, rest } = parseFm(text);
  const a = rest.indexOf('<!-- GEN:BEGIN'), b = rest.indexOf(GEN_END);
  const hand = a >= 0 ? rest.slice(0, a) : rest;
  const gen = a >= 0 && b > a ? rest.slice(rest.indexOf('\n', a) + 1, b) : '';
  return { fm, hand: hand.replace(/\s+$/, '') + '\n', gen };
}
function join(fm, order, hand, gen) {
  return fmText(fm, order) + hand.replace(/\s+$/, '') + '\n\n' + GEN_BEGIN + '\n' + gen.replace(/\s+$/, '') + '\n' + GEN_END + '\n';
}
// Handabschnitte „## Titel“ → { Titel: Text }
function sections(hand) {
  const out = {}; let cur = null;
  for (const l of hand.split('\n')) { const m = /^## (.+)$/.exec(l); if (m) { cur = m[1].trim(); out[cur] = ''; continue; } if (cur) out[cur] += l + '\n'; }
  for (const k of Object.keys(out)) out[k] = out[k].trim();
  return out;
}
function walkMd(dir) {
  const out = []; if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.isDirectory()) out.push(...walkMd(p)); else if (e.name.endsWith('.md')) out.push(p); }
  return out.sort();
}
function readCards() {
  const cards = {};
  for (const p of walkMd(path.join(WR, 'scenes'))) {
    const t = fs.readFileSync(p, 'utf8'), c = split(t);
    const id = c.fm.id || path.basename(p, '.md');
    cards[id] = Object.assign({ id, path: p, text: t, sec: sections(c.hand) }, c, { covers: [].concat(c.fm.covers || []) });
  }
  return cards;
}
// Tag-Angaben: "5", "7-20", "rahmen" → { a, b } (Zahlen) oder null
function dayRange(d) {
  if (d == null || d === '') return null; const m = /^(\d+)(?:\s*[-–]\s*(\d+))?$/.exec(String(d).trim());
  return m ? { a: +m[1], b: m[2] ? +m[2] : +m[1] } : null;
}
module.exports = { WR, GEN_BEGIN, GEN_END, parseFm, fmText, split, join, sections, readCards, walkMd, dayRange };
