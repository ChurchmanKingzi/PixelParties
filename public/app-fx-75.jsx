// app-fx-75: Diplomacy — „Der Friedensvertrag" (Pixelart-Leinwand, Rasterzelle = Hero-Pixel, 30 Bilder/s, feste Palette, Dither statt Alpha, kein Weichzeichner)
//
// ═════════════════════════════════════════════════════════════════
//  diplomacy  (am Ziel — der Creature des Gegners —, `von` = der Held mit der Diplomacy; Dauer 2500 ms)
//    0–350 ms     Am Helden flammt ein weißer Schein auf, ein Ring läuft nach außen; sieben Tauben steigen auf (Flügelschlag in vier Bildern, gespiegelt zur Flugrichtung).
//    90–900 ms    Der Schwarm fliegt in Bögen zur Creature, verliert dabei Federn (Dither-Federn, sinken in Stufen).
//    700–1900 ms  Die Tauben kreisen in einer Ellipse um die Creature (hintere Tauben etwas grauer), ein Lorbeerkranz wächst Blatt für Blatt um sie herum.
//    1050–1450 ms Die Vertragsrolle senkt sich von oben, rollt sich zu den Seiten auf, drei Zeilen Tinte erscheinen.
//    1500–1560 ms Das Siegel schlägt ein (Wachs rot; bei George golden mit Krone): weißer Blitz, Stoßring, Funken, die Rolle zuckt eine Zelle.
//    1700–2300 ms Rolle und Kranz zerfallen in Dither-Funken, eine Lichtsäule steigt über der Creature auf, die Tauben schrauben sich darin nach oben davon, Federn rieseln.
//  Die Engine bucht das Gold im Siegelmoment (~1560 ms) und startet den Kartenflug bei ~1850 ms (diplomacy.js).
//
//  diplomacy_ankunft  (am neuen Platz der übernommenen Creature, Dauer 1100 ms)
//    Fünf Tauben stoßen von oben herab, umkreisen die Creature einmal, ein Lorbeerkranz blitzt auf und zerfällt in fallende Blätter, ein weißer Ring läuft über den Boden,
//    Glitzer; die Tauben steigen wieder auf.
//
//  `koenig` (George): goldene Tauben-Schwingen, goldenes Siegel mit Krone.
//  RÜCKFALL (`window.__ppFxAlt`, Retro): `mini_hearts`. Kill-Schalter: `window.__ppFx75Aus`.
// ═════════════════════════════════════════════════════════════════
const PP_FX75_C = {
  weiss: ppHex('#ffffff'), creme: ppHex('#fffbd2'), hellGold: ppHex('#f7f7ad'), gelb: ppHex('#fad54a'), gold: ppHex('#f29a3e'),
  grau: ppHex('#808898'), grauDunkel: ppHex('#3e3e51'), dunkel: ppHex('#12101f'),
  pergament: ppHex('#f7e0b5'), pergamentSchatten: ppHex('#ebdcc1'), holz: ppHex('#c68206'), holzDunkel: ppHex('#8b5b04'), tinte: ppHex('#5a341a'),
  rot: ppHex('#e92f38'), rotDunkel: ppHex('#b62600'), rotHell: ppHex('#ff6666'),
  gruen1: ppHex('#2f4e1d'), gruen2: ppHex('#5b9438'), gruen3: ppHex('#87cc00'), gruen4: ppHex('#cbff66'), beere: ppHex('#e92f38'),
  cyan: ppHex('#6be9fa'), taubenSchatten: ppHex('#b3f9cf'),
  mattweiss: ppHex('#d2d2db'), grauBlau: ppHex('#9aa3b6'), grauDunkel2: ppHex('#59606e'), sandHell: ppHex('#c5b7a0'), sand: ppHex('#a89370'),
};
const ppFx75U = (t, von, bis) => Math.max(0, Math.min(1, (t - von) / (bis - von)));
const ppFx75Aus = (t, ab, bis) => (t <= ab ? 1 : t >= bis ? 0 : 1 - (t - ab) / (bis - ab));
const ppFx75Zufall = (a, b) => a + Math.random() * (b - a);
const ppFx75Weich = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };

