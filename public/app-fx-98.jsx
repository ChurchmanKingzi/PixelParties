// ═══════════════════════════════════════════════════════════════════
//  app-fx-98 — Salt Shark: Biss  ·  Salt Worm: Salz-Heilung   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignisse (Server → Client, siehe app-board.jsx):
//   • `play_salt_shark_bite` `{ from, to }` — `{ owner, heroIdx, zoneSlot }` (zoneSlot −1 = Heldenzone). Die Flosse des Hais (Idle-Sheet
//     `data/creature-animations/salt-shark.png`) schneidet vom Hai zum Ziel, taucht ab, ein Haimaul steigt auf, öffnet sich und SCHNAPPT zu.
//  Ablauf Biss (GESAMT_MS_BISS = 1300):
//    0–560     Flosse gleitet in ganzen Zellen vom Hai zum Ziel, hinter ihr Kielwasser (gestrichelt, per Dither verblassend)
//    560–680   Flosse taucht ab (Wasserring); 640–780 Ober-/Unterkiefer steigen auf und öffnen sich
//    780–860   weit offen, zittert; 860 = BISS_MS: ZUSCHNAPPEN (Zähne greifen ineinander) — hier fällt der Schaden (= BISS_NACH_MS im Skript)
//    860–1040  Kiefer halten zu, Blut-/Wassertropfen spritzen; 1040–1300 Kiefer sinken ab und lösen sich per Dither auf
//   • `play_salt_worm_heal` `{ to }` — Salzkristalle regnen auf den Wurm, die Heilung blitzt auf (Salz-Ring, grüne Plus-Zeichen, Eckmarken).
//  Ablauf Heilung (GESAMT_MS_SALZ = 1200): 0–500 Kristalle fallen und zerstieben beim Aufprall; 520 = HEIL_MS: Blitz + Plus-Zeichen steigen; bis 1200 Ausklang.
//  Der Server wartet dieselben Zeiten (ANIM_MS / BISS_NACH_MS / HEIL_NACH_MS in salt-shark.js bzw. salt-worm.js) — bei Änderung gemeinsam anpassen.
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der Zielreihe (`ppFxHeldPixel`, gerundet, mind. 2); alles rastet auf S, kein Drehen, kein Alpha
//  (Mischen nur als Bayer-Dither). Rückfall (Animationen aus, Retro, `__ppFx98Aus`, Zonen oder Sheet fehlen): Start gibt false zurück — der Server wartet gleich lang.
//  Klänge an jedem Bildzeitpunkt (`klang`/`zt`): Flosse `booster_card_whoosh`, Abtauchen `elem_water`, Zuschnappen `slash` + `heavy_impact` + `pull_crack`, Spritzer `damage`;
//  Salz `pull_sparkle` ×3, Heilung `heal` + `booster_glitter`.
// ═══════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const GESAMT_MS_BISS = 1300, FLOSSE_MS = 560, TAUCH_MS = 680, OFFEN_MS = 780, BISS_MS = 860, HALT_MS = 1040;
  const GESAMT_MS_SALZ = 1200, HEIL_MS = 520;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rd = Math.round;
  const SHEET = '/data/creature-animations/salt-shark.png';
  const FW = 51, FH = 18, FRAMES = 82, FRAME_MS = 40, WASSER_Y = 14;   // WASSER_Y: Zeile der Wasserlinie im Frame
  // Palettenfarben (data/palette.json; `anwenden.js` rastet Abweichungen ein)
  const F = {
    schwarz: '#000000', weiss: '#ffffff', hell: '#e5f5fa', wasser: '#b3e8f9', wasserDunkel: '#7bbeea',
    grau: '#929292', grauHell: '#b9b9b9', grauDunkel: '#535353', rot: '#e92f38', rotDunkel: '#780014',
    gruen: '#3ddc57', gruenDunkel: '#167927',
  };
  let ST = null;
  let bild = null, bildFertig = false, bildLaedt = false;

  function klang(name, opts) { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } }
  function erlaubt() { return !(root.__ppFx98Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top }; };

  function ladeBild() {
    if (bildLaedt) return;
    bildLaedt = true;
    const im = new Image();
    im.onload = () => { bild = im; bildFertig = true; };
    im.onerror = () => { bildLaedt = false; };
    im.src = SHEET;
  }
  if (typeof window !== 'undefined') (root.requestIdleCallback || ((f) => setTimeout(f, 1500)))(ladeBild, { timeout: 4000 });

  function aufraeumen() {
    const s = ST;
    if (!s) return;
    ST = null;
    s.tot = true;
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    (s.zeitgeber || []).forEach((h) => { try { clearTimeout(h); } catch (e) { /* weg */ } });
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
  }

  const rect = (g, S, cx, cy, w, h, c) => { g.fillStyle = c; g.fillRect(cx * S, cy * S, w * S, h * S); };
  /** Bayer-Dither: true, wenn Zelle (x, y) bei Sichtbarkeit `sicht` (0–1) gezeichnet wird. */
  const dichtOk = (x, y, sicht) => sicht >= 0.99 || (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16 <= sicht;

  function lage(s, z) {
    if (!z) return null;
    if (z.el && !z.el.isConnected && z.sel) { const el = document.querySelector(z.sel); if (el) z.el = el; }
    if (z.el && z.el.isConnected) { const m = mitte(z.el); if (m.w > 0) z.bm = m; }
    return z.bm || null;
  }

  // ───────────────────────── gemeinsamer Start ─────────────────────────
  function starte(art, o, gesamt, planKlang, zeichne) {
    try {
      if (!erlaubt() || !o || !o.to || !o.to.el) return false;
      if (art === 'biss') { ladeBild(); if (!bildFertig) return false; }
      if (ST) aufraeumen();
      const S = Math.max(2, rd(root.ppFxHeldPixel ? root.ppFxHeldPixel(o.to.el).px : 3));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = ST = { tot: false, o, cvs, g, W, Hh, S, t0: performance.now(), zeitgeber: [] };
      planKlang((ms, name, opts) => { if (ms <= 0) klang(name, opts); else s.zeitgeber.push(setTimeout(() => klang(name, opts), ms)); });
      s.sicher = setTimeout(() => aufraeumen(), gesamt + 1500);
      const raf = root.ppTaktRaf || root.requestAnimationFrame;
      let nr = -1;
      const schritt = () => {
        if (s.tot || ST !== s) return;
        const jetzt = performance.now(), nn = Math.floor(jetzt / TAKT);
        if (nn !== nr) {
          nr = nn;
          const t = jetzt - s.t0;
          try { s.g.clearRect(0, 0, s.W, s.Hh); if (t > gesamt) { aufraeumen(); return; } if (!zeichne(s, t)) { aufraeumen(); return; } }
          catch (err) { aufraeumen(); return; }
        }
        raf(schritt);
      };
      schritt();
      return true;
    } catch (err) { aufraeumen(); return false; }
  }

  // ───────────────────────── Biss ─────────────────────────
  /** Ein Kiefer: oben = true → Zähne zeigen nach unten; `cy` ist die Zeile der Zahnspitzen, der Kiefer wächst von dort vom Maul weg. Maße in Zellen. */
  function maleKiefer(g, S, cx, cy, oben, sicht) {
    const d = oben ? -1 : 1;
    const zelle = (x, y0, w, h, c) => {           // y0 = Abstand von der Zahnspitzen-Zeile (wächst vom Maul weg)
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const gx = cx + x + i, gy = cy + d * (y0 + j);
        if (!dichtOk(gx, gy, sicht)) continue;
        g.fillStyle = c; g.fillRect(gx * S, gy * S, S, S);
      }
    };
    // Zähne (Spitze bei y0 = 0), vier Zeilen hoch, Fangzahn-Form: 1-1-3-3 von der Spitze zur Wurzel; unten gegen die oberen versetzt
    const zentren = oben ? [-12, -8, -4, 0, 4, 8, 12] : [-10, -6, -2, 2, 6, 10];
    zentren.forEach((zx) => {
      zelle(zx - 1, 3, 3, 1, F.weiss); zelle(zx - 1, 2, 3, 1, F.weiss); zelle(zx, 1, 1, 1, F.hell); zelle(zx, 0, 1, 1, F.weiss);
    });
    // Zahnfleisch (rot, dunkle Kante zum Kopf)
    zelle(-14, 4, 29, 3, F.rot); zelle(-14, 4, 29, 1, F.rotDunkel);
    // Kopf: Zeilen werden nach außen schmaler (runde Schnauze), schwarzer Rand, Licht oben / Schatten unten
    zelle(-15, 7, 31, 1, F.schwarz);
    [31, 29, 27, 23].forEach((w, r) => {
      const x0 = -((w - 1) >> 1) - 0, y0 = 8 + r;
      zelle(x0 - 1, y0, 1, 1, F.schwarz); zelle(x0 + w, y0, 1, 1, F.schwarz);
      zelle(x0, y0, w, 1, r === 0 ? F.grauHell : r === 3 ? F.grauDunkel : F.grau);
    });
    zelle(-12, 12, 25, 1, F.schwarz);
    // Auge im Oberkiefer: roter Rhombus wie auf dem Kartenbild
    if (oben) { zelle(9, 8, 3, 3, F.schwarz); zelle(10, 9, 1, 1, F.rot); }
  }

  function maleWasserRing(g, S, cx, cy, a, sicht) {
    if (a < 0 || a > 520) return;
    for (let r = 0; r < 2; r++) {
      const aa = a - r * 120; if (aa < 0) continue;
      const rr = 3 + rd(aa / 26);
      for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) {
        const dd = Math.hypot(x, y * 0.55);
        if (dd > rr || dd < rr - 1.4) continue;
        if (!dichtOk(cx + x, cy + y, sicht * (1 - aa / 520))) continue;
        g.fillStyle = r ? F.wasser : F.hell; g.fillRect((cx + x) * S, (cy + y) * S, S, S);
      }
    }
  }

  function maleSpritzer(g, S, cx, cy, a) {
    if (a < 0 || a > 460) return;
    for (let j = 0; j < 14; j++) {
      const ang = (j / 14) * Math.PI * 2 + 0.3, v = 0.075 + (j % 3) * 0.03;
      const x = cx + rd(Math.cos(ang) * v * a * 1.2), y = cy + rd(Math.sin(ang) * v * a * 0.8 + (a * a) / 5200);
      if (a > 280 && ((j + (a >> 5)) & 1)) continue;
      g.fillStyle = j % 3 === 0 ? F.rot : j % 3 === 1 ? F.weiss : F.wasser;
      const n = a < 160 ? 2 : 1;
      g.fillRect(x * S, y * S, n * S, n * S);
    }
  }

  function zeichneBiss(s, t) {
    const { g, S } = s;
    const bm = lage(s, s.o.to);
    if (!bm) return false;
    const von = lage(s, s.o.from);
    const cx = rd(bm.x / S), cy = rd(bm.y / S);
    const sx = von ? rd(von.x / S) : cx - 60, sy = von ? rd(von.y / S) : cy;
    const links = cx <= sx;                       // Sprite schwimmt von Haus aus nach links (Flosse vorn, Kielwasser rechts)
    const frame = Math.floor(t / FRAME_MS) % FRAMES;
    // n = sichtbare Zeilen von oben; voll: ganzer Frame auf der Wasserlinie, sonst taucht die Flosse ab (Wasserlinie bleibt, die Spitze sinkt)
    const flosse = (px, py, n) => {
      const vis = n >= FH ? FH : Math.max(1, n), bx = px - rd(FW / 2), by = n >= FH ? py - WASSER_Y : py - vis;
      g.save();
      if (!links) { g.translate((2 * bx + FW) * S, 0); g.scale(-1, 1); }
      g.drawImage(bild, frame * FW, 0, FW, vis, bx * S, by * S, FW * S, vis * S);
      g.restore();
    };
    const pos = (u) => { const e = u * u * (3 - 2 * u); return { x: rd(sx + (cx - sx) * e), y: rd(sy + (cy - sy) * e) }; };

    if (t < TAUCH_MS) {
      const u = k01(t / FLOSSE_MS), p = pos(u);
      // Kielwasser: kurze helle Striche an früheren Positionen (älter = dünner per Dither)
      for (let k = 1; k <= 9; k++) {
        const uk = u - k * 0.045; if (uk < 0) break;
        const q = pos(uk), alt = k / 9;
        for (let i = 0; i < 3; i++) {
          const gx = q.x + (links ? 1 : -1) * (rd(FW / 2) - 6) + (links ? i : -i), gy = q.y + 1;
          if (!dichtOk(gx, gy, 1 - alt * 0.9)) continue;
          g.fillStyle = k < 4 ? F.hell : F.wasser; g.fillRect(gx * S, gy * S, S, S);
        }
        if (k % 2 === 0) {
          const gx2 = q.x + (links ? 1 : -1) * (rd(FW / 2) - 9) , gy2 = q.y - 1 + (k & 2 ? 0 : 3);
          if (dichtOk(gx2, gy2, 1 - alt)) { g.fillStyle = F.wasser; g.fillRect(gx2 * S, gy2 * S, 2 * S, S); }
        }
      }
      if (t < FLOSSE_MS) flosse(p.x, p.y, FH);
      else { const n = rd(WASSER_Y * (1 - k01((t - FLOSSE_MS) / (TAUCH_MS - FLOSSE_MS)))); if (n > 0) flosse(cx, cy, n); }
    }
    maleWasserRing(g, S, cx, cy + 1, t - FLOSSE_MS, 1);

    // Maul
    if (t >= 640) {
      let gap, shift = 0, sicht = 1, zittern = 0;
      if (t < OFFEN_MS) gap = 3 + rd(((t - 640) / (OFFEN_MS - 640)) * 11);
      else if (t < BISS_MS - 33) { gap = 14; zittern = ((Math.floor(t / (TAKT * 2)) & 1) ? 1 : -1); }
      else if (t < BISS_MS) gap = 6;
      else { gap = -2; }
      if (t >= HALT_MS) { const u = k01((t - HALT_MS) / (GESAMT_MS_BISS - HALT_MS)); shift = rd(u * 14); sicht = 1 - u * 0.95; }
      if (t >= BISS_MS && t < BISS_MS + 120) zittern = (Math.floor(t / TAKT) & 1) ? 2 : -2;
      const mx = cx + zittern;
      const oz = cy + shift - rd(gap / 2);        // Zeile der oberen Zahnspitzen
      maleKiefer(g, S, mx, oz, true, sicht);
      maleKiefer(g, S, mx, oz + gap + 1, false, sicht);   // gap = −2: untere Spitzen eine Zeile ÜBER den oberen → die Zähne greifen ineinander
    }
    maleSpritzer(g, S, cx, cy, t - BISS_MS);
    return true;
  }

  // ───────────────────────── Salz-Heilung ─────────────────────────
  const KRISTALLE = (() => {
    const a = []; let r = 7;
    for (let i = 0; i < 26; i++) { r = (r * 73 + 19) % 101; const x = (r % 25) - 12; r = (r * 53 + 7) % 97; a.push({ x, start: (i * 8) % 200, fall: 220 + (r % 100), hoch: 14 + (r % 18), dy: (r % 9) - 4 }); }
    return a;
  })();

  function maleKristall(g, S, x, y) {
    g.fillStyle = F.grauDunkel; g.fillRect((x - 1) * S, (y - 1) * S, 6 * S, 6 * S);
    g.fillStyle = F.weiss; g.fillRect(x * S, y * S, 4 * S, 4 * S);
    g.fillStyle = F.wasser; g.fillRect((x + 2) * S, (y + 3) * S, 2 * S, S); g.fillRect((x + 3) * S, (y + 1) * S, S, 3 * S);
    g.fillStyle = F.hell; g.fillRect((x + 1) * S, (y + 1) * S, S, S);
  }
  function malePlus(g, S, x, y, c, c2) {
    g.fillStyle = F.schwarz; g.fillRect((x - 1) * S, (y - 4) * S, 4 * S, 9 * S); g.fillRect((x - 4) * S, (y - 1) * S, 10 * S, 4 * S);
    g.fillStyle = c; g.fillRect(x * S, (y - 3) * S, 2 * S, 7 * S); g.fillRect((x - 3) * S, y * S, 8 * S, 2 * S);
    g.fillStyle = c2; g.fillRect(x * S, y * S, 2 * S, 2 * S);
  }

  function zeichneSalz(s, t) {
    const { g, S } = s;
    const bm = lage(s, s.o.to);
    if (!bm) return false;
    const cx = rd(bm.x / S), cy = rd(bm.y / S);
    const halbH = rd(bm.h / S / 2);
    const takt = Math.floor(t / (TAKT * 2));
    // Kristallregen
    KRISTALLE.forEach((k, i) => {
      const a = t - k.start; if (a < 0) return;
      const u = a / k.fall;
      const ziel = cy + k.dy - 2;
      if (u < 1) {
        const y = rd(ziel - k.hoch - 6 + (k.hoch + 6) * u * u);
        const x = cx + k.x + (((i & 1) ? 1 : -1) * rd((1 - u) * 2));
        maleKristall(g, S, x, y);
      } else if (a < k.fall + 150) {          // Zerstieben: vier Körnchen + Kreuz
        const w = (a - k.fall) / 150, x = cx + k.x, y = ziel;
        g.fillStyle = F.weiss;
        [[-1, -1], [2, -1], [-1, 2], [2, 2]].forEach(([dx, dy]) => g.fillRect((x + rd(dx * (1 + w * 3))) * S, (y + rd(dy * (1 + w * 2))) * S, S, S));
        if (w < 0.5) { g.fillStyle = F.hell; g.fillRect(x * S, (y - 1) * S, S, 3 * S); g.fillRect((x - 1) * S, y * S, 3 * S, S); }
      }
    });
    // Heil-Blitz: Salz-Ring (gedithert), steigende Plus-Zeichen, Eckmarken
    const a = t - HEIL_MS;
    if (a >= 0) {
      // Lichtsäule: steigt aus dem Wurm (gedithert, wechselt Hell/Grün), kurz und kräftig
      if (a < 420) {
        const hSaeule = rd(34 * Math.min(1, a / 160)), sichtS = a < 260 ? 0.7 : 0.7 * (1 - (a - 260) / 160);
        for (let y = 0; y < hSaeule; y++) for (let x = -9; x <= 9; x++) {
          const rand = Math.abs(x) > 6;
          if (!dichtOk(cx + x, cy + halbH - y, rand ? sichtS * 0.5 : sichtS)) continue;
          g.fillStyle = rand ? F.gruen : (y + takt) & 4 ? F.hell : F.weiss; g.fillRect((cx + x) * S, (cy + halbH - y) * S, S, S);
        }
      }
      if (a < 360) {
        const rr = 5 + rd(a / 14), dicke = a < 120 ? 4 : 2, dich = 1 - a / 360;
        for (let y = -rr; y <= rr; y++) for (let x = -rr * 2; x <= rr * 2; x++) {
          const dd = Math.hypot(x / 2, y * 0.8);
          if (dd > rr || dd < rr - dicke) continue;
          if (!dichtOk(cx + x, cy + y, dich)) continue;
          g.fillStyle = a < 100 ? F.weiss : F.hell; g.fillRect((cx + x) * S, (cy + y) * S, S, S);
        }
      }
      // volle Heilung: kurzes dithered Aufleuchten des ganzen Zielfelds
      if (a < 160) {
        const l = rd(bm.l / S), tt = rd(bm.t / S), w = rd(bm.w / S), h = rd(bm.h / S);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (!dichtOk(l + x, tt + y, 0.7 * (1 - a / 160))) continue;
          g.fillStyle = a < 80 ? F.gruen : F.hell; g.fillRect((l + x) * S, (tt + y) * S, S, S);
        }
      }
      for (let j = 0; j < 5; j++) {
        const sj = j * 60, aj = a - sj; if (aj < 0 || aj > 620) continue;
        const px = cx + [-9, 7, -2, 11, -13][j], py = cy + halbH - 6 - rd(aj / 20);
        const sicht = aj > 440 ? 1 - (aj - 440) / 180 : 1;
        if (!dichtOk(px, py, sicht)) continue;
        malePlus(g, S, px, py, (takt + j) & 1 ? F.gruen : F.gruenDunkel, F.hell);
      }
      if (a < 640) {
        const l = rd(bm.l / S), tt = rd(bm.t / S), r = rd((bm.l + bm.w) / S) - 1, b = rd((bm.t + bm.h) / S) - 1;
        [[l, tt, 1, 1], [r, tt, -1, 1], [l, b, 1, -1], [r, b, -1, -1]].forEach(([x, y, sx, sy], j) => {
          g.fillStyle = (takt + j) & 1 ? F.gruen : F.hell;
          for (let k = 0; k < 6; k++) { g.fillRect((x + sx * k) * S, y * S, S, S); g.fillRect(x * S, (y + sy * k) * S, S, S); }
        });
      }
    }
    return true;
  }

  // ───────────────────────── öffentliche Schnittstelle ─────────────────────────
  /** `o`: { from: { el, sel }, to: { el, sel } } — false, wenn nichts gezeigt werden kann (der Server wartet trotzdem). */
  root.ppFx98Biss = function (o) {
    return starte('biss', o, GESAMT_MS_BISS, (zt) => {
      zt(0, 'booster_card_whoosh', { rate: 0.6, volume: 0.3 });
      zt(FLOSSE_MS, 'elem_water', { rate: 1.3, volume: 0.35 });
      zt(OFFEN_MS - 80, 'pull_crack', { rate: 0.8, volume: 0.3 });
      zt(BISS_MS, 'slash', { rate: 0.7, volume: 0.5 });
      zt(BISS_MS, 'heavy_impact', { rate: 1.3, volume: 0.5 });
      zt(BISS_MS + 40, 'pull_crack', { rate: 1.9, volume: 0.35 });
      zt(BISS_MS + 60, 'damage', { rate: 0.9, volume: 0.35 });
      zt(HALT_MS, 'elem_water', { rate: 0.9, volume: 0.25 });
    }, zeichneBiss);
  };
  /** `o`: { to: { el, sel } } */
  root.ppFx98Salz = function (o) {
    return starte('salz', o, GESAMT_MS_SALZ, (zt) => {
      zt(120, 'pull_sparkle', { rate: 1.5, volume: 0.25 });
      zt(260, 'pull_sparkle', { rate: 1.75, volume: 0.25 });
      zt(400, 'pull_sparkle', { rate: 2.0, volume: 0.25 });
      zt(HEIL_MS, 'heal', { volume: 0.7 });
      zt(HEIL_MS + 60, 'booster_glitter', { volume: 0.3 });
    }, zeichneSalz);
  };
  root.ppFx98Aktiv = () => !!(ST && !ST.tot);
})(window);
