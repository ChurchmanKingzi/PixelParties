// app-fx-27: Heldenfigur dasht statt Karte (Rammen) — Pixelart im Look des Trailers
//
// ═════════════════════════════════════════════════════════════════
//  Rammen mit der FIGUR (`play_ram_animation`, `play_hero_clash`)
//
//  Vorher flog beim Rammen die KARTE des Helden (DOM-Karte `.ram-anim-card`, `ramCharge`), und die Zone blendete Karte + Figur aus. Jetzt bleibt die Karte stehen; nur die animierte Figur
//  (`HeroIdleSprite`, Sprite-Ebene) löst sich und fährt — Bahn und Zeitverlauf wie bisher (gleiche Dauer, Aufprall bei 12 % / Jetpack 45 % / rückwärts 26 %: der Server wartet in
//  `rammeBisKontakt` genau darauf, die Anteile dürfen sich nicht ändern), aber im Look des Trailers (shot01.js, `monPos` / `MONIA.ghosts` / `champPos`):
//    • Streckung beim Fahren (x1,5 breit, x0,78 hoch), Aufladen davor (x1,16 / x0,88)
//    • 4 Nachbilder: flache creme/hellblaue Silhouetten, im Schachbrett gedithert, je 2 Bilder (≈ 67 ms) hinter der Figur
//    • Aufprall-Federung in den ersten 4 Bildern nach dem Halt: [1,25 | 0,8] → [0,92 | 1,12] → [1,03 | 0,97] → [1 | 1]
//    • Bewegung in GANZEN Pixeln im 30-Hz-Takt (`ppTaktRaf`); keine Drehung, keine weichen Übergänge
//  Die Figur ist keine Karte: statt der Drehung der Karte gilt Spiegeln (Tail Slap: harter Schnitt über zwei dünne Zwischenbilder, Ausholen, mit dem Rücken voran) bzw. gar nichts.
//
//  Technik: die Figur steht in der Sprite-Ebene (`HeroSpriteEbene`) in einem `.hero-idle-platz`, der sich mit der Zone deckt (`zone._ppFigurPlatz`). Verschoben wird der Platz mit der
//  EINZELEIGENSCHAFT `translate` (in Koordinaten der Brettebene — so folgt die Figur Neigung, Brett-Scroll, Kamera und Maßstab von allein; Zonenlagen kommen aus
//  `HeroIdleAnims.lageInEbene`), gestreckt wird das Canvas der Figur mit der Einzeleigenschaft `scale` (Fußpunkt = Drehpunkt, im Canvas-Stil gesetzt). Beide kollidieren weder mit den
//  `transform`-Animationen (Einfahren, Auftritt, Quetschen) noch mit der Hover-Vergrößerung (`scale` des Platzes). Nachbilder sind Geschwister des Stehers im selben Platz.
//  Keine Figur (Held ohne Sheet, versteinert, eingefroren/gelähmt, unsichtbar, im Aufstiegs-Morph, tot) oder Ziel außerhalb der Brettebene → `ppFx27RammFigur` meldet `null`, der alte
//  Kartenpfad läuft unverändert.
//
//  Aufräumen: `ende()` setzt `translate`/`scale` zurück, nimmt die Nachbilder weg und gibt die Zone frei (`zone._ppRammt`). Verschwindet der Held mitten im Flug (Tod, Neuaufbau),
//  merkt der Takt das (`lebt()`), bindet sich an eine neu gemountete Figur oder beendet sich. Mehrere Rammen desselben Helden: die neue löst die laufende ab.
// ═════════════════════════════════════════════════════════════════
const PP_FX27_BILD = 1000 / 30;
const PP_FX27_FARBE = { creme: '#fffbd2', blau: '#b3d8f9', orange: '#ff9a1a', gelb: '#ffe23d', rot: '#ff491a', grau: '#9aa3b6', gift1: '#b3f9b8', gift2: '#75f091', gift3: '#cbff66', gift4: '#4bcd7c' };
const PP_FX27_FEDER = [[1.25, 0.8], [0.92, 1.12], [1.03, 0.97], [1, 1]];    // Aufprall-Federung (x/y-Streckung) in den ersten 4 Bildern nach dem Halt
const PP_FX27_FAHRT = [1.5, 0.78];                                           // Streckung beim Fahren
const PP_FX27_LADEN = [1.16, 0.88];                                          // Aufladen vor dem Start
// Raketen-Rammen (`trailType: 'rakete'`, Future Tech Fists, Spielgestalter 22.12.2026): echtes Squash & Stretch ENTLANG DER FLUGACHSE — die Paare sind [längs, quer]
// (nicht [x, y] wie oben): lang und schmal im Flug, platt gegen das Ziel gedrückt beim Einschlag, nachfedernd; beim Zünden in Flugrichtung zusammengedrückt (Hocke).
const PP_FX27_R_FAHRT = [1.7, 0.66];
const PP_FX27_R_FEDER = [[0.58, 1.45], [1.3, 0.8], [0.88, 1.12], [1.06, 0.95], [1, 1]];
const PP_FX27_R_LADEN = [0.74, 1.22];
/** [längs, quer] → [sx, sy] für die Flugrichtung (ux, uy): waagrecht ist längs = x, senkrecht längs = y, schräg gemischt. */
function ppFx27Achse(paar, ux, uy) {
  const ax = Math.abs(ux), ay = Math.abs(uy), n = (ax + ay) || 1, wx = ax / n, wy = ay / n;
  return [paar[0] * wx + paar[1] * wy, paar[1] * wx + paar[0] * wy];
}

