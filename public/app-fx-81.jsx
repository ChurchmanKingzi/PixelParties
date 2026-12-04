// app-fx-81: Rescue Mission — „Befreiung" (Pixelart-Leinwand, Rasterzelle = Hero-Pixel, 30 Bilder/s, feste Palette, Dither statt Alpha, kein Weichzeichner)
//
// ═════════════════════════════════════════════════════════════════
//  rescue_chains  (auf der Zone des befreiten Ziels — Held oder Kreatur; Dauer 1000 ms)
//    0–280 ms    zwei Eisenketten (Glieder in zwei Grautönen) spannen sich als „X" über das Ziel, in der Mitte ein goldenes Vorhängeschloss.
//    280–340 ms  das Schloss springt auf: weißer Blitzring; die Kettenglieder fliegen nach außen, fallen in ganzen Pixeln (Schwerkraft) und blinken weg.
//    300–900 ms  vier goldene Lichtsäulen (Dither-Stufen) steigen am Ziel auf, Funken (kleine Kreuze) schweben nach oben; ein Boden-Ring weitet sich.
//  RÜCKFALL (`window.__ppFxAlt`, Retro): `golden_wings`. Kill-Schalter: `window.__ppFx81Aus`.
// ═════════════════════════════════════════════════════════════════
const PP_FX81_C = {
  weiss: ppHex('#ffffff'), creme: ppHex('#fffbd2'), gelb: ppHex('#fad54a'), orange: ppHex('#f29a3e'), orangeDunkel: ppHex('#c68206'),
  eisenHell: ppHex('#b9b9b9'), eisenDunkel: ppHex('#59606e'), eisenSchwarz: ppHex('#282834'),
};
const ppFx81U = (t, von, bis) => Math.max(0, Math.min(1, (t - von) / (bis - von)));
const ppFx81Aus = (t, ab, bis) => (t <= ab ? 1 : t >= bis ? 0 : 1 - (t - ab) / (bis - ab));
const ppFx81Zufall = (a, b) => a + Math.random() * (b - a);

const ppFx81Teile = (sz) => {
  const C = PP_FX81_C;
  // Kettenglieder: je Kette ~9 Glieder entlang der Diagonale; jedes fliegt beim Sprengen in seine Richtung
  const glieder = [];
  for (const richtung of [1, -1]) {
    for (let i = 0; i < 9; i++) {
      const k = i / 8 - 0.5;                        // −0,5 … 0,5 entlang der Kette
      glieder.push({ k, richtung, vx: k * ppFx81Zufall(18, 30) + ppFx81Zufall(-3, 3), vy: ppFx81Zufall(-16, -4) - Math.abs(k) * 6, quer: i % 2 === 0 });
    }
  }
  const saeulen = Array.from({ length: 4 }, (_, i) => ({ x: (i - 1.5) * Math.max(4, sz.hw * 0.42), start: 300 + i * 60, dauer: 420, br: i % 2 ? 2 : 3 }));
  const funken = Array.from({ length: 12 }, (_, i) => ({ x: ppFx81Zufall(-sz.hw * 0.8, sz.hw * 0.8), start: ppFx81Zufall(320, 600), dauer: ppFx81Zufall(240, 320), hoch: ppFx81Zufall(sz.hh * 0.5, sz.hh * 1.3), c: [C.gelb, C.creme, C.weiss, C.orange][i % 4] }));
  return { glieder, saeulen, funken };
};

/** Ein Kettenglied (liegend 3×2 bzw. stehend 2×3 Pixel, Rand dunkel, Füllung hell). */
const ppFx81Glied = (g, x, y, quer, a) => {
  const C = PP_FX81_C;
  if (quer) { g.block(x - 1, y, 3, 2, C.eisenDunkel, a); g.put(x, y, C.eisenHell, a); g.put(x, y + 1, C.eisenSchwarz, a); }
  else { g.block(x, y - 1, 2, 3, C.eisenDunkel, a); g.put(x, y, C.eisenHell, a); g.put(x + 1, y, C.eisenSchwarz, a); }
};

/** Vorhängeschloss (5×6): goldener Körper, Bügel oben; `offen` hebt den Bügel an. */
const ppFx81Schloss = (g, cx, cy, offen, a) => {
  const C = PP_FX81_C;
  const by = offen ? -2 : 0;
  g.put(cx - 1, cy - 3 + by, C.eisenHell, a); g.put(cx, cy - 4 + by, C.eisenHell, a); g.put(cx + 1, cy - 3 + by, C.eisenHell, a);
  g.put(cx - 1, cy - 2 + by, C.eisenDunkel, a); g.put(cx + 1, cy - 2 + by, C.eisenDunkel, a);
  g.block(cx - 2, cy - 1, 5, 4, C.gelb, a);
  g.block(cx - 2, cy + 2, 5, 1, C.orangeDunkel, a);
  g.put(cx, cy, C.eisenSchwarz, a); g.put(cx, cy + 1, C.eisenSchwarz, a);
};

