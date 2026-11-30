// app-fx-72: Gigantisaur-Animationen (Stomp, Spinor, Chimera) und der Gold-Effekt von Güldefaber — Pixelart-Leinwand, Trailer-Look
//
// ═════════════════════════════════════════════════════════════════
//  Alles auf EINER Leinwand je Animation (`ppR1Leinwand`, app-board.jsx): Rasterzelle = Hero-Pixel des Ziels, 30 Bilder/s auf dem globalen Takt, feste Palettenfarben, Dither statt Alpha, kein
//  Weichzeichner, keine Ovale/Scheiben (Spielgestalter-Entscheidung: keine deckenden Aufleucht-Ovale), Bewegung in ganzen Rasterpixeln.
//
//  giant_dino_stomp  (Gigantisaur Stomp; ersetzt die DOM-Fassung)  0–380 ms ein riesiger Echsenfuß (Bein mit Schuppen, drei Zehen mit Krallen) stürzt von oben auf die Zielzone (beschleunigend);
//                    380 ms Einschlag: Bildschirmwackeln (schwer), Quetschen der Zone, Schockstern, flache Staubringe, Staubwolken (klein, gedithert), Geröll in Bögen, sieben Risse im Boden;
//                    520–900 ms der Fuß hebt sich wieder heraus, die Risse bleiben bis ~1100 ms und dithern weg. Die Engine wartet 560 ms bis zum Schaden (gigantisaur-stomp.js).
//  spinor_slash      (Gigantisaur Spinor, Nutzlast `cards`)         ein Hieb des Rückensegels je abgeworfener Karte (höchstens 9): diagonale Klingenbänder (Orange, Gelb, Creme)
//                    schneiden im Abstand von 40 ms über das Ziel, am Ende des Hiebs stieben Funken; nach dem letzten Hieb brechen fünf Knochenstacheln aus dem Boden (steigen, halten, ziehen sich zurück).
//                    Die Engine wartet 480 ms (gigantisaur-spinor.js).
//  chimera_blast     (Gigantisaur Chimera, Nutzlast `damage`)       drei Atemstrahlen (Feuer, Gift, Blitz) laufen von oben auf das Ziel zu, dazu kreisen so viele Dino-Schädel (damage / 100, höchstens 10)
//                    spiralförmig nach innen; bei 400 ms vereinen sich die Strahlen: drei Ringe in den drei Farben, drei Spiralarme aus Funken, kleines Wackeln. Die Engine wartet 420 ms.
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
  return setTimeout(() => { try { if (window.ppFx67EngineWackeln) window.ppFx67EngineWackeln(art); } catch (e) { /* ohne */ } }, ms);
}

