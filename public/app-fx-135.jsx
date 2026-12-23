// ═════════════════════════════════════════════════════════════════
//  app-fx-135 — Aggressive Town Guard: Schlaghagel   (Pixelart, eine fensterfüllende Leinwand, 30 Hz), übernommen aus dem Werbefilm (Spielgestalter 23.12.2026)
//
//  Ereignis (Server → Client, Handler in app-board.jsx): `play_guard_rush` `{ sourceOwner, sourceHeroIdx, sourceZoneSlot, targets: [{ owner, heroIdx, zoneSlot }] }`
//  (cards/effects/aggressive-town-guard.js; `SCHLAG_MS` dort = `T.EIN` hier: in dem Moment teilt der Server den Schaden aus). `zoneSlot` < 0 = der Held selbst.
//  Die ECHTE Figur der Wache (`zone._ppFigurPlatz`, für die Dauer verborgen) läuft selbst — Frames aus ihrem Sheet, gemalt in ihrer Pixelgröße:
//    WUT      0–450      dreimal wütend aufstampfen (Hüpfer, Staub, rotes Wutzeichen)
//    LAUF     450–800    Sprint zum Ziel mit gerasterten Nachbildern und Staubwölkchen
//    SPRUNG   800–980    Absprung an den Gegner heran
//    HAGEL    980–1430   sechs schnelle Schläge abwechselnd von beiden Seiten (Faust mit Tempostrichen, Schlagstern, Funken)
//    AUSHOLEN 1430–1740  zurück, eine Riesenfaust sammelt Funken
//    EIN      1800       Riesenfaust trifft: großer Schlagstern, zwei Druckwellen, Funken, Brett-Wackeln
//    HEIM     2080–2430  Sprung zurück in die eigene Zone, Landestaub; Nachklang bis ENDE
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel am Ziel (`ppFxHeldPixel`), Positionen rasten auf S; die Riesenfaust ist im Hero-Raster gezeichnet (Scale3x der kleinen), nicht grob vergrößert.
//  Kleine Geräte: ist die Mindestzelle (2 px) gröber als das Hero-Pixel, schrumpfen Abstände, Sterne und Ringe um `s.k`, und die Riesenfaust ist die doppelte (Scale2x) statt der dreifachen.
//  Kein Alpha (Bayer-Raster), keine Drehung, Palettenfarben. `ppFx135Start` meldet false (Animationen aus, Retro, keine Figur, Schlag auf sich selbst): dann spielt der Handler die alte Faust
//  (`punch_impact`) zum selben Zeitpunkt. Mehrere Ziele: der Lauf gilt dem ersten, die übrigen bekommen die alte Faust.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30, MAX_MS = 6000;
  const T = { LAUF: 450, SPRUNG: 800, HAGEL: 980, SCHLAG: 75, AUSHOLEN: 1430, STOSS: 1740, EIN: 1800, HEIM: 2080, DA: 2430, ENDE: 2850 };
  root.PP_FX135 = T;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bay = (x, y) => (BAYER[(y + 640) & 3][(x + 640) & 3] + 0.5) / 16;
  const GOLD = ['#ffffff', '#f7f7ad', '#f8ca21', '#f9ac20', '#ad6100'], ROT = ['#ff8566', '#ff1a1a', '#c80000'], STAUB = ['#d2d2db', '#a8a8a8', '#7f7f7f'], CREME = '#fffbd2', BLAU = '#b3d8f9';
  // Faust, Knöchel links (schlägt nach links); `dir` < 0 spiegelt
  const FAUST = ['...kkkkkkk.......', '..khhhhssskkkkkkk', '.khhsssssssdkwppk', 'kkkkkssssssdkwppk', 'khhsskssssddkwpqk', 'kssssksssssdkwpqk', 'kkkkkkssssddkwppk', 'khhsskssssddkwpqk', 'kssssksssddkkwpqk', '.kkkkkkkkkk.kkkkk'];
  const HAUT = { k: '#000000', s: '#f4ae64', h: '#f7e0b5', d: '#d1a148', w: '#ffffff', p: '#50008c', q: '#47117e' };
  const WUT = ['.rr...rr.', '..rr.rr..', 'rr.....rr', '.r.....r.', '.........', '.r.....r.', 'rr.....rr', '..rr.rr..', '.rr...rr.'];
  const rd = Math.round, k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), lerp = (a, b, u) => a + (b - a) * u, rr = (a, b) => a + Math.random() * (b - a);
  const SZENEN = [];

  /** Scale3x (AdvMAME3x) auf Zeichenbildern: dreifache Größe mit glatten Pixelkanten statt grober Dreierblöcke. */
  function scale3x(b) {
    const h = b.length, w = b[0].length, at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? '.' : b[y][x]), out = [];
    for (let y = 0; y < h; y++) {
      const z = ['', '', ''];
      for (let x = 0; x < w; x++) {
        const A = at(x - 1, y - 1), B = at(x, y - 1), C = at(x + 1, y - 1), D = at(x - 1, y), E = at(x, y), F = at(x + 1, y), G = at(x - 1, y + 1), H = at(x, y + 1), I = at(x + 1, y + 1);
        let p = [E, E, E, E, E, E, E, E, E];
        if (B !== H && D !== F) {
          p = [D === B ? D : E, (D === B && E !== C) || (B === F && E !== A) ? B : E, B === F ? F : E, (D === B && E !== G) || (D === H && E !== A) ? D : E, E,
            (B === F && E !== I) || (H === F && E !== C) ? F : E, D === H ? D : E, (D === H && E !== I) || (H === F && E !== G) ? H : E, H === F ? F : E];
        }
        z[0] += p[0] + p[1] + p[2]; z[1] += p[3] + p[4] + p[5]; z[2] += p[6] + p[7] + p[8];
      }
      out.push(...z);
    }
    return out;
  }
  /** Scale2x: Riesenfaust für kleine Geräte (dort ist die Mindestzelle von 2 px gröber als das Hero-Pixel). */
  function scale2x(b) {
    const h = b.length, w = b[0].length, at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? '.' : b[y][x]), out = [];
    for (let y = 0; y < h; y++) {
      const z = ['', ''];
      for (let x = 0; x < w; x++) { const B = at(x, y - 1), D = at(x - 1, y), E = at(x, y), F = at(x + 1, y), H = at(x, y + 1), m = B !== H && D !== F; z[0] += (m && D === B ? D : E) + (m && B === F ? F : E); z[1] += (m && D === H ? D : E) + (m && H === F ? F : E); }
      out.push(...z);
    }
    return out;
  }
  const RIESE = scale3x(FAUST), RIESE_KLEIN = scale2x(FAUST);

  function erlaubt() { return !(root.__ppFx135Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false || (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches)); }
  function aufraeumen(s) {
    if (!s || s.tot) return;
    s.tot = true;
    const i = SZENEN.indexOf(s); if (i >= 0) SZENEN.splice(i, 1);
    clearTimeout(s.sicher); s.zeitgeber.forEach(clearTimeout);
    zeigen(s);
    try { if (s.brett) s.brett.translate = ''; } catch (e) { /* weg */ }
    try { s.cvs.remove(); } catch (e) { /* weg */ }
  }
  /** Die echte Figur wieder zeigen (nur, wenn WIR sie verborgen haben). */
  function zeigen(s) { if (!s.versteckt) return; s.versteckt = false; try { if (s.versteckterPlatz.style.visibility === 'hidden') s.versteckterPlatz.style.visibility = ''; } catch (e) { /* weg */ } }
  function verbergen(s) { const pl = s.quelle._ppFigurPlatz; if (!pl || (s.versteckt && pl === s.versteckterPlatz)) return; zeigen(s); if (pl.style.visibility !== 'hidden') { pl.style.visibility = 'hidden'; s.versteckt = true; s.versteckterPlatz = pl; } }

  // ── Pinsel (Zellkoordinaten) ──
  function zelle(s, x, y, farbe, w, h) { s.g.fillStyle = farbe; s.g.fillRect(rd(x) * s.S, rd(y) * s.S, (w || 1) * s.S, (h || 1) * s.S); }
  function bild(s, zeilen, farben, x, y, spiegel) {   // (x, y) = linke obere Ecke; gleichfarbige Läufe als ein Rechteck
    x = rd(x); y = rd(y);
    for (let j = 0; j < zeilen.length; j++) {
      const z = zeilen[j], n = z.length;
      for (let i = 0; i < n;) { let k = i + 1; while (k < n && z[k] === z[i]) k++; const f = farben[z[i]]; if (f) zelle(s, spiegel ? x + n - k : x + i, y + j, f, k - i, 1); i = k; }
    }
  }
  function schlagstern(s, cx, cy, r, farben, dreh) {   // achtzackiger Stern in drei Farbstufen (außen → innen)
    cx = rd(cx); cy = rd(cy);
    [1, 0.66, 0.36].forEach((m, st) => {
      const R = r * m;
      for (let y = -Math.ceil(R); y <= R; y++) {
        let x0 = null;
        for (let x = -Math.ceil(R); x <= Math.ceil(R) + 1; x++) {
          const a = ((Math.atan2(y, x) + dreh + 12.566) % 0.7854) / 0.7854, zack = Math.abs(a - 0.5) * 2;   // 1 an der Zacke, 0 dazwischen
          const drin = x <= Math.ceil(R) && Math.hypot(x, y) <= R * (0.4 + 0.6 * zack * zack);
          if (drin && x0 === null) x0 = x;
          if (!drin && x0 !== null) { zelle(s, cx + x0, cy + y, farben[st], x - x0, 1); x0 = null; }
        }
      }
    });
  }
  function welle(s, cx, cy, r, dicke, farbe, a) {   // Bodenring (Ellipse), Ausblenden im Raster
    const ry = r * 0.38, ri = Math.max(0.5, r - dicke), riy = Math.max(0.5, ry - dicke * 0.6);
    for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(r); x <= r; x++) {
      if ((x * x) / (r * r) + (y * y) / (ry * ry) > 1 || (x * x) / (ri * ri) + (y * y) / (riy * riy) < 1) continue;
      const X = rd(cx) + x, Y = rd(cy) + y; if (a >= 1 || bay(X, Y) < a) zelle(s, X, Y, farbe);
    }
  }
  function funken(s, x, y, n, farben, v0, v1, o) { o = o || {}; for (let i = 0; i < n; i++) { const w = rr(0, 6.283), v = rr(v0, v1); s.teile.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v * 0.8 - (o.auf || 0), g: o.g == null ? 90 : o.g, t: 0, L: rr(o.L0 || 220, o.L1 || 480), farben, gr: Math.random() < (o.gross || 0.3) ? 2 : 1 }); } }
  function staub(s, x, y, n) { for (let i = 0; i < n; i++) s.teile.push({ x: x + rr(-4, 4), y: y + rr(-1, 1), vx: rr(-16, 16), vy: rr(-12, -2), g: -4, t: 0, L: rr(260, 460), farben: STAUB, gr: Math.random() < 0.5 ? 3 : 2 }); }
  function teileMalen(s, dt) {
    s.teile = s.teile.filter((p) => {
      p.t += dt; if (p.t >= p.L) return false;
      const d = dt / 1000, u = p.t / p.L; p.vy += p.g * d; p.x += p.vx * d; p.y += p.vy * d;
      const X = rd(p.x), Y = rd(p.y); if (u > 0.6 && bay(X, Y) > (1 - u) / 0.4) return true;
      zelle(s, X, Y, p.farben[Math.min(p.farben.length - 1, Math.floor(u * p.farben.length))], p.gr, p.gr); return true;
    });
  }

  // ── Figur ──
  function frameLesen(s, nr) { const m = s.meta, v = m.layout === 'vertical', f = nr % Math.max(1, m.frames || 1); s.fg.clearRect(0, 0, s.fw, s.fh); s.fg.drawImage(s.E.img, v ? 0 : f * s.fw, v ? f * s.fh : 0, s.fw, s.fh, 0, 0, s.fw, s.fh); }
  /** Fußpunkt (x, y) in Zellen; `geist` = Farbe eines gerasterten Nachbilds. */
  function figur(s, x, y, geist, phase) {
    let q = s.fc;
    if (geist) {
      const c = s.gg; c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, s.fw, s.fh); c.drawImage(s.fc, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = geist; c.fillRect(0, 0, s.fw, s.fh);
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000000'; for (let j = 0; j < s.fh; j++) for (let i = (j + phase) & 1; i < s.fw; i += 2) c.fillRect(i, j, 1, 1); q = s.gc;
    }
    const w = rd(s.fw * s.P), h = rd(s.fh * s.P), X = rd(x) * s.S - rd(w / 2), Y = rd(y) * s.S - h;
    s.g.save(); if (s.dir < 0) { s.g.translate(2 * X + w, 0); s.g.scale(-1, 1); } s.g.drawImage(q, X, Y, w, h); s.g.restore();
  }

  function lage(s) {   // je Takt neu gemessen: Kamera und Scroll dürfen sich währenddessen bewegen
    const cv = s.quelle._ppFigurPlatz && s.quelle._ppFigurPlatz.querySelector('canvas.hero-idle-canvas');
    if (!cv || !s.ziel.isConnected) return !!s.heim;
    const r = cv.getBoundingClientRect(), z = s.ziel.getBoundingClientRect(); if (!(r.width > 0) || !(z.width > 0)) return !!s.heim;
    s.P = r.width / s.fw; s.heim = { x: (r.left + r.width / 2) / s.S, y: r.bottom / s.S };
    s.zl = { x: (z.left + z.width / 2) / s.S, y: (z.top + z.height * 0.34) / s.S, fuss: (z.top + z.height * 0.52) / s.S, w: z.width / s.S }; return true;
  }

  function zeichne(s, t, dt) {
    s.g.clearRect(0, 0, s.W, s.H);
    if (!s.quelle.isConnected || !lage(s)) return false;
    const { heim: h, zl: z, dir, k } = s, riese = s.riese, fusszeile = z.y + s.fh * s.P / s.S * 0.45, einmal = (n, f) => { if (!s.mal[n]) { s.mal[n] = 1; f(); } };
    if (t < T.DA) verbergen(s); else zeigen(s);
    const schnell = t < T.AUSHOLEN; frameLesen(s, Math.floor(t / (schnell ? 34 : s.meta.frameMs || 62)));
    const x1 = z.x + dir * z.w * 0.95, y1 = fusszeile + 3;                    // Absprungpunkt vor dem Ziel
    const xs = z.x + dir * z.w * 0.4, ys = fusszeile;                         // Stelle am Gegner
    const xa = z.x + dir * 72 * k, ya = fusszeile;                              // Ausholpunkt
    let x = h.x, y = h.y, spur = false, vorn = [];
    if (t < T.LAUF) {                                                         // Wut: dreimal aufstampfen
      const n = Math.floor(t / 150), u = (t - n * 150) / 150; y = h.y - (u < 0.5 ? Math.round(Math.sin(u * 2 * Math.PI) * 6) : 0);
      if (u >= 0.5) einmal('st' + n, () => { staub(s, h.x, h.y, 6); s.ruck = { t, d: 120, a: 1 }; });
      if (Math.floor(t / 90) % 3) vorn.push(() => bild(s, WUT, { r: ROT[1] }, x + s.fw * s.P / s.S * 0.3, y - s.fh * s.P / s.S - 5));
    } else if (t < T.SPRUNG) {                                                // Sprint
      const u = (t - T.LAUF) / (T.SPRUNG - T.LAUF), e = 0.5 * u + 0.5 * u * u * u; x = lerp(h.x, x1, e); y = lerp(h.y, y1, e) - Math.abs(Math.sin(t / 45)) * 3; spur = true; staub(s, x + dir * 5, y + 1, 1);
    } else if (t < T.HAGEL) {                                                 // Absprung
      const u = (t - T.SPRUNG) / (T.HAGEL - T.SPRUNG); x = lerp(x1, xs, u); y = lerp(y1, ys, u) - Math.sin(u * Math.PI) * 22; spur = true;
      einmal('ab', () => { staub(s, x1, y1, 8); s.wellen.push({ x: x1, y: y1, t, d: 320, r0: 4, r1: 22 * k, dicke: 2, farbe: STAUB[0] }); });
    } else if (t < T.AUSHOLEN) {                                              // Schlaghagel
      const i = Math.min(5, Math.floor((t - T.HAGEL) / T.SCHLAG)), u = (t - T.HAGEL - i * T.SCHLAG) / T.SCHLAG, m = i % 2 ? -dir : dir;
      einmal('h' + i, () => { s.hy = z.y + rr(-7, 7); s.fy = rr(-3, 3); s.dreh = rr(0, 1); funken(s, z.x, s.hy, 9, GOLD, 40, 110); s.ruck = { t, d: 70, a: 1 }; });
      x = z.x + m * z.w * 0.5; y = ys + s.fy; figur(s, z.x + dir * z.w * 0.62, ys + s.hy - z.y, CREME, i & 1); figur(s, z.x - dir * z.w * 0.5, ys - s.hy + z.y, BLAU, i & 1);
      vorn.push(() => { const X = z.x + m * lerp(20, 6, k01(u * 1.6)) * k; schlagstern(s, z.x + m * 3, s.hy, k * (u < 0.5 ? 13 : 9), [GOLD[3], GOLD[2], GOLD[0]], s.dreh); bild(s, FAUST, HAUT, m > 0 ? X - 4 : X - 13, s.hy - 5, m < 0); for (let l = 0; l < 3; l++) zelle(s, m > 0 ? X + 15 : X - 27, s.hy - 4 + l * 4, '#ffffff', 12, 1); });
    } else if (t < T.HEIM) {                                                  // Ausholen und Riesenfaust
      const u = k01((t - T.AUSHOLEN) / 200); x = lerp(xs, xa, 1 - (1 - u) * (1 - u)) - (t >= T.STOSS ? dir * 26 * k * k01((t - T.STOSS) / (T.EIN - T.STOSS)) : 0); y = lerp(ys, ya, u); spur = u < 1;
      const stoss = k01((t - T.STOSS) / (T.EIN - T.STOSS)), fx = z.x + dir * (t < T.STOSS ? k * lerp(20, 34, u) + (Math.floor(t / TAKT) & 1) : lerp(34 * k, 2, stoss * stoss)), fy = z.y - riese.length / 2;
      if (t < T.STOSS - 40) { const w = rr(0, 6.283), q = rr(26, 36) * k, L = 200, cx = z.x + dir * 58 * k; s.teile.push({ x: cx + Math.cos(w) * q, y: z.y + Math.sin(w) * q, vx: -Math.cos(w) * q * 1000 / L, vy: -Math.sin(w) * q * 1000 / L, g: 0, t: 0, L, farben: [GOLD[2], GOLD[1], GOLD[0]], gr: 2 }); }
      vorn.push(() => {
        const a = t - T.EIN;
        if (a >= 0 && a < 170) schlagstern(s, z.x, z.y, k * (a < 70 ? 34 : a < 120 ? 28 : 18), a < 40 ? [GOLD[1], GOLD[0], GOLD[0]] : [GOLD[3], GOLD[2], GOLD[0]], 0.2);
        if (a < 230) bild(s, riese, HAUT, dir > 0 ? fx - 6 : fx + 6 - riese[0].length, fy, dir < 0);
        if (t >= T.STOSS && a < 60) for (let l = 0; l < 5; l++) zelle(s, dir > 0 ? fx + riese[0].length - 4 : fx + 4 - riese[0].length - rd(24 * k), fy + 3 + l * rd(5 * k), '#ffffff', rd(24 * k), 1);
      });
      if (t >= T.EIN) einmal('ein', () => { funken(s, z.x, z.y, 60, GOLD, 60, 210, { gross: 0.5, L0: 300, L1: 700 }); staub(s, z.x, z.fuss, 12); s.ruck = { t, d: 380, a: 5 }; s.wellen.push({ x: z.x, y: z.fuss, t, d: 460, r0: 8, r1: 58 * k, dicke: 5 * k, farbe: GOLD[2] }, { x: z.x, y: z.fuss, t: t + 60, d: 380, r0: 6, r1: 38 * k, dicke: 3 * k, farbe: GOLD[0] }); });
    } else if (t < T.DA) {                                                    // Sprung zurück
      const u = (t - T.HEIM) / (T.DA - T.HEIM); x = lerp(xa - dir * 26 * k, h.x, u); y = lerp(ya, h.y, u) - Math.sin(u * Math.PI) * 30; spur = true;
    } else einmal('da', () => staub(s, h.x, h.y, 7));
    // Malen: Bodenwellen, Nachbilder, Figur, davor Fäuste und Funken
    s.wellen = s.wellen.filter((w) => { const u = (t - w.t) / w.d; if (u >= 1) return false; if (u > 0) { const e = 1 - (1 - u) * (1 - u); welle(s, w.x, w.y, lerp(w.r0, w.r1, e), Math.max(1, w.dicke * (1 - u)), w.farbe, u < 0.4 ? 1 : (1 - u) / 0.6); } return true; });
    if (spur) { s.spur.push([x, y]); if (s.spur.length > 7) s.spur.shift(); [6, 4, 2].forEach((n, i) => { const p = s.spur[s.spur.length - 1 - n]; if (p && Math.hypot(p[0] - x, p[1] - y) > 3) figur(s, p[0], p[1], i & 1 ? BLAU : CREME, i & 1); }); } else s.spur.length = 0;
    if (t < T.DA) figur(s, x, y);
    vorn.forEach((f) => f()); teileMalen(s, dt);
    if (s.brett) { const r = s.ruck, a = r ? t - r.t : 1e9; if (r && a < r.d) { const j = Math.floor(a / TAKT), q = r.a * s.S * (1 - a / r.d); s.brett.translate = `${rd((j & 1 ? -1 : 1) * q)}px ${rd((j & 1 ? 0.5 : -0.6) * q)}px`; s.gewackelt = true; } else if (s.gewackelt) { s.brett.translate = ''; s.gewackelt = false; } }
    return t < T.ENDE;
  }

  /** Brett-Stil fürs Wackeln (Kinder von `.board-center`, app-fx-60 `ppFxBrettStil`); `null` am Handy. */
  function brettStil() { try { return root.matchMedia('(pointer: coarse)').matches || !root.ppFxBrettStil ? null : root.ppFxBrettStil(document.querySelector('.board-center')); } catch (e) { return null; } }

  /** `o`: { quelleEl, zielEl } (Zonen) — false, wenn die Figur nicht laufen kann. */
  root.ppFx135Start = function (o) {
    try {
      if (!erlaubt() || !o || !o.quelleEl || !o.zielEl || o.quelleEl === o.zielEl || !root.ppFx27KannFigur || !root.ppFx27KannFigur(o.quelleEl)) return false;
      const E = o.quelleEl._ppFigurPlatz._ppEintrag; if (!E || !E.img || !E.meta || !(E.meta.frameWidth > 0)) return false;
      SZENEN.filter((q) => q.quelle === o.quelleEl).forEach(aufraeumen);
      const z = o.zielEl.getBoundingClientRect(), q = o.quelleEl.getBoundingClientRect();
      const ph = root.ppFxHeldPixel ? root.ppFxHeldPixel({ x: z.left + z.width / 2, y: z.top + z.height / 2 }).px : 3, S = Math.max(2, rd(ph)), k = Math.min(1, Math.max(0.5, ph / S)), W = Math.max(64, window.innerWidth), H = Math.max(64, window.innerHeight);
      const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
      const fw = E.meta.frameWidth, fh = E.meta.frameHeight, [cvs, g] = mk(W, H), [fc, fg] = mk(fw, fh), [gc, gg] = mk(fw, fh);
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus'); cvs.className = 'pp-fx135';
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      const s = { quelle: o.quelleEl, ziel: o.zielEl, E, meta: E.meta, fw, fh, S, k, riese: k > 0.83 ? RIESE : RIESE_KLEIN, W, H, cvs, g, fc, fg, gc, gg, dir: q.left + q.width / 2 >= z.left + z.width / 2 ? 1 : -1, teile: [], wellen: [], spur: [], mal: {}, zeitgeber: [], brett: brettStil() };
      if (!lage(s)) return false;
      document.body.appendChild(cvs); SZENEN.push(s); s.sicher = setTimeout(() => aufraeumen(s), MAX_MS);
      const ton = (ms, name, volume, rate) => s.zeitgeber.push(setTimeout(() => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, volume, rate }); } catch (e) { /* stumm */ } }, ms));
      for (let i = 0; i < 3; i++) { ton(75 + i * 150, 'footstep', 1, 0.7); ton(75 + i * 150, 'heavy_impact', 0.22, 1.4); }
      ton(T.LAUF, 'elem_wind', 0.5, 1.4); for (let i = 0; i < 4; i++) ton(T.LAUF + i * 90, 'footstep', 0.7, 1.4);
      ton(T.SPRUNG, 'booster_umpf', 0.6, 1.2);
      for (let i = 0; i < 6; i++) ton(T.HAGEL + i * T.SCHLAG, 'attack_ram', 0.45, 1.25 + i * 0.06);
      ton(T.AUSHOLEN, 'booster_buildup', 0.45, 1.9);
      ton(T.EIN, 'attack_ram', 0.9, 0.7); ton(T.EIN, 'heavy_impact', 0.85, 0.8);
      ton(T.HEIM, 'elem_wind', 0.35, 1.5); ton(T.DA, 'footstep', 0.9, 0.8);
      const t0 = performance.now(), raf = root.ppTaktRaf || root.requestAnimationFrame; let bildNr = -1, vor = 0;
      const schritt = () => {
        if (s.tot) return;
        const t = performance.now() - t0, nr = Math.floor(t / TAKT);
        if (nr !== bildNr) { bildNr = nr; let weiter = false; try { weiter = zeichne(s, t, Math.min(100, t - vor)); } catch (e) { weiter = false; } vor = t; if (!weiter) { aufraeumen(s); return; } }
        raf(schritt);
      };
      schritt();
      return !s.tot;
    } catch (e) { return false; }
  };
})(window);