/** CSS-`cubic-bezier(x1,y1,x2,y2)` als Funktion u → Verlauf (dieselben Kurven wie die Keyframes in style.css). */
function ppFx27Bez(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t, sy = (t) => ((ay * t + by) * t + cy) * t;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0, hi = 1, t = x;
    for (let i = 0; i < 24; i++) { const e = sx(t); if (Math.abs(e - x) < 1e-5) break; if (e < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    return sy(t);
  };
}
const PP_FX27_D_EIN = ppFx27Bez(0.55, 0, 1, 1), PP_FX27_D_AUS = ppFx27Bez(0, 0, 0.4, 1);   // Durchbruch: beschleunigend zum Ziel / dahinter auslaufend
const PP_FX27_IO = ppFx27Bez(0.42, 0, 0.58, 1);                  // CSS `ease-in-out` (Standard-Rammen)
const PP_FX27_J_ZUG = ppFx27Bez(0.4, 0, 0.7, 1), PP_FX27_J_FLUG = ppFx27Bez(0.5, 0, 0.28, 1), PP_FX27_J_RUECK = ppFx27Bez(0.5, 0, 0.35, 1);   // Jetpack-Segmente aus `ramJetCharge`
const PP_FX27_R_START = ppFx27Bez(0.7, 0, 0.95, 0.6);           // Raketenstart: zäh anlaufend, dann immer schneller bis zum Einschlag
/** Zeitpunkte (Anteil der Dauer) des Raketen-Rammens — app-fx-133 (Flamme, Rauch, Einschlag, Klänge) liest dieselben. Einschlag bei 45 % wie beim Jetpack (Server `rammeBisKontakt`). */
const PP_FX27_RAKETE = { zuenden: 0.22, start: 0.27, aufprall: 0.45, halt: 0.56, heim: 0.88 };
window.PP_FX27_RAKETE = PP_FX27_RAKETE;

/** Streckenzug aus [ms, Weg, Kurve des Segments, das hier beginnt]: Weg zur Zeit t. */
function ppFx27Spur(ks) {
  return (t) => {
    if (t <= ks[0][0]) return ks[0][1];
    for (let i = 0; i < ks.length - 1; i++) {
      const a = ks[i], b = ks[i + 1];
      if (t < b[0]) { const u = (t - a[0]) / Math.max(1, b[0] - a[0]); return a[1] + (b[1] - a[1]) * (a[2] ? a[2](u) : u); }
    }
    return ks[ks.length - 1][1];
  };
}

/**
 * Zeitverlauf eines Rammens. Gibt `{ pose(t) → { p, spiegel, wackeln, laden }, ende, aufprall }`:
 * `p` = Weg (0 = auf der Zone, 1 = am Ziel), `spiegel` = Blickrichtung (1 | −1 | dünne Zwischenwerte), `wackeln` = Zittern in Pixeln, `laden` = Aufladen vor dem Start.
 * Die Anteile entsprechen den Keyframes in style.css (`ramCharge` 12 %, `ramJetCharge` 45 %, `ramBackCharge` 26 % Aufprall), der Server verlässt sich darauf.
 */
function ppFx27Zeitlinie(art, dur, pZiel, durch, halt) {
  if (art === 'rakete') {
    // Zünden (Hocke, Zittern wird stärker) → kurzes Ausholen → Raketenstart bis zum Einschlag (45 %) → Halten am Ziel (Zittern, Federung) → Rückflug → Landung
    const K = PP_FX27_RAKETE, Z = dur * K.zuenden, S0 = dur * K.start, A = dur * K.aufprall, H = dur * K.halt, R = dur * K.heim;
    const f = ppFx27Spur([[0, 0], [Z, 0, PP_FX27_J_ZUG], [S0, -0.08, PP_FX27_R_START], [A, 1], [H, 1, PP_FX27_IO], [R, 0]]);
    return {
      aufprall: A, ende: R + PP_FX27_BILD,
      pose(t) {
        const takt = Math.floor(t / PP_FX27_BILD) % 2 ? 1 : -1;
        const wackeln = t < Z ? takt * (t > Z * 0.5 ? 2 : 1) : (t >= A && t < A + 4 * PP_FX27_BILD ? takt * 2 : 0);
        return { p: f(t), spiegel: 1, wackeln, laden: t < S0 };
      },
    };
  }
  if (art === 'rueck') {
    // Tail Slap: gestuft wie `ramBackCharge` (steps(1)): [Prozent, Weg, Spiegel, Wackeln]; Umdrehen als harter Schnitt über zwei dünne Zwischenbilder
    const T = [[0, 0, 1, 0], [2, 0, 0.3, 0], [3, 0, -0.3, 0], [4, 0, -1, 0], [8, -0.04, -1, 0], [12, -0.09, -1, 0], [16, 0.2, -1, 0], [20, 0.55, -1, 0], [24, 0.88, -1, 0], [26, 1, -1, 0],
      [29, 0.97, -1, 3], [32, 1, -1, -3], [36, 1, -1, 0], [44, 0.7, -1, 0], [52, 0.4, -1, 0], [60, 0.15, -1, 0], [66, 0, -1, 0], [69, 0, -0.3, 0], [70.5, 0, 0.3, 0], [72, 0, 1, 0]];
    return {
      aufprall: dur * 0.26, ende: dur * 0.72 + PP_FX27_BILD,
      pose(t) {
        let k = T[0];
        for (let i = 0; i < T.length; i++) { if (t >= T[i][0] * dur / 100) k = T[i]; else break; }
        return { p: k[1], spiegel: k[2], wackeln: k[3], laden: t < dur * 0.02 };
      },
    };
  }
  if (art === 'jet') {
    const f = ppFx27Spur([[0, 0], [dur * 0.04, 0, PP_FX27_J_ZUG], [dur * 0.10, -0.07, PP_FX27_J_FLUG], [dur * 0.45, 1], [dur * 0.60, 1, PP_FX27_J_RUECK], [dur * 0.92, 0]]);
    return { aufprall: dur * 0.45, ende: dur * 0.92 + PP_FX27_BILD, pose(t) { return { p: f(t), spiegel: 1, wackeln: 0, laden: t < dur * 0.04 }; } };
  }
  if (durch && art !== 'jet' && art !== 'rueck' && pZiel > 0 && pZiel < 1) {
    // ANGRIFF (Trailer: Quick Attack, Critical Strike …): der Held rast DURCH das Ziel und hält dahinter. p = 1 ist der Haltepunkt hinter dem Ziel, `pZiel` die Zielmitte — dort ist
    // der Aufprall (12 %, wie bisher: der Server löst den Schaden zu diesem Zeitpunkt aus). Erst beschleunigend zum Ziel (ease-in), dahinter auslaufend (ease-out), dann zurück.
    const A = dur * 0.12, leg = Math.min(A, Math.max(dur * 0.07, 4 * PP_FX27_BILD)), s = A - leg;
    const R0 = dur * 0.22, nach = Math.max(2 * PP_FX27_BILD, Math.min(R0 - A - PP_FX27_BILD, dur * 0.05)), R1 = R0 + Math.max(dur * 0.09, 5 * PP_FX27_BILD);
    const f = ppFx27Spur([[0, 0], [s, 0, PP_FX27_D_EIN], [A, pZiel, PP_FX27_D_AUS], [A + nach, 1], [R0, 1, PP_FX27_IO], [R1, 0]]);
    return { aufprall: A, ende: R1 + PP_FX27_BILD, pose(t) { return { p: f(t), spiegel: 1, wackeln: 0, laden: t < s && s >= PP_FX27_BILD }; } };
  }
  // Standard (`ramCharge`): Aufprall bei 12 %, Rückweg 22 → 30 %. Ist die Strecke dabei kürzer als 4 Bilder (kurze Dauer), beginnt der Hinweg früher — der Aufprall bleibt auf 12 %.
  const A = dur * 0.12, leg = Math.min(A, Math.max(dur * 0.07, 4 * PP_FX27_BILD)), s = A - leg;
  const R0 = dur * 0.22 + Math.max(0, Math.min(800, halt || 0)), R1 = R0 + Math.max(dur * 0.08, 4 * PP_FX27_BILD);   // `halt` (ms): länger am Ziel stehen, bevor es zurückgeht (Phoenix Tackle)
  const f = ppFx27Spur([[0, 0], [s, 0, PP_FX27_IO], [A, 1], [R0, 1, PP_FX27_IO], [R1, 0]]);
  return { aufprall: A, ende: R1 + PP_FX27_BILD, pose(t) { return { p: f(t), spiegel: 1, wackeln: 0, laden: t < s && s >= PP_FX27_BILD }; } };
}

// 2x2-Schachbrett-Muster (je Nachbild eine der beiden Phasen) zum Ausstanzen der Silhouette: bleibt nur jedes zweite Pixel
const PP_FX27_RASTER = [];
function ppFx27Raster(ctx, phase) {
  if (!PP_FX27_RASTER[phase]) {
    const c = document.createElement('canvas'); c.width = 2; c.height = 2;
    const g = c.getContext('2d');
    g.fillStyle = '#000';
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) if (((x + y + phase) & 1)) g.fillRect(x, y, 1, 1);
    PP_FX27_RASTER[phase] = ctx.createPattern(c, 'repeat');
  }
  return PP_FX27_RASTER[phase];
}

