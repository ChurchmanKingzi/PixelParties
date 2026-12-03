// Druckt Szenen als lesbares Drehbuch.   node tools/dump.js [sceneId...]      (ohne Ids: alle)
const { load } = require('./lib'), path = require('path');
const STORY = load(path.join(__dirname, '..', 'src')), want = process.argv.slice(2);
const fn = (f) => { if (f == null) return ''; let t = typeof f === 'function' ? f.toString().replace(/^\(s(,\s*io)?\)\s*=>\s*/, '') : JSON.stringify(f); return t.replace(/!!!s\.flags\["([^"]+)"\]/g, '!$1').replace(/!!s\.flags\["([^"]+)"\]/g, '$1').replace(/s\.flags\["([^"]+)"\]/g, '$1').replace(/s\.flags\.(\w+)/g, '$1').replace(/\(s\.vars\["([^"]+)"\]\|\|0\)/g, '$$$1').replace(/s\.vars\["([^"]+)"\]/g, '$$$1').replace(/\s+/g, ' '); };
function pr(steps, ind, out) {
  for (const st of steps) {
    if (!st) continue; const w = st.when != null ? ' [if ' + fn(st.when) + ']' : '';
    if (st.label) { out.push(ind + ':' + st.label); continue; }
    const bits = [];
    if (st.say) bits.push(st.say.toUpperCase() + (st.alias ? '(' + st.alias + ')' : '') + ': ' + st.text); else if (st.think) bits.push('(think) ' + st.think); else if (st.text) bits.push('~ ' + st.text);
    if (st._h) bits.push('  ^' + st._h.join(' '));
    else {
      if (st.add) bits.push('add ' + JSON.stringify(st.add));
      if (st.run) { const r = st.run.toString(); const m = /type: '(\w+)', id: "(\w+)"(?:, n: (-?\d+), why: "([^"]*)")?/.exec(r); if (m && m[1] === 'aff') bits.push('  ^aff ' + m[2] + ' ' + m[3] + ' "' + m[4] + '"'); else if (m) bits.push('  ^' + m[1] + ' ' + m[2]); else { const n = /a\.push\("([^"]*)"\)/.exec(r); bits.push(n ? '  ^note "' + n[1] + '"' : 'run ' + r.replace(/\s+/g, ' ').slice(0, 200)); } }
      if (st.flag) bits.push('+flag ' + st.flag);
    }
    if (st.unflag) bits.push('-flag ' + st.unflag); if (st.set) bits.push('set ' + JSON.stringify(st.set));
    for (const k of ['bg', 'enter', 'exit', 'music', 'sfx', 'fx', 'item', 'coins', 'card', 'learn', 'lock', 'unlock', 'time', 'scene', 'goto', 'gameOver', 'n', 'clear']) if (st[k] !== undefined) bits.push(k + '=' + JSON.stringify(st[k]));
    if (st.end) bits.push('END'); if (st.jump) bits.push('-> ' + st.jump);
    if (bits.length) out.push(ind + bits.join(' | ') + w);
    if (st.choice) { out.push(ind + 'CHOICE' + (st.prompt ? ' "' + st.prompt + '"' : '') + w); for (const o of st.choice) { out.push(ind + '  * ' + o.text + (o.hint ? ' {' + o.hint + '}' : '') + (o.when ? ' [if ' + fn(o.when) + ']' : '') + (o.flag ? ' +flag ' + o.flag : '') + (o.goto ? ' -> ' + o.goto : '')); if (o.steps) pr(o.steps, ind + '      ', out); } }
    if (st.duel) { out.push(ind + 'DUEL ' + st.duel + ' vs ' + st.opponent + w); if (st.onWin) { out.push(ind + ' WIN:'); pr(st.onWin, ind + '   ', out); } if (st.onLose) { out.push(ind + ' LOSE:'); pr(st.onLose, ind + '   ', out); } }
  }
}
for (const id of STORY.order) {
  if (want.length && !want.includes(id)) continue; const sc = STORY.scenes[id], out = [];
  out.push('=== ' + id + '  [' + STORY.from[id] + '] ' + Object.keys(sc).filter(k => k !== 'steps' && k !== 'id').map(k => k + '=' + (typeof sc[k] === 'function' ? fn(sc[k]) : JSON.stringify(sc[k]))).join(' '));
  pr(sc.steps || [], '', out); console.log(out.join('\n') + '\n');
}
