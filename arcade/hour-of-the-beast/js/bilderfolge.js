// HOUR OF THE BEAST: Intro und Outro. Oben ein lebendes Bild (320×128, doppelt gezeigt), darunter erzählt das gemeinsame Dialogfenster. Jedes Bild malt sich allein
// aus seiner Zeit t (Sekunden) und der Nummer der Textzeile; weiter geht es nur mit Leertaste, Enter oder Klick, Escape überspringt alles.
// Kulissen: PixelLab (tools/pixellab.py, tools/kulissen.py). Alle Figuren sind Originalsprites: der Kult aus dem RPG-Maker-Spiel, The Root, Baaliel und die Horned
// Demons aus Pixel Parties. Das Outro stellt zwei Karten nach: „Demonic Invasion“ (Baaliel taucht aus dem brennenden Riss auf) und „First Contact“ (er tritt mit
// seinen Horned Demons heraus, ein Mädchen erschrickt).
import { ladeBlatt, leinwand } from '../../shared/sprites.js';
import { raster } from '../../shared/kasten.js';
import { text } from '../../shared/schrift.js';
import { musik } from '../../shared/bruecke.js';
import { B, H, BK, dasBild, figur, flamme, bayer } from './bild.js';
import { zeile } from './figuren.js';
const HB = 128, M = BK / 2, OBEN = 12, BLENDE = .7;
const klemme = (k) => Math.max(0, Math.min(1, k)), sanft = (k) => { k = klemme(k); return k * k * (3 - 2 * k); };
const blatt = {};
export const ladeFiguren = () => Promise.all([['root', 'creature:the-root-of-all-evil'], ['baaliel', 'hero:baaliel-the-demon-general'], ['daemon', 'creature:horned-demon']].map(async ([k, q]) => { blatt[k] = await ladeBlatt(q); if (k === 'root') blatt.root = verdoppelt(blatt.root); }));      // The Root überragt den Wald
/** Sheet doppelt so groß im selben Pixelraster (Scale2x: Schrägen bekommen halbe Stufen, es entstehen keine neuen Farben). */
function verdoppelt(b) {
  const w = b.bild.width, h = b.bild.height, q = leinwand(w, h).getContext('2d', { willReadFrequently: true }), c = leinwand(w * 2, h * 2), g = c.getContext('2d'), ziel = g.createImageData(w * 2, h * 2); q.drawImage(b.bild, 0, 0);
  const v = new Uint32Array(q.getImageData(0, 0, w, h).data.buffer), o = new Uint32Array(ziel.data.buffer), an = (x, y, sonst) => { const z = Math.floor(x / b.w); return y < 0 || y >= h || x < 0 || x >= w || z !== Math.floor(sonst / b.w) ? 0 : v[y * w + x]; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const p = v[y * w + x], A = an(x, y - 1, x), B2 = an(x + 1, y, x), C = an(x - 1, y, x), D = an(x, y + 1, x), i = y * 2 * w * 2 + x * 2;
    o[i] = C === A && C !== D && A !== B2 ? A : p; o[i + 1] = A === B2 && A !== C && B2 !== D ? B2 : p; o[i + w * 2] = D === C && D !== B2 && C !== A ? C : p; o[i + w * 2 + 1] = B2 === D && B2 !== A && D !== C ? D : p;
  }
  g.putImageData(ziel, 0, 0); return { bild: c, w: b.w * 2, h: b.h * 2, n: b.n, frame: (t) => b.frame(t) };
}

