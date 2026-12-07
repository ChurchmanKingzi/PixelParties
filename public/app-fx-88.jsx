// app-fx-88: You! Help! — KRAFT-ÜBERTRAG (`help_link`; Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Server (cards/effects/you-help.js) schickt `play_zone_animation { type: 'help_link', owner, heroIdx, zoneSlot: -1, duration: 1300, von: { owner, heroIdx } }`:
//  Ziel = der Nutzer (Hero, dessen nächste Attack stärker wird), Quelle `von` = der gewählte Helfer. Der Client löst `von` zu `vonDx`/`vonDy` auf (app-board.jsx `vonAufloesen`).
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel (`ppR1Leinwand` → `ppFxZelleGedeckelt`). Kein Alpha (Deckung nur als Bayer-Dither), keine Drehung, keine Verläufe.
//  0–300 ms: beim Helfer sammelt sich Kraft (Dither-Glut, Funken ziehen hinein). 250–850 ms: sechs Kraftkugeln fliegen versetzt im Bogen zum Nutzer (Pixelschweif).
//  850 ms: Einschlag — Gold-Blitz, vier Pfeile (▲ aus Pixeln) steigen am Nutzer auf, Funken. Danach löst sich alles im Dither auf.
//  Klang: `ZONE_ANIM_SFX.help_link` (app-shared.jsx).
// ═════════════════════════════════════════════════════════════════
const PP_FX88_C = { rot: ppHex('#b5171c'), orange: ppHex('#ff8b1a'), gold: ppHex('#fad54a'), hell: ppHex('#fff196'), weiss: ppHex('#ffffff') };
const PP_FX88_DAUER = 1300, PP_FX88_START = 250, PP_FX88_FLUG = 600, PP_FX88_EINSCHLAG = 850, PP_FX88_KUGELN = 6;
const ppFx88K = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ppFx88Hash = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822507); n = Math.imul(n ^ (n >>> 13), 3266489909); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };

const ppFx88Uebertrag = ppR1Leinwand((g, t, sz, teile) => {
  if (t > PP_FX88_DAUER) return;
  const C = PP_FX88_C, S = sz.S, cx = sz.cx, cy = sz.cy, vx = teile.vonDx / S, vy = teile.vonDy / S;   // Quelle relativ zum Nutzer (Rasterzellen)
  const sx = cx + vx, sy = cy + vy;                                                                   // Helfer
  const bogen = Math.max(4, Math.hypot(vx, vy) * 0.22);                                              // Höhe des Flugbogens

  // ── Sammeln beim Helfer: Glut (Dither) und einziehende Funken ──
  if (t < PP_FX88_START + 120) {
    const k = ppFx88K(t / PP_FX88_START), a = t < PP_FX88_START ? 1 : 1 - (t - PP_FX88_START) / 120;
    g.glow(sx, sy, teile.vonW / S * 0.5 * (0.5 + 0.5 * k), teile.vonH / S * 0.45 * (0.5 + 0.5 * k), [C.rot, C.orange, C.gold], a * k, 0.9);
    for (let i = 0; i < 10; i++) {
      const w = ppFx88Hash(i * 5 + 1) * Math.PI * 2, r = (1 - ppFx88K((t - i * 12) / 260)) * teile.vonH / S * 0.7;
      if (r <= 0.5) continue;
      g.put(sx + Math.cos(w) * r, sy + Math.sin(w) * r * 0.9, i % 2 ? C.gold : C.hell, a);
    }
  }

  // ── Kraftkugeln im Bogen zum Nutzer ──
  for (let i = 0; i < PP_FX88_KUGELN; i++) {
    const t0 = PP_FX88_START + i * 55, u = (t - t0) / PP_FX88_FLUG;
    if (u <= 0 || u >= 1.02) continue;
    const e = u * u * (3 - 2 * u);
    const nx = -vy, ny = vx, nl = Math.hypot(nx, ny) || 1, richtung = (i % 2 ? 1 : -1) * (0.6 + 0.4 * ppFx88Hash(i + 9));
    const pos = (ee) => ({ x: sx + (cx - sx) * ee + (nx / nl) * Math.sin(Math.PI * ee) * bogen * richtung,
                           y: sy + (cy - sy) * ee + (ny / nl) * Math.sin(Math.PI * ee) * bogen * richtung });
    // Schweif: 5 Punkte, die der Kugel nachlaufen
    for (let q = 5; q >= 1; q--) {
      const p = pos(ppFx88K(e - q * 0.035));
      g.put(p.x, p.y, q > 3 ? C.rot : (q > 1 ? C.orange : C.gold), (1 - q / 6) * ppFx88K((1.02 - u) / 0.1));
    }
    const p = pos(ppFx88K(e));
    g.disc(p.x, p.y, 2, C.orange, 1);
    g.disc(p.x, p.y, 1, C.hell, 1);
    g.put(p.x, p.y, C.weiss, 1);
  }

  // ── Einschlag am Nutzer: Blitz, aufsteigende Pfeile, Funken ──
  const te = t - PP_FX88_EINSCHLAG;
  if (te >= 0) {
    if (te < 260) { const k = te / 260; g.glow(cx, cy, teile.w / S * (0.5 + 0.5 * k), teile.h / S * (0.45 + 0.25 * k), [C.orange, C.gold, C.hell], 1 - k, 0.8); }
    for (let i = 0; i < 4; i++) {                                    // vier Pfeile ▲, versetzt aufsteigend
      const u = (te - i * 70) / 520;
      if (u <= 0 || u >= 1) continue;
      const x = Math.round(cx + (i - 1.5) * Math.max(3, teile.w / S * 0.22)), y = Math.round(cy + teile.h / S * 0.2 - u * teile.h / S * 0.9), a = 1 - ppFx88K((u - 0.6) / 0.4);
      const farbe = i % 2 ? C.gold : C.orange;
      g.block(x, y - 2, 1, 1, C.weiss, a); g.block(x - 1, y - 1, 3, 1, farbe, a); g.block(x - 2, y, 5, 1, farbe, a); g.block(x - 1, y + 1, 3, 3, C.rot, a);
    }
    for (let i = 0; i < 12; i++) {
      const u = ppFx88K((te - i * 18) / 420);
      if (u <= 0 || u >= 1) continue;
      const w = ppFx88Hash(i * 7 + 2) * Math.PI * 2, r = u * teile.h / S * 0.6;
      g.put(cx + Math.cos(w) * r, cy - Math.abs(Math.sin(w)) * r - u * 3, i % 2 ? C.gold : C.hell, 1 - u);
    }
  }
}, PP_FX88_DAUER, (p) => {
  const w = p.w || 80, h = p.h || 110, vdx = p.vonDx || 0, vdy = p.vonDy == null ? 160 : p.vonDy;
  const l = Math.min(-w * 0.9, vdx - (p.vonW || w) * 0.9) - 8, r = Math.max(w * 0.9, vdx + (p.vonW || w) * 0.9) + 8;
  const o = Math.min(-h * 1.1, vdy - (p.vonH || h) * 0.9) - 10, u = Math.max(h * 0.9, vdy + (p.vonH || h) * 0.9) + 8;
  return { breite: r - l, hoehe: u - o, ankerX: -l, ankerY: -o };
}, {
  z: 10106,
  vorbereiten: (sz) => {
    const p = sz.props;
    return { w: p.w || 80, h: p.h || 110, vonDx: p.vonDx || 0, vonDy: p.vonDy == null ? 0 : p.vonDy, vonW: p.vonW || p.w || 80, vonH: p.vonH || p.h || 110 };
  },
});

ppFxUeberschreiben('help_link', ppFx88Uebertrag);
