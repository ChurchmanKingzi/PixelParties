// app-fx-76: Von Pixmarck, the Iron Chancellor — „Der eiserne Schlag" (Pixelart-Leinwand, Rasterzelle = Hero-Pixel, 30 Bilder/s, feste Palette, Dither statt Alpha, kein Weichzeichner)
//
// ═════════════════════════════════════════════════════════════════
//  pixmarck_hieb  (am Ziel; Dauer 1200 ms; `staerke` = Zahl der Creatures des Wählenden = Schaden / 50, 1..8 — die Größe und Wucht wachsen damit)
//    0–420 ms     Der schlagende Held (`von`, Von Pixmarck bzw. der Held des Wählenden) feuert: Mündungsblitz und Rauchkringel am Helden, die eiserne Kanonenkugel
//                 (Radius 2 + 0,9 × Stärke Zellen) fliegt in flachem Bogen von ihm zum Ziel, Nachbilder (Dither) hinter ihr. Ohne `von` stürzt sie von oben herab.
//    420–520 ms   Einschlag: weißer Blitz (Größe ∝ Stärke), Stoßringe (zwei, ab Stärke 4 ein dritter, dicker), ein Kranz Stahlspitzen schießt radial heraus
//                 (8 + 2 × Stärke Spitzen, Länge ∝ Stärke — die Spitze der Pickelhaube), Funken und Eisensplitter fliegen im Bogen (10 + 6 × Stärke Teilchen).
//    460–1160 ms  Ein dunkler Dither-Krater bleibt kurz liegen, Rauchkringel steigen auf, alles verblasst in Dither-Stufen.
//  RÜCKFALL (`window.__ppFxAlt`, Retro): `quick_slash`. Kill-Schalter: `window.__ppFx76Aus`.
// ═════════════════════════════════════════════════════════════════
const PP_FX76_C = {
  weiss: ppHex('#ffffff'), creme: ppHex('#fffbd2'), gelb: ppHex('#fad54a'), gold: ppHex('#f29a3e'), orange: ppHex('#f87420'), rot: ppHex('#e92f38'),
  dunkel: ppHex('#12101f'), eisen: ppHex('#3e3e51'), eisen2: ppHex('#59606e'), stahl: ppHex('#808898'), stahlHell: ppHex('#9aa3b6'), glanz: ppHex('#d2d2db'),
};
const ppFx76U = (t, von, bis) => Math.max(0, Math.min(1, (t - von) / (bis - von)));
const ppFx76Aus = (t, ab, bis) => (t <= ab ? 1 : t >= bis ? 0 : 1 - (t - ab) / (bis - ab));
const ppFx76Zufall = (a, b) => a + Math.random() * (b - a);

const ppFx76Teile = (sz) => {
  const p = sz.props || {}, C = PP_FX76_C, s = Math.max(1, Math.min(8, Math.round(p.staerke || 1)));
  const hw = Math.max(8, sz.hw || 11), hh = Math.max(10, sz.hh || 15);
  const R = hw * (1.25 + 0.3 * s);                                   // Reichweite der Ringe/Spitzen in Zellen
  const spitzen = Array.from({ length: 8 + 2 * s }, (_, i) => ({ w: (i / (8 + 2 * s)) * 6.2832 + ppFx76Zufall(-0.08, 0.08), l: R * ppFx76Zufall(0.55, 1.0) * (i % 2 ? 0.75 : 1) }));
  const splitter = Array.from({ length: 10 + 6 * s }, (_, i) => ({
    w: ppFx76Zufall(0, 6.2832), v: ppFx76Zufall(14, 34) * (0.7 + s * 0.09), hoch: ppFx76Zufall(10, 26) * (0.7 + s * 0.08),
    c: [C.gelb, C.orange, C.stahlHell, C.glanz, C.eisen2, C.creme][i % 6], gross: i % 5 === 0,
  }));
  // Quelle der Kugel (Zellen): der Held, sonst oberhalb des Ziels
  const hatVon = typeof p.vonDx === 'number';
  const vx = hatVon ? sz.cx + p.vonDx / sz.S : sz.cx - hw * 1.1, vy = hatVon ? sz.cy + p.vonDy / sz.S : 1;
  const rauch = Array.from({ length: 3 + Math.round(s * 0.8) }, (_, i) => ({ x: ppFx76Zufall(-R * 0.35, R * 0.35), ab: 490 + i * 55, r: ppFx76Zufall(1.5, 2.6) + s * 0.25 }));
  return { s, hw, hh, R, spitzen, splitter, rauch, rb: 2 + 0.9 * s, vx, vy, hatVon };
};

