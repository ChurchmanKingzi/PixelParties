// app-fx-109: Sacred Cattle — der Sprite des Rindes rammt das zu betäubende Ziel, Aufprall mit Pixel-Blitz; danach trabt es heim oder löst sich auf (Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Server (cards/effects/sacred-cattle.js) schickt `play_cattle_ram` (Handler in app-board.jsx):
//   `{ from: { owner, heroIdx, zoneSlot }, to: { owner, heroIdx, zoneSlot }, ende: 'heim' | 'weg' }` — `zoneSlot` −1 = Heldenzone, sonst Support-Zone.
//   Die Figur ist das Creature-Sheet `data/creature-animations/sacred-cattle` und wird HIER gemalt — sie braucht keine lebende Figur auf dem Brett. Das ist wichtig: der Todeseffekt
//   („defeated") feuert, wenn das Rind schon vom Brett ist; dort erscheint es als Geist an seinem Platz, rammt und löst sich auf (`ende: 'weg'`). Beim Opfer-Effekt steht das Rind noch da:
//   seine echte Figur wird für die Dauer des Laufs verborgen (`visibility`), kommt es heim (`ende: 'heim'`), wird sie im selben Bild wieder freigegeben.
//   Ablauf (ms nach Beginn):
//     0–150     Scharren: zwei Staubstöße am Platz
//     150–700   Anlauf zum Ziel (Tempo wächst, Hopser im Schritt, Staubspur, Hufschläge)
//     700       AUFPRALL (`AUFPRALL_MS`, dort fällt der Stun): Pixel-Blitz, Kreuz, Staubwolke; die Figur federt eine Zelle zurück
//     850–1370  heim: Rücktrab (`ende: 'heim'`)   ·   850–1210 auflösen im Schachbrett-Dither mit Staubwölkchen (`ende: 'weg'`)
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der Zielreihe (`ppFxHeldPixel` an einem Fensterpunkt der Reihe, nicht an der Figur der Zone; gerundet, mind. 2); die Figur im Creature-Maßstab des Brettes (`meta.boardScale` × Hero-Pixel, auf 1/8 gerundet).
//  Positionen rasten auf S, kein Drehen, kein Alpha (Auflösen als Bayer-Dither), eine fensterfüllende Leinwand, nur beim Bildwechsel gezeichnet.
//  Rückfall (Animationen aus, Retro, `__ppFx109Aus`, Zonen/Sheet fehlen): `ppFx109Start` gibt false zurück — der Server wartet dieselbe Zeit, der Stun fällt trotzdem.
//  Klänge (jeder Bildzeitpunkt hat einen): Scharren `placement` (tief ×2), Anlauf `attack_ram` (tief), Hufschläge `placement`, Aufprall `heavy_impact` (tief), Rücktrab `placement`, Auflösen `status_remove`.
//  `AUFPRALL_MS`, `PAUSE_MS`, `HEIM_MS`, `WEG_MS` stehen auch als `PP_FX109` bereit; das Skript spiegelt sie (RAMM_*_MS) — gemeinsam ändern.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const CARD = 'Sacred Cattle';
  const TAKT = 1000 / 30;
  const SCHARREN_MS = 150, AUFPRALL_MS = 700, PAUSE_MS = 150, HEIM_MS = 520, WEG_MS = 360;
  const SCHRITT_MS = 66, HOPS = [0, 1, 2, 1];
  root.PP_FX109 = { AUFPRALL_MS, PAUSE_MS, HEIM_MS, WEG_MS, SCHARREN_MS };
  const C = { weiss: '#ffffff', hell: '#fffbd2', gold: '#fbc86a', orange: '#ca874e', sand: ['#d1a148', '#b29466', '#ebdcc1'] };
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rd = Math.round;
  const hash = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822507); n = Math.imul(n ^ (n >>> 13), 3266489909); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  const LAUF = new Set();                                    // laufende Rammen (zwei nacheinander sind möglich, selten gleichzeitig)

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) setTimeout(f, ms); else f();
  }
  function erlaubt() {
    return !(root.__ppFx109Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false || !root.HeroIdleAnims);
  }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };

  /** Platzierung eines Sheets wie in `HeroIdleSprite` (siehe app-fx-92). */
  function platzierung(e) {
    const meta = e.meta, kern = e.kern || {}, fw = meta.frameWidth, fh = meta.frameHeight;
    const zahl = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
    const x0 = kern.x0 != null ? kern.x0 : 0, x1 = kern.x1 != null ? kern.x1 : fw;
    return {
      img: e.img, fw, fh, frames: Math.max(1, meta.frames | 0), ms: Math.max(16, Number(meta.frameMs) || 75), vert: meta.layout === 'vertical',
      mitteX: zahl(meta.anchorX) ?? zahl(meta.faceX) ?? zahl(kern.kopfX) ?? (x0 + Math.max(1, x1 - x0) / 2),
      fussY: zahl(meta.footY) ?? (kern.y1 != null ? kern.y1 : fh),
      massstab: zahl(meta.boardScale) > 0 ? meta.boardScale : 0.75,
    };
  }
  function maleFrame(g, E, frame, fx, fy, P) {
    const sx = E.vert ? 0 : frame * E.fw, sy = E.vert ? frame * E.fh : 0;
    g.drawImage(E.img, sx, sy, E.fw, E.fh, rd(fx - E.mitteX * P), rd(fy - E.fussY * P), Math.max(1, rd(E.fw * P)), Math.max(1, rd(E.fh * P)));
  }

  /** Die echte Figur am Platz (falls das Rind noch steht): Leinwand, Fußpunkt, Maßstab, Bildnummer. */
  function echteFigur(el) {
    try {
      const platz = el._ppFigurPlatz;
      const cv = platz && platz.isConnected ? platz.querySelector('canvas.hero-idle-canvas') : null;
      const eintrag = platz && platz._ppEintrag;
      if (!cv || !eintrag || !eintrag.meta || !eintrag.img || platz.style.display === 'none') return null;
      if (!platz._ppEintrag.meta || platz._ppEintrag.meta.frameWidth <= 0) return null;
      const rc = cv.getBoundingClientRect();
      if (!(rc.width > 0)) return null;
      return { platz, rc, eintrag, f0: platz._ppFrame | 0 };
    } catch (e) { return null; }
  }
  /** Fußpunkt der Figuren in dieser Reihe relativ zur Zonenhöhe (aus irgendeiner stehenden Creature-Figur; sonst 0,3). */
  function fussAnteil(el) {
    try {
      const label = el.closest('[data-support-owner]') && el.closest('[data-support-owner]').getAttribute('data-support-owner');
      const zonen = label ? document.querySelectorAll('[data-support-zone][data-support-owner="' + label + '"]') : [];
      for (const z of zonen) {
        const f = echteFigur(z);
        if (!f) continue;
        const E = platzierung(f.eintrag), zm = mitte(z), P0 = f.rc.width / E.fw;
        const fuss = f.rc.top + E.fussY * P0;
        const a = (fuss - zm.y) / Math.max(1, zm.h);
        if (a > -0.2 && a < 0.7) return a;
      }
    } catch (e) { /* Standard */ }
    return 0.3;
  }

  function freigeben(s) {
    try {
      if (s.platz && s.platz._ppCattle) {
        s.platz._ppCattle = false;
        if (s.platz.isConnected && s.platz.style.visibility === 'hidden') s.platz.style.visibility = '';
      }
    } catch (e) { /* weg */ }
  }
  function aufraeumen(s) {
    if (!s || s.tot) return;
    s.tot = true;
    LAUF.delete(s);
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
    freigeben(s);
  }

  /**
   * Ramme beginnen. `o`: { srcEl, srcSel, tgtEl, tgtSel, ende }.
   * Gibt false zurück, wenn nichts gezeigt werden kann (Rückfall: der Server wartet trotzdem).
   */
  root.ppFx109Start = function (o) {
    try {
      if (!erlaubt() || !o || !o.srcEl || !o.tgtEl) return false;
      const HA = root.HeroIdleAnims;
      const key = HA.kreaturKey(CARD);
      const los = (e) => {
        if (!e || !e.meta || !e.img || !o.srcEl.isConnected || !o.tgtEl.isConnected) return;
        starte(o, e);
      };
      const ein = HA.schonDa(key);
      if (ein && ein.meta && ein.img) los(ein);
      else Promise.resolve(HA.hole(key)).then(los).catch(() => { /* ohne Sheet: stumm, der Server wartet trotzdem */ });
      return true;
    } catch (err) { return false; }
  };

  function starte(o, eintrag) {
    const E = platzierung(eintrag);
    const ende = o.ende === 'weg' ? 'weg' : 'heim';
    // Hero-Pixel je REIHE, gemessen an einem Fensterpunkt (nie an der Figur der Zone selbst): eine Creature-Figur im Ziel (Maßstab ≈ 3/4) oder ein gerade
    // hervorgehobener Held im Ziel darf die Zielgröße nicht verfälschen. Quelle und Ziel stehen oft in verschiedenen Reihen (Opfer-Stun: Rind eigene Reihe → Gegnerziel).
    const zm = mitte(o.srcEl), Z0 = mitte(o.tgtEl);
    const reihe = (m) => (root.ppFxHeldPixel ? root.ppFxHeldPixel({ x: m.x, y: m.y }).px : 3);
    const ptZiel = reihe(Z0);
    const phHeim = reihe(zm);
    const S = Math.max(2, rd(ptZiel));
    const live = echteFigur(o.srcEl);
    let P0, off;
    const Perw = phHeim * E.massstab;                           // erwartete Größe des Rindes in seiner Reihe (Creature-Maßstab)
    const liveP = live ? live.rc.width / platzierung(live.eintrag).fw : 0;
    if (live && liveP > 0 && Math.abs(liveP / Perw - 1) <= 0.12) {   // Rind steht noch: genau seine Lage und sein Maßstab
      const E0 = platzierung(live.eintrag);
      P0 = liveP;
      off = { x: live.rc.left + E0.mitteX * P0 - zm.x, y: live.rc.top + E0.fussY * P0 - zm.y };
    } else {                                                   // Geist (oder die Figur wird gerade verformt/gemessen falsch, z. B. beim Opfern): Creature-Maßstab der Reihe
      P0 = Perw;
      off = { x: 0, y: zm.h * fussAnteil(o.srcEl) };
    }
    const P1 = P0 * (ptZiel / Math.max(0.5, phHeim));
    const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
    const cvs = document.createElement('canvas');
    cvs.width = W; cvs.height = Hh;
    cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
    cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
    document.body.appendChild(cvs);
    const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
    const tmp = document.createElement('canvas'); tmp.width = Math.max(1, rd(E.fw * Math.max(P0, P1) + 4)); tmp.height = Math.max(1, rd(E.fh * Math.max(P0, P1) + 4));
    const tg = tmp.getContext('2d'); tg.imageSmoothingEnabled = false;
    const t0 = performance.now();
    const s = {
      tot: false, o, ende, cvs, g, tmp, tg, W, Hh, S, E, P0, P1, off, zm, Z: Z0, t0, f0: live ? live.f0 : 0,
      platz: live ? live.platz : null, lane: { x: 0, y: 3 * S },
      tScharr: t0 + SCHARREN_MS, tAn: t0 + AUFPRALL_MS, tZu: t0 + AUFPRALL_MS + PAUSE_MS,
      tEnde: t0 + AUFPRALL_MS + PAUSE_MS + (ende === 'weg' ? WEG_MS : HEIM_MS),
    };
    try { s.klein = !!(root.matchMedia && root.matchMedia('(pointer: coarse) and (max-height: 600px)').matches); } catch (e) { s.klein = false; }
    LAUF.add(s);
    // Klänge
    klang('placement', { rate: 0.5, volume: 0.3 }, 20);
    klang('placement', { rate: 0.46, volume: 0.3 }, 90);
    klang('attack_ram', { rate: 0.65, volume: 0.42 }, SCHARREN_MS);
    [0.3, 0.55, 0.8].forEach((a, k) => klang('placement', { rate: 0.55 - k * 0.04, volume: 0.32 }, SCHARREN_MS + (AUFPRALL_MS - SCHARREN_MS) * a));
    klang('heavy_impact', { rate: 0.62, volume: 0.95 }, AUFPRALL_MS);
    if (ende === 'weg') klang('status_remove', { rate: 1.1, volume: 0.45 }, AUFPRALL_MS + PAUSE_MS);
    else { klang('placement', { rate: 0.8, volume: 0.26 }, AUFPRALL_MS + PAUSE_MS + 140); klang('placement', { rate: 0.75, volume: 0.24 }, AUFPRALL_MS + PAUSE_MS + 340); }
    s.sicher = setTimeout(() => aufraeumen(s), AUFPRALL_MS + PAUSE_MS + HEIM_MS + 2500);
    const raf = root.ppTaktRaf || root.requestAnimationFrame;
    let nr = -1;
    const schritt = () => {
      if (s.tot) return;
      const jetzt = performance.now(), nn = Math.floor(jetzt / TAKT);
      if (nn !== nr) { nr = nn; try { zeichne(s, jetzt); } catch (err) { aufraeumen(s); return; } }
      raf(schritt);
    };
    schritt();
  }
  root.ppFx109Aktiv = () => LAUF.size > 0;

  function zonenMitte(s) {
    if (s.o.tgtEl && !s.o.tgtEl.isConnected && s.o.tgtSel) { const el = document.querySelector(s.o.tgtSel); if (el) s.o.tgtEl = el; }
    if (s.o.tgtEl && s.o.tgtEl.isConnected) { const z = mitte(s.o.tgtEl); if (z.w > 0) s.Z = z; }
    if (s.o.srcEl && !s.o.srcEl.isConnected && s.o.srcSel) { const el = document.querySelector(s.o.srcSel); if (el) s.o.srcEl = el; }
    if (s.o.srcEl && s.o.srcEl.isConnected) { const z = mitte(s.o.srcEl); if (z.w > 0) s.zm = z; }
  }

  /** Lage der Figur zur Zeit `t`: { x, y, P, lauf } (Fußpunkt, Maßstab). */
  function lage(s, t, home, ziel) {
    const lx = ziel.x + s.lane.x, ly = ziel.y + s.lane.y;
    if (t < s.tScharr) return { x: home.x, y: home.y, P: s.P0, lauf: false };
    if (t < s.tAn) {
      const u = k01((t - s.tScharr) / Math.max(1, s.tAn - s.tScharr)), e = Math.pow(u, 1.7);   // Tempo wächst
      return { x: home.x + (lx - home.x) * e, y: home.y + (ly - home.y) * e, P: s.P0 + (s.P1 - s.P0) * e, lauf: true };
    }
    if (t < s.tZu || s.ende === 'weg') return { x: lx, y: ly, P: s.P1, lauf: false };
    const u = k01((t - s.tZu) / Math.max(1, s.tEnde - s.tZu)), e = 1 - (1 - u) * (1 - u);
    return { x: lx + (home.x - lx) * e, y: ly + (home.y - ly) * e, P: s.P1 + (s.P0 - s.P1) * e, lauf: true };
  }

  const RASTER = {};
  function raster(c, phase) {
    if (!RASTER[phase]) {
      const k = document.createElement('canvas'); k.width = 2; k.height = 2;
      const h = k.getContext('2d'); h.fillStyle = '#000';
      for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) if (((x + y + phase) & 1)) h.fillRect(x, y, 1, 1);
      RASTER[phase] = k;
    }
    return c.createPattern(RASTER[phase], 'repeat');
  }

  function zeichne(s, t) {
    const { g, S } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    zonenMitte(s);
    const Z = s.Z;
    const home = { x: s.zm.x + s.off.x, y: s.zm.y + s.off.y };
    if (t >= s.tEnde) { aufraeumen(s); return; }
    // Echte Figur verbergen, sobald der Lauf beginnt; beim Heimkommen im selben Bild freigeben
    if (s.platz && !s.platz._ppCattle && s.platz.isConnected) { s.platz._ppCattle = true; s.platz.style.visibility = 'hidden'; }
    const p = lage(s, t, home, { x: Z.x, y: Z.y });

    // ── Staub: Scharren am Platz, Spur im Lauf ──
    if (!s.klein) {
      if (t < s.tScharr + 120) {
        const a = k01((t - s.t0) / (SCHARREN_MS + 120));
        for (let i = 0; i < 8; i++) {
          if ((i + Math.floor(a * 8)) & 1) continue;
          const h = hash(i * 13 + 5), d = (1 + a * 5 * (0.4 + h)) * S;
          g.fillStyle = C.sand[i % 3];
          g.fillRect(rd((home.x + (i % 2 ? 1 : -1) * (2 + h * 5) * S - d * 0.3) / S) * S, rd((home.y - a * 3 * S * h) / S) * S, S * 2, S * 2);
        }
      }
      if (p.lauf && t < s.tAn) {
        const kk = Math.floor((t - s.tScharr) / SCHRITT_MS);
        for (let j = 0; j < 6; j++) {
          const tick = kk - j;
          if (tick < 0) continue;
          const te = s.tScharr + tick * SCHRITT_MS;
          const pe = lage(s, te, home, { x: Z.x, y: Z.y });
          if ((j + tick) & 1 && j > 1) continue;                    // Dither: ältere Staubstücke nur jedes zweite Bild
          const h = hash(tick * 31 + 1);
          const sz = j < 2 ? 2 : 1;
          g.fillStyle = C.sand[(tick + j) % 3];
          g.fillRect(rd((pe.x - 3 * S + h * 6 * S) / S) * S, rd((pe.y - j * 0.6 * S - 1 * S) / S) * S, S * sz, S * sz);
        }
      }
    }

    // ── Figur ──
    const step = Math.floor((t - s.tScharr) / SCHRITT_MS);
    const hop = p.lauf ? HOPS[((step % 4) + 4) % 4] * S : 0;
    let rueck = 0;
    if (!p.lauf && t >= s.tAn && t < s.tAn + 3 * TAKT) rueck = -S;   // Rückstoß um eine Zelle
    const P = Math.max(0.5, Math.round(p.P * 8) / 8);
    const fx = rd(p.x / S) * S + rueck, fy = rd((p.y - hop) / S) * S;
    const frame = (s.f0 + Math.floor(Math.max(0, t - s.t0) / s.E.ms)) % s.E.frames;
    // Auflösen (`ende: 'weg'`): Schachbrett-Dither in zwei Stufen, dann nichts mehr
    const au = s.ende === 'weg' ? t - s.tZu : -1;
    if (au >= WEG_MS) { /* fertig, nur noch Staub unten */ }
    else if (au >= 0) {
      const { tmp, tg } = s;
      tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, tmp.width, tmp.height);
      const ox = rd(s.E.mitteX * P) + 2, oy = rd(s.E.fussY * P) + 2;
      maleFrame(tg, s.E, frame, ox, oy, P);
      tg.globalCompositeOperation = 'destination-out';
      tg.fillStyle = raster(tg, 0); tg.fillRect(0, 0, tmp.width, tmp.height);
      if (au >= WEG_MS / 2) { tg.fillStyle = raster(tg, 1); tg.fillRect(0, 0, tmp.width, tmp.height); }
      g.drawImage(tmp, 0, 0, tmp.width, tmp.height, fx - ox, fy - oy, tmp.width, tmp.height);
    } else maleFrame(g, s.E, frame, fx, fy, P);
    if (au >= 0) {                                              // Staubwölkchen, wo das Rind verschwindet
      const a = k01(au / WEG_MS);
      for (let i = 0; i < 12; i++) {
        if ((i + Math.floor(a * 8)) & 1) continue;
        const h = hash(i * 17 + 9), d = (2 + a * 9 * (0.4 + h)) * S, w = (i / 12) * Math.PI * 2;
        g.fillStyle = C.sand[i % 3];
        g.fillRect(rd((fx + Math.cos(w) * d) / S) * S, rd((fy - 4 * S - a * 5 * S + Math.sin(w) * d * 0.55) / S) * S, S * (a < 0.5 ? 2 : 1), S * (a < 0.5 ? 2 : 1));
      }
    }

    // ── Aufprall: Pixel-Blitz, Kreuz und Staubwolke am Ziel ──
    const a = (t - s.tAn) / (TAKT * 8);
    if (a >= 0 && a < 1) {
      const sx = rd(Z.x / S) * S, sy = rd((Z.y - Z.h * 0.1) / S) * S, rr = (2 + a * 11) * S;
      for (let i = 0; i < 16; i++) {
        if ((i + Math.floor(a * 8)) & 1) continue;
        const w = (i / 16) * Math.PI * 2;
        g.fillStyle = i % 4 === 0 ? C.weiss : i % 4 === 1 ? C.hell : i % 4 === 2 ? C.gold : C.orange;
        const sz = a < 0.45 ? 2 : 1;
        g.fillRect(rd((sx + Math.cos(w) * rr) / S) * S, rd((sy + Math.sin(w) * rr * 0.75) / S) * S, S * sz, S * sz);
      }
      if (a < 0.4) {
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
    // Heimkehr: echte Figur im selben Bild wieder freigeben (letztes Bild vor dem Ende)
    if (s.ende === 'heim' && t >= s.tEnde - TAKT) freigeben(s);
  }
})(window);
