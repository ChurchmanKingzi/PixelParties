// ═════════════════════════════════════════════════════════════════
//  app-fx-118 — Experimentation   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignis (Server → Client, Handler in app-board.jsx): `play_experimentation` `{ kind: 'werk' | 'glow' }` (cards/effects/experimentation.js; `WERK_MS`/`GLOW_MS` spiegeln PP_FX118).
//  Die oberste Deckkarte liegt VERDECKT in der Bildmitte (Haltestelle der gemeinsamen Deck-Bausteine: Mittelpunkt (Fensterbreite/2 | Fensterhöhe/2 − 160), Karte 128 × 180 px, Maßstab 2).
//    'werk'  1900 ms: Werkzeuge gleiten von den Rändern heran und bearbeiten die Karte — zwei Hämmer (Stiel oben, KOPF unten) schlagen abwechselnd mit dem Kopf von oben auf (Aufschlag: Funken, Staubwölkchen, Rissmarken
//            bleiben liegen, die Karte „zuckt" per Kontur-Blitz), ein Schraubenzieher bohrt von unten (Zittern, Funkenspirale), ein Schraubenschlüssel dreht von der Seite (zwei Lagen im Wechsel).
//            Zuletzt ziehen sich die Werkzeuge zurück (Dither). Danach dreht der Server die Karte um (`mill_center_flip`, eigener Handler).
//    'glow'   700 ms: die aufgedeckte Karte (ein Artifact) leuchtet WEISS auf — Bayer-Dither-Fläche in Kartengröße schwillt an und klingt aus, acht Strahlen, Funkelsterne — und aktiviert sich.
//  PIXELGRÖSSE: Rasterzelle S = max(2, round(Hero-Pixel)) (`ppFxHeldPixel` an der Haltestelle); alles rastet auf S. Kein Drehen (die Lagen des Schlüssels sind transponierte Muster), kein Alpha
//  (Dither), harte Kanten, Palettenfarben. Rückfall (Animationen aus, Retro, `__ppFx118Aus`): `ppFx118Start` gibt false zurück — der Server wartet gleich lang, die Karte wirkt trotzdem.
//  Klänge: Hammerschlag `heavy_impact` (tief, leise) + `pull_crack`; Schraubenzieher `pull_note` (hoch, ratternd); Schlüssel `ui_click`; Einfahren `elem_wind`; Aufleuchten `reveal` + `pull_sparkle`.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const WERK_MS = 1900, GLOW_MS = 700, MAX_MS = 6000;
  const T_EIN = 260, T_AUS = 1620;                   // Werkzeuge: Einfahren 0–260, Arbeit bis 1620, Rückzug 1620–1900
  const SCHLAG = 440;                                // Takt eines Hammers (ms): oben → Schlag → halten
  root.PP_FX118 = { WERK_MS, GLOW_MS };
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const bay = (x, y) => (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16;
  const F = {
    weiss: '#ffffff', hellGrau: '#e6e6e6', grau: '#a8a8a8', dunkelGrau: '#535353', rand: '#1f0f04', gelb: '#fad54a', orange: '#ff7d00', rot: '#c80000', hellRot: '#ef2929',
    braun: '#9d612f', dunkelBraun: '#5a341a', stahl: '#9aa3b6', stahlHell: '#e5edfa',
  };
  const rd = Math.round;
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const aus = (u) => 1 - (1 - k01(u)) * (1 - k01(u));
  const hash = (a, b) => { let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const SZENEN = [];
  const KW = 128, KH = 180;                          // Kartengröße auf dem Bildschirm (Maßstab 2)
  const M = 2;                                       // Werkzeug-Sprites: jede Mustereinheit = M×M Zellen (kräftige Werkzeuge im Verhältnis zur Karte)

  // ── Werkzeug-Sprites (Zeichen → Farbe; '.' leer) ──
  const PAL = { G: F.hellGrau, g: F.grau, d: F.dunkelGrau, b: F.braun, B: F.dunkelBraun, r: F.rot, R: F.hellRot, y: F.gelb, s: F.stahl, S: F.stahlHell, o: F.orange };
  // Hammer: Stiel OBEN (Hand), Kopf UNTEN — der Kopf schlägt auf die Karte, nie der Stiel (Befund 16.12.2026).
  const HAMMER = [
    '....bBb....',
    '....bBb....',
    '....bBb....',
    '....bBb....',
    '....bBb....',
    '....bBb....',
    '.dGGGGGGGd.',
    'dGGGGGGGggd',
    'dGgggggggdd',
    '.dgggggggd.',
    '..ddddddd..',
  ];
  const SCHRAUB = [
    '..yy..',
    '.yRRy.',
    '.RRRr.',
    '.RRRr.',
    '.RRRr.',
    '.RRRr.',
    '..rr..',
    '..Ss..',
    '..Ss..',
    '..Ss..',
    '..Ss..',
    '..Ss..',
    '..Ss..',
    '...d..',
  ];
  const SCHLUESSEL = [
    'sS..Ss',
    'sSs.sS',
    'sSSssS',
    '.sSSs.',
    '..Ss..',
    '..Ss..',
    '..Ss..',
    '..Ss..',
    '..Ss..',
    '..Ss..',
    '..ss..',
    '..dd..',
  ];
  const transp = (m) => { const h = m.length, w = m[0].length; const o = []; for (let x = 0; x < w; x++) { let r = ''; for (let y = 0; y < h; y++) r += m[y][x]; o.push(r); } return o; };
  const SCHRAUB_AUF = SCHRAUB.slice().reverse();        // von unten: Spitze oben (Zeilen gespiegelt, exakte Pixel)
  const SCHLUESSEL_Q = transp(SCHLUESSEL);           // 90°-Lage (Muster transponiert: exakte Pixel, keine Drehung)

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) return setTimeout(f, ms); f();
    return null;
  }
  function erlaubt() { return !(root.__ppFx118Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }

  function aufraeumen(s) {
    if (!s || s.tot) return;
    s.tot = true;
    const i = SZENEN.indexOf(s); if (i >= 0) SZENEN.splice(i, 1);
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    (s.zeitgeber || []).forEach((h) => { try { clearTimeout(h); } catch (e) { /* weg */ } });
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
  }

  function zelle(s, x, y, farbe, w, h) { s.g.fillStyle = farbe; s.g.fillRect(x * s.S, y * s.S, (w || 1) * s.S, (h || 1) * s.S); }
  /** Muster malen; `sicht` 0..1 als Bayer-Dither; unten rechts ein dunkler Schatten. */
  function sprite(s, muster, zx, zy, sicht) {
    const d = sicht == null ? 1 : sicht;
    for (let pass = 0; pass < 2; pass++) {
      for (let j = 0; j < muster.length; j++) for (let i = 0; i < muster[j].length; i++) {
        const c = muster[j][i];
        if (c === '.') continue;
        if (d < 1 && bay(zx + i * M, zy + j * M) > d) continue;
        if (pass === 0) zelle(s, zx + i * M + 1, zy + j * M + 1, F.rand, M, M); else zelle(s, zx + i * M, zy + j * M, PAL[c] || F.grau, M, M);
      }
    }
  }
  function stern(s, zx, zy, gross, farbe) {
    zelle(s, zx, zy, farbe);
    zelle(s, zx - 1, zy, farbe); zelle(s, zx + 1, zy, farbe); zelle(s, zx, zy - 1, farbe); zelle(s, zx, zy + 1, farbe);
    if (gross) { zelle(s, zx - 2, zy, farbe); zelle(s, zx + 2, zy, farbe); zelle(s, zx, zy - 2, farbe); zelle(s, zx, zy + 2, farbe); }
  }
  function wolke(s, cx, cy, r, sicht) {
    for (let y = -r; y <= r; y++) for (let x = -Math.ceil(r * 1.4); x <= Math.ceil(r * 1.4); x++) {
      if ((x * x) / 1.96 + y * y > r * r) continue;
      if (bay(cx + x, cy + y) > sicht) continue;
      zelle(s, cx + x, cy + y, y > r * 0.35 ? F.grau : (x + y) & 1 ? F.weiss : F.hellGrau);
    }
  }

  // ── 'werk' ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
  /** Hammer: Phase im Takt (0..1): 0–0.45 angehoben, 0.45–0.58 Schlag nach unten, danach auf der Karte halten. Rückgabe: Höhe über der Schlagstelle in Zellen + ob gerade Aufschlag. */
  function hammerPhase(t, versatz) {
    const u = (((t - versatz) % SCHLAG) + SCHLAG) % SCHLAG / SCHLAG;
    if (u < 0.45) return { hoch: 9 - rd(u / 0.45 * 2), schlag: false, n: Math.floor((t - versatz) / SCHLAG) };
    if (u < 0.58) return { hoch: rd(9 * (1 - (u - 0.45) / 0.13)), schlag: false, n: Math.floor((t - versatz) / SCHLAG) };
    return { hoch: 0, schlag: u < 0.72, n: Math.floor((t - versatz) / SCHLAG), a: (u - 0.58) * SCHLAG };
  }

  function zeichneWerk(s, t) {
    const { S, g } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    const kx = rd(s.mx / S), ky = rd(s.my / S), kw = rd(KW / S), kh = rd(KH / S);   // Karte in Zellen (Mitte kx|ky)
    const links = kx - rd(kw / 2), oben = ky - rd(kh / 2);
    const ein = aus(t / T_EIN), rueck = k01((t - T_AUS) / (WERK_MS - T_AUS)), sicht = rueck > 0 ? 1 - rueck : 1;
    const raus = (1 - ein) + rueck * 0.7;            // 0 = an der Arbeitsstelle, größer = weiter außen
    // Rissmarken früherer Schläge bleiben liegen
    for (const r of s.risse) {
      if (r.t > t) continue;
      const rx = r.x, ry = r.y;
      for (let k = 0; k < 5; k++) { const w = hash(r.n, k) * Math.PI * 2, l = 2 + rd(hash(k, r.n) * 3); for (let q = 1; q <= l; q++) zelle(s, rx + rd(Math.cos(w) * q), ry + rd(Math.sin(w) * q), F.rand); }
    }
    // zwei Hämmer von oben, versetzt
    for (let h = 0; h < 2; h++) {
      const px = links + rd(kw * (h ? 0.72 : 0.3)) - 5 * M, schlagY = oben + rd(kh * (h ? 0.36 : 0.56));
      const ph = hammerPhase(t, h * (SCHLAG / 2));
      const hoch = (ph.hoch + rd(raus * 26)) * M / 2;
      if (t > T_EIN && ph.hoch === 0 && !s.getroffen.has(h + ':' + ph.n) && t < T_AUS) {
        s.getroffen.add(h + ':' + ph.n);
        s.risse.push({ x: px + 5 * M, y: schlagY + 2, n: ph.n * 2 + h, t });
        s.funken.push({ x: px + 5 * M, y: schlagY + 2, t, n: ph.n * 2 + h });
        s.wolken.push({ x: px + 5 * M + (h ? 6 : -6), y: schlagY + 1, t, n: ph.n });
        s.ruck = { t, h };
        const T = (ms, name, opts) => { const hh = klang(name, opts, ms); if (hh) s.zeitgeber.push(hh); };
        T(0, 'heavy_impact', { rate: 1.25 + h * 0.15, volume: 0.35 });
        T(30, 'pull_crack', { rate: 1.3 + h * 0.2, volume: 0.22 });
      }
      // Schwung: angehoben lehnt der Hammer nach hinten (Versatz nach rechts), im Schlag steht er senkrecht; im Schlag zeichnen Fahrtstreifen über dem Kopf die Wucht.
      const lehn = ph.hoch > 3 ? 2 : ph.hoch > 0 ? 1 : 0;
      sprite(s, HAMMER, px + lehn * M, schlagY - HAMMER.length * M - hoch, sicht);
      if (ph.hoch > 0 && ph.hoch < 9 && t > T_EIN && t < T_AUS && ph.hoch <= 6) {
        for (let k = 0; k < 3; k++) { const sx = px + 2 * M + k * 3 * M; for (let q = 0; q < 4; q++) if (bay(sx, q) < 0.8) zelle(s, sx, schlagY - HAMMER.length * M - hoch - 4 - q * 2, F.hellGrau); }
      }
    }
    // Schraubenzieher von unten: bohrt in die Karte (Zittern ±1 Zelle)
    {
      const zx = links + rd(kw * 0.46), basis = oben + kh - 14, zit = (Math.floor(t / TAKT) & 1) && t > T_EIN ? 1 : 0;
      sprite(s, SCHRAUB_AUF, zx + zit, basis + rd(raus * 40), sicht);
      if (t > T_EIN && t < T_AUS) {
        const n = Math.floor(t / (TAKT * 2));
        for (let k = 0; k < 3; k++) {
          const w = n * 0.9 + k * 2.1, r = 2 + (n + k) % 3;
          stern(s, zx + 3 * M + rd(Math.cos(w) * r * 1.5), basis + 1 + rd(Math.sin(w) * r), false, k & 1 ? F.gelb : F.orange);
        }
      }
    }
    // Schraubenschlüssel von rechts: zwei Lagen im Wechsel (Drehung der Mutter)
    {
      const lage = (Math.floor(t / 180) & 1) && t > T_EIN ? SCHLUESSEL_Q : SCHLUESSEL;
      const wx = links + kw - 6 + rd(raus * 36), wy = oben + rd(kh * 0.5) - 6 * M;
      sprite(s, lage, lage === SCHLUESSEL ? wx + M : wx, wy, sicht);
      if (t > T_EIN && t < T_AUS && (Math.floor(t / 180) & 1) === 0 && !s.klick.has(Math.floor(t / 360))) { s.klick.add(Math.floor(t / 360)); const hh = klang('ui_click', { rate: 0.7, volume: 0.4 }, 0); if (hh) s.zeitgeber.push(hh); }
    }
    // Funken und Staub der Aufschläge
    for (const f of s.funken) {
      const a = t - f.t;
      if (a < 0 || a > 300) continue;
      for (let k = 0; k < 7; k++) {
        const w = -Math.PI * (0.1 + hash(f.n, k) * 0.8), v = 3 + hash(k, f.n) * 6, u = a / 300;
        const x = f.x + rd(Math.cos(w) * v * aus(u) * 1.4), y = f.y + rd(Math.sin(w) * v * aus(u) + 8 * u * u);
        if (bay(x, y) > 1 - u * 0.9) continue;
        zelle(s, x, y, k & 1 ? F.gelb : F.weiss);
      }
      if (a < 110) stern(s, f.x, f.y, a < 60, F.weiss);
    }
    for (const w of s.wolken) {
      const a = t - w.t;
      if (a < 0 || a > 380) continue;
      const u = a / 380;
      wolke(s, w.x, w.y - rd(u * 4), 2 + rd(u * 2), k01(1.1 - u * 1.1));
    }
    if (t >= WERK_MS + 40) { aufraeumen(s); return false; }
    return true;
  }

  // ── 'glow' ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
  function zeichneGlow(s, t) {
    const { S, g } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    const kx = rd(s.mx / S), ky = rd(s.my / S), kw = rd(KW / S), kh = rd(KH / S);
    const links = kx - rd(kw / 2), oben = ky - rd(kh / 2);
    const u = t / GLOW_MS;
    const dichte = u < 0.3 ? 0.35 + (u / 0.3) * 0.65 : 1 - k01((u - 0.3) / 0.7);     // schwillt auf, klingt im Dither aus
    for (let y = 0; y < kh; y++) for (let x = 0; x < kw; x++) if (bay(links + x, oben + y) <= dichte) zelle(s, links + x, oben + y, F.weiss);
    // Hof: Dither-Rand um die Karte
    const hof = rd(3 + 6 * aus(u * 1.5));
    for (let y = -hof; y < kh + hof; y++) for (let x = -hof; x < kw + hof; x++) {
      if (x >= 0 && x < kw && y >= 0 && y < kh) continue;
      const d = Math.max(-x, x - kw + 1, -y, y - kh + 1);
      if (bay(links + x, oben + y) <= dichte * (1 - d / (hof + 1)) * 0.7) zelle(s, links + x, oben + y, F.hellGrau);
    }
    // acht Strahlen
    const l = rd((kw / 2 + 4) * aus(u * 1.6)) + 2;
    for (let n = 0; n < 8; n++) {
      const w = (n / 8) * Math.PI * 2 + 0.39, len = l * (n & 1 ? 0.7 : 1);
      for (let q = kw / 2 - 4; q <= kw / 2 + len; q++) {
        const x = kx + rd(Math.cos(w) * q), y = ky + rd(Math.sin(w) * q * 1.1);
        if (u > 0.55 && bay(x, y) > 1 - (u - 0.55) / 0.45) continue;
        zelle(s, x, y, n & 1 ? F.gelb : F.weiss);
      }
    }
    // Funkelsterne
    for (let n = 0; n < 9; n++) {
      const t0 = n * 40, a = t - t0;
      if (a < 0 || a > 320) continue;
      const w = hash(n, 5) * Math.PI * 2, r = (kw * 0.25 + hash(n, 9) * kw * 0.45);
      if (bay(n * 3, a >> 4) > 1 - a / 320) continue;
      stern(s, kx + rd(Math.cos(w) * r), ky + rd(Math.sin(w) * r * 1.2), a < 160, n & 1 ? F.weiss : F.gelb);
    }
    if (t >= GLOW_MS + 40) { aufraeumen(s); return false; }
    return true;
  }

  /** `o`: { kind: 'werk' | 'glow' } — false, wenn nichts gezeigt werden kann. */
  root.ppFx118Start = function (o) {
    try {
      if (!erlaubt() || !o || (o.kind !== 'werk' && o.kind !== 'glow')) return false;
      const mx = window.innerWidth / 2, my = window.innerHeight / 2 - 160;
      const ph = root.ppFxHeldPixel ? root.ppFxHeldPixel({ x: mx, y: my }).px : 3, S = Math.max(2, rd(ph));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = { tot: false, S, W, Hh, cvs, g, mx, my, zeitgeber: [], t0: null, risse: [], funken: [], wolken: [], getroffen: new Set(), klick: new Set(), ruck: null };
      SZENEN.push(s);
      s.sicher = setTimeout(() => aufraeumen(s), MAX_MS);
      const T = (ms, name, opts) => { const h = klang(name, opts, ms); if (h) s.zeitgeber.push(h); };
      if (o.kind === 'werk') {
        T(0, 'elem_wind', { rate: 1.4, volume: 0.25 });
        T(T_EIN + 40, 'pull_note', { rate: 1.9, volume: 0.22 });
        T(T_EIN + 220, 'pull_note', { rate: 2.1, volume: 0.22 });
        T(T_EIN + 700, 'pull_note', { rate: 1.8, volume: 0.22 });
        T(T_EIN + 1100, 'pull_note', { rate: 2.0, volume: 0.22 });
        T(T_AUS, 'elem_wind', { rate: 1.1, volume: 0.22 });
      } else {
        T(0, 'reveal', { rate: 1.2, volume: 0.45 });
        T(60, 'pull_sparkle', { rate: 1.3, volume: 0.4 });
        T(260, 'pull_sparkle', { rate: 1.6, volume: 0.3 });
      }
      const zeichne = o.kind === 'werk' ? zeichneWerk : zeichneGlow;
      s.t0 = performance.now();
      const raf = root.ppTaktRaf || root.requestAnimationFrame;
      let nr = -1;
      const schritt = () => {
        if (s.tot) return;
        const jetzt = performance.now(), n = Math.floor(jetzt / TAKT);
        if (n !== nr) {
          nr = n;
          try { if (!zeichne(s, jetzt - s.t0)) return; } catch (err) { aufraeumen(s); return; }
        }
        raf(schritt);
      };
      schritt();
      return true;
    } catch (err) { return false; }
  };
  root.ppFx118Aktiv = () => SZENEN.length > 0;
})(window);
