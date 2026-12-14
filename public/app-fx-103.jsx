// ═══════════════════════════════════════════════════════════════════
//  app-fx-103 — Androphobia   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, siehe app-board.jsx): `play_androphobia_dread` `{ owner, heroIdx }`; Zone = Heldenzone des getroffenen Helden.
//  DAUER_MS = 1000 (der Server legt den Status nach VOR_MS = 620 an, `androphobia.js`):
//       0–200     Gedankenpunkte steigen vom Kopf des Helden auf (drei kleine Kreise, versetzt)
//     200–620     zwei Gedankenblasen wachsen (Ellipsen, heller Dither-Kern, dunkler Rand); der Held bekommt Zitterstriche und Schweißtropfen
//     620–1000    in den Blasen erscheinen dunkle Heldensilhouetten, über jeder ein rotes „verboten"-Zeichen (Ring + Querstrich); roter Dither-Schleier über dem Helden,
//                 dann blinken Blasen und Zeichen aus
//  Liegt der Held am oberen Bildrand (Gegnerreihe), wachsen die Blasen UNTER ihm statt über ihm.
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der Zielzone (`ppFxHeldPixel`, gerundet, mind. 2); alles rastet auf S, kein Drehen, kein Alpha (Mischen nur als Bayer-Dither), harte Kanten, Farben aus der Palette.
//  Rückfall (Animationen aus, Retro, `__ppFx103Aus`, fehlende Zone): Start gibt false zurück — der Server wartet gleich lang.
//  Klänge: `elem_dark` (Dunkelheit zieht auf, 0 ms), `debuff` (Blasen wachsen, 200 ms), `jumpscare` (Silhouetten + Verbot, 620 ms, leise), `negate` (Verbotszeichen, 700 ms).
// ═══════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const DAUER_MS = 1000, PUNKTE_MS = 200, BLASEN_MS = 620;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rd = Math.round;
  // Palettenfarben (data/palette.json; `anwenden.js` rastet Abweichungen ein)
  const F = { hell: '#f1e5fa', mittel: '#d9c0ec', rand: '#291f3d', tief: '#291f3d', rot: '#ef2929', dunkelrot: '#c80000', schweiss: '#77c8ee', zitter: '#d9c0ec' };
  let SH = null;

  function klang(name, opts) { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } }
  function erlaubt() { return !(root.__ppFx103Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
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

  /** Gefüllte Ellipse (Zellen) mit Rand; `wachs` ∈ 0..1 skaliert die Radien in ganzen Zellen. */
  function blase(s, cx, cy, rx, ry, wachs, nurRand) {
    const ax = Math.max(1, rd(rx * wachs)), ay = Math.max(1, rd(ry * wachs));
    for (let y = -ay; y <= ay; y++) for (let x = -ax; x <= ax; x++) {
      const d = (x * x) / (ax * ax) + (y * y) / (ay * ay);
      if (d > 1) continue;
      if (d > 1 - 2.2 / Math.max(2, Math.min(ax, ay))) { zelle(s, cx + x, cy + y, F.rand); continue; }
      if (nurRand) continue;
      zelle(s, cx + x, cy + y, d > 0.62 && dichtOk(cx + x, cy + y, 0.5) ? F.mittel : F.hell);
    }
  }

  /** Heldensilhouette (Kopf + Schultern + Beine), dunkel, in einer Blase bei (cx, cy). */
  function silhouette(s, cx, cy, variante) {
    const kopf = [[-2, -7, 4, 4], [-3, -3, 6, 4], [-2, 1, 4, 3], [-2, 4, 1, 4], [1, 4, 1, 4]];
    kopf.forEach(([x, y, w, h]) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) zelle(s, cx + x + i, cy + y + j, F.tief); });
    if (variante) { for (let j = -3; j <= 0; j++) { zelle(s, cx - 4, cy + j, F.tief); zelle(s, cx + 3, cy + j, F.tief); } }   // zweiter: breitere Schultern/Haarsträhnen
    else { zelle(s, cx - 3, cy - 7, F.tief); zelle(s, cx + 2, cy - 7, F.tief); zelle(s, cx - 3, cy - 6, F.tief); zelle(s, cx + 2, cy - 6, F.tief); }   // erster: Zöpfe
  }

  /** „verboten"-Zeichen: roter Ring mit Querstrich (Zellen). */
  function verbot(s, cx, cy, r, sicht) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const d = Math.sqrt(x * x + y * y);
      const imRing = d <= r + 0.3 && d >= r - 1.6;
      const imStrich = Math.abs(x + y) <= 1 && d <= r - 0.6;
      if (!(imRing || imStrich) || !dichtOk(cx + x, cy + y, sicht)) continue;
      zelle(s, cx + x, cy + y, imStrich ? F.rot : (((x + y) & 1) ? F.rot : F.dunkelrot));
    }
  }

  function zeichne(s, t) {
    const m = lage(s.o.to);
    if (!m) return false;
    const { S } = s;
    const cx = rd(m.x / S), l = rd(m.l / S), w = Math.max(6, rd(m.w / S)), h = Math.max(6, rd(m.h / S));
    const oben = rd(m.t / S), unten = oben + h;
    const richtung = oben < 28 ? 1 : -1;                    // Gegnerreihe am Bildrand: Blasen unter dem Helden
    const basisY = richtung < 0 ? oben - 2 : unten + 2;
    const rx = Math.max(15, Math.min(21, rd(w * 0.5))), ry = Math.round(rx * 0.78);
    const b1 = { x: cx - rd(w * 0.5) - 4, y: basisY + richtung * (ry + 9) };
    const b2 = { x: cx + rd(w * 0.5) + 4, y: basisY + richtung * (ry * 2 + 13) };
    const aus = t > 860;
    const sichtbar = !aus || (((t / TAKT) | 0) & 1) === 0;

    // ── Gedankenpunkte: drei kleine Kreise steigen zur ersten Blase auf ──
    if (t < BLASEN_MS + 240 && sichtbar) {
      const q = k01(t / PUNKTE_MS);
      [[0.15, 1], [0.45, 2], [0.75, 3]].forEach(([u, g], i) => {
        if (q < u * 0.9) return;
        const px = cx + rd((b1.x - cx) * u * 0.9), py = basisY + richtung * rd((Math.abs(b1.y - basisY) - ry) * u);
        const r = g === 1 ? 1 : g === 2 ? 1 : 2;
        for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) zelle(s, px + x, py + y, i === 2 ? F.mittel : F.hell);
        for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
          const d = x * x + y * y;
          if (d > r * r + 0.5 && d <= (r + 1) * (r + 1) + 0.5) zelle(s, px + x, py + y, F.rand);
        }
      });
    }

    // ── Gedankenblasen wachsen ──
    if (t >= PUNKTE_MS && sichtbar) {
      const wachs1 = k01((t - PUNKTE_MS) / 260), wachs2 = k01((t - PUNKTE_MS - 110) / 260);
      blase(s, b1.x, b1.y, rx, ry, wachs1);
      if (wachs2 > 0) blase(s, b2.x, b2.y, rx, ry, wachs2);
      if (t >= BLASEN_MS) {
        const q = k01((t - BLASEN_MS) / 120);
        if (q > 0) { silhouette(s, b1.x, b1.y + 1, 0); silhouette(s, b2.x, b2.y + 1, 1); }
        const ring = Math.max(5, ry - 2);
        verbot(s, b1.x, b1.y, ring, q);
        verbot(s, b2.x, b2.y, ring, q);
      }
    }

    // ── Held: Zitterstriche und Schweißtropfen ──
    if (t >= PUNKTE_MS - 60 && t < 900) {
      const ph = ((t / (TAKT * 2)) | 0) & 1;
      for (let k = 0; k < 4; k++) {
        const seite = k & 1 ? 1 : -1;
        const yy = oben + rd(h * (0.25 + 0.16 * k));
        const x0 = seite < 0 ? l - 3 : l + w + 2;
        for (let i = 0; i < 3; i++) zelle(s, x0 + seite * (i + (ph ? 1 : 0)), yy + ((i + k) & 1), F.zitter);
      }
      [[0.28, 0], [0.7, 90]].forEach(([u, v]) => {
        const alter = t - PUNKTE_MS - v;
        if (alter < 0) return;
        const fall = rd((alter / 1000) * 34);
        const x = l + rd(w * u), y = oben + rd(h * 0.18) + fall;
        if (y > unten) return;
        zelle(s, x, y, F.schweiss); zelle(s, x, y + 1, F.schweiss); zelle(s, x + 1, y + 1, F.schweiss);
      });
    }

    // ── roter Schleier über dem Helden (nur Dither, kurz) ──
    if (t >= BLASEN_MS && t < BLASEN_MS + 220) {
      const sicht = 0.32 * (1 - (t - BLASEN_MS) / 220);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (dichtOk(l + x, oben + y, sicht)) zelle(s, l + x, oben + y, F.dunkelrot);
    }
    return true;
  }

  /** `o`: { to } mit Zone = { el, sel } — false, wenn nichts gezeigt werden kann (der Server wartet trotzdem). */
  root.ppFx103Furcht = (o) => {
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
      [[0, 'elem_dark', { rate: 0.8, volume: 0.35 }], [PUNKTE_MS, 'debuff', { rate: 0.9, volume: 0.4 }],
        [BLASEN_MS, 'jumpscare', { rate: 1.3, volume: 0.25 }], [BLASEN_MS + 80, 'negate', { rate: 0.9, volume: 0.35 }]]
        .forEach(([ms, name, opts]) => { if (ms <= 0) klang(name, opts); else s.zeitgeber.push(setTimeout(() => klang(name, opts), ms)); });
      s.sicher = setTimeout(() => aufraeumen(s), DAUER_MS + 1500);
      const raf = root.ppTaktRaf || root.requestAnimationFrame;
      let nr = -1;
      const schritt = () => {
        if (s.tot) return;
        const jetzt = performance.now(), nn = Math.floor(jetzt / TAKT);
        if (nn !== nr) {
          nr = nn;
          const t = jetzt - s.t0;
          try { s.g.clearRect(0, 0, s.W, s.Hh); if (t > DAUER_MS || !zeichne(s, t)) { aufraeumen(s); return; } }
          catch (err) { aufraeumen(s); return; }
        }
        raf(schritt);
      };
      schritt();
      return !s.tot;
    } catch (err) { return false; }
  };
  root.ppFx103Aktiv = () => !!(SH && !SH.tot);
})(window);
