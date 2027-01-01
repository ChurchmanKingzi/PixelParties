// ARENA (Arbeitstitel), Anzeige: Figuren samt Jetpack-Flammen und Schatten, Effekte. Alles in ganzen Pixeln und Palettenfarben, Durchscheinendes nur als Bayer-Raster.
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dicht = (x, y, n) => B4[(y & 3) * 4 + (x & 3)] < n;
/** blaetter: Name → {bild, m} (monia-w, fx-stern …). */
export class Bild {
  constructor(g, blaetter) { this.g = g; this.b = blaetter; this.tonlager = {}; }
  zelle(q, r, k, x, y, bild = q.bild) { const { frameWidth: w, frameHeight: h } = q.m; this.g.drawImage(bild, k * w, r * h, w, h, Math.round(x), Math.round(y), w, h); }
  /** Gerasterte einfarbige Fassung eines Blatts (Nachbilder des Dashs). */
  ton(name, farbe, n) {
    const k = name + farbe + n; if (this.tonlager[k]) return this.tonlager[k];
    const q = this.b[name].bild, c = document.createElement('canvas'); c.width = q.width; c.height = q.height; const g = c.getContext('2d'); g.drawImage(q, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), f = [1, 3, 5].map(i => parseInt(farbe.slice(i, i + 2), 16));
    for (let i = 0, p = 0; i < d.data.length; i += 4, p++) { if (d.data[i + 3] && dicht(p % c.width, Math.floor(p / c.width), n)) { d.data[i] = f[0]; d.data[i + 1] = f[1]; d.data[i + 2] = f[2]; } else d.data[i + 3] = 0; }
    g.putImageData(d, 0, 0); return this.tonlager[k] = c;
  }
  ellipse(x, y, rx, ry, farbe, n = 16, ring = 0) {
    const g = this.g; g.fillStyle = farbe; x = Math.round(x); y = Math.round(y);
    for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(rx); i <= rx; i++) { const d = Math.hypot(i / rx, j / ry); if (d <= 1 && d >= ring && dicht(x + i, y + j, n)) g.fillRect(x + i, y + j, 1, 1); }
  }
  schatten(f) { const h = f.hoehe + Math.max(0, f.z), lang = f.anim === 'ko' && f.seit > .3 || f.anim === 'schleudern' && f.teil !== 'an', r = Math.max(5, (lang ? 13 : 9) - h * .14); this.ellipse(f.x, f.y, r, r * .42, '#08060c', h > 20 ? 6 : 9); this.ellipse(f.x, f.y, r * .6, r * .26, '#08060c', h > 20 ? 9 : 13); }
  flammen(f, x, y, bild) {
    const m = f.blatt, s = m.schub && m.schub[bild]; if (!s) return; const q = this.b['monia-flamme'];
    m.duesen[f.reihe][bild].forEach(([dx, dy, w], i) => this.zelle(q, (s - 1) * 16 + w, (Math.floor(f.uhr * 20) + i * 5) % 16, x + dx - 36, y + dy - 36));
  }
  figur(f, kampf) {
    const q = this.b[f.id + '-' + f.anim], [fx, fy] = q.m.fuss, hinten = f.blick >= 5; let x = Math.round(f.x) - fx, y = Math.round(f.y - f.hoehe - f.z) - fy;
    if (f.anim === 'wackeln' && f.teil === 'schleife') x += Math.floor(f.uhr * 30) % 2 ? 1 : -1;             // Beben in den Knochen
    if (f.anim === 'a' && f.id === 'bartas' && f.teil === 'schleife') x += Math.floor(f.uhr * 30) % 2;
    const aura = f.id === 'bartas' && f.anim === 'a' && f.teil === 'schleife';
    if (aura) { const a = this.b['fx-aura'], k = Math.floor(f.uhr * 14) % a.m.frames; this.zelle(a, 0, k, f.x - a.m.anker[0], f.y - a.m.anker[1] + 4); }
    if (!hinten) this.flammen(f, x, y, f.bild); this.zelle(q, f.reihe, f.bild, x, y); if (hinten) this.flammen(f, x, y, f.bild);
    if (f.anim === 'wackeln') this.sternchen(f, x + 32, y + 14);
  }
  sternchen(f, x, y) {                                 // drei schattierte Sternchen kreisen flach um den Kopf
    const M = ['..h..', '.hgo.', 'hgggo', '.ggo.', '.o.o.'], F = { h: '#ffffff', g: '#fff196', o: '#e0a33e' }, g = this.g;
    for (let i = 0; i < 3; i++) { const w = f.uhr * 5 + i * Math.PI * 2 / 3, px = Math.round(x + Math.cos(w) * 12) - 2, py = Math.round(y + Math.sin(w) * 4) - 2; M.forEach((z, j) => [...z].forEach((c, k) => { if (F[c]) { g.fillStyle = F[c]; g.fillRect(px + k, py + j, 1, 1); } })); }
  }
  effekt(e) {
    const g = this.g, q = this.b['fx-' + e.art];
    if (q) { const k = Math.floor(e.t * 1000 / q.m.frameMs); if (k >= q.m.frames) { e.weg = true; return; } this.zelle(q, 0, k, e.x - q.m.anker[0], e.y - e.z - q.m.anker[1]); return; }
    if (e.art === 'geist') { if (e.t > .2) { e.weg = true; return; } const n = e.f.id + '-s', b = this.b[n], [fx, fy] = b.m.fuss; this.zelle(b, e.reihe, e.bild, e.x - fx, e.y - e.hoehe - fy, this.ton(n, e.t < .09 ? '#7fd4ff' : '#3b6fd6', e.t < .09 ? 8 : 4)); }
    if (e.art === 'brand') { if (e.t > 4) { e.weg = true; return; } const n = Math.round((1 - e.t / 4) * 9); this.ellipse(e.x, e.y, e.r, e.r * .5, '#1a1a2e', n); this.ellipse(e.x, e.y, e.r * .62, e.r * .3, '#08060c', n + 2); }
    if (e.art === 'staub') { const d = e.gross ? .4 : .26; if (e.t > d) { e.weg = true; return; } const p = e.t / d, n = Math.round((1 - p) * 14); for (const s of e.gross ? [-1, 0, 1] : [0]) { const r = (e.gross ? 4 : 2) + p * 2; this.ellipse(e.x + s * (5 + p * 9), e.y - p * 3, r, r * .7, '#8a7f74', n); this.ellipse(e.x + s * (5 + p * 9) - 1, e.y - p * 3 - 1, r * .6, r * .4, '#c9bda9', n); } }
    if (e.art === 'ring') {                            // Luftringe in der Spur des Sterns, quer zur Flugrichtung
      if (e.t > .22) { e.weg = true; return; } const p = e.t / .22, a = [0, 1, 2, 3, 0, 1, 2, 3][e.blick], r = 2 + p * 4; this.ellipse(e.x, e.y - e.z, a === 0 ? r * .45 : a === 2 ? r : r * .8, a === 2 ? r * .45 : a === 0 ? r : r * .8, p < .4 ? '#ffffff' : '#a9d9f2', Math.round((1 - p) * 15) + 1, .62);
    }
    if (e.art === 'brocken') {                         // Steinbrocken hüpfen aus dem Beben
      if (e.t > .7) { e.weg = true; return; } for (let i = 0; i < 9; i++) { const w = i * 2.4, r = 10 + (i * 17 % 31), h = Math.max(0, Math.sin(Math.min(1, e.t / (.45 + (i % 3) * .1)) * Math.PI) * (9 + i * 7 % 13)), x = Math.round(e.x + Math.cos(w) * r * (1 + e.t * .6)), y = Math.round(e.y + Math.sin(w) * r * .5 - h), s = 2 + i % 2; g.fillStyle = '#08060c'; g.fillRect(x - 1, y - 1, s + 2, s + 2); g.fillStyle = '#5b5562'; g.fillRect(x, y, s, s); g.fillStyle = '#a79f96'; g.fillRect(x, y, s - 1, 1); g.fillRect(x, y, 1, s - 1); }
    }
  }
  kampf(k) {
    const boden = k.fx.filter(e => e.ebene === 0), mitte = k.fx.filter(e => e.ebene === 1), oben = k.fx.filter(e => e.ebene === 2);
    boden.forEach(e => this.effekt(e));
    for (const x of k.kreuze) { const q = this.b['fx-kreuz'], rest = x.zuender - x.t, tempo = rest < .35 ? 30 : 11; if (x.t < .1) { this.ellipse(x.x, x.y, 12 - x.t * 60, 6 - x.t * 30, '#ffffff', 12); continue; } this.zelle(q, 0, Math.floor(x.t * tempo) % q.m.frames, x.x - 16, x.y - 12); }
    k.figuren.forEach(f => this.schatten(f)); for (const s of k.sterne) this.ellipse(s.x, s.y, 5, 2, '#08060c', 8);
    const L = [...mitte.map(e => [e.art === 'geist' || e.art === 'ring' ? e.y - 2 : e.y, () => this.effekt(e)]), ...k.figuren.map(f => [f.y, () => this.figur(f, k)]), ...k.sterne.map(s => [s.y, () => { const q = this.b['fx-stern']; this.zelle(q, 0, Math.floor(s.t * 22) % q.m.frames, s.x - 10, s.y - s.z - 10); }])];
    L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]()); oben.forEach(e => this.effekt(e)); k.fx = k.fx.filter(e => !e.weg);
  }
}
