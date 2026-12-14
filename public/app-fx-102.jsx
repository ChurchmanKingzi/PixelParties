// ═══════════════════════════════════════════════════════════════════
//  app-fx-102 — Future Tech Laser Cannon   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, siehe app-board.jsx): `play_laser_cannon_shot` `{ from, to, ms }`; Zone = `{ owner, heroIdx, zoneSlot }` (−1 = Heldenzone).
//  SCHUSS_MS = 1000, TREFFER_MS = 420 (Strahl erreicht das Ziel; der Server wartet TREFFER_MS = `SCHUSS_TREFFER_MS` in future-tech-laser-cannon.js, dann Schaden,
//  danach SCHUSS_REST_MS; Trümmer und Rauch laufen bis SCHUSS_MS weiter):
//       0–240     Aufladen an der Kanone: ein Kern wächst (rot), vier Funken laufen von außen nach innen
//     240–420     Strahl: eine Pixelzeile (Zellen, Bresenham) von der Kanone zum Ziel wächst bis zum Ziel; Kern grellrot, Mantel rot, Außenrand dunkelrot gedithert
//     420–1000    Einschlag: roter Blitz (gedithert), zwei Ringe (grellrot, rot), Funken; Strahl flackert aus
//  PARTIKEL (deterministisch je Schuss, ganze Zellen, Schwerkraft in Zellen/s²): Aufladen = 30 Glutfunken werden zur Mündung gesogen + Schockwelle beim Abfeuern;
//  Strahl = Funkenregen, der seitlich wegspritzt und fällt, schwere Glutbrocken, Hitzeschleier (gedithert) um den Strahl;
//  Einschlag = Trümmerbrocken (2×2/3×3), Funkenfontäne, Risse im Boden, Brandfleck, aufsteigender Ascherauch (Dither). Der Einschlag lässt das Brett wackeln (`play_screen_shake`).
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der Zielzone (`ppFxHeldPixel`, gerundet, mind. 2); alles rastet auf S, kein Drehen, kein Alpha (Mischen nur als Bayer-Dither),
//  harte Kanten, Farben aus der Palette. Rückfall (Animationen aus, Retro, `__ppFx102Aus`, fehlende Zonen): Start gibt false zurück — der Server wartet gleich lang.
//  Farben: tiefrot wie der Laser im Idle-Sprite von Mecha Pilot Heinz (Kern #ff1a1a, Mantel #c80000, Rand #780000), keine Fremdfarben.
//  Klänge: Aufladen `ability_activate` (0 ms, tief) + `elem_lightning` (40 ms, tiefes Summen), Schuss `laser` + `orbital_laser` (240 ms), Einschlag `heavy_impact` + `damage` + `burn` (420/450 ms).
// ═══════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const SCHUSS_MS = 1000, LADEN_MS = 240, TREFFER_MS = 420;   // die Leinwand läuft nach dem Treffer noch aus (Trümmer, Rauch); der Server wartet nur bis TREFFER_MS + SCHUSS_REST_MS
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

  function prng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const G = 70;                                              // Schwerkraft in Zellen/s²
  const FARBFOLGE = () => [F.kern, F.hell, F.mantel, F.tief, F.dunkel, F.rand, F.schatten];

  /** Alle Partikel eines Schusses einmal bauen (Zeiten in ms ab Start, Orte in Zellen relativ zu Mündung `A` bzw. Ziel `B`). */
  function baueTeilchen(rnd) {
    const P = { lade: [], funken: [], brocken: [], trümmer: [], fontaene: [], rauch: [], risse: [] };
    for (let i = 0; i < 30; i++) P.lade.push({ ang: rnd() * Math.PI * 2, ab: 10 + rnd() * 22, t0: rnd() * 120, groesse: rnd() < 0.25 ? 2 : 1, f: [F.kern, F.mantel, F.tief][i % 3] });
    for (let i = 0; i < 150; i++) {                          // Funkenregen entlang des Strahls
      const u = rnd();
      P.funken.push({ u, t0: LADEN_MS + 40 + rnd() * (TREFFER_MS + 150 - LADEN_MS), vx: (rnd() - 0.5) * 34, vy: -6 - rnd() * 22, leben: 280 + rnd() * 360, groesse: rnd() < 0.35 ? 3 : 2 });
    }
    for (let i = 0; i < 16; i++) {                           // schwere Glutbrocken, die vom Strahl abfallen
      P.brocken.push({ u: rnd(), t0: LADEN_MS + 60 + rnd() * 260, vx: (rnd() - 0.5) * 14, vy: -2 - rnd() * 8, leben: 460 + rnd() * 300, groesse: 3 + (i & 1) });
    }
    for (let i = 0; i < 34; i++) {                           // Trümmer am Einschlag
      const ang = -Math.PI * (0.08 + rnd() * 0.84), v = 22 + rnd() * 46;
      P.trümmer.push({ vx: Math.cos(ang) * v * 1.5, vy: Math.sin(ang) * v, leben: 420 + rnd() * 420, groesse: rnd() < 0.4 ? 5 : 3, f: [F.mantel, F.tief, F.dunkel, F.rand][i & 3] });
    }
    for (let i = 0; i < 60; i++) {                           // Funkenfontäne
      const ang = -Math.PI * (0.15 + rnd() * 0.7), v = 30 + rnd() * 60;
      P.fontaene.push({ vx: Math.cos(ang) * v * 1.3, vy: Math.sin(ang) * v, leben: 300 + rnd() * 380, t0: rnd() * 80, groesse: rnd() < 0.4 ? 3 : 2 });
    }
    for (let i = 0; i < 16; i++) P.rauch.push({ dx: (rnd() - 0.5) * 14, t0: 60 + rnd() * 260, steigt: 7 + rnd() * 10, w: 4 + Math.floor(rnd() * 5), leben: 520 + rnd() * 300 });
    for (let i = 0; i < 7; i++) P.risse.push({ ang: (i / 7) * Math.PI * 2 + rnd() * 0.6, laenge: 6 + Math.floor(rnd() * 8) });
    return P;
  }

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

  /** Teilchen mit Schwerkraft: Ort = Start + v·t + ½·g·t², Farbe nach Alter, am Ende Blinken statt Ausblenden. */
  function flug(s, ox, oy, vx, vy, alter, leben, groesse, fest) {
    if (alter < 0 || alter > leben) return;
    const ts = alter / 1000, p = alter / leben;
    const x = rd(ox + vx * ts), y = rd(oy + vy * ts + 0.5 * G * ts * ts);
    if (p > 0.72 && ((x + y + (alter >> 5)) & 1)) return;
    const f = fest || FARBFOLGE()[Math.min(6, Math.floor(p * 7))];
    for (let j = 0; j < groesse; j++) for (let i = 0; i < groesse; i++) zelle(s, x + i, y + j, f);
  }

  function zeichne(s, t) {
    const von = lage(s.o.from), nach = lage(s.o.to);
    if (!nach) return false;
    const { S, P } = s;
    const ax = von ? rd(von.x / S) : rd(nach.x / S) - 12, ay = von ? rd(von.y / S) : rd(nach.y / S) - 12;
    const bx = rd(nach.x / S), by = rd(nach.y / S);
    const steil = Math.abs(by - ay) > Math.abs(bx - ax);
    const qx = steil ? 1 : 0, qy = steil ? 0 : 1;

    // ── Aufladen: Glut wird zur Mündung gesogen, der Kern pulsiert und wächst ──
    if (t < LADEN_MS) {
      const p = k01(t / LADEN_MS);
      const r = 2 + rd(p * 3);
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
        if (Math.abs(x) + Math.abs(y) > r + 1) continue;
        zelle(s, ax + x, ay + y, (x === 0 && y === 0) || p > 0.7 ? F.kern : Math.abs(x) + Math.abs(y) > r ? F.dunkel : F.mantel);
      }
      P.lade.forEach((e) => {
        const q = k01((t - e.t0) / (LADEN_MS - e.t0 - 20));
        if (q <= 0 || q >= 1) return;
        const ab = e.ab * (1 - q * q);                        // beschleunigt zur Mitte
        const x = ax + rd(Math.cos(e.ang) * ab * 1.6), y = ay + rd(Math.sin(e.ang) * ab * 0.9);
        for (let j = 0; j < e.groesse; j++) for (let i = 0; i < e.groesse; i++) zelle(s, x + i, y + j, q > 0.8 ? F.kern : e.f);
      });
      ring(s, ax, ay, 8 - rd(p * 5), 1, F.dunkel, 0.35 + p * 0.5);   // Sog-Ring zieht sich zusammen
      return true;
    }

    // ── Strahl: wächst bis TREFFER_MS, pulsiert, Hitzeschleier außen ──
    const wachs = k01((t - LADEN_MS) / (TREFFER_MS - LADEN_MS));
    const aus = t > TREFFER_MS + 220;
    const sichtbar = !aus || (((t / TAKT) | 0) & 1) === 0;
    const puls = (((t / (TAKT * 2)) | 0) & 1);               // Breite atmet zwischen ±5 und ±6
    const pts = zeile(ax, ay, bx, by, wachs);
    if (sichtbar && t < TREFFER_MS + 340) {
      pts.forEach(([x, y], i) => {
        for (const k of [-8, -7, 7, 8]) if (dichtOk(x + i * 3 + k, y + i, 0.22)) zelle(s, x + k * qx, y + k * qy, F.schatten);      // Hitzeschleier
        for (let k = -1; k <= 1; k++) zelle(s, x + k * qx, y + k * qy, F.kern);
        for (const k of [-3, -2, 2, 3]) zelle(s, x + k * qx, y + k * qy, Math.abs(k) === 2 ? F.hell : F.mantel);
        for (const k of [-6, -5, -4, 4, 5, 6]) {
          if (Math.abs(k) === 6 && !puls) continue;
          if (dichtOk(x + i * 2 + k, y, Math.abs(k) === 4 ? 0.8 : Math.abs(k) === 5 ? 0.55 : 0.35)) zelle(s, x + k * qx, y + k * qy, (i + k) & 1 ? F.dunkel : F.rand);
        }
        if ((i % 9) === ((t / TAKT) | 0) % 9) for (let k = -4; k <= 4; k++) zelle(s, x + k * qx, y + k * qy, F.kern);              // Energieringe wandern am Strahl entlang
      });
      zelle(s, ax, ay, F.kern); zelle(s, ax + 1, ay, F.hell); zelle(s, ax - 1, ay, F.hell);
    }
    // Mündungs-Schockwelle beim Abfeuern
    const mw = t - LADEN_MS;
    if (mw >= 0 && mw < 260) {
      ring(s, ax, ay, 3 + rd(mw / 16), mw < 100 ? 3 : 2, mw < 120 ? F.kern : F.tief, 1 - mw / 260);
      if (mw < 70) for (let y = -4; y <= 4; y++) for (let x = -5; x <= 5; x++) if (Math.abs(x) + Math.abs(y) <= 5 && dichtOk(ax + x, ay + y, 0.8)) zelle(s, ax + x, ay + y, F.hell);
    }
    // Funkenregen und Glutbrocken: entstehen entlang des (schon gewachsenen) Strahls, spritzen weg und fallen
    const laenge = pts.length;
    P.funken.forEach((e) => {
      if (e.u > wachs + 0.02 && t < TREFFER_MS) return;
      const idx = Math.min(laenge - 1, Math.floor(e.u * (pts.length - 1)));
      const pt = pts[Math.max(0, idx)];
      if (pt) flug(s, pt[0], pt[1], e.vx, e.vy, t - e.t0, e.leben, e.groesse);
    });
    P.brocken.forEach((e) => {
      const pt = pts[Math.max(0, Math.min(laenge - 1, Math.floor(e.u * (pts.length - 1))))];
      if (pt) flug(s, pt[0], pt[1], e.vx, e.vy, t - e.t0, e.leben, e.groesse, null);
    });

    // ── Einschlag ──
    if (t >= TREFFER_MS) {
      const a = t - TREFFER_MS;
      if (a < 120) {
        const l = rd(nach.l / S), tt = rd(nach.t / S), w = Math.max(2, rd(nach.w / S)), h = Math.max(2, rd(nach.h / S));
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (!dichtOk(l + x, tt + y, 0.9 * (1 - a / 120))) continue;
          zelle(s, l + x, tt + y, a < 60 ? F.kern : F.mantel);
        }
      }
      // Brandfleck am Boden (Ellipse, gedithert) — bleibt und verblasst
      if (a < 560) {
        const rx = 10, ry = 5, fl = 0.7 * (1 - a / 560);
        for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
          if ((x * x) / (rx * rx) + (y * y) / (ry * ry) > 1 || !dichtOk(bx + x, by + y + 2, fl)) continue;
          zelle(s, bx + x, by + y + 2, ((x + y) & 3) === 0 ? F.dunkel : F.schatten);
        }
      }
      // Risse strahlen vom Einschlagpunkt aus (flach, das Brett liegt schräg)
      P.risse.forEach((e) => {
        const n = Math.min(e.laenge, rd(a / 14));
        for (let k = 3; k < n; k++) {
          if (a > 420 && ((k + (a >> 5)) & 1)) continue;
          zelle(s, bx + rd(Math.cos(e.ang) * k * 1.7), by + 2 + rd(Math.sin(e.ang) * k * 0.9), k < 6 ? F.mantel : F.rand);
        }
      });
      // zwei Druckringe + ein dritter, dunkler hinterher
      [[0, F.kern], [60, F.mantel], [130, F.dunkel]].forEach(([start, farbe]) => {
        const b = a - start;
        if (b < 0 || b > 300) return;
        ring(s, bx, by, 4 + rd(b / 8), b < 100 ? 3 : 2, farbe, 1 - b / 300);
      });
      P.trümmer.forEach((e) => flug(s, bx, by, e.vx, e.vy, a, e.leben, e.groesse, e.f));
      P.fontaene.forEach((e) => flug(s, bx, by, e.vx, e.vy, a - e.t0, e.leben, e.groesse));
      // Ascherauch: dunkle Dither-Wolken steigen auf und lösen sich auf
      P.rauch.forEach((e) => {
        const q = (a - e.t0) / e.leben;
        if (q <= 0 || q >= 1) return;
        const cx = bx + rd(e.dx + Math.sin(a / 160 + e.dx) * 2), cy = by - rd(q * e.steigt * 2.4), w = e.w + rd(q * 3);
        for (let y = -w; y <= w; y++) for (let x = -w; x <= w; x++) {
          if (x * x + y * y > w * w || !dichtOk(cx + x, cy + y, 0.6 * (1 - q))) continue;
          zelle(s, cx + x, cy + y, q < 0.4 ? F.dunkel : q < 0.7 ? F.rand : F.schatten);
        }
      });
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
      const s = { tot: false, o, cvs, g, W, Hh, S, t0: performance.now(), zeitgeber: [], P: baueTeilchen(prng((Date.now() ^ (W * 31 + Hh)) >>> 0)) };
      SH = s;
      [[0, 'ability_activate', { rate: 0.8, volume: 0.35 }], [40, 'elem_lightning', { rate: 0.55, volume: 0.28 }],              // Aufladen: tiefes Summen
        [LADEN_MS, 'laser', { volume: 0.6 }], [LADEN_MS, 'orbital_laser', { rate: 1.5, volume: 0.3 }],                              // Schuss
        [TREFFER_MS, 'heavy_impact', { volume: 0.5 }], [TREFFER_MS, 'damage', { volume: 0.45 }], [TREFFER_MS + 30, 'burn', { rate: 1.6, volume: 0.25 }], [TREFFER_MS + 90, 'heavy_impact', { rate: 0.7, volume: 0.35 }], [TREFFER_MS + 200, 'elem_lightning', { rate: 1.3, volume: 0.15 }]]   // Einschlag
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
