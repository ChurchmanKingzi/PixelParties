// app-fx-85: Loot the Princess — DIEBSTAHL (`loot_snatch`, `loot_stow`; Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Server (cards/effects/loot-the-princess.js) schickt `play_zone_animation { type: 'loot_snatch', owner, heroIdx, zoneSlot, duration: 1500, nachOwner, nachHeroIdx }` an den Platz der Beute
//  (Ausrüstung/Anhängsel am Gegner) und, sobald die Karte umgehängt ist, `loot_stow` am Nutzer. Der Verteiler (`onZoneAnim`, app-board.jsx) löst `nachOwner/nachHeroIdx` in `nachDx/nachDy` auf
//  (Bildschirmversatz vom Beute-Platz zum Nutzer).
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel (`ppFxZelleFuer`, via `ppR1Leinwand`). Kein Alpha (Deckung nur als Bayer-Dither), keine Drehung: die Hand gibt es einmal mit den Fingern nach oben und
//  wird für „Dieb oberhalb" senkrecht gespiegelt.
//  `loot_snatch` (1900 ms): 0–300 ein schwarzer Handschuh gleitet aus Richtung des Diebes heran (Finger offen, zielt auf die Kartenmitte), 300 die Faust schließt sich — weißer Blitz auf der Karte,
//  vier Funkenkreuze —, 330–520 kurzes Ruckeln (Zerren), ab dem Eintreffen von `play_card_transfer` (≈ 520 ms) trägt die Hand die Beute 800 ms lang auf derselben Bahn und im selben Takt wie die fliegende Karte (je Hälfte ease-in-out, 30 px Bogen; Staubwölkchen im Rücken), danach löst sie sich im Dither auf.
//  `loot_stow` (600 ms): am Nutzer fährt ein goldener Funkenring auf, ein Taler hüpft und sechs Glitzerkreuze funkeln.
//  Klang: `ZONE_ANIM_SFX.loot_snatch` / `.loot_stow` (app-shared.jsx).
// ═════════════════════════════════════════════════════════════════
const PP_FX85_C = {
  K: ppHex('#12101f'), k: ppHex('#282834'), h: ppHex('#59606e'), w: ppHex('#e5edfa'), r: ppHex('#8c0014'),
  blitz: ppHex('#ffffff'), funke: ppHex('#fff196'), gold: ppHex('#fad54a'), dunkelgold: ppHex('#c68206'), staub: ppHex('#9aa3b6'), staubHell: ppHex('#d2d2db'),
};
const PP_FX85_DAUER = 1900, PP_FX85_ZUGRIFF = 300, PP_FX85_ZERREN = 520, PP_FX85_FLUG = 800, PP_FX85_AUSBLENDEN = 180, PP_FX85_SPAET = 900;   // FLUG = Dauer des Kartenflugs der Engine (play_card_transfer)
/** Verlauf der fliegenden Karte (`cardTransferFly`, style.css): zwei Hälften, in jeder `ease-in-out` (cubic-bezier .42,0,.58,1); Mitte = halber Weg und 30 px höher. */
const ppFx85EaseInOut = (() => {
  const x1 = 0.42, y1 = 0, x2 = 0.58, y2 = 1, cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t, sy = (t) => ((ay * t + by) * t + cy) * t;
  return (x) => { if (x <= 0) return 0; if (x >= 1) return 1; let lo = 0, hi = 1, t = x; for (let i = 0; i < 24; i++) { const e = sx(t); if (Math.abs(e - x) < 1e-5) break; if (e < x) lo = t; else hi = t; t = (lo + hi) / 2; } return sy(t); };
})();
/** Lage der Karte (relativ zum Start, in Zellen) nach dem Bruchteil u ∈ [0,1] ihres Flugs. */
function ppFx85FlugPos(u, dx, dy, S) {
  const bogen = -30 / S, mx = dx / 2, my = dy / 2 + bogen;
  if (u < 0.5) { const e = ppFx85EaseInOut(u * 2); return [mx * e, my * e]; }
  const e = ppFx85EaseInOut((u - 0.5) * 2); return [mx + (dx - mx) * e, my + (dy - my) * e];
}
const ppFx85Klemme = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ppFx85Hash = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822507); n = Math.imul(n ^ (n >>> 13), 3266489909); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };

