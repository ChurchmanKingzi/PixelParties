// THE PIXEL CUP, Anzeige: Figuren samt Jetpack-Flammen und Schatten, Effekte. Alles in ganzen Pixeln und Palettenfarben, Durchscheinendes nur als Bayer-Raster.
import { text } from '../../shared/schrift.js';
import { DING, STACHEL, wuchs } from './objekte.js';
import { DREHUNG, WIRBEL } from './karian.js';
import { Lohe } from './lohe.js';
import { Gruft } from './gruft.js';
import { grund } from './recolor.js';
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const SCHLAGHOEHE = 18;      // so hoch über dem Boden fährt die Klinge durch einen Fels: auf dem Schirm genau auf ihrer Bahn, im Raum durch seine vordere Hälfte, damit man Ein- und Ausstich sieht
const ZIEL = [[1, 0], [.7, .7], [.12, 1], [-.7, .7], [-1, 0], [-.7, -.7], [0, -1], [.7, -.7]];      // Schlagrichtung je Ansicht (von vorn leicht schräg, damit man die Klinge neben ihm sieht)
const dicht = (x, y, n) => B4[(y & 3) * 4 + (x & 3)] < n;
/** blaetter: Name → {bild, m} (monia-w, fx-stern …). */
export class Bild {
  constructor(g, blaetter) { this.g = g; this.b = blaetter; this.tonlager = {}; this.feuer = new Map(); this.glut = null; this.lohe = new Lohe(blaetter); this.gruft = new Gruft(this); }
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
  schatten(f) { if (f.katze > 0) { this.ellipse(f.x, f.y, 7, 3, '#08060c', 11); return; } const h = f.hoehe + Math.max(0, f.z), lang = f.anim === 'ko' && f.seit > .3 || f.anim === 'schleudern' && f.teil !== 'an', r = Math.max(5, (lang ? 13 : 9) - h * .14); this.ellipse(f.x, f.y, r, r * .42, '#08060c', h > 20 ? 6 : 9); this.ellipse(f.x, f.y, r * .6, r * .26, '#08060c', h > 20 ? 9 : 13); }
  /** Ring am Boden: wer ist wer? */
  ring(f, farbe) { this.ellipse(f.x, f.y, 13, 6, '#08060c', 16, .78); this.ellipse(f.x, f.y, 12, 5, farbe, 16, .8); }
  /** Eine Flamme: seite 0 links, 1 rechts; k = Bild, s = Stärke 1–3 (nur Länge und Breite, nie andere Farben), w = Strahl in Sechzehnteln, n = Neigung der Düsenkante in
   *  Grad, bx/by = halber Pixel der Kantenmitte, ab = erste Zeile (negativ: hinter dem Ausleger). Jede Spalte beginnt an der Kante, auch wenn der Strahl schräg dazu steht. */
  flamme(seite, k, s, w, n, bx, by, ab) {
    const id = [seite, k, s, w, n, bx, by, ab].join(); let c = this.feuer.get(id); if (c) return c;
    const q = this.b['monia-flamme'], { frameWidth: B, frameHeight: H, mitte } = q.m; if (!this.glut) { const t = document.createElement('canvas'); t.width = q.bild.width; t.height = q.bild.height; const g = t.getContext('2d'); g.drawImage(q.bild, 0, 0); this.glut = g.getImageData(0, 0, t.width, t.height); }
    const a = w * Math.PI / 8, dx = Math.cos(a), dy = Math.sin(a), lang = [0, .6, 1, 1.5][s], R = 34, auf = dy < -.2 && Math.abs(n) < 50;      // auf: Strahl nach oben, er tritt über dem Ausleger aus
    let tx = Math.cos(n * Math.PI / 180), ty = Math.sin(n * Math.PI / 180), det = dx * ty - dy * tx;
    if (Math.abs(det) < .5) { tx = Math.abs(dy); ty = dy > 0 ? -dx : dx; if (!tx) ty = 1; det = dx * ty - dy * tx; }      // Strahl längs der Kante: quer dazu ansetzen
    const breit = [0, .8, 1, 1][s] * Math.min(1.3, 1 / Math.abs(det));      // schräg zur Kante würde er sonst dünner
    c = document.createElement('canvas'); c.width = c.height = 2 * R; const g = c.getContext('2d'), z = g.createImageData(2 * R, 2 * R), d = this.glut;
    for (let y = 0; y < 2 * R; y++) for (let x = 0; x < 2 * R; x++) {
      const u = x - R - bx, v = y - R - by, t = (u * ty - v * tx) / det, j = Math.round((dx * v - dy * u) / det / breit + mitte[seite]), i = Math.round((auf ? t - 2 : t) / lang); if (t < (auf ? .5 : ab) || i >= H || j < 0 || j >= B || (t < -.5 && (j < 1 || j > 7))) continue;
      const p = ((seite * H + Math.max(0, i)) * d.width + k * B + j) * 4, o = (y * 2 * R + x) * 4; if (d.data[p + 3]) { z.data[o] = d.data[p]; z.data[o + 1] = d.data[p + 1]; z.data[o + 2] = d.data[p + 2]; z.data[o + 3] = 255; }
    }
    g.putImageData(z, 0, 0); if (this.feuer.size > 1500) this.feuer.clear(); this.feuer.set(id, c); return c;
  }
  /** vorn: nur der Teil ab der Kante (Rückansichten, das Feuer liegt dort vor den Beinen); sonst reicht die Flamme bis hinter den Ausleger, den die Figur danach überdeckt. */
  flammen(f, x, y, bild, vorn) {
    const m = f.blatt, s = m.schub && m.schub[bild]; if (!s) return; const D = m.duesen[f.reihe][bild];
    D.forEach(([dx, dy, w, n], i) => { if (vorn && (w < 1 || w > 7)) return; const seite = D.length > 1 ? (dx > D[1 - i][0] ? 1 : 0) : dx > 32 ? 1 : 0, c = this.flamme(seite, (Math.floor(f.uhr * 20) + i * 5) % 16, s, w, n, dx % 1, dy % 1, vorn ? -.49 : -2.5); this.g.drawImage(c, x + Math.floor(dx) - 34, y + Math.floor(dy) - 34); });
  }
  /** Das Kätzchen, in das Beatos Falter jemanden verwandeln (Sheet des Spielgestalters); es blinkt, kurz bevor es sich zurückverwandelt. */
  katze(f) {
    const q = this.b['fx-kaetzchen'], r = [0, 0, 1, 2, 2, 2, 3, 0][f.blick], k = Math.hypot(f.vx, f.vy) > 8 ? Math.floor(f.uhr * 11) % 4 : 1, x = f.x - q.m.anker[0], y = f.y - f.hoehe - Math.max(0, f.z) - q.m.anker[1];
    this.zelle(q, r, k, x, y); if (f.blitz > 0 || (f.katze < .35 && Math.floor(f.uhr * 16) % 2)) this.zelle(q, r, k, x, y, this.ton('fx-kaetzchen', '#ffffff', 16));
  }
  /** Beatos Flügel sitzen im Nacken (`ruecken` des Blatts) und drehen sich mit, wenn sie liegt. Die Golden Witch trägt sie immer, die Butterfly Witch nur für den Windstoß. */
  fluegel(f, x, y, vorn) {
    const m = f.blatt, immer = grund(f.look) === 'beato-the-golden-witch'; if (!m.ruecken || (immer ? f.anim === 'idle' && f.blick === 2 : f.anim !== 'a') || (f.blick >= 5) !== vorn) return; const [px, py, d] = m.ruecken[f.reihe][f.bild], q = this.b['beato-fluegel'];
    const k = f.anim === 'a' ? [3, 4, 4, 0, 2, 0, 2, 3][f.bild] : f.hilflos ? 3 : Math.floor(f.uhr * (f.anim === 'lauf' ? 14 : 9)) % 8;
    this.zelle(q, d ? (d > 0 ? 8 : 9) : f.blick, k, x + px - 16 - d * 5 + (d ? 0 : [-5, -3, 0, 3, 5, 2, 0, -2][f.blick]), y + py - 16 - (d ? 0 : 5));
  }
  /** Karians Schlangenschwert, Glied für Glied. In Ruhe zeigt es nach vorn, in Blickrichtung, und schnappt im Takt seiner Hero-Idle vor und zurück (`klinge` im Blatt; von vorn ist es schon im
   *  Bild); im Laufen ist es nicht zu sehen. Beim Schlag schnappt es schlängelnd vor und zieht sich zusammen, im Wirbel biegt es sich nach hinten durch. `hand` im Blatt sagt, wo er es hält.
   *  Liefert die Pixel [x, y, Farbe, Bodentiefe]; die Tiefe entscheidet, was ein Fels verdeckt. */
  glieder(f, x, y, reihe, kampf) {
    const m = f.blatt, h = (m.hand && m.hand[reihe] && m.hand[reihe][f.bild]) || (grund(f.look) === 'mega-warrior-karian' && f.anim === 'idle' ? [39, 38] : null); if (!h) return [];      // in der Hero-Idle des Mega-Warriors ist keine Klinge
    const px = x + h[0], py = y + h[1], P = [], tief = SCHLAGHOEHE; let lang = 7, w = Math.atan2(ZIEL[reihe][1], ZIEL[reihe][0]), ausschlag = 0, bogen = 0, tempo = 5;
    if (f.anim === 'idle') { const [l, welle] = m.klinge[f.bild]; if (!l) return []; lang = l / .8 * Math.min(1, f.seit / .12); if (reihe === 2) w = Math.PI / 2; ausschlag = welle ? 2 : 0; tempo = 12; }
    if (f.anim === 'sieg') { lang = 16; w = -Math.PI / 2; ausschlag = .6; }
    if (f.anim === 'd' && f.richt && f.hilfe && kampf) w = Math.atan2(f.richt[1], f.richt[0]);      // die Zielhilfe des Spielers führt die Klinge genau aufs Ziel
    if (f.anim === 'd' || f.anim === 's') {
      tempo = 26; const voll = f.anim === 'd' ? Math.max(10, (f.klinge || 72) - 8) : WIRBEL - 5;
      if (f.teil === 'aktiv' || (f.anim === 's' && f.teil === 'an' && f.i === 3)) { const p = f.teil === 'an' ? f.t / f.bildDauer * 2 : (f.seit - this.seitSchlag(f)) / .05; lang = voll * Math.min(1, .35 + p * .65); ausschlag = Math.max(0, 3.4 * (1 - p * .45)); }
      else if (f.teil === 'aus') { const p = Math.min(1, (f.i + f.t / f.bildDauer) / 1.2); lang = Math.max(8, voll * (1 - p)); ausschlag = 1 + p * 3; } else if (f.teil === 'schleife' && !kampf) { lang = 24; ausschlag = 1.6; } else { lang = 9; w += Math.PI; ausschlag = .8; }      // schleife ohne Kampf: nur im Symbol; sonst holt er aus, die Klinge hinter sich
    }
    if (f.anim === 's' && f.teil === 'schleife' && kampf) { lang = WIRBEL - 3; w = f.winkel || 0; bogen = .85; ausschlag = .8; tempo = 30; }
    const dx = Math.cos(w), dy = Math.sin(w) * .8, setze = (a, b, farbe) => P.push([a, b, farbe, b + tief]);
    for (let i = 0; i <= 2; i++) setze(Math.round(px - dx * i), Math.round(py - dy * i), i ? '#27180c' : '#702db3');
    let vor = null; for (let s = 1; s <= lang; s += .5) {
      const v = w - bogen * (s / lang) ** 1.5, q = Math.sin(s * .55 - f.uhr * tempo) * ausschlag * Math.min(1, s / 7), cx = Math.round(px + (bogen ? Math.cos(v) : dx) * s - dy * q), cy = Math.round(py + (bogen ? Math.sin(v) * .8 : dy) * s + dx * q); if (vor && vor[0] === cx && vor[1] === cy) continue; vor = [cx, cy];
      const steil = Math.abs(dy) > Math.abs(dx), glied = Math.floor(s) % 6 === 5; setze(cx + (steil ? 1 : 0), cy + (steil ? 0 : 1), glied ? '#702db3' : '#9544d5'); setze(cx, cy, glied ? '#ac87de' : '#ffffff');
    }
    if (lang > 6 && vor) setze(vor[0] + Math.round(dx), vor[1] + Math.round(dy), '#9544d5'); return P;
  }
  klinge(f, x, y, reihe, vorn, kampf) {
    if ((reihe >= 5) === vorn) return; const P = this.glieder(f, x, y, reihe, kampf), g = this.g; if (f.anim === 's' && f.teil === 'schleife' && kampf) this.schweif(f);
    const D = kampf ? kampf.dinge.filter(d => d.t > DING[d.art].flug && d.y <= f.y) : []; if (kampf) f.gliederJetzt = P;      // Dinge, die schon gemalt sind: was dahinter liegt, bleibt weg (die übrigen malen sich darüber, `ding`)
    for (const [a, b, farbe, t] of P) if (!D.some(d => this.verdeckt(d, a, b, t, f))) { g.fillStyle = farbe; g.fillRect(a, b, 1, 1); }
  }
  /** Liegt dieser Pixel der Klinge hinter dem Fels? Im Gang, den sie gebohrt hat, nicht. */
  verdeckt(d, x, y, t, f) { const b = this.felsbild(d), eigen = f.anim === 'd' && b.G.find(q => q.l.blick === f.blick && Math.abs(q.l.x - f.x + d.x) < 12 && Math.abs(q.l.y - f.y + d.y) < 12); if (eigen) t += eigen.h - SCHLAGHOEHE; const [ax, ay] = this.b['fx-fels'].m.anker, i = x - Math.round(d.x) + ax, j = y - Math.round(d.y) + ay; if (i < 0 || j < 0 || i >= b.w || j >= b.h) return false; return t - d.y < b.tiefe[j * b.w + i] - 1; }
  seitSchlag(f) { return f.seit - f.imTeil; }
  /** Die Spur der Klinge im Wirbel: ein gerasterter Halbmond hinter ihr. */
  schweif(f) {
    const g = this.g, w = f.winkel || 0, R = WIRBEL, m = f.klein ? 3 : 1, cx = Math.round(f.x), cy = Math.round(f.y - 9); for (let j = -R * .8 | 0; j <= R * .8; j++) for (let i = -R; i <= R; i++) {      // klein: fürs Symbol in der Leiste
      const r = Math.hypot(i, j / .8) * m; if (r > R || r < (f.klein ? 30 : 22)) continue; const d = ((w - Math.atan2(j / .8, i)) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); if (d > 2.2 || d > f.imTeil / DREHUNG * 6.3) continue; const n = (1 - d / 2.2) * (r - 20) / (R - 18) * 15; if (!dicht(cx + i, cy + j, n)) continue;
      g.fillStyle = r > R - 4 ? '#ffffff' : r > R - 14 ? '#ac87de' : '#9544d5'; g.fillRect(cx + i, cy + j, 1, 1);
    }
  }
  /** Ein festes Ding: erst der Kiesel im Flug, dann wächst der Fels; Risse nach HP, Löcher, wo Karians Klinge hindurchging. */
  ding(d, kampf) {
    const D = DING[d.art], q = this.b['fx-fels'], g = this.g;
    if (d.t < D.flug) { const p = d.t / D.flug, x = Math.round(d.x0 + (d.x - d.x0) * p), y = Math.round(d.y0 + (d.y - d.y0) * p - 12 - Math.sin(p * Math.PI) * 9 + p * 11); this.steinchen(x, y); return; }
    const b = this.felsbild(d), [ax, ay] = q.m.anker, x = Math.round(d.x) - ax, y = Math.round(d.y) - ay; g.drawImage(b.c, x, y); if (d.blitz > 0) g.drawImage(b.weiss, x, y);
    if (kampf) for (const f of kampf.figuren) if (f.id === 'karian' && f.gliederJetzt && f.y < d.y && (f.anim === 'd' || f.anim === 's')) for (const [a, e, farbe, t] of f.gliederJetzt) if (t > d.y - 14 && Math.abs(a - d.x) < ax && !this.verdeckt(d, a, e, t, f)) { g.fillStyle = farbe; g.fillRect(a, e, 1, 1); }      // er steht dahinter: Was von der Klinge im Gang oder schon davor ist, liegt über dem Fels
  }
  /** Bild, Tiefe und Blitzfassung eines Felsens, neu gerechnet, sobald sich an ihm etwas ändert. */
  felsbild(d) {
    const q = this.b['fx-fels'], w = wuchs(d), i = w >= 1 ? 5 : Math.min(4, Math.floor(w * 5)), z = d.hp > d.hpMax * .7 ? 0 : d.hp > d.hpMax * .35 ? 1 : 2, k = z + '|' + i + '|' + d.loecher.map(l => [l.x, l.y, l.blick]).join('/'); if (!d.bild || d.bild.k !== k) d.bild = { k, ...this.gelocht(d, q, z, i) }; return d.bild;
  }
  /** Der Fels als räumlicher Körper, Pixel für Pixel mit einem Sehstrahl abgetastet: ein Ellipsoid in den Maßen des Bilds, aus dem jeder Hieb einen runden Gang bohrt, genau auf der Bahn der Klinge; am Ein- und Austritt bricht der Stein zackig und trichterförmig aus.
   *  Trifft der Strahl zuerst auf Fels, bleibt das Bild, wie es ist; trifft er durch eine Öffnung auf die Wand des Gangs, sieht man schräg ins Innere; trifft er nichts, ist es ein echtes Loch.
   *  Koordinaten: x nach rechts, Y am Boden zum Betrachter, h in die Höhe (beide in Bildpixeln, also durch .72 gestaucht); auf dem Schirm liegt ein Punkt bei Y − h. */
  gelocht(d, q, z, i) {
    const { frameWidth: w, frameHeight: h, anker: [ax, ay] } = q.m, K = .72, R = 2.9, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(q.bild, i * w, z * h, w, h, 0, 0, w, h);
    const b = g.getImageData(0, 0, w, h), p = b.data, tiefe = new Float32Array(w * h).fill(-99); let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p[(y * w + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const A = (x1 - x0 + 1) / 2, mx = (x0 + x1) / 2 - ax, B = A * K, hoch = (y1 - y0 + 1) / 2, C = Math.sqrt(Math.max(4, hoch * hoch - B * B)), mh = ay - (y0 + y1) / 2, S = this.b['karian-d'].m;      // Halbachsen A, B, C und Mitte (mx, 0, mh)
    const G = d.loecher.map(l => { const [hx, hy] = S.hand[l.blick][S.teile.aktiv[0]] || [32, 36], [zx, zy] = ZIEL[l.blick], u = [zx, zy * .8 / K], n = Math.hypot(...u); const X = l.x + hx - S.fuss[0], Y = l.y + SCHLAGHOEHE - S.fuss[1] + hy, tiefer = Math.max(0, Y - zy * .8 * (X - mx) / (zx || 1) - 7) * (Math.abs(zx) > .5); return { l, x: X, Y: Y - tiefer, h: SCHLAGHOEHE - tiefer,      // zöge er quer über die Vorderseite, liegt der Gang tiefer im Stein: sonst risse jeder Hieb eine Rinne
      u: [u[0] / n, u[1] / n] }; });
    const gang = (x, Y, H) => { const rand = Math.sqrt(((x - mx) / A) ** 2 + (Y / B) ** 2 + ((H - mh) / C) ** 2); for (const t of G) { const a = x - t.x, e = (Y - t.Y) / K, v = (H - t.h) / K, s = a * t.u[0] + e * t.u[1], qx = a - s * t.u[0], qy = e - s * t.u[1]; const r = R + Math.max(0, rand - .62) / .38 * 2.1 + Math.sin(Math.atan2(v, qx * t.u[1] - qy * t.u[0]) * 5 + t.x + t.Y) * .45 * rand; if (qx * qx + qy * qy + v * v < r * r) return [qx, qy, v]; } return null; };
    const ton = ['#08060c', '#141414', '#323232', '#535353', '#7f7f7f', '#c5b7a0'].map(f => [1, 3, 5].map(j => parseInt(f.slice(j, j + 2), 16))), offen = new Uint8Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const o = y * w + x; if (!p[o * 4 + 3]) continue; const X = x - ax, sy = y - ay, e = (X - mx) / A, a = 1 / (B * B) + 1 / (C * C), m = -(sy + mh) / (C * C), r = (sy + mh) ** 2 / (C * C) + e * e - 1, D = m * m - a * r, mitte = -m / a, halb = D > 0 ? Math.sqrt(D) / a : 0;      // Strahl: h = Y − sy
      const vorn = mitte + halb, hinten = mitte - halb; tiefe[o] = vorn; if (!G.length || !gang(X, vorn, vorn - sy)) continue; let Y = vorn, letzt = null, t; while (Y >= hinten && (t = gang(X, Y, Y - sy))) { letzt = t; Y -= .25; }
      if (Y < hinten) { p[o * 4 + 3] = 0; tiefe[o] = -99; offen[o] = 2; continue; }
      const [qx, qy, v] = letzt, licht = (qx * .5 - qy * .35 - v * .8) / R, n = Math.max(0, Math.min(4.99, 1.75 + licht * 1.5 - (vorn - Y) * .2 + (B4[(y & 3) * 4 + (x & 3)] / 15 - .5) * .9)), f = ton[Math.floor(n)]; p[o * 4] = f[0]; p[o * 4 + 1] = f[1]; p[o * 4 + 2] = f[2]; tiefe[o] = Y; offen[o] = 1;      // Licht von oben links: Es fällt auf die untere rechte Wand des Gangs
    }
    if (G.length) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const o = y * w + x; if (offen[o] || !p[o * 4 + 3]) continue; const f = offen[o - w] || offen[o - 1] ? ton[5] : offen[o + w] || offen[o + 1] ? ton[2] : null; if (f) [p[o * 4], p[o * 4 + 1], p[o * 4 + 2]] = f; }      // Bruchkante: unten rechts hell, oben links dunkel
    g.putImageData(b, 0, 0); const weiss = document.createElement('canvas'); weiss.width = w; weiss.height = h; const wg = weiss.getContext('2d'), wb = wg.createImageData(w, h); for (let o = 0; o < w * h; o++) if (p[o * 4 + 3] && dicht(o % w, Math.floor(o / w), 12)) wb.data.fill(255, o * 4, o * 4 + 4); wg.putImageData(wb, 0, 0);
    return { c, weiss, tiefe, w, h, G };
  }
  steinchen(x, y) { const g = this.g; g.fillStyle = '#08060c'; g.fillRect(x - 2, y - 1, 5, 3); g.fillRect(x - 1, y - 2, 3, 5); g.fillStyle = '#7f7f7f'; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = '#fff8e8'; g.fillRect(x - 1, y - 1, 2, 1); g.fillStyle = '#535353'; g.fillRect(x + 1, y, 1, 2); }
  stachel(s, p) {
    const q = this.b['fx-stachel'], auf = STACHEL.flug + STACHEL.ruhe, t = s.t - p.spaet; let i = 0;
    if (t < STACHEL.flug) { const v = Math.max(0, t / STACHEL.flug); this.zelle(q, p.v, 0, p.x0 + (p.x - p.x0) * v - q.m.anker[0], p.y0 + (p.y - p.y0) * v - 10 * (1 - v) - Math.sin(v * Math.PI) * 10 - q.m.anker[1]); return; }
    if (s.t >= auf + STACHEL.leben) i = s.t - auf - STACHEL.leben < STACHEL.zerfall * .5 ? 4 : 5; else if (t >= auf) i = Math.min(3, 1 + Math.floor((t - auf) / .05)); this.zelle(q, p.v, i, p.x - q.m.anker[0], p.y - q.m.anker[1]);
  }
  figur(f, kampf) {
    if (f.herr) { this.gruft.skelett(f); return; } if (f.katze > 0 && f.anim !== 'ko') { this.katze(f); if (f.anim === 'wackeln') this.sternchen(f, Math.round(f.x), Math.round(f.y) - 20); return; }
    const blatt = f.look + '-' + f.anim, q = this.b[blatt], [fx, fy] = q.m.fuss, hinten = f.blick >= 5; let x = Math.round(f.x) - fx, y = Math.round(f.y - f.hoehe - f.z) - fy;
    if (f.anim === 'wackeln' && f.teil === 'schleife') x += Math.floor(f.uhr * 30) % 2 ? 1 : -1;             // Beben in den Knochen
    if (f.anim === 'a' && f.id === 'bartas' && f.teil === 'schleife') x += Math.floor(f.uhr * 30) % 2;
    const aura = f.id === 'bartas' && f.anim === 'a' && f.teil === 'schleife';
    if (aura) { const a = this.b['fx-aura'], k = Math.floor(f.uhr * 14) % a.m.frames; this.zelle(a, 0, k, f.x - a.m.anker[0], f.y - a.m.anker[1] + 4); }
    const dreht = f.id === 'karian' && f.anim === 's' && f.teil === 'schleife', reihe = dreht ? (f.blick + Math.floor(f.imTeil / DREHUNG * 8)) % 8 : f.reihe;      // Wirbelattacke: seine Schlagpose durch alle acht Richtungen
    this.gruft.zustand(f, false); if (f.id === 'sett') this.gruft.arm(f, false); if (f.id === 'ida') this.lohe.aura(this.g, f, x, y, reihe); if (f.id === 'karian') this.klinge(f, x, y, reihe, false, kampf); this.flammen(f, x, y, f.bild); this.fluegel(f, x, y, false); this.zelle(q, reihe, f.bild, x, y); if (hinten) this.flammen(f, x, y, f.bild, true); this.fluegel(f, x, y, true); if (f.id === 'karian') this.klinge(f, x, y, reihe, true, kampf);
    if (f.id === 'ida') this.lohe.haende(this.g, f, x, y, reihe); if (f.id === 'sett') this.gruft.arm(f, true);
    if (f.id === 'beato' && f.anim === 's') this.zelle(q, f.reihe, f.bild, x, y, this.ton(blatt, f.bild % 2 ? '#ffe469' : '#f0f075', Math.min(16, 3 * f.bild + 1)));      // sie wird immer goldener, bis sie ein Falter ist
    if (f.blitz > 0) this.zelle(q, reihe, f.bild, x, y, this.ton(blatt, '#ffffff', 16)); else if (f.segen > 0) this.zelle(q, reihe, f.bild, x, y, this.ton(blatt, '#ffe469', Math.floor(f.uhr * 8) % 2 ? 6 : 3)); else if (f.schutz > 0 && Math.floor(f.uhr * 15) % 2) this.zelle(q, f.reihe, f.bild, x, y, this.ton(blatt, '#ffffff', 7));      // Treffer; kurz geschützt nach dem Aufstehen
    if (f.anim === 'wackeln') this.sternchen(f, x + 32, y + 14); this.gruft.zustand(f, true);
  }
  sternchen(f, x, y) {                                 // drei schattierte Sternchen kreisen flach um den Kopf
    const M = ['..h..', '.hgo.', 'hgggo', '.ggo.', '.o.o.'], F = { h: '#ffffff', g: '#fff196', o: '#d1a148' }, g = this.g;
    for (let i = 0; i < 3; i++) { const w = f.uhr * 5 + i * Math.PI * 2 / 3, px = Math.round(x + Math.cos(w) * 12) - 2, py = Math.round(y + Math.sin(w) * 4) - 2; M.forEach((z, j) => [...z].forEach((c, k) => { if (F[c]) { g.fillStyle = F[c]; g.fillRect(px + k, py + j, 1, 1); } })); }
  }
  effekt(e) {
    if (this.gruft.effekt(e)) return;
    if (e.art === 'zahl') { if (e.t > .8) { e.weg = true; return; } const h = Math.round(e.t < .12 ? e.t * 70 : 8 + e.t * 6); if (e.t < .6 || Math.floor(e.t * 30) % 2) text(this.g, String(e.n), e.x, e.y - e.z - h, { an: 'm', gross: e.gross ? 2 : 1, farbe: e.ding ? ['#c5b7a0', '#7f7f7f'] : e.gross ? ['#fff196', '#f9ac20', '#ee6428'] : ['#ffffff', '#f7e0b5'], kontur: '#270d0c' }); return; }
    const g = this.g, q = this.b['fx-' + e.art];
    if (q) { const k = Math.floor(e.t * 1000 / q.m.frameMs); if (k >= q.m.frames) { e.weg = true; return; } this.zelle(q, 0, k, e.x - q.m.anker[0], e.y - e.z - q.m.anker[1]); return; }
    if (e.art === 'geist') { if (e.t > .2) { e.weg = true; return; } const n = e.f.look + '-s', b = this.b[n], [fx, fy] = b.m.fuss; this.zelle(b, e.reihe, e.bild, e.x - fx, e.y - e.hoehe - fy, this.ton(n, e.t < .09 ? '#77c8ee' : '#4580f6', e.t < .09 ? 8 : 4)); }
    if (e.art === 'lohe') { const d = .2 + e.r * .012, p = e.t / d; if (p > 1) { e.weg = true; return; } this.lohe.ball(g, e.x, e.y - e.z - 6 - p * 5, Math.max(1, e.r * (p < .3 ? .5 + p * 1.7 : 1.3 - p)), e.t, Math.floor(e.x) % 48, .5 + e.r * .06); return; }      // Stichflamme
    if (e.art === 'brand') { if (e.t > 4) { e.weg = true; return; } const n = Math.round((1 - e.t / 4) * 9); this.ellipse(e.x, e.y, e.r, e.r * .5, '#1a1a2e', n); this.ellipse(e.x, e.y, e.r * .62, e.r * .3, '#08060c', n + 2); }
    if (e.art === 'staub') { const d = e.gross ? .4 : .26; if (e.t > d) { e.weg = true; return; } const p = e.t / d, n = Math.round((1 - p) * 14); for (const s of e.gross ? [-1, 0, 1] : [0]) { const r = (e.gross ? 4 : 2) + p * 2; this.ellipse(e.x + s * (5 + p * 9), e.y - p * 3, r, r * .7, '#7f7f7f', n); this.ellipse(e.x + s * (5 + p * 9) - 1, e.y - p * 3 - 1, r * .6, r * .4, '#c5b7a0', n); } }
    if (e.art === 'ring') {                            // Luftringe in der Spur des Sterns, quer zur Flugrichtung
      if (e.t > .22) { e.weg = true; return; } const p = e.t / .22, a = [0, 1, 2, 3, 0, 1, 2, 3][e.blick], r = 2 + p * 4; this.ellipse(e.x, e.y - e.z, a === 0 ? r * .45 : a === 2 ? r : r * .8, a === 2 ? r * .45 : a === 0 ? r : r * .8, p < .4 ? '#ffffff' : '#b4dff8', Math.round((1 - p) * 15) + 1, .62);
    }
    if (e.art === 'truemmer') {                        // ein Fels zerspringt: Brocken in seinen Farben, oben hell, unten dunkel
      if (e.t > .8) { e.weg = true; return; } const n = Math.round(6 + 12 * (e.gr || 0)); for (let i = 0; i < n; i++) { const w = i * 2.4, v = 14 + i * 23 % 26, h = Math.max(0, 16 - i % 5 * 3 + Math.sin(i) * 4 + (46 + i * 13 % 40) * e.t - 230 * e.t * e.t), weg = h > 0 ? e.t : e.t, x = Math.round(e.x + Math.cos(w) * (5 + v * weg)), y = Math.round(e.y + Math.sin(w) * (3 + v * .55 * weg) - h), s = 2 + i % 3; if (e.t > .55 && Math.floor(e.t * 30 + i) % 2) continue; g.fillStyle = '#08060c'; g.fillRect(x - 1, y - 1, s + 2, s + 2); g.fillStyle = i % 2 ? '#c5b7a0' : '#7f7f7f'; g.fillRect(x, y, s, s); g.fillStyle = '#fff8e8'; g.fillRect(x, y, s - 1, 1); g.fillStyle = '#535353'; g.fillRect(x + s - 1, y + 1, 1, s - 1); }
    }
    if (e.art === 'brocken') {                         // Steinbrocken hüpfen aus dem Beben
      if (e.t > .7) { e.weg = true; return; } for (let i = 0; i < 9; i++) { const w = i * 2.4, r = 10 + (i * 17 % 31), h = Math.max(0, Math.sin(Math.min(1, e.t / (.45 + (i % 3) * .1)) * Math.PI) * (9 + i * 7 % 13)), x = Math.round(e.x + Math.cos(w) * r * (1 + e.t * .6)), y = Math.round(e.y + Math.sin(w) * r * .5 - h), s = 2 + i % 2; g.fillStyle = '#08060c'; g.fillRect(x - 1, y - 1, s + 2, s + 2); g.fillStyle = '#59606e'; g.fillRect(x, y, s, s); g.fillStyle = '#a8a8a8'; g.fillRect(x, y, s - 1, 1); g.fillRect(x, y, 1, s - 1); }
    }
  }
  falter(s) {
    if (s.leben - s.t < .4 && Math.floor(s.t * 20) % 2) return;      // blinkt, bevor er vergeht
    const q = this.b['fx-falter'], r = Math.abs(s.vx) > Math.abs(s.vy) * 1.2 ? (s.vx > 0 ? 2 : 3) : s.vy < 0 ? 0 : 1; this.zelle(q, r, Math.floor((s.t + s.phase) * 15) % 4, s.x - q.m.anker[0], s.y - s.z - q.m.anker[1]);
  }
  kampf(k) {
    const boden = k.fx.filter(e => e.ebene === 0), mitte = k.fx.filter(e => e.ebene === 1), oben = k.fx.filter(e => e.ebene === 2);
    boden.forEach(e => this.effekt(e));
    for (const x of k.kreuze) { const q = this.b['fx-kreuz'], rest = x.zuender - x.t, tempo = rest < .35 ? 30 : 11; if (x.t < .1) { this.ellipse(x.x, x.y, 12 - x.t * 60, 6 - x.t * 30, '#ffffff', 12); continue; } this.zelle(q, 0, Math.floor(x.t * tempo) % q.m.frames, x.x - 16, x.y - 12); }
    for (const q of k.feuer) this.ellipse(q.x, q.y, q.r + 2, (q.r + 2) * .45, '#1a1a2e', 6); for (const s of k.flammen) if (s.t > 0) this.ellipse(s.x, s.y, s.r, s.r * .4, '#08060c', 7);
    for (const d of k.dinge) if (d.t > DING[d.art].flug) this.ellipse(d.x + 1, d.y + 1, 17 * (.35 + .65 * wuchs(d)), 7 * (.35 + .65 * wuchs(d)), '#08060c', 11);
    for (const h of k.hagel) this.gruft.ziel(h); for (const d of k.diener) { const r = 8 * d.gr, i = k.figuren.indexOf(d.herr); this.ellipse(d.x, d.y, r, r * .42, '#08060c', 10); if (k.ringe && i >= 0) { this.ellipse(d.x, d.y, r + 3, r * .42 + 2, '#08060c', 16, .76); this.ellipse(d.x, d.y, r + 2, r * .42 + 1, k.ringe[i], 16, .78); } } for (const s of k.pfeile) this.ellipse(s.x - s.dx * 4, s.y - s.dy * 3, 4, 1.6, '#08060c', 8); for (const s of k.risse) this.ellipse(s.x, s.y, s.lang * (.35 + .65 * Math.abs(s.dy)), 3 + s.lang * .4 * Math.abs(s.dx), '#08060c', 5);
    k.figuren.forEach((f, i) => { this.schatten(f); if (k.ringe && f.anim !== 'ko') this.ring(f, k.ringe[i]); }); for (const s of k.sterne) this.ellipse(s.x, s.y, 5, 2, '#08060c', 8); for (const s of k.falter) this.ellipse(s.x, s.y, 2.4, 1.2, '#08060c', 9);
    const L = [...mitte.map(e => [e.art === 'geist' || e.art === 'ring' ? e.y - 2 : e.y, () => this.effekt(e)]), ...k.figuren.map(f => [f.y, () => this.figur(f, k)]), ...k.sterne.map(s => [s.y, () => { const q = this.b['fx-stern']; this.zelle(q, 0, Math.floor(s.t * 22) % q.m.frames, s.x - 10, s.y - s.z - 10); }]),
      ...k.staub.map(s => [s.y - 3, () => this.gruft.staub(s)]), ...k.diener.map(d => [d.y, () => this.figur(d, k)]), ...k.pfeile.map(s => [s.y, () => this.gruft.fliegt(s)]), ...k.hagel.map(h => [h.y + h.r * .4, () => this.gruft.hagel(h)]), ...k.risse.map(s => [s.y + 4, () => this.gruft.riss(s)]),
      ...k.dinge.map(d => [d.y, () => this.ding(d, k)]), ...k.stacheln.flatMap(s => s.punkte.map(p => [p.y, () => this.stachel(s, p)])), ...k.falter.map(s => [s.y, () => this.falter(s)]), ...k.feuer.map(q => [q.y - 1, () => this.lohe.boden(this.g, q)]), ...k.flammen.filter(s => s.t > 0).map(s => [s.y, () => this.lohe.ball(this.g, s.x, s.y - 9, s.r * .62, s.t, s.phase)]), ...k.lawinen.flatMap(l => this.lohe.lawine(this.g, l)), ...k.boeen.map(s => [s.y, () => { const q = this.b['fx-boe']; if (s.t > .3 && Math.floor(s.t * 30) % 2) return; this.zelle(q, s.blick, Math.floor(s.t * 20) % q.m.frames, s.x - q.m.anker[0], s.y - 12 - q.m.anker[1]); }])];
    L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]()); for (const d of k.diener) this.gruft.balken(d); for (const f of k.figuren) if (f.stumm > 0 && f.anim !== 'ko') this.gruft.stumm(f, f.y - f.hoehe - Math.max(0, f.z) - 31); oben.forEach(e => this.effekt(e)); k.fx = k.fx.filter(e => !e.weg);
  }
}
