<script>/* 71-q-maisie-table.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Der Studiotisch und seine Teile (Quest „Ordinary Light“, 71-q-maisie.js; QUESTS.md › Maisie). Spielgestalter
// 10.12.2026 („Neue Dinge gibt es rückwirkend“): Was die Quest braucht, steht schon immer auf der Karte, als Laufzeit-Sprites in
// Kartenpixeln (Pixelart, Palettenfarben, Tag- und Nachtfassung wie 71-q-eberhart-plan.js), mit einer Klickstelle und einer kurzen
// Ansicht (Rowan sieht hin). Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten.
//
// AUF DER KARTE (fest, Kanon ab hier)
//   · Der Studiotisch im Broadcast Studio (Karte „Broadcast Studio“, campus_east__1, Mitte des Raums vor den Monitoren, 48 × 30): der Holo-Tisch,
//     auf dem die Partien für The Top Deck gespielt werden. Zustand 0 (vor der Quest): an, zwei flache Creature-Scheiben stehen darauf;
//     1 (ab dem Tag, an dem er stirbt): aus, die Scheiben liegen; 2 (nach der Sendung): an, ein kleiner Scrap Plow steht darauf, an der
//     Seite der Messingkasten des Strombegrenzers.
//   · Projektor vier: der vierte Dreibein-Projektor in der Reihe (rechts, an der Wand), mit Ganis gelbem Zettel „NOT FOUR. —G.“.
//     Nach der durchgebrannten Probenacht verrußt (Linse schwarz, Zettel angesengt).
//   · Ein alter Kinoprojektor (zwei Spulen) auf einer umgedrehten Kiste links neben Merricks roter Bude auf dem Markt (Karte market), mit
//     Preisschild, bis Rowan den Motor gekauft hat (etwas abseits von Merricks Platz, sonst verdeckte er ihn und fing den Klick ab).
//   · Ein Stapel toter Kartenscanner im Sleeve & Binder (town_north__2, links vor dem Tresen), bis Rowan sie für Maisie geholt hat.
//   · Eine Kiste mit Lampenersatzteilen im Leuchtturm (lighthouse__0, neben der rechten Kiste), mit Stroh und einem Glasprisma darin, bis
//     Silas es herausgibt; danach nur noch Stroh.
//
// SCHNITTSTELLE (STORY.studiotable)
//   PARTS                ["motor", "solder", "scanners", "prism"]       LABEL[part]  wie Rowan es nennt („the projector motor“ …)
//   take(part)           Schritt: Teil ist bei Maisie (einmal je Teil; merkt den Tag)       has(s, part)  count(s)  missing(s) (Liste)
//   phase(s)             Zustand des Tischs (0 an, 1 tot, 2 umgebaut)                       setPhase(n)  Schritt
//   sooty(s)             Projektor vier verrußt?                                            soot()       Schritt (einmal)
// SPIELSTAND (nur hier geschrieben): s.vars.mtable = { parts: { <teil>: Tag }, phase, soot }.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function (world, scene) {
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const hasDOM = typeof document !== "undefined" && typeof window !== "undefined";
const PARTS = ["motor", "solder", "scanners", "prism"];
const LABEL = { motor: "the projector motor", solder: "the solder", scanners: "the card scanners", prism: "the prism" };
const peek = (s) => ((s && s.vars) || {}).mtable || null;
const SV = (s) => { s.vars = s.vars || {}; return s.vars.mtable || (s.vars.mtable = { parts: {}, phase: 0, soot: false }); };
const has = (s, p) => !!((peek(cur(s)) || {}).parts || {})[p];
STORY.studiotable = {
  PARTS, LABEL,
  take: (p) => ({ run: (s) => { const v = SV(s); if (!v.parts[p]) v.parts[p] = s.day; }, _h: ["mtable_take", p] }),
  has: (s, p) => has(s, p),
  count: (s) => PARTS.filter(p => has(s, p)).length,
  missing: (s) => PARTS.filter(p => !has(s, p)),
  phase: (s) => (peek(cur(s)) || {}).phase || 0,
  setPhase: (n) => ({ run: (s) => { SV(s).phase = n; }, _h: ["mtable_phase", n] }),
  sooty: (s) => !!(peek(cur(s)) || {}).soot,
  soot: () => ({ run: (s) => { SV(s).soot = true; }, _h: ["mtable_soot"] })
};

// ═══════════════ Ansichten (Klick auf die Sprites) ═══════════════
const N = (t, o) => Object.assign({ text: t }, o || {});
const PH = (n) => (s) => STORY.studiotable.phase(s) === n;
scene("mtable_look", {
  steps: [
    N("The studio table: a holo-table as long as a door, with a dark metal rim and a glass top ruled into squares. The Top Deck plays its games on it.", { when: PH(0) }),
    N("Two Creatures stand on the glass, flat as playing cards held up on their edges, and flicker a little when anybody walks past.", { when: PH(0) }),
    N("The studio table is dark. The glass top is just glass. Two Creature discs lie flat on it where they fell, like coins somebody dropped.", { when: PH(1) }),
    N("The studio table is lit. A little Scrap Plow stands on the glass, no taller than your hand, and every few seconds it shifts its weight from one track to the other.", { when: PH(2) }),
    N("Screwed to the rim, where nobody can knock it, is a brass box with a red lamp and a label in capitals: LIMITER. DO NOT BRIDGE.", { when: PH(2) }),
    { talk: true, time: 1 }
  ]
});
scene("mtable_proj4", {
  steps: [
    N("The fourth projector in the row, on its own at the end by the wall. On top of the housing, taped flat with three strips of gaffer tape, is a yellow note: NOT FOUR. —G.", { when: (s) => !STORY.studiotable.sooty(s) }),
    N("The fourth projector in the row, on its own at the end by the wall. The lens is black. The housing is black around the vents, and the yellow note on top has gone brown at one corner: NOT FOUR. —G.", { when: (s) => STORY.studiotable.sooty(s) }),
    { talk: true, time: 1 }
  ]
});
scene("mtable_cine", {
  steps: [
    N("Beside the red stall, on an upturned crate, stands an old cine projector with two empty reels on its arms, like a beetle holding up its hands. A paper tag on a string: AS IS. TURNS."),
    { talk: true, time: 1 }
  ]
});
scene("mtable_scanners", {
  steps: [
    N("Three flat gray boxes on the floor by the counter, one on top of another, each with a slot for a card and a little red light that isn't lit. Somebody has written DEAD on the top one in grease pencil, and under it, smaller: KEEP."),
    { talk: true, time: 1 }
  ]
});
scene("mtable_crate", {
  steps: [
    N("A wooden crate with LAMP SPARES stenciled on the side. Straw, and in the straw, wrapped in a cloth that has come loose at one end, a block of cut glass the length of your thumb. It throws a tiny rainbow on the floor.", { when: (s) => !has(s, "prism") }),
    N("A wooden crate with LAMP SPARES stenciled on the side. Straw, and a folded cloth with nothing in it.", { when: (s) => has(s, "prism") }),
    { talk: true, time: 1 }
  ]
});

// ═══════════════ Auf der Karte (nur im Browser) ═══════════════
if (!hasDOM) return;
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.setAttribute("data-pp-px", "aus"); return c; };
const FILL = (c, P) => { const g = c.getContext("2d"); return (x, y, w, h, k) => { g.fillStyle = P[k] || k; g.fillRect(x, y, w, h); }; };
// Farben (Palette); Nachtfassung: Gehäuse dunkler, leuchtende Flächen bleiben
const DAY = { k: "#08060c", m: "#3e3e51", M: "#7e7d9b", l: "#323232", g: "#07aec5", G: "#91e6e6", h: "#b6eff7", d: "#1a1a2e", D: "#282834",
  y: "#ffdd00", Y: "#8b5b04", r: "#ef2929", R: "#5b0102", b: "#c68206", B: "#8b5b04", s: "#a8a8a8", S: "#7f7f7f", t: "#535353", w: "#fff8e8",
  o: "#6e4421", O: "#4a2a10", a: "#f4ae64", x: "#222222", e: "#ffdd00" };
const NIGHT = Object.assign({}, DAY, { m: "#1a1a2e", M: "#3e3e51", l: "#12101f", s: "#7e7d9b", S: "#3e3e51", t: "#282834", w: "#7e7d9b", o: "#3a2412",
  O: "#1f0f04", a: "#8e503a", b: "#8b5b04", B: "#4a2a10", y: "#c68206" });
// Studiotisch (48 × 30; Spieltest 15.12.2026, O-267: vorher 32 × 18, der Stern der Klickstelle deckte den kleinen Plow zu). Glasplatte in
// Aufsicht mit Karoraster, Rand, Beine und Projektorkasten darunter; die Hologramme stehen auf der hinteren Hälfte des Glases. Zustand 2: der
// Scrap Plow rechts auf dem Glas (Ketten, Kasten, Gesicht mit gelben Augen, Schaufel nach links, ein Arm), der Begrenzer links am Rand.
// Der Stern der Klickstelle sitzt links von der Mitte (SPRITES.table.sdx), über leerem Glas.
const TW = 48, TH = 30;
function paintTable(c, P, ph) {
  const f = FILL(c, P); c.getContext("2d").clearRect(0, 0, TW, TH);
  const on = ph !== 1;
  f(3, 23, 3, 7, "k"); f(42, 23, 3, 7, "k"); f(4, 23, 1, 6, "m"); f(43, 23, 1, 6, "m");                     // Beine
  f(17, 23, 14, 6, "k"); f(18, 24, 12, 4, "l"); f(18, 24, 12, 1, "t"); f(23, 25, 2, 2, on ? "G" : "D");     // Projektorkasten
  f(0, 13, 48, 11, "k"); f(1, 14, 46, 7, on ? "g" : "d");                                                   // Rahmen, Glas
  if (on) f(1, 14, 46, 1, "G");
  for (let x = 7; x < 47; x += 6) f(x, 15, 1, 6, on ? "G" : "D");
  f(1, 17, 46, 1, on ? "G" : "D"); f(1, 19, 46, 1, on ? "G" : "D");
  f(1, 21, 46, 1, "M"); f(1, 22, 46, 1, "m");                                                               // Vorderkante
  if (ph === 0) {                                                                                           // zwei flache Scheiben
    f(9, 3, 1, 13, "k"); f(10, 3, 4, 12, "h"); f(10, 3, 4, 1, "G"); f(10, 15, 4, 1, "G");
    f(11, 5, 2, 2, "g"); f(10, 7, 4, 4, "g"); f(10, 11, 1, 3, "g"); f(13, 11, 1, 3, "g");                   // Umriss einer Creature
    f(32, 4, 1, 12, "k"); f(33, 4, 4, 11, "h"); f(33, 4, 4, 1, "G"); f(33, 15, 4, 1, "G");
    f(34, 6, 2, 2, "g"); f(33, 8, 4, 3, "g"); f(33, 11, 1, 3, "g"); f(36, 11, 1, 3, "g");
  }
  if (ph === 1) { f(8, 16, 6, 1, "D"); f(9, 18, 4, 1, "D"); f(31, 17, 6, 1, "D"); f(32, 15, 4, 1, "D"); }   // umgekippt
  if (ph === 2) {                                                                                           // Scrap Plow, Begrenzer
    f(29, 17, 13, 1, "h");                                                                                  // Lichtfleck unter den Ketten
    f(29, 13, 13, 4, "k"); f(30, 14, 11, 2, "t"); for (let x = 30; x < 41; x += 2) f(x, 14, 1, 1, "S");     // Ketten
    f(30, 4, 10, 10, "k"); f(31, 5, 8, 8, "s"); f(31, 11, 8, 2, "S");                                       // Kasten
    f(32, 6, 6, 3, "x"); f(33, 7, 1, 1, "e"); f(36, 7, 1, 1, "e");                                          // Gesicht, gelbe Augen
    f(34, 2, 1, 2, "k"); f(33, 1, 3, 1, "k"); f(34, 1, 1, 1, "r");                                          // Antenne
    f(25, 10, 4, 7, "k"); f(26, 11, 2, 5, "b"); f(26, 15, 2, 1, "B"); f(28, 12, 2, 1, "k");                 // Schaufel
    f(40, 6, 3, 2, "k"); f(42, 3, 2, 4, "k"); f(42, 4, 1, 2, "S");                                          // Arm, erhoben
    f(1, 19, 7, 6, "k"); f(2, 20, 5, 4, "b"); f(2, 23, 5, 1, "B"); f(3, 21, 1, 1, "r"); f(5, 21, 1, 1, "w");  // Begrenzer am Rand
  }
}
// Projektor vier (16 × 37): dieselbe Dreibein-Form wie die drei Projektoren der Reihe (Kartenobjekt i_tripod, Pixel für Pixel
// nachgezeichnet, Spieltest 15.12.2026: vorher halb so groß und wie ein Mikrofonständer), oben Ganis gelber Zettel; verrußt: Gehäuse
// und Linse schwarz, Zettel angesengt. Buchstaben: a Umriss, b/e Lichtkappe, c/k/l Gehäuse und Beine, d/f Lämpchen, g/h Linsenring, i/j Linse
const PW = 16, PHh = 37;
const PROJ = ["....aaaa........", "...abbbbaaaaa...", "..acbbbbccccca..", "..acbbbbccddca..", "..aceeeeccddca..", "..aceeeeccffca..", "..acccccccccca..",
  "..acccccccccca..", "..acccccccccca..", "..aggccccccgga..", "..aggccccccgga..", "..aggccccccgga..", "..aghhhhhhhhga..", "..aghgiijgghga..",
  "..aghgjjjgghga..", "...aagjjjggaa...", "....agggggga....", "....akklkkka....", "....acckkkka....", "....ackkckka....", "....ackllcka....",
  "...acckllkkka...", "...ackkllckka...", "...ackakkacka...", "..acckakkakkka..", "..acckaaaackka..", "..aclka..akkka..", "..acka....akka..",
  ".accka....ackka.", ".aclka....akkka.", ".acka......akka.", "accka......ackka", "accka......akkka", "ackka......ackka", "acka........acka",
  ".aa..........aa.", "................"];
const PROJ_DAY = { a: "#12101f", b: "#ffffff", c: "#59606e", d: "#ff8566", e: "#e6e6e6", f: "#9d342f", g: "#291f3d", h: "#291f3d", i: "#b6eff7", j: "#74b8b8", k: "#3e3e51", l: "#282834" };
const PROJ_NIGHT = { a: "#170b28", b: "#405f8c", c: "#14285a", d: "#3e3e51", e: "#405f8c", f: "#291f3d", g: "#14285a", h: "#170b28", i: "#89abdc", j: "#2b457e", k: "#291f3d", l: "#170b28" };
const PROJ_SOOT = { b: "a", e: "h", c: "h", d: "l", f: "l", g: "a", i: "a", j: "h" };      // verrußt: Kappe und Gehäuse schwarz, Linse tot
function paintProj(c, P, soot) {
  const g = c.getContext("2d"); g.clearRect(0, 0, PW, PHh);
  const PP = P === NIGHT ? PROJ_NIGHT : PROJ_DAY;
  for (let y = 0; y < PHh; y++) for (let x = 0; x < PW; x++) { let k = PROJ[y][x]; if (k === ".") continue;
    if (soot && y < 17 && PROJ_SOOT[k]) k = PROJ_SOOT[k]; g.fillStyle = PP[k]; g.fillRect(x, y, 1, 1); }
  const f = FILL(c, P);                                                                                  // Ganis Zettel, flach auf der Kappe
  f(4, 1, 5, 3, "y"); f(5, 2, 3, 1, "l"); if (soot) { f(8, 1, 1, 3, "Y"); f(4, 3, 1, 1, "Y"); }
}
// Kinoprojektor (16 × 20): zwei Spulen auf Armen, Gehäuse, Linse, Preisschild, auf einer umgedrehten Kiste (wie im Text; Spieltest 15.12.2026)
const CWc = 16, CHc = 20;
function paintCine(c, P) {
  const f = FILL(c, P); c.getContext("2d").clearRect(0, 0, CWc, CHc);
  const reel = (x, y) => { f(x + 1, y, 3, 5, "k"); f(x, y + 1, 5, 3, "k"); f(x + 1, y + 1, 3, 3, "S"); f(x + 2, y + 2, 1, 1, "k"); };
  reel(1, 0); reel(8, 1); f(5, 4, 1, 3, "k"); f(9, 5, 1, 2, "k");
  f(1, 7, 13, 7, "k"); f(2, 8, 11, 5, "t"); f(2, 8, 11, 1, "S"); f(13, 9, 3, 3, "k"); f(14, 10, 1, 1, "G");
  f(3, 10, 3, 2, "w"); f(4, 11, 1, 1, "l");
  f(1, 14, 14, 6, "k"); f(2, 15, 12, 4, "o"); f(2, 17, 12, 1, "O"); f(5, 15, 1, 4, "O"); f(10, 15, 1, 4, "O");               // Kiste
}
// Tote Scanner (14 × 12): drei flache Kästen gestapelt, Schlitz, rote Lampe aus
const SW = 14, SH = 12;
function paintScan(c, P) {
  const f = FILL(c, P); c.getContext("2d").clearRect(0, 0, SW, SH);
  for (let i = 0; i < 3; i++) { const y = 9 - i * 4 + (i ? 0 : 0), x = i === 1 ? 1 : 0;
    f(x, y - 1, 13, 4, "k"); f(x + 1, y, 11, 2, "s"); f(x + 1, y + 1, 11, 1, "S"); f(x + 3, y, 6, 1, "t"); f(x + 10, y, 1, 1, "R"); }
  f(2, 1, 4, 1, "l");
}
// Kiste mit Lampenersatzteilen (14 × 11): Latten, Stroh; Glasprisma darin, solange es da ist
const KW = 14, KH = 11;
function paintCrate(c, P, prism) {
  const f = FILL(c, P); c.getContext("2d").clearRect(0, 0, KW, KH);
  f(0, 3, 14, 8, "k"); f(1, 4, 12, 6, "o"); f(1, 6, 12, 1, "O"); f(1, 8, 12, 1, "O"); f(4, 4, 1, 6, "O"); f(9, 4, 1, 6, "O");
  f(1, 2, 12, 2, "a"); f(2, 1, 2, 1, "a"); f(9, 1, 3, 1, "a");
  if (prism) { f(6, 0, 3, 3, "k"); f(7, 0, 1, 2, "h"); f(6, 1, 1, 1, "G"); f(8, 1, 1, 1, "w"); }
}
const SPRITES = {
  table: { name: "Broadcast Studio", W: TW, H: TH, px: 152, foot: 106, sdx: -6, lid: "broadcast_studio", label: "The studio table", scene: "mtable_look",
    sig: (s) => String(STORY.studiotable.phase(s)), paint: (c, P, s) => paintTable(c, P, STORY.studiotable.phase(s)) },
  proj4: { name: "Broadcast Studio", W: PW, H: PHh, px: 196, foot: 144, lid: "broadcast_studio", label: "Projector four", scene: "mtable_proj4",
    sig: (s) => STORY.studiotable.sooty(s) ? "s" : "", paint: (c, P, s) => paintProj(c, P, STORY.studiotable.sooty(s)) },
  cine: { map: "market", W: CWc, H: CHc, px: 664, foot: 504, lid: "w_market", label: "An old cine projector", scene: "mtable_cine",
    show: (s) => !has(s, "motor"), sig: () => "", paint: (c, P) => paintCine(c, P) },
  scanners: { name: "The Sleeve & Binder", W: SW, H: SH, px: 50, foot: 284, lid: "card_shop", label: "Dead card scanners", scene: "mtable_scanners",
    show: (s) => !has(s, "scanners"), sig: () => "", paint: (c, P) => paintScan(c, P) },
  crate: { name: "Mulligan Point Light", W: KW, H: KH, px: 152, foot: 158, lid: "lighthouse", label: "A crate of lamp spares", scene: "mtable_crate",
    sig: (s) => has(s, "prism") ? "" : "p", paint: (c, P, s) => paintCrate(c, P, !has(s, "prism")) }
};
const EMPTY = (c) => c.getContext("2d").clearRect(0, 0, c.width, c.height);
const sigs = {};
const redraw = () => {
  const s = cur(null); if (!s) return;
  for (const [k, sp] of Object.entries(SPRITES)) {
    if (!sp.day) continue;
    const vis = !sp.show || sp.show(s), key = (vis ? "v" : "-") + sp.sig(s);
    if (sigs[k] === key) continue; sigs[k] = key;
    for (const [c, P] of [[sp.day, DAY], [sp.night, NIGHT]]) { if (vis) sp.paint(c, P, s); else EMPTY(c); c.ppVer = (c.ppVer || 0) + 1; }
  }
};
(window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
  if (!D || !D.maps || !D.names || !D.ometa || D.__maisieTable) return D;
  D.__maisieTable = true;
  for (const [k, sp] of Object.entries(SPRITES)) {
    let id = sp.map || null;
    if (!id) for (const [mid, m] of Object.entries(D.maps)) if (m && m.inside && m.name === sp.name) { id = mid; break; }
    const m = id && D.maps[id]; if (!m || !Array.isArray(m.objs)) continue;
    sp.mapId = id; sp.day = mk(sp.W, sp.H); sp.night = mk(sp.W, sp.H);
    const i = D.names.length; D.names.push("mtable_" + k);
    D.ometa.push([0, 0, sp.W, sp.H, 0, 0, 0, 0, sp.W >> 1, null, null, sp.day]);
    if (D.ometaP && D.ometaP[4]) D.ometaP[4][i] = [0, 0, sp.W, sp.H, 0, 0, 0, 0, sp.W >> 1, null, null, sp.night];
    m.objs.push([i, sp.px, sp.foot]);
  }
  try { redraw(); } catch (e) {}
  return D;
});
setInterval(() => { try { redraw(); } catch (e) {} }, 1000);
(window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
  const s = cur(null); if (!s) return [];
  const out = [];
  for (const [k, sp] of Object.entries(SPRITES)) {
    if (!sp.mapId || (sp.show && !sp.show(s))) continue;
    const dx = sp.sdx || 0;   // Stern seitlich versetzt; die Klickfläche bleibt über dem ganzen Sprite
    out.push({ id: sp.lid + ":mtable_" + k, label: sp.label, map: sp.mapId, tx: sp.px >> 4, ty: sp.foot >> 4, px: sp.px + dx, wpx: sp.W + 2 + 2 * Math.abs(dx), hpx: sp.H + 2, lid: sp.lid,
      action: { id: "mtable_" + k, scene: sp.scene } });
  }
  return out;
});
})(defineWorld, defineScene);
</script>
