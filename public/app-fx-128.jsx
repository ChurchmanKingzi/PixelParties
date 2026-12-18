// Balloons — Zonen-Animation `balloons_lift` (Pixelart auf EINER Leinwand, Zelle = Hero-Pixel, `ppR1Leinwand`): drei rote Ballons (Vorlage: das Kartenbild — Ballons tragen ihre Last in die Höhe)
// steigen über dem geschützten Ziel (Held, Kreatur oder, beim Spieler selbst, der erste eigene Held) auf, ihre Schnüre laufen im Knoten zusammen; das Ziel schwebt über der Wirkung — ein heller Ring
// bei 550 ms (`T_WIRKT`, die Immunität greift) —, dann platzen die Ballons in roten Scherben. Ereignis vom Server als `play_zone_animation` (cards/effects/balloons.js, `ANIM_MS` 1300, `WIRKT_MS` 550).
//   0–450 ms     die Ballons steigen auf (Dither-Einblendung), Schnüre spannen sich, sanftes Schwanken
//   450–800 ms   sie halten das Ziel in der Schwebe; bei 550 ms heller Ring um das Ziel
//   800–1100 ms  die Ballons platzen nacheinander (weißer Blitz, sechs Scherben je Ballon mit Schwerkraft)
// Alle Namen tragen das Präfix `ppFx128`/`PP_FX128` (alle app-*.jsx teilen EINEN globalen Gültigkeitsbereich); `ppR1*` kommt aus app-board.jsx.

const PP_FX128 = { T_WIRKT: 550, T_ENDE: 1300 };
const PP_FX128_ROT = ['#5b0102', '#b5171c', '#ef2929', '#ff8566', '#f9b3b3'].map(ppHex);   // Rand, Körper dunkel, Körper, Licht, Glanzpunkt
const PP_FX128_SCHNUR = ppHex('#141414');
const PP_FX128_BLITZ = ppHex('#ffffff');

/** Ein Ballon (Mitte x/y): Rand, Körper in zwei Rottönen, Licht links oben, Glanzpunkt, kleiner Knoten unten. */
function ppFx128Ballon(g, x, y, a) {
  g.ell(x, y, 8, 9.5, PP_FX128_ROT[0], a);
  g.ell(x, y, 7, 8.5, PP_FX128_ROT[1], a);
  g.ell(x - 1, y - 1, 5.5, 7, PP_FX128_ROT[2], a);
  g.ell(x - 3, y - 3, 2.5, 3.5, PP_FX128_ROT[3], a);
  g.block(x - 4, y - 5, 2, 2, PP_FX128_ROT[4], a);   // Glanzpunkt
  g.put(x - 3, y - 6, PP_FX128_ROT[4], a);
  g.block(x - 1, y + 9, 3, 1, PP_FX128_ROT[0], a);   // Knoten
  g.block(x - 2, y + 10, 5, 1, PP_FX128_ROT[0], a);
}

const ppFx128Ballons = ppR1Leinwand((g, t, sz, tl) => {
  const cx = Math.round(sz.cx), cy = Math.round(sz.cy);
  const topY = Math.round(cy - sz.hh * 0.85);                    // Knoten: knapp über dem Kopf des Ziels
  const steig = ppR1Weich(ppR1Klemme(t / 450));
  // Das Ziel schwebt: ein heller Schatten-Streifen am Boden (Dither), der schmaler wird, sobald es getragen wird
  {
    const fuss = Math.round(cy + sz.hh * 0.85), br = Math.round(sz.hw * (1.0 - 0.25 * steig * ppR1Aus(t, 800, 1100)));
    if (t < 1100) for (let dx = -br; dx <= br; dx++) if (((dx + fuss) & 1) === 0) g.put(cx + dx, fuss, PP_FX128_SCHNUR, 0.6 * ppR1Aus(t, 900, 1100));
  }
  tl.ballons.forEach((b, i) => {
    const popT = 800 + i * 70;
    if (t >= popT + 30) return;                                    // geplatzt: nur noch Scherben
    const a = ppR1Klemme(t / 150);
    const sway = Math.round(Math.sin(t / 170 + b.ph) * 1.6);
    const bx = cx + b.dx + sway, by = Math.round(topY - 4 - steig * b.hoch);
    // Schnur vom Knoten zum Ballon (Pixelkette)
    g.line(cx, topY, bx, by + 10, PP_FX128_SCHNUR, a);
    if (t >= popT) { g.disc(bx, by, 9, PP_FX128_BLITZ, 1); return; }   // Platzen: ein Bild lang weiß
    ppFx128Ballon(g, bx, by, a);
  });
  g.block(cx - 1, topY, 3, 2, PP_FX128_SCHNUR, ppR1Klemme(t / 150));   // Knoten
  // Die Immunität greift (550–800 ms): heller Ring um das Ziel
  {
    const u = (t - PP_FX128.T_WIRKT) / 250;
    if (u >= 0 && u <= 1) {
      const e = 1 - (1 - u) * (1 - u), r = 3 + sz.hw * 1.5 * e;
      g.ring(cx, cy, Math.max(0, r - 2), r, PP_FX128_BLITZ, ppR1Aus(u, 0.3, 1));
      g.ring(cx, cy, Math.max(0, r * 0.62 - 1), r * 0.62, PP_FX128_ROT[4], ppR1Aus(u, 0.3, 1));
    }
  }
  // Scherben der geplatzten Ballons
  tl.ballons.forEach((b, i) => {
    const u = (t - (800 + i * 70)) / 380; if (u < 0 || u > 1) return;
    const bx = cx + b.dx, by = Math.round(topY - 4 - b.hoch);
    b.scherben.forEach((s) => {
      const x = bx + s.vx * u * 16, y = by + s.vy * u * 12 + 30 * u * u;
      g.block(Math.round(x), Math.round(y), 3, 3, PP_FX128_ROT[1 + (s.ton % 3)], ppR1Aus(u, 0.6, 1));
    });
  });
}, 1350, { breite: 330, hoehe: 360, ankerY: 235 }, {
  z: 10100,
  vorbereiten: () => ({
    ballons: [-12, 0, 12].map((dx, i) => ({
      dx, hoch: [24, 31, 26][i], ph: i * 2.1,
      scherben: Array.from({ length: 6 }, (_, k) => ({ vx: Math.cos(k / 6 * Math.PI * 2 + i), vy: Math.sin(k / 6 * Math.PI * 2 + i) - 0.4, ton: k + i })),
    })),
  }),
});

if (typeof ppFxUeberschreiben === 'function') {
  ppFxUeberschreiben('balloons_lift', ppFx128Ballons);
}
