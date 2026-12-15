<script>/* 71-q-victoria-hearing.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Die schriftlichen Fragen der Anhörung (Quest „The Whole Truth“, 71-q-victoria.js; QUESTS.md › Victoria,
// Schritt 3 und 4). Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten.
//
// DIE ANHÖRUNGSORDNUNG ([NEU], Ms. Kirishima kennt sie): Auf Antrag der Zeugin werden die Fragen schriftlich vorab gestellt und in
//   ihrer Reihenfolge einzeln beantwortet, es spricht eine Person zur Zeit, ein Vertrauter darf neben der Zeugin sitzen. Der Vertraute
//   darf bis zum Vortag 17:00 höchstens ZWEI eigene Fragen einreichen und bestimmt, wo sie in der Liste stehen. Jede Antwort wird gehört,
//   wie sie kommt: Was später gesagt wird, nimmt nichts zurück, was vorher gesagt wurde.
// DIE FRAGEN DES AUSSCHUSSES (panel(s), feste Reihenfolge):
//   V_NIGHT  Kanzlerin: wo war die Zeugin in der Nacht                     V_LIST  Kanzlerin: „I am told your sister keeps a list“ —
//            nur, wenn Victoria es vorher jemandem erzählt hat (leak(), Frager der Quest); steht gleich nach V_NIGHT
//   L_KEY    Ms. Laurent: wie kam die Schwester ins Studio (Schlüssel)       L_CLIP  Ms. Laurent: lief der Clip im Gemeinschaftsraum
//   B_BEFORE Bex (Klägerin): „Has your sister done anything like this before?“ — fällt weg, wenn Bex sie streicht (strike())
// ROWANS FRAGEN (pool(s)): R_WHY, R_MIND immer; R_LIST und R_KNEW, sobald Rowan von der Liste weiß (unlock("list")); R_KEY, sobald
//   Rowan mit Mr. Abernathy gesprochen hat (unlock("key")).
// DIE REGELN (judge, eindeutig):
//   listBare  eine Frage, die die Liste ohne Zusammenhang hervorholt (B_BEFORE, V_LIST, R_KNEW), steht VOR R_LIST (oder R_LIST fehlt).
//             R_LIST erzählt die Liste selbst mit ihrem Zusammenhang; danach gilt der Zusammenhang für jede weitere Listenfrage.
//   keyBare   L_KEY steht in der Liste und R_KEY nicht irgendwo danach (Mr. Abernathy wird gerügt). Ohne Abernathy (cas()=false): nie.
// DIE OBERFLÄCHE (open(s), Pixel, Maus): links die Liste (Fragesteller als Farbfeld, Kurztitel in 3×5-Pixelschrift), zwischen den Zeilen
//   Lücken; rechts Rowans Karten. Karte anklicken (blinkt), dann eine Lücke: dort eingefügt; eingefügte Karte anklicken: zurück. Unter der
//   Leinwand der Wortlaut der Zeile unter dem Zeiger. Knöpfe „Lodge with Ms. Kirishima“, „Clear my questions“, „The rules“, „Not now“.
//   Klänge: anheben (ui_click), einfügen (placement), zurück (discard), Unmögliches (ui_error), leeren (booster_strip), einreichen
//   (reveal), öffnen (shuffle).
//
// SCHNITTSTELLE (STORY.hearing)
//   start(night)       Schritt: Wochentag der Löschnacht merken (für den Wortlaut)                 Q (Daten), label(id), text(s, id), who(id)
//   leak() strike()    Schritte (einmal)                                                          leaked(s), struck(s)
//   unlock(k)          Schritt: "list" | "key"                                                    unlocked(s, k)
//   noCas()            Schritt: Mr. Abernathy fehlt (dann gibt es R_KEY nicht, keyBare nie)       cas(s)
//   panel(s)           Fragen des Ausschusses jetzt            pool(s)  Rowans verfügbare Fragen
//   open(s)            im fx-Schritt: Promise { ins: [{ id, after }] } oder null (nicht eingereicht)
//   record()           Schritt: das zuletzt Eingereichte gilt (lodged)                           lodged(s)  wann (Tag) oder 0
//   order(s)           Liste, wie sie am Tag gelesen wird (Ausschuss + eingereichte Fragen an ihren Plätzen)
//   judge(s, order?)   { listBare, keyBare, listAt, ctxAt }                                      solution(s)  eine gute Einreichung
// SPIELSTAND (nur hier geschrieben): s.vars.vhearing = { night, leak, struck, list, key, nocas, ins: [{id, after}], lodged, pending }.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function (world, scene) {
const hasDOM = typeof document !== "undefined" && typeof window !== "undefined";
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const peek = (s) => (((s && s.vars) || {}).vhearing) || {};
const SV = (s) => { s.vars = s.vars || {}; const v = s.vars.vhearing || (s.vars.vhearing = {}); v.ins = v.ins || []; return v; };
const NIGHT = (s) => peek(cur(s)).night || "Sunday";
// who: Farbe und Anrede; list: holt die Liste hervor; ctx: erzählt sie mit Zusammenhang; key: Schlüsselfrage; after: gehört hinter L_KEY
const Q = {
  V_NIGHT: { who: "vicar", label: "THAT NIGHT", text: (s) => "\"Miss Capulet. Where were you on " + NIGHT(s) + " night, between eleven o'clock and one?\"" },
  V_LIST: { who: "vicar", label: "A LIST?", list: true, text: () => "\"I am told your sister keeps a list of names. Is that so?\"" },
  L_KEY: { who: "vivienne", label: "THE KEY", key: true, text: () => "\"How did your sister get into my studio? It was locked. I locked it myself.\"" },
  L_CLIP: { who: "vivienne", label: "THE CLIP", text: () => "\"Was the clip played in the Rare Hall common room, the evening before?\"" },
  B_BEFORE: { who: "bex", label: "DONE BEFORE?", list: true, text: () => "\"Has your sister done anything like this before?\"" },
  R_WHY: { who: "rowan", label: "WHY GO IN?", text: () => "\"Why did your sister go into the studio?\"" },
  R_MIND: { who: "rowan", label: "UPSET?", text: () => "\"Did the clip upset you?\"" },
  R_LIST: { who: "rowan", label: "WHY A LIST?", ctx: true, need: "list", text: () => "\"Why does your sister keep a list?\"" },
  R_KNEW: { who: "rowan", label: "KNEW OF IT?", list: true, need: "list", text: () => "\"Did you know about your sister's list?\"" },
  R_KEY: { who: "rowan", label: "DID CAS KNOW?", after: "L_KEY", need: "key", text: () => "\"Did Mr. Abernathy know what the key was for?\"" }
};
const WHO = { vicar: "The Chancellor", vivienne: "Ms. Laurent", bex: "Miss Calloway", rowan: "Your question" };
const panel = (s) => { const v = peek(cur(s)); return ["V_NIGHT"].concat(v.leak ? ["V_LIST"] : [], ["L_KEY", "L_CLIP"], v.struck ? [] : ["B_BEFORE"]); };
const pool = (s) => { const v = peek(cur(s)); return ["R_WHY", "R_MIND"].concat(v.list ? ["R_LIST", "R_KNEW"] : [], v.key && !v.nocas ? ["R_KEY"] : []); };
// Liste aus Ausschuss und Einfügungen: Rowans Karte steht gleich hinter ihrem Anker (after = Frage-Id; null = ganz oben); fehlt der Anker
// (gestrichen), rückt sie hinter die Frage davor, ganz zuletzt ans Ende
function merge(P, ins) {
  const out = [], put = (a) => { for (const x of ins) if (x.after === a && out.indexOf(x.id) < 0) out.push(x.id); };
  put(null);
  for (const q of P) { out.push(q); put(q); }
  for (const x of ins) if (out.indexOf(x.id) < 0) out.push(x.id);
  return out;
}
const order = (s) => { s = cur(s); const v = peek(s); return merge(panel(s), v.lodged ? (v.ins || []) : []); };
function judge(s, ord) {
  s = cur(s); ord = ord || order(s);
  let ctxAt = -1, listAt = -1, listBare = false;
  ord.forEach((q, i) => { const d = Q[q]; if (!d) return; if (d.ctx && ctxAt < 0) ctxAt = i; if (d.list && listAt < 0) listAt = i; if (d.list && ctxAt < 0) listBare = true; });
  const iK = ord.indexOf("L_KEY"), iR = ord.indexOf("R_KEY");
  const keyBare = !peek(s).nocas && iK >= 0 && !(iR > iK);
  return { listBare, keyBare, listAt, ctxAt };
}
// eine gute Einreichung (für Prüfungen und den Rauchtest): Zusammenhang vor die erste Listenfrage, Abernathy hinter den Schlüssel
function solution(s) {
  s = cur(s); const P = panel(s), L = pool(s), ins = [];
  const first = P.find(q => Q[q].list);
  if (first && L.indexOf("R_LIST") >= 0) { const i = P.indexOf(first); ins.push({ id: "R_LIST", after: i > 0 ? P[i - 1] : null }); }
  if (L.indexOf("R_KEY") >= 0) ins.push({ id: "R_KEY", after: "L_KEY" });
  if (ins.length < 2 && !first) ins.push({ id: "R_WHY", after: "L_CLIP" });
  return ins.slice(0, 2);
}

STORY.hearing = {
  Q, panel, pool, order, judge, solution,
  label: (id) => (Q[id] || {}).label || "",
  who: (id) => (Q[id] || {}).who || "",
  text: (s, id) => Q[id] ? Q[id].text(cur(s)) : "",
  start: (night) => ({ run: (s) => { const v = SV(s); if (!v.night) v.night = night; }, _h: ["vhearing_start"] }),
  leak: () => ({ run: (s) => { SV(s).leak = true; }, _h: ["vhearing_leak"] }),
  strike: () => ({ run: (s) => { SV(s).struck = true; }, _h: ["vhearing_strike"] }),
  unlock: (k) => ({ run: (s) => { SV(s)[k] = true; }, _h: ["vhearing_unlock", k] }),
  noCas: () => ({ run: (s) => { SV(s).nocas = true; }, _h: ["vhearing_nocas"] }),
  leaked: (s) => !!peek(cur(s)).leak,
  struck: (s) => !!peek(cur(s)).struck,
  unlocked: (s, k) => !!peek(cur(s))[k],
  cas: (s) => !peek(cur(s)).nocas,
  lodged: (s) => peek(cur(s)).lodged || 0,
  record: () => ({ run: (s) => { const v = SV(s); if (v.pending) { v.ins = v.pending.ins.slice(); v.lodged = s.day; v.pending = null; } }, _h: ["vhearing_record"] }),
  open: (s) => open(s)
};

// ═══════════════ Oberfläche ═══════════════
if (!hasDOM) return;
const SND = (typeof location !== "undefined" && location.pathname.indexOf("/academy") >= 0) ? "/sounds/" : "sounds/";
function snd(name, vol, rate) {
  try { if (typeof audioOn !== "undefined" && (!audioOn || !audioUnlocked)) return;
    const a = new Audio(SND + name + ".ogg"); a.volume = Math.max(0, Math.min(1, vol == null ? 0.4 : vol)); a.playbackRate = rate || 1; a.preservesPitch = false;
    const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
const C = { K: "#08060c", frame: "#12101f", desk: "#3a2412", deskL: "#4a2a10", paper: "#fff8e8", paperD: "#ebdcc1", ink: "#1a1a2e", rule: "#c0141c",
  line: "#89abdc", sel: "#ff7d00", hov: "#ffdd00", gap: "#b29466", text: "#f7e0b5", dim: "#7e7d9b", card: "#e0c085", cardD: "#a89370" };
const WHOC = { vicar: "#323232", vivienne: "#fc69c6", bex: "#a952ff", rowan: "#3866f0" };
const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// 3×5-Pixelschrift wie 71-q-gideon-file.js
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
  ".": ["...", "...", "...", "...", ".#."], "'": [".#.", ".#.", "...", "...", "..."], "-": ["...", "...", "###", "...", "..."], "?": ["##.", "..#", ".#.", "...", ".#."],
  ",": ["...", "...", "...", ".#.", "#.."], ":": ["...", ".#.", "...", ".#.", "..."], "/": ["..#", "..#", ".#.", "#..", "#.."], " ": ["...", "...", "...", "...", "..."]
};
const glyph = (ch) => (GL[ch] || GL[" "]).join("");
const textW = (t) => String(t).length * 4 - 1;
const R = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
const text = (g, x, y, t, col) => { t = String(t).toUpperCase(); for (let i = 0; i < t.length; i++) { const gl = glyph(t[i]); for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (gl[r * 3 + c] === "#") R(g, x + i * 4 + c, y + r, 1, 1, col); } };
const cellOf = (CW, CH) => {
  let cell = 3;
  try { const mc = document.querySelector("#mapRoot canvas"); if (mc && mc.width) cell = Math.round(mc.getBoundingClientRect().width / mc.width); } catch (e) {}
  return Math.max(2, Math.min(cell || 3, Math.floor((Math.max(innerWidth, 320) - 60) / CW), Math.floor((Math.max(innerHeight, 400) - 260) / CH) || 2));
};
// Maße in Leinwand-Pixeln: Liste links (Zeilen 13 hoch, Lücken 5 hoch), Karten rechts
const CWD = 200, ROW_H = 13, GAP_H = 5, LX = 4, LW = 118, TOP = 14, PX = 128, PW = 68, PH = 13;
const MAXN = 2;

function open(s) {
  if (!hasDOM) return Promise.resolve(null);
  return new Promise((resolve) => {
    s = cur(s); const v0 = SV(s);
    const o = document.getElementById("overlay"); if (!o) return resolve(null);
    const P = panel(s);
    const st = { ins: (v0.ins || []).filter(x => pool(s).indexOf(x.id) >= 0).map(x => ({ id: x.id, after: x.after })), pick: null, hover: null, hoverGap: -1, blink: 0 };
    const rows = () => merge(P, st.ins);
    const CHT = TOP + (P.length + MAXN) * (ROW_H + GAP_H) + GAP_H + 4;
    const cell = cellOf(CWD, CHT);
    o.hidden = false;
    o.innerHTML = '<div style="max-width:min(96vw,' + Math.max(640, CWD * cell + 40) + 'px);margin:0 auto"><h2>The written questions: Miss Victoria Capulet</h2>'
      + '<p style="margin:0 0 6px">The panel\'s questions keep their order. Click one of your questions on the right, then a gap in the list. Click one of yours in the list to take it out. At most two.</p>'
      + '<div id="vhCv"></div><p id="vhBar" style="margin:12px 0 6px;white-space:nowrap"></p><p id="vhInfo" style="height:5.6em;overflow-y:auto;margin:6px 0"></p></div>';
    const c = document.createElement("canvas"); c.width = CWD; c.height = CHT; const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    c.style.cssText = "display:block;margin:0 auto;image-rendering:pixelated;cursor:pointer;touch-action:none;width:" + CWD * cell + "px;height:" + CHT * cell + "px;box-shadow:0 0 0 3px " + C.frame + ",0 0 0 6px " + C.deskL + ",0 0 0 9px " + C.frame;
    c.dataset.ppPx = "aus";
    document.getElementById("vhCv").appendChild(c);
    const info = (t) => { const el = document.getElementById("vhInfo"); if (el) el.innerHTML = t; };
    const bar = document.getElementById("vhBar");
    const btn = (label, fn) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.style.marginRight = "6px"; b.onclick = fn; bar.appendChild(b); return b; };
    const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * CWD, (e.clientY - r.top) / r.height * CHT]; };
    // Lage: Zeile i liegt unter Lücke i; Lücke n (nach der letzten Zeile) ganz unten
    const rowY = (i) => TOP + GAP_H + i * (ROW_H + GAP_H);
    const gapY = (i) => TOP + i * (ROW_H + GAP_H);
    const placed = () => st.ins.map(x => x.id);
    const tray = () => pool(s).filter(id => placed().indexOf(id) < 0);
    const hitRow = (x, y) => { const L = rows(); if (x < LX || x >= LX + LW) return -1; for (let i = 0; i < L.length; i++) { const y0 = rowY(i); if (y >= y0 && y < y0 + ROW_H) return i; } return -1; };
    const hitGap = (x, y) => { const L = rows(); if (x < LX - 2 || x >= LX + LW + 2) return -1; for (let i = 0; i <= L.length; i++) { const y0 = gapY(i); if (y >= y0 - 1 && y < y0 + GAP_H + 1) return i; } return -1; };
    const hitTray = (x, y) => { const L = tray(); for (let i = 0; i < L.length; i++) { const y0 = TOP + 4 + i * (PH + 4); if (x >= PX && x < PX + PW && y >= y0 && y < y0 + PH) return L[i]; } return null; };
    const rowAt = (q, y, sel, hov) => {
      const mine = Q[q].who === "rowan";
      R(g, LX - 1, y - 1, LW + 2, ROW_H + 2, sel ? (st.blink % 2 ? C.sel : C.hov) : hov ? C.hov : C.K);
      R(g, LX, y, LW, ROW_H, mine ? C.card : C.paper); R(g, LX, y + ROW_H - 1, LW, 1, mine ? C.cardD : C.paperD);
      R(g, LX + 1, y + 1, 9, ROW_H - 2, WHOC[Q[q].who] || C.dim);
      text(g, LX + 13, y + 4, Q[q].label, C.ink);
    };
    const cardAt = (q, x, y, sel, hov) => {
      R(g, x - 1, y - 1, PW + 2, PH + 2, sel ? (st.blink % 2 ? C.sel : C.hov) : hov ? C.hov : C.K);
      R(g, x, y, PW, PH, C.card); R(g, x, y + PH - 1, PW, 1, C.cardD); R(g, x + 1, y + 1, 4, PH - 2, WHOC.rowan);
      text(g, x + 8, y + 4, Q[q].label, C.ink);
    };
    const draw = () => {
      R(g, 0, 0, CWD, CHT, C.desk);
      for (let y = 0; y < CHT; y += 6) R(g, 0, y, CWD, 1, C.deskL);
      text(g, LX, 4, "THE LIST", C.text); text(g, PX, 4, "YOURS " + placed().length + "/" + MAXN, C.text);
      const L = rows();
      for (let i = 0; i <= L.length; i++) {                                                     // Lücken: gestrichelt, beim Zielen gelb
        const y = gapY(i) + 2, hot = st.pick && st.hoverGap === i;
        for (let x = LX + 2; x < LX + LW - 2; x += 3) R(g, x, y, 1, 1, hot ? C.hov : C.gap);
        if (hot) { R(g, LX, y - 1, 2, 3, C.hov); R(g, LX + LW - 2, y - 1, 2, 3, C.hov); }
      }
      L.forEach((q, i) => rowAt(q, rowY(i), false, st.hover === q));
      tray().forEach((q, i) => cardAt(q, PX, TOP + 4 + i * (PH + 4), st.pick === q, st.hover === q));
      if (!tray().length) text(g, PX, TOP + 6, "NONE LEFT", C.dim);
    };
    const show = (q) => {
      if (!q) { info(st.pick ? "<b>" + esc(WHO.rowan) + ":</b> " + esc(Q[st.pick].text(s)) + "<br>Now click a gap in the list." : "&nbsp;"); return; }
      info("<b>" + esc(WHO[Q[q].who]) + ":</b> " + esc(Q[q].text(s)));
    };
    const insertAt = (q, gi) => {
      if (placed().indexOf(q) < 0 && placed().length >= MAXN) { snd("ui_error", 0.25); info("Two questions of your own, no more. Take one out first."); return; }
      st.ins = st.ins.filter(x => x.id !== q);
      const L = rows().filter(id => id !== q);
      // Anker: die Ausschussfrage direkt über der Lücke (über Rowans eigenen hinweg); ganz oben: null
      let after = null; for (let j = Math.min(gi, L.length) - 1; j >= 0; j--) { if (Q[L[j]].who !== "rowan") { after = L[j]; break; } }
      // in der Reihe der Karten mit demselben Anker an der richtigen Stelle einsortieren
      const same = st.ins.filter(x => x.after === after).map(x => x.id);
      let before = 0; for (let j = 0; j < Math.min(gi, L.length); j++) if (same.indexOf(L[j]) >= 0) before++;
      const others = st.ins.filter(x => x.after !== after), mine = st.ins.filter(x => x.after === after);
      mine.splice(before, 0, { id: q, after });
      st.ins = others.concat(mine); st.pick = null;
      snd("placement", 0.35, 1.05); show(q); draw();
    };
    c.onpointerdown = (e) => {
      const [x, y] = at(e);
      const t = hitTray(x, y); if (t) { st.pick = st.pick === t ? null : t; if (st.pick) snd("ui_click", 0.3); show(t); draw(); return; }
      const gi = hitGap(x, y); if (st.pick && gi >= 0) { insertAt(st.pick, gi); return; }
      const ri = hitRow(x, y);
      if (ri >= 0) { const q = rows()[ri];
        if (Q[q].who === "rowan") { if (st.pick) { insertAt(st.pick, ri); return; } st.ins = st.ins.filter(x => x.id !== q); snd("discard", 0.3, 1.1); show(null); draw(); return; }
        if (st.pick) { insertAt(st.pick, ri + 1); return; }
        snd("ui_error", 0.2); info("<b>" + esc(WHO[Q[q].who]) + ":</b> " + esc(Q[q].text(s)) + "<br>The panel's questions keep their order."); return; }
    };
    c.onpointermove = (e) => {
      const [x, y] = at(e);
      const ri = hitRow(x, y), q = hitTray(x, y) || (ri >= 0 ? rows()[ri] : null), gi = hitGap(x, y);
      if (q !== st.hover || gi !== st.hoverGap) { st.hover = q; st.hoverGap = gi; show(q); draw(); }
    };
    c.onpointerleave = () => { st.hover = null; st.hoverGap = -1; show(null); draw(); };
    const timer = setInterval(() => { if (!st.pick) return; st.blink++; draw(); }, 400);
    const end = (r) => { clearInterval(timer); o.hidden = true; o.innerHTML = ""; if (window.__ppHearing) window.__ppHearing._live = false;
      const v = SV(cur(s)); if (r) v.pending = { ins: r.ins.slice() }; resolve(r); };
    btn("Lodge with Ms. Kirishima", () => { snd("reveal", 0.4); end({ ins: st.ins.map(x => ({ id: x.id, after: x.after })) }); });
    btn("Clear my questions", () => { if (!st.ins.length) { snd("ui_error", 0.25); return; } st.ins = []; st.pick = null; snd("booster_strip", 0.3); show(null); draw(); });
    btn("The rules", () => { snd("ui_click", 0.25); info("1. The panel's questions keep their order. 2. You may add two questions of your own, anywhere in the list. 3. She answers each question as it comes, completely. What is said later does not take back what was said before."); });
    btn("Not now", () => { snd("discard", 0.25, 0.8); end(null); });
    snd("shuffle", 0.3, 1.1);
    show(null); draw();
    const scr = (x, y) => { const r = c.getBoundingClientRect(); return [r.left + (x + 0.5) / CWD * r.width, r.top + (y + 0.5) / CHT * r.height]; };
    window.__ppHearing = {
      _live: true,
      state: () => JSON.parse(JSON.stringify({ ins: st.ins, pick: st.pick, rows: rows(), tray: tray() })),
      card: (q) => { const L = tray(); const i = L.indexOf(q); if (i >= 0) return scr(PX + PW / 2, TOP + 4 + i * (PH + 4) + PH / 2);
        const j = rows().indexOf(q); return j >= 0 ? scr(LX + LW / 2, rowY(j) + ROW_H / 2) : null; },
      // Lücke direkt hinter einer Frage (null: ganz oben)
      gapAfter: (q) => { const L = rows(); const i = q == null ? 0 : L.indexOf(q) + 1; return i < 0 ? null : scr(LX + LW / 2, gapY(i) + 2); },
      judge: () => judge(s, rows())
    };
  });
}
})(defineWorld, defineScene);
</script>
