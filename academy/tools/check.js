const longSeen = new Set();
// Prüft die Szenen: statisch (Sprünge, Szenen-Verweise, Sprecher) und dynamisch (Zufallsdurchläufe jeder Szene).
//   node tools/check.js [sceneId...]     ohne Ids: alle Szenen.   Ausgabe: Fehlerliste; Exit-Code 1 bei Fehlern.
const { load } = require('./lib'), path = require('path'), fs = require('fs'), vm = require('vm');
const dir = path.join(__dirname, '..', 'src'), STORY = load(dir), want = process.argv.slice(2);
const errs = new Set(), err = (m) => errs.add(m);
const cast = STORY.world.cast || {};
function walk(steps, id, labels, visit) { for (const st of steps || []) { if (!st) continue; visit(st, steps); if (st.choice) for (const o of st.choice) { visit(o, steps, true); if (o.steps) walk(o.steps, id, labels, visit); } if (st.onWin) walk(st.onWin, id, labels, visit); if (st.onLose) walk(st.onLose, id, labels, visit); } }
for (const [id, sc] of Object.entries(STORY.scenes)) {
  if (want.length && !want.includes(id)) continue;
  walk(sc.steps, id, null, (st, list, isOpt) => {
    const has = (l) => list.some(x => x && x.label === l);
    for (const k of ['jump', 'goto', 'gotoWin', 'gotoLose']) { if (k === 'goto' && !isOpt) continue; if (st[k] && !has(st[k])) err(id + ': Sprungmarke "' + st[k] + '" fehlt in derselben Schrittliste'); }
    if (st.scene && !STORY.scenes[st.scene]) err(id + ': Szene "' + st.scene + '" gibt es nicht');
    if (st.say && st.say !== 'rowan' && !cast[st.say]) err(id + ': Sprecher "' + st.say + '" fehlt im Cast');
    if (isOpt && !st.text) err(id + ': Auswahl ohne Text');
    if (!isOpt && (st.say || st.think) && !(st.text || st.think)) err(id + ': Zeile ohne Text');
    if (!isOpt && st.goto && !STORY.world.locations[st.goto]) err(id + ': Ort "' + st.goto + '" gibt es nicht');
  });
}
// dynamisch: der echte Läufer aus _head.html mit Zufallsauswahl
const head = fs.readFileSync(path.join(dir, '_head.html'), 'utf8');
const runnerSrc = head.slice(head.indexOf('function cmpTime'), head.indexOf('</script>', head.indexOf('function cmpSfx')));
const ctx = { console: { error: (...a) => err('LAUF: ' + a.join(' ')), log() {}, warn() {} }, window: {} }; vm.createContext(ctx); vm.runInContext(runnerSrc + ';this.cmpMakeRunner=cmpMakeRunner;this.cmpCond=cmpCond;', ctx);
async function runOnce(id, seed, preset) {
  let a = seed >>> 0; const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const S = { day: 1, minutes: 400, location: 'ferry_deck', flags: Object.assign({}, preset), vars: {}, items: {}, coins: 150, known: [], locked: {}, visited: {}, scenesDone: {}, eventsDone: {}, duels: {}, collection: {} };
  let lines = 0, depth = 0, cur = id;
  const io = { state: () => S, mutate: (f) => f(S), sleep: async () => {}, popup() {}, addTime(m) { S.minutes += m; }, setBg() {}, clearActors() {}, enter() {}, exit() {}, move() {}, face() {}, dim() {}, music() {}, fx: async () => {}, revealCards: async () => {}, applyReward: async () => {}, deckEdit: async () => {}, gameOver: async () => {}, goTo: async (l) => { S.location = l; },
    // Boxlänge: 30-px-Text auf 1366×650 mit Porträt = 80 Zeichen je Zeile, 4 Zeilen (siehe #txt in src/_head.html)
    say: async (l) => { if (++lines > 4000) throw new Error('mehr als 4000 Zeilen (Schleife?) in ' + cur);
      const t = String(l && l.text || '').replace(/\*/g, ''); let n = 0; for (const para of t.split('\n')) { let c = 0; n++; for (const w of para.split(' ')) { if (!c) { c = w.length; continue; } if (c + 1 + w.length > 80) { n++; c = w.length; } else c += 1 + w.length; } }
      if (n > 4 && !longSeen.has(t)) { longSeen.add(t); console.log('LANG ' + n + ' Zeilen in ' + cur + ': ' + t.slice(0, 120)); } },
    choose: async (c) => { if (++lines > 4000) throw new Error('Auswahl-Schleife in ' + cur); const o = c.options; const exit = o.length - 1; return rnd() < 0.15 ? exit : Math.floor(rnd() * o.length); },
    duel: async () => rnd() < 0.5,
    playScene: async (sid) => { const sc = STORY.scenes[sid]; if (!sc) { err(cur + ': ruft fehlende Szene ' + sid); return null; } if (sc.once && S.scenesDone[sid]) return null; if (!ctx.cmpCond(S, sc.when)) return null; if (++depth > 12) { depth--; err(cur + ': Szenen zu tief verschachtelt (' + sid + ')'); return null; } const prev = cur; cur = sid; const r = await runner.runSteps(sc.steps || []); cur = prev; depth--; S.scenesDone[sid] = true; return r; } };
  const runner = ctx.cmpMakeRunner(io);
  try { await io.playScene(id); } catch (e) { err(id + ': ' + e.message); }
  return lines;
}
(async () => {
  const ids = Object.keys(STORY.scenes).filter(id => !want.length || want.includes(id)); let n = 0;
  for (const id of ids) for (let k = 0; k < 40; k++) { const preset = k % 4 === 1 ? { follow_nathan: true, follow_baylee: true } : k % 4 === 2 ? { ['met_' + id.replace(/^[a-z]+_/, '')]: true } : {}; await runOnce(id, k * 7919 + 17, preset); n++; }
  // Hintergründe (tools/bg-check.js): jeder Ort und jeder Szenen-Hintergrund muss auf ein gemaltes Bild führen
  if (!want.length) { try { for (const e of require('./bg-check').check().errors) err('BG: ' + e); } catch (e) { err('BG: bg-check.js warf: ' + e.message); } }
  const list = [...errs]; console.log(ids.length + ' Szenen, ' + n + ' Durchläufe, ' + list.length + ' Fehler'); for (const e of list.slice(0, 80)) console.log('  ' + e); if (list.length) process.exitCode = 1;
})();
