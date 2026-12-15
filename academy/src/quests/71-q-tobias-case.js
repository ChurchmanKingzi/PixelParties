<script>/* 71-q-tobias-case.js */
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Enzos Glaskasten mit der Kassette darunter und Nells Blechdose auf dem Dach der Netzloft (Quest „Keeley“,
// 71-q-tobias.js; QUESTS.md › Tobias, „Neu / sichtbar machen (rückwirkend)“). Spielgestalter 10.12.2026 („Neue Dinge gibt es
// rückwirkend“): Beides war schon immer da, als Laufzeit-Sprites in Kartenpixeln (Pixelart, Palettenfarben, Tag-/Dämmerungs-/
// Nachtfassung über ometaP 0/1/3/4 wie 71-q-ed-map.js). Story-Dateien müssen diese Datei NICHT lesen.
//
// WAS HIER LEBT
//   · Der Glaskasten (20 × 12): ein Klapptisch mit verglastem Kasten voller Singles, darunter die grüne Kassette. Er steht neben Enzo,
//     wo Enzo gerade handelt: am Hafen (harbour, rechts neben seinem Platz 52/22, Mi/Fr 19:00–22:30 außer am Markttag) und am Night
//     Market (alter Zollhof, rechts neben 41/13, Markttage 18:00–23:30). Sonst ist die Leinwand leer (Enzo hat ihn eingepackt).
//     Ob Enzo dort steht, sagt STORY.talkHelp.place (06-talk.js), also derselbe Tagesplan, der ihn auf die Karte stellt.
//     Klick (solange er dasteht): Szene glasscase_look. Liegen Leos Monster darin (stock), zeigt der Kasten drei große Karten.
//   · Nells Blechdose (7 × 6): auf dem Dach der Netzloft über dem Fairweather-Haus (fishers_row, Tür 36/21), am Schornstein
//     verkeilt. Nell trägt sie tagsüber in der Jacke (94-town-b.js, nell_secret); sie liegt oben von 18:00 bis 08:00. Klick: Szene
//     magpie_tin_look. Ton: keiner (stehende Dinge, keine Bewegung).
// SCHNITTSTELLE (STORY.glasscase)
//   stock()       Schritt: Leos drei Monster liegen im Kasten (King Trex, Qinglong, Great Vanguard Demon, eines mit einem L)
//   clear()       Schritt: sie sind wieder draußen (zurück bei Leo); merkt sich den Tag
//   fill()        Schritt: in Nells Dose ist über Nacht mehr Geld als am Abend davor (merkt sich den Tag)
//   leo(s)        liegen Leos Monster gerade im Kasten?        back(s)   Tag, an dem sie herauskamen, oder 0
//   filled(s)     Tag des fill oder 0                          out(s)    "harbor" | "night_market" | null (wo der Kasten gerade steht)
//   tinUp(s)      liegt die Dose gerade auf dem Dach?
//   STALLS, TIN   Lagen (Karte, Kachel, Ort der Geschichte)
// SPIELSTAND (nur hier geschrieben): s.vars.glasscase = { leo, back, tin }, Flags glasscase_seen, magpie_tin_seen.
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const SV = (s) => { s.vars = s.vars || {}; return s.vars.glasscase || (s.vars.glasscase = {}); };
const peek = (s) => (((s && s.vars) || {}).glasscase) || {};
const STALLS = { harbor: { map: "harbour", tx: 53, ty: 22, lid: "harbor" }, night_market: { map: "harbour", tx: 42, ty: 13, lid: "night_market" } };
// Die Dose steht auf dem Dach des Fairweather-Hauses (Pfahlhaus f4_stilt_a bei x 584, Fuß 331, Dach etwa y 236–264). Damit sie VOR dem
// Haus gezeichnet wird, liegt ihr Fuß (py) knapp unter dem Fuß des Hauses; die Leinwand ist entsprechend hoch, die Dose sitzt oben (top).
// Klickstelle: Fuß auf der Kachel vor dem Haus (ty 20, erreichbar), Klickfläche schmal und hoch bis aufs Dach (hpx).
const TIN = { map: "fishers_row", px: 600, py: 333, top: 250, tx: 37, ty: 20, lid: "w_net_green" };
const leo = (s) => !!peek(cur(s)).leo;
const back = (s) => peek(cur(s)).back || 0;
const filled = (s) => peek(cur(s)).tin || 0;
const out = (s) => { s = cur(s); if (!s) return null;
  try { const p = STORY.talkHelp && STORY.talkHelp.place ? STORY.talkHelp.place("enzo", s) : null; return p === "harbor" || p === "night_market" ? p : null; } catch (e) { return null; } };
const tinUp = (s) => { s = cur(s); return !!s && (s.minutes >= 18 * 60 || s.minutes < 8 * 60); };

scene("glasscase_look", {
  steps: [
    { text: "A folding table with a glass case on it, the glass polished on the inside and fingerprinted on the outside. Singles in rows, each in a sleeve with a price on a sticker: the cheap ones at the front, the dear ones at the back where you have to ask." },
    { when: (s) => leo(s), text: "At the back, in the middle, three big ones on their own: Gigantisaur King Trex, Cardinal Beast Qinglong, Great Vanguard Demon. On the corner of one sleeve, small, in felt pen, somebody has written an L." },
    { when: (s) => !leo(s), text: "Under the table, half hidden by the cloth, a green cash box. It goes where the table goes." },
    { flag: "glasscase_seen" },
    { talk: true, time: 1 }
  ]
});
scene("magpie_tin_look", {
  steps: [
    { text: "Up on the roof of the net loft, wedged against the chimney where nobody walking the row would look, something small and tin catches the last of the light. There is a square of paper glued to its lid." },
    { think: "Not mine. And not reachable from here, either." },
    { flag: "magpie_tin_seen" },
    { talk: true, time: 1 }
  ]
});

STORY.glasscase = {
  STALLS, TIN,
  stock: () => ({ run: (s) => { const v = SV(s); v.leo = 1; v.back = 0; }, _h: ["glasscase", "stock"] }),
  clear: () => ({ run: (s) => { const v = SV(s); if (v.leo) { v.leo = 0; v.back = s.day; } }, _h: ["glasscase", "clear"] }),
  fill: () => ({ run: (s) => { SV(s).tin = s.day; }, _h: ["glasscase", "fill"] }),
  leo: (s) => leo(s), back: (s) => back(s), filled: (s) => filled(s), out: (s) => out(s), tinUp: (s) => tinUp(s)
};

// ═══════════════ Auf der Karte (nur im Browser) ═══════════════
if (typeof window === "undefined" || typeof document === "undefined") return;
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.setAttribute("data-pp-px", "aus"); return c; };

