// ═════════════════════════════════════════════════════════════════
//  app-fx-154 — Ancestral: Zauberbilder der Ahnen   (Pixelart auf der Film-Bühne, app-fx-136; Pinsel aus app-fx-152)
//
//  `ppAncestralFx(d, { zone, hand })`: Ereignis `play_ancestral_fx` mit `type`, `from`, `to[]`, `n` (Maleficium:
//  Zahl der Abilities), `pl` (reveal: wessen Hand). Farbwelt Jade, Knochenweiß, altes Gold.
//  Typen: murder, damage, healing, maleficium, echo, ruins, reveal, lesson (Asar), ward (Balta).
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const JADE = ['#ffffff', '#e5fae7', '#92d3a9', '#4bcd7c', '#2ca058', '#29663f'];
  const BEIN = ['#ffffff', '#fff8e8', '#ebdcc1', '#ccb799', '#b29466', '#886c44'];
  const GOLD = ['#fffbd2', '#fad54a', '#f9ac20', '#be680e', '#8b5b04', '#5a3c14'];
  const LILA = ['#f1e5fa', '#d6b3f9', '#9544d5', '#6618b4', '#47117e', '#2b0b47'];
  const FEUER = ['#ffffff', '#fad54a', '#ff9a1a', '#ff491a', '#c80000', '#780000'];
  const DUNKEL = ['#ff491a', '#c80000', '#780000', '#47117e', '#2b0b47'];

  const M = () => root.ppMalStift, F = () => root.ppFilmStift;

  /** Ahnengeist: Kopf, Schleier mit Zipfel, hohle Augen. `v` = Wehen (0/1). */
  function geist(c, x, y, r, ramp, v) {
    const { bild, stempel, ton, schwelle } = M(); r = Math.max(2, Math.round(r));
    const w = 2 * r + 5, h = Math.round(r * 4) + 4;
    stempel(c, bild('g' + r + ramp[1] + v, w, h, (p) => {
      const mx = r + 2, my = r + 2, drin = (X, Y) => {
        if (Y <= my) return (X - mx) ** 2 + (Y - my) ** 2 <= (r + 0.4) ** 2;
        const u = (Y - my) / (r * 2.8); if (u > 1) return false;
        return Math.abs(X - mx - Math.sin(u * 5 + v * Math.PI) * r * 0.45 * u) <= r * (1 - u * u) + 0.3;
      };
      for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) {
        if (!drin(X, Y)) { if (drin(X + 1, Y) || drin(X - 1, Y) || drin(X, Y + 1) || drin(X, Y - 1)) p('#08060c', X, Y); continue; }
        const u = Math.max(0, (Y - my) / (r * 2.8));
        if (u > 0.55 && schwelle(X, Y) < (u - 0.55) * 1.8) continue;   // der Zipfel löst sich auf
        p(ton(ramp, 0.62 - (X - mx) / (r * 2.6) - (Y - my) / (r * 6), X, Y), X, Y);
      }
      const a = Math.max(1, Math.round(r / 4));
      for (const dx of [-Math.ceil(r / 2.6), Math.ceil(r / 2.6)]) for (let i = 0; i < a; i++) for (let j = 0; j < a + 1; j++) p('#08060c', mx + dx + i - (a >> 1), my - 1 + j);
    }), x, y + r);
  }
  const rune = (c, x, y, farbe, k) => {
    c.fillStyle = '#08060c';
    const Z = [[[0, 0], [1, 0], [2, 0], [1, 1], [1, 2], [0, 3], [2, 3]], [[0, 0], [0, 1], [1, 1], [2, 1], [2, 0], [1, 2], [1, 3]], [[1, 0], [0, 1], [2, 1], [1, 2], [0, 3], [2, 3]]][((k % 3) + 3) % 3];
    for (const [dx, dy] of Z) c.fillRect(Math.round(x) + dx, Math.round(y) + dy + 1, 2, 1);
    c.fillStyle = farbe;
    for (const [dx, dy] of Z) c.fillRect(Math.round(x) + dx - 1, Math.round(y) + dy, 1, 1), c.fillRect(Math.round(x) + dx, Math.round(y) + dy, 1, 1);
  };
  /** Runenkreis um (x, y): zwei gedrehte Ringe aus Runen. */
  function runenkreis(c, x, y, R, t, ramp, a, flach) {
    const { schein, kugel } = M();
    schein(c, x, y, R * 1.35, ramp[2], ramp[4], 0.75 * a, flach);
    for (let i = 0; i < 10; i++) { const w = i / 10 * Math.PI * 2 + t / 420; rune(c, x + Math.cos(w) * R - 1, y + Math.sin(w) * R * flach - 2, ramp[1], i); }
    for (let i = 0; i < 16; i++) { const w = i / 16 * Math.PI * 2 - t / 300; kugel(c, x + Math.cos(w) * R * 0.66, y + Math.sin(w) * R * 0.66 * flach, 1, ramp.slice(0, 4), ramp[5]); }
  }

  const SZENE = {
    // Murder: ein Ahnenschatten steigt hinter dem Wirker auf und stößt einen Giftdolch ins Ziel.
    murder(s, v, d, Z) {
      const { lerp, k01, aus } = F(); const { schein, strang, kugel, wolke } = M(); const z = Z[0]; if (!z) return;
      s.ton(0, 'elem_dark', 0.7, 0.8); s.ton(330, 'slash', 0.6, 0.8); s.ton(640, 'slash', 0.8, 1.1); s.ton(700, 'poison', 0.8, 0.9);
      s.fx(1100, (c, p, t) => {
        const a = aus(k01(t / 340)) * (p > 0.75 ? k01((1 - p) * 4) : 1), y = v.mitte - 6 * s.k - 20 * s.k * a;
        schein(c, v.x, y, 24 * s.k, LILA[3], LILA[5], 0.85 * a);
        for (let i = 0; i < 7; i++) wolke(c, v.x + Math.sin(t / 160 + i * 1.9) * 14 * s.k, v.foot - i * 3 * s.k, (5 + (i % 3) * 2) * s.k, LILA.slice(2), 0.8 * a, i);
        geist(c, v.x, y, 9 * s.k * a, LILA.slice(1), Math.floor(t / 180) & 1);
      }, { z: 11 });
      s.fx(400, (c, p) => {
        const q = p * p, ang = Math.atan2(z.mitte - v.mitte, z.x - v.x), ca = Math.cos(ang), sa = Math.sin(ang), x = lerp(v.x, z.x, q), y = lerp(v.mitte - 22 * s.k, z.mitte, q), L = 15 * s.k;
        for (let j = 4; j >= 1; j--) kugel(c, x - ca * (L + j * 6), y - sa * (L + j * 6), 3 - j * 0.5, LILA.slice(1), '#08060c');
        schein(c, x, y, 12 * s.k, LILA[2], LILA[4], 0.7);
        strang(c, x - ca * L * 0.2, y - sa * L * 0.2, x + ca * L * 0.7, y + sa * L * 0.7, 2.6, ['#ffffff', '#d2d2db', '#a8a8a8', '#535353'], '#08060c', false);
        strang(c, x + ca * L * 0.7, y + sa * L * 0.7, x + ca * L, y + sa * L, 1.4, ['#ffffff', '#d2d2db', '#a8a8a8'], '#08060c', true);
        strang(c, x - ca * L * 0.2 - sa * 5, y - sa * L * 0.2 + ca * 5, x - ca * L * 0.2 + sa * 5, y - sa * L * 0.2 - ca * 5, 1.6, GOLD.slice(0, 5), '#08060c');
        strang(c, x - ca * L * 0.2, y - sa * L * 0.2, x - ca * L * 0.75, y - sa * L * 0.75, 1.6, BEIN.slice(2), '#08060c');
        kugel(c, x - ca * L * 0.85, y - sa * L * 0.85, 2, JADE.slice(0, 5), '#08060c');
      }, { ab: 300, z: 13 });
      s.fx(520, (c, p) => {
        const e = aus(k01(p * 2.5));
        schein(c, z.x, z.mitte, (12 + 14 * e) * s.k, LILA[2], LILA[4], 1 - p);
        if (p < 0.6) { strang(c, z.x - 14 * s.k * e, z.mitte - 12 * s.k * e, z.x + 14 * s.k * e, z.mitte + 12 * s.k * e, 2.4 * (1 - p), LILA.slice(0, 4), '#08060c', true); strang(c, z.x + 12 * s.k * e, z.mitte - 14 * s.k * e, z.x - 12 * s.k * e, z.mitte + 14 * s.k * e, 1.8 * (1 - p), JADE.slice(0, 5), '#08060c', true); }
        [[-13, -6, 30, 3], [-4, 7, 18, 2], [9, -9, 42, 2], [14, 4, 22, 3], [2, -2, 36, 1]].forEach(([dx, dy, fall, r]) => kugel(c, z.x + dx * s.k * (0.5 + e), z.mitte + dy * s.k + p * p * fall * s.k, r * (1 - p) + 1, JADE.slice(1), '#0f2412'));   // verspritzt, nicht aufgereiht
      }, { ab: 660, z: 14 });
      s.burst(z.x, z.mitte, { n: 24, ramp: LILA, v: [30, 130], auf: 30, ab: 680, s: [1, 2] }); s.ruck(670, 200, 3);
    },
    // Damage: die Ahnenrune leuchtet auf, ein Geist schleudert eine Feuerlanze.
    damage(s, v, d, Z) {
      const { lerp, k01, aus } = F(); const { schein, strang, kugel, flamme, wolke } = M(); const z = Z[0]; if (!z) return;
      s.ton(0, 'spell_cast', 0.7, 0.8); s.ton(280, 'elem_fire', 0.6, 1.1); s.ton(420, 'projectile', 0.7, 0.9); s.ton(690, 'explosion_big', 0.6, 1.3); s.ton(760, 'burn', 0.5, 1.2);
      s.fx(900, (c, p, t) => {
        const a = aus(k01(t / 260)) * (p > 0.75 ? k01((1 - p) * 4) : 1);
        runenkreis(c, v.x, v.mitte - 4, (8 + 16 * a) * s.k, t, GOLD, a, 1);
        geist(c, v.x - 15 * s.k, v.mitte - 22 * s.k, 7 * s.k * a, GOLD, Math.floor(t / 180) & 1);
      }, { z: 10 });
      s.fx(360, (c, p) => {
        const q = p * p, x0 = v.x, y0 = v.mitte - 18 * s.k, x = lerp(x0, z.x, q), y = lerp(y0, z.mitte, q), ang = Math.atan2(z.mitte - y0, z.x - x0), ca = Math.cos(ang), sa = Math.sin(ang), L = 26 * s.k;
        for (let j = 5; j >= 1; j--) wolke(c, x - ca * (L * 0.6 + j * 5), y - sa * (L * 0.6 + j * 5), (7 - j) * s.k, FEUER.slice(1), 1 - j * 0.15, j);
        schein(c, x, y, 16 * s.k, FEUER[2], FEUER[4], 0.85);
        strang(c, x - ca * L, y - sa * L, x, y, 2.2, FEUER.slice(1), '#2a0404');
        strang(c, x, y, x + ca * L * 0.5, y + sa * L * 0.5, 4.5, FEUER.slice(0, 5), '#2a0404', true);
        kugel(c, x, y, 3, FEUER.slice(0, 4), FEUER[5], true);
      }, { ab: 340, z: 13 });
      s.fx(520, (c, p, t) => {
        const ab = p > 0.5 ? (1 - p) * 2 : 1, R = (8 + 12 * aus(k01(p * 3))) * s.k;
        schein(c, z.x, z.mitte, R * 1.6, FEUER[2], FEUER[4], ab);
        flamme(c, z.x, z.foot, 46 * s.k * ab, 9 * s.k, t, 1); flamme(c, z.x - 10 * s.k, z.foot, 24 * s.k * ab, 4 * s.k, t + 200, 3); flamme(c, z.x + 10 * s.k, z.foot, 28 * s.k * ab, 4 * s.k, t + 400, 5);
        if (p < 0.35) kugel(c, z.x, z.mitte, R * 0.6 * (1 - p * 2), FEUER.slice(0, 5), FEUER[5], true);
      }, { ab: 690, z: 12 });
      s.shock(z.x, z.foot, { r: 34, ramp: ['#ffffff', '#fad54a', '#ff9a1a', '#ff491a', '#c80000'], th: 6, ab: 700 });
      s.burst(z.x, z.mitte, { n: 30, ramp: FEUER, v: [40, 180], auf: 60, ab: 700, s: [1, 2] }); s.ruck(700, 260, 4);
    },
    // Healing: zwei Geisterhände senken sich und legen ein warmes Licht auf das Ziel.
    healing(s, v, d, Z) {
      const { k01, aus } = F(); const { schein, kugel, relief, stempel } = M(); const z = Z[0]; if (!z) return;
      s.ton(0, 'elem_holy', 0.6, 0.9); s.ton(450, 'heal', 0.8, 1); s.ton(700, 'buff', 0.5, 1.2);
      const HAND = [
        '......###.........', '.....#####|###....', '.....##|##|###....', '.....##|##|##|###.', '.....##|##|##|###.', '.....##|##|##|###.', '.....##|##|##|###.',
        '.....#############', '.###.#############', '#####.############', '######.###########', '.#################', '..################', '...##############.',
        '....#############.', '.....###########..', '......#########...', '......########....', '......########....'];
      const links = relief('ahnhand-l', HAND, JADE.slice(1), '#0f2412', { '|': '#1a4128' }), rechts = relief('ahnhand-r', HAND.map((z) => [...z.padEnd(18, '.')].reverse().join('')), JADE.slice(1), '#0f2412', { '|': '#1a4128' });
      s.fx(1150, (c, p, t) => {
        const a = aus(k01(t / 420)), ab = p > 0.8 ? (1 - p) * 5 : 1, y = z.top - 26 * s.k + (z.mitte - z.top + 20 * s.k) * a, weit = (30 - 15 * a) * s.k;
        schein(c, z.x, y, (10 + 16 * a) * s.k + Math.sin(t / 70) * 1.5, GOLD[1], GOLD[3], 0.95 * ab);
        kugel(c, z.x, y - 3, (3 + 4 * a) * s.k * ab, GOLD.slice(0, 5), '#5a3c14', true);
        if (ab < 1 && (Math.floor(t / 66) & 1)) return;
        stempel(c, links, z.x - weit, y + 5 * s.k); stempel(c, rechts, z.x + weit, y + 5 * s.k);
      }, { z: 13 });
      s.shock(z.x, z.foot, { r: 30, ramp: ['#ffffff', '#fad54a', '#4bcd7c', '#2ca058', '#29663f'], th: 5, ab: 640 });
      s.burst(z.x, z.mitte, { n: 26, ramp: JADE, v: [20, 80], auf: 70, ab: 650, s: [1, 2] });
      s.burst(z.x, z.mitte, { n: 14, ramp: GOLD, v: [15, 60], auf: 90, ab: 750, s: [1, 2] });
    },
    // Maleficium: je angehängter Ability ein Ahnengeist; alle verschmelzen zu einer dunklen Kugel, die ins Ziel fährt.
    maleficium(s, v, d, Z) {
      const { lerp, k01, aus } = F(); const { schein, kugel, strang, wolke, flamme } = M(); const z = Z[0]; if (!z) return;
      const n = Math.max(3, Math.min(15, d.n || 3)), m = 0.7 + n / 30, mx = v.x, my = v.mitte - 40 * s.k;
      s.ton(0, 'elem_dark', 0.8, 0.6); s.ton(200, 'booster_buildup', 0.45, 0.6); s.ton(650, 'pull_swell', 0.6, 0.8); s.ton(900, 'projectile', 0.8, 0.5); s.ton(1150, 'explosion_big', 0.85, 0.7);
      s.kreis(v.x, v.foot, { r: 40, d: 1100, ramp: LILA });
      s.fx(900, (c, p, t) => {
        const zu = k01((t - 480) / 380) ** 2, R = 44 * s.k * aus(k01(t / 260)) * (1 - zu);
        schein(c, mx, my, (10 + 20 * zu) * s.k * m, DUNKEL[1], DUNKEL[4], 0.4 + 0.6 * zu);
        for (let i = 0; i < n; i++) {
          const w = i / n * Math.PI * 2 + t / 260, x = mx + Math.cos(w) * R, y = my + Math.sin(w) * R * 0.6;
          if (R > 6) strang(c, mx, my, x, y, 0.6, LILA.slice(1, 4), null, true);
          geist(c, x, y, (4.5 - 2.5 * zu) * s.k, i & 1 ? BEIN.slice(1) : LILA.slice(1), (i + Math.floor(t / 150)) & 1);
        }
        const r = (2 + 11 * zu) * s.k * m;
        if (zu > 0.02) { kugel(c, mx, my, r, DUNKEL, '#08060c', true); schein(c, mx, my, r * 0.6, FEUER[2], DUNKEL[0], 0.8); }
      }, { z: 12 });
      s.fx(300, (c, p) => {
        const q = p * p, x = lerp(mx, z.x, q), y = lerp(my, z.mitte, q), r = 12 * s.k * m;
        for (let j = 5; j >= 1; j--) wolke(c, lerp(x, mx, j * 0.08), lerp(y, my, j * 0.08), r - j, LILA.slice(2), 1 - j * 0.14, j);
        schein(c, x, y, r * 2, DUNKEL[1], DUNKEL[4], 0.8); kugel(c, x, y, r, DUNKEL, '#08060c', true);
      }, { ab: 880, z: 13 });
      s.fx(620, (c, p, t) => {
        const ab = p > 0.45 ? k01((1 - p) * 1.8) : 1, R = (14 + 24 * aus(k01(p * 2.6))) * s.k * m;
        schein(c, z.x, z.mitte, R * 1.4, DUNKEL[1], DUNKEL[4], ab);
        flamme(c, z.x, z.foot, 60 * s.k * m * ab, 11 * s.k * m, t, 2);
        for (let i = 0; i < 8; i++) { const w = i / 8 * Math.PI * 2 + 0.4; wolke(c, z.x + Math.cos(w) * R * 0.8, z.mitte + Math.sin(w) * R * 0.5, 7 * s.k * m, LILA.slice(2), ab, i); }
        if (p < 0.3) kugel(c, z.x, z.mitte, 14 * s.k * m * (1 - p * 2.5), DUNKEL, '#08060c', true);
      }, { ab: 1150, z: 14 });
      s.shock(z.x, z.foot, { r: 48, ramp: LILA, th: 9, ab: 1150, d: 500 }); s.burst(z.x, z.mitte, { n: 44, ramp: DUNKEL, v: [50, 220], auf: 70, ab: 1150, s: [1, 3] }); s.ruck(1150, 420, 6);
    },
    // Echo: die halbe Kraft springt vom ersten aufs zweite Ziel.
    echo(s, v, d, Z) {
      const { lerp, k01 } = F(); const { schein, kugel, wolke } = M(); const z = Z[0]; if (!z) return;
      s.ton(0, 'projectile', 0.6, 1.1); s.ton(460, 'damage', 0.7, 0.8);
      s.fx(480, (c, p) => {
        const q = p * p, x = lerp(v.x, z.x, q), y = lerp(v.mitte, z.mitte, q) - Math.sin(q * Math.PI) * 30 * s.k, r = 6 * s.k;
        for (let j = 4; j >= 1; j--) { const u = k01(q - j * 0.07); wolke(c, lerp(v.x, z.x, u), lerp(v.mitte, z.mitte, u) - Math.sin(u * Math.PI) * 30 * s.k, r + 1 - j, LILA.slice(2), 1 - j * 0.18, j); }
        schein(c, x, y, r * 2.2, DUNKEL[1], DUNKEL[4], 0.8); kugel(c, x, y, r, DUNKEL, '#08060c', true);
      }, { z: 13 });
      s.fx(360, (c, p) => schein(c, z.x, z.mitte, (10 + 14 * p) * s.k, DUNKEL[1], DUNKEL[4], 1 - p), { ab: 460, z: 12 });
      s.burst(z.x, z.mitte, { n: 24, ramp: DUNKEL, v: [30, 140], auf: 40, ab: 460, s: [1, 2] });
    },
    // Ruins: Säulen brechen rund um den Wirker aus dem Boden.
    ruins(s, v) {
      const { k01, aus } = F(); const { bild, stempel, ton, schein, wolke } = M();
      s.ton(0, 'heavy_impact', 0.7, 0.6); s.ton(150, 'heavy_impact', 0.6, 0.75); s.ton(300, 'heavy_impact', 0.6, 0.9); s.ton(420, 'elem_holy', 0.5, 0.6);
      const saeule = (h) => bild('ahnsaeule' + h, 13, h + 3, (p) => {
        const bruch = (x) => ((x * 7) % 5);
        for (let y = 0; y < h + 3; y++) for (let x = 0; x < 13; x++) {
          const sockel = y >= h - 1, links = sockel ? 1 : 3, rechts = sockel ? 11 : 9;
          if (y < bruch(x) + 1 || x < links || x > rechts || y > h + 1) { if (x >= links - 1 && x <= rechts + 1 && y >= bruch(Math.max(links, Math.min(rechts, x))) && y <= h + 2) p('#08060c', x, y); continue; }
          const fuge = !sockel && (y % 7 === 0);
          p(fuge ? '#323232' : ton(['#d2d2db', '#a8a8a8', '#7f7f7f', '#59606e', '#323232'], 0.95 - (x - links) / (rechts - links) * 0.85, x, y), x, y);
          if (!fuge && x === links + 1 && (y * 3) % 11 < 4) p(ton(JADE.slice(2), 0.5, x, y), x, y);
        }
      });
      [[-30, 46, 60], [30, 40, 170], [-15, 30, 260], [17, 52, 0]].forEach(([dx, h, ab], i) => {
        const H = Math.round(h * s.k);
        s.fx(900, (c, p, t) => {
          const g = aus(k01(t / 260)), weg = p > 0.75 ? k01((1 - p) * 4) : 1, sicht = Math.round(H * g * weg);
          if (sicht < 3) return;
          c.save(); c.beginPath(); c.rect(0, 0, c.canvas.width + 4000, Math.round(v.foot) + 1); c.clip();
          stempel(c, saeule(H), v.x + dx * s.k, v.foot - sicht + (H + 3) / 2);
          c.restore();
          wolke(c, v.x + dx * s.k, v.foot, (6 + 4 * (1 - g)) * s.k, ['#d2d2db', '#a8a8a8', '#7f7f7f', '#535353'], (1 - g) * 0.9 + 0.2, i);
        }, { ab, z: 6 + (dx > 0 ? 1 : 0) });
      });
      s.fx(1000, (c, p, t) => schein(c, v.x, v.foot, 46 * s.k, JADE[3], JADE[5], 0.8 * (p > 0.7 ? (1 - p) * 3 : 1) * k01(t / 300), 0.35), { z: -4 });
      s.burst(v.x, v.mitte, { n: 26, ramp: JADE, v: [20, 90], auf: 80, ab: 420, s: [1, 2] }); s.ruck(120, 420, 4);
    },
    // Reveal: eine Ahnenrune flammt über der Hand auf.
    reveal(s, v, d, Z, H) {
      const { k01, aus } = F(); const h = H || v;
      s.ton(0, 'reveal', 0.8, 1); s.ton(160, 'pull_sparkle', 0.6, 1.1);
      s.fx(850, (c, p, t) => { const a = aus(k01(t / 240)) * (p > 0.7 ? k01((1 - p) * 3.3) : 1); runenkreis(c, h.x, h.mitte, (8 + 18 * a) * s.k, t, JADE, a, 0.6); }, { z: 12 });
      s.burst(h.x, h.mitte, { n: 22, ramp: JADE, v: [20, 100], auf: 30, ab: 220, s: [1, 2] });
    },
    // Lesson (Asar): eine Schriftrolle fliegt vom Lehrer zum Schüler.
    lesson(s, v, d, Z) {
      const { lerp, k01 } = F(); const { schein, strang, kugel } = M(); const z = Z[0]; if (!z) return;
      s.ton(0, 'booster_slide', 0.6, 0.9); s.ton(440, 'buff', 0.6, 1);
      s.fx(460, (c, p) => {
        const x = lerp(v.x, z.x, p), y = lerp(v.mitte, z.mitte, p) - Math.sin(p * Math.PI) * 24 * s.k, w = 8 * s.k;
        schein(c, x, y, 15 * s.k, GOLD[1], GOLD[3], 0.7);
        strang(c, x - w, y, x + w, y, 4.5, BEIN.slice(0, 5), '#5a3c14');
        for (const dx of [-w - 1, w + 1]) { strang(c, x + dx, y - 6, x + dx, y + 6, 1.4, GOLD.slice(0, 5), '#5a3c14'); kugel(c, x + dx, y - 7, 1, GOLD.slice(0, 4), '#5a3c14'); }
        for (let i = -1; i <= 1; i++) rune(c, x + i * 5 - 1, y - 2, JADE[4], i + 1);
      }, { z: 13 });
      s.fx(420, (c, p, t) => runenkreis(c, z.x, z.mitte, (6 + 14 * p) * s.k, t, JADE, 1 - p, 0.55), { ab: 420, z: 11 });
      s.burst(z.x, z.mitte, { n: 18, ramp: GOLD, v: [20, 80], auf: 60, ab: 440, s: [1, 2] });
    },
    // Ward (Balta): ein Ahnenschild flammt auf, die geopferte Ability zerspringt.
    ward(s, v) {
      const { k01, aus } = F(); const { relief, stempel, schein } = M();
      s.ton(0, 'negate', 0.8, 0.9); s.ton(180, 'pull_shatter', 0.7, 1.1);
      const SCHILD = ['#################', '#################', '#################', '#################', '#################', '#################', '#################', '#################', '#################', '.###############.', '.###############.', '..#############..', '...###########...', '....#########....', '......#####......', '........#........'];
      s.fx(700, (c, p, t) => {
        const a = aus(k01(t / 200)); if (p > 0.6 && (Math.floor(t / 66) & 1)) return;
        const y = v.mitte - 2 - (1 - a) * 10;
        schein(c, v.x, y, 24 * s.k, JADE[3], JADE[5], 0.9 * (1 - p));
        stempel(c, relief('ahnschild', SCHILD, ['#e5fae7', '#92d3a9', '#4bcd7c', '#2ca058', '#29663f'], '#0f2412'), v.x, y);
        rune(c, v.x - 1, y - 5, GOLD[1], 0); rune(c, v.x - 1, y + 1, GOLD[1], 2);
      }, { z: 13 });
      s.burst(v.x, v.mitte, { n: 28, ramp: JADE, v: [40, 160], auf: 40, ab: 180, s: [1, 2] });
    },
  };

  const DAUER = { murder: 1500, damage: 1500, healing: 1500, maleficium: 2000, echo: 1100, ruins: 1300, reveal: 1100, lesson: 1100, ward: 900 };

  root.ppAncestralFx = function (d, el) {
    try {
      const szene = d && SZENE[d.type];
      const ziele = d && Array.isArray(d.to) ? d.to : [];
      const hand = d && d.pl != null ? el.hand(d.pl, null) : null;
      const start = d && (d.from ? el.zone(d.from) : hand || (ziele.length ? el.zone(ziele[0]) : null));
      if (!szene || !start || !root.ppFilmBuehne || !root.ppFilmStift || !root.ppMalStift) return false;
      const s = root.ppFilmBuehne(start, DAUER[d.type] || 1400);
      if (!s) return false;
      const v = s.ort(start), Z = ziele.map((t) => el.zone(t)).filter(Boolean).map((e) => s.ort(e));
      szene(s, v, d, Z, hand ? s.ort(hand) : null);
      return s.los();
    } catch (e) { return false; }
  };
})(window);
