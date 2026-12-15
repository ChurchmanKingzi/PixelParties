// Embodiment of Aeterna — `aeterna_summon` (Zonen-Animation, Pixelart auf EINER Leinwand, Zelle = Hero-Pixel).
// Die „flashigere" Schwester von `necromancy_summon` (app-fx-6.jsx): gleiche Schädel, die aufsteigen, aber dazu ein weißer Blitz, ein Lichtschacht, drei Ringe,
// kreisende Funken, funkelnde Sterne und Regenbogen-Scherben. Lebensdauer 1000 ms (Standard der Zonen-Animationen).
// Alle Namen tragen das Präfix `ppFx107`/`PP_FX107` (alle app-*.jsx teilen EINEN globalen Gültigkeitsbereich); Schädel-Sprites kommen aus app-fx-6.jsx.

const PP_FX107_BUNT = ['#fc69c6', '#fbe181', '#a040ff', '#7fdfff', '#ffffff', '#ff8566'].map(ppHex);
const PP_FX107_LILA = ['#2e0a51', '#47117e', '#6618b4', '#a040ff', '#d6b3f9'].map(ppHex);
const PP_FX107_WEISS = ppHex('#ffffff');

/** Vierzackiger Funkelstern (Pixelkreuz) mit Kern; `r` = Armlänge in Rasterpixeln. */
function ppFx107Stern(g, x, y, r, c, a) {
  r = Math.max(1, Math.round(r));
  g.put(x, y, PP_FX107_WEISS, a);
  for (let i = 1; i <= r; i++) {
    const k = i <= 1 ? 1 : (i === r ? 0.55 : 0.8);
    g.put(x - i, y, c, a * k); g.put(x + i, y, c, a * k); g.put(x, y - i, c, a * k); g.put(x, y + i, c, a * k);
  }
}

