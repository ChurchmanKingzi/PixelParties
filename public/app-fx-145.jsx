// ═══════════════════════════════════════════════════════════════════
//  Mut-Ants (PP MBS1) — Pixelart-Effekte (cards/effects/_mut-ant-shared.js und die acht Kartenskripte)
//
//  Zonen (am Platz): `mut_brut` (Ei bekommt Marker), `mut_schale` (Ei verliert max HP), `mut_bernstein` (Bernsteinfossil:
//  Schaden wird 0), `mut_kokon` (Larve), `mut_geburt` (der Wirt platzt, Formikael steigt heraus).
//  Brett (Quelle → Ziele): `mut_kugeln`, `mut_harz`, `mut_honig`, `mut_schild`, `mut_klaue`, `mut_stachel`, `mut_galle`, `mut_galle_gift`.
//  Außerdem `window.ppMutRisse` — die Risse des Königseis (Figur und Karte, je Brutmarker mehr).
//  Figuren-Sprites (Formikael, Creatures) kommen noch: liegt ein Blatt da, wird es benutzt, sonst eine eigene Silhouette.
//  Alle Namen tragen das Präfix `ppFx145`/`PP_FX145` (alle app-*.jsx teilen EINEN globalen Gültigkeitsbereich).
// ═══════════════════════════════════════════════════════════════════

const PP_FX145_AMBER = ['#fffbd2', '#fad54a', '#ffb91a', '#c68206', '#8b5b04'].map(ppHex);
const PP_FX145_SCHALE = ['#fff8e8', '#ebdcc1', '#c5b7a0', '#c68206'].map(ppHex);
const PP_FX145_SCHLEIM = ['#e5fae7', '#4ceb70', '#20ac37', '#167927'].map(ppHex);
const PP_FX145_AURA = ['#f1e5fa', '#b866ff', '#7a2bd0', '#47117e'].map(ppHex);
const PP_FX145_GALLE = ['#f7f7ad', '#ffe469', '#c79e05', '#a87c00'].map(ppHex);
const PP_FX145_SEIDE = ['#ffffff', '#e6e6e6', '#d2d2db'].map(ppHex);
const PP_FX145_STAHL = ['#ffffff', '#d2d2db', '#929292'].map(ppHex);

