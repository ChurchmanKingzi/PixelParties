// app-fx-150: Tharx, the Never-Losing General — das Kriegshorn ruft die Creatures (Pixelart-Leinwand)
//
// ═════════════════════════════════════════════════════════════════
//  war_horn  (am HELDEN, `tharx-the-never-losing-general.js`)   0–180 ms hebt er das Horn an den Mund (Elfenbein mit Goldbändern, von unten eingedithert); 180–1050 ms bläst er: das Horn bebt im Takt,
//            aus dem Trichter laufen goldene Schallbögen (alle 170 ms einer) nach oben außen, Goldstaub fliegt mit, am Fuß läuft ein Ring; ab 1050 ms dithert alles weg (Ende 1400 ms).
//            Die Engine wartet 650 ms, lässt dann jede mitgezählte Creature aufleuchten (`gold_sparkle`) und zieht danach die Karten.
//  Eine Leinwand (`ppR1Leinwand`), Rasterzelle = Hero-Pixel des Ziels, 30 Bilder/s, feste Palettenfarben, Dither statt Alpha.
//  RÜCKFALL (`window.__ppFxAlt`, Retro): `gold_sparkle`. Kill-Schalter: `window.__ppFx150Aus`.
// ═════════════════════════════════════════════════════════════════
const PP_FX150_C = {
  rand: ppHex('#12101f'), tief: ppHex('#886c44'), bein: ppHex('#e0c085'), hell: ppHex('#f9ecb3'), glanz: ppHex('#fffbd2'),
  goldTief: ppHex('#c68206'), gold: ppHex('#fad54a'), goldHell: ppHex('#f7f7ad'), innen: ppHex('#5a3c14'),
};
const ppFx150U = (t, von, bis) => Math.max(0, Math.min(1, (t - von) / (bis - von)));
/** Das Horn als Zellenliste [x, y, Farbe], Mundstück bei (0, 0), Trichter oben rechts: ein Bogen, der von 1 auf 5 Zellen Halbmesser wächst. */
const PP_FX150_HORN = (() => {
  const C = PP_FX150_C, P = [[0, 0], [15, 9], [22, -11]], bild = new Map(), N = 60;
  const ort = (u) => [0, 1].map((k) => (1 - u) * (1 - u) * P[0][k] + 2 * u * (1 - u) * P[1][k] + u * u * P[2][k]);
  const scheibe = (x, y, r, farbe) => {
    const R = Math.ceil(r);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= r * r + r * 0.5) {
      const X = Math.round(x + i), Y = Math.round(y + j), c = typeof farbe === 'function' ? farbe(i / Math.max(1, r), j / Math.max(1, r)) : farbe;
      if (c) bild.set(X + ',' + Y, [X, Y, c]);
    }
  };
  const dicke = (u) => 0.8 + 4.2 * Math.pow(u, 1.25);
  for (let n = 0; n <= N; n++) { const u = n / N, [x, y] = ort(u); scheibe(x, y, dicke(u) + 1, C.rand); }
  for (let n = 0; n <= N; n++) {
    const u = n / N, [x, y] = ort(u), band = u < 0.1 || (u > 0.42 && u < 0.5) || (u > 0.68 && u < 0.74) || u > 0.92;
    // Licht von oben links: helle Kante innen am Bogen, Schatten außen
    scheibe(x, y, dicke(u), (i, j) => { const l = -i * 0.75 - j * 0.65; return band ? (l > 0.45 ? C.goldHell : l < -0.45 ? C.goldTief : C.gold) : (l > 0.6 ? C.glanz : l > 0.1 ? C.hell : l < -0.5 ? C.tief : C.bein); });
  }
  // Trichteröffnung, schräg von vorn
  const [tx, ty] = ort(1);
  for (let j = -2; j <= 2; j++) for (let i = -5; i <= 5; i++) { const d = (i * i) / 25 + (j * j) / 4; if (d <= 1.05) { const X = Math.round(tx + i), Y = Math.round(ty - 2 + j); bild.set(X + ',' + Y, [X, Y, d > 0.62 ? C.goldHell : C.innen]); } }
  return { zellen: [...bild.values()], trichter: [Math.round(tx), Math.round(ty) - 3] };
})();

