// ═════════════════════════════════════════════════════════════════
//  app-fx-115 — Arms Trade   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, Handler in app-board.jsx): `play_arms_trade` `{ owner, heroIdx, toHeroIdx, amount, duration }` (cards/effects/arms-trade.js, `ANIM_MS` = `PP_FX115.TOTAL_MS`).
//  Über dem ALTEN Träger (`owner`/`heroIdx`) der Ausrüstung steigen drei grüne Pixel-„$" auf (7×10 Zellen, dunkler Rand, helle Kante oben links), versetzt, mit leichtem Wiegen von
//  Zelle zu Zelle, blenden per Bayer-Dither ein und aus; Funkelsterne (Gelb/Weiß) umkreisen sie. Je höher die Summe, desto mehr Glanz (ab 5 Gold zusätzliche Sterne, ab 8 ein viertes „$").
//  Der Flug der Ausrüstung selbst kommt vom gemeinsamen Umhänge-Baustein (`play_card_transfer`, `fuehreUmhaengenAus`) und läuft gleichzeitig.
//  Zeiten (ms ab Start): „$" erscheinen bei 0 / 140 / 280 (ggf. 420), steigen je 900 ms, Ausklang bis 1400 (`TOTAL_MS`).
//  PIXELGRÖSSE: Rasterzelle S = max(2, round(Hero-Pixel)) (`ppFxHeldPixel` am Träger); Positionen rasten auf S. Kein Drehen, kein Alpha (Ein-/Ausblenden per Bayer-Dither), harte Kanten,
//  Palettenfarben. Rückfall (Animationen aus, Retro, `__ppFx115Aus`): `ppFx115Start` gibt false zurück — der Server wartet gleich lang, die Karte wirkt trotzdem.
//  Klänge: je „$" `pull_sparkle` (steigend); Beginn `buff` (leise, hoch). Das Gold-Geräusch spielt die Gold-Anzeige selbst, wenn das Gold ankommt.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const STEIG_MS = 900, TOTAL_MS = 1400, MAX_MS = 4000;
  root.PP_FX115 = { TOTAL_MS };
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bay = (x, y) => (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16;
  const F = { gruen: '#4ceb70', gruenHell: '#b3f9b8', gruenDunkel: '#167927', rand: '#1f0f04', gelb: '#fad54a', weiss: '#ffffff' };
  const rd = Math.round;
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (a, b) => { let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const DOLLAR = ['...#...', '.#####.', '##.#.##', '##.#...', '.####..', '...###.', '...#.##', '##.#.##', '.#####.', '...#...'];   // „$" 7×10 Zellen
  const SZENEN = [];

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) return setTimeout(f, ms); f();
    return null;
  }
  function erlaubt() { return !(root.__ppFx115Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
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
  /** „$" malen: dunkler Schatten eine Zelle unten rechts, Füllung grün, Kante oben/links hell; `dichte` 0..1 als Bayer-Dither. */
  function dollar(s, zx, zy, dichte) {
    const d = DOLLAR, ok = (i, j) => dichte >= 0.99 || bay(zx + i, zy + j) <= dichte;
    for (let j = 0; j < d.length; j++) for (let i = 0; i < d[j].length; i++) if (d[j][i] === '#' && ok(i, j)) zelle(s, zx + i + 1, zy + j + 1, F.rand);
    for (let j = 0; j < d.length; j++) for (let i = 0; i < d[j].length; i++) {
      if (d[j][i] !== '#' || !ok(i, j)) continue;
      const hell = (i === 0 || d[j][i - 1] !== '#' || j === 0 || (j > 0 && d[j - 1][i] !== '#'));
      const dunkel = (i === d[j].length - 1 || d[j][i + 1] !== '#') && (j === d.length - 1 || d[j + 1][i] !== '#');
      zelle(s, zx + i, zy + j, hell ? F.gruenHell : dunkel ? F.gruenDunkel : F.gruen);
    }
  }
  function stern(s, zx, zy, gross, farbe) {
    zelle(s, zx, zy, farbe);
    zelle(s, zx - 1, zy, farbe); zelle(s, zx + 1, zy, farbe); zelle(s, zx, zy - 1, farbe); zelle(s, zx, zy + 1, farbe);
    if (gross) { zelle(s, zx - 2, zy, farbe); zelle(s, zx + 2, zy, farbe); zelle(s, zx, zy - 2, farbe); zelle(s, zx, zy + 2, farbe); }
  }

  function zeichne(s, t) {
    const { S, g } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    const cx = rd(s.ziel.x / S), kopf = rd((s.ziel.y - s.ziel.h * 0.42) / S);
    s.dollars.forEach((d, n) => {
      const a = t - d.t0;
      if (a < 0 || a > STEIG_MS + 300) return;
      const u = k01(a / STEIG_MS), lauf = 1 - (1 - u) * (1 - u);
      const sicht = a < 160 ? a / 160 : a > STEIG_MS - 150 ? k01(1 - (a - (STEIG_MS - 150)) / 450) : 1;
      if (sicht <= 0.03) return;
      const wiegen = rd(Math.sin(a / 170 + n * 1.7) * 1.4);
      const zx = cx + d.dx + wiegen - 3, zy = kopf - 4 - 10 - rd(lauf * d.hoch) + (n & 1 ? 0 : 0);
      dollar(s, zx, zy, sicht);
      // Funkelsterne um das „$": wandern auf kleiner Bahn, blinken in Zweitakt
      if (sicht > 0.5) {
        for (let k = 0; k < (s.glanz ? 3 : 2); k++) {
          const ph = (a / 260 + k * 0.33 + hash(n, k)) % 1;
          if (ph > 0.6) continue;
          const ang = (k * 2.1 + n) , rad = 6 + k * 2;
          stern(s, zx + 3 + rd(Math.cos(ang + a / 400) * rad), zy + 5 + rd(Math.sin(ang + a / 400) * rad * 0.8), ph < 0.25 && k === 0, (Math.floor(a / TAKT) + k) % 2 ? F.gelb : F.weiss);
        }
      }
    });
    if (t >= TOTAL_MS + 60) { aufraeumen(s); return false; }
    return true;
  }

  /** `o`: { targetEl, amount } — false, wenn nichts gezeigt werden kann. */
  root.ppFx115Start = function (o) {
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
      const amount = Number(o.amount) || 0;
      const dollars = [{ t0: 0, dx: -9, hoch: 14 }, { t0: 140, dx: 0, hoch: 20 }, { t0: 280, dx: 9, hoch: 12 }];
      if (amount >= 8) dollars.push({ t0: 420, dx: -4, hoch: 26 });
      const s = { tot: false, S, W, Hh, cvs, g, zeitgeber: [], ziel: { x: tm.x, y: tm.y, w: tm.w, h: tm.h }, dollars, glanz: amount >= 5, t0: null };
      SZENEN.push(s);
      s.sicher = setTimeout(() => aufraeumen(s), MAX_MS);
      const T = (ms, name, opts) => { const h = klang(name, opts, ms); if (h) s.zeitgeber.push(h); };
      T(0, 'buff', { rate: 1.5, volume: 0.2 });
      dollars.forEach((d, n) => T(d.t0, 'pull_sparkle', { rate: 1.0 + n * 0.16, volume: 0.3 }));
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
  root.ppFx115Aktiv = () => SZENEN.length > 0;
})(window);
