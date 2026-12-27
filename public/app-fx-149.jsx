// ═════════════════════════════════════════════════════════════════
//  app-fx-149 — Bomblebee und Carpet Bomblebee: die Biene fliegt selbst (Spielgestalter 27.12.2026, aus dem Werbefilm „Trixie gegen Lilia“)   (Pixelart auf der Film-Bühne, app-fx-136)
//
//  `ppFx149Biene({ vonEl, zielEls, teppich })` (Zonen-Animationen `bomblebee_blast` / `bomblebee_carpet` mit `von` = Zone der Biene): ihre ECHTE Figur (`zone._ppFigurPlatz`, solange verborgen) schüttelt sich,
//  hebt ab (AB_MS) und fliegt im Bogen mit Funkenspur zum Ziel. Bomblebee explodiert bei AB_MS + FLUG_MS; Carpet Bomblebee zieht über alle Heroes und wirft bei jedem drei Bomben ab (alle FOLGE_MS der nächste).
//  Danach sitzt die Biene wieder in ihrer Zone (Burning Fuse und Cluster besiegen sie erst nach dem Effekt).
//  Der Schaden fällt mit dem Einschlag: `BIENE_MS` in bomblebee.js, `teppichMs` in carpet-bomblebee.js rechnen dieselben Zeiten (test/film-animationen.test.js).
//  Ohne Figur (Karten-Modus) fliegt eine kleine gezeichnete Biene. `false` (Animationen aus, Retro, reduzierte Bewegung, Zone fehlt): die bisherige Explosion am Ziel spielt.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const T = { AB_MS: 140, FLUG_MS: 480, FOLGE_MS: 170 };
  root.PP_FX149 = T;
  const BIENE = [['..ww.ww..', '..wwwww..', '.kykyyk..', 'kykykyyk.', 'kykykykk.', '.kykyyk..'], ['.........', 'ww.....ww', '.kykyyk..', 'kykykyyk.', 'kykykykk.', '.kykyyk..']], FARBE = { w: '#ffffff', k: '#000000', y: '#fad54a' };

  /** Explosion des Films: ein Klumpen aus Feuerkugeln, der von außen nach innen verglüht. */
  function kracht(s, x, y, r, ab) {
    const { RAMPE, dz, scheibe, rr } = root.ppFilmStift, F = RAMPE.feuer, k = s.k, R = r * k, aus = (u) => 1 - (1 - u) * (1 - u), k01 = (u) => Math.max(0, Math.min(1, u));
    const K = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.283 + rr(-0.3, 0.3), q = i ? rr(0.3, 0.85) : 0; return [Math.cos(a) * q, Math.sin(a) * q * 0.8 - 0.1, rr(0.38, 0.62), rr(0, 90)]; });
    s.fx(720, (c, p, t) => {
      if (t < 50) { scheibe(c, x, y, R * 0.8, F[0]); return; }
      for (const [m, f, von, bis] of [[1.12, 6, 0, 600], [1, 5, 0, 580], [0.82, 4, 0, 460], [0.64, 3, 10, 370], [0.48, 2, 20, 290], [0.3, 0, 30, 190]]) for (const [dx, dy, g, d] of K) {
        const u = t - von - d; if (u < 0 || t > bis + d) continue; const e = aus(k01(u / 260)), rest = k01((bis + d - t) / 200);
        scheibe(c, x + dx * R * (0.5 + e * 0.7), y + dy * R * (0.5 + e * 0.7) - u * 0.012, R * g * m * (0.35 + 0.75 * e) * (0.5 + 0.5 * rest), dz(F[f], 0.35 + rest));
      }
    }, { ab, z: 12 });
    s.stern(x, y, { r: r * 1.4, ramp: F, d: 190, ab }); s.burst(x, y, { n: Math.round(r * 1.9), ramp: F, v: [70, 270], auf: 45, s: [1, 3], ab: ab + 30 }); s.shock(x, y + 6 * k, { r: r * 2.2, ramp: F, th: 9, ab: ab + 30 }); s.rauch(x, y, { n: 5, ab: ab + 300, auf: 30 });
  }

  root.ppFx149Biene = function (o) {
    try {
      const { vonEl, zielEls, teppich } = o || {}, Z = (zielEls || []).filter((z) => z && z.isConnected);
      if (!vonEl || !vonEl.isConnected || !Z.length || !root.ppFilmBuehne || !root.ppFilmStift) return false;
      const treffer = T.AB_MS + T.FLUG_MS, letzter = treffer + (teppich ? (Z.length - 1) * T.FOLGE_MS : 0), s = root.ppFilmBuehne(vonEl, letzter + 1200); if (!s) return false;
      const { RAMPE, rr, lerp } = root.ppFilmStift, G = RAMPE.gold, k = s.k, a = s.ort(vonEl), ziele = Z.map((z) => s.ort(z)), hoch = teppich ? 30 * k : 0;
      const platz = vonEl._ppFigurPlatz, E = platz && platz.isConnected && platz._ppEintrag, m = E && E.img && E.meta && E.meta.frameWidth > 0 ? E.meta : null;
      if (platz && platz.style.visibility !== 'hidden') { platz.style.visibility = 'hidden'; const zeigen = () => { if (platz.style.visibility === 'hidden') platz.style.visibility = ''; }; setTimeout(zeigen, letzter + 380); }
      // Die Figur behält ihre eigene Pixelgröße aus der Zone (Creatures sind feiner gerastert als das Hero-Raster der Bühne): eigene kleine Leinwand, in ganzen Bildpunkten bewegt.
      const figur = platz && platz.querySelector('canvas.hero-idle-canvas'), P = m && figur ? figur.getBoundingClientRect().width / m.frameWidth : 0; let fl = null, bildNr = -1;
      if (P > 0) { fl = document.createElement('canvas'); fl.width = m.frameWidth; fl.height = m.frameHeight; fl.setAttribute('aria-hidden', 'true'); fl.setAttribute('data-pp-px', 'aus'); fl.style.cssText = `position:fixed;left:0;top:0;width:${Math.round(m.frameWidth * P)}px;height:${Math.round(m.frameHeight * P)}px;pointer-events:none;z-index:10151;image-rendering:pixelated;visibility:hidden`; }
      const biene = (c, x, y, t, links) => {   // (x, y) = Mitte der Figur in Zellen
        if (fl) {
          const v = m.layout === 'vertical', f = Math.floor(t / Math.max(30, (m.frameMs || 62) * 0.6)) % Math.max(1, m.frames || 1), w = m.frameWidth, h = m.frameHeight, r = vonEl.getBoundingClientRect(), S = s.S;
          if (f !== bildNr) { bildNr = f; const q = fl.getContext('2d'); q.clearRect(0, 0, w, h); q.drawImage(E.img, v ? 0 : f * w, v ? f * h : 0, w, h, 0, 0, w, h); }
          fl.style.transform = `translate(${Math.round(x * S + r.left - s.a0.left - w * P / 2)}px, ${Math.round(y * S + r.top - s.a0.top - h * P / 2)}px)${links ? ' scaleX(-1)' : ''}`; fl.style.visibility = ''; return;
        }
        const X = Math.round(x - 4.5), Y = Math.round(y - 3); c.save(); if (links) { c.translate(2 * X + 9, 0); c.scale(-1, 1); }
        BIENE[Math.floor(t / 45) & 1].forEach((z, k_) => [...z].forEach((q, n) => { if (FARBE[q]) { c.fillStyle = FARBE[q]; c.fillRect(X + n, Y + k_, 1, 1); } })); c.restore();
      };
      const fr = P > 0 ? figur.getBoundingClientRect() : null, y0 = fr ? (fr.top + fr.height / 2) / s.S : a.mitte - 4, b = ziele[0], bx = teppich ? b.x - 20 * k : b.x, by = b.y - hoch, dauer = letzter + (teppich ? 260 : 0);
      s.fx(dauer, (c, p, t) => {
        if (t < T.AB_MS) { biene(c, a.x + (Math.floor(t / 33) & 1 ? 1 : -1), y0 - t / T.AB_MS * 5, t); return; }
        const u = Math.min(1, (t - T.AB_MS) / T.FLUG_MS), e = u * u * (3 - 2 * u); let x = lerp(a.x, bx, e), y = lerp(y0 - 5, by, e) - Math.sin(u * Math.PI) * 34 * k;
        if (teppich && u >= 1) { const w = (t - treffer) / Math.max(1, dauer - treffer), l = ziele[ziele.length - 1]; x = lerp(bx, l.x + 40 * k, w); y = lerp(by, l.y - hoch, w) - w * w * 14 * k; }
        biene(c, x, y, t, bx < a.x && u < 1); s.teil({ x: x + rr(-3, 3), y: y + rr(-2, 4), vx: rr(-14, 14), vy: rr(-6, 26), ramp: G, L: rr(220, 460), s: 2 });
      }, { z: 13 });
      s.shock(a.x, a.foot, { r: 34, ramp: G, th: 5 }); s.burst(a.x, a.mitte, { n: 16, ramp: G, v: [30, 110], auf: 20, s: [1, 2] });
      if (teppich) ziele.forEach((z, i) => { const t0 = treffer + i * T.FOLGE_MS; for (let q = 0; q < 3; q++) { const x = z.x + (q - 1) * 12 * k, y = z.foot - (q & 1 ? 0 : 5) * k, ab = t0 - 150 + q * 45; s.fx(150, (c, p) => { const Y = lerp(z.y - hoch + 6, y, p * p); c.fillStyle = '#000000'; c.fillRect(Math.round(x - 2), Math.round(Y - 2), 4, 4); c.fillStyle = G[2]; c.fillRect(Math.round(x), Math.round(Y - 3), 1, 1); }, { ab, z: 12 }); kracht(s, x, y, 15, ab + 150); } s.ruck(t0, 320, 3); s.ton(t0, 'explosion_big', 0.6, 0.85 + i * 0.15); });
      else { kracht(s, b.x, b.y + 4 * k, 30, treffer); s.ruck(treffer, 420, 5); s.ton(treffer, 'explosion_big', 0.7, 1.05); s.ton(treffer + 10, 'heavy_impact', 0.6, 0.9); }
      s.ton(0, 'chain_add', 0.45, 1.3); s.ton(T.AB_MS, 'projectile', 0.6, 1.3);
      if (!s.los()) { if (platz) platz.style.visibility = ''; return false; }
      if (fl) { document.body.appendChild(fl); setTimeout(() => fl.remove(), dauer + 20); }
      return true;
    } catch (e) { return false; }
  };
})(window);
