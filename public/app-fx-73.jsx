// app-fx-73: Declare the Winner — Zielflagge für die Geopferten, Siegerehrung für den Nutzer (Pixelart-Leinwand, Trailer-Look)
//
// ═════════════════════════════════════════════════════════════════
//  Alles auf EINER Leinwand je Animation (`ppR1Leinwand`, app-board.jsx): Rasterzelle = Hero-Pixel des Ziels, 30 Bilder/s auf dem globalen Takt, feste Palettenfarben, Dither statt Alpha,
//  Bewegung in ganzen Rasterpixeln, kein Weichzeichner.
//
//  declare_winner_loss  (je GEOPFERTEM Helden, vor dem Opfer)   0–330 ms eine Schachbrett-Zielflagge stürzt von oben neben den Helden und bohrt sich in den Boden; 330 ms Aufprall (Ring, Staub,
//                       Funken), die Flagge weht; ab 300 ms hüllt ein goldener Schein (Dither-Stufen) den Helden ein, goldene Funken steigen als Opfergabe auf; ab 820 ms dithert alles weg
//                       (Ende 1250 ms). Die Engine wartet ~800 ms, dann beginnt das Opfer (declare-the-winner.js).
//  declare_winner_win   (am NUTZER, nach dem Löschen)           0–600 ms goldene Ringe am Fuß und eine Lichtsäule, 300–800 ms sinkt eine Krone auf den Helden, die Zielflagge wird daneben
//                       aufgepflanzt und weht, ab 150 ms Konfetti in Palettenfarben, Glitzersterne um die Krone (blinken per Stufe); ab ~1900 ms dithert alles weg (Ende 2500 ms).
//  RÜCKFALL (`window.__ppFxAlt`, Retro): `gold_sparkle`. Kill-Schalter: `window.__ppFx73Aus`.
// ═════════════════════════════════════════════════════════════════
const PP_FX73_C = {
  gold: ppHex('#f29a3e'), hellGold: ppHex('#f7f7ad'), gelb: ppHex('#fad54a'), creme: ppHex('#fffbd2'), weiss: ppHex('#ffffff'), orange: ppHex('#ee6428'), tinte: ppHex('#b62600'),
  dunkel: ppHex('#12101f'), mast: ppHex('#886c44'), mastDunkel: ppHex('#5a3c14'), staub: ppHex('#e0c085'),
  rot: ppHex('#e92f38'), blau: ppHex('#4580f6'), gruen: ppHex('#3ddc57'), rosa: ppHex('#fc69c6'), cyan: ppHex('#6be9fa'), lila: ppHex('#a159e9'),
};
const ppFx73U = (t, von, bis) => Math.max(0, Math.min(1, (t - von) / (bis - von)));
/** Deckung für Ausdithern: 1 bis `ab`, danach linear auf 0 bei `bis`. */
const ppFx73Aus = (t, ab, bis) => (t <= ab ? 1 : t >= bis ? 0 : 1 - (t - ab) / (bis - ab));
const ppFx73Zufall = (a, b) => a + Math.random() * (b - a);
const ppFx73Zone = (sz) => ({ hw: Math.max(8, sz.hw || 11), hh: Math.max(10, sz.hh || 15) });

/** Heldengröße der Zone in Pixeln (für das Leinwandmaß); Rückfall 64 × 90. */
const ppFx73Mass = (faktorB, oben, unten) => (props) => {
  const w = props.w || 64, h = props.h || 90;
  const breite = Math.max(faktorB.min, w * faktorB.f), ankerY = h * oben + 40;
  return { breite, hoehe: ankerY + h * unten, ankerY };
};

/** Zielflagge: Mast (Fuß bei (fx, fy), `laenge` Zellen hoch) und Schachbrett-Wimpel (2 × 2-Felder), weht mit `amp`. */
function ppFx73Flagge(g, fx, fy, laenge, t, amp, a = 1, breite = 16, hoehe = 10) {
  const C = PP_FX73_C, top = fy - laenge;
  g.line(fx, fy, fx, top, C.mast, a, 1);
  g.put(fx, top - 1, C.gelb, a); g.put(fx - 1, top - 1, C.gold, a); g.put(fx + 1, top - 1, C.gold, a);
  for (let c = 0; c < breite; c++) {
    const welle = Math.round(Math.sin(t / 85 + c * 0.5) * amp * (c / breite));
    for (let r = 0; r < hoehe; r++) {
      const feld = (Math.floor(c / 2) + Math.floor(r / 2)) % 2;
      g.put(fx + 1 + c, top + 1 + r + welle, feld ? C.weiss : C.dunkel, a);
    }
  }
}
/** Glitzerstern (plus), `gross` = 2 Zellen Arm statt 1. */
function ppFx73Stern(g, x, y, gross, c, a = 1) {
  g.put(x, y, PP_FX73_C.creme, a);
  const n = gross ? 2 : 1;
  for (let k = 1; k <= n; k++) { g.put(x + k, y, c, a); g.put(x - k, y, c, a); g.put(x, y + k, c, a); g.put(x, y - k, c, a); }
}