/**
 * Staubwolke aus harten Pixeln: EIN Element am Fußpunkt (steht wie die Figur aufrecht in der Sprite-Ebene), alle Teilchen sind Einträge EINER `box-shadow`-Liste (Unschärfe 0, Spreizung =
 * halbe Kantenlänge: harte Quadrate). Die Teilchen laufen in 6 Stufen auseinander — aus JS im 30-Hz-Takt, je Stufe EIN Style-Schreiben. Vorher ein DOM-Knoten je Teilchen (6–12 je Wolke, 4 Wolken
 * je Fahrt): jeder Knoten und jedes Schreiben kostete einen Teil des ohnehin hohen Style-Neuaufbaus des Bretts (Trace 3.11.: +150–250 ms Style-Neuaufbau über 3 Fahrten, Einzelspitzen bis 27 ms).
 */
function ppFx27Wolke(ebene, x, y, n, farben, opt) {
  if (!ebene || !ebene.isConnected) return;
  opt = opt || {};
  const w = document.createElement('div');
  w.className = 'pp-fx27-wolke';
  w.style.left = Math.round(x) + 'px'; w.style.top = Math.round(y) + 'px';
  const hoch = opt.hoch || 0, streu = opt.streu || 26, dauer = opt.dauer || 380;
  const teile = [];
  for (let i = 0; i < n; i++) {
    const an = Math.random() * Math.PI * 2, r = 0.35 + Math.random() * 0.65, g = (Math.random() < 0.3 ? 2 : 1) * (opt.pixel || 2);   // `opt.pixel` = Hero-Pixel der Sprite-Ebene
    teile.push({
      x0: Math.round((Math.random() - 0.5) * (opt.breit || 16)), y0: Math.round(-hoch - Math.random() * (opt.tief || 10)), g, c: farben[Math.floor(Math.random() * farben.length)],
      dx: Math.round(Math.cos(an) * streu * r), dy: Math.round(Math.sin(an) * streu * r * 0.6 + (opt.auf ? -opt.auf * r : 0)), d: Math.round(dauer * (0.6 + Math.random() * 0.4)),
    });
  }
  const k = document.createElement('i');
  w.appendChild(k);
  ebene.appendChild(w);
  const sk = 'var(--board-scale, 1)', t0 = performance.now(), raf = window.ppTaktRaf || window.requestAnimationFrame;
  let letzteStufe = -1;
  const schritt = () => {
    if (!w.isConnected) return;
    const alter = performance.now() - t0;
    let rest = 0, stufe = 99;
    const sh = [];
    for (let i = 0; i < teile.length; i++) {
      const t = teile[i], u = alter / t.d;
      if (u >= 1) continue;
      rest++;
      const st = Math.floor(u * 6) / 5;                             // 6 Stufen
      sh.push('calc(' + (t.x0 + Math.round(t.dx * st) + t.g / 2) + 'px * ' + sk + ') calc(' + (t.y0 + Math.round(t.dy * st) + t.g / 2) + 'px * ' + sk + ') 0 calc(' + (t.g / 2) + 'px * ' + sk + ') ' + t.c);
      stufe = Math.min(stufe, Math.floor(u * 6));
    }
    if (!rest) { w.remove(); return; }
    if (stufe !== letzteStufe || letzteStufe < 0) { letzteStufe = stufe; k.style.boxShadow = sh.join(','); }   // nur bei Stufenwechsel schreiben
    raf(schritt);
  };
  schritt();
}

/**
 * Nachbild-Leinwände (4 je Figur-Platz) werden EINMAL gebaut, bleiben im Platz (`visibility:hidden` statt Entfernen) und werden schon vorher im Leerlauf „aufgewärmt".
 * Grund (Messung 3.11.): das ERSTE Zeichnen in eine frisch eingehängte, sichtbare Leinwand kostete 12–20 ms (Ressourcen-Anlage der Compositing-Ebene) — 2–4 Ausreißer je Fahrt.
 */
function ppFx27GeisterPool(platz, steher, canvas) {
  let pool = platz._ppGeisterPool;
  if (pool && pool.length === 4 && pool.every(G => G.g.isConnected)) {
    for (const G of pool) {
      if (G.c.width !== canvas.width || G.c.height !== canvas.height) { G.c.width = canvas.width; G.c.height = canvas.height; G.schluessel = ''; }
      G.g.style.cssText = steher.style.cssText + ';visibility:hidden';
      G.c.style.cssText = canvas.style.cssText;
      G.c.style.imageRendering = 'pixelated'; G.c.style.scale = '';
    }
    return pool;
  }
  if (pool) for (const G of pool) { try { G.g.remove(); } catch (e) { /* weg */ } }
  pool = [];
  for (let i = 0; i < 4; i++) {
    const g = document.createElement('div');
    g.className = 'pp-fx27-geist';
    g.style.cssText = steher.style.cssText + ';visibility:hidden';
    const c = document.createElement('canvas');
    c.width = canvas.width; c.height = canvas.height;
    c.style.cssText = canvas.style.cssText;
    c.style.imageRendering = 'pixelated';
    c.style.scale = '';
    g.appendChild(c);
    platz.insertBefore(g, platz.firstChild);
    pool.push({ g, c, ctx: c.getContext('2d'), da: false, schluessel: '' });
  }
  platz._ppGeisterPool = pool;
  return pool;
}
/** Leerlauf-Aufwärmen: einmal in jede Nachbild-Leinwand zeichnen, solange sie (unsichtbar) im Platz hängt. */
function ppFx27Aufwaermen(platz) {
  try {
    if (!platz || !platz.isConnected || platz._ppGeisterPool) return;
    const steher = platz.querySelector('.hero-idle-steher'), canvas = platz.querySelector('canvas.hero-idle-canvas');
    if (!steher || !canvas || !canvas.width) return;
    const pool = ppFx27GeisterPool(platz, steher, canvas);
    for (const G of pool) { G.ctx.clearRect(0, 0, G.c.width, G.c.height); G.ctx.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, G.c.width, G.c.height); G.ctx.clearRect(0, 0, G.c.width, G.c.height); }
  } catch (e) { /* weg */ }
}
(function ppFx27Beobachter() {
  const plan = (platz) => {
    const los = () => ppFx27Aufwaermen(platz);
    setTimeout(() => (window.requestIdleCallback ? window.requestIdleCallback(los, { timeout: 1500 }) : los()), 900);
  };
  const haenge = (ebene) => {
    if (!ebene || ebene._ppFx27Beob) return;
    ebene._ppFx27Beob = true;
    new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) { if (n.nodeType === 1 && n.classList && n.classList.contains('hero-idle-platz')) plan(n); } }).observe(ebene, { childList: true, subtree: true });
    ebene.querySelectorAll('.hero-idle-platz').forEach(plan);
  };
  const start = () => { if (window.HeroIdleAnims && window.HeroIdleAnims.abonniereEbene) { window.HeroIdleAnims.abonniereEbene(haenge); haenge(window.HeroIdleAnims.ebene()); } else setTimeout(start, 500); };
  start();
})();

/** Ist für diese Zone gerade eine Figur da, die fahren darf? (ohne Nebenwirkung) */
function ppFx27KannFigur(zone) {
  try {
    if (!zone || !zone.isConnected || !window.HeroIdleAnims) return false;
    const platz = zone._ppFigurPlatz;
    if (!platz || !platz.isConnected || platz.style.display === 'none') return false;
    const cl = platz.classList;
    if (cl.contains('hero-idle-stein') || cl.contains('hero-idle-angehalten') || cl.contains('hero-idle-unsichtbar') || cl.contains('hero-idle-aufstieg')) return false;
    if (!platz.querySelector('canvas.hero-idle-canvas') || !platz.querySelector('.hero-idle-steher')) return false;
    return !!window.HeroIdleAnims.ebene();
  } catch (e) { return false; }
}

