// Erzeugt die Test-Stände des Speichermenüs (src/generated/testsaves.json):  node tools/testsaves.js [--days 7] [--resume] [--keep]
// Spielt die Kampagne mit einem Roboter durch (Playwright, erste Option überall) und hält Stände zu Testzeitpunkten fest:
//   · Ende jedes Tages, kurz vor dem Schlafengehen (letzter freier Moment auf der Karte vor dem Tagesende),
//   · „Unterricht gerade fertig“ an jedem Werktag mit Unterricht (erster freier Moment nach dem Absetzen, Flag wd<tag>_end).
// Sie liegen im Menü auf den Plätzen 7 ff. (save-ui.js, immer sichtbar, nur solange der Platz leer ist).
// Der Roboter kürzt Stellen ab, die Handarbeit verlangen (Rallye: Murmeln, Finale) — dort setzt er den Ausgang des Spiels
// direkt (cheat-Tabelle unten). Ein Test-Stand ist deshalb ein Prüfstand für Szenen, kein Beleg für einen echten Durchlauf.
// Neu erzeugen, wenn sich Szenen, Flags oder Zeiten der ersten Woche ändern (die Stände merken sich ihre Flags).
// Zwischenstände liegen in tools/.testsaves-ckpt/ (nicht im Repo) und erlauben --resume nach einem Abbruch.
const fs = require('fs'), path = require('path'), http = require('http');
const { chromium } = require(fs.existsSync(path.join(__dirname, '..', '..', 'node_modules', 'playwright')) ? path.join(__dirname, '..', '..', 'node_modules', 'playwright') : 'playwright');
const root = path.join(__dirname, '..'), out = path.join(root, 'out'), gen = path.join(root, 'src', 'generated', 'testsaves.json');
const ckptDir = path.join(__dirname, '.testsaves-ckpt');
const args = process.argv.slice(2), DAYS = +(args[args.indexOf('--days') + 1] || 7) || 7, RESUME = args.includes('--resume');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.ogg': 'audio/ogg', '.css': 'text/css' };
// Plätze (ab 7) in Reihenfolge der Zeit; fehlt ein Zeitpunkt (z. B. kein Unterricht), rückt der nächste nach.
const PLAN = [];
for (let d = 1; d <= DAYS; d++) {
  if (d >= 3 && ((d - 1) % 7) <= 4) PLAN.push({ key: 'afterClass_' + d, title: 'Day ' + d + ' · classes just over', note: 'Free afternoon on the campus; the weekday lessons are done (Day ' + d + ').' });
  PLAN.push({ key: 'eveningEnd_' + d, title: 'Day ' + d + ' · just before bed', note: 'The last free moment of Day ' + d + ', right before the night starts.' });
}
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(path.join(out, p), (e, b) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); }).listen(0);

// ── im Browser: der Roboter ──
const BOT = async ({ maxIter, DAYS }) => {
  const sleepMs = (ms) => new Promise(r => setTimeout(r, ms));
  const K = (k) => { if (!window.__snaps[k]) { markPos(); window.__snaps[k] = JSON.parse(JSON.stringify(S)); window.__ev.push('SNAP ' + k); } };
  // Abkürzungen für Stellen, die der Roboter nicht spielen kann: Name → Bedingung, Ausgang
  const cheat = () => {
    const R = STORY.rally;
    if (R && S.rally && R.live(S) && S.flags.rl_done !== true) {            // Rallye: Stadtuhr, fünf Murmeln, Finale, Siegerehrung
      const r = R.st(S); R.ORDER.slice(0, R.NEED).forEach((id, i) => { r.m[id] = i + 1; }); r.pen = r.pen || 30; R.keep(S); r.phase = 'done';
      Object.assign(S.flags, { town_shops_open: true, rl_done: true, follow_victoria: false, follow_ashton: false, pass_got: true, met_petra: true, met_wilf: true });
      S.pass = { st: { w_market: S.day, main_gate: S.day }, paid: {}, day: S.day, cover: '' };   // Island Pass aus rl_finale: damit fährt der Inselkarren (96-travel.js)
      S.minutes = Math.max(S.minutes, R.END); S.location = 'w_market'; window.__ev.push('cheat rally'); return true;
    }
    return false;
  };
  let last = '', same = 0; window.__last = window.__last || null;
  for (let i = 0; i < maxIter; i++) {
    if (S.day > DAYS) { if (window.__last && !window.__snaps['eveningEnd_' + DAYS]) window.__snaps['eveningEnd_' + DAYS] = window.__last; return 'done'; }
    const ch = [...document.querySelectorAll('#choices button')].filter(b => b.offsetParent);
    const sig = [S.day, S.minutes, S.location, view, busy, !!waiter, ch.length, $('txt') && $('txt').innerText.slice(0, 40)].join('|');
    if (sig === last) same++; else { same = 0; last = sig; }
    if (same > 300) { window.__stall = sig + ' || ' + document.body.innerText.slice(0, 400).replace(/\n/g, ' / ') + ' || BUTTONS ' + [...document.querySelectorAll('#overlay button, #box button')].filter(b => b.offsetParent).map(b => b.innerText.trim() + (b.disabled ? '(off)' : '')).join(' ; '); return 'stall'; }
    if (ch.length) { ch[0].click(); await sleepMs(8); continue; }
    if (waiter) { try { advance(); } catch (e) {} await sleepMs(3); continue; }
    if (busy && !$('overlay').hidden) {                                         // Fenster, auf das die Szene wartet (Laufzettel, Läden …): schließen
      const cl = [...document.querySelectorAll('#overlay button')].filter(b => b.offsetParent && !b.disabled && /^(Close|Done|Leave|OK|Continue)\b/i.test(b.innerText.trim()));
      if (cl.length) { cl[cl.length - 1].click(); await sleepMs(30); continue; }
    }
    if (busy) { if (view === 'cut') { try { advance(); } catch (e) {} } await sleepMs(20); continue; }
    if (view === 'map') {
      const d = S.day;
      if (cheat()) { await sleepMs(50); continue; }
      if (S.flags['wd' + d + '_end']) K('afterClass_' + d);
      // „Kurz vor dem Schlafengehen“ = der letzte freie Moment auf der Karte, bevor der Tag wechselt (Abendereignisse laufen oft ohne
      // freien Moment bis zum Schlaf durch, darum zählt der letzte, den es gab)
      if (window.__last && window.__last.day < d && !window.__snaps['eveningEnd_' + window.__last.day]) { window.__snaps['eveningEnd_' + window.__last.day] = window.__last; window.__ev.push('SNAP eveningEnd_' + window.__last.day + ' ' + window.__last.minutes + ' ' + window.__last.location); }
      markPos(); window.__last = JSON.parse(JSON.stringify(S));
      wait15(); await sleepMs(20);                                           // nicht abwarten: die Szene braucht unsere Klicks
      await sleepMs(5); continue;
    }
    await sleepMs(30);
  }
  return 'iter';
};

