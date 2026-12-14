// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Der Pfarrgarten auf Church Hill (Quest „A Yellow Rose“, 71-q-ashton.js; QUESTS.md › Ashton, [NEU]).
// Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“): Den ummauerten Garten hinter dem Pfarrhaus (church_hill__11, „The
// Vicarage“) gibt es schon immer: ein Sprite auf der Außenkarte Church Hill (Pixelart, Palettenfarben, Tag-/Dämmerungs-/Nachtfassung
// wie 71-q-inya-hutch.js), eine Stelle „The vicarage garden“ von Tag 1 an (über die Mauer schauen; Text je Tag im Wechsel) und eine
// Gesprächsoption bei Reverend Bray („Is that your garden, behind the vicarage?“). Story-Dateien müssen diese Datei NICHT lesen.
//
// WAS HIER LEBT
//   · Der Garten (Außenkarte „Church Hill“, nördlich hinter dem Pfarrhaus, Kacheln 63–68 × 8–11, gesperrt; Tor links vorn bei Kachel
//     64/12, der Baum hinter dem Pfarrhaus steht davor): hinten die Mauer nach Süden mit dem alten gelben Kletterer (fast ohne Dornen),
//     in der Mitte ein Eisenbogen mit einem verwilderten roten Rambler, gleich innen am Tor ein Hundsrosen-Gestrüpp mit Hagebutten,
//     vorn die niedrige Mauer mit dem Holztor, mit Gartenschnur zugebunden.
//   · Der Topf (nur in und nach der Quest): ein Tontopf auf der Mauerkrone hinten, darin ein bewurzelter Absenker mit einer Knospe.
//     Blüte nach Sonne: jeden Morgen zählt das Modul, ob der Vortag mittags klar war (STORY.weather.at(Tag, 12:00) === "clear");
//     nach drei solchen Tagen ist die Knospe am Morgen offen, spätestens am sechsten Tag nach dem Eintopfen (Annahme, OPEN O-163).
//     Der Kletterer an der Mauer blüht ab dem Tag, an dem die Knospe im Topf aufgeht, drei Wochen lang mit (gelbe Pünktchen).
//   · Ton: bewusst stumm (ein ruhendes Kartenobjekt ohne Bewegung; der Wechsel Knospe → Blüte geschieht über Nacht, ungesehen).
//
// SCHNITTSTELLE (STORY.vicarage)
//   GATE                       { map, tx, ty, lid } der Stelle vor dem Tor
//   pot()                      Schritt: Absenker eingetopft (heute), Zählung beginnt morgen
//   take()                     Schritt: die Blüte ist abgeschnitten
//   potted(s) / open(s) / taken(s)   Zustand des Topfs      sun(s)  gezählte Sonnentage seit dem Eintopfen (0–3)
//   bud(s)                     0 kein Topf · 1 grüne Knospe · 2 Knospe zeigt Farbe · 3 offen · 4 abgeschnitten
//   openDay(s)                 Tag, an dem die Knospe aufging, oder null
//   claim(fn)                  fn(s) → true: die Standardstelle „The vicarage garden“ ausblenden (eine Story-Datei bietet dort
//                              gerade ihre eigene an, gleiche Kachel)
// SPIELSTAND (nur hier geschrieben): s.vars.vg = { pot, sun, chk, open, took }; Flag vg_bray_asked (Gesprächsoption bei Bray).
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const peek = (s) => { s = cur(s); return (s && s.vars && s.vars.vg) || {}; };
const VG = (s) => { s.vars = s.vars || {}; return s.vars.vg || (s.vars.vg = {}); };
const GATE = { map: "church_hill", tx: 64, ty: 12, lid: "w_church" };
const NEED_SUN = 3, MAX_WAIT = 6, FLOWER_DAYS = 21;
const CLAIMS = [];
// War Tag d mittags klar? (ohne Wetter-Baustein, z. B. in den Prüfwerkzeugen: ja)
const sunny = (d) => { try { return !(STORY.weather && STORY.weather.at) || STORY.weather.at(d, 12 * 60) === "clear"; } catch (e) { return true; } };
const isOpen = (s) => { const v = peek(s); return !!v.pot && !!v.open; };
STORY.vicarage = {
  GATE,
  pot: () => ({ run: (s) => { const v = VG(s); v.pot = s.day; v.sun = 0; v.chk = s.day; v.open = null; v.took = null; }, _h: ["vicarage_pot"] }),
  take: () => ({ run: (s) => { VG(s).took = s.day; }, _h: ["vicarage_take"] }),
  potted: (s) => !!peek(s).pot,
  open: isOpen,
  taken: (s) => !!peek(s).took,
  sun: (s) => peek(s).sun || 0,
  openDay: (s) => peek(s).open || null,
  bud: (s) => { const v = peek(s); if (!v.pot) return 0; if (v.took) return 4; if (v.open) return 3; return (v.sun || 0) >= 2 ? 2 : 1; },
  claim: (fn) => { if (typeof fn === "function") CLAIMS.push(fn); }
};

