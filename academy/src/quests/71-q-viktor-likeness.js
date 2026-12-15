<script>/* 71-q-viktor-likeness.js */
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Viktors Zeichnung „A Face from Life“ (Quest 71-q-viktor.js; QUESTS.md › Viktor). Rowans Gesicht in Viktors
// Strich, in vier Stufen, auf dem Boden eines echten Ortes; dazu Viktors Blatt an der Kritikwand des Design Lab (rückwirkend ab Tag 50
// sichtbar: der Hintergrund fertig, das Gesicht ein leeres Oval), die Höhenlinien-Studie als Andenken (Pockets › Survey) und Eds Bild.
// Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle STORY.likeness.
//
// DIE ZEICHNUNG (48 × 64 Pixel, Graphit auf Papier, nur Palettenfarben):
//   Stufe 1  der Boden (GROUNDS) und das leere Oval (gestrichelt)
//   Stufe 2  das Gesicht als Höhenlinien: Ringe um die Nasenspitze, Mulden der Augen, Brauenkante, Kinn (Viktor vermisst es wie Gelände)
//   Stufe 3  die Züge über den Linien: Augen, Brauen, Nase, Mund, Ohren, Frisur als Umriss, Hals, Jacke
//   Stufe 4  fertig, Rowan als Hero (Kartenrahmen): Schatten im Raster, Haar gefüllt, blaue Augen; die Höhenlinien bleiben hell sichtbar
//            („It's still a survey“). Mit Eloises Besuch (color) Farbstreifen hinter ihm und die rote Jacke in Farbe.
//   Fassung Foto (photo): wie Stufe 4, aber ohne Höhenlinien und flach, die Züge spiegelgleich („a photograph's face“).
//   Zwischen den Stufen wächst das Bild mit den Punkten: Ein Teil der Pixel der nächsten Stufe ist schon da (fester Zufall je Pixel).
//   Frisur und Haarfarbe kommen aus Rowans Aussehen bei der letzten Sitzung (STORY.clothes.worn('hair'), .hairColor(), .hairColors();
//   Frisurenfamilien unten in HAIR). Ohne Farbwahl: Rowans Braun (Verlauf der Palettenfarbe #6e4421).
// PUNKTE: TH = [0, 4, 8, 12] für Stufe 1–4. Die Quest vergibt sie (add); ein Rückschritt nimmt nur Fortschritt innerhalb einer Stufe,
//   nie eine erreichte Stufe.
// GRAFIK/TON (CLAUDE.md): Leinwand in Palettenfarben, Rasterzelle = Heldenpixel der Karte (cellOf), harte box-shadow-Ringe, Aufbau im
//   30-Hz-Takt in ganzen Pixeln. Klänge: Öffnen (booster_strip), Bleistift während des Aufbaus (draw, leise, schnell), neue Stufe
//   (reveal), Schließen (discard). Kein Formularfeld: Schließen per X, Escape oder Klick daneben; Klick ins Bild überspringt den Aufbau.
//
// SCHNITTSTELLE (STORY.likeness)
//   GROUNDS, TH, STUDY (Gegenstand „Viktor's Survey“), PHOTO (Gegenstand „Holm Portrait“)
//   points(s) stage(s) ground(s) hasColor(s) photoDone(s) ended(s) study(s) (Tag der Studie oder 0)   Abfragen
//   setGround(k)   Schritt: Boden festlegen (nur einmal)          add(n)    Schritt: Punkte (merkt Frisur/Haarfarbe; Studie ab Stufe 2)
//   color()        Schritt: Eloise war da                           photo()   Schritt: Viktor hat nach dem Foto fertig gezeichnet
//   monkey()       Schritt: Eds Bild ist gezeichnet                  end(k)    Schritt: Ende "A" | "B" | "C" (Kritikwand zeigt es)
//   seen()         Schritt nach open: der gezeigte Stand gilt als gesehen (nächster Aufbau beginnt hier)
//   open(s, o)     Pixel-Oberfläche (Promise; im Szenenschritt { fx: async (C, S) => STORY.likeness.open(S, { grow: true }) })
//                  o.mode: "drawing" (Standard) | "wall" (Blatt an der Kritikwand) | "study" | "photo" (Gretas Abzug) | "ed" (Eds Bild)
//   paint(g, ox, oy, k, view)  ein Bild auf eine fremde Leinwand malen; view(s) liefert den aktuellen Stand
// SPIELSTAND (nur hier geschrieben): s.vars.likeness = { p, g, hair, hc, col, photo, end, shown, s2: { day, hair, hc, g } | null, ed }.
// KARTE: Blatt „Viktor's sheet“ auf dem mittleren Pinbrett der Kritikwand (Design Lab, campus_east__0), ab Tag 50; Klick spielt die Szene
//   q_viktor_wall (71-q-viktor.js).
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function (world, scene) {
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const hasDOM = typeof document !== "undefined" && typeof window !== "undefined";
const TH = [0, 4, 8, 12];
const STUDY = "Viktor's Survey", PHOTO = "Holm Portrait";
const WALL_FROM = 50;   // Woche 8 „Masks and faces“: seitdem hängt das leere Oval
const GROUNDS = {
  cliffs: { name: "the cliff path", grid: "SP 22.12", lid: "cliff_path" },
  falls: { name: "Tarleinn's Falls", grid: "TF 29.23", lid: "waterfall" },
  dock: { name: "the ferry dock", grid: "FD 37.34", lid: "ferry_dock" },
  porch: { name: "the steps of Bungalow 7", grid: "CR 49.25", lid: "commons_beach" },
  terraces: { name: "the Duel Terraces", grid: "DT 55.45", lid: "duel_terraces" }
};
const peek = (s) => ((s && s.vars) || {}).likeness || null;
const st = (s) => { s.vars = s.vars || {}; const v = s.vars.likeness || (s.vars.likeness = { p: 0, g: "", hair: "", hc: null, col: 0, photo: 0, end: "", shown: 0, s2: null, ed: 0 }); return v; };
const stageOf = (p) => p >= TH[3] ? 4 : p >= TH[2] ? 3 : p >= TH[1] ? 2 : 1;
let LAST = null;

// Rowans Aussehen merken (nur, wenn s der laufende Spielstand ist: STORY.clothes liest S)
function snap(s, v) {
  try {
    const C = STORY.clothes || window.PPClothes; if (!C) return;
    const h = C.worn && C.worn("hair"); if (h) v.hair = h;
    v.hc = (C.hairColor && C.hairColor()) || null;
  } catch (e) {}
}
const step = (h, f) => ({ run: (s) => { try { f(s); } catch (e) {} }, _h: h });

STORY.likeness = {
  GROUNDS, TH, STUDY, PHOTO,
  points: (s) => (peek(cur(s)) || {}).p || 0,
  stage: (s) => { const v = peek(cur(s)); return !v ? 0 : v.photo ? 4 : stageOf(v.p || 0); },
  ground: (s) => (peek(cur(s)) || {}).g || "",
  hasColor: (s) => !!(peek(cur(s)) || {}).col,
  photoDone: (s) => !!(peek(cur(s)) || {}).photo,
  ended: (s) => (peek(cur(s)) || {}).end || "",
  study: (s) => { const v = peek(cur(s)); return v && v.s2 ? v.s2.day : 0; },
  setGround: (k) => step(["likeness_ground", k], (s) => { const v = st(s); if (!v.g && GROUNDS[k]) v.g = k; }),
  add: (n) => step(["likeness_add", n], (s) => {
    const v = st(s), floor = TH[stageOf(v.p || 0) - 1];
    v.p = Math.max(floor, Math.min(TH[3], (v.p || 0) + n)); snap(s, v);
    if (stageOf(v.p) >= 2 && !v.s2) v.s2 = { day: s.day, hair: v.hair, hc: v.hc, g: v.g };
  }),
  color: () => step(["likeness_color"], (s) => { st(s).col = 1; }),
  photo: () => step(["likeness_photo"], (s) => { const v = st(s); v.photo = 1; snap(s, v); }),
  monkey: () => step(["likeness_monkey"], (s) => { st(s).ed = 1; }),
  end: (k) => step(["likeness_end", k], (s) => { st(s).end = k; }),
  seen: () => step(["likeness_seen"], (s) => { const v = st(s); v.shown = v.photo ? 99 : v.p || 0; }),
  view: (s) => viewOf(cur(s)),
  open: (s, o) => open(cur(s), o || {}),
  paint: (g, ox, oy, k, view) => blit(g, ox, oy, k || 1, render(view || viewOf(cur(null)))),
  last: () => LAST
};

// ═══════════════ Farben (Palette) ═══════════════
const P = {
  paper: "#f7e0b5", paperD: "#ebdcc1", shade: "#e0c085", g1: "#e6e6e6", g2: "#a8a8a8", g3: "#7f7f7f", g4: "#535353", g5: "#323232",
  ink: "#282834", K: "#08060c", frame: "#12101f", ctr: "#9d612f", ctrD: "#6e4421", eye: "#3866f0", eyeD: "#02398c",
  red: "#ef2929", redD: "#8b0d0d", gold: "#d1a148", goldL: "#fbc86a", wood: "#3a2412", berry: "#ae264c", teal: "#07aec5",
  yel: "#fad54a", blue: "#4e77ca", rose: "#fe7476"
};
const NATURAL = ["#1f0f04", "#3a2412", "#5a341a", "#6e4421", "#9d612f", "#c7855b"];
const rampOf = (hc) => { try { const C = STORY.clothes || window.PPClothes, H = C && C.hairColors && C.hairColors(); if (hc && H && H.ramps && H.ramps[hc]) return H.ramps[hc];
  if (H && H.ramps && H.ramps["#6e4421"]) return H.ramps["#6e4421"]; } catch (e) {} return NATURAL; };

// Frisurenfamilien: top = Höhe über dem Scheitel, side = wie weit die Seiten hinabreichen (y), vol = Fülle seitlich, curl = Lockenraster,
// fringe = Pony (y-Kante), part = Scheitel (x), ridge = Kamm (Mohawk), bun = Knoten oben (0, 1 = einer, 2 = zwei), tail = Zopf/Lange Haare
const HAIR = {
  hair_default: { top: 4, side: 24, vol: 2, curl: 1 }, hair_tight_curls: { top: 3, side: 22, vol: 1, curl: 1 }, hair_afro: { top: 8, side: 30, vol: 6, curl: 1 },
  hair_bedhead: { top: 4, side: 22, vol: 2, spiky: 1 }, hair_wolf_cut: { top: 4, side: 34, vol: 3, spiky: 1 },
  hair_buzz_cut: { top: 1, side: 20, vol: 0 }, hair_crew_cut: { top: 2, side: 20, vol: 0 }, hair_flat_top: { top: 5, side: 20, vol: 0, flat: 1 },
  hair_undercut: { top: 4, side: 18, vol: 0, part: 20 }, hair_faux_hawk: { top: 5, side: 18, vol: 0, ridge: 1 }, hair_mohawk: { top: 7, side: 16, vol: 0, ridge: 1 },
  hair_spiky: { top: 5, side: 20, vol: 1, spiky: 1 }, hair_cornrows: { top: 1, side: 22, vol: 0, rows: 1 },
  hair_side_part: { top: 3, side: 21, vol: 1, part: 20 }, hair_slicked_back: { top: 3, side: 20, vol: 1, slick: 1 }, hair_pompadour: { top: 6, side: 20, vol: 1, slick: 1 },
  hair_quiff: { top: 5, side: 20, vol: 1, part: 21 }, hair_curtains: { top: 3, side: 25, vol: 1, part: 24, fringe: 19 }, hair_bowl_cut: { top: 3, side: 23, vol: 1, fringe: 19 },
  hair_side_fringe: { top: 3, side: 22, vol: 1, fringe: 18, part: 18 }, hair_emo_fringe: { top: 3, side: 25, vol: 1, fringe: 22, part: 17 }, hair_bob: { top: 3, side: 34, vol: 2, fringe: 18 },
  hair_shoulder_length: { top: 3, side: 42, vol: 2, part: 24 }, hair_long_wavy: { top: 3, side: 48, vol: 3, part: 24, curl: 1 }, hair_low_ponytail: { top: 2, side: 22, vol: 1, slick: 1 },
  hair_high_ponytail: { top: 3, side: 22, vol: 1, slick: 1, bun: 1 }, hair_man_bun: { top: 2, side: 22, vol: 1, slick: 1, bun: 1 }, hair_space_buns: { top: 2, side: 22, vol: 1, part: 24, bun: 2 },
  hair_dreadlocks: { top: 4, side: 46, vol: 3, locks: 1 }, hair_twin_braids: { top: 2, side: 22, vol: 1, part: 24, braids: 1 }, hair_mullet: { top: 3, side: 22, vol: 1, mullet: 1 }
};

// ═══════════════ Stand → Bild ═══════════════
function viewOf(s) {
  const v = peek(s) || {};
  return { p: v.photo ? TH[3] : (v.p || 0), g: v.g || "cliffs", hair: v.hair || "hair_default", hc: v.hc || null, col: !!v.col, photo: !!v.photo, end: v.end || "" };
}
const W = 48, H = 64, CX = 24, CY = 24, RX = 9, RY = 12;
const inOval = (x, y, a, b) => ((x + 0.5 - CX) / (a || RX)) ** 2 + ((y + 0.5 - CY) / (b || RY)) ** 2 <= 1;
const hash = (x, y, k) => { let h = (x * 374761393 + y * 668265263 + (k || 0) * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

function canvasBuf() { const B = new Array(W * H).fill(null); return {
  B, px(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H && c) B[y * W + x] = c; },
  get(x, y) { return x >= 0 && y >= 0 && x < W && y < H ? B[y * W + x] : null; },
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c); },
  line(x0, y0, x1, y1, c, dash) { x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy, n = 0;
    for (;;) { if (!dash || (n % dash) < dash - 1) this.px(x0, y0, c); n++; if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } } },
  ellipse(cx, cy, a, b, c, dash, clip) { const n = Math.max(24, Math.round((a + b) * 5)); let last = null, k = 0;
    for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, x = Math.round(cx + a * Math.cos(t) - 0.5), y = Math.round(cy + b * Math.sin(t) - 0.5), key = x + "," + y;
      if (key === last) continue; last = key; k++; if (dash && (k % dash) === 0) continue; if (clip && !clip(x, y)) continue; this.px(x, y, c); } }
}; }