const ppFx150Teile = () => ({
  staub: Array.from({ length: 22 }, (_, i) => ({ start: 200 + Math.random() * 760, w: -1.15 + (Math.random() - 0.5) * 1.3, v: 26 + Math.random() * 34, dur: 340 + Math.random() * 260, gross: i % 5 === 0, c: [PP_FX150_C.gold, PP_FX150_C.goldHell, PP_FX150_C.glanz][i % 3] })),
});
const ppFx150Malen = (g, t, sz, te) => {
  const C = PP_FX150_C, hh = Math.max(10, sz.hh || 15), hw = Math.max(8, sz.hw || 11), aus = 1 - ppFx150U(t, 1050, 1400), blaest = t >= 180 && t < 1050;
  const heben = ppFx150U(t, 0, 180), beben = blaest && Math.floor(t / 66) % 2 ? 1 : 0;
  const mx = Math.round(sz.cx + 3), my = Math.round(sz.cy - hh * 0.42 - 14 + (1 - heben) * 9) - beben   /* Mundhöhe der Figur, die auf der Karte steht */, [ox, oy] = PP_FX150_HORN.trichter;
  // Ring am Fuß: der Ruf beginnt
  for (let k = 0; k < 2; k++) { const u = ppFx150U(t, 180 + k * 260, 700 + k * 260); if (u > 0 && u < 1) { const r = 4 + hw * 2.1 * Math.pow(u, 0.6); g.ellRing(sz.cx, sz.cy + hh * 0.62, r, r * 0.32, u < 0.35 ? 2 : 1, k ? C.goldHell : C.gold, 1 - u); } }
  // Schallbögen aus dem Trichter (Öffnung nach oben rechts)
  for (let k = 0; k < 6; k++) {
    const u = ppFx150U(t, 190 + k * 170, 720 + k * 170); if (u <= 0 || u >= 1) continue;
    const r = 6 + 34 * u, a = (u < 0.45 ? 1 : 1 - (u - 0.45) / 0.55) * aus, breit = 0.8, n = Math.ceil(r * breit * 2.4), farbe = u < 0.3 ? C.glanz : u < 0.65 ? C.goldHell : C.gold;
    for (let i = 0; i <= n; i++) { const w = -1.12 - breit + (2 * breit * i) / n, x = mx + ox + Math.cos(w) * r, y = my + oy + Math.sin(w) * r; g.put(x, y, farbe, a); g.put(x + Math.cos(w), y + Math.sin(w), C.gold, a); g.put(x + 2 * Math.cos(w), y + 2 * Math.sin(w), C.goldTief, a * 0.7); }
  }
  te.staub.forEach((f) => { const u = (t - f.start) / f.dur; if (u < 0 || u > 1) return; const r = 4 + f.v * u, x = mx + ox + Math.cos(f.w) * r, y = my + oy + Math.sin(f.w) * r; g.put(x, y, f.c, 1 - u * 0.8); if (f.gross) { g.put(x + 1, y, f.c, 1 - u); g.put(x, y - 1, f.c, 1 - u); } });
  const a = Math.min(heben * 1.4, aus);
  if (a > 0) for (const [x, y, c] of PP_FX150_HORN.zellen) g.put(mx + x, my + y, c, a);
};
const PpFx150Horn = ppR1Leinwand(ppFx150Malen, 1420, (p) => { const w = p.w || 64, h = p.h || 90, b = Math.max(300, w * 4.4), oben = Math.max(270, h * 2.6); return { breite: b, hoehe: oben + h, ankerY: oben }; }, { z: 10110, vorbereiten: ppFx150Teile });

if (!window.__ppFx150Aus) ANIM_REGISTRY.war_horn = window.__ppFxAlt ? ANIM_REGISTRY.gold_sparkle : PpFx150Horn;
