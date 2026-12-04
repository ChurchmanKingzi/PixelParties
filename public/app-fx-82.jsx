// app-fx-82: Rescue Mission — „Seilschwung“: der Anwender schwingt an einem Seil zum Ziel, nimmt es mit, setzt es in seiner neuen Zone ab und schwingt zurück (Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  `play_zone_animation` `rescue_swing` (Engine: rescue-mission.js). Ereignis: Ziel = (owner, heroIdx, zoneSlot; −1 = Held), `von` = { owner, heroIdx } (Hero-Zone des Anwenders), `ablage` = { owner, heroIdx,
//  zoneSlot } (neue Zone des Ziels; null = bleibt liegen), `zeiten` = { hin, fang, trag, abs, zurueck } in ms. Der Client entscheidet (`onZoneAnim` in app-board.jsx): hat die Quelle keine fahrbereite Figur
//  (`ppFx27KannFigur`: Held ohne Sheet, versteinert, gelähmt, unsichtbar, tot) oder fehlt eine Zone, spielt nur das Aufbrechen der Ketten (`rescue_chains`, app-fx-81) am Ziel.
//  ABLAUF (ms nach Start):
//   0 – hin          SCHWUNG 1   die Figur löst sich von ihrer Zone, das Seil (Haken über dem Ziel) wird geworfen, sie schwingt in hohem Bogen vor das Ziel. Die Ketten (`rescue_chains`) spannen sich schon im
//                                Anflug; das Schloss springt bei `hin` auf.
//   hin – hin+fang   GREIFEN     die Figur landet (Federung), hält das Ziel; ab hier ist es befreit (Engine: Kontrollwechsel/Flug des Ziels beginnt bei hin+fang).
//   … + trag         SCHWUNG 2   (nur mit `ablage`) zweites Seil über der neuen Zone, die Figur schwingt mit dem Ziel (die Karte fliegt daneben, Engine `actionTransferCreature`) dorthin.
//   … + abs          ABSETZEN    sie landet, setzt das Ziel ab, Staub und Funken.
//   … + zurueck      SCHWUNG 3   drittes Seil über der eigenen Zone, Schwung zurück; dort Federung (120 ms).
//  TECHNIK: Die echte Figur (Sprite-Ebene) wird ausgeblendet (`visibility`), ihr aktuelles Bild (`canvas.hero-idle-canvas`) wird mit der Rasterzelle der Figur (ganzzahlig, `imageSmoothingEnabled = false`) auf EINE
//  fensterfüllende Leinwand gemalt — samt Seil (Pixelkette in zwei Brauntönen, Greifhaken aus Pixeln), Staub und Funken. Positionen kommen EINMAL zu Beginn aus den Zonen-Rechtecken (Bildschirmpunkte); die Größe der
//  Figur skaliert mit der Reihe (Breite der Hero-Zone der Zielreihe / der eigenen). Bewegung in ganzen Pixeln im 30-Hz-Takt (`ppTaktRaf`), keine Drehung, kein Alpha (Dither), feste Palette.
//  Aufräumen: nach Ende (und bei jedem Abbruch) wird die Figur wieder eingeblendet und die Leinwand entfernt. Kill-Schalter: `window.__ppFx82Aus`.
// ═════════════════════════════════════════════════════════════════
const ppFx82Fb = (h) => { const a = ppHex(h); return `rgb(${a[0]},${a[1]},${a[2]})`; };   // `ppHex` liefert [r, g, b] — fillStyle braucht eine Zeichenkette
const PP_FX82_C = {
  seil1: ppFx82Fb('#886c44'), seil2: ppFx82Fb('#b29466'), seilDunkel: ppFx82Fb('#5a3c14'),
  eisen: ppFx82Fb('#b9b9b9'), eisenDunkel: ppFx82Fb('#59606e'),
  staub: ppFx82Fb('#e0c085'), creme: ppFx82Fb('#fffbd2'), gelb: ppFx82Fb('#fad54a'), weiss: ppFx82Fb('#ffffff'),
};
const PP_FX82_FEDER = [[1.25, 0.8], [0.92, 1.12], [1.03, 0.97], [1, 1]];   // Landung (x/y-Streckung) in den ersten 4 Bildern
const ppFx82K = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const ppFx82Glatt = (u) => { u = ppFx82K(u, 0, 1); return u * u * (3 - 2 * u); };
const PP_FX82_BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

