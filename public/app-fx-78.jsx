// app-fx-78: Serket, Dread of the Desert — „Stich" (Pixelart-Leinwand, Rasterzelle = Hero-Pixel, 30 Bilder/s, feste Palette, Dither statt Alpha, kein Weichzeichner)
//
// ═════════════════════════════════════════════════════════════════
//  serket_stich  (am Ziel; `von` = Serket; Dauer 900 ms)
//    0–150 ms     Aufziehen: Sandstaub am Fuß Serkets, der knöcherne Skorpionschwanz richtet sich bogenförmig über ihm auf (Stachel mit Gifttropfen).
//    150–440 ms   Der Schwanz peitscht zum Ziel (der Stachel beschleunigt, die Gliederkette spannt sich in einem Bogen von Serket bis zur Spitze).
//    440–540 ms   Einschlag: weißer Blitz, Stoßring (Ellipse), Giftspritzer fliegen in harten Pixeln, Sandstaub stiebt auf; der Stachel steckt kurz im Ziel.
//    540–720 ms   Der Schwanz zieht sich zurück, Gifttropfen fallen und verdampfen in Dither-Stufen.
//    720–900 ms   Giftkreuze funkeln und verlöschen.
//  Ohne `von` kommt der Schwanz schräg von oben. RÜCKFALL (`window.__ppFxAlt`, Retro): `quick_slash`. Kill-Schalter: `window.__ppFx78Aus`.
// ═════════════════════════════════════════════════════════════════
const PP_FX78_C = {
  weiss: ppHex('#ffffff'), creme: ppHex('#fffbd2'), gelb: ppHex('#fad54a'), sand: ppHex('#f29a3e'), sandDunkel: ppHex('#c68206'),
  gift1: ppHex('#2f4e1d'), gift2: ppHex('#5b9438'), gift3: ppHex('#87cc00'), gift4: ppHex('#cbff66'),
  dunkel: ppHex('#12101f'), knochen1: ppHex('#59606e'), knochen2: ppHex('#9aa3b6'), knochen3: ppHex('#d2d2db'),
};
const ppFx78U = (t, von, bis) => Math.max(0, Math.min(1, (t - von) / (bis - von)));
const ppFx78Aus = (t, ab, bis) => (t <= ab ? 1 : t >= bis ? 0 : 1 - (t - ab) / (bis - ab));
const ppFx78Zufall = (a, b) => a + Math.random() * (b - a);

const ppFx78Teile = (sz) => {
  const p = sz.props || {}, S = sz.S, C = PP_FX78_C;
  const hatVon = typeof p.vonDx === 'number';
  const vx = hatVon ? sz.cx + p.vonDx / S : sz.cx + 26, vy = hatVon ? sz.cy + p.vonDy / S : sz.cy - 34;
  // Gifttropfen des Einschlags: fliegen nach außen/oben und fallen zurück
  const tropfen = Array.from({ length: 20 }, (_, i) => ({
    w: ppFx78Zufall(-Math.PI * 0.95, -Math.PI * 0.05), v: ppFx78Zufall(14, 34), gross: i % 5 === 0,
    c: [C.gift3, C.gift4, C.gift2, C.gift3][i % 4],
  }));
  const sand = Array.from({ length: 12 }, () => ({ x: ppFx78Zufall(-9, 9), v: ppFx78Zufall(5, 13), r: ppFx78Zufall(1, 2.4), c: Math.random() < 0.5 ? C.sand : C.sandDunkel }));
  const kreuze = Array.from({ length: 6 }, () => ({ x: ppFx78Zufall(-9, 9), y: ppFx78Zufall(-11, 4), ab: ppFx78Zufall(690, 820), r: ppFx78Zufall(1.5, 3) }));
  return { vx, vy, hatVon, tropfen, sand, kreuze };
};

/** Quadratische Bézierkurve (B → Kontrollpunkt K → Spitze T) an Stelle u. */
const ppFx78Kurve = (bx, by, kx, ky, tx, ty, u) => {
  const m = 1 - u;
  return [m * m * bx + 2 * m * u * kx + u * u * tx, m * m * by + 2 * m * u * ky + u * u * ty];
};

