<script>/* 71-q-ed-map.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Eds Gefahrenkarte über seiner Koje und der Eisenring an den Gull Stacks (Quest „The Last Red Cross“,
// 71-q-ed.js; QUESTS.md › Ed, [NEU] und „Nur Text, braucht Sprite“). Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“):
// Beides war schon immer da, als Laufzeit-Sprites in Kartenpixeln (Pixelart, Palettenfarben). Der Ring draußen hat Tag-, Dämmerungs-
// und Nachtfassung (ometaP 0/1/3/4); die Karte im Raum nur eine: Räume zeigen immer die Tagesblätter (engine.js lookOf, p = 2), und
// ist das Licht aus, färbt die Engine Laufzeit-Leinwände selbst ab (darkCv). Story-Dateien müssen diese Datei NICHT lesen.
//
// WAS HIER LEBT
//   · Die Karte (Bungalow 5, commons__4, Wand neben dem Kopfende des blauen Betts über dem Nachtschrank, Eds Koje; über dem Kopfende selbst ist nur 10 px Wand; 91-ambient.js EVE.C: Ed schläft an Zelle 10/5):
//     die Insel in Filzstift auf der Rückseite eines Futtermittel-Kalenderblatts der Lazy V, mit Klebeband an die Wand geklebt
//     (Wesenszug ed_2: „red crosses on everything marked DANGER, and ticks on some of them“). Viele kleine Kreuze mit Haken; vier
//     große ohne: drei mit Fragezeichen und ein paar Wörtern (Hörensagen, nie gefunden), eins an der Westküste bei den Gull Stacks
//     ohne Wort, mehrfach nachgezogen. In den ersten zwei Wochen (EARLY) sind erst wenige der kleinen Kreuze abgehakt. NICHT dieselbe
//     Karte wie die am Geländer von Bungalow 5 bzw. in seiner Tasche (rote Kreise, blaue und lila Linien: 14-14-day1-commons.js,
//     46g-lunch.js): die hier ist die große, „Red crosses for DANGER. Ticks for done.“ (93-talk-g2.js). Jeder Haken der Quest erscheint auf dem Sprite (tick). Klick: Szene dangermap_look.
//   · Der Ring (Außenkarte „The Gull Stacks“, gull_stacks, Kachel 14/21 auf dem Fels direkt an der Abbruchkante (Kachel 13 ist Felswand, westlich Meer), hinter dem Schild DANGER · UNFENCED CLIFF EDGE an der
//     Westkante): ein Eisenring, in einen Felsbrocken eingebleit, mit einem grauen, ausgefransten Seilstummel; darunter spaltet sich
//     die Klippe zu einem engen Kamin (der „Gull Chimney“; im Bild nicht zu sehen, die Karte zeigt nur die Felswand und das Meer). Nach der Quest
//     ist der Stummel abgeschnitten (cut). Klick: Szene dangermap_ring. Ton: keiner (ein stehendes Ding, keine Bewegung).
//
// DIE VIER KREUZE (fest, Kanon ab hier; Schlüssel, Aufschrift auf der Karte, Ort):
//   bell   THE BELL UNDER THE SEA?   die Wreck on the Point (point_road)      · Hörensagen: Hob
//   warm   STILL WARM?               die Black Flow (black_flow)              · Hörensagen: Tomi (Wette, fünf Smug Coins)
//   organ  THE ORGAN?                die Singing Cave (sea_cave)              · Hörensagen: Mr. Grieve (Silas)
//   stacks (kein Wort)               die Gull Stacks, der Kamin unter dem Ring
//
// SCHNITTSTELLE (STORY.dangermap)
//   CROSSES                [{ k, label }] in der Reihenfolge oben       RING   { map, tx, ty, lid } des Rings (für Bühnenplätze)
//   ticked(s, k)           Tag des Hakens oder 0                        count(s)   Haken an den vier Kreuzen (0–4)
//   tick(k)                Schritt: Haken an Kreuz k (nur einmal; merkt sich den Tag)
//   cut()                  Schritt: der alte Seilstummel ist ab         isCut(s)   ist er ab?
//   label(k)               Aufschrift des Kreuzes (Großbuchstaben)
// SPIELSTAND (nur hier geschrieben): s.vars.dangermap = { bell|warm|organ|stacks: Tag }, Flags dangermap_cut, dangermap_seen,
//   dangermap_ring_seen.
// WISSEN: ed_2 (beim Ansehen der Karte).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const peek = (s) => { s = cur(s); return (s && s.vars && s.vars.dangermap) || {}; };
const CROSSES = [
  { k: "bell", label: "THE BELL UNDER THE SEA?" },
  { k: "warm", label: "STILL WARM?" },
  { k: "organ", label: "THE ORGAN?" },
  { k: "stacks", label: "" }
];
const RING = { map: "gull_stacks", tx: 14, ty: 21, lid: "w_stacks_view" };
const ticked = (s, k) => peek(s)[k] || 0;
const count = (s) => CROSSES.filter(c => ticked(s, c.k)).length;
const isCut = (s) => !!(((cur(s) || {}).flags || {}).dangermap_cut);
STORY.dangermap = {
  CROSSES, RING, ticked, count, isCut,
  label: (k) => (CROSSES.find(c => c.k === k) || {}).label || "",
  tick: (k) => ({ run: (s) => { s.vars = s.vars || {}; const m = s.vars.dangermap || (s.vars.dangermap = {}); if (!m[k]) m[k] = s.day; }, _h: ["dangermap_tick", k] }),
  cut: () => ({ run: (s) => { s.flags = s.flags || {}; s.flags.dangermap_cut = true; }, _h: ["dangermap_cut"] })
};

// ═══════════════ Die Karte ansehen (Klick auf das Sprite) ═══════════════
const N = (t, o) => Object.assign({ text: t }, o || {});
const T = (k) => (s) => !!ticked(s, k), NT = (k) => (s) => !ticked(s, k);
const EARLY = (s) => !!s && s.day < 14;
const ALL3 = (s) => !!(ticked(s, "bell") && ticked(s, "warm") && ticked(s, "organ"));
scene("dangermap_look", {
  background: "commons_room",
  steps: [
    N("Over Ed's bunk, held up with strips of tape that have started to curl, is a map of the island drawn in marker on the back of a feed-store calendar page. LAZY V shows through the paper backwards. It's bigger than the one he carries about, and plainer: no circles, no colors, only crosses."),
    N("Red crosses on everything marked DANGER: the cliff path, the rope bridge, the lava tubes, the crater, places you have never heard of. Beside a few of them, already, a tick.", { when: EARLY }),
    N("Red crosses on everything marked DANGER: the cliff path, the rope bridge, the lava tubes, places you have never heard of. Beside most of them, a tick.", { when: (s) => !EARLY(s) }),
    N("Four of the crosses are bigger than the rest. Three have a question mark and a few words in Ed's capitals: THE BELL UNDER THE SEA? STILL WARM? THE ORGAN? The fourth sits on the west coast at the Gull Stacks, with no words at all.",
      { when: (s) => !count(s) && EARLY(s) }),
    N("Four crosses have no tick. Three have a question mark and a few words in Ed's capitals: THE BELL UNDER THE SEA? STILL WARM? THE ORGAN? The fourth sits on the west coast at the Gull Stacks, with no words at all.",
      { when: (s) => !count(s) && !EARLY(s) }),
    N("THE BELL UNDER THE SEA? has its tick now, pressed in so hard the pencil went through.", { when: T("bell") }),
    N("STILL WARM? has a tick, and next to it, smaller: TOMI OWES ME 5.", { when: T("warm") }),
    N("THE ORGAN? has a tick, and a little drawing of a note, which Ed has done very carefully and still got wrong.", { when: T("organ") }),
    N("The cross at the Gull Stacks has no words and no tick. It has been gone over so many times the paper there has gone soft.",
      { when: (s) => !!count(s) && NT("stacks")(s) && ALL3(s) }),
    // QA 14.12.2026: nach einem oder zwei Haken fehlten die noch offenen Fragezeichen im Text
    N((s) => { const o = CROSSES.filter(c => c.label && !ticked(s, c.k)).map(c => c.label);
      return (o.length === 1 ? o[0] + " still has only its question mark." : o.join(" and ") + " still have only their question marks."); },
      { when: (s) => !!count(s) && !ALL3(s) }),
    N("One cross on the west coast, at the Gull Stacks, still has no words and no tick.", { when: (s) => !!count(s) && NT("stacks")(s) && !ALL3(s) }),
    N("The cross at the Gull Stacks has a tick too. Not a big one. It is the neatest mark on the whole map.", { when: T("stacks") }),
    { when: (s) => !count(s) && EARLY(s) && !((s.flags || {}).dangermap_seen), think: "He's hardly been here any time at all, and he's already started ticking." },
    { when: (s) => !count(s) && !EARLY(s) && !((s.flags || {}).dangermap_seen), think: "Every cross on the island, and he's ticked nearly all of them. Of course he has." },
    { when: (s) => count(s) >= 4, think: "Every cross on the map. Every single one." },
    { flag: "dangermap_seen" },
    LEARN("ed_2")
  ]
});

// ═══════════════ Der Ring an den Gull Stacks (Klick auf das Sprite) ═══════════════
scene("dangermap_ring", {
  background: "cliff_path",
  steps: [
    N("Past the DANGER sign, where the rock runs out at nothing, an iron ring is leaded into a lump of rock, rusted brown and older than the sign."),
    N("A stub of gray rope is still knotted through it, frayed into a brush.", { when: (s) => !isCut(s) }),
    N("The ring is bare. Somebody has cut the old rope off it, close and clean.", { when: isCut }),
    N("Below the rock the cliff splits into a narrow chimney that goes down out of sight. Gulls are shouting somewhere inside it, and under them, the sea."),
    { when: (s) => !isCut(s) && !((s.flags || {}).dangermap_ring_seen), think: "Somebody used to go down there. A long time ago, by the look of that rope." },
    { when: (s) => isCut(s), think: "Forty feet of it. He went down there with me holding the rope." },
    { flag: "dangermap_ring_seen" }
  ]
});

// ═══════════════ Auf der Karte (nur im Browser) ═══════════════
if (typeof window === "undefined" || typeof document === "undefined") return;
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.setAttribute("data-pp-px", "aus"); return c; };

// ── Die Karte über der Koje: 24 × 16 Pixel ──
// Farben: k Umriss · p/P Papier hell/Schattenkante · e Klebeband · g/G Insel Fläche/Küste · r Kreuz rot · R nachgezogenes Rot · t Haken
const MAP_ID = "commons__4", MPX = 178, MFOOT = 36, MW = 24, MH = 16;   // Wand rechts neben dem Kopfende des blauen Betts (Eds Koje), über dem Nachtschrank
const M_DAY = { k: "#12101f", p: "#fff8e8", P: "#e2d8cb", e: "#b9b9b9", g: "#b3f9b8", G: "#3b9159", r: "#c0141c", R: "#a60f39", t: "#323232" };
// Insel ab (2, 3), 20 × 11
const ISLE = [
  "......gggg..........",
  "....ggggggggg.......",
  "...gggggggggggg.....",
  "..gggggggggggggg....",
  ".ggggggggggggggggg..",
  ".gggggggggggggggggg.",
  "..gggggggggggggggggg",
  "..ggggggggggggggg...",
  "...gggggggggggg.....",
  ".....ggggggggg......",
  ".......ggg.........."
];
// die vier großen Kreuze (Mitte) und die kleinen, längst abgehakten
const BIG = { organ: [6, 5], warm: [13, 7], bell: [19, 9], stacks: [4, 9] };
const SMALL = [[9, 5], [15, 5], [10, 9], [16, 11], [8, 12], [12, 11], [17, 7]];
function paintMap(c, C, s) {
  const g = c.getContext("2d"), f = (x, y, w, h, k) => { g.fillStyle = C[k]; g.fillRect(x, y, w, h); };
  g.clearRect(0, 0, MW, MH);
  f(0, 0, MW, MH, "k"); f(1, 1, MW - 2, MH - 2, "p"); f(MW - 2, 1, 1, MH - 2, "P"); f(1, MH - 2, MW - 2, 1, "P");
  const isle = (x, y) => y >= 0 && y < ISLE.length && x >= 0 && x < ISLE[0].length && ISLE[y][x] === "g";
  for (let y = 0; y < ISLE.length; y++) for (let x = 0; x < ISLE[0].length; x++) {
    if (!isle(x, y)) continue;
    const coast = !isle(x - 1, y) || !isle(x + 1, y) || !isle(x, y - 1) || !isle(x, y + 1);
    f(2 + x, 3 + y, 1, 1, coast ? "G" : "g");
  }
  for (const [x, y] of [[1, 1], [MW - 3, 1], [1, MH - 3], [MW - 3, MH - 3]]) f(x, y, 2, 1, "e");
  SMALL.forEach(([x, y], i) => { f(x, y, 1, 1, "r"); if (!EARLY(s) || i % 3 === 0) f(x + 1, y - 1, 1, 1, "t"); });
  const tickAt = (x, y) => { f(x - 1, y - 3, 1, 1, "t"); f(x, y - 2, 1, 1, "t"); f(x + 1, y - 3, 1, 1, "t"); f(x + 2, y - 4, 1, 1, "t"); };
  for (const [k, [x, y]] of Object.entries(BIG)) {
    const col = k === "stacks" ? "R" : "r";
    f(x - 1, y - 1, 1, 1, col); f(x + 1, y - 1, 1, 1, col); f(x, y, 1, 1, col); f(x - 1, y + 1, 1, 1, col); f(x + 1, y + 1, 1, 1, col);
    if (k === "stacks") { f(x - 2, y - 2, 1, 1, col); f(x + 2, y - 2, 1, 1, col); f(x - 2, y + 2, 1, 1, col); f(x + 2, y + 2, 1, 1, col); }
    if (ticked(s, k)) tickAt(x, y);
  }
}

// ── Der Ring: 16 × 13 Pixel, Fuß unten Mitte ──
// Farben: k Umriss · s/S/m Stein mittel/hell/dunkel · i Bolzen · r/R Rost hell/dunkel · t/T Seil hell/ausgefranst
const RW = 16, RH = 13;
const R_DAY = { k: "#141414", s: "#7f7f7f", S: "#a8a8a8", m: "#535353", i: "#3e3e51", r: "#8e503a", R: "#6b4a2a", t: "#e0c085", T: "#a89370" };
const R_DUSK = { k: "#141414", s: "#686868", S: "#7f7f7f", m: "#3e3e51", i: "#282834", r: "#6b4a2a", R: "#4a2a10", t: "#a89370", T: "#886c44" };
const R_NIGHT = { k: "#08060c", s: "#282834", S: "#323232", m: "#12101f", i: "#12101f", r: "#27180c", R: "#1f0f04", t: "#535353", T: "#393123" };
const ROCK = [
  "....kkkkkkk.....",
  "..kkSSSSSSSkk...",
  ".kSSSssssssSSk..",
  "kSssssssssssssk.",
  "kssssssssssssssk",
  "kssssssssssmmssk",
  "ksssssssssmmmmsk",
  ".kmmmmmmmmmmmmk.",
  "..kkkkkkkkkkkk.."
];
function paintRing(c, C, cut) {
  const g = c.getContext("2d"), f = (x, y, w, h, k) => { g.fillStyle = C[k]; g.fillRect(x, y, w, h); };
  g.clearRect(0, 0, RW, RH);
  const y0 = RH - ROCK.length;
  ROCK.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] !== ".") f(x, y0 + y, 1, 1, row[x]); });
  // Bolzen im Stein, der Ring hängt vorn herunter
  f(7, y0 - 1, 2, 3, "i"); f(7, y0 - 2, 2, 1, "k");
  f(6, y0 + 2, 3, 1, "r"); f(5, y0 + 3, 1, 2, "R"); f(9, y0 + 3, 1, 2, "r"); f(6, y0 + 5, 3, 1, "R");
  if (!cut) { f(9, y0 + 5, 1, 1, "t"); f(10, y0 + 6, 1, 1, "t"); f(11, y0 + 6, 1, 1, "t"); f(12, y0 + 7, 1, 1, "T"); f(13, y0 + 7, 1, 1, "T"); f(12, y0 + 8, 1, 1, "T"); }
}

const cv = { mDay: null, rDay: null, rDusk: null, rNight: null };
let sig = "";
const redraw = () => {
  if (!cv.mDay) return;
  const s = cur(null), k = CROSSES.map(c => ticked(s, c.k) ? 1 : 0).join("") + (isCut(s) ? "c" : "") + (EARLY(s) ? "e" : "");
  if (k === sig) return; sig = k;
  paintMap(cv.mDay, M_DAY, s);
  paintRing(cv.rDay, R_DAY, isCut(s)); paintRing(cv.rDusk, R_DUSK, isCut(s)); paintRing(cv.rNight, R_NIGHT, isCut(s));
  for (const c of Object.values(cv)) c.ppVer = (c.ppVer || 0) + 1;
};
(window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
  if (!D || !D.maps || !D.names || !D.ometa || D.__edDangerMap) return D;
  D.__edDangerMap = true;
  cv.mDay = mk(MW, MH); cv.rDay = mk(RW, RH); cv.rDusk = mk(RW, RH); cv.rNight = mk(RW, RH); sig = ""; redraw();
  const add = (name, meta, pmeta) => { const i = D.names.length; D.names.push(name); D.ometa.push(meta);
    if (D.ometaP) for (const p of [0, 1, 3, 4]) if (D.ometaP[p] && pmeta && pmeta[p]) D.ometaP[p][i] = pmeta[p];
    return i; };
  const B5 = D.maps[MAP_ID];
  if (B5 && Array.isArray(B5.objs)) {
    const meta = (c) => [0, 0, MW, MH, 0, 0, 1, 0, MW >> 1, null, null, c];   // Wandobjekt wie i_hang_* (keine Fußzellen)
    const i = add("ed_danger_map", meta(cv.mDay), null);   // Raum: nur Tagesfassung (s. Kopf)
    B5.objs.push([i, MPX, MFOOT]);
  }
  const GS = D.maps[RING.map];
  if (GS && Array.isArray(GS.objs) && !GS.inside) {
    const meta = (c) => [0, 0, RW, RH, 0, 0, 0, 0, RW >> 1, null, null, c];
    const i = add("ed_cliff_ring", meta(cv.rDay), { 0: meta(cv.rDay), 1: meta(cv.rDay), 3: meta(cv.rDusk), 4: meta(cv.rNight) });
    GS.objs.push([i, RING.tx * 16 + 8, RING.ty * 16 + 14]);
  }
  return D;
});
setInterval(() => { try { redraw(); } catch (e) {} }, 1000);
(window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
  const s = cur(null); if (!s) return [];
  return [
    { id: "commons_beach:dangermap_look", label: "Ed's map", map: MAP_ID, tx: MPX >> 4, ty: MFOOT >> 4, px: MPX, wpx: MW + 2, hpx: MH + 10, lid: "commons_beach",
      action: { id: "dangermap_look", scene: "dangermap_look" } },
    { id: "w_stacks_view:dangermap_ring", label: "An iron ring at the edge", map: RING.map, tx: RING.tx, ty: RING.ty, lid: RING.lid,
      action: { id: "dangermap_ring", scene: "dangermap_ring" } }
  ];
});
})(defineWorld, defineScene);
</script>
