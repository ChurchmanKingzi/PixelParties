// Abgänge prüfen (Regel: wer geht, verschwindet von der Bühne; Erkennung cmpDepartures in src/_head.html).
//   node tools/exits.js [--all] [sceneId...]   listet je Szene die Zeilen, in denen die Engine einen Abgang erkennt.
//   Zum Gegenlesen: Steht dort ein Abgang, der keiner ist, bekommt die Zeile stay: true; fehlt einer, hilft { exit: "id" }.
const { load } = require('./lib'), path = require('path'), fs = require('fs'), vm = require('vm');
const dir = path.join(__dirname, '..', 'src'), STORY = load(dir), want = process.argv.slice(2).filter(a => !a.startsWith('--'));
const head = fs.readFileSync(path.join(dir, '_head.html'), 'utf8');
const src = head.slice(head.indexOf('function cmpDepartures'), head.indexOf('</script>', head.indexOf('function cmpDepartures')));
const ctx = {}; vm.createContext(ctx); vm.runInContext(src + ';this.dep=cmpDepartures;', ctx);
const cast = STORY.world.cast || {};
const namesOf = (id) => { const c = cast[id] || {}; const n = String(c.name || id).replace(/\s*\(.*?\)/g, ''); const out = new Set();
  const nick = /"([^"]+)"/.exec(n); if (nick) out.add(nick[1]); const plain = n.replace(/\s*"[^"]*"/g, '').replace(/\s+/g, ' ').trim();
  out.add(plain); const parts = plain.split(' '); if (/^(Mr|Ms|Mrs|Dr|Mama|Coach|Professor|Prof)\.?$/.test(parts[0]) && parts[1]) { out.add(parts[0] + ' ' + parts[parts.length - 1]); out.add(parts[0] + '. ' + parts[parts.length - 1]); } else out.add(parts[0]);
  return [...out]; };
let n = 0;
for (const [id, sc] of Object.entries(STORY.scenes)) {
  if (want.length && !want.includes(id)) continue;
  const lines = [], present = new Set();
  const walk = (steps) => { for (const st of steps || []) { if (!st || typeof st !== 'object') continue;
    for (const k of ['show', 'enter']) if (st[k]) [].concat(st[k]).forEach(x => typeof x === 'string' && present.add(x));
    if (typeof st.say === 'string' && st.say !== 'rowan') present.add(st.say);
    if (typeof st.text === 'string') lines.push(st);
    if (st.choice) for (const o of st.choice) if (o) walk(o.steps); if (st.steps) walk(st.steps); } };
  walk(sc.steps);
  const names = {}; for (const p of present) if (cast[p]) names[p] = namesOf(p);
  for (const st of lines) {
    if (st.stay === true) continue;   // ausdrücklich kein Abgang
    const ids = ctx.dep(st.text, st.say && st.say !== 'rowan' ? st.say : null, names).filter(x => x !== st.stay);
    if (ids.length) { n++; console.log(id + ' [' + ids.join(',') + '] ' + (st.say ? st.say + ': ' : '') + st.text.replace(/\s+/g, ' ').slice(0, 170)); }
  }
}
console.log('Abgänge erkannt: ' + n);
