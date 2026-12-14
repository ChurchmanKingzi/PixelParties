// Endort-Prüfung (writing/WEEKDAYS.md, Abschnitt 10): „Eine Cutscene endet dort, wohin sie Rowan kanonisch gebracht hat.“
//   node tools/endloc.js            listet alle Szenen mit eigenem Hintergrund, aber ohne Endort (kein endAt und kein goto-Schritt)
//   node tools/endloc.js --strict   Fehlercode 1, wenn eine Szene der neuen Tagesdateien (46c–46g) keinen Endort hat
//   node tools/endloc.js <id…>      nur diese Szenen
// Ein Endort ist: der Szeneneintrag endAt, ein {goto: "<ort>"}-Schritt irgendwo in der Szene, oder eine eingeschobene Szene ({scene: …}),
// die ihrerseits einen Endort hat. Szenen ohne eigenen Hintergrund (Gesprächsbausteine) bleiben am Ort, das ist gewollt.
const { load } = require('./lib'), path = require('path');
const STORY = load(path.join(__dirname, '..', 'src')), args = process.argv.slice(2), strict = args.includes('--strict');
const want = args.filter(a => !a.startsWith('--'));
const NEW = /^46[c-g]/;
const memo = {};
function walk(steps, f) { for (const st of steps || []) { if (!st) continue; f(st); if (st.choice) for (const o of st.choice) { f(o); walk(o.steps, f); } for (const k of ['onWin', 'onLose']) if (st[k]) walk(st[k], f); } }
function hasEnd(id, seen) {
  if (id in memo) return memo[id]; seen = seen || new Set(); if (seen.has(id)) return false; seen.add(id);
  const sc = STORY.scenes[id]; if (!sc) return false;
  let ok = !!sc.endAt;
  walk(sc.steps, (st) => { if (st.goto && !st.label && STORY.world.locations[st.goto]) ok = true; if (st.scene && !ok && hasEnd(st.scene, seen)) ok = true; });
  return (memo[id] = ok);
}
let bad = 0, n = 0;
for (const id of STORY.order) {
  if (want.length && !want.includes(id)) continue;
  const sc = STORY.scenes[id]; if (!sc || sc.background === undefined || sc.background === '@view') continue;
  n++;
  if (hasEnd(id)) continue;
  const mine = NEW.test(STORY.from[id] || '');
  if (strict && !mine) continue;
  bad++; console.log((mine ? 'NEU  ' : 'alt  ') + id + '  [' + STORY.from[id] + ']  background=' + JSON.stringify(sc.background));
}
console.log(bad + ' von ' + n + ' Szenen mit Hintergrund haben keinen Endort' + (strict ? ' (nur neue Tagesdateien geprüft)' : ''));
if (strict && bad) process.exitCode = 1;
