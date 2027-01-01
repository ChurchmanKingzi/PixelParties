// HOUR OF THE BEAST: Intro und Outro. Oben ein lebendes Bild (320×128, doppelt gezeigt), darunter erzählt das gemeinsame Dialogfenster. Jedes Bild malt sich allein
// aus seiner Zeit t (Sekunden) und der Nummer der Textzeile; weiter geht es nur mit Leertaste, Enter oder Klick, Escape überspringt alles.
// Kulissen: PixelLab (tools/pixellab.py, tools/kulissen.py). Alle Figuren sind Originalsprites: der Kult aus dem RPG-Maker-Spiel, The Root, Baaliel und die Horned
// Demons aus Pixel Parties. Das Outro stellt zwei Karten nach: „Demonic Invasion“ (Baaliel taucht aus dem brennenden Riss auf) und „First Contact“ (er tritt mit
// seinen Horned Demons heraus, Beato kommt dazu; Spielgestalter 2.1.2027: Sie flieht NICHT, in der Geschichte vernichtet sie die meisten seiner Dämonen).
import { ladeBlatt, leinwand } from '../../shared/sprites.js';
import { raster } from '../../shared/kasten.js';
import { text } from '../../shared/schrift.js';
import { musik } from '../../shared/bruecke.js';
import { B, H, BK, dasBild, figur, flamme, bayer } from './bild.js';
import { zeile } from './figuren.js';
const HB = 128, M = BK / 2, OBEN = 12, BLENDE = .8, NACHHALL = 1.6, SCHLUSSBLENDE = 2, DUNKEL = 1;      // nach dem letzten Satz eines Endes steht das Bild noch, blendet langsam aus und bleibt kurz schwarz
const klemme = (k) => Math.max(0, Math.min(1, k)), sanft = (k) => { k = klemme(k); return k * k * (3 - 2 * k); };
const blatt = {};
export const ladeFiguren = () => Promise.all([['root', 'creature:the-root-of-all-evil'], ['baaliel', 'hero:baaliel-the-demon-general'], ['daemon', 'creature:horned-demon'], ['mutter', 'creature:klaus-mom']].map(async ([k, q]) => { blatt[k] = await ladeBlatt(q); if (k === 'root') blatt.riese = verdoppelt(blatt.root); }));      // The Root überragt den Wald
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

