'use strict';
// Arena (arcade/arena/, noch nicht in der Arcade-Liste): Blätter vollständig, und der Kern spielt jede Fähigkeit mit der vorgesehenen Wirkung (ohne Browser).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const A = path.join(__dirname, '..', 'arcade', 'arena'), S = path.join(A, 'sprites');
const blatt = (n) => JSON.parse(fs.readFileSync(path.join(S, n + '.json'), 'utf8'));
const FIGUREN = { monia: ['idle', 'flug', 'w', 'a', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'], bartas: ['idle', 'lauf', 'w', 'a', 'los', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'] };
const blaetter = () => Object.fromEntries(Object.entries(FIGUREN).map(([f, l]) => [f, Object.fromEntries(l.map(a => [a, blatt(f + '-' + a)]))]));
const lade = async () => ({ ...await import(pathToFileURL(path.join(A, 'js', 'kampf.js')).href), ...await import(pathToFileURL(path.join(A, 'js', 'figur.js')).href) });
async function duell(mx, bx) { const { Kampf } = await lade(), k = new Kampf(blaetter()); return { k, m: k.dazu('monia', mx, 110, 0), b: k.dazu('bartas', bx, 110, 4) }; }
const bis = (k, fn, max = 6) => { for (let i = 0; i < max * 60; i++) { if (fn()) return true; k.schritt(); } return false; };

test('Blätter: acht Richtungen, Maße, Teile und Düsen passen', () => {
  for (const [f, l] of Object.entries(FIGUREN)) for (const a of l) {
    const m = blatt(f + '-' + a), b = fs.readFileSync(path.join(S, m.sheet)); assert.strictEqual(b.readUInt32BE(16), m.frameWidth * m.frames); assert.strictEqual(b.readUInt32BE(20), m.frameHeight * m.reihen.length);
    if (a !== 'sieg') assert.deepStrictEqual(m.reihen, [0, 1, 2, 3, 4, 5, 6, 7].map(i => 'r' + i), f + a); assert.ok(m.dauer.length >= m.frames);
    assert.strictEqual(Object.values(m.teile).reduce((s, t) => s + t[1], 0), m.frames, f + '-' + a + ': Teile decken alle Bilder');
    if (f === 'monia') { assert.strictEqual(m.schub.length, m.frames); m.duesen.forEach(r => { assert.strictEqual(r.length, m.frames); r.flat().forEach(([, , w]) => assert.ok(w >= 0 && w < 16)); }); }
  }
});