// ── Risse des Königseis: feste Zickzack-Bahnen (0..1 × 0..1), je Brutmarker eine mehr ──
const PP_FX145_RISSE = [
  [[0.50, 0.08], [0.44, 0.22], [0.54, 0.31], [0.46, 0.45]],
  [[0.46, 0.45], [0.33, 0.52], [0.38, 0.63]],
  [[0.54, 0.31], [0.68, 0.38], [0.63, 0.52], [0.72, 0.60]],
  [[0.20, 0.34], [0.30, 0.42], [0.24, 0.55]],
  [[0.46, 0.45], [0.55, 0.60], [0.48, 0.72], [0.56, 0.86]],
  [[0.80, 0.30], [0.70, 0.24], [0.66, 0.14]],
  [[0.38, 0.63], [0.30, 0.78], [0.38, 0.90]],
  [[0.72, 0.60], [0.66, 0.74], [0.76, 0.84]],
];
function ppFx145Pfad(punkte, x0, y0, w, h, setze) {
  for (let i = 1; i < punkte.length; i++) {
    const [ax, ay] = punkte[i - 1], [bx, by] = punkte[i];
    const X = x0 + ax * (w - 1), Y = y0 + ay * (h - 1), X2 = x0 + bx * (w - 1), Y2 = y0 + by * (h - 1);
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(X2 - X), Math.abs(Y2 - Y))));
    for (let k = 0; k <= n; k++) setze(Math.round(X + (X2 - X) * k / n), Math.round(Y + (Y2 - Y) * k / n));
  }
}
/** Risse auf die Figur (source-atop: nur auf ihren Pixeln) — `ctx` in Frame-Pixeln, `box` = Umriss { x0, y0, x1, y1 }. */
window.ppMutRisse = function ppMutRisse(ctx, n, box) {
  const stufe = Math.max(0, Math.min(PP_FX145_RISSE.length, n | 0));
  if (!stufe || !box) return;
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  const w = box.x1 - box.x0, h = box.y1 - box.y0;
  for (let i = 0; i < stufe; i++) {
    ctx.fillStyle = '#3a2412';
    ppFx145Pfad(PP_FX145_RISSE[i], box.x0, box.y0, w, h, (x, y) => ctx.fillRect(x, y, 1, 1));
    ctx.fillStyle = '#ffd61a';
    ppFx145Pfad(PP_FX145_RISSE[i], box.x0 + 1, box.y0, w, h, (x, y) => ctx.fillRect(x, y, 1, 1));
  }
  ctx.restore();
};
/** Risse auf der Karte (solange die Figur noch kein Blatt hat, und auch darunter). */
function PpFx145Eirisse({ n }) {
  const ref = useRef(null);
  const stufe = Math.max(0, Math.min(PP_FX145_RISSE.length, n | 0));
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (let i = 0; i < stufe; i++) {
      ctx.fillStyle = '#3a2412';
      ppFx145Pfad(PP_FX145_RISSE[i], 0, 0, cv.width - 1, cv.height, (x, y) => ctx.fillRect(x, y, 1, 1));
      ctx.fillStyle = '#ffd61a';
      ppFx145Pfad(PP_FX145_RISSE[i], 1, 0, cv.width - 1, cv.height, (x, y) => ctx.fillRect(x, y, 1, 1));
    }
  }, [stufe]);
  if (!stufe) return null;
  return <canvas ref={ref} width={22} height={24} aria-hidden="true" data-pp-px="aus"
    style={{ position: 'absolute', left: '50%', top: '14%', width: 66, height: 72, marginLeft: -33, imageRendering: 'pixelated', pointerEvents: 'none', zIndex: 3 }} />;
}
window.PpFx145Eirisse = PpFx145Eirisse;

// ── Zonen-Effekte ──
function ppFx145Splitter(n, pal) {
  return Array.from({ length: n }, () => ({
    a: Math.random() * Math.PI * 2, v: 20 + Math.random() * 45, hoch: 8 + Math.random() * 30, f: Math.floor(Math.random() * pal.length), g: Math.random() < 0.3,
  }));
}
function ppFx145Stuecke(g, cx, cy, liste, pal, s, a) {
  for (const p of liste) {
    const x = cx + Math.cos(p.a) * p.v * s, y = cy + Math.sin(p.a) * p.v * s * 0.6 - p.hoch * s + 90 * s * s;
    const k = p.g ? 2 : 1;
    g.block(Math.round(x), Math.round(y), k + 1, k, pal[p.f], a);
  }
}

/** Zone des Effekts (für Wackeln und die Figur des Wirts). */
const ppFx145Zone = (props) => (props && props.ankerSel ? document.querySelector(props.ankerSel) : null);
function ppFx145Wackeln(zone, schritte, ms) {
  if (!zone) return undefined;
  const alt = zone.style.translate;
  const t = schritte.map((dx, i) => setTimeout(() => { zone.style.translate = dx ? dx + 'px 0' : alt; }, i * ms));
  return () => { t.forEach(clearTimeout); zone.style.translate = alt; };
}

