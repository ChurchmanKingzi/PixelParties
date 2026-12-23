// Kazena, the Storming Rebel — Zonen-Animation `wind_burst` (Pixelart auf EINER Leinwand, Zelle = Hero-Pixel, `ppR1Leinwand`), übernommen aus dem Werbefilm (Spielgestalter 23.12.2026).
// Ereignis vom Server als `play_zone_animation` am Helden (cards/effects/kazena-the-storming-rebel.js); nach `STURM_MS` 700 fliegen dort die Karten, der Sturm weht darunter weiter.
//   0–250 ms      zu Kazenas Füßen dreht sich ein grüner Fünfstern-Kreis auf, die Windhose wächst aus ihm heraus
//   0–1650 ms     Windhose um die Figur: gerasterte Bänder, die nach oben breiter werden und schwanken, mit umlaufenden hellen Böen; vier Druckwellen am Boden (alle 300 ms), Windstriche ziehen quer
//                 vorbei, Blätter kreisen in der Hose und werden hinausgeschleudert
//   1650–2000 ms  Hose und Kreis werden schmaler und lösen sich im Bayer-Raster auf
// Klänge: `ZONE_ANIM_SFX.wind_burst` (app-shared.jsx): zwei Böen (0 und 700 ms).
// Alle Namen tragen das Präfix `ppFx134`/`PP_FX134` (alle app-*.jsx teilen EINEN globalen Gültigkeitsbereich); `ppR1*` kommt aus app-board.jsx.

const PP_FX134 = { AUF: 250, AUS: 1650, ENDE: 2000 };
const PP_FX134_WIND = ['#ffffff', '#b3f9b8', '#66ff71', '#00cc50', '#167927'].map(ppHex);
const PP_FX134_BLATT = [['.kk', 'kak', 'kk.'], ['kk.', 'kak', '.kk']];
const PP_FX134_BLATTFARBE = { k: PP_FX134_WIND[4], a: PP_FX134_WIND[2] };