/** Kanonenkugel: Eisenscheibe mit Schattierung und Glanzpunkt. */
function ppFx76Kugel(g, C, x, y, r, a) {
  g.disc(x, y, r + 0.9, C.dunkel, a);
  g.disc(x, y, r, C.eisen, a);
  g.disc(x + r * 0.12, y + r * 0.18, r * 0.78, C.eisen2, a);
  g.disc(x - r * 0.18, y - r * 0.22, r * 0.5, C.stahl, a);
  g.disc(x - r * 0.3, y - r * 0.36, Math.max(0.8, r * 0.22), C.glanz, a);
  g.put(x - r * 0.3, y - r * 0.36, C.weiss, a);
}

const ppFx76Malen = (g, t, sz, te) => {
  const C = PP_FX76_C, cx = Math.round(sz.cx), cy = Math.round(sz.cy), hw = te.hw, hh = te.hh, s = te.s, R = te.R;
  const ZEIT_EINSCHLAG = 420;
  const aus = ppFx76Aus(t, ZEIT_EINSCHLAG + 540, ZEIT_EINSCHLAG + 740);

  // ── Mündungsblitz + Rauch am Helden ──
  if (te.hatVon && t < 260) {
    const f = ppFx76U(t, 0, 30) * ppFx76Aus(t, 40, 160);
    if (f > 0) g.glow(te.vx, te.vy, 3 + te.rb * 1.4, 2.5 + te.rb * 1.1, [C.gold, C.creme, C.weiss], f, 0.9);
    const k = ppFx76U(t, 30, 260);
    if (k > 0 && k < 1) { const rr = 1.5 + k * (3 + te.rb * 0.8); g.ring(te.vx, te.vy - k * 3, Math.max(0.5, rr - 1.2), rr, k < 0.5 ? C.eisen2 : C.stahl, (1 - k) * 0.7); }
  }

  // ── Kugel im Flug (flacher Bogen), mit Nachbildern ──
  if (t < ZEIT_EINSCHLAG + 20) {
    const x0 = te.vx, y0 = te.vy, x1 = cx, y1 = cy + hh * 0.05, bogen = te.hatVon ? Math.min(hh * 1.1, Math.hypot(x1 - x0, y1 - y0) * 0.22) : 0;
    const pos = (f) => { const e = te.hatVon ? f : f * f; return [x0 + (x1 - x0) * e, y0 + (y1 - y0) * e - Math.sin(Math.PI * e) * bogen]; };
    const f = Math.min(1, t / ZEIT_EINSCHLAG);
    for (let k = 3; k >= 1; k--) {
      const fk = Math.max(0, f - k * 0.05); if (fk <= 0) continue;
      const [qx, qy] = pos(fk);
      ppFx76Kugel(g, C, qx, qy, te.rb * (1 - k * 0.1), 0.28 / k + 0.06);
    }
    const [bx, by] = pos(f);
    ppFx76Kugel(g, C, bx, by, te.rb, 1);
  }
  const u = t - ZEIT_EINSCHLAG;
  if (u < 0) return;

  // ── Krater (dunkler Dither-Fleck am Boden) ──
  const krater = ppFx76U(u, 0, 60) * ppFx76Aus(t, 520, 900);
  if (krater > 0) {
    g.ell(cx, cy + hh * 0.72, R * 0.55, R * 0.16, C.dunkel, krater * 0.8);
    g.ellRing(cx, cy + hh * 0.72, R * 0.55, R * 0.16, 1, C.eisen2, krater * 0.7);
  }

  // ── Blitz ──
  const blitz = ppFx76U(u, 0, 25) * ppFx76Aus(u, 40, 200);
  if (blitz > 0) g.glow(cx, cy, R * 0.9, R * 0.62, [C.gold, C.creme, C.weiss], blitz, 0.9);

  // ── Stoßringe ──
  const ringe = [[0, 380, 1.0, 3], [60, 460, 0.78, 2], [140, 620, 1.15, s >= 4 ? 4 : 0]];
  ringe.forEach(([ab, bis, faktor, dicke]) => {
    if (!dicke) return;
    const f = ppFx76U(u, ab, bis); if (f <= 0 || f >= 1) return;
    const rr = 2 + R * faktor * (1 - (1 - f) * (1 - f));
    g.ellRing(cx, cy + hh * 0.35, rr, rr * 0.5, f < 0.35 ? dicke : Math.max(1, dicke - 1), f < 0.5 ? C.creme : C.stahlHell, (1 - f) * aus);
  });

  // ── Stahlspitzen (radial) ──
  const sp = ppFx76U(u, 0, 110), spAus = ppFx76Aus(u, 150, 520) * aus;
  if (sp > 0 && spAus > 0) {
    te.spitzen.forEach((d, i) => {
      const l0 = 2 + te.rb * 0.7, l1 = l0 + (d.l - l0) * (1 - (1 - sp) * (1 - sp));
      const ex = cx + Math.cos(d.w) * l1, ey = cy + hh * 0.2 + Math.sin(d.w) * l1 * 0.62;
      const sx = cx + Math.cos(d.w) * l0, sy = cy + hh * 0.2 + Math.sin(d.w) * l0 * 0.62;
      g.line(sx, sy, ex, ey, i % 2 ? C.stahlHell : C.glanz, spAus, s >= 5 ? 2 : 1);
      g.put(ex, ey, C.weiss, spAus);
    });
  }

  // ── Funken / Splitter (ballistisch) ──
  te.splitter.forEach(d => {
    const dt = u / 1000; if (dt < 0 || dt > 0.7) return;
    const x = cx + Math.cos(d.w) * d.v * dt * 3.2, y = cy + hh * 0.1 + Math.sin(d.w) * d.v * dt * 1.5 - d.hoch * dt * 3 + dt * dt * 150;
    const al = ppFx76Aus(dt * 1000, 350, 700) * aus; if (al <= 0) return;
    if (d.gross) g.block(x, y, 2, 2, d.c, al); else g.put(x, y, d.c, al);
  });

  // ── Rauchkringel ──
  te.rauch.forEach(r => {
    const dt = t - r.ab; if (dt < 0 || dt > 560) return;
    const k = dt / 560, rr = r.r * (0.6 + k), al = (1 - k) * 0.7 * aus;
    g.ring(cx + r.x + Math.sin(dt * 0.01 + r.x) * 1.2, cy - k * hh * 0.9 - 1, Math.max(0.5, rr - 1.2), rr, k < 0.5 ? C.eisen2 : C.stahl, al);
  });
};

