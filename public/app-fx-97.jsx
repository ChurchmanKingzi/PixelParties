// app-fx-97: Salt Grappler — eine Knochenhand greift von oben nach dem Ziel, drückt zu (Stun), Sternchen kreisen, die Hand zieht sich zurück.
//
// ═══════════════════════════════════════════════════════════
//  Server (cards/effects/salt-grappler.js) schickt `play_salt_grappler_grab` (Handler in app-board.jsx):
//   `{ to: { owner, heroIdx, zoneSlot }, ms }` — `zoneSlot` −1 = Heldenzone, sonst Support-Zone (Creature).
//  Die Hand ist der Idle-Sprite des Salt Grappler (`data/creature-animations/salt-grappler.png`, Frame 55 × 97, Finger zeigen nach unten) — ein Sprite-Pixel = eine Rasterzelle.
//  Ablauf (GESAMT_MS = 1900):
//    0–520     die Hand schwebt (Idle-Wiegen) von oberhalb des Fensters herab, in ganzen Zellen, bremst vor dem Ziel
//    520–760   sie hängt über dem Ziel und zittert; Finger gespreizt
//    760–1050  die Finger krümmen sich in vier Stufen zur Faust (Zeilen- und Spaltenverzug des Sprites, nur Palettenfarben)
//    1050      GREIFEN: Staubring + gelbe Stun-Funken am Ziel, die Hand drückt eine Zelle nach unten; hier liegt der Stun (= STUN_NACH_MS im Skript)
//    1050–1450 die Faust hält zu und zittert, Sternchen kreisen über dem Ziel, gelbe Eckmarken
//    1450–1850 die Hand zieht sich nach oben aus dem Bild zurück (beschleunigt); 1650–1900 die Sternchen lösen sich per Dither auf
//  PIXELGRÖSSE: Rasterzelle S = Hero-Pixel der Zielreihe (`ppFxHeldPixel`, gerundet, mind. 2); alle Positionen rasten auf S, kein Drehen,
//  kein Alpha (Mischen nur als Bayer-Dither), eine fensterfüllende Leinwand, nur beim Bildwechsel gezeichnet.
//  Rückfall (Animationen aus, Retro, `__ppFx97Aus`, Zonen oder Sheet fehlen): `ppFx97Start` gibt false zurück — der Server wartet dieselbe Zeit.
//  Klänge (jeder Bildzeitpunkt hat einen): Herabschweben `booster_card_whoosh`, Ankunft `placement`, Knochenknacken `pull_crack` ×2, Greifen `heavy_impact` + `debuff`, Rückzug `booster_card_whoosh`.
//  GESAMT_MS (hier) und ANIM_MS (Skript) gemeinsam ändern, ebenso GREIF_MS = STUN_NACH_MS.
// ═══════════════════════════════════════════════════════════
(function (root) {
  const TAKT = 1000 / 30;
  const GESAMT_MS = 1900;
  const HERAB_MS = 520, HALT_MS = 760, GREIF_MS = 1050, ZIEH_MS = 1450, WEG_MS = 1850;
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const k01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const rd = Math.round;
  const SHEET = '/data/creature-animations/salt-grappler.png';
  const FW = 55, FH = 97, FRAMES = 64, FRAME_MS = 90;
  const KNOCHEN_Y = 58;                         // Knöchellinie der Hand im Frame (ab hier krümmen sich die Finger)
  // Palettenfarben (data/palette.json)
  const F = { weiss: '#ffffff', hell: '#e5f5fa', gelb: '#ffe23d', glutgelb: '#e3ce36', gold: '#fbc86a', orange: '#ff8b1a' };
  let ST = null;
  let bild = null, bildFertig = false, bildLaedt = false;
  const posen = new Map();                      // „frame:stufe" → fertig verzogenes Handbild (Leinwand)

  function klang(name, opts, ms) {
    const f = () => { try { if (root.playSFX) root.playSFX(name, { dedupe: 0, category: null, ...opts }); } catch (e) { /* stumm */ } };
    if (ms > 0) setTimeout(f, ms); else f();
  }
  function erlaubt() {
    return !(root.__ppFx97Aus || root.__ppFxAlt || root.PP_RETRO || root._playAnimations === false);
  }
  const mitte = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top }; };

  /** Sheet einmal laden (beim Seitenaufbau im Leerlauf, spätestens beim ersten Start). */
  function ladeBild() {
    if (bildLaedt) return;
    bildLaedt = true;
    const im = new Image();
    im.onload = () => { bild = im; bildFertig = true; };
    im.onerror = () => { bildLaedt = false; };
    im.src = SHEET;
  }
  if (typeof window !== 'undefined') {
    (root.requestIdleCallback || ((f) => setTimeout(f, 1500)))(ladeBild, { timeout: 4000 });
  }

  /**
   * Verzogene Hand: Stufe 0 = offen, 3 = Faust. Rückwärtsabbildung (kein Loch): unterhalb der Knöchellinie schrumpfen die Finger in der Länge (bis 40 %)
   * und rücken zur Handmitte zusammen (bis 55 %, nach unten stärker). Nearest-Abtastung → nur Farben des Sheets, keine Mischfarben.
   */
  function pose(frame, stufe) {
    const key = frame + ':' + stufe;
    let c = posen.get(key);
    if (c) return c;
    const p = stufe / 3;
    const quelle = document.createElement('canvas'); quelle.width = FW; quelle.height = FH;
    const qg = quelle.getContext('2d'); qg.imageSmoothingEnabled = false;
    qg.drawImage(bild, frame * FW, 0, FW, FH, 0, 0, FW, FH);
    const sd = qg.getImageData(0, 0, FW, FH).data;
    c = document.createElement('canvas'); c.width = FW; c.height = FH;
    const cg = c.getContext('2d'); cg.imageSmoothingEnabled = false;
    const out = cg.createImageData(FW, FH), od = out.data;
    const cx = FW / 2, kurz = 1 - 0.4 * p;
    // Die Faust sitzt tiefer (Fingerspitzen bleiben am unteren Rand): Ziel-Zeile Y gehört zu Quellzeile y = KNOCHEN_Y + (Y − yoff − KNOCHEN_Y) / kurz.
    const yoff = rd((FH - KNOCHEN_Y) * (1 - kurz));
    for (let Y = 0; Y < FH; Y++) {
      let y = Y - yoff;
      if (y > KNOCHEN_Y) y = KNOCHEN_Y + (y - KNOCHEN_Y) / kurz;
      y = Math.floor(y);
      if (y < 0 || y >= FH) continue;
      const w = y > KNOCHEN_Y ? (y - KNOCHEN_Y) / (FH - KNOCHEN_Y) : 0;
      const eng = 1 - 0.55 * p * Math.min(1, w * 1.4);
      for (let X = 0; X < FW; X++) {
        const x = Math.floor(cx + (X + 0.5 - cx) / eng);
        if (x < 0 || x >= FW) continue;
        const si = (y * FW + x) * 4, di = (Y * FW + X) * 4;
        if (sd[si + 3] < 128) continue;
        od[di] = sd[si]; od[di + 1] = sd[si + 1]; od[di + 2] = sd[si + 2]; od[di + 3] = 255;
      }
    }
    cg.putImageData(out, 0, 0);
    posen.set(key, c);
    return c;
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

  const zelle = (g, S, x, y, c, n) => { g.fillStyle = c; g.fillRect(rd(x / S) * S, rd(y / S) * S, S * (n || 1), S * (n || 1)); };

  /** Hand-Oberkante-y (px) zur Zeit t: oberhalb des Fensters → über dem Ziel → Druck → zurück. `yZiel` = y der Frame-Oberkante bei „angekommen". */
  function handY(t, yZiel, S, hoehe) {
    const oben = -hoehe - 2 * S;
    if (t < HERAB_MS) { const u = t / HERAB_MS, e = 1 - Math.pow(1 - u, 3); return rd((oben + (yZiel - oben) * e) / S) * S; }
    if (t < GREIF_MS) return yZiel;
    if (t < ZIEH_MS) return yZiel + (t >= GREIF_MS && t < GREIF_MS + 120 ? S : 0);
    const u = k01((t - ZIEH_MS) / (WEG_MS - ZIEH_MS));
    return rd((yZiel + (oben - yZiel) * u * u) / S) * S;
  }

  /** Greif-Stufe (0 offen … 3 Faust) zur Zeit t. */
  function stufe(t) {
    if (t < HALT_MS) return 0;
    if (t >= GREIF_MS) return 3;
    return Math.min(3, Math.floor(((t - HALT_MS) / (GREIF_MS - HALT_MS)) * 4));
  }

  /** Staubring + gelbe Funken im Moment des Greifens (a = ms seit GREIF_MS). */
  function maleAufprall(g, S, m, a) {
    if (a < 0 || a > 380) return;
    const cx = rd(m.x / S), cy = rd(m.y / S);
    const rr = 4 + rd(a / 22), dicke = 2;
    const dich = a < 200 ? 1 : 1 - (a - 200) / 180;
    for (let y = -rr - 1; y <= rr + 1; y++) for (let x = -rr - 1; x <= rr + 1; x++) {
      const dd = Math.hypot(x, y * 0.7);
      if (dd > rr || dd < rr - dicke) continue;
      if ((BAYER[(y + 16) & 3][(x + 16) & 3] + 0.5) / 16 > dich) continue;
      g.fillStyle = a < 90 ? F.weiss : F.hell;
      g.fillRect((cx + x) * S, (cy + y) * S, S, S);
    }
    // Stun-Funken: acht Strahlen, kurz
    for (let j = 0; j < 8; j++) {
      const ang = (j / 8) * Math.PI * 2 + 0.2, d = 3 + a / 16;
      const x = cx + rd(Math.cos(ang) * d * 1.3), y = cy + rd(Math.sin(ang) * d * 0.9);
      if (a > 220 && ((j + (a >> 5)) & 1)) continue;
      g.fillStyle = j % 2 ? F.gelb : F.gold;
      g.fillRect(x * S, y * S, S * (a < 140 ? 2 : 1), S * (a < 140 ? 2 : 1));
    }
  }

  /** Sternchen (Plus-Form) um das Ziel: Ellipsenbahn, Bahn in Zellen. */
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

  /** Harte gelbe Eckmarken (L-Stücke) um die Zone, blinken im Bildtakt. */
  function maleEcken(g, S, r, takt, arm) {
    const l = rd(r.l / S) * S, t = rd(r.t / S) * S, rr = rd((r.l + r.w) / S) * S - S, b = rd((r.t + r.h) / S) * S - S;
    [[l, t, 1, 1], [rr, t, -1, 1], [l, b, 1, -1], [rr, b, -1, -1]].forEach(([x, y, sx, sy], j) => {
      g.fillStyle = (takt + j) & 1 ? F.gelb : F.glutgelb;
      for (let k = 0; k < arm; k++) { g.fillRect(x + sx * k * S, y, S, S); g.fillRect(x, y + sy * k * S, S, S); }
    });
  }

  // ───────────────────────── Start ─────────────────────────
  /** `o`: { to: { el, sel } }. Gibt false zurück, wenn nichts gezeigt werden kann. */
  root.ppFx97Start = function (o) {
    try {
      ladeBild();
      if (!erlaubt() || !bildFertig || !o || !o.to || !o.to.el) return false;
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
      const s = ST = { tot: false, o, cvs, g, W, Hh, S, t0, bm: null, zeitgeber: [] };
      const zt = (ms, name, opts) => { s.zeitgeber.push(setTimeout(() => klang(name, opts, 0), ms)); };
      klang('booster_card_whoosh', { rate: 0.7, volume: 0.35 }, 0);
      zt(HERAB_MS - 40, 'placement', { rate: 0.8, volume: 0.3 });
      zt(HALT_MS + 40, 'pull_crack', { rate: 1.3, volume: 0.3 });
      zt(HALT_MS + 170, 'pull_crack', { rate: 1.65, volume: 0.3 });
      zt(GREIF_MS, 'heavy_impact', { rate: 1.5, volume: 0.45 });
      zt(GREIF_MS + 20, 'debuff', { rate: 1.1, volume: 0.4 });
      zt(ZIEH_MS, 'booster_card_whoosh', { rate: 1.3, volume: 0.3 });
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
  root.ppFx97Aktiv = () => !!(ST && !ST.tot);

  function lage(s, z) {
    if (z.el && !z.el.isConnected && z.sel) { const el = document.querySelector(z.sel); if (el) z.el = el; }
    if (z.el && z.el.isConnected) { const m = mitte(z.el); if (m.w > 0) s.bm = m; }
    return s.bm || null;
  }

  function zeichne(s, t) {
    const { g, S } = s;
    g.clearRect(0, 0, s.W, s.Hh);
    if (t > GESAMT_MS) { aufraeumen(); return; }
    const bm = lage(s, s.o.to);
    if (!bm) { aufraeumen(); return; }
    const takt = Math.floor(t / (TAKT * 2));
    const hb = FW * S, hh = FH * S;
    // Frame-Oberkante bei „angekommen": die Fingerspitzen (unterer Rand, 3 Zeilen Leerrand) hängen etwas unter der Zielmitte.
    const yZiel = rd((bm.y + bm.h * 0.2 - hh + 3 * S) / S) * S;
    let y = handY(t, yZiel, S, hh);
    let x = rd((bm.x - hb / 2) / S) * S;
    // Zittern: über dem Ziel vor dem Greifen und beim Zudrücken, in ganzen Zellen
    if ((t >= HERAB_MS && t < GREIF_MS) || (t >= GREIF_MS && t < ZIEH_MS)) {
      const stark = t < GREIF_MS ? 1 : 2;
      x += ((takt & 1) ? stark : -stark) * S * (t < HALT_MS || t >= GREIF_MS ? 1 : 0);
    }
    // Idle-Wiegen nur, solange die Finger offen sind
    const frame = t < HALT_MS ? Math.floor(t / FRAME_MS) % FRAMES : 0;
    const hand = pose(frame, stufe(t));
    g.drawImage(hand, 0, 0, FW, FH, x, y, hb, hh);

    maleAufprall(g, S, bm, t - GREIF_MS);
    if (t >= GREIF_MS) {
      const sicht = t > 1650 ? k01(1 - (t - 1650) / 250) : 1;
      maleSterne(g, S, bm, t, sicht);
      if (sicht > 0.5) maleEcken(g, S, bm, takt, 4);
    }
  }
})(window);
