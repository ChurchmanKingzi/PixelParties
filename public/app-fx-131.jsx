// Heirloom Flowers — drei Zonen-Animationen (Pixelart auf EINER Leinwand, Zelle = Hero-Pixel, `ppR1Leinwand`):
//   `heirloom_thorns`   (Rose, Rückstoß-Schaden) Dornenranken brechen aus dem Boden rund um den Angreifer, ein roter Treffer-Blitz bei 520 ms, danach ziehen sie sich im Schachbrett zurück (GESAMT 1000 ms)
//   `heirloom_petals`   (Rose, Vollheilung) ein Regen roter Rosenblätter geht um den geheilten Helden nieder, ein rosa Heil-Ring bei 650 ms mit Funkeln (GESAMT 1700 ms)
//   `heirloom_goldrain` (Peony, Gold-Abschluss und Ziehen) ein Goldregen aus Münzen und Funken fällt über die Zone der Karte (GESAMT 1500 ms)
// Server: cards/effects/heirloom-flower-rose.js / heirloom-flower-peony.js (`DORNEN_MS`, `BLAETTER_MS`, `REGEN_MS` = die GESAMT-Zeiten hier). Klänge in `ZONE_ANIM_SFX` (app-shared.jsx).
// Alle Namen tragen das Präfix `ppFx131`/`PP_FX131` (alle app-*.jsx teilen EINEN globalen Gültigkeitsbereich); `ppR1*` kommt aus app-board.jsx.

const PP_FX131_DORN = ['#18300a', '#3a5a25', '#5b9438', '#f9ecb3', '#5a341a'].map(ppHex);     // Schatten, Ranke, Licht, Dornenspitze, Wurzelbraun
const PP_FX131_ROT = ['#780014', '#c0141c', '#e73b41', '#e58092', '#f0bfbc'].map(ppHex);      // Rand, Körper, Licht, Rosa, Glanz
const PP_FX131_GOLD = ['#c68206', '#f29a3e', '#fad54a', '#fffbd2'].map(ppHex);                  // Münzrand, Münze dunkel, Münze, Glanz
const PP_FX131_WEISS = ppHex('#ffffff');

/** Eine Dornenranke: dicker, nach oben schmaler werdender Stängel (Wurzel x/y), `h` Zellen hoch, `w` breit an der Wurzel, leicht geneigt (`neig` Zellen Versatz an der Spitze); an ihr sitzen
 *  abwechselnd links und rechts rote Dornen (2–3 Zellen lang, Spitze hell) und ganz oben eine spitze Dornenkrone. */
function ppFx131Dorn(g, x, y, h, w, neig, a) {
  for (let r = 0; r < h; r++) {
    const u = r / h, breit = Math.max(2, Math.round((1 - u * 0.75) * w)), cx = x + Math.round(neig * u * u);
    const links = cx - Math.floor(breit / 2);
    g.block(links, y - r, breit, 1, u > 0.55 ? PP_FX131_DORN[2] : PP_FX131_DORN[1], a);
    g.put(links, y - r, PP_FX131_DORN[0], a);                        // dunkle linke Kante
    if (breit >= 4) g.put(links + breit - 1, y - r, PP_FX131_DORN[0], a);
    if (r % 5 === 3 && u < 0.88) {                                    // Dorn seitlich, abwechselnd
      const seite = (r / 5 | 0) % 2 ? 1 : -1, l = u < 0.5 ? 3 : 2, x0 = seite > 0 ? links + breit : links - 1;
      for (let k = 0; k < l; k++) g.put(x0 + seite * k, y - r - (k > 0 ? 1 : 0), k === l - 1 ? PP_FX131_DORN[3] : PP_FX131_ROT[1], a);
    }
  }
  g.block(x + Math.round(neig) - 1, y - h, 2, 1, PP_FX131_DORN[3], a);   // Spitze
  g.put(x + Math.round(neig), y - h - 1, PP_FX131_ROT[2], a);
}

