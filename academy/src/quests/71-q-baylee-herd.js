<script>/* 71-q-baylee-herd.js */
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Tuttles Hof im Sturm und das Kalb (Quest „Before the Storm“, 71-q-baylee.js; QUESTS.md › Baylee, [NEU]).
// Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“): Auf Mulligan Fields gibt es von Tag 1 an Hatties Hühner mit Stall
// am Farmhaus, das Kälbchen Lyta in seinem Pferch vor der Scheune, den Entwässerungsgraben am Ostrand des Hofs mit Bohlensteg und
// am Turm der Mühle ein Fenster mit Ansels Läden. Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur STORY.herd.
//
// WAS HIER LEBT
//   · Sprites auf der Außenkarte „fields“ (Pixelart in Kartenpixeln = Heldenpixeln, Palettenfarben, Tag-/Dämmerungs-/Nachtfassung
//     wie 71-q-ashton-garden.js): Graben (Spalte 36, Zeilen 22–30 südlich des Hofwegs, der in
//     Zeilen 18–21 über einen Durchlass führt; Steg in Zeile 26; gesperrt bis auf den Steg), Pferch (Kacheln
//     29–31 × 20–21, gesperrt) mit Lyta, Hühnerstall (18–19 × 21–22, gesperrt) mit vier Hühnern (tagsüber draußen, 06–19 Uhr),
//     Mühlenfenster mit zwei Läden (offen und eingehakt; im Sturm schlagen sie, festgebunden mit Strick, abgerissen hängt einer),
//     Heu auf der Wiese östlich des Grabens (37–46 × 27–33: Schwaden, Haufen, Stoppeln; nur wenn eine Szene es setzt), ein
//     abgebrochener Ast am Westrand (Weg nach Honey Hollow), Flutwasser auf der Wiese, im Treiben ein umgewehtes Gatter vor der
//     Scheune. Auf „honey_hollow“: zwei umgestürzte Strohkörbe, wenn Eddas Stöcke im Sturm nicht beschwert waren.
//   · Sperren zur Laufzeit (nur Kartenrechtecke der aktuellen Karte, CMAP.A.rects): Ast (fields Westrand, Zeilen 23–30, und in der
//     Sturmnacht auch der Ostrand von honey_hollow: hinüber nur über die Stelle SPOT.edge der Quest), Flut (Wiese).
//   · Das Treiben (Logik-Puzzle, Zwischenszene auf der Karte): STORY.herd.play. Regeln, Kachel für Kachel, nach jedem Schritt Rowans:
//       1. Lyta rührt sich nur, wenn Rowan höchstens zwei Kacheln weit weg ist (Manhattan-Abstand).
//       2. Bei Abstand 2 geht sie eine Kachel, so weit weg von Rowan wie möglich; bei Gleichstand zur Scheunentür hin (Maya ist
//          drinnen). Ins Wasser und neben Baylee (drei Kacheln breit, er hält die Arme aus) geht sie nicht.
//       3. Kommt Rowan auf eine Kachel heran (zu direkt), bricht sie aus: sie rennt geradeaus von ihm weg, bis etwas sie aufhält.
//       4. Wird sie von Süden genau auf das dunkle Tor getrieben, scheut sie und rennt mit dem Wind (West) nach Osten.
//       5. Ins Tor geht sie nur längs der Scheunenwand (von der Seite); in der Tür steht Hattie mit der Laterne (Rowan kann nicht hinein)
//          und tritt zur Seite, wenn Lyta kommt. Rennt sie in den Graben, holt Baylee sie heraus; läuft sie aus
//          dem Hof, trottet sie nach einer Weile zurück. Nach drei solchen Fällen oder 60 Schritten trägt Baylee sie selbst hinein,
//          und er war schon im Graben, bevor Rowan da war (kein hartes Scheitern).
//       Gatter (Baylee steht, wohin Rowan ihn schickt): "well" (Lücke beim Blumenkübel, 22/17; bis Kartenrunde 8 ein Brunnen), "cart" (Lücke beim Karren, 34/17; fängt
//       das Scheuen vor dem Tor ab), "bridge" (Bohlensteg, 35/26). Wachsende Sperren im Treiben: ab Schritt 14 läuft der Graben über
//       (Steg unter Wasser, Spalte 35 von Zeile 22 bis 28 wird Graben), ab Schritt 24 liegt ein umgewehtes Gatter vor der Scheune
//       (25–27/18). Lösbar mit jedem Gatter (kürzester Weg 20 Schritte, im Bogen); geradeaus von Süden geht es nur mit "cart".
//   · Ton (CLAUDE.md, Ton-Regel): Ast (heavy_impact + weather_thunder), Flut/Überlaufen (elem_water, tief), Pferch und Gatter
//     (pull_crack + placement), schlagende Läden (placement, nur in Hörweite auf der Karte, höchstens alle 0,9 s), im Treiben: Schritte
//     von Rowan, Lyta (auch im Galopp), Hattie und Baylee spielt die Engine in cutWalk (kein zweiter Ton darüber), Ausbrechen (elem_wind),
//     Graben (elem_water), Tor zu (heavy_impact, tief), Anstoßen an Wand/Wasser/Kalb (ui_error, leise).
//     Bewusst stumm: picken­de Hühner, Lytas Schwanz und das stehende Flutwasser (kleine Leerlauf-Bewegungen ohne Ortswechsel).
//
// SCHNITTSTELLE (STORY.herd)
//   SPOT.<k>                   { map, tx, ty, lid } der Stellen: hay, shutters, hens, trough, hives, pen, barn, edge/edgeF (Ast, beide
//                              Seiten), kitchen (Hatties Küchentür)
//   GATES                      [{ id, label, at }] die drei Plätze für Baylee im Treiben
//   NIGHT(on)                  Schritt: Sturmnacht heute an/aus (Hühner draußen, Läden schlagen, Lyta unruhig)
//   DO(k)                      Schritt: Aufgabe erledigt (hay | shutters | hens | trough | hives)
//   FALL(k, quiet)             Schritt: Sperre tritt ein, mit Ton (branch | flood | fence); quiet: ohne Ton (Rowan war nicht da)
//   HAY(n)                     Schritt: Heu auf der Wiese (0 nichts · 1 Schwaden · 2 Haufen · 3 letzte Fuhre · 4 Stoppeln)
//   LYTA(w)                    Schritt: Lyta "pen" | "out" | "barn"
//   AFTER()                    Schritt: Morgen danach (Folgen auf der Karte: abgerissener Laden, umgestürzte Körbe, zwei Hühner
//                              fehlen drei Tage, Ast liegt bis zum Mittag, Pferch ab morgen geflickt)
//   night(s) · done(s, k) · fell(s, k) · hay(s) · lyta(s) · missing(s) (fehlende Hühner) · result(s) (letztes Treiben:
//                              { won, ditch, out, moves, late, gate }) · since(s) (Tage seit dem Morgen danach, -1 davor; Begrüßungen
//                              von Ansel und Edda in den fünf Tagen danach, 96-food.js/96-outer.js, OPEN O-174)
//   play(CUT, s, { gate })     im fx-Schritt: das Treiben; Promise mit dem Ergebnis (auch in result). Steuerung: Pfeiltasten/WASD,
//                              die Pfeile im Kasten unten oder Tippen/Klicken auf die Karte (ein Feld in Richtung des Tippens)
//   setGate(s, id)             Schritt-Hilfe: Gatter vormerken (vars.hd.gate)
// SPIELSTAND (nur hier geschrieben): s.vars.hd = { night, done, fell, hay, lyta, after, gate, res }.
// ═════════════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const peek = (s) => { s = cur(s); return (s && s.vars && s.vars.hd) || {}; };
const HD = (s) => { s.vars = s.vars || {}; return s.vars.hd || (s.vars.hd = {}); };
const T = 16;
const SPOT = {
  hay: { map: "fields", tx: 41, ty: 29, lid: "w_windmill" },
  shutters: { map: "fields", tx: 51, ty: 21, lid: "w_windmill" },
  hens: { map: "fields", tx: 20, ty: 22, lid: "w_windmill" },
  trough: { map: "fields", tx: 25, ty: 23, lid: "w_windmill" },
  hives: { map: "honey_hollow", tx: 46, ty: 21, lid: "w_beekeeper" },
  pen: { map: "fields", tx: 30, ty: 22, lid: "w_windmill" },
  barn: { map: "fields", tx: 28, ty: 18, lid: "w_windmill" },
  edge: { map: "honey_hollow", tx: 66, ty: 27, lid: "w_beekeeper" },     // der Ast, von Honey Hollow aus
  edgeF: { map: "fields", tx: 4, ty: 27, lid: "w_windmill" },           // der Ast, vom Hof aus
  kitchen: { map: "fields", tx: 17, ty: 19, lid: "w_windmill" }         // Hatties Küchentür (Farmhaus, Tür 16/18)
};
const GATES = [
  { id: "well", label: "the gap by the flower tub", at: [22, 17] },
  { id: "cart", label: "the gap by the cart", at: [34, 17] },
  { id: "bridge", label: "the plank bridge", at: [35, 26] }
];
const DOOR = [28, 17], C0 = [30, 23], R0 = [23, 25], REG = { x0: 21, x1: 35, y0: 17, y1: 28 };
const PEN = [[29, 20], [30, 20], [31, 20], [29, 21], [30, 21], [31, 21]], COOP = [[18, 21], [19, 21], [18, 22], [19, 22]];
const MAX_MOVES = 60, MAX_FALLS = 3, FLOOD_AT = 14, HURDLE_AT = 24;