// Taube, 18 × 13 Zellen, blickt nach rechts, mit Schattierung und Dither-Flügelspitzen. W/M/G/D = Gefieder hell → dunkel, K = Auge, O/Y = Schnabel, F = Füße.
// Vier Flügelstellungen: oben, halbhoch, Mitte, unten (Flügel als Umriss mit Federspitzen; Bauch und Flügelunterseite gedithert).
const PP_FX75_TAUBE = [
  [
    '...WMW............',
    '....WMW...........',
    '....GWMM..........',
    '.....MWMMM........',
    '.....GMWWWM.WWWW..',
    '......MWWWWMWWKWY.',
    '......GWWWWMWWWWO.',
    '.WWWWWWMWWWMMWMW..',
    'GMWWWWWGWWWGWMM...',
    'DGMWMWMWGGGWMWM...',
    '.....MWMFMFMWM....',
    '.......GFGFG......',
    '..................',
  ],
  [
    '..................',
    '..................',
    '..................',
    '..................',
    '.WMWMMMMMMM.WWWW..',
    '.GWMWMWWWWWMWWKWY.',
    '...GMWWWWWWMWWWWO.',
    '.WWWGGWWWWWMMWMW..',
    'GMWWWWGGWWWGWMM...',
    'DGMWMWMWGGGWMWM...',
    '.....MWMFMFMWM....',
    '.......GFGFG......',
    '..................',
  ],
  [
    '..................',
    '..................',
    '..................',
    '..................',
    '........MMM.WWWW..',
    '......MMWWWMWWKWY.',
    '....MMWWWWWMWWWWO.',
    '.WWMWMWWWWWMMWMW..',
    'GWMWMWWWWWWGWMM...',
    'DGWGGGGGGGGWMWM...',
    '.....MWMFMFMWM....',
    '.......GFGFG......',
    '..................',
  ],
  [
    '..................',
    '..................',
    '..................',
    '..................',
    '........MMM.WWWW..',
    '.......MWWWMWWKWY.',
    '......WMWWWMWWWWO.',
    '.WWWWWMWWWWMMWMW..',
    'GMWWWWMWWWWGWMM...',
    'DGMWMMWWWWGWMWM...',
    '.....MMWWGFMWM....',
    '....WMWMGGFG......',
    '....GWGG..........',
  ],
];
const PP_FX75_FLAP = [0, 1, 2, 3, 2, 1];
const PP_FX75_SIEGEL_KRONE = ['X.X.X', 'XXXXX'];
const PP_FX75_SIEGEL_KREUZ = ['.X.', 'XXX', '.X.'];

/** Pixelbild mit Vergrößerung `k` (nächster Nachbar, Mittelpunkt cx/cy, `spiegeln` kehrt links/rechts um). */
function ppFx75SprGross(g, zeilen, pal, cx, cy, k, a, spiegeln) {
  const h = zeilen.length, w = zeilen[0].length, W = Math.round(w * k), H = Math.round(h * k);
  const x0 = Math.round(cx - W / 2), y0 = Math.round(cy - H / 2);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const si = Math.min(w - 1, Math.floor(i / k)), c = pal[zeilen[Math.min(h - 1, Math.floor(j / k))][spiegeln ? w - 1 - si : si]];
    if (c) g.put(x0 + i, y0 + j, c, a);
  }
}

function ppFx75TaubenPalette(C, koenig, hinten) {
  const k = { K: C.dunkel, O: C.gold, Y: C.gelb, F: C.gold };
  if (hinten) return koenig ? { ...k, W: C.pergament, M: C.sandHell, G: C.sand, D: C.holzDunkel } : { ...k, W: C.mattweiss, M: C.grauBlau, G: C.grauDunkel2, D: C.grauDunkel };
  return koenig ? { ...k, W: C.creme, M: C.pergament, G: C.sandHell, D: C.sand } : { ...k, W: C.weiss, M: C.mattweiss, G: C.grauBlau, D: C.grauDunkel2 };
}

