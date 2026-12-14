// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Die Kreidetafel „Bay Crossing“ im Bootshaus (Quest „Forty Seconds“, 71-q-sunny.js; QUESTS.md › Sunny, [NEU])
// Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“): Die Tafel hing schon immer an der Wand des Bootshauses (Karte
// „The Boathouse“, gate__3, Nischenwand rechts der Treppe, links vom Netz), sichtbar als Laufzeit-Sprite in Kartenpixeln (Pixelart, Palettenfarben,
// Tag- und Nachtfassung wie 71-q-mikoto-set.js). Klick: Szene crossing_board (Rowan liest die Tafel). Saoirse kennt die Geschichte des
// Rekords (Gesprächsoption „Who's the Tamsin on the board?“, sobald Rowan die Tafel gelesen hat); Old Tamsin selbst erzählt sie in
// 94-town-c.js (Thema tam_crossing). Story-Dateien müssen diese Datei NICHT lesen.
//
// DIE TAFEL (fest, Kanon ab hier): Kopf „BAY CROSSING · LIGHTHOUSE ROCK TO THE BOATHOUSE SLIP“, gemalt, die Goldschrift blättert.
//   Gemalte Zeilen aus Jahrzehnten, darunter der Rekord in Gold: 1956 TAMSIN (17) 23:02 (Old Tamsin von der Hafenbank, heute 88 und
//   längst Großmutter). Neuere Zeilen in Kreide, darunter S. FLYNN 26:09 ON A DARE (Saoirse). Nach dem Rennen steht Sunnys Zeit darunter:
//   mit Noors Unterschrift als Zeugin (unter der alten Zeit), mit „+ R.“ von Sunnys Hand (darüber; Initiale über INIT) oder allein (Lüge).
//
// SCHNITTSTELLE (STORY.crossing)
//   RECORD, HOLDER            1382 (23:02) / "Tamsin"
//   fmt(sec)                  "23:02"                  words(sec)   "twenty-three oh-two" (Rede und Erzählung; Zahlen in Worten)
//   lines(s)                  die Zeilen der Tafel als Text (Kopf zuerst; Sunnys Zeile, sobald geschrieben)
//   entry(s)                  Sunnys Zeile {t, w, r, d} oder null (t Sekunden, w Zeugin-id oder "", r true = „+ R.“, d Tag)
//   write(sec, witness, plusR)  Schritt: Sunnys Zeile anschreiben (nur einmal; witness: "noor" | "saoirse" | "baylee" | "")
//   read(s)                   hat Rowan die Tafel gelesen?
// SPIELSTAND (nur hier geschrieben): s.vars.crossing = {t, w, r, d}; Flags crossing_read, crossing_saoirse_told.
// WISSEN: tamsin_x_crossing_record, tamsin_x_crossing_mother, tamsin_x_grandmother, saoirse_x_crossing_dare (data/knowledge/k74-q-sunny.json).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const RECORD = 1382, HOLDER = "Tamsin";
const HEAD = "BAY CROSSING · LIGHTHOUSE ROCK TO THE BOATHOUSE SLIP";
// [Jahr oder "", Name, Sekunden, Zusatz, gemalt?]
const ROWS = [
  ["1931", "W. HOCKING", 1874, "", true],
  ["1947", "M. TREVELYAN", 1591, "", true],
  ["1956", "TAMSIN (17)", RECORD, "RECORD", true],
  ["1979", "R. PASCOE", 1548, "", true],
  ["", "S. FLYNN", 1569, "ON A DARE", false]
];
const pad = (n) => (n < 10 ? "0" : "") + n;
const fmt = (sec) => Math.floor(sec / 60) + ":" + pad(sec % 60);
const words = (sec) => { const m = Math.floor(sec / 60), x = sec % 60; return WORDS(m) + (x === 0 ? " flat" : x < 10 ? " oh-" + WORDS(x) : " " + WORDS(x)); };
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const entry = (s) => { s = cur(s); const e = s && s.vars && s.vars.crossing; return e && e.t ? e : null; };
const WIT = { noor: "N. AL-SAYED", saoirse: "S. FLYNN", baylee: "B. HALVORSEN" };
function lines(s) {
  s = cur(s);
  const out = [HEAD], e = entry(s);
  for (const r of ROWS) out.push((r[0] ? r[0] + "  " : "") + r[1] + "  " + fmt(r[2]) + (r[3] ? "  " + r[3] : ""));
  if (e) out.push("S. ALDANE  " + fmt(e.t) + (e.r ? "  + " + INIT(s) + "." : "") + (e.w ? "  WITNESS: " + (WIT[e.w] || e.w.toUpperCase()) : ""));
  return out;
}
STORY.crossing = {
  RECORD, HOLDER, fmt, words, lines, entry,
  read: (s) => !!((cur(s) || {}).flags || {}).crossing_read,
  write: (sec, witness, plusR) => ({ run: (s) => { s.vars = s.vars || {}; if (s.vars.crossing && s.vars.crossing.t) return;
    s.vars.crossing = { t: Math.round(sec(s) || 0), w: typeof witness === "function" ? witness(s) : (witness || ""), r: typeof plusR === "function" ? !!plusR(s) : !!plusR, d: s.day }; },
    _h: ["crossing_write"] })
};

