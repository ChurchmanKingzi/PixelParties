// app-fx-94: Firework Cannon — fünf Raketen steigen von der Kanone auf und zünden bunte Pixel-Feuerwerke rund ums Ziel, zum Schluss ein riesiges Finale mit Konfetti; danach kreisen Sternchen um das betäubte Ziel (Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Server (cards/effects/firework-cannon.js) schickt `play_firework_cannon` (Handler in app-board.jsx):
//   `{ from: { owner, heroIdx, zoneSlot }, to: { owner, heroIdx, zoneSlot }, ms }` — `zoneSlot` −1 = Heldenzone, sonst Support-Zone (Kanone bzw. Creature).
//   Ablauf (GESAMT_MS = 2500):
//    0–400     Zündfunken + Mündungsblitz an der Kanone (Dither-Rauch)
//    60…560    fünf Raketen starten (je 560 ms Flug, Funkenschweif Weiß→Gelb→Orange→Rot, fallende Glut)
//    620…1120  die Raketen zünden rund ums Ziel, jede ein anderes Muster in anderen Farben:
//              Pfingstrose (Magenta/Pink) · Doppelring (Cyan/Blau) · fünfzackiger Stern (Gelb/Orange) · Knistern (Grün/Lime, Funken zerplatzen in Mini-Funken) · Trauerweide (Gold, lange Schweife)
//    1450      FINALE am Ziel: Regenbogen-Pfingstrose + weißer Ring + Konfetti-Regen, großer Blitz; hier liegt der Stun
//    1450–2400 Sternchen kreisen über dem Ziel, Eckmarken wechseln durch den Regenbogen; 2250–2500 alles löst sich per Dither auf.
//  Jeder Funke ist eine Partikelbahn (Luftwiderstand + Schwerkraft, in Zellen gerechnet) mit Farbverlauf Weiß → Farbe → dunklere Glut → Dither-Auflösung und Schweif aus Vorgängerorten.
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der Zielreihe (`ppFxHeldPixel`, gerundet, mind. 2); alle Positionen rasten auf S, kein Drehen,
//  kein Alpha (Mischen nur als Bayer-Dither), eine fensterfüllende Leinwand, nur beim Bildwechsel gezeichnet.
//  Rückfall (Animationen aus, Retro, `__ppFx94Aus`, Zonen fehlen): `ppFx94Start` gibt false zurück — der Server wartet dieselbe Zeit.
//  Klänge (jeder Bildzeitpunkt hat einen): Zündung `burn`, Starts `projectile` + `booster_card_whoosh`, Zündungen `booster_burst` + `booster_glitter`, Knistern `booster_glitter` (hoch), Finale `booster_burst` (tief) + `pull_shatter` + `booster_glitter`, Stun `debuff`.
//  ANIM_MS (Skript) und GESAMT_MS (hier) gemeinsam ändern, ebenso STUN_NACH_MS = FINALE_MS.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const GESAMT_MS = 2500;
  const FINALE_MS = 1450;                       // Finale + Stun (= STUN_NACH_MS im Skript)
  const START = [60, 200, 320, 440, 560];       // Start der fünf Raketen
  const FLUG = 560;                             // Flugzeit je Rakete → Zündung bei START + FLUG
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rd = Math.round;
  // Palettenfarben (data/palette.json): kräftige Feuerwerksfarben + je eine dunklere „Glut"-Stufe
  const F = {
    weiss: '#ffffff', hell: '#e5f5fa', rot: '#ff1a1a', dunkelrot: '#b21a29', orange: '#ff8b1a', glutorange: '#cf5f00',
    gelb: '#ffe23d', glutgelb: '#e3ce36', gold: '#fbc86a', lime: '#b1ff1a', gruen: '#1aff73', glutgruen: '#4bcd7c',
    cyan: '#1aedff', glutcyan: '#1788bd', blau: '#1ca9fd', glutblau: '#3866f0', violett: '#a040ff', glutviolett: '#7a2bd0',
    magenta: '#f821e3', glutmagenta: '#9544d5', pink: '#fb1ea9', glutpink: '#ea2f80',
  };
  const GLUT = {
    [F.weiss]: F.hell, [F.rot]: F.dunkelrot, [F.orange]: F.glutorange, [F.gelb]: F.glutgelb, [F.gold]: F.glutorange,
    [F.lime]: F.glutgruen, [F.gruen]: F.glutgruen, [F.cyan]: F.glutcyan, [F.blau]: F.glutblau, [F.violett]: F.glutviolett,
    [F.magenta]: F.glutmagenta, [F.pink]: F.glutpink,
  };
  const REGENBOGEN = [F.rot, F.orange, F.gelb, F.lime, F.gruen, F.cyan, F.blau, F.violett, F.magenta, F.pink];
  // Die fünf Raketen: Ziel-Versatz (in Einheiten der Zielgröße u), Muster, Farben
  const SALVEN = [
    { dx: -1.5, dy: -1.1, typ: 'rose', farben: [F.magenta, F.pink, F.weiss] },
    { dx: 1.6, dy: -1.3, typ: 'ring', farben: [F.cyan, F.blau, F.weiss] },
    { dx: 0.1, dy: -2.1, typ: 'stern', farben: [F.gelb, F.orange, F.weiss] },
    { dx: -0.75, dy: -0.35, typ: 'knistern', farben: [F.gruen, F.lime, F.weiss] },
    { dx: 0.95, dy: -0.55, typ: 'weide', farben: [F.gold, F.gelb, F.weiss] },
  ];
  let ST = null;

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) setTimeout(f, ms); else f();
  }
  function erlaubt() {
    return !(root.__ppFx94Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false);
  }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top }; };
  function rngBau(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  function aufraeumen() {
    const s = ST;
    if (!s) return;
    ST = null;
    s.tot = true;
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    (s.zeitgeber || []).forEach((h) => { try { clearTimeout(h); } catch (e) { /* weg */ } });
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
  }

  // ───────────────────────── Partikel-Muster ─────────────────────────
  /** Baut die Funken eines Feuerwerks. Geschwindigkeiten in Zellen/s; Reichweite ≈ R Zellen (v = R·k). */
  function baueFunken(typ, R, farben, rnd) {
    const P = [];
    let k = 1.8, g = 16;
    const add = (ang, sp, col, leben, extra) => P.push(Object.assign({ vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, col, leben }, extra || {}));
    if (typ === 'rose') {
      for (let i = 0; i < 72; i++) {
        const ang = (i / 72) * Math.PI * 2 + rnd() * 0.08, schale = i % 3 === 0 ? 0.62 : 1;
        add(ang, R * k * schale * (0.93 + rnd() * 0.07), (i >> 1) % 2 ? farben[0] : farben[1], 950 + rnd() * 250, { spur: 3 });
      }
      for (let i = 0; i < 10; i++) add(rnd() * 6.28, R * k * 0.3 * rnd(), farben[2], 600 + rnd() * 200, { spur: 0 });
    } else if (typ === 'ring') {
      for (let i = 0; i < 40; i++) add((i / 40) * Math.PI * 2, R * k, farben[0], 1000 + rnd() * 120, { spur: 3, sq: 0.55 });
      for (let i = 0; i < 22; i++) add((i / 22) * Math.PI * 2 + 0.14, R * k * 0.55, farben[1], 900 + rnd() * 120, { spur: 2, sq: 0.55 });
      for (let i = 0; i < 8; i++) add(rnd() * 6.28, R * k * 0.2 * rnd(), farben[2], 500, { spur: 0 });
      g = 8;
    } else if (typ === 'stern') {
      const ecke = (e) => { const w = -Math.PI / 2 + (e * Math.PI) / 5, r = e % 2 === 0 ? 1 : 0.42; return [Math.cos(w) * r, Math.sin(w) * r]; };
      for (let e = 0; e < 10; e++) {
        const [ax, ay] = ecke(e), [bx, by] = ecke(e + 1);
        for (let j = 0; j < 8; j++) {
          const f = j / 8, px = ax + (bx - ax) * f, py = ay + (by - ay) * f;
          P.push({ vx: px * R * k, vy: py * R * k, col: e % 2 ? farben[1] : farben[0], leben: 1050 + rnd() * 100, spur: 2 });
        }
      }
      for (let i = 0; i < 10; i++) add((i / 10) * 6.28, R * k * 0.2, farben[2], 700, { spur: 0 });
      g = 5;
    } else if (typ === 'knistern') {
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2 + rnd() * 0.2, kinder = [];
        for (let j = 0; j < 7; j++) kinder.push({ a: rnd() * 6.28, s: (4 + rnd() * 9) * (R / 22), l: 380 + rnd() * 260 });
        add(ang, R * k * (0.8 + rnd() * 0.2), farben[i % 2], 560, { spur: 2, kinder, sub: 560 });
      }
      for (let i = 0; i < 12; i++) add(rnd() * 6.28, R * k * 0.45 * rnd(), farben[2], 700, { spur: 0 });
    } else if (typ === 'weide') {
      k = 1.25; g = 36;
      for (let i = 0; i < 52; i++) add((i / 52) * Math.PI * 2 + rnd() * 0.1, R * k * (0.55 + rnd() * 0.45), i % 4 === 0 ? farben[2] : farben[i % 2], 1500 + rnd() * 300, { spur: 7 });
    } else if (typ === 'finale') {
      for (let i = 0; i < 110; i++) {
        const schale = i % 3, ang = (i / 110) * Math.PI * 2 * 3.1 + rnd() * 0.1;
        add(ang, R * k * (schale === 0 ? 1 : schale === 1 ? 0.72 : 0.45) * (0.94 + rnd() * 0.06), REGENBOGEN[(i * 7) % REGENBOGEN.length], 1000 + rnd() * 200, { spur: 3 });
      }
      for (let i = 0; i < 30; i++) add((i / 30) * Math.PI * 2, R * k * 1.12, F.weiss, 1100, { spur: 4, sq: 0.7 });
      g = 12;
    }
    return { P, k, g };
  }

  /** Position (Zellen) eines Funkens `ts` Sekunden nach Zündung. */
  function ort(p, k, g, ts) {
    const d = (1 - Math.exp(-k * ts)) / k;
    return [p.vx * d, (p.vy * (p.sq || 1)) * d + 0.5 * g * ts * ts];
  }

  /** Dither-Auflösung am Lebensende (q = Alter/Lebensdauer). */
  const sichtbar = (q, i) => q < 0.8 || (BAYER[i & 3][(i >> 2) & 3] + 0.5) / 16 <= k01(1 - (q - 0.8) / 0.2);

  /** Zeichnet ein Feuerwerk `a` ms nach Zündung. */
  function maleFeuerwerk(g, S, B, a, fr) {
    const cx = rd(B.x / S), cy = rd(B.y / S);
    // Blitz: gedithertes Scheibchen in den ersten ~130 ms, Kern weiß
    if (a < 130) {
      const dich = 1 - a / 130, rr = (B.finale ? 15 : 7) + 2;
      for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) {
        const dd = Math.hypot(x, y);
        if (dd > rr) continue;
        if ((BAYER[y & 3][x & 3] + 0.5) / 16 > dich * (1 - (dd / rr) * 0.55)) continue;
        g.fillStyle = dd < rr * 0.45 ? F.weiss : B.farben[0];
        g.fillRect((cx + x) * S, (cy + y) * S, S, S);
      }
    }
    const P = B.fx.P;
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      if (!p.sub || a <= p.sub) { maleFunke(g, S, B, p, i, a, cx, cy, fr); continue; }
      // Knister-Funke: zerplatzt in Mini-Funken, die zwischen den Bildern flackern
      const [px, py] = ort(p, B.fx.k, B.fx.g, p.sub / 1000), t2 = (a - p.sub) / 1000;
      if (t2 > 0.65) continue;
      for (let j = 0; j < p.kinder.length; j++) {
        const c = p.kinder[j];
        if (t2 * 1000 > c.l || ((fr + j + i) & 1)) continue;
        const d = (1 - Math.exp(-3 * t2)) / 3, x = cx + px + Math.cos(c.a) * c.s * 3 * d, y = cy + py + Math.sin(c.a) * c.s * 3 * d + 14 * t2 * t2;
        g.fillStyle = j % 3 === 0 ? F.weiss : j % 3 === 1 ? B.farben[0] : B.farben[1];
        g.fillRect(rd(x) * S, rd(y) * S, S, S);
      }
      if (t2 < 0.07) { g.fillStyle = F.weiss; g.fillRect((cx + rd(px)) * S, (cy + rd(py)) * S, 2 * S, 2 * S); }   // Zündpunkt
    }
  }

  function maleFunke(g, S, B, p, i, a, cx, cy, fr) {
    const q = a / p.leben;
    if (q >= 1 || !sichtbar(q, i)) return;
    const { k, g: gr } = B.fx;
    const ts = a / 1000;
    const glut = GLUT[p.col] || F.glutviolett;
    const c = q < 0.07 ? F.weiss : q < 0.55 ? p.col : glut;
    // Schweif: Vorgängerorte, nach hinten dunkler und löchriger (Dither)
    for (let j = p.spur; j >= 1; j--) {
      const tj = ts - j * 0.042;
      if (tj < 0) continue;
      if (j > 1 && ((fr + j + i) & 1)) continue;
      const [sx, sy] = ort(p, k, gr, tj);
      g.fillStyle = j < 3 ? c : glut;
      const dick = j < 2 && q < 0.7 ? 2 : 1;
      g.fillRect((cx + rd(sx)) * S, (cy + rd(sy)) * S, dick * S, dick * S);
    }
    const [x, y] = ort(p, k, gr, ts);
    const gross = q < 0.62 && p.spur > 0;
    g.fillStyle = c;
    g.fillRect((cx + rd(x)) * S, (cy + rd(y)) * S, gross ? 2 * S : S, gross ? 2 * S : S);
    if (gross && q < 0.2 && ((fr + i) & 3) === 0) { g.fillStyle = F.weiss; g.fillRect((cx + rd(x)) * S, (cy + rd(y)) * S, S, S); }   // Glitzern
  }

  /** Konfetti-Regen (Finale): kleine bunte Stücke fallen vom Ziel nach unten, flattern in ganzen Zellen. */
  function maleKonfetti(g, S, K, a, fr) {
    if (!K || a < 0 || a > 1250) return;
    const ts = a / 1000;
    for (let i = 0; i < K.length; i++) {
      const c = K[i], q = a / c.l;
      if (q >= 1) continue;
      if (q > 0.78 && (BAYER[i & 3][(i >> 2) & 3] + 0.5) / 16 > (1 - q) / 0.22) continue;
      const x = c.x + rd(Math.sin(ts * c.w + c.ph) * c.sw) + c.vx * ts, y = c.y + c.vy * ts + 9 * ts * ts;
      const breit = ((fr + i) >> 1) & 1;
      g.fillStyle = (fr + i) % 7 === 0 ? F.weiss : c.col;
      g.fillRect(rd(x) * S, rd(y) * S, breit ? 2 * S : S, breit ? S : 2 * S);
    }
  }

  /** Raketenort bei Anteil u (0…1): Linie Kanone → Zündpunkt mit seitlichem Bogen und leichtem Schlängeln. */
  function raketenOrt(a, b, i, u, S) {
    const bogen = Math.sin(u * Math.PI) * (i - 2) * 3 * S;
    const wackel = Math.sin(u * 17 + i * 1.7) * S * 1.5 * (1 - u * 0.5);
    return { x: a.x + (b.x - a.x) * u + bogen + wackel, y: a.y + (b.y - a.y) * u };
  }

  const zelle = (g, S, x, y, c, n) => { g.fillStyle = c; g.fillRect(rd(x / S) * S, rd(y / S) * S, S * (n || 1), S * (n || 1)); };

  function maleRakete(g, S, a, b, i, u, t) {
    const fr = Math.floor(t / TAKT);
    // Schweif: ältere Orte, Weiß → Gelb → Orange → Rot → Glut, flackernd; die Glut sinkt nach unten
    for (let k = 16; k >= 1; k--) {
      const uk = u - k * 0.016;
      if (uk < 0) continue;
      if (k > 3 && ((k + fr) & 1)) continue;
      if (k > 9 && BAYER[k & 3][i & 3] > 9) continue;
      const p = raketenOrt(a, b, i, uk, S);
      const c = k < 3 ? F.weiss : k < 6 ? F.gelb : k < 10 ? F.orange : k < 14 ? F.rot : F.dunkelrot;
      zelle(g, S, p.x, p.y + ((k * k) >> 4) * S, c, k < 6 ? 2 : 1);
    }
    // Kopf aus 2 × 2-Zellen-Blöcken: gelbe Spitze, roter Körper, weißer Kern, dunkle Düsen
    const p = raketenOrt(a, b, i, u, S);
    const Z = 2 * S;
    const x = rd(p.x / S) * S - 2 * Z, y = rd(p.y / S) * S - 2 * Z;
    const muster = ['..Y..', '.RRR.', 'RRWRR', '.RRR.', '.D.D.'];
    const farbe = { Y: F.gelb, R: F.rot, W: F.weiss, D: F.dunkelrot };
    for (let j = 0; j < 5; j++) for (let k2 = 0; k2 < 5; k2++) {
      const c = farbe[muster[j][k2]];
      if (c) { g.fillStyle = c; g.fillRect(x + k2 * Z, y + j * Z, Z, Z); }
    }
  }

  /** Sternchen (Plus-Form) um die Mitte: Ellipsenbahn, Bahn in Zellen. */
  function maleSterne(g, S, m, t, sicht) {
    const sx = rd(m.x / S) * S, sy = rd((m.y - m.h * 0.38) / S) * S;
    for (let k = 0; k < 3; k++) {
      const w = (t / 420) * Math.PI * 2 + (k * Math.PI * 2) / 3;
      const px = rd((sx + Math.cos(w) * 12 * S) / S) * S, py = rd((sy + Math.sin(w) * 4 * S) / S) * S;
      if (sicht < 0.99 && (BAYER[k & 3][(k + 1) & 3] + 0.5) / 16 > sicht) continue;
      g.fillStyle = F.gelb;
      g.fillRect(px, py - 3 * S, 2 * S, S * 8); g.fillRect(px - 3 * S, py, S * 8, 2 * S);
      g.fillStyle = F.weiss; g.fillRect(px, py, 2 * S, 2 * S);
    }
  }

  /** Harte Eckmarken (L-Stücke) um die Zone, jede Ecke in einer anderen Regenbogenfarbe. */
  function maleEcken(g, S, r, takt, arm) {
    const l = rd(r.l / S) * S, t = rd(r.t / S) * S, rr = rd((r.l + r.w) / S) * S - S, b = rd((r.t + r.h) / S) * S - S;
    [[l, t, 1, 1], [rr, t, -1, 1], [l, b, 1, -1], [rr, b, -1, -1]].forEach(([x, y, sx, sy], j) => {
      g.fillStyle = REGENBOGEN[(takt + j * 3) % REGENBOGEN.length];
      for (let k = 0; k < arm; k++) { g.fillRect(x + sx * k * S, y, S, S); g.fillRect(x, y + sy * k * S, S, S); }
    });
  }

  // ───────────────────────── Start ─────────────────────────
  /** `o`: { from: { el, sel }, to: { el, sel } }. Gibt false zurück, wenn nichts gezeigt werden kann. */
  root.ppFx94Start = function (o) {
    try {
      if (!erlaubt() || !o || !o.from || !o.to || !o.from.el || !o.to.el) return false;
      if (ST) aufraeumen();
      const S = Math.max(2, rd(root.ppFxHeldPixel ? root.ppFxHeldPixel(o.to.el).px : 3));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const t0 = performance.now();
      const rnd = rngBau((Math.random() * 4294967296) >>> 0);
      const s = ST = { tot: false, o, cvs, g, W, Hh, S, t0, Z: new Map(), rnd, salven: null, finale: null, konfetti: null, konfettiT: 0, zeitgeber: [] };
      const zt = (ms, name, opts) => { s.zeitgeber.push(setTimeout(() => klang(name, opts, 0), ms)); };
      klang('burn', { rate: 1.7, volume: 0.3 }, 0);
      START.forEach((ms, i) => {
        const zuend = ms + FLUG;
        zt(ms, 'projectile', { rate: 1.45 + i * 0.12, volume: 0.28 });
        zt(ms + 40, 'booster_card_whoosh', { rate: 1.9 + i * 0.1, volume: 0.18 });
        zt(zuend, 'booster_burst', { rate: 1.05 + ((i * 37) % 5) * 0.08, volume: 0.34 });
        zt(zuend + 70, 'booster_glitter', { rate: 0.95 + i * 0.07, volume: 0.3 });
        if (SALVEN[i].typ === 'knistern') [520, 600, 690].forEach((m, j) => zt(zuend + m, 'booster_glitter', { rate: 1.7 + j * 0.15, volume: 0.22 }));
      });
      zt(FINALE_MS, 'booster_burst', { rate: 0.82, volume: 0.5 });
      zt(FINALE_MS + 30, 'pull_shatter', { rate: 1.15, volume: 0.28 });
      zt(FINALE_MS + 90, 'booster_glitter', { rate: 0.85, volume: 0.45 });
      zt(FINALE_MS + 160, 'debuff', { rate: 1.25, volume: 0.4 });
      zt(FINALE_MS + 420, 'booster_glitter', { rate: 1.5, volume: 0.25 });
      s.sicher = setTimeout(() => aufraeumen(), GESAMT_MS + 1500);
      const raf = root.ppTaktRaf || root.requestAnimationFrame;
      let nr = -1;
      const schritt = () => {
        if (s.tot || ST !== s) return;
        const jetzt = performance.now(), nn = Math.floor(jetzt / TAKT);
        if (nn !== nr) { nr = nn; try { zeichne(s, jetzt - s.t0); } catch (err) { aufraeumen(); return; } }
        raf(schritt);
      };
      schritt();
      return true;
    } catch (err) { aufraeumen(); return false; }
  };
  root.ppFx94Aktiv = () => !!(ST && !ST.tot);

  function lage(s, z) {
    if (z.el && !z.el.isConnected && z.sel) { const el = document.querySelector(z.sel); if (el) z.el = el; }
    if (z.el && z.el.isConnected) { const m = mitte(z.el); if (m.w > 0) s.Z.set(z, m); }
    return s.Z.get(z) || null;
  }

  /** Legt beim ersten Bild fest, wo die Feuerwerke zünden (rund um das Ziel, im Fenster gehalten). */
  function plane(s, bm) {
    const S = s.S, u = Math.max(bm.w, bm.h), Rn = Math.max(36, Math.min(62, rd((u / S) * 1.4)));
    const halte = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    s.salven = SALVEN.map((sv, i) => {
      const R = rd(Rn * (sv.typ === 'weide' ? 1.0 : sv.typ === 'stern' ? 1.05 : 0.9));
      const x = halte(bm.x + sv.dx * u, (R + 2) * S, s.W - (R + 2) * S), y = halte(bm.y + sv.dy * u, (R + 2) * S, s.Hh - (R + 2) * S);
      return { x, y, farben: sv.farben, fx: baueFunken(sv.typ, R, sv.farben, s.rnd), t: START[i] + FLUG, typ: sv.typ, finale: false };
    });
    const RF = rd(Rn * 1.75);
    const fx = halte(bm.x, (RF + 2) * S, s.W - (RF + 2) * S), fy = halte(bm.y - bm.h * 0.15, (RF + 2) * S, s.Hh - (RF + 2) * S);
    s.finale = { x: fx, y: fy, farben: [F.gelb, F.pink, F.cyan], fx: baueFunken('finale', RF, null, s.rnd), t: FINALE_MS, typ: 'finale', finale: true };
    s.konfetti = [];
    for (let i = 0; i < 70; i++) {
      s.konfetti.push({
        x: fx / S + (s.rnd() - 0.5) * (bm.w / S) * 1.3, y: fy / S - (s.rnd() * 6 + 2), vx: (s.rnd() - 0.5) * 7, vy: 8 + s.rnd() * 14,
        sw: 1 + s.rnd() * 3, w: 6 + s.rnd() * 6, ph: s.rnd() * 6.28, col: REGENBOGEN[i % REGENBOGEN.length], l: 800 + s.rnd() * 450,
      });
    }
    s.konfettiT = FINALE_MS + 120;
  }

  function zeichne(s, t) {
    const { g, S } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    if (t > GESAMT_MS) { aufraeumen(); return; }
    const am = lage(s, s.o.from), bm = lage(s, s.o.to);
    if (!am || !bm) { aufraeumen(); return; }
    if (!s.salven) plane(s, bm);
    const a = { x: am.x, y: am.y - am.h * 0.2 };
    const fr = Math.floor(t / TAKT), takt = Math.floor(t / (TAKT * 2));

    // Zündfunken + Mündungsblitz mit Dither-Rauch an der Kanone
    if (t < 220) {
      for (let k = 0; k < 3; k++) {
        if (((takt + k) & 1) === 0) zelle(g, S, a.x + (k - 1) * 5 * S, a.y - S * (1 + (k & 1)), k === 1 ? F.weiss : F.gelb, 2);
      }
    }
    if (t > 40 && t < 400) {
      const dich = 1 - (t - 40) / 360, ax = rd(a.x / S), ay = rd(a.y / S) - (t > 160 ? (t - 160) >> 5 : 0);
      for (let y = -6; y <= 2; y++) for (let x = -7; x <= 7; x++) {
        const dd = Math.hypot(x * 0.8, y + 2);
        if (dd > 6.5 || (BAYER[(y + 8) & 3][(x + 8) & 3] + 0.5) / 16 > dich * (1 - dd / 8)) continue;
        g.fillStyle = t < 160 ? (dd < 3 ? F.weiss : F.gelb) : (dd < 4 ? F.hell : F.glutcyan);
        g.fillRect((ax + x) * S, (ay + y) * S, S, S);
      }
    }

    // Raketen im Flug (jede zielt auf den Zündpunkt ihres Feuerwerks)
    START.forEach((st, i) => {
      const u = (t - st) / FLUG;
      if (u >= 0 && u < 1) maleRakete(g, S, a, s.salven[i], i, u, t);
    });

    // Feuerwerke rund ums Ziel + Finale + Konfetti
    s.salven.forEach((B) => { const aa = t - B.t; if (aa >= 0 && aa <= 1800) maleFeuerwerk(g, S, B, aa, fr); });
    const FA = t - s.finale.t;
    if (FA >= 0 && FA <= 1400) maleFeuerwerk(g, S, s.finale, FA, fr);
    maleKonfetti(g, S, s.konfetti, t - s.konfettiT, fr);

    // Stun liegt: Sternchen + Regenbogen-Eckmarken
    if (t >= FINALE_MS) {
      const sicht = t > 2250 ? k01(1 - (t - 2250) / 250) : 1;
      maleSterne(g, S, bm, t, sicht);
      if (sicht > 0.5) maleEcken(g, S, bm, takt, 4);
    }
  }
})(window);