const ppFx107Beschwoerung = ppR1Leinwand((g, t, sz, tl) => {
  const S = sz.S, cx = sz.cx, cy = sz.cy, L = PP_FX107_LILA, B = PP_FX107_BUNT;
  // 1) Weißer Blitz (0–380 ms): Scheibe wächst, Kern weiß → lila Saum
  {
    const u = t / 380;
    if (u >= 0 && u <= 1) {
      const sk = 0.4 + 1.5 * (1 - (1 - u) * (1 - u)), op = ppFx6Kf(u, [[0, [0.2]], [0.2, [1]], [1, [0]]], true)[0], r = 52 * sk / S;
      ppFx6Radial(g, cx, cy, r, r, [[0, PP_FX107_WEISS, 0.95], [0.35, B[0], 0.6], [0.7, L[3], 0.4], [1, L[1], 0]], op);
    }
  }
  // 2) Lichtschacht (50–760 ms): schmale Säule vom Boden nach oben, Kern weiß, Rand lila, Dither-Flimmern
  {
    const u = (t - 50) / 710;
    if (u >= 0 && u <= 1) {
      const wachs = ppR1Klemme(u / 0.25), aus = ppR1Aus(u, 0.55, 1), H = (125 * wachs) / S, a = aus;
      const hw = (f) => (17 * (1 - f * 0.5) * (0.5 + 0.5 * wachs)) / S + (Math.floor(t / 33) % 2 ? 0.5 : 0);
      ppFx6Saeule(g, cx, cy + 14 / S, H, hw,
        (f, x, y) => ppFx6Stufe(f * 0.8 + (Math.abs(x - cx) < 4 ? 0.5 : 0), [L[2], L[3], L[4], PP_FX107_WEISS], x, y),
        (f) => 0.95 - f * 0.45, a, 2);
    }
  }
  // 3) Drei Ringe (80/260/440 ms), harte Kante, Farbe wechselt je Ring
  [0, 1, 2].forEach((k) => {
    const dl = 80 + k * 180, u = (t - dl) / 520;
    if (u < 0 || u > 1) return;
    const e = 1 - (1 - u) * (1 - u), r = (14 + 62 * e) / S, op = ppR1Aus(u, 0.35, 1), dick = Math.max(1, 3.5 - 2.5 * u);
    g.ring(cx, cy, Math.max(0, r - dick), r, [B[0], B[1], B[3]][k], Math.min(1, op * 1.1));
    if (u < 0.6) g.ring(cx, cy, Math.max(0, r - dick - 1), r - dick, PP_FX107_WEISS, op * 0.6);
  });
  // 4) Kreisende Funken: steigen auf einer Spirale nach außen und oben
  tl.funken.forEach((f) => {
    const u = (t - f.delay) / f.dur;
    if (u < 0 || u > 1) return;
    const ang = f.a0 + u * f.dreh, rad = (6 + f.rad * u) / S, up = (f.hoch * u * u) / S;
    const op = ppR1Aus(u, 0.55, 1);
    const x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad * 0.45 - up;
    g.block(Math.round(x), Math.round(y), f.n, f.n, f.farbe, Math.min(1, op * 1.2));
    if (u > 0.08) g.put(x - Math.cos(ang) * 1.2, y - Math.sin(ang) * 0.5 + 1, f.farbe, op * 0.5);
  });
  // 5) Regenbogen-Scherben: Rauten fliegen nach außen und drehen sich in Viertelschritten
  tl.scherben.forEach((s) => {
    const u = (t - s.delay) / s.dur;
    if (u < 0 || u > 1) return;
    const e = 1 - (1 - u) * (1 - u), x = cx + s.dx * e / S, y = cy + (s.dy * e + 40 * u * u) / S, op = ppR1Aus(u, 0.5, 1);
    const n = Math.max(1, Math.round(s.n * (1 - u * 0.5)));
    const q = Math.floor(u * 8) % 2;
    if (q) { g.block(Math.round(x - n), Math.round(y), n * 2 + 1, 1, s.farbe, op); g.block(Math.round(x), Math.round(y - n), 1, n * 2 + 1, s.farbe, op); }
    else { g.put(x, y, PP_FX107_WEISS, op); for (let i = 1; i <= n; i++) { g.put(x + i, y + i, s.farbe, op); g.put(x - i, y - i, s.farbe, op); g.put(x + i, y - i, s.farbe, op); g.put(x - i, y + i, s.farbe, op); } }
  });
  // 6) Schädel steigen auf (wie Necromancy, nur mehr und mit weißem Schein)
  tl.schaedel.forEach((s) => {
    const u = (t - s.delay) / s.dur;
    if (u < 0 || u > 1) return;
    const [px, py, op] = ppFx6Kf(u, [[0, [0, 0, 0]], [0.15, [0.15, 0.1, 0.9]], [0.55, [0.55, 0.55, 0.9]], [1, [1, 1, 0]]], true);
    const x = cx + (s.startX + s.endX * px) / S, y = cy + (s.startY + s.endY * py) / S;
    ppFx6Bild(g, PP_FX6_SCHADEL[s.bild], PP_FX6_SCHADEL_PAL, x, y, ppFx6Voll(op, 0.85), u < 0.5 ? PP_FX107_WEISS : L[2]);
  });
  // 7) Funkelsterne (twinkeln: Größe pulsiert in ganzen Pixeln, flackern aus)
  tl.sterne.forEach((s) => {
    const u = (t - s.delay) / s.dur;
    if (u < 0 || u > 1) return;
    const puls = Math.sin(u * Math.PI), r = Math.max(1, Math.round(s.r * puls));
    if (puls < 0.12) return;
    ppFx107Stern(g, cx + s.x / S, cy + s.y / S, r, s.farbe, Math.min(1, puls * 1.4));
  });
}, 1000, { breite: 300, hoehe: 360, ankerY: 250 }, {
  z: 10100,
  vorbereiten: () => ({
    funken: Array.from({ length: ppFxN(26) }, () => ({
      a0: Math.random() * Math.PI * 2, dreh: (Math.random() < 0.5 ? -1 : 1) * (2.2 + Math.random() * 2.2), rad: 28 + Math.random() * 56, hoch: 30 + Math.random() * 90,
      delay: 40 + Math.random() * 420, dur: 460 + Math.random() * 260, n: Math.random() < 0.35 ? 2 : 1,
      farbe: PP_FX107_BUNT[Math.floor(Math.random() * PP_FX107_BUNT.length)],
    })),
    scherben: Array.from({ length: ppFxN(16) }, () => {
      const ang = Math.random() * Math.PI * 2, v = 40 + Math.random() * 70;
      return { dx: Math.cos(ang) * v, dy: Math.sin(ang) * v * 0.8 - 20, n: 1 + Math.floor(Math.random() * 2), delay: 120 + Math.random() * 280, dur: 420 + Math.random() * 260,
        farbe: PP_FX107_BUNT[Math.floor(Math.random() * 4)] };
    }),
    schaedel: Array.from({ length: ppFxN(18) }, () => {
      const angle = Math.random() * Math.PI * 2, dist = 30 + Math.random() * 60, size = 16 + Math.random() * 16, i = Math.floor(Math.random() * 6);
      return { startX: Math.cos(angle) * dist * 0.3, startY: Math.random() * 15, endX: Math.cos(angle) * dist, endY: -30 - Math.random() * 100,
        delay: 60 + Math.random() * 330, dur: 500 + Math.random() * 130, bild: i === 5 ? 'geist' : size > 25 ? 'gross' : 'klein' };
    }),
    sterne: Array.from({ length: ppFxN(14) }, () => ({
      x: -70 + Math.random() * 140, y: -90 + Math.random() * 120, r: 2 + Math.floor(Math.random() * 3), delay: 100 + Math.random() * 520, dur: 220 + Math.random() * 200,
      farbe: PP_FX107_BUNT[Math.floor(Math.random() * PP_FX107_BUNT.length)],
    })),
  }),
});
if (typeof ppFxUeberschreiben === 'function') ppFxUeberschreiben('aeterna_summon', ppFx107Beschwoerung);
