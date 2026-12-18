// Bildschirmeffekte der Kampagne (für Karten-Ereignisse aus dem Karten-Editor, map-events.js): Übergänge beim Kartenwechsel und dauerhafte Effekte.
// Alles in Pixeloptik (CLAUDE.md): harte Stufen statt weicher Verläufe, Bayer-Raster statt Alpha-Verläufen, Kästchen in ganzen Pixeln, Farben aus der
// Spielpalette. Eine Leinwand über allem (#ppFxCv), pointer-events: none.
//   ppFx.cover(kind, ms) / ppFx.uncover(kind, ms)   Übergang zu / von Schwarz: dither | blocks | wipe_l | wipe_r | wipe_u | wipe_d | iris | blinds | pixelate
//   ppFx.clear()                                     alle Übergänge/Effekte beenden und aufräumen (außer Tönung und Dauereffekte mit ppFx.set)
//   ppFx.set(kind, on, opt)                          dauerhaft: tint (opt.preset), vignette, scanlines, bars
//   ppFx.shake(ms, strength) / ppFx.flash(color, ms) einmalige Effekte
(function () {
  'use strict';
  const FX = window.ppFx = { kinds: ['dither', 'blocks', 'wipe_l', 'wipe_r', 'wipe_u', 'wipe_d', 'iris', 'blinds', 'pixelate'] };
  const DARK = '#0d0b14';
  const ORDER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  let cv = null, g = null, vig = null, scan = null, barsEl = null, cover = 0, tint = '';
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  function ensure() {
    if (!cv || !cv.isConnected) {
      cv = document.createElement('canvas'); cv.id = 'ppFxCv';
      cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:90;pointer-events:none;image-rendering:pixelated';
      document.body.appendChild(cv); g = cv.getContext('2d');
    }
    const w = Math.max(1, innerWidth), h = Math.max(1, innerHeight);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    g.imageSmoothingEnabled = false;
  }
  // Raster-Kacheln für den Dither-Übergang: k = 0…16 gefüllte Stufen (4 px je Kästchen)
  const tiles = [];
  function tile(k) {
    if (tiles[k]) return tiles[k];
    const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d'); x.fillStyle = DARK;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) if (ORDER[j * 4 + i] < k) x.fillRect(i * 4, j * 4, 4, 4);
    return (tiles[k] = x.createPattern(c, 'repeat'));
  }
  function mapCanvas() { return document.querySelector('#mapRoot canvas'); }
  const STEPS = 16;
  /** zeichnet den Zustand c (0 = frei, 1 = ganz bedeckt) für kind */
  function draw(kind, c, order) {
    ensure(); const W = cv.width, H = cv.height; g.clearRect(0, 0, W, H);
    if (c <= 0) return; g.fillStyle = DARK;
    if (kind === 'dither') { const k = Math.round(c * STEPS); if (k >= 16) g.fillRect(0, 0, W, H); else if (k > 0) { g.fillStyle = tile(k) || DARK; g.fillRect(0, 0, W, H); } }
    else if (kind === 'blocks') { const B = 32, cols = Math.ceil(W / B), rows = Math.ceil(H / B), n = Math.round(c * cols * rows); for (let i = 0; i < n; i++) { const q = order[i]; g.fillRect((q % cols) * B, Math.floor(q / cols) * B, B, B); } }
    else if (kind === 'wipe_l' || kind === 'wipe_r') { const B = 32, cols = Math.ceil(W / B), n = Math.round(c * cols); for (let i = 0; i < n; i++) g.fillRect((kind === 'wipe_l' ? i : cols - 1 - i) * B, 0, B, H); }
    else if (kind === 'wipe_u' || kind === 'wipe_d') { const B = 32, rows = Math.ceil(H / B), n = Math.round(c * rows); for (let i = 0; i < n; i++) g.fillRect(0, (kind === 'wipe_u' ? i : rows - 1 - i) * B, W, B); }
    else if (kind === 'blinds') { const B = 48, rows = Math.ceil(H / B), w = Math.round(c * 8) / 8 * W; for (let r = 0; r < rows; r++) g.fillRect(r % 2 ? W - w : 0, r * B, w, B); }
    else if (kind === 'iris') {
      const B = 16, cols = Math.ceil(W / B), rows = Math.ceil(H / B), R = (1 - c) * Math.hypot(W, H) / 2, cx = W / 2, cy = H / 2;
      for (let j = 0; j < rows; j++) { let run = -1; for (let i = 0; i <= cols; i++) { const out = i < cols && Math.hypot(i * B + B / 2 - cx, j * B + B / 2 - cy) > R; if (out && run < 0) run = i; else if (!out && run >= 0) { g.fillRect(run * B, j * B, (i - run) * B, B); run = -1; } } }
    } else if (kind === 'pixelate') {
      const src = mapCanvas(), p = Math.min(1, c / 0.8);
      if (src && src.width) {
        const r = src.getBoundingClientRect(), b = Math.max(1, Math.pow(2, Math.round(p * 6))), tw = Math.max(1, Math.ceil(r.width / b)), th = Math.max(1, Math.ceil(r.height / b));
        const t = document.createElement('canvas'); t.width = tw; t.height = th; const tg = t.getContext('2d'); tg.imageSmoothingEnabled = false; tg.drawImage(src, 0, 0, src.width, src.height, 0, 0, tw, th);
        g.fillStyle = DARK; g.fillRect(0, 0, W, H); g.drawImage(t, 0, 0, tw, th, r.left, r.top, tw * b, th * b);
      }
      if (c > 0.8) { const k = Math.round((c - 0.8) / 0.2 * STEPS); g.fillStyle = k >= 16 ? DARK : (tile(k) || DARK); g.fillRect(0, 0, W, H); }
    }
  }
  function shuffled(n) { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function run(kind, ms, from, to) {
    if (FX.kinds.indexOf(kind) < 0) kind = 'dither';
    ensure(); const B = 32, order = shuffled(Math.ceil(cv.width / B) * Math.ceil(cv.height / B)), t0 = performance.now(), dur = Math.max(80, ms || 600);
    return new Promise(res => {
      let last = -1;
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / dur), c = from + (to - from) * k, q = Math.round(c * 24);   // höchstens 24 Stufen: harte Schritte
        if (q !== last) { last = q; draw(kind, kind === 'pixelate' ? c : q / 24, order); }
        if (k < 1) requestAnimationFrame(tick); else { cover = to; if (to <= 0) { g.clearRect(0, 0, cv.width, cv.height); } res(); }
      };
      requestAnimationFrame(tick);
    });
  }
  FX.cover = (kind, ms) => run(kind, ms, 0, 1);
  FX.uncover = (kind, ms) => run(kind, ms, 1, 0);
  FX.clear = () => { try { ensure(); g.clearRect(0, 0, cv.width, cv.height); cover = 0; } catch (e) {} };

  // ───────── Dauereffekte ─────────
  const TINTS = { none: '', sepia: 'sepia(1)', gray: 'grayscale(1)', night: 'brightness(.62) contrast(1.1) saturate(.75)', dusk: 'sepia(.45) saturate(1.5) hue-rotate(-18deg)', red: 'sepia(1) saturate(4) hue-rotate(-55deg)', blue: 'sepia(1) saturate(3) hue-rotate(165deg)', green: 'sepia(1) saturate(3) hue-rotate(60deg)', invert: 'invert(1)', dream: 'saturate(1.6) hue-rotate(40deg) brightness(1.1)', contrast: 'contrast(1.6)', bright: 'brightness(1.5)', dark: 'brightness(.35)' };
  FX.tints = Object.keys(TINTS);
  function overlay(id, z) { let e = document.getElementById(id); if (!e) { e = document.createElement('canvas'); e.id = id; e.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:' + z + ';pointer-events:none;image-rendering:pixelated'; document.body.appendChild(e); } e.width = Math.max(1, innerWidth); e.height = Math.max(1, innerHeight); return e; }
  function paintVignette() {
    const e = overlay('ppFxVig', 89), x = e.getContext('2d'), W = e.width, H = e.height, B = 6, cols = Math.ceil(W / B), rows = Math.ceil(H / B); x.fillStyle = DARK;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const dx = (i * B + B / 2 - W / 2) / (W / 2), dy = (j * B + B / 2 - H / 2) / (H / 2), d = Math.sqrt(dx * dx * 0.7 + dy * dy), lvl = Math.max(0, Math.min(1, (d - 0.55) / 0.55)) * 16;
      if (ORDER[(j & 3) * 4 + (i & 3)] < lvl) x.fillRect(i * B, j * B, B, B);
    }
  }
  function paintScan() { const e = overlay('ppFxScan', 88), x = e.getContext('2d'); x.fillStyle = DARK; x.globalAlpha = 0.28; for (let y = 0; y < e.height; y += 4) x.fillRect(0, y, e.width, 2); }
  FX.set = (kind, on, opt) => {
    opt = opt || {};
    if (kind === 'tint') {
      const st = document.getElementById('stage') || document.getElementById('app'); tint = on ? (TINTS[opt.preset] != null ? TINTS[opt.preset] : '') : '';
      if (st) st.style.filter = tint || '';
    } else if (kind === 'vignette') { const e = document.getElementById('ppFxVig'); if (on) paintVignette(); else if (e) e.remove(); }
    else if (kind === 'scanlines') { const e = document.getElementById('ppFxScan'); if (on) paintScan(); else if (e) e.remove(); }
    else if (kind === 'bars') {
      let e = document.getElementById('ppFxBars');
      if (!on) { if (e) e.remove(); return; }
      if (!e) { e = document.createElement('div'); e.id = 'ppFxBars'; e.style.cssText = 'position:fixed;inset:0;z-index:89;pointer-events:none'; e.innerHTML = '<div style="position:absolute;left:0;right:0;top:0;height:0;background:' + DARK + '"></div><div style="position:absolute;left:0;right:0;bottom:0;height:0;background:' + DARK + '"></div>'; document.body.appendChild(e); }
      const h = Math.round(innerHeight * 0.12 / 8) * 8; let n = 0; const id = setInterval(() => { n++; const v = Math.min(h, n * 8) + 'px'; e.children[0].style.height = v; e.children[1].style.height = v; if (n * 8 >= h) clearInterval(id); }, 30);
    }
  };
  /** Bildschirm wackelt: ganze Pixel, 20 Schritte/s */
  FX.shake = (ms, strength) => new Promise(res => {
    const st = document.getElementById('stage') || document.getElementById('app'), s = Math.max(1, Math.min(24, Math.round(strength || 4))); const t0 = performance.now();
    const id = setInterval(() => { const k = (performance.now() - t0) / (ms || 400); if (k >= 1) { clearInterval(id); st.style.transform = ''; res(); return; } const a = Math.max(1, Math.round(s * (1 - k))); st.style.transform = 'translate(' + (Math.round((Math.random() * 2 - 1) * a)) + 'px,' + (Math.round((Math.random() * 2 - 1) * a)) + 'px)'; }, 50);
  });
  /** Farbblitz: deckt in einem Schritt, löst sich dann im Raster auf */
  FX.flash = async (color, ms) => {
    ensure(); const W = cv.width, H = cv.height; g.fillStyle = color || '#f1e5fa'; g.fillRect(0, 0, W, H); await sleep(80);
    const t0 = performance.now(), dur = Math.max(100, ms || 400);
    await new Promise(res => { let last = -1; const tick = (now) => { const k = Math.min(1, (now - t0) / dur), q = Math.round((1 - k) * 8); if (q !== last) { last = q; g.clearRect(0, 0, W, H); if (q > 0) { g.fillStyle = color || '#f1e5fa'; const cell = 8; for (let j = 0; j < Math.ceil(H / cell); j++) for (let i = 0; i < Math.ceil(W / cell); i++) if (ORDER[(j & 3) * 4 + (i & 3)] * 8 / 16 < q) g.fillRect(i * cell, j * cell, cell, cell); } } if (k < 1) requestAnimationFrame(tick); else { g.clearRect(0, 0, W, H); res(); } }; requestAnimationFrame(tick); });
  };
  /** alles Dauerhafte zurücknehmen (Neustart, Ende der Tests) */
  FX.reset = () => { FX.set('tint', false); FX.set('vignette', false); FX.set('scanlines', false); FX.set('bars', false); FX.clear(); };
  addEventListener('resize', () => { if (document.getElementById('ppFxVig')) paintVignette(); if (document.getElementById('ppFxScan')) paintScan(); });
})();