// Jeden Morgen (STORY.earlyWake, vorn eingehängt, gibt nie eine Weckzeit vor): die Tage seit der letzten Zählung nachtragen.
// Antwortet ein anderes Modul früher mit einer Weckzeit, holt der nächste Morgen die Zählung nach (chk).
function count(s) {
  const v = (s.vars || {}).vg; if (!v || !v.pot || v.open) return;
  for (let d = (v.chk || v.pot) + 1; d <= s.day - 1; d++) { if (sunny(d)) v.sun = Math.min(NEED_SUN, (v.sun || 0) + 1); v.chk = d; }
  if ((v.sun || 0) >= NEED_SUN || s.day >= v.pot + MAX_WAIT) v.open = s.day;
}
STORY.earlyWake = STORY.earlyWake || [];
STORY.earlyWake.unshift((s) => { try { count(s); } catch (e) {} return null; });

// ═══════════════ Über die Mauer schauen (Standardstelle, ab Tag 1) ═══════════════
const LOOK = [
  "The vicarage garden: a dry-stone wall higher than your head, and a wooden gate tied shut with a loop of garden twine. Over the top, green, and more green.",
  "Behind the vicarage the wall runs off into the grass and comes back again, a square of stone with nobody in it. A long climber lies along the far wall like a coat over a chair.",
  "The twine on the vicarage gate has been knotted and re-knotted so many times it's mostly knot. Over the wall, something has gone up an iron arch and kept going."
];
const LOOK_EVE = "The vicarage garden is a black square behind the house. Something rustles in it, cat-sized, and stops.";
scene("vg_look", { steps: [
  { text: (s) => LOOK[s.day % LOOK.length], when: (s) => s.minutes >= 6 * 60 && s.minutes < 20 * 60 + 30 && !STORY.vicarage.potted(s) },
  { text: LOOK_EVE, when: (s) => (s.minutes < 6 * 60 || s.minutes >= 20 * 60 + 30) && !STORY.vicarage.potted(s) },
  { text: "The vicarage garden is a black square behind the house. On the far wall you can just make out the pot on the coping, a darker shape against the dark.",
    when: (s) => STORY.vicarage.potted(s) && (s.minutes < 6 * 60 || s.minutes >= 20 * 60 + 30) },
  { text: "Over the wall of the vicarage garden, on the coping of the far wall: the clay pot, and the bud in it, waiting.",
    when: (s) => STORY.vicarage.potted(s) && s.minutes >= 6 * 60 && s.minutes < 20 * 60 + 30 && !STORY.vicarage.openDay(s) },
  { text: "Over the wall of the vicarage garden the old climber on the far wall is starred all over with small yellow roses. On the coping, in its clay pot, your rooted shoot has leaves and no flower.",
    when: (s) => STORY.vicarage.potted(s) && s.minutes >= 6 * 60 && s.minutes < 20 * 60 + 30 && !!STORY.vicarage.openDay(s) && s.day - STORY.vicarage.openDay(s) < FLOWER_DAYS },
  { text: "The vicarage garden has gone back to green. On the coping of the far wall there's still a clay pot with a shoot in it, and somebody has been giving it the dregs of their tea.",
    when: (s) => STORY.vicarage.potted(s) && s.minutes >= 6 * 60 && s.minutes < 20 * 60 + 30 && !!STORY.vicarage.openDay(s) && s.day - STORY.vicarage.openDay(s) >= FLOWER_DAYS },
  { think: "It's the vicar's garden. Not mine to walk into.", when: (s) => !STORY.vicarage.potted(s) && !(s.flags || {}).vg_looked },
  { flag: "vg_looked" },
  { talk: true, time: 1 }
] });

