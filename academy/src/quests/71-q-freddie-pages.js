<script>/* 71-q-freddie-pages.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Die drei leeren Seiten (Rätsel der Quest „Every Creature in the Sea“, 71-q-freddie.js; QUESTS.md › Freddie).
// Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten. Jede Seite ist eine andere Art Rätsel mit
// eigener kleiner Pixel-Oberfläche (Maus/Touch), aufgerufen aus einem fx-Schritt einer Szene: { fx: async (C, S) => BP.chart(S) }.
// Ohne Oberfläche (Prüfläufe im vm) tun die Aufrufe nichts und liefern null; die Szenen behandeln das wie „weggelegt“.
//
//  1. chart(s)  Kreuzpeilung auf Hespers Inselkarte (Blatt „The Breakwater Approaches“, 128 × 80 Zellen, Zeichnung frei nach der
//     Insel, OPEN O-208). Zehn nummerierte Landmarken. Klick auf zwei Marken zieht eine Peillinie durch beide über das ganze Blatt
//     (höchstens drei; „Rub out“ löscht), Klick ins Wasser setzt das Kreuz, „Done“ legt es fest. Lösung: Schnitt der drei Linien
//     Kirchturm–Molenkopf (Odhran), Leuchtturm–rote Boje (Senna), Uhrturm der Academy–Musikpavillon (Halvards Liste, die Gwennol).
//     Richtig, wenn das Kreuz höchstens CHART.TOL Zellen vom Schnitt liegt. Ergebnis: { x: [x, y], lines: [[a, b], …], ok, near }.
//  2. table(s)  Muster in Halvards Schiffsliste: elf Randnotizen „red in the water“ aus dreißig Jahren (Datum, Uhrzeit, Wetter der Nacht,
//     Wetter am Tag davor, Ort, Wortlaut). Zeilen lassen sich durchstreichen (nur Werkzeug), dazu drei Wahlen WHEN / TIME / WHERE.
//     Echt sind fünf Zeilen (Nacht nach einem Sturm, zwei bis drei Uhr, vor dem Molenkopf, „in the water“); vier sind Hobs rotes
//     Positionslicht (um vier vor dem Point, „light“), eine ist Algenwasser am Tag im Hafen, eine ein „?“ in einer Sturmnacht.
//     Ergebnis: { when, time, where, struck: [i, …], ok }.
//  3. grid(s, hour)  Vor Ort, Aufsicht auf das Feld hinter der roten Boje (10 × 7 Kacheln; Riffkante mit einer Lücke neben der Boje,
//     das Sandfeld 3 × 3). Rowan legt Freddies Weg fest (Kachel für Kachel ab der Boje, „Hold still“ als Halt), dann „Go“.
//     Regeln (GRID.run, rein): Die Sonne steht vormittags im Osten, Freddies Schatten fällt nach Westen, 9 Uhr drei Kacheln lang,
//     10 Uhr zwei, 11 Uhr eine. Die Aale ducken sich, sobald Freddie oder ihr Schatten das Feld berührt oder sie sich bewegt, während
//     sie schon am Feldrand (orthogonal angrenzend) ist. Am Feldrand ohne Schatten auf dem Feld stillhalten: gesehen. Endet der Weg
//     am Feldrand ohne „Hold still“, kommt sie zum Melden hoch (why "nohold", eigene Rückmeldung: die Köpfe kamen gerade hoch).
//     Ein Versuch kostet 20 Minuten (rechnet die Szene). Lösbar nur um elf (die Lücke liegt in der Feldzeile) und nur um das Feld
//     herum (Nord- oder Südseite, oder Westseite). Ergebnis: { ok, why: "over"|"shadow"|"moved"|"nohold"|"far"|null, steps, at }.
//     Alle drei Regeln liegen rein vor (CHART, TABLE, GRID), damit Prüfungen ohne Browser sie nachrechnen können.
// Grafik/Ton (CLAUDE.md): Leinwand in Palettenfarben, Rasterzelle = Heldenpixel der Karte (wie TR.stampAnim, 96-travel.js), Rahmen aus
// harten box-shadow-Ringen, Dithering statt Alpha, Blinken per Takt. Klänge: Bleistift (shuffle), Radieren (discard), Kreuz (placement),
// Schwimmzug je Kachel (elem_water), Ducken (negate), Auftauchen der Aale (reveal), Bestätigen (ui_click), Unmögliches (ui_error).
//
// SCHNITTSTELLE (STORY.blankpages)
//   chart(s) / table(s) / grid(s, hour)   im fx-Schritt: Promise mit dem Ergebnis (null = weggelegt oder keine Oberfläche);
//                                         das Ergebnis steht danach auch in s.vars.bp.chart / .table / .grid
//   last(s, k)            letztes Ergebnis der Seite k ("chart" | "table" | "grid") oder null
//   clear(k)              Schritt: letztes Ergebnis vergessen (vor einem neuen Versuch)
//   CHART, TABLE, GRID    die Regeln (Marken, Zeilen, Raster) und Prüffunktionen: CHART.judge(x, y), TABLE.judge(a), GRID.run(path, hour)
// SPIELSTAND (nur hier geschrieben): s.vars.bp = { chart, table, grid }
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function () {
  const BPV = (s) => { s.vars = s.vars || {}; return s.vars.bp || (s.vars.bp = {}); };
  const peek = (s) => ((s && s.vars) || {}).bp || {};
  const hasDOM = typeof document !== "undefined" && typeof window !== "undefined";

  // ═══════════════ Seite 1: die Karte ═══════════════
  const CHART = {
    W: 128, H: 80, TOL: 4, X: [52, 60],
    // Nummer, Zelle, Name; die Reihenfolge ist die Nummer auf dem Blatt
    MARKS: [
      { id: "clock", at: [16, 4], name: "Academy clock tower" },
      { id: "chapel", at: [46, 12], name: "Sailors' chapel" },
      { id: "windmill", at: [60, 5], name: "Windmill" },
      { id: "church", at: [108, 6], name: "Church tower" },
      { id: "band", at: [25, 18], name: "Bandstand" },
      { id: "harbor", at: [112, 25], name: "Harbor mouth" },
      { id: "mole", at: [80, 33], name: "End of the breakwater" },
      { id: "beacon", at: [6, 40], name: "Old Beacon Stone" },
      { id: "buoy", at: [87, 65], name: "Red buoy" },
      { id: "light", at: [122, 70], name: "Lighthouse" }
    ],
    RIGHT: [["church", "mole"], ["light", "buoy"], ["clock", "band"]],
    coast: (x) => x < 12 ? 56 : x < 20 ? 56 - (x - 12) * 4 : x < 70 ? 22 + Math.round(2 * Math.sin(x / 7)) : x < 100 ? 23 : 27 + Math.round(Math.sin(x / 5)),
    land: (x, y) => {
      if (x >= 114 && y >= 62 - Math.max(0, 122 - x) % 3) return true;                    // Landzunge mit dem Leuchtturm
      if (x >= 108 && x <= 116 && y >= 21) return false;                                  // Hafenbecken
      return y < CHART.coast(x);
    },
    judge: (x, y) => { const d = Math.hypot(x - CHART.X[0], y - CHART.X[1]); return { ok: d <= CHART.TOL, near: d <= CHART.TOL * 3, d }; },
    has: (lines, a, b) => (lines || []).some(l => (l[0] === a && l[1] === b) || (l[0] === b && l[1] === a))
  };
  const markOf = (id) => CHART.MARKS.find(m => m.id === id);

  // ═══════════════ Seite 2: die Liste ═══════════════
  const TABLE = {
    // d Datum, t Uhrzeit, n Wetter der Nacht, b Wetter am Tag davor, w Ort, q Wortlaut, k: true = echt (Decken-Oktopus)
    ROWS: [
      { d: "14 Jun 1995", t: "02:20", n: "calm, clear", b: "gale all day", w: "off the end of the breakwater", q: "Red in the water, under, drifting like a cloth.", k: "real" },
      { d: "3 Aug 1998", t: "04:25", n: "calm", b: "fair", w: "off the Point", q: "Red light, moving east, slow.", k: "hob" },
      { d: "21 Jul 2001", t: "02:40", n: "calm", b: "storm in the evening", w: "off the end of the breakwater", q: "Red in the water. Waved? (Kalloway says waved.)", k: "real" },
      { d: "9 Sep 2003", t: "14:10", n: "sunny", b: "fair", w: "in the harbor, by the fish steps", q: "Red water, a whole patch of it. Smells.", k: "algae" },
      { d: "30 May 2006", t: "04:10", n: "drizzle", b: "fair", w: "off the Point", q: "Red lamp, steady, going out.", k: "hob" },
      { d: "17 Jun 2009", t: "02:05", n: "calm, warm", b: "thunderstorm all afternoon", w: "off the end of the breakwater", q: "Red under the surface. A long scarf of it.", k: "real" },
      { d: "2 Aug 2011", t: "23:30", n: "storm", b: "storm", w: "?", q: "Red something. Could not see for rain. ?", k: "storm" },
      { d: "12 Jul 2014", t: "04:40", n: "clear", b: "calm", w: "off the Point", q: "Red light, low on the water, moving.", k: "hob" },
      { d: "25 Jun 2017", t: "02:50", n: "calm, clear", b: "storm by day", w: "off the end of the breakwater", q: "Red in the water, slow. Opened like a hand.", k: "real" },
      { d: "8 Aug 2020", t: "04:15", n: "calm", b: "fair", w: "off the Point", q: "Red light.", k: "hob" },
      { d: "19 Jul 2023", t: "02:30", n: "calm", b: "gale the day before", w: "off the end of the breakwater", q: "Red in the water. Twice.", k: "real" }
    ],
    WHEN: [["storm", "On a storm night"], ["after", "The night after a storm"], ["any", "Any night, if you wait long enough"]],
    TIME: [["one", "Around one"], ["two", "Between two and three"], ["four", "Around four"]],
    WHERE: [["mole", "Off the end of the breakwater"], ["point", "Off the Point"], ["harbor", "In the harbor"]],
    RIGHT: { when: "after", time: "two", where: "mole" },
    judge: (a) => !!a && a.when === "after" && a.time === "two" && a.where === "mole"
  };

  // ═══════════════ Seite 3: das Raster ═══════════════
  const GRID = {
    W: 10, H: 7, START: [9, 3], BUOY: [9, 3], HOLDS: 1,
    FIELD: (x, y) => x >= 3 && x <= 5 && y >= 2 && y <= 4,
    REEF: (x, y) => x === 8 && y !== 3,
    LEN: (h) => h < 10 ? 3 : h < 11 ? 2 : 1,                                    // Schattenlänge nach Westen, in Kacheln
    edge: (x, y) => !GRID.FIELD(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => GRID.FIELD(x + dx, y + dy)),
    shade: (x, y, h) => { const out = []; for (let i = 1; i <= GRID.LEN(h); i++) out.push([x - i, y]); return out; },
    // path: Liste von [x, y] (Schritte) und "hold"; Start an der Boje
    run: (path, h) => {
      let [x, y] = GRID.START, holds = 0, steps = 0;
      const scared = () => GRID.FIELD(x, y) || GRID.shade(x, y, h).some(([a, b]) => GRID.FIELD(a, b));
      for (const p of (path || [])) {
        if (p === "hold") {
          if (!GRID.edge(x, y)) continue;
          holds++; if (holds >= GRID.HOLDS) return { ok: true, why: null, steps, at: [x, y] };
          continue;
        }
        if (GRID.edge(x, y)) return { ok: false, why: "moved", steps, at: [x, y] };
        x = p[0]; y = p[1]; steps++;
        if (GRID.FIELD(x, y)) return { ok: false, why: "over", steps, at: [x, y] };
        if (scared()) return { ok: false, why: "shadow", steps, at: [x, y] };
      }
      return { ok: false, why: GRID.edge(x, y) ? "nohold" : "far", steps, at: [x, y] };
    }
  };

  // ═══════════════ Oberfläche: Rahmen, Ton, Pixel ═══════════════
  const SND = (typeof location !== "undefined" && location.pathname.indexOf("/academy") >= 0) ? "/sounds/" : "sounds/";
  function snd(name, vol, rate, delay) {
    try {
      if (typeof audioOn !== "undefined" && (!audioOn || !audioUnlocked)) return;
      const go = () => { try { const a = new Audio(SND + name + ".ogg"); a.volume = Math.max(0, Math.min(1, vol == null ? 0.4 : vol)); a.playbackRate = rate || 1; a.preservesPitch = false; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} };
      if (delay) setTimeout(go, delay); else go();
    } catch (e) {}
  }
  const C = {
    ink: "#1a1a2e", frame: "#12101f", gold: "#fbc86a", paper: "#fff8e8", paperD: "#ebdcc1",
    sea: "#b3d8f9", seaDot: "#89abdc", land: "#f7e0b5", landD: "#e0c085", coast: "#a89370", rock: "#5a3c14", rockL: "#886c44",
    pencil: "#3e3e51", red: "#c0141c", redX: "#c80000", num: "#02398c", sel: "#ff7d00",
    deep: "#2b457e", water: "#405f8c", sand: "#e0c085", sandD: "#ccb799", sandW: "#77c8ee", reef: "#3a2412", reefL: "#5a3c14", weed: "#3b9159",
    eel: "#fff8e8", eelD: "#12101f", hair: "#ee6428", jacket: "#ffc61c", shadow: "#1a1a2e", sun: "#ffe23d", sunD: "#f9ac20", float: "#ff7d00", dot: "#fff8e8"
  };
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cellOf = (CW, CH) => {
    let cell = 3;
    try { const mc = document.querySelector("#mapRoot canvas"); if (mc && mc.width) cell = Math.round(mc.getBoundingClientRect().width / mc.width); } catch (e) {}
    return Math.max(2, Math.min(cell || 3, Math.floor((Math.max(innerWidth, 320) - 60) / CW), Math.floor((Math.max(innerHeight, 400) - 230) / CH) || 2));
  };
  const canvasOf = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.imageSmoothingEnabled = false; return [c, g]; };
  const R = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  // 3×5-Ziffern für die Nummern der Marken
  const DIG = ["111101101101111", "010110010010111", "111001111100111", "111001111001111", "101101111001001", "111100111001111", "111100111101111", "111001001001001", "111101111101111", "111101111001111"];
  const num = (g, n, x, y, col) => { const s = String(n); for (let k = 0; k < s.length; k++) { const d = DIG[+s[k]]; for (let i = 0; i < 15; i++) if (d[i] === "1") R(g, x + k * 4 + i % 3, y + (i / 3 | 0), 1, 1, col); } };
  function frame(title, CW, CH, intro) {
    const o = document.getElementById("overlay"); if (!o) return null;
    const cell = cellOf(CW, CH);
    o.hidden = false;
    o.innerHTML = '<div style="max-width:min(96vw,' + Math.max(560, CW * cell + 40) + 'px);margin:0 auto"><h2>' + esc(title) + '</h2>'
      + (intro ? '<p style="margin:0 0 6px">' + intro + '</p>' : '') + '<div id="bpCv"></div><p id="bpInfo" style="min-height:2.6em;margin:6px 0"></p><p id="bpBar"></p></div>';
    const [c, g] = canvasOf(CW, CH);
    c.style.cssText = "display:block;margin:0 auto;image-rendering:pixelated;cursor:pointer;touch-action:manipulation;width:" + CW * cell + "px;height:" + CH * cell + "px;box-shadow:0 0 0 3px " + C.frame + ",0 0 0 6px " + C.coast + ",0 0 0 9px " + C.frame;
    c.dataset.ppPx = "aus";
    if (CW) document.getElementById("bpCv").appendChild(c); else c.remove();
    const info = (t) => { const el = document.getElementById("bpInfo"); if (el) el.innerHTML = t; };
    const bar = document.getElementById("bpBar");
    const btn = (label, fn) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.style.marginRight = "6px"; b.onclick = fn; bar.appendChild(b); return b; };
    const at = (e) => { const r = c.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * CW), Math.floor((e.clientY - r.top) / r.height * CH)]; };
    const close = () => { o.hidden = true; o.innerHTML = ""; };
    return { o, c, g, cell, info, bar, btn, at, close };
  }

  // ═══════════════ Seite 1: Oberfläche ═══════════════
  let chartBg = null;
  function chartBackground() {
    if (chartBg) return chartBg;
    const [c, g] = canvasOf(CHART.W, CHART.H);
    for (let y = 0; y < CHART.H; y++) for (let x = 0; x < CHART.W; x++) {
      const L = CHART.land(x, y);
      let col = L ? ((x + y) % 2 === 0 && y < CHART.coast(x) - 3 && (x * 7 + y * 3) % 5 === 0 ? C.landD : C.land) : (x % 4 === 0 && y % 4 === 0 ? C.seaDot : C.sea);
      if (L && (!CHART.land(x + 1, y) || !CHART.land(x - 1, y) || !CHART.land(x, y + 1) || !CHART.land(x, y - 1))) col = C.coast;
      R(g, x, y, 1, 1, col);
    }
    // die Mole: Steinarm vom Ufer bis zum Kopf
    for (let i = 0; i <= 24; i++) { const x = Math.round(92 - i / 2), y = 23 + Math.round(i * 10 / 24); R(g, x - 1, y, 3, 1, i % 3 ? C.rock : C.rockL); }
    // Kompassrose unten links (Norden oben)
    const cx = 10, cy = 70; R(g, cx, cy - 5, 1, 11, C.ink); R(g, cx - 5, cy, 11, 1, C.ink); R(g, cx - 1, cy - 6, 3, 1, C.ink); R(g, cx - 1, cy - 5, 1, 1, C.red); R(g, cx + 1, cy - 5, 1, 1, C.red);
    // Marken (Zeichen 5×5) und Nummern
    const icon = {
      clock: (x, y) => { R(g, x - 1, y - 3, 3, 6, C.ink); R(g, x, y - 2, 1, 1, C.paper); },
      chapel: (x, y) => { R(g, x - 2, y - 1, 5, 3, C.ink); R(g, x, y - 3, 1, 2, C.ink); },
      windmill: (x, y) => { R(g, x, y - 1, 1, 3, C.ink); R(g, x - 2, y - 3, 1, 1, C.ink); R(g, x + 2, y - 3, 1, 1, C.ink); R(g, x - 1, y - 2, 3, 1, C.ink); R(g, x - 2, y - 1, 1, 1, C.ink); R(g, x + 2, y - 1, 1, 1, C.ink); },
      church: (x, y) => { R(g, x - 1, y - 2, 3, 5, C.ink); R(g, x, y - 4, 1, 2, C.ink); R(g, x - 1, y - 3, 3, 1, C.ink); },
      band: (x, y) => { R(g, x - 2, y - 2, 5, 1, C.ink); R(g, x - 2, y - 1, 1, 3, C.ink); R(g, x + 2, y - 1, 1, 3, C.ink); R(g, x - 1, y - 3, 3, 1, C.ink); },
      harbor: (x, y) => { R(g, x - 3, y, 2, 1, C.ink); R(g, x + 2, y, 2, 1, C.ink); },
      mole: (x, y) => { R(g, x - 1, y - 1, 3, 3, C.ink); },
      beacon: (x, y) => { R(g, x - 1, y - 1, 3, 3, C.ink); R(g, x, y, 1, 1, C.land); },
      buoy: (x, y) => { R(g, x - 1, y - 1, 3, 3, C.red); R(g, x, y - 3, 1, 2, C.ink); },
      light: (x, y) => { R(g, x - 1, y - 2, 3, 5, C.paper); R(g, x - 1, y - 2, 3, 1, C.red); R(g, x - 1, y, 3, 1, C.red); R(g, x - 2, y + 3, 5, 1, C.ink); }
    };
    CHART.MARKS.forEach((m, i) => { const [x, y] = m.at; icon[m.id](x, y); const w = String(i + 1).length * 4; num(g, i + 1, x + 3 + w > CHART.W ? x - 2 - w : x + 3, y - 6 < 0 ? y + 2 : y - 6, C.num); });
    chartBg = c; return c;
  }
  // Linie durch zwei Zellen über das ganze Blatt (gestrichelt wie Bleistift)
  function rule(g, a, b, col) {
    const [x0, y0] = a, [x1, y1] = b, dx = x1 - x0, dy = y1 - y0; if (!dx && !dy) return;
    if (Math.abs(dx) >= Math.abs(dy)) { for (let x = 0; x < CHART.W; x++) { if (x % 3 === 2) continue; R(g, x, Math.round(y0 + (x - x0) * dy / dx), 1, 1, col); } }
    else { for (let y = 0; y < CHART.H; y++) { if (y % 3 === 2) continue; R(g, Math.round(x0 + (y - y0) * dx / dy), y, 1, 1, col); } }
  }
  function chart(s) {
    if (!hasDOM) return Promise.resolve(null);
    return new Promise((resolve) => {
      const F = frame("Hesper's map: The Breakwater Approaches", CHART.W, CHART.H,
        "Rule a line through two marks (click one, then the other). Three lines at most. Then put your X in the water.");
      if (!F) return resolve(null);
      const legend = document.createElement("p"); legend.style.cssText = "margin:4px 0;font-size:.9em;line-height:1.5";
      legend.innerHTML = CHART.MARKS.map((m, i) => '<a href="#" data-mk="' + m.id + '" style="margin-right:10px;white-space:nowrap">' + (i + 1) + ' ' + esc(m.name) + '</a>').join(" ");
      F.bar.parentNode.insertBefore(legend, F.bar);
      const st = { lines: [], pend: null, x: null, blink: 0 };
      const draw = () => {
        const g = F.g; g.drawImage(chartBackground(), 0, 0);
        for (const [a, b] of st.lines) rule(g, markOf(a).at, markOf(b).at, C.pencil);
        if (st.pend && st.blink % 2 === 0) { const [x, y] = markOf(st.pend).at; R(g, x - 3, y - 4, 7, 1, C.sel); R(g, x - 3, y + 3, 7, 1, C.sel); R(g, x - 3, y - 4, 1, 8, C.sel); R(g, x + 3, y - 4, 1, 8, C.sel); }
        if (st.x) { const [x, y] = st.x; for (let i = -2; i <= 2; i++) { R(g, x + i, y + i, 1, 1, C.redX); R(g, x + i, y - i, 1, 1, C.redX); } }
      };
      const tell = () => F.info(st.pend ? "From <b>" + esc(markOf(st.pend).name) + "</b> to … (click a second mark)"
        : st.lines.length ? "Lines: " + st.lines.map(([a, b]) => esc(markOf(a).name) + " – " + esc(markOf(b).name)).join("; ") + (st.x ? ". Your X is on the chart." : ".")
          : "No lines yet." + (st.x ? " Your X is on the chart." : ""));
      const pick = (id) => {
        if (!st.pend) { st.pend = id; snd("ui_click", 0.25, 1.2); }
        else if (st.pend === id) { st.pend = null; snd("ui_cancel", 0.25); }
        else if (st.lines.length >= 3) { snd("ui_error", 0.25); F.info("Three lines is all the pencil you've got. Rub out first."); st.pend = null; draw(); return; }
        else { if (!CHART.has(st.lines, st.pend, id)) st.lines.push([st.pend, id]); st.pend = null; snd("shuffle", 0.3, 1.8); }
        draw(); tell();
      };
      F.c.onclick = (e) => {
        const [x, y] = F.at(e);
        let best = null, bd = 9; for (const m of CHART.MARKS) { const d = Math.hypot(m.at[0] - x, m.at[1] - y); if (d < bd) { bd = d; best = m; } }
        if (best && bd <= 4) return pick(best.id);
        if (CHART.land(x, y)) { snd("ui_error", 0.2); F.info("That's land. The X goes in the water."); return; }
        st.x = [x, y]; snd("placement", 0.3, 1.3); draw(); tell();
      };
      legend.querySelectorAll("[data-mk]").forEach(a => { a.onclick = (e) => { e.preventDefault(); pick(a.dataset.mk); }; });
      const timer = setInterval(() => { if (!st.pend) return; st.blink++; draw(); }, 400);
      const end = (r) => { clearInterval(timer); F.close(); if (r) BPV(s).chart = r; resolve(r); };
      F.btn("Rub out", () => { st.lines = []; st.pend = null; st.x = null; snd("discard", 0.35); draw(); tell(); });
      F.btn("Done", () => { if (!st.x) { snd("ui_error", 0.25); F.info("Put your X in the water first."); return; } snd("ui_click", 0.35);
        const j = CHART.judge(st.x[0], st.x[1]); end({ x: st.x.slice(), lines: st.lines.map(l => l.slice()), ok: j.ok, near: j.near }); });
      F.btn("Fold it up for now", () => { snd("ui_cancel", 0.3); end(null); });
      draw(); tell();
      window.__ppChart = { pick, put: (x, y) => { st.x = [x, y]; draw(); tell(); }, state: () => JSON.parse(JSON.stringify(st)) };
    });
  }

  // ═══════════════ Seite 2: Oberfläche ═══════════════
  function table(s) {
    if (!hasDOM) return Promise.resolve(null);
    return new Promise((resolve) => {
      const F = frame("Halvard's list: red in the water", 0, 0,
        "Thirty years of nights, and the margins where something was red. Click a row to strike it out if it doesn't belong. Then say when, what time, and where.");
      if (!F) return resolve(null);
      if (F.o.firstChild) F.o.firstChild.style.maxWidth = "min(96vw,900px)";   // die Tabelle braucht Breite, nicht Höhe
      const st = { struck: {}, when: "", time: "", where: "" };
      const wrap = document.createElement("div");
      wrap.style.cssText = "background:" + C.paper + ";color:" + C.ink + ";padding:6px;box-shadow:0 0 0 2px " + C.coast + ",0 0 0 4px " + C.frame + ";max-height:36vh;overflow:auto;text-align:left;font-size:.88em";
      document.getElementById("bpCv").appendChild(wrap);
      // Wahl als Knopfreihen (Pixel-Knöpfe des Overlays statt einer System-Auswahlliste); gewählt = harter Goldring
      const sel = (k, list) => '<div style="margin:3px 0"><b style="display:inline-block;min-width:4.2em;color:' + C.gold + '">' + k.toUpperCase() + '</b> '
        + list.map(([v, t]) => '<button type="button" data-bp="' + k + '" data-v="' + v + '" style="margin:2px 6px 2px 0">' + esc(t) + '</button>').join("") + '</div>';
      const mark = () => p.querySelectorAll("[data-bp]").forEach(b => { const on = st[b.dataset.bp] === b.dataset.v; b.style.boxShadow = on ? "0 0 0 2px " + C.gold : ""; b.setAttribute("aria-pressed", on ? "true" : "false"); });
      const draw = () => {
        let h = '<table style="border-collapse:collapse;width:100%"><tr style="color:' + C.num + '"><th>Date</th><th>Time</th><th>That night</th><th>Day before</th><th>Where</th><th>In the margin</th></tr>';
        TABLE.ROWS.forEach((r, i) => {
          const x = st.struck[i], sty = "padding:2px 4px;box-shadow:0 1px 0 0 " + C.paperD + ";" + (x ? "text-decoration:line-through;color:" + C.coast + ";" : "");
          h += '<tr data-row="' + i + '" style="cursor:pointer">' + [r.d, r.t, r.n, r.b, r.w, r.q].map(v => '<td style="' + sty + '">' + esc(v) + '</td>').join("") + '</tr>';
        });
        wrap.innerHTML = h + '</table>';
        wrap.querySelectorAll("[data-row]").forEach(tr => { tr.onclick = () => { const i = +tr.dataset.row; st.struck[i] = !st.struck[i]; snd(st.struck[i] ? "shuffle" : "discard", 0.25, 1.6); draw(); }; });
      };
      const p = document.createElement("div"); p.style.margin = "8px 0 0"; p.style.textAlign = "left";
      p.innerHTML = sel("when", TABLE.WHEN) + sel("time", TABLE.TIME) + sel("where", TABLE.WHERE);
      F.bar.parentNode.insertBefore(p, F.bar);
      p.querySelectorAll("[data-bp]").forEach(x => { x.onclick = () => { st[x.dataset.bp] = x.dataset.v; snd("ui_click", 0.2, 1.3); mark(); }; });
      F.info("Struck rows stay in the list; they just stop counting.");
      const end = (r) => { F.close(); if (r) BPV(s).table = r; resolve(r); };
      F.btn("Done", () => {
        if (!st.when || !st.time || !st.where) { snd("ui_error", 0.25); F.info("Pick all three: when, what time, and where."); return; }
        snd("ui_click", 0.35);
        const a = { when: st.when, time: st.time, where: st.where, struck: Object.keys(st.struck).filter(k => st.struck[k]).map(Number) };
        a.ok = TABLE.judge(a); end(a);
      });
      F.btn("Fold it up for now", () => { snd("ui_cancel", 0.3); end(null); });
      draw();
      window.__ppTable = { set: (k, v) => { st[k] = v; mark(); }, strike: (i) => { st.struck[i] = !st.struck[i]; draw(); }, state: () => JSON.parse(JSON.stringify(st)) };
    });
  }

  // ═══════════════ Seite 3: Oberfläche ═══════════════
  const T8 = 8;   // Pixel je Kachel
  function grid(s, hour) {
    if (!hasDOM) return Promise.resolve(null);
    const h = hour || Math.floor(((s && s.minutes) || 600) / 60);
    return new Promise((resolve) => {
      const GW = GRID.W * T8 + T8, GH = GRID.H * T8;
      const F = frame("Behind the red buoy", GW, GH,
        "You're on the buoy with the float. Freddie goes where you tell her: click the squares one after another, starting next to the buoy. Hold still when she should stop.");
      if (!F) return resolve(null);
      const st = { path: [], anim: null, eels: 1, f: 0, done: false };
      const L = GRID.LEN(h);
      const endCell = () => { let p = GRID.START; for (const q of st.path) if (q !== "hold") p = q; return p; };
      const sandCell = (g, x, y) => { for (let j = 0; j < T8; j++) for (let i = 0; i < T8; i++) R(g, x * T8 + i, y * T8 + j, 1, 1, (i % 2 === 0 && j % 2 === 0) ? C.sandW : ((i + j * 3) % 7 === 0 ? C.sandD : C.sand)); };
      const draw = (fx, fy, eelUp, t) => {
        const g = F.g;
        R(g, 0, 0, GW, GH, C.deep);
        for (let y = 0; y < GRID.H; y++) for (let x = 0; x < GRID.W; x++) {
          if (GRID.REEF(x, y)) { R(g, x * T8, y * T8, T8, T8, C.reef); R(g, x * T8 + 1, y * T8 + 2, 3, 2, C.reefL); R(g, x * T8 + 5, y * T8 + 5, 2, 2, C.reefL); R(g, x * T8 + 2 + (y % 3), y * T8 + 6, 1, 2, C.weed); continue; }
          if (x === GRID.W - 1) { R(g, x * T8, y * T8, T8, T8, C.water); for (let i = (y % 2) * 2; i < T8; i += 4) R(g, x * T8 + i, y * T8 + 3, 2, 1, C.deep); continue; }
          sandCell(g, x, y);
          if (GRID.FIELD(x, y)) for (const [ex, ey] of [[2, 2], [5, 3], [3, 6], [6, 6]]) {
            const bx = x * T8 + ex, by = y * T8 + ey;
            if (eelUp > 0) { const sw = (t >> 3) % 2 && (ex + y) % 2 ? 1 : 0; const hgt = eelUp >= 2 ? 3 : 1; R(g, bx + sw, by - hgt, 1, hgt, C.eel); R(g, bx + sw, by - hgt, 1, 1, C.eelD); }
            R(g, bx, by, 1, 1, C.eelD);
          }
        }
        // Schatten: Freddies Kachel nach Westen, L Kacheln (Raster statt Alpha)
        if (fx != null) for (let i = 1; i <= L; i++) { const sx = fx - i * T8; for (let j = 0; j < T8; j++) for (let k = 0; k < T8; k++) if ((j + k) % 2 === 0) { const px = sx + k, py = fy + j; if (px >= 0 && px < GRID.W * T8) R(g, px, py, 1, 1, C.shadow); } }
        // geplanter Weg
        if (!st.anim) { let hold = 0; for (const q of st.path) { if (q === "hold") { const [ex, ey] = endCell(); R(g, ex * T8 + 1 + hold * 2, ey * T8 + 1, 1, 3, C.dot); hold++; continue; } R(g, q[0] * T8 + 3, q[1] * T8 + 3, 2, 2, C.dot); } }
        // Boje mit Rowan und dem Schwimmer
        const [bx, by] = GRID.BUOY; R(g, bx * T8 + 2, by * T8 + 1, 4, 5, C.red); R(g, bx * T8 + 2, by * T8 + 3, 4, 1, C.paper); R(g, bx * T8 + 5, by * T8 + 6, 3, 2, C.float);
        // Freddie (rotes Haar, goldene Jacke)
        if (fx != null) { R(g, fx + 2, fy + 2, 4, 2, C.hair); R(g, fx + 2, fy + 4, 4, 2, C.jacket); R(g, fx + 1, fy + 4, 1, 1, C.jacket); R(g, fx + 6, fy + 4, 1, 1, C.jacket); }
        // Sonne am Ostrand: tief um neun, höher um elf
        const sy = [GH - 12, GH - 26, GH - 40][3 - L] || 8, sx = GRID.W * T8 + 1;
        R(g, GRID.W * T8, 0, T8, GH, C.water); R(g, sx + 1, sy, 4, 6, C.sun); R(g, sx, sy + 1, 6, 4, C.sun); R(g, sx + 2, sy + 2, 2, 2, C.sunD);
      };
      const idle = () => { draw(GRID.START[0] * T8, GRID.START[1] * T8, st.eels, st.f); };
      const tell = (t) => F.info((t ? t + " " : "") + "<span style=\"color:" + C.num + "\">It's " + String(h).padStart(2, "0") + ":" + String(((s && s.minutes) || 0) % 60).padStart(2, "0") + "; the sun is in the east.</span>");
      const tick = setInterval(() => { if (st.anim) return; st.f++; if (st.f % 8 === 0) idle(); }, 1000 / 30);
      F.c.onclick = (e) => {
        if (st.anim || st.done) return;
        const [px, py] = F.at(e), x = Math.floor(px / T8), y = Math.floor(py / T8);   // F.at liefert Leinwandpixel, das Raster hat T8 Pixel je Kachel
        if (x < 0 || y < 0 || x >= GRID.W || y >= GRID.H) return;
        const [ex, ey] = endCell();
        if (x === GRID.START[0] && y === GRID.START[1]) { st.path = []; snd("discard", 0.25); idle(); return tell("Back to the buoy."); }
        if (Math.abs(x - ex) + Math.abs(y - ey) !== 1) { snd("ui_error", 0.2); return tell("One square at a time, next to where she is."); }
        if (GRID.REEF(x, y)) { snd("ui_error", 0.2); return tell("That's reef. She'd have to go over it, and it's barely under the surface."); }
        st.path.push([x, y]); snd("ui_click", 0.18, 1.4); idle(); tell("");
      };
      const finish = (r) => { clearInterval(tick); st.done = true; F.close(); if (r) BPV(s).grid = r; resolve(r); };
      F.btn("Hold still", () => { if (st.anim) return; st.path.push("hold"); snd("ui_click", 0.2, 0.8); idle(); tell("She'll hang there and not move a fin."); });
      F.btn("Undo", () => { if (st.anim) return; st.path.pop(); snd("discard", 0.2, 1.4); idle(); tell(""); });
      const go = F.btn("Go", () => {
        if (st.anim || !st.path.length) { snd("ui_error", 0.2); return; }
        const r = GRID.run(st.path, h);
        // Ablauf im Bildtakt: je Schritt 8 Bilder (eine Kachel = 8 Pixel, ganze Pixel je Bild), Halt 12 Bilder
        const seq = []; let [x, y] = GRID.START, n = 0;
        for (const q of st.path) {
          if (n >= r.steps && (r.why === "over" || r.why === "shadow")) break;
          if (q === "hold") { seq.push({ hold: true, x, y }); if (r.ok && seq.filter(z => z.hold && GRID.edge(z.x, z.y)).length >= GRID.HOLDS) break; continue; }
          if (r.why === "moved" && n >= r.steps) { seq.push({ x0: x, y0: y, x: q[0], y: q[1] }); break; }
          seq.push({ x0: x, y0: y, x: q[0], y: q[1] }); x = q[0]; y = q[1]; n++;
        }
        st.anim = true; snd("elem_water", 0.35, 0.9);
        let i = 0, k = 0, fx = GRID.START[0] * T8, fy = GRID.START[1] * T8, eel = 2, duck = -1;
        const t0 = performance.now(); let last = -1;
        const loop = () => {
          const f = Math.floor((performance.now() - t0) / (1000 / 30)); if (f === last) return requestAnimationFrame(loop); last = f;
          if (duck >= 0) { duck++; eel = duck < 4 ? 1 : 0; draw(fx, fy, eel, f); if (duck > 20) return done(); return requestAnimationFrame(loop); }
          const z = seq[i];
          if (!z) { if (r.ok) { eel = 2; draw(fx, fy, eel, f); snd("reveal", 0.45); snd("pull_sparkle", 0.2, 1, 250); return setTimeout(done, 900); } return done(); }
          if (z.hold) { k++; draw(fx, fy, eel, f); if (k >= 12) { k = 0; i++; snd("ui_click", 0.12, 0.7); } return requestAnimationFrame(loop); }
          k++; fx = z.x0 * T8 + Math.round((z.x - z.x0) * T8 * Math.min(1, k / 8)); fy = z.y0 * T8 + Math.round((z.y - z.y0) * T8 * Math.min(1, k / 8));
          if (k === 1) snd("elem_water", 0.12, 1.6);
          draw(fx, fy, eel, f);
          if (k >= 8) { k = 0; i++; if (i === seq.length && !r.ok && r.why !== "far" && r.why !== "nohold") { duck = 0; snd("negate", 0.35, 0.8); } }
          return requestAnimationFrame(loop);
        };
        const done = () => {
          const line = r.ok ? "She's hanging there, still as a stone, and the grass is up all round her: hundreds of thin heads in the current."
            : r.why === "shadow" ? "Her shadow went over the sand, and the whole field went down into it at once."
            : r.why === "over" ? "She swam straight over them. The field is bare sand."
            : r.why === "moved" ? "She was right at the edge and moved, and the field went down like a breath going out."
            : r.why === "nohold" ? "She got right to the edge, and a few thin heads were just coming up out of the sand. Then she came back to tell you, because you never told her to stop."
            : "She never got close enough to see anything. She comes back up, shaking her head.";
          F.info(line);
          F.bar.innerHTML = ""; F.btn("Back to the buoy", () => finish(r));
        };
        requestAnimationFrame(loop);
      });
      F.btn("Not now", () => { if (st.anim) return; snd("ui_cancel", 0.3); finish(null); });
      idle(); tell("Shadows fall away from the sun.");
      window.__ppGrid = { add: (x, y) => st.path.push([x, y]), hold: () => st.path.push("hold"), go: () => go.onclick(), state: () => JSON.parse(JSON.stringify(st)) };
    });
  }

  STORY.blankpages = {
    CHART, TABLE, GRID,
    chart, table, grid,
    last: (s, k) => peek(s)[k] || null,
    clear: (k) => ({ run: (s) => { delete BPV(s)[k]; }, _h: ["blankpages", "clear", k] })
  };
})();
</script>
