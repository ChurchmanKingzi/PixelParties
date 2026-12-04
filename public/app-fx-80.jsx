// app-fx-80: Unwarranted Burst of Courage — „Mutausbruch" (Pixelart-Leinwand, Rasterzelle = Hero-Pixel, 30 Bilder/s, feste Palette, Dither statt Alpha, kein Weichzeichner)
//
// ═════════════════════════════════════════════════════════════════
//  courage_burst  (auf der Support Zone der Kreatur; `stufen` = Erhöhung 1–3; Dauer 900 ms)
//    0–260 ms    Mut-Schein (Dither in Rot/Orange/Gold) hinter der Kreatur, Stoßring (Ellipse) weitet sich am Fuß.
//    60–600 ms   je Stufe ein goldener Doppelpfeil (Chevron) steigt vom Fuß auf, gestaffelt (120 ms); rote Begleitpfeile in den Seiten; die Pfeile verlöschen oben in Dither-Stufen.
//    300–800 ms  Funken (kleine Kreuze) steigen auf und verlöschen; um 480 ms (Moment der Erhöhung) blitzt ein weißer Ring auf.
//  RÜCKFALL (`window.__ppFxAlt`, Retro): `golden_wings`. Kill-Schalter: `window.__ppFx80Aus`.
// ═════════════════════════════════════════════════════════════════
const PP_FX80_C = {
  weiss: ppHex('#ffffff'), creme: ppHex('#fffbd2'), gelb: ppHex('#fad54a'), orange: ppHex('#f29a3e'), orangeDunkel: ppHex('#c68206'),
  rot1: ppHex('#b5171c'), rot2: ppHex('#e92f38'), rot3: ppHex('#ff6666'),
};
const ppFx80U = (t, von, bis) => Math.max(0, Math.min(1, (t - von) / (bis - von)));
const ppFx80Aus = (t, ab, bis) => (t <= ab ? 1 : t >= bis ? 0 : 1 - (t - ab) / (bis - ab));
const ppFx80Zufall = (a, b) => a + Math.random() * (b - a);

const ppFx80Teile = (sz) => {
  const C = PP_FX80_C, stufen = Math.max(1, Math.min(3, Math.round((sz.props && sz.props.stufen) || 1)));
  const breit = Math.max(6, sz.hw * 0.55);
  // Goldene Hauptpfeile (je Stufe einer), rote Begleitpfeile (je zwei pro Stufe) in den Seiten
  const haupt = Array.from({ length: stufen }, (_, i) => ({ x: stufen === 1 ? 0 : (i - (stufen - 1) / 2) * breit * 0.8, start: 60 + i * 120, dauer: 430, r: 5 + (i % 2) }));
  const seiten = Array.from({ length: stufen * 2 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * ppFx80Zufall(breit * 1.2, sz.hw * 0.9), start: 120 + i * 70, dauer: 380, r: 3 }));
  const funken = Array.from({ length: 12 }, (_, i) => ({ x: ppFx80Zufall(-sz.hw * 0.8, sz.hw * 0.8), start: ppFx80Zufall(300, 560), dauer: ppFx80Zufall(240, 320), hoch: ppFx80Zufall(sz.hh * 0.5, sz.hh * 1.3), c: [C.gelb, C.creme, C.orange, C.rot3][i % 4] }));
  return { haupt, seiten, funken, stufen };
};

/** Doppelpfeil (zwei Chevrons übereinander) mit der Spitze bei (x, y): Pixelketten, harte Kanten. */
const ppFx80Pfeil = (g, x, y, r, c1, c2, a) => {
  for (let k = 0; k < 2; k++) {
    const yy = y + k * Math.max(2, r * 0.6), c = k === 0 ? c1 : c2;
    g.line(x, yy, x - r, yy + r * 0.9, c, a, 1);
    g.line(x, yy, x + r, yy + r * 0.9, c, a, 1);
    g.line(x, yy + 1, x - r + 1, yy + r * 0.9 + 1, c, a, 1);
    g.line(x, yy + 1, x + r - 1, yy + r * 0.9 + 1, c, a, 1);
  }
};

const ppFx80Malen = (g, t, sz, te) => {
  const C = PP_FX80_C, cx = Math.round(sz.cx), cy = Math.round(sz.cy), fuss = cy + Math.round(sz.hh * 0.6);
  const aus = ppFx80Aus(t, 640, 900);

  // ── Mut-Schein + Stoßring ──
  const sch = ppFx80Aus(t, 120, 380);
  if (sch > 0) g.glow(cx, cy, sz.hw * 0.95, sz.hh * 0.9, [C.rot1, C.rot2, C.orange, C.gelb], sch * 0.85, 1.15);
  if (t < 320) {
    const k = ppFx80U(t, 0, 260), e = 1 - (1 - k) * (1 - k), rx = 3 + sz.hw * 0.95 * e;
    g.ellRing(cx, fuss, rx, rx * 0.38, t < 90 ? 2 : 1, t < 90 ? C.creme : C.gelb, ppFx80Aus(t, 140, 320));
  }
  // Blitzring im Moment der Erhöhung
  if (t >= 470 && t < 620) {
    const k = ppFx80U(t, 470, 620);
    g.ellRing(cx, cy, 4 + sz.hw * 0.7 * k, 4 + sz.hh * 0.6 * k, 1, C.weiss, 1 - k);
  }

  // ── Pfeile ──
  te.seiten.forEach((p) => {
    const dt = t - p.start; if (dt < 0 || dt > p.dauer) return;
    const k = dt / p.dauer, e = 1 - (1 - k) * (1 - k);
    ppFx80Pfeil(g, cx + p.x, fuss - e * sz.hh * 1.5, p.r, C.rot2, C.rot3, aus * (k > 0.75 ? (Math.floor(dt / 33) % 2 ? 1 : 0) : 1));
  });
  te.haupt.forEach((p) => {
    const dt = t - p.start; if (dt < 0 || dt > p.dauer) return;
    const k = dt / p.dauer, e = 1 - (1 - k) * (1 - k);
    ppFx80Pfeil(g, cx + p.x, fuss - e * sz.hh * 1.7, p.r, C.gelb, C.creme, aus * (k > 0.8 ? (Math.floor(dt / 33) % 2 ? 1 : 0) : 1));
  });

  // ── Funken ──
  te.funken.forEach((d) => {
    const dt = t - d.start; if (dt < 0 || dt > d.dauer) return;
    const k = dt / d.dauer, x = cx + d.x, y = fuss - k * d.hoch, r = k < 0.5 ? 1 : 0;
    g.put(x, y, d.c, aus); g.put(x - r, y, d.c, aus); g.put(x + r, y, d.c, aus); g.put(x, y - r, d.c, aus); g.put(x, y + r, d.c, aus);
  });
};

const PpFx80 = ppR1Leinwand(ppFx80Malen, 900, (p) => {
  const w = p.w || 64, h = p.h || 90;
  return { breite: w * 1.6, hoehe: h * 2.3, ankerX: w * 0.8, ankerY: h * 1.7 };
}, { z: 10150, vorbereiten: ppFx80Teile });

// ───────────────────────── Anmeldung ─────────────────────────
if (!window.__ppFx80Aus) ANIM_REGISTRY.courage_burst = window.__ppFxAlt ? ANIM_REGISTRY.golden_wings : PpFx80;