// ═══════════════ Zustand ═══════════════
const isNight = (s) => { s = cur(s); const v = peek(s); return !!s && v.night === s.day; };
const done = (s, k) => !!(peek(s).done || {})[k];
const fell = (s, k) => { s = cur(s); const v = peek(s); return !!s && v.night === s.day && !!(v.fell || {})[k]; };
const after = (s) => { s = cur(s); const v = peek(s); return s && v.after ? s.day - v.after : -1; };   // Tage seit dem Morgen danach
const lyta = (s) => { s = cur(s); const v = peek(s); if (!s) return "pen"; if (v.lyta && v.lyta !== "pen" && (v.night === s.day || after(s) === 0)) return v.lyta; return "pen"; };
const missing = (s) => { const a = after(s), v = peek(s); return a >= 0 && a < 3 && v.lost ? 2 : 0; };
const STEP = (fn, h) => ({ run: (s) => { try { fn(s, HD(s)); } catch (e) {} }, _h: ["herd"].concat(h || []) });

// ═══════════════ Ton ═══════════════
const SND = (typeof location !== "undefined" && location.pathname.indexOf("/academy") >= 0) ? "/sounds/" : "sounds/";
function snd(name, vol, rate, delay) {
  try {
    if (typeof audioOn !== "undefined" && (!audioOn || !audioUnlocked)) return;
    const go = () => { try { const a = new Audio(SND + name + ".ogg"); a.volume = Math.max(0, Math.min(1, vol == null ? 0.4 : vol)); a.playbackRate = rate || 1; a.preservesPitch = false; const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} };
    if (delay) setTimeout(go, delay); else go();
  } catch (e) {}
}
const FALL_SND = {
  branch: () => { snd("weather_thunder", 0.55, 0.9); snd("heavy_impact", 0.5, 0.7, 380); snd("pull_crack", 0.35, 0.8, 120); },
  flood: () => { snd("elem_water", 0.5, 0.6); snd("elem_water", 0.3, 0.5, 520); },
  fence: () => { snd("pull_crack", 0.5, 0.9); snd("placement", 0.45, 0.7, 260); snd("weather_thunder", 0.3, 1, 600); }
};

STORY.herd = {
  SPOT, GATES,
  NIGHT: (on) => STEP((s, v) => { v.night = on ? s.day : 0; if (on) { v.done = {}; v.fell = {}; v.lyta = "pen"; v.res = null; } }, ["night", on ? 1 : 0]),
  DO: (k) => STEP((s, v) => { (v.done = v.done || {})[k] = s.day; }, ["do", k]),
  FALL: (k, quiet) => ({ run: (s) => { const v = HD(s); (v.fell = v.fell || {})[k] = s.minutes || 1; if (k === "fence") v.lyta = "out"; try { if (!quiet && typeof document !== "undefined" && FALL_SND[k]) FALL_SND[k](); } catch (e) {} }, _h: ["herd", "fall", k] }),
  HAY: (n) => STEP((s, v) => { v.hay = n; v.hayDay = s.day; }, ["hay", n]),
  LYTA: (w) => STEP((s, v) => { v.lyta = w; }, ["lyta", w]),
  AFTER: () => STEP((s, v) => { v.after = s.day; v.lost = !(v.done || {}).hens; v.torn = !(v.done || {}).shutters; v.over = !(v.done || {}).hives; v.branchDay = (v.fell || {}).branch ? s.day : 0; v.night = 0; }, ["after"]),
  setGate: (id) => STEP((s, v) => { v.gate = id; }, ["gate", id]),
  night: isNight, done, fell, lyta, missing, since: after,
  hay: (s) => { const v = peek(s); return v.hay || 0; },
  result: (s) => peek(s).res || null,
  torn: (s) => { const v = peek(s); return !!v.torn && after(s) >= 0 && after(s) < 5; },
  over: (s) => { const v = peek(s); return !!v.over && after(s) >= 0 && after(s) < 5; },
  play
};