/** Taubenflug: Quelle → Bogen → Ellipsen-Umlauf um (ox, oy) → Ausstieg nach oben. Gibt { x, y, tiefe, dir } oder null (noch nicht gestartet). */
function ppFx75TaubePos(d, t, cfg) {
  if (t < d.t0) return null;
  const orbit = (tt) => { const a = d.phase + cfg.omega * (tt - d.t0); return { x: cfg.ox + Math.cos(a) * d.rx, y: cfg.oy + Math.sin(a) * d.ry, tiefe: Math.sin(a) }; };
  let p;
  if (t < d.t0 + d.flug) {
    const u = (t - d.t0) / d.flug, e = ppFx75Weich(u), o = orbit(t);
    const dx = o.x - d.sx, dy = o.y - d.sy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    p = {
      x: d.sx + dx * e + nx * d.bogen * Math.sin(Math.PI * u) + Math.sin(u * 14 + d.phase) * 0.8,
      y: d.sy + dy * e + ny * d.bogen * Math.sin(Math.PI * u) + Math.cos(u * 11 + d.phase) * 0.8,
      tiefe: o.tiefe,
    };
  } else p = orbit(t);
  if (t > cfg.exitAb) {
    const k = ppFx75Weich((t - cfg.exitAb) / cfg.exitDauer);
    p.x += (cfg.cx + (d.idx - cfg.n / 2) * 1.6 - p.x) * k * 0.55 + Math.sin((t - cfg.exitAb) * 0.012 + d.phase) * k * 2;
    p.y -= k * k * cfg.exitHoch;
  }
  return p;
}

/** Schwarm anlegen: `n` Tauben aus Startpunkten (`start(i)` → { x, y }). */
function ppFx75TaubenAnlegen(cfg, start) {
  return Array.from({ length: cfg.n }, (_, i) => {
    const s = start(i);
    return {
      idx: i, sx: s.x, sy: s.y, t0: cfg.t0 + i * cfg.versatz, flug: cfg.flug + (i % 3) * 55, bogen: (i % 2 ? 1 : -1) * (4 + ((i * 3) % 5)),
      phase: (i / cfg.n) * Math.PI * 2, rx: cfg.rx + (i % 3) * 1.6, ry: cfg.ry + (i % 2) * 0.8, flapV: Math.floor(Math.random() * 4),
    };
  });
}

function ppFx75TaubeMalen(g, d, t, cfg, C, koenig, a, hinten) {
  const p = ppFx75TaubePos(d, t, cfg); if (!p) return;
  if (hinten !== undefined && (p.tiefe < 0) !== hinten) return;
  const p2 = ppFx75TaubePos(d, Math.max(d.t0, t - 60), cfg) || p;
  const dir = (p.x - p2.x) >= 0 ? 1 : -1;
  const frame = PP_FX75_FLAP[Math.floor((t + d.flapV * 25) / 80) % PP_FX75_FLAP.length];
  const dim = Math.max(0, 1 - Math.max(0, (t - cfg.faden) / 260));
  if (dim <= 0) return;
  ppFx75SprGross(g, PP_FX75_TAUBE[frame], ppFx75TaubenPalette(C, koenig, p.tiefe < 0), p.x, p.y, cfg.K >= 3 ? 2 : 1, a * dim, dir < 0);
}

