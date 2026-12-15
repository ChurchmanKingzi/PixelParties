// ═════════════════════════════════════════════════════════════════
//  app-fx-114 — Anti Grav Trap   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, Handler in app-board.jsx): `play_anti_grav` `{ owner, heroIdx, zoneSlot }` (cards/effects/anti-grav-trap.js, `ANIM_MS` = `PP_FX114.TOTAL_MS`).
//  `zoneSlot` < 0 = der Held selbst, sonst die Support Zone einer Kreatur. Ziel ist die geheilte Figur.
//  Am Boden des Ziels entsteht ein Schwerkraftfeld: ein violetter Ring aus harten Zellen weitet sich in zwei Stufen, die Fläche darin ist Bayer-Dither. Aus dem Feld steigen Pfeil-Zeichen (↑,
//  5×3 Zellen, Cyan/Lila) in vier Spalten auf. Dann schweben grüne Heil-Kreuze („+", 7×7 Zellen) mit auf — die Heilung ist schwerelos. Auf dem Höhepunkt kippt ihre Farbe (zwei Blinktakte
//  Weiß), sie werden ROT und schlagen kopfüber auf das Ziel ein: Einschlagsterne, Zittern der Spalte — aus der Heilung wird Schaden. Zuletzt klingt das Feld im Dither aus.
//  Zeiten (ms ab Start): Feld 0–350 · Aufstieg 250–900 · Kippen 900–1020 · Einschlag 1020–1300 · Ausklang 1300–1500 (`TOTAL_MS`).
//  PIXELGRÖSSE: Rasterzelle S = max(2, round(Hero-Pixel)) (`ppFxHeldPixel` am Ziel); Positionen rasten auf S. Kein Drehen, kein Alpha (Ausklang und Dichte per Bayer-Dither), harte Kanten,
//  Palettenfarben. Rückfall (Animationen aus, Retro, `__ppFx114Aus`): `ppFx114Start` gibt false zurück — der Server wartet gleich lang, die Karte wirkt trotzdem.
//  Klänge: Feld `elem_wind` (tief) + `pull_swell`; Aufstieg je Kreuz `pull_sparkle` (steigend); Kippen `debuff`; Einschläge `pull_crack` + `heavy_impact`; Ausklang `status_remove`.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const T_AUF0 = 250, T_KIPP = 900, T_EIN = 1020, T_AUS = 1300, TOTAL_MS = 1500, MAX_MS = 4000;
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
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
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
      const s = { tot: false, S, W, Hh, cvs, g, zeitgeber: [], t0: null, ziel: { x: tm.x, y: tm.y, w: tm.w, h: tm.h } };
      SZENEN.push(s);
      s.sicher = setTimeout(() => aufraeumen(s), MAX_MS);
      const T = (ms, name, opts) => { const h = klang(name, opts, ms); if (h) s.zeitgeber.push(h); };
      T(0, 'elem_wind', { rate: 0.7, volume: 0.3 });
      T(60, 'pull_swell', { rate: 0.9, volume: 0.3 });
      KREUZE.forEach((kr, k) => T(kr.t0, 'pull_sparkle', { rate: 1.1 + k * 0.18, volume: 0.28 }));
      T(T_KIPP, 'debuff', { rate: 1.2, volume: 0.4 });
      KREUZE.forEach((kr, k) => {
        const ein = T_EIN + (T_AUS - T_EIN - 100 + k * 25) * 0.95;
        T(ein, 'pull_crack', { rate: 0.9 + k * 0.12, volume: 0.4 });
        if (k === 1) T(ein, 'heavy_impact', { rate: 1.1, volume: 0.35 });
      });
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