// Handschuh, Finger nach oben, Ursprung = Fingerspitzenreihe (x = linker Rand, y = oberste Reihe). Rechtecke in Zellen: [x, y, w, h, Farbe].
const PP_FX85_OFFEN = [
  [2, 1, 2, 6, 'k'], [5, 0, 2, 7, 'k'], [8, 1, 2, 6, 'k'], [11, 3, 2, 4, 'k'],          // Zeigefinger, Mittelfinger, Ringfinger, kleiner Finger
  [2, 7, 11, 5, 'k'],                                                                       // Handfläche
  [0, 6, 2, 4, 'k'], [1, 5, 1, 1, 'k'],                                                     // Daumen
  [2, 1, 1, 6, 'h'], [5, 0, 1, 7, 'h'], [8, 1, 1, 6, 'h'], [11, 3, 1, 4, 'h'], [2, 7, 1, 5, 'h'], [0, 6, 1, 3, 'h'],
  [4, 4, 1, 3, 'K'], [7, 4, 1, 3, 'K'], [10, 4, 1, 3, 'K'],                                 // Fingerzwischenräume
  [3, 12, 9, 3, 'w'], [3, 13, 9, 1, 'r'], [3, 15, 9, 1, 'K'],                               // Stulpe
];
const PP_FX85_FAUST = [
  [1, 1, 12, 8, 'k'], [2, 0, 10, 1, 'k'], [2, 9, 10, 1, 'k'],                               // Block mit abgerundeten Ecken
  [2, 1, 2, 1, 'h'], [5, 1, 2, 1, 'h'], [8, 1, 2, 1, 'h'], [11, 1, 1, 1, 'h'], [1, 2, 1, 6, 'h'],   // Knöchel, Lichtkante
  [3, 4, 9, 1, 'K'], [3, 6, 9, 1, 'K'],                                                      // Fingerreihen
  [1, 5, 6, 3, 'h'], [1, 5, 6, 1, 'k'],                                                      // Daumen quer davor
  [3, 10, 9, 3, 'w'], [3, 11, 9, 1, 'r'], [3, 13, 9, 1, 'K'],                               // Stulpe
];
const PP_FX85_H_OFFEN = 16, PP_FX85_H_FAUST = 14, PP_FX85_BREITE = 13;

/** Malt die Hand mit der Fingerspitze bei (tx, ty) (Zellen, Mitte der Handbreite); `kopf` = Finger zeigen nach unten (gespiegelt). `a` = Deckung (Dither). */
function ppFx85Hand(g, tx, ty, faust, kopf, a) {
  const teile = faust ? PP_FX85_FAUST : PP_FX85_OFFEN, H = faust ? PP_FX85_H_FAUST : PP_FX85_H_OFFEN;
  const x0 = Math.round(tx) - 6, y0 = Math.round(ty);
  for (const [x, y, w, h, c] of teile) {
    const f = PP_FX85_C[c];
    if (kopf) g.block(x0 + x, y0 - (y + h - 1), w, h, f, a);
    else g.block(x0 + x, y0 + y, w, h, f, a);
  }
  return H;
}
/** Funkenkreuz (+) mit Armlänge `l`. */
function ppFx85Kreuz(g, x, y, l, farbe, a = 1) {
  g.put(x, y, farbe, a);
  for (let i = 1; i <= l; i++) { g.put(x - i, y, farbe, a); g.put(x + i, y, farbe, a); g.put(x, y - i, farbe, a); g.put(x, y + i, farbe, a); }
}

