// app-fx-72: Gigantisaur-Animationen (Stomp, Spinor, Chimera) und der Gold-Effekt von Güldefaber — Pixelart-Leinwand, Trailer-Look
//
// ═════════════════════════════════════════════════════════════════
//  Alles auf EINER Leinwand je Animation (`ppR1Leinwand`, app-board.jsx): Rasterzelle = Hero-Pixel des Ziels, 30 Bilder/s auf dem globalen Takt, feste Palettenfarben, Dither statt Alpha, kein
//  Weichzeichner, keine Ovale/Scheiben (Spielgestalter-Entscheidung: keine deckenden Aufleucht-Ovale), Bewegung in ganzen Rasterpixeln.
//
//  giant_dino_stomp  (Gigantisaur Stomp; ersetzt die DOM-Fassung)  0–720 ms ein riesiger Echsenfuß (breites Bein mit Schuppen, drei Zehen mit Krallen) sinkt von oben auf die Zielzone, erst langsam, dann beschleunigend (Gewicht);
//                    720 ms Einschlag: sehr starkes Bildschirmwackeln (plus Nachbeben), Quetschen der Zone, Schockstern, flache Staubringe, Staubwolken, Geröll in Bögen, sieben Risse im Boden;
//                    der Fuß bleibt 300 ms stehen, hebt sich dann heraus; die Risse halten bis ~1500 ms. Die Engine wartet 880 ms bis zum Schaden (gigantisaur-stomp.js).
//  spinor_crunch    (Gigantisaur Spinor, Nutzlast `cards`)         ein Kiefer-Paar von oben und unten BEISST zu (1–3 Bisse im Abstand von 200 ms je nach Kartenzahl: ≤ 3 → 1, ≤ 7 → 2, sonst 3; erster Biss bei
//                    300 ms): braune Haut wie im Sprite, Zähne greifen ineinander, Strahlen, Ring und Knochensplitter am Biss, Quetschen und Wackeln. Die Engine wartet bis zum letzten Biss (gigantisaur-spinor.js).
//  chimera_crunch   (Gigantisaur Chimera, Nutzlast `damage`)       ein großer Biss von oben und unten bei 400 ms: Kiefer in der Hautfarbe der Chimera (grau), am oberen züngeln Flammen, vom unteren tropft Gift, beim Biss zuckt ein Blitz
//                    zwischen den Zähnen, danach drei Ringe (Feuer, Gift, Blitz). Die Engine wartet 420 ms.
//  guldefaber_gold   (Güldefaber, Nutzlast `amount`, `goldOwner`)   goldene Ringe am Fuß des Helden, Münzen sprudeln hoch (drehen sich: breit/mittel/schmal) und fliegen im Bogen zur Goldanzeige des
//                    Besitzers, dort ein kleiner Ring beim Eintreffen. Die Engine bucht das Gold bei 700 ms (g-ldefaber-the-king-of-dwarfs.js).
//  RÜCKFALL (`window.__ppFxAlt`, Retro): Stomp bleibt die DOM-Fassung; Spinor/Chimera zeigen den alten Biss (`dino_bite`), Güldefaber `gold_sparkle`. Kill-Switch: `window.__ppFx72Aus`.
// ═════════════════════════════════════════════════════════════════
const PP_FX72_C = {
  // Echsenhaut
  haut: ppHex('#5b9438'), hautDunkel: ppHex('#3a5a25'), hautTief: ppHex('#167927'), hautHell: ppHex('#4ceb70'),
  kralle: ppHex('#fffbd2'), knochen: ppHex('#e0c085'), knochenSchatten: ppHex('#ca874e'),
  // Erde
  erdeHell: ppHex('#886c44'), erde: ppHex('#6b4a2a'), erdeDunkel: ppHex('#5a3c14'), erdeTief: ppHex('#3a2412'), staub: ppHex('#e0c085'),
  // Hieb / Segel, Gold, Strahlen
  segel: ppHex('#f87420'), orange: ppHex('#ee6428'), gelb: ppHex('#fad54a'), gold: ppHex('#f29a3e'), hellGold: ppHex('#f7f7ad'), creme: ppHex('#fffbd2'), weiss: ppHex('#ffffff'), tinte: ppHex('#b62600'),
  feuer: ppHex('#ee6428'), feuerKern: ppHex('#fad54a'), gift: ppHex('#167927'), giftKern: ppHex('#66ff71'), blitz: ppHex('#7bbeea'), blitzKern: ppHex('#e5edfa'),
};
const ppFx72Klemme = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const ppFx72Zufall = (a, b) => a + Math.random() * (b - a);
/** Fortschritt 0..1 zwischen von und bis (ms); außerhalb auf 0/1 geklemmt. */
const ppFx72U = (t, von, bis) => ppFx72Klemme((t - von) / (bis - von), 0, 1);
/** Deckung für Ausdithern: 1 bis `ab`, danach linear auf 0 bei `bis`. */
const ppFx72Aus = (t, ab, bis) => (t <= ab ? 1 : t >= bis ? 0 : 1 - (t - ab) / (bis - ab));
/** Zonenmaße in Rasterzellen (hw/hh = halbe Breite/Höhe), mit Rückfall. */
const ppFx72Zone = (sz) => ({ hw: Math.max(8, sz.hw || 11), hh: Math.max(10, sz.hh || 15) });
/** Gedithertes Rechteck-Band entlang einer Strecke mit fester Breite (Raster), Deckung a. */
function ppFx72Strecke(g, x0, y0, x1, y1, breite, c, a = 1) { ppR1Band(g, x0, y0, x1, y1, () => ({ w: breite, c }), a); }
/** Zackenlinie (Risse): Punkte von (x0,y0) nach (x1,y1) mit seitlichem Versatz, dicke 1. */
function ppFx72Riss(g, x0, y0, x1, y1, bis, versatz, c, a) {
  const n = 7, pts = [[x0, y0]];
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
  for (let i = 1; i <= n; i++) { const f = i / n, s = ((i * 53 + Math.round(x1)) % 7 - 3) / 3 * versatz; pts.push([x0 + (x1 - x0) * f + nx * s, y0 + (y1 - y0) * f + ny * s]); }
  const m = Math.max(1, Math.ceil(bis * n));
  for (let i = 1; i <= Math.min(n, m); i++) {
    const t1 = i === m && bis * n < m ? bis * n - (m - 1) : 1;
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
    g.line(ax, ay, ax + (bx - ax) * t1, ay + (by - ay) * t1, c, a);
  }
}
/** Zonenelement (Ziel) — quetschen wie die bisherigen Einschlag-Animationen. */
function ppFx72Quetschen(props, ms, nach) {
  return setTimeout(() => {
    try {
      let best = props.zoneEl && props.zoneEl.isConnected ? props.zoneEl : null;
      if (!best) {
        let bestDist = 1e9;
        document.querySelectorAll('[data-hero-zone],[data-support-zone]').forEach(el => { const r = el.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - props.x) + Math.abs(r.top + r.height / 2 - props.y); if (d < bestDist) { bestDist = d; best = el; } });
        if (bestDist >= 100) best = null;
      }
      if (best) { best.classList.add('giant-dino-stomp-squashed'); setTimeout(() => best.classList.remove('giant-dino-stomp-squashed'), nach); }
    } catch (e) { /* Optik */ }
  }, ms);
}
function ppFx72Wackeln(ms, art) {
  // Direkt `ppFx67Wackeln` (ganze Pixel), NICHT `ppFx67EngineWackeln('heavy')`: Letzteres blitzt zusätzlich den ganzen Bildschirm cremefarben auf.
  return setTimeout(() => { try { if (!window.ppFx67Wackeln) return; let an = true; try { an = window.localStorage.getItem('pp_fx67_wackeln') !== '0'; } catch (e) { /* an */ } if (an) window.ppFx67Wackeln(art === 'stomp' ? { amp: 30, dur: 0.95 } : art === 'heavy' ? { amp: 18, dur: 0.6 } : { amp: 8, dur: 0.3 }); } catch (e) { /* ohne */ } }, ms);
}

