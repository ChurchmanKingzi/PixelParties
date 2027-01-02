// THE PIXEL CUP, Anzeige: alles rund um Sett. Skelette in jeder Größe, wie sie aus dem Boden steigen und zu Staub zerfallen, Knochenstaub, Pfeile, Pfeilhagel, Riss, Knochenarm, dazu die Zeichen für stumm, blind und gesegnet.
// Alles in ganzen Pixeln und Palettenfarben, Durchscheinendes nur als Bayer-Raster. Größere Skelette haben MEHR Pixel, keine größeren: `gross` verdoppelt Pixelgrafik (Scale2x) und tastet sie auf die gewünschte Größe ab.
import { ACHT } from './figur.js';
import { AUFTRITT } from './skelette.js';
import { STAUB, GRIFF } from './sett.js';
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dicht = (x, y, n) => B4[(y & 3) * 4 + (x & 3)] < n;
const KNOCHEN = ['#fff8e8', '#f7e0b5', '#c5b7a0', '#a89370', '#5a341a'], flaeche = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** Kleine Zeichen als Textraster. */
const SCHAEDEL = ['.kkkk.', 'khhhsk', 'khhssk', 'kkhkkk', 'khhssk', '.khsk.', '..kk..'], KNOECHEL = ['kk....kk', 'khk..khk', '.khkkhk.', '.khhhsk.', 'khskksk.', 'kkk..kk.'];
const STUMM = ['.kkkkkkkkk.', 'kwwwwwwwwwk', 'kwrwwwwwrwk', 'kwwrwwwrwwk', 'kwwwrwrwwwk', 'kwwwwrwwwwk', 'kwwwrwrwwwk', 'kwwrwwwrwwk', 'kwrwwwwwrwk', 'kssssssssk.', '.kkkskkkk..', '...kskk....', '...kkk.....'];
const NOTE = ['..kkkkk', '..kbbbk', '..kbkbk', '..kbkbk', 'kkbkkbk', 'kbbkbbk', 'kkkkkkk'];

export class Gruft {
  constructor(bild) { this.bild = bild; this.lager = new Map(); this.boden = null; }
  get g() { return this.bild.g; }
  raster(M, F, x, y) { const g = this.g; x = Math.round(x); y = Math.round(y); M.forEach((z, j) => [...z].forEach((c, i) => { if (F[c]) { g.fillStyle = F[c]; g.fillRect(x + i, y + j, 1, 1); } })); }

