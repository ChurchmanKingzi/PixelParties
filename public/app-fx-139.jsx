// ═════════════════════════════════════════════════════════════════
//  app-fx-139 — Victory Phoenix Cannon, Alices Puppenlaser und Rain of Arrows: ihre Animationen aus dem Werbefilm im Spiel (Spielgestalter 24.12.2026)   (Pixelart auf der Film-Bühne, app-fx-136)
//
//  `ppFx139Phoenix({ quelleEl, zielEl })`            Ereignis `play_phoenix_cannon` { from, to }: der Phönix steigt auf, dreht eine Schleife und stößt aufs Ziel; seine ganze Bahn brennt nach. Einschlag nach PHOENIX_MS.
//  `ppFx139Puppenlaser({ quelleEl, zielEl, helferEls })`  Ereignis `play_puppet_laser` { from, to, helfer }: jede zählende Creature schickt Alice ihre Kraft am Faden, die fließt in die mittlere Puppe ihrer Figur,
//                                                    deren Augen glühen auf und schießen zwei dünne Strahlen. Einschlag nach LASER_MS (ab LADEN_MS laufen die Strahlen).
//  `ppFx139Pfeil({ zoneEl })`                        Zonen-Animation `arrow_rain`: alle Ziele desselben Schlags (Ereignisse im selben Augenblick) teilen sich EINEN dichten Pfeilregen; der Schaden fällt nach PFEIL_MS.
//  Jede Funktion meldet `false`, wenn sie nicht laufen kann (Animationen aus, Retro, reduzierte Bewegung, Zone fehlt); dann spielt app-board die bisherigen Bilder zum selben Zeitpunkt.
//  Die Wartezeiten stehen auch in den Kartenskripten (victory-phoenix-cannon, alice-the-puppeteer-girl, rain-of-arrows); `test/film-animationen.test.js` vergleicht sie.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const T = { PHOENIX_MS: 860, LADEN_MS: 850, LASER_MS: 960, PFEIL_MS: 800 };
  root.PP_FX139 = T;
  if (!root.ppFilmStift) return;
  const { RAMPE, dz, kasten, scheibe, ring, linie, lerp, rr, ri, k01, aus } = root.ppFilmStift;
  const { feuer: FEUER, blut: BLUT, gold: GOLD, wasser: WASSER, weiss: WEISS } = RAMPE;
  const WIESE = ['#ffffff', '#b3f9b8', '#66ff71', '#00cc50', '#167927', '#1a4128'], FADEN = ['#ffffff', '#d6b3f9', '#b866ff', '#751ff9', '#50008c', '#1a0a3a'];
  const sicher = (fn) => function (o) { try { return !!fn(o || {}); } catch (e) { return false; } };
  const W2 = Math.PI * 2;

  // ── Phönix ──
  const PHOENIX = [
    ['....r............r....', '...rok..........kor...', '..roogk........kgoor..', '.roogggk..yy..kgggoor.', 'roogyyggkkyykkggyygoor', 'kkogyyyygggggggyyyygkk', '..kkoggyyywwyyyggokk..', '....kkogyywwyygokk....', '......kogyyyygok......', '.......kogyygok.......', '........koggok........', '.......ko.gg.ok.......', '......ko..gg..ok......', '..........gg..........'],
    ['......................', '......................', '..........yy..........', '.........kyyk.........', '....kkkkgggggggkkkk...', '..kkogyyyyywwyyyygokk.', '.kogyyyyyywwyyyyyyygok', 'rooggkkogyyyygokkggoor', 'rogk...kogyygok...kgor', 'rok.....koggok.....kor', 'r......ko.gg.ok......r', '......ko..gg..ok......', '..........gg..........', '......................'],
  ], PHOENIX_FARBE = { k: FEUER[6], r: FEUER[5], o: FEUER[4], g: FEUER[3], y: FEUER[2], w: FEUER[0] };
  const RICHTUNGEN = 16, saetze = {};
  /** Der Vogel in 16 Flugrichtungen, je Maßstab einmal gerechnet: jede Zelle holt sich ihre Farbe aus dem Urbild, das Raster bleibt also ganz (keine gedrehten Pixel). */
  function phoenixSatz(z) {
    if (saetze[z]) return saetze[z];
    return (saetze[z] = PHOENIX.map((bild) => Array.from({ length: RICHTUNGEN }, (_, n) => {
      const w = n / RICHTUNGEN * W2, ca = Math.cos(w), sa = Math.sin(w), B = bild[0].length, H = bild.length, D = Math.ceil(Math.hypot(B, H) * z), c = document.createElement('canvas'); c.width = c.height = D; const g = c.getContext('2d');
      for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) { const X = (x + 0.5 - D / 2) / z, Y = (y + 0.5 - D / 2) / z, i = Math.floor(X * ca + Y * sa + B / 2), j = Math.floor(-X * sa + Y * ca + H / 2), f = bild[j] && PHOENIX_FARBE[bild[j][i]]; if (f) { g.fillStyle = f; g.fillRect(x, y, 1, 1); } }
      return c;
    })));
  }
  root.ppFx139Phoenix = sicher((o) => {
    if (!o.quelleEl || !o.zielEl) return false;
    const F = T.PHOENIX_MS, LOOP = 560, STOSS = F - LOOP, s = root.ppFilmBuehne(o.zielEl, F + 1500); if (!s) return false;
    const a = s.ort(o.quelleEl), b = s.ort(o.zielEl), k = s.k, y1 = b.mitte - 2, r = Math.max(16, 40 * k), rx = r * 1.35, m = b.x >= a.x ? 1 : -1;
    // Schleife über dem Wirker; ist dort kein Platz (obere Reihe), darunter
    const v = a.mitte - 12 * k - 2 * r > 8 ? 1 : -1, cx = Math.max(rx + 6, Math.min(s.W - rx - 6, a.x)), cy = a.mitte - v * (12 * k + r), bild = phoenixSatz(k > 0.8 ? 2 : 1);
    const bahn = (t) => {
      if (t < LOOP) { const u = t / LOOP, w = (u * 0.35 + u * u * 0.65) * W2; return [cx + (a.x - cx) * (1 - u) + m * Math.sin(w) * rx, cy + v * Math.cos(w) * r]; }
      const u = k01((t - LOOP) / STOSS), e = u * u * 0.6 + u * 0.4, x0 = cx, y0 = cy + v * r, kx = cx + m * 70 * k, ky = y0 + v * 4;
      return [(1 - e) ** 2 * x0 + 2 * (1 - e) * e * kx + e * e * b.x, (1 - e) ** 2 * y0 + 2 * (1 - e) * e * ky + e * e * y1];
    };
    s.kreis(a.x, a.foot, { r: 34, d: 620, ramp: FEUER, n: 7, sp: 3 }); s.shock(a.x, a.foot, { r: 44, ramp: FEUER, th: 7 }); s.burst(a.x, a.mitte, { n: 26, ramp: FEUER, v: [40, 150], auf: 50 });
    let vor = 0; const glut = FEUER.slice(1);
    s.fx(F, (c, p, t) => {
      for (let q = vor; q <= t; q += 7) { const [x, y] = bahn(q); for (let i = 0; i < 5; i++) { const nah = i < 3; s.teil({ x: x + rr(-6, 6) * k, y: y + rr(-5, 5) * k, vx: rr(-18, 18) * k, vy: rr(-42, 6) * k, g: -14, dr: 1.4, ramp: i ? glut : FEUER, L: nah ? rr(180, 420) : rr(450, 1150), s: nah ? ri(3, 6) : ri(1, 4) }); } } vor = t + 1;
    }, { z: 5 });   // vor den Teilchen (z < 10): der Schweif klebt am Vogel, statt ein Bild hinterherzuhinken
    s.fx(F, (c, p, t) => {
      const [x, y] = bahn(t), [x0, y0] = bahn(Math.max(0, t - 16)), w = Math.atan2(y - y0, x - x0) + Math.PI / 2, n = ((Math.round((t < 16 ? 0 : w) / W2 * RICHTUNGEN) % RICHTUNGEN) + RICHTUNGEN) % RICHTUNGEN, B = bild[Math.floor(t / 66) & 1][n];
      c.drawImage(B, Math.round(x - B.width / 2), Math.round(y - B.height / 2));
    }, { z: 12 });
    s.um(F, () => {
      s.fx(60, (c) => { scheibe(c, b.x, y1, 17 * k, dz(FEUER[1], 0.5)); scheibe(c, b.x, y1, 10 * k, FEUER[0]); }, { z: 13 }); s.stern(b.x, y1, { r: 46, ramp: FEUER, d: 220 });
      s.burst(b.x, y1, { n: 90, ramp: FEUER, v: [60, 300], s: [1, 4] }); s.shock(b.x, b.foot, { r: 78, ramp: FEUER, th: 11, d: 620 }); s.shock(b.x, b.foot, { r: 50, ramp: WEISS, th: 5, d: 420, ab: 60 }); s.rauch(b.x, b.foot, { n: 9, ab: 160 });
      for (let i = 0; i < 90; i++) s.teil({ x: b.x + rr(-20, 20) * k, y: b.foot + rr(-3, 3), vx: rr(-12, 12), vy: -rr(50, 150) * k, dr: 0.8, ramp: FEUER, L: rr(250, 620), s: ri(1, 5), ab: rr(0, 700) });
    });
    s.ton(0, 'elem_fire', 0.8, 1.2); s.ton(0, 'elem_wind', 0.6, 1.3); s.ton(LOOP - 40, 'elem_fire', 0.6, 1.5); s.ton(LOOP - 40, 'orbital_laser', 0.35, 1.5);
    s.ton(F - 10, 'heavy_impact', 0.9, 0.8); s.ton(F, 'attack_ram', 0.6, 0.8); s.ton(F + 60, 'burn', 0.6, 0.9); s.ruck(F, 480, 5);
    return s.los();
  });

  // ── Alices Puppenlaser ──
  /** Augen der mittleren Puppe im gerade gezeigten Bild von Alices Figur (reines Rot #c80000), in Zellen; ohne Figur (ausgeblendet, Effekt eines anderen Helden) `null`. */
  function puppenaugen(s, zone) {
    const platz = zone._ppFigurPlatz, cv = platz && platz.isConnected && platz.querySelector('.hero-idle-canvas'); if (!cv || !cv.width) return null;
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, P = [], q = cv.getBoundingClientRect(), an = s.anker.getBoundingClientRect(); if (!q.width) return null;
    for (let i = 0; i < d.length; i += 4) if (d[i] === 209 && !d[i + 1] && !d[i + 2] && d[i + 3] > 200) P.push([(i / 4) % cv.width, Math.floor(i / 4 / cv.width)]);
    if (P.length < 2) return null; const m = P.reduce((u, p) => u + p[0], 0) / P.length, mitte = (L) => { const x = L.reduce((u, p) => u + p[0], 0) / L.length, y = L.reduce((u, p) => u + p[1], 0) / L.length; return [(q.left - an.left + s.a0.left + (x + 0.5) / cv.width * q.width) / s.S, (q.top - an.top + s.a0.top + (y + 0.5) / cv.height * q.height) / s.S]; };
    const l = P.filter((p) => p[0] < m), r = P.filter((p) => p[0] >= m); return l.length && r.length ? [mitte(l), mitte(r)] : null;
  }
  root.ppFx139Puppenlaser = sicher((o) => {
    if (!o.quelleEl || !o.zielEl) return false;
    const AB = T.LADEN_MS, DAUER = 1100, s = root.ppFilmBuehne(o.quelleEl, AB + DAUER + 700); if (!s) return false;
    const a = s.ort(o.quelleEl), b = s.ort(o.zielEl), k = s.k, y1 = b.mitte - 2, H = (o.helferEls || []).filter(Boolean).slice(0, 12).map((el) => s.ort(el));
    let A = null, gelesen = -1e9; const augen = (t) => { if (t - gelesen >= 60) { gelesen = t; let n = null; try { n = puppenaugen(s, o.quelleEl); } catch (e) { /* Bild nicht lesbar */ } A = n || A || [[a.x - 2, a.foot - 4 * k], [a.x + 2, a.foot - 4 * k]]; } return A; };
    const e0 = augen(0), px = (e0[0][0] + e0[1][0]) / 2, py = (e0[0][1] + e0[1][1]) / 2;
    // 1. Die Creatures schicken ihre Kraft an Fäden zu Alice
    s.kreis(a.x, a.foot, { r: 36, d: AB + DAUER, ramp: BLUT, n: 6, sp: 2 });
    H.forEach((h, i) => {
      const ab = i * 40, ph = rr(0, 6); s.burst(h.x, h.mitte, { n: 10, ramp: FADEN, auf: 40, v: [20, 80], ab }); s.shock(h.x, h.foot, { r: 22, ramp: FADEN, th: 4, d: 320, ab });
      s.fx(620, (c, p, t) => {
        const e = aus(k01(t / 180)), n = 12, da = p > 0.8 ? (1 - p) / 0.2 : 1; let ox = h.x, oy = h.mitte;
        for (let j = 1; j <= n; j++) { const u = j / n * e, x = lerp(h.x, a.x, u), y = lerp(h.mitte, a.mitte, u) + Math.sin(u * Math.PI) * (6 + 3 * Math.sin(t / 110 + ph)) * k; linie(c, ox, oy, x, y, 2, dz(FADEN[4], da)); linie(c, ox, oy, x, y, 1, dz(FADEN[2], da)); ox = x; oy = y; }
        if (t > 150) for (let j = 0; j < 2; j++) { const u = ((t + j * 170) % 340) / 340, x = lerp(h.x, a.x, u), y = lerp(h.mitte, a.mitte, u) + Math.sin(u * Math.PI) * 7 * k; scheibe(c, x, y, 2 * k, BLUT[2]); scheibe(c, x, y, 1, BLUT[0]); }
      }, { ab, z: 10 });
      if (i < 6) s.ton(ab, 'pull_note', 0.4, [1, 1.12, 1.26, 1.33, 1.5, 1.68][i]);
    });
    // 2. Übergang: Alices Kraft fließt in die Puppe, deren Augen glühen auf
    for (let i = 0; i < 40; i++) { const x = a.x + rr(-9, 9) * k, y = a.mitte + rr(-8, 4) * k; s.teil({ x, y, x0: x, y0: y, nach: [px + rr(-1, 1), py + 2], ph: rr(0, 6), sw: 7 * k, ramp: [BLUT[2], BLUT[1], GOLD[2], BLUT[0]], L: rr(220, 380), s: 1, ab: rr(280, 520) }); }
    s.fx(AB + DAUER - 480, (c, p, t) => {
      const g = k01(t / 300), j = Math.floor(t / 60) & 1, E = augen(480 + t), w = 2 + 4 * g + j;
      E.forEach(([x, y], i) => { for (let r = 5; r >= 2; r--) if ((r + j) & 1) ring(c, x, y, r * 0.8 * g * Math.max(0.7, k), 1, dz(BLUT[r > 3 ? 3 : 2], 0.45 * g)); kasten(c, i ? x : x - w, y - 0.5, w, 1, dz(BLUT[1], 0.75 * g)); kasten(c, x - 0.5, y - 0.5, 1, 1, g > 0.5 && j ? BLUT[0] : BLUT[1]); });
    }, { ab: 480, z: 13 });
    s.ton(260, 'pull_swell', 0.45, 1.6); s.ton(500, 'ping', 0.7, 0.6);
    // 3. Zwei dünne Strahlen aus den beiden Augen; sie folgen der atmenden Puppe
    let letzt = -1;
    s.fx(DAUER, (c, p, t) => {
      const g = k01(t / (T.LASER_MS - AB)), n = p < 0.85 ? 1 : 1 - (p - 0.85) / 0.15, E = augen(AB + t), mx = (E[0][0] + E[1][0]) / 2, my = (E[0][1] + E[1][1]) / 2, l = Math.hypot(b.x - mx, y1 - my) || 1, nx = -(y1 - my) / l, ny = (b.x - mx) / l;
      E.forEach(([x, y], i) => {
        const v = (x - mx) * nx + (y - my) * ny >= 0 ? 1 : -1, w = (4.5 + Math.sin(t / 70 + i * 3)) * Math.max(0.7, k), X1 = b.x + nx * v * w, Y1 = y1 + ny * v * w, X = lerp(x, X1, g), Y = lerp(y, Y1, g);
        linie(c, x, y, X, Y, 2, n > 0.4 ? BLUT[2] : BLUT[3]); linie(c, x, y, X, Y, 1, Math.floor(t / 40) % 5 ? BLUT[0] : BLUT[1]);
        if (g >= 1) { scheibe(c, X1, Y1, (2.5 + (Math.floor(t / 50) & 1)) * Math.max(0.7, k), dz(BLUT[2], 0.7 * n)); scheibe(c, X1, Y1, 1, BLUT[0]); }
      });
      const q = Math.floor(t / 60); if (g >= 1 && q !== letzt && p < 0.9) { letzt = q; for (let i = 0; i < 5; i++) { const w = rr(-2.8, -0.3), v = rr(40, 150) * k; s.teil({ x: b.x + rr(-3, 3), y: y1, vx: Math.cos(w) * v, vy: Math.sin(w) * v, g: 220 * k, dr: 1.2, ramp: i & 1 ? FEUER : BLUT, L: rr(250, 600), s: ri(1, 2) }); } }
    }, { ab: AB, z: 12 });
    s.shock(b.x, b.foot, { r: 42, ramp: BLUT, th: 5, ab: T.LASER_MS, d: 500 }); s.rauch(b.x, b.foot, { n: 5, ab: AB + DAUER - 250 });
    s.ton(AB, 'laser', 0.8, 1.15); s.ton(AB, 'orbital_laser', 0.3, 1.7); s.ton(T.LASER_MS, 'burn', 0.45, 1.3); s.ruck(T.LASER_MS, 600, 1.6);
    return s.los();
  });

  // ── Rain of Arrows ──
  const PFEIL_FARBEN = [WIESE, GOLD, WASSER, FEUER, FADEN], NEIGE = 0.27; let pfeile = null, salve = null;
  /** Pfeil (Spitze rechts unten) je Farbe und Länge als fertiges Bildchen: im Regen stehen über hundert davon gleichzeitig. */
  function pfeilBild(f, l) {
    pfeile = pfeile || {}; const n = f * 100 + l; if (pfeile[n]) return pfeile[n];
    const r = PFEIL_FARBEN[f], q = Math.round(l * NEIGE), c = document.createElement('canvas'); c.width = q + 5; c.height = l + 3; const g = c.getContext('2d'), x1 = q + 2, y1 = l;
    linie(g, x1 - q, y1 - l + 1, x1, y1, 2, r[4]); linie(g, x1 - q, y1 - l + 1, x1, y1, 1, r[1]); kasten(g, x1 - q - 2, y1 - l, 5, 2, r[2]); kasten(g, x1 - 1, y1 - 1, 3, 3, WEISS[0]);
    return (pfeile[n] = { c, x: x1, y: y1 });
  }
  root.ppFx139Pfeil = sicher((o) => {
    if (!o.zoneEl) return false;
    if (salve) { salve.els.push(o.zoneEl); return true; }
    const s = root.ppFilmBuehne(o.zoneEl, 3000); if (!s) return false;
    salve = { els: [o.zoneEl] }; setTimeout(() => { const els = salve.els; salve = null; try { regnen(s, els); } catch (e) { s.weg(); } }, 30); return true;
  });
  function regnen(s, els) {
    const Z = [...new Set(els)].map((el) => s.ort(el)).filter((z) => z.w > 0), k = s.k, dicht = 1500, je = Z.length === 1 ? 90 : Math.max(12, Math.round(60 / Math.sqrt(Z.length))), rand = 55 * k, min = (f) => Math.min(...Z.map(f)), max = (f) => Math.max(...Z.map(f));
    const x0 = min((z) => z.x) - rand, x1 = max((z) => z.x) + rand, y0 = min((z) => z.mitte) - 14 * k, y1 = max((z) => z.foot) + 16 * k, A = [];
    const neu = (x, y, t) => A.push({ x, y, t, f: rr(170, 250), an: false, b: pfeilBild(ri(0, 4), Math.max(6, Math.round(rr(11, 17) * k))), ramp: PFEIL_FARBEN[ri(0, 4)] });
    for (const z of Z) for (let i = 0; i < je; i++) neu(z.x + rr(-0.34, 0.34) * z.w, z.foot - rr(0, 18) * k, rr(0, dicht));
    const streu = Math.round(Math.min(150, 50 + (x1 - x0) * (y1 - y0) / 260)); for (let i = 0; i < streu; i++) neu(rr(x0, x1), rr(y0, y1), rr(0, dicht));
    A.sort((p, q) => p.y - q.y);
    s.fx(dicht + 1000, (c, p, t) => {
      for (const a of A) {
        const u = (t - a.t) / a.f, steht = t - a.t - a.f; if (u < 0 || steht > 750 || (steht > 450 && (Math.floor(t / 66) & 1))) continue;
        const e = Math.min(1, u), y = a.y - (1 - e) * 260 * k, x = a.x - (1 - e) * 260 * k * NEIGE; if (u >= 1 && !a.an) { a.an = true; s.burst(a.x, a.y, { n: 4, ramp: a.ramp, v: [25, 110], auf: 35, s: [1, 2], L: [180, 420] }); }
        c.drawImage(a.b.c, Math.round(x) - a.b.x, Math.round(y) - a.b.y); if (u < 1) linie(c, x - 34 * k * NEIGE, y - 34 * k, x - 17 * k * NEIGE, y - 17 * k, 1, dz(a.ramp[2], 0.5));
      }
    }, { z: 11 });
    Z.forEach((z, j) => { for (let i = 0; i < 4; i++) s.shock(z.x + rr(-8, 8) * k, z.foot, { r: 30, ramp: GOLD, th: 4, d: 380, ab: 260 + i * 330 + j * 45 }); });
    s.ton(0, 'elem_wind', 0.6, 0.8); s.ton(120, 'weather_hail', 0.55, 1); for (let i = 0; i < 9; i++) { s.ton(i * 150, 'projectile', 0.3, rr(1.2, 1.7)); if (i % 2) s.ton(i * 150 + 90, 'damage', 0.22, 1.4); } s.ruck(220, 1300, 2);
    s.los();
  }
})(window);