// ───────────────────────── Zielflagge für die Geopferten ─────────────────────────
const ppFx73LossTeile = (sz) => {
  const zz = ppFx73Zone(sz);
  return {
    zz,
    funken: Array.from({ length: 26 }, (_, i) => ({
      x: ppFx73Zufall(-zz.hw * 0.9, zz.hw * 0.9), start: 300 + Math.random() * 380, v: ppFx73Zufall(22, 46), wiegen: ppFx73Zufall(0, 6.28), gross: i % 4 === 0,
      c: [PP_FX73_C.gelb, PP_FX73_C.hellGold, PP_FX73_C.creme, PP_FX73_C.gold][i % 4],
    })),
    staub: Array.from({ length: 9 }, (_, i) => ({ w: (i / 9) * 6.28 + Math.random() * 0.5, v: ppFx73Zufall(14, 30) })),
  };
};
const ppFx73LossMalen = (g, t, sz, te) => {
  const C = PP_FX73_C, cx = sz.cx, cy = sz.cy, zz = te.zz, a = ppFx73Aus(t, 820, 1250);
  const fuss = Math.round(cy + zz.hh * 0.55), fx = Math.round(cx + zz.hw * 0.55);
  // goldener Schein (Opfergabe) um den Helden
  const s = ppFx73U(t, 300, 560) * ppFx73Aus(t, 700, 1100);
  if (s > 0) g.glow(cx, cy, zz.hw * 1.5, zz.hh * 1.3, [C.tinte, C.orange, C.gold, C.hellGold], s * 0.9, 1.1);
  // Flagge: stürzt von oben (beschleunigt), bohrt sich ein
  const u = ppFx73U(t, 0, 330), fall = u * u, laenge = 30;
  const boden = Math.round(fuss - (1 - fall) * (zz.hh * 1.8 + 40));
  const tief = t >= 330 ? Math.round(2 * Math.max(0, 1 - ppFx73U(t, 330, 430))) : 0;
  if (a > 0) ppFx73Flagge(g, fx, boden + tief, laenge, t, t < 330 ? 1 : 3 * Math.max(0.3, 1 - ppFx73U(t, 330, 900)), a);
  // Aufprall: Ring, Staub, Funken
  const p = ppFx73U(t, 330, 760);
  if (p > 0 && p < 1) {
    g.ellRing(fx, fuss + 1, 2 + 14 * Math.pow(p, 0.55), (2 + 14 * Math.pow(p, 0.55)) * 0.3, p < 0.3 ? 2 : 1, C.staub, 1 - p);
    te.staub.forEach((d, i) => { const r = 3 + d.v * p; g.put(fx + Math.cos(d.w) * r, fuss + 1 + Math.sin(d.w) * r * 0.35 - p * 4, i % 2 ? C.staub : C.creme, 1 - p); });
  }
  // aufsteigende Funken
  te.funken.forEach(f => {
    const dt = (t - f.start) / 1000; if (dt < 0) return;
    const y = cy + zz.hh * 0.6 - dt * f.v, x = cx + f.x + Math.sin(dt * 6 + f.wiegen) * 2.5, d = ppFx73Aus(t, f.start + 450, f.start + 800);
    if (d <= 0) return;
    g.put(x, y, f.c, d); if (f.gross) { g.put(x + 1, y, f.c, d); g.put(x, y - 1, f.c, d); }
  });
};
const PpFx73Loss = ppR1Leinwand(ppFx73LossMalen, 1300, ppFx73Mass({ min: 200, f: 3 }, 1.6, 1.0), { z: 10100, vorbereiten: ppFx73LossTeile });

