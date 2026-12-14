// ═══════════════════════════════════════════════════════════════════
//  app-fx-98 — Salt Shark: Biss  ·  Salt Worm: Salz-Heilung   (Pixelart, eine fensterfüllende Leinwand, 30 Hz)
//
//  Ereignisse (Server → Client, siehe app-board.jsx):
//   • `play_salt_shark_bite` `{ from, to }` — `{ owner, heroIdx, zoneSlot }` (zoneSlot −1 = Heldenzone). Die Flosse des Hais (Idle-Sheet
//     `data/creature-animations/salt-shark.png`) schneidet vom Hai zum Ziel, taucht ab, ein Haimaul steigt auf, öffnet sich und SCHNAPPT zu.
//  Ablauf Biss (GESAMT_MS_BISS = 1960; der Server wartet nur WARTE_MS_BISS = 1280, der Heimweg läuft nebenher):
//    0–560     Flosse gleitet in ganzen Zellen vom Hai zum Ziel, hinter ihr Kielwasser (gestrichelt, per Dither verblassend)
//    560–680   Flosse taucht ab (Wasserring); 640–780 Ober-/Unterkiefer steigen auf und öffnen sich
//    780–860   weit offen, zittert; 860 = BISS_MS: ZUSCHNAPPEN (Zähne greifen ineinander) — hier fällt der Schaden (= BISS_NACH_MS im Skript)
//    860–1040  Kiefer halten zu, Blut-/Wassertropfen spritzen; 1040–1240 Kiefer sinken ab und lösen sich per Dither auf
//    1200–1280 Flosse taucht am Ziel wieder auf; 1280–1840 sie schwimmt zurück zur eigenen Zone (Kielwasser); –1960 taucht dort ab
//   • `play_salt_ray_summon` `{ from, to }` — Salt Ray: der Rochen (Idle-Sheet `salt-ray.png`) fliegt zur eben beschworenen Creature, schwebt darüber und streut Salz;
//     eine Salzkruste wächst auf ihr, SCHLÄGT bei RO_TREFFER_MS zu (80 Schaden, = TREFFER_NACH_MS in salt-ray.js), reißt auf und zerfällt; der Rochen fliegt heim.
//     0–560 Hinflug (Körner fallen aus dem Flug); 600–800 Salzregen, Kruste wächst; 800 Treffer (Blitz, Ring, Splitter); 1000 Heimflug (Server wartet bis hierher); 1500–1640 Ausblenden per Dither.
//   • `play_salt_worm_heal` `{ to }` — Salzkristalle regnen auf den Wurm, die Heilung blitzt auf (Salz-Ring, grüne Plus-Zeichen, Eckmarken).
//  Ablauf Heilung (GESAMT_MS_SALZ = 1200): 0–500 Kristalle fallen und zerstieben beim Aufprall; 520 = HEIL_MS: Blitz + Plus-Zeichen steigen; bis 1200 Ausklang.
//  Der Server wartet dieselben Zeiten (ANIM_MS / BISS_NACH_MS / HEIL_NACH_MS in salt-shark.js bzw. salt-worm.js) — bei Änderung gemeinsam anpassen.
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der Zielreihe (`ppFxHeldPixel`, gerundet, mind. 2); alles rastet auf S, kein Drehen, kein Alpha
//  (Mischen nur als Bayer-Dither). Rückfall (Animationen aus, Retro, `__ppFx98Aus`, Zonen oder Sheet fehlen): Start gibt false zurück — der Server wartet gleich lang.
//  Klänge an jedem Bildzeitpunkt (`klang`/`zt`): Flosse `booster_card_whoosh`, Abtauchen `elem_water`, Zuschnappen `slash` + `heavy_impact` + `pull_crack`, Spritzer `damage`;
//  Salz `pull_sparkle` ×3, Heilung `heal` + `booster_glitter`.
// ═══════════════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const GESAMT_MS_BISS = 1960, FLOSSE_MS = 560, TAUCH_MS = 680, OFFEN_MS = 780, BISS_MS = 860, HALT_MS = 1040, SINK_MS = 1240;
  const AUF_MS = 1200, RUECK_MS = 1280, HEIM_MS = 1840;   // Heimweg: Flosse taucht auf (1200–1280), schwimmt zurück (–1840), taucht am Hai ab (–1960)
  const WARTE_MS_BISS = RUECK_MS;                          // so lange blockiert der Server das Spiel; der Heimweg läuft danach „nebenher"
  const GESAMT_MS_SALZ = 1200, HEIL_MS = 520;
  // Salt Ray: Rochen fliegt zur neuen Creature, streut Salz, die Kruste schlägt zu (80 Schaden bei RO_TREFFER_MS), er fliegt heim
  const GESAMT_MS_ROCHEN = 1640, RO_FLUG_MS = 560, RO_STREU_MS = 600, RO_TREFFER_MS = 800, RO_ZERFALL_MS = 1000, RO_HEIM_MS = 1500;
  const RO_WARTE_MS = RO_ZERFALL_MS;                       // so lange blockiert der Server das Spiel; der Heimflug läuft danach „nebenher"
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rd = Math.round;
  const SHEET = '/data/creature-animations/salt-shark.png';
  const FW = 51, FH = 18, FRAMES = 82, FRAME_MS = 40, WASSER_Y = 14;   // WASSER_Y: Zeile der Wasserlinie im Frame
  // Palettenfarben (data/palette.json; `anwenden.js` rastet Abweichungen ein)
  const F = {
    schwarz: '#000000', weiss: '#ffffff', hell: '#e5f5fa', wasser: '#b3e8f9', wasserDunkel: '#7bbeea',
    grau: '#929292', grauHell: '#b9b9b9', grauDunkel: '#535353', rot: '#e92f38', rotDunkel: '#780014',
    gruen: '#3ddc57', gruenDunkel: '#167927',
  };
  const RO_SHEET = '/data/creature-animations/salt-ray.png';
  const RO_W = 50, RO_H = 37, RO_FRAMES = 48, RO_FRAME_MS = 45;
  const RO_BLICKT_LINKS = true;                            // Blickrichtung des Idle-Sheets (Kopf links)
  let ST = null;
  let bild = null, bildFertig = false, bildLaedt = false;
  let roBild = null, roFertig = false, roLaedt = false;

  function klang(name, opts) { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } }
  function erlaubt() { return !(root.__ppFx98Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false); }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top }; };

  function ladeBild() {
    if (bildLaedt) return;
    bildLaedt = true;
    const im = new Image();
    im.onload = () => { bild = im; bildFertig = true; };
    im.onerror = () => { bildLaedt = false; };
    im.src = SHEET;
  }
  function ladeRochen() {
    if (roLaedt) return;
    roLaedt = true;
    const im = new Image();
    im.onload = () => { roBild = im; roFertig = true; };
    im.onerror = () => { roLaedt = false; };
    im.src = RO_SHEET;
  }
  if (typeof window !== 'undefined') (root.requestIdleCallback || ((f) => setTimeout(() => { f(); }, 1500)))(() => { ladeBild(); ladeRochen(); }, { timeout: 4000 });

  function aufraeumen() {
    const s = ST;
    if (!s) return;
    ST = null;
    s.tot = true;
    try { clearTimeout(s.sicher); } catch (e) { /* weg */ }
    (s.zeitgeber || []).forEach((h) => { try { clearTimeout(h); } catch (e) { /* weg */ } });
    try { s.cvs && s.cvs.remove(); } catch (e) { /* weg */ }
  }

  const rect = (g, S, cx, cy, w, h, c) => { g.fillStyle = c; g.fillRect(cx * S, cy * S, w * S, h * S); };
  /** Bayer-Dither: true, wenn Zelle (x, y) bei Sichtbarkeit `sicht` (0–1) gezeichnet wird. */
  const dichtOk = (x, y, sicht) => sicht >= 0.99 || (BAYER[(y + 64) & 3][(x + 64) & 3] + 0.5) / 16 <= sicht;

  function lage(s, z) {
    if (!z) return null;
    if (z.el && !z.el.isConnected && z.sel) { const el = document.querySelector(z.sel); if (el) z.el = el; }
    if (z.el && z.el.isConnected) { const m = mitte(z.el); if (m.w > 0) z.bm = m; }
    return z.bm || null;
  }

  // ───────────────────────── gemeinsamer Start ─────────────────────────
  function starte(art, o, gesamt, planKlang, zeichne) {
    try {
      if (!erlaubt() || !o || !o.to || !o.to.el) return false;
      if (art === 'biss') { ladeBild(); if (!bildFertig) return false; }
      if (art === 'rochen') { ladeRochen(); if (!roFertig) return false; }
      if (ST) aufraeumen();
      const S = Math.max(2, rd(root.ppFxHeldPixel ? root.ppFxHeldPixel(o.to.el).px : 3));
      const W = Math.max(64, window.innerWidth), Hh = Math.max(64, window.innerHeight);
      const cvs = document.createElement('canvas');
      cvs.width = W; cvs.height = Hh;
      cvs.setAttribute('aria-hidden', 'true'); cvs.setAttribute('data-pp-px', 'aus');
      cvs.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${Hh}px;pointer-events:none;z-index:10150;image-rendering:pixelated`;
      document.body.appendChild(cvs);
      const g = cvs.getContext('2d'); g.imageSmoothingEnabled = false;
      const s = ST = { tot: false, o, cvs, g, W, Hh, S, t0: performance.now(), zeitgeber: [] };
      planKlang((ms, name, opts) => { if (ms <= 0) klang(name, opts); else s.zeitgeber.push(setTimeout(() => klang(name, opts), ms)); });
      s.sicher = setTimeout(() => aufraeumen(), gesamt + 1500);
      const raf = root.ppTaktRaf || root.requestAnimationFrame;
      let nr = -1;
      const schritt = () => {
        if (s.tot || ST !== s) return;
        const jetzt = performance.now(), nn = Math.floor(jetzt / TAKT);
        if (nn !== nr) {
          nr = nn;
          const t = jetzt - s.t0;
          try { s.g.clearRect(0, 0, s.W, s.Hh); if (t > gesamt) { aufraeumen(); return; } if (!zeichne(s, t)) { aufraeumen(); return; } }
          catch (err) { aufraeumen(); return; }
        }
        raf(schritt);
      };
      schritt();
      return true;
    } catch (err) { aufraeumen(); return false; }
  }

  // ───────────────────────── Biss ─────────────────────────
  // Tonleiter des Hai-Kopfes (hell → dunkel); Übergänge zwischen zwei Tönen per Bayer-Dither
  const TON = ['#e6e6e6', '#b9b9b9', '#929292', '#686868', '#535353'];
  const KOPF_H = 9;                                   // Zeilen des Kopfes über dem Zahnfleisch
  /** Halbbreite des Kopfes in Zeile r (0 = am Maul, KOPF_H−1 = Scheitel): Viertelkreis → runde Schnauze. */
  const kopfBreit = (r) => rd(16 * Math.sqrt(1 - Math.pow((r + 1) / (KOPF_H + 1.6), 2)));
  /** Zahn-Zeilenbreiten von der Spitze (y0 = 0) zur Wurzel (y0 = 4): spitz zulaufend. */
  const ZAHN_B = [1, 1, 2, 3, 4];

  /** Ein Kiefer: oben = true → Zähne zeigen nach unten; `cy` ist die Zeile der Zahnspitzen, der Kiefer wächst von dort vom Maul weg. Maße in Zellen. */
  function maleKiefer(g, S, cx, cy, oben, sicht) {
    const d = oben ? -1 : 1;
    const px = (x, y0, c) => {                        // y0 = Abstand von der Zahnspitzen-Zeile (wächst vom Maul weg)
      const gx = cx + x, gy = cy + d * y0;
      if (!dichtOk(gx, gy, sicht)) return;
      g.fillStyle = c; g.fillRect(gx * S, gy * S, S, S);
    };
    // 1) Kopf (hinten): Zeilen mit Halbbreite aus dem Viertelkreis; Tonwert = Gegenschattierung (Bauch hell am Maul, Rücken dunkel am Scheitel,
    //    Ränder dunkler) → Zwischenwerte per Bayer-Dither zweier Töne; unten (Unterkiefer) insgesamt heller
    for (let r = 0; r < KOPF_H; r++) {
      const hw = kopfBreit(r), y0 = 8 + r;
      for (let x = -hw; x <= hw; x++) {
        const rand = Math.pow(Math.abs(x) / Math.max(1, hw), 3);
        let v = 0.2 + 3.1 * (r / (KOPF_H - 1)) + 1.3 * rand - (oben ? 0 : 0.9);
        v = Math.max(0, Math.min(4, v));
        const i0 = Math.floor(v), fr = v - i0;
        const c = (BAYER[(r + 8) & 3][(x + 64) & 3] + 0.5) / 16 < fr ? TON[Math.min(4, i0 + 1)] : TON[i0];
        px(x, y0, c);
      }
      // schwarzer Rand, auch zwischen Zeilen mit großem Breitensprung
      const vorher = r === 0 ? 16 : kopfBreit(r - 1);
      for (let x = hw + 1; x <= Math.max(hw + 1, vorher + (r === 0 ? 1 : 0)); x++) { px(x, y0, F.schwarz); px(-x, y0, F.schwarz); }
    }
    for (let x = -kopfBreit(KOPF_H - 1); x <= kopfBreit(KOPF_H - 1); x++) px(x, 8 + KOPF_H, F.schwarz);
    // Rückenglanz (Zeilen 6–7, links) und Narben
    for (let x = -9; x <= -4; x++) if ((x + 9) % 2 === 0) { px(x, 8 + KOPF_H - 3, TON[0]); px(x + 1, 8 + KOPF_H - 2, TON[1]); }
    px(6, 11, TON[4]); px(7, 12, TON[4]); px(8, 13, TON[4]);             // Narbe
    // Kiemenspalten an beiden Seiten (nur Oberkiefer): je drei kurze dunkle Striche
    if (oben) [-1, 1].forEach((sg) => [0, 2, 4].forEach((o) => { for (let k = 0; k < 4; k++) px(sg * (kopfBreit(3 + k) - 3 - o), 11 + k, TON[4]); }));
    // 2) Zahnfleisch: oben dunkelrot gedithert in Rot, unten rosa-hell gegen die Zähne; schwarze Unterkante gegen den Kopf
    for (let x = -14; x <= 14; x++) {
      const rund = Math.abs(x) >= 13 ? 1 : 0;
      px(x, 7, F.schwarz);
      for (let r = 0; r < 3; r++) {
        if (rund && r === 2) continue;
        const dunkel = r === 0 ? 0.75 : r === 1 ? 0.3 : 0.0;
        px(x, 6 - r, (BAYER[(x + 64) & 3][(r + 5) & 3] + 0.5) / 16 < dunkel ? F.rotDunkel : F.rot);
      }
    }
    // 3) Zähne: spitz zulaufend (Spitze weiß, Wurzel mit Schatten rechts), oben Zentren −10…10, unten gegen sie versetzt
    const zentren = oben ? [-10, -5, 0, 5, 10] : [-8, -3, 2, 7];
    zentren.forEach((c) => {
      for (let y0 = 0; y0 <= 4; y0++) {
        const w = ZAHN_B[y0], x0 = c - (w >> 1) - (w === 4 ? 0 : 0);
        for (let i = 0; i < w; i++) {
          const x = x0 + i, rechts = i === w - 1 && w > 1;
          px(x, y0, y0 === 0 ? F.weiss : rechts ? TON[0] : (y0 >= 3 && i === 0 ? F.hell : F.weiss));
        }
        if (w > 1) px(x0 + w, y0, F.rotDunkel);                          // dünne dunkle Kante zwischen den Zähnen
      }
    });
    // 4) Auge (Oberkiefer): schwarzer Rand, roter Rhombus, schwarze Pupille, weißer Lichtpunkt — wie auf dem Kartenbild
    if (oben) {
      const ex = 9, ey = 11;
      [[0, -2], [-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]].forEach(([dx, dy]) => px(ex + dx, ey + dy, F.rot));
      [[0, -3], [-1, -2], [1, -2], [-2, -1], [2, -1], [-3, 0], [3, 0], [-2, 1], [2, 1], [-1, 2], [1, 2], [0, 3]].forEach(([dx, dy]) => px(ex + dx, ey + dy, F.schwarz));
      px(ex, ey, F.schwarz); px(ex - 1, ey - 1, F.weiss);
    }
  }

  /** Mundhöhle zwischen den Kiefern (nur offen): schwarz mit dunkelroter Dither-Tönung, unten eine Zunge. */
  function maleRachen(g, S, cx, oz, gap, sicht) {
    if (gap < 2) return;
    for (let y = 1; y <= gap; y++) {
      const hw = 13 - (y === 1 || y === gap ? 1 : 0);
      for (let x = -hw; x <= hw; x++) {
        const tief = y / gap, zunge = gap >= 7 && y >= gap - 2 && Math.abs(x) <= 7 - (gap - y);
        if (!dichtOk(cx + x, oz + y, sicht)) continue;
        g.fillStyle = zunge ? ((BAYER[(y + 8) & 3][(x + 64) & 3] + 0.5) / 16 < 0.4 ? F.rotDunkel : F.rot)
          : ((BAYER[(y + 8) & 3][(x + 64) & 3] + 0.5) / 16 < 0.35 * (1 - Math.abs(tief - 0.5)) ? F.rotDunkel : F.schwarz);
        g.fillRect((cx + x) * S, (oz + y) * S, S, S);
      }
    }
  }

  function maleWasserRing(g, S, cx, cy, a, sicht) {
    if (a < 0 || a > 520) return;
    for (let r = 0; r < 2; r++) {
      const aa = a - r * 120; if (aa < 0) continue;
      const rr = 3 + rd(aa / 26);
      for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) {
        const dd = Math.hypot(x, y * 0.55);
        if (dd > rr || dd < rr - 1.4) continue;
        if (!dichtOk(cx + x, cy + y, sicht * (1 - aa / 520))) continue;
        g.fillStyle = r ? F.wasser : F.hell; g.fillRect((cx + x) * S, (cy + y) * S, S, S);
      }
    }
  }

  function maleSpritzer(g, S, cx, cy, a) {
    if (a < 0 || a > 460) return;
    for (let j = 0; j < 14; j++) {
      const ang = (j / 14) * Math.PI * 2 + 0.3, v = 0.075 + (j % 3) * 0.03;
      const x = cx + rd(Math.cos(ang) * v * a * 1.2), y = cy + rd(Math.sin(ang) * v * a * 0.8 + (a * a) / 5200);
      if (a > 280 && ((j + (a >> 5)) & 1)) continue;
      g.fillStyle = j % 3 === 0 ? F.rot : j % 3 === 1 ? F.weiss : F.wasser;
      const n = a < 160 ? 2 : 1;
      g.fillRect(x * S, y * S, n * S, n * S);
    }
  }

  function zeichneBiss(s, t) {
    const { g, S } = s;
    const bm = lage(s, s.o.to);
    if (!bm) return false;
    const von = lage(s, s.o.from);
    const cx = rd(bm.x / S), cy = rd(bm.y / S);
    const sx = von ? rd(von.x / S) : cx - 60, sy = von ? rd(von.y / S) : cy;
    const frame = Math.floor(t / FRAME_MS) % FRAMES;
    // n = sichtbare Zeilen von oben; voll: ganzer Frame auf der Wasserlinie, sonst taucht die Flosse ab/auf (Wasserlinie bleibt, die Spitze sinkt)
    // `links`: Sprite schwimmt von Haus aus nach links (Flosse vorn, Kielwasser rechts); sonst gespiegelt
    const flosse = (px, py, n, links) => {
      const vis = n >= FH ? FH : Math.max(1, n), bx = px - rd(FW / 2), by = n >= FH ? py - WASSER_Y : py - vis;
      g.save();
      if (!links) { g.translate((2 * bx + FW) * S, 0); g.scale(-1, 1); }
      g.drawImage(bild, frame * FW, 0, FW, vis, bx * S, by * S, FW * S, vis * S);
      g.restore();
    };
    const lauf = (u, ax, ay, bx, by) => { const e = u * u * (3 - 2 * u); return { x: rd(ax + (bx - ax) * e), y: rd(ay + (by - ay) * e) }; };
    // Schwimmstrecke mit Kielwasser (kurze helle Striche an früheren Positionen, ältere dünner per Dither)
    const schwimme = (u, ax, ay, bx, by, links) => {
      for (let k = 1; k <= 9; k++) {
        const uk = u - k * 0.045; if (uk < 0) break;
        const q = lauf(uk, ax, ay, bx, by), alt = k / 9, ri = links ? 1 : -1;
        for (let i = 0; i < 3; i++) {
          const gx = q.x + ri * (rd(FW / 2) - 6) + ri * i, gy = q.y + 1;
          if (!dichtOk(gx, gy, 1 - alt * 0.9)) continue;
          g.fillStyle = k < 4 ? F.hell : F.wasser; g.fillRect(gx * S, gy * S, S, S);
        }
        if (k % 2 === 0) {
          const gx2 = q.x + ri * (rd(FW / 2) - 9), gy2 = q.y - 1 + (k & 2 ? 0 : 3);
          if (dichtOk(gx2, gy2, 1 - alt)) { g.fillStyle = F.wasser; g.fillRect(gx2 * S, gy2 * S, 2 * S, S); }
        }
      }
      const p = lauf(u, ax, ay, bx, by);
      flosse(p.x, p.y, FH, links);
    };
    const hin = cx <= sx;                         // Hinweg: nach links, wenn das Ziel links vom Hai liegt
    const heim = sx <= cx;                        // Rückweg: nach links, wenn der Hai links vom Ziel liegt

    // 1) Hinweg, Abtauchen am Ziel
    if (t < TAUCH_MS) {
      if (t < FLOSSE_MS) schwimme(k01(t / FLOSSE_MS), sx, sy, cx, cy, hin);
      else { const n = rd(WASSER_Y * (1 - k01((t - FLOSSE_MS) / (TAUCH_MS - FLOSSE_MS)))); if (n > 0) flosse(cx, cy, n, hin); }
    }
    maleWasserRing(g, S, cx, cy + 1, t - FLOSSE_MS, 1);

    // 2) Maul
    if (t >= 640 && t < SINK_MS) {
      let gap, shift = 0, sicht = 1, zittern = 0;
      if (t < OFFEN_MS) gap = 3 + rd(((t - 640) / (OFFEN_MS - 640)) * 11);
      else if (t < BISS_MS - 33) { gap = 14; zittern = ((Math.floor(t / (TAKT * 2)) & 1) ? 1 : -1); }
      else if (t < BISS_MS) gap = 6;
      else { gap = -2; }
      if (t >= HALT_MS) { const u = k01((t - HALT_MS) / (SINK_MS - HALT_MS)); shift = rd(u * 14); sicht = 1 - u * 0.95; }
      if (t >= BISS_MS && t < BISS_MS + 120) zittern = (Math.floor(t / TAKT) & 1) ? 2 : -2;
      const mx = cx + zittern;
      const oz = cy + shift - rd(gap / 2);        // Zeile der oberen Zahnspitzen
      maleRachen(g, S, mx, oz, gap, sicht);
      maleKiefer(g, S, mx, oz + gap + 1, false, sicht);   // gap = −2: untere Spitzen eine Zeile ÜBER den oberen → die Zähne greifen ineinander
      maleKiefer(g, S, mx, oz, true, sicht);
    }
    maleSpritzer(g, S, cx, cy, t - BISS_MS);

    // 3) Heimweg: die Flosse taucht am Ziel wieder auf, schwimmt zur eigenen Zone und taucht dort ab
    if (von && t >= AUF_MS) {
      if (t < RUECK_MS) {
        maleWasserRing(g, S, cx, cy + 1, t - AUF_MS, 0.8);
        flosse(cx, cy, Math.max(1, rd(WASSER_Y * k01((t - AUF_MS) / (RUECK_MS - AUF_MS)))), heim);
      } else if (t < HEIM_MS) schwimme(k01((t - RUECK_MS) / (HEIM_MS - RUECK_MS)), cx, cy, sx, sy, heim);
      else {
        maleWasserRing(g, S, sx, sy + 1, t - HEIM_MS, 0.8);
        const n = rd(WASSER_Y * (1 - k01((t - HEIM_MS) / (GESAMT_MS_BISS - 140 - HEIM_MS))));
        if (n > 0) flosse(sx, sy, n, heim);
      }
    }
    return true;
  }

  // ───────────────────────── Salz-Heilung ─────────────────────────
  const KRISTALLE = (() => {
    const a = []; let r = 7;
    for (let i = 0; i < 26; i++) { r = (r * 73 + 19) % 101; const x = (r % 25) - 12; r = (r * 53 + 7) % 97; a.push({ x, start: (i * 8) % 200, fall: 220 + (r % 100), hoch: 14 + (r % 18), dy: (r % 9) - 4 }); }
    return a;
  })();

  function maleKristall(g, S, x, y) {
    g.fillStyle = F.grauDunkel; g.fillRect((x - 1) * S, (y - 1) * S, 6 * S, 6 * S);
    g.fillStyle = F.weiss; g.fillRect(x * S, y * S, 4 * S, 4 * S);
    g.fillStyle = F.wasser; g.fillRect((x + 2) * S, (y + 3) * S, 2 * S, S); g.fillRect((x + 3) * S, (y + 1) * S, S, 3 * S);
    g.fillStyle = F.hell; g.fillRect((x + 1) * S, (y + 1) * S, S, S);
  }
  function malePlus(g, S, x, y, c, c2) {
    g.fillStyle = F.schwarz; g.fillRect((x - 1) * S, (y - 4) * S, 4 * S, 9 * S); g.fillRect((x - 4) * S, (y - 1) * S, 10 * S, 4 * S);
    g.fillStyle = c; g.fillRect(x * S, (y - 3) * S, 2 * S, 7 * S); g.fillRect((x - 3) * S, y * S, 8 * S, 2 * S);
    g.fillStyle = c2; g.fillRect(x * S, y * S, 2 * S, 2 * S);
  }

  function zeichneSalz(s, t) {
    const { g, S } = s;
    const bm = lage(s, s.o.to);
    if (!bm) return false;
    const cx = rd(bm.x / S), cy = rd(bm.y / S);
    const halbH = rd(bm.h / S / 2);
    const takt = Math.floor(t / (TAKT * 2));
    // Kristallregen
    KRISTALLE.forEach((k, i) => {
      const a = t - k.start; if (a < 0) return;
      const u = a / k.fall;
      const ziel = cy + k.dy - 2;
      if (u < 1) {
        const y = rd(ziel - k.hoch - 6 + (k.hoch + 6) * u * u);
        const x = cx + k.x + (((i & 1) ? 1 : -1) * rd((1 - u) * 2));
        maleKristall(g, S, x, y);
      } else if (a < k.fall + 150) {          // Zerstieben: vier Körnchen + Kreuz
        const w = (a - k.fall) / 150, x = cx + k.x, y = ziel;
        g.fillStyle = F.weiss;
        [[-1, -1], [2, -1], [-1, 2], [2, 2]].forEach(([dx, dy]) => g.fillRect((x + rd(dx * (1 + w * 3))) * S, (y + rd(dy * (1 + w * 2))) * S, S, S));
        if (w < 0.5) { g.fillStyle = F.hell; g.fillRect(x * S, (y - 1) * S, S, 3 * S); g.fillRect((x - 1) * S, y * S, 3 * S, S); }
      }
    });
    // Heil-Blitz: Salz-Ring (gedithert), steigende Plus-Zeichen, Eckmarken
    const a = t - HEIL_MS;
    if (a >= 0) {
      // Lichtsäule: steigt aus dem Wurm (gedithert, wechselt Hell/Grün), kurz und kräftig
      if (a < 420) {
        const hSaeule = rd(34 * Math.min(1, a / 160)), sichtS = a < 260 ? 0.7 : 0.7 * (1 - (a - 260) / 160);
        for (let y = 0; y < hSaeule; y++) for (let x = -9; x <= 9; x++) {
          const rand = Math.abs(x) > 6;
          if (!dichtOk(cx + x, cy + halbH - y, rand ? sichtS * 0.5 : sichtS)) continue;
          g.fillStyle = rand ? F.gruen : (y + takt) & 4 ? F.hell : F.weiss; g.fillRect((cx + x) * S, (cy + halbH - y) * S, S, S);
        }
      }
      if (a < 360) {
        const rr = 5 + rd(a / 14), dicke = a < 120 ? 4 : 2, dich = 1 - a / 360;
        for (let y = -rr; y <= rr; y++) for (let x = -rr * 2; x <= rr * 2; x++) {
          const dd = Math.hypot(x / 2, y * 0.8);
          if (dd > rr || dd < rr - dicke) continue;
          if (!dichtOk(cx + x, cy + y, dich)) continue;
          g.fillStyle = a < 100 ? F.weiss : F.hell; g.fillRect((cx + x) * S, (cy + y) * S, S, S);
        }
      }
      // volle Heilung: kurzes dithered Aufleuchten des ganzen Zielfelds
      if (a < 160) {
        const l = rd(bm.l / S), tt = rd(bm.t / S), w = rd(bm.w / S), h = rd(bm.h / S);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (!dichtOk(l + x, tt + y, 0.7 * (1 - a / 160))) continue;
          g.fillStyle = a < 80 ? F.gruen : F.hell; g.fillRect((l + x) * S, (tt + y) * S, S, S);
        }
      }
      for (let j = 0; j < 5; j++) {
        const sj = j * 60, aj = a - sj; if (aj < 0 || aj > 620) continue;
        const px = cx + [-9, 7, -2, 11, -13][j], py = cy + halbH - 6 - rd(aj / 20);
        const sicht = aj > 440 ? 1 - (aj - 440) / 180 : 1;
        if (!dichtOk(px, py, sicht)) continue;
        malePlus(g, S, px, py, (takt + j) & 1 ? F.gruen : F.gruenDunkel, F.hell);
      }
      if (a < 640) {
        const l = rd(bm.l / S), tt = rd(bm.t / S), r = rd((bm.l + bm.w) / S) - 1, b = rd((bm.t + bm.h) / S) - 1;
        [[l, tt, 1, 1], [r, tt, -1, 1], [l, b, 1, -1], [r, b, -1, -1]].forEach(([x, y, sx, sy], j) => {
          g.fillStyle = (takt + j) & 1 ? F.gruen : F.hell;
          for (let k = 0; k < 6; k++) { g.fillRect((x + sx * k) * S, y * S, S, S); g.fillRect(x * S, (y + sy * k) * S, S, S); }
        });
      }
    }
    return true;
  }

  // ───────────────────────── Salt Ray: Salzkruste ─────────────────────────
  /** Rochen-Sprite (Idle-Sheet) in ganzen Zellen; `links`: Sprite blickt von Haus aus nach links, sonst gespiegelt; `sicht` < 1: Bayer-Dither (Ausblenden). */
  function maleRochen(s, px, py, links, sicht, t) {
    const { g, S } = s;
    const frame = Math.floor(t / RO_FRAME_MS) % RO_FRAMES, bx = px - rd(RO_W / 2), by = py - rd(RO_H / 2);
    g.save();
    if (!links) { g.translate((2 * bx + RO_W) * S, 0); g.scale(-1, 1); }
    g.drawImage(roBild, frame * RO_W, 0, RO_W, RO_H, bx * S, by * S, RO_W * S, RO_H * S);
    g.restore();
    if (sicht < 0.99) {
      for (let y = 0; y < RO_H; y++) for (let x = 0; x < RO_W; x++) if (!dichtOk(bx + x, by + y, sicht)) g.clearRect((bx + x) * S, (by + y) * S, S, S);
    }
  }

  /** Salzkruste auf dem Ziel: wächst von unten (u = 0–1), gedithert, schwarzer Rand, Glanz oben links, Salzkörnchen-Sprenkel; `sicht` blendet per Dither aus; `riss` = Länge der Risse (0–1). */
  function malKruste(g, S, bm, u, sicht, riss) {
    const l = rd(bm.l / S) + 1, tt = rd(bm.t / S) + 1, w = Math.max(6, rd(bm.w / S) - 2), h = Math.max(6, rd(bm.h / S) - 2);
    const zeilen = rd(h * u);
    if (zeilen <= 0) return;
    const drin = (x, y) => {                       // Zelle (x, y) relativ zum Feld; Ecken rund abgeschnitten, Oberkante wellig
      if (x < 0 || x >= w || y < 0 || y >= h) return false;
      const ecke = 3, dx = Math.min(x, w - 1 - x), dy = Math.min(y, h - 1 - y);
      if (dx + dy < ecke) return false;
      return y >= h - zeilen + (((x * 5) % 3 === 0) ? 1 : 0);
    };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!drin(x, y)) continue;
      const gx = l + x, gy = tt + y;
      if (!dichtOk(gx, gy, sicht)) continue;
      const rand = !drin(x - 1, y) || !drin(x + 1, y) || !drin(x, y - 1) || !drin(x, y + 1);
      let c;
      if (rand) c = F.schwarz;
      else {
        // Salzkristalle: Blöcke aus 3×3 Zellen, je Block ein Grundton; obere/linke Zeile = Glanz, untere/rechte = Schatten (facettiert)
        const bx = Math.floor(x / 3), by = Math.floor(y / 3), ix = x - bx * 3, iy = y - by * 3, bi = (bx * 7 + by * 13 + ((bx * by) % 3)) % 4;
        const grund = bi === 1 ? F.hell : bi === 3 ? F.wasser : F.weiss;
        if (ix === 0 || iy === 0) c = bi === 3 ? F.hell : F.weiss;
        else if (ix === 2 || iy === 2) c = bi === 3 ? F.grau : F.grauHell;
        else c = grund;
        if (bi === 2 && ix === 1 && iy === 1) c = F.hell;
      }
      g.fillStyle = c; g.fillRect(gx * S, gy * S, S, S);
    }
    if (riss > 0) {                                // zackiger Riss von oben durch die Mitte, ein Seitenast
      const n = rd(h * riss);
      g.fillStyle = F.schwarz;
      for (let i = 0; i < n; i++) {
        const gx = l + rd(w / 2) + (((i >> 1) & 1) ? 1 : -1) * ((i >> 2) & 1), gy = tt + i;
        if (drin(gx - l, gy - tt)) g.fillRect(gx * S, gy * S, S, S);
        if (i > h * 0.3 && i < h * 0.7) { const ax = gx + (i - rd(h * 0.3)), ay = gy; if (drin(ax - l, ay - tt)) g.fillRect(ax * S, ay * S, S, S); }
      }
    }
  }

  const KOERNER = (() => {
    const a = []; let r = 11;
    for (let i = 0; i < 40; i++) { r = (r * 67 + 23) % 103; const x = (r % 23) - 11; r = (r * 59 + 5) % 101; a.push({ x, start: i * 5, fall: 170 + (r % 70), blink: r & 1 }); }
    return a;
  })();

  function zeichneRochen(s, t) {
    const { g, S } = s;
    const bm = lage(s, s.o.to);
    if (!bm) return false;
    const von = lage(s, s.o.from);
    const cx = rd(bm.x / S), cy = rd(bm.y / S), halbH = rd(bm.h / S / 2);
    const sx = von ? rd(von.x / S) : cx - 60, sy = von ? rd(von.y / S) : cy;
    const hx = cx, hy = Math.max(rd(RO_H / 2) + 2, rd(bm.t / S) - 10);        // Schwebepunkt über der Zielzone
    const hin = hx <= sx, heim = sx <= hx;                                    // Flugrichtung nach links?
    const gleite = (u, ax, ay, bx, by, bogen) => { const e = u * u * (3 - 2 * u); return { x: rd(ax + (bx - ax) * e), y: rd(ay + (by - ay) * e - Math.sin(Math.PI * u) * bogen) }; };
    const streu = (u, ax, ay, bx, by, bogen) => {                             // Salzkörner fallen aus dem Flug (ältere dünner per Dither)
      for (let k = 1; k <= 8; k++) {
        const uk = u - k * 0.05; if (uk < 0) break;
        const q = gleite(uk, ax, ay, bx, by, bogen), alt = k / 8;
        for (let i = 0; i < 2; i++) {
          const gx = q.x + (i ? 5 : -4) + ((k * 3 + i) % 5), gy = q.y + 8 + rd(k * 1.6) + i * 2;
          if (!dichtOk(gx, gy, 1 - alt * 0.85)) continue;
          g.fillStyle = (k + i) & 1 ? F.weiss : F.hell; g.fillRect(gx * S, gy * S, 2 * S, S);
        }
      }
    };

    // 1) Kruste unter dem Salzregen (wächst von unten, Treffer bei RO_TREFFER_MS, dann Risse und Zerfall)
    if (t >= RO_STREU_MS + 40 && t < RO_ZERFALL_MS + 200) {
      const u = k01((t - (RO_STREU_MS + 40)) / (RO_TREFFER_MS - RO_STREU_MS - 40));
      const zer = t > RO_TREFFER_MS + 80 ? k01((t - RO_TREFFER_MS - 80) / (RO_ZERFALL_MS + 200 - RO_TREFFER_MS - 80)) : 0;
      const riss = t > RO_TREFFER_MS + 40 ? k01((t - RO_TREFFER_MS - 40) / 120) : 0;
      const zit = t >= RO_TREFFER_MS && t < RO_TREFFER_MS + 120 ? ((Math.floor(t / TAKT) & 1) ? 1 : -1) : 0;
      g.save(); g.translate(zit * S, 0);
      malKruste(g, S, bm, u, 1 - zer * 0.95, riss);
      g.restore();
    }

    // 2) Rochen: Hinflug → Schweben und Streuen → Heimflug (taucht zuhause per Dither aus dem Bild)
    if (t < RO_FLUG_MS) {
      const u = k01(t / RO_FLUG_MS);
      streu(u, sx, sy, hx, hy, 8);
      const p = gleite(u, sx, sy, hx, hy, 8);
      maleRochen(s, p.x, p.y, hin === RO_BLICKT_LINKS, 1, t);
    } else if (t < RO_ZERFALL_MS) {
      const bob = rd(Math.sin(t / 80) * 1.5);
      maleRochen(s, hx, hy + bob, hin === RO_BLICKT_LINKS, 1, t);
      if (t >= RO_STREU_MS) {                      // Salz rieselt aus dem Bauch auf das Ziel
        KOERNER.forEach((k) => {
          const a = t - RO_STREU_MS - k.start; if (a < 0) return;
          const uk = a / k.fall; if (uk >= 1) return;
          const gx = hx + k.x, gy = rd(hy + 8 + (cy - halbH + 4 - (hy + 8)) * uk * uk) + 0;
          g.fillStyle = F.schwarz; g.fillRect((gx - 1) * S, (gy - 1) * S, 5 * S, 5 * S);
          g.fillStyle = k.blink ? F.weiss : F.hell; g.fillRect(gx * S, gy * S, 3 * S, 3 * S);
          g.fillStyle = F.grauHell; g.fillRect((gx + 2) * S, (gy + 1) * S, S, 2 * S); g.fillRect((gx + 1) * S, (gy + 2) * S, S, S);
        });
      }
    } else if (t < RO_HEIM_MS) {
      const u = k01((t - RO_ZERFALL_MS) / (RO_HEIM_MS - RO_ZERFALL_MS));
      streu(u, hx, hy, sx, sy, 8);
      const p = gleite(u, hx, hy, sx, sy, 8);
      maleRochen(s, p.x, p.y, heim === RO_BLICKT_LINKS, 1, t);
    } else {
      const u = k01((t - RO_HEIM_MS) / (GESAMT_MS_ROCHEN - RO_HEIM_MS));
      if (u < 1) maleRochen(s, sx, sy, heim === RO_BLICKT_LINKS, 1 - u, t);
    }

    // 3) Treffer: Blitz (gedithert), Salz-Ring, Splitter
    const a = t - RO_TREFFER_MS;
    if (a >= 0 && a < 600) {
      if (a < 140) {
        const l = rd(bm.l / S), tt = rd(bm.t / S), w = rd(bm.w / S), h = rd(bm.h / S);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          if (!dichtOk(l + x, tt + y, 0.75 * (1 - a / 140))) continue;
          g.fillStyle = a < 70 ? F.weiss : F.hell; g.fillRect((l + x) * S, (tt + y) * S, S, S);
        }
      }
      if (a < 360) {
        const rr = 6 + rd(a / 12), dicke = a < 120 ? 4 : 2, dich = 1 - a / 360;
        for (let y = -rr; y <= rr; y++) for (let x = -rr * 2; x <= rr * 2; x++) {
          const dd = Math.hypot(x / 2, y * 0.8);
          if (dd > rr || dd < rr - dicke) continue;
          if (!dichtOk(cx + x, cy + y, dich)) continue;
          g.fillStyle = a < 100 ? F.weiss : F.hell; g.fillRect((cx + x) * S, (cy + y) * S, S, S);
        }
      }
      for (let j = 0; j < 20; j++) {
        const ang = (j / 20) * Math.PI * 2 + 0.2, v = 0.07 + (j % 4) * 0.03;
        const x = cx + rd(Math.cos(ang) * v * a * 1.3), y = cy + rd(Math.sin(ang) * v * a * 0.9 + (a * a) / 4800);
        if (a > 380 && ((j + (a >> 5)) & 1)) continue;
        g.fillStyle = j % 3 === 0 ? F.weiss : j % 3 === 1 ? F.hell : F.wasser;
        const n = a < 180 ? 2 : 1;
        g.fillRect(x * S, y * S, n * S, n * S);
      }
    }
    return true;
  }

  // ───────────────────────── öffentliche Schnittstelle ─────────────────────────
  /** `o`: { from: { el, sel }, to: { el, sel } } — false, wenn nichts gezeigt werden kann (der Server wartet trotzdem). */
  root.ppFx98Biss = function (o) {
    return starte('biss', o, GESAMT_MS_BISS, (zt) => {
      zt(0, 'booster_card_whoosh', { rate: 0.6, volume: 0.3 });
      zt(FLOSSE_MS, 'elem_water', { rate: 1.3, volume: 0.35 });
      zt(OFFEN_MS - 80, 'pull_crack', { rate: 0.8, volume: 0.3 });
      zt(BISS_MS, 'slash', { rate: 0.7, volume: 0.5 });
      zt(BISS_MS, 'heavy_impact', { rate: 1.3, volume: 0.5 });
      zt(BISS_MS + 40, 'pull_crack', { rate: 1.9, volume: 0.35 });
      zt(BISS_MS + 60, 'damage', { rate: 0.9, volume: 0.35 });
      zt(HALT_MS, 'elem_water', { rate: 0.9, volume: 0.25 });
      zt(AUF_MS, 'elem_water', { rate: 1.1, volume: 0.25 });
      zt(RUECK_MS, 'booster_card_whoosh', { rate: 0.55, volume: 0.25 });
      zt(HEIM_MS, 'elem_water', { rate: 1.4, volume: 0.2 });
    }, zeichneBiss);
  };
  /** `o`: { to: { el, sel } } */
  root.ppFx98Salz = function (o) {
    return starte('salz', o, GESAMT_MS_SALZ, (zt) => {
      zt(120, 'pull_sparkle', { rate: 1.5, volume: 0.25 });
      zt(260, 'pull_sparkle', { rate: 1.75, volume: 0.25 });
      zt(400, 'pull_sparkle', { rate: 2.0, volume: 0.25 });
      zt(HEIL_MS, 'heal', { volume: 0.7 });
      zt(HEIL_MS + 60, 'booster_glitter', { volume: 0.3 });
    }, zeichneSalz);
  };
  /** `o`: { from: { el, sel }, to: { el, sel } } — der Rochen fliegt von `from` zu `to`; false, wenn nichts gezeigt werden kann (der Server wartet trotzdem). */
  root.ppFx98Rochen = function (o) {
    return starte('rochen', o, GESAMT_MS_ROCHEN, (zt) => {
      zt(0, 'booster_card_whoosh', { rate: 0.75, volume: 0.3 });
      zt(RO_STREU_MS, 'pull_sparkle', { rate: 1.4, volume: 0.25 });
      zt(RO_STREU_MS + 90, 'pull_sparkle', { rate: 1.7, volume: 0.25 });
      zt(RO_STREU_MS + 170, 'pull_sparkle', { rate: 2.0, volume: 0.25 });
      zt(RO_TREFFER_MS, 'heavy_impact', { rate: 1.2, volume: 0.5 });
      zt(RO_TREFFER_MS, 'pull_crack', { rate: 1.6, volume: 0.4 });
      zt(RO_TREFFER_MS + 40, 'damage', { rate: 1.0, volume: 0.35 });
      zt(RO_TREFFER_MS + 130, 'booster_glitter', { volume: 0.25 });
      zt(RO_ZERFALL_MS, 'booster_card_whoosh', { rate: 0.6, volume: 0.25 });
    }, zeichneRochen);
  };
  root.ppFx98Aktiv = () => !!(ST && !ST.tot);
})(window);
