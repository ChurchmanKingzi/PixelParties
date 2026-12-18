// Stubborn Getaway — Zonen-Animation `getaway_burrow` (Pixelart auf EINER Leinwand, Zelle = Hero-Pixel, `ppR1Leinwand`): ein Fluchtgang im Erdreich öffnet sich am Boden des Helden (Vorlage: das Kartenbild —
// dunkler Gang mit grauem Steinrahmen, Erde ringsum, Efeu). Ereignis kommt vom Server als `play_zone_animation` (cards/effects/stubborn-getaway.js, `ANIM_MS` 1250, `NEGATE_MS` 700).
//   0–330 ms    Staubring, das Loch weitet sich Zeile für Zeile (fast schwarz), der Steinrahmen setzt sich aus zwei Grautönen zusammen
//   250–900 ms  Erdbrocken (2×2, drei Brauntöne) schießen mit Schwerkraft aus dem Gang, Efeublätter (3-Zellen-Blätter, zwei Grüntöne) schrauben sich nach oben
//   ~700 ms     die Negation greift: heller Ring weitet sich um den Gang (hartes Pixel-Aufblitzen, keine Überblendung)
//   800–1100 ms der Gang schließt sich (Loch schrumpft, Staub steigt), alles dithert aus
// Alle Namen tragen das Präfix `ppFx125`/`PP_FX125` (alle app-*.jsx teilen EINEN globalen Gültigkeitsbereich); `ppR1*` kommt aus app-board.jsx, `ppFxN` aus app-fx-6.jsx.

const PP_FX125 = { T_NEGATE: 700, T_ENDE: 1250 };
const PP_FX125_ERDE = ['#3a2412', '#5a341a', '#6b4a2a', '#9d612f', '#ca874e'].map(ppHex);   // 0 dunkel … 4 hell
const PP_FX125_STEIN = ['#282834', '#535353', '#808898', '#d2d2db'].map(ppHex);
const PP_FX125_GRUEN = ['#3a5a25', '#5b9438', '#80bf59'].map(ppHex);
const PP_FX125_STAUB = ['#e0c085', '#f7e0b5'].map(ppHex);
const PP_FX125_LOCH = ppHex('#000000');
const PP_FX125_BLITZ = ppHex('#fffbd2');

/** Gefüllte Ellipse (Mitte gx/gy, Halbachsen rx/ry) in einfarbigen Zeilen — harte Pixelkanten. */
function ppFx125Ellipse(g, gx, gy, rx, ry, farbe, a) {
  const n = Math.max(1, Math.round(ry));
  for (let dy = -n; dy <= n; dy++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.0001))));
    if (w > 0) g.block(Math.round(gx - w), Math.round(gy + dy), w * 2, 1, farbe, a);
  }
}
/** Ellipsenrand (Steinrahmen): Punkte entlang des Umfangs, Tonwechsel nach Winkel. */
function ppFx125Rand(g, gx, gy, rx, ry, a) {
  const n = Math.max(24, Math.round((rx + ry) * 5));
  for (let i = 0; i < n; i++) {
    const w = i / n * Math.PI * 2, x = gx + Math.cos(w) * rx, y = gy + Math.sin(w) * ry;
    const ton = (Math.floor(i / 3) % 3) === 0 ? 3 : (Math.floor(i / 3) % 3) === 1 ? 2 : 1;
    g.put(x, y, PP_FX125_STEIN[ton], a); g.put(x, y - 1, PP_FX125_STEIN[Math.max(0, ton - 1)], a);
  }
}

