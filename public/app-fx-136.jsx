// ═════════════════════════════════════════════════════════════════
//  app-fx-136 — Film-Bühne: der Effekt-Baukasten des Werbefilms im Spiel   (Pixelart, eine fensterfüllende Leinwand je Szene, 30 Hz)
//
//  Vorlage: `scripts/film/buehne/fx.js` (Laser, Ladung, Druckwellen, Blitze, Säulen, Regen, Münzen …). Dort ist die Rasterzelle fest 3 px, hier ist sie das Hero-Pixel am Ziel.
//  Szenen (app-fx-137) holen sich eine Bühne: `window.ppFilmBuehne({ zone, ende, toene })` → `s` oder `null` (Animationen aus, Retro, reduzierte Bewegung, `__ppFx136Aus`).
//    s.k         Maßstab: 1 = Heldenzone am Desktop (34 Zellen breit); alle Längen der Pinsel werden damit multipliziert, damit Ringe und Strahlen auf dem Handy nicht das halbe Brett decken
//    s.ort(el)   Mitte, Fuß, Oberkante und Maße einer Zone in Zellen (Lage beim Start; fährt die Kamera, wandert die ganze Szene mit der Zielzone)
//    s.fx(dauer, malen(c, p, t), { ab, z })  Dauer-Effekt; s.teil({...}) ein Teilchen; dazu die Pinsel unten als Methoden (burst, shock, laser, charge, bolts, pillar, circle, coins …)
//    s.um(ms, fn)  Punkt auf der Zeitachse; s.ton(ms, name, volume, rate)  Klang; s.ruck(ms, dauer, stärke)  Brett-Wackeln (Desktop)
//  Kein Alpha (Zwischentöne als 8×8-Bayer-Muster), keine Drehung, nur Palettenfarben. Die Leinwand hat EIN Pixel je Zelle und wird ganzzahlig vergrößert — billig zu malen.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30, W2 = Math.PI * 2;
  const RAMPE = {
    feuer: ['#ffffff', '#f7f7ad', '#fad54a', '#ff9a1a', '#ff491a', '#c80000', '#5b0102'], technik: ['#ffffff', '#b6eff7', '#1aedff', '#1ca9fd', '#3866f0', '#02398c'],
    blut: ['#ffffff', '#ff8566', '#ff1a1a', '#c80000', '#780000', '#2a0404'], wasser: ['#ffffff', '#b6eff7', '#68c6fd', '#4580f6', '#0351c9', '#14285a'],
    gold: ['#ffffff', '#f7f7ad', '#fad54a', '#f9ac20', '#be680e', '#5a3c14'], stein: ['#ffffff', '#d2d2db', '#a8a8a8', '#7f7f7f', '#535353', '#323232'], weiss: ['#ffffff', '#ffffff', '#e6e6e6', '#b9b9b9', '#686868'],
  };
  const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), lerp = (a, b, u) => a + (b - a) * u, rr = (a, b) => a + (b - a) * Math.random(), ri = (a, b) => Math.floor(rr(a, b + 1)), aus = (t) => 1 - (1 - t) ** 3, ueber = (t) => { const u = t - 1; return 1 + 2.7 * u ** 3 + 1.7 * u * u; };

  // ── Muster und Grundformen (c = Kontext, alles in Zellen) ──
  const MUSTER = {};
  /** Farbe in Deckung 0..1: volle Farbe, Bayer-Muster oder `null`. */
  function dz(farbe, stufe) {
    const q = Math.round(k01(stufe) * 16); if (q <= 0) return null; if (q >= 16) return farbe;
    const k = farbe + q; if (MUSTER[k]) return MUSTER[k];
    const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d'); x.fillStyle = farbe;
    for (let i = 0; i < 64; i++) if (BAYER[i] < q * 4) x.fillRect(i & 7, i >> 3, 1, 1);
    return (MUSTER[k] = x.createPattern(c, 'repeat'));
  }
  function kasten(c, x, y, w, h, f) { if (!f) return; c.fillStyle = f; const X = Math.round(x), Y = Math.round(y); c.fillRect(X, Y, Math.round(x + w) - X, Math.round(y + h) - Y); }
  function scheibe(c, cx, cy, r, f, fl) { if (!f || r <= 0) return; c.fillStyle = f; const ry = r * (fl || 1); for (let y = Math.ceil(-ry); y <= ry; y++) { const w = Math.floor(r * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2))); c.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } }
  function ring(c, cx, cy, r, th, f, fl) {
    if (!f || r <= 0) return; fl = fl || 1; c.fillStyle = f; const ry = r * fl, innen = Math.max(0, r - th), iy = innen * fl;
    for (let y = Math.ceil(-ry); y <= ry; y++) {
      const w = Math.floor(r * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2))), v = Math.abs(y) < iy ? Math.floor(innen * Math.sqrt(1 - (y / iy) ** 2)) : -1, Y = Math.round(cy + y);
      if (v < 0) c.fillRect(Math.round(cx - w), Y, 2 * w + 1, 1); else { c.fillRect(Math.round(cx - w), Y, w - v, 1); c.fillRect(Math.round(cx + v + 1), Y, w - v, 1); }
    }
  }
  function linie(c, x0, y0, x1, y1, th, f) { if (!f) return; c.fillStyle = f; const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), o = (th - 1) / 2, d = Math.max(1, Math.round(th)); for (let i = 0; i <= n; i++) c.fillRect(Math.round(lerp(x0, x1, i / n) - o), Math.round(lerp(y0, y1, i / n) - o), d, d); }
  function flaeche(c, pts, f) {
    if (!f) return; c.fillStyle = f; let a = 1e9, b = -1e9; for (const p of pts) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); }
    for (let y = Math.max(-200, Math.ceil(a)); y <= Math.min(2200, b); y++) {
      const xs = []; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; if ((p[1] <= y) !== (q[1] <= y)) xs.push(p[0] + (y - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); }
      xs.sort((m, n) => m - n); for (let i = 0; i + 1 < xs.length; i += 2) { const X = Math.round(xs[i]); c.fillRect(X, y, Math.max(1, Math.round(xs[i + 1]) - X), 1); }
    }
  }
  function zacken(x0, y0, x1, y1, j) { let p = [[x0, y0], [x1, y1]], d = j; for (let k = 0; k < 5; k++) { const q = [p[0]]; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; q.push([(a[0] + b[0]) / 2 + rr(-d, d), (a[1] + b[1]) / 2 + rr(-d, d) * 0.6], b); } p = q; d *= 0.55; } return p; }
  function blitzMalen(c, p, dicken, farben) { for (let k = 0; k < farben.length; k++) for (let i = 1; i < p.length; i++) linie(c, p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], dicken[k], farben[k]); }
  /** Zeichenbild (Zeilen aus Buchstaben, Farbe je Buchstabe) → kleine Leinwand. */
  function sprite(zeilen, farben) { const c = document.createElement('canvas'); c.width = zeilen[0].length; c.height = zeilen.length; const x = c.getContext('2d'); zeilen.forEach((z, j) => [...z].forEach((b, i) => { if (farben[b]) { x.fillStyle = farben[b]; x.fillRect(i, j, 1, 1); } })); return c; }
  const SPR = {};
  function sprites() {
    if (SPR.muenze) return SPR;
    const g = { k: '#5a3c14', d: '#be680e', m: '#f9ac20', l: '#fad54a', w: '#ffffff' };
    SPR.muenze = [sprite(['.kkkk.', 'kllmmk', 'klwmdk', 'klmmdk', 'kmmddk', '.kkkk.'], g), sprite(['..kk..', '.klmk.', '.kwdk.', '.klmk.', '.kmdk.', '..kk..'], g), sprite(['..k...', '..l...', '..m...', '..l...', '..d...', '..k...'], g)];
    SPR.fels = sprite(['...kkkkk..', '..kllmmmk.', '.kllmmmddk', 'kllmmmmddk', 'klmmdmmddk', 'kmmmmmdddk', 'kmmdmmddkk', '.kmmdddkk.', '..kkkkkk..'], { k: '#323232', d: '#686868', m: '#929292', l: '#d2d2db' });
    return SPR;
  }

  function erlaubt() { return !(root.__ppFx136Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false || (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches)); }
  /** Brett-Stil fürs Wackeln (Kinder von `.board-center`, app-fx-60); `null` am Handy. */
  function brettStil() { try { return root.matchMedia('(pointer: coarse)').matches || !root.ppFxBrettStil ? null : root.ppFxBrettStil(document.querySelector('.board-center')); } catch (e) { return null; } }

  class Buehne {
    /** `feld` (Zellen um die Mitte der Zone: links, rechts, oben, unten): die Leinwand deckt nur diesen Ausschnitt statt des ganzen Fensters (Beschwörungen, app-fx-141: mehrere gleichzeitig). */
    constructor(zone, ende, feld) {
      const r = zone.getBoundingClientRect(), ph = root.ppFxHeldPixel ? root.ppFxHeldPixel({ x: r.left + r.width / 2, y: r.top + r.height / 2 }).px : 3;
      this.S = Math.max(2, Math.round(ph)); this.anker = zone; this.a0 = r; this.ende = ende; this.k = Math.max(0.5, Math.min(1.25, r.width / this.S / 34));
      this.W = Math.ceil(Math.max(64, root.innerWidth) / this.S); this.H = Math.ceil(Math.max(64, root.innerHeight) / this.S); this.X0 = this.Y0 = 0;
      if (feld) { const mx = Math.round((r.left + r.width / 2) / this.S), my = Math.round((r.top + r.height / 2) / this.S), x1 = Math.min(this.W, mx + feld.rechts), y1 = Math.min(this.H, my + feld.unten); this.X0 = Math.max(0, mx - feld.links); this.Y0 = Math.max(0, my - feld.oben); this.W = Math.max(8, x1 - this.X0); this.H = Math.max(8, y1 - this.Y0); }
      this.liste = []; this.teile = []; this.punkte = []; this.rucke = []; this.zeitgeber = []; this.t = 0; this.brett = brettStil(); this.SPR = sprites(); this.zonen = new Set(); this.figuren = []; this.figurT = -1e9;
    }
    ort(el) { this.zonen.add(el); const r = el.getBoundingClientRect(), S = this.S; return { x: (r.left + r.width / 2) / S, y: (r.top + r.height * 0.42) / S, mitte: (r.top + r.height / 2) / S, foot: (r.top + r.height * 0.74) / S, top: r.top / S, w: r.width / S, h: r.height / S }; }
    fx(dauer, malen, o) { o = o || {}; this.liste.push({ dauer, malen, t0: this.t + (o.ab || 0), z: o.z || 0 }); }
    teil(o) { if (this.teile.length < 1600) this.teile.push({ l: -(o.ab || 0), L: 600, s: 2, vx: 0, vy: 0, ...o }); }
    um(ms, fn) { this.punkte.push([ms, fn]); }
    ton(ms, name, volume, rate) { this.zeitgeber.push(setTimeout(() => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, volume, rate }); } catch (e) { /* stumm */ } }, ms)); }
    ruck(ms, dauer, staerke) { this.rucke.push([ms, dauer, staerke]); }

    // ── Pinsel ──
    burst(x, y, o) {
      const { n = 40, v = [40, 180], ramp = RAMPE.feuer, L = [250, 700], g = 120, s = [1, 3], dr = 2.5, str = 0, auf = 0, flach = 1, ab = 0, boden = null } = o || {}, k = this.k, N = Math.round(n * (0.5 + 0.5 * Math.min(1, k)));
      for (let i = 0; i < N; i++) { const a = rr(0, W2), q = rr(v[0], v[1]) * k; this.teil({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q * flach - auf * k, ramp, L: rr(L[0], L[1]), g: g * k, s: ri(s[0], s[1]), dr, str, ab, boden }); }
    }
    shock(x, y, o) { const { r = 60, ramp = RAMPE.weiss, d = 450, th = 8, fl = 0.42, ab = 0 } = o || {}, k = this.k; this.fx(d, (c, p) => { const q = r * k * aus(p); ring(c, x, y, q, th * k * (1 - p) + 1, dz(ramp[Math.min(ramp.length - 1, Math.floor(p * ramp.length))], 1.15 - p), fl); if (p < 0.8) ring(c, x, y, q * 0.72, Math.max(1, th * k * 0.4 * (1 - p)), dz(ramp[2] || ramp[0], 0.7 - p * 0.6), fl); }, { ab, z: -5 }); }
    stern(x, y, o) { const { r = 40, ramp = RAMPE.feuer, d = 170, n = 9, ab = 0 } = o || {}, R = r * this.k, A = Array.from({ length: n * 2 }, (_, i) => [(i + rr(-0.25, 0.25)) / (n * 2) * W2, i % 2 ? rr(0.25, 0.4) : rr(0.75, 1.15)]); this.fx(d, (c, p) => { const e = p < 0.35 ? 1 : 1 - (p - 0.35) / 0.65 * 0.5; [[1, 3], [0.78, 2], [0.5, 0]].forEach(([m, i]) => flaeche(c, A.map(([a, q]) => [x + Math.cos(a) * R * q * m * e, y + Math.sin(a) * R * q * m * e]), dz(ramp[i], p > 0.6 ? 1.6 - p : 1))); }, { ab, z: 12 }); }
    saeule(x, y, o) {
      const { w = 26, d = 700, ramp = RAMPE.technik, h = 260, ab = 0 } = o || {}, k = this.k, B = w * k, hoch = h * k, J = Array.from({ length: 64 }, () => [rr(0.7, 1.35), rr(0.7, 1.35)]), n = ramp.length;
      this.fx(d, (c, p, t) => {
        const e = p < 0.12 ? ueber(p / 0.12) : 1 - ((p - 0.12) / 0.88) ** 3, sc = Math.floor(t / 33), a0 = p > 0.6 ? 1.5 - p : 1; scheibe(c, x, y, B * e * 1.6, dz(ramp[n - 3], 0.5 * e * a0), 0.3); scheibe(c, x, y, B * e * 1.15, dz(ramp[2], 0.8 * e * a0), 0.3);
        for (const [m, i, a] of [[1.75, n - 3, 0.45], [1.3, n - 4 > 1 ? n - 4 : 2, 0.8], [0.92, 2, 1], [0.55, 1, 1], [0.24, 0, 1]]) {
          const f = dz(ramp[i], a * a0), u = B * e * m * 0.9; for (let Y = 1; Y <= u * 0.3; Y++) { const v = u * Math.sqrt(1 - (Y / (u * 0.3)) ** 2); kasten(c, x - v, y + Y - 1, v * 2, 1, f); }
          for (let Y = 0; Y < hoch; Y += 4) { const j = (Y / 4 + sc * 2) & 63, ran = m > 0.6 ? 1 : 0.4, b = B * e * m * 0.5 * (1 + (Y < 24 ? (24 - Y) / 30 : 0)), li = b * lerp(1, J[j][0], ran), re = b * lerp(1, J[j][1], ran); kasten(c, x - li, y - Y - 4, li + re, 4, f); }
        }
      }, { ab, z: 1 });
      for (let i = 0; i < 26; i++) this.teil({ x: x + rr(-B, B) * 1.1, y: y - rr(0, 40), vx: rr(-10, 10), vy: -rr(90, 320) * k, ramp, L: rr(300, 700), s: ri(1, 3), ab: ab + rr(0, d * 0.6) });
    }
    blitze(x0, y0, x1, y1, o) {
      const { d = 260, ramp = RAMPE.technik, j = 16, th = [5, 3, 1], ab = 0, alle = 50 } = o || {}, k = this.k; let p = [], letzt = -1;
      this.fx(d, (c, u, t) => { const q = Math.floor(t / alle); if (q !== letzt) { letzt = q; const b = zacken(x0, y0, x1, y1, j * k), m = b[ri(8, b.length - 8)]; p = [b, zacken(m[0], m[1], m[0] + rr(-35, 35) * k, m[1] + rr(8, 40) * k, j * k * 0.6)]; } if (u > 0.6 && (q & 1)) return; for (const b of p) blitzMalen(c, b, th.map((w) => Math.max(1, w * k)), [dz(ramp[3], 0.6), ramp[2], ramp[0]]); }, { ab, z: 11 });
    }
    kreis(x, y, o) {
      const { r = 46, d = 1400, ramp = RAMPE.technik, fl = 0.42, ab = 0, sp = 1, n = 6 } = o || {}, R0 = r * this.k;
      this.fx(d, (c, p, t) => {
        const a = p < 0.15 ? ueber(p / 0.15) : p > 0.85 ? 1 - (p - 0.85) / 0.15 : 1, q = R0 * Math.max(0.05, a), th = t / 900 * sp, f = (m) => dz(ramp[m], a); ring(c, x, y, q, 2, f(2), fl); ring(c, x, y, q * 0.86, 1, f(3), fl); ring(c, x, y, q * 0.5, 1, f(2), fl); scheibe(c, x, y, q, dz(ramp[3], 0.18 * a), fl);
        const pt = (i, m, v) => [x + Math.cos(th + (v || 0) + i / n * W2) * q * m, y + Math.sin(th + (v || 0) + i / n * W2) * q * m * fl];
        for (let i = 0; i < n; i++) { const A = pt(i, 0.86), B = pt(i + (n > 4 ? 2 : 1), 0.86), D = pt(i, 1.02, 0.3); linie(c, A[0], A[1], B[0], B[1], 1, f(2)); kasten(c, D[0] - 1.5, D[1] - 1, 3, 2, f(1)); }
      }, { ab, z: -6 });
    }
    ladung(x, y, o) {
      const { n = 60, d = 800, ramp = RAMPE.technik, r = 110, sw = 8, ab = 0 } = o || {}, k = this.k, bunt = [ramp[4], ramp[3], ramp[2], ramp[1], ramp[0]];
      for (let i = 0; i < n; i++) { const a = rr(0, W2), q = rr(r * 0.6, r) * k, X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q * 0.7, L = rr(Math.min(180, d * 0.4), Math.min(420, d * 0.8)); this.teil({ x: X, y: Y, x0: X, y0: Y, nach: [x, y], ph: rr(0, 6), sw: sw * k, ramp: bunt, L, s: ri(1, 2), ab: ab + rr(0, Math.max(0, d - L)) }); }
    }
    kugel(x, y, o) { const { r = 9, d = 500, waechst = 400, ramp = RAMPE.blut, ab = 0 } = o || {}, R0 = r * this.k; this.fx(d, (c, p, t) => { const u = k01(t / waechst), q = Math.max(0.6, R0 * u * u + Math.sin(t / 40) * R0 * 0.12); scheibe(c, x, y, q * 1.5, dz(ramp[3], 0.5)); scheibe(c, x, y, q * 1.15, ramp[2]); scheibe(c, x, y, q * 0.8, ramp[1]); scheibe(c, x, y, q * 0.5, ramp[0]); }, { ab, z: 12 }); }
    rauch(x, y, o) { const { n = 12, ramp = RAMPE.stein, v = [10, 50], L = [400, 900], s = [3, 7], auf = 20, flach = 0.5, ab = 0 } = o || {}, k = this.k; for (let i = 0; i < n; i++) { const a = rr(0, W2), q = rr(v[0], v[1]) * k, X = x + rr(-3, 3), Y = y + rr(-2, 2), vx = Math.cos(a) * q, vy = Math.sin(a) * q * flach - auf * k, Z = Math.max(1, ri(s[0], s[1]) * k), D = rr(L[0], L[1]); this.fx(D, (c, p) => scheibe(c, X + vx * aus(p) * D / 1000, Y + vy * aus(p) * D / 1000, Z * (0.6 + p * 0.8), dz(ramp[Math.min(ramp.length - 1, 2 + Math.floor(p * 3))], 0.9 - p * 0.85)), { ab, z: 2 }); } }
    /** Schräge Regenstriche über (x, y) hinab bis `y`; `breit`/`hoch` in Zellen. */
    regen(x, y, o) { const { n = 40, d = 1000, breit = 60, hoch = 150, ab = 0, dick = 1, ramp = RAMPE.wasser } = o || {}; for (let i = 0; i < n; i++) { const v = rr(300, 460) * this.k, L = hoch * this.k / v * 1000, X = x + rr(-breit, breit) * this.k; this.teil({ x: X + hoch * this.k * 0.2, y: y - hoch * this.k, vx: -v * 0.2, vy: v, ramp: [ramp[1], ramp[2], ramp[1], ramp[2]], L: L * rr(0.9, 1.05), s: dick, str: 0.03, g: 0, dr: 0, fest: true, ab: ab + rr(0, Math.max(0, d - L)), spritz: true }); } }
    muenzen(x, y, o) { const { n = 40, hoch = 230, boden = null, ab = 0, breit = 90, streu = 350 } = o || {}, k = this.k; for (let i = 0; i < n; i++) this.teil({ x: x + rr(-6, 6), y, vx: rr(-breit, breit) * k, vy: -rr(hoch * 0.5, hoch) * k, g: 420 * k, L: rr(750, 1400), spr: this.SPR.muenze, fr: 60 + ri(0, 30), ab: ab + rr(0, streu), boden: boden == null ? null : boden + rr(-3, 5) }); }
    /** Dicker Laser: weißer Kern, harte Farbmäntel, umlaufende Blitze, Druckringe entlang des Strahls. `kopf` = Kugel am Ende (Einschlag), `ov` = wie weit er über den Punkt hinausgeht. */
    laser(x0, y0, x1, y1, o) {
      const { d = 900, th = 20, ramp = RAMPE.blut, ov = 0, waechst = 70, ab = 0, kopf = 0.7, blitze: mitBlitzen = true } = o || {}, D = th * this.k, a = Math.atan2(y1 - y0, x1 - x0), ca = Math.cos(a), sa = Math.sin(a), X1 = x1 + ca * ov * this.k, Y1 = y1 + sa * ov * this.k, lang = Math.hypot(X1 - x0, Y1 - y0); let B = [], letzt = -1;
      this.fx(d, (c, p, t) => {
        const g = k01(t / waechst), k = t < 120 ? ueber(k01(t / 120)) : p < 0.78 ? 1 : 1 - (p - 0.78) / 0.22, w = D * Math.max(0, k) * (1 + 0.09 * Math.sin(t / 23) + 0.05 * Math.sin(t / 9)), ex = lerp(x0, X1, g), ey = lerp(y0, Y1, g); if (w < 1) return;
        // von außen nach innen: je Farbstufe Strahl UND Kugeln, damit der weiße Kern ohne Ring dazwischen in die Kugel übergeht
        for (const [m, i, q, r] of [[1.75, 5, 0.5, 1], [1.42, 4, 0.75, 0.82], [1.16, 3, 1, 0.67], [1.02, 2, 0.5, 0.59], [0.92, 2, 1, 0.53], [0.7, 1, 0.5, 0.42], [0.58, 1, 1, 0.36], [0.45, 0, 0.5, 0.3], [0.36, 0, 1, 0.26]]) {
          const f = dz(ramp[Math.min(i, ramp.length - 1)], q), n = Math.max(12, Math.min(72, Math.round(lang / 4))), U = [], N = [], wob = m > 0.8 ? 0.07 : 0.03;
          for (let j = 0; j <= n; j++) { const u = j / n, z = Math.max(0.5, w * m / 2 * (1 + wob * Math.sin(u * 17 - t / 60) + wob * 0.6 * Math.sin(u * 41 - t / 37))), X = lerp(x0, ex, u), Y = lerp(y0, ey, u); U.push([X - sa * z, Y + ca * z]); N.push([X + sa * z, Y - ca * z]); }
          flaeche(c, U.concat(N.reverse()), f); scheibe(c, x0, y0, w * r * (1 + 0.03 * Math.sin(t / 31)), f); if (kopf && g >= 1) scheibe(c, X1, Y1, w * r * kopf * (1 + 0.08 * Math.sin(t / 19)), f);
        }
        for (let i = 0; i < 4; i++) { const u = (0.14 + 0.86 * ((t / 480 + i / 4) % 1)) * lang * g, X = x0 + ca * u, Y = y0 + sa * u, z = w * 0.95; for (const q of [-1, 1]) linie(c, X - sa * z * q, Y + ca * z * q, X - sa * z * 0.62 * q + ca * 5, Y + ca * z * 0.62 * q + sa * 5, D > 12 ? 2 : 1, ramp[1]); }
        if (mitBlitzen) { const q = Math.floor(t / 45); if (q !== letzt) { letzt = q; B = [-1, 1].map((v) => { const e = v * D * 0.62; return zacken(x0 - sa * e, y0 + ca * e, ex - sa * e, ey + ca * e, D * 0.34); }); } if (q & 1) for (const b of B) blitzMalen(c, b, D > 12 ? [3, 1] : [1], D > 12 ? [ramp[2], ramp[0]] : [ramp[1]]); }
        if (k > 0.3) for (let i = 0; i < (D > 12 ? 5 : 2); i++) { const u = Math.random(), v = Math.random() < 0.5 ? -1 : 1; this.teil({ x: lerp(x0, ex, u) - sa * w * 0.5 * v, y: lerp(y0, ey, u) + ca * w * 0.5 * v, vx: ca * rr(40, 180) - sa * v * rr(20, 90), vy: sa * rr(40, 180) + ca * v * rr(20, 90), ramp, L: rr(180, 460), s: ri(1, 2), str: 0.035, dr: 1.4, g: 0 }); }
      }, { ab, z: 10 });
    }

    // ── Laufwerk ──
    /** Kreise und Druckringe liegen auf dem Boden: wo eine Figur der beteiligten Zonen steht, werden sie ausgestanzt (die Leinwand liegt über dem Brett, ohne das lägen sie ÜBER ihr). */
    bodenStanzen(c, t) {
      if (t - this.figurT >= 100) {   // Lagen höchstens zehnmal je Sekunde lesen
        this.figurT = t; const S = this.S; this.figuren = [];
        for (const el of this.zonen) { const p = el._ppFigurPlatz, cv = p && p.isConnected && p.style.display !== 'none' && p.querySelector('canvas.hero-idle-canvas'); if (!cv || !cv.width || cv.style.visibility === 'hidden') continue; const q = cv.getBoundingClientRect(); if (q.width > 0) this.figuren.push([cv, Math.round(q.left / S), Math.round(q.top / S), Math.round(q.width / S), Math.round(q.height / S)]); }
      }
      if (!this.figuren.length) return;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out'; for (const [cv, x, y, w, h] of this.figuren) c.drawImage(cv, x - this.X0, y - this.Y0, w, h); c.restore();
    }
    teileMalen(c, dt) {
      const d = dt / 1000;
      this.teile = this.teile.filter((p) => {
        p.l += dt; if (p.l < 0) return true; if (p.l >= p.L) { if (p.spritz && Math.random() < 0.5) for (let i = 0; i < 2; i++) this.teil({ x: p.x, y: p.y, vx: rr(-26, 26), vy: -rr(14, 44), g: 160, ramp: p.ramp, L: rr(120, 240), s: 1 }); return false; }
        const u = p.l / p.L;
        if (p.nach) { const e = u * u; p.x = lerp(p.x0, p.nach[0], e) + Math.sin(u * 9 + p.ph) * p.sw * (1 - u); p.y = lerp(p.y0, p.nach[1], e) + Math.cos(u * 9 + p.ph) * p.sw * 0.6 * (1 - u); }
        else { const b = Math.exp(-(p.dr || 0) * d); p.vx *= b; p.vy = p.vy * b + (p.g || 0) * d; p.x += p.vx * d; p.y += p.vy * d; if (p.boden != null && p.y > p.boden && p.vy > 0) { p.y = p.boden; p.vy *= -0.45; p.vx *= 0.6; if (Math.abs(p.vy) < 12) { p.vy = 0; p.g = 0; p.vx = 0; } } }
        if (p.spr) { if (u > 0.8 && (Math.floor(p.l / 66) & 1)) return true; const b = p.spr[Math.floor(p.l / (p.fr || 70)) % p.spr.length]; c.drawImage(b, Math.round(p.x - b.width / 2), Math.round(p.y - b.height / 2)); return true; }
        c.fillStyle = p.ramp[Math.min(p.ramp.length - 1, Math.floor(u * p.ramp.length))]; const z = p.fest ? p.s : Math.max(1, Math.round(p.s * (1 - u * 0.7)));
        if (p.str) { const v = Math.hypot(p.vx, p.vy) || 1, m = Math.min(12, v * p.str); linie(c, p.x, p.y, p.x - p.vx / v * m, p.y - p.vy / v * m, z, c.fillStyle); } else c.fillRect(Math.round(p.x - z / 2), Math.round(p.y - z / 2), z, z);
        return true;
      });
    }
    bild(t, dt) {
      this.t = t; const c = this.g; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.W, this.H);
      if (!this.anker.isConnected) return false;
      const r = this.anker.getBoundingClientRect(); if (r.width > 0) c.setTransform(1, 0, 0, 1, Math.round((r.left - this.a0.left) / this.S) - this.X0, Math.round((r.top - this.a0.top) / this.S) - this.Y0);   // Kamera/Scroll: die Szene wandert mit
      this.punkte = this.punkte.filter(([ms, fn]) => { if (ms > t) return true; fn(); return false; });
      this.liste = this.liste.filter((f) => t - f.t0 < f.dauer);
      const L = this.liste.filter((f) => t >= f.t0).sort((a, b) => a.z - b.z), malen = (f) => f.malen(c, (t - f.t0) / f.dauer, t - f.t0);
      let boden = false; L.forEach((f) => { if (f.z <= -5) { malen(f); boden = true; } }); if (boden) this.bodenStanzen(c, t); L.forEach((f) => { if (f.z > -5 && f.z < 10) malen(f); }); this.teileMalen(c, dt); L.forEach((f) => { if (f.z >= 10) malen(f); });
      if (this.brett) {
        let a = 0; for (const [ms, d, q] of this.rucke) if (t >= ms && t < ms + d) a = Math.max(a, q * (1 - (t - ms) / d));
        if (a > 0) { const j = Math.floor(t / TAKT), x = Math.round((j & 1 ? -1 : 1) * a * this.S * 0.6), y = Math.round((j & 1 ? 0.5 : -0.6) * a * this.S * 0.6); this.brett.translate = `${x}px ${y}px`; this.wackelt = true; } else if (this.wackelt) { this.brett.translate = ''; this.wackelt = false; }
      }
      return t < this.ende;
    }
    weg() { if (this.tot) return; this.tot = true; this.zeitgeber.forEach(clearTimeout); clearTimeout(this.sicher); try { if (this.brett && this.wackelt) this.brett.translate = ''; this.cvs.remove(); } catch (e) { /* weg */ } }
    los() {
      const cvs = document.createElement('canvas'); cvs.width = this.W; cvs.height = this.H; this.cvs = cvs; this.g = cvs.getContext('2d'); this.g.imageSmoothingEnabled = false;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus'); cvs.className = 'pp-fx136';
      cvs.style.cssText = `position:fixed;left:${this.X0 * this.S}px;top:${this.Y0 * this.S}px;width:${this.W * this.S}px;height:${this.H * this.S}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs); this.sicher = setTimeout(() => this.weg(), this.ende + 4000);
      const t0 = performance.now(), raf = root.ppTaktRaf || root.requestAnimationFrame; let nr = -1, vor = 0;
      const schritt = () => {
        if (this.tot) return; const t = performance.now() - t0, n = Math.floor(t / TAKT);
        if (n !== nr) { nr = n; let weiter = false; try { weiter = this.bild(t, Math.min(100, t - vor)); } catch (e) { weiter = false; } vor = t; if (!weiter) { this.weg(); return; } }
        raf(schritt);
      };
      schritt(); return !this.tot;
    }
  }

  /** Bühne für eine Szene; `zone` = Element, an dem Pixelgröße und Mitwandern hängen, `ende` = Laufzeit in ms. Erst `s.los()` hängt die Leinwand ein. */
  root.ppFilmErlaubt = erlaubt;
  root.ppFilmBuehne = function (zone, ende, feld) { try { if (!erlaubt() || !zone) return null; const r = zone.getBoundingClientRect(); return r.width > 0 ? new Buehne(zone, ende, feld) : null; } catch (e) { return null; } };
  root.ppFilmStift = { RAMPE, dz, kasten, scheibe, ring, linie, flaeche, k01, lerp, rr, ri, aus, ueber };
})(window);
