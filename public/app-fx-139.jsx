// ═════════════════════════════════════════════════════════════════
//  app-fx-139 — Victory Phoenix Cannon, Phoenix Tackle, Alices Puppenlaser und Rain of Arrows: ihre Animationen aus dem Werbefilm im Spiel (Spielgestalter 24.12.2026)   (Pixelart auf der Film-Bühne, app-fx-136)
//
//  `ppFx139Phoenix({ quelleEl, zielEl })`            Ereignis `play_phoenix_cannon` { from, to }: der Phönix steigt auf, dreht eine Schleife und stößt aufs Ziel; seine ganze Bahn brennt nach. Einschlag nach PHOENIX_MS.
//  `ppFx139Tackle({ quelleEl, zielEl, dur, halt, stufe })`  `play_ram_animation` mit `trailType: 'phoenix'` (Phoenix Tackle): der Held verbrennt zum Phönix, holt Schwung und stürzt in einer durchgehenden Kurve ins Ziel (Aufprall bei
//                                                    45 % der Dauer, `rammeBisKontakt`); dort steht er wieder als Figur, wartet `halt` ms (Rückstoß) und läuft heim. `stufe` 1–3 (Destruction Magic) = Größe des Vogels und Wucht des Einschlags (`WUCHT`).
//  `ppFx139Muster({ helferEls })`                    Ereignis `play_arrow_muster` { helfer }: jede zählende Creature leuchtet auf und schickt ihre Pfeile in den Himmel (Rain of Arrows, vor dem Regen); dauert MUSTER_MS + MUSTER_TAKT je weiterer Creature.
//  `ppFx139Vogel(haltung, richtung, g, art)`         der Phönix als fertiges Bildchen (auch für das Film-Werkzeug): Haltung auf | mitte | ab | stoss, Richtung 0–31 (0 = nach oben), g = Zellen je Urbild-Pixel, art '' | 'geist' (Nachbild im Schachbrett).
//  `ppFx139Puppenlaser({ quelleEl, zielEl, helferEls })`  Ereignis `play_puppet_laser` { from, to, helfer }: jede zählende Creature schickt Alice ihre Kraft am Faden, die fließt in die mittlere Puppe ihrer Figur,
//                                                    deren Augen glühen auf und schießen zwei dünne Strahlen. Einschlag nach LASER_MS (ab LADEN_MS laufen die Strahlen).
//  `ppFx139Eisblitz({ quelleEl, zielEl, dur })`      `play_projectile_animation` mit `projectileClass: 'projectile-ice-bolt'` (Icebolt): ein gezackter Blitz aus Eis, vorn spitz, schießt in `dur` ms ins Ziel.
//  `ppFx139Pfeil({ zoneEl })`                        Zonen-Animation `arrow_rain`: alle Ziele desselben Schlags (Ereignisse im selben Augenblick) teilen sich EINEN dichten Pfeilregen; der Schaden fällt nach PFEIL_MS.
//  Jede Funktion meldet `false`, wenn sie nicht laufen kann (Animationen aus, Retro, reduzierte Bewegung, Zone fehlt); dann spielt app-board die bisherigen Bilder zum selben Zeitpunkt.
//  Die Wartezeiten stehen auch in den Kartenskripten (victory-phoenix-cannon, alice-the-puppeteer-girl, rain-of-arrows); `test/film-animationen.test.js` vergleicht sie.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const T = { PHOENIX_MS: 860, LADEN_MS: 850, LASER_MS: 960, PFEIL_MS: 800, MUSTER_MS: 420, MUSTER_TAKT: 80, MUSTER_MAX: 9 };
  root.PP_FX139 = T;
  if (!root.ppFilmStift) return;
  const { RAMPE, dz, kasten, scheibe, ring, linie, lerp, rr, ri, k01, aus, ueber } = root.ppFilmStift;
  const { feuer: FEUER, blut: BLUT, gold: GOLD, wasser: WASSER, weiss: WEISS } = RAMPE;
  const WIESE = ['#ffffff', '#b3f9b8', '#66ff71', '#00cc50', '#167927', '#1a4128'], FADEN = ['#ffffff', '#d6b3f9', '#b866ff', '#751ff9', '#50008c', '#1a0a3a'];
  const sicher = (fn) => function (o) { try { return !!fn(o || {}); } catch (e) { return false; } };
  const W2 = Math.PI * 2;

  // ── Phönix ──
  // Vier Haltungen als linke Hälfte (rechte Spalte = Körpermitte, gespiegelt); auf dem Weg zum Bild zweimal mit Scale2x verfeinert, damit der große Vogel Hero-Pixel hat statt Klötze.
  const VOGEL = {
    auf: ['....r......', '...rok.....', '..roogk....', '.roogggk..y', 'roogyyggkky', 'kkogyyyyggg', '..kkoggyyyw', '....kkogyyw', '......kogyy', '.......kogy', '........kog', '.......ko.g', '......ko..g', '..........g', '...........', '...........', '...........'],
    mitte: ['...........', '...........', '..........y', '.........ky', 'r....kkkggg', 'rokkkogyyyw', 'roogggyyyyw', '.kroogyyyyw', '...kroogyyy', '.....kkogyy', '.......kogy', '........kog', '.......ko.g', '......ko..g', '..........g', '...........', '...........'],
    ab: ['...........', '...........', '..........y', '.........ky', '....kkkkggg', '..kkogyyyyw', '.kogyyyyyyw', 'rooggkkogyy', 'rogk...kogy', 'rok.....kog', 'r......ko.g', '......ko..g', '..........g', '...........', '...........', '...........', '...........'],
    stoss: ['..........y', '.........ky', '.........gy', '........kgw', '.......kogw', '......kogyw', '.....kogyyw', '....kogyyyw', '...koggygyy', '..koggkkogy', '..kogk.kogy', '.kogk...kog', '.kok....kog', '.rk....ko.g', '.r.....k..g', '......o...g', '..........g'],
  }, VOGEL_FARBE = { k: FEUER[6], r: FEUER[5], o: FEUER[4], g: FEUER[3], y: FEUER[2], w: FEUER[0] }, SCHLAG = ['auf', 'mitte', 'ab', 'mitte'], RICHTUNGEN = 32;
  const fein = {}, voegel = {};
  function scale2x(g) {
    const h = g.length, w = g[0].length, P = (x, y) => (x >= 0 && x < w && y >= 0 && y < h ? g[y][x] : '.'), o = Array.from({ length: 2 * h }, () => new Array(2 * w));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = g[y][x], a = P(x, y - 1), b = P(x + 1, y), c = P(x - 1, y), d = P(x, y + 1); o[2 * y][2 * x] = c === a && c !== d && a !== b ? a : p; o[2 * y][2 * x + 1] = a === b && a !== c && b !== d ? b : p; o[2 * y + 1][2 * x] = d === c && d !== b && c !== a ? c : p; o[2 * y + 1][2 * x + 1] = b === d && b !== a && d !== c ? d : p; }
    return o;
  }
  /** Der Vogel in einer von 32 Flugrichtungen, einmal gerechnet: jede Zelle holt sich ihre Farbe aus dem Urbild, das Raster bleibt also ganz (keine gedrehten Pixel). Mitte des Bildchens = Körpermitte. */
  function vogel(haltung, richtung, g, art) {
    const G = Math.max(0.5, Math.round(g * 8) / 8), n = ((Math.round(richtung) % RICHTUNGEN) + RICHTUNGEN) % RICHTUNGEN, name = haltung + n + '|' + G + (art || ''); if (voegel[name]) return voegel[name];
    const U = fein[haltung] || (fein[haltung] = scale2x(scale2x(VOGEL[haltung].map((z) => [...z, ...[...z].reverse()])))), B = 22, H = VOGEL[haltung].length, w = n / RICHTUNGEN * W2, ca = Math.cos(w), sa = Math.sin(w), D = Math.ceil(Math.hypot(B, H) * G) | 1, c = document.createElement('canvas'); c.width = c.height = D; const k = c.getContext('2d');
    for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) { if (art && ((x + y) & 1)) continue; const X = (x + 0.5 - D / 2) / G, Y = (y + 0.5 - D / 2) / G, z = U[Math.floor((-X * sa + Y * ca + 7.5) * 4)], f = z && VOGEL_FARBE[z[Math.floor((X * ca + Y * sa + B / 2) * 4)]]; if (f) { k.fillStyle = art ? FEUER[4] : f; k.fillRect(x, y, 1, 1); } }
    return (voegel[name] = c);
  }
  root.ppFx139Vogel = vogel;
  const kurs = (x0, y0, x1, y1) => (Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2) / W2 * RICHTUNGEN;
  root.ppFx139Phoenix = sicher((o) => {
    if (!o.quelleEl || !o.zielEl) return false;
    const F = T.PHOENIX_MS, LOOP = 560, STOSS = F - LOOP, s = root.ppFilmBuehne(o.zielEl, F + 1500); if (!s) return false;
    const a = s.ort(o.quelleEl), b = s.ort(o.zielEl), k = s.k, y1 = b.mitte - 2, r = Math.max(16, 40 * k), rx = r * 1.35, m = b.x >= a.x ? 1 : -1;
    // Schleife über dem Wirker; ist dort kein Platz (obere Reihe), darunter
    const v = a.mitte - 12 * k - 2 * r > 8 ? 1 : -1, cx = Math.max(rx + 6, Math.min(s.W - rx - 6, a.x)), cy = a.mitte - v * (12 * k + r), g = Math.max(1, 2 * k);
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
      const [x, y] = bahn(t), [x0, y0] = bahn(Math.max(0, t - 16)), B = vogel(t > LOOP - 60 ? 'stoss' : SCHLAG[Math.floor(t / 60) & 3], t < 16 ? 0 : kurs(x0, y0, x, y), g);
      c.drawImage(B, Math.round(x - B.width / 2), Math.round(y - B.height / 2));
    }, { z: 12 });
    s.um(F, () => {
      s.fx(60, (c) => { scheibe(c, b.x, y1, 17 * k, dz(FEUER[1], 0.5)); scheibe(c, b.x, y1, 10 * k, FEUER[0]); }, { z: 13 }); s.stern(b.x, y1, { r: 46, ramp: FEUER, d: 220 });
      s.burst(b.x, y1, { n: 90, ramp: FEUER, v: [60, 300], s: [1, 4] }); s.shock(b.x, b.foot, { r: 78, ramp: FEUER, th: 11, d: 620 }); s.shock(b.x, b.foot, { r: 50, ramp: WEISS, th: 5, d: 420, ab: 60 }); s.rauch(b.x, b.foot, { n: 9, ab: 160 });
      for (let i = 0; i < 90; i++) s.teil({ x: b.x + rr(-20, 20) * k, y: b.foot + rr(-3, 3), vx: rr(-12, 12), vy: -rr(50, 150) * k, dr: 0.8, ramp: FEUER, L: rr(250, 620), s: ri(1, 5), ab: rr(0, 700) });
    });
    s.ton(0, 'phoenix_cry', 0.75, 1); s.ton(0, 'elem_fire', 0.6, 1.2); s.ton(0, 'elem_wind', 0.5, 1.3); s.ton(LOOP - 40, 'elem_fire', 0.5, 1.5); s.ton(LOOP - 40, 'orbital_laser', 0.3, 1.5);
    s.ton(F - 10, 'explosion_big', 0.95, 1); s.ton(F - 10, 'heavy_impact', 0.7, 0.8); s.ton(F + 60, 'burn', 0.5, 0.9); s.ruck(F, 560, 7);
    return s.los();
  });

  // ── Icebolt: ein Blitz aus Eis ──
  root.ppFx139Eisblitz = sicher((o) => {
    if (!o.quelleEl || !o.zielEl) return false;
    const DUR = o.dur || 300, s = root.ppFilmBuehne(o.zielEl, DUR + 700); if (!s) return false;
    const a = s.ort(o.quelleEl), b = s.ort(o.zielEl), k = s.k, L = Math.max(26, 52 * k), y0 = a.mitte, y1 = b.mitte, w = Math.atan2(y1 - y0, b.x - a.x), ca = Math.cos(w), sa = Math.sin(w), R = Math.ceil(L) + 4;
    // u = Abstand von der Spitze: der Leib wird nach hinten breiter, läuft am Ende aus und ist überall gezackt (zwei Bilder im Wechsel, damit er zuckt)
    const zack = (u, n) => { const q = u / (8 * k) + n * 0.5, f = q - Math.floor(q); return ((Math.floor(q) & 1 ? 1 - f : f) - 0.5) * Math.min(7 * k, u * 0.22); }, dick = (u) => (u < L * 0.62 ? 0.4 + u * 0.125 : (0.4 + L * 0.0775) * (1 - (u - L * 0.62) / (L * 0.38)));
    s.fx(DUR, (c, p, t) => {
      const e = p * 0.75 + p * p * 0.25, X = lerp(a.x, b.x, e), Y = lerp(y0, y1, e), n = Math.floor(t / 45) & 1, weg = Math.min(L, Math.hypot(X - a.x, Y - y0) + 6 * k);
      for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
        const u = -(x * ca + y * sa); if (u < 0 || u > weg) continue;
        const d = Math.abs(y * ca - x * sa - zack(u, n)), h = dick(u); if (d > h + 1.1) continue;
        c.fillStyle = d > h ? WASSER[4] : d > h * 0.62 ? WASSER[2] : d > h * 0.3 ? WASSER[1] : WASSER[0]; c.fillRect(Math.round(X) + x, Math.round(Y) + y, 1, 1);
      }
      for (let i = 0; i < 5; i++) { const u = rr(5, L), v = rr(-5, 5) * k; s.teil({ x: X - ca * u - sa * v, y: Y - sa * u + ca * v, vx: (-ca * rr(10, 60) + rr(-18, 18)) * k, vy: (-sa * rr(10, 60) + rr(-20, 14)) * k, g: 60, dr: 1.6, ramp: WASSER, L: rr(160, 380), s: ri(1, 2) }); }
    }, { z: 12 });
    s.stern(a.x, y0, { r: 22, ramp: WASSER, d: 110 }); s.stern(b.x, y1, { r: 34, ramp: WASSER, d: 150, ab: DUR }); s.burst(b.x, y1, { n: 34, ramp: WASSER, v: [50, 210], s: [1, 3], ab: DUR });
    s.ton(0, 'projectile', 0.6, 1.5); s.ton(0, 'elem_ice', 0.4, 1.5); s.ruck(DUR, 180, 3);   // den Einschlag selbst vertont die Eishülle (`ice_encase`)
    return s.los();
  });

  // ── Phoenix Tackle: der Held wird selbst zum Phönix ──
  /** Wucht je Destruction-Magic-Stufe: g = Zellen je Vogel-Pixel, dann alles, was beim Einschlag wächst. Stufe 1 klatscht nur, Stufe 3 reißt das Brett mit. */
  const WUCHT = [
    { g: 1.6, stern: 26, funken: 34, v: 170, ring: 40, dick: 5, rauch: 3, glut: 14, ruck: [260, 2], boom: [0.38, 1.45], schrei: [0.55, 1.15], dicht: 4 },
    { g: 2.1, stern: 48, funken: 90, v: 280, ring: 76, dick: 10, rauch: 8, glut: 60, ruck: [520, 6], boom: [0.72, 1.12], schrei: [0.7, 1], dicht: 5 },
    { g: 2.7, stern: 86, funken: 190, v: 420, ring: 128, dick: 17, rauch: 16, glut: 150, ruck: [950, 13], boom: [1, 0.86], schrei: [0.9, 0.88], dicht: 6 },
  ];
  root.ppFx139Tackle = sicher((o) => {
    if (!o.quelleEl || !o.zielEl) return false;
    const DUR = o.dur || 2000, AUF = DUR * 0.45, WANDEL = 260, HALT = o.halt || 0, st = Math.max(1, Math.min(3, o.stufe || 1)), Q = WUCHT[st - 1], s = root.ppFilmBuehne(o.zielEl, Math.max(DUR, AUF + 1900)); if (!s) return false;
    const a = s.ort(o.quelleEl), b = s.ort(o.zielEl), k = s.k, y0 = a.mitte - 3 * k, y1 = b.mitte - 2 * k, g = Math.max(1, Q.g * k), glut = FEUER.slice(1);
    // Umriss des Helden (Zellen) für die Verwandlung, bevor die Fahrt ihn anfasst
    const pl = o.quelleEl._ppFigurPlatz, cv = pl && pl.isConnected && pl.querySelector('canvas.hero-idle-canvas'), P = [];
    if (cv && cv.width) { try { const q = cv.getBoundingClientRect(), w = Math.max(1, Math.round(q.width / s.S)), h = Math.max(1, Math.round(q.height / s.S)), m = document.createElement('canvas'); m.width = w; m.height = h; const x = m.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.drawImage(cv, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, X = Math.round(q.left / s.S), Y = Math.round(q.top / s.S); for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 120) P.push([X + i % w, Y + Math.floor(i / w), Math.floor(i / w) / h, Math.random()]); } catch (e) { /* Bild nicht lesbar: nur Flammen */ } }
    const fig = root.ppFx27Figur ? root.ppFx27Figur(o.quelleEl, o.zielEl, { art: 'jet' }) : null;
    // Bahn: Schwung holen (hoch und vom Ziel weg), dann EINE Kurve ins Ziel, immer schneller
    const dx = b.x - a.x, dy = y1 - y0, l = Math.hypot(dx, dy), nah = l < 12, ux = nah ? 0 : dx / l, uy = nah ? 0 : dy / l, seite = (Math.abs(dx) < 30 * k ? 1 : -Math.sign(dx)), weit = Math.min(1, 0.5 + l / 200) * k, hoch = Math.min(46 * weit, Math.max(10, y0 - 14 * k));
    const c1 = nah ? [a.x - 46 * k, y0 - 56 * k] : [a.x - ux * 34 * weit + seite * 26 * weit, y0 - uy * 20 * weit - hoch], c2 = nah ? [a.x + 46 * k, y0 - 56 * k] : [b.x - ux * Math.min(80 * k, l * 0.5) + seite * 20 * weit, y1 - uy * Math.min(80 * k, l * 0.5) - 8 * k];
    const bahn = (t) => { const u = k01((t - WANDEL + 40) / (AUF - WANDEL + 40)), e = 0.3 * u + 0.7 * u * u * u, f = 1 - e; return [f * f * f * a.x + 3 * f * f * e * c1[0] + 3 * f * e * e * c2[0] + e * e * e * b.x, f * f * f * y0 + 3 * f * f * e * c1[1] + 3 * f * e * e * c2[1] + e * e * e * y1]; };
    const wuchs = (t) => g * Math.min(1, 0.45 + 0.55 * ueber(k01((t - WANDEL + 40) / 170))), malen = (c, t, art) => { const [x, y] = bahn(t), [xa, ya] = bahn(t - 20), B = vogel(t > WANDEL + (AUF - WANDEL) * 0.52 ? 'stoss' : SCHLAG[Math.floor(t / 55) & 3], t < WANDEL + 20 ? 0 : kurs(xa, ya, x, y), wuchs(t), art); c.drawImage(B, Math.round(x - B.width / 2), Math.round(y - B.height / 2)); };
    // 1. Verwandlung: die Figur glüht auf und verbrennt von den Füßen her
    s.ladung(a.x, y0, { n: 26 + 14 * st, d: WANDEL, r: 46, ramp: FEUER, sw: 12 });
    s.fx(WANDEL, (c, p, t) => { const hell = Math.floor(t / 34) & 1; for (const [x, y, v, z] of P) { const u = p * 1.9 - (1 - v) * 0.9; if (u * 1.3 < z * 0.6) continue; const f = FEUER[u > 0.85 ? (hell ? 0 : 1) : u > 0.45 ? 2 : z > 0.5 ? 3 : 4], h = Math.round(Math.max(0, u - 0.3) * z * 7); c.fillStyle = f; c.fillRect(x, y - h, 1, 1 + (z > 0.7 ? 1 : 0)); } }, { z: 11 });
    for (let i = 0; i < 40 + 20 * st; i++) s.teil({ x: a.x + rr(-10, 10) * k, y: a.foot + rr(-3, 2), vx: rr(-10, 10), vy: -rr(50, 150) * k, dr: 0.8, ramp: FEUER, L: rr(200, 480), s: ri(1, 3), ab: rr(0, WANDEL) });
    s.stern(a.x, y0, { r: 24 + 8 * st, ramp: FEUER, d: 170, ab: WANDEL - 50 }); s.shock(a.x, a.foot, { r: 34 + 12 * st, ramp: FEUER, th: 4 + 2 * st, ab: WANDEL - 40, d: 480 }); s.burst(a.x, y0, { n: 20 + 16 * st, ramp: FEUER, v: [40, 170], auf: 40, ab: WANDEL - 40 });
    // 2. Flug: Feuerschweif auf der ganzen Bahn, zwei Nachbilder, der Vogel
    let vor = WANDEL - 40;
    s.fx(AUF - WANDEL + 40, (c, p, t0) => {
      const t = t0 + WANDEL - 40; for (let q = vor; q <= t; q += 7) { const [x, y] = bahn(q), b0 = 3 + 1.6 * g; for (let i = 0; i < Q.dicht; i++) { const kurz = i < 3; s.teil({ x: x + rr(-b0, b0), y: y + rr(-b0, b0) * 0.8, vx: rr(-20, 20) * k, vy: rr(-46, 8) * k, g: -14, dr: 1.4, ramp: i ? glut : FEUER, L: kurz ? rr(160, 380) : rr(420, 900), s: kurz ? ri(2, 3 + st) : ri(1, 3) }); } } vor = t + 1;
      if (t > WANDEL + 60) { malen(c, t - 90, 'geist'); malen(c, t - 48, 'geist'); }
    }, { ab: WANDEL - 40, z: 5 });
    s.fx(AUF - WANDEL + 40, (c, p, t) => malen(c, t + WANDEL - 40), { ab: WANDEL - 40, z: 12 });
    // 3. Einschlag
    s.um(AUF, () => {
      const y = y1, ab3 = st === 3; s.stern(b.x, y, { r: Q.stern, ramp: FEUER, d: 150 + 50 * st }); s.fx(70, (c) => { scheibe(c, b.x, y, (12 + 9 * st) * k, dz(FEUER[1], 0.5)); scheibe(c, b.x, y, (6 + 6 * st) * k, FEUER[0]); }, { z: 13 });
      s.burst(b.x, y, { n: Q.funken, ramp: FEUER, v: [40, Q.v], s: [1, 2 + st], L: [250, 500 + 170 * st] }); s.shock(b.x, b.foot, { r: Q.ring, ramp: FEUER, th: Q.dick, d: 380 + 130 * st }); s.rauch(b.x, b.foot, { n: Q.rauch, ab: 120, s: [2 + st, 4 + 2 * st] });
      if (st > 1) s.shock(b.x, b.foot, { r: Q.ring * 0.62, ramp: WEISS, th: Q.dick * 0.5, d: 420, ab: 60 });
      for (let i = 0; i < Q.glut; i++) s.teil({ x: b.x + rr(-9, 9) * k * (1 + st * 0.6), y: b.foot + rr(-3, 3), vx: rr(-12, 12), vy: -rr(40, 90 + 40 * st) * k, dr: 0.8, ramp: FEUER, L: rr(220, 420 + 100 * st), s: ri(1, 2 + st), ab: rr(0, 300 * st) });
      if (ab3) {   // die volle Ladung: Feuersäule, zweite Druckwelle, Trümmer
        s.fx(66, (c) => scheibe(c, b.x, y, 74 * k, dz(FEUER[1], 0.5)), { z: 12.5 }); s.saeule(b.x, b.foot, { w: 34, d: 760, ramp: FEUER, h: 300 }); s.shock(b.x, b.foot, { r: 190, ramp: FEUER, th: 12, d: 800, ab: 130 }); s.stern(b.x + rr(-16, 16) * k, y - 12 * k, { r: 52, ramp: FEUER, d: 200, ab: 150 }); s.burst(b.x, y, { n: 90, ramp: FEUER, v: [60, 340], s: [2, 5], ab: 150 });
        for (let i = 0; i < 46; i++) s.teil({ x: b.x + rr(-8, 8), y: b.foot, vx: rr(-190, 190) * k, vy: -rr(110, 330) * k, g: 520 * k, L: rr(600, 1200), s: ri(2, 4), ramp: RAMPE.stein.slice(2), fest: true, boden: b.foot + rr(0, 26) * k });
      }
    });
    // 4. Die Figur: unsichtbar, solange der Phönix fliegt; am Ziel steht sie im Feuer, danach geht es weich zurück
    const HEIM = AUF + 60 + HALT, WEG = Math.min(520, DUR - HEIM - 40), io = (u) => u * u * (3 - 2 * u); let zu = false;
    if (fig) {
      const t0 = performance.now(), raf = root.ppTaktRaf || root.requestAnimationFrame;
      const lauf = () => { const t = performance.now() - t0; if (fig.beendet) { zu = true; return; } if (!fig.lebt() || t >= HEIM + WEG + 40) { zu = true; fig.ende(); return; } fig.pose(t < WANDEL ? { p: 0 } : t < AUF + 60 ? { p: 1, versteckt: true } : t < HEIM ? { p: 1, wackeln: t < AUF + 200 ? (Math.floor(t / 34) & 1 ? 1 : -1) : 0 } : { p: 1 - io(k01((t - HEIM) / WEG)) }); raf(lauf); };
      lauf(); setTimeout(() => { try { fig.ende(); } catch (e) { /* schon frei */ } }, DUR + 400);
      s.fx(WEG, (c, p) => { if (zu) return; const e = 1 - io(p), x = lerp(a.x, b.x, e * fig.anteil), y = lerp(a.mitte, b.mitte, e * fig.anteil); for (let i = 0; i < 2 + st; i++) s.teil({ x: x + rr(-7, 7) * k, y: y + rr(-9, 7) * k, vx: rr(-14, 14), vy: -rr(8, 46) * k, g: -10, dr: 1, ramp: glut, L: rr(260, 620), s: ri(1, 3) }); }, { ab: HEIM, z: 3 });
      s.ton(HEIM, 'elem_wind', 0.35, 1.5); s.ton(HEIM + WEG, 'footstep', 0.7, 0.9);
    }
    s.ton(0, 'elem_fire', 0.7, 1.1); s.ton(WANDEL - 40, 'phoenix_cry', Q.schrei[0], Q.schrei[1]); s.ton(WANDEL, 'elem_wind', 0.5, 1.2); s.ton(AUF - 260, 'elem_fire', 0.5, 1.5);
    s.ton(AUF - 10, 'explosion_big', Q.boom[0], Q.boom[1]); s.ton(AUF - 10, 'attack_ram', 0.4 + 0.15 * st, 1.05 - 0.1 * st); if (st > 1) s.ton(AUF - 10, 'heavy_impact', 0.4 * st - 0.2, 0.95 - 0.1 * st); if (st > 2) { s.ton(AUF + 140, 'explosion_big', 0.5, 1.3); s.ton(AUF + 260, 'burn', 0.6, 0.8); } s.ruck(AUF, Q.ruck[0], Q.ruck[1]);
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
  root.ppFx139Muster = sicher((o) => {
    const Z = (o.helferEls || []).filter(Boolean); if (!Z.length) return false;
    const s = root.ppFilmBuehne(Z[0], T.MUSTER_MS + T.MUSTER_TAKT * T.MUSTER_MAX + 700); if (!s) return false; const k = s.k;
    Z.forEach((el, i) => {
      const z = s.ort(el), ab = Math.min(i, T.MUSTER_MAX - 1) * T.MUSTER_TAKT, r = PFEIL_FARBEN[i % 5];
      s.saeule(z.x, z.foot, { w: 9, d: 420, ramp: r, h: 240, ab }); s.shock(z.x, z.foot, { r: 28, ramp: r, th: 5, d: 380, ab }); s.burst(z.x, z.mitte, { n: 14, ramp: r, v: [30, 110], auf: 60, ab });
      for (let j = 0; j < 5; j++) { const x = z.x + rr(-7, 7) * k, v = rr(420, 620) * k, l = Math.round(rr(9, 14) * k), los = ab + rr(0, 160); s.fx(700, (c, p, t) => { const y = z.mitte - v * t / 1000; linie(c, x, y, x, y + l, 2, r[4]); linie(c, x, y, x, y + l, 1, r[1]); kasten(c, x - 1, y - 1, 3, 3, WEISS[0]); kasten(c, x - 2, y + l, 5, 2, r[2]); linie(c, x, y + l + 3, x, y + 2 * l, 1, dz(r[2], 0.5)); }, { ab: los, z: 11 }); }
      if (i < T.MUSTER_MAX) { s.ton(ab, 'projectile', 0.45, 1.1 + i * 0.06); s.ton(ab, 'pull_note', 0.4, [1, 1.12, 1.26, 1.33, 1.5, 1.68, 1.89, 2, 2.24][i]); }
    });
    return s.los();
  });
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
