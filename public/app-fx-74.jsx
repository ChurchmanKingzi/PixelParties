// app-fx-74: Fans in High Positions — „Der Totgeglaubte lebt doch noch!" (Pixelart-Leinwand, übertrieben und klar lesbar)
//
// ═════════════════════════════════════════════════════════════════
//  Alles auf EINER Leinwand je Animation (`ppR1Leinwand`, app-board.jsx): Rasterzelle = Hero-Pixel des Ziels, 30 Bilder/s auf dem globalen Takt, feste Palettenfarben, Dither statt Alpha,
//  Bewegung in ganzen Rasterpixeln, kein Weichzeichner.
//
//  fans_revive  (am gefallenen Helden, Dauer 2600 ms) — erzählt in vier Takten, warum er wieder lebt:
//    0–400 ms     Der Held liegt am Boden: eine graue Nulllinie (Herzmonitor) läuft über seine Brust, ein Lichtkegel von oben fällt auf ihn, aus dem unteren Rand schieben sich
//                 zwei Reihen Fans (Silhouetten, Arme hoch, Herzschilder), die zu jubeln beginnen (Wippen in Stufen).
//    500–1100 ms  Ein riesiges Herz sinkt über den Helden und schlägt zweimal (Skalierung in ganzen Stufen, dumpfe Schläge), die Nulllinie bekommt einen ersten Ausschlag.
//    1100 ms      Der Knall: das Herz zerspringt, weißer Blitz, Strahlenkranz, drei Druckringe, 26 Herzen schießen nach außen, die Linie schlägt kräftig aus (zwei QRS-Zacken, rot).
//    1150–2100 ms Heiligenschein über dem Kopf, Glitzersterne, Herzen steigen aus den Fans auf, die Fans reißen die Arme hoch; ab ~2000 ms dithert alles weg (Ende 2600 ms).
//  RÜCKFALL (`window.__ppFxAlt`, Retro): `love_burst`. Kill-Schalter: `window.__ppFx74Aus`.
// ═════════════════════════════════════════════════════════════════
const PP_FX74_C = {
  rosa: ppHex('#fc69c6'), rosaDunkel: ppHex('#c80480'), rot: ppHex('#e92f38'), rotDunkel: ppHex('#b62600'), creme: ppHex('#fffbd2'), weiss: ppHex('#ffffff'),
  gold: ppHex('#f29a3e'), gelb: ppHex('#fad54a'), hellGold: ppHex('#f7f7ad'), dunkel: ppHex('#12101f'), lila: ppHex('#a159e9'), cyan: ppHex('#6be9fa'),
  grau: ppHex('#808898'), grauDunkel: ppHex('#3e3e51'), licht: ppHex('#f3bad3'),
};
const ppFx74U = (t, von, bis) => Math.max(0, Math.min(1, (t - von) / (bis - von)));
/** Deckung für Ausdithern: 1 bis `ab`, danach linear auf 0 bei `bis`. */
const ppFx74Aus = (t, ab, bis) => (t <= ab ? 1 : t >= bis ? 0 : 1 - (t - ab) / (bis - ab));
const ppFx74Zufall = (a, b) => a + Math.random() * (b - a);

const PP_FX74_HERZ = [
  '..XX...XX..',
  '.XXXX.XXXX.',
  'XWWXXXXXXXX',
  'XWXXXXXXXXD',
  'XXXXXXXXXXD',
  '.XXXXXXXXD.',
  '..XXXXXXD..',
  '...XXXXD...',
  '....XXD....',
  '.....D.....',
];
const PP_FX74_HERZ_KLEIN = ['.X.X.', 'XXXXX', '.XXX.', '..X..'];
const PP_FX74_HERZ_MINI = ['X.X', 'XXX', '.X.'];

/** Pixelbild mit ganzzahliger oder gebrochener Vergrößerung `k` (nächster Nachbar), Mittelpunkt (cx, cy). */
function ppFx74SprGross(g, zeilen, pal, cx, cy, k, a = 1) {
  const h = zeilen.length, w = zeilen[0].length, W = Math.round(w * k), H = Math.round(h * k);
  const x0 = Math.round(cx - W / 2), y0 = Math.round(cy - H / 2);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const c = pal[zeilen[Math.min(h - 1, Math.floor(j / k))][Math.min(w - 1, Math.floor(i / k))]];
    if (c) g.put(x0 + i, y0 + j, c, a);
  }
}

