// app-fx-77: Zwei, the Lucky Thief — „Glücksgriff" (Pixelart-Leinwand, Rasterzelle = Hero-Pixel, 30 Bilder/s, feste Palette, Dither statt Alpha, kein Weichzeichner)
//
// ═════════════════════════════════════════════════════════════════
//  zwei_klau  (am Zielplatz der Karte, `von` = der Platz, aus dem sie kommt; Dauer 1100 ms; `phase: 'return'` = die Rückgabe an den Gegner)
//    0–220 ms     Am Quellplatz blitzt ein vierblättriges Kleeblatt auf, goldene Glitzer stieben; die Karte hebt sich (Schatten als Dither-Ellipse darunter).
//    200–720 ms   Die Karte fliegt in einem Bogen zum Ziel und „kippt" dabei in ganzen Pixelstufen (zwei volle Drehungen ohne Rotation, Breite 100 → 25 → 100 %); vorn zeigt sie das KARTENBILD der Ability (`karte`), zwischendurch ihre RÜCKSEITE = die Sleeve ihres Besitzers (`cardbackUrl`);
//                 hinter ihr Nachbilder (Dither) und fallende Glitzer.
//    720–820 ms   Landung: weißer Blitz, Stoßring (Ellipse), vier Kleeblätter schlagen aus und welken zu goldenen Funken; bei der Rückgabe grün-weiß statt golden.
//    820–1100 ms  Glitzerkreuze funkeln um den Platz und verlöschen in Dither-Stufen.
//  RÜCKFALL (`window.__ppFxAlt`, Retro): `quick_slash`. Kill-Schalter: `window.__ppFx77Aus`.
// ═════════════════════════════════════════════════════════════════
const PP_FX77_C = {
  weiss: ppHex('#ffffff'), creme: ppHex('#fffbd2'), gelb: ppHex('#fad54a'), gold: ppHex('#f29a3e'), dunkelGold: ppHex('#c68206'),
  gruen1: ppHex('#2f4e1d'), gruen2: ppHex('#5b9438'), gruen3: ppHex('#87cc00'), gruen4: ppHex('#cbff66'),
  dunkel: ppHex('#12101f'), eisen: ppHex('#3e3e51'), eisen2: ppHex('#59606e'), stahl: ppHex('#808898'), stahlHell: ppHex('#9aa3b6'), glanz: ppHex('#d2d2db'),
};
const ppFx77U = (t, von, bis) => Math.max(0, Math.min(1, (t - von) / (bis - von)));
const ppFx77Aus = (t, ab, bis) => (t <= ab ? 1 : t >= bis ? 0 : 1 - (t - ab) / (bis - ab));
const ppFx77Zufall = (a, b) => a + Math.random() * (b - a);

const ppFx77Teile = (sz) => {
  const p = sz.props || {}, S = sz.S;
  const hatVon = typeof p.vonDx === 'number';
  const vx = hatVon ? sz.cx + p.vonDx / S : sz.cx, vy = hatVon ? sz.cy + p.vonDy / S : sz.cy - 30;
  const kw = Math.max(8, Math.round(Math.min(p.vonW || p.w || 60, p.w || 60) * 0.8 / S));   // Kartenbreite in Zellen
  const kh = Math.round(kw * 1.4);   // Kartenverhältnis 750 : 1050
  const rueck = p.phase === 'return';
  const glitzer = Array.from({ length: 26 }, (_, i) => ({
    w: ppFx77Zufall(0, 6.2832), v: ppFx77Zufall(8, 22), hoch: ppFx77Zufall(6, 16), gross: i % 4 === 0,
    c: rueck ? [C77().creme, C77().gruen4, C77().glanz, C77().gruen3][i % 4] : [C77().gelb, C77().creme, C77().gold, C77().weiss][i % 4],
    fuer: i < 9 ? 'start' : 'ziel',
  }));
  // Vorderseite = das Kartenbild der Ability (`karte`, vom Karten-Shim gezeichnet), Rückseite = die Sleeve des BESITZERS (`cardbackUrl`); beide auf Kartengröße in Zellen verkleinert
  // und auf die Palette gerastet. Bis sie geladen sind (oder ohne Bild) gilt das Standardmuster.
  const bilder = { vorn: ppFx77Bild(window.cardImageUrl && p.karte ? window.cardImageUrl(p.karte) : null, kw, kh), hinten: ppFx77Bild(p.cardbackUrl, kw, kh) };
  const kreuze = Array.from({ length: 7 }, () => ({ x: ppFx77Zufall(-0.7, 0.7), y: ppFx77Zufall(-0.8, 0.5), ab: ppFx77Zufall(780, 930), r: ppFx77Zufall(1.5, 3) }));
  return { vx, vy, kw, kh, rueck, glitzer, kreuze, hatVon, bilder };
};
function C77() { return PP_FX77_C; }

