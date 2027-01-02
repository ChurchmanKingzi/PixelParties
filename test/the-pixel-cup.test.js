'use strict';
// The Pixel Cup (arcade/the-pixel-cup/): Blätter vollständig, und der Kern spielt jede Fähigkeit mit der vorgesehenen Wirkung (ohne Browser).
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const A = path.join(__dirname, '..', 'arcade', 'the-pixel-cup'), S = path.join(A, 'sprites');
const blatt = (n) => JSON.parse(fs.readFileSync(path.join(S, n + '.json'), 'utf8'));
const FIGUREN = { monia: ['idle', 'flug', 'w', 'a', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'], bartas: ['idle', 'lauf', 'w', 'a', 'los', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'], beato: ['idle', 'lauf', 'w', 'a', 's', 'falter', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'], karian: ['idle', 'lauf', 'w', 'a', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'], ida: ['idle', 'lauf', 'w', 'a', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'], sett: ['idle', 'lauf', 'w', 'a', 's', 'd', 'treffer', 'schleudern', 'wackeln', 'ko', 'sieg'] };
const KNECHTE = { archer: ['idle', 'lauf', 'w', 'd', 's', 'treffer', 'schleudern', 'wackeln'], knight: ['idle', 'lauf', 'd', 's', 'treffer', 'schleudern', 'wackeln'], bard: ['idle', 's', 'treffer', 'schleudern', 'wackeln'] };      // Setts Skelette
const blaetter = () => Object.fromEntries(Object.entries({ ...FIGUREN, ...KNECHTE }).map(([f, l]) => [f, Object.fromEntries(l.map(a => [a, blatt(f + '-' + a)]))]));
const lade = async () => ({ ...await import(pathToFileURL(path.join(A, 'js', 'kampf.js')).href), ...await import(pathToFileURL(path.join(A, 'js', 'figur.js')).href) });
async function duell(mx, bx) { const { Kampf } = await lade(), k = new Kampf(blaetter()); return { k, m: k.dazu('monia', mx, 110, 0), b: k.dazu('bartas', bx, 110, 4) }; }
const bis = (k, fn, max = 6) => { for (let i = 0; i < max * 60; i++) { if (fn()) return true; k.schritt(); } return false; };

test('Blätter: acht Richtungen, Maße, Teile und Düsen passen', () => {
  for (const [f, l] of Object.entries({ ...FIGUREN, ...KNECHTE })) for (const a of l) {
    const m = blatt(f + '-' + a), b = fs.readFileSync(path.join(S, m.sheet)); assert.strictEqual(b.readUInt32BE(16), m.frameWidth * m.frames); assert.strictEqual(b.readUInt32BE(20), m.frameHeight * m.reihen.length);
    if (f === 'bard') assert.deepStrictEqual(m.reihen, ['r2']); else if (a !== 'sieg') assert.deepStrictEqual(m.reihen, [0, 1, 2, 3, 4, 5, 6, 7].map(i => 'r' + i), f + a); assert.ok(m.dauer.length >= m.frames);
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
  // Beato: von vorn ihre Hero-Idle (nur die zwei Falter fehlen, die fliegen im Spiel wirklich), und in jeder Bewegung steckt ihr Originalkopf
  const bh = png(path.join(A, '../../data/hero-animations/beato-the-butterfly-witch.png')), bi = png(path.join(S, 'beato-idle.png')); let fehlt = 0; for (let k = 0; k < 48; k++) for (let y = 0; y < 28; y++) for (let x = 0; x < 27; x++) if (bi.px(k * 64 + x + 19, 128 + y + 18) !== bh.px(k * 27 + x, y)) fehlt++; assert.ok(fehlt < 48 * 40, 'Beato von vorn = Hero-Idle: ' + fehlt);
  const ihre = new Set(); for (let y = 0; y < bh.h; y++) for (let x = 0; x < bh.w; x++) ihre.add(bh.px(x, y));      // Töne des alten Sheets, die ihre Hero-Idle nicht hat, rasten beim Backen auf die Figuren-Palette: überall auf denselben Ton
  const kopf = png(path.join(A, 'tools/quellen/beato/koepfe.png')), sitzt = (b, r, k, s, z) => { const P = []; for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const c = kopf.px(s * 64 + x, z * 64 + y); if (c >= 0) P.push([x, y, c]); } for (let dy = -6; dy < 22; dy++) for (let dx = -14; dx < 14; dx++) { let n = 0; const ton = new Map(); for (const [x, y, c] of P) { const q = x + dx < 0 || x + dx > 63 || y + dy < 0 || y + dy > 63 ? -1 : b.px(k * 64 + x + dx, r * 64 + y + dy); if (!ihre.has(c) && !ton.has(c)) ton.set(c, q); if (q < 0 || q !== (ton.has(c) ? ton.get(c) : c)) { if (++n > 3) break; } } if (n <= 3) return true; } return false; };
  for (const a of ['lauf', 'w', 'd', 'treffer', 'wackeln']) { const m = blatt('beato-' + a), b = png(path.join(S, m.sheet)); [2, 3, 4, 5, 6].forEach((r, s) => { for (let k = 0; k < m.frames; k++) assert.ok(sitzt(b, r, k, s, 0) || sitzt(b, r, k, s, 2), `beato-${a} r${r} Bild ${k}: nicht ihr Originalkopf`); }); }
  const kh = png(path.join(A, '../../data/hero-animations/grand-inquisitor-karian.png')), ki = png(path.join(S, 'karian-idle.png')); for (let k = 0; k < 48; k++) for (let y = 0; y < 37; y++) for (let x = 0; x < 26; x++) assert.strictEqual(ki.px(k * 64 + x + 18, 128 + y + 20), kh.px(k * 26 + x, y), 'Karian von vorn = Hero-Idle samt Schlangenschwert');
  // Sett: von vorn seine Hero-Idle, unverändert
  const sh = png(path.join(A, '../../data/hero-animations/sett-the-adept-of-necromancy.png')), si = png(path.join(S, 'sett-idle.png')); let unten = 0; for (let y = 0; y < sh.h; y++) for (let x = 0; x < sh.w; x++) if (sh.px(x, y) >= 0) unten = y + 1; for (let k = 0; k < 40; k++) for (let y = 0; y < unten; y++) for (let x = 0; x < 27; x++) assert.strictEqual(si.px(k * 64 + x + 19, 128 + y + 46 - unten), sh.px(k * 27 + x, y), 'Sett von vorn = Hero-Idle');
  const st = blatt('fx-stern'); assert.ok(st.frameWidth <= 21, 'Luftstern kleiner als Monia');
});

// Skins (Spielgestalter 1.1.2027): dieselben Blätter wie das Original, nur das Aussehen ist anders.
test('Skins: gleiche Blätter wie das Original, Körperform aus dem Original, Farben nur aus der Idle des Skins, von vorn die Hero-Idle selbst', async () => {
  const { SKINS, looks } = await import(pathToFileURL(path.join(A, 'js', 'helden.js')).href), alle = JSON.parse(fs.readFileSync(path.join(A, '../../data/skins.json'), 'utf8')), voll = { monia: 'Cool Rescuer Monia', bartas: 'Bomb Berserker Bartas', beato: 'Beato, the Butterfly Witch', karian: 'Grand Inquisitor Karian', ida: 'Ida, the Adept of Destruction', sett: 'Sett, the Adept of Necromancy' };
  for (const id of Object.keys(voll)) {
    assert.deepStrictEqual([...Object.values(SKINS[id])].sort(), [...alle[voll[id]]].sort(), id + ': alle Skins aus Pixel Parties');
    for (const look of looks(id).slice(1)) {
      const hm = JSON.parse(fs.readFileSync(path.join(A, `../../data/hero-animations/${look}.json`), 'utf8')), hero = png(path.join(A, `../../data/hero-animations/${look}.png`)), farben = new Set(); for (let y = 0; y < hero.h; y++) for (let x = 0; x < hero.w; x++) farben.add(hero.px(x, y)); if (id === 'monia') for (const c of [0x000200, 0x383937, 0x1f201e, 0x191b18, 0x1d1f1c, 0x0e100c, 0x131412, 0x232422, 0x2f312e, 0x40413f, 0xca2c29, 0xf47b22, 0xf6e70e, 0xf7f5b8, 0xffa5a5]) farben.add(c);      // Jetpack und Flammen sind Monias
      for (const a of FIGUREN[id].filter(q => q !== 'falter')) {      // als großer Falter sieht Beato immer gleich aus
        const s = png(path.join(S, `${look}-${a}.png`)), o = png(path.join(S, `${id}-${a}.png`)); assert.deepStrictEqual([s.w, s.h], [o.w, o.h], look + '-' + a); const fremd = new Set(); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (!farben.has(s.px(x, y))) fremd.add(s.px(x, y).toString(16)); assert.deepStrictEqual([...fremd], [], `${look}-${a}: Farben, die der Skin in Pixel Parties nicht hat`);
        // Umriss: unterhalb des Kopfes liegt nichts außerhalb der Form des Originals (Alien Bartas steht zwei Pixel tiefer im Bild, weil er kleiner ist)
        if (a === 'idle' || a === 'ko' || a === 'schleudern') continue; for (let r = 0; r < s.h / 64; r++) for (let k = 0; k < s.w / 64; k++) { let oben = 64, aus = 0; const kopf = { monia: 17, bartas: 11, beato: 14, karian: 64, ida: 20, sett: 16 }[id]; for (let y = 63; y >= 0; y--) for (let x = 0; x < 64; x++) if (o.px(k * 64 + x, r * 64 + y) >= 0) oben = y; for (let y = oben + kopf; y < 64; y++) for (let x = 0; x < 64; x++) if (s.px(k * 64 + x, r * 64 + y) >= 0 && ![0, 1, 2].some(d => o.px(k * 64 + x, r * 64 + y - (id === 'bartas' ? d : 0)) >= 0)) aus++; assert.ok(aus <= 6, `${look}-${a} Reihe ${r} Bild ${k}: ${aus} Pixel außerhalb der Körperform`); }
      }
      if (look === 'ida-the-fire-princess') continue;      // in ihrer Hero-Idle hockt sie in einem Flammenbett; im Kampf steht sie, und das Feuer wächst erst mit dem Schaden
      const idle = png(path.join(S, look + '-idle.png')), [dx, dy] = id === 'karian' ? [16, 46 - 28] : id === 'bartas' ? [16, 15] : id === 'beato' ? [12, 13] : id === 'sett' ? [17, 16] : [14, 49 - hm.frameHeight]; let anders = 0; for (let k = 0; k < 8; k++) for (let y = 0; y < hm.frameHeight; y++) for (let x = id === 'bartas' ? 9 : 0; x < hm.frameWidth - (id === 'bartas' ? 9 : 0); x++) if (idle.px(k * 64 + x + dx, 128 + y + dy) !== hero.px((id === 'sett' ? Math.floor(k * 48 / 40) : k) * hm.frameWidth + x, y)) anders++; assert.ok(anders < 8 * (id === 'beato' ? 60 : 16), `${look}: von vorn die Hero-Idle (nur das Funkeln bzw. die Falter fehlen), ${anders} Pixel anders`);
    }
  }
});

test('Skins im Duell: Im Spiegelkampf sieht der Gegner immer anders aus, frei ist nur, was man besitzt', async () => {
  const { Duell } = await import(pathToFileURL(path.join(A, 'js', 'duell.js')).href), { lookFrei, gegnerLooks } = await import(pathToFileURL(path.join(A, 'js', 'helden.js')).href), d = (w) => { const k = new Duell(blaetter(), { arena: 'ring', ...w }); return [k.ich.look, k.gegner.look]; };
  assert.deepStrictEqual(d({ ich: 'monia', gegner: 'monia' }), ['monia', 'lightning-fast-monia'], 'Vorgabe im Spiegelkampf'); assert.deepStrictEqual(d({ ich: 'monia', gegner: 'monia', gegnerLook: 'delusional-monia' }), ['monia', 'delusional-monia']);
  assert.deepStrictEqual(d({ ich: 'monia', gegner: 'monia', ichLook: 'delusional-monia', gegnerLook: 'delusional-monia' }), ['delusional-monia', 'monia']); assert.deepStrictEqual(d({ ich: 'bartas', gegner: 'bartas', ichLook: 'alien-invader-bartas' }), ['alien-invader-bartas', 'bartas']); assert.deepStrictEqual(d({ ich: 'monia', gegner: 'bartas', ichLook: 'delusional-monia', gegnerLook: 'alien-invader-bartas' }), ['delusional-monia', 'alien-invader-bartas']);
  assert.ok(lookFrei('monia', 'monia', new Set())); assert.ok(!lookFrei('monia', 'delusional-monia', new Set(['Lightning-Fast Monia']))); assert.ok(lookFrei('monia', 'delusional-monia', new Set(['Delusional Monia']))); assert.deepStrictEqual(gegnerLooks('bartas', 'bartas', 'bartas'), ['alien-invader-bartas']);
});

test('K.O.: Monia fällt aus der Luft bis auf den Boden', async () => {
  const { k, m } = await duell(100, 250); for (const r of [0, 2, 4, 5, 6]) { m.blick = r; m.starte('ko', Infinity); for (let i = 0; i < 90; i++) k.schritt(); const unten = m.blatt.liegt[m.reihe] - m.blatt.fuss[1] - m.hoehe - m.z; assert.ok(Math.abs(unten - 3) < .01, 'liegt auf dem Boden'); }
});

test('Jede Aktion kehrt von selbst in die Grundhaltung zurück, Gehen bremst über den Anlauf ab', async () => {
  for (const id of ['monia', 'bartas']) for (const t of 'wasd') { const { k, m, b } = await duell(60, 260), f = id === 'monia' ? m : b; assert.ok(k.faehigkeit(f, t)); assert.ok(!k.faehigkeit(f, t), 'nicht mitten in der Aktion'); assert.ok(bis(k, () => f.anim === 'idle'), id + ' ' + t); }
  const { k, m } = await duell(60, 260); m.gehe(1, 0); for (let i = 0; i < 30; i++) k.schritt(); assert.strictEqual(m.anim, 'flug'); assert.ok(m.x > 100); m.gehe(0, 0); assert.ok(m.nachlauf); assert.ok(bis(k, () => m.anim === 'idle', 1));
});

test('Monia: Stern und Haken treffen, Dash wirft vor sich her, das Beben betäubt', async () => {
  let { k, m, b } = await duell(60, 200); k.faehigkeit(m, 'w'); const v = b.lp; assert.ok(bis(k, () => b.lp < v, 1)); assert.strictEqual(b.anim, 'idle', 'Bartas ist schwer: Der Stern hält ihn nicht auf'); k.faehigkeit(b, 'a'); bis(k, () => m.bereit, 2); k.faehigkeit(m, 'w'); assert.ok(bis(k, () => b.anim === 'treffer', 1), 'außer beim Aufladen');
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

// ── Das Spiel um die Figuren herum ──
const WURZEL = path.join(__dirname, '..'), lies = (p) => fs.readFileSync(path.join(A, p), 'utf8');
const wuerfel = (a) => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const modul = (n) => import(pathToFileURL(path.join(A, 'js', n + '.js')).href);

test('CPU gegen CPU: Jede Paarung endet in jeder Arena, niemand verlässt die Kampffläche, keiner ist chancenlos', async () => {
  const { Duell, SIEGE } = await modul('duell'), { DT } = await modul('figur'), { ARENEN, draussen } = await modul('arenen'), B = blaetter(), siege = {};
  for (const arena of Object.keys(ARENEN)) for (const [ich, gegner] of [['monia', 'bartas'], ['bartas', 'monia'], ['monia', 'beato'], ['beato', 'bartas'], ['monia', 'monia'], ['bartas', 'bartas'], ['beato', 'beato'], ['karian', 'monia'], ['bartas', 'karian'], ['beato', 'karian'], ['karian', 'karian'], ['ida', 'monia'], ['bartas', 'ida'], ['ida', 'beato'], ['karian', 'ida'], ['ida', 'ida'], ['sett', 'monia'], ['bartas', 'sett'], ['sett', 'beato'], ['karian', 'sett'], ['ida', 'sett'], ['sett', 'sett']]) for (let n = 0; n < 4; n++) {
    const o = { zufall: wuerfel(n * 91 + 7), profil: 'ausgeglichen' }, d = new Duell(B, { ich, gegner, arena }, [{ ...o }, { ...o }]); let t = 0; assert.strictEqual(d.ich.look, ich); assert.strictEqual(d.gegner.look !== gegner, ich === gegner, 'nur im Spiegelkampf von selbst ein Skin');
    for (; t < 900 && d.phase !== 'ende'; t += DT) { d.schritt(DT); d.k.klaenge.length = 0; for (const f of d.k.figuren) { assert.ok(!draussen(ARENEN[arena], f.x, f.y, .01)); assert.ok(f.lp >= 0 && f.lp <= f.lpMax); } for (const k of d.k.kreuze) assert.ok(!draussen(ARENEN[arena], k.x, k.y, .01)); }
    assert.strictEqual(d.phase, 'ende', `${ich} gegen ${gegner} in ${arena} hängt`); assert.strictEqual(Math.max(...d.siege), SIEGE); if (ich !== gegner) { const [p, q] = [ich, gegner].sort(), z = siege[p + ' gegen ' + q] = siege[p + ' gegen ' + q] || [0, 0]; z[ich === p ? 0 : 1] += d.siege[0]; z[ich === p ? 1 : 0] += d.siege[1]; }
  }
  for (const [n, z] of Object.entries(siege)) { const anteil = z[0] / (z[0] + z[1]); assert.ok(anteil > .2 && anteil < .8, n + ': ' + z.join(':') + ' Runden'); }
});

test('Keine Abklingzeiten: Startup und End-Lag wie angegeben, daneben steht man offen da, nach einem Treffer darf man nachsetzen', async () => {
  const { HELDEN, KOEPFE } = await modul('helden'), { werte } = await modul('ida');
  for (const id of KOEPFE) for (const t of 'wasd') {      // ohne Gegner in der Nähe: volle Länge, und danach ist dieselbe Fähigkeit sofort wieder da
    const { k, m, b } = await duell(40, 290), f = id === 'monia' ? m : id === 'bartas' ? b : k.dazu(id, 160, 60, 2), q = werte(id, t, 0), ganz = q.vor + q.nach + (id === 'ida' && t === 'w' ? q.dauer : 0) + (id === 'monia' && t === 's' ? .2 : id === 'beato' && t === 's' ? .12 : id === 'karian' && t === 's' ? .34 : 0);      // Beatos S: kurz angetippt ist sie nur einen Augenblick ein Falter
    if (id === 'beato') f.gedrueckt = null; assert.ok(k.faehigkeit(f, t, id === 'monia' ? 2 : 0)); let n = 0, schlag = 0; while (!f.bereit && n < 300) { k.schritt(); n++; if (!schlag && f.zugeschlagen) schlag = n; }
    assert.ok(Math.abs(n / 60 - ganz) < .13, `${id} ${t}: ${(n / 60).toFixed(2)} s statt ${ganz.toFixed(2)}`); assert.ok((id === 'beato' && t === 's') || Math.abs(schlag / 60 - q.vor) < .1, `${id} ${t}: Schlag nach ${(schlag / 60).toFixed(2)}`); assert.ok(k.faehigkeit(f, t));
  }
  let { k, m, b } = await duell(100, 150); const voll = b.lp; assert.ok(k.faehigkeit(m, 's')); bis(k, () => b.lp < voll, 1); assert.ok(bis(k, () => m.bereit, HELDEN.monia.faehig.s.treff + .12), 'Treffer: End-Lag abgebrochen'); assert.strictEqual(m.anim, 's'); m.gehe(1, 0); assert.strictEqual(m.anim, 'flug', 'auch ein Schritt bricht ihn ab'); assert.ok(bis(k, () => m.anim === 'idle' || m.frei)); assert.strictEqual(voll - b.lp, HELDEN.monia.faehig.s.schaden, 'der Dash trifft nur einmal');
  ({ k, m, b } = await duell(60, 200)); k.trifft(b, 10, [50, 0], 'schleudern', .2); assert.ok(bis(k, () => b.anim === 'idle')); assert.ok(b.schutz > 0); assert.ok(!k.trifft(b, 10, [50, 0], 'treffer', .1)); assert.ok(bis(k, () => b.schutz === 0, 1)); assert.ok(k.trifft(b, 10, [50, 0], 'treffer', .1));
  ({ k, m, b } = await duell(160, 180)); const [vm, vb] = [m.lp, b.lp]; k.faehigkeit(b, 'd'); assert.ok(bis(k, () => m.lp < vm && b.lp < vb, 1), 'die Sprengfaust tut beiden weh');
});

test('Runden: Doppel-K.O. zählt für niemanden; eine zu früh gedrückte Taste wird kurz gemerkt; vor „Fight!“ bewegt sich niemand', async () => {
  const { Duell } = await modul('duell'), d = new Duell(blaetter(), { ich: 'monia', gegner: 'bartas', arena: 'ring' }, [null, null]), x = d.ich.x; for (let i = 0; i < 60; i++) d.schritt(1 / 60, { x: 1, taste: 'w' }); assert.strictEqual(d.ich.x, x); assert.strictEqual(d.ich.anim, 'idle');
  while (d.phase === 'auftakt') d.schritt(); d.schritt(1 / 60, { taste: 'd' }); while (!(d.ich.teil === 'schleife' || d.ich.teil === 'aus') || d.ich.bereit) { if (d.ich.anim === 'idle') break; d.schritt(); }
  for (const f of d.k.figuren) d.k.trifft(f, 999, [0, 0], 'treffer', .1); while (d.phase !== 'auftakt') d.schritt(); assert.strictEqual(d.runde, 2); assert.deepStrictEqual(d.siege, [0, 0]);
  while (d.phase === 'auftakt') d.schritt(); d.schritt(1 / 60, { taste: 'd' }); for (let i = 0; i < 90 && !d.ich.bereit; i++) { d.schritt(1 / 60, { taste: i % 5 ? null : 'w' }); } for (let i = 0; i < 15; i++) d.schritt(); assert.ok(d.ich.anim === 'w' || d.k.sterne.length, 'W kam nach dem Haken');
});

test('Dateien: Eintrag in der Arcade-Liste, Startbild, Arenen, Klänge, Musik und vorgeladene Module sind da', async () => {
  const sp = JSON.parse(fs.readFileSync(path.join(WURZEL, 'arcade/spiele.json'), 'utf8')).spiele.find(q => q.id === 'the-pixel-cup'); assert.strictEqual(sp.name, 'The Pixel Cup'); for (const p of [sp.bild, sp.start]) assert.ok(fs.existsSync(path.join(WURZEL, p)), p); assert.deepStrictEqual(require('../arcade-belohnung').skinsVon('the-pixel-cup'), []);
  const { ARENEN, WELT } = await modul('arenen'), { HELDEN, KOEPFE } = await modul('helden'); for (const a of Object.values(ARENEN)) { const b = fs.readFileSync(path.join(S, a.bild + '.png')); assert.deepStrictEqual([b.readUInt32BE(16), b.readUInt32BE(20)], WELT); assert.ok(fs.existsSync(path.join(S, a.bild + '-klein.png'))); }
  for (const k of KOEPFE) { assert.ok(fs.existsSync(path.join(WURZEL, `public/music/bgm_${HELDEN[k].musik}.ogg`))); assert.deepStrictEqual(Object.keys(HELDEN[k].faehig), ['w', 'a', 's', 'd']); assert.strictEqual(HELDEN[k].lp % 10, 0, 'HP sind Vielfache von 10'); }
  const ton = lies('js/ton.js'), kern = lies('js/kampf.js') + lies('js/falter.js') + lies('js/objekte.js') + lies('js/karian.js') + lies('js/ida.js') + lies('js/sett.js') + lies('js/skelette.js') + lies('js/duell.js') + lies('js/main.js'), namen = [...ton.matchAll(/(\w+): (?:\['(\w+)'|\{ spiel: '(\w+)')/g)]; assert.ok(namen.length > 15); for (const [, , moe, spiel] of namen) assert.ok(fs.existsSync(path.join(WURZEL, moe ? `arcade/moe-wars/klaenge/${moe}.ogg` : `public/sounds/${spiel}.ogg`)) || (moe && fs.existsSync(path.join(WURZEL, `arcade/moe-wars/klaenge/${moe}_1.ogg`))), moe || spiel);
  for (const [, n] of kern.matchAll(/(?:klang|ton)\('(\w+)'/g)) assert.ok((n.startsWith('ui_') && fs.existsSync(path.join(WURZEL, `public/sounds/${n}.ogg`))) || namen.some(q => q[1] === n), 'Klang ohne Eintrag: ' + n);
  for (const [, m] of lies('js/main.js').matchAll(/musik\((?:duell\.gewonnen \? )?'(\w+)'/g)) assert.ok(fs.existsSync(path.join(WURZEL, `public/music/bgm_${m}.ogg`)), m);
  const h = lies('index.html'); assert.ok(h.includes('<img id="start" src="sprites/titel-start.png"')); for (const f of fs.readdirSync(path.join(A, 'js'))) assert.ok(h.includes(`"js/${f}"`), f);
});

test('CPU reagiert im Nahkampf wie ein Mensch: nie unter einer Viertelsekunde, im Schnitt unter einer Sekunde', async () => {
  const { Cpu } = await modul('cpu'), { Kampf } = await modul('kampf'), { ARENEN } = await modul('arenen'), zeiten = [];
  for (const id of ['monia', 'bartas', 'beato', 'karian', 'ida', 'sett']) for (let n = 0; n < 25; n++) {      // der Gegner taucht plötzlich direkt neben ihr auf und bleibt stehen; wann kommt der Schlag?
    const k = new Kampf(blaetter(), ARENEN.ring), c = k.dazu(id, 100, 130, 0), f = k.dazu('bartas', 330, 130, 4), cpu = new Cpu(k, c, { zufall: wuerfel(n * 13 + 1) }); cpu.ruhe = -9;
    for (let i = 0; i < 40; i++) { cpu.schritt(1 / 60); k.schritt(); } bis(k, () => c.frei); k.sterne = []; k.kreuze = []; cpu.ruhe = -9;
    f.x = c.x + 22; f.y = c.y; let t = 0; for (; t < 3; t += 1 / 60) { const e = cpu.schritt(1 / 60).taste; if (e && (id !== 'sett' || e === 'd')) break; k.schritt(); } zeiten.push(t);      // bei Sett zählt nur der Griff, beschwören würde er auch so
  }
  assert.ok(Math.min(...zeiten) > .24, 'schnellster Schlag nach ' + Math.min(...zeiten)); assert.ok(zeiten.reduce((a, b) => a + b) / zeiten.length < 1);
});

test('Kein Stagger-Lock: Ein Haken bringt nur einmal je TAUMELPAUSE ins Taumeln; danach tut er weh, unterbricht aber nichts und gibt dem Angreifer keinen Abbruch', async () => {
  const { TAUMELPAUSE, abstand } = await modul('kampf'), { richtung } = await modul('figur'), { ARENEN } = await modul('arenen'), { Kampf } = await modul('kampf'); assert.ok(TAUMELPAUSE >= 2);
  for (const [x, y] of [['monia', 'bartas'], ['monia', 'monia'], ['monia', 'beato'], ['beato', 'bartas'], ['beato', 'monia']]) {      // er hämmert D, der andere steht nur da: So oft und so lange taumelt er
    const k = new Kampf(blaetter(), ARENEN.ring, wuerfel(3)), a = k.dazu(x, 160, 135, 0), b = k.dazu(y, 184, 135, 4); k.ewig = true; let taumelt = 0, letzte = -9, vor = '', fest = 0, treffer = 0; const ab = k.zieheAb.bind(k); k.zieheAb = (f, n) => { if (f === b) treffer++; return ab(f, n); };
    for (let i = 0; i < 600; i++) { const d = abstand(a, b.x, b.y); k.faehigkeit(a, 'd', richtung(b.x - a.x, b.y - a.y)); if (d > 18) a.gehe(b.x - a.x, (b.y - a.y) / .8); else a.gehe(0, 0); k.schritt(); if (!b.bereit) fest++; if (b.anim === 'treffer' && vor !== 'treffer') { assert.ok(k.zeit - letzte > TAUMELPAUSE - .05, `${x} gegen ${y}: taumelt schon nach ${(k.zeit - letzte).toFixed(2)} s wieder`); letzte = k.zeit; taumelt++; } assert.notStrictEqual(b.anim, 'schleudern'); vor = b.anim; }
    assert.ok(treffer >= 8, `${x} gegen ${y}: ${treffer} Treffer`); assert.ok(taumelt >= 1 && taumelt <= 5); assert.ok(fest / 600 < .35, `${y} ist gegen ${x} ${Math.round(fest / 6)} % der Zeit handlungsunfähig`);
  }
  let { k, m, b } = await duell(160, 180); k.faehigkeit(m, 'd'); bis(k, () => b.anim === 'treffer', 1); bis(k, () => b.bereit && m.bereit, 2); m.x = b.x - 20; assert.ok(k.faehigkeit(b, 's')); assert.ok(k.faehigkeit(m, 'd', 0)); const lp = b.lp; assert.ok(bis(k, () => b.lp < lp, 1), 'weh tut es'); assert.strictEqual(b.anim, 's', 'er handelt weiter'); assert.ok(!bis(k, () => m.bereit, .25), 'voller End-Lag');
  ({ k, m, b } = await duell(160, 180)); k.trifft(b, 5, [50, 0], 'treffer', .1); k.trifft(b, 5, [150, 0], 'schleudern', .2); assert.strictEqual(b.anim, 'schleudern', 'aus dem Taumeln heraus darf man werfen: Haken → Dash ist eine Kombo'); assert.ok(bis(k, () => b.frei, 3)); bis(k, () => b.schutz === 0, 1); k.trifft(b, 5, [50, 0], 'treffer', .1); assert.ok(b.frei, 'nach einem Wurf taumelt er eine Weile gar nicht');
});

test('Explosive Touch: mit ausgestreckter Faust bleibt Bartas heil und darf nachsetzen, aus nächster Nähe explodiert er mit', async () => {
  const { HELDEN } = await modul('helden'), { radius, schaden } = HELDEN.bartas.beruehrung; for (const [ab, mit] of [[32, false], [15, true]]) {
    const { k, m, b } = await duell(200 - ab, 200), [vm, vb] = [m.lp, b.lp]; assert.ok(k.faehigkeit(b, 'd')); assert.ok(bis(k, () => m.lp < vm, 1), 'trifft bei Abstand ' + ab); assert.strictEqual(vm - m.lp, HELDEN.bartas.faehig.d.schaden + schaden); assert.strictEqual(m.anim, 'schleudern');
    assert.strictEqual(vb - b.lp, mit ? schaden : 0, 'Abstand ' + ab); assert.strictEqual(b.anim, mit ? 'schleudern' : 'd'); if (!mit) assert.ok(bis(k, () => b.bereit, .25), 'nachsetzen');
  }
  const ex = blatt('fx-explosion-klein'); assert.ok(ex.frameWidth / 2 <= radius + 6, 'die Explosion sieht so groß aus, wie sie trifft');
});

test('Gewicht: leicht ist schneller, schwer hält mehr aus; durch den ersten Haken schlägt Bartas hindurch, der zweite stoppt ihn, beim Aufladen stoppt ihn alles', async () => {
  const { GEWICHT, ART } = await modul('figur'); assert.ok(GEWICHT.leicht.tempo > GEWICHT.mittel.tempo && GEWICHT.mittel.tempo > GEWICHT.schwer.tempo); assert.ok(GEWICHT.leicht.halt < GEWICHT.mittel.halt && GEWICHT.mittel.halt < GEWICHT.schwer.halt); assert.deepStrictEqual([ART.monia.gewicht, ART.bartas.gewicht], ['leicht', 'schwer']);
  let { k, m, b } = await duell(100, 250); k.faehigkeit(b, 's'); k.schritt(); k.trifft(b, 5, [50, 0], 'treffer', .1); assert.strictEqual(b.anim, 's'); k.schritt(); k.trifft(b, 5, [50, 0], 'treffer', .1); assert.strictEqual(b.anim, 'treffer');
  ({ k, m, b } = await duell(100, 250)); k.trifft(b, 5, [50, 0], 'treffer', .1); assert.strictEqual(b.anim, 'treffer', 'in Ruhe bringt ihn der Haken ins Wanken');
  ({ k, m, b } = await duell(100, 250)); k.faehigkeit(m, 's'); k.schritt(); k.trifft(m, 5, [50, 0], 'treffer', .1, 1); assert.strictEqual(m.anim, 'treffer', 'Leichte stoppt schon der Luftstern');
  ({ k, m, b } = await duell(100, 250)); k.faehigkeit(b, 'a'); k.schritt(); k.trifft(b, 2, [50, 0], 'treffer', .1, 1); assert.strictEqual(b.anim, 'treffer');
});

test('Kein Festnageln: Wer pausenlos dieselbe Fähigkeit drückt, hält niemanden länger als gut eine Sekunde hilflos; Würfe bleiben kurz', async () => {
  const { abstand } = await modul('kampf'), { richtung } = await modul('figur');
  for (const [ich, t, opfer, nah] of [['monia', 's', 'bartas', 80], ['monia', 's', 'monia', 80], ['monia', 'd', 'bartas', 28], ['monia', 'a', 'bartas', 50], ['monia', 'a', 'monia', 50], ['bartas', 'd', 'monia', 28], ['bartas', 'w', 'monia', 46], ['beato', 'w', 'bartas', 110], ['beato', 'd', 'monia', 28], ['beato', 'a', 'monia', 70], ['karian', 'd', 'bartas', 70], ['karian', 's', 'monia', 40], ['karian', 's', 'bartas', 40], ['ida', 'd', 'bartas', 28], ['ida', 'w', 'bartas', 70], ['ida', 's', 'monia', 90], ['sett', 'd', 'monia', 50], ['sett', 'd', 'bartas', 50]]) {
    const { Kampf } = await modul('kampf'), { ARENEN } = await modul('arenen'), k = new Kampf(blaetter(), ARENEN.ring), a = k.dazu(ich, 150, 135, 0), b = k.dazu(opfer, 190, 135, 4); k.ewig = true; let am = 0, frei = 0, x0 = 0, y0 = 0, vor = '';
    for (let i = 0; i < 720; i++) {
      const d = abstand(a, b.x, b.y); if (d < nah) k.faehigkeit(a, t, richtung(b.x - a.x, b.y - a.y)); if (d > nah * .7) a.gehe(b.x - a.x, (b.y - a.y) / .8); else a.gehe(0, 0); b.gehe(0, 0); k.schritt();
      if (b.bereit) { frei++; am = 0; } else am++; assert.ok(am < 72, `${ich} ${t} hält ${opfer} ${(am / 60).toFixed(2)} s fest`); if (b.anim === 'schleudern' && vor !== 'schleudern') [x0, y0] = [b.x, b.y]; if (b.anim === 'schleudern') assert.ok(Math.hypot(b.x - x0, b.y - y0) < (ich === 'sett' ? 145 : 105), `${ich} ${t}: Wurf zu weit`); vor = b.anim;
    }
    assert.ok(frei / 720 > .33, `${opfer} ist gegen ${ich} ${t} nur ${Math.round(frei / 7.2)} % der Zeit handlungsfähig`);
  }
});

test('Kein Cheese: Gegen jede stumpfe Dauer-Taktik gibt es einen Konter, und blind hämmern verliert (Labor: tools/labor.mjs)', async () => {
  const { runde } = await import(pathToFileURL(path.join(A, 'tools', 'labor.mjs')).href), B = blaetter(), rate = (a, b, n = 16) => { let s = 0; for (let i = 0; i < n; i++) s += i % 2 ? 1 - runde(B, b, a, i + 300).s : runde(B, a, b, i + 300).s; return s / n; };
  const KONTER = ['ausgeglichen', 'Abstand halten', 'Rein und raus', 'nur D', 'nur A', 'nur S', 'nur W', 'S dann D', 'Wegstoßen'];
  for (const [held, mo] of [['monia', 'nur S'], ['monia', 'nur W'], ['monia', 'nur D'], ['monia', 'nur A'], ['monia', 'A dann D'], ['bartas', 'nur D'], ['beato', 'nur W'], ['beato', 'nur A'], ['beato', 'nur D'], ['beato', 'nur S'], ['karian', 'nur D'], ['karian', 'nur S'], ['bartas', 'nur A']]) for (const gegner of ['monia', 'bartas', 'beato', 'karian']) { let best = 0; for (const k of KONTER) if (!(k === mo && held === gegner)) { best = Math.max(best, rate([gegner, k], [held, mo])); if (best > .6) break; } assert.ok(best > .6, `${held} „${mo}“ gegen ${gegner}: bester Konter gewinnt nur ${Math.round(best * 100)} %`); }
  for (const held of ['monia', 'bartas', 'beato', 'karian']) for (const gegner of ['monia', 'bartas']) assert.ok(['Abstand halten', 'Wegstoßen', 'ausgeglichen'].some(k => rate([gegner, k], [held, 'blind hämmern']) > .8), `${held} hämmert blind gegen ${gegner}`);
});

test('Farben: Alle selbst gemachten Effekte und alle Farben im Code stehen in der Palette des Spiels; Explosionen haben wenige Töne und keine großen einfarbigen Flächen', () => {
  const palette = new Set(JSON.parse(fs.readFileSync(path.join(WURZEL, 'data/palette.json'), 'utf8')).farben.map(f => parseInt(f.hex.slice(1), 16))), hex = (f) => '#' + f.toString(16).padStart(6, '0'), ORIGINAL = ['fx-falter.png', 'fx-kaetzchen.png'];      // seine Sprites behalten ihre Farben, ebenso alle Figuren und Kartenbilder
  for (const n of fs.readdirSync(S).filter(n => /^(fx-|pokal).*\.png$/.test(n) && !ORIGINAL.includes(n))) {
    const { w, h, px } = png(path.join(S, n)), toene = new Set(); let platt = 0, rot = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const f = px(x, y); if (f < 0) continue; assert.ok(palette.has(f), `${n}: ${hex(f)} ist keine Palettenfarbe`); toene.add(f);
      if (f >> 16 < 0xb0 || (f >> 8 & 255) > 0x60 || x < 3 || y < 3 || x > w - 4 || y > h - 4) continue; rot++; if ([1, 2, 3].every(i => px(x + i, y) === f && px(x - i, y) === f && px(x, y + i) === f && px(x, y - i) === f)) platt++;
    } if (n.startsWith('fx-explosion')) { assert.ok(toene.size <= 32, n + ': ' + toene.size + ' Töne'); assert.ok(platt < rot * .03, `${n}: ${platt} von ${rot} roten Pixeln in platten Flächen`); }
  }
  for (const d of fs.readdirSync(path.join(A, 'js'))) for (const [f] of lies('js/' + d).matchAll(/#[0-9a-f]{6}\b/gi)) assert.ok(palette.has(parseInt(f.slice(1), 16)), `${d}: ${f} ist keine Palettenfarbe`);
});
test('Figuren-Palette: Jede Bewegung eines Kämpfers oder Skins enthält nur Farben seiner Hero-Idle aus Pixel Parties', async () => {
  const { KOEPFE, looks } = await modul('helden'), block = lies('tools/figuren.py').match(/^ORIGINAL = \{(.*)\}/m)[1], original = Object.fromEntries([...block.matchAll(/'([^']+)': '([^']+)'/g)].map(m => [m[1], m[2]]));
  const farben = (datei) => { const { w, h, px } = png(datei), m = new Set(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m.add(px(x, y)); m.delete(-1); return m; }, EIGEN = ['falter', 'fluegel', 'flamme'];      // Falterform und Flammen sind eigene Originale
  for (const id of KOEPFE) for (const look of looks(id)) {
    const held = look === id ? original[id] : look; assert.ok(held, id + ' fehlt in ORIGINAL (tools/figuren.py)'); const palette = farben(path.join(WURZEL, 'data/hero-animations', held + '.png')), blaetter = fs.readdirSync(S).filter(n => n.startsWith(look + '-') && /^[a-z]+\.png$/.test(n.slice(look.length + 1)) && !EIGEN.includes(n.slice(look.length + 1, -4)));
    assert.ok(blaetter.length >= 10, look + ': ' + blaetter.length + ' Blätter'); for (const n of blaetter) { const fremd = [...farben(path.join(S, n))].filter(f => !palette.has(f)); assert.deepStrictEqual(fremd.map(f => '#' + f.toString(16).padStart(6, '0')), [], n + ': Farben, die die Hero-Idle nicht hat (figurentreu in tools/figuren.py)'); }
  }
});
test('Porträts: jedes Aussehen hat eins, und es ist ein unveränderter Ausschnitt seines Kartenbilds', async () => {
  const { KOEPFE, looks } = await modul('helden'), werkzeug = lies('tools/portraets.py');
  for (const look of KOEPFE.flatMap(looks)) { const z = new RegExp(`'${look}': \\('(\\w+)', (\\d+), (\\d+)\\)`).exec(werkzeug); assert.ok(z, 'Ausschnitt fehlt in tools/portraets.py: ' + look); const b = fs.readFileSync(path.join(S, `portraet-${look}.png`)); assert.deepStrictEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [28, 28]); assert.ok(fs.existsSync(path.join(WURZEL, 'data/card-art/native', z[1] + '.png')), z[1]); }
});

// ── Beato (Spielgestalter 2.1.2027) ──
async function mit(...L) { const { Kampf } = await lade(), k = new Kampf(blaetter(), undefined, wuerfel(5)); return [k, ...L.map(([id, x, b = 0, y = 110]) => k.dazu(id, x, y, b))]; }

test('Beato, Passive: Schaden lässt Falter aufsteigen (einen, dazu einen je fünf); sie fliegen zum nächsten Gegner, verwandeln ihn und vergehen nach ein paar Sekunden', async () => {
  for (const [n, soll] of [[2, 1], [5, 2], [16, 4]]) { const [k, a] = await mit(['beato', 60]); k.trifft(a, n, [0, 0], 'treffer', .1); assert.strictEqual(k.falter.length, soll, n + ' Schaden'); assert.ok(!bis(k, () => false, 5)); assert.strictEqual(k.falter.length, 0); }
  const [k, a, fern, nah] = await mit(['beato', 160], ['bartas', 290], ['monia', 110]); k.trifft(a, 20, [0, 0], 'treffer', .1); assert.ok(bis(k, () => nah.katze > 0, 3), 'der Nächste wird zum Kätzchen'); assert.ok(!(fern.katze > 0)); assert.ok(!(a.katze > 0));
});
test('Beato, Kätzchen: gleiches Tempo für alle, keine Fähigkeiten, danach eine Weile sicher', async () => {
  const { verwandle } = await modul('falter'), { KATZENTEMPO } = await modul('figur');
  for (const id of ['monia', 'bartas', 'beato']) { const [k, f] = await mit([id, 60]); assert.ok(verwandle(k, f, 1)); assert.ok(!k.faehigkeit(f, 'd')); const x = f.x; f.gehe(1, 0); for (let i = 0; i < 30; i++) k.schritt(); assert.ok(Math.abs(f.x - x - KATZENTEMPO / 2) < 3, id + ' läuft ' + (f.x - x)); assert.ok(!f.fliegt); assert.ok(bis(k, () => f.katze === 0, 1)); assert.ok(k.faehigkeit(f, 'd')); bis(k, () => f.frei); assert.ok(!verwandle(k, f, 1), 'nicht gleich wieder'); }
});
test('Beato, W: jeder Falter ein Schadenspunkt ohne Rückstoß und ohne Unterbrechung, fünf schnelle Treffer verwandeln; Geschosse lassen die Falter platzen', async () => {
  let [k, a, b] = await mit(['beato', 100], ['bartas', 170, 4]); k.faehigkeit(a, 'w', 0); const voll = b.lp; let vor = voll, x = b.x; for (let i = 0; i < 150; i++) { k.schritt(); assert.ok(vor - b.lp <= 3); vor = b.lp; assert.ok(b.frei); } assert.ok(voll - b.lp >= 5, 'getroffen ' + (voll - b.lp)); assert.strictEqual(b.x, x); assert.ok(b.katzenfrei > 0 || b.katze > 0);
  [k, a, b] = await mit(['beato', 100], ['bartas', 290, 4]); k.faehigkeit(a, 'w', 0); bis(k, () => k.falter.length); const f = k.falter[0], n = k.falter.length; k.knall(f.x, f.y, 32, 180, () => [], false); assert.ok(k.falter.filter(q => !q.weg).length < n, 'Explosion');
  let m; [k, a, m] = await mit(['beato', 100], ['monia', 170, 4]); k.faehigkeit(a, 'w', 0); bis(k, () => k.falter.length); k.faehigkeit(m, 'w', 4); let platzt = 0; for (let i = 0; i < 20; i++) { k.schritt(); platzt += k.klaenge.splice(0).filter(q => q[0] === 'platzt').length; } assert.ok(platzt > 0, 'Luftstern');
  let c; [k, a, c] = await mit(['beato', 100], ['beato', 220, 4]); k.faehigkeit(a, 'w', 0); k.faehigkeit(c, 'w', 4); bis(k, () => k.falter.length > 8); const paar = k.falter.length; for (let i = 0; i < 40; i++) k.schritt(); assert.ok(k.falter.length < paar, 'gegnerische Falter'); assert.ok(k.falter.length >= 0);
});
test('Beato, A: der Windstoß tut selbst nicht weh, wirft schnell und immer langsamer; an der Wand oder an einem anderen Gegner gibt es Schaden', async () => {
  let [k, a, b] = await mit(['beato', 60], ['bartas', 90, 4]); const voll = b.lp; k.faehigkeit(a, 'a', 0); assert.ok(bis(k, () => b.vx > 0, 1)); const v = [b.vx]; for (let i = 0; i < 24; i++) { k.schritt(); v.push(b.vx); } assert.ok(v[0] > 250 && v[12] < v[0] * .7 && v[24] < v[12]); bis(k, () => b.frei); assert.strictEqual(b.lp, voll, 'freies Feld'); assert.ok(b.x > 140);
  [k, a, b] = await mit(['beato', 240], ['bartas', 270, 4]); k.faehigkeit(a, 'a', 0); bis(k, () => b.anim === 'schleudern', 1); bis(k, () => b.frei); assert.ok(b.lp < b.lpMax, 'Wand');
  let c; [k, a, b, c] = await mit(['beato', 60], ['monia', 90, 4], ['bartas', 130, 4]); k.faehigkeit(a, 'a', 0); bis(k, () => b.anim === 'schleudern', 1); bis(k, () => b.frei); assert.ok(b.lp < b.lpMax && c.lp < c.lpMax, 'in einen anderen hinein');
});
test('Beato, S: Gestalt nur, solange die Taste gedrückt ist; sie fliegt und ist schneller, kann nichts anderes, der Schwarm beißt und platzt; nach dem Loslassen sofort wieder bereit', async () => {
  const { ART, FALTERTEMPO } = await modul('figur'), [k, a, b] = await mit(['beato', 80], ['bartas', 220, 4]); a.gedrueckt = 's'; assert.ok(k.faehigkeit(a, 's', 0)); assert.ok(bis(k, () => a.anim === 'falter', 1)); const viele = k.falter.length; assert.ok(viele >= 15); assert.ok(FALTERTEMPO > ART.beato.tempo);
  bis(k, () => false, 1); assert.strictEqual(a.anim, 'falter'); assert.ok(a.fliegt); assert.ok(!k.faehigkeit(a, 'd')); assert.strictEqual(k.falter.length, viele, 'nicht kurzlebig'); for (let i = 0; i < 90; i++) { a.gehe(b.x - a.x, 0); k.schritt(); } assert.ok(b.lp < b.lpMax && k.falter.length < viele); assert.ok(b.katze > 0 || b.katzenfrei > 0);
  a.gedrueckt = null; k.schritt(); assert.ok(a.bereit, 'sofort'); assert.ok(k.faehigkeit(a, 'd')); k.schritt(); assert.ok(!k.falter.some(q => q.art === 'schwarm' && !q.weg));
});

// ── Objekte und Karian (Spielgestalter 2.1.2027) ──
const warte = (k, n) => { for (let i = 0; i < n * 60; i++) k.schritt(); };
async function mitFels(...L) { const r = await mit(...L), { neuesDing } = await modul('objekte'), d = neuesDing(r[0], 'fels', r[1], 0, 0, 160, 110); d.t = 2; return [d, ...r]; }

test('Karian, W: der Kiesel wächst schnell zum Felsbrocken, der fest steht, ewig hält, 10 HP hat und dann zerbröselt; er schiebt jeden zur Seite', async () => {
  const [k, a, b] = await mit(['karian', 80], ['bartas', 124, 4]); k.faehigkeit(a, 'w', 0); warte(k, 1); assert.strictEqual(k.dinge.length, 1); const d = k.dinge[0], { abstand } = await modul('kampf'); assert.strictEqual(d.hp, 10); assert.ok(abstand(b, d.x, d.y) > 18, 'weggeschoben');
  a.gehe(1, 0); for (let i = 0; i < 120; i++) { a.gehe(1, 0); k.schritt(); assert.ok(abstand(a, d.x, d.y) > 17.5, 'niemand läuft hindurch'); } warte(k, 30); assert.strictEqual(k.dinge.length, 1, 'hält ewig'); const { beschaedige } = await modul('objekte'); beschaedige(k, d, 9); assert.ok(!d.weg); beschaedige(k, d, 1); k.schritt(); assert.strictEqual(k.dinge.length, 0);
  for (let i = 0; i < 5; i++) { a.x = 40 + i * 50; a.y = 60; bis(k, () => a.bereit); k.faehigkeit(a, 'w', 0); warte(k, .8); } assert.ok(k.dinge.length <= 3, 'höchstens drei gleichzeitig');
});
test('Objekte: Alles, was einen Kämpfer trifft, trifft und beschädigt auch den Fels, und dahinter ist man in Deckung', async () => {
  for (const [id, t, x, blick] of [['monia', 'w', 90, 0], ['monia', 'a', 120, 2], ['monia', 's', 90, 0], ['monia', 'd', 136, 0], ['bartas', 'w', 114, 0], ['bartas', 'a', 110, 2], ['bartas', 's', 76, 0], ['bartas', 'd', 130, 0], ['beato', 'w', 90, 0], ['beato', 'a', 120, 0], ['beato', 'd', 136, 0]]) {
    const [d, k, , f, hinter] = await mitFels(['karian', 30, 0, 50], [id, x, blick], ['karian', 200, 4]); void hinter; k.faehigkeit(f, t, blick); bis(k, () => d.hp < 10 || d.weg, 3); assert.ok(d.hp < 10, `${id} ${t} beschädigt den Fels`);
  }
  for (const [id, t, x] of [['monia', 'w', 110], ['bartas', 'a', 125], ['beato', 'a', 125]]) { const [, k, , f, hinter] = await mitFels(['karian', 30, 0, 50], [id, x], ['bartas', 186, 4]); k.faehigkeit(f, t, 0); warte(k, 1.3); assert.strictEqual(hinter.lp, hinter.lpMax, `Deckung vor ${id} ${t}`); }
  const [d, k, , m] = await mitFels(['karian', 30, 0, 50], ['monia', 100]); k.faehigkeit(m, 's', 0); warte(k, 1); assert.ok(m.x < d.x, 'der Dash endet am Fels');
});
test('Karian, D: lange Reichweite, geht durch den eigenen Fels hindurch (ohne Schaden, mit Loch), ein fremder Fels hält die Klinge auf', async () => {
  let [k, a, b] = await mit(['karian', 80], ['bartas', 146, 4]); k.faehigkeit(a, 'd', 0); assert.ok(bis(k, () => b.lp < b.lpMax, .5), 'trifft auf 66 Pixel'); assert.strictEqual(b.anim, 'treffer');
  let d; [d, k, a, b] = await mitFels(['karian', 130], ['bartas', 190, 4]); k.faehigkeit(a, 'd', 0); assert.ok(bis(k, () => b.lp < b.lpMax, .5), 'durch den Fels'); assert.strictEqual(d.hp, 10); assert.strictEqual(d.loecher.length, 1);
  let c; [d, k, c, a, b] = await mitFels(['karian', 30, 0, 50], ['karian', 130], ['bartas', 190, 4]); void c; k.faehigkeit(a, 'd', 0); warte(k, .5); assert.strictEqual(b.lp, b.lpMax); assert.ok(d.hp < 10);
});
test('Karian, A: Stacheln kosten jeden am Boden je Schritt Leben, auch ihn selbst; Fliegende nicht, Kätzchen schon; nach ein paar Sekunden zerbröseln sie', async () => {
  const lauf = async (id, f) => { const [k, a, b] = await mit(['karian', 100], [id, 250, 4]); k.faehigkeit(a, 'a', 0); warte(k, .9); if (f) f(b); a.y = 50; const lp = b.lp; for (let i = 0; i < 150; i++) { b.gehe(-1, 0); k.schritt(); } return lp - b.lp; };
  const schritte = await lauf('bartas'); assert.ok(schritte >= 15 && schritte <= 60, 'Bartas verliert ' + schritte); assert.strictEqual(await lauf('monia'), 0); assert.ok(await lauf('monia', (b) => { b.katze = b.katzenzeit = 9; }) > 0); assert.strictEqual(await lauf('beato', (b) => { b.gedrueckt = 's'; b.starte('falter', Infinity); b.hoehe = 12; }), 0);
  const [k, a] = await mit(['karian', 100]); k.faehigkeit(a, 'a', 0); warte(k, .9); const lp = a.lp; for (let i = 0; i < 50; i++) { a.gehe(1, 0); k.schritt(); } assert.ok(a.lp < lp, 'auch Karian selbst'); warte(k, 7); assert.strictEqual(k.stacheln.length, 0);
});
test('Karian, S: großer Startup, trifft rundum und schleudert weg; in den eigenen Fels geschleudert zerspringt er und es gibt Bonusschaden; in Stacheln gibt es deren Schaden', async () => {
  const { HELDEN } = await modul('helden'), q = HELDEN.karian.faehig.s; assert.ok(q.vor > Math.max(...Object.entries(HELDEN.karian.faehig).filter(([t]) => t !== 's').map(e => e[1].vor)) * 1.5);
  let [k, a, b, c] = await mit(['karian', 160], ['bartas', 190, 4], ['monia', 128, 0]); k.faehigkeit(a, 's', 0); warte(k, q.vor + .5); for (const f of [b, c]) { assert.strictEqual(f.lpMax - f.lp, q.schaden); } assert.ok(b.x > 200 && c.x < 118, 'beide weg von ihm');
  let d; [d, k, a, b] = await mitFels(['karian', 100], ['bartas', 130, 4]); k.faehigkeit(a, 's', 0); assert.ok(bis(k, () => d.weg, 2), 'der Fels zerspringt'); assert.strictEqual(b.lpMax - b.lp, q.schaden + q.crash);
  const { neueStacheln, STACHEL } = await modul('objekte'); [k, a, b] = await mit(['karian', 100], ['bartas', 125, 4]); neueStacheln(k, a, [170, 180, 190, 200, 210].map(x => ({ x, y: 110, v: 0, spaet: 0, x0: 0, y0: 0 }))); warte(k, .6); k.faehigkeit(a, 's', 0); bis(k, () => b.anim === 'schleudern', 2); bis(k, () => b.frei, 2); assert.ok(b.lpMax - b.lp >= q.schaden + STACHEL.schaden);
});
test('CPU: läuft um Felsen und Stacheln herum, geht aber notfalls hindurch', async () => {
  const { Cpu } = await modul('cpu'), { ARENEN } = await modul('arenen'), { Kampf } = await modul('kampf'), { neuesDing, neueStacheln } = await modul('objekte');
  for (const n of [1, 2, 3]) { const k = new Kampf(blaetter(), ARENEN.ring, wuerfel(n)), a = k.dazu('bartas', 90, 130, 0), b = k.dazu('monia', 300, 130, 4), c = new Cpu(k, a, { zufall: wuerfel(n) }); b.schutz = 99; c.ruhe = 99; neuesDing(k, 'fels', b, 0, 0, 160, 130).t = 2; neueStacheln(k, b, [-16, -8, 0, 8, 16].flatMap(y => [210, 220, 230].map(x => ({ x, y: 130 + y, v: 0, spaet: 0, x0: 0, y0: 0 })))); k.stacheln[0].t = .6; const lp = a.lp; let da = false; for (let i = 0; i < 420 && !da; i++) { k.stacheln.forEach(s => { s.t = .6; }); c.ruhe = 99; const e = c.schritt(1 / 60); a.gehe(e.x, e.y); b.schutz = 0; k.schritt(); da = Math.hypot(a.x - b.x, a.y - b.y) < 60; } assert.ok(da, 'kommt an'); assert.ok(lp - a.lp <= 10, 'fast ohne Stiche: ' + (lp - a.lp)); }
  const k = new Kampf(blaetter(), ARENEN.ring, wuerfel(4)), a = k.dazu('bartas', 90, 130, 0), b = k.dazu('monia', 300, 130, 4), c = new Cpu(k, a, { zufall: wuerfel(4) }); neueStacheln(k, b, Array.from({ length: 20 }, (_, i) => [190, 200].map(x => ({ x, y: 60 + i * 8, v: 0, spaet: 0, x0: 0, y0: 0 }))).flat()); let da = false; for (let i = 0; i < 900 && !da; i++) { k.stacheln.forEach(s => { s.t = .6; }); c.ruhe = 99; const e = c.schritt(1 / 60); a.gehe(e.x, e.y); k.schritt(); da = a.x > 215; } assert.ok(da, 'quer durch, wenn es keinen anderen Weg gibt');
});

test('Karian: das Schlangenschwert zeigt in der Ruhe nach vorn, im Laufen ist es nicht zu sehen; D holt spürbar aus und ist gegen Beato kein Selbstläufer', async () => {
  const lauf = blatt('karian-lauf'), idle = blatt('karian-idle'); assert.ok(lauf.hand.every(z => z.every(h => h === null)), 'keine Klinge im Laufen'); assert.strictEqual(idle.klinge.length, idle.frames); assert.ok(idle.klinge.some(([l]) => l === 0) && idle.klinge.some(([l]) => l >= 13), 'sie schnappt im Takt der Hero-Idle');
  const { HELDEN } = await modul('helden'); assert.ok(HELDEN.karian.faehig.d.vor >= 3 * HELDEN.beato.faehig.d.vor);
  const { runde } = await import(pathToFileURL(path.join(A, 'tools', 'labor.mjs')).href), B = blaetter(); let s = 0; for (let i = 0; i < 24; i++) s += runde(B, ['karian', 'nur D'], ['beato', 'ausgeglichen'], 71000 + i).s; assert.ok(s / 24 < .5, 'nur D gegen Beato: ' + Math.round(s / .24) + ' %');
});
test('Löcher im Fels: jeder Winkel bohrt seinen eigenen Gang, derselbe Hieb keinen zweiten', async () => {
  const [d, k, a] = await mitFels(['karian', 130], ['bartas', 40, 0, 60]); for (const [x, y, blick, n] of [[130, 110, 0, 1], [131, 111, 0, 1], [160, 80, 2, 2], [184, 92, 3, 3], [160, 140, 6, 3]]) { bis(k, () => a.bereit, 3); a.x = x; a.y = y; k.faehigkeit(a, 'd', blick); warte(k, .9); assert.strictEqual(d.loecher.length, n, `Blick ${blick}`); } assert.strictEqual(d.hp, 10);
  assert.ok(d.loecher.every(l => Number.isInteger(l.x) && Number.isInteger(l.y) && l.blick >= 0));
});

// ── Drei und vier Kämpfer (2.1.2027) ──
const gruppe = async (ids, o = {}) => { const { Duell } = await modul('duell'), d = new Duell(blaetter(), { arena: 'ring', kaempfer: ids.map((id, i) => ({ id, ...(o.teams ? { team: o.teams[i] } : {}) })) }, ids.map((_, i) => (i || !o.spieler ? { zufall: wuerfel(o.saat || 3) } : null))); return d; };

test('Recolors: alle Zielfarben aus der Palette, jedes Aussehen hat genug, sie färben Kleidung oder Haar sichtbar um, und viermal derselbe Kämpfer sieht viermal anders aus', async () => {
  const { FARBEN, recolors, teile, umgefaerbt, alleLooks } = await modul('recolor'), { KOEPFE, looks } = await modul('helden'), palette = new Set(JSON.parse(fs.readFileSync(path.join(WURZEL, 'data/palette.json'), 'utf8')).farben.map(f => f.hex));
  for (const f of Object.values(FARBEN)) for (const h of f.rampe) assert.ok(palette.has(h), h);
  for (const look of KOEPFE.flatMap(looks)) assert.ok(recolors(look).length >= 4, look);
  for (const id of KOEPFE) { const d = await gruppe([id, id, id, id]), L = d.k.figuren.map(f => f.look); assert.strictEqual(new Set(L).size, 4, id); const n = Math.min(4, looks(id).length); assert.deepStrictEqual(L.slice(0, n), looks(id).slice(0, n), 'erst die echten Skins'); assert.ok(L.slice(n).every(l => l.includes('~')), 'dann Recolors'); assert.strictEqual(new Set(alleLooks(id)).size, alleLooks(id).length); }
  const T = teile('monia', new Map([[0x001a33, 90], [0x003667, 50], [0x2c2929, 9], [0xf7bc97, 20], [0xf47b22, 30]])); assert.notStrictEqual(umgefaerbt(0x003667, T, 'crimson'), 0x003667, 'Haar'); assert.strictEqual(umgefaerbt(0xf7bc97, T, 'crimson'), 0xf7bc97, 'Haut bleibt'); assert.strictEqual(umgefaerbt(0xf47b22, T, 'crimson'), 0xf47b22, 'Flammen bleiben'); assert.strictEqual(umgefaerbt(0x000200, T, 'crimson'), 0x000200, 'Umriss bleibt');
});
test('Aufstellung, Aussehen: jeder Platz jederzeit änderbar, nie zweimal dasselbe, der vordere Platz hat Vorrang; der Spieler braucht den Skin, nicht die Farbe', async () => {
  const { Aufstellung } = await modul('aufstellung'), A = new Aufstellung(), looks = () => [0, 1, 2, 3].map(i => A.look(i)); A.dazu(); A.dazu(); A.plaetze.forEach(p => { p.nr = 0; });
  assert.deepStrictEqual(looks().slice(0, 3), ['monia', 'lightning-fast-monia', 'delusional-monia']); assert.ok(A.look(3).includes('~')); A.setze(3, 'monia', 'monia~gold'); assert.strictEqual(A.look(3), 'monia~gold');
  A.setze(0, 'monia', 'monia~gold'); assert.strictEqual(A.look(0), 'monia~gold'); assert.strictEqual(new Set(looks()).size, 4, 'der hintere weicht'); assert.ok(!A.farben(3, 'monia').find(f => f.look === 'monia~gold').frei); A.setze(0, 'monia', 'monia'); assert.strictEqual(A.look(3), 'monia~gold', 'sein Wunsch gilt wieder');
  A.setze(0, 'monia', 'monia~emerald'); assert.ok(A.erlaubt(0, 'monia', new Set())); A.setzeSkin(0, 'monia', 'delusional-monia'); assert.strictEqual(A.look(0), 'delusional-monia~emerald', 'die Farbe bleibt beim Wechsel'); assert.ok(!A.erlaubt(0, 'monia', new Set())); assert.ok(A.erlaubt(0, 'monia', new Set(['Delusional Monia']))); assert.ok(A.erlaubt(1, 'monia', new Set()));
});
test('Aufstellung, Plätze und Teams: hinzufügen, entfernen, einteilen; der Spieler bleibt, zwei müssen es sein, und ein einziges Team kann nicht kämpfen', async () => {
  const { Aufstellung, ZUFALL } = await modul('aufstellung'), { KOEPFE } = await modul('helden'), A = new Aufstellung(), team = () => A.plaetze.slice(0, A.n).map(p => p.team);
  assert.strictEqual(A.n, 2); assert.strictEqual(A.weg(1), false); assert.ok(A.dazu() && A.dazu()); assert.strictEqual(A.dazu(), false); assert.strictEqual(A.weg(0), false); A.plaetze[3].nr = 0; A.weg(1); assert.strictEqual(A.n, 3); assert.strictEqual(A.held(2), KOEPFE[0], 'die hinteren rücken auf');
  A.dazu(); A.teamsUm(); assert.deepStrictEqual(team(), [0, 0, 1, 1]); assert.deepStrictEqual([0, 1, 2, 3].map(i => A.platzName(i)), ['You', 'Partner', 'CPU', 'CPU']); assert.strictEqual(new Set(A.platzFarben()).size, 4); A.naechstesTeam(3); assert.deepStrictEqual(team(), [0, 0, 1, 2]); assert.ok(A.moeglich);
  A.weg(3); A.weg(2); assert.ok(!A.moeglich); A.dazu(); assert.ok(A.moeglich, 'der Neue kommt ins andere Team'); A.plaetze[2].nr = ZUFALL; const L = A.kaempfer(() => .999); assert.deepStrictEqual(L.map(w => w.team), team()); assert.strictEqual(L[2].id, KOEPFE[KOEPFE.length - 1]); A.teamsUm(); assert.ok(A.moeglich && A.kaempfer().every(w => w.team === undefined));
});
test('Vorführung: gegenüber steht der wirkliche Gegner mit seinem Aussehen, und jede Explosion wirft ihn um, auch gleich nach der letzten', async () => {
  const { Aufstellung, ZUFALL } = await modul('aufstellung'), A = new Aufstellung(); A.plaetze[1].nr = 0; assert.deepStrictEqual(A.gegenueber(0), { id: 'monia', look: 'lightning-fast-monia' }); assert.deepStrictEqual(A.gegenueber(1), { id: 'monia', look: 'monia' });
  A.dazu(); A.dazu(); A.teamsUm(); assert.strictEqual(A.gegenueber(0).id, A.held(2), 'nicht der Partner'); A.plaetze[2].nr = ZUFALL; assert.strictEqual(A.gegenueber(0), null);
  const { Kampf } = await lade(), { KOEPFE } = await modul('helden'); for (const ziel of KOEPFE) { const k = new Kampf(blaetter(), undefined, wuerfel(1)), b = k.dazu('bartas', 60, 110, 0), z = k.dazu(ziel, 180, 110, 4); k.ewig = k.vorschau = true; for (let n = 0; n < 8; n++) { z.x = 180; z.y = 110; z.vx = z.vy = 0; k.wer = b; k.kreuz(172, 110, .1, 20); let flog = false; for (let i = 0; i < 24; i++) { k.schritt(); flog = flog || (z.anim === 'schleudern' && z.seit < .1); } assert.ok(flog, ziel + ' widersteht beim ' + (n + 1) + '. Mal'); } assert.strictEqual(k.fx.filter(e => e.art === 'zahl' && e.n > 0).length, 8, 'jeder Treffer zeigt seinen Schaden'); assert.strictEqual(z.lp, z.lpMax, 'aber niemand verliert Leben'); }
});
test('Schwierigkeit: je CPU einstellbar, Hard rechnet wie ohne Stufe, und die Stufe macht sie nur klüger, nie stärker', async () => {
  const { Aufstellung } = await modul('aufstellung'), A = new Aufstellung(); A.naechsteStufe(1); assert.strictEqual(A.plaetze[1].stufe, 'hard'); A.dazu(); assert.strictEqual(A.plaetze[2].stufe, 'hard', 'der Neue übernimmt die letzte Wahl'); A.naechsteStufe(2); assert.deepStrictEqual(A.kaempfer().map(w => w.stufe).slice(1), ['hard', 'easy']);
  const { Duell } = await modul('duell'), { STUFEN } = await modul('stufen'), B = blaetter(), lauf = (stufen, saat, ids = ['bartas', 'monia']) => { const o = { zufall: wuerfel(saat), profil: 'ausgeglichen' }, d = new Duell(B, { arena: 'ring', kaempfer: ids.map((id, i) => ({ id, stufe: stufen[i] })) }, [{ ...o }, { ...o }]); let t = 0; while (d.phase !== 'ko' && t++ < 7200) { d.schritt(); d.k.fx.length = d.k.klaenge.length = 0; } return [t, ...d.k.figuren.map(f => f.lp)].join(); };
  for (const saat of [3, 4]) assert.strictEqual(lauf(['hard', 'hard'], saat), lauf([undefined, undefined], saat)); const d = new Duell(B, { arena: 'ring', kaempfer: [{ id: 'monia' }, { id: 'monia', stufe: 'easy' }] }); assert.strictEqual(d.koepfe[1].S, STUFEN.easy); assert.strictEqual(d.ich.lpMax, d.gegner.lpMax); assert.strictEqual(d.ich.tempo, d.gegner.tempo);
  const siege = (x, y) => { let s = 0; for (let i = 0; i < 24; i++) { const r = lauf([x, y], i * 31 + 7, [['bartas', 'monia'], ['karian', 'beato'], ['monia', 'karian'], ['beato', 'bartas']][i % 4]).split(','); s += +r[1] > 0 ? 1 : 0; } return s; }; assert.ok(siege('easy', 'hard') <= 5); assert.ok(siege('easy', 'medium') <= 9); assert.ok(siege('medium', 'hard') <= 13);
});
test('Zuschauen: Platz 1 darf selbst eine CPU sein, trägt dann jeden Skin, und das Match läuft ohne Spieler bis zum Ende', async () => {
  const { Aufstellung } = await modul('aufstellung'), A = new Aufstellung(), L = []; A.setze(0, 'monia', 'delusional-monia'); assert.ok(!A.erlaubt(0, 'monia', new Set())); assert.strictEqual(A.platzName(0), 'You');
  for (let i = 0; i < 4; i++) { A.naechsteStufe(0); L.push(A.zuschauen ? A.plaetze[0].stufe : 'Spieler'); } assert.deepStrictEqual(L, ['easy', 'medium', 'hard', 'Spieler']); assert.strictEqual(A.plaetze[1].stufe, 'medium', 'nur sein eigener Platz ändert sich'); A.naechsteStufe(0); assert.ok(A.erlaubt(0, 'monia', new Set())); A.dazu(); A.dazu(); A.teamsUm(); assert.deepStrictEqual([0, 1, 2, 3].map(i => A.platzName(i)), ['CPU', 'CPU', 'CPU', 'CPU']);
  const { Duell } = await modul('duell'), d = new Duell(blaetter(), { arena: 'ring', kaempfer: A.kaempfer() }, [{ zufall: wuerfel(5) }]); assert.ok(!d.mensch && !d.zuschauer); for (let n = 0; d.phase !== 'ende' && n < 60; n++) { while (d.phase !== 'kampf' && d.phase !== 'ende') d.schritt(); if (d.phase === 'kampf') { assert.ok(d.zuschauer); while (!d.spule()); } } assert.strictEqual(Math.max(...d.siege), 2);
});
test('Zielhilfe: nur für den Spieler; Schläge drehen sich zum Nächsten, Geschosse biegen sich ein paar Grad, Kreuze rücken heran, aber nie so nah, dass sie ihn selbst treffen', async () => {
  const { Kampf, abstand, KNALL } = await lade(), { KOEPFE } = await modul('helden'), { Duell } = await modul('duell'), A = { rand: [0, 0, 400, 260] };
  const trifft = (id, t, grad, d, hilfe) => { const w = grad * Math.PI / 180, k = new Kampf(blaetter(), A, wuerfel(3)), a = k.dazu(id, 200, 130, 0), b = k.dazu('karian', 200 + Math.cos(w) * d, 130 + Math.sin(w) * d * .76, 4); a.hilfe = hilfe; k.faehigkeit(a, t, 0); for (let i = 0; i < 60; i++) k.schritt(); return b.lp < b.lpMax; };
  for (const id of KOEPFE) { assert.ok(trifft(id, 'd', 75, 26, true) && trifft(id, 'd', -75, 26, true), id + ' trifft seitlich'); assert.ok(!trifft(id, 'd', 75, 26, false), id + ': ohne Hilfe nicht'); assert.ok(!trifft(id, 'd', 170, 26, true), id + ': hinter sich nicht'); }
  assert.ok(trifft('monia', 'w', 15, 110, true) && !trifft('monia', 'w', 15, 110, false) && !trifft('monia', 'w', 40, 110, true), 'der Stern verzeiht nur ein paar Grad');
  for (const d of [18, 40, 62, 80]) for (const grad of [0, 30, -50]) { const w = grad * Math.PI / 180, k = new Kampf(blaetter(), A, wuerfel(3)), a = k.dazu('bartas', 200, 130, 0), b = k.dazu('monia', 200 + Math.cos(w) * d, 130 + Math.sin(w) * d * .72, 4), vor = abstand(b, 246, 130); a.hilfe = true; k.faehigkeit(a, 'w', 0); bis(k, () => k.kreuze.length); const [q] = k.kreuze, nach = abstand(b, q.x, q.y); assert.ok(nach <= Math.max(vor, KNALL) + .01, 'nicht weiter weg'); assert.ok(abstand(a, q.x, q.y) > KNALL, 'Bartas steht sicher'); assert.ok(Math.hypot(q.x - 246, q.y - 130) < 30, 'nur ein Stück'); }
  const d = new Duell(blaetter(), { arena: 'ring', kaempfer: [{ id: 'monia' }, { id: 'bartas' }] }); assert.ok(d.ich.hilfe && !d.gegner.hilfe);
});
test('Explosionen treffen, so weit man sie sieht, und wer gleich danach in den Feuerball läuft, den erwischt er noch, aber jeden nur einmal', async () => {
  const { Kampf, KNALL, GROSSER_KNALL, GLUT } = await lade(), breit = (n) => { const m = blatt('fx-' + n); return Math.min(m.anker[0], m.frameWidth - m.anker[0]); }; assert.ok(Math.abs(KNALL - breit('explosion')) <= 4); assert.ok(Math.abs(GROSSER_KNALL - breit('explosion-gross')) <= 6);
  const k = new Kampf(blaetter(), { rand: [0, 0, 400, 260] }, wuerfel(1)), a = k.dazu('bartas', 60, 130, 0), b = k.dazu('monia', 200 + KNALL + 6, 130, 4), c = k.dazu('karian', 190, 130, 0); k.wer = a; k.kreuz(200, 130, .05, 10); bis(k, () => k.knaelle.length); assert.strictEqual(b.lp, b.lpMax); const lp = c.lp; assert.ok(lp < c.lpMax); b.x = 205; k.schritt(); assert.ok(b.lp < b.lpMax); for (let i = 0; i < 20; i++) k.schritt(); assert.strictEqual(c.lp, lp); assert.ok(!k.knaelle.length && GLUT < .2);
});
test('Zu viert und in Teams: Jede Runde endet mit höchstens einem Team, alle bleiben auf der Kampffläche, und jeder Schaden hat einen Verursacher', async () => {
  const { KOEPFE } = await modul('helden'), { ARENEN, draussen } = await modul('arenen');
  for (const [nr, teams] of [[0, null], [1, null], [2, [0, 0, 1, 1]], [3, [0, 1, 1]], [4, null], [5, [0, 0, 1, 2]], [6, [0, 1, 1, 1]]]) {
    const ids = Array.from({ length: teams ? teams.length : 4 }, (_, i) => KOEPFE[(i * (nr % 2 ? 1 : 3) + nr) % KOEPFE.length]), d = await gruppe(ids, { teams, saat: nr + 11 }); let t = 0; const ab = d.k.zieheAb; d.k.zieheAb = function (a, n, von = this.wer) { assert.ok(this.figuren.includes(von), 'Schaden ohne Verursacher an ' + a.id); assert.ok(von === a || von.team !== a.team, 'Partner verletzt'); return ab.call(this, a, n, von, ...[...arguments].slice(3)); };
    while (d.phase !== 'ko' && t < 150) { d.schritt(); d.k.fx.length = d.k.klaenge.length = 0; t += 1 / 60; for (const f of d.k.figuren) assert.ok(!draussen(ARENEN.ring, f.x, f.y, .5)); } assert.ok(d.phase === 'ko', ids.join()); for (let i = 0; i < 90; i++) d.schritt(); assert.ok(d.uebrig.length < 2); assert.strictEqual(d.siege.reduce((a, b) => a + b, 0), d.sieger < 0 ? 0 : 1);
  }
});
test('Partner: Bomben, Haken, Stacheln und Falter tun ihm nichts, Gegnern schon; die eigene Bombe trifft ihren Werfer', async () => {
  const { Kampf } = await lade(), { neueStacheln } = await modul('objekte'), { neuerFalter } = await modul('falter'), k = new Kampf(blaetter(), undefined, wuerfel(1)), a = k.dazu('bartas', 100, 110, 0, 'bartas', 0), b = k.dazu('bartas', 112, 110, 4, 'bartas', 0), c = k.dazu('bartas', 100, 122, 4, 'bartas', 1), voll = b.lp;
  k.wer = a; k.kreuz(106, 112, .1, 20); for (let i = 0; i < 20; i++) k.schritt(); assert.strictEqual(b.lp, voll); assert.ok(a.lp < voll && c.lp < voll); c.x = 280; k.faehigkeit(a, 'd', 0); for (let i = 0; i < 60; i++) k.schritt(); neuerFalter(k, a, 'wolke', b.x, b.y, 0); neueStacheln(k, a, [{ x: b.x, y: b.y, v: 0, spaet: 0, x0: 0, y0: 0 }]); for (let i = 0; i < 90; i++) k.schritt(); assert.strictEqual(b.lp, voll);
});
test('Zielwahl: nah, angeschlagen, gefährlich, Rache, Aggro – und jedes Profil gewichtet anders', async () => {
  const { Kampf } = await lade(), { Cpu } = await modul('cpu'), { waehleZiel, loseProfile, PROFILE } = await modul('ziele'), lage = (profil, fn) => { const k = new Kampf(blaetter(), undefined, wuerfel(5)), ich = k.dazu('karian', 100, 110, 0), p = k.dazu('bartas', 170, 110, 4), q = k.dazu('bartas', 170, 112, 4); fn({ ich, p, q }); return [waehleZiel(new Cpu(k, ich, { zufall: () => .5, profil })), p, q]; }, q = (profil, fn) => { const [z, , b] = lage(profil, fn); assert.strictEqual(z, b, profil + ': ' + fn); };
  q('ausgeglichen', ({ p }) => { p.x = 280; }); q('ausgeglichen', ({ q }) => { q.lp = 15; }); q('ausgeglichen', ({ ich, q }) => { ich.groll.set(q, 40); }); q('ausgeglichen', ({ q }) => { q.gewalt = 60; }); for (const n of Object.keys(PROFILE)) q(n, ({ q, p }) => { q.untaetig = 30; p.lp = 90; });
  const fern = (x) => ({ q }) => { q.x = x; }; q('rachsuechtig', (l) => { fern(260)(l); l.ich.groll.set(l.q, 30); }); q('aasgeier', (l) => { fern(260)(l); l.q.lp = 15; }); q('grosswildjaeger', (l) => { fern(260)(l); l.q.gewalt = 40; l.p.lp = 60; }); q('vorsichtig', ({ p }) => { p.gewalt = 60; });
  const [z, p] = lage('aggressiv', (l) => { fern(290)(l); l.q.lp = 60; }); assert.strictEqual(z, p, 'der Aggressive nimmt den Nächsten'); assert.strictEqual(new Set(loseProfile(4)).size, 4);
  const d = await gruppe(['monia', 'bartas', 'beato', 'karian'], { spieler: true }), P = [...d.profile]; assert.strictEqual(P[0], null); d.neueRunde(); assert.deepStrictEqual(d.koepfe.slice(1).map(c => c.P), P.slice(1).map(n => PROFILE[n]), 'dasselbe Profil in jeder Runde');
});
test('Aggro: Wer nichts tut, fällt auf; wer austeilt und einsteckt, nicht; ein Kratzer reicht nicht', async () => {
  const { Kampf } = await lade(), { aggro, WARNUNG, JAGD } = await modul('ziele'), k = new Kampf(blaetter(), undefined, wuerfel(2)), [a, b, c] = ['monia', 'bartas', 'karian'].map((id, i) => k.dazu(id, 60 + i * 45, 110, 0));
  for (let i = 0; i < 15 * 60; i++) { k.schritt(); if (i % 90 === 0) { b.lp = c.lp = 150; k.zieheAb(b, 5, c); k.zieheAb(c, 5, b); } } assert.ok(a.gejagt && aggro(a) >= JAGD); assert.ok(!b.gejagt && !c.gejagt && aggro(b) < WARNUNG); k.zieheAb(b, 1, a); k.schritt(); assert.ok(a.gejagt); k.zieheAb(b, 20, a); k.zieheAb(a, 20, b); k.schritt(); assert.ok(!a.gejagt);
});
test('Aggro: Wer sich zurückhält und von hinten schießt, wird gejagt, auch wenn er trifft und getroffen wird; mittendrin legt sich das wieder', async () => {
  const { Kampf } = await lade(), k = new Kampf(blaetter(), { rand: [0, 0, 400, 256] }, wuerfel(2)), a = k.dazu('beato', 40, 110, 0), b = k.dazu('bartas', 200, 110, 0), c = k.dazu('karian', 235, 110, 0), lauf = (s) => { for (let i = 0; i < s * 60; i++) { k.schritt(); if (i % 60 === 0) for (const [x, y] of [[a, b], [b, c], [c, a]]) { y.lp = 150; k.zieheAb(y, 3, x); k.falter = []; } } };
  lauf(3); assert.ok(!a.gejagt); lauf(6); assert.ok(a.gejagt); assert.ok(!b.gejagt && !c.gejagt); a.x = 165; lauf(8); assert.ok(!a.gejagt);
});
test('Weglaufen lohnt sich nicht: Wer allen ausweicht und erst den letzten Gegner angreift, gewinnt zu viert seltener als fair (Labor: tools/gruppe.mjs)', async () => {
  const { runde } = await import(pathToFileURL(path.join(A, 'tools', 'gruppe.mjs')).href), { KOEPFE } = await modul('helden'), B = blaetter(); let s = 0, n = 0; for (const id of KOEPFE) for (let i = 0; i < 12; i++) { const z = wuerfel(i * 977 + 5), r = runde(B, [{ id, art: 'wartet' }, ...[1, 2, 3].map(() => ({ id: KOEPFE[Math.floor(z() * KOEPFE.length)], art: null }))], 500 + i); n++; s += r.sieger === 0; } assert.ok(s / n < .25, `${s} von ${n}`);
});
test('Zuschauen: Ist der Spieler draußen, geht es weiter, und der Rest lässt sich überspringen', async () => {
  const d = await gruppe(['monia', 'bartas', 'beato', 'karian'], { spieler: true }); while (d.phase !== 'kampf') d.schritt(); d.k.zieheAb(d.ich, 999, d.gegner); d.schritt(); assert.ok(d.zuschauer); assert.strictEqual(d.phase, 'kampf'); let n = 0; while (!d.spule() && n++ < 40); assert.strictEqual(d.phase, 'ko'); assert.strictEqual(d.raus[0].f, d.ich);
});

// ── Ida (Spielgestalter 2.1.2027) ──
test('Ida, Passive: kalt bei vollem Leben, mit jedem Schaden heißer, und jeder Wert wird dabei besser für sie', async () => {
  const { HELDEN } = await modul('helden'), { glut, werte } = await modul('ida'), [k, a] = await mit(['ida', 100]); assert.strictEqual(glut(a), 0); let vor = 0; for (let n = 0; n < 6; n++) { k.zieheAb(a, 20, null); assert.ok(glut(a) > vor); vor = glut(a); } a.lp = 10; assert.strictEqual(glut(a), 1);
  for (const t of 'wasd') { const q = HELDEN.ida.faehig[t], [x, y, z] = [0, .5, 1].map(g => werte('ida', t, g)); for (const n of ['vor', 'nach']) assert.ok(z[n] < y[n] && y[n] < x[n], t + ' ' + n); for (const n in q) if (Array.isArray(q[n]) && !['vor', 'nach'].includes(n)) assert.ok(z[n] > y[n] && y[n] > x[n], t + ' ' + n); assert.ok(z.schaden >= x.schaden * 2, t + ': am Ende extrem stark'); }
});
test('Ida, Flammen: bei voller Glut brennt sie von vorn genau wie ihre Hero-Idle, und die Zungen wachsen mit der Stärke', async () => {
  const { Lohe } = await modul('lohe'), hero = png(path.join(A, '../../data/hero-animations/ida-the-adept-of-destruction.png')), idle = png(path.join(S, 'ida-idle.png')), L = new Lohe({ 'ida-idle': { m: blatt('ida-idle') } }), mal = (k, staerke) => { const m = new Uint8Array(64 * 88), p = new Uint8ClampedArray(64 * 88 * 4); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (idle.px(k * 64 + x, 128 + y) >= 0) m[(y + 24) * 64 + x] = 1; L.brenne(p, m, 64, 88, k, staerke, 16, 34); return p; };
  let anders = 0, alle = 0; for (const k of [0, 7, 19, 33, 47]) { const p = mal(k, 1); for (let y = 2; y < 36; y++) for (let x = 1; x < 31; x++) { const h = hero.px(k * 32 + x, y), f = idle.px(k * 64 + x + 16, 128 + y + 10), o = ((y + 34) * 64 + x + 16) * 4, n = f >= 0 ? f : p[o + 3] ? p[o] << 16 | p[o + 1] << 8 | p[o + 2] : -1; alle++; if (n !== h) anders++; } }
  assert.ok(anders < alle * .006, `${anders} von ${alle} Pixeln anders als in der Hero-Idle`); const menge = [.2, .5, 1].map(s => { const p = mal(3, s); let n = 0; for (let i = 3; i < p.length; i += 4) if (p[i]) n++; return n; }); assert.ok(menge[0] * 2 < menge[1] && menge[1] * 1.3 < menge[2], menge.join());
});
test('Ida, W: erst hüllt sie sich in Flammen, dann schießt sie im Zickzack voran, fliegt dabei und trifft jeden einmal; die Spur brennt am Boden, tut nur Gegnern am Boden weh und geht aus', async () => {
  const { werte } = await modul('ida'), q = werte('ida', 'w', 0), [k, a, b] = await mit(['ida', 60], ['bartas', 130, 4]); k.faehigkeit(a, 'w', 0); warte(k, q.vor - .05); assert.ok(Math.abs(a.x - 60) < 2, 'sie holt erst aus'); let oben = 0, unten = 0, flog = false; for (let i = 0; i < 60 * (q.dauer + .1); i++) { k.schritt(); oben = Math.min(oben, a.y - 110); unten = Math.max(unten, a.y - 110); flog = flog || a.fliegt; }
  assert.ok(a.x > 125 && oben < -4 && unten > 4 && flog, `x ${a.x}, ${oben} bis ${unten}`); assert.strictEqual(b.lpMax - b.lp >= q.schaden, true); assert.ok(k.feuer.length > 5); const lauf = async (id, hoch) => { const [k2, x, y] = await mit(['ida', 60], [id, 250, 4, 40]); k2.faehigkeit(x, 'w', 0); warte(k2, q.vor + q.dauer + .2); x.x = 30; x.y = 50; const s = k2.feuer[Math.floor(k2.feuer.length / 2)]; y.x = s.x; y.y = s.y; if (hoch) y.hoehe = hoch; const lp = y.lp; warte(k2, .6); return [lp - y.lp, k2]; };
  assert.ok((await lauf('bartas'))[0] >= 1); assert.strictEqual((await lauf('monia'))[0], 0, 'wer fliegt, verbrennt sich nicht'); assert.strictEqual(a.lp, a.lpMax, 'sie selbst verbrennt sich nie'); warte(k, 4); assert.strictEqual(k.feuer.length, 0);
});
test('Ida, A: vier Flammen auf den Diagonalen, nie geradeaus; heiß sind es mehr', async () => {
  const [k, a] = await mit(['ida', 160]), { ACHT } = await modul('figur'); for (const [blick, lp, n] of [[0, a.lpMax, 4], [1, a.lpMax, 4], [6, 1, 8]]) { bis(k, () => a.bereit, 2); a.lp = lp; k.flammen = []; k.faehigkeit(a, 'a', blick); bis(k, () => k.flammen.length, 1); assert.strictEqual(k.flammen.length, n); const r = new Set(k.flammen.map(s => (ACHT.findIndex(q => q[0] === s.dx && q[1] === s.dy) - blick + 8) % 8)); assert.deepStrictEqual([...r].sort(), [1, 3, 5, 7]); }
  const [k2, c, vorn, schraeg] = await mit(['ida', 160], ['bartas', 195, 4], ['bartas', 185, 4, 130]); k2.faehigkeit(c, 'a', 0); warte(k2, 1.2); assert.strictEqual(vorn.lp, vorn.lpMax); assert.ok(schraeg.lp < schraeg.lpMax);
});
test('Ida, S: die Lawine rollt langsam geradeaus, trifft jeden einmal hart und überrollt Felsen; beim Ausholen bricht sie jeder Treffer ab, selbst ein Luftstern', async () => {
  const { werte } = await modul('ida'), q = werte('ida', 's', 0), [d, k, , a, b] = await mitFels(['karian', 30, 0, 50], ['ida', 90], ['bartas', 215, 4]); k.faehigkeit(a, 's', 0); warte(k, q.vor + .1); assert.strictEqual(k.lawinen.length, 1); const x = k.lawinen[0].x; warte(k, 1); assert.ok(k.lawinen[0].x - x > 40 && k.lawinen[0].x - x < 90, 'langsam'); warte(k, 2); assert.ok(d.weg, 'der Fels'); assert.strictEqual(b.lpMax - b.lp, q.schaden); assert.ok(q.schaden >= 12 && q.vor > .9);
  for (const taumel of [0, 2]) { const [k2, c, m] = await mit(['ida', 160], ['monia', 110]); k2.faehigkeit(c, 's', 4); warte(k2, .3); c.taumel = c.panzer = taumel; k2.faehigkeit(m, 'w', 0); assert.ok(bis(k2, () => c.anim === 'treffer', .6), 'gestört'); warte(k2, 1.5); assert.strictEqual(k2.lawinen.length, 0); }
});
test('Ida und die anderen: Windstoß bläst Flammen aus, eine kalte Flamme erlischt an einem Falter, Partner verbrennen nicht', async () => {
  let [k, a, b] = await mit(['ida', 200], ['beato', 150]); k.faehigkeit(a, 'a', 3); bis(k, () => k.flammen.some(s => s.t > .02), 1); const { windstoss, neuerFalter } = await modul('falter'); windstoss(k, b); warte(k, .5); assert.strictEqual(b.lp, b.lpMax);
  [k, a, b] = await mit(['ida', 200], ['beato', 110]); k.faehigkeit(a, 'a', 3); bis(k, () => k.flammen.length, 1); for (const s of k.flammen) neuerFalter(k, b, 'wolke', s.x + s.dx * 12, s.y + s.dy * 10, 0); warte(k, .12); assert.ok(k.flammen.length < 4);
  const { Kampf } = await lade(), t = new Kampf(blaetter(), undefined, wuerfel(3)), c = t.dazu('ida', 100, 110, 0, 'ida', 0), p = t.dazu('bartas', 150, 110, 4, 'bartas', 0), g = t.dazu('bartas', 165, 110, 4, 'bartas', 1); for (const q of ['w', 's']) { c.x = 100; c.y = 110; bis(t, () => c.bereit, 3); t.faehigkeit(c, q, 0); warte(t, 3); } assert.strictEqual(p.lp, p.lpMax); assert.ok(g.lp < g.lpMax);
});
test('Ida: Wildfire zu spammen schlägt nicht jeden Computergegner (das war im Entwurf 90 bis 100 %)', async () => {
  const { runde } = await import(pathToFileURL(path.join(A, 'tools', 'labor.mjs')).href), B = blaetter(); for (const g of ['monia', 'beato', 'bartas']) { let s = 0; for (let i = 0; i < 50; i++) s += runde(B, ['ida', 'nur W'], [g, 'ausgeglichen'], (i * 104729 + 17) % 9999991).s; assert.ok(s / 50 < .85, `${g}: ${Math.round(s * 2)} %`); }
});
test('Zielwahl zu viert: Eine glühende Ida zieht mehr Blicke auf sich als eine kalte, im Duell ändert das nichts', async () => {
  const { wert, PROFILE } = await import(pathToFileURL(path.join(A, 'js', 'ziele.js')).href), ich = { x: 0, y: 0, groll: new Map(), lpMax: 120 }, cpu = { ich, k: { figuren: [ich] }, P: PROFILE.ausgeglichen, S: { wirr: 0 }, gegner: null, offen: () => false, zufall: () => 0 };
  const f = (id, hitze) => ({ id, hitze, x: 50, y: 0, lp: 100, lpMax: 160, gewalt: 0, siege: 0, untaetig: 0, heil: 0, abseits: 0, team: 1 }); assert.ok(wert(cpu, f('ida', 1)) > wert(cpu, f('ida', 0)) + .4); assert.strictEqual(wert(cpu, f('ida', 0)), wert(cpu, f('karian', 0)));
});

// ── Sett (Spielgestalter 2.1.2027) ──
const grab = async (...L) => { const r = await mit(...L), S = await modul('sett'), K = await modul('skelette'); return [S, K, ...r]; };
const steht = (S, k, sett, art, x, y = 110) => { S.beschwoere(k, sett, art); const d = k.diener[k.diener.length - 1]; d.auftritt = 0; d.x = x; d.y = y; return d; };
test('Magisch oder physisch: JEDE Fähigkeit ist das eine oder das andere; wer stumm ist, kann nichts Magisches, und eine magische, die gerade ausholt, bricht ab', async () => {
  const { HELDEN, KOEPFE } = await modul('helden'), { SKELETT } = await modul('skelette'); for (const id of KOEPFE) for (const t of 'wasd') assert.ok(['magisch', 'physisch'].includes(HELDEN[id].faehig[t].art), `${id} ${t}: art fehlt in helden.js`); for (const q of Object.values(SKELETT)) assert.ok(['magisch', 'physisch'].includes(q.art));
  for (const id of ['sett', 'ida', 'bartas', 'beato']) assert.deepStrictEqual([...'wasd'].map(t => HELDEN[id].faehig[t].art), ['magisch', 'magisch', 'magisch', 'physisch'], id);
  for (const id of KOEPFE) for (const t of 'wasd') { const [S, , k, a] = await grab([id, 160]); assert.ok(S.verstumme(k, a, 1)); const magisch = HELDEN[id].faehig[t].art === 'magisch'; assert.strictEqual(k.faehigkeit(a, t, 0), !magisch, `${id} ${t} stumm`); if (magisch) { warte(k, 1.05); assert.ok(k.faehigkeit(a, t, 0), 'danach wieder'); } assert.ok(!S.verstumme(k, a, 1), 'nicht sofort wieder stumm'); }
  const [S, , k, b] = await grab(['bartas', 160]); k.faehigkeit(b, 'a'); warte(k, .4); S.verstumme(k, b, 1); assert.strictEqual(b.anim, 'idle'); warte(k, 1); assert.ok(!k.fx.some(e => e.art === 'explosion-gross'));
  const [S2, , k2, w] = await grab(['beato', 160]); w.gedrueckt = 's'; k2.faehigkeit(w, 's'); bis(k2, () => w.anim === 'falter', 2); S2.verstumme(k2, w, 1); warte(k2, .1); assert.notStrictEqual(w.anim, 'falter', 'auch die Gestalt ist Magie');
});
test('Sett, Passive: ein totes Skelett wird zu Staub, der Gegner am Boden blendet; Sett nimmt ihn auf, sein nächstes Skelett wird größer und stärker, beliebig weit, und der Vorrat ist danach leer', async () => {
  let [S, K, k, a, b, m] = await grab(['sett', 60], ['bartas', 200, 4], ['monia', 280, 4]); const d = steht(S, k, a, 'archer', 130), { lpMax, gr } = d; k.zieheAb(d, 99, b); warte(k, .6); assert.deepStrictEqual([k.diener.length, k.staub.length], [0, 1]); [b.x, b.y] = [130, 110]; warte(k, .1); assert.ok(b.blind > 1, 'blind'); [m.x, m.y] = [130, 110]; b.x = 250; warte(k, .1); assert.ok(!(m.blind > 0), 'Monia schwebt darüber'); m.x = 290; assert.strictEqual(k.staub.length, 1, 'der Staub bleibt liegen');
  [a.x, a.y] = [130, 110]; warte(k, .1); assert.deepStrictEqual([a.pulver, k.staub.length], [1, 0]); let vor = [lpMax, gr, 0]; for (const p of [1, 2, 5, 12, 40]) { a.pulver = p; S.beschwoere(k, a, 'archer'); const e = k.diener[k.diener.length - 1]; assert.strictEqual(a.pulver, 0, 'alles verbraucht'); assert.ok(e.lpMax > vor[0] && e.gr > vor[1] && e.V.schaden > vor[2], 'mit ' + p); vor = [e.lpMax, e.gr, e.V.schaden]; assert.ok(k.diener.filter(q => !q.weg).length <= S.HOECHSTENS); }
  const gross = k.diener[k.diener.length - 1], haufen = k.staub.length; k.zieheAb(gross, 9999, b); assert.strictEqual(k.staub.length, haufen + 1, 'auch ein Riese hinterlässt nur einen Haufen');
});
test('Sett, W: der Archer hält Abstand und schießt langsame Pfeile; im Nahkampf sticht er zu; mit voller Anzeige prasselt ein Pfeilhagel nieder, mit Pulver auf ein größeres Gebiet', async () => {
  let [S, K, k, a, b] = await grab(['sett', 40], ['bartas', 200, 4]); k.ewig = true; let d = steht(S, k, a, 'archer', 160); warte(k, 2.5); assert.ok(Math.hypot(d.x - b.x, d.y - b.y) > 60, 'weicht zurück'); [S, K, k, a, b] = await grab(['sett', 40], ['bartas', 220, 4]); d = steht(S, k, a, 'archer', 100); assert.ok(bis(k, () => k.pfeile.length, 2)); assert.ok(k.pfeile[0].tempo < 180); assert.ok(bis(k, () => b.lp < b.lpMax, 3)); assert.ok(b.groll.get(a) > 0, 'der Groll gilt Sett');
  [S, K, k, a, b] = await grab(['sett', 40], ['bartas', 150, 4]); d = steht(S, k, a, 'archer', 138); d.ruhe = 0; k.pfeile = []; assert.ok(bis(k, () => d.anim === 'd', .5), 'sticht zu');
  const r = []; for (const p of [0, 4]) { [S, K, k, a, b] = await grab(['sett', 40], ['bartas', 200, 4]); a.pulver = p; d = steht(S, k, a, 'archer', 90); d.ladung = 1; assert.ok(bis(k, () => k.hagel.length, 1.2)); r.push(k.hagel[0].r); assert.ok(d.ladung < .2); const lp = b.lp; warte(k, .5); assert.ok(b.lp >= lp - 4, 'erst die Warnung'); warte(k, 1.6); assert.ok(b.lp <= lp - 8); } assert.ok(r[1] > r[0] * 1.3);
});
test('Sett, A: der Death Knight läuft auf Gegner zu, sein Hieb und sein Riss machen stumm; der Riss fliegt durch Gegner und Felsen hindurch', async () => {
  const { HELDEN } = await modul('helden'); let [S, K, k, a, b] = await grab(['sett', 40], ['ida', 210, 4]); const d = steht(S, k, a, 'knight', 110); assert.strictEqual(d.lpMax, 20); assert.ok(bis(k, () => b.stumm > 0, 6)); assert.ok(d.x > 150 && b.lp < b.lpMax); assert.ok(!k.faehigkeit(b, 'w', 4)); assert.ok(HELDEN.ida.faehig.w.art === 'magisch');
  let fels, c, e; [fels, k, a, b, c] = await mitFels(['sett', 40], ['ida', 120, 4], ['bartas', 205, 4]); S = await modul('sett'); e = steht(S, k, a, 'knight', 70); e.ladung = 1; assert.ok(bis(k, () => k.risse.length, 1.5)); warte(k, 1); assert.ok(b.lp < b.lpMax && c.lp < c.lpMax && fels.hp < fels.hpMax, 'durch alles hindurch'); assert.ok(c.stumm > 0);
});
test('Sett, S: der Bard steht still, macht Sett und Skelette schneller, stärker und zäher (nie unter 1 Schaden), sein Solo kurz unverwundbar; stumm singt er nicht', async () => {
  const [S, K, k, a, b] = await grab(['sett', 60], ['bartas', 290, 4]), kn = steht(S, k, a, 'knight', 200); warte(k, .1); const vor = [a.tempo, kn.tempo], bard = steht(S, k, a, 'bard', 100, 60), { x, y } = bard; warte(k, .1); assert.ok(a.tempo > vor[0] && kn.tempo > vor[1]); assert.strictEqual(K.gemildert(k, a, 10), 10 - K.SKELETT.bard.lied.schutz); assert.strictEqual(K.gemildert(k, kn, 1), 1); assert.strictEqual(K.gemildert(k, b, 10), 10); assert.strictEqual(K.gemildert(k, bard, 10), 10, 'nicht für ihn selbst');
  k.trifft(bard, 2, [300, 0], 'schleudern', .3); warte(k, .5); assert.deepStrictEqual([bard.x, bard.y], [x, y], 'stationär'); bard.stumm = 1; warte(k, .05); assert.ok(a.tempo <= vor[0] + .01); bard.stumm = 0; bard.ladung = 1; assert.ok(bis(k, () => a.segen > 0, 1)); warte(k, .05); const lp = a.lp; assert.ok(!k.trifft(a, 30, [0, 0], 'treffer', .1)); assert.ok(!k.trifft(kn, 30, [0, 0], 'treffer', .1)); assert.strictEqual(a.lp, lp); warte(k, 3.2); assert.ok(k.trifft(a, 30, [0, 0], 'treffer', .1), 'danach wieder verwundbar');
});
test('Sett, D: der Knochenarm greift weit, tut kaum weh und wirft in eine zufällige Richtung, aber immer grob nach vorn; ein Fels hält ihn auf', async () => {
  const W = []; for (let n = 0; n < 24; n++) { const [, , k, a, b] = await grab(['sett', 120], ['bartas', 170, 4]); k.zufall = wuerfel(n * 7 + 1); k.faehigkeit(a, 'd', 0); assert.ok(bis(k, () => b.anim === 'schleudern', 1)); assert.ok(b.lpMax - b.lp <= 4); W.push(Math.atan2(b.vy, b.vx)); } assert.ok(W.every(w => Math.abs(w) < 1.1)); assert.ok(Math.max(...W) > .4 && Math.min(...W) < -.4);
  const [fels, k, a, b] = await mitFels(['sett', 130], ['bartas', 185, 4]); k.faehigkeit(a, 'd', 0); warte(k, .8); assert.strictEqual(b.lp, b.lpMax); assert.ok(fels.hp < fels.hpMax);
});
test('Skelette sind echte Figuren: Bomben, Haken, Stacheln, Feuer und Falter treffen sie, Partner nicht; der Kampf endet trotzdem mit dem letzten Kämpfer, und mit Sett zerfallen sie', async () => {
  const { Kampf } = await lade(), S = await modul('sett'), { neueStacheln } = await modul('objekte'), { verwandle } = await modul('falter'), k = new Kampf(blaetter(), undefined, wuerfel(4)), a = k.dazu('sett', 60, 110, 0, 'sett', 0), p = k.dazu('bartas', 60, 150, 0, 'bartas', 0), b = k.dazu('bartas', 260, 110, 4, 'bartas', 1); a.pulver = 9; const d = steht(S, k, a, 'bard', 160); let lp = d.lp; const ab = () => { const x = d.lp < lp; lp = d.lp; return x; };
  k.wer = p; k.kreuz(160, 110, .05, 9); warte(k, .2); assert.ok(!ab(), 'die Bombe des Partners nicht'); k.wer = b; k.kreuz(160, 110, .05, 9); warte(k, .2); assert.ok(ab(), 'Bombe'); warte(k, 1); neueStacheln(k, b, [{ x: 160, y: 110, v: 0, spaet: 0, x0: 0, y0: 0 }]); warte(k, 1); assert.ok(ab(), 'Stacheln'); k.stacheln = []; k.feuer.push({ x: 160, y: 110, t: .2, leben: 2, r: 8, schaden: 2, von: b, phase: 0 }); warte(k, .3); assert.ok(ab(), 'Feuer'); d.schutz = 0; assert.ok(verwandle(k, d, .5), 'Kätzchen'); b.x = 185; warte(k, .7); k.faehigkeit(b, 'd', 4); warte(k, .5); assert.ok(ab(), 'Faust');
  k.zieheAb(a, 999, b); k.schritt(); assert.strictEqual(k.diener.length, 0, 'mit Sett zerfallen sie'); const g = await gruppe(['sett', 'monia']); while (g.phase === 'auftakt') g.schritt(); steht(S, g.k, g.ich, 'knight', 150); g.k.zieheAb(g.ich, 999, g.gegner); g.schritt(); g.schritt(); assert.strictEqual(g.phase, 'ko');
});
test('Blind: die CPU nimmt nur noch wahr, was ganz nah ist, und merkt sich, wo der Feind zuletzt stand', async () => {
  const { Kampf } = await lade(), { Cpu } = await modul('cpu'), k = new Kampf(blaetter(), undefined, wuerfel(2)), a = k.dazu('bartas', 60, 110), b = k.dazu('monia', 200, 110, 4), c = new Cpu(k, a, { zufall: wuerfel(1) }); for (let i = 0; i < 40; i++) { c.schritt(1 / 60); k.schritt(); } a.blind = 2; b.y = 60; for (let i = 0; i < 30; i++) c.schritt(1 / 60); assert.ok(Math.abs(c._merke(b).y - 110) < 3, 'alter Ort'); b.x = a.x + 20; b.y = a.y; for (let i = 0; i < 30; i++) c.schritt(1 / 60); assert.ok(Math.abs(c._merke(b).x - b.x) < 3, 'aus der Nähe sieht er sie');
});
test('Sett: Dauer-Beschwören allein gewinnt nicht (Labor: tools/labor.mjs)', async () => {
  const { runde } = await import(pathToFileURL(path.join(A, 'tools', 'labor.mjs')).href), B = blaetter(); for (const mo of ['nur W', 'nur A', 'nur S', 'nur D', 'alles spammen']) { let s = 0; for (const [i, g] of ['monia', 'bartas', 'beato', 'karian', 'ida', 'monia', 'karian', 'ida'].entries()) s += runde(B, ['sett', mo], [g, 'ausgeglichen'], (i * 104729 + 31) % 9999991).s; assert.ok(s / 8 < .5, `${mo}: ${s} von 8`); }
});
test('Sett ist gegen stures Bedrängen nicht wehrlos: Sein Griff wirft auch, wer gerade erst geworfen wurde, und der Knight geht zuerst auf den los, der Sett bedrängt', async () => {
  const [, , k, a, b] = await grab(['sett', 120], ['bartas', 160, 4]); b.fest = 2; k.faehigkeit(a, 'd', 0); assert.ok(bis(k, () => b.anim === 'schleudern', 1)); const [S, , k2, c, nah, fern] = await grab(['sett', 60], ['bartas', 85, 4], ['bartas', 210, 4]), d = steht(S, k2, c, 'knight', 160); warte(k2, .2); assert.strictEqual(d.ziel, nah); assert.ok(fern);
  const { runde } = await import(pathToFileURL(path.join(A, 'tools', 'labor.mjs')).href), B = blaetter(); for (const g of ['monia', 'beato']) { let s = 0; for (let i = 0; i < 30; i++) s += runde(B, ['sett', 'ausgeglichen'], [g, 'nur D'], (i * 104729 + 17) % 9999991).s; assert.ok(s / 30 > .1, `${g} nur D: Sett gewinnt ${Math.round(s / .3)} %`); }
});
