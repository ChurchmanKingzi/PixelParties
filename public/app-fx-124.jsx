// Ritual Chamber — drei Zonen-Animationen (Pixelart auf EINER Leinwand je Effekt, Zelle = Hero-Pixel, `ppR1Leinwand`): Registry-Typen `ritual_counter`, `ritual_cuts`, `ritual_blood_summon`.
// Ereignisse kommen vom Server als `play_zone_animation` (cards/effects/ritual-chamber.js); Zeiten spiegeln dessen Konstanten (`CUTS_MS`, `RITUAL_MS`).
//   • ritual_counter (am Area-Feld, ~1100 ms): ein Blutstropfen fällt auf die Karte, spritzt, rotes „+N" steigt auf (Marker gelegt); bei `delta < 0` steigen Tropfen von der Karte auf, helles „−N" (Marker bezahlt).
//   • ritual_cuts (auf jedem getroffenen Ziel, ~1500 ms, `verzug` = Versatz zwischen den Zielen): drei Krallenschnitte ziehen nacheinander diagonal über das Ziel (heller Kopf, dunkler Rand), an den Enden
//     blitzt es auf, Blut spritzt, Tropfen laufen an den Schnitten herunter; am Ende dithert alles weg.
//   • ritual_blood_summon (auf der Support Zone, ~1800 ms): ein blutiges Pentagramm zeichnet sich auf den Boden der Zone (Kreise, Stern), fünf Kerzen entzünden sich, eine Blutsäule steigt auf, dunkelrote Schädel
//     und Tropfen steigen empor, dann blitzt es (die Kreatur erscheint hier, ~72 % der Zeit), Ringe weiten sich, alles dithert aus — eine Blut-Schwester von Necromancy (app-fx-6.jsx).
// Alle Namen tragen das Präfix `ppFx124`/`PP_FX124` (alle app-*.jsx teilen EINEN globalen Gültigkeitsbereich); Hilfen `ppFx6*` kommen aus app-fx-6.jsx, `ppR1*` aus app-board.jsx.

const PP_FX124 = { CUTS_MS: 1300, RITUAL_MS: 1500 };
const PP_FX124_ROT = ['#3a0000', '#5b0102', '#8c0014', '#b5171c', '#e92f38', '#ff6666', '#f9b3b3'].map(ppHex);   // 0 fast schwarz … 6 hell
const PP_FX124_WEISS = ppHex('#ffffff');
const PP_FX124_WACHS = ppHex('#ebdcc1');
const PP_FX124_FLAMME = ['#b62600', '#ff8b1a', '#ffe469'].map(ppHex);
const PP_FX124_SCHADEL_PAL = { W: ppHex('#f9b3b3'), S: ppHex('#b5171c'), K: ppHex('#3a0000') };   // blutverschmierte Schädel

/** Zahl/Text mit dunklem Rand (1 Zelle) in der 3×5-Pixelschrift, `m` Zellen je Schriftpunkt. Mitte (cx), y = Oberkante. */
function ppFx124Text(g, text, cx, y, c, rand, a, m = 2) {
  const breite = (String(text).length * 4 - 1) * m, x = Math.round(cx - breite / 2);
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) g.txt(text, x + dx, y + dy, rand, a, m);
  g.txt(text, x, y, c, a, m);
}
/** Kerzenflamme (3 Zellen hoch) über (x, y) = Spitze der Kerze. */
function ppFx124Flamme(g, x, y, t, k, a) {
  const f = Math.floor(t / 90 + k) % 3;
  g.put(x, y - 1, PP_FX124_FLAMME[1], a); g.put(x, y - 2, PP_FX124_FLAMME[2], a);
  if (f === 1) g.put(x + 1, y - 2, PP_FX124_FLAMME[1], a); else if (f === 2) g.put(x - 1, y - 2, PP_FX124_FLAMME[1], a);
  g.put(x, y, PP_FX124_FLAMME[0], a);
}