// Boden je Ort (Graphit)
function ground(C, g) {
  const { g2, g3, g4 } = P;
  if (g === "shop") {   // Gretas Laden: Fensterkreuz im Rücken, sonst leer
    C.line(4, 6, 4, 40, g3); C.line(43, 6, 43, 40, g3); C.line(4, 6, 43, 6, g3); C.line(4, 22, 12, 22, g2); C.line(36, 22, 43, 22, g2); C.line(0, 50, 47, 50, g2);
    return;
  }
  if (g === "falls") {
    C.line(30, 3, 47, 3, g4); C.line(30, 4, 47, 4, g3);
    for (let x = 34; x <= 44; x++) for (let y = 5; y < 44; y++) if ((x + (y >> 2)) % 3 === 0) C.px(x, y, x % 2 ? g2 : g3);
    for (let y = 6; y < 44; y += 3) { C.px(31, y, g4); C.px(46, y + 1, g4); C.px(32, y + 1, g3); C.px(45, y, g3); }
    for (let y = 8; y < 40; y += 4) for (let x = 0; x < 12; x += 3) C.px(x + (y % 8 ? 1 : 0), y, g2);
    C.ellipse(24, 55, 21, 5, g3); C.ellipse(24, 55, 15, 3, g2, 3);
    for (let i = 0; i < 14; i++) C.px(33 + ((i * 7) % 13), 43 + ((i * 5) % 5), g2);
    C.line(0, 46, 6, 44, g4); C.line(41, 44, 47, 46, g4);
  } else if (g === "dock") {
    C.line(0, 30, 47, 30, g3);
    for (let y = 33; y < 44; y += 4) for (let x = (y % 8) ? 2 : 6; x < 47; x += 9) C.line(x, y, x + 2, y, g2);
    C.line(5, 63, 20, 31, g4); C.line(42, 63, 28, 31, g4);
    let y = 33; for (let k = 1; y < 64; k++) { const t = (y - 31) / 32, xl = Math.round(20 - 15 * t), xr = Math.round(28 + 14 * t); C.line(xl, y, xr, y, g3); y += 1 + k; }
    for (let k = 0; k < 5; k++) { const t = 0.15 + k * 0.2, xl = Math.round(20 - 15 * t) - 1, xr = Math.round(28 + 14 * t) + 1, yy = Math.round(31 + 32 * t); C.line(xl, yy, xl, yy + 3 + k, g4); C.line(xr, yy, xr, yy + 3 + k, g4); }
    C.ellipse(24, 27, 4, 3, g4, 0, (x, yy) => yy <= 27); C.line(20, 27, 20, 31, g4); C.line(28, 27, 28, 31, g4);
  } else if (g === "porch") {
    C.line(0, 44, 47, 44, g4); C.line(0, 45, 47, 45, g3);
    for (let x = 2; x < 47; x += 6) C.line(x, 34, x, 44, g3); C.line(0, 34, 47, 34, g4);
    for (const yy of [50, 55, 60]) { C.line(4, yy, 44, yy, g4); C.line(4, yy + 1, 44, yy + 1, g2); }
    C.line(4, 45, 4, 63, g4); C.line(44, 45, 44, 63, g4);
    C.line(41, 33, 46, 4, g4); C.line(42, 33, 47, 5, g3);
    for (const [dx, dy] of [[-6, 3], [-4, -2], [2, 2], [1, -3]]) C.line(46, 4, 46 + dx, 4 + dy + 3, g3);
    for (let x = 0; x < 47; x += 5) C.px(x, 30 - (x % 3), g2);
  } else if (g === "terraces") {
    for (let k = 0; k < 5; k++) { const yy = 38 + k * 6, off = k * 3; C.line(0, yy, 47, yy, g4); C.line(0, yy + 1, 47, yy + 1, g2); C.line(off, yy, off, yy + 5, g3); C.line(47 - off, yy, 47 - off, yy + 5, g3); }
    for (let x = 0; x < 14; x++) for (let yy = 6; yy < 10; yy++) if (((x >> 1) % 2) === 0) C.px(x, yy, g3);
    for (let x = 0; x < 14; x += 2) C.px(x, 10, g4); C.line(0, 5, 13, 5, g4); C.line(13, 5, 13, 30, g4);
    C.rect(36, 32, 8, 1, g4); C.line(37, 33, 37, 37, g3); C.line(42, 33, 42, 37, g3);
  } else {   // cliffs (Spectral Point): Horizont, See, Abbruchkante mit Schraffur, Ziegenpfad
    C.line(0, 30, 47, 30, g3);
    for (let y = 33; y < 44; y += 4) for (let x = (y % 8) ? 1 : 5; x < 47; x += 8) C.line(x, y, x + 2, y, g2);
    const edge = (x) => Math.round(44 + x * 8 / 47 + (hash(x, 1, 7) < 0.3 ? 1 : 0));
    for (let x = 0; x < 48; x++) { const e = edge(x); C.px(x, e, g4); for (let y = e + 2; y < 64; y++) if ((x + y) % 4 === 0) C.px(x, y, g3); }
    for (let x = 1; x < 48; x += 3) C.px(x, edge(x) - 2, g4);
    C.line(6, 10, 7, 11, g4); C.line(8, 11, 9, 10, g4); C.line(12, 7, 13, 8, g4); C.line(14, 8, 15, 7, g4);
  }
}