/** Die fliegende Karte der Engine (`play_card_transfer` → `.transfer-anim-card`, ohne den Kadaver-Halter), falls schon im DOM. */
const ppFx85Geist = () => document.querySelector('.transfer-anim-card:not(.claim-hold-card)');
const ppFx85Snatch = ppR1Leinwand((g, t, sz, geo, huelle) => {
  if (t > PP_FX85_DAUER) return;
  const S = sz.S, cx = sz.cx, cy = sz.cy, C = PP_FX85_C;
  // Die Hand HÄNGT AN DER ECHTEN FLIEGENDEN KARTE: Flugbeginn = ihr Erscheinen im DOM, Lage = ihre Mitte in jedem Bild (Bildschirm → Rasterzellen dieser Leinwand). So kann sie weder
  // langsamer noch schneller sein als die Karte (Berechnung nach Kurve lief nach, weil Start und Takt der Karte vom Rendern abhängen). Ohne Karte (Aufräumen nach 900 ms) bleibt der Rückfall.
  const geist = geo.flug == null || t < geo.flug + PP_FX85_FLUG + 200 ? ppFx85Geist() : null;
  if (geo.flug == null && t >= PP_FX85_ZUGRIFF) {
    if (geist) geo.flug = t;
    else if (t >= PP_FX85_SPAET) geo.flug = t;
  }
  const flug = geo.flug == null ? -1 : geo.flug;
  const hw = sz.hw, hh = sz.hh;                                   // halbe Kartengröße in Zellen
  const dx = geo.nachDx / S, dy = geo.nachDy / S, L = Math.hypot(dx, dy);
  const kopf = dy < 0;                                           // Dieb oberhalb: Finger zeigen nach unten (die Hand kommt von oben)
  const ux = L > 1 ? dx / L : 0, uy = L > 1 ? dy / L : (kopf ? -1 : 1);
  // Anflug: von jenseits der Karte (Richtung Dieb) zur Kartenmitte
  const vor = hh + 26;
  let qx, qy, faust = false, a = 1;
  if (t < PP_FX85_ZUGRIFF) {
    const e = 1 - Math.pow(1 - ppFx85Klemme(t / PP_FX85_ZUGRIFF), 3);
    qx = cx + ux * vor * (1 - e); qy = cy + uy * vor * (1 - e);
    a = ppFx85Klemme(t / 90);
  } else if (flug < 0 || t < flug) {
    faust = true; qx = cx; qy = cy;
    const z = Math.floor((t - PP_FX85_ZUGRIFF) / 33);              // Ruckeln: ±1 Zelle quer, wechselt je Bild (die Hand hält die Karte, bis sie fliegt)
    qx += (z % 2 ? 1 : -1) * (z < 5 ? 1 : 0); qy += uy * (z % 3 === 0 ? 1 : 0);
  } else if (geist && t < flug + PP_FX85_FLUG + 150) {
    faust = true;
    const r = geist.getBoundingClientRect(), o = huelle ? huelle.getBoundingClientRect() : null;
    if (o && r.width > 0) { qx = (r.left + r.width / 2 - o.left) / S; qy = (r.top + r.height / 2 - o.top) / S; geo.zuletzt = [qx, qy]; }
    else { const p = ppFx85FlugPos(Math.min(1, (t - flug) / PP_FX85_FLUG), dx, dy, S); qx = cx + p[0]; qy = cy + p[1]; }
  } else if (t < flug + PP_FX85_FLUG) {
    faust = true;                                                  // Rückfall (Karte nicht gefunden): berechnete Bahn
    const p = ppFx85FlugPos((t - flug) / PP_FX85_FLUG, dx, dy, S);
    qx = cx + p[0]; qy = cy + p[1];
  } else {
    faust = true; qx = cx + dx; qy = cy + dy;                      // Landung: die Karte ist aufgesetzt, die Hand löst sich auf
    if (geo.zuletzt) { qx = geo.zuletzt[0]; qy = geo.zuletzt[1]; }
    a = 1 - ppFx85Klemme((t - Math.max(flug + PP_FX85_FLUG, geo.landung ?? (geo.landung = t))) / PP_FX85_AUSBLENDEN);
  }
  if (flug >= 0 && t >= flug && faust) (geo.spur || (geo.spur = [])).push([t, qx, qy]);

  // Staubwölkchen im Rücken der tragenden Hand: je 45 ms eins, 300 ms Lebensdauer (Dither-Auflösung) — an den tatsächlichen Handlagen
  if (L > 4 && geo.spur) {
    let letzteZeit = -1e9, k = 0;
    for (const [tk, px0, py0] of geo.spur) {
      if (tk - letzteZeit < 45) continue;
      letzteZeit = tk; k++;
      const alter = (t - tk) / 300;
      if (alter >= 1 || alter < 0) continue;
      const px = px0 + (ppFx85Hash(k * 7 + 1) - 0.5) * 6 - ux * 3, py = py0 + (ppFx85Hash(k * 7 + 2) - 0.5) * 6 - uy * 3;
      const r = 1 + Math.floor(alter * 2);
      g.disc(px, py, r, alter < 0.5 ? C.staubHell : C.staub, 1 - alter);
    }
  }

  // Blitz auf der Karte beim Zupacken + Funkenkreuze
  if (t >= PP_FX85_ZUGRIFF && t < PP_FX85_ZUGRIFF + 150) {
    const k = 1 - (t - PP_FX85_ZUGRIFF) / 150;
    g.block(cx - hw, cy - hh, Math.round(hw * 2), Math.round(hh * 2), C.blitz, 0.75 * k);
  }
  if (t >= PP_FX85_ZUGRIFF && t < PP_FX85_ZERREN + 60) {   // Funkenkreuze
    const k = ppFx85Klemme((t - PP_FX85_ZUGRIFF) / 260);
    const ecken = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (let i = 0; i < ecken.length; i++) {
      const r = 2 + k * 7;
      ppFx85Kreuz(g, cx + ecken[i][0] * (hw * 0.55 + r * 0.5), cy + ecken[i][1] * (hh * 0.55 + r * 0.5), k < 0.6 ? 2 : 1, i % 2 ? C.funke : C.blitz, 1 - k * 0.8);
    }
  }
  ppFx85Hand(g, qx, qy, faust, kopf, a);
}, PP_FX85_DAUER, (props) => {
  const dx = props.nachDx || 0, dy = props.nachDy || 0, m = Math.ceil(Math.max(props.w || 70, props.h || 96) * 0.7 + 130);
  return { breite: Math.ceil(Math.abs(dx) + 2 * m), hoehe: Math.ceil(Math.abs(dy) + 2 * m), ankerX: m + Math.max(0, -dx), ankerY: m + Math.max(0, -dy) };
}, { z: 10106, vorbereiten: (sz) => ({ nachDx: sz.props.nachDx || 0, nachDy: sz.props.nachDy || 0, ab: performance.now(), flug: null, zuletzt: null, spur: null, landung: null }) });

