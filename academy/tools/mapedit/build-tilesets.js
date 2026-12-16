// Legt für jede Karte ihr Tileset an (Objektblatt nur mit den Sprites dieser Karte):  node academy/tools/mapedit/build-tilesets.js [karte …]
//   liest   public/academy/assets/map/world.json (+ maps/_bundle.json, falls schon bearbeitete Karten da sind) und die Gruppenblätter obj_*.png
//   schreibt public/academy/assets/map/ts/<karte>.json und die Blätter ts/<karte>[_<fassung>].png (PIL, optimiert)
// Mit Kartennamen werden nur diese neu gebaut. Die Anordnung rechnet public/academy/mapedit/tilepack.js (dieselbe wie im Editor).
const fs = require('fs'), path = require('path'), cp = require('child_process');
const repo = path.join(__dirname, '..', '..', '..');
const MAP = path.join(repo, 'public', 'academy', 'assets', 'map'), TS = path.join(MAP, 'ts');
const P = require(path.join(repo, 'public', 'academy', 'mapedit', 'tilepack.js'));
const D = JSON.parse(fs.readFileSync(path.join(MAP, 'world.json'), 'utf8'));
const bf = path.join(MAP, 'maps', '_bundle.json');
if (fs.existsSync(bf)) Object.assign(D.maps, JSON.parse(fs.readFileSync(bf, 'utf8')).maps || {});
const only = process.argv.slice(2);
fs.mkdirSync(TS, { recursive: true });
const ids = Object.keys(D.maps).filter(id => !only.length || only.includes(id));
const jobs = [];
for (const id of ids) {
  const m = D.maps[id], outdoor = !m.inside || !!m.ship;
  // eigene Auswahl der Karte (vom Editor gesetzt) gilt, sonst alles, was die Karte zeigt
  const obj = m.tileset && m.tileset.obj ? m.tileset.obj : [...P.usedIdx(m)].map(i => D.names[i]);
  const used = [...P.usedIdx(m)].map(i => D.names[i]);
  const { ts, jobs: J } = P.build(D, id, outdoor, [...new Set(obj.concat(used))], P.bgOf(D, m));
  fs.writeFileSync(path.join(TS, id + '.json'), JSON.stringify(ts));
  for (const v of Object.keys(J)) jobs.push(J[v]);
}
const jf = path.join(require('os').tmpdir(), 'pp-tileset-jobs-' + process.pid + '.json');
fs.writeFileSync(jf, JSON.stringify({ src: MAP, out: TS, jobs }));
const r = cp.spawnSync('python3', [path.join(__dirname, 'compose_sheets.py'), jf], { stdio: 'inherit' });
fs.unlinkSync(jf);
if (r.status !== 0) process.exit(r.status || 1);
console.log('Tilesets:', ids.length, 'Karten,', jobs.length, 'Blätter');
