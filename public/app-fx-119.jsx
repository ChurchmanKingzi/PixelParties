// ═════════════════════════════════════════════════════════════════
//  app-fx-119 — Gloomy Village: die geopferte Creature wird grau und trist und SCHLURFT schwebend zum Ablagestapel   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, Handler in app-board.jsx): `play_gloomy_schlurf` `{ owner, heroIdx, zoneSlot, cardName, discardOwner }` (cards/effects/gloomy-village.js, `SCHLURF_MS` = `PP_FX119.SCHLURF_MS`).
//  Eine Szene je Creature: die echte Figur (Idle-Sprite, `zone._ppFigurPlatz`) bzw. — im Karten-Modus — die Karte in der Zone wird verborgen und HIER gemalt.
//    Ergrauen 0–700 ms: Pixel für Pixel (Bayer-Dither) wechseln die Farben in Grautöne der Palette (5 Stufen, ebenfalls gedithert); ein Dunstschleier aus dunklen Punkten legt sich darüber.
//    Schlurfen 700–2100 ms: die Figur schwebt in sieben müden Schritten (Bewegung – Pause) zur Mitte des Ablagestapels ihres Besitzers, leicht erhoben, mit Hüpfen je Schritt und Staubwölkchen hinter sich;
//              die Idle-Animation läuft weiter. Auflösen 2100–2400 ms: sie löst sich im Dither auf. Danach geschieht das Opfer (Server), die echte Figur ist dann schon aus dem Zustand.
//  PIXELGRÖSSE: Rasterzelle S = max(2, round(Hero-Pixel)) (`ppFxHeldPixel` an der Zone); das Sprite behält das Brett-Maß der echten Figur (Breite des `.hero-idle-canvas` / Frame-Breite). Kein Drehen,
//  kein Alpha (Dither), harte Kanten, Graustufen aus der Palette. Rückfall (Animationen aus, Retro, `__ppFx119Aus`, weder Figur noch Karte lesbar): `ppFx119Start` gibt false zurück —
//  der Server wartet gleich lang, das Opfer geschieht trotzdem.
//  Klänge: Ergrauen `debuff` (tief); jeder Schritt `footstep` (leise, tief); Ankunft `discard` + `status_remove`.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const T_GRAU = 700, T_AUF0 = 2100, SCHLURF_MS = 2400, MAX_MS = 7000, SCHRITTE = 7;
  root.PP_FX119 = { SCHLURF_MS };
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bay = (x, y) => (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16;
  const GRAU = [[0x22, 0x22, 0x22], [0x53, 0x53, 0x53], [0x7f, 0x7f, 0x7f], [0xa8, 0xa8, 0xa8], [0xe6, 0xe6, 0xe6]];   // Palettenfarben (data/palette.json)
  const STAUB = ['#535353', '#7f7f7f', '#a8a8a8'];
  const rd = Math.round;
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (a, b) => { let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const SZENEN = [];

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) return setTimeout(f, ms); f();
    return null;
  }
  function erlaubt() { return !(root.__ppFx119Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top, r: r.right, b: r.bottom }; };

  function freigeben(s) {
    try { if (s.platz && s.platz.isConnected && s.platz.style.visibility === 'hidden') s.platz.style.visibility = ''; } catch (e) { /* weg */ }
    try { if (s.karte && s.karte.isConnected && s.karte.style.visibility === 'hidden') s.karte.style.visibility = ''; } catch (e) { /* weg */ }
  }
  function aufraeumen(s) {
    if (!s || s.tot) return;
    s.tot = true;
    const i = SZENEN.indexOf(s); if (i >= 0) SZENEN.splice(i, 1);
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    (s.zeitgeber || []).forEach((h) => { try { clearTimeout(h); } catch (e) { /* weg */ } });
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
    // Die echte Figur erst NACH dem Opfer (Server) wieder zeigen: ist sie dann schon aus dem Zustand, bleibt nichts zu zeigen; wurde das Opfer gerettet, steht sie wieder da.
    setTimeout(() => freigeben(s), 2000);
  }

  function platzierung(e) {
    const meta = e.meta, kern = e.kern || {}, fw = meta.frameWidth, fh = meta.frameHeight;
    const zahl = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
    const x0 = kern.x0 != null ? kern.x0 : 0, x1 = kern.x1 != null ? kern.x1 : fw;
    return {
      img: e.img, fw, fh, frames: Math.max(1, meta.frames | 0), ms: Math.max(16, Number(meta.frameMs) || 75), vert: meta.layout === 'vertical',
      mitteX: zahl(meta.anchorX) ?? zahl(meta.faceX) ?? zahl(kern.kopfX) ?? (x0 + Math.max(1, x1 - x0) / 2),
      fussY: zahl(meta.footY) ?? (kern.y1 != null ? kern.y1 : fh),
    };
  }
  function echteFigur(el) {
    try {
      const platz = el._ppFigurPlatz;
      const cv = platz && platz.isConnected ? platz.querySelector('canvas.hero-idle-canvas') : null;
      const eintrag = platz && platz._ppEintrag;
      if (!cv || !eintrag || !eintrag.meta || !eintrag.img || platz.style.display === 'none') return null;
      if (!(eintrag.meta.frameWidth > 0)) return null;
      const rc = cv.getBoundingClientRect();
      if (!(rc.width > 0)) return null;
      return { platz, rc, eintrag, f0: platz._ppFrame | 0 };
    } catch (e) { return null; }
  }

  /** Graustufen-Stufe (0..4) eines Pixels aus der Helligkeit, mit Dither zwischen den Stufen. */
  function grauStufe(y, zx, zy) {
    const v = y / 255 * (GRAU.length - 1), lo = Math.floor(v), fr = v - lo;
    return Math.min(GRAU.length - 1, lo + (fr > bay(zx, zy) ? 1 : 0));
  }
  /** Das Quellbild (Canvas `quelle`, Breite w, Höhe h) mit Anteil `m` (0..1) in Grautöne verwandeln → in `ziel` (gleiche Größe). */
  function vergrauen(s, quelle, w, h, m, ziel) {
    const g = ziel.getContext('2d', { willReadFrequently: true });
    const id = quelle.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h), d = id.data;
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
      const i = (yy * w + xx) * 4;
      if (d[i + 3] === 0) continue;
      if (m < 1 && bay(xx, yy) > m) continue;                                  // noch Farbe
      const y = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const c = GRAU[grauStufe(y * 0.85, xx, yy)];                             // etwas dunkler: trist
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
    }
    g.putImageData(id, 0, 0);
  }

  /** Position (Bildschirm-Pixel, Fußpunkt) zur Zeit t: sieben müde Schritte von der Zone zum Stapel. */
  function lage(s, t) {
    if (t < T_GRAU) return { x: s.von.x, y: s.von.y, hub: 0 };
    const u = k01((t - T_GRAU) / (T_AUF0 - T_GRAU)), n = u * SCHRITTE, k = Math.min(SCHRITTE - 1, Math.floor(n)), f = n - k;
    const bew = k01(f / 0.6), glatt = bew * bew * (3 - 2 * bew);                 // 60 % Bewegung, 40 % Pause
    const v = (k + glatt) / SCHRITTE;
    const hub = f < 0.6 ? Math.sin(bew * Math.PI) * 2 : 0;                       // Hüpfen je Schritt (Zellen)
    return { x: s.von.x + (s.nach.x - s.von.x) * v, y: s.von.y + (s.nach.y - s.von.y) * v - (2 + hub) * s.S * Math.min(1, (t - T_GRAU) / 300), hub, schritt: k, bew };
  }

  function zeichne(s, t) {
    const { S, g } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    const m = k01(t / T_GRAU), sicht = t < T_AUF0 ? 1 : 1 - k01((t - T_AUF0) / (SCHLURF_MS - T_AUF0));
    const p = lage(s, t);
    const fx = rd(p.x / S) * S, fy = rd(p.y / S) * S;
    // Staubwölkchen hinter den Schritten
    if (t >= T_GRAU && t < T_AUF0) {
      if (p.schritt != null && p.schritt !== s.letzterSchritt && p.bew > 0.55) {
        s.letzterSchritt = p.schritt;
        s.staub.push({ x: p.x, y: s.von.y > s.nach.y ? p.y : p.y, t });
        const h = klang('footstep', { rate: 0.55, volume: 0.18 }, 0); if (h) s.zeitgeber.push(h);
      }
    }
    for (const w of s.staub) {
      const a = t - w.t;
      if (a < 0 || a > 520) continue;
      const u = a / 520, r = 2 + rd(u * 2);
      for (let yy = -r; yy <= r; yy++) for (let xx = -Math.ceil(r * 1.4); xx <= Math.ceil(r * 1.4); xx++) {
        if ((xx * xx) / 1.96 + yy * yy > r * r) continue;
        const cx = rd(w.x / S) + xx - 2, cy = rd(w.y / S) + yy + 1 - rd(u * 3);
        if (bay(cx, cy) > 0.7 - u * 0.7) continue;
        g.fillStyle = STAUB[(xx + yy + 8) % 3]; g.fillRect(cx * S, cy * S, S, S);
      }
    }
    // Figur bzw. Karte, ergraut
    if (s.E) {
      const E = s.E, frame = Math.floor((s.f0 * E.ms + t) / E.ms) % E.frames;
      const sx = E.vert ? 0 : frame * E.fw, sy = E.vert ? frame * E.fh : 0;
      s.qg.clearRect(0, 0, E.fw, E.fh); s.qg.drawImage(E.img, sx, sy, E.fw, E.fh, 0, 0, E.fw, E.fh);
      vergrauen(s, s.qc, E.fw, E.fh, m, s.zc);
      let quelle = s.zc;
      if (sicht < 0.99) {                                                      // Auflösen: Quellpixel im Dither ausblenden
        const zg = s.zc.getContext('2d', { willReadFrequently: true }), id = zg.getImageData(0, 0, E.fw, E.fh), d = id.data;
        for (let yy = 0; yy < E.fh; yy++) for (let xx = 0; xx < E.fw; xx++) if (bay(xx, yy) > sicht) d[(yy * E.fw + xx) * 4 + 3] = 0;
        s.tg.putImageData(id, 0, 0); quelle = s.tc;
      }
      const dw = Math.max(1, rd(E.fw * s.P)), dh = Math.max(1, rd(E.fh * s.P));
      g.drawImage(quelle, 0, 0, E.fw, E.fh, rd(fx - E.mitteX * s.P), rd(fy - E.fussY * s.P), dw, dh);
    } else if (s.kartenBild) {
      const dw = rd(s.kw), dh = rd(s.kh), zx = rd(fx - dw / 2), zy = rd(fy - dh);
      s.qg.clearRect(0, 0, s.kcw, s.kch); s.qg.drawImage(s.kartenBild, 0, 0, s.kcw, s.kch);
      vergrauen(s, s.qc, s.kcw, s.kch, m, s.zc);
      let quelle = s.zc;
      if (sicht < 0.99) {
        const zg = s.zc.getContext('2d', { willReadFrequently: true }), id = zg.getImageData(0, 0, s.kcw, s.kch), d = id.data;
        for (let yy = 0; yy < s.kch; yy++) for (let xx = 0; xx < s.kcw; xx++) if (bay(xx, yy) > sicht) d[(yy * s.kcw + xx) * 4 + 3] = 0;
        s.tg.putImageData(id, 0, 0); quelle = s.tc;
      }
      g.drawImage(quelle, 0, 0, s.kcw, s.kch, zx, zy, dw, dh);
    }
    // Dunstschleier: dunkle Punkte, die mit dem Ergrauen dichter werden und mitziehen
    const dichte = (0.18 * m) * (sicht < 1 ? sicht : 1);
    if (dichte > 0.01) {
      const hw = rd((s.E ? s.E.fw * s.P : s.kw) / S / 2) + 2, hh = rd((s.E ? s.E.fh * s.P : s.kh) / S) + 1;
      const n = Math.floor(t / (TAKT * 3));
      for (let yy = 0; yy < hh; yy++) for (let xx = -hw; xx <= hw; xx++) {
        if (hash(xx + n * 7, yy + n * 3) > dichte) continue;
        g.fillStyle = hash(xx, yy) > 0.5 ? '#323232' : '#535353';
        g.fillRect((rd(fx / S) + xx) * S, (rd(fy / S) - yy) * S, S, S);
      }
    }
    if (t >= SCHLURF_MS + 40) { aufraeumen(s); return false; }
    return true;
  }

  /** `o`: { zoneEl, discardEl, kartenUrl } — false, wenn nichts gezeigt werden kann. */
  root.ppFx119Start = function (o) {
    try {
      if (!erlaubt() || !o || !o.zoneEl || !o.discardEl) return false;
      const zm = mitte(o.zoneEl), dm = mitte(o.discardEl);
      const ph = root.ppFxHeldPixel ? root.ppFxHeldPixel({ x: zm.x, y: zm.y }).px : 3, S = Math.max(2, rd(ph));
      const live = echteFigur(o.zoneEl);
      const kartenEl = o.zoneEl.querySelector && o.zoneEl.querySelector('.board-card');
      if (!live && !(kartenEl && o.kartenUrl)) return false;
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; return [c, x]; };
      const s = { tot: false, S, W, Hh, cvs, g, zeitgeber: [], t0: null, staub: [], letzterSchritt: -1, f0: 0, E: null, kartenBild: null };
      if (live) {
        const E = platzierung(live.eintrag);
        const P = live.rc.width / E.fw;
        s.E = E; s.P = P; s.f0 = live.f0;
        const fuss = { x: live.rc.left + E.mitteX * P, y: live.rc.top + E.fussY * P };
        s.von = fuss;
        s.platz = live.platz; live.platz.style.visibility = 'hidden';
        [s.qc, s.qg] = mk(E.fw, E.fh); [s.zc] = mk(E.fw, E.fh); [s.tc, s.tg] = mk(E.fw, E.fh);
      } else {
        const kr = kartenEl.getBoundingClientRect();
        s.kw = kr.width; s.kh = kr.height; s.von = { x: kr.left + kr.width / 2, y: kr.bottom };
        s.karte = kartenEl; kartenEl.style.visibility = 'hidden';
        s.kcw = Math.max(8, rd(kr.width / S)); s.kch = Math.max(8, rd(kr.height / S));
        [s.qc, s.qg] = mk(s.kcw, s.kch); [s.zc] = mk(s.kcw, s.kch); [s.tc, s.tg] = mk(s.kcw, s.kch);
        const img = new Image(); img.onload = () => { s.kartenBild = img; }; img.src = o.kartenUrl;
      }
      s.nach = { x: dm.x, y: dm.y + dm.h * 0.25 };
      SZENEN.push(s);
      s.sicher = setTimeout(() => aufraeumen(s), MAX_MS);
      const T = (ms, name, opts) => { const h = klang(name, opts, ms); if (h) s.zeitgeber.push(h); };
      T(0, 'debuff', { rate: 0.7, volume: 0.35 });
      T(T_AUF0, 'discard', { rate: 0.85, volume: 0.4 });
      T(T_AUF0 + 60, 'status_remove', { rate: 0.8, volume: 0.25 });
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
  root.ppFx119Aktiv = () => SZENEN.length > 0;
})(window);