/**
 * Steuerung der Figur einer Zone. `pose({ p, spiegel, wackeln, laden })` setzt sie in den Takt (höchstens ein Bild je 1/30 s, doppelte Aufrufe im selben Bild zählen nicht);
 * `opt.voll`: p bezieht sich auf die volle Strecke Zonenmitte → Zonenmitte (Duell), sonst endet der Weg etwas vor dem Ziel (die Figur landet VOR dem Ziel, nicht in ihm).
 * `opt.art`: 'std' | 'jet' | 'rueck' | 'duell' | 'sterne' | 'gift' | 'rakete' (Farben der Nachbilder und Funken; 'gift' = `trailType: 'poison'`, giftgrüne Geister nur auf dem Hinweg; 'rakete' = `trailType: 'rakete'`, stärkeres Squash & Stretch, Flamme aus app-fx-133). Gibt `null`, wenn die Zone keine fahrbereite Figur hat.
 */
function ppFx27Figur(srcEl, tgtEl, opt) {
  opt = opt || {};
  if (!ppFx27KannFigur(srcEl) || !tgtEl || !tgtEl.isConnected) return null;
  if (srcEl._ppFx140) srcEl._ppFx140.schluss();   // noch auf dem Rückweg einer Rettung (app-fx-140): die echte Figur wird wieder gezeigt
  const HA = window.HeroIdleAnims;
  const ls0 = HA.lageInEbene(srcEl), lt0 = HA.lageInEbene(tgtEl);
  if (!ls0 || !lt0) return null;
  if (srcEl._ppFigurFahrt) { try { srcEl._ppFigurFahrt.ende(); } catch (e) { /* weg */ } }
  const art = opt.art || 'std';
  const feuer = art === 'jet' || art === 'sterne' || art === 'rakete';
  const rakete = art === 'rakete';
  let FAHRT = PP_FX27_FAHRT, FEDER = PP_FX27_FEDER, LADEN = PP_FX27_LADEN;
  const raketeAchsen = (v) => {   // Rakete: Paare einmal (beim ersten Vektor) auf die Flugachse drehen
    if (!rakete || F.raketeAchse) return;
    const l = Math.hypot(v.x, v.y) || 1, ux = v.x / l, uy = v.y / l;
    F.raketeU = { ux, uy };
    FAHRT = ppFx27Achse(PP_FX27_R_FAHRT, ux, uy); FEDER = PP_FX27_R_FEDER.map(q => ppFx27Achse(q, ux, uy)); LADEN = ppFx27Achse(PP_FX27_R_LADEN, ux, uy);
    F.raketeAchse = true;
  };
  const gift = art === 'gift';   // `trailType: 'poison'` (Blow of the Venom Snake): giftgrüne Nachbilder, NUR auf dem Hinweg (ab dem Kontakt keine neuen — die Rückfahrt bleibt ohne Geister)
  // Rakete: kühle Stahl-Nachbilder (nur die ersten zwei), damit sich die Flamme aus app-fx-133 von ihnen abhebt
  const geister = rakete ? [PP_FX27_FARBE.creme, PP_FX27_FARBE.blau, PP_FX27_FARBE.grau, PP_FX27_FARBE.blau]
    : feuer ? [PP_FX27_FARBE.creme, PP_FX27_FARBE.orange, PP_FX27_FARBE.gelb, PP_FX27_FARBE.orange]
    : gift ? [PP_FX27_FARBE.gift1, PP_FX27_FARBE.gift2, PP_FX27_FARBE.gift3, PP_FX27_FARBE.gift4]
    : [PP_FX27_FARBE.creme, PP_FX27_FARBE.blau, PP_FX27_FARBE.creme, PP_FX27_FARBE.blau];
  // Sprengpixel = Hero-Pixel in der Sprite-Ebene (Entwurfspixel der Figur = Canvas-Breite im Layout / Frame-Breite / --board-scale, normal 2,8125); einmal je Fahrt gelesen, nicht im Takt. Vorher fest 2.
  const heroPx = (() => { try { const cv = srcEl && srcEl._ppFigurPlatz && srcEl._ppFigurPlatz.querySelector('canvas'); const bs = parseFloat(document.documentElement.style.getPropertyValue('--board-scale')) || 1, q = cv && cv.width > 0 && cv.offsetWidth > 0 ? cv.offsetWidth / cv.width / bs : 0; return q > 1 && q < 8 ? q : 0; } catch (e) { return 0; } })();   // Entwurfspixel (die Wolke multipliziert mit --board-scale)
  const stauben = [PP_FX27_FARBE.creme, PP_FX27_FARBE.grau, PP_FX27_FARBE.creme, PP_FX27_FARBE.blau];
  const funken = [PP_FX27_FARBE.orange, PP_FX27_FARBE.gelb, PP_FX27_FARBE.creme, PP_FX27_FARBE.rot];
  const F = {
    platz: null, canvas: null, steher: null, geist: [], hist: [], beendet: false, bildNr: -1,
    letzt: null, ruhe: 99, seitFahrt: 99, wasFahrt: false, anteil: 1, pMax: 0, rueck: false,
  };
  srcEl._ppRammt = (srcEl._ppRammt || 0) + 1;
  srcEl._ppFigurFahrt = F;
  HA.markiere();

  // Weg in Koordinaten der Brettebene: Zonenmitte → Zielmitte; ohne `voll` endet die Figur ein Stück vor dem Ziel (höchstens 30 % der Zonenbreite, höchstens 40 % des Wegs)
  // (alle 5 Bilder neu gemessen: Layout lesen kostet nach jedem `translate`-Schreiben einen Neuaufbau; Zonen wandern in 170 ms nicht merklich)
  let vekAlter = 0;
  const vektor = () => {
    if (F.vek && F.vek.a) return F.vek;   // EINMAL messen: jedes Layout-Lesen nach einem `translate`-Schreiben erzwang einen Neuaufbau (2–14 ms, Messung 3.11.); die Zonen bewegen sich während einer Fahrt nicht gegeneinander (Scroll/Kamera tragen den Platz mit)
    vekAlter = 0;
    const a = HA.lageInEbene(srcEl), b = HA.lageInEbene(tgtEl);
    if (!a || !b) return F.vek || { x: 0, y: 0, a: ls0 };
    const dx = (b.x + b.w / 2) - (a.x + a.w / 2), dy = (b.y + b.h / 2) - (a.y + a.h / 2);
    const len = Math.hypot(dx, dy) || 1;
    let k = 1;
    if (opt.durch) { const ueber = Math.min(a.h * 0.85, len * 0.6); k = (len + ueber) / len; F.pZiel = len / (len + ueber); }   // Angriff: Haltepunkt HINTER dem Ziel
    else if (!opt.voll) { const kurz = Math.min(a.w * 0.3, len * 0.4); k = (len - kurz) / len; }
    F.anteil = k;
    return (F.vek = { x: dx * k, y: dy * k, a, len });
  };

  /** Figur-Elemente des aktuellen Platzes binden (neu gemountete Figur nach Neuaufbau eingeschlossen). */
  F.binde = () => {
    const platz = srcEl._ppFigurPlatz;
    if (!platz || !platz.isConnected) return false;
    if (platz === F.platz) return true;
    if (F.platz) F.freigeben(false);
    F.platz = platz;
    F.canvas = platz.querySelector('canvas.hero-idle-canvas');
    F.steher = platz.querySelector('.hero-idle-steher');
    if (!F.canvas || !F.steher) { F.platz = null; return false; }
    // Nachbilder: Geschwister des Stehers (stehen aufrecht wie er, malen vor der Figur), jedes mit eigener Leinwand — aus dem Pool des Platzes (s. ppFx27GeisterPool)
    F.geist = ppFx27GeisterPool(platz, F.steher, F.canvas);
    return true;
  };
  F.freigeben = (zurueck) => {
    if (F.platz) {
      try { F.platz.style.translate = ''; } catch (e) { /* weg */ }
      if (F.canvas) { try { F.canvas.style.scale = ''; if (F.versteckt) F.canvas.style.visibility = ''; } catch (e) { /* weg */ } }
      F.versteckt = false;
    }
    for (const G of F.geist) { try { G.g.style.visibility = 'hidden'; G.da = false; } catch (e) { /* weg */ } }   // bleiben im Platz (Pool)
    F.geist = [];
    F.platz = F.canvas = F.steher = null;
    if (zurueck) F.hist.length = 0;
  };
  // Kopfhöhe am eigenen Platz, vor der ersten Bewegung gemessen (HP-Balken eines Rammers, der unterwegs Schaden nimmt: Rückstoß)
  F.kopfHeim = null;
  try { srcEl._ppFigurFahrt = null; const k = window.ppFx52KopfOben ? window.ppFx52KopfOben(srcEl) : null; if (k != null) F.kopfHeim = k - srcEl.getBoundingClientRect().top; } catch (e) { /* ohne Kopfhöhe */ }
  srcEl._ppFigurFahrt = F;
  if (!F.binde()) { srcEl._ppRammt = Math.max(0, (srcEl._ppRammt || 1) - 1); srcEl._ppFigurFahrt = null; HA.markiere(); return null; }

  F.lebt = () => !F.beendet && srcEl.isConnected && F.binde();

  F.ende = () => {
    if (F.beendet) return;
    F.beendet = true;
    F.freigeben(true);
    srcEl._ppRammt = Math.max(0, (srcEl._ppRammt || 1) - 1);
    if (srcEl._ppFigurFahrt === F) srcEl._ppFigurFahrt = null;
    HA.markiere();
  };

  F.pose = (z) => {
    if (F.beendet) return;
    const nr = Math.floor(performance.now() / PP_FX27_BILD);
    if (nr === F.bildNr) return;
    F.bildNr = nr;
    if (!F.binde()) return;
    const v = vektor();
    raketeAchsen(v);
    const p = z.p || 0;
    let x = Math.round(v.x * p + (z.wackeln || 0)), y = Math.round(v.y * p);
    // `z.versteckt` (Phoenix Tackle, app-fx-139): die Figur ist gerade ein Phönix — sie wartet unsichtbar an ihrer Stelle, ohne Staub und Nachbilder; beim Wiedererscheinen federt sie wie nach einem Halt
    if (z.versteckt) {
      F.platz.style.translate = x + 'px ' + y + 'px'; if (!F.versteckt) { F.canvas.style.visibility = 'hidden'; F.versteckt = true; }
      F.hist.length = 0; F.letzt = { x, y, xs: x }; F.wasFahrt = false; F.seitFahrt = 99; F.ruhe = -1; return;
    }
    if (F.versteckt) { F.canvas.style.visibility = ''; F.versteckt = false; }
    const xs = rakete ? Math.round(v.x * p) : x;   // Rakete: das Zittern (Zünden, Einschlag) zählt nicht als Fahrt — sonst würde die Figur dabei gestreckt statt gestaucht
    const schritt = F.letzt ? Math.hypot(xs - (F.letzt.xs ?? F.letzt.x), y - F.letzt.y) : 0;
    const fahrt = schritt >= Math.max(2, v.a.w * 0.045);
    if (gift) { if (p > F.pMax) F.pMax = p; else if (p < F.pMax - 0.01) F.rueck = true; }   // Rückweg: p sinkt unter den bisherigen Höchstwert
    // Streckung: Fahrt → breit und flach; danach Federung in den ersten 4 Bildern; davor Aufladen
    let sx = 1, sy = 1;
    if (fahrt && !(rakete && z.laden)) { sx = FAHRT[0]; sy = FAHRT[1]; F.ruhe = -1; F.seitFahrt = 0; }   // Rakete: beim Ausholen vor dem Start bleibt die Hocke
    else {
      F.ruhe++; F.seitFahrt++;
      if (F.ruhe >= 0 && F.ruhe < FEDER.length) { sx = FEDER[F.ruhe][0]; sy = FEDER[F.ruhe][1]; }
      if (F.kick && (F.ruhe === 1 || F.ruhe === 2)) { sx = 1.2; sy = 0.96; }   // Tritt (Ferocious Tiger Kick, app-fx-63 setzt `F.kick`): der Angreifer streckt sich in Bild 1–2 nach dem Kontakt weiter
      else if (z.laden) { sx = LADEN[0]; sy = LADEN[1]; }
    }
    // Staubwolke beim Start jeder Fahrt und beim Halt (wie die Sprengpixel der Trailer-Dashes)
    const ebene = HA.ebene();
    const fuss = { x: v.a.x + v.a.w / 2, y: v.a.y + v.a.h / 2 };
    if (fahrt && !F.wasFahrt) ppFx27Wolke(ebene, fuss.x + x, fuss.y + y, feuer ? 7 : 6, stauben, { streu: 22, breit: 18, tief: 6, dauer: 330, pixel: heroPx });
    if (!fahrt && F.wasFahrt) ppFx27Wolke(ebene, fuss.x + x, fuss.y + y, feuer ? 12 : 9, stauben, { streu: 34, breit: 20, tief: 6, dauer: 420, pixel: heroPx });
    if (art === 'sterne' && fahrt) ppFx27Wolke(ebene, fuss.x + x, fuss.y + y, 3, funken, { streu: 16, breit: 18, hoch: v.a.h * 0.25, tief: 18, dauer: 360, auf: 12, pixel: heroPx });
    F.wasFahrt = fahrt;
    F.letzt = { x, y, xs };
    const sp = z.spiegel == null ? 1 : z.spiegel;
    F.hist.push({ x, y });
    if (F.hist.length > 12) F.hist.shift();
    F.platz.style.translate = x + 'px ' + y + 'px';
    F.canvas.style.scale = (sp * sx) + ' ' + sy;
    F.streck = { sx, sy };
    // Nachbilder: Stellung der Figur vor 2, 4, 6, 8 Bildern; nur während der Fahrt und bis 3 Bilder danach, nur wenn weit genug weg
    const n = F.hist.length, abstand = Math.max(8, v.a.w * 0.17);
    for (let i = 0; i < F.geist.length; i++) {
      const G = F.geist[i], h = F.hist[n - 1 - 2 * (i + 1)];
      const sichtbar = !!h && !(rakete && i >= 2) && F.seitFahrt <= (gift ? 1 : 3) && !(gift && F.rueck) && Math.hypot(h.x - x, h.y - y) > abstand;
      if (!sichtbar) { if (G.da) { G.g.style.visibility = 'hidden'; G.da = false; } continue; }
      if (!G.da) { G.g.style.visibility = 'visible'; G.da = true; }
      G.g.style.translate = (h.x - x) + 'px ' + (h.y - y) + 'px';
      G.c.style.scale = (sp * FAHRT[0]) + ' ' + FAHRT[1];
      // Silhouette aus dem Sheet (nicht aus dem Canvas der Figur: Lesen vom Canvas kostete bis 15 ms), nur neu gemalt, wenn sich Frame oder Farbe ändern
      const e = F.platz._ppEintrag, fr = F.platz._ppFrame | 0, farbe = geister[i % geister.length], schluessel = fr + '|' + farbe;
      if (G.schluessel === schluessel || !e) continue;
      G.schluessel = schluessel;
      const c = G.ctx, w = G.c.width, hh = G.c.height, m = e.meta, vert = m.layout === 'vertical';
      c.globalCompositeOperation = 'source-over';
      c.clearRect(0, 0, w, hh);
      c.drawImage(F.canvas, 0, 0, F.canvas.width, F.canvas.height, 0, 0, w, hh);   // Canvas → Canvas (GPU): das Sheet selbst zu lesen kostete beim ersten Mal je Leinwand 12–20 ms
      c.globalCompositeOperation = 'source-in';
      c.fillStyle = farbe;
      c.fillRect(0, 0, w, hh);
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = ppFx27Raster(c, i & 1);
      c.fillRect(0, 0, w, hh);
      c.globalCompositeOperation = 'source-over';
    }
  };

  /** Körperhöhe über dem Fußpunkt in Bildschirmpixeln (für den Jetpack-Schweif, der auf Körperhöhe liegt, nicht an den Füßen). */
  F.koerperDy = () => {
    try {
      const r = F.steher.getBoundingClientRect(), z = srcEl.getBoundingClientRect();
      return (r.top + r.height * 0.5) - (z.top + z.height / 2);
    } catch (e) { return 0; }
  };
  vektor();
  return F;
}

