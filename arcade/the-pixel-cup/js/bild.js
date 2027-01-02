// THE PIXEL CUP, Anzeige: Figuren samt Jetpack-Flammen und Schatten, Effekte. Alles in ganzen Pixeln und Palettenfarben, Durchscheinendes nur als Bayer-Raster.
import { text } from '../../shared/schrift.js';
import { DING, STACHEL, wuchs } from './objekte.js';
import { DREHUNG } from './karian.js';
import { grund } from './recolor.js';
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const ZIEL = [[1, 0], [.7, .7], [.12, 1], [-.7, .7], [-1, 0], [-.7, -.7], [0, -1], [.7, -.7]];      // Schlagrichtung je Ansicht (von vorn leicht schräg, damit man die Klinge neben ihm sieht)
const dicht = (x, y, n) => B4[(y & 3) * 4 + (x & 3)] < n;
/** blaetter: Name → {bild, m} (monia-w, fx-stern …). */
export class Bild {
  constructor(g, blaetter) { this.g = g; this.b = blaetter; this.tonlager = {}; this.feuer = new Map(); this.glut = null; }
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
  /** Karians Schlangenschwert, Glied für Glied: hängt in Ruhe herab, schnappt beim Schlag schlängelnd vor und zieht sich zusammen, biegt sich im Wirbel nach hinten durch. Durch seinen eigenen Fels
   *  geht es hindurch: Dort sieht man es nur im Loch. `hand` im Blatt sagt, wo er es hält (von vorn in der Idle ist es schon im Bild). */
  klinge(f, x, y, reihe, vorn, kampf) {
    const h = (f.blatt.hand && f.blatt.hand[reihe] && f.blatt.hand[reihe][f.bild]) || (grund(f.look) === 'mega-warrior-karian' && f.anim === 'idle' ? [39, 38] : null);      // in der Hero-Idle des Mega-Warriors ist keine Klinge
    if (!h || (reihe >= 5) === vorn) return; const g = this.g, px = x + h[0], py = y + h[1], hieb = f.anim === 'd' || f.anim === 's', t = f.imTeil;
    let lang = [0, 9, 8, 11, 9, 11, 8, 9][reihe] || 9, w = Math.PI / 2, ausschlag = .5, bogen = 0, tempo = 5;
    if (f.anim === 'sieg') { lang = 16; w = -Math.PI / 2; ausschlag = .6; }
    if (f.anim === 'd' || (f.anim === 's' && f.teil === 'aus') || (f.anim === 's' && f.teil === 'an' && f.i === 3)) {
      w = Math.atan2(ZIEL[reihe][1], ZIEL[reihe][0]); tempo = 26; const voll = f.anim === 'd' ? Math.max(10, (f.klinge || 60) - 8) : 42;
      if (f.teil === 'aktiv' || (f.anim === 's' && f.teil === 'an')) { const p = f.teil === 'an' ? f.t / f.bildDauer * 2 : (f.seit - this.seitSchlag(f)) / .05; lang = voll * Math.min(1, .35 + p * .65); ausschlag = Math.max(0, 3.4 * (1 - p * .45)); }
      else if (f.teil === 'aus') { const p = Math.min(1, (f.i + f.t / f.bildDauer) / 1.2); lang = Math.max(8, voll * (1 - p)); ausschlag = 1 + p * 3; } else if (f.teil === 'schleife') { lang = 24; ausschlag = 1.6; } else { lang = 7; w += Math.PI; ausschlag = 0; }      // schleife: nur im Symbol
    }
    if (f.anim === 's' && f.teil === 'schleife' && kampf) { lang = 44; w = f.winkel || 0; bogen = .85; ausschlag = .8; tempo = 30; this.schweif(f, kampf); }
    const dx = Math.cos(w), dy = Math.sin(w) * .8, felsen = hieb && kampf ? kampf.dinge.filter(d => d.von === f && d.t > DING[d.art].flug) : [];
    for (let i = 0; i <= 2; i++) { g.fillStyle = i ? '#27180c' : '#702db3'; g.fillRect(Math.round(px - dx * i), Math.round(py - dy * i), 1, 1); }
    let vor = null; for (let s = 1; s <= lang; s += .5) {
      const v = w - bogen * (s / lang) ** 1.5, q = Math.sin(s * .55 - f.uhr * tempo) * ausschlag * Math.min(1, s / 7), cx = Math.round(px + (bogen ? Math.cos(v) : dx) * s - dy * q), cy = Math.round(py + (bogen ? Math.sin(v) * .8 : dy) * s + dx * q); if (vor && vor[0] === cx && vor[1] === cy) continue; vor = [cx, cy];
      if (felsen.some(d => ((cx - d.x) / 15) ** 2 + ((cy - d.y + 15) / 16) ** 2 < 1 && !d.loecher.some(l => Math.abs(cx - Math.round(d.x) - l.x) <= 3 && Math.abs(cy - Math.round(d.y) - l.y) <= 3))) continue;
      const steil = Math.abs(dy) > Math.abs(dx), glied = Math.floor(s) % 6 === 5; g.fillStyle = glied ? '#702db3' : '#9544d5'; g.fillRect(cx + (steil ? 1 : 0), cy + (steil ? 0 : 1), 1, 1); g.fillStyle = glied ? '#ac87de' : '#ffffff'; g.fillRect(cx, cy, 1, 1);
    }
    if (lang > 6 && vor) { g.fillStyle = '#9544d5'; g.fillRect(vor[0] + Math.round(dx), vor[1] + Math.round(dy), 1, 1); }
  }
  seitSchlag(f) { return f.seit - f.imTeil; }
  /** Die Spur der Klinge im Wirbel: ein gerasterter Halbmond hinter ihr. */
  schweif(f) {
    const g = this.g, w = f.winkel || 0, m = f.klein ? 3 : 1, cx = Math.round(f.x), cy = Math.round(f.y - 9); for (let j = -38; j <= 38; j++) for (let i = -47; i <= 47; i++) {      // klein: fürs Symbol in der Leiste
      const r = Math.hypot(i, j / .8) * m; if (r > 47 || r < (f.klein ? 26 : 20)) continue; const d = ((w - Math.atan2(j / .8, i)) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); if (d > 2.2 || d > f.imTeil / DREHUNG * 6.3) continue; const n = (1 - d / 2.2) * (r - 18) / 29 * 15; if (!dicht(cx + i, cy + j, n)) continue;
      g.fillStyle = r > 43 ? '#ffffff' : r > 34 ? '#ac87de' : '#9544d5'; g.fillRect(cx + i, cy + j, 1, 1);
    }
  }
  /** Ein festes Ding: erst der Kiesel im Flug, dann wächst der Fels; Risse nach HP, Löcher, wo Karians Klinge hindurchging. */
  ding(d) {
    const D = DING[d.art], q = this.b['fx-fels'], g = this.g;
    if (d.t < D.flug) { const p = d.t / D.flug, x = Math.round(d.x0 + (d.x - d.x0) * p), y = Math.round(d.y0 + (d.y - d.y0) * p - 12 - Math.sin(p * Math.PI) * 9 + p * 11); this.steinchen(x, y); return; }
    const w = wuchs(d), i = w >= 1 ? 5 : Math.min(4, Math.floor(w * 5)), z = d.hp > d.hpMax * .7 ? 0 : d.hp > d.hpMax * .35 ? 1 : 2, [ax, ay] = q.m.anker, x = Math.round(d.x) - ax, y = Math.round(d.y) - ay; if (!d.loecher.length) this.zelle(q, z, i, x, y); else g.drawImage(this.gelocht(d, q, z, i), x, y);
    if (d.blitz > 0) this.zelle(q, z, i, x, y, this.ton('fx-fels', '#ffffff', 12));
  }
  /** Der Fels mit echten Löchern: Man sieht hindurch. Oben im Loch die dunkle Innenwand, unten eine helle Kante. */
  gelocht(d, q, z, i) {
    const k = z + '|' + i + '|' + d.loecher.map(l => l.x + ',' + l.y).join(); if (d.bild && d.bild.k === k) return d.bild.c; const { frameWidth: w, frameHeight: h, anker: [ax, ay] } = q.m, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }), alt = this.g;
    g.drawImage(q.bild, i * w, z * h, w, h, 0, 0, w, h); this.g = g; for (const l of d.loecher) { this.ellipse(ax + l.x, ay + l.y, 5, 4.2, '#08060c'); this.ellipse(ax + l.x, ay + l.y + 1, 4.4, 3.8, '#c5b7a0'); this.ellipse(ax + l.x, ay + l.y - 1, 4.2, 3.2, '#323232'); } this.g = alt;
    for (const l of d.loecher) for (let y = -2; y <= 3; y++) for (let x = -3; x <= 3; x++) if ((x / 3.6) ** 2 + ((y - .5) / 2.7) ** 2 <= 1) g.clearRect(ax + l.x + x, ay + l.y + y, 1, 1);
    d.bild = { k, c }; return c;
  }
  steinchen(x, y) { const g = this.g; g.fillStyle = '#08060c'; g.fillRect(x - 2, y - 1, 5, 3); g.fillRect(x - 1, y - 2, 3, 5); g.fillStyle = '#7f7f7f'; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = '#fff8e8'; g.fillRect(x - 1, y - 1, 2, 1); g.fillStyle = '#535353'; g.fillRect(x + 1, y, 1, 2); }
  stachel(s, p) {
    const q = this.b['fx-stachel'], auf = STACHEL.flug + STACHEL.ruhe, t = s.t - p.spaet; let i = 0;
    if (t < STACHEL.flug) { const v = Math.max(0, t / STACHEL.flug); this.zelle(q, p.v, 0, p.x0 + (p.x - p.x0) * v - q.m.anker[0], p.y0 + (p.y - p.y0) * v - 10 * (1 - v) - Math.sin(v * Math.PI) * 10 - q.m.anker[1]); return; }
    if (s.t >= auf + STACHEL.leben) i = s.t - auf - STACHEL.leben < STACHEL.zerfall * .5 ? 4 : 5; else if (t >= auf) i = Math.min(3, 1 + Math.floor((t - auf) / .05)); this.zelle(q, p.v, i, p.x - q.m.anker[0], p.y - q.m.anker[1]);
  }
  figur(f, kampf) {
    if (f.katze > 0 && f.anim !== 'ko') { this.katze(f); if (f.anim === 'wackeln') this.sternchen(f, Math.round(f.x), Math.round(f.y) - 20); return; }
    const blatt = f.look + '-' + f.anim, q = this.b[blatt], [fx, fy] = q.m.fuss, hinten = f.blick >= 5; let x = Math.round(f.x) - fx, y = Math.round(f.y - f.hoehe - f.z) - fy;
    if (f.anim === 'wackeln' && f.teil === 'schleife') x += Math.floor(f.uhr * 30) % 2 ? 1 : -1;             // Beben in den Knochen
    if (f.anim === 'a' && f.id === 'bartas' && f.teil === 'schleife') x += Math.floor(f.uhr * 30) % 2;
    const aura = f.id === 'bartas' && f.anim === 'a' && f.teil === 'schleife';
    if (aura) { const a = this.b['fx-aura'], k = Math.floor(f.uhr * 14) % a.m.frames; this.zelle(a, 0, k, f.x - a.m.anker[0], f.y - a.m.anker[1] + 4); }
    const dreht = f.id === 'karian' && f.anim === 's' && f.teil === 'schleife', reihe = dreht ? (f.blick + Math.floor(f.imTeil / DREHUNG * 8)) % 8 : f.reihe;      // Wirbelattacke: seine Schlagpose durch alle acht Richtungen
    if (f.id === 'karian') this.klinge(f, x, y, reihe, false, kampf); this.flammen(f, x, y, f.bild); this.fluegel(f, x, y, false); this.zelle(q, reihe, f.bild, x, y); if (hinten) this.flammen(f, x, y, f.bild, true); this.fluegel(f, x, y, true); if (f.id === 'karian') this.klinge(f, x, y, reihe, true, kampf);
    if (f.id === 'beato' && f.anim === 's') this.zelle(q, f.reihe, f.bild, x, y, this.ton(blatt, f.bild % 2 ? '#ffe874' : '#ffff87', Math.min(16, 3 * f.bild + 1)));      // sie wird immer goldener, bis sie ein Falter ist
    if (f.blitz > 0) this.zelle(q, reihe, f.bild, x, y, this.ton(blatt, '#ffffff', 16)); else if (f.schutz > 0 && Math.floor(f.uhr * 15) % 2) this.zelle(q, f.reihe, f.bild, x, y, this.ton(blatt, '#ffffff', 7));      // Treffer; kurz geschützt nach dem Aufstehen
    if (f.anim === 'wackeln') this.sternchen(f, x + 32, y + 14);
  }
  sternchen(f, x, y) {                                 // drei schattierte Sternchen kreisen flach um den Kopf
    const M = ['..h..', '.hgo.', 'hgggo', '.ggo.', '.o.o.'], F = { h: '#ffffff', g: '#fff196', o: '#e0a33e' }, g = this.g;
    for (let i = 0; i < 3; i++) { const w = f.uhr * 5 + i * Math.PI * 2 / 3, px = Math.round(x + Math.cos(w) * 12) - 2, py = Math.round(y + Math.sin(w) * 4) - 2; M.forEach((z, j) => [...z].forEach((c, k) => { if (F[c]) { g.fillStyle = F[c]; g.fillRect(px + k, py + j, 1, 1); } })); }
  }
  effekt(e) {
    if (e.art === 'zahl') { if (e.t > .8) { e.weg = true; return; } const h = Math.round(e.t < .12 ? e.t * 70 : 8 + e.t * 6); if (e.t < .6 || Math.floor(e.t * 30) % 2) text(this.g, String(e.n), e.x, e.y - e.z - h, { an: 'm', gross: e.gross ? 2 : 1, farbe: e.ding ? ['#c5b7a0', '#7f7f7f'] : e.gross ? ['#fff196', '#f9ac20', '#ee6428'] : ['#ffffff', '#f7e0b5'], kontur: '#270d0c' }); return; }
    const g = this.g, q = this.b['fx-' + e.art];
    if (q) { const k = Math.floor(e.t * 1000 / q.m.frameMs); if (k >= q.m.frames) { e.weg = true; return; } this.zelle(q, 0, k, e.x - q.m.anker[0], e.y - e.z - q.m.anker[1]); return; }
    if (e.art === 'geist') { if (e.t > .2) { e.weg = true; return; } const n = e.f.look + '-s', b = this.b[n], [fx, fy] = b.m.fuss; this.zelle(b, e.reihe, e.bild, e.x - fx, e.y - e.hoehe - fy, this.ton(n, e.t < .09 ? '#7fd4ff' : '#3b6fd6', e.t < .09 ? 8 : 4)); }
    if (e.art === 'brand') { if (e.t > 4) { e.weg = true; return; } const n = Math.round((1 - e.t / 4) * 9); this.ellipse(e.x, e.y, e.r, e.r * .5, '#1a1a2e', n); this.ellipse(e.x, e.y, e.r * .62, e.r * .3, '#08060c', n + 2); }
    if (e.art === 'staub') { const d = e.gross ? .4 : .26; if (e.t > d) { e.weg = true; return; } const p = e.t / d, n = Math.round((1 - p) * 14); for (const s of e.gross ? [-1, 0, 1] : [0]) { const r = (e.gross ? 4 : 2) + p * 2; this.ellipse(e.x + s * (5 + p * 9), e.y - p * 3, r, r * .7, '#8a7f74', n); this.ellipse(e.x + s * (5 + p * 9) - 1, e.y - p * 3 - 1, r * .6, r * .4, '#c9bda9', n); } }
    if (e.art === 'ring') {                            // Luftringe in der Spur des Sterns, quer zur Flugrichtung
      if (e.t > .22) { e.weg = true; return; } const p = e.t / .22, a = [0, 1, 2, 3, 0, 1, 2, 3][e.blick], r = 2 + p * 4; this.ellipse(e.x, e.y - e.z, a === 0 ? r * .45 : a === 2 ? r : r * .8, a === 2 ? r * .45 : a === 0 ? r : r * .8, p < .4 ? '#ffffff' : '#a9d9f2', Math.round((1 - p) * 15) + 1, .62);
    }
    if (e.art === 'truemmer') {                        // ein Fels zerspringt: Brocken in seinen Farben, oben hell, unten dunkel
      if (e.t > .8) { e.weg = true; return; } const n = Math.round(6 + 12 * (e.gr || 0)); for (let i = 0; i < n; i++) { const w = i * 2.4, v = 14 + i * 23 % 26, h = Math.max(0, 16 - i % 5 * 3 + Math.sin(i) * 4 + (46 + i * 13 % 40) * e.t - 230 * e.t * e.t), weg = h > 0 ? e.t : e.t, x = Math.round(e.x + Math.cos(w) * (5 + v * weg)), y = Math.round(e.y + Math.sin(w) * (3 + v * .55 * weg) - h), s = 2 + i % 3; if (e.t > .55 && Math.floor(e.t * 30 + i) % 2) continue; g.fillStyle = '#08060c'; g.fillRect(x - 1, y - 1, s + 2, s + 2); g.fillStyle = i % 2 ? '#c5b7a0' : '#7f7f7f'; g.fillRect(x, y, s, s); g.fillStyle = '#fff8e8'; g.fillRect(x, y, s - 1, 1); g.fillStyle = '#535353'; g.fillRect(x + s - 1, y + 1, 1, s - 1); }
    }
    if (e.art === 'brocken') {                         // Steinbrocken hüpfen aus dem Beben
      if (e.t > .7) { e.weg = true; return; } for (let i = 0; i < 9; i++) { const w = i * 2.4, r = 10 + (i * 17 % 31), h = Math.max(0, Math.sin(Math.min(1, e.t / (.45 + (i % 3) * .1)) * Math.PI) * (9 + i * 7 % 13)), x = Math.round(e.x + Math.cos(w) * r * (1 + e.t * .6)), y = Math.round(e.y + Math.sin(w) * r * .5 - h), s = 2 + i % 2; g.fillStyle = '#08060c'; g.fillRect(x - 1, y - 1, s + 2, s + 2); g.fillStyle = '#5b5562'; g.fillRect(x, y, s, s); g.fillStyle = '#a79f96'; g.fillRect(x, y, s - 1, 1); g.fillRect(x, y, 1, s - 1); }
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
    for (const d of k.dinge) if (d.t > DING[d.art].flug) this.ellipse(d.x + 1, d.y + 1, 17 * (.35 + .65 * wuchs(d)), 7 * (.35 + .65 * wuchs(d)), '#08060c', 11);
    k.figuren.forEach((f, i) => { this.schatten(f); if (k.ringe && f.anim !== 'ko') this.ring(f, k.ringe[i]); }); for (const s of k.sterne) this.ellipse(s.x, s.y, 5, 2, '#08060c', 8); for (const s of k.falter) this.ellipse(s.x, s.y, 2.4, 1.2, '#08060c', 9);
    const L = [...mitte.map(e => [e.art === 'geist' || e.art === 'ring' ? e.y - 2 : e.y, () => this.effekt(e)]), ...k.figuren.map(f => [f.y, () => this.figur(f, k)]), ...k.sterne.map(s => [s.y, () => { const q = this.b['fx-stern']; this.zelle(q, 0, Math.floor(s.t * 22) % q.m.frames, s.x - 10, s.y - s.z - 10); }]),
      ...k.dinge.map(d => [d.y, () => this.ding(d)]), ...k.stacheln.flatMap(s => s.punkte.map(p => [p.y, () => this.stachel(s, p)])), ...k.falter.map(s => [s.y, () => this.falter(s)]), ...k.boeen.map(s => [s.y, () => { const q = this.b['fx-boe']; if (s.t > .3 && Math.floor(s.t * 30) % 2) return; this.zelle(q, s.blick, Math.floor(s.t * 20) % q.m.frames, s.x - q.m.anker[0], s.y - 12 - q.m.anker[1]); }])];
    L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]()); oben.forEach(e => this.effekt(e)); k.fx = k.fx.filter(e => !e.weg);
  }
}
