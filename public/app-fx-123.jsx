// ═════════════════════════════════════════════════════════════════
//  app-fx-123 — Light Brigade Conference   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, Handler in app-board.jsx): `play_lbc_transfer` `{ from, to, amount }` (cards/effects/light-brigade-conference.js, `FLUG_MS` = `PP_FX123.LAND_MS`).
//  `from` = das Ziel, das HP VERLIERT (Held oder Creature, `zoneSlot` < 0 = Held), `to` = das Ziel, das HP BEKOMMT. Die HP-Umbuchung geschieht, wenn die Kugeln landen.
//  Vierzehn grüne Heil-Kugeln (Bobbel: 3×3 Zellen, hellgrüner Kern, dunkelgrüner Rand) lösen sich nacheinander vom Verlierer und fliegen auf einem Bogen zum Empfänger (Schweif aus kleinen
//  Punkten); am Verlierer zieht sich beim Start ein roter Ring zusammen und ein rotes „−X" steigt in Zellen auf, am Empfänger blitzt bei jeder Landung ein kleines grünes Kreuz, ein grüner Ring
//  weitet sich und ein grünes „+X" steigt auf. Zuletzt dithern die Zahlen aus. Die Zahlen sind eine 3×5-Zellen-Pixelschrift (Rand 1 Zelle).
//  PIXELGRÖSSE: Rasterzelle S = max(2, round(Hero-Pixel)) (`ppFxHeldPixel` am Ziel); alle Positionen rasten auf S, kein Alpha (Ausklang per Bayer-Dither), Palettenfarben.
//  Rückfall (Animationen aus, Retro, `__ppFx123Aus`): `ppFx123Start` gibt false zurück — der Server wartet gleich lang, die Karte wirkt trotzdem.
//  Klänge: Start `pull_swell` + `debuff` (tief, leise); Kugeln `pull_sparkle` (3 Stufen); Landung `heal`, Ring `status_remove`.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const LAND_MS = 600, TOTAL_MS = 1500, MAX_MS = 4000;
  const N_KUGELN = 14, ABSTAND = 20, FLUG = 340;                       // letzte Landung bei 13·20 + 340 = 600 ms = LAND_MS
  root.PP_FX123 = { LAND_MS, TOTAL_MS };
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bay = (x, y) => (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16;
  const F = { gruen: '#4ceb70', gruenHell: '#b3f9b8', gruenDunkel: '#29663f', rot: '#ff491a', rotHell: '#ff9a1a', rotDunkel: '#8f0000', weiss: '#ffffff', rand: '#1f0f04' };
  const rd = Math.round;
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const glatt = (u) => { const q = k01(u); return q * q * (3 - 2 * q); };
  const hash = (a, b) => { let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const SZENEN = [];
  const ZIFFERN = {
    '0': ['###', '#.#', '#.#', '#.#', '###'], '1': ['.#.', '##.', '.#.', '.#.', '###'], '2': ['###', '..#', '###', '#..', '###'], '3': ['###', '..#', '###', '..#', '###'],
    '4': ['#.#', '#.#', '###', '..#', '..#'], '5': ['###', '#..', '###', '..#', '###'], '6': ['###', '#..', '###', '#.#', '###'], '7': ['###', '..#', '..#', '..#', '..#'],
    '8': ['###', '#.#', '###', '#.#', '###'], '9': ['###', '#.#', '###', '..#', '###'], '-': ['...', '...', '###', '...', '...'], '+': ['.#.', '.#.', '###', '.#.', '.#.'],
  };

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) return setTimeout(f, ms); f();
    return null;
  }
  function erlaubt() { return !(root.__ppFx123Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  function aufraeumen(s) {
    if (!s || s.tot) return;
    s.tot = true;
    const i = SZENEN.indexOf(s); if (i >= 0) SZENEN.splice(i, 1);
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    (s.zeitgeber || []).forEach((h) => { try { clearTimeout(h); } catch (e) { /* weg */ } });
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
  }

  function zelle(s, x, y, farbe, w, h) { s.g.fillStyle = farbe; s.g.fillRect(x * s.S, y * s.S, (w || 1) * s.S, (h || 1) * s.S); }
  /** Kreuz aus 5 Zellen (Arm 1) bzw. 9 Zellen (Arm 2). */
  function kreuz(s, zx, zy, arm, farbe) { zelle(s, zx, zy, farbe); for (let a = 1; a <= arm; a++) { zelle(s, zx - a, zy, farbe); zelle(s, zx + a, zy, farbe); zelle(s, zx, zy - a, farbe); zelle(s, zx, zy + a, farbe); } }
  /** Ellipsen-Ring aus Zellen, per Dither ausgeblendet (`sicht` 0..1). */
  function ring(s, cx, cy, r, farbe, sicht) {
    const ry = Math.max(2, rd(r * 0.45));
    for (let y = -ry; y <= ry; y++) for (let x = -r; x <= r; x++) {
      const d = (x * x) / (r * r) + (y * y) / (ry * ry);
      if (d > 1 || d < 0.62) continue;
      if (sicht < 0.99 && bay(cx + x, cy + y) > sicht) continue;
      zelle(s, cx + x, cy + y, farbe);
    }
  }
  /** Kugel (Bobbel): 5×5 Zellen ohne Ecken, dunkler Rand, grüner Körper 3×3, heller Glanz oben links. */
  function kugel(s, zx, zy) {
    zelle(s, zx - 1, zy - 2, F.gruenDunkel, 3, 1); zelle(s, zx - 2, zy - 1, F.gruenDunkel, 5, 3); zelle(s, zx - 1, zy + 2, F.gruenDunkel, 3, 1);
    zelle(s, zx - 1, zy - 1, F.gruen, 3, 3);
    zelle(s, zx - 1, zy - 1, F.gruenHell, 2, 1); zelle(s, zx - 1, zy, F.gruenHell, 1, 1);
  }
  /** Zahl/Text aus der 3×5-Schrift: `zeichen` Zellen-Vergrößerung (Pixel je Schriftpixel = `z` Zellen), Rand 1 Zelle, `sicht` per Dither. */
  function text(s, str, zx, zy, z, farbe, hell, sicht) {
    let x = zx;
    for (const ch of str) {
      const m = ZIFFERN[ch]; if (!m) continue;
      for (let pass = 0; pass < 2; pass++) for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) {
        if (m[j][i] !== '#') continue;
        for (let dy = 0; dy < z; dy++) for (let dx = 0; dx < z; dx++) {
          const gx = x + i * z + dx, gy = zy + j * z + dy;
          if (sicht < 0.99 && bay(gx, gy) > sicht) continue;
          if (pass === 0) { for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) if (ox || oy) zelle(s, gx + ox, gy + oy, F.rand); }
          else zelle(s, gx, gy, (j === 0 && dy === 0) ? hell : farbe);
        }
      }
      x += 3 * z + 1;
    }
    return x - zx;
  }
  const textBreite = (str, z) => str.length * (3 * z + 1) - 1;

  function zeichne(s, t) {
    s.g.clearRect(0, 0, s.W, s.Hh);
    const { S } = s, A = s.von, B = s.nach;                                   // A = Verlierer (HP −), B = Empfänger (HP +)
    const ax = rd(A.x / S), ay = rd(A.y / S), bx = rd(B.x / S), by = rd(B.y / S);
    const z = Math.max(1, rd(24 / (5 * S)));                                // Schriftpixel in Zellen (Ziffernhöhe ≈ 5·z·S ≈ 24 Pixel)
    // ── Ring am Verlierer: zieht sich zusammen („gibt ab") ──
    if (t < 380) { const f = 1 - t / 380; ring(s, ax, ay, 3 + rd(f * rd(A.w / S * 0.45)), F.rot, f * 0.95); }
    // ── Die Kugeln ──
    for (let n = 0; n < N_KUGELN; n++) {
      const t0 = n * ABSTAND, a = t - t0;
      if (a < 0) continue;
      const u = a / FLUG;
      const sx = ax + rd((hash(n, 1) - 0.5) * 4), sy = ay + rd((hash(n, 2) - 0.5) * 3);
      const hoch = 8 + rd(Math.hypot(bx - ax, by - ay) * 0.18) + rd(hash(n, 3) * 5);
      const bahn = (q) => { const mx = (sx + bx) / 2, my = Math.min(sy, by) - hoch; const w = (1 - q) * (1 - q), v = 2 * (1 - q) * q, c = q * q; return { x: rd(w * sx + v * mx + c * bx), y: rd(w * sy + v * my + c * by) }; };
      if (u <= 1) {
        for (let k = 5; k >= 1; k--) { const q = glatt(Math.max(0, u - k * 0.045)), p = bahn(q); if (bay(p.x + k, p.y) <= 1 - k * 0.16) zelle(s, p.x, p.y, k < 3 ? F.gruenHell : k < 5 ? F.gruen : F.gruenDunkel, k < 3 ? 2 : 1, k < 3 ? 2 : 1); }
        const p = bahn(glatt(u)); kugel(s, p.x, p.y);
      } else if (a - FLUG < 200) {                                           // Landung: kleines Kreuz
        const l = (a - FLUG) / 200;
        if (bay(n, rd(a / TAKT)) <= 1 - l) kreuz(s, bx + rd((hash(n, 5) - 0.5) * 6), by + rd((hash(n, 6) - 0.5) * 5) - 2, l < 0.5 ? 2 : 1, n & 1 ? F.gruenHell : F.weiss);
      }
    }
    // ── Ring und „+X" am Empfänger ──
    const ab = t - (LAND_MS - 160);
    if (ab > 0 && ab < 600) { const f = ab / 600; ring(s, bx, by, 3 + rd(aus(f) * rd(B.w / S * 0.6)), F.gruenHell, (1 - f) * 0.95); }
    const zahl = String(s.amount);
    const dichteText = (t2) => (t2 < 1000 ? 1 : 1 - k01((t2 - 1000) / (TOTAL_MS - 1000)));
    // „−X" am Verlierer: steigt ab t=0 in Zellen auf
    { const u = glatt(t / 700), dichte = dichteText(t), str = '-' + zahl, br = textBreite(str, z);
      if (dichte > 0.04) text(s, str, ax - rd(br / 2), ay - rd(A.h / S * 0.45) - 5 * z - rd(u * 10), z, F.rot, F.rotHell, dichte); }
    // „+X" am Empfänger: ab der ersten Landung
    if (ab > -160) { const a2 = t - (LAND_MS - 120), u = glatt(a2 / 700), dichte = dichteText(a2 + 400), str = '+' + zahl, br = textBreite(str, z);
      if (a2 > 0 && dichte > 0.04) text(s, str, bx - rd(br / 2), by - rd(B.h / S * 0.45) - 5 * z - rd(u * 10), z, F.gruen, F.gruenHell, dichte); }
    if (t >= TOTAL_MS) { aufraeumen(s); return false; }
    return true;
  }
  function aus(u) { return 1 - (1 - k01(u)) * (1 - k01(u)); }

  /** `o`: { fromEl, toEl, amount } — false, wenn nichts gezeigt werden kann. */
  root.ppFx123Start = function (o) {
    try {
      if (!erlaubt() || !o || !o.fromEl || !o.toEl) return false;
      const A = mitte(o.fromEl), B = mitte(o.toEl);
      const ph = root.ppFxHeldPixel ? root.ppFxHeldPixel({ x: A.x, y: A.y }).px : 3, S = Math.max(2, rd(ph));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = { tot: false, S, W, Hh, cvs, g, zeitgeber: [], t0: null, von: A, nach: B, amount: Math.max(0, Math.floor(o.amount || 0)) };
      SZENEN.push(s);
      s.sicher = setTimeout(() => aufraeumen(s), MAX_MS);
      const T = (ms, name, opts) => { const h = klang(name, opts, ms); if (h) s.zeitgeber.push(h); };
      T(0, 'pull_swell', { rate: 1.1, volume: 0.25 });
      T(0, 'debuff', { rate: 0.8, volume: 0.15 });
      T(40, 'pull_sparkle', { rate: 0.9, volume: 0.25 });
      T(200, 'pull_sparkle', { rate: 1.1, volume: 0.22 });
      T(380, 'pull_sparkle', { rate: 1.3, volume: 0.22 });
      T(LAND_MS - 200, 'heal', { rate: 1.0, volume: 0.35 });
      T(LAND_MS - 120, 'status_remove', { rate: 1.3, volume: 0.2 });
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
  root.ppFx123Aktiv = () => SZENEN.length > 0;
})(window);
