// ═════════════════════════════════════════════════════════════════
//  app-fx-105 — Epic Entrance   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, siehe app-board.jsx): `play_epic_entrance` `{ owner, heroIdx, zone: { owner, heroIdx, zoneSlot } }` — Held = der wirkende Held (seine Zone), `zone` = die Zone der Kreatur.
//  Server (`epic-entrance.js`): wartet `TREFFER_MS + 100`, dann fällt der Schaden; die Leinwand läuft danach noch ein Stück aus. Zeiten (ms ab Start):
//       0–440      der Held verlässt seinen Platz (der echte Platz wird verborgen), springt in hohem Bogen über die Kreatur und dreht sich dabei um 180° (Kopf nach unten)
//     440–640      Sturzflug, Kopf voran, in die Kreatur (beschleunigt, Luftstreifen)
//       640        AUFPRALL: Blitzkreuz und Stern (weiß → gelb → orange), zwei Druckringe, Trümmer/Funken, Rauchwölkchen, der Held zittert kurz im Ziel
//     800–1100     der Held springt in einem Bogen zurück an seinen Platz und vollendet dabei die Drehung (360°), setzt auf, kleiner Staubring; der echte Platz wird wieder sichtbar
//  DREHUNG: Pixelart-Drehung auf dem Raster des Sprites — jede Pose in 22,5°-Schritten wird PIXELGENAU auf Sprite-Auflösung berechnet (Rückwärtsabbildung, nächster Nachbar, nur vorhandene Farben,
//  keine Mischfarben, kein Weichzeichnen) und dann ganzzahlig vergrößert, wie ein von Hand gezeichneter Drehsprung (Bildwechsel im 30-Hz-Takt).
//  PIXELGRÖSSE: Held in seinem Hero-Pixel (Breite des `.hero-idle-canvas` / Frame-Breite, wie Serket/app-fx-91); Rasterzelle der Effekte S = max(2, round(Hero-Pixel)); Positionen rasten auf S, kein Alpha
//  (Mischen nur als Bayer-Dither), harte Kanten, Farben aus der Palette.
//  Rückfall (Animationen aus, Retro, `__ppFx105Aus`, kein Held-Sprite/Zone): Start gibt false zurück — der Server wartet gleich lang, der Held bleibt einfach stehen.
//  Klänge: Absprung `attack_ram` + `slash`; Drehung `slash` (hoch); Sturzflug `slash` (tief); Aufprall `heavy_impact` + `damage` + `pull_crack`; Rückkehr `placement`.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const SPRUNG_MS = 440, FLUG_MS = 200, STEHT_MS = 160, RUECK_MS = 300, STAUB_MS = 233, MAX_MS = 6000;   // SPRUNG/FLUG deckt sich mit epic-entrance.js
  const T_HIT = SPRUNG_MS + FLUG_MS;
  const T_BACK = T_HIT + STEHT_MS;
  const T_ENDE = T_BACK + RUECK_MS;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  // Palettenfarben (data/palette.json; `anwenden.js` rastet Abweichungen ein)
  const F = { weiss: '#f9ecb3', gelb: '#ffd066', orange: '#e37435', rot: '#c80000', dunkel: '#780000', staub: '#c5b7a0', staubDunkel: '#7f7f7f' };
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rd = Math.round;
  const aus = (x) => 1 - (1 - k01(x)) * (1 - k01(x));          // ease-out
  const ein = (x) => k01(x) * k01(x);                          // ease-in
  const glatt = (u) => { u = k01(u); return u * u * (3 - 2 * u); };
  const hash = (a, b) => { let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const dichtOk = (x, y, sicht) => sicht >= 0.99 || (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16 <= sicht;
  let ST = null;

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) return setTimeout(f, ms); f();
    return null;
  }
  function erlaubt() { return !(root.__ppFx105Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };

  function aufraeumen(s) {
    s = s || ST;
    if (!s) return;
    if (ST === s) ST = null;
    s.tot = true;
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    (s.zeitgeber || []).forEach((h) => { try { clearTimeout(h); } catch (e) { /* weg */ } });
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
    try {
      if (s.platz) {
        s.platz._ppEpic = false;
        if (s.platz.isConnected && s.platz.style.visibility === 'hidden') s.platz.style.visibility = '';
      }
    } catch (e) { /* weg */ }
  }

  /** Sprite-Daten des Helden: Frame in eine kleine Leinwand, Umriss (Alpha), Mittelpunkt für die Drehung. */
  function spriteVorbereiten(E, frame) {
    const meta = E.meta, fw = meta.frameWidth, fh = meta.frameHeight, vert = meta.layout === 'vertical';
    const c = document.createElement('canvas'); c.width = fw; c.height = fh;
    const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false;
    g.drawImage(E.img, vert ? 0 : frame * fw, vert ? frame * fh : 0, fw, fh, 0, 0, fw, fh);
    const d = g.getImageData(0, 0, fw, fh).data;
    let x0 = fw, x1 = -1, y0 = fh, y1 = -1;
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) if (d[(y * fw + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) { x0 = 0; x1 = fw - 1; y0 = 0; y1 = fh - 1; }
    // Mittelpunkt auf dem halben Pixelraster (Umriss [x0, x1+1) → Mitte); damit ist die 180°-Drehung ein exaktes Spiegeln der Pixel
    return { c, g, data: d, fw, fh, bx0: x0, bx1: x1 + 1, by0: y0, by1: y1 + 1, cx: (x0 + x1 + 1) / 2, cy: (y0 + y1 + 1) / 2 };
  }

  /** Pose bei `schritt` × 22,5° (0..16): Pixel-Drehung um (cx, cy) auf Sprite-Auflösung, nächster Nachbar. Liefert { c, ox, oy } (Drehpunkt in der Pose-Leinwand). */
  function pose(s, schritt) {
    const SP = s.sp;
    const st = ((schritt % 16) + 16) % 16;
    if (st === 0) return { c: SP.c, ox: SP.cx, oy: SP.cy };
    if (s.posen[st]) return s.posen[st];
    const D = Math.ceil(Math.hypot(SP.fw, SP.fh)) + 2;
    const out = document.createElement('canvas'); out.width = D; out.height = D;
    const og = out.getContext('2d'); og.imageSmoothingEnabled = false;
    const id = og.createImageData(D, D), od = id.data;
    const w = st * Math.PI / 8, co = Math.cos(w), si = Math.sin(w);
    for (let y = 0; y < D; y++) {
      for (let x = 0; x < D; x++) {
        const dx = x + 0.5 - D / 2, dy = y + 0.5 - D / 2;
        const sx = Math.floor(SP.cx + dx * co + dy * si + (st === 8 ? 1e-6 : 0)), sy = Math.floor(SP.cy - dx * si + dy * co + (st === 8 ? 1e-6 : 0));
        if (sx < 0 || sy < 0 || sx >= SP.fw || sy >= SP.fh) continue;
        const a = (sy * SP.fw + sx) * 4, b = (y * D + x) * 4;
        if (SP.data[a + 3] === 0) continue;
        od[b] = SP.data[a]; od[b + 1] = SP.data[a + 1]; od[b + 2] = SP.data[a + 2]; od[b + 3] = 255;
      }
    }
    og.putImageData(id, 0, 0);
    return (s.posen[st] = { c: out, ox: D / 2, oy: D / 2 });
  }
  function maleHeld(s, px, py, schritt) {
    const p = pose(s, schritt), P = s.P;
    s.g.drawImage(p.c, 0, 0, p.c.width, p.c.height, rd(px - p.ox * P), rd(py - p.oy * P), Math.max(1, rd(p.c.width * P)), Math.max(1, rd(p.c.height * P)));
  }

  function zelle(s, x, y, farbe, w, h) { s.g.fillStyle = farbe; s.g.fillRect(x * s.S, y * s.S, (w || 1) * s.S, (h || 1) * s.S); }

  /** Staubring auf dem Boden (ellipsenförmig, harte Quadrate). */
  function staubring(s, x, y, a, gross) {
    const { S } = s;
    const sx = rd(x / S), sy = rd(y / S), rr = (3 + a * (gross ? 12 : 8));
    for (let i = 0; i < 14; i++) {
      if ((i + Math.floor(a * 7)) & 1) continue;
      const w = (i / 14) * Math.PI * 2;
      const kl = a < 0.5 ? 2 : 1;
      zelle(s, sx + rd(Math.cos(w) * rr), sy + rd(Math.sin(w) * rr * 0.4), i % 3 === 0 ? F.staub : i % 3 === 1 ? F.staubDunkel : F.weiss, kl, kl);
    }
  }

  function aufprall(s, x, y, a) {
    // a = ms seit dem Aufprall (Zellen-Koordinaten x, y)
    if (a < 0 || a > 640) return;
    const q = a / 640;
    if (a < 170) {                                                                   // Blitzkreuz + Stern
      const r = 4 + rd(aus(a / 170) * 14);
      for (let i = -r; i <= r; i++) { zelle(s, x + i, y, F.weiss); zelle(s, x, y + i, F.weiss); }
      for (let j = -r + 3; j <= r - 3; j++) for (let i = -r + 3; i <= r - 3; i++) {
        const dd = Math.abs(i) + Math.abs(j);
        if (dd <= r - 3) zelle(s, x + i, y + j, dd < 3 ? F.weiss : dd < 7 ? F.gelb : F.orange);
      }
    }
    for (let ring = 0; ring < 2; ring++) {                                           // zwei Druckringe
      const qq = q - ring * 0.12;
      if (qq < 0 || qq > 0.95) continue;
      const r0 = rd(aus(qq) * (16 + ring * 7));
      if (r0 < 2) continue;
      for (let ang = 0; ang < 64; ang++) {
        const w = (ang / 64) * Math.PI * 2;
        const px = x + rd(Math.cos(w) * r0), py = y + rd(Math.sin(w) * r0 * 0.78);
        if (dichtOk(px, py, 0.85 - qq * 0.6)) zelle(s, px, py, ring ? F.orange : F.gelb);
      }
    }
    for (let k = 0; k < 18; k++) {                                                   // Trümmer / Funken mit Schwerkraft
      const w = hash(k, 21) * Math.PI * 2, v = 14 + hash(k, 22) * 30, tt = a / 1000;
      if (tt > 0.22 + hash(k, 23) * 0.36) continue;
      const px = x + rd(Math.cos(w) * v * tt * 1.7), py = y + rd(Math.sin(w) * v * tt * 1.3 + 46 * tt * tt);
      const g = hash(k, 24) < 0.4 ? 2 : 1;
      zelle(s, px, py, k % 3 === 0 ? F.gelb : k % 3 === 1 ? F.orange : F.staub, g, g);
    }
    for (let k = 0; k < 5; k++) {                                                    // Rauchwölkchen (Dither)
      const w = hash(k, 31) * Math.PI * 2, tt = q;
      const cx = x + rd(Math.cos(w) * (6 + tt * 12)), cy = y + rd(Math.sin(w) * (4 + tt * 6)) - rd(tt * 8);
      const rr = 2 + rd(tt * 3);
      for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr && dichtOk(cx + i, cy + j, 0.6 - tt * 0.5)) zelle(s, cx + i, cy + j, k & 1 ? F.staub : F.staubDunkel);
    }
  }

  function luftstreifen(s, px, py, p) {
    // Streifen über dem fallenden Held (zwei Zeilen Dither-Striche)
    const { S, P } = s;
    for (let i = 0; i < 5; i++) {
      const dx = rd((i - 2) * 4 * P / S), len = 5 + (i & 1) * 4;
      const sx = rd(px / S) + dx, sy = rd(py / S) - rd(s.kopfAbst * P / S) - 3 - ((i * 3) & 3);
      for (let j = 0; j < len; j++) if (dichtOk(sx, sy - j, 0.9 - j * 0.1)) zelle(s, sx, sy - j, j < 2 ? F.weiss : F.gelb);
    }
  }

  function zeichne(s, t) {
    const { g, S, P } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    const F0 = mitte(s.heroEl), Z = mitte(s.tgtEl);
    if (!s.tgtEl.isConnected && s.o.tgtSel) { const el = document.querySelector(s.o.tgtSel); if (el) s.tgtEl = el; }
    const SP = s.sp, kopf = (SP.cy - SP.by0) * P;                            // Abstand Drehpunkt → Kopfspitze (aufrecht, in Bildschirm-Pixeln)
    s.kopfAbst = SP.cy - SP.by0;
    const H0 = { x: F0.x + (SP.cx - s.H.mitteX) * P, y: F0.y + (SP.cy - s.H.fussY) * P };         // Drehpunkt des Helden an seinem Platz
    const I = { x: Z.x, y: Z.y - Z.h * 0.12 };                                                      // Treffpunkt (Körper der Kreatur)
    const Dend = { x: I.x, y: I.y - kopf + S * 2 };                                                 // Drehpunkt beim Aufprall: Kopfspitze (unten) steckt im Ziel
    const hoch = Math.max(S * 26, Z.h * 1.15);
    const A = { x: H0.x + (I.x - H0.x) * 0.82, y: Math.max(kopf + S * 3, Dend.y - hoch) };            // Scheitelpunkt des Sprungs
    let px, py, schritt = 0, zitter = false;

    if (t < SPRUNG_MS) {
      const u = t / SPRUNG_MS;
      px = H0.x + (A.x - H0.x) * glatt(u);
      py = H0.y + (A.y - H0.y) * aus(u);
      schritt = rd(8 * glatt((u - 0.12) / 0.8));                                                    // 0 → 180° in der Luft
    } else if (t < T_HIT) {
      const u = (t - SPRUNG_MS) / FLUG_MS;
      px = A.x + (Dend.x - A.x) * ein(u);
      py = A.y + (Dend.y - A.y) * ein(u);
      schritt = 8;
    } else if (t < T_BACK) {
      px = Dend.x; py = Dend.y; schritt = 8; zitter = true;
    } else {
      const u = (t - T_BACK) / RUECK_MS;
      const e = glatt(u);
      px = Dend.x + (H0.x - Dend.x) * e;
      py = Dend.y + (H0.y - Dend.y) * e - Math.sin(Math.PI * k01(u)) * (S * 16);
      schritt = 8 + rd(8 * glatt((u - 0.05) / 0.85));                                               // 180° → 360°
    }
    if (zitter) { const n = Math.floor((t - T_HIT) / (TAKT * 1)) & 3; px += (n === 1 ? S : n === 3 ? -S : 0); py += (n === 2 ? -S : 0); }
    px = rd(px / S) * S; py = rd(py / S) * S;

    // Luftstreifen im Sturzflug
    if (t >= SPRUNG_MS && t < T_HIT) luftstreifen(s, px, py, (t - SPRUNG_MS) / FLUG_MS);
    maleHeld(s, px, py, schritt);

    // Aufprall
    if (t >= T_HIT) {
      if (!s.hit) {
        s.hit = true;
        const sx = rd(I.x / S), sy = rd(I.y / S);
        s.hitZ = { x: sx, y: sy };
      }
      aufprall(s, s.hitZ.x, s.hitZ.y, t - T_HIT);
    }
    // Landung zu Hause: Staubring
    if (t >= T_ENDE - 20) {
      const a = (t - (T_ENDE - 20)) / STAUB_MS;
      if (a >= 0 && a < 1) staubring(s, F0.x, F0.y, a, false);
    }
    // Held-Platz wieder freigeben, sobald er wieder gezeichnet wird
    if (t >= T_ENDE + STAUB_MS * 0.5 || (t >= T_ENDE && !s.freigegeben)) {
      if (!s.freigegeben && t >= T_ENDE) { s.freigegeben = true; if (s.platz.isConnected) s.platz.style.visibility = ''; s.platz._ppEpic = false; }
    }
    if (t >= T_ENDE + STAUB_MS) { aufraeumen(s); return false; }
    return true;
  }

  /** `o`: { heroEl, tgtEl, tgtSel } — false, wenn nichts gezeigt werden kann (Rückfall: der Held bleibt stehen). */
  root.ppFx105Start = function (o) {
    try {
      if (!erlaubt() || !o || !o.heroEl || !o.tgtEl) return false;
      if (ST) aufraeumen(ST);
      const platz = o.heroEl._ppFigurPlatz, E = platz && platz._ppEintrag;
      if (!platz || !platz.isConnected || !E || !E.img || !E.meta || platz.style.display === 'none') return false;
      const meta = E.meta, kern = E.kern || {}, fw = meta.frameWidth, fh = meta.frameHeight;
      const zahl = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
      const x0 = kern.x0 != null ? kern.x0 : 0, x1 = kern.x1 != null ? kern.x1 : fw;
      const H = { mitteX: zahl(meta.anchorX) ?? zahl(meta.faceX) ?? zahl(kern.kopfX) ?? (x0 + Math.max(1, x1 - x0) / 2), fussY: zahl(meta.footY) ?? (kern.y1 != null ? kern.y1 : fh) };
      const cvH = platz.querySelector('canvas.hero-idle-canvas'), rH = cvH ? cvH.getBoundingClientRect() : null;
      const ph = rH && rH.width > 0 ? rH.width / fw : (root.ppFxHeldPixel ? root.ppFxHeldPixel(o.heroEl).px : 3);
      const S = Math.max(2, rd(ph));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = ST = { tot: false, o, heroEl: o.heroEl, tgtEl: o.tgtEl, platz, E, H, P: ph, S, W, Hh, cvs, g, posen: {}, zeitgeber: [], t0: performance.now(), hit: false };
      s.sp = spriteVorbereiten(E, platz._ppFrame | 0);
      platz._ppEpic = true; platz.style.visibility = 'hidden';
      const T = (ms, name, opts) => { const h = klang(name, opts, ms); if (h) s.zeitgeber.push(h); };
      T(0, 'attack_ram', { rate: 1.1, volume: 0.35 });
      T(40, 'slash', { rate: 1.3, volume: 0.3 });
      T(SPRUNG_MS * 0.4, 'slash', { rate: 1.6, volume: 0.28 });
      T(SPRUNG_MS - 20, 'slash', { rate: 0.8, volume: 0.35 });
      T(T_HIT, 'heavy_impact', { rate: 0.8, volume: 0.6 });
      T(T_HIT + 20, 'damage', { rate: 0.9, volume: 0.35 });
      T(T_HIT + 50, 'pull_crack', { rate: 1.1, volume: 0.35 });
      T(T_ENDE - 20, 'placement', { volume: 0.45 });
      s.sicher = setTimeout(() => aufraeumen(s), MAX_MS);
      const raf = root.ppTaktRaf || root.requestAnimationFrame;
      let nr = -1;
      const schritt = () => {
        if (s.tot) return;
        const jetzt = performance.now(), n = Math.floor(jetzt / TAKT);
        if (n !== nr) {
          nr = n;
          try { if (!zeichne(s, jetzt - s.t0)) return; } catch (err) { aufraeumen(s); return; }
        }
        raf(schritt);
      };
      schritt();
      return !s.tot;
    } catch (err) { try { aufraeumen(); } catch (e) { /* weg */ } return false; }
  };
  root.ppFx105Aktiv = () => !!(ST && !ST.tot);
})(window);