/** Sprite von Pixel Parties; (x, y) = Mitte der Unterkante. bis: nur die oberen Anteile zeigen (taucht auf). */
function wesen(g, n, t, x, y, bis = 1, spiegel = false) {
  const b = blatt[n]; if (!b) return; const h = Math.round(b.h * klemme(bis)); if (!h) return;
  g.save(); g.translate(Math.round(x), Math.round(y)); if (spiegel) g.scale(-1, 1); g.drawImage(b.bild, b.frame(t) * b.w, 0, b.w, h, -Math.floor(b.w / 2), -h, b.w, h); g.restore();
}
const leute = (g, blattname, nr, dir, t, x, y, geht = false, pat = 1) => figur(g, blattname, nr, dir, geht ? [1, 2, 1, 0][Math.floor(t * 5) % 4] : pat, Math.round(x) - 12, Math.round(y) - 32);
const zufall = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Aufsteigende Funken über das ganze Bild. */
function funken(g, t, n, farben = ['#ffdd00', '#ff8b1a', '#e73b41']) { for (let i = 0; i < n; i++) { const v = 8 + zufall(i) * 22, y = HB - (t * v + zufall(i, 1) * HB * 2) % (HB + 10), x = (zufall(i, 2) * BK + Math.sin(t * 1.3 + i) * 5 + BK) % BK; g.fillStyle = farben[i % farben.length]; g.fillRect(Math.round(x), Math.round(y), 1 + (i % 5 === 0), 1); } }
/** Roter Schein am Boden, nach außen dünner gerastert. */
function glut(g, x, y, r) { for (const [k, farbe, d] of [[1.3, '#520a0c', 4], [1, '#8b0d0d', 5], [.6, '#cc2b00', 5]]) { g.fillStyle = raster(g, farbe, d); g.beginPath(); g.ellipse(x, y, r * k, r * k * .8, 0, 0, 7); g.fill(); } }
/** Gerasterter Schleier. */
const schleier = (g, farbe, d) => { if (d > 0) { g.fillStyle = raster(g, farbe, Math.min(16, d * 16)); g.fillRect(0, 0, BK, HB); } };