// ── Marker: Tropfen + Zahl am Area-Feld ───────────────────────────────────────────────────────────
const ppFx124Zaehler = ppR1Leinwand((g, t, sz, tl) => {
  const cx = Math.round(sz.cx), cy = Math.round(sz.cy), R = PP_FX124_ROT, plus = tl.delta >= 0, n = Math.abs(tl.delta);
  const aus = ppR1Aus(t, 800, 1100);
  if (aus <= 0) return;
  if (plus) {
    // Tropfen fällt von oben auf die Karte (0–300 ms), spritzt (300–560 ms)
    const u = t / 300;
    if (u < 1) {
      const y = cy - sz.hh * 1.3 + (sz.hh * 1.3) * u * u;
      g.block(cx - 1, Math.round(y) - 3, 3, 4, R[3], aus); g.block(cx, Math.round(y) - 4, 1, 1, R[3], aus); g.put(cx - 1, Math.round(y) - 2, R[5], aus);
    } else if (t < 600) {
      const v = (t - 300) / 300, r = 2 + v * 7;
      g.ring(cx, cy, Math.max(0, r - 1.2), r, R[4], aus * (1 - v * 0.6));
      tl.spritzer.forEach((s) => { const e = 1 - (1 - v) * (1 - v); g.put(cx + s.dx * e, cy + s.dy * e + 7 * v * v, s.d ? R[2] : R[4], aus); });
    }
  } else if (t < 700) {
    // Marker werden bezahlt: Tropfen steigen von der Karte auf
    tl.spritzer.forEach((s, i) => {
      const u = ppR1Klemme((t - i * 40) / 480); if (u <= 0 || u >= 1) return;
      g.block(cx + s.dx * 0.6, cy - u * sz.hh * 1.1, 1, 2, s.d ? R[3] : R[5], aus * (1 - u * 0.5));
    });
  }
  // Zahl steigt auf (ab 250 ms bei +, sofort bei −)
  const t0 = plus ? 250 : 40, u = ppR1Klemme((t - t0) / 500);
  if (t >= t0) ppFx124Text(g, (plus ? '+' : '-') + n, cx, cy - 6 - u * 9, plus ? R[4] : R[6], R[0], aus);
}, 1100, (p) => ({ breite: (p.w || 100) * 1.4 + 40, hoehe: (p.h || 140) * 1.5 + 50 }), {
  z: 10100,
  vorbereiten: (sz) => ({
    delta: Number.isFinite(sz.props.delta) ? sz.props.delta : 1,
    spritzer: Array.from({ length: 8 }, (_, i) => ({ dx: (i - 3.5) * 2.2 + (i % 2 ? 1 : -1), dy: -3 - (i % 3) * 2.2, d: i % 2 })),
  }),
});

// ── Blutige Schnitte auf einem Ziel ───────────────────────────────────────────────────────────────
const ppFx124Schnitte = ppR1Leinwand((g, t0, sz, tl) => {
  const R = PP_FX124_ROT, t = t0 - tl.verzug, hw = sz.hw, hh = sz.hh, cx = sz.cx, cy = sz.cy;
  if (t < 0) return;
  const aus = ppR1Aus(t, 900, 1300);
  if (aus <= 0) return;
  tl.schnitte.forEach((s, k) => {
    const u = ppR1Klemme((t - s.start) / 170);
    if (u <= 0) return;
    const x0 = cx + s.x0 * hw, y0 = cy + s.y0 * hh, x1 = cx + s.x1 * hw, y1 = cy + s.y1 * hh;
    const ex = x0 + (x1 - x0) * u, ey = y0 + (y1 - y0) * u;
    // heller Kopf, roter Körper, dunkler Rand (verjüngt zu den Enden)
    ppR1Band(g, x0, y0, ex, ey, (q) => ({ w: 1 + 2.6 * Math.sin(Math.PI * Math.min(1, q * 1.15)), c: R[2] }), aus);
    ppR1Band(g, x0, y0, ex, ey, (q) => ({ w: 0.6 + 1.6 * Math.sin(Math.PI * Math.min(1, q * 1.15)), c: R[4] }), aus);
    if (u < 1) ppR1Band(g, ex - (x1 - x0) * 0.12, ey - (y1 - y0) * 0.12, ex, ey, () => ({ w: 1.2, c: R[6] }), aus);
    // Aufblitzen am Kopf (kurz), Spritzer in Flugrichtung
    const dt = t - s.start - 170;
    if (dt > -60 && dt < 70) { const r = dt < 0 ? 1 : 2; for (let i = 1; i <= r; i++) { g.put(ex - i, ey, PP_FX124_WEISS, aus); g.put(ex + i, ey, PP_FX124_WEISS, aus); g.put(ex, ey - i, PP_FX124_WEISS, aus); g.put(ex, ey + i, PP_FX124_WEISS, aus); } g.put(ex, ey, PP_FX124_WEISS, aus); }
    if (t > s.start + 120) {
      s.spritzer.forEach((p) => {
        const v = ppR1Klemme((t - s.start - 120) / p.dauer); if (v <= 0 || v >= 1) return;
        const e = 1 - (1 - v) * (1 - v);
        g.put(x1 + p.dx * e, y1 + p.dy * e + 9 * v * v, p.d ? R[2] : R[4], aus * (1 - v * 0.4));
      });
    }
    // Tropfen laufen an dem Schnitt herunter
    s.tropfen.forEach((d) => {
      const v = (t - s.start - 150 - d.verz) / 520; if (v <= 0) return;
      const px = x0 + (x1 - x0) * d.q, py = y0 + (y1 - y0) * d.q, len = Math.min(1, v * 3) * d.laenge, fall = Math.min(1, v) * d.fall;
      for (let j = 0; j <= len; j++) g.put(px, py + fall + j, j === len ? R[4] : R[2], aus * (v > 0.85 ? 0.6 : 1));
    });
  });
}, 1500, (p) => ({ breite: (p.w || 90) * 1.35 + 30, hoehe: (p.h || 120) * 1.35 + 30 }), {
  z: 10100,
  vorbereiten: (sz) => {
    const w = (i) => ((i * 53) % 17) / 17;
    return {
      verzug: Number(sz.props.verzug) || 0,
      schnitte: [0, 1, 2].map((k) => ({
        start: 60 + k * 190,
        x0: -0.9 + k * 0.62, y0: -1.0 + (k % 2) * 0.06, x1: -0.05 + k * 0.62, y1: 0.95,
        spritzer: Array.from({ length: 6 }, (_, i) => ({ dx: (i - 2.5) * 2.4 + (w(i + k) - 0.5) * 3, dy: -2 - (i % 3) * 2.6, d: (i + k) % 2, dauer: 280 + (i % 3) * 90 })),
        tropfen: Array.from({ length: 3 }, (_, i) => ({ q: 0.35 + i * 0.22 + w(i + k * 3) * 0.1, verz: i * 90 + k * 20, laenge: 2 + ((i + k) % 3), fall: 5 + ((i * 3 + k) % 4) * 3 })),
      })),
    };
  },
});