// ── Der Glaskasten: 20 × 12 Pixel, Fuß unten Mitte ──
// Farben: k Umriss · f Rahmen · g/G Glas/Glanz · w/W Tisch/Kante · l Beine · b/B Kassette/Deckel · r/u/y/n Karten · L Leos große Karten
const CW = 20, CH = 12;
const C_DAY = { k: "#12101f", f: "#3a2412", g: "#b2eeee", G: "#e5f5fa", w: "#9d612f", W: "#6e4421", l: "#5a341a", b: "#29663f", B: "#3b9159",
  r: "#c0141c", u: "#3866f0", y: "#f8ca21", n: "#5bbd7e", L: "#fff8e8" };
const C_DUSK = { k: "#12101f", f: "#27180c", g: "#74b8b8", G: "#b2eeee", w: "#6e4421", W: "#4a2a10", l: "#3a2412", b: "#1a4128", B: "#29663f",
  r: "#8f0000", u: "#2f539d", y: "#c79e05", n: "#3b9159", L: "#ebdcc1" };
const C_NIGHT = { k: "#08060c", f: "#1f0f04", g: "#405f8c", G: "#7ce9dc", w: "#3a2412", W: "#27180c", l: "#1f0f04", b: "#0f2412", B: "#1a4128",
  r: "#5b0102", u: "#223962", y: "#8b5b04", n: "#29663f", L: "#a8a8a8" };
function paintCase(c, P, on, big) {
  const g = c.getContext("2d"), f = (x, y, w, h, k) => { g.fillStyle = P[k]; g.fillRect(x, y, w, h); };
  g.clearRect(0, 0, CW, CH);
  if (!on) return;
  // Kasten
  f(1, 0, 18, 7, "k"); f(2, 1, 16, 5, "g"); f(2, 1, 16, 1, "f");
  if (big) { f(4, 2, 3, 4, "L"); f(8, 2, 3, 4, "L"); f(12, 2, 3, 4, "L"); f(5, 3, 1, 2, "r"); f(9, 3, 1, 2, "u"); f(13, 3, 1, 2, "y"); }
  else { const col = ["r", "u", "y", "n", "r", "y", "u"]; for (let i = 0; i < 7; i++) f(3 + i * 2, 3 + (i & 1), 1, 2, col[i]); }
  f(3, 2, 1, 1, "G"); f(4, 1, 1, 1, "G"); f(16, 4, 1, 1, "G");
  // Tisch, Beine, Kassette darunter
  f(0, 7, 20, 1, "w"); f(0, 8, 20, 1, "W");
  f(1, 9, 1, 3, "l"); f(18, 9, 1, 3, "l");
  f(7, 9, 6, 3, "k"); f(8, 10, 4, 2, "b"); f(8, 9, 4, 1, "B");
}
// ── Die Dose: 7 × 6 Pixel ──
const TW = 7, TH = 6, TH_ALL = TIN.py - TIN.top;
const T_DAY = { k: "#141414", s: "#a8a8a8", S: "#d2d2db", m: "#686868", p: "#fff8e8", i: "#3866f0" };
const T_DUSK = { k: "#141414", s: "#7f7f7f", S: "#a8a8a8", m: "#535353", p: "#ccb799", i: "#2f539d" };
const T_NIGHT = { k: "#08060c", s: "#3e3e51", S: "#59606e", m: "#282834", p: "#7f7f7f", i: "#14285a" };
function paintTin(c, P, on) {
  const g = c.getContext("2d"), f = (x, y, w, h, k) => { g.fillStyle = P[k]; g.fillRect(x, y, w, h); };
  g.clearRect(0, 0, TW, TH_ALL);
  if (!on) return;
  f(0, 1, 7, 5, "k"); f(1, 2, 5, 3, "s"); f(1, 1, 5, 1, "S"); f(1, 4, 5, 1, "m");
  f(2, 2, 3, 2, "p"); f(2, 3, 3, 1, "i");
}

