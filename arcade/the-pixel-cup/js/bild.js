// THE PIXEL CUP, Anzeige: Figuren samt Jetpack-Flammen und Schatten, Effekte. Alles in ganzen Pixeln und Palettenfarben, Durchscheinendes nur als Bayer-Raster.
import { ERSATZ } from './helden.js';
import { text } from '../../shared/schrift.js';
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const dicht = (x, y, n) => B4[(y & 3) * 4 + (x & 3)] < n;
/** blaetter: Name → {bild, m} (monia-w, fx-stern …). */
export class Bild {
  constructor(g, blaetter) { this.g = g; this.b = blaetter; this.tonlager = {}; this.feuer = new Map(); this.glut = {}; }
  /** Blatt in den Ersatzfarben des Spiegelkampfs (ERSATZ in helden.js). */
  ersatz(name) {
    const k = name + '|ersatz'; if (this.tonlager[k]) return this.tonlager[k];
    const q = this.b[name].bild, c = document.createElement('canvas'); c.width = q.width; c.height = q.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(q, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), z = d.data;
    const T = new Map(Object.entries(ERSATZ[name.split('-')[0]]).map(([a, b]) => [parseInt(a, 16), parseInt(b.slice(1), 16)]));
    for (let i = 0; i < z.length; i += 4) if (z[i + 3]) { const n = T.get(z[i] << 16 | z[i + 1] << 8 | z[i + 2]); if (n !== undefined) { z[i] = n >> 16; z[i + 1] = n >> 8 & 255; z[i + 2] = n & 255; } }
    g.putImageData(d, 0, 0); return this.tonlager[k] = c;
  }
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
  /** Ring am Boden: wer ist wer? */
  ring(f, farbe) { this.ellipse(f.x, f.y, 13, 6, '#08060c', 16, .78); this.ellipse(f.x, f.y, 12, 5, farbe, 16, .8); }
  /** Eine Flamme: seite 0 links, 1 rechts; k = Bild, s = Stärke 1–3 (nur Länge und Breite, nie andere Farben), w = Strahl in Sechzehnteln, n = Neigung der Düsenkante in
   *  Grad, bx/by = halber Pixel der Kantenmitte, ab = erste Zeile (negativ: hinter dem Ausleger). Jede Spalte beginnt an der Kante, auch wenn der Strahl schräg dazu steht. */
  flamme(seite, k, s, w, n, bx, by, ab, neu) {
    const id = [seite, k, s, w, n, bx, by, ab, neu ? 1 : 0].join(); let c = this.feuer.get(id); if (c) return c;
    const q = this.b['monia-flamme'], { frameWidth: B, frameHeight: H, mitte } = q.m; const art = neu ? 1 : 0; if (!this.glut[art]) { const t = document.createElement('canvas'); t.width = q.bild.width; t.height = q.bild.height; const g = t.getContext('2d'); g.drawImage(neu ? this.ersatz('monia-flamme') : q.bild, 0, 0); this.glut[art] = g.getImageData(0, 0, t.width, t.height); }
    const a = w * Math.PI / 8, dx = Math.cos(a), dy = Math.sin(a), lang = [0, .6, 1, 1.5][s], R = 34, auf = dy < -.2 && Math.abs(n) < 50;      // auf: Strahl nach oben, er tritt über dem Ausleger aus
    let tx = Math.cos(n * Math.PI / 180), ty = Math.sin(n * Math.PI / 180), det = dx * ty - dy * tx;
    if (Math.abs(det) < .5) { tx = Math.abs(dy); ty = dy > 0 ? -dx : dx; if (!tx) ty = 1; det = dx * ty - dy * tx; }      // Strahl längs der Kante: quer dazu ansetzen
    const breit = [0, .8, 1, 1][s] * Math.min(1.3, 1 / Math.abs(det));      // schräg zur Kante würde er sonst dünner
    c = document.createElement('canvas'); c.width = c.height = 2 * R; const g = c.getContext('2d'), z = g.createImageData(2 * R, 2 * R), d = this.glut[art];
    for (let y = 0; y < 2 * R; y++) for (let x = 0; x < 2 * R; x++) {
      const u = x - R - bx, v = y - R - by, t = (u * ty - v * tx) / det, j = Math.round((dx * v - dy * u) / det / breit + mitte[seite]), i = Math.round((auf ? t - 2 : t) / lang); if (t < (auf ? .5 : ab) || i >= H || j < 0 || j >= B || (t < -.5 && (j < 1 || j > 7))) continue;
      const p = ((seite * H + Math.max(0, i)) * d.width + k * B + j) * 4, o = (y * 2 * R + x) * 4; if (d.data[p + 3]) { z.data[o] = d.data[p]; z.data[o + 1] = d.data[p + 1]; z.data[o + 2] = d.data[p + 2]; z.data[o + 3] = 255; }
    }
    g.putImageData(z, 0, 0); if (this.feuer.size > 1500) this.feuer.clear(); this.feuer.set(id, c); return c;
  }
  /** vorn: nur der Teil ab der Kante (Rückansichten, das Feuer liegt dort vor den Beinen); sonst reicht die Flamme bis hinter den Ausleger, den die Figur danach überdeckt. */
  flammen(f, x, y, bild, vorn) {
    const m = f.blatt, s = m.schub && m.schub[bild]; if (!s) return; const D = m.duesen[f.reihe][bild];
    D.forEach(([dx, dy, w, n], i) => { if (vorn && (w < 1 || w > 7)) return; const seite = D.length > 1 ? (dx > D[1 - i][0] ? 1 : 0) : dx > 32 ? 1 : 0, c = this.flamme(seite, (Math.floor(f.uhr * 20) + i * 5) % 16, s, w, n, dx % 1, dy % 1, vorn ? -.49 : -2.5, f.ersatz); this.g.drawImage(c, x + Math.floor(dx) - 34, y + Math.floor(dy) - 34); });
  }
  figur(f, kampf) {
    const q = this.b[f.id + '-' + f.anim], [fx, fy] = q.m.fuss, hinten = f.blick >= 5; let x = Math.round(f.x) - fx, y = Math.round(f.y - f.hoehe - f.z) - fy;
    if (f.anim === 'wackeln' && f.teil === 'schleife') x += Math.floor(f.uhr * 30) % 2 ? 1 : -1;             // Beben in den Knochen
    if (f.anim === 'a' && f.id === 'bartas' && f.teil === 'schleife') x += Math.floor(f.uhr * 30) % 2;
    const aura = f.id === 'bartas' && f.anim === 'a' && f.teil === 'schleife';
    if (aura) { const a = this.b['fx-aura'], k = Math.floor(f.uhr * 14) % a.m.frames; this.zelle(a, 0, k, f.x - a.m.anker[0], f.y - a.m.anker[1] + 4); }
    this.flammen(f, x, y, f.bild); this.zelle(q, f.reihe, f.bild, x, y, f.ersatz ? this.ersatz(f.id + '-' + f.anim) : q.bild); if (hinten) this.flammen(f, x, y, f.bild, true);
    if (f.blitz > 0) this.zelle(q, f.reihe, f.bild, x, y, this.ton(f.id + '-' + f.anim, '#ffffff', 16)); else if (f.schutz > 0 && Math.floor(f.uhr * 15) % 2) this.zelle(q, f.reihe, f.bild, x, y, this.ton(f.id + '-' + f.anim, '#ffffff', 7));      // Treffer; kurz geschützt nach dem Aufstehen
    if (f.anim === 'wackeln') this.sternchen(f, x + 32, y + 14);
  }
  sternchen(f, x, y) {                                 // drei schattierte Sternchen kreisen flach um den Kopf
    const M = ['..h..', '.hgo.', 'hgggo', '.ggo.', '.o.o.'], F = { h: '#ffffff', g: '#fff196', o: '#e0a33e' }, g = this.g;
    for (let i = 0; i < 3; i++) { const w = f.uhr * 5 + i * Math.PI * 2 / 3, px = Math.round(x + Math.cos(w) * 12) - 2, py = Math.round(y + Math.sin(w) * 4) - 2; M.forEach((z, j) => [...z].forEach((c, k) => { if (F[c]) { g.fillStyle = F[c]; g.fillRect(px + k, py + j, 1, 1); } })); }
  }
  effekt(e) {
    if (e.art === 'zahl') { if (e.t > .8) { e.weg = true; return; } const h = Math.round(e.t < .12 ? e.t * 70 : 8 + e.t * 6); if (e.t < .6 || Math.floor(e.t * 30) % 2) text(this.g, String(e.n), e.x, e.y - e.z - h, { an: 'm', gross: e.gross ? 2 : 1, farbe: e.gross ? ['#fff196', '#f9ac20', '#ee6428'] : ['#ffffff', '#f7e0b5'], kontur: '#270d0c' }); return; }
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
    k.figuren.forEach((f, i) => { this.schatten(f); if (k.ringe && f.anim !== 'ko') this.ring(f, k.ringe[i]); }); for (const s of k.sterne) this.ellipse(s.x, s.y, 5, 2, '#08060c', 8);
    const L = [...mitte.map(e => [e.art === 'geist' || e.art === 'ring' ? e.y - 2 : e.y, () => this.effekt(e)]), ...k.figuren.map(f => [f.y, () => this.figur(f, k)]), ...k.sterne.map(s => [s.y, () => { const q = this.b['fx-stern']; this.zelle(q, 0, Math.floor(s.t * 22) % q.m.frames, s.x - 10, s.y - s.z - 10); }])];
    L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]()); oben.forEach(e => this.effekt(e)); k.fx = k.fx.filter(e => !e.weg);
  }
}