const ppFx125Fluchtgang = ppR1Leinwand((g, t, sz, tl) => {
  const cx = Math.round(sz.cx), cy = Math.round(sz.cy);
  const aus = ppR1Aus(t, 1000, 1250);
  if (aus <= 0) return;
  const gx = cx, gy = Math.round(cy + sz.hh * 0.72), rx0 = Math.max(10, sz.hw * 1.0), ry0 = rx0 * 0.38;
  // Größe des Gangs: öffnet sich 0–330 ms, schließt sich 800–1100 ms (in ganzen Schritten)
  const auf = ppR1Klemme(t / 330), zu = ppR1Klemme((t - 800) / 300);
  const f = Math.round(auf * (1 - zu) * 8) / 8;
  const rx = rx0 * f, ry = ry0 * f;
  // 1) Staubring beim Öffnen (0–480 ms) und beim Schließen (800–1150 ms)
  [[0, 480], [800, 1150]].forEach(([a0, a1], k) => {
    if (t < a0 || t > a1) return;
    const u = (t - a0) / (a1 - a0), r = (k ? rx0 * (1.15 - u * 0.5) : rx0 * (0.4 + u * 1.0)), op = ppR1Aus(u, 0.4, 1) * aus;
    g.ring(gx, gy, Math.max(0, r - 2.4), r, PP_FX125_STAUB[k], op);
    tl.staub.forEach((d, i) => { const e = k ? 1 - u : u; g.block(Math.round(gx + d.dx * rx0 * (0.5 + e)), Math.round(gy + d.dy * ry0 * (0.5 + e) - e * 4 - k * 2), 2, 2, PP_FX125_STAUB[(i + k) % 2], op); });
  });
  // 2) das Loch (fast schwarz) mit Erdrand und Steinrahmen
  if (f > 0) {
    ppFx125Ellipse(g, gx, gy + 1, rx + 2, ry + 1.4, PP_FX125_ERDE[1], aus);
    ppFx125Ellipse(g, gx, gy, rx, ry, PP_FX125_LOCH, aus);
    if (t > 120) ppFx125Rand(g, gx, gy, rx + 1, ry + 0.5, aus);
  }
  // 3) Erdbrocken schießen aus dem Gang (250–900 ms)
  tl.brocken.forEach((b) => {
    const u = (t - b.start) / b.dauer; if (u < 0 || u > 1) return;
    const x = gx + b.vx * u * rx0 * 1.2, y = gy - b.vy * u * sz.hh * 2.0 + 85 * b.g * u * u * 0.4;
    const X = Math.round(x), Y = Math.round(y), op = ppR1Aus(u, 0.7, 1) * aus;
    g.block(X, Y, b.s, b.s, PP_FX125_ERDE[1 + b.ton], op); g.block(X, Y, b.s, 1, PP_FX125_ERDE[2 + b.ton], op);
  });
  // 4) Efeublätter schrauben sich nach oben (300–1000 ms)
  tl.blaetter.forEach((b) => {
    const u = (t - b.start) / b.dauer; if (u < 0 || u > 1) return;
    const x = gx + Math.sin(u * 5 + b.ph) * rx0 * b.breit, y = gy - u * sz.hh * b.hoch;
    const X = Math.round(x), Y = Math.round(y), c = PP_FX125_GRUEN[b.ton], hell = PP_FX125_GRUEN[Math.min(2, b.ton + 1)], dunkel = PP_FX125_GRUEN[0], op = ppR1Aus(u, 0.6, 1) * aus;
    if (Math.floor(u * 8 + b.ph) % 2) { g.block(X, Y, 3, 2, c, op); g.put(X + 1, Y - 1, hell, op); g.put(X, Y + 2, dunkel, op); g.put(X + 2, Y, dunkel, op); }   // Blatt, flach
    else { g.block(X, Y, 2, 3, c, op); g.put(X, Y - 1, hell, op); g.put(X + 2, Y + 1, dunkel, op); g.put(X + 1, Y + 3, dunkel, op); }                      // Blatt, gekippt
  });
  // 5) Die Negation greift (700–960 ms): heller Ring um den Gang, hartes Aufblitzen
  {
    const u = (t - PP_FX125.T_NEGATE) / 260;
    if (u >= 0 && u <= 1) {
      const e = 1 - (1 - u) * (1 - u), r = 3 + rx0 * 1.6 * e;
      g.ring(gx, gy - 1, Math.max(0, r - 2), r, PP_FX125_BLITZ, ppR1Aus(u, 0.3, 1) * aus);
      g.ring(gx, gy - 1, Math.max(0, r * 0.62 - 1), r * 0.62, PP_FX125_STAUB[1], ppR1Aus(u, 0.3, 1) * aus);
    }
  }
}, 1300, { breite: 330, hoehe: 360, ankerY: 235 }, {
  z: 10100,
  vorbereiten: () => ({
    staub: Array.from({ length: ppFxN(12) }, (_, i) => ({ dx: Math.cos(i / 12 * Math.PI * 2), dy: Math.sin(i / 12 * Math.PI * 2) })),
    brocken: Array.from({ length: ppFxN(24) }, (_, i) => ({ start: 250 + i * 26 + Math.random() * 30, dauer: 420 + Math.random() * 220, vx: (Math.random() - 0.5) * 1.8, vy: 0.5 + Math.random() * 0.9, g: 1 + Math.random(), s: Math.random() < 0.5 ? 3 : 2, ton: Math.floor(Math.random() * 3) })),
    blaetter: Array.from({ length: ppFxN(12) }, (_, i) => ({ start: 300 + i * 50 + Math.random() * 40, dauer: 600 + Math.random() * 200, hoch: 1.2 + Math.random() * 1.1, breit: 0.5 + Math.random() * 0.6, ph: Math.random() * 6, ton: Math.floor(Math.random() * 3) })),
  }),
});

if (typeof ppFxUeberschreiben === 'function') {
  ppFxUeberschreiben('getaway_burrow', ppFx125Fluchtgang);
}