// ───────────────────────── Gigantisaur Stomp ─────────────────────────
const PP_FX72_STOMP_EINSCHLAG = 720;   // langsamer Anflug (Gewicht), dann Einschlag; Schaden folgt bei ~880 ms
const ppFx72StompMass = (props) => ({ breite: 900, hoehe: 1100, ankerX: 450, ankerY: 900 });
const ppFx72StompTeile = (sz) => {
  const z = ppFx72Zone(sz), W = Math.max(44, Math.round(z.hw * 2 * 2.5)), Hf = Math.round(W * 0.34);
  return {
    W, Hf, legW: Math.round(W * 0.74),
    staub: Array.from({ length: 13 }, (_, i) => ({ x: (i / 12 - 0.5) * W * 1.2, vx: (i / 12 - 0.5) * ppFx72Zufall(10, 22), vy: ppFx72Zufall(8, 18), r: ppFx72Zufall(1.4, 2.8), c: [PP_FX72_C.staub, PP_FX72_C.erdeHell, PP_FX72_C.erde][i % 3], dauer: ppFx72Zufall(700, 1300) })),
    geroell: Array.from({ length: 16 }, () => { const w = ppFx72Zufall(-Math.PI * 0.95, -Math.PI * 0.05); const v = ppFx72Zufall(24, 62); return { vx: Math.cos(w) * v, vy: Math.sin(w) * v, s: Math.random() < 0.4 ? 3 : 2, c: [PP_FX72_C.erdeTief, PP_FX72_C.erdeHell, PP_FX72_C.staub, PP_FX72_C.erde][Math.floor(Math.random() * 4)], dauer: ppFx72Zufall(700, 1150) }; }),
    risse: Array.from({ length: 7 }, (_, i) => { const w = Math.PI * (0.06 + 0.88 * (i / 6)) + ppFx72Zufall(-0.08, 0.08); return { w, L: ppFx72Zufall(1.5, 2.5) * z.hw, v: ppFx72Zufall(1.2, 2.6), bis: ppFx72Zufall(0.8, 1) }; }),
  };
};
function ppFx72FussMalen(g, cx, yUnten, W, Hf, legW, t) {
  const C = PP_FX72_C;
  // Bein: Schuppenmuster aus gestaffelten Reihen, Rand dunkel
  const x0 = Math.round(cx - legW / 2), yFuss = Math.round(yUnten - Hf);
  for (let y = 0; y <= yFuss; y++) {
    for (let i = 0; i < legW; i++) {
      const rand = i < 2 || i >= legW - 2, schuppe = ((y >> 2) + (i >> 2)) % 2 === 0, kante = (y % 4 === 0);
      const c = rand ? C.hautDunkel : (i < 5 ? C.hautHell : (schuppe ? C.haut : C.hautTief));
      g.put(x0 + i, y, kante && !rand ? C.hautDunkel : c, 1);
    }
  }
  // Fuß: Trapez, unten am breitesten
  for (let j = 0; j < Hf; j++) {
    const f = j / Math.max(1, Hf - 1), w = Math.round(legW + (W - legW) * Math.pow(f, 0.8)), xs = Math.round(cx - w / 2);
    for (let i = 0; i < w; i++) {
      const rand = i < 2 || i >= w - 2 || j === Hf - 1, schuppe = ((j >> 1) + (i >> 2)) % 2 === 0;
      g.put(xs + i, yFuss + j, rand ? C.hautDunkel : (i < 4 ? C.hautHell : (schuppe ? C.haut : C.hautTief)), 1);
    }
  }
  // Zehen mit Krallen unter dem Fuß: drei Blöcke mit Krallenspitzen
  const zw = Math.round(W / 3.4), ys = Math.round(yUnten);
  for (let k = -1; k <= 1; k++) {
    const zx = Math.round(cx + k * (W / 3.1) - zw / 2);
    for (let j = 0; j < 4; j++) for (let i = 0; i < zw; i++) g.put(zx + i, ys + j, (i < 2 || i >= zw - 2 || j === 3) ? C.hautDunkel : C.haut, 1);
    for (let j = 0; j < 5; j++) { const bw = Math.max(1, 4 - j); g.block(Math.round(zx + zw / 2 - bw / 2), ys + 4 + j, bw, 1, j === 4 ? C.knochenSchatten : C.kralle, 1); }
  }
}
const ppFx72StompMalen = (g, t, sz, te) => {
  const C = PP_FX72_C, z = ppFx72Zone(sz), cx = sz.cx, boden = sz.cy + z.hh * 0.7, E = PP_FX72_STOMP_EINSCHLAG, kk = te.W / Math.max(1, z.hw * 3);   // kk: Größe gegenüber der ersten Fassung (Fuß 1,67-fach)
  const fall = ppFx72U(t, 0, E), heb = ppFx72U(t, E + 300, E + 720);
  // Höhe der Fußsohle (Rasterzellen, y nach unten): fällt von weit oben (beschleunigend), steht, hebt sich (abbremsend) heraus
  const oben = -te.Hf - 40, yUnten = t < E ? oben + (boden - oben) * Math.pow(fall, 2.7) : t < E + 300 ? boden + (t < E + 90 ? 2 : 0) : boden - (boden + 30) * (1 - Math.pow(1 - heb, 2));
  // Vorwarnung: aufwirbelnde Staubkörner am Boden, kurz bevor der Fuß ankommt
  if (t > 260 && t < E) { const k = (t - 260) / (E - 260); for (let i = 0; i < 6; i++) { const x = cx + (((i * 37) % 11) - 5) / 5 * z.hw * 1.4, y = boden - 2 - ((i * 7 + Math.floor(t / 33)) % 5); g.put(x, y, C.erdeHell, 0.6 * k); } }
  // Risse, Ringe, Staub und Geröll liegen UNTER dem Fuß
  if (t >= E) {
    const dt = t - E;
    for (const r of te.risse) {
      const bis = ppFx72Klemme(dt / (210 / r.v), 0, r.bis), a = ppFx72Aus(t, E + 800, E + 1150);
      if (a <= 0) continue;
      const x1 = cx + Math.cos(r.w) * r.L * kk, y1 = boden + Math.sin(r.w) * r.L * kk * 0.38;
      ppFx72Riss(g, cx, boden, x1, y1, bis, 2, C.erdeTief, a);
      ppFx72Riss(g, cx, boden + 1, x1, y1 + 1, bis, 2, C.erdeHell, a * 0.7);
    }
    // flache Staubringe
    for (let k = 0; k < 2; k++) {
      const u = ppFx72U(dt, k * 80, 560 + k * 80); if (u <= 0 || u >= 1) continue;
      const rx = (0.4 + 2.2 * Math.pow(u, 0.6)) * z.hw * kk * (k ? 0.8 : 1), a = 1 - Math.pow(u, 1.6);
      g.ellRing(cx, boden, rx, rx * 0.3, k ? 1 : (u < 0.3 ? 2 : 1), k ? C.erdeHell : C.hellGold, a);
    }
    // Schockstern (Strahlen, kurz)
    const su = ppFx72U(dt, 0, 160);
    if (su > 0 && su < 1) for (let i = 0; i < 10; i++) { const w = (i / 10) * Math.PI * 2 + 0.2, L = (2 + 13 * su) * kk * (i % 2 ? 0.7 : 1); g.line(cx + Math.cos(w) * 3, boden + Math.sin(w) * 1.5, cx + Math.cos(w) * L, boden + Math.sin(w) * L * 0.5, i % 2 ? C.staub : C.kralle, 1 - su * 0.6); }
    // Staubwolken
    for (const s of te.staub) {
      const u = dt / s.dauer; if (u <= 0 || u >= 1) continue;
      const x = cx + s.x + s.vx * (dt / 1000), y = boden - 2 - s.vy * (dt / 1000) * (1 + u), r = s.r * (0.7 + 0.9 * u);
      g.disc(x, y, r * Math.sqrt(kk), s.c, 0.5 * (1 - u));
    }
    // Geröll
    for (const s of te.geroell) {
      const u = dt / s.dauer; if (u <= 0 || u >= 1) continue;
      const tt = dt / 1000, x = cx + s.vx * tt, y = boden + s.vy * tt + 90 * tt * tt;
      if (y > boden + 4) continue;
      g.block(x, y, s.s, s.s, s.c, u < 0.75 ? 1 : 1 - (u - 0.75) / 0.25);
    }
  }
  ppFx72FussMalen(g, cx, yUnten, te.W, te.Hf, te.legW, t);
};
const PpFx72Stomp = ppR1Leinwand(ppFx72StompMalen, 2200, ppFx72StompMass, {
  z: 10100, vorbereiten: ppFx72StompTeile,
  wirkung: (props) => { const a = ppFx72Wackeln(PP_FX72_STOMP_EINSCHLAG, 'stomp'), a2 = ppFx72Wackeln(PP_FX72_STOMP_EINSCHLAG + 280, 'light'), b = ppFx72Quetschen(props, PP_FX72_STOMP_EINSCHLAG + 20, 1100); return () => { clearTimeout(a); clearTimeout(a2); clearTimeout(b); }; },
});