/** Lorbeerkranz: `n` Blattpaare auf der Ellipse (cx, cy, rx, ry), Blatt k erscheint bei von + k·(bis−von)/n; `zerfall` (0..1) lässt die Blätter nach unten fallen. */
function ppFx75Kranz(g, C, cx, cy, rx, ry, n, t, von, bis, a, zerfall = 0, K = 1) {
  for (let k = 0; k < n; k++) {
    const ab = von + (k / n) * (bis - von); if (t < ab) continue;
    const th = Math.PI / 2 + (k / n) * Math.PI * 2;
    const r1 = rx, r2 = ry;
    let px = cx + Math.cos(th) * r1, py = cy + Math.sin(th) * r2;
    const tx = -Math.sin(th) * r1, ty = Math.cos(th) * r2, L = Math.hypot(tx, ty) || 1, ux = tx / L, uy = ty / L, nx = uy, ny = -ux;
    if (zerfall > 0) { const f = zerfall * (0.6 + (k % 4) * 0.25); py += f * f * 14 + f * 2; px += Math.sin(k * 2.1 + zerfall * 5) * f * 3; }
    const neu = ppFx75U(t - ab, 0, 90), farbe = k % 3 === 0 ? C.gruen3 : k % 3 === 1 ? C.gruen2 : C.gruen1;
    const aa = a * (1 - zerfall * 0.9);
    if (aa <= 0) continue;
    const B = Math.max(1, Math.round(K));
    const blatt = (x, y, c, al) => g.block(Math.round(x), Math.round(y), B, B, c, al);
    blatt(px, py, farbe, aa);
    blatt(px + ux * B, py + uy * B, k % 2 ? C.gruen4 : C.gruen3, aa);
    blatt(px + ux * B * 2, py + uy * B * 2, farbe, aa);
    blatt(px + ux * B + nx * B * (k % 2 ? 1 : -1), py + uy * B + ny * B * (k % 2 ? 1 : -1), C.gruen4, aa * (neu < 1 ? 0.5 : 1));
    if (k % 6 === 3) blatt(px - nx * B, py - ny * B, C.beere, aa);   // Beere
  }
}

/** Pergamentrolle samt Tinte; `r` 0..1 = wie weit sie aufgerollt ist, `zeilen` 0..1 = Tinte, `hubY` = Versatz nach oben (Einflug / Zucken). */
function ppFx75Rolle(g, C, cx, cy, breite, hoehe, r, zeilen, hubY, a, K = 1) {
  const w = Math.max(4, Math.round(breite * r)), x0 = Math.round(cx - w / 2), y0 = Math.round(cy - hoehe / 2 - hubY);
  // Papier
  g.block(x0, y0, w, hoehe, C.pergament, a);
  g.block(x0, y0, w, 1, C.creme, a);
  g.block(x0, y0 + hoehe - 1, w, 1, C.pergamentSchatten, a);
  for (let i = 0; i < w; i += 3) g.put(x0 + i, y0 + hoehe - 2, C.pergamentSchatten, a);   // Falz
  // Walzen an den Enden
  const WB = K >= 2 ? 4 : 3;   // Walzenbreite
  [x0 - 1, x0 + w - WB + 1].forEach((x, s) => {
    g.block(x, y0 - 1, WB, hoehe + 2, C.holz, a);
    g.block(x + (s ? WB - 1 : 0), y0 - 1, 1, hoehe + 2, C.holzDunkel, a);
    g.block(x + 1, y0 - 2, WB - 2, 1, C.holz, a); g.block(x + 1, y0 + hoehe + 1, WB - 2, 1, C.holzDunkel, a);
    g.block(x + 1, y0, 1, 2, C.gelb, a);
  });
  // Tinte
  if (zeilen > 0 && w > 10) {
    const lang = [0.78, 0.6, 0.72, 0.45], dick = K >= 2 ? 2 : 1, abst = dick + 1;
    for (let z = 0; z < 4; z++) {
      const f = ppFx75U(zeilen, z * 0.2, z * 0.2 + 0.3); if (f <= 0) continue;
      const len = Math.round((w - 2 * WB - 4) * lang[z] * f), yz = y0 + 2 + z * abst;
      if (yz > y0 + hoehe - 3) break;
      g.block(x0 + WB + 1, yz, len, dick, C.tinte, a);
      if (z === 0 && len > 4) g.block(x0 + WB + 1, yz - 1, 1, 1, C.tinte, a);   // Initiale
    }
  }
  return { x0, y0, w };
}