const ppFx134Sturm = ppR1Leinwand((g, t, sz, tl) => {
  const W = PP_FX134_WIND;
  const cx = Math.round(sz.cx), fuss = Math.round(sz.cy + sz.hh * 0.1);   // Standlinie der Figur (sie steht im oberen Teil der Karte)
  const k = t < PP_FX134.AUF ? t / PP_FX134.AUF : ppR1Aus(t, PP_FX134.AUS, PP_FX134.ENDE);
  if (k <= 0) return;
  const auf = 1 - (1 - Math.min(1, t / PP_FX134.AUF)) ** 2, dicht = t > PP_FX134.AUS ? k : 1;

  // Windstriche quer durchs Bild (hinter allem)
  for (const s of tl.striche) {
    const x = ((s.x + t * s.v) % (sz.gw + 40)) - 40;
    g.block(x, s.y, s.l, 1, s.hell ? W[2] : W[3], dicht * (s.hell ? 0.9 : 0.6) * auf);
  }

  // Fünfstern-Kreis am Boden, dreht sich
  const R = sz.hw * 2.7 * auf * (0.55 + 0.45 * k), Ry = R * 0.38;
  g.ell(cx, fuss, R, Ry, W[4], 0.2 * dicht);
  g.ellRing(cx, fuss, R, Ry, 1.2, W[2], dicht);
  g.ellRing(cx, fuss, R * 0.84, Ry * 0.84, 1, W[3], dicht);
  const ecke = (i) => { const a = t / 420 + i * Math.PI * 2 / 5; return [cx + Math.cos(a) * R * 0.84, fuss + Math.sin(a) * Ry * 0.84]; };
  for (let i = 0; i < 5; i++) { const a = ecke(i), b = ecke(i + 2); g.line(a[0], a[1], b[0], b[1], W[3], dicht); }
  for (let i = 0; i < 5; i++) { const a = ecke(i); g.block(a[0] - 1, a[1] - 1, 2, 2, W[1], dicht); }

  // Vier Druckwellen am Boden
  for (let i = 0; i < 4; i++) {
    const u = (t - i * 300) / 620;
    if (u <= 0 || u >= 1) continue;
    const r = sz.hw * (0.8 + (1 - (1 - u) ** 2) * (2.3 + i * 0.25));
    g.ellRing(cx, fuss, r, r * 0.38, 3 - 2 * u, u < 0.4 ? W[1] : W[2], 1 - u);
  }

  // Windhose: gerasterte Bänder, darin umlaufende helle Böen
  const hoch = tl.hoch * k;
  for (let i = 0; i < hoch; i += 3) {
    const u = i / tl.hoch, r = (sz.hw * 0.35 + sz.hw * 1.75 * u ** 1.3) * (0.4 + 0.6 * k);
    const sx = cx + Math.sin(t / 160 + u * 4) * sz.hw * 0.4 * u, a = t / 70 + i * 0.7;
    g.block(sx - r, fuss + 2 - i, Math.round(r * 2), 2, W[3], (u < 0.42 ? 0.2 : 0.5) * dicht);   // vor der Figur dünner, damit sie erkennbar bleibt
    const vorn = Math.sin(a) > -0.2, o = Math.cos(a) * r * 0.75, m = Math.max(2, r * 0.7);
    if (vorn) { g.block(sx + o - m / 2, fuss + 2 - i, Math.round(m), 2, W[2], dicht); g.block(sx + o - m / 4, fuss + 2 - i, Math.round(m / 2), 1, W[0], dicht); }
    else g.block(sx + o - m / 2, fuss + 2 - i, Math.round(m), 1, W[4], dicht);
  }

  // Blätter: erst mit der Hose im Kreis, dann hinausgeschleudert
  for (const b of tl.blaetter) {
    const a = t - b.start;
    if (a < 0 || a > b.leben) continue;
    const u = a / b.leben, los = Math.max(0, a - b.kreis) / 1000;
    const h = b.h * tl.hoch * (0.3 + 0.7 * Math.min(1, u * 1.6)), r = sz.hw * (0.5 + 1.7 * h / tl.hoch) + los * b.v;
    const w = b.w + a / 110 - los * 6;
    const x = cx + Math.cos(w) * r, y = fuss - h + Math.sin(w) * r * 0.25 + 40 * los * los;
    g.spr(PP_FX134_BLATT[Math.floor(a / 90 + b.w) & 1], PP_FX134_BLATTFARBE, x, y, u > 0.75 ? (1 - u) / 0.25 : 1);
  }
}, PP_FX134.ENDE + 40, (p) => {
  const w = p.w || 64, h = p.h || 90;
  return { breite: Math.round(w * 6.6), hoehe: Math.round(h * 3.8), ankerX: Math.round(w * 3.3), ankerY: Math.round(h * 2.7) };
}, {
  z: 10100,
  vorbereiten: (sz) => ({
    hoch: Math.round(sz.hh * 4),
    striche: Array.from({ length: 20 }, (_, i) => ({ x: Math.random() * sz.gw, y: Math.round((i + Math.random()) / 20 * sz.gh * 0.85), l: 10 + Math.floor(Math.random() * 22), v: 0.16 + Math.random() * 0.16, hell: i % 3 === 0 })),
    blaetter: Array.from({ length: 30 }, (_, i) => ({ start: i * 48 + Math.random() * 40, leben: 560 + Math.random() * 380, kreis: 160 + Math.random() * 260, h: 0.15 + Math.random() * 0.8, w: Math.random() * 6.28, v: 34 + Math.random() * 40 })),
  }),
});

if (typeof PP_ANIM_MINDAUER !== 'undefined') PP_ANIM_MINDAUER.wind_burst = 2200;   // ohne Eintrag nimmt der Client die Animation nach 800 ms weg
if (typeof ppFxUeberschreiben === 'function') ppFxUeberschreiben('wind_burst', ppFx134Sturm);
