<script>/* 71-q-georgie-stitch.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Tinkas Garnwand und die Stichbahn (Quest „Ember's Wing“, 71-q-georgie.js; QUESTS.md › Georgie).
// Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten. Beide Oberflächen sind eigene kleine
// Pixel-Leinwände (Maus/Touch), aufgerufen aus einem fx-Schritt einer Szene: { fx: async (C, S) => STORY.stitch.sew(S) }.
// Ohne Oberfläche (Prüfläufe im vm) tun die Aufrufe nichts und liefern null; die Szene behandelt das wie „Tinka hat es gemacht“.
//
// DIE GARNWAND (Spielgestalter 10.12.2026: „Neue Dinge gibt es rückwirkend“): An der Rückwand der Maison Topdeck (town_north__1, zwischen
//   dem mittleren Kleiderständer und der Wanduhr) hängt seit jeher Tinkas Lochbrett mit Garnrollen, eine Reihe je Farbe, die grüne Reihe
//   die längste. Laufzeit-Sprite in Kartenpixeln (Tag- und Nachtfassung), Klick: Szene stitch_wall (Rowan sieht sie sich an).
//   yarn(s): die grüne Reihe aus der Nähe, sechs sehr ähnliche Grüntöne aus der Palette (YARNS) neben einem Stück von Embers Stoff.
//   Klick auf eine Rolle hält sie an den Stoff, „This one“ legt fest. Jede Rolle führt zum Ziel; die Wahl ändert nur die Reaktion
//   (Lab-Abstand zu Embers Grün: YARNS[i].d). Embers Grün selbst gibt es nicht (QUESTS.md: „Embers Grün gibt es nicht genau“); am
//   nächsten ist Bottle. Ergebnis: { id, name, d, best }.
// DIE STICHBAHN (sew(s)): ein Linienrätsel auf Embers Flügel. Je Abschnitt ein Raster aus Stichlöchern; der Faden geht vom
//   Anfangsknoten (links) zum Endknoten (rechts) durch JEDES Loch genau einmal, von Loch zu Nachbarloch (auch schräg), ohne sich selbst
//   zu kreuzen (zwei Schrägstiche über Kreuz sind verboten). Feste Nähte (die alte Naht des Herstellers, grau) MÜSSEN Teil des Wegs sein;
//   kommt der Faden an ein Ende, läuft er von selbst die Naht entlang. Flicken (Tinkas Karostoff) haben keine Löcher.
//   Vorher zeigt Tinka es einmal an einem Stoffrest (3 × 2, läuft von selbst ab). Dann drei Abschnitte: Spitze (4 × 3), Mitte (5 × 4,
//   ein Flicken, eine Naht), Ansatz (6 × 4, drei Flicken, zwei Nähte). Rowan zeichnet mit Schneiderkreide, Georgie näht nach.
//   Klick (oder Ziehen) auf ein Nachbarloch: Kreidestrich. Klick auf ein früheres Loch des Wegs: bis dorthin auftrennen (zählt als
//   „Auftrennen“); Ziehen zurück aufs vorletzte Loch trennt einen Stich auf. Drücken auf das Ende des Wegs setzt nur zum Weiterziehen an.
//   „Start the section again“: alles weg (zählt als Neuanfang). Nach drei Neuanfängen in einem Abschnitt bietet Tinka an,
//   ihn selbst zu machen („Let Tinka do this bit“). Das Rätsel scheitert nie. Ergebnis: { ok: true, unpick, restart, help, secs: [...],
//   grade: "clean"|"good"|"rough", mins }. mins = Zeit am Tisch (die Szene rechnet sie ab).
//   Lösungszahlen (Prüfung mit Rückverfolgung, LEVELS[i].n): Rest 4, Spitze 8, Mitte 9, Ansatz 6.
// Grafik/Ton (CLAUDE.md): Leinwand in Palettenfarben, Rasterzelle = Heldenpixel der Karte (wie 71-q-freddie-pages.js), Rahmen aus
// harten box-shadow-Ringen, keine weichen Übergänge, Blinken per Takt (steps). Klänge: Kreide (draw), Auftrennen (booster_strip),
// Neuanfang (discard), Unmögliches (ui_error), Nadelstich je Lochpaar beim Nachnähen (placement), Abschnitt fertig (heal),
// Rolle wählen (ui_click), an den Stoff halten (reveal), Wahl festlegen (pull_sparkle), Fehlklick (ui_error).
//
// SCHNITTSTELLE (STORY.stitch)
//   yarn(s) / sew(s)   im fx-Schritt: Promise mit dem Ergebnis (null = keine Oberfläche); danach auch in s.vars.stitch.yarn / .sew
//   last(s, k)         letztes Ergebnis ("yarn" | "sew") oder null
//   clear(k)           Schritt: letztes Ergebnis vergessen (vor dem Aufruf, damit „keine Oberfläche“ erkennbar bleibt)
//   YARNS, LEVELS      die Garne (id, name, hex, d) und die Abschnitte (w, h, s, e, patch, fixed); judge(L, path) prüft einen Weg rein
//   EMBER              Embers Grün (Hex), für Texte und Prüfungen
// SPIELSTAND (nur hier geschrieben): s.vars.stitch = { yarn, sew }; Flag stitch_wall_seen.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function (world, scene) {
  const SV = (s) => { s.vars = s.vars || {}; return s.vars.stitch || (s.vars.stitch = {}); };
  const peek = (s) => ((s && s.vars) || {}).stitch || {};
  const hasDOM = typeof document !== "undefined" && typeof window !== "undefined";
  const cur = (s) => s || (typeof S !== "undefined" ? S : null);

  // ═══════════════ Daten ═══════════════
  const EMBER = "#3b9159";
  // sechs Grüntöne der Palette, keiner genau Embers; d = Lab-Abstand zu Embers Grün (berechnet mit data/palette.json, CIE76)
  const YARNS = [
    { id: "bottle", name: "Bottle", hex: "#2ca058", d: 12.1 },
    { id: "mint", name: "Mint", hex: "#5bbd7e", d: 16.2 },
    { id: "ivy", name: "Ivy", hex: "#3a5a25", d: 25.8 },
    { id: "forest", name: "Forest", hex: "#167927", d: 17.9 },
    { id: "pine", name: "Pine", hex: "#29663f", d: 19.1 },
    { id: "olive", name: "Olive", hex: "#5b9438", d: 20.0 }
  ];
  // Abschnitte; s/e Anfangs-/Endknoten, patch: Flicken (keine Löcher), fixed: alte Nähte (Lochpaare)
  const LEVELS = [
    { id: "scrap", name: "Tinka's scrap", w: 3, h: 2, s: [0, 0], e: [2, 1], patch: [], fixed: [], n: 4,
      demo: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 0], [2, 1]] },
    { id: "tip", name: "The tip of the wing", w: 4, h: 3, s: [0, 1], e: [3, 1], patch: [], fixed: [], n: 8,
      sol: [[0, 1], [0, 0], [1, 0], [2, 0], [3, 0], [2, 1], [1, 1], [0, 2], [1, 2], [2, 2], [3, 2], [3, 1]] },
    { id: "mid", name: "The middle", w: 5, h: 4, s: [0, 1], e: [4, 0], patch: [[1, 1], [3, 3]], fixed: [[[2, 2], [3, 2]]], n: 9 },
    { id: "root", name: "Where it joins her", w: 6, h: 4, s: [0, 2], e: [5, 1], patch: [[1, 1], [4, 3], [3, 1]], fixed: [[[2, 0], [3, 0]], [[1, 2], [1, 3]]], n: 6 }
  ];
  const K = (x, y) => x + "," + y;
  const isPatch = (L, x, y) => (L.patch || []).some(p => p[0] === x && p[1] === y);
  const holes = (L) => { const o = []; for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (!isPatch(L, x, y)) o.push([x, y]); return o; };
  const ek = (a, b) => { const p = K(a[0], a[1]), q = K(b[0], b[1]); return p < q ? p + "|" + q : q + "|" + p; };
  const partner = (L, a) => { for (const f of (L.fixed || [])) { if (f[0][0] === a[0] && f[0][1] === a[1]) return f[1]; if (f[1][0] === a[0] && f[1][1] === a[1]) return f[0]; } return null; };
  // ein Schritt a → b erlaubt? (Nachbar, Loch, nicht besucht, keine Kreuzung, Nähte)
  function stepOk(L, path, b) {
    const a = path[path.length - 1];
    if (!a) return "none";
    const dx = b[0] - a[0], dy = b[1] - a[1];
    if (b[0] < 0 || b[1] < 0 || b[0] >= L.w || b[1] >= L.h || isPatch(L, b[0], b[1])) return "patch";
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== 1) return "far";
    if (path.some(p => p[0] === b[0] && p[1] === b[1])) return "seen";
    const done = new Set(); for (let i = 1; i < path.length; i++) done.add(ek(path[i - 1], path[i]));
    const pa = partner(L, a); if (pa && !done.has(ek(a, pa)) && !(pa[0] === b[0] && pa[1] === b[1])) return "seam";
    const pb = partner(L, b); if (pb && path.some(p => p[0] === pb[0] && p[1] === pb[1]) && !(pb[0] === a[0] && pb[1] === a[1])) return "seam";
    if (dx && dy && done.has(ek([b[0], a[1]], [a[0], b[1]]))) return "cross";
    if (a[0] === L.e[0] && a[1] === L.e[1]) return "end";
    return null;
  }
  // rein: Weg vollständig und richtig?
  function judge(L, path) {
    if (!path || !path.length || path[0][0] !== L.s[0] || path[0][1] !== L.s[1]) return false;
    for (let i = 1; i < path.length; i++) if (stepOk(L, path.slice(0, i), path[i])) return false;
    const last = path[path.length - 1];
    if (last[0] !== L.e[0] || last[1] !== L.e[1] || path.length !== holes(L).length) return false;
    const done = new Set(); for (let i = 1; i < path.length; i++) done.add(ek(path[i - 1], path[i]));
    return (L.fixed || []).every(f => done.has(ek(f[0], f[1])));
  }
  // eine Lösung suchen (für „Let Tinka do this bit“); klein genug für Rückverfolgung
  function solve(L) {
    if (L.sol) return L.sol;
    const N = holes(L).length, path = [L.s.slice()];
    const rec = () => {
      if (path.length === N) return judge(L, path);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue; const a = path[path.length - 1], b = [a[0] + dx, a[1] + dy];
        if (stepOk(L, path, b)) continue; path.push(b); if (rec()) return true; path.pop();
      }
      return false;
    };
    return rec() ? (L.sol = path.map(p => p.slice())) : null;
  }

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
    ink: "#1a1a2e", frame: "#12101f", paper: "#fff8e8", paperD: "#ebdcc1", K: "#08060c",
    felt: "#e0c085", feltD: "#a89370", wood: "#c7855b", woodD: "#6e4421", woodK: "#3a2412",
    peg: "#e0c085", pegD: "#a89370", hole: "#5a341a",
    g: "#3b9159", gD: "#29663f", gL: "#5bbd7e", belly: "#f7e0b5", bellyD: "#e0c085", stuff: "#f1e5fa", white: "#ffffff", mouth: "#710122",
    chalk: "#f1e5fa", chalkD: "#d6b3f9", bad: "#ef2929", sel: "#ff7d00", seam: "#7f7f7f", seamD: "#535353",
    tartan: "#c0141c", tartanD: "#5b0102", tartanK: "#12101f", knot: "#c0141c", cloth: "#89abdc", clothD: "#3866f0"
  };
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cellOf = (CW, CH) => {
    let cell = 3;
    try { const mc = document.querySelector("#mapRoot canvas"); if (mc && mc.width) cell = Math.round(mc.getBoundingClientRect().width / mc.width); } catch (e) {}
    return Math.max(2, Math.min(cell || 3, Math.floor((Math.max(innerWidth, 320) - 60) / CW), Math.floor((Math.max(innerHeight, 400) - 230) / CH) || 2));
  };
  const R = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  // Linie in ganzen Pixeln (Bresenham), optional gestrichelt
  const line = (g, x0, y0, x1, y1, col, dash) => {
    let dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, err = dx + dy, i = 0;
    for (;;) { if (!dash || (i++ % 3) !== 2) R(g, x0, y0, 1, 1, col); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
  };
  function frame(title, CW, CH, intro) {
    const o = document.getElementById("overlay"); if (!o) return null;
    const cell = cellOf(CW, CH);
    o.hidden = false;
    o.innerHTML = '<div style="max-width:min(96vw,' + Math.max(560, CW * cell + 40) + 'px);margin:0 auto"><h2>' + esc(title) + '</h2>'
      + (intro ? '<p style="margin:0 0 6px">' + intro + '</p>' : '') + '<div id="stCv"></div><p id="stInfo" style="min-height:2.6em;margin:6px 0"></p><p id="stBar"></p></div>';
    const c = document.createElement("canvas"); c.width = CW; c.height = CH; const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    c.style.cssText = "display:block;margin:0 auto;image-rendering:pixelated;cursor:pointer;touch-action:none;width:" + CW * cell + "px;height:" + CH * cell + "px;box-shadow:0 0 0 3px " + C.frame + ",0 0 0 6px " + C.woodD + ",0 0 0 9px " + C.frame;
    c.dataset.ppPx = "aus";
    document.getElementById("stCv").appendChild(c);
    const info = (t) => { const el = document.getElementById("stInfo"); if (el) el.innerHTML = t; };
    const bar = document.getElementById("stBar");
    const btn = (label, fn) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.style.marginRight = "6px"; b.onclick = fn; bar.appendChild(b); return b; };
    const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * CW, (e.clientY - r.top) / r.height * CH]; };
    const close = () => { o.hidden = true; o.innerHTML = ""; };
    return { o, c, g, cell, info, bar, btn, at, close };
  }

  // ═══════════════ Ember (grüner Plüschdrache, Seitenansicht, 40 × 34), prozedural in ganzen Pixeln ═══════════════
  // torn: Flügel am Ansatz abgerissen (hängt einen Pixel tiefer, Füllung sichtbar); sewn: Zahl genähter Abschnitte (0–3, Stiche in
  // der Garnfarbe von der Spitze zum Ansatz); hi: Abschnitt, der gerade dran ist (1 Spitze, 2 Mitte, 3 Ansatz), blinkt
  const EW = 40, EH = 34;
  const inE = (x, y, cx, cy, rx, ry) => ((x - cx) * (x - cx)) / (rx * rx) + ((y - cy) * (y - cy)) / (ry * ry) <= 1;
  const wingPart = (x, y) => inE(x, y, 33, 5, 3.2, 3.2) ? 1 : inE(x, y, 29, 8, 3.6, 3.4) ? 2 : (inE(x, y, 25, 12, 3.6, 3) && y <= 14) ? 3 : 0;
  function ember(g, ox, oy, o) {
    o = o || {};
    const cell = {};
    const put = (x, y, k) => { cell[K(x, y)] = k; };
    for (let y = 0; y < EH; y++) for (let x = 0; x < EW; x++) {
      if (inE(x, y, 20, 23, 11, 8.5)) put(x, y, "b");                                  // Körper
      if (inE(x, y, 11, 11, 7, 6.5)) put(x, y, "b");                                    // Kopf
      if (inE(x, y, 5, 13, 4.2, 3)) put(x, y, "b");                                     // Schnauze
      if ((x >= 12 && x <= 16 || x >= 23 && x <= 27) && y >= 29 && y <= 32) put(x, y, "b");   // Füße
      if (x >= 30 && x <= 38 && y >= 22 && y <= 30 && (y - 22) >= (x - 30) * 0.7 - 0.5 && (y - 22) <= (x - 30) * 1.1 + 2) put(x, y, "b");   // Schwanz
      if ((x === 21 || x === 25 || x === 29) && y === 14) put(x, y, "s");                // Rückenzacken
      if ((x >= 20 && x <= 22 || x >= 24 && x <= 26 || x >= 28 && x <= 30) && y === 15 && !cell[K(x, y)]) put(x, y, "s");
      if (inE(x, y, 17, 24, 5.5, 5.5)) put(x, y, "c");                                  // Bauch
    }
    // Flügel
    const drop = o.torn ? 1 : 0;
    for (let y = 0; y < EH; y++) for (let x = 0; x < EW; x++) { const p = wingPart(x, y - drop); if (p && !cell[K(x, y)]) put(x, y, "w" + p); }
    const filled = (x, y) => !!cell[K(x, y)];
    const col = (k, x, y) => {
      if (k === "c") return (x + y) % 5 === 0 ? C.bellyD : C.belly;
      if (k === "s") return C.gD;
      const edgeD = !filled(x, y + 1) || !filled(x + 1, y), edgeL = !filled(x, y - 1) || !filled(x - 1, y);
      if (k[0] === "w") { if (edgeD) return C.gD; if ((x - y) % 4 === 0) return C.gD; return edgeL ? C.gL : C.g; }
      return edgeD ? C.gD : edgeL ? C.gL : C.g;
    };
    for (const key in cell) { const [x, y] = key.split(",").map(Number); R(g, ox + x, oy + y, 1, 1, col(cell[key], x, y)); }
    // Umriss
    for (let y = -1; y <= EH; y++) for (let x = -1; x <= EW; x++) if (!filled(x, y) && (filled(x + 1, y) || filled(x - 1, y) || filled(x, y + 1) || filled(x, y - 1))) R(g, ox + x, oy + y, 1, 1, C.K);
    // Gesicht: Auge mit Glanzpunkt, Nasenloch, Mundstrich
    R(g, ox + 9, oy + 8, 2, 3, C.K); R(g, ox + 9, oy + 8, 1, 1, C.white); R(g, ox + 2, oy + 12, 1, 1, C.K); line(g, ox + 3, oy + 15, ox + 7, oy + 15, C.mouth);
    // Riss: Füllung am Flügelansatz
    if (o.torn) { for (const [x, y] of [[22, 14], [23, 15], [24, 14], [25, 15], [26, 14], [27, 13], [28, 14]]) if (!(o.sewn >= 3)) R(g, ox + x, oy + y, 1, 1, C.stuff); }
    // Stiche je fertigem Abschnitt (Spitze → Ansatz)
    const STI = { 1: [[31, 5], [33, 4], [35, 5]], 2: [[27, 8], [29, 7], [31, 8]], 3: [[22, 13], [24, 12], [26, 13], [28, 12]] };
    for (let p = 1; p <= (o.sewn || 0); p++) for (const [x, y] of STI[p]) { R(g, ox + x, oy + y + drop, 1, 1, o.thread || C.gD); R(g, ox + x, oy + y + drop + 1, 1, 1, C.K); }
    if (o.hi && o.blink) for (const key in cell) { if (cell[key] !== "w" + o.hi) continue; const [x, y] = key.split(",").map(Number); if ((x + y) % 2 === 0) R(g, ox + x, oy + y, 1, 1, C.sel); }
  }

  // ═══════════════ Garnrolle (10 × 14) ═══════════════
  function spool(g, x, y, hex, sel) {
    R(g, x, y, 10, 2, C.woodD); R(g, x + 1, y, 8, 1, C.wood); R(g, x, y + 12, 10, 2, C.woodD); R(g, x + 1, y + 13, 8, 1, C.woodK);
    R(g, x + 1, y + 2, 8, 10, hex);
    for (let i = 1; i < 10; i += 3) R(g, x + 1 + (i % 7), y + 2 + i, 2, 1, C.K);                     // Fadenlagen (Schattenstriche)
    R(g, x + 8, y + 2, 1, 10, C.K);
    if (sel) { R(g, x - 2, y - 2, 14, 1, C.sel); R(g, x - 2, y + 15, 14, 1, C.sel); R(g, x - 2, y - 2, 1, 18, C.sel); R(g, x + 11, y - 2, 1, 18, C.sel); }
  }

  // ═══════════════ Oberfläche 1: die grüne Reihe ═══════════════
  function yarn(s) {
    if (!hasDOM) return Promise.resolve(null);
    return new Promise((resolve) => {
      const CW = 120, CH = 64;
      const F = frame("Tinka's yarn wall: the green row", CW, CH,
        "Six of the fourteen greens come anywhere near hers, and not one of them is exactly hers. Click a spool to hold it against Ember's wing. Then say which.");
      if (!F) return resolve(null);
      const st = { pick: null, held: null, blink: 0 };
      const X0 = 6, Y0 = 10, GAP = 13;
      const draw = () => {
        const g = F.g;
        R(g, 0, 0, CW, CH, C.peg);
        for (let y = 3; y < CH; y += 5) for (let x = 3; x < 78; x += 5) R(g, x, y, 1, 1, C.pegD);      // Lochbrett
        R(g, 78, 0, CW - 78, CH, C.paperD); R(g, 78, 0, 1, CH, C.K);                                    // Tisch mit Ember
        YARNS.forEach((y, i) => { const x = X0 + i * GAP; R(g, x + 4, Y0 - 4, 2, 4, C.woodK); spool(g, x, Y0, y.hex, st.pick === y.id && st.blink % 2 === 0); });
        // Ember (nur der Flügel zählt hier, er liegt auf dem Tisch)
        ember(g, 79, 28, { torn: true });
        // Stoffprobe: Embers Flügel aus der Nähe, daneben der gehaltene Faden
        R(g, 6, 34, 70, 26, C.K); R(g, 7, 35, 68, 24, C.paper);
        for (let y = 37; y < 57; y++) for (let x = 9; x < 39; x++) R(g, x, y, 1, 1, (x + y) % 6 === 0 ? C.gD : EMBER);
        if (st.held) { const h = YARNS.find(y => y.id === st.held); for (let y = 37; y < 57; y++) { R(g, 42, y, 3, 1, h.hex); if (y % 3 === 0) R(g, 42 + (y % 2), y, 1, 1, C.K); }
          line(g, 45, 40, 72, 52, h.hex); line(g, 45, 41, 72, 53, h.hex); }
      };
      const tell = () => {
        if (!st.pick) return F.info("Nothing held up yet.");
        const y = YARNS.find(v => v.id === st.pick);
        F.info("Holding <b>" + esc(y.name) + "</b> against the wing.");
      };
      F.c.onpointerdown = (e) => {
        const [x, y] = F.at(e);
        const i = Math.floor((x - X0 + 1) / GAP);
        if (y >= Y0 - 4 && y <= Y0 + 15 && i >= 0 && i < YARNS.length && x >= X0 + i * GAP - 1 && x <= X0 + i * GAP + 11) {
          st.pick = YARNS[i].id; st.held = st.pick; snd("ui_click", 0.25, 1.2); snd("reveal", 0.2, 1.6, 90); draw(); tell(); return;
        }
        snd("ui_error", 0.15);
      };
      const timer = setInterval(() => { if (!st.pick) return; st.blink++; draw(); }, 400);
      const end = (r) => { clearInterval(timer); F.close(); if (r) SV(cur(s)).yarn = r; resolve(r); };
      F.btn("This one", () => {
        if (!st.pick) { snd("ui_error", 0.25); F.info("Hold one up first."); return; }
        const y = YARNS.find(v => v.id === st.pick), best = Math.min(...YARNS.map(v => v.d));
        snd("pull_sparkle", 0.3); end({ id: y.id, name: y.name, d: y.d, best: y.d === best });
      });
      draw(); tell();
      window.__ppYarn = { pick: (id) => { st.pick = id; st.held = id; draw(); tell(); }, state: () => JSON.parse(JSON.stringify(st)), ids: YARNS.map(y => y.id) };
    });
  }

  // ═══════════════ Oberfläche 2: die Stichbahn ═══════════════
  const PX0 = 50, PY0 = 12, SP = 10;                     // Lochraster: Ursprung und Abstand in Leinwandpixeln
  function sew(s) {
    if (!hasDOM) return Promise.resolve(null);
    return new Promise((resolve) => {
      const CW = 120, CH = 64;
      const F = frame("The stitch path", CW, CH,
        "One thread, from the red knot to the green one, through every hole once. Next hole along, or across a corner. It may not cross itself. Gray seams are already sewn: the thread runs along them. Checked patches have no holes; go round. To unpick, click a hole further back on the line, or drag back along it.");
      if (!F) return resolve(null);
      const thread = (peek(cur(s)).yarn || {}).id ? YARNS.find(y => y.id === peek(cur(s)).yarn.id).hex : EMBER;
      const st = { lv: 0, path: [], unpick: 0, restart: 0, help: 0, secs: [], sec: { unpick: 0, restart: 0, help: false }, blink: 0, anim: null, demo: 0, msg: "", over: null };
      const L = () => LEVELS[st.lv];
      const pt = (p) => [PX0 + p[0] * SP, PY0 + p[1] * SP];
      const draw = () => {
        const g = F.g, Lv = L();
        R(g, 0, 0, CW, CH, C.felt);
        for (let y = 1; y < CH; y += 4) for (let x = (y % 8 === 1 ? 1 : 3); x < CW; x += 4) R(g, x, y, 1, 1, C.feltD);   // Filz des Arbeitstischs
        // links Ember mit dem Abschnitt, der dran ist
        ember(g, 2, 26, { torn: true, sewn: Math.max(0, st.lv - 1), thread, hi: st.lv >= 1 ? st.lv : 0, blink: st.blink % 2 === 0 });
        // Stoffstück (Ausschnitt des Flügels oder Tinkas Rest)
        const w = (Lv.w - 1) * SP + 12, h = (Lv.h - 1) * SP + 12, x0 = PX0 - 6, y0 = PY0 - 6;
        R(g, x0 - 1, y0 - 1, w + 2, h + 2, C.K);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) R(g, x0 + x, y0 + y, 1, 1, st.lv === 0 ? ((x + y) % 7 === 0 ? C.clothD : C.cloth) : ((x - y) % 6 === 0 ? C.gD : C.g));
        // Flicken (Karostoff), feste Nähte
        for (const [px, py] of Lv.patch) { const [cx, cy] = pt([px, py]); for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) R(g, cx + x, cy + y, 1, 1, (Math.abs(x) === 4 || Math.abs(y) === 4) ? C.tartanK : ((x + 4) >> 1) % 2 ^ ((y + 4) >> 1) % 2 ? C.tartan : C.tartanD); }
        for (const [a, b] of Lv.fixed) { const [ax, ay] = pt(a), [bx, by] = pt(b); line(g, ax, ay, bx, by, C.seam); line(g, ax + (ay === by ? 0 : 1), ay + (ay === by ? 1 : 0), bx + (ay === by ? 0 : 1), by + (ay === by ? 1 : 0), C.seamD); }
        // Weg: Kreide (gestrichelt) bzw. genähter Faden (im Ablauf der Animation)
        const sewnTo = st.anim ? st.anim.k : 0;
        for (let i = 1; i < st.path.length; i++) { const [ax, ay] = pt(st.path[i - 1]), [bx, by] = pt(st.path[i]);
          if (i <= sewnTo) { line(g, ax, ay, bx, by, thread); line(g, ax, ay + 1, bx, by + 1, C.K); } else line(g, ax, ay, bx, by, C.chalk, true); }
        // Löcher, Knoten
        for (const [hx, hy] of holes(Lv)) { const [x, y] = pt([hx, hy]); const on = st.path.some(p => p[0] === hx && p[1] === hy);
          R(g, x - 1, y - 1, 2, 2, on ? C.chalk : C.K); if (!on) R(g, x - 1, y - 1, 1, 1, C.hole); }
        const knot = (p, col) => { const [x, y] = pt(p); R(g, x - 3, y - 3, 6, 6, C.K); R(g, x - 2, y - 2, 4, 4, C.chalk); R(g, x - 1, y - 1, 2, 2, col); };
        knot(Lv.s, C.knot); knot(Lv.e, thread);
        // Ende des Wegs blinkt; Fehlversuch kurz rot
        const last = st.path[st.path.length - 1];
        if (last && !st.anim && st.blink % 2 === 0) { const [x, y] = pt(last); R(g, x - 3, y - 3, 6, 1, C.sel); R(g, x - 3, y + 2, 6, 1, C.sel); R(g, x - 3, y - 3, 1, 6, C.sel); R(g, x + 2, y - 3, 1, 6, C.sel); }
        if (st.over) { const [x, y] = pt(st.over); R(g, x - 2, y - 2, 4, 1, C.bad); R(g, x - 2, y + 1, 4, 1, C.bad); }
      };
      const WHY = {
        far: "One hole at a time: the next one along, or across a corner.", seen: "The thread's already been through that hole.",
        patch: "That's Tinka's patch. No holes in it; the thread goes round.", cross: "That would cross the thread over itself. Tinka winces.",
        seam: "That hole's on the old gray seam. The thread has to run along the seam, not cut across it.", end: "The green knot is the end. Unpick back if there are holes left over."
      };
      const tell = (extra) => {
        const Lv = L(), left = holes(Lv).length - st.path.length;
        F.info((st.lv === 0 ? "<b>Tinka shows you once.</b> " : "<b>" + esc(Lv.name) + "</b> (" + st.lv + " of 3). ")
          + (extra || (st.lv === 0 ? "Watch the corner." : left > 0 ? left + " hole" + (left === 1 ? "" : "s") + " to go." : "")));
      };
      // Naht entlang von selbst
      const follow = () => { for (let g = 0; g < 4; g++) { const Lv = L(), a = st.path[st.path.length - 1], pa = partner(Lv, a); if (!pa || st.path.some(p => p[0] === pa[0] && p[1] === pa[1])) return; st.path.push(pa.slice()); } };
      const finishSec = () => {
        st.secs.push(st.sec); st.sec = { unpick: 0, restart: 0, help: false };
        st.anim = { k: 0 }; let n = 0;
        const run = setInterval(() => {                         // Georgie näht nach: ein Stich je Takt (≈ 7 Bilder/s, ganzzahlig)
          if (!st.anim) { clearInterval(run); return; }
          st.anim.k++; n++; snd("placement", 0.18, 1.5 + (n % 3) * 0.1); draw();
          if (st.anim.k >= st.path.length - 1) { clearInterval(run); setTimeout(() => {
            snd("heal", 0.3); st.anim = null; st.lv++; st.path = st.lv < LEVELS.length ? [L().s.slice()] : st.path; refreshBtns();
            if (st.lv >= LEVELS.length) return done();
            tell(st.lv === 1 ? "Your turn. Chalk first; Georgie sews after you." : "Done. Next bit."); draw(); }, 400); }
        }, 140);
      };
      const tryStep = (b) => {
        if (st.anim || st.lv === 0) return;
        const Lv = L(), i = st.path.findIndex(p => p[0] === b[0] && p[1] === b[1]);
        if (i >= 0) {                                              // zurück auf den Weg: bis dorthin auftrennen
          if (i === st.path.length - 1 && i > 0) { st.path.pop(); }
          else if (i < st.path.length - 1) st.path.length = i + 1;
          else return;
          // eine angefangene Naht nicht halb stehen lassen: endet der Weg auf einem Nahtende, dessen anderes Ende fehlt, auch das weg
          while (st.path.length > 1) { const a = st.path[st.path.length - 1], pa = partner(Lv, a);
            if (pa && !st.path.some(p => p[0] === pa[0] && p[1] === pa[1])) { st.path.pop(); continue; } break; }
          st.unpick++; st.sec.unpick++; snd("booster_strip", 0.22, 1.4); draw(); tell("Unpicked."); return;
        }
        const why = stepOk(Lv, st.path, b);
        if (why) { st.over = b; snd("ui_error", 0.2); draw(); tell(WHY[why] || ""); setTimeout(() => { st.over = null; draw(); }, 300); return; }
        st.path.push(b.slice()); follow(); snd("draw", 0.2, 1.3 + (st.path.length % 4) * 0.08);
        if (judge(Lv, st.path)) { draw(); tell("That's every hole."); return finishSec(); }
        draw(); tell();
      };
      const hole = (e) => { const [x, y] = F.at(e); const hx = Math.round((x - PX0) / SP), hy = Math.round((y - PY0) / SP);
        if (Math.hypot(x - (PX0 + hx * SP), y - (PY0 + hy * SP)) > 4.5) return null; if (hx < 0 || hy < 0 || hx >= L().w || hy >= L().h) return null; return [hx, hy]; };
      let dragging = false, lastHover = null;
      // Drücken auf das blinkende Ende des Wegs setzt nur an (zum Weiterziehen), trennt nichts auf; Ziehen zurück auf das vorletzte
      // Loch trennt einen Stich auf (wie man eine Linie zurückzieht)
      const isEnd = (b) => { const a = st.path[st.path.length - 1]; return !!a && a[0] === b[0] && a[1] === b[1]; };
      F.c.onpointerdown = (e) => { const b = hole(e); if (!b) return; dragging = true; lastHover = K(b[0], b[1]); if (isEnd(b)) return; tryStep(b); };
      F.c.onpointermove = (e) => { if (!dragging) return; const b = hole(e); if (!b || K(b[0], b[1]) === lastHover) return; lastHover = K(b[0], b[1]);
        const a = st.path[st.path.length - 1], pr = st.path[st.path.length - 2];
        if (pr && pr[0] === b[0] && pr[1] === b[1]) { tryStep(b); return; }
        if (a && Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) === 1 && !st.path.some(p => p[0] === b[0] && p[1] === b[1])) tryStep(b); };
      const up = () => { dragging = false; lastHover = null; };
      F.c.onpointerup = up; F.c.onpointerleave = up;
      const timer = setInterval(() => { st.blink++; if (!st.anim) draw(); }, 400);
      let bAgain = null, bTinka = null;
      const refreshBtns = () => {
        if (bAgain) bAgain.style.display = st.lv >= 1 && st.lv < LEVELS.length ? "" : "none";
        if (bTinka) bTinka.style.display = st.lv >= 1 && st.lv < LEVELS.length && st.sec.restart >= 3 ? "" : "none";
      };
      bAgain = F.btn("Start the section again", () => {
        if (st.anim || st.lv === 0) return; if (st.path.length <= 1) { snd("ui_error", 0.2); tell("Nothing chalked yet."); return; }
        st.path = [L().s.slice()]; st.restart++; st.sec.restart++; snd("discard", 0.3); refreshBtns(); draw();
        tell(st.sec.restart >= 3 ? "Tinka leans over. \"I can do this bit, if you want. No shame.\"" : "Clean cloth. Again.");
      });
      bTinka = F.btn("Let Tinka do this bit", () => {
        if (st.anim || st.lv === 0) return; const sol = solve(L()); if (!sol) return;
        st.path = sol.map(p => p.slice()); st.help++; st.sec.help = true; snd("ui_click", 0.3); draw(); tell("Tinka chalks it in one go, without looking, chewing."); finishSec();
      });
      refreshBtns();
      const done = () => {
        clearInterval(timer);
        const pen = st.restart * 2 + st.unpick, grade = st.help ? "rough" : pen <= 3 ? "clean" : st.restart <= 3 ? "good" : "rough";
        const mins = Math.min(75, 25 + st.restart * 4 + Math.round(st.unpick / 2) + st.help * 3);
        const r = { ok: true, unpick: st.unpick, restart: st.restart, help: st.help, secs: st.secs.slice(1), grade, mins };
        setTimeout(() => { F.close(); SV(cur(s)).sew = r; resolve(r); }, 500);
      };
      // Tinkas Vorführung am Stoffrest: läuft von selbst ab
      st.path = [L().s.slice()]; tell(); draw();
      const demo = setInterval(() => {
        const D = LEVELS[0].demo; if (st.lv !== 0) { clearInterval(demo); return; }
        if (st.path.length < D.length) { st.path.push(D[st.path.length].slice()); snd("draw", 0.18, 1.2); draw();
          if (st.path.length === 3) tell("\"See? Across the corner is fine. Across the thread is not.\""); return; }
        clearInterval(demo); tell("\"Every hole, once. Knot to knot.\""); setTimeout(() => finishSec(), 500);
      }, 450);
      draw();
      window.__ppStitch = {
        tap: (x, y) => tryStep([x, y]), level: () => st.lv, path: () => st.path.map(p => p.slice()), again: () => bAgain && bAgain.onclick(),
        tinka: () => bTinka && bTinka.onclick(), state: () => JSON.parse(JSON.stringify(Object.assign({}, st, { anim: !!st.anim }))),
        hole: (x, y) => { const r = F.c.getBoundingClientRect(); return [r.left + (PX0 + x * SP + 0.5) / CW * r.width, r.top + (PY0 + y * SP + 0.5) / CH * r.height]; },
        solution: (i) => (solve(LEVELS[i]) || []).map(p => p.slice())
      };
    });
  }

  STORY.stitch = {
    yarn, sew, judge, YARNS, LEVELS, EMBER,
    last: (s, k) => (peek(s)[k]) || null,
    clear: (k) => ({ run: (s) => { const v = peek(s); if (v[k]) v[k] = null; }, _h: ["stitch_clear", k] })
  };

  // ═══════════════ Die Garnwand ansehen (Klick auf das Sprite) ═══════════════
  const N = (t, o) => Object.assign({ text: t }, o || {});
  scene("stitch_wall", {
    background: "boutique",
    steps: [
      N("On the back wall, just left of the middle clothes rack, a square of pegboard is hung with spools of thread: one row to a color, the fat wooden spools of somebody who sews every day and won't run out on a Sunday."),
      N("The green row is the longest. Fourteen spools, and from more than a step away most of them are the same green. From closer they aren't. One is bluer, one is yellower, one has given up and gone gray."),
      { when: (s) => !((s.flags || {}).stitch_wall_seen), think: "Who needs fourteen greens? Somebody does. That's why they're here." },
      { flag: "stitch_wall_seen" }
    ]
  });

  // ═══════════════ Das Lochbrett auf der Karte (nur im Browser) ═══════════════
  if (!hasDOM) return;
  const HOUSE = "Maison Topdeck", PX = 72, FOOT = 88, W = 16, H = 20;   // Rückwand links neben dem mittleren Kleiderständer, zwischen erstem Ständer und Pflanzenbord (Kartenrunde 8: Wanduhr weg, Bücherregal rechts vom Ständer)
  const DAY = { k: "#12101f", b: "#e0c085", B: "#a89370", w: "#6e4421", r: "#c0141c", o: "#ff7d00", y: "#ffdd00", u: "#3866f0", m: "#c80480", g1: "#3a5a25", g2: "#2ca058", g3: "#5bbd7e", g4: "#167927", h: "#5a341a" };
  const NIGHT = { k: "#08060c", b: "#3e3e51", B: "#282834", w: "#1a1a2e", r: "#5b0102", o: "#5b0102", y: "#3e3e51", u: "#14285a", m: "#2e0a51", g1: "#1a4128", g2: "#1a4128", g3: "#2f4e1d", g4: "#18300a", h: "#08060c" };
  const paint = (c, night) => {
    const g = c.getContext("2d"), P = night ? NIGHT : DAY, f = (x, y, w, h, k) => { g.fillStyle = P[k]; g.fillRect(x, y, w, h); };
    g.clearRect(0, 0, W, H);
    f(0, 0, W, H, "k"); f(1, 1, W - 2, H - 2, "b"); f(W - 2, 1, 1, H - 2, "B"); f(1, H - 2, W - 2, 1, "B");
    for (let y = 2; y < H - 2; y += 2) for (let x = 2; x < W - 2; x += 2) f(x, y, 1, 1, "h");
    // Reihen: rot, orange, gelb, blau, magenta (kurz), grün (lang, vier Töne)
    const row = (y, ks) => ks.forEach((k, i) => { f(2 + i * 2, y, 1, 2, k); f(2 + i * 2, y + 2, 1, 1, "w"); });
    row(2, ["r", "r", "o", "o", "y"]); row(6, ["u", "u", "m", "m", "y", "o"]);
    row(10, ["g1", "g2", "g3", "g4", "g1", "g2"]); row(14, ["g3", "g4", "g1", "g2", "g3", "g4"]);
  };
  const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; c.setAttribute("data-pp-px", "aus"); return c; };
  let MAP = null;
  (window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
    if (!D || !D.maps || !D.names || !D.ometa || D.__stitchWall) return D;
    for (const [id, m] of Object.entries(D.maps)) if (m && m.inside && m.name === HOUSE) MAP = id;
    const m = MAP && D.maps[MAP]; if (!m || !Array.isArray(m.objs)) return D; D.__stitchWall = true;
    const day = mk(), night = mk(); paint(day, false); paint(night, true);
    const i = D.names.length; D.names.push("stitch_wall");
    D.ometa.push([0, 0, W, H, 0, 0, 1, 0, W >> 1, null, null, day]);   // Wandobjekt wie i_hang_* (keine Fußzellen)
    if (D.ometaP && D.ometaP[4]) D.ometaP[4][i] = [0, 0, W, H, 0, 0, 1, 0, W >> 1, null, null, night];
    m.objs.push([i, PX, FOOT]);
    return D;
  });
  (window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
    if (!MAP || !cur(null)) return [];
    return [{ id: "boutique:stitch_wall", label: "Tinka's yarn wall", map: MAP, tx: PX >> 4, ty: FOOT >> 4, px: PX, wpx: W + 2, hpx: H + 2, lid: "boutique",
      action: { id: "stitch_wall", scene: "stitch_wall" } }];
  });
})(defineWorld, defineScene);
</script>