// ───────────────────────── Siegerehrung für den Nutzer ─────────────────────────
const PP_FX73_KRONE = [
  'W....W....W',
  'WX..WXW..XW',
  'XXXXXXXXXXX',
  'XXRXXBXXRXX',
  'DDDDDDDDDDD',
];
const ppFx73WinTeile = (sz) => {
  const C = PP_FX73_C, zz = ppFx73Zone(sz), farben = [C.rot, C.blau, C.gruen, C.gelb, C.rosa, C.cyan, C.lila];
  return {
    zz,
    konfetti: Array.from({ length: 52 }, (_, i) => ({
      x: ppFx73Zufall(-zz.hw * 2.4, zz.hw * 2.4), start: 150 + Math.random() * 1250, v: ppFx73Zufall(26, 52), wiegen: ppFx73Zufall(0, 6.28), freq: ppFx73Zufall(3, 7), c: farben[i % farben.length],
    })),
    sterne: Array.from({ length: 7 }, (_, i) => ({ w: (i / 7) * 6.28 + 0.4, r: ppFx73Zufall(8, 15), start: 520 + i * 130, phase: i * 2 })),
  };
};
const ppFx73WinMalen = (g, t, sz, te) => {
  const C = PP_FX73_C, cx = sz.cx, cy = sz.cy, zz = te.zz, a = ppFx73Aus(t, 1900, 2500);
  // Lichtsäule + Aura
  const l = ppFx73U(t, 0, 260) * ppFx73Aus(t, 700, 1500);
  if (l > 0) g.glow(cx, cy - zz.hh * 0.7, zz.hw * 1.0, zz.hh * 2.6, [C.tinte, C.orange, C.gold, C.hellGold, C.creme], l * 0.75, 1.3);
  const aura = ppFx73U(t, 100, 400) * ppFx73Aus(t, 1100, 1900);
  if (aura > 0) g.glow(cx, cy, zz.hw * 1.45, zz.hh * 1.3, [C.orange, C.gold, C.hellGold], aura * 0.6, 1.1);
  // Ringe am Fuß
  for (let k = 0; k < 3; k++) {
    const u = ppFx73U(t, k * 130, 520 + k * 130); if (u <= 0 || u >= 1) continue;
    const r = 3 + zz.hw * 1.9 * Math.pow(u, 0.6);
    g.ellRing(cx, cy + zz.hh * 0.62, r, r * 0.3, u < 0.3 ? 2 : 1, k === 1 ? C.hellGold : C.gold, 1 - Math.pow(u, 1.6));
  }
  // Flagge: wird aufgepflanzt (Mast wächst), weht
  const fx = Math.round(cx + zz.hw + 7), fuss = Math.round(cy + zz.hh * 0.6), wuchs = ppFx73U(t, 250, 600);
  if (wuchs > 0 && a > 0) ppFx73Flagge(g, fx, fuss, Math.round(8 + 26 * wuchs), t, 3.2 * wuchs, a, 16, 10);
  // Krone sinkt auf den Helden
  const k0 = ppFx73U(t, 300, 800), ky = Math.round(cy - zz.hh - 4 - (1 - k0 * k0 * (3 - 2 * k0)) * 32 + (t > 800 ? (Math.floor(t / 330) % 2) : 0));
  if (k0 > 0 && a > 0) g.spr(PP_FX73_KRONE, { W: C.hellGold, X: C.gold, R: C.rot, B: C.blau, D: C.tinte }, cx, ky, a);
  // Glitzersterne um die Krone (blinken per Stufe)
  te.sterne.forEach(s => {
    const dt = t - s.start; if (dt < 0 || dt > 1300) return;
    if (Math.floor(dt / 66) % 2 !== s.phase % 2 && dt > 300) return;
    ppFx73Stern(g, cx + Math.cos(s.w) * (zz.hw * 0.9 + s.r * 0.4), ky + 2 + Math.sin(s.w) * (s.r * 0.7), dt > 160 && dt < 700, C.gelb, ppFx73Aus(dt, 900, 1300));
  });
  // Konfetti
  te.konfetti.forEach(f => {
    const dt = (t - f.start) / 1000; if (dt < 0) return;
    const y = cy - zz.hh * 3.1 + dt * f.v, x = cx + f.x + Math.sin(dt * f.freq + f.wiegen) * 3;
    if (y > cy + zz.hh * 1.25) return;
    const d = ppFx73Aus(t, 1900, 2500); if (d <= 0) return;
    const flip = Math.floor(t / 100 + f.wiegen) % 2;
    g.put(x, y, f.c, d); g.put(flip ? x + 1 : x, flip ? y : y + 1, f.c, d);
  });
};
const PpFx73Win = ppR1Leinwand(ppFx73WinMalen, 2600, ppFx73Mass({ min: 420, f: 5 }, 2.0, 1.1), { z: 10100, vorbereiten: ppFx73WinTeile });

// ───────────────────────── Anmeldung ─────────────────────────
if (!window.__ppFx73Aus) {
  ANIM_REGISTRY.declare_winner_loss = window.__ppFxAlt ? ANIM_REGISTRY.gold_sparkle : PpFx73Loss;
  ANIM_REGISTRY.declare_winner_win = window.__ppFxAlt ? ANIM_REGISTRY.gold_sparkle : PpFx73Win;
}
