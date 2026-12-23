'use strict';
// Vorschaubild „One Last Turn“: Heinz schießt, Chaos-Diamond steht auf gleicher Höhe im Strahl, dahinter Karten, unten der Titel in einer Zeile. Die Ecke unten rechts bleibt frei (dort zeigt YouTube die Länge).
window.THUMB = {
  karten: ['Golden Ankh', 'Laser Volley', 'Intrude', 'Heavy Hit'],
  mal(B) {
    SEED = 11; const HX = 158, HF = 408, Z = 4, CX = 540, CF = 226, CY = 112, he = SHEET['future-tech-mecha-pilot-heinz'], cd = SHEET['chaos-diamond-the-cracked-keeper'];
    const hx = HX - he.j.frameWidth * Z / 2, hy = HF - he.j.frameHeight * Z, mx = hx + 88 * Z, my = hy + 19 * Z;   // Mündung
    // Hintergrund: Strahlen aus dem Einschlag, links Glut, rechts Violett
    const b = B.ebene(); box(b, 0, 0, W, H, RAMP.chaos[5]); const n = 34; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .05, w = i % 2 ? .055 : .09, p = [[CX, CY], [CX + Math.cos(a - w) * 900, CY + Math.sin(a - w) * 900], [CX + Math.cos(a + w) * 900, CY + Math.sin(a + w) * 900]]; poly(b, p, RAMP.chaos[4]); poly(b, p, dz(RAMP.chaos[3], i % 2 ? .12 : .3)); }
    for (let r = 300; r > 40; r -= 26) disc(b, CX, CY, r, dz(r < 130 ? RAMP.blood[2] : RAMP.blood[3], .1 + (300 - r) / 900)); for (let r = 250; r > 30; r -= 26) disc(b, HX, 210, r, dz(r < 130 ? RAMP.fire[3] : RAMP.fire[4], .07 + (250 - r) / 1100));
    // Karten wirbeln aus der Explosion
    const g = B.gross(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    for (const [name, x, y, s, r] of [['Heavy Hit', 1005, 640, .52, -.2], ['Intrude', 1770, 640, .52, .2], ['Laser Volley', 1480, 700, .52, .07], ['Golden Ankh', 1235, 660, .54, -.05]]) { const k = KARTE[name]; g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = '#000000'; const w = KB * s, h = KH * s; g.fillRect(-w / 2 - 9, -h / 2 - 9, w + 18, h + 18); g.drawImage(k, -w / 2, -h / 2, w, h); g.restore(); }
    // Chaos-Diamond im Strahl
    const m = B.ebene(); const kontur = (c, S, x, f, z, F, d) => { const o = document.createElement('canvas'); o.width = W; o.height = H; const q = o.getContext('2d'); q.imageSmoothingEnabled = false; q.drawImage(S.im, F * S.j.frameWidth, 0, S.j.frameWidth, S.j.frameHeight, Math.round(x - S.j.frameWidth * z / 2), Math.round(f - S.j.frameHeight * z), S.j.frameWidth * z, S.j.frameHeight * z); const u = document.createElement('canvas'); u.width = W; u.height = H; const v = u.getContext('2d'); for (const [t, col] of [[d, '#000000'], [d - 2, '#ffffff']]) { v.clearRect(0, 0, W, H); v.globalCompositeOperation = 'source-over'; v.drawImage(o, 0, 0); v.globalCompositeOperation = 'source-in'; v.fillStyle = col; v.fillRect(0, 0, W, H); for (let a = -t; a <= t; a++) for (let e = -t; e <= t; e++) if (a * a + e * e <= t * t + 1) c.drawImage(u, a, e); } c.drawImage(o, 0, 0); };
    kontur(m, cd, CX, CF, Z, 0, 4);
    const h = B.ebene(); kontur(h, he, HX, HF, Z, 0, 4);
    // Strahl und Einschlag
    const l = B.ebene(), ex = CX - 52, ey = my + 1; laser(mx, my, ex, ey, { dur: 1500, th: 44, ramp: RAMP.blood, ov: 0 }); FX.step(700, 700); FX.draw('w', l); FX.clear();
    star(ex, ey, { r: 62, ramp: RAMP.blood, dur: 1000, n: 11 }); star(ex, ey, { r: 40, ramp: RAMP.fire, dur: 1000, n: 9, z: 13 }); burst(ex, ey, { n: 230, ramp: RAMP.fire, v: [120, 620], s: [2, 6], L: [500, 1100] }); burst(ex, ey, { n: 60, ramp: RAMP.chaos, v: [120, 420], s: [3, 7], L: [600, 1100] }); for (let i = 0; i < 12; i++) FX.step(33, 33); FX.draw('w', l); FX.clear();
    // Schrift
    const s = B.ebene(); const wort = (t, x, y, k, r, al = 0) => { txt(s, t, x, y, k, '#000000', { al, sh: '#000000', shd: k }); txt(s, t, x, y, k, r[2], { al, sh: r[4], shd: 2 }); txt(s, t, x, y - 1, k, r[1], { al }); };
    box(s, 0, 258, W, 80, RAMP.gold[4]); box(s, 0, 260, W, 76, RAMP.gold[2]); box(s, 0, 262, W, 72, '#000000');   // Band, damit der Titel ruhig steht
    const k = 7, ty = 250, x0 = Math.round((W - txtW('ONE LAST TURN!', k)) / 2); wort('ONE LAST TURN!', x0, ty, k, RAMP.gold);
    const lw = 168, lh = Math.round(LOGO.height * lw / LOGO.width); s.drawImage(LOGO, 354 - lw / 2, 8, lw, lh);
  },
};