// ───────────────────────── Kiefer (Spinor, Chimera: zubeißen) ─────────────────────────
// Ein Kiefer-Paar in lokalen Koordinaten: Beißachse = y (oben/unten), Beißlinie y = 0. `rot` 1 dreht um 90° (Kiefer von links/rechts) — nur Vielfache von 90°, die Pixel bleiben im Raster.
const PP_FX72_KIEFER = {
  // Spinor (Sprite): braune Haut (#8e503a / #b06746 / dunkel #68332a), helle Zähne, gelbes Rückensegel
  spinor: { haut: ppHex('#8e503a'), hell: ppHex('#b06746'), rand: ppHex('#68332a'), zahn: ppHex('#ebdcc1'), zahnSchatten: ppHex('#ca874e'), zahnfleisch: ppHex('#780014'), hoehle: ppHex('#12101f') },
  // Chimera (Sprite): graue Haut mit Violettstich (#535353 / #686868 / dunkel #3e3e51), braunrote Stacheln
  chimera: { haut: ppHex('#535353'), hell: ppHex('#686868'), rand: ppHex('#3e3e51'), zahn: ppHex('#ebdcc1'), zahnSchatten: ppHex('#c7855b'), zahnfleisch: ppHex('#8e503a'), hoehle: ppHex('#12101f') },
};
function ppFx72KieferMalen(g, cx, cy, rot, Wj, offen, K, zahnN, a) {
  const P = rot ? (lx, ly, c, al) => g.put(cx + ly, cy + lx, c, al) : (lx, ly, c, al) => g.put(cx + lx, cy + ly, c, al);
  const zl = Math.max(4, Math.round(Wj * 0.2)), T = Math.max(5, Math.round(Wj * 0.26)), halb = Math.round(Wj / 2);
  const kiefer = (richtung, breite, dick, versatz) => {   // richtung -1 = oberer Kiefer (Zähne nach unten), +1 = unterer (Zähne nach oben)
    const spitze = richtung * (offen / 2), zahnfleisch = spitze + richtung * zl, hb = Math.round(breite / 2);   // Zahnspitzen zur Mitte, Zahnfleischlinie außen
    // Körper: von der Zahnfleischlinie nach außen, nach hinten schmaler (Schnauzenform), Rand dunkel, Oberkante hell
    for (let j = 0; j < dick; j++) {
      const f = j / Math.max(1, dick - 1), w = Math.round(hb * (1 - 0.28 * f)), y = Math.round(zahnfleisch + richtung * (j + 1));
      for (let x = -w; x <= w; x++) { const rand = x === -w || x === w || j === dick - 1; P(x, y, rand ? K.rand : (j === dick - 2 ? K.hell : (Math.abs(x) % 6 < 2 && j % 3 === 1 ? K.rand : K.haut)), a); }
    }
    for (let x = -hb; x <= hb; x++) for (let k = 0; k < 2; k++) P(x, Math.round(zahnfleisch - richtung * k), K.zahnfleisch, a);   // Zahnfleischband
    // Zähne (Dreiecke zur Beißlinie), unterer Kiefer um halben Abstand versetzt
    const n = zahnN, tb = Math.max(2, Math.round(breite / n * 0.72));
    for (let i = 0; i < n; i++) {
      const cxz = Math.round(-hb + (i + 0.5 + versatz) * (breite / n)); if (cxz < -hb || cxz > hb) continue;
      for (let j = 0; j < zl; j++) { const w = Math.max(1, Math.round(tb * (1 - j / zl) / 2)), y = Math.round(zahnfleisch - richtung * j); for (let x = -w; x <= w; x++) P(cxz + x, y, x >= w && w > 0 ? K.zahnSchatten : K.zahn, a); }
    }
  };
  // Mundhöhle: dunkler Raum zwischen den Zahnreihen (liest sich als geöffnetes Maul), Zunge als helleres Band
  if (offen > 1) { const hb = Math.round(Wj * 0.44); for (let y = Math.ceil(-offen / 2); y <= offen / 2; y++) for (let x = -hb; x <= hb; x++) P(x, y, Math.abs(y) < offen * 0.12 ? K.zahnfleisch : K.hoehle, a * 0.55); }   // gedithert: das Ziel bleibt zu sehen
  kiefer(-1, Wj, T, 0);
  kiefer(1, Wj * 0.88, Math.round(T * 0.8), 0.5);
}
/** Öffnung der Kiefer (Rasterzellen) zur Zeit t: schließt auf `schnapp[0]`, beißt dort (kurz ineinander), öffnet halb und schließt wieder, … nach dem letzten Biss öffnet es langsam. */
function ppFx72Offen(t, schnapp, G0, zl) {
  const k0 = schnapp[0];
  if (t < k0) { const u = ppFx72U(t, 0, k0); return G0 * (1 - u * u); }
  for (let k = 0; k < schnapp.length; k++) {
    const sk = schnapp[k];
    if (t < sk + 50) return -zl * 0.35;                                       // Biss: Zähne greifen ineinander
    const naechst = schnapp[k + 1];
    if (naechst != null && t < naechst) { const u = ppFx72U(t, sk + 50, naechst), auf = ppFx72U(t, sk + 50, sk + 120); return G0 * 0.5 * auf * (1 - u * u * u); }
  }
  return G0 * 0.9 * ppFx72U(t, schnapp[schnapp.length - 1] + 50, schnapp[schnapp.length - 1] + 420);
}
const PP_FX72_BRUCH = [PP_FX72_C.kralle, PP_FX72_C.knochen, PP_FX72_C.staub, PP_FX72_C.knochenSchatten];
/** Beißeffekt an der Beißlinie: kurze Strahlen, Knochensplitter, flacher Ring. `dt` = ms seit dem Biss, `gross` = Größe in Zellen. */
function ppFx72BissWirkung(g, cx, cy, rot, dt, gross, farbeA, farbeB, splitter) {
  const su = ppFx72U(dt, 0, 130);
  if (su < 1) for (let i = 0; i < 12; i++) { const w = (i / 12) * Math.PI * 2 + 0.3, L = (3 + gross * 0.7 * su) * (i % 2 ? 0.65 : 1); g.line(cx + Math.cos(w) * 3, cy + Math.sin(w) * 3, cx + Math.cos(w) * L, cy + Math.sin(w) * L, i % 2 ? farbeB : farbeA, 1 - su * 0.6); }
  const ru = ppFx72U(dt, 0, 320);
  if (ru > 0 && ru < 1) { const R = 3 + gross * 1.1 * Math.pow(ru, 0.6); g.ellRing(cx, cy, R, R * 0.62, ru < 0.3 ? 2 : 1, farbeA, 1 - Math.pow(ru, 1.6)); }
  for (const s of splitter) {
    const u = dt / s.dauer; if (u <= 0 || u >= 1) continue;
    const tt = dt / 1000;
    g.block(cx + s.vx * tt, cy + s.vy * tt + 70 * tt * tt, s.s, s.s, s.c, u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3);
  }
}
const ppFx72Splitter = (n, v) => Array.from({ length: n }, () => { const w = Math.random() * Math.PI * 2, sp = ppFx72Zufall(v * 0.5, v); return { vx: Math.cos(w) * sp, vy: Math.sin(w) * sp - v * 0.3, s: Math.random() < 0.35 ? 2 : 1, c: PP_FX72_BRUCH[Math.floor(Math.random() * 4)], dauer: ppFx72Zufall(380, 760) }; });