/**
 * Rast der Held DURCH sein Ziel (Angriff, wie im Trailer) oder fährt er nur BIS zum Ziel (explizites Ramm-Manöver, z. B. Phoenix Tackle)?
 * Vorrang hat das Feld `durch` im Ereignis (`play_ram_animation`, true/false) — ein Kartenskript kann es also festlegen. Ohne Angabe: Karten vom Typ Attack rasen durch;
 * Zauber, Artefakte, Heldeneffekte, Jetpack (`trailType:'fire'`) und Rückwärtsrammen (Tail Slap) nicht. Ausnahmen unter den Attacks: Capture und Forceful Revival
 * (kein Schlag auf das Ziel: Lasso bzw. Wiederbelebung).
 */
const PP_FX27_KEIN_DURCH = new Set(['Capture', 'Forceful Revival']);
function ppFx27Durch(ev) {
  if (ev.durch != null) return !!ev.durch;
  if (ev.rueckwaerts || ev.trailType === 'fire' || ev.trailType === 'rakete') return false;
  if (PP_FX27_KEIN_DURCH.has(ev.cardName)) return false;
  try { const c = (typeof CARDS_BY_NAME !== 'undefined') ? CARDS_BY_NAME[ev.cardName] : null; return !!c && c.cardType === 'Attack'; } catch (e) { return false; }
}
window.ppFx27Durch = ppFx27Durch;

