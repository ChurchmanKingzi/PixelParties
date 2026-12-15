<script>/* 71-q-inya-hutch.js */
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Kiste, Stall, Kräuter, Wildkaninchen und Mamas Bettwäsche-Runde (Quest „Under the Bunk“, 71-q-inya.js;
// QUESTS.md › Inya, [NEU]). Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“): Wildkaninchen grasen schon immer in der
// Dämmerung an Dünen und Wiesen (ab Woche 1); die Apfelkiste steht nur während der Quest unter Inyas Bett; der Stall hinter Mamas
// Küche steht ab Questende. Alles als Laufzeit-Sprites in Kartenpixeln (Pixelart, Palettenfarben, Tag-/Dämmerungs-/Nachtfassung wie
// 71-q-sunny-board.js). Story-Dateien müssen diese Datei NICHT lesen.
//
// WAS HIER LEBT
//   · Die Apfelkiste (Karte „Bungalow 3“, commons__2): halb unter Inyas Bett (dem roten, links), solange STORY.hutch.at(s) === "bunk".
//   · Der Stall (Außenkarte „The Commons“, hinter Bungalow 1, Mamas Küche, links an der Rückwand unter dem Felsen): der alte
//     Auslauf „from before the fox“. Rückwirkend steht er immer da, leer, ohne Dach (nur Sparren, ein loses Brett, Löcher im Draht);
//     solange STORY.hutch.at(s) === "stall" mit Baylees neuem Plankendach, Heu und Napf. Drinnen sitzt Commodore (bei Tag und in der
//     Dämmerung; nachts ist er im Kasten).
//   · Wildkaninchen: kleine Gruppen an Dünen und Wiesen (Commons: Wiese hinter der Reihe, Dünenwiese am Strand, Dünenrand im Osten;
//     Sandpiper Spit, Shepherd's Rest, Mulligan Fields). Nur in der Dämmerung sichtbar (Kartenphase 3: 05:00–07:00 und 17:30–21:00,
//     map-anim.js tone 1), sonst leer. Animation über ppMapAnim.hook in ganzen Kartenpixeln (eine Zelle = ein Kartenpixel, wie die
//     Karte selbst) im Takt von etwa 8 Bildern/s: sitzen, grasen, Ohrenzucken, selten ein Hopser von zwei Pixeln.
//     Ton: bewusst stumm (Dauerkulisse wie die übrigen Kartenanimationen in map-anim.js; ein Kaninchen, das zwei Pixel hoppelt,
//     macht kein Geräusch).
//   · Kräuter: Löwenzahn und Spitzwegerich als Fundstellen auf der Wiese hinter der Reihe (Muster wie 48-finds.js, versteckte Spots
//     „Something green“), täglich neu, je Stelle einmal am Tag, nur solange die Quest sammeln lässt (forage). Vorrat höchstens sechs.
//   · Mamas Bettwäsche-Runde: Montags und donnerstags ab acht zieht Mama Odalys die Betten ab, Bungalow für Bungalow, zwanzig Minuten
//     je Haus; montags von zwei bis sieben, donnerstags von sieben bis zwei (Bungalow 1 ist ihre Küche, 8 die Wäscherei). Die Liste
//     hängt mit Kreide an ihrer Küchentür.
//
// SCHNITTSTELLE (STORY.hutch)
//   at(s)                     "bunk" | "stall" | null        put(where)   Schritt: Kiste/Stall setzen (null = nichts)
//   forage(on)                Schritt: Kräuterstellen an/aus herbs(s)      Vorrat (Bündel)        use(n)   Schritt: n Bündel verfüttern
//   picked(s)                 Bündel, die Rowan je gepflückt hat      kind(s)  "dandelion" | "plantain": was er zuletzt gepflückt hat
//   round(day)                Mamas Runde an diesem Tag oder null: { dir: 1 | -1, order: [Bungalows], at(b) → Minute, end }
//   roundText(day)            die Kreideliste an der Küchentür (Großbuchstaben, Zahlen in Worten)
//   CRATE, STALL              { map, tx, ty } der Kiste bzw. des Stalls (für Spots der Story-Datei)
// SPIELSTAND (nur hier geschrieben): s.vars.hutch = { at, forage, herbs, picked, kind, took: { "<Tag>:<Stelle>": 1 } }.
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const peek = (s) => { s = cur(s); return (s && s.vars && s.vars.hutch) || {}; };
const HV = (s) => { s.vars = s.vars || {}; return s.vars.hutch || (s.vars.hutch = {}); };
const DOWOF = (d) => ((d - 1) % 7 + 7) % 7;                          // 0 = Montag (Tag 1 ist ein Montag)
const NUMW = ["", "ONE", "TWO", "THREE", "FOUR", "FIVE", "SIX", "SEVEN", "EIGHT"];
// Mamas Runde: Montag vorwärts, Donnerstag rückwärts; ab acht, zwanzig Minuten je Haus
function round(d) {
  const w = DOWOF(d), dir = w === 0 ? 1 : w === 3 ? -1 : 0;
  if (!dir) return null;
  const order = dir > 0 ? [2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2];
  return { dir, order, at: (b) => order.indexOf(b) < 0 ? null : 480 + 20 * order.indexOf(b), end: 480 + 20 * order.length };
}
const roundText = (d) => { const r = round(d); if (!r) return "";
  return "SHEETS. " + (r.dir > 0 ? "MONDAY" : "THURSDAY") + ". " + r.order.map(b => NUMW[b]).join(", ") + ". FROM EIGHT. TWENTY MINUTES A HOUSE."; };
const CRATE = { map: "commons__2", tx: 6, ty: 4 }, STALL = { map: "commons", tx: 6, ty: 18 };
const MAXH = 6;
STORY.hutch = {
  at: (s) => peek(s).at || null,
  put: (where) => ({ run: (s) => { HV(s).at = where || null; }, _h: ["hutch_put", where] }),
  forage: (on) => ({ run: (s) => { HV(s).forage = !!on; }, _h: ["hutch_forage", !!on] }),
  herbs: (s) => peek(s).herbs || 0,
  use: (n) => ({ run: (s) => { const h = HV(s); h.herbs = Math.max(0, (h.herbs || 0) - (n || 1)); }, _h: ["hutch_use", n || 1] }),
  picked: (s) => peek(s).picked || 0,
  kind: (s) => peek(s).kind || "dandelion",
  round, roundText, CRATE, STALL
};

// ═══════════════ Kräuter pflücken (Fundstellen auf der Wiese hinter der Reihe) ═══════════════
// Vier Stellen, täglich zwei davon (wechselnd; gerade Stellen Löwenzahn, ungerade Spitzwegerich, also von Tag zu Tag abwechselnd); je Stelle einmal am Tag. Texte je Stelle und Tag im Wechsel, damit sich nichts
// wortgleich wiederholt, wenn Rowan mehrere Tage sammelt.
const HERB_AT = [[40, 11], [46, 13], [52, 11], [50, 8]];
const TODAY = (d) => { const k = d % 4; return [k, (k + 2) % 4]; };
const HERB_TXT = [
  ["Dandelions, three good heads in a clump, the leaves flat to the ground like they're hiding from somebody. You pick the leaves and leave the root.",
   "A spread of dandelion under the long grass, leaves as long as your hand. You take a handful and shake the ants off."],
  ["Plantain, the ribbed kind, standing up out of the meadow in little spears. You pick a fistful of the leaves.",
   "Ribwort plantain along a dry patch, leaves like gray-green tongues with lines down them. You take the young ones."],
  ["A ring of dandelions round an old fence post. Two of them have already gone to clocks. You leave those and take the leaves.",
   "Dandelions in the damp hollow, bigger than the ones up the slope. You pick until your fingers are sticky."],
  ["Plantain in the trodden grass where everybody cuts across, tough and flat. You pick the cleanest leaves you can find.",
   "A clump of plantain between two molehills. You take a handful and leave the flower spikes for the bees."]
];
const took = (s, d, k) => !!((peek(s).took || {})[d + ":" + k]);
for (let k = 0; k < HERB_AT.length; k++) {
  scene("hutch_herb_" + k, { steps: [
    { text: (s) => HERB_TXT[k][(s.day >> 2) % 2] },
    { when: (s) => (peek(s).herbs || 0) >= MAXH, text: "Your pockets are already green. Any more and they'll wilt before dusk." },
    { run: (s) => { const h = HV(s); h.took = h.took || {};
      for (const key of Object.keys(h.took)) if (+key.split(":")[0] < s.day - 1) delete h.took[key];   // alte Tage aufräumen
      h.took[s.day + ":" + k] = 1;
      if ((h.herbs || 0) < MAXH) { h.herbs = (h.herbs || 0) + 1; h.picked = (h.picked || 0) + 1; h.kind = k % 2 ? "plantain" : "dandelion"; } } }
  ] });
}

// ═══════════════ Auf der Karte (nur im Browser) ═══════════════
if (typeof window === "undefined" || typeof document === "undefined") return;
(window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
  const s = cur(null); if (!s || !peek(s).forage) return [];
  return TODAY(s.day).filter(k => !took(s, s.day, k)).map(k => ({ id: "hutch:herb" + k, label: "Something green", map: "commons",
    tx: HERB_AT[k][0], ty: HERB_AT[k][1], hidden: true, lid: "commons_beach", action: { id: "hutch_herb_" + k, scene: "hutch_herb_" + k } }));
});

