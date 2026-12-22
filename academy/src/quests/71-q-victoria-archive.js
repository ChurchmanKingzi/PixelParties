<script>/* 71-q-victoria-archive.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Bex' Archiv-Rechner (Quest „The Whole Truth“, 71-q-victoria.js; QUESTS.md › Victoria, „Das Archiv retten“).
// Spielgestalter 10.12.2026 („Neue Dinge gibt es rückwirkend“): Der Rechner steht schon immer im Broadcast Studio, als Laufzeit-Sprite in
// Kartenpixeln (Pixelart, Palettenfarben, Tag- und Nachtfassung wie 71-q-maisie-table.js), mit Klickstelle und kurzer Ansicht.
// Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten.
//
// AUF DER KARTE (fest, Kanon ab hier)
//   · Im Regieraum des Broadcast Studio (campus_east__1), rechts neben dem Schreibtisch mit dem Rechner: ein grauer Turm mit
//     Beschriftungsband „TOP DECK ARCHIVE“, kleinem Bildschirm und einer roten Aufnahmelampe. Auf ihm liegen alle Folgen von
//     „The Top Deck“ seit Bex' erstem Jahr; die Sendung läuft dienstags und freitags, an den übrigen Abenden streamt Bex für den Chat, und alles
//     schreibt ab halb sieben auf denselben Rechner.
//   · Zustände: 0 vor der Löschung (Bildschirm grün, Lampe an, wenn gestreamt wird), 1 gelöscht und weiter bespielt (Bildschirm leer,
//     „0 EPISODES“), 2 angehalten (Bex streamt nicht mehr, Lampe aus, Zettel „DO NOT RECORD“), 3 bei Professor Helical (der Platz
//     ist leer bis auf die Staubkante), 4 zurück (Bildschirm zeigt die geretteten Folgen).
// DIE RECHNUNG: Jeder Abend (Sendung oder Chat, ab 18:30, Bex: „half past six“) seit der Löschnacht schreibt über gelöschte Folgen. k = Zahl der Abende vom Tag nach der Löschnacht
//   (base) bis zum Anhalten (der Abend des Anhaltens zählt, wenn erst nach 18:30 angehalten wurde). Gerettet: RATE[k] Prozent von TOTAL
//   Folgen (ohne Anhalten und ohne Helical: nichts). Werte sind Annahme (OPEN.md).
//
// SCHNITTSTELLE (STORY.archive)
//   TOTAL, RATE
//   wipe()          Schritt: Löschnacht vorbei, Rechner leer (base = heutiger Tag; einmal)
//   stop()          Schritt: Bex hört auf zu streamen (merkt Tag/Minute; einmal)          stopped(s)
//   take()          Schritt: Helical hat den Rechner (einmal)                               taken(s)
//   give()          Schritt: Rechner zurück, Ergebnis festgeschrieben (einmal)              back(s)
//   k(s)            Abende, die darübergeschrieben haben (bis jetzt oder bis zum Anhalten)
//   pct(s)          gerettete Prozent (0, solange nicht zurück; nach give fest)            episodes(s)  gerettete Folgen
//   guess(s)        Prozent, die zurückkämen, wenn jetzt angehalten würde (für Helicals Auskunft)
//   state(s)        0–4 wie oben
// SPIELSTAND (nur hier geschrieben): s.vars.varchive = { base, stopD, stopM, took, back, pct }.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function (world, scene) {
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const hasDOM = typeof document !== "undefined" && typeof window !== "undefined";
const TOTAL = 61;
const RATE = [92, 81, 67, 52, 38, 24, 11, 0];
const peek = (s) => ((s && s.vars) || {}).varchive || null;
const SV = (s) => { s.vars = s.vars || {}; return s.vars.varchive || (s.vars.varchive = {}); };
const EVE = 18 * 60 + 30;
function k(s) {
  s = cur(s); const v = peek(s); if (!v || v.base == null) return 0;
  const d = v.stopD != null ? v.stopD : s.day, m = v.stopD != null ? v.stopM : s.minutes;
  return Math.max(0, d - v.base + (m >= EVE ? 1 : 0));
}
const rateOf = (n) => RATE[Math.min(n, RATE.length - 1)];
function state(s) {
  s = cur(s); const v = peek(s); if (!v || v.base == null) return 0;
  if (v.back) return 4; if (v.took) return 3; if (v.stopD != null) return 2; return 1;
}
STORY.archive = {
  TOTAL, RATE,
  wipe: () => ({ run: (s) => { const v = SV(s); if (v.base == null) v.base = s.day; }, _h: ["varchive_wipe"] }),
  stop: () => ({ run: (s) => { const v = SV(s); if (v.base == null) v.base = s.day; if (v.stopD == null) { v.stopD = s.day; v.stopM = s.minutes; } }, _h: ["varchive_stop"] }),
  take: () => ({ run: (s) => { const v = SV(s); if (!v.took) v.took = s.day; }, _h: ["varchive_take"] }),
  give: () => ({ run: (s) => { const v = SV(s); if (!v.back) { v.back = s.day; v.pct = v.took ? rateOf(k(s)) : 0; } }, _h: ["varchive_give"] }),
  stopped: (s) => { const v = peek(cur(s)); return !!(v && v.stopD != null); },
  taken: (s) => { const v = peek(cur(s)); return !!(v && v.took); },
  back: (s) => { const v = peek(cur(s)); return !!(v && v.back); },
  k: (s) => k(s),
  pct: (s) => { const v = peek(cur(s)); return v && v.back ? (v.pct || 0) : 0; },
  episodes: (s) => { const v = peek(cur(s)); return v && v.back ? Math.round(TOTAL * (v.pct || 0) / 100) : 0; },
  guess: (s) => rateOf(k(s)),
  state: (s) => state(s)
};

// ═══════════════ Ansicht (Klick auf den Turm) ═══════════════
const N = (t, o) => Object.assign({ text: t }, o || {});
const ST = (n) => (s) => state(s) === n;
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
scene("varchive_look", {
  steps: [
    N("A gray tower on the floor of the control room, humming, with a strip of label tape across the front: TOP DECK ARCHIVE. DO NOT UNPLUG. DO NOT EVEN LOOK AT THE PLUG.", { when: ST(0) }),
    N("Its little screen counts the shows in green, every episode since the first. Every evening at half past six, show or no show, a red lamp on top comes on, and stays on for as long as Bex sits at the desk talking to somebody.", { when: ST(0) }),
    N("The gray tower with the label tape, TOP DECK ARCHIVE. The little screen says 0 EPISODES in green, very calmly, as if that were a number like any other.", { when: ST(1) }),
    N((s) => "Every evening at half past six the red lamp on top still comes on. That makes " + (WORDS[k(s)] || String(k(s))) + " since the screen went empty.", { when: (s) => ST(1)(s) && k(s) > 0 }),
    N("The gray tower is dark, and somebody has taped a sheet of paper over the red lamp: DO NOT RECORD. NOT EVEN ME. —B.", { when: ST(2) }),
    N("Where the gray tower stood there is a clean square in the dust and a coil of cable with nothing on the end of it. A note on the desk: AT HELICAL'S. HANDS OFF THE CABLE.", { when: ST(3) }),
    N((s) => "The gray tower is back in its place. The little screen says " + STORY.archive.episodes(s) + " OF " + TOTAL + " EPISODES, and under the label tape somebody has added, in marker: RESTORED. MOSTLY.", { when: (s) => ST(4)(s) && STORY.archive.pct(s) > 0 }),
    N("The gray tower is back in its place. The little screen says 0 EPISODES. Under the label tape somebody has added, in marker: RESTORED. NOT.", { when: (s) => ST(4)(s) && !STORY.archive.pct(s) }),
    { talk: true, time: 1 }
  ]
});

// ═══════════════ Auf der Karte (nur im Browser) ═══════════════
if (!hasDOM) return;
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.setAttribute("data-pp-px", "aus"); return c; };
// Farben (Palette); Nachtfassung: Gehäuse dunkler, Leuchten bleiben
const DAY = { k: "#08060c", c: "#7e7d9b", C: "#a8a8a8", d: "#3e3e51", D: "#535353", s: "#12101f", g: "#3b9159", G: "#5bbd7e", r: "#ef2929", R: "#5b0102",
  w: "#fff8e8", t: "#ebdcc1", x: "#1a1a2e", u: "#282834" };
const NIGHT = Object.assign({}, DAY, { c: "#3e3e51", C: "#535353", d: "#1a1a2e", D: "#282834", w: "#7e7d9b", t: "#7e7d9b" });
// Turm (12 × 22): Gehäuse, Beschriftungsband, Bildschirm, Lüftungsrillen, Aufnahmelampe oben
const TW = 12, TH = 22;
function paint(c, P, st, live) {
  const g = c.getContext("2d"); g.clearRect(0, 0, TW, TH);
  const f = (x, y, w, h, k) => { g.fillStyle = P[k] || k; g.fillRect(x, y, w, h); };
  if (st === 3) { f(0, 20, 12, 2, "u"); f(1, 20, 10, 1, "x"); f(8, 17, 3, 1, "k"); f(10, 18, 1, 2, "k"); return; }   // leerer Platz, Staubkante, Kabel
  f(4, 0, 4, 2, "k"); f(5, 0, 2, 1, st === 2 ? "w" : (live ? "r" : "R"));                                            // Lampe (2: Zettel darüber)
  f(0, 2, 12, 20, "k"); f(1, 3, 10, 18, "c"); f(1, 3, 10, 1, "C"); f(10, 4, 1, 17, "d");                              // Gehäuse
  f(2, 5, 8, 2, "t"); f(3, 5, 1, 1, "k"); f(5, 5, 1, 1, "k"); f(7, 5, 2, 1, "k");                                     // Band
  f(2, 8, 8, 5, "k"); f(3, 9, 6, 3, st === 2 ? "s" : "x");                                                             // Bildschirm
  if (st === 0 || st === 4) { f(3, 9, 6, 3, "x"); f(4, 10, 1, 1, "G"); f(5, 10, 1, 1, "G"); f(6, 10, 1, 1, "g"); f(7, 10, 1, 1, st === 4 ? "x" : "G"); }
  if (st === 1) { f(5, 10, 2, 1, "g"); }
  for (let y = 14; y < 20; y += 2) f(2, y, 7, 1, "D");                                                                 // Lüftung
  f(1, 20, 10, 1, "d");
}
const SP = { name: "Broadcast Studio", W: TW, H: TH, px: 288, foot: 190, lid: "broadcast_studio", label: "The Top Deck's archive machine" };
// Bex streamt jeden Abend um sieben (dienstags und freitags die Sendung, an den anderen Abenden eine Stunde mit dem Chat)
const live = (s) => s.minutes >= EVE && s.minutes < 20 * 60 && state(s) <= 1;
(window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
  if (!D || !D.maps || !D.names || !D.ometa || D.__varchive) return D;
  D.__varchive = true;
  let id = null; for (const [mid, m] of Object.entries(D.maps)) if (m && m.inside && m.name === SP.name) { id = mid; break; }
  const m = id && D.maps[id]; if (!m || !Array.isArray(m.objs)) return D;
  SP.mapId = id; SP.day = mk(TW, TH); SP.night = mk(TW, TH);
  const i = D.names.length; D.names.push("varchive_tower");
  D.ometa.push([0, 0, TW, TH, 0, 0, 0, 0, TW >> 1, null, null, SP.day]);
  if (D.ometaP && D.ometaP[4]) D.ometaP[4][i] = [0, 0, TW, TH, 0, 0, 0, 0, TW >> 1, null, null, SP.night];
  m.objs.push([i, SP.px, SP.foot]);
  try { redraw(); } catch (e) {}
  return D;
});
let sig = null;
const redraw = () => {
  const s = cur(null); if (!s || !SP.day) return;
  const st = state(s), lv = live(s), key = st + (lv ? "L" : "");
  if (sig === key) return; sig = key;
  for (const [c, P] of [[SP.day, DAY], [SP.night, NIGHT]]) { paint(c, P, st, lv); c.ppVer = (c.ppVer || 0) + 1; }
};
setInterval(() => { try { redraw(); } catch (e) {} }, 1000);
(window.ppSpotProviders = window.ppSpotProviders || []).push(() => {
  const s = cur(null); if (!s || !SP.mapId) return [];
  return [{ id: SP.lid + ":varchive", label: state(s) === 3 ? "Where the archive machine stood" : SP.label, map: SP.mapId, tx: SP.px >> 4, ty: SP.foot >> 4, px: SP.px,
    wpx: TW + 2, hpx: TH + 2, lid: SP.lid, action: { id: "varchive_look", scene: "varchive_look" } }];
});
})(defineWorld, defineScene);
</script>