const cv = {};
let sig = "";
const redraw = () => {
  if (!cv.hDay) return;
  const s = cur(null), o = out(s), big = leo(s), up = tinUp(s);
  const k = (o || "-") + (big ? "L" : "") + (up ? "T" : "");
  if (k === sig) return; sig = k;
  for (const [key, where] of [["h", "harbor"], ["m", "night_market"]]) {
    paintCase(cv[key + "Day"], C_DAY, o === where, big); paintCase(cv[key + "Dusk"], C_DUSK, o === where, big); paintCase(cv[key + "Night"], C_NIGHT, o === where, big);
  }
  paintTin(cv.tDay, T_DAY, up); paintTin(cv.tDusk, T_DUSK, up); paintTin(cv.tNight, T_NIGHT, up);
  for (const x of Object.values(cv)) x.ppVer = (x.ppVer || 0) + 1;
};
(window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
  if (!D || !D.maps || !D.names || !D.ometa || D.__tobiasCase) return D;
  D.__tobiasCase = true;
  for (const k of ["h", "m"]) { cv[k + "Day"] = mk(CW, CH); cv[k + "Dusk"] = mk(CW, CH); cv[k + "Night"] = mk(CW, CH); }
  cv.tDay = mk(TW, TH_ALL); cv.tDusk = mk(TW, TH_ALL); cv.tNight = mk(TW, TH_ALL);
  sig = ""; redraw();
  const add = (name, meta, pmeta) => { const i = D.names.length; D.names.push(name); D.ometa.push(meta);
    if (D.ometaP) for (const p of [0, 1, 3, 4]) if (D.ometaP[p] && pmeta && pmeta[p]) D.ometaP[p][i] = pmeta[p];
    return i; };
  const H = D.maps.harbour;
  if (H && Array.isArray(H.objs) && !H.inside) {
    const meta = (c) => [0, 0, CW, CH, 0, 0, 0, 0, CW >> 1, null, null, c];
    for (const [k, where] of [["h", "harbor"], ["m", "night_market"]]) {
      const st = STALLS[where];
      const i = add("enzo_glass_case_" + k, meta(cv[k + "Day"]), { 0: meta(cv[k + "Day"]), 1: meta(cv[k + "Day"]), 3: meta(cv[k + "Dusk"]), 4: meta(cv[k + "Night"]) });
      H.objs.push([i, st.tx * 16 + 8, st.ty * 16 + 14]);
    }
  }
  const FR = D.maps[TIN.map];
  if (FR && Array.isArray(FR.objs) && !FR.inside) {
    const meta = (c) => [0, 0, TW, TH_ALL, 0, 0, 0, 0, TW >> 1, null, null, c];
    const i = add("nell_tin_roof", meta(cv.tDay), { 0: meta(cv.tDay), 1: meta(cv.tDay), 3: meta(cv.tDusk), 4: meta(cv.tNight) });
    FR.objs.push([i, TIN.px, TIN.py]);
  }
  return D;
});
setInterval(() => { try { redraw(); } catch (e) {} }, 1000);
(window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
  const s = cur(null); if (!s) return [];
  const r = [], o = out(s);
  if (o) { const st = STALLS[o];
    r.push({ id: st.lid + ":glasscase_look", label: "Enzo's glass case", map: st.map, tx: st.tx, ty: st.ty, px: st.tx * 16 + 8, wpx: CW + 4, hpx: CH + 6, lid: st.lid,
      action: { id: "glasscase_look", scene: "glasscase_look" } }); }
  if (tinUp(s)) r.push({ id: TIN.lid + ":magpie_tin_look", label: "Something on the net-loft roof", map: TIN.map, tx: TIN.tx, ty: TIN.ty, px: TIN.px, wpx: 12, hpx: TIN.ty * 16 + 12 - TIN.top + 6, lid: TIN.lid,
    action: { id: "magpie_tin_look", scene: "magpie_tin_look" } });
  return r;
});
})(defineWorld, defineScene);
</script>