/** Gerasterter Schatten unter den Füßen, rechts unten etwas länger (Licht von oben links). Auf der Karte (kult) hat das Original keinen: `schatten` aus. */
let schatten = true;
function boden(g, x, y, w) { if (!schatten) return; for (let dy = -2; dy <= 2; dy++) { const b = Math.round(w * Math.sqrt(1 - (dy / 2.6) ** 2)); for (let dx = -b; dx <= b + 2; dx++) if (bayer(Math.round(x) + dx, Math.round(y) + dy) < (Math.abs(dx) < b * .6 ? 11 : 6)) { g.fillStyle = '#08060c'; g.fillRect(Math.round(x) + dx, Math.round(y) + dy, 1, 1); } } }
/** Gegenstand von PixelLab; (x, y) = Mitte der Unterkante. */
function ding(g, n, x, y, spiegel = false) { const b = dasBild('ding_' + n); if (!b) return; boden(g, x, y - 1, b.width * .46); g.save(); g.translate(Math.round(x), Math.round(y)); if (spiegel) g.scale(-1, 1); g.drawImage(b, -Math.floor(b.width / 2), -b.height); g.restore(); }
/** Sprite von Pixel Parties; (x, y) = Mitte der Unterkante. bis: nur die oberen Anteile zeigen (taucht auf). */
function wesen(g, n, t, x, y, bis = 1, spiegel = false) {
  const b = blatt[n]; if (!b) return; const h = Math.round(b.h * klemme(bis)); if (!h) return; if (bis === 1 && (n === 'daemon' || n === 'mutter')) boden(g, x, y - 1, 8);
  g.save(); g.translate(Math.round(x), Math.round(y)); if (spiegel) g.scale(-1, 1); g.drawImage(b.bild, b.frame(t) * b.w, 0, b.w, h, -Math.floor(b.w / 2), -h, b.w, h); g.restore();
}
const leute = (g, blattname, nr, dir, t, x, y, geht = false, pat = 1) => { boden(g, x, y - 1, 8); figur(g, blattname, nr, dir, geht ? [1, 2, 1, 0][Math.floor(t * 5) % 4] : pat, Math.round(x) - 12, Math.round(y) - 32); };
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
  schatten = false;
  g.fillStyle = '#000000'; g.fillRect(0, 0, BK, HB); g.drawImage(dasBild('boden'), 80, 0, 160, 120, 80, 4, 160, 120); g.drawImage(dasBild('oben'), 80, 0, 160, 120, 80, 4, 160, 120);
  for (const n of ['EIngang', 'Rachel', 'Erwin', 'Rhia', 'Asriel', 'DoorLeft', 'DoorRight']) g.drawImage(dasBild('bild_FogOfWar' + n), 80, 0, 160, 120, 80, 4, 160, 120);      // wie im Spiel: Die Nachbarräume liegen im Dunkeln, sonst endet das Licht mit einer hellen Kante
  for (const [x, y, d, p] of [[8, 4, 0, 0], [9, 4, 0, 1], [10, 4, 0, 2], [11, 4, 2, 0], [8, 6, 1, 0], [9, 6, 1, 1], [10, 6, 1, 2], [11, 6, 3, 0]]) figur(g, 'chars1', 7, d, p, x * 16 - 4, y * 16 - 12);
  leute(g, 'chars1', 2, 2, t, M, 52); for (const [b, nr, x, y, d] of [['chars2', 5, 112, 68, 1], ['chars1', 5, 208, 68, 3], ['chars4', 5, 104, 92, 1], ['chars4', 1, 216, 92, 3], ['chars3', 1, 120, 116, 0], ['chars2', 1, 200, 116, 0], ['chars3', 5, 160, 120, 0]]) leute(g, b, nr, d, t, x, y);
  g.globalAlpha = .55 + Math.floor(Math.sin(t * 7) * 1.5) * .02; g.drawImage(dasBild('bild_LightmapRitual'), 80, 0, 160, 120, 80, 4, 160, 120); g.globalAlpha = 1; flamme(g, t, 120, 28); flamme(g, t, 200, 28); schatten = true;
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
    kulisse(g, 'wurzel'); const k = sanft((t - .3) / 2.3); g.save(); g.beginPath(); g.rect(0, 0, BK, 125); g.clip(); wesen(g, 'riese', t, M, 126 + (1 - k) * 128); g.restore();
    if (k < 1) for (let i = 0; i < 34; i++) { const q = (t * 2 + zufall(i)) % 1; g.fillStyle = i % 3 ? '#5a341a' : '#270d0c'; g.fillRect(Math.round(M + (zufall(i, 1) - .5) * 92 * (1 + q * .6)), Math.round(125 - Math.sin(q * 3.1) * 26), 2, 2); } funken(g, t, 10, ['#8b0d0d', '#e73b41']); } },
];
const BX = 128, BY = 66;      // Mitte des Risses auf der Lichtung
/** Erstes Bild jedes Endes: Der letzte Raum des Spiels lebt weiter, der Kreis beginnt zu glühen. */
const ritual = (ids, glueht = true) => ({ texte: ids, musik: 'hotb_showdown', toene: [[.4, 'earth03', .8, .6], [1.6, 'earth08', .8, .5], [2.6, 'strike03', .6, .5]], beben: (t) => (glueht && t > .4 ? 1 : 0), male(g, t, nr, letztes) {
  g.fillStyle = '#000000'; g.fillRect(0, 0, BK, HB); if (letztes) { g.drawImage(letztes, 0, 0, BK, HB, 0, 0, BK, HB); flamme(g, t, 120, 24 - letztes.ab); flamme(g, t, 200, 24 - letztes.ab); } if (glueht) { glut(g, M, 82 - (letztes ? letztes.ab : 8), 26 + Math.max(0, t - 1) * 9 + Math.sin(t * 5) * 2); funken(g, t, 30); } } });
