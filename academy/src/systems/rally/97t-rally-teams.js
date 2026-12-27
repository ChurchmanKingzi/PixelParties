<script>/* 97t-rally-teams.js */
// TOWN RALLY: RAHMEN, TEAMS AUF DER KARTE, FINALE (Spielgestalter 6./7.12.2026). Kern und Schnittstelle: 97-rally.js (STORY.rally = RL).
//   · rl_notice (Ereignis ab 14:00, nach den Touren): Nachricht aufs Telefon. rl_start (ab 15:50): Inya holt Rowan ab (sie hat gehört,
//     dass in Dreierteams gespielt wird, und will gewinnen; Spielgestalter 8.12.2026), Rowan auf dem Market Square, Bürgermeister Pelletier lost
//     die Teams aus einem Hummerkorb (ausdrücklich alle Kragenfarben gemischt; Teamnamen sind Fische: RL.FISH), Petra Nyqvist führt das
//     Register und teilt die Laufzettel aus. Regeln kurz und in der Welt. Rallye-Deck (RL.init), Laufzettel (fx rl:sheet), Victoria und
//     Ashton folgen (follow_victoria / follow_ashton), Phase „on“, Uhr 16:00.
//   · Begleiter rl_tv / rl_ta: Lage (Murmeln, Münzen, gescheiterte Station, Uhr) + Hinweis auf eine offene Station (aus RL.STATIONS:
//     Victoria liest die Rätselzeile und deutet den Ort, Ashton tippt auf den Gastgeber) + Charakterzeile.
//   · Andere Teams auf der Karte (RL.npc): die fünf Rivalen ziehen mit der Uhr (Murmelschritt = Index in ROUTE) von Ort zu Ort, je eigene
//     Szene rl_tm_<team> mit Sticheleien und Hinweisen; vier weitere Teams stehen fest (kurze Szene). Tomi (Tafel, Wetten), Petra
//     (Register), Mayor Pelletier stehen am Platz. Alle anderen Plätze der First-Years ruhen während der Rallye (HIDE unten).
//   · rl_finale (Ereignis nach der 5. Murmel): Team-Gauntlet am Market Square. Fest: Ashton verliert gegen Georgie, Victoria gewinnt gegen
//     Sunny; Rowan spielt ECHT gegen Gideon (RL.DUEL, Deck rally_gideon). Jede verlorene Partie: s.rally.pen += RL.LOSS_PEN (auch Ashtons,
//     wie bei den anderen Teams: deren Gesamtzeit = TEAMS[k].arr + miss × MISS_PEN + (3 − fin) × LOSS_PEN; Rowan: RL.score, 97-rally.js). Danach Tafel (fx rl:final), Siegerehrung
//     (Preise nach Platz, PRIZE), Petra stellt den Island Pass aus und Rowan setzt den ersten Stempel am Häuschen des Platzes (TR.stampAnim),
//     Rest-Münzen am Preistisch, RL.keep, town_shops_open, Begleiter weg, Phase „done“, Uhr 20:30.
//   · TAGESPLAN: Während RL.live wartet jedes andere Ereignis (W.events, Hülle unten); das Gebiet ist auf die Stadt begrenzt
//     (window.ppZoneExtra, Haken in _tail.html zoneRule); das Abendessen der Commons (Tag 2) gibt es nach der Rallye bis 22:00.
(function (world, scene) {
const W = STORY.world, L = W.locations, RL = STORY.rally;
if (!RL || !RL.TEAMS) return;
const TR = () => STORY.travel || {};
const HM = (h, m) => h * 60 + (m || 0);
const CC_ = (s, w) => w == null ? true : typeof w === "function" ? !!w(s) : (typeof cmpCond === "function" ? cmpCond(s, w) : true);
const DA = () => (typeof DATA !== "undefined" && DATA.alias) || {};
const N = (text, o) => Object.assign({ text }, o || {});
const SAY = (id) => (text, o) => Object.assign({ say: id, text, alias: DA()[id] }, o || {});
const ME = (text) => ({ say: "rowan", text }), TH = (t) => ({ think: t });
const V = SAY("victoria"), A = SAY("ashton");
const met = (s, id) => !!((s && s.flags) || {})["met_" + id];
const first = (id) => (typeof DATA !== "undefined" && DATA.people[id] && DATA.people[id].first) || (W.cast[id] && W.cast[id].name) || id;
// Name in Erzähltext: bekannt → Vorname, sonst die Bezeichnung („the boy with a tablet“)
const who = (s, id) => met(s, id) ? first(id) : "the " + String(DA()[id] || "student").replace(/^./, (c) => c.toLowerCase());
const Who = (s, id) => { const t = who(s, id); return t.charAt(0).toUpperCase() + t.slice(1); };
// Wie gut kennt Rowan eine Figur (Spielstand, Spielgestalter 8.12.2026: Vorstellen und Beschreiben nur, wo man sich noch nicht kennt)?
//   0 = noch nie gesprochen (Beschreibung, Vorstellung, MET), 1 = flüchtig (kein Vorstellen mehr), 2 = gut bekannt: mindestens zwei
//   eigene Gesprächsszenen (ohne Ambient-Zeilen) oder Zuneigung mindestens 5 über dem Startwert (wie im People-Fenster).
const AFF0 = (id) => { const A = (typeof DATA !== "undefined" && DATA.startAff) || {}; return A[id] != null ? A[id] : A["default"] != null ? A["default"] : 8; };
const AFFV = (s, id) => AFF0(id) + ((((s && s.vars) || {})["aff_" + id]) || 0);
const SCN = (s, id) => { const re = new RegExp("(^|_)" + id + "(_|@|$)"); return Object.keys((s && s.scenesDone) || {}).filter(k => !/^amb_/.test(k) && !/^rl_/.test(k) && re.test(k)).length; };
const KNOW = (s, id) => !met(s, id) ? 0 : (SCN(s, id) >= 2 || AFFV(s, id) - AFF0(id) >= 5) ? 2 : 1;
// Stand zu Beginn der Szene festhalten (KN_SNAP als erster Schritt): sonst liefe nach einem MET(...) mitten in der Szene auch der
// Zweig „kennt ihn schon“ (doppelte Zeilen). Verzweigungen in Szenen mit KN_SNAP fragen MT/KN, nicht met.
const KN_IDS = ["ashton", "victoria", "tomi", "inya", "eberhart", "anni", "petra", "augustin", "gideon", "livvie", "noor", "magnus", "baylee", "sunny", "georgie", "freya", "marit", "jessica", "nathan", "pippa"];
const KN_SNAP = { run: (s) => { s.vars = s.vars || {}; const o = {}; for (const id of KN_IDS) o[id] = KNOW(s, id); s.vars.rl_kn = o; } };
const KN = (s, id) => { const o = ((s && s.vars) || {}).rl_kn; return o && o[id] != null ? o[id] : KNOW(s, id); };
const MT = (s, id) => KN(s, id) > 0;
const NOTMET = (id) => (s) => !MT(s, id), MET_ = (id) => (s) => MT(s, id);
const K_ = (id, n) => (s) => KN(s, id) === n;
// Erzählte Reaktion: die Figuren stehen für die Dauer der Zeile(n) auf der Bühne (Spielgestalter 8.12.2026)
// X(cond, step): Schritt nur, wenn cond (und seine eigene Bedingung) gilt
const X = (cond, st) => Object.assign({}, st, { when: st.when ? ((s) => cond(s) && CC_(s, st.when)) : cond });
const SHOW = (ids, n, cond) => Object.assign({ show: ids, for: n || 1 }, cond ? { when: cond } : {});
const step =(s) => Math.max(0, Math.min(7, Math.floor((((s && s.minutes) || 0) - RL.START) / RL.STEP)));
const theirs = (s, k) => ((RL.TEAMS[k] || {}).m || [])[step(s)] || 0;
const mine = (s) => RL.marbles(s);
const AUC = (s) => RL.sst(s, "auction");
const WORD = (n) => ["none", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][n] || String(n);
const sfxS = (n, v, d) => { try { if (d) setTimeout(() => { try { sfx(n, v); } catch (e) {} }, d); else sfx(n, v); } catch (e) {} };

// ═══════════ Teamnamen (gelost, aus dem Hummerkorb) ═══════════
RL.FISH = { rowan: "Herrings", inya: "Gulls", gideon: "Eels", magnus: "Marlins", georgie: "Crabs", jessica: "Oysters",
  branden: "Sprats", fiona: "Squids", tobias: "Groupers", sammy: "Anchovies", maisie: "Lobsters", rana: "Urchins" };
// Tafel: Fischname, dazu die Vornamen aller drei
RL.teamLabel = (k) => { const t = RL.TEAMS[k]; if (!t) return k; const s = (typeof S !== "undefined" && S) || null;
  if (k === "rowan") return "The Herrings · " + ((s && s.vars && s.vars.pn) || "Dexter") + ", Victoria, Ashton";
  // alle drei: der Bürgermeister hat bei der Auslosung jeden Namen laut verlesen (Spielgestalter 8.12.2026)
  return "The " + RL.FISH[k] + " · " + (t.members || []).map(first).join(", "); };
RL.FIRST_YEARS = [].concat(...Object.values(RL.TEAMS).map(t => t.members || [])).concat(["tomi", "freddie"]).filter(id => id !== "rowan");

// ═══════════ Plätze der Teams ═══════════
// Gruppen zu dritt nebeneinander (x, x+1, x+2 in Zeile y); jede Zelle geprüft: begehbar, keine Tür, keine Stelle, nicht auf Plätzen
// der Stationsgastgeber (Abel, Dunstan, Leo/Luz, Nell, Merrick …) und nicht auf Tagesplätzen, die um 16 Uhr an einem Dienstag gelten.
const SPOT = {
  quay: ["harbor", "harbour", 20, 40], fishA: ["fish_market", "harbour", 26, 22], fishB: ["fish_market", "harbour", 18, 23],
  fishC: ["fish_market", "harbour", 30, 23], fishD: ["fish_market", "harbour", 34, 25], fishE: ["fish_market", "harbour", 27, 28],
  arcade: ["arcade", "harbour", 61, 27], card: ["card_shop", "town_north", 30, 35], center: ["main_street", "town_north", 52, 17],
  msouth: ["main_street", "town_north", 34, 42], slip: ["w_slip", "shipyard", 20, 42], customs: ["w_customs", "shipyard", 53, 14],
  yard: ["w_slip", "shipyard", 35, 28], well: ["w_well_court", "old_lanes", 24, 38], lanes: ["w_well_court", "old_lanes", 24, 18],
  square: ["w_market", "market", 50, 23], net: ["w_net_green", "fishers_row", 20, 25], church: ["w_graveyard", "church_hill", 36, 27],
};
// Rivalen: Ort je Murmelschritt (0 = 16:00 … 4 = 18:40; ab der fünften Murmel spielt das Finale). Schritt 3 = gleich nach der Auktion.
const ROUTE = {
  inya: ["quay", "slip", "well", "fishA", "card"],
  gideon: ["square", "customs", "card", "fishB", "lanes"],
  magnus: ["arcade", "center", "quay", "fishC", "customs"],
  georgie: ["lanes", "arcade", "square", "fishD", "quay"],
  jessica: ["center", "well", "customs", "fishE", "arcade"],
};
const STILL = { branden: "net", fiona: "church", tobias: "msouth", sammy: "yard" };
RL.TEAM_SPOT = SPOT; RL.TEAM_ROUTE = ROUTE; RL.TEAM_STILL = STILL;
const putTeam = (k, key, cond, tag) => { const sp = SPOT[key], t = RL.TEAMS[k]; if (!sp || !t) return;
  t.members.forEach((id, j) => RL.npc(id, sp[0], [sp[1], sp[2] + j, sp[3]], "rl_tm_" + k, cond, { tag })); };
for (const [k, r] of Object.entries(ROUTE)) r.forEach((key, i) => putTeam(k, key, (s) => RL.on(s) && step(s) === i, "s" + i));
for (const [k, key] of Object.entries(STILL)) putTeam(k, key, (s) => RL.on(s), "still");
// Am Platz: Tomi an der Tafel (Punktestand, Wetten), Petra mit dem Register, der Bürgermeister am Musikpavillon
RL.npc("tomi", "w_market", ["market", 30, 23], "rl_tomi", (s) => RL.on(s));
RL.npc("petra", "w_market", ["market", 26, 23], "rl_petra", (s) => RL.on(s));
RL.npc("augustin", "w_market", ["market", 47, 23], "rl_mayor", (s) => RL.on(s));
// ═══════════ Die Rallye-Tafel auf dem Market Square (Sprite) ═══════════
// Tomis Tafel steht während der Rallye und am Abend danach (Endstand) vor dem Uhrturm, Kacheln 27–28 in Reihe 21; davor, auf
// Kachel 28/22, liest man sie (Stelle unten). Gezeichnet wie die Ladder-Tafel auf dem Quad (50-orientation.js): kleine Leinwand,
// Tag- und Nachtfassung, Farben aus der Palette. Ein- und ausgeblendet über map-states.js (Kartenzustand „rl_board“ der Karte
// market): das Flag rl_board folgt dem Rallye-Zustand (BOARD_UP), auch bei Spielständen aus der Zeit vor der Tafel.
const BOARD_UP = (s) => !!s && (RL.live(s) || (RL.done(s) && s.day === RL.DAY));
const RB_DAY = { k: "#12101f", W: "#6e4421", w: "#3a2412", l: "#9d612f", s: "#1a4128", d: "#0f2412", c: "#e6e6e6", a: "#a8a8a8", y: "#ffd966" };
const RB_NIGHT = { k: "#170b28", W: "#393123", w: "#170b28", l: "#4a2a10", s: "#0f2412", d: "#12101f", c: "#7e7d9b", a: "#3e3e51", y: "#686868" };
const RB_ROWS = [[5, 3], [4, 2], [6, 4], [3, 1], [5, 2], [4, 0]];   // je Zeile: Länge des Teamnamens, ausgefüllte Murmelkreise
const boardCanvas = (night) => {
  const c = document.createElement("canvas"); c.width = 32; c.height = 50; c.setAttribute("data-pp-px", "aus");
  const g = c.getContext("2d"), C = night ? RB_NIGHT : RB_DAY, p = (x, y, w, h, k) => { g.fillStyle = C[k]; g.fillRect(x, y, w, h); };
  p(3, 40, 3, 10, "k"); p(4, 40, 1, 9, "W"); p(26, 40, 3, 10, "k"); p(27, 40, 1, 9, "W");                     // Beine
  p(0, 0, 32, 41, "k"); p(1, 1, 30, 39, "W"); p(1, 1, 30, 1, "l"); p(1, 1, 1, 39, "l"); p(30, 2, 1, 38, "w"); p(2, 39, 29, 1, "w");   // Rahmen
  p(3, 3, 26, 32, "s"); p(3, 3, 26, 1, "d"); p(3, 3, 1, 32, "d");                                              // Schiefer
  p(6, 5, 4, 1, "y"); p(11, 5, 6, 1, "y"); p(18, 5, 7, 1, "y"); p(5, 7, 22, 1, "a");                          // Überschrift, Strich
  RB_ROWS.forEach(([n, full], i) => { const y = 10 + i * 4; p(5, y, n, 1, "c");                               // Teamname
    for (let j = 0; j < 5; j++) { const x = 12 + j * 3; p(x, y - 1, 2, 2, j < full ? "c" : "a"); if (j >= full) p(x, y - 1, 1, 1, "s"); } });   // Murmelkreise
  p(3, 35, 26, 1, "l"); p(3, 36, 26, 1, "w"); p(20, 34, 3, 1, "c");                                            // Kreideleiste, Kreide
  return c;
};
if (typeof window !== "undefined" && typeof document !== "undefined") {
  window.ppWorldPatches = window.ppWorldPatches || [];
  window.ppWorldPatches.push((D) => {
    const m = D && D.maps && D.maps.market;
    if (!m || !D.names || !D.ometa || D.__rallyBoard || !Array.isArray(m.objs)) return D; D.__rallyBoard = true;
    const i = D.names.length; D.names.push("rally_board");
    D.ometa.push([0, 0, 32, 50, 2, 1, 0, 0, 16, null, null, boardCanvas(false)]);
    if (D.ometaP && D.ometaP[4]) D.ometaP[4][i] = [0, 0, 32, 50, 2, 1, 0, 0, 16, null, null, boardCanvas(true)];
    m.states = m.states || {};
    m.states.rl_board = { drop: [], add: [[i, 28 * 16, 22 * 16]], free: [], shut: [[27, 21], [28, 21]] };
    return D;
  });
  // Flag nachziehen (map-states.js vergleicht die Flags zweimal je Sekunde)
  setInterval(() => { try { if (typeof S === "undefined" || !S || !S.flags) return; const want = BOARD_UP(S);
    if (want && !S.flags.rl_board) S.flags.rl_board = true; else if (!want && S.flags.rl_board) delete S.flags.rl_board; } catch (e) {} }, 500);
}
// Tafel lesen: während der Rallye der Zwischenstand (RL.SPOTS, nur solange RL.on), am Abend danach der Endstand
RL.SPOTS.push(() => [{ id: "rl:board", label: "The rally scoreboard", map: "market", tx: 28, ty: 22, act: () => RL.board() }]);
if (typeof window !== "undefined") { window.ppSpotProviders = window.ppSpotProviders || [];
  window.ppSpotProviders.push(() => { let s = null; try { s = S; } catch (e) { return []; }
    if (!s || !RL.done(s) || s.day !== RL.DAY) return [];
    return [{ id: "rl:board_final", label: "The rally scoreboard: final times", map: "market", tx: 28, ty: 22, act: () => { try { RL.FX["rl:final"](); } catch (e) {} } }]; }); }

// ═══════════ Während der Rallye: andere Plätze der First-Years ruhen, kein anderes Ereignis, nur die Stadt ═══════════
const FY = new Set(RL.FIRST_YEARS);
const hideOthers = () => {
  for (const l of Object.values(L)) for (const o of l.objects || []) {
    if (!o || o._rl || !FY.has(o.sprite) || /^rl_/.test(String(o.id))) continue;
    const w = o.when; o._rl = true;
    o.when = (s) => !RL.live(s) && (typeof w === "function" ? !!w(s) : (w == null ? true : CC_(s, w)));
  }
};
const holdEvents = () => {
  for (const ev of W.events || []) {
    if (!ev || ev._rl || /^rl_/.test(String(ev.id || ev.scene))) continue;
    const w = ev.when; ev._rl = true;
    ev.when = (s) => !RL.live(s) && (w == null ? true : typeof w === "function" ? !!w(s) : CC_(s, w));
  }
};
holdEvents();
if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("load", () => { try { holdEvents(); hideOthers(); } catch (e) { console.warn("[Rallye] Teams", e); } });
// Gebiet: nur Port Mulligan (Haken window.ppZoneExtra in _tail.html zoneRule)
const TOWN_MAPS = new Set(["town_north", "harbour", "old_lanes", "church_hill", "terraces", "market", "shipyard", "fishers_row"]);
if (typeof window !== "undefined") window.ppZoneExtra = (s) => RL.live(s)
  ? { ok: (m) => TOWN_MAPS.has(String(m || "").replace(/__\d+$/, "")), say: "Not now. The rally is in town, and Victoria has the sheet." } : null;
// Kalender: Termin am Tag 2
if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("load", () => { try {
  if (Array.isArray(window.ppDates) && !window.ppDates.some(d => d && d.short === "Town Rally"))
    window.ppDates.push({ day: 2, at: "16:00", title: "Town Rally: the first-years are drawn into teams on the Market Square in Port Mulligan", short: "Town Rally", place: "w_market", known: (s) => s.day >= 2 });
} catch (e) {} });
// Abendessen der Commons (45-days.js, Tag 2 sonst 18:00–19:30): nach der Rallye bis 22:00 nachholen
const LATE_SUP = (s) => s.day === RL.DAY && RL.done(s) && s.minutes >= RL.END && s.minutes < HM(22);
if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("load", () => { try {
  for (const o of (L.commons_kitchen && L.commons_kitchen.objects) || []) {
    if (o.sprite !== "odalys" || o.scene !== "commons_supper" || o._rlsup || typeof o.when !== "function") continue;
    const w = o.when, m = /_m$/.test(String(o.id)); o._rlsup = true;
    o.when = (s) => !!w(s) || (LATE_SUP(s) && met(s, "odalys") === m);
  }
} catch (e) {} });

// ═══════════ fx: Laufzettel zeigen und warten, Endtafel, erster Stempel ═══════════
const waitOverlay = () => new Promise((res) => { const o = document.getElementById("overlay"); if (!o) return res();
  const t = setInterval(() => { if (o.hidden || !o.innerHTML) { clearInterval(t); res(); } }, 120); });
RL.fx("rl:sheet", async () => { if (typeof document === "undefined") return; RL.sheet(); await waitOverlay(); });
RL.fx("rl:board", async () => { if (typeof document === "undefined") return; RL.board(); await waitOverlay(); });
RL.fx("rl:stamp", async () => { const T = TR(); try { if (T.stampAnim && typeof S !== "undefined" && S && S.pass && S.pass.st && !Object.keys(S.pass.st).length) await T.stampAnim("w_market"); } catch (e) { console.warn("[Rallye] Stempel", e); } });
// Gesamtzeit je Team: Einlauf (Minuten ab 16:00) + MISS_PEN je Fehlversuch + LOSS_PEN je verlorener Finalpartie; Rowan: RL.score
RL.partsOf = (s, k) => {
  if (k === "rowan") return { arr: Math.min(RL.NEED, RL.marbles(s)) * RL.STEP, miss: RL.misses(s), lost: Math.round(((s.rally && s.rally.pen) || 0) / RL.LOSS_PEN) };
  const t = RL.TEAMS[k]; return { arr: t.arr || 0, miss: t.miss || 0, lost: 3 - (t.fin || 0) }; };
RL.totalOf = (s, k) => { if (k === "rowan") return RL.score(s); const p = RL.partsOf(s, k); return p.arr + p.miss * RL.MISS_PEN + p.lost * RL.LOSS_PEN; };
RL.standings = (s) => Object.keys(RL.TEAMS).map(k => ({ k, t: RL.totalOf(s, k) })).sort((a, b) => a.t - b.t || (a.k === "rowan" ? -1 : b.k === "rowan" ? 1 : 0));
RL.rank = (s) => RL.standings(s).findIndex(r => r.k === "rowan") + 1;
const esc_ = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" })[c]);
RL.fx("rl:final", async () => {
  if (typeof document === "undefined" || typeof S === "undefined" || !S) return;
  const o = document.getElementById("overlay"); if (!o) return;
  RL.sheet(); o.hidden = true;   // Stil der Laufzettel (97-rally.js) laden
  let h = "<div class=\"rlSheet\"><h2>Town Rally · Final times</h2><p class=\"sub\">Petra Nyqvist's register, copied onto the board by Tomi: the town clock when a team ran in with five marbles (counted from four o'clock), plus a quarter of an hour for every failed attempt at a station and for every lost board in the Gauntlet.</p><ol>";
  const at = (m) => { const t = RL.START + m, hh = Math.floor(t / 60) % 12 || 12; return hh + ":" + String(t % 60).padStart(2, "0"); };
  const pl = (n, w) => n + " " + w + (n === 1 ? "" : "s");
  RL.standings(S).forEach((r, i) => { const p = RL.partsOf(S, r.k);
    h += "<li class=\"" + (r.k === "rowan" ? "done" : "") + "\" style=\"padding:2px 0;justify-content:space-between\"><div><b>" + (i + 1) + ". " + esc_(RL.teamName(r.k)) + "</b>" +
      "<small>In at " + at(p.arr) + " · " + pl(p.miss, "failed attempt") + " · " + pl(p.lost, "lost board") + "</small></div><b>" + esc_(RL.fmt(r.t)) + "</b></li>"; });
  h += "</ol><div class=\"row\"><button id=\"ovok\">Close</button></div></div>";
  o.hidden = false; o.innerHTML = h;
  document.getElementById("ovok").onclick = () => { o.hidden = true; o.innerHTML = ""; };
  sfxS("reveal", .5);
  await waitOverlay();
});

// ═══════════ Start: Market Square, Losziehung, Regeln ═══════════
const MAYOR = SAY("augustin"), PETRA = SAY("petra"), WILF = SAY("wilf"), TOMI = SAY("tomi");
// Wo Rowan um 15:50 steht: Academy, Stadt oder anderswo (Region aus 95-places.js)
const REGION = (s) => { try { const P = STORY.places; let m = P.mapOf(s.location);
  if (!m && typeof CMAP !== "undefined" && CMAP && CMAP.placeOf) m = CMAP.placeOf(s.location); return (m && P.regionOfMap(m)) || null; } catch (e) { return null; } };
const INYA = SAY("inya");
const PICKUP = (s) => !!((s && s.flags) || {}).rl_inya_pickup;   // Inya hat Rowan zum Platz gebracht und steht beim Losen neben ihm
// Uhrzeit beim Abholen: meist zehn vor vier; nach einem Duell kurz davor auch schon später (die Rallye beginnt dann eben mit ihnen)
const WHEN_ = (s) => s.minutes <= 955 ? "Ten to four." : "Gone four already.";
const NOTICE = [
  N("Every phone in the first year buzzes at once, a sound like a startled hive."),
  N("ACADEMY NOTICE. All first-years: the Market Square, Port Mulligan, four o'clock sharp. THE TOWN RALLY. An island tradition older than the Academy. Comfortable shoes. Attendance is not optional.") ];
// 14:00, gleich nach der Tour: die Ankündigung (wer sie verpasst hat, bekommt sie in rl_start)
scene("rl_notice", { steps: [
  { flag: "rl_notice" },
  ...NOTICE,
  TH("A rally. In a town I've only seen from the ferry rail. Port Mulligan's half an hour down the harbor road."),
  { when: (s) => !!(s.flags || {}).or_tour2_done, think: "Two hours, then. Inya's waiting on the Terraces, and the Battle Team starts at three." },
  { when: (s) => !(s.flags || {}).or_tour2_done, think: "Two hours, then. Plenty of time to get down there." }
] });
// 15:50: Inya holt Rowan ab. Sie hat von einem Drittsemester gehört, dass in Dreierteams gespielt wird, und will ihn neben sich haben,
// wenn gelost wird. Gelost wird trotzdem (Gulls: Inya, Eberhart, Anni; Rowan bei den Herrings), siehe unten.
// Hat Rowan ihr auf der Tour „after two“ zugesagt (or_inya_after_two, 51-orientation-tours.js) und heute nicht gegen sie gespielt
// (Ranked lad_played_inya oder Freizeitduell dw_inya), erinnert sie ihn daran; hat er gespielt, hakt sie es ab.
const PLAYED_INYA = (s) => !!((s.flags || {}).lad_played_inya || ((s.duels || {}).dw_inya));
const AFTER2 = (s) => !!(s.flags || {}).or_inya_after_two && !PLAYED_INYA(s);
const AFTER2_LINE = (s) => "\"You said after two.\" Flat. \"" + (s.minutes >= 960 ? "It's past four" : s.minutes > 955 ? "It's nearly four" : "It's ten to four") + ". I kept the seat opposite till half past three.\"";
scene("rl_start", { steps: [
  KN_SNAP,
  { when: (s) => !(s.flags || {}).rl_notice, text: "At ten to four every phone in the first year buzzes at once, a sound like a startled hive." },
  Object.assign(N(NOTICE[1].text), { when: (s) => !(s.flags || {}).rl_notice }),
  { flag: "rl_notice" },
  { when: (s) => REGION(s) === "town", jump: "inya_town" },
  { when: (s) => s.location === "duel_terraces", jump: "inya_table" },
  SHOW("inya", 1),
  N((s) => WHEN_(s) + " Quick, hard footsteps, and [[inya|the girl with the bunny clip]] plants herself in front of you, deck box under one arm, a little out of breath, as if she had been looking for you in more than one place."),
  INYA("\"There you are. Rally. Four o'clock. Town.\""),
  X(AFTER2, INYA(AFTER2_LINE)),
  X(AFTER2, N("She doesn't wait for an excuse. Something goes into the notebook, in pencil, and the notebook goes away.")),
  { jump: "inya_talk" },
  // auf den Terraces (dort wartet sie bis 15:50; vielleicht hat Rowan gerade gegen sie gespielt)
  { label: "inya_table" },
  SHOW("inya", 1),
  N((s) => WHEN_(s) + " [[inya|The girl with the bunny clip]] looks up at the clock tower, then sweeps the cards off the table into her deck box in one movement."),
  INYA((s) => s.minutes > 955 ? "\"Rally. Town. It's already four, Rowan, why didn't you SAY.\"" : "\"Rally. Four o'clock. Town. Come on.\""),
  X((s) => !!(s.flags || {}).or_inya_after_two && PLAYED_INYA(s), INYA("\"You said after two, and you sat down.\" A short nod, as if ticking a line. \"Noted.\"")),
  { jump: "inya_talk" },
  { label: "inya_town" },
  SHOW("inya", 2),
  N((s) => WHEN_(s) + " Somebody catches you by the sleeve: [[inya|the girl with the bunny clip]], deck box under one arm. She came down early to look at the square, she says, and then at the streets, and then for you."),
  X(AFTER2, INYA(AFTER2_LINE)),
  { label: "inya_talk" },
  INYA("\"I asked a third-year. It's teams. Threes.\" She looks you up and down like a deck list. \"If they let us pick, you're with me. If they draw, I want you standing right next to me, so it's easy for them.\""),
  INYA("\"Tower are going to walk it like a parade. I'm not losing to a parade. Not on the first day.\""),
  { choice: [
    { text: "\"I'm in. Let's win it.\"", steps: [ME("\"I'm in. Let's win it.\""), INYA("\"Obviously.\" One short, fierce nod, as if you had signed something."), AFF("inya", 1, "Said we'd win it together")] },
    { text: "\"It's a town rally, Inya. It's meant to be fun.\"", steps: [ME("\"It's a town rally, Inya. It's meant to be fun.\""), INYA("\"Winning is fun.\" Flat as a table. \"Losing is just walking.\"")] },
    { text: "\"Isn't it drawn by lot?\"", steps: [ME("\"Isn't it drawn by lot?\""), INYA("\"Lots can be stood next to.\" She is already walking. \"Come on.\"")] } ] },
  { flag: "rl_inya_pickup" },
  SHOW("inya", 1),
  { when: (s) => REGION(s) === "academy", text: "The council has put two of the Academy's electric carts at the gate for stragglers. Inya gets you onto the last one by sitting down in it and looking at the driver until he goes." },
  { when: (s) => REGION(s) !== "academy" && REGION(s) !== "town", text: "She has brought one of the Academy's electric carts, and a driver who looks as if he has not been asked whether he minded. The harbor road goes by in a rattle of shells." },
  { when: (s) => REGION(s) === "town", text: "She tows you up the lanes toward the sound of a crowd, two steps to every one of yours." },
  { fx: "fadeout", ms: 500 },
  { goto: "w_market", travel: 0, run: (s) => { s.minutes = Math.max(s.minutes, RL.START); } },
  { fx: "fadein", ms: 500 },
  N((s) => (s.minutes > 962 ? "A few minutes past four on the Market Square, just in time: the mayor is only now clearing his throat." : "Four o'clock on the Market Square.") + " Striped awnings, gulls on the stone needle, and thirty-seven first-years in every color of collar, milling about between the stalls like a shoal that hasn't decided which way to turn."),
  SHOW("tomi", 1),
  N((s) => "Somebody has wheeled a blackboard out of the Town Hall and ruled it into twelve columns. " + (met(s, "tomi") ? "Tomi, of all people, is" : "A boy in a yellow bandana is") + " chalking a row of empty circles under each one."),
  SHOW("augustin", 1),
  X(NOTMET("augustin"), N("On the steps of the bandstand a round man in a linen suit taps a glass with a pen. A chain of office hangs across his stomach, and he dabs his forehead before he speaks.")),
  X(MET_("augustin"), N("On the steps of the bandstand Mayor Pelletier taps a glass with a pen, his chain of office across his stomach, and dabs his forehead before he speaks.")),
  MAYOR("\"Academy! Welcome to Port Mulligan! Port Mulligan and the Academy: two hands, one deck!\"", { alias: "Man with a chain of office" }),
  MAYOR("\"Augustin Pelletier, mayor. Every year the town meets the new first-years the old way: we send you all over it at once, and we see who comes back first.\""),
  MET("augustin", "Augustin Pelletier"),
  MAYOR("\"Ten stations in town. At each one a citizen of Port Mulligan is guarding a marble of lava glass, from the crater, polished in the old print works. Any five marbles, and you come back here.\""),
  MAYOR("\"Every team plays the same deck! The town's own Town Rally deck: Commons only, printed by the council, equally weak for everybody.\" A ripple of laughter."),
  MAYOR("\"Whatever you win along the way goes into your box. You build it in yourselves. And you keep the deck afterwards. With our compliments.\""),
  MAYOR("\"Also hidden around town: Rally Tokens. Brass, with the town crest. Some stations pay in them. You spend them ONCE, at Ox's fish auction, six o'clock sharp. One chance. Don't come crying at five past.\""),
  MAYOR("\"Five marbles, back to the square, and you face the Gauntlet. Fastest team home wins. And the winners,\" he spreads his arms, \"get boosters. Plural! Per person!\""),
  SHOW("petra", 1),
  X(NOTMET("petra"), N("Beside the board a tall woman with a silver-blond braid pinned round her head squares a stack of printed sheets that is already square. A brass date stamp hangs from her lanyard.")),
  X(MET_("petra"), N("Beside the board Petra Nyqvist, the town clerk, squares a stack of printed sheets that is already square, the brass date stamp swinging from her lanyard.")),
  PETRA("\"The times go in the register. My register. Nobody argues with the register.\"", { alias: "Clerk with a braid crown" }),
  MAYOR("\"Quite right, quite right. And now: the teams! Drawn by lot, as always. Every color mixed, as always!\""),
  N("He lifts a lobster pot full of folded tickets onto the bandstand rail and plunges his arm in up to the elbow."),
  MAYOR("\"Team one!\" He unfolds three tickets. \"Inya Bell! Eberhart von Düsterwald! Anneliese Brandt! You are the Gulls!\""),
  // Inya steht neben Rowan (sie hat ihn abgeholt): Bei ihrem eigenen Los ist schon klar, dass es nicht klappt
  SHOW("inya", 2, PICKUP),
  X(PICKUP, N("Beside you Inya goes very still. Then she makes a small sound, like a kettle deciding not to boil, and looks at the lobster pot as if it had cheated.")),
  X(PICKUP, INYA("\"Gulls.\" She looks at the sky as if the gulls had done it personally, then at you. \"Gauntlet. I'll see you there.\"")),
  X((s) => !PICKUP(s), N("Somewhere in the crowd Inya looks at the sky as if the gulls had done it personally.")),
  SHOW(["inya", "eberhart", "anni"], 1),
  N((s) => (PICKUP(s) ? "She marches off across the square to her team: " : "Her team finds her: ")
    + (met(s, "eberhart") ? "Eberhart, already bowing to her" : "a broad boy with a scar through one eyebrow, already bowing to her") + ", and "
    + (met(s, "anni") ? "Anni, already writing something down with her red pen." : "a thin girl in square glasses, already writing something down with a red pen.")),
  MAYOR("\"Gideon Pryce, Olivia Thana, Noor Al-Sayed: the Eels! Magnus Prospero, Baylee Halvorsen, Sunniva Aldane: the Marlins! Georgie Santa, Freya Nordlicht, Marit Solberg: the Crabs!\""),
  MAYOR("\"Jessica Montclair, Nathan Whisper, Pippa Lund: the Oysters!\""),
  { say: "nathan", alias: DA().nathan, text: "\"OYSTERS! We're the OYSTERS!\"" },
  N("The pot goes round and round. Sprats, Squids, Groupers, Anchovies, Lobsters, Urchins. Then the mayor squints at three tickets for a long time."),
  MAYOR("\"Rowan Vance! Victoria Capulet! Ashton Beaumont-Lyle!\" A pause for effect. \"The Herrings!\""),
  // Victoria und Ashton kommen über den Platz: Beschreibung und Vorstellung nur, wenn Rowan sie noch nicht kennt
  SHOW(["victoria", "ashton"], 2),
  N((s) => { const v = met(s, "victoria"), a = met(s, "ashton");
    if (!v && !a) return "Two people detach themselves from the crowd and come toward you from opposite sides of the square: a girl in a ruffled dress under a lace parasol, and a boy in a Spectral blazer with a rose in his buttonhole.";
    if (v && a) return "Victoria and Ashton find you from opposite sides of the square, she under her lace parasol, he with a fresh rose in his buttonhole, and arrive in front of you at the same moment.";
    return v ? "Victoria comes toward you under her lace parasol. From the other side of the square a boy in a Spectral blazer, a rose in his buttonhole, is heading the same way."
      : "Ashton comes strolling toward you, a fresh rose in his buttonhole. From the other side of the square a girl in a ruffled dress is heading the same way under a lace parasol."; }),
  X((s) => !MT(s, "victoria") && !MT(s, "ashton"), N("You know them from the ferry the way you know a face from a crowded train. That's about it.")),
  X((s) => MT(s, "victoria") !== MT(s, "ashton"), N((s) => "You know " + (met(s, "victoria") ? "him" : "her") + " from the ferry by sight, the way you know a face from a crowded train. That's about it.")),
  X((s) => KN(s, "victoria") === 2 && KN(s, "ashton") === 2, TH("Victoria and Ashton. Out of thirty-six people, I could have drawn a lot worse.")),
  // Ashton
  X(K_("ashton", 0), A("\"Herrings.\" He straightens his cuffs. \"There's been a clerical error. I'm a Beaumont-Lyle. We're not a herring family.\"")),
  X(K_("ashton", 0), A("\"Ashton Beaumont-Lyle. Spectral, obviously. And you're the Wildcard, Vance. Gray collar, hand-written into the year. I've seen your placement replays, old thing.\"")),
  X(K_("ashton", 0), MET("ashton", "Ashton Beaumont-Lyle")),
  X(K_("ashton", 1), A("\"Vance. Herrings.\" He straightens his cuffs. \"There's been a clerical error. I'm a Beaumont-Lyle. We're not a herring family.\"")),
  X(K_("ashton", 1), A("\"Still. The Wildcard, on my team.\" He looks you over, pleased with the lobster pot after all. \"I could have drawn far worse, old thing.\"")),
  X(K_("ashton", 2), A("\"Vance!\" For a moment he simply looks pleased. Then he remembers himself and straightens his cuffs. \"Herrings. A clerical error, obviously. The Beaumont-Lyles are not a herring family.\"")),
  X(K_("ashton", 2), A("\"But if anyone had let me pick, I'd have picked you. Don't repeat that, old thing. I'd deny it with enormous charm.\"")),
  // Victoria
  X(K_("victoria", 0), V("\"Victoria Capulet. Rare Hall.\" She does not look at you; she looks just beside you, at a point over your left shoulder. \"A herring is silver. I do not mind silver.\"")),
  X(K_("victoria", 0), MET("victoria", "Victoria Capulet")),
  X(K_("victoria", 1), V("\"Rowan Vance.\" She looks just beside you, at a point over your left shoulder. \"We have spoken before. I remember it. A herring is silver. I do not mind silver.\"")),
  X(K_("victoria", 2), V("\"Rowan.\" She looks at you, very nearly directly, before her eyes settle on the point over your shoulder that she prefers. \"I am glad it is you. I did not know who it would be, so I had prepared for everybody. Now I can stop.\"")),
  X(K_("victoria", 2), V("\"A herring is silver. I do not mind silver.\"")),
  V("\"I should like to know the plan, please. With times.\""),
  ME("\"I think the plan is: five marbles, as fast as we can.\""),
  V("\"That is not a time.\" She considers it. \"It will do for now.\""),
  SHOW("petra", 1),
  N((s) => (met(s, "petra") ? "Petra" : "The clerk with the braid crown") + " goes down the line of teams handing out sheets. She gives yours to Victoria without being asked, as if she had decided at a glance who in your team keeps paper."),
  PETRA("\"Your team sheet. Ten stations, written as riddles, because the council thinks it is charming. Your marbles go in the circles. The times go in my register.\""),
  PETRA("\"How the register works, once. Your time is the town clock when you run in with five marbles. Every attempt at a station that fails adds a quarter of an hour. So does every board you lose in the Gauntlet. Walking is free. Talking is free. Failing is not.\""),
  N("(Rally time: the clock moves forty minutes with each marble you win and stands still otherwise. Each failed attempt at a station and each lost Gauntlet board adds fifteen minutes. Your sheet shows the running total.)"),
  // Tomi (kennt Rowan seit dem Willkommensessen in den Commons)
  SHOW("tomi", 1),
  N((s) => (met(s, "tomi") ? "Tomi turns up at your elbow and pushes" : "A boy in a yellow bandana pushes") + " three canvas deck boxes into your arms, one each, the town crest stamped on the lid."),
  X(MET_("tomi"), TOMI("\"Town Rally decks, compliments of the council, signed out by yours truly. I'm not on a team: I'm keeping the board and the book.\" He grins. \"Odds on the Herrings are long, Rowan. Prove me wrong. I'd lose money happily.\"")),
  X(NOTMET("tomi"), TOMI("\"Town Rally decks, compliments of the council, signed for by me, Tomi Reyes. I'm not on a team: I'm keeping the board and the book.\" He grins. \"Odds on the Herrings are long, Rowan. Prove me wrong. I'd lose money happily.\"")),
  X(NOTMET("tomi"), MET("tomi", "Tomás \"Tomi\" Reyes")),
  TOMI("\"And Freddie's not here because she's swimming round the island. Don't ask. She asked the mayor. He said yes before he understood the question.\""),
  { run: (s) => { const r = RL.st(s); r.phase = "on"; s.minutes = Math.max(s.minutes, RL.START); RL.init(s); s.flags.follow_victoria = true; s.flags.follow_ashton = true; s.flags.rl_started = true; } },
  N("You open the box. Sixty cards and three Heroes, every one a Common, every one stamped on the back with the anchor of Port Mulligan. It is a deck the way a raft is a boat."),
  A("\"Dreadful. Truly dreadful. I love it.\" He fans the deck one-handed. \"Everybody gets the same rubbish, so it's who builds the cards they win into it fastest. That's you, Vance. I'll supply the charm.\""),
  V("\"May I see the sheet first? I should like to read it before it is in a hurry.\""),
  { fx: "rl:sheet" },
  N("The mayor rings a brass handbell over his head. Thirty-six people start moving at once, in twelve directions."),
  MAYOR("\"Off you go! The town is yours until the last marble!\""),
  N("(Your marbles, tokens, team sheet and rally deck are in the corner of the map. Talk to Victoria or Ashton any time.)"),
  { mapTo: ["market", 33, 26] },
] });

// ═══════════ Begleiter: Victoria ═══════════
// Hinweis: eine offene Station (Reihenfolge des Laufzettels, reihum je Gespräch); Victoria liest die Rätselzeile vor und deutet den Ort
const openIds = (s) => RL.ORDER.filter(id => RL.open(s, id) && id !== "auction");
const pickOpen = (s, key) => { const a = openIds(s); if (!a.length) return null; const v = (s.vars = s.vars || {}); v[key] = ((v[key] || 0) + 1) % a.length; return RL.STATIONS[a[v[key]]]; };
const placeName = (id) => (id && L[id] && L[id].name) || null;
const hostName = (id) => !id ? null : (typeof DATA !== "undefined" && DATA.people[id] ? (DATA.people[id].name || first(id)) : (W.cast[id] && W.cast[id].name) || null);
const failedName = (s) => { const id = RL.ORDER.find(x => RL.failed(s, x)); return id ? (RL.STATIONS[id] || {}).name || id : null; };
const clockLine = (s) => { const m = s.minutes; const h = Math.floor(m / 60) % 12 || 12, mi = m % 60; return mi ? h + ":" + String(mi).padStart(2, "0") : WORD(h) + " o'clock"; };
const vtState = (s) => {
  const n = mine(s), t = RL.tokens(s), f = failedName(s), a = AUC(s);
  if (n >= RL.NEED - 1) return "\"Four marbles. One more, and then the square. I have counted them three times, which is once more than necessary.\"";
  if (f && !(s.vars || {}).rl_tv_f) { s.vars.rl_tv_f = 1; return "\"The " + f + " is closed to us now. It says so on the sheet: there is a line through it.\" She looks at the line. \"I do not mind. I mind a little.\""; }
  if (n === 2 && !a.done && !RL.failed(s, "auction")) return "\"After the next marble it will be six o'clock, and six o'clock is the fish auction. We have " + (t ? WORD(t) : "no") + " token" + (t === 1 ? "" : "s") + ". I do not know what fish cost.\"";
  if (n === 0) return "\"It is " + clockLine(s) + ". We have no marbles. That is the correct number to have at the start.\"";
  return ["\"It is " + clockLine(s) + ", and we have " + WORD(n) + " marble" + (n === 1 ? "" : "s") + ". The " + (n === 1 ? "marble is" : "marbles are") + " in my pocket. I check on them.\"",
    t === 0 ? "\"We have no tokens. That is also a number. I have written it down.\"" : "\"" + WORD(t).replace(/^./, c => c.toUpperCase()) + " token" + (t === 1 ? "" : "s") + ". Mr. Beaumont-Lyle wished to tip somebody with one. I have taken them into my care.\""][(s.day + n + t) % 2];
};
const vtHint = (s) => {
  const d = pickOpen(s, "rl_tv_i");
  if (!d) return "\"The sheet has nothing left on it that we can do. That is a strange feeling, like the end of a book.\"";
  const pl = placeName(d.place);
  const cl = String(d.clue || d.name || "").trim(); return "\"Number " + (RL.ORDER.indexOf(d.id) + 1) + " says: '" + cl + "'" + (/[.!?]$/.test(cl) ? "" : ".") + "\" She reads it twice, the second time more slowly. \"" + (pl ? "I think it means " + pl + "." : "I do not know where that is. I should like to find out.") + (d.once ? " It also says we may only try once." : "") + "\"";
};
const VT_CHAR = [
  "\"There are forty-one striped awnings in the old town. I counted them while you were talking to people. Mr. Beaumont-Lyle says that is not helping. I think it is helping me.\"",
  "\"A lady does not run.\" She walks a little faster. \"A lady walks with purpose.\"",
  "\"The art on the town's Commons is very old. The Bird has a real feather pattern, not a quick one. Somebody liked drawing birds.\"",
  "\"Ophelia is somewhere near. My sister. I saw her on Main Street reading a menu in a window. She does not eat on Main Street.\" A pause. \"It is a gift. I let her think I have not seen.\"",
  "\"I am not good at the game. I am the lowest on the ladder, by a distance.\" She says it as she would say the time. \"I shall try to be useful in other ways. I notice things.\"",
  "\"Pippa writes my day on a card by the door. Today's card said: 'Four o'clock, town, a rally.' It did not say Herrings.\" She seems to find this important. \"I shall tell her.\"",
];
scene("rl_tv", { steps: [
  { when: (s) => !RL.live(s), say: "victoria", alias: DA().victoria, text: "\"The rally is over. I shall keep the sheet. It has our marbles drawn on it.\"" },
  { when: (s) => !RL.live(s), end: true },
  { say: "victoria", alias: DA().victoria, text: (s) => vtState(s) },
  { choice: [
    { text: "\"Where should we go next?\"", steps: [ME("\"Where should we go next?\""), { say: "victoria", alias: DA().victoria, text: (s) => vtHint(s) }] },
    { text: "\"How are you holding up?\"", steps: [ME("\"How are you holding up?\""), { say: "victoria", alias: DA().victoria, text: (s) => VT_CHAR[((s.vars.rl_tv_c = ((s.vars.rl_tv_c || 0) + 1)) - 1) % VT_CHAR.length] }] },
    { text: "\"Can I see the sheet?\"", steps: [V("\"Of course. Please give it back.\""), { fx: "rl:sheet" }] },
    { text: "\"Let's keep moving.\"", steps: [V("\"Yes. With purpose.\"")] },
  ] },
] });

// ═══════════ Begleiter: Ashton ═══════════
const atState = (s) => {
  const n = mine(s), t = RL.tokens(s), a = AUC(s);
  if (a.done && a.won) return "\"We bought a marble at a fish auction, Vance. Clemmie will never believe it. I'm writing to her tonight. You'll be in it. Flatteringly.\"";
  if (a.done && !a.won && RL.failed(s, "auction")) return "\"Lost a fish auction. A Beaumont-Lyle, outbid on a marble by " + ({ inya: "a girl with a bunny clip", jessica: "one lace glove", livvie: "a clipboard" }[a.lead] || "a hall full of fishmongers") + ". Never speak of it. Five from the other nine, then.\"";
  if (n >= 3) return "\"" + WORD(n).replace(/^./, c => c.toUpperCase()) + " marbles. I've stopped pretending not to care, old thing. It's exhausting, caring. How do you all do it?\"";
  if (n === 0 && t > 0) return "\"No marbles yet, but " + WORD(t) + " token" + (t === 1 ? "" : "s") + ". I tried to tip a fisherman with one. Victoria confiscated it. Fair.\"";
  return ["\"" + (n ? WORD(n).replace(/^./, c => c.toUpperCase()) + " marble" + (n === 1 ? "" : "s") : "No marbles yet") + ". We're doing splendidly. I assume. Nobody tells a Herring anything.\"",
    "\"The thing about a rally deck, Vance, is that it's terrible for everyone at once. That's the most democratic thing I've ever held.\""][(n + t) % 2];
};
const atHint = (s) => {
  const d = pickOpen(s, "rl_ta_i");
  if (!d) return "\"Nothing left on the sheet for us. We could stand on the square and look heroic. I'm very good at that.\"";
  const host = hostName(d.host), pl = placeName(d.place);
  const nm = String(d.name || "next one"); return "\"" + (/^the /i.test(nm) ? nm.replace(/^the/i, "The") : "The " + nm) + ". " + (host ? "If I know this town, and I've known it since four o'clock, that's " + host + "'s." : "Somebody in town is sitting on that marble.") + (pl ? " Somewhere round " + pl + "." : "") + (d.note ? " " + d.note : "") + "\"";
};
const AT_CHAR = [
  "\"I watched every replay from the placements, you know. Every single one. Don't tell anyone. I have a reputation for not trying.\"",
  "\"Mud. There's mud on my shoe, Vance. Real mud. From a real fish. I'm going to write to Clemmie about this one too.\"",
  "\"Clemmie's my little sister. She'd love this. She'd have the whole town organized and the mayor in tears by five.\"",
  "\"I'm rather good at this game, actually.\" He says it lightly, as if it were a joke he was trying on. \"Don't look at me like that. I'm only good when nobody's watching.\"",
  "\"Victoria counted the gulls on the needle. Eleven. Then she counted them again, because one moved. I find that very soothing.\"",
  "\"Why do they call it a Gauntlet? Is someone going to throw one at us? I'd catch it. I'd catch it beautifully.\"",
];
scene("rl_ta", { steps: [
  { when: (s) => !RL.live(s), say: "ashton", alias: DA().ashton, text: "\"Still here, Vance? Victory, or whatever it was, goes straight to the knees. I'm going to sit down for a week.\"" },
  { when: (s) => !RL.live(s), end: true },
  { say: "ashton", alias: DA().ashton, text: (s) => atState(s) },
  { choice: [
    { text: "\"Any idea where the next marble is?\"", steps: [ME("\"Any idea where the next marble is?\""), { say: "ashton", alias: DA().ashton, text: (s) => atHint(s) }] },
    { text: "\"What do you make of all this?\"", steps: [ME("\"What do you make of all this?\""), { say: "ashton", alias: DA().ashton, text: (s) => AT_CHAR[((s.vars.rl_ta_c = ((s.vars.rl_ta_c || 0) + 1)) - 1) % AT_CHAR.length] }] },
    { text: "\"Let's look at the deck.\"", steps: [A("\"Yes, let's. Build something less tragic.\""), RL.EDIT] },
    { text: "\"Come on.\"", steps: [A("\"Lead on. I'll supply the charm.\"")] },
  ] },
] });

// ═══════════ Am Platz: Tomi, Petra, der Bürgermeister ═══════════
scene("rl_tomi", { steps: [
  { say: "tomi", alias: DA().tomi, text: (s) => { const n = mine(s), best = Math.max(...RL.RIVALS.map(k => theirs(s, k)));
    return n > best ? "\"Herrings on top of the board! I've had to shorten your odds twice. You're costing me money, Rowan. Keep going.\""
      : n === best ? "\"Level with the leaders. On marbles, anyway. Marbles aren't everything: it's who gets home first. Petra's got the clock.\""
      : "\"Behind on marbles, but it's a long afternoon. The Gulls went out like a rocket. Rockets come down.\""; }, alias: "Boy in a yellow bandana" },
  { choice: [
    { text: "Look at the scoreboard.", steps: [{ fx: "rl:board" }] },
    { text: "\"Who are you backing?\"", steps: [ME("\"Who are you backing?\""), TOMI("\"Officially? Nobody. I'm staff.\" He taps a little book in his shirt pocket. \"Unofficially, the Marlins at two to one, the Gulls at three, and you at eleven. Make me cry, Rowan.\"")] },
    { text: "\"Never mind.\"", steps: [] },
  ] },
] });
scene("rl_petra", { steps: [
  PETRA("\"The register is open. You do not need to look at it. It is looking at you.\"", { alias: "Clerk with a braid crown", when: (s) => mine(s) < RL.NEED - 1 }),
  PETRA("\"Four marbles. I have entered four marbles.\" She turns the register around so you can read it, which she has not done for anybody else. \"There is room on the line for one more.\"", { alias: "Clerk with a braid crown", when: (s) => mine(s) >= RL.NEED - 1 }),
  PETRA("\"The auction has been entered. The fishmonger spelled it one way and I spelled it the right way. The next line is yours, when you have something to put on it.\"", { alias: "Clerk with a braid crown", when: (s) => !!AUC(s).done && mine(s) < RL.NEED - 1 }),
  { when: (s) => !s.flags.pass_got, say: "petra", alias: DA().petra, text: "\"If you were going to ask about an Island Pass: after the rally. Every team that finishes gets one, from the council. I have them in a box. Finish first.\"", alias: "Clerk with a braid crown" },
  { when: (s) => !!s.flags.pass_got, say: "petra", alias: DA().petra, text: "\"Your pass will have to wait for its next stamp. Finish first.\"", alias: "Clerk with a braid crown" },
] });
scene("rl_mayor", { steps: [
  MAYOR("\"Ah! A Herring! Splendid, splendid. Two hands, one deck!\" He dabs his forehead. \"Between you and me, the breakwater is in a shocking state. If you happen to win, do mention it to the Academy.\"", { alias: "Man with a chain of office", when: (s) => !s.flags.rl_mayor_met }),
  MAYOR("\"The Herrings again! How does it go? No, don't tell me, I must be impartial.\" He leans in. \"Is it going well, though?\"", { when: (s) => !!s.flags.rl_mayor_met && !AUC(s).done && mine(s) < RL.NEED - 1 }),
  MAYOR("\"I opened the auction, you know. Well, I waved at it. Ox says one more wave like that and I own a hundredweight of cod.\"", { when: (s) => !!s.flags.rl_mayor_met && !!AUC(s).done && mine(s) < RL.NEED - 1 }),
  MAYOR("\"FOUR marbles!\" The chain of office jumps. He looks around and lowers his voice. \"I have three speeches ready, one for each outcome. I should very much like to use the long one.\"", { when: (s) => !!s.flags.rl_mayor_met && mine(s) >= RL.NEED - 1 }),
  { flag: "rl_mayor_met" },
] });

// ═══════════ Rivalen ═══════════
// Gemeinsame Bausteine: Gespräch nur wenn RL.on; erste Begegnung (Flag rl_tm_<k>) länger; danach Zeile zum Ort/Schritt
const T_ = (k) => (s) => !!(s.flags || {})["rl_tm_" + k];
// Erste Begegnung mit einem Rivalenteam (FIRST) bzw. jede spätere (AGAIN); das Flag setzt das Ende des ersten Gesprächs
const FIRST = (k) => (s) => !T_(k)(s), AGAIN = (k) => T_(k);
const AT = (i) => (s) => step(s) === i;
const COUNT = (k, id, mk) => ({ say: id, alias: DA()[id], text: (s) => mk(theirs(s, k), mine(s)) });
const AUCWON = (s) => !!AUC(s).won, AUCLOST = (s) => RL.failed(s, "auction") || (!!AUC(s).done && !AUC(s).won);
const I = SAY("inya"), EB = SAY("eberhart"), AN = SAY("anni"), GI = SAY("gideon"), LI = SAY("livvie"), NO = SAY("noor"),
  MG = SAY("magnus"), BY = SAY("baylee"), SU = SAY("sunny"), GE = SAY("georgie"), FR = SAY("freya"), MA = SAY("marit"),
  JE = SAY("jessica"), NA = SAY("nathan"), PI = SAY("pippa");

// ── Die Gulls: Inya, Eberhart, Anni ──
scene("rl_tm_inya", { steps: [
  KN_SNAP,
  // Erste Begegnung: alle drei auf der Bühne; wer Eberhart/Anni noch nicht kennt, dem stellen sie sich vor
  X(FIRST("inya"), SHOW(["inya", "eberhart", "anni"], 1)),
  X(FIRST("inya"), N((s) => Who(s, "inya") + " sees you coming and does not stop walking until you are close enough that it would be rude. Behind her, " + who(s, "eberhart") + " carries all three deck boxes and " + who(s, "anni") + " carries a red pen.")),
  X(FIRST("inya"), I("\"Herrings.\" A pause. \"Rude.\"")),
  X(FIRST("inya"), A("\"Inya Bell, darling. Your Gulls look terrifying.\"")),
  // je nach Fähre: Rowan hat sie am Tisch geschlagen, gegen sie verloren oder nie gegen sie gespielt
  X(FIRST("inya"), I((s) => "\"They are.\" She looks at you, not at him. \"I'm going to beat you home, Vance. Then I'm going to beat you at the Gauntlet. "
    + ((s.flags || {}).rowan_beat_inya ? "Then we're even for the ferry.\"" : (s.flags || {}).rowan_lost_to_inya ? "Then it's two, and you can stop being polite about the ferry.\"" : "Then we'll see.\""))),
  X((s) => FIRST("inya")(s) && MT(s, "eberhart"), SHOW("eberhart", 1)),
  X((s) => FIRST("inya")(s) && MT(s, "eberhart"), N("Eberhart bows to Victoria, then to you, then, after a visible struggle, to Ashton.")),
  X((s) => FIRST("inya")(s) && !MT(s, "eberhart"), EB("\"Eberhart von Düsterwald.\" He bows to Victoria, then to you, then, after a visible struggle, to Ashton.")),
  X((s) => FIRST("inya")(s) && !MT(s, "eberhart"), MET("eberhart", "Eberhart von Düsterwald")),
  X((s) => FIRST("inya")(s) && !MT(s, "anni"), AN("\"Anneliese Brandt. Anni.\" She says it to her notebook, not to you. \"Mr. Beaumont-Lyle. Running on the quay. Section four of the harbor bylaws.\" She writes it down. \"I'm only telling you this time.\"")),
  X((s) => FIRST("inya")(s) && !MT(s, "anni"), MET("anni", "Anneliese \"Anni\" Brandt")),
  X((s) => FIRST("inya")(s) && MT(s, "anni"), AN("\"Mr. Beaumont-Lyle. Running on the quay. Section four of the harbor bylaws.\" She writes it down. \"I'm only telling you this time.\"")),
  X(FIRST("inya"), A("\"I wasn't running. I was striding. Beaumont-Lyles stride.\"")),
  X(AGAIN("inya"), SHOW(["inya", "eberhart", "anni"], 1)),
  X(AGAIN("inya"), N((s) => Who(s, "inya") + " and her Gulls, mid-argument about a map, which " + who(s, "anni") + " is winning.")),
  X(AT(0), I("\"Captain Abel's race. He keeps the count on that stopwatch of his, not you. Win by his number or it doesn't count.\" She shrugs. \"We're about to find out what his number is.\"")),
  X(AT(1), I("\"Dunstan's thing at the slip.\" She makes a face. \"You don't win it. You just don't die for long enough. I hate it. Good marble.\"")),
  X(AT(1), EB("\"One must stand still and endure. It is like fencing.\" He touches the scar through his eyebrow. \"It is exactly like fencing.\"")),
  X(AT(2), AN("\"The girl in the big jacket moves if you guess wrong. That is not in any rule. I checked every rule.\" She shows you the page. \"So the rule is: ask the neighbors first, and listen.\"")),
  X((s) => AT(3)(s) && AUCWON(s), I("\"You let me sit there. You knew I'd only bid against you.\" A long look. \"Rude.\" Then, quieter: \"Good.\"")),
  X((s) => AT(3)(s) && AUCLOST(s), I("\"Tokens are for spending, Vance. You hesitated. I noticed.\"")),
  X((s) => AT(3)(s) && !AUC(s).done, I("\"Six o'clock. Fish auction. Bring everything.\"")),
  X(AT(4), I("\"Draft at the card shop. One go. The girl with the grin doesn't grin when she wins.\" Something like respect. \"I liked her.\"")),
  COUNT("inya", "inya", (t, m) => t > m ? "\"" + WORD(t).replace(/^./, c => c.toUpperCase()) + ".\" She holds up the fingers. \"You?\" She doesn't wait. \"Thought so.\"" : t === m ? "\"" + WORD(t).replace(/^./, c => c.toUpperCase()) + ". Same as you.\" She hates it, visibly." : "\"Don't.\" She won't say how many. You can see Anni's sheet: " + WORD(t) + "."),
  { flag: "rl_tm_inya" },   // erst am Ende: sonst liefe beim ersten Mal auch die Zeile für spätere Begegnungen
] });

// ── Die Eels: Gideon, Livvie, Noor ──
scene("rl_tm_gideon", { steps: [
  KN_SNAP,
  X(FIRST("gideon"), SHOW(["gideon", "livvie", "noor"], 1)),
  X(FIRST("gideon"), N((s) => met(s, "gideon")
    ? "Gideon stands a little apart from his team, writing in a small black notebook. He closes it when he sees you, with the air of a man closing a file."
    : "A boy in a pair of white gloves stands a little apart from his team, writing in a small black notebook. He closes it when he sees you, with the air of a man closing a file.")),
  X((s) => FIRST("gideon")(s) && !MT(s, "gideon"), GI("\"Gideon Pryce. You'll have heard.\" He tilts his head. \"The Wildcard and his Herrings. How resourceful.\"")),
  X((s) => FIRST("gideon")(s) && !MT(s, "gideon"), MET("gideon", "Gideon Pryce")),
  X((s) => FIRST("gideon")(s) && MT(s, "gideon"), GI("\"The Wildcard and his Herrings. How resourceful.\"")),
  X(FIRST("gideon"), GI("\"Beaumont-Lyle.\" He turns his head to Ashton. \"You play better than you let people see. I have it written down.\"")),
  X(FIRST("gideon"), A("\"Then burn the page, Pryce. I have a reputation to keep up.\"")),
  // Livvie wohnt in den Commons (Willkommensessen): kein Vorstellen, wenn Rowan sie kennt
  X((s) => FIRST("gideon")(s) && MT(s, "livvie"), LI("\"Quick thing.\" Clipboard, pencil behind one ear. \"Your rally deck is worth about four Smug Coins at the pawnshop. Mine too. I asked.\"")),
  X((s) => FIRST("gideon")(s) && !MT(s, "livvie"), LI("\"Olivia Thana. Livvie.\" A clipboard, a pencil behind one ear. \"Your rally deck is worth about four Smug Coins at the pawnshop. Mine too. I asked.\"")),
  X((s) => FIRST("gideon")(s) && !MT(s, "livvie"), MET("livvie", "Olivia \"Livvie\" Thana")),
  X((s) => FIRST("gideon")(s) && !MT(s, "noor"), NO("\"Noor Al-Sayed. I have read the rally regulations. There are rally regulations.\" She sounds delighted. \"Regulation seven: a token found on the ground belongs to the team that finds it. I have not yet found a token on the ground.\"")),
  X((s) => FIRST("gideon")(s) && !MT(s, "noor"), MET("noor", "Noor Al-Sayed")),
  X((s) => FIRST("gideon")(s) && MT(s, "noor"), NO("\"Rowan! There are rally regulations. I have read them.\" She sounds delighted. \"Regulation seven: a token found on the ground belongs to the team that finds it. I have not yet found a token on the ground.\"")),
  X(AGAIN("gideon"), SHOW(["gideon", "livvie", "noor"], 1)),
  X(AGAIN("gideon"), N((s) => Who(s, "gideon") + " looks up from his notebook. " + Who(s, "noor") + " is reading something laminated. " + Who(s, "livvie") + " is pricing a lamppost, as far as you can tell.")),
  X(AT(0), GI("\"I like to know the field before I walk on it.\" He nods at the scoreboard. \"The man at the striped stall wants a card nobody in this town has. So one trades for it. Person to person. The chain is the puzzle.\"")),
  X(AT(1), NO("\"The customs house! Cargo manifests with mistakes in them. You find the contradiction and name it.\" She is glowing. \"It is the best thing I have done all week.\"")),
  X(AT(2), GI("\"The draft at the card shop allows one attempt. I declined. I prefer to choose my risks.\" He writes something. \"You, I think, will not decline.\"")),
  X((s) => AT(3)(s) && AUCWON(s), LI("\"Eight. I said eight, and I meant eight. You worked that out.\" She almost smiles. \"Annoying.\"")),
  X((s) => AT(3)(s) && AUCLOST(s) && AUC(s).lead === "livvie", LI((s) => "\"" + WORD(AUC(s).p || 0).replace(/^./, c => c.toUpperCase()) + (AUC(s).p < 8 ? ". I'd have gone to eight.\"" : ". That was my number, and I hit it.\"") + " She taps the clipboard, very nearly pleased. \"Best thing I've bought since I got here.\"")),
  X((s) => AT(3)(s) && AUCLOST(s) && AUC(s).lead !== "livvie", LI("\"Never pay more than a thing's worth. You didn't. Neither did I. Somebody else did.\"")),
  X((s) => AT(3)(s) && !AUC(s).done, LI("\"The auction's at six. I've priced the marble.\" She taps the clipboard. \"I'm not telling you the number.\"")),
  X(AT(4), NO("\"The girl in the big jacket. Nell. She hides in plain sight and the whole street knows where. They tell you if you ask nicely. Regulation nothing. Manners.\"")),
  // Regel sieben: Wer den Token zuerst sieht, dem gehört er. Rowan sieht ihn, Noor hält sich selbst gegen ihr Team an die Regel
  X((s) => !(s.vars || {}).rl_noor_tok, N("Something glints in the gutter by your shoe: a brass token with the town crest. You see it first. Noor sees you see it.")),
  X((s) => !(s.vars || {}).rl_noor_tok, NO("\"Regulation seven!\" She points at the token, then at you. \"Found on the ground, by you. I watched you find it.\" She sounds delighted. \"It is yours. Those are the rules.\"")),
  X((s) => !(s.vars || {}).rl_noor_tok, GI("\"Noor.\" A short pause. \"It was by your foot as well.\"")),
  X((s) => !(s.vars || {}).rl_noor_tok, NO("\"Regulation seven does not care about feet, Gideon. It cares about finding.\"")),
  X((s) => !(s.vars || {}).rl_noor_tok, N("You pick it up. Gideon writes something in his notebook and underlines it twice.")),
  X((s) => !(s.vars || {}).rl_noor_tok, RL.TOKENS(1, "Noor's regulation seven")),
  X((s) => !(s.vars || {}).rl_noor_tok, { set: { rl_noor_tok: 1 } }),
  COUNT("gideon", "gideon", (t, m) => "\"We have " + WORD(t) + ". You have " + WORD(m) + ".\" He writes both numbers down. \"" + (t > m ? "Interesting." : t === m ? "Even. For now." : "How resourceful.") + "\""),
  { flag: "rl_tm_gideon" },   // erst am Ende: sonst liefe beim ersten Mal auch die Zeile für spätere Begegnungen
] });

// ── Die Marlins: Magnus, Baylee, Sunny ──
scene("rl_tm_magnus", { steps: [
  KN_SNAP,
  X(FIRST("magnus"), SHOW(["magnus", "baylee", "sunny"], 1)),
  X(FIRST("magnus"), N((s) => Who(s, "magnus") + " is reading a tablet as he walks and steps round a lamppost without looking up. Behind him " + who(s, "baylee") + " ducks under an awning that would have missed anyone else by a foot, and " + who(s, "sunny") + " jogs backward in front of them both.")),
  X((s) => FIRST("magnus")(s) && !MT(s, "magnus"), MG("\"Magnus Prospero. You're Vance.\" He doesn't look up. \"I've modeled the rally. Expected finish: Marlins third, Herrings sixth. Error bars: wide. Don't take it personally. Take it statistically.\"")),
  X((s) => FIRST("magnus")(s) && !MT(s, "magnus"), MET("magnus", "Magnus Prospero")),
  X((s) => FIRST("magnus")(s) && MT(s, "magnus") && (s.duels || {})["or_magnus_ranked"] === "won", MG("\"Vance. You're on my sheet twice today: once in ink, once in the model.\"")),
  X((s) => FIRST("magnus")(s) && MT(s, "magnus") && (s.duels || {})["or_magnus_ranked"] === "lost", MG("\"Vance. This morning stays stamped. This afternoon doesn't count. Relax.\"")),
  X((s) => FIRST("magnus")(s) && MT(s, "magnus") && !["won", "lost"].includes((s.duels || {})["or_magnus_ranked"]), MG("\"Vance.\" He doesn't look up. \"I've modeled the rally. Expected finish: Marlins third, Herrings sixth. Error bars: wide. Don't take it personally. Take it statistically.\"")),
  X((s) => FIRST("magnus")(s) && MT(s, "magnus") && ["won", "lost"].includes((s.duels || {})["or_magnus_ranked"]), MG("He doesn't look up. \"I've modeled the rally. Expected finish: Marlins third, Herrings sixth. Error bars: wide. Don't take it personally. Take it statistically.\"")),
  X((s) => FIRST("magnus")(s) && MT(s, "baylee"), BY("\"Rowan.\" A nod, the same one he gives you across the bungalow every morning. He considers the town. \"Long walk. Nice one.\"")),
  X((s) => FIRST("magnus")(s) && !MT(s, "baylee"), BY("\"Long walk.\" He considers the town. \"Nice one.\"")),
  X(FIRST("magnus"), SU("\"Hey! It's the rose guy!\" She laughs, not unkindly. \"You gave me a rose on the ferry. It had no thorns. I couldn't figure out if that was romantic or creepy.\"")),
  X(FIRST("magnus"), A("\"Romantic. I take the thorns off myself.\" He straightens his cuffs. \"Have dinner with me, Sunny. Saturday. Somewhere with tablecloths.\"")),
  X(FIRST("magnus"), SU("\"Ha!\" She thinks about it for exactly one jog on the spot. \"Sure. You're buying, and I'm ordering everything.\"")),
  X((s) => FIRST("magnus")(s) && !MT(s, "sunny"), SU("She sticks out a hand to you without stopping jogging. \"Sunny, by the way. Sunniva, if you're my grandmother.\"")),
  X((s) => FIRST("magnus")(s) && !MT(s, "sunny"), MET("sunny", "Sunniva \"Sunny\" Aldane")),
  X(FIRST("magnus"), LEARN("ashton_x_asked_sunny")),
  X(FIRST("magnus"), V("\"Mr. Beaumont-Lyle has gone pink.\"")),
  X(FIRST("magnus"), A("\"It's the sun. Herrings burn.\"")),
  X(AGAIN("magnus"), SHOW(["magnus", "sunny", "baylee"], 1)),
  X(AGAIN("magnus"), N((s) => "The Marlins: " + who(s, "magnus") + " on his tablet, " + who(s, "sunny") + " stretching a calf against a wall, " + who(s, "baylee") + " holding everyone's water.")),
  X(AT(0), MG("\"Arcade. Three puzzles on one machine. Two solved, in eleven minutes.\" He scrolls. \"The third one looks impossible until you stop trying to win it on the first turn.\"")),
  X(AT(1), BY("\"Twins down at the harbor.\" He thinks. \"Tough. The girl's tougher.\"")),
  X(AT(2), SU("\"Abel's race! You've got to go fast. Like, faster than that. Don't build anything pretty, just hit.\"")),
  // lot1j: Rowan ist bei der Kiste gesprungen (97k-rally-auction.js); ohne Sprung bietet Magnus bis neun mit
  X((s) => AT(3)(s) && AUC(s).lot1 === "rowan" && !!AUC(s).lot1j, MG("\"You jumped the crate. The model assumes the room behaves. The room didn't.\" He doesn't look up. \"You knew that. Annoying.\"")),
  X((s) => AT(3)(s) && AUC(s).lot1 === "rowan" && !AUC(s).lot1j, MG((s) => "\"You paid " + WORD(AUC(s).lot1p || 0) + " for the crate. I had it at nine, and not one token more.\" He doesn't look up. \"Enjoy your cards. I'm enjoying my number.\"")),
  X((s) => AT(3)(s) && AUC(s).lot1 !== "rowan" && !!AUC(s).done, MG("\"I priced the crate and stopped at my number. Discipline. That's the whole game.\"")),
  X((s) => AT(3)(s) && !AUC(s).done, MG("\"Fish auction at six. I've modeled that too. Don't ask.\"")),
  X(AT(4), MG("\"Customs house. It's a logic grid with fish on it. I liked it more than I liked anything today.\"")),
  X((s) => !(s.vars || {}).rl_bay_tok, BY("\"Here.\" He holds out a brass token. \"Found two by the bollards. We need one.\" He puts it in your hand before Magnus can object, and Magnus does object.")),
  X((s) => !(s.vars || {}).rl_bay_tok, RL.TOKENS(1, "From Baylee")),
  X((s) => !(s.vars || {}).rl_bay_tok, { set: { rl_bay_tok: 1 } }),
  COUNT("magnus", "magnus", (t, m) => "\"Marlins: " + WORD(t) + ". Herrings: " + WORD(m) + ".\" He reads it off the tablet as if you weren't the source. \"" + (t > m ? "Within the model." : "Outside the model. I'll update it.") + "\""),
  { flag: "rl_tm_magnus" },   // erst am Ende: sonst liefe beim ersten Mal auch die Zeile für spätere Begegnungen
] });

// ── Die Crabs: Georgie, Freya, Marit ──
scene("rl_tm_georgie", { steps: [
  KN_SNAP,
  X(FIRST("georgie"), SHOW(["marit", "georgie", "freya"], 1)),
  X(FIRST("georgie"), N((s) => "You hear the Crabs before you see them: " + who(s, "marit") + " is narrating their route in three different voices. " + Who(s, "georgie") + " walks between the other two, lips moving, counting her steps. " + Who(s, "freya") + " has a bottle of something that is probably lemonade.")),
  X((s) => FIRST("georgie")(s) && !MT(s, "marit"), MA("\"AND THEN, out of the alley, the HERRINGS! Our deadliest foes!\" She flings an arm. \"Marit Solberg. Hello. I'm narrating.\"")),
  X((s) => FIRST("georgie")(s) && !MT(s, "marit"), MET("marit", "Marit Solberg")),
  X((s) => FIRST("georgie")(s) && MT(s, "marit"), MA("\"AND THEN, out of the alley, the HERRINGS! Our deadliest foes!\" She flings an arm. \"Hello, Rowan. Don't mind me. I'm narrating.\"")),
  X(FIRST("georgie"), V("\"It is very loud.\" Victoria moves her parasol a little, like a wall.")),
  // Freya wohnt in den Commons (Willkommensessen)
  X((s) => FIRST("georgie")(s) && MT(s, "freya"), FR("\"Good jaw, Vance.\" She looks you over, then Ashton, then you again, and says the rest straight to your face. \"Shame about the deck.\"")),
  X((s) => FIRST("georgie")(s) && !MT(s, "freya"), FR("\"Freya.\" She looks you over, then Ashton, then you again, and says to your face: \"You've got a good jaw, Vance. Shame about the deck.\"")),
  X((s) => FIRST("georgie")(s) && !MT(s, "freya"), MET("freya", "Freya Nordlicht")),
  X((s) => FIRST("georgie")(s) && !MT(s, "georgie"), GE("\"Hello. Sorry. Hello.\" A small girl with a dark-purple feather pinned in her hair and a plush dragon under her arm. \"I'm Georgie. This is Ember. Ember is also on the team.\"")),
  X((s) => FIRST("georgie")(s) && !MT(s, "georgie"), MET("georgie", "Georgie Santa")),
  X((s) => FIRST("georgie")(s) && MT(s, "georgie"), GE("\"Hello, Rowan. Sorry. Hello.\" She lifts the plush dragon a little. \"Ember says hello too. Ember is also on the team.\"")),
  X(AGAIN("georgie"), SHOW(["marit", "georgie"], 1)),
  X(AGAIN("georgie"), N((s) => "The Crabs again. " + Who(s, "marit") + " is mid-sentence. " + Who(s, "georgie") + " is holding the dragon by one paw, counting under her breath.")),
  X(AT(0), MA("\"We are HUNTING the MAGPIE! A girl in a big jacket who has the marble and moves like smoke! The neighbors all know! The neighbors are WEAK!\"")),
  X(AT(1), GE("\"The arcade machine has three puzzles. I liked the second one.\" She looks at her shoes. \"I solved it before Marit finished reading it out. Sorry.\"")),
  X(AT(2), FR("\"The man at the red stall wants a card he can't buy. Everybody in this town wants something. Find out what, and pass it along.\"")),
  X((s) => AT(3)(s) && !!AUC(s).done, FR("\"I said my number at the crate. Six. I always say my number once.\" She drinks her probably-lemonade. \"Then I go home.\"")),
  X((s) => AT(3)(s) && !AUC(s).done, FR("\"Fish auction at six. I'm going to shout a number.\"")),
  X(AT(4), GE("\"Captain Abel's boat.\" She counts on her fingers. \"You have to win before he says. He says it out loud. He says it loud.\"")),
  COUNT("georgie", "georgie", (t, m) => t > m ? "\"We've got " + WORD(t) + ".\" A pause. \"Sorry.\"" : "\"We've got " + WORD(t) + ".\" She looks at Ember. \"That's fine. That's fine.\""),
  { flag: "rl_tm_georgie" },   // erst am Ende: sonst liefe beim ersten Mal auch die Zeile für spätere Begegnungen
] });

// ── Die Oysters: Jessica, Nathan, Pippa ──
scene("rl_tm_jessica", { steps: [
  KN_SNAP,
  X(FIRST("jessica"), SHOW(["jessica", "nathan", "pippa"], 1)),
  X(FIRST("jessica"), N((s) => Who(s, "jessica") + " has a parasol of her own, plainer than Victoria's, and a hand-drawn map of the town in three colors of ink. " + Who(s, "nathan") + " is eating something from a paper cone. " + Who(s, "pippa") + " lifts a camera, looks at your team through it, and doesn't press the button.")),
  X(FIRST("jessica"), JE("\"Ashton.\" A small, perfect smile. \"How lovely.\"")),
  X(FIRST("jessica"), A("\"Jessica.\" He bows slightly, then seems to regret the bow. \"You look well. You always look well. It's very inconvenient.\"")),
  X(FIRST("jessica"), NA("\"ROWAN! We're the Oysters! Oysters make PEARLS! What do Herrings make?\"")),
  X(FIRST("jessica"), ME("\"Other herrings, I think.\"")),
  X(FIRST("jessica"), PI("\"Victoria.\" Gently. \"Your card said four o'clock, town, rally. I didn't know about Herrings. I'm sorry.\"")),
  X(FIRST("jessica"), V("\"It is all right, Pippa. I am adapting.\" She sounds surprised to hear herself say it.")),
  X(AGAIN("jessica"), SHOW(["jessica", "nathan"], 1)),
  X(AGAIN("jessica"), N((s) => "The Oysters, consulting " + who(s, "jessica") + "'s hand-drawn map. " + Who(s, "nathan") + " has a new paper cone.")),
  X(AT(0), JE("\"We have a plan. It has a picnic in it.\" She folds the map. \"Josie at The Mulligan makes you play her deck while she plays yours. Nathan has opinions about that.\"")),
  X(AT(0), NA("\"She played OUR deck BETTER than us, Rowan! With the SAME CARDS!\"")),
  X(AT(1), PI("\"I photographed a girl in a big jacket three times on the way here. Different streets.\" She winds the film on. \"I think it was the same girl.\"")),
  X(AT(2), NA("\"CUSTOMS. There's a WHOLE OFFICE of paper and one of the crates of herring is actually a crate of SHOES. You have to SPOT it.\"")),
  X((s) => AT(3)(s) && !!AUC(s).done, JE("\"I bid once, at 'going twice'. A lady is never in a hurry.\" A glance at Victoria. \"You knew that, I think.\"")),
  X((s) => AT(3)(s) && !!AUC(s).done, V("\"I noticed that you were waiting. You wait very beautifully.\"")),
  X((s) => AT(3)(s) && !AUC(s).done, JE("\"The auction is at six. I shall be early, and then I shall be patient.\"")),
  X(AT(4), JE("\"The arcade. Loud, sticky, and the puzzles are rather good.\" She looks at Ashton. \"You'd hate it. You'd be good at it and hate it.\"")),
  COUNT("jessica", "jessica", (t, m) => "\"We have " + WORD(t) + ", I believe.\" She checks the map, where they are drawn as little pearls. \"" + (t > m ? "How lovely." : t === m ? "How lovely," : "How lovely.") + "\" It means something different each time."),
  { flag: "rl_tm_jessica" },   // erst am Ende: sonst liefe beim ersten Mal auch die Zeile für spätere Begegnungen
] });

// ── Vier Teams, die stehen bleiben (kurz) ──
// Schlusszeile je Team: Murmelstand (n) in der Stimme der Figur
const MARB = (n) => WORD(n) + " marble" + (n === 1 ? "" : "s");
const MINI_END = {
  branden: (n) => n ? "\"We've got " + MARB(n) + " and that's a SECRET. You didn't hear it. TRIXIE. They didn't hear it.\"" : "\"No marbles YET. That's called pacing. Runners do it.\"",
  fiona: (n) => n ? "\"We hold " + MARB(n) + ". They are cold and make a small sound together. I approve of them.\"" : "\"We hold no marbles. One arrives with nothing and one leaves with nothing. In between there is a sheet.\"",
  tobias: (n) => n ? "\"" + WORD(n).replace(/^./, c => c.toUpperCase()) + ".\" He opens his hand far enough for you to count, closes it, and goes back to watching the street." : "\"None.\" He shows you an empty palm, unbothered, and goes back to watching the street.",
  sammy: (n) => n ? "\"" + MARB(n).replace(/^./, c => c.toUpperCase()) + ".\" Very low, very slow. Then, most of an octave up: \"Is that good? I think that's good.\"" : "\"We have gathered… nothing.\" Low as a cellar. Then, most of an octave up: \"Yet. We only just sat down.\"",
};
const MINI = {
  branden: [SAY("branden")((s) => "\"Herrings! We're the Sprats! We're SMALLER fish but we're FASTER!\" He bounces on his toes. " + (step(s) ? "\"The kids at the harbor beat me. Twice. They're NINE.\"" : "\"We're doing the kids at the harbor first. They're NINE. It's basically a free marble.\"")), SAY("trixie")("\"Nine and three-quarters. The girl told us. Twice.\"")],
  fiona: [SAY("fiona")("\"The Squids are taking a dignified pause in the churchyard.\" She arranges her lace. \"Ed climbed something. Teobalt wrote it down.\""), SAY("teobalt")("\"For the record. The shipyard man makes you hold out for so many turns. Count them yourself. He counts slowly.\"")],
  tobias: [SAY("tobias")("\"Groupers.\" Nothing else follows."), SAY("hedda")("\"We are behind schedule and Rafa has found a bakery.\" Furious. \"It's a very good bakery.\"")],
  sammy: [SAY("sammy")("\"The Anchovies are resting.\" He spreads his long black coat over a bollard and sits on it. \"Leona says the customs papers are a mystery novel with one page misprinted. Eloise is drawing the cranes.\""), SAY("leona")("\"Only one line, though.\" Even, mild, a little apologetic. \"Somebody always gets one small thing wrong. I like finding out who, and why.\"")],
};
for (const [k, lines] of Object.entries(MINI)) scene("rl_tm_" + k, { steps: [
  { show: RL.TEAMS[k].members.slice(1) },
  ...lines,
  { say: k, alias: DA()[k], text: (s) => MINI_END[k](theirs(s, k)) },
] });

// ═══════════ Finale: Team-Gauntlet am Market Square ═══════════
// Paarungen fest: Ashton – Georgie (verliert), Victoria – Sunny (gewinnt), Rowan – Gideon (echtes Duell mit dem Rallye-Deck)
RL.GAUNTLET = [["ashton", "georgie", "L"], ["victoria", "sunny", "W"], ["rowan", "gideon", null]];
const PEN = (who_, opp, res) => ({ run: (s) => { const r = RL.st(s); r.fin = r.fin || []; if (!r.fin.some(x => x[0] === who_)) { r.fin.push([who_, opp, res]); if (res === "L") r.pen = (r.pen || 0) + RL.LOSS_PEN; } } });
const RES = (s) => { const r = RL.st(s); return { wins: (r.fin || []).filter(x => x[2] === "W").length, rowan: ((r.fin || []).find(x => x[0] === "rowan") || [])[2] }; };
const GL = { greeting: "The whole square is watching. Good. A game should have witnesses.", victory: "How resourceful. I'll be writing that one down.", defeat: "Noted. Every move of it. We'll play again, Vance, for something.", heroKilled: "A sacrifice. I approve of sacrifices made on purpose." };
// Preise nach Platz (STORY.reward.give): Siegerteam drei Booster pro Person; gute Plätze kleiner
const RW = () => STORY.reward;
const PRIZE = [
  { rank: [1, 1], give: [{ pack: "random", n: 3 }, { coins: 60 }, { sleeve: "random" }] },
  { rank: [2, 2], give: [{ pack: "random", n: 2 }, { coins: 30 }] },
  { rank: [3, 3], give: [{ pack: "random", n: 1 }, { coins: 25 }] },
  { rank: [4, 6], give: [{ pack: "random", n: 1 }] },
  { rank: [7, 12], give: [{ coins: 15 }] },
];
const RANK = (a, b) => (s) => { const r = (s.rally && s.rally.rank) || 99; return r >= a && r <= b; };
const ORD = (n) => n + (n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th");
const prizeSteps = () => { const out = [];
  for (const p of PRIZE) { const c = RANK(p.rank[0], p.rank[1]); for (const st of (RW() ? RW().give(p.give, { from: "augustin" }) : [])) out.push(X(c, st)); }
  return out; };
// Rest-Münzen am Preistisch (Tomi): Kleinigkeiten, der Rest zu 3 SC
const SWAP = [["Glass Marble", 2], ["Tiny Lighthouse", 3], ["Lava Glass Shard", 4]];
const tok = (s) => RL.tokens(s);
scene("rl_finale", { steps: [
  KN_SNAP,
  { run: (s) => { RL.st(s).phase = "finale"; } },
  SHOW("victoria", 1),
  N("The fifth marble clicks against the other four in Victoria's pocket. She stops dead in the street and closes her eyes for a moment, as if listening to it."),
  V("\"Five. Market Square. Now, please. With purpose.\""),
  { fx: "fadeout", ms: 500 },
  { goto: "w_market", travel: 0 },
  { fx: "fadein", ms: 500 },
  N("The square has filled up with townspeople: fishermen on their way home, the baker's apron, a constable with a bicycle. When the Herrings come round the corner at a near-run, a cheer goes up, mostly from people who don't know who you are."),
  TOMI("\"HERRINGS! FIVE!\" Tomi chalks five circles under your column so hard the chalk breaks. \"Petra! Clock!\""),
  PETRA("\"Noted.\" The brass stamp comes down on the register: THUNK. \"Your rally time is in. Now the Gauntlet.\""),
  MAYOR("\"The Gauntlet! Three tables, three challengers, drawn from the teams still out on the course! The bell calls them in, the town holds their clocks, and nobody leaves until the boards are cleared!\""),
  N("He rings the brass bell three times. Somewhere in the old town a door bangs. Somewhere by the harbor somebody swears. Within five minutes, three people come jogging onto the square from three directions."),
  SHOW(["georgie", "sunny", "gideon"], 1),
  N((s) => Who(s, "georgie") + " from the Crabs, with her dragon under her arm, counting her steps. " + Who(s, "sunny") + " from the Marlins, not even out of breath. And, last, unhurried, pulling on his white gloves, " + who(s, "gideon") + " from the Eels."),
  MAYOR("\"Table one: Mr. Beaumont-Lyle against Miss Santa! Table two: Miss Capulet against Miss Aldane! Table three,\" he dabs his forehead, \"Mr. Vance against Mr. Pryce!\""),
  A("\"Georgie Santa.\" Ashton sits down slowly. \"National under-sixteens champion. Fourteen years old, and the reigning one. With a rally deck. Wonderful. Wonderful.\" He straightens his cuffs twice. \"Be gentle with me, darling.\""),
  GE("\"Sorry,\" says Georgie, before anything has happened, and sets the dragon on the table edge."),
  V("\"I have never played Miss Aldane. I shall describe the cards to her as we go. It helps me.\""),
  SU("\"Sure! Talk all you want. I play fast.\""),
  X(MET_("gideon"), GI("\"Vance.\" He doesn't offer his hand. \"I wondered when. I'm glad it's here, in front of everyone. I don't play for nothing.\"")),
  X(NOTMET("gideon"), GI("\"Gideon Pryce.\" He doesn't offer his hand. \"I've had your placement games in my notebook since yesterday, Vance. I'm glad it's here, in front of everyone. I don't play for nothing.\"")),
  X(NOTMET("gideon"), MET("gideon", "Gideon Pryce")),
  // Rowan hat an der Arena für Inya geantwortet (or_arena_answered, 51-orientation-tours.js)
  X((s) => !!(s.flags || {}).or_arena_answered, GI("\"You answered for Miss Bell at the Arena.\" He tugs the second glove straight. \"Let us see whether you can answer for yourself.\"")),
  // Vor dem Gauntlet noch einmal ans Rallye-Deck (Spielgestalter 8.12.2026: nach der fünften Murmel ging es sonst ohne Pause ins Duell)
  PETRA("\"Two minutes to settle your decks.\" She turns a small brass sand timer over on each table. \"After that, nobody touches them.\""),
  { label: "fin_deck" },
  { prompt: "The Gauntlet is played with your rally deck.", choice: [
    { text: "Look over the rally deck.", hint: "Deck", steps: [RL.EDIT], goto: "fin_deck" },
    { text: "Shuffle up. Ready." },
  ] },
  { run: (s) => { s.vars.rl_fin_go = 1; } },
  RL.DUEL({ duel: "rl_gauntlet_gideon", opponent: "gideon", opponentName: "Gideon", deckId: "rally_gideon", lines: GL, mustWin: false,
    onWin: [PEN("rowan", "gideon", "W"), SHOW("gideon", 1), N("Gideon looks at the board for a long moment after it's over. Then he takes out the black notebook and writes, and writes, and writes."), GI("\"How resourceful.\" For once it doesn't sound like an insult.")],
    onLose: [PEN("rowan", "gideon", "L"), SHOW("gideon", 1), N("Gideon gathers his cards without any sign of triumph, as if he had only confirmed something."), GI("\"Thank you. I learned more than I expected.\" He writes one line in the notebook. \"So did you, I hope.\"")] }),
  N("You look up from your table for the first time. The other two boards are already cleared."),
  PEN("ashton", "georgie", "L"), PEN("victoria", "sunny", "W"),
  SHOW(["ashton", "georgie"], 1),
  N("At table one Ashton is leaning back in his chair with his eyes closed. He played well, the watchers are saying: better than anyone expected, better than he wanted anyone to see. He built a turn three that made two fishermen whistle. Georgie answered it on turn four, quite gently."),
  GE("\"Sorry.\" She means it. She has no idea what for."),
  A("\"Don't be, darling. That was the best game I've played all week.\" He opens his eyes. \"Tell no one. I have a reputation.\""),
  SHOW(["victoria", "sunny"], 2),
  N("At table two Victoria is still sitting very upright, her cards squared in front of her. Sunny played at sprint pace, the whole game."),
  N("Victoria played every card exactly as it was written and described the art on each one aloud, slowly. Somewhere around turn six Sunny ran out of things to hit, and Victoria had not."),
  SU("\"I lost! To the parasol!\" She's laughing. \"That was so slow. That was SO slow. Good game!\""),
  V("\"I won.\" She says it to the table, carefully, as if setting it down where it can't break. \"I should like Pippa to write that on a card.\""),
  { when: (s) => RES(s).rowan === "W", text: "Two boards out of three. The square claps for the Herrings, and Tomi chalks a 2 beside your five circles." },
  { when: (s) => RES(s).rowan !== "W", text: "One board out of three. Petra writes the two lost boards into the register: a quarter of an hour each, added to your time." },
  { when: (s) => RES(s).rowan !== "W", say: "ashton", alias: DA().ashton, text: "\"Two losses. One of them mine, so let's agree it was the important one.\"" },
  { run: (s) => { const r = RL.st(s); r.total = RL.score(s); r.rank = RL.rank(s); } },
  // ── Warten auf die anderen, Tafel ──
  SHOW(["victoria", "ashton"], 1),
  N("Then there is nothing to do but wait. The Herrings sit on the bandstand steps and watch the other teams come in one by one, sunburned, arguing, carrying each other's deck boxes. The light goes copper, then gold, then the long blue of evening."),
  SHOW("tomi", 1),
  N("At half past eight the last team limps in. Tomi climbs onto a crate and copies Petra's register onto the board, line by line, while the whole square reads over his shoulder."),
  { run: (s) => { s.minutes = Math.max(s.minutes, RL.END); } },
  { fx: "rl:final" },
  // ── Siegerehrung ──
  MAYOR("\"Academy! Port Mulligan! The results!\" The bell rings. \"Every team came home! Every single one! Two hands, one deck!\""),
  SHOW("augustin", 1, RANK(1, 1)),
  { when: RANK(1, 1), text: "He reads out the list from the bottom up, so that by the time he gets to the top the square has gone quiet. Then he reads out the top line, and it's you." },
  { when: RANK(1, 1), say: "augustin", alias: DA().augustin, text: "\"First place: the HERRINGS! Mr. Vance, Miss Capulet, Mr. Beaumont-Lyle!\"" },
  { when: RANK(1, 1), say: "tomi", alias: DA().tomi, text: "\"ELEVEN TO ONE!\" Tomi is laughing so hard he has to hold onto the board. \"Rowan, you've ruined me! I've never been happier!\"" },
  { when: RANK(1, 1), say: "ashton", alias: DA().ashton, text: "\"We won? We actually won?\" He has gone pink to the ears. \"Vance, I'm going to have to write Clemmie a second letter.\"" },
  { when: RANK(1, 1), say: "victoria", alias: DA().victoria, text: "\"First.\" She looks at the board, and then, very briefly, directly at you. \"I chose to come today. I should like it written down that it stood.\"" },
  { when: RANK(2, 3), say: "augustin", alias: DA().augustin, text: (s) => "\"In " + (s.rally.rank === 2 ? "second" : "third") + " place: the Herrings! A podium for the Wildcard and his team! Splendid!\"" },
  { when: RANK(2, 3), say: "ashton", alias: DA().ashton, text: "\"A podium. My family has stood on podiums for two hundred years, Vance, but always for horses.\"" },
  { when: RANK(2, 3), say: "victoria", alias: DA().victoria, text: "\"We are on the board in the middle of the top. I like it there. It is easy to find.\"" },
  { when: RANK(4, 12), say: "augustin", alias: DA().augustin, text: (s) => "\"And in " + ORD(s.rally.rank) + " place, the Herrings! Who came home, which is the main thing, and with a story, which is the other main thing!\"" },
  { when: RANK(4, 9), say: "ashton", alias: DA().ashton, text: "\"Middle of the table. I'll tell Clemmie we came first in style.\"" },
  { when: RANK(10, 12), say: "ashton", alias: DA().ashton, text: "\"Somebody has to hold the bottom of the table up, Vance. It's structural. I'll tell Clemmie it was structural.\"" },
  { when: RANK(4, 12), say: "victoria", alias: DA().victoria, text: "\"I won my game.\" She seems to think this settles a great deal. \"I shall remember the rest less clearly, on purpose.\"" },
  SHOW("inya", 1, (s) => RL.rank(s) !== 1 && RL.standings(s)[0].k === "inya"),
  { when: (s) => RL.rank(s) !== 1, say: "augustin", alias: DA().augustin, text: (s) => "\"And the winners: the " + RL.FISH[RL.standings(s)[0].k] + "!\" The square roars. Somewhere, " + (RL.standings(s)[0].k === "inya" ? "Inya Bell says \"Rude\" in a tone that means the opposite." : "a team that isn't yours is being hoisted onto shoulders.") },
  { when: RANK(1, 1), text: "The mayor presents the Herrings with three boosters each, a purse from the council and a box of card sleeves he describes, at length, as 'commemorative'." },
  { when: RANK(2, 6), text: "The mayor presses something into each Herring's hands from a table of prizes, and shakes every hand twice, once for each hand of the town." },
  { when: RANK(7, 12), text: "The mayor gives every team that finished a small purse from the council, with a handshake and a short speech about the breakwater." },
  ...prizeSteps(),
  // ── Petra: Island Pass, erster Stempel ──
  SHOW("petra", 1),
  N((s) => (met(s, "petra") ? "Petra" : "The clerk with the braid crown") + " closes the register, squares it, and takes a flat cardboard box from under the board."),
  { when: (s) => !s.flags.pass_got, say: "petra", alias: DA().petra, text: "\"And from the council, for every first-year who came home: an Island Pass. It is free, it is official, and it is the only document on Caldera Key that anyone enjoys carrying.\"" },
  { when: (s) => !s.flags.pass_got && !met(s, "petra"), say: "petra", alias: DA().petra, text: "\"Petra Nyqvist, town clerk. I keep the register of every place on this island. Every corner of it has a stamp, and every stamp has a booth.\"" },
  X((s) => !s.flags.pass_got, MET("petra", "Petra Nyqvist")),
  { when: (s) => !s.flags.pass_got, text: "She hands you a slim booklet folded from a misprinted card sheet, rows of Treasure Chest cut clean through the middle. Your name is already on it, in ink, spelled right." },
  { when: (s) => !s.flags.pass_got, say: "petra", alias: DA().petra, text: "\"The cover gets a Hero. Every pass has one. Which Hero goes on yours?\"" },
  { when: (s) => !s.flags.pass_got, choice: [
    { text: "\"Tarleinn the Traveler.\"", steps: [{ run: (s) => { s.vars.rl_cover = "Tarleinn the Traveler"; } }, PETRA("\"The traveler. That is either very fitting or very ambitious. We shall see which.\"")] },
    { text: "\"Nicolas, the Hidden Alchemist.\"", steps: [{ run: (s) => { s.vars.rl_cover = "Nicolas, the Hidden Alchemist"; } }, PETRA("\"A Hero who turns one thing into another. Like a form into a person.\"")] },
    { text: "\"Treasure Huntress Semi.\"", steps: [{ run: (s) => { s.vars.rl_cover = "Treasure Huntress Semi"; } }, PETRA("\"Good. A pass is a treasure map, if you fill it in properly.\"")] },
    { text: "\"Leave it plain.\"", steps: [{ run: (s) => { s.vars.rl_cover = ""; } }, PETRA("\"Plain. A man who wants the stamps to speak for him. I approve.\"")] },
  ] },
  { when: (s) => !s.flags.pass_got, run: (s) => { if (!s.pass || !s.pass.st) s.pass = { st: {}, paid: {}, day: s.day }; s.pass.paid = s.pass.paid || {}; s.pass.cover = s.vars.rl_cover || ""; s.pass.day = s.day; s.flags.pass_got = true; } },
  { when: (s) => !!s.flags.pass_got && !!s.pass && !Object.keys(s.pass.st || {}).length, say: "petra", alias: DA().petra, text: "\"The first frame is the Market Square. The booth is there, by the needle: a little roof, a violet pad, the stamp on a chain. You stamp it yourself. Do not smudge it.\"" },
  LEARN("petra_1", "petra_2", "petra_7"),
  NOTE("petra", "Gave every rally finisher an Island Pass. Full pages pay a card at the Town Hall; the whole pass pays more."),
  SHOW(["victoria", "ashton"], 1, (s) => !!s.flags.pass_got && !!s.pass && !Object.keys(s.pass.st || {}).length),
  { when: (s) => !!s.flags.pass_got && !!s.pass && !Object.keys(s.pass.st || {}).length, text: "You walk over to the booth with Victoria and Ashton at your shoulders. Half the square watches you do it, which is ridiculous, and which you find you don't mind." },
  { fx: "rl:stamp" },
  { when: (s) => !!s.pass && !!(s.pass.st || {}).w_market, say: "petra", alias: DA().petra, text: "\"There. You exist. Fill a page and bring it to me at the Town Hall: the council pays for full pages.\"" },
  { when: (s) => !!s.pass && (s.pass.st || {}).main_gate == null, say: "petra", alias: DA().petra, text: "\"And a second one, on the house. You arrived on this island through the Main Gate, and I have the paperwork to prove it.\" THUNK." },
  { when: (s) => !!s.pass && !!s.pass.st && s.pass.st.main_gate == null, run: (s) => { s.pass.st.main_gate = s.day; } },
  // ── Wilf fährt mit dem Inselkarren vor (96-travel.js; Spielgestalter 22.12.2026: „direkt nach der Rallye“) ──
  N("Hooves on the cobbles, in no hurry whatsoever. The crowd parts for a pony cart stacked with crates. A chestnut pony stops exactly in front of the prize table, looks at the mayor, and yawns."),
  SHOW("wilf", 1),
  { when: (s) => !met(s, "wilf"), say: "wilf", alias: DA().wilf, text: "\"Evening, young'uns. Wilf Kettering. I'm the island cart. Well, Parsnip's the cart. I'm the bit that talks.\"" },
  { when: (s) => met(s, "wilf"), say: "wilf", text: "\"Evening, young'un! Parsnip said you'd come home. I had a coin on it with her. I owe her a carrot.\"" },
  X((s) => !met(s, "wilf"), MET("wilf", "Wilf Kettering")),
  WILF("\"Now you've a pass, you've a ride. Ten Smug Coins a head, and me and Parsnip'll take you to any place you've a stamp for. Stand at one of Petra's booths and wave.\""),
  WILF("\"Six in the morning till nine at night, that's us. Nine till midnight it's young Finnian, my partner. He's out with the honey any road, once the bees are abed, so he picks up whoever's about.\""),
  A("\"A timetable that ends at midnight.\" Ashton puts a hand on his heart. \"Vance, this island has just become civilized.\""),
  WILF("\"It's a cart, lad. You'll be sat on turnips.\""),
  LEARN("wilf_1", "wilf_5"),
  NOTE("wilf", "Drives you from any road to any place stamped in your Island Pass for ten Smug Coins a head, from six in the morning. From nine until midnight his partner Finnian Roe has the reins. Every stamp booth is a stop."),
  // ── Rest-Münzen am Preistisch ──
  { when: (s) => tok(s) > 0, say: "tomi", alias: DA().tomi, text: (s) => "\"Leftover tokens! The council's prize table takes them, tonight only.\" Tomi taps a tray of oddments: glass marbles, souvenir lighthouses, splinters of crater glass. \"You've got " + WORD(tok(s)) + ". What'll it be?\"" },
  { label: "swap" },
  { when: (s) => tok(s) > 0, choice: [
    ...SWAP.map(([it, n]) => ({ text: it + " (" + n + " tokens)", when: (s) => tok(s) >= n, steps: [RL.TOKENS(-n, "Prize table"), { item: it }], goto: "swap" })),
    { text: "Cash in the rest (3 SC each).", steps: [{ run: (s) => { s.vars.rl_cash = tok(s); } }, { text: (s) => "Tomi counts " + WORD(s.vars.rl_cash) + " token" + (s.vars.rl_cash === 1 ? "" : "s") + " into a cash box, writes it in his third ledger, and counts out " + (s.vars.rl_cash * 3) + " Smug Coins. \"Procurement.\"" },
      { run: (s) => { s.coins = (s.coins || 0) + (s.vars.rl_cash || 0) * 3; RL.st(s).tok = 0; try { toast("coin", "+" + ((s.vars.rl_cash || 0) * 3) + " SC", "Rally Tokens cashed in"); sfx("shop_purchase", .45); } catch (e) {} } }] },
  ] },
  // ── Deck behalten, Abschied ──
  { run: (s) => { RL.keep(s); const r = RL.st(s); r.phase = "done"; s.flags.town_shops_open = true; s.flags.rl_done = true; s.flags.follow_victoria = false; s.flags.follow_ashton = false; s.minutes = Math.max(s.minutes, RL.END); } },
  N("(The rally deck is yours now: 'Town Rally' is in your deck box next to your own, and every card you won is in your collection.)"),
  N("The square starts to empty. The shops along it put their lights on and their prices up, all at once, as if the rally had been holding the town's breath."),
  A("\"Well. That was the most fun I've had with my clothes on in a month.\" He looks down. \"Mud. Still mud. Goodnight, Vance. Victoria.\" He bows, a real one. \"Herrings forever, or at least until breakfast.\""),
  V("\"Goodnight, Mr. Beaumont-Lyle.\" Then, to you: \"Thank you for telling me the plan. It changed a great deal, and you told me every time.\" She opens her parasol, although the sun is gone, and walks off toward the cart stand with purpose."),
  TH("Five marbles, a deck of rubbish that's mine now, a pass with one stamp in it. Mama's kitchen keeps supper late on rally night, somebody said. I could eat a herring."),
  AFF("victoria", 2, "Won the Town Rally's Gauntlet board beside you"), AFF("ashton", 2, "Herrings together"),
  { mapTo: ["market", 33, 26] },
] });
})(defineWorld, defineScene);
</script>
