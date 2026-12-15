// Backt, was das Spiel zur Laufzeit per Code an den Karten ändert, für den Karten-Editor:
//   public/academy/assets/map/lib/runtime.json  + runtime.png (Tagesfassung) + runtime_night.png (Nachtfassung, wo es eine gibt)
//     sprites: Name -> { x, y, w, h, row: [ometa-Zeile ohne Bildangaben], night: bool }   alle Sprites, die erst zur Laufzeit entstehen (Stempel-Häuschen,
//              Tafeln, Fähren-Teile, Bungalow-Möbel, Fundstück-Grafiken …)
//     objs:    Karte -> { add: [[Name|Nummer, x, y, [[zx, zy] …gesperrte Zellen]]…], drop: [[Name|Nummer, x, y]…] }   was Code zu den Objekten einer Karte hinzufügt/entfernt
//     maps:    Karte -> Datensatz   Karten, die der Code ganz umbaut oder neu erzeugt (Fähre, Wheelhouse, Küche, Waschküche, Bungalow 7, Domes …); Objekte mit
//              Laufzeit-Sprites stehen in xobjs [[Name, x, y]] statt in objs
// Aufruf (Spielfassung unter http://localhost:8123/academy/):  NODE_PATH=$(npm root -g) node academy/tools/mapedit/bake-runtime.js /pfad/zum/repo
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const root = path.resolve(process.argv[2] || '.'), MAP = path.join(root, 'public/academy/assets/map');
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1300, height: 800 } })).newPage();
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  const ts = JSON.parse(fs.readFileSync(path.join(root, 'public/academy/testsaves.json'), 'utf8')).saves;
  const save = ts.find(s => /afterClass/.test(s.key)) || ts[1]; save.state.vars = Object.assign(save.state.vars || {}, { pn: 'Rowan', pl: 'Vance' });
  await p.route('**/assets/map/maps/_bundle.json*', r => r.fulfill({ json: { v: 1, maps: {} } }));   // ohne Editor-Änderungen backen
  await p.goto('http://localhost:8123/academy/index.html?dev'); await p.waitForTimeout(1500);
  const KEY = await p.evaluate(() => KEY);
  await p.evaluate(([k, st]) => { localStorage.setItem(k, JSON.stringify(st)); localStorage.setItem(k + '_at', String(Date.now())); }, [KEY, save.state]);
  await p.reload(); await p.waitForTimeout(2500); await p.getByRole('button', { name: 'Start', exact: true }).click().catch(() => {}); await p.waitForTimeout(4500);
  const out = await p.evaluate(async () => {
    const raw = await (await fetch('assets/map/world.json')).json(), NB = raw.names.length, D = CMAP.D;
    const img = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(src)); i.src = src; });
    const sheetImg = {}; const getSheet = async (m) => { const f = 'assets/map/obj_' + D.sheets[m[11]].id + '.png'; return sheetImg[f] || (sheetImg[f] = await img(f)); };
    const cut = async (m) => { const c = document.createElement('canvas'); c.width = m[2]; c.height = m[3]; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const s = m[11]; if (s && s.getContext) g.drawImage(s, 0, 0); else if (typeof s === 'number') g.drawImage(await getSheet(m), m[0], m[1], m[2], m[3], 0, 0, m[2], m[3]); return c; };
    const sprites = []; const nameOf = (i) => D.names[i];
    for (let i = NB; i < D.names.length; i++) {
      const m = D.ometa[i]; if (!m || !m[2] || /^loot_/.test(D.names[i])) continue;
      const n4 = D.ometaP && D.ometaP[4] && D.ometaP[4][i];
      sprites.push({ i, name: D.names[i], w: m[2], h: m[3], row: [m[4], m[5], m[6], m[7], m[8], m[9], m[10], m[12] | 0, m[13] == null ? null : m[13]], day: await cut(m), night: n4 ? await cut(n4) : null });
    }
    // Packen: Regale
    const SW = 2048; let x = 0, y = 0, rowH = 0;
    for (const s of sprites) { if (x + s.w + 1 > SW) { x = 0; y += rowH + 1; rowH = 0; } s.x = x; s.y = y; x += s.w + 1; rowH = Math.max(rowH, s.h); }
    const SH = y + rowH + 1, pack = (key) => { const c = document.createElement('canvas'); c.width = SW; c.height = Math.max(1, SH); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; for (const s of sprites) { const src = key === 'night' ? (s.night || s.day) : s.day; g.drawImage(src, s.x, s.y); } return c.toDataURL('image/png'); };
    const png = pack('day'), pngN = pack('night');
    // Objekte und Karten
    const key = (o) => o[0] + ',' + o[1] + ',' + o[2];
    const bytes = (v) => typeof v === 'string' ? Uint8Array.from(atob(v), c => c.charCodeAt(0)) : Uint8Array.from(v);
    const objs = {}, maps = {}, report = {};
    for (const [id, m] of Object.entries(D.maps)) {
      const r = raw.maps[id];
      const enc = (a) => { let t = ''; for (let k = 0; k < a.length; k++) t += String.fromCharCode(a[k]); return btoa(t); };
      // Datensatz mit Laufzeit-Sprites als Namen (xobjs) statt Nummern
      const full = (why) => {
        const rec = Object.assign({}, m, { terr: typeof m.terr === 'string' ? m.terr : enc(m.terr), block: typeof m.block === 'string' ? m.block : enc(m.block), deco: typeof m.deco === 'string' ? m.deco : enc(new Uint8Array(m.deco.buffer, m.deco.byteOffset, m.deco.byteLength)) });
        const xo = [], base = [];
        for (const o of m.objs) { if (o[3] === 'ev' || /^loot_/.test(D.names[o[0]])) continue; if (o[0] >= NB) xo.push([D.names[o[0]], o[1], o[2]]); else base.push([o[0], o[1], o[2]]); }
        rec.objs = base; rec.xobjs = xo; delete rec.states; delete rec.events; rec.rt = 1;
        maps[id] = { rec, why };
      };
      if (!r) { full('neu'); continue; }
      const tn = bytes(m.terr), tr = bytes(r.terr), dn = typeof m.deco === 'string' ? bytes(m.deco) : new Uint8Array(m.deco.buffer, m.deco.byteOffset, m.deco.byteLength), dr = bytes(r.deco), bn = bytes(m.block), br = bytes(r.block);
      let dt = 0, dd = 0, db = 0; if (m.w !== r.w || m.h !== r.h) dt = 1e9; else { for (let k = 0; k < tn.length; k++) if (tn[k] !== tr[k]) dt++; for (let k = 0; k < dn.length; k++) if (dn[k] !== dr[k]) dd++; for (let k = 0; k < bn.length; k++) if (bn[k] !== br[k]) db++; }
      const rk = new Set(r.objs.map(key)), nk = new Set(m.objs.filter(o => o[3] !== 'ev').map(key));
      const add = m.objs.filter(o => o[3] !== 'ev' && !rk.has(key(o)) && !/^loot_/.test(D.names[o[0]])), drop = r.objs.filter(o => !nk.has(key(o)));
      report[id] = { dt, dd, db, add: add.length, drop: drop.length, rects: (m.rects || []).length - (r.rects || []).length };
      if (dt >= 1e9 || dd > 400 || id === 'ferry') { full('umgebaut ' + JSON.stringify({ dt, dd, db })); continue; }
      if (add.length || drop.length || db || (m.rects || []).length !== (r.rects || []).length) {
        // gesperrte Zellen, die neu sind, dem nächsten neuen Objekt zuordnen
        const cells = []; for (let k = 0; k < bn.length; k++) if (bn[k] !== br[k]) cells.push([k % m.w, Math.floor(k / m.w), bn[k]]);
        // Gespenster nur für Sprites, die es erst zur Laufzeit gibt (Stempel-Häuschen, Tafeln, Möbel …); Tausch bekannter Sprites bleibt unsichtbar
        const addR = add.filter(o => o[0] >= NB).map(o => { const mo = D.ometa[o[0]], x0 = o[1] - mo[8], fy = Math.floor((o[2] - 1) / 16), cs = cells.filter(c => c[2] === 1 && c[1] === fy && c[0] >= Math.floor(x0 / 16) && c[0] <= Math.floor((x0 + mo[2] - 1) / 16)).map(c => [c[0], c[1]]); const bo = (STORY.travel && STORY.travel.booths) ? Object.entries(STORY.travel.booths).find(([k, v]) => v[0] === id && /^stampbooth_/.test(D.names[o[0]]) && Math.abs(v[1] - Math.floor(o[1] / 16)) <= 1 && Math.abs(v[2] - fy) <= 1) : null; return [D.names[o[0]], o[1], o[2], cs, bo ? bo[0] : null]; });
        if (addR.length) objs[id] = { add: addR };
      }
    }
    return { NB, sprites: sprites.map(s => ({ name: s.name, x: s.x, y: s.y, w: s.w, h: s.h, row: s.row, night: !!s.night })), png, pngN, objs, maps, report };
  });
  fs.mkdirSync(path.join(MAP, 'lib'), { recursive: true });
  fs.writeFileSync(path.join(MAP, 'lib/runtime.png'), Buffer.from(out.png.split(',')[1], 'base64'));
  fs.writeFileSync(path.join(MAP, 'lib/runtime_night.png'), Buffer.from(out.pngN.split(',')[1], 'base64'));
  const maps = {}; for (const [id, v] of Object.entries(out.maps)) maps[id] = v;
  fs.writeFileSync(path.join(MAP, 'lib/runtime.json'), JSON.stringify({ base: out.NB, sprites: Object.fromEntries(out.sprites.map(s => [s.name, { x: s.x, y: s.y, w: s.w, h: s.h, row: s.row, night: s.night }])), objs: out.objs, maps }));
  console.log('Sprites:', out.sprites.length, '· Karten mit Zusätzen:', Object.keys(out.objs).length, '· umgebaute/neue Karten:', Object.entries(out.maps).map(([k, v]) => k + ' (' + v.why + ')').join(', '));
  fs.writeFileSync('/tmp/claude-0/s/532311951807/scratchpad/bake-report.json', JSON.stringify(out.report));
  await b.close();
})();