const ppFx145Brut = ppR1Leinwand((g, t, sz) => {
  const aus = ppR1Aus(t, 650, 950);
  if (aus <= 0) return;
  const cx = sz.cx, cy = sz.cy;
  // Zwei Herzschläge: Bernstein-Schein pulst
  const schlag = ppR1Huelle(t, 0, 90, 130, 230) + ppR1Huelle(t, 250, 340, 380, 520);
  if (schlag > 0) g.glow(cx, cy, sz.hw * 0.95, sz.hh * 0.75, [PP_FX145_AMBER[4], PP_FX145_AMBER[3], PP_FX145_AMBER[2]], Math.min(1, schlag) * aus * 0.75);
  for (let i = 0; i < 2; i++) {
    const a = t - i * 250;
    if (a > 0 && a < 500) g.ring(cx, cy, 4 + a / 26, 4 + a / 30, PP_FX145_AMBER[1], (1 - a / 500) * aus);
  }
  for (let i = 0; i < 6; i++) {
    const a = t - i * 60;
    if (a < 0 || a > 600) continue;
    const x = cx + Math.cos(i * 2.1) * (sz.hw * 0.6), y = cy + sz.hh * 0.45 - a / 16;
    g.block(Math.round(x), Math.round(y), 2, 2, PP_FX145_AMBER[i % 2], (1 - a / 600) * aus);
  }
}, 1000, { breite: 240, hoehe: 260 }, {
  z: 10150,
  wirkung: (props) => ppFx145Wackeln(ppFx145Zone(props), [2, -2, 1, -1, 0], 55),
});

const ppFx145Schale = ppR1Leinwand((g, t, sz, teile) => {
  const aus = ppR1Aus(t, 520, 800);
  if (aus <= 0) return;
  if (t < 90) g.disc(sz.cx, sz.cy - 2, 6, PP_FX145_SCHALE[0], (1 - t / 90) * aus);
  ppFx145Stuecke(g, sz.cx, sz.cy - 2, teile.s, PP_FX145_SCHALE, t / 1000, aus);
}, 850, { breite: 260, hoehe: 280 }, { z: 10150, vorbereiten: () => ({ s: ppFx145Splitter(ppFxN(18), PP_FX145_SCHALE) }) });

const ppFx145Bernstein = ppR1Leinwand((g, t, sz) => {
  const aus = ppR1Aus(t, 420, 700);
  if (aus <= 0) return;
  const rx = sz.hw * 0.9, ry = sz.hh * 0.72;
  const k = ppR1Klemme(t / 160);
  g.glow(sz.cx, sz.cy, rx * k, ry * k, [PP_FX145_AMBER[4], PP_FX145_AMBER[3], PP_FX145_AMBER[2]], 0.5 * aus);
  g.ring(sz.cx, sz.cy, rx * k, ry * k, PP_FX145_AMBER[1], aus);
  // Glanzstreifen
  const x = -rx + (t / 420) * 2 * rx;
  if (t < 420) for (let j = -Math.round(ry * 0.7); j <= Math.round(ry * 0.7); j++) g.put(sz.cx + x - j * 0.35, sz.cy + j, PP_FX145_AMBER[0], aus);
}, 750, { breite: 240, hoehe: 260 }, { z: 10150 });

const ppFx145Kokon = ppR1Leinwand((g, t, sz, teile) => {
  const cx = sz.cx, cy = sz.cy;
  const rx = sz.hw * 0.75, ry = sz.hh * 0.68;
  if (t < 820) {
    // Fäden wickeln sich Zeile um Zeile zu einem Kokon
    const k = ppR1Klemme(t / 650);
    const zeilen = Math.round(ry * 2 * k);
    for (let j = 0; j < zeilen; j++) {
      const y = -ry + j, breite = rx * Math.sqrt(Math.max(0, 1 - (y / ry) * (y / ry)));
      for (let x = -breite; x <= breite; x++) {
        const faden = ((Math.round(x) + j * 2) % 5) === 0;
        g.put(cx + x, cy + y, faden ? PP_FX145_SEIDE[2] : (j % 3 ? PP_FX145_SEIDE[1] : PP_FX145_SEIDE[0]), 1);
      }
    }
    if (k >= 1 && t % 120 < 60) g.ring(cx, cy, rx + 1, ry + 1, PP_FX145_SEIDE[0], 1);
  } else {
    const s = (t - 820) / 1000, aus = ppR1Aus(t, 950, 1150);
    if (s < 0.09) g.disc(cx, cy, 10, PP_FX145_SEIDE[0], 1);
    ppFx145Stuecke(g, cx, cy, teile.s, PP_FX145_SEIDE, s, aus);
    ppFx145Stuecke(g, cx, cy, teile.schleim, PP_FX145_SCHLEIM, s, aus);
  }
}, 1180, { breite: 280, hoehe: 300 }, {
  z: 10160,
  vorbereiten: () => ({ s: ppFx145Splitter(ppFxN(24), PP_FX145_SEIDE), schleim: ppFx145Splitter(ppFxN(14), PP_FX145_SCHLEIM) }),
});

