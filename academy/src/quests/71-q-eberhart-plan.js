<script>/* 71-q-eberhart-plan.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Eberharts Trainingsplan an der Wand der Gymnasium-Halle (Quest „The Regimen“, 71-q-eberhart.js; QUESTS.md ›
// Eberhart, [NEU]). Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“): Sein Plan hing schon immer dort (Karte „The Gymnasium“,
// campus_sw__3, Holzwand zwischen dem linken Korb und der Anzeigetafel), sichtbar als Laufzeit-Sprite in Kartenpixeln
// (Pixelart, Palettenfarben, Tag- und Nachtfassung wie 71-q-sunny-board.js). Das Original hängt über seinem Bett in R101 (Wesenszug
// eberhart_1); dieses Blatt ist seine Abschrift für die Halle. Klick: Szene regimen_wall (Rowan liest den Plan).
// Am Ende der Quest pinnt Eberhart eine Abschrift seines Plans mit Rowans Namen daneben (pin()); hat Rowan ihm die genaue Kritik
// gesagt, steht auf seinem eigenen Blatt eine neue Zeile in Bleistift (amend()). Story-Dateien müssen diese Datei NICHT lesen.
//
// DAS BLATT (fest, Kanon ab hier): Kopf „VON DÜSTERWALD, E. · REGIMEN“, mit vier Reißzwecken genau waagerecht. Woche 1: 05:00 die Halle
//   (Sack, Seil, Bank). Ab Tag 8 Delgados härterer Plan (eberhart_x_harder_regimen): 04:30 die Treppe der Terraces, zwanzigmal; 06:00
//   die See, bis zur Boje und zurück. Immer: 14:00 die Halle; täglich zehn Minuten Mischen (ten riffles, a cut, ten riffles); 22:00 das
//   Tor; 22:15 Schlaf; „SUNDAY: THE SAME.“ Unten klein: „E. v. D.“
//   Rowans Abschrift: dieselben Zeilen, Kopf „VANCE, R. · REGIMEN“ (Initiale über INIT), unten „COPIED: E. v. D.“
//
// SCHNITTSTELLE (STORY.regimen)
//   lines(s, who)   die Zeilen eines Blatts als Text (who: "own" = Eberharts, "copy" = Rowans Abschrift; Kopf zuerst)
//   pinned(s)       hängt Rowans Abschrift schon?            amended(s)   steht die Bleistiftzeile auf Eberharts Blatt?
//   read(s)         hat Rowan den Plan an der Wand gelesen?
//   pin()           Schritt: Rowans Abschrift neben Eberharts Blatt pinnen (nur einmal; merkt sich den Tag)
//   amend()         Schritt: Bleistiftzeile „SECOND ACTION: NOT ALWAYS TORAS.“ auf Eberharts Blatt (nur einmal)
// SPIELSTAND (nur hier geschrieben): s.vars.regimen_pinned (Tag), Flags regimen_amended, regimen_read.
// WISSEN: eberhart_1, eberhart_x_shuffle_drill, eberhart_x_dawn_swim, eberhart_x_regimen_wall, eberhart_x_copy_pinned
//   (data/knowledge/k80-q-eberhart.json).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const V = (s, k) => ((s && s.vars) || {})[k];
const F = (k) => (s) => !!((s && s.flags) || {})[k], NF = (k) => (s) => !((s && s.flags) || {})[k];
const pinned = (s) => { s = cur(s); return !!V(s, "regimen_pinned"); };
const amended = (s) => { s = cur(s); return !!((s && s.flags) || {}).regimen_amended; };
const HARD = (s) => ((cur(s) || {}).day || 1) >= 8;                      // ab Woche 2 Delgados härterer Plan
const initOf = (s) => { try { return typeof INIT === "function" ? INIT(s) : "R"; } catch (e) { return "R"; } };
const lastOf = (s) => { try { return typeof LNAME === "function" ? String(LNAME(s)).toUpperCase() : "VANCE"; } catch (e) { return "VANCE"; } };
function body(s) {
  const out = [];
  if (HARD(s)) out.push("04:30  THE TERRACE STEPS, TWENTY TIMES"); else out.push("05:00  THE GYM: BAG, ROPE, BENCH");
  if (HARD(s)) out.push("06:00  THE SEA: TO THE BUOY AND BACK");
  out.push("DAILY  SHUFFLE, TEN MINUTES: TEN RIFFLES, A CUT, TEN RIFFLES");
  out.push("14:00  THE GYM", "22:00  THE GATE", "22:15  SLEEP", "SUNDAY: THE SAME.");
  return out;
}
function lines(s, who) {
  s = cur(s);
  if (who === "copy") return [lastOf(s) + ", " + initOf(s) + ". · REGIMEN"].concat(body(s), ["COPIED: E. v. D."]);
  const out = ["VON DÜSTERWALD, E. · REGIMEN"].concat(body(s));
  if (amended(s)) out.push("(pencil) SECOND ACTION: NOT ALWAYS TORAS.");
  out.push("E. v. D.");
  return out;
}
STORY.regimen = {
  lines, pinned, amended,
  read: (s) => !!((cur(s) || {}).flags || {}).regimen_read,
  pin: () => ({ run: (s) => { s.vars = s.vars || {}; if (!s.vars.regimen_pinned) s.vars.regimen_pinned = s.day; }, _h: ["regimen_pin"] }),
  amend: () => ({ run: (s) => { s.flags = s.flags || {}; s.flags.regimen_amended = true; }, _h: ["regimen_amend"] })
};

// ═══════════════ Den Plan lesen (Klick auf das Sprite) ═══════════════
const N = (t, o) => Object.assign({ text: t }, o || {});
scene("regimen_wall", {
  background: "gym",
  steps: [
    N("On the wall between the left hoop and the scoreboard hangs a single typed sheet with a drawing pin in each corner, perfectly level. Somebody has checked it with a spirit level, or with his eye, which comes to the same thing."),
    N("VON DÜSTERWALD, E. · REGIMEN. Under it the day, line by line, in capitals that don't waste ink."),
    N("05:00, THE GYM: BAG, ROPE, BENCH. DAILY, SHUFFLE, TEN MINUTES: TEN RIFFLES, A CUT, TEN RIFFLES. 14:00, THE GYM. 22:00, THE GATE. 22:15, SLEEP.", { when: (s) => !HARD(s) }),
    N("The first line has been struck through with one ruled stroke. Under it: 04:30, THE TERRACE STEPS, TWENTY TIMES. 06:00, THE SEA: TO THE BUOY AND BACK.", { when: HARD }),
    N("Then the rest of the day: DAILY, SHUFFLE, TEN MINUTES: TEN RIFFLES, A CUT, TEN RIFFLES. 14:00, THE GYM. 22:00, THE GATE. 22:15, SLEEP.", { when: HARD }),
    N("At the bottom, on its own line: SUNDAY: THE SAME."),
    N("Below that, in pencil, in the same capitals, newer than the rest: SECOND ACTION: NOT ALWAYS TORAS.", { when: amended }),
    // Rowans Abschrift (nach der Quest)
    N("Beside it hangs a second sheet, level with the first, a pin in each corner. The same lines, the same times, typed on the same machine.", { when: pinned }),
    N((s) => "Only the head is different. " + lastOf(s) + ", " + initOf(s) + ". · REGIMEN. And at the bottom, very small: COPIED: E. v. D.", { when: pinned }),
    { when: (s) => pinned(s) && NF("regimen_copy_seen")(s), think: "Nobody's going to make me get up at half past four. That's not what it's for." },
    { when: pinned, flag: "regimen_copy_seen" },
    { when: (s) => !pinned(s) && NF("regimen_read")(s) && HARD(s), think: "Twenty times up the Terrace steps before breakfast. Then the sea. He means all of it." },
    { when: (s) => !pinned(s) && NF("regimen_read")(s) && !HARD(s), think: "Five in the morning, and on Sundays the same. He means all of it." },
    { flag: "regimen_read" },
    LEARN("eberhart_1", "eberhart_x_regimen_wall", "eberhart_x_shuffle_drill"),
    Object.assign(LEARN("eberhart_x_dawn_swim"), { when: HARD }),
    Object.assign(LEARN("eberhart_x_copy_pinned"), { when: pinned })
  ]
});

// ═══════════════ Das Blatt auf der Karte (nur im Browser) ═══════════════
if (typeof window === "undefined" || typeof document === "undefined") return;
const HOUSE = "The Gymnasium", PX = 77, FOOT = 46, W = 24, H = 15;   // Mitte der Wandfläche zwischen linkem Korb und Anzeigetafel, Fuß, Größe
// Farben (Palette): Umriss, Papier hell/Schatten, Schrift, Zeilen blass, Reißzwecke, Bleistift
const DAY = { k: "#12101f", p: "#fff8e8", P: "#e2d8cb", t: "#323232", l: "#7f7f7f", r: "#c0141c", g: "#59606e" };
const NIGHT = { k: "#08060c", p: "#7e7d9b", P: "#3e3e51", t: "#1a1a2e", l: "#282834", r: "#5b0102", g: "#282834" };
// Ein Blatt, 10 × 13 Pixel ab (x0, 1): Umriss, Papier mit Schattenkante rechts und unten, eine Reißzwecke in jeder Ecke (genau
// waagerecht), Kopfzeile, drei Zeilen mit Leerzeilen dazwischen (Zeitmarke und Text, Längen fest), auf Eberharts Blatt nach amend()
// die Bleistiftzeile darunter
const ROWS = [5, 4, 2];
const sheet = (f, x0, copy, pencil) => {
  f(x0, 1, 10, 13, "k"); f(x0 + 1, 2, 8, 11, "p"); f(x0 + 8, 2, 1, 11, "P"); f(x0 + 1, 12, 8, 1, "P");
  for (const [x, y] of [[x0 + 1, 2], [x0 + 8, 2], [x0 + 1, 12], [x0 + 8, 12]]) f(x, y, 1, 1, "r");
  if (copy) { f(x0 + 2, 4, 3, 1, "t"); f(x0 + 6, 4, 1, 1, "t"); } else f(x0 + 2, 4, 6, 1, "t");   // Kopf: Name, Initiale
  ROWS.forEach((n, i) => { const y = 6 + 2 * i; f(x0 + 2, y, 1, 1, "t"); f(x0 + 4, y, n, 1, "l"); });
  if (pencil) f(x0 + 2, 11, 5, 1, "g");
};
const paint = (c, night) => {
  const g = c.getContext("2d"), C = night ? NIGHT : DAY, f = (x, y, w, h, k) => { g.fillStyle = C[k]; g.fillRect(x, y, w, h); };
  g.clearRect(0, 0, W, H);
  const s = cur(null);
  sheet(f, 0, false, amended(s));
  if (pinned(s)) sheet(f, 14, true, false);
};
const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; c.setAttribute("data-pp-px", "aus"); return c; };
const cv = { day: null, night: null };
let sig = "", MAP = null;
const redraw = () => { if (!cv.day) return; const s = cur(null), k = (pinned(s) ? "p" : "") + (amended(s) ? "a" : "");
  if (k === sig) return; sig = k; paint(cv.day, false); paint(cv.night, true); cv.day.ppVer = (cv.day.ppVer || 0) + 1; cv.night.ppVer = (cv.night.ppVer || 0) + 1; };
(window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
  if (!D || !D.maps || !D.names || !D.ometa || D.__regimenWall) return D;
  for (const [id, m] of Object.entries(D.maps)) if (m && m.inside && m.name === HOUSE) MAP = id;
  const m = MAP && D.maps[MAP]; if (!m || !Array.isArray(m.objs)) return D; D.__regimenWall = true;
  cv.day = mk(); cv.night = mk(); sig = "-"; redraw();
  const i = D.names.length; D.names.push("regimen_wall");
  D.ometa.push([0, 0, W, H, 0, 0, 1, 0, W >> 1, null, null, cv.day]);   // Wandobjekt wie i_hang_* (keine Fußzellen)
  if (D.ometaP && D.ometaP[4]) D.ometaP[4][i] = [0, 0, W, H, 0, 0, 1, 0, W >> 1, null, null, cv.night];
  m.objs.push([i, PX, FOOT]);
  return D;
});
setInterval(() => { try { redraw(); } catch (e) {} }, 1000);
(window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
  const s = cur(null);
  if (!MAP || !s) return [];
  return [{ id: "gym:regimen_wall", label: "Eberhart's regimen", map: MAP, tx: PX >> 4, ty: FOOT >> 4, px: PX, wpx: W + 2, hpx: H + 2, lid: "gym",
    action: { id: "regimen_wall", scene: "regimen_wall" } }];
});
})(defineWorld, defineScene);
</script>