/** Ein Fan: Silhouette mit hochgereckten Armen und Herzschild; `wipp` 0/1 hebt ihn um eine Zelle, `arme` 0 = halb, 1 = ganz hoch. */
function ppFx74Fan(g, x, y, f, wipp, arme, a) {
  const C = PP_FX74_C, yy = y - wipp;
  g.block(x - 2, yy - 5, 5, 6, f.kleid, a);                       // Körper
  g.disc(x, yy - 8, 2, f.haut, a);                                // Kopf
  g.block(x - 2, yy - 10, 5, 1, C.dunkel, a);                     // Haar
  const hoch = arme ? 8 : 5;
  g.line(x - 2, yy - 4, x - 4, yy - hoch - 4, f.kleid, a, 2);     // linker Arm
  g.line(x + 2, yy - 4, x + 4, yy - hoch - 4, f.kleid, a, 2);     // rechter Arm
  if (f.schild) {
    g.block(x - 6, yy - hoch - 9, 5, 4, C.creme, a);               // Schild
    g.spr(PP_FX74_HERZ_MINI, { X: C.rot }, x - 4, yy - hoch - 7.5, a);
    g.put(x - 4, yy - hoch - 4, C.grauDunkel, a);
  } else {
    g.block(x + 3, yy - hoch - 7, 2, 4, f.leucht, a);              // Leuchtstab
    g.put(x + 3, yy - hoch - 8, C.creme, a);
  }
}

const ppFx74Zone = (sz) => ({ hw: Math.max(8, sz.hw || 11), hh: Math.max(10, sz.hh || 15) });
const ppFx74Teile = (sz) => {
  const C = PP_FX74_C, zz = ppFx74Zone(sz);
  const kleider = [C.dunkel, C.lila, C.grauDunkel, C.rosaDunkel], haut = [C.hellGold, C.gold, C.licht];
  const fans = [];
  // zwei Reihen: hinten (höher, kleiner Versatz) und vorn
  for (let reihe = 0; reihe < 2; reihe++) {
    const n = reihe === 0 ? 7 : 6;
    for (let i = 0; i < n; i++) {
      const seite = i % 2 ? 1 : -1, ab = zz.hw * (1.25 + Math.floor(i / 2) * 0.95) + (reihe ? 5 : 0);
      fans.push({
        x: seite * ab * 1.0, reihe, start: 60 + i * 28 + reihe * 70, phase: Math.floor(Math.random() * 3), schild: (i + reihe) % 2 === 0,
        kleid: kleider[(i + reihe) % kleider.length], haut: haut[(i * 2 + reihe) % haut.length], leucht: [C.rosa, C.cyan, C.gelb, C.rot][(i + reihe) % 4],
      });
    }
  }
  return {
    zz, fans,
    // Herzen, die beim Knall nach außen schießen
    knall: Array.from({ length: 26 }, (_, i) => ({ w: (i / 26) * 6.28 + Math.random() * 0.25, v: ppFx74Zufall(34, 78), gross: i % 3 === 0, c: [C.rosa, C.rot, C.creme, C.rosa][i % 4] })),
    // Herzen, die aus den Fans aufsteigen
    aufstieg: Array.from({ length: 30 }, (_, i) => ({ x: ppFx74Zufall(-zz.hw * 3.0, zz.hw * 3.0), start: 350 + Math.random() * 1500, v: ppFx74Zufall(20, 42), wiegen: ppFx74Zufall(0, 6.28), c: [C.rosa, C.rot, C.creme][i % 3], gross: i % 5 === 0 })),
    sterne: Array.from({ length: 10 }, (_, i) => ({ w: (i / 10) * 6.28 + 0.3, r: ppFx74Zufall(0.9, 1.5), start: 1200 + i * 90, phase: i % 2 })),
  };
};

