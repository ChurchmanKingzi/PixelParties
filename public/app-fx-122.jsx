// ═════════════════════════════════════════════════════════════════
//  app-fx-122 — Last Second Escape   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, Handler in app-board.jsx): `play_last_second_escape` `{ owner, heroIdx, slots }` (cards/effects/last-second-escape.js, `T_FLUG_MS` = `PP_FX122.T_FLUG`).
//  Der gerettete Held und JEDE Creature in seinen Support Zonen (`slots` = belegte Plätze; Karten ohne Figur wie Equips haben nichts zu zeigen) bekommen eine WEISSE UMRANDUNG (ein Sprite-Pixel
//  dick, außen um die Silhouette), dann wird die Figur selbst per Bayer-Dither (je Sprite-Pixel) ausgeblendet, bis nur die weiße Umrandung übrig bleibt. Dazu steigen weiße Funken auf.
//  Ab `T_FLUG` (die Server-Flüge der Support-Karten ins Deck beginnen): der Held blendet wieder ein (Dither-Einblendung, danach löst sich seine Umrandung auf), die Umrandungen der
//  Support-Karten lösen sich auf, während ihre Karten sichtbar ins Deck fliegen. Die echten Figuren sind für die Dauer verborgen (`zone._ppFigurPlatz`) und werden am Ende freigegeben
//  (liegt eine Karte noch da, weil sie nicht bewegt werden durfte, steht sie wieder da).
//  PIXELGRÖSSE: die Rasterzelle ist das Sprite-Pixel der Figur (Hero-Pixel, am Ziel gemessen); Funken rasten auf S = max(2, round(Hero-Pixel)). Kein Alpha (nur Dither), Palettenfarben.
//  Rückfall (Animationen aus, Retro, `__ppFx122Aus`): `ppFx122Start` gibt false zurück — der Server wartet gleich lang, die Karte wirkt trotzdem.
//  Klänge: Umrandung `pull_swell`; Ausblenden `status_remove` + `elem_wind` (hoch); Rückkehr `pull_note`, `summon` (hoch), `pull_sparkle`; Auflösen der Support-Umrandungen `pull_sparkle` (tief).
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const T_RAND = 280, T_AUS0 = 280, T_AUS1 = 1000, T_FLUG = 1250, T_UMR_AUS1 = 1650, T_EIN0 = 1350, T_EIN1 = 1900, T_HELD_UMR = 1800, T_FREI = 1960, TOTAL_MS = 2000, MAX_MS = 5000;
  root.PP_FX122 = { T_FLUG, TOTAL_MS, T_FREI };
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bay = (x, y) => (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16;
  const rd = Math.round;
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const hash = (a, b) => { let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const SZENEN = [];

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) return setTimeout(f, ms); f();
    return null;
  }
  function erlaubt() { return !(root.__ppFx122Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };

  function freigeben(s) {
    (s.figs || []).forEach((f) => { try { if (f.versteckt) { f.versteckt = false; const pl = f.platz; if (pl && pl.isConnected && pl.style.visibility === 'hidden') pl.style.visibility = ''; } } catch (e) { /* weg */ } });
  }
  function aufraeumen(s) {
    if (!s || s.tot) return;
    s.tot = true;
    const i = SZENEN.indexOf(s); if (i >= 0) SZENEN.splice(i, 1);
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    (s.zeitgeber || []).forEach((h) => { try { clearTimeout(h); } catch (e) { /* weg */ } });
    freigeben(s);
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
  }

  /** Echte Figur eines Zonenelements (Held oder Creature) vorbereiten; `null`, wenn keine steht. Verbirgt sie noch NICHT. */
  function figurVorbereiten(el, rolle) {
    try {
      const platz = el && el._ppFigurPlatz, E = platz && platz._ppEintrag;
      if (!platz || !platz.isConnected || !E || !E.img || !E.meta || platz.style.display === 'none' || !(E.meta.frameWidth > 0)) return null;
      const cv = platz.querySelector('canvas.hero-idle-canvas'), rc = cv ? cv.getBoundingClientRect() : null;
      if (!rc || !(rc.width > 0)) return null;
      const fw = E.meta.frameWidth, fh = E.meta.frameHeight;
      const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; return [c, x]; };
      const [fc, fg] = mk(fw, fh);
      const [oc, og] = mk(fw + 2, fh + 2);
      return { platz, E, fw, fh, fc, fg, oc, og, out: og.createImageData(fw + 2, fh + 2), versteckt: false, weg: false, rolle, nr: rolle === 'held' ? 0 : 1 + (el.getAttribute && +el.getAttribute('data-support-slot') || 0) };
    } catch (e) { return null; }
  }
  function frameLesen(fig) {
    const meta = fig.E.meta, vert = meta.layout === 'vertical', frame = fig.platz._ppFrame | 0;
    fig.fg.clearRect(0, 0, fig.fw, fig.fh);
    fig.fg.drawImage(fig.E.img, vert ? 0 : frame * fig.fw, vert ? frame * fig.fh : 0, fig.fw, fig.fh, 0, 0, fig.fw, fig.fh);
  }

  /** Figur dither-gefüllt (`fuell` 0..1) mit weißer Außenumrandung (`rand` 0..1) auf die Leinwand malen. Liefert das Zeichenfeld der Figur (für Funken) oder null. */
  function malen(s, fig, fuell, rand) {
    const pl = fig.platz, cv = pl.isConnected ? pl.querySelector('canvas.hero-idle-canvas') : null;
    if (!cv) { fig.weg = true; return null; }
    if (!fig.versteckt && pl.style.visibility !== 'hidden') { pl.style.visibility = 'hidden'; fig.versteckt = true; }
    const rc = cv.getBoundingClientRect();
    if (!(rc.width > 0)) return null;
    const P = rc.width / fig.fw;
    frameLesen(fig);
    const fw = fig.fw, fh = fig.fh, W2 = fw + 2, src = fig.fg.getImageData(0, 0, fw, fh).data, dst = fig.out.data;
    dst.fill(0);
    const op = (x, y) => x >= 0 && x < fw && y >= 0 && y < fh && src[(y * fw + x) * 4 + 3] > 40;
    let x0 = fw, x1 = -1, y0 = fh, y1 = -1;
    for (let y = -1; y <= fh; y++) for (let x = -1; x <= fw; x++) {
      const o = ((y + 1) * W2 + (x + 1)) * 4;
      if (op(x, y)) {
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (fuell > 0 && (fuell >= 1 || bay(x, y) <= fuell)) { const i = (y * fw + x) * 4; dst[o] = src[i]; dst[o + 1] = src[i + 1]; dst[o + 2] = src[i + 2]; dst[o + 3] = 255; }
      } else if (rand > 0 && (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1)) && (rand >= 1 || bay(x + 3, y + 1) <= rand)) {
        dst[o] = 255; dst[o + 1] = 255; dst[o + 2] = 255; dst[o + 3] = 255;
      }
    }
    fig.og.putImageData(fig.out, 0, 0);
    s.g.drawImage(fig.oc, 0, 0, W2, fh + 2, rd(rc.left - P), rd(rc.top - P), rd(W2 * P), rd((fh + 2) * P));
    return { left: rc.left, top: rc.top, P, box: { x0: Math.max(0, x0), x1: Math.min(fw, x1 + 1), y0: Math.max(0, y0), y1: Math.min(fh, y1 + 1) } };
  }

  function zelle(s, x, y, farbe, w, h) { s.g.fillStyle = farbe; s.g.fillRect(x * s.S, y * s.S, (w || 1) * s.S, (h || 1) * s.S); }
  /** Weiße Funken: steigen aus der Figur auf, dithern aus. */
  function funken(s, pos, nr, t0, dauer, t) {
    const a = t - t0; if (!pos || a < 0 || a > dauer) return;
    const bw = (pos.box.x1 - pos.box.x0) * pos.P, bh = (pos.box.y1 - pos.box.y0) * pos.P;
    for (let n = 0; n < 8; n++) {
      const start = hash(nr, n) * (dauer * 0.6), u = (a - start) / (dauer * 0.5);
      if (u < 0 || u > 1) continue;
      const fx = pos.left + pos.box.x0 * pos.P + hash(n, nr + 5) * bw, fy = pos.top + pos.box.y0 * pos.P + (0.2 + hash(nr + 2, n) * 0.7) * bh;
      const zx = rd(fx / s.S), zy = rd((fy - u * bh * 0.5) / s.S);
      if (bay(zx, zy) > 1 - u * 0.9) continue;
      zelle(s, zx, zy, '#ffffff'); if (n & 1) { zelle(s, zx - 1, zy, '#ffffff'); zelle(s, zx + 1, zy, '#ffffff'); zelle(s, zx, zy - 1, '#ffffff'); zelle(s, zx, zy + 1, '#ffffff'); }
    }
  }

  function zeichne(s, t) {
    s.g.clearRect(0, 0, s.W, s.Hh);
    for (const fig of s.figs) {
      if (fig.weg) continue;
      const held = fig.rolle === 'held';
      const randIn = k01(t / T_RAND);
      let fuell, rand = randIn;
      if (t < T_AUS0) fuell = 1;
      else if (t < T_AUS1) { const u = (t - T_AUS0) / (T_AUS1 - T_AUS0); fuell = 1 - u * u * (3 - 2 * u); }
      else fuell = 0;
      if (held) {
        if (t >= T_EIN0) { const u = k01((t - T_EIN0) / (T_EIN1 - T_EIN0)); fuell = u * u * (3 - 2 * u); }
        if (t >= T_HELD_UMR) rand = k01(1 - (t - T_HELD_UMR) / (T_FREI - T_HELD_UMR));
      } else if (t >= T_FLUG) rand = k01(1 - (t - T_FLUG) / (T_UMR_AUS1 - T_FLUG));
      if (t >= T_FREI || (fuell <= 0 && rand <= 0 && t > T_FLUG)) { if (t >= T_FREI) { fig.weg = true; } continue; }
      const pos = malen(s, fig, fuell, rand);
      if (pos) {
        funken(s, pos, fig.nr, T_AUS0, T_AUS1 - T_AUS0 + 200, t);
        if (held) funken(s, pos, fig.nr + 11, T_EIN0, T_EIN1 - T_EIN0 + 100, t);
      }
    }
    if (t >= T_FREI) freigeben(s);
    if (t >= TOTAL_MS) { aufraeumen(s); return false; }
    return true;
  }

  /** `o`: { heroEl, slotEls } — false, wenn nichts gezeigt werden kann (keine Figur steht). */
  root.ppFx122Start = function (o) {
    try {
      if (!erlaubt() || !o || !o.heroEl) return false;
      const figs = [];
      const h = figurVorbereiten(o.heroEl, 'held'); if (h) figs.push(h);
      (o.slotEls || []).forEach((el) => { const f = figurVorbereiten(el, 'kreatur'); if (f) figs.push(f); });
      if (!figs.length) return false;
      const tm = mitte(o.heroEl);
      const ph = root.ppFxHeldPixel ? root.ppFxHeldPixel({ x: tm.x, y: tm.y }).px : 3, S = Math.max(2, rd(ph));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = { tot: false, S, W, Hh, cvs, g, zeitgeber: [], t0: null, figs };
      SZENEN.push(s);
      s.sicher = setTimeout(() => aufraeumen(s), MAX_MS);
      const T = (ms, name, opts) => { const hh = klang(name, opts, ms); if (hh) s.zeitgeber.push(hh); };
      T(0, 'pull_swell', { rate: 1.25, volume: 0.3 });
      T(T_AUS0, 'status_remove', { rate: 0.9, volume: 0.3 });
      T(T_AUS0 + 60, 'elem_wind', { rate: 1.7, volume: 0.2 });
      T(T_FLUG, 'pull_sparkle', { rate: 0.8, volume: 0.3 });
      T(T_EIN0, 'pull_note', { rate: 1.3, volume: 0.28 });
      T(T_EIN0 + 80, 'summon', { rate: 1.6, volume: 0.2 });
      T(T_EIN0 + 220, 'pull_sparkle', { rate: 1.5, volume: 0.25 });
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
  root.ppFx122Aktiv = () => SZENEN.length > 0;
})(window);
