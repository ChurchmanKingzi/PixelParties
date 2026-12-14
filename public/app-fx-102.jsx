// ═══════════════════════════════════════════════════════════════════
//  app-fx-102 — Future Tech Laser Cannon   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, siehe app-board.jsx): `play_laser_cannon_shot` `{ from, to, ms }`; Zone = `{ owner, heroIdx, zoneSlot }` (−1 = Heldenzone).
//  SCHUSS_MS = 680, TREFFER_MS = 420 (Strahl erreicht das Ziel; der Server wartet TREFFER_MS = `SCHUSS_TREFFER_MS` in future-tech-laser-cannon.js, dann Schaden,
//  danach noch SCHUSS_MS − TREFFER_MS bis zum Ende des Einschlags):
//       0–240     Aufladen an der Kanone: ein Kern wächst (rot), vier Funken laufen von außen nach innen
//     240–420     Strahl: eine Pixelzeile (Zellen, Bresenham) von der Kanone zum Ziel wächst bis zum Ziel; Kern grellrot, Mantel rot, Außenrand dunkelrot gedithert
//     420–680     Einschlag: roter Blitz (gedithert), zwei Ringe (grellrot, rot), Funken; Strahl flackert aus
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der Zielzone (`ppFxHeldPixel`, gerundet, mind. 2); alles rastet auf S, kein Drehen, kein Alpha (Mischen nur als Bayer-Dither),
//  harte Kanten, Farben aus der Palette. Rückfall (Animationen aus, Retro, `__ppFx102Aus`, fehlende Zonen): Start gibt false zurück — der Server wartet gleich lang.
//  Farben: tiefrot wie der Laser im Idle-Sprite von Mecha Pilot Heinz (Kern #ff1a1a, Mantel #c80000, Rand #780000), keine Fremdfarben.
//  Klänge: Aufladen `ability_activate` (0 ms, tief) + `elem_lightning` (40 ms, tiefes Summen), Schuss `laser` + `orbital_laser` (240 ms), Einschlag `heavy_impact` + `damage` + `burn` (420/450 ms).
// ═══════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const SCHUSS_MS = 680, LADEN_MS = 240, TREFFER_MS = 420;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rd = Math.round;
  // Palettenfarben (data/palette.json; `anwenden.js` rastet Abweichungen ein)
  // Tiefrot wie der Laser im Idle-Sprite von Mecha Pilot Heinz (#ff1a1a / #c0141c): Kern grellrot, Mantel dunkler, Rand fast schwarzrot
  const F = { kern: '#ff1a1a', hell: '#ef2929', mantel: '#c80000', tief: '#be0e0e', dunkel: '#8f0000', rand: '#780000', schatten: '#5b0102' };
  let SH = null;

  function klang(name, opts) { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } }
  function erlaubt() { return !(root.__ppFx102Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top }; };
  const dichtOk = (x, y, sicht) => sicht >= 0.99 || (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16 <= sicht;

  function aufraeumen(s) {
    if (!s) return;
    if (SH === s) SH = null;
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

  function zelle(s, x, y, farbe) { s.g.fillStyle = farbe; s.g.fillRect(x * s.S, y * s.S, s.S, s.S); }

  /** Ring (Ellipse, das Brett liegt schräg), Dicke in Zellen, per Dither verblassend. */
  function ring(s, cx, cy, r, dicke, farbe, sicht) {
    if (r <= 0 || sicht <= 0) return;
    const rx = r * 1.7, ry = r * 0.95;
    const sx = Math.ceil(rx) + 1, sy = Math.ceil(ry) + 1;
    for (let y = -sy; y <= sy; y++) for (let x = -sx; x <= sx; x++) {
      const d = Math.sqrt((x * x) / (rx * rx) + (y * y) / (ry * ry));
      if (d > 1 || d < 1 - dicke / Math.max(2, ry)) continue;
      if (!dichtOk(cx + x, cy + y, sicht)) continue;
      zelle(s, cx + x, cy + y, farbe);
    }
  }

  /** Bresenham in Zellen von (x0,y0) bis (x1,y1), `bis` ∈ 0..1 = bis wohin der Strahl schon gewachsen ist. */
  function zeile(x0, y0, x1, y1, bis) {
    const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    const n = Math.max(dx, dy);
    const lim = Math.max(1, rd(n * bis));
    const pts = [];
    let x = x0, y = y0, err = dx - dy;
    for (let i = 0; i <= lim; i++) {
      pts.push([x, y]);
      if (x === x1 && y === y1) break;
      const e2 = err * 2;
      if (e2 > -dy) { err -= dy; x += sx; }
      if (e2 < dx) { err += dx; y += sy; }
    }
    return pts;
  }

  function zeichne(s, t) {
    const von = lage(s.o.from), nach = lage(s.o.to);
    if (!nach) return false;
    const { S } = s;
    const ax = von ? rd(von.x / S) : rd(nach.x / S) - 12, ay = von ? rd(von.y / S) : rd(nach.y / S) - 12;
    const bx = rd(nach.x / S), by = rd(nach.y / S);

    if (t < LADEN_MS) {
      // 1) Aufladen: Kern wächst, Funken laufen von außen zur Mündung
      const p = k01(t / LADEN_MS);
      const r = 2 + rd(p * 3);
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        if (Math.abs(x) + Math.abs(y) > r + 1) continue;
        zelle(s, ax + x, ay + y, (x === 0 && y === 0) || p > 0.7 ? F.kern : Math.abs(x) + Math.abs(y) > r ? F.dunkel : F.mantel);
      }
      for (let j = 0; j < 4; j++) {
        const ang = (j / 4) * Math.PI * 2 + 0.6, ab = (1 - p) * 9 + 2;
        const x = ax + rd(Math.cos(ang) * ab * 1.6), y = ay + rd(Math.sin(ang) * ab * 0.9);
        zelle(s, x, y, j & 1 ? F.kern : F.tief);
      }
      return true;
    }

    // 2) Strahl (wächst bis TREFFER_MS, bleibt bis zum Ende flackernd stehen)
    const wachs = k01((t - LADEN_MS) / (TREFFER_MS - LADEN_MS));
    const aus = t > TREFFER_MS + 150;                           // Strahl flackert aus
    const sichtbar = !aus || (((t / TAKT) | 0) & 1) === 0;
    if (sichtbar && t < SCHUSS_MS - 40) {
      const pts = zeile(ax, ay, bx, by, wachs);
      const steil = Math.abs(by - ay) > Math.abs(bx - ax);
      pts.forEach(([x, y], i) => {
        // quer zur Hauptrichtung: Kern grellrot (3 Zellen), Mantel rot (±3), Außenrand dunkelrot gedithert (±5)
        const qx = steil ? 1 : 0, qy = steil ? 0 : 1;
        for (let k = -1; k <= 1; k++) zelle(s, x + k * qx, y + k * qy, F.kern);
        for (const k of [-3, -2, 2, 3]) zelle(s, x + k * qx, y + k * qy, Math.abs(k) === 2 ? F.hell : F.mantel);
        for (const k of [-5, -4, 4, 5]) if (dichtOk(x + i * 2 + k, y, Math.abs(k) === 4 ? 0.75 : 0.45)) zelle(s, x + k * qx, y + k * qy, (i + k) & 1 ? F.dunkel : F.rand);
      });
      // Mündungsglut bleibt, solange der Strahl steht
      zelle(s, ax, ay, F.kern); zelle(s, ax + 1, ay, F.hell); zelle(s, ax - 1, ay, F.hell);
    }

    // 3) Einschlag
    if (t >= TREFFER_MS) {
      const a = t - TREFFER_MS;
      if (a < 110) {
        const l = rd(nach.l / S), tt = rd(nach.t / S), w = Math.max(2, rd(nach.w / S)), h = Math.max(2, rd(nach.h / S));
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (!dichtOk(l + x, tt + y, 0.85 * (1 - a / 110))) continue;
          zelle(s, l + x, tt + y, a < 55 ? F.kern : F.mantel);
        }
      }
      [[0, F.kern], [60, F.tief]].forEach(([start, farbe]) => {
        const b = a - start;
        if (b < 0 || b > 200) return;
        ring(s, bx, by, 4 + rd(b / 10), b < 80 ? 3 : 2, farbe, 1 - b / 200);
      });
      for (let j = 0; j < 14; j++) {
        const ang = (j / 14) * Math.PI * 2 + 0.2, v = 0.08 + (j % 3) * 0.03;
        if (a > 160 && ((j + (a >> 5)) & 1)) continue;
        zelle(s, bx + rd(Math.cos(ang) * v * a * 1.6), by + rd(Math.sin(ang) * v * a * 0.9), j % 3 === 0 ? F.kern : j % 3 === 1 ? F.mantel : F.dunkel);
      }
    }
    return true;
  }

  /** `o`: { from, to } mit Zone = { el, sel } — false, wenn nichts gezeigt werden kann (der Server wartet trotzdem). */
  root.ppFx102Schuss = (o) => {
    try {
      const ziel = o && o.to && o.to.el ? o.to : null;
      if (!erlaubt() || !ziel) return false;
      if (SH) aufraeumen(SH);
      const S = Math.max(2, rd(root.ppFxHeldPixel ? root.ppFxHeldPixel(ziel.el).px : 3));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = { tot: false, o, cvs, g, W, Hh, S, t0: performance.now(), zeitgeber: [] };
      SH = s;
      [[0, 'ability_activate', { rate: 0.8, volume: 0.35 }], [40, 'elem_lightning', { rate: 0.55, volume: 0.28 }],              // Aufladen: tiefes Summen
        [LADEN_MS, 'laser', { volume: 0.6 }], [LADEN_MS, 'orbital_laser', { rate: 1.5, volume: 0.3 }],                              // Schuss
        [TREFFER_MS, 'heavy_impact', { volume: 0.5 }], [TREFFER_MS, 'damage', { volume: 0.45 }], [TREFFER_MS + 30, 'burn', { rate: 1.6, volume: 0.25 }]]   // Einschlag
        .forEach(([ms, name, opts]) => { if (ms <= 0) klang(name, opts); else s.zeitgeber.push(setTimeout(() => klang(name, opts), ms)); });
      s.sicher = setTimeout(() => aufraeumen(s), SCHUSS_MS + 1500);
      const raf = root.ppTaktRaf || root.requestAnimationFrame;
      let nr = -1;
      const schritt = () => {
        if (s.tot) return;
        const jetzt = performance.now(), nn = Math.floor(jetzt / TAKT);
        if (nn !== nr) {
          nr = nn;
          const t = jetzt - s.t0;
          try { s.g.clearRect(0, 0, s.W, s.Hh); if (t > SCHUSS_MS || !zeichne(s, t)) { aufraeumen(s); return; } }
          catch (err) { aufraeumen(s); return; }
        }
        raf(schritt);
      };
      schritt();
      return !s.tot;
    } catch (err) { return false; }
  };
  root.ppFx102Aktiv = () => !!(SH && !SH.tot);
})(window);