// ═══ Dornen ═══
const ppFx131Dornen = ppR1Leinwand((g, t, sz, tl) => {
  const cx = Math.round(sz.cx), cy = Math.round(sz.cy);
  const grund = cy + Math.round(sz.hh * 0.85);
  const aus = ppR1Aus(t, 560, 1000);
  if (aus <= 0) return;
  const wachs = ppR1Weich(ppR1Klemme(t / 320));
  // Wurzelranke am Boden
  const br = Math.round(sz.hw * 1.5) + 4;
  for (let dx = -br; dx <= br; dx++) {
    const wob = Math.round(Math.sin(dx * 0.5) * 1);
    g.put(cx + dx, grund + wob, PP_FX131_DORN[1], Math.min(1, wachs * 1.4) * aus);
    if ((dx & 1) === 0) g.put(cx + dx, grund + wob + 1, PP_FX131_DORN[4], Math.min(1, wachs) * aus);
  }
  tl.dornen.forEach((d) => {
    const hoehe = Math.round(d.h * wachs * (sz.hh / 14 + 0.45));
    if (hoehe < 1) return;
    ppFx131Dorn(g, cx + Math.round(d.dx * (sz.hw / 11 + 0.3)), grund, hoehe, d.w, d.neig, aus);
  });
  // Treffer: roter Blitz + Ring bei 520 ms
  const u = (t - 520) / 260;
  if (u >= 0 && u <= 1) {
    const e = 1 - (1 - u) * (1 - u), r = 2 + Math.max(sz.hw, sz.hh) * 0.9 * e;
    if (u < 0.35) g.disc(cx, cy, 3 + Math.round(sz.hw * 0.3), PP_FX131_ROT[3], 0.55);
    g.ring(cx, cy, Math.max(0, r - 2), r, PP_FX131_ROT[2], ppR1Aus(u, 0.3, 1));
    g.ring(cx, cy, Math.max(0, r * 0.6 - 1), r * 0.6, PP_FX131_ROT[1], ppR1Aus(u, 0.2, 1));
    tl.funken.forEach((f) => {
      g.block(cx + Math.round(Math.cos(f) * r), cy + Math.round(Math.sin(f) * r * 0.8), 2, 2, PP_FX131_ROT[f > 3 ? 1 : 4], ppR1Aus(u, 0.4, 1));
    });
  }
}, 1050, { breite: 300, hoehe: 300 }, {
  z: 10100,
  vorbereiten: () => ({
    dornen: [-16, -11, -6, -2, 2, 6, 11, 16].map((dx, i) => ({ dx, h: 14 + ((i * 5) % 9), w: 5 + (i % 2), neig: ((i % 3) - 1) * 2 })),
    funken: Array.from({ length: 8 }, (_, i) => i / 8 * Math.PI * 2 + 0.3),
  }),
});

// ═══ Rosenblätter ═══
/** Ein Blatt (Mitte x/y) in einer von vier Drehphasen (Flattern): `ph` 0 … 3. */
function ppFx131Blatt(g, x, y, ph, a, rosa) {
  x = Math.round(x); y = Math.round(y);
  const k = rosa ? PP_FX131_ROT[3] : PP_FX131_ROT[2];
  switch (ph & 3) {
    case 0: g.block(x - 1, y, 3, 2, PP_FX131_ROT[1], a); g.put(x - 1, y, k, a); break;
    case 1: g.block(x, y - 1, 2, 3, PP_FX131_ROT[1], a); g.put(x, y - 1, k, a); break;
    case 2: g.block(x - 1, y, 3, 1, PP_FX131_ROT[0], a); g.put(x, y - 1, PP_FX131_ROT[1], a); break;
    default: g.block(x, y - 1, 1, 3, PP_FX131_ROT[0], a); g.put(x + 1, y, PP_FX131_ROT[2], a); break;
  }
}
const ppFx131Blaetter = ppR1Leinwand((g, t, sz, tl) => {
  const cx = Math.round(sz.cx), cy = Math.round(sz.cy);
  const aus = ppR1Aus(t, 1350, 1700);
  if (aus <= 0) return;
  const oben = cy - Math.round(sz.hh * 1.9) - 6, unten = cy + Math.round(sz.hh * 1.1);
  tl.blaetter.forEach((b) => {
    const u = (t - b.start) / b.dauer;
    if (u < 0 || u > 1) return;
    const y = oben + (unten - oben) * u, x = cx + b.dx * (sz.hw / 10 + 0.4) + Math.sin(u * 7 + b.ph) * (3 + b.sw);
    // verlöschen, wenn das Blatt den Boden erreicht (Dither)
    ppFx131Blatt(g, x, y, Math.floor(t / 110 + b.ph * 2), Math.min(aus, ppR1Aus(u, 0.82, 1)), b.rosa);
  });
  // Heilmoment: rosa Ring und Funkeln um den Helden
  const u = (t - 650) / 450;
  if (u >= 0 && u <= 1) {
    const e = 1 - (1 - u) * (1 - u), r = 3 + Math.max(sz.hw, sz.hh) * 1.15 * e;
    g.ring(cx, cy, Math.max(0, r - 2), r, PP_FX131_ROT[3], ppR1Aus(u, 0.3, 1) * aus);
    g.ring(cx, cy, Math.max(0, r * 0.62 - 1), r * 0.62, PP_FX131_ROT[4], ppR1Aus(u, 0.2, 1) * aus);
    tl.glanz.forEach((s) => {
      const px = cx + Math.round(Math.cos(s.w) * r * 0.9), py = cy + Math.round(Math.sin(s.w) * r * 0.8);
      g.put(px, py, PP_FX131_WEISS, ppR1Aus(u, 0.3, 1) * aus); g.put(px + 1, py, PP_FX131_ROT[4], ppR1Aus(u, 0.3, 1) * aus); g.put(px, py + 1, PP_FX131_ROT[4], ppR1Aus(u, 0.3, 1) * aus);
    });
  }
}, 1750, { breite: 330, hoehe: 360 }, {
  z: 10100,
  vorbereiten: () => ({
    blaetter: Array.from({ length: 64 }, (_, i) => ({ dx: ((i * 7) % 29) - 14, start: (i * 29) % 830, dauer: 780 + ((i * 53) % 260), ph: i * 1.3, sw: i % 3, rosa: i % 4 === 0 })),
    glanz: Array.from({ length: 9 }, (_, i) => i / 9 * Math.PI * 2 + 0.4),
  }),
});

