// app-fx-93: Reverse Prism — Prismen schweben über allen getroffenen eigenen Zielen, die Strahlen der verschonten Ziele laufen im Regenbogen zum gewählten Ziel zusammen (Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Server (cards/effects/reverse-prism.js) schickt `play_reverse_prism` (Handler in app-board.jsx):
//   `{ all: [{ owner, heroIdx, zoneSlot }], chosen: { owner, heroIdx, zoneSlot }, ms }` — `zoneSlot` −1 = Heldenzone; `all` enthält auch das gewählte Ziel.
//   Ablauf (GESAMT_MS = 1050): 0–220 Prismen erscheinen über allen Zielen (Bayer-Dither, Schweben) · 200–560 jedes verschonte Ziel schickt einen Regenbogenstrahl zum gewählten (gestufte Linie, Kopf wandert)
//   · 640–760 Blitz am gewählten Prisma, harte Eckmarken in Orange/Rot um das gewählte Ziel, gedithertes Weiß-Gitter („unberührt") um die verschonten · 800–1050 Prismen lösen sich per Dither auf.
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der Zielreihe (`ppFxHeldPixel`, gerundet, mind. 2); jedes Prisma ist ein Sprite aus Zellen (21 × 19), Positionen rasten auf S, kein Drehen, kein Alpha
//  (Mischen nur als Bayer-Dither), eine fensterfüllende Leinwand, nur beim Bildwechsel gezeichnet.
//  Rückfall (Animationen aus, Retro, `__ppFx93Aus`, Ziele fehlen): `ppFx93Start` gibt false zurück — der Server wartet dieselbe Zeit.
//  Klänge (jeder Bildzeitpunkt hat einen): Erscheinen `reveal`, Strahlen `laser`, Blitz `ping` + `heavy_impact`, „unberührt" `negate`.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const GESAMT_MS = 1050;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rd = Math.round;
  const F = {
    weiss: '#ffffff', eis: '#e5f5fa', blau: '#b3d8f9', tief: '#89abdc', rand: '#405f8c', dunkel: '#3e3e51',
    regen: ['#ef2929', '#ff8b1a', '#f8ca21', '#5b9438', '#4e82cb'], gold: '#fbc86a', orange: '#ca874e', rot: '#ef2929',
  };
  let ST = null;

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) setTimeout(f, ms); else f();
  }
  function erlaubt() {
    return !(root.__ppFx93Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false);
  }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top }; };

  // ── Prisma-Sprite (Zellen): Dreieck mit senkrechter linker Kante, Spitze rechts (wie auf der Karte), Glas in Eis/Blau, Regenbogenstreifen im vorderen Drittel ──
  const PW = 21, PH = 19;
  const PRISMA = (() => {
    const grid = [];
    for (let y = 0; y < PH; y++) {
      const zeile = [];
      for (let x = 0; x < PW; x++) {
        const halb = 9 * (1 - x / (PW - 1));
        const d = Math.abs(y - 9);
        if (d > halb + 0.35) { zeile.push(null); continue; }
        const rand = d > halb - 0.9 || x === 0;
        let c;
        if (rand) c = (y < 9 ? F.rand : F.dunkel);
        else if (x > 13) c = F.regen[(y + 1) % 5];                         // Regenbogen am Ausgang
        else if (y < 8 && (x + y) % 6 === 1) c = F.weiss;                  // Glanzkante oben links
        else if (y < 9) c = (x + y) % 2 ? F.eis : F.blau;
        else c = (x + y) % 2 ? F.blau : F.tief;
        zeile.push(c);
      }
      grid.push(zeile);
    }
    return grid;
  })();

  /** Prisma zeichnen: Mitte (cx, cy) in Bildschirmpixeln, Zellgröße S; `sicht` 0…1 (Bayer-Dither), `blitz` färbt alles weiß. */
  function malePrisma(g, cx, cy, S, sicht, blitz) {
    if (sicht <= 0.01) return;
    const x0 = rd((cx - (PW * S) / 2) / S) * S, y0 = rd((cy - (PH * S) / 2) / S) * S;
    for (let y = 0; y < PH; y++) {
      for (let x = 0; x < PW; x++) {
        const c = PRISMA[y][x];
        if (!c) continue;
        if (sicht < 0.99 && (BAYER[y & 3][x & 3] + 0.5) / 16 > sicht) continue;
        g.fillStyle = blitz ? ((x + y) & 1 ? F.weiss : F.eis) : c;
        g.fillRect(x0 + x * S, y0 + y * S, S, S);
      }
    }
  }

  /** Gestufte Linie (Strahl) von (ax, ay) nach (bx, by) bis zum Anteil `bis` (0…1): Zellen auf dem Raster, Regenbogen quer zur Laufrichtung (5 Zellen breit). */
  function maleStrahl(g, S, ax, ay, bx, by, von, bis, t) {
    const dx = bx - ax, dy = by - ay, len = Math.max(1, Math.hypot(dx, dy));
    const n = Math.max(1, Math.ceil(len / S));
    const waagrecht = Math.abs(dx) >= Math.abs(dy);
    for (let i = Math.floor(von * n); i <= Math.floor(bis * n); i++) {
      const u = i / n, px = ax + dx * u, py = ay + dy * u;
      for (let b = 0; b < 5; b++) {
        const off = (b - 2) * S;
        const sx = rd((px + (waagrecht ? 0 : off)) / S) * S, sy = rd((py + (waagrecht ? off : 0)) / S) * S;
        if (((i + b + Math.floor(t / (TAKT * 2))) & 3) === 0) { g.fillStyle = F.weiss; } else g.fillStyle = F.regen[b];   // Funkeln: jede vierte Zelle weiß, wandert
        g.fillRect(sx, sy, S, S);
      }
    }
  }

  /** Eckmarken (harte L-Stücke) um ein Rechteck: Farbe `c`, Armlänge `arm` Zellen. */
  function maleEcken(g, S, r, c, arm) {
    const l = rd(r.l / S) * S, t = rd(r.t / S) * S, rr = rd((r.l + r.w) / S) * S - S, b = rd((r.t + r.h) / S) * S - S;
    g.fillStyle = c;
    for (let k = 0; k < arm; k++) {
      g.fillRect(l + k * S, t, S, S); g.fillRect(l, t + k * S, S, S);
      g.fillRect(rr - k * S, t, S, S); g.fillRect(rr, t + k * S, S, S);
      g.fillRect(l + k * S, b, S, S); g.fillRect(l, b - k * S, S, S);
      g.fillRect(rr - k * S, b, S, S); g.fillRect(rr, b - k * S, S, S);
    }
  }
  /** Gedithertes Gitter („unberührt"): jede zweite Zelle des Rahmens, wandert im Takt. */
  function maleSchild(g, S, r, c, takt) {
    const l = rd(r.l / S) * S, t = rd(r.t / S) * S, w = Math.max(2, rd(r.w / S)), h = Math.max(2, rd(r.h / S));
    g.fillStyle = c;
    for (let i = 0; i < w; i++) { if ((i + takt) & 1) continue; g.fillRect(l + i * S, t, S, S); g.fillRect(l + i * S, t + (h - 1) * S, S, S); }
    for (let j = 1; j < h - 1; j++) { if ((j + takt) & 1) continue; g.fillRect(l, t + j * S, S, S); g.fillRect(l + (w - 1) * S, t + j * S, S, S); }
  }

  function aufraeumen() {
    const s = ST;
    if (!s) return;
    ST = null;
    s.tot = true;
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
  }

  /** `o`: { all: [{ el, sel }], chosen: { el, sel } }. Gibt false zurück, wenn nichts gezeigt werden kann. */
  root.ppFx93Start = function (o) {
    try {
      if (!erlaubt() || !o || !o.chosen || !o.chosen.el || !o.all || o.all.length < 2) return false;
      if (ST) aufraeumen();
      const S = Math.max(2, rd(root.ppFxHeldPixel ? root.ppFxHeldPixel(o.chosen.el).px : 3));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const t0 = performance.now();
      const s = ST = { tot: false, o, cvs, g, W, Hh, S, t0, Z: new Map() };
      klang('reveal', { rate: 1.3, volume: 0.4 }, 0);
      klang('laser', { rate: 1.5, volume: 0.22 }, 200);
      klang('ping', { rate: 1.8, volume: 0.4 }, 640);
      klang('heavy_impact', { rate: 1.3, volume: 0.35 }, 650);
      klang('negate', { rate: 1.25, volume: 0.32 }, 720);
      s.sicher = setTimeout(() => aufraeumen(), GESAMT_MS + 1500);
      const raf = root.ppTaktRaf || root.requestAnimationFrame;
      let nr = -1;
      const schritt = () => {
        if (s.tot || ST !== s) return;
        const jetzt = performance.now(), nn = Math.floor(jetzt / TAKT);
        if (nn !== nr) { nr = nn; try { zeichne(s, jetzt - s.t0); } catch (err) { aufraeumen(); return; } }
        raf(schritt);
      };
      schritt();
      return true;
    } catch (err) { aufraeumen(); return false; }
  };
  root.ppFx93Aktiv = () => !!(ST && !ST.tot);

  function lage(s, z) {
    if (z.el && !z.el.isConnected && z.sel) { const el = document.querySelector(z.sel); if (el) z.el = el; }
    if (z.el && z.el.isConnected) { const m = mitte(z.el); if (m.w > 0) s.Z.set(z, m); }
    return s.Z.get(z) || null;
  }

  function zeichne(s, t) {
    const { g, S } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    if (t > GESAMT_MS) { aufraeumen(); return; }
    const gew = s.o.chosen;
    const alle = s.o.all.map(z => ({ z, m: lage(s, z) })).filter(e => e.m);
    const gm = lage(s, gew);
    if (!gm || alle.length < 2) { aufraeumen(); return; }
    const sicht = t < 220 ? t / 220 : t > 800 ? k01(1 - (t - 800) / 250) : 1;
    const schweb = (Math.floor(t / 133) & 1) ? 0 : S;                       // Schweben: wippt um eine Zelle
    const pos = (m) => ({ x: rd(m.x / S) * S, y: rd((m.y - m.h * 0.55) / S) * S - schweb });   // Prisma schwebt über der Zone
    const gp = pos(gm);

    // Strahlen der verschonten Ziele zum gewählten Prisma
    if (t >= 200 && t < 800) {
      const bis = k01((t - 200) / 360);
      const ein = t < 640 ? 0 : k01((t - 640) / 160);                       // Kopf ist angekommen: der Strahl zieht sich vom Start her zurück
      for (const { z, m } of alle) {
        if (z === gew || (z.owner === gew.owner && z.heroIdx === gew.heroIdx && z.zoneSlot === gew.zoneSlot)) continue;
        const p = pos(m);
        maleStrahl(g, S, p.x + (PW * S) * 0.3, p.y, gp.x - (PW * S) * 0.15, gp.y, ein, bis, t);
      }
    }

    // Prismen
    const blitz = t >= 640 && t < 720 && ((Math.floor(t / TAKT) & 1) === 0);
    for (const { z, m } of alle) {
      const istGew = (z.owner === gew.owner && z.heroIdx === gew.heroIdx && z.zoneSlot === gew.zoneSlot);
      const p = pos(m);
      malePrisma(g, p.x, p.y, S, sicht, istGew && blitz);
    }

    // Aufprall am gewählten Prisma: Pixel-Blitz
    const a = (t - 640) / 150;
    if (a >= 0 && a < 1) {
      const sx = gp.x, sy = gp.y, rr = (4 + a * 10) * S;
      for (let i = 0; i < 16; i++) {
        if ((i + Math.floor(a * 6)) & 1) continue;
        const w = (i / 16) * Math.PI * 2;
        g.fillStyle = i % 4 === 0 ? F.weiss : i % 4 === 1 ? F.eis : i % 4 === 2 ? F.gold : F.regen[i % 5];
        g.fillRect(rd((sx + Math.cos(w) * rr) / S) * S, rd((sy + Math.sin(w) * rr * 0.8) / S) * S, S * (a < 0.5 ? 2 : 1), S * (a < 0.5 ? 2 : 1));
      }
      g.fillStyle = F.weiss;
      for (let k = -4; k <= 4; k++) { g.fillRect(rd(sx / S) * S + k * S, rd(sy / S) * S, S, S); if (k) g.fillRect(rd(sx / S) * S, rd(sy / S) * S + k * S, S, S); }
    }

    // Wirkung auf den Zonen: gewählt = harte Eckmarken in Orange/Rot (blinkend), verschont = Gitter in Weiß
    if (t >= 640) {
      const takt = Math.floor(t / (TAKT * 2));
      for (const { z, m } of alle) {
        const istGew = (z.owner === gew.owner && z.heroIdx === gew.heroIdx && z.zoneSlot === gew.zoneSlot);
        if (istGew) maleEcken(g, S, m, (takt & 1) ? F.rot : F.orange, 3);
        else maleSchild(g, S, m, (takt & 1) ? F.weiss : F.eis, takt);
      }
    }
  }
})(window);
