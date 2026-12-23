'use strict';
// Vorschaubild „One Last Turn“: Heinz und Chaos-Diamond stehen sich auf gleicher Höhe gegenüber, dazwischen die Karten, oben groß der Schriftzug, unten der Titel in einer Zeile.
// Bewusst ohne Schuss: das Bild soll den Ausgang nicht verraten. Die Ecke unten rechts bleibt frei (dort zeigt YouTube die Länge).
window.THUMB = {
  karten: ['Golden Ankh', 'Laser Volley', 'Heavy Hit'],
  mal(B) {
    SEED = 11; const Z = 4, HX = 146, HF = 420, CX = 538, CF = 268, MX = 356, MY = 150, he = SHEET['future-tech-mecha-pilot-heinz'], cd = SHEET['chaos-diamond-the-cracked-keeper'];
    // Hintergrund: Strahlen aus der Mitte, links Glut, rechts Violett
    const b = B.ebene(); box(b, 0, 0, W, H, RAMP.chaos[5]); const n = 26; for (let i = 0; i < n; i++) { const a = (i + .5) / n * 6.283, li = Math.cos(a) < 0, v = .075, p = [[MX, MY], [MX + Math.cos(a - v) * 900, MY + Math.sin(a - v) * 900], [MX + Math.cos(a + v) * 900, MY + Math.sin(a + v) * 900]]; poly(b, p, li ? RAMP.fire[6] : RAMP.chaos[4]); poly(b, p, dz(li ? RAMP.fire[5] : RAMP.chaos[3], .35)); }
    for (const [x, y, r1, r2] of [[HX, 170, RAMP.fire[4], RAMP.fire[3]], [CX, 170, RAMP.chaos[3], RAMP.chaos[2]]]) for (let r = 210; r > 20; r -= 24) disc(b, x, y, r, dz(r < 110 ? r2 : r1, .08 + (210 - r) / 900));
    // Karten in der Mitte
    const g = B.gross(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    for (const [name, x, y, s, r] of [['Heavy Hit', 925, 520, .6, -.2], ['Laser Volley', 1245, 520, .6, .2], ['Golden Ankh', 1085, 510, .68, 0]]) { const k = KARTE[name]; g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = '#000000'; const w = KB * s, h = KH * s; g.fillRect(-w / 2 - 9, -h / 2 - 9, w + 18, h + 18); g.drawImage(k, -w / 2, -h / 2, w, h); g.restore(); }
    // Die beiden Gegner
    const m = B.ebene(); const kontur = (c, S, x, f, z, F, d) => { const o = document.createElement('canvas'); o.width = W; o.height = H; const q = o.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(S.im, F * S.j.frameWidth, 0, S.j.frameWidth, S.j.frameHeight, Math.round(x - S.j.frameWidth * z / 2), Math.round(f - S.j.frameHeight * z), S.j.frameWidth * z, S.j.frameHeight * z); const u = document.createElement('canvas'); u.width = W; u.height = H; const v = u.getContext('2d'); for (const [t, col] of [[d, '#000000'], [d - 2, '#ffffff']]) { v.clearRect(0, 0, W, H); v.globalCompositeOperation = 'source-over'; v.drawImage(o, 0, 0); v.globalCompositeOperation = 'source-in'; v.fillStyle = col; v.fillRect(0, 0, W, H); for (let a = -t; a <= t; a++) for (let e = -t; e <= t; e++) if (a * a + e * e <= t * t + 1) c.drawImage(u, a, e); } c.drawImage(o, 0, 0); };
    kontur(m, he, HX, HF, Z, 0, 4); kontur(m, cd, CX, CF, Z, 0, 4);
    // Titelband und Schriftzug
    const s = B.ebene(); const wort = (t, x, y, k, r, al = 0) => { txt(s, t, x, y, k, '#000000', { al, sh: '#000000', shd: k }); txt(s, t, x, y, k, r[2], { al, sh: r[4], shd: 2 }); txt(s, t, x, y - 1, k, r[1], { al }); };
    box(s, 0, 258, W, 80, RAMP.gold[4]); box(s, 0, 260, W, 76, RAMP.gold[2]); box(s, 0, 262, W, 72, '#000000'); wort('ONE LAST TURN!', Math.round((W - txtW('ONE LAST TURN!', 7)) / 2), 250, 7, RAMP.gold);
    const l = B.gross(), lw = 1110, lh = Math.round(LOGO.height * lw / LOGO.width); l.drawImage(LOGO, 960 - lw / 2, 12, lw, lh);
  },
};
