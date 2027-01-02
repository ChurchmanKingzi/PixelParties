// ═════════════════════════════════════════════════════════════════
//  app-fx-156 — Deepsea-Tausch: der Schleim, der in der Zone zurückbleibt   (Pixelart im Raster der Figuren, 30 Hz)
//
//  Spielgestalter 2.1.2027: Die Deepseas sind EIN Organismus, der sich ausbreitet und dabei Gestalten annimmt. Geht eine Gestalt auf die Hand zurück, schmilzt die Figur zu einem Schleim im Stil der
//  Deepsea-Creatures (Blatt `/anim/deepsea-ooze.png`, gebacken von scripts/creature-animations/_deepsea_ooze.py), und die nächste Gestalt steht daraus auf. Bleibt der Platz leer, versickert er.
//  Zonen-Animation `deepsea_ooze` { phase } (cards/effects/_deepsea-shared.js):
//    `ab`      die Figur zerfließt, der Platz wird leer (Monstrosity, Encounter, Dark Deepsea God …); der Schleim versickert nach REST_MS, falls nichts nachkommt
//    `halten`  Tausch: die alte Gestalt ist bezahlt, die neue kommt nach dem Reaktionsfenster; der Schleim wartet auf sie (höchstens HALTE_MS)
//    `auf`     die neue Gestalt landet (setzt den wartenden Schleim fort); `tausch` beides in einem Zug
//    `weg`     die neue Gestalt kommt nicht (Beschwörung negiert)
//  `ppFx156Ooze({ zoneEl, phase })` → `false`, wenn es nicht laufen kann (Animationen aus, Retro, reduzierte Bewegung, Zone fehlt): dann spielt app-board die bisherigen Blasen.
//  `ppOoze` sind die Bilder selbst, auch für das Film-Werkzeug: `bild(t, e)` Schleim zur Zeit `t`, aufgequollen zu `e` 0…1; `schmelze(figur, p)` Figur läuft in sich zusammen; `aufstehen(figur, p)` aus dem Schleim kommt die Figur heraus.
// ═════════════════════════════════════════════════════════════════
(function (root) {
  const T = { VERZUG_MS: 200 /* solange hebt die Karte über der Figur ab */, SCHMELZ_MS: 460, QUELL_MS: 300, STEH_MS: 520, SICKER_MS: 420, REST_MS: 900, HALTE_MS: 20000, FLUG_MS: 2600 };
  root.PP_FX156 = T;
  const BB = 38, BH = 30, FUSS = 28, AUF = 8, LEER = 24, k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const blatt = new Image(); let farben = null, fertig = false;
  blatt.onload = () => { try { const c = document.createElement('canvas'); c.width = 7; c.height = 1; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(blatt, 0, BH * 2, 7, 1, 0, 0, 7, 1); const d = g.getImageData(0, 0, 7, 1).data; farben = Array.from({ length: 7 }, (_, i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]); fertig = true; } catch (e) { /* ohne Blatt: die Blasen */ } };
  blatt.src = '/anim/deepsea-ooze.png';
  const neu = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const ZIEL = neu(BB, BH);
  /** Der Schleim als 38×30-Bild, Standlinie y = 28 (dieselbe Leinwand bei jedem Aufruf). */
  function bild(t, e) { const g = ZIEL.getContext('2d'); g.clearRect(0, 0, BB, BH); if (!fertig || e <= 0) return ZIEL; if (e >= 1) g.drawImage(blatt, (Math.floor(t / 70) % LEER) * BB, BH, BB, BH, 0, 0, BB, BH); else g.drawImage(blatt, Math.min(AUF - 1, Math.floor(e * AUF)) * BB, 0, BB, BH, 0, 0, BB, BH); return ZIEL; }
  const spalte = (x) => { const v = Math.sin(x * 12.9898) * 43758.5453; return v - Math.floor(v); }, lauf = (x) => 0.6 * spalte(x >> 2) + 0.4 * spalte(x + 91);
  /** Farbe eines Figurenpixels als Schleim: Kontur bleibt dunkel, Augen bleiben weiß, der Rest wird zum Schachbrett der Deepseas. */
  function schleim(d, i, o, j, x, y) { const r = d[i], g = d[i + 1], b = d[i + 2], h = r * 0.3 + g * 0.59 + b * 0.11, f = h > 225 ? farben[4] : h < 26 ? farben[3] : farben[h < 62 ? 1 + ((x + y) & 1) : (x + y) & 1]; o[j] = f[0]; o[j + 1] = f[1]; o[j + 2] = f[2]; o[j + 3] = 255; }
  function pixel(figur) { return figur.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, figur.width, figur.height); }
  /** Die Figur (Leinwand, ein Pixel je Zelle) läuft in sich zusammen: unten zuerst Schleim, dann sacken die Spalten verschieden schnell ab. `p` 0…1. */
  function schmelze(figur, p) {
    const w = figur.width, h = figur.height, z = neu(w, h), g = z.getContext('2d'); if (!fertig) return z; const q = pixel(figur), d = q.data, a = g.createImageData(w, h), o = a.data, farbe = h * (1 - k01(p / 0.35) * 1.25);
    for (let x = 0; x < w; x++) { const u = k01((p - 0.12 - 0.25 * lauf(x)) / 0.63), s = 1 - u * u; for (let y = h - 1; y >= 0; y--) { const i = (y * w + x) * 4; if (d[i + 3] < 120) continue; const Y = h - 1 - Math.round((h - 1 - y) * s), j = (Y * w + x) * 4; if (o[j + 3]) continue; if (y >= farbe - 3 * lauf(x)) schleim(d, i, o, j, x, Y); else { o[j] = d[i]; o[j + 1] = d[i + 1]; o[j + 2] = d[i + 2]; o[j + 3] = 255; } } }
    g.putImageData(a, 0, 0); return z;
  }
  /** Die neue Figur steckt noch im Schleim (ganze Gestalt in Schleimfarben), der läuft von oben nach unten an ihr herunter. Zeichnet nur, was noch Schleim ist; die echte Figur steht dahinter. `p` 0…1. */
  function aufstehen(figur, p) {
    const w = figur.width, h = figur.height, z = neu(w, h), g = z.getContext('2d'); if (!fertig) return z; const q = pixel(figur), d = q.data, a = g.createImageData(w, h), o = a.data, kante = (k01((p - 0.15) / 0.85) * 1.5 - 0.25) * h;
    for (let x = 0; x < w; x++) { const K = kante - (lauf(x) - 0.5) * h * 0.5; for (let y = Math.max(0, Math.ceil(K)); y < h; y++) { const i = (y * w + x) * 4; if (d[i + 3] >= 120) schleim(d, i, o, i, x, y); } }
    g.putImageData(a, 0, 0); return z;
  }
  root.ppOoze = { bild, schmelze, aufstehen, BB, BH, FUSS, bereit: () => fertig };

  // ── Im Spiel ──
  const erlaubt = () => fertig && !(root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false || (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches));
  const ton = (ms, name, volume, rate) => setTimeout(() => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, volume, rate }); } catch (e) { /* stumm */ } }, ms);
  const platz = (el) => { const pl = el._ppFigurPlatz, cv = pl && pl.isConnected && pl.style.display !== 'none' && pl.querySelector('canvas.hero-idle-canvas'); return cv && cv.width && cv.style.visibility !== 'hidden' ? cv : null; };
  /** Figur der Zone als Leinwand mit einem Pixel je Zelle, dazu ihr Platz in Zellen; `null` ohne Figur. */
  function figur(el, S) { const cv = platz(el); if (!cv) return null; const q = cv.getBoundingClientRect(); if (!q.width) return null; const w = Math.max(1, Math.round(q.width / S)), h = Math.max(1, Math.round(q.height / S)), c = neu(w, h), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; try { g.drawImage(cv, 0, 0, w, h); } catch (e) { return null; } return { c, cv, x: q.left / S, y: q.top / S, w, h }; }
  const LAUF = new Map();   // Zone → laufender Schleim

  class Schleim {
    constructor(el, phase) {
      const r = el.getBoundingClientRect(), ph = root.ppFxHeldPixel ? root.ppFxHeldPixel({ x: r.left + r.width / 2, y: r.top + r.height / 2 }).px : 3;
      this.el = el; this.S = Math.max(2, Math.round(ph)); this.W = Math.max(BB, Math.ceil(r.width / this.S)) + 56; this.H = 110; this.FY = 84;   // Leinwand in Zellen, Standlinie
      this.alt = phase === 'auf' ? null : figur(el, this.S); this.altCv = this.alt && this.alt.cv; this.t0 = performance.now(); this.auf0 = null; this.weg0 = null; this.teile = []; this.nr = -1;
      this.phase(phase); if (this.alt) { const a = r.left / this.S, b = r.top / this.S; this.altDx = this.alt.x - a; this.altDy = this.alt.y - b; }
      const c = this.c = neu(this.W, this.H); this.g = c.getContext('2d'); this.g.imageSmoothingEnabled = false; c.setAttribute('aria-hidden', 'true'); c.setAttribute('data-pp-px', 'aus'); c.className = 'pp-fx156';
      c.style.cssText = `position:fixed;left:0;top:0;width:${this.W * this.S}px;height:${this.H * this.S}px;pointer-events:none;z-index:9400;image-rendering:pixelated`; document.body.appendChild(c);   // unter Wahl- und Reaktionsfenstern (ab 9500): der Schleim kann dort länger warten
      if (phase !== 'auf') { const ab = this.alt ? T.VERZUG_MS : 0; ton(ab, 'elem_dark', 0.35, 0.7); ton(ab, 'elem_water', 0.55, 0.55); ton(ab + 260, 'elem_water', 0.4, 0.8); }
      const raf = root.ppTaktRaf || root.requestAnimationFrame, schritt = () => { if (this.tot) return; const t = performance.now(), n = Math.floor((t - this.t0) / 33.4); if (n !== this.nr) { this.nr = n; let weiter = false; try { weiter = this.male(t); } catch (e) { weiter = false; } if (!weiter) { this.ende(); return; } } raf(schritt); }; schritt();
    }
    phase(ph) { const t = performance.now(); if (ph === 'weg') { if (this.weg0 == null && this.auf0 == null) this.sickert(t); return; } this.wartet = ph === 'auf' || ph === 'tausch' || ph === 'halten'; this.bis = t + (ph === 'ab' ? T.VERZUG_MS + T.SCHMELZ_MS + T.REST_MS : ph === 'halten' ? T.HALTE_MS : T.FLUG_MS); if (this.weg0 != null) { this.weg0 = null; this.t0 = t - T.QUELL_MS * 0.5; } }
    sickert(t) { this.weg0 = t; ton(0, 'elem_water', 0.4, 0.6); }
    spritzer(n, x, y) { const f = farben; for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI, v = 20 + Math.random() * 55; this.teile.push({ x, y, vx: Math.cos(a) * v, vy: -Math.sin(a) * v - 20, t: performance.now(), L: 260 + Math.random() * 320, f: f[Math.random() < 0.6 ? 0 : 1], s: Math.random() < 0.4 ? 2 : 1 }); } }
    male(jetzt) {
      const r = this.el.isConnected && this.el.getBoundingClientRect(); if (!r || !r.width) return false;
      const S = this.S, g = this.g, mx = Math.round((r.left + r.width / 2) / S), fy = Math.round((r.top + r.height / 2) / S) + 1, X0 = mx - (this.W >> 1), Y0 = fy - this.FY, t = jetzt - this.t0 - (this.alt ? T.VERZUG_MS : 0);
      this.c.style.left = X0 * S + 'px'; this.c.style.top = Y0 * S + 'px'; g.clearRect(0, 0, this.W, this.H);
      // Die neue Gestalt steht: der Schleim läuft an ihr herunter. Bis dahin gilt die alte Figur, falls der neue Spielzustand noch unterwegs ist, nicht als neu.
      let jung = null; const cv = platz(this.el); if (cv && (cv !== this.altCv || t > 700) && (this.wartet || this.auf0 != null)) jung = figur(this.el, S);
      if (jung && this.auf0 == null && t > (this.alt ? T.SCHMELZ_MS * 0.8 : T.QUELL_MS)) { this.auf0 = jetzt; this.weg0 = null; ton(0, 'elem_water', 0.55, 1); ton(140, 'booster_umpf', 0.3, 0.8); this.spritzer(16, this.W >> 1, this.FY - 8); }
      if (this.auf0 == null && this.weg0 == null && jetzt > this.bis) this.sickert(jetzt);
      const seit = this.auf0 != null ? jetzt - this.auf0 : 0, e = this.auf0 != null ? 1 - k01((seit - T.STEH_MS * 0.5) / T.SICKER_MS) : this.weg0 != null ? 1 - k01((jetzt - this.weg0) / T.SICKER_MS) : k01(t / T.QUELL_MS) * 1.01;
      if (this.auf0 != null && seit > T.STEH_MS * 0.5 + T.SICKER_MS || this.weg0 != null && e <= 0) return false;
      if (this.alt && t < T.SCHMELZ_MS) g.drawImage(schmelze(this.alt.c, Math.max(0, t / T.SCHMELZ_MS)), Math.round(r.left / S + this.altDx) - X0, Math.round(r.top / S + this.altDy) - Y0);
      if (jung && this.auf0 != null && seit < T.STEH_MS) g.drawImage(aufstehen(jung.c, seit / T.STEH_MS), Math.round(jung.x) - X0, Math.round(jung.y) - Y0);
      g.drawImage(bild(t, e), (this.W >> 1) - (BB >> 1), this.FY - FUSS);
      const B = this.teile; if (B.length) { const d = g.getImageData(0, 0, this.W, this.H); this.teile = B.filter((q) => { const u = (jetzt - q.t) / 1000; if (u * 1000 > q.L) return false; const X = Math.round(q.x + q.vx * u), Y = Math.round(Math.min(this.FY, q.y + q.vy * u + 130 * u * u)); for (let a = 0; a < q.s; a++) for (let b = 0; b < q.s; b++) if (X + a >= 0 && X + a < this.W && Y + b >= 0 && Y + b < this.H) { const i = ((Y + b) * this.W + X + a) * 4; d.data[i] = q.f[0]; d.data[i + 1] = q.f[1]; d.data[i + 2] = q.f[2]; d.data[i + 3] = 255; } return true; }); g.putImageData(d, 0, 0); }
      return true;
    }
    ende() { if (this.tot) return; this.tot = true; this.c.remove(); if (LAUF.get(this.el) === this) LAUF.delete(this.el); }
  }
  root.ppFx156Ooze = function (o) {
    try {
      const { zoneEl: el, phase = 'auf' /* `actionPlaceCreature` sendet keine Phase: dort landet immer jemand */ } = o || {}; const da = el && LAUF.get(el); if (da && !da.tot) { da.phase(phase); return true; } if (phase === 'weg') return true;
      if (!el || !erlaubt()) return false; const r = el.getBoundingClientRect(); if (!r.width) return false; LAUF.set(el, new Schleim(el, phase)); return true;
    } catch (e) { return false; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