/** Bild laden, auf `kw × kh` Zellen verkleinern, auf die Palette rasten → `{ px }` (px bleibt null, bis es geladen ist oder wenn es fehlschlägt). */
function ppFx77Bild(url, kw, kh) {
  const out = { px: null };
  if (!url || typeof Image === 'undefined') return out;
  const img = new Image();
  img.onload = () => {
    try {
      const c = document.createElement('canvas'); c.width = kw; c.height = kh;
      const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      x.drawImage(img, 0, 0, kw, kh);
      const d = x.getImageData(0, 0, kw, kh).data, px = new Array(kw * kh);
      for (let i = 0; i < kw * kh; i++) px[i] = window.ppSnapRgb ? window.ppSnapRgb(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) : [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]];
      out.px = px;
    } catch (e) { /* Standardmuster bleibt */ }
  };
  img.src = url;
  return out;
}

/** Vierblättriges Kleeblatt (Mittelpunkt x/y, Blattradius r). */
function ppFx77Klee(g, C, x, y, r, a, hell) {
  const o = r * 0.95;
  [[0, -o], [o, 0], [0, o], [-o, 0]].forEach(([dx, dy]) => g.disc(x + dx, y + dy, r + 0.8, C.gruen1, a));
  [[0, -o], [o, 0], [0, o], [-o, 0]].forEach(([dx, dy], i) => {
    g.disc(x + dx, y + dy, r, i % 2 ? C.gruen2 : C.gruen3, a);
    g.disc(x + dx - r * 0.25, y + dy - r * 0.3, Math.max(0.6, r * 0.45), hell ? C.gruen4 : C.gruen3, a);
  });
  g.disc(x, y, Math.max(0.8, r * 0.5), C.gruen1, a);
  g.line(x, y + o * 0.6, x + r * 0.8, y + o * 2.1, C.gruen1, a, 1);
}

/** Die Karte; `breite` 0..1 = Kippstufe (Münzwurf). Vorderseite = Kartenbild der Ability, Rückseite = Sleeve des Besitzers (`bilder`); ohne geladenes Bild ein Standardmuster. */
function ppFx77Karte(g, C, x, y, kw, kh, breite, a, rueck, hinten, bilder) {
  const w = Math.max(2, Math.round(kw * breite)), h = kh, x0 = Math.round(x - w / 2), y0 = Math.round(y - h / 2);
  g.block(x0 - 1, y0 - 1, w + 2, h + 2, C.dunkel, a);
  const bild = hinten ? bilder.hinten : bilder.vorn;
  if (bild && bild.px) {
    for (let i = 0; i < w; i++) {
      const sx = Math.min(kw - 1, Math.floor((i + 0.5) / w * kw));
      for (let j = 0; j < h; j++) g.put(x0 + i, y0 + j, bild.px[j * kw + sx], a);
    }
    return;
  }
  if (hinten) {
    g.block(x0, y0, w, h, C.eisen, a);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) if ((i + j) % 4 === 0) g.put(x0 + i, y0 + j, C.dunkelGold, a);
    if (w > 3) { g.block(x0, y0, w, 1, C.gold, a); g.block(x0, y0 + h - 1, w, 1, C.gold, a); }
    return;
  }
  g.block(x0, y0, w, h, rueck ? C.eisen2 : C.eisen, a);
  if (w > 3) {
    g.block(x0 + 1, y0 + 1, w - 2, h - 2, rueck ? C.stahl : C.stahlHell, a);
    g.block(x0 + 1, y0 + 1, w - 2, 1, C.glanz, a);
    g.block(x0 + 1, y0 + h - 2, w - 2, 1, C.dunkelGold, a);
    g.block(x0, y0, 1, h, C.gold, a); g.block(x0 + w - 1, y0, 1, h, C.gold, a);
  }
  if (w >= 8) ppFx77Klee(g, C, x0 + w / 2, y0 + h / 2, Math.max(1.2, Math.min(w, h) * 0.13), a, true);
}