export const OUTRO = [
  ritual(['t0762']),
  // Demonic Invasion: Der Riss platzt auf, erst die Hörner, dann der Kopf
  { texte: ['o_baaliel'], musik: 'baaliel', nah: (t) => t > 2.3 && [BX, BY + 2], toene: [[.9, 'explode1', .9, .8], [1, 'shatter', .5, .6], [2.2, 'fire1', .7, .7], [3.2, 'earth08', .8, .5]], beben: (t) => (t > .9 && t < 1.9 ? 2 : t < 3.6 && t > 2.4 ? 1 : 0), male(g, t) {
    kulisse(g, 'lichtung'); const gr = t < .9 ? 0 : .35 + .65 * sanft((t - .9) / .35) + Math.sin(t * 3) * .015; riss(g, t, BX, BY, gr); g.save(); g.beginPath(); g.rect(0, 0, BK, BY + 21); g.clip(); wesen(g, 'baaliel', t, BX, BY + 34 + (1 - sanft((t - 2.6) / 1.8)) * 30); g.restore(); if (t > .9) funken(g, t, 26); if (t > .9 && t < 1.05) schleier(g, '#fff196', .8); } },
  // First Contact: Er steht draußen, seine Dämonen sind da. Dann kommt Beato, ruhig und ohne Angst, bleibt vor ihnen stehen, und es wird dunkel
  { texte: ['t0763'], mind: 8.6, toene: [[.3, 'punch2', .6, .6], [.9, 'footstep', .6, .8], [1.3, 'footstep', .6, .9], [1.7, 'footstep', .6, .75], ...[0, 1, 2, 3, 4, 5].map(i => [4.9 + i * .45, 'footstep', .3, 1.5])], male(g, t) {
    kulisse(g, 'lichtung'); riss(g, t, BX, BY - 14, 1); const s = sanft(t / .5); wesen(g, 'baaliel', t, BX, BY + 22 + s * 6 - Math.sin(klemme(t / .5) * 3.1) * 9);
    [[-34, 34, .9], [34, 32, 1.3], [2, 54, 1.7]].forEach(([dx, dy, ab], i) => { const k = sanft((t - ab) / .5); if (k > 0) wesen(g, 'daemon', t + i, BX + dx * k, BY + 6 + (dy - 6 + 8) * k - Math.sin(k * 3.1) * 10); });
    const m = dasBild('beato'), da = klemme((t - 4.8) / 2.7), x = BK + 4 - da * 108, hopp = da > 0 && da < 1 ? Math.abs(Math.sin((t - 4.8) * 7)) * 2 : 0; if (da > 0) { boden(g, x + 10, BY + 8 + m.height - 1, 7); g.drawImage(m, Math.round(x), Math.round(BY + 8 - hopp)); } funken(g, t, 22); } },
  // Die neue Welt: Rhia neben ihrem Gott, Kris und Stephen davor
  { texte: ['t0764'], toene: [[.1, 'fire1', .6, .7], [3.4, 'strike03', .7, .8], [3.5, 'fire1', .8]], male(g, t) {
    kulisse(g, 'lava'); wesen(g, 'baaliel', t, M, 66); leute(g, 'chars4', 1, 2, t, M + 34, 68); [-84, -56, 84, 112].forEach((dx, i) => wesen(g, 'daemon', t + i * .4, M + dx, 78 + (i === 0 || i === 3 ? 18 : 0)));
    const k = klemme((t - 3.4) / 1.4); [['chars3', 5, -18], ['chars2', 5, 18]].forEach(([b, nr, dx]) => { if (k < 1) { leute(g, b, nr, 0, t, M + dx, 112); for (let i = 0; i < 26 * (t > 3.4); i++) { g.fillStyle = ['#ffdd00', '#ff8b1a', '#e73b41'][i % 3]; const q = (t * 2 + zufall(i)) % 1; g.fillRect(Math.round(M + dx + (zufall(i, 4) - .5) * 20), Math.round(112 - q * 38), 2, 3); } } else { g.fillStyle = '#1a1a2e'; g.fillRect(M + dx - 7, 109, 14, 3); g.fillRect(M + dx - 4, 107, 8, 2); g.fillStyle = raster(g, '#808898', 6); g.fillRect(M + dx - 6, 108, 12, 3); } }); funken(g, t, 30); } },
  { texte: ['t0765'], toene: [[.3, 'wind07', .6, .4]], male(g, t) { kulisse(g, 'asche'); funken(g, t, 26, ['#9aa3b6', '#e73b41', '#7f7f7f']); } },
  { texte: ['t0766'], toene: [[.6, 'punch2', .4, .7], [1.6, 'punch2', .4, .8], [2.6, 'punch2', .4, .7]], male(g, t) {
    kulisse(g, 'lava'); wesen(g, 'baaliel', t, M, 64); leute(g, 'chars4', 1, 2, t, M + 34, 66); leute(g, 'chars3', 3, 2, t, M, 102 + (Math.floor(t * 3) % 2), false, 2);
    [[-46, 100], [46, 100], [-28, 122], [28, 122], [-86, 84], [86, 84]].forEach(([dx, y], i) => wesen(g, 'daemon', t + i * .3, M + dx, y - Math.abs(Math.sin(t * 3 + i * 1.1)) * 4)); funken(g, t, 30); } },
  { texte: ['t0767'], musik: 'hotb_showdown', male(g, t) { kulisse(g, 'sterne'); schleier(g, '#520a0c', .2); STERNE.forEach(([x, y], i) => stern(g, x, y, 9, t + i * .3)); funken(g, t, 16, ['#8b0d0d', '#e73b41']); } },
];

