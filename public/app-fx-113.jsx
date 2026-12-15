// ═════════════════════════════════════════════════════════════════
//  app-fx-113 — Search for the Leader   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, Handler in app-board.jsx): `play_search_leader` `{ owner, heroIdx, target: { owner, heroIdx } }` (cards/effects/search-for-the-leader.js, `ANIM_MS` = `PP_FX113.TOTAL_MS`).
//  Die Idle-Sprites von „Clausss, the No-Nonsense Cultist" und „Unsettling Opportunist Vullary" starten beim Anwender und SUCHEN: sie fliegen kreuz und quer über das ganze Spielfeld
//  (Rechteck um alle Helden-/Support-Zonen; vier Wegpunkte je Figur, die Bahnen kreuzen sich), schweben leicht auf und ab, ziehen Staubfunken hinter sich her und halten an zwei
//  Wegpunkten ratlos an („?" über dem Kopf). Danach fliegen beide zum Ziel-Helden und landen links und rechts neben ihm: „!" über den Köpfen, Funkelsterne, dann lösen sie sich im Dither auf.
//  Zeiten (ms ab Start): Suche 0–1800 (4 Beine à 450) · Anflug 1800–2300 · Finden 2300–2750 · Auflösen 2750–3000 (`TOTAL_MS`).
//  PIXELGRÖSSE: Rasterzelle S = max(2, round(Hero-Pixel)) (`ppFxHeldPixel` am Anwender); Sprites im Creature-Maßstab des Brettes (`meta.boardScale` × Hero-Pixel, auf 1/8 gerundet);
//  Positionen rasten auf S. Kein Drehen, kein Alpha (Auflösen und Staub als Bayer-Dither), harte Kanten, Palettenfarben.
//  Rückfall (Animationen aus, Retro, `__ppFx113Aus`, Sheets fehlen): `ppFx113Start` gibt false zurück — der Server wartet gleich lang, die Karte wirkt trotzdem.
//  Klänge: jedes Bein `elem_wind` (hoch, leicht variiert); „?" `pull_note`; Anflug `summon` (hoch); „!" `reveal` + `pull_sparkle`; Auflösen `status_remove`.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const BEIN_MS = 450, BEINE = 4, SUCHE_MS = BEIN_MS * BEINE, ANFLUG_MS = 500, FINDEN_MS = 450, AUF_MS = 250;
  const T_ANFLUG = SUCHE_MS, T_FINDEN = T_ANFLUG + ANFLUG_MS, T_AUF = T_FINDEN + FINDEN_MS, TOTAL_MS = T_AUF + AUF_MS, MAX_MS = 9000;
  root.PP_FX113 = { TOTAL_MS };
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bay = (x, y) => (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16;
  const F = { gelb: '#fad54a', weiss: '#ffffff', rand: '#1f0f04', lila: '#a040ff', hellLila: '#d6b3f9', orange: '#ff7d00' };
  const rd = Math.round;
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const glatt = (u) => { u = k01(u); return u * u * (3 - 2 * u); };
  const aus = (u) => 1 - (1 - k01(u)) * (1 - k01(u));
  const hash = (a, b) => { let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const FIGUREN = ['Clausss, the No-Nonsense Cultist', 'Unsettling Opportunist Vullary'];
  // Wegpunkte als Bruchteile des Spielfeld-Rechtecks (x, y): die zwei Bahnen kreuzen sich mehrfach
  const WEGE = [
    [[0.12, 0.22], [0.88, 0.78], [0.14, 0.8], [0.86, 0.24]],
    [[0.88, 0.8], [0.12, 0.3], [0.86, 0.2], [0.18, 0.76]],
  ];
  const FRAGE = ['.###.', '#...#', '....#', '..##.', '..#..', '.....', '..#..'];
  const RUF = ['.#.', '.#.', '.#.', '.#.', '.#.', '...', '.#.'];
  const SZENEN = [];

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) return setTimeout(f, ms); f();
    return null;
  }
  function erlaubt() { return !(root.__ppFx113Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false || !root.HeroIdleAnims); }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top, r: r.right, b: r.bottom }; };

  function aufraeumen(s) {
    if (!s || s.tot) return;
    s.tot = true;
    const i = SZENEN.indexOf(s); if (i >= 0) SZENEN.splice(i, 1);
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    (s.zeitgeber || []).forEach((h) => { try { clearTimeout(h); } catch (e) { /* weg */ } });
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
  }

  function platzierung(e) {
    const meta = e.meta, kern = e.kern || {}, fw = meta.frameWidth, fh = meta.frameHeight;
    const zahl = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
    const x0 = kern.x0 != null ? kern.x0 : 0, x1 = kern.x1 != null ? kern.x1 : fw;
    return {
      img: e.img, fw, fh, frames: Math.max(1, meta.frames | 0), ms: Math.max(16, Number(meta.frameMs) || 75), vert: meta.layout === 'vertical',
      mitteX: zahl(meta.anchorX) ?? zahl(meta.faceX) ?? zahl(kern.kopfX) ?? (x0 + Math.max(1, x1 - x0) / 2),
      fussY: zahl(meta.footY) ?? (kern.y1 != null ? kern.y1 : fh),
      massstab: zahl(meta.boardScale) > 0 ? meta.boardScale : 0.75,
    };
  }
  function holeSheet(name, fertig) {
    try {
      const HA = root.HeroIdleAnims, key = HA.kreaturKey(name), ein = HA.schonDa(key);
      if (ein && ein.meta && ein.img) { fertig(ein); return; }
      Promise.resolve(HA.hole(key)).then((e) => { if (e && e.meta && e.img) fertig(e); }).catch(() => { /* ohne Sheet */ });
    } catch (e) { /* ohne Sheet */ }
  }

  function zelle(s, x, y, farbe, w, h) { s.g.fillStyle = farbe; s.g.fillRect(x * s.S, y * s.S, (w || 1) * s.S, (h || 1) * s.S); }
  function glyphe(s, muster, zx, zy, farbe, mass) {
    const m = mass || 2;
    for (let j = 0; j < muster.length; j++) for (let i = 0; i < muster[j].length; i++) {
      if (muster[j][i] !== '#') continue;
      zelle(s, zx + i * m + 1, zy + j * m + 1, F.rand, m, m);   // Schatten unten rechts
    }
    for (let j = 0; j < muster.length; j++) for (let i = 0; i < muster[j].length; i++) {
      if (muster[j][i] !== '#') continue;
      zelle(s, zx + i * m, zy + j * m, farbe, m, m);
    }
  }
  function stern(s, zx, zy, gross, farbe) {
    zelle(s, zx, zy, farbe);
    zelle(s, zx - 1, zy, farbe); zelle(s, zx + 1, zy, farbe); zelle(s, zx, zy - 1, farbe); zelle(s, zx, zy + 1, farbe);
    if (gross) { zelle(s, zx - 2, zy, farbe); zelle(s, zx + 2, zy, farbe); zelle(s, zx, zy - 2, farbe); zelle(s, zx, zy + 2, farbe); }
  }

  /** Eine Figur an Bildschirmposition (fx, fy) = Fußpunkt malen; `sicht` 0..1 als Dither. */
  function maleFigur(s, f, fx, fy, t, sicht) {
    const E = f.E, P = f.P;
    const frame = Math.floor(t / E.ms) % E.frames;
    const dw = Math.max(1, rd(E.fw * P)), dh = Math.max(1, rd(E.fh * P));
    const dx = rd(fx - E.mitteX * P), dy = rd(fy - E.fussY * P);
    const sx = E.vert ? 0 : frame * E.fw, sy = E.vert ? frame * E.fh : 0;
    if (sicht >= 0.99) { s.g.drawImage(E.img, sx, sy, E.fw, E.fh, dx, dy, dw, dh); return; }
    // Auflösen: Quellpixel per Bayer-Dither ausblenden (auf Sprite-Auflösung)
    f.tg.clearRect(0, 0, E.fw, E.fh);
    f.tg.drawImage(E.img, sx, sy, E.fw, E.fh, 0, 0, E.fw, E.fh);
    const id = f.tg.getImageData(0, 0, E.fw, E.fh), d = id.data;
    for (let y = 0; y < E.fh; y++) for (let x = 0; x < E.fw; x++) if (bay(x, y) > sicht) d[(y * E.fw + x) * 4 + 3] = 0;
    f.tg.putImageData(id, 0, 0);
    s.g.drawImage(f.tc, 0, 0, E.fw, E.fh, dx, dy, dw, dh);
  }

  /** Position der Figur `i` zur Zeit `t` (Bildschirm-Pixel, Fußpunkt) und ob sie gerade ratlos hält. */
  function pose(s, i, t) {
    const f = s.fig[i];
    if (t < T_ANFLUG) {
      const bein = Math.min(BEINE - 1, Math.floor(t / BEIN_MS)), u = glatt((t - bein * BEIN_MS) / BEIN_MS);
      const von = bein === 0 ? f.start : f.weg[bein - 1], nach = f.weg[bein];
      const bob = Math.sin((t / 140) + i * 2) * 2.2 * s.S;
      return { x: von.x + (nach.x - von.x) * u, y: von.y + (nach.y - von.y) * u + bob, frage: (bein === 1 || bein === 3) && (t - bein * BEIN_MS) > BEIN_MS * 0.72 };
    }
    if (t < T_FINDEN) {
      const u = aus((t - T_ANFLUG) / ANFLUG_MS), von = f.weg[BEINE - 1];
      return { x: von.x + (f.ziel.x - von.x) * u, y: von.y + (f.ziel.y - von.y) * u + Math.sin(t / 140 + i * 2) * 1.6 * s.S * (1 - u), frage: false };
    }
    return { x: f.ziel.x, y: f.ziel.y + Math.sin(t / 160 + i * 2) * 1.5 * s.S, frage: false };
  }

  function zeichne(s, t) {
    const { S, g } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    const sicht = t < T_AUF ? 1 : 1 - k01((t - T_AUF) / AUF_MS);
    // ── Staubfunken hinter den Figuren (Spur der letzten ~330 ms) ──
    for (const sp of s.spur) {
      const alter = t - sp.t;
      if (alter < 0 || alter > 330) continue;
      const dichte = 1 - alter / 330;
      const cx = rd(sp.x / S), cy = rd(sp.y / S);
      if (bay(cx, cy) > dichte) continue;
      zelle(s, cx, cy, sp.farbe);
      if (dichte > 0.4) zelle(s, cx, cy - 1, sp.farbe);
      if (dichte > 0.7) zelle(s, cx + 1, cy, sp.farbe);
    }
    // ── Figuren ──
    const posen = s.fig.map((f, i) => pose(s, i, t));
    // von hinten nach vorn: die weiter unten stehende Figur vorn
    const reihe = posen.map((p, i) => i).sort((a, b) => posen[a].y - posen[b].y);
    for (const i of reihe) {
      const f = s.fig[i], p = posen[i];
      if (t < T_FINDEN) s.spur.push({ x: p.x - 2 * S + (hash(Math.floor(t / TAKT), i) - 0.5) * 3 * S, y: p.y - f.E.fussY * f.P * (0.2 + 0.6 * hash(i, Math.floor(t / TAKT))), t, farbe: hash(Math.floor(t / TAKT), i + 7) > 0.5 ? F.hellLila : F.gelb });
      maleFigur(s, f, rd(p.x / S) * S, rd(p.y / S) * S, t, sicht);
      const kopfY = p.y - f.E.fussY * f.P;
      if (p.frage && sicht >= 1) glyphe(s, FRAGE, rd(p.x / S) - 5, rd(kopfY / S) - 17, F.gelb, 2);
      if (t >= T_FINDEN && t < T_AUF) {
        const a = t - T_FINDEN;
        if (a > 60 + i * 70) glyphe(s, RUF, rd(p.x / S) - 3, rd(kopfY / S) - 17, F.orange, 2);
      }
    }
    // ── Funkelsterne beim Ziel ──
    if (t >= T_ANFLUG + ANFLUG_MS * 0.7 && t < T_AUF + 120) {
      const a = t - (T_ANFLUG + ANFLUG_MS * 0.7);
      for (let n = 0; n < 9; n++) {
        const leben = 330, t0 = n * 55;
        const b = a - t0;
        if (b < 0 || b > leben) continue;
        const ang = hash(n, 5) * Math.PI * 2, rad = (5 + hash(n, 9) * 9) * S;
        const cx = rd((s.ziel.x + Math.cos(ang) * rad) / S), cy = rd((s.ziel.y - s.ziel.h * 0.2 + Math.sin(ang) * rad * 0.7) / S);
        if (bay(cx, cy) > 1 - b / leben) continue;
        stern(s, cx, cy, b < leben * 0.5, n & 1 ? F.weiss : F.gelb);
      }
    }
    if (t >= TOTAL_MS + 60) { aufraeumen(s); return false; }
    return true;
  }

  /** `o`: { casterEl, targetEl } — false, wenn nichts gezeigt werden kann. */
  root.ppFx113Start = function (o) {
    try {
      if (!erlaubt() || !o || !o.casterEl || !o.targetEl) return false;
      const cm = mitte(o.casterEl), tm = mitte(o.targetEl);
      const reihe = (m) => (root.ppFxHeldPixel ? root.ppFxHeldPixel({ x: m.x, y: m.y }).px : 3);
      const ph = reihe(cm), S = Math.max(2, rd(ph));
      // Spielfeld: Rechteck um alle Helden- und Support-Zonen
      let l = Infinity, tt = Infinity, r = -Infinity, b = -Infinity;
      document.querySelectorAll('[data-hero-zone],[data-support-zone]').forEach((el) => { const m = mitte(el); if (m.w > 0) { l = Math.min(l, m.l); tt = Math.min(tt, m.t); r = Math.max(r, m.r); b = Math.max(b, m.b); } });
      if (!(r > l)) { l = 0; tt = 0; r = window.innerWidth; b = window.innerHeight; }
      const fw = r - l, fh = b - tt;
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = { tot: false, S, W, Hh, cvs, g, fig: [], spur: [], zeitgeber: [], t0: null, ziel: { x: tm.x, y: tm.y, h: tm.h } };
      SZENEN.push(s);
      s.sicher = setTimeout(() => aufraeumen(s), MAX_MS);
      let geladen = 0;
      const losgehen = () => {
        const T = (ms, name, opts) => { const h = klang(name, opts, ms); if (h) s.zeitgeber.push(h); };
        for (let n = 0; n < BEINE; n++) T(n * BEIN_MS, 'elem_wind', { rate: 1.35 + n * 0.1, volume: 0.22 });
        T(BEIN_MS * 1 + BEIN_MS * 0.72, 'pull_note', { rate: 1.1, volume: 0.3 });
        T(BEIN_MS * 3 + BEIN_MS * 0.72, 'pull_note', { rate: 1.45, volume: 0.3 });
        T(T_ANFLUG, 'summon', { rate: 1.5, volume: 0.3 });
        T(T_FINDEN + 60, 'reveal', { rate: 1.1, volume: 0.4 });
        T(T_FINDEN + 40, 'pull_sparkle', { rate: 1.2, volume: 0.35 });
        T(T_AUF, 'status_remove', { rate: 1.3, volume: 0.3 });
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
      };
      FIGUREN.forEach((name, i) => {
        holeSheet(name, (e) => {
          if (s.tot) return;
          const E = platzierung(e), P = Math.max(0.5, Math.round(ph * E.massstab * 8) / 8);
          const tc = document.createElement('canvas'); tc.width = E.fw; tc.height = E.fh;
          const tg = tc.getContext('2d', { willReadFrequently: true }); tg.imageSmoothingEnabled = false;
          const fuss = (m) => m.y + m.h * 0.3;
          const weg = WEGE[i].map(([fx, fy], k) => ({ x: l + fw * (fx + (hash(k, i + 3) - 0.5) * 0.08), y: tt + fh * (fy + (hash(i, k + 11) - 0.5) * 0.08) }));
          const seite = i === 0 ? -1 : 1;
          s.fig[i] = { E, P, tc, tg, start: { x: cm.x + seite * cm.w * 0.15, y: fuss(cm) }, weg, ziel: { x: tm.x + seite * Math.max(tm.w * 0.62, 7 * S), y: fuss(tm) + S * 2 } };
          geladen++;
          if (geladen === FIGUREN.length) losgehen();
        });
      });
      return true;
    } catch (err) { return false; }
  };
  root.ppFx113Aktiv = () => SZENEN.length > 0;
})(window);
