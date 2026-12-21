// Belebte Gesprächshintergründe: tickende Uhren (Zifferblatt zeigt die Spielzeit), Rauch und Dampf, Kielwasser der Fähre.
//
// EINE Leinwand in Bildauflösung (640×360, ein Bildpixel = eine Zelle) liegt als erstes Kind in #conv, also genau über dem
// gemalten Hintergrund und unter Abendraster (convTint), Wetter (convWeather), Verlauf (#conv::after) und Figuren (#cactors).
// Sie wird wie das Bild skaliert (object-fit: cover ≙ background: center/cover; image-rendering: pixelated, keine Glättung).
// Das Skript hängt sich nur über einen MutationObserver an #conv (style → gezeigte Bilddatei, hidden → Gespräch sichtbar);
// _tail.html ruft nichts auf. Auf der Karte (conv versteckt) und bei Bildern ohne Eintrag in BG steht der Takt still.
//
// Grafik (CLAUDE.md): Pixelart im Raster des Bildes, Bewegung in ganzen Pixeln, ruhiger Takt (15 Bilder/s), kein Alpha —
// Rauch löst sich über das 4×4-Bayer-Raster auf. Farben: feste Rampen aus data/palette.json je Tageszeit (Tag / Abend /
// Nacht, aus der Endung der Bilddatei) bzw. direkt aus dem gezeigten Bild gelesen (Kielwasser, Zifferblatt-Erkennung).
// Die gemalten Zeiger sind aus den PNGs (alle Fassungen) entfernt; die Zeiger hier werden nur auf Pixel in den Farben des
// Zifferblatts gesetzt, damit alles, was im Bild davor liegt (Seil, Fensterkreuz, Lampions, Regalstrebe), davor bleibt.
// Ferner Rauch (far) wird nur auf Himmel/Wolken/Berg gesetzt (aus dem Tagesbild bestimmt), nie auf Vordergrund.
//
// Ton (CLAUDE.md, Ton-Regel): bewusst STUMM. Das sind leise Dauer-Ambientes hinter einem Gespräch (kein Ereignis mit
// Aufbruch/Aufprall); ein Tick- oder Zischton in Schleife würde Text, Musik und die Wetterklänge stören.
//
// Neue Quelle eintragen: Tabelle BG, Schlüssel = Bildname ohne Tageszeit-Endung. Koordinaten in Bildpixeln.
//   clocks: { x, y, m, h, kx?, w?, wh?, sec?, hub?, col: [Tag, Abend, Nacht], occ?: [[x0,y0,x1,y1], …] }
//           x/y Achse, m/h Länge von Minuten-/Stundenzeiger, kx Stauchung in x (schräg gesehenes Blatt), w/wh Zeigerbreite,
//           sec Länge des Sekundenzeigers (nur große Uhren; tickt im Sekundentakt der echten Zeit), secCol seine Farbe, hub Farbe des Achspunkts
//   em:     { t: 'smoke' | 'steam' | 'plume' | 'fire', x, y, w?, h?, rate?, rise?, wind?, life?, size?, far?, clip?,
//             when?: 'dkn'-Teilmenge, in?: Innenraum-Farben, ramp?: Name einer Rampe, sparks?: Funken (Feuer) }
//   wake:   { ax, ay, by, hw, aw }   Kielwasser-Dreieck: Spitze am Horizont, Basis am Heck; gezeichnet wird nur in WAKE_MASK
//   Rauch/Fahne (smoke, plume): Schwaden = wachsende, schattierte Scheiben (r0 → R); rise < 0 lässt die Fahne absinken
//   (für Quellen am oberen Bildrand, damit sie unter Zuschnitt und Ortsschild sichtbar bleibt).
//   Gemalter Rauch, Dampf und Kielwasserschaum sind aus den Bildern entfernt: die Animation trägt die ganze Erscheinung.
//   tod:    'n' | 'k'   Bild ist von Haus aus Nacht/Abend (keine Fassungen)
(function () {
  'use strict';
  const W = 640, H = 360, TICK = 66, Q = 125 / TICK;   // 15 Bilder/s; alle Raten und Geschwindigkeiten sind je 125 ms angegeben und werden durch Q geteilt
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // Farbrampen (jung → alt) je Art und Tageszeit d/k/n; alles Palettenfarben
  const RAMP = {
    smoke: { d: ['#929292', '#b9b9b9', '#e6e6e6'], k: ['#7e7d9b', '#c5b7a0', '#f0bfbc'], n: ['#59606e', '#3e3e51', '#282834'] },
    steam: { d: ['#ffffff', '#e5f5fa', '#d2d2db'], k: ['#fff8e8', '#f7e0b5', '#ebdcc1'], n: ['#b4cff8', '#9ba3ca', '#7e7d9b'] },
    steamIn: { d: ['#fff8e8', '#ebdcc1', '#e2d8cb'], k: ['#fff8e8', '#f7e0b5', '#ebdcc1'], n: ['#ebdcc1', '#ccb799', '#a89370'] },
    hearth: { d: ['#886c44', '#6b4a2a', '#4a2a10'], k: ['#886c44', '#6b4a2a', '#4a2a10'], n: ['#886c44', '#6b4a2a', '#4a2a10'] },
    plume: { d: ['#fff8e8', '#e6e6e6', '#b9b9b9', '#929292'], k: ['#f0bfbc', '#c5b7a0', '#7e7d9b', '#59606e'], n: ['#405f8c', '#2b457e', '#223962', '#1a1a2e'] },
    sheet: { d: ['#ffffff', '#fff8e8', '#e5f5fa', '#d2d2db'], k: ['#fff8e8', '#f7e0b5', '#ebdcc1', '#c5b7a0'], n: ['#e5f5fa', '#b4cff8', '#9ba3ca', '#7e7d9b'] },
    water: { d: ['#ffffff', '#e5f5fa', '#b3d8f9', '#7bbeea'], k: ['#fff8e8', '#f7e0b5', '#f0bfbc', '#c5b7a0'], n: ['#e5f5fa', '#b4cff8', '#89abdc', '#405f8c'] },
    fire: { d: ['#535353', '#7f7f7f', '#a8a8a8'], k: ['#886c44', '#535353', '#3e3e51'], n: ['#886c44', '#535353', '#3e3e51', '#282834'] },
    spark: ['#fbe181', '#f9ac20', '#ee6428'],
    glow: ['#886c44', '#6b4a2a', '#4a2a10'],                        // nachts: junge Schwaden über dem Krater, von der Glut beleuchtet
    wake: { d: ['#fff8e8', '#e6e6e6', '#e5f5fa', '#91e6e6'], k: ['#fff8e8', '#f7e0b5', '#f0bfbc', '#fbe181'], n: ['#b4cff8', '#89abdc', '#7e7d9b', '#405f8c'] }
  };
  const RED = '#c0141c';
  // Voreinstellungen je Art: rate (Teilchen je Takt), rise/wind (Pixel je Takt), life (Takte), size (größte Form 0–5)
  const KIND = {
    smoke: { rate: .2, rise: .3, wind: .14, life: 90, size: 4, sway: .25, R: 5, r0: 1 },
    steam: { rate: .09, rise: .5, wind: .03, life: 40, size: 2, sway: .7 },
    plume: { rate: .1, rise: .1, wind: .18, life: 600, size: 3, sway: .06, R: 15, r0: 2.5 },
    fire: { rate: .3, rise: .55, wind: .1, life: 56, size: 4, sway: .3 }
  };
  const vol = (x, y, o) => Object.assign({ t: 'plume', x, y, far: 1, glow: 1 }, o || {});
  const TOP = { rise: -.02, wind: .3, life: 700 };       // Krater am oberen Bildrand: Fahne zieht seitwärts und sinkt ins Bild
  // Brunnen im Hof (quad, festival_grounds): sechs Strahlen vom Kartenbogen ins Becken (Stützpunkte der früher gemalten Bögen)
  // (7.12.2026: die beiden rechten Strahlen landeten bei x 591/607 neben dem Becken – Wasser reicht dort nur bis x ≈ 573 –, ihre Ringe auf dem Stein; jetzt fallen sie steil ins Becken)
  const FOUNTAIN = [
    { t: 'arc', pts: [[505, 48], [500, 54], [497, 60], [493, 72], [490, 84], [485, 102], [482, 120], [478, 138], [476, 156], [473, 174], [470, 200]] },
    { t: 'arc', pts: [[512, 54], [510, 60], [507, 72], [506, 84], [504, 96], [503, 102], [501, 114], [500, 132], [499, 144], [498, 162], [496, 180], [494, 200]] },
    { t: 'arc', pts: [[531, 36], [531, 66], [530, 72], [530, 90], [529, 96], [529, 120], [528, 126], [528, 162], [527, 168], [527, 200]] },
    { t: 'arc', pts: [[553, 48], [554, 72], [556, 84], [557, 96], [558, 108], [558, 120], [559, 138], [560, 162], [562, 174], [562, 203]] },
    { t: 'arc', pts: [[564, 48], [564, 54], [564, 60], [564, 66], [564, 72], [564, 78], [564, 84], [565, 90], [565, 96], [565, 102], [565, 108], [565, 114], [565, 120], [565, 126], [565, 132], [565, 138], [565, 144], [565, 150], [565, 156], [565, 162], [565, 168], [565, 174], [565, 180], [565, 186], [565, 192], [565, 198], [565, 204], [565, 206]] },
    { t: 'arc', pts: [[571, 48], [571, 54], [570, 60], [570, 66], [570, 72], [570, 78], [570, 84], [570, 90], [570, 96], [570, 102], [570, 108], [570, 114], [570, 120], [570, 126], [570, 132], [570, 138], [569, 144], [569, 150], [569, 156], [569, 162], [569, 168], [569, 174], [569, 180], [569, 186], [569, 192], [569, 198], [569, 204], [569, 209]] },
    { t: 'rings', x: 472, y: 203, rx: 7 }, { t: 'rings', x: 495, y: 204, rx: 7 }, { t: 'rings', x: 527, y: 205, rx: 7 }, { t: 'rings', x: 562, y: 206, rx: 6 }, { t: 'rings', x: 565, y: 208, rx: 4 }, { t: 'rings', x: 569, y: 211, rx: 3 },
    { t: 'glit', box: [426, 194, 600, 213], n: 7 }];
  const BG = {
    // ── Uhren ──
    clock_tower: { clocks: [
      { x: 320, y: 123, m: 31, h: 20, w: 2, wh: 3, sec: 33, col: ['#3e3e51', '#59606e', '#3e3e51'] },
      { x: 522, y: 111, m: 44, h: 29, kx: .5, w: 2, wh: 2, sec: 47, col: ['#3e3e51', '#3e3e51', '#3e3e51'] }] },
    bar: { clocks: [{ x: 376, y: 109, m: 4, h: 2, col: ['#27180c'] }] },
    card_archive: { clocks: [{ x: 443, y: 112, m: 6, h: 4, col: ['#323232'] }] },
    card_shop: { clocks: [{ x: 340, y: 101, m: 4, h: 2, hub: RED, col: ['#323232'] }] },
    chancellor_office: { clocks: [
      { x: 105, y: 75, m: 5, h: 3, col: ['#3e3e51', '#222222', '#170b28'] },
      { x: 337, y: 157, m: 5, h: 3, col: ['#282834', '#12101f', '#12101f'] }] },
    classroom: { clocks: [{ x: 336, y: 67, m: 4, h: 2, hub: RED, col: ['#222222', '#141414', '#270d0c'] }] },
    festival_grounds: { clocks: [{ x: 301, y: 77, m: 13, h: 8, wh: 2, sec: 14, secCol: '#784437', col: ['#282834', '#222222', '#535353'] }],
      em: [vol(472, 43, { R: 13, rise: .05, wind: .2 })], water: FOUNTAIN },
    infirmary: { clocks: [{ x: 272, y: 68, m: 4, h: 2, hub: RED, col: ['#222222', '#141414', '#141414'] }] },
    infirmary_ward: { clocks: [{ x: 328, y: 92, m: 4, h: 2, hub: RED, col: ['#1a1a2e', '#12101f', '#1a1a2e'] }] },
    keeper_cottage: { clocks: [{ x: 392, y: 103, m: 7, h: 4, hub: RED, col: ['#12101f', '#222222', '#222222'] }],
      em: [{ t: 'steam', x: 410, y: 172, in: 1, rate: .1, size: 1 }] },
    quad: { clocks: [{ x: 301, y: 77, m: 13, h: 8, wh: 2, sec: 14, secCol: '#784437', col: ['#282834', '#282834', '#535353'] }],
      em: [vol(472, 43, { R: 13, rise: .05, wind: .2 })], water: FOUNTAIN },
    rare_common_room: { clocks: [{ x: 208, y: 96, m: 5, h: 3, hub: RED, col: ['#282834', '#222222', '#282834'] }] },
    rare_lobby: { clocks: [{ x: 388, y: 88, m: 5, h: 3, hub: RED, col: ['#222222', '#141414', '#222222'] }] },
    rare_room: { clocks: [{ x: 352, y: 105, m: 4, h: 2, col: ['#14285a', '#1a0a3a', '#4e77ca'] }] },
    rooftop_garden: { clocks: [{ x: 365, y: 96, m: 4, h: 2, col: ['#393123', '#222222', '#c5b7a0'] }] },
    pawn_shop: { clocks: [{ x: 236, y: 107, m: 3, h: 2, col: ['#141414'], occ: [[235, 100, 235, 114]] }] },
    // ── Fähre ──
    ferry_dock: { em: [vol(518, 41, { R: 13, rise: .05, wind: .2 }), { t: 'smoke', x: 16, y: 16, w: 8, far: 1, wind: .5, rise: -.04, rate: .13, life: 640, R: 10, r0: 3, sway: .1 }] },
    ferry_deck: { em: [vol(524, 86, { R: 14, rise: .13, wind: .14 })] },
    ferry_bridge: { em: [vol(522, 96, { R: 18, rise: .14, wind: .16 })] },
    ferry_lounge: { em: [{ t: 'steam', x: 490, y: 116, in: 1, rate: .08, life: 30, size: 1 }] },
    ferry_stern: { wake: [{ ax: 310.5, ay: 138, by: 175, hw: 58, aw: 5 }] },
    // ── Vulkan in der Ferne, Schornsteine ──
    duel_terraces: { em: [vol(232, 17, Object.assign({}, TOP, { R: 16 }))] },
    fish_market: { em: [vol(352, 60, { R: 9, rise: .08, wind: .12, life: 400 })] },
    harbor: { em: [vol(501, 24, { R: 14, rise: -.01, wind: .2 })] },
    orchard: { em: [vol(88, 24, { R: 16, rise: -.035, wind: .42, life: 700 })] },
    rare_hall_green: { em: [vol(193, 40, { R: 15, rise: .04, wind: .25 })] },
    trial_domes_plaza: { em: [vol(126, 40, { R: 15, rise: .01, wind: .24 })] },
    workshops_green: { em: [vol(471, 40, { R: 12, rise: .05, wind: .2 }), { t: 'smoke', x: 578, y: 47, w: 3, far: 1 }] },
    campus_south_walk: { em: [{ t: 'smoke', x: 117, y: 28, w: 2, rise: .05, wind: .22, life: 150, clip: [100, 0, 300, 60] }] },
    lighthouse: { em: [{ t: 'smoke', x: 507, y: 157, far: 1, rate: .12, rise: .2, wind: .12, life: 70, R: 3, r0: .5 }] },
    // ── Küchen, Kessel, Töpfe ──
    commons_kitchen: { em: [{ t: 'steam', x: 216, y: 148, w: 6, in: 1, life: 46 }, { t: 'steam', x: 472, y: 176, w: 8, in: 1 }] },
    chuck_workshop: { em: [{ t: 'steam', x: 552, y: 126, in: 1, rate: .1, wind: -.05, size: 1, life: 32 }] },
    cafe: { em: [{ t: 'steam', x: 262, y: 139, in: 1, rate: .07, life: 26, size: 1 }] },
    // ── Feuer ──
    inn: { em: [{ t: 'fire', x: 368, y: 192, w: 6, rate: .22, rise: .4, wind: 0, life: 40, size: 2, clip: [338, 170, 398, 200], sparks: 1, ramp: 'hearth' }] },
    night_market: { tod: 'n', em: [{ t: 'fire', x: 411, y: 175, w: 3, rate: .2, rise: .4, wind: .08, life: 46, size: 2, sparks: 1, ramp: 'hearth' }] },
    bonfire_pit: { em: [{ t: 'fire', x: 345, y: 214, w: 8, when: 'n', rate: .4, rise: .6, wind: .14, life: 70, size: 5, sparks: 2 }] },
    campsite: { em: [{ t: 'fire', x: 265, y: 222, w: 4, when: 'n', rate: .26, rise: .45, wind: .12, life: 56, size: 3, sparks: 1 }] },
    // ── Brunnen, Wasserstrahl, Wasserfall ──
    spectral_lobby: { water: [{ t: 'fall', x: 297, y0: 181, y1: 209, w: 5 }, { t: 'fall', x: 338, y0: 181, y1: 209, w: 5 },
      { t: 'rings', x: 299, y: 212, rx: 9 }, { t: 'rings', x: 340, y: 212, rx: 9 }, { t: 'glit', box: [268, 206, 364, 224], n: 5 }] },
    waterfall: { water: [{ t: 'wfall', x0: 354.5, x1: 352, y0: 20, y1: 213, w0: 17, w1: 27 }, { t: 'rings', x: 352, y: 224, rx: 52, every: 9 }, { t: 'glit', box: [290, 214, 420, 236], n: 6 }] },
    // ── Heiße Quellen, Bad, Kratersee ──
    hot_springs: { em: [
      { t: 'steam', x: 88, y: 262, w: 150, h: 14, rate: .26, life: 44, size: 4, rise: .5 },
      { t: 'steam', x: 205, y: 236, w: 130, h: 10, rate: .22, life: 40, size: 3, rise: .42 },
      { t: 'steam', x: 320, y: 211, w: 110, h: 7, rate: .18, life: 36, size: 2, rise: .34 },
      { t: 'steam', x: 425, y: 192, w: 80, h: 5, rate: .14, life: 32, size: 1, rise: .26 }] },
    spa: { water: [{ t: 'fall', x: 155, y0: 164, y1: 200, w: 3 }, { t: 'rings', x: 156, y: 202, rx: 12, every: 7 }], em: [
      { t: 'steam', x: 150, y: 262, w: 200, h: 80, in: 1, rate: .2, life: 44, size: 4, rise: .45 },
      { t: 'steam', x: 506, y: 178, w: 30, h: 3, in: 1, rate: .06, life: 30 },
      { t: 'steam', x: 560, y: 188, w: 40, h: 4, in: 1, rate: .07, life: 32 },
      { t: 'steam', x: 622, y: 226, w: 30, h: 5, in: 1, rate: .07, life: 36, size: 3 }] },
    volcano_rim: { em: [
      { t: 'steam', x: 322, y: 212, w: 100, h: 9, rate: .14, life: 40, size: 3, rise: .4, wind: .04 },
      { t: 'smoke', x: 295, y: 206, w: 3, rate: .16, rise: .34, wind: .06, life: 70, R: 4 },
      { t: 'smoke', x: 356, y: 207, w: 3, rate: .14, rise: .3, wind: .06, life: 64, R: 4 }] }
  };

  // ───────── Zustand ─────────
  let cv = null, g = null, conv = null, timer = 0, cur = null;   // cur: { name, file, tod, def, px, far, parts, … }
  const imgCache = {};
  function loadPixels(file, cb) {
    if (imgCache[file]) { cb(imgCache[file]); return; }
    const im = new Image();
    im.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
        x.imageSmoothingEnabled = false; x.drawImage(im, 0, 0, W, H);
        const d = new Uint32Array(x.getImageData(0, 0, W, H).data.buffer);
        const k = Object.keys(imgCache); if (k.length > 5) delete imgCache[k[0]];
        cb(imgCache[file] = d);
      } catch (e) { cb(null); }
    };
    im.onerror = () => cb(null);
    im.src = 'assets/bg/' + file + '.png';
  }
  // „Fern“ (Himmel, Wolken, heller Dunst, grauer Berg) aus dem Tagesbild: dort darf ferner Rauch stehen
  function farMask(d) {
    const m = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) {
      const v = d[i], r = v & 255, gg = (v >> 8) & 255, b = (v >> 16) & 255, l = .3 * r + .59 * gg + .11 * b;
      m[i] = (b > r + 18 && b >= gg - 6 && b > 110) || (r > 195 && gg > 195 && b > 180) || (Math.abs(r - gg) < 22 && b >= r - 4 && b - r < 44 && l > 95 && l < 190) ? 1 : 0;
    }
    return m;
  }

  // ───────── Uhren ─────────
  function clockPrep(c, d) {
    // Farben des Zifferblatts: alles, was in der Zeigerfläche häufig genug vorkommt
    const kx = c.kx || 1, ry = c.m + 1, rx = Math.max(1, ry * kx), h = new Map(); let n = 0;
    for (let y = -ry; y <= ry; y++) for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
      if ((x / rx) * (x / rx) + (y / ry) * (y / ry) > 1) continue;
      const v = d[(c.y + y) * W + c.x + x]; h.set(v, (h.get(v) || 0) + 1); n++;
    }
    const need = Math.max(3, n * .04); c._face = new Set(); h.forEach((k, v) => { if (k >= need) c._face.add(v); });
  }
  function hand(c, d, ang, len, w, col) {
    const kx = c.kx || 1, x1 = Math.round(c.x + Math.sin(ang) * len * kx), y1 = Math.round(c.y - Math.cos(ang) * len);
    let x = c.x, y = c.y; const dx = Math.abs(x1 - x), dy = -Math.abs(y1 - y), sx = x < x1 ? 1 : -1, sy = y < y1 ? 1 : -1; let e = dx + dy;
    g.fillStyle = col;
    for (;;) {
      for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
        const px = x + i - ((w - 1) >> 1), py = y + j - ((w - 1) >> 1);
        if (px < 0 || py < 0 || px >= W || py >= H || !c._face.has(d[py * W + px])) continue;
        if (c.occ && c.occ.some(o => px >= o[0] && px <= o[2] && py >= o[1] && py <= o[3])) continue;
        g.fillRect(px, py, 1, 1);
      }
      if (x === x1 && y === y1) break;
      const e2 = 2 * e; if (e2 >= dy) { e += dy; x += sx; } if (e2 <= dx) { e += dx; y += sy; }
    }
  }
  function drawClocks() {
    const d = cur.px; if (!d) return;
    const min = gameMinutes(), ti = cur.tod === 'k' ? 1 : cur.tod === 'n' ? 2 : 0, sec = Math.floor(Date.now() / 1000) % 60;
    for (const c of cur.def.clocks) {
      if (!c._face || c._for !== cur.file) { clockPrep(c, d); c._for = cur.file; }
      const col = c.col[Math.min(ti, c.col.length - 1)], w = c.w || 1;
      hand(c, d, (min % 720) / 720 * 2 * Math.PI, c.h, c.wh || w, col);
      hand(c, d, (min % 60) / 60 * 2 * Math.PI, c.m, w, col);
      if (c.sec) hand(c, d, sec / 60 * 2 * Math.PI, c.sec, 1, c.secCol || RED);
      if (c.hub) { g.fillStyle = c.hub; g.fillRect(c.x, c.y, 1, 1); }
      else if (w > 1) { g.fillStyle = col; g.fillRect(c.x - 1, c.y - 1, 3, 3); }
    }
  }
  function gameMinutes() { try { if (typeof S !== 'undefined' && S && typeof S.minutes === 'number') return ((Math.floor(S.minutes) % 1440) + 1440) % 1440; } catch (e) {} return 0; }

  // ───────── Rauch und Dampf ─────────
  // Formen (Zeilen als Spannen [x0, x1] um die Mitte), klein → groß
  const SHAPE = [
    [[0, 0]],
    [[0, 1], [0, 1]],
    [[0, 0], [-1, 1], [0, 0]],
    [[0, 1], [-1, 2], [-1, 2], [0, 1]],
    [[-1, 1], [-2, 2], [-2, 2], [-2, 2], [-1, 1]],
    [[-1, 1], [-2, 2], [-3, 3], [-3, 3], [-3, 3], [-2, 2], [-1, 1]]
  ];
  // Dampf: kein Teilchen, sondern ein Faden — ein Stück einer geschwungenen Bahn, das an ihr hochwandert, sich kräuselt
  // und an beiden Enden über das Raster ausdünnt (wie die gemalten Dampffahnen der Bilder).
  function spawnWisp(e, k) {
    const sz = e.size != null ? e.size : k.size;
    cur.wisps.push({ e, k, x: Math.round(e.x + ((e.w || 0) ? (Math.random() - .5) * e.w : 0)), y: Math.round(e.y + ((e.h || 0) ? (Math.random() - .5) * e.h : 0)),
      a: 0, life: Math.round((e.life || k.life) * Q * (.8 + Math.random() * .4)), len: 5 + sz * 3 + Math.floor(Math.random() * (3 + sz * 2)),
      amp: .8 + sz * .5 + Math.random() * .8, ph: Math.random() * 6.28, fq: .22 + Math.random() * .12, s: .8 + Math.random() * .4 });
  }
  function spawn(e, k) {
    if (e.t === 'steam') { spawnWisp(e, k); return; }
    const p = { e, k, x: e.x + ((e.w || 0) ? (Math.random() - .5) * e.w : 0), y: e.y + ((e.h || 0) ? (Math.random() - .5) * e.h : 0),
      a: 0, life: Math.round((e.life || k.life) * Q * (.75 + Math.random() * .5)), ph: Math.random() * 6.28, s: .7 + Math.random() * .6,
      top: Math.random() < .6 ? (e.size != null ? e.size : k.size) : Math.max(0, (e.size != null ? e.size : k.size) - 1) };
    if (k.R) { p.R = (e.R || k.R) * (.75 + Math.random() * .4); p.r0 = e.r0 != null ? e.r0 : k.r0; }
    cur.parts.push(p);
  }
  function stepParts(ti) {
    const P = cur.parts, tod = cur.tod || 'd';
    for (const e of cur.def.em || []) {
      if (e.when && e.when.indexOf(tod) < 0) continue;
      const k = KIND[e.t]; e._acc = (e._acc || 0) + (e.rate || k.rate) * (.6 + .8 * Math.random()) / Q;
      while (e._acc >= 1) { e._acc -= 1; spawn(e, k); }
      if (e.sparks && Math.random() < .12 * e.sparks / Q) cur.sparks.push({ x: e.x + (Math.random() - .5) * (e.w || 2), y: e.y + 2, vx: (Math.random() - .5) * .8 + .2, vy: -(1 + Math.random() * 1.2), a: 0, life: Math.round((6 + Math.random() * 8) * Q), c: e.clip });
    }
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i], e = p.e, k = p.k, f = p.a / p.life;
      p.a++; if (p.a >= p.life) { P.splice(i, 1); continue; }
      const rise = (e.rise != null ? e.rise : k.rise) * p.s, wind = e.wind != null ? e.wind : k.wind;
      p.y -= rise * (1 - .45 * f) / Q;
      p.x += (wind * (.4 + 1.3 * f) + Math.sin(p.ph + p.a * .22 / Q) * k.sway * .35) / Q;
    }
    const Wp = cur.wisps;
    for (let i = Wp.length - 1; i >= 0; i--) { if (++Wp[i].a >= Wp[i].life) Wp.splice(i, 1); }
    const SP = cur.sparks;
    for (let i = SP.length - 1; i >= 0; i--) { const q = SP[i]; q.a++; if (q.a >= q.life) { SP.splice(i, 1); continue; } q.x += q.vx / Q; q.y += q.vy / Q; q.vy *= .947; }
  }
  // Schwade: Scheibe, die von r0 auf R anwächst, Licht von links oben (hell | Körper | Schatten); der Rand ist halb
  // durchlässig (Schachbrett), im letzten Drittel dünnt das Bayer-Raster die ganze Schwade aus.
  function drawPuff(p, f, ramp, far) {
    const e = p.e, r = p.r0 + (p.R - p.r0) * Math.pow(Math.min(1, f * 1.5), .7), ri = Math.ceil(r), r2 = r * r + .5, in2 = r > 2.5 ? (r - 1.3) * (r - 1.3) : -1;
    const cx = Math.round(p.x), cy = Math.round(p.y), cl = e.clip, thr = f < .6 ? 0 : Math.min(16, Math.floor((f - .6) / .4 * 17));
    const rp = e.glow && cur.tod === 'n' && f < .07 ? RAMP.glow : ramp, three = rp.length === 3;
    for (let dy = -ri; dy <= ri; dy++) {
      const y = cy + dy; if (y < 0 || y >= H) continue;
      let x0 = 0, n = 0, rc = null;                                      // Läufe gleicher Farbe in einem Zug füllen
      for (let dx = -ri; dx <= ri + 1; dx++) {
        const x = cx + dx, q = dx * dx + dy * dy; let c = null;
        if (dx <= ri && q <= r2 && x >= 0 && x < W && B4[(y & 3) * 4 + (x & 3)] >= thr && !(q > in2 && in2 >= 0 && ((x + y) & 1) && f > .05)
          && !(cl && (x < cl[0] || x > cl[2] || y < cl[1] || y > cl[3])) && !(e.far && !far[y * W + x])) {
          const sh = dx * .8 + dy * 1.1, k = sh < -r * .5 ? 0 : sh < -r * .05 ? 1 : sh < r * .55 ? 2 : 3;
          c = three ? rp[k > 1 ? k - 1 : k] : rp[k];
        }
        if (c !== rc) { if (rc) { g.fillStyle = rc; g.fillRect(x0, y, n, 1); } rc = c; x0 = x; n = 0; }
        n++;
      }
    }
  }
  function drawParts() {
    const tod = cur.tod || 'd', far = cur.far;
    for (const p of cur.parts) {
      const e = p.e, f = p.a / p.life;
      if (e.far && !far) continue;
      const ramp = (RAMP[e.ramp || (e.t === 'steam' && e.in ? 'steamIn' : e.t)] || RAMP.smoke)[tod];
      if (p.R) { drawPuff(p, f, ramp, far); continue; }
      const ci = Math.min(ramp.length - 1, Math.floor(f * 1.15 * ramp.length)), c0 = ramp[ci], c1 = ramp[Math.min(ramp.length - 1, ci + 1)];
      const si = Math.min(p.top, Math.floor(f * 2.6 * (p.top + 1))), sh = SHAPE[si], oy = -(sh.length >> 1);
      // Auflösen: junge Teilchen dicht, danach dünnt das Bayer-Raster sie aus (Dampf und ferner Rauch von Anfang an leicht)
      const wispy = e.t === 'plume', t0 = wispy ? .3 : .45, b0 = wispy ? 2 : 0;
      const thr = f < t0 ? b0 : Math.min(15, Math.floor((f - t0) / (1 - t0) * (15 - b0)) + b0);
      const cx = Math.round(p.x), cy = Math.round(p.y), cl = e.clip;
      for (let r = 0; r < sh.length; r++) {
        const y = cy + oy + r; if (y < 0 || y >= H) continue;
        for (let x = cx + sh[r][0]; x <= cx + sh[r][1]; x++) {
          if (x < 0 || x >= W) continue;
          if (B4[(y & 3) * 4 + (x & 3)] < thr) continue;
          if (cl && (x < cl[0] || x > cl[2] || y < cl[1] || y > cl[3])) continue;
          if (e.far && !far[y * W + x]) continue;
          g.fillStyle = (r === sh.length - 1 && sh.length > 2) || (x === cx + sh[r][1] && sh.length > 3 && r > 0) ? c1 : c0;
          g.fillRect(x, y, 1, 1);
        }
      }
    }
    for (const w of cur.wisps) {
      const e = w.e, k = w.k, f = w.a / w.life, ramp = RAMP[e.ramp || (e.in ? 'steamIn' : 'steam')][tod];
      const rise = (e.rise != null ? e.rise : k.rise) * w.s, wind = e.wind != null ? e.wind : k.wind, off = w.a * rise / Q;
      const life = f < .28 ? f / .28 : 1 - (f - .28) / .72;            // dünnt weich ein und aus
      for (let i = 0; i < w.len; i++) {
        const hh = off + i, y = Math.round(w.y - hh); if (y < 0 || y >= H) continue;
        const v = Math.sin(Math.PI * (i + .5) / w.len) * life;         // Mitte des Fadens am dichtesten
        const x = Math.round(w.x + wind * hh * 2 + w.amp * Math.sin(w.ph + hh * w.fq + w.a * .04 / Q) * Math.min(1, hh / 6));
        const wd = (e.size != null ? e.size : k.size) >= 4 ? 3 : (e.size != null ? e.size : k.size) >= 2 ? 2 : 1, wide = v > .5 ? wd : Math.max(1, wd - 1);
        for (let j = 0; j < wide; j++) {
          const xx = x + j; if (xx < 0 || xx >= W) continue;
          if ((B4[(i & 3) * 4 + ((j + w.len) & 3)] + .5) / 16 > v * 1.25) continue;   // Raster am Faden, nicht am Bildschirm: wandert mit, flimmert nicht
          g.fillStyle = v > .6 ? ramp[0] : ramp[1]; g.fillRect(xx, y, 1, 1);
        }
      }
    }
    for (const q of cur.sparks) {
      const x = Math.round(q.x), y = Math.round(q.y); if (q.c && (x < q.c[0] || x > q.c[2] || y < q.c[1] || y > q.c[3])) continue;
      g.fillStyle = RAMP.spark[Math.min(2, Math.floor(q.a / q.life * 3))]; g.fillRect(x, y, 1, 1);
    }
  }

  // ───────── Kielwasser ─────────
  // Das gemalte Kielwasser ist aus ferry_stern entfernt (darunter liegt ruhige See); der Schaumteppich entsteht hier.
  // Dreieck mit Spitze am Horizont (ax, ay) und Basis am Heck (by, halbe Breite hw). Der Schaum ist ein Rauschmuster in
  // „Wasserkoordinaten“ (u quer, q in Fahrtrichtung, perspektivisch gestaucht), das vom Heck zum Horizont strömt:
  // dichter, brodelnder Teppich am Heck, Löcher mit Wasser (Wirbel), Querkämme, zwei Randkämme, in der Ferne Streifen.
  // WAKE_MASK: je Zeile [y, x0, x1, …] — nur dort ist Wasser (Reling, Pfosten, Fahnenstock, Koffer bleiben frei).
  const WAKE_MASK = [[139,297,305,309,324],
    [140,296,305,309,325],
    [141,294,305,309,327],
    [142,293,305,309,328],
    [143,291,305,309,330],
    [144,290,305,309,331],
    [145,288,305,309,333],
    [146,287,305,309,334],
    [147,285,305,309,336],
    [148,284,305,309,337],
    [151,280,298,300,305,309,332,334,341],
    [152,278,298,300,305,309,332,334,343],
    [153,277,298,300,305,309,332,334,344],
    [154,275,298,300,305,309,332,334,346],
    [155,274,298,300,305,309,332,334,347],
    [156,272,298,300,305,309,332,334,349],
    [157,271,298,300,305,309,332,334,350],
    [158,270,298,300,305,309,332,334,352],
    [159,268,298,300,305,309,332,334,353],
    [160,267,298,300,305,309,332,334,354],
    [162,266,298,300,305,309,332,334,357],
    [163,262,263,266,298,300,305,309,332,334,359],
    [164,261,263,266,298,300,305,309,332,334,360],
    [165,259,263,266,298,300,305,309,332,334,362],
    [166,258,263,266,298,300,305,309,332,334,363],
    [167,256,263,266,298,300,305,309,332,334,365],
    [168,255,263,266,298,300,305,309,332,334,366],
    [169,254,263,266,298,300,305,309,332,334,366],
    [170,252,263,266,298,300,305,309,332,334,366,368,369],
    [171,251,263,266,298,300,305,309,332,334,366,368,369],
    [172,249,263,266,298,300,305,309,332,334,366,368,369],
    [173,248,263,266,298,300,305,309,332,334,366,368,369],
    [174,246,263,266,298,300,305,309,332,334,366,368,369],
    [175,245,263,266,305,308,366,368,369]];
  const hsh = (x, y) => { let n = (x * 374761393 + y * 668265263) | 0; n = (n ^ (n >>> 13)) * 1274126177 | 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  function vnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = hsh(xi, yi), b = hsh(xi + 1, yi), c = hsh(xi, yi + 1), d = hsh(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  function wakeInit(w) { w._q = Math.random() * 50; }
  function wakeStep(w) { w._q += .1 / Q; }
  function wakeDraw(w) {
    const C = RAMP.wake[cur.tod || 'd'], span = w.by - w.ay, flow = w._q;
    for (const row of WAKE_MASK) {
      const y = row[0], t = (y - w.ay) / span; if (t <= 0) continue;                 // t: 0 Horizont … 1 Heck
      const hw = w.aw + (w.hw - w.aw) * t, q = -Math.log(t + .15) * 5 - flow, near = t > .86 ? (t - .86) / .14 : 0;
      for (let i = 1; i < row.length; i += 2) for (let x = row[i]; x <= row[i + 1]; x++) {
        const u = (x - w.ax) / hw, au = Math.abs(u) * (1 + .05 * Math.sin(q * 2.3 + (u > 0 ? 1.7 : 0)));
        if (au > 1.1) continue;
        const v = .62 * vnoise(u * 3.1 + .35 * Math.sin(q * .6), q * 1.05) + .38 * vnoise(u * 8.5 + 31, q * 2.6 + 17);
        // Dichte: Mitte kräftig, zwischen Mitte und Rand eine ruhigere Rinne, Randkamm; mit der Entfernung dünner
        let thr = .24 + .2 * (1 - t) - .2 * near;
        if (au > .9) thr = .34 + .3 * (au - .9) / .2; else if (au > .58) thr += .1 * (1 - t) + .05;
        const crest = Math.sin(q * 4.2 - u * u * 2.4) > .86 && t > .12;               // Querkämme, zum Heck hin gewölbt
        let k = -1;
        if (v > thr + .2 || (crest && v > thr - .06)) k = 0;
        else if (v > thr + .05) k = ((x + y) & 1) ? 1 : 2;
        else if (v > thr) k = 3;
        if (near && k !== 0 && Math.random() < .1 * near) k = 0;                        // Brodeln direkt am Heck
        if (k < 0) continue;
        if (t < .2 && k === 0) k = 1;
        g.fillStyle = C[k]; g.fillRect(x, y, 1, 1);
      }
    }
  }

  // ───────── Brunnen, Strahlen, Wasserfall ─────────
  // arc:   Strahl entlang einer Stützpunktbahn; Striche laufen hinab und werden mit der Fallzeit schneller und länger
  // fall:  senkrechter Strahl (deckt den gemalten vollständig), helle Strähnen laufen hinab
  // wfall: Wasserfall, ganz gezeichnet (die gemalte Säule ist aus dem Bild entfernt): Ränder mit herablaufenden Ausbuchtungen,
  //        schwankende Breite, lebende Oberkante, gelöste Strähnen, abspringende Tropfen, quellender Gischtnebel am Fuß
  // sheet: alle hellen Pixel des Tagesbilds im Kasten mit strömenden Strähnen überzeichnen
  // rings: Ringe auf der Wasserfläche, glit: Glitzern auf Wasserpixeln im Kasten
  function waterInit(wt) {
    wt._t = Math.floor(Math.random() * 40); wt._r = [];
    if (wt.t === 'arc' && !wt._p) {
      const P = []; for (let i = 0; i + 1 < wt.pts.length; i++) { const a = wt.pts[i], b = wt.pts[i + 1]; for (let y = a[1]; y < b[1]; y++) P.push([Math.round(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])), y]); }
      wt._p = P; wt._ph = Math.random() * 5;
    }
  }
  function waterMask(wt, d) {                                            // helle, nicht grüne Pixel = fallendes Wasser
    const b = wt.box, m = [];
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) {
      const v = d[y * W + x], r = v & 255, gg = (v >> 8) & 255, bb = (v >> 16) & 255;
      if (.3 * r + .59 * gg + .11 * bb > 132 && gg - Math.max(r, bb) < 22) m.push(x, y);
    }
    return m;
  }
  function drawWater() {
    const C = RAMP.water[cur.tod || 'd'], d = cur.px;
    for (const wt of cur.def.water) {
      const t = (wt._t += 1 / Q), ti = Math.floor(t);
      if (wt.t === 'arc') {
        const P = wt._p, y0 = P[0][1];
        for (let i = 0; i < P.length; i++) {
          const ta = Math.sqrt(i + 6) * .62 - t * .16 + wt._ph, fr = ta - Math.floor(ta);
          if (fr > .72) continue;
          g.fillStyle = fr < .12 ? C[0] : C[1]; g.fillRect(P[i][0], P[i][1], i > 60 && fr < .4 ? 2 : 1, 1);
        }
      } else if (wt.t === 'fall') {
        for (let y = wt.y0; y <= wt.y1; y++) for (let i = 0; i < wt.w; i++) {
          const x = wt.x + i, edge = wt.w > 2 && (i === 0 || i === wt.w - 1); if (edge && ((y + ti) & 1)) continue;
          const v = hsh(x, Math.floor((y - t * 3) / 5));
          g.fillStyle = v > .62 ? C[0] : v > .3 ? C[1] : C[2]; g.fillRect(x, y, 1, 1);
        }
      } else if (wt.t === 'sheet') {
        if (!cur.day) continue;
        if (!wt._m || wt._for !== cur.name) { wt._m = waterMask(wt, cur.day); wt._for = cur.name; }
        const m = wt._m, C = RAMP.sheet[cur.tod || 'd'];
        for (let i = 0; i < m.length; i += 2) {
          const x = m[i], y = m[i + 1]; let v;
          if (y >= wt.foam) v = vnoise(x * .45 + t * .23, y * .6 - t * .31) * 1.25;                         // Gischt am Fuß brodelt
          else v = .6 * vnoise(x * .8, (y - t * 4) * .09) + .4 * vnoise(x * .33 + 9, (y - t * 5.5) * .045);   // Strähnen stürzen
          g.fillStyle = v > .62 ? C[0] : v > .47 ? C[1] : v > .34 ? C[2] : C[3]; g.fillRect(x, y, 1, 1);
        }
      } else if (wt.t === 'wfall') {
        const C = RAMP.sheet[cur.tod || 'd'], H1 = wt.y1 - wt.y0, shade = (v) => v > .62 ? C[0] : v > .47 ? C[1] : v > .34 ? C[2] : C[3];
        let exl = 0, exr = 0, ecx = 0;
        for (let y = wt.y0 - 1; y <= wt.y1; y++) {
          const k = (y - wt.y0) / H1, s = y - t * 4.2;                                  // s fällt mit dem Wasser
          const cx = wt.x0 + (wt.x1 - wt.x0) * k + 1.5 * Math.sin(s * .045), hw = wt.w0 + (wt.w1 - wt.w0) * k + 1.3 * Math.sin(t * .11 + k * 3);
          const xl = cx - hw - 6 * (vnoise(s * .07, 3.3) - .5) - 3 * (vnoise(s * .21, 7.1) - .5), xr = cx + hw + 6 * (vnoise(s * .07, 11.7) - .5) + 3 * (vnoise(s * .21, 15.2) - .5);
          if (y === wt.y1 - 30) { exl = xl; exr = xr; ecx = cx; }
          for (let x = Math.floor(xl) - 6; x <= Math.ceil(xr) + 6; x++) {
            const din = Math.min(x - xl, xr - x);
            if (y < wt.y0 + 4 * vnoise(x * .35, t * .12) - 1) continue;                  // Oberkante an der Felskante lebt
            let v;
            if (din >= 0) { v = .6 * vnoise(x * .8, s * .09) + .4 * vnoise(x * .33 + 9, (y - t * 5.5) * .045); if (din < 1.5) v -= .16; }
            else { if (k < .06 || vnoise(x * .9 + 40, (y - t * 5) * .06) < .6 - din * .055) continue; v = .42; }   // gelöste Strähnen
            g.fillStyle = shade(v); g.fillRect(x, y, 1, 1);
          }
        }
        // Gischt am Fuß: brodelnder Schaumhügel
        const fy = wt.y1 + 6, frx = wt.w1 + 17;
        for (let y = fy - 9; y <= fy + 8; y++) for (let x = Math.round(wt.x1 - frx); x <= wt.x1 + frx; x++) {
          const e2 = ((x - wt.x1) / frx) ** 2 + ((y - fy) / 8.5) ** 2; if (e2 > 1) continue;
          const v = vnoise(x * .4 + t * .2, y * .55 - t * .3) * 1.3 - e2 * .35; if (v < .3) continue;
          g.fillStyle = shade(v); g.fillRect(x, y, 1, 1);
        }
        // Tropfen: springen am Fuß auf Bögen ab und lösen sich seitlich aus der Säule
        const D = wt._d || (wt._d = []), M = wt._mi || (wt._mi = []);
        for (let n = 0; n < 3; n++) if (Math.random() < 1 / Q) {
          const side = Math.random() < .5 ? -1 : 1;
          if (Math.random() < .6) D.push({ x: wt.x1 + side * (wt.w1 - 4 + Math.random() * 10), y: wt.y1 - Math.random() * 6, vx: side * (.4 + Math.random() * 1.6), vy: -(1.2 + Math.random() * 2.6), a: 0, life: 9 + Math.random() * 9 });
          else { const yy = wt.y0 + 15 + Math.random() * (H1 - 40), kk = (yy - wt.y0) / H1; D.push({ x: wt.x0 + (wt.x1 - wt.x0) * kk + side * (wt.w0 + (wt.w1 - wt.w0) * kk + 2), y: yy, vx: side * (.3 + Math.random() * .7), vy: 1.5 + Math.random() * 1.5, a: 0, life: 7 + Math.random() * 8 }); }
        }
        for (let i = D.length - 1; i >= 0; i--) {
          const q = D[i]; q.a += 1 / Q; if (q.a >= q.life) { D.splice(i, 1); continue; }
          q.vy += .32 / Q; q.x += q.vx / Q; q.y += q.vy / Q;
          g.fillStyle = q.a / q.life > .7 ? C[2] : C[0]; g.fillRect(Math.round(q.x), Math.round(q.y), 1, Math.abs(q.vy) > 2 ? 2 : 1);
        }
        // Gischtnebel: Schwaden, die am Fuß quellen, aufsteigen und über Rasterstufen vergehen (Raster an der Schwade)
        if (Math.random() < .3 / Q) M.push({ x: wt.x1 + (Math.random() - .5) * (wt.w1 * 2 + 40), y: wt.y1 + 2 - Math.random() * 14, r: 4 + Math.random() * 6, vx: (Math.random() - .5) * .25, vy: -(.1 + Math.random() * .22), a: 0, life: 45 + Math.random() * 40 });
        for (let i = M.length - 1; i >= 0; i--) {
          const q = M[i]; q.a += 1 / Q; if (q.a >= q.life) { M.splice(i, 1); continue; }
          q.x += q.vx / Q; q.y += q.vy / Q;
          const f = q.a / q.life, lv = Math.sin(Math.PI * f) * 7.5, r = q.r * (.55 + .6 * f), ri = Math.ceil(r), cx = Math.round(q.x), cy = Math.round(q.y);
          for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) {
            const d2 = dx * dx + dy * dy; if (d2 > r * r) continue;
            if (B4[(dy & 3) * 4 + (dx & 3)] >= lv * (1 - .5 * d2 / (r * r))) continue;
            g.fillStyle = dx + dy < -r * .3 ? C[1] : C[2]; g.fillRect(cx + dx, cy + dy, 1, 1);
          }
        }
      } else if (wt.t === 'rings') {
        wt._a = (wt._a || 0) + 1 / Q; if (wt._a >= (wt.every || 5)) wt._a = 0, wt._r.push({ a: 0, o: (Math.random() - .5) * wt.rx * .3 });
        for (let i = wt._r.length - 1; i >= 0; i--) {
          const q = wt._r[i]; q.a += .45 / Q; if (q.a > wt.rx) { wt._r.splice(i, 1); continue; }
          const rx = q.a, ry = Math.max(1, rx * .3), n = Math.ceil(rx * 5), old = q.a > wt.rx * .55;
          g.fillStyle = old ? C[2] : C[1];
          for (let k = 0; k < n; k++) {
            const an = k / n * 6.2832, x = Math.round(wt.x + q.o + Math.cos(an) * rx), y = Math.round(wt.y + Math.sin(an) * ry);
            if (old && ((x + y) & 1)) continue;
            g.fillRect(x, y, 1, 1);
          }
        }
        g.fillStyle = C[0]; for (let k = 0; k < 3; k++) g.fillRect(Math.round(wt.x + (Math.random() - .5) * 5), wt.y - 1 - Math.floor(Math.random() * 3), 1, 1);   // Spritzer
      } else if (wt.t === 'glit' && d) {
        const b = wt.box; g.fillStyle = C[0];
        for (let k = 0; k < Math.ceil(wt.n * 1.6); k++) {
          const x = b[0] + Math.floor(Math.random() * (b[2] - b[0] + 1)), y = b[1] + Math.floor(Math.random() * (b[3] - b[1] + 1)), v = d[y * W + x], r = v & 255, gg = (v >> 8) & 255, bb = (v >> 16) & 255;
          if (Math.max(gg, bb) > r + 28) g.fillRect(x, y, k & 1 ? 2 : 1, 1);
        }
      }
    }
  }

  // ───────── Takt ─────────
  function frame() {
    if (!cur || !g) return;
    const d = cur.def, anim = d.em || d.wake || d.water;
    if (anim) { stepParts(); if (d.wake) d.wake.forEach(wakeStep); }
    else { const k = gameMinutes() + '|' + (d.clocks.some(c => c.sec) ? Math.floor(Date.now() / 1000) : 0); if (k === cur.key) return; cur.key = k; }
    g.clearRect(0, 0, W, H);
    if (d.wake) d.wake.forEach(w => wakeDraw(w));
    if (d.water) drawWater();
    if (d.clocks) drawClocks();
    if (d.em) drawParts();
  }
  function stop() { if (timer) { clearInterval(timer); timer = 0; } }
  function start() { if (!timer && cur) timer = setInterval(frame, TICK); }
  function ensureCanvas() {
    if (cv && cv.parentNode === conv) return;
    cv = document.createElement('canvas'); cv.id = 'convAnim'; cv.width = W; cv.height = H;
    cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;pointer-events:none;image-rendering:pixelated';
    g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    conv.insertBefore(cv, conv.firstChild);
  }
  function sync() {
    const m = /assets\/bg\/([a-z0-9_]+)\.png/.exec(conv.style.backgroundImage || ''), file = m && !conv.hidden ? m[1] : null;
    const name = file && file.replace(/_nomoon$/, '').replace(/_(dusk|night)$/, ''), def = name && BG[name];   // _nomoon: mondlose Nachtfassung (O-190)
    if (!def || document.hidden) {
      stop(); if (cv) cv.style.display = 'none';
      if (!def) cur = null;
      return;
    }
    ensureCanvas();
    if (!cur || cur.file !== file) {
      const tod = /_night(_nomoon)?$/.test(file) ? 'n' : /_dusk$/.test(file) ? 'k' : def.tod || 'd';
      const c = cur = { name, file, tod, def, px: null, far: null, parts: [], wisps: [], sparks: [], key: '' };
      g.clearRect(0, 0, W, H);
      (def.em || []).forEach(e => { e._acc = 0; });
      (def.wake || []).forEach(wakeInit); (def.water || []).forEach(waterInit);
      if (def.em) { const n = Math.min(900, Math.max(130, ...def.em.map(e => (e.life || KIND[e.t].life) * 1.25))); for (let i = 0; i < n * Q; i++) stepParts(); }   // eingeschwungen beginnen, nicht mit leerem Himmel
      if (def.clocks || def.water) loadPixels(file, (d) => { if (cur === c && d) { c.px = d; c.key = ''; frame(); } });
      if ((def.em || []).some(e => e.far) || (def.water || []).some(w => w.t === 'sheet')) loadPixels(name, (d) => { if (cur === c && d) { c.day = d; c.far = farMask(d); frame(); } });
    }
    cv.style.display = '';
    start(); frame();
  }
  function init() {
    conv = document.getElementById('conv'); if (!conv) return;
    new MutationObserver(sync).observe(conv, { attributes: true, attributeFilter: ['style', 'hidden'] });
    document.addEventListener('visibilitychange', sync);
    sync();
  }
  window.ppBgAnim = { BG, sync, state: () => cur, running: () => !!timer, frame, hold: stop };   // für Prüfungen in der Konsole
  if (document.getElementById('conv')) init(); else document.addEventListener('DOMContentLoaded', init);
})();