// Haarform als Maske (Graphit-Stufen) und Füllung
function hairMask(h) {
  const M = new Set(), add = (x, y) => { if (x >= 0 && y >= 0 && x < W && y < H) M.add(y * W + x); };
  const top = CY - RY - h.top;
  for (let y = top; y <= Math.min(H - 1, CY - RY + h.side); y++) for (let x = CX - RX - h.vol - 1; x <= CX + RX + h.vol + 1; x++) {
    const a = RX + h.vol + 0.5, b = RY + h.top, inHead = ((x + 0.5 - CX) / a) ** 2 + ((y + 0.5 - (CY - 1)) / b) ** 2 <= 1;
    const face = inOval(x, y, RX - 0.5, RY - 0.5) && y >= (h.fringe || CY - RY + 5);
    const long = h.side > 26 && y > CY && (x < CX - RX + 2 || x > CX + RX - 2) && Math.abs(x - CX) <= RX + h.vol + 1;
    if (h.ridge && Math.abs(x - CX) > 2 && y < CY - 4) continue;
    if ((inHead && y <= CY - RY + h.side && !face) || long) add(x, y);
  }
  if (h.bun === 1) for (let y = top - 5; y < top + 1; y++) for (let x = CX - 3; x <= CX + 3; x++) if ((x - CX) ** 2 + (y - top + 2) ** 2 <= 9) add(x, y);
  if (h.bun === 2) for (const bx of [CX - 8, CX + 8]) for (let y = top - 4; y < top + 3; y++) for (let x = bx - 3; x <= bx + 3; x++) if ((x - bx) ** 2 + (y - top) ** 2 <= 8) add(x, y);
  if (h.braids) for (const bx of [CX - RX - 1, CX + RX + 1]) for (let y = CY; y < CY + 20; y++) { add(bx, y); add(bx + (y % 3 === 0 ? 1 : 0), y); }
  if (h.mullet) for (let y = CY + 6; y < CY + 18; y++) for (let x = CX - RX - 1; x <= CX + RX + 1; x++) if (x < CX - RX + 2 || x > CX + RX - 2) add(x, y);
  if (h.locks) for (let x = CX - RX - 3; x <= CX + RX + 3; x += 2) if (x < CX - RX + 1 || x > CX + RX - 1) for (let y = CY - 6; y < CY + 22; y++) add(x, y);
  return M;
}
function hairOutline(C, M, col) { for (const i of M) { const x = i % W, y = (i / W) | 0; if (!M.has(i - 1) || !M.has(i + 1) || !M.has(i - W) || !M.has(i + W)) C.px(x, y, col); } }
function hairFill(C, M, R, h) {
  for (const i of M) { const x = i % W, y = (i / W) | 0, edge = !M.has(i - 1) || !M.has(i + 1) || !M.has(i - W) || !M.has(i + W);
    let t = 3; if (edge) t = 0; else if (h.curl) t = ((x >> 1) + (y >> 1)) % 2 ? 2 : 4; else if (h.spiky) t = (x + y * 2) % 5 === 0 ? 1 : 3;
    else if (h.slick || h.part) t = (x === h.part) ? 1 : (y % 3 === 0 ? 4 : 3); else if (h.rows) t = (x % 3 === 0) ? 1 : 3; else if (h.locks) t = (x % 2) ? 2 : 3;
    if (!edge && x > CX + 3 && (x + y) % 2 === 0 && t > 1) t--;
    C.px(x, y, R[Math.max(0, Math.min(5, t))]); }
}