// ── Geburt: der Wirt platzt, Formikael steigt heraus ──
// Eigene Silhouette eines Ameisenkönigs, solange Formikael kein Sprite-Blatt hat (Original-Entwurf, 19×24).
const PP_FX145_KOENIG = [
  '..a.............a..',
  '..aa...........aa..',
  '...a.....y.....a...',
  '...aa..y.y.y..aa...',
  '....a.yyyyyyy.a....',
  '......kkkkkkk......',
  '.....kggggggggk....',
  '....kgggggggggk....',
  '....kgoggggggogk...',
  '....kggggggggggk...',
  '.....kgmkkkkmgk....',
  '......mmkgkmm......',
  '.....ppkgggkpp.....',
  '...ppppkgggkpppp...',
  '..pppppkkkkkppppp..',
  '..pp.pkgggggkp.pp..',
  '.gg..pkgkkkgkp..gg.',
  '.g...ppkgggkpp...g.',
  '.....ppkk.kkpp.....',
  '.....pk.....kp.....',
  '.....gk.....kg.....',
  '....gg.......gg....',
  '...ggg.......ggg...',
  '...................',
];
const PP_FX145_KPAL = { a: PP_FX145_AURA[1], y: PP_FX145_AMBER[1], k: ppHex('#12101f'), g: PP_FX145_SCHLEIM[2], o: PP_FX145_AMBER[0], m: PP_FX145_SCHLEIM[3], p: PP_FX145_AURA[3] };

/** Pixel eines Figurenbildes (Canvas/Bild, Frame 0 oder ganzes Canvas) als Liste { x, y, c }. */
function ppFx145Pixel(quelle, fw, fh) {
  try {
    const c = document.createElement('canvas');
    c.width = fw; c.height = fh;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(quelle, 0, 0, fw, fh, 0, 0, fw, fh);
    const d = ctx.getImageData(0, 0, fw, fh).data;
    const out = [];
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      const i = (y * fw + x) * 4;
      if (d[i + 3] >= 128) out.push({ x, y, c: [d[i], d[i + 1], d[i + 2]] });
    }
    return out;
  } catch (e) { return []; }
}

function ppFx145Wirtfigur(sz) {
  const zone = ppFx145Zone(sz.props);
  const platz = zone && zone._ppFigurPlatz;
  const cv = platz && platz.querySelector && platz.querySelector('canvas.hero-idle-canvas');
  if (!cv || !(cv.width > 0)) return null;
  const r = cv.getBoundingClientRect();
  if (!(r.width > 0)) return null;
  const pixel = ppFx145Pixel(cv, cv.width, cv.height);
  if (!pixel.length) return null;
  const px = r.width / cv.width / sz.S;
  const x0 = (r.left - sz.lx) / sz.S, y0 = (r.top - sz.ly) / sz.S;
  const mx = pixel.reduce((n, p) => n + p.x, 0) / pixel.length, my = pixel.reduce((n, p) => n + p.y, 0) / pixel.length;
  const fuss = Math.max(...pixel.map(p => p.y));
  return {
    platz, px,
    punkte: pixel.map((p, i) => ({ x: x0 + p.x * px, y: y0 + p.y * px, c: p.c, dx: (p.x - mx) * 1.1 + ((i * 7) % 11) - 5, dy: (p.y - my) * 0.6 - 16 - ((i * 13) % 17) })),
    mx: x0 + mx * px, my: y0 + my * px, boden: y0 + (fuss + 1) * px,
  };
}