const ppFx78Malen = (g, t, sz, te) => {
  const C = PP_FX78_C, cx = Math.round(sz.cx), cy = Math.round(sz.cy);
  const { vx, vy } = te;
  const bx = vx, by = vy - 2;                            // Schwanzansatz
  const dist = Math.hypot(cx - bx, cy - by);
  const hoch = Math.max(10, Math.min(dist * 0.42, 46));  // Bogenhöhe der Kette
  const aus = ppFx78Aus(t, 780, 900);

  // ── Tipp-Bahn: Aufziehen → Peitschen → Stecken → Zurückziehen ──
  const AUF = 150, PEITSCHE = 440, STECKT = 540, ZURUECK = 720;
  let tx, ty, spannung;   // Spitze und wie sehr der Bogen gespannt ist (1 = hoch gewölbt, 0 = gestreckt)
  const aufziehTx = bx - (cx >= bx ? 3 : -3), aufziehTy = by - 17;
  if (t < AUF) {
    const k = ppFx78U(t, 0, AUF), e = k * k * (3 - 2 * k);
    tx = bx + (aufziehTx - bx) * e; ty = by + (aufziehTy - by) * e; spannung = 1;
  } else if (t < PEITSCHE) {
    const k = ppFx78U(t, AUF, PEITSCHE), e = k * k * k;   // beschleunigt
    tx = aufziehTx + (cx - aufziehTx) * e; ty = aufziehTy + (cy - aufziehTy) * e; spannung = 1 - e * 0.85;
  } else if (t < STECKT) {
    tx = cx; ty = cy; spannung = 0.15;
  } else {
    const k = ppFx78U(t, STECKT, ZURUECK), e = 1 - (1 - k) * (1 - k);
    tx = cx + (bx - cx) * e; ty = cy + (by - cy) * e; spannung = 0.15 + 0.5 * e;
  }
  // Kontrollpunkt: Mitte der Kette, seitlich ausgebeult — nach oben und rechts bevorzugt, damit der Schwanz auch bei senkrechtem Flug wie ein Skorpionschwanz gebogen steht
  const ddx = tx - bx, ddy = ty - by, dl = Math.hypot(ddx, ddy) || 1;
  let nx = ddy / dl, ny = -ddx / dl;
  if (-ny + 0.6 * nx < ny - 0.6 * nx) { nx = -nx; ny = -ny; }
  const beule = hoch * spannung * 0.9 + 3;
  const kx = (bx + tx) / 2 + nx * beule, ky = (by + ty) / 2 + ny * beule;
  const schwanzDeckung = t < ZURUECK ? 1 : ppFx78Aus(t, ZURUECK - 60, ZURUECK + 120);

  // ── Aufzieh-Staub am Fuß Serkets ──
  if (t < 320) {
    const k = ppFx78U(t, 0, 320), a = (1 - k) * 0.9;
    g.ell(bx, by + 10, 11 + k * 6, 2.5 + k * 1.5, C.sand, a * 0.6);
    for (let i = 0; i < 6; i++) g.block(bx + (i - 2.5) * (3 + k * 5), by + 9 - k * (4 + (i % 3) * 3), 2, 2, i % 2 ? C.sandDunkel : C.sand, a);
  }

  // ── Der Schwanz: Gliederkette entlang der Kurve ──
  if (schwanzDeckung > 0.02) {
    const N = 10;
    const pts = [];
    for (let i = 0; i <= N; i++) pts.push(ppFx78Kurve(bx, by, kx, ky, tx, ty, i / N));
    // Schatten der Kette (Dither-Ellipse am Boden des Ziels erst beim Stecken)
    for (let i = 0; i <= N; i++) {
      const u = i / N, r = 2.7 - u * 1.3;
      g.disc(pts[i][0], pts[i][1], r + 0.9, C.dunkel, schwanzDeckung);
    }
    for (let i = 0; i <= N; i++) {
      const u = i / N, r = 2.7 - u * 1.3;
      g.disc(pts[i][0], pts[i][1], r, i % 2 ? C.knochen2 : C.knochen1, schwanzDeckung);
      g.disc(pts[i][0] - r * 0.3, pts[i][1] - r * 0.35, Math.max(0.6, r * 0.45), C.knochen3, schwanzDeckung);
    }
    // Stachel: dunkle Spitze in Bewegungsrichtung (Tangente am Ende), grüner Gifttropfen am Ende
    const [px, py] = pts[N - 1];
    let dx = tx - px, dy = ty - py; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    for (let s = 0; s < 6; s++) {
      const w = Math.max(0.6, 2.2 - s * 0.38);
      g.disc(tx + dx * (s + 1), ty + dy * (s + 1), w + 0.7, C.dunkel, schwanzDeckung);
    }
    for (let s = 0; s < 6; s++) g.disc(tx + dx * (s + 1), ty + dy * (s + 1), Math.max(0.5, 2.2 - s * 0.38), s < 3 ? C.gift2 : C.gift3, schwanzDeckung);
    g.put(tx + dx * 7, ty + dy * 7, C.gift4, schwanzDeckung);
    // Gift tropft von der Spitze, solange der Schwanz oben ist
    if (t < PEITSCHE) for (let i = 0; i < 3; i++) g.put(tx + dx * 3 + (i - 1), ty + dy * 3 + 3 + ((t / 33 + i * 5) % 9), i % 2 ? C.gift3 : C.gift4, schwanzDeckung * (1 - ppFx78U(((t / 33 + i * 5) % 9), 4, 9)));
  }

  // ── Einschlag ──
  const u = t - PEITSCHE;
  if (u >= 0) {
    const blitz = ppFx78U(u, 0, 22) * ppFx78Aus(u, 28, 120);
    if (blitz > 0) g.glow(cx, cy, 13, 9, [C.gift3, C.creme, C.weiss], blitz, 0.9);
    const ring = ppFx78U(u, 0, 230);
    if (ring > 0 && ring < 1) {
      const e = 1 - (1 - ring) * (1 - ring), rx = 2 + 15 * e;
      g.ellRing(cx, cy + 3, rx, rx * 0.5, ring < 0.45 ? 2 : 1, ring < 0.5 ? C.gift4 : C.gift3, (1 - ring) * aus);
    }
    // Gifttropfen
    te.tropfen.forEach((d) => {
      const dt = u / 1000; if (dt < 0 || dt > 0.46) return;
      const x = cx + Math.cos(d.w) * d.v * dt * 2.2, y = cy + Math.sin(d.w) * d.v * dt * 2.2 + dt * dt * 150;
      const a = ppFx78Aus(dt * 1000, 220, 460); if (a <= 0) return;
      if (d.gross) g.block(x, y, 2, 2, d.c, a); else g.put(x, y, d.c, a);
    });
    // Sandstaub
    te.sand.forEach((d) => {
      const dt = u / 1000; if (dt < 0 || dt > 0.5) return;
      const x = cx + d.x * (0.6 + dt * 3), y = cy + 5 - d.v * dt * 5;
      const a = ppFx78Aus(dt * 1000, 200, 500) * 0.85; if (a <= 0) return;
      g.disc(x, y, d.r, d.c, a);
    });
  }

  // ── Giftkreuze ──
  te.kreuze.forEach((d, i) => {
    const dt = t - d.ab; if (dt < 0 || dt > 220) return;
    const k = dt / 220, r = d.r * (k < 0.5 ? k * 2 : (1 - k) * 2) + 0.6;
    const x = cx + d.x, y = cy + d.y, c = i % 2 ? C.gift4 : C.creme;
    g.line(x - r, y, x + r, y, c, aus, 1); g.line(x, y - r, x, y + r, c, aus, 1); g.put(x, y, C.weiss, aus);
  });
};

const PpFx78 = ppR1Leinwand(ppFx78Malen, 900, (p) => {
  const w = p.w || 64, h = p.h || 90;
  const hat = typeof p.vonDx === 'number', vdx = hat ? p.vonDx : w * 0.45, vdy = hat ? p.vonDy : -h * 0.9;
  const vw = p.vonW || w, vh = p.vonH || h, lu = 16;
  const dist = Math.hypot(vdx, vdy), bogen = Math.min(dist * 0.5, 200) + 40;
  const l = Math.min(-w * 0.9, vdx - vw * 0.8 - lu), r = Math.max(w * 0.9, vdx + vw * 0.8 + lu);
  const o = Math.min(-h * 0.9, vdy - vh * 0.7 - bogen), u = Math.max(h * 0.9, vdy + vh * 0.9 + lu);
  return { breite: r - l, hoehe: u - o, ankerX: -l, ankerY: -o };
}, { z: 10150, vorbereiten: ppFx78Teile });

// ───────────────────────── Anmeldung ─────────────────────────
if (!window.__ppFx78Aus) ANIM_REGISTRY.serket_stich = window.__ppFxAlt ? ANIM_REGISTRY.quick_slash : PpFx78;