// ═══ Goldregen ═══
const ppFx131Goldregen = ppR1Leinwand((g, t, sz, tl) => {
  const cx = Math.round(sz.cx), cy = Math.round(sz.cy);
  const aus = ppR1Aus(t, 1200, 1500);
  if (aus <= 0) return;
  const oben = cy - Math.round(sz.hh * 2.4) - 8, unten = cy + Math.round(sz.hh * 1.0);
  tl.muenzen.forEach((m) => {
    const u = (t - m.start) / m.dauer;
    if (u < 0 || u > 1) return;
    const y = oben + (unten - oben) * (u * u * 0.35 + u * 0.65), x = cx + m.dx * (sz.hw / 10 + 0.5) + Math.round(Math.sin(u * 5 + m.ph) * 1.5);
    const a = ppR1Aus(u, 0.88, 1) * aus;
    // Schweif
    g.put(x, y - 3, PP_FX131_GOLD[1], a * 0.8); g.put(x, y - 5, PP_FX131_GOLD[0], a * 0.6);
    // Münze: 3×3 mit Rand, Glanz wechselt im Takt (dreht sich)
    const breit = (Math.floor(t / 90 + m.ph * 3) & 1) ? 3 : 2;
    g.block(Math.round(x) - 1, Math.round(y) - 1, breit, 3, PP_FX131_GOLD[2], a);
    g.put(Math.round(x) - 1, Math.round(y) - 1, PP_FX131_GOLD[3], a);
    g.put(Math.round(x) - 1 + breit - 1, Math.round(y) + 1, PP_FX131_GOLD[0], a);
    // Aufprall: kleines Funkeln am Boden
    if (u > 0.9) { g.put(x - 2, unten, PP_FX131_GOLD[3], aus); g.put(x + 2, unten, PP_FX131_GOLD[3], aus); g.put(x, unten - 2, PP_FX131_GOLD[2], aus); }
  });
  // Goldglanz im Zentrum zu Beginn
  const u0 = t / 300;
  if (u0 <= 1) g.glow(cx, oben + 6, 8 + sz.hw * 0.8, 5, [PP_FX131_GOLD[0], PP_FX131_GOLD[1], PP_FX131_GOLD[2]], 1 - u0, 1);
}, 1550, { breite: 360, hoehe: 380 }, {
  z: 10100,
  vorbereiten: () => ({
    muenzen: Array.from({ length: 72 }, (_, i) => ({ dx: ((i * 11) % 33) - 16, start: (i * 19) % 760, dauer: 520 + ((i * 47) % 240), ph: i * 0.9 })),
  }),
});

if (typeof ppFxUeberschreiben === 'function') {
  ppFxUeberschreiben('heirloom_thorns', ppFx131Dornen);
  ppFxUeberschreiben('heirloom_petals', ppFx131Blaetter);
  ppFxUeberschreiben('heirloom_goldrain', ppFx131Goldregen);
}
