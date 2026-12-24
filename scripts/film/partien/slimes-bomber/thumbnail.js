'use strict';
// Zwei Vorschaubilder zum Gegeneinander-Testen (YouTube Studio: „Testen und vergleichen“): `mal` = Hauptmotiv, `varianten.katze` = Stellan.
// Hauptmotiv: ein Slime hat eine Bombe verschluckt. Eine Figur, ein Gefühl, zwei kurze Wörter – muss in 168×94 Bildpunkten (Handy) noch lesbar sein.
// Das Bild verrät den Ausgang nicht; die Ecke unten rechts bleibt frei (dort zeigt YouTube die Länge).
const c_ = a => a.map(C);
const GRUEN = c_(['#e5fae7', '#b3f9b8', '#66ff71', '#3ddc57', '#20ac37', '#167927', '#1a4128']), BLAU = c_(['#e5f5fa', '#b4dff8', '#66d9ff', '#1ca9fd', '#0351c9', '#02398c', '#14285a']), GLUT = c_(['#fffbd2', '#ffe23d', '#ffb91a', '#ff7d00', '#ff491a', '#c80000', '#780000']), EISEN = c_(['#808898', '#535353', '#3e3e51', '#282834', '#1a1a2e', '#12101f', '#08060c']);
function strahlen(Z, mx, my, n, hell, dunkel, { w = 0, weit = 260 } = {}) { for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const a = Math.atan2(y - my, x - mx) + w, q = Math.hypot(x - mx, y - my), s = ((a / 6.2832 * n) % 1 + 1) % 1 < .5; Z[y * GW + x] = Ma.stufe(s ? hell : dunkel, q / weit, x, y, .5); } }
function funke(L, x, y, r) { Ma.stern(L, x, y, r, 9, C('#ff491a'), { innen: .5, w: .2, wild: .2 }); Ma.stern(L, x, y, r * .8, 9, C('#ffdd00'), { innen: .55, w: .35, wild: .15 }); Ma.stern(L, x, y, r * .54, 8, '#ffffff', { innen: .65, w: .1 }); }
function bombe(L, x, y, r) { Ma.koerper(L, Ma.ell(x, y, r, r), EISEN, { R: r, hell: .6, spanne: .72, rand: '#000000', dicke: 2 }); Ma.fuelle(L, Ma.ell(x - r * .4, y - r * .46, r * .26, r * .15, -.7), '#ffffff'); Ma.fuelle(L, Ma.ell(x - r * .06, y - r * .66, r * .08, r * .06), '#ffffff'); }
// brennende Bombe mit kurzer Schnur; w = Richtung der Schnur
function brenner(Z, x, y, r, w, { f = 1 } = {}) { const L = Ma.ebene(), u = (a, q) => [x + Math.cos(a) * r * q, y + Math.sin(a) * r * q], ende = u(w + .3, 1.75), s = Ma.bogen([u(w, 1), u(w, 1.35), u(w + .1, 1.6), ende], Math.max(1.6, r * .09));
  Ma.fuelle(L, Ma.dick(s, 1.6), '#000000'); Ma.fuelle(L, s, C('#ffe469')); Ma.fuelle(L, Ma.kap(...u(w, .9), ...u(w, 1.12), r * .3), '#000000'); Ma.fuelle(L, Ma.kap(...u(w, .9), ...u(w, 1.1), r * .3 - 2), C('#535353')); bombe(L, x, y, r); Ma.mitRand(Z, L, [2, '#000000'], [3, '#ffffff']); const F = Ma.ebene(); funke(F, ...ende, r * .85 * f); Ma.auf(Z, F); }
