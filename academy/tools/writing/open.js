// Offene Punkte der Kampagne (academy/writing/OPEN.md) lesen: bekannte Widersprüche, Gestalterfragen, fehlende Folgen.
// Eine Zeile je Punkt:  - **O-012** [fix|entscheidung|ausbau] {szene_id, figur_id, …} Beschreibung …
// Folgezeilen, die mit zwei Leerzeichen eingerückt sind, gehören zum Punkt (Optionen, Fundstellen).
// brief.js zeigt die Punkte zu den Szenen und Figuren eines Briefings; sync.js --check prüft, dass jedes Kennzeichen existiert.
const fs = require('fs'), path = require('path');
const FILE = path.join(__dirname, '..', '..', 'writing', 'OPEN.md');
const HEAD = /^- \*\*(O-\d+)\*\* \[(fix|entscheidung|ausbau)\] \{([^}]*)\} (.*)$/;

function load() {
  if (!fs.existsSync(FILE)) return [];
  const items = []; let cur = null;
  for (const line of fs.readFileSync(FILE, 'utf8').split('\n')) {
    const m = HEAD.exec(line);
    if (m) { cur = { id: m[1], kind: m[2], tags: m[3].split(',').map(s => s.trim().replace(/`/g, '')).filter(Boolean), text: m[4], more: [] }; items.push(cur); continue; }
    if (cur && /^  \S/.test(line)) { cur.more.push(line.trim()); continue; }
    if (!/^\s*$/.test(line)) cur = null;
  }
  return items;
}
// Punkte, deren Kennzeichen eines der gegebenen trifft
function about(ids) { const s = new Set(ids); return load().filter(o => o.tags.some(t => s.has(t))); }
function render(items) {
  return items.map(o => '- **' + o.id + '** [' + o.kind + '] ' + o.text + (o.more.length ? '\n' + o.more.map(x => '  ' + x).join('\n') : '')).join('\n');
}
module.exports = { FILE, load, about, render };
