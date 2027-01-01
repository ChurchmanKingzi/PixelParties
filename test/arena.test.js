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