// ── Der brennende Riss von „Demonic Invasion“: gezacktes Loch, darin wogendes Feuer, schwarzer Rand ──
const FEUER = [[0x52, 0x0a, 0x0c], [0x8b, 0x0d, 0x0d], [0xcc, 0x2b, 0x00], [0xff, 0x8b, 0x1a], [0xff, 0xb9, 0x1a], [0xff, 0xdd, 0x00], [0xff, 0xf1, 0x96]], ZACKEN = 15, RB = 108, RH = 92;
let rissC = null, rissD = null;
function riss(g, t, cx, cy, gr) {
  if (gr <= .02) return; if (!rissC) { rissC = leinwand(RB, RH); rissD = rissC.getContext('2d').createImageData(RB, RH); }
  const d = rissD.data, n = Math.floor(t * 12) / 12, rand = new Float32Array(64);
  for (let i = 0; i < 64; i++) { const a = i / 64 * ZACKEN, z = Math.floor(a), f = a - z, spitze = 1 - Math.abs(f - .5) * 2; rand[i] = (26 + spitze * (9 + zufall(z, 3) * 13) + Math.sin(n * 9 + z * 2) * 1.5) * gr; }
  for (let y = 0; y < RH; y++) for (let x = 0; x < RB; x++) {
    const i = (y * RB + x) * 4, dx = x - RB / 2, dy = (y - RH / 2) * 1.18, r = Math.hypot(dx, dy), a = (Math.atan2(dy, dx) / (Math.PI * 2) + 1) % 1 * 64, k = Math.floor(a), R = rand[k] + (rand[(k + 1) % 64] - rand[k]) * (a - k);
    if (r > R + 1.2) { d[i + 3] = 0; continue; } d[i + 3] = 255;
    if (r > R - .6) { d[i] = 8; d[i + 1] = 6; d[i + 2] = 12; continue; }
    const w = Math.sin(x * .21 + Math.sin(y * .13 + n * 2) * 2) + Math.sin(y * .26 + n * 5 + x * .07) + Math.sin((x + y) * .11 - n * 3), v = 3.4 + w * .95 - r / Math.max(1, R) * 1.1 + bayer(x, y) / 16 - .5, c = FEUER[Math.max(0, Math.min(6, Math.floor(v)))];
    d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
  }
  rissC.getContext('2d').putImageData(rissD, 0, 0); g.drawImage(rissC, Math.round(cx - RB / 2), Math.round(cy - RH / 2));
}
function linie(g, x0, y0, x1, y1, bis) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n * bis; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1); }
function stern(g, x, y, k, t) { if (k <= 0) return; const r = k < .4 ? 4 : 2 + (Math.floor(t * 4) % 2); g.fillStyle = '#e73b41'; g.fillRect(x - r, y, r * 2 + 1, 1); g.fillRect(x, y - r, 1, r * 2 + 1); g.fillStyle = '#ffffff'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
const kulisse = (g, n) => { const b = dasBild('kulisse_' + n); if (b) g.drawImage(b, 0, 0); };

// Die fünf Sterne über den Bergen; ihre Linien ergeben das Pentagramm
const STERNE = Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; return [Math.round(206 + Math.cos(a) * 27), Math.round(35 + Math.sin(a) * 26)]; });
/** Der Ritualraum (aus der Karte geschnitten) mit dem ganzen Kult vor dem Kreis. */
function kult(g, t) {
  g.fillStyle = '#000000'; g.fillRect(0, 0, BK, HB); g.drawImage(dasBild('boden'), 80, 0, 160, 120, 80, 4, 160, 120); g.drawImage(dasBild('oben'), 80, 0, 160, 120, 80, 4, 160, 120);
  for (const n of ['EIngang', 'Rachel', 'Erwin', 'Rhia', 'Asriel', 'DoorLeft', 'DoorRight']) g.drawImage(dasBild('bild_FogOfWar' + n), 80, 0, 160, 120, 80, 4, 160, 120);      // wie im Spiel: Die Nachbarräume liegen im Dunkeln, sonst endet das Licht mit einer hellen Kante
  for (const [x, y, d, p] of [[8, 4, 0, 0], [9, 4, 0, 1], [10, 4, 0, 2], [11, 4, 2, 0], [8, 6, 1, 0], [9, 6, 1, 1], [10, 6, 1, 2], [11, 6, 3, 0]]) figur(g, 'chars1', 7, d, p, x * 16 - 4, y * 16 - 12);
  leute(g, 'chars1', 2, 2, t, M, 52); for (const [b, nr, x, y, d] of [['chars2', 5, 112, 68, 1], ['chars1', 5, 208, 68, 3], ['chars4', 5, 104, 92, 1], ['chars4', 1, 216, 92, 3], ['chars3', 1, 120, 116, 0], ['chars2', 1, 200, 116, 0], ['chars3', 5, 160, 120, 0]]) leute(g, b, nr, d, t, x, y);
  g.globalAlpha = .55 + Math.floor(Math.sin(t * 7) * 1.5) * .02; g.drawImage(dasBild('bild_LightmapRitual'), 80, 0, 160, 120, 80, 4, 160, 120); g.globalAlpha = 1; flamme(g, t, 120, 28); flamme(g, t, 200, 28);
}

/** texte: Kennungen aus daten/texte.json. beben(t, nr): Stärke in Pixeln. toene: [[Zeit, Klang, laut, Tonhöhe, nur in Zeile nr (Zeit ab dort)]]. nah(t): Nahaufnahme
    (doppelte Größe) um diesen Punkt oder nichts. */
