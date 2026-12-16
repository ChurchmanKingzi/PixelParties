// ═════════════════════════════════════════════════════════════════
//  app-fx-117 — Creepy Clown in the Box   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, Handler in app-board.jsx): `play_creepy_clown` `{ owner, heroIdx, to: { owner, heroIdx, zoneSlot } }` (cards/effects/creepy-clown-in-the-box.js).
//  `owner`/`heroIdx` = die Surprise Zone des Surprise-Nutzers (Quelle), `to` = der Angreifer (Held bei Attack/Spell: `zoneSlot` < 0, Kreatur bei Creature-Effekt: Support Zone).
//  Die Kiste an der Surprise Zone ruckelt, der Deckel springt auf — und der Sprite des „The Creepy Clown of Heaven" (`data/creature-animations`) SCHIESST an einer Sprungfeder aus der Kiste,
//  beschleunigt quer über das Brett und KRACHT in den Angreifer. Aufprall: weißer Bildschirmblitz (Dither), Sternenblitz, zwei dicke Druckwellen, Splitter, Konfetti, Brett-Wackeln
//  (Desktop; `ppFxBrettStil`, ganze Pixel; `__ppFx117KeinShake` aus). Der Clown prallt ab, taumelt zurück, die Feder schnellt in die Kiste zurück, er löst sich im Dither auf.
//  Zeiten (ms ab Start, spiegeln PP_FX117 und `AUFPRALL_MS` im Skript): Ruckeln 0–260 · Deckel auf 200 · Flug 260–760 (beschleunigt) · AUFPRALL 760 · Abprall 760–1100 · Auflösen 1100–1400 · Konfetti bis 1500.
//  PIXELGRÖSSE: Rasterzelle S = max(2, round(Hero-Pixel)) (`ppFxHeldPixel` am Angreifer); der Clown steht im Creature-Maßstab des Brettes (`meta.boardScale` × Hero-Pixel × 1,4, auf 1/8 gerundet);
//  Positionen rasten auf S. Kein Drehen, kein Alpha (Auflösen/Hof per Bayer-Dither), harte Kanten, Palettenfarben.
//  Rückfall (Animationen aus, Retro, `__ppFx117Aus`, Sheet fehlt): `ppFx117Start` gibt false zurück — der Server wartet gleich lang, die Karte wirkt trotzdem.
//  Klänge: Ruckeln `pull_swell`; Deckel `status_remove`; Feder dehnt sich `pull_note` (tief); Flug `elem_wind` (hoch); AUFPRALL `heavy_impact` + `attack_ram` + `critical_strike` + `pull_shatter`;
//  Konfetti `pull_sparkle` (zweimal); Abprall `summon` (hoch); Auflösen `status_remove`.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const T_RUCK = 0, T_DECKEL = 200, T_FLUG = 260, T_AUFPRALL = 760, T_ABPRALL = 1100, T_AUF = 1400, TOTAL_MS = 1500, MAX_MS = 5000;
  root.PP_FX117 = { TOTAL_MS, T_AUFPRALL };
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bay = (x, y) => (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16;
  const F = {
    weiss: '#ffffff', hellGrau: '#e6e6e6', grau: '#a8a8a8', rand: '#1f0f04', gelb: '#fad54a', orange: '#ff7d00', rot: '#c80000', hellRot: '#ef2929', dunkelRot: '#780000', tiefRot: '#5b0102', kern: '#2a0404',
    gruen: '#4ceb70', cyan: '#66d9ff', lila: '#a040ff', blitz: '#ff491a',
  };
  const KONFETTI = [F.blitz, F.gelb, F.gruen, F.cyan, F.lila, F.weiss];
  const rd = Math.round;
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const aus = (u) => 1 - (1 - k01(u)) * (1 - k01(u));
  const ein = (u) => k01(u) * k01(u);
  const hash = (a, b) => { let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const SZENEN = [];
  const FIGUR = 'The Creepy Clown of Heaven';

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) return setTimeout(f, ms); f();
    return null;
  }
  function erlaubt() { return !(root.__ppFx117Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false || !root.HeroIdleAnims); }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top, r: r.right, b: r.bottom }; };

  function aufraeumen(s) {
    if (!s || s.tot) return;
    s.tot = true;
    const i = SZENEN.indexOf(s); if (i >= 0) SZENEN.splice(i, 1);
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    (s.zeitgeber || []).forEach((h) => { try { clearTimeout(h); } catch (e) { /* weg */ } });
    try { if (s.brett) s.brett.style.translate = ''; } catch (e) { /* weg */ }
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
  }

  function platzierung(e) {
    const meta = e.meta, kern = e.kern || {}, fw = meta.frameWidth, fh = meta.frameHeight;
    const zahl = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
    const x0 = kern.x0 != null ? kern.x0 : 0, x1 = kern.x1 != null ? kern.x1 : fw;
    return {
      img: e.img, fw, fh, frames: Math.max(1, meta.frames | 0), ms: Math.max(16, Number(meta.frameMs) || 70), vert: meta.layout === 'vertical',
      mitteX: zahl(meta.anchorX) ?? zahl(meta.faceX) ?? zahl(kern.kopfX) ?? (x0 + Math.max(1, x1 - x0) / 2),
      massstab: zahl(meta.boardScale) > 0 ? meta.boardScale : 0.75,
    };
  }
  function holeSheet(name, fertig) {
    try {
      const HA = root.HeroIdleAnims, key = HA.kreaturKey(name), ein0 = HA.schonDa(key);
      if (ein0 && ein0.meta && ein0.img) { fertig(ein0); return; }
      Promise.resolve(HA.hole(key)).then((e) => { if (e && e.meta && e.img) fertig(e); }).catch(() => { /* ohne Sheet */ });
    } catch (e) { /* ohne Sheet */ }
  }

  function zelle(s, x, y, farbe, w, h) { s.g.fillStyle = farbe; s.g.fillRect(x * s.S, y * s.S, (w || 1) * s.S, (h || 1) * s.S); }
  function stern(s, zx, zy, gross, farbe) {
    zelle(s, zx, zy, farbe);
    zelle(s, zx - 1, zy, farbe); zelle(s, zx + 1, zy, farbe); zelle(s, zx, zy - 1, farbe); zelle(s, zx, zy + 1, farbe);
    if (gross) { zelle(s, zx - 2, zy, farbe); zelle(s, zx + 2, zy, farbe); zelle(s, zx, zy - 2, farbe); zelle(s, zx, zy + 2, farbe); }
  }
  /** Zellenlinie (Bresenham) von (x0, y0) nach (x1, y1) in Zellen. */
  function linie(s, x0, y0, x1, y1, farbe) {
    let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy, n = 0;
    for (;;) {
      zelle(s, x0, y0, farbe);
      if ((x0 === x1 && y0 === y1) || ++n > 600) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  /** Die Kiste: Körper, Deckel (zu / aufgeklappt), Ruckeln links/rechts. Mitte unten = (cx, cy) in Zellen. */
  function kiste(s, cx, cy, t) {
    const w = 16, h = 9;
    const ruck = t < T_FLUG ? (Math.floor(t / TAKT) % 2 ? 1 : -1) * (t < T_DECKEL ? 1 : 0) : 0;
    const x0 = cx - w / 2 + ruck, y0 = cy - h;
    zelle(s, x0 - 1, y0 - 1, F.rand, w + 2, h + 2);                              // Rahmen
    zelle(s, x0, y0, F.rot, w, h);
    zelle(s, x0, y0, F.hellRot, w, 1);                                            // Kante oben
    zelle(s, x0, y0 + h - 2, F.dunkelRot, w, 2);                                  // Schatten unten
    zelle(s, x0 + 2, y0 + 3, F.gelb, w - 4, 1);                                   // Zierstreifen
    zelle(s, x0 + w / 2 - 1, y0 + 2, F.gelb, 2, 3);                               // Schloss
    if (t < T_DECKEL) {
      zelle(s, x0 - 1, y0 - 4, F.rand, w + 2, 4); zelle(s, x0, y0 - 3, F.dunkelRot, w, 3); zelle(s, x0, y0 - 3, F.hellRot, w, 1);   // Deckel zu
    } else {
      const auf = k01((t - T_DECKEL) / 80);                                       // Deckel klappt hoch (links angeschlagen, hoch gestellt)
      const hoch = rd(auf * 6);
      zelle(s, x0 - 1, y0 - 2 - hoch, F.rand, 4, 3 + hoch); zelle(s, x0, y0 - 1 - hoch, F.dunkelRot, 2, 2 + hoch);
      zelle(s, x0 + w - 3, y0 - 1, F.rand, 4, 2); zelle(s, x0 + w - 2, y0 - 1, F.tiefRot, 2, 1);
    }
  }

  /** Sprungfeder: Zickzack von (ax, ay) nach (bx, by) in Zellen; `dehn` 0..1 verlängert die Windungen. */
  function feder(s, ax, ay, bx, by, dichte) {
    const dist = Math.hypot(bx - ax, by - ay);
    if (dist < 3) return;
    const n = Math.max(3, Math.round(dist / 4)), nx = -(by - ay) / dist, ny = (bx - ax) / dist, amp = Math.max(2, Math.min(4, rd(5 - dist / 40)));
    let px = ax, py = ay;
    for (let k = 1; k <= n; k++) {
      const u = k / n, off = (k === n ? 0 : (k & 1 ? 1 : -1)) * amp;
      const qx = rd(ax + (bx - ax) * u + nx * off), qy = rd(ay + (by - ay) * u + ny * off);
      if (dichte >= 0.99 || bay(qx, qy) <= dichte) { linie(s, px + 1, py + 1, qx + 1, qy + 1, F.rand); }
      px = qx; py = qy;
    }
    px = ax; py = ay;
    for (let k = 1; k <= n; k++) {
      const u = k / n, off = (k === n ? 0 : (k & 1 ? 1 : -1)) * amp;
      const qx = rd(ax + (bx - ax) * u + nx * off), qy = rd(ay + (by - ay) * u + ny * off);
      if (dichte >= 0.99 || bay(qx, qy) <= dichte) { linie(s, px, py, qx, qy, k & 1 ? F.hellGrau : F.grau); }
      px = qx; py = qy;
    }
  }

  /** Der Clown (Idle-Sprite), Mittelpunkt bei (mx, my) Bildschirm-Pixel; `sicht` 0..1 per Bayer-Dither (Quellpixel). */
  function clown(s, mx, my, t, sicht) {
    const E = s.fig;
    if (!E) return;
    const frame = Math.floor(t / E.ms) % E.frames;
    const dw = Math.max(1, rd(E.fw * E.P)), dh = Math.max(1, rd(E.fh * E.P));
    const dx = rd(rd(mx / s.S) * s.S - dw / 2), dy = rd(rd(my / s.S) * s.S - dh / 2);
    const sx = E.vert ? 0 : frame * E.fw, sy = E.vert ? frame * E.fh : 0;
    if (sicht >= 0.99) { s.g.drawImage(E.img, sx, sy, E.fw, E.fh, dx, dy, dw, dh); return; }
    E.tg.clearRect(0, 0, E.fw, E.fh);
    E.tg.drawImage(E.img, sx, sy, E.fw, E.fh, 0, 0, E.fw, E.fh);
    const id = E.tg.getImageData(0, 0, E.fw, E.fh), d = id.data;
    for (let y = 0; y < E.fh; y++) for (let x = 0; x < E.fw; x++) if (bay(x, y) > sicht) d[(y * E.fw + x) * 4 + 3] = 0;
    E.tg.putImageData(id, 0, 0);
    s.g.drawImage(E.tc, 0, 0, E.fw, E.fh, dx, dy, dw, dh);
  }

  // ── Der Aufprall ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
  function ring(s, cx, cy, r, dick, farbe, sicht) {
    const ry = Math.max(3, rd(r * 0.5)), ri = Math.max(1, r - dick), ryi = Math.max(1, ry - Math.max(1, rd(dick * 0.6)));
    for (let y = -ry; y <= ry; y++) for (let x = -r; x <= r; x++) {
      if ((x * x) / (r * r) + (y * y) / (ry * ry) > 1) continue;
      if ((x * x) / (ri * ri) + (y * y) / (ryi * ryi) < 1) continue;
      if (sicht < 0.99 && bay(cx + x, cy + y) > sicht) continue;
      zelle(s, cx + x, cy + y, farbe);
    }
  }
  const SPLITTER = Array.from({ length: 20 }, (_, n) => ({ ang: hash(n, 1) * Math.PI * 2, v: 0.45 + hash(n, 3) * 0.75, farbe: n % 4, gr: n % 3 === 0 ? 2 : 1 }));
  const SPLITTER_FARBE = [F.weiss, F.gelb, F.orange, F.grau];
  const KONFETTI_N = 34;
  function aufprall(s, cx, cy, a) {
    if (a < 0) return;
    const gross = Math.max(10, rd(s.ziel.w / s.S * 0.5));
    // Sternenblitz in den ersten 5 Bildern
    if (a < 170) {
      const r = 3 + rd(aus(a / 170) * gross * 0.7);
      for (let n = 0; n < 8; n++) {
        const w = (n / 8) * Math.PI * 2 + 0.2, l = r * (n & 1 ? 1 : 0.62);
        for (let q = 2; q <= l; q++) zelle(s, cx + rd(Math.cos(w) * q), cy + rd(Math.sin(w) * q * 0.8), a < 70 ? F.weiss : F.gelb, q < 4 ? 2 : 1, q < 4 ? 2 : 1);
      }
    }
    // zwei Druckwellen, die zweite mit 90 ms Versatz: weiß → gelb → orange
    for (let w = 0; w < 2; w++) {
      const u = (a - w * 90) / 460;
      if (u < 0 || u > 1) continue;
      ring(s, cx, cy, 4 + rd(aus(u) * gross * (2.6 - w * 0.7)), 3 - w, u < 0.25 ? F.weiss : u < 0.6 ? F.gelb : F.orange, k01(1.25 - u));
    }
    // Splitter im Bogen (fallen unter der Schwerkraft)
    if (a < 520) {
      for (const sp of SPLITTER) {
        const u = a / 520, wx = Math.cos(sp.ang) * sp.v * gross * 1.7 * aus(u), wy = Math.sin(sp.ang) * sp.v * gross * 1.1 * aus(u) + 14 * u * u * sp.v;
        const px = cx + rd(wx), py = cy + rd(wy);
        if (u > 0.6 && bay(px, py) > 1 - (u - 0.6) / 0.4) continue;
        zelle(s, px, py, SPLITTER_FARBE[sp.farbe], sp.gr, sp.gr);
      }
    }
    // Konfetti: bunte Zellen, wirbeln auf und segeln herab (bis 740 ms nach dem Aufprall)
    if (a < 740) {
      for (let n = 0; n < KONFETTI_N; n++) {
        const u = a / 740, ang = hash(n, 9) * Math.PI * 2, v = 0.3 + hash(n, 4) * 0.9;
        const px = cx + rd(Math.cos(ang) * v * gross * 1.6 * aus(u * 1.2) + Math.sin(a / 90 + n) * 1.5);
        const py = cy + rd(Math.sin(ang) * v * gross * 0.9 * aus(u * 1.2) + u * u * 16 * (0.4 + hash(n, 6)) - (1 - u) * 6 * v);
        if (u > 0.7 && bay(px, py) > 1 - (u - 0.7) / 0.3) continue;
        zelle(s, px, py, KONFETTI[n % KONFETTI.length], 1 + (n & 1), 1);
      }
    }
  }
  /** Weißer Bildschirmblitz (Dither, 3 Bilder). */
  function blitz(s, a) {
    if (a < 0 || a > 3 * TAKT) return;
    const dichte = a < TAKT ? 0.7 : a < 2 * TAKT ? 0.4 : 0.18;
    for (let y = 0; y < Math.ceil(s.Hh / s.S); y++) for (let x = 0; x < Math.ceil(s.W / s.S); x++) if (bay(x, y) <= dichte) zelle(s, x, y, F.weiss);
  }

  /** Mittelpunkt des Clowns zur Zeit t (Bildschirm-Pixel) und ob er sichtbar ist. */
  function lage(s, t) {
    const a = s.quelle, z = s.ziel;
    if (t < T_FLUG) return { x: a.x, y: a.y, sicht: 0 };
    if (t < T_AUFPRALL) {
      const u = ein((t - T_FLUG) / (T_AUFPRALL - T_FLUG));                       // beschleunigt
      return { x: a.x + (z.x - a.x) * u, y: a.y + (z.y - a.y) * u - Math.sin(u * Math.PI) * s.ziel.h * 0.25, sicht: 1 };
    }
    if (t < T_ABPRALL) {                                                          // prallt ab, taumelt nach hinten-unten, die Feder zieht ihn zurück
      const u = aus((t - T_AUFPRALL) / (T_ABPRALL - T_AUFPRALL)), b = u * (1 - u) * 4;
      const rx = z.x + (a.x - z.x) * 0.32 * u, ry = z.y + (a.y - z.y) * 0.32 * u;
      return { x: rx, y: ry - b * s.ziel.h * 0.12 + u * u * s.ziel.h * 0.18, sicht: 1 };
    }
    const u = k01((t - T_ABPRALL) / (T_AUF - T_ABPRALL));
    const rx = z.x + (a.x - z.x) * 0.32, ry = z.y + (a.y - z.y) * 0.32 + s.ziel.h * 0.18;
    return { x: rx, y: ry + u * s.ziel.h * 0.06, sicht: 1 - u };
  }

  function zeichne(s, t) {
    const { S, g } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    const bx = rd(s.quelle.x / S), by = rd((s.quelle.y + s.quelle.h * 0.3) / S);
    // Kiste + Feder (hinter dem Clown)
    kiste(s, bx, by, t);
    const L = lage(s, t);
    if (t >= T_DECKEL && L.sicht > 0) {
      const fussX = rd(L.x / S), fussY = rd((L.y + (s.fig ? s.fig.fh * s.fig.P * 0.42 : 0)) / S);
      const dichte = t < T_ABPRALL ? 1 : 1 - k01((t - T_ABPRALL - 100) / 220);
      if (dichte > 0.02) feder(s, bx, by - 8, fussX, fussY, dichte);
    }
    // Aufprall-Boden: Blitz unter dem Clown
    const a = t - T_AUFPRALL;
    if (t >= T_FLUG && L.sicht > 0) {
      // Spur beim Flug: zwei Nachbilder per Dither
      if (t < T_AUFPRALL) {
        for (let k = 2; k >= 1; k--) {
          const tt = t - k * 33; if (tt < T_FLUG) continue;
          const Lk = lage(s, tt);
          clown(s, Lk.x, Lk.y, t, 0.5 - k * 0.15);
        }
      }
      clown(s, L.x, L.y, t, L.sicht);
    }
    if (a >= 0) {
      aufprall(s, rd(s.ziel.x / S), rd((s.ziel.y - s.ziel.h * 0.05) / S), a);
      blitz(s, a);
    }
    // Brett-Wackeln beim Aufprall
    if (s.brett) {
      let dx = 0, dy = 0;
      if (a >= 0 && a < 360) {
        const n = Math.floor(a / TAKT), amp = Math.max(2, 12 * (1 - a / 360));
        dx = rd((hash(n, 1) - 0.5) * 2 * amp); dy = rd((hash(n, 2) - 0.5) * 2 * amp * 0.6);
      }
      s.brett.style.translate = dx || dy ? `${dx}px ${dy}px` : '';
    }
    if (t >= TOTAL_MS + 60) { aufraeumen(s); return false; }
    return true;
  }

  function brettStil() {
    try {
      const handy = root.matchMedia && root.matchMedia('(pointer: coarse)').matches, ruhig = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (handy || ruhig || root.__ppFx117KeinShake || !root.ppFxBrettStil) return null;
      const stil = root.ppFxBrettStil(document.querySelector('.board-center'));
      return stil ? { style: stil } : null;
    } catch (e) { return null; }
  }

  /** `o`: { boxEl, targetEl } — false, wenn nichts gezeigt werden kann. */
  root.ppFx117Start = function (o) {
    try {
      if (!erlaubt() || !o || !o.boxEl || !o.targetEl) return false;
      const bm = mitte(o.boxEl), tm = mitte(o.targetEl);
      const ph = root.ppFxHeldPixel ? root.ppFxHeldPixel({ x: tm.x, y: tm.y }).px : 3, S = Math.max(2, rd(ph));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = {
        tot: false, S, W, Hh, cvs, g, zeitgeber: [], t0: null, fig: null, brett: brettStil(),
        quelle: { x: bm.x, y: bm.y, w: bm.w, h: bm.h }, ziel: { x: tm.x, y: tm.y, w: tm.w, h: tm.h },
      };
      SZENEN.push(s);
      s.sicher = setTimeout(() => aufraeumen(s), MAX_MS);
      holeSheet(FIGUR, (e) => {
        if (s.tot) return;
        const E = platzierung(e), P = Math.max(0.5, Math.round(ph * E.massstab * 1.4 * 8) / 8);
        const tc = document.createElement('canvas'); tc.width = E.fw; tc.height = E.fh;
        const tg = tc.getContext('2d', { willReadFrequently: true }); tg.imageSmoothingEnabled = false;
        s.fig = { ...E, P, tc, tg };
        losgehen(s);
      });
      return true;
    } catch (err) { return false; }
  };

  function losgehen(s) {
    const T = (ms, name, opts) => { const h = klang(name, opts, ms); if (h) s.zeitgeber.push(h); };
    T(T_RUCK, 'pull_swell', { rate: 1.3, volume: 0.3 });
    T(T_DECKEL, 'status_remove', { rate: 1.7, volume: 0.35 });
    T(T_DECKEL + 20, 'pull_note', { rate: 0.6, volume: 0.35 });
    T(T_FLUG, 'elem_wind', { rate: 1.5, volume: 0.35 });
    T(T_FLUG + 120, 'pull_note', { rate: 1.6, volume: 0.25 });
    T(T_AUFPRALL, 'heavy_impact', { rate: 0.6, volume: 1.15 });
    T(T_AUFPRALL, 'attack_ram', { rate: 0.8, volume: 0.9 });
    T(T_AUFPRALL, 'critical_strike', { rate: 0.8, volume: 0.8 });
    T(T_AUFPRALL + 20, 'pull_shatter', { rate: 0.85, volume: 0.6 });
    T(T_AUFPRALL + 120, 'pull_sparkle', { rate: 1.2, volume: 0.35 });
    T(T_AUFPRALL + 300, 'pull_sparkle', { rate: 1.5, volume: 0.3 });
    T(T_ABPRALL - 150, 'summon', { rate: 1.8, volume: 0.22 });
    T(T_ABPRALL + 150, 'status_remove', { rate: 1.1, volume: 0.25 });
    s.t0 = performance.now();
    const raf = root.ppTaktRaf || root.requestAnimationFrame;
    let nr = -1;
    const schritt = () => {
      if (s.tot) return;
      const jetzt = performance.now(), n = Math.floor(jetzt / TAKT);
      if (n !== nr) {
        nr = n;
        try { if (!zeichne(s, jetzt - s.t0)) return; } catch (err) { aufraeumen(s); return; }
      }
      raf(schritt);
    };
    schritt();
  }
  root.ppFx117Aktiv = () => SZENEN.length > 0;
})(window);
