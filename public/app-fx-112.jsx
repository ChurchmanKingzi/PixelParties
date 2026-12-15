// ═════════════════════════════════════════════════════════════════
//  app-fx-112 — Elixir of Rage   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, Handler in app-board.jsx): `play_elixir_rage` `{ owner, heroIdx, gain }` (cards/effects/elixir-of-rage.js, `RAGE_MS` = `PP_FX112.RAGE_MS`).
//  Der Idle-Sprite des Helden blinkt DUNKELROT: jedes Sprite-Pixel wird per Bayer-Dither durch ein Rot (nach seiner Helligkeit dunkel/mittel/hell, Details bleiben lesbar) ersetzt;
//  die Dichte wechselt im Blinktakt (halb / voll / schwach / voll …, `steps(1)`-artig, kein weiches Pulsieren) und klingt im Dither aus.
//  Dazu poppen Wut-Zeichen „#" (11×11-Zellen-Sprite, Balken 2 Zellen dick, heller Rand oben links, dunkle Außenkontur) an wechselnden Stellen AUF dem Sprite, zittern je Bild um eine Zelle und lösen sich im Dither auf.
//  Über dem Kopf steigen zwei Reihen Dampfwolken auf (Scheiben aus Zellen in Weiß/Hellgrau/Grau, unten dunkler schattiert, Auflösung im Dither).
//  PIXELGRÖSSE: Sprite in seinem Hero-Pixel (Breite des `.hero-idle-canvas` / Frame-Breite); Effekt-Rasterzelle S = max(2, round(Hero-Pixel)); keine Drehung, kein Alpha, harte Kanten, Palettenfarben.
//  Rückfall (Animationen aus, Retro, `__ppFx112Aus`, kein Held-Sprite): `ppFx112Start` gibt false zurück — der Server wartet gleich lang, der Held bekommt den Zuwachs trotzdem.
//  Klänge: Start `elem_fire` (tief) + `elem_dark`; jedes Wut-Zeichen `pull_crack` (hoch); Dampf `elem_wind` (hoch); Zuwachs-Moment (RAGE_MS × 0,55) `buff` + `heavy_impact`.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const RAGE_MS = 1300, MAX_MS = 5000;
  root.PP_FX112 = { RAGE_MS };
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bay = (x, y) => (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16;
  // Palettenfarben: Rot (dunkel/mittel/hell), Zeichen, Dampf
  const ROT = [[80, 0, 0], [120, 0, 0], [200, 0, 0]];
  const ZEICHEN = '#ff491a', RAND = '#1f0f04', GLANZ = '#fad54a';
  const DAMPF = ['#ffffff', '#e6e6e6', '#a8a8a8'];
  const rd = Math.round;
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (a, b) => { let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  // Blinktakt: [bis ms, Dichte der Rotfärbung]
  const BLINK = [[120, 0.5], [240, 1], [360, 0.3], [480, 1], [600, 0.3], [740, 1], [1100, 0.75], [1160, 0.45], [1230, 0.2], [1300, 0]];
  // Wut-Zeichen: Startzeit (ms), Lage im Umriss des Sprites (Bruchteile von Breite/Höhe)
  const ZEICHEN_LISTE = [{ t: 80, fx: 0.32, fy: 0.3 }, { t: 240, fx: 0.7, fy: 0.42 }, { t: 400, fx: 0.5, fy: 0.12 }, { t: 560, fx: 0.24, fy: 0.62 }, { t: 700, fx: 0.76, fy: 0.7 }];
  const ZEICHEN_MS = 520;
  // 11×11-Zellen-Sprite: zwei senkrechte und zwei waagerechte Balken, 2 Zellen dick, Lücken 3 Zellen; Rand nur außen (Flächenfüllung von außen)
  const HASH_GLYPH = (() => {
    const z = [];
    for (let y = 0; y < 11; y++) { let r = ''; for (let x = 0; x < 11; x++) r += ((x === 2 || x === 3 || x === 7 || x === 8) || (y === 2 || y === 3 || y === 7 || y === 8)) ? '#' : '.'; z.push(r); }
    return z;
  })();
  const GLYPH_ZELLEN = (() => {
    const n = HASH_GLYPH.length, w = n + 2, ist = (x, y) => x >= 1 && y >= 1 && x <= n && y <= n && HASH_GLYPH[y - 1][x - 1] === '#';
    const aussen = new Set(), stapel = [[0, 0]];
    while (stapel.length) {
      const [x, y] = stapel.pop(), k = y * w + x;
      if (x < 0 || y < 0 || x >= w || y >= w || aussen.has(k) || ist(x, y)) continue;
      aussen.add(k); stapel.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
    const fuell = [], rand = [];
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
      if (ist(x, y)) fuell.push([x - 1, y - 1, (x - 1 < 2 || y - 1 < 2 || ist(x - 1, y) === false || ist(x, y - 1) === false) ? 1 : 0]);
      else if (aussen.has(y * w + x) && (ist(x + 1, y) || ist(x - 1, y) || ist(x, y + 1) || ist(x, y - 1) || ist(x + 1, y + 1) || ist(x - 1, y - 1) || ist(x + 1, y - 1) || ist(x - 1, y + 1))) rand.push([x - 1, y - 1]);
    }
    return { fuell, rand };
  })();
  const SZENEN = [];

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) return setTimeout(f, ms); f();
    return null;
  }
  function erlaubt() { return !(root.__ppFx112Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }

  function aufraeumen(s) {
    if (!s || s.tot) return;
    s.tot = true;
    const i = SZENEN.indexOf(s); if (i >= 0) SZENEN.splice(i, 1);
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    (s.zeitgeber || []).forEach((h) => { try { clearTimeout(h); } catch (e) { /* weg */ } });
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
  }

  /** Frame des Sheets lesen: Pixeldaten und Umriss. */
  function frameLesen(s) {
    const E = s.E, meta = E.meta, fw = meta.frameWidth, fh = meta.frameHeight, vert = meta.layout === 'vertical';
    const frame = s.platz._ppFrame | 0;
    s.fg.clearRect(0, 0, fw, fh);
    s.fg.drawImage(E.img, vert ? 0 : frame * fw, vert ? frame * fh : 0, fw, fh, 0, 0, fw, fh);
    const d = s.fg.getImageData(0, 0, fw, fh).data;
    let x0 = fw, x1 = -1, y0 = fh, y1 = -1;
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) if (d[(y * fw + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { x0 = 0; x1 = fw - 1; y0 = 0; y1 = fh - 1; }
    return { d, fw, fh, x0, x1: x1 + 1, y0, y1: y1 + 1 };
  }

  function dichte(t) { for (const [bis, d] of BLINK) if (t < bis) return d; return 0; }

  function zelle(s, x, y, farbe, w, h) { s.g.fillStyle = farbe; s.g.fillRect(x * s.S, y * s.S, (w || 1) * s.S, (h || 1) * s.S); }

  /** Wut-Zeichen „#" an Zellenposition (zx, zy) = linke obere Ecke; `sicht` 0..1 (Dither beim Ein-/Ausblenden). */
  function zeichen(s, zx, zy, sicht) {
    const ok = (cx, cy) => sicht >= 0.99 || bay(cx, cy) <= sicht;
    for (const [x, y] of GLYPH_ZELLEN.rand) if (ok(zx + x, zy + y)) zelle(s, zx + x, zy + y, RAND);
    for (const [x, y, hell] of GLYPH_ZELLEN.fuell) if (ok(zx + x, zy + y)) zelle(s, zx + x, zy + y, hell ? GLANZ : ZEICHEN);
  }

  /** Eine Dampfwolke: Scheibe aus Zellen um (cx, cy), Halbmesser r; unten dunkler; `sicht` 0..1 als Dither. */
  function wolke(s, cx, cy, r, sicht, seed) {
    const blobs = [[0, 0, r], [-r * 0.7, r * 0.25, r * 0.7], [r * 0.7, r * 0.2, r * 0.75], [r * 0.1, -r * 0.55, r * 0.65]];
    for (let y = -Math.ceil(r * 1.6); y <= Math.ceil(r * 1.4); y++) {
      for (let x = -Math.ceil(r * 1.8); x <= Math.ceil(r * 1.8); x++) {
        let drin = false;
        for (const [bx, by, br] of blobs) { const dx = x - bx, dy = y - by; if (dx * dx + dy * dy <= br * br) { drin = true; break; } }
        if (!drin) continue;
        const px = cx + x, py = cy + y;
        if (sicht < 0.99 && bay(px, py) > sicht) continue;
        // Schattierung: unten und rechts dunkler, mit etwas Dither-Rauschen
        const u = (y + r) / (2.2 * r), v = (x + r) / (3.4 * r);
        const w = u * 0.8 + v * 0.35 + (hash(px + seed, py) - 0.5) * 0.25;
        zelle(s, px, py, w < 0.3 ? DAMPF[0] : w < 0.58 ? DAMPF[1] : DAMPF[2]);
      }
    }
  }

  function zeichne(s, t) {
    const { S, g } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    const cv = s.platz.querySelector('canvas.hero-idle-canvas');
    if (!cv || !s.platz.isConnected) { aufraeumen(s); return false; }
    const rc = cv.getBoundingClientRect();
    if (!(rc.width > 0)) { aufraeumen(s); return false; }
    const fr = frameLesen(s), P = rc.width / fr.fw;
    // ── 1. Dunkelrotes Blinken: Sprite-Pixel per Bayer-Dither durch Rot ersetzen ──
    const dich = dichte(t);
    if (dich > 0) {
      const id = s.mg.createImageData(fr.fw, fr.fh), od = id.data, d = fr.d;
      for (let y = 0; y < fr.fh; y++) for (let x = 0; x < fr.fw; x++) {
        const a = (y * fr.fw + x) * 4;
        if (d[a + 3] === 0) continue;
        if (dich < 0.99 && bay(x, y) > dich) continue;
        const lum = (d[a] * 0.3 + d[a + 1] * 0.59 + d[a + 2] * 0.11) / 255;
        const c = ROT[lum < 0.35 ? 0 : lum < 0.7 ? 1 : 2];
        od[a] = c[0]; od[a + 1] = c[1]; od[a + 2] = c[2]; od[a + 3] = 255;
      }
      s.mg.putImageData(id, 0, 0);
      g.drawImage(s.mask, 0, 0, fr.fw, fr.fh, rd(rc.left), rd(rc.top), Math.max(1, rd(rc.width)), Math.max(1, rd(rc.height)));
    }
    // Sprite-Umriss in Bildschirm-Pixeln
    const bx0 = rc.left + fr.x0 * P, bx1 = rc.left + fr.x1 * P, by0 = rc.top + fr.y0 * P, by1 = rc.top + fr.y1 * P;
    // ── 2. Dampfwolken über dem Kopf: zwei Reihen (linke/rechte Kopfseite) ──
    for (let reihe = 0; reihe < 2; reihe++) {
      for (let n = 0; n < 9; n++) {
        const t0 = 90 + n * 105 + reihe * 50, a = t - t0;
        const leben = 720;
        if (a < 0 || a >= leben) continue;
        const u = a / leben;
        const seed = n * 17 + reihe * 5;
        const wackel = Math.round(Math.sin(a / 120 + seed) * 2) + (hash(seed, 3) > 0.5 ? 1 : -1);
        const cx = rd((bx0 + (bx1 - bx0) * (reihe ? 0.68 : 0.32)) / S) + (reihe ? 1 : -1) * rd(u * 3) + wackel;
        const cy = rd((by0 + (by1 - by0) * 0.08) / S) - rd(u * 13) - 2;
        const r = 1.6 + u * 2.4 + hash(seed, 9) * 0.7;
        const sicht = u < 0.12 ? u / 0.12 : u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1;
        if (sicht <= 0.02) continue;
        wolke(s, cx, cy, r, k01(sicht), seed);
      }
    }
    // ── 3. Wut-Zeichen auf dem Sprite ──
    ZEICHEN_LISTE.forEach((z, i) => {
      const a = t - z.t;
      if (a < 0 || a >= ZEICHEN_MS) return;
      const u = a / ZEICHEN_MS;
      const sicht = u < 0.12 ? 0.5 : u > 0.8 ? 1 - (u - 0.8) / 0.2 : 1;
      if (sicht <= 0.02) return;
      const zit = ((Math.floor(a / TAKT) + i) & 1) ? 1 : 0;
      const zx = rd((bx0 + (bx1 - bx0) * z.fx) / S) - 6 + zit, zy = rd((by0 + (by1 - by0) * z.fy) / S) - 6 - ((Math.floor(a / TAKT) >> 1) & 1);
      zeichen(s, zx, zy, sicht);
    });
    if (t >= RAGE_MS + 120) { aufraeumen(s); return false; }
    return true;
  }

  /** `o`: { heroEl, gain } — false, wenn nichts gezeigt werden kann. */
  root.ppFx112Start = function (o) {
    try {
      if (!erlaubt() || !o || !o.heroEl) return false;
      const platz = o.heroEl._ppFigurPlatz, E = platz && platz._ppEintrag;
      if (!platz || !platz.isConnected || !E || !E.img || !E.meta || platz.style.display === 'none') return false;
      const cvH = platz.querySelector('canvas.hero-idle-canvas'), rH = cvH ? cvH.getBoundingClientRect() : null;
      if (!(E.meta.frameWidth > 0)) return false;
      const ph = rH && rH.width > 0 ? rH.width / E.meta.frameWidth : (root.ppFxHeldPixel ? root.ppFxHeldPixel(o.heroEl).px : 3);
      const S = Math.max(2, rd(ph));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const fc = document.createElement('canvas'); fc.width = E.meta.frameWidth; fc.height = E.meta.frameHeight;
      const fg = fc.getContext('2d', { willReadFrequently: true }); fg.imageSmoothingEnabled = false;
      const mask = document.createElement('canvas'); mask.width = fc.width; mask.height = fc.height;
      const mg = mask.getContext('2d', { willReadFrequently: true }); mg.imageSmoothingEnabled = false;
      const s = { tot: false, o, platz, E, S, W, Hh, cvs, g, fg, mask, mg, zeitgeber: [], t0: performance.now() };
      SZENEN.push(s);
      const T = (ms, name, opts) => { const h = klang(name, opts, ms); if (h) s.zeitgeber.push(h); };
      T(0, 'elem_fire', { rate: 0.55, volume: 0.45 });
      T(30, 'elem_dark', { rate: 0.7, volume: 0.35 });
      ZEICHEN_LISTE.forEach((z, i) => T(z.t, 'pull_crack', { rate: 1.3 + (i % 3) * 0.12, volume: 0.22 }));
      T(160, 'elem_wind', { rate: 1.6, volume: 0.22 });
      T(620, 'elem_wind', { rate: 1.4, volume: 0.2 });
      T(RAGE_MS * 0.55, 'buff', { rate: 0.85, volume: 0.5 });
      T(RAGE_MS * 0.55, 'heavy_impact', { rate: 1.25, volume: 0.32 });
      s.sicher = setTimeout(() => aufraeumen(s), MAX_MS);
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
      return !s.tot;
    } catch (err) { return false; }
  };
  root.ppFx112Aktiv = () => SZENEN.length > 0;
})(window);
