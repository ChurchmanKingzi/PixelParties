'use strict';
// Malkasten für Vorschaubilder: große Figuren als echte Pixelart in EINEM Raster (384×216, also 5×5 Bildpunkte je Zelle bei 1920×1080).
// Eine Form ist eine Abstandsfunktion d(x, y) (< 0 = innen); `koerper` macht daraus eine beleuchtete, runde Fläche in den Stufen einer Farbrampe mit schmalem Raster zwischen den Stufen.
const GW = 384, GH = 216;
const Ma = {
  ebene: () => new Array(GW * GH).fill(null),
  punkt(L, x, y, f) { x = Math.round(x); y = Math.round(y); if (f && x >= 0 && y >= 0 && x < GW && y < GH) L[y * GW + x] = f; },
  // ── Formen ──
  ell: (cx, cy, rx, ry, w = 0) => { const c = Math.cos(w), s = Math.sin(w); return (x, y) => { const X = (x - cx) * c + (y - cy) * s, Y = -(x - cx) * s + (y - cy) * c; const a = Math.hypot(X / rx, Y / ry), b = Math.hypot(X / (rx * rx), Y / (ry * ry)); return b < 1e-6 ? -Math.min(rx, ry) : Math.max(-Math.min(rx, ry), a * (a - 1) / b); }; },
  kap: (ax, ay, bx, by, r, r2 = r) => (x, y) => { const vx = bx - ax, vy = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy || 1))); return Math.hypot(x - ax - vx * u, y - ay - vy * u) - (r + (r2 - r) * u); },
  viel: (p) => (x, y) => { let d = 1e9, inn = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, ay] = p[i], [bx, by] = p[j], ex = bx - ax, ey = by - ay, u = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1))); d = Math.min(d, Math.hypot(x - ax - ex * u, y - ay - ey * u)); if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inn = !inn; } return inn ? -d : d; },
  kasten: (cx, cy, w, h, r) => (x, y) => { const a = Math.abs(x - cx) - w / 2 + r, b = Math.abs(y - cy) - h / 2 + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r; },
  bund: (k, ...f) => (x, y) => { let d = f[0](x, y); for (let i = 1; i < f.length; i++) { const e = f[i](x, y); if (!k) { d = Math.min(d, e); continue; } const h = Math.max(0, Math.min(1, .5 + .5 * (e - d) / k)); d = e + (d - e) * h - k * h * (1 - h); } return d; },
  ohne: (a, b) => (x, y) => Math.max(a(x, y), -b(x, y)), schnitt: (a, b) => (x, y) => Math.max(a(x, y), b(x, y)), dick: (a, r) => (x, y) => a(x, y) - r,
  bogen: (p, r, r2 = r) => { const q = []; for (let i = 0; i <= 24; i++) { const t = i / 24, u = 1 - t; q.push([u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0], u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1]]); } const s = []; for (let i = 0; i < 24; i++) s.push(Ma.kap(q[i][0], q[i][1], q[i + 1][0], q[i + 1][1], r + (r2 - r) * i / 24, r + (r2 - r) * (i + 1) / 24)); const f = (x, y) => { let d = 1e9; for (const g of s) d = Math.min(d, g(x, y)); return d; }; f.punkte = q; return f; },
  // ── Farbe: v 0 (hell) … 1 (dunkel) auf der Rampe; nur ein schmaler Streifen je Stufe ist gerastert, der Rest bleibt Fläche ──
  stufe(r, v, x, y, band = .34) { const q = Math.max(0, Math.min(.9999, v)) * r.length, i = Math.floor(q), f = q - i, b = (BAY[(y & 3) * 2 % 8 * 8 + (x & 3) * 2 % 8] + .5) / 64; return r[Math.min(r.length - 1, f > 1 - band && (f - 1 + band) / band > b ? i + 1 : i)]; },
  // ── Flächen ──
  fuelle(L, d, f) { for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (d(x, y) < -.3) { const c = typeof f === 'function' ? f(x, y, d(x, y)) : f; if (c) L[y * GW + x] = c; } },
  // runder Körper: R = Tiefe, ab der die Fläche flach ist; licht = Richtung; plus(x, y, v, z) verschiebt die Helligkeit; rand = Randfarbe mit Dicke
  koerper(L, d, r, { R: tief = 40, licht = [-.5, -.72, .48], hell = .5, spanne = .62, plus = null, rand = null, dicke = 2, band } = {}) {
    const n = Math.hypot(...licht); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const e = d(x, y); if (e > -.3) continue; if (rand && e > -dicke) { L[y * GW + x] = rand; continue; }
      const gx = d(x + 1, y) - d(x - 1, y), gy = d(x, y + 1) - d(x, y - 1), g = Math.hypot(gx, gy) || 1, t = Math.max(0, 1 + (e + (rand ? dicke : 0)) / tief), z = Math.sqrt(Math.max(0, 1 - t * t)), l = (gx / g * t * licht[0] + gy / g * t * licht[1] + z * licht[2]) / n; let v = hell - l * spanne; if (plus) v = plus(x, y, v, -e); L[y * GW + x] = Ma.stufe(r, v, x, y, band); } },
  // ── Ebenen verbinden ──
  auf(Z, L) { for (let i = 0; i < L.length; i++) if (L[i]) Z[i] = L[i]; },
  // Umriss: alles im Abstand bis r um die belegten Zellen
  umriss(L, r, f) { const Q = Ma.ebene(), o = []; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b <= r * r + 1) o.push([a, b]); for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (L[y * GW + x]) for (const [a, b] of o) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < GW && Y < GH) Q[Y * GW + X] = f; } return Q; },
  mitRand(Z, L, ...paare) { let s = 0; const U = []; for (const [r, f] of paare) { s += r; U.unshift(Ma.umriss(L, s, f)); } for (const u of U) Ma.auf(Z, u); Ma.auf(Z, L); },
  // ── Schrift: Buchstaben der Spielschrift, k Zellen je Schriftpixel, mit Verlauf in harten Stufen, Lichtkante und Block nach unten ──
  wort(Z, str, x, y, k, { r, kante = '#000000', weiss = '#ffffff', tiefe = 4, rand = 3, aussen = 0, tanz = [], seite = null, al = 0 } = {}) {
    const L = Ma.ebene(), T_ = Ma.ebene(); let X = x - Math.round(al * (mask(str).w * k)), i = 0; for (const ch of str) { const g = glyph(ch), dy = tanz[i++ % (tanz.length || 1)] || 0, S = new Set(g.m.map(([a, b]) => a + ',' + b)); for (const [a, b] of g.m) for (let u = 0; u < k; u++) for (let v = 0; v < k; v++) { const px = X + a * k + u, py = y + (b - 3) * k + v + dy, o = !S.has(a + ',' + (b - 1)), li = !S.has((a - 1) + ',' + b), e = Math.max(1, Math.round(k / 5)); Ma.punkt(L, px, py, o && v < e || li && u < e ? weiss : Ma.stufe(r, ((b - 3) * k + v) / (7 * k), px, py, .4)); for (let t = 1; t <= tiefe; t++) Ma.punkt(T_, px, py + t, seite || r[r.length - 1]); } X += (g.w + 1) * k; }
    Ma.auf(T_, L); if (aussen) Ma.auf(Z, Ma.umriss(T_, rand + aussen, weiss)); Ma.auf(Z, Ma.umriss(T_, rand, kante)); Ma.auf(Z, T_); return X - k; },
  // Zackenstern (Funke, Einschlag)
  stern(L, cx, cy, r, n, f, { innen = .42, w = 0, wild = 0 } = {}) { const p = []; for (let i = 0; i < n * 2; i++) { const a = w + i / n * Math.PI, q = i & 1 ? r * innen : r * (1 - (wild ? R() * wild : 0)); p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); } Ma.fuelle(L, Ma.viel(p), f); },
  // auf eine Leinwand in voller Auflösung bringen
  zeige(c, Z) { const k = document.createElement('canvas'); k.width = GW; k.height = GH; const x = k.getContext('2d'); for (let i = 0; i < Z.length; i++) if (Z[i]) { x.fillStyle = Z[i]; x.fillRect(i % GW, Math.floor(i / GW), 1, 1); } c.imageSmoothingEnabled = false; c.drawImage(k, 0, 0, 1920, 1080); },
};