/**
 * `play_ram_animation` mit der Figur eines Helden. `ev`: { srcEl, tgtEl, dur, trailType, rueckwaerts }. Gibt `null` (kein Figurenpfad — der Aufrufer fährt die Karte) oder
 * `{ anteil, koerperDy }` zurück (Anteil des Wegs, auf dem die Figur landet; Höhe des Körpers über der Zonenmitte in Bildschirmpixeln — für den Jetpack-Schweif).
 */
function ppFx27RammFigur(ev) {
  const dur = ev.dur || 1600;
  const art = ev.rueckwaerts ? 'rueck' : (ev.trailType === 'fire' ? 'jet' : (ev.trailType === 'fire_stars' ? 'sterne' : (ev.trailType === 'poison' ? 'gift' : (ev.trailType === 'rakete' ? 'rakete' : 'std'))));
  const durch = ppFx27Durch(ev);
  const fig = ppFx27Figur(ev.srcEl, ev.tgtEl, { art, durch: durch && art !== 'jet' && art !== 'rueck' && art !== 'rakete' });
  if (!fig) return null;
  const zl0 = ppFx27Zeitlinie(art, dur, fig.pZiel, durch, ev.halt);
  // Aufladen vor dem Dash (app-fx-68; Server: `lade` im Ramm-Ereignis, die Engine wartet um dieselbe Zeit länger): die Figur bleibt `lade` ms in der Hocke (laden), erst dann läuft die
  // Zeitlinie — Aufprall und Ende verschieben sich um genau `lade`. Nicht für Rückwärtsrammen, Jetpack und Funkenlauf (die laden nicht).
  const lade = (ev.lade > 0 && art !== 'rueck' && art !== 'jet' && art !== 'sterne' && art !== 'rakete') ? ev.lade : 0;
  const zl = lade ? { aufprall: zl0.aufprall + lade, ende: zl0.ende + lade, pose(t) { return t < lade ? { p: 0, spiegel: 1, wackeln: 0, laden: true } : zl0.pose(t - lade); } } : zl0;
  const raf = window.ppTaktRaf || window.requestAnimationFrame;
  const t0 = performance.now();
  const schritt = () => {
    if (fig.beendet) return;
    const t = performance.now() - t0;
    if (!fig.lebt() || t >= zl.ende) { fig.ende(); return; }
    fig.pose(zl.pose(t));
    raf(schritt);
  };
  fig.pose(zl.pose(0));
  raf(schritt);
  // Raketen-Rammen: Flamme, Rauch, Einschlag und Klänge (app-fx-133) folgen der Figur auf einer eigenen Pixel-Leinwand in der Sprite-Ebene
  if (art === 'rakete' && window.ppFx133Rakete) { try { window.ppFx133Rakete({ fig, srcEl: ev.srcEl, dur, t0 }); } catch (e) { /* ohne Flamme */ } }
  return { anteil: fig.anteil, koerperDy: fig.koerperDy() };
}
window.ppFx27RammFigur = ppFx27RammFigur;
window.ppFx27Figur = ppFx27Figur;
window.ppFx27KannFigur = ppFx27KannFigur;

