// THE PIXEL CUP, Anzeige: Idas Feuer. Ein Flammen-Shader nach dem Vorbild ihrer Hero-Idle (`fire_aura` in scripts/hero-animations/motive.py, Zeile für Zeile dieselbe Rechnung): Um eine beliebige Form lodern
// Zungen gerade nach oben, an Ort und Stelle, streng geordnet von innen fast weiß über Gelb und Orange zum geschlossenen roten Saum; darüber lösen sich Funken. `staerke` regelt die Länge der Zungen:
// 1 = genau wie in der Hero-Idle, kleiner = die ersten Flämmchen. So brennt sie in JEDER Haltung, und mit demselben Shader entstehen Feuerbälle, Bodenfeuer, brennende Faust und die Lawine in beliebiger Größe.
// Die vier Farben stehen in ida-idle.json (`flammen`). Gerechnet wird je Form, Flammenbild und Stärke nur einmal (Lager mit Obergrenze).
import { glut } from './ida.js';
const N = 48, W = Math.PI * 2, KOPF = 24, MAL = .09;      // Bilder je Umlauf; Platz über der Zelle; Sekunden je Flammenbild (wie die Hero-Idle)
const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
/** Wo ihre Faust (D) bzw. ihre klatschenden Hände (S) sind, je Ansicht r0…r7, in der Zelle (tools/figuren.py). */
const spiegel = (L) => { const [s, sw, w, nw, n] = L, m = ([x, y]) => [63 - x, y]; return [m(w), m(sw), s, sw, w, nw, n, m(nw)]; }, FAUST = { d: spiegel([[38, 39], [21, 40], [20, 34], [20, 28], [30, 19]]), s: spiegel([[32, 36], [22, 36], [22, 33], [20, 28], [32, 27]]) };