const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.setAttribute("data-pp-px", "aus"); return c; };
const pen = (c, C) => { const g = c.getContext("2d"); return (x, y, w, h, k) => { if (!C[k]) return; g.fillStyle = C[k]; g.fillRect(x, y, w, h); }; };

// ── Die Apfelkiste (16 × 9, flach: das Bett liegt über ihrer linken Hälfte) ──
// Umriss, Latten dunkel/mittel/hell, Schablonenrot, Handtuch dunkel/hell, Heu hell/dunkel
const CR_C = { k: "#141414", w: "#4a2a10", W: "#784437", l: "#b06746", r: "#9d342f", t: "#405f8c", T: "#4e82cb", h: "#e0c085", H: "#ca874e" };
const CW = 16, CH = 9;
function paintCrate(c) {
  const f = pen(c, CR_C); c.getContext("2d").clearRect(0, 0, CW, CH);
  f(0, 1, CW, CH - 1, "k");
  for (const y of [2, 5]) { f(1, y, CW - 2, 2, "W"); f(1, y, CW - 2, 1, "l"); }
  f(1, 4, CW - 2, 1, "w"); f(1, 7, CW - 2, 1, "w");
  f(1, 2, 1, 6, "w"); f(CW - 2, 2, 1, 6, "w");
  f(9, 5, 3, 1, "r");                                                  // Schablone („OLD ORCHARD“, zu klein zum Lesen)
  f(2, 0, 2, 2, "h"); f(5, 0, 1, 2, "H"); f(12, 0, 2, 1, "h"); f(14, 1, 1, 1, "H");   // Heu oben heraus
  f(9, 1, 6, 2, "t"); f(10, 1, 4, 1, "T"); f(13, 3, 2, 2, "t");        // Handtuch über der rechten Ecke
}
// ── Der Stall (28 × 22): Pfosten, Maschendraht im 2×2-Raster, Heu, Plankendach mit Teerstreifen, Commodore links drinnen ──
const ST_DAY = { k: "#141414", w: "#4a2a10", W: "#784437", l: "#b06746", m: "#929292", M: "#686868", s: "#282834", r: "#68332a", R: "#8e503a",
  h: "#e0c085", H: "#ca874e", D: "#6b4a2a", F: "#886c44", L: "#a89370", E: "#141414", X: "#e6e6e6", a: "#405f8c" };