const tropfen = (L, x, y, s, w) => { const d = Ma.bund(0, Ma.ell(x, y, s, s), Ma.viel([[x + Math.cos(w) * s * 2.6, y + Math.sin(w) * s * 2.6], [x + Math.cos(w + 1.35) * s, y + Math.sin(w + 1.35) * s], [x + Math.cos(w - 1.35) * s, y + Math.sin(w - 1.35) * s]])); Ma.fuelle(L, Ma.dick(d, 2), '#000000'); Ma.fuelle(L, d, C('#66d9ff')); Ma.fuelle(L, Ma.ell(x - s * .3, y, s * .35, s * .35), '#ffffff'); };
// kleiner Zuschauer: hockt daneben und starrt auf die Bombe
function zuschauer(Z, x, y, g, r, rand, { flammen = false, blick = -1 } = {}) { const L = Ma.ebene(), k = Ma.bund(8, Ma.ell(x, y - g * .55, g * .72, g * .62), Ma.ell(x, y - g * .1, g, g * .2));
  if (flammen) for (const [q, f] of [[1, '#c80000'], [.72, '#ff7d00'], [.42, '#ffdd00']]) Ma.fuelle(L, Ma.viel([[-.86, .4], [-.98, 1.0], [-.66, 1.3], [-.62, 1.75], [-.3, 1.35], [-.02, 2.1], [.22, 1.4], [.5, 1.85], [.62, 1.25], [.98, 1.05], [.86, .4]].map(([u, v]) => [x + u * g * q, y - g * (.5 + (v - .5) * q)])), C(f));
  Ma.koerper(L, k, r, { R: g * .6, hell: .62, spanne: .56, rand, dicke: 2 }); for (const m of [-1, 1]) { const X = x + m * g * .28 + blick * g * .08, Y = y - g * .66; Ma.fuelle(L, Ma.ell(X, Y, g * .27, g * .32), rand); Ma.fuelle(L, Ma.ell(X, Y, g * .27 - 1.5, g * .32 - 1.5), '#ffffff'); Ma.fuelle(L, Ma.ell(X + blick * g * .1, Y + 1, 2.2, 2.6), '#000000'); }
  Ma.fuelle(L, Ma.ell(x + blick * g * .08, y - g * .2, g * .13, g * .13), rand); Ma.mitRand(Z, L, [2, '#000000'], [2, '#ffffff']); }
