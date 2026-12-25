// ═════════════════════════════════════════════════════════════════
//  app-fx-146 — Tiefsee gegen Toras: die Animationen aus dem Werbefilm im Spiel (Spielgestalter 24.12.2026)   (Pixelart auf der Film-Bühne, app-fx-136)
//
//  `ppFx146Bandagen({ quelleEl, zielEl })`           Ereignis `play_mummy_wrap` { from, to } (Deepsea Mummy): blaue Bandagen schießen aus ihr heraus und wickeln das Ziel ein; die Betäubung fällt nach WICKEL_MS.
//  `<PpFx146Wickel>`                                 Bandagen an der Figur, solange diese Betäubung anhält (`statuses.stunned.optik === 'bandagen'` am Helden, `counters.stunOptik` an der Creature); danach reißen sie ab.
//  `ppFx146Werwolf({ quelleEl, zielEl })`            Ereignis `play_werewolf_maul` { from, to } (Deepsea Werewolf): die Figur springt aufs Ziel, schlägt dreimal zu und springt zurück; der dritte Hieb sitzt nach WOLF_MS.
//  `ppFx146Harpyie({ quelleEl, zielEl })`            Ereignis `play_harpy_feathers` { from, to } (Metal Harpyformer): sie steigt auf und jagt eine Salve glühender Metallfedern ins Ziel, die letzte explodiert nach HARPYIE_MS.
//  `ppFx146Tentakel({ quelleEl, zielEls })`          Ereignis `play_god_tentacles` { from, targets } (Dark Deepsea God): neben jedem Ziel brechen zwei grüne Tentakel aus dem Boden und schlagen nach TENTAKEL_MS zugleich zu.
//  `ppFx146Doom({ zielEls })`                        Ereignis `play_doom_explosions` { targets } (Book of Doom): Glut zieht sich an jedem Ziel zusammen, nach DOOM_MS explodieren alle zugleich.
//  `ppFx146Laden({ heldEl })`                        Ereignis `play_critical_charge` { owner, heroIdx } (Critical Strike): Kraft sammelt sich am Angreifer, der Anlauf folgt nach KRAFT_MS.
//  `ppFx146Kreuzhieb({ zoneEl })`                    Zonen-Animation `critical_slash` mit `wucht: true` (nur Critical Strike): der große goldene Kreuzhieb.
//  `ppFx146Merken({ zoneEl })` / `ppFx146Essenz({ quelleEl, zielEl })`  Ereignis `play_gift_essence` { phase, from, to } (Divine Gift of Sacrifice): `merken` hält das Bild des Opfers fest, `essenz` lässt es Pixel für Pixel
//                                                    in den Empfänger strömen; seine HP wachsen nach ESSENZ_MS.
//  `<PpFx146Kugeln>`                                 Deepsea Counter (`hero.deepseaCounters`, Siphem): Wasserkugeln kreisen um die Figur, in der oberen Bahnhälfte hinter ihr; neue tropfen herein, verbrauchte steigen auf.
//  Jede Funktion meldet `false`, wenn sie nicht laufen kann (Animationen aus, Retro, reduzierte Bewegung, Zone fehlt); dann spielt app-board die bisherigen Bilder zum selben Zeitpunkt.
//  Die Wartezeiten stehen auch in `cards/effects/_film-szenen-shared.js`; `test/film-animationen.test.js` vergleicht sie.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const T = { WICKEL_MS: 620, WOLF_MS: 860, HARPYIE_MS: 1180, TENTAKEL_MS: 760, DOOM_MS: 520, KRAFT_MS: 560, ESSENZ_MS: 1000 };
  root.PP_FX146 = T;
  if (!root.ppFilmStift) return;
  const { RAMPE, dz, kasten, scheibe, ring, flaeche, lerp, rr, ri, k01, aus, ueber } = root.ppFilmStift;
  const { feuer: FEUER, blut: BLUT, gold: GOLD, wasser: WASSER, weiss: WEISS, stein: STEIN } = RAMPE, W2 = Math.PI * 2, weich = (t) => t * t * (3 - 2 * t);
  const GRUEN = ['#ffffff', '#b3f9b8', '#66ff71', '#00cc50', '#167927', '#1a4128'], BAND = ['#ffffff', '#66a1a1', '#2d4362', '#223962', '#170b28'], TANG = ['#0a1a04', '#1a4128', '#1a4128', '#29663f', '#3b9159', '#92d3a9'];
  const sicher = (fn) => function (o) { try { return !!fn(o || {}); } catch (e) { return false; } };

  /** Wie `s.ort`, aber an der Figur gemessen: sie steht mit den Füßen auf der KartenMITTE, Treffer und Druckwellen gehören also höher als die Mitte der Zone. Ohne Figur die Zone selbst. */
  function ort(s, el) {
    const o = s.ort(el), pl = el._ppFigurPlatz, cv = pl && pl.isConnected && pl.style.display !== 'none' && pl.querySelector('canvas.hero-idle-canvas'); if (!cv || !cv.width) return o;
    const q = cv.getBoundingClientRect(); if (!q.height) return o; const foot = o.mitte + 1; return { ...o, foot, mitte: foot - Math.max(8 * s.k, Math.min(15 * s.k, q.height / s.S * 0.42)), figur: true };
  }
  /** Deckende Pixel der Figur einer Zone in Zellen der Bühne: [x, y, Farbe, Höhe 0 oben … 1 unten]; ohne Figur leer. */
  function umriss(s, el) {
    const pl = el._ppFigurPlatz, cv = pl && pl.isConnected && pl.querySelector('canvas.hero-idle-canvas'), P = []; if (!cv || !cv.width) return P;
    try {
      const q = cv.getBoundingClientRect(), w = Math.max(1, Math.round(q.width / s.S)), h = Math.max(1, Math.round(q.height / s.S)), m = document.createElement('canvas'); m.width = w; m.height = h; const x = m.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; x.drawImage(cv, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h).data, X = Math.round(q.left / s.S), Y = Math.round(q.top / s.S); for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] > 120) P.push([X + i % w, Y + Math.floor(i / w), `rgb(${d[i * 4]},${d[i * 4 + 1]},${d[i * 4 + 2]})`, Math.floor(i / w) / h]);
    } catch (e) { /* Bild nicht lesbar */ }
    return P;
  }
  const aufleuchten = (s, P, ab, d, farbe) => s.fx(d, (c) => { c.fillStyle = farbe; for (const [x, y] of P) c.fillRect(x, y, 1, 1); }, { ab, z: 11 });
  /** Gebogener Hieb durch (x, y): fegt in `d` ms von einem Ende zum anderen. */
  function hieb(s, x, y, o) {
    const { l = 60, w = -0.6, th = 8, ramp = WEISS, d = 260, ab = 0 } = o, L = l * s.k, D = th * s.k, ca = Math.cos(w), sa = Math.sin(w);
    s.fx(d, (c, p) => { const a = k01(p / 0.3), b = k01((p - 0.25) / 0.75), form = (m) => { const U = [], N = []; for (let i = 0; i <= 12; i++) { const u = lerp(-1 + 2 * b, -1 + 2 * a, i / 12), q = 1 - u * u, br = D * m * q * (1 - b * 0.7), cv = q * L * 0.1; U.push([x + u * L * ca - (cv + br) * sa, y + u * L * sa + (cv + br) * ca]); N.unshift([x + u * L * ca - cv * sa, y + u * L * sa + cv * ca]); } return U.concat(N); }; flaeche(c, form(1.6), dz(ramp[3], 0.8)); flaeche(c, form(1.1), ramp[1]); flaeche(c, form(0.6), ramp[0]); }, { ab, z: 13 });
  }
  /** Feuerball aus vielen Kugeln, der aufreißt und zu Rauch wird. */
  function feuerball(s, x, y, r0, ab) {
    const r = r0 * s.k, K = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * W2 + rr(-0.3, 0.3), q = i ? rr(0.3, 0.85) : 0; return [Math.cos(a) * q, Math.sin(a) * q * 0.8 - 0.1, rr(0.38, 0.62), rr(0, 80)]; });
    s.fx(680, (c, p, t) => {
      if (t < 40) { scheibe(c, x, y, r * 0.8, FEUER[0]); return; }
      for (const [m, f, v, bis] of [[1.12, FEUER[6], 0, 560], [1, FEUER[5], 0, 540], [0.82, FEUER[4], 0, 430], [0.64, FEUER[3], 10, 340], [0.48, FEUER[2], 20, 270], [0.3, FEUER[0], 30, 180]]) for (const [dx, dy, g, d] of K) { const u = t - v - d; if (u < 0 || t > bis + d) continue; const e = aus(k01(u / 240)), rest = k01((bis + d - t) / 180); scheibe(c, x + dx * r * (0.5 + e * 0.7), y + dy * r * (0.5 + e * 0.7) - u * 0.01, r * g * m * (0.35 + 0.75 * e) * (0.5 + 0.5 * rest), dz(f, 0.35 + rest)); }
    }, { ab, z: 12 });
    s.burst(x, y, { n: 60, ramp: FEUER, v: [80, 300], s: [1, 4], auf: 45, g: 240, ab: ab + 30 }); s.rauch(x, y, { n: 8, ab: ab + 280, auf: 30 }); s.stern(x, y, { r: r0 * 1.5, ramp: FEUER, d: 190, ab });
  }
  /** Taktet die echte Figur: `schritt(t, fig)` je Bild bis `ende` ms, danach steht sie wieder an ihrem Platz. */
  function fuehre(fig, ende, schritt) {
    if (!fig) return; const t0 = performance.now(), raf = root.ppTaktRaf || root.requestAnimationFrame; let bild = -1;
    const lauf = () => { const t = performance.now() - t0; if (fig.beendet) return; if (!fig.lebt() || t >= ende) { fig.ende(); return; } const n = Math.floor(t / 33.4); if (n !== bild) { bild = n; try { schritt(t, fig); } catch (e) { fig.ende(); return; } } raf(lauf); };
    lauf(); setTimeout(() => { try { fig.ende(); } catch (e) { /* schon frei */ } }, ende + 500);
  }
  /** Figur auf ihrem Weg (p 0…1) um `hoch` Bildpunkte angehoben (Sprung, Aufsteigen). */
  function hebe(fig, p, hoch, z) { fig.pose({ p, ...z }); const v = fig.vek || { x: 0, y: 0 }; if (fig.platz) fig.platz.style.translate = `${Math.round(v.x * p + (z && z.neben ? z.neben * p * (v.a ? v.a.w : 60) : 0) + (z && z.wackeln || 0))}px ${Math.round(v.y * p - hoch)}px`; }

  // ── Deepsea Mummy: Bandagen ──
  root.ppFx146Bandagen = sicher((o) => {
    if (!o.quelleEl || !o.zielEl) return false;
    const FLUG = 330, TAKT = 58, N = 6, HALT = 620, s = root.ppFilmBuehne(o.zielEl, N * TAKT + HALT + 700); if (!s) return false;
    const a = ort(s, o.quelleEl), b = ort(s, o.zielEl), k = s.k, x0 = a.x, y0 = a.mitte - 3 * k, lang = Math.hypot(b.x - a.x, b.mitte - a.mitte), weit = Math.min(1, lang / 110);
    const S = Array.from({ length: N }, (_, i) => ({ ab: i * TAKT, kx: rr(-46, 46) * k * weit, ky: -rr(20, 64) * k * weit, tx: rr(-6, 6) * k, ty: lerp(11, -10, i / (N - 1)) * k, ph: rr(0, 6) }));
    const punkt = (q, u, t) => { const mx = (x0 + b.x) / 2 + q.kx, my = Math.min(y0, b.mitte) + q.ky * 0.5, w = Math.sin(u * 15 - t / 55 + q.ph) * 4 * k * Math.sin(u * Math.PI), v = 1 - u; return [v * v * x0 + 2 * v * u * mx + u * u * (b.x + q.tx) + w, v * v * y0 + 2 * v * u * my + u * u * (b.mitte + q.ty) + w * 0.5]; };
    s.fx(N * TAKT + HALT + 320, (c, p, t) => {
      for (const q of S) { const u1 = aus(k01((t - q.ab) / FLUG)), u0 = k01((t - q.ab - HALT) / 300) ** 3; if (u1 <= 0 || u0 >= 1) continue; const n = Math.max(24, Math.ceil(lang * 1.3));   // lückenlos auch quer übers Brett
        for (const lage of [0, 1]) for (let i = 0; i <= n; i++) { const u = lerp(u0, u1, i / n), [x, y] = punkt(q, u, t), dreh = Math.sin(u * 11 - t / 130 + q.ph), br = (2 + Math.round(Math.abs(dreh) * 2)) * Math.max(0.8, k); if (!lage) kasten(c, x - 2, y - br / 2 - 1, 4, br + 2, BAND[4]); else { kasten(c, x - 1, y - br / 2, 2, br, dreh > 0 ? BAND[1] : BAND[2]); if (dreh > 0.3 && i % 7 === 0) kasten(c, x - 1, y - br / 2, 2, 1, BAND[0]); if (dreh < -0.3 && i % 5 === 0) kasten(c, x - 1, y - br / 2, 1, br, BAND[3]); } } }
    }, { z: 13 });
    s.kreis(a.x, a.foot, { r: 34, d: 900, ramp: WASSER, n: 6, sp: 3 });
    S.forEach((q, i) => { s.burst(b.x + q.tx, b.mitte + q.ty, { n: 9, ramp: WASSER, v: [30, 120], ab: q.ab + FLUG }); s.ton(q.ab, 'booster_card_whoosh', 0.45, 1.2 + i * 0.06); if (i % 2 === 0) s.ton(q.ab + FLUG - 40, 'booster_strip', 0.5, 1 + i * 0.06); });
    s.um(T.WICKEL_MS, () => { s.stern(b.x, b.mitte, { r: 34, ramp: WASSER }); s.shock(b.x, b.foot, { r: 58, ramp: WASSER, th: 8 }); }); s.ton(0, 'elem_dark', 0.5, 1.3); s.ton(T.WICKEL_MS, 'attack_ram', 0.5, 0.85); s.ruck(T.WICKEL_MS, 260, 2.5);
    return s.los();
  });

  // ── Deepsea Werewolf: Sprung und drei Prankenhiebe ──
  root.ppFx146Werwolf = sicher((o) => {
    if (!o.quelleEl || !o.zielEl) return false;
    const AB = 150, AN = 500, TAKT = 180, HEIM = T.WOLF_MS + 160, WEG = 360, s = root.ppFilmBuehne(o.zielEl, T.WOLF_MS + 900); if (!s) return false;
    const a = ort(s, o.quelleEl), b = ort(s, o.zielEl), k = s.k, P = umriss(s, o.zielEl), m0 = b.x >= a.x ? 1 : -1, neben = -m0 * 0.5;   // er landet NEBEN dem Ziel, auf der Seite, von der er kommt
    const fig = root.ppFx27Figur ? root.ppFx27Figur(o.quelleEl, o.zielEl, { art: 'std' }) : null, hoch = Math.min(70, 26 + Math.hypot(b.x - a.x, b.y - a.y) * 0.3) * k * s.S * 0.6;
    fuehre(fig, HEIM + WEG + 40, (t, f) => {
      if (t < AB) return hebe(f, 0, 0, { laden: true, wackeln: t > 70 ? (Math.floor(t / 34) & 1 ? 1 : -1) : 0 });
      if (t < AN) { const u = (t - AB) / (AN - AB); return hebe(f, weich(u), Math.sin(u * Math.PI) * hoch, { neben }); }
      if (t < HEIM) { const q = (t - AN) % TAKT; return hebe(f, 1, q < 70 ? 4 : 0, { neben: neben * (t < T.WOLF_MS + 60 && q < 70 ? 0.55 : 1) }); }   // bei jedem Hieb ein Satz ans Ziel heran
      const u = k01((t - HEIM) / WEG); hebe(f, 1 - weich(u), Math.sin(u * Math.PI) * hoch, { neben });
    });
    s.rauch(a.x, a.foot, { n: 7, ab: AB, auf: 8 }); s.shock(a.x, a.foot, { r: 32, ramp: WASSER, th: 5, ab: AB }); s.ton(0, 'jumpscare', 0.2, 1.6); s.ton(AB, 'elem_wind', 0.55, 1.5); s.ton(AN - 20, 'footstep', 0.8, 0.7);
    for (let i = 0; i < 3; i++) {
      const t = T.WOLF_MS - (2 - i) * TAKT, m = (i & 1 ? -1 : 1) * m0, r = i === 2 ? WEISS : BLUT;
      for (let j = -1; j <= 1; j++) hieb(s, b.x + j * 8 * k * m, b.mitte + j * 2 * k, { l: 38, w: 1.05 * m, ramp: r, th: 6, d: 260, ab: Math.max(0, t - 60 + (j + 1) * 22) });
      s.burst(b.x, b.mitte, { n: 26 + i * 8, ramp: BLUT, v: [60, 230], auf: 35, g: 260, boden: b.foot + 4, ab: t }); s.stern(b.x, b.mitte, { r: 20 + i * 9, ramp: BLUT, d: 160, ab: t }); aufleuchten(s, P, t, 50, WEISS[0]); s.ruck(t, 200, 2 + i * 1.5); s.ton(t - 40, 'slash', 0.8, 1.05 - i * 0.12); s.ton(t, 'attack_ram', 0.45, 1.1 - i * 0.1);
    }
    s.shock(b.x, b.foot, { r: 60, ramp: BLUT, th: 8, ab: T.WOLF_MS });
    if (fig) { s.ton(HEIM, 'elem_wind', 0.35, 1.3); s.ton(HEIM + WEG, 'footstep', 0.7, 0.85); s.shock(a.x, a.foot, { r: 28, ramp: WASSER, th: 4, ab: HEIM + WEG }); }
    return s.los();
  });

  // ── Metal Harpyformer: Salve aus Metallfedern ──
  const FORM = [1, 1, 2, 3, 4, 4, 3, 2, 1];
  function feder(c, x, y, a, g) {   // ohne gedrehtes Bild: jede Zelle liegt auf dem Raster
    const ca = Math.cos(a), sa = Math.sin(a), n = Math.max(5, Math.round(9 * g)), dick = (i) => FORM[Math.min(8, Math.floor((i + n) / (2 * n + 1) * 9))] * g;
    for (let i = -n; i <= n; i++) { const w = dick(i) + 2; kasten(c, x + ca * i - w / 2, y + sa * i - w / 2, w, w, FEUER[4]); }
    for (let i = -n; i <= n; i++) { const w = Math.max(1, dick(i)); kasten(c, x + ca * i - w / 2, y + sa * i - w / 2, w, w, i > n * 0.6 ? FEUER[0] : i < -n * 0.6 ? FEUER[2] : (i + n) % 4 === 0 ? STEIN[3] : STEIN[1]); }
  }
  root.ppFx146Harpyie = sicher((o) => {
    if (!o.quelleEl || !o.zielEl) return false;
    const N = 9, TAKT = 46, FLUG = 300, LOS = T.HARPYIE_MS - FLUG - (N - 1) * TAKT, AUF = 280, HEIM = T.HARPYIE_MS + 220, WEG = 300, s = root.ppFilmBuehne(o.zielEl, T.HARPYIE_MS + 1100); if (!s) return false;
    const a = ort(s, o.quelleEl), b = ort(s, o.zielEl), k = s.k, P = umriss(s, o.zielEl), hoch = Math.max(4, Math.min(22 * k, a.mitte - 26 * k)), Y = a.mitte - 6 * k - hoch, r = 24 * k;
    const fig = root.ppFx27Figur ? root.ppFx27Figur(o.quelleEl, o.zielEl, { art: 'jet' }) : null;
    fuehre(fig, HEIM + WEG + 40, (t, f) => { const e = t < AUF ? ueber(k01(t / AUF)) : t < HEIM ? 1 : 1 - weich(k01((t - HEIM) / WEG)); hebe(f, 0, (hoch * e + (t > AUF && t < HEIM ? Math.sin(t / 150) * 2 : 0)) * s.S * 0.8, { wackeln: t > LOS && t < LOS + N * TAKT ? (Math.floor(t / 34) & 1 ? 1 : -1) : 0 }); });
    s.kreis(a.x, a.foot, { r: 32, d: 1000, ramp: FEUER, n: 6, sp: 3 }); s.rauch(a.x, a.foot, { n: 6 }); s.ladung(a.x, Y, { n: 44, d: LOS, ramp: FEUER, r: 56 });
    const F = Array.from({ length: N }, (_, i) => ({ w: -Math.PI * (i + 0.5) / N, ab: LOS + i * TAKT }));
    s.fx(T.HARPYIE_MS + 20, (c, p, t) => F.forEach((q, i) => {
      const e = ueber(k01((t - 90 - i * 22) / 220)), fx = a.x + Math.cos(q.w) * r * e, fy = Y + Math.sin(q.w) * r * e, g = Math.max(0.6, k); if (t < q.ab) { if (t > 90 + i * 22) feder(c, fx, fy, q.w, g); return; }
      const u = k01((t - q.ab) / FLUG); if (u >= 1) return; const v = u * u * 0.55 + u * 0.45, mx = lerp(fx, b.x, 0.3) + Math.cos(q.w) * 30 * k, my = Math.min(fy, b.mitte) - 10 * k, tx = b.x + (i % 3 - 1) * 5 * k, ty = b.mitte + (i % 4 - 1.5) * 4 * k, B = (j) => [(1 - j) ** 2 * fx + 2 * (1 - j) * j * mx + j * j * tx, (1 - j) ** 2 * fy + 2 * (1 - j) * j * my + j * j * ty], A = B(v), Z = B(Math.min(1, v + 0.03));
      feder(c, A[0], A[1], Math.atan2(Z[1] - A[1], Z[0] - A[0]), g); for (let j = 0; j < 2; j++) s.teil({ x: A[0] + rr(-2, 2), y: A[1] + rr(-2, 2), vx: rr(-12, 12), vy: rr(-18, 12), g: -10, ramp: FEUER, L: rr(160, 400), s: ri(1, 3) });
    }), { z: 13 });
    F.forEach((q, i) => { const t = q.ab + FLUG; s.burst(b.x + (i % 3 - 1) * 5 * k, b.mitte + (i % 4 - 1.5) * 4 * k, { n: 9, ramp: i & 1 ? FEUER : WEISS, v: [50, 190], s: [1, 2], ab: t }); if (i % 2 === 0) aufleuchten(s, P, t, 34, WEISS[0]); s.ton(q.ab, 'projectile', 0.35, 1.5 + (i % 3) * 0.1); if (i % 2 === 0) s.ton(t - 10, 'slash', 0.3, 1.5 + (i % 4) * 0.08); });
    s.um(T.HARPYIE_MS, () => { feuerball(s, b.x, b.mitte, 22, 0); s.shock(b.x, b.foot, { r: 78, ramp: FEUER, th: 11 }); }); s.ruck(T.HARPYIE_MS, 460, 5);
    s.ton(0, 'phoenix_cry', 0.5, 1.2); s.ton(0, 'elem_wind', 0.45, 1.2); s.ton(T.HARPYIE_MS - 10, 'explosion_big', 0.75, 1.15); s.ton(T.HARPYIE_MS - 10, 'heavy_impact', 0.5, 0.85); if (fig) s.ton(HEIM + WEG, 'footstep', 0.5, 0.9);
    return s.los();
  });

  // ── Dark Deepsea God: Tentakel ──
  root.ppFx146Tentakel = sicher((o) => {
    const Z = (o.zielEls || []).filter(Boolean); if (!Z.length) return false;
    const AUF = 360, HIEB = 110, DROH = T.TENTAKEL_MS - AUF - HIEB, HALT = 300, WEG = 340, s = root.ppFilmBuehne(o.quelleEl || Z[0], T.TENTAKEL_MS + HALT + WEG + 500); if (!s) return false;
    const k = s.k, wenig = Z.length > 5;
    if (o.quelleEl) { const q = ort(s, o.quelleEl); s.kreis(q.x, q.foot, { r: 52, d: 1100, ramp: GRUEN, n: 8, sp: 3 }); s.ladung(q.x, q.mitte, { n: 40, d: 420, ramp: GRUEN, r: 70 }); }
    Z.forEach((el) => {
      const b = ort(s, el), P = umriss(s, el), held = b.h > 0 && el.hasAttribute('data-hero-zone'), hoch = (held ? 58 : 46) * k, by = b.foot + 2;
      for (const m of [-1, 1]) {
        const bx = b.x + m * 17 * k, ph = rr(0, 6), n = wenig ? 26 : 34, zx = b.x - m * 6 * k, zy = b.foot - 6 * k, ab = m > 0 ? 40 : 0;
        s.fx(T.TENTAKEL_MS + HALT + WEG - ab, (c, p, t0) => {
          const t = t0 + ab, steh = ueber(k01(t0 / (AUF - ab))), droh = weich(k01((t - AUF * 0.7) / DROH)), h = k01((t - AUF - DROH) / HIEB) ** 3, weg = k01((t - T.TENTAKEL_MS - HALT) / WEG) ** 3, K = Math.min(1.08, steh) * (1 - weg), loch = k01(t0 / 130) * (1 - k01((weg - 0.6) / 0.4));
          scheibe(c, bx, by, 10 * k * loch, TANG[0], 0.36); scheibe(c, bx, by, 8.5 * k * loch, WASSER[5], 0.36); ring(c, bx, by, (5 + (t / 60) % 5) * k * loch, 1, dz(WASSER[3], 0.8), 0.36); ring(c, bx, by, 10 * k * loch, 1, WASSER[4], 0.36);
          const punkt = (u) => { const v = 1 - u, ax = bx + (Math.sin(u * 4.4 + t / 170 + ph) * 5 * k * u + m * (7 * u + droh * 18 * u * u) * k) * K, ay = by - hoch * K * u * (1 - droh * 0.16 * u), zxu = v * v * bx + 2 * v * u * (bx + m * 3 * k) + u * u * zx, zyu = v * v * by + 2 * v * u * (by - hoch * 0.9 * K) + u * u * zy, e = h * (1 - weg); return [lerp(ax, zxu, e), lerp(ay, zyu, e)]; };
          const M = Array.from({ length: n + 1 }, (_, i) => { const q = punkt(i / n); return [q[0], q[1], lerp(5.2, 1.3, (i / n) ** 0.85) * k * Math.min(1, K * 1.7)]; });
          c.save(); c.beginPath(); c.rect(bx - 200, by - 400, 400, 401 + Math.round(1.6 * k)); c.clip();   // er kommt AUS dem Loch: unter dem Wasserrand ist nichts von ihm zu sehen
          for (const [x, y, r] of M) scheibe(c, x, y, r + 1, TANG[0]); for (const [x, y, r] of M) scheibe(c, x, y, r, TANG[1]); for (const [x, y, r] of M) scheibe(c, x + m * r * 0.16, y - r * 0.1, r * 0.74, TANG[2]); for (const [x, y, r] of M) scheibe(c, x + m * r * 0.34, y - r * 0.22, r * 0.42, dz(TANG[3], 0.75));
          M.forEach(([x, y, r], i) => { if (r < 1.8) return; if (i % 4 === 1) kasten(c, x + m * r * 0.5 - 0.5, y - r * 0.5, 2, 1, TANG[4]); if (i % 4 === 3) { const X = x - m * r * 0.55; scheibe(c, X, y, Math.max(1, r * 0.27), TANG[0]); kasten(c, X - 0.5, y - 0.5, 1, 1, TANG[5]); } }); c.restore();
          for (let i = -4; i <= 4; i++) kasten(c, bx + i * 1.7 * k, by + Math.round(1.6 * k) + ((i + Math.floor(t / 90)) & 1), 2, 1, loch > 0.5 ? WASSER[(i + Math.floor(t / 90)) & 1 ? 2 : 3] : null);
          if (t0 < AUF && Math.random() < 0.6) s.teil({ x: bx + rr(-8, 8) * k, y: by, vx: rr(-30, 30) * k, vy: -rr(30, 130) * k, g: 300 * k, ramp: WASSER, L: rr(260, 560), s: ri(1, 2) });
        }, { ab, z: m > 0 ? 12.5 : 12 });
        s.burst(bx, by, { n: wenig ? 10 : 18, ramp: WASSER, v: [30, 130], auf: 70, g: 320, flach: 0.5, ab });
      }
      aufleuchten(s, P, T.TENTAKEL_MS, 70, WEISS[0]); s.burst(b.x, b.foot - 2 * k, { n: wenig ? 20 : 34, ramp: STEIN, v: [50, 220], auf: 70, g: 400, flach: 0.6, s: [1, 4], boden: by + 3, ab: T.TENTAKEL_MS }); s.burst(b.x, b.foot - 5 * k, { n: wenig ? 12 : 24, ramp: GRUEN, v: [50, 200], auf: 30, ab: T.TENTAKEL_MS });
      s.shock(b.x, by, { r: 50, ramp: GRUEN, th: 8, ab: T.TENTAKEL_MS }); s.stern(b.x, b.foot - 6 * k, { r: 25, ramp: GRUEN, d: 170, ab: T.TENTAKEL_MS }); s.rauch(b.x, by, { n: 4, ab: T.TENTAKEL_MS + 50 });
    });
    s.ruck(80, 420, 1.5); s.ruck(T.TENTAKEL_MS, 620, 7); s.ton(0, 'elem_water', 0.7, 0.8); s.ton(60, 'elem_dark', 0.6, 0.7); s.ton(AUF + DROH - 60, 'elem_wind', 0.7, 0.7); s.ton(T.TENTAKEL_MS - 10, 'heavy_impact', 0.9, 0.55); s.ton(T.TENTAKEL_MS - 10, 'explosion_big', 0.55, 0.75); s.ton(T.TENTAKEL_MS, 'elem_water', 0.7, 0.6); s.ton(T.TENTAKEL_MS + HALT, 'elem_water', 0.35, 0.9);
    return s.los();
  });

  // ── Critical Strike ──
  root.ppFx146Doom = sicher((o) => {
    const Z = (o.zielEls || []).filter(Boolean); if (!Z.length) return false;
    const D = T.DOOM_MS, s = root.ppFilmBuehne(Z[0], D + 1500); if (!s) return false;
    const k = s.k, viele = Z.length > 5;
    Z.forEach((el, i) => {
      const b = ort(s, el), P = umriss(s, el);
      s.ladung(b.x, b.mitte, { n: viele ? 16 : 30, d: D - 60, ramp: FEUER, r: 40 });
      s.fx(D, (c, p, t) => { const q = p * p * 8 * k; if (q < 1) return; scheibe(c, b.x, b.mitte, q + 2 + (Math.floor(t / 50) & 1), dz(FEUER[4], 0.6)); scheibe(c, b.x, b.mitte, q, FEUER[2]); scheibe(c, b.x, b.mitte, q * 0.5, FEUER[0]); }, { z: 12 });
      feuerball(s, b.x, b.mitte, 24, D); aufleuchten(s, P, D, 60, WEISS[0]); s.shock(b.x, b.foot, { r: 62, ramp: FEUER, th: 9, ab: D });
      if (!viele) for (const [m, ab] of [[-1, 210], [1, 350]]) { feuerball(s, b.x + m * rr(6, 11) * k, b.mitte + rr(-10, 4) * k, 13, D + ab + i * 30); if (i < 2) s.ton(D + ab + i * 30, 'explosion_big', 0.25, 1.25 + i * 0.08); }
    });
    s.ruck(D, 560, 6); s.ton(0, 'booster_buildup', 0.4, 1.3); s.ton(0, 'elem_fire', 0.4, 0.75); s.ton(D - 10, 'explosion_big', 0.9, 0.88); s.ton(D - 10, 'heavy_impact', 0.7, 0.65);
    return s.los();
  });
  root.ppFx146Laden = sicher((o) => {
    if (!o.heldEl) return false; const D = T.KRAFT_MS, s = root.ppFilmBuehne(o.heldEl, D + 900); if (!s) return false;
    const a = ort(s, o.heldEl), P = umriss(s, o.heldEl), y = a.mitte - 4 * s.k;
    s.kreis(a.x, a.foot, { r: 42, d: D + 500, ramp: GOLD, n: 7, sp: 3 }); s.ladung(a.x, y, { n: 110, d: D, ramp: GOLD, r: 84 }); for (let i = 0; i < 26; i++) s.teil({ x: a.x + rr(-16, 16) * s.k, y: a.foot + rr(-3, 4), vx: rr(-6, 6), vy: -rr(40, 130) * s.k, g: -20, ramp: GOLD, L: rr(260, 520), s: ri(1, 2), ab: rr(80, D) });
    for (const t of [D * 0.55, D * 0.8]) aufleuchten(s, P, t, 40, GOLD[1]); s.stern(a.x, y, { r: 30, ramp: GOLD, d: 170, ab: D - 60 }); s.shock(a.x, a.foot, { r: 60, ramp: GOLD, th: 8, ab: D - 60 }); s.ruck(D * 0.4, D * 0.6, 1.2);
    s.ton(0, 'booster_buildup', 0.45, 1.6); s.ton(D - 70, 'pull_reveal', 0.45, 1.1); return s.los();
  });
  root.ppFx146Kreuzhieb = sicher((o) => {
    if (!o.zoneEl) return false; const TR = 170, s = root.ppFilmBuehne(o.zoneEl, 1500); if (!s) return false;
    const b = ort(s, o.zoneEl), k = s.k, y = b.mitte - 2 * k, P = umriss(s, o.zoneEl);
    hieb(s, b.x, y, { l: 118, w: -0.7, ramp: GOLD, th: 15, d: 340, ab: TR - 100 }); hieb(s, b.x, y, { l: 104, w: 0.8, ramp: WEISS, th: 11, d: 320, ab: TR });
    s.um(TR, () => { s.stern(b.x, y, { r: 58, ramp: GOLD, d: 220 }); s.burst(b.x, y, { n: 100, ramp: GOLD, v: [70, 330], s: [1, 4] }); s.burst(b.x, y, { n: 36, ramp: BLUT, v: [50, 210] }); s.shock(b.x, b.foot, { r: 104, ramp: GOLD, th: 12, d: 620 }); s.shock(b.x, b.foot, { r: 66, ramp: WEISS, th: 6, d: 460, ab: 70 }); s.rauch(b.x, b.foot, { n: 7, ab: 160 }); });
    aufleuchten(s, P, TR, 90, WEISS[0]); aufleuchten(s, P, TR + 90, 60, BLUT[2]); s.ruck(TR, 520, 8);
    s.ton(TR - 100, 'slash', 0.8, 0.85); s.ton(TR - 10, 'critical_strike', 0.95, 0.88); s.ton(TR - 10, 'heavy_impact', 0.7, 0.8); return s.los();
  });

  // ── Divine Gift of Sacrifice: die Essenz des Opfers ──
  const merk = new WeakMap();
  root.ppFx146Merken = sicher((o) => { if (!o.zoneEl) return false; const s = root.ppFilmBuehne(o.zoneEl, 100); if (!s) return false; ort(s, o.zoneEl); const P = umriss(s, o.zoneEl); if (P.length) merk.set(o.zoneEl, { P, S: s.S, t: performance.now(), r: s.a0 }); return true; });
  root.ppFx146Essenz = sicher((o) => {
    if (!o.quelleEl || !o.zielEl) return false; const s = root.ppFilmBuehne(o.zielEl, T.ESSENZ_MS + 1500); if (!s) return false;
    const a = ort(s, o.quelleEl), b = ort(s, o.zielEl), k = s.k, M = merk.get(o.quelleEl), nah = M && M.S === s.S && performance.now() - M.t < 60000, r = o.quelleEl.getBoundingClientRect(), dx = nah ? Math.round((r.left - M.r.left) / s.S) : 0, dy = nah ? Math.round((r.top - M.r.top) / s.S) : 0; merk.delete(o.quelleEl);
    let P = nah ? M.P.map(([x, y, f, v]) => [x + dx, y + dy, f, v]) : Array.from({ length: 150 }, () => { const v = Math.random(); return [a.x + rr(-9, 9) * k, a.mitte + lerp(-16, 10, v) * k, GRUEN[ri(1, 3)], v]; });
    const AN = 200, LOS = 520, dicht = Math.max(1, Math.ceil(P.length / 520));   // höchstens ~520 Körner; jedes vertritt bei großen Figuren mehrere Pixel
    const Q = P.map((p) => { const z = Math.random(); return [p[0], p[1], p[2], p[3], AN + (p[3] * 0.75 + z * 0.25) * (LOS - AN) * 1.1, z]; });
    // 1. Das Abbild glimmt grün auf und löst sich von oben nach unten auf
    s.fx(LOS + 60, (c, p, t) => { for (const [x, y, f, v, los, z] of Q) { if (t < z * 110 || t > los) continue; const w = los - t; c.fillStyle = w < 60 ? GRUEN[0] : w < 130 ? GRUEN[1] : t < 90 ? GRUEN[2] : ((x + y) & 1) ? GRUEN[3] : f; c.fillRect(Math.round(x), Math.round(y), 1, 1); } }, { z: 11 });
    // 2. Jedes Pixel strömt in einem Wirbel in den Empfänger
    Q.forEach(([x, y, f, , los, z], i) => { if (i % dicht) return; s.teil({ x, y, x0: x, y0: y, nach: [b.x + rr(-5, 5) * k, b.mitte + rr(-7, 5) * k], ph: z * 6, sw: rr(8, 20) * k, ramp: [GRUEN[1], f, GRUEN[2], GRUEN[3], GRUEN[1], GRUEN[0]], L: rr(380, T.ESSENZ_MS - LOS + 130), s: dicht > 1 || z > 0.7 ? 2 : 1, ab: los }); });
    s.kreis(a.x, a.foot, { r: 36, d: LOS + 260, ramp: GRUEN, n: 6, sp: -3 }); s.shock(a.x, a.foot, { r: 48, ramp: GRUEN, th: 6, ab: AN });
    // 3. Der Empfänger nimmt sie auf
    const G = umriss(s, o.zielEl); for (let i = 0; i < 4; i++) aufleuchten(s, G, LOS + 180 + i * 95, 42, GRUEN[i & 1 ? 1 : 2]);
    s.um(T.ESSENZ_MS - 60, () => { s.saeule(b.x, b.foot, { w: 24, d: 900, ramp: GRUEN, h: 220 }); s.kreis(b.x, b.foot, { r: 40, d: 1100, ramp: GRUEN, n: 6, sp: 3 }); s.shock(b.x, b.foot, { r: 66, ramp: GRUEN, th: 8 }); for (let i = 0; i < 34; i++) s.teil({ x: b.x + rr(-17, 17) * k, y: b.foot + rr(-3, 5), vx: rr(-5, 5), vy: -rr(20, 80) * k, g: -6, ramp: GRUEN, L: rr(420, 950), s: ri(1, 2), ab: rr(0, 380) }); });
    s.ton(0, 'pull_swell', 0.5, 1.2); s.ton(AN, 'pull_shatter', 0.4, 1.3); s.ton(LOS - 100, 'elem_wind', 0.45, 1.3); s.ton(T.ESSENZ_MS - 70, 'heal', 0.75, 1); s.ton(T.ESSENZ_MS - 70, 'elem_holy', 0.45, 1.1);
    return s.los();
  });

  // ═══ Dauer-Bilder an der Figur (kleine Leinwände im Sprite-Raster, EIN gemeinsamer Takt; ohne sie läuft er nicht) ═══
  const liste = new Set(); let raf = 0;
  const erlaubt = () => { try { return !!(root.ppFilmErlaubt && root.ppFilmErlaubt()); } catch (e) { return false; } };
  root.ppFx146Dauer = erlaubt;
  const takt = (t) => { raf = 0; for (const o of liste) if (o.sichtbar) { try { o.malen(t); } catch (e) { /* weiter */ } } if (liste.size) raf = (root.ppTaktRaf || root.requestAnimationFrame)(takt); };
  const an = (o) => { liste.add(o); if (!raf) raf = (root.ppTaktRaf || root.requestAnimationFrame)(takt); }, ab_ = (o) => { liste.delete(o); };
  const beobachte = (o, cv) => { try { const io = new IntersectionObserver((es) => { for (const e of es) o.sichtbar = e.isIntersecting; }); io.observe(cv); return io; } catch (e) { return null; } };
  const stil = (s, zf, x, y, w, h) => { const px = (n) => `calc(${+(n * zf * s).toFixed(3)}px * var(--board-scale))`; return { position: 'absolute', left: px(x), top: px(y), width: px(w), height: px(h), imageRendering: 'pixelated', pointerEvents: 'none' }; };
  const ton = (n, v, r) => { try { if (root.playSFX) root.playSFX(n, { category: 'effect', volume: v, rate: r }); } catch (e) { /* stumm */ } };

  /**
   * Bandagen um eine betäubte Figur. Die Lagen folgen ihrem Umriss (die Figur steht still, solange sie betäubt ist; gelesen wird einmal): von den Füßen bis unter den Schopf, ein loses Ende flattert.
   * Props wie `PpFx64Sterne`: `kern`, `mitteX`, `fussY` (Sprite-Raster), `s`, `zf`, `intro` (eben betäubt: die Lagen wickeln sich nacheinander auf).
   */
  function PpFx146Wickel({ kern, mitteX, fussY, s, zf, intro }) {
    const ref = React.useRef(null), start = React.useRef(!!intro), z = zf > 1 ? zf : 1, RAND = 14;
    const W = Math.ceil((kern.x1 + 1) / z) + 2 * RAND, H = Math.ceil((fussY + 1) / z) + 6;
    React.useLayoutEffect(() => {   // Layout-Effekt: beim Aufräumen hängt die Leinwand noch im Brett, ihre Lage ist also bekannt
      const cv = ref.current; if (!cv) return undefined; const g = cv.getContext('2d'), holo = cv.closest('.hero-idle-holo'), bild = holo && holo.querySelector('canvas.hero-idle-canvas');
      const mx = Math.round(mitteX / z) + RAND, fy = Math.round(fussY / z) + 2; let L = null, letzt = -1; const t0 = performance.now(), ein = start.current ? 420 : 0; start.current = false;
      const lese = () => {   // Breite des Körpers je Zeile: das zusammenhängende Stück um die Mitte (Waffen und Umhänge schauen heraus)
        const q = document.createElement('canvas'); q.width = W; q.height = H; const x = q.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; if (!bild || !bild.width) return null; x.drawImage(bild, 0, 0, bild.width, bild.height, RAND, 2, Math.round(bild.width / z), Math.round(bild.height / z)); const d = x.getImageData(0, 0, W, H).data, da = (X, Y) => X >= 0 && X < W && Y >= 0 && Y < H && d[(Y * W + X) * 4 + 3] > 120;
        let oben = fy; for (let Y = fy; Y >= 0; Y--) if (da(mx, Y) || da(mx - 1, Y) || da(mx + 1, Y)) oben = Y; const hoch = Math.max(8, fy - oben), max = Math.max(6, Math.min(15, Math.round(hoch * 0.46))), B = []; const n = Math.max(3, Math.round(hoch * 0.78 / 3));
        for (let i = 0; i < n; i++) { const y = fy - 3 - i * 3; let l = 0, r = 0; for (const m of [-1, 1]) { let luecke = 0, w = 0; for (let j = 0; j <= max; j++) { if (da(mx + m * j, y) || da(mx + m * j, y + 1)) { w = j; luecke = 0; } else if (++luecke > 2) break; } if (m < 0) l = w; else r = w; } B.push([y, -Math.max(4, l + 1), Math.max(4, r + 1)]); }
        for (let i = 1; i < B.length; i++) for (const q of [1, 2]) { const v = B[i - 1][q], d1 = B[i][q] - v; if (Math.abs(d1) > 3) B[i][q] = v + Math.sign(d1) * 3; }   // keine Sprünge zwischen den Lagen
        return B;
      };
      const o = { sichtbar: true, malen: (t) => {
        const n = Math.floor(t / 33.4); if (n === letzt) return; letzt = n; const u = t - t0; if (ein && u < 0) return; if (!L) { L = lese(); if (!L) return; o.breit = L; }
        const fertig = !ein || u > ein + 60; if (fertig && n % 2 && o.voll) return; g.clearRect(0, 0, W, H);
        L.forEach(([y, l, r], i) => {
          const e = ein ? k01((u - i * ein / L.length) / 110) : 1; if (e <= 0) return; const schraeg = (i & 1 ? 1 : -1) * 0.9, w = Math.max(-l, r);
          for (const lage of [0, 1]) for (let X = l; X <= l + (r - l) * e; X++) { const v = X / w, Y = Math.round(y + (1 - v * v) * 1.2 + v * schraeg), px = mx + X; if (!lage) { g.fillStyle = BAND[4]; g.fillRect(px - 1, Y - 1, 3, 5); } else { g.fillStyle = Math.abs(v) > 0.7 ? BAND[2] : BAND[1]; g.fillRect(px, Y, 1, 3); if ((X + i * 3) % 6 === 0) { g.fillStyle = BAND[0]; g.fillRect(px, Y, 1, 1); } g.fillStyle = BAND[2]; g.fillRect(px, Y + 2, 1, 1); if ((X + i * 5) % 9 === 0) { g.fillStyle = BAND[3]; g.fillRect(px, Y, 1, 3); } } }
        });
        if (fertig) { const q = L[Math.min(L.length - 1, Math.round(L.length * 0.55))]; for (let j = 0; j < 9; j++) { const X = mx + q[2] + j, Y = Math.round(q[0] + Math.sin(j * 0.7 + t / 150) * 1.6 + j * 0.4 + Math.sin(t / 170)); g.fillStyle = BAND[4]; g.fillRect(X, Y - 1, 1, 5); g.fillStyle = j & 1 ? BAND[1] : BAND[2]; g.fillRect(X, Y, 1, 3); } o.voll = true; }
      } };
      const io = beobachte(o, cv); an(o); const zone = holo && holo.closest('.hero-idle-platz');
      return () => {   // die Betäubung ist vorbei: die Bandagen reißen und fallen ab
        ab_(o); if (io) io.disconnect();
        try { const r = cv.getBoundingClientRect(); if (!zone || !zone.isConnected || !r.width) return; const b = root.ppFilmBuehne(zone.querySelector('.hero-idle-steher') || zone, 1300); if (!b) return; const x = (r.left + r.width / 2) / b.S, y1 = r.bottom / b.S, h = r.height / b.S; for (let i = 0; i < 30; i++) b.teil({ x: x + rr(-9, 9) * b.k, y: y1 - rr(0.05, 0.8) * h, vx: rr(-80, 80) * b.k, vy: -rr(10, 90) * b.k, g: 220 * b.k, dr: 1.2, fest: true, ramp: [BAND[1 + i % 3]], s: ri(2, 3), L: rr(450, 1000), boden: y1 + rr(0, 4) }); b.ton(0, 'booster_rip', 0.45, 1.15); b.los(); } catch (e) { /* ohne */ }
      };
    }, [kern, mitteX, fussY, z]);
    return <canvas ref={ref} width={W} height={H} data-pp-px="aus" className="hero-idle-wickel" style={stil(s, z, -RAND, -2, W, H)} />;
  }
  root.PpFx146Wickel = PpFx146Wickel;

  /** Kugeln je Größe als fertige Bildchen. */
  let KUGEL = null;
  const kugel = (r) => { KUGEL = KUGEL || {}; if (KUGEL[r]) return KUGEL[r]; const c = document.createElement('canvas'); c.width = c.height = 2 * r + 5; const g = c.getContext('2d'), m = r + 2; scheibe(g, m, m, r + 1, WASSER[5]); scheibe(g, m, m, r, WASSER[3]); scheibe(g, m, m + 1, r * 0.62, WASSER[2]); kasten(g, m - r * 0.5, m - r * 0.6, Math.max(1, Math.round(r * 0.5)), 1, WEISS[0]); return (KUGEL[r] = c); };
  const MAX = 10;
  /** Kreisende Deepsea Counter. `n` = Zahl der Zähler (gezeigt werden höchstens MAX); zwei Leinwände: `hinten` liegt im DOM vor der Figur (also dahinter), `vorn` danach. */
  function PpFx146Kugeln({ n, ebene, kern, mitteX, fussY, s, zf }) {
    const ref = React.useRef(null), z = zf > 1 ? zf : 1, hinten = ebene === 'hinten', hoehe = (fussY - kern.y0) / z, rx = Math.round(Math.max(17, Math.min(26, (kern.x1 - kern.x0) / z * 0.42 + 6))), ry = Math.round(rx * 0.36), OBEN = 46, W = 2 * rx + 15, H = OBEN + 2 * ry + 14, cy = OBEN + ry + 4;
    const zahl = React.useRef(n); zahl.current = n; const obj = React.useRef(null);
    React.useEffect(() => {
      const cv = ref.current; if (!cv) return undefined; const g = cv.getContext('2d'); let letzt = -1; const o = { sichtbar: true, K: bahn(cv, zahl.current), malen: (t) => {
        const f = Math.floor(t / 33.4); if (f === letzt) return; letzt = f; g.clearRect(0, 0, W, H); const K = o.K; schritt(K, t); const mx = (W - 1) / 2;
        for (const q of K.liste) { const w = t / 760 + q.w, v = Math.sin(w), hint = v <= 0, x = Math.round(mx + Math.cos(w) * rx); let y = cy + v * ry, r = hint ? 2 : 3; if (q.weg) { const u = (t - q.weg) / 420; if (u >= 1 || hinten) continue; y -= u * u * 52; r = 3; } else if (q.neu) { const u = k01((t - q.neu) / 420); y -= (1 - u * u) * 34; if (hinten !== hint && u >= 1) continue; if (u < 1 && hinten) continue; } else if (hinten !== hint) continue; const b = kugel(r); g.drawImage(b, x - r - 2, Math.round(y) - r - 2); }
      } };
      obj.current = o; const io = beobachte(o, cv); an(o); return () => { ab_(o); if (io) io.disconnect(); };
    }, [W, H]);
    React.useEffect(() => { const K = obj.current && obj.current.K; if (K) setze(K, n, !hinten); }, [n]);
    return <canvas ref={ref} width={W} height={H} data-pp-px="aus" className="hero-idle-kugeln" style={stil(s, z, mitteX / z - W / 2, fussY / z - Math.max(9, hoehe * 0.42) - cy, W, H)} />;
  }
  // Beide Leinwände einer Figur teilen sich EINE Bahn (am Holo-Element gemerkt), damit eine Kugel beim Wechsel von hinten nach vorn nicht springt.
  function bahn(cv, n) { const h = cv.parentElement; if (h._ppKugeln) return h._ppKugeln; const K = { n: Math.min(MAX, n), liste: [], t: 0 }; for (let i = 0; i < K.n; i++) K.liste.push({ w: i / K.n * W2 }); return (h._ppKugeln = K); }
  function setze(K, n, laut) {
    const z = Math.min(MAX, Math.max(0, n)), t = performance.now(); let da = K.liste.filter((q) => !q.weg); if (z === da.length) return;
    for (; da.length < z; da = K.liste.filter((q) => !q.weg)) K.liste.push({ w: da.length ? da[da.length - 1].w + 0.5 : 0, neu: t + (da.length - K.n) * 60 }); let i = 0; while (da.length > z) { const q = da.pop(); q.weg = t + i * 90; i++; }
    if (z > K.n) ton('pull_note', 0.35, 1 + Math.min(8, z) * 0.1); else for (let j = 0; j < Math.min(4, i); j++) setTimeout(() => ton('projectile', 0.35, 1.25 + j * 0.12), j * 90); K.n = z;
  }
  function schritt(K, t) { if (t === K.t) return; const dt = Math.min(100, t - (K.t || t)); K.t = t; K.liste = K.liste.filter((q) => !q.weg || t - q.weg < 440); const da = K.liste.filter((q) => !q.weg), n = da.length; for (let i = 1; i < n; i++) { const soll = da[0].w + i / n * W2; da[i].w += (soll - da[i].w) * (1 - Math.exp(-dt / 180)); } for (const q of da) if (q.neu && t - q.neu > 420) q.neu = 0; }
  root.PpFx146Kugeln = PpFx146Kugeln;
})(window);