// ───────────────────────── Gigantisaur Spinor: Crunch ─────────────────────────
// Kiefer von oben und unten (braune Haut wie im Sprite); je nach Kartenzahl 1–3 Bisse im Abstand von 200 ms (≤ 3 Karten: 1, ≤ 7: 2, sonst 3). Erster Biss bei 300 ms; `ppFx72SpinorBisse` — gleiche Rechnung im Kartenskript.
const ppFx72SpinorBisse = (cards) => (cards <= 3 ? 1 : cards <= 7 ? 2 : 3);
const ppFx72SpinorMass = () => ({ breite: 640, hoehe: 640 });
const ppFx72SpinorTeile = (sz) => {
  const z = ppFx72Zone(sz), p = sz.props || {}, n = ppFx72SpinorBisse(Math.round(p.cards || (p.damage ? p.damage / 50 : 4))), Wj = Math.round(Math.max(36, z.hw * 2 * 2.1) * (1 + 0.06 * (n - 1)));
  return { n, Wj, schnapp: Array.from({ length: n }, (_, i) => 300 + i * 200), splitter: Array.from({ length: n }, () => ppFx72Splitter(16, 50)) };
};
const ppFx72SpinorMalen = (g, t, sz, te) => {
  const C = PP_FX72_C, cx = sz.cx, cy = sz.cy, zl = Math.max(4, Math.round(te.Wj * 0.2)), G0 = te.Wj * 0.95;
  const ende = te.schnapp[te.n - 1] + 470;
  if (t > ende) return;
  const a = Math.min(1, t / 90) * ppFx72Aus(t, te.schnapp[te.n - 1] + 200, ende);   // Einblenden vorn, Ausdithern hinten
  ppFx72KieferMalen(g, cx, cy, 0, te.Wj, ppFx72Offen(t, te.schnapp, G0, zl), PP_FX72_KIEFER.spinor, 7, a);
  te.schnapp.forEach((sk, i) => { if (t >= sk) ppFx72BissWirkung(g, cx, cy, 1, t - sk, te.Wj * (i === te.n - 1 ? 0.5 : 0.32), C.gelb, C.creme, te.splitter[i]); });
};
const PpFx72Spinor = ppR1Leinwand(ppFx72SpinorMalen, 1500, ppFx72SpinorMass, {
  z: 10100, vorbereiten: ppFx72SpinorTeile,
  wirkung: (props) => {
    const n = ppFx72SpinorBisse(Math.round(props.cards || (props.damage ? props.damage / 50 : 4))), ids = [];
    for (let i = 0; i < n; i++) ids.push(ppFx72Wackeln(300 + i * 200, i === n - 1 ? 'heavy' : 'light'));
    ids.push(ppFx72Quetschen(props, 300 + (n - 1) * 200 + 20, 450));
    return () => ids.forEach(clearTimeout);
  },
});

