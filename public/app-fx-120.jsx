// ═════════════════════════════════════════════════════════════════
//  app-fx-120 — Homecoming: ein Häuschen mit warm leuchtender Tür saugt die Kreatur heim   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, Handler in app-board.jsx): `play_homecoming` `{ owner, heroIdx, zoneSlot }` (cards/effects/homecoming.js, `HOME_MS` = `PP_FX120.HOME_MS`) — die Support Zone der abgehenden Kreatur.
//    Haus 0–300 ms: ein kleines Haus (Dach, Fenster, Tür) wächst im Dither über der Zone auf. Tür 300–700 ms: die Tür geht auf, warmes Licht fällt heraus (gelbe Dither-Fläche, die ausstrahlt),
//    Herzchen steigen auf. Heimzug 700–1100 ms: Funkelsterne wandern von der Zone zur Tür und verschwinden darin. Ausklang 1100–1300 ms: das Haus löst sich im Dither auf; danach fliegt die
//    Karte (Server-Flug) zur Hand ihres Besitzers.
//  PIXELGRÖSSE: Rasterzelle S = max(2, round(Hero-Pixel)) (`ppFxHeldPixel` an der Zone); Positionen rasten auf S. Kein Drehen, kein Alpha (Dither), harte Kanten, Palettenfarben.
//  Rückfall (Animationen aus, Retro, `__ppFx120Aus`): `ppFx120Start` gibt false zurück — der Server wartet gleich lang, die Karte wirkt trotzdem.
//  Klänge: Haus `summon` (hoch); Tür `pull_note`; Herzchen `pull_sparkle`; Heimzug `elem_wind` (hoch) + `pull_sparkle`; Ausklang `status_remove`.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const T_TUER = 300, T_HEIM = 700, T_AUS = 1100, HOME_MS = 1300, MAX_MS = 4000;
  root.PP_FX120 = { HOME_MS };
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bay = (x, y) => (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16;
  const F = { weiss: '#ffffff', creme: '#f9ecb3', gelb: '#fad54a', orange: '#ff7d00', rot: '#c80000', hellRot: '#ef2929', dunkelRot: '#780000', braun: '#9d612f', dunkelBraun: '#5a341a', rand: '#1f0f04', grau: '#a8a8a8' };
  const rd = Math.round;
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const aus = (u) => 1 - (1 - k01(u)) * (1 - k01(u));
  const hash = (a, b) => { let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const SZENEN = [];
  // Haus 15 × 14 Zellen; 'R' Dach, 'r' Dachkante, 'W' Wand, 'w' Fenster, 'T' Tür (wird bei offener Tür gelb), 'b' Rahmen
  const HAUS = [
    '.......b.......',
    '......bRb......',
    '.....bRRRb.....',
    '....bRRRRRb....',
    '...bRRRRRRRb...',
    '..bRRRRRRRRRb..',
    '.brrrrrrrrrrrb.',
    '..bWWWWWWWWWb..',
    '..bWwwWWWwwWb..',
    '..bWwwWWWwwWb..',
    '..bWWWWTTWWWb..',
    '..bWWWWTTWWWb..',
    '..bWWWWTTWWWb..',
    '..bbbbbbbbbbb..',
  ];
  const HERZ = ['.#.#.', '#####', '#####', '.###.', '..#..'];
  const STERN = ['..#..', '.###.', '#####', '.###.', '..#..'];

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) return setTimeout(f, ms); f();
    return null;
  }
  function erlaubt() { return !(root.__ppFx120Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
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
  function muster(s, m, zx, zy, farbe, sicht) {
    for (let j = 0; j < m.length; j++) for (let i = 0; i < m[j].length; i++) {
      if (m[j][i] !== '#') continue;
      if (sicht != null && sicht < 1 && bay(zx + i, zy + j) > sicht) continue;
      zelle(s, zx + i + 1, zy + j + 1, F.rand); 
    }
    for (let j = 0; j < m.length; j++) for (let i = 0; i < m[j].length; i++) {
      if (m[j][i] !== '#') continue;
      if (sicht != null && sicht < 1 && bay(zx + i, zy + j) > sicht) continue;
      zelle(s, zx + i, zy + j, farbe);
    }
  }
  function haus(s, hx, hy, sicht, offen) {
    const farbe = { b: F.rand, R: F.hellRot, r: F.dunkelRot, W: F.creme, w: F.gelb, T: offen ? F.gelb : F.braun };
    for (let j = 0; j < HAUS.length; j++) for (let i = 0; i < HAUS[j].length; i++) {
      const c = HAUS[j][i];
      if (c === '.') continue;
      if (sicht < 1 && bay(hx + i, hy + j) > sicht) continue;
      zelle(s, hx + i, hy + j, farbe[c]);
    }
    if (offen) { zelle(s, hx + 7, hy + 10, F.weiss, 2, 3); }                     // heller Kern der offenen Tür
  }

  function zeichne(s, t) {
    const { S, g } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    const zx = rd(s.z.x / S), zy = rd(s.z.y / S);
    const hx = zx - 7, hy = zy - 26;                                           // Haus über der Zone
    const sicht = t < T_TUER ? k01(t / T_TUER) : t < T_AUS ? 1 : 1 - k01((t - T_AUS) / (HOME_MS - T_AUS));
    const offen = t >= T_TUER && t < T_AUS + 100;
    haus(s, hx, hy, sicht, offen);
    const tuerX = hx + 8, tuerY = hy + 11;
    // warmes Licht aus der Tür
    if (offen && t < T_AUS + 200) {
      const u = k01((t - T_TUER) / 400), r = 3 + rd(aus(u) * 12);
      const dichte = t < T_AUS ? 0.6 : 0.6 * (1 - k01((t - T_AUS) / 200));
      for (let yy = 0; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) {
        if ((xx * xx) / 2.2 + yy * yy > r * r) continue;
        const gx = tuerX + xx, gy = tuerY + 2 + yy;
        if (bay(gx, gy) <= dichte * (1 - Math.sqrt((xx * xx) / 2.2 + yy * yy) / (r + 1))) zelle(s, gx, gy, (xx + yy) & 1 ? F.gelb : F.creme);
      }
    }
    // Herzchen steigen aus der Tür auf
    if (t >= T_TUER && t < T_AUS) {
      for (let n = 0; n < 4; n++) {
        const t0 = T_TUER + 60 + n * 130, a = t - t0;
        if (a < 0 || a > 520) continue;
        const u = a / 520, x = tuerX - 2 + rd(Math.sin(u * 6 + n) * 3) + (n - 2) * 3, y = hy - 2 - rd(aus(u) * 12);
        muster(s, HERZ, x, y, F.hellRot, k01(1.6 - u * 1.6));
      }
    }
    // Heimzug: Funkelsterne wandern von der Zone zur Tür
    if (t >= T_HEIM && t < T_AUS + 100) {
      for (let n = 0; n < 7; n++) {
        const t0 = T_HEIM + n * 45, a = t - t0;
        if (a < 0 || a > 380) continue;
        const u = aus(a / 380), ang = hash(n, 3) * Math.PI * 2, rad0 = 6 + hash(n, 9) * 7;
        const sx = zx + rd(Math.cos(ang) * rad0), sy = zy + rd(Math.sin(ang) * rad0 * 0.7);
        const x = rd(sx + (tuerX + 1 - sx) * u), y = rd(sy + (tuerY + 1 - sy) * u);
        if (u > 0.85 && bay(x, y) > 1 - (u - 0.85) / 0.15) continue;
        muster(s, STERN, x - 2, y - 2, n & 1 ? F.weiss : F.gelb, 1);
      }
    }
    if (t >= HOME_MS + 40) { aufraeumen(s); return false; }
    return true;
  }

  /** `o`: { zoneEl } — false, wenn nichts gezeigt werden kann. */
  root.ppFx120Start = function (o) {
    try {
      if (!erlaubt() || !o || !o.zoneEl) return false;
      const zm = mitte(o.zoneEl);
      const ph = root.ppFxHeldPixel ? root.ppFxHeldPixel({ x: zm.x, y: zm.y }).px : 3, S = Math.max(2, rd(ph));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = { tot: false, S, W, Hh, cvs, g, zeitgeber: [], t0: null, z: zm };
      SZENEN.push(s);
      s.sicher = setTimeout(() => aufraeumen(s), MAX_MS);
      const T = (ms, name, opts) => { const h = klang(name, opts, ms); if (h) s.zeitgeber.push(h); };
      T(0, 'summon', { rate: 1.5, volume: 0.25 });
      T(T_TUER, 'pull_note', { rate: 1.3, volume: 0.3 });
      T(T_TUER + 80, 'pull_sparkle', { rate: 1.2, volume: 0.3 });
      T(T_HEIM, 'elem_wind', { rate: 1.5, volume: 0.25 });
      T(T_HEIM + 120, 'pull_sparkle', { rate: 1.5, volume: 0.3 });
      T(T_AUS, 'status_remove', { rate: 1.2, volume: 0.25 });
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
  root.ppFx120Aktiv = () => SZENEN.length > 0;
})(window);
