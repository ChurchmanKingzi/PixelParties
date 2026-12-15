// ═════════════════════════════════════════════════════════════════
//  app-fx-114 — Anti Grav Trap   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, Handler in app-board.jsx): `play_anti_grav` `{ owner, heroIdx, zoneSlot }` (cards/effects/anti-grav-trap.js, `ANIM_MS` = `PP_FX114.TOTAL_MS`).
//  `zoneSlot` < 0 = der Held selbst, sonst die Support Zone einer Kreatur. Ziel ist die geheilte Figur.
//  Am Boden des Ziels entsteht ein Schwerkraftfeld: ein violetter Ring aus harten Zellen weitet sich in zwei Stufen, die Fläche darin ist Bayer-Dither. Aus dem Feld steigen Pfeil-Zeichen (↑,
//  5×3 Zellen, Cyan/Lila) in vier Spalten auf. Dann schweben grüne Heil-Kreuze („+", 7×7 Zellen) mit auf — die Heilung ist schwerelos. Auf dem Höhepunkt kippt ihre Farbe (zwei Blinktakte
//  Weiß), sie werden ROT und schlagen kopfüber auf das Ziel ein: Einschlagsterne, Zittern der Spalte — aus der Heilung wird Schaden. Zuletzt klingt das Feld im Dither aus.
//  DIE FIGUR SCHWEBT MIT: der echte Sprite des Ziels (Held oder Creature, `zone._ppFigurPlatz`, wird für die Dauer verborgen) steigt aus seiner Zone auf, schwebt, kippt in Vierteldrehungen
//  (0° → 90° → 180°, pixelgenau, keine Zwischenwinkel) auf den Kopf, fällt beschleunigt zurück und schlägt kopfüber auf („Einschlag": Zittern, Staubsterne am Boden), richtet sich dann wieder auf
//  (180° → 90° → 0°) und wird freigegeben. Beim Kippen blinkt er weiß/dunkelrot, im Fall bleibt er per Bayer-Dither rot (nie Alpha). Der Schaden der Karte fällt, wenn die Figur wieder steht (`WARTE_MS`).
//  AUFPRALL (T_LAND): weißer Dither-Blitz auf der Figur, Sternenblitz am Aufschlagpunkt, zwei Druckwellen (Ellipsen-Ringe am Boden), Bodenrisse, Splitter im Bogen, Staub, Brett-Wackeln
//  (Desktop; `ppFxBrettStil`, ganze Pixel, klingt in 300 ms ab; `__ppFx114KeinShake` schaltet es ab) und ein tiefer, lauter Schlag.
//  Ohne Figur (verdeckt, Sheet fehlt) läuft der Rest der Animation unverändert.
//  Zeiten (ms ab Start): Feld 0–350 · Aufstieg 120–900 (Figur) / 250–1060 (Kreuze) · Drehung 1000–1060 · Kippen 1060–1160 · Fall 1160–1450 (Einschlag) · Aufrichten 1530–1580 · frei 1620 · Ausklang bis 1900 (`TOTAL_MS`).
//  PIXELGRÖSSE: Rasterzelle S = max(2, round(Hero-Pixel)) (`ppFxHeldPixel` am Ziel); Positionen rasten auf S. Kein Drehen, kein Alpha (Ausklang und Dichte per Bayer-Dither), harte Kanten,
//  Palettenfarben. Rückfall (Animationen aus, Retro, `__ppFx114Aus`): `ppFx114Start` gibt false zurück — der Server wartet gleich lang, die Karte wirkt trotzdem.
//  Klänge: Feld `elem_wind` (tief) + `pull_swell`; Figur hebt ab `elem_wind` (hoch); Aufstieg je Kreuz `pull_sparkle` (steigend); Kippen `debuff`; Kreuz-Einschläge `pull_crack`; AUFPRALL der Figur `heavy_impact` (tief, laut) + `pull_shatter` + Nachschlag + `pull_crack`; Ausklang `status_remove`.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const T_AUF0 = 250, T_KIPP = 1060, T_EIN = 1160, T_AUS = 1540, TOTAL_MS = 1900, MAX_MS = 4500;
  const T_HEB0 = 120, T_HEB1 = 900, T_DREH = 1000, T_LAND = 1450, T_ZURUECK = 1530, T_AUFRICHT = 1580, T_FREI = 1620;   // Figur: Aufstieg, Vierteldrehung, Aufprall, Aufrichten, Freigabe
  root.PP_FX114 = { TOTAL_MS };
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bay = (x, y) => (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16;
  const F = { lila: '#a040ff', hellLila: '#d6b3f9', cyan: '#66d9ff', gruen: '#4ceb70', gruenHell: '#b3f9b8', rot: '#ff491a', rotDunkel: '#8f0000', weiss: '#ffffff', rand: '#1f0f04', gelb: '#fad54a' };
  const rd = Math.round;
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const aus = (u) => 1 - (1 - k01(u)) * (1 - k01(u));
  const hash = (a, b) => { let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const PFEIL = ['..#..', '.###.', '#####', '..#..', '..#..'];                                  // ↑ in 5×5 Zellen
  const KREUZ = ['..###..', '..###..', '#######', '#######', '#######', '..###..', '..###..'];   // „+" 7×7, Balken 3 Zellen
  const SPALTEN = [-0.34, -0.12, 0.12, 0.34];                                                  // Pfeilspalten (Bruchteile der Zonenbreite)
  const KREUZE = [{ fx: -0.26, t0: 300, hoch: 0.9 }, { fx: 0.04, t0: 420, hoch: 1.15 }, { fx: 0.28, t0: 540, hoch: 0.8 }];
  const SZENEN = [];

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) return setTimeout(f, ms); f();
    return null;
  }
  function erlaubt() { return !(root.__ppFx114Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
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

  /** Bodenring: Ellipse aus Zellen (Rand 1 Zelle), innen Dither. `r` = Halbachse in Zellen, `dichte` Füllung 0..1. */
  function feld(s, cx, cy, r, dichte, randFarbe) {
    const ry = Math.max(2, rd(r * 0.38));
    for (let y = -ry; y <= ry; y++) {
      const breite = Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))) * r;
      for (let x = -rd(breite); x <= rd(breite); x++) {
        const rand = Math.abs(x) >= rd(breite) - 1 || Math.abs(y) >= ry;
        const gx = cx + x, gy = cy + y;
        if (rand) { if (bay(gx, gy) <= Math.min(1, dichte * 1.6)) zelle(s, gx, gy, randFarbe); }
        else if (bay(gx, gy) <= dichte * 0.35) zelle(s, gx, gy, F.lila);
      }
    }
  }


  // ── Die schwebende Figur ──────────────────────────────────────────────────────────────────────────────────
  /** Frame des Sheets in die Arbeitsleinwand lesen (aktueller Idle-Frame der echten Figur). */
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
  /** Höhe über dem Boden in Bildschirm-Pixeln (0..hoch): Aufstieg (ease-out), Schweben, beschleunigter Fall. */
  function hoehe(fig, t, hoch) {
    if (t < T_HEB0) return 0;
    if (t < T_HEB1) return hoch * aus((t - T_HEB0) / (T_HEB1 - T_HEB0));
    const bob = Math.floor(t / 100) % 2 ? fig.P : 0;
    if (t < T_EIN) return hoch + bob;
    if (t < T_LAND) { const u = (t - T_EIN) / (T_LAND - T_EIN); return hoch * (1 - u * u); }
    return 0;
  }
  /** Rotierte (um den Umriss-Mittelpunkt) Kopie des aktuellen Frames in `fig.rc`, optional mit Rot-/Weiß-Dither. Winkel nur 0/90/180 → exakte Pixelzuordnung. */
  function posiere(fig, p, tint) {
    const { fw, fh, M, box } = fig, rg = fig.rg;
    const cx0 = rd((box.x0 + box.x1) / 2), cy0 = rd((box.y0 + box.y1) / 2), h = M / 2;
    rg.setTransform(1, 0, 0, 1, 0, 0); rg.clearRect(0, 0, M, M);
    if (p === 0) rg.setTransform(1, 0, 0, 1, h - cx0, h - cy0);
    else if (p === 1) rg.setTransform(0, 1, -1, 0, h + cy0, h - cx0);       // 90° im Uhrzeigersinn
    else rg.setTransform(-1, 0, 0, -1, h + cx0, h + cy0);                    // 180°
    rg.drawImage(fig.fc, 0, 0);
    rg.setTransform(1, 0, 0, 1, 0, 0);
    if (tint) { rg.globalCompositeOperation = 'source-atop'; rg.drawImage(tint === 'weiss' ? fig.musterW : fig.musterR, 0, 0); rg.globalCompositeOperation = 'source-over'; }
  }
  function schatten(s, cx, fuss, halb, dichte) {
    const ry = Math.max(1, rd(halb * 0.28));
    for (let y = -ry; y <= ry; y++) {
      const br = Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry))) * halb;
      for (let x = -rd(br); x <= rd(br); x++) if (bay(cx + x, fuss + y) <= dichte) zelle(s, cx + x, fuss + y, F.rand);
    }
  }

  // ── Der Aufprall: Druckwellen, Bodenrisse, Sternenblitz, Splitter, Kamera-Wackeln ─────────────────────────
  const RISSE = 7;
  const SPLITTER = Array.from({ length: 10 }, (_, n) => ({ ang: -0.35 - (n / 9) * (Math.PI - 0.7), v: 0.55 + hash(n, 3) * 0.55, farbe: n % 3 === 0 ? 0 : n % 3 === 1 ? 1 : 2 }));
  const SPLITTER_FARBE = ['#a8a8a8', '#6b4a2a', '#e6e6e6'];
  /** Ellipsen-Ring auf dem Boden (Zellen), Rand `dick` Zellen, per Dither ausgeblendet (`sicht` 0..1). */
  function ring(s, cx, cy, r, dick, farbe, sicht) {
    const ry = Math.max(1, rd(r * 0.34));
    for (let y = -ry - dick; y <= ry + dick; y++) for (let x = -r - dick; x <= r + dick; x++) {
      const e = Math.sqrt((x * x) / (r * r) + (y * y) / (ry * ry));
      if (Math.abs(e - 1) * Math.min(r, ry * 2.4) > dick * 0.9) continue;
      if (sicht < 0.99 && bay(cx + x, cy + y) > sicht) continue;
      zelle(s, cx + x, cy + y, farbe);
    }
  }
  function aufprall(s, cx, fuss, halb, a) {
    if (a < 0) return;
    const ende = 520, dissolve = a < 330 ? 1 : 1 - k01((a - 330) / (ende - 330));
    // Bodenrisse: strahlen aus dem Aufschlagpunkt, wachsen in 150 ms, bleiben bis zum Ausblenden
    if (dissolve > 0) {
      for (let n = 0; n < RISSE; n++) {
        const richtung = (n / (RISSE - 1)) * Math.PI, laenge = (halb * 0.9 + hash(n, 7) * halb * 0.7) * aus(a / 150);
        let px = 0, py = 0;
        for (let q = 0; q < laenge; q++) {
          const w = richtung + (hash(n, q >> 1) - 0.5) * 0.9;
          px += Math.cos(w); py += Math.sin(w) * 0.34;
          const gx = cx + rd(px), gy = fuss + rd(py) - 0;
          if (dissolve < 0.99 && bay(gx, gy) > dissolve) continue;
          zelle(s, gx, gy + 1, F.rand); zelle(s, gx, gy, q % 5 === 0 ? F.gelb : F.rand);
        }
      }
    }
    // Zwei Druckwellen (die zweite folgt mit 70 ms Versatz): weiß, dann gelb, dithern aus
    for (let w = 0; w < 2; w++) {
      const u = (a - w * 70) / 360;
      if (u < 0 || u > 1) continue;
      ring(s, cx, fuss, 2 + rd(aus(u) * halb * (2.1 - w * 0.5)), w === 0 ? 2 : 1, u < 0.35 ? F.weiss : F.gelb, 1 - u);
    }
    // Sternenblitz am Aufschlagpunkt (erste 4 Bilder): Strahlen in acht Richtungen
    if (a < 134) {
      const l = 3 + rd(aus(a / 134) * 9), f = a < 70 ? F.weiss : F.gelb;
      for (let i = 1; i <= l; i++) {
        zelle(s, cx - i, fuss, f); zelle(s, cx + i, fuss, f); zelle(s, cx, fuss - i, f); zelle(s, cx, fuss - rd(i * 0.5) - 1, f);
        if (i < l * 0.7) { const d = rd(i * 0.7); zelle(s, cx - d, fuss - d, f); zelle(s, cx + d, fuss - d, f); }
      }
    }
    // Splitter: fliegen im Bogen auf, fallen zurück (2×2-Zellen)
    if (a < 560) {
      SPLITTER.forEach((sp, n) => {
        const u = a / 560, x = cx + rd(Math.cos(sp.ang) * sp.v * halb * 2.2 * u), y = fuss + rd(Math.sin(sp.ang) * sp.v * halb * 1.5 * u + 18 * u * u * sp.v * 2);
        if (u > 0.85 && bay(n, rd(a / TAKT)) > 1 - (u - 0.85) / 0.15) return;
        zelle(s, x + 1, y + 1, F.rand, 2, 2); zelle(s, x, y, SPLITTER_FARBE[sp.farbe], 2, 2);
      });
    }
  }
  /** Brett-Wackeln beim Aufprall (nur Desktop, nicht bei reduzierter Bewegung): ganze Pixel, klingt in ~300 ms ab. */
  function wackeln(s, a) {
    const b = s.brett; if (!b) return;
    const tot = 300;
    if (a >= 0 && a < tot) {
      const j = Math.floor(a / TAKT), amp = 7 * Math.pow(1 - a / tot, 1.3);
      if (amp >= 1) b.style.translate = `${rd((j % 2 ? -1 : 1) * amp * 0.4)}px ${rd((j % 2 ? -0.7 : 1) * amp)}px`;
    } else if (a >= tot && !s.brettFrei) { b.style.translate = ''; s.brettFrei = true; }
  }

  /** Boden-Staub beim Aufprall: Sterne wandern nach links/rechts, Dither blendet aus. */
  function staub(s, cx, fuss, a) {
    if (a < 0 || a > 380) return;
    const u = a / 380;
    for (let n = 0; n < 8; n++) {
      const seite = n & 1 ? 1 : -1, rad = 3 + rd(aus(u) * (8 + (n >> 1) * 3)), hoch = rd(Math.sin(u * 3.1) * (2 + (n >> 1)));
      if (bay(n * 5 + rd(a / TAKT), n) > 1 - u) continue;
      stern(s, cx + seite * rad, fuss - hoch, u < 0.3, n % 3 === 0 ? F.gelb : F.weiss);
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
    // Rot: Blinken beim Kippen (weiß/dunkelrot), dann im Fall Dither-Rot bis kurz nach dem Aufprall
    let tint = null;
    if (t >= T_KIPP && t < T_EIN) tint = Math.floor((t - T_KIPP) / TAKT) % 2 ? 'weiss' : 'rot';
    else if (t >= T_EIN && t < T_LAND) tint = 'rot';
    else if (t >= T_LAND && t < T_LAND + 70) tint = 'weiss';            // Aufprall: weißer Dither-Blitz
    else if (t >= T_LAND + 70 && t < T_LAND + 150) tint = 'rot';
    posiere(fig, p, tint);
    const hoch = fig.hoch;
    let lift = hoehe(fig, t, hoch);
    lift = rd(lift / P) * P;                                                    // ganze Sprite-Pixel
    const ausBox = p === 1 ? Math.max(0, (bw - bh) / 2) : 0;                    // Vierteldrehung am Boden nicht unter die Fußlinie
    const pvx = rc.left + rd((fig.box.x0 + fig.box.x1) / 2) * P, pvy = rc.top + rd((fig.box.y0 + fig.box.y1) / 2) * P - lift - ausBox;
    const zit = t >= T_LAND + 70 && t < T_LAND + 220 ? ((Math.floor(t / TAKT) & 1) ? 1 : -1) * Math.max(1, rd(P)) : 0;
    const dim = Math.max(1, rd(fig.M * P)), dx = rd(pvx - (fig.M / 2) * P) + zit, dy = rd(pvy - (fig.M / 2) * P);
    // Schatten am Boden: schrumpft mit der Höhe
    const fussZ = rd((rc.top + fig.box.y1 * P) / s.S), mitteZ = rd((rc.left + (fig.box.x0 + fig.box.x1) / 2 * P) / s.S);
    const hf = k01(lift / Math.max(1, hoch));
    schatten(s, mitteZ + (zit ? rd(zit / s.S) : 0), fussZ, Math.max(3, rd(bw / s.S / 2 * (1 - hf * 0.45))), 0.5 - hf * 0.22);
    s.g.drawImage(fig.rc, 0, 0, fig.M, fig.M, dx, dy, dim, dim);
    // Aufprall: Druckwellen, Risse, Sternenblitz, Splitter, Staub, Wackeln
    aufprall(s, mitteZ, fussZ, Math.max(6, rd(bw / s.S / 2)), t - T_LAND);
    staub(s, mitteZ, fussZ, t - T_LAND);
  }

  function zeichne(s, t) {
    const { S, g } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    const cx = rd(s.ziel.x / S), fuss = rd((s.ziel.y + s.ziel.h * 0.38) / S), kopf = rd((s.ziel.y - s.ziel.h * 0.42) / S);
    const halb = Math.max(8, rd(s.ziel.w / S / 2));
    const ausK = t < T_AUS ? 1 : 1 - k01((t - T_AUS) / (TOTAL_MS - T_AUS));
    // ── Feld am Boden: zwei Ringe, der äußere folgt mit 120 ms Versatz ──
    const w1 = aus(t / 350), w2 = aus((t - 120) / 350);
    const zit = t >= T_EIN && t < T_AUS ? (Math.floor(t / TAKT) % 2 ? 1 : 0) : 0;
    if (t < TOTAL_MS) {
      feld(s, cx + zit, fuss, rd(halb * 0.9 * w2) + 1, ausK * 0.9, F.hellLila);
      feld(s, cx + zit, fuss, rd(halb * 0.6 * w1) + 1, ausK, F.lila);
    }
    // ── Pfeile steigen in vier Spalten auf ──
    if (t > 60 && t < T_AUS + 100) {
      SPALTEN.forEach((fx, i) => {
        for (let n = 0; n < 2; n++) {
          const dauer = 700 + i * 70, versatz = i * 110 + n * 330;
          const u = ((t - versatz) % dauer + dauer) % dauer / dauer;
          if (t < versatz) continue;
          const hoeh = fuss - kopf + 6;
          const zy = rd(fuss - u * hoeh) - 5, zx = cx + rd(fx * halb * 2) - 2 + zit;
          const sicht = ausK * (u < 0.15 ? u / 0.15 : u > 0.65 ? 1 - (u - 0.65) / 0.35 : 1);
          if (sicht <= 0.05) continue;
          glyphe(s, PFEIL, zx, zy, (i + n) & 1 ? F.cyan : F.hellLila, sicht, F.weiss);
        }
      });
    }
    // ── Die Figur selbst: schwebt auf, kippt, fällt, schlägt auf ──
    zeichneFigur(s, t);
    if (!s.fig) { const cxz = rd(s.ziel.x / S), fz = rd((s.ziel.y + s.ziel.h * 0.38) / S); aufprall(s, cxz, fz, Math.max(8, rd(s.ziel.w / S / 3)), t - T_LAND); staub(s, cxz, fz, t - T_LAND); }
    wackeln(s, t - T_LAND);
    // ── Heil-Kreuze: schweben auf, kippen (grün → weiß-blink → rot), schlagen ein ──
    for (let k = 0; k < KREUZE.length; k++) {
      const kr = KREUZE[k];
      if (t < kr.t0) continue;
      const kx = cx + rd(kr.fx * halb * 2) - 3 + zit;
      const spitze = kopf - 4 - rd(kr.hoch * 6);
      const startY = fuss - 4;
      let zy, farbe, hell, dichte = 1;
      if (t < T_KIPP) {
        const u = aus((t - kr.t0) / (T_KIPP - kr.t0));
        zy = rd(startY + (spitze - startY) * u) + (Math.floor(t / 90 + k) % 2 ? -1 : 0);   // leichtes Schweben
        farbe = F.gruen; hell = F.gruenHell;
        if (t < kr.t0 + 120) dichte = (t - kr.t0) / 120;
      } else if (t < T_EIN) {
        zy = spitze; const blink = Math.floor((t - T_KIPP) / TAKT) % 2;
        farbe = blink ? F.weiss : F.rotDunkel; hell = blink ? F.weiss : F.rot;
      } else {
        const lauf = (t - T_EIN) / (T_AUS - T_EIN - 100 + k * 25);
        const u = k01(lauf * lauf);                                   // beschleunigt nach unten
        const ziel = rd(s.ziel.y / S) - 4;
        zy = rd(spitze + (ziel - spitze) * u);
        farbe = F.rot; hell = F.gelb;
        if (u >= 1) { dichte = ausK; if (t > T_AUS - 100 + k * 40) dichte = 0; }
      }
      if (dichte <= 0.02) continue;
      glyphe(s, KREUZ, kx, zy, farbe, dichte, hell);
      // Einschlag: Sterne um die Aufschlagstelle
      if (t >= T_EIN) {
        const einschlag = T_EIN + (T_AUS - T_EIN - 100 + k * 25) * 0.95;
        const a = t - einschlag;
        if (a >= 0 && a < 260) {
          for (let n = 0; n < 6; n++) {
            const ang = (n / 6) * Math.PI * 2 + hash(k, n) * 0.6, rad = (3 + a / 40 + hash(n, k) * 2);
            const sx = kx + 3 + rd(Math.cos(ang) * rad), sy = zy + 3 + rd(Math.sin(ang) * rad * 0.7);
            if (bay(sx, sy) > 1 - a / 260) continue;
            stern(s, sx, sy, a < 120, n & 1 ? F.gelb : F.rot);
          }
        }
      }
    }
    if (t >= TOTAL_MS + 60) { aufraeumen(s); return false; }
    return true;
  }


  /** Echte Figur des Ziels (Held oder Creature) für den Flug vorbereiten; `null`, wenn keine steht. Verbirgt sie noch NICHT (das tut `zeichneFigur` im ersten Takt). */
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
      const fig = { platz, E, fw, fh, M, fc, fg, rc: rcv, rg, versteckt: false, weg: false, P: rc.width / fw, box: null, hoch: 0, musterR: muster(F.rotDunkel, 0.3), musterW: muster(F.weiss, 0.45) };
      frameLesen(fig);
      fig.box = umriss(fig);
      fig.hoch = Math.max(30, rd((fig.box.y1 - fig.box.y0) * fig.P * 0.85));
      return fig;
    } catch (e) { return null; }
  }

  /** Brett-Stil fürs Wackeln (Kinder von `.board-center`, siehe app-fx-60 `ppFxBrettStil`); `null` am Handy, bei reduzierter Bewegung oder mit `__ppFx114KeinShake`. */
  function brettStil() {
    try {
      const handy = root.matchMedia && root.matchMedia('(pointer: coarse)').matches, ruhig = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (handy || ruhig || root.__ppFx114KeinShake || !root.ppFxBrettStil) return null;
      return root.ppFxBrettStil(document.querySelector('.board-center'));
    } catch (e) { return null; }
  }

  /** `o`: { targetEl } — false, wenn nichts gezeigt werden kann. */
  root.ppFx114Start = function (o) {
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
      const s = { tot: false, S, W, Hh, cvs, g, zeitgeber: [], t0: null, ziel: { x: tm.x, y: tm.y, w: tm.w, h: tm.h }, fig: figurVorbereiten(o.targetEl), brett: brettStil(), brettFrei: false };
      SZENEN.push(s);
      s.sicher = setTimeout(() => aufraeumen(s), MAX_MS);
      const T = (ms, name, opts) => { const h = klang(name, opts, ms); if (h) s.zeitgeber.push(h); };
      T(0, 'elem_wind', { rate: 0.7, volume: 0.3 });
      T(60, 'pull_swell', { rate: 0.9, volume: 0.3 });
      if (s.fig) { T(T_HEB0, 'elem_wind', { rate: 1.35, volume: 0.28 }); T(T_DREH, 'pull_note', { rate: 0.8, volume: 0.25 }); T(T_ZURUECK, 'summon', { rate: 1.7, volume: 0.2 }); }
      KREUZE.forEach((kr, k) => T(kr.t0, 'pull_sparkle', { rate: 1.1 + k * 0.18, volume: 0.28 }));
      T(T_KIPP, 'debuff', { rate: 1.2, volume: 0.4 });
      KREUZE.forEach((kr, k) => T(T_EIN + (T_AUS - T_EIN - 100 + k * 25) * 0.95, 'pull_crack', { rate: 0.9 + k * 0.12, volume: 0.3 }));
      // Aufprall der Figur: tiefer, lauter Schlag + zweiter Nachschlag, Splittern und Rissknacken
      T(T_LAND, 'heavy_impact', { rate: 0.7, volume: 0.75 });
      T(T_LAND + 15, 'pull_shatter', { rate: 0.85, volume: 0.4 });
      T(T_LAND + 45, 'heavy_impact', { rate: 1.0, volume: 0.4 });
      T(T_LAND + 70, 'pull_crack', { rate: 0.6, volume: 0.4 });
      T(T_LAND + 130, 'pull_crack', { rate: 0.8, volume: 0.25 });
      T(T_AUS, 'status_remove', { rate: 0.9, volume: 0.3 });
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
  root.ppFx114Aktiv = () => SZENEN.length > 0;
})(window);
