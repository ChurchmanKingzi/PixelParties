// Vampire on Fire — Zonen-Animation `vampire_fire` (Pixelart auf EINER Leinwand, Zelle = Hero-Pixel, `ppR1Leinwand`): „Teppes, the Deepsea Vampire" (sein Idle-Sprite, 47×27, mit den kreisenden Fledermäusen)
// stürzt BRENNEND auf die Seite des Hinzufügenden, schnappt zu und verbrennt in einem Funkenregen. Ereignis kommt vom Server als `play_zone_animation` (cards/effects/vampire-on-fire.js, `ANIM_MS` 1300, `ERSATZ_MS` 650).
//   0–600 ms     Teppes fliegt in einer Kurve von rechts oben auf den Helden zu, Flammen züngeln über Kopf, Fledermäuse und Umhang (Dither-Ränder)
//   560–650 ms   Ausfallschritt auf den Helden, bei 650 ms (`T_BITE`) ein weißer Blitz (Silhouette weiß), heller Ring: der Ersatz greift
//   650–1000 ms  Teppes zerfällt in Flammen (dithert weg), Feuerring weitet sich, Funken fliegen mit Schwerkraft nach außen
//   1000–1300 ms letzte Glut steigt auf und erlischt
// Alle Namen tragen das Präfix `ppFx127`/`PP_FX127` (alle app-*.jsx teilen EINEN globalen Gültigkeitsbereich); `ppR1*` kommt aus app-board.jsx, `ppFxN` aus app-shared.jsx, `HeroIdleAnims` aus app-board.jsx.

const PP_FX127 = { T_BITE: 650, T_ENDE: 1300 };
const PP_FX127_FEUER = ['#8c0014', '#b5171c', '#ef2929', '#ff8b1a', '#fad54a', '#fffbd2'].map(ppHex);   // dunkelrot … fast weiß
const PP_FX127_SLUG = 'teppes-the-deepsea-vampire';

/** Ein Bild des Idle-Sprites (Pixeldaten, im Zwischenspeicher): `{ w, h, d, oben[] }` — `oben[x]` = oberste gefüllte Zeile der Spalte (für die Flammen auf der Silhouette). */
function ppFx127Bild(tl, f) {
  const T = tl.tepp; if (!T) return null;
  if (T.cache[f]) return T.cache[f];
  const { fw, fh, vert } = T;
  const id = T.ctx.getImageData(vert ? 0 : f * fw, vert ? f * fh : 0, fw, fh), d = id.data, oben = [];
  for (let x = 0; x < fw; x++) { let y = 0; while (y < fh && d[(y * fw + x) * 4 + 3] < 128) y++; oben.push(y >= fh ? -1 : y); }
  return (T.cache[f] = { w: fw, h: fh, d, oben });
}
/** Eine Flamme (Mitte x, Fuß y) in einfarbigen Spalten: Höhe flackert je Spalte und Bild, Farbe von unten (gelb) nach oben (dunkelrot), Spitze dithert. */
function ppFx127Flamme(g, t, x, y, breite, hoehe, samen, a) {
  const f = Math.floor(t / 70), hb = breite / 2;
  for (let dx = -Math.floor(hb); dx <= Math.floor(hb); dx++) {
    const rand = 1 - Math.abs(dx) / (hb + 1) * 0.55;
    const h = Math.max(1, Math.round(hoehe * rand * (0.55 + 0.45 * ppHash(dx + samen, f, 7))));
    for (let dy = 0; dy < h; dy++) {
      const u = dy / h;
      if (u > 0.78 && ppHash(dx + samen, dy + f, 3) < (u - 0.78) * 3.4) continue;   // Spitze franst aus
      const c = u < 0.18 ? PP_FX127_FEUER[5] : u < 0.4 ? PP_FX127_FEUER[4] : u < 0.62 ? PP_FX127_FEUER[3] : u < 0.82 ? PP_FX127_FEUER[2] : PP_FX127_FEUER[1];
      g.put(x + dx, y - dy, c, a);
    }
  }
}