const ANKUNFT = OUTRO[1];
// ── Die Enden der falschen Anklagen (Ablauf davor: tools/anklage.py). Sie verraten nie, wer es wirklich war. ──
/** Busch aus der Lichtung geschnitten: Mitte (x, y). */
function busch(g, x, y) { const b = dasBild('kulisse_lichtung'); if (!b) return; g.save(); g.beginPath(); g.ellipse(x, y, 25, 21, 0, 0, 7); g.fillStyle = '#08060c'; g.fill(); g.beginPath(); g.ellipse(x, y, 24, 20, 0, 0, 7); g.clip(); g.drawImage(b, 39, 84, 52, 42, Math.round(x - 26), Math.round(y - 21), 52, 42); g.restore(); }
const wurzelwald = (ids, mehr, o = {}) => ({ texte: ids, ...o, male(g, t, nr) { kulisse(g, 'wurzel'); wesen(g, 'riese', t, M, 126); mehr(g, t, nr); } });
const ENDE_RHIA = [
  ritual(['re_1']),
  { ...INTRO[INTRO.length - 1], texte: ['re_2'], musik: 'hotb_demonic' },
  wurzelwald(['re_3'], (g, t) => { const h = Math.abs(Math.sin(t * 5)) * 4; leute(g, 'chars1', 5, 0, t, M - 62, 118 - h); leute(g, 'chars2', 5, 0, t, M + 58, 122); leute(g, 'chars3', 5, 0, t, M + 88, 118); if (Math.floor(t / 2) % 2) text(g, '...', M + 86, 76, { farbe: '#e2d8cb' }); }, { toene: [[1.2, 'punch2', .3, 1.4], [3, 'cancel1', .3, .5]] }),
  { texte: ['re_4'], toene: [[.3, 'earth08', .9, .5], [1.1, 'earth04', .9, .7], [1.9, 'explode2', .6, .7], [2.9, 'earth08', .9, .4], [3.8, 'explode1', .6, .6]], beben: (t) => (t > .3 && t < 5 ? 1 : 0), male(g, t) {
    kulisse(g, 'asche'); [['root', 38, 86, .3], ['root', 268, 90, 1], ['riese', 112, 118, 1.8], ['riese', 226, 124, 2.8], ['riese', 30, 130, 3.7], ['riese', 300, 130, 4.1]].forEach(([n, x, y, ab], i) => { const k = sanft((t - ab) / 1.1), h = n === 'riese' ? 128 : 64; if (k <= 0) return; g.save(); g.beginPath(); g.rect(0, 0, BK, y); g.clip(); wesen(g, n, t + i, x, y + (1 - k) * h); g.restore(); }); funken(g, t, 20, ['#5a341a', '#e73b41', '#8b0d0d']); } },
  wurzelwald(['re_5'], (g, t) => { const x = M - 60 + Math.sin(t * .9) * 14; leute(g, 'chars1', 5, Math.cos(t * .9) > 0 ? 1 : 3, t, x, 120, true); [0, 1, 2].forEach((i) => ding(g, i % 2 ? 'erde1' : 'erde2', M + 52 + i * 42, 123 - i % 2 * 7, i === 2)); g.fillStyle = '#66b6ff'; for (let i = 0; i < 5; i++) { const q = (t * 2 + i / 5) % 1; g.fillRect(Math.round(x + 10 + i), Math.round(98 + q * 20), 1, 2); } }, { toene: [[.6, 'footstep', .4, 1], [1.9, 'footstep', .4, 1.1], [3.2, 'footstep', .4, .9]] }),
  wurzelwald(['re_6'], (g, t) => { const x = 252, y = 104; busch(g, x, y); const b = dasBild('chars3'); if (b) { g.save(); g.beginPath(); g.ellipse(x, y - 1, 9, 8, 0, 0, 7); g.clip(); figur(g, 'chars3', 5, 2, 1, x - 12, y - 15); g.restore(); } if (t > 2.4) { const k = Math.min(1, (t - 2.4) * 5); text(g, '!', x - 1, y - 34 - Math.round(Math.sin(k * 3.1) * 4), { farbe: '#fff196' }); } }, { musik: 'hotb_showdown', toene: [[2.4, 'key', .6, 1.2]] }),
];
/** Beide Götter auf der Lichtung; kampf = sie gehen aufeinander los. */
function duell(g, t, k, kampf) {
  kulisse(g, 'lichtung'); const stoss = kampf ? Math.max(0, Math.sin(t * 3.4)) ** 3 : 0, bx = 92 + stoss * 58, ry = 126 + (1 - k) * 128;
  riss(g, t, 88, 60, sanft(t / .5 + (kampf ? 1 : 0))); g.save(); g.beginPath(); g.rect(0, 0, BK, 125); g.clip(); wesen(g, 'riese', t, 224 - stoss * 8 + (kampf ? Math.sin(t * 13) * 1.5 : 0), ry); g.restore();
  wesen(g, 'baaliel', t, bx, 96 - stoss * 22 + (1 - k) * 20, k); if (kampf) { [[-30, 108], [-8, 120], [20, 112]].forEach(([dx, y], i) => wesen(g, 'daemon', t + i, 92 + dx + Math.max(0, Math.sin(t * 3.4 - .6 - i * .4)) * 60, y - Math.abs(Math.sin(t * 5 + i)) * 6));
    const q = (t * 3.4 / Math.PI / 2) % 1; if (q > .2 && q < .42) { const r = 8 + (q - .2) * 110; for (const [f, farbe] of [[1, '#e73b41'], [.72, '#ff8b1a'], [.45, '#fff196']]) { g.fillStyle = raster(g, farbe, 16 - (q - .2) * 50); g.beginPath(); g.ellipse(180, 78, r * f, r * f * .85, 0, 0, 7); g.fill(); } } }
  funken(g, t, kampf ? 44 : 24);
}
const ENDE_STEPHEN = [
  ritual(['se_1']),
  { texte: ['se_2'], musik: 'hotb_demonic', toene: [[.1, 'explode1', .9, .8], [.4, 'earth08', .9, .5], [1.2, 'earth04', .9, .6], [2.4, 'explode2', .6, .6]], beben: (t) => (t < 2.6 ? 1 : 0), male(g, t) { duell(g, t, sanft((t - .5) / 2), false); } },
  { texte: ['se_3'], musik: 'hotb_godslayer', toene: Array.from({ length: 12 }, (_, i) => [[.4 + i * 1.85, 'explode1', .6, .9 + i % 3 * .15], [.3 + i * 1.85, 'punch7', .8, .7], [1.2 + i * 1.85, 'earth03', .6, .7]]).flat(), beben: (t) => ((t * 3.4 / Math.PI / 2) % 1 < .45 ? 2 : 0), male(g, t) { duell(g, t, 1, true); } },
  { texte: ['se_4'], musik: 'hotb_showdown', toene: [[.1, 'wind07', .7, .3]], male(g, t) { if (t < .5) { g.fillStyle = '#fff196'; g.fillRect(0, 0, BK, HB); return; } kulisse(g, 'krater'); schleier(g, '#fff196', .6 - (t - .5) * .5); for (let i = 0; i < 20; i++) { const q = (t * .12 + zufall(i)) % 1; g.fillStyle = raster(g, '#808898', (1 - q) * 7); g.beginPath(); g.ellipse(70 + zufall(i, 1) * 180, 96 - q * 90, 5 + q * 11, 4 + q * 7, 0, 0, 7); g.fill(); } } },
  { texte: ['se_5', 'se_6'], toene: [[.5, 'item1', .7, 1], [.1, 'item1', .8, 1.2, 1]], male(g, t, nr) {
    kulisse(g, 'krater'); const x = 62, y = 123; ding(g, 'schild', x, y); text(g, 'HOLE', x + 1, y - 48, { an: 'm', farbe: '#270d0c', kontur: null }); text(g, 'HOLE', x, y - 49, { an: 'm', farbe: '#f7e0b5', kontur: null });
    leute(g, 'chars2', 1, 2, t, x + 40, y - (nr ? Math.abs(Math.sin(t * 7)) * 4 : 0)); const k = Math.min(40, t * 7), geht = t < 5.7, hopp = (i) => (geht ? Math.abs(Math.sin(t * 8 + i)) * 2 : 0);      // die Kundschaft: ein Bauernjunge, Klaus' Mom und Beato
    leute(g, 'chars4', 3, 3, t, 184 - k, y - 1, geht); wesen(g, 'mutter', t, 222 - k, y - hopp(1)); { const m = dasBild('beato'); if (m) g.drawImage(m, Math.round(250 - k), Math.round(y - 27 - hopp(2))); } } },
];
const ENDE_KRIS = [
  ritual(['me_1', 'me_2']),
  { ...INTRO[INTRO.length - 1], texte: ['me_3'], musik: 'hotb_demonic' },
  // Asriel jubelt, Stephen langweilt sich, Rhia liegt gefesselt daneben
  wurzelwald(['me_4'], (g, t) => { leute(g, 'chars1', 5, 0, t, M - 62, 118 - Math.abs(Math.sin(t * 5)) * 4); leute(g, 'chars2', 5, 0, t, M + 58, 120); leute(g, 'chars5', 0, 2, t, M + 92, 122); if (Math.floor(t / 2) % 2) text(g, '...', M + 56, 78, { farbe: '#e2d8cb' }); }, { toene: [[1.2, 'punch2', .3, 1.4], [3, 'cancel1', .3, .5]] }),
  // Kris ist ein Bäumchen geworden; Asriel gießt es und hört nicht zu
  wurzelwald(['me_5', 'me_6'], (g, t, nr) => { wesen(g, 'root', t, 262, 124); leute(g, 'chars1', 5, 1, t, 222, 120); g.fillStyle = '#66b6ff'; for (let i = 0; i < 5; i++) { const q = (t * 2 + i / 5) % 1; g.fillRect(Math.round(234 + i), Math.round(98 + q * 20), 1, 2); }
    if (nr && Math.floor(t * 1.5) % 2) text(g, 'EXAMPLE!', 262, 52, { an: 'm', farbe: '#f4ae64', kontur: '#08060c' }); }, { musik: 'hotb_showdown', toene: [[.4, 'wind07', .5, .6], [.2, 'wind07', .6, .8, 1]] }),
];
// ── Ende „gehoert“: Asriel überführt UND Stephen vertraut Kris genug, um auf seine Warnung vor dem falschen Kreis zu hören (tools/gespraech.py) ──
const ENDE_GEHOERT = [
  { ...ritual(['ge_1'], false), toene: [[.6, 'clock', .5, .7], [1.6, 'clock', .5, .7], [2.6, 'clock', .5, .7]] },
  { texte: ['ge_2'], toene: STERNE.map((_, i) => [1.2 + i * .6, 'clock', .45, 1.2 - i * .1]), male(g, t) { kulisse(g, 'sterne'); g.fillStyle = '#8b0d0d'; for (let i = 0; i < 5; i++) linie(g, ...STERNE[i * 2 % 5], ...STERNE[(i * 2 + 2) % 5], 1 - klemme((t - 1.2 - i * .6) / .5)); STERNE.forEach(([x, y], i) => { const k = t - 1.6 - i * .6; if (k < .4) stern(g, x, y, k < 0 ? 9 : .1, t + i * .3); }); } },
  { texte: ['ge_3'], toene: [[1.4, 'footstep', .5, .7], [2.4, 'footstep', .4, .75], [3.4, 'footstep', .3, .8]], male(g, t) { kulisse(g, 'lava'); wesen(g, 'baaliel', t, M, 70); text(g, '...', M - 6, 22, { farbe: '#e2d8cb' }); const k = Math.max(0, t - 1.2) * 15; [[-46, 104, -1], [-82, 88, -1], [46, 104, 1], [82, 88, 1], [-20, 122, -1], [20, 122, 1]].forEach(([dx, y, r], i) => wesen(g, 'daemon', t + i * .3, M + dx + r * k, y - (k ? Math.abs(Math.sin(t * 7 + i)) * 3 : 0))); funken(g, t, 16); } },
  { texte: ['ge_4'], toene: [[1, 'item1', .6, 1], [3, 'item1', .6, 1.2], [5, 'item1', .6, 1.1]], male(g, t) {      // alle stehen auf dem Platz (ab y = 76); wer weiter hinten steht, wird zuerst gemalt
    kulisse(g, 'kirchhof'); leute(g, 'chars2', 1, 3, t, 292, 108); leute(g, 'chars3', 5, 2, t, 221, 95); leute(g, 'chars2', 5, 2, t, 245, 95); ding(g, 'kuchentisch', 236, 121); const k = Math.min(40, t * 9), geht = k < 40, hopp = geht ? Math.abs(Math.sin(t * 8)) * 2 : 0;
    wesen(g, 'mutter', t, 138 + k, 112 - hopp); leute(g, 'chars4', 5, 1, t, 104 + k, 117, geht); leute(g, 'chars3', 1, 1, t, 72 + k, 121, geht); } },
  { texte: ['ge_5'], toene: [[.8, 'punch2', .4, 1.2], [2.2, 'punch2', .4, .9], [3.6, 'punch2', .4, 1.2]], male(g, t) {
    const wer = Math.floor(t / 1.4) % 2, hopp = (an) => (an ? Math.abs(Math.sin(t * 9)) * 3 : 0); kulisse(g, 'kerker'); leute(g, 'chars1', 5, 1, t, 100, 109 - hopp(!wer)); leute(g, 'chars4', 1, 3, t, 222, 109 - hopp(wer)); g.drawImage(dasBild('ding_gitter'), 0, 0);
    text(g, wer ? 'SIX!' : 'FIVE!', wer ? 222 : 100, 58, { an: 'm', farbe: wer ? '#ba74ff' : '#e73b41', kontur: '#08060c' }); } },
];
/** Die fünf Enden, je nachdem, wen Kris beschuldigt. geloest: nur das richtige bringt die Belohnung. */
export const ENDEN = {
  asriel: { nr: 1, titel: 'Nobody Listens to Kris', bilder: OUTRO, geloest: true },
  rhia: { nr: 2, titel: 'Deep Roots', bilder: ENDE_RHIA },
  stephen: { nr: 3, titel: 'A Very Large Hole', bilder: ENDE_STEPHEN },
  kris: { nr: 4, titel: 'Everybody Listens to Kris', bilder: ENDE_KRIS },
  gehoert: { nr: 5, titel: 'Somebody Listens to Kris', bilder: ENDE_GEHOERT, geloest: true, gut: true },
};

