// Reunion — `reunion_arrival` und `reunion_family` (Zonen-Animationen, Pixelart auf EINER Leinwand, Zelle = Hero-Pixel).
// Warm und fröhlich: ein Wiedersehen einer Familie von Creatures, die gemeinsam zurück aufs Brett findet.
//  · `reunion_arrival`  jede wiederkehrende Creature bekommt ihr eigenes Willkommen: Morgenrot-Schein (Bayer-Dither), aufsteigende Herzen, Konfetti, Funkelsterne, Ring
//  · `reunion_family`   nach der letzten Landung antworten ALLE gelegten Zonen zugleich: ein großes Herz pro Zone pocht zweimal, doppelter Ring, Konfettiregen
// Lebensdauer je 1000 ms (Standard der Zonen-Animationen). Alle Namen tragen das Präfix `ppFx110`/`PP_FX110` (alle app-*.jsx teilen EINEN globalen Gültigkeitsbereich).

const PP_FX110_WARM = ['#ffd966', '#f4ae64', '#f174ab', '#fffbd2', '#e94e53', '#b3f9b8', '#7fdfff'].map(ppHex);
const PP_FX110_GOLD = ppHex('#ffd966');
const PP_FX110_PFIRSICH = ppHex('#f4ae64');
const PP_FX110_ROSA = ppHex('#f174ab');
const PP_FX110_CREME = ppHex('#fffbd2');
const PP_FX110_ROT = ppHex('#e94e53');