// ═════════════════════════════════════════════════════════════════
//  Expedition: der animierte IDLE-SPRITE der Creature (Sheet aus `data/creature-animations`) fliegt aus dem Deck ins Ziel (`play_ram_animation` mit `sourceDeck`)
//
//  Nicht die Karte, sondern die Figur selbst: sie läuft mit ihrem Ruhe-Takt (`frameMs`) weiter, springt im 30-Hz-Takt in acht ganzen Schritten vom Deck zum Ziel (ganze Sprite-Pixel,
//  Körpermitte auf der Bahn) und zieht drei Nachbilder hinter sich her (cremefarbene Silhouetten im Schachbrett-Dither, wie beim Rammen der Helden); am Ziel prallt sie auf (Zittern um einen
//  Sprite-Pixel) und löst sich im Schachbrett-Dither auf (kein Alpha). EINE Leinwand je Figur über die ganze Bahn, ein Leinwandpixel = ein Sprite-Pixel; Pixelgröße = Hero-Pixel des Ziels
//  (`ppFxHeldPixel`) × Creature-Maßstab des Sheets (`meta.boardScale`), auf ganze Bildschirmpixel gerundet; `image-rendering: pixelated`, kein Leuchten, keine Drehung.
//  Ohne Sheet (Token, Creature ohne Figur, „Display Creatures" aus, Handy) fährt wie bisher die Karte (`.ram-deck`, app-board.jsx).
//  Zeiten (ms ab Start): Flug 0–267 (acht Schritte à 33 ms, anlaufend), Aufprall-Zittern bis 333, Dither bis ~400. Der Server schickt den Impact ~165 ms nach der Figur (`ansturm`, expedition.js);
//  Brett-Animationen stehen ~100 ms nach dem Ereignis, also trifft er etwa mit der Ankunft ein.
// ═════════════════════════════════════════════════════════════════
const PP_FX27_SPR_FLUG = [0, 0.04, 0.1, 0.18, 0.29, 0.43, 0.59, 0.74, 0.87, 0.96, 1];     // Weganteile je 33-ms-Takt: gemächlich anlaufend, damit die Figur erkennbar bleibt (Ankunft nach 10 Schritten ≈ 330 ms)
const PP_FX27_SPR_ANKUNFT = (PP_FX27_SPR_FLUG.length - 1) * 33;
function PpFx27DeckSprite({ r }) {
  const cv = React.useRef(null);
  React.useEffect(() => {
    const c = cv.current, e = r.eintrag;
    if (!c || !e || !e.meta || !e.img) return undefined;
    const { meta, img } = e;
    const fw = meta.frameWidth, fh = meta.frameHeight, frames = Math.max(1, meta.frames | 0), ms = Math.max(16, Number(meta.frameMs) || 90), vert = meta.layout === 'vertical';
    const S = Math.max(1, Math.round((r.heroPx > 0 ? r.heroPx : 2.8125) * (Number(meta.boardScale) > 0 ? Number(meta.boardScale) : 1)));
    const fuss = Number.isFinite(meta.footY) ? meta.footY : fh - (meta.padBottom || 0), ax = Number.isFinite(meta.anchorX) ? meta.anchorX : fw / 2, koerper = Math.max(1, fuss - (meta.padTop || 0));
    // Leinwand = Rechteck um Start- und Zielpunkt (Körpermitte) plus Figurgröße und Rand; Koordinaten in Sprite-Pixeln (Leinwandpixel), Ursprung links oben
    const mx = Math.round(r.srcX), my = Math.round(r.srcY), dxs = r.tgtX - r.srcX, dys = r.tgtY - r.srcY, rand = 3 * S;
    const x0 = Math.floor(Math.min(r.srcX, r.tgtX) - fw * S - rand), y0 = Math.floor(Math.min(r.srcY, r.tgtY) - fh * S - rand);
    const x1 = Math.ceil(Math.max(r.srcX, r.tgtX) + fw * S + rand), y1 = Math.ceil(Math.max(r.srcY, r.tgtY) + fh * S + rand);
    const gw = Math.max(1, Math.ceil((x1 - x0) / S)), gh = Math.max(1, Math.ceil((y1 - y0) / S));
    c.width = gw; c.height = gh;
    c.style.left = x0 + 'px'; c.style.top = y0 + 'px'; c.style.width = (gw * S) + 'px'; c.style.height = (gh * S) + 'px';
    const ctx = c.getContext('2d'), tmp = document.createElement('canvas');
    tmp.width = fw; tmp.height = fh;
    const tg = tmp.getContext('2d');
    ctx.imageSmoothingEnabled = false; tg.imageSmoothingEnabled = false;
    const start = performance.now(), frame0 = Math.floor(Math.random() * frames);
    const raf = window.ppTaktRaf || window.requestAnimationFrame;
    // Körpermitte → obere linke Ecke des Frames in Leinwandpixeln
    const ecke = (p, wackel) => [Math.round((r.srcX + dxs * p - x0) / S - ax + (wackel || 0)), Math.round((r.srcY + dys * p - y0) / S - (fuss - koerper / 2))];
    const flug = (i) => PP_FX27_SPR_FLUG[Math.max(0, Math.min(PP_FX27_SPR_FLUG.length - 1, i))];
    const frameBei = (t, f0) => (f0 + Math.floor(Math.max(0, t) / ms)) % frames;
    const zeichneFrame = (g, f) => g.drawImage(img, vert ? 0 : f * fw, vert ? f * fh : 0, fw, fh, 0, 0, fw, fh);
    let lebt = true, letzt = -1;
    const schritt = () => {
      if (!lebt) return;
      const t = performance.now() - start, takt = Math.floor(t / PP_FX27_BILD);
      if (takt !== letzt) {
        letzt = takt;
        const i = Math.floor(t / 33);
        ctx.clearRect(0, 0, gw, gh);
        // Nachbilder (nur im Flug): drei frühere Standorte, cremefarbene Silhouette im Schachbrett
        if (i < PP_FX27_SPR_FLUG.length + 1) {
          for (let k = 3; k >= 1; k--) {
            if (i - k < 0 || flug(i - k) === flug(i)) continue;
            tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, fw, fh); zeichneFrame(tg, frameBei(t - k * 33, frame0));
            tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = k === 1 ? '#fffbd2' : '#b3d8f9'; tg.fillRect(0, 0, fw, fh);
            tg.globalCompositeOperation = 'destination-out'; tg.fillStyle = ppFx27Raster(tg, k & 1); tg.fillRect(0, 0, fw, fh);
            const [gx, gy] = ecke(flug(i - k));
            ctx.drawImage(tmp, gx, gy);
          }
        }
        const p = flug(i), wackel = t >= PP_FX27_SPR_ANKUNFT && t < PP_FX27_SPR_ANKUNFT + 67 ? (takt % 2 ? 1 : -1) : 0;                      // Aufprall: Zittern um einen Sprite-Pixel
        tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, fw, fh); zeichneFrame(tg, frameBei(t, frame0));
        if (t >= PP_FX27_SPR_ANKUNFT + 67) {                                                                                  // Auflösen: Schachbrett-Dither (zwei Stufen), kein Alpha
          tg.globalCompositeOperation = 'destination-out'; tg.fillStyle = ppFx27Raster(tg, 0); tg.fillRect(0, 0, fw, fh);
          if (t >= PP_FX27_SPR_ANKUNFT + 99) { tg.fillStyle = ppFx27Raster(tg, 1); tg.fillRect(0, 0, fw, fh); }
        }
        const [ex, ey] = ecke(p, wackel);
        ctx.drawImage(tmp, ex, ey);
        c.style.visibility = 'visible';
      }
      if (t < PP_FX27_SPR_ANKUNFT + 140) raf(schritt);
    };
    schritt();
    return () => { lebt = false; };
  }, []);
  return <canvas ref={cv} className="pp-fx27-deck-sprite" style={{ position: 'absolute', left: 0, top: 0, visibility: 'hidden', imageRendering: 'pixelated', pointerEvents: 'none' }} />;
}
window.PpFx27DeckSprite = PpFx27DeckSprite;

