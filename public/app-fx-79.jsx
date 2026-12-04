// app-fx-79: Sparrow, the Bumbling Buffoon — „Trank als Ability-Kopie" (Pixelart-Leinwand, Rasterzelle = Hero-Pixel, 30 Bilder/s, feste Palette, Dither statt Alpha, kein Weichzeichner)
//
// ═════════════════════════════════════════════════════════════════
//  sparrow_blasen  (auf der Ability-Zone, auf die der Trank gelegt wird; Dauer 700 ms)
//    0–140 ms    der Trank platscht in die Zone: Flüssigkeitsring (Ellipse) weitet sich, ein Dither-Schein in den Trankfarben, Tropfen spritzen hoch.
//    60–600 ms   bunte Seifenblasen (Ring + Glanzpunkt, Rosa/Türkis/Grün/Violett) steigen schwankend auf (Schwanken in ganzen Pixeln) und platzen oben in vier Funken.
//    480–700 ms  Sternchen („tollpatschiges" Konfetti) funkeln und verlöschen.
//  RÜCKFALL (`window.__ppFxAlt`, Retro): `biomancy_bloom`. Kill-Schalter: `window.__ppFx79Aus`.
// ═════════════════════════════════════════════════════════════════
const PP_FX79_C = {
  weiss: ppHex('#ffffff'), creme: ppHex('#fffbd2'),
  rosa1: ppHex('#f174ab'), rosa2: ppHex('#f8b4c8'),
  tuerkis1: ppHex('#3adfcb'), tuerkis2: ppHex('#91e6e6'),
  gruen1: ppHex('#5b9438'), gruen2: ppHex('#cbff66'),
  violett1: ppHex('#7e41ba'), violett2: ppHex('#d6b3f9'),
  gelb: ppHex('#fad54a'),
};
const ppFx79U = (t, von, bis) => Math.max(0, Math.min(1, (t - von) / (bis - von)));
const ppFx79Aus = (t, ab, bis) => (t <= ab ? 1 : t >= bis ? 0 : 1 - (t - ab) / (bis - ab));
const ppFx79Zufall = (a, b) => a + Math.random() * (b - a);

const ppFx79Teile = (sz) => {
  const C = PP_FX79_C, farben = [[C.rosa1, C.rosa2], [C.tuerkis1, C.tuerkis2], [C.gruen1, C.gruen2], [C.violett1, C.violett2]];
  const breit = Math.max(8, sz.hw * 0.8);
  const blasen = Array.from({ length: 16 }, (_, i) => ({
    x: ppFx79Zufall(-breit, breit), start: 40 + (i * 34) % 480 + ppFx79Zufall(0, 30), dauer: ppFx79Zufall(340, 520),
    hoch: ppFx79Zufall(sz.hh * 1.0, sz.hh * 1.9), r: [1.5, 2, 2.5, 3][i % 4], f: farben[i % 4], ph: ppFx79Zufall(0, 6.28), schwank: ppFx79Zufall(1.5, 4),
  }));
  const tropfen = Array.from({ length: 10 }, (_, i) => ({ w: ppFx79Zufall(-Math.PI * 0.9, -Math.PI * 0.1), v: ppFx79Zufall(12, 26), c: farben[i % 4][1] }));
  const sterne = Array.from({ length: 7 }, (_, i) => ({ x: ppFx79Zufall(-breit, breit), y: ppFx79Zufall(-sz.hh * 1.4, sz.hh * 0.2), ab: ppFx79Zufall(470, 560), r: ppFx79Zufall(1.5, 3), c: [C.gelb, C.creme, C.rosa2, C.tuerkis2][i % 4] }));
  return { blasen, tropfen, sterne, farben };
};

const ppFx79Malen = (g, t, sz, te) => {
  const C = PP_FX79_C, cx = Math.round(sz.cx), cy = Math.round(sz.cy);
  const aus = ppFx79Aus(t, 560, 700);

  // ── Platsch: Ring + Schein + Tropfen ──
  if (t < 260) {
    const k = ppFx79U(t, 0, 140), e = 1 - (1 - k) * (1 - k), rx = 3 + sz.hw * 0.9 * e;
    const a = ppFx79Aus(t, 90, 260);
    if (a > 0) {
      g.ellRing(cx, cy + 2, rx, rx * 0.4, t < 80 ? 2 : 1, t < 80 ? C.gruen2 : C.tuerkis2, a);
      g.glow(cx, cy, sz.hw * 0.9, sz.hh * 0.6, [C.violett1, C.rosa1, C.rosa2], a * 0.8, 1.2);
    }
    te.tropfen.forEach((d) => {
      const dt = t / 1000; if (dt > 0.26) return;
      const x = cx + Math.cos(d.w) * d.v * dt * 2.2, y = cy + Math.sin(d.w) * d.v * dt * 2.2 + dt * dt * 160;
      g.put(x, y, d.c, ppFx79Aus(t, 140, 260));
    });
  }

  // ── Blasen: steigen schwankend auf, platzen oben ──
  te.blasen.forEach((b) => {
    const dt = t - b.start; if (dt < 0 || dt > b.dauer + 90) return;
    const k = Math.min(1, dt / b.dauer), e = 1 - (1 - k) * (1 - k);
    const x = cx + b.x + Math.round(Math.sin(b.ph + k * 7) * b.schwank), y = cy - e * b.hoch;
    if (dt <= b.dauer) {
      g.ellRing(x, y, b.r, b.r, 1, b.f[0], aus);
      g.put(x - b.r * 0.45, y - b.r * 0.45, b.f[1], aus);            // Glanzpunkt
      if (b.r >= 2.5) g.put(x + b.r * 0.4, y + b.r * 0.5, b.f[1], aus * (k > 0.5 ? 1 : 0));
    } else {                                                          // Platzen: vier Funken in harten Pixeln
      const p = (dt - b.dauer) / 90, d = b.r + 1 + p * 3;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => g.put(x + sx * d, y + sy * d, b.f[1], aus * (1 - p)));
    }
  });

  // ── Sternchen ──
  te.sterne.forEach((d) => {
    const dt = t - d.ab; if (dt < 0 || dt > 200) return;
    const k = dt / 200, r = d.r * (k < 0.5 ? k * 2 : (1 - k) * 2) + 0.6, x = cx + d.x, y = cy + d.y;
    g.line(x - r, y, x + r, y, d.c, aus, 1); g.line(x, y - r, x, y + r, d.c, aus, 1); g.put(x, y, C.weiss, aus);
  });
};

const PpFx79 = ppR1Leinwand(ppFx79Malen, 700, (p) => {
  const w = p.w || 64, h = p.h || 90;
  return { breite: w * 1.6, hoehe: h * 2.3, ankerX: w * 0.8, ankerY: h * 1.7 };
}, { z: 10150, vorbereiten: ppFx79Teile });

// ───────────────────────── Anmeldung ─────────────────────────
if (!window.__ppFx79Aus) ANIM_REGISTRY.sparrow_blasen = window.__ppFxAlt ? ANIM_REGISTRY.biomancy_bloom : PpFx79;