// Gesicht als Höhenlinien (Stufe 2; in Stufe 4 hell darunter)
function contours(C, light) {
  const c1 = light ? P.shade : P.ctr, c2 = light ? P.shade : P.ctrD, clip = (x, y) => inOval(x, y, RX - 1, RY - 1);
  for (let k = 0; k < 5; k++) C.ellipse(CX, CY + 3, 2 + 2 * k, 2.5 + 2.6 * k, k % 2 ? c2 : c1, 0, clip);
  C.ellipse(CX - 4, CY - 2, 2.2, 1.4, c2, 0, clip); C.ellipse(CX + 4, CY - 2, 2.2, 1.4, c2, 0, clip);
  if (!light) { for (const ex of [CX - 4, CX + 4]) { C.px(ex, CY - 4, c2); C.px(ex - 2, CY - 1, c1); C.px(ex + 2, CY - 1, c1); }
    C.px(CX, CY + 3, P.g5); C.px(CX - 1, CY + 3, P.ctrD); C.px(CX + 3, CY - 6, P.ctrD); }
  C.line(CX - 7, CY - 5, CX - 2, CY - 6, c2); C.line(CX + 2, CY - 6, CX + 7, CY - 5, c2);
  C.ellipse(CX, CY + 10, 4, 1.5, c1, 0, clip);
}

function features(C, v, full, M) {
  const { g3, g4, g5 } = P, R = rampOf(v.hc), brow = R[1];
  // Kiefer und Ohren (nicht über das Haar)
  C.ellipse(CX, CY, RX, RY, g4, 0, (x, y) => !(M && M.has(y * W + x)));
  for (const [ex, d] of [[CX - RX - 1, -1], [CX + RX, 1]]) { C.px(ex, CY - 1, g4); C.px(ex + d, CY, g4); C.px(ex + d, CY + 1, g4); C.px(ex, CY + 2, g4); }
  // Augen (Rowans blaue Augen erst in Stufe 4)
  for (const ex of [CX - 5, CX + 3]) { C.line(ex, CY - 2, ex + 2, CY - 2, g5); C.line(ex, CY - 1, ex + 2, CY - 1, g3); C.px(ex + 1, CY - 1, full ? P.eye : g5); if (full) C.px(ex + 1, CY - 2, P.eyeD); }
  C.line(CX - 6, CY - 5, CX - 2, CY - 5, brow); C.line(CX + 2, CY - 5, CX + 6, CY - 5, brow); C.px(CX - 6, CY - 4, brow); C.px(CX + 6, CY - 4, brow);
  // Nase und Mund
  C.line(CX, CY - 1, CX, CY + 3, g3); C.px(CX + 1, CY + 2, g4); C.px(CX - 1, CY + 4, g4); C.px(CX + 1, CY + 4, g4); C.px(CX, CY + 5, g3);
  C.line(CX - 3, CY + 7, CX + 3, CY + 7, g4); C.px(CX, CY + 6, g3); C.line(CX - 2, CY + 8, CX + 2, CY + 8, P.g2);
  // Hals, Schultern, Jacke mit Kragen
  C.line(CX - 3, CY + RY, CX - 3, CY + RY + 4, g4); C.line(CX + 3, CY + RY, CX + 3, CY + RY + 4, g4);
  C.line(CX - 3, CY + RY + 4, CX - 15, CY + RY + 12, g4); C.line(CX + 3, CY + RY + 4, CX + 15, CY + RY + 12, g4);
  C.line(CX - 15, CY + RY + 12, CX - 16, H - 1, g4); C.line(CX + 15, CY + RY + 12, CX + 16, H - 1, g4);
  C.line(CX - 3, CY + RY + 4, CX, CY + RY + 10, g4); C.line(CX + 3, CY + RY + 4, CX, CY + RY + 10, g4);
  C.line(CX - 6, CY + RY + 7, CX - 2, CY + RY + 15, g3); C.line(CX + 6, CY + RY + 7, CX + 2, CY + RY + 15, g3);
}
const bodyMask = (x, y) => { if (y < CY + RY) return false; if (y <= CY + RY + 4) return Math.abs(x - CX) <= 3;
  const w = Math.min(15, 3 + (y - CY - RY - 4) * 1.5); return Math.abs(x + 0.5 - CX) <= w + (y > CY + RY + 12 ? 1 : 0); };