/** Siegel mit Radius 3 (ganzzahlig vergrößerbar über `k`); koenig → Gold + Krone, sonst Rot + Kreuz. */
function ppFx75Siegel(g, C, x, y, k, koenig, a, K = 1) {
  const hauptC = koenig ? C.gelb : C.rot, randC = koenig ? C.gold : C.rotDunkel, hellC = koenig ? C.creme : C.rotHell;
  const r = (1.5 + K * 1.2) * k;
  g.disc(x, y, r + 0.8, randC, a);
  g.disc(x, y, r, hauptC, a);
  g.put(x - r * 0.45, y - r * 0.5, hellC, a);
  if (k < 1.3 && K < 3) {
    if (koenig) g.spr(PP_FX75_SIEGEL_KRONE, { X: C.rotDunkel }, x, y, a);
    else g.spr(PP_FX75_SIEGEL_KREUZ, { X: C.hellGold }, x, y, a);
  }
}

const ppFx75Teile = (sz) => {
  const p = sz.props || {}, S = sz.S, C = PP_FX75_C, hw = Math.max(8, sz.hw || 11), hh = Math.max(10, sz.hh || 15);
  const vx = (typeof p.vonDx === 'number') ? sz.cx + p.vonDx / S : sz.cx;
  const vy = (typeof p.vonDx === 'number') ? sz.cy + p.vonDy / S : sz.cy - hh * 3.2;
  const vw = (p.vonW || 60) / S, vh = (p.vonH || 90) / S, K = Math.max(1, Math.min(3, Math.round(hw / 8)));
  const cfg = {
    K, n: 7, t0: 90, versatz: 55, flug: 620, rx: hw * 1.55, ry: hh * 0.62, ox: sz.cx, oy: sz.cy - hh * 0.12, cx: sz.cx, omega: 0.0046,
    exitAb: 1800, exitDauer: 520, exitHoch: hh * 3.6, faden: 2150,
  };
  const tauben = ppFx75TaubenAnlegen(cfg, (i) => ({ x: vx + (i - 3) * (vw * 0.12), y: vy - vh * 0.25 + (i % 3) * 1.5 }));
  // Federn: Ausstoßzeit + Taube
  const federn = [];
  tauben.forEach((d) => { for (let k = 0; k < 7; k++) federn.push({ d, ts: d.t0 + 80 + k * ppFx75Zufall(90, 150) + (k > 3 ? 600 : 0), dx: ppFx75Zufall(-2, 2), gross: Math.random() < 0.4 }); });
  // Funken beim Siegelschlag
  const funken = Array.from({ length: 12 }, (_, i) => ({ w: (i / 12) * 6.28 + ppFx75Zufall(-0.2, 0.2), v: ppFx75Zufall(22, 54), c: [C.gelb, C.creme, C.weiss, C.gold][i % 4] }));
  // Zerfallsfunken (Rolle/Kranz → Lichtsäule)
  const staub = Array.from({ length: 26 }, (_, i) => ({ x: ppFx75Zufall(-hw * 1.1, hw * 1.1), y: ppFx75Zufall(-hh * 0.35, hh * 0.35), v: ppFx75Zufall(10, 26), start: 1700 + ppFx75Zufall(0, 300), c: [C.creme, C.hellGold, C.gruen4, C.weiss][i % 4] }));
  return { hw, hh, K, cfg, tauben, federn, funken, staub, vx, vy, vw, vh, koenig: !!p.koenig };
};