// ── Blutritual auf der Support Zone ───────────────────────────────────────────────────────────────
const PP_FX124_SCHADEL = {
  klein: ['.WWWWW.', 'WWWWWWW', 'WKKWKKW', 'WKKWKKW', 'WWWKWWW', '.WWWWW.', '.WSWSW.', '..WSW..'],
  gross: ['..WWWWW..', '.WWWWWWW.', 'WWWWWWWWW', 'WKKKWKKKW', 'WKKKWKKKW', 'WWWWKWWWW', '.WWWKWWW.', '..WWWWW..', '..WSWSW..', '..WSWSW..'],
};
const ppFx124Ritual = ppR1Leinwand((g, t, sz, tl) => {
  const R = PP_FX124_ROT, cx = Math.round(sz.cx), cy = Math.round(sz.cy), S = sz.S;
  const aus = ppR1Aus(t, 1250, 1750);
  if (aus <= 0) return;
  const gx = cx, gy = Math.round(cy + sz.hh * 0.72), rx = Math.max(10, sz.hw * 1.45), ry = rx * 0.4;       // Mitte und Halbachsen des Rituals auf dem Zonenboden
  // 1) Pentagramm zeichnet sich (0–620 ms): zwei Ringe nach Winkel, dann der Stern Strecke für Strecke
  const ringU = ppR1Klemme(t / 420);
  [[1, 3.2], [0.82, 2.2]].forEach(([f, ro]) => {
    const n = Math.round(ringU * 90);
    for (let i = 0; i < n; i++) {
      const a = i / 90 * Math.PI * 2 - Math.PI / 2, x = gx + Math.cos(a) * rx * f, y = gy + Math.sin(a) * ry * f;
      g.put(x, y, R[tl.ton[(i * 7 + Math.round(ro * 3)) % 9]], aus); g.put(x, y + 1, R[1], aus * 0.8);
    }
  });
  const pts = Array.from({ length: 5 }, (_, k) => { const a = -Math.PI / 2 + k * 2 * Math.PI / 5; return [gx + Math.cos(a) * rx * 0.82, gy + Math.sin(a) * ry * 0.82]; });
  for (let k = 0; k < 5; k++) {
    const u = ppR1Klemme((t - 230 - k * 70) / 110); if (u <= 0) continue;
    const [x0, y0] = pts[k], [x1, y1] = pts[(k + 2) % 5];
    g.line(x0, y0, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, R[3], aus, 1);
  }
  // 2) Kerzen an den Sternspitzen entzünden sich (ab 470 ms)
  if (t > 470) pts.forEach(([x, y], k) => {
    const u = ppR1Klemme((t - 470 - k * 50) / 120); if (u <= 0) return;
    const X = Math.round(x), Y = Math.round(y);
    g.block(X, Y - 3, 1, 3, PP_FX124_WACHS, aus); g.put(X, Y, R[1], aus);
    if (u >= 1) ppFx124Flamme(g, X, Y - 4, t, k, aus);
  });
  // 3) Blutiger Schein am Boden und Säule (300–1150 ms)
  {
    const u = ppR1Klemme((t - 300) / 850);
    if (u > 0) {
      const op = ppR1Huelle(t, 300, 560, 960, 1250);
      ppFx6Radial(g, gx, gy, rx * 1.1, ry * 1.25, [[0, R[3], 0.55], [0.6, R[2], 0.35], [1, R[1], 0]], op);
      const H = (sz.hh * 2.3) * ppR1Klemme((t - 380) / 380), hw = (f) => (sz.hw * 0.62) * (1 - f * 0.45) + (Math.floor(t / 33) % 2 ? 0.5 : 0);
      if (H > 1) ppFx6Saeule(g, cx, gy, H, hw, (f, x, y) => ppFx6Stufe(f * 0.75 + (Math.abs(x - cx) < 3 ? 0.4 : 0), [R[1], R[2], R[3], R[4], R[5]], x, y), (f) => 0.9 - f * 0.45, op, 2);
    }
  }
  // 4) Tropfen und Schädel steigen auf (450–1150 ms)
  tl.tropfen.forEach((d) => {
    const u = (t - d.delay) / d.dur; if (u < 0 || u > 1) return;
    const x = gx + d.x * rx + Math.sin(u * 6 + d.ph) * 1.5, y = gy - u * sz.hh * d.hoch;
    g.block(Math.round(x), Math.round(y), 1, d.lang, R[2 + (d.k % 3)], ppR1Aus(u, 0.6, 1));
  });
  tl.schaedel.forEach((s) => {
    const u = (t - s.delay) / s.dur; if (u < 0 || u > 1) return;
    const [px, py, op] = ppFx6Kf(u, [[0, [0, 0, 0]], [0.15, [0.15, 0.1, 0.9]], [0.55, [0.55, 0.55, 0.9]], [1, [1, 1, 0]]], true);
    ppFx6Bild(g, PP_FX124_SCHADEL[s.bild], PP_FX124_SCHADEL_PAL, gx + s.x * rx * (0.4 + px * 0.9), gy - sz.hh * 0.2 - py * sz.hh * s.hoch, ppFx6Voll(op, 0.85) * aus, R[1]);
  });
  // 5) Blitz (1020–1260 ms): hier erscheint die Kreatur; Ringe weiten sich
  {
    const u = (t - 1020) / 240;
    if (u >= 0 && u <= 1) {
      const r = (6 + sz.hw * 1.3 * (1 - (1 - u) * (1 - u))), op = ppR1Aus(u, 0.35, 1);
      ppFx6Radial(g, cx, Math.round(cy - sz.hh * 0.1), r, r * 1.2, [[0, PP_FX124_WEISS, 0.95], [0.4, R[6], 0.6], [0.75, R[4], 0.4], [1, R[2], 0]], op);
    }
    [0, 1, 2].forEach((k) => {
      const v = (t - 1000 - k * 90) / 420; if (v < 0 || v > 1) return;
      const e = 1 - (1 - v) * (1 - v), r = 4 + (sz.hw * 1.2 + 6) * e, op = ppR1Aus(v, 0.35, 1);
      g.ring(cx, cy - sz.hh * 0.05, Math.max(0, r - 2), r, [R[4], R[5], R[3]][k], Math.min(1, op * 1.1));
    });
  }
}, 1800, { breite: 330, hoehe: 360, ankerY: 235 }, {
  z: 10100,
  vorbereiten: () => ({
    ton: Array.from({ length: 9 }, (_, i) => [2, 3, 3, 4, 2, 3, 2, 4, 3][i]),
    tropfen: Array.from({ length: ppFxN(26) }, () => ({ x: -0.9 + Math.random() * 1.8, delay: 400 + Math.random() * 520, dur: 420 + Math.random() * 280, hoch: 1.2 + Math.random() * 1.6, lang: 1 + Math.floor(Math.random() * 2), ph: Math.random() * 6, k: Math.floor(Math.random() * 3) })),
    schaedel: Array.from({ length: ppFxN(9) }, () => ({ x: (Math.random() < 0.5 ? -1 : 1) * (0.2 + Math.random() * 0.7), delay: 520 + Math.random() * 380, dur: 520 + Math.random() * 160, hoch: 1.3 + Math.random() * 1.2, bild: Math.random() < 0.4 ? 'gross' : 'klein' })),
  }),
});

if (typeof ppFxUeberschreiben === 'function') {
  ppFxUeberschreiben('ritual_counter', ppFx124Zaehler);
  ppFxUeberschreiben('ritual_cuts', ppFx124Schnitte);
  ppFxUeberschreiben('ritual_blood_summon', ppFx124Ritual);
}
