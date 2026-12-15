// ═════════════════════════════════════════════════════════════════
//  app-fx-116 — At the Source of the Light   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, Handler in app-board.jsx): `play_source_light` `{ owner, duration }` (cards/effects/at-the-source-of-the-light.js, `ANIM_MS` = `PP_FX116.TOTAL_MS`).
//  Eine riesige LILA LICHTSÄULE („Pillar of Light", Kartenbild: breiter Halo, helle Mitte mit Schachbrett-Rand) beginnt in der MITTE des Spielfeldes (Mitte aller Helden-/Support-Zonen) und steigt bis zur
//  Oberkante des Bildschirms auf. Die Säule ist sehr breit (rund 40 % der Spielfeldbreite): Außenhalo, Mittelband, weißlila Kern; die Stirn der wachsenden Säule leuchtet heller; am Fuß
//  liegt ein flacher Lichtring, Funken und kleine Kreuze steigen im Licht auf; die Streifen wandern aufwärts und flackern leicht. Danach schmilzt die Säule im Dither weg.
//  `variant: 'pillar'` (Pillar of Light, `cards/effects/pillar-of-light.js`): dieselbe Säule, schlanker (≈ 30 % der Spielfeldbreite).
//  Zeiten (ms ab Start): Wachsen 0–520 · Halten bis 1500 · Verblassen bis 2100 (`TOTAL_MS`).
//  PIXELGRÖSSE: Rasterzelle S = max(2, round(Hero-Pixel)) (`ppFxHeldPixel` in der Feldmitte); die Säule wird in einer kleinen Zellen-Leinwand gerechnet (eine Zelle = S×S Pixel) und ganzzahlig
//  hochgezogen (`imageSmoothingEnabled = false`). Kein Drehen, kein Alpha (Verläufe und Ausblenden als Bayer-Dither), harte Kanten, Palettenfarben (`anwenden.js` rastet die Hex-Werte).
//  Rückfall (Animationen aus, Retro, `__ppFx116Aus`): `ppFx116Start` gibt false zurück — der Server wartet gleich lang, die Karte wirkt trotzdem.
//  Klänge: `pull_swell` + `elem_holy` beim Aufbruch, `buff` (tief) beim Erreichen der Oberkante, `pull_sparkle` im Aufstieg, `status_remove` beim Verblassen.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const WACHS_MS = 520, HALT_MS = 1500, TOTAL_MS = 2100, MAX_MS = 5000;
  root.PP_FX116 = { TOTAL_MS };
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bay = (x, y) => (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16;
  const F = { aussen: '#401a66', halo: '#7e41ba', mittel: '#c98aff', kern: '#d9c0ec', weiss: '#ffffff', gelb: '#fad54a' };
  const rd = Math.round;
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const aus = (u) => 1 - (1 - k01(u)) * (1 - k01(u));
  const hash = (a, b) => { let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const C = {}; Object.keys(F).forEach((k) => { C[k] = rgb(F[k]); });
  const SZENEN = [];

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) return setTimeout(f, ms); f();
    return null;
  }
  function erlaubt() { return !(root.__ppFx116Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }

  function aufraeumen(s) {
    if (!s || s.tot) return;
    s.tot = true;
    const i = SZENEN.indexOf(s); if (i >= 0) SZENEN.splice(i, 1);
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    (s.zeitgeber || []).forEach((h) => { try { clearTimeout(h); } catch (e) { /* weg */ } });
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
  }

  /** Ein Bild der Säule in die kleine Zellen-Leinwand (`s.px`, ImageData) rechnen, dann ganzzahlig auf die große Leinwand ziehen. */
  function zeichne(s, t) {
    const { S, g, cols, rows, sx, basis, halb } = s;
    const d = s.data;
    d.fill(0);
    const wachs = aus(t / WACHS_MS);
    const verbl = t > HALT_MS ? k01((t - HALT_MS) / (TOTAL_MS - HALT_MS)) : 0;
    const front = basis - rd(basis * wachs);                  // oberste leuchtende Zeile (Zellen); 0 = Bildoberkante
    const breite = halb * (1 - 0.3 * verbl) * (0.55 + 0.45 * aus(t / 260));
    const fl = Math.floor(t / 100);
    for (let y = Math.max(0, front - 2); y <= basis + 1; y++) {   // die Säule wächst AUS der Feldmitte nach oben (nichts unterhalb)
      const ab = basis - y;                                    // Höhe über dem Fuß (Zellen)
      const hoch = ab / Math.max(1, basis);
      const kegel = 1 + 0.12 * hoch;                           // nach oben leicht aufgeweitet
      const stirn = y - front;                                 // < 6: heller Saum der wachsenden Spitze
      for (let x = 0; x < cols; x++) {
        const dx = Math.abs(x - sx);
        const b = breite * kegel;
        if (dx > b) continue;
        let p = 1 - dx / b;                                    // 1 in der Mitte, 0 am Rand
        // wandernde Streifen + Flackern (zellig, kein Verlauf)
        p += 0.03 * Math.sin((y + t / 12) / 4.5) + (hash(x >> 1, 5) - 0.5) * 0.1 + (hash(x >> 1, fl + (y >> 3)) - 0.5) * 0.05;
        // Fuß: Säule aus dem Boden geboren — unten kräftiger, nach oben etwas schwächer
        p *= 1.05 - 0.22 * hoch;
        if (ab < 7) p *= (ab + 1) / 8;                           // Fuß: läuft in die Feldmitte aus (Dither-Rand)
        p *= 1 - verbl * (0.55 + 0.45 * hash(x, y >> 1));
        if (stirn < 0) continue;
        if (stirn < 5) p += (5 - stirn) * 0.09;
        if (p <= 0.02) continue;
        const bv = bay(x, y);
        let farbe = null;
        if (p > 0.82) farbe = (p > 0.9 || bv < (p - 0.82) / 0.08) ? C.kern : C.mittel;               // Kern, Schachbrett-Rand zum Mittelband
        else if (p > 0.5) farbe = bv < (p - 0.5) / 0.32 ? C.mittel : C.halo;
        else if (p > 0.18) farbe = bv < (p - 0.18) / 0.32 ? C.halo : (bv < 0.75 ? C.aussen : null);
        else farbe = bv < p / 0.18 ? C.aussen : null;
        if (!farbe) continue;
        const o = (y * cols + x) * 4;
        d[o] = farbe[0]; d[o + 1] = farbe[1]; d[o + 2] = farbe[2]; d[o + 3] = 255;
      }
    }
    // Fußring: flache Lichtellipse, die sich aufweitet und im Dither zergeht
    if (t < 1100) {
      const u = t / 1100, r = 6 + aus(u) * halb * 0.9;
      const n = Math.round(r * 6);
      for (let a = 0; a < n; a++) {
        const w = (a / n) * Math.PI * 2, x = rd(sx + Math.cos(w) * r), y = rd(basis + Math.sin(w) * r * 0.28);
        if (x < 0 || x >= cols || y < 0 || y >= rows || bay(x, y) > 1 - u * 0.9) continue;
        const o = (y * cols + x) * 4, c = (a & 1) ? C.kern : C.mittel;
        d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
      }
    }
    // Funken und kleine Kreuze steigen im Licht auf
    const putz = (x, y, c) => { if (x < 0 || x >= cols || y < 0 || y >= rows) return; const o = (y * cols + x) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; };
    if (t > 120 && verbl < 0.8) {
      for (let k = 0; k < 26; k++) {
        const t0 = hash(k, 1) * 900, dauer = 1200 + hash(k, 2) * 700;
        const a = (t - t0) % dauer; if (t < t0 || a < 0) continue;
        const u = a / dauer;
        const x = rd(sx + (hash(k, 3) - 0.5) * breite * 1.3 + Math.sin(a / 260 + k) * 2), y = rd(basis - u * basis * 1.05);
        if (y < 1 || y >= rows) continue;
        const c = ((Math.floor(t / TAKT) + k) & 1) ? C.weiss : C.gelb;
        putz(x, y, c);
        if (k % 3 === 0) { putz(x - 1, y, c); putz(x + 1, y, c); putz(x, y - 1, c); putz(x, y + 1, c); }
      }
    }
    s.px.putImageData(s.img, 0, 0);
    g.clearRect(0, 0, s.W, s.Hh);
    g.drawImage(s.mini, 0, 0, cols, rows, s.ox, 0, cols * S, rows * S);
    if (t >= TOTAL_MS + 60) { aufraeumen(s); return false; }
    return true;
  }

  /** Mitte des Spielfeldes: Rechteck um ALLE Helden- und Support-Zonen beider Seiten (die Zonen liegen auf der geneigten Plane; `.board-center` selbst ist größer/versetzt). */
  function feldMitte() {
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    document.querySelectorAll('[data-hero-zone],[data-support-zone]').forEach((el) => {
      const q = el.getBoundingClientRect();
      if (!(q.width > 4 && q.height > 4)) return;
      if (q.left < l) l = q.left; if (q.top < t) t = q.top; if (q.right > r) r = q.right; if (q.bottom > b) b = q.bottom;
    });
    if (r > l && b > t) return { x: (l + r) / 2, y: (t + b) / 2, w: r - l };
    const bc = document.querySelector('.board-center'), q = bc ? bc.getBoundingClientRect() : null;
    if (q && q.width > 50 && q.height > 50) return { x: q.left + q.width / 2, y: q.top + q.height / 2, w: q.width };
    return { x: window.innerWidth / 2, y: window.innerHeight / 2, w: window.innerWidth };
  }

  /** `o`: { variant }; Mitte = Rechteck um alle Helden-/Support-Zonen (`feldMitte`, sonst `.board-center`, sonst Fenstermitte) — false, wenn nichts gezeigt werden kann. */
  root.ppFx116Start = function (o) {
    try {
      if (!erlaubt()) return false;
      const fm = feldMitte();
      const mx = fm.x, my = fm.y, bw = fm.w;
      const schlank = !!(o && o.variant === 'pillar');   // Pillar of Light: dieselbe Säule, etwas schlanker
      const ph = root.ppFxHeldPixel ? root.ppFxHeldPixel({ x: mx, y: my }).px : 3, S = Math.max(2, rd(ph));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const halb = Math.max(18, rd((bw * (schlank ? 0.15 : 0.2)) / S));           // halbe Säulenbreite in Zellen (≈ ein Drittel des Spielfelds)
      const cols = halb * 2 + 12, rows = Math.ceil(Hh / S) + 1;
      const basis = Math.max(8, Math.min(rows - 1, rd(my / S)));
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const mini = document.createElement('canvas'); mini.width = cols; mini.height = rows;
      const px = mini.getContext('2d');
      const img = px.createImageData(cols, rows);
      const ox = rd(mx - (cols * S) / 2), sx = rd(cols / 2);
      const s = { tot: false, S, W, Hh, cvs, g, mini, px, img, data: img.data, cols, rows, sx, basis, halb, ox, zeitgeber: [] };
      SZENEN.push(s);
      s.sicher = setTimeout(() => aufraeumen(s), MAX_MS);
      const T = (ms, name, opts) => { const h = klang(name, opts, ms); if (h) s.zeitgeber.push(h); };
      T(0, 'pull_swell', { rate: 0.8, volume: 0.55 });
      T(0, 'elem_holy', { rate: 0.9, volume: 0.55 });
      T(220, 'buff', { rate: 0.7, volume: 0.45 });
      T(WACHS_MS - 60, 'pull_sparkle', { rate: 0.9, volume: 0.5 });
      T(800, 'pull_sparkle', { rate: 1.1, volume: 0.4 });
      T(1100, 'pull_sparkle', { rate: 1.3, volume: 0.35 });
      T(HALT_MS, 'status_remove', { rate: 0.8, volume: 0.35 });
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
  root.ppFx116Aktiv = () => SZENEN.length > 0;
})(window);
