// Wetter auf Caldera Key: ein geschlossener Baustein (Plan je Tag, Darstellung auf Karte und hinter Gesprächen, Klänge,
// Kopfleiste, Abfragen für Szenen). Läuft nach _tail.html und topbar-ui.js (nutzt S, W, STORY, CMAP, view, busy, curBg,
// bgMapId, bgPainted, PA_BG_, mapPhase, mutate, sfx, audioOn, audioUnlocked, renderTop, cmpFmtTime, $).
//
// Plan: je Tag 24 Stunden mit clear | cloudy | rain | storm | fog, aus einem Spielstand-Samen (S.vars.wx_seed) und dem Tag
// gewürfelt, also für jeden Spielstand fest und beim Neuladen gleich. Tropisch: meist sonnig, Schauer am Nachmittag,
// Gewitter am Abend, Nebel am frühen Morgen. Tage 1 und 2 sind immer sonnig (so steht es in der Geschichte); zu jedem
// Ereignis mit festem Tag (W.events, Kalender) und in den Fenstern von DRY ist es ab einer Stunde vorher trocken und klar.
//
// Übernatürlich: Schnee ('snow') und Hagel ('hail') würfelt der Plan nie. Szenen lösen sie aus: STORY.weather.force(s, 'snow', von, bis)
// (Minuten des laufenden Tages; bis > 1440 reicht in die Nacht; auch andere Typen lassen sich so erzwingen), .unforce(s) hebt alles auf.
// Gespeichert in s.vars.wx_force = [[absVon, absBis, Typ], …] (abs = Tag·1440 + Minute). Die Vorhersage kennt es nicht.
// Gebucht (natürliches Wetter, das eine Szene Tage vorher festlegt, z. B. der Sturm in Baylees Quest 71-q-baylee.js):
// STORY.weather.book(s, Tag, vonStunde, bisStunde, Typ) schreibt die Stunden [von, bis) dieses Tages in den Plan, nach dem Würfeln und
// vor den trockenen Fenstern (ein Termin mit festem Tag gewinnt also weiter); Vorhersage, Kopfleiste und wake() kennen es.
// .unbook(s, Tag) nimmt alle Buchungen des Tages zurück. Gespeichert in s.vars.wx_book = [[Tag, von, bis, Typ], …].
// Szenen: STORY.weather.now(s) → 'clear' | 'cloudy' | 'rain' | 'storm' | 'fog' | 'snow' | 'hail'; .is(s, 'rain', …); .wet(s);
// .supernatural(s); .at(day, minutes); .plan(day) (24 Stunden, ohne Erzwungenes); .forecast(s) (Text); .wake(s) (Satz beim Aufwachen oder null).
// Immer mit typeof-Schutz abfragen.
//
// Grafik (CLAUDE.md): Pixelart in der Pixelgröße der Karte (ein Kartenpixel = ein Heldenpixel) bzw. eines Hintergrund-
// Bildpixels hinter Gesprächen; Farben nur aus der Palette; Abdunkeln und Nebel als 4×4-Bayer-Raster statt Alpha;
// Bewegung in ganzen Pixeln im 30-Bilder-Takt; Blitz als hartes Raster-Aufblitzen (zwei Stufen). Drinnen kein Wetter.
// Klang: Regen als Schleife (draußen weather_rain, drinnen gedämpft weather_rain_inside), Donner nach jedem Blitz mit
// Verzögerung, Hagel (weather_hail / _inside), Schnee als leiser Wind mit fernem Klirren (weather_snow, nur draußen: Schnee
// hört man drinnen nicht). Wolken und Nebel bleiben bewusst stumm (still stehendes Wetter, keine Bewegung, die einen Ton bräuchte).
// Der Schnee bleibt nicht liegen: er vergeht, sobald er den Boden berührt (übernatürlich; keine Schneedecke zu zeichnen).
(function () {
  'use strict';
  if (typeof STORY === 'undefined') return;
  const TYPES = ['clear', 'cloudy', 'rain', 'storm', 'fog', 'snow', 'hail'];
  const WET = { rain: 1, storm: 1 }, SUPER = { snow: 1, hail: 1 };
  const SND = location.pathname.indexOf('/academy') >= 0 ? '/sounds/' : 'sounds/';
  const hm = (t) => { const m = /^(\d+):(\d+)$/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const mod = (a, n) => ((a % n) + n) % n;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hash(n) { n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); n = Math.imul(n ^ (n >>> 16), 0x45d9f3b); return (n ^ (n >>> 16)) >>> 0; }

  // ───────── Plan ─────────
  const CLEAR_DAYS = new Set([1, 2]);
  // Trockene Fenster ohne eigenes Ereignis in W.events: [Tag, von, bis] (Minuten; bis > 1440 reicht in die Nacht)
  const DRY = [
    [5, 17 * 60, 1440],            // Lagerfeuer an der Bucht
    [6, 8 * 60, 1440],             // erster Stadt-Samstag, Nachtmarkt
    [7, 13 * 60, 19 * 60],         // Strandtag
    [12, 19 * 60, 1440], [13, 0, 12 * 60],   // First Friday, Nachtbaden, der Morgen danach
    [18, 18 * 60, 1440],           // Sternwarte offen
    [24, 18 * 60, 1440], [25, 0, 6 * 60],    // Sternennacht
    [25, 18 * 60, 1440]            // Nacht an der Tür
  ];
  // Festes Wetter der Geschichte: [Tag, von, bis, Typ] (Minuten). Gewinnt gegen die trockenen Fenster (der Termin IST das Wetter),
  // Vorhersage und wake() kennen es stundenweise. Von einer Szene Erzwungenes geht vor.
  const STORY_WX = [
    [23, 18 * 60 + 40, 20 * 60 + 55, 'storm'], [23, 20 * 60 + 55, 21 * 60, 'cloudy']   // die Bö (umb_storm, 58-arc1-inside.js)
  ];
  const storyAt = (abs) => { for (const [d, a, b, ty] of STORY_WX) if (abs >= d * 1440 + a && abs < d * 1440 + b) return [d * 1440 + a, d * 1440 + b, ty]; return null; };
  function dryWindows(day) {
    const out = DRY.filter(w => w[0] === day).map(w => [w[1], w[2]]);
    try {
      for (const e of (W.events || [])) {
        const d = typeof e.day === 'function' ? (S ? e.day(S) : null) : e.day;
        if (d !== day) continue;
        const a = typeof e.from === 'string' ? hm(e.from) : null; if (a == null) continue;
        const b = typeof e.to === 'string' ? hm(e.to) : a + 120;
        out.push([a, b]);
      }
      for (const x of (window.ppDates || [])) {
        const d = typeof x.day === 'function' ? (S ? x.day(S) : null) : x.day;
        const a = hm(typeof x.at === 'function' ? (S ? x.at(S) : null) : x.at);
        if (d === day && a != null) out.push([a, a + 240]);
      }
    } catch (e) {}
    return out;
  }
  const seedOf = () => (S && S.vars && S.vars.wx_seed) || 1;
  const booked = (day) => ((S && S.vars && Array.isArray(S.vars.wx_book)) ? S.vars.wx_book : []).filter(w => w[0] === day && TYPES.indexOf(w[3]) >= 0);
  function book(s, day, from, to, type) {
    s = s || S; if (!s || TYPES.indexOf(type) < 0 || !(day > 0)) return;
    s.vars = s.vars || {}; const cur = Array.isArray(s.vars.wx_book) ? s.vars.wx_book : [];
    s.vars.wx_book = cur.filter(w => w[0] >= s.day - 1).concat([[day, from | 0, to | 0, type]]);
  }
  function unbook(s, day) { s = s || S; if (s && s.vars && Array.isArray(s.vars.wx_book)) s.vars.wx_book = s.vars.wx_book.filter(w => w[0] !== day); }
  const cache = new Map();
  function plan(day) {
    const seed = seedOf(), win = dryWindows(day), bk = booked(day);
    const key = seed + '|' + day + '|' + win.map(w => w.join('-')).join(',') + '|' + bk.map(w => w.join('-')).join(',');
    let p = cache.get(key); if (p) return p;
    p = new Array(24).fill('clear');
    if (!CLEAR_DAYS.has(day) && day > 0) {
      const r = rng(seed * 1000003 + day * 7919), roll = r(), set = (a, b, t) => { for (let h = Math.max(0, a); h < Math.min(24, b); h++) p[h] = t; };
      if (roll < 0.36) { if (r() < 0.35) set(13, 16, 'cloudy'); }                                     // sonnig, höchstens ein paar Wolken
      else if (roll < 0.53) { set(8 + Math.floor(r() * 3), 19 + Math.floor(r() * 3), 'cloudy'); }      // bedeckt
      else if (roll < 0.75) {                                                                         // Schauer am Nachmittag
        const a = 13 + Math.floor(r() * 4), n = 1 + Math.floor(r() * 2);
        set(a - 1, a + n + 1, 'cloudy'); set(a, a + n, 'rain');
      } else if (roll < 0.88) {                                                                       // Regentag
        const a = 6 + Math.floor(r() * 5), n = 5 + Math.floor(r() * 5);
        set(4, 22, 'cloudy'); set(a, a + n, 'rain');
      } else {                                                                                        // Gewitter am Abend
        const a = 17 + Math.floor(r() * 3), n = 2 + Math.floor(r() * 2);
        set(12, 24, 'cloudy'); set(a, a + n, 'storm'); set(a + n, a + n + 1, 'rain');
      }
      if (r() < 0.22 && p[6] !== 'rain' && p[6] !== 'storm') set(4, 7 + Math.floor(r() * 3), 'fog');  // Morgennebel
    }
    for (const [, a, b, ty] of bk) for (let h = Math.max(0, a); h < Math.min(24, b); h++) p[h] = ty;
    for (const [a, b] of win) for (let h = Math.floor(Math.max(0, a - 60) / 60); h <= Math.floor(Math.min(1439, b) / 60); h++) p[h] = 'clear';
    for (const [d, a, b, ty] of STORY_WX) if (d === day) for (let h = Math.ceil(a / 60); h < Math.ceil(b / 60) && h < 24; h++) p[h] = ty;
    if (cache.size > 64) cache.clear();
    cache.set(key, p); return p;
  }
  function split(day, minutes) { const d = day + Math.floor(minutes / 1440); return [d, mod(minutes, 1440)]; }
  // Erzwungenes Wetter (übernatürlich oder von einer Szene gesetzt)
  const forced = (s) => (s && s.vars && Array.isArray(s.vars.wx_force) ? s.vars.wx_force : []);
  function forcedAt(s, abs) { for (const f of forced(s)) if (abs >= f[0] && abs < f[1]) return f; return storyAt(abs); }
  function force(s, type, from, to) {
    s = s || S; if (!s || TYPES.indexOf(type) < 0) return;
    const base = s.day * 1440, a = from == null ? s.minutes : from, b = to == null ? a + 120 : to;
    s.vars = s.vars || {}; s.vars.wx_force = forced(s).filter(f => f[1] > base - 1440).concat([[base + a, base + b, type]]);
  }
  function unforce(s) { s = s || S; if (s && s.vars) s.vars.wx_force = []; }
  function at(day, minutes) { const [d, m] = split(day, minutes), f = forcedAt(S, d * 1440 + m); return f ? f[2] : plan(d)[Math.floor(m / 60)]; }
  // Jetzt: Wetter und Stärke 0..1 (die ersten 20 Minuten einer Wetterlage wächst sie in Vierteln, die letzten 15 klingt sie ab)
  function state(s) {
    if (!s) return { type: 'clear', k: 0 };
    const fo = forcedAt(s, s.day * 1440 + s.minutes);
    if (fo) { const abs = s.day * 1440 + s.minutes, into = abs - fo[0], left = fo[1] - abs; let k = into < 20 ? Math.max(1, Math.ceil(into / 5)) / 4 : 1; if (left < 15) k = Math.min(k, Math.max(1, Math.ceil(left / 5)) / 3); return { type: fo[2], k: fo[2] === 'clear' ? 0 : k, forced: true }; }
    const [d, m] = split(s.day, s.minutes), h = Math.floor(m / 60), into = m % 60, p = plan(d);
    const type = p[h], prev = h ? p[h - 1] : plan(d - 1)[23], next = h < 23 ? p[h + 1] : plan(d + 1)[0];
    const kind = (t) => WET[t] ? 'wet' : t;
    let k = 1;
    if (kind(prev) !== kind(type) && into < 20) k = Math.max(1, Math.ceil(into / 5)) / 4;
    if (kind(next) !== kind(type) && into >= 45) k = Math.min(k, Math.max(1, Math.ceil((60 - into) / 5)) / 3);
    return { type, k: type === 'clear' ? 0 : k };
  }

  // ───────── Texte ─────────
  const NAME = { clear: 'Clear', cloudy: 'Cloudy', rain: 'Rain', storm: 'Thunderstorm', fog: 'Fog', snow: 'Snow', hail: 'Hail' };
  const fmt = (h) => (typeof cmpFmtTime === 'function' ? cmpFmtTime(h * 60) : String(h).padStart(2, '0') + ':00');
  function forecast(s) {
    if (!s) return '';
    const [d, m] = split(s.day, s.minutes), p = plan(d), h0 = Math.floor(m / 60), bits = [];
    let cur = p[h0];
    for (let h = h0 + 1; h < 24 && bits.length < 3; h++) if (p[h] !== cur) { cur = p[h]; bits.push(fmt(h) + ' ' + (cur === 'clear' ? 'clearing' : NAME[cur].toLowerCase())); }
    const later = bits.length ? 'Later: ' + bits.join(', ') + '.' : 'No change expected today.';
    const t = plan(d + 1), wet = t.slice(7, 22).filter(x => WET[x]).length, storm = t.includes('storm'), fog = t.slice(4, 9).includes('fog');
    const tom = storm ? 'thunder by evening' : wet >= 5 ? 'a wet one' : wet ? 'showers likely' : t.slice(8, 20).filter(x => x === 'cloudy').length >= 6 ? 'gray' : 'fair';
    return later + ' Tomorrow: ' + tom + (fog ? ', fog at first light' : '') + '.';
  }
  function hud(s) {
    const st = state(s), night = typeof mapPhase === 'function' ? mapPhase(s.minutes) >= 3 : false;
    const icon = st.type === 'clear' ? (night ? 'w_moon' : 'sun') : 'w_' + (st.type === 'cloudy' ? 'cloud' : st.type);
    const label = st.type === 'clear' ? (night ? 'Clear' : 'Sunny') : st.type === 'storm' ? 'Storm' : NAME[st.type];
    if (SUPER[st.type]) return { icon, label, title: 'Weather: ' + NAME[st.type] + '. On Caldera Key. In this heat. Nobody has a forecast for this.' };
    return { icon, label, title: 'Weather: ' + (st.type === 'clear' ? label : NAME[st.type]) + '. ' + forecast(s) };
  }
  // Ein Satz beim Aufwachen, wenn das Wetter vom gewohnten Sonnenschein abweicht (sonst null)
  function wake(s) {
    if (!s || CLEAR_DAYS.has(s.day)) return null;
    const t = state(s).type, p = plan(s.day), later = p.slice(Math.floor(s.minutes / 60) + 1, 20);
    if (t === 'snow') return 'Something is wrong with the light. Outside the shutters, in the warm air, snow is falling on the palms, and none of it lands.';
    if (t === 'hail') return 'You wake to a sound like gravel thrown at the roof, over and over. Hail. On a tropical island. The porch is white with it, then wet, then white again.';
    if (t === 'rain') return 'Rain drums on the roof and runs off the eaves in strings. The cove is a gray blur through the shutters.';
    if (t === 'storm') return 'Thunder somewhere out over the sea. The shutters rattle in their hooks.';
    if (t === 'fog') return 'Fog has come in off the water in the night. Past the porch rail there is nothing but white.';
    if (later.includes('storm')) return 'The air is heavy and too still. Out past the reef, clouds are piling up like something being built.';
    if (later.includes('rain')) return 'Sun for now, but the clouds over the caldera have a dark underside. It will rain later.';
    if (t === 'cloudy') return 'A low gray lid of cloud over the island. Warm anyway.';
    return null;
  }

  STORY.weather = {
    TYPES, now: (s) => state(s || S).type, strength: (s) => state(s || S).k, at, plan, forecast, hud, wake,
    is: (s, ...types) => types.includes(state(s || S).type), wet: (s) => !!WET[state(s || S).type],
    supernatural: (s) => !!SUPER[state(s || S).type], force, unforce, book, unbook
  };

  // ───────── Drinnen oder draußen ─────────
  const AREA = (typeof PA_BG_ !== 'undefined' && PA_BG_.area) || {};
  const ROOM_BG = new Set(Object.entries(AREA).filter(([k]) => k.indexOf('__') >= 0).map(([, v]) => v));
  const OUT_BG = new Set(Object.entries(AREA).filter(([k, v]) => k.indexOf('__') < 0 && !ROOM_BG.has(v)).map(([, v]) => v));
  ['bonfire_pit', 'campsite', 'cliff_path', 'commons_shore', 'duel_terraces', 'ferry_deck', 'ferry_dock', 'ferry_stern', 'festival_grounds', 'headland',
    'hollow_field', 'hot_springs', 'islet', 'main_gate', 'night_market', 'night_path', 'observatory_path', 'reef', 'rooftop_garden', 'rope_bridge',
    'ruin_gate', 'summit_shrine', 'tide_pools'].forEach(n => OUT_BG.add(n));
  function bgOutside(name) {
    if (!name) return false;
    try {
      const painted = bgPainted(name); if (painted) return OUT_BG.has(painted);
      const id = bgMapId(name), m = id && CMAP && CMAP.D && CMAP.D.maps[id];
      return !!(m && !m.inside);
    } catch (e) { return false; }
  }
  function outdoors() {
    if (!S) return false;
    if (view === 'map' || view === 'cut') { const A = CMAP && CMAP.A; return !!(A && !A.inside); }
    return bgOutside(curBg);
  }

  // ───────── Zeichnen (gemeinsam für Karte und Gesprächshintergrund) ─────────
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pattern(g, col, lvl) {
    const store = g.__wxPat || (g.__wxPat = new Map()), key = col + lvl;
    let p = store.get(key);
    if (!p) { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.fillStyle = col; for (let i = 0; i < 16; i++) if (B4[i] < lvl) x.fillRect(i % 4, i >> 2, 1, 1); p = g.createPattern(c, 'repeat'); store.set(key, p); }
    return p;
  }
  function dither(g, col, lvl, cam, rects) {        // rects: [x, y, w, h] in Leinwandpixeln; Raster an der Welt verankert
    lvl = Math.max(0, Math.min(16, Math.round(lvl))); if (!lvl) return;
    const p = pattern(g, col, lvl);
    try { p.setTransform(new DOMMatrix([1, 0, 0, 1, -mod(cam.x, 4), -mod(cam.y, 4)])); } catch (e) {}
    g.fillStyle = p;
    if (!rects) { g.fillRect(0, 0, g.canvas.width, g.canvas.height); return; }
    g.beginPath(); for (const r of rects) g.rect(r[0], r[1], r[2], r[3]); g.fill();
  }
  const DROPS = (() => { const r = rng(4711), a = []; for (let i = 0; i < 1600; i++) a.push({ x: r(), y: r(), len: 3 + Math.floor(r() * 4), vy: 5 + Math.floor(r() * 3), hi: r() < 0.22 }); return a; })();
  const BLOBS = (() => { const r = rng(99), a = []; for (let i = 0; i < 7; i++) a.push({ id: i, x: Math.floor(r() * 640), y: Math.floor(r() * 400), w: 90 + Math.floor(r() * 110), h: 30 + Math.floor(r() * 36) }); return a; })();
  // weiche Wolken- und Nebelbänke als Treppen aus 2-Pixel-Zeilen (ganzzahlig, keine Kantenglättung)
  function blobRects(VW, VH, cam, f, div, flat) {
    const TW = 640, TH = 400, out = [], dx = Math.floor(f / div);
    for (const b of BLOBS) {
      const bw = flat ? b.w * 2 : b.w, bh = flat ? Math.max(12, b.h >> 1) : b.h;
      const wx = mod(b.x + dx, TW);
      for (let tx = Math.floor((cam.x - bw - wx) / TW); tx * TW + wx - cam.x < VW; tx++) for (let ty = Math.floor((cam.y - bh - b.y) / TH); ty * TH + b.y - cam.y < VH; ty++) {
        const sx = tx * TW + wx - cam.x, sy = ty * TH + b.y - cam.y;
        if (sx + bw < 0 || sy + bh < 0) continue;
        for (let j = 0; j < bh; j += 2) {
          const q = (j + 1 - bh / 2) / (bh / 2), hw = Math.round(bw / 2 * Math.sqrt(Math.max(0, 1 - q * q))) + ((j * 7 + b.id * 3) % 5 - 2) * 2;
          if (hw > 2) out.push([sx + (bw >> 1) - hw, sy + j, hw * 2, 2]);
        }
      }
    }
    return out;
  }
  // Blitz: je 4-Sekunden-Fenster mit 45 % ein Blitz an fester Stelle; Stufen (in 30-Hz-Bildern) 0–1 hell, 4–5 schwächer
  const SLOT = 4000;
  function flashAt(slot) { const h = hash(slot * 977 + seedOf() * 31); return h % 100 < 45 ? slot * SLOT + (h >>> 8) % 3000 : null; }
  function flashLevel(now) {
    const t = flashAt(Math.floor(now / SLOT)); if (t == null || now < t) return 0;
    const fr = Math.floor((now - t) / 33.34);
    return fr < 2 ? 9 : fr < 4 ? 0 : fr < 6 ? 5 : fr < 7 ? 2 : 0;
  }
  // Farben (Palette): Regen hell/heller, Abdunkeln, Nebel, Blitz — je nach Tageszeit (Phase wie mapPhase: 3 Dämmerung, 4 Nacht)
  const COL = {
    rain: ['#b4cff8', '#e5edfa'], rainDusk: ['#9aa3b6', '#d2d2db'], rainNight: ['#808898', '#9aa3b6'],
    shade: '#2d4362', shadeStorm: '#291f3d', fog: '#d2d2db', fogNight: '#808898', flash: '#e5edfa',
    snow: ['#ffffff', '#e5edfa'], snowNight: ['#d2d2db', '#9aa3b6'], cold: '#b4cff8', hail: ['#e5edfa', '#9aa3b6'], hailNight: ['#9aa3b6', '#808898']
  };
  function paint(g, VW, VH, cam, time, ph, st, opts) {
    const f = Math.floor(time / 33.34), night = ph >= 4, dusk = ph === 3, k = st.k, t = st.type;
    cam = { x: Math.round(cam.x), y: Math.round(cam.y) };
    if (t === 'cloudy') {
      dither(g, COL.shade, (night ? 1 : 2) * k, cam);
      if (!night) dither(g, COL.shade, 3 * k, cam, blobRects(VW, VH, cam, f, 6, false));
      return;
    }
    if (t === 'fog') {
      const c = night || dusk ? COL.fogNight : COL.fog;
      dither(g, c, 3 * k, cam);
      dither(g, c, 3 * k, cam, blobRects(VW, VH, cam, f, 4, true));
      return;
    }
    if (t === 'snow') { paintSnow(g, VW, VH, cam, f, ph, k, opts); return; }
    if (t === 'hail') { paintHail(g, VW, VH, cam, f, ph, k, opts); return; }
    if (!WET[t]) return;
    const storm = t === 'storm';
    dither(g, storm ? COL.shadeStorm : COL.shade, (storm ? 4 : 2) * (night ? 0.5 : 1) * Math.max(0.5, k), cam);
    const cols = night ? COL.rainNight : dusk ? COL.rainDusk : COL.rain;
    const n = Math.min(DROPS.length, Math.round(VW * VH / (storm ? 85 : 150) * k)), vx = storm ? 3 : 1;
    const W2 = VW + 24, H2 = VH + 24;
    for (let pass = 0; pass < 2; pass++) {
      g.beginPath();
      for (let i = 0; i < n; i++) {
        const d = DROPS[i]; if (d.hi !== !!pass) continue;
        const x = mod(Math.floor(d.x * W2) - cam.x - f * vx, W2) - 12, y = mod(Math.floor(d.y * H2) - cam.y + f * (d.vy + (storm ? 2 : 0)), H2) - 12;
        if (!storm) { g.rect(x, y, 1, d.len); continue; }
        for (let j = 0; j < d.len; j += 2) g.rect(x - (j >> 1), y + j, 1, Math.min(2, d.len - j));   // schräg: je zwei Pixel einen nach links
      }
      g.fillStyle = cols[pass]; g.fill();
    }
    // Spritzer am Boden: kurz ein Punkt, dann zwei Tropfen zur Seite (je zwei Bilder)
    const ns = Math.round(n / 9), f2 = Math.floor(f / 2), y0 = opts && opts.groundFrom ? Math.floor(VH * opts.groundFrom) : 0;
    g.beginPath();
    for (let i = 0; i < ns; i++) {
      const h = hash(f2 * 7919 + i * 104729 + 17), x = h % VW, y = y0 + (h >>> 11) % Math.max(1, VH - y0);
      if (f % 2 === 0) g.rect(x, y, 1, 1); else { g.rect(x - 1, y - 1, 1, 1); g.rect(x + 1, y - 1, 1, 1); }
    }
    g.fillStyle = cols[1]; g.fill();
    if (storm && k >= 0.5) { const lv = flashLevel(performance.now()); if (lv) dither(g, COL.flash, lv, { x: 0, y: 0 }); }
  }

  // Schnee: kalter Schleier (blasses Raster), kleine und große Flocken (Plus-Form), langsam fallend, seitlich pendelnd in ganzen Pixeln
  function paintSnow(g, VW, VH, cam, f, ph, k, opts) {
    const night = ph >= 3, cols = night ? COL.snowNight : COL.snow;
    dither(g, night ? COL.shade : COL.cold, 2 * k, cam);
    const n = Math.min(DROPS.length, Math.round(VW * VH / 170 * k)), W2 = VW + 24, H2 = VH + 24;
    for (let pass = 0; pass < 2; pass++) {
      g.beginPath();
      for (let i = 0; i < n; i++) {
        const d = DROPS[i]; if (d.hi !== !!pass) continue;
        const sway = Math.round(Math.sin((f + i * 13) / (10 + (i % 5))) * 2);
        const x = mod(Math.floor(d.x * W2) - cam.x + sway - Math.floor(f / 7), W2) - 12, y = mod(Math.floor(d.y * H2) - cam.y + Math.floor(f * d.vy / 12), H2) - 12;
        if (!pass) g.rect(x, y, 1, 1); else { g.rect(x, y - 1, 1, 3); g.rect(x - 1, y, 3, 1); }
      }
      g.fillStyle = cols[pass ? 0 : 1]; g.fill();
    }
  }
  // Hagel: Körner (2×2, unten rechts schattiert), schnell und schräg; am Boden springen sie kurz hoch
  function paintHail(g, VW, VH, cam, f, ph, k, opts) {
    const night = ph >= 3, cols = night ? COL.hailNight : COL.hail;
    dither(g, COL.shade, (night ? 2 : 3) * Math.max(0.5, k), cam);
    const n = Math.min(DROPS.length, Math.round(VW * VH / 190 * k)), W2 = VW + 24, H2 = VH + 24, pos = [];
    for (let i = 0; i < n; i++) { const d = DROPS[i]; pos.push([mod(Math.floor(d.x * W2) - cam.x - f * 2, W2) - 12, mod(Math.floor(d.y * H2) - cam.y + f * (d.vy + 4), H2) - 12]); }
    g.beginPath(); for (const p of pos) g.rect(p[0], p[1], 2, 2); g.fillStyle = cols[0]; g.fill();
    g.beginPath(); for (const p of pos) g.rect(p[0] + 1, p[1] + 1, 1, 1); g.fillStyle = cols[1]; g.fill();
    // Abpraller: drei Bilder je Korn (auf dem Boden, 2 px hoch, 1 px hoch und zur Seite)
    const ns = Math.round(n / 6), f3 = Math.floor(f / 3), y0 = opts && opts.groundFrom ? Math.floor(VH * opts.groundFrom) : 0, ph3 = f % 3;
    g.beginPath();
    for (let i = 0; i < ns; i++) {
      const h = hash(f3 * 6151 + i * 92821 + 3), x = h % VW, y = y0 + (h >>> 11) % Math.max(1, VH - y0), side = (h >>> 5) & 1 ? 1 : -1;
      if (ph3 === 0) g.rect(x, y, 2, 1); else if (ph3 === 1) g.rect(x + side, y - 2, 1, 1); else g.rect(x + side * 2, y - 1, 1, 1);
    }
    g.fillStyle = cols[0]; g.fill();
  }

  // Karte: engine.js ruft opt.overlay nach den Figuren und vor den Markierungen; drinnen nichts
  window.ppWeatherOverlay = function (g, VW, VH, cam, time, A, ph) {
    if (!S || !A || A.inside) return;
    const st = state(S); if (st.type === 'clear') return;
    paint(g, VW, VH, cam, time, ph, st, null);
  };

  // ───────── Gesprächshintergrund (draußen) ─────────
  let convCv = null, convRun = false;
  function convLayer() {
    const conv = $('conv'); if (!conv) return null;
    if (!convCv || !convCv.isConnected) {
      convCv = document.createElement('canvas'); convCv.id = 'convWeather';
      convCv.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;image-rendering:pixelated';
      const tint = document.getElementById('convTint');
      if (tint && tint.parentNode === conv) tint.after(convCv); else conv.append(convCv);
    }
    return convCv;
  }
  function convWanted() { return !!S && view === 'conv' && state(S).type !== 'clear' && bgOutside(curBg); }
  function convFrame(now) {
    if (!convWanted()) { convRun = false; if (convCv) convCv.hidden = true; return; }
    const cv = convLayer(), conv = $('conv'); if (!cv) { convRun = false; return; }
    const cell = Math.max(2, Math.round((conv.clientWidth || 1280) / 640)), w = Math.ceil((conv.clientWidth || 1280) / cell), h = Math.ceil((conv.clientHeight || 720) / cell);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = w * cell + 'px'; cv.style.height = h * cell + 'px'; }
    cv.hidden = false;
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, w, h);
    paint(g, w, h, { x: 0, y: 0 }, now, mapPhase(S.minutes), state(S), { groundFrom: 0.62 });
    requestAnimationFrame(convFrame);
  }
  function convCheck() { if (!convRun && convWanted()) { convRun = true; requestAnimationFrame(convFrame); } else if (!convRun && convCv) convCv.hidden = true; }

  // ───────── Klang ─────────
  // Schleifen je Klang (Datei → Audio); die Lautstärken laufen je Datei auf ihr Ziel zu, so blenden Wetterwechsel über
  const LOOPS = ['weather_rain', 'weather_rain_inside', 'weather_hail', 'weather_hail_inside', 'weather_snow'];
  // Lückenlos (Spielgestalter 14.12.2026: „Der Regen-Sound ist zu laut und loopt nicht sauber“): <audio loop> setzt an der Naht kurz
  // aus, darum laufen die Schleifen über WebAudio (AudioBufferSourceNode mit loop); die Dateien selbst sind an der Naht überblendet
  // (Ende → Anfang, 1,2 s). Ohne AudioContext Rückfall auf <audio loop>.
  const loops = {}, vols = {}; LOOPS.forEach(n => { vols[n] = 0; });
  let wctx = null;
  function wxCtx() {
    if (wctx) { if (wctx.state === 'suspended') wctx.resume().catch(() => {}); return wctx; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    try { wctx = new AC(); } catch (e) { wctx = null; } return wctx;
  }
  function webLoop(name, c) {
    const o = { volume: 0, paused: true, src: null, buf: null, loading: false, gain: c.createGain() };
    o.gain.gain.value = 0; o.gain.connect(c.destination);
    const start = () => { if (!o.buf || o.src) return; const s = c.createBufferSource(); s.buffer = o.buf; s.loop = true; s.connect(o.gain); s.start(); o.src = s; };
    o.play = () => { o.paused = false; if (o.buf) start(); else if (!o.loading) { o.loading = true;
      fetch(SND + name + '.ogg').then(r => r.arrayBuffer()).then(b => new Promise((res, rej) => c.decodeAudioData(b, res, rej))).then(buf => { o.buf = buf; if (!o.paused) start(); }).catch(() => {}); }
      return null; };
    o.pause = () => { o.paused = true; if (o.src) { try { o.src.stop(); } catch (e) {} o.src.disconnect(); o.src = null; } };
    Object.defineProperty(o, 'vol', { set(v) { o.volume = v; try { o.gain.gain.setTargetAtTime(v, c.currentTime, 0.05); } catch (e) { o.gain.gain.value = v; } } });
    return o;
  }
  function loopEl(name) {
    if (!loops[name]) {
      const c = wxCtx();
      if (c) loops[name] = webLoop(name, c);
      else { const a = new Audio(SND + name + '.ogg'); a.loop = true; a.volume = 0; loops[name] = a; }
    }
    return loops[name];
  }
  let lastSlot = -1;
  function audioTick() {
    const want = {}; LOOPS.forEach(n => { want[n] = 0; });
    const live = !!S && audioOn && audioUnlocked && !document.hidden && !window.ppDuelOn;
    const st = live ? state(S) : { type: 'clear', k: 0 }, out = live && outdoors();
    // Pegel leiser (Spielgestalter 14.12.2026; vorher Regen 0,3 / Sturm 0,42, Hagel 0,4, Schnee 0,32)
    if (WET[st.type]) { const v = (st.type === 'storm' ? 0.2 : 0.13) * st.k; if (out) want.weather_rain = v; else want.weather_rain_inside = v * 0.75; }
    if (st.type === 'hail') { const v = 0.22 * st.k; if (out) want.weather_hail = v; else want.weather_hail_inside = v * 0.8; }
    if (st.type === 'snow' && out) want.weather_snow = 0.18 * st.k;
    for (const w of LOOPS) {
      const target = want[w], cur = vols[w], next = cur < target ? Math.min(target, cur + 0.03) : Math.max(target, cur - 0.03);
      if (next === cur && !next) continue;
      vols[w] = next; const a = loopEl(w);
      try { if ('vol' in a) a.vol = next; else a.volume = next; if (next > 0 && a.paused) { const p = a.play(); if (p && p.catch) p.catch(() => {}); } else if (!next && !a.paused) a.pause(); } catch (e) {}
    }
    // Donner: einmal je Blitz, 0,4–1,9 s danach; drinnen leiser
    if (live && st.type === 'storm' && st.k >= 0.5) {
      const now = performance.now(), slot = Math.floor(now / SLOT), t = flashAt(slot);
      if (t != null && now >= t && slot !== lastSlot) {
        lastSlot = slot;
        const delay = 400 + hash(slot * 13 + 5) % 1500, vol = outdoors() ? 0.55 : 0.3;
        setTimeout(() => { try { if (audioOn && audioUnlocked && !window.ppDuelOn) { const a = new Audio(SND + 'weather_thunder.ogg'); a.volume = vol; const p = a.play(); if (p && p.catch) p.catch(() => {}); } } catch (e) {} }, delay);
      }
    }
  }

  // Wind für die Fahnen der Karte (map-anim.js): 0 ruhig, 1 Wind (Regen, Schnee, Hagel), 2 Sturm
  window.ppWind = function () {
    if (!S) return 0;
    const st = state(S); return st.type === 'storm' ? 2 : (WET[st.type] || st.type === 'snow' || st.type === 'hail') ? 1 : 0;
  };

  // ───────── Testhilfe im Flags-Fenster: Wetter erzwingen ─────────
  try {
    const baseDebug = $('bDebug').onclick;
    $('bDebug').onclick = () => {
      baseDebug(); const p = $('pbody'); if (!p || !S) return;
      const b = document.createElement('p'); b.innerHTML = 'Weather now: ' + TYPES.map(t => '<button data-wx="' + t + '">' + NAME[t] + '</button>').join(' ') + ' <button data-wx="">Back to plan</button>';
      p.append(b);
      b.querySelectorAll('button').forEach(x => x.onclick = () => { const t = x.dataset.wx; mutate(s => { unforce(s); if (t) force(s, t, s.minutes, s.minutes + 180); }); });
    };
  } catch (e) {}

  // ───────── Takt ─────────
  let lastHud = '';
  setInterval(() => {
    if (!S) return;
    if (S.vars && S.vars.wx_seed == null && !busy) { try { mutate(s => { s.vars.wx_seed = 1 + Math.floor(Math.random() * 999983); }); } catch (e) {} }
    const h = hud(S).icon + '|' + Math.floor(S.minutes / 60) + '|' + S.day;
    if (h !== lastHud) { lastHud = h; try { renderTop(); } catch (e) {} }
    convCheck(); audioTick();
  }, 100);
  try { if (S) renderTop(); } catch (e) {}
})();