const ppFx145Geburt = ppR1Leinwand((g, t, sz, teile) => {
  const w = teile.wirt;
  const cx = w ? w.mx : sz.cx, cy = w ? w.my : sz.cy - sz.hh * 0.25;
  const boden = w ? w.boden : sz.cy + sz.hh * 0.35;
  const aus = ppR1Aus(t, 1750, 1980);
  if (aus <= 0) return;
  // 0–520 ms: der Wirt schwillt an, zuckt und bekommt grüne Risse
  if (w && t < 520) {
    const zuck = (Math.floor(t / 45) % 2 ? 1 : -1) * (t > 160 ? 1 : 0);
    for (const p of w.punkte) g.block(Math.round(p.x + zuck), Math.round(p.y), Math.ceil(w.px), Math.ceil(w.px), p.c, 1);
    if (t > 120) {
      const stufe = Math.min(8, Math.floor((t - 120) / 50));
      for (let i = 0; i < stufe; i++) {
        ppFx145Pfad(PP_FX145_RISSE[i % PP_FX145_RISSE.length], cx - 10 + zuck, cy - 12, 20, 26, (x, y) => g.put(x, y, PP_FX145_SCHLEIM[1], 1));
      }
    }
    if (t > 380) g.glow(cx, cy, 16, 18, [PP_FX145_SCHLEIM[3], PP_FX145_SCHLEIM[2], PP_FX145_SCHLEIM[1]], (t - 380) / 140);
  }
  // 520 ms: er platzt auf
  if (t >= 520) {
    const s = (t - 520) / 1000;
    if (s < 0.09) g.disc(cx, cy, 14 - s * 60, PP_FX145_SCHLEIM[0], 1);
    if (w && s < 0.75) {
      for (const p of w.punkte) g.block(Math.round(p.x + p.dx * s * 2.2), Math.round(p.y + p.dy * s * 2.2 + 95 * s * s), 1, 1, p.c, Math.max(0, 1 - s / 0.75));
    }
    ppFx145Stuecke(g, cx, cy, teile.schleim, PP_FX145_SCHLEIM, s, ppR1Aus(t, 1000, 1350));
  }
  // 560 ms ff.: dunkelviolette Aura, der König steigt aus dem Boden des Wirts
  if (t >= 560) {
    const k = ppR1Klemme((t - 560) / 700);
    g.glow(cx, boden - 12, 26 * k + 6, 30 * k + 6, [PP_FX145_AURA[3], PP_FX145_AURA[2], PP_FX145_AURA[1]], 0.6 * aus * ppR1Klemme((t - 560) / 250));
    for (let i = 0; i < 3; i++) {
      const a = t - 700 - i * 220;
      if (a > 0 && a < 620) g.ring(cx, boden - 1, 4 + a / 18, 2 + a / 60, PP_FX145_AURA[1], (1 - a / 620) * aus);
    }
    const sprite = teile.koenig;
    const h = sprite ? sprite.h : PP_FX145_KOENIG.length;
    const oben = boden - Math.round(h * ppR1Weich(k));
    if (sprite) {
      for (const p of sprite.punkte) {
        const y = oben + p.y;
        if (y < boden) g.put(cx - sprite.w / 2 + p.x, y, p.c, aus);
      }
    } else {
      PP_FX145_KOENIG.forEach((zeile, j) => {
        const y = oben + j;
        if (y >= boden) return;
        [...zeile].forEach((ch, i) => { const c = PP_FX145_KPAL[ch]; if (c) g.put(cx - zeile.length / 2 + i, y, c, aus); });
      });
    }
    // aufsteigende Funken
    for (let i = 0; i < 14; i++) {
      const a = t - 760 - i * 55;
      if (a < 0 || a > 600) continue;
      g.put(cx + Math.cos(i * 2.7) * (10 + (i % 4) * 4), boden - a / 14, PP_FX145_AURA[i % 2], (1 - a / 600) * aus);
    }
  }
}, 2000, { breite: 320, hoehe: 360 }, {
  z: 10170,
  wirkung: (props) => {
    const zone = ppFx145Zone(props);
    const platz = zone && zone._ppFigurPlatz;
    // Die echte Figur erst nach dem Einlesen ausblenden (sonst läse der Effekt ein leeres Bild).
    const an = setTimeout(() => { if (platz) platz.style.visibility = 'hidden'; }, 30);
    return () => { clearTimeout(an); if (platz) platz.style.visibility = ''; };
  },
  vorbereiten: (sz) => {
    const teile = { wirt: ppFx145Wirtfigur(sz), koenig: null, schleim: ppFx145Splitter(ppFxN(26), PP_FX145_SCHLEIM) };
    const neu = sz.props.newHero;
    if (neu && window.HeroIdleAnims) {
      const s = window.HeroIdleAnims.slug(neu);
      window.HeroIdleAnims.hole(s).then((e) => {
        if (!e || !e.meta) return;
        const punkte = ppFx145Pixel(e.img, e.meta.frameWidth, e.meta.frameHeight);
        if (punkte.length) teile.koenig = { punkte, w: e.meta.frameWidth, h: e.meta.frameHeight };
      });
    }
    return teile;
  },
});