export class Bilderfolge {
  constructor(dialog, texte, ton) { this.dialog = dialog; this.texte = texte; this.ton = ton; this.offen = false; this.c = leinwand(BK, HB); this.g = this.c.getContext('2d', { alpha: false }); }
  /** letztes: Leinwand, mit der das erste Bild des Outros weiterspielt. */
  starte(bilder, fertig, letztes = null) { this.bilder = bilder; this.fertig = fertig; this.letztes = letztes; this.ende = !!letztes; this.offen = true; this.nr = -1; this._bild(); }
  _bild() { this.nr++; this.z = this.zeit = this.tz = 0; this.raus = null; this.stumm = null; this.redet = false; if (this.nr >= this.bilder.length) { this._ende(); return; } this.b = this.bilder[this.nr]; if (this.b.musik) musik(this.b.musik); }
  _ende() { const f = this.fertig; this.offen = false; this.dialog.zeilen = null; if (f) f(); }
  schritt(dt, weiter, ueberspringen) {
    if (!this.offen) return; if (ueberspringen) { this._ende(); return; }
    const a = this.zeit, za = this.tz; this.zeit += dt; this.tz += dt;
    for (const [t, n, laut, rate, nr] of this.b.toene || []) if (this.raus == null && (nr == null ? a < t && this.zeit >= t : nr === this.z && za < t && this.tz >= t)) this.ton(n, { laut, rate });
    if (this.raus != null) { this.raus += dt; if (this.raus >= (this.schluss ? SCHLUSSBLENDE + DUNKEL : BLENDE)) this._bild(); return; }
    if (this.stumm != null) { this.stumm += dt; if (weiter || (this.zeit >= (this.b.mind || 0) && this.stumm >= (this.schluss ? NACHHALL : 0))) this.raus = 0; return; }
    if (this.zeit < BLENDE) return;
    if (!this.redet) { this.redet = true; this._sage(); return; }
    this.dialog.schritt(dt, weiter, false);
  }
  _sage() { const t = this.texte[this.b.texte[this.z]]; this.tz = 0; this.dialog.oben = false; this.dialog.starte([zeile(t)], () => { if (this.z + 1 < this.b.texte.length) { this.z++; this._sage(); } else this.stumm = 0; }); }
  /** Letztes Bild eines Endes? */
  get schluss() { return this.ende && this.nr === this.bilder.length - 1; }
  zeichne(g) {
    g.fillStyle = '#08060c'; g.fillRect(0, 0, B, H); if (!this.offen) return;
    this.g.imageSmoothingEnabled = false; this.b.male(this.g, this.zeit, this.z, this.letztes);
    const d = this.raus != null ? this.raus / (this.schluss ? SCHLUSSBLENDE : BLENDE) : 1 - this.zeit / BLENDE; if (d > 0) { this.g.fillStyle = raster(this.g, '#08060c', Math.min(16, d * 17)); this.g.fillRect(0, 0, BK, HB); }
    const s = this.b.beben && this.raus == null ? this.b.beben(this.zeit) : 0, n = Math.floor(this.zeit * 24); g.imageSmoothingEnabled = false; g.save(); g.beginPath(); g.rect(0, OBEN, B, HB * 2); g.clip(); const q = this.b.nah && this.b.nah(this.zeit), w = q ? BK / 2 : BK, h = q ? HB / 2 : HB; g.drawImage(this.c, q ? q[0] - w / 2 : 0, q ? q[1] - h / 2 : 0, w, h, (n * 7 % 3 - 1) * s * 2, OBEN + (n * 5 % 3 - 1) * s * 2, B, HB * 2); g.restore();
    g.fillStyle = '#8b0d0d'; g.fillRect(0, OBEN - 1, B, 1); g.fillRect(0, OBEN + HB * 2, B, 1);
    text(g, 'Esc: skip', B - 8, 3, { an: 'r', farbe: '#7f7f7f', kontur: null });
    if (this.schluss && this.raus != null) { g.fillStyle = raster(g, '#000000', Math.min(16, d * 17)); g.fillRect(0, 0, B, H); }      // auch Rahmen und Hinweis versinken im Schwarz
    if (this.dialog.offen) this.dialog.zeichne(g, B, H);
  }
}