function body4(C, v) {
  const col = v.col;
  for (let y = CY + RY + 4; y < H; y++) for (let x = 0; x < W; x++) if (bodyMask(x, y)) {
    const vneck = Math.abs(x + 0.5 - CX) < (y - CY - RY - 4) && y < CY + RY + 10;
    if (vneck) { C.px(x, y, P.paperD); continue; }
    const collar = Math.abs(x + 0.5 - CX) < (y - CY - RY - 2) && y < CY + RY + 14;
    if (col) C.px(x, y, collar ? P.g2 : ((x + y) % 2 && x > CX + 4 ? P.redD : P.red));
    else C.px(x, y, collar ? P.g1 : ((x + y) % 2 ? P.g2 : (x > CX + 4 ? P.g3 : P.paperD)));
  }
}
function shading(C, v) {
  for (let y = CY - RY; y <= CY + RY; y++) for (let x = CX - RX; x <= CX + RX; x++) {
    if (!inOval(x, y)) continue; const right = x > CX + 3, chin = y > CY + 9, nose = x === CX + 1 && y > CY - 1 && y < CY + 4;
    if (v.photo) { if ((x + y) % 2 === 0 && (x === CX - RX + 1 || x === CX + RX - 1)) C.px(x, y, P.shade); continue; }
    if ((right && (x + y) % 2 === 0) || (chin && (x + y) % 2 === 1) || nose) C.px(x, y, P.shade);
  }
}

function cardFrame(C) {
  for (let x = 0; x < W; x++) { C.px(x, 0, P.wood); C.px(x, H - 1, P.wood); C.px(x, 1, P.gold); C.px(x, H - 2, P.gold); }
  for (let y = 0; y < H; y++) { C.px(0, y, P.wood); C.px(W - 1, y, P.wood); C.px(1, y, P.gold); C.px(W - 2, y, P.gold); }
  C.rect(3, 2, W - 6, 5, P.wood); C.line(3, 7, W - 4, 7, P.gold); for (let x = 5; x < 24; x += 2) C.px(x, 4, P.goldL);
  C.rect(W - 8, 3, 3, 3, P.goldL); C.px(W - 7, 4, P.gold);
}
function stripes(C) {
  const cols = [P.berry, P.teal, P.yel, P.blue, P.rose];
  for (let k = 0; k < 5; k++) { const x0 = 3 + k * 2, x1 = W - 5 - k * 2, c = cols[k];
    for (let y = 9 + k; y < 28 - k; y++) { if ((y + k) % 3) { C.px(x0, y, c); C.px(x1, y, c); } } }
}

// Ein vollständiges Bild einer Stufe (Array von Farben, null = Papier)
function stageImg(v, k) {
  const C = canvasBuf(), h = HAIR[v.hair] || HAIR.hair_default, R = rampOf(v.hc);
  ground(C, v.g);
  if (k >= 4 && v.col) stripes(C);
  // Oval und Körper freiräumen
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inOval(x, y, RX + 1, RY + 1) || (k >= 3 && bodyMask(x, y))) C.B[y * W + x] = null;
  if (k >= 3) { const M = hairMask(h); for (const i of M) C.B[i] = null; }
  if (k === 1) C.ellipse(CX, CY, RX, RY, P.g3, 3);
  if (k === 2) { C.ellipse(CX, CY, RX, RY, P.g3); contours(C, false);
    for (let y = CY + RY + 2; y < CY + RY + 14; y += 3) C.line(CX - 2 - (y - CY - RY) , y, CX + 2 + (y - CY - RY), y, P.ctr, 3); }
  if (k === 3) { contours(C, false); const M = hairMask(h); hairOutline(C, M, R[2]); features(C, v, false, M); }
  if (k >= 4) {
    body4(C, v); shading(C, v); if (!v.photo) contours(C, true);
    const M = hairMask(h); hairFill(C, M, R, h); features(C, v, true, M);
    if (v.photo) { C.px(CX - 4, CY - 3, P.g1); C.px(CX + 4, CY - 3, P.g1); }
    cardFrame(C);
  }
  if (k < 4) {   // Vermessungsrand: Ticks oben und links, Nordpfeil
    for (let x = 0; x < W; x += 4) C.px(x, 0, P.g2); for (let y = 0; y < H; y += 4) C.px(0, y, P.g2);
    C.line(W - 4, 2, W - 4, 7, P.g4); C.px(W - 5, 3, P.g4); C.px(W - 3, 3, P.g4);
  }
  return C.B;
}
const CACHE = new Map();
function imgFor(v, k) { const key = [k, v.g, v.hair, v.hc, v.col ? 1 : 0, v.photo ? 1 : 0].join("|"); let r = CACHE.get(key); if (!r) { r = stageImg(v, k); CACHE.set(key, r); if (CACHE.size > 40) CACHE.delete(CACHE.keys().next().value); } return r; }
// Bild zu einem Punktestand: Stufe k ganz, dazu ein Anteil der Pixel von Stufe k+1 (fester Zufall je Pixel, oben zuerst)
function render(v) {
  if (v.mode === "ed") return monkeyImg();
  const p = Math.max(0, Math.min(TH[3], v.p)), k = v.photo ? 4 : stageOf(p);
  const A = imgFor(v, k); if (k >= 4) return A;
  const frac = (p - TH[k - 1]) / (TH[k] - TH[k - 1]); if (frac <= 0) return A;
  const B = imgFor(v, k + 1), out = A.slice();
  for (let i = 0; i < out.length; i++) if (A[i] !== B[i]) { const x = i % W, y = (i / W) | 0; if ((y / H) * 0.55 + hash(x, y, k) * 0.45 < frac) out[i] = B[i]; }
  return out;
}
// Eds Bild: ein Affe mit Hut (Monkee Rodeo), in Viktors Strich
function monkeyImg() {
  const C = canvasBuf(), { g2, g3, g4, g5 } = P;
  ground(C, "cliffs"); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (inOval(x, y, 15, 17)) C.B[y * W + x] = null;
  C.ellipse(CX, CY + 2, 11, 12, g4); C.ellipse(CX - 12, CY, 3, 4, g4); C.ellipse(CX + 12, CY, 3, 4, g4);
  C.ellipse(CX, CY + 6, 7, 5, g3); C.px(CX - 2, CY + 5, g5); C.px(CX + 2, CY + 5, g5); C.line(CX - 3, CY + 9, CX + 3, CY + 9, g4);
  C.rect(CX - 5, CY - 1, 2, 2, g5); C.rect(CX + 4, CY - 1, 2, 2, g5);
  for (let y = CY - 6; y < CY + 1; y++) for (let x = CX - 10; x <= CX + 10; x++) if ((x + y) % 2 === 0 && !inOval(x, y - 6, 8, 5) && inOval(x, y, 11, 12)) C.px(x, y, g2);
  // Cowboyhut mit breiter Krempe
  C.line(CX - 16, CY - 9, CX + 16, CY - 9, g5); C.line(CX - 15, CY - 8, CX + 15, CY - 8, g4); C.px(CX - 17, CY - 10, g5); C.px(CX + 17, CY - 10, g5);
  C.rect(CX - 7, CY - 17, 15, 8, g4); C.rect(CX - 6, CY - 16, 13, 6, g3); C.line(CX - 6, CY - 11, CX + 7, CY - 11, g5); C.px(CX, CY - 17, g2);
  return C.B;
}
// Wandfassung (12 × 16 Kartenpixel): Blatt mit Boden und Oval; nach A/B gefülltes Gesicht, nach C ein roter Haken in der Ecke
function wallSprite(g, v, night) {
  const D = night ? { K: "#170b28", p: "#7e7d9b", g: "#535353", d: "#282834", h: "#535353", r: "#291f3d" } : { K: "#12101f", p: "#f7e0b5", g: "#7f7f7f", d: "#323232", h: "#6e4421", r: "#ef2929" };
  const f = (x, y, w, h, k) => { g.fillStyle = D[k]; g.fillRect(x, y, w, h); };
  g.clearRect(0, 0, 12, 16);
  f(0, 1, 12, 15, "K"); f(1, 2, 10, 13, "p"); f(5, 0, 2, 2, "r");
  f(1, 11, 10, 1, "g"); f(2, 13, 3, 1, "g"); f(7, 12, 3, 1, "g");
  const filled = v && (v.end === "A" || v.end === "B");
  if (filled) { f(4, 3, 4, 1, "h"); f(3, 4, 1, 3, "h"); f(8, 4, 1, 3, "h"); f(4, 4, 4, 4, "p"); f(4, 5, 1, 1, "d"); f(7, 5, 1, 1, "d"); f(5, 7, 2, 1, "g"); f(4, 8, 4, 1, "g"); }
  else { f(4, 3, 4, 1, "g"); f(3, 4, 1, 4, "g"); f(8, 4, 1, 4, "g"); f(4, 8, 4, 1, "g"); }
  if (v && v.end === "C") { f(9, 3, 1, 1, "r"); f(10, 2, 1, 1, "r"); }
}

