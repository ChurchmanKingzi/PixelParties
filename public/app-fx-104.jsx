// ═════════════════════════════════════════════════════════════════
//  app-fx-104 — Demonic Invasion   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, siehe app-board.jsx): `play_demonic_invasion` `{ owner, heroIdx, zoneSlot, anzahl }`; Zone = die des Ziels (−1 = Heldenzone), `anzahl` = Dämonen (1–3).
//  Server (`demonic-invasion.js`): wartet `trefferMs(anzahl) + 100`, dann fällt der Schaden; die Leinwand läuft danach noch ein Stück aus. Zeiten (ms ab Start):
//       0–520     ein Riss in die Höllendimension öffnet sich NAHE des Ziels: ein gezackter, senkrechter Spalt wächst von der Mitte aus, innen schwarzrot, am Rand glühendes
//                 Orange/Gelb, Funkenschlag, Glut steigt auf
//     520 + 240·i  der i-te „Horned Demon" (Sprite-Sheet der Kreatur, Idle-Frames) tritt aus dem Riss (kommt per Bayer-Dither herein) und rast zum Ziel (320 ms, flacher Bogen,
//                 Glutschweif)
//     … + 320     Aufprall: Blitzkreuz und Stern (gelb → orange → rot), zwei Druckringe, Trümmer/Funken; roter Dither-Schleier über dem Ziel; der Dämon ist verbraucht
//     nach dem letzten Aufprall  der Riss schnurrt zusammen (320 ms), Glut und Trümmer laufen aus
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der Zielzone (`ppFxHeldPixel`, gerundet, mind. 2); der Dämon wird mit einer Zelle je Sprite-Pixel gemalt (ganzzahlig, `imageSmoothingEnabled = false`),
//  alles andere rastet auf S, kein Drehen, kein Alpha (Mischen nur als Bayer-Dither), harte Kanten, Farben aus der Palette.
//  Rückfall (Animationen aus, Retro, `__ppFx104Aus`, fehlende Zone): Start gibt false zurück — der Server wartet gleich lang. Ist das Sheet noch nicht geladen, malt die Figur eine einfache Silhouette.
//  Klänge: Riss `elem_dark` (0 ms) + `pull_crack` (60 ms); je Dämon `summon` (beim Austritt) und `heavy_impact` + `damage` (Aufprall); Riss schließt `pull_shatter`, letzter Aufprall dazu `elem_fire`.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const RISS_MS = 520, STAFFEL_MS = 240, FLUG_MS = 320, ZU_MS = 320, AUS_MS = 380;   // deckt sich mit demonic-invasion.js
  const treffer = (i) => RISS_MS + i * STAFFEL_MS + FLUG_MS;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rd = Math.round;
  const aus = (x) => 1 - (1 - k01(x)) * (1 - k01(x));          // ease-out
  const ein = (x) => k01(x) * k01(x);                          // ease-in
  // Palettenfarben (data/palette.json; `anwenden.js` rastet Abweichungen ein)
  const F = { kern: '#2a0404', tief: '#5b0102', dunkel: '#780000', rot: '#c80000', hell: '#ef2929', glut: '#ff1a1a', orange: '#e37435', gelb: '#ffd066', weiss: '#f9ecb3' };
  let SH = null;

  // Sprite-Sheet des Horned Demon (data/creature-animations/horned-demon.json: 36 Frames à 24×39, 65 ms, horizontal)
  const SHEET = { img: null, fertig: false, fw: 24, fh: 39, n: 36, ms: 65 };
  function sheetLaden() {
    if (SHEET.img) return;
    try {
      const img = new Image();
      img.onload = () => { SHEET.fertig = true; };
      img.onerror = () => { SHEET.fertig = false; };
      img.src = '/data/creature-animations/horned-demon.png';
      SHEET.img = img;
    } catch (e) { /* ohne Sheet: Silhouette */ }
  }
  sheetLaden();

  function klang(name, opts) { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } }
  function erlaubt() { return !(root.__ppFx104Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top }; };
  const dichtOk = (x, y, sicht) => sicht >= 0.99 || (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16 <= sicht;
  const hash = (a, b) => { let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  function aufraeumen(s) {
    if (!s) return;
    if (SH === s) SH = null;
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

  function zelle(s, x, y, farbe) { s.g.fillStyle = farbe; s.g.fillRect(x * s.S, y * s.S, s.S, s.S); }
  function block(s, x, y, w, h, farbe) { s.g.fillStyle = farbe; s.g.fillRect(x * s.S, y * s.S, w * s.S, h * s.S); }

  /** Der Höllenriss: gezackter senkrechter Spalt um (rx, ry); `k` ∈ 0..1 = Öffnungsgrad (wächst von der Mitte aus), `t` für das Flackern. */
  function riss(s, rx, ry, hoehe, k, t) {
    if (k <= 0.02) return;
    const halbH = Math.max(2, rd((hoehe / 2) * k)), breit = Math.max(2, rd(16 * Math.min(1, k * 1.15)));
    const flacker = ((t / (TAKT * 2)) | 0) & 1;
    // dunkelroter Dither-Hof um den Spalt
    for (let dy = -halbH - 3; dy <= halbH + 3; dy++) {
      const u = (dy + halbH) / (2 * halbH);
      const hw = u < 0 || u > 1 ? 0 : Math.sin(Math.PI * u) * breit;
      const aussen = rd(hw) + 4;
      for (let dx = -aussen; dx <= aussen; dx++) {
        const d = Math.abs(dx) - rd(hw);
        if (d > 0 && d <= 4 && dichtOk(rx + dx, ry + dy, 0.34 - d * 0.07)) zelle(s, rx + dx, ry + dy, F.tief);
      }
    }
    for (let dy = -halbH; dy <= halbH; dy++) {
      const u = (dy + halbH) / (2 * halbH);
      const jag = rd((hash(dy, 11) - 0.5) * 3);                                     // gezackter Rand, je Zeile fest
      const hw = Math.max(1, rd(Math.sin(Math.PI * u) * breit) + jag);
      const lm = rd((hash(dy >> 1, 5) - 0.5) * 2);                                   // leichter Schlängelverlauf der Mittellinie
      for (let dx = -hw; dx <= hw; dx++) {
        const rand = hw - Math.abs(dx);                                               // 0 = ganz außen
        let f;
        if (rand === 0) f = flacker ? F.gelb : F.orange;
        else if (rand === 1) f = (dx + dy) & 1 ? F.orange : F.hell;
        else if (rand === 2) f = (dx + dy) & 1 ? F.hell : F.rot;
        else if (rand <= 4) f = dichtOk(rx + dx, ry + dy, 0.5) ? F.dunkel : F.kern;
        else f = dichtOk(rx + dx, ry + dy, 0.18) ? F.tief : F.kern;
        zelle(s, rx + lm + dx, ry + dy, f);
      }
    }
    // Funkenschlag: kurze gezackte Linien vom Rand nach außen (wechseln im 2-Bild-Takt)
    const arme = 7;
    for (let a = 0; a < arme; a++) {
      if (((t / (TAKT * 3)) | 0) % arme === a) continue;
      const dy0 = rd((hash(a, 3) - 0.5) * halbH * 1.6), seite = a & 1 ? 1 : -1;
      let x = seite * (breit - 1), y = dy0;
      for (let i = 0; i < 6 + (a % 3) * 2; i++) {
        zelle(s, rx + x, ry + y, i < 3 ? F.gelb : F.orange);
        x += seite * (1 + (hash(a, i) < 0.5 ? 1 : 0)); y += hash(a, i + 9) < 0.5 ? -1 : 1;
      }
    }
  }

  /** Dämonenfigur bei Zelle (zx, zy) = Mitte der Füße; `sicht` < 1 = Bayer-Dither (Auftauchen); `t` bestimmt den Idle-Frame. */
  function daemon(s, zx, zy, sicht, t) {
    const { S } = s;
    if (SHEET.fertig && SHEET.img && SHEET.img.naturalWidth > 0) {
      const f = ((t / SHEET.ms) | 0) % SHEET.n;
      const x0 = (zx - 12) * S, y0 = (zy - 34) * S;                                  // Standlinie: Unterkante der Ruhefigur (Frame 39 − 5 Rand)
      if (sicht >= 0.99) { s.g.drawImage(SHEET.img, f * SHEET.fw, 0, SHEET.fw, SHEET.fh, x0, y0, SHEET.fw * S, SHEET.fh * S); return; }
      // Dither: in 2×2-Sprite-Pixel-Kacheln ausgedünnt (Bayer), Kacheln ganz oder gar nicht
      for (let ty = 0; ty < SHEET.fh; ty += 2) for (let tx = 0; tx < SHEET.fw; tx += 2) {
        if (!dichtOk((zx - 12 + tx) >> 1, (zy - 34 + ty) >> 1, sicht)) continue;
        s.g.drawImage(SHEET.img, f * SHEET.fw + tx, ty, 2, 2, x0 + tx * S, y0 + ty * S, 2 * S, 2 * S);
      }
      return;
    }
    // Rückfall: einfache Silhouette (Körper, Kopf, zwei Hörner, glühende Augen)
    const d = (x, y, w, h, f) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (dichtOk(zx + x + i, zy + y + j, sicht)) zelle(s, zx + x + i, zy + y + j, f); };
    d(-5, -16, 10, 12, F.rot); d(-6, -26, 12, 10, F.dunkel); d(-8, -30, 3, 6, F.gelb); d(5, -30, 3, 6, F.gelb);
    d(-4, -22, 2, 2, F.gelb); d(2, -22, 2, 2, F.gelb); d(-5, -5, 4, 5, F.kern); d(1, -5, 4, 5, F.kern);
  }

  function aufprall(s, x, y, a) {
    // a = ms seit dem Aufprall
    if (a < 0 || a > 520) return;
    const q = a / 520;
    if (a < 150) {                                                                   // Blitzkreuz + Stern
      const r = 3 + rd(aus(a / 150) * 11);
      for (let i = -r; i <= r; i++) { zelle(s, x + i, y, F.weiss); zelle(s, x, y + i, F.weiss); }
      for (let j = -r + 3; j <= r - 3; j++) for (let i = -r + 3; i <= r - 3; i++) {
        const dd = Math.abs(i) + Math.abs(j);
        if (dd <= r - 3) zelle(s, x + i, y + j, dd < 3 ? F.weiss : dd < 6 ? F.gelb : F.orange);
      }
    }
    for (let ring = 0; ring < 2; ring++) {                                           // zwei Druckringe
      const r0 = rd(aus(q - ring * 0.12) * (13 + ring * 5));
      if (r0 < 2 || q - ring * 0.12 > 0.95) continue;
      for (let ang = 0; ang < 56; ang++) {
        const w = (ang / 56) * Math.PI * 2;
        const px = x + rd(Math.cos(w) * r0), py = y + rd(Math.sin(w) * r0 * 0.78);
        if (dichtOk(px, py, 0.8 - q * 0.6)) zelle(s, px, py, ring ? F.hell : F.gelb);
      }
    }
    for (let k = 0; k < 14; k++) {                                                   // Trümmer / Funken mit Schwerkraft
      const w = hash(k, 21) * Math.PI * 2, v = 12 + hash(k, 22) * 24;
      const tt = a / 1000;
      const px = x + rd(Math.cos(w) * v * tt * 1.6), py = y + rd(Math.sin(w) * v * tt * 1.2 + 38 * tt * tt);
      if (tt > 0.18 + hash(k, 23) * 0.3) continue;
      const g = hash(k, 24) < 0.4 ? 2 : 1;
      block(s, px, py, g, g, k % 3 === 0 ? F.gelb : k % 3 === 1 ? F.orange : F.rot);
    }
  }

  function zeichne(s, t) {
    const m = lage(s.o.to);
    if (!m) return false;
    const { S, n } = s;
    const cx = rd(m.x / S), cy = rd(m.y / S), w = Math.max(6, rd(m.w / S)), h = Math.max(6, rd(m.h / S));
    const l = rd(m.l / S), oben = rd(m.t / S);
    const maxX = Math.floor(s.W / S), maxY = Math.floor(s.Hh / S);
    // Riss nahe am Ziel: auf der Seite mit mehr Platz, etwas höher als die Mitte; ganz im Bild
    const seite = cx < maxX / 2 ? 1 : -1;
    const hoehe = Math.max(64, Math.min(92, rd(h * 2.6)));      // Riss größer als ein Dämon (Sprite 39 Zellen hoch)
    const rx = Math.max(22, Math.min(maxX - 22, cx + seite * (rd(w / 2) + 18)));
    const ry = Math.max(rd(hoehe / 2) + 2, Math.min(maxY - rd(hoehe / 2) - 6, cy - 3));
    const tLetzt = treffer(n - 1);

    // Öffnungsgrad: wächst bis RISS_MS, steht, schnurrt nach dem letzten Aufprall zusammen
    let k = aus(t / RISS_MS);
    if (t > tLetzt + 120) k *= 1 - ein((t - tLetzt - 120) / ZU_MS);
    riss(s, rx, ry, hoehe, k, t);

    // Glut, die aus dem Riss aufsteigt
    if (k > 0.2) {
      for (let e = 0; e < 22; e++) {
        const t0 = hash(e, 31) * 900, alter = ((t + t0) % 900) / 900;
        const ex = rx + rd((hash(e, 32) - 0.5) * 26) + rd(Math.sin(alter * 6 + e) * 2), ey = ry + rd((hash(e, 33) - 0.5) * hoehe * 0.6) - rd(alter * 30);
        if (dichtOk(ex, ey, 1 - alter)) zelle(s, ex, ey, alter < 0.4 ? F.gelb : alter < 0.75 ? F.orange : F.hell);
      }
    }

    // Dämonen
    for (let i = 0; i < n; i++) {
      const tAb = RISS_MS + i * STAFFEL_MS, tAn = treffer(i);
      if (t < tAb - 170 || t >= tAn) continue;
      if (t < tAb) { daemon(s, rx, ry + 18, k01((t - (tAb - 170)) / 170), t); continue; }      // tritt aus dem Riss (Dither herein)
      const p = ein((t - tAb) / FLUG_MS) * 0.55 + k01((t - tAb) / FLUG_MS) * 0.45;           // beschleunigt
      const zx = rd(rx + (cx - rx) * p), bogen = rd(-Math.sin(Math.PI * p) * 7);
      const zy = rd((ry + 18) + (cy + 10 - (ry + 18)) * p) + bogen;
      for (let sp = 1; sp <= 4; sp++) {                                                        // Glutschweif
        const pp = Math.max(0, p - sp * 0.07);
        const tx = rd(rx + (cx - rx) * pp), ty = rd((ry + 18) + (cy + 10 - (ry + 18)) * pp) + rd(-Math.sin(Math.PI * pp) * 7) - 14;
        if (dichtOk(tx, ty, 0.85 - sp * 0.18)) block(s, tx - 2, ty - 2, 5 - sp, 5 - sp, sp < 3 ? F.orange : F.rot);
      }
      daemon(s, zx, zy, 1, t);
    }

    // Aufpralle + Schleier über dem Ziel
    for (let i = 0; i < n; i++) {
      const a = t - treffer(i);
      if (a < 0) continue;
      aufprall(s, cx + rd((hash(i, 41) - 0.5) * w * 0.5), cy + rd((hash(i, 42) - 0.5) * h * 0.4), a);
      if (a < 260) {
        const sicht = 0.38 * (1 - a / 260);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (dichtOk(l + x, oben + y, sicht)) zelle(s, l + x, oben + y, F.rot);
      }
    }
    return true;
  }

  /** `o`: { to, anzahl } mit Zone = { el, sel } — false, wenn nichts gezeigt werden kann (der Server wartet trotzdem). */
  root.ppFx104Invasion = (o) => {
    try {
      const ziel = o && o.to && o.to.el ? o.to : null;
      if (!erlaubt() || !ziel) return false;
      if (SH) aufraeumen(SH);
      const n = Math.max(1, Math.min(3, (o.anzahl | 0) || 1));
      const S = Math.max(2, rd(root.ppFxHeldPixel ? root.ppFxHeldPixel(ziel.el).px : 3));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const dauer = treffer(n - 1) + 120 + ZU_MS + AUS_MS;
      const s = { tot: false, o, n, cvs, g, W, Hh, S, t0: performance.now(), zeitgeber: [] };
      SH = s;
      const toene = [[0, 'elem_dark', { rate: 0.7, volume: 0.45 }], [60, 'pull_crack', { rate: 0.8, volume: 0.4 }]];
      for (let i = 0; i < n; i++) {
        toene.push([RISS_MS + i * STAFFEL_MS - 40, 'summon', { rate: 0.6 + i * 0.08, volume: 0.3 }]);
        toene.push([treffer(i), 'heavy_impact', { rate: 0.95 - i * 0.05, volume: 0.5 }]);
        toene.push([treffer(i) + 20, 'damage', { rate: 0.9, volume: 0.3 }]);
      }
      toene.push([treffer(n - 1) + 40, 'elem_fire', { rate: 0.7, volume: 0.4 }]);
      toene.push([treffer(n - 1) + 140, 'pull_shatter', { rate: 0.9, volume: 0.3 }]);
      toene.forEach(([ms, name, opts]) => { if (ms <= 0) klang(name, opts); else s.zeitgeber.push(setTimeout(() => klang(name, opts), ms)); });
      s.sicher = setTimeout(() => aufraeumen(s), dauer + 1500);
      const raf = root.ppTaktRaf || root.requestAnimationFrame;
      let nr = -1;
      const schritt = () => {
        if (s.tot) return;
        const jetzt = performance.now(), nn = Math.floor(jetzt / TAKT);
        if (nn !== nr) {
          nr = nn;
          const t = jetzt - s.t0;
          try { s.g.clearRect(0, 0, s.W, s.Hh); if (t > dauer || !zeichne(s, t)) { aufraeumen(s); return; } }
          catch (err) { aufraeumen(s); return; }
        }
        raf(schritt);
      };
      schritt();
      return !s.tot;
    } catch (err) { return false; }
  };
  root.ppFx104Aktiv = () => !!(SH && !SH.tot);
  // Bausteine für verwandte Effekte (app-fx-106, First Contact: dasselbe Höllenportal): Riss, Palette, Dither, Zonenlage.
  root.ppFx104Teile = { riss, F, dichtOk, hash, zelle, block, lage, klang, erlaubt, TAKT, k01, aus, ein, rd, RISS_MS, ZU_MS };
})(window);