// ═══════════════ Bray: der Garten (rückwirkend, einmal) ═══════════════
scene("vg_bray", { steps: [
  { say: "bray", text: "\"A garden? That's a strong word. It's a wall with ambitions.\"" },
  { say: "bray", text: "\"It came with the house, and the roses came with the garden, and I came last, and nobody asked me. I can't tell one rose from another until it's out. I know organs.\"" },
  { say: "bray", text: "\"The cat goes in. Ezekiel says the Fairweather girl goes in. I don't ask either of them what they find.\"" },
  { flag: "vg_bray_asked" }, LEARN("bray_x_vicarage_garden"),
  { talk: true, time: 2 }
] });
STORY.talkExtra = STORY.talkExtra || [];
const claimed = (s) => CLAIMS.some(f => { try { return !!f(s); } catch (e) { return false; } });
STORY.talkExtra.push((id) => id !== "bray" ? null : [
  { text: "\"Is that your garden, behind the vicarage?\"", when: (s) => !(s.flags || {}).vg_bray_asked && !!(s.flags || {}).vg_looked && !claimed(s),
    steps: [{ say: "rowan", text: "\"Is that your garden, behind the vicarage?\"" }, { scene: "vg_bray" }] }
]);

// ═══════════════ Auf der Karte (nur im Browser) ═══════════════
if (typeof window === "undefined" || typeof document === "undefined") return;
(window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
  const s = cur(null); if (!s || claimed(s)) return [];
  return [{ id: "w_church:vg_look", label: "The vicarage garden", map: GATE.map, tx: GATE.tx, ty: GATE.ty, lid: GATE.lid, action: { id: "vg_look", scene: "vg_look" } }];
});

const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.setAttribute("data-pp-px", "aus"); return c; };
// Farben: k Umriss · c Mauerkrone · s/S Steine dunkel/hell · m Fugen · g/G/L Blätter dunkel/mittel/hell · b Knospe grün ·
// y/Y Gelb (Blüte) · r Rot (Rambler) · R verblühtes Braun · h Hagebutte · i Eisenbogen · w/W Holz dunkel/hell · t Schnur ·
// p/P Tontopf dunkel/hell · d Erde · n Gras dunkel · N Gras hell
const DAY = { k: "#141414", c: "#b9b9b9", s: "#7f7f7f", S: "#a8a8a8", m: "#535353", g: "#2f4e1d", G: "#3a5a25", L: "#5b9438",
  b: "#80bf59", y: "#f8ca21", Y: "#ffe469", r: "#a60f39", R: "#6a1c14", h: "#c80000", i: "#3e3e51", w: "#784437", W: "#b06746", t: "#e0c085",
  p: "#8e503a", P: "#c7855b", d: "#6b4a2a", n: "#5b9438", N: "#80bf59" };
// Dämmerung: die Karte malt Laub und Wiese in der Dämmerung fast wie am Tag (Bäume daneben); nur Steine und Holz eine Stufe dunkler
const DUSK = Object.assign({}, DAY, { c: "#a8a8a8", S: "#7f7f7f", s: "#686868", w: "#5a341a", W: "#784437", t: "#a89370" });
const NIGHT = { k: "#08060c", c: "#3e3e51", s: "#282834", S: "#323232", m: "#12101f", g: "#0a1a04", G: "#18300a", L: "#1a4128",
  b: "#2f4e1d", y: "#72541d", Y: "#8b5b04", r: "#4b1021", R: "#27180c", h: "#4b1021", i: "#12101f", w: "#311402", W: "#3a2412", t: "#535353",
  p: "#4a2a10", P: "#68332a", d: "#27180c", n: "#18300a", N: "#2f4e1d" };
