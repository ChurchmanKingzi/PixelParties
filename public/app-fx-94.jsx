// app-fx-94: Firework Cannon — drei Raketen steigen von der Kanone auf, ziehen im Bogen zum Ziel und zünden dort bunte Pixel-Feuerwerke; Sternchen kreisen um das betäubte Ziel (Pixelart, 30 Bilder/s)
//
// ═════════════════════════════════════════════════════════════════
//  Server (cards/effects/firework-cannon.js) schickt `play_firework_cannon` (Handler in app-board.jsx):
//   `{ from: { owner, heroIdx, zoneSlot }, to: { owner, heroIdx, zoneSlot }, ms }` — `zoneSlot` −1 = Heldenzone, sonst Support-Zone (Kanone bzw. Creature).
//   Ablauf (GESAMT_MS = 1250): 0–160 Zündfunken an der Kanone · 120/220/320 je eine Rakete startet (Bogen zum Ziel, Funkenschweif in Gelb→Orange→Rot, Kopf 3 × 3 Zellen)
//   · 660/760/860 Rakete 1/2/3 zündet am Ziel (Türkis, Violett, Rot: 8 Strahlen + Funkenring, Bayer-Dither statt Alpha) · ab 900 liegt der Stun: drei gelbe Sternchen kreisen
//   über dem Ziel, Eckmarken in Gelb blinken · 1050–1250 alles löst sich per Dither auf.
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der Zielreihe (`ppFxHeldPixel`, gerundet, mind. 2); alle Positionen rasten auf S, kein Drehen (der Rakete reicht ein Kopf aus Zellen),
//  kein Alpha (Mischen nur als Bayer-Dither), eine fensterfüllende Leinwand, nur beim Bildwechsel gezeichnet.
//  Rückfall (Animationen aus, Retro, `__ppFx94Aus`, Zonen fehlen): `ppFx94Start` gibt false zurück — der Server wartet dieselbe Zeit.
//  Klänge (jeder Bildzeitpunkt hat einen): Zündung `burn`, Starts `projectile`, Zündungen `booster_burst` + `booster_glitter`, Stun `debuff`.
//  ANIM_MS (Skript) und GESAMT_MS (hier) gemeinsam ändern.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const GESAMT_MS = 1250;
  const START = [120, 220, 320];       // Start der drei Raketen
  const FLUG = 540;                    // Flugzeit je Rakete → Zündung bei START + FLUG
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rd = Math.round;
  const F = {
    weiss: '#ffffff', gelb: '#f8ca21', gold: '#fbc86a', orange: '#ff8b1a', rot: '#ef2929', dunkelrot: '#b21a29',
    tuerkis: '#3adfcb', violett: '#7e41ba', hell: '#e5f5fa',
  };
  const FARBEN = [[F.tuerkis, F.hell, F.weiss], [F.violett, F.hell, F.weiss], [F.rot, F.orange, F.gelb]];   // je Rakete: Strahlen, Funken, Kern
  let ST = null;

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) setTimeout(f, ms); else f();
  }
  function erlaubt() {
    return !(root.__ppFx94Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false);
  }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top }; };

  function aufraeumen() {
    const s = ST;
    if (!s) return;
    ST = null;
    s.tot = true;
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
  }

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
      const s = ST = { tot: false, o, cvs, g, W, Hh, S, t0, Z: new Map() };
      klang('burn', { rate: 1.7, volume: 0.3 }, 0);
      START.forEach((ms, i) => klang('projectile', { rate: 1.5 + i * 0.2, volume: 0.3 }, ms));
      START.forEach((ms, i) => klang('booster_burst', { rate: 1.2 + i * 0.2, volume: 0.35 }, ms + FLUG));
      klang('booster_glitter', { rate: 1.1, volume: 0.35 }, START[0] + FLUG + 40);
      klang('debuff', { rate: 1.25, volume: 0.4 }, 900);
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

  const zelle = (g, S, x, y, c, n) => { g.fillStyle = c; g.fillRect(rd(x / S) * S, rd(y / S) * S, S * (n || 1), S * (n || 1)); };

  /** Raketenort bei Anteil u (0…1): Gerade Kanone → Ziel mit Bogen nach oben, die drei Raketen fächern seitlich auf. */
  function raketenOrt(a, b, i, u, S) {
    const dx = b.x - a.x, dy = b.y - a.y, dist = Math.hypot(dx, dy);
    const hoehe = Math.max(10 * S, Math.min(dist * 0.45, 22 * S)) * (1 + (i - 1) * 0.25);
    const fan = (i - 1) * 7 * S * Math.sin(u * Math.PI);
    return { x: a.x + dx * u + fan, y: a.y + dy * u - 4 * hoehe * u * (1 - u) };
  }

  function maleRakete(g, S, a, b, i, u, t) {
    // Schweif: ältere Orte, Farbe Gelb → Orange → Rot, zum Ende hin gedithert
    for (let k = 14; k >= 1; k--) {
      const uk = u - k * 0.018;
      if (uk < 0) continue;
      if (k > 3 && ((k + Math.floor(t / TAKT)) & 1)) continue;          // Funkenschweif flackert
      const p = raketenOrt(a, b, i, uk, S);
      const c = k < 3 ? F.gelb : k < 7 ? F.orange : k < 11 ? F.rot : F.dunkelrot;
      if (k > 8 && (BAYER[k & 3][i & 3] > 8)) continue;
      zelle(g, S, p.x, p.y, c, k < 7 ? 2 : 1);
    }
    // Kopf: 5 × 5 Zellen — roter Körper mit weißem Kern, gelbe Spitze, dunkle Düsen
    const p = raketenOrt(a, b, i, u, S);
    const Z = 2 * S;   // Kopf aus 2 × 2-Zellen-Blöcken, damit er neben den Helden lesbar bleibt
    const x = rd(p.x / S) * S - 2 * Z, y = rd(p.y / S) * S - 2 * Z;
    const muster = ['..Y..', '.RRR.', 'RRWRR', '.RRR.', '.D.D.'];
    const farbe = { Y: F.gelb, R: F.rot, W: F.weiss, D: F.dunkelrot };
    for (let j = 0; j < 5; j++) for (let k2 = 0; k2 < 5; k2++) {
      const c = farbe[muster[j][k2]];
      if (c) { g.fillStyle = c; g.fillRect(x + k2 * Z, y + j * Z, Z, Z); }
    }
  }

  /** Feuerwerk bei Anteil a (0…1) um (cx, cy): 8 Strahlen aus Zellen + Funkenring, dann Funkenfall; alles in Zellen, Ausblenden per Bayer-Dither. */
  function maleBurst(g, S, cx, cy, a, farben, takt, breite) {
    if (a < 0 || a > 1) return;
    const [c1, c2, c3] = farben;
    const R = Math.max(20 * S, breite * 0.62) * (0.25 + 0.75 * Math.sqrt(a));
    const dich = a > 0.6 ? k01(1 - (a - 0.6) / 0.4) : 1;
    const dither = (ix, iy) => dich >= 0.99 || (BAYER[iy & 3][ix & 3] + 0.5) / 16 <= dich;
    const bx = rd(cx / S) * S, by = rd(cy / S) * S;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
    dirs.forEach(([dx, dy], d) => {
      const n = Math.floor(R / S);
      for (let k = 1; k <= n; k++) {
        if (a > 0.35 && k < n * (a - 0.35)) continue;                 // der Strahl löst sich vom Zentrum her ab
        const diag = dx && dy ? 0.72 : 1;
        const ix = rd(dx * k * diag), iy = rd(dy * k * diag);
        if (!dither(k + d, k)) continue;
        g.fillStyle = (k + takt) % 3 === 0 ? c2 : c1;
        g.fillRect(bx + ix * S, by + iy * S, dx && dy ? S : S * 2, dx && dy ? S : S * 2);
        if (k === n) { g.fillStyle = c3; g.fillRect(bx + ix * S, by + iy * S, S, S); }
      }
    });
    // Funkenring aus 14 Zellen, fällt am Ende (Schwerkraft in ganzen Zellen)
    const fall = Math.floor(a * a * 5);
    for (let j = 0; j < 20; j++) {
      const w = (j / 20) * Math.PI * 2 + 0.2;
      const rr = R * 0.85;
      const ix = rd((Math.cos(w) * rr) / S), iy = rd((Math.sin(w) * rr * 0.85) / S) + fall;
      if (!dither(j, j + 1)) continue;
      g.fillStyle = j % 3 === 0 ? c3 : j % 3 === 1 ? c2 : c1;
      g.fillRect(bx + ix * S, by + iy * S, S, S);
    }
    // Kern: kurz hell
    if (a < 0.3) { g.fillStyle = c3; g.fillRect(bx - S, by - S, S * 3, S * 3); g.fillStyle = F.weiss; g.fillRect(bx, by, S, S); }
  }

  /** Sternchen (5 Zellen, Plus-Form) um die Mitte: Ellipsenbahn, Bahn in Zellen. */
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

  /** Harte Eckmarken (L-Stücke) um die Zone. */
  function maleEcken(g, S, r, c, arm) {
    const l = rd(r.l / S) * S, t = rd(r.t / S) * S, rr = rd((r.l + r.w) / S) * S - S, b = rd((r.t + r.h) / S) * S - S;
    g.fillStyle = c;
    for (let k = 0; k < arm; k++) {
      g.fillRect(l + k * S, t, S, S); g.fillRect(l, t + k * S, S, S);
      g.fillRect(rr - k * S, t, S, S); g.fillRect(rr, t + k * S, S, S);
      g.fillRect(l + k * S, b, S, S); g.fillRect(l, b - k * S, S, S);
      g.fillRect(rr - k * S, b, S, S); g.fillRect(rr, b - k * S, S, S);
    }
  }

  function zeichne(s, t) {
    const { g, S } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    if (t > GESAMT_MS) { aufraeumen(); return; }
    const am = lage(s, s.o.from), bm = lage(s, s.o.to);
    if (!am || !bm) { aufraeumen(); return; }
    const a = { x: am.x, y: am.y - am.h * 0.2 }, b = { x: bm.x, y: bm.y - bm.h * 0.1 };
    const takt = Math.floor(t / (TAKT * 2));

    // Zündfunken an der Kanone (Zündschnur: drei gelbe Zellen, flackern)
    if (t < 220) {
      for (let k = 0; k < 3; k++) {
        if (((takt + k) & 1) === 0) zelle(g, S, a.x + (k - 1) * 5 * S, a.y - S * (1 + (k & 1)), k === 1 ? F.weiss : F.gelb, 2);
      }
    }

    // Raketen im Flug
    START.forEach((st, i) => {
      const u = (t - st) / FLUG;
      if (u >= 0 && u < 1) maleRakete(g, S, a, b, i, u, t);
    });

    // Feuerwerke am Ziel
    START.forEach((st, i) => {
      const ba = (t - (st + FLUG)) / 420;
      if (ba >= 0 && ba <= 1) {
        const p = raketenOrt(a, b, i, 1, S);
        maleBurst(g, S, p.x + (i - 1) * 5 * S, p.y - 5 * S, ba, FARBEN[i], takt, bm.w);
      }
    });

    // Stun liegt: Sternchen + gelbe Eckmarken
    if (t >= 900) {
      const sicht = t > 1050 ? k01(1 - (t - 1050) / 200) : 1;
      maleSterne(g, S, bm, t, sicht);
      if (sicht > 0.5) maleEcken(g, S, bm, (takt & 1) ? F.gelb : F.orange, 3);
    }
  }
})(window);
