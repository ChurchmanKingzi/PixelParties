// node tools/flags.js <sceneId...>
// Zeigt für die genannten Szenen: Flags/Variablen, die sie SETZEN und die ANDERSWO gelesen werden (müssen erhalten bleiben),
// und Flags, die sie LESEN und die anderswo gesetzt werden.
const { load } = require('./lib'), path = require('path');
const STORY = load(path.join(__dirname, '..', 'src')), mine = new Set(process.argv.slice(2));
const sets = {}, reads = {};
const add = (m, k, id) => { (m[k] = m[k] || new Set()).add(id); };
const scanFn = (f, id) => { const t = f.toString(); for (const m of t.matchAll(/s\.flags\[["']([^"']+)["']\]|s\.flags\.(\w+)/g)) add(reads, m[1] || m[2], id); for (const m of t.matchAll(/s\.vars\[["']([^"']+)["']\]/g)) add(reads, '$' + m[1], id); for (const m of t.matchAll(/s\.duels\[["']([^"']+)["']\]/g)) add(reads, 'duel:' + m[1], id); };
function walk(steps, id) { for (const st of steps || []) { if (!st) continue;
  if (st.flag) add(sets, st.flag, id); if (st._h && st._h[0] === 'met') add(sets, 'met_' + st._h[1], id); if (st._h && st._h[0] === 'deck') add(sets, 'deck_known_' + st._h[1], id);
  for (const k of Object.keys(st.add || {})) add(sets, '$' + k, id); for (const k of Object.keys(st.set || {})) add(sets, '$' + k, id);
  if (st.duel) add(sets, 'duel:' + st.duel, id);
  if (typeof st.when === 'function') scanFn(st.when, id); if (st.run && !st._h) { const t = st.run.toString(); for (const m of t.matchAll(/s\.flags\[["']([^"']+)["']\]\s*=\s*true/g)) add(sets, m[1], id); }
  for (const o of st.choice || []) { if (o.flag) add(sets, o.flag, id); if (typeof o.when === 'function') scanFn(o.when, id); walk(o.steps, id); }
  walk(st.onWin, id); walk(st.onLose, id); } }
for (const [id, sc] of Object.entries(STORY.scenes)) { walk(sc.steps, id); if (typeof sc.when === 'function') scanFn(sc.when, id); }
const W = STORY.world; const wid = (l, k) => 'world:' + l + '/' + k;
for (const [lid, loc] of Object.entries(W.locations)) { for (const o of (loc.objects || []).concat(loc.actions || [])) { for (const k of ['when', 'alert']) if (typeof o[k] === 'function') scanFn(o[k], wid(lid, o.id)); } }
for (const ev of W.events || []) if (typeof ev.when === 'function') scanFn(ev.when, 'world:event/' + ev.id);
const out = [[], []];
for (const [k, s] of Object.entries(sets)) { const here = [...s].filter(x => mine.has(x)); if (!here.length) continue; const r = [...(reads[k] || [])].filter(x => !mine.has(x)); if (r.length) out[0].push(k + '   — set in ' + here.join(', ') + '; read by ' + r.slice(0, 8).join(', ')); }
for (const [k, s] of Object.entries(reads)) { const here = [...s].filter(x => mine.has(x)); if (!here.length) continue; const w = [...(sets[k] || [])].filter(x => !mine.has(x)); if (w.length) out[1].push(k + '   — read in ' + here.join(', ') + '; set by ' + w.slice(0, 8).join(', ')); else if (!(sets[k])) out[1].push(k + '   — read in ' + here.join(', ') + '; set by the engine/host or never'); }
console.log('MUST KEEP SETTING (read outside your scenes):\n  ' + out[0].sort().join('\n  ') + '\n\nREAD HERE, SET ELSEWHERE:\n  ' + out[1].sort().join('\n  '));