// ═══════════════ Das Treiben (reine Regeln; auch für Prüfungen ohne Browser) ═══════════════
let BASE = null;                                                         // Sperrmaske von fields (nach dem Patch)
const man = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const DIRS = [[0, -1], [-1, 0], [1, 0], [0, 1]];
function worldAt(t) {
  const flood = t >= FLOOD_AT, hurdle = t >= HURDLE_AT;
  const ditch = (x, y) => (x === 36 && y >= 22 && y <= 30 && (flood || y !== 26)) || (flood && x === 35 && y >= 22 && y <= 28);
  const wall = (x, y) => !BASE || x < 0 || y < 0 || x >= BASE.w || y >= BASE.h || (BASE.b[y * BASE.w + x] === 1 && !(x === 36 && y >= 22 && y <= 30)) || (hurdle && y === 18 && x >= 25 && x <= 27);
  return { ditch, wall, flood, hurdle };
}
const inReg = (x, y) => x >= REG.x0 && x <= REG.x1 && y >= REG.y0 && y <= REG.y1;
function calfMove(R, C, G, t) {
  const w = worldAt(t), nearB = (x, y) => Math.max(Math.abs(x - G[0]), Math.abs(y - G[1])) <= 1;
  const run = (dx, dy, why) => {
    let x = C[0], y = C[1]; const path = [];
    for (let i = 0; i < 14; i++) {
      const nx = x + dx, ny = y + dy;
      if (w.ditch(nx, ny)) { path.push([nx, ny]); return { res: "ditch", C: [nx, ny], path, why }; }
      if (w.wall(nx, ny) || nearB(nx, ny) || (nx === R[0] && ny === R[1]) || (nx === DOOR[0] && ny === DOOR[1])) break;
      path.push([nx, ny]);
      if (!inReg(nx, ny)) return { res: "out", C: [nx, ny], path, why };
      x = nx; y = ny;
    }
    return { res: path.length ? "bolt" : "stay", C: [x, y], path, why };
  };
  const d = man(R, C);
  if (d > 2) return { res: "stay", C };
  if (d === 1) return run(Math.sign(C[0] - R[0]), Math.sign(C[1] - R[1]), "close");
  let best = null;
  for (const [dx, dy] of DIRS) {
    const n = [C[0] + dx, C[1] + dy];
    if (w.wall(n[0], n[1]) || w.ditch(n[0], n[1]) || nearB(n[0], n[1]) || (n[0] === R[0] && n[1] === R[1])) continue;
    const dr = man(n, R); if (dr <= d) continue;
    const dd = man(n, DOOR); if (!best || dr > best.dr || (dr === best.dr && dd < best.dd)) best = { n, dr, dd };
  }
  if (!best) return { res: "stay", C };
  const n = best.n;
  if (n[0] === DOOR[0] && n[1] === DOOR[1]) {
    if (C[0] === DOOR[0] && C[1] === DOOR[1] + 1) return run(1, 0, "balk");
    return { res: "win", C: n, path: [n] };
  }
  if (!inReg(n[0], n[1])) return { res: "out", C: n, path: [n] };
  return { res: "step", C: n, path: [n] };
}
function rowanOk(n, C, G, t) {
  const w = worldAt(t);
  // Rowan nicht aufs Kalb, nicht auf Baylees Platz und nicht in die Tür (dort hält Hattie mit der Laterne)
  return !(w.wall(n[0], n[1]) || w.ditch(n[0], n[1]) || (n[0] === G[0] && n[1] === G[1]) || (n[0] === C[0] && n[1] === C[1]) || (n[0] === DOOR[0] && n[1] === DOOR[1]))
    && n[0] >= 19 && n[0] <= 37 && n[1] >= 17 && n[1] <= 30;
}
STORY.herd.rules = { calfMove, rowanOk, worldAt, DOOR, C0, R0, REG, GATES, setBase: (b) => { BASE = b; } };

// ═══════════════ Auf der Karte (nur im Browser) ═══════════════
if (typeof window === "undefined" || typeof document === "undefined") return;
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.setAttribute("data-pp-px", "aus"); return c; };
const hsh = (x, y, k) => { let n = (x * 374761393 + y * 668265263 + (k || 0) * 2147483647) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0); };
// Farben: k Umriss · e/E Erde dunkel/hell · m Schlamm · w/W/F Wasser dunkel/hell/Schaum · d/D/H Holz dunkel/mittel/hell · t Strick ·
// y/Y/z Heu mittel/hell/dunkel · g/G Gras dunkel/hell · c/C/n Kalb braun/hell/Nase · o/O Fell weiß/Schatten · h Huf ·
// r Kamm · b Schnabel · u Henne braun · s/S Läden blau dunkel/hell · x Fensterhöhle · R Dach des Stalls
const DAY = { k: "#141414", e: "#3a2412", E: "#6e4421", m: "#4a2a10", w: "#2b457e", W: "#405f8c", F: "#89abdc", d: "#5a341a", D: "#9d612f", H: "#c7855b",
  t: "#e0c085", y: "#d1a148", Y: "#fbc86a", z: "#a87c00", g: "#3a5a25", G: "#5b9438", c: "#8e503a", C: "#b06746", n: "#f0bfbc", o: "#fff8e8", O: "#d2d2db",
  h: "#27180c", r: "#c80000", b: "#f9ac20", u: "#be680e", s: "#2d4362", S: "#405f8c", x: "#222222", R: "#784437" };
const DUSK = Object.assign({}, DAY, { e: "#311402", E: "#5a341a", w: "#223962", W: "#2b457e", F: "#6d9bf8", D: "#7d3911", H: "#9d612f", t: "#b29466", y: "#a87c00",
  Y: "#d1a148", z: "#72541d", o: "#d2d2db", O: "#a8a8a8", C: "#8e503a", c: "#68332a", u: "#9d612f", S: "#2d4362", s: "#223962", R: "#5a341a" });
const NIGHT = { k: "#08060c", e: "#1f0f04", E: "#311402", m: "#27180c", w: "#14285a", W: "#223962", F: "#405f8c", d: "#27180c", D: "#3a2412", H: "#5a341a",
  t: "#72541d", y: "#5a3c14", Y: "#72541d", z: "#393123", g: "#0a1a04", G: "#18300a", c: "#3a2412", C: "#4a2a10", n: "#68332a", o: "#808898", O: "#535353",
  h: "#08060c", r: "#4b1021", b: "#72541d", u: "#4a2a10", s: "#12101f", S: "#1a1a2e", x: "#08060c", R: "#311402" };
const PAL = [DAY, DUSK, NIGHT];
const painter = (c, C) => { const g = c.getContext("2d"); return (x, y, w, h, k) => { const col = C[k]; if (!col) return; g.fillStyle = col; g.fillRect(x, y, w, h); }; };
// Phase der Karte: 0 Tag · 1 Dämmerung · 2 Nacht (wie mapPhase in _tail.html: ≥ 3 Dämmerung, 4 Nacht)
const PH = (s) => { try { const p = typeof mapPhase === "function" ? mapPhase(s.minutes) : 2; return p >= 4 ? 2 : p === 3 ? 1 : 0; } catch (e) { return 0; } };