  // ── Skelette ──
  /** Ein Bild aus einem Blatt in der Größe gr: { c, x, y (Bodenpunkt darin) }. */
  gross(name, r, k, gr) {
    const q = Math.max(1, Math.round(gr * 16) / 16), id = [name, r, k, q].join(); let e = this.lager.get(id); if (e) return e; const b = this.bild.b[name], w = b.m.frameWidth; let c = flaeche(w, w), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b.bild, k * w, r * w, w, w, 0, 0, w, w);
    if (q > 1) {
      let p = new Uint32Array(g.getImageData(0, 0, w, w).data.buffer), n = w; while (n < w * q * 1.5 && n < w * 8) { const o = new Uint32Array(n * n * 4), v = (x, y) => (x < 0 || y < 0 || x >= n || y >= n ? 0 : p[y * n + x]); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const m = p[y * n + x], a = v(x, y - 1), u = v(x, y + 1), l = v(x - 1, y), t = v(x + 1, y), i = y * 2 * n * 2 + x * 2; o[i] = l === a && l !== u && a !== t ? a : m; o[i + 1] = a === t && a !== l && t !== u ? t : m; o[i + n * 2] = u === l && u !== t && l !== a ? l : m; o[i + n * 2 + 1] = t === u && t !== a && u !== l ? u : m; } p = o; n *= 2; }
      const z = Math.round(w * q), f = n / z; c = flaeche(z, z); g = c.getContext('2d', { willReadFrequently: true }); const d = g.createImageData(z, z), o = new Uint32Array(d.data.buffer); for (let y = 0; y < z; y++) for (let x = 0; x < z; x++) o[y * z + x] = p[Math.min(n - 1, Math.floor((y + .5) * f)) * n + Math.min(n - 1, Math.floor((x + .5) * f))]; g.putImageData(d, 0, 0);
    }
    e = { c, x: Math.round(b.m.fuss[0] * q), y: Math.round(b.m.fuss[1] * q) }; if (this.lager.size > 900) this.lager.clear(); this.lager.set(id, e); return e;
  }
  /** Dasselbe Bild einfarbig und gerastert (Treffer, Segen). */
  getoent(name, r, k, gr, farbe, n) { const id = ['t', name, r, k, Math.round(gr * 16), farbe, n].join(); let e = this.lager.get(id); if (e) return e; const o = this.gross(name, r, k, gr), c = flaeche(o.c.width, o.c.height), g = c.getContext('2d'); g.drawImage(o.c, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), f = [1, 3, 5].map(i => parseInt(farbe.slice(i, i + 2), 16)); for (let i = 0, p = 0; i < d.data.length; i += 4, p++) if (d.data[i + 3] && dicht(p % c.width, Math.floor(p / c.width), n)) { d.data[i] = f[0]; d.data[i + 1] = f[1]; d.data[i + 2] = f[2]; } else d.data[i + 3] = 0; g.putImageData(d, 0, 0); this.lager.set(id, e = { c, x: o.x, y: o.y }); return e; }
  skelett(d) {
    if (d.katze > 0) { this.bild.katze(d); return; } const name = d.id + '-' + d.anim, r = d.reihe, g = this.g, e = this.gross(name, r, d.bild, d.gr), x = Math.round(d.x) + (d.anim === 'wackeln' ? (Math.floor(d.uhr * 30) % 2 ? 1 : -1) : 0), y = Math.round(d.y - d.hoehe - d.z);
    if (d.auftritt > 0) { const p = 1 - d.auftritt / AUFTRITT, tief = Math.round((1 - p * (2 - p)) * 36 * d.gr), ruck = Math.floor(d.uhr * 24) % 2; g.save(); g.beginPath(); g.rect(x - 60 * d.gr, y - 90 * d.gr, 120 * d.gr, 90 * d.gr + 1); g.clip(); g.drawImage(e.c, x - e.x + ruck, y - e.y + tief); g.restore(); for (let i = 0; i < 9; i++) { const w = hash(i + Math.floor(d.x)) * 6.3, s = (d.uhr * 2.4 + hash(i * 7)) % 1, px = x + Math.cos(w) * (5 + 9 * s) * d.gr, py = y + Math.sin(w) * 3 - Math.sin(s * Math.PI) * 9; g.fillStyle = i % 3 ? '#5a341a' : '#a89370'; g.fillRect(Math.round(px), Math.round(py), i % 2 + 1, 1); } return; }
    g.drawImage(e.c, x - e.x, y - e.y); if (d.blitz > 0) { const t = this.getoent(name, r, d.bild, d.gr, '#ffffff', 16); g.drawImage(t.c, x - t.x, y - t.y); } else if (d.segen > 0) { const t = this.getoent(name, r, d.bild, d.gr, '#ffe469', Math.floor(d.uhr * 8) % 2 ? 6 : 3); g.drawImage(t.c, x - t.x, y - t.y); }
    if (d.anim === 'wackeln') this.bild.sternchen(d, x, y - 26 * d.gr);
  }
  /** Zwei schmale Balken über dem Kopf: Lebenspunkte und darunter die Anzeige, die sich für das große Kunststück füllt. */
  balken(d) {
    if (d.auftritt > 0 || d.weg) return; const g = this.g, b = Math.round(13 + Math.min(14, d.pulver * 2)), x = Math.round(d.x - b / 2), y = Math.round(d.y - d.hoehe - Math.max(0, d.z) - (d.katze > 0 ? 20 : { archer: 30, knight: 33, bard: 29 }[d.id] * d.gr) - 5), voll = d.ladung >= 1, L = d.id === 'bard' ? ['#b4dff8', '#66b6ff'] : ['#fff196', '#f9ac20'];
    g.fillStyle = '#08060c'; g.fillRect(x - 1, y - 1, b + 2, 6); g.fillStyle = '#8b0d0d'; g.fillRect(x, y, b, 2); g.fillStyle = '#3ddc57'; g.fillRect(x, y, Math.max(1, Math.round(b * d.lp / d.lpMax)), 1); g.fillStyle = '#167927'; g.fillRect(x, y + 1, Math.max(1, Math.round(b * d.lp / d.lpMax)), 1);
    const n = Math.round(b * d.ladung), an = voll && Math.floor(d.uhr * 10) % 2; g.fillStyle = '#3e3e51'; g.fillRect(x, y + 3, b, 1); if (n) { g.fillStyle = an ? '#ffffff' : L[0]; g.fillRect(x, y + 3, n, 1); } if (d.stumm > 0) this.stumm(d, y - 12);
  }
  // ── Zustände ──
  stumm(f, y) { this.raster(STUMM, { k: '#08060c', w: '#ffffff', s: '#d2d2db', r: '#e73b41' }, f.x - 5, y + (Math.floor(f.uhr * 3) % 2)); }
  /** Was ein Kämpfer gerade an sich hat: Segen, Staub in den Augen, aufgenommenes Pulver. vorn: was vor ihm liegt. */
  zustand(f, vorn) {
    const g = this.g, x = f.x, y = f.y - f.hoehe - Math.max(0, f.z);
    if (f.pulver > 0) { const n = Math.min(26, 4 + f.pulver * 3); for (let i = 0; i < n; i++) { const w = f.uhr * (1.6 + hash(i) * 1.4) + i * 2.4; if ((Math.sin(w) > 0) !== vorn) continue; const r = 11 + hash(i * 3) * 6 + Math.min(8, f.pulver), px = Math.round(x + Math.cos(w) * r), py = Math.round(y - 4 - hash(i * 5) * 20 + Math.sin(w) * 5); g.fillStyle = KNOCHEN[i % 3]; g.fillRect(px, py, i % 4 ? 1 : 2, i % 4 === 1 ? 2 : 1); } }
    if (!vorn) return; if (f.segen > 0) for (let i = 0; i < 2; i++) { const w = f.uhr * 3 + i * Math.PI; this.raster(NOTE, { k: '#332300', b: '#ffe469' }, x + Math.cos(w) * 15 - 3, y - 20 + Math.sin(w) * 5); }
    if (f.blind > 0) for (let i = 0; i < 16; i++) { const w = f.uhr * (4 + hash(i) * 3) + i * 1.7, r = 3 + hash(i * 3) * 7; g.fillStyle = KNOCHEN[1 + i % 3]; g.fillRect(Math.round(x + Math.cos(w) * r), Math.round(y - 17 + Math.sin(w) * r * .55), 1 + i % 2, 1 + (i % 5 === 0)); }
  }
  // ── Knochenstaub ──
  haufen(form) {
    const id = 'haufen' + form; let c = this.lager.get(id); if (c) return c; c = flaeche(34, 20); const g = c.getContext('2d');
    const hoch = (x) => { const u = (x - 17) / 14, v = 1 - u * u; return v <= 0 ? 0 : v ** .8 * (5.5 + Math.sin(x * .9 + form * 2) * 1.1 + Math.sin(x * .37 + form) * 1.3); }, P = [];
    for (let x = 0; x < 34; x++) { const h = hoch(x); if (h <= 0) continue; for (let y = Math.round(15 - h); y <= 15 + Math.round(h * .35); y++) P.push([x, y, h]); } const da = new Set(P.map(p => p[0] + ',' + p[1]));
    for (const [x, y, h] of P) { const rand = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !da.has((x + a) + ',' + (y + b))), licht = (17 - x) / 24 + (15 - y) / 7 - .1, n = Math.max(0, Math.min(3.99, 2.3 - licht * 1.9 + (B4[(y & 3) * 4 + (x & 3)] / 15 - .5) * 1.2)); g.fillStyle = rand ? KNOCHEN[4] : KNOCHEN[Math.floor(n)]; g.fillRect(x, y, 1, 1); }
    const alt = this.bild.g; this.bild.g = g; const F = { k: '#5a341a', h: '#fff8e8', s: '#c5b7a0' }; if (form === 0) this.raster(SCHAEDEL, F, 18, 6); if (form === 1) this.raster(KNOECHEL, F, 8, 8); if (form === 2) { this.raster(KNOECHEL, F, 17, 9); this.raster(['.kk', 'khk', 'khk', 'khk', 'kk.'], F, 11, 6); } this.bild.g = alt; this.lager.set(id, c); return c;
  }
  staub(s) {
    const g = this.g, rest = STAUB.leben - s.t; if (s.t < STAUB.still || (rest < 2.5 && Math.floor(s.t * (rest < 1 ? 16 : 8)) % 2)) return; g.drawImage(this.haufen(s.form), Math.round(s.x) - 17, Math.round(s.y) - 14);
    for (let i = 0; i < 3; i++) { const t = (s.t * .7 + i / 3) % 1; g.fillStyle = t < .5 ? '#ffffff' : '#c5b7a0'; g.fillRect(Math.round(s.x - 9 + hash(i + Math.floor(s.t * .7 + i / 3) * 3 + s.form) * 18), Math.round(s.y - 3 - t * 11), 1, 1); }
  }
  // ── Pfeile, Hagel, Riss ──
  /** Ein Pfeil als Linie aus ganzen Pixeln, (x, y) = Spitze auf dem Schirm, (dx, dy) = Flugrichtung auf dem Schirm. */
  pfeil(x, y, dx, dy, lang = 11, dick = 1, feder0 = 4) {
    const g = this.g, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, steil = Math.abs(uy) > Math.abs(ux); for (let s = lang; s >= 0; s -= .5) { const px = Math.round(x - ux * s), py = Math.round(y - uy * s); g.fillStyle = '#27180c'; g.fillRect(px - (steil ? 1 : 0), py - (steil ? 0 : 1), steil ? 2 + dick : 1, steil ? 1 : 2 + dick); }
    for (let s = lang; s >= 0; s -= .5) { const px = Math.round(x - ux * s), py = Math.round(y - uy * s), feder = s > lang - feder0, spitze = s < 2.6; g.fillStyle = spitze ? (s < 1 ? '#ffffff' : '#a5b0c0') : feder ? '#20ac37' : '#aa5300'; g.fillRect(px, py, steil ? dick : 1, steil ? 1 : dick); if (feder && Math.floor(s) % 2) { g.fillStyle = '#167927'; g.fillRect(px - (steil ? 1 : 0), py - (steil ? 0 : 1), steil ? 2 + dick : 1, steil ? 1 : 2 + dick); } }
  }
  fliegt(s) { this.pfeil(s.x, s.y - s.z, s.dx, s.dy * .8, Math.round(10 * s.gr), s.gr > 1.8 ? 2 : 1); }
  /** Zielgebiet am Boden: Es füllt sich, bis die Pfeile fallen. */
  ziel(h) {
    if (h.t > h.vorlauf + h.dauer) return; const g = this.g, p = Math.min(1, h.t / h.vorlauf), r = h.r, ry = r * .72; for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(r); i <= r; i++) { const d = Math.hypot(i / r, j / ry); if (d > 1) continue; const x = Math.round(h.x) + i, y = Math.round(h.y) + j, rand = d > 1 - 1.6 / r, strich = Math.floor((Math.atan2(j, i) + Math.PI) * r / 7 + h.t * 9) % 2; if (rand ? strich : d < p && dicht(x, y, p < 1 ? 5 : 3)) { g.fillStyle = rand ? '#e73b41' : '#8b0d0d'; g.fillRect(x, y, 1, 1); } }
  }
  hagel(h) {
    const g = this.g; if (h.t < h.vorlauf * .55) { for (let i = 0; i < 3; i++) { const t = h.t / (h.vorlauf * .55) * 1.3 - i * .15; if (t > 0 && t < 1) this.pfeil(h.x0 + (h.x - h.x0) * t * .2 + i * 3 - 3, h.y0 - 24 - t * 150, (h.x - h.x0) * .1, -40, 9); } return; }
    const n = Math.round(16 * (h.r / 26) ** 1.4) + 6, fall = .2; for (let i = 0; i < n; i++) { const w = hash(i * 3.7 + h.x) * 6.3, d = Math.sqrt(hash(i * 9.1 + h.y)) * h.r * .94, x = h.x + Math.cos(w) * d, y = h.y + Math.sin(w) * d * .72, auf = h.vorlauf + i / n * h.dauer * .92, t = h.t - auf; if (t < -fall) continue; if (t < 0) this.pfeil(x + t / fall * 14, y + t / fall * 110, -14, 110, 12, 1, 3); else { if (h.t > h.vorlauf + h.dauer + .15 && Math.floor(h.t * 30 + i) % 2) continue; this.pfeil(x, y, -2, 14, 8, 1, 2.5); if (t < .12) { g.fillStyle = '#c5b7a0'; for (const s of [-1, 1]) g.fillRect(Math.round(x + s * (2 + t * 40)), Math.round(y - 1 - t * 20), 2, 1); } } }
  }
  /** Ein Riss in der Luft: quer zur Flugrichtung, innen schwarz, die Ränder scharf und grell, zackig und in jedem Bild anders. */
  riss(s) {
    const k = Math.floor(s.t * 18) % 4, L = Math.round(s.lang), id = ['riss', s.blick, L, k].join(); let c = this.lager.get(id); const R = L + 10;
    if (!c) {
      c = flaeche(2 * R + 1, 2 * R + 1); const g = c.getContext('2d'), [ax, ay] = ACHT[s.blick], m = Math.hypot(ax, ay * .8), dx = ax / m, dy = ay * .8 / m;
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const a = x * dx + y * dy, b = (x * dy - y * dx) / (Math.abs(dx) > .9 ? .8 : 1), u = Math.abs(b) / L; if (u > 1) continue; const zack = (Math.abs((b + k * 2.3 + 60) % 7 - 3.5) - 1.75) * .8, mitte = 5 - u * u * 11 + zack, w = 4.6 * (1 - u) ** .6 + .5, q = a - mitte; let f = null; if (Math.abs(q) < w) f = q > w - 1.3 ? '#ffffff' : q > w - 2.6 ? '#75f091' : q < -w + 1.2 ? '#20ac37' : '#0f2412'; else if (q < 0 && q > -w - 7 * (1 - u) && dicht(x + R, y + R, Math.round(8 * (1 + (q + w) / (7 * (1 - u) + .1))))) f = '#167927'; if (f) { g.fillStyle = f; g.fillRect(x + R, y + R, 1, 1); } }
      this.lager.set(id, c);
    }
    if (s.leben - s.t < .2 && Math.floor(s.t * 30) % 2) return; this.g.drawImage(c, Math.round(s.x) - R, Math.round(s.y) - 13 - R);
  }
  // ── Der Knochenarm ──
  arm(f, vorn) {
    if (f.anim !== 'd' || (f.blick >= 5) === vorn || (f.teil !== 'aktiv' && f.teil !== 'aus')) return; const g = this.g, A = f.arm || { weit: GRIFF }, t = f.seit - (f.teil === 'aktiv' ? f.seit - f.imTeil : 0), [ax, ay] = f.richt || ACHT[f.blick], dx = ax, dy = ay * .8, l0 = Math.hypot(dx, dy), ux = dx / l0, uy = dy / l0;
    const p = f.teil === 'aktiv' ? Math.min(1, .35 + f.imTeil / .05 * .65) : Math.max(0, 1 - (f.i + f.t / f.bildDauer) / 1.4), lang = Math.max(6, A.weit * l0 * p), x0 = f.x + ux * 2, y0 = f.y - f.hoehe - f.z - 9 + uy, P = [], nx = -uy, ny = ux; void t;
    const punkt = (s, q, farbe) => P.push([Math.round(x0 + ux * s + nx * q), Math.round(y0 + uy * s + ny * q), farbe]), welle = (s) => Math.sin(s / 11 + f.uhr * 9) * 1.2 * (1 - p);
    for (let s = 3; s <= lang; s += .5) { const im = (lang - s) % 11, gelenk = im < 2.2 || im > 9.2, w = gelenk ? 2.3 : 1.15, v = welle(s); for (let q = -w - 1; q <= w + 1; q += .5) punkt(s, q + v, KNOCHEN[4]); }
    for (let s = 3; s <= lang; s += .5) { const im = (lang - s) % 11, spalt = im > 10, gelenk = im < 2.2 || im > 9.2, w = gelenk ? 2.3 : 1.15, v = welle(s); if (spalt) continue; for (let q = -w; q <= w; q += .5) { const licht = q * (ny > 0 || (Math.abs(ny) < .1 && nx < 0) ? 1 : -1); punkt(s, q + v, licht < -w * .25 ? KNOCHEN[0] : licht < w * .5 ? KNOCHEN[1] : KNOCHEN[3]); } }
    // die Hand: ein Ballen und vier kräftige Krallen, die sich um ihre Beute schließen; erst der Umriss, dann Licht und Schatten
    const zu = A.griff && f.teil === 'aktiv' ? 1 : 0, H = [], heb = ny > 0 || (Math.abs(ny) < .1 && nx < 0) ? 1 : -1; for (let a = -3; a <= 3.5; a += .5) for (let q = -3.4; q <= 3.4; q += .5) if (Math.hypot(a / 3, q / 3.4) <= 1) H.push([lang + 2 + a, q, q * heb < -.8 ? 0 : q * heb < 1.6 ? 1 : 2]);
    for (const [q0, w, n] of zu ? [[-3.2, -.75, 9], [-1.1, -.22, 11], [1.1, .22, 11], [3.2, .75, 8]] : [[-2.6, -1.25, 11], [-1, -.45, 12], [1, .45, 12], [2.6, 1.25, 9]]) for (let s = 0; s <= n; s += .5) { const b = w * (1 - zu * .5) - Math.sign(w) * (s / n) ** 2 * (1.1 + zu * .9), dick = s > n - 2 ? .2 : zu ? .9 : .55, qx = lang + 4 + Math.cos(b * .7) * s * (1 - zu * .15), qy = q0 + Math.sin(b) * s * .62; for (let q = -dick; q <= dick; q += .45) H.push([qx, qy + q, Math.floor(s) % 4 === 3 ? 3 : q * heb < .2 ? 0 : 2]); }
    for (const [a, q] of H) { const X = Math.round(x0 + ux * a + nx * q), Y = Math.round(y0 + uy * a + ny * q); for (const [c, e] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) P.push([X + c, Y + e, KNOCHEN[4]]); } for (const [a, q, n] of H) punkt(a, q, KNOCHEN[n]);
    for (const [x, y, farbe] of P) { g.fillStyle = farbe; g.fillRect(x, y, 1, 1); }
  }
  // ── Effekte ──
  /** true = gehört hierher. */
  effekt(e) {
    const g = this.g, T = { zerfall: .95, grab: 1, sog: .38, noten: .8, klangwelle: .6, pfeilbruch: .3 }[e.art]; if (!T) return false; if (e.t > T) { e.weg = true; return true; } const p = e.t / T;
    if (e.art === 'zerfall') {                         // von oben nach unten rieselt es herab und wird dabei zu Staub
      if (!e.P) { const o = this.gross(e.blatt, e.reihe, e.bild, e.gr), d = o.c.getContext('2d').getImageData(0, 0, o.c.width, o.c.height), q = new Uint32Array(d.data.buffer), W = o.c.width; e.P = []; let oben = 1e9; for (let i = 0; i < q.length; i++) if (q[i] >>> 24) { const y = Math.floor(i / W) - o.y; oben = Math.min(oben, y); e.P.push([i % W - o.x, y, '#' + [0, 8, 16].map(s => (q[i] >> s & 255).toString(16).padStart(2, '0')).join(''), hash(i)]); } for (const a of e.P) a.push((a[1] - oben) / (1 - oben) * .3 + a[3] * .16); }
      for (const [x, y, farbe, h, ab] of e.P) { const t = e.t - ab; if (t <= 0) { g.fillStyle = farbe; g.fillRect(Math.round(e.x) + x, Math.round(e.y - e.z) + y, 1, 1); continue; } const f = Math.min(1, t * t * 9), weg = y * (1 - f), liegt = f >= 1; if (liegt && h < p - .15) continue; g.fillStyle = f > .35 ? KNOCHEN[Math.floor(h * 4)] : farbe; g.fillRect(Math.round(e.x + x * (1 - f * .35) + (h - .5) * 9 * f), Math.round(e.y - e.z * (1 - f) + weg - h * 3 * f), 1, 1); } return true;
    }
    if (e.art === 'grab') { const r = (9 + 5 * Math.min(1, e.t * 6)) * e.gr, n = Math.round((1 - Math.max(0, p - .5) * 2) * 14); this.bild.ellipse(e.x, e.y, r, r * .45, '#20ac37', n, .74); this.bild.ellipse(e.x, e.y, r * .8, r * .34, '#08060c', n); this.bild.ellipse(e.x, e.y, r * .55, r * .22, '#1a4128', Math.round(n * .7)); return true; }
    if (e.art === 'sog') { for (let i = 0; i < 24; i++) { const s = Math.min(1, Math.max(0, p * 1.5 - hash(i) * .5)), b = Math.sin(s * Math.PI) * (hash(i * 3) - .5) * 26, x = e.x + (hash(i * 7) - .5) * 20, y = e.y - hash(i * 5) * 5; if (s >= 1) continue; g.fillStyle = KNOCHEN[i % 3]; g.fillRect(Math.round(x + (e.f.x - x) * s * s + b), Math.round(y + (e.f.y - 14 - y) * s * s - Math.abs(b) * .5), 1 + i % 2, 1); } return true; }
    if (e.art === 'noten') { for (let i = 0; i < 3; i++) this.raster(NOTE, { k: '#332300', b: i % 2 ? '#fff196' : '#f8ca21' }, e.x - 3 + Math.sin(i * 2.1 + e.t * 5) * 13, e.y - e.z - p * 22 - i * 5); return true; }
    if (e.art === 'klangwelle') { for (const s of [0, .25]) { const q = p - s; if (q > 0) this.bild.ellipse(e.x, e.y, 10 + q * 80, (10 + q * 80) * .5, s ? '#66b6ff' : '#ffe469', Math.round((1 - q) * 13), .9); } return true; }
    if (e.art === 'pfeilbruch') { for (let i = 0; i < 6; i++) { const w = hash(i + e.x) * 6.3; g.fillStyle = i % 2 ? '#aa5300' : '#a5b0c0'; g.fillRect(Math.round(e.x + Math.cos(w) * p * 9), Math.round(e.y - e.z + Math.sin(w) * p * 5 + p * p * 7), i % 3 ? 2 : 1, 1); } return true; }
    return false;
  }
  /** Der Blick eines Geblendeten: nur ein kleiner Kreis um ihn ist noch zu sehen, rundum wirbelt Staub. (x, y) = seine Mitte im Bild, r = wie weit er sieht. */
  schleier(g, x, y, r, W, H) {
    r = Math.round(r / 6) * 6; const id = 'schleier' + r; let c = this.lager.get(id); if (!c) { c = flaeche(W * 2, H * 2); const q = c.getContext('2d'), F = ['#08060c', '#222222', '#222222']; for (let j = 0; j < H * 2; j++) for (let i = 0; i < W * 2; i++) { const d = Math.hypot(i - W, (j - H) / .86), n = (d - r + 9) / 18 * 16; if (!dicht(i, j, n)) continue; const t = Math.sin(i * .05 + Math.sin(j * .07) * 2) + Math.sin(j * .09 - i * .02) + (B4[(j & 3) * 4 + (i & 3)] / 15 - .5) * 1.2; q.fillStyle = hash(i * 1.37 + j * 91.7) > .9965 ? KNOCHEN[2 + Math.floor(hash(i + j) * 2)] : d < r + 12 ? (dicht(i, j, 8) ? '#5a341a' : '#323232') : F[t > .9 ? 2 : t > -.3 ? 1 : 0]; q.fillRect(i, j, 1, 1); } this.lager.set(id, c); }
    g.drawImage(c, Math.round(x) - W, Math.round(y) - H);
  }
}

