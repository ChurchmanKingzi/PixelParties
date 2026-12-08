// Ortsgebundene Gespräche prüfen (Regel des Autors: an jedem neuen Ort ein eigener Dialog, siehe 99-talk-route.js).
//   node tools/talkplaces.js [tag…]        ohne Tage: 2   ·   --all: auch Orte mit eigener Fassung zeigen
// Läuft die Tage in 15-Minuten-Schritten ab (an Tag 2 mit laufender Tour samt Pausen) und meldet je Figur und Stufe die Orte,
// an denen sie die Grundfassung talk_<id>_<stufe> spricht, obwohl sie nicht an deren Heimatort steht (STORY.talkHome bzw. erster Ort).
const { load } = require('./lib'), path = require('path'), fs = require('fs'), vm = require('vm');
const dir = path.join(__dirname, '..', 'src'), STORY = load(dir), ctx = STORY.__ctx;
const head = fs.readFileSync(path.join(dir, '_head.html'), 'utf8');
const runnerSrc = head.slice(head.indexOf('function cmpTime'), head.indexOf('</script>', head.indexOf('function cmpSfx')));
const rc = { console: { error() {}, log() {}, warn() {} }, window: {} }; vm.createContext(rc); vm.runInContext(runnerSrc, rc);
ctx.cmpCond = rc.cmpCond;
const args = process.argv.slice(2), ALL = args.includes('--all'), days = args.filter(a => /^\d+$/.test(a)).map(Number);
const L = STORY.world.locations, SC = STORY.scenes, HOME = STORY.talkHome || {};
const shown = (o, s) => { try { return typeof o.when === 'function' ? !!o.when(s) : (o.when == null ? true : !!rc.cmpCond(s, o.when)); } catch (e) { return false; } };
const seen = {};                                    // "<id>|<stufe>" → { base, first, lids: { lid: { scene, n, from, to } } }
const hm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
for (const d of (days.length ? days : [2])) for (let m = 420; m <= 1380; m += 15) {
  const s = { day: d, minutes: m, location: 'quad', flags: { pn_set: true, day1_complete: true, placement_done: true, met_tavita: true }, vars: { pl_phase: 'done', pn: 'Rowan' }, items: {}, known: [], visited: {}, scenesDone: {} };
  // Tag 2: 08:50–10:54 Glocke und Orientation (Pflicht, 50-orientation.js), 11:00–15:00 Tour (51-orientation-tours.js) — ansprechbar
  // sind die Figuren nur davor, danach und in den drei Pausen (bis 12:05 Arena, bis 13:40 Design Lab, bis 14:40 Gewächshaus)
  if (d === 2 && m >= 530 && m < 900) {
    const p = m >= 690 && m < 725 ? 1 : m >= 760 && m < 820 ? 2 : m >= 850 && m < 880 ? 3 : 0; if (!p) continue;
    Object.assign(s.flags, { or_hall_done: true, or_tour_started: true }); s.vars.ort_pause = p;
  }
  if (d === 2 && m >= 900) Object.assign(s.flags, { or_hall_done: true, or_tour_started: true, or_tour_done: true });
  ctx.S = s;
  for (const [lid, loc] of Object.entries(L)) for (const o of loc.objects || []) {
    if (!o.sprite || !shown(o, s)) continue;
    const id = o.sprite, isTalkAt = typeof o.id === 'string' && o.id.indexOf('talk_' + id + '@') === 0;
    const raw = Object.getOwnPropertyDescriptor(o, 'scene'); if (!raw || !raw.get) continue;   // nur Plätze mit Stufen-Szenenwahl
    let k = null; try { k = STORY.talkScene(id, s, lid); } catch (e) {}
    if (!k) continue;
    let sc = ''; try { sc = String(o.scene || ''); } catch (e) {}
    if (isTalkAt && !/^talkw?_/.test(sc) && sc) continue;                                       // eigene Szene (own)
    if (!/^talkw?_/.test(sc) || /^talkw_eve_/.test(sc)) continue;                                // eigene Szene des Platzes (Ereignis, Abendregel: Ortssatz + Wiedersehens-Teil)
    k = sc.replace(/^talkw_/, 'talk_');                                                          // die Szene, die der Platz wirklich spielt (Hülle abgezogen)
    const ep = STORY.epoch(s), key = id + '|' + ep, e = seen[key] = seen[key] || { lids: {} };
    const l = e.lids[lid] = e.lids[lid] || { scene: k, n: 0, from: m, to: m, day: d }; l.n++; l.to = m; l.scene = k;
    if (!e.first) e.first = lid;
  }
}
let miss = 0, rows = [];
for (const [key, e] of Object.entries(seen).sort()) {
  const [id, ep] = key.split('|');
  for (const [lid, l] of Object.entries(e.lids)) {
    const home = HOME[l.scene.slice(5)] || HOME[id + '_' + ep] || [e.first];       // Heimat der gespielten Grundfassung (auch bei Rückfall auf eine frühere Stufe)
    const own = l.scene.indexOf('@') > 0, atHome = home.indexOf(lid) >= 0, stale = !own && !atHome && !l.scene.endsWith('_' + ep) ? ' (ältere Stufe ' + l.scene + ')' : '';
    const bad = !own && !atHome;
    if (bad) miss++;
    if (bad || ALL) rows.push((bad ? 'FEHLT  ' : (own ? 'eigen  ' : 'heim   ')) + id + ' ' + ep + ' @' + lid + '  T' + l.day + ' ' + hm(l.from) + '–' + hm(l.to) + '  spielt ' + l.scene + stale);
  }
}
console.log(rows.join('\n'));
console.log(miss + ' Orte ohne eigene Fassung (Figur spricht die Grundfassung eines anderen Ortes).');