// ── Sprite-Zeichner (Koordinaten in Kartenpixeln des jeweiligen Bildes) ──
// Der Boden östlich der Scheune: Graben mit Steg, Wiese mit Heu, Flut (flach, unter den Figuren). Bild ab Kachel 34/13.
const GX = 34, GY = 13, GWT = 14, GHT = 22;
function paintGround(c, C, st, f30) {
  const g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height); const f = painter(c, C);
  const tx = (x) => (x - GX) * T, ty = (y) => (y - GY) * T;
  // Heu auf der Wiese (37–46 × 27–33): Schwaden, Stoppeln
  if (st.hay === 1 || st.hay === 2 || st.hay === 3) for (let r = 0; r < 4; r++) {
    const y = ty(27) + 10 + r * 26; for (let x = tx(37) + 4; x < tx(47) - 4; x++) { const hh = 2 + (hsh(x, r, 3) % 3); if ((x + r * 7) % 23 === 0) continue;
      f(x, y - hh, 1, hh, "z"); if (hsh(x, r, 4) % 3) f(x, y - hh, 1, 1, st.hay === 1 ? "Y" : "y"); }
  }
  if (st.hay >= 2) for (let i = 0; i < 90; i++) { const x = tx(37) + (hsh(i, 1, 9) % (10 * T)), y = ty(27) + (hsh(i, 2, 9) % (7 * T)); f(x, y, 1, 2, "z"); }
  // Der Graben: Spalte 36, Zeilen 22–30 (oben Durchlass unter dem Hofweg); Ränder Erde, Grund Wasser (im Sturm hoch); Steg in Zeile 26
  const x0 = tx(36), wet = st.night;
  for (let y = ty(22); y < ty(31); y++) {
    const j = hsh(0, y, 5) % 3;
    f(x0 + 1 + (j === 0 ? 1 : 0), y, 2, 1, "e"); f(x0 + 13 - (j === 2 ? 1 : 0), y, 2, 1, "e");
    f(x0 + 3, y, 10, 1, "m");
    const lv = wet ? 1 : 4; f(x0 + 3 + lv, y, 10 - 2 * lv, 1, "w");
    if (((y + f30) % 9) === 0 && wet) f(x0 + 5 + (hsh(y, 1, 2) % 5), y, 2, 1, "W");
  }
  f(x0 + 1, ty(31) - 1, 14, 1, "k");
  // Durchlass unter dem Weg: Steinrohr-Mündung am oberen Ende, das Wasser kommt darunter hervor
  { const y = ty(22); f(x0 + 1, y, 14, 4, "k"); f(x0 + 2, y, 12, 1, "O"); f(x0 + 2, y + 1, 2, 2, "O"); f(x0 + 12, y + 1, 2, 2, "O"); f(x0 + 4, y + 1, 8, 3, "x");
    f(x0 + 5, y + 3, 6, 1, wet ? "W" : "w"); if (wet && (f30 % 4) < 2) f(x0 + 6 + (f30 % 3), y + 4, 2, 1, "F"); }
  // Steg (Bohlen quer), im Treiben bei Flut unter Wasser
  if (!st.bridgeUnder) { const y = ty(26); f(x0 - 1, y + 2, 18, 12, "k"); for (let i = 0; i < 4; i++) { f(x0, y + 3 + i * 3, 16, 2, "D"); f(x0, y + 3 + i * 3, 16, 1, "H"); } }
  else { const y = ty(26); f(x0 + 1, y, 14, T, "w"); for (let i = 0; i < 5; i++) f(x0 + 2 + (hsh(i, f30 >> 3, 1) % 11), y + 2 + i * 3, 2, 1, "F"); }
  // Überlaufen ins Treiben: Spalte 35, Zeilen 22–28
  if (st.col35) { const xa = tx(35); for (let y = ty(22); y < ty(29); y++) { const a = 2 + (hsh(1, y, 7) % 3); f(xa + a, y, T - a, 1, "w"); if (((y + f30) % 7) === 0) f(xa + a + 2 + (hsh(y, 2, 7) % 8), y, 2, 1, "W"); } }
  // Flut auf der Wiese (37–46 × 26–33), gezackter Rand, Wellen im Takt
  if (st.flood) {
    for (let y = ty(26); y < ty(34); y++) {
      const e0 = (hsh(3, y >> 2, 1) % 10), e1 = (hsh(4, y >> 2, 1) % 12);
      const a = tx(37) - 6 + e0, b = tx(47) - 2 - e1;
      if (y < ty(26) + 6) continue;
      f(a, y, b - a, 1, "w");
      if (((y + (f30 >> 1)) % 6) === 0) for (let x = a + 4; x < b - 4; x += 9 + (hsh(x, y, 2) % 7)) f(x, y, 3, 1, "W");
    }
    for (let i = 0; i < 6; i++) { const x = tx(38) + (hsh(i, 7, f30 >> 4) % (8 * T)), y = ty(27) + (hsh(i, 8, f30 >> 4) % (6 * T)); f(x, y, 2, 1, "F"); }
  }
}
// Ein Heuhaufen (stehend)
function paintCock(c, C, on) {
  const g = c.getContext("2d"); g.clearRect(0, 0, c.width, c.height); if (!on) return; const f = painter(c, C);
  const rows = [[5, 3], [3, 7], [2, 9], [1, 11], [1, 11], [0, 13], [0, 13]];
  rows.forEach(([x, w], i) => { f(x, 1 + i, w, 1, "k"); });
  rows.forEach(([x, w], i) => { if (w > 2) f(x + 1, 1 + i, w - 2, 1, i < 2 ? "Y" : "y"); });
  f(0, 8, 13, 1, "k"); for (let x = 2; x < 11; x += 3) f(x, 3 + (x % 2), 1, 3, "z");
}
// Pferch mit Lyta (stehend): Hürden aus Brettern, darin das Kalb; zerbrochen nach dem Ausbruch
const PW = 52, PHh = 40;
function paintPen(c, C, st, f30) {
  const g = c.getContext("2d"); g.clearRect(0, 0, PW, PHh); const f = painter(c, C);
  const broken = st.lyta === "out" || st.lyta === "barn" || st.penBroken;
  // Lyta (Braun und Weiß, ein Kälbchen) im Pferch
  if (st.lyta === "pen") {
    const bx = 16, by = 14, tail = (f30 >> 4) % 5 === 0 ? 1 : 0;
    f(bx, by + 3, 18, 8, "k"); f(bx + 1, by + 4, 16, 6, "c"); f(bx + 5, by + 4, 6, 5, "o"); f(bx + 1, by + 4, 16, 1, "C");
    f(bx + 15, by, 7, 7, "k"); f(bx + 16, by + 1, 5, 5, "o"); f(bx + 19, by + 4, 3, 2, "n"); f(bx + 17, by + 2, 1, 1, "k"); f(bx + 15, by, 2, 2, "c");
    for (const lx of [2, 5, 12, 15]) { f(bx + lx, by + 11, 2, 4, "k"); f(bx + lx, by + 11, 1, 3, lx < 6 ? "C" : "c"); f(bx + lx, by + 14, 2, 1, "h"); }
    f(bx - 1, by + 4 + tail, 1, 5, "k"); f(bx - 2, by + 8 + tail, 2, 2, "o");
  }
  // Hürden: hinten, links, rechts, vorn (vorn mit Lücke, wenn zerbrochen)
  const post = (x, y) => { f(x, y, 3, 14, "k"); f(x + 1, y + 1, 1, 12, "D"); };
  const rail = (x, y, w) => { f(x, y, w, 3, "k"); f(x + 1, y + 1, w - 2, 1, "H"); };
  rail(0, 8, PW); rail(0, 14, PW); post(0, 6); post(PW - 3, 6); post(PW / 2 - 1, 6);
  for (const y of [18, 24]) { f(0, y, 3, 4, "k"); f(1, y, 1, 4, "D"); f(PW - 3, y, 3, 4, "k"); f(PW - 2, y, 1, 4, "D"); }
  if (!broken) { rail(0, PHh - 12, PW); rail(0, PHh - 6, PW); post(0, PHh - 14); post(PW - 3, PHh - 14); post(PW / 2 - 1, PHh - 14); }
  else { rail(0, PHh - 12, 16, 0); rail(0, PHh - 6, 12); post(0, PHh - 14); post(PW - 3, PHh - 14);
    f(30, PHh - 5, 14, 3, "k"); f(31, PHh - 4, 12, 1, "D"); f(40, PHh - 9, 3, 8, "k"); }   // die Hürde liegt vorn im Gras
}
// Hühnerstall (stehend): Häuschen auf Stelzen mit Rampe
const KW = 36, KH = 38;
function paintCoop(c, C) {
  const g = c.getContext("2d"); g.clearRect(0, 0, KW, KH); const f = painter(c, C);
  f(4, 4, 28, 3, "k"); f(2, 7, 32, 3, "k"); f(5, 5, 26, 1, "R"); f(3, 8, 30, 1, "R");                    // Dach
  f(5, 10, 26, 16, "k"); f(6, 11, 24, 14, "H"); for (let x = 9; x < 30; x += 5) f(x, 11, 1, 14, "D");     // Wand aus Brettern
  f(14, 15, 8, 10, "k"); f(15, 16, 6, 9, "x");                                                           // Tür
  f(7, 26, 3, 8, "k"); f(26, 26, 3, 8, "k"); f(8, 26, 1, 8, "D"); f(27, 26, 1, 8, "D");                     // Stelzen
  for (let i = 0; i < 6; i++) { f(16 + i, 26 + i, 4, 2, "k"); f(17 + i, 26 + i, 2, 1, "D"); }              // Rampe
}
// Ein Huhn (stehend, 9×8): Rumpf, Kamm, Schnabel; pickt im Takt
function paintHen(c, C, on, brown, peck, face) {
  const g = c.getContext("2d"); g.clearRect(0, 0, 9, 8); if (!on) return; const f0 = painter(c, C);
  const f = (x, y, w, h, k) => f0(face < 0 ? 9 - x - w : x, y, w, h, k);
  const body = brown ? "u" : "o";
  f(1, 3, 6, 4, "k"); f(2, 4, 4, 2, body); f(0, 2, 2, 3, "k"); f(1, 3, 1, 1, body);
  const hy = peck ? 3 : 1; f(5, hy, 3, 3, "k"); f(6, hy + 1, 1, 1, body); f(6, hy - 1, 1, 1, "r"); f(8, hy + 1, 1, 1, "b");
  f(3, 7, 1, 1, "b"); f(5, 7, 1, 1, "b");
}
// Mühlenfenster mit Ansels Läden (stehend, oben im Bild): 0 offen eingehakt · 1 schlagend · 2 festgebunden · 3 einer abgerissen
const MW = 16, MH = 62;
function paintShut(c, C, mode, swing) {
  const g = c.getContext("2d"); g.clearRect(0, 0, MW, MH); const f = painter(c, C);
  f(5, 3, 6, 9, "k"); f(6, 4, 4, 7, "x");                                                               // Fensterhöhle
  const leaf = (x, open) => { if (open) { f(x, 3, 3, 9, "k"); f(x + 1, 4, 1, 7, "S"); } else { f(x, 3, 4, 9, "k"); f(x + 1, 4, 2, 7, "S"); f(x + 1, 4, 2, 1, "s"); } };
  if (mode === 0) { leaf(2, true); leaf(11, true); }
  else if (mode === 1) { leaf(swing ? 6 : 2, !swing); leaf(swing ? 11 : 6, swing); }
  else if (mode === 2) { leaf(6, false); leaf(9, false); f(5, 6, 9, 1, "t"); f(5, 9, 9, 1, "t"); }
  else { leaf(6, false); f(12, 10, 3, 6, "k"); f(13, 11, 1, 4, "S"); }                                      // der zweite hängt schief am Band
}
// Der Ast (flach) am Westrand
const BW = 64, BH = 128;
function paintBranch(c, C, on) {
  const g = c.getContext("2d"); g.clearRect(0, 0, BW, BH); if (!on) return; const f = painter(c, C);
  for (let y = 4; y < BH - 4; y++) { const x = 8 + Math.round(Math.sin(y / 13) * 4); f(x, y, 9, 1, "k"); f(x + 1, y, 7, 1, "d"); f(x + 2, y, 2, 1, "D"); }
  for (const [y, d] of [[18, 1], [40, -1], [61, 1], [83, -1], [104, 1]]) {
    for (let i = 0; i < 20; i++) { const x = 12 + d * i, yy = y + (i >> 1); f(x, yy, 3, 2, "k"); f(x, yy, 2, 1, "D"); }
    for (let i = 0; i < 14; i++) { const x = 12 + d * (8 + (hsh(i, y, 1) % 14)), yy = y + (hsh(i, y, 2) % 12) - 3; f(x, yy, 4, 3, "k"); f(x, yy, 3, 2, i % 3 ? "g" : "G"); }
  }
}
// Das umgewehte Gatter vor der Scheune (flach, im Treiben ab Schritt 24)
function paintHurdle(c, C, on) {
  const g = c.getContext("2d"); g.clearRect(0, 0, 56, 20); if (!on) return; const f = painter(c, C);
  f(2, 4, 52, 4, "k"); f(3, 5, 50, 2, "H"); f(2, 11, 52, 4, "k"); f(3, 12, 50, 2, "D");
  for (const x of [4, 26, 48]) { f(x, 2, 4, 15, "k"); f(x + 1, 3, 2, 13, "D"); }
}
// Ein umgestürzter Strohkorb (stehend, Honey Hollow)
function paintSkep(c, C, on) {
  const g = c.getContext("2d"); g.clearRect(0, 0, 20, 12); if (!on) return; const f = painter(c, C);
  const rows = [[2, 6], [1, 9], [0, 11], [0, 12], [1, 11], [2, 9]];
  rows.forEach(([x, w], i) => { f(x + 4, 2 + i, w, 1, "k"); if (w > 2) f(x + 5, 2 + i, w - 2, 1, i % 2 ? "y" : "Y"); });
  f(4, 8, 4, 2, "x"); f(0, 9, 18, 1, "k");
}
// Lyta als Figur im Treiben (eigenes Bild, ppNative: Stand und zwei Schrittbilder, schaut nach rechts)
function calfFrame(step) {
  const c = mk(24, 18); const f = painter(c, DUSK); const bx = 2, by = 3, lg = [[3, 0], [6, 1], [14, 0], [17, 1]];
  f(bx, by + 3, 18, 8, "k"); f(bx + 1, by + 4, 16, 6, "c"); f(bx + 5, by + 4, 6, 5, "o"); f(bx + 1, by + 4, 16, 1, "C");
  f(bx + 15, by, 7, 7, "k"); f(bx + 16, by + 1, 5, 5, "o"); f(bx + 19, by + 4, 3, 2, "n"); f(bx + 18, by + 2, 1, 1, "k"); f(bx + 15, by, 2, 2, "c");
  for (const [lx, ph] of lg) { const up = step && ((ph + step) % 2 === 0) ? 1 : 0; f(bx + lx - 1, by + 11 - up, 2, 4, "k"); f(bx + lx - 1, by + 11 - up, 1, 3, "c"); f(bx + lx - 1, by + 14 - up, 2, 1, "h"); }
  f(bx - 1, by + 4, 1, 5, "k"); f(bx - 2, by + 8, 2, 2, "o");
  c.ppNative = true; return c;
}