const ST_DUSK = { k: "#08060c", w: "#311402", W: "#5a341a", l: "#784437", m: "#686868", M: "#3e3e51", s: "#1a1a2e", r: "#4b1021", R: "#68332a",
  h: "#a89370", H: "#8e503a", D: "#5a341a", F: "#6b4a2a", L: "#686868", E: "#08060c", X: "#9aa3b6", a: "#282834" };
const ST_NIGHT = { k: "#08060c", w: "#1f0f04", W: "#222222", l: "#393123", m: "#3e3e51", M: "#282834", s: "#12101f", r: "#27180c", R: "#393123",
  h: "#535353", H: "#68332a", D: "#222222", F: "#393123", L: "#3e3e51", E: "#08060c", X: "#59606e", a: "#12101f" };
const SW = 28, SH = 22;
// ruin = der alte Auslauf vor der Quest: kein Dach (Sparren, ein loses Brett), kein Heu, kein Napf, Löcher im Draht
function paintStall(c, C, inside, ruin) {
  const f = pen(c, C); c.getContext("2d").clearRect(0, 0, SW, SH);
  if (ruin) {
    f(0, 4, SW, 2, "k"); f(1, 4, SW - 2, 1, "w");                       // Firstbalken
    for (let x = 3; x < SW - 2; x += 6) { f(x, 1, 1, 3, "k"); f(x, 2, 1, 2, "w"); }   // Sparrenstümpfe
    f(14, 2, 8, 2, "k"); f(15, 2, 6, 1, "R");                           // ein loses Brett, schief liegengeblieben
    f(21, 3, 1, 1, "k");
  } else {
  // Dach: zwei Plankenreihen, vorn überstehend, ein Teerstreifen
  f(0, 0, SW, 6, "k"); f(1, 1, SW - 2, 2, "R"); f(1, 3, SW - 2, 2, "r"); f(1, 1, SW - 2, 1, "l");
  for (let x = 4; x < SW - 2; x += 6) f(x, 1, 1, 4, "w");
  }
  f(1, 5, SW - 2, 1, "s");
  // Kasten: Rahmen, links der Schlafkasten aus Holz, rechts der Drahtauslauf
  f(1, 6, SW - 2, SH - 7, "k"); f(2, 6, SW - 4, SH - 9, "s");
  f(2, 6, 9, SH - 9, "W"); f(2, 6, 9, 1, "l"); f(10, 6, 1, SH - 9, "w"); f(5, 10, 4, 5, "s");   // Schlafkasten mit Schlupfloch
  if (!ruin) {
    f(11, 16, SW - 13, 3, "h"); f(13, 15, 3, 1, "h"); f(20, 15, 2, 1, "H"); f(24, 17, 2, 1, "H");  // Heu im Auslauf
    f(22, 17, 3, 1, "a");                                              // Wassernapf
  }
  if (inside) {                                                        // Commodore, sitzend, nach links (zum Kasten hin)
    f(14, 10, 1, 2, "D"); f(15, 10, 1, 2, "D");                         // Ohren
    f(13, 12, 3, 2, "F"); f(13, 12, 1, 1, "E");                         // Kopf mit Auge
    f(14, 13, 5, 3, "F"); f(15, 13, 3, 1, "L"); f(19, 14, 1, 1, "X");   // Körper, Rücken, Blume
    f(14, 16, 2, 1, "D"); f(18, 16, 2, 1, "D");                         // Läufe (der hintere steht schief)
  }
  // Maschendraht vor dem Auslauf: 2×2-Raster, keine Transparenz
  for (let y = 7; y < SH - 3; y++) for (let x = 11 + (y & 1); x < SW - 2; x += 2) {
    if (ruin && ((x >= 18 && x <= 22 && y >= 9 && y <= 13) || (x >= 13 && x <= 15 && y >= 14))) continue;   // Löcher im Draht
    f(x, y, 1, 1, (x + y) % 4 === 1 ? "m" : "M");
  }
  // Pfosten und Bodenbrett
  f(1, 6, 1, SH - 7, "w"); f(SW - 2, 6, 1, SH - 7, "w"); f(11, 6, 1, SH - 7, "W"); f(1, SH - 3, SW - 2, 2, "W"); f(1, SH - 3, SW - 2, 1, "l");
  f(2, SH - 1, 2, 1, "k"); f(SW - 4, SH - 1, 2, 1, "k");               // Füße
}
// ── Wildkaninchen (7 × 5, nach rechts schauend; gespiegelt für links) ──
// Bilder: 0 sitzen, 1 grasen (Kopf unten), 2 Ohrenzucken, 3 Hopser (gestreckt)
const RB = [
  ["....DD.", "....FD.", ".FFFFEF", "XFFFFF.", ".D..DD."],
  [".......", "..DD...", ".FFFF..", "XFFFFFF", ".D..DEF"],
  ["....D.D", "....FD.", ".FFFFEF", "XFFFFF.", ".D..DD."],
  [".....DD", "....FFD", "XFFFFFE", "..D...."]
];
const RB_C = [
  null,
  { D: "#5a341a", F: "#6b4a2a", E: "#08060c", X: "#9aa3b6" },          // Dämmerung (tone 1)
  null
];
// Gruppen je Karte: [Mitte x, Fuß y] in Kacheln und Anzahl; nur Gras, frei von anderen Kartenobjekten (sonst verdecken Schirme und Tücher sie)
const RABBITS = {
  commons: [[41, 10, 2], [44, 11, 1], [49, 8, 2]],                    // die Wiese hinter der Reihe (wo auch die Kräuter stehen)
  spit: [[23, 18, 2], [54, 21, 2]],
  high_meadow: [[33, 19, 3], [43, 23, 1]],
  fields: [[35, 24, 2], [6, 8, 1]]
};
function drawRabbit(g, x, y, frame, flip, C) {
  const rows = RB[frame], w = rows[0].length;
  for (let r = 0; r < rows.length; r++) for (let i = 0; i < w; i++) {
    const k = rows[r][i]; if (k === "." || !C[k]) continue;
    g.fillStyle = C[k]; g.fillRect(x + (flip ? w - 1 - i : i), y + r, 1, 1);
  }
}
// Ein Kaninchen je Platz: eigener Takt aus dem Samen, 8 Bilder/s, Zyklus 7,5 s
function drawGroup(g, ob, m, left, top, time, tone) {
  if (tone !== 1) return;
  const C = RB_C[1], n = ob[3] || 1, seed = ob[1] * 7 + ob[2] * 13;
  for (let j = 0; j < n; j++) {
    const sd = seed + j * 37, t = Math.floor(time / 125) + sd * 3, ph = t % 60, flip = ((sd >> 1) & 1) === 1;
    let frame = 0, dx = 0, dy = 0;
    if (ph < 18) frame = 1;                                            // grasen
    else if (ph < 21) frame = 2;                                       // Ohrenzucken
    else if (ph >= 40 && ph < 43) { frame = 3; dx = (ph - 39) * (flip ? -1 : 1); dy = -1; }   // Hopser
    else if (ph >= 43 && ph < 50) dx = 3 * (flip ? -1 : 1);            // sitzt, wo er gelandet ist
    else if (ph >= 50 && ph < 52) { frame = 3; dx = (flip ? -1 : 1) * (52 - ph); dy = -1; }   // zurück
    const bx = left + 2 + j * 8 + ((sd * 5) % 3), by = top + 4 + ((sd * 3) % 3) - 5;
    drawRabbit(g, bx + dx, by + dy + (frame === 3 ? 1 : 0), frame, flip, C);
  }
}