const GW = 80, GH = 60;
const hsh = (x, y, k) => { let n = (x * 374761393 + y * 668265263 + (k || 0) * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0); };
// bloom: Kletterer blüht · bud: 0–4 wie STORY.vicarage.bud
// Laub als Klumpen (Ellipsen) mit hartem Umriss: oben eine helle Kante, innen dunkel/mittel nach Raster
const inBlob = (E, x, y) => E.some(([cx, cy, rx, ry]) => ((x - cx) * (x - cx)) / (rx * rx) + ((y - cy) * (y - cy)) / (ry * ry) <= 1);
function blob(f, E, x0, y0, x1, y1, k) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (inBlob(E, x, y)) continue;
    if (inBlob(E, x + 1, y) || inBlob(E, x - 1, y) || inBlob(E, x, y + 1) || inBlob(E, x, y - 1)) f(x, y, 1, 1, "k");
  }
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (!inBlob(E, x, y)) continue;
    const n = hsh(x, y, k) % 6;
    f(x, y, 1, 1, !inBlob(E, x, y - 1) || (!inBlob(E, x, y - 2) && n < 3) ? "L" : n === 0 ? "L" : n < 3 ? "G" : "g");
  }
}
const CLIMB = [[13, 10, 9, 7], [27, 9, 9, 7], [41, 11, 8, 6], [55, 9, 9, 7], [66, 12, 6, 5]];
const ARCH = [[40, 21, 8, 4], [34, 27, 3, 6], [46, 27, 3, 6]];
const BRIAR = [[66, 39, 8, 6], [60, 34, 4, 3], [71, 34, 3, 3]];
function paint(c, C, bloom, bud) {
  const g = c.getContext("2d"); g.clearRect(0, 0, GW, GH);
  // gespiegelt gezeichnet (Tor links vorn, Topf links hinten): die Koordinaten unten zählen von rechts
  const f = (x, y, w, h, k) => { if (!C[k]) return; g.fillStyle = C[k]; g.fillRect(GW - x - w, y, w, h); };
  // Boden im Garten: Gras, vereinzelt hellere Halme, ein paar Erdflecken
  f(3, 19, GW - 6, 29, "n");
  for (let y = 19; y < 48; y++) for (let x = 3; x < 77; x++) if (hsh(x, y, 1) % 13 === 0) { f(x, y, 1, 1, "N"); f(x, y - 1, 1, 1, "N"); }
  for (const [x, y, w] of [[29, 42, 6], [50, 25, 5], [12, 38, 7], [20, 30, 4]]) { f(x, y, w, 2, "d"); f(x + 1, y + 2, w - 2, 1, "d"); }
  // Hintere Mauer (nach Süden): Krone und Steinlagen
  f(0, 5, GW, 15, "k"); f(1, 6, GW - 2, 3, "c");
  for (let row = 0; row < 3; row++) {
    const y = 9 + row * 3, off = row % 2 ? 4 : 0;
    f(1, y, GW - 2, 3, "m");
    for (let x = 1 - off; x < GW - 1; x += 8) { const x0 = Math.max(1, x), x1 = Math.min(GW - 1, x + 7); if (x1 > x0) f(x0, y, x1 - x0, 2, (hsh(x, y) & 1) ? "S" : "s"); }
  }
  f(1, 18, GW - 2, 1, "m");
  // Seitenmauern (nur die Krone sichtbar)
  f(0, 8, 4, 41, "k"); f(1, 8, 2, 40, "c"); f(76, 8, 4, 41, "k"); f(77, 8, 2, 40, "c");
  // Der alte Kletterer an der hinteren Mauer: Laubfächer über die Krone, Knospen bzw. Blüten
  blob(f, CLIMB, 2, 1, 78, 20, 3);
  for (let i = 0; i < 30; i++) {
    const x = 6 + (hsh(i, 5) % 66), y = 4 + (hsh(i, 6) % 12); if (!inBlob(CLIMB, x, y) || !inBlob(CLIMB, x + 1, y + 1)) continue;
    if (bloom) { f(x, y, 2, 2, "y"); f(x, y, 1, 1, "Y"); } else if (i % 2 === 0) f(x, y, 1, 1, "b");
  }
  // Eisenbogen mit verwildertem Rambler: eine dunkelrote Blüte, eine verblühte
  f(35, 24, 1, 17, "i"); f(45, 24, 1, 17, "i"); f(34, 40, 3, 1, "k"); f(44, 40, 3, 1, "k");
  blob(f, ARCH, 28, 15, 52, 36, 7);
  f(41, 19, 2, 2, "r"); f(41, 19, 1, 1, "h"); f(33, 25, 2, 2, "R");
  // Hundsrose gleich innen am Tor: Klumpen mit Hagebutten
  blob(f, BRIAR, 54, 28, 76, 47, 11);
  for (const [x, y] of [[61, 34], [64, 37], [68, 36], [71, 33], [62, 41], [67, 42], [72, 39]]) { f(x, y, 1, 2, "h"); }
  // Vordere Mauer mit dem Holztor (zugebunden)
  f(0, 47, GW, 13, "k"); f(1, 48, GW - 2, 3, "c");
  for (let row = 0; row < 2; row++) {
    const y = 51 + row * 3, off = row % 2 ? 4 : 0;
    f(1, y, GW - 2, 3, "m");
    for (let x = 1 - off; x < GW - 1; x += 8) { const x0 = Math.max(1, x), x1 = Math.min(GW - 1, x + 7); if (x1 > x0) f(x0, y, x1 - x0, 2, (hsh(x, y + 9) & 1) ? "S" : "s"); }
  }
  f(52, 45, 14, 15, "k");
  for (let x = 53; x < 65; x += 3) { f(x, 46, 2, 13, "w"); f(x, 46, 1, 13, "W"); }
  f(53, 49, 12, 1, "w"); f(53, 55, 12, 1, "w");
  f(65, 50, 1, 3, "t"); f(66, 51, 1, 1, "t");
  // Der Topf auf der Mauerkrone (im Bild links hinten)
  if (bud) {
    const px = 66, py = 2;
    f(px - 1, py + 3, 9, 6, "k"); f(px, py + 4, 7, 4, "p"); f(px, py + 4, 7, 1, "P"); f(px + 1, py + 8, 5, 1, "k");
    f(px + 3, py, 1, 4, "G"); f(px + 1, py + 2, 2, 1, "L"); f(px + 4, py + 1, 2, 1, "L");      // Stiel und zwei Blätter
    if (bud === 1) { f(px + 2, py - 2, 3, 2, "b"); f(px + 3, py - 3, 1, 1, "b"); }
    else if (bud === 2) { f(px + 2, py - 2, 3, 2, "b"); f(px + 3, py - 3, 1, 1, "y"); }
    else if (bud === 3) { f(px + 1, py - 4, 5, 4, "y"); f(px + 2, py - 3, 3, 2, "Y"); f(px + 3, py - 2, 1, 1, "y"); }
  }
}