// Herz-Sprite 7×6 (X = Fläche, o = Glanzpunkt)
const PP_FX110_HERZ = ['.XX.XX.', 'XoXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];

/** Herz mit linker oberer Ecke (x, y), Zellenfaktor k (ganze Zahl), Fläche `farbe`, Glanz weiß-creme. */
function ppFx110Herz(g, x, y, k, farbe, a) {
  x = Math.round(x); y = Math.round(y); k = Math.max(1, Math.round(k));
  for (let r = 0; r < PP_FX110_HERZ.length; r++) {
    const zeile = PP_FX110_HERZ[r];
    for (let c = 0; c < zeile.length; c++) {
      const ch = zeile[c];
      if (ch === '.') continue;
      g.block(x + c * k, y + r * k, k, k, ch === 'o' ? PP_FX110_CREME : farbe, a);
    }
  }
}

/** Funkelstern (Pixelkreuz) mit hellem Kern; `r` = Armlänge. */
function ppFx110Stern(g, x, y, r, c, a) {
  r = Math.max(1, Math.round(r));
  g.put(x, y, PP_FX110_CREME, a);
  for (let i = 1; i <= r; i++) {
    const k = i === r ? 0.6 : 1;
    g.put(x - i, y, c, a * k); g.put(x + i, y, c, a * k); g.put(x, y - i, c, a * k); g.put(x, y + i, c, a * k);
  }
}

/** Dither-Scheibe (Schachbrett statt Alpha), Radius `r` in Zellen, Mittelpunkt (cx, cy), Zeilen leicht gestaucht (Boden-Ellipse). */
function ppFx110Schein(g, cx, cy, r, farbe, phase) {
  const R = Math.ceil(r), ph = phase & 1;
  for (let dy = -Math.ceil(R * 0.6); dy <= Math.ceil(R * 0.6); dy++) {
    for (let dx = -R; dx <= R; dx++) {
      const d = (dx * dx) / (r * r) + (dy * dy) / (r * r * 0.36);
      if (d > 1) continue;
      const x = Math.round(cx + dx), y = Math.round(cy + dy);
      const dichte = d < 0.35 ? 0 : d < 0.7 ? 1 : 2;   // innen voll, Mitte Schachbrett, Rand dünner
      if (dichte === 0 || (dichte === 1 && ((x + y + ph) & 1) === 0) || (dichte === 2 && ((x + 2 * y + ph) & 3) === 0)) g.put(x, y, farbe, 1);
    }
  }
}

/** Ring (harte Kante) als Ellipse am Boden. */
function ppFx110Ring(g, cx, cy, r, dick, farbe, a) {
  g.ring(cx, cy, Math.max(0, r - dick), r, farbe, a);
}

const ppFx110Ankunft = ppR1Leinwand((g, t, sz, tl) => {
  const S = sz.S, cx = sz.cx, cy = sz.cy, B = PP_FX110_WARM;
  const phase = Math.floor(t / 66);   // 15-Hz-Flimmern des Scheins
  // 1) Morgenrot-Schein (0–620 ms): goldene Scheibe wächst, darüber pfirsichfarbener Kern
  {
    const u = t / 620;
    if (u >= 0 && u <= 1) {
      const wachs = 1 - (1 - u) * (1 - u), r = (16 + 30 * wachs) / S * 1.5;
      if (u < 0.8) ppFx110Schein(g, cx, cy + 10 / S, r, PP_FX110_GOLD, phase);
      if (u < 0.55) ppFx110Schein(g, cx, cy + 10 / S, r * 0.55, PP_FX110_PFIRSICH, phase + 1);
    }
  }
  // 2) Zwei Ringe (60/280 ms), harte Kante
  [0, 1].forEach((k) => {
    const dl = 60 + k * 220, u = (t - dl) / 520;
    if (u < 0 || u > 1) return;
    const e = 1 - (1 - u) * (1 - u), r = (12 + 44 * e) / S * 1.5, op = ppR1Aus(u, 0.4, 1);
    ppFx110Ring(g, cx, cy + 8 / S, r, Math.max(1, 2 - u), k ? PP_FX110_ROSA : PP_FX110_GOLD, Math.min(1, op * 1.1));
  });
  // 3) Aufsteigende Herzen
  tl.herzen.forEach((h) => {
    const u = (t - h.delay) / h.dur;
    if (u < 0 || u > 1) return;
    const sw = Math.round(Math.sin(u * Math.PI * 2 + h.phase) * h.schwung / S * 2);
    const x = cx + h.x / S * 2 + sw - 3 * h.k, y = cy - (10 + h.hoch * u) / S * 2;
    ppFx110Herz(g, x, y, h.k, h.farbe, ppR1Aus(u, 0.6, 1));
  });
  // 4) Konfetti: kleine Blöcke steigen, stocken und rieseln
  tl.konfetti.forEach((k) => {
    const u = (t - k.delay) / k.dur;
    if (u < 0 || u > 1) return;
    const hoch = Math.sin(u * Math.PI * 0.85) * k.hoch - u * u * k.fall;
    const x = cx + (k.x + k.dx * u) / S * 2, y = cy - hoch / S * 2;
    const q = Math.floor(u * 10) % 2;
    g.block(Math.round(x), Math.round(y), q ? k.n : 1, q ? 1 : k.n, k.farbe, ppR1Aus(u, 0.7, 1));
  });
  // 5) Funkelsterne
  tl.sterne.forEach((s) => {
    const u = (t - s.delay) / s.dur;
    if (u < 0 || u > 1) return;
    const puls = Math.sin(u * Math.PI);
    if (puls < 0.15) return;
    ppFx110Stern(g, cx + s.x / S * 2, cy + s.y / S * 2, Math.max(1, Math.round(s.r * puls)), s.farbe, Math.min(1, puls * 1.4));
  });
}, 1000, { breite: 260, hoehe: 320, ankerY: 230 }, {
  z: 10100,
  vorbereiten: () => ({
    herzen: Array.from({ length: ppFxN(7) }, (_, i) => ({
      x: -34 + Math.random() * 68, hoch: 60 + Math.random() * 70, delay: 80 + i * 55 + Math.random() * 80, dur: 560 + Math.random() * 220,
      schwung: 4 + Math.random() * 6, phase: Math.random() * 6.28, k: Math.random() < 0.3 ? 2 : 1,
      farbe: [PP_FX110_ROT, PP_FX110_ROSA, PP_FX110_PFIRSICH][Math.floor(Math.random() * 3)],
    })),
    konfetti: Array.from({ length: ppFxN(22) }, () => ({
      x: -26 + Math.random() * 52, dx: -24 + Math.random() * 48, hoch: 40 + Math.random() * 60, fall: 10 + Math.random() * 40, n: 1 + Math.floor(Math.random() * 2),
      delay: 40 + Math.random() * 380, dur: 520 + Math.random() * 300, farbe: PP_FX110_WARM[Math.floor(Math.random() * PP_FX110_WARM.length)],
    })),
    sterne: Array.from({ length: ppFxN(8) }, () => ({
      x: -40 + Math.random() * 80, y: -70 + Math.random() * 70, r: 1 + Math.floor(Math.random() * 3), delay: 100 + Math.random() * 520, dur: 240 + Math.random() * 200,
      farbe: [PP_FX110_GOLD, PP_FX110_CREME, PP_FX110_ROSA][Math.floor(Math.random() * 3)],
    })),
  }),
});

const ppFx110Familie = ppR1Leinwand((g, t, sz, tl) => {
  const S = sz.S, cx = sz.cx, cy = sz.cy;
  const phase = Math.floor(t / 66);
  // 1) Gemeinsamer Schein: goldene Scheibe, füllt die Zone, pocht zweimal (0–700 ms)
  {
    const u = t / 700;
    if (u >= 0 && u <= 1) {
      const pocht = 1 + 0.18 * (Math.floor(u * 4) % 2 === 0 ? 1 : 0), r = (30 * pocht) / S * 2.2;
      if (u < 0.85) ppFx110Schein(g, cx, cy, r, PP_FX110_GOLD, phase);
      if (u < 0.6) ppFx110Schein(g, cx, cy, r * 0.5, PP_FX110_CREME, phase + 1);
    }
  }
  // 2) Großes Herz (Zelle ×3): erscheint ab 80 ms, pocht in ganzen Schritten (×3 → ×4 → ×3 → ×4), löst sich ab 760 ms auf
  {
    const u = (t - 80) / 760;
    if (u >= 0 && u <= 1) {
      const k = (Math.floor(u * 6) % 2 === 0) ? 3 : 4;
      const w = 7 * k, h = 6 * k;
      ppFx110Herz(g, cx - w / 2, cy - h / 2 - 6 / S, k, u < 0.5 ? PP_FX110_ROT : PP_FX110_ROSA, ppR1Aus(u, 0.82, 1));
    }
  }
  // 3) Ringe nach außen (40/360 ms): Gold, Rosa
  [0, 1].forEach((k) => {
    const dl = 40 + k * 320, u = (t - dl) / 560;
    if (u < 0 || u > 1) return;
    const e = 1 - (1 - u) * (1 - u), r = (18 + 58 * e) / S * 1.5;
    ppFx110Ring(g, cx, cy + 6 / S, r, Math.max(1, 3 - 2 * u), k ? PP_FX110_ROSA : PP_FX110_GOLD, Math.min(1, ppR1Aus(u, 0.4, 1) * 1.1));
  });
  // 4) Konfettiregen (aus der Höhe)
  tl.konfetti.forEach((k) => {
    const u = (t - k.delay) / k.dur;
    if (u < 0 || u > 1) return;
    const x = cx + (k.x + Math.sin(u * 6 + k.phase) * 5) / S * 2, y = cy + (-90 + u * (90 + k.tief)) / S * 2;
    const q = Math.floor(u * 9) % 2;
    g.block(Math.round(x), Math.round(y), q ? k.n : 1, q ? 1 : k.n, k.farbe, ppR1Aus(u, 0.75, 1));
  });
  // 5) Kleine Herzen schweben auf
  tl.herzen.forEach((h) => {
    const u = (t - h.delay) / h.dur;
    if (u < 0 || u > 1) return;
    ppFx110Herz(g, cx + h.x / S * 2 - 3, cy - (14 + h.hoch * u) / S * 2, 1, h.farbe, ppR1Aus(u, 0.6, 1));
  });
  // 6) Funkelsterne
  tl.sterne.forEach((s) => {
    const u = (t - s.delay) / s.dur;
    if (u < 0 || u > 1) return;
    const puls = Math.sin(u * Math.PI);
    if (puls < 0.15) return;
    ppFx110Stern(g, cx + s.x / S * 2, cy + s.y / S * 2, Math.max(1, Math.round(s.r * puls)), s.farbe, Math.min(1, puls * 1.4));
  });
}, 1000, { breite: 260, hoehe: 320, ankerY: 230 }, {
  z: 10100,
  vorbereiten: () => ({
    konfetti: Array.from({ length: ppFxN(26) }, () => ({
      x: -44 + Math.random() * 88, phase: Math.random() * 6.28, tief: 30 + Math.random() * 40, n: 1 + Math.floor(Math.random() * 2),
      delay: 100 + Math.random() * 420, dur: 480 + Math.random() * 280, farbe: PP_FX110_WARM[Math.floor(Math.random() * PP_FX110_WARM.length)],
    })),
    herzen: Array.from({ length: ppFxN(5) }, (_, i) => ({
      x: -40 + i * 20 + Math.random() * 8, hoch: 40 + Math.random() * 50, delay: 200 + i * 60 + Math.random() * 60, dur: 520 + Math.random() * 180,
      farbe: [PP_FX110_ROT, PP_FX110_ROSA, PP_FX110_PFIRSICH][i % 3],
    })),
    sterne: Array.from({ length: ppFxN(10) }, () => ({
      x: -50 + Math.random() * 100, y: -60 + Math.random() * 80, r: 1 + Math.floor(Math.random() * 3), delay: 120 + Math.random() * 500, dur: 240 + Math.random() * 220,
      farbe: [PP_FX110_GOLD, PP_FX110_CREME, PP_FX110_ROSA][Math.floor(Math.random() * 3)],
    })),
  }),
});

if (typeof ppFxUeberschreiben === 'function') {
  ppFxUeberschreiben('reunion_arrival', ppFx110Ankunft);
  ppFxUeberschreiben('reunion_family', ppFx110Familie);
}
