// Divine Gift of Nature — Zonen-Animation `nature_bloom` (Pixelart auf EINER Leinwand, Zelle = Hero-Pixel, `ppR1Leinwand`): grüne Ranken wachsen schraubenförmig um die beschworene
// Kreatur, an ihnen öffnen sich rote Blüten. Ereignis vom Server als `play_zone_animation` (cards/effects/divine-gift-of-nature.js, `ANIM_MS` 1300, `BLUETE_MS` 620 — dann steigen die HP);
// dasselbe Bild läuft auch als Treffer-Bild einer negierten Karte (am Wirker).
//   0–620 ms     vier Ranken wachsen vom Boden aufwärts um das Ziel (Rückseite dunkler), Blätter an den Knoten, Blütenknospen
//   620–900 ms   die Blüten öffnen sich (Knospe → volle fünfblättrige Blüte), Blütenstaub steigt auf
//   900–1300 ms  Ranken und Blüten lösen sich im Schachbrett auf
// Alle Namen tragen das Präfix `ppFx130`/`PP_FX130` (alle app-*.jsx teilen EINEN globalen Gültigkeitsbereich); `ppR1*` kommt aus app-board.jsx.

const PP_FX130 = { BLUETE: 620, T_ENDE: 1300 };
const PP_FX130_GRUEN = ['#18300a', '#3a5a25', '#5b9438', '#80bf59'].map(ppHex);   // dunkle Rückseite, Ranke, Licht, Blatt-Glanz
const PP_FX130_ROT = ['#780014', '#c0141c', '#e73b41', '#f0bfbc'].map(ppHex);     // Blütenrand, Blatt, Licht, Glanz
const PP_FX130_GELB = ppHex('#ffe469');

/** Eine fünfblättrige Blüte (Mitte x/y): `r` = Öffnungsgrad 0 … 1 (Knospe → offen). */
function ppFx130Bluete(g, x, y, r, a) {
  x = Math.round(x); y = Math.round(y);
  if (r < 0.35) {                                   // Knospe: 2×2, rot mit hellem Punkt
    g.block(x - 1, y - 1, 2, 2, PP_FX130_ROT[1], a);
    g.put(x - 1, y - 1, PP_FX130_ROT[3], a);
    return;
  }
  const w = r < 0.7 ? 1 : 2;                         // halb offen: Kreuz, offen: Kreuz mit Eckblättern
  g.put(x, y - w - 1, PP_FX130_ROT[1], a); g.put(x, y + w + 1, PP_FX130_ROT[1], a);
  g.put(x - w - 1, y, PP_FX130_ROT[1], a); g.put(x + w + 1, y, PP_FX130_ROT[1], a);
  g.block(x - w, y - w, 2 * w + 1, 2 * w + 1, PP_FX130_ROT[2], a);
  if (w === 2) { g.put(x - 2, y - 2, PP_FX130_ROT[0], a); g.put(x + 2, y - 2, PP_FX130_ROT[0], a); g.put(x - 2, y + 2, PP_FX130_ROT[0], a); g.put(x + 2, y + 2, PP_FX130_ROT[0], a); }
  g.put(x - 1, y - 1, PP_FX130_ROT[3], a);           // Glanz links oben
  g.put(x, y, PP_FX130_GELB, a);                     // Staubblätter
}

const ppFx130Natur = ppR1Leinwand((g, t, sz, tl) => {
  const cx = Math.round(sz.cx), cy = Math.round(sz.cy);
  const rx = Math.max(7, Math.round(sz.hw * 1.12)) + 1, ry = Math.max(9, Math.round(sz.hh * 1.05)) + 1;
  const wachs = ppR1Weich(ppR1Klemme(t / PP_FX130.BLUETE));                      // Wachstum der Ranken 0 … 1
  const aus = ppR1Aus(t, 900, PP_FX130.T_ENDE);                                    // Auflösung (1 → 0, gedithert)
  if (aus <= 0) return;
  const oeffnung = ppR1Klemme((t - PP_FX130.BLUETE + 120) / 280);                  // Blüten öffnen sich um den Aufblühmoment

  // Punkt einer Ranke bei Fortschritt u (0 = Boden, 1 = Oberkante): schraubenförmig um die senkrechte Achse des Ziels.
  const punkt = (s, u) => {
    const ph = s.ph + s.dir * u * Math.PI * 2.2;
    return { x: cx + Math.sin(ph) * (rx + s.wob * Math.sin(u * 9 + s.ph)), y: cy + ry - u * 2 * ry, vorn: Math.cos(ph) > 0 };
  };
  tl.ranken.forEach((s) => {
    const sichtbar = Math.min(1, wachs * s.tempo);
    const N = 26;
    let letzter = punkt(s, 0);
    for (let k = 1; k <= N; k++) {
      const u = (k / N) * sichtbar;
      const p = punkt(s, u);
      const c = p.vorn ? PP_FX130_GRUEN[1] : PP_FX130_GRUEN[0];
      g.line(letzter.x, letzter.y, p.x, p.y, c, aus, p.vorn ? 2 : 1);
      if (p.vorn && k % 5 === 0) g.put(p.x, p.y - 1, PP_FX130_GRUEN[2], aus);   // Lichtkante
      letzter = p;
    }
    // Blätter an den Knoten (links/rechts abwechselnd)
    s.blaetter.forEach((b, i) => {
      if (b > sichtbar) return;
      const p = punkt(s, b), r = i % 2 ? 1 : -1, c = p.vorn ? PP_FX130_GRUEN[3] : PP_FX130_GRUEN[1];
      g.put(p.x + r * 2, p.y - 1, c, aus); g.put(p.x + r * 3, p.y - 2, c, aus); g.put(p.x + r * 2, p.y, PP_FX130_GRUEN[2], aus);
    });
    // Blüten an den Knoten (nur wo die Ranke schon angekommen ist), vorn voll, hinten klein
    s.bluten.forEach((b) => {
      if (b > sichtbar) return;
      const p = punkt(s, b);
      ppFx130Bluete(g, p.x, p.y, p.vorn ? oeffnung : Math.min(oeffnung, 0.6), aus);
    });
  });
  // Blütenstaub: steigt nach dem Aufblühen auf
  tl.staub.forEach((d) => {
    const u = (t - PP_FX130.BLUETE - d.start) / 520;
    if (u < 0 || u > 1) return;
    g.put(cx + d.dx + Math.round(Math.sin(t / 140 + d.ph) * 2), cy + ry * 0.3 - u * (ry * 1.4 + 6), u < 0.5 ? PP_FX130_GELB : PP_FX130_ROT[3], ppR1Aus(u, 0.4, 1) * aus);
  });
}, PP_FX130.T_ENDE + 50, { breite: 300, hoehe: 300 }, {
  z: 10100,
  vorbereiten: () => ({
    ranken: [0, 1, 2, 3].map((i) => ({
      ph: (i / 4) * Math.PI * 2 + 0.3, dir: i % 2 ? 1 : -1, wob: 1 + (i % 3), tempo: 0.82 + (i % 3) * 0.09,
      blaetter: [0.14, 0.27, 0.4, 0.53, 0.66, 0.79, 0.9].map((b, k) => b + (i % 2) * 0.03 + k * 0.001),
      bluten: i % 2 ? [0.36, 0.7, 1] : [0.2, 0.55, 0.88],
    })),
    staub: Array.from({ length: 10 }, (_, i) => ({ dx: (i - 5) * 3, start: i * 34, ph: i * 1.9 })),
  }),
});

if (typeof ppFxUeberschreiben === 'function') {
  ppFxUeberschreiben('nature_bloom', ppFx130Natur);
}
