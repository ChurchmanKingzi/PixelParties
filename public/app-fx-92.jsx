// app-fx-92: Taunting Elephant — kleine Stampede: die Idle-Figuren aller mitgezählten Creatures stürmen auf das Ziel zu, der Aufprall trifft, dann traben sie zurück (Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Server (cards/effects/taunting-elephant.js) schickt `play_stampede` (Handler in app-board.jsx):
//   `{ runners: [{ owner, heroIdx, zoneSlot, name }], target: { owner, heroIdx, zoneSlot }, hitMs, backMs }` — `zoneSlot` -1 = Heldenzone.
//   • Jede Creature mit Figur auf dem Brett löst sich von ihrem Platz (die echte Figur wird verborgen, ihr Platz bleibt leer), rennt versetzt (gestaffelter Start, wachsendes Tempo,
//     Hopser im Schritt, Staubspur) zu einer Gasse vor dem Ziel und kommt dort im Aufprall (`hitMs`) an. Aufprall: Pixel-Blitz (harte Quadrate in Weiß/Gold/Orange) und Staubwolke.
//   • Danach traben alle in `backMs` zurück; sobald eine zu Hause ist, wird ihre echte Figur wieder freigegeben (im selben Bild, nahtlos).
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der Zielreihe (`ppFxHeldPixel`, gerundet, mind. 2); jede Figur in ihrem Brett-Maßstab (Breite des `.hero-idle-canvas` ÷ Frame-Breite, beim Laufen mit dem
//  Reihenverhältnis mitgeführt, auf 1/8 gerundet — wie app-fx-91). Positionen rasten auf S, kein Drehen, kein Alpha; eine fensterfüllende Leinwand, nur beim Bildwechsel gezeichnet.
//  Rückfall (Animationen aus, Retro, `__ppFx92Aus`, keine Figur/Ziel): `ppFx92Start` gibt false zurück — der Server wartet dieselbe Zeit, der Schaden fällt trotzdem im Aufprall.
//  Klänge (jeder Bildzeitpunkt hat einen): Aufbruch `attack_ram` (tief), Hufschläge `placement` (tief, dreimal im Lauf), Aufprall `heavy_impact` (tief), Rücktrab `placement` (zweimal).
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const MAX_LAEUFER = 16;                 // mehr Figuren gleichzeitig kosten auf schwachen Geräten zu viel; der Rest bleibt stehen
  const START_ABSTAND_MS = 38, START_MAX_MS = 260;
  const SCHRITT_MS = 66;                  // ein Hopser-Bild / ein Staubstoß
  const HOPS = [0, 1, 2, 1];
  const PAUSE_MS = 150;                   // Verschnaufen nach dem Aufprall, bevor der Rücktrab beginnt
  const C = { weiss: '#ffffff', hell: '#fffbd2', gold: '#fbc86a', orange: '#ca874e', braun: '#9d612f', sand: ['#d1a148', '#b29466', '#ebdcc1'] };
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rd = Math.round;
  const hash = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822507); n = Math.imul(n ^ (n >>> 13), 3266489909); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  let ST = null;

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) setTimeout(f, ms); else f();
  }
  function erlaubt() {
    return !(root.__ppFx92Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false || !root.HeroIdleAnims);
  }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };

  /** Platzierung eines Sheets wie in `HeroIdleSprite` (siehe app-fx-91). */
  function platzierung(e) {
    const meta = e.meta, kern = e.kern || {}, fw = meta.frameWidth, fh = meta.frameHeight;
    const zahl = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
    const x0 = kern.x0 != null ? kern.x0 : 0, x1 = kern.x1 != null ? kern.x1 : fw;
    return {
      img: e.img, fw, fh, frames: Math.max(1, meta.frames | 0), ms: Math.max(16, Number(meta.frameMs) || 90), vert: meta.layout === 'vertical',
      mitteX: zahl(meta.anchorX) ?? zahl(meta.faceX) ?? zahl(kern.kopfX) ?? (x0 + Math.max(1, x1 - x0) / 2),
      fussY: zahl(meta.footY) ?? (kern.y1 != null ? kern.y1 : fh),
    };
  }
  function maleFrame(g, E, frame, fx, fy, P) {
    const sx = E.vert ? 0 : frame * E.fw, sy = E.vert ? frame * E.fh : 0;
    g.drawImage(E.img, sx, sy, E.fw, E.fh, rd(fx - E.mitteX * P), rd(fy - E.fussY * P), Math.max(1, rd(E.fw * P)), Math.max(1, rd(E.fh * P)));
  }

  function freigeben(r) {
    try {
      if (r.platz && r.platz._ppStampede) {
        r.platz._ppStampede = false;
        if (r.platz.isConnected && r.platz.style.visibility === 'hidden') r.platz.style.visibility = '';
      }
    } catch (e) { /* weg */ }
  }
  function aufraeumen() {
    const s = ST;
    if (!s) return;
    ST = null;
    s.tot = true;
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
    for (const r of s.laeufer) freigeben(r);
  }

  /**
   * Stampede beginnen. `o`: { runners: [{ el, sel, name }], tgtEl, tgtSel, hitMs, backMs }.
   * Gibt false zurück, wenn nichts gezeigt werden kann (Rückfall: der Server wartet trotzdem).
   */
  root.ppFx92Start = function (o) {
    try {
      if (!erlaubt() || !o || !o.tgtEl || !o.runners || !o.runners.length) return false;
      if (ST) aufraeumen();
      const HA = root.HeroIdleAnims;
      const hitMs = Math.max(400, Number(o.hitMs) || 820), backMs = Math.max(300, Number(o.backMs) || 560);
      const ptZiel = root.ppFxHeldPixel ? root.ppFxHeldPixel(o.tgtEl).px : 3;
      const S = Math.max(2, rd(ptZiel));
      const laeufer = [];
      for (const q of o.runners) {
        if (laeufer.length >= MAX_LAEUFER) break;
        const el = q.el;
        if (!el || !el.isConnected) continue;
        const platz = el._ppFigurPlatz;
        const eintrag = (platz && platz._ppEintrag && platz._ppEintrag.img && platz._ppEintrag.meta) ? platz._ppEintrag : null;
        const cv = platz && platz.isConnected ? platz.querySelector('canvas.hero-idle-canvas') : null;
        const rc = cv ? cv.getBoundingClientRect() : null;
        if (!eintrag || !rc || !(rc.width > 0) || platz.style.display === 'none') continue;
        const E = platzierung(eintrag);
        const P0 = rc.width / E.fw;
        const zm = mitte(el);
        const fuss = { x: rc.left + E.mitteX * P0, y: rc.top + E.fussY * P0 };
        const phZeile = root.ppFxHeldPixel ? root.ppFxHeldPixel(el).px : ptZiel;
        laeufer.push({
          q, el, sel: q.sel, platz, E, P0, P1: P0 * (ptZiel / Math.max(0.5, phZeile)),
          off: { x: fuss.x - zm.x, y: fuss.y - zm.y },       // Fußpunkt relativ zur Zonenmitte (folgt dem Brett, falls es sich bewegt)
          f0: platz._ppFrame | 0, zm,
        });
      }
      if (!laeufer.length) return false;
      // Reihenfolge: von links nach rechts (Gassen vor dem Ziel), dann gestaffelter Start
      laeufer.sort((a, b) => a.zm.x - b.zm.x);
      const n = laeufer.length, Z0 = mitte(o.tgtEl);
      const abstand = Math.max(7 * S, Math.min(15 * S, (Z0.w * 1.3) / Math.max(1, n)));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const t0 = performance.now();
      const s = ST = { tot: false, o, cvs, g, W, Hh, S, n, laeufer, tgtEl: o.tgtEl, tgtSel: o.tgtSel, Z: Z0, t0, hitMs, backMs, schlag: t0 + hitMs, klein: false };
      try { s.klein = !!(root.matchMedia && root.matchMedia('(pointer: coarse) and (max-height: 600px)').matches); } catch (e) { /* groß */ }
      laeufer.forEach((r, i) => {
        const d = Math.min(START_MAX_MS, i * START_ABSTAND_MS) + hash(i * 7 + 3) * 50;
        r.tStart = t0 + d;
        r.tAn = t0 + hitMs - hash(i * 11 + 5) * 90;             // Ankunft knapp vor dem Aufprall, nicht alle im selben Bild
        r.tZu = t0 + hitMs + PAUSE_MS + hash(i * 5 + 1) * 60;
        r.tHeim = r.tZu + backMs - hash(i * 3 + 9) * 60;
        // Gasse vor dem Ziel: nebeneinander, leicht gestaffelt in der Tiefe (alles auf der Rasterzelle)
        const lx = (i - (n - 1) / 2) * abstand, ly = ((i % 3) - 1) * 3 * S + 3 * S;
        r.lane = { x: lx, y: ly };
        r.tot = false;
      });
      // Klänge
      klang('attack_ram', { rate: 0.65, volume: 0.42 }, 0);
      [0.3, 0.52, 0.74].forEach((a, k) => klang('placement', { rate: 0.55 - k * 0.04, volume: 0.34 }, hitMs * a));
      klang('heavy_impact', { rate: 0.62, volume: 0.95 }, hitMs);
      klang('placement', { rate: 0.8, volume: 0.28 }, hitMs + PAUSE_MS + 180);
      klang('placement', { rate: 0.75, volume: 0.26 }, hitMs + PAUSE_MS + 380);
      s.sicher = setTimeout(() => aufraeumen(), hitMs + PAUSE_MS + backMs + 2500);
      const raf = root.ppTaktRaf || root.requestAnimationFrame;
      let nr = -1;
      const schritt = () => {
        if (s.tot || ST !== s) return;
        const jetzt = performance.now(), nn = Math.floor(jetzt / TAKT);
        if (nn !== nr) { nr = nn; try { zeichne(s, jetzt); } catch (err) { aufraeumen(); return; } }
        raf(schritt);
      };
      schritt();
      return true;
    } catch (err) { aufraeumen(); return false; }
  };
  root.ppFx92Aktiv = () => !!(ST && !ST.tot);

  function zielMitte(s) {
    if (s.tgtEl && !s.tgtEl.isConnected && s.tgtSel) { const el = document.querySelector(s.tgtSel); if (el) s.tgtEl = el; }
    if (s.tgtEl && s.tgtEl.isConnected) { const z = mitte(s.tgtEl); if (z.w > 0) s.Z = z; }
    return s.Z;
  }
  function heimMitte(r) {
    if (!r.el.isConnected && r.sel) { const el = document.querySelector(r.sel); if (el) r.el = el; }
    if (r.el.isConnected) { const z = mitte(r.el); if (z.w > 0) r.zm = z; }
    return r.zm;
  }

  /** Lage der Figur zur Zeit `t`: { x, y, P, lauf } oder null, solange sie noch (bzw. wieder) zu Hause steht. */
  function lage(s, r, t, home, ziel) {
    const lx = ziel.x + r.lane.x, ly = ziel.y + r.lane.y;
    if (t < r.tStart) return null;
    if (t < r.tAn) {
      const u = k01((t - r.tStart) / Math.max(1, r.tAn - r.tStart)), e = Math.pow(u, 1.7);    // Tempo wächst
      return { x: home.x + (lx - home.x) * e, y: home.y + (ly - home.y) * e, P: r.P0 + (r.P1 - r.P0) * e, lauf: true, e };
    }
    if (t < r.tZu) return { x: lx, y: ly, P: r.P1, lauf: false, e: 1 };
    if (t < r.tHeim) {
      const u = k01((t - r.tZu) / Math.max(1, r.tHeim - r.tZu)), e = 1 - (1 - u) * (1 - u);
      return { x: lx + (home.x - lx) * e, y: ly + (home.y - ly) * e, P: r.P1 + (r.P0 - r.P1) * e, lauf: true, e: 1 - e };
    }
    return null;
  }

  function zeichne(s, t) {
    const { g, S } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    const Z = zielMitte(s);
    const zielFuss = { x: Z.x, y: Z.y };
    const liste = [];
    let alleDaheim = true;
    for (const r of s.laeufer) {
      const hm = heimMitte(r);
      const home = { x: hm.x + r.off.x, y: hm.y + r.off.y };
      if (t >= r.tHeim) {
        // zu Hause: echte Figur wieder freigeben (im selben Bild)
        if (!r.tot) { r.tot = true; freigeben(r); }
        continue;
      }
      alleDaheim = false;
      if (t < r.tStart) continue;                          // wartet noch auf seinen Start: die echte Figur steht noch
      if (r.platz.isConnected && !r.platz._ppStampede) { r.platz._ppStampede = true; r.platz.style.visibility = 'hidden'; }
      const p = lage(s, r, t, home, zielFuss);
      if (!p) continue;
      liste.push({ r, p, home });
    }
    if (alleDaheim) { aufraeumen(); return; }

    // ── Staubspur (deterministisch aus der Bahn der letzten Schritte) ──
    if (!s.klein) {
      for (const { r, home } of liste) {
        const kk = Math.floor((t - r.tStart) / SCHRITT_MS);
        for (let j = 0; j < 6; j++) {
          const tick = kk - j;
          if (tick < 0) continue;
          const te = r.tStart + tick * SCHRITT_MS;
          const pe = lage(s, r, te, home, zielFuss);
          if (!pe || !pe.lauf) continue;
          if ((j + tick) & 1 && j > 1) continue;            // Dither: ältere Staubstücke nur jedes zweite Bild
          const h = hash(tick * 31 + r.f0 * 7 + 1);
          const sz = j < 2 ? 2 : 1;
          g.fillStyle = C.sand[(tick + j) % 3];
          g.fillRect(rd((pe.x - 3 * S + h * 6 * S) / S) * S, rd((pe.y - j * 0.6 * S - 1 * S) / S) * S, S * sz, S * sz);
        }
      }
    }

    // ── Figuren, von hinten (oben) nach vorn (unten) ──
    liste.sort((a, b) => a.p.y - b.p.y);
    for (const { r, p } of liste) {
      const step = Math.floor((t - r.tStart) / SCHRITT_MS);
      let hop = p.lauf ? HOPS[((step % 4) + 4) % 4] * S : 0;
      // nach dem Aufprall: ein Rückstoß um eine Zelle, dann stehen
      let rueck = 0;
      if (!p.lauf && t >= r.tAn && t < r.tAn + 3 * TAKT) rueck = -S;
      const P = Math.max(0.5, Math.round(p.P * 8) / 8);
      const fx = rd(p.x / S) * S, fy = rd((p.y - hop) / S) * S;
      const frame = (r.f0 + Math.floor((t - r.tStart) / r.E.ms)) % r.E.frames;
      maleFrame(g, r.E, frame, fx + rueck, fy, P);
    }

    // ── Aufprall: Pixel-Blitz und Staubwolke am Ziel ──
    const a = (t - s.schlag) / (TAKT * 8);
    if (a >= 0 && a < 1) {
      const sx = rd(Z.x / S) * S, sy = rd((Z.y - Z.h * 0.1) / S) * S, rr = (2 + a * 11) * S;
      for (let i = 0; i < 16; i++) {
        if ((i + Math.floor(a * 8)) & 1) continue;
        const w = (i / 16) * Math.PI * 2;
        g.fillStyle = i % 4 === 0 ? C.weiss : i % 4 === 1 ? C.hell : i % 4 === 2 ? C.gold : C.orange;
        const sz = a < 0.45 ? 2 : 1;
        g.fillRect(rd((sx + Math.cos(w) * rr) / S) * S, rd((sy + Math.sin(w) * rr * 0.75) / S) * S, S * sz, S * sz);
      }
      if (a < 0.4) {          // Kreuz aus hellen Zellen im ersten Augenblick
        g.fillStyle = C.weiss;
        for (let k = -3; k <= 3; k++) { g.fillRect(sx + k * S, sy, S, S); if (k) g.fillRect(sx, sy + k * S, S, S); }
        g.fillStyle = C.hell; g.fillRect(sx - S, sy - S, S, S); g.fillRect(sx + S, sy + S, S, S);
      }
      for (let i = 0; i < 10; i++) {
        if ((i + Math.floor(a * 8)) & 1) continue;
        const h = hash(i * 17 + 4), d = (3 + a * 10 * (0.5 + h)) * S, w2 = (i / 10) * Math.PI;
        g.fillStyle = C.sand[i % 3];
        g.fillRect(rd((sx + Math.cos(w2 + Math.PI * (i & 1)) * d) / S) * S, rd((sy + S * 3 + Math.abs(Math.sin(w2)) * d * 0.4 - a * 4 * S) / S) * S, S * 2, S * 2);
      }
    }
  }
})(window);