// ═══════════════ Die Tafel lesen (Klick auf das Sprite) ═══════════════
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const N = (t, o) => Object.assign({ text: t }, o || {});
const E = (s) => entry(s);
scene("crossing_board", {
  background: "boathouse",
  steps: [
    N("On the wall of the alcove past the stairs, beside the old net, hangs a slate in a heavy frame of salt-gray wood. The lettering across the top was gold once."),
    N(HEAD + ". Under it the rows go down the slate in paint, then in chalk, names and times in four different hands."),
    N("1931, W. HOCKING, 31:14. 1947, M. TREVELYAN, 26:31. 1979, R. PASCOE, 25:48, half flaked away, as if the slate were trying to forget him."),
    N("One row is painted in gold and has never been touched up, because it has never needed to be: 1956, TAMSIN (17), 23:02. RECORD."),
    N("At the bottom, in chalk that somebody keeps going over: S. FLYNN, 26:09. Beside it, smaller and very pleased with itself: ON A DARE."),
    // Sunnys Zeile: mit Zeugin (unter der alten Zeit), mit „+ R.“ (darüber, von ihrer Hand) oder allein (Lüge: „Nothing after it.“)
    N((s) => "Under that, newer than everything, in chalk: S. ALDANE, " + fmt(E(s).t) + (E(s).r ? ", and after it, a little smaller: + " + INIT(s) + "."
      : E(s).w ? ". WITNESS: " + (WIT[E(s).w] || "") + (E(s).w === "noor" ? ", in capitals that could be printed." : ".") : ". Nothing after it."),
      { when: (s) => !!E(s) }),
    { when: NF("crossing_read"), think: "Lighthouse Rock is out past the point. That's a long way to swim for a line of chalk." },
    { flag: "crossing_read" },
    LEARN("tamsin_x_crossing_record")
  ]
});

// ═══════════════ Saoirse kennt die Geschichte (Gesprächsoption, sobald Rowan die Tafel gelesen hat) ═══════════════
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAO = (t) => ({ say: "saoirse", alias: AL("saoirse"), text: t });
scene("crossing_saoirse", { steps: [
  { show: "saoirse" },
  SAO("\"Tamsin? Old Tamsin. The harbor bench, the pipe, the gull with opinions. She was seventeen, so.\""),
  SAO("\"A spring ebb, a wool costume, and a boat alongside. Twenty-three oh-two. Nobody's been near it since.\""),
  SAO("\"Half the town's said for seventy years she must have held on to the boat. She's a grandmother four times over now, and she's never once changed the story.\""),
  N("She tips her head at the bottom of the slate, at the chalk that somebody keeps going over."),
  SAO("\"That one's mine. Twenty-six and change, the year before last. Somebody said I wouldn't. That's the whole of my training method, pet.\""),
  { flag: "crossing_saoirse_told" },
  LEARN("tamsin_x_crossing_record", "tamsin_x_grandmother", "saoirse_x_crossing_dare"),
  { talk: true, time: 5 }
] });
STORY.talkExtra = STORY.talkExtra || [];
const SAO_OPT = [{ text: "\"Who's the Tamsin on the board in the boathouse?\"", when: (s) => F("crossing_read")(s) && NF("crossing_saoirse_told")(s) && !(s.flags || {}).saoirse_hollowed,
  steps: [{ say: "rowan", text: "\"Who's the Tamsin on the board in the boathouse?\"" }, { scene: "crossing_saoirse" }] }];
STORY.talkExtra.push((id) => id === "saoirse" ? SAO_OPT : null);