const ppFx75Malen = (g, t, sz, te) => {
  const C = PP_FX75_C, cx = Math.round(sz.cx), cy = Math.round(sz.cy), hw = te.hw, hh = te.hh, cfg = te.cfg, koenig = te.koenig;
  const aus = ppFx75Aus(t, 2200, 2500);

  // ── Quelle: weißer Schein + Ring, kurz ──
  const quelle = ppFx75U(t, 0, 90) * ppFx75Aus(t, 240, 520);
  if (quelle > 0) {
    g.glow(te.vx, te.vy - te.vh * 0.1, te.vw * 0.55, te.vh * 0.45, [C.creme, C.weiss], quelle * 0.8, 1);
    const rr = ppFx75U(t, 0, 460);
    if (rr > 0 && rr < 1) g.ellRing(te.vx, te.vy + te.vh * 0.1, 3 + te.vw * 0.7 * rr, (3 + te.vw * 0.7 * rr) * 0.34, 2, koenig ? C.gelb : C.creme, (1 - rr) * 0.9);
  }

  // ── hintere Tauben, Kranz ──
  te.tauben.forEach(d => ppFx75TaubeMalen(g, d, t, cfg, C, koenig, aus, true));
  const kranzZerfall = ppFx75U(t, 1700, 2150);
  if (t >= 800 && t < 2200) ppFx75Kranz(g, C, cx, cy + hh * 0.05, hw * 1.1, hh * 1.0, 18, t, 800, 1450, 1, kranzZerfall, te.K);

  // ── Federn ──
  te.federn.forEach(f => {
    const dt = t - f.ts; if (dt < 0 || dt > 700) return;
    const p = ppFx75TaubePos(f.d, f.ts, cfg); if (!p) return;
    const x = p.x + f.dx + Math.sin(dt * 0.009 + f.dx) * 1.6, y = p.y + dt * 0.012, d = ppFx75Aus(dt, 350, 700) * aus;
    if (d <= 0) return;
    const B = te.K >= 2 ? 2 : 1;
    g.block(x, y, B, B, C.weiss, d); g.block(x + B, y, B, B, koenig ? C.hellGold : C.pergamentSchatten, d);
    if (f.gross) g.block(x + 2 * B, y + B, B, B, C.weiss, d * 0.9);
  });

  // ── Vertragsrolle ──
  if (t >= 1050 && t < 2250) {
    const eintritt = ppFx75Weich(ppFx75U(t, 1050, 1330));
    const einhub = (1 - eintritt) * hh * 1.5;
    const auf = ppFx75Weich(ppFx75U(t, 1180, 1450));
    const tinte = ppFx75U(t, 1330, 1500);
    const zucken = (t >= 1560 && t < 1600) ? 1 : 0;
    const zerfallsDeckung = ppFx75Aus(t, 1700, 2000);
    const breite = Math.max(16, Math.round(hw * 1.95)), rh = Math.max(9, 5 + 3 * te.K);
    if (zerfallsDeckung > 0) {
      const roll = ppFx75Rolle(g, C, cx, cy - hh * 0.05 + 1 - zucken, breite, rh, auf, tinte, einhub, zerfallsDeckung, te.K);
      // Siegel: fällt 1470–1560 vergrößert herab, schlägt bei 1560 ein (unten rechts auf der Rolle)
      const sx = roll.x0 + roll.w - 2 - 2 * te.K - 2, sy = roll.y0 + rh - 1;
      if (t >= 1470) {
        const fall = ppFx75U(t, 1470, 1560), k = t < 1560 ? 1.9 - 0.9 * fall : 1;
        const hubSiegel = t < 1560 ? (1 - fall) * (hh * 0.7) : 0;
        ppFx75Siegel(g, C, sx, sy - hubSiegel, k, koenig, zerfallsDeckung, te.K);
      }
    }
  }

  // ── Siegelschlag (ab 1560): Blitz, Stoßring, Funken ──
  if (t >= 1560) {
    const u = t - 1560, ax = cx + Math.round(hw * 0.7), ay = Math.round(cy - hh * 0.05 + 4);
    const blitz = ppFx75U(u, 0, 40) * ppFx75Aus(u, 60, 220);
    if (blitz > 0) g.glow(ax, ay, hw * 1.5, hh * 0.55, [koenig ? C.gelb : C.rotHell, C.creme, C.weiss], blitz, 0.8);
    for (let k = 0; k < 2; k++) {
      const q = ppFx75U(u, k * 90, 480 + k * 90); if (q <= 0 || q >= 1) continue;
      const r = 3 + hw * 1.6 * Math.pow(q, 0.65);
      g.ellRing(ax, ay, r, r * 0.55, q < 0.3 ? 2 : 1, k ? (koenig ? C.gelb : C.creme) : C.weiss, (1 - q) * ppFx75Aus(t, 2200, 2500));
    }
    te.funken.forEach(f => {
      const dt = u / 1000, d = ppFx75Aus(u, 220, 560); if (d <= 0) return;
      g.put(ax + Math.cos(f.w) * f.v * dt, ay + Math.sin(f.w) * f.v * dt * 0.8 + dt * dt * 22, f.c, d);
    });
  }

  // ── Lichtsäule + Zerfallsfunken (1700–2400) ──
  const saeule = ppFx75U(t, 1700, 1850) * ppFx75Aus(t, 2150, 2450);
  if (saeule > 0) {
    const oben = Math.max(0, Math.round(cy - hh * 3.6)), unten = Math.round(cy + hh * 0.72), halb = Math.round(hw * 0.8);
    for (let y = oben; y <= unten; y++) {
      const f = (y - oben) / Math.max(1, unten - oben), hb = Math.round(halb * (0.55 + f * 0.5));
      for (let x = -hb; x <= hb; x++) {
        const rand = Math.abs(x) / Math.max(1, hb);
        g.put(cx + x, y, rand < 0.5 ? C.weiss : C.creme, Math.min(1, saeule * (0.55 + f * 0.35) * (1 - rand * 0.5)) * (Math.floor((y + t / 33) / 3) % 2 ? 1 : 0.8));
      }
    }
  }
  te.staub.forEach(s => {
    const dt = (t - s.start) / 1000; if (dt < 0 || dt > 0.65) return;
    const d = ppFx75Aus(dt * 1000, 330, 650) * aus;
    g.put(cx + s.x + Math.sin(dt * 7 + s.x) * 1.5, cy + s.y - dt * s.v * 3.2, s.c, d);
  });

  // ── vordere Tauben ──
  te.tauben.forEach(d => ppFx75TaubeMalen(g, d, t, cfg, C, koenig, aus, false));
};