// Stilregel (Spielgestalter 1.1.2027): perfekt zur Idle aus Pixel Parties. Gemessen wird in Chromium-freiem Node über die PNG-Bytes.
const zlib = require('zlib');
function png(datei) {
  const b = fs.readFileSync(datei), idat = []; let p = 8, w = 0, h = 0, typ = 0; while (p < b.length) { const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); typ = d[9]; } else if (t === 'IDAT') idat.push(d); p += 12 + n; }
  assert.strictEqual(typ, 6); const z = w * 4, r = zlib.inflateSync(Buffer.concat(idat)), o = Buffer.alloc(z * h);
  for (let y = 0; y < h; y++) for (let i = 0; i < z; i++) { const f = r[y * (z + 1)], a = i > 3 ? o[y * z + i - 4] : 0, c = y ? o[(y - 1) * z + i] : 0, q = y && i > 3 ? o[(y - 1) * z + i - 4] : 0, s = a + c - q, pa = Math.abs(s - a), pb = Math.abs(s - c), pc = Math.abs(s - q); o[y * z + i] = r[y * (z + 1) + 1 + i] + (f === 1 ? a : f === 2 ? c : f === 3 ? (a + c) >> 1 : f === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? c : q) : 0); }
  return { w, h, px: (x, y) => (o[(y * w + x) * 4 + 3] ? o.readUIntBE((y * w + x) * 4, 3) : -1) };
}
test('Stil: Die Grundhaltung ist das Original, Köpfe sind überall gleich groß, Bartas bleibt kompakt', () => {
  const hero = png(path.join(A, '../../data/hero-animations/bomb-berserker-bartas.png')), idle = png(path.join(S, 'bartas-idle.png'));
  for (let y = 11; y < 36; y++) for (let x = 11; x < 25; x++) assert.strictEqual(idle.px(x + 14, 128 + y + 10 - 0), hero.px(x, y), 'Bartas von vorn = Hero-Idle');
  const flug = png(path.join(A, '../moe-wars/sprites/monia-flug.png')), mi = png(path.join(S, 'monia-idle.png')); for (let y = 0; y < 36; y++) for (let x = 0; x < 34; x++) assert.strictEqual(mi.px(x + 15, 128 + y + 13), flug.px(x, 72 + y), 'Monia = abgenommene Flugschleife');
  const HAAR = new Set([0x001a33, 0x002546, 0x002e5a, 0x003667, 0x014483, 0x083d76, 0x1e39ff, 0x7e92ff]), haar = (b, r, k) => { let n = 0; for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (HAAR.has(b.px(k * 64 + x, r * 64 + y))) n++; return n; };
  for (const a of FIGUREN.monia.filter(q => q !== 'idle')) { const m = blatt('monia-' + a), b = png(path.join(S, m.sheet)); m.reihen.forEach((n, r) => { const soll = [+n.slice(1), 2, 4].map(q => haar(mi, q, 0)); for (let k = 0; k < m.frames; k++) assert.ok(soll.some(q => Math.abs(haar(b, r, k) - q) < q * .2), `monia-${a} ${n} Bild ${k}: Kopfgröße ${haar(b, r, k)} statt ${soll}`); }); }
  for (const a of ['lauf', 'w', 'a', 'los', 's', 'd', 'treffer', 'wackeln']) { const m = blatt('bartas-' + a), b = png(path.join(S, m.sheet)); m.reihen.forEach((n, r) => { for (let k = 0; k < m.frames; k++) { let o = 64, u = 0; for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const c = b.px(k * 64 + x, r * 64 + y); if (c === 0x676763 || c === 0x454542) o = Math.min(o, y); if (c >= 0) u = y; } assert.ok(u - o + 1 <= 26, `bartas-${a} ${n} Bild ${k}: ${u - o + 1} hoch`); } }); }
  const fl = png(path.join(S, 'monia-flamme.png')), F = new Set([0xca2c29, 0xf47b22, 0xf6e70e, 0xf7f5b8, 0xffa5a5]); for (let y = 0; y < fl.h; y++) for (let x = 0; x < fl.w; x++) assert.ok(fl.px(x, y) < 0 || F.has(fl.px(x, y)), 'Flammen nur in den Farben der Idle');
  for (let r = 0; r < 2; r++) for (let k = 0; k < 16; k++) for (let x = 1; x < 8; x++) assert.ok(fl.px(k * 9 + x, r * 20) >= 0, 'unter der Düse lückenlos');
  const fm = blatt('monia-flug'), f2 = png(path.join(S, fm.sheet)); fm.reihen.forEach((n, r) => { for (let k = 0; k < fm.frames; k++) { let xs = []; for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (HAAR.has(f2.px(k * 64 + x, r * 64 + y))) xs.push(x); const m = Math.round(xs.reduce((q, x) => q + x, 0) / xs.length); for (let x = m - 3; x <= m + 3; x++) { const s = []; for (let y = 0; y < 64; y++) if (f2.px(k * 64 + x, r * 64 + y) >= 0) s.push(y); assert.strictEqual(s[s.length - 1] - s[0] + 1, s.length, `monia-flug ${n} Bild ${k}: Lücke zwischen Kopf und Rumpf`); } } });
  const st = blatt('fx-stern'); assert.ok(st.frameWidth <= 21, 'Luftstern kleiner als Monia');
});

