// app-fx-91: Metamorphosis of Serket — der Held verwandelt sich in die Creature, springt in ihre Support Zone und geht nahtlos in die Figur dort über (Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Server (cards/effects/metamorphosis-of-serket.js) schickt `play_serket_morph` (Handler in app-board.jsx):
//   • `{ phase: 'start', owner, heroIdx, creature, zone: { owner, heroIdx, zoneSlot } }` — die Figur des Helden wird übernommen (der echte Platz bleibt verborgen) und verwandelt sich in 0,9 s per
//     Schachbrett-/Bayer-Dither (Füße zuerst, Blitzen in Creme/Gold, Funken) in die Figur der Creature.
//   • `{ phase: 'jump' }` — die verwandelte Figur springt im Bogen über die Ziel-Zone und schwebt dort (Server besiegt jetzt den Helden; sein Platz ist verborgen und markiert, es gibt also kein zweites Zerspringen: `platz._ppSerket`).
//   • `{ phase: 'land', ms }` — die Figur senkt sich in `ms` ms auf die Mitte der Zone (der Server legt die Karte im selben Augenblick ab: der normale Flug der Karte dauert genauso lang), Staubring beim Aufsetzen.
//     Danach wartet sie auf die echte Figur der Zone (`zone._ppFigurPlatz`): sobald die steht, wird sie freigegeben und die Leinwand abgebaut — im selben Bild, ohne Auftritt (`zone._ppOhneAuftritt`, app-fx-46).
//   • `{ phase: 'abort' }` — das Opfer wurde ersetzt/negiert: die Figur kehrt zum Helden zurück, verwandelt sich zurück, der Platz erscheint wieder.
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel (gemessen an der Figur des Helden, Breite des `.hero-idle-canvas` / Frame-Breite); die Creature in ihrem Brett-Maßstab (`boardScale` der Sheets, wie `HeroIdleSprite`).
//  Ein Sprite-Pixel = eine Bildschirmzelle, Positionen rasten auf S, kein Drehen, kein Alpha (Mischen nur als Bayer-Dither), eine fensterfüllende Leinwand, nur beim Bildwechsel gezeichnet.
//  Füße = Zonenmitte (wie `HeroIdleSprite`: `mitteX`/`fussY` aus dem Sheet). Rückfall (Animationen aus, Retro, `__ppFx91Aus`, kein Sheet/Platz, Zone fehlt): `ppFx91Start` gibt false zurück — der Server wartet
//  trotzdem dieselben Zeiten, der Held stirbt dann wie gewohnt, die Karte fliegt normal.
//  Klänge (jeder Bildzeitpunkt hat einen): Verwandlung `ascension` + `reveal` + `ping`, Sprung `slash` + `attack_ram`, Aufsetzen `heavy_impact` + `placement`, Rückkehr `status_remove`.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const FALL_MS = 267, KARTE_MAX_MS = 3500;   // Absetzen nach dem Auftritt der echten Figur / Rückfall, wenn sie nie kommt
  const MORPH_MS = 900, SPRUNG_MS = 540, RUECK_MS = 320, STAUB_MS = 233, WARTE_FIGUR_MS = 900, MAX_MS = 45000;
  const C = { hell: '#fffbd2', gold: '#f8ca21', orange: '#ff8b1a', weiss: '#ffffff' };
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const glatt = (u) => { u = k01(u); return u * u * (3 - 2 * u); };
  const rd = Math.round;
  const hash = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822507); n = Math.imul(n ^ (n >>> 13), 3266489909); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
  let ST = null;

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) setTimeout(f, ms); else f();
  }
  function erlaubt() {
    return !(root.__ppFx91Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false || !root.HeroIdleAnims);
  }

  /** Platzierung eines Sheets wie in `HeroIdleSprite`: Mitte der Figur (`mitteX`) und Standlinie (`fussY`) in Frame-Pixeln, Maßstab-Faktor `bs`. */
  function platzierung(e) {
    const meta = e.meta, kern = e.kern || {}, fw = meta.frameWidth, fh = meta.frameHeight;
    const zahl = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
    const x0 = kern.x0 != null ? kern.x0 : 0, x1 = kern.x1 != null ? kern.x1 : fw;
    return {
      img: e.img, fw, fh, frames: Math.max(1, meta.frames | 0), ms: Math.max(16, Number(meta.frameMs) || 90), vert: meta.layout === 'vertical',
      mitteX: zahl(meta.anchorX) ?? zahl(meta.faceX) ?? zahl(kern.kopfX) ?? (x0 + Math.max(1, x1 - x0) / 2),
      fussY: zahl(meta.footY) ?? (kern.y1 != null ? kern.y1 : fh),
      bs: Number(meta.boardScale) > 0 ? Number(meta.boardScale) : 1,
    };
  }
  function maleFrame(g, E, frame, fx, fy, P) {
    const sx = E.vert ? 0 : frame * E.fw, sy = E.vert ? frame * E.fh : 0;
    g.drawImage(E.img, sx, sy, E.fw, E.fh, rd(fx - E.mitteX * P), rd(fy - E.fussY * P), Math.max(1, rd(E.fw * P)), Math.max(1, rd(E.fh * P)));
  }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; };

  function aufraeumen(rueck) {
    const s = ST;
    if (!s) return;
    ST = null;
    s.tot = true;
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    try { s.cvs.remove(); } catch (e) { /* weg */ }
    try {
      if (s.heldPlatz && s.heldPlatz.isConnected && s.heldPlatz.style.visibility === 'hidden') s.heldPlatz.style.visibility = '';
      if (s.heldPlatz) s.heldPlatz._ppSerket = false;
      const zl = s.tgtEl && s.tgtEl._ppFigurPlatz;
      if (zl && zl._ppSerketHalt) { zl._ppSerketHalt = false; if (zl.style.visibility === 'hidden') zl.style.visibility = ''; }
      if (s.tgtEl) s.tgtEl._ppOhneAuftritt = 0;
    } catch (e) { /* weg */ }
  }

  /** Verwandlung beginnen. `o`: { heroEl, tgtEl, tgtSel, creature }. Gibt false zurück, wenn keine Figur gezeigt werden kann (Rückfall). */
  root.ppFx91Start = function (o) {
    try {
      if (!erlaubt() || !o || !o.heroEl || !o.tgtEl || !o.creature) return false;
      if (ST) aufraeumen();
      const HA = root.HeroIdleAnims;
      const platz = o.heroEl._ppFigurPlatz, heldE = platz && platz._ppEintrag;
      const ckey = HA.kreaturKey(o.creature);
      if (!platz || !platz.isConnected || !heldE || !heldE.img || !HA.hatKreaturAnimation(o.creature)) return false;
      if (platz.style.display === 'none') return false;
      const s = ST = { tot: false, bereit: false, o, heroEl: o.heroEl, tgtEl: o.tgtEl, heldPlatz: platz, t0: performance.now(), sprung: null, land: null, abbruch: null, hoeheF: 0.4, landetAm: null, staub: null, geladen: 0 };
      const loslegen = (ce) => {
        if (s.tot || ST !== s || !ce || !ce.img || !ce.meta) return;
        const H = platzierung(heldE), K = platzierung(ce);
        const cvH = platz.querySelector('canvas.hero-idle-canvas'), rH = cvH ? cvH.getBoundingClientRect() : null;
        const ph = rH && rH.width > 0 ? rH.width / H.fw : (root.ppFxHeldPixel ? root.ppFxHeldPixel(o.heroEl).px : 3);
        const pt = root.ppFxHeldPixel ? root.ppFxHeldPixel(o.tgtEl).px : ph;
        const S = Math.max(2, rd(ph));
        const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
        const cvs = document.createElement('canvas');
        cvs.width = W; cvs.height = Hh;
        cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
        cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
        document.body.appendChild(cvs);
        const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
        const pcH = ph * K.bs / H.bs;                              // Creature in der Reihe des Helden (Sprite-Pixel ∝ boardScale)
        const pcT = pt * K.bs / H.bs;                              // … und in der Reihe der Ziel-Zone
        // Arbeitsfläche für die Mischung: Held und Creature auf gemeinsamer Standlinie
        const links = Math.ceil(Math.max(H.mitteX * ph, K.mitteX * pcH)) + 2 * S, rechts = Math.ceil(Math.max((H.fw - H.mitteX) * ph, (K.fw - K.mitteX) * pcH)) + 2 * S;
        const oben = Math.ceil(Math.max(H.fussY * ph, K.fussY * pcH)) + 4 * S, unten = Math.ceil(Math.max((H.fh - H.fussY) * ph, (K.fh - K.fussY) * pcH)) + 2 * S;
        const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return { c, g: x }; };
        const BW = links + rechts, BH = oben + unten;
        const mw = Math.ceil(BW / S), mh = Math.ceil(BH / S);
        Object.assign(s, {
          cvs, g, W, Hh, S, H, K, ph, pcH, pcT, links, oben, BW, BH, mw, mh,
          A: mk(BW, BH), B: mk(BW, BH), M: mk(mw, mh), f0H: platz._ppFrame | 0, f0K: Math.floor(Math.random() * K.frames),
        });
        s.mdat = s.M.g.createImageData(mw, mh);
        s.bereit = true;
        s.t0 = performance.now();
        // Klang der Verwandlung
        klang('ascension', { rate: 1.3, volume: 0.45 }, 0);
        klang('reveal', { rate: 0.9, volume: 0.4 }, MORPH_MS * 0.45);
        klang('ping', { rate: 1.4, volume: 0.35 }, MORPH_MS);
        s.sicher = setTimeout(() => aufraeumen(), MAX_MS);
        const raf = root.ppTaktRaf || root.requestAnimationFrame;
        let nr = -1;
        const schritt = () => {
          if (s.tot || ST !== s) return;
          const jetzt = performance.now(), n = Math.floor(jetzt / TAKT);
          if (n !== nr) { nr = n; try { zeichne(s, jetzt); } catch (err) { aufraeumen(); return; } }
          raf(schritt);
        };
        schritt();
      };
      const da = HA.schonDa(ckey);
      if (da && da.meta && da.img) loslegen(da);
      else Promise.resolve(HA.hole(ckey)).then(loslegen).catch(() => { if (ST === s) aufraeumen(); });
      o.tgtEl._ppOhneAuftritt = performance.now() + MAX_MS;   // `ppHeldAuftritt` (app-fx-46) lässt die echte Figur dieser Zone nicht noch einmal aufsteigen
      return true;
    } catch (err) { aufraeumen(); return false; }
  };

  /** Sprung über die Ziel-Zone (der Server besiegt den Helden jetzt). */
  root.ppFx91Springe = function () {
    const s = ST;
    if (!s || s.sprung) return false;
    const jetzt = performance.now();
    s.sprung = Math.max(jetzt, s.t0 + MORPH_MS + 60);
    const d = s.sprung - jetzt;
    klang('slash', { rate: 0.85, volume: 0.4 }, d);
    klang('attack_ram', { rate: 1.25, volume: 0.28 }, d + 40);
    return true;
  };

  /** Landung ankündigen: die Figur schwebt über der Zone, bis die echte Figur der Zone steht (Karte ist dann eingeflogen), und setzt dann in `FALL_MS` ab. */
  root.ppFx91Lande = function (o) {
    const s = ST;
    if (!s || s.land) return false;
    const jetzt = performance.now();
    const von = Math.max(jetzt, (s.sprung || 0) + SPRUNG_MS);
    s.land = { t0: von, ms: Math.round(FALL_MS / TAKT) * TAKT, fall0: null };
    return true;
  };

  /** Das Opfer entfällt: zurück zum Helden und zurückverwandeln. */
  root.ppFx91Abbruch = function () {
    const s = ST;
    if (!s) return false;
    if (!s.bereit) { aufraeumen(); return true; }
    if (s.abbruch) return true;
    s.abbruch = { t0: performance.now(), von: s.letztePos ? { x: s.letztePos.x, y: s.letztePos.y } : null };
    klang('status_remove', { rate: 1.1, volume: 0.45 }, 0);
    return true;
  };
  root.ppFx91Aktiv = () => !!(ST && !ST.tot);

  // ── Zeichnen ──
  function heldFuss(s) { const r = mitte(s.heroEl); return { x: r.x, y: r.y, w: r.w, h: r.h }; }
  function zielZone(s) {
    if (!s.tgtEl.isConnected && s.o.tgtSel) { const el = document.querySelector(s.o.tgtSel); if (el) s.tgtEl = el; }
    return mitte(s.tgtEl);
  }

  /** Maske der Verwandlung: Zelle = Creature, wenn ihre Schwelle < u. Schwelle: Bayer-Raster, Füße zuerst. */
  function baueMaske(s, u) {
    const px = new Uint32Array(s.mdat.data.buffer), mw = s.mw, mh = s.mh;
    for (let y = 0; y < mh; y++) {
      for (let x = 0; x < mw; x++) {
        const th = 0.75 * (BAYER[y & 3][x & 3] + 0.5) / 16 + 0.25 * (1 - y / mh);
        px[y * mw + x] = th < u ? 0xff000000 : 0;
      }
    }
    s.M.g.putImageData(s.mdat, 0, 0);
  }

  function zeichneMischung(s, t, u, fx, fy, blitz) {
    const { A, B, H, K, S } = s;
    const fH = (s.f0H + Math.floor((t - s.t0) / H.ms)) % H.frames, fK = (s.f0K + Math.floor((t - s.t0) / K.ms)) % K.frames;
    A.g.globalCompositeOperation = 'source-over'; A.g.clearRect(0, 0, s.BW, s.BH);
    B.g.globalCompositeOperation = 'source-over'; B.g.clearRect(0, 0, s.BW, s.BH);
    if (u < 1) maleFrame(A.g, H, fH, s.links, s.oben, s.ph);
    if (u > 0) maleFrame(B.g, K, fK, s.links, s.oben, s.pcH);
    if (u > 0 && u < 1) {
      baueMaske(s, u);
      A.g.globalCompositeOperation = 'destination-out'; A.g.drawImage(s.M.c, 0, 0, s.mw, s.mh, 0, 0, s.mw * S, s.mh * S);
      B.g.globalCompositeOperation = 'destination-in'; B.g.drawImage(s.M.c, 0, 0, s.mw, s.mh, 0, 0, s.mw * S, s.mh * S);
    }
    const x = rd(fx - s.links), y = rd(fy - s.oben);
    if (blitz) {
      // Silhouette in Creme/Gold: erst beide Anteile auf eine Fläche, dann nur auf den Figurenpixeln einfärben (harte Farbe, kein Alpha)
      A.g.globalCompositeOperation = 'source-over'; A.g.drawImage(B.c, 0, 0);
      A.g.globalCompositeOperation = 'source-atop'; A.g.fillStyle = blitz; A.g.fillRect(0, 0, s.BW, s.BH);
      s.g.drawImage(A.c, x, y);
    } else {
      if (u < 1) s.g.drawImage(A.c, x, y);
      if (u > 0) s.g.drawImage(B.c, x, y);
    }
  }

  function funken(s, t, fx, fy, staerke) {
    const { g, S } = s, n = Math.floor(t / (TAKT * 2));
    for (let i = 0; i < 10; i++) {
      if ((n + i) % 3) continue;
      const w = hash(i * 7 + n * 3) * Math.PI * 2, r = (0.35 + 0.6 * hash(i * 13 + 5)) * (s.K.fw * s.pcH) * 0.55;
      const x = rd((fx + Math.cos(w) * r) / S) * S, y = rd((fy - s.K.fussY * s.pcH * 0.5 + Math.sin(w) * r * 0.9) / S) * S;
      g.fillStyle = i % 2 ? C.hell : C.gold;
      g.fillRect(x, y - S, S, S * 3); g.fillRect(x - S, y, S * 3, S);
      g.fillStyle = C.weiss; g.fillRect(x, y, S, S);
    }
  }

  function zeichne(s, t) {
    const { g, S } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    const F0 = heldFuss(s), Z = zielZone(s);
    const hover = { x: Z.x, y: Z.y - Math.max(S * 6, Z.h * s.hoeheF) };   // Schweben: die Füße knapp über der Zone, nicht auf halbem Weg vom Helden
    const lift = S * 9;
    let pos = { x: F0.x, y: F0.y }, u = 1, P = s.pcH, blitzOn = false;

    // Verwandlungsfortschritt (vorwärts; beim Abbruch rückwärts)
    const morphU = k01((t - s.t0) / MORPH_MS);
    u = morphU;
    // ── Bahn ──
    let bahnPos = null, hierP = s.pcH;
    if (s.sprung && t >= s.sprung) {
      const e = glatt((t - s.sprung) / SPRUNG_MS);
      const uu = k01((t - s.sprung) / SPRUNG_MS);
      bahnPos = { x: F0.x + (hover.x - F0.x) * e, y: F0.y + (hover.y - F0.y) * e - Math.sin(Math.PI * uu) * lift };
      if (uu >= 1) bahnPos.y -= ((Math.floor(t / 200) & 1) ? 0 : S);                                   // Schweben: wippt um eine Zelle
    }
    let gelandet = false;
    const zp = s.tgtEl._ppFigurPlatz;
    if (s.land && t >= s.land.t0) {
      // Die Karte fliegt ein und liegt kurz in der Zone (sie würde eine landende Figur verdecken): bis die echte Figur der Zone da ist, schwebt unsere über der Zone.
      if (s.land.fall0 == null) {
        const cvz = zp && zp.isConnected ? zp.querySelector('canvas.hero-idle-canvas') : null;
        // „echt" = die Figur dieser Creature (gleiche Sprite-Grafik), nicht der Rest einer geopferten Vorgängerin derselben Zone
        const gleich = !zp || !zp._ppEintrag || !zp._ppEintrag.img || zp._ppEintrag.img === s.K.img;
        const echt = zp && zp.isConnected && zp.style.display !== 'none' && gleich && zp._ppFrame !== undefined && cvz && cvz.getBoundingClientRect().width > 0;
        if (echt || t - s.land.t0 > KARTE_MAX_MS) s.land.fall0 = t;
      }
      const a = s.land.fall0 == null ? 0 : k01((t - s.land.fall0) / s.land.ms);
      bahnPos = { x: hover.x, y: hover.y + (Z.y - hover.y) * a * a - (a === 0 ? ((Math.floor(t / 200) & 1) ? 0 : S) : 0) };
      hierP = s.pcH + (s.pcT - s.pcH) * a;
      hierP = Math.round(hierP * 8) / 8;
      if (a >= 1) { gelandet = true; hierP = s.pcT; }
    }
    if (bahnPos) pos = bahnPos;

    // ── Abbruch: zurück zum Helden, zurückverwandeln ──
    if (s.abbruch) {
      const ab = s.abbruch, von = ab.von || pos, a = glatt((t - ab.t0) / RUECK_MS);
      pos = { x: von.x + (F0.x - von.x) * a, y: von.y + (F0.y - von.y) * a };
      hierP = s.pcH;
      const r = k01((t - ab.t0 - RUECK_MS) / (MORPH_MS * 0.7));
      u = 1 - r;
      if (r >= 1) { aufraeumen(true); return; }
    }
    s.letztePos = { x: pos.x, y: pos.y };

    // ── Held-Platz verbergen (ab dem ersten Bild der Übernahme), Ziel-Figur festhalten bis zur Landung ──
    if (s.heldPlatz.isConnected && !s.heldPlatz._ppSerket) { s.heldPlatz._ppSerket = true; s.heldPlatz.style.visibility = 'hidden'; }
    if (!s.abbruch && s.land && t >= s.land.t0 && zp && zp.isConnected && !zp._ppSerketFrei && !zp._ppSerketHalt && !gelandet) { zp._ppSerketHalt = true; zp.style.visibility = 'hidden'; }
    s.tgtEl._ppOhneAuftritt = performance.now() + 10000;

    const fx = rd(pos.x / S) * S, fy = rd(pos.y / S) * S;
    // Blitzen im mittleren Drittel der Verwandlung (Creme/Gold im Wechsel, harte Farbe)
    if (u > 0.3 && u < 0.72 && !(s.sprung && t >= s.sprung)) { const st = Math.floor((t - s.t0) / (TAKT * 2)) % 3; blitzOn = st === 1 ? C.hell : st === 2 ? C.gold : false; }
    if (u < 1 || s.abbruch) zeichneMischung(s, t, u, fx, fy, blitzOn);
    else {
      // fertig verwandelt: nur noch die Creature (wie die echte Figur: Standbild-Schleife)
      const K = s.K, fK = (s.f0K + Math.floor((t - s.t0) / K.ms)) % K.frames;
      let P2 = hierP, fk = fK, px = fx, py = fy;
      if (gelandet) {
        if (!s.landetAm) {
          s.landetAm = t; s.staub = { x: Z.x, y: Z.y };
          klang('heavy_impact', { rate: 1.1, volume: 0.45 }, 0);
          klang('placement', { volume: 0.5 }, 40);
        }
        // Übergabe: steht die echte Figur der Zone (Frame bekannt) und ist der Staubring durch, wird sie freigegeben; unsere Figur bleibt noch ~3 Bilder darüber (gleiches Bild, keine Lücke),
        // dann wird die Leinwand abgebaut. Die Schonfrist `_ppOhneAuftritt` bleibt: baut React die Figur danach neu auf, steigt sie nicht noch einmal aus der Karte.
        if (t - s.landetAm >= STAUB_MS && zp && zp.isConnected && zp._ppFrame !== undefined) {
          const cv = zp.querySelector('canvas.hero-idle-canvas'), r = cv ? cv.getBoundingClientRect() : null;
          if (r && r.width > 0) {
            if (!s.frei) { s.frei = t; zp._ppSerketFrei = true; zp._ppSerketHalt = false; zp.style.visibility = ''; }
            if (t - s.frei >= TAKT * 3) {
              const zEl = s.tgtEl;
              aufraeumen(false);
              zEl._ppOhneAuftritt = performance.now() + 2500;
              return;
            }
          }
        }
        if (t - s.landetAm > WARTE_FIGUR_MS + STAUB_MS) { aufraeumen(false); return; }   // keine echte Figur (Creature-Figuren aus): Leinwand weg
        P2 = s.pcT;
      }
      maleFrame(g, K, fk, px, py, P2);
    }

    if (u > 0.05 && u < 0.95 && !(s.sprung && t >= s.sprung)) funken(s, t, fx, fy, 1);

    // Staubring beim Aufsetzen (harte Quadrate, 7 Bilder)
    if (s.landetAm) {
      const a = (t - s.landetAm) / STAUB_MS;
      if (a >= 0 && a < 1) {
        const sx = rd(s.staub.x / S) * S, sy = rd(s.staub.y / S) * S, rr = (3 + a * 9) * S;
        for (let i = 0; i < 12; i++) {
          if (((i + Math.floor(a * 7)) & 1)) continue;
          const w = (i / 12) * Math.PI * 2;
          g.fillStyle = i % 3 === 0 ? C.hell : i % 3 === 1 ? C.gold : C.orange;
          g.fillRect(rd((sx + Math.cos(w) * rr) / S) * S, rd((sy + Math.sin(w) * rr * 0.35) / S) * S, S * (a < 0.5 ? 2 : 1), S * (a < 0.5 ? 2 : 1));
        }
      }
    }
  }
})(window);