const ppFx85Stow = ppR1Leinwand((g, t, sz) => {
  if (t > 600) return;
  const cx = sz.cx, cy = sz.cy, C = PP_FX85_C, k = ppFx85Klemme(t / 600);
  // Goldener Funkenring fährt auf (Dither blendet aus)
  const r = 3 + k * Math.min(sz.hw, sz.hh) * 1.1;
  g.ring(cx, cy, r - 1.5, r, C.gold, 1 - k);
  // Taler hüpft
  const hoch = Math.sin(ppFx85Klemme(t / 520) * Math.PI) * 9;
  if (t < 520) { g.block(cx - 1, cy - hoch - 1, 3, 3, C.gold, 1); g.put(cx - 1, cy - hoch - 1, C.funke, 1); g.put(cx + 1, cy - hoch + 1, C.dunkelgold, 1); }
  // sechs Glitzerkreuze, versetzt
  for (let i = 0; i < 6; i++) {
    const t0 = i * 55, kk = ppFx85Klemme((t - t0) / 260);
    if (kk <= 0 || kk >= 1) continue;
    const w = (i / 6) * Math.PI * 2 + 0.4, rr = r * 0.9;
    ppFx85Kreuz(g, cx + Math.cos(w) * rr, cy + Math.sin(w) * rr * 0.8, kk < 0.5 ? 2 : 1, i % 2 ? C.funke : C.blitz, 1 - kk * 0.5);
  }
}, 600, (props) => ({ breite: Math.ceil((props.w || 70) * 1.9), hoehe: Math.ceil((props.h || 96) * 1.7) }), { z: 10106 });

ppFxUeberschreiben('loot_snatch', ppFx85Snatch);
ppFxUeberschreiben('loot_stow', ppFx85Stow);
