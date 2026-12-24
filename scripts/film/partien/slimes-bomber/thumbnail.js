'use strict';
// Vorschaubild „Don't Hit the Cat!“: Stellan bleibt die Ruhe selbst, von beiden Seiten kommen Bomben, hinter ihm geht alles hoch.
// Nur Originalgrafik aus dem Spiel (Regel des Spielgestalters: keine neu gemalten Figuren): Figuren aus ihren Sheets, Explosion aus dem Kartenbild von Ida, Bombe aus Time Bomblebee.
// Pixelgrößen: Stellan Z, Explosion und Bomben Z/2, Slimes V. Die Ecke unten rechts bleibt frei (dort zeigt YouTube die Länge).
const Z = 40;
const KUNST = '/film/quelle/card-art/native/';
// Pixel eines Bildausschnitts als Leinwand; behalte(r, g, b, x, y) entscheidet je Pixel (true, false oder eigene Farbe [r, g, b])
function schnitt(im, x, y, w, h, behalte) { const k = document.createElement('canvas'); k.width = w; k.height = h; const c = k.getContext('2d', { willReadFrequently: true }); c.drawImage(im, x, y, w, h, 0, 0, w, h); if (behalte) { const d = c.getImageData(0, 0, w, h); for (let i = 0; i < w * h; i++) { const q = d.data, j = i * 4, e = behalte(q[j], q[j + 1], q[j + 2], i % w, Math.floor(i / w)); if (!e) q[j + 3] = 0; else if (e !== true) { q[j] = e[0]; q[j + 1] = e[1]; q[j + 2] = e[2]; } } c.putImageData(d, 0, 0); } return k; }
const gross = (c, k, x, y, z) => c.drawImage(k, 0, 0, k.width, k.height, Math.round(x), Math.round(y), k.width * z, k.height * z);
// harte Kontur in Bildpunkten: dasselbe Bild einfarbig ringsum versetzt
function kontur(c, k, x, y, z, d, f) { const u = document.createElement('canvas'); u.width = k.width; u.height = k.height; const q = u.getContext('2d'); q.drawImage(k, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = f; q.fillRect(0, 0, k.width, k.height); for (const a of [-d, 0, d]) for (const b of [-d, 0, d]) if (a || b) gross(c, u, x + a, y + b, z); }
// Figur aus ihrem Sheet, ohne lose Funken der Ruheanimation (nur Pixelgruppen ab 12 Pixeln)
function figur(id, f = 0) { const S = SHEET[id], w = S.j.frameWidth, h = S.j.frameHeight, k = schnitt(S.im, f * w, 0, w, h), c = k.getContext('2d'), d = c.getImageData(0, 0, w, h), da = new Uint8Array(w * h); for (let s = 0; s < w * h; s++) { if (da[s] || !d.data[s * 4 + 3]) continue; const g = [s]; da[s] = 1; for (let n = 0; n < g.length; n++) { const x = g[n] % w, y = Math.floor(g[n] / w); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const X = x + a, Y = y + b, j = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && !da[j] && d.data[j * 4 + 3]) { da[j] = 1; g.push(j); } } } if (g.length < 12) for (const j of g) d.data[j * 4 + 3] = 0; } c.putImageData(d, 0, 0); return k; }
function wort(c, t, mx, y, k, f, { schatten = '#780000', rand = 14, tief = 14 } = {}) { const M = mask(t), x = Math.round(mx - M.w * k / 2), m = (dx, dy, g, col) => { c.fillStyle = col; for (const [a, b] of M.m) c.fillRect(x + a * k - g + dx, y + (b - 3) * k - g + dy, k + 2 * g, k + 2 * g); }; m(0, tief, rand, '#000000'); m(0, 0, rand, '#000000'); m(0, tief, 0, schatten); m(0, 0, 0, f); }
window.THUMB = {
  karten: [],
  bilder: { ida: KUNST + 'Ida_the_Adept_of_Destruction.png', biene: KUNST + 'Time_Bomblebee.png' },
  mal(B) {
    const c = B.gross(), mx = 470, G = Z / 2, V = 14;
    // Idas Explosion, ohne Ida: ihre Stelle bekommt das Creme der Explosion (liegt hinter Stellan). Rechts pendelt der rot-orange Rand des Bildes weiter bis zur Bildkante.
    const E = 25, creme = [248, 244, 184], blitz = schnitt(BILD.ida, 0, 0, 76, 51, (r, g, b, x, y) => x > 23 && x < 52 && y > 14 && y < 46 && !(r > 235 && g > 220) ? creme : true), bx = mx - 38 * E, by = 560 - 28 * E;
    for (let x = 0; bx + x * E < 1920; x++) { const sp = x < 76 ? x : 62 + Math.abs(13 - (x - 76) % 26); c.drawImage(blitz, sp, 0, 1, 51, bx + x * E, by, E, 51 * E); }
    // Bomben aus beiden Richtungen
    const bo = schnitt(BILD.biene, 14, 4, 16, 15, (r, g, b, x, y) => { const X = x + 14, Y = y + 4, neutral = Math.max(r, g, b) - Math.min(r, g, b) < 14; if (r > 200 && g > 200 && X < 20) return true; return neutral && Math.max(r, g, b) < 90 && Math.hypot(X - 22.2, Y - 12.6) < 5.6 && Y < 18 || Math.max(r, g, b) < 60 && Y < 8 && X < 25; });
    const bombe = (x, y, z, dreh) => { c.save(); c.translate(x, y); if (dreh) c.scale(-1, 1); kontur(c, bo, 0, 0, z, 10, '#ffffff'); kontur(c, bo, 0, 0, z, 5, '#000000'); gross(c, bo, 0, 0, z); c.restore(); };
    bombe(270, 10, 20, true); bombe(674, 122, 20, false);
    // Stellan
    const st = figur('stellan-the-calm-cat'), sx = mx - 12 * Z, sy = 120 - 4 * Z; kontur(c, st, sx, sy, Z, 12, '#000000'); gross(c, st, sx, sy, Z);
    // Seine Slimes
    ['splashy-slime', 'fiery-slime', 'shiny-slime'].forEach((id, i) => { const k = figur(id), x = 1085 + i * 268 - k.width * V / 2, y = 1092 - k.height * V; kontur(c, k, x, y, V, 12, '#ffffff'); kontur(c, k, x, y, V, 6, '#000000'); gross(c, k, x, y, V); });
    wort(c, "DON'T", 1428, 48, 28, '#ffffff'); wort(c, 'HIT THE', 1428, 290, 18, '#ffffff', { rand: 12, tief: 10 }); wort(c, 'CAT!', 1428, 460, 36, C('#ffdd00'));
  },
};
