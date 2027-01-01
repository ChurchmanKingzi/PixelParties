'use strict';
// Arcade-Spiele (arcade/): Liste, Ordner, Sprite-Blätter (Format, Palette, Alpha), Einbindung ins Hauptmenü und ein vollständiger Durchlauf von MOE Wars mit
// einem Bot (der Spielkern läuft ohne Browser).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { pathToFileURL } = require('url');
const R = path.join(__dirname, '..'), A = path.join(R, 'arcade'), M = path.join(A, 'moe-wars');
const lies = (p) => fs.readFileSync(path.join(R, p), 'utf8');
const lade = (d) => import(pathToFileURL(path.join(M, 'js', d)).href);

/** PNG (8 Bit, Farbtyp 2/3/6, ohne Interlace) → { w, h, rgba }. */
function png(datei) {
  const b = fs.readFileSync(datei); let p = 8, w, h, typ, tiefe, plte, trns; const idat = [];
  while (p < b.length) { const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); tiefe = d[8]; typ = d[9]; assert.strictEqual(d[12], 0); } else if (t === 'PLTE') plte = d; else if (t === 'tRNS') trns = d; else if (t === 'IDAT') idat.push(d); p += 12 + n; }
  const k = { 2: 3, 3: 1, 6: 4, 0: 1 }[typ], bpp = Math.max(1, k * tiefe / 8), z = Math.ceil(w * k * tiefe / 8), roh = zlib.inflateSync(Buffer.concat(idat)), o = Buffer.alloc(w * h * 4);
  let alt = Buffer.alloc(z);
  for (let y = 0; y < h; y++) {
    const f = roh[y * (z + 1)], l = Buffer.from(roh.subarray(y * (z + 1) + 1, (y + 1) * (z + 1)));
    for (let i = 0; i < z; i++) { const a = i >= bpp ? l[i - bpp] : 0, c = alt[i], q = i >= bpp ? alt[i - bpp] : 0; let v = 0; if (f === 1) v = a; else if (f === 2) v = c; else if (f === 3) v = (a + c) >> 1; else if (f === 4) { const s = a + c - q, pa = Math.abs(s - a), pb = Math.abs(s - c), pc = Math.abs(s - q); v = pa <= pb && pa <= pc ? a : pb <= pc ? c : q; } l[i] = (l[i] + v) & 255; }
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (typ === 3) { const n = tiefe === 8 ? l[x] : (l[(x * tiefe) >> 3] >> (8 - tiefe - ((x * tiefe) & 7))) & ((1 << tiefe) - 1); o[i] = plte[n * 3]; o[i + 1] = plte[n * 3 + 1]; o[i + 2] = plte[n * 3 + 2]; o[i + 3] = trns && n < trns.length ? trns[n] : 255; }
      else { o[i] = l[x * k]; o[i + 1] = l[x * k + 1]; o[i + 2] = l[x * k + 2]; o[i + 3] = typ === 6 ? l[x * k + 3] : 255; }
    }
    alt = l;
  }
  return { w, h, rgba: o };
}

test('Liste: fünf Einträge, oben MOE Wars, dann Hour of the Beast und The Pixel Cup, zwei geheim; jedes Spiel hat seinen Ordner', () => {
  const l = JSON.parse(lies('arcade/spiele.json')).spiele;
  assert.strictEqual(l.length, 5); assert.strictEqual(l[0].id, 'moe-wars'); assert.strictEqual(l[0].name, 'MOE Wars'); assert.strictEqual(l[1].id, 'hour-of-the-beast'); assert.strictEqual(l[2].id, 'the-pixel-cup');
  assert.strictEqual(l.filter(s => s.geheim && !s.id).length, 2);
  for (const s of l.filter(q => q.id)) { assert.ok(fs.existsSync(path.join(A, s.id, 'index.html')), s.id); assert.ok(fs.existsSync(path.join(R, s.bild.slice(1))), s.bild); }
});