// ── Objekte anlegen (ppWorldPatches) ──
const OBJ = {};                                                            // name → { cv: [day, dusk, night], w, h }
const COCKS = [[38, 28], [40, 29], [43, 28], [45, 30], [39, 31], [42, 32], [44, 32], [41, 30]];
const HENS = [[20.4, 22.9, 0], [21.6, 23.8, 1], [17.2, 24.0, 0], [23.4, 21.6, 1]];
function addObj(D, m, name, w, h, x, base, flat, anchor) {
  const cv = [mk(w, h), mk(w, h), mk(w, h)];
  const meta = (c) => [0, 0, w, h, 0, 0, flat ? 1 : 0, 0, anchor == null ? (w >> 1) : anchor, null, null, c];
  const i = D.names.length; D.names.push(name); D.ometa.push(meta(cv[0]));
  if (D.ometaP) for (const [p, k] of [[0, 0], [1, 0], [3, 1], [4, 2]]) if (D.ometaP[p]) D.ometaP[p][i] = meta(cv[k]);
  m.objs.push([i, Math.round(x), Math.round(base)]);
  OBJ[name] = { cv, w, h };
  return OBJ[name];
}
const setBlock = (m, cells) => {
  const str = typeof m.block === "string", B = str ? Uint8Array.from(atob(m.block), (ch) => ch.charCodeAt(0)) : Uint8Array.from(m.block);
  for (const [x, y] of cells) B[y * m.w + x] = 1;
  if (str) { let t = ""; for (let k = 0; k < B.length; k++) t += String.fromCharCode(B[k]); m.block = btoa(t); } else m.block = B;
  return B;
};
(window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
  if (!D || !D.maps || !D.names || !D.ometa || D.__tuttleFarm) return D;
  const m = D.maps.fields, hh = D.maps.honey_hollow; if (!m || !Array.isArray(m.objs)) return D;
  D.__tuttleFarm = true;
  addObj(D, m, "hd_ground", GWT * T, GHT * T, GX * T, (GY + GHT) * T, true, 0);
  COCKS.forEach(([x, y], i) => addObj(D, m, "hd_cock" + i, 13, 10, x * T + 8, y * T + 12));
  addObj(D, m, "hd_pen", PW, PHh, 30 * T + 8, 22 * T);
  addObj(D, m, "hd_coop", KW, KH, 19 * T, 23 * T);
  HENS.forEach(([x, y], i) => addObj(D, m, "hd_hen" + i, 9, 8, x * T, y * T));
  addObj(D, m, "hd_shut", MW, MH, 817, 321);
  addObj(D, m, "hd_branch", BW, BH, 0, 31 * T, true, 0);
  addObj(D, m, "hd_hurdle", 56, 20, 25 * T - 4, 19 * T + 2, true, 0);
  if (hh && Array.isArray(hh.objs)) { addObj(D, hh, "hd_skep0", 20, 12, 45 * T + 10, 17 * T + 4); addObj(D, hh, "hd_skep1", 20, 12, 51 * T + 6, 20 * T + 4);
    // derselbe Ast von Honey Hollow aus gesehen: am Ostrand über der Sperre (rects(), nur in der Sturmnacht)
    addObj(D, hh, "hd_branch_hh", BW, BH, (hh.w - 4) * T, 31 * T, true, 0); }
  // Graben (bis auf den Steg), Pferch und Stall sperren
  const ditch = []; for (let y = 22; y <= 30; y++) if (y !== 26) ditch.push([36, y]);
  const B = setBlock(m, ditch.concat(PEN, COOP));
  BASE = { w: m.w, h: m.h, b: B };
  sig = ""; redraw(true);
  return D;
});

