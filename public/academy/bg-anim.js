// Belebte Gesprächshintergründe: tickende Uhren (Zifferblatt zeigt die Spielzeit), Rauch und Dampf, Kielwasser der Fähre.
//
// EINE Leinwand in Bildauflösung (640×360, ein Bildpixel = eine Zelle) liegt als erstes Kind in #conv, also genau über dem
// gemalten Hintergrund und unter Abendraster (convTint), Wetter (convWeather), Verlauf (#conv::after) und Figuren (#cactors).
// Sie wird wie das Bild skaliert (object-fit: cover ≙ background: center/cover; image-rendering: pixelated, keine Glättung).
// Das Skript hängt sich nur über einen MutationObserver an #conv (style → gezeigte Bilddatei, hidden → Gespräch sichtbar);
// _tail.html ruft nichts auf. Auf der Karte (conv versteckt) und bei Bildern ohne Eintrag in BG steht der Takt still.
//
// Grafik (CLAUDE.md): Pixelart im Raster des Bildes, Bewegung in ganzen Pixeln, ruhiger Takt (8 Bilder/s), kein Alpha —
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
//   wake:   { ax, ay, by, hw, aw, occ, foam: [Kasten], sea: [Kasten] }   Kielwasser-Dreieck: Spitze am Horizont, Basis am Heck
//   tod:    'n' | 'k'   Bild ist von Haus aus Nacht/Abend (keine Fassungen)
(function () {
  'use strict';
  const W = 640, H = 360, TICK = 125;
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // Farbrampen (jung → alt) je Art und Tageszeit d/k/n; alles Palettenfarben
  const RAMP = {
    smoke: { d: ['#929292', '#b9b9b9', '#e6e6e6'], k: ['#7e7d9b', '#c5b7a0', '#f0bfbc'], n: ['#59606e', '#3e3e51', '#282834'] },
    steam: { d: ['#ffffff', '#e5f5fa', '#d2d2db'], k: ['#fff8e8', '#f7e0b5', '#ebdcc1'], n: ['#b4cff8', '#9ba3ca', '#7e7d9b'] },
    steamIn: { d: ['#fff8e8', '#ebdcc1', '#e2d8cb'], k: ['#fff8e8', '#f7e0b5', '#ebdcc1'], n: ['#ebdcc1', '#ccb799', '#a89370'] },
    hearth: { d: ['#886c44', '#6b4a2a', '#4a2a10'], k: ['#886c44', '#6b4a2a', '#4a2a10'], n: ['#886c44', '#6b4a2a', '#4a2a10'] },
    plume: { d: ['#e5f5fa', '#b3d8f9', '#7bbeea'], k: ['#f0bfbc', '#c5b7a0', '#7e7d9b'], n: ['#405f8c', '#2b457e', '#223962'] },
    fire: { d: ['#535353', '#7f7f7f', '#a8a8a8'], k: ['#886c44', '#535353', '#3e3e51'], n: ['#886c44', '#535353', '#3e3e51', '#282834'] },
    spark: ['#fbe181', '#f9ac20', '#ee6428']
  };
  const RED = '#c0141c';
  // Voreinstellungen je Art: rate (Teilchen je Takt), rise/wind (Pixel je Takt), life (Takte), size (größte Form 0–5)
  const KIND = {
    smoke: { rate: .22, rise: .42, wind: .16, life: 64, size: 4, sway: .25 },
    steam: { rate: .09, rise: .5, wind: .03, life: 40, size: 2, sway: .7 },
    plume: { rate: .22, rise: .11, wind: .1, life: 120, size: 3, sway: .1 },
    fire: { rate: .3, rise: .55, wind: .1, life: 56, size: 4, sway: .3 }
  };
  const vol = (x, y, o) => Object.assign({ t: 'plume', x, y, far: 1 }, o || {});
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
      em: [vol(465, 38)] },
    infirmary: { clocks: [{ x: 272, y: 68, m: 4, h: 2, hub: RED, col: ['#222222', '#141414', '#141414'] }] },
    infirmary_ward: { clocks: [{ x: 328, y: 92, m: 4, h: 2, hub: RED, col: ['#1a1a2e', '#12101f', '#1a1a2e'] }] },
    keeper_cottage: { clocks: [{ x: 392, y: 103, m: 7, h: 4, hub: RED, col: ['#12101f', '#222222', '#222222'] }],
      em: [{ t: 'steam', x: 410, y: 172, in: 1, rate: .1, size: 1 }] },
    quad: { clocks: [{ x: 301, y: 77, m: 13, h: 8, wh: 2, sec: 14, secCol: '#784437', col: ['#282834', '#282834', '#535353'] }],
      em: [vol(472, 45)] },
    rare_common_room: { clocks: [{ x: 208, y: 96, m: 5, h: 3, hub: RED, col: ['#282834', '#222222', '#282834'] }] },
    rare_lobby: { clocks: [{ x: 388, y: 88, m: 5, h: 3, hub: RED, col: ['#222222', '#141414', '#222222'] }] },
    rare_room: { clocks: [{ x: 352, y: 105, m: 4, h: 2, col: ['#14285a', '#1a0a3a', '#4e77ca'] }] },
    rooftop_garden: { clocks: [{ x: 365, y: 96, m: 4, h: 2, col: ['#393123', '#222222', '#c5b7a0'] }] },
    pawn_shop: { clocks: [{ x: 236, y: 107, m: 3, h: 2, col: ['#141414'], occ: [[235, 100, 235, 114]] }] },
    // ── Fähre ──
    ferry_dock: { em: [vol(518, 41), { t: 'smoke', x: 14, y: 17, w: 18, far: 1, wind: .45, rise: .1, rate: .3, life: 90, size: 5 }] },
    ferry_deck: { em: [vol(524, 85)] },
    ferry_bridge: { em: [vol(525, 88, { size: 4, rate: .28 })] },
    ferry_lounge: { em: [{ t: 'steam', x: 490, y: 116, in: 1, rate: .08, life: 30, size: 1 }] },
    ferry_stern: { wake: [{ ax: 310.5, ay: 138, by: 174, hw: 60, aw: 4,
      occ: [[200, 149, 420, 150], [200, 161, 420, 162], [266, 149, 266, 176], [367, 149, 367, 176], [307, 100, 308, 168]],
      foam: [288, 164, 300, 169], sea: [330, 141, 400, 147] }] },
    // ── Vulkan in der Ferne, Schornsteine ──
    duel_terraces: { em: [vol(232, 15)] },
    fish_market: { em: [vol(345, 56)] },
    harbor: { em: [vol(497, 21)] },
    orchard: { em: [vol(87, 25)] },
    rare_hall_green: { em: [vol(193, 38, { size: 4 })] },
    trial_domes_plaza: { em: [vol(124, 37)] },
    workshops_green: { em: [vol(473, 36), { t: 'smoke', x: 574, y: 45, w: 3, far: 1, rate: .16, size: 3 }] },
    campus_south_walk: { em: [{ t: 'smoke', x: 117, y: 28, w: 2, far: 1, rate: .14, rise: .3, size: 3 }] },
    lighthouse: { em: [{ t: 'smoke', x: 507, y: 157, far: 1, rate: .1, rise: .22, wind: .12, life: 50, size: 2 }] },
    // ── Küchen, Kessel, Töpfe ──
    commons_kitchen: { em: [{ t: 'steam', x: 216, y: 148, w: 6, in: 1, life: 46 }, { t: 'steam', x: 472, y: 176, w: 8, in: 1 }] },
    chuck_workshop: { em: [{ t: 'steam', x: 552, y: 126, in: 1, rate: .1, wind: -.05, size: 1, life: 32 }] },
    cafe: { em: [{ t: 'steam', x: 262, y: 139, in: 1, rate: .07, life: 26, size: 1 }] },
    // ── Feuer ──
    inn: { em: [{ t: 'fire', x: 368, y: 192, w: 6, rate: .22, rise: .4, wind: 0, life: 40, size: 2, clip: [338, 170, 398, 200], sparks: 1, ramp: 'hearth' }] },
    night_market: { tod: 'n', em: [{ t: 'fire', x: 411, y: 175, w: 3, rate: .2, rise: .4, wind: .08, life: 46, size: 2, sparks: 1, ramp: 'hearth' }] },
    bonfire_pit: { em: [{ t: 'fire', x: 345, y: 214, w: 8, when: 'n', rate: .4, rise: .6, wind: .14, life: 70, size: 5, sparks: 2 }] },
    campsite: { em: [{ t: 'fire', x: 265, y: 222, w: 4, when: 'n', rate: .26, rise: .45, wind: .12, life: 56, size: 3, sparks: 1 }] },
    // ── Heiße Quellen, Bad, Kratersee, Wasserfall ──
    hot_springs: { em: [
      { t: 'steam', x: 88, y: 262, w: 150, h: 14, rate: .14, life: 44, size: 4, rise: .5 },
      { t: 'steam', x: 205, y: 236, w: 130, h: 10, rate: .12, life: 40, size: 3, rise: .42 },
      { t: 'steam', x: 320, y: 211, w: 110, h: 7, rate: .1, life: 36, size: 2, rise: .34 },
      { t: 'steam', x: 425, y: 192, w: 80, h: 5, rate: .08, life: 32, size: 1, rise: .26 }] },
    spa: { em: [
      { t: 'steam', x: 150, y: 262, w: 200, h: 80, in: 1, rate: .2, life: 44, size: 4, rise: .45 },
      { t: 'steam', x: 506, y: 178, w: 30, h: 3, in: 1, rate: .06, life: 30 },
      { t: 'steam', x: 560, y: 188, w: 40, h: 4, in: 1, rate: .07, life: 32 },
      { t: 'steam', x: 622, y: 226, w: 30, h: 5, in: 1, rate: .07, life: 36, size: 3 }] },
    volcano_rim: { em: [
      { t: 'steam', x: 322, y: 212, w: 100, h: 9, rate: .14, life: 40, size: 3, rise: .4, wind: .04 },
      { t: 'smoke', x: 295, y: 206, w: 3, rate: .16, rise: .34, wind: .06, life: 70, size: 3 },
      { t: 'smoke', x: 356, y: 207, w: 3, rate: .14, rise: .3, wind: .06, life: 64, size: 3 }] }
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
  const hex = (v) => '#' + ((v & 255) << 16 | (v & 0xff00) | (v >> 16) & 255).toString(16).padStart(6, '0');
  function boxColors(d, b, n) {
    const h = new Map();
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) { const v = d[y * W + x]; h.set(v, (h.get(v) || 0) + 1); }
    return [...h.entries()].sort((a, c) => c[1] - a[1]).slice(0, n).map(e => e[0]);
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
      a: 0, life: Math.round((e.life || k.life) * (.8 + Math.random() * .4)), len: 5 + sz * 3 + Math.floor(Math.random() * (3 + sz * 2)),
      amp: .8 + sz * .5 + Math.random() * .8, ph: Math.random() * 6.28, fq: .22 + Math.random() * .12, s: .8 + Math.random() * .4 });
  }
  function spawn(e, k) {
    if (e.t === 'steam') { spawnWisp(e, k); return; }
    const p = { e, k, x: e.x + ((e.w || 0) ? (Math.random() - .5) * e.w : 0), y: e.y + ((e.h || 0) ? (Math.random() - .5) * e.h : 0),
      a: 0, life: Math.round((e.life || k.life) * (.75 + Math.random() * .5)), ph: Math.random() * 6.28, s: .7 + Math.random() * .6,
      top: Math.random() < .6 ? (e.size != null ? e.size : k.size) : Math.max(0, (e.size != null ? e.size : k.size) - 1) };
    cur.parts.push(p);
  }
  function stepParts(ti) {
    const P = cur.parts, tod = cur.tod || 'd';
    for (const e of cur.def.em || []) {
      if (e.when && e.when.indexOf(tod) < 0) continue;
      const k = KIND[e.t]; e._acc = (e._acc || 0) + (e.rate || k.rate) * (.6 + .8 * Math.random());
      while (e._acc >= 1) { e._acc -= 1; spawn(e, k); }
      if (e.sparks && Math.random() < .12 * e.sparks) cur.sparks.push({ x: e.x + (Math.random() - .5) * (e.w || 2), y: e.y + 2, vx: (Math.random() - .5) * .8 + .2, vy: -(1 + Math.random() * 1.2), a: 0, life: 6 + Math.floor(Math.random() * 8), c: e.clip });
    }
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i], e = p.e, k = p.k, f = p.a / p.life;
      p.a++; if (p.a >= p.life) { P.splice(i, 1); continue; }
      const rise = (e.rise != null ? e.rise : k.rise) * p.s, wind = e.wind != null ? e.wind : k.wind;
      p.y -= rise * (1 - .45 * f);
      p.x += wind * (.4 + 1.3 * f) + Math.sin(p.ph + p.a * .22) * k.sway * .35;
    }
    const Wp = cur.wisps;
    for (let i = Wp.length - 1; i >= 0; i--) { if (++Wp[i].a >= Wp[i].life) Wp.splice(i, 1); }
    const Q = cur.sparks;
    for (let i = Q.length - 1; i >= 0; i--) { const q = Q[i]; q.a++; if (q.a >= q.life) { Q.splice(i, 1); continue; } q.x += q.vx; q.y += q.vy; q.vy *= .9; }
  }
  function drawParts() {
    const tod = cur.tod || 'd', far = cur.far;
    for (const p of cur.parts) {
      const e = p.e, f = p.a / p.life;
      if (e.far && !far) continue;
      const ramp = (RAMP[e.ramp || (e.t === 'steam' && e.in ? 'steamIn' : e.t)] || RAMP.smoke)[tod];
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
      const rise = (e.rise != null ? e.rise : k.rise) * w.s, wind = e.wind != null ? e.wind : k.wind, off = w.a * rise;
      const life = f < .15 ? f / .15 : 1 - (f - .15) / .85;            // erscheint rasch, vergeht langsam
      for (let i = 0; i < w.len; i++) {
        const hh = off + i, y = Math.round(w.y - hh); if (y < 0 || y >= H) continue;
        const v = Math.sin(Math.PI * (i + .5) / w.len) * life;         // Mitte des Fadens am dichtesten
        const x = Math.round(w.x + wind * hh * 2 + w.amp * Math.sin(w.ph + hh * w.fq + w.a * .04) * Math.min(1, hh / 6));
        const wide = v > .75 && w.len > 9 ? 2 : 1;
        for (let j = 0; j < wide; j++) {
          const xx = x + j; if (xx < 0 || xx >= W) continue;
          if ((B4[(y & 3) * 4 + (xx & 3)] + .5) / 16 > v * 1.25) continue;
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
  // Dreieck mit Spitze am Horizont (ax, ay) und Basis am Heck (by, halbe Breite hw). t = 0 am Heck … 1 an der Spitze.
  // Wellentäler (Wasserfarbe) wandern als kurze Striche vom Heck zum Horizont und werden dabei kürzer und langsamer
  // (Perspektive); an den Rändern treiben Schaumkämme nach außen; direkt am Heck brodelt es.
  function wakeInit(w) {
    w._tr = []; w._fo = [];
    for (let i = 0; i < 26; i++) w._tr.push({ t: Math.random(), u: (Math.random() * 2 - 1) * .86, l: .6 + Math.random() * .8, c: Math.floor(Math.random() * 2) });
    for (let i = 0; i < 16; i++) w._fo.push({ t: Math.random(), s: Math.random() < .5 ? -1 : 1, o: Math.random() * .3, l: .6 + Math.random() * .8 });
  }
  function wakeStep(w) {
    for (const s of w._tr) { s.t += .02 * (1 - s.t) + .003; if (s.t > .93) { s.t = 0; s.u = (Math.random() * 2 - 1) * .86; s.l = .6 + Math.random() * .8; s.c = Math.floor(Math.random() * 2); } }
    for (const s of w._fo) { s.t += .016 * (1 - s.t) + .003; s.o += .006; if (s.t > .9 || s.o > .42) { s.t = Math.random() * .2; s.o = 0; s.s = Math.random() < .5 ? -1 : 1; s.l = .6 + Math.random() * .8; } }
  }
  function wakeDraw(w, d) {
    if (!w._ok || w._for !== cur.file) {
      w._for = cur.file; w._foam = boxColors(d, w.foam, 2); w._sea = boxColors(d, w.sea, 2);
      w._ok = new Set(boxColors(d, w.foam, 5).concat(boxColors(d, w.sea, 6)));
      w._fc = w._foam.map(hex); w._sc = w._sea.map(hex);
    }
    const put = (x, y, col) => {
      if (x < 0 || x >= W || y < w.ay || y > w.by || !w._ok.has(d[y * W + x])) return;
      for (const o of w.occ) if (x >= o[0] && x <= o[2] && y >= o[1] && y <= o[3]) return;
      g.fillStyle = col; g.fillRect(x, y, 1, 1);
    };
    const half = (t) => w.hw * (1 - t) + w.aw * t;
    for (const s of w._tr) {
      const y = Math.round(w.by - s.t * (w.by - w.ay)), hw = half(s.t), x = Math.round(w.ax + s.u * hw), len = Math.max(1, Math.round(s.l * (1 - s.t) * 7));
      if (s.t < .04) continue;
      for (let i = 0; i < len; i++) put(x + i, y, w._sc[s.c % w._sc.length]);
      if (len > 3) for (let i = 1; i < len - 1; i++) put(x + i + 1, y + 1, w._sc[0]);
    }
    for (const s of w._fo) {
      const y = Math.round(w.by - s.t * (w.by - w.ay)), hw = half(s.t), x = Math.round(w.ax + s.s * hw * (1 + s.o)), len = Math.max(1, Math.round(s.l * (1 - s.t) * 6));
      const thin = s.o > .28;   // weit draußen: nur noch jedes zweite Pixel
      for (let i = 0; i < len; i++) { const xx = x + (s.s > 0 ? i : -i); if (thin && ((xx + y) & 1)) continue; put(xx, y, w._fc[0]); }
    }
    // Brodeln am Heck: wechselnde Wasserpixel in den untersten Zeilen
    for (let i = 0; i < 14; i++) { const x = Math.round(w.ax + (Math.random() * 2 - 1) * w.hw * .8), y = w.by - Math.floor(Math.random() * 4); put(x, y, w._sc[i & 1 ? 0 : w._sc.length - 1]); put(x + 1, y, w._sc[0]); }
  }

  // ───────── Takt ─────────
  function frame() {
    if (!cur || !g) return;
    const d = cur.def, anim = d.em || d.wake;
    if (anim) { stepParts(); if (d.wake) d.wake.forEach(wakeStep); }
    else { const k = gameMinutes() + '|' + (d.clocks.some(c => c.sec) ? Math.floor(Date.now() / 1000) : 0); if (k === cur.key) return; cur.key = k; }
    g.clearRect(0, 0, W, H);
    if (d.wake && cur.px) d.wake.forEach(w => wakeDraw(w, cur.px));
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
    const name = file && file.replace(/_(dusk|night)$/, ''), def = name && BG[name];
    if (!def || document.hidden) {
      stop(); if (cv) cv.style.display = 'none';
      if (!def) cur = null;
      return;
    }
    ensureCanvas();
    if (!cur || cur.file !== file) {
      const tod = /_night$/.test(file) ? 'n' : /_dusk$/.test(file) ? 'k' : def.tod || 'd';
      const c = cur = { name, file, tod, def, px: null, far: null, parts: [], wisps: [], sparks: [], key: '' };
      g.clearRect(0, 0, W, H);
      (def.em || []).forEach(e => { e._acc = 0; });
      (def.wake || []).forEach(wakeInit);
      if (def.em) for (let i = 0; i < 130; i++) stepParts();          // eingeschwungen beginnen, nicht mit leerem Himmel
      if (def.clocks || def.wake) loadPixels(file, (d) => { if (cur === c && d) { c.px = d; c.key = ''; frame(); } });
      if ((def.em || []).some(e => e.far)) loadPixels(name, (d) => { if (cur === c && d) { c.far = farMask(d); frame(); } });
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
  window.ppBgAnim = { BG, sync, state: () => cur, running: () => !!timer, frame };   // für Prüfungen in der Konsole
  if (document.getElementById('conv')) init(); else document.addEventListener('DOMContentLoaded', init);
})();