const ppFx81Malen = (g, t, sz, te) => {
  const C = PP_FX81_C, cx = Math.round(sz.cx), cy = Math.round(sz.cy), fuss = cy + Math.round(sz.hh * 0.6);
  const rx = sz.hw * 0.78, ry = sz.hh * 0.78;

  // ── Ketten (0–300 ms: spannen sich; bis 280 halten) ──
  if (t < 300) {
    const f = ppFx81U(t, 0, 220), ruck = (t > 230 && t < 280) ? (Math.floor(t / 33) % 2 ? 1 : 0) : 0;
    for (const richtung of [1, -1]) {
      te.glieder.filter(gl => gl.richtung === richtung).forEach((gl, i) => {
        if (i / 8 > f) return;                                   // die Kette wächst von einem Ende zum anderen
        const x = cx + gl.k * 2 * rx * richtung + ruck, y = cy + gl.k * 2 * ry + ruck;
        ppFx81Glied(g, Math.round(x), Math.round(y), gl.quer, 1);
      });
    }
  }
  // ── Schloss: erscheint bei 100 ms, springt bei 280 ms auf ──
  if (t >= 100 && t < 340) ppFx81Schloss(g, cx, cy, t >= 280, t >= 280 ? ppFx81Aus(t, 280, 340) : 1);

  // ── Sprengen: Blitzring + fliegende Glieder ──
  if (t >= 280 && t < 560) {
    const k = ppFx81U(t, 280, 400);
    if (t < 420) g.ellRing(cx, cy, 3 + sz.hw * 0.9 * k, 3 + sz.hh * 0.8 * k, 1, C.weiss, 1 - k);
    const dt = (t - 280) / 1000;                                 // Sekunden seit dem Aufspringen
    te.glieder.forEach((gl) => {
      const x = cx + gl.k * 2 * rx * gl.richtung + gl.vx * dt * 2.2 * gl.richtung;
      const y = cy + gl.k * 2 * ry + gl.vy * dt * 2.2 + 90 * dt * dt * 2.2;   // Schwerkraft
      const blink = t > 460 ? (Math.floor(t / 33) % 2 ? 1 : 0) : 1;
      if (blink) ppFx81Glied(g, Math.round(x), Math.round(y), gl.quer, ppFx81Aus(t, 440, 560));
    });
  }

  // ── Lichtsäulen + Boden-Ring + Funken ──
  const aus = ppFx81Aus(t, 700, 1000);
  te.saeulen.forEach((p) => {
    const dt = t - p.start; if (dt < 0 || dt > p.dauer) return;
    const k = dt / p.dauer, hoeh = Math.min(1, k * 2.2) * sz.hh * 1.8, a = (k < 0.7 ? 0.8 : 0.8 * (1 - (k - 0.7) / 0.3)) * aus;
    for (let yy = 0; yy < hoeh; yy++) {
      const sp = yy / Math.max(1, hoeh);
      g.block(cx + p.x - Math.floor(p.br / 2), fuss - yy, p.br, 1, sp > 0.6 ? C.creme : C.gelb, a);
    }
    if (p.br > 2) g.block(cx + p.x - 1, fuss - hoeh, 1, 1, C.weiss, a);
  });
  if (t >= 300 && t < 700) {
    const k = ppFx81U(t, 300, 600), e = 1 - (1 - k) * (1 - k);
    g.ellRing(cx, fuss, 3 + sz.hw * 0.95 * e, (3 + sz.hw * 0.95 * e) * 0.38, 1, C.gelb, ppFx81Aus(t, 420, 700));
  }
  te.funken.forEach((d) => {
    const dt = t - d.start; if (dt < 0 || dt > d.dauer) return;
    const k = dt / d.dauer, x = cx + d.x, y = fuss - k * d.hoch, r = k < 0.5 ? 1 : 0;
    g.put(x, y, d.c, aus); g.put(x - r, y, d.c, aus); g.put(x + r, y, d.c, aus); g.put(x, y - r, d.c, aus); g.put(x, y + r, d.c, aus);
  });
};

const PpFx81 = ppR1Leinwand(ppFx81Malen, 1000, (p) => {
  const w = p.w || 64, h = p.h || 90;
  return { breite: w * 1.6, hoehe: h * 2.3, ankerX: w * 0.8, ankerY: h * 1.7 };
}, { z: 10150, vorbereiten: ppFx81Teile });

// ───────────────────────── Anmeldung ─────────────────────────
if (!window.__ppFx81Aus) ANIM_REGISTRY.rescue_chains = window.__ppFxAlt ? ANIM_REGISTRY.golden_wings : PpFx81;