// ── Zeichnen (nur bei Änderung; Bewegtes im 8-Bilder-Takt, nur wenn die Karte zu sehen ist) ──
let sig = "", tick = 0;
const herdLive = { on: false, flood: false, hurdle: false };              // Zustand im laufenden Treiben
function stateNow(s) {
  const v = peek(s), night = isNight(s), d = done, a = after(s);
  const hay = v.hayDay != null && s && s.day - v.hayDay <= 6 ? (v.hay || 0) : 0;
  const dayHens = s && s.minutes >= 360 && s.minutes < 1140 && !night;
  return {
    night, hay, flood: (night && fell(s, "flood")) || herdLive.flood, col35: herdLive.flood, bridgeUnder: herdLive.flood,
    lyta: herdLive.on ? "out" : lyta(s), penBroken: night && fell(s, "fence"),
    hens: night ? (d(s, "hens") ? 0 : 2) : dayHens ? 4 - missing(s) : 0,
    shut: night ? (d(s, "shutters") ? 2 : 1) : (STORY.herd.torn(s) ? 3 : 0),
    branch: (night && fell(s, "branch")) || (a === 0 && v.branchDay && s.minutes < 720),
    hurdle: herdLive.hurdle, skeps: STORY.herd.over(s), cocks: night ? (d(s, "hay") || fell(s, "flood") ? 0 : 4) : hay === 2 ? 8 : hay === 3 ? 3 : 0
  };
}
function redraw(force) {
  const s = cur(null); if (!s || !OBJ.hd_ground) return;
  const st = stateNow(s), ph = PH(s), live = !!(typeof CMAP !== "undefined" && CMAP && CMAP.A && (CMAP.A.id === "fields" || CMAP.A.id === "honey_hollow"));
  const k = JSON.stringify(st) + ph;
  const anim = live && (st.night || st.hens || st.flood || st.lyta === "pen" || herdLive.on);
  if (!force && k === sig && !anim) return;
  const f30 = tick;
  sig = k;
  const P = [PAL[0], PAL[1], PAL[2]];
  const each = (o, fn) => { if (!o) return; o.cv.forEach((c, i) => { fn(c, P[i]); c.ppVer = (c.ppVer || 0) + 1; }); };
  each(OBJ.hd_ground, (c, C) => paintGround(c, C, st, f30));
  COCKS.forEach((_, i) => each(OBJ["hd_cock" + i], (c, C) => paintCock(c, C, i < st.cocks)));
  each(OBJ.hd_pen, (c, C) => paintPen(c, C, st, f30));
  each(OBJ.hd_coop, (c, C) => paintCoop(c, C));
  HENS.forEach(([, , br], i) => each(OBJ["hd_hen" + i], (c, C) => {
    const on = i < st.hens, peck = ((f30 >> 2) + i * 3) % 7 === 0;
    paintHen(c, C, on, br, st.night ? 0 : peck, i % 2 ? -1 : 1);
  }));
  const swing = st.shut === 1 ? (((f30 >> 1) + (hsh(f30 >> 3, 1, 1) % 2)) % 4 < 2 ? 1 : 0) : 0;
  each(OBJ.hd_shut, (c, C) => paintShut(c, C, st.shut, swing));
  each(OBJ.hd_branch, (c, C) => paintBranch(c, C, !!st.branch));
  each(OBJ.hd_branch_hh, (c, C) => paintBranch(c, C, !!st.branch && st.night));
  each(OBJ.hd_hurdle, (c, C) => paintHurdle(c, C, !!st.hurdle));
  each(OBJ.hd_skep0, (c, C) => paintSkep(c, C, !!st.skeps)); each(OBJ.hd_skep1, (c, C) => paintSkep(c, C, !!st.skeps));
  // Läden schlagen: Ton in Hörweite (Rowan auf fields, höchstens etwa zwölf Kacheln vom Turm)
  if (st.shut === 1 && live && CMAP.A.id === "fields" && swing !== lastSwing) { lastSwing = swing; if (swing && nearMill()) snd("placement", 0.22, 0.75); }
}
let lastSwing = 0;
const nearMill = () => { try { const w = CMAP.cutActive ? CMAP.cutWhere("rowan") : null; const p = w ? { x: w[1] * T, y: w[2] * T } : (CMAP.where ? CMAP.where() : null); if (!p) return true; return Math.hypot(p.x - 817, p.y - 300) < 12 * T; } catch (e) { return true; } };
// Sperren zur Laufzeit: Ast und Flut als Rechtecke der aktuellen Karte (die Grundmaske bleibt unberührt)
const RECT = { branch: [0, 23 * T, 40, 8 * T], flood: [37 * T, 26 * T + 6, 10 * T, 8 * T - 6] };
let rectSig = "";
function rects() {
  try {
    if (typeof CMAP === "undefined" || !CMAP || !CMAP.A || (CMAP.A.id !== "fields" && CMAP.A.id !== "honey_hollow")) return;
    const A = CMAP.A, s = cur(null); if (!s) return;
    if (!A.__hdBase) A.__hdBase = (A.rects || []).slice();
    const st = stateNow(s), extra = [], hh = A.id === "honey_hollow";
    // der Ast liegt quer über dem Weg: auf fields am Westrand, auf honey_hollow am Ostrand (hinüber nur über die Stelle SPOT.edge)
    if (st.branch && st.night) extra.push(hh ? [(A.w - 2) * T, 23 * T, 2 * T, 8 * T] : RECT.branch);
    else if (st.branch && !hh) extra.push(RECT.branch);
    if (st.flood && !hh) extra.push(RECT.flood);
    const k = A.id + ":" + extra.map(r => r.join(",")).join("|"); if (k === rectSig && A.rects && A.rects.__hd === k) return;
    rectSig = k; A.rects = A.__hdBase.concat(extra); A.rects.__hd = k;
  } catch (e) {}
}
setInterval(() => { try { tick++; redraw(false); rects(); } catch (e) {} }, 125);