// ═══════════════ Die Tafel auf der Karte (nur im Browser) ═══════════════
if (typeof window === "undefined" || typeof document === "undefined") return;
const HOUSE = "The Boathouse", PX = 209, FOOT = 89, W = 26, H = 20;   // Wandmitte in Kartenpixeln (Nischenwand rechts der Treppe, links vom Netz), Fuß, Größe
// Farben (Palette): Umriss, Rahmen dunkel/mittel/hell, Schiefer dunkel/mittel, alte Farbe, Goldschrift, Kreide hell/blass
const DAY = { k: "#12101f", f: "#393123", F: "#6b4a2a", h: "#886c44", s: "#282834", S: "#323232", p: "#a89370", g: "#d1a148", c: "#e6e6e6", d: "#b9b9b9" };
const NIGHT = { k: "#170b28", f: "#19062d", F: "#291f3d", h: "#282834", s: "#170b28", S: "#19062d", p: "#535353", g: "#686868", c: "#7e7d9b", d: "#535353" };
const paint = (c, night) => {
  const g = c.getContext("2d"), C = night ? NIGHT : DAY, f = (x, y, w, h, k) => { g.fillStyle = C[k]; g.fillRect(x, y, w, h); };
  g.clearRect(0, 0, W, H);
  // Rahmen mit Umriss, Lichtkante oben und links, Schattenkante unten und rechts; Kreideleiste unten mit einem Stummel
  f(0, 0, W, H - 1, "k"); f(1, 1, W - 2, H - 3, "F"); f(1, 1, W - 2, 1, "h"); f(1, 1, 1, H - 3, "h"); f(W - 2, 2, 1, H - 4, "f"); f(2, H - 3, W - 4, 1, "f");
  // Schiefer, leicht fleckig (2×2-Raster statt Alpha)
  f(3, 3, W - 6, H - 7, "s");
  for (let y = 4; y < H - 5; y += 4) for (let x = 4 + ((y >> 2) & 1) * 2; x < W - 4; x += 6) f(x, y, 1, 1, "S");
  // Kopf: Goldschrift, an zwei Stellen abgeblättert
  f(4, 4, 18, 1, "g"); f(9, 4, 1, 1, "s"); f(16, 4, 2, 1, "s");
  // gemalte Zeilen (alte Farbe), die Rekordzeile in Gold, dann die Kreidezeile (Saoirse)
  f(4, 6, 14, 1, "p"); f(20, 6, 3, 1, "p");
  f(4, 8, 12, 1, "p"); f(20, 8, 3, 1, "p");
  f(4, 10, 11, 1, "g"); f(20, 10, 3, 1, "g");
  f(4, 12, 9, 1, "p"); f(11, 12, 2, 1, "s"); f(20, 12, 3, 1, "p");
  f(4, 14, 8, 1, "d"); f(14, 14, 5, 1, "d"); f(20, 14, 3, 1, "d");
  // Sunnys Zeile in frischer Kreide (sobald geschrieben); mit Zeugin bzw. „+ R.“ ein zweites Stück Zeile
  const e = entry(null);
  if (e) { f(4, 15, 9, 1, "c"); f(20, 15, 3, 1, "c"); if (e.w || e.r) f(14, 15, 4, 1, "c"); }
  // Kreideleiste und Stummel
  f(1, H - 2, W - 2, 1, "f"); f(18, H - 3, 3, 1, "c");
};
const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; c.setAttribute("data-pp-px", "aus"); return c; };
const cv = { day: null, night: null };
let sig = "", MAP = null;
const redraw = () => { if (!cv.day) return; const e = entry(null), k = e ? "1|" + (e.w ? 1 : 0) + (e.r ? 1 : 0) : "0";
  if (k === sig) return; sig = k; paint(cv.day, false); paint(cv.night, true); cv.day.ppVer = (cv.day.ppVer || 0) + 1; };
(window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
  if (!D || !D.maps || !D.names || !D.ometa || D.__crossingBoard) return D;
  for (const [id, m] of Object.entries(D.maps)) if (m && m.inside && m.name === HOUSE) MAP = id;
  const m = MAP && D.maps[MAP]; if (!m || !Array.isArray(m.objs)) return D; D.__crossingBoard = true;
  cv.day = mk(); cv.night = mk(); sig = ""; redraw();
  const i = D.names.length; D.names.push("crossing_board");
  D.ometa.push([0, 0, W, H, 0, 0, 1, 0, W >> 1, null, null, cv.day]);   // Wandobjekt wie i_hang_* (keine Fußzellen)
  if (D.ometaP && D.ometaP[4]) D.ometaP[4][i] = [0, 0, W, H, 0, 0, 1, 0, W >> 1, null, null, cv.night];
  m.objs.push([i, PX, FOOT]);
  return D;
});
setInterval(() => { try { redraw(); } catch (e) {} }, 1000);
(window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
  if (!MAP) return [];
  return [{ id: "boathouse:crossing_board", label: "The Bay Crossing board", map: MAP, tx: PX >> 4, ty: FOOT >> 4, px: PX, wpx: W + 2, hpx: H + 2, lid: "boathouse",
    action: { id: "crossing_board", scene: "crossing_board" } }];
});
})(defineWorld, defineScene);
