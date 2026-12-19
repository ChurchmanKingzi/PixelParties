<script>/* 71-q-livvie-sheet.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
// GESCHLOSSENES MODUL: Livvies zwei Spalten (Quest „Two Columns“, 71-q-livvie.js; QUESTS.md › Livvie). Ein Brief von zu Hause: 800 Bucks
// bis zum Stichtag des Vermieters, sonst ist das Haus weg. Das Modul führt die Rechnung, rechnet am Fährtag ab und zeigt Livvies Blatt (Pixel-Oberfläche).
// Story-Dateien müssen diese Datei NICHT lesen; sie benutzen nur die Schnittstelle unten.
//
// DIE RECHNUNG (Rahmen „Geld außerhalb der Insel“, 96-mail.js): Hinaus kostet ein Buck 2 SC, höchstens 100 Bucks je Person und Monat.
//   Was schon Bucks ist, geht ohne Umtausch: die Scheine aus Rowans Socke (sock), was die Fährcrew getauscht hat (crew, 3 SC für 2 Bucks),
//   was Dex' Käufer direkt an Livvies Mutter zahlt (dex). Coins in Livvies Dose (pot) brauchen einen Weg hinaus: Gideon (1:1, ohne Grenze,
//   gid), die Namen am Hafenschalter (slots: je 100 Bucks zu 2 SC; Livvie selbst immer, Rowans Platz zuletzt und nur so weit, wie sein
//   Monat noch Platz hat, STORY.post.room). Was am Ende fehlt, kommt aus der Spalte für nächstes Jahr: Livvies angezahlte Gebühr für das
//   zweite Jahr, die das Büro der Akademie ohne Grenze an eine Festlandsadresse zurückzahlt, zum Hafenkurs (2 SC je Buck; OPEN O-236).
//   Reihenfolge (O-251: Livvie will Gideon nichts schulden): zuerst die Namen, Gideon nur für den Rest. Die Dose geht über die Namen,
//   was danach von der Dose bleibt, über Gideon (nur wenn kein Name mehr Platz hat); die Spalte nimmt freie Namen, dann Gideon (billiger
//   als das Büro), dann das Büro. Die Fährcrew tauscht an den Fährmorgen auch bei offenem Gideon. Die Dose hat zwei Fächer: gift (geschenkt, „für Mom“;
//   was nicht hinaus kann, geht im nächsten Monat zu Mom, nie in die Spalte) und earn (verdient: Schichten, Aufträge, Verkäufe; was übrig
//   bleibt, geht zurück in die Spalte). Die Dose zahlt zuerst, Geschenke vor Verdientem. Die Quest scheitert nie: Das Geld geht immer
//   pünktlich hinaus, es kostet nur die Spalte.
// DIE SPALTE FÜR NÄCHSTES JAHR („Nine Thousand“, Bibel plot.QUESTS q_livvie_9000, im Code noch nicht gebaut): Stand im März 1.150 SC,
//   seitdem 25 SC am Tag (base(d)); year(s) zieht ab, was die Quest genommen hat, und rechnet zurück, was übrig blieb. Dieselbe Zahl soll
//   „Nine Thousand“ lesen (taken(s), back(s), missed(s)). Ihr gewöhnlicher Lohn (Terrassen) steckt schon in den 25 SC am Tag und geht
//   darum NICHT in die Dose (sonst doppelt gezählt); in die Dose kommt nur, was die zehn Tage zusätzlich bringen (Imaras bessere
//   Schichten, Aufträge, Verkäufe). Lohn, der ausfällt (Krankenstation), fehlt der Spalte: miss(sc).
// DAS BLATT (open(s), Pixel-Oberfläche, Maus): Livvies Bogen aus der Schranktür, zwei Spalten mit Bleistiftlinie. Links HOME: was schon
//   draußen oder Bucks ist, die Namen am Schalter, die Dose, Gideon; unten SHORT, was heute noch fehlen würde. Rechts NEXT YEAR: März, jetzt,
//   „IF TODAY“ (rot durchgestrichen) bzw. nach dem Fährtag TAKEN/BACK/NOW. Unten die Spalte der Freundlichkeiten: jeder Name als Kästchen.
//   Zeiger über eine Zeile oder einen Namen zeigt den Eintrag darunter im Wortlaut; Klick hält ihn fest (blinkt). Schließen: das Kästchen
//   „X“ oben rechts (gezeichnet), Escape oder Klick außerhalb. Kein Formularfeld, kein Questlog: das Blatt ist Livvies Papier in der Welt.
// GRAFIK/TON (CLAUDE.md): Leinwand in Palettenfarben, Rasterzelle = Heldenpixel der Karte (cellOf), Rahmen aus harten box-shadow-Ringen,
//   3×5-Pixelschrift, Blinken per 400-ms-Takt. Klänge: Öffnen (booster_strip), Zeile festhalten (ui_click), Schließen (discard).
// AUF DER KARTE (rückwirkend, Spielgestalter 10.12.2026 „Neue Dinge gibt es rückwirkend“): Tinkas Hutschachteln in der Maison Topdeck
//   (drei gestapelt neben dem Tresen; mit Livvies Etiketten ab dem Tag, an dem Rowan sie abgeliefert hat, vorher schlichte weiße Zettel);
//   Mamas Blechdose für Sammlungen auf dem Tresen ihrer Küche (immer da; nach der Sammlung mit Livvies Zettel daran); im Campus Store
//   neben dem Kartenständer ein Postkartenständer (vorher die alten Karten, nach der Quest Livvies Satz, wenn Cati ihn bestellt hat).
//   Nur Sprites, kein Klick.
//
// SCHNITTSTELLE (STORY.columns)
//   begin(ferry)           Schritt: Rechnung anlegen (Tag 0 = heute, Fährtag)      ferry(s), d0(s), on(s) (angelegt?)
//   gift(sc, who, text)    Schritt: Coins geschenkt (Fach gift) und in die Spalte der Freundlichkeiten (who: Anzeigename, text: Wortlaut)
//   earn(sc, text)         Schritt: verdient (Fach earn; nicht in die Freundlichkeiten)   kind(who, text) Schritt: nur Freundlichkeit
//   cash(key, bucks, who, text) Schritt: Bucks ohne Umtausch (sock | crew | dex), who/text optional für die Freundlichkeiten
//   crew()                 Schritt: die Crew tauscht aus der Dose, höchstens 150 Bucks je Fähre (3 SC je 2 Bucks); merkt die Fähre
//   slot(id)               Schritt: ein Name am Hafenschalter (einmal je id)        slots(s), hasSlot(s, id)
//   gideon(on)             Schritt: Gideons Tausch offen (true) oder abgelehnt (false)
//   miss(sc)               Schritt: ausgefallener gewöhnlicher Lohn (fehlt der Spalte für nächstes Jahr, nicht der Dose)
//   plan(s)                Vorschau der Abrechnung (dieselbe Rechnung wie settle)   short(s) Bucks, die heute aus der Spalte kämen
//   settle()               Schritt: am Fährtag abrechnen (einmal); bucht Rowans Platz über STORY.post.sendOut(s, b, "livvie")
//   result(s)              { day, out: { cash, gid, slots, rowan, bursar }, taken, back, mum, missed, year } oder null
//   pot(s) { gift, earn }, cashB(s), year(s), base(d), taken(s), back(s), missed(s), kinds(s) (Liste [who, text]), rowanUsed(s)
//   open(s)                Pixel-Blatt zeigen (Promise; im Szenenschritt { fx: async (C, S) => STORY.columns.open(S) })
//   labels(s) / tin(s) / cards(s)  Kartenzustand (Etiketten abgeliefert, Dose mit Zettel, Postkarten bestellt) — set(key) Schritt dazu
// SPIELSTAND (nur hier geschrieben): s.vars.lcol = { d0, ferry, gift, earn, cash: {sock, crew, dex}, crewAt: [Fährtage], slots: [ids],
//   gid: true|false|null, kind: [[who, text]], miss (SC), res, map: { labels, tin, cards } }.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
(function (world, scene) {
const cur = (s) => s || (typeof S !== "undefined" ? S : null);
const hasDOM = typeof document !== "undefined" && typeof window !== "undefined";
const NEED = 800, SLOT = 100, RATE = 2, CREW_MAX = 150;
const YEAR0 = 1150, PACE = 25;
const peek = (s) => ((s && s.vars) || {}).lcol || null;
const SV = (s) => { s.vars = s.vars || {}; return s.vars.lcol || (s.vars.lcol = { d0: s.day, ferry: 0, gift: 0, earn: 0, cash: {}, crewAt: [], slots: ["livvie"],
  gid: null, kind: [], res: null, map: {} }); };
const base = (d) => YEAR0 + PACE * Math.max(0, (d || 1) - 1);
const P = () => STORY.post || {};
const room = (s) => { try { return P().room ? P().room(s) : SLOT; } catch (e) { return SLOT; } };
const cashB = (s) => { const c = (peek(s) || {}).cash || {}; return (c.sock || 0) + (c.crew || 0) + (c.dex || 0); };

// ═══════════════ Die Rechnung ═══════════════
function plan(s) {
  s = cur(s); const v = peek(s); if (!v) return null;
  const out = { cash: Math.min(NEED, cashB(s)), gid: 0, slots: 0, rowan: 0, bursar: 0 };
  let need = Math.max(0, NEED - cashB(s));
  const gidOn = v.gid === true;
  const others = v.slots.filter(id => id !== "rowan").length * SLOT;
  const rowanCap = v.slots.indexOf("rowan") >= 0 ? Math.min(SLOT, room(s)) : 0;
  let slotCap = others + rowanCap, slotUsed = 0;
  let pot = (v.gift || 0) + (v.earn || 0), potUsed = 0, year = 0, yearB = 0;
  // Reihenfolge (O-251, Spielgestalter 18.12.2026 „wie empfohlen“: Livvie will Gideon nichts schulden): zuerst die Namen, Gideon nur
  // für den Rest, den kein Name mehr tragen kann. 1. Die Dose über die Namen (2 SC je Buck). 2. Was von der Dose bleibt, über Gideon
  // (1:1), aber nur, wenn kein Name mehr Platz hat (sonst bleibt höchstens eine ungerade Münze liegen). 3. Die Spalte über freie Namen,
  // 4. über Gideon (1:1, billiger als das Büro), 5. über das Büro. Die Fährcrew (crew(), 3 SC für 2 Bucks) tauscht vorher an den
  // Fährmorgen, auch wenn Gideon offen ist: sie kostet keinen Gefallen.
  { const b = Math.min(need, slotCap - slotUsed, Math.floor(pot / RATE)); out.slots += b; slotUsed += b; need -= b; pot -= b * RATE; potUsed += b * RATE; }
  if (gidOn && need > 0 && pot > 0 && slotUsed >= slotCap) { const g = Math.min(need, pot); out.gid += g; need -= g; pot -= g; potUsed += g; }
  { const b = Math.min(need, slotCap - slotUsed); out.slots += b; slotUsed += b; need -= b; year += b * RATE; yearB += b; }
  if (gidOn && need > 0) { out.gid += need; year += need; yearB += need; need = 0; }
  if (need > 0) { out.bursar = need; year += need * RATE; yearB += need; need = 0; }
  out.rowan = Math.max(0, slotUsed - others);
  const giftLeft = Math.max(0, (v.gift || 0) - potUsed);
  const earnLeft = Math.max(0, pot - giftLeft);
  return { out, taken: year, back: earnLeft, mum: giftLeft, short: yearB };
}
const yearNow = (s) => { s = cur(s); const v = peek(s), r = v && v.res; return base(s ? s.day : 1) - ((v && v.miss) || 0) - (r ? r.taken - r.back : 0); };

// ═══════════════ Anzeige: Namen ═══════════════
const NAMES = { livvie: "Livvie", tomi: "Tomi", tobias: "Tobias", rana: "Rana", inya: "Inya", baylee: "Baylee", nathan: "Nathan", maisie: "Maisie",
  odalys: "Mama", rafa: "Rafa", fiona: "Fiona", ed: "Ed", viktor: "Viktor", sammy: "Sammy", hedda: "Hedda", trixie: "Trixie", freya: "Freya", dmitri: "Dmitri", leona: "Leona" };
const nameOf = (s, id) => id === "rowan" ? (typeof PNAME === "function" ? PNAME(s) : "Rowan") : (NAMES[id] || (id.charAt(0).toUpperCase() + id.slice(1)));

// ═══════════════ Schnittstelle ═══════════════
const step = (fn, h) => ({ run: (s) => { fn(s, SV(s)); }, _h: h });
STORY.columns = {
  NEED, SLOT, base, plan,
  begin: (ferry) => step((s, v) => { v.d0 = s.day; v.ferry = typeof ferry === "function" ? ferry(s) : ferry; }, ["lcol_begin"]),
  gift: (sc, who, text) => step((s, v) => { const n = typeof sc === "function" ? sc(s) : sc; if (!(n > 0)) return; v.gift += n;
    v.kind.push([typeof who === "function" ? who(s) : who, typeof text === "function" ? text(s) : (text || n + " coins")]); }, ["lcol_gift", sc]),
  earn: (sc, text) => step((s, v) => { const n = typeof sc === "function" ? sc(s) : sc; if (n > 0) v.earn += n; }, ["lcol_earn", sc, text || ""]),
  kind: (who, text) => step((s, v) => { const w = typeof who === "function" ? who(s) : who, t = typeof text === "function" ? text(s) : text;
    if (!v.kind.some(k => k[0] === w && k[1] === t)) v.kind.push([w, t]); }, ["lcol_kind", who]),
  cash: (key, bucks, who, text) => step((s, v) => { const n = typeof bucks === "function" ? bucks(s) : bucks; if (!(n > 0)) return;
    v.cash[key] = (v.cash[key] || 0) + n; if (who) v.kind.push([typeof who === "function" ? who(s) : who, typeof text === "function" ? text(s) : text]); }, ["lcol_cash", key]),
  crew: () => step((s, v) => { if (v.crewAt.indexOf(s.day) >= 0) return; const pot = v.gift + v.earn;
    // auch mit Gideons Angebot: Livvie schuldet ihm lieber nichts (O-251), die Crew kostet keinen Gefallen
    const b = Math.min(CREW_MAX, Math.floor(pot / 3) * 2, Math.floor(Math.max(0, NEED - cashB(s)) / 2) * 2); if (b <= 0) return;
    const sc = b * 3 / 2; let fromE = Math.min(v.earn, sc); v.earn -= fromE; v.gift -= (sc - fromE);
    v.cash.crew = (v.cash.crew || 0) + b; v.crewAt.push(s.day); }, ["lcol_crew"]),
  slot: (id) => step((s, v) => { if (v.slots.indexOf(id) < 0) v.slots.push(id); }, ["lcol_slot", id]),
  gideon: (on) => step((s, v) => { v.gid = !!on; }, ["lcol_gid", on]),
  miss: (sc) => step((s, v) => { const n = typeof sc === "function" ? sc(s) : sc; if (n > 0) v.miss = (v.miss || 0) + n; }, ["lcol_miss", sc]),
  settle: () => step((s, v) => { if (v.res) return; const p = plan(s); if (!p) return;
    v.res = { day: s.day, out: p.out, taken: p.taken, back: p.back, mum: p.mum, missed: v.miss || 0, year: base(s.day) - (v.miss || 0) - p.taken + p.back };
    if (p.out.rowan > 0) { try { P().sendOut(s, p.out.rowan, "livvie"); } catch (e) {} } }, ["lcol_settle"]),
  set: (key) => step((s, v) => { v.map = v.map || {}; v.map[key] = s.day; }, ["lcol_map", key]),
  on: (s) => !!peek(cur(s)),
  d0: (s) => (peek(cur(s)) || {}).d0 || 0,
  ferry: (s) => (peek(cur(s)) || {}).ferry || 0,
  pot: (s) => { const v = peek(cur(s)) || {}; return { gift: v.gift || 0, earn: v.earn || 0 }; },
  cashB: (s) => cashB(cur(s)),
  slots: (s) => ((peek(cur(s)) || {}).slots || []).slice(),
  hasSlot: (s, id) => ((peek(cur(s)) || {}).slots || []).indexOf(id) >= 0,
  gid: (s) => (peek(cur(s)) || {}).gid,
  crewDone: (s, d) => ((peek(cur(s)) || {}).crewAt || []).indexOf(d == null ? cur(s).day : d) >= 0,
  short: (s) => { const p = plan(cur(s)); return p ? p.short : 0; },
  result: (s) => (peek(cur(s)) || {}).res || null,
  rowanUsed: (s) => { const r = (peek(cur(s)) || {}).res; return r ? r.out.rowan : 0; },
  year: (s) => yearNow(s),
  taken: (s) => { const r = (peek(cur(s)) || {}).res; return r ? r.taken : 0; },
  back: (s) => { const r = (peek(cur(s)) || {}).res; return r ? r.back : 0; },
  missed: (s) => (peek(cur(s)) || {}).miss || 0,
  kinds: (s) => ((peek(cur(s)) || {}).kind || []).map(k => k.slice()),
  labels: (s) => !!(((peek(cur(s)) || {}).map) || {}).labels,
  tin: (s) => !!(((peek(cur(s)) || {}).map) || {}).tin,
  cards: (s) => !!(((peek(cur(s)) || {}).map) || {}).cards && !!((peek(cur(s)) || {}).res),
  open: (s) => open(cur(s)),
  nameOf: (s, id) => nameOf(cur(s), id)
};

// ═══════════════ Das Blatt (Pixel-Oberfläche) ═══════════════
const SND = (typeof location !== "undefined" && location.pathname.indexOf("/academy") >= 0) ? "/sounds/" : "sounds/";
function snd(name, vol, rate) {
  try { if (typeof audioOn !== "undefined" && (!audioOn || !audioUnlocked)) return;
    const a = new Audio(SND + name + ".ogg"); a.volume = Math.max(0, Math.min(1, vol == null ? 0.4 : vol)); a.playbackRate = rate || 1; a.preservesPitch = false;
    const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}
const C = { K: "#08060c", frame: "#12101f", door: "#3a2412", doorL: "#4a2a10", paper: "#fff8e8", paperD: "#ebdcc1", rule: "#89abdc", margin: "#c0141c",
  pencil: "#323232", pencilL: "#59606e", red: "#c0141c", hov: "#ffdd00", sel: "#ff7d00", tag: "#e0c085", tagD: "#a89370", green: "#3b9159", dim: "#7e7d9b" };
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
  ".": ["...", "...", "...", "...", ".#."], "'": [".#.", ".#.", "...", "...", "..."], "-": ["...", "...", "###", "...", "..."], "+": ["...", ".#.", "###", ".#.", "..."],
  ",": ["...", "...", "...", ".#.", "#.."], ":": ["...", ".#.", "...", ".#.", "..."], "/": ["..#", "..#", ".#.", "#..", "#.."], "X": ["#.#", "#.#", ".#.", "#.#", "#.#"],
  " ": ["...", "...", "...", "...", "..."]
};
const glyph = (ch) => (GL[ch] || GL[" "]).join("");
const textW = (t) => String(t).length * 4 - 1;
const R = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
const text = (g, x, y, t, col) => { t = String(t).toUpperCase(); for (let i = 0; i < t.length; i++) { const gl = glyph(t[i]); for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (gl[r * 3 + c] === "#") R(g, x + i * 4 + c, y + r, 1, 1, col); } };
const rtext = (g, xr, y, t, col) => text(g, xr - textW(t), y, t, col);
const cellOf = (CW, CH) => {
  let cell = 3;
  try { const mc = document.querySelector("#mapRoot canvas"); if (mc && mc.width) cell = Math.round(mc.getBoundingClientRect().width / mc.width); } catch (e) {}
  return Math.max(2, Math.min(cell || 3, Math.floor((Math.max(innerWidth, 320) - 60) / CW), Math.floor((Math.max(innerHeight, 400) - 200) / CH) || 2));
};
const n0 = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
// Stichtag des Vermieters (Fährtag + 3) als Kurzdatum, Kalender der Bibel: Tag 1 = 1. September
const due = (ferry) => { let n = (ferry || 30) + 3; for (const [m, len] of [["SEP", 30], ["OCT", 31], ["NOV", 30], ["DEC", 31]]) { if (n <= len) return m + " " + n; n -= len; } return "DEC 31"; };

// Zeilen des Blatts: [Spalte, Beschriftung, Betrag, Wortlaut, Art]
function rows(s) {
  const v = peek(s) || { cash: {}, slots: ["livvie"], kind: [] }, p = plan(s) || { out: {}, taken: 0, back: 0, mum: 0, short: 0 }, r = v.res;
  const L = [], RR = [];
  const c = v.cash || {};
  if (c.sock) L.push(["SOCK NOTES", c.sock + " B", "Mainland notes from " + nameOf(s, "rowan") + "'s sock. Already Bucks. They go as they are.", "cash"]);
  if (c.crew) L.push(["FERRY CREW", c.crew + " B", "Changed at the gangway, three coins for two Bucks, while the Second Chance was tied up.", "cash"]);
  if (c.dex) L.push(["DEX'S BUYER", c.dex + " B", "A collector on the mainland pays Mom directly. Dex took his commission first.", "cash"]);
  if (v.gid === true) L.push(["MR. PRYCE", "1 : 1", "Gideon changes coins one for one, no limit. A small favor, later. Only for what won't fit under the names.", "gid"]);
  if (v.gid === false) L.push(["MR. PRYCE", "NO", "Gideon's one for one. Crossed out.", "nogid"]);
  L.push(["NAMES", v.slots.length + " X 100", "A hundred Bucks a head a month at the harbor counter: " + v.slots.map(id => nameOf(s, id)).join(", ") + "." + (v.slots.indexOf("rowan") >= 0 ? " " + nameOf(s, "rowan") + "'s goes last" + (!r && room(s) < SLOT ? ", and only " + room(s) + " of his month is free." : ".") : ""), "names"]);
  if (!r) L.push(["IN THE TIN", n0((v.gift || 0) + (v.earn || 0)) + " SC", "Given: " + n0(v.gift || 0) + ". Earned: " + n0(v.earn || 0) + ". Coins still have to get past the arch.", "pot"]);
  else L.push(["THE TIN", "EMPTY", "Given: " + n0(v.gift || 0) + ". Earned: " + n0(v.earn || 0) + ". All of it went with the boat" + (r.back || r.mum ? ", except what's on the other lines." : "."), "pot"]);
  if (r) {
    L.push(["SENT", "800 B", "Gone with the boat: " + [r.out.cash ? r.out.cash + " in Bucks" : "", r.out.gid ? r.out.gid + " through Mr. Pryce" : "", r.out.slots ? r.out.slots + " under the names" : "", r.out.bursar ? r.out.bursar + " from the office" : ""].filter(Boolean).join(", ") + ".", "sent"]);
    if (r.mum) L.push(["FOR MOM, NEXT", n0(r.mum) + " SC", (r.taken > 0 ? "Given for Mom and couldn't get out this boat." : "Given for Mom, over the eight hundred.") + " It goes next month. It doesn't go in the other column.", "mum"]);
  } else L.push(["SHORT", p.short ? p.short + " B" : "NONE", p.short ? "If the boat went today, this much would come out of next year." + (p.mum || p.back ? " The tin holds more than the names can carry: a hundred a head." : "") : "If the boat went today, next year wouldn't be touched.", "short"]);
  RR.push(["MARCH", n0(YEAR0), "What she started the year with. In ink.", "year"]);
  if (v.miss) RR.push(["WARD", "-" + n0(v.miss), "Two days on the ward: no tables, no pay. Camille's idea, not hers.", "taken"]);
  if (r) {
    RR.push(["BOAT DAY", n0(base(r.day) - (v.miss || 0)), "What was in the column the morning of the boat.", "year"]);
    RR.push(["TAKEN", "-" + n0(r.taken), "Out of next year for the boat. In ink, and underlined.", "taken"]);
    if (r.back) RR.push(["BACK", "+" + n0(r.back), "Earned in the ten days and not needed. It went back in.", "back"]);
    RR.push(["NOW", n0(yearNow(s)), "What's in the column today.", "now"]);
  } else {
    RR.push(["NOW", n0(base(s.day) - (v.miss || 0)), "What's in the column today.", "now"]);
    RR.push(["IF TODAY", p.taken ? "-" + n0(p.taken) : "0", "In pencil, crossed out, written again: what the boat would take today.", "if"]);
  }
  // Anzeige: „Rowan“/„Vance“ wörtlich im Spielstand, ersetzt erst hier (wie alle Texte, sub() in _tail.html)
  const SB = (x) => { try { return typeof sub === "function" ? sub(String(x)) : String(x); } catch (e) { return String(x); } };
  const fix = (r) => r.map((c, i) => (i < 3 ? SB(c) : c));
  return { L: L.map(fix), R: RR.map(fix), kind: (v.kind || []).map(k => [SB(k[0]), SB(k[1])]) };
}

const CWD = 232, ROW_H = 9, COL_W = 104;
function layout(s) {
  const rw = rows(s), ky = 28 + Math.max(rw.L.length, rw.R.length) * ROW_H + 8;
  const tags = []; let x = 6, y = ky + 10;
  for (const [w] of rw.kind) { const tw = Math.min(textW(w) + 6, CWD - 12); if (x + tw > CWD - 6) { x = 6; y += 11; } tags.push({ x, y, w: tw, h: 9 }); x += tw + 3; }
  const H = Math.max(y + (rw.kind.length ? 15 : 14), ky + 22);
  return { rw, ky, tags, H };
}
const CLOSE = { x: CWD - 13, y: 2, w: 11, h: 11 };

function open(s) {
  if (!hasDOM) return Promise.resolve(null);
  return new Promise((resolve) => {
    const o = document.getElementById("overlay"); if (!o || !peek(s)) return resolve(null);
    let lay = layout(s); const CHT = lay.H;
    const HEAD = "HOME - 800 BY " + due((peek(s) || {}).ferry);
    const cell = cellOf(CWD, CHT);
    o.hidden = false;
    o.innerHTML = '<div style="max-width:min(96vw,' + Math.max(560, CWD * cell + 40) + 'px);margin:0 auto"><h2>Livvie\'s Sheet</h2>'
      + '<div id="lcCv"></div><p id="lcInfo" style="height:4.6em;overflow-y:auto;margin:12px 0 6px"></p></div>';
    const c = document.createElement("canvas"); c.width = CWD; c.height = CHT; const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
    c.style.cssText = "display:block;margin:0 auto;image-rendering:pixelated;cursor:pointer;touch-action:none;width:" + CWD * cell + "px;height:" + CHT * cell + "px;box-shadow:0 0 0 3px " + C.frame + ",0 0 0 6px " + C.doorL + ",0 0 0 9px " + C.frame;
    c.dataset.ppPx = "aus";
    document.getElementById("lcCv").appendChild(c);
    const info = (t) => { const el = document.getElementById("lcInfo"); if (el) el.innerHTML = t; };
    const at = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * CWD, (e.clientY - r.top) / r.height * CHT]; };
    const st = { hover: null, pick: null, blink: 0, hoverX: false };
    // Trefferflächen: Zeilen (ganze Spaltenbreite, 9 px hoch), Namenskästchen, Schließen
    const hits = () => { const out = [];
      lay.rw.L.forEach((r, i) => out.push({ k: "L" + i, x: 4, y: 26 + i * ROW_H, w: COL_W + 8, h: ROW_H, say: r[0] + ": " + r[2] }));
      lay.rw.R.forEach((r, i) => out.push({ k: "R" + i, x: 120, y: 26 + i * ROW_H, w: COL_W + 8, h: ROW_H, say: r[0] + ": " + r[2] }));
      lay.tags.forEach((t, i) => out.push({ k: "K" + i, x: t.x, y: t.y, w: t.w, h: t.h, say: lay.rw.kind[i][0] + ": " + lay.rw.kind[i][1] }));
      return out; };
    const hitAt = (x, y) => hits().find(h => x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) || null;
    const inClose = (x, y) => x >= CLOSE.x && x < CLOSE.x + CLOSE.w && y >= CLOSE.y && y < CLOSE.y + CLOSE.h;
    const draw = () => {
      R(g, 0, 0, CWD, CHT, C.door);
      for (let y = 0; y < CHT; y += 6) R(g, 0, y, CWD, 1, C.doorL);
      R(g, 2, 2, CWD - 4, CHT - 4, C.K); R(g, 3, 3, CWD - 6, CHT - 6, C.paper);
      R(g, 3, CHT - 4, CWD - 6, 1, C.paperD);
      for (let y = 25; y < CHT - 4; y += ROW_H) R(g, 3, y, CWD - 6, 1, C.rule);
      R(g, 116, 14, 1, lay.ky - 12, C.pencilL);                                      // Bleistiftlinie zwischen den Spalten
      text(g, 8, 6, HEAD, C.pencil); text(g, 122, 6, "NEXT YEAR", C.pencil);
      R(g, 8, 13, textW(HEAD), 1, C.pencil); R(g, 122, 13, textW("NEXT YEAR"), 1, C.pencil);
      text(g, 8, 17, "BUCKS AND COINS", C.pencilL); text(g, 122, 17, "SC", C.pencilL);
      const row = (r, i, x0, k) => { const y = 26 + i * ROW_H + 2, sel = st.pick === k, hov = st.hover === k;
        if (sel || hov) { const hw = Math.min(COL_W + 8, CWD - 3 - (x0 - 2));                 // rechte Spalte: nicht über den Papierrand
          R(g, x0 - 2, y - 2, hw, ROW_H - 1, sel ? (st.blink % 2 ? C.sel : C.hov) : C.hov); R(g, x0 - 1, y - 1, hw - 2, ROW_H - 3, C.paper); }
        const col = r[3] === "short" && /B$/.test(r[1]) ? C.red : r[3] === "nogid" ? C.dim : C.pencil;
        text(g, x0, y, r[0], col); rtext(g, x0 + COL_W, y, r[1], r[3] === "taken" ? C.red : col);
        if (r[3] === "if" && r[1] !== "0") { R(g, x0 + COL_W - textW(r[1]) - 1, y + 2, textW(r[1]) + 2, 1, C.red); }
        if (r[3] === "nogid") R(g, x0 - 1, y + 2, textW(r[0]) + 2, 1, C.pencil);
        if (r[3] === "taken") R(g, x0 + COL_W - textW(r[1]), y + 6, textW(r[1]), 1, C.red);
      };
      lay.rw.L.forEach((r, i) => row(r, i, 8, "L" + i));
      lay.rw.R.forEach((r, i) => row(r, i, 122, "R" + i));
      // Spalte der Freundlichkeiten
      R(g, 3, lay.ky - 1, CWD - 6, 1, C.pencilL);
      text(g, 8, lay.ky + 2, lay.rw.kind.length ? "KIND" : "KIND - NOTHING YET", C.green);
      lay.tags.forEach((t, i) => { const k = "K" + i, sel = st.pick === k, hov = st.hover === k;
        R(g, t.x - 1, t.y - 1, t.w + 2, t.h + 2, sel ? (st.blink % 2 ? C.sel : C.hov) : hov ? C.hov : C.K);
        R(g, t.x, t.y, t.w, t.h, C.tag); R(g, t.x, t.y + t.h - 1, t.w, 1, C.tagD);
        const nm = String(lay.rw.kind[i][0]).toUpperCase(), max = Math.floor((t.w - 4) / 4);
        text(g, t.x + 3, t.y + 2, nm.length > max ? nm.slice(0, max) : nm, C.pencil); });
      // Schließen
      R(g, CLOSE.x, CLOSE.y, CLOSE.w, CLOSE.h, st.hoverX ? C.hov : C.K); R(g, CLOSE.x + 1, CLOSE.y + 1, CLOSE.w - 2, CLOSE.h - 2, C.paperD);
      text(g, CLOSE.x + 4, CLOSE.y + 3, "X", C.pencil);
    };
    const show = () => { const k = st.pick || st.hover; const h = k ? hits().find(x => x.k === k) : null;
      info(h ? esc(h.say) : "Her sheet from the inside of the wardrobe door. Point at a line or a name."); };
    c.onpointermove = (e) => { const [x, y] = at(e); const h = hitAt(x, y), k = h ? h.k : null, hx = inClose(x, y);
      if (k !== st.hover || hx !== st.hoverX) { st.hover = k; st.hoverX = hx; show(); draw(); } };
    c.onpointerleave = () => { st.hover = null; st.hoverX = false; show(); draw(); };
    c.onpointerdown = (e) => { const [x, y] = at(e);
      if (inClose(x, y)) { end(); return; }
      const h = hitAt(x, y); if (!h) { st.pick = null; show(); draw(); return; }
      st.pick = st.pick === h.k ? null : h.k; snd("ui_click", 0.3, st.pick ? 1.05 : 0.9); show(); draw(); };
    const outside = (e) => { if (e.target === o) end(); };
    const key = (e) => { if (e.key === "Escape") { e.preventDefault(); end(); } };
    const timer = setInterval(() => { if (!st.pick) return; st.blink++; draw(); }, 400);
    let done = false;
    function end() { if (done) return; done = true; clearInterval(timer); snd("discard", 0.25, 0.9); document.removeEventListener("keydown", key, true);
      o.removeEventListener("pointerdown", outside); o.hidden = true; o.innerHTML = ""; if (window.__ppLcol) window.__ppLcol._live = false; resolve(true); }
    document.addEventListener("keydown", key, true); o.addEventListener("pointerdown", outside);
    snd("booster_strip", 0.3, 1.1);
    show(); draw();
    const scr = (x, y) => { const r = c.getBoundingClientRect(); return [r.left + (x + 0.5) / CWD * r.width, r.top + (y + 0.5) / CHT * r.height]; };
    window.__ppLcol = { _live: true,
      rows: () => JSON.parse(JSON.stringify(lay.rw)),
      hit: (k) => { const h = hits().find(x => x.k === k); return h ? scr(h.x + h.w / 2, h.y + h.h / 2) : null; },
      close: () => scr(CLOSE.x + CLOSE.w / 2, CLOSE.y + CLOSE.h / 2),
      pick: () => st.pick, info: () => (document.getElementById("lcInfo") || {}).textContent || "" };
  });
}

// ═══════════════ Auf der Karte (nur im Browser) ═══════════════
if (!hasDOM) return;
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; c.setAttribute("data-pp-px", "aus"); return c; };
const FILL = (c, P) => { const g = c.getContext("2d"); return (x, y, w, h, k) => { g.fillStyle = P[k]; g.fillRect(x, y, w, h); }; };
// Hutschachteln (14 × 22): drei runde Schachteln gestapelt, Deckelrand, Kordel; Etikett weiß (vorher) oder Livvies Kassenbon-Etikett
const HW = 14, HH = 22;
const H_DAY = { k: "#12101f", a: "#c0141c", A: "#ef2929", b: "#2d4362", B: "#405f8c", c: "#3b9159", C: "#5b9438", w: "#fff8e8", W: "#ebdcc1", p: "#323232", y: "#ffdd00", r: "#c0141c" };
function paintHats(c, P, labels) {
  const f = FILL(c, P); c.getContext("2d").clearRect(0, 0, HW, HH);
  const box = (y, h, x0, w, d, l) => { f(x0, y, w, h, "k"); f(x0 + 1, y + 1, w - 2, h - 2, d); f(x0 + 1, y + 1, w - 2, 1, l); f(x0, y + 2, w, 1, "k"); };
  box(14, 8, 0, 14, "b", "B"); box(7, 8, 1, 12, "a", "A"); box(1, 7, 2, 10, "c", "C");
  // Etiketten
  const tag = (x, y) => { f(x, y, 5, 3, "w"); if (labels) { f(x + 1, y + 1, 3, 1, "p"); f(x + 4, y, 1, 1, "y"); } else f(x, y + 2, 5, 1, "W"); };
  tag(4, 17); tag(4, 10); tag(4, 4);
  f(11, 9, 1, 4, "y"); f(12, 11, 1, 1, "y");                                               // Kordel
}
// Mamas Blechdose (8 × 8) auf dem Tresen: Blech mit Deckel, Schlitz; nach der Sammlung ein Zettel daran
const TW = 8, TH = 8;
const T_DAY = { k: "#12101f", t: "#7e7d9b", T: "#c5b7a0", d: "#59606e", w: "#fff8e8", p: "#323232", r: "#c0141c" };
function paintTin(c, P, note) {
  const f = FILL(c, P); c.getContext("2d").clearRect(0, 0, TW, TH);
  f(0, 2, 8, 6, "k"); f(1, 3, 6, 4, "t"); f(1, 3, 6, 1, "T"); f(0, 1, 8, 2, "k"); f(1, 1, 6, 1, "T"); f(3, 1, 2, 1, "d");
  f(2, 5, 4, 1, "r");
  if (note) { f(5, 4, 3, 4, "w"); f(6, 5, 1, 1, "p"); f(6, 6, 1, 1, "p"); }
}
// Postkartenständer (10 × 24): Drahtständer mit vier Reihen Karten; alt (Meer und Insel, verblasst) oder Livvies Satz (Kassenbon-Weiß, Bleistift, ein Gelb)
const PW = 10, PH = 24;
const P_DAY = { k: "#12101f", i: "#59606e", s: "#89abdc", S: "#405f8c", g: "#3b9159", w: "#fff8e8", W: "#ebdcc1", p: "#323232", y: "#ffdd00", r: "#c0141c" };
function paintCards(c, P, hers) {
  const f = FILL(c, P); c.getContext("2d").clearRect(0, 0, PW, PH);
  f(4, 2, 2, 22, "i"); f(2, 22, 6, 2, "k"); f(4, 0, 2, 2, "k");
  for (let r = 0; r < 4; r++) { const y = 2 + r * 5;
    for (const x of [0, 6]) { f(x, y, 4, 4, "k");
      if (hers) { f(x + 1, y + 1, 2, 2, "w"); f(x + 1, y + 2, 2, 1, (r + x) % 3 ? "p" : "y"); }
      else { f(x + 1, y + 1, 2, 1, "s"); f(x + 1, y + 2, 2, 1, r % 2 ? "g" : "S"); } } }
}
const cv = {}; let sig = "-";
const MAPS = { hats: { name: "Maison Topdeck", px: 98, foot: 158 }, tin: { map: "commons__0", px: 16 * 16 + 27, foot: 13 * 16 + 20, lift: 18 }, cards: { map: "gate__1", px: 262, foot: 112 } };
const redraw = () => {
  const s = cur(null); if (!s || !cv.hats) return;
  const k = [STORY.columns.labels(s) ? 1 : 0, STORY.columns.tin(s) ? 1 : 0, STORY.columns.cards(s) ? 1 : 0].join("");
  if (k === sig) return; sig = k;
  paintHats(cv.hats, H_DAY, k[0] === "1"); cv.hats.ppVer = (cv.hats.ppVer || 0) + 1;
  if (cv.tin) { const g = cv.tin.getContext("2d"); g.clearRect(0, 0, TW, TH + MAPS.tin.lift); const t = mk(TW, TH); paintTin(t, T_DAY, k[1] === "1"); g.drawImage(t, 0, 0); cv.tin.ppVer = (cv.tin.ppVer || 0) + 1; }
  if (cv.cards) { paintCards(cv.cards, P_DAY, k[2] === "1"); cv.cards.ppVer = (cv.cards.ppVer || 0) + 1; }
};
(window.ppWorldPatches = window.ppWorldPatches || []).push((D) => {
  if (!D || !D.maps || !D.names || !D.ometa || D.__livvieCols) return D;
  D.__livvieCols = true;
  const add = (name, meta) => { const i = D.names.length; D.names.push(name); D.ometa.push(meta); return i; };
  let HM = null; for (const [id, m] of Object.entries(D.maps)) if (m && m.inside && m.name === MAPS.hats.name) HM = id;
  const mh = HM && D.maps[HM];
  if (mh && Array.isArray(mh.objs)) { cv.hats = mk(HW, HH); paintHats(cv.hats, H_DAY, false);
    const i = add("tinka_hatboxes", [0, 0, HW, HH, 0, 0, 0, 0, HW >> 1, null, null, cv.hats]); mh.objs.push([i, MAPS.hats.px, MAPS.hats.foot]); }
  const mt = D.maps[MAPS.tin.map];
  if (mt && Array.isArray(mt.objs)) { cv.tin = mk(TW, TH + MAPS.tin.lift); const t = mk(TW, TH); paintTin(t, T_DAY, false); cv.tin.getContext("2d").drawImage(t, 0, 0);
    const i = add("mama_tin", [0, 0, TW, TH + MAPS.tin.lift, 0, 0, 0, 0, TW >> 1, null, null, cv.tin]); mt.objs.push([i, MAPS.tin.px, MAPS.tin.foot]); }
  const mc = D.maps[MAPS.cards.map];
  if (mc && Array.isArray(mc.objs)) { cv.cards = mk(PW, PH); paintCards(cv.cards, P_DAY, false);
    const i = add("store_postcards", [0, 0, PW, PH, 0, 0, 0, 0, PW >> 1, null, null, cv.cards]); mc.objs.push([i, MAPS.cards.px, MAPS.cards.foot]); }
  sig = "-"; try { redraw(); } catch (e) {}
  return D;
});
setInterval(() => { try { redraw(); } catch (e) {} }, 1000);
})(defineWorld, defineScene);
</script>
