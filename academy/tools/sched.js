// Tagespläne der Figuren (91s-schedule.js): Bestandsaufnahme und Prüfung.
//   node tools/sched.js <figur> [tage]     wo steht die Figur an diesen Tagen (Standard 1-7), alle 30 Minuten 07:00–22:00 (Kürzel: Ort der Geschichte)
//                                           Quelle je Zelle: * = Tagesplan (STORY.sched), sonst der Bestand (PLAN, Gesprächsplätze, Wohnsitze)
//   node tools/sched.js --check            prüft die eingetragenen Tagespläne: Überlappungen, unbekannte Orte/Karten, fehlende Tages-Szenen,
//                                           Abschnitte in Unterrichtszeiten (Werktag 08:55–14:00 ab Tag 3), zu kurze Abschnitte
const { load } = require('./lib'), path = require('path');
const STORY = load(path.join(__dirname, '..', 'src')), W = STORY.world, SC = STORY.scenes, args = process.argv.slice(2);
const HM = (t) => { const p = t.split(':'); return +p[0] * 60 + +p[1]; };
const fmt = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
function state(day, minutes) { return { day, minutes, flags: { pp_day2_note: true, or_tour_done: true, supper_done: true }, vars: { pl_phase: 'done' }, scenesDone: {}, eventsDone: {}, duels: {}, items: {}, known: [], visited: {}, locked: {}, coins: 0, post: {}, rally: {} }; }
function where(id, s) {
  const out = [];
  for (const [lid, loc] of Object.entries(W.locations)) for (const o of loc.objects || []) {
    if (o.sprite !== id) continue;
    let ok = false; try { ok = typeof o.when === 'function' ? !!o.when(s) : o.when == null; } catch (e) { ok = false; }
    if (ok) out.push({ lid, stage: /^stage_/.test(o.id || ''), sched: /#sd\d/.test(o.id || '') });
  }
  return out;
}
if (args.includes('--check')) {
  const P = STORY.sched && STORY.sched.all(), bad = [];
  const maps = new Set(); // Karten, die irgendein Ort kennt
  for (const l of Object.values(W.locations)) for (const o of l.objects || []) if (o.spot) maps.add(o.spot[0]);
  let n = 0;
  for (const id of Object.keys(P || {})) for (const day of Object.keys(P[id])) {
    const list = P[id][day].slice().sort((a, b) => HM(a.from) - HM(b.from));
    list.forEach((a, i) => {
      n++;
      const tag = id + ' Tag ' + day + ' ' + a.from + '–' + a.to;
      if (!W.locations[a.lid]) bad.push(tag + ': Ort "' + a.lid + '" gibt es nicht');
      if (!Array.isArray(a.spot) || a.spot.length < 3) bad.push(tag + ': spot fehlt');
      else if (!maps.has(a.spot[0]) && !/^[a-z_]+(__\d+)?$/.test(a.spot[0])) bad.push(tag + ': Karte "' + a.spot[0] + '" unbekannt');
      if (HM(a.to) - HM(a.from) < 20) bad.push(tag + ': kürzer als 20 Minuten');
      if (i && HM(list[i - 1].to) > HM(a.from)) bad.push(tag + ': überlappt ' + list[i - 1].from + '–' + list[i - 1].to);
      const dow = ((+day - 1) % 7);
      if (+day >= 3 && dow <= 4 && HM(a.from) < 14 * 60 && HM(a.to) > HM('08:55') && HM(a.from) >= HM('07:45') && HM(a.from) < HM('08:55') === false) bad.push(tag + ': liegt im Unterricht (Werktag 08:55–14:00)');
      if (!SC[STORY.sched.sceneId(id, +day, a)]) bad.push(tag + ': (Hinweis) Tages-Szene ' + STORY.sched.sceneId(id, +day, a) + ' fehlt noch');
    });
  }
  const errs = bad.filter(b => !/\(Hinweis\)/.test(b)), hints = bad.length - errs.length;
  console.log(n + ' Abschnitte, ' + errs.length + ' Fehler, ' + hints + ' fehlende Tages-Szenen');
  for (const b of bad) console.log('  ' + b);
  process.exitCode = errs.length ? 1 : 0;
} else {
  const id = args.find(a => !/^-/.test(a) && !/^\d/.test(a)), days = (args.find(a => /^\d/.test(a)) || '1-7').split('-').map(Number);
  if (!id) { console.log('node tools/sched.js <figur> [von-bis] | --check'); process.exit(1); }
  for (let d = days[0]; d <= (days[1] || days[0]); d++) {
    const row = []; let last = null;
    for (let m = HM('07:00'); m <= HM('22:00'); m += 30) {
      const w = where(id, state(d, m)), k = w.map(x => (x.sched ? '*' : '') + x.lid).join('+') || '–';
      if (k !== last) { row.push(fmt(m) + ' ' + k); last = k; }
    }
    console.log('Tag ' + d + ' (' + ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'][(d - 1) % 7] + '): ' + row.join(' · '));
  }
}