function blit(g, ox, oy, k, B) { for (let i = 0; i < B.length; i++) { const c = B[i] || P.paper; g.fillStyle = c; g.fillRect(ox + (i % W) * k, oy + ((i / W) | 0) * k, k, k); } }

// ═══════════════ Die Oberfläche ═══════════════
const SND = (typeof location !== "undefined" && location.pathname.indexOf("/academy") >= 0) ? "/sounds/" : "sounds/";
function snd(name, vol, rate) {
  try { if (typeof audioOn !== "undefined" && (!audioOn || !audioUnlocked)) return;
    const a = new Audio(SND + name + ".ogg"); a.volume = Math.max(0, Math.min(1, vol == null ? 0.4 : vol)); a.playbackRate = rate || 1; a.preservesPitch = false;
    const q = a.play(); if (q && q.catch) q.catch(() => {}); } catch (e) {}
}
const GL = {
  A: [".#.", "#.#", "###", "#.#", "#.#"], B: ["##.", "#.#", "##.", "#.#", "##."], C: [".##", "#..", "#..", "#..", ".##"], D: ["##.", "#.#", "#.#", "#.#", "##."],
  E: ["###", "#..", "##.", "#..", "###"], F: ["###", "#..", "##.", "#..", "#.."], G: [".##", "#..", "#.#", "#.#", ".##"], H: ["#.#", "#.#", "###", "#.#", "#.#"],
  I: ["###", ".#.", ".#.", ".#.", "###"], J: ["..#", "..#", "..#", "#.#", ".#."], K: ["#.#", "#.#", "##.", "#.#", "#.#"], L: ["#..", "#..", "#..", "#..", "###"],
  M: ["#.#", "###", "###", "#.#", "#.#"], N: ["##.", "#.#", "#.#", "#.#", "#.#"], O: [".#.", "#.#", "#.#", "#.#", ".#."], P: ["##.", "#.#", "##.", "#..", "#.."],
  Q: [".#.", "#.#", "#.#", "##.", ".##"], R: ["##.", "#.#", "##.", "#.#", "#.#"], S: [".##", "#..", ".#.", "..#", "##."], T: ["###", ".#.", ".#.", ".#.", ".#."],
  U: ["#.#", "#.#", "#.#", "#.#", "###"], V: ["#.#", "#.#", "#.#", "#.#", ".#."], W: ["#.#", "#.#", "###", "###", "#.#"], X: ["#.#", "#.#", ".#.", "#.#", "#.#"],
  Y: ["#.#", "#.#", ".#.", ".#.", ".#."], Z: ["###", "..#", ".#.", "#..", "###"],
  "0": ["###", "#.#", "#.#", "#.#", "###"], "1": [".#.", "##.", ".#.", ".#.", "###"], "2": ["##.", "..#", ".#.", "#..", "###"], "3": ["##.", "..#", ".#.", "..#", "##."],
  "4": ["#.#", "#.#", "###", "..#", "..#"], "5": ["###", "#..", "##.", "..#", "##."], "6": [".##", "#..", "###", "#.#", "###"], "7": ["###", "..#", ".#.", ".#.", ".#."],
  "8": ["###", "#.#", "###", "#.#", "###"], "9": ["###", "#.#", "###", "..#", "##."], ".": ["...", "...", "...", "...", ".#."], " ": ["...", "...", "...", "...", "..."]
};
const R_ = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
const text = (g, x, y, t, col) => { t = String(t).toUpperCase(); for (let i = 0; i < t.length; i++) { const gl = (GL[t[i]] || GL[" "]).join(""); for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (gl[r * 3 + c] === "#") R_(g, x + i * 4 + c, y + r, 1, 1, col); } };
const cellOf = (CW, CH) => {
  let cell = 3;
  try { const mc = document.querySelector("#mapRoot canvas"); if (mc && mc.width) cell = Math.round(mc.getBoundingClientRect().width / mc.width); } catch (e) {}
  return Math.max(2, Math.min(Math.max(3, cell || 3), Math.floor((Math.max(innerWidth, 320) - 60) / CW), Math.floor((Math.max(innerHeight, 400) - 220) / CH) || 2));
};
const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const CW = 64, CH = 84, OX = 8, OY = 10;
const CLOSE = { x: CW - 12, y: 0, w: 12, h: 12 };
const inR = (r, x, y) => x >= r.x - 1 && x < r.x + r.w + 1 && y >= r.y - 1 && y < r.y + r.h + 1;
const gray = (B) => B.map((c) => { if (!c) return null; const n = parseInt(c.slice(1), 16), l = ((n >> 16) * 3 + ((n >> 8) & 255) * 6 + (n & 255)) / 10;
  return l > 220 ? P.g1 : l > 150 ? P.g2 : l > 110 ? P.g3 : l > 70 ? P.g4 : P.g5; });