// ───────────────────────── Gigantisaur Chimera: Crunch ─────────────────────────
// EIN großer Biss von oben und unten der obere Kiefer brennt (Flammen steigen auf), vom unteren tropft Gift, beim Biss zuckt ein Blitz zwischen den Zähnen,
// danach drei Ringe in den drei Farben (Feuer, Gift, Blitz). Biss bei 400 ms.
const PP_FX72_CH_EINSCHLAG = 400;
const ppFx72ChimeraMass = () => ({ breite: 720, hoehe: 720 });
const ppFx72ChimeraTeile = (sz) => {
  const z = ppFx72Zone(sz), Wj = Math.round(Math.max(38, z.hw * 2 * 2.3));
  return { Wj, splitter: ppFx72Splitter(22, 56), jit: Array.from({ length: 40 }, () => ppFx72Zufall(-1, 1)),
    flammen: Array.from({ length: 12 }, (_, i) => ({ x: (i / 11 - 0.5) * 0.9, ph: Math.random(), h: ppFx72Zufall(4, 9) })),
    tropfen: Array.from({ length: 7 }, (_, i) => ({ x: (i / 6 - 0.5) * 0.8, ph: Math.random(), v: ppFx72Zufall(20, 40) })) };
};
/** Gezackter Blitz von (x0,y0) nach (x1,y1): Knicke alle ~4 Zellen, je Bildtakt (~66 ms) neu gewürfelt aus dem festen Zufallsfeld `jit` (-1…1). */
const ppFx72Zacken = (g, x0, y0, x1, y1, dicke, farbe, a, jit, t) => {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / 4)), nx = -(y1 - y0) / (L || 1), ny = (x1 - x0) / (L || 1), takt = Math.floor(t / 66) * 7;
  let vx = x0, vy = y0;
  for (let k = 1; k <= n; k++) {
    const f = k / n, aus = k === n ? 0 : jit[(takt + k) % jit.length] * 4;
    const x = x0 + (x1 - x0) * f + nx * aus, y = y0 + (y1 - y0) * f + ny * aus;
    g.line(vx, vy, x, y, farbe, a, dicke);
    vx = x; vy = y;
  }
};
const ppFx72ChimeraMalen = (g, t, sz, te) => {
  const C = PP_FX72_C, cx = sz.cx, cy = sz.cy, E = PP_FX72_CH_EINSCHLAG, Wj = te.Wj, zl = Math.max(4, Math.round(Wj * 0.2)), G0 = Wj * 0.95;
  const ende = E + 520;
  if (t > ende + 100) return;
  const a = Math.min(1, t / 90) * ppFx72Aus(t, E + 160, ende);
  const offen = ppFx72Offen(t, [E], G0, zl);
  ppFx72KieferMalen(g, cx, cy, 0, Wj, offen, PP_FX72_KIEFER.chimera, 8, a);
  // Flammen am oberen Kiefer, Gifttropfen am unteren
  const obenY = cy - (offen / 2 + zl + Math.max(5, Math.round(Wj * 0.26))), untenY = cy + (offen / 2 + zl + Math.max(5, Math.round(Wj * 0.26)) * 0.8);
  for (const f of te.flammen) { const u = (t / 360 + f.ph) % 1, h = f.h * (1 - u); g.line(cx + f.x * Wj, obenY - u * f.h * 1.5, cx + f.x * Wj, obenY - u * f.h * 1.5 - h * 0.6, u < 0.5 ? C.feuerKern : C.feuer, a * (1 - u * 0.6)); }
  for (const d of te.tropfen) { const u = (t / 700 + d.ph) % 1; g.block(cx + d.x * Wj, untenY + u * d.v, 2, 2, C.giftKern, a * (1 - u)); }
  if (t >= E) {
    const dt = t - E, farben = [C.feuer, C.giftKern, C.blitz];
    ppFx72BissWirkung(g, cx, cy, 0, dt, Wj * 0.55, C.feuerKern, C.creme, te.splitter);
    if (dt < 160) ppFx72Zacken(g, cx - Wj * 0.45, cy, cx + Wj * 0.45, cy, 1, C.blitz, 1 - dt / 160, te.jit, t), ppFx72Zacken(g, cx - Wj * 0.45, cy + 1, cx + Wj * 0.45, cy + 1, 1, C.blitzKern, 1 - dt / 160, te.jit, t + 33);
    for (let k = 0; k < 3; k++) {
      const u = ppFx72U(dt, 60 + k * 50, 420 + k * 50); if (u <= 0 || u >= 1) continue;
      const R = 4 + Wj * 0.75 * Math.pow(u, 0.6);
      g.ellRing(cx, cy, R, R * 0.55, 2, farben[k], 1 - Math.pow(u, 1.8));
    }
  }
};
const PpFx72Chimera = ppR1Leinwand(ppFx72ChimeraMalen, 1100, ppFx72ChimeraMass, {
  z: 10100, vorbereiten: ppFx72ChimeraTeile,
  wirkung: (props) => { const a = ppFx72Wackeln(PP_FX72_CH_EINSCHLAG, 'heavy'), b = ppFx72Quetschen(props, PP_FX72_CH_EINSCHLAG + 10, 450); return () => { clearTimeout(a); clearTimeout(b); }; },
});