const ppFx77Malen = (g, t, sz, te) => {
  const C = PP_FX77_C, cx = Math.round(sz.cx), cy = Math.round(sz.cy), S = sz.S;
  const { vx, vy, kw, kh, rueck } = te;
  const T0 = 200, T1 = 720, LAND = 720;
  const aus = ppFx77Aus(t, 880, 1100);

  // ── Start: Kleeblatt-Blitz + Schatten am Quellplatz ──
  if (t < 320) {
    const k = ppFx77U(t, 0, 220), a = ppFx77Aus(t, 120, 320);
    if (a > 0) {
      g.ell(vx, vy + kh * 0.55, kw * 0.55, kh * 0.14, C.dunkel, 0.6 * a * (t < 200 ? 1 : 0.5));
      ppFx77Klee(g, C, vx, vy - kh * 0.1 - k * 3, 2 + k * 2.5, a, true);
      g.ring(vx, vy, 2 + k * (kw * 0.5), 3 + k * (kw * 0.5), rueck ? C.gruen4 : C.gelb, (1 - k) * a);
    }
  }

  // ── Flug ──
  if (t >= T0 - 20 && t <= T1 + 20) {
    const f = Math.max(0, Math.min(1, (t - T0) / (T1 - T0)));
    const e = f * f * (3 - 2 * f);
    const dist = Math.hypot(cx - vx, cy - vy), bogen = Math.min(kh * 1.3, dist * 0.28) + 3;
    const pos = (q) => { const eq = q * q * (3 - 2 * q); return [vx + (cx - vx) * eq, vy + (cy - vy) * eq - Math.sin(Math.PI * eq) * bogen - (t < T0 ? 0 : 0)]; };
    const kipp = (q) => { const s = Math.abs(Math.cos(q * Math.PI * 4)); return Math.max(0.25, Math.round(s * 4) / 4); };   // Münzwurf in 25-%-Stufen: zwei volle Drehungen, Start und Landung zeigen die Vorderseite
    const hinten = (q) => Math.floor(q * 4 + 0.5) % 2 === 1;
    for (let k = 3; k >= 1; k--) {
      const fq = f - k * 0.07; if (fq <= 0) continue;
      const [qx, qy] = pos(fq);
      ppFx77Karte(g, C, qx, qy, kw, kh, kipp(fq), 0.22 / k + 0.05, rueck, hinten(fq), te.bilder);
    }
    const [bx, by] = pos(f);
    ppFx77Karte(g, C, bx, by, kw, kh, kipp(f), 1, rueck, hinten(f), te.bilder);
    // fallende Glitzer entlang des Wegs
    for (let i = 0; i < 6; i++) {
      const fq = f - i * 0.06; if (fq <= 0) continue;
      const [qx, qy] = pos(fq), fall = (f - fq) * 40;
      const c = rueck ? (i % 2 ? C.gruen4 : C.creme) : (i % 2 ? C.gelb : C.creme);
      g.put(qx + ((i * 7) % 5) - 2, qy + kh * 0.4 + fall, c, 1 - i / 6);
    }
    void e;
  }

  // ── Start-Glitzer ──
  te.glitzer.forEach(d => {
    const ab = d.fuer === 'start' ? 0 : LAND, dt = (t - ab) / 1000;
    if (dt < 0 || dt > 0.55) return;
    const ox = d.fuer === 'start' ? vx : cx, oy = d.fuer === 'start' ? vy : cy;
    const x = ox + Math.cos(d.w) * d.v * dt * 2.4, y = oy + Math.sin(d.w) * d.v * dt * 1.4 - d.hoch * dt * 2.2 + dt * dt * 90;
    const al = ppFx77Aus(dt * 1000, 250, 550); if (al <= 0) return;
    if (d.gross) g.block(x, y, 2, 2, d.c, al); else g.put(x, y, d.c, al);
  });

  const u = t - LAND;
  if (u < 0) return;
  // ── Landung: Blitz, Ring, vier Kleeblätter ──
  const blitz = ppFx77U(u, 0, 25) * ppFx77Aus(u, 30, 130);
  if (blitz > 0) g.glow(cx, cy, kw * 0.9, kh * 0.6, rueck ? [C.gruen4, C.creme, C.weiss] : [C.gold, C.creme, C.weiss], blitz, 0.9);
  const ring = ppFx77U(u, 0, 220);
  if (ring > 0 && ring < 1) g.ellRing(cx, cy, 2 + kw * 0.95 * (1 - (1 - ring) * (1 - ring)), (2 + kw * 0.95 * (1 - (1 - ring) * (1 - ring))) * 0.55, ring < 0.4 ? 2 : 1, ring < 0.5 ? C.creme : (rueck ? C.gruen3 : C.gelb), (1 - ring) * aus);
  const klee = ppFx77U(u, 10, 110) * ppFx77Aus(u, 120, 280);
  if (klee > 0) {
    const r = 1.6 + 2.2 * ppFx77U(u, 0, 110);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => ppFx77Klee(g, C, cx + sx * kw * 0.42 * ppFx77U(u, 0, 110), cy + sy * kh * 0.3 * ppFx77U(u, 0, 110), r, klee, true));
  }
  // ── Glitzerkreuze ──
  te.kreuze.forEach((d, i) => {
    const dt = t - d.ab; if (dt < 0 || dt > 240) return;
    const k = dt / 240, r = d.r * (k < 0.5 ? k * 2 : (1 - k) * 2) + 0.6;
    const x = cx + d.x * kw, y = cy + d.y * kh, c = i % 2 ? C.creme : (rueck ? C.gruen4 : C.gelb);
    g.line(x - r, y, x + r, y, c, aus, 1); g.line(x, y - r, x, y + r, c, aus, 1); g.put(x, y, C.weiss, aus);
  });
};

const PpFx77 = ppR1Leinwand(ppFx77Malen, 1100, (p) => {
  const w = p.w || 64, h = p.h || 90;
  const hat = typeof p.vonDx === 'number', vdx = hat ? p.vonDx : 0, vdy = hat ? p.vonDy : -h * 1.5;
  const vw = p.vonW || w, vh = p.vonH || h, lu = 16;
  const l = Math.min(-w * 0.9, vdx - vw * 0.9 - lu), r = Math.max(w * 0.9, vdx + vw * 0.9 + lu);
  const o = Math.min(-h * 0.9, vdy - vh * 1.6 - lu), u = Math.max(h * 0.9, vdy + vh * 0.9 + lu);
  return { breite: r - l, hoehe: u - o, ankerX: -l, ankerY: -o };
}, { z: 10150, vorbereiten: ppFx77Teile });

// ───────────────────────── Anmeldung ─────────────────────────
if (!window.__ppFx77Aus) ANIM_REGISTRY.zwei_klau = window.__ppFxAlt ? ANIM_REGISTRY.quick_slash : PpFx77;
