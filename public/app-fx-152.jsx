// ═════════════════════════════════════════════════════════════════
//  app-fx-152 — Tiered Spells: neun Zauberbilder   (Pixelart auf der Film-Bühne, app-fx-136)
//
//  `ppTierFx(d, { zone, hand })`: Ereignis `play_tier_fx` (`_tier-shared.zeige`) mit `type`, `from`, `to[]` (Inferno: je `n` Schaden), `pl`, `total`.
//  Die Zeiten passen zu den Wartezeiten der Skripte (Wirkung bei rund 60 %); der Rest läuft aus.
//  Feuer-Reihe (Spark, Flare, Inferno) rot/orange, Heil-Reihe (Mend, Healing Touch, Revivification) grün/gold, Seuchen-Reihe (Virus, Sickness, Plague) LILA.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const LILA = ['#f1e5fa', '#d6b3f9', '#9544d5', '#6618b4', '#47117e', '#1a0a3a'];
  const GRUEN = ['#ffffff', '#e5fae7', '#b3f9b8', '#3ddc57', '#20ac37', '#1a4128'];
  const BILD = {
    hand: [
      '....kk...........',
      '...kwgk.kk.......',
      '...kwgkkwgk.kk...',
      '...kwgkkwgkkwgk..',
      '...kwgkkwgkkwgk..',
      '.kkkwgkkwgkkwgk..',
      'kwgkwggkwggkwgk..',
      'kwggwggggggggggk.',
      '.kwgggggggggggk..',
      '.kwggggwwgggggk..',
      '..kwggwwwwggggk..',
      '..kwgggwwgggggk..',
      '...kwgggggggggk..',
      '....kwgggggggk...',
      '.....kgggggggk...',
      '.....kkkkkkkkk...'],
    virus: [
      '......pp......',
      '.pp...kk...pp.',
      '.pkk.kllk.kkp.',
      '...kkllllkk...',
      '...kllwwllk...',
      'pkkllwllllkkkp',
      '.kkllllddllkk.',
      'pkkllllddllkkp',
      '...klddllllk..',
      '...kkllllkk...',
      '.pkk.kllk.kkp.',
      '.pp...kk...pp.',
      '......pp......'],
    feder: ['....ww', '...wwk', '..wwk.', '.wwk..', 'wwk...', 'wk....', 'k.....'],
    fluege: [
      'kk...........................kk',
      'kwk.........................kwk',
      'kwwk.......................kwwk',
      'kwwwkk...................kkwwwk',
      '.kwwwwkk...............kkwwwwk.',
      '..kwwwwwkk...........kkwwwwwk..',
      '...kwwwwwwkk.......kkwwwwwwk...',
      '....kkwwwwwwk.....kwwwwwwkk....',
      '......kkwwwwk.....kwwwwkk......',
      '........kkkk.......kkkk........'],
    karte: ['kkkkkkk', 'kwwwwwk', 'kwlllwk', 'kwlllwk', 'kwlllwk', 'kwwwwwk', 'kwkkkwk', 'kwwwwwk', 'kkkkkkk'],
  };
  const FARBE = { k: '#1a0a3a', w: '#ffffff', g: '#b3f9b8', l: '#9544d5', d: '#47117e', p: '#d6b3f9' };

  const sprite = (zeilen) => { const c = document.createElement('canvas'); c.width = zeilen[0].length; c.height = zeilen.length; const x = c.getContext('2d'); zeilen.forEach((z, j) => [...z].forEach((q, i) => { if (FARBE[q]) { x.fillStyle = FARBE[q]; x.fillRect(i, j, 1, 1); } })); return c; };
  const BILDER = {};
  const bild = (n) => BILDER[n] || (BILDER[n] = sprite(BILD[n]));
  const stempel = (c, name, x, y, f) => { const b = bild(name), k = f || 1; c.drawImage(b, Math.round(x - (b.width * k) / 2), Math.round(y - (b.height * k) / 2), b.width * k, b.height * k); };
  const stift = () => root.ppFilmStift;

  /** Flammenzunge (Spalten mit Flackern), Fuß bei (x, y), Höhe h, Halbbreite w. */
  function flamme(c, x, y, h, w, t, phase) {
    const { RAMPE, kasten } = stift();
    for (let i = -w; i <= w; i++) {
      const u = 1 - Math.abs(i) / (w + 1);
      const hh = h * u * (0.72 + 0.28 * Math.sin(t / 55 + i * 1.7 + phase));
      if (hh <= 0) continue;
      kasten(c, x + i, y - hh, 1, hh, RAMPE.feuer[5]);
      kasten(c, x + i, y - hh * 0.72, 1, hh * 0.72, RAMPE.feuer[4]);
      kasten(c, x + i, y - hh * 0.5, 1, hh * 0.5, RAMPE.feuer[3]);
      if (u > 0.45) kasten(c, x + i, y - hh * 0.3, 1, hh * 0.3, RAMPE.feuer[2]);
      if (u > 0.75) kasten(c, x + i, y - hh * 0.14, 1, hh * 0.14, RAMPE.feuer[1]);
    }
  }

  const SZENE = {
    // Spark: ein Funke springt im Zickzack vom Wirker zum Ziel und knistert dort.
    spark(s, v, d, Z) {
      const { RAMPE, linie, scheibe, lerp, k01, dz } = stift(); const z = Z[0]; if (!z) return;
      s.ton(0, 'elem_lightning', 0.35, 1.8); s.ton(380, 'burn', 0.55, 1.3);
      s.fx(420, (c, p, t) => {
        const a = k01(t / 380), n = 7, punkt = (i) => { const u = (i / n) * a; const zick = i === 0 || i === n ? 0 : (((i + Math.floor(t / 50)) & 1) ? 6 : -6); return [lerp(v.x, z.x, u) + zick, lerp(v.mitte, z.mitte, u) + zick * 0.6]; };
        for (let i = 0; i < n; i++) { const A = punkt(i), B = punkt(i + 1); linie(c, A[0], A[1], B[0], B[1], 2, RAMPE.feuer[3]); linie(c, A[0], A[1] - 1, B[0], B[1] - 1, 1, RAMPE.feuer[1]); }
        const K = punkt(n); scheibe(c, K[0], K[1], 4, RAMPE.feuer[2]); scheibe(c, K[0], K[1], 2, RAMPE.feuer[0]); scheibe(c, K[0], K[1], 7, dz(RAMPE.feuer[3], 0.35));
      }, { z: 13 });
      s.stern(z.x, z.mitte, { r: 18, ramp: RAMPE.feuer, ab: 370 }); s.burst(z.x, z.mitte, { n: 22, ramp: RAMPE.feuer, v: [30, 130], auf: 30, ab: 380, s: [1, 2] });
    },
    // Flare: vier Leuchtkugeln steigen auf und stürzen gleichzeitig auf die vier Ziele.
    flare(s, v, d, Z) {
      const { RAMPE, scheibe, lerp, k01, aus, dz } = stift();
      s.ton(0, 'projectile', 0.6, 0.8); s.ton(200, 'booster_buildup', 0.35, 1.4); s.ton(720, 'explosion_big', 0.55, 1.25);
      Z.forEach((z, i) => {
        const oben = [v.x + (i - (Z.length - 1) / 2) * 16 * s.k, v.mitte - 42 * s.k];
        s.fx(760, (c, p, t) => {
          const hoch = aus(k01(t / 320)), runter = k01((t - 460) / 260) ** 2;
          const x = lerp(lerp(v.x, oben[0], hoch), z.x, runter), y = lerp(lerp(v.mitte, oben[1], hoch), z.mitte, runter);
          const r = 3 + 2 * hoch + Math.sin(t / 45 + i) * 0.8;
          scheibe(c, x, y, r + 3, dz(RAMPE.feuer[4], 0.45)); scheibe(c, x, y, r, RAMPE.feuer[3]); scheibe(c, x, y, r * 0.62, RAMPE.feuer[2]); scheibe(c, x, y, r * 0.3, RAMPE.feuer[0]);
          if (runter > 0) for (let j = 1; j <= 4; j++) scheibe(c, lerp(x, oben[0], j * 0.09), lerp(y, oben[1], j * 0.09), r - j * 0.8, dz(RAMPE.feuer[4], 0.6 - j * 0.12));
        }, { z: 13 });
        s.burst(z.x, z.mitte, { n: 26, ramp: RAMPE.feuer, v: [40, 170], auf: 40, ab: 730, s: [1, 2] }); s.shock(z.x, z.foot, { r: 30, ramp: RAMPE.feuer, th: 6, ab: 730 });
      });
      s.ruck(730, 260, 3);
    },
    // Inferno: je Ziel eine Feuersäule, Höhe nach dem Anteil am Schaden.
    inferno(s, v, d, Z) {
      const { RAMPE, scheibe, k01, dz } = stift(); const roh = d.to || []; const total = d.total || 150;
      s.ton(0, 'elem_fire', 0.7, 0.8); s.ton(200, 'booster_buildup', 0.4, 0.7); s.ton(650, 'explosion_big', 0.75, 0.85); s.ton(900, 'burn', 0.6, 0.7);
      s.kreis(v.x, v.foot, { r: 30, d: 800, ramp: RAMPE.feuer });
      Z.forEach((z, i) => {
        const anteil = Math.min(1, ((roh[i] && roh[i].n) || total) / total);
        const hoehe = (18 + 46 * Math.sqrt(anteil)) * s.k, breit = Math.round((6 + 8 * anteil) * s.k);
        s.fx(1150, (c, p, t) => {
          const g = k01((t - 420) / 220), ab = p > 0.8 ? (1 - p) * 5 : 1;
          scheibe(c, z.x, z.foot, breit + 5, dz(RAMPE.feuer[4], 0.5 * k01(t / 300) * ab), 0.4);
          if (g <= 0) return;
          flamme(c, z.x, z.foot, hoehe * g * ab, breit, t, i);
          flamme(c, z.x - breit, z.foot, hoehe * 0.5 * g * ab, Math.max(2, breit >> 1), t + 200, i + 2);
          flamme(c, z.x + breit, z.foot, hoehe * 0.55 * g * ab, Math.max(2, breit >> 1), t + 400, i + 4);
        }, { z: 12 });
        s.burst(z.x, z.mitte, { n: 24, ramp: RAMPE.feuer, v: [30, 150], auf: 80, ab: 640 + i * 30, s: [1, 2] });
      });
      s.ruck(640, 450, 5);
    },
    // Mend: eine Wunde über dem Ziel, grüne Stiche schließen sie nacheinander.
    mend(s, v, d, Z) {
      const { linie, scheibe, lerp, k01, dz } = stift(); const z = Z[0]; if (!z) return;
      s.ton(0, 'ui_click', 0.5, 1.6); s.ton(180, 'ui_click', 0.5, 1.8); s.ton(360, 'ui_click', 0.5, 2); s.ton(500, 'heal', 0.7, 1.1);
      const B = 18 * s.k, H = 12 * s.k;
      s.fx(950, (c, p, t) => {
        const zu = k01((t - 520) / 260), A = [z.x - B, z.mitte + H], E = [z.x + B, z.mitte - H];
        if (zu < 1) { const br = Math.max(1, 4 * (1 - zu)); linie(c, A[0], A[1], E[0], E[1], br + 2, '#2a0404'); linie(c, A[0], A[1], E[0], E[1], br, '#c80000'); }
        else linie(c, A[0], A[1], E[0], E[1], 1, GRUEN[2]);
        for (let i = 0; i < 4; i++) {
          const st = k01((t - i * 110) / 120); if (st <= 0 || p > 0.92) continue;
          const u = (i + 0.5) / 4, x = lerp(A[0], E[0], u), y = lerp(A[1], E[1], u);
          linie(c, x - 4, y - 5, x - 4 + 8 * st, y - 5 + 10 * st, 2, GRUEN[3]); scheibe(c, x - 4, y - 5, 1.5, GRUEN[0]);
          if (st >= 1) scheibe(c, x + 4, y + 5, 1.5, GRUEN[0]);
        }
        scheibe(c, z.x, z.mitte, B * (0.7 + zu * 0.5), dz(GRUEN[3], 0.22 * (1 - Math.abs(zu * 2 - 1))));
      }, { z: 13 });
      s.shock(z.x, z.foot, { r: 26, ramp: GRUEN, th: 5, ab: 620 }); s.burst(z.x, z.mitte, { n: 18, ramp: GRUEN, v: [20, 80], auf: 60, ab: 640, s: [1, 2] });
    },
    // Healing Touch: eine leuchtende Hand legt sich auf den Helden, die Status-Zeichen fallen ab.
    touch(s, v, d, Z) {
      const { scheibe, kasten, k01, aus, dz } = stift(); const z = Z[0]; if (!z) return;
      s.ton(0, 'elem_holy', 0.55, 1.1); s.ton(380, 'status_remove', 0.7, 1); s.kreis(z.x, z.foot, { r: 30, d: 900, ramp: GRUEN });
      s.fx(950, (c, p, t) => {
        const a = aus(k01(t / 360)), y = z.top - 18 * s.k + (z.mitte - z.top + 16 * s.k) * a;
        scheibe(c, z.x, y, 17 + Math.sin(t / 80) * 2, dz(GRUEN[3], 0.3 * (p > 0.85 ? (1 - p) * 6 : 1)));
        if (p < 0.9 || (Math.floor(t / 66) & 1)) stempel(c, 'hand', z.x, y, 1);
      }, { z: 13 });
      const farben = ['#9544d5', '#c80000', '#1aedff', '#fad54a', '#a8a8a8'];
      farben.forEach((f, i) => {
        s.fx(520, (c, p) => { const r = (i - 2) * 9 * s.k; const x = z.x + r * (0.4 + p), y = z.mitte + p * p * 40 * s.k - Math.sin(p * Math.PI) * 10; kasten(c, x - 3, y - 3, 7, 7, FARBE.k); kasten(c, x - 2, y - 2, 5, 5, f); }, { ab: 380 + i * 45, z: 12 });
      });
      s.burst(z.x, z.mitte, { n: 24, ramp: GRUEN, v: [20, 90], auf: 40, ab: 420, s: [1, 2] });
    },
    // Revivification: Lichtsäule von oben, Federn regnen, Flügel entfalten sich, der Held richtet sich auf.
    reviv(s, v, d, Z) {
      const { RAMPE, kasten, scheibe, k01, lerp, aus, dz } = stift(); const z = Z[0]; if (!z) return;
      s.ton(0, 'elem_holy', 0.6, 0.8); s.ton(550, 'revive', 0.8, 1); s.ton(1000, 'booster_glitter', 0.5, 1.1);
      const B = 16 * s.k, oben = z.mitte - 130 * s.k;
      s.fx(1600, (c, p, t) => {
        const auf = aus(k01(t / 320)), zu = p > 0.82 ? (1 - p) * 5.5 : 1, w = B * auf * zu;
        const h = (z.foot - oben) * auf;
        kasten(c, z.x - w, z.foot - h, w * 2, h, dz(RAMPE.gold[1], 0.3));
        kasten(c, z.x - w * 0.55, z.foot - h, w * 1.1, h, dz(RAMPE.gold[0], 0.45));
        scheibe(c, z.x, z.foot, w * 1.6, dz(RAMPE.gold[2], 0.6), 0.32);
      }, { z: 6 });
      for (let i = 0; i < 9; i++) {
        const x0 = z.x + (i - 4) * 6 * s.k;
        s.fx(900, (c, p, t) => stempel(c, 'feder', x0 + Math.sin(t / 110 + i) * 5, lerp(oben + 40 * s.k, z.foot - 4, p), 1), { ab: 250 + i * 80, z: 12 });
      }
      s.fx(900, (c, p, t) => { const a = aus(k01(t / 260)); if (p > 0.85 && (Math.floor(t / 66) & 1)) return; stempel(c, 'fluege', z.x, z.mitte - 6 * s.k - a * 6, 1 + (a > 0.6 ? 1 : 0)); }, { ab: 560, z: 13 });
      s.shock(z.x, z.foot, { r: 40, ramp: RAMPE.gold, th: 8, ab: 620 }); s.burst(z.x, z.mitte, { n: 34, ramp: RAMPE.gold, v: [20, 110], auf: 90, ab: 640, s: [1, 2] });
    },
    // Virus: ein lila Virus fliegt zum Ziel, dockt an und zerplatzt in Tröpfchen.
    virus(s, v, d, Z) {
      const { scheibe, lerp, k01, dz } = stift(); const z = Z[0]; if (!z) return;
      s.ton(0, 'projectile', 0.5, 0.6); s.ton(480, 'poison', 0.8, 1);
      s.fx(620, (c, p, t) => {
        const a = k01(t / 480), x = lerp(v.x, z.x, a), y = lerp(v.mitte, z.mitte, a) - Math.sin(a * Math.PI) * 26 * s.k + Math.sin(t / 45) * 2;
        const dreh = Math.floor(t / 80) & 1;
        for (let j = 1; j <= 4; j++) scheibe(c, lerp(x, v.x, j * 0.07), lerp(y, v.mitte, j * 0.07) + Math.sin(t / 40 + j) * 2, 3.5 - j * 0.6, dz(LILA[2], 0.7 - j * 0.12));
        scheibe(c, x, y, 11, dz(LILA[3], 0.3));
        const b = bild('virus'), k = t > 480 ? 2 : 1;
        c.drawImage(b, 0, 0, b.width, b.height, Math.round(x - (b.width * k) / 2) + (dreh ? 1 : 0), Math.round(y - (b.height * k) / 2), b.width * k - (dreh ? 2 : 0), b.height * k);
      }, { z: 13 });
      s.burst(z.x, z.mitte, { n: 30, ramp: LILA, v: [30, 120], auf: 20, ab: 500, s: [1, 2] }); s.shock(z.x, z.foot, { r: 28, ramp: LILA, th: 5, ab: 500 });
      s.fx(500, (c, p) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; scheibe(c, z.x + Math.cos(a) * 14 * s.k, z.mitte + Math.sin(a) * 10 * s.k - p * 8, 2.5 * (1 - p) + 0.5, i & 1 ? LILA[2] : LILA[1]); } }, { ab: 560, z: 12 });
    },
    // Sickness: kränklicher lila Nebel über der Hand des Gegners, Karten sacken heraus.
    sickness(s, v, d, Z, H) {
      const { scheibe, lerp, k01, dz } = stift(); const h = H || { x: v.x, mitte: v.mitte - 80, foot: v.mitte - 70, top: v.mitte - 100, w: 60 };
      s.ton(0, 'elem_dark', 0.6, 0.9); s.ton(350, 'poison', 0.5, 0.7); s.ton(820, 'discard', 0.8, 0.9);
      const B = Math.max(30 * s.k, Math.min(h.w / 2, 70 * s.k));
      s.fx(350, (c, p) => scheibe(c, lerp(v.x, h.x, p), lerp(v.mitte, h.mitte, p), 5 + p * 7, dz(LILA[2], 0.7)), { z: 11 });
      s.fx(1100, (c, p, t) => {
        const a = k01(t / 260) * (p > 0.75 ? (1 - p) * 4 : 1);
        for (let i = 0; i < 14; i++) {
          const x = h.x + ((i / 13) * 2 - 1) * B + Math.sin(t / 220 + i * 2.3) * 6, y = h.mitte + Math.sin(t / 170 + i * 1.3) * 5 + (i & 1 ? -5 : 5);
          scheibe(c, x, y, 8 + (i % 3) * 3, dz(i % 3 === 0 ? LILA[3] : LILA[2], 0.55 * a), 0.7);
        }
        for (let i = 0; i < 6; i++) scheibe(c, h.x + Math.cos(t / 190 + i) * B * 0.8, h.mitte - ((t / 8 + i * 17) % 34) + 14, 2, a > 0.5 ? LILA[1] : null);
      }, { ab: 300, z: 12 });
      for (let i = 0; i < 3; i++) s.fx(520, (c, p, t) => { if (p > 0.8 && (Math.floor(t / 66) & 1)) return; stempel(c, 'karte', h.x + (i - 1) * 22 * s.k + Math.sin(t / 70) * 2, h.mitte + p * p * 34 * s.k, 1); }, { ab: 700 + i * 110, z: 13 });
    },
    // Plague: eine Pestwolke mit Fliegenschwarm zieht über das Feld des Gegners und legt sich auf jedes Ziel.
    plague(s, v, d, Z) {
      const { scheibe, kasten, lerp, k01, dz } = stift();
      s.ton(0, 'elem_acid', 0.6, 0.7); s.ton(250, 'elem_wind', 0.45, 0.6); s.ton(800, 'poison', 0.9, 0.85);
      const mitte = Z.length ? { x: Z.reduce((a, z) => a + z.x, 0) / Z.length, y: Z.reduce((a, z) => a + z.mitte, 0) / Z.length } : { x: v.x, y: v.mitte - 90 };
      const breit = Z.length ? Math.max(40, ...Z.map((z) => Math.abs(z.x - mitte.x) + 24)) : 60;
      s.fx(1700, (c, p, t) => {
        const a = k01(t / 650), ab = p > 0.78 ? (1 - p) * 4.5 : 1, cx = lerp(v.x, mitte.x, a), cy = lerp(v.mitte - 10, mitte.y - 18 * s.k, a), B = lerp(16, breit, a);
        for (let i = 0; i < 18; i++) {
          const u = i / 17 * 2 - 1;
          scheibe(c, cx + u * B + Math.sin(t / 260 + i) * 7, cy + Math.sin(t / 190 + i * 2) * 7 + (i & 1 ? -6 : 4), 10 + (i % 4) * 2.5, dz(i % 3 ? LILA[4] : LILA[3], 0.6 * ab), 0.65);
        }
        if (ab <= 0.3) return;
        for (let i = 0; i < 26; i++) {
          const w = t / (90 + (i % 5) * 14) + i * 1.9;
          const x = cx + Math.cos(w) * (B * (0.35 + (i % 7) / 9)), y = cy + Math.sin(w * 1.4) * (14 + (i % 4) * 5);
          kasten(c, x, y, 3, 2, FARBE.k);
          const fl = (Math.floor(t / 45) + i) & 1;
          kasten(c, x - 1, y - (fl ? 2 : 1), 2, 1, LILA[1]); kasten(c, x + 2, y - (fl ? 2 : 1), 2, 1, LILA[1]);
        }
      }, { z: 12 });
      Z.forEach((z, i) => { s.burst(z.x, z.mitte, { n: 16, ramp: LILA, v: [20, 80], auf: 40, ab: 800 + i * 40, s: [1, 2] }); s.shock(z.x, z.foot, { r: 24, ramp: LILA, th: 4, ab: 800 + i * 40 }); });
      s.ruck(820, 300, 2);
    },
  };

  const DAUER = { spark: 1000, flare: 1500, inferno: 1800, mend: 1300, touch: 1400, reviv: 1900, virus: 1300, sickness: 1600, plague: 1900 };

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