test('Menü: VS CPU und Arcade teilen sich einen Platz, ohne Zwischenfenster; Daily hat überall die normale Schriftgröße außer im Deutschen', () => {
  const m = lies('public/app-screens.jsx'); assert.match(m, /<div className="menu-nav-row">\s*<button data-menu="cpu"[^\n]*menu-nav-btn--half[^\n]*setScreen\('singleplayer'\)[\s\S]{0,120}VS CPU[\s\S]{0,60}<button data-menu="arcade"[^\n]*menu-nav-btn--half[^\n]*setArcadeOpen\(true\)/); assert.ok(!m.includes('SingleplayerModal')); assert.match(lies('public/app-arcade.jsx'), /<VolumeControl \/>/, 'der Regler schaltet im Hintergrund-Tab stumm');
  assert.match(lies('public/app-main.jsx'), /screen === 'arcade' \? <ArcadeScreen \/>/); assert.match(lies('public/index.html'), /dist\/app-arcade\.js/);
  for (const r of lies('public/style.css').matchAll(/^(.*)\.menu-nav-btn--daily \.menu-nav-label \{/gm)) assert.match(r[1], /html\[lang="de"\]/);
});

test('Server: /arcade ist öffentlich, die Bauwerkzeuge nicht', () => {
  const s = lies('server.js'); assert.match(s, /app\.use\('\/arcade', express\.static/); assert.match(s, /toLowerCase\(\) === 'tools'/);
  assert.ok(s.indexOf("=== 'tools'") < s.indexOf("const GZIP_ROOTS"), 'Riegel vor der gzip-Schicht');
});

test('Sprites: Blattmaße stimmen, Alpha nur 0/255, acht Richtungen vollständig, Kulisse und Effekte in Palettenfarben', () => {
  const D = path.join(M, 'sprites'), pal = new Set(JSON.parse(lies('data/palette.json')).farben.map(f => parseInt(f.hex.slice(1), 16)));
  const FIGUR = /^(cute-|molinda|monami|monia|melissa|mini|magenta|mary|megu|mirjam|moe-bomb|himmel.*-inseln|himmel.titel-start)/;       // Figuren und die fliegenden Inseln (Originale des Spielgestalters) tragen die Originalfarben der Karten
  for (const d of [...fs.readdirSync(D), ...fs.readdirSync(path.join(D, 'himmel')).map(f => 'himmel/' + f)].filter(f => f.endsWith('.png'))) {
    const n = d.slice(0, -4), b = png(path.join(D, d)), j = path.join(D, n + '.json');
    if (fs.existsSync(j)) {
      const m = JSON.parse(fs.readFileSync(j, 'utf8')); assert.strictEqual(m.sheet, d);
      assert.ok(b.w === m.frameWidth * m.frames && b.h === m.frameHeight * m.reihen.length, n + ': ' + b.w + '×' + b.h);
      if (m.richtungen) assert.deepStrictEqual(m.reihen, ['r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7']);
    }
    const fremd = new Set();
    for (let i = 0; i < b.rgba.length; i += 4) { const a = b.rgba[i + 3]; assert.ok(a === 0 || a === 255, n + ': halbdurchsichtig'); if (a && !FIGUR.test(n)) { const c = (b.rgba[i] << 16) | (b.rgba[i + 1] << 8) | b.rgba[i + 2]; if (!pal.has(c)) fremd.add(c.toString(16)); } }
    assert.deepStrictEqual([...fremd].slice(0, 5), [], n + ': Farben außerhalb der Palette');
  }
});

test('Himmel: jede Stufe hat ihren eigenen in der Farbe ihres Bosses, vollständig und mit der richtigen Zahl Inseln', async () => {
  const { STUFEN } = await lade('level.js'), { INSELN, FAN_PLATZ } = await lade('spiel.js'), D = path.join(M, 'sprites', 'himmel');
  assert.deepStrictEqual(STUFEN.map(s => [s.boss, s.farbe]), [['melissa', 'rot'], ['monami', 'gelb'], ['mini', 'weiss'], ['monia', 'blau'], ['magenta', 'lila'], ['megu', 'gruen'], ['mary', 'orange']]);
  for (const T of ['titel', ...STUFEN.map(s => s.farbe)]) {
    const j = JSON.parse(fs.readFileSync(path.join(D, T + '.json'), 'utf8')); assert.strictEqual(j.inseln.length, INSELN, T); assert.strictEqual(j.inselnFern.length, INSELN, T);
    const gr = Object.fromEntries(['erde', 'wolken', 'inseln', 'deko'].map(n => { const b = fs.readFileSync(path.join(D, T + '-' + n + '.png')); return [n, [b.readUInt32BE(16), b.readUInt32BE(20)]]; }));
    assert.deepStrictEqual(gr.erde, [640, 720]);
    for (const [liste, blatt] of [['wolken', 'wolken'], ['wolkenFern', 'wolken'], ['inseln', 'inseln'], ['inselnFern', 'inseln'], ['schwebt', 'deko'], ['stern', 'deko'], ['teilchen', 'deko']]) for (const [x, y, w, h] of j[liste]) assert.ok(x + w <= gr[blatt][0] && y + h <= gr[blatt][1], T + ' ' + liste);
    if (T !== 'titel') assert.deepStrictEqual(j.stand, FAN_PLATZ, T + ': Superfan-Plätze');
    if (T !== 'titel') assert.ok(j.schwebt.length && j.teilchen.length, T + ': eigene Dekoration');
  }
});

test('Klänge, Musik und Bilder, die MOE Wars benutzt, gibt es', async () => {
  const main = lies('arcade/moe-wars/js/main.js');
  const ton = main.slice(main.indexOf('const TON'), main.indexOf('function spieleToene')), eigene = JSON.parse(lies('arcade/moe-wars/klaenge/liste.json'));
  const namen = [...ton.matchAll(/\['([a-z0-9_]+)'/g)].map(m => m[1]); assert.ok(namen.length > 30);
  const reihe = (n) => eigene.filter(e => new RegExp('^' + n + '_\\d+$').test(e)); for (const n of namen) assert.ok(eigene.includes(n) || reihe(n).length > 1, 'kein Klang: ' + n);
  for (const n of ['schuss_katze', 'tod_katze', 'schuss_hund', 'tod_hund', 'schuss_hase', 'tod_hase', 'vogel', 'tod_vogel']) assert.ok(reihe(n).length >= 2 && !eigene.includes(n), 'Tierstimmen wechseln sich ab: ' + n);
  assert.strictEqual(fs.readdirSync(path.join(M, 'klaenge')).filter(f => f.endsWith('.ogg')).length, eigene.length); for (const n of eigene) { assert.ok(fs.existsSync(path.join(M, 'klaenge', n + '.ogg')), 'Klang ' + n); }
  for (const m of [...ton.matchAll(/spiel: '([a-z0-9_]+)'/g), ...main.matchAll(/klang\('([a-z0-9_]+)'/g)]) assert.ok(fs.existsSync(path.join(R, 'public/sounds', m[1] + '.ogg')), 'Klang ' + m[1]);
  const { TYPEN } = await lade('gegner.js'); for (const k of Object.keys(TYPEN)) assert.match(ton, new RegExp('\\b' + k + ': \\[\'tod_'), 'kein Todesklang: ' + k);
  const { BOSSE } = await lade('bosse.js'), { STUFEN } = await lade('level.js'), { FIGUREN } = await lade('story.js');
  for (const m of [...Object.values(BOSSE).map(b => b.musik), ...STUFEN.map(s => s.musik), 'win', 'defeat', 'score_rare']) assert.ok(fs.existsSync(path.join(R, 'public/music/bgm_' + m + '.ogg')), 'Musik ' + m);
  for (const f of Object.values(FIGUREN)) assert.ok(fs.existsSync(path.join(R, f.bild.slice(1))), f.bild);
  const v = lies('arcade/moe-wars/js/vorspann.js'); for (const m of v.matchAll(/musik: '([a-z_]+)'/g)) assert.ok(fs.existsSync(path.join(R, 'public/music/bgm_' + m[1] + '.ogg')), 'Musik ' + m[1]);
  const { BILDER } = await lade('vorspann.js'); for (const b of BILDER) for (const n of [...(b.toene || []).map(q => q[1]), ...(b.immer || []).map(q => q[2])]) assert.ok(n === 'schwarm' || eigene.includes(n) || reihe(n).length > 1, 'Vorspann, Klang ' + n);
  assert.ok(BILDER.every(b => (b.toene || []).length && (b.immer || []).length), 'jedes Bild klingt');
  assert.deepStrictEqual(STUFEN.map(s => s.boss), ['melissa', 'monami', 'mini', 'monia', 'magenta', 'megu', 'mary']);
  assert.deepStrictEqual(STUFEN.map(s => s.name), ['Trial of Dominance', 'Trial of Loyalty', 'Trial of Annoyance', 'Trial of Coolness', 'Trial of Knowledge', 'Intermezzo', 'The Final Trial']);
  for (const s of STUFEN) assert.ok(fs.existsSync(path.join(R, 'data/card-art/native', s.bild + '.png')), s.bild);
  const erlaubt = new Set([...ton.matchAll(/(\w+): [[{]/g)].map(m => m[1]));
  for (const d of ['spiel.js', 'gegner.js', 'bosse.js', 'level.js', 'ablauf.js']) for (const m of lies('arcade/moe-wars/js/' + d).matchAll(/melde\('(\w+)'/g)) assert.ok(m[1] === 'besiegt' || erlaubt.has(m[1]), d + ': Ereignis ohne Klang: ' + m[1]);
});

const leer = { x: 0, y: 0, schuss: null, bombe: false };
test('Spielregeln: 3 Herzen, 5 Schuss je Sekunde, Bomben 3 bis 9, Bombe räumt Gegner und trifft Bosse wie 8 Schüsse', async () => {
  const { Spiel, DT, MAX_BOMBEN } = await lade('spiel.js');
  const s = new Spiel({}); assert.strictEqual(s.spieler.herzen, 3); assert.strictEqual(s.spieler.bomben, 3); assert.strictEqual(MAX_BOMBEN, 9);
  let n = 0; for (let i = 0; i < 240; i++) { s.schritt({ ...leer, schuss: 0 }); n += s.ereignisse.filter(e => e.name === 'schuss').length; s.ereignisse.length = 0; } assert.ok(n >= 19 && n <= 21, 'Schüsse in 4 s: ' + n);
  for (let i = 0; i < 9; i++) s.beute.push({ x: s.spieler.x, y: s.spieler.y, alter: 0 }); s.schritt(leer); assert.strictEqual(s.spieler.bomben, 9);
  const b = s.boss('mini', { x: 320, y: 60 }); b.wecke(); b.lauf = (function* () { for (;;) yield 1; })();
  s.spawn('hund', { x: 100, y: 60 }); s.spawn('phoenix', { x: 560, y: 80 }); s.spieler.schutz = 99;
  s.schritt({ ...leer, bombe: true }); assert.strictEqual(s.spieler.bomben, 8);
  for (let i = 0; i < 1.4 / DT; i++) s.schritt(leer);
  assert.strictEqual(s.gegner.length, 0); assert.strictEqual(b.lpMax - b.lp, 8 * s.werte.schaden);
});
test('Molinda schaut in Schussrichtung, sonst in Flugrichtung, und dreht sich Achtel für Achtel auf dem kürzeren Weg', async () => {
  const { Spiel } = await lade('spiel.js'), s = new Spiel({}), p = s.spieler, lauf = (ein) => { const w = [p.blick]; for (let i = 0; i < 30; i++) { s.schritt({ ...leer, ...ein }); if (w.at(-1) !== p.blick) w.push(p.blick); } return w; };
  assert.deepStrictEqual(lauf({ x: 1 }), [6, 7, 0]);
  assert.deepStrictEqual(lauf({ x: 1, schuss: 6 }), [0, 7, 6]);
  assert.deepStrictEqual(lauf({}), [6]);
  assert.strictEqual(lauf({ x: -1, y: 1 }).at(-1), 3);
});
test('Bosse schauen zu Molinda, im Dialog nach vorn; im Profil liegen die Trefferkreise der Flügel hinter ihnen', async () => {
  const { Spiel } = await lade('spiel.js'), s = new Spiel({}), p = s.spieler, b = s.boss('monami', { x: 320, y: 120 }), warte = (ruhe) => { for (let i = 0; i < 60; i++) { p.schutz = 9; s.schritt(leer, ruhe); } };
  b.wecke(); b.lauf = (function* () { for (;;) yield 1; })(); p.x = 40; p.y = 125; warte(); assert.strictEqual(b.blick, 4);
  assert.ok(b.beruehrt(b.x + 30, b.y - 6, 1)); assert.ok(!b.beruehrt(b.x - 34, b.y - 6, 1));
  p.x = 330; p.y = 320; warte(); assert.strictEqual(b.blick, 2); assert.ok(b.beruehrt(b.x - 34, b.y - 6, 1));
  p.x = 600; p.y = 125; warte(); assert.strictEqual(b.blick, 0); warte(true); assert.strictEqual(b.blick, 2);
});
test('Schaden: jeder Kontakt kostet genau ein Herz, danach kurzer Schutz', async () => {
  const { Spiel } = await lade('spiel.js');
  const s = new Spiel({}), p = s.spieler;
  s.herz(p.x, p.y, 0, 0); s.herz(p.x, p.y, 0, 0); s.schritt(leer); assert.strictEqual(p.herzen, 2); s.schritt(leer); assert.strictEqual(p.herzen, 2);
  for (const tu of [() => s.spawn('vogel', { x: p.x, y: p.y, winkel: 0 }), () => { s.flamme(p.x, p.y); s.flammen[s.flammen.length - 1].alter = .2; }]) { p.schutz = 0; s.gegner = []; s.feind = []; tu(); s.schritt(leer); }
  assert.strictEqual(p.herzen, 0); assert.ok(p.tot);
});
test('Herzen: keine Obergrenze, Heil-Herzen kommen von besiegten Gegnern', async () => {
  const { Spiel, HERZ_CHANCE } = await lade('spiel.js');
  const s = new Spiel({ saat: 3 }), p = s.spieler;
  for (let i = 0; i < 20; i++) s.beute.push({ x: p.x, y: p.y, alter: 0, herz: true }); s.schritt(leer); assert.strictEqual(p.herzen, 23);
  let n = 0; for (let i = 0; i < 4000; i++) { s.besiege(s.spawn('katze', { x: 60, y: 60, dir: 0 })); n += s.beute.length; s.beute = []; s.effekte = []; } assert.ok(Math.abs(n / 4000 - HERZ_CHANCE) < .02, 'Quote ' + n / 4000);
});
test('Zwischenszene: Geschosse fliegen weiter, treffen aber nicht', async () => {
  const { Spiel } = await lade('spiel.js');
  const s = new Spiel({}), p = s.spieler; const h = s.herz(p.x, p.y - 40, 0, 120), h2 = s.herz(p.x, p.y, 0, 0);
  s.raeume(); const y = h.y; for (let i = 0; i < 40; i++) s.schritt(leer, true); assert.ok(h.y > y + 70, 'fliegt weiter'); assert.strictEqual(p.herzen, 3);
  s.schritt(leer); assert.ok(!h2.weg); assert.strictEqual(p.herzen, 3, 'auch danach harmlos'); s.kampfbeginn(); assert.strictEqual(s.feind.length, 0);
});
test('Gegner: Katze schießt nur in Flugrichtung, Hund 3× gerade und 3× schräg, Hase bleibt am Einschlagsort', async () => {
  const { Spiel, DT } = await lade('spiel.js');
  const s = new Spiel({ unverwundbar: true }), p = s.spieler; p.x = 400; p.y = 200;
  s.spawn('katze', { x: 60, y: 60, dir: 0 }); for (let i = 0; i < 60; i++) s.schritt(leer); assert.strictEqual(s.feind.length, 0, 'nicht in einer Linie');
  s.gegner = []; s.spawn('katze', { x: 60, y: 200, dir: 0 }); for (let i = 0; i < 30; i++) s.schritt(leer); assert.ok(s.feind.length >= 1 && s.feind.every(h => h.vx > 0 && Math.abs(h.vy) < 1e-3 && h.farbe === 'rosa'));
  s.gegner = []; s.feind = []; s.spawn('hund', { x: 200, y: 60, dir: 0 });
  const orig = s.herz.bind(s), schuesse = []; s.herz = (...a) => { const h = orig(...a); schuesse.push(h.vx && h.vy ? 'x' : '+'); return h; };
  for (let i = 0; i < 4.2 / DT; i++) s.schritt(leer);
  assert.strictEqual(schuesse.join(''), '+'.repeat(12) + 'x'.repeat(12));
  s.gegner = []; const h = s.spawn('hase', { x: 500, y: -20, zielY: 120 }); for (let i = 0; i < 6 / DT; i++) s.schritt(leer); assert.ok(h.x === 500 && h.y === 120);
  p.x = 40; p.y = 330; s.feind = []; let lila = 0; for (let i = 0; i < 2 / DT; i++) { s.schritt(leer); lila = Math.max(lila, s.feind.length); } assert.ok(lila >= 3, 'Hase schießt auch aus der Ferne');
});
test('Vorspann: wartet auf den Spieler, blättert per Tastendruck, Molindas Abflug läuft erst danach; Fans schauen zum Ziel', async () => {
  const { Vorspann, BILDER, blick } = await lade('vorspann.js'), { FIGUREN } = await lade('story.js'); let fertig = 0; const v = new Vorspann(FIGUREN, { bilder: {} }, () => {}); v.starte(() => { fertig++; });
  const lauf = (sek) => { for (let i = 0; i < sek * 30; i++) v.schritt(1 / 30, false, false); };
  lauf(90); assert.deepStrictEqual([v.nr, v.z], [0, 0], 'von selbst geht nichts weiter');
  v.starte(() => { fertig++; }); lauf(1.2); v.schritt(1 / 30, true, false); assert.strictEqual(v.z, 0, 'erster Druck schreibt nur fertig'); v.schritt(1 / 30, true, false); assert.strictEqual(v.z, 1);
  while (v.nr < BILDER.length - 1 || v.z < BILDER[BILDER.length - 1].texte.length - 1) { lauf(1); v.schritt(1 / 30, true, false); }
  lauf(20); assert.strictEqual(v.geht, null); v.schritt(1 / 30, true, false); lauf(1); assert.ok(v.geht > .9 && v.offen, 'sie fliegt los'); lauf(5); assert.ok(!v.offen && fertig === 1);
  assert.deepStrictEqual([blick(0, 0, 9, 0), blick(0, 0, 0, 9), blick(0, 0, -9, 0), blick(0, 0, 0, -9)], [0, 2, 4, 6]);
});
test('Kein Ladebildschirm: Titel-Hintergrund steht vor dem Spiel da, richtige Größe von Anfang an, Startbild aktuell, alle Module vorgeladen', async () => {
  const h = lies('arcade/moe-wars/index.html'), sp = JSON.parse(lies('arcade/spiele.json')).spiele.find(q => q.id === 'moe-wars'); assert.ok(h.includes('<img id="start" src="sprites/himmel/titel-start.png"')); assert.ok(fs.existsSync(path.join(R, sp.start)));
  assert.ok(h.indexOf('masse();') < h.indexOf('js/main.js"></script>')); assert.match(h, /#feld \{ visibility: hidden/); const formel = /Math\.min\((?:window\.)?innerWidth \* d \/ 640, (?:window\.)?innerHeight \* d \/ 360\), ganz = Math\.floor\(voll\), f = \(ganz >= 1 && ganz \/ voll > \.95 \? ganz : voll\) \/ d/; assert.match(h, formel); assert.match(lies('public/app-arcade.jsx'), formel); assert.match(lies('public/app-arcade.jsx'), /replaceChildren\(ppArcadeStart\[spiel\]\)/, 'das geladene Bild selbst einhängen, sonst bleibt es kurz dunkel');
  const { stand } = require('../arcade/moe-wars/tools/titelstart.cjs'); assert.strictEqual(JSON.parse(lies('arcade/moe-wars/sprites/himmel/titel-start.json')).stand, await stand(), 'neu backen: node arcade/moe-wars/tools/titelstart.cjs');
  for (const [dir, pre] of [['arcade/moe-wars/js', 'js/'], ['arcade/shared', '../shared/']]) for (const f of fs.readdirSync(path.join(R, dir)).filter(f => f.endsWith('.js'))) assert.ok(h.includes('modulepreload" href="' + pre + f + '"'), 'nicht vorgeladen: ' + f);
});
test('Verbesserungen: jede Stufe hat ihren eigenen Pool, die Wahl gilt überall und ersetzt die alte dieser Stufe', async () => {
  const { UPGRADES, POOLS, werteAus, startwerte, sauber } = await lade('upgrades.js'), { STUFEN } = await lade('level.js'), { Spiel } = await lade('spiel.js'), { ablauf } = await lade('ablauf.js');
  assert.strictEqual(POOLS.length, STUFEN.length); assert.ok(POOLS.every(p => p.length === 3)); const alle = POOLS.flat(); assert.strictEqual(new Set(alle).size, alle.length); assert.deepStrictEqual([...alle].sort(), Object.keys(UPGRADES).sort());
  const zeichen = JSON.parse(lies('arcade/moe-wars/sprites/symbole.json')).reihen; for (const [k, u] of Object.entries(UPGRADES)) { assert.ok(zeichen.includes(u.zeichen), k); const w = startwerte(), v = JSON.stringify(w); u.tu(w); assert.notStrictEqual(JSON.stringify(w), v, k + ' wirkt'); }
  assert.deepStrictEqual(sauber({ 0: 'tempo', 1: 'tempo', 9: 'hof' }), { 1: 'tempo' }, 'nur aus dem Pool der eigenen Stufe'); assert.ok(Object.values(UPGRADES).every(u => { const w = startwerte(); u.tu(w); return w.herzen === 3 && w.bomben === 3; }), 'keines schenkt nur Herzen oder Bomben');
  const s = new Spiel({ upg: { 0: 'frequenz', 6: 'hof' } }); assert.strictEqual(s.werte.frequenz, 6.5); assert.strictEqual(s.werte.herzenProSchuss, 2);
  s.nimm(0, 'gross'); assert.strictEqual(s.werte.frequenz, 5, 'die alte ist weg'); assert.strictEqual(s.werte.schaden, 1.5); s.nimm(5, 'taenzer'); assert.strictEqual(s.taenzer.length, 2); s.nimm(5, 'rampe'); assert.strictEqual(s.taenzer.length, 0); s.nimm(1, 'tempo'); assert.deepStrictEqual(s.upg, { 0: 'gross', 1: 'tempo', 5: 'rampe', 6: 'hof' });
  const f = ablauf(new Spiel({}), 3, true); assert.ok(!f.next().value.wahl && !lies('arcade/moe-wars/js/main.js').includes('fehlt'), 'am Anfang einer Stufe gibt es nichts zu wählen, nur nach dem Boss');
});
test('Verbesserungen wirken: Durchschlag, Lenken, fünfter Schuss, Vogel, Rückschuss, Zugabe, Schrägschuss, Abprallen, Teilen, Platzen, Tänzer, Scheinwerfer', async () => {
  const { Spiel, DT } = await lade('spiel.js'), neu = (upg) => new Spiel({ upg, saat: 3 }), lauf = (s, sek, e = leer) => { for (let i = 0; i < sek / DT; i++) s.schritt(e); }, hoch = { x: 0, y: 0, schuss: 6 };
  const katze = (s, x, y) => { const k = s.spawn('katze', { x, y, dir: 2 }); k.vx = k.vy = 0; k.steht = true; return k; };
  let s = neu({ 3: 'rakete' }), p = s.spieler; const hinter = [katze(s, p.x, p.y - 60), katze(s, p.x, p.y - 100)]; s.schritt(hoch); const h = s.schuesse[0]; assert.strictEqual(h.durch, 1); s.schuesse = [h]; for (const k of hinter) { k.x = p.x; } lauf(s, .3); assert.ok(hinter.every(k => k.weg || k.lp < 2), 'trifft beide');
  s = neu({ 4: 'lenk' }); p = s.spieler; katze(s, p.x + 60, p.y - 180); s.schritt(hoch); const vx = s.schuesse[0].vx; lauf(s, .15); assert.ok(s.schuesse[0].vx > vx + 20, 'dreht zum Ziel');
  s = neu({ 4: 'krit' }); let krit = 0, n = 0; s.melde = (e) => { if (e === 'schuss') { n++; krit += s.schuesse[s.schuesse.length - 1].krit ? 1 : 0; } }; lauf(s, 4, hoch); assert.strictEqual(krit, Math.floor(n / 5));
  s = neu({ 1: 'voegel' }); katze(s, 320, 100); let vogel = 0; s.melde = (e) => { vogel += e === 'vogel' ? 1 : 0; }; lauf(s, 2.2); assert.strictEqual(vogel, 1);
  s = neu({ 6: 'eskorte' }); s.schritt(hoch); assert.ok(s.schuesse.some(q => q.vy > 0) && s.schuesse.some(q => q.vy < 0));
  s = neu({ 5: 'zugabe' }); p = s.spieler; p.herzen = 1; s.verletze(); assert.ok(!p.tot && p.herzen === 2); p.herzen = 1; p.schutz = 0; s.verletze(); assert.ok(p.tot, 'nur einmal je Stufe');
  s = neu({ 0: 'blick' }); s.schritt(hoch); assert.strictEqual(s.schuesse.length, 2); assert.ok(Math.abs(s.schuesse[1].vx) > 50); const seite = Math.sign(s.schuesse[1].vx); lauf(s, .22, hoch); assert.strictEqual(Math.sign(s.schuesse[s.schuesse.length - 1].vx), -seite, 'abwechselnd links und rechts');
  s = neu({ 2: 'wolle' }); p = s.spieler; const a1 = katze(s, p.x, p.y - 60), a2 = katze(s, p.x + 90, p.y - 100); s.schritt(hoch); s.schuesse.length = 1; lauf(s, .5); assert.ok(a1.lp < 2 || a1.weg); assert.ok(a2.lp < 2 || a2.weg, 'springt weiter'); s = neu({ 2: 'wolle' }); s.spieler.y = 60; s.schritt(hoch); lauf(s, .3); assert.ok(s.schuesse[0].vy > 0, 'prallt oben ab');
  s = neu({ 4: 'teilung' }); p = s.spieler; katze(s, p.x, p.y - 60).lp = 9; s.schritt(hoch); lauf(s, .12); assert.strictEqual(s.schuesse.filter(q => q.splitter).length, 2); lauf(s, 1); assert.strictEqual(s.schuesse.length, 0, 'Splitter verblühen');
  s = neu({ 6: 'knall' }); p = s.spieler; const nah = katze(s, p.x + 30, p.y - 64), fern = katze(s, p.x + 110, p.y - 64); nah.lp = fern.lp = katze(s, p.x, p.y - 60).lp = 9; s.schritt(hoch); lauf(s, .3); assert.ok(nah.lp < 9 && fern.lp === 9, 'reißt nur die Nahen mit');
  s = neu({ 5: 'taenzer' }); p = s.spieler; s.schritt(leer); for (let k = 0; k < 24; k++) s.strahl(p.x + Math.cos(k / 12 * Math.PI) * 60, p.y + Math.sin(k / 12 * Math.PI) * 60, k / 12 * Math.PI + Math.PI, 40); let geblockt = 0; s.melde = (e) => { geblockt += e === 'taenzer' ? 1 : 0; }; lauf(s, 1); assert.strictEqual(geblockt, 2); assert.ok(s.taenzer.every(q => q.fehlt > 0)); s.feind = []; lauf(s, 3.6); assert.ok(s.taenzer.every(q => q.fehlt === 0), 'wachsen nach');
  s = neu({ 5: 'rampe' }); const zahl = () => { let c = 0; s.melde = (e) => { c += e === 'schuss' ? 1 : 0; }; lauf(s, 2, hoch); return c; }, a = zahl(); s.rampeUhr = 6; assert.ok(zahl() > a * 1.6);
});
test('Treffer kurz vor einer Zwischenszene: Molinda bleibt sichtbar, die Schutzzeit läuft ab', async () => {
  const { Spiel, DT } = await lade('spiel.js'), s = new Spiel({}); s.verletze(); assert.ok(s.spieler.schutz > 1.9); for (let i = 0; i < 1 / DT; i++) s.schritt(leer, true); assert.ok(s.spieler.schutz < 1.1); assert.match(lies('arcade/moe-wars/js/zeichnen.js'), /p\.schutz > 0 && !s\.ruhe/);
});
test('Zuschauer sind abschießbar: Punkte, oft Herz oder Bombe, schaden aber nie; auch die MOE Bomb trifft sie', async () => {
  const { Spiel, DT } = await lade('spiel.js'); let herz = 0, bombe = 0; const N = 300;
  for (let i = 0; i < N; i++) { const s = new Spiel({ saat: i }); s.thema = 'rot'; s.inseln = [{ v: 1, x: 320, y: 150, tempo: 0, leute: [{ nr: 0, lp: 2, blitz: 0, t: 0, wer: 'sky-shaman' }] }]; const l = s.inseln[0].leute[0], [x, y] = s.wo(s.inseln[0], l); assert.deepStrictEqual([x, y], [272, 138]);
    s.spieler.x = x; s.spieler.y = y - 10; if (!i) { for (let k = 0; k < 30; k++) s.schritt(leer); assert.strictEqual(s.spieler.herzen, 3, 'Berühren schadet nicht'); }
    const schuss = () => { s.schuesse = [{ x, y: y - 12, vx: 0, vy: 0, gr: 2, r: 6, schaden: 1, farbe: 'molinda' }]; s._treffer(); }; schuss(); assert.ok(!l.weg && s.punkte === 0); schuss(); assert.ok(l.weg && s.punkte === 300 && s.wo(s.inseln[0], l) === null); herz += s.beute.filter(b => b.herz).length; bombe += s.beute.filter(b => !b.herz).length; }
  assert.ok(herz > N * .13 && herz < N * .28 && bombe > N * .08 && bombe < N * .21, herz + ' Herzen, ' + bombe + ' Bomben');
  const s = new Spiel({}); s.thema = 'rot'; s.inseln = [{ v: 1, x: 320, y: 150, tempo: 0, leute: [{ nr: 0, lp: 2, blitz: 0, t: 0, wer: 'sky-shaman' }] }]; s.schritt({ ...leer, bombe: true }); for (let i = 0; i < 2 / DT; i++) s.schritt(leer); assert.ok(s.inseln[0].leute[0].weg);
});
test('Gespräche: alle wenden sich dem Sprecher zu, der Sprecher dem Gegenüber', async () => {
  const { Spiel, DT } = await lade('spiel.js'), s = new Spiel({}), p = s.spieler, lauf = () => { for (let i = 0; i < 1 / DT; i++) s.schritt(leer, true); }; p.x = 160; p.y = 200; const a = s.boss('mini', { x: 460, y: 200 }), b = s.boss('monia', { x: 160, y: 60 });
  s.rede('molinda'); lauf(); assert.strictEqual(a.blick, 4); assert.strictEqual(b.blick, 2); s.rede('mini'); lauf(); assert.strictEqual(p.blick, 0); assert.strictEqual(a.blick, 4); s.rede('monia'); lauf(); assert.strictEqual(p.blick, 6); assert.strictEqual(a.blick, 5, 'Mini schaut zu Monia'); assert.strictEqual(b.blick, 1, 'Monia antwortet Mini'); s.kampfbeginn(); assert.strictEqual(s.gespraech, null);
});
test('MOE Bomb geht im selben Augenblick hoch, an Molindas Stelle, und nicht zweimal auf einen Druck', async () => {
  const { Spiel, DT } = await lade('spiel.js'), s = new Spiel({}), p = s.spieler, k = s.spawn('katze', { x: 100, y: 100, dir: 2 }); s.strahl(400, 100, 0, 10); const n = []; s.melde = (e) => n.push(e); s.schritt({ ...leer, bombe: true }); assert.ok(k.weg && !s.feind.length && p.bomben === 2); const e = s.effekte.find(q => q.art === 'moe'); assert.ok(Math.abs(e.x - p.x) < 2 && Math.abs(e.y - p.y) < 12); assert.strictEqual(n.filter(q => q === 'moe').length, 1);
  s.schritt({ ...leer, bombe: true }); assert.strictEqual(p.bomben, 2); for (let i = 0; i < .6 / DT; i++) s.schritt(leer); s.schritt({ ...leer, bombe: true }); assert.strictEqual(p.bomben, 1);
});
test('Megu: Elanas Stück, im Takt gezählt; ihr Kampf hat Scheinwerfer und helle Pausen dazwischen', async () => {
  const { Spiel, DT } = await lade('spiel.js'), { STUFEN } = await lade('level.js'), { BOSSE } = await lade('bosse.js'); assert.strictEqual(STUFEN[5].musik, 'elana'); assert.strictEqual(BOSSE.megu.musik, 'elana'); assert.match(lies('arcade/moe-wars/js/ablauf.js'), /elana: 94/);
  const s = new Spiel({ unverwundbar: true, saat: 2 }), b = s.boss('megu', { x: 320, y: 122 }); s.bpm = 94; b.wecke(); let an = 0, aus = 0, wechsel = 0, vor = false, licht = 0; for (let i = 0; i < 60 / DT; i++) { s.schritt(leer); const l = s.spots.length > 0; if (l) { an++; licht = Math.max(licht, s.spots.length); assert.ok(s.spots.every(q => q.y > 150), 'nicht auf Megu'); } else aus++; if (l !== vor) wechsel++; vor = l; } assert.ok(an * DT > 20 && aus * DT > 10, an * DT + ' s dunkel, ' + aus * DT + ' s hell'); assert.ok(wechsel >= 5 && licht >= 2);
});
test('Vor Szenen gibt es keinen Moment mit Steuerung: weder am Stufenanfang noch vor dem Boss; liegende Beute kommt mit', async () => {
  const { Spiel, DT } = await lade('spiel.js'), { ablauf } = await lade('ablauf.js');
  for (let n = 0; n < 7; n++) {
    const s = new Spiel({ unverwundbar: true, helferin: n > 1 }), f = ablauf(s, n), wege = []; let w = f.next(), boss = false, geredet = false;
    for (let k = 0; k < 400 && !(boss && geredet); k++) {
      const v = w.value; if (v.ruhe) for (let r = 0; r < v.ruhe; r += DT) { if (v.je) v.je(r); s.schritt({ ...leer, x: 1 }, true); }
      if (typeof v === 'number') wege.push(['spiel', boss]); if (v.dialog) { wege.push(['dialog', boss]); geredet = boss; }
      if (s.wellen && v.bis) { s.wellen = null; s.gegner = []; s.beute.push({ x: 60, y: 60, alter: 0 }, { x: 600, y: 300, alter: 0, herz: true }); boss = true; const h = s.spieler.herzen, b = s.spieler.bomben; w = f.next(); while (!w.value.dialog) { assert.notStrictEqual(typeof w.value, 'number', 'Stufe ' + (n + 1) + ' vor dem Boss'); if (w.value.ruhe) for (let r = 0; r < w.value.ruhe; r += DT) { if (w.value.je) w.value.je(r); s.schritt({ ...leer, x: 1 }, true); } w = f.next(); } assert.ok(s.spieler.herzen === h + 1 && s.spieler.bomben === b + 1, 'Beute kommt mit'); continue; }
      w = f.next();
    }
    assert.ok(geredet); const vorn = wege.filter(q => !q[1]).map(q => q[0]); assert.ok(!vorn.includes('dialog') || !vorn.includes('spiel'), 'Stufe ' + (n + 1) + ': ' + vorn);
  }
});
test('Bosse zeigen den Rücken, wenn sie nach oben davonfliegen', async () => {
  const { Spiel, DT } = await lade('spiel.js'), { ablauf } = await lade('ablauf.js'), { SZENEN } = await lade('story.js'), fort = {};
  for (let n = 0; n < 6; n++) {
    const s = new Spiel({ unverwundbar: true, helferin: n > 1 }), f = ablauf(s, n); let w = f.next();
    for (let k = 0; k < 500 && !w.value.geschafft && w.value.geschafft !== 0; k++) {
      const v = w.value; if (v.dialog) for (const q of SZENEN[v.dialog]) { s.rede(q.wer, q.an); for (let i = 0; i < 30; i++) s.schritt(leer, true); }
      if (v.ruhe) for (let r = 0; r < v.ruhe; r += DT) { const y = new Map(s.bosse.map(b => [b, b.y])); if (v.je) v.je(r); s.schritt(leer, true); for (const [b, y0] of y) if (!b.ramme && !b.stuerzt && b.y < 70 && b.y < y0 - .5) { fort[b.id] = (fort[b.id] || 0) + 1; assert.strictEqual(b.blick, 6, b.id + ' schaut nach ' + b.blick); } }
      if (v.bis) { if (s.wellen) { s.wellen = null; s.gegner = []; } else for (const b of s.bosse) { b.unverwundbar = false; while (!b.besiegt && b.id !== 'x') { b.lp = 1; b.unverwundbar = false; b.treffer(s, 99); if (!b.besiegt) b.t += 1; } } }
      w = f.next();
    }
  }
  for (const id of ['mini', 'magenta', 'megu']) assert.ok(fort[id] > 10, id + ' fliegt nach oben weg: ' + JSON.stringify(fort));
});
test('Letzte Stufe: Mini und Magenta lassen sich unterwegs treffen, aber nicht besiegen; ihr Schaden zählt im Endkampf', async () => {
  const { Spiel, DT } = await lade('spiel.js'), { stoerflug, BOSSE } = await lade('bosse.js'), s = new Spiel({ unverwundbar: true, saat: 3 }); s.rede(null); s.friede = false; const max = (id) => Math.round(BOSSE[id].lp * .45);
  stoerflug(s, 'mini', 'l'); stoerflug(s, 'mini', 'r'); assert.strictEqual(s.bosse.length, 1); const b = s.bosse[0]; for (let i = 0; i < 1.2 / DT; i++) s.schritt(leer); b.treffer(s, 5); assert.strictEqual(s.restLp.mini, max('mini') - 5); b.treffer(s, 999); assert.ok(!b.besiegt && b.lp > 0 && b.lp < max('mini') * .35 && b.unverwundbar); for (let i = 0; i < 6 / DT && s.bosse.length; i++) s.schritt(leer); assert.strictEqual(s.bosse.length, 0, 'sie fliegt davon');
  stoerflug(s, 'mini', 'r'); assert.ok(s.bosse[0].unverwundbar && s.bosse[0].lp === s.restLp.mini); s.bosse = []; stoerflug(s, 'magenta', 'r'); for (let i = 0; i < 20 / DT && s.bosse.length; i++) s.schritt(leer); assert.ok(!s.bosse.length && s.restLp.magenta == null); assert.match(lies('arcade/moe-wars/js/ablauf.js'), /o\.lp = s\.restLp\[o\.id\]/);
  const { STUFEN } = await lade('level.js'); const n = new Spiel({}), da = []; n.boss = (id) => { da.push(id); return { wecke() {} }; }; for (const w of STUFEN[6].wellen) { n.bosse = []; w.tu(n); } assert.ok(da.filter(x => x === 'mini').length >= 3 && da.filter(x => x === 'magenta').length >= 3);
});
test('Finale: MOE Shield zwischen Phönix und Molinda, Monami wird ein Cute Bird und wieder sie selbst, Mary altert, verliert die Flügel und stürzt', async () => {
  const { Spiel, DT } = await lade('spiel.js'), { finale } = await lade('schluss.js'), { SZENEN } = await lade('story.js'), s = new Spiel({ unverwundbar: true, helferin: true, saat: 4 }), b = s.boss('mary', { x: 200, y: 100 }); s.boss('megu', { gast: true, x: 84, y: 200 }); b.besiegt = true; s.wechsle('orange', true);
  const f = finale(s, b), folge = [], sah = {}; let w = f.next(), sek = 0;
  const merke = () => { const q = s.finale; if (!q) return; assert.ok(q.teile.length <= 1500); if (q.phoenix && q.phoenix.art === 'schlag' && q.phoenix.t < 1.5) { assert.ok(q.phoenix.y < q.schild.y && q.schild.y < s.helferin.y && s.helferin.y < s.spieler.y - 30, 'Reihenfolge am Schild'); sah.schild = true; } if (s.helferin.verwandelt) sah.vogel = true; if (b.gestalt) sah[b.gestalt] = true; if (q.zoom) assert.ok(Number.isInteger(q.zoom.n)); };
  while (!w.done) { const v = w.value; if (v.dialog) { folge.push(v.dialog); assert.ok(SZENEN[v.dialog]); if (v.dialog === 'zwitscher' || v.dialog === 'entgeistert') assert.ok(s.helferin.verwandelt); if (v.dialog === 'gesetz') assert.ok(!s.helferin.verwandelt && !s.bosse.length); if (v.dialog === 'entgeistert') assert.deepStrictEqual(s.bosse.map(q => q.id).sort(), ['magenta', 'mary', 'megu', 'mini']); if (v.dialog === 'nie_mehr') assert.strictEqual(s.bosse.length, 1); for (let i = 0; i < 20; i++) { s.schritt(leer, true); merke(); } } if (v.ruhe) for (let r = 0; r < v.ruhe; r += DT) { if (v.je) v.je(r); s.schritt(leer, true); merke(); sek += DT; } assert.ok(typeof v !== 'number' && !v.bis, 'nie mit Steuerung'); w = f.next(); }
  assert.deepStrictEqual(folge, ['nach_mary', 'schild', 'keucht', 'zwitscher', 'mein_fan', 'warnung', 'entgeistert', 'grossmama', 'nie_mehr', 'oh_oh', 'gesetz', 'daheim']); for (const k of ['schild', 'vogel', 'keucht', 'altert', 'alt', 'kahl', 'stuerzt']) assert.ok(sah[k], k); assert.ok(s.thema === 'titel' && s.gegner.length === 16 && sek < 100, sek + ' s');
});
test('Vor Marys Kampf: Die drei sind schon da und kommen mit der Landschaft ins Bild; wen Mary anspricht, den schaut sie auch weiter an; Layns Stück', async () => {
  const { Spiel, DT } = await lade('spiel.js'), { hofstaat } = await lade('schluss.js'), { SZENEN } = await lade('story.js'), s = new Spiel({ helferin: true, unverwundbar: true }), f = hofstaat(s, 102); let w = f.next(), scroll = false, gruss = false; assert.strictEqual(w.value.musik, 'layn'); w = f.next();
  while (!w.done) {
    const v = w.value; if (v.ruhe) for (let r = 0; r < v.ruhe; r += DT) { const vor = s.bosse.map(b => [b, b.x, b.y]); if (v.je) v.je(r); s.schritt(leer, true); if (!scroll && s.bosse.length === 3 && s.fahrt > 2) for (const [b, x, y] of vor) assert.ok(b.x === x && b.y > y, b.id + ' kommt von oben, nicht von der Seite'); }
    if (v.dialog) { scroll = true; assert.strictEqual(s.bosse.length >= 3 || v.dialog === 'abdanken', true); const m = s.bosse.find(b => b.id === 'mary'); for (const q of SZENEN[v.dialog]) { s.rede(q.wer, q.an); for (let i = 0; i < .8 / DT; i++) s.schritt(leer, true); if (v.dialog === 'troestet') assert.strictEqual(m.blick, 6, 'Rücken zu Molinda'); if (v.dialog === 'vor_mary' && q.wer === 'mary') { assert.strictEqual(m.blick, 2, q.text); gruss = true; } } }
    w = f.next();
  }
  assert.ok(scroll && gruss && s.fahrt === 1);
});
test('Finale: triumphale Musik, wenn Mary fällt; Abflüge rauschen; auf dem Heimweg schauen beide nach vorn; der Phönix ist das Idle der Karte', async () => {
  assert.match(lies('arcade/moe-wars/js/ablauf.js'), /st\.boss === 'mary' \? musik\(s, 'theme_loyals'\)/); assert.match(lies('arcade/moe-wars/tools/finale.py'), /F\.sheet\('creature', 'cute-phoenix'\)/); assert.ok(!fs.existsSync(path.join(M, 'tools/quellen/pixellab/phoenix_flug.png')));
  const { Spiel, DT } = await lade('spiel.js'), { finale } = await lade('schluss.js'), s = new Spiel({ helferin: true, unverwundbar: true, saat: 5 }), b = s.boss('mary', { x: 320, y: 100 }), n = []; b.besiegt = true; s.wechsle('orange', true); s.melde = (e) => n.push(e); const f = finale(s, b); let w = f.next(), heim = 0, karte = false; const orte = []; let seite = 0, fluch = false;
  while (!w.done) { const v = w.value; if (v.ruhe) for (let r = 0; r < v.ruhe; r += DT) { if (v.je) v.je(r); s.schritt(leer, true); if (s.bosse.every(q => q.id !== 'mary') && s.fahrt > 1.5 && r > .6) { heim++; if (!orte.includes(s.thema)) orte.push(s.thema); if (s.bosse[0] && s.bosse[0].id === 'megu') seite += s.bosse[0].blick % 4 ? 0 : 1; if (s.thema === 'blau' && s.finale.ort && s.finale.ort.t > .3) assert.ok(s.bosse[0].id === 'monia' && s.bosse[0].stuerzt && s.bosse[0].mal < .7 && s.bosse[0].deckung < 1, 'Monia ist schon tief gefallen'); if (s.thema === 'rot') { assert.strictEqual(s.bosse.length, 0, 'Melissa selbst sieht man nicht'); if (s.finale.blase) { fluch = true; assert.ok(s.finale.blase.steigt && /MOLINDA/.test(s.finale.blase.text)); } } assert.ok(s.spieler.blick === 6 && s.helferin.blick === 6, 'Flugrichtung'); } if (s.finale && s.finale.ende && s.finale.ende.t > 2) { karte = true; assert.ok(s.spieler.blick === 2 && s.helferin.blick === 2); } } if (v.dialog) { const { SZENEN } = await lade('story.js'); for (const q of SZENEN[v.dialog]) { s.rede(q.wer, q.an); s.schritt(leer, true); } } w = f.next(); }
  assert.ok(fluch); assert.ok(seite < 9, 'Megu nur beim Umdrehen kurz von der Seite: ' + seite); assert.deepStrictEqual(orte, ['gruen', 'lila', 'blau', 'weiss', 'gelb', 'rot', 'titel']); assert.ok(heim > 1500 && karte && s.finale.ende.aus); assert.ok(n.filter(e => e === 'abflug').length >= 2);
});
test('Trefferstelle ist nur das kleine Herz; Beinahe-Treffer beschleunigen mit „Too Cool to Care“; Monami ist von Anfang an da', async () => {
  const { Spiel, DT, HERZ_R } = await lade('spiel.js'), { startwerte } = await lade('upgrades.js'); assert.strictEqual(startwerte().trefferR, HERZ_R[0]);
  const probe = (dx) => { const s = new Spiel({}), p = s.spieler; s.herz(p.x + dx, p.y - 40, 0, 120, { gr: 0 }); for (let i = 0; i < .8 / DT; i++) s.schritt(leer); return p.herzen; }; assert.strictEqual(probe(3), 2, 'aufs Herz'); assert.strictEqual(probe(8), 3, 'an der Hüfte vorbei'); assert.strictEqual(probe(20), 3, 'durch den Flügel');
  const s = new Spiel({ upg: { 3: 'klein' } }), p = s.spieler; s.herz(p.x + 12, p.y - 40, 0, 160, { gr: 0 }); let streif = 0; const melde = s.melde.bind(s); s.melde = (n, d) => { streif += n === 'streif' ? 1 : 0; melde(n, d); }; for (let i = 0; i < .6 / DT; i++) s.schritt(leer); assert.strictEqual(streif, 1); assert.ok(s.streifUhr > 0 && p.herzen === 3);
  const m = new Spiel({ helferin: true }); assert.ok(Math.abs(m.helferin.x - m.spieler.x) < 80 && Math.abs(m.helferin.y - m.spieler.y) < 30);
});
test('Monia fällt wie Melissa in die Ferne: kleiner, durchsichtiger, ohne Trudeln, Motor aus', async () => {
  const { Spiel, DT } = await lade('spiel.js'), { ablauf } = await lade('ablauf.js'), s = new Spiel({ helferin: true, unverwundbar: true }), f = ablauf(s, 3, false, true); let w = f.next(), sturz = [], t = 0; const spiele = (v) => { if (v.ruhe) for (let r = 0; r < v.ruhe; r += DT) { if (v.je) v.je(r); s.schritt(leer, true); const b = s.bosse.find(q => q.stuerzt); if (b) sturz.push([b.mal, b.deckung, b.blick, b.aus]); } };
  while (!w.done && t++ < 400 && w.value.dialog !== 'sturz_monia') { if (s.wellen) { s.wellen.nr = s.wellen.liste.length; s.gegner = []; s.laeufer = []; } const b = s.bosse.find(q => q.wach && !q.stoer); if (b && !b.besiegt) b.treffer(s, 999); if (w.value.bis && !w.value.bis()) { s.schritt(leer); continue; } spiele(w.value); w = f.next(); }
  assert.strictEqual(w.value.dialog, 'sturz_monia'); assert.ok(sturz.length > 200); assert.ok(sturz[0][0] > .95 && sturz.at(-1)[0] < .2 && sturz.at(-1)[1] < .3); for (let i = 1; i < sturz.length; i++) assert.ok(sturz[i][0] <= sturz[i - 1][0] + 1e-9); assert.ok(sturz.every(q => q[2] === 2 && q[3]));
});
test('Monia gibt mit einem Rest auf, statt besiegt zu werden', async () => {
  const { Spiel } = await lade('spiel.js'), s = new Spiel({}), b = s.boss('monia', { x: 320, y: 100 }); b.wecke(); b.treffer(s, b.lpMax * .89); assert.ok(!b.besiegt); b.treffer(s, 3); assert.ok(b.besiegt && b.lp > 0);
});
test('Schnell da: Der Titel lädt nur, was er zeigt; im Hauptspiel läuft das Spiel unsichtbar vor; Escape führt überall zurück', () => {
  const z = lies('arcade/moe-wars/js/zeichnen.js'), m = lies('arcade/moe-wars/js/main.js'), a = lies('public/app-arcade.jsx'); assert.match(z, /new Set\(\['molinda', 'herzen', \.\.\.leute\]\)/); assert.match(m, /Promise\.all\(\[ladeAlles\(\), Z\.ladeHimmel\(STUFEN\[i\]\.farbe\)\]\)/, 'eine Stufe wartet auf alles'); assert.match(m, /then\(freigabe\)/);
  assert.match(a, /dataset\.wartet = '1'/); assert.match(a, /delete el\.dataset\.wartet/); assert.match(m, /if \(zustand === 'titel'\) verlassen\(\); else zumTitel\(\)/);
});
test('Gegnerische Geschosse sind rot umrandet, eigene nicht; Katzen mit Dreierfächer schießen langsam', async () => {
  const z = lies('arcade/moe-wars/js/zeichnen.js'), feind = z.slice(z.indexOf('for (const h of s.feind)')), eigen = z.slice(z.indexOf('for (const h of s.schuesse)'), z.indexOf('for (const h of s.feind)')); assert.match(feind.slice(0, 900), /zeichneRand\(g, art, gr, h\.x, h\.y, FEIND/); assert.ok(!eigen.includes('FEIND')); assert.match(z, /x\.typ === 'vogel' && !x\.harmlos\) q\.zeichneRand/);
  const { Spiel, DT } = await lade('spiel.js'), tempo = (h) => { const s = new Spiel({ saat: 3 }); s.haerte = h; s.spieler.x = 320; s.spieler.y = 300; s.spawn('katze', { x: 320, y: 60, dir: 2 }); for (let i = 0; i < 1 / DT && !s.feind.length; i++) s.schritt(leer); return [s.feind.length, Math.hypot(s.feind[0].vx, s.feind[0].vy)]; }; const [n3, v3] = tempo(3), [, v1] = tempo(1); assert.strictEqual(n3, 3); assert.ok(v3 < v1 * .7, v3 + ' gegen ' + v1);
});
test('Sprecher dreht sich zu dem, den er meint, auch wenn vorher jemand anders geredet hat', async () => {
  const { Spiel, DT } = await lade('spiel.js'), { SZENEN, FIGUREN } = await lade('story.js'), s = new Spiel({ helferin: true }), p = s.spieler; p.x = 320; p.y = 200; s.boss('mini', { x: 560, y: 200 }); s.helferin.seite = -1; s.helferin.x = 258; s.helferin.y = 216;
  const z = SZENEN.sperre.find(q => q.text.includes('PICNIC')); assert.strictEqual(z.an, 'mini'); s.rede('mini'); s.rede('monami', 'molinda'); for (let i = 0; i < 1 / DT; i++) s.schritt(leer, true); assert.strictEqual(p.blick, 4, 'hört Monami zu'); s.rede(z.wer, z.an); for (let i = 0; i < 1 / DT; i++) s.schritt(leer, true); assert.strictEqual(p.blick, 0, 'antwortet Mini');
  for (const q of Object.values(SZENEN).flat()) if (q.an) assert.ok(FIGUREN[q.an] && q.an !== q.wer);
});
test('Stufe neu versucht: keine Eröffnungsszene; keine MOE Bomb am Stufenanfang oder in Szenen', async () => {
  const { Spiel, DT } = await lade('spiel.js'), { ablauf } = await lade('ablauf.js');
  for (const [n, szene] of [[1, 'heimkehr'], [2, 'ueberfall'], [4, 'gestammel'], [5, 'vor_megu']]) for (const nochmal of [false, true]) { const s = new Spiel({ unverwundbar: true, helferin: n > 1 }), f = ablauf(s, n, false, nochmal), da = []; let w = f.next(); while (!s.wellen) { const v = w.value; if (v.dialog) da.push(v.dialog); if (typeof v === 'number') { for (let r = 0; r < v; r += DT) s.schritt({ ...leer, bombe: true }); assert.ok(!s.bomben.length && s.spieler.bomben === 3, 'Stufe ' + (n + 1) + ': am Anfang keine Bombe'); } else if (v.ruhe) for (let r = 0; r < v.ruhe; r += DT) { if (v.je) v.je(r); s.schritt(leer, true); } w = f.next(); } assert.strictEqual(da.includes(szene), !nochmal, szene); assert.strictEqual(da.length === 0, nochmal); s.schritt({ ...leer, bombe: true }); assert.ok(s.spieler.bomben === 2 && s.hitze > 0, 'in der Etappe wieder'); }
  const bisBoss = (n, gesehen) => { const s = new Spiel({ unverwundbar: true, helferin: n > 1 }), f = ablauf(s, n, false, true, gesehen), da = []; let w = f.next(); for (let k = 0; k < 400; k++) { const v = w.value; if (v.dialog) da.push(v.dialog); if (s.wellen) { s.wellen.nr = s.wellen.liste.length; s.gegner = []; } if (v.bis && !v.bis()) break; if (v.ruhe) for (let r = 0; r < v.ruhe; r += DT) { if (v.je) v.je(r); s.schritt(leer, true); } w = f.next(); } return [da, s]; };
  assert.deepStrictEqual(bisBoss(2, new Set())[0], ['vor_mini', 'sperre'], 'noch nie beim Boss gewesen: das Gespräch kommt'); const [da, s] = bisBoss(2, new Set(['vor_mini', 'sperre'])); assert.deepStrictEqual(da, []); assert.ok(s.sperre && s.bosse[0].wach, 'gesperrt wird trotzdem'); assert.deepStrictEqual(bisBoss(5, new Set(['finale_megu']))[0], []); assert.deepStrictEqual(bisBoss(1, new Set(['vor_mini']))[0], ['vor_monami']);
  const m = lies('arcade/moe-wars/js/main.js'); assert.match(m, /ablauf\(spiel, ab, !!vorwahl, !!st, new Set\(gesehen\)\)/); assert.match(m, /if \(!st\) gesehen = new Set\(\)/); assert.match(m, /gesehen\.add\(w\.dialog\)/);
});
test('Monamis Kampf: Vögel stoßen von der ersten Runde an von beiden Seiten herein', async () => {
  const { Spiel, DT, B } = await lade('spiel.js'), s = new Spiel({ unverwundbar: true, saat: 2 }), b = s.boss('monami', { x: 320, y: 100 }); b.wecke(); const seiten = { l: 0, r: 0 }, spawn = s.spawn.bind(s); s.spawn = (t, o) => { if (o.x < 0) seiten.l++; if (o.x > B) seiten.r++; return spawn(t, o); };
  for (let i = 0; i < 6 / DT; i++) s.schritt(leer); assert.ok(seiten.l >= 2 && seiten.r >= 2, JSON.stringify(seiten)); assert.strictEqual(b.lp, b.lpMax);
});
test('Stufe 3: Mini kesselt ein, kassiert eine MOE Bomb und flieht; in ihrem Kampf sind die Bomben gesperrt, danach wieder frei', async () => {
  const { Spiel, DT } = await lade('spiel.js'), { ablauf } = await lade('ablauf.js'), { FIGUREN } = await lade('story.js'), s = new Spiel({ helferin: true }), f = ablauf(s, 2), folge = []; let w = f.next(), t = 0; assert.ok(FIGUREN.mini.tempo > 60, 'redet schnell');
  const spiele = (v) => { if (v.dialog) { folge.push(v.dialog); if (v.dialog === 'ueberfall') { assert.strictEqual(s.gegner.length, 16); assert.ok(s.gegner.every(g => Math.abs(g.x - 320) < 185 && Math.abs(g.y - 172) < 100)); } if (v.dialog === 'kreischen') assert.strictEqual(s.gegner.filter(g => !g.weg).length, 0); for (let i = 0; i < 30; i++) s.schritt(leer, true); } else if (v.ruhe) for (let r = 0; r < v.ruhe; r += DT) { if (v.je) v.je(r); s.schritt(leer, true); } else if (typeof v === 'number') for (let r = 0; r < v; r += DT) s.schritt(leer); };
  while (!s.wellen) { spiele(w.value); w = f.next(); } assert.deepStrictEqual(folge, ['ueberfall', 'kreischen', 'hinterher']); assert.ok(s.spieler.bomben === 3 && s.spieler.herzen === 3 && !s.bosse.length && !s.gegner.length, 'kostet nichts');
  s.wellen.nr = s.wellen.liste.length; s.unverwundbar = true; while (!w.value.bis || w.value.bis()) { if (!w.value.bis) spiele(w.value); w = f.next(); } assert.deepStrictEqual(folge.slice(3), ['vor_mini', 'sperre']); assert.ok(s.sperre); const b = s.bosse.find(q => q.id === 'mini'); let katzen = 0, melde = 0; const alt = s.spawn.bind(s); s.spawn = (...q) => { katzen++; return alt(...q); }; s.melde = (n) => { melde += n === 'gesperrt' ? 1 : 0; };
  s.schritt({ ...leer, bombe: true }); assert.ok(s.spieler.bomben === 3 && !s.bomben.length && melde === 1, 'gesperrt'); for (let i = 0; i < 20 / DT; i++) { s.schritt(leer); assert.ok(s.gegner.length < 60); } assert.ok(katzen > 35 && katzen < 65, 'viele, aber ohne Bomben schaffbar: ' + katzen);
  b.treffer(s, 999); while (!folge.includes('monia_kommt')) { w = f.next(); if (!w.value.bis) spiele(w.value); if (folge.includes('mini_fort')) assert.ok(!s.sperre && !s.bosse.some(q => q.id === 'mini')); } assert.deepStrictEqual(folge.slice(5), ['nach_mini', 'mini_fort', 'monia_kommt']);
});
test('Zuschauer auf den Inseln: alle fünf kommen vor, stehen fest auf der Insel, sind keine Gegner', async () => {
  const { Spiel, DT, LEUTE, LEUTE_PLATZ, FAN_PLATZ, FORMEN } = await lade('spiel.js'), da = new Set(), s = new Spiel({ unverwundbar: true, saat: 8 }); for (let i = 0; i < 240 / DT; i++) { s.schritt(leer); for (const q of s.inseln) for (const l of q.leute) da.add(l.wer); }
  assert.deepStrictEqual([...da].sort(), [...LEUTE].sort()); assert.strictEqual(s.gegner.length, 0); for (const n of LEUTE) assert.ok(fs.existsSync(path.join(R, 'data/creature-animations', n + '.png')));
  for (const T of ['titel', 'rot', 'gelb', 'weiss', 'blau', 'lila', 'gruen', 'orange']) { const j = JSON.parse(lies('arcade/moe-wars/sprites/himmel/' + T + '.json')); assert.deepStrictEqual(j.formen, FORMEN[T] || FORMEN.stufe); assert.deepStrictEqual(j.leute, j.formen.map(f => LEUTE_PLATZ[f]), T + ': kulisse.py und spiel.js nennen dieselben Plätze');
    j.formen.forEach((f, v) => { assert.ok(LEUTE_PLATZ[f], T + ': ' + f); if (T !== 'titel') for (const [x, y] of LEUTE_PLATZ[f]) assert.ok(Math.hypot(x - FAN_PLATZ[v][0], y - FAN_PLATZ[v][1] - 19) > 24, f + ': nicht im Superfan'); }); }
});
test('Etappen: Härte steigt fest je Stufe, mehr Gegner und Schüsse; im Bosskampf und gegen Upgrades wächst nichts mit', async () => {
  const { STUFEN } = await lade('level.js'), { Spiel, DT } = await lade('spiel.js'), { ablauf } = await lade('ablauf.js'); assert.strictEqual(STUFEN[0].haerte, 1); assert.ok(STUFEN.slice(1).every(s => s.haerte > 1) && STUFEN[6].haerte === 6);
  const gegner = STUFEN.map(st => { const s = new Spiel({}); let n = 0; s.spawn = () => { n++; return { }; }; for (const w of st.wellen) w.tu(s); return n + s.warnungen.length; }); assert.ok(gegner[0] > 55 && gegner.slice(1).every(n => n > gegner[0] * 1.3) && Math.max(...gegner) === gegner[6], gegner.join());
  const schuesse = (h) => { const s = new Spiel({ saat: 3 }); s.haerte = h; s.spieler.y = 330; for (const [t, x] of [['katze', 200], ['hund', 320], ['hase', 440]]) { const g = s.spawn(t, { x, y: 60, dir: 2, zielY: 80 }); g.lp = 99; } let n = 0; const alt = s.herz.bind(s); s.herz = (...a) => { n++; return alt(...a); }; for (let i = 0; i < 4 / DT; i++) { s.schritt(leer); s.spieler.schutz = 9; } return n; }, z = [0, 2, 4, 6].map(schuesse); assert.ok(z[0] < z[1] && z[1] < z[2] && z[2] < z[3], z.join());
  for (const upg of [{}, { 0: 'blick', 2: 'doppelt', 6: 'hof' }]) { const s = new Spiel({ upg, unverwundbar: true }), f = ablauf(s, 0); let w = f.next().value; while (!s.wellen) { if (w.ruhe || typeof w === 'number') s.schritt(leer); w = f.next().value; } assert.strictEqual(s.haerte, 1); s.wellen.nr = s.wellen.liste.length; f.next(); assert.strictEqual(s.haerte, 0); for (let k = 0; k < 9 && !s.bosse.length; k++) f.next(); assert.strictEqual(s.bosse.find(b => b.id === 'melissa').lpMax, 50); }
});
test('Stufe 2: Empfang durch die eigenen Fans, erst alles außer Cute Birds, am Ende fast nur noch Vögel, Zwischenrufe vorhanden', async () => {
  const { STUFEN } = await lade('level.js'), { Spiel, DT } = await lade('spiel.js'), { ablauf } = await lade('ablauf.js'), { SPRUECHE, SZENEN, FIGUREN } = await lade('story.js'); const s = new Spiel({}), zeit = []; let jetzt = 0;
  s.spawn = () => { zeit.push([jetzt, 'anders']); return {}; }; for (const w of STUFEN[1].wellen) { jetzt = w.t; const n = s.warnungen.length, v = s.spruch; w.tu(s); if (s.warnungen.length > n) zeit.push([jetzt, 'vogel']); if (s.spruch !== v) assert.ok(SPRUECHE[s.spruch.id], s.spruch.id); }
  const teil = (a, b, art) => zeit.filter(([t, x]) => t >= a && t < b && x === art).length; assert.strictEqual(teil(0, 46, 'vogel'), 0); assert.ok(teil(0, 46, 'anders') > 60); assert.ok(teil(47, 99, 'vogel') > 8 * teil(47, 99, 'anders'), 'am Ende Vögel');
  const e = new Spiel({}), f = ablauf(e, 1), folge = []; let w = f.next(); while (!e.wellen) { const v = w.value; if (v.dialog) { folge.push(v.dialog); assert.strictEqual(e.gegner.length, v.dialog === 'putsch' ? 0 : 5); } else if (v.ruhe) for (let r = 0; r < v.ruhe; r += DT) { if (v.je) v.je(r); e.schritt(leer, true); } w = f.next(); } assert.deepStrictEqual(folge, ['heimkehr', 'verrat', 'putsch']); assert.strictEqual(e.gegner.length + e.schuesse.length, 0, 'die Katzen sind schon in der Szene erledigt'); assert.strictEqual(e.spieler.herzen, 3, 'die Szene kostet nichts');
  for (const z of [...Object.values(SZENEN).flat(), ...Object.values(SPRUECHE)]) assert.ok(FIGUREN[z.wer]);
});
test('Texte passen in ihre Fenster: Vorspann höchstens 3 Zeilen, Dialoge höchstens 4', async () => {
  const GL = JSON.parse(lies('public/cardgen/glyphs.json')).glyphs, breit = (t) => [...t].reduce((w, c) => w + (c === '♥' ? 8 : (GL[c] || { a: 800 }).a / 200), 0);
  const zeilen = (t, max) => { let n = 1, l = ''; for (const w of t.split(' ')) { const p = l ? l + ' ' + w : w; if (l && breit(p) > max) { n++; l = w; } else l = p; } return n; };
  const { BILDER } = await lade('vorspann.js'), { SZENEN } = await lade('story.js');
  for (const b of BILDER) for (const x of b.texte) assert.ok(zeilen(typeof x === 'string' ? x : x[1], typeof x === 'string' ? 296 : 256) <= 3, 'zu lang: ' + x);
  for (const u of Object.values((await lade('upgrades.js')).UPGRADES)) assert.ok(zeilen(u.text, 138) <= 3 && breit(u.name) <= 150, 'Verbesserung zu lang: ' + u.name);
  for (const q of Object.values((await lade('story.js')).SPRUECHE)) assert.ok(zeilen(q.text, 260) <= 3, q.text);
  for (const [k, s] of Object.entries(SZENEN)) for (const z of s) { assert.ok(zeilen(z.text, 444) <= 4, k + ': ' + z.text); assert.ok([...z.text].every(c => c === '♥' || c === ' ' || GL[c]), 'Zeichen fehlt: ' + z.text); }
});
test('In Zwischenszenen ruht nur der Kampf: Flügel schlagen weiter, die brennende Melissa qualmt weiter', async () => {
  const { Spiel, DT } = await lade('spiel.js'), s = new Spiel({ saat: 4 }), b = s.boss('melissa', { x: 320, y: 100 }), k = s.spawn('katze', { x: 100, y: 100, dir: 2 }); b.qualmt = { rauch: 0, peng: .2 };
  const t0 = [s.zeit, b.t, k.t]; for (let i = 0; i < 5 / DT; i++) { s.schritt(leer, true); if (i > 10) assert.ok(s.effekte.some(e => e.art === 'rauch' && e.alter < .15), 'frischer Rauch'); }
  [s.zeit, b.t, k.t].forEach((t, i) => assert.ok(Math.abs(t - t0[i] - 5) < .05, 'Uhr ' + i + ' läuft in Echtzeit')); assert.strictEqual(b.lp, b.lpMax);
  assert.match(lies('arcade/moe-wars/js/main.js'), /zustand === 'dialog' \|\| zustand === 'wahl' \|\| zustand === 'ende'\) \{[^\n]*spiel\.schritt/);
});
test('Superfan: steht auf seiner Insel, wirft Herzen, bringt viele Punkte und platzt in Herzen, die auch Gegner und Bosse treffen', async () => {
  const { Spiel, DT, FAN_PLATZ } = await lade('spiel.js'), { TYPEN } = await lade('gegner.js'), s = new Spiel({ unverwundbar: true, saat: 2 });
  s.fanWartet = 1; for (let i = 0; i < 25 / DT && !s.feind.length; i++) s.schritt(leer);
  const f = s.gegner.find(g => g.typ === 'fan'); assert.ok(f && s.feind.length, 'er ist da und wirft'); assert.deepStrictEqual([f.x - f.insel.x, f.y - f.insel.y], FAN_PLATZ[f.insel.v]);
  const andere = Object.entries(TYPEN).filter(([k]) => k !== 'fan').map(([, T]) => T.punkte); assert.ok(TYPEN.fan.punkte >= 2 * Math.max(...andere));
  s.feind = []; s.gegner = [f]; s.spieler.x = 20; s.spieler.y = 340; f.x = 320; f.y = 150; f.insel = null;
  const k = s.spawn('katze', { x: 370, y: 150, dir: 2 }), b = s.boss('melissa', { x: 320, y: 60 }); k.vx = k.vy = 0; b.harmlos = b.unverwundbar = false;
  s.besiege(f); assert.ok(s.feind.length >= 20 && s.feind.every(h => h.neutral)); for (let i = 0; i < 1 / DT; i++) s.schritt(leer);
  assert.ok(k.weg, 'die Katze erwischt es auch'); assert.ok(b.lp < b.lpMax, 'den Boss auch');
  const t = new Spiel({}), p = t.spieler; t.besiege(t.spawn('fan', { x: p.x, y: p.y - 60 })); for (let i = 0; i < 1 / DT; i++) t.schritt(leer); assert.strictEqual(p.herzen, 2, 'und Molinda');
});
test('Monia wird mit jedem Treffer schneller, nie langsamer, und zieht Flammen nach', async () => {
  const { Spiel, DT } = await lade('spiel.js'); let alt = 0;
  for (const anteil of [1, .7, .4, .1]) {
    const s = new Spiel({ unverwundbar: true }), m = s.boss('monia', { x: 60, y: 60 }); m.wecke(); m.lp = m.lpMax * anteil;
    let tempo = 0; for (let i = 0; i < 2 / DT; i++) { const x = m.x, y = m.y; s.schritt(leer); const v = Math.hypot(m.x - x, m.y - y) / DT; if (m.x > 40 && m.x < 600 && m.y > 45 && m.y < 320) tempo = Math.max(tempo, v); }
    assert.ok(tempo > alt + 40, 'Tempo ' + tempo + ' nach ' + alt); alt = tempo; assert.ok(s.flammen.length > 5);
  }
});
test('Scheinwerfer: im Licht passiert nichts, im Dunkeln kostet es nach kurzer Frist Herzen; eines von mehreren Lichtern genügt', async () => {
  const { Spiel, DT, LICHT_AN, LICHT_FRIST } = await lade('spiel.js'), lauf = (s, sek) => { for (let t = 0; t < sek; t += DT) s.schritt(leer); };
  const s = new Spiel({}), p = s.spieler; s.scheinwerfer([{ x: 100, y: 100 }, { x: p.x, y: p.y }], 60); lauf(s, 5); assert.strictEqual(p.herzen, 3); assert.strictEqual(s.dunkel, 1);
  s.spots.pop(); lauf(s, LICHT_FRIST - .1); assert.strictEqual(p.herzen, 3, 'kurze Frist'); lauf(s, .3); assert.strictEqual(p.herzen, 2); lauf(s, 3); assert.strictEqual(p.herzen, 1, 'immer wieder');
  const n = new Spiel({}); n.scheinwerfer([{ x: 60, y: 90 }], 60); lauf(n, LICHT_AN); assert.strictEqual(n.spieler.herzen, 3, 'Zeit, das Licht zu erreichen'); n.raeume(); lauf(n, 3); assert.strictEqual(n.spieler.herzen, 3); assert.strictEqual(n.dunkel, 0);
});
test('Megu steht still und schießt nur auf den Schlag der Musik, auch wenn die Musik ihre Schleife neu beginnt', async () => {
  const { Spiel, DT } = await lade('spiel.js'), s = new Spiel({ unverwundbar: true }), m = s.boss('megu', { x: 320, y: 122 }); m.wecke(); s.bpm = 84; s.musikZeit = 110;
  const orig = s.herz.bind(s), phasen = []; s.herz = (...a) => { phasen.push(s.beat * 2 % 1); return orig(...a); };
  for (let i = 0; i < 20 / DT; i++) { s.schritt(leer); s.musikZeit += DT; if (s.musikZeit > 80 * 4 * 60 / 168) s.musikZeit -= 80 * 4 * 60 / 168; assert.deepStrictEqual([m.x, m.y], [320, 122]); }
  assert.ok(phasen.length > 200); const direkt = phasen.filter(p => p < .06).length; assert.ok(direkt / phasen.length > .9, 'auf dem Schlag: ' + direkt + ' von ' + phasen.length);
});
test('Bosse: Mini endet mit Monias Rammflug (kein Kampf), Mary holt Mini, Magenta und Megu (weniger LP), Monami hilft; der ganze Ablauf endet mit dem Sieg', async () => {
  const { Spiel, DT, B, H } = await lade('spiel.js'), { ablauf } = await lade('ablauf.js'), { SZENEN } = await lade('story.js'), { BOSSE } = await lade('bosse.js');
  const s = new Spiel({ saat: 5, unverwundbar: true }), f = ablauf(s), dialoge = [], geschafft = [], gaeste = new Map(), bosse = []; let a = f.next(), t = 0, sieg = false, stufe = -1;
  const bot = () => { const p = s.spieler, z = s.naechstes(p.x, p.y); return { x: z ? Math.sign(Math.round((z.x - p.x) / 12)) : 0, y: Math.sign(Math.round((H * .72 - p.y) / 12)), schuss: z ? (Math.round(Math.atan2(z.y - p.y, z.x - p.x) / (Math.PI / 4)) + 8) % 8 : null, bombe: false }; };
  const takt = (ruhe) => { s.schritt(bot(), ruhe); s.ereignisse.length = 0; t += DT; assert.ok(s.feind.length < 400 && s.gegner.length < 80, 'Feld läuft voll'); for (const b of s.bosse) { if (b.stoer) continue; if (b.gast) { if (b.wach) gaeste.set(b.id, b.lpMax); } else if (b.wach && !bosse.includes(b.id)) { bosse.push(b.id); assert.strictEqual(stufe, { melissa: 0, monami: 1, mini: 2, monia: 3, magenta: 4, megu: 5, mary: 6 }[b.id], b.id + ' kämpft in ihrer Stufe'); } } };
  while (!a.done) {
    const w = a.value; let antwort; assert.ok(t < 2400, 'Durchlauf hängt');
    if (typeof w === 'number') for (let r = 0; r < w; r += DT) takt();
    else if (w.bis) while (!w.bis()) { takt(); assert.ok(t < 2400, 'Kampf hängt'); }
    else if (w.ruhe) for (let r = 0; r < w.ruhe; r += DT) { if (w.je) w.je(r); takt(true); }
    else if (w.dialog) { assert.ok(SZENEN[w.dialog], 'Szene fehlt: ' + w.dialog); dialoge.push(w.dialog); if (w.dialog === 'vor_mini') assert.ok(s.helferin); if (w.dialog === 'vor_monami') assert.ok(!s.helferin); if (w.dialog === 'monia_fort') assert.ok(!s.helferin && s.thema === 'blau' && s.fahrt === 1); if (w.dialog === 'vor_megu') assert.strictEqual(s.gegner.length, 0, 'Megu eröffnet die Stufe'); if (w.dialog === 'himmel_pink') assert.strictEqual(s.thema, 'orange'); }
    else if (w.wahl) { assert.strictEqual(new Set(w.wahl).size, w.wahl.length); antwort = w.wahl[0]; }
    else if (w.stand != null) stufe = w.stand;
    else if (w.geschafft != null) geschafft.push(w.geschafft);
    else if (w.sieg) { sieg = true; break; }
    a = f.next(antwort);
  }
  assert.ok(sieg); assert.deepStrictEqual(geschafft, [0, 1, 2, 3, 4, 5, 6]); assert.deepStrictEqual(bosse, ['melissa', 'monami', 'mini', 'monia', 'magenta', 'megu', 'mary']);
  for (const id of ['mini', 'magenta', 'megu']) assert.ok(gaeste.get(id) < BOSSE[id].lp, id); assert.strictEqual(gaeste.size, 3);
  assert.deepStrictEqual([...dialoge].sort(), Object.keys(SZENEN).sort(), 'jede Szene kommt genau einmal vor');
});
