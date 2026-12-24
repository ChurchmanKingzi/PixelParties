'use strict';
// Bodenschatten der Brettfiguren: jede Figur ist vermessen, der Stand passt zum Sheet, und kein Schatten ist gestreckt oder liegt neben der Figur.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const vm = require('vm');
const W = path.join(__dirname, '..');
const lies = (p) => JSON.parse(fs.readFileSync(path.join(W, p), 'utf8'));
const daten = lies('data/figur-schatten.json');
const FELDER = ['frameWidth', 'frameHeight', 'frames', 'layout', 'padBottom', 'footY', 'kern', 'anchorX', 'faceX'];   // wie FELDER in figur_schatten.py
const sortiert = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, v[k]])) : v);
const figuren = [];
for (const art of ['hero', 'creature']) {
  for (const f of fs.readdirSync(path.join(W, 'data', art + '-animations')).filter((n) => n.endsWith('.json'))) {
    const m = lies(`data/${art}-animations/${f}`);
    if (m.frameWidth && m.sheet) figuren.push({ schluessel: `${art}:${f.slice(0, -5)}`, art, m });
  }
}

test('jede Figur hat einen aktuellen Bodenschatten (sonst: python3 scripts/grafik/figur_schatten.py)', () => {
  const alt = figuren.filter(({ schluessel, art, m }) => {
    const h = crypto.createHash('sha1');
    h.update(fs.readFileSync(path.join(W, 'data', art + '-animations', m.sheet)));
    h.update(JSON.stringify(FELDER.map((k) => (m[k] === undefined ? null : sortiert(m[k])))));
    return !daten[schluessel] || daten[schluessel].stand !== h.digest('hex').slice(0, 10);
  }).map((x) => x.schluessel);
  assert.deepEqual(alt, [], 'neue oder geänderte Sheets → python3 scripts/grafik/figur_schatten.py, danach den Schatten ansehen');
  assert.deepEqual(Object.keys(daten).filter((k) => !figuren.some((x) => x.schluessel === k)), [], 'Einträge ohne Sheet');
});

test('kein Schatten ist gestreckt, leer oder neben der Figur; Hub hat eine Ziffer je Bild', () => {
  for (const { schluessel, m } of figuren) {
    const e = daten[schluessel];
    if (e.hub) assert.match(e.hub, new RegExp(`^[0-3]{${m.frames}}$`), schluessel);
    for (const [cx, cy, b, h] of e.teile) {
      assert.ok(cx > 0 && cx < m.frameWidth, schluessel + ': Mitte außerhalb des Bildes');
      assert.ok(cy > 0 && cy < m.frameHeight + 20, schluessel + ': Zeile außerhalb des Bildes');
      assert.ok(b >= 8 && h >= 4 && b / h <= 7.5, `${schluessel}: ${b}×${h} ist gestreckt`);
    }
  }
});

test('Andras: Schatten nur unter den Füßen, nicht unter den Flammen', () => {
  const m = lies('data/hero-animations/andras-the-human-weapon.json'), [[cx, , b]] = daten['hero:andras-the-human-weapon'].teile;
  assert.ok(Math.abs(cx - m.faceX) <= 2 && b < (m.frameWidth - m.padLeft - m.padRight) * 0.45);
});

test('Zeichner: Kasten umschließt alle Pixel, der Hub verkleinert, gleicher Stand malt nicht neu', () => {
  const ctxWelt = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(W, 'public', 'app-figur-schatten.jsx'), 'utf8'), ctxWelt);
  const P = ctxWelt.window.ppFigurSchatten;
  for (const { schluessel } of figuren) {
    const e = daten[schluessel], k = P.kasten(e);
    assert.equal(!k, !e.teile.length);
    if (!k) continue;
    for (const t of e.teile) P.ellipse(t, !!e.schwebt, 1, (x, y) => assert.ok(x >= k.x0 && y >= k.y0 && x < k.x0 + k.w && y < k.y0 + k.h, schluessel));
  }
  let n = 0, loeschungen = 0;
  const cv = { width: 40, height: 12, getContext: () => ({ clearRect() { loeschungen++; n = 0; }, fillRect() { n++; } }) };
  const sch = { teile: [[20, 6, 40, 11]], hub: '03' };
  P.male(cv, sch, P.stufe(sch, 0)); const voll = n;
  P.male(cv, sch, 0); assert.equal(loeschungen, 1);
  P.male(cv, sch, P.stufe(sch, 1)); assert.ok(n > 0 && n < voll);
  P.male(cv, sch, 0, 0.3); assert.ok(n > 0 && n < voll * 0.4);
});