window.THUMB = {
  karten: [],
  mal(B) {
    SEED = 5; const Z = Ma.ebene(), cx = 112, bx = cx, by = 164, br = 31, RAND = C('#0f2412');
    strahlen(Z, cx, 120, 15, c_(['#feff66', '#ffe23d', '#ffc61c', '#ff9a1a', '#f87420', '#ff491a', '#cc2b00', '#8f0000']), c_(['#ffe23d', '#ffc61c', '#ff9a1a', '#f87420', '#ff491a', '#cc2b00', '#8f0000', '#5b0102']), { w: .1, weit: 330 });
    const S = Ma.ebene(), leib = Ma.bund(30, Ma.ell(cx, 110, 84, 82), Ma.ell(cx, 184, 106, 21));
    Ma.koerper(S, leib, GRUEN, { R: 62, hell: .68, spanne: .56, rand: RAND, dicke: 3, licht: [-.45, -.66, .6], plus: (x, y, v, t) => { const q = Math.hypot(x - bx, y - by); if (q < 56) v -= (1 - q / 56) * .42; const f = Math.hypot(x - cx - 84, y - 36); if (f < 70) v -= (1 - f / 70) * .4; if (t < 7) v -= .13; return v; } });
    // Bombe im Bauch, Zündschnur steigt durch den Glibber nach oben rechts (im Slime grün verfärbt, draußen hell)
    const schnur = Ma.bogen([[bx + 18, by - 28], [bx + 48, by - 60], [bx + 52, 84], [bx + 92, 32]], 4), innen = (x, y) => leib(x, y) < -2;
    Ma.fuelle(S, Ma.dick(schnur, 1.6), (x, y) => innen(x, y) ? C('#167927') : null); Ma.fuelle(S, schnur, (x, y) => { const h = ((x + y) >> 2) & 1; return innen(x, y) ? C(h ? '#cbff66' : '#87cc00') : C(h ? '#ffe469' : '#be680e'); });
    Ma.fuelle(S, Ma.viel([[bx + 5, by - 34], [bx + 20, by - 43], [bx + 34, by - 26], [bx + 18, by - 16]]), '#000000'); Ma.fuelle(S, Ma.viel([[bx + 9, by - 33], [bx + 19, by - 39], [bx + 29, by - 27], [bx + 18, by - 20]]), C('#535353'));
    bombe(S, bx, by, br);
    // Schleim vor der Bombe: heller Schimmer unten, Blasen
    Ma.fuelle(S, Ma.schnitt(Ma.ell(bx, by, br, br), Ma.ohne(Ma.ell(bx, by, br, br), Ma.ell(bx - 3, by - 6, br, br))), (x, y) => (x + y) & 1 ? C('#20ac37') : null);
    for (const [x, y, r] of [[-62, 150, 5], [-48, 168, 3], [58, 158, 4], [70, 140, 6], [-74, 128, 3]]) { Ma.fuelle(S, Ma.ell(cx + x, y, r, r), C('#b3f9b8')); Ma.fuelle(S, Ma.ell(cx + x + .5, y + 1, r - 1.6, r - 1.6), C('#3ddc57')); }
    // Augen: weit aufgerissen, beide starren auf die Bombe
    for (const m of [-1, 1]) { const x = cx + m * 32, y = 80; Ma.fuelle(S, Ma.ell(x, y, 29, 33), RAND); Ma.fuelle(S, Ma.ell(x, y, 26, 30), (X, Y) => Math.hypot((X - x) / 26, (Y - y - 5) / 30) > 1 ? C('#b4cff8') : '#ffffff'); Ma.fuelle(S, Ma.ell(x - m * 8, y + 16, 9, 10), '#000000'); Ma.fuelle(S, Ma.ell(x - m * 8 - 3, y + 12, 3.2, 3.2), '#ffffff'); }
    // zusammengebissene Zähne
    Ma.fuelle(S, Ma.kasten(cx, 122, 54, 19, 8), RAND); Ma.fuelle(S, Ma.kasten(cx, 122, 48, 13, 5), (x, y) => (x - cx + 205) % 10 === 0 || y === 122 ? RAND : '#ffffff');
    // Glanz
    Ma.fuelle(S, Ma.ell(cx - 64, 66, 5, 14, .5), '#ffffff'); Ma.fuelle(S, Ma.ell(cx - 73, 92, 3, 5, .1), '#ffffff');
    Ma.mitRand(Z, S, [3, '#000000'], [4, '#ffffff']);
    const F = Ma.ebene(); funke(F, bx + 94, 30, 36); Ma.auf(Z, F);
    tropfen(Z, 18, 60, 6, -.6); tropfen(Z, 30, 30, 5, -1); tropfen(Z, 210, 96, 5, -2.6);
    const w = { r: c_(['#ffffff', '#fffbd2', '#feff66', '#ffdd00']), seite: C('#c80000'), tiefe: 6, rand: 4 };
    zuschauer(Z, 262, 212, 24, BLAU, C('#00213f')); zuschauer(Z, 312, 212, 21, GLUT, C('#3a0000'), { flammen: true });
    Ma.wort(Z, 'UH', 250, 14, 9, w); Ma.wort(Z, 'OH!', 232, 94, 9, w);
    Ma.zeige(B.gross(), Z);
  },
  varianten: {
    // Stellan bleibt die Ruhe selbst, während rundum alles brennt
    katze(B) {
      SEED = 9; const Z = Ma.ebene(), cx = 108, cy = 116, RAND = C('#2e0a51'), FELL = c_(['#ffffff', '#ffffff', '#f1e5fa', '#d6b3f9', '#b38ed7', '#8066b2']), STOFF = c_(['#ffffff', '#e6e6e6', '#b9b9b9', '#929292', '#686868']), ROT = c_(['#ff6666', '#ef2929', '#c80000', '#8f0000', '#5b0102']);
      strahlen(Z, cx, 110, 15, c_(['#f174ab', '#fb1ea9', '#c80480', '#903ae6', '#6618b4', '#47117e', '#2e0a51']), c_(['#fb1ea9', '#c80480', '#903ae6', '#6618b4', '#47117e', '#2e0a51', '#19062d']), { w: .1, weit: 330 });
      // Flammenwand am unteren Rand
      for (const [f, h, b, o] of [['#c80000', 78, 47, 0], ['#ff491a', 62, 39, 21], ['#ff9a1a', 46, 43, 9], ['#ffdd00', 31, 35, 27], ['#fffbd2', 14, 41, 15]]) Ma.fuelle(Z, (x, y) => { const X = x + o + Math.sin((y + o) * .13) * 5, i = Math.floor(X / b), u = X / b - i, q = .72 + .28 * Math.sin(i * 2.4 + o); return y > GH - h * (.42 + .58 * q * Math.pow(1 - Math.abs(u * 2 - 1), 1.35)) ? -1 : 1; }, C(f));
      const S = Ma.ebene();
      // Schultern mit Tuch und Schärpe
      const leib = Ma.bund(10, Ma.ell(cx, 232, 78, 52), Ma.ell(cx, 190, 34, 22)); Ma.koerper(S, leib, STOFF, { R: 40, hell: .5, spanne: .6, rand: RAND, dicke: 3 });
      const gurt = Ma.schnitt(Ma.dick(leib, 3), Ma.kap(cx - 90, 252, cx + 78, 176, 19)); Ma.koerper(S, gurt, ROT, { R: 16, hell: .5, spanne: .55, rand: RAND, dicke: 3 });
      // Ohren und Kopf
      const ohr = m => Ma.dick(Ma.viel([[cx + m * 68, 92], [cx + m * 60, 22], [cx + m * 14, 74]]), 5), kopf = Ma.bund(14, Ma.ell(cx, cy - 4, 76, 52), Ma.ell(cx, cy + 22, 52, 38), ohr(-1), ohr(1));
      Ma.koerper(S, kopf, FELL, { R: 46, hell: .56, spanne: .6, rand: RAND, dicke: 3 });
      for (const m of [-1, 1]) Ma.fuelle(S, Ma.dick(Ma.viel([[cx + m * 58, 72], [cx + m * 54, 38], [cx + m * 30, 68]]), 2), (x, y, d) => C(d > -2.5 ? '#fc69c6' : '#ff8566'));
      // geschlossene Augen, ruhige Brauen
      for (const m of [-1, 1]) { const x = cx + m * 34; Ma.fuelle(S, Ma.bogen([[x - 19, 106], [x - 12, 122], [x + 12, 122], [x + 19, 106]], 4), '#000000'); Ma.fuelle(S, Ma.bogen([[x - 13, 88], [x - 6, 82], [x + 6, 82], [x + 13, 88]], 3.4), '#000000'); Ma.fuelle(S, Ma.ell(cx + m * 52, 134, 10, 6), (X, Y) => (X + Y) & 1 ? C('#fc69c6') : null); }
      // Nase, zufriedenes Maul, Schnurrhaare
      Ma.fuelle(S, Ma.dick(Ma.viel([[cx - 7, 126], [cx + 7, 126], [cx, 133]]), 3), RAND); Ma.fuelle(S, Ma.dick(Ma.viel([[cx - 6, 127], [cx + 6, 127], [cx, 132]]), 1.4), C('#fe6794'));
      Ma.fuelle(S, Ma.bogen([[cx, 135], [cx - 1, 149], [cx - 17, 149], [cx - 19, 139]], 2), RAND); Ma.fuelle(S, Ma.bogen([[cx, 135], [cx + 1, 149], [cx + 17, 149], [cx + 19, 139]], 2), RAND);
      Ma.fuelle(S, Ma.ell(cx - 46, 82, 10, 4, -.5), '#ffffff'); Ma.mitRand(Z, S, [3, '#000000'], [4, '#ffffff']);
      for (const m of [-1, 1]) for (const [y0, y1] of [[126, 116], [136, 136], [146, 156]]) { Ma.fuelle(Z, Ma.kap(cx + m * 56, y0, cx + m * 90, y1, 2.2, 1.6), '#000000'); }
      // Bomben: eine liegt auf dem Kopf, zwei kommen geflogen
      brenner(Z, cx, 42, 24, -1.2); brenner(Z, 18, 176, 19, -2.2); brenner(Z, 12, 26, 14, -.6);
      const w = { r: c_(['#ffffff', '#fffbd2', '#feff66', '#ffdd00']), seite: C('#c80000'), tiefe: 5, rand: 4 };
      for (const [t, y, k] of [["DON'T", 20, 5], ['HIT THE', 74, 3], ['CAT!', 114, 7]]) Ma.wort(Z, t, 296, y, k, { ...w, al: .5, tiefe: k < 4 ? 3 : 5 });
      Ma.zeige(B.gross(), Z);
    },
  },
};
