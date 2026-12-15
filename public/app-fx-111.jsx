// app-fx-111: Unholy Combination — dunkle Magie hüllt die geopferte Creature ein; ihr Idle-Sprite verwandelt sich danach fließend in den der neuen Creature (Idle → Idle). Pixelart, 30 Bilder/s.
//
// ═════════════════════════════════════════════════════════════════
//  Server (cards/effects/unholy-combination.js) schickt `play_unholy_combination` (Handler in app-board.jsx):
//   `{ kind, owner, heroIdx, zoneSlot, from, to? }`; `zoneSlot` ≥ 0 = Support-Zone des Opfers.
//     envelop  Das Opfer steht noch. Seine echte Figur wird verborgen, ihr Sprite HIER gemalt (Geist), damit die Szene auch nach dem Tod (still, ohne Einäscherung) weiterläuft.
//              Dunkle Magie: Runenring am Boden, zwei Spiralbänder winden sich hoch (hinter und vor dem Sprite), Rauch, Funken; der Sprite dunkelt im Dither ein. ENVELOP_MS lang, dann hält die Szene.
//     morph    (MORPH_MS) Eine wellige Energielinie wandert vom Boden nach oben: darunter der neue Sprite (aus dem Dunkel in Farbe), darüber der alte (ins Dunkel). Beide Idle-Animationen laufen weiter.
//              Danach hält der neue Sprite im Nachhall der Magie, bis `done` kommt (die echte Figur liegt dann an derselben Stelle, im selben Maßstab).
//     done     Die Szene klingt aus (Magie löst sich im Dither auf).   abort  Fizzle/Negation: der Geist löst sich im Schachbrett-Dither auf.
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der Reihe (`ppFxHeldPixel`, gerundet, mind. 2); Sprites im Creature-Maßstab des Brettes (`meta.boardScale` × Hero-Pixel, auf 1/8 gerundet), Fußpunkt auf S gerastet.
//  Kein Drehen, kein Alpha (Mischung als Bayer-Dither), eine fensterfüllende Leinwand, nur beim Bildwechsel gezeichnet. Die Verwandlung rechnet je Zelle (S×S) mit ImageData: ein Quellbild je Zelle.
//  Rückfall (Animationen aus, Retro, `__ppFx111Aus`, Sheet fehlt): keine/verkürzte Szene — der Server wartet dieselbe Zeit, der Zauber wirkt trotzdem.
//  Klänge (jeder Bildzeitpunkt hat einen): Umhüllen `elem_dark` (tief ×2) + `pull_sparkle`; Verwandlung `elem_dark` (sehr tief), `summon`, `pull_sparkle`, `status_remove`, Landung `heavy_impact`; Auflösen `status_remove`.
//  `ENVELOP_MS`/`MORPH_MS` stehen auch als `PP_FX111` bereit; das Skript spiegelt sie — gemeinsam ändern.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const ENVELOP_MS = 900, MORPH_MS = 1500, ABBRUCH_MS = 600, AUSKLANG_MS = 450, SICHER_MS = 90000;
  root.PP_FX111 = { ENVELOP_MS, MORPH_MS };
  // Dunkle Magie: fast schwarz → tiefes Violett → grelles Lila, dazu ein Stich Magenta und Weiß für Funken
  const DUNKEL = ['#08060c', '#2e0a51', '#47117e', '#6618b4', '#a040ff', '#d6b3f9'];
  const MAGENTA = '#fc69c6', WEISS = '#ffffff';
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rd = Math.round;
  const hash = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822507); n = Math.imul(n ^ (n >>> 13), 3266489909); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  const SZENEN = new Map();   // Zonen-Selektor → laufende Szene
  const hex = (c) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const DUNKEL_RGB = DUNKEL.map(hex), MAGENTA_RGB = hex(MAGENTA), WEISS_RGB = hex(WEISS);

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) setTimeout(f, ms); else f();
  }
  function erlaubt() {
    return !(root.__ppFx111Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false || !root.HeroIdleAnims);
  }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };
  const bay = (cx, cy, ph) => BAYER[((cy + ph) & 3) * 4 + ((cx + (ph >> 2)) & 3)];

  /** Platzierung eines Sheets wie in `HeroIdleSprite` (siehe app-fx-92/109). */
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
  function echteFigur(el) {
    try {
      const platz = el._ppFigurPlatz;
      const cv = platz && platz.isConnected ? platz.querySelector('canvas.hero-idle-canvas') : null;
      const eintrag = platz && platz._ppEintrag;
      if (!cv || !eintrag || !eintrag.meta || !eintrag.img || platz.style.display === 'none') return null;
      if (!(eintrag.meta.frameWidth > 0)) return null;
      const rc = cv.getBoundingClientRect();
      if (!(rc.width > 0)) return null;
      return { platz, rc, eintrag, f0: platz._ppFrame | 0 };
    } catch (e) { return null; }
  }
  function fussAnteil(el) {
    try {
      const label = el.closest('[data-support-owner]') && el.closest('[data-support-owner]').getAttribute('data-support-owner');
      const zonen = label ? document.querySelectorAll('[data-support-zone][data-support-owner="' + label + '"]') : [];
      for (const z of zonen) {
        const f = echteFigur(z);
        if (!f) continue;
        const E = platzierung(f.eintrag), zm = mitte(z), P0 = f.rc.width / E.fw;
        const a = (f.rc.top + E.fussY * P0 - zm.y) / Math.max(1, zm.h);
        if (a > -0.2 && a < 0.7) return a;
      }
    } catch (e) { /* Standard */ }
    return 0.3;
  }
  function holeSheet(name, fertig) {
    try {
      const HA = root.HeroIdleAnims, key = HA.kreaturKey(name), ein = HA.schonDa(key);
      if (ein && ein.meta && ein.img) { fertig(ein); return; }
      Promise.resolve(HA.hole(key)).then((e) => { if (e && e.meta && e.img) fertig(e); }).catch(() => { /* ohne Sheet: nur Magie */ });
    } catch (e) { /* ohne Sheet */ }
  }

  function freigeben(s) {
    try { if (s.platz && s.platz._ppUnholy) { s.platz._ppUnholy = false; if (s.platz.isConnected && s.platz.style.visibility === 'hidden') s.platz.style.visibility = ''; } } catch (e) { /* weg */ }
  }
  function aufraeumen(s) {
    if (!s || s.tot) return;
    s.tot = true;
    if (SZENEN.get(s.sel) === s) SZENEN.delete(s.sel);
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
    freigeben(s);
  }

  /** Sprite-Daten (Maßstab, Abmessungen in Zellen) für das Sheet `e` in dieser Szene. */
  function spriteDaten(s, e) {
    const E = platzierung(e), P = Math.max(0.5, Math.round(s.phHeim * E.massstab * 8) / 8);
    return { E, P, hoch: Math.ceil(E.fussY * P / s.S) + 1, links: Math.ceil(E.mitteX * P / s.S) + 1, rechts: Math.ceil((E.fw - E.mitteX) * P / s.S) + 1, runter: Math.ceil((E.fh - E.fussY) * P / s.S) + 1 };
  }

  /** Leinwände und Rechenfläche (Box um den Fußpunkt) der Szene neu bemessen, sobald ein Sprite dazukommt. */
  function boxNeu(s) {
    const S = s.S, sp = [s.A, s.B].filter(Boolean);
    const L = Math.max(10, ...sp.map((d) => d.links)) + 2, R = Math.max(10, ...sp.map((d) => d.rechts)) + 2;
    const U = Math.max(14, ...sp.map((d) => d.hoch)) + 6, D = Math.max(2, ...sp.map((d) => d.runter)) + 5;
    s.ncx = L + R; s.ncy = U + D; s.fussZeile = U; s.mitteSpalte = L;
    s.bw = s.ncx * S; s.bh = s.ncy * S; s.ax = L * S; s.ay = U * S;
    for (const k of ['ca', 'cb', 'co']) { s[k] = document.createElement('canvas'); s[k].width = s.bw; s[k].height = s.bh; }
    s.ga = s.ca.getContext('2d', { willReadFrequently: true }); s.gb = s.cb.getContext('2d', { willReadFrequently: true }); s.go = s.co.getContext('2d');
    for (const gg of [s.ga, s.gb, s.go]) gg.imageSmoothingEnabled = false;
    s.out = s.go.createImageData(s.bw, s.bh);
    s.codes = new Int8Array(s.ncx * s.ncy);
    s.hMax = Math.max(...sp.map((d) => d.hoch), 12);
  }

  // ───────────────────────── Szene beginnen / Ereignisse ─────────────────────────
  function neueSzene(o) {
    const el = o.el;
    const zm = mitte(el);
    const reihe = (m) => (root.ppFxHeldPixel ? root.ppFxHeldPixel({ x: m.x, y: m.y }).px : 3);
    const phHeim = reihe(zm), S = Math.max(2, rd(phHeim));
    const live = echteFigur(el);
    let fuss;
    if (live) { const E0 = platzierung(live.eintrag), P0 = live.rc.width / E0.fw; fuss = live.rc.top + E0.fussY * P0 - zm.y; }
    else fuss = zm.h * fussAnteil(el);
    const W = Math.max(64, root.innerWidth), Hh = Math.max(64, root.innerHeight);
    const cvs = document.createElement('canvas');
    cvs.width = W; cvs.height = Hh;
    cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
    cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
    document.body.appendChild(cvs);
    const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
    const t0 = performance.now();
    const s = {
      tot: false, sel: o.sel, el, cvs, g, W, Hh, S, phHeim, zm, fussPx: fuss, t0, phase: 'ein', tPhase: t0, A: null, B: null, f0A: live ? live.f0 : 0, f0B: 0,
      platz: live ? live.platz : null, klein: false, ncx: 0, ncy: 0,
    };
    try { s.klein = !!(root.matchMedia && root.matchMedia('(pointer: coarse) and (max-height: 600px)').matches); } catch (e) { s.klein = false; }
    SZENEN.set(o.sel, s);
    s.sicher = setTimeout(() => aufraeumen(s), SICHER_MS);
    if (o.von) holeSheet(o.von, (e) => { if (s.tot) return; s.A = spriteDaten(s, e); boxNeu(s); });
    else boxNeu(s);
    const raf = root.ppTaktRaf || root.requestAnimationFrame;
    let nr = -1;
    const schritt = () => {
      if (s.tot) return;
      const jetzt = performance.now(), nn = Math.floor(jetzt / TAKT);
      if (nn !== nr) { nr = nn; try { zeichne(s, jetzt); } catch (err) { aufraeumen(s); return; } }
      raf(schritt);
    };
    schritt();
    return s;
  }

  /** Ereignis des Servers. `o`: { kind, el, sel, von, nach }. Gibt false zurück, wenn nichts gezeigt wird. */
  root.ppFx111Ereignis = function (o) {
    try {
      if (!o || !o.el) return false;
      if (o.kind === 'envelop') {
        if (!erlaubt()) return false;
        const alt = SZENEN.get(o.sel); if (alt) aufraeumen(alt);
        const s = neueSzene(o);
        if (s.platz) s.platz._ppUnholy = true;   // verborgen wird sie, sobald der Geist (Sprite) gemalt werden kann
        klang('elem_dark', { rate: 0.55, volume: 1.0 }, 0);
        klang('elem_dark', { rate: 0.72, volume: 0.7 }, 300);
        klang('pull_sparkle', { rate: 0.6, volume: 0.6 }, 520);
        return true;
      }
      let s = SZENEN.get(o.sel);
      if (o.kind === 'morph') {
        if (!erlaubt()) return false;
        if (!s) s = neueSzene({ ...o, kind: 'envelop' });   // Rückfall: nur die Verwandlung (z. B. Neuladen mitten im Zug)
        s.phase = 'morph'; s.tPhase = performance.now();
        holeSheet(o.nach, (e) => { if (s.tot) return; s.B = spriteDaten(s, e); boxNeu(s); });
        klang('elem_dark', { rate: 0.5, volume: 1.0 }, 0);
        klang('summon', { rate: 0.7, volume: 0.55 }, 450);
        klang('pull_sparkle', { rate: 0.9, volume: 0.7 }, 800);
        klang('status_remove', { rate: 0.7, volume: 0.5 }, 1050);
        klang('heavy_impact', { rate: 0.85, volume: 0.45 }, MORPH_MS - 80);
        return true;
      }
      if (!s) return false;
      if (o.kind === 'done') { s.phase = 'ausklang'; s.tPhase = performance.now(); return true; }
      if (o.kind === 'abort') { s.phase = 'abbruch'; s.tPhase = performance.now(); klang('status_remove', { rate: 0.8, volume: 0.5 }, 0); return true; }
    } catch (err) { /* nur Optik */ }
    return false;
  };
  root.ppFx111Aktiv = () => SZENEN.size > 0;

  // ───────────────────────── Zeichnen ─────────────────────────
  /** Rechnet die Zellen-Codes: 0 alt · 1 alt dunkel · 2 Energielinie · 3 neu dunkel · 4 neu · −1 leer. */
  function zellen(s, t) {
    const { ncx, ncy, codes, fussZeile, mitteSpalte } = s;
    const tp = t - s.tPhase, ph = Math.floor(t / 133);
    for (let cy = 0; cy < ncy; cy++) {
      const h = fussZeile - cy - 0.5;
      for (let cx = 0; cx < ncx; cx++) {
        const u = cx + 0.5 - mitteSpalte, b = bay(cx, cy, ph);
        let c;
        if (s.phase === 'morph') {
          const prog = k01(tp / MORPH_MS), front = -3 + prog * (s.hMax + 14);
          const wave = 2.2 * Math.sin(u * 0.55 + t / 110) + 1.3 * Math.sin(u * 1.4 - t / 65 + h * 0.2);
          const d = h + wave - front;
          c = d > 9 ? 0 : d > 4 ? (b < 0.5 ? 1 : 0) : d > 0 ? 1 : d > -1.5 ? 2 : d > -4 ? 3 : d > -9 ? (b < 0.5 ? 3 : 4) : 4;
          if (prog >= 1) c = 4;
        } else if (s.phase === 'ausklang') {
          c = b < 0.4 * (1 - k01(tp / AUSKLANG_MS)) ? 3 : 4;
        } else if (s.phase === 'abbruch') {
          const a = k01(tp / ABBRUCH_MS);
          c = b < a * 1.1 ? -1 : 1;
        } else {   // 'ein': Dunkel kriecht vom Boden hoch, danach pulsiert es
          const ein = k01(tp / ENVELOP_MS), reich = ein * (s.A ? s.A.hoch : 20) * 1.1;
          const grund = 0.62 * ein * (0.85 + 0.15 * Math.sin(t / 160));
          c = b < (h < reich ? grund : grund * 0.25) ? 1 : 0;
        }
        codes[cy * ncx + cx] = c;
      }
    }
  }

  const rampe = (lum) => (lum < 0.25 ? DUNKEL_RGB[0] : lum < 0.5 ? DUNKEL_RGB[1] : lum < 0.75 ? DUNKEL_RGB[2] : DUNKEL_RGB[3]);

  /** Setzt aus beiden Sprite-Frames das Bild der Szene zusammen (ein Quellbild je Zelle) und legt es auf die Hauptleinwand. */
  function komponiere(s, t) {
    const { S, bw, bh, ncx, codes, out } = s;
    const frameA = s.A ? (s.f0A + Math.floor(Math.max(0, t - s.t0) / s.A.E.ms)) % s.A.E.frames : 0;
    const frameB = s.B ? Math.floor(Math.max(0, t - s.t0) / s.B.E.ms) % s.B.E.frames : 0;
    s.ga.clearRect(0, 0, bw, bh); s.gb.clearRect(0, 0, bw, bh);
    if (s.A) maleFrame(s.ga, s.A.E, frameA, s.ax, s.ay, s.A.P);
    if (s.B) maleFrame(s.gb, s.B.E, frameB, s.ax, s.ay, s.B.P);
    const da = s.ga.getImageData(0, 0, bw, bh).data, db = s.gb.getImageData(0, 0, bw, bh).data, o = out.data;
    const glut = (Math.floor(t / TAKT) & 3) < 2;
    for (let y = 0; y < bh; y++) {
      const zr = ((y / S) | 0) * ncx;
      for (let x = 0; x < bw; x++) {
        const c = codes[zr + ((x / S) | 0)], i = (y * bw + x) * 4;
        if (c < 0) { o[i + 3] = 0; continue; }
        const a = da[i + 3] > 127, b = db[i + 3] > 127;
        if (c === 2) {   // Energielinie: überall, wo einer der Sprites etwas hat
          if (!a && !b) { o[i + 3] = 0; continue; }
          const w = ((((x / S) | 0) + ((y / S) | 0)) & 1) ? (glut ? WEISS_RGB : DUNKEL_RGB[5]) : (glut ? DUNKEL_RGB[5] : MAGENTA_RGB);
          o[i] = w[0]; o[i + 1] = w[1]; o[i + 2] = w[2]; o[i + 3] = 255; continue;
        }
        const nimmNeu = c >= 3, ok = nimmNeu ? b : a, src = nimmNeu ? db : da;
        if (!ok) { o[i + 3] = 0; continue; }
        let r = src[i], g = src[i + 1], bl = src[i + 2];
        if (c === 1 || c === 3) {
          const lum = (r * 0.3 + g * 0.59 + bl * 0.11) / 255, d = rampe(lum);
          r = d[0]; g = d[1]; bl = d[2];
        }
        o[i] = r; o[i + 1] = g; o[i + 2] = bl; o[i + 3] = 255;
      }
    }
    s.go.putImageData(out, 0, 0);
  }

  const blk = (g, S, x, y, n, farbe) => { g.fillStyle = farbe; g.fillRect(rd(x / S) * S, rd(y / S) * S, S * n, S * n); };

  /** Magie hinter (`vorn` = false) oder vor dem Sprite. */
  function magie(s, t, vorn, st) {
    const { g, S } = s, hx = s.hx, hy = s.hy;
    const tp = t - s.tPhase, klein = s.klein;
    const aufbau = s.phase === 'ein' ? k01(tp / ENVELOP_MS) : 1;
    const abkling = s.phase === 'abbruch' ? 1 - k01(tp / ABBRUCH_MS) : s.phase === 'ausklang' ? 1 - k01(tp / AUSKLANG_MS) : 1;
    const stark = (s.phase === 'morph' ? 1.35 : 1) * abkling;
    const hA = s.A ? s.A.hoch : 18, hB = s.B ? s.B.hoch : hA;
    const H = (s.phase === 'morph' ? hA + (hB - hA) * k01(tp / MORPH_MS) : (s.phase === 'ausklang' || s.phase === 'abbruch') && s.B ? hB : hA) * S;   // die Magie folgt der Größe des Sprites
    // 0) Dunkle Lache am Boden (Schachbrett-Dither, innen voll): wächst beim Umhüllen, hält, löst sich beim Abklingen im Dither auf
    if (!vorn) {
      const pr = (10 + 8 * aufbau) * S * Math.sqrt(abkling), pry = pr * 0.3, R = Math.ceil(pr / S);
      for (let dy = -Math.ceil(pry / S); dy <= Math.ceil(pry / S); dy++) {
        for (let dx = -R; dx <= R; dx++) {
          const d = (dx * dx) / ((pr / S) * (pr / S)) + (dy * dy) / ((pry / S) * (pry / S));
          if (d > 1) continue;
          const px = Math.round(hx / S) + dx, py = Math.round(hy / S) + dy + 1;
          if (d > 0.55 && ((px + py + Math.floor(t / 133)) & 1)) continue;
          if (d > 0.85 && ((px + 2 * py) & 3)) continue;
          g.fillStyle = d < 0.4 ? DUNKEL[0] : DUNKEL[1];
          g.fillRect(px * S, py * S, S, S);
        }
      }
    }
    // 1) Runenring am Boden: Segmente laufen herum; hinten der obere, vorn der untere Halbbogen
    {
      const rx = (12 + 5 * aufbau) * S * (s.phase === 'morph' ? 1 + 0.12 * Math.sin(t / 90) : 1), ry = rx * 0.3, n = klein ? 30 : 48;
      for (let i = 0; i < n; i++) {
        const w = (i / n) * Math.PI * 2 + t / 600, sy = Math.sin(w), front = sy > 0;
        if (front !== vorn) continue;
        if ((i + Math.floor(t / TAKT / 3)) % 4 === 0 && abkling > 0.2) continue;   // Lücken, die wandern
        if (hash(i * 7 + 3) > aufbau * abkling * 1.3) continue;
        blk(g, S, hx + Math.cos(w) * rx, hy + sy * ry + S, vorn ? 2 : 1, i % 4 === 0 ? DUNKEL[5] : i % 2 ? DUNKEL[4] : DUNKEL[3]);
      }
      // Runenstriche (kleine Kreuze) auf dem Ring
      if (!vorn && aufbau > 0.4) for (let i = 0; i < 6; i++) {
        const w = (i / 6) * Math.PI * 2 - t / 900, x = hx + Math.cos(w) * rx * 0.72, y = hy + Math.sin(w) * ry * 0.72 + S;
        if (((i + Math.floor(t / 133)) & 1) === 0) { blk(g, S, x, y, 1, MAGENTA); blk(g, S, x - S, y, 1, DUNKEL[4]); blk(g, S, x + S, y, 1, DUNKEL[4]); }
      }
    }
    // 2) Zwei Spiralbänder (Doppel-Helix) winden sich am Sprite hoch
    {
      const reich = (s.phase === 'ein' ? aufbau : 1) * H * 1.05, schritte = Math.ceil(reich / S);
      for (let k = 0; k < 2; k++) {
        for (let j = 0; j < schritte; j++) {
          const h = j * S, w = h / S * 0.34 - t / 260 + k * Math.PI, c = Math.cos(w);
          if ((c < 0) === vorn) continue;   // cos < 0 = hinten
          const amp = (7 + 3 * Math.sin(h / S * 0.2 + t / 300)) * S * (1 - 0.35 * (h / Math.max(S, H)));
          const x = hx + Math.sin(w) * amp, y = hy - h;
          const f = 1 - j / Math.max(1, schritte);   // unten kräftiger
          if (hash(j * 13 + k * 5 + Math.floor(t / 100)) > 0.35 + 0.65 * abkling) continue;
          blk(g, S, x, y, f > 0.45 ? 2 : 1, k ? DUNKEL[3] : DUNKEL[4]);
          if (j % 3 === 0) blk(g, S, x, y - S, 1, DUNKEL[5]);
        }
      }
    }
    // 3) Rauchfäden steigen auf (Dither-Blöcke dunkel → violett, werden kleiner)
    {
      const n = klein ? 10 : 18;
      for (let i = 0; i < n; i++) {
        const per = 900 + hash(i * 3 + 1) * 600, u = ((t + hash(i * 11) * per) % per) / per;
        const w = hash(i * 17 + 2) * Math.PI * 2 + u * 2.4, r = (6 + hash(i * 5 + 9) * 8) * S * (1 - 0.3 * u);
        const sy = Math.sin(w), front = sy > 0;
        if (front !== vorn) continue;
        if (hash(i + Math.floor(t / 80)) > aufbau * abkling) continue;
        const x = hx + Math.cos(w) * r, y = hy - u * H * 1.1 + sy * r * 0.3;
        blk(g, S, x, y, u < 0.5 ? 2 : 1, u < 0.3 ? DUNKEL[1] : u < 0.7 ? DUNKEL[2] : DUNKEL[3]);
      }
    }
    // 4) Verwandlung: Energielinie wirft einen Ring (Ellipse) um den Sprite, Funken sprühen weg
    if (s.phase === 'morph' && tp < MORPH_MS) {
      const prog = k01(tp / MORPH_MS), fy = hy - (-3 + prog * (s.hMax + 14)) * S;
      const rx = (9 + 3 * Math.sin(t / 70)) * S, ry = rx * 0.28, n = klein ? 18 : 28;
      for (let i = 0; i < n; i++) {
        const w = (i / n) * Math.PI * 2 + t / 120, sy = Math.sin(w);
        if ((sy > 0) !== vorn) continue;
        blk(g, S, hx + Math.cos(w) * rx, fy + sy * ry, 1, i % 3 === 0 ? WEISS : i % 3 === 1 ? MAGENTA : DUNKEL[5]);
      }
    }
    // 5) Funken: kleine helle Punkte steigen auf (nur vorn gezeichnet)
    if (vorn) {
      const n = klein ? 8 : 16;
      for (let i = 0; i < n; i++) {
        const per = 700 + hash(i * 29) * 500, u = ((t + hash(i * 3 + 8) * per) % per) / per;
        if (hash(i * 7 + Math.floor(t / 130)) > aufbau * abkling * stark) continue;
        const x = hx + (hash(i * 19 + 2) - 0.5) * 22 * S, y = hy - 2 * S - u * H * 1.2;
        if (((i + Math.floor(t / 66)) & 1) === 0) blk(g, S, x, y, 1, i % 3 === 0 ? WEISS : i % 3 === 1 ? DUNKEL[5] : MAGENTA);
      }
    }
  }

  function zeichne(s, t) {
    const { g, S } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    // Zone neu messen (Brett kann sich verschieben)
    if (s.el && !s.el.isConnected && s.sel) { const el = document.querySelector(s.sel); if (el) s.el = el; }
    if (s.el && s.el.isConnected) { const z = mitte(s.el); if (z.w > 0) s.zm = z; }
    s.hx = rd(s.zm.x / S) * S; s.hy = rd((s.zm.y + s.fussPx) / S) * S;
    const tp = t - s.tPhase;
    if (s.phase === 'abbruch' && tp >= ABBRUCH_MS) { aufraeumen(s); return; }
    if (s.phase === 'ausklang' && tp >= AUSKLANG_MS) { aufraeumen(s); return; }
    if (s.phase === 'morph' && tp > MORPH_MS + 6000) { aufraeumen(s); return; }   // `done` blieb aus: nicht hängen bleiben
    // Echte Figur verborgen halten, solange sie noch steht
    if (s.A && s.platz && s.platz.isConnected && s.platz.style.visibility !== 'hidden') s.platz.style.visibility = 'hidden';
    magie(s, t, false);
    if (s.ncx > 0 && (s.A || s.B)) {
      zellen(s, t); komponiere(s, t);
      g.drawImage(s.co, 0, 0, s.bw, s.bh, s.hx - s.ax, s.hy - s.ay, s.bw, s.bh);
    }
    magie(s, t, true);
  }
})(window);
