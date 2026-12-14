// ═══════════════════════════════════════════════════════════════════
//  app-fx-100 — Echo, Child of the Salt Dunes   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignisse (Server → Client, siehe app-board.jsx); Zone = `{ owner, heroIdx, zoneSlot }` (zoneSlot −1 = Heldenzone):
//   • `play_echo_summon` `{ from, to, ms }` — Echos Kopie von außerhalb des Spiels. `from` = die getroffene Creature, `to` = die freie Zone, in der die Kopie landet.
//     Ablauf (GESAMT_MS = 1300; der Server wartet ECHO_MS, beschwört die Kopie, wartet den Rest):
//       0–500     drei Schallringe gehen von der getroffenen Creature aus (weiß → hell → wasser, per Dither verblassend)
//       250–800   ein Wellenzug (Kette kleiner Ringe, Kopf weiß, Schweif wasser) wandert in ganzen Zellen zur freien Zone
//       800 = ECHO_MS   dort hallt es nach: Blitz (gedithert), drei Schallringe nacheinander, Salzkörner, Eckmarken — die Kopie landet
//       800–1300  Nachhall klingt ab
//   • `play_echo_dampen` `{ owner, heroIdx }` — Echos Schadensminderung: ein Schallring zieht sich um den Helden zusammen und verklingt (480 ms, der Server wartet nicht).
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der Zielzone (`ppFxHeldPixel`, gerundet, mind. 2); alles rastet auf S, kein Drehen, kein Alpha (Mischen nur als Bayer-Dither),
//  harte Kanten, Farben aus der Palette. Rückfall (Animationen aus, Retro, `__ppFx100Aus`, keine Zonen): Start gibt false zurück — der Server wartet gleich lang.
//  Klänge an jedem Bildzeitpunkt (`zt`): Schall `pull_sparkle`, Wellenzug `elem_wind`, Landung `booster_glitter` + `pull_sparkle`, Negation der Kopie `negate`; Dämpfung `pull_sparkle` (tief).
// ═══════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const GESAMT_MS = 1300, ECHO_MS = 800, ZUG_START_MS = 250, ZUG_DAUER_MS = 550;
  const DAEMPF_MS = 480;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rd = Math.round;
  // Palettenfarben (data/palette.json; `anwenden.js` rastet Abweichungen ein)
  const F = { weiss: '#ffffff', hell: '#e5f5fa', wasser: '#b3e8f9', wasserDunkel: '#7bbeea', grauHell: '#b9b9b9' };
  let ST = null, DT = null;

  function klang(name, opts) { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } }
  function erlaubt() { return !(root.__ppFx100Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top }; };
  const dichtOk = (x, y, sicht) => sicht >= 0.99 || (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16 <= sicht;

  function aufraeumen(s) {
    if (!s) return;
    if (ST === s) ST = null;
    if (DT === s) DT = null;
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

  /** Schallring: Ellipse (Brett liegt schräg), Dicke in Zellen, per Dither verblassend. */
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

  function eckmarken(s, bm, a, dauer) {
    if (a < 0 || a > dauer) return;
    const { g, S } = s;
    const l = rd(bm.l / S), tt = rd(bm.t / S), r = rd((bm.l + bm.w) / S) - 1, b = rd((bm.t + bm.h) / S) - 1;
    const takt = Math.floor(a / (TAKT * 2));
    [[l, tt, 1, 1], [r, tt, -1, 1], [l, b, 1, -1], [r, b, -1, -1]].forEach(([x, y, sx, sy], j) => {
      g.fillStyle = (takt + j) & 1 ? F.weiss : F.wasser;
      for (let k = 0; k < 5; k++) { g.fillRect((x + sx * k) * S, y * S, S, S); g.fillRect(x * S, (y + sy * k) * S, S, S); }
    });
  }

  function koerner(s, cx, cy, a, anzahl, seed) {
    const { g, S } = s;
    for (let j = 0; j < anzahl; j++) {
      const ang = (j / anzahl) * Math.PI * 2 + seed, v = 0.05 + (j % 4) * 0.022;
      const x = cx + rd(Math.cos(ang) * v * a * 1.5), y = cy + rd(Math.sin(ang) * v * a * 0.85 + (a * a) / 9000);
      if (a > 360 && ((j + (a >> 5)) & 1)) continue;
      g.fillStyle = j % 3 === 0 ? F.weiss : j % 3 === 1 ? F.hell : F.wasser;
      const n = a < 160 ? 2 : 1;
      g.fillRect(x * S, y * S, n * S, n * S);
    }
  }

  // ───────────────────────── Beschwörung ─────────────────────────
  function zeichneEcho(s, t) {
    const von = lage(s.o.from), nach = lage(s.o.to);
    if (!nach) return false;
    const { g, S } = s;
    const nx = rd(nach.x / S), ny = rd(nach.y / S);
    // 1) Schallringe an der getroffenen Creature
    if (von) {
      const vx = rd(von.x / S), vy = rd(von.y / S);
      [[0, F.weiss], [120, F.hell], [240, F.wasser]].forEach(([start, farbe]) => {
        const a = t - start;
        if (a < 0 || a > 380) return;
        ring(s, vx, vy, 2 + rd(a / 30), a < 120 ? 2 : 1, farbe, 1 - a / 380);
      });
      // 2) Wellenzug von der Creature zur freien Zone
      for (let i = 0; i < 7; i++) {
        const p = k01((t - ZUG_START_MS) / ZUG_DAUER_MS - i * 0.07);
        if (p <= 0 || p >= 1 || t > ECHO_MS + 60) continue;
        const x = rd(vx + (nx - vx) * p), y = rd(vy + (ny - vy) * p - Math.sin(p * Math.PI) * 6);
        ring(s, x, y, 2 + (i > 3 ? 0 : 1), 1, i === 0 ? F.weiss : i < 3 ? F.hell : F.wasser, 1 - i * 0.1);
      }
    }
    // 3) Nachhall an der freien Zone
    const a = t - ECHO_MS;
    if (a >= 0) {
      if (a < 230) {                                                                           // Blitz über der Zone
        const l = rd(nach.l / S), tt = rd(nach.t / S), w = rd(nach.w / S), h = rd(nach.h / S);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (!dichtOk(l + x, tt + y, 0.85 * (1 - a / 230))) continue;
          g.fillStyle = a < 110 ? F.weiss : F.hell; g.fillRect((l + x) * S, (tt + y) * S, S, S);
        }
      }
      [[0, F.weiss], [140, F.hell], [280, F.wasser]].forEach(([start, farbe]) => {
        const b = a - start;
        if (b < 0 || b > 420) return;
        ring(s, nx, ny, 3 + rd(b / 26), b < 140 ? 2 : 1, farbe, 1 - b / 420);
      });
      koerner(s, nx, ny, a, 14, 0.4);
      eckmarken(s, nach, a, 520);
    }
    return true;
  }

  // ───────────────────────── Dämpfung ─────────────────────────
  function zeichneDaempfen(s, t) {
    const bm = lage(s.o.to);
    if (!bm) return false;
    const cx = rd(bm.x / s.S), cy = rd(bm.y / s.S);
    [[0, F.weiss], [100, F.hell], [200, F.wasser]].forEach(([start, farbe]) => {
      const a = t - start;
      if (a < 0 || a > 280) return;
      ring(s, cx, cy, 13 - rd(a / 28), 1, farbe, 1 - a / 280);                                 // zieht sich zusammen: der Schlag verhallt
    });
    eckmarken(s, bm, t, 240);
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

  /** `o`: { from, to } mit Zone = { el, sel } — false, wenn nichts gezeigt werden kann (der Server wartet trotzdem). */
  root.ppFx100Echo = (o) => {
    if (!o) return false;
    if (ST) aufraeumen(ST);
    ST = starte(o, GESAMT_MS, zeichneEcho, [
      [0, 'pull_sparkle', { rate: 0.9, volume: 0.3 }],
      [ZUG_START_MS, 'elem_wind', { rate: 1.3, volume: 0.25 }],
      [ECHO_MS, 'booster_glitter', { volume: 0.35 }],
      [ECHO_MS, 'pull_sparkle', { rate: 1.4, volume: 0.3 }],
      [ECHO_MS + 150, 'negate', { volume: 0.25 }],
    ]);
    return !!(ST && !ST.tot);
  };
  /** `o`: { to } — Zone des Helden. */
  root.ppFx100Daempfen = (o) => {
    if (!o) return false;
    if (DT) aufraeumen(DT);
    DT = starte(o, DAEMPF_MS, zeichneDaempfen, [[0, 'pull_sparkle', { rate: 0.7, volume: 0.2 }]]);
    return !!(DT && !DT.tot);
  };
  root.ppFx100Aktiv = () => !!((ST && !ST.tot) || (DT && !DT.tot));
})(window);
