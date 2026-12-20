// Bulwark Snake — Zonen-Animation `bulwark_shatter` (Pixelart auf EINER Leinwand, Zelle = Hero-Pixel, `ppR1Leinwand`): wird der Schaden des Helden von der Bollwerk-Schlange zu 80, bricht eine Steinschicht
// um ihn herum auf. Ereignis vom Server als `play_zone_animation` (cards/effects/bulwark-snake.js, `ANIM_MS` 900, Aufbruch bei `BRUCH_MS` 200 — dann sinken die HP).
//   0–200 ms     eine Schale aus 46 Steinbrocken (zwei Lagen) liegt als Ring um den Helden (graue Töne, helle Oberkante, dunkle Unterkante), ab 110 ms blitzen weiße Risse zwischen den Brocken
//   200–800 ms   die Schale birst: jeder Brocken fliegt nach außen/oben, fällt mit Schwerkraft und wechselt dabei seine Form (3 Varianten statt Drehung); Staubpunkte steigen in den Lücken auf
//   800–900 ms   Reste lösen sich im Schachbrett auf
// Alle Namen tragen das Präfix `ppFx132`/`PP_FX132` (alle app-*.jsx teilen EINEN globalen Gültigkeitsbereich); `ppR1*` kommt aus app-board.jsx.

const PP_FX132 = { BRUCH: 200, ENDE: 900 };
const PP_FX132_STEIN = ['#d2d2db', '#929292', '#686868', '#3e3e51'].map(ppHex);   // Licht, Mitte, Schatten, Fuge
const PP_FX132_STAUB = ['#e6e6e6', '#a8a8a8'].map(ppHex);

/** Ein Brocken (Mitte x/y) in einer von drei Formen: 6×5, 5×6, 5×5 — Fuge als dunkler Rand, helle Oberkante, dunkle Unterkante. */
function ppFx132Brocken(g, x, y, form, ton, a) {
  x = Math.round(x); y = Math.round(y);
  const w = form === 1 ? 5 : 6, h = form === 1 ? 6 : 5;
  const x0 = x - (w >> 1), y0 = y - (h >> 1);
  g.block(x0, y0, w, h, PP_FX132_STEIN[3], a);                       // Fuge/Umriss
  g.block(x0 + 1, y0 + 1, w - 2, h - 2, PP_FX132_STEIN[1 + (ton & 1)], a);
  g.block(x0 + 1, y0 + 1, w - 2, 1, PP_FX132_STEIN[0], a);           // Oberkante hell
  g.block(x0 + 1, y0 + h - 2, w - 2, 1, PP_FX132_STEIN[2], a);       // Unterkante dunkel
}

const ppFx132Bruch = ppR1Leinwand((g, t, sz, tl) => {
  // Mitte = die FIGUR des Helden (sie sitzt im oberen Teil der Karte, über der HP/ATK-Zeile), nicht die Kartenmitte
  const cx = Math.round(sz.cx), cy = Math.round(sz.cy - sz.hh * 0.3);
  const aus = ppR1Aus(t, 780, PP_FX132.ENDE);
  if (aus <= 0) return;
  const rx = Math.max(10, sz.hw * 1.02), ry = Math.max(12, sz.hh * 0.78);
  const s = Math.max(0, (t - PP_FX132.BRUCH) / 1000);       // Sekunden seit dem Aufbruch
  tl.steine.forEach((b, i) => {
    const f = b.innen ? 0.84 : 1;
    const px = cx + Math.cos(b.w) * rx * f, py = cy + Math.sin(b.w) * ry * f;
    if (t < PP_FX132.BRUCH) {
      ppFx132Brocken(g, px, py, b.form, i, 1);
      return;
    }
    const v = b.v * (rx / 14 + 0.4);
    const x = px + Math.cos(b.w) * v * s, y = py + Math.sin(b.w) * v * s * 0.8 - b.hoch * s + 0.5 * 70 * s * s;
    ppFx132Brocken(g, x, y, (b.form + Math.floor(s * 9 + i)) % 3, i + Math.floor(s * 6), aus);
  });
  // weiße Risse zwischen den Brocken, kurz vor dem Bruch
  if (t >= 110 && t < PP_FX132.BRUCH + 40) {
    tl.risse.forEach((r) => {
      const px = cx + Math.cos(r.w) * rx, py = cy + Math.sin(r.w) * ry;
      for (let k = -r.l; k <= r.l; k += 2) g.put(px + Math.round(Math.cos(r.w + 1.57) * k), py + Math.round(Math.sin(r.w + 1.57) * k * 0.8) + (k & 2), PP_FX132_STEIN[0], 1);
    });
  }
  // Staub in den Lücken
  if (t >= PP_FX132.BRUCH) {
    tl.staub.forEach((d) => {
      const u = (t - PP_FX132.BRUCH - d.start) / 520;
      if (u < 0 || u > 1) return;
      const x = cx + Math.cos(d.w) * rx * (0.9 + u * 0.5), y = cy + Math.sin(d.w) * ry * (0.9 + u * 0.4) - u * 10;
      g.put(x, y, u < 0.5 ? PP_FX132_STAUB[0] : PP_FX132_STAUB[1], ppR1Aus(u, 0.4, 1) * aus);
    });
  }
}, PP_FX132.ENDE + 40, { breite: 320, hoehe: 340 }, {
  z: 10100,
  vorbereiten: () => ({
    steine: Array.from({ length: 46 }, (_, i) => ({ innen: i >= 26, w: i < 26 ? (i / 26) * Math.PI * 2 + 0.05 : ((i - 26) / 20) * Math.PI * 2 + 0.2, form: i % 3, v: 16 + ((i * 7) % 13), hoch: 14 + ((i * 5) % 11) })),
    risse: Array.from({ length: 12 }, (_, i) => ({ w: (i / 12) * Math.PI * 2 + 0.25, l: 2 + (i % 3) })),
    staub: Array.from({ length: 24 }, (_, i) => ({ w: (i / 24) * Math.PI * 2 + 0.11, start: (i * 17) % 220 })),
  }),
});

if (typeof ppFxUeberschreiben === 'function') {
  ppFxUeberschreiben('bulwark_shatter', ppFx132Bruch);
}