function open(s, o) {
  if (!hasDOM) return Promise.resolve(null);
  return new Promise((resolve) => {
    const ov = document.getElementById("overlay"); if (!ov) return resolve(null);
    const v = peek(s) || {}, mode = o.mode || "drawing";
    let view = viewOf(s);
    if (mode === "ed") view = Object.assign({}, view, { mode: "ed" });
    // An der Wand hängt bis zur Abgabe sein altes Blatt (Klippenpfad, leeres Oval), danach das abgegebene
    if (mode === "wall" && !v.end) view = { p: 0, g: "cliffs", hair: "hair_default", hc: null, col: false, photo: false, end: "" };
    if (mode === "wall" && v.end === "C") view = Object.assign({}, view, { p: 0, photo: false });
    if (mode === "study") { const s2 = v.s2 || {}; view = { p: TH[1], g: s2.g || view.g, hair: s2.hair || view.hair, hc: s2.hc || null, col: false, photo: false }; }
    if (mode === "photo") view = Object.assign({}, view, { p: TH[3], photo: true, col: false, g: "shop", gray: true });
    const target = view.p, from = o.grow ? Math.min(target, v.shown === 99 ? target : (v.shown || 0)) : target;
    const grows = o.grow && from < target && !view.photo;
    const stA = stageOf(from), stB = stageOf(target);
    const cell = cellOf(CW, CH);
    ov.hidden = false;
    const title = o.title || (mode === "ed" ? "Ed, by Viktor" : mode === "study" ? "Viktor's Survey" : mode === "photo" ? "Holm Portrait" : mode === "wall" ? ((s && s.flags && s.flags.met_viktor) ? "Viktor's sheet" : "On the critique wall") : "Viktor's drawing");
    ov.innerHTML = '<div style="max-width:min(96vw,' + Math.max(420, CW * cell + 40) + 'px);margin:0 auto"><h2>' + esc(title) + '</h2>'
      + '<div id="vkCv"></div><p id="vkInfo" style="min-height:3em;margin:12px 0 6px"></p></div>';
    const c = document.createElement("canvas"); c.width = CW; c.height = CH; const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    c.style.cssText = "display:block;margin:0 auto;image-rendering:pixelated;cursor:pointer;touch-action:none;width:" + CW * cell + "px;height:" + CH * cell + "px;box-shadow:0 0 0 3px " + P.frame + ",0 0 0 6px " + P.wood + ",0 0 0 9px " + P.frame;
    c.dataset.ppPx = "aus";
    document.getElementById("vkCv").appendChild(c);
    const info = (t) => { const el = document.getElementById("vkInfo"); if (el) el.innerHTML = esc(t); };
    const st0 = { p: from, hoverX: false, frame: 0, done: !grows };
    const FRAMES = 48;
    const draw = () => {
      R_(g, 0, 0, CW, CH, P.wood); for (let y = 0; y < CH; y += 5) R_(g, 0, y, CW, 1, "#5a341a");
      R_(g, OX - 2, OY - 2, W + 4, H + 4, P.K); R_(g, OX - 1, OY - 1, W + 2, H + 2, P.paperD);
      let B = render(Object.assign({}, view, { p: st0.p }));
      if (view.gray) B = gray(B);
      blit(g, OX, OY, 1, B);
      // Bildunterschrift in Viktors Druckbuchstaben (Studie: Gitter, Tag, Vermesser)
      if (mode === "study") { const s2 = v.s2 || {}; text(g, 4, OY + H + 2, (GROUNDS[s2.g] || GROUNDS.cliffs).grid, P.paperD); text(g, 40, OY + H + 2, "D" + (s2.day || ""), P.paperD); }
      else if (mode === "photo") text(g, 4, OY + H + 2, "HOLM PHOTO", P.paperD);
      else text(g, 4, OY + H + 2, mode === "ed" ? "E. VENTURE" : "V. HALE", P.paperD);
      if (mode === "study") text(g, 4, 2, "SURVEYED BY", P.paperD);
      R_(g, CLOSE.x, CLOSE.y, CLOSE.w, CLOSE.h, st0.hoverX ? P.yel : P.K); R_(g, CLOSE.x + 1, CLOSE.y + 1, CLOSE.w - 2, CLOSE.h - 2, P.paperD); text(g, CLOSE.x + 4, CLOSE.y + 3, "X", P.g5);
    };
    const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * CW, (e.clientY - r.top) / r.height * CH]; };
    c.onpointermove = (e) => { const [x, y] = at(e), h = inR(CLOSE, x, y); if (h !== st0.hoverX) { st0.hoverX = h; draw(); } };
    c.onpointerleave = () => { if (st0.hoverX) { st0.hoverX = false; draw(); } };
    c.onpointerdown = (e) => { const [x, y] = at(e); if (inR(CLOSE, x, y)) { end(); return; } if (!st0.done) finish(); else end(); };
    const capt = o.caption || null;
    const finish = () => { if (st0.done) return; st0.done = true; st0.p = target; clearInterval(tick); if (stB > stA) snd("reveal", 0.3, 1); draw(); if (capt) info(capt); };
    let tick = null;
    if (grows) {
      info(o.during || "Pencil on tracing paper. He doesn't look at the sheet much. He looks at you.");
      tick = setInterval(() => { st0.frame++; st0.p = from + (target - from) * Math.min(1, st0.frame / FRAMES);
        if (st0.frame % 5 === 1) snd("draw", 0.1, 1.7 + (st0.frame % 3) * 0.15);
        draw(); if (st0.frame >= FRAMES) finish(); }, 33);
    } else if (capt) info(capt);
    const outside = (e) => { if (e.target === ov) end(); };
    const key = (e) => { if (e.key === "Escape") { e.preventDefault(); end(); } };
    let closed = false;
    function end() { if (closed) return; closed = true; clearInterval(tick); snd("discard", 0.25, 0.9); document.removeEventListener("keydown", key, true);
      ov.removeEventListener("pointerdown", outside); ov.hidden = true; ov.innerHTML = "";
      LAST = { mode, stage: stB, grew: grows };
      if (window.__ppLikeness) window.__ppLikeness._live = false; resolve(LAST); }
    document.addEventListener("keydown", key, true); ov.addEventListener("pointerdown", outside);
    snd("booster_strip", 0.3, 1.15);
    draw();
    const scr = (x, y) => { const r = c.getBoundingClientRect(); return [r.left + (x + 0.5) / CW * r.width, r.top + (y + 0.5) / CH * r.height]; };
    window.__ppLikeness = { _live: true, done: () => st0.done, close: () => scr(CLOSE.x + CLOSE.w / 2, CLOSE.y + CLOSE.h / 2), mid: () => scr(OX + W / 2, OY + H / 2), stage: () => stB };
  });
}