const ppFx127Vampir = ppR1Leinwand((g, t, sz, tl) => {
  const cx = Math.round(sz.cx), cy = Math.round(sz.cy);
  const zx = cx, zy = Math.round(cy - sz.hh * 0.15);                    // Ziel: Brust des Helden
  const vor = ppR1Weich(ppR1Klemme(t / 620));
  // Flugbahn: von rechts oben im Bogen auf das Ziel (ganze Rasterschritte), kurzer Ausfallschritt vor dem Biss
  const sx = zx + Math.round(sz.hw * 3.2), sy = zy - Math.round(sz.hh * 2.6);
  const ausfall = ppR1Klemme((t - 540) / 110) * (t < PP_FX127.T_BITE + 60 ? 1 : 0) * 3;
  const px = Math.round(sx + (zx - sx) * vor), py = Math.round(sy + (zy - sy) * vor - Math.sin(vor * Math.PI) * sz.hh * 0.9 + ausfall);
  const lebt = ppR1Aus(t, 650, 1000);                                     // Teppes zerfällt nach dem Biss
  // 1) Teppes (Idle-Sprite) in Flammen
  const T = tl.tepp, B = T ? ppFx127Bild(tl, Math.floor(t / T.ms) % T.frames) : null;
  if (lebt > 0) {
    const fl = Math.min(1, t / 120) * lebt;
    const x0 = px - Math.round((B ? B.w : 47) / 2), y0 = py - Math.round((B ? B.h : 27) / 2);
    if (B) {
      // Flammen hinter dem Sprite: auf der Silhouette (über Kopf, Fledermäusen und Schultern), jede dritte Spalte
      for (let x = 1; x < B.w - 1; x += 2) if (B.oben[x] >= 0) ppFx127Flamme(g, t, x0 + x, y0 + B.oben[x] + 4, 5, 10 + Math.round(8 * ppHash(x, 5, 1)), 1 + x * 3, fl);
      // der Sprite selbst (Biss-Blitz: weiße Silhouette 650–700 ms)
      const blitz = t >= PP_FX127.T_BITE && t < PP_FX127.T_BITE + 50;
      for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) {
        const k = (y * B.w + x) * 4; if (B.d[k + 3] < 128) continue;
        g.put(x0 + x, y0 + y, blitz ? PP_FX127_FEUER[5] : [B.d[k], B.d[k + 1], B.d[k + 2]], lebt);
      }
      // Flammen vor dem Sprite: an den Umhangkanten unten und über den Schultern (Mitte der Figur bleibt sichtbar)
      for (let x = 6; x < B.w - 5; x += 5) ppFx127Flamme(g, t, x0 + x, y0 + B.h - 3 - Math.round(4 * ppHash(x, 2, 9)), 4, 6 + Math.round(4 * ppHash(x, 8, 2)), 101 + x * 5, fl);   // quer über den Umhang
      [-1, 1].forEach((d) => {
        ppFx127Flamme(g, t, px + d * 14, y0 + B.h - 2, 5, 12, 11 + d * 17, fl);
        ppFx127Flamme(g, t, px + d * 9, y0 + B.h - 1, 4, 8, 31 + d * 13, fl);
        ppFx127Flamme(g, t, px + d * 19, y0 + 12, 4, 9, 51 + d * 7, fl);
      });
    } else {
      ppFx127Flamme(g, t, px, py + 6, 16, 18, 1, fl);                     // Sprite noch nicht geladen: nur ein Feuerball
    }
    if (t < 620) {                                                        // Feuerschweif entgegen der Flugrichtung
      const rx = Math.round((sx - zx) * 0.14 * (1 - vor)), ry = -Math.round(sz.hh * 0.6 * (1 - vor));
      ppFx127Flamme(g, t, px + rx, py + ry + 4, 9, 10 + Math.round(6 * (1 - vor)), 61, fl);
    }
  }
  // 2) Biss: heller Ring + Blitz (650–900 ms)
  {
    const u = (t - PP_FX127.T_BITE) / 250;
    if (u >= 0 && u <= 1) {
      const e = 1 - (1 - u) * (1 - u), r = 3 + sz.hw * 1.7 * e;
      g.ring(zx, zy, Math.max(0, r - 2), r, PP_FX127_FEUER[5], ppR1Aus(u, 0.3, 1));
      g.ring(zx, zy, Math.max(0, r * 0.62 - 1), r * 0.62, PP_FX127_FEUER[4], ppR1Aus(u, 0.3, 1));
      if (u < 0.3) g.disc(zx, zy, 3 + u * 10, PP_FX127_FEUER[5], 1 - u / 0.3);
    }
  }
  // 3) Feuerring um den Helden (700–1100 ms): Flammenzungen auf einer Ellipse
  {
    const u = (t - 700) / 400;
    if (u >= 0 && u <= 1) {
      const a = ppR1Aus(u, 0.45, 1), n = 9;
      for (let i = 0; i < n; i++) {
        const w = i / n * Math.PI * 2 + 0.3, rr = 0.5 + u * 0.5;
        ppFx127Flamme(g, t, Math.round(zx + Math.cos(w) * sz.hw * 1.25 * rr), Math.round(zy + sz.hh * 0.7 + Math.sin(w) * sz.hh * 0.45 * rr), 4, 6 + Math.round((1 - u) * 4), 90 + i * 9, a);
      }
    }
  }
  // 4) Funken mit Schwerkraft (650–1300 ms)
  tl.funken.forEach((s) => {
    const u = (t - PP_FX127.T_BITE - s.start) / s.dauer; if (u < 0 || u > 1) return;
    const x = zx + s.vx * u * sz.hw * 2.2, y = zy + s.vy * u * sz.hh * 1.6 + 36 * s.g * u * u;
    const c = PP_FX127_FEUER[u < 0.35 ? 4 : u < 0.7 ? 3 : 2], op = ppR1Aus(u, 0.65, 1);
    g.block(Math.round(x), Math.round(y), s.s, s.s, c, op);
    if (s.s > 1) g.put(Math.round(x), Math.round(y) - 1, PP_FX127_FEUER[5], op);
  });
}, 1350, { breite: 330, hoehe: 360, ankerY: 235 }, {
  z: 10100,
  vorbereiten: () => ppFx127Laden({
    funken: Array.from({ length: ppFxN(28) }, (_, i) => ({
      start: Math.random() * 120, dauer: 380 + Math.random() * 320,
      vx: Math.cos(i / 28 * Math.PI * 2 + Math.random() * 0.4) * (0.35 + Math.random() * 0.65), vy: Math.sin(i / 28 * Math.PI * 2 + Math.random() * 0.4) * (0.3 + Math.random() * 0.5) - 0.35,
      g: 0.6 + Math.random() * 1.2, s: Math.random() < 0.5 ? 2 : 1,
    })),
  }),
});