// ───────────────────────── Güldefaber: Gold-Gewinn ─────────────────────────
const PP_FX72_MUENZE = [
  ['..XXX..', '.XWWHX.', 'XWHHHHX', 'XWHHHDX', 'XHHHHDX', '.XHHDX.', '..XXX..'],   // breit
  ['.XXX.', 'XWHHX', 'XWHHX', 'XHHDX', 'XHHDX', 'XHDDX', '.XXX.'],               // mittel
  ['.XX.', 'XWX.', 'XWHX', 'XHDX', 'XHDX', 'XHDX', '.XX.'],                      // schmal
];
const ppFx72GoldZiel = (props) => {
  try {
    const el = document.querySelector(`[data-gold-player="${props.goldOwner}"]`);
    if (!el) return null;
    const r = el.getBoundingClientRect(), hx = props.zoneEl && props.zoneEl.isConnected ? (() => { const q = props.zoneEl.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; })() : { x: props.x, y: props.y };
    return { dx: r.left + r.width / 2 - hx.x, dy: r.top + r.height / 2 - hx.y };
  } catch (e) { return null; }
};
const ppFx72GoldMass = (props) => {
  const z = ppFx72GoldZiel(props) || { dx: 300, dy: 300 }, rand = 120;
  const minX = Math.min(0, z.dx) - rand, maxX = Math.max(0, z.dx) + rand, minY = Math.min(0, z.dy) - rand - 60, maxY = Math.max(0, z.dy) + rand;
  return { breite: Math.min(1700, maxX - minX), hoehe: Math.min(1100, maxY - minY), ankerX: -minX, ankerY: -minY };
};
const ppFx72GoldTeile = (sz) => {
  const p = sz.props || {}, z = ppFx72GoldZiel(p) || { dx: 300, dy: 300 }, n = ppFx72Klemme(Math.round((p.amount || 20) / 3), 3, 9), zz = ppFx72Zone(sz);
  return {
    tx: sz.cx + z.dx / sz.S, ty: sz.cy + z.dy / sz.S,   // absolut in Leinwand-Zellen (Anker = Mitte des Helden)
    muenzen: Array.from({ length: n }, (_, i) => ({
      start: 140 + i * 55, vx: ppFx72Zufall(-22, 22), vy: ppFx72Zufall(34, 52), steig: 260, flug: 520 + ppFx72Zufall(0, 120), bogen: ppFx72Zufall(10, 26) * (i % 2 ? 1 : -1), phase: Math.floor(Math.random() * 3),
    })),
    zz,
  };
};
const ppFx72GoldMalen = (g, t, sz, te) => {
  const C = PP_FX72_C, cx = sz.cx, cy = sz.cy, zz = te.zz, pal = { X: C.gold, W: C.hellGold, H: C.gelb, D: C.tinte };
  // Goldringe am Fuß und aufsteigende Lichtstreifen
  for (let k = 0; k < 2; k++) {
    const u = ppFx72U(t, k * 120, 460 + k * 120); if (u <= 0 || u >= 1) continue;
    g.ellRing(cx, cy + zz.hh * 0.6, (2 + 1.4 * zz.hw * Math.pow(u, 0.6)), (2 + 1.4 * zz.hw * Math.pow(u, 0.6)) * 0.32, u < 0.3 ? 2 : 1, k ? C.gold : C.hellGold, 1 - Math.pow(u, 1.5));
  }
  const su = ppFx72U(t, 40, 520);
  if (su > 0 && su < 1) for (let i = 0; i < 7; i++) { const x = cx + (i - 3) * zz.hw * 0.28, h = (6 + (i * 5) % 9) * (1 - Math.abs(su - 0.4)), y0 = cy + zz.hh * 0.5 - su * zz.hh * 0.8; g.line(x, y0, x, y0 - h, i % 2 ? C.hellGold : C.gelb, 1 - su * 0.8); }
  te.muenzen.forEach((m, i) => {
    const dt = t - m.start; if (dt < 0) return;
    const x0 = cx + m.vx * 0.2, y0 = cy - zz.hh * 0.2;
    let x, y;
    if (dt < m.steig) {           // sprudeln hoch und verlangsamen
      const u = dt / m.steig, e = 1 - (1 - u) * (1 - u);
      x = x0 + m.vx * e * 0.5; y = y0 - m.vy * 0.6 * e;
    } else {                      // Bogen zur Goldanzeige
      const u = Math.min(1, (dt - m.steig) / m.flug), e = u * u * (3 - 2 * u);
      const sx = x0 + m.vx * 0.5, sy = y0 - m.vy * 0.6;
      x = sx + (te.tx - sx) * e; y = sy + (te.ty - sy) * e - Math.sin(u * Math.PI) * (zz.hh * 0.8 + 12) + m.bogen * Math.sin(u * Math.PI) * 0.3;
      if (u >= 1) {               // Ankunft: kleiner Ring + Funken
        const a = ppFx72U(dt - m.steig - m.flug, 0, 260);
        if (a < 1) { g.ring(te.tx, te.ty, Math.max(0, 1 + 7 * a - 1), 1 + 7 * a, C.hellGold, 1 - a); for (let k = 0; k < 4; k++) { const w = k * Math.PI / 2 + i; g.put(te.tx + Math.cos(w) * (3 + 8 * a), te.ty + Math.sin(w) * (3 + 8 * a), C.creme, 1 - a); } }
        return;
      }
      // Schweif (drei Nachbilder, gedithert)
      for (let k = 1; k <= 3; k++) { const uu = Math.max(0, u - k * 0.05), ee = uu * uu * (3 - 2 * uu); g.put(sx + (te.tx - sx) * ee, sy + (te.ty - sy) * ee - Math.sin(uu * Math.PI) * (zz.hh * 0.8 + 12) + m.bogen * Math.sin(uu * Math.PI) * 0.3, C.gelb, 0.7 - k * 0.2); }
    }
    const frame = Math.floor((t / 66) + m.phase) % 4, bild = frame === 0 ? 0 : frame === 1 ? 1 : frame === 2 ? 2 : 1;
    g.spr(PP_FX72_MUENZE[bild], pal, x, y, 1);
  });
};
const PpFx72Gold = ppR1Leinwand(ppFx72GoldMalen, 1700, ppFx72GoldMass, { z: 10100, vorbereiten: ppFx72GoldTeile });