// ═══════════════ Kritikwand im Design Lab (nur im Browser) ═══════════════
if (!hasDOM) return;
(function () {
  const LAB = "The Design Lab", PX = 64, FOOT = 40, SW = 12, SH = 16;   // mittleres Pinbrett der Kritikwand (i_notice bei x 64; vor dem dritten steht der Topfbaum)
  const up = (s) => !!s && (s.day || 1) >= WALL_FROM;
  const mk = () => { const c = document.createElement("canvas"); c.width = SW; c.height = SH; c.setAttribute("data-pp-px", "aus"); return c; };
  const cv = { day: null, night: null }; let sig = "", MAP = null;
  const redraw = () => { if (!cv.day) return; const s = cur(null), v = peek(s) || {}, k = (up(s) ? 1 : 0) + "|" + (v.end || "");
    if (k === sig) return; sig = k;
    for (const [c, n] of [[cv.day, false], [cv.night, true]]) { const g = c.getContext("2d"); g.clearRect(0, 0, SW, SH); if (up(s)) wallSprite(g, v, n); }
    cv.day.ppVer = (cv.day.ppVer || 0) + 1; cv.night.ppVer = (cv.night.ppVer || 0) + 1; };
  (window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
    if (!D || !D.maps || !D.names || !D.ometa || D.__viktorSheet) return D;
    for (const [id, m] of Object.entries(D.maps)) if (m && m.inside && m.name === LAB) MAP = id;
    const m = MAP && D.maps[MAP]; if (!m || !Array.isArray(m.objs)) return D; D.__viktorSheet = true;
    cv.day = mk(); cv.night = mk(); sig = ""; redraw();
    // Das Pinbrett darunter bekommt eine eigene Kopie seines Sprites ohne Blick-Text: sonst gewinnt sein „Club posters …“ den Klick
    // auf das Blatt (die Karte nimmt das nächstgelegene Ziel, und die Brettmitte liegt mitten im Blatt). Aussehen bleibt gleich.
    const bi = m.objs.findIndex(o => Math.abs(o[1] - PX) <= 2 && /^i_notice|^noticeboard/.test(D.names[o[0]] || ""));
    if (bi >= 0) { const o0 = m.objs[bi][0], j = D.names.length; D.names.push("vk_crit_board"); D.ometa.push(D.ometa[o0].slice());
      if (D.ometaP) for (const L of Object.values(D.ometaP)) if (L && L[o0]) L[j] = L[o0].slice();
      m.objs[bi] = [j].concat(m.objs[bi].slice(1)); }
    const i = D.names.length; D.names.push("viktor_sheet");
    D.ometa.push([0, 0, SW, SH, 0, 0, 1, 0, SW >> 1, null, null, cv.day]);
    if (D.ometaP && D.ometaP[4]) D.ometaP[4][i] = [0, 0, SW, SH, 0, 0, 1, 0, SW >> 1, null, null, cv.night];
    m.objs.push([i, PX, FOOT]);
    return D;
  });
  setInterval(() => { try { redraw(); } catch (e) {} }, 1000);
  (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
    const s = cur(null); if (!MAP || !up(s)) return [];
    const met = !!(s && s.flags && s.flags.met_viktor);   // Namen erst nach dem Kennenlernen
    return [{ id: "design_lab:viktor_sheet", label: met ? "Viktor's sheet" : "A sheet with an empty oval", map: MAP, tx: PX >> 4, ty: 2, px: PX, wpx: SW + 4, hpx: SH + 4, lid: "design_lab",
      action: { id: "viktor_sheet", scene: "q_viktor_wall" } }];
  });
  // Pockets › Survey: die Höhenlinien-Studie und Gretas Abzug (nur Anzeige, solange Rowan sie hat)
  const has = (n) => { const s = cur(null); return !!s && ((s.items || {})[n] || 0) > 0; };
  (window.PPPocketsExtra = window.PPPocketsExtra || []).push({ id: "survey", label: "Survey", after: "bag",
    show: () => has(STUDY) || has(PHOTO),
    count: () => null,
    html: () => '<div class="pk-survey" style="text-align:center">'
      + (has(STUDY) ? '<p>Your face as contour lines, on Viktor\'s tracing paper. Grid reference, date, and in small capitals: SURVEYED BY V. HALE.</p><div data-vk="study"></div>' : '')
      + (has(PHOTO) ? '<p>Greta Holm\'s print: black and white, window light, no flash.</p><div data-vk="photo"></div>' : '') + '</div>',
    bind: (o) => {
      o.querySelectorAll("[data-vk]").forEach((el) => {
        const mode = el.dataset.vk, s = cur(null), v = peek(s) || {}, k = 3;
        const c = document.createElement("canvas"); c.width = W; c.height = H; c.dataset.ppPx = "aus";
        c.style.cssText = "image-rendering:pixelated;width:" + W * k + "px;height:" + H * k + "px;box-shadow:0 0 0 3px " + P.frame + ",0 0 0 6px " + P.paperD + ",0 0 0 9px " + P.frame + ";margin:12px";
        const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
        let view = viewOf(s);
        if (mode === "study") { const s2 = v.s2 || {}; view = { p: TH[1], g: s2.g || view.g, hair: s2.hair || view.hair, hc: s2.hc || null, col: false, photo: false }; blit(g, 0, 0, 1, render(view)); }
        else blit(g, 0, 0, 1, gray(render(Object.assign({}, view, { p: TH[3], photo: true, col: false, g: "shop" }))));
        el.appendChild(c);
      });
    } });
})();
})(defineWorld, defineScene);
</script>