export class Lohe {
  constructor(blaetter) { this.b = blaetter; this.lager = new Map(); this.masken = new Map(); this.rollt = new WeakMap(); }
  get farben() { return this.f || (this.f = this.b['ida-idle'].m.flammen.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)))); }
  /** Zungenlänge an der Stelle x (in den Maßen der Hero-Idle): Gipfel und Täler, die lodern, aber nicht seitwärts wandern. */
  laenge(x, i) {
    const w = W * i / N, L = (q) => { let g = 0; for (let k = Math.floor((q - 6) / 3.4); k <= (q + 6) / 3.4; k++) { const c = k * 3.4 + .7 * Math.sin(9 * w + 1.3 * k), h = 1 + .45 * Math.sin(6 * w + 2.3 * k) + .25 * Math.sin(13 * w + .7 * k); g = Math.max(g, h * Math.max(0, 1 - Math.abs(q - c) / 1.9)); } return 3 + 3.6 * g + .3 * Math.sin(.9 * q) * Math.sin(5 * w); };
    return (L(x - 1) + 6 * L(x) + L(x + 1)) / 8;
  }
  /** Der Shader. maske: Uint8Array w × h (1 = die Form). Zeichnet die Flammen in ImageData-Bytes p. (ox, oy) = Ursprung der Hero-Idle in dieser Fläche; unten > 0: die Flammen umhüllen die Form auch nach unten, so lang. */
  brenne(p, maske, w, h, i, staerke, ox, oy, unten = 0) {
    const F = this.farben, unter = new Int16Array(w * h).fill(9999), ueber = unten ? new Int16Array(w * h).fill(9999) : null, L = new Float32Array(w), fest = new Uint8Array(w * h), oben = new Int16Array(w).fill(9999), setze = (o, c) => { const q = o * 4; p[q] = c[0]; p[q + 1] = c[1]; p[q + 2] = c[2]; p[q + 3] = 255; };
    for (let x = 0; x < w; x++) { let d = 9999; for (let y = h - 1; y >= 0; y--) { d = maske[y * w + x] ? 0 : d + 1; unter[y * w + x] = Math.min(9999, d); } if (ueber) { d = 9999; for (let y = 0; y < h; y++) { d = maske[y * w + x] ? 0 : d + 1; ueber[y * w + x] = Math.min(9999, d); } } L[x] = this.laenge(x - ox, i) * staerke; }
    const breit = unten ? 4 : 3; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = y * w + x; if (maske[o]) continue; let r = 99; for (let d = -breit; d <= breit; d++) { const q = x + d; if (q < 0 || q >= w) continue; const u = unter[y * w + q]; if (u < 9000) r = Math.min(r, Math.hypot(d * 1.5, u * .55) / L[x]); if (ueber) { const v = ueber[y * w + q]; if (v < 9000) r = Math.min(r, Math.hypot(d * 1.3, v * .6) / unten); } }
      if (r >= 1) continue; setze(o, F[r < .28 ? 3 : r < .52 ? 2 : r < .78 ? 1 : 0]); fest[o] = 1; if (y < oben[x]) oben[x] = y;
    }
    const k1 = W * 8 / N; for (let x = 1; x < w - 1; x++) { if (oben[x] > 9000) continue; const ph = 1.6 * Math.sin(.7 * (x - ox)) + .9 * Math.sin(1.9 * (x - ox) + .5); for (let y = Math.max(1, oben[x] - 6); y < oben[x] - 1; y++) { const o = y * w + x; if (p[o * 4 + 3] || maske[o] || Math.sin(k1 * (y - oy + i) + ph) <= .93) continue; let nah = false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) nah = nah || fest[(y + a) * w + x + b]; if (!nah) setze(o, F[oben[x] - y > 2 ? 0 : 1]); } }      // Funken lösen sich über den Spitzen
  }
  /** Aus dem Lager oder neu: mal(Bytes) füllt ein Bild w × h. */
  hole(k, w, h, mal) {
    let c = this.lager.get(k); if (c) { this.lager.delete(k); this.lager.set(k, c); return c; } if (this.lager.size > 700) for (const alt of this.lager.keys()) { this.lager.delete(alt); if (this.lager.size < 600) break; }
    c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), d = g.createImageData(w, h); mal(d.data); g.putImageData(d, 0, 0); this.lager.set(k, c); return c;
  }
  /** Die Umrisse eines Bilds aus einem Figurenblatt, mit Platz nach oben. */
  umriss(name, reihe, bild) {
    const k = name + reihe + '|' + bild; let m = this.masken.get(k); if (m) return m; const c = this.probe || (this.probe = document.createElement('canvas')); c.width = c.height = 64; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(this.b[name].bild, bild * 64, reihe * 64, 64, 64, 0, 0, 64, 64);
    const d = g.getImageData(0, 0, 64, 64).data; m = new Uint8Array(64 * (64 + KOPF)); for (let o = 0; o < 4096; o++) if (d[o * 4 + 3]) m[o + KOPF * 64] = 1; if (this.masken.size > 900) this.masken.clear(); this.masken.set(k, m); return m;
  }
  /** Die Aura der Figur, hinter ihr zu malen: wächst mit ihrer Glut, bei voller Glut ist es die der Hero-Idle. (x, y) = linke obere Ecke der Zelle. */
  aura(g, f, x, y, reihe) {
    const s = Math.round(glut(f) * 14); if (!s) return; const name = f.look + '-' + f.anim, i = f.anim === 'idle' ? f.bild % N : Math.floor(f.uhr / MAL) % N;
    g.drawImage(this.hole(['a', name, reihe, f.bild, i, s].join(), 64, 64 + KOPF, p => this.brenne(p, this.umriss(name, reihe, f.bild), 64, 64 + KOPF, i, .16 + s / 14 * .84, 16, 10 + KOPF)), x, y - KOPF);
    const n = Math.round(s / 14 * 7); for (let e = 0; e < n; e++) { const t = f.uhr * (.7 + hash(e) * .5) + hash(e + 9), p = t % 1, z = Math.floor(t) * 7 + e, px = Math.round(x + 19 + hash(z) * 26 + Math.sin(p * 7 + e) * 1.5), py = Math.round(y + 40 - p * (26 + hash(z + 3) * 14)); const c = this.farben[3 - Math.min(3, Math.floor(p * 4))]; g.fillStyle = `rgb(${c})`; if (p < .9) g.fillRect(px, py, 1, 1); }      // aufsteigende Glut wie in der Hero-Idle
  }
  /** Ein Feuerball um (x, y): r = Kern in Pixeln, zeit in Sekunden, phase gegen Gleichtakt. */
  ball(g, x, y, r, zeit, phase = 0, staerke = .5 + r * .07) {
    r = Math.max(1, Math.round(r)); const i = (Math.floor(zeit / MAL * 1.6) + phase) % N, s = Math.round(staerke * 12), rand = Math.round(3 + r * .2), w = 2 * (r + 7) + 1, oben = r + Math.ceil(staerke * 13) + 7, h = oben + r + 6;
    g.drawImage(this.hole(['b', r, i, s].join(), w, h, p => { const m = new Uint8Array(w * h), F = this.farben, cx = r + 7, cy = oben; for (let j = 0; j < h; j++) for (let q = 0; q < w; q++) { const d = Math.hypot(q - cx, j - cy); if (d > r + .3) continue; m[j * w + q] = 1; const c = F[Math.sin(q * .9 + i * .8) + Math.sin(j * .8 - i * 1.05 + q * .35) > 1.25 ? 2 : 3], o = (j * w + q) * 4; p[o] = c[0]; p[o + 1] = c[1]; p[o + 2] = c[2]; p[o + 3] = 255; } this.brenne(p, m, w, h, i, s / 12, 0, 0, rand); }), Math.round(x) - r - 7, Math.round(y) - oben);
  }
  /** Eine brennende Stelle am Boden; gegen Ende wird sie kleiner und geht aus. */
  boden(g, q) {
    const an = Math.min(1, q.t / .15) * Math.min(1, (q.leben - q.t) / .7), r = Math.max(2, Math.round(q.r * .78 * (.5 + .5 * an))), s = Math.max(2, Math.round((.62 + q.r * .07) * an * 10)), i = (Math.floor(q.t / MAL) + q.phase) % N, w = 2 * r + 9, oben = Math.ceil(s * 1.5) + 8, h = oben + 5, ry = Math.max(1, r * .28);
    g.drawImage(this.hole(['f', r, i, s].join(), w, h, p => { const m = new Uint8Array(w * h), F = this.farben; for (let j = 0; j < h; j++) for (let x = 0; x < w; x++) { const d = Math.hypot((x - r - 4) / r, (j - oben) / ry); if (d > 1) continue; const o = j * w + x, c = F[Math.sin(x * .8 + i * .7) + Math.sin(j * 1.3 + x * .3 - i * .5) > 1.3 ? 2 : 3]; m[o] = 1; p[o * 4] = c[0]; p[o * 4 + 1] = c[1]; p[o * 4 + 2] = c[2]; p[o * 4 + 3] = 255; } this.brenne(p, m, w, h, i, s / 10, 0, 0, 1.6); }), Math.round(q.x) - r - 4, Math.round(q.y) - oben);
  }
  /** Die Lawine als Stücke [y, malen], damit Figuren davor und dahinter stehen können; neu gerechnet wird nur je Flammenbild, dazwischen rollt das fertige Bild weiter. Eine Reihe Buckel quer zur Rollrichtung, zu einer Masse verschmolzen, über die das Feuer nach vorn überschlägt. */
  lawine(g, l) {
    const i = Math.floor(l.t / MAL * 1.5); let b = this.rollt.get(l); if (!b) this.rollt.set(l, b = { i: -1, F: [], S: [] }); if (b.i !== i) { b.i = i; b.x = l.x; b.y = l.y; b.S = this._buckel(l).map((G, n) => this._stueck(l, G, b.F[n] || (b.F[n] = document.createElement('canvas')))); }
    const dx = Math.round(l.x - b.x), dy = Math.round(l.y - b.y); return b.S.map(q => [q.y + dy, () => g.drawImage(q.c, 0, 0, q.w, q.h, q.x0 + dx, q.y0 + dy, q.w, q.h)]);
  }
  _buckel(l) {
    const auf = Math.min(1, l.t / .35) * Math.min(1, Math.max(0, (l.leben - l.t) / .4)), quer = [-l.u[1], l.u[0] * .72], breit = l.breit * auf, hoch = (9 + l.glut * 11) * (.4 + .6 * auf), T = []; if (breit < 3) return T; const n = Math.ceil(breit / 5);
    for (let k = -n; k <= n; k++) { const q = k / n * breit, rund = Math.sqrt(Math.max(0, 1 - (q / (breit + 5)) ** 2)), vor = Math.sin(l.t * 9 + k * 1.3) * 2; T.push({ x: l.x + quer[0] * q + l.u[0] * vor, y: l.y + quer[1] * q + l.u[1] * .72 * vor, r: 3 + (l.tief * .55 + 1) * rund, h: hoch * (.35 + .65 * rund) * (1 + .18 * Math.sin(l.t * 7 + k * 2.1)) }); }
    const gruppen = new Map(); for (const t of T) { const j = Math.floor(t.y / 13); if (!gruppen.has(j)) gruppen.set(j, []); gruppen.get(j).push(t); }
    return [...gruppen.values()];
  }
  _stueck(l, G, c) {
    const x0 = Math.floor(Math.min(...G.map(t => t.x - t.r))) - 7, x1 = Math.ceil(Math.max(...G.map(t => t.x + t.r))) + 7, y0 = Math.floor(Math.min(...G.map(t => t.y - t.h))) - 20, y1 = Math.ceil(Math.max(...G.map(t => t.y))) + 9, w = x1 - x0, h = y1 - y0, i = Math.floor(l.t / MAL * 1.5) % N, F = this.farben;
    if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); } const q = c.getContext('2d'), d = q.createImageData(w, h), p = d.data, m = new Uint8Array(w * h), rollt = l.t * 46;
    for (const t of G) for (let y = Math.floor(t.y - t.h); y <= t.y + t.r * .4; y++) for (let x = Math.floor(t.x - t.r); x <= t.x + t.r; x++) { const a = (x - t.x) / t.r, b = y > t.y ? (y - t.y) / (t.r * .4) : (t.y - y) / t.h; if (a * a + b * b > 1) continue; const o = (y - y0) * w + x - x0; if (o < 0 || o >= m.length) continue; const tief = 1 - Math.sqrt(a * a + b * b); if (!m[o] || p[o * 4 + 3] < tief * 200 + 50) { m[o] = 1; p[o * 4 + 3] = Math.max(p[o * 4 + 3], tief * 200 + 50); } }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = y * w + x; if (!m[o]) continue; const tief = (p[o * 4 + 3] - 50) / 200, X = x + x0, Y = y + y0, s = Math.sin(X * .55 + Math.sin(Y * .31 + rollt * .05) * 1.7) + Math.sin(Y * .62 + rollt * .32 + Math.sin(X * .23) * 2.2), v = tief * 3.1 + s * .42 + .55, f = F[v > 1.75 ? 3 : v > .95 ? 2 : v > .4 ? 1 : 0]; p[o * 4] = f[0]; p[o * 4 + 1] = f[1]; p[o * 4 + 2] = f[2]; p[o * 4 + 3] = 255; }      // das Innere wälzt sich: helle Massen, dazwischen orange Furchen
    this.brenne(p, m, w, h, i, .75 + l.glut * .75, -x0 % 340, 0, 2.6); q.clearRect(0, 0, c.width, c.height); q.putImageData(d, 0, 0); return { c, x0, y0, w, h, y: Math.max(...G.map(t => t.y)) + 1 };
  }
  /** Was an ihr selbst brennt, vor der Figur: die Faust beim Schlag (D), das Feuer, das sich vor dem Klatschen sammelt (S). */
  haende(g, f, x, y, reihe) {
    const s = glut(f); if (f.anim === 'd' && f.teil === 'aktiv') { const [hx, hy] = FAUST.d[reihe]; this.ball(g, x + hx, y + hy, 2 + s * 4, f.uhr, 0, .45 + s * .7); }
    if (f.anim === 's' && !f.zugeschlagen) { const [hx, hy] = FAUST.s[reihe], p = Math.min(1, f.seit / Math.max(.1, (f.gesamt || 1) * .62)); if (p > .15) this.ball(g, x + hx, y + hy, 1 + p * (2 + s * 3), f.uhr, 9, .3 + p * (.4 + s * .5)); }
  }
}
