// ═══════════════════════════════════════════════════════════════════
//  app-fx-99 — The Salt Dunes: Salzsturm   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, siehe app-board.jsx): `play_salt_dunes_storm` `{ mode: 'end' | 'cost', hit: [Zone], spared: [Zone], ms }`
//  mit Zone = `{ owner, heroIdx, zoneSlot }` (zoneSlot −1 = Heldenzone). `hit` = Ziele, die den Schaden nehmen; `spared` = von Spielern verschonte Ziele.
//  Ablauf (GESAMT_MS = 1500; der Server wartet TREFFER_MS, lässt den Schaden fallen und wartet den Rest):
//    0–820     Böen: helle Salzschlieren fegen in ganzen Zellen von links nach rechts über das Brett (Kopf weiß, Schweif per Bayer-Dither hell → blaugrau),
//              dazu treibende Salzkörner, die zum Treffer hin dichter werden. Verschonte Ziele bekommen ab 380 eine SALZKUPPEL (Bogen aus weiß/hell mit schwarzer Kontur).
//    820 = TREFFER_MS   der Sturm erreicht die Ziele: Salzblitz (gedithert), Salz-Ring, Splitter, Eckmarken an jedem getroffenen Ziel (= der Schaden im Skript);
//              an den Kuppeln prallt das Salz ab (Funkelkreuze, kurzes Aufblitzen).
//    900–1500  Böen verebben, Kuppeln lösen sich per Dither auf.
//  Der Server wartet dieselben Zeiten (ANIM_MS / TREFFER_NACH_MS in the-salt-dunes.js) — bei Änderung gemeinsam anpassen.
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der ersten Zielzone (`ppFxHeldPixel`, gerundet, mind. 2); alles rastet auf S, kein Drehen, kein Alpha
//  (Mischen nur als Bayer-Dither), harte Kanten. Rückfall (Animationen aus, Retro, `__ppFx99Aus`, keine Zonen): Start gibt false zurück — der Server wartet gleich lang.
//  Klänge an jedem Bildzeitpunkt: Wind `elem_wind` ×3, Kuppel `pull_sparkle` + `negate`, Treffer `damage` + `pull_crack`.
// ═══════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const GESAMT_MS = 1500, TREFFER_MS = 820, KUPPEL_AUF_MS = 380, KUPPEL_WEG_MS = 1000, KUPPEL_ENDE_MS = 1300;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rd = Math.round;
  // Palettenfarben (data/palette.json; `anwenden.js` rastet Abweichungen ein)
  const F = {
    schwarz: '#000000', weiss: '#ffffff', hell: '#e5f5fa', wasser: '#b3e8f9', grauHell: '#b9b9b9', grau: '#929292', grauDunkel: '#535353',
  };
  let ST = null;

  function klang(name, opts) { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } }
  function erlaubt() { return !(root.__ppFx99Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top }; };
  const dichtOk = (x, y, sicht) => sicht >= 0.99 || (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16 <= sicht;

  function aufraeumen() {
    const s = ST;
    if (!s) return;
    ST = null;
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

  // ───────────────────────── Böen ─────────────────────────
  const BAENDER = (() => {
    const a = []; let r = 5;
    for (let i = 0; i < 34; i++) {
      r = (r * 61 + 17) % 97;
      a.push({ y: ((i * 0.0294) + (r % 7) * 0.004) % 1, start: (r * 3) % 260, dauer: 520 + (r % 7) * 40, laenge: 26 + (r % 5) * 8, welle: 1 + (r % 3), phase: r % 8 });
    }
    return a;
  })();
  const KOERNER = (() => {
    const a = []; let r = 13;
    for (let i = 0; i < 160; i++) {
      r = (r * 71 + 29) % 211; const y = (r % 100) / 100;
      r = (r * 53 + 7) % 199; const x0 = (r % 100) / 100;
      a.push({ y, x0, tempo: 0.8 + (r % 9) * 0.12, gross: (r % 5) === 0 ? 2 : 1, hell: (r & 1) === 0 });
    }
    return a;
  })();

  // Schleier: binäres Bayer-Muster (Pixel gesetzt oder nicht, kein Alpha), je Stufe 0–16 einmal gebacken
  const MUSTER = {};
  function muster(s, stufe) {
    const k = s.S + ':' + stufe;
    if (MUSTER[k]) return MUSTER[k];
    const c = document.createElement('canvas'); c.width = 4 * s.S; c.height = 4 * s.S;
    const cg = c.getContext('2d'); cg.imageSmoothingEnabled = false;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      if (BAYER[y][x] >= stufe) continue;
      cg.fillStyle = (x + y) & 1 ? F.weiss : F.hell; cg.fillRect(x * s.S, y * s.S, s.S, s.S);
    }
    return (MUSTER[k] = s.g.createPattern(c, 'repeat'));
  }

  function maleBoeen(s, t, reg) {
    const { g, S } = s;
    const stufe = rd(2.6 * (t < TREFFER_MS ? k01(t / TREFFER_MS) : 1 - k01((t - TREFFER_MS) / 560)));      // Sandschleier wächst bis zum Treffer und lichtet sich
    if (stufe > 0) { g.fillStyle = muster(s, stufe); g.fillRect(reg.l, reg.t, reg.w, reg.h); }
    const l = rd(reg.l / S), tt = rd(reg.t / S), w = rd(reg.w / S), h = rd(reg.h / S);
    g.save();
    g.beginPath(); g.rect(l * S, tt * S, w * S, h * S); g.clip();
    const ausklang = t > TREFFER_MS + 80 ? 1 - k01((t - TREFFER_MS - 80) / 500) : 1;     // Böen verebben nach dem Treffer
    // 1) Schlieren
    BAENDER.forEach((b, i) => {
      const a = t - b.start; if (a < 0 || a > b.dauer + 60) return;
      const u = a / b.dauer;
      const kopf = l - b.laenge + rd((w + 2 * b.laenge) * u);
      const y0 = tt + rd(b.y * h);
      const len = rd(b.laenge * (0.6 + 0.4 * ausklang));
      for (let k = 0; k < len; k++) {
        const gx = kopf - k;
        if (gx < l || gx >= l + w) continue;
        const wiggle = rd(Math.sin((gx + b.phase * 3) / (5 + b.welle * 2)) * b.welle);
        const gy = y0 + wiggle;
        const sicht = 1 - k / len;
        if (!dichtOk(gx, gy, sicht)) continue;
        g.fillStyle = k < len * 0.18 ? F.weiss : k < len * 0.55 ? F.hell : F.wasser;
        g.fillRect(gx * S, gy * S, S, S);
        if (k < len * 0.7) { g.fillStyle = k < len * 0.18 ? F.weiss : k < len * 0.4 ? F.hell : F.wasser; g.fillRect(gx * S, (gy + 1) * S, S, S); }       // zweite Zeile: dickerer Kopf
        if (k < len * 0.35) { g.fillStyle = F.hell; g.fillRect(gx * S, (gy - 1) * S, S, S); }
        if (k < len * 0.5 && dichtOk(gx, gy + 2, sicht * 0.8)) { g.fillStyle = F.wasser; g.fillRect(gx * S, (gy + 2) * S, S, S); }
        if (b.welle > 1 && k < len * 0.25) { g.fillStyle = F.grauHell; g.fillRect(gx * S, (gy + 2) * S, S, S); }   // Schattenzeile unter dem Kopf
      }
    });
    // 2) Körner — dichter zum Treffer hin
    const dichte = k01(t / TREFFER_MS) * 0.85 + 0.15;
    KOERNER.forEach((k, i) => {
      if (i / KOERNER.length > dichte * ausklang) return;
      const xx = ((k.x0 + (t / 1000) * 0.9 * k.tempo) % 1.1) - 0.05;
      const gx = l + rd(xx * w), gy = tt + rd(k.y * h) + rd(Math.sin(t / 90 + i) * 1.4);
      g.fillStyle = k.hell ? F.weiss : F.hell;
      g.fillRect(gx * S, gy * S, (k.gross + (k.tempo > 1.4 ? 1 : 0)) * S, k.gross * S);
    });
    g.restore();
  }

  // ───────────────────────── Kuppel und Treffer ─────────────────────────
  function maleKuppel(s, bm, a, funken) {
    const { g, S } = s;
    const cx = rd(bm.x / S), halbB = rd(bm.w / S / 2) + 3, halbH = rd(bm.h / S / 2) + 2;
    const sicht = a < KUPPEL_AUF_MS + 120 ? k01((a - KUPPEL_AUF_MS) / 120) : a > KUPPEL_WEG_MS ? 1 - k01((a - KUPPEL_WEG_MS) / (KUPPEL_ENDE_MS - KUPPEL_WEG_MS)) : 1;
    if (sicht <= 0) return;
    const cy = rd(bm.y / S) + halbH - 1;                                                      // Kuppel steht auf der Unterkante der Zone
    const hoch = halbH * 2 + 4, auf = a < KUPPEL_AUF_MS + 120 ? k01((a - KUPPEL_AUF_MS) / 120) : 1;
    const blitz = a >= TREFFER_MS && a < TREFFER_MS + 100;
    for (let x = -halbB; x <= halbB; x++) {
      // Viertelellipse: Höhe der Kuppel an Stelle x
      const e = Math.sqrt(Math.max(0, 1 - (x * x) / (halbB * halbB)));
      const top = rd(e * hoch * auf);
      for (let d = 0; d < 3; d++) {
        const gy = cy - top + d - 0;
        if (top <= 0 && d > 0) continue;
        const gx = cx + x;
        if (!dichtOk(gx, gy, sicht)) continue;
        g.fillStyle = d === 0 ? F.schwarz : (blitz ? F.weiss : ((x + d + (a >> 7)) & 3 ? F.weiss : F.hell));
        g.fillRect(gx * S, gy * S, S, S);
      }
      // Flanken (senkrechter Teil am Rand)
      if (Math.abs(x) >= halbB - 1) {
        for (let y = 0; y < top; y++) {
          const gx = cx + x, gy = cy - y + 1;
          if (!dichtOk(gx, gy, sicht)) continue;
          g.fillStyle = (y & 1) ? F.hell : F.weiss; g.fillRect(gx * S, gy * S, S, S);
        }
      }
    }
    // Salzkörner prallen ab: Funkelkreuze am Kuppelscheitel nach dem Treffer
    if (funken && a >= TREFFER_MS - 40 && a < TREFFER_MS + 420) {
      const aa = a - (TREFFER_MS - 40);
      for (let j = 0; j < 7; j++) {
        const px = cx + rd(Math.cos(j * 0.9 + 0.3) * (halbB * 0.9)), py = cy - rd(hoch * 0.9 * Math.abs(Math.sin(j * 0.9 + 0.3))) - 2 - rd(aa / 40);
        if (aa > 120 + j * 40 || aa < j * 25) continue;
        g.fillStyle = F.weiss; g.fillRect(px * S, (py - 1) * S, S, 3 * S); g.fillRect((px - 1) * S, py * S, 3 * S, S);
      }
    }
  }

  function maleTreffer(s, bm, a, i) {
    const { g, S } = s;
    if (a < 0 || a > 640) return;
    const cx = rd(bm.x / S), cy = rd(bm.y / S);
    const takt = Math.floor(a / (TAKT * 2));
    if (a < 230) {                                                                            // Blitz: ganzes Zielfeld gedithert
      const l = rd(bm.l / S), tt = rd(bm.t / S), w = rd(bm.w / S), h = rd(bm.h / S);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (!dichtOk(l + x, tt + y, 0.85 * (1 - a / 230))) continue;
        g.fillStyle = a < 110 ? F.weiss : F.hell; g.fillRect((l + x) * S, (tt + y) * S, S, S);
      }
    }
    if (a < 380) {                                                                            // Salz-Ring
      const rr = 5 + rd(a / 12), dicke = a < 120 ? 4 : 2, dich = 1 - a / 380;
      for (let y = -rr; y <= rr; y++) for (let x = -rr * 2; x <= rr * 2; x++) {
        const dd = Math.hypot(x / 2, y * 0.8);
        if (dd > rr || dd < rr - dicke) continue;
        if (!dichtOk(cx + x, cy + y, dich)) continue;
        g.fillStyle = a < 100 ? F.weiss : F.hell; g.fillRect((cx + x) * S, (cy + y) * S, S, S);
      }
    }
    for (let j = 0; j < 16; j++) {                                                            // Splitter, vom Wind nach rechts getrieben
      const ang = (j / 16) * Math.PI * 2 + 0.25 + i * 0.4, v = 0.06 + (j % 4) * 0.028;
      const x = cx + rd(Math.cos(ang) * v * a * 1.3 + a * 0.03), y = cy + rd(Math.sin(ang) * v * a * 0.9 + (a * a) / 6200);
      if (a > 420 && ((j + (a >> 5)) & 1)) continue;
      g.fillStyle = j % 3 === 0 ? F.weiss : j % 3 === 1 ? F.hell : F.wasser;
      const n = a < 200 ? 2 : 1;
      g.fillRect(x * S, y * S, n * S, n * S);
    }
    if (a < 520) {                                                                            // Eckmarken
      const l = rd(bm.l / S), tt = rd(bm.t / S), r = rd((bm.l + bm.w) / S) - 1, b = rd((bm.t + bm.h) / S) - 1;
      [[l, tt, 1, 1], [r, tt, -1, 1], [l, b, 1, -1], [r, b, -1, -1]].forEach(([x, y, sx, sy], j) => {
        g.fillStyle = (takt + j) & 1 ? F.weiss : F.hell;
        for (let k = 0; k < 5; k++) { g.fillRect((x + sx * k) * S, y * S, S, S); g.fillRect(x * S, (y + sy * k) * S, S, S); }
      });
    }
  }

  function zeichne(s, t) {
    const { o } = s;
    const alle = [...o.hit, ...o.spared];
    alle.forEach((z) => lage(z));
    let reg = null;
    if (s.brett && s.brett.isConnected) { const m = mitte(s.brett); if (m.w > 0) reg = m; }
    if (!reg) {                                                                               // Rückfall: Umriss aller Zielzonen plus Rand
      const rs = alle.map((z) => z.bm).filter(Boolean);
      if (!rs.length) return false;
      const l = Math.min(...rs.map((r) => r.l)) - 80, tt = Math.min(...rs.map((r) => r.t)) - 80, rr = Math.max(...rs.map((r) => r.l + r.w)) + 80, b = Math.max(...rs.map((r) => r.t + r.h)) + 80;
      reg = { l, t: tt, w: rr - l, h: b - tt };
    }
    s.g.fillStyle = F.hell;
    maleBoeen(s, t, reg);
    o.spared.forEach((z) => { if (z.bm) maleKuppel(s, z.bm, t, true); });
    o.hit.forEach((z, i) => { if (z.bm) maleTreffer(s, z.bm, t - TREFFER_MS, i); });
    return true;
  }

  // ───────────────────────── Start ─────────────────────────
  function starte(o) {
    try {
      if (!erlaubt() || !o) return false;
      o.hit = (o.hit || []).filter((z) => z && z.el);
      o.spared = (o.spared || []).filter((z) => z && z.el);
      const erste = o.hit[0] || o.spared[0];
      if (!erste) return false;
      if (ST) aufraeumen();
      const S = Math.max(2, rd(root.ppFxHeldPixel ? root.ppFxHeldPixel(erste.el).px : 3));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = ST = { tot: false, o, cvs, g, W, Hh, S, t0: performance.now(), zeitgeber: [], brett: document.querySelector('.board-center') };
      const zt = (ms, name, opts) => { if (ms <= 0) klang(name, opts); else s.zeitgeber.push(setTimeout(() => klang(name, opts), ms)); };
      zt(0, 'elem_wind', { rate: 0.7, volume: 0.35 });
      zt(300, 'elem_wind', { rate: 0.9, volume: 0.3 });
      if (o.spared.length) { zt(KUPPEL_AUF_MS, 'pull_sparkle', { rate: 1.6, volume: 0.25 }); zt(TREFFER_MS, 'negate', { volume: 0.3 }); }
      if (o.hit.length) { zt(TREFFER_MS, 'damage', { rate: 1.1, volume: 0.4 }); zt(TREFFER_MS, 'pull_crack', { rate: 2.2, volume: 0.3 }); }
      zt(1100, 'elem_wind', { rate: 0.6, volume: 0.2 });
      s.sicher = setTimeout(() => aufraeumen(), GESAMT_MS + 1500);
      const raf = root.ppTaktRaf || root.requestAnimationFrame;
      let nr = -1;
      const schritt = () => {
        if (s.tot || ST !== s) return;
        const jetzt = performance.now(), nn = Math.floor(jetzt / TAKT);
        if (nn !== nr) {
          nr = nn;
          const t = jetzt - s.t0;
          try { s.g.clearRect(0, 0, s.W, s.Hh); if (t > GESAMT_MS) { aufraeumen(); return; } if (!zeichne(s, t)) { aufraeumen(); return; } }
          catch (err) { aufraeumen(); return; }
        }
        raf(schritt);
      };
      schritt();
      return true;
    } catch (err) { aufraeumen(); return false; }
  }

  /** `o`: { hit: [{ el, sel }], spared: [{ el, sel }] } — false, wenn nichts gezeigt werden kann (der Server wartet trotzdem). */
  root.ppFx99Sturm = starte;
  root.ppFx99Aktiv = () => !!(ST && !ST.tot);
})(window);