(async () => {
  await new Promise(r => srv.on('listening', r));
  fs.mkdirSync(ckptDir, { recursive: true });
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1366, height: 700 } });
  const log = []; pg.on('pageerror', e => log.push('PAGEERROR ' + e.message));
  const ck = path.join(ckptDir, 'state.json');
  if (RESUME && fs.existsSync(ck)) { const st = fs.readFileSync(ck, 'utf8'); await pg.addInitScript((s) => { try { if (!sessionStorage.getItem('tsInit')) { localStorage.setItem('ppcampaign_preview_v3', s); sessionStorage.setItem('tsInit', '1'); } } catch (e) {} }, st); console.log('Weiter ab Zwischenstand.'); }
  await pg.goto('http://localhost:' + srv.address().port + '/?dev&nopn'); await pg.waitForTimeout(3000);
  await pg.evaluate(() => { window.__snaps = {}; window.__ev = []; window.__stall = null; });
  const have = fs.existsSync(path.join(ckptDir, 'snaps.json')) && RESUME ? JSON.parse(fs.readFileSync(path.join(ckptDir, 'snaps.json'), 'utf8')) : {};
  await pg.evaluate((h) => { Object.assign(window.__snaps, h); }, have);
  let res = '';
  for (let round = 0; round < 400; round++) {
    try { res = await pg.evaluate(BOT, { maxIter: +(process.env.TS_ROUND || 400), DAYS }); } catch (e) { console.log('Abbruch:', e.message.slice(0, 160)); break; }
    const st = await pg.evaluate(() => ({ d: S.day, m: S.minutes, l: S.location, k: Object.keys(window.__snaps), ev: window.__ev.splice(0), stall: window.__stall, ck: window.__last || null, sn: window.__snaps, dbg: [view, busy, !!waiter, $('overlay').hidden, $('overlay').innerText.slice(0, 100).replace(/\n/g, ' / '), $('txt').innerText.slice(0, 80).replace(/\n/g, ' / ')].join(' | ') }));
    fs.writeFileSync(path.join(ckptDir, 'snaps.json'), JSON.stringify(st.sn)); if (st.ck) fs.writeFileSync(ck, JSON.stringify(st.ck));
    console.log(round, res, 'Tag', st.d, 'Min', st.m, st.l, '|', st.k.join(','), st.ev.join(';'), process.env.TS_DBG ? '##' + st.dbg : '');
    if (res === 'done') break;
    if (res === 'stall') { console.log('STAU:', st.stall); break; }
  }
  const snaps = await pg.evaluate(() => window.__snaps);
  await b.close(); srv.close();
  const saves = []; let slot = 7;
  for (const p of PLAN) if (snaps[p.key]) { const state = snaps[p.key]; saves.push({ slot: slot++, key: p.key, title: p.title, note: p.note, state }); }
  if (log.length) console.log(log.slice(0, 5));
  if (!saves.length) { console.log('Keine Stände erzeugt.'); process.exit(1); }
  fs.writeFileSync(gen, JSON.stringify({ about: 'Erzeugt von tools/testsaves.js; nicht von Hand ändern.', saves }));
  console.log('Geschrieben: ' + saves.length + ' Test-Stände (' + (fs.statSync(gen).size / 1024 | 0) + ' KB) → src/generated/testsaves.json; fehlend: ' + PLAN.filter(p => !snaps[p.key]).map(p => p.key).join(', '));
})().catch(e => { console.error(e); process.exit(1); });