// ───────────────────────── Ausweichen (escape_dodge: Escape, Accidental Dodge) ─────────────────────────
//  Der Held weicht mit seiner animierten FIGUR sichtbar zur Seite aus: kurzes Ducken, Sprung zur Seite (gestreckt, Staubwolke), Halt mit Federung, zurück an den Platz.
//  Technik wie das Rammen (app-fx-27): die Figur steht in der Sprite-Ebene (`zone._ppFigurPlatz`), verschoben wird sie mit der Einzeleigenschaft `translate`, gestreckt das Canvas
//  mit `scale`; ganze Pixel im 30-Hz-Takt. Die Karte bleibt stehen. Hat die Zone keine fahrbereite Figur (kein Sheet, versteinert, eingefroren, tot …), wackelt wie früher die Karte.
//  Gesamtdauer 720 ms (Server wartet in Accidental Dodge/Escape ~400 ms bis zum Schutz: da steht die Figur am Zielpunkt).
const PP_FX72_AW_MS = 720, PP_FX72_AW_BILD = 1000 / 30;
const PP_FX72_AW_LADEN = [1.16, 0.88], PP_FX72_AW_FAHRT = [1.5, 0.78], PP_FX72_AW_FEDER = [[1.25, 0.8], [0.92, 1.12], [1.03, 0.97], [1, 1]];
/** Weg-Anteil p (0 = Platz, 1 = ausgewichen) zur Zeit t (ms); `tFrei` = Zeitpunkt, ab dem der Held zurückkehrt. */
function ppFx72AwSpur(t, tFrei) {
  if (t < 100) return { p: 0, laden: true };
  if (t < 230) { const u = (t - 100) / 130; return { p: 1 - Math.pow(1 - u, 3) }; }
  if (t < tFrei) return { p: 1 };
  if (t < tFrei + 170) { const u = (t - tFrei) / 170; return { p: 1 - (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2) }; }
  return { p: 0 };
}
/** Zone zum Ereignis: das vom Brett gereichte Element, sonst die nächste Heldenzone am Ankerpunkt. */
function ppFx72AwZone(zoneEl, x, y) {
  if (zoneEl && zoneEl.isConnected) return zoneEl;
  let zone = null, bestDist = Infinity;
  document.querySelectorAll('[data-hero-zone]').forEach(el => { const r = el.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - x) + Math.abs(r.top + r.height / 2 - y); if (d < bestDist) { bestDist = d; zone = el; } });
  return bestDist < 120 ? zone : null;
}
/**
 * Startet das Ausweichen einer Zone. `halten`: der Held bleibt draußen, bis `escape_dodge_end` kommt (Accidental Dodge: die Angriffsanimation trifft die LEERE Zone, erst danach kehrt er zurück;
 * Netz: spätestens nach 4,5 s). Ohne `halten` (Escape): fester Ablauf, zurück nach 480 ms. Die Steuerung hängt an der Zone (`zone._ppAw`), nicht an der Lebensdauer der Animationskomponente.
 */