export const INTRO = [
  { texte: ['i_sterne'], toene: STERNE.map((_, i) => [1 + i * .45, 'clock', .5, .7 + i * .12]), male(g, t) {
    kulisse(g, 'sterne'); g.fillStyle = '#8b0d0d'; for (let i = 0; i < 5; i++) linie(g, ...STERNE[i * 2 % 5], ...STERNE[(i * 2 + 2) % 5], klemme((t - 3.6 - i * .35) / .35)); STERNE.forEach(([x, y], i) => stern(g, x, y, t - 1 - i * .45, t + i * .3)); } },
  { texte: ['i_wand'], toene: [[.2, 'explode2', .7, .7], [2.4, 'explode1', .4, .6]], beben: (t) => (t < .6 || (t > 2.4 && t < 2.9) ? 1 : 0), male(g, t) {
    kulisse(g, 'wand'); for (let i = 0; i < 9; i++) { const k = (t - 1 - i * .5) % 6, x = i % 2 ? 250 + zufall(i) * 50 : 20 + zufall(i) * 50, y = 22 + zufall(i, 1) * 60; if (k > 0 && k < 4.6 && k % 2.3 > .12) { g.fillStyle = k < .2 || k > 4.4 ? '#8b0d0d' : '#e73b41'; g.fillRect(Math.round(x), Math.round(y), 2, 1); g.fillRect(Math.round(x) + 5, Math.round(y), 2, 1); } }
    funken(g, t, 34); g.fillStyle = raster(g, '#fff196', 5 + Math.sin(t * 5) * 3); g.fillRect(150, 104, 22, 16); } },
  { texte: ['i_kult', 'i_klaus'], toene: [[.1, 'fire1', .5]], male: kult },
  { texte: ['i_wurzel'], toene: [[.3, 'earth08', .8, .6], [1, 'earth03', .7, .7], [1.7, 'earth08', .9, .5], [3.1, 'wind07', .8, .5]], beben: (t) => (t > .3 && t < 2.6 ? 1 : 0), male(g, t) {
    kulisse(g, 'wurzel'); const k = sanft((t - .3) / 2.3); g.save(); g.beginPath(); g.rect(0, 0, BK, 125); g.clip(); wesen(g, 'root', t, M, 126 + (1 - k) * 128); g.restore();
    if (k < 1) for (let i = 0; i < 34; i++) { const q = (t * 2 + zufall(i)) % 1; g.fillStyle = i % 3 ? '#5a341a' : '#270d0c'; g.fillRect(Math.round(M + (zufall(i, 1) - .5) * 92 * (1 + q * .6)), Math.round(125 - Math.sin(q * 3.1) * 26), 2, 2); } funken(g, t, 10, ['#8b0d0d', '#e73b41']); } },
];
const BX = 128, BY = 66;      // Mitte des Risses auf der Lichtung
export const OUTRO = [
  { texte: ['t0762'], musik: 'hotb_showdown', toene: [[.4, 'earth03', .8, .6], [1.6, 'earth08', .8, .5], [2.6, 'strike03', .6, .5]], beben: (t) => (t > .4 ? 1 : 0), male(g, t, nr, letztes) {
    g.fillStyle = '#000000'; g.fillRect(0, 0, BK, HB); if (letztes) { g.drawImage(letztes, 0, 0, BK, HB, 0, 0, BK, HB); flamme(g, t, 120, 24 - letztes.ab); flamme(g, t, 200, 24 - letztes.ab); } glut(g, M, 74, 26 + Math.max(0, t - 1) * 9 + Math.sin(t * 5) * 2); funken(g, t, 30); } },
  // Demonic Invasion: Der Riss platzt auf, erst die Hörner, dann der Kopf
  { texte: ['o_baaliel'], musik: 'baaliel', nah: (t) => t > 2.3 && [BX, BY + 2], toene: [[.9, 'explode1', .9, .8], [1, 'shatter', .5, .6], [2.2, 'fire1', .7, .7], [3.2, 'earth08', .8, .5]], beben: (t) => (t > .9 && t < 1.9 ? 2 : t < 3.6 && t > 2.4 ? 1 : 0), male(g, t) {
    kulisse(g, 'lichtung'); const gr = t < .9 ? 0 : .35 + .65 * sanft((t - .9) / .35) + Math.sin(t * 3) * .015; riss(g, t, BX, BY, gr); g.save(); g.beginPath(); g.rect(0, 0, BK, BY + 21); g.clip(); wesen(g, 'baaliel', t, BX, BY + 34 + (1 - sanft((t - 2.6) / 1.8)) * 30); g.restore(); if (t > .9) funken(g, t, 26); if (t > .9 && t < 1.05) schleier(g, '#fff196', .8); } },
  // First Contact: Er steht draußen, seine Dämonen sind da, das Mädchen flieht
  { texte: ['t0763'], toene: [[.3, 'punch2', .6, .6], [.9, 'footstep', .6, .8], [1.3, 'footstep', .6, .9], [1.7, 'footstep', .6, .75], [3.1, 'cancel1', .5, 1.6], [4.2, 'footstep', .7, 1.5]], male(g, t) {
    kulisse(g, 'lichtung'); riss(g, t, BX, BY - 14, 1); const s = sanft(t / .5); wesen(g, 'baaliel', t, BX, BY + 22 + s * 6 - Math.sin(klemme(t / .5) * 3.1) * 9);
    [[-34, 34, .9], [34, 32, 1.3], [2, 54, 1.7]].forEach(([dx, dy, ab], i) => { const k = sanft((t - ab) / .5); if (k > 0) wesen(g, 'daemon', t + i, BX + dx * k, BY + 6 + (dy - 6 + 8) * k - Math.sin(k * 3.1) * 10); });
    const m = dasBild('maedchen'), weg = Math.max(0, t - 4.2), x = 214 + weg * 70, zittert = t > 2.9 && t < 4.2 ? Math.floor(t * 20) % 2 : 0, hopp = t > 2.9 && t < 3.15 ? 5 : weg ? Math.abs(Math.sin(weg * 11)) * 3 : 0;
    if (x < BK + 30) { g.save(); g.translate(Math.round(x) + zittert, Math.round(BY + 8 - hopp)); if (weg) { g.scale(-1, 1); g.translate(-m.width, 0); } g.drawImage(m, 0, 0); g.restore(); if (t > 2.9 && t < 4.2) text(g, '!', x + 7, BY - 7, { farbe: '#fff196' }); } funken(g, t, 22); } },
  // Die neue Welt: Rhia neben ihrem Gott, Kris und Stephen davor
  { texte: ['t0764'], toene: [[.1, 'fire1', .6, .7], [3.4, 'strike03', .7, .8], [3.5, 'fire1', .8]], male(g, t) {
    kulisse(g, 'lava'); wesen(g, 'baaliel', t, M, 66); leute(g, 'chars4', 1, 2, t, M + 34, 68); [-84, -56, 84, 112].forEach((dx, i) => wesen(g, 'daemon', t + i * .4, M + dx, 78 + (i === 0 || i === 3 ? 18 : 0)));
    const k = klemme((t - 3.4) / 1.4); [['chars3', 5, -18], ['chars2', 5, 18]].forEach(([b, nr, dx]) => { if (k < 1) { leute(g, b, nr, 0, t, M + dx, 112); for (let i = 0; i < 26 * (t > 3.4); i++) { g.fillStyle = ['#ffdd00', '#ff8b1a', '#e73b41'][i % 3]; const q = (t * 2 + zufall(i)) % 1; g.fillRect(Math.round(M + dx + (zufall(i, 4) - .5) * 20), Math.round(112 - q * 38), 2, 3); } } else { g.fillStyle = '#1a1a2e'; g.fillRect(M + dx - 7, 109, 14, 3); g.fillRect(M + dx - 4, 107, 8, 2); g.fillStyle = raster(g, '#808898', 6); g.fillRect(M + dx - 6, 108, 12, 3); } }); funken(g, t, 30); } },
  { texte: ['t0765'], toene: [[.3, 'wind07', .6, .4]], male(g, t) { kulisse(g, 'asche'); funken(g, t, 26, ['#9aa3b6', '#e73b41', '#7f7f7f']); } },
  { texte: ['t0766'], toene: [[.6, 'punch2', .4, .7], [1.6, 'punch2', .4, .8], [2.6, 'punch2', .4, .7]], male(g, t) {
    kulisse(g, 'lava'); wesen(g, 'baaliel', t, M, 64); leute(g, 'chars4', 1, 2, t, M + 34, 66); leute(g, 'chars3', 3, 2, t, M, 102 + (Math.floor(t * 3) % 2), false, 2);
    [[-46, 100], [46, 100], [-28, 122], [28, 122], [-86, 84], [86, 84]].forEach(([dx, y], i) => wesen(g, 'daemon', t + i * .3, M + dx, y - Math.abs(Math.sin(t * 3 + i * 1.1)) * 4)); funken(g, t, 30); } },
  { texte: ['t0767', 't0768', 't0769', 't0770'], musik: 'hotb_showdown', male(g, t) { kulisse(g, 'sterne'); schleier(g, '#520a0c', .2); STERNE.forEach(([x, y], i) => stern(g, x, y, 9, t + i * .3)); funken(g, t, 16, ['#8b0d0d', '#e73b41']); } },
];