const PpFx76 = ppR1Leinwand(ppFx76Malen, 1200, (p) => {
  const w = p.w || 64, h = p.h || 90, s = Math.max(1, Math.min(8, Math.round(p.staerke || 1)));
  const R = (w / 2) * (1.3 + 0.3 * s) * 1.12;                       // Reichweite in Bildschirmpixeln (+ Luft)
  const hat = typeof p.vonDx === 'number', vdx = hat ? p.vonDx : -w * 0.55, vdy = hat ? p.vonDy : -Math.max(h * 3.2, R * 0.9);
  const vw = p.vonW || 60, vh = p.vonH || 90, lu = 10 + s * 3;
  const l = Math.min(-R, vdx - vw * 0.7 - lu), r = Math.max(R, vdx + vw * 0.7 + lu);
  const o = Math.min(-Math.max(h * 1.2, R * 0.7), vdy - vh * 0.7 - lu), u = Math.max(h * 0.9, R * 0.55, vdy + vh * 0.7 + lu);
  return { breite: r - l, hoehe: u - o, ankerX: -l, ankerY: -o };
}, { z: 10150, vorbereiten: ppFx76Teile });

// ───────────────────────── Anmeldung ─────────────────────────
if (!window.__ppFx76Aus) ANIM_REGISTRY.pixmarck_hieb = window.__ppFxAlt ? ANIM_REGISTRY.quick_slash : PpFx76;