test('K.O.: Monia fällt aus der Luft bis auf den Boden', async () => {
  const { k, m } = await duell(100, 250); for (const r of [0, 2, 4, 5, 6]) { m.blick = r; m.starte('ko', Infinity); for (let i = 0; i < 90; i++) k.schritt(); const unten = m.blatt.liegt[m.reihe] - m.blatt.fuss[1] - m.hoehe - m.z; assert.ok(Math.abs(unten - 3) < .01, 'liegt auf dem Boden'); }
});

test('Jede Aktion kehrt von selbst in die Grundhaltung zurück, Gehen bremst über den Anlauf ab', async () => {
  for (const id of ['monia', 'bartas']) for (const t of 'wasd') { const { k, m, b } = await duell(60, 260), f = id === 'monia' ? m : b; assert.ok(k.faehigkeit(f, t)); assert.ok(!k.faehigkeit(f, t), 'nicht mitten in der Aktion'); assert.ok(bis(k, () => f.anim === 'idle'), id + ' ' + t); }
  const { k, m } = await duell(60, 260); m.gehe(1, 0); for (let i = 0; i < 30; i++) k.schritt(); assert.strictEqual(m.anim, 'flug'); assert.ok(m.x > 100); m.gehe(0, 0); assert.ok(m.nachlauf); assert.ok(bis(k, () => m.anim === 'idle', 1));
});

test('Monia: Stern und Haken treffen, Dash wirft vor sich her, das Beben betäubt', async () => {
  let { k, m, b } = await duell(60, 200); k.faehigkeit(m, 'w'); assert.ok(bis(k, () => b.anim === 'treffer', 1));
  ({ k, m, b } = await duell(100, 120)); k.faehigkeit(m, 'd'); assert.ok(bis(k, () => b.anim === 'treffer', 1));
  ({ k, m, b } = await duell(100, 140)); k.faehigkeit(m, 's'); assert.ok(bis(k, () => b.anim === 'schleudern', 1)); bis(k, () => b.anim === 'idle'); assert.ok(b.x > 190);
  ({ k, m, b } = await duell(100, 130)); k.faehigkeit(m, 'a'); assert.ok(bis(k, () => b.anim === 'wackeln', 2)); k.faehigkeit(b, 'd'); assert.strictEqual(b.anim, 'wackeln', 'betäubt heißt handlungsunfähig');
});

test('Bartas: Kreuze treffen auch ihn, die Entladung nicht; Rückstoß bricht das Aufladen ab; die Sprengfaust schleudert beide auseinander', async () => {
  let { k, m, b } = await duell(60, 200); k.faehigkeit(b, 'w'); assert.ok(bis(k, () => k.kreuze.length === 1, 1)); b.x = k.kreuze[0].x + 6; assert.ok(bis(k, () => b.anim === 'schleudern', 2));
  ({ k, m, b } = await duell(60, 200)); k.faehigkeit(b, 's'); bis(k, () => k.kreuze.length, 1); const z = k.kreuze.map(x => x.zuender).sort(); assert.strictEqual(z.length, 3); assert.ok(Math.abs(z[1] - z[0] - .3) < 1e-9 && Math.abs(z[2] - z[1] - .3) < 1e-9);
  ({ k, m, b } = await duell(130, 180)); k.faehigkeit(b, 'a'); assert.ok(bis(k, () => m.anim === 'schleudern', 3)); assert.strictEqual(b.anim, 'los');
  ({ k, m, b } = await duell(162, 180)); k.faehigkeit(b, 'a'); for (let i = 0; i < 30; i++) k.schritt(); k.faehigkeit(m, 'd'); assert.ok(bis(k, () => b.anim === 'treffer', 1)); assert.ok(!bis(k, () => b.anim === 'los', 3));
  ({ k, m, b } = await duell(160, 180)); k.faehigkeit(b, 'd'); assert.ok(bis(k, () => m.anim === 'schleudern' && b.anim === 'schleudern', 1)); assert.ok(m.vx < 0 && b.vx > 0);
});