const cv = { day: null, dusk: null, night: null };
let sig = "";
const redraw = () => {
  if (!cv.day) return;
  const s = cur(null), V = STORY.vicarage, od = s ? V.openDay(s) : null;
  const bloom = !!(s && od && s.day - od < FLOWER_DAYS), bud = s ? V.bud(s) : 0, k = (bloom ? 1 : 0) + ":" + bud;
  if (k === sig) return; sig = k;
  for (const [c, C] of [[cv.day, DAY], [cv.dusk, DUSK], [cv.night, NIGHT]]) { paint(c, C, bloom, bud); c.ppVer = (c.ppVer || 0) + 1; }
};
(window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
  if (!D || !D.maps || !D.names || !D.ometa || D.__vicarageGarden) return D;
  const m = D.maps[GATE.map]; if (!m || !Array.isArray(m.objs)) return D;
  D.__vicarageGarden = true;
  cv.day = mk(GW, GH); cv.dusk = mk(GW, GH); cv.night = mk(GW, GH); sig = ""; redraw();
  const meta = (c) => [0, 0, GW, GH, 0, 0, 0, 0, GW >> 1, null, null, c];
  const i = D.names.length; D.names.push("vicarage_garden"); D.ometa.push(meta(cv.day));
  if (D.ometaP) for (const [p, c] of [[0, cv.day], [1, cv.day], [3, cv.dusk], [4, cv.night]]) if (D.ometaP[p]) D.ometaP[p][i] = meta(c);
  // Wiese hinter dem Pfarrhaus: das Tor (Bildspalte 20, gespiegelt) genau über der Stelle (Kachel 64/12), Fuß der Vordermauer unten
  // in Zeile 11 (der Baum hinter dem Pfarrhaus, Fuß 1080/240, Krone ab y 184, steht davor und deckt nichts zu)
  const left = GATE.tx * 16 + 8 - 20, base = GATE.ty * 16 - 8;
  m.objs.push([i, left + (GW >> 1), base]);
  // Mauern und Garten sperren (Kacheln unter dem Bild ab der Hinterkante, Zeilen 8–11): Rowan geht nur durchs Tor, in den Szenen
  const str = typeof m.block === "string", B = str ? Uint8Array.from(atob(m.block), (ch) => ch.charCodeAt(0)) : Uint8Array.from(m.block);
  for (let ty = Math.floor((base - GH + 8) / 16); ty <= Math.floor((base - 1) / 16); ty++)
    for (let tx = Math.floor(left / 16); tx <= Math.floor((left + GW - 1) / 16); tx++) B[ty * m.w + tx] = 1;
  if (str) { let t = ""; for (let k = 0; k < B.length; k++) t += String.fromCharCode(B[k]); m.block = btoa(t); } else m.block = B;
  return D;
});
setInterval(() => { try { redraw(); } catch (e) {} }, 1000);
})(defineWorld, defineScene);
