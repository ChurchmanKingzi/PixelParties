// ═════════════════════════════════════════════════════════════════
//  app-fx-138 — Slimes: ihre Animationen aus dem Werbefilm im Spiel (Spielgestalter 24.12.2026)   (Pixelart auf der Film-Bühne, app-fx-136)
//
//  `ppFx138Auftritt({ zoneEl, name })`  jede Beschwörung eines Slimes (`summon_effect`, Handler `onSummon`): Lichtsäule in seiner Farbe, Schleimspritzer, Druckwelle.
//  Ereignis `play_slime_effect` { art, from, to?, staerke? } (Server: `slimeSzene` in cards/effects/_slime-shared.js; Handler in app-board.jsx); Zone = `{ owner, heroIdx, zoneSlot }` (−1 = Heldenzone):
//    splashy   Wasserfontäne, aus der Goldmünzen springen (`staerke` = Zahl der verschiedenen Creatures → mehr Münzen)
//    shiny     Goldstern und aufsteigender Glitzer, bevor die Karten kommen
//    fiery     brennender Schleimklumpen im Bogen zum Ziel, Einschlag nach KLUMPEN_MS (so lange wartet das Skript mit dem Brand)
//    sparky    vier Blitze vom Slime zum Ziel, Einschlag nach BLITZ_MS
//    shadowy   Schattenkreis unter dem Slime, dunkle Fäden kriechen zum Platz der zurückgeholten Creature
//    cloudy    der Slime pustet eine Wolkenspur zum Platz der gerufenen Creature
//  Jede Funktion meldet `false`, wenn sie nicht laufen kann (Animationen aus, Retro, reduzierte Bewegung, Zone fehlt); dann bleiben die bisherigen Zonen-Animationen.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const T = { KLUMPEN_MS: 520, BLITZ_MS: 120 };
  root.PP_FX138 = T;
  if (!root.ppFilmStift) return;
  const { RAMPE, dz, scheibe, linie, lerp, rr, ri, k01 } = root.ppFilmStift;
  const { feuer: FEUER, gold: GOLD, wasser: WASSER, weiss: WEISS, stein: STEIN } = RAMPE;
  const WIESE = ['#ffffff', '#b3f9b8', '#66ff71', '#00cc50', '#167927', '#1a4128'], SCHATTEN = ['#ffffff', '#d6b3f9', '#b866ff', '#751ff9', '#50008c', '#1a0a3a'];
  const FARBE = { 'Cloudy Slime': WEISS, 'Shiny Slime': GOLD, 'Sparky Slime': GOLD, 'Fiery Slime': FEUER, 'Splashy Slime': WASSER, 'Icy Slime': WASSER, 'Shadowy Slime': SCHATTEN, 'Rocky Slime': STEIN, 'Hardy Slime': STEIN };
  const istSlime = (n) => /\bSlime$/.test(n || '');
  const sicher = (fn) => function (o) { try { return !!fn(o || {}); } catch (e) { return false; } };

  root.ppFx138Auftritt = sicher((o) => {
    if (!o.zoneEl || !istSlime(o.name)) return false; const s = root.ppFilmBuehne(o.zoneEl, 1000); if (!s) return false;
    const p = s.ort(o.zoneEl), r = FARBE[o.name] || WIESE;
    s.saeule(p.x, p.foot, { w: 15, d: 520, ramp: r, h: 150 }); s.shock(p.x, p.foot, { r: 38, ramp: r, th: 6, d: 420 });
    s.burst(p.x, p.mitte, { n: 34, ramp: r, v: [30, 130], auf: 70, g: 300, s: [1, 4], boden: p.foot + 5 * s.k, L: [400, 900] });
    s.ton(0, 'booster_umpf', 0.5, 1.3); return s.los();
  });

  const SZENE = {
    splashy(s, a, b, o) {
      const n = Math.max(1, Math.min(9, o.staerke || 1));
      s.burst(a.x, a.mitte, { n: 46, ramp: WASSER, v: [30, 130], auf: 130, g: 320, s: [1, 3], boden: a.foot + 5 * s.k, L: [450, 1000] }); s.saeule(a.x, a.foot, { w: 9, d: 420, ramp: WASSER, h: 60 });
      s.shock(a.x, a.foot, { r: 42, ramp: WASSER, th: 6 }); s.muenzen(a.x, a.mitte, { n: 12 + n * 5, hoch: 240, breit: 70, boden: a.foot + 6 * s.k, streu: 260 });
      s.ton(0, 'elem_water', 0.5, 1.2); s.ton(60, 'gold_gain', 0.55, 1);
    },
    shiny(s, a) {
      s.kreis(a.x, a.foot, { r: 26, d: 900, ramp: GOLD, n: 5, sp: 2 }); s.stern(a.x, a.mitte, { r: 26, ramp: GOLD, d: 180 }); s.shock(a.x, a.foot, { r: 34, ramp: GOLD, th: 5, d: 400 });
      for (let i = 0; i < 34; i++) s.teil({ x: a.x + rr(-15, 15) * s.k, y: a.foot - rr(0, 8) * s.k, vx: rr(-8, 8), vy: -rr(30, 110) * s.k, ramp: [GOLD[0], GOLD[1], GOLD[2], GOLD[3]], L: rr(400, 900), s: ri(1, 2), ab: rr(0, 450) });
      s.ton(0, 'pull_sparkle', 0.5, 1.2);
    },
    fiery(s, a, b) {
      const hoch = Math.min(60, 18 + Math.hypot(b.x - a.x, b.mitte - a.mitte) * 0.2) * Math.max(0.7, s.k), y1 = b.mitte - 2, r = Math.max(2, 4.5 * s.k);
      s.burst(a.x, a.mitte, { n: 16, ramp: FEUER, v: [20, 90], auf: 40 });
      s.fx(T.KLUMPEN_MS, (c, p) => {
        const x = lerp(a.x, b.x, p), y = lerp(a.mitte, y1, p) - Math.sin(p * Math.PI) * hoch;
        for (let i = 0; i < 4; i++) s.teil({ x: x + rr(-3, 3), y: y + rr(-3, 3), vx: rr(-18, 18), vy: rr(-18, 18), g: 60, ramp: FEUER, L: rr(220, 460), s: ri(1, 3) });
        scheibe(c, x, y, r + 1, FEUER[5]); scheibe(c, x, y, r, FEUER[3]); scheibe(c, x - 1, y - 1, r * 0.5, FEUER[0]);
      }, { z: 12 });
      s.um(T.KLUMPEN_MS, () => { s.stern(b.x, y1, { r: 28, ramp: FEUER, d: 170 }); s.burst(b.x, y1, { n: 44, ramp: FEUER, v: [40, 190], auf: 40, s: [1, 4] }); s.shock(b.x, b.foot, { r: 46, ramp: FEUER, th: 7 }); s.rauch(b.x, b.foot, { n: 5, ab: 120 }); });
      s.ton(0, 'booster_umpf', 0.55, 1.5); s.ton(T.KLUMPEN_MS, 'booster_umpf', 0.7, 0.9); s.ton(T.KLUMPEN_MS, 'burn', 0.6, 1); s.ruck(T.KLUMPEN_MS, 220, 2);
    },
    sparky(s, a, b) {
      const y1 = b.mitte - 2; s.ladung(a.x, a.mitte, { n: 18, d: 200, r: 30, ramp: GOLD });
      for (let i = 0; i < 4; i++) s.blitze(a.x, a.mitte, b.x, y1, { ramp: GOLD, th: [5, 3, 1], d: 120, ab: 40 + i * 110, j: 20 });
      s.um(T.BLITZ_MS, () => { s.stern(b.x, y1, { r: 26, ramp: GOLD, d: 160 }); s.burst(b.x, y1, { n: 40, ramp: GOLD, v: [50, 190] }); s.shock(b.x, b.foot, { r: 44, ramp: GOLD, th: 6 }); });
      s.ton(20, 'elem_lightning', 0.55, 1.1); s.ruck(T.BLITZ_MS, 260, 2);
    },
    shadowy(s, a, b) {
      s.kreis(a.x, a.foot, { r: 30, d: 1100, ramp: SCHATTEN, n: 5, sp: -2 }); s.ladung(a.x, a.mitte, { n: 26, d: 500, r: 44, ramp: SCHATTEN });
      if (b) {
        s.kreis(b.x, b.foot, { r: 24, d: 1000, ramp: SCHATTEN, n: 5, sp: 2, ab: 100 });
        for (let i = 0; i < 3; i++) s.fx(800, (c, p, t) => { const e = k01(t / 300), m = 12; let ox = a.x, oy = a.foot; for (let j = 1; j <= m; j++) { const u = j / m * e, x = lerp(a.x, b.x, u), y = lerp(a.foot, b.foot, u) - Math.sin(u * Math.PI) * (6 + i * 7) * s.k + Math.sin(t / 90 + j + i * 2) * 2; linie(c, ox, oy, x, y, i ? 1 : 2, dz(SCHATTEN[i ? 2 : 3], p > 0.7 ? (1 - p) / 0.3 : 1)); ox = x; oy = y; } }, { z: 4 });
      }
      s.ton(0, 'elem_dark', 0.45, 1.2);
    },
    cloudy(s, a, b) {
      s.shock(a.x, a.foot, { r: 34, ramp: WEISS, th: 5, d: 400 }); s.rauch(a.x, a.mitte, { n: 7, ramp: WEISS, v: [8, 40], auf: 16 });
      if (b) for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12; s.rauch(lerp(a.x, b.x, u), lerp(a.mitte, b.mitte, u) - Math.sin(u * Math.PI) * 16 * s.k, { n: 2, ramp: WEISS, v: [3, 18], auf: 8, s: [3, 6], L: [350, 700], ab: u * 260 }); }
      s.ton(0, 'elem_wind', 0.45, 1.4);
    },
  };
  const DAUER = { splashy: 1700, shiny: 1500, fiery: 1450, sparky: 1100, shadowy: 1250, cloudy: 1250 };
  root.ppFx138Szene = sicher((o) => {
    const malen = SZENE[o.art]; if (!malen || !o.quelleEl || (!o.zielEl && (o.art === 'fiery' || o.art === 'sparky'))) return false;
    const s = root.ppFilmBuehne(o.zielEl && (o.art === 'fiery' || o.art === 'sparky') ? o.zielEl : o.quelleEl, DAUER[o.art]); if (!s) return false;
    malen(s, s.ort(o.quelleEl), o.zielEl ? s.ort(o.zielEl) : null, o); return s.los();
  });
})(window);