export class Bilderfolge {
  constructor(dialog, texte, ton) { this.dialog = dialog; this.texte = texte; this.ton = ton; this.offen = false; this.c = leinwand(BK, HB); this.g = this.c.getContext('2d', { alpha: false }); }
  /** letztes: Leinwand, mit der das erste Bild des Outros weiterspielt. */
  starte(bilder, fertig, letztes = null) { this.bilder = bilder; this.fertig = fertig; this.letztes = letztes; this.offen = true; this.nr = -1; this._bild(); }
  _bild() { this.nr++; this.z = this.zeit = this.tz = 0; this.raus = null; this.redet = false; if (this.nr >= this.bilder.length) { this._ende(); return; } this.b = this.bilder[this.nr]; if (this.b.musik) musik(this.b.musik); }
  _ende() { const f = this.fertig; this.offen = false; this.dialog.zeilen = null; if (f) f(); }
  schritt(dt, weiter, ueberspringen) {
    if (!this.offen) return; if (ueberspringen) { this._ende(); return; }
    const a = this.zeit, za = this.tz; this.zeit += dt; this.tz += dt;
    for (const [t, n, laut, rate, nr] of this.b.toene || []) if (this.raus == null && (nr == null ? a < t && this.zeit >= t : nr === this.z && za < t && this.tz >= t)) this.ton(n, { laut, rate });
    if (this.raus != null) { this.raus += dt; if (this.raus >= BLENDE) this._bild(); return; }
    if (this.zeit < BLENDE) return;
    if (!this.redet) { this.redet = true; this._sage(); return; }
    this.dialog.schritt(dt, weiter, false);
  }
  _sage() { const t = this.texte[this.b.texte[this.z]]; this.tz = 0; this.dialog.oben = false; this.dialog.starte([zeile(t)], () => { if (this.z + 1 < this.b.texte.length) { this.z++; this._sage(); } else this.raus = 0; }); }
  zeichne(g) {
    g.fillStyle = '#08060c'; g.fillRect(0, 0, B, H); if (!this.offen) return;
    this.g.imageSmoothingEnabled = false; this.b.male(this.g, this.zeit, this.z, this.letztes);
    const d = this.raus != null ? this.raus / BLENDE : 1 - this.zeit / BLENDE; if (d > 0) { this.g.fillStyle = raster(this.g, '#08060c', Math.min(16, d * 17)); this.g.fillRect(0, 0, BK, HB); }
    const s = this.b.beben && this.raus == null ? this.b.beben(this.zeit) : 0, n = Math.floor(this.zeit * 24); g.imageSmoothingEnabled = false; g.save(); g.beginPath(); g.rect(0, OBEN, B, HB * 2); g.clip(); const q = this.b.nah && this.b.nah(this.zeit), w = q ? BK / 2 : BK, h = q ? HB / 2 : HB; g.drawImage(this.c, q ? q[0] - w / 2 : 0, q ? q[1] - h / 2 : 0, w, h, (n * 7 % 3 - 1) * s * 2, OBEN + (n * 5 % 3 - 1) * s * 2, B, HB * 2); g.restore();
    g.fillStyle = '#8b0d0d'; g.fillRect(0, OBEN - 1, B, 1); g.fillRect(0, OBEN + HB * 2, B, 1);
    text(g, 'Esc: skip', B - 8, 3, { an: 'r', farbe: '#7f7f7f', kontur: null });
    if (this.dialog.offen) this.dialog.zeichne(g, B, H);
  }
}
