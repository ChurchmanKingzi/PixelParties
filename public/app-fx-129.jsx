// Bonded Companion Thuly — Zonen-Animation `thuly_shadow` (Pixelart auf EINER Leinwand, Zelle = Hero-Pixel, `ppR1Leinwand`): dunkle Magie hüllt das Ziel ein.
// Ereignis vom Server als `play_zone_animation` (cards/effects/bonded-companion-thuly.js, `ANIM_MS` 1400, `WIRKT_MS` 650); Ziel = Held (`zoneSlot` −1) oder Kreatur.
//   0–650 ms     Schattenfäden und dunkle Kugeln spiralen aus dem Dunkel zum Ziel, eine Dither-Hülle aus Schwarz und Violett legt sich schichtweise über das Ziel
//   650–800 ms   Wirkung: heller Ring, ein Bild lang ein Aufblitzen in der Hülle (zwei helle Punkte wie Augen), kurze Schattendornen nach außen
//   800–1400 ms  die Hülle löst sich im Schachbrett auf, Rauchfäden steigen nach oben
// Alle Namen tragen das Präfix `ppFx129`/`PP_FX129` (alle app-*.jsx teilen EINEN globalen Gültigkeitsbereich); `ppR1*` kommt aus app-board.jsx.

const PP_FX129 = { T_WIRKT: 650, T_ENDE: 1400 };
const PP_FX129_FARBE = ['#08060c', '#19062d', '#401a66', '#7e41ba', '#b278ed', '#d9c0ec'].map(ppHex);   // Schwarz … Violett … Lichtviolett, Aufblitzen