// ───────────────────────── Gigantisaur Stomp ─────────────────────────
const PP_FX72_STOMP_EINSCHLAG = 380;
const ppFx72StompMass = (props) => ({ breite: 560, hoehe: 1000, ankerX: 280, ankerY: 820 });
const ppFx72StompTeile = (sz) => {
  const z = ppFx72Zone(sz), W = Math.max(26, Math.round(z.hw * 2 * 1.5)), Hf = Math.round(W * 0.34);
  return {
    W, Hf, legW: Math.round(W * 0.56),
    staub: Array.from({ length: 13 }, (_, i) => ({ x: (i / 12 - 0.5) * W * 1.2, vx: (i / 12 - 0.5) * ppFx72Zufall(10, 22), vy: ppFx72Zufall(8, 18), r: ppFx72Zufall(1.4, 2.8), c: [PP_FX72_C.staub, PP_FX72_C.erdeHell, PP_FX72_C.erde][i % 3], dauer: ppFx72Zufall(480, 900) })),
    geroell: Array.from({ length: 16 }, () => { const w = ppFx72Zufall(-Math.PI * 0.95, -Math.PI * 0.05); const v = ppFx72Zufall(24, 62); return { vx: Math.cos(w) * v, vy: Math.sin(w) * v, s: Math.random() < 0.4 ? 3 : 2, c: [PP_FX72_C.erdeTief, PP_FX72_C.erdeHell, PP_FX72_C.staub, PP_FX72_C.erde][Math.floor(Math.random() * 4)], dauer: ppFx72Zufall(500, 820) }; }),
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
  const C = PP_FX72_C, z = ppFx72Zone(sz), cx = sz.cx, boden = sz.cy + z.hh * 0.7, E = PP_FX72_STOMP_EINSCHLAG;
  const fall = ppFx72U(t, 0, E), heb = ppFx72U(t, 520, 900);
  // Höhe der Fußsohle (Rasterzellen, y nach unten): fällt von weit oben (beschleunigend), steht, hebt sich (abbremsend) heraus
  const oben = -te.Hf - 40, yUnten = t < E ? oben + (boden - oben) * Math.pow(fall, 2.2) : t < 520 ? boden : boden - (boden + 30) * (1 - Math.pow(1 - heb, 2));
  // Vorwarnung: aufwirbelnde Staubkörner am Boden, kurz bevor der Fuß ankommt
  if (t > 160 && t < E) { const k = (t - 160) / (E - 160); for (let i = 0; i < 6; i++) { const x = cx + (((i * 37) % 11) - 5) / 5 * z.hw * 1.4, y = boden - 2 - ((i * 7 + Math.floor(t / 33)) % 5); g.put(x, y, C.erdeHell, 0.6 * k); } }
  // Risse, Ringe, Staub und Geröll liegen UNTER dem Fuß
  if (t >= E) {
    const dt = t - E;
    for (const r of te.risse) {
      const bis = ppFx72Klemme(dt / (140 / r.v), 0, r.bis), a = ppFx72Aus(t, 1000, 1300);
      if (a <= 0) continue;
      const x1 = cx + Math.cos(r.w) * r.L, y1 = boden + Math.sin(r.w) * r.L * 0.38;
      ppFx72Riss(g, cx, boden, x1, y1, bis, 2, C.erdeTief, a);
      ppFx72Riss(g, cx, boden + 1, x1, y1 + 1, bis, 2, C.erdeHell, a * 0.7);
    }
    // flache Staubringe
    for (let k = 0; k < 2; k++) {
      const u = ppFx72U(dt, k * 60, 380 + k * 60); if (u <= 0 || u >= 1) continue;
      const rx = (0.4 + 2.2 * Math.pow(u, 0.6)) * z.hw * (k ? 0.8 : 1), a = 1 - Math.pow(u, 1.6);
      g.ellRing(cx, boden, rx, rx * 0.3, k ? 1 : (u < 0.3 ? 2 : 1), k ? C.erdeHell : C.hellGold, a);
    }
    // Schockstern (Strahlen, kurz)
    const su = ppFx72U(dt, 0, 110);
    if (su > 0 && su < 1) for (let i = 0; i < 10; i++) { const w = (i / 10) * Math.PI * 2 + 0.2, L = (2 + 13 * su) * (i % 2 ? 0.7 : 1); g.line(cx + Math.cos(w) * 3, boden + Math.sin(w) * 1.5, cx + Math.cos(w) * L, boden + Math.sin(w) * L * 0.5, i % 2 ? C.staub : C.kralle, 1 - su * 0.6); }
    // Staubwolken
    for (const s of te.staub) {
      const u = dt / s.dauer; if (u <= 0 || u >= 1) continue;
      const x = cx + s.x + s.vx * (dt / 1000), y = boden - 2 - s.vy * (dt / 1000) * (1 + u), r = s.r * (0.7 + 0.9 * u);
      g.disc(x, y, r, s.c, 0.5 * (1 - u));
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
const PpFx72Stomp = ppR1Leinwand(ppFx72StompMalen, 1350, ppFx72StompMass, {
  z: 10100, vorbereiten: ppFx72StompTeile,
  wirkung: (props) => { const a = ppFx72Wackeln(PP_FX72_STOMP_EINSCHLAG, 'heavy'), b = ppFx72Quetschen(props, PP_FX72_STOMP_EINSCHLAG + 20, 850); return () => { clearTimeout(a); clearTimeout(b); }; },
});

// ───────────────────────── Gigantisaur Spinor ─────────────────────────
const ppFx72SpinorMass = () => ({ breite: 360, hoehe: 360 });
const ppFx72SpinorTeile = (sz) => {
  const z = ppFx72Zone(sz), p = sz.props || {}, n = ppFx72Klemme(Math.round(p.cards || (p.damage ? p.damage / 50 : 4)), 1, 9), takt = Math.min(48, 380 / n);
  const hiebe = Array.from({ length: n }, (_, i) => {
    const a = (i % 2 ? Math.PI * 0.82 : Math.PI * 0.18) + ppFx72Zufall(-0.12, 0.12);   // abwechselnd ↘ und ↙, leicht gestreut
    const L = z.hw * ppFx72Zufall(3.8, 4.8), jx = ppFx72Zufall(-0.35, 0.35) * z.hw, jy = ppFx72Zufall(-0.3, 0.3) * z.hh;
    return { start: 20 + i * takt, a, L, jx, jy, dauer: 150 };
  });
  const ende = hiebe[hiebe.length - 1].start + 150;
  return {
    hiebe, ende,
    funken: hiebe.map(() => Array.from({ length: 5 }, () => ({ w: ppFx72Zufall(0, Math.PI * 2), v: ppFx72Zufall(14, 34), c: Math.random() < 0.5 ? PP_FX72_C.gelb : PP_FX72_C.creme }))),
    stacheln: Array.from({ length: 5 }, (_, i) => ({ x: (i / 4 - 0.5) * z.hw * 2.2 + ppFx72Zufall(-2, 2), h: ppFx72Zufall(15, 24), b: ppFx72Zufall(5, 7), v: i * 25 })),
  };
};
function ppFx72Stachel(g, x, yBasis, h, b, c1, c2, c3) {
  for (let j = 0; j < h; j++) {
    const w = Math.max(1, Math.round(b * (1 - j / h))), y = Math.round(yBasis - j), xs = Math.round(x - w / 2);
    for (let i = 0; i < w; i++) g.put(xs + i, y, i === 0 ? c3 : (i === w - 1 ? c2 : c1), 1);
  }
}
const ppFx72SpinorMalen = (g, t, sz, te) => {
  const C = PP_FX72_C, z = ppFx72Zone(sz), cx = sz.cx, cy = sz.cy, boden = cy + z.hh * 0.8;
  // Knochenstacheln: brechen nach dem letzten Hieb aus dem Boden
  const s0 = te.ende - 40;
  for (const s of te.stacheln) {
    const u = (t - s0 - s.v) / 520; if (u <= 0 || u >= 1) continue;
    const h = u < 0.25 ? s.h * (u / 0.25) : u < 0.65 ? s.h : s.h * (1 - (u - 0.65) / 0.35);
    ppFx72Stachel(g, cx + s.x, boden, Math.round(h), Math.round(s.b), C.knochen, C.knochenSchatten, C.kralle);
    if (u < 0.2) for (let k = 0; k < 3; k++) g.put(cx + s.x + (k - 1) * 3, boden - 1 - k, C.staub, 0.6);
  }
  te.hiebe.forEach((h, i) => {
    const u = (t - h.start) / h.dauer; if (u < 0 || u > 1.9) return;
    const dx = Math.cos(h.a), dy = Math.sin(h.a), mx = cx + h.jx, my = cy + h.jy;
    const x0 = mx - dx * h.L / 2, y0 = my - dy * h.L / 2, x1 = mx + dx * h.L / 2, y1 = my + dy * h.L / 2;
    const kopf = ppFx72Klemme(u / 0.7, 0, 1), schwanz = ppFx72Klemme((u - 0.75) / 0.9, 0, 1), blass = ppFx72Aus(u, 1.0, 1.9);
    if (blass <= 0) return;
    const px = (f) => x0 + (x1 - x0) * f, py = (f) => y0 + (y1 - y0) * f;
    const form = (c, w) => (f) => (f < schwanz || f > kopf ? null : { w: Math.max(1, w * Math.sin(Math.PI * (0.15 + 0.85 * (f - schwanz) / Math.max(0.001, kopf - schwanz)))), c });
    ppR1Band(g, x0, y0, x1, y1, form(C.segel, 8), blass);
    ppR1Band(g, x0, y0, x1, y1, form(C.gelb, 5), blass);
    ppR1Band(g, x0, y0, x1, y1, form(C.creme, 2), blass);
    // Funken am Ende des Hiebs
    if (u >= 0.7 && u < 1.9) { const k = ppFx72U(u, 0.7, 1.9); for (const f of te.funken[i]) g.put(px(1) + Math.cos(f.w) * f.v * k * 0.6, py(1) + Math.sin(f.w) * f.v * k * 0.6, f.c, 1 - k); }
  });
};
const PpFx72Spinor = ppR1Leinwand(ppFx72SpinorMalen, 1500, ppFx72SpinorMass, {
  z: 10100, vorbereiten: ppFx72SpinorTeile,
  wirkung: (props) => { const b = ppFx72Quetschen(props, 430, 450); return () => clearTimeout(b); },
});

// ───────────────────────── Gigantisaur Chimera ─────────────────────────
const PP_FX72_CH_EINSCHLAG = 400;
const ppFx72ChimeraMass = () => ({ breite: 520, hoehe: 520 });
const PP_FX72_SCHAEDEL = ['.XXXXXXX.', 'XXXXXXXXX', 'XXXXXXXXX', 'X..XXX..X', 'X..XXX..X', 'XXXXXXXXX', '.XXXXXXX.', '..X.X.X..'];
const ppFx72ChimeraTeile = (sz) => {
  const p = sz.props || {}, n = ppFx72Klemme(Math.round((p.damage || 300) / 100), 1, 10);
  return { n, schaedel: Array.from({ length: n }, (_, i) => ({ w0: (i / n) * Math.PI * 2, start: 60 + i * 22, r0: ppFx72Zufall(34, 44) })), jit: Array.from({ length: 40 }, () => ppFx72Zufall(-1, 1)) };
};
function ppFx72Zacken(g, x0, y0, x1, y1, bis, c, a, jit, t) {
  const n = 9, seed = Math.floor(t / 33), px = [], py = [];
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
  for (let i = 0; i <= n; i++) { const f = i / n; const s = (i === 0 || i === n) ? 0 : jit[(i * 3 + seed) % jit.length] * 4; px.push(x0 + (x1 - x0) * f + nx * s); py.push(y0 + (y1 - y0) * f + ny * s); }
  const m = Math.max(1, Math.ceil(bis * n));
  for (let i = 1; i <= Math.min(n, m); i++) g.line(px[i - 1], py[i - 1], px[i], py[i], c, a);
}
const ppFx72ChimeraMalen = (g, t, sz, te) => {
  const C = PP_FX72_C, cx = sz.cx, cy = sz.cy, E = PP_FX72_CH_EINSCHLAG, z = ppFx72Zone(sz);
  const quellen = [
    { x: cx - 38, y: cy - 62, rand: C.feuer, kern: C.feuerKern, art: 'gerade' },
    { x: cx + 1, y: cy - 74, rand: C.gift, kern: C.giftKern, art: 'gerade' },
    { x: cx + 38, y: cy - 62, rand: C.blitz, kern: C.blitzKern, art: 'zacken' },
  ];
  // Strahlen (0–E): wachsen von der Quelle zum Ziel, bleiben bis kurz nach dem Einschlag
  const wachs = ppFx72U(t, 0, E - 60), halt = ppFx72Aus(t, E, E + 140);
  if (halt > 0) for (const q of quellen) {
    const x1 = q.x + (cx - q.x) * wachs, y1 = q.y + (cy - q.y) * wachs;
    if (q.art === 'zacken') { ppFx72Zacken(g, q.x, q.y, x1, y1, 1, q.rand, halt, te.jit, t); ppFx72Zacken(g, q.x + 1, q.y, x1 + 1, y1, 1, q.kern, halt * 0.9, te.jit, t + 33); }
    else { ppFx72Strecke(g, q.x, q.y, x1, y1, 5, q.rand, halt); ppFx72Strecke(g, q.x, q.y, x1, y1, 3, q.kern, halt); ppFx72Strecke(g, q.x, q.y, x1, y1, 1, C.weiss, halt); }
    // Funken, die entlang des Strahls laufen
    for (let k = 0; k < 4; k++) { const f = ((t / 260) + k * 0.25) % 1 * wachs; g.put(q.x + (cx - q.x) * f + ((k * 5) % 3 - 1), q.y + (cy - q.y) * f - ((k * 3) % 3 - 1), C.creme, 0.9 * halt); }
  }
  // Schädel kreisen nach innen
  for (const s of te.schaedel) {
    const u = ppFx72U(t, s.start, E + 20), a = t < s.start ? 0 : ppFx72Aus(t, E, E + 110) * Math.min(1, (t - s.start) / 120);
    if (a <= 0) continue;
    const r = s.r0 * (1 - Math.pow(u, 1.5)), w = s.w0 + u * Math.PI * 2.2;
    g.spr(PP_FX72_SCHAEDEL, { X: C.kralle }, cx + Math.cos(w) * r, cy + Math.sin(w) * r * 0.8, a);
    g.put(cx + Math.cos(w) * (r + 3), cy + Math.sin(w) * (r + 3) * 0.8, C.gelb, a * 0.6);
  }
  // Vereinigung: drei Ringe, Spiralarme, kleiner Stern
  if (t >= E) {
    const dt = t - E, farben = [C.feuer, C.giftKern, C.blitz];
    for (let k = 0; k < 3; k++) {
      const u = ppFx72U(dt, k * 50, 360 + k * 50); if (u <= 0 || u >= 1) continue;
      const R = 3 + 38 * Math.pow(u, 0.6);
      g.ring(cx, cy, Math.max(0, R - 2), R, farben[k], 1 - Math.pow(u, 1.8));
    }
    for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 12; i++) {
      const f = i / 12, u = ppFx72U(dt, i * 8, 420); if (u <= 0 || u >= 1) continue;
      const w = arm * (Math.PI * 2 / 3) + f * 5 + dt * 0.012, r = (6 + f * 30) * Math.pow(u, 0.55);
      g.put(cx + Math.cos(w) * r, cy + Math.sin(w) * r * 0.85, farben[arm], 1 - u);
    }
    const su = ppFx72U(dt, 0, 120);
    if (su < 1) for (let i = 0; i < 12; i++) { const w = (i / 12) * Math.PI * 2, L = 3 + 15 * su; g.line(cx + Math.cos(w) * 2, cy + Math.sin(w) * 2, cx + Math.cos(w) * L, cy + Math.sin(w) * L, i % 2 ? C.gelb : C.creme, 1 - su * 0.7); }
  }
};
const PpFx72Chimera = ppR1Leinwand(ppFx72ChimeraMalen, 1000, ppFx72ChimeraMass, {
  z: 10100, vorbereiten: ppFx72ChimeraTeile,
  wirkung: (props) => { const a = ppFx72Wackeln(PP_FX72_CH_EINSCHLAG, 'light'), b = ppFx72Quetschen(props, PP_FX72_CH_EINSCHLAG + 10, 420); return () => { clearTimeout(a); clearTimeout(b); }; },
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
    tx: z.dx / sz.S, ty: z.dy / sz.S,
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

// ───────────────────────── Anmeldung ─────────────────────────
if (!window.__ppFx72Aus) {
  ppFxUeberschreiben('giant_dino_stomp', PpFx72Stomp);
  // Neue Typen: im Rückfall (`__ppFxAlt`) die bisherigen Bilder
  ANIM_REGISTRY.spinor_slash = window.__ppFxAlt ? ANIM_REGISTRY.dino_bite : PpFx72Spinor;
  ANIM_REGISTRY.chimera_blast = window.__ppFxAlt ? ANIM_REGISTRY.dino_bite : PpFx72Chimera;
  ANIM_REGISTRY.guldefaber_gold = window.__ppFxAlt ? ANIM_REGISTRY.gold_sparkle : PpFx72Gold;
}