// ── Brett-Effekte: Geschosse (Quelle → Ziele) ──
function ppFx145Schild(g, x, y, a) {
  const rows = ['.ddddddd.', 'dhhhhhhhd', 'dhaaaaahd', 'dhayyyahd', 'dhaayaahd', 'dhaaaaahd', '.dhaaahd.', '..dhahd..', '...ddd...'];
  const pal = { d: PP_FX145_AMBER[4], h: PP_FX145_AMBER[1], a: PP_FX145_AMBER[3], y: PP_FX145_AMBER[0] };
  rows.forEach((zeile, j) => [...zeile].forEach((ch, i) => { const c = pal[ch]; if (c) g.put(x - 4 + i, y - 4 + j, c, a); }));
}

const ppFx145Kugeln = ppProjektil({
  ende: 1100, abflug: 80, einschlag: 640, bogen: 26, schweif: [PP_FX145_AMBER[0], PP_FX145_AMBER[1], PP_FX145_AMBER[3]], schweifLaenge: 9, funken: 10, funkenFarben: PP_FX145_AMBER,
  kopf: (g, x, y, c) => { g.disc(x, y, 3, PP_FX145_AMBER[2], c.aus); g.disc(x, y, 1.5, PP_FX145_AMBER[0], c.aus); },
  treffer: (g, tx, ty, c) => { if (c.al < 320) g.ring(tx, ty, 3 + c.al / 20, 3 + c.al / 24, PP_FX145_AMBER[1], (1 - c.al / 320) * c.aus); },
});

const ppFx145Honig = ppProjektil({
  ende: 1000, abflug: 90, einschlag: 540, bogen: 30, schweif: [PP_FX145_AMBER[0], PP_FX145_AMBER[2], PP_FX145_AMBER[3]], schweifLaenge: 5, funken: 8, funkenFarben: PP_FX145_AMBER,
  kopf: (g, x, y, c) => { g.disc(x, y, 2.5, PP_FX145_AMBER[2], c.aus); g.put(x - 1, y - 1, PP_FX145_AMBER[0], c.aus); g.put(x, y + 3, PP_FX145_AMBER[3], c.aus); },
  treffer: (g, tx, ty, c) => {
    if (c.al < 420) {
      const k = c.al / 420;
      g.disc(tx, ty, 2 + k * 4, PP_FX145_AMBER[2], (1 - k) * c.aus);
      for (const dx of [-5, 0, 6]) for (let d = 0; d < 2 + k * 7; d++) g.put(tx + dx, ty + 3 + d, PP_FX145_AMBER[3], (1 - k) * c.aus);
    }
  },
});