const ppFx129Dunkel = ppR1Leinwand((g, t, sz, tl) => {
  const F = PP_FX129_FARBE;
  // Held: die Figur steht ÜBER ihrer Karte — die Hülle sitzt höher und ist gestreckt, damit sie Figur und Karte umschließt (`ziel: 'hero'` vom Server)
  const held = sz.props && sz.props.ziel === 'hero';
  const cx = Math.round(sz.cx), cy = Math.round(sz.cy - (held ? sz.hh * 0.55 : 0));
  const rx = Math.max(7, Math.round(sz.hw * (held ? 1.15 : 1.08))), ry = Math.max(9, Math.round(sz.hh * (held ? 1.5 : 1.0)));
  const R = Math.round(Math.max(sz.hw, sz.hh * 0.8) * 1.9 + 8);         // Radius, aus dem die Kugeln kommen
  // Dichte der Hülle (0 … 1): wächst bis zur Wirkung, bleibt kurz voll, löst sich dann auf
  const dichte = t < PP_FX129.T_WIRKT ? ppR1Weich(ppR1Klemme(t / PP_FX129.T_WIRKT)) * 0.92 + 0.04 : (t < 800 ? 1 : ppR1Aus(t, 800, PP_FX129.T_ENDE));
  // — die Hülle: Ellipse aus Bayer-Dither; innen Schwarz, am Rand Violett, einzelne Wirbel-Streifen
  if (dichte > 0.02) {
    const wob = Math.sin(t / 130) * 1.2;
    for (let j = -ry - 2; j <= ry + 2; j++) {
      for (let i = -rx - 2; i <= rx + 2; i++) {
        const d = Math.hypot(i / (rx + wob * 0.3), j / ry);
        if (d > 1) continue;
        const schwelle = ppBayer(cx + i, cy + j);
        // je weiter außen, desto lichter (Rand zuerst, Mitte zuletzt voll)
        if (schwelle >= dichte * (1.05 - d * 0.35)) continue;
        let k = d > 0.82 ? 3 : d > 0.55 ? 2 : d > 0.3 ? 1 : 0;
        if (((i + j * 2 + Math.floor(t / 90)) % 7) === 0 && d > 0.25) k = Math.min(4, k + 1);   // wandernde Wirbel-Streifen
        g.put(cx + i, cy + j, F[k], 1);
      }
    }
  }
  // — Kugeln und Fäden: spiralen von außen nach innen, in zwei Armen
  tl.kugeln.forEach((k) => {
    const u = ppR1Klemme((t - k.start) / 520);
    if (u <= 0 || u >= 1) return;
    const e = u * u;                                                   // beschleunigt ins Ziel
    for (let s = 0; s < 6; s++) {                                      // Schweif aus 6 Punkten
      const us = Math.max(0, u - s * 0.035), es = us * us;
      const r = R * (1 - es) + 2, a = k.w0 + us * k.dreh;
      const x = cx + Math.cos(a) * r * 0.95, y = cy + Math.sin(a) * r * 0.62 - es * 4;
      if (s === 0) { g.disc(x, y, 2 + (k.gross ? 1 : 0), F[1], 1); g.put(x - 1, y - 1, F[4], 1); }
      else g.put(x, y, F[s < 3 ? 2 : 1], 1 - s * 0.12);
    }
    if (e > 0.9) g.put(cx + Math.round(Math.cos(k.w0 + k.dreh) * 3), cy + Math.round(Math.sin(k.w0 + k.dreh) * 3), F[3], 1);
  });
  // — Wirkung: Ring, Aufblitzen, Dornen
  {
    const u = (t - PP_FX129.T_WIRKT) / 220;
    if (u >= 0 && u <= 1) {
      const e = 1 - (1 - u) * (1 - u), r = 3 + Math.max(rx, ry) * 1.35 * e;
      g.ring(cx, cy, Math.max(0, r - 2), r, F[4], ppR1Aus(u, 0.3, 1));
      g.ring(cx, cy, Math.max(0, r * 0.6 - 1), r * 0.6, F[3], ppR1Aus(u, 0.2, 1));
      if (u < 0.35) {                                                  // ein Bild: die Hülle blitzt, zwei helle Punkte
        g.ell(cx, cy, rx, ry, F[5], 0.5);
        g.block(cx - Math.round(rx * 0.35), cy - Math.round(ry * 0.3), 2, 2, F[5], 1);
        g.block(cx + Math.round(rx * 0.35) - 1, cy - Math.round(ry * 0.3), 2, 2, F[5], 1);
      }
      tl.dornen.forEach((d) => {
        const l0 = Math.max(rx, ry) * 0.7, l1 = l0 + 9 * e;
        g.line(cx + Math.cos(d) * l0 * 1.0, cy + Math.sin(d) * l0 * 0.8, cx + Math.cos(d) * l1, cy + Math.sin(d) * l1 * 0.8, F[2], ppR1Aus(u, 0.5, 1), 2);
      });
    }
  }
  // — Rauch: steigt beim Auflösen nach oben
  tl.rauch.forEach((r) => {
    const u = (t - 800 - r.start) / 520;
    if (u < 0 || u > 1) return;
    const x = cx + r.dx + Math.round(Math.sin(t / 150 + r.ph) * 2), y = cy + ry * 0.4 - u * (ry * 1.5 + 6);
    g.block(x, y, 2, 2, F[u < 0.5 ? 1 : 2], ppR1Aus(u, 0.3, 1));
    g.put(x + 1, y - 1, F[3], ppR1Aus(u, 0.2, 0.9));
  });
}, PP_FX129.T_ENDE + 50, { breite: 330, hoehe: 330 }, {
  z: 10100,
  vorbereiten: () => ({
    kugeln: Array.from({ length: 14 }, (_, i) => ({ w0: (i / 14) * Math.PI * 2, dreh: (i % 2 ? 1 : -1) * (2.6 + (i % 3) * 0.5), start: 20 + (i % 7) * 55, gross: i % 4 === 0 })),
    dornen: Array.from({ length: 8 }, (_, i) => i / 8 * Math.PI * 2 + 0.2),
    rauch: Array.from({ length: 9 }, (_, i) => ({ dx: (i - 4) * 3, start: i * 38, ph: i * 1.7 })),
  }),
});

if (typeof ppFxUeberschreiben === 'function') {
  ppFxUeberschreiben('thuly_shadow', ppFx129Dunkel);
}