const cv = { crate: null, sDay: null, sDusk: null, sNight: null, sEmpty: null, empty: null, rab: null };
let sig = "";
const redraw = () => {
  if (!cv.crate) return;
  const s = cur(null), at = STORY.hutch.at(s), k = at || "-";
  if (k === sig) return; sig = k;
  if (at === "bunk") paintCrate(cv.crate); else cv.crate.getContext("2d").clearRect(0, 0, CW, CH);
  for (const [c, C, inside] of [[cv.sDay, ST_DAY, true], [cv.sDusk, ST_DUSK, true], [cv.sNight, ST_NIGHT, false]]) {
    paintStall(c, C, at === "stall" && inside, at !== "stall");
    c.ppVer = (c.ppVer || 0) + 1;
  }
  cv.crate.ppVer = (cv.crate.ppVer || 0) + 1;
};
const findMap = (D, id, test) => { const m = D.maps[id]; return m && (!test || test(m)) ? m : null; };
(window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
  if (!D || !D.maps || !D.names || !D.ometa || D.__inyaHutch) return D;
  D.__inyaHutch = true;
  cv.crate = mk(CW, CH); cv.sDay = mk(SW, SH); cv.sDusk = mk(SW, SH); cv.sNight = mk(SW, SH); cv.rab = mk(26, 6); sig = ""; redraw();
  const add = (name, meta, pmeta) => { const i = D.names.length; D.names.push(name); D.ometa.push(meta);
    if (D.ometaP) for (const p of [0, 1, 3, 4]) if (D.ometaP[p] && pmeta && pmeta[p]) D.ometaP[p][i] = pmeta[p];
    return i; };
  // Kiste: flach (unter dem Bett), Anker Mitte
  const B3 = findMap(D, CRATE.map, (m) => Array.isArray(m.objs));
  if (B3) { const i = add("inya_crate", [0, 0, CW, CH, 0, 0, 1, 0, CW >> 1, null, null, cv.crate]); B3.objs.push([i, 99, 77]); }
  const CM = findMap(D, STALL.map, (m) => Array.isArray(m.objs));
  if (CM) {
    const meta = (c) => [0, 0, SW, SH, 0, 0, 0, 0, SW >> 1, null, null, c];
    const i = add("inya_stall", meta(cv.sDay), { 0: meta(cv.sDay), 1: meta(cv.sDay), 3: meta(cv.sDusk), 4: meta(cv.sNight) });
    CM.objs.push([i, 101, 286]);
  }
  // Wildkaninchen: eine leere, flache Leinwand je Gruppe; gezeichnet wird im Hook (nur in der Dämmerung)
  const ri = add("wild_rabbits", [0, 0, 26, 6, 0, 0, 1, 0, 13, null, null, cv.rab]);
  for (const [id, list] of Object.entries(RABBITS)) {
    const m = findMap(D, id, (x) => Array.isArray(x.objs) && !x.inside); if (!m) continue;
    for (const [tx, ty, n] of list) m.objs.push([ri, tx * 16 + 8, ty * 16 + 12, n]);
  }
  return D;
});
setInterval(() => { try { redraw(); } catch (e) {} }, 1000);
if (window.ppMapAnim && window.ppMapAnim.hook) window.ppMapAnim.hook((D, name) => name === "wild_rabbits" ? drawGroup : null);
})(defineWorld, defineScene);
</script>