const ppFx145Harz = ppProjektil({
  ende: 1100, abflug: 60, einschlag: 540, bogen: 14, schweif: [PP_FX145_AMBER[1], PP_FX145_AMBER[3], PP_FX145_AMBER[4]], schweifLaenge: 8, schweifSchritt: 0.05, funken: 14, funkenFarben: PP_FX145_AMBER,
  kopf: (g, x, y, c) => { g.disc(x, y, 3.5, PP_FX145_AMBER[3], c.aus); g.disc(x - 1, y - 1, 1.5, PP_FX145_AMBER[0], c.aus); },
  treffer: (g, tx, ty, c) => {
    // Harz erstarrt zu Bernstein-Kristallen
    const k = Math.min(1, c.al / 120);
    [[-6, 2, 9], [0, -1, 13], [6, 3, 8]].forEach(([dx, dy, h]) => {
      const hoehe = Math.round(h * k);
      for (let j = 0; j < hoehe; j++) {
        const br = Math.max(0, Math.round(2.5 * (1 - j / h)));
        for (let i = -br; i <= br; i++) g.put(tx + dx + i, ty + dy - j + 4, i < 0 ? PP_FX145_AMBER[1] : i > 0 ? PP_FX145_AMBER[3] : PP_FX145_AMBER[2], c.aus);
      }
      if (k >= 1) g.put(tx + dx, ty + dy - h + 4, PP_FX145_AMBER[0], c.aus);
    });
  },
});

const ppFx145SchildFlug = ppProjektil({
  ende: 1000, abflug: 40, einschlag: 450, linear: false, bogen: 18, schweif: [PP_FX145_AMBER[1], PP_FX145_AMBER[3]], schweifLaenge: 5, funken: 12, funkenFarben: PP_FX145_STAHL,
  kopf: (g, x, y, c) => ppFx145Schild(g, x, y, c.aus),
  treffer: (g, tx, ty, c) => {
    ppFx145Schild(g, tx, ty, c.aus);
    if (c.al < 180) { g.ring(tx, ty, 6 + c.al / 18, 6 + c.al / 18, PP_FX145_STAHL[0], (1 - c.al / 180) * c.aus); }
    if (c.al < 120) for (let i = -9; i <= 9; i++) g.put(tx + i, ty - Math.abs(i) / 3, PP_FX145_STAHL[0], c.aus);
  },
});

const ppFx145Klaue = ppProjektil({
  ende: 700, abflug: 20, einschlag: 290, linear: true, schweif: [PP_FX145_STAHL[0], PP_FX145_STAHL[2]], schweifLaenge: 5, funken: 9, funkenFarben: PP_FX145_STAHL,
  kopf: (g, x, y, c) => { for (let k = -2; k <= 2; k++) g.put(x - k * c.dy, y + k * c.dx, PP_FX145_STAHL[0], c.aus); },
  treffer: (g, tx, ty, c) => {
    const k = Math.min(1, c.al / 90), weg = c.al < 260 ? 1 : Math.max(0, 1 - (c.al - 260) / 140);
    for (const o of [-6, 0, 6]) {
      for (let i = 0; i < 16 * k; i++) {
        const x = tx + o - 7 + i, y = ty - 8 + i;
        g.put(x, y, PP_FX145_STAHL[0], weg * c.aus); g.put(x + 1, y, PP_FX145_STAHL[2], weg * c.aus);
      }
    }
  },
});