const PpFx75 = ppR1Leinwand(ppFx75Malen, 2500, (p) => {
  const w = p.w || 64, h = p.h || 90, vdx = typeof p.vonDx === 'number' ? p.vonDx : 0, vdy = typeof p.vonDx === 'number' ? p.vonDy : -h * 3.2;
  const vw = p.vonW || 60, vh = p.vonH || 90;
  const l = Math.min(-w * 1.9, vdx - vw * 0.9), r = Math.max(w * 1.9, vdx + vw * 0.9);
  const o = Math.min(-h * 3.9, vdy - vh * 0.8), u = Math.max(h * 0.95, vdy + vh * 0.8);
  return { breite: r - l, hoehe: u - o, ankerX: -l, ankerY: -o };
}, { z: 10150, vorbereiten: ppFx75Teile });

// ───────────────────────── Ankunft am neuen Platz ─────────────────────────
const ppFx75AnkunftTeile = (sz) => {
  const S = sz.S, C = PP_FX75_C, hw = Math.max(8, sz.hw || 11), hh = Math.max(10, sz.hh || 15);
  const K = Math.max(1, Math.min(3, Math.round(hw / 8)));
  const cfg = { K, n: 5, t0: 0, versatz: 50, flug: 380, rx: hw * 1.45, ry: hh * 0.58, ox: sz.cx, oy: sz.cy - hh * 0.12, cx: sz.cx, omega: 0.0058, exitAb: 700, exitDauer: 400, exitHoch: hh * 3.2, faden: 1000 };
  const tauben = ppFx75TaubenAnlegen(cfg, (i) => ({ x: sz.cx + (i - 2) * hw * 0.9, y: sz.cy - hh * 3.0 - (i % 2) * 3 }));
  const blaetter = Array.from({ length: 16 }, (_, i) => ({ w: (i / 16) * 6.28, ab: 520 + (i % 5) * 40, c: [C.gruen2, C.gruen3, C.gruen4, C.gruen1][i % 4], v: ppFx75Zufall(6, 14) }));
  const glitzer = Array.from({ length: 9 }, (_, i) => ({ w: (i / 9) * 6.28 + 0.4, r: ppFx75Zufall(0.9, 1.5), ab: 380 + i * 55 }));
  return { hw, hh, K, cfg, tauben, blaetter, glitzer, koenig: !!(sz.props && sz.props.koenig) };
};
const ppFx75AnkunftMalen = (g, t, sz, te) => {
  const C = PP_FX75_C, cx = Math.round(sz.cx), cy = Math.round(sz.cy), hw = te.hw, hh = te.hh, cfg = te.cfg, koenig = te.koenig, aus = ppFx75Aus(t, 900, 1100);
  // Bodenring (läuft von den Füßen nach außen)
  const ring = ppFx75U(t, 200, 700);
  if (ring > 0 && ring < 1) g.ellRing(cx, cy + hh * 0.7, 3 + hw * 2.1 * ring, (3 + hw * 2.1 * ring) * 0.3, ring < 0.3 ? 2 : 1, koenig ? C.gelb : C.creme, (1 - ring) * aus);
  // Schein
  const schein = ppFx75U(t, 200, 330) * ppFx75Aus(t, 700, 1000);
  if (schein > 0) g.glow(cx, cy, hw * 1.3, hh * 1.0, [C.creme, C.weiss], schein * 0.4, 1.2);
  te.tauben.forEach(d => ppFx75TaubeMalen(g, d, t, cfg, C, koenig, aus, true));
  // Kranz: baut sich in 250 ms auf, zerfällt ab 520 ms in fallende Blätter
  if (t >= 150 && t < 1050) {
    const zer = ppFx75U(t, 520, 1000);
    ppFx75Kranz(g, C, cx, cy + hh * 0.05, hw * 1.1, hh * 1.0, 18, t, 150, 400, 1, zer, te.K);
  }
  te.blaetter.forEach(b => {
    const dt = t - b.ab; if (dt < 0 || dt > 520) return;
    const x = cx + Math.cos(b.w) * hw * 1.05 + Math.sin(dt * 0.01 + b.w) * 2, y = cy + hh * 0.05 + Math.sin(b.w) * hh * 0.98 + dt * dt * 0.00005 * 100 + dt * b.v * 0.004;
    const d = ppFx75Aus(dt, 300, 520) * aus;
    const B = te.K >= 2 ? 2 : 1;
    g.block(x, y, B * 2, B, b.c, d); g.block(x + B, y + B, B, B, C.gruen1, d);
  });
  te.glitzer.forEach(s => {
    const dt = t - s.ab; if (dt < 0 || dt > 420) return;
    if (dt > 160 && Math.floor(dt / 66) % 2) return;
    const x = Math.round(cx + Math.cos(s.w) * hw * (1.1 + s.r * 0.5)), y = Math.round(cy - hh * 0.1 + Math.sin(s.w) * hh * s.r * 0.75), n = dt > 80 && dt < 300 ? 2 : 1, d = ppFx75Aus(dt, 280, 420) * aus;
    g.put(x, y, C.weiss, d);
    for (let q = 1; q <= n; q++) { g.put(x + q, y, C.gelb, d); g.put(x - q, y, C.gelb, d); g.put(x, y + q, C.gelb, d); g.put(x, y - q, C.gelb, d); }
  });
  te.tauben.forEach(d => ppFx75TaubeMalen(g, d, t, cfg, C, koenig, aus, false));
};
const PpFx75Ankunft = ppR1Leinwand(ppFx75AnkunftMalen, 1100, (p) => {
  const w = p.w || 64, h = p.h || 90;
  return { breite: w * 3.8, hoehe: h * 4.6, ankerX: w * 1.9, ankerY: h * 3.7 };
}, { z: 10150, vorbereiten: ppFx75AnkunftTeile });

// ───────────────────────── Anmeldung ─────────────────────────
if (!window.__ppFx75Aus) {
  ANIM_REGISTRY.diplomacy = window.__ppFxAlt ? ANIM_REGISTRY.mini_hearts : PpFx75;
  ANIM_REGISTRY.diplomacy_ankunft = window.__ppFxAlt ? ANIM_REGISTRY.mini_hearts : PpFx75Ankunft;
}
