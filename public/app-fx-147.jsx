// ═════════════════════════════════════════════════════════════════
//  app-fx-147 — Weihnachtsduell: zwei Animationen aus dem Werbefilm im Spiel (Spielgestalter 25.12.2026)   (Pixelart auf der Film-Bühne, app-fx-136)
//
//  `ppFx147Saeulen({ zoneEl })`           Zonen-Animation `flame_pillars` (Dance of the Flame Pillars): drei Feuersäulen schießen am Ziel in den Himmel — links und rechts sofort, die große in der Mitte nach MITTE_MS,
//                                         dazu Flammen, Druckwelle und Bodenglut. Der Schaden fällt 220 ms nach dem Ereignis (Wartezeit der Karte), wenn alle drei stehen.
//  `ppFx147Truhe({ heldEl, goldEl })`     Ereignis `play_gold_coins` mit `art: 'truhe'` (Treasure Chest): eine Fontäne aus Münzen bricht vor den eigenen Heroes auf; ein Teil fliegt zur Goldanzeige.
//  Beide melden `false`, wenn sie nicht laufen können (Animationen aus, Retro, reduzierte Bewegung, Zone fehlt); dann spielen die bisherigen Bilder.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const T = { MITTE_MS: 120 };
  root.PP_FX147 = T;
  if (!root.ppFilmStift) return;
  const { RAMPE, rr, ri } = root.ppFilmStift, FEUER = RAMPE.feuer, GOLD = RAMPE.gold;
  const sicher = (fn) => function (o) { try { return !!fn(o || {}); } catch (e) { return false; } };
  /** Wie `s.ort`, der Fuß aber an der Figur gemessen (sie steht mit den Füßen auf der Kartenmitte); ohne Figur knapp unter der Mitte der Zone. */
  function ort(s, el) {
    const o = s.ort(el), pl = el._ppFigurPlatz, cv = pl && pl.isConnected && pl.style.display !== 'none' && pl.querySelector('canvas.hero-idle-canvas');
    return { ...o, foot: o.mitte + (cv && cv.width ? 1 : 6 * s.k) };
  }

  let laufend = 0;   // die Karte kann das ganze Brett treffen (150 Schaden an ALLE Ziele): ab dem fünften Ziel zugleich weniger Funken
  root.ppFx147Saeulen = sicher(({ zoneEl }) => {
    const s = root.ppFilmBuehne(zoneEl, 1500, { links: 84, rechts: 84, oben: 340, unten: 44 }); if (!s) return false;
    const k = s.k, h = ort(s, zoneEl), x = h.x, y = h.foot, dicht = laufend >= 4 ? 0.35 : 1;
    laufend++; setTimeout(() => { laufend--; }, 1100);
    for (const m of [-1, 1]) s.saeule(x + m * 26 * k, y + 4 * k, { w: 20, d: 1000, ramp: FEUER, h: 340 });
    s.saeule(x, y, { w: 34, d: 900, ramp: FEUER, h: 340, ab: T.MITTE_MS });
    let rest = 0; s.fx(1000, (c, p) => { rest += 7 * k * dicht * (1 - p * 0.6); for (; rest > 0; rest--) s.teil({ x: x + rr(-40, 40) * k, y: y + rr(-3, 3), vx: rr(-12, 12), vy: -rr(90, 300) * k, ramp: FEUER, L: rr(250, 620), s: ri(2, 6), dr: 0.8 }); });
    s.shock(x, y, { r: 100, ramp: FEUER, th: 13, ab: T.MITTE_MS }); s.burst(x, y, { n: Math.round(44 * dicht), ramp: FEUER, v: [60, 260], auf: 70, flach: 0.6, ab: T.MITTE_MS });
    s.ruck(T.MITTE_MS, 420, 3); s.ton(0, 'elem_fire', 0.9, 0.8); s.ton(T.MITTE_MS, 'explosion_big', 0.45, 1.1);
    return s.los();
  });

  root.ppFx147Truhe = sicher(({ heldEl, goldEl }) => {
    const s = root.ppFilmBuehne(heldEl, 2000); if (!s) return false;
    const k = s.k, h = ort(s, heldEl), x = h.x, y = h.foot + 26 * k;
    s.shock(x, y, { r: 74, ramp: GOLD, th: 9 }); s.stern(x, y - 6 * k, { r: 34, ramp: GOLD, d: 200 }); s.burst(x, y, { n: 60, ramp: GOLD, v: [60, 280], auf: 150, s: [1, 3] });
    s.muenzen(x, y, { n: 74, hoch: 440, breit: 240, boden: y + 8 * k, streu: 460 });
    const g = goldEl && goldEl.getBoundingClientRect(); if (g && g.width) { const zx = (g.left + g.width / 2) / s.S, zy = (g.top + g.height / 2) / s.S; for (let i = 0; i < 12; i++) { const X = x + rr(-26, 26) * k, Y = y - rr(20, 70) * k; s.teil({ x: X, y: Y, x0: X, y0: Y, nach: [zx, zy], ph: rr(0, 6), sw: 14 * k, L: rr(420, 560), spr: s.SPR.muenze, fr: 50 + ri(0, 20), ab: 180 + i * 45 }); } }
    s.ton(0, 'booster_umpf', 0.6, 1.25); s.ton(40, 'pull_sparkle', 0.45, 1.1); s.ton(200, 'gold_gain', 0.5, 1.1);
    return s.los();
  });
})(window);
