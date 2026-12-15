<script>/* 71-q-maisie-frames.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Junhos Takt-Prüfung (Quest „Ordinary Light“, 71-q-maisie.js; QUESTS.md › Maisie). Wren hat die acht
// Zwischenbilder eines Schritts des Debt-O-Tron Model Scrap Plow gezeichnet; zwei Blätter liegen im Stapel vertauscht, und an der Stelle
// ruckelt der Lauf. Junho legt sie auf den Tisch der Lounge und lässt Rowan suchen: oben läuft die Schleife in der Reihenfolge, in der die
// Blätter gerade liegen, unten liegen die acht Blätter nebeneinander. Klick auf ein Blatt hebt es an (blinkt), Klick auf ein zweites
// tauscht die beiden. „CHECK“ fragt Junho; stimmt die Reihenfolge, ist der Takt sauber. Story-Dateien müssen diese Datei NICHT lesen.
//
// DAS RÄTSEL (fest): acht Bilder 0–7 eines Schritts. Woran man die Reihenfolge erkennt: die Nieten der Ketten wandern oben je Bild einen
//   Pixel nach vorn und unten einen zurück (die Kette läuft rund), der vordere Arm schwingt vor und zurück, der Rumpf wippt. Start-Stapel:
//   0 1 5 3 4 2 6 7 (Blatt 3 und 6 vertauscht); gelöst ist 0 1 2 3 4 5 6 7. Nach einem falschen CHECK nennt Junho die erste Stelle, an der
//   die Nieten springen; ab dem dritten auch den nächsten Sprung, der nicht am ersten hängt (also das zweite falsche Blatt). Kein Formularfeld, nur Maus (und Escape).
// GRAFIK/TON (CLAUDE.md): Leinwand in Palettenfarben, Rasterzelle = Heldenpixel der Karte (cellOf), harte box-shadow-Ringe, 3×5-Schrift,
//   Blinken im 400-ms-Takt, Vorschau als Schleife mit acht Bildern je Sekunde in ganzen Pixeln (dreifach vergrößert). Klänge: Öffnen
//   (booster_strip), Blatt anheben (ui_click), Tauschen (draw), Kettenschritt der Vorschau (footstep, leise, bei Bild 0 und 4), falscher
//   CHECK (ui_error), richtiger CHECK (reveal), Schließen (discard).
//
// SCHNITTSTELLE (STORY.frames)
//   open(s)       Pixel-Oberfläche zeigen (Promise → { solved, tries, order }; im Szenenschritt { fx: async (C, S) => STORY.frames.open(S) })
//   settle()      Schritt direkt nach open: schreibt das Ergebnis in den Spielstand (Reihenfolge, Versuche, gelöst am Tag)
//   solved(s)     Tag, an dem der Takt sauber war (oder 0)     tries(s)  falsche CHECKs bisher     last()  Ergebnis des letzten open
//   paint(g, ox, oy, frame, k)  ein Bild des Scrap Plow malen (frame 0–7, 8 = Wrens Gruß; k = Vergrößerung) — für andere Leinwände
//   W, H          Größe eines Bildes in Pixeln
// SPIELSTAND (nur hier geschrieben): s.vars.frames = { order: [8 Zahlen], tries, solved (Tag) }.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function (world, scene) {
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const hasDOM = typeof document !== "undefined" && typeof window !== "undefined";
const START = [0, 1, 5, 3, 4, 2, 6, 7];
const peek = (s) => ((s && s.vars) || {}).frames || null;
let LAST = null;

STORY.frames = {
  W: 30, H: 26,
  open: (s) => open(cur(s)),
  settle: () => ({ run: (s) => { if (!LAST) return; s.vars = s.vars || {}; const v = s.vars.frames || (s.vars.frames = { order: START.slice(), tries: 0, solved: 0 });
    v.order = LAST.order.slice(); v.tries = (v.tries || 0) + (LAST.newTries || 0); if (LAST.solved && !v.solved) v.solved = s.day; LAST.newTries = 0; }, _h: ["frames_settle"] }),
  solved: (s) => (peek(cur(s)) || {}).solved || 0,
  tries: (s) => (peek(cur(s)) || {}).tries || 0,
  last: () => LAST ? { solved: LAST.solved, tries: LAST.tries, order: LAST.order.slice() } : null,
  paint: (g, ox, oy, f, k) => plow(g, ox, oy, f, k || 1)
};

// ═══════════════ Der Scrap Plow (30 × 26 Pixel je Bild) ═══════════════
// Farben (Palette): Umriss, Rumpf hell/mittel/Schatten, Kette, Nieten, Augen, Warnstreifen, Schaufel hell/Schatten, Antennenlicht
const P = { K: "#08060c", hi: "#a8a8a8", md: "#7f7f7f", lo: "#535353", tr: "#222222", tm: "#323232", rv: "#b9b9b9", eye: "#ffdd00",
  st: "#ffd61a", bl: "#c68206", bL: "#8b5b04", ant: "#ef2929", rust: "#9d612f" };
const BOB = [0, 1, 1, 0, 0, 1, 1, 0];
const ARM = [2, 1, 0, -1, -2, -1, 0, 1];                       // vorderer Arm: Hand vor (+) und zurück (−)
function plow(g, ox, oy, f, k) {
  const R = (x, y, w, h, c) => { g.fillStyle = P[c] || c; g.fillRect(ox + x * k, oy + y * k, w * k, h * k); };
  const wave = f === 8, p = wave ? 0 : f, b = BOB[p], a = ARM[p];
  // hinterer Arm (links, hinter dem Rumpf)
  const arm = (sx, sy, dx, dy, col) => { const n = 6; for (let i = 0; i <= n; i++) { const x = Math.round(sx + dx * i / n), y = Math.round(sy + dy * i / n); R(x - 1, y, 3, 1, "K"); R(x, y, 1, 1, col); }
    const hx = Math.round(sx + dx), hy = Math.round(sy + dy); R(hx - 1, hy, 3, 3, "K"); R(hx, hy + 1, 1, 1, "lo"); };
  arm(7, 11 + b, -a, 6, "lo");
  // Kette
  R(2, 19, 26, 7, "K"); R(3, 20, 24, 5, "tm"); R(3, 20, 24, 1, "lo"); R(3, 24, 24, 1, "tr");
  for (const wx of [5, 13, 21]) { R(wx, 21, 4, 3, "md"); R(wx + 1, 22, 2, 1, "lo"); }
  for (let i = 0; i < 3; i++) { R(3 + ((i * 8 + p) % 24), 20, 1, 1, "rv"); R(3 + ((i * 8 + 24 - p) % 24), 24, 1, 1, "rv"); }
  // Rumpf
  R(7, 9 + b, 16, 11 - b, "K"); R(8, 10 + b, 14, 9 - b, "md"); R(8, 10 + b, 14, 1, "hi"); R(21, 10 + b, 1, 9 - b, "lo");
  for (let x = 8; x < 22; x += 2) R(x, 15 + b, 1, 1, ((x >> 1) % 2) ? "st" : "K"), R(x + 1, 15 + b, 1, 1, ((x >> 1) % 2) ? "K" : "st");
  R(10, 12 + b, 3, 2, "lo"); R(11, 12 + b, 1, 1, "eye");        // Schlitz des Münzzählers
  R(15, 17 + b, 2, 1, "rust");
  // Kopf (Gruß: dreht sich zur Seite, Augen nach links)
  const hy = 2 + b;
  R(10, hy, 10, 7, "K"); R(11, hy + 1, 8, 5, "hi"); R(18, hy + 1, 1, 5, "md"); R(11, hy + 3, 8, 2, "tr");
  if (wave) { R(11, hy + 3, 2, 2, "eye"); R(14, hy + 3, 2, 2, "eye"); } else { R(12, hy + 3, 2, 2, "eye"); R(16, hy + 3, 2, 2, "eye"); }
  R(14, hy - 2, 1, 2, "K"); R(14, hy - 3, 1, 1, "ant");
  // vorderer Arm (rechts, vor dem Rumpf); beim Gruß hoch erhoben
  if (wave) { for (let i = 0; i <= 6; i++) { R(21 + Math.round(i / 3), 11 + b - i, 3, 1, "K"); R(22 + Math.round(i / 3), 11 + b - i, 1, 1, "lo"); } R(23, 2 + b, 3, 3, "K"); R(24, 3 + b, 1, 1, "lo"); }
  else arm(22, 11 + b, a, 6, "md");
  // Schaufel vorn
  R(25, 12, 4, 13, "K"); R(26, 13, 2, 11, "bl"); R(27, 14, 1, 10, "bL"); R(24, 23, 6, 2, "K"); R(25, 23, 4, 1, "bl");
  R(26, 11, 2, 2, "rust");
}

// ═══════════════ Die Oberfläche ═══════════════
const SND = (typeof location !== "undefined" && location.pathname.indexOf("/academy") >= 0) ? "/sounds/" : "sounds/";
function snd(name, vol, rate) {
  try { if (typeof audioOn !== "undefined" && (!audioOn || !audioUnlocked)) return;
    const a = new Audio(SND + name + ".ogg"); a.volume = Math.max(0, Math.min(1, vol == null ? 0.4 : vol)); a.playbackRate = rate || 1; a.preservesPitch = false;
    const q = a.play(); if (q && q.catch) q.catch(() => {}); } catch (e) {}
}
const C = { K: "#08060c", frame: "#12101f", desk: "#3a2412", deskL: "#4a2a10", paper: "#fff8e8", paperD: "#ebdcc1", ink: "#323232", inkL: "#59606e",
  screen: "#1a1a2e", screenL: "#282834", glow: "#07aec5", hov: "#ffdd00", sel: "#ff7d00", red: "#c0141c", green: "#3b9159" };
const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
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
  ".": ["...", "...", "...", "...", ".#."], "'": [".#.", ".#.", "...", "...", "..."], "-": ["...", "...", "###", "...", "..."], ":": ["...", ".#.", "...", ".#.", "..."],
  " ": ["...", "...", "...", "...", "..."]
};
const textW = (t) => String(t).length * 4 - 1;
const R = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
const text = (g, x, y, t, col) => { t = String(t).toUpperCase(); for (let i = 0; i < t.length; i++) { const gl = (GL[t[i]] || GL[" "]).join(""); for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (gl[r * 3 + c] === "#") R(g, x + i * 4 + c, y + r, 1, 1, col); } };
const cellOf = (CW, CH) => {
  let cell = 3;
  try { const mc = document.querySelector("#mapRoot canvas"); if (mc && mc.width) cell = Math.round(mc.getBoundingClientRect().width / mc.width); } catch (e) {}
  return Math.max(2, Math.min(cell || 3, Math.floor((Math.max(innerWidth, 320) - 60) / CW), Math.floor((Math.max(innerHeight, 400) - 200) / CH) || 2));
};

const CW = 300, CH = 160, FW = 30, FH = 26, K3 = 3;
const PV = { x: (CW - FW * K3) >> 1, y: 13, w: FW * K3, h: FH * K3 };
const TH = (i) => ({ x: 9 + i * 36, y: 104, w: FW, h: FH });
const CHECK = { x: CW - 62, y: 141, w: 54, h: 13 };
const CLOSE = { x: CW - 13, y: 2, w: 11, h: 11 };
const inR = (r, x, y) => x >= r.x - 2 && x < r.x + r.w + 2 && y >= r.y - 2 && y < r.y + r.h + 2;
// erste Stelle, an der die Nieten springen (Bild i → i+1 nicht +1), für Junhos Hinweis
const jumps = (o) => { const out = []; for (let i = 0; i < 8; i++) if (o[(i + 1) % 8] !== (o[i] + 1) % 8) out.push(i); return out; };

function open(s) {
  if (!hasDOM) return Promise.resolve(null);
  return new Promise((resolve) => {
    const o = document.getElementById("overlay"); if (!o) return resolve(null);
    const v = peek(s) || {};
    const st = { order: (v.order && v.order.length === 8 ? v.order : START).slice(), pick: null, hover: null, hoverC: false, hoverX: false, blink: 0, tick: 0,
      tries: v.tries || 0, newTries: 0, solved: !!v.solved, said: null };
    const cell = cellOf(CW, CH);
    o.hidden = false;
    o.innerHTML = '<div style="max-width:min(96vw,' + Math.max(560, CW * cell + 40) + 'px);margin:0 auto"><h2>Jun-ho\'s Check</h2>'
      + '<div id="mfCv"></div><p id="mfInfo" style="height:4.6em;overflow-y:auto;margin:12px 0 6px"></p></div>';
    const c = document.createElement("canvas"); c.width = CW; c.height = CH; const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    c.style.cssText = "display:block;margin:0 auto;image-rendering:pixelated;cursor:pointer;touch-action:none;width:" + CW * cell + "px;height:" + CH * cell + "px;box-shadow:0 0 0 3px " + C.frame + ",0 0 0 6px " + C.deskL + ",0 0 0 9px " + C.frame;
    c.dataset.ppPx = "aus";
    document.getElementById("mfCv").appendChild(c);
    const info = (t) => { const el = document.getElementById("mfInfo"); if (el) el.innerHTML = t; };
    const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * CW, (e.clientY - r.top) / r.height * CH]; };
    const thumbAt = (x, y) => { for (let i = 0; i < 8; i++) if (inR(TH(i), x, y)) return i; return null; };
    const draw = () => {
      R(g, 0, 0, CW, CH, C.desk); for (let y = 0; y < CH; y += 6) R(g, 0, y, CW, 1, C.deskL);
      text(g, 6, 4, "SCRAP PLOW - ONE STEP - EIGHT FRAMES", C.paperD);
      // Vorschau: Bildschirm von Junhos Tablet
      R(g, PV.x - 3, PV.y - 3, PV.w + 6, PV.h + 6, C.K); R(g, PV.x - 2, PV.y - 2, PV.w + 4, PV.h + 4, C.screenL); R(g, PV.x, PV.y, PV.w, PV.h, C.screen);
      for (let y = PV.y + 1; y < PV.y + PV.h; y += 3) R(g, PV.x, y, PV.w, 1, C.screenL);
      const pos = st.tick % 8; plow(g, PV.x, PV.y, st.order[pos], K3);
      // Abspielkopf über den Blättern
      for (let i = 0; i < 8; i++) { const t = TH(i); R(g, t.x + 12, 97, 6, 3, i === pos ? C.glow : C.screenL); }
      for (let i = 0; i < 8; i++) {
        const t = TH(i), sel = st.pick === i, hov = st.hover === i;
        R(g, t.x - 2, t.y - 2, t.w + 4, t.h + 4, sel ? (st.blink % 2 ? C.sel : C.hov) : hov ? C.hov : C.K);
        R(g, t.x - 1, t.y - 1, t.w + 2, t.h + 2, C.paper); R(g, t.x - 1, t.y + t.h, t.w + 2, 1, C.paperD);
        plow(g, t.x, t.y, st.order[i], 1);
        text(g, t.x + 13, t.y + t.h + 4, String(i + 1), C.paperD);
      }
      // CHECK und Schließen
      R(g, CHECK.x, CHECK.y, CHECK.w, CHECK.h, st.hoverC ? C.hov : C.K); R(g, CHECK.x + 1, CHECK.y + 1, CHECK.w - 2, CHECK.h - 2, st.solved ? C.green : C.paperD);
      text(g, CHECK.x + ((CHECK.w - textW(st.solved ? "CLEAN" : "CHECK")) >> 1), CHECK.y + 4, st.solved ? "CLEAN" : "CHECK", st.solved ? C.paper : C.ink);
      text(g, 8, 145, st.solved ? "TIMING CLEAN" : "TRIES " + st.tries, C.paperD);
      R(g, CLOSE.x, CLOSE.y, CLOSE.w, CLOSE.h, st.hoverX ? C.hov : C.K); R(g, CLOSE.x + 1, CLOSE.y + 1, CLOSE.w - 2, CLOSE.h - 2, C.paperD);
      text(g, CLOSE.x + 4, CLOSE.y + 3, "X", C.ink);
    };
    const base = () => st.solved ? "Jun-ho: \"Clean. Every rivet goes one way. Version one point oh.\" He puts the stylus back behind his ear."
      : st.said || "Wren's eight sheets, in the order they came out of the folder. The loop runs at the top. Click a sheet to lift it, click another to swap them.";
    const show = () => info(esc(base()));
    c.onpointermove = (e) => { const [x, y] = at(e); const h = thumbAt(x, y), hc = inR(CHECK, x, y), hx = inR(CLOSE, x, y);
      if (h !== st.hover || hc !== st.hoverC || hx !== st.hoverX) { st.hover = h; st.hoverC = hc; st.hoverX = hx; draw(); } };
    c.onpointerleave = () => { st.hover = null; st.hoverC = false; st.hoverX = false; draw(); };
    c.onpointerdown = (e) => { const [x, y] = at(e);
      if (inR(CLOSE, x, y)) { end(); return; }
      if (inR(CHECK, x, y)) { check(); return; }
      if (st.solved) return;
      const h = thumbAt(x, y); if (h == null) { st.pick = null; draw(); return; }
      if (st.pick == null) { st.pick = h; snd("ui_click", 0.3, 1.05); }
      else if (st.pick === h) { st.pick = null; snd("ui_click", 0.3, 0.9); }
      else { const t = st.order[h]; st.order[h] = st.order[st.pick]; st.order[st.pick] = t; st.pick = null; snd("draw", 0.35, 1.1); }
      draw(); };
    function check() {
      if (st.solved) { end(); return; }
      const j = jumps(st.order);
      if (!j.length) { st.solved = true; snd("reveal", 0.35, 1); show(); draw(); return; }
      st.tries++; st.newTries++; snd("ui_error", 0.3, 1);
      // zweiter Hinweis: der nächste Sprung, der nicht direkt am ersten hängt (sonst zeigten beide Hinweise auf dasselbe Blatt)
      const j2 = j.find((i) => i !== j[0] && i !== (j[0] + 1) % 8);
      const n = (i) => String(i + 1) + " to " + String(((i + 1) % 8) + 1);
      st.said = st.tries === 1 ? "Jun-ho: \"It hitches. Watch the rivets on the tracks, not the arm. They should only ever go one way.\""
        : "Jun-ho: \"Frame " + n(j[0]) + ": the rivets jump." + (j2 != null && st.tries > 2 ? " And frame " + n(j2) + "." : "") + " Patch that.\"";
      show(); draw();
    }
    const outside = (e) => { if (e.target === o) end(); };
    const key = (e) => { if (e.key === "Escape") { e.preventDefault(); end(); } };
    const blinker = setInterval(() => { if (st.pick == null) return; st.blink++; draw(); }, 400);
    const loop = setInterval(() => { st.tick++; const pos = st.tick % 8; if (pos === 0 || pos === 4) snd("footstep", 0.08, 1.4); draw(); }, 125);
    let done = false;
    function end() { if (done) return; done = true; clearInterval(blinker); clearInterval(loop); snd("discard", 0.25, 0.9); document.removeEventListener("keydown", key, true);
      o.removeEventListener("pointerdown", outside); o.hidden = true; o.innerHTML = "";
      LAST = { solved: st.solved, tries: st.tries, newTries: st.newTries, order: st.order.slice() };
      if (window.__ppFrames) window.__ppFrames._live = false; resolve(STORY.frames.last()); }
    document.addEventListener("keydown", key, true); o.addEventListener("pointerdown", outside);
    snd("booster_strip", 0.3, 1.1);
    show(); draw();
    const scr = (x, y) => { const r = c.getBoundingClientRect(); return [r.left + (x + 0.5) / CW * r.width, r.top + (y + 0.5) / CH * r.height]; };
    window.__ppFrames = { _live: true, order: () => st.order.slice(), solved: () => st.solved, info: () => (document.getElementById("mfInfo") || {}).textContent || "",
      thumb: (i) => { const t = TH(i); return scr(t.x + t.w / 2, t.y + t.h / 2); }, check: () => scr(CHECK.x + CHECK.w / 2, CHECK.y + CHECK.h / 2),
      close: () => scr(CLOSE.x + CLOSE.w / 2, CLOSE.y + CLOSE.h / 2) };
  });
}
})(defineWorld, defineScene);
</script>
