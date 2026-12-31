// ═════════════════════════════════════════════════════════════════
//  app-fx-152 — Tiered Spells: neun Zauberbilder   (Pixelart auf der Film-Bühne, app-fx-136)
//
//  `ppTierFx(d, { zone, hand })`: Ereignis `play_tier_fx` (`_tier-shared.zeige`) mit `type`, `from`, `to[]` (Inferno: je `n` Schaden), `pl`, `total`.
//  Die Zeiten passen zu den Wartezeiten der Skripte (Wirkung bei rund 60 %); der Rest läuft aus.
//  Feuer-Reihe (Spark, Flare, Inferno) rot/orange, Heil-Reihe (Mend, Healing Touch, Revivification) grün/gold, Seuchen-Reihe (Virus, Sickness, Plague) LILA.
//
//  Gezeichnet wird Zelle für Zelle: Licht von oben links, Rampen mit 5–6 Tönen, dazwischen Bayer-Dithering, dunkler Umriss.
//  Nie skalieren — ein Bildpixel ist eine Zelle der Bühne (= Hero-Pixel); Größeres wird größer gezeichnet.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  // ── Rampen (hell → dunkel) ──
  const FEUER = ['#ffffff', '#f7f7ad', '#fad54a', '#ff9a1a', '#ff491a', '#c80000', '#5b0102'];
  const GOLD = ['#ffffff', '#f7f7ad', '#fad54a', '#f9ac20', '#be680e', '#5a3c14'];
  const GRUEN = ['#ffffff', '#e5fae7', '#b3f9b8', '#3ddc57', '#20ac37', '#1a4128'];
  const HAUT = ['#e5fae7', '#b3f9b8', '#75f091', '#4bcd7c', '#2ca058', '#29663f'];
  const LILA = ['#f1e5fa', '#d6b3f9', '#b278ed', '#9544d5', '#6618b4', '#47117e'];
  const NEBEL = ['#d6b3f9', '#b38ed7', '#8066b2', '#702db3', '#47117e', '#2b0b47'];
  const PEST = ['#9544d5', '#702db3', '#58238c', '#47117e', '#2b0b47', '#19062d'];
  const BLUT = ['#ff8566', '#ff1a1a', '#c80000', '#780000'];
  const FEDER = ['#ffffff', '#fff8e8', '#f9ecb3', '#ebdcc1', '#e0c085', '#b29466'];

  const stift = () => root.ppFilmStift;
  const klemm = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const schwelle = (x, y) => (B4[y & 3][x & 3] + 0.5) / 16;
  /** Ton aus der Rampe nach Licht 0..1; der Übergang zur nächsten Stufe ist gedithert. */
  const ton = (ramp, licht, x, y) => { const q = (1 - klemm(licht)) * (ramp.length - 1), i = Math.floor(q); return ramp[Math.min(ramp.length - 1, i + (q - i > schwelle(x, y) ? 1 : 0))]; };

  /** Sammelt einzelne Zellen je Farbe und malt sie in einem Rutsch (`p(farbe, x, y)`, dann `p.los()`). */
  function pinsel(c) {
    const je = new Map();
    const p = (f, x, y) => { let a = je.get(f); if (!a) je.set(f, a = []); a.push(x, y); };
    p.los = () => { for (const [f, a] of je) { c.fillStyle = f; for (let i = 0; i < a.length; i += 2) c.fillRect(a[i], a[i + 1], 1, 1); } je.clear(); };
    return p;
  }
  const LAGER = new Map();
  /** Einmal gemaltes Bild unter `schluessel`. */
  function bild(schluessel, w, h, malen) {
    let b = LAGER.get(schluessel); if (b) return b;
    b = document.createElement('canvas'); b.width = w; b.height = h; const c = b.getContext('2d'), p = pinsel(c); malen(p, c); p.los(); LAGER.set(schluessel, b); return b;
  }
  const stempel = (c, b, x, y) => c.drawImage(b, Math.round(x - b.width / 2), Math.round(y - b.height / 2));

  /** Schattierte Kugel; `glut` = leuchtet selbst (heller Kern statt Glanzlicht). */
  function kugelBild(r, ramp, rand, glut) {
    r = Math.max(1, Math.round(r));
    return bild('k' + r + ramp[0] + ramp[ramp.length - 1] + rand + !!glut, 2 * r + 3, 2 * r + 3, (p) => {
      const m = r + 1;
      for (let y = 0; y < 2 * r + 3; y++) for (let x = 0; x < 2 * r + 3; x++) {
        const dx = x - m, dy = y - m, q = Math.hypot(dx, dy);
        if (q > r + 0.4) { if (rand && q <= r + 1.35) p(rand, x, y); continue; }
        let licht;
        if (glut) licht = 1.12 - Math.hypot(dx + r * 0.2, dy + r * 0.25) / (r * 1.1);
        else { const nx = dx / (r + 0.5), ny = dy / (r + 0.5), nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); licht = 0.06 + 0.98 * Math.max(0, -0.55 * nx - 0.6 * ny + 0.58 * nz); }
        p(ton(ramp, licht, x, y), x, y);
      }
      if (!glut && r >= 3) p('#ffffff', m - Math.round(r * 0.4), m - Math.round(r * 0.45));
    });
  }
  const kugel = (c, x, y, r, ramp, rand, glut) => stempel(c, kugelBild(r, ramp, rand, glut), x, y);

  /** Schein, der nach außen ausdithert (`staerke` 0..1, `flach` < 1 = am Boden liegend). */
  function schein(c, x, y, r, c0, c1, staerke, flach) {
    const s = Math.round(klemm(staerke) * 8); r = Math.round(r); if (s <= 0 || r <= 1) return;
    const ry = Math.max(1, Math.round(r * (flach || 1)));
    stempel(c, bild('s' + r + ':' + ry + c0 + c1 + s, 2 * r + 1, 2 * ry + 1, (p) => {
      for (let y = 0; y <= 2 * ry; y++) for (let x = 0; x <= 2 * r; x++) {
        const d = Math.hypot((x - r) / r, (y - ry) / ry); if (d > 1) continue;
        const a = (1 - d) * 1.5 * s / 8; if (a > schwelle(x, y)) p(a > 0.72 ? c0 : c1, x, y);
      }
    }), x, y);
  }

  /** Nebel-/Wolkenballen: buckliger Rand, oben links hell, nach außen durchbrochen (`dichte` 0..1). */
  function wolke(c, x, y, r, ramp, dichte, v) {
    const s = Math.round(klemm(dichte) * 8); r = Math.round(r); if (s <= 0 || r <= 1) return;
    const ry = Math.max(2, Math.round(r * 0.68)); v &= 3;
    stempel(c, bild('w' + r + ramp[0] + ramp[ramp.length - 1] + s + v, 2 * r + 5, 2 * ry + 5, (p) => {
      for (let y = 0; y < 2 * ry + 5; y++) for (let x = 0; x < 2 * r + 5; x++) {
        const nx = (x - r - 2) / r, ny = (y - ry - 2) / ry, rand = 1 + 0.11 * Math.sin(Math.atan2(ny, nx) * 5 + v * 1.7), d = Math.hypot(nx, ny) / rand; if (d > 1) continue;
        const a = s / 8 * (d < 0.62 ? 1 : 1 - (d - 0.62) / 0.38 * 0.8); if (a <= schwelle(x + 1, y + 2)) continue;
        p(ton(ramp, 0.12 + 0.95 * Math.max(0, -0.45 * nx - 0.72 * ny + 0.5 * Math.sqrt(Math.max(0, 1 - d * d))), x, y), x, y);
      }
    }), x, y);
  }

  /** Schattierter Strang von A nach B (Faden, Schnitt, Strahl); `spitz` läuft an beiden Enden aus. */
  function strang(c, x0, y0, x1, y1, halb, ramp, rand, spitz) {
    const p = pinsel(c), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, l = Math.sqrt(l2); let nx = -dy / l, ny = dx / l; if (nx + ny > 0) { nx = -nx; ny = -ny; }
    const r = halb + 2;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
      const u = klemm(((x - x0) * dx + (y - y0) * dy) / l2), d = Math.hypot(x - x0 - dx * u, y - y0 - dy * u), h = spitz ? halb * (0.18 + 0.82 * Math.sin(Math.PI * u)) : halb;
      if (d > h + 1) continue;
      if (d > h) { if (rand) p(rand, x, y); continue; }
      p(ton(ramp, 0.05 + klemm(((x - x0) * nx + (y - y0) * ny) / (h || 1) * 0.5 + 0.5), x, y), x, y);
    }
    p.los();
  }

  /** Umriss-Zeichnung (`#` = Körper, `.` = leer, andere Zeichen = feste Farbe aus `fest`) → schattiert mit Licht von oben links und dunklem Rand. */
  function relief(name, zeilen, ramp, rand, fest) {
    const w = Math.max(...zeilen.map((z) => z.length)) + 2, h = zeilen.length + 2;
    const z = (x, y) => (zeilen[y - 1] && zeilen[y - 1][x - 1]) || '.', voll = (x, y) => z(x, y) !== '.', koerper = (x, y) => z(x, y) === '#';
    return bild('r' + name, w, h, (p) => {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (!voll(x, y)) { if (voll(x + 1, y) || voll(x - 1, y) || voll(x, y + 1) || voll(x, y - 1)) p(rand, x, y); continue; }
        if (!koerper(x, y)) { p((fest && fest[z(x, y)]) || rand, x, y); continue; }
        let a = 1, b = 1; while (koerper(x - a, y - a)) a++; while (koerper(x + b, y + b)) b++;
        p(ton(ramp, (b / (a + b) - 0.5) * 1.6 + 0.56, x, y), x, y);
      }
    });
  }

  // ── Zeichnungen ──
  const handBild = () => relief('hand', [
    '.......###........', '...###|###|###....', '...###|###|###....', '...###|###|###|###', '...###|###|###|###', '...###|###|###|###', '...###|###|###|###', '...###|###|###|###',
    '##.###############', '###.######ww######', '####|#####ww######', '.#######wwwwww###.', '..######wwwwww###.', '...#######ww####..', '....######ww####..', '.....##########...', '.....##########...'],
    HAUT, '#0f2412', { '|': '#1a4128', w: '#ffffff' });
  const federBild = () => relief('feder', ['.....####', '....###q#', '..#.##q##', '..###q###', '.###q##.#', '.##q####.', '.##q###..', '..q##.#..', '.#q##....', '.q.......', 'q........'], FEDER, '#886c44', { q: '#be680e' });
  const FLUEGEL_LINKS = [
    '......####............', '....########..........', '...###########........', '..##|####|#####.......', '..#|####|########.....', '.##|###|####|#####....', '.#|###|####|########..', '.#|##|##|##|##########',
    '##|##|##|##|##########', '#|.#|##|##|####|######', '#..#|.#|##|###|#######', '...#..#|.#|##|####....', '......#..#|.#|##......', '.........#..#|.#......', '............#..#......'];
  const fluegelBild = () => relief('fluegel', FLUEGEL_LINKS.map((z) => z + [...z].reverse().join('')), FEDER, '#72541d', { '|': '#b29466' });
  const karteBild = () => relief('karte', ['#########', '#ggggggg#', '#g#####g#', '#g##m##g#', '#g#mmm#g#', '#g#mmm#g#', '#g##m##g#', '#g#####g#', '#g#####g#', '#ggggggg#', '#########'],
    ['#b278ed', '#9544d5', '#6618b4', '#47117e', '#2b0b47'], '#08060c', { g: '#f9ac20', m: '#f1e5fa' });
  const fliegeBild = (auf) => relief('fliege' + auf, auf
    ? ['vw...wv', '.ww.ww.', '..e#e..', '.#####.', '.#####.', '..###..']
    : ['.......', '..e#e..', 'vw###wv', 'w#####w', '.#####.', '..###..'],
    ['#8066b2', '#47117e', '#2b0b47', '#170b28', '#08060c'], '#08060c', { w: '#f1e5fa', v: '#b38ed7', e: '#ff1a1a' });
  const ZEICHEN = {
    gift: [['....#....', '...###...', '...###...', '..#####..', '.#######.', '.#######.', '.#######.', '..#####..', '...###...'], LILA, '#1a0a3a'],
    brand: [['....#....', '....##...', '..#.##...', '..####.#.', '.######..', '.###y###.', '.##yyy##.', '..#yyy#..', '...###...'], ['#fad54a', '#ff9a1a', '#ff491a', '#c80000', '#780000'], '#2a0404', { y: '#f7f7ad' }],
    frost: [['....#....', '..#.#.#..', '...###...', '.#..#..#.', '#########', '.#..#..#.', '...###...', '..#.#.#..', '....#....'], ['#ffffff', '#b6eff7', '#68c6fd', '#4580f6', '#0351c9'], '#14285a'],
    stern: [['....#....', '....#....', '...###...', '#########', '.#######.', '..#####..', '..#####..', '.###.###.', '.#.....#.'], GOLD, '#5a3c14'],
    kette: [['.###.....', '##.##....', '#...#....', '##.####..', '.###..##.', '...#...#.', '...##.##.', '....###..', '.........'], ['#ffffff', '#d2d2db', '#a8a8a8', '#7f7f7f', '#535353'], '#323232'],
  };
  const zeichenBild = (n) => relief('z' + n, ZEICHEN[n][0], ZEICHEN[n][1], ZEICHEN[n][2], ZEICHEN[n][3]);
  /** Virus: schattierter Körper mit acht Stacheln samt Knöpfen und Dellen; `v` = zweite Drehlage. */
  function virusBild(r, v) {
    return bild('v' + r + v, 4 * r + 5, 4 * r + 5, (p, c) => {
      const m = 2 * r + 2, DELLE = ['#9544d5', '#47117e', '#2b0b47'];
      const spitzen = Array.from({ length: 8 }, (_, i) => { const a = (i + (v ? 0.5 : 0)) / 8 * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; });
      for (const [ca, sa] of spitzen) for (let q = r; q <= r * 1.7; q++) { const x = Math.round(m + ca * q), y = Math.round(m + sa * q); p('#1a0a3a', x + 1, y + 1); p(ca + sa < 0 ? '#b278ed' : '#6618b4', x, y); }
      p.los();
      for (const [ca, sa] of spitzen) kugel(c, m + ca * r * 1.75, m + sa * r * 1.75, r * 0.28, LILA, '#1a0a3a');
      kugel(c, m, m, r, LILA, '#1a0a3a');
      for (const [ex, ey, er] of [[0.3, -0.05, 0.22], [-0.25, 0.35, 0.18], [0.15, 0.5, 0.12]]) kugel(c, m + ex * r, m + ey * r, r * er, DELLE, '#1a0a3a');
    });
  }

  /** Flammensäule: Hitze je Zelle (unten/Mitte weiß-gelb, außen rot), Zungen am Kopf, die Glut steigt auf. Fuß bei (x, y), Höhe h, Halbbreite w. */
  function flamme(c, x, y, h, w, t, phase) {
    w = Math.round(w); if (h < 2 || w < 1) return;
    const p = pinsel(c); x = Math.round(x); y = Math.round(y);
    const hoehen = [];
    for (let i = -w - 1; i <= w + 1; i++) {
      const u = 1 - (Math.abs(i) / (w + 1)) ** 1.5, zunge = 0.74 + 0.18 * Math.sin(t / 70 + i * 0.55 + phase) + 0.12 * Math.sin(t / 41 - i * 1.3 + phase * 2);
      hoehen[i + w + 1] = Math.abs(i) > w ? 0 : Math.max(0, Math.round(h * u * zunge));
    }
    for (let i = -w; i <= w; i++) {
      const u = 1 - Math.abs(i) / (w + 1), hh = hoehen[i + w + 1], links = hoehen[i + w], rechts = hoehen[i + w + 2];
      for (let j = 0; j < hh; j++) {
        const X = x + i, Y = y - 1 - j;
        if (j >= hh - 1 || j >= links || j >= rechts) { p(schwelle(X, Y) < 0.5 ? FEUER[6] : FEUER[5], X, Y); continue; }
        const hitze = (1 - j / hh) * (0.3 + 0.85 * u) + 0.17 * Math.sin(j * 0.34 - t / 45 + i * 0.5 + Math.sin(i * 0.9) * 2) - (i > 0 ? 0.07 : 0);
        p(ton(FEUER, hitze, X, Y), X, Y);
      }
    }
    p.los();
  }

  const SZENE = {
    // Spark: ein Funke springt im Zickzack vom Wirker zum Ziel und knistert dort.
    spark(s, v, d, Z) {
      const { lerp, k01 } = stift(); const z = Z[0]; if (!z) return;
      s.ton(0, 'elem_lightning', 0.35, 1.8); s.ton(380, 'burn', 0.55, 1.3);
      s.fx(420, (c, p, t) => {
        const a = k01(t / 380), n = 7, punkt = (i) => { const u = (i / n) * a; const zick = i === 0 || i === n ? 0 : (((i + Math.floor(t / 50)) & 1) ? 6 : -6); return [lerp(v.x, z.x, u) + zick, lerp(v.mitte, z.mitte, u) + zick * 0.6]; };
        for (let i = 1; i <= n; i += 2) { const P = punkt(i); schein(c, P[0], P[1], 8, FEUER[3], FEUER[5], 0.6); }
        for (let i = 0; i < n; i++) { const A = punkt(i), B = punkt(i + 1); strang(c, A[0], A[1], B[0], B[1], 1.6, [FEUER[0], FEUER[1], FEUER[2], FEUER[3]], FEUER[5]); }
        const K = punkt(n); schein(c, K[0], K[1], 11, FEUER[2], FEUER[4], 0.85); kugel(c, K[0], K[1], 4, FEUER.slice(0, 6), FEUER[6], true);
      }, { z: 13 });
      s.fx(360, (c, p) => {
        const R = 20 * s.k * (p < 0.3 ? p / 0.3 : 1), a = 1 - p;
        schein(c, z.x, z.mitte, R * 1.1, FEUER[2], FEUER[4], a);
        for (let i = 0; i < 8; i++) { const w = i / 8 * Math.PI * 2 + 0.2, q = R * (i & 1 ? 0.65 : 1), i0 = R * p * 0.8; if (q > i0 + 1) strang(c, z.x + Math.cos(w) * i0, z.mitte + Math.sin(w) * i0, z.x + Math.cos(w) * q, z.mitte + Math.sin(w) * q, i & 1 ? 1 : 2, FEUER.slice(0, 5), FEUER[5], true); }
        if (p < 0.55) kugel(c, z.x, z.mitte, 5 * (1 - p), FEUER.slice(0, 5), FEUER[5], true);
      }, { ab: 370, z: 12 });
      s.burst(z.x, z.mitte, { n: 22, ramp: FEUER, v: [30, 130], auf: 30, ab: 380, s: [1, 2] });
    },
    // Flare: vier Leuchtkugeln steigen auf und stürzen gleichzeitig auf die vier Ziele.
    flare(s, v, d, Z) {
      const { lerp, k01, aus } = stift();
      s.ton(0, 'projectile', 0.6, 0.8); s.ton(200, 'booster_buildup', 0.35, 1.4); s.ton(720, 'explosion_big', 0.55, 1.25);
      Z.forEach((z, i) => {
        const oben = [v.x + (i - (Z.length - 1) / 2) * 17 * s.k, v.mitte - 42 * s.k];
        s.fx(760, (c, p, t) => {
          const hoch = aus(k01(t / 320)), runter = k01((t - 460) / 260) ** 2;
          const x = lerp(lerp(v.x, oben[0], hoch), z.x, runter), y = lerp(lerp(v.mitte, oben[1], hoch), z.mitte, runter);
          const r = 3 + 3 * hoch + Math.sin(t / 45 + i) * 0.7;
          if (runter > 0) for (let j = 5; j >= 1; j--) wolke(c, lerp(x, oben[0], j * 0.085), lerp(y, oben[1], j * 0.085), r + 1 - j * 0.8, FEUER.slice(2), 0.9 - j * 0.13, i + j);
          schein(c, x, y, r + 7, FEUER[3], FEUER[5], 0.7);
          kugel(c, x, y, r, FEUER.slice(0, 6), FEUER[6], true);
        }, { z: 13 });
        s.burst(z.x, z.mitte, { n: 26, ramp: FEUER, v: [40, 170], auf: 40, ab: 730, s: [1, 2] }); s.shock(z.x, z.foot, { r: 30, ramp: FEUER, th: 6, ab: 730 });
        s.fx(420, (c, p) => { schein(c, z.x, z.mitte, (10 + 12 * p) * s.k, FEUER[2], FEUER[4], 1 - p); if (p < 0.5) kugel(c, z.x, z.mitte, 7 * s.k * (1 - p), FEUER.slice(0, 6), FEUER[5], true); }, { ab: 730, z: 12 });
      });
      s.ruck(730, 260, 3);
    },
    // Inferno: eine Sonne wächst beim Wirker, Feuerbälle schlagen ein, unter jedem Ziel bricht eine Säule aus. Größe nach dem Schaden
    // des Ziels (schon 150 füllt das Feld), Bonus-Schaden macht sie noch größer.
    inferno(s, v, d, Z) {
      const { lerp, k01, aus } = stift(); const roh = d.to || [];
      s.ton(0, 'elem_fire', 0.7, 0.8); s.ton(0, 'booster_buildup', 0.45, 0.8); s.ton(330, 'projectile', 0.7, 0.55); s.ton(640, 'explosion_big', 0.9, 0.75); s.ton(720, 'explosion_big', 0.5, 0.5); s.ton(900, 'elem_fire', 0.7, 0.6); s.ton(1150, 'burn', 0.6, 0.7);
      const sonne = [v.x, v.mitte - 30 * s.k];
      s.kreis(v.x, v.foot, { r: 42, d: 900, ramp: FEUER });
      s.ladung(sonne[0], sonne[1], { n: 70, d: 340, ramp: FEUER, r: 70 });
      s.fx(380, (c, p, t) => {
        const r = (3 + 11 * aus(k01(t / 320))) * s.k + Math.sin(t / 30) * 1.2;
        schein(c, sonne[0], sonne[1], r * 2.3, FEUER[3], FEUER[5], 0.8);
        kugel(c, sonne[0], sonne[1], r, FEUER.slice(0, 6), FEUER[6], true);
      }, { z: 12 });
      Z.forEach((z, i) => {
        const n = (roh[i] && roh[i].n) || d.total || 150, m = Math.sqrt(Math.min(2, n / 150));
        const hoehe = (40 + 88 * m) * s.k, breit = (9 + 13 * m) * s.k, ein = 640 + i * 25;
        // Feuerball vom Wirker zum Ziel
        s.fx(ein - 340, (c, p) => {
          const q = p * p, x = lerp(sonne[0], z.x, q), y = lerp(sonne[1], z.foot - 6, q) - Math.sin(q * Math.PI) * 34 * s.k, r = (4 + 4 * m) * s.k;
          for (let j = 4; j >= 1; j--) { const o = k01(q - j * 0.06); wolke(c, lerp(sonne[0], z.x, o), lerp(sonne[1], z.foot - 6, o) - Math.sin(o * Math.PI) * 34 * s.k, r + 1 - j, FEUER.slice(2), 1 - j * 0.16, i + j); }
          schein(c, x, y, r * 2.2, FEUER[3], FEUER[5], 0.7);
          kugel(c, x, y, r, FEUER.slice(0, 6), FEUER[6], true);
        }, { ab: 340, z: 13 });
        // Ausbruch: die Säule schießt hoch, lodert und fällt zusammen
        s.fx(1180, (c, p, t) => {
          const g = aus(k01(t / 170)), ab = t > 760 ? k01(1 - (t - 760) / 420) : 1, puls = 1 + 0.06 * Math.sin(t / 60 + i);
          schein(c, z.x, z.foot, breit * 2.4, FEUER[3], FEUER[5], 0.95 * ab, 0.38);
          for (const [dx, hf, wf, ph] of [[-1.15, 0.42, 0.45, 2], [1.15, 0.5, 0.45, 4], [-0.6, 0.66, 0.55, 1], [0.6, 0.72, 0.55, 5]]) flamme(c, z.x + dx * breit, z.foot, hoehe * hf * g * ab, breit * wf, t + ph * 90, i + ph);
          flamme(c, z.x, z.foot + 1, hoehe * g * ab * puls, breit * (0.55 + 0.45 * ab) * puls, t, i);
          // Bodenfeuer rund um den Fuß
          for (let j = 0; j < 9; j++) { const w = (j + 0.5) / 9 * Math.PI; flamme(c, z.x + Math.cos(w) * breit * 1.9, z.foot + Math.sin(w) * breit * 0.45, (9 + (j % 3) * 4) * s.k * g * k01(ab * 1.6), 3 * s.k, t + j * 130, j); }
        }, { ab: ein, z: 12 });
        // Einschlagblitz
        s.fx(220, (c, p) => {
          const r = breit * (0.8 + 1.1 * aus(p));
          schein(c, z.x, z.foot - 8, r * 1.7, FEUER[1], FEUER[3], 1 - p * 0.7);
          if (p < 0.6) kugel(c, z.x, z.foot - 8, r * (1 - p) * 0.9, FEUER.slice(0, 5), null, true);
        }, { ab: ein, z: 14 });
        // Rauch steigt aus der Säule
        s.fx(720, (c, p) => { for (let j = 0; j < 6; j++) wolke(c, z.x + ((j % 3) - 1) * breit * 0.8 + Math.sin(p * 6 + j) * 3, z.foot - hoehe * (0.35 + 0.1 * j) - p * 34 * s.k, (6 + (j % 3) * 3) * s.k * (0.6 + p), ['#7f7f7f', '#535353', '#323232', '#222222'], (1 - p) * 0.9, i + j); }, { ab: ein + 700, z: 9 });
        s.shock(z.x, z.foot, { r: 62, ramp: FEUER, th: 11, d: 520, ab: ein });
        s.shock(z.x, z.foot, { r: 40, ramp: FEUER, th: 7, d: 420, ab: ein + 130 });
        s.burst(z.x, z.foot - 10, { n: 56, ramp: FEUER, v: [60, 260], auf: 130, g: 260, ab: ein, s: [1, 3], L: [350, 900] });
        s.burst(z.x, z.foot - hoehe * 0.6, { n: 22, ramp: FEUER, v: [10, 70], auf: 150, g: 0, ab: ein + 250, s: [1, 2], L: [400, 800] });
      });
      s.ruck(640, 650, 9);
    },
    // Mend: eine Wunde über dem Ziel, grüne Stiche schließen sie nacheinander.
    mend(s, v, d, Z) {
      const { lerp, k01 } = stift(); const z = Z[0]; if (!z) return;
      s.ton(0, 'ui_click', 0.5, 1.6); s.ton(180, 'ui_click', 0.5, 1.8); s.ton(360, 'ui_click', 0.5, 2); s.ton(500, 'heal', 0.7, 1.1);
      const B = 19 * s.k, H = 13 * s.k;
      s.fx(950, (c, p, t) => {
        const zu = k01((t - 520) / 260), A = [z.x - B, z.mitte + H], E = [z.x + B, z.mitte - H];
        schein(c, z.x, z.mitte, B * (1.1 + zu * 0.4), GRUEN[4], GRUEN[5], 0.1 + 0.7 * (1 - Math.abs(zu * 2 - 1)));
        if (zu < 1) { const br = 5.5 * (1 - zu) + 0.5; strang(c, A[0], A[1], E[0], E[1], br, BLUT, '#2a0404', true); if (br > 2) strang(c, lerp(A[0], E[0], 0.16), lerp(A[1], E[1], 0.16), lerp(A[0], E[0], 0.84), lerp(A[1], E[1], 0.84), br * 0.35, ['#780000', '#2a0404'], null, true); }
        else strang(c, A[0], A[1], E[0], E[1], 1, GRUEN.slice(1, 5), GRUEN[5], true);
        for (let i = 0; i < 4; i++) {
          const st = k01((t - i * 110) / 120); if (st <= 0 || p > 0.92) continue;
          const u = (i + 0.5) / 4, x = lerp(A[0], E[0], u), y = lerp(A[1], E[1], u), X0 = x - 4, Y0 = y - 6, X1 = X0 + 8 * st, Y1 = Y0 + 12 * st;
          strang(c, X0, Y0, X1, Y1, 0.7, GRUEN.slice(1, 5), '#0f2412');
          kugel(c, X0, Y0, 1, GRUEN.slice(0, 4), '#0f2412');
          if (st >= 1) kugel(c, X1, Y1, 1, GRUEN.slice(0, 4), '#0f2412');
          else kugel(c, X1, Y1, 1, ['#ffffff', '#d2d2db', '#7f7f7f'], '#323232');   // die Nadel
        }
      }, { z: 13 });
      s.shock(z.x, z.foot, { r: 26, ramp: GRUEN, th: 5, ab: 620 }); s.burst(z.x, z.mitte, { n: 18, ramp: GRUEN, v: [20, 80], auf: 60, ab: 640, s: [1, 2] });
    },
    // Healing Touch: eine leuchtende Hand legt sich auf den Helden, die Status-Zeichen fallen ab.
    touch(s, v, d, Z) {
      const { k01, aus } = stift(); const z = Z[0]; if (!z) return;
      s.ton(0, 'elem_holy', 0.55, 1.1); s.ton(380, 'status_remove', 0.7, 1); s.kreis(z.x, z.foot, { r: 30, d: 900, ramp: GRUEN });
      s.fx(950, (c, p, t) => {
        const a = aus(k01(t / 360)), y = z.top - 18 * s.k + (z.mitte - z.top + 16 * s.k) * a, weg = p > 0.85 ? (1 - p) * 6 : 1;
        schein(c, z.x, y, 23 + Math.sin(t / 80) * 2, '#29663f', '#1a4128', 0.75 * weg);
        for (let i = 1; i <= 2 && a < 0.98; i++) schein(c, z.x, y - i * 9, 9 - i * 2, GRUEN[4], '#29663f', 0.6);
        if (p < 0.9 || (Math.floor(t / 66) & 1)) stempel(c, handBild(), z.x, y);
      }, { z: 13 });
      ['gift', 'brand', 'frost', 'stern', 'kette'].forEach((n, i) => {
        s.fx(520, (c, p, t) => { if (p > 0.75 && (Math.floor(t / 66) & 1)) return; const r = (i - 2) * 10 * s.k; stempel(c, zeichenBild(n), z.x + r * (0.4 + p), z.mitte + p * p * 40 * s.k - Math.sin(p * Math.PI) * 12); }, { ab: 380 + i * 45, z: 14 });
      });
      s.burst(z.x, z.mitte, { n: 24, ramp: GRUEN, v: [20, 90], auf: 40, ab: 420, s: [1, 2] });
    },
    // Revivification: Lichtsäule von oben, Federn regnen, Flügel entfalten sich, der Held richtet sich auf.
    reviv(s, v, d, Z) {
      const { k01, lerp, aus } = stift(); const z = Z[0]; if (!z) return;
      s.ton(0, 'elem_holy', 0.6, 0.8); s.ton(550, 'revive', 0.8, 1); s.ton(1000, 'booster_glitter', 0.5, 1.1);
      const B = 17 * s.k, oben = z.mitte - 130 * s.k;
      s.fx(1600, (c, p, t) => {
        const auf = aus(k01(t / 320)), zu = p > 0.82 ? (1 - p) * 5.5 : 1, w = Math.round(B * auf * zu), h = Math.round((z.foot - oben) * auf), x = Math.round(z.x), y = Math.round(z.foot);
        schein(c, x, y, w * 2, GOLD[1], GOLD[3], 0.95 * zu, 0.34);
        if (w < 1) return;
        const m = pinsel(c), welle = Math.floor(t / 40);
        for (let j = 0; j < h; j++) for (let i = -w; i <= w; i++) {
          const u = i / (w + 0.5), v2 = j / (h || 1), a = (1 - Math.abs(u) ** 1.5) * (1 - v2 * 0.7) * 0.92 + 0.08 * Math.sin((j + welle * 3) * 0.3);
          if (a <= schwelle(x + i + 2, y - j + 1)) continue;
          m(ton(GOLD.slice(0, 5), 1.05 - Math.abs(u + 0.28) * 0.95, x + i, y - j), x + i, y - j);
        }
        m.los();
      }, { z: 6 });
      for (let i = 0; i < 7; i++) {   // verstreut, sonst reihen sie sich zu einem schrägen Stab
        const x0 = z.x + [-24, 14, -6, 25, -16, 3, 19][i] * s.k;
        s.fx(900, (c, p, t) => { if (p > 0.82 && (Math.floor(t / 66) & 1)) return; stempel(c, federBild(), x0 + Math.sin(t / 110 + i) * 5, lerp(oben + 40 * s.k, z.foot - 4, p)); }, { ab: [250, 620, 430, 300, 760, 180, 520][i], z: 12 });
      }
      s.fx(900, (c, p, t) => { const a = aus(k01(t / 260)), y = z.mitte - 6 * s.k - a * 7; schein(c, z.x, y, 30 * a, GOLD[1], GOLD[3], 0.7 * (1 - p)); if (p > 0.85 && (Math.floor(t / 66) & 1)) return; stempel(c, fluegelBild(), z.x, y); }, { ab: 560, z: 13 });
      s.shock(z.x, z.foot, { r: 40, ramp: GOLD, th: 8, ab: 620 }); s.burst(z.x, z.mitte, { n: 34, ramp: GOLD, v: [20, 110], auf: 90, ab: 640, s: [1, 2] });
    },
    // Virus: ein lila Virus fliegt zum Ziel, dockt an und zerplatzt in Tröpfchen.
    virus(s, v, d, Z) {
      const { lerp, k01 } = stift(); const z = Z[0]; if (!z) return;
      s.ton(0, 'projectile', 0.5, 0.6); s.ton(480, 'poison', 0.8, 1);
      s.fx(620, (c, p, t) => {
        const a = k01(t / 480), x = lerp(v.x, z.x, a), y = lerp(v.mitte, z.mitte, a) - Math.sin(a * Math.PI) * 26 * s.k + Math.sin(t / 45) * 2;
        for (let j = 5; j >= 1; j--) { const q = k01(a - j * 0.07); kugel(c, lerp(v.x, z.x, q), lerp(v.mitte, z.mitte, q) - Math.sin(q * Math.PI) * 26 * s.k + Math.sin(t / 40 + j) * 2, 4 - j * 0.6, LILA.slice(1), '#1a0a3a'); }
        schein(c, x, y, 17, LILA[3], LILA[5], 0.75);
        stempel(c, virusBild(t > 480 ? 9 : 6, Math.floor(t / 90) & 1), x, y);
      }, { z: 13 });
      s.burst(z.x, z.mitte, { n: 30, ramp: LILA, v: [30, 120], auf: 20, ab: 500, s: [1, 2] }); s.shock(z.x, z.foot, { r: 28, ramp: LILA, th: 5, ab: 500 });
      s.fx(500, (c, p) => { schein(c, z.x, z.mitte, (12 + 10 * p) * s.k, LILA[3], LILA[4], 1 - p); for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; kugel(c, z.x + Math.cos(a) * (10 + 9 * p) * s.k, z.mitte + Math.sin(a) * (8 + 6 * p) * s.k + p * p * 14, (i & 1 ? 3 : 2) * (1 - p) + 1, LILA.slice(0, 5), '#1a0a3a'); } }, { ab: 570, z: 12 });
    },
    // Sickness: kränklicher lila Nebel über der Hand des Gegners, Karten sacken heraus.
    sickness(s, v, d, Z, H) {
      const { lerp, k01 } = stift(); const h = H || { x: v.x, mitte: v.mitte - 80, foot: v.mitte - 70, top: v.mitte - 100, w: 60 };
      s.ton(0, 'elem_dark', 0.6, 0.9); s.ton(350, 'poison', 0.5, 0.7); s.ton(820, 'discard', 0.8, 0.9);
      const B = Math.max(30 * s.k, Math.min(h.w / 2, 70 * s.k));
      s.fx(350, (c, p, t) => { for (let j = 3; j >= 0; j--) { const q = k01(p - j * 0.09); wolke(c, lerp(v.x, h.x, q), lerp(v.mitte, h.mitte, q), 6 + q * 8 - j, NEBEL, 1 - j * 0.2, j + Math.floor(t / 90)); } }, { z: 11 });
      s.fx(1100, (c, p, t) => {
        const a = k01(t / 260) * (p > 0.75 ? (1 - p) * 4 : 1);
        for (let i = 0; i < 14; i++) {
          const x = h.x + ((i / 13) * 2 - 1) * B + Math.sin(t / 220 + i * 2.3) * 6, y = h.mitte + Math.sin(t / 170 + i * 1.3) * 5 + (i & 1 ? -5 : 5);
          wolke(c, x, y, 10 + (i % 3) * 3, NEBEL.slice(i % 3 ? 0 : 1), 0.85 * a, i);
        }
        if (a > 0.5) for (let i = 0; i < 7; i++) kugel(c, h.x + Math.cos(t / 190 + i) * B * 0.8, h.mitte - ((t / 8 + i * 17) % 34) + 14, 1 + (i % 2), LILA.slice(0, 5), '#2b0b47');
      }, { ab: 300, z: 12 });
      for (let i = 0; i < 3; i++) s.fx(520, (c, p, t) => { if (p > 0.8 && (Math.floor(t / 66) & 1)) return; stempel(c, karteBild(), h.x + (i - 1) * 22 * s.k + Math.sin(t / 70) * 2, h.mitte + p * p * 34 * s.k); }, { ab: 700 + i * 110, z: 13 });
    },
    // Plague: eine Pestwolke mit Fliegenschwarm zieht über das Feld des Gegners und legt sich auf jedes Ziel.
    plague(s, v, d, Z) {
      const { lerp, k01 } = stift();
      s.ton(0, 'elem_acid', 0.6, 0.7); s.ton(250, 'elem_wind', 0.45, 0.6); s.ton(800, 'poison', 0.9, 0.85);
      const mitte = Z.length ? { x: Z.reduce((a, z) => a + z.x, 0) / Z.length, y: Z.reduce((a, z) => a + z.mitte, 0) / Z.length } : { x: v.x, y: v.mitte - 90 };
      const breit = Z.length ? Math.max(40, ...Z.map((z) => Math.abs(z.x - mitte.x) + 24)) : 60;
      s.fx(1700, (c, p, t) => {
        const a = k01(t / 650), ab = p > 0.78 ? (1 - p) * 4.5 : 1, cx = lerp(v.x, mitte.x, a), cy = lerp(v.mitte - 10, mitte.y - 18 * s.k, a), B = lerp(16, breit, a);
        for (let i = 0; i < 18; i++) {
          const u = i / 17 * 2 - 1;
          wolke(c, cx + u * B + Math.sin(t / 260 + i) * 7, cy + Math.sin(t / 190 + i * 2) * 7 + (i & 1 ? -6 : 4), 11 + (i % 4) * 3, PEST, 0.9 * ab, i);
        }
        if (ab <= 0.3) return;
        for (let i = 0; i < 18; i++) {
          const w = t / (90 + (i % 5) * 14) + i * 1.9;
          stempel(c, fliegeBild((Math.floor(t / 45) + i) & 1), cx + Math.cos(w) * (B * (0.35 + (i % 7) / 9)), cy + Math.sin(w * 1.4) * (14 + (i % 4) * 5));
        }
      }, { z: 12 });
      Z.forEach((z, i) => {
        s.burst(z.x, z.mitte, { n: 16, ramp: LILA, v: [20, 80], auf: 40, ab: 800 + i * 40, s: [1, 2] }); s.shock(z.x, z.foot, { r: 24, ramp: LILA, th: 4, ab: 800 + i * 40 });
        s.fx(520, (c, p) => schein(c, z.x, z.mitte, (10 + 8 * p) * s.k, LILA[3], LILA[4], 1 - p), { ab: 800 + i * 40, z: 11 });
      });
      s.ruck(820, 300, 2);
    },
  };

  // Gemeinsamer Mal-Kasten (auch app-fx-154, Ancestral).
  root.ppMalStift = { ton, schwelle, pinsel, bild, stempel, kugel, kugelBild, schein, wolke, strang, relief, flamme };

  const DAUER = { spark: 1000, flare: 1500, inferno: 2300, mend: 1300, touch: 1400, reviv: 1900, virus: 1300, sickness: 1600, plague: 1900 };

  root.ppTierFx = function (d, el) {
    try {
      const szene = d && SZENE[d.type];
      const ziele = d && Array.isArray(d.to) ? d.to : [];
      // Ohne Wirker-Feld (Healing Touch, Revivification) steht die Bühne am ersten Ziel.
      const start = d && (d.from ? el.zone(d.from) : ziele.length ? el.zone(ziele[0]) : null);
      if (!szene || !start || !root.ppFilmBuehne || !root.ppFilmStift) return false;
      const s = root.ppFilmBuehne(start, DAUER[d.type] || 1500);
      if (!s) return false;
      const v = s.ort(start), Z = ziele.map((t) => el.zone(t)).filter(Boolean).map((e) => s.ort(e));
      let H = null;
      if (d.pl != null) { const e = el.hand(d.pl, null); if (e) H = s.ort(e); }
      szene(s, v, d, Z, H);
      return s.los();
    } catch (e) { return false; }
  };
})(window);
