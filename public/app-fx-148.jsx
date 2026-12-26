// ═════════════════════════════════════════════════════════════════
//  app-fx-148 — aus dem Werbefilm „Trixie gegen Lilia“ (Spielgestalter 26.12.2026): Rankenfesseln (Plant Golem) und Feuerschnitt (Burning Finger)   (Pixelart)
//
//  FEUERSCHNITT `ppFx148Schnitt({ zoneEl })` (Ereignis `burning_finger_slash`; der Hero stürmt vorher per `play_ram_animation` ans Ziel): zwei brennende Sicheln kreuzen sich über dem Ziel, die zweite nach ZWEITER_MS,
//  der Schaden fällt bei TREFFER_MS (Wartezeit in burning-finger.js); Funken in Schnittrichtung, nachglühende Schnittlinien. Den Klang `slash` spielt der Handler, die Feuerklänge die Szene. `false` = der bisherige Strich.
//
//  RANKENFESSELN
//
//  Solange ein Plant Golem in den Support Zones eines Hero ihm jede Aktion verbietet (`umrankt` in den `effekte` der Figur, app-board.jsx), winden sich drei Ranken um seine Figur: sie wachsen in WUCHS_MS von den Füßen
//  bis zur Brust und wiegen sich danach langsam. Was hinter der Figur liegt, bleibt weg, darum wirken sie wie herumgeschlungen. Verschwindet der Golem, reißen sie: Blätter und Rankenstücke fliegen (`ppFx148Reisst`).
//  Raster = Pixel der Figur (Leinwand 1:1 zum Sheet, `image-rendering: pixelated`), Palettenfarben, kein Alpha. Kosten: 30 Bilder/s nur beim Wachsen, danach WIEGE_BILDER Bilder je WIEGE_MS, gezeichnet nur bei
//  Bildwechsel und nur, solange die Figur zu sehen ist (IntersectionObserver). Reduzierte Bewegung oder Animationen aus: die Ranken stehen sofort fertig und still da.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const { useRef, useEffect } = React;
  const T = { WUCHS_MS: 900, WIEGE_MS: 2400, WIEGE_BILDER: 12, RAND: 5, HOCH: 0.82 };
  root.PP_FX148 = T;
  const S_ = { ZWEITER_MS: 150, TREFFER_MS: 300, D: 330 };
  root.PP_FX148_SCHNITT = S_;

  /** Sichel von `von` nach `bis` (Punkte), Bauch nach `b` gewölbt, an den Enden spitz; `u0`–`u1` = sichtbarer Abschnitt, `dick` in Zellen. */
  function sichel(von, bis, b, dick, u0, u1) {
    const dx = bis[0] - von[0], dy = bis[1] - von[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, A = [], B = [], n = 22;
    for (let i = 0; i <= n; i++) { const u = u0 + (u1 - u0) * i / n, w = Math.sin(u * Math.PI), x = von[0] + dx * u + nx * b * w, y = von[1] + dy * u + ny * b * w, d = dick * Math.pow(w, 0.8) * Math.min(1, (i + 0.3) / 6); A.push([x + nx * d, y + ny * d]); B.push([x - nx * d * 0.35, y - ny * d * 0.35]); }
    return A.concat(B.reverse());
  }
  root.ppFx148Schnitt = function (o) {
    try {
      const el = o && o.zoneEl; if (!el || !root.ppFilmBuehne || !root.ppFilmStift) return false;
      const s = root.ppFilmBuehne(el, 1500, { links: 90, rechts: 90, oben: 90, unten: 60 }); if (!s) return false;
      const { RAMPE, dz, flaeche, linie, rr, ri } = root.ppFilmStift, F = RAMPE.feuer, k = s.k, z = s.ort(el), x = z.x, y = z.y + 2 * k;
      for (const [ab, m] of [[0, 1], [S_.ZWEITER_MS, -1]]) {
        const von = [x - 44 * m * k, y - 34 * k], bis = [x + 42 * m * k, y + 30 * k], bauch = -13 * m * k;
        s.fx(S_.D, (c, p, t) => {
          const e = Math.min(1, t / 85), u1 = 1 - Math.pow(1 - e, 2), u0 = p < 0.35 ? 0 : Math.pow((p - 0.35) / 0.65, 1.4), da = p < 0.5 ? 1 : 1 - (p - 0.5) * 1.5; if (u1 - u0 < 0.04) return;
          for (const [d, i, a] of [[17, 5, 0.5], [14, 4, 0.9], [10.5, 3, 1], [7, 2, 1], [4.2, 1, 1], [2, 0, 1]]) flaeche(c, sichel(von, bis, bauch, d * k * (0.35 + 0.65 * da), u0, u1), dz(F[i], a * (0.4 + da)));
          const w = Math.sin(u1 * Math.PI), l = Math.hypot(bis[0] - von[0], bis[1] - von[1]), nx = -(bis[1] - von[1]) / l, ny = (bis[0] - von[0]) / l, X = von[0] + (bis[0] - von[0]) * u1 + nx * bauch * w, Y = von[1] + (bis[1] - von[1]) * u1 + ny * bauch * w;
          if (p < 0.5) for (let n = 0; n < 5; n++) s.teil({ x: X + rr(-5, 5) * k, y: Y + rr(-5, 5) * k, vx: m * rr(30, 170) * k, vy: rr(-60, 110) * k, ramp: F, L: rr(200, 520), s: ri(1, 3), g: -50 * k, dr: 2 });
        }, { ab, z: 11 });
        // Die Schnittlinie glüht nach
        s.fx(620, (c, p) => { if (p > 0.55 && (Math.floor(p * 28) & 1)) return; const q = 1 - p * 0.5; linie(c, x - 26 * m * q * k, y - 21 * q * k, x + 25 * m * q * k, y + 18 * q * k, 3, dz(F[4], 1.1 - p)); linie(c, x - 24 * m * q * k, y - 19 * q * k, x + 23 * m * q * k, y + 16 * q * k, 1, dz(F[2], 1.3 - p)); }, { ab: ab + 150, z: 4 });
      }
      s.stern(x, y, { r: 30, ramp: F, d: 190, ab: S_.ZWEITER_MS + 60 }); s.burst(x, y, { n: 46, ramp: F, v: [50, 230], auf: 40, s: [1, 3], ab: S_.ZWEITER_MS + 60 }); s.shock(x, z.foot, { r: 58, ramp: F, th: 7, ab: S_.ZWEITER_MS + 60 });
      s.fx(700, () => { if (Math.random() < 0.8) s.teil({ x: x + rr(-18, 18) * k, y: y + rr(-14, 22) * k, vx: rr(-8, 8), vy: -rr(30, 90) * k, ramp: F.slice(1), L: rr(250, 560), s: ri(1, 3) }); }, { ab: 250 });
      s.ruck(S_.ZWEITER_MS + 60, 300, 3); s.ton(0, 'elem_fire', 0.6, 1.3); s.ton(S_.ZWEITER_MS + 50, 'slash', 0.7, 0.85); s.ton(S_.ZWEITER_MS + 70, 'burn', 0.5, 1.1);
      return s.los();
    } catch (e) { return false; }
  };
  const G = { dunkel: '#2f4e1d', mitte: '#20ac37', hell: '#3ddc57', spitze: '#66ff71' };
  const ruhig = () => root._playAnimations === false || !!(root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const zuletzt = new Map();   // Figur → wann sie zuletzt umrankt war: ein Neuaufbau der Figur lässt die Ranken nicht noch einmal wachsen

  /** Die Ranken in Figurenpixeln. `wuchs` 0–1, `phase` = Wiegen in Radiant. Liste von [x, y, b, h, Farbe]. */
  function ranken(kern, mitteX, wuchs, phase) {
    const L = [], b = Math.max(4, (kern.x1 - kern.x0) * 0.4 + 1.5), hoch = (kern.y1 - kern.y0) * T.HOCH * (1 - Math.pow(1 - wuchs, 3)), fuss = kern.y1 + 1;
    for (const [ph, dir] of [[0, 1], [2.1, -1], [4.2, 1]]) for (let y = 0; y < hoch; y++) {
      const a = y / 4.6 * dir + ph + Math.sin(phase + ph) * 0.25, tiefe = Math.cos(a), x = mitteX + Math.sin(a) * b, Y = fuss - y;
      if (tiefe < -0.15) continue;   // hinter der Figur
      L.push([x - 2, Y, 4, 2, G.dunkel], [x - 1, Y, 2, 1, tiefe > 0.5 ? G.hell : G.mitte]);
      if ((y + Math.round(ph * 7)) % 11 === 0) L.push([x + 1, Y - 2, 3, 2, G.mitte], [x + 1, Y - 2, 2, 1, G.spitze]);   // Blatt
    }
    return L;
  }
  root.ppFx148Ranken = ranken;

  function male(cv, kern, mitteX, wuchs, phase) {
    const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height);
    for (const [x, y, b, h, f] of ranken(kern, mitteX, wuchs, phase)) { c.fillStyle = f; c.fillRect(Math.round(x) + T.RAND, Math.round(y) + T.RAND, b, h); }
  }

  /** Der Golem ist fort: Blätter und Rankenstücke platzen von der Figur ab. */
  root.ppFx148Reisst = function (zoneEl) {
    try {
      if (!zoneEl || !zoneEl.isConnected || !root.ppFilmBuehne || ruhig()) return false;
      const s = root.ppFilmBuehne(zoneEl, 1000); if (!s) return false;
      const k = s.k, o = s.ort(zoneEl), R = ['#ffffff', G.spitze, G.hell, G.mitte, G.dunkel];
      s.burst(o.x, o.mitte - 12 * k, { n: 46, ramp: R, v: [40, 190], auf: 60, s: [1, 3] }); s.shock(o.x, o.mitte, { r: 42, ramp: R, th: 5 });
      s.ton(0, 'elem_biomancy', 0.5, 1.4); s.ton(30, 'slash', 0.35, 1.2);
      return s.los();
    } catch (e) { return false; }
  };

  root.PpFx148Ranken = function PpFx148Ranken({ fw, fh, kern, mitteX, saat, stil }) {
    const ref = useRef(null);
    useEffect(() => {
      const cv = ref.current; if (!cv) return undefined;
      const still = ruhig(), schon = Date.now() - (zuletzt.get(saat) || 0) < 1500, platz = cv.closest('.hero-idle-platz');
      let t0 = null, bild = -1, raf = 0, aus = false, sichtbar = true, uhr = 0;
      const io = root.IntersectionObserver ? new root.IntersectionObserver((e) => { sichtbar = e[e.length - 1].isIntersecting; }) : null; if (io) io.observe(cv);
      const phase = (n) => n / T.WIEGE_BILDER * Math.PI * 2;
      if (still || schon) male(cv, kern, mitteX, 1, 0);
      else if (root.playSFX) root.playSFX('elem_biomancy', { volume: 0.5, rate: 0.8, category: 'effect' });
      const wiegen = () => { if (aus) return; if (sichtbar) { bild = (bild + 1) % T.WIEGE_BILDER; male(cv, kern, mitteX, 1, phase(bild)); } uhr = setTimeout(wiegen, T.WIEGE_MS / T.WIEGE_BILDER); };
      const takt = root.ppTaktRaf || requestAnimationFrame;
      const wachsen = (jetzt) => { if (aus) return; const n = jetzt || performance.now(); if (t0 == null) t0 = n; const u = Math.min(1, (n - t0) / T.WUCHS_MS); male(cv, kern, mitteX, u, 0); if (u < 1) raf = takt(wachsen); else wiegen(); };
      if (!still) { if (schon) wiegen(); else raf = takt(wachsen); }
      return () => { aus = true; clearTimeout(uhr); if (raf && root.cancelAnimationFrame) root.cancelAnimationFrame(raf); if (io) io.disconnect(); zuletzt.set(saat, Date.now());
        // Nur wenn die Figur noch steht (der Golem ist fort), nicht beim Verlassen des Bretts oder wenn der Hero fällt
        setTimeout(() => {
          if (!platz || !platz.isConnected || platz.querySelector('.hfx-ranken')) return;
          const zone = [...document.querySelectorAll('[data-hero-zone]')].find((z) => z._ppFigurPlatz === platz);
          if (zone && !zone.classList.contains('board-zone-dead')) root.ppFx148Reisst(zone);
        }, 60); };
    }, [fw, fh, kern, mitteX, saat]);
    return <canvas ref={ref} width={fw + 2 * T.RAND} height={fh + 2 * T.RAND} className="hfx-ranken" style={stil} />;
  };
})(window);