const ppFx74Malen = (g, t, sz, te) => {
  const C = PP_FX74_C, cx = Math.round(sz.cx), cy = Math.round(sz.cy), zz = te.zz, aus = ppFx74Aus(t, 2000, 2600);
  const fuss = Math.round(cy + zz.hh * 0.62), brustY = Math.round(cy + zz.hh * 0.05), oben = 0;
  const knall = t >= 1100;

  // ── Lichtkegel von oben (Dither-Stufen, wächst 150–450 ms) ──
  const kegel = ppFx74U(t, 120, 450) * ppFx74Aus(t, 1400, 2000);
  if (kegel > 0) {
    for (let y = oben; y <= fuss; y++) {
      const f = (y - oben) / Math.max(1, fuss - oben), halb = Math.round(zz.hw * (0.6 + f * 1.5));
      for (let x = -halb; x <= halb; x++) {
        const rand = Math.abs(x) / Math.max(1, halb);
        g.put(cx + x, y, rand < 0.55 ? C.licht : C.rosa, kegel * (0.16 + f * 0.26) * (1 - rand * 0.55));
      }
    }
  }

  // ── Fans (Silhouetten) ──
  te.fans.forEach(f => {
    const e = ppFx74U(t - f.start, 0, 260); if (e <= 0) return;
    const hubY = Math.round((1 - e * e * (3 - 2 * e)) * (zz.hh * 1.4)), reihenY = f.reihe ? zz.hh * 0.78 : zz.hh * 0.55;
    const wipp = (Math.floor((t + f.phase * 70) / 135) % 2), arme = knall ? 1 : (Math.floor((t + f.phase * 90) / 270) % 2);
    ppFx74Fan(g, Math.round(cx + f.x), Math.round(cy + reihenY + hubY), f, wipp * (knall ? 2 : 1), arme, aus * (f.reihe ? 1 : 0.95));
  });

  // ── Herzmonitor-Linie über der Brust: erst flach (grau), dann Ausschläge ──
  const breite = Math.round(zz.hw * 2.5), x0 = cx - breite, x1 = cx + breite, laufen = ppFx74U(t, 150, 650);
  if (laufen > 0 && aus > 0) {
    const bis = Math.round(x0 + (x1 - x0) * laufen);
    const kleinSpitze = ppFx74U(t, 900, 1100), grossSpitze = ppFx74U(t, 1100, 1250);
    const spur = (x) => {
      // Ausschläge: kleiner Zacken bei 0,35 (900–1100 ms), zwei große QRS-Zacken ab 1100 ms bei 0,38 und 0,62
      const u = (x - x0) / (x1 - x0);
      let y = 0;
      const zacke = (mitte, h, br) => { const d = Math.abs(u - mitte) / br; if (d < 1) y -= h * (1 - d); };   // Dreieckszacke (nach oben; negatives h = nach unten)
      if (kleinSpitze > 0 && !knall) zacke(0.38, 4 * kleinSpitze, 0.03);
      if (knall) { zacke(0.38, zz.hh * 0.55 * grossSpitze, 0.035); zacke(0.62, zz.hh * 0.75 * grossSpitze, 0.04); zacke(0.5, -zz.hh * 0.3 * grossSpitze, 0.03); }
      return Math.round(y);
    };
    let letzteY = null;
    for (let x = x0; x <= bis; x++) {
      const y = brustY + spur(x), farbe = knall ? (Math.floor(t / 66) % 2 ? C.rot : C.creme) : C.grau;
      if (letzteY != null && Math.abs(y - letzteY) > 1) g.line(x - 1, letzteY, x, y, farbe, aus, 1);
      g.put(x, y, farbe, aus); g.put(x, y + 1, knall ? C.rotDunkel : C.grauDunkel, aus);
      letzteY = y;
    }
    g.disc(bis, brustY + spur(bis), 1, knall ? C.weiss : C.grau, aus);   // Schreibpunkt
  }

  // ── Riesiges Herz: sinkt herab, schlägt zweimal ──
  if (t >= 450 && t < 1100) {
    const e = ppFx74U(t, 450, 760), tiefe = e * e * (3 - 2 * e);
    const hy = Math.round(cy - zz.hh * 3.4 + (zz.hh * 3.4 - zz.hh * 1.55) * tiefe);
    // Schläge bei 760–860 und 930–1030 ms (Stufen 1,0 → 1,5 → 1,2 → 1,0)
    const schlag = (t >= 760 && t < 840) ? 1.5 : (t >= 840 && t < 900) ? 1.15 : (t >= 930 && t < 1010) ? 1.75 : (t >= 1010 && t < 1100) ? 1.3 : 1;
    const k = 2.4 * schlag;
    if (t > 700) g.glow(cx, hy, 10 * k, 8 * k, [C.rotDunkel, C.rot, C.rosa], 0.5 * Math.min(1, (t - 700) / 120), 1.1);
    ppFx74SprGross(g, PP_FX74_HERZ, { X: C.rosa, W: C.creme, D: C.rot }, cx, hy, k, 1);
    // Umriss (dunkel) als Rahmen um die Silhouette in zwei Zellen Abstand: Funkeln um das Herz
    if (t > 600) for (let s = 0; s < 4; s++) {
      const ang = (t / 140) + s * 1.57, r = 7 * k;
      g.put(cx + Math.cos(ang) * r, hy + Math.sin(ang) * r * 0.8, C.creme, 1);
    }
  }

  // ── Der Knall (ab 1100 ms) ──
  if (knall) {
    const u = t - 1100;
    // weißer Blitz um den Helden (Dither)
    const blitz = ppFx74U(u, 0, 60) * ppFx74Aus(u, 120, 420);
    if (blitz > 0) g.glow(cx, cy, zz.hw * 3.8, zz.hh * 2.7, [C.rosa, C.licht, C.creme, C.weiss], blitz, 0.9);
    // Strahlenkranz: 12 Strahlen, drehen in Stufen
    const strahl = ppFx74U(u, 0, 120) * ppFx74Aus(u, 380, 900);
    if (strahl > 0) {
      for (let s = 0; s < 12; s++) {
        const ang = (s / 12) * 6.28 + Math.floor(u / 120) * 0.12, lang = zz.hh * (2.0 + (s % 2) * 0.8) * (0.45 + 0.55 * ppFx74U(u, 0, 220));
        g.line(cx + Math.cos(ang) * 4, cy + Math.sin(ang) * 4 * 0.9, cx + Math.cos(ang) * lang, cy + Math.sin(ang) * lang * 0.9, s % 2 ? C.rosa : C.creme, strahl, s % 3 === 0 ? 2 : 1);
      }
    }
    // Druckringe
    for (let k = 0; k < 3; k++) {
      const p = ppFx74U(u, k * 110, 620 + k * 110); if (p <= 0 || p >= 1) continue;
      const r = 4 + zz.hw * 3.2 * Math.pow(p, 0.6);
      g.ellRing(cx, cy, r, r * 0.8, p < 0.3 ? 3 : 2, [C.creme, C.rosa, C.gold][k], (1 - Math.pow(p, 1.5)) * aus);
    }
    g.ellRing(cx, fuss, 4 + zz.hw * 2.2 * ppFx74U(u, 0, 520), (4 + zz.hw * 2.2 * ppFx74U(u, 0, 520)) * 0.3, 1, C.rosa, ppFx74Aus(u, 100, 600));
    // 26 Herzen nach außen
    te.knall.forEach(h => {
      const dt = u / 1000, r = 5 + h.v * dt * (1.15 - 0.4 * dt), d = ppFx74Aus(u, 500, 1250) * aus; if (d <= 0) return;
      const x = cx + Math.cos(h.w) * r, y = cy + Math.sin(h.w) * r * 0.85 + dt * dt * 14;
      if (h.gross) g.spr(PP_FX74_HERZ_KLEIN, { X: h.c }, x, y, d); else g.spr(PP_FX74_HERZ_MINI, { X: h.c }, x, y, d);
    });
    // Heiligenschein über dem Kopf (ab 1150 ms), schwebt in Stufen
    const hs = ppFx74U(u, 50, 300);
    if (hs > 0 && aus > 0) {
      const hyH = Math.round(cy - zz.hh * 1.2 - (Math.floor(t / 200) % 2) - (1 - hs) * 8);
      g.ellRing(cx, hyH, zz.hw * 0.7, zz.hw * 0.22, 2, C.gelb, aus * hs);
      g.ellRing(cx, hyH, zz.hw * 0.7 - 1, zz.hw * 0.22 - 0.5, 1, C.hellGold, aus * hs);
      g.put(cx - Math.round(zz.hw * 0.7), hyH, C.weiss, aus * hs);
    }
    // Glitzersterne
    te.sterne.forEach(s => {
      const dt = t - s.start; if (dt < 0 || dt > 900) return;
      if (dt > 250 && Math.floor(dt / 66) % 2 !== s.phase) return;
      const sx = Math.round(cx + Math.cos(s.w) * zz.hw * (1.1 + s.r * 0.6)), sy = Math.round(cy - zz.hh * 0.2 + Math.sin(s.w) * zz.hh * s.r * 0.8), n = (dt > 120 && dt < 560) ? 2 : 1, d = ppFx74Aus(dt, 600, 900) * aus;
      g.put(sx, sy, C.weiss, d);
      for (let q = 1; q <= n; q++) { g.put(sx + q, sy, C.gelb, d); g.put(sx - q, sy, C.gelb, d); g.put(sx, sy + q, C.gelb, d); g.put(sx, sy - q, C.gelb, d); }
    });
  }

  // ── Herzen steigen aus den Fans auf (ab ~350 ms, dichter nach dem Knall) ──
  te.aufstieg.forEach(h => {
    const dt = (t - h.start) / 1000; if (dt < 0) return;
    const y = fuss - dt * h.v, x = cx + h.x + Math.sin(dt * 5 + h.wiegen) * 2, d = ppFx74Aus(t, 1900, 2500) * ppFx74Aus(dt * 1000, 900, 1400);
    if (d <= 0) return;
    if (h.gross) g.spr(PP_FX74_HERZ_KLEIN, { X: h.c }, x, y, d); else g.spr(PP_FX74_HERZ_MINI, { X: h.c }, x, y, d);
  });
};
const PpFx74 = ppR1Leinwand(ppFx74Malen, 2700, (props) => {
  const w = props.w || 64, h = props.h || 90, breite = Math.max(520, w * 6.5), ankerY = h * 2.6 + 40;
  return { breite, hoehe: ankerY + h * 1.1, ankerY };
}, { z: 10100, vorbereiten: ppFx74Teile });

// ───────────────────────── Anmeldung ─────────────────────────
if (!window.__ppFx74Aus) {
  ANIM_REGISTRY.fans_revive = window.__ppFxAlt ? ANIM_REGISTRY.love_burst : PpFx74;
}
