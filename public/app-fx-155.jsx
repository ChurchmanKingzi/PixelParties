// ═════════════════════════════════════════════════════════════════
//  app-fx-155 — Blut-Karten: Opfer, Blutrausch, Trank, Ritualzeichen, Altar   (Pixelart auf der Film-Bühne, app-fx-136; Pinsel aus app-fx-152)
//
//  `ppBlutFx(d, { zone })`: Ereignis `play_blut_fx` mit `was`, `from`, `to[]`.
//  Typen: gwen (Blut strömt vom Opfer zu Gwen), rausch (Angriffswert steigt), trank (Opfer füllt die Flasche),
//  ritual (Zeichen springt aufs Ziel), altar (Blutschwall beim verstärkten Bleed-Schaden).
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const BLUT = ['#ffffff', '#ff491a', '#c80000', '#c80000', '#780000', '#520a0c'];
  const GOLD = ['#fffbd2', '#fad54a', '#f9ac20', '#be680e', '#8b5b04', '#5a3c14'];
  const GLAS = ['#ffffff', '#b6eff7', '#68c6fd', '#4580f6', '#0351c9'];
  const ROT = BLUT.slice(1), RAND = '#2a0404';

  const M = () => root.ppMalStift, F = () => root.ppFilmStift;

  /** Blutstropfen: Kugel mit Spitze entgegen der Flugrichtung (ux, uy). */
  function tropfen(c, x, y, r, ux, uy) {
    const { strang, kugel } = M();
    strang(c, x - ux * r * 2.6, y - uy * r * 2.6, x, y, Math.max(0.8, r * 0.7), ROT, RAND, true);
    kugel(c, x, y, r, ROT, RAND, true);
  }
  /** Blutstrom von a nach b im Bogen; `q` = Kopf des Stroms (0..1.5, hinter dem Ziel versiegt er). */
  function strom(c, a, b, q, hoch, k) {
    const { lerp, k01 } = F();
    for (let i = 0; i < 16; i++) {
      const u = q - i * 0.035; if (u <= 0 || u >= 1) continue;
      const ort = (w) => [lerp(a.x, b.x, w), lerp(a.mitte, b.mitte, w) - Math.sin(w * Math.PI) * hoch];
      const [x, y] = ort(u), [x2, y2] = ort(k01(u + 0.02)), L = Math.hypot(x2 - x, y2 - y) || 1;
      tropfen(c, x + Math.sin(i * 2.4) * 2 * k, y + Math.cos(i * 1.7) * 2 * k, Math.max(1, (3.6 - i * 0.18) * k), (x2 - x) / L, (y2 - y) / L);
    }
  }

  const SZENE = {
    // Gwen: das Opfer verströmt sich — das Blut fliegt im Bogen in die Heilige.
    gwen(s, v, d, Z) {
      const { k01 } = F(); const { schein } = M(); const z = Z[0]; if (!z) return;
      s.ton(0, 'slash', 0.8, 0.8); s.ton(120, 'damage', 0.6, 0.7); s.ton(560, 'elem_dark', 0.6, 1.2);
      s.fx(900, (c, p, t) => {
        schein(c, v.x, v.mitte, (8 + 10 * k01(1 - t / 250)) * s.k, BLUT[2], BLUT[4], 1 - k01((t - 200) / 300));
        strom(c, v, z, t / 520, 34 * s.k, s.k);
        const an = k01((t - 420) / 200); if (an > 0) schein(c, z.x, z.mitte, (10 + 12 * an) * s.k, BLUT[2], BLUT[4], an * (p > 0.8 ? (1 - p) * 5 : 1));
      }, { z: 13 });
      s.burst(v.x, v.mitte, { n: 26, ramp: ROT, v: [30, 150], auf: 40, ab: 0, s: [1, 2] });
      s.burst(z.x, z.mitte, { n: 16, ramp: ROT, v: [20, 80], auf: 40, ab: 560, s: [1, 2] });
    },
    // Rausch: rote Flammen lodern um Gwen, goldene Pfeile steigen auf (mehr Angriff).
    rausch(s, v) {
      const { k01, aus } = F(); const { flamme, schein, relief, stempel } = M();
      s.ton(0, 'war_horn', 0.45, 1.3); s.ton(80, 'buff', 0.8, 0.8);
      const PFEIL = ['....#....', '...###...', '..#####..', '.#######.', '#########', '...###...', '...###...', '...###...'];
      s.fx(850, (c, p, t) => {
        const a = aus(k01(t / 220)) * (p > 0.7 ? k01((1 - p) * 3.3) : 1);
        schein(c, v.x, v.mitte, 30 * s.k, BLUT[2], BLUT[4], 0.9 * a);
        for (const [dx, h, n] of [[-12, 30, 1], [0, 44, 2], [12, 32, 3]]) flamme(c, v.x + dx * s.k, v.foot, h * s.k * a, 6 * s.k, t + n * 130, n);
        for (const [dx, ab] of [[-17, 0], [1, 110], [16, 220]]) {
          const u = k01((t - ab) / 560); if (u <= 0 || u >= 1) continue;
          stempel(c, relief('blutpfeil', PFEIL, GOLD.slice(0, 5), '#332300'), v.x + dx * s.k, v.foot - 8 * s.k - u * 44 * s.k);
        }
      }, { z: 12 });
      s.shock(v.x, v.foot, { r: 34, ramp: ROT, th: 6, ab: 60 }); s.ruck(60, 240, 3);
    },
    // Trank: eine Flasche steht über dem Opfer, sein Blut steigt hinein und füllt sie.
    trank(s, v) {
      const { k01, aus } = F(); const { bild, stempel, ton, schwelle, schein } = M();
      s.ton(0, 'slash', 0.7, 0.9); s.ton(150, 'elem_water', 0.7, 0.8); s.ton(560, 'pull_sparkle', 0.7, 0.8);
      const W = 26, H = 35, G = 1.5;   // Grundform 17×23, anderthalbfach gerastert
      const flasche = (voll) => bild('blutflasche' + voll, W, H, (p) => {
        const drin = (X, Y) => { const x = X / G, y = Y / G; return (y >= 8 && ((x - 8) ** 2 + (y - 15) ** 2 <= 53)) || (y >= 3 && y < 10 && Math.abs(x - 8) <= 2); };
        for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
          const x = X / G, y = Y / G;
          if (y < 3) { if (Math.abs(x - 8) <= 3) p(ton(['#f4ae64', '#ca874e', '#9d612f', '#6e4421'], 0.8 - (x - 5) / 10, X, Y), X, Y); else if (Math.abs(x - 8) <= 3.7) p('#08060c', X, Y); continue; }
          if (!drin(X, Y)) { if (drin(X + 1, Y) || drin(X - 1, Y) || drin(X, Y + 1) || drin(X, Y - 1)) p('#08060c', X, Y); continue; }
          const spiegel = 22 - voll + (schwelle(X, 0) > 0.5 ? 0.7 : 0);
          if (y >= spiegel) p(ton(ROT, 0.85 - (x - 2) / 16 - (y - spiegel) / 40, X, Y), X, Y);
          else if (schwelle(X, Y) < 0.7) p(ton(GLAS, 0.75 - (x - 2) / 18, X, Y), X, Y);
          if (x >= 3.5 && x < 5 && y > 11 && y < 17) p('#ffffff', X, Y);
        }
      });
      s.fx(900, (c, p, t) => {
        const a = aus(k01(t / 200)), voll = Math.round(k01((t - 150) / 450) * 13), y = v.top - 8 * s.k - (1 - a) * 8;
        if (p > 0.82 && (Math.floor(t / 66) & 1)) return;
        schein(c, v.x, y, 20 * s.k, BLUT[2], BLUT[4], 0.8 * k01(voll / 13));
        stempel(c, flasche(voll), v.x, y);
        for (let i = 0; i < 6; i++) { const u = (t / 420 + i / 6) % 1; if (t > 140 && t < 640) tropfen(c, v.x + Math.sin(i * 2.1) * 8 * s.k * (1 - u), v.foot - 6 - u * (v.foot - 6 - y - 8), 1.6 * s.k, 0, -1); }
      }, { z: 13 });
      s.burst(v.x, v.top, { n: 18, ramp: ROT, v: [20, 90], auf: 40, ab: 600, s: [1, 2] });
    },
    // Ritual: ein Blutkreis flammt unter dem Tier auf, das Zeichen springt aufs Ziel.
    ritual(s, v, d, Z) {
      const { lerp, k01, aus } = F(); const { schein, strang, kugel } = M(); const z = Z[0]; if (!z) return;
      s.ton(0, 'elem_dark', 0.8, 0.9); s.ton(260, 'projectile', 0.6, 0.6); s.ton(520, 'slash', 0.8, 0.7);
      const zeichen = (c, x, y, r, w) => {
        const P = (i, q) => [x + Math.cos(w + i / q * Math.PI * 2) * r, y + Math.sin(w + i / q * Math.PI * 2) * r];
        for (let i = 0; i < 3; i++) { const [a, b] = P(i, 3), [e, f] = P(i + 1, 3); strang(c, a, b, e, f, 1.2 * s.k, ROT, RAND); }
        for (let i = 0; i < 12; i++) { const [a, b] = P(i, 12); kugel(c, x + (a - x) * 1.45, y + (b - y) * 1.45, 1.2 * s.k, ROT, RAND, true); }
      };
      s.fx(420, (c, p) => {
        const a = aus(k01(p * 2));
        schein(c, v.x, v.foot, 24 * s.k, BLUT[2], BLUT[4], a, 0.4);
        zeichen(c, v.x, v.mitte - 6 * s.k * a, (4 + 7 * a) * s.k, p * 3);
      }, { z: 12 });
      s.fx(320, (c, p) => {
        const q = p * p, x = lerp(v.x, z.x, q), y = lerp(v.mitte, z.mitte, q) - Math.sin(q * Math.PI) * 26 * s.k;
        schein(c, x, y, 16 * s.k, BLUT[2], BLUT[4], 0.8); zeichen(c, x, y, 8 * s.k, p * 8);
      }, { ab: 260, z: 13 });
      s.fx(480, (c, p) => {
        const ab = p > 0.55 ? k01((1 - p) * 2.2) : 1;
        schein(c, z.x, z.mitte, (14 + 8 * p) * s.k, BLUT[2], BLUT[4], ab);
        if (ab > 0.3) zeichen(c, z.x, z.mitte, (15 - 6 * aus(k01(p * 2))) * s.k, 0.5);
        for (let i = 0; i < 5; i++) tropfen(c, z.x + (i - 2) * 7 * s.k, z.mitte + 6 * s.k + p * p * (20 + (i % 3) * 9) * s.k, 1.8 * s.k * ab, 0, 1);
      }, { ab: 540, z: 14 });
      s.burst(z.x, z.mitte, { n: 24, ramp: ROT, v: [30, 140], auf: 30, ab: 540, s: [1, 2] }); s.ruck(540, 200, 3);
    },
    // Altar: ein Blutschwall steigt unter dem blutenden Ziel auf.
    altar(s, v) {
      const { k01, aus } = F(); const { schein, strang } = M();
      s.ton(0, 'elem_dark', 0.4, 1.6); s.ton(120, 'damage', 0.4, 0.6);
      s.fx(620, (c, p) => {
        const a = aus(k01(p * 2.5)), ab = p > 0.6 ? k01((1 - p) * 2.5) : 1;
        schein(c, v.x, v.foot, 30 * s.k, BLUT[2], BLUT[4], ab, 0.4);
        [[-13, 20], [-6, 32], [2, 26], [9, 36], [14, 18]].forEach(([dx, h]) => {
          const y = v.foot - h * s.k * a * ab; strang(c, v.x + dx * s.k, v.foot, v.x + dx * s.k, y, 1.6 * s.k, ROT, RAND, true); tropfen(c, v.x + dx * s.k, y - 2, 2 * s.k * ab, 0, -1);
        });
      }, { z: 11 });
      s.burst(v.x, v.foot, { n: 14, ramp: ROT, v: [20, 90], auf: 80, ab: 150, s: [1, 2] });
    },
  };

  const DAUER = { gwen: 1100, rausch: 1100, trank: 1100, ritual: 1150, altar: 750 };

  root.ppBlutFx = function (d, el) {
    try {
      const szene = d && SZENE[d.was];
      const ziele = d && Array.isArray(d.to) ? d.to : [];
      const start = d && (d.from ? el.zone(d.from) : ziele.length ? el.zone(ziele[0]) : null);
      if (!szene || !start || !root.ppFilmBuehne || !root.ppFilmStift || !root.ppMalStift) return false;
      const s = root.ppFilmBuehne(start, DAUER[d.was] || 1100);
      if (!s) return false;
      const v = s.ort(start), Z = ziele.map((t) => el.zone(t)).filter(Boolean).map((e) => s.ort(e));
      szene(s, v, d, Z);
      return s.los();
    } catch (e) { return false; }
  };
})(window);