/** Pixelkette zwischen zwei Punkten in Rasterzellen der Größe S: `f(i, x, y)` je Zelle. */
function ppFx82Kette(x0, y0, x1, y1, S, f) {
  const gx0 = Math.round(x0 / S), gy0 = Math.round(y0 / S), gx1 = Math.round(x1 / S), gy1 = Math.round(y1 / S);
  const n = Math.max(Math.abs(gx1 - gx0), Math.abs(gy1 - gy0), 1);
  let last = null;
  for (let k = 0; k <= n; k++) {
    const gx = Math.round(gx0 + (gx1 - gx0) * k / n), gy = Math.round(gy0 + (gy1 - gy0) * k / n);
    if (last && last[0] === gx && last[1] === gy) continue;
    last = [gx, gy];
    f(k, gx * S, gy * S, n);
  }
}

/**
 * Startet den Seilschwung. `o`: { quelle, ziel, ablage, zielReihe, ablageReihe, zeiten }. Gibt `true` zurück, wenn die Animation läuft (der Aufrufer spielt dann nichts weiter),
 * sonst `false` (kein Figurenpfad — der Aufrufer fällt auf das Aufbrechen der Ketten zurück). Die Figur wird immer wieder eingeblendet.
 */
function ppFx82Schwung(o) {
  try {
    if (window.__ppFx82Aus || window._playAnimations === false || window.__ppFxAlt) return false;
    const q = o.quelle, ziel = o.ziel;
    if (!q || !ziel || !window.ppFx27KannFigur || !window.ppFx27KannFigur(q)) return false;
    const platz = q._ppFigurPlatz, cv = platz.querySelector('canvas.hero-idle-canvas');
    if (!cv || !cv.width || !cv.offsetWidth) return false;
    const Z = o.zeiten || {}, hin = Z.hin || 540, fang = Z.fang || 180, trag = o.ablage ? (Z.trag || 520) : 0, abs = o.ablage ? (Z.abs || 200) : 0, zurueck = Z.zurueck || 560, SPRING = 120;
    const C = PP_FX82_C;
    const R = (el) => el.getBoundingClientRect();
    const qr = R(q), cr = R(cv);
    if (!qr.width || !cr.width) return false;
    const S = Math.max(2, Math.round(cr.width / cv.width));                       // Rasterzelle = Hero-Pixel in Bildschirmpixeln
    const offX = (cr.left + cr.width / 2) - (qr.left + qr.width / 2), offY = (cr.top + cr.height / 2) - (qr.top + qr.height / 2);
    const homeX = qr.left + qr.width / 2, homeY = qr.top + qr.height / 2;

    // ── Halte­punkte: Mitte der Figur, Maßstab der Reihe ──
    const halt = (el, reihe, vorDemZiel) => {
      if (!el) return null;
      const r = R(el), zr = reihe ? R(reihe) : null;
      const s = zr && zr.width > 0 ? zr.width / qr.width : 1;
      let x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (vorDemZiel) {                                                           // vor das Ziel (zur Heimseite hin), nicht hinein
        const dx = Math.sign(homeX - x) || 1, dy = Math.sign(homeY - y);
        x += dx * r.width * 0.55; y += dy * r.height * 0.32;
      }
      return { x: x + offX * s, y: y + offY * s, s };
    };
    const H = { x: homeX + offX, y: homeY + offY, s: 1 };
    const T = halt(ziel, o.zielReihe, true), D = o.ablage ? halt(o.ablage, o.ablageReihe, false) : null;
    if (!T || (o.ablage && !D)) return false;

    // ── Etappen ──
    const etappen = [{ von: H, nach: T, t0: 0, dauer: hin }];
    const t1 = hin + fang;
    if (D) { etappen.push({ von: T, nach: D, t0: t1, dauer: trag }); etappen.push({ von: D, nach: H, t0: t1 + trag + abs, dauer: zurueck }); }
    else etappen.push({ von: T, nach: H, t0: t1, dauer: zurueck });
    const ende = etappen[etappen.length - 1].t0 + zurueck + SPRING;
    const halten = D ? [{ s: hin, e: t1 }, { s: t1 + trag, e: t1 + trag + abs }] : [{ s: hin, e: t1 }];   // Greifen / Absetzen: Figur steht am Punkt

    // ── Leinwand (Fenster) ──
    const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
    const cvs = document.createElement('canvas');
    cvs.width = W; cvs.height = Hh;
    cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
    cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10160;image-rendering:pixelated`;
    document.body.appendChild(cvs);
    const g = cvs.getContext('2d');
    g.imageSmoothingEnabled = false;

    let fertig = false;
    const aufraeumen = () => {
      if (fertig) return; fertig = true;
      try { platz.style.visibility = ''; } catch (e) { /* weg */ }
      try { cvs.remove(); } catch (e) { /* weg */ }
    };
    platz.style.visibility = 'hidden';
    const sicherung = setTimeout(aufraeumen, ende + 800);

    // ── Zeichner ──
    const block = (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w * S, h * S); };
    const dither = (x, y, lv) => lv >= 1 || PP_FX82_BAYER[((y / S) | 0) & 3][((x / S) | 0) & 3] < lv * 16;
    const hoheHaken = (e) => Math.max(cr.height * 2.0 * e.nach.s, 110);
    /** Seil von der Hand (x, y) zum Haken (kx, ky); `ausl` 0..1 = wie weit das Seil geworfen ist, `blass` 0..1 = Dither-Auslöschen. */
    const seil = (hx, hy, kx, ky, ausl, blass) => {
      const ex = hx + (kx - hx) * ausl, ey = hy + (ky - hy) * ausl;
      ppFx82Kette(hx, hy, ex, ey, S, (k, x, y) => {                              // Seil: gedrehte Litzen — Bänder aus hell/dunkel im Wechsel (je 2 Glieder), dunkle Kontur, heller Glanzpunkt
        if (!dither(x, y, blass)) return;
        const band = (k >> 1) % 2;
        block(x - S, y - S, C.seilDunkel, 3, 3);                                      // Kontur
        block(x, y, band ? C.seil1 : C.seil2, 2, 2);                                  // Litze
        block(x + S, y + S, band ? C.seilDunkel : C.seil1);                          // Schattenkante der Litze
        if (!band) block(x, y, C.creme);                                              // Glanz auf der hellen Litze
      });
      if (ausl >= 1 && blass > 0.4) {                                              // Haken: kleine Kralle aus drei Pixeln
        block(kx - 2 * S, ky - S, C.eisenDunkel, 2, 2); block(kx + 2 * S, ky - S, C.eisenDunkel, 2, 2); block(kx - S, ky + S, C.eisen, 4, 2); block(kx - S, ky - S, C.eisenDunkel, 4, 2);
      }
    };
    const staub = (x, y, alter, n) => {
      if (alter < 0 || alter > 260) return;
      const k = alter / 260;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + 0.4, r = (10 + 26 * k) * (i % 2 ? 1 : 0.7);
        if (k > 0.6 && (i & 1)) continue;
        block(x + Math.cos(a) * r, y + 4 + Math.sin(a) * r * 0.35 - k * 6, i % 3 ? C.staub : C.creme);
      }
    };

    const t0 = performance.now(), raf = window.ppTaktRaf || window.requestAnimationFrame;
    let bildNr = -1;
    const schritt = () => {
      if (fertig) return;
      const jetzt = performance.now(), t = jetzt - t0;
      if (t >= ende || !q.isConnected) { clearTimeout(sicherung); aufraeumen(); return; }
      const nr = Math.floor(jetzt / (1000 / 30));
      if (nr !== bildNr) { bildNr = nr; zeichne(t); }
      raf(schritt);
    };
    const zeichne = (t) => {
      g.clearRect(0, 0, W, Hh);
      // Etappe und Pose
      let e = null, u = 0;
      for (const x of etappen) if (t >= x.t0 && t < x.t0 + x.dauer) { e = x; u = (t - x.t0) / x.dauer; break; }
      let pos, sk = 1, sx = 1, sy = 1;
      if (e) {
        const w = ppFx82Glatt(u), dx = e.nach.x - e.von.x, dy = e.nach.y - e.von.y, dist = Math.hypot(dx, dy);
        const bogen = Math.max(cr.height * 0.55 * e.von.s, dist * 0.18) * Math.sin(Math.PI * w);   // Schwung: hoher Bogen
        pos = { x: e.von.x + dx * w, y: e.von.y + dy * w - bogen };
        sk = e.von.s + (e.nach.s - e.von.s) * w;
        if (u < 0.1) { sx = 1.16; sy = 0.88; } else if (u < 0.9) { sx = 0.92; sy = 1.1; }       // Hocke beim Abstoßen, gestreckt im Flug
        else { sx = 1.04; sy = 0.97; }
      } else {
        // Halten: am Ende der vorigen Etappe (Landung mit Federung) bzw. am Anfang der nächsten
        let p = H;
        for (let i = 0; i < etappen.length; i++) if (t >= etappen[i].t0 + etappen[i].dauer) p = etappen[i].nach;
        pos = { x: p.x, y: p.y }; sk = p.s;
        const seitLandung = t - (etappen.reduce((m, x) => (t >= x.t0 + x.dauer ? Math.max(m, x.t0 + x.dauer) : m), 0));
        const f = Math.floor(seitLandung / (1000 / 30));
        if (f >= 0 && f < PP_FX82_FEDER.length) { sx = PP_FX82_FEDER[f][0]; sy = PP_FX82_FEDER[f][1]; }
        // kurz vor dem nächsten Abstoßen: Hocke
        const naechste = etappen.find(x => x.t0 > t);
        if (naechste && naechste.t0 - t < 70) { sx = 1.16; sy = 0.88; }
        // Greifen: kleines Wippen an der Ablage
        if (halten.length && t >= halten[0].s && t < halten[0].e) pos.y += (Math.floor(t / 66) % 2) ? 0 : -S;
      }
      pos.x = Math.round(pos.x); pos.y = Math.round(pos.y);

      // Staub beim Abstoßen/Landen
      for (const x of etappen) { staub(x.von.x, x.von.y + cr.height * 0.5 * x.von.s, t - x.t0, 6); staub(x.nach.x, x.nach.y + cr.height * 0.5 * x.nach.s, t - (x.t0 + x.dauer), 8); }

      // Seil (nur im Flug; das Seil wird in den ersten 12 % geworfen und löst sich in den letzten 10 % auf)
      if (e) {
        const ausl = ppFx82K(u / 0.12, 0, 1), blass = u > 0.9 ? ppFx82K(1 - (u - 0.9) / 0.1, 0, 1) : 1;
        const hx = pos.x, hy = pos.y - cr.height * 0.5 * sk * 0.78;
        const kx = e.nach.x, ky = Math.max(S * 3, e.nach.y - hoheHaken(e));   // Haken über dem Ziel, nie über den Bildrand hinaus
        seil(hx, hy, kx, ky, ausl, blass);
      }

      // Figur: aktuelles Bild der echten Figur, ganzzahlig skaliert, Fußpunkt als Drehpunkt der Streckung
      const zw = Math.max(1, Math.round(cr.width * sk / cv.width)), zh = Math.max(1, Math.round(cr.height * sk / cv.height));   // ganzzahlige Zelle je Sprite-Pixel (Raster bleibt gleichmäßig)
      const h0 = cv.height * zh, fuss = pos.y + h0 / 2;
      const w1 = Math.round(cv.width * zw * sx), h1 = Math.round(h0 * sy);
      g.drawImage(cv, 0, 0, cv.width, cv.height, Math.round(pos.x - w1 / 2), Math.round(fuss - h1), w1, h1);

      // Funken beim Absetzen / Greifen (kleine Kreuze, steigen auf)
      for (const hh of halten) {
        const a = t - hh.s;
        if (a > 0 && a < 240) {
          const p = hh === halten[0] ? T : D, k = a / 240;
          for (let i = 0; i < 6; i++) {
            const x = p.x + (i - 2.5) * S * 4, y = p.y - cr.height * 0.3 * p.s - k * S * 12 - (i % 2) * S * 3, c = i % 2 ? C.gelb : C.weiss;
            if (k > 0.65 && (i & 1)) continue;
            block(x, y, c); block(x - S, y, c); block(x + S, y, c); block(x, y - S, c); block(x, y + S, c);
          }
        }
      }
    };
    schritt();
    return true;
  } catch (err) {
    return false;
  }
}
window.ppFx82Schwung = ppFx82Schwung;