function ppFx72AwStart(zone, halten, heroIdx) {
  const HA = window.HeroIdleAnims;
  if (zone._ppAw) { try { zone._ppAw.ende(); } catch (e) { /* weg */ } }
  const a = HA.lageInEbene(zone);
  // Richtung: zur Seite mit mehr Platz (linke Brettseite → nach links, rechte → nach rechts, Mitte je nach Heldenplatz)
  const r0 = zone.getBoundingClientRect(), mitte = r0.left + r0.width / 2, fenster = window.innerWidth / 2;
  const dir = Math.abs(mitte - fenster) < r0.width * 0.4 ? (((heroIdx | 0) % 2) ? 1 : -1) : (mitte < fenster ? -1 : 1);
  const weg = Math.round(a.w * 0.75) * dir;
  const heroPx = (() => { try { const cv = zone._ppFigurPlatz && zone._ppFigurPlatz.querySelector('canvas'); const bs = parseFloat(document.documentElement.style.getPropertyValue('--board-scale')) || 1, q = cv && cv.width > 0 && cv.offsetWidth > 0 ? cv.offsetWidth / cv.width / bs : 0; return q > 1 && q < 8 ? q : 0; } catch (e) { return 0; } })();
  const stauben = [PP_FX27_FARBE.creme, PP_FX27_FARBE.grau, PP_FX27_FARBE.creme, PP_FX27_FARBE.blau];
  const raf = window.ppTaktRaf || window.requestAnimationFrame, t0 = performance.now();
  zone._ppRammt = (zone._ppRammt || 0) + 1;   // die Figur bleibt ausgefahren (kein Einklappen beim Hover)
  HA.markiere();
  let tFrei = halten ? 4500 : 480, rueckKlang = false, aus = false, bindung = null, letzt = -1, vorher = 0, ruhe = 99, wasFahrt = false;
  const C = {};
  const loesen = (b) => { try { if (b) { b.platz.style.translate = ''; if (b.canvas) b.canvas.style.scale = ''; } } catch (e) { /* weg */ } };
  C.ende = () => {
    if (aus) return;
    aus = true;
    loesen(bindung); bindung = null;
    zone._ppRammt = Math.max(0, (zone._ppRammt || 1) - 1);
    if (zone._ppAw === C) zone._ppAw = null;
    HA.markiere();
  };
  /** Angriff durch: zurückkehren (kleine Schonfrist, damit die Trefferanimation auf der leeren Zone sichtbar ausläuft; nie vor dem Ende des Absprungs). */
  C.frei = (schonfrist) => { const jetzt = performance.now() - t0; tFrei = Math.min(tFrei, Math.max(330, jetzt + (schonfrist == null ? 150 : schonfrist))); };
  const tick = () => {
    if (aus) return;
    const t = performance.now() - t0, bild = Math.floor(t / PP_FX72_AW_BILD);
    if (bild !== letzt) {
      letzt = bild;
      if (t >= tFrei + 240 || !zone.isConnected) { C.ende(); return; }
      if (!rueckKlang && t >= tFrei) { rueckKlang = true; try { if (window.playSFXForZoneAnim) window.playSFXForZoneAnim('escape_dodge_rueck', {}); } catch (e) { /* Klang optional */ } }   // Rückkehr: eigener Klang zu BEGINN der Bewegung
      const platz = zone._ppFigurPlatz;
      if (platz && platz.isConnected) {
        if (!bindung || bindung.platz !== platz) { loesen(bindung); bindung = { platz, canvas: platz.querySelector('canvas.hero-idle-canvas') }; }
        const sp = ppFx72AwSpur(t, tFrei), px = Math.round(weg * sp.p), fahrt = Math.abs(px - vorher) >= Math.max(2, a.w * 0.045);
        vorher = px;
        let sx = 1, sy = 1;
        if (fahrt) { sx = PP_FX72_AW_FAHRT[0]; sy = PP_FX72_AW_FAHRT[1]; ruhe = -1; }
        else { ruhe++; if (ruhe >= 0 && ruhe < PP_FX72_AW_FEDER.length) { sx = PP_FX72_AW_FEDER[ruhe][0]; sy = PP_FX72_AW_FEDER[ruhe][1]; } else if (sp.laden) { sx = PP_FX72_AW_LADEN[0]; sy = PP_FX72_AW_LADEN[1]; } }
        // Staub beim Absprung und bei jedem Halt (Pixelwolke der Sprite-Ebene, wie beim Rammen)
        if (typeof ppFx27Wolke === 'function') {
          const fuss = { x: a.x + a.w / 2 + px, y: a.y + a.h / 2 };
          if (fahrt && !wasFahrt) ppFx27Wolke(HA.ebene(), fuss.x - dir * a.w * 0.1, fuss.y, 6, stauben, { streu: 22, breit: 18, tief: 6, dauer: 330, pixel: heroPx });
          if (!fahrt && wasFahrt) ppFx27Wolke(HA.ebene(), fuss.x, fuss.y, 8, stauben, { streu: 28, breit: 20, tief: 6, dauer: 380, pixel: heroPx });
        }
        wasFahrt = fahrt;
        platz.style.translate = px + 'px 0px';
        if (bindung.canvas) bindung.canvas.style.scale = sx + ' ' + sy;
      }
    }
    raf(tick);
  };
  zone._ppAw = C;
  raf(tick);
  return C;
}
function PpFx72Ausweichen({ x, y, zoneEl, heroIdx, halten }) {
  useEffect(() => {
    const zone = ppFx72AwZone(zoneEl, x, y);
    if (!zone) return undefined;
    const HA = window.HeroIdleAnims;
    // Rückfall: keine fahrbereite Figur → die Karte wackelt wie bisher (CSS-Klasse `escape-dodging`)
    if (!HA || typeof ppFx27KannFigur !== 'function' || !ppFx27KannFigur(zone) || !HA.lageInEbene(zone)) {
      zone.classList.add('escape-dodging');
      const t = setTimeout(() => zone.classList.remove('escape-dodging'), PP_FX72_AW_MS);
      return () => { clearTimeout(t); zone.classList.remove('escape-dodging'); };
    }
    ppFx72AwStart(zone, !!halten, heroIdx);   // läuft unabhängig von der Lebensdauer dieser Komponente
    return undefined;
  }, []);
  return null;
}
/** `escape_dodge_end`: die Angriffsanimation ist durch (Accidental Dodge) — der Held darf zurückkehren. */
function PpFx72AusweichenEnde({ x, y, zoneEl, schonfrist }) {
  useEffect(() => {
    const zone = ppFx72AwZone(zoneEl, x, y);
    if (zone && zone._ppAw) zone._ppAw.frei(schonfrist);
  }, []);
  return null;
}

// ───────────────────────── Anmeldung ─────────────────────────
if (!window.__ppFx72Aus) {
  ppFxUeberschreiben('giant_dino_stomp', PpFx72Stomp);
  // Neue Typen: im Rückfall (`__ppFxAlt`) die bisherigen Bilder
  ANIM_REGISTRY.spinor_crunch = window.__ppFxAlt ? ANIM_REGISTRY.dino_bite : PpFx72Spinor;
  ANIM_REGISTRY.chimera_crunch = window.__ppFxAlt ? ANIM_REGISTRY.dino_bite : PpFx72Chimera;
  ANIM_REGISTRY.guldefaber_gold = window.__ppFxAlt ? ANIM_REGISTRY.gold_sparkle : PpFx72Gold;
  ppFxUeberschreiben('escape_dodge', PpFx72Ausweichen);
  ANIM_REGISTRY.escape_dodge_end = PpFx72AusweichenEnde;
}