/** Dem Zwischenstand `tl` den Idle-Sprite von Teppes anhängen (lädt asynchron; bis dahin brennt nur ein Feuerball). */
function ppFx127Laden(tl) {
  const H = window.HeroIdleAnims;
  if (!H) return tl;
  const key = H.slug ? H.slug(PP_FX127_SLUG) : PP_FX127_SLUG;
  Promise.resolve(H.schonDa ? H.schonDa(key) || H.hole(key) : H.hole(key)).then((e) => {
    if (!e || !e.meta || !e.img) return;
    const c = document.createElement('canvas'); c.width = e.img.naturalWidth || e.img.width; c.height = e.img.naturalHeight || e.img.height;
    const ctx = c.getContext('2d', { willReadFrequently: true }); ctx.imageSmoothingEnabled = false; ctx.drawImage(e.img, 0, 0);
    tl.tepp = { ctx, cache: [], fw: e.meta.frameWidth, fh: e.meta.frameHeight, frames: Math.max(1, e.meta.frames | 0), ms: Math.max(16, Number(e.meta.frameMs) || 90), vert: e.meta.layout === 'vertical' };
  }).catch(() => {});
  return tl;
}

if (typeof ppFxUeberschreiben === 'function') {
  ppFxUeberschreiben('vampire_fire', ppFx127Vampir);
}
