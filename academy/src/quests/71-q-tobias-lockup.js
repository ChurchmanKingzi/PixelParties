<script>/* 71-q-tobias-lockup.js */
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Enzos Lagerschuppen am alten Zollhof, nachts (Quest „Keeley“, 71-q-tobias.js; QUESTS.md › Tobias,
// Schritt 6 „Der Beweis“). Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle STORY.lockup.
//
// WAS HIER LEBT
//   · Die Pixel-Oberfläche des Schuppens (Schleich-Teil mit Uhrzeit): fünf Kisten an der Wand, unter einer liegt die grüne Kassette
//     (die Kiste mit den zusammengeklappten Beinen des Stands, Aufschrift LEGS: „unter dem Stand“). Tobias öffnet das Schloss, Rowan
//     liest das Ankaufsbuch Seite für Seite und schreibt ab, was zählt. Die Uhr läuft mit jeder Handlung (Kiste 2, im Dunkeln 4;
//     Schloss 4; Blättern 1; Abschreiben 3; Abschließen 2; im Dunkeln warten 3 Minuten). Um 23:30 geht der Nachtmann des Zollhofs
//     seine Runde an der Tür vorbei: Brennt dann die Lampe, bleibt er stehen und rüttelt (fünf Minuten Starre, „near“). Um 23:50 kommt
//     die Kette ans Hoftor: Dann muss man draußen sein (Tobias schließt in jedem Fall ab, bevor sie gehen; nichts wird genommen).
//   · Mit Nell (opts.nell) ist die richtige Kiste von Anfang an markiert, und sie meldet die Runde eine Minute früher.
//   · Das Ankaufsbuch (PAGES): sechs Seiten mit Kürzeln. Beweis = Seite 4 (Leos Deck, „N.“, drei Münzen, die drei Monster mit
//     Verkaufspreis) und mindestens eine weitere „N.“-Seite (2 oder 5): das Muster, ein Kind, das für Pfennige bringt.
// SCHNITTSTELLE (STORY.lockup)
//   open(s, { nell })  Oberfläche öffnen (für { fx: async (C, S) => STORY.lockup.open(S, {...}) }); liefert ein Ergebnis oder null
//   record()           Schritt danach: Ergebnis in den Spielstand übernehmen (ohne Ergebnis: „out“ mit nichts)
//   last(s)            { pages: [nr], leo, pattern, near, min, out, opened } des letzten Versuchs oder null
//   proof(s)           0 = nichts Brauchbares, 1 = nur Leos Seite oder nur das Muster, 2 = Leos Seite und das Muster
//   PAGES, BOX         Daten (Seiten mit Zeilen; Index der Kiste mit der Kassette)
// SPIELSTAND (nur hier geschrieben): s.vars.lockup = { pending, last, tries }.
// GRAFIK/TON: Leinwand 200 × 128 in Palettenfarben, Rasterzelle = Heldenpixel der Karte (cellOf wie 71-q-noor-ruling.js), Rahmen aus
//   box-shadow-Ringen, Licht als 2×2-Dither statt Alpha, Blinken per Takt. Klänge aus public/sounds: footstep (Runde), placement/ping
//   (Schloss), draw (Blättern), booster_strip (Abschreiben), heavy_impact (Kiste), burn/status_remove (Lampe), doom_tick (Uhr),
//   ui_error, discard. Testzugriff: window.__ppLockup (Zustand, Bildschirmpunkte der Kisten).
// ══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const hasDOM = typeof document !== "undefined" && typeof window !== "undefined";
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const SV = (s) => { s.vars = s.vars || {}; return s.vars.lockup || (s.vars.lockup = {}); };
const peek = (s) => (((s && s.vars) || {}).lockup) || {};

const PAGES = [
  ["MON  T.R. BULK 300  6", "TUE  M.K. 2 RARES  40", "WED  STALL TOTAL  180", "FRI  J.   BINDER   25"],
  ["SAT  N.   SILVER PEN 2", "SAT  N.   FOIL SLIME 1", "SAT  G.   SLEEVES   8", "SUN  STALL TOTAL   95"],
  ["MON  CATALOG ORDER", "     QINGLONG TWIN 60", "TUE  A.   6 COMMONS 3", "WED  STALL TOTAL  140"],
  ["SAT  N.   DECK 60    3", " KING TREX X2 SELL 30", " QINGLONG     SELL 25", " VANGUARD DMN SELL 20"],
  ["SUN  N.   GOLD RING  2", "MON  T.R. BULK 200  4", "TUE  N.   TOPLOADERS 1", "WED  STALL TOTAL  160"],
  ["THU  CATALOG ASKS", "     KING TREX     70", "     NOT YET SOLD", "FRI  STALL TOTAL  120"]
];
const LEO = 3, PATTERN = [1, 4];
const CRATES = ["SLV", "BIND", "LEGS", "TOPS", "BULK"];
const BOX = 2;
const T0 = 23 * 60 + 5, ROUND = 23 * 60 + 30, CHAIN = 23 * 60 + 50;

const proofOf = (l) => !l ? 0 : (l.leo && l.pattern) ? 2 : (l.leo || l.pattern) ? 1 : 0;
function record() {
  return { run: (s) => { const r = SV(s); const p = r.pending || { pages: [], near: false, min: 0, out: "fled" }; r.pending = null; r.tries = (r.tries || 0) + 1;
    const pages = [].concat(p.pages || []);
    r.last = { pages, leo: pages.indexOf(LEO) >= 0, pattern: PATTERN.some(i => pages.indexOf(i) >= 0), near: !!p.near, min: p.min || 0, out: p.out || "done", opened: !!p.opened, day: s.day }; },
    _h: ["lockup_record"] };
}

// ═══════════════ Oberfläche ═══════════════
const SND = (typeof location !== "undefined" && location.pathname.indexOf("/academy") >= 0) ? "/sounds/" : "sounds/";
function snd(name, vol, rate) {
  try { if (typeof audioOn !== "undefined" && (!audioOn || !audioUnlocked)) return;
    const a = new Audio(SND + name + ".ogg"); a.volume = Math.max(0, Math.min(1, vol == null ? 0.4 : vol)); a.playbackRate = rate || 1; a.preservesPitch = false;
    const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
// hell (Lampe an) und dunkel (Lampe aus, nur der Spalt unter der Tür)
const LIT = { wall: "#4a2a10", wallL: "#5a341a", plank: "#3a2412", floor: "#27180c", floorL: "#311402", crate: "#9d612f", crateL: "#c7855b", crateD: "#6e4421",
  ink: "#1f0f04", door: "#311402", crack: "#12101f", box: "#29663f", boxL: "#3b9159", boxD: "#1a4128" };
const DARK = { wall: "#1f0f04", wallL: "#27180c", plank: "#1a0a3a", floor: "#08060c", floorL: "#12101f", crate: "#311402", crateL: "#3a2412", crateD: "#1f0f04",
  ink: "#08060c", door: "#12101f", crack: "#291f3d", box: "#0f2412", boxL: "#1a4128", boxD: "#0a1a04" };
const C = { K: "#08060c", frame: "#12101f", paper: "#fff8e8", paperD: "#ebdcc1", pen: "#1a1a2e", red: "#c0141c", gold: "#ffd066", goldD: "#c79e05",
  sel: "#ff7d00", hov: "#ffdd00", text: "#f7e0b5", dim: "#7e7d9b", good: "#5bbd7e", bad: "#ef2929", clock: "#e6e6e6", lamp: "#f8ca21", lampD: "#535353" };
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
  "8": ["###", "#.#", "###", "#.#", "###"], "9": ["###", "#.#", "###", "..#", "##."],
  ".": ["...", "...", "...", "...", ".#."], "-": ["...", "...", "###", "...", "..."], "?": ["##.", "..#", ".#.", "...", ".#."], ",": ["...", "...", "...", ".#.", "#.."],
  ":": ["...", ".#.", "...", ".#.", "..."], "!": [".#.", ".#.", ".#.", "...", ".#."], "/": ["..#", "..#", ".#.", "#..", "#.."], " ": ["...", "...", "...", "...", "..."]
};
const glyph = (ch) => (GL[ch] || GL[" "]).join("");
const textW = (t) => String(t).length * 4 - 1;
const cellOf = (CW, CH) => {
  let cell = 3;
  try { const mc = document.querySelector("#mapRoot canvas"); if (mc && mc.width) cell = Math.round(mc.getBoundingClientRect().width / mc.width); } catch (e) {}
  return Math.max(3, Math.min(cell || 3, Math.floor((Math.max(innerWidth, 320) - 60) / CW), Math.floor((Math.max(innerHeight, 400) - 250) / CH) || 3));
};
const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const HM = (m) => { const h = Math.floor(m / 60) % 24, n = m % 60; return (h < 10 ? "0" : "") + h + ":" + (n < 10 ? "0" : "") + n; };

const CWD = 200, CHT = 128;
const CRATE = (i) => ({ x: 34 + i * 30, y: 78, w: 26, h: 20 });
const LAMP = { x: 14, y: 100 }, DOOR = { x: 4, y: 26, w: 18, h: 72 };
const BOOK = { x: 106, y: 6, w: 90, h: 44 };

function open(s, opts) {
  if (!hasDOM) return Promise.resolve(null);
  opts = opts || {};
  return new Promise((resolve) => {
    s = cur(s);
    const o = document.getElementById("overlay"); if (!o) return resolve(null);
    const cell = cellOf(CWD, CHT);
    o.hidden = false;
    o.innerHTML = '<div style="max-width:min(96vw,' + Math.max(640, CWD * cell + 40) + 'px);margin:0 auto"><h2>Enzo\'s shed on the old customs yard</h2>'
      + '<p style="margin:0 0 6px">Find the cash box, let Tobias open it, copy the pages that prove it, and be out before the gate is chained. Click a crate to look under it.</p>'
      + '<div id="lkCv"></div><p id="lkBar" style="margin:12px 0 6px;white-space:nowrap"></p><p id="lkInfo" style="height:4.2em;overflow-y:auto;margin:6px 0"></p></div>';
    const c = document.createElement("canvas"); c.width = CWD; c.height = CHT; const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    c.style.cssText = "display:block;margin:0 auto;image-rendering:pixelated;cursor:pointer;touch-action:none;width:" + CWD * cell + "px;height:" + CHT * cell + "px;box-shadow:0 0 0 3px " + C.frame + ",0 0 0 6px #4a2a10,0 0 0 9px " + C.frame;
    c.dataset.ppPx = "aus";
    document.getElementById("lkCv").appendChild(c);
    const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const T = (x, y, t, col) => { t = String(t).toUpperCase(); for (let i = 0; i < t.length; i++) { const gl = glyph(t[i]); for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) if (gl[r * 3 + k] === "#") R(x + i * 4 + k, y + r, 1, 1, col); } };
    const dith = (x, y, w, h, col) => { for (let yy = y; yy < y + h; yy++) for (let xx = x + ((yy + x) & 1); xx < x + w; xx += 2) R(xx, yy, 1, 1, col); };
    const info = (t) => { const el = document.getElementById("lkInfo"); if (el) el.innerHTML = t; };
    const bar = document.getElementById("lkBar");
    const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * CWD, (e.clientY - r.top) / r.height * CHT]; };

    // Zustand
    const st = { min: T0, lamp: true, looked: [], found: false, open: false, page: 0, copied: [], near: false, passed: false, locked: false,
      hover: -1, blink: 0, line: "", lineCol: C.text, round: 0, done: false };
    if (opts.nell) st.line = "NELL: THE LEGS ONE. ALWAYS.";
    const hit = (x, y) => { for (let i = 0; i < CRATES.length; i++) { const r = CRATE(i); if (x >= r.x && x < r.x + r.w && y >= r.y - 4 && y < r.y + r.h) return i; } return -1; };

    const draw = () => {
      const P = st.lamp ? LIT : DARK;
      R(0, 0, CWD, CHT, P.wall);
      for (let y = 4; y < 100; y += 8) R(0, y, CWD, 1, P.plank);
      for (let x = 30; x < CWD; x += 34) R(x, 0, 1, 100, P.wallL);
      R(0, 100, CWD, CHT - 100, P.floor); for (let x = 0; x < CWD; x += 12) R(x, 100, 1, CHT - 100, P.floorL);
      // Tür mit Spalt; bei der Runde wandert das Laternenlicht durch den Spalt
      R(DOOR.x, DOOR.y, DOOR.w, DOOR.h, P.door); R(DOOR.x + DOOR.w - 2, DOOR.y, 1, DOOR.h, P.crack); R(DOOR.x, DOOR.y + DOOR.h, DOOR.w, 1, P.crack);
      R(DOOR.x + 12, DOOR.y + 34, 3, 3, P.crateD);
      if (st.round) { R(DOOR.x + DOOR.w - 2, DOOR.y + 10, 1, DOOR.h - 20, C.gold); R(DOOR.x, DOOR.y + DOOR.h, DOOR.w, 1, C.gold); dith(DOOR.x + DOOR.w, DOOR.y + DOOR.h - 6, 10, 6, C.goldD); }
      // Kisten
      for (let i = 0; i < CRATES.length; i++) {
        const r = CRATE(i), seen = st.looked.indexOf(i) >= 0, hov = st.hover === i && !st.found, mark = opts.nell && i === BOX && !st.found;
        R(r.x - 1, r.y - 1, r.w + 2, r.h + 2, mark ? (st.blink % 2 ? C.sel : C.hov) : hov ? C.hov : C.K);
        R(r.x, r.y, r.w, r.h, P.crate); R(r.x, r.y, r.w, 2, P.crateL); R(r.x, r.y + r.h - 2, r.w, 2, P.crateD);
        R(r.x + 2, r.y + 6, r.w - 4, 1, P.crateD); R(r.x + 2, r.y + 13, r.w - 4, 1, P.crateD);
        if (st.lamp) T(r.x + ((r.w - textW(CRATES[i])) >> 1), r.y + 7, CRATES[i], P.ink);
        if (i === BOX) { R(r.x + 3, r.y - 4, 2, 4, P.crateD); R(r.x + r.w - 5, r.y - 4, 2, 4, P.crateD); R(r.x + 3, r.y - 5, r.w - 6, 1, P.crateD); }   // die Beine des Stands obendrauf
        if (seen && i !== BOX) { R(r.x + 4, r.y + r.h - 4, r.w - 8, 1, P.floorL); }
      }
      // die Kassette, sobald gefunden: vor der Kiste auf dem Boden
      if (st.found) {
        const bx = CRATE(BOX).x + 4, by = 104;
        R(bx - 1, by - 1, 20, 12, C.K); R(bx, by, 18, 10, P.box); R(bx, by, 18, 2, P.boxL); R(bx, by + 8, 18, 2, P.boxD);
        R(bx + 7, by + 3, 4, 4, st.open ? C.goldD : P.boxD); if (!st.open) R(bx + 8, by + 4, 2, 2, C.K);
        if (st.open) { R(bx + 1, by - 4, 16, 3, P.boxL); R(bx + 3, by + 2, 4, 3, C.goldD); R(bx + 12, by + 3, 4, 2, C.goldD); }
      }
      // Lampe
      R(LAMP.x, LAMP.y, 8, 10, C.K); R(LAMP.x + 1, LAMP.y + 1, 6, 8, st.lamp ? C.lamp : C.lampD); R(LAMP.x + 2, LAMP.y - 2, 4, 2, C.K);
      if (st.lamp) dith(LAMP.x - 6, LAMP.y - 6, 20, 4, C.goldD);
      // Uhr
      R(CWD - 34, CHT - 14, 31, 11, C.K); T(CWD - 32, CHT - 11, HM(st.min), st.min >= CHAIN - 5 ? (st.blink % 2 ? C.bad : C.clock) : C.clock);
      T(CWD - 80, CHT - 11, st.passed ? "ROUND GONE" : "ROUND 23:30", C.dim);
      // Buch
      if (st.open) {
        R(BOOK.x - 1, BOOK.y - 1, BOOK.w + 2, BOOK.h + 2, C.K); R(BOOK.x, BOOK.y, BOOK.w, BOOK.h, st.lamp ? C.paper : "#535353");
        R(BOOK.x, BOOK.y + BOOK.h - 2, BOOK.w, 2, C.paperD);
        if (st.lamp) {
          T(BOOK.x + 3, BOOK.y + 3, "PAGE " + (st.page + 1) + "/" + PAGES.length, C.dim);
          PAGES[st.page].forEach((ln, i) => T(BOOK.x + 3, BOOK.y + 11 + i * 8, ln, C.pen));
          if (st.copied.indexOf(st.page) >= 0) { T(BOOK.x + BOOK.w - 31, BOOK.y + 3, "COPIED", C.good); }
        } else T(BOOK.x + 3, BOOK.y + 18, "TOO DARK TO READ", "#a8a8a8");
      }
      if (st.line) T(Math.max(2, (CWD - textW(st.line)) >> 1), 64, st.line, st.lineCol);
      // abgeschriebene Seiten als Zettel
      for (let i = 0; i < st.copied.length; i++) { const x = 40 + i * 12, y = 108; R(x - 1, y - 1, 10, 14, C.K); R(x, y, 8, 12, C.paper); T(x + 2, y + 4, String(st.copied[i] + 1), C.pen); }
    };

    const say = (t, col) => { st.line = t; st.lineCol = col || C.text; };
    // Zeit vergeht; die Runde und die Kette werden hier geprüft
    const tick = async (m) => {
      const from = st.min; st.min += m;
      if (!st.passed && from < ROUND - (opts.nell ? 1 : 0) && st.min >= ROUND - (opts.nell ? 1 : 0)) {
        st.passed = true; st.round = 1;
        if (opts.nell) { say("NELL: FEET. AT THE GATE.", C.hov); draw(); await wait(500); }
        for (let i = 0; i < 4; i++) { snd("footstep", 0.3 + i * 0.05, 0.9); await wait(240); }
        if (st.lamp) {
          st.near = true; say("THE LANTERN STOPS AT THE DOOR.", C.bad); draw(); snd("doom_tick", 0.35, 0.8); await wait(600);
          snd("heavy_impact", 0.25, 1.6); await wait(400); snd("heavy_impact", 0.25, 1.7); await wait(500);
          st.lamp = false; snd("status_remove", 0.35); say("TOBIAS PINCHES THE WICK. NOBODY BREATHES.", C.text); draw(); await wait(900);
          st.min += 5;
          for (let i = 0; i < 3; i++) { snd("footstep", 0.25 - i * 0.05, 0.9); await wait(300); }
          info("The yard man rattled the door, swore at it, and went on. Five long minutes in the dark before Tobias lets you breathe.");
        } else {
          say("LANTERN GOES BY. AND ON.", C.good); draw(); for (let i = 0; i < 3; i++) { snd("footstep", 0.25 - i * 0.05, 0.9); await wait(300); }
          info("The lantern goes past the crack under the door, slows, and goes on to the gate. Dark was right.");
        }
        st.round = 0;
      }
      if (st.min >= CHAIN && !st.done) { await chain(); return false; }
      if (st.min >= CHAIN - 5) snd("doom_tick", 0.25, 1.2);
      return true;
    };
    const wait = (ms) => new Promise(r => setTimeout(r, ms));
    let busy = false;
    const act = async (fn) => { if (busy || st.done) return; busy = true; buttons(); try { await fn(); } finally { busy = false; if (!st.done) { buttons(); draw(); } } };

    const look = (i) => act(async () => {
      if (st.found) return;
      if (st.looked.indexOf(i) >= 0 && i !== BOX) { snd("ui_error", 0.25); say("NOTHING UNDER THAT ONE.", C.dim); return; }
      snd("heavy_impact", 0.2, st.lamp ? 1.5 : 1.3); say(st.lamp ? "YOU TIP IT. CAREFUL." : "BY FEEL, IN THE DARK.", C.text); draw();
      await wait(350);
      if (!(await tick(st.lamp ? 2 : 4))) return;
      st.looked.push(i);
      if (i === BOX) { st.found = true; snd("reveal", 0.35); say("A GREEN CASH BOX. LOCKED.", C.good);
        info("Under the crate with the stall's folded legs on top: a green cash box with a brass lock. Tobias crouches beside you and looks at the lock the way other people look at a sunset."); }
      else { say("NOTHING. PUT IT BACK.", C.dim); info("Sleeves, binders, toploaders: stock, priced in grease pencil. Nothing under it but dust. You put it back exactly as it was. Tobias checks you did."); }
    });
    const pick = () => act(async () => {
      if (!st.found || st.open) return;
      say("TOBIAS WORKS THE LOCK.", C.text); draw();
      for (let i = 0; i < 3; i++) { snd("placement", 0.2, 1.4 + i * 0.1); await wait(300); }
      if (!(await tick(4))) return;
      st.open = true; snd("ping", 0.3, 1.2);
      say("OPEN.", C.good);
      info("The lid comes up. Coins in paper twists, a roll of notes with a band round it, and under them a black notebook with a pencil in its spine. Tobias doesn't look at the money. He hands you the notebook.");
    });
    const turn = (d) => act(async () => {
      if (!st.open) return;
      if (!st.lamp) { snd("ui_error", 0.25); say("TOO DARK TO READ.", C.bad); return; }
      const n = st.page + d; if (n < 0 || n >= PAGES.length) { snd("ui_error", 0.2); return; }
      st.page = n; snd("draw", 0.3, 1.1); say("", C.text); draw();
      if (!(await tick(1))) return;
      info(PAGE_HINT[st.page] || "");
    });
    const copy = () => act(async () => {
      if (!st.open) return;
      if (!st.lamp) { snd("ui_error", 0.25); say("TOO DARK TO WRITE.", C.bad); return; }
      if (st.copied.indexOf(st.page) >= 0) { snd("ui_error", 0.2); say("ALREADY COPIED.", C.dim); return; }
      say("COPYING. EVERY LETTER.", C.text); draw();
      for (let i = 0; i < 3; i++) { snd("booster_strip", 0.2, 1.5 + i * 0.1); await wait(260); }
      st.copied.push(st.page); draw();
      if (!(await tick(3))) return;
      say("PAGE " + (st.page + 1) + " COPIED.", C.good);
    });
    const lamp = () => act(async () => {
      st.lamp = !st.lamp; snd(st.lamp ? "burn" : "status_remove", 0.3, st.lamp ? 1.4 : 1);
      say(st.lamp ? "LAMP UP." : "LAMP OUT.", C.text);
      info(st.lamp ? "The shutter of Tobias's lamp slides back: a hand's width of yellow, aimed at the floor." : "Dark. The crack under the door is the only light, and it is very thin.");
    });
    const waitDark = () => act(async () => {
      if (st.lamp) { snd("ui_error", 0.25); say("PUT THE LAMP OUT FIRST.", C.bad); return; }
      say("YOU WAIT IN THE DARK.", C.text); draw(); snd("doom_tick", 0.2, 0.9);
      await tick(3);
    });
    const finish = async (out) => {
      st.done = true; bar.innerHTML = "";
      if (st.found && st.open && !st.locked) {
        st.locked = true; say("TOBIAS SHUTS IT. LOCKS IT. PUTS IT BACK.", C.text); draw();
        snd("placement", 0.25, 1.1); await wait(400); snd("ping", 0.25, 0.9); await wait(500);
        st.min = Math.max(st.min, Math.min(st.min + 2, CHAIN));
      }
      say(out === "chain" ? "OUT. THE CHAIN GOES ON BEHIND YOU." : "OUT. THE DOOR LOCKED AS YOU FOUND IT.", out === "chain" ? C.hov : C.good); draw();
      snd("footstep", 0.3, 1.1); await wait(900);
      end({ pages: st.copied.slice().sort((a, b) => a - b), near: st.near, min: st.min, out, opened: st.open });
    };
    const chain = async () => { info("Ten to midnight. Somewhere across the yard a chain rattles: the gate. Tobias doesn't hurry, and he doesn't let you leave it open either."); await finish("chain"); };
    const PAGE_HINT = {
      0: "Initials, things, a price. T.R. brings him bulk by the hundred and gets paid in pennies for it. Somebody J. sold him a binder.",
      1: "N. again and again on a Saturday: a silver pen, two coins. A foil card, one coin.",
      2: "A catalog order. Somebody on the mainland pays sixty for a card from this island, by post.",
      3: "N. A whole deck, sixty cards. Three coins. Underneath, the monsters one by one, each with the price he sells it for.",
      4: "N. again: a gold ring for two coins, toploaders for one. The pennies are always N.'s.",
      5: "The catalog has asked for a King Trex. Seventy. Not yet sold."
    };
    const end = (r) => { clearInterval(timer); o.hidden = true; o.innerHTML = ""; if (window.__ppLockup) window.__ppLockup._live = false;
      if (r) SV(cur(s)).pending = r; resolve(r); };

    const btn = (label, fn, dis) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.style.marginRight = "6px"; b.disabled = !!dis || busy; b.onclick = fn; bar.appendChild(b); return b; };
    const buttons = () => {
      if (st.done) return;
      bar.innerHTML = "";
      btn(st.lamp ? "Lamp out" : "Lamp up", lamp);
      if (!st.lamp) btn("Wait in the dark", waitDark);
      if (st.found && !st.open) btn("Let Tobias pick the lock", pick);
      if (st.open) { btn("‹ Page", () => turn(-1), st.page === 0); btn("Page ›", () => turn(1), st.page === PAGES.length - 1); btn("Copy this page", copy); }
      btn(st.open ? "Lock up and go" : "Get out", () => act(async () => finish("done")));
    };
    let downAt = null;
    c.onpointerdown = (e) => { const [x, y] = at(e); downAt = hit(x, y); };
    c.onpointerup = (e) => { const [x, y] = at(e); const i = hit(x, y); if (i >= 0 && i === downAt) { look(i); } downAt = null; };
    c.onpointermove = (e) => { if (st.done) return; const [x, y] = at(e); const i = hit(x, y); if (i !== st.hover) { st.hover = i; c.style.cursor = i >= 0 && !st.found ? "pointer" : "default"; draw(); } };
    c.onpointerleave = () => { st.hover = -1; draw(); };
    const timer = setInterval(() => { st.blink++; if ((opts.nell && !st.found) || st.min >= CHAIN - 5) draw(); }, 400);

    buttons(); draw();
    snd("footstep", 0.25, 1.1);
    info(opts.nell ? "Nell is by the door with her ear to the crack. She points at the crate with the stall's folded legs on top, and holds up three fingers: three minutes, she can do three minutes."
      : "Tobias's lamp, shuttered down to a slit. Five crates against the back wall, and somewhere under one of them the box Enzo carries down from his stall every night.");
    const scr = (x, y) => { const r = c.getBoundingClientRect(); return [r.left + (x + 0.5) / CWD * r.width, r.top + (y + 0.5) / CHT * r.height]; };
    window.__ppLockup = { _live: true,
      state: () => JSON.parse(JSON.stringify({ min: st.min, lamp: st.lamp, found: st.found, open: st.open, page: st.page, copied: st.copied, near: st.near, passed: st.passed, done: st.done, busy })),
      crate: (i) => { const r = CRATE(i); return scr(r.x + r.w / 2, r.y + r.h / 2); } };
  });
}

STORY.lockup = {
  PAGES, BOX, LEO, PATTERN,
  open, record,
  last: (s) => peek(cur(s)).last || null,
  proof: (s) => proofOf(peek(cur(s)).last),
  tries: (s) => peek(cur(s)).tries || 0
};
})(defineWorld, defineScene);
</script>