// ── Das Treiben auf der Karte ──
function panel() {
  const el = document.createElement("div"); el.id = "hdPanel";
  el.style.cssText = "position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:60;background:#141414;color:#fff8e8;padding:8px 10px;"
    + "box-shadow:0 0 0 2px #e0c085,0 0 0 4px #141414;font:inherit;font-size:15px;line-height:1.35;max-width:min(560px,92vw);display:flex;gap:12px;align-items:center;";
  const txt = document.createElement("div"); txt.style.cssText = "flex:1;min-width:0;"; el.append(txt);
  const pad = document.createElement("div"); pad.style.cssText = "display:grid;grid-template-columns:repeat(3,34px);grid-template-rows:repeat(2,30px);gap:3px;";
  const arrow = (rot) => '<svg width="16" height="16" viewBox="0 0 8 8" shape-rendering="crispEdges" style="image-rendering:pixelated;transform:rotate(' + rot + 'deg)"><path fill="#fff8e8" d="M3 1h2v1h1v1h1v1h-2v3h-2v-3h-2v-1h1v-1h1z"/></svg>';
  const btn = (dx, dy, rot, col, row, key) => { const b = document.createElement("button"); b.type = "button"; b.dataset.k = key; b.innerHTML = arrow(rot);
    b.style.cssText = "grid-column:" + col + ";grid-row:" + row + ";background:#3a2412;border:0;box-shadow:0 0 0 2px #9d612f;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;";
    b.onclick = () => el.onMove && el.onMove(dx, dy); pad.append(b); };
  btn(0, -1, 0, 2, 1, "up"); btn(-1, 0, 270, 1, 2, "left"); btn(0, 1, 180, 2, 2, "down"); btn(1, 0, 90, 3, 2, "right");
  el.append(pad);
  // wie die Textbox: Spielername (sub in _tail.html) statt „Vance“ wörtlich
  el.say = (who, t) => { try { if (typeof sub === "function") t = sub(t); } catch (e) {} txt.innerHTML = (who ? '<b style="color:#fbc86a">' + who + '</b> ' : '') + t; };
  return el;
}
const wait = (ms) => new Promise(r => setTimeout(r, ms));
async function play(CUT, s, o) {
  o = o || {}; s = s || cur(null);
  const v = HD(s), gate = GATES.find(g => g.id === (o.gate || v.gate)) || GATES[1], G = gate.at;
  const res = { won: false, ditch: 0, out: 0, moves: 0, late: false, gate: gate.id, balk: 0 };
  if (!CUT || typeof CMAP === "undefined" || !CMAP || !BASE) { res.won = true; v.res = res; return res; }
  herdLive.on = true; herdLive.flood = false; herdLive.hurdle = false; sig = ""; redraw(true);
  const box = document.getElementById("box"), oldVis = box ? box.style.visibility : "";
  let R = R0.slice(), C = C0.slice(), falls = 0;
  const calfSprites = [calfFrame(0), calfFrame(1), calfFrame(2)];
  let calfMoving = false;
  const calfSprite = () => calfMoving ? calfSprites[1 + ((performance.now() / 120) | 0) % 2] : calfSprites[0];
  try {
    // Hattie hält die Scheunentür (in der Tür, vor dem Scheunenbild, damit man sie sieht); Kamera so, dass Tür und Hof ganz im Bild sind
    await CUT.start({ map: "fields", at: R, actors: [{ id: "baylee", at: G }, { id: "hattie", at: DOOR }], cam: [29, 19] });
    CMAP.cutAdd([{ id: "lyta", name: "", sprite: calfSprite, at: C, map: "fields" }]);
    CMAP.cutPlace([{ id: "lyta", at: C, face: -1 }, { id: "hattie", at: DOOR, face: 1 }]);
    CMAP.cutAnchor("rowan"); await CMAP.cutCam([29, 19], { snap: true });
    if (box) box.style.visibility = "hidden";
    const ui = panel(); document.body.append(ui);
    const SAY = (who, t) => ui.say(who, t);
    SAY("HATTIE", "\"Round her, Vance! Not AT her! She'll go in along the wall or not at all!\"");
    const walkTo = async (id, to, speed) => { await CMAP.cutWalk([{ id, to }], { speed: speed || 2, stagger: 0 }); };
    const reset = async (why) => {
      falls++;
      if (why === "ditch") { snd("elem_water", 0.55, 0.85); res.ditch++; SAY("", "A splash in the dark. Baylee is off his gate and into the ditch to the waist before you've moved, and comes up with the calf in his arms."); }
      else { res.out++; SAY("", "She's gone, a white patch in the rain going away. You wait. After a long minute she comes trotting back out of the dark, bawling for her mother."); }
      await wait(900);
      if (falls >= MAX_FALLS) return true;
      C = C0.slice(); R = R0.slice();
      CMAP.cutPlace([{ id: "lyta", at: C, face: -1 }, { id: "rowan", at: R }, { id: "baylee", at: G }]);
      SAY("BAYLEE", why === "ditch" ? "\"Slow. Let her see you.\"" : "\"Again.\"");
      return false;
    };
    let busyMove = false, finished = false;
    const endP = new Promise((resolve) => {
      const go = async (dx, dy) => {
        if (busyMove || finished) return; busyMove = true;
        try {
          const n = [R[0] + dx, R[1] + dy];
          if (!rowanOk(n, C, G, res.moves)) { snd("ui_error", 0.2, 1.2); busyMove = false; return; }
          res.moves++; R = n; await walkTo("rowan", R, 2);                 // Rowans Schritte spielt die Engine selbst (cutWalk)
          if (res.moves === FLOOD_AT) { herdLive.flood = true; sig = ""; snd("elem_water", 0.5, 0.6); snd("weather_thunder", 0.35, 1, 300); SAY("", "The ditch comes over its banks with a sound like a breath going out. The plank bridge is under water, and the yard's edge is ditch now too."); }
          if (res.moves === HURDLE_AT) { herdLive.hurdle = true; sig = ""; snd("pull_crack", 0.5, 0.9); snd("placement", 0.45, 0.7, 240); SAY("", "A hurdle off the broken pen comes cartwheeling across the yard and lies down flat in front of the barn. The way along the wall from the west is gone."); }
          const r = calfMove(R, C, G, res.moves);
          if (r.res !== "stay") {
            const path = r.path || [r.C], fast = r.res === "bolt" || r.res === "ditch" || r.why === "balk" || r.why === "close" || r.res === "out" && path.length > 1;
            if (fast) { snd("elem_wind", 0.3, 1.4); if (r.why === "balk") { res.balk++; SAY("", "Straight at the black doorway she won't go. She shies, and runs with the wind. From his gap, Baylee: \"Easy.\""); } else if (r.why === "close") SAY("BAYLEE", "\"Slow.\""); }
            // ins Tor: Hattie tritt mit der Laterne zur anderen Seite, dann geht Lyta an ihr vorbei hinein
            if (r.res === "win") { const side = C[0] < DOOR[0] ? [DOOR[0] + 1, DOOR[1]] : [DOOR[0] - 1, DOOR[1]]; await walkTo("hattie", side, 2); CMAP.cutFace("hattie", C[0] < DOOR[0] ? -1 : 1); }
            calfMoving = true;
            // Lytas Schritte (auch im Galopp) spielt die Engine in cutWalk; der Ausbruch selbst hat oben seinen Ton (elem_wind)
            for (const p of path) { CMAP.cutFace("lyta", p[0] < C[0] ? -1 : p[0] > C[0] ? 1 : 0); await walkTo("lyta", p, fast ? 4 : 2); C = p; }
            calfMoving = false; C = r.C;
            if (r.res === "win") {
              await walkTo("lyta", [DOOR[0], DOOR[1] - 1], 2); CMAP.cutRemove(["lyta"]);
              await walkTo("hattie", DOOR, 2); snd("heavy_impact", 0.4, 0.6);
              SAY("", "Along the wall, past the lantern, and in. Hattie gets the door to behind her."); res.won = true; finished = true; await wait(900); resolve(); return;
            }
            if (r.res === "ditch" || r.res === "out") { if (await reset(r.res)) { res.late = true; finished = true; resolve(); return; } }
          }
          if (res.moves >= MAX_MOVES) { res.late = true; finished = true; resolve(); return; }
        } catch (e) { console.error("[herd]", e); }
        busyMove = false;
      };
      ui.onMove = go;
      const key = (e) => { const k = e.key; const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0], W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0] }[k];
        if (!m) return; e.preventDefault(); e.stopPropagation(); go(m[0], m[1]); };
      document.addEventListener("keydown", key, true);
      // Maus und Touch: Tippen auf die Karte macht einen Schritt in die Richtung des angetippten Felds (die längere Achse zuerst);
      // die Pfeile im Kasten unten gehen ebenso
      const tap = (e) => {
        try {
          if (ui.contains(e.target) || (e.target.closest && e.target.closest("button, a, input, select, textarea"))) return;
          const root = document.getElementById("mapRoot"), cv = root && root.querySelector(".cm-view"); if (!cv || !CMAP.camNow) return;
          const r = cv.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
          const sc = r.width / cv.width, cam = CMAP.camNow, tx = Math.floor(((e.clientX - r.left) / sc + cam.x) / T), ty = Math.floor(((e.clientY - r.top) / sc + cam.y) / T);
          const dx = tx - R[0], dy = ty - R[1]; if (!dx && !dy) return;
          e.preventDefault(); e.stopPropagation();
          if (Math.abs(dx) >= Math.abs(dy)) go(Math.sign(dx), 0); else go(0, Math.sign(dy));
        } catch (err) {}
      };
      document.addEventListener("pointerdown", tap, true);
      ui.cleanup = () => { document.removeEventListener("keydown", key, true); document.removeEventListener("pointerdown", tap, true); };
      window.__ppHerd = { go, state: () => ({ R: R.slice(), C: C.slice(), moves: res.moves, falls, gate: gate.id }) };
    });
    await endP;
    if (ui.cleanup) ui.cleanup(); ui.remove(); delete window.__ppHerd;
    if (res.late && !res.won) { try { CMAP.cutRemove(["lyta"]); } catch (e) {} snd("heavy_impact", 0.4, 0.6); }
  } catch (e) { console.error("[herd] play", e); res.won = res.won || false; }
  finally { if (box) box.style.visibility = oldVis; herdLive.on = false; }
  v.res = res; v.lyta = "barn"; sig = ""; redraw(true);
  return res;
}
})(defineWorld, defineScene);
</script>
