// Champion, the Eye of the Storm — `eye_storm_bubble` (Zonen-Animation, Pixelart auf EINER Leinwand, Zelle = Hero-Pixel).
// Wird gesendet, wenn der Kontrolleur eines Ziels Karten zurück ins Deck mischt, um Schaden zu senken: eine Sturmwind-Blase legt sich um das Ziel
//   0–300 ms     die Blase wächst aus der Mitte (harte Schale aus Pixelringen, Dither-Füllung), Windstriche beginnen zu kreisen
//   300–950 ms   die Blase hält; Windstriche wirbeln in zwei Bahnen um das Ziel (gegenläufig), Funken blitzen an der Schale — in dieser Zeit fliegen die gewählten Karten
//                einzeln aus der Hand zurück ins Deck (Engine: `actionMulliganCards`, ein Flug je Karte im 150-ms-Takt)
//   950–1300 ms  die Blase zieht sich zusammen und dithert weg
// Alles in ganzen Rasterzellen (Zelle = Hero-Pixel), 30 Bilder/s, Farben aus der Palette, kein Weichzeichner. Namen tragen das Präfix `ppFx108`/`PP_FX108`.

const PP_FX108_SCHALE = ['#2e0a51', '#6618b4', '#7fdfff', '#e5f5fa', '#ffffff'].map(ppHex);
const PP_FX108_WIND = ['#ffffff', '#e5f5fa', '#7fdfff', '#a5b0c0'].map(ppHex);
const PP_FX108_DAUER = 1300;

/** Punkt auf der Ellipse (Mitte cx/cy, Halbachsen rx/ry) beim Winkel `w`. */
const ppFx108Punkt = (cx, cy, rx, ry, w) => [cx + Math.cos(w) * rx, cy + Math.sin(w) * ry];

const ppFx108Blase = ppR1Leinwand((g, t, sz, tl) => {
  const S = sz.S, cx = sz.cx, cy = sz.cy;
  const rx0 = Math.max(8, sz.hw * 1.45 + 4), ry0 = Math.max(10, sz.hh * 1.25 + 4);
  // Größe der Blase: wächst (0–300 ms, Ausschwung), hält, zieht sich zusammen (950–1300 ms)
  let f;
  if (t < 300) { const u = ppR1Klemme(t / 300); f = 0.25 + 0.85 * (1 - (1 - u) * (1 - u)); if (u > 0.8) f -= (u - 0.8) * 0.5; }
  else if (t < 950) f = 1 + (Math.floor(t / 66) % 2 ? 0.02 : 0);
  else f = 1 - 0.18 * ppR1Klemme((t - 950) / 350);
  const aus = ppR1Aus(t, 950, PP_FX108_DAUER);              // Deckung gegen Ende (Dither-Auflösung über die Deckung)
  const rx = rx0 * f, ry = ry0 * f;
  if (rx < 2) return;
  // 1) Dither-Füllung: lichte Pixel im Bayer-Raster, dichter zum Rand hin
  g.glow(cx, cy, rx, ry, [PP_FX108_SCHALE[2], PP_FX108_SCHALE[3]], 0.55 * aus, 0.6);
  // 2) Schale: zwei Pixelringe (innen hell, außen dunkel) — blinkt in ganzen Bildern
  g.ellRing(cx, cy, rx + 1, ry + 1, 1, PP_FX108_SCHALE[1], 0.9 * aus);
  g.ellRing(cx, cy, rx, ry, 2, PP_FX108_SCHALE[Math.floor(t / 100) % 2 ? 3 : 2], 0.95 * aus);
  if (t > 120 && t < 1100) g.ellRing(cx, cy, rx * 0.72, ry * 0.72, 1, PP_FX108_SCHALE[3], 0.35 * aus);
  // 3) Windstriche: kreisen auf zwei Bahnen gegenläufig um das Ziel; jeder Strich ist eine Kette mit Schweif
  tl.striche.forEach((s) => {
    const u = (t - s.delay) / (PP_FX108_DAUER - s.delay);
    if (u < 0 || u > 1) return;
    const w0 = s.w0 + s.richtung * (t - s.delay) * s.tempo;
    const bahn = s.bahn * (0.5 + 0.5 * ppR1Klemme((t - s.delay) / 260)) * f;
    for (let i = 0; i < s.laenge; i++) {
      const k = i / s.laenge;
      const [x, y] = ppFx108Punkt(cx, cy, rx * bahn, ry * bahn, w0 - s.richtung * k * s.spanne);
      const farbe = k < 0.25 ? PP_FX108_WIND[0] : k < 0.6 ? PP_FX108_WIND[1] : PP_FX108_WIND[2];
      g.put(Math.round(x), Math.round(y), farbe, (1 - k * 0.8) * aus);
      if (s.dick && k < 0.5) g.put(Math.round(x), Math.round(y) + 1, farbe, 0.7 * (1 - k) * aus);
    }
  });
  // 4) Funken an der Schale (Pixelkreuze, kurz)
  tl.funken.forEach((s) => {
    const u = (t - s.delay) / s.dur;
    if (u < 0 || u > 1) return;
    const puls = Math.sin(u * Math.PI);
    if (puls < 0.2) return;
    const [x, y] = ppFx108Punkt(cx, cy, rx, ry, s.w);
    const px = Math.round(x), py = Math.round(y);
    g.put(px, py, PP_FX108_WIND[0], puls);
    if (puls > 0.55) { g.put(px - 1, py, PP_FX108_WIND[1], puls * 0.8); g.put(px + 1, py, PP_FX108_WIND[1], puls * 0.8); g.put(px, py - 1, PP_FX108_WIND[1], puls * 0.8); g.put(px, py + 1, PP_FX108_WIND[1], puls * 0.8); }
  });
}, PP_FX108_DAUER,
  (p) => ({ breite: Math.max(180, (p.w || 64) * 1.9 + 44), hoehe: Math.max(200, (p.h || 90) * 1.7 + 44) }),
  {
    z: 10100,
    vorbereiten: () => ({
      striche: Array.from({ length: ppFxN(18) }, (_, i) => ({
        w0: Math.random() * Math.PI * 2, richtung: i % 2 ? 1 : -1, tempo: 0.004 + Math.random() * 0.004, bahn: i % 3 === 0 ? 0.62 : 0.92,
        laenge: 5 + Math.floor(Math.random() * 7), spanne: 0.5 + Math.random() * 0.6, delay: Math.random() * 200, dick: Math.random() < 0.4,
      })),
      funken: Array.from({ length: ppFxN(10) }, () => ({ w: Math.random() * Math.PI * 2, delay: 150 + Math.random() * 600, dur: 200 + Math.random() * 180 })),
    }),
  });
if (typeof ppFxUeberschreiben === 'function') ppFxUeberschreiben('eye_storm_bubble', ppFx108Blase);
