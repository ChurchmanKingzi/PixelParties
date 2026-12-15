// ═════════════════════════════════════════════════════════════════
//  app-fx-106 — First Contact   (Pixelart, eine fensterfüllende Leinwand, 30 Hz) — dasselbe Höllenportal wie Demonic Invasion (app-fx-104)
//
//  Ereignis (Server → Client, siehe app-board.jsx): `play_first_contact` mit drei Phasen, die Zone ist die der ursprünglich beschworenen Kreatur bzw. die Zielzone einer Kopie
//  (`{ owner, heroIdx, zoneSlot }`):
//     'open'  `{ zone }`              der Riss öffnet sich NEBEN der ursprünglich beschworenen Kreatur (wie bei Demonic Invasion, Öffnen 520 ms) und bleibt offen
//     'copy'  `{ zone, cardName }`    eine Kopie tritt aus dem Riss (Sprite der Kreatur, `data/creature-animations`, kommt per Bayer-Dither herein, 160 ms), strömt in einem Bogen
//                                     (360 ms, Glutschweif) zu ihrer Support Zone und landet dort (Druckringe, Funken, Staub); danach löst sich die Figur im Dither auf — das Brett zeigt
//                                     dann die echte Kreatur (der Server beschwört nach `LANDUNG_MS`)
//     'close' `{}`                    der Riss schnurrt zusammen (320 ms)
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der Ursprungszone (gerundet, mind. 2); die Figur wird mit ihrer eigenen Zelle gemalt (Hero-Pixel × `meta.boardScale` des Sheets, ganzzahlig, `imageSmoothingEnabled = false`),
//  kein Drehen, kein Alpha (Mischen nur als Bayer-Dither), harte Kanten, Palettenfarben. Hat die Kreatur kein Sheet (Token, „Display Creatures" aus), fliegt eine Glutkugel.
//  Rückfall (Animationen aus, Retro, `__ppFx106Aus`, fehlende Zone): false — der Server wartet gleich lang.
//  Klänge: Riss `elem_dark` (0 ms) + `pull_crack` (60 ms); je Kopie `summon` (Austritt) und `heavy_impact` (Landung); Riss schließt `pull_shatter`.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const T = () => root.ppFx104Teile || null;
  const EMERGE_MS = 160, FLUG_MS = 360, LAND_MS = EMERGE_MS + FLUG_MS, NACH_MS = 380;   // deckt sich mit first-contact.js (LANDUNG_MS = LAND_MS)
  let SH = null;

  function aufraeumen(s) {
    if (!s) return;
    if (SH === s) SH = null;
    s.tot = true;
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    (s.zeitgeber || []).forEach((h) => { try { clearTimeout(h); } catch (e) { /* weg */ } });
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
  }

  /** Die Kreatur-Figur (Idle-Sprite) mit den Füßen auf Zelle (zx, zy); `sicht` < 1 = Bayer-Dither in 2×2-Sprite-Pixel-Kacheln (Auftauchen/Auflösen). */
  function figur(s, c, zx, zy, sicht, t) {
    const X = T(); if (!X) return;
    const e = c.eintrag;
    if (!e || !e.meta || !e.img || !(e.img.naturalWidth > 0)) {   // ohne Sheet: Glutkugel
      const d = (x, y, w, h, f) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (X.dichtOk(zx + x + i, zy + y + j, sicht)) X.zelle(s, zx + x + i, zy + y + j, f); };
      d(-2, -9, 5, 7, X.F.orange); d(-1, -8, 3, 5, X.F.gelb); d(0, -7, 1, 3, X.F.weiss);
      return;
    }
    const { meta, img } = e;
    const fw = meta.frameWidth, fh = meta.frameHeight, frames = Math.max(1, meta.frames | 0), ms = Math.max(16, Number(meta.frameMs) || 90), vert = meta.layout === 'vertical';
    const S2 = Math.max(1, X.rd(s.px * (Number(meta.boardScale) > 0 ? Number(meta.boardScale) : 1)));
    const fuss = Number.isFinite(meta.footY) ? meta.footY : fh - (meta.padBottom || 0), ax = Number.isFinite(meta.anchorX) ? meta.anchorX : fw / 2;
    const f = (c.frame0 + ((t / ms) | 0)) % frames;
    const sx0 = vert ? 0 : f * fw, sy0 = vert ? f * fh : 0;
    const px = zx * s.S - ax * S2, py = zy * s.S - fuss * S2;
    if (sicht >= 0.99) { s.g.drawImage(img, sx0, sy0, fw, fh, px, py, fw * S2, fh * S2); return; }
    for (let ty = 0; ty < fh; ty += 2) for (let tx = 0; tx < fw; tx += 2) {
      if (!X.dichtOk(tx >> 1, ty >> 1, sicht)) continue;
      s.g.drawImage(img, sx0 + tx, sy0 + ty, 2, 2, px + tx * S2, py + ty * S2, 2 * S2, 2 * S2);
    }
  }

  /** Landung: zwei flache Druckringe, Funken mit Schwerkraft, Staubkörner; `a` = ms seit der Landung. */
  function landung(s, x, y, a) {
    const X = T(); if (!X || a < 0 || a > 420) return;
    const q = a / 420;
    for (let ring = 0; ring < 2; ring++) {
      const qq = q - ring * 0.12;
      if (qq <= 0 || qq > 0.95) continue;
      const r0 = X.rd(X.aus(qq) * (11 + ring * 5));
      if (r0 < 2) continue;
      for (let ang = 0; ang < 44; ang++) {
        const w = (ang / 44) * Math.PI * 2;
        const px = x + X.rd(Math.cos(w) * r0), py = y + X.rd(Math.sin(w) * r0 * 0.5);
        if (X.dichtOk(px, py, 0.85 - q * 0.6)) X.zelle(s, px, py, ring ? X.F.hell : X.F.gelb);
      }
    }
    for (let k = 0; k < 10; k++) {
      const w = -Math.PI / 2 + (X.hash(k, 61) - 0.5) * 2.2, v = 14 + X.hash(k, 62) * 20, tt = a / 1000;
      if (tt > 0.2 + X.hash(k, 63) * 0.25) continue;
      const px = x + X.rd(Math.cos(w) * v * tt * 1.5), py = y + X.rd(Math.sin(w) * v * tt * 1.2 + 36 * tt * tt);
      const g = X.hash(k, 64) < 0.4 ? 2 : 1;
      X.block(s, px, py, g, g, k % 3 === 0 ? X.F.gelb : k % 3 === 1 ? X.F.orange : X.F.rot);
    }
    if (a < 120) for (let i = -6; i <= 6; i++) if (X.dichtOk(x + i, y, 1 - a / 120)) X.zelle(s, x + i, y, X.F.weiss);   // kurzer Blitzstrich am Boden
  }

  function zeichne(s, t) {
    const X = T(); if (!X) return false;
    const m = X.lage(s.von);
    if (!m) return false;
    const { S } = s;
    const cx = X.rd(m.x / S), cy = X.rd(m.y / S), w = Math.max(6, X.rd(m.w / S)), h = Math.max(6, X.rd(m.h / S));
    const maxX = Math.floor(s.W / S), maxY = Math.floor(s.Hh / S);
    // Riss neben der Ursprungs-Kreatur: Seite mit mehr Platz, wie bei Demonic Invasion
    const seite = cx < maxX / 2 ? 1 : -1;
    const hoehe = Math.max(64, Math.min(92, X.rd(h * 2.6)));
    const rx = Math.max(22, Math.min(maxX - 22, cx + seite * (X.rd(w / 2) + 18)));
    const ry = Math.max(X.rd(hoehe / 2) + 2, Math.min(maxY - X.rd(hoehe / 2) - 6, cy - 3));

    let k = X.aus(t / X.RISS_MS);
    if (s.tZu != null && t > s.tZu) k *= 1 - X.ein((t - s.tZu) / X.ZU_MS);
    X.riss(s, rx, ry, hoehe, k, t);
    if (k > 0.2) {                                                              // Glut, die aus dem Riss aufsteigt
      for (let e = 0; e < 22; e++) {
        const t0 = X.hash(e, 31) * 900, alter = ((t + t0) % 900) / 900;
        const ex = rx + X.rd((X.hash(e, 32) - 0.5) * 26) + X.rd(Math.sin(alter * 6 + e) * 2), ey = ry + X.rd((X.hash(e, 33) - 0.5) * hoehe * 0.6) - X.rd(alter * 30);
        if (X.dichtOk(ex, ey, 1 - alter)) X.zelle(s, ex, ey, alter < 0.4 ? X.F.gelb : alter < 0.75 ? X.F.orange : X.F.hell);
      }
    }

    // Kopien: Austritt → Bogenflug → Landung
    for (const c of s.kopien) {
      const tc = t - c.t0;
      if (tc < 0) continue;
      const zm = X.lage(c.zu);
      if (!zm) continue;
      const zx = X.rd(zm.x / S), zy = X.rd(zm.y / S) + X.rd(zm.h / S * 0.28);        // Füße: unteres Drittel der Zone
      const sx = rx, sy = ry + 18;
      if (tc < EMERGE_MS) { figur(s, c, sx, sy, X.k01(tc / EMERGE_MS), t); continue; }
      if (tc < LAND_MS) {
        const q = (tc - EMERGE_MS) / FLUG_MS;
        const p = q < 0.5 ? 2 * q * q : 1 - 2 * (1 - q) * (1 - q);                   // sanft an- und auslaufend
        const hub = (pp) => X.rd(-Math.sin(Math.PI * pp) * Math.max(10, Math.abs(zx - sx) * 0.18));
        for (let sp = 1; sp <= 4; sp++) {                                            // Glutschweif
          const pp = Math.max(0, p - sp * 0.06);
          const tx = X.rd(sx + (zx - sx) * pp), ty = X.rd(sy + (zy - sy) * pp) + hub(pp) - 12;
          if (X.dichtOk(tx, ty, 0.85 - sp * 0.18)) X.block(s, tx - 2, ty - 2, 5 - sp, 5 - sp, sp < 3 ? X.F.orange : X.F.rot);
        }
        figur(s, c, X.rd(sx + (zx - sx) * p), X.rd(sy + (zy - sy) * p) + hub(p), 1, t);
        continue;
      }
      const a = tc - LAND_MS;
      if (a < 70) figur(s, c, zx, zy, a < 35 ? 0.6 : 0.25, t);                        // löst sich im Dither auf, die echte Kreatur steht gleich da
      landung(s, zx, zy, a);
    }
    return true;
  }

  function neueLeinwand(von) {
    const X = T();
    const ziel = von && von.el ? von : null;
    if (!X || !X.erlaubt() || root.__ppFx106Aus || !ziel) return null;
    const pxRoh = root.ppFxHeldPixel ? (root.ppFxHeldPixel(ziel.el).px || 3) : 3;
    const S = Math.max(2, X.rd(pxRoh));
    const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
    const cvs = document.createElement('canvas');
    cvs.width = W; cvs.height = Hh;
    cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
    cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
    document.body.appendChild(cvs);
    const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
    const s = { tot: false, von: ziel, cvs, g, W, Hh, S, px: pxRoh, t0: performance.now(), zeitgeber: [], kopien: [], tZu: null };
    SH = s;
    const raf = root.ppTaktRaf || root.requestAnimationFrame;
    let nr = -1;
    const schritt = () => {
      if (s.tot) return;
      const jetzt = performance.now(), nn = Math.floor(jetzt / X.TAKT);
      if (nn !== nr) {
        nr = nn;
        const t = jetzt - s.t0;
        try {
          s.g.clearRect(0, 0, s.W, s.Hh);
          const zuEnde = s.tZu != null && t > s.tZu + X.ZU_MS + NACH_MS;
          const kopienFertig = s.kopien.every((c) => t - c.t0 > LAND_MS + 520);
          if ((zuEnde && kopienFertig) || !zeichne(s, t)) { aufraeumen(s); return; }
        } catch (err) { aufraeumen(s); return; }
      }
      raf(schritt);
    };
    schritt();
    return s;
  }

  const klangAn = (s, ms, name, opts) => {
    const X = T(); if (!X) return;
    if (ms <= 0) X.klang(name, opts); else s.zeitgeber.push(setTimeout(() => X.klang(name, opts), ms));
  };
  const sicherung = (s) => { try { clearTimeout(s.sicher); } catch (e) { /* neu */ } s.sicher = setTimeout(() => aufraeumen(s), 90000); };   // Sicherheitsnetz: ein verlorenes 'close' lässt den Riss nicht ewig stehen

  /** Phase 'open': `von` = { el, sel } der ursprünglich beschworenen Kreatur. */
  root.ppFx106Open = (von) => {
    try {
      if (SH) aufraeumen(SH);
      const s = neueLeinwand(von);
      if (!s) return false;
      sicherung(s);
      klangAn(s, 0, 'elem_dark', { rate: 0.7, volume: 0.45 });
      klangAn(s, 60, 'pull_crack', { rate: 0.8, volume: 0.4 });
      return true;
    } catch (err) { return false; }
  };

  /** Phase 'copy': `zu` = { el, sel } der Support Zone der Kopie, `cardName` = Name der Kreatur (für ihr Sheet). */
  root.ppFx106Copy = (zu, cardName) => {
    try {
      const s = SH;
      if (!s || s.tot || !zu || !zu.el) return false;
      const c = { zu, eintrag: null, frame0: Math.floor(Math.random() * 8), t0: performance.now() - s.t0 };
      const HA = root.HeroIdleAnims;
      if (HA && cardName) {
        try {
          const key = HA.kreaturKey(cardName);
          c.eintrag = HA.schonDa(key) || null;
          if (!c.eintrag) HA.hole(key).then((e) => { c.eintrag = e || null; }, () => {});
        } catch (e) { /* Glutkugel */ }
      }
      s.kopien.push(c);
      sicherung(s);
      klangAn(s, 0, 'summon', { rate: 0.7, volume: 0.35 });
      klangAn(s, LAND_MS, 'heavy_impact', { rate: 1.1, volume: 0.35 });
      return true;
    } catch (err) { return false; }
  };

  /** Phase 'close': der Riss schnurrt zusammen. */
  root.ppFx106Close = () => {
    try {
      const s = SH;
      if (!s || s.tot || s.tZu != null) return false;
      s.tZu = performance.now() - s.t0;
      sicherung(s);
      klangAn(s, 0, 'pull_shatter', { rate: 0.9, volume: 0.3 });
      return true;
    } catch (err) { return false; }
  };
  root.ppFx106Aktiv = () => !!(SH && !SH.tot);
})(window);