const ppFx145Stachel = ppProjektil({
  ende: 650, abflug: 30, einschlag: 290, linear: true, schweif: [PP_FX145_SCHLEIM[1], PP_FX145_SCHLEIM[3]], schweifLaenge: 4, funken: 8, funkenFarben: PP_FX145_SCHLEIM,
  kopf: (g, x, y, c) => { for (let k = -5; k <= 3; k++) g.put(x + c.dx * k, y + c.dy * k, k > 0 ? PP_FX145_STAHL[0] : PP_FX145_AMBER[4], c.aus); },
  treffer: (g, tx, ty, c) => {
    if (c.al >= 240) return;
    const a = (1 - c.al / 240) * c.aus, l = 3 + c.al / 40;
    for (let k = 2; k <= l; k++) { g.put(tx + k, ty, PP_FX145_STAHL[0], a); g.put(tx - k, ty, PP_FX145_STAHL[0], a); g.put(tx, ty + k, PP_FX145_STAHL[0], a); g.put(tx, ty - k, PP_FX145_STAHL[0], a); }
  },
});

function ppFx145GalleTreffer(g, tx, ty, c, gift) {
  const k = Math.min(1, c.al / 140), weg = c.al < 560 ? 1 : Math.max(0, 1 - (c.al - 560) / 240);
  const a = weg * c.aus;
  g.disc(tx, ty, 3 + 5 * k, PP_FX145_GALLE[1], a);
  g.disc(tx - 2, ty - 2, 2 * k, PP_FX145_GALLE[0], a);
  [[-9, -4], [8, -6], [10, 3], [-7, 6], [1, -11]].forEach(([dx, dy]) => g.disc(tx + dx * k, ty + dy * k, 1.5, PP_FX145_GALLE[2], a));
  // Tropfen laufen herab
  [-6, -1, 5].forEach((dx, i) => { const len = Math.min(12 + i * 3, c.al / 30); for (let d = 0; d < len; d++) g.put(tx + dx, ty + 5 + d, PP_FX145_GALLE[d > len - 2 ? 1 : 2], a); });
  if (gift) {
    for (let i = 0; i < 6; i++) {
      const al = c.al - 120 - i * 60;
      if (al < 0 || al > 420) continue;
      const x = tx + Math.cos(i * 2.3) * 9, y = ty - al / 24;
      g.ring(x, y, 2, 2, PP_FX145_SCHLEIM[i % 2 + 1], (1 - al / 420) * c.aus);
    }
  }
}
const ppFx145GalleBau = (gift) => ppProjektil({
  ende: 1400, abflug: 90, einschlag: 590, bogen: 24, schweif: [PP_FX145_GALLE[0], PP_FX145_GALLE[1], PP_FX145_GALLE[2], PP_FX145_GALLE[3]], schweifLaenge: 11, schweifSchritt: 0.045,
  funken: 16, funkenFarben: PP_FX145_GALLE,
  kopf: (g, x, y, c) => { g.disc(x, y, 3.5, PP_FX145_GALLE[1], c.aus); g.put(x - 1, y - 1, PP_FX145_GALLE[0], c.aus); if (gift) g.put(x + 2, y + 2, PP_FX145_SCHLEIM[2], c.aus); },
  treffer: (g, tx, ty, c) => ppFx145GalleTreffer(g, tx, ty, c, gift),
});

if (typeof ppFxUeberschreiben === 'function') {
  ppFxUeberschreiben('mut_brut', ppFx145Brut);
  ppFxUeberschreiben('mut_schale', ppFx145Schale);
  ppFxUeberschreiben('mut_bernstein', ppFx145Bernstein);
  ppFxUeberschreiben('mut_kokon', ppFx145Kokon);
  ppFxUeberschreiben('mut_geburt', ppFx145Geburt);
  ppFxUeberschreiben('mut_kugeln', ppFx145Kugeln);
  ppFxUeberschreiben('mut_honig', ppFx145Honig);
  ppFxUeberschreiben('mut_harz', ppFx145Harz);
  ppFxUeberschreiben('mut_schild', ppFx145SchildFlug);
  ppFxUeberschreiben('mut_klaue', ppFx145Klaue);
  ppFxUeberschreiben('mut_stachel', ppFx145Stachel);
  ppFxUeberschreiben('mut_galle', ppFx145GalleBau(false));
  ppFxUeberschreiben('mut_galle_gift', ppFx145GalleBau(true));
}