// ═════════════════════════════════════════════════════════════════
//  Attack of a God (`play_zone_animation`, Typ `god_strike`) — PIXELART: Quetzahuitl, Receiver of Sacrifices stürzt von oben ins Bild, rammt das Ziel und steigt wieder auf
//
//  Die Figur ist sein Held-Sheet (`data/hero-animations/quetzahuitl-receiver-of-sacrifices`, Flügelschlag-Schleife), gezeichnet mit EINER Zelle je Sprite-Pixel = Hero-Pixel (`zelleS`, ganzzahlig,
//  `image-rendering: pixelated`, kein Drehen, kein Leuchten). Eine Leinwand über den ganzen Weg. Der Kopf (`faceX/faceY` des Sheets) trifft die Zielmitte.
//  Zeiten (33-ms-Takt): Sturz 12 Schritte (~400 ms, anlaufend, mit drei Nachbildern im Schachbrett), Treffer 4 Schritte (Zittern um einen Sprite-Pixel), Aufstieg 10 Schritte (~330 ms, entlang des Sturzwegs).
//  Der Server schickt den Einschlag (`udp_impact`) ~400 ms nach dem Ereignis (Brett-Animationen stehen ~100 ms später), also trifft er mit dem Kopf zusammen (attack-of-a-god.js).
//  Kommt das Ziel nahe am linken Rand, stürzt er von rechts und wird gespiegelt. Ohne Sheet (Hero-Figuren aus) zeichnet die Komponente nichts; der Einschlag kommt trotzdem.
// ═════════════════════════════════════════════════════════════════
const PP_FX27_GOTT_SHEET = 'quetzahuitl-receiver-of-sacrifices';
const PP_FX27_GOTT_STURZ = Array.from({ length: 13 }, (_, i) => Math.round(Math.pow(i / 12, 2) * 1000) / 1000);     // 0 … 1, anlaufend
const PP_FX27_GOTT_TREFFER = 4, PP_FX27_GOTT_AUF = 10;
function PpFx27GottFlug({ x, y, w, h, zelleS }) {
  const cv = React.useRef(null);
  React.useEffect(() => {
    let lebt = true, raf = null;
    const H = window.HeroIdleAnims;
    const c = cv.current;
    if (!H || !c) return undefined;
    const start = (e) => {
      const { meta, img } = e;
      const fw = meta.frameWidth, fh = meta.frameHeight, frames = Math.max(1, meta.frames | 0), ms = Math.max(16, Number(meta.frameMs) || 90), vert = meta.layout === 'vertical';
      const S = Math.max(2, Math.round(zelleS > 0 ? zelleS : 3));
      const kopfX = Number.isFinite(meta.faceX) ? meta.faceX : fw * 0.65, kopfY = Number.isFinite(meta.faceY) ? meta.faceY : fh * 0.6;
      const fo = window.ppFxScrollOffset ? window.ppFxScrollOffset() : { dx: 0, dy: 0 };
      const vw = window.innerWidth || 1920;
      // Start: über dem oberen Bildrand, seitlich versetzt (die Figur blickt nach rechts → Anflug von links; am linken Rand gespiegelt von rechts)
      const off = Math.round(Math.min(vw * 0.2, 9 * fw));
      const flip = (x - off) < (fo.dx + fw * S * 0.45);
      const sx = Math.round(flip ? x + off : x - off), sy = Math.round(fo.dy - (fh - kopfY) * S - 2 * S);
      const kx = flip ? fw - kopfX : kopfX;
      const x0 = Math.floor(Math.min(sx, x) - fw * S), y0 = Math.floor(Math.min(sy, y) - fh * S);
      const x1 = Math.ceil(Math.max(sx, x) + fw * S), y1 = Math.ceil(Math.max(sy, y) + fh * S);
      const gw = Math.max(1, Math.ceil((x1 - x0) / S)), gh = Math.max(1, Math.ceil((y1 - y0) / S));
      c.width = gw; c.height = gh;
      c.style.left = x0 + 'px'; c.style.top = y0 + 'px'; c.style.width = (gw * S) + 'px'; c.style.height = (gh * S) + 'px';
      const ctx = c.getContext('2d'), tmp = document.createElement('canvas');
      tmp.width = fw; tmp.height = fh;
      const tg = tmp.getContext('2d');
      ctx.imageSmoothingEnabled = false; tg.imageSmoothingEnabled = false;
      const N1 = PP_FX27_GOTT_STURZ.length - 1, N2 = N1 + PP_FX27_GOTT_TREFFER, N3 = N2 + PP_FX27_GOTT_AUF;     // Schrittgrenzen: Sturz | Treffer | Aufstieg
      const weg = (i) => i <= N1 ? PP_FX27_GOTT_STURZ[Math.max(0, i)] : i <= N2 ? 1 : Math.max(0, 1 - Math.pow((i - N2) / PP_FX27_GOTT_AUF, 1.6));
      const t0 = performance.now(), frame0 = Math.floor(Math.random() * frames);
      const takt = window.ppTaktRaf || window.requestAnimationFrame;
      const ecke = (p, wackel) => [Math.round((sx + (x - sx) * p - x0) / S - kx + (wackel || 0)), Math.round((sy + (y - sy) * p - y0) / S - kopfY)];
      const zeichneFrame = (g, f) => {
        if (flip) { g.save(); g.translate(fw, 0); g.scale(-1, 1); }
        g.drawImage(img, vert ? 0 : f * fw, vert ? f * fh : 0, fw, fh, 0, 0, fw, fh);
        if (flip) g.restore();
      };
      const frameBei = (t) => (frame0 + Math.floor(Math.max(0, t) / ms)) % frames;
      let letzt = -1;
      const schritt = () => {
        if (!lebt) return;
        const t = performance.now() - t0, i = Math.floor(t / 33);
        if (i !== letzt) {
          letzt = i;
          ctx.clearRect(0, 0, gw, gh);
          const p = weg(i);
          if (i < N2 || i > N2) {   // Nachbilder in Fahrt (Sturz und Aufstieg): drei frühere Standorte, cremefarbene Silhouette im Schachbrett
            for (let k = 3; k >= 1; k--) {
              if (i - k < 0 || weg(i - k) === p) continue;
              tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, fw, fh); zeichneFrame(tg, frameBei(t - k * 33));
              tg.globalCompositeOperation = 'source-atop'; tg.fillStyle = k === 1 ? '#fffbd2' : '#b3d8f9'; tg.fillRect(0, 0, fw, fh);
              tg.globalCompositeOperation = 'destination-out'; tg.fillStyle = ppFx27Raster(tg, k & 1); tg.fillRect(0, 0, fw, fh);
              const [gx, gy] = ecke(weg(i - k));
              ctx.drawImage(tmp, gx, gy);
            }
          }
          const wackel = i > N1 && i <= N2 ? (i % 2 ? 1 : -1) : 0;                                                    // Treffer: Zittern um einen Sprite-Pixel
          tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, fw, fh); zeichneFrame(tg, frameBei(t));
          const [ex, ey] = ecke(p, wackel);
          ctx.drawImage(tmp, ex, ey);
          c.style.visibility = 'visible';
        }
        if (i < N3 + 1) raf = takt(schritt);
        else ctx.clearRect(0, 0, gw, gh);
      };
      schritt();
    };
    const key = H.slug ? H.slug(PP_FX27_GOTT_SHEET) : PP_FX27_GOTT_SHEET;
    Promise.resolve(H.schonDa(key) || H.hole(key)).then((e) => { if (lebt && e && e.meta && e.img) start(e); }).catch(() => { /* ohne Sheet: nur der Einschlag */ });
    return () => { lebt = false; };
  }, []);
  return (
    <div aria-hidden="true" data-pp-px="aus" style={{ position: 'fixed', left: 0, top: 0, pointerEvents: 'none', zIndex: 10100 }}>
      <canvas ref={cv} className="pp-fx27-gott-flug" style={{ position: 'absolute', left: 0, top: 0, visibility: 'hidden', imageRendering: 'pixelated' }} />
    </div>
  );
}
window.PpFx27GottFlug = PpFx27GottFlug;
