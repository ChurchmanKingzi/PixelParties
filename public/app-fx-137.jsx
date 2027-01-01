// ═════════════════════════════════════════════════════════════════
//  app-fx-137 — sechs Animationen aus dem Werbefilm im Spiel (Spielgestalter 23.12.2026)   (Pixelart auf der Film-Bühne, app-fx-136)
//
//  Ereignisse (Server → Client, Handler in app-board.jsx); Zone = `{ owner, heroIdx, zoneSlot }` (−1 = Heldenzone). `T` hier = Wartezeiten der Kartenskripte (test/film-animationen.test.js):
//    play_heinz_laser    { from, targets, folgeMs }  Future Tech Mecha Pilot Heinz greift an (cards/effects/_heinz-laser-shared.js): Glut sammelt sich an der Mündung seines erhobenen Arms (bis LASER_AB),
//                        dicker roter Laser zum Ziel, Einschlag HEINZ_TREFFER; mehrere Ziele im Abstand `folgeMs`
//    play_laser_volley   { from, targets: [{ …, spared }] }  Laser Volley: um den Wirker laden sich so viele rote Kugeln auf, wie es Ziele gibt; vor verschonten Zielen baut sich ein Wabenschild auf, an dem
//                        ihr Laser abprallt (Funkenfächer und Querschläger zurück), alle anderen werden getroffen (VOLLEY_TREFFER)
//    play_catapult_shot  { from, to }        Pocket Catapult: Stein im Bogen mit Rauch- und Glutspur, Einschlag KATAPULT_TREFFER mit Goldstern, Splittern, Druckwelle
//    play_sand_spit      { from, to }        Sandy Blob (Spielgestalter 2.1.2027, aus Folge 7): er spuckt eine Kugel aus nassem Sand, sie fliegt im Bogen, verliert Körner und zerplatzt am Ziel (SAND_TREFFER)
//    play_adventure_gold { owner, heroIdx, level }  Adventurousness: Münzfontäne zu Füßen des Helden (mehr Münzen je Stufe)
//    play_moana_storm    { from, to, creatures }  Tempeste Moana: Regen, der mit der Zahl der Creatures (= Schaden) wächst — 1 Schauer, 2 Regen, 3 Wolkenbruch mit Wassersäule, ab 4 das große Gewitter
//                        (Regen über dem ganzen Brett, Blitze, Donner, Brett-Wackeln); Einschlag MOANA_TREFFER
//  Jede Startfunktion meldet `false`, wenn sie nicht laufen kann (Animationen aus, Retro, reduzierte Bewegung, Zone fehlt) — dann spielt der Handler die alten Bilder zum selben Zeitpunkt.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const T = { LASER_AB: 480, HEINZ_TREFFER: 600, VOLLEY_AB: 760, VOLLEY_FOLGE: 60, VOLLEY_TREFFER: 900, KATAPULT_TREFFER: 480, SAND_TREFFER: 520, MOANA_TREFFER: 1100, GOLD_MS: 1700 };
  root.PP_FX137 = T;
  if (!root.ppFilmStift) return;
  const { RAMPE, dz, scheibe, ring, linie, flaeche, k01, lerp, rr, ri, ueber } = root.ppFilmStift;
  const { blut: BLUT, feuer: FEUER, technik: TECHNIK, gold: GOLD, stein: STEIN, wasser: WASSER, weiss: WEISS } = RAMPE;
  const sicher = (fn) => function (o) { try { return !!fn(o || {}); } catch (e) { return false; } };
  const ziele = (o) => (o.zielEls || []).filter((z) => z && z.el);

  /** Mündung: die Spitze des erhobenen Arms im Idle-Sprite von Mecha Pilot Heinz (Pixel 86/20 von 107×96); ohne Figur die obere Hälfte der Zone. */
  function muendung(s, el) {
    const pl = el._ppFigurPlatz, cv = pl && pl._ppSchluessel === 'future-tech-mecha-pilot-heinz' && pl.querySelector('canvas.hero-idle-canvas'), r = cv && cv.getBoundingClientRect();
    if (r && r.width > 0) return { x: (r.left + r.width * 86 / 107) / s.S, y: (r.top + r.height * 20 / 96) / s.S };
    const q = s.ort(el); return { x: q.x, y: q.y };
  }

  // ── Mecha Pilot Heinz: dicker roter Laser ──
  root.ppFx137Heinz = sicher((o) => {
    const Z = ziele(o); if (!o.quelleEl || !Z.length) return false;
    const folge = o.folgeMs || 0, dauer = 950, s = root.ppFilmBuehne(Z[0].el, T.HEINZ_TREFFER + folge * (Z.length - 1) + 1500); if (!s) return false;
    const q = s.ort(o.quelleEl), m = muendung(s, o.quelleEl), AB = T.LASER_AB;
    s.kreis(q.x, q.foot, { r: 46, d: AB + 700, ramp: BLUT, sp: 4, n: 8 }); s.kreis(q.x, q.foot, { r: 30, d: AB + 700, ramp: FEUER, sp: -4, n: 6 });
    s.ladung(m.x, m.y, { n: 90, d: AB, r: 80, ramp: BLUT, sw: 10 }); for (let i = 0; i < 4; i++) s.blitze(q.x + rr(-34, 34) * s.k, q.y - rr(0, 34) * s.k, m.x, m.y, { d: 90, ab: 60 + i * 100, ramp: BLUT, th: [3, 2, 1], j: 9 });
    s.kugel(m.x, m.y, { r: 8, d: AB + 20, waechst: AB, ramp: BLUT });
    s.ton(0, 'booster_buildup', 0.5, 1.9); s.ton(60, 'elem_fire', 0.35, 0.6);
    s.um(AB, () => { s.stern(m.x, m.y, { r: 26, ramp: FEUER, d: 130 }); s.shock(m.x, m.y, { r: 34, ramp: BLUT, d: 320, th: 5, fl: 1 }); });
    Z.forEach((z, i) => {
      const t0 = AB + i * folge, p = s.ort(z.el), y = p.mitte - 2;
      s.um(t0, () => {
        s.laser(m.x, m.y, p.x, y, { d: dauer, th: 21, ramp: BLUT });
        for (let n = 0; n < 7; n++) s.burst(p.x, y, { n: 13, ramp: n % 3 ? BLUT : FEUER, v: [70, 250], ab: 80 + n * 100 });
        for (let n = 0; n < 3; n++) s.shock(p.x, p.foot, { r: 54 + n * 8, ramp: BLUT, th: 8, d: 520, ab: 90 + n * 240 });
        s.stern(p.x, y, { r: 34, ramp: FEUER, d: 150, ab: 90 }); s.rauch(p.x, p.foot, { n: 8, ab: 700 });
      });
      s.ton(t0, 'orbital_laser', 0.9, 0.8 + i * 0.05); s.ton(t0, 'laser', 0.6, 0.55); s.ton(t0 + 100, 'heavy_impact', 0.6, 0.7);
      s.ruck(t0 + 80, 620, 3.5);
    });
    return s.los();
  });

  // ── Laser Volley: Kugeln um den Wirker, Schilde vor den Verschonten ──
  const HB = 13, HH = 17;   // halbe Maße des Schilds in Zellen (bei k = 1)
  /** Wabenschild vor einem verschonten Ziel: baut sich auf, flackert beim Treffer, zerspringt am Ende. `u` = Einheitsvektor zum Schützen. */
  function schild(s, x, y, u, ab, treffer, ende) {
    const k = Math.max(0.62, s.k), B = HB * k, H = HH * k;
    // Umriss eines Wappenschilds: oben gerade mit Spitze, unten zulaufend
    const umriss = (m) => [[-1, -0.82], [-0.5, -0.92], [0, -1.02], [0.5, -0.92], [1, -0.82], [1, 0.1], [0.72, 0.58], [0, 1.05], [-0.72, 0.58], [-1, 0.1]].map(([a, b]) => [x + a * (B + m), y + b * (H + m)]);
    // Wabenkante, nur Zellen innerhalb des Umrisses (kein `clip` mit schrägen Kanten: das würde weiche Mischpixel malen)
    const breit = (v) => (v < -0.92 ? 0.3 : v < -0.82 ? 0.7 : v < 0.1 ? 1 : v < 0.58 ? lerp(1, 0.72, (v - 0.1) / 0.48) : lerp(0.72, 0, (v - 0.58) / 0.47));
    const wabe = (c, x0, y0, x1, y1, f) => { c.fillStyle = f; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) { const a = Math.round(lerp(x0, x1, i / n)), b = Math.round(lerp(y0, y1, i / n)); if (Math.abs(b) < H - 1 && Math.abs(a) < B * breit(b / H) - 1) c.fillRect(Math.round(x) + a, Math.round(y) + b, 1, 1); } };
    s.fx(ende - ab, (c, p, t) => {
      const auf = k01(t / 220), da = t + ab, hit = da >= treffer, q = hit ? Math.sin(da / 13) * 1.2 : 0, w = ueber(auf);
      if (auf < 1) { const h = H * 2.1 * w; c.save(); c.beginPath(); c.rect(Math.round(x - B - 6), Math.round(y - H * 1.05 - 4 + (H * 2.1 + 8 - h)), Math.round(B * 2 + 12), Math.round(h + 4)); c.clip(); }
      const X0 = hit ? Math.round(q) : 0; if (X0) { c.save(); c.translate(X0, 0); }
      const puls = Math.floor(da / 120) % 3;
      flaeche(c, umriss(4), dz(TECHNIK[4], hit ? 0.6 : 0.35)); flaeche(c, umriss(2), TECHNIK[puls === 1 || hit ? 1 : 2]); flaeche(c, umriss(0.6), TECHNIK[5]); flaeche(c, umriss(0), dz(TECHNIK[4], 0.75));
      // Waben, vom Einschlag laufen helle Ringe nach außen
      for (let j = -4; j <= 4; j++) for (let i = -3; i <= 3; i++) { const a = i * 8 + (j & 1 ? 4 : 0), b = j * 6, d = Math.hypot(a, b), hell = hit && Math.abs(d - ((da - treffer) / 14) % 30) < 5, f = hell ? TECHNIK[0] : TECHNIK[(i + j + puls) % 3 === 0 ? 2 : 3]; wabe(c, a, b - 4, a + 4, b - 2, f); wabe(c, a + 4, b - 2, a + 4, b + 2, f); wabe(c, a - 4, b - 2, a, b - 4, f); }
      if (t < 300 && auf >= 1) flaeche(c, umriss(0), dz(TECHNIK[0], 0.9 - (t - 220) / 100));
      if (X0) c.restore(); if (auf < 1) c.restore();
    }, { ab, z: 13 });
    s.um(ab + 200, () => { s.shock(x, y + H, { r: 32, ramp: TECHNIK, th: 5, d: 380 }); s.burst(x, y, { n: 18, ramp: TECHNIK, v: [30, 110], g: 0 }); });
    s.um(ende, () => { s.burst(x, y, { n: 46, ramp: TECHNIK, v: [40, 170], g: 160, L: [300, 700], s: [1, 3] }); s.shock(x, y, { r: 34, ramp: TECHNIK, th: 3, d: 300, fl: 1 }); });
    // Einschlagstelle liegt auf der dem Schützen zugewandten Seite
    const ex = x + u.x * B * 0.55, ey = y + u.y * H * 0.62, w0 = Math.atan2(u.y, u.x); let R_ = [], Q = null, letzt = -1;
    s.fx(ende - treffer - 120, (c, p, t) => {
      const q = Math.floor(t / 45);
      if (q !== letzt) {
        letzt = q; R_ = Array.from({ length: 7 }, () => [w0 + rr(0.7, 1.8) * (Math.random() < 0.5 ? -1 : 1), rr(12, 30) * k, ri(1, 2)]);
        if (q % 4 === 0) { const a = w0 + rr(0.75, 1.35) * (q % 8 ? -1 : 1); Q = [a, rr(60, 100) * k]; }   // Querschläger: der abgeprallte Strahl springt alle paar Bilder um
        for (let i = 0; i < 4; i++) { const a = w0 + rr(-1.5, 1.5), v = rr(60, 200) * k; s.teil({ x: ex, y: ey, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 140, dr: 1.4, ramp: i & 1 ? FEUER : BLUT, L: rr(220, 520), s: ri(1, 2) }); }
      }
      if (Q) { const l = Q[1] * k01((t % 180) / 60 + 0.4), a = Q[0]; for (const [th, f] of [[4 * k + 1, dz(BLUT[3], 0.6)], [2.4 * k + 0.5, BLUT[2]], [1, BLUT[0]]]) linie(c, ex, ey, ex + Math.cos(a) * l, ey + Math.sin(a) * l, th, f); }
      for (const [a, l, th] of R_) { linie(c, ex, ey, ex + Math.cos(a) * l, ey + Math.sin(a) * l, th, BLUT[2]); linie(c, ex, ey, ex + Math.cos(a) * l * 0.6, ey + Math.sin(a) * l * 0.6, 1, BLUT[0]); }
      const z = (6 + 1.4 * Math.sin(t / 19)) * k; scheibe(c, ex, ey, z, dz(BLUT[2], 0.8)); scheibe(c, ex, ey, z * 0.7, BLUT[1]); scheibe(c, ex, ey, z * 0.45, BLUT[0]); ring(c, x, y, (18 + (t / 9) % 12) * k, 1, dz(TECHNIK[1], 0.8));
    }, { ab: treffer, z: 14 });
    return { x: ex, y: ey };
  }
  root.ppFx137Volley = sicher((o) => {
    const Z = ziele(o); if (!o.quelleEl || !Z.length) return false;
    const n = Z.length, AB = T.VOLLEY_AB, F = T.VOLLEY_FOLGE, dauer = 1050, letzter = AB + F * (n - 1), s = root.ppFilmBuehne(o.quelleEl, letzter + dauer + 900); if (!s) return false;
    const q = s.ort(o.quelleEl), P = Z.map((z) => ({ ...s.ort(z.el), ...z })), hin = P.reduce((a, p) => a + p.mitte, 0) / n >= q.mitte ? 1 : -1;
    // Kugeln im Bogen auf der Zielseite des Wirkers; jede Kugel bekommt das Ziel auf ihrer Seite (keine sich kreuzenden Strahlen)
    const plaetze = Z.map((_, i) => { const u = n === 1 ? 0 : i / (n - 1) * 2 - 1; return { x: q.x + u * (n === 1 ? 0 : Math.min(62, 16 + n * 9)) * s.k, y: q.mitte + hin * (34 - 16 * u * u + (i & 1 ? 7 : 0)) * s.k - (n === 1 ? 0 : 2) }; });
    const reihe = P.map((_, i) => i).sort((a, b) => P[a].x - P[b].x);
    s.kreis(q.x, q.foot, { r: 48, d: letzter + 500, ramp: BLUT, sp: 3, n: 8 });
    s.ton(0, 'booster_buildup', 0.6, 1.5); s.ton(120, 'elem_fire', 0.3, 0.7);
    reihe.forEach((zi, i) => {
      const p = P[zi], k0 = plaetze[i], t0 = AB + F * i; s.ladung(k0.x, k0.y, { n: 26, d: AB - 120, r: 34, ramp: BLUT, ab: i * 25 }); s.kugel(k0.x, k0.y, { r: 5.5, d: t0 + 30 - i * 25, waechst: AB - 160, ab: i * 25 });
      let zx = p.x, zy = p.mitte - 2;
      if (p.spared) {
        const l = Math.hypot(k0.x - zx, k0.y - zy) || 1, u = { x: (k0.x - zx) / l, y: (k0.y - zy) / l }, ab = Math.min(p.h * 0.36, l * 0.4), e = schild(s, zx + u.x * ab * 0.6, zy + u.y * ab, u, 220 + i * 40, t0 + 80, t0 + dauer - 60); zx = e.x; zy = e.y;
        s.ton(220 + i * 40, 'negate', 0.45, 1.2); s.ton(t0 + 90, 'negate', 0.6, 0.95); s.ton(t0 + 90, 'attack_ram', 0.25, 1.8); s.ton(t0 + dauer - 60, 'pull_shatter', 0.3, 1.3);
      }
      s.um(t0, () => {
        s.laser(k0.x, k0.y, zx, zy, { d: dauer, th: 8.5, ramp: BLUT, kopf: p.spared ? 0 : 0.7 });
        if (p.spared) return;
        for (let j = 0; j < 6; j++) s.burst(zx, zy, { n: 11, ramp: FEUER, v: [50, 200], ab: 80 + j * 140 });
        s.stern(zx, zy, { r: 24, ramp: FEUER, d: 140, ab: 80 }); s.shock(p.x, p.foot, { r: 46, ramp: FEUER, th: 7, ab: 90, d: 520 }); s.shock(p.x, p.foot, { r: 36, ramp: FEUER, th: 5, ab: 480, d: 460 }); s.rauch(p.x, p.foot, { n: 6, ab: dauer - 260 });
      });
      if (i < 5) s.ton(t0, 'laser', 0.45, 0.7 + (i % 3) * 0.12);
      if (!p.spared && i < 5) s.ton(t0 + 90, 'burn', 0.35, 0.9 + (i % 3) * 0.1);
    });
    s.ton(AB, 'orbital_laser', 0.9, 1); if (P.some((p) => !p.spared)) s.ton(AB + 90, 'heavy_impact', 0.5, 0.8); s.ruck(AB + 60, 900, 2.6);
    return s.los();
  });

  // ── Pocket Catapult ──
  root.ppFx137Katapult = sicher((o) => {
    if (!o.quelleEl || !o.zielEl) return false;
    const F = T.KATAPULT_TREFFER, s = root.ppFilmBuehne(o.zielEl, F + 1300); if (!s) return false;
    const a = s.ort(o.quelleEl), b = s.ort(o.zielEl), k = s.k, by = b.mitte - 2, bogen = Math.min(46, 16 + Math.hypot(b.x - a.x, by - a.mitte) * 0.16) * Math.max(0.7, k), fels = s.SPR.fels;
    s.rauch(a.x, a.mitte, { n: 8, auf: 10 }); s.shock(a.x, a.foot, { r: 26, ramp: STEIN, d: 300, th: 5 }); s.burst(a.x, a.mitte, { n: 14, ramp: STEIN, v: [30, 110] });
    s.fx(F, (c, p, t) => {
      const x = lerp(a.x, b.x, p), y = lerp(a.mitte, by, p) - Math.sin(p * Math.PI) * bogen, z = (k < 0.7 ? 1 : 2) + (p > 0.25 && p < 0.75 ? 1 : 0);
      for (let i = 0; i < 4; i++) s.teil({ x: x + rr(-4, 4) * k, y: y + rr(-4, 4) * k, vx: rr(-14, 14), vy: rr(-14, 14), ramp: i & 1 ? FEUER : STEIN.slice(1), L: rr(200, 460), s: ri(1, 3) });
      const dreh = Math.floor(t / 70) & 3, B = fels.width * z, H = fels.height * z; c.save(); c.translate(Math.round(x), Math.round(y)); c.scale(dreh & 1 ? -1 : 1, dreh & 2 ? -1 : 1); c.drawImage(fels, -Math.round(B / 2), -Math.round(H / 2), B, H); c.restore();   // „Drehen“ nur durch Spiegeln: das Raster bleibt ganz
    }, { z: 11 });
    s.um(F, () => {
      s.fx(60, (c) => { scheibe(c, b.x, by, 15 * k, dz(GOLD[1], 0.5)); scheibe(c, b.x, by, 9 * k, WEISS[0]); }, { z: 13 }); s.stern(b.x, by, { r: 34, ramp: GOLD, d: 190 });
      s.burst(b.x, by, { n: 60, ramp: STEIN, v: [60, 260], g: 420, auf: 70, s: [2, 4], boden: b.foot + 6 * k, L: [350, 900] }); s.shock(b.x, b.foot, { r: 58, ramp: STEIN, th: 9 }); s.shock(b.x, b.foot, { r: 40, ramp: GOLD, th: 4, ab: 60, d: 380 }); s.rauch(b.x, b.foot, { n: 9 });
    });
    s.ton(0, 'projectile', 0.8, 0.8); s.ton(0, 'booster_umpf', 0.5, 1.1); s.ton(F - 10, 'heavy_impact', 0.8, 1.05); s.ton(F + 40, 'damage', 0.35, 0.8); s.ruck(F, 330, 4);
    return s.los();
  });

  // ── Sandy Blob ── schattierte Kugel (Licht von links oben, Bayer-Raster), einmal gemalt
  const SAND = ['#fff8e8', '#ebdcc1', '#ccb799', '#a89370', '#886c44', '#4a2a10'], BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; let sandBild = null;
  const sandKugel = () => {
    if (sandBild) return sandBild; const k = sandBild = document.createElement('canvas'); k.width = k.height = 11; const g = k.getContext('2d');
    for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) { const a = x - 5, b = y - 5, d = Math.hypot(a, b); if (d > 5.3) continue; const korn = (x * 73 + y * 151) % 97 > 78 ? 0.8 : 0, v = d > 4.5 ? 5 : 1.4 + (a + b) / 5 * 1.2 + korn; g.fillStyle = SAND[Math.max(0, Math.min(5, Math.floor(v + (BAYER4[(y & 3) * 4 + (x & 3)] + 0.5) / 16)))]; g.fillRect(x, y, 1, 1); }
    return k;
  };
  root.ppFx137Sandball = sicher((o) => {
    if (!o.quelleEl || !o.zielEl) return false;
    const F = T.SAND_TREFFER, s = root.ppFilmBuehne(o.zielEl, F + 1100); if (!s) return false;
    const a = s.ort(o.quelleEl), b = s.ort(o.zielEl), k = s.k, by = b.mitte - 2, bogen = Math.min(38, 14 + Math.hypot(b.x - a.x, by - a.mitte) * 0.13) * Math.max(0.7, k), kugel = sandKugel(), R = SAND.slice(0, 5);
    s.shock(a.x, a.foot, { r: 28, ramp: GOLD, d: 300, th: 5 }); s.burst(a.x, a.mitte, { n: 14, ramp: R, v: [30, 110] });
    s.fx(F, (c, p) => {
      const x = lerp(a.x, b.x, p), y = lerp(a.mitte, by, p) - Math.sin(p * Math.PI) * bogen;
      for (let i = 0; i < 3; i++) s.teil({ x: x + rr(-4, 4) * k, y: y + rr(-4, 4) * k, vx: rr(-14, 14), vy: rr(-10, 24), g: 120, ramp: R, L: rr(200, 480), s: ri(1, 2) });
      c.imageSmoothingEnabled = false; c.drawImage(kugel, Math.round(x) - 5, Math.round(y) - 5);
    }, { z: 11 });
    s.um(F, () => { s.burst(b.x, by, { n: 54, ramp: R, v: [50, 200], g: 380, auf: 60, s: [1, 3], boden: b.foot + 6 * k, L: [350, 900] }); s.shock(b.x, b.foot, { r: 50, ramp: GOLD, th: 7 }); s.rauch(b.x, b.foot, { n: 5 }); });
    s.ton(0, 'booster_umpf', 0.8, 0.8); s.ton(0, 'elem_water', 0.45, 0.8); s.ton(F - 10, 'heavy_impact', 0.6, 1.2); s.ruck(F, 240, 2.6);
    return s.los();
  });

  // ── Adventurousness ──
  root.ppFx137Gold = sicher((o) => {
    if (!o.heldEl) return false; const st = Math.max(1, Math.min(3, o.level || 1)), s = root.ppFilmBuehne(o.heldEl, T.GOLD_MS + 250); if (!s) return false;
    const h = s.ort(o.heldEl);
    s.kreis(h.x, h.foot, { r: 34 + st * 4, d: 1100, ramp: GOLD, sp: 1.6 }); s.shock(h.x, h.foot, { r: 44 + st * 6, ramp: GOLD, th: 7, d: 480 }); s.burst(h.x, h.foot, { n: 26 + st * 14, ramp: GOLD, auf: 110, v: [30, 130] });
    s.muenzen(h.x, h.foot, { n: 20 + st * 22, hoch: 230 + st * 25, breit: 60 + st * 8, boden: h.foot + 6 * s.k }); s.stern(h.x, h.foot - 6 * s.k, { r: 22, ramp: GOLD, d: 160 });
    s.ton(0, 'buff', 0.4, 1.3); s.ton(40, 'gold_gain', 0.6, 1); s.ton(300, 'gold_gain', 0.35, 1.25);
    return s.los();
  });

  // ── Tempeste Moana: Stärke = Zahl der Creatures ──
  root.ppFx137Moana = sicher((o) => {
    if (!o.zielEl) return false; const n = Math.max(1, Math.round(o.creatures || 1)), st = Math.min(4, n), mehr = Math.min(4, n - st), F = T.MOANA_TREFFER, s = root.ppFilmBuehne(o.zielEl, F + 1500); if (!s) return false;
    const z = s.ort(o.zielEl), m = o.quelleEl ? s.ort(o.quelleEl) : null, k = s.k, sturm = st >= 4;
    // Moana singt den Regen herbei
    if (m) { s.kreis(m.x, m.foot, { r: 26 + st * 5, d: 1150, ramp: WASSER, sp: 1 + st * 0.4 }); s.ladung(m.x, m.top, { n: 14 + st * 12, d: 700, r: 40 + st * 8, ramp: WASSER }); s.fx(260, (c, p) => linie(c, m.x, lerp(m.top, -20, p), m.x, lerp(m.top, -20, p) + 14 * k, st, WASSER[1]), { ab: 640, z: 6 }); }
    // Regen: ab dem Gewitter über dem ganzen Brett, sonst nur über dem Ziel
    if (sturm) s.fx(F + 700, (c, p, t) => { const a = Math.min(1, p * 5, (1 - p) * 4); if (!s.netz) s.netz = Array.from({ length: Math.round(s.W * s.H / 1500) + 30 }, () => [rr(0, s.W + 80), rr(0, s.H), rr(0.7, 1.5), ri(6, 13)]); s.netz.slice(0, Math.round(s.netz.length * a)).forEach(([x0, y0, v, l]) => { const y = (y0 + t * 0.42 * v) % (s.H + 30) - 15, x = x0 - y * 0.24; linie(c, x, y, x - l * 0.24, y + l, 1, WASSER[v > 1.2 ? 1 : v > 0.95 ? 2 : 3]); }); }, { z: -8 });
    s.kreis(z.x, z.foot, { r: 24 + st * 6, d: F + 300, ramp: WASSER, n: 4 + st, sp: -1 - st * 0.4, ab: 250 }); s.regen(z.x, z.foot, { n: [34, 56, 76, 90][st - 1] + mehr * 14, d: F + 150, breit: 20 + st * 5, hoch: 150, ab: 250, dick: st >= 2 ? 2 : 1 });
    if (st >= 3) wolke(s, z.x, z.foot - (sturm ? 118 : 104) * k, (sturm ? 62 : 42) * k, 200, F + 350, sturm);
    s.ton(0, 'elem_water', 0.35 + st * 0.08, 1.15 - st * 0.08); s.ton(250, 'weather_rain', 0.3 + st * 0.12, 1);
    // Vorboten: beim Gewitter zucken schon vor dem Einschlag Blitze in der Wolke
    if (sturm) for (let i = 0; i < 2 + mehr; i++) { const t0 = 480 + i * 230; s.blitze(z.x + rr(-50, 50) * k, z.foot - 120 * k, z.x + rr(-60, 60) * k, z.foot - rr(50, 80) * k, { d: 110, ab: t0, ramp: WASSER, th: [4, 2, 1], j: 12 }); if (i < 2) s.ton(t0, 'weather_thunder', 0.3, 1.4); }
    // Einschlag
    s.um(F - 40, () => {
      s.burst(z.x, z.foot, { n: [16, 34, 70, 120][st - 1], ramp: WASSER, v: [30, 90 + st * 45], auf: 40 + st * 28, g: 420, s: [1, st >= 3 ? 4 : 2] }); s.shock(z.x, z.foot, { r: 26 + st * 13, ramp: WASSER, th: 3 + st * 2, d: 420 + st * 50 });
      if (st >= 2) s.shock(z.x, z.foot, { r: 18 + st * 11, ramp: WASSER, th: 2 + st, d: 480, ab: 130 });
      if (st >= 3) s.saeule(z.x, z.foot, { w: sturm ? 30 + mehr * 3 : 17, d: sturm ? 900 : 620, ramp: WASSER, h: sturm ? 300 : 150 });
      if (sturm) { for (let i = 0; i < 3 + mehr; i++) s.blitze(z.x + rr(-60, 60) * k, z.foot - 128 * k, z.x + rr(-4, 4), z.foot, { ramp: WASSER, th: [7, 4, 2], d: 200, ab: i * 80, j: 22 }); s.stern(z.x, z.mitte, { r: 40, ramp: WASSER, d: 170 }); s.fx(60, (c) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = dz(WASSER[0], 0.55); c.fillRect(0, 0, s.W, s.H); c.restore(); }, { z: 15 }); }
    });
    s.ton(F - 40, 'elem_water', 0.4 + st * 0.12, 1.1 - st * 0.08); if (st >= 3) s.ton(F - 40, 'heavy_impact', sturm ? 0.7 : 0.4, 0.9); if (sturm) { s.ton(F - 40, 'weather_thunder', 1, 0.9); s.ton(F - 20, 'elem_lightning', 0.5, 0.8); }
    if (st >= 3) s.ruck(F - 40, sturm ? 620 : 260, sturm ? 6 + mehr : 2);
    return s.los();
  });
  /** Regenwolke über dem Ziel: überlappende Scheiben in drei Tönen, quillt in ganzen Zellen. */
  function wolke(s, x, y, b, ab, ende, dunkel) {
    const N = dunkel ? 11 : 7, B = Array.from({ length: N }, (_, i) => { const u = (i + 0.5) / N * 2 - 1; return [u, rr(0.26, 0.42) * (1 - Math.abs(u) * 0.45), rr(0, 6), rr(-0.1, 0.1)]; }), F = dunkel ? ['#14285a', '#323232', '#535353', '#7f7f7f'] : ['#535353', '#7f7f7f', '#a8a8a8', '#d2d2db'];
    s.fx(ende - ab, (c, p, t) => { const e = k01(t / 260), a = p > 0.82 ? (1 - p) / 0.18 : 1, z = Math.floor(t / 130); [[1.18, 0, 0.08], [1, 1, 0.02], [0.8, 2, -0.09], [0.48, 3, -0.18]].forEach(([m, i, dy]) => B.forEach(([u, r, ph, v]) => { const R0 = b * r * m * e; scheibe(c, x + u * b * e * 0.9 + Math.round(Math.sin(z * 0.6 + ph)), y + (v + dy) * b * 0.6, R0, dz(F[i], a), 0.72); })); }, { ab, z: 5 });
  }
})(window);
