// ═══════════════════════════════════════════════════════════════════
//  app-fx-101 — Future Tech Mecha Pilot Heinz   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignisse (Server → Client, siehe app-board.jsx); Zone = `{ owner, heroIdx, zoneSlot }` (zoneSlot −1 = Heldenzone):
//   • `play_heinz_overdrive` `{ to, ms }` — Übertaktung einer Ausrüstung vor ihrem zweiten Lauf. `to` = Zone der Ausrüstung. OVERDRIVE_MS = 650 (der Server wartet `ANIM_MS`
//     in future-tech-mecha-pilot-heinz.js, danach läuft der zweite Effekt):
//       0–300     Aufladen: ein Rahmen um die Karte blinkt gelb/cyan, Hitzepfeile steigen in ganzen Zellen auf
//       300–420   Blitz über der Karte (gedithert, weiß → hell)
//       300–650   drei Ringe (orange, gelb, cyan) rollen nach außen, Funken
//   • `play_heinz_boost` `{ owner, heroIdx, delta }` — der laufende HP-Zuschlag: Zuwachs (delta > 0) = Pfeile steigen an der Heldenzone auf (gelb/cyan),
//     Verlust (delta < 0) = Pfeile sinken (orange). 700 ms, der Server wartet nicht.
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der Zielzone (`ppFxHeldPixel`, gerundet, mind. 2); alles rastet auf S, kein Drehen, kein Alpha (Mischen nur als Bayer-Dither),
//  harte Kanten, Farben aus der Palette. Rückfall (Animationen aus, Retro, `__ppFx101Aus`, keine Zonen): Start gibt false zurück — der Server wartet gleich lang.
//  Klänge an jedem Bildzeitpunkt: Aufladen `ability_activate`, Blitz `elem_lightning` + `buff`; Zuwachs `buff`, Verlust `debuff`.
// ═══════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const OVERDRIVE_MS = 650, LADEN_MS = 300, BLITZ_MS = 120;
  const BOOST_MS = 700;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rd = Math.round;
  // Palettenfarben (data/palette.json; `anwenden.js` rastet Abweichungen ein)
  const F = { weiss: '#ffffff', hell: '#6be9fa', cyan: '#1aedff', gelb: '#ffdd00', orange: '#ff7d00' };
  let OD = null, BO = null;

  function klang(name, opts) { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } }
  function erlaubt() { return !(root.__ppFx101Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top }; };
  const dichtOk = (x, y, sicht) => sicht >= 0.99 || (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16 <= sicht;

  function aufraeumen(s) {
    if (!s) return;
    if (OD === s) OD = null;
    if (BO === s) BO = null;
    s.tot = true;
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    (s.zeitgeber || []).forEach((h) => { try { clearTimeout(h); } catch (e) { /* weg */ } });
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
  }

  function lage(z) {
    if (!z) return null;
    if (z.el && !z.el.isConnected && z.sel) { const el = document.querySelector(z.sel); if (el) z.el = el; }
    if (z.el && z.el.isConnected) { const m = mitte(z.el); if (m.w > 0) z.bm = m; }
    return z.bm || null;
  }

  /** Ring (Ellipse, das Brett liegt schräg), Dicke in Zellen, per Dither verblassend. */
  function ring(s, cx, cy, r, dicke, farbe, sicht) {
    if (r <= 0 || sicht <= 0) return;
    const { g, S } = s;
    const rx = r * 1.7, ry = r * 0.95;
    const sx = Math.ceil(rx) + 1, sy = Math.ceil(ry) + 1;
    g.fillStyle = farbe;
    for (let y = -sy; y <= sy; y++) for (let x = -sx; x <= sx; x++) {
      const d = Math.sqrt((x * x) / (rx * rx) + (y * y) / (ry * ry));
      if (d > 1 || d < 1 - dicke / Math.max(2, ry)) continue;
      if (!dichtOk(cx + x, cy + y, sicht)) continue;
      g.fillRect((cx + x) * S, (cy + y) * S, S, S);
    }
  }

  /** Winkelpfeil (5 Zellen breit, 3 hoch); `hoch` = Spitze oben. */
  function pfeil(s, cx, cy, hoch, farbe) {
    const { g, S } = s;
    g.fillStyle = farbe;
    for (let k = 0; k < 3; k++) {
      const y = hoch ? cy + k : cy - k;
      g.fillRect((cx - k) * S, y * S, S, S);
      g.fillRect((cx + k) * S, y * S, S, S);
    }
  }

  function rahmen(s, bm, farbe, dicke) {
    const { g, S } = s;
    const l = rd(bm.l / S), tt = rd(bm.t / S), w = Math.max(2, rd(bm.w / S)), h = Math.max(2, rd(bm.h / S));
    g.fillStyle = farbe;
    for (let d = 0; d < dicke; d++) {
      for (let x = 0; x < w; x++) { g.fillRect((l + x) * S, (tt + d) * S, S, S); g.fillRect((l + x) * S, (tt + h - 1 - d) * S, S, S); }
      for (let y = 0; y < h; y++) { g.fillRect((l + d) * S, (tt + y) * S, S, S); g.fillRect((l + w - 1 - d) * S, (tt + y) * S, S, S); }
    }
  }

  // ───────────────────────── Übertaktung ─────────────────────────
  function zeichneOverdrive(s, t) {
    const bm = lage(s.o.to);
    if (!bm) return false;
    const { g, S } = s;
    const cx = rd(bm.x / S), cy = rd(bm.y / S);
    const l = rd(bm.l / S), tt = rd(bm.t / S), w = Math.max(2, rd(bm.w / S)), h = Math.max(2, rd(bm.h / S));
    if (t < LADEN_MS) {
      // 1) Aufladen: blinkender Rahmen, Hitzepfeile steigen auf
      const takt = Math.floor(t / (TAKT * 2));
      rahmen(s, bm, takt & 1 ? F.gelb : F.cyan, t < 150 ? 1 : 2);
      for (let j = 0; j < 3; j++) {
        const px = l + rd(w * (0.2 + j * 0.3));
        const p = k01((t - j * 40) / 220);
        if (p <= 0 || p >= 1) continue;
        pfeil(s, px, tt + h - 4 - rd(p * (h - 6)), true, j === 1 ? F.weiss : F.gelb);
      }
    } else {
      const a = t - LADEN_MS;
      // 2) Blitz über der Karte
      if (a < BLITZ_MS) {
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (!dichtOk(l + x, tt + y, 0.9 * (1 - a / BLITZ_MS))) continue;
          g.fillStyle = a < 60 ? F.weiss : F.hell; g.fillRect((l + x) * S, (tt + y) * S, S, S);
        }
      }
      // 3) drei Ringe nach außen
      [[0, F.orange], [70, F.gelb], [140, F.cyan]].forEach(([start, farbe]) => {
        const b = a - start;
        if (b < 0 || b > 300) return;
        ring(s, cx, cy, 3 + rd(b / 22), b < 100 ? 2 : 1, farbe, 1 - b / 300);
      });
      // 4) Funken
      for (let j = 0; j < 12; j++) {
        const ang = (j / 12) * Math.PI * 2 + 0.3, v = 0.05 + (j % 3) * 0.02;
        const x = cx + rd(Math.cos(ang) * v * a * 1.6), y = cy + rd(Math.sin(ang) * v * a * 0.9);
        if (a > 250 && ((j + (a >> 5)) & 1)) continue;
        g.fillStyle = j % 3 === 0 ? F.weiss : j % 3 === 1 ? F.gelb : F.orange;
        g.fillRect(x * S, y * S, S, S);
      }
    }
    return true;
  }

  // ───────────────────────── HP-Zuschlag ─────────────────────────
  function zeichneBoost(s, t) {
    const bm = lage(s.o.to);
    if (!bm) return false;
    const hoch = (s.o.delta || 0) > 0;
    const { S } = s;
    const l = rd(bm.l / S), tt = rd(bm.t / S), w = Math.max(4, rd(bm.w / S)), h = Math.max(6, rd(bm.h / S));
    for (let j = 0; j < 5; j++) {
      const p = k01((t - j * 70) / 380);
      if (p <= 0 || p >= 1) continue;
      const px = l + rd(w * (0.12 + j * 0.19));
      const py = hoch ? tt + h - 2 - rd(p * (h - 2)) : tt + 2 + rd(p * (h - 4));
      if (p > 0.7 && ((j + (t >> 5)) & 1)) continue;                                           // am Ende ausdünnen (Blinken statt Alpha)
      pfeil(s, px, py, hoch, hoch ? (j & 1 ? F.cyan : F.gelb) : (j & 1 ? F.orange : F.gelb));
    }
    return true;
  }

  // ───────────────────────── Start ─────────────────────────
  function starte(o, gesamt, zeichne, klaenge) {
    try {
      const erste = o.to && o.to.el ? o.to : null;
      if (!erlaubt() || !erste) return null;
      const S = Math.max(2, rd(root.ppFxHeldPixel ? root.ppFxHeldPixel(erste.el).px : 3));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = { tot: false, o, cvs, g, W, Hh, S, t0: performance.now(), zeitgeber: [] };
      klaenge.forEach(([ms, name, opts]) => { if (ms <= 0) klang(name, opts); else s.zeitgeber.push(setTimeout(() => klang(name, opts), ms)); });
      s.sicher = setTimeout(() => aufraeumen(s), gesamt + 1500);
      const raf = root.ppTaktRaf || root.requestAnimationFrame;
      let nr = -1;
      const schritt = () => {
        if (s.tot) return;
        const jetzt = performance.now(), nn = Math.floor(jetzt / TAKT);
        if (nn !== nr) {
          nr = nn;
          const t = jetzt - s.t0;
          try { s.g.clearRect(0, 0, s.W, s.Hh); if (t > gesamt || !zeichne(s, t)) { aufraeumen(s); return; } }
          catch (err) { aufraeumen(s); return; }
        }
        raf(schritt);
      };
      schritt();
      return s;
    } catch (err) { return null; }
  }

  /** `o`: { to } mit Zone = { el, sel } — false, wenn nichts gezeigt werden kann (der Server wartet trotzdem). */
  root.ppFx101Overdrive = (o) => {
    if (!o) return false;
    if (OD) aufraeumen(OD);
    OD = starte(o, OVERDRIVE_MS, zeichneOverdrive, [
      [0, 'ability_activate', { rate: 1.25, volume: 0.3 }],
      [LADEN_MS, 'elem_lightning', { volume: 0.25 }],
      [LADEN_MS, 'buff', { rate: 1.2, volume: 0.3 }],
    ]);
    return !!(OD && !OD.tot);
  };
  /** `o`: { to, delta } — Zone des Helden, Vorzeichen des HP-Zuschlags. */
  root.ppFx101Boost = (o) => {
    if (!o) return false;
    if (BO) aufraeumen(BO);
    BO = starte(o, BOOST_MS, zeichneBoost, [[0, (o.delta || 0) > 0 ? 'buff' : 'debuff', { volume: 0.3 }]]);
    return !!(BO && !BO.tot);
  };
  root.ppFx101Aktiv = () => !!((OD && !OD.tot) || (BO && !BO.tot));
})(window);
