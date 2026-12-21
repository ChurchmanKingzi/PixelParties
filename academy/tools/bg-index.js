// Verzeichnis der gemalten Gesprächshintergründe:  node academy/tools/bg-index.js [<repo>]
// Liest <repo>/public/academy/assets/bg/*.png und (falls vorhanden) academy/data/bg-areas.json und schreibt academy/src/bg-index.js:
//   window.PA_BG = { png: [Namen …], time: { name: ['dusk', 'night'] }, area: { kartenId: name }, same: { name: ['dusk'] }, nomoon: [Datei …] }
//   png   Bilder ohne Zeit-Endung;  time  vorhandene Tageszeit-Fassungen <name>_dusk.png / <name>_night.png (tools/bg-time.py);
//   area  Kulisse „@<kartenId>“ → gemaltes Bild (nur Einträge, deren Bild es gibt).
//   same  { name: ['dusk', 'night'] }: Stunden, in denen das Bild unverändert gilt (Nacht-/Abendszenen von Haus aus, fensterlose
//         Räume; aus academy/data/bg-time.json, das tools/bg-time.py aus seiner Tabelle schreibt) – dort keine Abendtönung.
//   nomoon  [Dateinamen ohne .png]: Bilder mit einer mondlosen Fassung <datei>_nomoon.png (z. B. commons_beach_night →
//         commons_beach_night_nomoon, tools/bg-nomoon.py; OPEN O-190). bgFile (src/_tail.html) zeigt sie, wenn STORY.moon.shown()
//         sagt, dass heute Nacht kein Mond am Himmel steht. Die Fassung ist kein eigenes Bild (nicht in png).
// build-game.js ruft write() bei jedem Bau auf; von Hand nur nötig, wenn Bilder ohne Bau dazukommen.
const fs = require('fs'), path = require('path');
const TIMES = ['dusk', 'night'];
function scan(repo){
  const root = path.join(__dirname, '..'), dir = path.join(repo, 'public', 'academy', 'assets', 'bg');
  const all = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /\.png$/.test(f)).map(f => f.slice(0, -4)).sort() : [];
  const have = new Set(all), png = [], time = {};
  const nomoon = [];
  for (const n of all) {
    if (/_nomoon$/.test(n) && have.has(n.slice(0, -7))) { nomoon.push(n.slice(0, -7)); continue; }   // mondlose Fassung (bg-nomoon.py)
    const t = TIMES.find(t => n.endsWith('_' + t)), base = t && n.slice(0, -t.length - 1);
    if (t && have.has(base)) (time[base] = time[base] || []).push(t);     // Zeit-Fassung eines vorhandenen Bildes
    else png.push(n);                                                     // eigenes Bild (auch „night_market“, „x_night“ ohne Tagbild)
  }
  for (const k of Object.keys(time)) time[k].sort((a, b) => TIMES.indexOf(a) - TIMES.indexOf(b));
  const area = {}, missing = [], af = path.join(root, 'data', 'bg-areas.json');
  if (fs.existsSync(af)) {
    let raw = {};
    try { raw = JSON.parse(fs.readFileSync(af, 'utf8')); } catch (e) { console.warn('bg-index: bg-areas.json nicht lesbar (' + e.message + '), keine Gebiete'); }
    for (const k of Object.keys(raw || {}).sort()) {
      if (k[0] === '_' || typeof raw[k] !== 'string') continue;           // „_comment“ u. Ä.
      const id = k.replace(/^@/, ''), name = raw[k].replace(/\.png$/, '');
      if (png.includes(name)) area[id] = name; else missing.push(id + ' → ' + name);
    }
  }
  const same = {}, sf = path.join(root, 'data', 'bg-time.json');
  if (fs.existsSync(sf)) {
    let raw = {};
    try { raw = JSON.parse(fs.readFileSync(sf, 'utf8')).same || {}; } catch (e) { console.warn('bg-index: bg-time.json nicht lesbar (' + e.message + ')'); }
    for (const k of Object.keys(raw).sort()) {
      const t = (raw[k] || []).filter(t => TIMES.includes(t) && !(time[k] || []).includes(t));   // eine vorhandene Datei hat Vorrang
      if (png.includes(k) && t.length) same[k] = t;
    }
  }
  return { png, time, area, same, nomoon, missing };
}
function write(repo){
  const r = scan(repo), out = require('./lib').find(path.join(__dirname, '..', 'src'), 'bg-index.js');
  const txt = '// Erzeugt von tools/bg-index.js (assets/bg/*.png, data/bg-areas.json) – nicht von Hand ändern.\n'
    + 'window.PA_BG = ' + JSON.stringify({ png: r.png, time: r.time, area: r.area, same: r.same, nomoon: r.nomoon }) + ';\n';
  if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== txt) fs.writeFileSync(out, txt, 'utf8');
  console.log('bg-index: ' + r.png.length + ' Bilder, ' + Object.keys(r.time).length + ' mit Tageszeit-Fassungen, ' + Object.keys(r.same).length + ' mit unveränderten Stunden, ' + Object.keys(r.area).length + ' Gebiete'
    + (r.missing.length ? ' · ohne Bild (ausgelassen): ' + r.missing.join(', ') : ''));
  return r;
}
module.exports = { scan, write };
if (require.main === module) write(process.argv[2] || path.join(__dirname, '..', '..'));
