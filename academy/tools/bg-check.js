// Alarm für die gemalten Gesprächshintergründe:  node tools/bg-check.js [<repo>]
//   Meldet als FEHLER (Exit-Code 1):
//     · einen Ort aus W.locations, dessen background auf kein gemaltes Bild führt;
//     · einen background einer Szene, einen Schritt { bg: … } oder ein INSIDE("…")/conv("…") im Quelltext, der auf kein gemaltes
//       Bild führt. Ausgenommen sind „@view“ (das Bild des Ortes, dort mitgeprüft) und „@map“ (bewusst das Kartenbild).
//   Meldet als HINWEIS (kein Fehler): Kulissen „@<kartenId>“ statt des Bildnamens, mit dem Bild, auf das sie führen.
//   Nachbau von bgPainted() aus src/_tail.html: ein Name ist gemalt, wenn assets/bg/<name>.png existiert; sonst „@<id>“ bzw. ein Ort
//   ohne eigenes Bild über das Kartengebiet (assets/map/world.json: Ort → erstes Gebiet mit diesem Ort, wie CMAP.placeOf) und
//   data/bg-areas.json (Gebiet → Bild; Räume „id__N“ auch über „id“).
//   Bilder: <repo>/public/academy/assets, sonst files/assets (Arbeitskopie), sonst ../public/academy/assets (Spiegel im Repo).
//   Ohne Bildordner gilt das Verzeichnis aus src/bg-index.js (window.PA_BG.png).
//   Programmatisch: require('./bg-check').check() → { errors: [...], hints: [...], pngs, locations }.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');

function assetsDir(repo){
  const c = [repo && path.join(repo, 'public', 'academy', 'assets'), path.join(ROOT, 'files', 'assets'), path.join(ROOT, '..', 'public', 'academy', 'assets')];
  return c.find(d => d && fs.existsSync(path.join(d, 'bg'))) || null;
}
function pngList(dir){
  if (dir) return fs.readdirSync(path.join(dir, 'bg')).filter(f => /\.png$/.test(f)).map(f => f.slice(0, -4));
  const t = fs.readFileSync(path.join(ROOT, 'src', 'bg-index.js'), 'utf8'), m = /window\.PA_BG\s*=\s*(\{[\s\S]*\});/.exec(t);
  return m ? JSON.parse(m[1]).png : [];
}
function check(repo){
  const { load } = require('./lib'), STORY = load(path.join(ROOT, 'src')), W = STORY.world || {}, L = W.locations || {};
  const dir = assetsDir(repo), PNG = new Set(pngList(dir));
  let areas = {}; try { areas = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'bg-areas.json'), 'utf8')); } catch (e) {}
  const area = {}; for (const [k, v] of Object.entries(areas)) if (k[0] !== '_' && typeof v === 'string') area[k.replace(/^@/, '')] = v.replace(/\.png$/, '');
  const placeOf = {}, wf = [dir && path.join(dir, 'map', 'world.json'), path.join(ROOT, 'files', 'assets', 'map', 'world.json')].find(f => f && fs.existsSync(f));
  if (wf) { const D = JSON.parse(fs.readFileSync(wf, 'utf8')); for (const id of Object.keys(D.maps || {})) for (const p of D.maps[id].places || []) if (!placeOf[p.id]) placeOf[p.id] = id; }
  const viaArea = (id) => { const p = id && (area[id] || area[String(id).replace(/__\d+$/, '')]); return p && PNG.has(p) ? p : null; };
  // wie bgPainted(name); für einen Namen, der weder Bild noch Ort ist, hinge das Ergebnis vom Standort ab: kein festes Bild
  const painted = (name) => {
    if (!name) return null;
    if (name[0] !== '@') return PNG.has(name) ? name : L[name] ? viaArea(placeOf[name]) : null;
    return name === '@map' ? null : viaArea(name.slice(1));
  };
  const errors = [], hints = [];
  for (const [id, loc] of Object.entries(L)) {
    const b = loc && loc.background;
    if (!b) errors.push('Ort ' + id + ': kein background');
    else if (!painted(b)) errors.push('Ort ' + id + ': background "' + b + '" führt auf kein gemaltes Bild');
  }
  const seen = new Set();
  const look = (where, name) => {
    if (typeof name !== 'string' || name === '@view' || name === '@map') return;
    const key = where + '|' + name; if (seen.has(key)) return; seen.add(key);
    const p = painted(name);
    if (!p) errors.push(where + ': "' + name + '" führt auf kein gemaltes Bild');
    else if (name !== p) hints.push(where + ': "' + name + '" → besser direkt "' + p + '"');
  };
  const walk = (steps, where) => { for (const st of steps || []) { if (!st || typeof st !== 'object') continue;
    if (st.bg !== undefined) look(where + ' (bg-Schritt)', st.bg);
    if (st.choice) for (const o of st.choice) if (o) walk(o.steps, where);
    walk(st.onWin, where); walk(st.onLose, where); } };
  for (const [id, sc] of Object.entries(STORY.scenes)) {
    const where = 'Szene ' + id + ' [' + (STORY.from[id] || '?') + ']';
    if (sc.background !== undefined) look(where, sc.background);
    walk(sc.steps, where);
  }
  // Zwischenszenen (fx-Funktionen) und Tabellen: Bildnamen als Literale im Quelltext
  for (const f of fs.readdirSync(path.join(ROOT, 'src')).filter(f => /^\d.*\.js$/.test(f))) {
    const t = fs.readFileSync(path.join(ROOT, 'src', f), 'utf8'), rx = /\b(?:INSIDE|conv)\(\s*"([^"]+)"\s*\)/g; let m;
    while ((m = rx.exec(t))) look(f + ' (Innenraum ' + m[0].split('(')[0] + ')', m[1]);
  }
  const base = [...PNG].filter(n => !/_(dusk|night)$/.test(n) || !PNG.has(n.replace(/_(dusk|night)$/, '')));
  return { errors, hints, pngs: base.length, locations: Object.keys(L).length, source: dir ? path.relative(process.cwd(), dir) || '.' : 'src/bg-index.js' };
}
module.exports = { check };

if (require.main === module) {
  const r = check(process.argv[2]);
  for (const h of r.hints) console.log('  Hinweis: ' + h);
  if (r.errors.length) {
    console.log('!!!!!!!! ALARM Hintergründe: ' + r.errors.length + ' ohne gemaltes Bild !!!!!!!!');
    for (const e of r.errors) console.log('  ' + e);
    process.exitCode = 1;
  }
  console.log('bg-check: ' + r.pngs + ' Bilder (' + r.source + '), ' + r.locations + ' Orte, ' + r.errors.length + ' Fehler, ' + r.hints.length + ' Hinweise');
}
