// ═════════════════════════════════════════════════════════════════
//  app-fx-121 — Inverted Levitation   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, Handler in app-board.jsx): `play_inverted_levitation` `{ owner, heroIdx }` (cards/effects/inverted-levitation.js, `WARTE_MS` ≥ `T_FREI`). Ziel ist der Held,
//  dessen Schaden zur Heilung wird. Die SANFTE Schwester von Anti Grav Trap (app-fx-114): gleiche Figurenmechanik, aber ohne Aufprall und Wackeln.
//  Am Boden entsteht ein mintgrünes Schwebefeld (Ring aus harten Zellen, Bayer-Dither darin), kleine Aufwärtspfeile steigen auf. DIE FIGUR SCHWEBT: der echte Sprite des Helden (`zone._ppFigurPlatz`,
//  für die Dauer verborgen) steigt langsam auf, wird in Vierteldrehungen (0° → 90° → 180°, pixelgenau, keine Zwischenwinkel) auf den Kopf gedreht und hängt dort einen Moment (1-Pixel-Wippen).
//  Dabei erscheinen drei ROTE Schadens-Zeichen (X, 7×7 Zellen) in der Luft um sie; sie blinken weiß, werden GRÜN zu Heil-Kreuzen („+") und sinken in die Figur ein (Dither-Auflösung, kleine
//  grüne Funkelsterne). Die Figur leuchtet dabei im grünen Dither-Muster (nie Alpha). Dann dreht sie sich zurück (180° → 90° → 0°) und wird behutsam abgesetzt (sanfte Kurve, nur ein Ring und
//  vier kleine Staubwölkchen am Boden). Danach läuft die Heilung. Ohne Figur (verdeckt, Sheet fehlt) läuft der Rest unverändert.
//  Zeiten (ms ab Start): Feld 0–400 · Aufstieg 100–800 · Vierteldrehung 850 · Kopfstand 950 · Hängen 950–1700 (Wandlung ab 1150, Einsinken 1300–1700) · Rückdrehung 1700/1780 · Absetzen 1700–2150 ·
//  Freigabe 2250 · Ausklang bis 2600. PIXELGRÖSSE: Rasterzelle S = max(2, round(Hero-Pixel)) (`ppFxHeldPixel` am Ziel); Positionen rasten auf S. Palettenfarben, harte Kanten.
//  Rückfall (Animationen aus, Retro, `__ppFx121Aus`): `ppFx121Start` gibt false zurück — der Server wartet gleich lang, die Karte wirkt trotzdem.
//  Klänge: Feld `elem_wind` (tief) + `pull_swell`; Figur hebt ab `elem_wind` (hoch, leise); je Vierteldrehung `pull_note`; Wandlung `pull_sparkle` ×3 (steigend); Einsinken `heal`;
//  Absetzen `summon` (hoch, leise) + `status_remove`.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const T_FELD = 400, TOTAL_MS = 2600, MAX_MS = 5000;
  const T_HEB0 = 100, T_HEB1 = 800, T_DREH = 850, T_KIPP = 950, T_WANDEL = 1150, T_EINSINK = 1300, T_ZURUECK = 1700, T_AUFRICHT = 1780, T_LAND = 2150, T_FREI = 2250;   // Figur
  root.PP_FX121 = { TOTAL_MS, T_FREI };

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bay = (x, y) => (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16;
  const F = { grau: '#a8a8a8', hellGrau: '#e6e6e6', orange: '#ff7d00', lila: '#a040ff', hellLila: '#d6b3f9', mint: '#92d3a9', cyan: '#66d9ff', gruen: '#4ceb70', gruenHell: '#b3f9b8', rot: '#ff491a', rotDunkel: '#8f0000', weiss: '#ffffff', rand: '#1f0f04', gelb: '#fad54a' };
  const rd = Math.round;
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const aus = (u) => 1 - (1 - k01(u)) * (1 - k01(u));
  const hash = (a, b) => { let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const PFEIL = ['..#..', '.###.', '#####', '..#..', '..#..'];                                  // ↑ in 5×5 Zellen
  const KREUZ = ['..###..', '..###..', '#######', '#######', '#######', '..###..', '..###..'];   // „+" 7×7, Balken 3 Zellen
  const SCHADEN = ['##...##', '###.###', '.#####.', '..###..', '.#####.', '###.###', '##...##'];  // „X" 7×7 — das Schadens-Zeichen
  const SPALTEN = [-0.3, 0, 0.3];                                                              // Pfeilspalten (Bruchteile der Zonenbreite)
  // die drei Zeichen schweben links/oben/rechts um die Figur und sinken ab `T_EINSINK + versatz` in sie ein
  const ZEICHEN = [{ dx: -0.75, dy: -0.15, versatz: 0 }, { dx: 0.05, dy: -0.85, versatz: 90 }, { dx: 0.75, dy: -0.1, versatz: 180 }];
  const SZENEN = [];

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) return setTimeout(f, ms); f();
    return null;
  }
  function erlaubt() { return !(root.__ppFx121Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top, r: r.right, b: r.bottom }; };

  function aufraeumen(s) {
    if (!s || s.tot) return;
    s.tot = true;
    const i = SZENEN.indexOf(s); if (i >= 0) SZENEN.splice(i, 1);
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    (s.zeitgeber || []).forEach((h) => { try { clearTimeout(h); } catch (e) { /* weg */ } });
    freigeben(s);
    try { if (s.brett) s.brett.style.translate = ''; } catch (e) { /* weg */ }
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
  }
  /** Die echte Figur wieder zeigen (nur, wenn WIR sie verborgen haben). */
  function freigeben(s) {
    try { if (s.fig && s.fig.versteckt) { s.fig.versteckt = false; const pl = s.fig.platz; if (pl && pl.isConnected && pl.style.visibility === 'hidden') pl.style.visibility = ''; } } catch (e) { /* weg */ }
  }

  function zelle(s, x, y, farbe, w, h) { s.g.fillStyle = farbe; s.g.fillRect(x * s.S, y * s.S, (w || 1) * s.S, (h || 1) * s.S); }
  /** Muster malen (Zeichen '#'), mit dunklem Schatten eine Zelle unten rechts; `dichte` 0..1 als Bayer-Dither. */
  function glyphe(s, muster, zx, zy, farbe, dichte, hell) {
    const d = dichte == null ? 1 : dichte;
    for (let j = 0; j < muster.length; j++) for (let i = 0; i < muster[j].length; i++) {
      if (muster[j][i] !== '#') continue;
      if (d < 1 && bay(zx + i, zy + j) > d) continue;
      zelle(s, zx + i + 1, zy + j + 1, F.rand);
    }
    for (let j = 0; j < muster.length; j++) for (let i = 0; i < muster[j].length; i++) {
      if (muster[j][i] !== '#') continue;
      if (d < 1 && bay(zx + i, zy + j) > d) continue;
      zelle(s, zx + i, zy + j, (hell && (i === 0 || j === 0 || muster[j][i - 1] !== '#' || (j > 0 && muster[j - 1][i] !== '#'))) ? hell : farbe);
    }
  }
  function stern(s, zx, zy, gross, farbe) {
    zelle(s, zx, zy, farbe);
    zelle(s, zx - 1, zy, farbe); zelle(s, zx + 1, zy, farbe); zelle(s, zx, zy - 1, farbe); zelle(s, zx, zy + 1, farbe);
    if (gross) { zelle(s, zx - 2, zy, farbe); zelle(s, zx + 2, zy, farbe); zelle(s, zx, zy - 2, farbe); zelle(s, zx, zy + 2, farbe); }
  }


  function feld(s, cx, cy, r, dichte, randFarbe) {
    const ry = Math.max(2, rd(r * 0.38));
    for (let y = -ry; y <= ry; y++) {
      const breite = Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))) * r;
      for (let x = -rd(breite); x <= rd(breite); x++) {
        const rand = Math.abs(x) >= rd(breite) - 1 || Math.abs(y) >= ry;
        const gx = cx + x, gy = cy + y;
        if (rand) { if (bay(gx, gy) <= Math.min(1, dichte * 1.6)) zelle(s, gx, gy, randFarbe); }
        else if (bay(gx, gy) <= dichte * 0.35) zelle(s, gx, gy, F.mint);
      }
    }
  }


  // ── Die schwebende Figur ──────────────────────────────────────────────────────────────────────────────────

  function frameLesen(fig) {
    const E = fig.E, meta = E.meta, fw = meta.frameWidth, fh = meta.frameHeight, vert = meta.layout === 'vertical';
    const frame = fig.platz._ppFrame | 0;
    fig.fg.clearRect(0, 0, fw, fh);
    fig.fg.drawImage(E.img, vert ? 0 : frame * fw, vert ? frame * fh : 0, fw, fh, 0, 0, fw, fh);
  }
  /** Umriss (Bildpunkte) der Figur im ersten Frame — Drehpunkt = Mitte dieses Kastens, bleibt über die ganze Animation gleich. */
  function umriss(fig) {
    const fw = fig.fw, fh = fig.fh, d = fig.fg.getImageData(0, 0, fw, fh).data;
    let x0 = fw, x1 = -1, y0 = fh, y1 = -1;
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) if (d[(y * fw + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { x0 = 0; x1 = fw - 1; y0 = 0; y1 = fh - 1; }
    return { x0, x1: x1 + 1, y0, y1: y1 + 1 };
  }
  /** 0 = aufrecht, 1 = Vierteldrehung, 2 = auf dem Kopf. */
  function pose(t) { return t < T_DREH ? 0 : t < T_KIPP ? 1 : t < T_ZURUECK ? 2 : t < T_AUFRICHT ? 1 : 0; }
  /** Höhe über dem Boden in Bildschirm-Pixeln (0..hoch): sanfter Aufstieg, Schweben mit 1-Pixel-Wippen, behutsames Absetzen (Smoothstep). */
  function hoehe(fig, t, hoch) {
    if (t < T_HEB0) return 0;
    if (t < T_HEB1) { const u = (t - T_HEB0) / (T_HEB1 - T_HEB0); return hoch * u * u * (3 - 2 * u); }
    const bob = Math.floor(t / 150) % 2 ? fig.P : 0;
    if (t < T_ZURUECK) return hoch + bob;
    if (t < T_LAND) { const u = (t - T_ZURUECK) / (T_LAND - T_ZURUECK); return hoch * (1 - u * u * (3 - 2 * u)); }
    return 0;
  }
  function posiere(fig, p, tint) {
    const { fw, fh, M, box } = fig, rg = fig.rg;
    const cx0 = rd((box.x0 + box.x1) / 2), cy0 = rd((box.y0 + box.y1) / 2), h = M / 2;
    rg.setTransform(1, 0, 0, 1, 0, 0); rg.clearRect(0, 0, M, M);
    if (p === 0) rg.setTransform(1, 0, 0, 1, h - cx0, h - cy0);
    else if (p === 1) rg.setTransform(0, 1, -1, 0, h + cy0, h - cx0);       // 90° im Uhrzeigersinn
    else rg.setTransform(-1, 0, 0, -1, h + cx0, h + cy0);                    // 180°
    rg.drawImage(fig.fc, 0, 0);
    rg.setTransform(1, 0, 0, 1, 0, 0);
    if (tint) { rg.globalCompositeOperation = 'source-atop'; rg.drawImage(tint === 'weiss' ? fig.musterW : fig.musterG, 0, 0); rg.globalCompositeOperation = 'source-over'; }
  }
  function schatten(s, cx, fuss, halb, dichte) {
    const ry = Math.max(1, rd(halb * 0.28));
    for (let y = -ry; y <= ry; y++) {
      const br = Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))) * halb;
      for (let x = -rd(br); x <= rd(br); x++) if (bay(cx + x, fuss + y) <= dichte) zelle(s, cx + x, fuss + y, F.rand);
    }
  }

  function ring(s, cx, cy, r, dick, farbe, sicht) {
    const ry = Math.max(3, rd(r * 0.36)), ri = Math.max(1, r - dick), ryi = Math.max(1, ry - Math.max(1, rd(dick * 0.6)));
    for (let y = -ry; y <= ry; y++) for (let x = -r; x <= r; x++) {
      if ((x * x) / (r * r) + (y * y) / (ry * ry) > 1) continue;
      if ((x * x) / (ri * ri) + (y * y) / (ryi * ryi) < 1) continue;
      if (sicht < 0.99 && bay(cx + x, cy + y) > sicht) continue;
      zelle(s, cx + x, cy + y, farbe);
    }
  }
  /** Staubwolke: Scheibe aus Zellen, unten dunkler, per Dither ausgeblendet. */
  function wolke(s, cx, cy, r, sicht) {
    for (let y = -r; y <= r; y++) for (let x = -Math.ceil(r * 1.4); x <= Math.ceil(r * 1.4); x++) {
      if ((x * x) / 1.96 + y * y > r * r) continue;
      if (bay(cx + x, cy + y) > sicht) continue;
      zelle(s, cx + x, cy + y, y > r * 0.35 ? F.grau : (x + y) & 1 ? F.weiss : F.hellGrau);
    }
  }

  /** Weiches Absetzen: ein flacher Ring und vier kleine Staubwölkchen (keine Risse, kein Blitz, kein Wackeln). */
  function absetzen(s, cx, fuss, halb, a) {
    if (a < 0) return;
    const u = a / 520;
    if (u < 1) ring(s, cx, fuss, 3 + rd(aus(u) * Math.max(10, halb) * 1.6), 2, u < 0.4 ? F.gruenHell : F.mint, k01(1.2 - u));
    if (a < 520) {
      for (let n = 0; n < 4; n++) {
        const seite = n & 1 ? 1 : -1, w = k01((a - n * 30) / 460);
        if (w <= 0 || w >= 1) continue;
        wolke(s, cx + seite * rd(halb * 0.5 + aus(w) * halb * (0.7 + (n >> 1) * 0.5)), fuss - 1 - rd(w * 4), 2 + (n >> 1), k01(0.8 - w * 0.8));
      }
    }
    if (a < 360) {
      for (let n = 0; n < 5; n++) {
        const ang = (n / 5) * Math.PI * 2 + hash(n, 4), rad = 3 + a / 50 + hash(n, 2) * 3, sx = cx + rd(Math.cos(ang) * rad * 1.6), sy = fuss - 2 + rd(Math.sin(ang) * rad * 0.6) - rd(a / 40);
        if (bay(sx, sy) > 1 - a / 360) continue;
        stern(s, sx, sy, false, n & 1 ? F.gruenHell : F.weiss);
      }
    }
  }

  function zeichneFigur(s, t) {
    const fig = s.fig;
    if (!fig || fig.weg) return;
    const pl = fig.platz, cv = pl.isConnected ? pl.querySelector('canvas.hero-idle-canvas') : null;
    if (!cv) { fig.weg = true; freigeben(s); return; }
    if (t >= T_FREI) { fig.weg = true; freigeben(s); return; }
    if (!fig.versteckt && pl.style.visibility !== 'hidden') { pl.style.visibility = 'hidden'; fig.versteckt = true; }
    const rc = cv.getBoundingClientRect();
    if (!(rc.width > 0)) return;
    const P = rc.width / fig.fw; fig.P = P;
    frameLesen(fig);
    const p = pose(t);
    const bw = (fig.box.x1 - fig.box.x0) * P, bh = (fig.box.y1 - fig.box.y0) * P;
    // Grün: sanftes Dither-Leuchten, solange die Schadens-Zeichen einsinken (kurzes Weiß beim Wandeln)
    let tint = null;
    if (t >= T_WANDEL && t < T_WANDEL + TAKT * 3) tint = Math.floor((t - T_WANDEL) / TAKT) % 2 ? 'weiss' : null;
    else if (t >= T_EINSINK && t < T_ZURUECK + 120) tint = Math.floor((t - T_EINSINK) / (TAKT * 3)) % 3 === 2 ? 'weiss' : 'gruen';
    posiere(fig, p, tint);
    const hoch = fig.hoch;
    let lift = hoehe(fig, t, hoch);
    lift = rd(lift / P) * P;                                                    // ganze Sprite-Pixel
    const ausBox = p === 1 ? Math.max(0, (bw - bh) / 2) : 0;                    // Vierteldrehung am Boden nicht unter die Fußlinie
    const pvx = rc.left + rd((fig.box.x0 + fig.box.x1) / 2) * P, pvy = rc.top + rd((fig.box.y0 + fig.box.y1) / 2) * P - lift - ausBox;
    const dim = Math.max(1, rd(fig.M * P)), dx = rd(pvx - (fig.M / 2) * P), dy = rd(pvy - (fig.M / 2) * P);
    s.figPos = { x: pvx, y: pvy, bw, bh };
    // Schatten am Boden: schrumpft mit der Höhe
    const fussZ = rd((rc.top + fig.box.y1 * P) / s.S), mitteZ = rd((rc.left + (fig.box.x0 + fig.box.x1) / 2 * P) / s.S);
    const hf = k01(lift / Math.max(1, hoch));
    schatten(s, mitteZ, fussZ, Math.max(3, rd(bw / s.S / 2 * (1 - hf * 0.45))), 0.5 - hf * 0.22);
    absetzen(s, mitteZ, fussZ, Math.max(6, rd(bw / s.S / 2)), t - T_LAND);
    s.g.drawImage(fig.rc, 0, 0, fig.M, fig.M, dx, dy, dim, dim);
  }

  function zeichne(s, t) {
    const { S, g } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    const cx = rd(s.ziel.x / S), fuss = rd((s.ziel.y + s.ziel.h * 0.38) / S), kopf = rd((s.ziel.y - s.ziel.h * 0.42) / S);
    const halb = Math.max(8, rd(s.ziel.w / S / 2));
    const ausK = t < T_FREI - 200 ? 1 : 1 - k01((t - (T_FREI - 200)) / (TOTAL_MS - (T_FREI - 200)));
    // ── Schwebefeld am Boden: zwei Ringe, der äußere folgt mit 120 ms Versatz ──
    const w1 = aus(t / 350), w2 = aus((t - 120) / 350);
    if (t < TOTAL_MS) {
      feld(s, cx, fuss, rd(halb * 0.9 * w2) + 1, ausK * 0.9, F.gruenHell);
      feld(s, cx, fuss, rd(halb * 0.6 * w1) + 1, ausK, F.mint);
    }
    // ── kleine Aufwärtspfeile steigen in drei Spalten auf, solange die Figur oben ist ──
    if (t > 60 && t < T_ZURUECK + 150) {
      SPALTEN.forEach((fx, i) => {
        for (let n = 0; n < 2; n++) {
          const dauer = 900 + i * 90, versatz = i * 140 + n * 450;
          if (t < versatz) continue;
          const u = ((t - versatz) % dauer + dauer) % dauer / dauer;
          const hoeh = fuss - kopf + 6;
          const zy = rd(fuss - u * hoeh) - 5, zx = cx + rd(fx * halb * 2) - 2;
          const sicht = ausK * (u < 0.2 ? u / 0.2 : u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1) * (t > T_ZURUECK ? k01(1 - (t - T_ZURUECK) / 150) : 1);
          if (sicht <= 0.05) continue;
          glyphe(s, PFEIL, zx, zy, (i + n) & 1 ? F.mint : F.gruenHell, sicht * 0.9, F.weiss);
        }
      });
    }
    // ── Die Figur selbst: schwebt auf, wird gedreht, hängt, wird behutsam abgesetzt ──
    zeichneFigur(s, t);
    if (!s.fig) { const hz = Math.max(8, rd(s.ziel.w / S / 3)); absetzen(s, cx, fuss, hz, t - T_LAND); s.figPos = { x: s.ziel.x, y: s.ziel.y - s.ziel.h * 0.2, bw: s.ziel.w * 0.6, bh: s.ziel.h * 0.6 }; }
    // ── Schadens-Zeichen: rot → weiß blinkend → grün (Heil-Kreuz) → sinken in die Figur ein ──
    const fp = s.figPos;
    if (fp && t >= T_KIPP && t < T_ZURUECK + 120) {
      ZEICHEN.forEach((z, k) => {
        const ax = rd((fp.x + z.dx * Math.max(fp.bw, 24) * 0.8) / S) - 3, ay = rd((fp.y + z.dy * Math.max(fp.bh, 24) * 0.9) / S) - 3;
        const wand = T_WANDEL + z.versatz, sink = T_EINSINK + z.versatz, ende = sink + 320;
        const aufgang = k01((t - T_KIPP - k * 60) / 120);
        if (aufgang <= 0) return;
        const schweb = (Math.floor(t / 130 + k) % 2) ? -1 : 0;
        if (t < wand) { glyphe(s, SCHADEN, ax, ay + schweb, F.rot, aufgang, F.gelb); return; }
        if (t < wand + TAKT * 3) { glyphe(s, SCHADEN, ax, ay + schweb, Math.floor((t - wand) / TAKT) % 2 ? F.weiss : F.rotDunkel, 1, F.weiss); return; }
        if (t < sink) { glyphe(s, KREUZ, ax, ay + schweb, F.gruen, 1, F.gruenHell); return; }
        const u = k01((t - sink) / (ende - sink)), px = rd(fp.x / S) - 3, py = rd(fp.y / S) - 3;
        const x = rd(ax + (px - ax) * aus(u)), y = rd(ay + schweb + (py - ay - schweb) * aus(u));
        if (u < 1) glyphe(s, KREUZ, x, y, F.gruen, 1 - u * 0.9, F.gruenHell);
        // kleine Funkelsterne beim Einsinken
        const a = t - (ende - 40);
        if (a >= 0 && a < 300) {
          for (let n = 0; n < 5; n++) {
            const ang = (n / 5) * Math.PI * 2 + hash(k, n) * 0.6, rad = 3 + a / 45 + hash(n, k) * 2;
            const sx = px + 3 + rd(Math.cos(ang) * rad), sy = py + 3 + rd(Math.sin(ang) * rad * 0.8);
            if (bay(sx, sy) > 1 - a / 300) continue;
            stern(s, sx, sy, a < 100, n & 1 ? F.gruenHell : F.weiss);
          }
        }
      });
    }
    if (t >= TOTAL_MS + 60) { aufraeumen(s); return false; }
    return true;
  }


  function figurVorbereiten(el) {
    try {
      const platz = el._ppFigurPlatz, E = platz && platz._ppEintrag;
      if (!platz || !platz.isConnected || !E || !E.img || !E.meta || platz.style.display === 'none' || !(E.meta.frameWidth > 0)) return null;
      const cv = platz.querySelector('canvas.hero-idle-canvas'), rc = cv ? cv.getBoundingClientRect() : null;
      if (!rc || !(rc.width > 0)) return null;
      const fw = E.meta.frameWidth, fh = E.meta.frameHeight;
      const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; return [c, x]; };
      const [fc, fg] = mk(fw, fh);
      const M = (fw + fh) & ~1;
      const [rcv, rg] = mk(M, M);
      const muster = (farbe, dichte) => { const [c, x] = mk(M, M); x.fillStyle = farbe; for (let y = 0; y < M; y++) for (let xx = 0; xx < M; xx++) if (bay(xx, y) <= dichte) x.fillRect(xx, y, 1, 1); return c; };
      const fig = { platz, E, fw, fh, M, fc, fg, rc: rcv, rg, versteckt: false, weg: false, P: rc.width / fw, box: null, hoch: 0, musterG: muster(F.gruen, 0.3), musterW: muster(F.weiss, 0.45) };
      frameLesen(fig);
      fig.box = umriss(fig);
      fig.hoch = Math.max(30, rd((fig.box.y1 - fig.box.y0) * fig.P * 0.85));
      return fig;
    } catch (e) { return null; }
  }


  /** `o`: { targetEl } — false, wenn nichts gezeigt werden kann. */
  root.ppFx121Start = function (o) {
    try {
      if (!erlaubt() || !o || !o.targetEl) return false;
      const tm = mitte(o.targetEl);
      const ph = root.ppFxHeldPixel ? root.ppFxHeldPixel({ x: tm.x, y: tm.y }).px : 3, S = Math.max(2, rd(ph));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = { tot: false, S, W, Hh, cvs, g, zeitgeber: [], t0: null, ziel: { x: tm.x, y: tm.y, w: tm.w, h: tm.h }, fig: figurVorbereiten(o.targetEl), figPos: null };
      SZENEN.push(s);
      s.sicher = setTimeout(() => aufraeumen(s), MAX_MS);
      const T = (ms, name, opts) => { const h = klang(name, opts, ms); if (h) s.zeitgeber.push(h); };
      T(0, 'elem_wind', { rate: 0.8, volume: 0.22 });
      T(60, 'pull_swell', { rate: 1.0, volume: 0.25 });
      if (s.fig) { T(T_HEB0, 'elem_wind', { rate: 1.3, volume: 0.2 }); T(T_DREH, 'pull_note', { rate: 1.0, volume: 0.22 }); T(T_KIPP, 'pull_note', { rate: 1.25, volume: 0.22 }); T(T_ZURUECK, 'pull_note', { rate: 1.0, volume: 0.2 }); T(T_AUFRICHT, 'pull_note', { rate: 0.85, volume: 0.2 }); T(T_LAND, 'summon', { rate: 1.8, volume: 0.15 }); }
      ZEICHEN.forEach((z, k) => { T(T_WANDEL + z.versatz, 'pull_sparkle', { rate: 1.0 + k * 0.2, volume: 0.25 }); T(T_EINSINK + z.versatz + 260, 'heal', { rate: 1.0 + k * 0.1, volume: 0.22 }); });
      T(T_LAND + 80, 'status_remove', { rate: 1.1, volume: 0.22 });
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
      return true;
    } catch (err) { return false; }
  };
  root.ppFx121Aktiv = () => SZENEN.length > 0;
})(window);
