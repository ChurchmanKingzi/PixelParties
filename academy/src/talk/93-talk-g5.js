<script>/* 93-talk-g5.js */
// GESPRÄCHSSTUFEN, GRUPPE 5 (obere Jahrgänge): Ophelia, Cati, Saoirse, Priya, Wren, Shirin, Imara, Thandi, Pilar, Octavia, Dom, Kenji.
// Auftrag des Autors: nach den Placements und nach jedem großen Ereignis neue Sätze und neue Plätze (Rahmen: 06-talk.js, 99-talk-route.js).
// Szenen talk_<id>_<stufe> für post_placement, day2, classes, club_fair, bonfire, town, beach, week2 (wo die Figur zu sehen ist), dazu
//   talk_<id>_tod: ein Verteiler. Am Truth-or-Dare-Abend und am Tag danach hat die Stufe „tod“ Vorrang, der Rückgriff in 99-talk-route.js
//   ginge dann auf week2 (auch an Tag 3–4). Der Verteiler spielt stattdessen die Szene der Stufe OHNE tod (BASE), vorher bei manchen
//   einmal eine Zeile über die Nacht am Feuer (die oberen Jahrgänge waren nicht dabei; sie haben nur davon gehört).
// Aufbau jeder Szene (TALK): Kennenlernen mit MET, falls met_<id> fehlt (MEET[id] oder o.meet), dann der Hauptteil (o.main);
//   Flag talk_<id>_<stufe>_seen; beim nächsten Ansprechen derselben Stufe einmal die Zeile o.again (Flag talk_<id>_<stufe>_a1), ab Tag 2
//   danach reihum Smalltalk und Tipps aus SMALL5[id] (Situationsmodus, Kopf von 93-talk-g4.js; Zähler s.vars.sm_<id>).
// SITUATIONSMODUS (Autor): Ab Tag 2 sind die Gespräche vor allem situativ (Lage, Termine, Tipps, Smalltalk). Persönliche Inhalte
//   (Herkunft, Familie, Vorlieben, Geschichten) dürfen weiter vorkommen, im Hauptteil oder als eigene Antwortoption; bevorzugt aus
//   vorhandenen, noch offenen Fakten der Master-Liste (python3 tools/knowledge_report.py --open --char <id>), statt neue zu erfinden.
//   Was Tag 1 schon erzählt (z. B. Catis Halyard Isles, Thandis Thesis, Imaras Studium, Saoirses Platz zwei), kommt später nur, wenn
//   Rowan es noch nicht weiß (KNOWS bzw. Notiz). Orientation (Tag 2, 9 Uhr): Rückblicke erst ab 10 Uhr (ORDONE, aus 93-talk-g4.js).
//   Battle Team: Training werktags 15–18 Uhr in der Großen Arena, Tribüne offen (91-ambient.js LOCKS). Aufnahme nur auf Einladung;
//   Ausnahme Open Tryouts an Tag 33 (Bibel battle_team_tryouts, ab Tag 12 bekannt): Dom und Priya erklären sie im Smalltalk (TRYON).
// Plätze (SCHED): eigene Zeilen in STORY.talkAt, je Figur in Vorrang-Reihenfolge (eine Zeile gilt nur, wenn keine frühere derselben Figur
//   gilt). Die Zeilen von 91-ambient.js (PLAN) weichen automatisch, solange eine dieser Zeilen gilt. Stufe hier ohne tod (EP), damit die
//   Figuren am Tag nach Truth or Dare nicht verschwinden. Dom und Kenji haben sonst keinen Platz (kein PLAN); Thandi im PLAN nur nachts.
//   Club Fair Tag 3 (14:30–17:00, Quad um den Brunnen): Das Battle Team hat KEINEN Stand (nur auf Einladung; Autor): Dom 44/26, Priya 45/27 und
//   Saoirse 46/26 stehen am Rand und werden ständig danach gefragt; Tutor Desk Shirin 29/25;
//   Gartenclub Wren 26/33; Chor Thandi 41/24; Kasse Imara 39/27; Pilar 36/31 (13:30–17:30); Octavia 33/31 (15:30–16:45); Ophelia 43/32.
//   Bonfire Tag 5 (Commons, um die Feuerstelle 46/33): Ophelia 40/35, Saoirse 50/35, Cati 52/32 (bis 22:00/22:30; am Truth-or-Dare-Abend
//   nur bis 21:30), Priya 38/31 (19:30–21:00), Pilar 48/29 (19:00–20:30).
// Neue Flags: talk_<id>_<stufe>_seen, talk_<id>_tod_seen, talk_<id>_<stufe>_a1 (Variablen sm_<id>, sm_<id>_i); g5_cati_sack, g5_saoirse_surf, g5_shirin_hoops, g5_thandi_choir, g5_dom_filed,
//   g5_dom_invited, g5_dom_review, g5_priya_market, g5_kenji_fire, g5_cati_limpets, g5_pilar_stayed, g5_octavia_sat.
(function(world, scene){
const EP = (s) => { try { if (s && s.flags && s.flags.tod_attended) { const f = Object.assign({}, s.flags); delete f.tod_attended; return STORY.epoch(Object.assign({}, s, { flags: f })); } return STORY.epoch(s); } catch (e) { return null; } };
const IS = (...e) => (s) => e.indexOf(EP(s)) >= 0;
const DAY = (...d) => (s) => d.indexOf(s.day) >= 0;
const H = (a, b) => (s) => s.minutes >= a * 60 && s.minutes < b * 60;
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7;   // Tag 1 ist ein Montag: 0 = Mo … 5 = Sa, 6 = So
const D2 = (s) => s.day >= 2, WD = (s) => s.day >= 2 && DOW(s) <= 4, WE = (s) => s.day >= 2 && DOW(s) >= 5;
const ON = (...d) => (s) => s.day >= 2 && d.indexOf(DOW(s)) >= 0;
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s));
const MET_ = (id) => (s) => !!s.flags["met_" + id];
const TODT = (s) => !!(STORY.days && STORY.days.todTonight && STORY.days.todTonight(s));
const NOTLATE = (s) => !(TODT(s) && s.minutes >= 1290);   // am Truth-or-Dare-Abend gehört die Feuerstelle ab 21:30 den First-Years
const MONDAY2 = (s) => s.day >= 8 && DOW(s) === 0;

// ── Plätze ──
const PLACES = {};
function SCHED(id, rows) {
  const prev = [];
  for (const [tag, lid, spot, cond] of rows) {
    const before = prev.slice();
    const when = (s) => { try { return !!s && !!cond(s) && !before.some(c => c(s)); } catch (e) { return false; } };
    prev.push(cond);
    const t = { id, lid, spot, when, tag: "g5" + tag };
    STORY.talkAt.push(t);
    // HERE liest t.when zur Laufzeit: 99-talk-route.js wickelt es in die Abendregel (STORY.evening) ein, danach gilt ein Platz,
    // den die Figur abends verlassen hat, auch für HERE nicht mehr (Orts-Prüfung, Runde 10)
    (PLACES[id] = PLACES[id] || {})[tag] = (s) => !!t.when(s);
  }
}
const HERE = (id, tag) => (s) => !!(PLACES[id] && PLACES[id][tag] && PLACES[id][tag](s));
const PLAN = (id, key) => (s) => { try { return !!(STORY.ambient && STORY.ambient.at && STORY.ambient.at(id, s) === key); } catch (e) { return false; } };
const FAIR = AND(DAY(3), H(14.5, 17));
STORY.talkAt = STORY.talkAt || [];
SCHED("dom", [
  ["pp", "duel_terraces", ["campus_west", 57, 44], IS("post_placement")],
  ["fair", "quad", ["campus_core", 44, 26], FAIR],
  ["board", "quad", ["campus_core", 42, 31], AND(OR(DAY(2), MONDAY2), H(7.5, 9))],
  ["arena", "great_arena", ["campus_west__0", 23, 14], AND(WD, H(15, 18))],
  ["shop", "card_shop", ["town_north__2", 10, 9], AND(ON(5), H(11, 14))],
  ["terr", "duel_terraces", ["campus_west", 57, 44], AND(WE, H(14, 17))],
  ["sky", "spectral_terrace", ["spectral", 35, 40], AND(D2, H(19, 21))],
]);
SCHED("kenji", [
  ["pp", "duel_terraces", ["campus_west", 63, 46], IS("post_placement")],
  ["board", "quad", ["campus_core", 43, 30], AND(OR(DAY(2), MONDAY2), H(7.5, 9))],
  ["arena", "great_arena", ["campus_west__0", 8, 14], AND(WD, H(15, 18))],
  ["terr", "duel_terraces", ["campus_west", 63, 46], AND(D2, OR(H(11, 14), H(18, 23), AND(WE, H(10, 18))))],
]);
SCHED("priya", [
  ["fair", "quad", ["campus_core", 45, 27], FAIR],
  ["fire", "bonfire_pit", ["commons", 38, 31], AND(DAY(5), H(19.5, 21))],
]);
SCHED("saoirse", [
  ["fair", "quad", ["campus_core", 46, 26], FAIR],
  ["fire", "bonfire_pit", ["commons", 50, 35], AND(DAY(5), H(19, 22.5), NOTLATE)],
  ["bar", "bar", ["harbour__1", 11, 8], AND(DAY(6), H(19, 22.5))],
  ["beach", "beach_cove", ["tide", 52, 41], AND(DAY(7), H(13, 17.5))],
]);
SCHED("cati", [
  ["fire", "bonfire_pit", ["commons", 52, 32], AND(DAY(5), H(19, 22.5), NOTLATE)],
  ["market", "night_market", ["harbour", 36, 16], AND(DAY(6), H(18, 21.5))],
]);
SCHED("ophelia", [
  ["fair", "quad", ["campus_core", 43, 32], FAIR],
  ["fire", "bonfire_pit", ["commons", 40, 35], AND(DAY(5), H(19, 22), NOTLATE)],
  ["town", "main_street", ["town_north", 33, 22], AND(DAY(6), H(11, 14))],
]);
SCHED("wren", [
  ["fair", "quad", ["campus_core", 26, 33], FAIR],
]);
SCHED("shirin", [
  ["fair", "quad", ["campus_core", 29, 25], FAIR],
  ["hoops", "gym", ["campus_sw__3", 21, 11], AND(ON(5), H(14, 17))],
]);
SCHED("imara", [
  ["fair", "quad", ["campus_core", 39, 27], FAIR],
  ["bank", "main_street", ["town_north", 28, 19], AND(ON(5), H(10, 13))],
]);
SCHED("thandi", [
  ["fair", "quad", ["campus_core", 41, 24], FAIR],
  ["gate", "main_gate", ["gate", 34, 13], AND(ON(5), H(9, 12))],
  ["choir", "theatre", ["campus_east__4", 20, 9], AND(ON(5), H(15, 17))],
  ["beach", "beach_cove", ["tide", 40, 34], AND(DAY(7), H(14, 17.5))],
  ["lab", "design_lab", ["campus_east__0", 19, 7], AND(WD, H(14, 17))],
  ["desk", "spectral_lobby", ["spectral", 38, 33], AND(D2, OR(H(7, 9), H(18, 22)))],
]);
SCHED("pilar", [
  ["fair", "quad", ["campus_core", 36, 32], AND(DAY(3), H(13.5, 17.5))],
  ["poster", "quad", ["campus_core", 36, 32], AND(DAY(2), H(15, 17))],
  ["fire", "bonfire_pit", ["commons", 48, 29], AND(DAY(5), H(19, 20.5))],
  ["market", "night_market", ["harbour", 31, 16], AND(DAY(6), H(18, 20))],
  ["minute", "quad", ["campus_core", 31, 34], AND(MONDAY2, H(7.5, 9))],
]);
SCHED("octavia", [
  ["fair", "quad", ["campus_core", 33, 32], AND(DAY(3), H(15.5, 16.75))],
  ["cafe", "cafe", ["town_north__0", 15, 10], AND(ON(5), H(10, 13))],
  ["quad", "quad", ["campus_core", 31, 23], AND(ON(1, 2, 4), H(15, 17.5))],
]);

// ── Szenenbau ──
const VIEW = { bg: "@view", when: (s) => typeof CMAP !== "undefined" && !!CMAP && !!CMAP.A && !CMAP.A.inside };
const N = (t, w) => Object.assign({ text: t }, w ? { when: w } : {});
const R = (t) => ({ say: "rowan", text: t });
// Strings und Text-Funktionen sind Zeilen der Figur; gesprochene Optionen ("…") wiederholt Rowan.
const LN = (id, a) => (a || []).map(x => {
  if (typeof x === "string" || typeof x === "function") return { say: id, text: x };
  if (x && x.choice) return Object.assign({}, x, { choice: x.choice.map(o => Object.assign({}, o, { steps: [
    ...((typeof o.text === "string" && o.text.charAt(0) === "\"" && !o.quiet) ? [R(o.text)] : []), ...LN(id, o.steps || [])] })) });
  return x;
});
const MEET = {};
function TALK(id, ep, o) {
  const k = "talk_" + id + "_" + ep, seen = k + "_seen";
  scene(k, { steps: [
    VIEW,
    { when: (s) => !s.flags["met_" + id], jump: "meet" },
    { label: "main" },
    // auch nach dem Kennenlernen: _seen ohne Bekanntschaft (week2 ab Tag 15, 99-talk-route.js, O-341) → gleich „again“
    { when: (s) => !!s.flags[seen], jump: "again" },
    ...LN(id, o.main),
    { flag: seen }, { time: o.time || 5 }, { end: true },
    { label: "meet" },
    ...LN(id, o.meet || MEET[id]),
    { jump: "main" },
    { label: "again" },
    // ab Tag 2: beim ersten Wiedersehen die Zeile der Stufe, danach reihum Smalltalk und Tipps (SMALL5[id], je Figur unten; Helfer aus 93-talk-g4.js)
    ...(ep !== "post_placement" && SMALL5[id] && SMALL5[id].length && G45.SMALLRUN
      ? [{ when: (s) => !!s.flags[k + "_a1"], jump: "small" }, ...LN(id, o.again), { flag: k + "_a1" }, { talk: true, time: 2 }, { end: true },
         { label: "small" }, ...G45.SMALLRUN(id, (st) => LN(id, st), SMALL5[id])]
      : [...LN(id, o.again), { talk: true, time: 2 }])
  ] });
}
// Stufe ohne Truth or Dare: welche Szene die Figur ohne die Nacht am Feuer spielen würde
const BASE = (id, s) => { try { if (typeof STORY.talkScene !== "function") return null; const f = Object.assign({}, s.flags); delete f.tod_attended;
  return STORY.talkScene(id, Object.assign({}, s, { flags: f })); } catch (e) { return null; } };
function TOD(id, eps, lines) {
  const k = "talk_" + id + "_tod", seen = k + "_seen", steps = [];
  if (lines) steps.push({ when: (s) => !!s.flags["met_" + id] && !s.flags[seen], jump: "tod" });
  for (const e of eps) steps.push({ when: (s) => BASE(id, s) === "talk_" + id + "_" + e, scene: "talk_" + id + "_" + e });
  steps.push({ end: true });
  if (lines) steps.push({ label: "tod" }, VIEW, ...LN(id, lines), { flag: seen }, { talk: true, time: 3 });
  scene(k, { steps });
}
const RANK = (s) => { const p = PLACEMENT(s); return p.rank ? String(p.rank) : "somewhere near the bottom"; };
const REC = (s) => PLACEMENT(s).rec;
const WINS = (s) => PLACEMENT(s).wins;
const RANA_WON = (s) => PLACEMENT(s).rana === "won";      // Rowan hat Runde 1 gegen Rana gewonnen
// ── Situationsmodus ab Tag 2 (Kopf von 93-talk-g4.js): Smalltalk-Pools SMALL5[id] = [{ when, steps }], Helfer aus STORY.g45 ──
const G45 = STORY.g45 || {};
const SMALL5 = {};
const SM = (when, ...steps) => ({ when, steps });
const EVNEXT = (s) => G45.EVNEXT ? G45.EVNEXT(s) : null, EVN_ = (s) => !!EVNEXT(s);
const BTNEXT = (s, we) => G45.BTNEXT ? G45.BTNEXT(s, we) : "Weekdays at three", BTON = (s) => !!(G45.BTON && G45.BTON(s));
const WHERE = (s, id) => G45.WHERE ? G45.WHERE(s, id) : null, AT_ = (id) => (s) => !!s.flags["met_" + id] && !!WHERE(s, id);
const CAP = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const DOWI = (d) => ((d - 1) % 7 + 7) % 7;
const ORDONE = (s) => G45.ORDONE ? G45.ORDONE(s) : (s.day > 2 || s.minutes >= 600);
const TRYON = (s) => !!(G45.TRYON && G45.TRYON(s)), TRYWHEN = (s) => G45.TRYWHEN ? G45.TRYWHEN(s) : "on the thirty-third";
const SNAPDONE = (s) => !!(G45.SNAPDONE && G45.SNAPDONE(s));
const NOTED = (id, re) => (s) => !!(s.notes && s.notes[id] && s.notes[id].some((x) => re.test(x)));
// Saoirse als Rowans Fan (55f-saoirse-fan.js): Flag, Rowans Ladder-Zeile, Zahl in Worten
const SFAN = (s) => !!(s && s.flags && s.flags.saoirse_fan);
const SFAN1 = (s) => SFAN(s) && s.day > ((s.vars || {}).sfan_day || 99);   // frühestens am Tag nach dem ersten Spiel
const SFLINE = (s) => { try { return (STORY.ladder && STORY.ladder.my) ? STORY.ladder.my(s) : 143; } catch (e) { return 143; } };
const SFLW = (n) => n === 100 ? "a hundred" : n > 100 ? "a hundred and " + WORDS(n - 100) : WORDS(n);
// Ungeschlagene der Placements (ohne Rowan), mit Beschreibungen je Sprecher: UNBW(s, { georgie: "…", … })
const UNB = (s) => { const pre = ["georgie", "inya", "eberhart"]; return PL_IDS.filter((id) => id !== "rowan" && PL_WINS(s, id, 3) === 3).sort((a, b) => (pre.indexOf(a) + 1 || 9) - (pre.indexOf(b) + 1 || 9)); };
const UNBW = (s, names, tail) => { const a = UNB(s).map((id) => names[id] || id); if (tail) a.push(tail); return a.length > 1 ? a.slice(0, -1).join(", ") + " and " + a[a.length - 1] : a.join(""); };

// ═══════════ OPHELIA ═══════════ (Rare Hall, 2. Jahr; Victorias Schwester; nimmt alles wörtlich)
// Smalltalk ab Tag 2 (reihum, nach Zustand): Termine, Board, wo Victoria ist, Mess, Battle Team, Kessler
// PRE_: Einladung zum Zuschauen beim Training, nur solange Rowan nicht selbst im Team ist (team_pick, 55e-captains-choice.js)
const PRE_ = (s) => s.day >= 2 && !s.flags.team_pick;
const NOBT_ = (s) => PRE_(s) && !s.flags.bt_practice_seen;   // noch kein Training gesehen (51c-bt-practice.js)
const NOINV = (s) => !KNOWS(s, "lilia_x_invite_only");       // „kein Stand, nur auf Einladung“ noch von niemandem gehört
const WET = (s) => !!(STORY.weather && STORY.weather.wet && STORY.weather.wet(s));
// Freshman Cup (Tag 19–20, 55h-freshman-cup.js): gewonnen bzw. unter den letzten Acht (vars.cup_seed); Nachhall ab Tag 21 bis Tag 90
const CUPD = (s) => s.day >= 21 && s.day <= 90, CUPWON = (s) => CUPD(s) && !!s.flags.freshman_cup_won;
const CUP8 = (s) => CUPD(s) && !s.flags.freshman_cup_won && (s.vars || {}).cup_seed > 0 && (s.vars || {}).cup_st >= 11;
// Post (96-mail.js): liegt gerade etwas für Rowan bereit; hat er schon einmal Post bekommen
const POSTIN = (s) => !!(STORY.post && STORY.post.waiting && STORY.post.waiting(s).length);
const POSTED = (s) => !!(s.post && s.post.log && s.post.log.length);
const TP_ = (s) => !!s.flags.team_pick;                 // Rowan spielt selbst im Team (bt_induction)
// Lilia: CAPTOUR Wochenenden von Woche 1–3 (Turnier, Eröffnungstour), CAPLAND Wochenenden danach auf dem Festland (93-talk-g4.js)
const D2_ = (s) => s.day >= 2, CAPTOUR = (s) => !!(G45.CAPTOUR && G45.CAPTOUR(s)), CAPLAND = (s) => !!(G45.CAPLAND && G45.CAPLAND(s));
const CAPBACK = (s) => G45.CAPBACK ? G45.CAPBACK(s) : "the third Sunday of term";
const DOWN = G45.DOWN || ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const EVL = (f) => (s) => { const e = EVNEXT(s); return e ? f(e, s) : ""; };
SMALL5.ophelia = [
  SM(EVN_, EVL((e) => "\"" + CAP(e.txt) + ", " + e.when + ". " + CAP(e.det) + ".\" She says it like a weather report. \"Go or don't. Decide before, not on the way.\"")),
  SM(D2_, "\"I read the board this morning. All of it. You moved or you didn't. I'm not telling you which; go and look.\""),
  SM(AT_("victoria"), (s) => "\"Victoria's " + WHERE(s, "victoria") + ".\" Flat. \"I'm not saying it so you'll go. I'm saying it so you won't be surprised.\""),
  SM(null, "\"The Mess: breakfast seven till nine-thirty, lunch eleven-thirty till two, dinner five-thirty till eight-thirty. Your lot eat at Mama's anyway. Eat somewhere.\""),
  SM(NOBT_, "\"The Battle Team trains in the Arena. People go and watch.\" A shrug. \"Victoria says the lighting's ugly. She's right.\""),
  SM((s) => s.day >= 8 && KNOWS(s, "brant_x_bad_trades"), "\"Kessler's been trading on the Terraces again at lunch. Gold chain, hand on the shoulder.\" Her jaw sets. \"Don't.\""),
];
MEET.ophelia = [
  N("Short dark-blond hair that has met kitchen scissors, a red jacket with the sleeves shoved up, blue collar unbuttoned. She looks at you as if you were a delivery."),
  { say: "ophelia", alias: "Girl with chopped blond hair", text: "\"Ophelia Capulet. Second year. My sister's a first-year, Victoria. If you're decent to her, we're fine. That's the whole speech.\"" },
  LEARN("ophelia_5", "ophelia_like_3"),
  MET("ophelia", "Ophelia Capulet"),
  NOTE("ophelia", "Second year in Rare Hall, Victoria's older sister. Blunt; takes everything at face value."),
];
TALK("ophelia", "post_placement", {
  main: [
    N("Ophelia stands square, arms folded, frowning at the nearest door as if it owed her money. She frowns at you the same way, which seems to be a greeting."),
    (s) => "\"Vance. You played Rana first.\" " + (RANA_WON(s) ? "A nod. \"You won. She'll have learned more from it than you did.\"" : "A nod. \"She won. Good. She needed one.\""),
    TELL("ophelia", "rowan_x_placement_record"),
    "\"She came in the year I did. She's better than her collar. That isn't a secret, it's a fact people don't like.\"",
    LEARN("rana_1", "ophelia_x_rates_rana"),
    "\"Victoria went one and two. Lost to the Lund girl with the camera, lost to the Abernathy boy who talks, beat the Lafayette girl in the beret in the last round.\" A pause. \"It's on the results sheet. I read the whole sheet. I wasn't looking for anyone.\"",
    LEARN("ophelia_x_reads_lists"),
    { choice: [
      { text: "\"Did you watch any of her games?\"", steps: [
        "\"No.\" A pause. \"I happened to be standing in the doorway of Dome 2. Doorways are a place to stand.\"",
        LEARN("ophelia_x_doorway"),
        NOTE("ophelia", "Says she didn't watch her sister's placements. She was standing in the doorway of Dome 2 at the time."),
        "\"She won the last one cleanly. She looked at the cards the whole time, as if they were paintings. They're not paintings. It worked anyway.\"",
      ] },
      { text: "\"How do you know who I played?\"", steps: [
        "\"The results sheet is on the path. I read it. All of it.\" She frowns. \"Was that a joke? Meaning what?\"",
        LEARN("ophelia_habit"),
        "\"Thirty-eight names, nineteen tables, three rounds. It takes four minutes. People act as if it were a hobby.\"",
      ] },
      { text: "\"Tell Victoria well played from me.\"", steps: [
        "\"Tell her yourself. She has ears. Both of them work.\"",
        LEARN("ophelia_dislike_4"),
        AFF("ophelia", -1, "You tried to talk to Victoria through her."),
      ] },
      { text: "\"Rough afternoon.\"", steps: [
        "\"It was three games. Rough is when the boiler goes in January.\"",
        (s) => WINS(s) <= 1 ? "\"You'll have a worse week than today and a better one. Both before October. Eat properly in between.\"" : "\"You won more than you lost. Don't get used to it; nobody does here.\"",
      ] },
    ] },
    "\"Supper's at six. Your lot eat at Mama Odalys's. Don't be late; she notices.\"",
    LEARN("odalys_x_kitchen_rules"),
  ],
  again: ["\"Supper's at six. Go.\""],
});
TALK("ophelia", "day2", {
  main: [
    (s) => s.minutes < 465 ? "\"The board goes up at quarter to eight.\" She says it the way other people say good morning. \"I shall read the whole of it. Every name. I won't be looking for anyone in particular.\""
      : "\"You're on the board. " + RANK(s) + ".\" She says it the way other people say good morning. \"I read the whole board at quarter to eight. Every name. I wasn't looking for anyone in particular.\"",
    TELL("ophelia", "rowan_x_placement_record"),
    N("She says it a little too fast. Somewhere in the hundreds there is a Capulet who is not her."),
    LEARN("ophelia_x_reads_lists"),
    { when: ORDONE, say: "ophelia", text: "\"Orientation. Did you go? The Charter part matters. The rest is people introducing themselves for an hour.\"" },
    { when: (s) => !ORDONE(s), say: "ophelia", text: "\"Orientation's at nine. Go. The Charter part matters. The rest is people introducing themselves for an hour.\"" },
    { choice: [
      { text: "\"The council president was something.\"", when: ORDONE, steps: [
        "\"Sterling? She said nothing wrong. That's her whole talent. I'd vote for her. I wouldn't eat with her.\"",
        LEARN("ophelia_x_on_octavia"),
      ] },
      { text: "\"I'll be there.\"", when: (s) => !ORDONE(s), steps: [
        "\"Sit near the front for the Charter. After that you can sleep; nobody checks.\"",
      ] },
      { text: "\"I didn't make it.\"", when: ORDONE, steps: [
        "\"Then read the Charter. It's eleven pages. I'll know if you didn't.\"",
        N("She won't. She looks as if she would."),
      ] },
    ] },
  ],
  again: ["\"I'm not hovering. I'm standing. There's a difference and I'm on the right side of it.\""],
});
// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt morgens in der Rare-Hall-Lobby; nachmittags auf den Terraces, abends in der Mess
// (spät abends wieder in der Lobby: eve_ophelia_day2 aus 99-talk-route.js, ab dem Wiedersehens-Teil der Grundfassung)
STORY.talkHome.ophelia_day2 = ["rare_lobby"];
TALK("ophelia", "day2@duel_terraces", {
  main: [
    N("At the top of the Duel Terraces Ophelia stands square on the highest step, arms folded, watching the tables below as if each of them owed her money."),
    "\"Nineteen ranked games finished on these steps since two o'clock. I've seen the end of every one.\" Flat. \"The ends are the only part that counts. The middles are people sighing.\"",
    (s) => s.minutes < 840 ? "\"Your lot are still on the tours. Two of you came straight from the fountain on your break and lost straight away. That's normal. It's the walking.\""
      : "\"Your lot came down straight from the tours and lost straight away. That's normal. It's the walking.\"",
    { choice: [
      { text: "\"How can you follow nineteen tables at once?\"", steps: [
        "\"I don't. I watch the hands. People stop moving their hands when they've lost. Then I look.\"",
      ] },
      { text: "\"I'll tell Victoria you were waiting for her up here.\"", steps: [
        "\"I'm not waiting. I'm standing.\" Her arms fold tighter. \"And if I were waiting, I'd tell her myself. I have a mouth. It works.\"",
      ] },
      { text: "Stand beside her and watch the tables too, without comment.", steps: [
        N("You take the step beside her. For a while neither of you says anything; below you a game ends, and then another."),
        "\"Table four should have conceded ten turns ago.\" That is all. It sounds, very slightly, like company.",
        AFF("ophelia", 2, "Watched the tables with her without making conversation."),
      ] },
    ] },
  ],
  again: ["\"Still standing.\" She doesn't turn round."],
});
TALK("ophelia", "day2@cafeteria", {
  main: [
    N("In the Mess at dinner Ophelia eats alone at the end of a long table, sleeves shoved up, working through her plate in a fixed order: the vegetables first, then the rest."),
    "\"You're Commons. Your lot eat at Mama Odalys's.\" She doesn't stop eating. \"So either you're lost, or you've come to look at us. We're not much to look at. We chew.\"",
    "\"Dinner's till eight-thirty. The soup's the only thing they never get wrong.\"",
    { choice: [
      { text: "Get a bowl of the soup and sit down across from her.", steps: [
        N("You come back with a bowl of soup and sit down opposite. She looks at the bowl, then at you, then pushes the bread basket an inch in your direction."),
        "\"Good choice.\" A pause. \"That's not a compliment. It's the soup.\"",
        AFF("ophelia", 2, "Sat down and ate with her."),
        NOTE("ophelia", "Eats dinner alone at the end of a long table in the Mess, in a fixed order. Recommends the soup."),
      ] },
      { text: "\"Do you always eat on your own?\"", steps: [
        "\"I eat. Sometimes there are people.\" She considers the question as if it were a fair one, and seems to decide it is. \"Today there aren't. Tomorrow there might be.\"",
      ] },
      { text: "\"Honestly, Mama's food is better.\"", steps: [
        "\"Then go to Mama's.\" Not unkindly; she simply means it. \"It isn't a competition. It's dinner.\"",
      ] },
    ] },
  ],
  again: ["\"Soup's still there.\""],
});
TALK("ophelia", "classes", {
  main: [
    { when: DAY(3), say: "ophelia", text: (s) => "\"First classes. " + (s.minutes < 780 ? "You've Practicum with Delgado at twelve-thirty." : "You had Practicum with Delgado.") + " She'll tell you your legs are weak. She's right. She's right about everybody's.\"" },
    { when: DAY(3), ...LEARN("rox_x_weak_legs") },
    { when: DAY(5), say: "ophelia", text: (s) => "\"Card Design with the Founder " + (s.minutes < 630 ? "this morning. He tells stories." : "this morning, if you went. He tells stories.") + " Write down the exercises; forget the stories.\"" },
    { when: DAY(5), ...LEARN("chuck_1") },
    "\"The second-floor faucet in Rare Hall has been dripping since August. I fixed it this morning. Nobody asked who did. Good.\"",
    LEARN("ophelia_6", "ophelia_like_2"),
    NOTE("ophelia", "Fixed a dripping faucet in Rare Hall herself, and was pleased that nobody asked who did it."),
    { choice: [
      { text: "\"You fix taps?\"", steps: [
        "\"Somebody has to. The porter's form takes nine days. A washer takes four minutes.\"",
      ] },
      { text: "\"Is there anything you can't do? You're amazing.\"", steps: [
        "\"Lots of things. Singing. Pastry.\" Flat. \"Don't do that. Say the useful thing or say nothing.\"",
        LEARN("ophelia_dislike_3"),
        AFF("ophelia", -1, "You flattered her."),
      ] },
      { text: "\"I won't mention it.\"", steps: [
        "\"Good.\"",
        N("She almost smiles. Almost."),
        AFF("ophelia", 1, "You didn't make a fuss about the faucet."),
      ] },
    ] },
  ],
  again: ["\"Eat something before Practicum. You play worse hungry. Everyone does.\""],
});
TALK("ophelia", "club_fair", {
  main: [
    { when: HERE("ophelia", "fair"), text: "Ophelia stands at the edge of the fair with her hands on her hips, nowhere near the photo club's table, facing it exactly." },
    { when: HERE("ophelia", "fair"), say: "ophelia", text: "\"The photo club's sheet has four names on it. One of them is spelled wrong. It's not my business. I'm only standing here.\"" },
    { when: HERE("ophelia", "fair"), ...LEARN("ophelia_5") },
    { when: (s) => !HERE("ophelia", "fair")(s), say: "ophelia", text: "\"The fair. I went for ten minutes. A girl with a megaphone tried to sign me up for three causes. I told her I had a sister.\"" },
    "\"Did you sign up for anything? Two clubs at most. More than two and your grades go. That's not advice, it's arithmetic.\"",
    { choice: [
      { text: "\"What would you join?\"", steps: [
        N("She frowns, as if the question had come in the wrong language."),
        "\"I don't know. Nobody's asked me that.\" She looks across the stalls for a long moment. \"Something with tools, maybe. Never mind.\"",
        { choice: [
          { text: "\"Tools is an answer. It counts.\"", steps: ["\"It's half an answer.\" The corner of her mouth moves, nearly. \"I'll keep the half.\""] },
          { text: "\"Or the Battle Team. Somebody who reads every board like you would be good at it.\"", steps: [
            N("Her arms fold again, slowly."),
            "\"The coach asked. Twice. I said no twice.\" A pause. \"That's the whole story, and it's not a long one.\"",
          ] },
        ] },
        LEARN("ophelia_9", "ophelia_like_4", "ophelia_like_5"),
        NOTE("ophelia", "Asked which club she'd join, she didn't know. 'Something with tools, maybe.'"),
        AFF("ophelia", 1, "You asked what she would want."),
      ] },
      { text: "\"Which clubs are worth it?\"", steps: [
        "\"The Judge Circle, if you can stand Mondays. The swim squad, if you can stand Sunny.\" She considers the stalls as if pricing them. \"Anything with a sheet that closes at five. Then at least you'll know you decided something.\"",
        AFF("ophelia", 1, "You asked her opinion and listened."),
      ] },
      { text: "\"Three clubs, then.\"", steps: [
        "\"Three is more than two.\" A frown. \"I just said two.\"",
        R("\"It was a joke. Because you said two, so I said —\""),
        "\"I know what I said. Explaining it doesn't make it a joke. It makes it a lecture, and a worse one.\"",
        LEARN("ophelia_dislike_1"),
        AFF("ophelia", -1, "You explained a joke."),
      ] },
      { text: "\"Not yet.\"", steps: [
        "\"Sheets close at five. After that you don't exist until next year.\"",
      ] },
    ] },
  ],
  again: ["\"Two clubs. Not three. Arithmetic.\""],
});
TALK("ophelia", "bonfire", {
  main: [
    { when: HERE("ophelia", "fire"), text: "Ophelia sits on a log well back from the fire, two logs behind a girl in a ruffled dress. She has a bag of marshmallows she hasn't opened." },
    { when: HERE("ophelia", "fire"), say: "ophelia", text: "\"Sit if you're sitting. Don't if you're not. The log doesn't care.\"" },
    { when: HERE("ophelia", "fire"), say: "ophelia", text: "\"I'm not here for anyone. It's a fire. Fires are warm.\" She does not look at the ruffled dress. Not once." },
    { when: HERE("ophelia", "fire"), ...LEARN("ophelia_5") },
    { when: HERE("ophelia", "fire"), choice: [
      { text: "\"Want me to tell your sister you're here?\"", steps: [
        "\"No.\" Flat and immediate. \"She knows. It doesn't need saying, and it doesn't need saying by you.\"",
        LEARN("ophelia_dislike_4"),
        AFF("ophelia", -1, "You offered to speak to Victoria for her."),
      ] },
      { text: "Sit with her and say nothing.", steps: [
        N("You sit. Neither of you says anything for a while. Somebody across the fire is singing badly. It's the most comfortable silence you've had all week."),
        { choice: [
          { text: "Keep the silence.", steps: [N("A marshmallow bag crackles open beside you. She doesn't offer one. She tilts the bag your way.")] },
          { text: "\"She looks like she's having a good time over there.\"", steps: [
            "\"Don't look at her.\" Quietly. \"People follow where you look.\"",
            N("She looks at the fire instead, very hard, until you do too."),
          ] },
        ] },
        AFF("ophelia", 1, "You sat with her without making her talk."),
      ] },
    ] },
    { when: (s) => !HERE("ophelia", "fire")(s), say: "ophelia", text: "\"Last night's fire. Everybody got home with their eyebrows. I counted. Not everybody. Some people.\"" },
    { when: (s) => !HERE("ophelia", "fire")(s), say: "ophelia", text: "\"Your Commons can sing. Not well. But all at once, which is the main thing.\"" },
  ],
  again: [
    { when: HERE("ophelia", "fire"), text: "She holds out the unopened bag of marshmallows without looking at you." },
    { when: (s) => !HERE("ophelia", "fire")(s), say: "ophelia", text: "\"It's morning. Go and eat breakfast.\"" },
  ],
});
TALK("ophelia", "town", {
  main: [
    { when: HERE("ophelia", "town"), text: "Ophelia is coming down Main Street with a string bag: a tin of soup, a card of darning thread, a paper twist of faucet washers." },
    { when: HERE("ophelia", "town"), ...LEARN("ophelia_6") },
    { when: HERE("ophelia", "town"), say: "ophelia", text: "\"Washers are cheaper on the quay side. Everything is cheaper on the quay side except the fish.\"" },
    { when: (s) => !HERE("ophelia", "town")(s), say: "ophelia", text: "\"Town. I went at nine and I'm back. Washers are cheaper on the quay side, if you ever need washers.\"" },
    "\"You've seen the prices at the card shop. Singles cost what a week of food costs. Buy sleeves. Don't buy singles in your first month.\"",
    { choice: [
      { text: "\"You've got it all budgeted.\"", steps: [
        "\"Somebody has to.\" She doesn't add anything to that.",
        NOTE("ophelia", "Knows what washers cost on the quay side and budgets to the coin."),
        LEARN("ophelia_6"),
      ] },
      { text: "\"Why bother with cards at all, if it costs that much?\"", steps: [
        "\"Because I'm good at it.\" A long, flat look. \"People ask me that when they mean something else. Don't be people.\"",
        LEARN("ophelia_dislike_7"),
        AFF("ophelia", -2, "You asked why she bothers with the game."),
      ] },
      { text: "\"Thanks for the tip.\"", steps: [
        "\"It isn't a tip. It's what happens if you don't.\"",
      ] },
    ] },
  ],
  again: ["\"Sleeves. Not singles.\""],
});
TALK("ophelia", "beach", {
  main: [
    "\"The whole Commons is at the cove. You can hear them all the way up on campus.\" She doesn't seem to mind.",
    "\"Half of Rare Hall went down at two with towels. The other half said they weren't going and went at three.\"",
    "\"I don't swim in front of people. I swim at six when the pool is empty. That isn't a secret, it's a timetable.\"",
    LEARN("ophelia_x_swims_at_six"),
    "\"Victoria says beaches are for people who enjoy sand. She's right about most things.\"",
    LEARN("victoria_x_beaches"),
  ],
  again: ["\"Sunburn is avoidable. Tell your bungalow.\""],
});
TALK("ophelia", "week2", {
  main: [
    "\"The printed sheet's up. I check it on Mondays. Every name, not one in particular.\"",
    "\"A second-year called Kessler will offer to trade with you. Gold chain, smile, hand on your shoulder. Say no. I have three entries on him, with dates.\"",
    NOTE("ophelia", "Keeps a list on a second-year called Brant Kessler: three entries, with dates. Says to refuse any trade he offers."),
    LEARN("ophelia_dislike_6", "ophelia_x_kessler_list", "brant_x_bad_trades"),
    { choice: [
      { text: "\"What did he do?\"", steps: [
        "\"He mimicked someone. That's the first entry.\" Her jaw sets. \"The other two are worse. Give me a name and a room number if he tries it with you.\"",
        { choice: [
          { text: "\"Thanks. You're like a big sister to the whole hall.\"", steps: [
            "\"I've got one sister.\" Flat. \"One is plenty.\"",
            N("She looks at the printed sheet again, at one name in particular that she isn't looking for."),
            LEARN("ophelia_dislike_3"),
          ] },
          { text: "\"Name and room number. I'll remember.\"", steps: ["\"Good. Write it down. Remembering is how people forget.\""] },
        ] },
        LEARN("brant_x_mimicked"),
      ] },
      { text: "\"He's probably harmless. Give him a chance.\"", steps: [
        "\"No.\" Her jaw sets. \"Three entries, with dates. Harmless people don't need dates.\"",
        AFF("ophelia", -1, "You told her to give Kessler a chance."),
      ] },
      { text: "\"I'll say no.\"", steps: [
        "\"Good. Say it once and walk away. He likes it when people explain.\"",
      ] },
    ] },
  ],
  again: ["\"Kessler. No trades.\""],
});
TOD("ophelia", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"]);

// ═══════════ CATI ═══════════ (Commons, Old Row; Campus-Post; liest Postkarten, nie Briefe)
SMALL5.cati = [
  SM(null, "\"Ferry's in on Wednesdays and Saturdays. Post window from half past nine those days, eight the rest. Sundays I'm at the harbor. Write home!\""),
  SM(EVN_, EVL((e) => "\"Heard about " + e.txt + "? " + CAP(e.when) + ". " + CAP(e.det) + ". Half my postcards this week are about it.\"")),
  SM((s) => !WET(s), "\"You know what a south wind is? Good for the boat, bad for hats.\" She looks up at nothing in particular. \"Today's one. Hold on to yours.\""),
  SM(WET, "\"You know what's dry today? The post.\" She wrings out one sleeve. \"You know what isn't? The girl who carried it. Priorities, Wildcard.\""),
  SM((s) => !POSTIN(s) && !POSTED(s), "\"Still nothing for you, Wildcard.\" She checks the bundle twice anyway. \"Post comes back to people who send it. That's not a rule. It's just how the sea works.\""),
  SM(POSTIN, "\"You know who's got post? You've got post.\" She points a thumb up the hill, toward the window. \"I'm not a pigeon. Come and sign for it.\""),
  SM((s) => !POSTIN(s) && POSTED(s), "\"Nothing today. You know the best sort of customer? One who gets a letter and then writes one.\" She raps the satchel with her knuckles. \"Whoever it was, they're waiting by a door somewhere. I promise you.\""),
  SM((s) => s.day >= 8, "\"You know who scored in the last minute? The Reds. You know who scored in the minute after that?\" She breathes in through her nose. \"Don't. Don't say anything. I'm at work.\""),
  SM(AT_("imara"), (s) => "\"Imara's " + WHERE(s, "imara") + ", if you've a receipt to argue about. Don't argue. You'll lose and she'll give you a receipt for it.\""),
  SM(D2_, "\"The Battle Team gets more post than the Chancellor. Half of it's for the captain, from people who've never met her.\" A grin. \"I take it over to the Arena and Coach signs for it without looking.\""),
];
MEET.cati = [
  { say: "cati", alias: "Girl with a mail satchel", text: (s) => "\"Wildcard! I caught your ferry's rope " + (s.day === 1 ? "this morning" : s.day === 2 ? "yesterday morning" : "the morning you came in") + ". Cati, campus post. If you've got a letter for home, give it to me. If you don't, I'll find you one.\"" },
  LEARN("cati_1", "cati_3"),
  TELL("cati", "rowan_x_wildcard"),
  MET("cati", "Cati Fagundes"),
];
TALK("cati", "post_placement", {
  main: [
    (s) => "\"Wildcard! You know who survived the domes? You did!\" " + ["\"Nothing from three. Listen: the sea doesn't care and neither will anyone at home. Write anyway.\"",
      "\"One from three. It's a long year. Write home anyway, and leave the score out.\"",
      "\"Two from three! Respectable. Somebody at home will want that on a postcard.\"",
      "\"Three from three! The whole store heard it through the window. I'll put it on a postcard myself.\""][WINS(s)] || "\"Write home!\"",
    TELL("cati", "rowan_x_placement_record"),
    "\"Half the first year's been past this window since four, waving their little white cards. Nine postcards sold. One boy bought six and sent them all to the same address.\"",
    "\"First post goes out Wednesday on the boat. Anything for home comes through this window. I weigh it, I stamp it, I never read it. Postcards I read. Everybody knows that.\"",
    LEARN("cati_2", "cati_7"),
    { choice: [
      { text: "\"I'll write tonight.\"", steps: [
        "\"Liar. Everybody says tonight.\" She grins, chipped tooth and all. \"Wednesday, eight sharp, I'll be at the pier.\"",
      ] },
      { text: "\"Who would I write to?\"", steps: [
        N("She tilts her head. For a second the grin isn't quite there. Then it is."),
        "\"Somebody. There's always somebody. Even if it's only to say the food's good.\"",
        "\"Mine goes to the Halyard Isles. Nine days by post if the sea's in a good mood. My mom keeps the ticket kiosk on the quay, so she reads it out to the whole queue.\"",
        LEARN("cati_5"),
        NOTE("cati", "Comes from the Halyard Isles, nine days by post; her family keeps the ferry-ticket kiosk on the quay."),
      ] },
      { text: "\"So, mail girl. Best letter you've ever carried?\"", steps: [
        "\"Cati. Not mail girl.\" Still smiling, but only with the mouth. \"And I never read them, so it's 'all of them, probably'. Ask me something I'm allowed to know.\"",
        LEARN("cati_dislike_4"),
        AFF("cati", -1, "You called her the mail girl and asked about other people's letters."),
      ] },
      { text: "\"When does the boat come?\"", steps: [
        "\"Wednesdays and Saturdays, first thing. I'm at the pier from seven with the sack, and the window opens at half past nine on ferry days.\"",
        "\"Other days, eight till five. Sundays, nothing; Sundays I'm at the harbor.\"",
        NOTE("cati", "The ferry comes Wednesdays and Saturdays; the mail window opens at 9:30 on ferry days, otherwise 8 to 5. Closed Sundays."),
      ] },
    ] },
    "\"Go on, then. Mama Odalys rings at six, and she rings it like a fire alarm.\"",
  ],
  again: ["\"Wednesday! Eight sharp! The boat doesn't wait and neither do I!\""],
});
TALK("cati", "day2", {
  main: [
    "\"Board went up this morning and half the Commons came past my window to look at it. Nobody bought a thing. I sold one pencil.\"",
    (s) => "\"You know your new address? " + RANK(s) + ". Where I'm from we'd say a rank's an address, not a verdict. It's only where the post finds you.\"",
    LEARN("cati_9"),
    TELL("cati", "rowan_x_placement_record"),
    NOTE("cati", "Says a rank is only an address: 'where the post finds you'."),
    { choice: [
      // Herkunft nur, wenn Rowan sie am Tag 1 nicht schon gehört hat („Who would I write to?“)
      { text: "\"Where are you from?\"", when: (s) => !KNOWS(s, "cati_5"), steps: [
        "\"The Halyard Isles. South and a bit west and a long way. Nine days by post, if the sea's in a good mood.\"",
        LEARN("cati_5", "cati_like_8"),
        "\"Ask me again some other time and I'll tell you about the harbor wall.\" She goes back to her sorting, pleased.",
        NOTE("cati", "Comes from the Halyard Isles: nine days by post."),
        AFF("cati", 1, "You asked about the Halyard Isles."),
      ] },
      { text: "\"Busy morning?\"", steps: [
        "\"Board mornings are the worst for post. Everybody comes to look, nobody comes to send.\" She stamps something with feeling. \"First outgoing sack goes down tomorrow on the boat. Eight sharp.\"",
      ] },
      { text: "\"Who writes to you, then? Your mom?\"", steps: [
        "\"Some of them write.\" Quick, and then nothing at all. She turns to the next pigeonhole and sorts it twice. \"Next question.\"",
        AFF("cati", -1, "You asked about her mother."),
      ] },
      { text: "\"Any post for me?\"", steps: [
        "\"Day two, Wildcard. Nothing's had time to find you. Ask me that eleven times a day and I start charging.\"",
        LEARN("cati_dislike_2"),
      ] },
    ] },
  ],
  again: ["\"Nothing for you yet. Ask me tomorrow. Once.\""],
});
TALK("cati", "classes", {
  main: [
    { when: PLAN("cati", "dock"), text: "The ferry is in. Cati has a canvas sack the size of a first-year by one handle and is looking around for somebody to take the other." },
    { when: PLAN("cati", "dock"), ...LEARN("cati_1") },
    { when: PLAN("cati", "dock"), say: "cati", text: "\"Ferry morning! Grab a handle or get out from under it, I don't mind which!\"" },
    { when: PLAN("cati", "dock"), choice: [
      { text: "Take the other handle.", steps: [
        { time: 15 },
        N("The sack is heavier than it looks and the hill is longer than it looks. Cati talks the whole way up to the mail window and doesn't let go of her end once. She talks the whole way back down to the pier, too, with nothing to carry."),
        "\"There. Now you've carried the post, you're practically staff. Don't tell Imara; she'll want a receipt.\"",
        { choice: [
          { text: "\"Practically staff. I'll put it on my letters home.\"", steps: ["\"Do! I'll weigh them extra carefully.\""] },
          { text: "\"Does your family ever come over on the ferry? To visit?\"", steps: [
            "\"They've the kiosk to mind.\" Quick and cheerful, and over. \"Somebody has to sell the tickets, or nobody comes at all.\"",
            N("She shifts the sack to her other hand, though it was fine where it was."),
          ] },
        ] },
        LEARN("cati_1", "cati_like_3", "imara_habit"),
        { flag: "g5_cati_sack" },
        NOTE("cati", "Carries the mail sack up the hill from every Wednesday and Saturday ferry."),
        AFF("cati", 1, "You helped carry the mail sack up the hill."),
      ] },
      { text: "\"What's in the sealed ones? Go on, you must wonder.\"", steps: [
        "\"I don't wonder. That's the job.\" The laugh doesn't come. \"Wondering's how you end up opening one, and then you're not the post anymore.\"",
        LEARN("cati_dislike_5"),
        AFF("cati", -1, "You asked about the sealed post."),
      ] },
      { text: "\"I've got class.\"", steps: [
        "\"Go on, scholar. There's a boat on Saturday too.\"",
      ] },
    ] },
    { when: (s) => !PLAN("cati", "dock")(s) && s.day === 3, say: "cati", text: "\"First classes! You had Ashdown? She'll want an essay about something that happened four hundred years ago, and she'll want it on time.\"" },
    { when: (s) => !PLAN("cati", "dock")(s) && s.day === 3, ...LEARN("ashdown_x_essays_on_time") },
    { when: (s) => !PLAN("cati", "dock")(s) && s.day !== 3, say: "cati", text: "\"Card Design with the Founder, was it? Lucky. He'll have told you a story that's half true. Work out which half.\"" },
    { when: (s) => !PLAN("cati", "dock")(s) && s.day !== 3, ...LEARN("chuck_1") },
    { when: (s) => !PLAN("cati", "dock")(s), say: "cati", text: (s) => "\"First outgoing sack of term went down " + (s.day === 3 ? "this morning" : "on Wednesday") + ": forty-one letters, two parcels and a tin of something that rattled. I weighed every one.\"" },
    { when: (s) => !PLAN("cati", "dock")(s), ...LEARN("cati_7") },
    NOTE("cati", "Weighs every outgoing letter on a brass scale."),
  ],
  again: ["\"Write home!\""],
});
TALK("cati", "club_fair", {
  main: [
    "\"You went to the fair? I could hear a megaphone through two walls. Then I couldn't. Pilar got to it.\"",
    LEARN("pilar_dislike_4"),
    (s) => "\"Forty new names for the post since " + (s.day === 3 ? "lunch" : s.day === 4 ? "yesterday" : "Wednesday") + ". The swim squad posted their own sign-up sheet to themselves by mistake. I delivered it. They were thrilled.\"",
    "\"No club for me. I've the window, the boat, and net-whist with the net-menders. Net-whist's a club if you squint: four players, forty cards, cheating expected.\"",
    LEARN("cati_4", "cati_like_7"),
    NOTE("cati", "Plays net-whist with the net-menders at the harbor. Cheating expected."),
    { choice: [
      { text: "\"Cheating expected?\"", steps: [
        "\"Expected. Getting caught is the sin. On the Halyard Isles we learn that before we learn to row.\"",
      ] },
      { text: "\"Teach me.\"", steps: [
        "\"Ha! You'd lose your shirt and your shoes. Come and watch first. Watching's free; the net-menders aren't.\"",
      ] },
      { text: "\"Which club gets the most post?\"", steps: [
        "\"The Top Deck. Fan mail, complaints, and one parcel a week that ticks. Bex says it's a clock.\" A grin. \"I weigh it very carefully.\"",
      ] },
    ] },
  ],
  again: ["\"Watch their thumbs. That's lesson one.\""],
});
TALK("cati", "bonfire", {
  main: [
    { when: HERE("cati", "fire"), text: "Cati has a tiny radio pressed to one ear and a skewer of something charred in her other hand." },
    { when: HERE("cati", "fire"), say: "cati", text: "\"The Reds are one up. Don't speak to me.\" A beat. \"Fine, speak. Quietly. I'm Old Row: bungalow eleven, past the rocks. Half the Old Row's come down for your fire, because yours is better and we bring nothing.\"" },
    { when: HERE("cati", "fire"), ...NOTE("cati", "Lives on the Old Row, bungalow eleven. Follows the Reds, her islands' football club, on a bad radio.") },
    { when: HERE("cati", "fire"), ...LEARN("cati_6", "cati_like_5", "cati_x_old_row_eleven") },
    { when: HERE("cati", "fire"), choice: [
      { text: "\"Who are the Reds?\"", steps: [
        "\"Only the greatest football club in the Halyard Isles and the worst in the world. Both true. Shh.\"",
      ] },
      { text: "\"The Reds? Don't they lose every week?\"", steps: [
        "\"Not EVERY week.\" Much too quickly. She turns the radio up a notch, away from you. \"You know what happens to people who say that on a Saturday? Neither does anybody else. They were never found.\"",
        LEARN("cati_dislike_6"),
        AFF("cati", -1, "You laughed at the Reds."),
      ] },
      { text: "\"Let me listen.\"", steps: [
        N("She holds the radio between you. Crackle, a voice going faster and faster, and then a roar like surf."),
        "\"GOAL! Was that us? That was us!\" She hugs you with the skewer arm. \"You're lucky. You can stay.\"",
        AFF("cati", 1, "You listened to the Reds with her."),
      ] },
    ] },
    { when: (s) => !HERE("cati", "fire")(s), say: "cati", text: "\"Ferry morning, and I've smoke in my hair from your fire. The Reds won, by the way. You may speak to me.\"" },
    { when: (s) => !HERE("cati", "fire")(s), ...LEARN("cati_6") },
  ],
  again: [
    { when: HERE("cati", "fire"), say: "cati", text: "\"Shh. Second half.\"" },
    { when: (s) => !HERE("cati", "fire")(s), say: "cati", text: "\"Grab a handle or get out of the way!\"" },
  ],
});
TALK("cati", "town", {
  main: [
    { when: HERE("cati", "market"), text: "Under the lanterns of the customs yard Cati is eating something off a stick and pointing with it." },
    { when: HERE("cati", "market"), say: "cati", text: "\"Smell that? Grilled limpets, two stalls down. Best thing on this island, and nobody believes me.\"" },
    { when: HERE("cati", "market"), ...LEARN("cati_like_4") },
    { when: HERE("cati", "market"), choice: [
      { text: "\"Show me.\"", steps: [
        { time: 10 },
        N("She buys two paper cones, hands you one and watches you eat the first limpet as if your answer were going in her notebook."),
        "\"Well? Well? Say it. Say it's the best thing on the island.\"",
        { choice: [
          { text: "\"It's the best thing on the island.\"", steps: ["\"THANK you. Somebody with a tongue in their head, at last.\""] },
          { text: "\"Mm. Chewy. Are they meant to be this chewy?\"", steps: [
            "\"They're meant to be LIMPETS.\" She takes the cone back out of your hand, quite gently, and finishes it herself.",
          ] },
        ] },
        { flag: "g5_cati_limpets" },
        AFF("cati", 1, "You let her feed you grilled limpets."),
      ] },
      { text: "\"Limpets? My aunt used to pick those off the rocks for bait.\"", steps: [
        "\"Bait.\" She looks at the paper cone in her hand as if it had been insulted in front of her. \"Well. Your aunt fed the fish very well, then.\"",
        N("She eats the next one more slowly, and doesn't offer you the cone again."),
      ] },
      { text: "\"Limpets?\"", steps: [
        "\"Your loss, landlubber. More for me.\"",
      ] },
    ] },
    { when: (s) => !HERE("cati", "market")(s), say: "cati", text: "\"Saturday post's in. Half of it's for Rare Hall, as ever. Off you go to town, Wildcard. The carts leave on the hour.\"" },
    { when: (s) => !HERE("cati", "market")(s), say: "cati", text: "\"When the lanterns go up on the customs yard tonight, find the limpet stall. Tell them Cati sent you. They'll charge you double.\"" },
    { when: (s) => !HERE("cati", "market")(s), choice: [
      { text: "\"Double? Then I'll say somebody else sent me.\"", steps: ["\"Ha! Now you're learning how islands work.\""] },
      { text: "\"Do you go home to the Halyard Isles much, on your days off?\"", steps: [
        "\"Not much.\" A beat. \"There's a lot of post.\"",
        N("She goes back to sorting. The next three envelopes go into the wrong slots, and she has to take them out again."),
      ] },
    ] },
    { when: (s) => !HERE("cati", "market")(s), ...LEARN("cati_like_4") },
  ],
  again: ["\"Last cart back's at half past nine. Miss it and it's a long walk up a dark hill.\""],
});
TALK("cati", "beach", {
  main: [
    "\"Beach day! Everybody's at the cove. Not me. Sunday's net-whist, and the net-menders owe me a fish.\"",
    LEARN("cati_4"),
    "\"Sit and watch if you want to learn. Don't speak. Speaking is how they read you.\"",
    { choice: [
      { text: "Sit and watch.", steps: [
        { time: 15 },
        N("You watch three hands. You are almost sure everybody at the crate cheats at least twice. Cati wins the fish, and an argument, and a second fish."),
        { choice: [
          { text: "\"Two fish. What happens to them?\"", steps: ["\"Mama Odalys. She'll pretend she isn't pleased.\""] },
          { text: "\"Do the net-menders ever take you out on the boats? I'd be green before the harbor wall.\"", steps: [
            "\"I was on boats before I was on legs.\" She laughs, but she gathers the cards up a little hard.",
            "\"Everybody who comes off the ferry makes that joke. Every single Wednesday.\"",
            LEARN("cati_dislike_3"),
            AFF("cati", -1, "Made a seasick joke."),
          ] },
        ] },
        NOTE("cati", "Won two fish at net-whist off the net-menders while you watched."),
      ] },
      { text: "Watch, and whisper a guess to her during the hand.", steps: [
        N("You lean in and murmur what you think she's holding. Across the upturned crate the oldest net-mender grins, lays his cards face up and takes the trick."),
        "\"Well. That's that hand gone.\" Not unkindly. \"What did I say? I said don't speak. That one's on you, and the fish are on me.\"",
        AFF("cati", -1, "You talked during the hand."),
      ] },
      { text: "\"Another time.\"", steps: ["\"There's a game every Sunday. The fish aren't going anywhere. Well. Some of them.\""] },
    ] },
  ],
  again: ["\"Shh. Watch their thumbs.\""],
});
TALK("cati", "week2", {
  main: [
    "\"Monday sheet's up. I don't read it. I know where everybody lives, and that's all the ranking I need.\"",
    { when: (s) => s.day <= 9 && !!s.flags["met_teobalt"], say: "cati", text: "\"Parcel for a first-year with a birthday on Tuesday. I'm saying nothing about it. I'm saying it's heavy.\"" },
    { when: (s) => s.day <= 9 && !!s.flags["met_teobalt"], ...LEARN("teobalt_x_birthday") },
    { when: (s) => !POSTIN(s), say: "cati", text: "\"Nothing for you today. The sea's slow this week.\" She flicks through the bundle in her hand again anyway, to be sure." },
    { when: POSTIN, say: "cati", text: "\"And there's one at the window with your name on it.\" She checks the bundle in her hand anyway, in case it has had pups. \"One. Come and get it before I start reading the stamp.\"" },
    { choice: [
      { text: "\"Thanks for checking twice.\"", steps: ["\"I always check twice. Once for you and once for the sea.\""] },
      { text: "\"Any post for me?\"", quiet: true, when: (s) => !POSTIN(s), steps: [R("\"Any post for me?\""), "\"I just told you. Ask me tomorrow. Once.\"", LEARN("cati_dislike_2"), AFF("cati", -1, "You asked for post twice in a minute.")] },
    ] },
  ],
  again: ["\"Write home!\""],
});
TOD("cati", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"], [
  "\"Heard the first-years had a fire of their own last night, late, with a bottle going round and no radio. Truth or dare, was it?\"",
  "\"Don't tell me what anybody said. I carry the post; I don't read it.\" A grin. \"Postcards excepted.\"",
]);

// ═══════════ SAOIRSE ═══════════ (3. Jahr, Battle Team Nr. 2, wohnt im Bootshaus, barfuß)
SMALL5.saoirse = [
  SM(PRE_, "\"If you're ever up in the stands, watch my left foot.\" She wiggles it. \"When it stops moving, I've won. Kenji hasn't spotted it yet, so don't you be telling him.\""),
  SM(TP_, (s) => "\"Practice at three, pet. " + BTNEXT(s, true) + ". You can't lie about in the stands with a bag of chips anymore. That's the price of the pin.\" She thinks about it. \"The bench is good, though. I'll budge up.\""),
  SM(TP_, "\"That pin's still crooked.\" She regards it with real affection. \"Don't you dare fix it. A straight pin's for people with nothing better to do with their hands.\""),
  SM((s) => s.minutes < 600, "\"Water's lovely at seven. I'm out there most mornings, if you want to fall off a board before breakfast.\""),
  SM(EVN_, EVL((e) => "\"There's " + e.txt + " " + e.when + ", so I'm told. " + CAP(e.det) + ". I'll turn up late and barefoot, as is traditional.\"")),
  SM(CAPTOUR, (s) => "\"Captain's away, pet. A tournament first, then the league tour. Back " + CAPBACK(s) + ", if the sea agrees.\" She stretches. \"You can always tell. Coach shouts less, and the island sounds bigger.\""),
  SM(CAPLAND, "\"Captain's off on the mainland for the weekend, playing the pros. Back Sunday night.\" She stretches. \"You can always tell. Coach shouts less, and the island sounds bigger.\""),
  SM(D2_, "\"Rank's an accident, pet. Mine is. Play people you like and you'll play better. That's my whole method, and I'm two.\""),
  SM((s) => s.minutes >= 1080, "\"Tide's coming in under the boathouse floor about now. You can hear it from the loft.\" Contented. \"Best sound on the island.\""),
  // Rowans lautester Fan (55f-saoirse-fan.js, Flag saoirse_fan; sie nennt seine Linie aus dem ersten Spiel, STORY.saoirseFan.how)
  SM(SFAN1, (s) => "\"I told Priya at breakfast how you " + STORY.saoirseFan.how(s) + ". She said 'Fair.'\" Delighted. \"From Priya that's a brass band.\""),
  SM(SFAN, (s) => "\"There's a board on the slip with your name on it. The good one, fresh wax. Don't tell " + (s.flags.met_sunny ? "Sunny" : "the lifeguard") + "; she thinks it's hers.\""),
  SM((s) => SFAN(s) && SFLINE(s) > 22, (s) => "\"I'd challenge you ranked tomorrow, only Zeynep won't stamp line two against line " + SFLW(SFLINE(s)) + ".\" A lazy stretch. \"Climb inside twenty of me. I'll sit where you're going to be.\""),
  SM((s) => SFAN(s) && (s.vars || {}).sfan_won === 1, "\"I've told the whole team you beat me. Willas threw a bread roll at me.\" Content. \"Worth it.\""),
  SM((s) => SFAN(s) && !!s.flags.sfan_phone && s.day <= 20, "\"Told the captain about you again last night. She says I'm boring.\" A grin. \"Then she says, go on.\""),
];
MEET.saoirse = [
  N("Copper curls stiff with salt, a red jacket open over a rash vest, a Battle Team pin, and no shoes at all."),
  LEARN("saoirse_2"),
  { say: "saoirse", alias: "Barefoot girl with copper curls", text: "\"You're the wildcard, so. Storm deck. I like a man who brings his own weather. Saoirse. I live in the boathouse loft; the doors don't shut, and nobody minds.\"" },
  LEARN("saoirse_1"),
  TELL("saoirse", "rowan_x_wildcard", "rowan_deck"),
  MET("saoirse", "Saoirse Flynn"),
  NOTE("saoirse", "Third year, Battle Team, number two on the ladder. Lives in the boathouse loft. Barefoot."),
];
TALK("saoirse", "post_placement", {
  main: [
    "\"You've played your placements, so. I didn't watch. I was asleep in a dinghy. Tell me how it went, and lie a bit; I'll enjoy it more.\"",
    LEARN("saoirse_x_dinghy_naps"),
    { choice: [
      { text: "Tell her the truth.", steps: [
        (s) => "\"" + PLACEMENT(s).words.charAt(0).toUpperCase() + PLACEMENT(s).words.slice(1) + ". Ah, that's grand.\" She seems to mean it whatever the number. \"The first game in front of people is the worst one you'll ever play. It's all uphill from there. Or downhill. Whichever's the nice one.\"",
        TELL("saoirse", "rowan_x_placement_record"),
      ] },
      { text: "\"I won all three, and the judge cried.\"", steps: [
        N("She laughs so hard the dinghy behind her rocks on its trestles."),
        "\"Did she, now. Ms. Kirishima has never cried in her life. That's a lovely lie. Keep it.\"",
        AFF("saoirse", 1, "You lied to her with style when she asked."),
      ] },
    ] },
    (s) => "\"Somebody came by with the sheet. Three for three: " + UNBW(s, { georgie: "the wee one from the Tower", inya: "the Bell girl", eberhart: "that big quiet lad from Rare Hall", nathan: "Whisper from your bungalow", baylee: "the other lad from your bungalow, Halvorsen" }) + ".\" She stretches. \"That's the lot, so. I think. I was mostly asleep.\"",
    { when: (s) => WINS(s) === 3, say: "saoirse", text: "\"Oh. And you. They said you too, now I think of it. I wasn't counting.\"" },
    { choice: [
      { text: "\"Shouldn't you be training instead of napping in a dinghy?\"", steps: [
        "\"Ah, here's the sermon.\" Eyes closed, lazily. \"You're the third today, pet. The other two had the decency to be coaches.\"",
        LEARN("saoirse_dislike_3"),
        AFF("saoirse", -1, "You lectured her about training."),
      ] },
      { text: "\"Who's the best player on the island?\"", steps: [
        // Name und Rang der Kapitänin kennt Rowan evtl. schon (Coach Delgado, Willas …): dann nur der Rückbezug
        (s) => KNOWS(s, "lilia_x_number_one") ? "\"Lilia Mann. You'll have heard the name already; everybody has. She's not here half the time, and it doesn't matter.\""
          : "\"Lilia Mann. Captain. Number one two years running, and she's not here half the time, and it doesn't matter.\"",
        "\"Then me, if you believe the board. I'm number two.\" Lazy, amused. \"It's a mildly funny accident. I sit where the waves are going to be. Works on people, too.\"",
        LEARN("lilia_x_captain", "lilia_x_number_one", "saoirse_4"),
        NOTE("saoirse", "Number two on the ladder, behind the captain, Lilia Mann. Treats it as a mildly funny accident."),
      ] },
      { text: "\"You live here? In the boathouse?\"", steps: [
        "\"Up in the loft. The doors don't shut and the tide comes under the floor twice a day. You get used to it, and then you can't sleep anywhere dry.\"",
        "\"They tried to give me a room in the Tower in my first year. I lasted a night. Too many carpets.\"",
      ] },
      { text: "\"I'll let you get back to your nap.\"", steps: [
        "\"Good lad. The dinghy's still warm.\"",
      ] },
    ] },
  ],
  again: ["\"Go and eat. Mama Odalys will have something in a pot the size of a boat.\""],
});
TALK("saoirse", "day2", {
  main: [
    // Platz zwei hat sie ihm an Tag 1 schon erzählt (Notiz aus post_placement): dann nur der Rückbezug
    (s) => NOTED("saoirse", /^Number two on the ladder, behind the captain/)(s)
      ? (s.minutes < 465 ? "\"Board goes up at quarter to eight, so. All the little first-years at the bottom like crabs in a bucket. And me still at two, like I told you." : "\"Board's up, so. All the little first-years at the bottom like crabs in a bucket. And me still at two, like I told you.") + " Still a mildly funny accident.\""
      : (s.minutes < 465 ? "\"Board goes up at quarter to eight, so. All the little first-years at the bottom like crabs in a bucket. I'm number two, did anyone tell you?" : "\"Board's up, so. All the little first-years at the bottom like crabs in a bucket. I'm number two, did anyone tell you?") + " It's a mildly funny accident.\"",
    LEARN("saoirse_4"),
    "\"Number one's never where you look for her. Her name's on the board anyway. That's how famous she is.\"",
    { choice: [
      { text: "\"Who's number one?\"", when: (s) => !KNOWS(s, "lilia_x_number_one"), steps: [
        "\"Lilia Mann. Captain. My best friend, the poor thing.\" Lazy, fond. \"You'll hear her name forty times a day. You'll see her about once a year.\"",
        NOTE("saoirse", "Best friends with Lilia Mann, the captain."),
        LEARN("saoirse_x_lilia_best_friend", "lilia_x_captain", "lilia_x_number_one"),
      ] },
      { text: "\"What's the captain like?\"", when: (s) => KNOWS(s, "lilia_x_number_one") && !KNOWS(s, "saoirse_x_lilia_best_friend"), steps: [
        "\"Lilia? My best friend, the poor thing.\" Lazy, fond. \"You'll hear her name forty times a day. You'll see her about once a year.\"",
        NOTE("saoirse", "Best friends with Lilia Mann, the captain."),
        LEARN("saoirse_x_lilia_best_friend", "lilia_x_captain"),
      ] },
      { text: "\"Why 'the poor thing'?\"", when: (s) => KNOWS(s, "saoirse_x_lilia_best_friend") && !NOTED("lilia", /^Saoirse on 'the poor thing'/)(s), steps: [
        "\"Because four hundred people on this island love her, and not one of them has met her.\" She doesn't open her eyes. \"She smiles at every one of them. Same smile. It's a lovely smile. It's also a door.\"",
        "\"Behind it she's bored stiff. Drowning standing up, and nobody's allowed to know, so I know.\" A lazy shrug. \"Somebody has to.\"",
        NOTE("lilia", "Saoirse on 'the poor thing': four hundred people love her and not one has met her; the smile is 'a door', and behind it she's 'drowning standing up'."), LEARN("lilia_10"),
      ] },
      // am Tag 1 schon erzählt, wenn Rowan dort „Who's the best player on the island?“ gefragt hat (Notiz)
      { text: "\"How do you get to number two?\"", when: (s) => !NOTED("saoirse", /^Number two on the ladder, behind the captain/)(s), steps: [
        "\"I don't chase waves. I sit where they're going to be.\" She stretches. \"Works on people, too.\"",
      ] },
      { text: "\"Play me Thursday at four? I'll write it down.\"", steps: [
        "\"Thursday at four.\" She tastes it like something she didn't order. \"Ask me on Thursday, pet. At about four. I'll see where the tide is.\"",
        LEARN("saoirse_dislike_1"),
      ] },
      { text: "\"Can I watch you lot train?\"", steps: [
        "\"Course you can, pet. Afternoons, in the Great Arena. Sit where Coach can't see you yawn.\"",
        "\"First proper session's today. Kenji will play eleven games and I'll play two, and mine will be the interesting ones.\"",
      ] },
    ] },
  ],
  again: [N("\"Wildcard.\" Barefoot, unhurried, gone back to whatever she was watching.")],
});
// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt morgens an der Driftwood Cove; mittags und abends am Bootshaus, nachmittags beim Training
STORY.talkHome.saoirse_day2 = ["beach_cove"];
TALK("saoirse", "day2@boathouse", {
  main: [
    N((s) => s.minutes < 900 ? "In the boathouse Saoirse lies in a dinghy up on its trestles, one bare foot hooked over the side, eating a peach with great attention."
      : "The boathouse is all lamplight and water noise. Saoirse sits at the top of the slipway with her feet in the incoming tide, practice over, red jacket in a heap beside her."),
    (s) => s.minutes < 840 ? "\"Tour's having a breather, so? Grand. Nobody needs to see a whole island at a walking pace.\""
      : s.minutes < 900 ? "\"Tour's done, so? Grand. Nobody needs to see a whole island at a walking pace.\""
      : "\"Practice is done, pet. Kenji played eleven, I played two, and Coach shouted at both of mine. Lovely afternoon.\"",
    (s) => s.minutes < 900 ? "\"Practice at three. Until then I'm a woman in a boat, and the boat isn't going anywhere.\""
      : "\"Hear that? Tide's coming in under the floor. Twice a day, and I still come down to listen.\"",
    { choice: [
      { text: "\"I could find you a proper chair. That boat can't be comfortable.\"", when: (s) => s.minutes < 900, steps: [
        "\"Ah, pet. The boat is the proper chair. The chairs are the improper ones.\" She takes another bite of the peach. \"Sit down, you're blocking the light.\"",
      ] },
      { text: "\"Your feet'll freeze. Want me to find your shoes?\"", when: (s) => s.minutes >= 900, steps: [
        "\"My shoes!\" Delighted. \"Pet, if you find them, you can keep them. I haven't seen them since first year.\"",
        N("She wiggles her toes in the water, at you, on purpose."),
      ] },
      { text: "\"What do you do down here all day?\"", steps: [
        "\"Mend a sail. Read the tide tables. Sleep.\" Lazy, content. \"In that order, or another one.\"",
      ] },
      { text: "Sit down beside her and say nothing for a while.", steps: [
        N((s) => s.minutes < 900 ? "You sit on the trestle by the dinghy. She doesn't fill the quiet, and neither do you; somewhere under the floor, the water slaps the piles." : "You sit on the slipway beside her. She doesn't fill the quiet, and neither do you; the tide does it for both of you."),
        "\"Look at that. A lad who can sit still.\" Eyes half closed. \"You'll do, so.\"",
        AFF("saoirse", 2, "Sat with her and didn't fill the quiet."),
      ] },
    ] },
  ],
  again: [N("Saoirse lifts one hand without opening her eyes. \"Wildcard.\" The water goes on slapping the piles.")],
});
TALK("saoirse", "day2@great_arena", {
  main: [
    N("On the stage of the Great Arena Saoirse plays barefoot and cross-legged on her chair, taking her time over every card while Coach Delgado's stopwatch clicks pointedly nearby."),
    "\"Wildcard! Come to watch me lose to Kenji? Grand. I'll make it look very convincing.\"",
    "\"Coach wants me faster. I'm playing at exactly the speed of the game, pet. It's the rest of them that are early.\"",
    { choice: [
      { text: "\"How does Kenji play so fast?\"", steps: [
        "\"He's already played this game. Forty times, in his head, last night.\" A lazy shrug. \"I haven't. That's why mine are the interesting ones.\"",
      ] },
      { text: "\"You look like the only one up there who's enjoying it.\"", steps: [
        "\"I am, so.\" Pleased, unhurried. \"That's the whole method. Don't tell Dom; he'll want a number for it.\"",
        AFF("saoirse", 2, "Noticed I was enjoying it."),
      ] },
      { text: "\"Maybe speed up a bit, if the coach says so?\"", steps: [
        "\"Ah, here's the sermon.\" She lays the next card down very, very slowly. \"There. Faster than the last one, pet. Barely.\"",
        AFF("saoirse", -1, "Sided with the stopwatch."),
      ] },
    ] },
  ],
  again: ["\"Shh, pet. I'm being slow on purpose.\""],
});
TALK("saoirse", "classes", {
  main: [
    "\"Classes have started? I'll take your word for it. I slept through Lore & History in my first year and I'm told I learned a great deal.\"",
    "\"Ms. Kirishima writes me up for the shoes every month. We've a lovely relationship. She writes very neatly.\"",
    NOTE("saoirse", "Hasn't worn shoes on campus in three years. Ms. Kirishima writes her up for it monthly."),
    LEARN("saoirse_2", "saoirse_3", "hana_x_shoe_writeups"),
    { choice: [
      { text: "\"Maybe wear them once.\"", steps: [
        "\"Shoes are a rule, pet, and rules bring me out in a rash.\" She wiggles her toes at you. \"So do lectures about shoes.\"",
        LEARN("saoirse_habit", "saoirse_dislike_3"),
        AFF("saoirse", -1, "You lectured her about shoes."),
      ] },
      { text: "\"Why no shoes?\"", steps: ["\"Sand gets in them. Sand gets in everything. Why fight it, pet?\"", LEARN("saoirse_habit")] },
    ] },
  ],
  again: ["\"If anyone asks, I was at the lecture. Spiritually.\""],
});
TALK("saoirse", "club_fair", {
  main: [
    { when: HERE("saoirse", "fair"), text: "Saoirse is sitting on the grass at the edge of the fair, barefoot, eating an apple, a little apart from all the folding tables. First-years keep drifting past her, looking for a Battle Team stall that is not there." },
    { when: AND(HERE("saoirse", "fair"), (s) => !NOINV(s)), say: "saoirse", text: "\"You already know there's no stall? Grand. Then you can sit down and help me watch them look for it.\" She tips her head at a boy going round the fountain. \"That's his third lap. I'm very proud of him.\"" },
    { when: AND(HERE("saoirse", "fair"), NOINV), say: "saoirse", text: "\"There's no stall for us, pet. Never has been. No tryouts, no sheet. The team's invite-only: the captain picks, and she doesn't pick off a folding table. She's not here, so you're stuck with me and an apple.\"" },
    { when: HERE("saoirse", "fair"), ...LEARN("lilia_x_invite_only") },
    { when: (s) => !HERE("saoirse", "fair")(s) && NOINV(s), say: "saoirse", text: "\"Did you go looking for our stall at the fair? Everybody does. There isn't one, pet. There never is. The captain asks you, or nobody does.\"" },
    { when: (s) => !HERE("saoirse", "fair")(s) && !NOINV(s), say: "saoirse", text: "\"Lovely fair, that. I sat on the grass with an apple, and four separate people asked me was I lost.\" Content. \"I said yes. It was easier.\"" },
    { when: (s) => !HERE("saoirse", "fair")(s), ...LEARN("lilia_x_invite_only") },
    "\"Captain's Pick. If she wants you, she'll come and find you. You'll know. Everybody will know.\"",
    LEARN("lilia_x_no_tryouts"),
    { choice: [
      { text: "\"What does she look for?\"", steps: ["\"Ask her. I've been asking for three years and she just smiles at me.\""] },
      { text: "\"Got another apple?\"", steps: [
        N("She produces one from a jacket pocket, polishes it on her rash vest and lobs it to you underhand."),
        "\"Good catch. That's a point in your favor. I don't keep the points.\"",
        { choice: [
          { text: "\"Who does keep them?\"", steps: ["\"The captain. In her head. Terrifying, isn't it?\" She bites her apple, delighted."] },
          { text: "\"You'll cut your feet on this grass, you know. The store sells sandals.\"", steps: [
            "\"Does it now.\" She wiggles her toes in the grass, pointedly. \"Three years. Not a scratch. You sound like my old headmistress, pet.\"",
            LEARN("saoirse_dislike_3"),
          ] },
        ] },
        AFF("saoirse", 1, "You asked for an apple instead of a team place."),
      ] },
      { text: "\"Three years on the team and not captain yet? You'd be brilliant at it.\"", steps: [
        "\"Captain!\" She laughs, a bit too easily. \"Meetings, rotas, a whole year mapped out in somebody's notebook before it's even started.\"",
        N("The apple turns once in her hand. She looks off toward the sea, where nothing is written down."),
        "\"You sound like every careers talk I ever slept through, pet.\"",
      ] },
    ] },
  ],
  again: ["\"No sheet, pet. Nothing to sign. Go and enjoy the sun.\""],
});
TALK("saoirse", "bonfire", {
  main: [
    { when: HERE("saoirse", "fire"), say: "saoirse", text: "\"Look at this. A fire, a sea and nobody telling anybody to go to bed. Perfect night.\"" },
    { when: HERE("saoirse", "fire"), say: "saoirse", text: "\"Late fires and early mornings, that's the whole of my religion. I'll be in the water at six and I'll still smell of smoke.\"" },
    { when: HERE("saoirse", "fire"), ...LEARN("saoirse_like_8", "saoirse_3") },
    { when: HERE("saoirse", "fire"), choice: [
      { text: "Sit on the sand beside her.", steps: [
        N("You sit. She doesn't make conversation and neither do you. The sparks go up; the sea goes on. After a while she bumps your shoulder with hers, as if you'd said something good."),
        LEARN("saoirse_like_3"),
        AFF("saoirse", 1, "You were easy company in silence."),
      ] },
      { text: "Fetch her a blanket, a cushion and another marshmallow.", steps: [
        N("You come back with an armful. She holds up both hands before you can put any of it down."),
        "\"Ah, stop. Stop.\" Laughing, but she means it. \"I'm a grown woman on a beach, not an invalid at the seaside. Sit down, would you.\"",
        LEARN("saoirse_dislike_5"),
      ] },
      { text: "\"You walked down from the boathouse for this?\"", steps: [
        "\"I'd walk further for less. Have you a marshmallow? No? That's a pity for you.\"",
      ] },
    ] },
    { when: (s) => !HERE("saoirse", "fire")(s) && s.day === 5, say: "saoirse", text: "\"Fire's down to embers, so. I'm for my loft and the sea at six. Your Commons sing like a lifeboat crew. I mean that kindly.\"" },
    { when: (s) => !HERE("saoirse", "fire")(s) && s.day !== 5, say: "saoirse", text: "\"Smoke in my hair and salt on top of it. Grand way to start a Saturday.\" She wrings out a curl. \"Your Commons sing like a lifeboat crew. I mean that kindly.\"" },
    { when: (s) => !HERE("saoirse", "fire")(s), ...LEARN("saoirse_3") },
  ],
  again: ["\"Late fires, pet. Early water.\""],
});
TALK("saoirse", "town", {
  main: [
    { when: HERE("saoirse", "bar"), text: "The Mulligan is warm and loud. Saoirse has the end of the bar, a glass of something amber and her feet up on the rung of the stool next to hers." },
    { when: HERE("saoirse", "bar"), say: "saoirse", text: "\"Josie runs this place. Josie's the nearest thing to a big sister I've got. First-years get ginger beer, and she pours it with a straight face. Be nice to her, or be nowhere near me.\"" },
    { when: HERE("saoirse", "bar"), ...NOTE("saoirse", "Calls Josie, who runs The Mulligan, the nearest thing she has to a big sister.") },
    { when: HERE("saoirse", "bar"), ...LEARN("saoirse_x_josie_big_sister", "josie_1") },
    { when: (s) => s.day === 6 && !HERE("saoirse", "bar")(s), say: "saoirse", text: "\"Town Saturday. Go up Main Street, look at the card shop, weep at the prices, come down to the harbor and look at the sea. The sea's free.\"" },
    { when: (s) => s.day !== 6, say: "saoirse", text: "\"Did you see the card shop yesterday? Did you weep?\" She doesn't wait for the answer. \"Everybody weeps. Next town Saturday, go down to the harbor first and look at the sea. The sea's free.\"" },
    { when: (s) => s.day === 6, say: "saoirse", text: "\"Last cart's nine-thirty. Miss it and you're walking. I've walked it barefoot. I don't recommend the bit with the gravel.\"" },
  ],
  again: [{ when: (s) => s.day === 6, say: "saoirse", text: "\"Mind the gravel.\"" }, { when: (s) => s.day !== 6, say: "saoirse", text: "\"Sunday, pet. The sea's open and nothing else is.\"" }],
});
TALK("saoirse", "beach", {
  main: [
    { when: HERE("saoirse", "beach"), text: "Saoirse is standing ankle-deep with a battered longboard under one arm, squinting at the swell as if it were a hand she could read." },
    { when: AND(HERE("saoirse", "beach"), (s) => s.minutes >= 910 && s.minutes < 945), say: "saoirse", text: "\"Surfing lesson, quarter past three, and here you are, like a train.\" She sounds faintly worried for you. \"You'll fall off. Everybody falls off. The trick is to think it's funny.\"" },
    { when: AND(HERE("saoirse", "beach"), (s) => s.minutes >= 945), say: "saoirse", text: "\"Surfing lesson was at quarter past three, and you're late. I respect that.\" She hands you the other end of the board. \"You'll fall off. Everybody falls off. The trick is to think it's funny.\"" },
    { when: AND(HERE("saoirse", "beach"), (s) => s.minutes < 910), say: "saoirse", text: "\"Surfing lesson, quarter past three, and you're early. You'll fall off. Everybody falls off. The trick is to think it's funny.\"" },
    { when: HERE("saoirse", "beach"), ...LEARN("saoirse_3") },
    { when: HERE("saoirse", "beach"), choice: [
      { text: "\"I'll try.\"", steps: [
        { time: 45 },
        N("You fall off eleven times. On the twelfth you stand for very nearly two seconds, and Saoirse whoops so loud that the lifeguard blows her whistle at both of you."),
        "\"Two seconds! That's two more than a fair few of the Battle Team. Don't tell them I said so.\"",
        { choice: [
          { text: "\"Same time next week?\"", steps: ["\"Don't pin me down, pet.\" A grin. \"But probably.\""] },
          { text: "\"Do you ever get scared out there? On your own, at dawn?\"", steps: [
            "\"Out there? Never.\" She looks at the water, not at you. \"It's the ones on the sand you'd want to worry about.\"",
            N("She doesn't explain, and the next wave comes in, and she goes out to meet it before you can ask."),
          ] },
        ] },
        { flag: "g5_saoirse_surf" },
        NOTE("saoirse", "Gave you a surfing lesson at Driftwood Cove. You stood for nearly two seconds."),
        LEARN("saoirse_like_1"),
        AFF("saoirse", 1, "You came out on the water with her."),
      ] },
      { text: "\"I'll just paddle out past the rocks on my own first.\"", steps: [
        "\"You won't.\" There is no lilt in it at all. \"Not past the rocks, not on your own, not off my beach. Sit down till you've listened.\"",
        LEARN("saoirse_dislike_4"),
        AFF("saoirse", -2, "You were careless about the sea."),
      ] },
      { text: "\"Maybe next time.\"", steps: ["\"No pressure. The sea'll be here. That's the one thing you can say for it.\""] },
    ] },
    { when: (s) => !HERE("saoirse", "beach")(s), say: "saoirse", text: "\"Beach day's over, so. Sunburnt first-years from here to the bungalows. I'd a lovely time.\"" },
  ],
  again: [
    { when: AND(HERE("saoirse", "beach"), (s) => !!s.flags.g5_saoirse_surf), say: "saoirse", text: "\"Again? Go on. The sea's in a good mood today.\"" },
    { when: AND(HERE("saoirse", "beach"), (s) => !s.flags.g5_saoirse_surf), say: "saoirse", text: "\"The board's still here, pet. So is the sea.\" She doesn't push it. \"So am I, till I'm hungry.\"" },
    { when: (s) => !HERE("saoirse", "beach")(s), say: "saoirse", text: "\"There's sand in places I'll be finding till Easter.\" Entirely content. \"Good day.\"" },
  ],
});
TALK("saoirse", "week2", {
  main: [
    "\"First week down. You're still here, so. That's the hard bit done.\"",
    "\"The printed sheet says I'm two. It always says I'm two. I'd frame it, but I've no wall that isn't a boat.\"",
    LEARN("saoirse_4", "saoirse_1"),
    { when: (s) => s.day <= 12 && !!s.flags["met_freya"], say: "saoirse", text: "\"Your Freya's having a party at the cove on Friday. I said I'd come. I always come to things on beaches.\"" },
    { when: (s) => s.day <= 12 && !!s.flags["met_freya"], ...LEARN("freya_x_cove_party") },
  ],
  again: [N("\"Wildcard.\" A lazy salute with two fingers, and she's back to what she was doing.")],
});
TOD("saoirse", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"], [
  "\"I hear you lot played truth or dare round the fire last night, with candles. Brave.\"",
  "\"I'd have taken dare every time. Truth's only a dare with no running in it.\"",
  LEARN("saoirse_x_always_dare"),
]);

// ═══════════ PRIYA ═══════════ (Rare Hall, 2. Jahr, erste Reserve des Battle Teams, Bogenschützin; „Fair.“)
SMALL5.priya = [
  // Aufbau der späten Sunny-Route (42c-sunny-route.js): Priya trainiert morgens mit Sunny und bemerkt es
  SM((s) => s.day >= 13 && !!s.flags["met_sunny"] && BOND(s, "sunny") >= 2 && !(STORY.romance && STORY.romance.route(s)),
    "\"Sunny asked me at the gym this morning whether you ever train. Then she asked again, differently. She doesn't ask about people. I thought you'd want the data.\""),
  // Sunny-Route nach dem Date (42c-sunny-route.js): Sunny schaut beim Training zur Tür
  SM((s) => !!s.flags["met_sunny"] && !!(STORY.romance && STORY.romance.route(s) === "sunny") && ((s.vars || {}).sunny_step || 0) >= 1,
    "\"Sunny's split times got worse this week. She keeps looking at the gym door. I told her the door doesn't open faster if you watch it.\""),
  SM(PRE_, (s) => "\"Training's at three. " + BTNEXT(s, true) + ". Sit where Coach can see you. She remembers who comes twice.\""),
  SM(TP_, (s) => "\"Training's at three. " + BTNEXT(s, true) + ". You're in the lane next to mine.\" A level look. \"I don't slow down for new people. I've watched you. You don't need me to.\""),
  SM(TP_, "\"You're late on the release. Not the card. The decision before it.\" A breath. \"Same thing next practice, until it isn't. I only correct people I expect to go on playing with.\""),
  SM(EVN_, EVL((e) => "\"" + CAP(e.txt) + ", " + e.when + ". " + CAP(e.det) + ".\" A level look. \"I'll be there for an hour. Then I'll train.\"")),
  SM(D2_, "\"Play up your window. You learn from losing to better players, not from beating worse ones. Nobody likes hearing it. It's still true.\""),
  SM(AT_("rana"), (s) => "\"Rana's " + WHERE(s, "rana") + ". If you want a real game, ask her. She'll say no first. Ask again.\""),
  SM((s) => s.minutes < 600, "\"The gym opens at seven. It's empty until eight.\" The faintest approval. \"Best hour of the day.\""),
  SM((s) => s.day >= 8 && s.day <= 30, "\"Still the plateau. I said plateaus end. I'm still saying it.\""),   // Rückbezug auf week2 (Hauptteil kommt vor dem Smalltalk)
  SM((s) => TRYON(s) && TP_(s), (s) => "\"Open tryouts, " + TRYWHEN(s) + ", Great Arena. One seat: third reserve. We couldn't agree on one name, so the table decides who's worthy.\" A level look. \"You sit on our side of it.\"",
    "\"The first-years do my drills first. Then you get them at your table, tired, with a practice deck. Don't go easy on the ones you like. They'd know.\"",
    LEARN("lilia_x_tryouts_exception")),
  SM((s) => TRYON(s) && !TP_(s), (s) => "\"Open tryouts, " + TRYWHEN(s) + ", Great Arena. One seat: third reserve. Anyone may enter.\" A level look. \"We don't take people we haven't invited. This year we couldn't agree on one name, so the table decides who's worthy.\"",
    "\"I'll be running the first-years through drills. Bring water. Don't bring excuses.\"",
    LEARN("lilia_x_tryouts_exception")),
];
MEET.priya = [
  N("A long midnight-blue braid, a leather archery guard on the left wrist, a red jacket with a blue collar and a gray-rimmed Battle Team pin."),
  { say: "priya", alias: "Girl with an archer's wrist guard", text: "\"Priya Raman. Second year, Rare Hall, Battle Team reserve.\" A breath before the rest. \"You're the Wildcard. I'd assumed the online rank was soft. We'll see.\"" },
  LEARN("priya_1"),
  TELL("priya", "rowan_x_wildcard", "rowan_x_online_handle"),
  MET("priya", "Priya Raman"),
  NOTE("priya", "Second-year Battle Team reserve and competitive archer. Even, direct, disciplined."),
];
TALK("priya", "post_placement", {
  main: [
    N("Priya finishes whatever she was counting under her breath before she looks up. Then she looks up properly."),
    (s) => "\"Vance. " + REC(s) + ".\" No comment on it; she has read it, that's all. \"You played Rana in the first round.\"",
    TELL("priya", "rowan_x_placement_record"),
    { when: RANA_WON, say: "priya", text: "\"She'll replay it tonight, every turn. She always does. Did she play well?\"" },
    { when: RANA_WON, ...LEARN("rana_x_replays_losses") },
    { when: RANA_WON, choice: [
      { text: "\"Not well enough.\"", steps: ["\"That's accurate. It's also unkind. Both can be true.\"", AFF("priya", -1, "You were unkind about Rana.")] },
      { text: "\"She played very well.\"", steps: [
        "\"Good. She does.\"",
        N("Something in her face eases, and she doesn't seem to notice it has."),
        LEARN("priya_like_5"),
        AFF("priya", 1, "You spoke well of Rana."),
      ] },
    ] },
    { when: (s) => !RANA_WON(s), say: "priya", text: "\"She beat you. Good.\" Then, quickly: \"Not good that you lost. Good that she won. You understand the difference.\"" },
    NOTE("priya", "Asked how Rana played in the placements before she asked anything about you."),
    LEARN("priya_x_rana_first"),
    (s) => "\"Then the Bell girl beat her in the second, and she beat Reyes in the third. " + (RANA_WON(s) ? "One and two." : "Two and one.") + " The collar says gray. The games don't.\"",
    { choice: [
      { text: "\"You're on the Battle Team?\"", steps: [
        "\"First reserve. Gray rim on the pin.\" She touches it. \"Willas Tann holds the starting seat I've earned. I've told him so to his face. I'm telling you so to yours.\"",
        LEARN("priya_1", "priya_3"),
        NOTE("priya", "First reserve of the Battle Team. Believes Willas Tann holds the seat she has earned, and says so to his face."),
      ] },
      { text: "\"Can first-years watch the team train?\"", steps: [
        "\"From tomorrow. Weekdays, three to six, in the Great Arena. The stands are open while we train.\"",
        "\"Sit where Coach can see you. No flash. And come twice. Anybody comes once.\"",
        NOTE("priya", "Battle Team practice: Great Arena, weekdays 3–6 PM. The stands are open. 'Come twice. Anybody comes once.'"),
      ] },
      { text: "\"You're the one people call cold, aren't you?\"", steps: [
        "\"Some people.\" Evenly. \"They usually mean I didn't laugh at something. I won't laugh at this either.\"",
        LEARN("priya_dislike_2"),
        AFF("priya", -1, "You called her cold."),
      ] },
      { text: "\"What were you counting?\"", steps: [
        "\"Lengths.\" She nods at the water. \"Forty. You count them or they don't happen.\"",
        LEARN("priya_x_forty_lengths"),
      ] },
    ] },
  ],
  again: ["\"Forty lengths. You count them or they don't happen.\"", LEARN("priya_x_forty_lengths")],
});
TALK("priya", "day2", {
  main: [
    (s) => (s.minutes < 465 ? "\"The board goes up at quarter to eight. I'll be there at twenty to.\" A level look." : "\"The board went up at quarter to eight. I was there at twenty to.\" A level look.") + " \"You're " + RANK(s) + ". I'm a long way above you, and I'm not where I want to be either.\"",
    TELL("priya", "rowan_x_placement_record"),
    { when: (s) => !NOTED("priya", /^First reserve of the Battle Team/)(s), say: "priya", text: "\"First reserve. Gray rim on the pin. Willas Tann is in the seat I've earned. I've told him so to his face. I'm telling you so to yours.\"" },
    { when: (s) => NOTED("priya", /^First reserve of the Battle Team/)(s), say: "priya", text: "\"Still first reserve. Still not the seat I've earned.\" She touches the gray rim of the pin, once." },
    NOTE("priya", "Believes Willas Tann holds the Battle Team seat she has earned, and says so to his face."),
    LEARN("priya_1", "priya_3"),
    { choice: [
      { text: "\"Then challenge him for it.\"", steps: [
        "\"I have asked to. Three times. The request goes up through the coach and comes back down from the captain. Declined.\" The last word is exactly as even as the others.",
        LEARN("priya_x_challenge_declined"),
        "\"So I train.\"",
      ] },
      { text: "\"That doesn't sound fair.\"", steps: [
        N("She breathes in, as if about to answer something that matters."),
        "\"No. It doesn't.\" Without heat. \"Thank you for saying it plainly. Most people make a face and change the subject.\"",
        LEARN("priya_like_4"),
        AFF("priya", 1, "You called it as you saw it."),
      ] },
    ] },
  ],
  again: ["\"Vance.\" A nod. \"Training's at three. The stands are open.\""],
});
// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt morgens in der Mess; mittags in der Turnhalle, nachmittags beim Training
// (08:10–08:50 auf den Terraces spielt 50-orientation.js or_terr_priya; spät abends die Lobby: eve_priya_day2)
STORY.talkHome.priya_day2 = ["cafeteria"];
TALK("priya", "day2@gym", {
  main: [
    N("In the gym at midday Priya holds a plank on a mat by the wall, perfectly still, counting under her breath. She finishes the count before she looks up."),
    "\"Sixty.\" She sits back on her heels. \"Vance. Orientation's done, training's at three. In between, this.\"",
    "\"A tired body keeps the hands still. Still hands don't give away what you're holding. That's the whole theory.\"",
    { choice: [
      { text: "\"It's lunchtime. You should eat something.\"", steps: [
        "\"Two o'clock. It's planned.\" Evenly. \"I know when I eat. It's on the timetable, like everything else.\"",
      ] },
      { text: "\"Mind if I do a set with you?\"", steps: [
        "\"Fair.\" She moves over on the mat, exactly far enough. \"Sixty seconds. Don't talk. Breathe out on three.\"",
        N("You last forty-four seconds. She doesn't comment on the number, which is somehow worse, and then, unexpectedly, better."),
        "\"Again tomorrow. Forty-five.\"",
        AFF("priya", 2, "Trained with her without being asked twice."),
        { time: 10 },
      ] },
      { text: "\"Does it really keep your hands still?\"", steps: [
        "\"Watch mine at three. Then watch Watanabe's.\" The faintest edge of a smile. \"His never stop. He wins anyway. Theories are allowed exceptions.\"",
      ] },
    ] },
  ],
  again: ["\"Forty-five. Tomorrow.\""],
});
TALK("priya", "day2@great_arena", {
  main: [
    N("Beside the stage of the Great Arena Priya waits her turn at the practice tables, wrist guard on, taking three slow breaths between every card she sleeves."),
    "\"First session of the season. Reserves play the starters' warm-up games. Today I'm Willas Tann's warm-up. I intend to be the hardest part of his afternoon.\"",
    "\"Sit where Coach can see you. She counts who comes, and she remembers who comes twice.\"",
    { choice: [
      { text: "\"Beat him.\"", steps: [
        N("She looks at you for a moment, checking for a joke. There isn't one."),
        "\"That's the plan.\" Three breaths. A card. \"Thank you for saying it plainly.\"",
        AFF("priya", 1, "Told her plainly to beat him."),
      ] },
      { text: "\"Don't worry. You'll get a starting seat soon, I'm sure of it.\"", steps: [
        "\"I'm not worried. Worry isn't the problem; the seat is.\" Level, not unkind. \"Don't be sure of things for me. Be sure of things for you.\"",
      ] },
      { text: "\"Who should I watch?\"", steps: [
        "\"Me, if you want to learn to wait. Watanabe, for speed. Flynn, if you'd like to be confused for forty minutes.\"",
      ] },
    ] },
  ],
  again: ["\"Third row. Coach can see you there.\""],
});
TALK("priya", "classes", {
  main: [
    "\"First Practicum with Coach Delgado. She times your turns. Don't rush. Rushing isn't speed; it's just being early to your mistakes.\"",
    LEARN("rox_x_times_turns"),
    "\"I've never missed a class. Not one. People say that about me as if it were a confession.\"",
    LEARN("priya_5"),
    { choice: [
      { text: "\"What do you do before class?\"", steps: [
        "\"The range behind the gym, at six. Breath, anchor, release. It's the same as a duel, only quieter.\"",
        NOTE("priya", "Shoots at the archery range behind the gym every morning at six."),
        LEARN("priya_2"),
      ] },
      { text: "\"Never missed one?\"", steps: ["\"Why would I? It's on the timetable.\" She genuinely doesn't see what's remarkable about it."] },
      { text: "\"Never missed one? Bit of a teacher's pet, then.\"", steps: [
        "\"I'm nobody's pet. I'm on time.\" Level as a table. \"Those aren't the same thing, and the people who say they are usually aren't either.\"",
        AFF("priya", -1, "You called her a teacher's pet."),
      ] },
      { text: "\"Any advice for Practicum?\"", steps: [
        "\"Count your turns, not your cards. Delgado writes the time of every turn on her clipboard. Look at it afterwards. Nobody does.\"",
      ] },
      { text: "\"Training today?\"", when: NOBT_, steps: [(s) => BTON(s) ? "\"Now. I'm on my way. Stands are open.\"" : "\"Three to six, Great Arena, every weekday. The stands are open. I'd come early; the good seats go to the second-years who pretend they're not watching.\""] },
    ] },
  ],
  again: ["\"Again. You rushed the release.\" Then, less sharply: \"Not you. Habit.\""],
});
TALK("priya", "club_fair", {
  main: [
    { when: HERE("priya", "fair"), say: "priya", text: "\"We don't have a stall. People keep stopping me anyway. I'm not recruiting; I'm informing. There's a difference, and Dom will explain it to you with a chart.\"" },
    { when: (s) => !HERE("priya", "fair")(s), say: "priya", text: (s) => "\"Forty-one people stopped me at the fair " + (s.day === 3 ? "today" : s.day === 4 ? "yesterday" : "on Wednesday") + " to ask where our stall was. Thirty-eight asked where the captain was. Three asked how to get better. I gave those three my training times.\"" },
    { when: NOINV, say: "priya", text: "\"The captain picks. If you want to learn from us anyway, come to practice. Sit, watch, don't heckle. That's the only sign-up there is.\"" },
    { when: NOINV, ...LEARN("lilia_x_invite_only") },
    { when: (s) => !NOINV(s), say: "priya", text: "\"You know how it works, so I won't repeat it. Come to practice and sit still for three hours. You'd be surprised how many people can't.\"" },
    { choice: [
      { text: "\"Did you join any clubs?\"", steps: ["\"Archery. I am the archery club, mostly. Two members and a target with a hole worn through the middle.\"", LEARN("priya_x_archery_club")] },
      { text: "\"Couldn't you get me into a practice? You know people.\"", steps: [
        "\"No.\" At once. \"That's exactly the thing I won't do. Stands are open. Sit in them like everybody else.\"",
        LEARN("priya_dislike_1"),
        AFF("priya", -2, "You asked her for a shortcut."),
      ] },
      { text: "\"I'll come and watch.\"", steps: ["\"Fair.\" She says it as if it cost her nothing, and it plainly isn't nothing.", LEARN("priya_habit")] },
    ] },
  ],
  again: ["\"Three to six. Sit where Coach can see you.\""],
});
TALK("priya", "bonfire", {
  main: [
    { when: HERE("priya", "fire"), text: "Priya stands at the very edge of the firelight with her arms folded, looking along the logs as though she were counting seats." },
    { when: HERE("priya", "fire"), say: "priya", text: "\"I said I'd look in. I've looked in.\" She doesn't leave." },
    { when: AND(HERE("priya", "fire"), MET_("rana")), show: "rana" },
    { when: AND(HERE("priya", "fire"), MET_("rana")), text: "Across the fire Rana sits among the Commons, laughing at something. Priya watches her a moment too long, then looks at the sea instead." },
    { when: AND(HERE("priya", "fire"), MET_("rana")), ...LEARN("priya_x_rana_first") },
    { when: HERE("priya", "fire"), choice: [
      { text: "\"Do you know Rana? I could wave her over.\"", when: MET_("rana"), steps: [
        "\"No.\" Too fast. Then, carefully: \"Don't. She's laughing. Leave her be.\"",
        N("Priya's eyes come back from the sea and don't quite settle on you. A minute later she says good night to nobody in particular and leaves the edge of the light, straight-backed, without hurry."),
      ] },
      { text: "Offer her a marshmallow.", steps: [
        "\"No, thank you.\" A breath. \"Yes. Thank you.\"",
        N("She toasts it with the same care she gives everything, turning it a quarter at a time, and eats it standing up."),
        { choice: [
          { text: "\"Quarter turns. Very scientific.\"", steps: ["\"It's the only way it browns evenly.\" Perfectly serious. Then, nearly a smile: \"Try it.\""] },
          { text: "\"You'll make captain one day. Anyone can see it.\"", steps: [
            "\"One day.\" She turns the empty stick in her fingers. \"I don't want it one day. I want it fairly, and I want it now.\"",
            N("She thanks you for the marshmallow, properly, and goes back to looking at the sea."),
          ] },
        ] },
        LEARN("priya_like_7"),
        AFF("priya", 1, "You offered her something for no reason at all."),
      ] },
      { text: "\"Come and sit down.\"", steps: ["\"I'm fine where I am.\" She stays at the edge of the light, but she stays."] },
    ] },
    { when: (s) => !HERE("priya", "fire")(s), say: "priya", text: "\"I left the fire at nine. Bed at ten, range at six. A fire doesn't change the timetable.\"" },
    { when: (s) => !HERE("priya", "fire")(s), ...LEARN("priya_2") },
  ],
  again: ["\"Range at six. Same as every day.\""],
});
TALK("priya", "town", {
  main: [
    "\"Town? I went once in my first year. Bought arrow shafts, came back. That's what town is for.\"",
    LEARN("priya_7"),
    "\"Saturday's a training day if you decide it is.\"",
    { when: (s) => s.day === 6 && !s.flags["g5_priya_market"], choice: [
      { text: "\"Come down to the Night Market tonight.\"", steps: [
        N("She looks at you as if the idea has never once occurred to her, which it plainly hasn't."),
        "\"Why?\"",
        R("\"No reason.\""),
        N("A long pause, as if she were checking her timetable for a slot marked 'no reason' and finding, to her surprise, that there is one."),
        LEARN("priya_8", "priya_like_7"),
        "\"I'll think about it.\"",
        { flag: "g5_priya_market" },
        AFF("priya", 2, "You asked her along for no reason at all."),
      ] },
      { text: "\"Fair enough.\"", steps: ["\"I thought so.\""] },
    ] },
  ],
  again: ["\"Breath. Anchor. Release.\" To the mirror, or the target, or to you."],
});
TALK("priya", "beach", {
  main: [
    "\"Everyone's at the cove. Good. The gym is empty and the range is mine.\"",
    "\"I don't mind beaches. I mind wasting a whole afternoon on purpose. Somebody once told me that was the point.\" She frowns. \"I'm still thinking about it.\"",
    LEARN("priya_8"),
    "\"Saoirse's teaching surfing at a quarter past three. She asked me to come and fall off. I'm thinking about that here, too, where there isn't any sand.\"",
  ],
  again: ["\"Vance.\" A nod. \"You've got sand on you. It doesn't matter. I noticed, that's all.\""],
});
TALK("priya", "week2", {
  main: [
    "\"Printed sheet. I'm where I was last week. That isn't a failure, it's a plateau. Plateaus end.\"",
    "\"Dom has a spreadsheet that says I should be starting. I don't want a spreadsheet to give me the seat. I want the seat because I beat him for it.\"",
    LEARN("dom_2", "priya_dislike_6"),
    { choice: [
      { text: "\"You'll get there.\"", steps: [
        "\"Yes.\"",
        N("She almost smiles, and catches it."),
      ] },
      { text: "\"Take the seat. Who cares how you get it?\"", steps: [
        "\"I care.\" Flat and immediate. \"Being handed it is worse than not having it. I'd know every day which one it was.\"",
        LEARN("priya_dislike_6"),
        AFF("priya", -1, "You told her to take a seat she hadn't won."),
      ] },
      { text: "\"Maybe the spreadsheet's wrong.\"", steps: ["\"It might be. I'd rather lose to a better player than win on a number.\""] },
    ] },
  ],
  again: ["\"Training's at three.\""],
});
TOD("priya", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"]);

// ═══════════ WREN ═══════════ (3. Jahr Game Design, lebt im Design Lab; Chucks Lieblingsschülerin)
SMALL5.wren = [
  SM(null, (s) => "\"Is it " + DOWN[DOWI(s.day)] + "? It feels like a " + DOWN[(DOWI(s.day) + 3) % 7] + ".\" She hums. \"Thank you. I'll write it on my arm.\""),
  SM(EVN_, EVL((e) => "\"Somebody pinned up a notice about " + e.txt + ", " + e.when + ". " + CAP(e.det) + ".\" She looks guilty. \"I used the back of it for a sketch. Sorry. It was good paper.\"")),
  SM((s) => s.day >= 8 && s.day < 15, "\"Chuck's Story Hour starts on the fifteenth. Mondays, three o'clock, his workshop. Bring your own cup; there's never enough cups.\""),
  SM(null, "\"The Lab's open whenever I'm in it, which is always. Come and cut something out when the domes get loud.\""),
  SM(null, "\"Somebody left a pear by my elbow this morning. I think I ate it at lunch.\" A pause. \"Was it you? It doesn't matter. Thank you.\""),
  SM(D2_, "\"Misprint report: nothing this week. A crooked border on a Treasure Chest, but it was only the light.\" She sounds genuinely sorry."),
];
MEET.wren = [
  N("A girl in lilac pajamas and a paint-spattered gold jacket is cutting cards out of a printed sheet, three pencils in her bun and ink on her fingers."),
  { say: "wren", alias: "Girl in pajamas and a gold jacket", text: "\"Were you there long? Hold this. Not like that, by the edges.\" She takes it back. \"Wren. Third year. This is a puppet that doesn't know it's a puppet yet.\"" },
  MET("wren", "Wren Ishikawa"),
  NOTE("wren", "Third-year Game Design student who more or less lives in the Design Lab."),
  LEARN("wren_1"),
];
TALK("wren", "post_placement", {
  main: [
    N("The Design Lab smells of toast and ink. Wren is kneeling on a stool, pinning card sketches to a board in a pattern only she can see."),
    "\"Placements are over? Already? I heard the domes go quiet.\" A little hum. \"How did it feel? Losing, or winning. Whichever. I'm asking about the feeling, not the score.\"",
    LEARN("wren_habit"),
    { choice: [
      { text: "\"Losing felt like being outplayed.\"", steps: ["\"Good. That's the good kind. The bad kind is when you can't tell why.\" She writes 'why' on her forearm in ballpoint.", LEARN("wren_3")] },
      { text: "\"Winning felt like luck.\"", steps: ["\"Hm. Then the design was hiding its strings.\" She looks delighted. \"Interesting. Not for you. For me.\""] },
      { text: "\"Mostly it felt loud.\"", steps: ["\"Yes! Domes are loud. Nobody designs for loud.\" She pins a blank card to the board, labeled LOUD, and steps back to admire it."] },
    ] },
    NOTE("wren", "Designs by asking how a card should feel to lose to."),
    LEARN("wren_5"),
    "\"Three first-years came in here after their games and sat on the floor. I didn't ask why. I gave them each a card to cut out.\" She shows you: three slightly crooked rectangles. \"It helps. Nobody believes me, and it helps.\"",
    { choice: [
      { text: "Cut one out yourself.", steps: [
        { time: 10 },
        N("She hands you scissors and a printed sheet without a word. You cut a card out, slowly, corners and all. It comes out crooked too."),
        "\"There. Now you've made something today as well as lost or won something.\" She pins it next to the others. \"Fourth one. That's a set.\"",
        AFF("wren", 1, "You cut a card out with her."),
      ] },
      { text: "\"What are you working on?\"", steps: [
        "\"The puppet. Still.\" She points at a sketch: a little wooden figure with its strings drawn very faintly. \"It doesn't know yet. When it finds out, it should feel like you found out too.\"",
        LEARN("wren_x_puppet_design"),
      ] },
      { text: "Leave her to the board.", steps: [N("She hums you out without looking round. The LOUD card stays pinned in the middle of everything.")] },
    ] },
  ],
  again: ["\"Hold this. By the edges.\" She hands you a card, then forgets she did."],
});
TALK("wren", "day2", {
  main: [
    { when: ORDONE, say: "wren", text: "\"Was there an orientation? I think I was in it. Chuck waved at me from the stage and I waved back with a scalpel. People moved away from me after that.\"" },
    { when: (s) => !ORDONE(s), say: "wren", text: "\"Chuck says there's an orientation at some point, and he'll wave at me from the stage. I said I'd wave back.\" She looks at the scalpel in her hand. \"I'll put this down first.\"" },
    "\"What day is it? No, don't tell me. I'll lose the thread.\" A pause. \"Tell me.\"",
    { choice: [
      { text: "\"Tuesday. The second day of term.\"", steps: [
        "\"Oh no.\" A longer pause. \"Thank you. That was kindly done. People usually say it like a diagnosis.\"",
          { choice: [
            { text: "\"It's a nice day for it, at least.\"", steps: ["\"Is it? I'll take your word.\" She doesn't look at the window. She draws a small sun in the corner of the card instead."] },
            { text: "\"I could come by every morning and tell you. Save you the worry.\"", steps: [
              "\"No —\" Too quickly. Then, softer: \"Mornings are when it goes best. If somebody knocks, it goes.\"",
              N("She goes back to the card, and you can see her trying to find the place she was."),
              LEARN("wren_dislike_1"),
            ] },
          ] },
        LEARN("wren_like_6"),
        AFF("wren", 1, "You told her what day it was, kindly."),
      ] },
      { text: "\"Come on, walk to the Mess with me. You need lunch.\"", steps: [
        "\"Wait — no — I had —\" She looks at the card in her hand as if somebody had stepped on it. \"It's gone. It was there, and now it's lunch.\"",
        LEARN("wren_dislike_1"),
        AFF("wren", -1, "You dragged her away mid-thought."),
      ] },
      { text: "Leave the cereal bar from your pocket by her elbow.", steps: [
        N("She doesn't look at it. Ten minutes later it's gone, and she has no memory of eating it, and she's drawing faster."),
        NOTE("wren", "Forgets to eat; lives on whatever people leave by her elbow."),
        LEARN("wren_4", "wren_like_1"),
      ] },
    ] },
  ],
  again: ["\"Mm. Still Tuesday?\" She doesn't wait for the answer."],
});
TALK("wren", "classes", {
  main: [
    { when: DAY(3), say: "wren", text: "\"Classes have started. I can tell because the corridor got loud. I run the Prototype Lab, in theory. In practice I leave the door open and see who wanders in.\"" },
    { when: DAY(3), ...LEARN("wren_x_prototype_lab") },
    { when: AND(DAY(5), (s) => s.minutes < 630), say: "wren", text: "\"Chuck teaches his class in here this morning. I've hidden the good scalpels and moved the proof rack. Last year somebody's elbow found it.\"" },
    { when: AND(DAY(5), (s) => s.minutes >= 630), say: "wren", text: "\"Chuck taught his class in here this morning and nobody knocked over the proof rack. That's a record. Were you there? Did he tell the one about the dragon?\"" },
    "\"Card Design is in here on Friday mornings. Chuck says the room helps. I think he means the toaster.\"",
    "\"He calls me his best student. I wish he wouldn't. It's an excuse not to explain anything.\"",
    NOTE("wren", "Chuck calls her his best student. She dislikes it: 'an excuse not to explain anything'."),
    LEARN("wren_2", "wren_dislike_5"),
    { choice: [
      { text: "\"Explain something, then.\"", steps: [
        "\"Hmm.\" She holds up a half-cut card. \"This one costs two. It should cost three. Not because it's strong. Because winning with it should feel like you paid for it.\"",
        { choice: [
          { text: "\"Paid for. I like that.\"", steps: ["\"Good. Then it's working.\" She writes PAID on her forearm, next to WHY."] },
          { text: "\"Could you get me a look at the really old cards some time? In the Archive?\"", steps: [
            N("The scissors stop."),
            "\"No.\" Mild, and quite firm. \"Everybody asks. The old ones aren't for looking at.\"",
            N("She doesn't say what they are for."),
            LEARN("wren_dislike_7"),
            AFF("wren", -1, "Asked about the Archive."),
          ] },
        ] },
        LEARN("wren_like_2"),
        AFF("wren", 1, "You asked her to explain instead of calling her clever."),
      ] },
      { text: "\"You probably are, though.\"", steps: ["\"Mm.\" She goes back to cutting, a little more slowly. \"That's what everyone says just before they stop listening.\"", AFF("wren", -1, "You called her clever instead of asking.")] },
      { text: "\"Is Chuck's class any good?\"", steps: ["\"It's the best class on the island and nobody can say why.\" She goes back to cutting. \"Write down the exercises. The stories write themselves down.\""] },
    ] },
  ],
  again: ["\"Have you eaten? I haven't. That's not a request. Well. It's a little bit of a request.\"", LEARN("wren_4")],
});
TALK("wren", "club_fair", {
  main: [
    { when: HERE("wren", "fair"), text: "Wren is half asleep in a deckchair behind the gardening club's table, a seed packet in one hand, under a sign that says GARDENING · ASK WREN (SHE IS AWAKE)." },
    { when: HERE("wren", "fair"), say: "wren", text: "\"Hm? Oh. Gardening club. I'm not in it. I'm minding it. Somebody said 'just for an hour' at two o'clock.\"" },
    { when: HERE("wren", "fair"), ...LEARN("wren_x_minds_gardening") },
    { when: (s) => !HERE("wren", "fair")(s), say: "wren", text: "\"I minded a table at the fair. In the sun. For three hours. I haven't drawn a thing since. It was lovely.\"" },
    { when: (s) => !HERE("wren", "fair")(s), ...LEARN("wren_x_minds_gardening") },
    "\"Plants are the best playtesters. They do exactly what the rules say, and they never complain about the balance.\"",
    { choice: [
      { text: "\"Sign me up.\"", when: HERE("wren", "fair"), steps: ["\"I can't. I don't know where the sheet is.\" She shifts in the deckchair. \"I think I'm sitting on it.\""] },
      { text: "\"Did anyone join?\"", when: (s) => !HERE("wren", "fair")(s), steps: ["\"Four people and a beetle. The beetle was the most committed.\" A small hum. \"I gave the sheet to somebody who knows where things go.\""] },
      { text: "\"You should get the whole club to vote on the card ideas.\"", steps: [
        "\"Oh, no.\" Genuinely pained. \"A card everybody voted for is a card nobody wanted. It comes out as a camel wearing a playmat.\"",
        LEARN("wren_dislike_3"),
        AFF("wren", -1, "You suggested design by committee."),
      ] },
      { text: "\"What would a gardening card do?\"", steps: [
        N("She sits bolt upright, the seed packet forgotten."),
        "\"Nothing, for three turns. Then everything at once, and it should feel like you were the one who was patient.\" She's already sketching it on the back of the packet.",
        LEARN("wren_like_2"),
        AFF("wren", 1, "You asked her a good design question."),
      ] },
    ] },
  ],
  again: ["\"Mm. Seeds. Patience. Three turns.\""],
});
TALK("wren", "bonfire", {
  main: [
    { when: H(17, 24), say: "wren", text: "\"There's a fire down at the Commons? I can see the glow from the window. I thought the island was finally erupting. I was quite calm about it.\"" },
    { when: (s) => s.minutes < 1020, say: "wren", text: "\"Was there a fire last night? The window was orange. I drew it. It came out as a card that costs zero and burns your hand.\"" },
    { when: (s) => s.minutes < 1020, choice: [
      { text: "\"It was just a bonfire. Nothing erupted.\"", steps: ["\"Pity.\" She turns the card over. \"I'd already drawn the eruption.\""] },
      { text: "\"You should have come down. Everybody was asking where you were.\"", steps: [
        "\"Were they?\" She looks at you for a moment over the card.",
        "\"You don't have to say that. It's all right. I know what I'm like at parties.\"",
        N("She goes back to the burning card, and colors the flame in, very carefully."),
      ] },
    ] },
    { when: H(17, 24), choice: [
      { text: "\"Come down to it.\"", steps: ["\"Mm. Loud.\" She weighs it honestly. \"Next one. Bring me back a marshmallow and tell me how the fire felt. Not looked. Felt.\"", LEARN("wren_dislike_6"),
        { choice: [
          { text: "\"Felt. All right. I'll pay attention.\"", steps: ["\"Thank you.\" She hums, already back in the paper."] },
          { text: "\"I'll bring two. And I'll tell everyone you're up here, so they can wave.\"", steps: [
            "\"Oh — please don't.\" She hunches a little over the drawing. \"Waving is how they find you. Then they come up.\"",
            AFF("wren", -1, "Offered to tell everyone."),
          ] },
        ] },
      ] },
      { text: "Leave her to it.", steps: [N("She doesn't notice you go. On the way out you see she has drawn the glow from the window three times, each one warmer.")] },
    ] },
  ],
  again: ["\"Orange. Everything's orange tonight.\" She hums."],
});
TALK("wren", "town", {
  main: [
    "\"Town? Oh. No. Town is very far away. Two miles, I'm told. I'll take their word for it.\"",
    LEARN("wren_8"),
    (s) => s.day === 6 ? "\"The Lab's empty on a town Saturday. It's lovely. Everyone's gone to buy things.\"" : "\"The Lab was empty all yesterday. It was lovely. Everyone had gone to buy things. I expect they'll be back in here today, to look at them.\"",
    "\"If you go to the card shop, bring me a misprint. Any misprint. A crooked frame, a smudged cost. I'll know if it isn't one.\"",
    NOTE("wren", "Asked you to bring her any misprinted card from town."),
    LEARN("wren_like_3", "wren_7"),
  ],
  again: ["\"Misprint. Any misprint. I'll know.\""],
});
TALK("wren", "beach", {
  main: [
    "\"The cove? I heard there's volleyball. I've a theory about volleyball as a card mechanic. It falls apart completely when you put it in sand.\"",
    "\"I'm told there's sun. I'll take that on trust as well.\"",
  ],
  again: [N("A small hum, and the scratch of a pen. She's somewhere else again.")],
});
TALK("wren", "week2", {
  main: [
    "\"A week. Is it a week? It's a week.\" She counts on her inky fingers, gets eight, and accepts it.",
    "\"Chuck is opening his workshop on Monday afternoons soon. Story Hour. Tea, and stories that are half true. Go when it starts, and tell me which half.\"",
    LEARN("chuck_x_story_hour", "chuck_1"),
    { choice: [
      { text: "\"Does he keep the old cards in there? Could you get me a look at them?\"", steps: [
        N("The scissors stop."),
        "\"The Archive isn't a shop window.\" Mildly. \"Everybody asks me to ask him. I don't. Ask him yourself, at Story Hour, and he'll tell you a story instead.\"",
        N("She goes back to cutting, but she doesn't look up again while you're there."),
        LEARN("wren_dislike_7"),
        AFF("wren", -1, "Asked me to get them into the Archive."),
      ] },
      { text: "\"Which half is usually true?\"", steps: ["\"The half you'd least expect.\" She stops cutting. \"That's not a riddle. It's just how he is.\""] },
      { text: "\"Will you be there?\"", steps: ["\"I'm always there. I put the kettle on. Nobody else knows which kettle.\"", LEARN("wren_x_story_hour_kettle")] },
    ] },
  ],
  again: ["\"Which half. Remember.\""],
});
TOD("wren", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"]);

// ═══════════ SHIRIN ═══════════ (3. Jahr, Rare Hall, Tutor Desk der Bibliothek; „Okay — so what do we know?“)
SMALL5.shirin = [
  SM(null, "\"Tutor desk, eleven till six, weekdays. Study groups Thursdays at the back table. Bring a wrong answer!\""),
  SM(EVN_, EVL((e) => "\"Okay, so what do we know? " + CAP(e.txt) + ", " + e.when + ". " + CAP(e.det) + ". Go, and do your reading before, not after.\"")),
  SM((s) => s.day >= 3, "\"Rules & Judging with Ms. Kirishima: read the paragraph before the one she cites. That's the one she asks about.\""),
  SM((s) => s.minutes < 1080, "\"Evenings I'm in the gym till ten. This term I have solved two proofs in there and sunk no layups.\" She seems pleased with both figures."),
  SM((s) => s.day >= 8, "\"Attendance is forty points. Somebody's checking.\" She taps her index cards. \"Mostly me.\""),
  SM(D2_, "\"Okay, so what do we know? You've played some ranked games. Write down the ones you lost. That's your syllabus.\""),
];
MEET.shirin = [
  N("A slight girl with half her curls caught up in a tortoiseshell clip is running the tutor desk like a switchboard, three timetables open at once."),
  { say: "shirin", alias: "Girl at the tutor desk", text: "\"Okay, so what do we know? You're the Wildcard, you're lost, and you haven't signed up for tutoring. Shirin. Tutor desk. Two of those three I can fix.\"" },
  LEARN("shirin_1", "shirin_habit"),
  TELL("shirin", "rowan_x_wildcard"),
  MET("shirin", "Shirin Daneshvar"),
  NOTE("shirin", "Runs the Library's tutor desk. Third year. Asks three questions and answers the first herself."),
];
TALK("shirin", "post_placement", {
  main: [
    "\"Okay, so what do we know? You've played three games in front of judges, you've got a provisional rank, and you came to a library afterward instead of lying down. Good instinct.\"",
    (s) => "\"" + REC(s) + ". Don't tell me how you feel about it. Tell me which game you'd play differently.\"",
    TELL("shirin", "rowan_x_placement_record"),
    { choice: [
      { text: "\"The first one.\"", steps: ["\"Nerves. Everybody's first game is nerves. That isn't a skill problem; it's a stomach problem.\"", "\"Eat something before your next ranked game. I mean it. Half my tutoring is sandwiches.\""] },
      { text: "\"None of them.\"", steps: ["\"Then you're lying or you're lucky, and I can't tutor either.\" She laughs, easily."] },
      { text: "\"All of them.\"", steps: ["\"Good answer! Wrong, but good. Come and see me when classes start.\""] },
    ] },
    N("She writes something on an index card from the steel ring on her belt and clips it back without letting you see."),
    NOTE("shirin", "Wrote something about you on an index card from the ring on her belt."),
    LEARN("shirin_2"),
    "\"Six first-years have been in already. Two cried, one asked where the toilets are, and three wanted to know if the placement counts for their grade. It doesn't. It counts for the board.\"",
    { choice: [
      { text: "\"What should I do before classes start?\"", steps: [
        "\"Orientation tomorrow at nine. Go. Then read page nine of the Charter, which nobody reads, because that's where the tutor desk is.\"",
        "\"Classes start Wednesday. Study groups at the back table on Thursdays. Bring a wrong answer; I can't do anything with a right one.\"",
        NOTE("shirin", "Tutor desk in the library, from 11 AM on weekdays. Study groups at the back table on Thursdays."),
        AFF("shirin", 1, "You asked what to do before you needed to."),
      ] },
      { text: "\"You're a natural teacher, you know.\"", steps: [
        "\"Am I.\" The laugh comes a beat late. \"People say that right before they explain why I'm not on the Battle Team, azizam.\"",
        LEARN("shirin_dislike_2"),
        AFF("shirin", -1, "You called her a natural teacher."),
      ] },
      { text: "\"Do you tutor upper-years too?\"", steps: [
        "\"Everybody. Fourth-years are the worst. They're too proud to come until week seven, and then they come at midnight.\"",
      ] },
    ] },
  ],
  again: ["\"Tutor desk opens at eleven! Tell your bungalow!\""],
});
TALK("shirin", "day2", {
  main: [
    "\"Orientation! Did they mention the tutor desk? They never mention the tutor desk. It's on page nine. Nobody reads page nine.\"",
    "\"Probability's oversubscribed already. Everybody thinks they're bad at it. Nobody is bad at probability. People are bad at being wrong in front of Dr. Blum.\"",
    { choice: [
      { text: "\"I'm just bad at math.\"", steps: [
        N("She puts down her highlighter, very gently, the way people put down something they may need to throw."),
        "\"No. Not at my desk. Say it again and I'll make you do the hypergeometric by hand while I watch.\"",
        "\"Say 'I haven't learned it yet.' Go on. It costs nothing.\"",
        LEARN("shirin_3", "shirin_dislike_1"),
        AFF("shirin", -1, "You said you were 'just bad at' something."),
      ] },
      { text: "\"Put me down for a study group.\"", steps: [
        "\"Look at you! A volunteer!\" She writes your name on a card, then underlines it twice. \"Back table, Thursdays. Bring a wrong answer.\"",
        AFF("shirin", 1, "You asked for a study group before you needed one."),
      ] },
    ] },
  ],
  again: ["\"Page nine! Read page nine!\""],
});
// Ortsfassung (99-talk-route.js): die Grundfassung oben spielt tagsüber am Tutor Desk der Bibliothek; abends in der Turnhalle
// (MEET.shirin beschreibt den Tutor Desk: hier ein eigenes Kennenlernen mit denselben Zeilen)
STORY.talkHome.shirin_day2 = ["library"];
TALK("shirin", "day2@gym", {
  meet: [N("A slight girl with half her curls caught up in a tortoiseshell clip is pedaling an exercise bike at the back of the gym, a fan of index cards clipped to the handlebars."), ...MEET.shirin.slice(1)],
  main: [
    N("At the back of the gym Shirin pedals an exercise bike at a steady, unglamorous pace, index cards clipped to the handlebars, turning one over every half minute."),
    "\"Okay, so what do we know? The library shut at six, and my brain didn't. So: bike.\" She flips a card. \"Thinking is a full-body activity. That's science. Probably.\"",
    "\"Classes start tomorrow. Nine first-years have already booked the tutor desk, and two of them booked before they'd been to a single class. Those two are my favorites.\"",
    { choice: [
      { text: "Unclip the cards and quiz her while she rides.", steps: [
        N("You take the fan of cards. They're tomorrow's tutoring questions; you read them out, and she answers every one between breaths, and gets one wrong, and is delighted."),
        "\"Wrong! Look at that! Now I know what to fix.\" She holds out a hand for the cards. \"Good reading voice. Thursday, back table. Bring a wrong answer of your own.\"",
        AFF("shirin", 2, "Quizzed her from her cards at the gym."),
        { time: 15 },
      ] },
      { text: "\"What's on the cards?\"", steps: [
        "\"Questions I'll be asked tomorrow, and the wrong answers people will give.\" She taps one. \"The wrong answers are the useful ones. You can't build on a right answer; it's already finished.\"",
      ] },
      { text: "\"With stamina like that, you should be on the Battle Team.\"", steps: [
        N("The pedals don't stop. The laugh comes a beat late, the way it does."),
        "\"There's no signing up for that, Rowan-jan. And I've got a desk.\" She turns the next card over, a little too briskly. \"It's a nice thought. Truly.\"",
      ] },
    ] },
  ],
  again: ["\"Bike's free after ten! I'm not!\""],
});
TALK("shirin", "classes", {
  main: [
    { when: DAY(3), say: "shirin", text: "\"First classes! You had Lore with Professor Ashdown? She'll make you root for the thieves by Friday. Resist. Or don't; it's good for your grade.\"" },
    { when: DAY(5), say: "shirin", text: "\"Card Design with the Founder! Did you understand any of it? Good. Neither did I, my first year, and I passed with an A.\"" },
    { when: PLAN("shirin", "gym"), say: "shirin", text: "\"Yes, I'm at the gym. The library hasn't got a hoop. I've asked. In writing. With a floor plan.\"" },
    "\"Ranked match for me on Saturday. No, I don't want to talk about it. Ask me about your homework.\"",
    LEARN("shirin_x_ranked_silence"),
    { choice: [
      { text: "\"Good luck on Saturday.\"", steps: ["\"I said I didn't want to talk about it.\" A pause. \"Thank you.\""] },
      { text: "\"For Saturday, you should cut a Potion or two.\"", steps: [
        "\"Did I ask?\" Bright, fast, and not warm. \"Homework, I said. My deck is my problem. Yours I'll take questions on.\"",
        LEARN("shirin_dislike_6"),
        AFF("shirin", -1, "You gave her unasked advice about her deck."),
      ] },
      { text: "Ask about homework.", steps: ["\"Wonderful. Okay, so what do we know?\" She's off, and for ten minutes the ladder doesn't exist for either of you.", { time: 10 }] },
    ] },
  ],
  again: ["\"Not what you feel. What do you know?\""],
});
TALK("shirin", "club_fair", {
  main: [
    { when: HERE("shirin", "fair"), text: "The tutor desk has a stall too: a card table, a jar of highlighters and a hand-lettered sign: STUDY GROUPS · ALL COURSES · NOBODY IS 'JUST BAD AT IT'." },
    { when: HERE("shirin", "fair"), ...LEARN("shirin_3") },
    { when: HERE("shirin", "fair"), say: "shirin", text: "\"Clubs are lovely. Clubs are also why first-years fail Rules & Judging in week seven. Two clubs, not three, and a study group, which is not a club. It's a lifeboat.\"" },
    { when: (s) => !HERE("shirin", "fair")(s), say: "shirin", text: "\"Rules & Judging with Ms. Kirishima this week? Tell me one ruling you got wrong. Out loud. Go on. I can't do anything with a wrong answer you keep in your head.\"" },
    { when: (s) => !HERE("shirin", "fair")(s), ...LEARN("shirin_like_1") },
    { choice: [
      { text: "\"What's your club?\"", steps: [
        "\"Pick-up basketball, Saturday afternoons in the gym. I travel, I foul, and I keep my own score.\"",
        NOTE("shirin", "Plays pick-up basketball in the gym on Saturday afternoons, badly and with total commitment."),
        LEARN("shirin_5", "shirin_like_5"),
      ] },
      { text: "\"Isn't somebody selling last year's papers?\"", steps: [
        "\"Oh, Tomi's papers.\" She makes a face as if at milk. \"Buy those and you'll pass one exam and fail the next three. Come to Lifeboat. It's free and it's true.\"",
        LEARN("shirin_dislike_3"),
        AFF("shirin", -1, "You asked about Tomi's old papers."),
      ] },
      { text: "\"Lifeboat. Noted.\"", steps: ["\"Noted is good. Turned up is better. Thursdays, back table.\""] },
    ] },
  ],
  again: ["\"Two clubs and a lifeboat!\""],
});
TALK("shirin", "bonfire", {
  main: [
    "\"There's a bonfire? I know. I chose the gym. Somebody has to keep the hoop company.\"",
    "\"Fine, I'll go down at nine. Ish. Tell them to save me something burnt. I like it burnt; it's the only way I can be sure I made it.\"",
  ],
  again: ["\"Nine! Ish!\""],
});
TALK("shirin", "town", {
  main: [
    { when: HERE("shirin", "hoops"), say: "shirin", text: "\"Pick-up! We need a fourth. You don't have to be good. I'm terrible and I love it.\"" },
    { when: HERE("shirin", "hoops"), ...LEARN("shirin_5") },
    { when: HERE("shirin", "hoops"), choice: [
      { text: "\"Do you play cards like you play basketball? Terrible, but loving it?\"", steps: [
        N("The grin stays where it is a moment too long."),
        "\"Cards I'm good at.\" She bounces the ball once. \"It's the table that's the problem.\"",
        N("Before you can ask what that means she's turned back to the court and is calling for a fourth again, louder."),
      ] },
      { text: "Play.", steps: [
        { time: 30 },
        N("You play badly. Shirin plays worse, with total commitment, travels twice, fouls you once, and calls all three on herself before anybody else can."),
        "\"Twelve to nine! To us! I'm keeping the score, so it's binding.\"",
        { flag: "g5_shirin_hoops" },
        AFF("shirin", 1, "You played pick-up basketball with her."),
      ] },
      { text: "\"Not today.\"", steps: ["\"Next Saturday, then. I'll still be terrible. That's a promise.\""] },
    ] },
    { when: AND((s) => !HERE("shirin", "hoops")(s), PLAN("shirin", "gym")), say: "shirin", text: "\"Weekend nights the gym is mine and the hoop's. We have an understanding. It lets me miss.\"" },
    { when: AND((s) => !HERE("shirin", "hoops")(s), PLAN("shirin", "gym")), ...LEARN("shirin_5") },
    { when: AND((s) => !HERE("shirin", "hoops")(s), (s) => !PLAN("shirin", "gym")(s)), say: "shirin", text: (s) => "\"A " + (s.day % 7 === 0 ? "Sunday" : "Saturday") + " in the library. Don't look at me like that. Town is loud, the carrels are empty, and nobody is crying in carrel six yet.\"" },
  ],
  again: ["\"I travel, I foul, I keep my own score!\""],
});
TALK("shirin", "beach", {
  main: [
    (s) => PLAN("shirin", "gym")(s) ? "\"Beach day. I worked, and then I went down and got sunburned for exactly one hour, like a responsible adult.\"" : s.minutes >= 960 ? "\"Beach day. I'm going down for exactly one hour, like a responsible adult. I have been going down for exactly one hour since four.\"" : "\"Beach day. I'm working. I'll go down at four and get sunburned for exactly one hour, like a responsible adult.\"",
    (s) => PLAN("shirin", "gym")(s) ? "\"Somebody has to be at the tutor desk for the ones who panic on a Sunday. There's always one. Sometimes it's me.\"" : "\"Somebody has to be here for the ones who panic on a Sunday. There's always one. Sometimes it's me.\"",
    LEARN("shirin_x_sometimes_panics"),
  ],
  again: [(s) => s.minutes < 960 ? "\"Four o'clock. One hour. Then sunburn.\"" : !PLAN("shirin", "gym")(s) ? "\"I'm going! I'm going. One more card.\"" : "\"One hour of sunburn. Exactly one. Very responsible.\""],
});
TALK("shirin", "week2", {
  main: [
    "\"Week two. This is when people stop coming to class because nobody's checking yet. Somebody's checking. Attendance is forty points.\"",
    "\"Probability on Tuesdays with Dr. Blum. If you get lost, come to the desk before you get lost-er.\"",
    { choice: [
      { text: "\"What are you stuck on?\"", steps: [
        N("She blinks, as if you had handed her something she didn't order."),
        "\"Me? Nobody asks me that.\" A pause. \"A deck that asks all the right questions and loses to the wrong answers.\" Then brightly: \"Okay! Next!\"",
        NOTE("shirin", "Asked what she is stuck on, she said: a deck that asks the right questions and loses to the wrong answers."),
        LEARN("shirin_like_3", "shirin_x_stuck_deck"),
        AFF("shirin", 1, "You asked what SHE is stuck on."),
      ] },
      { text: "\"Who uses the desk most?\"", steps: [
        "\"First-years from the Commons, by a mile. Your row asks better questions than the Tower.\" A grin. \"Don't tell the Tower. They'd start asking, and they'd be insufferable about it.\"",
      ] },
      { text: "\"Must be rough, tutoring people who'll overtake you.\"", steps: [
        "\"Rough.\" She laughs; it doesn't quite land. \"Don't feel sorry for me, azizam. I have forty points of attendance to frighten people with.\"",
        LEARN("shirin_dislike_7"),
        AFF("shirin", -1, "You felt sorry for her."),
      ] },
      { text: "\"Forty points. Got it.\"", steps: ["\"Write it on your hand. People who write it on their hand pass.\""] },
    ] },
  ],
  again: ["\"Forty points! Attendance!\""],
});
TOD("shirin", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"]);

// ═══════════ IMARA ═══════════ (3. Jahr Game Design, Rare Hall, Schatzmeisterin des Councils; Quittungen)
SMALL5.imara = [
  SM(D2_, "\"New slips on the job board, Monday mornings. Read the whole slip. The pay is at the top, and the reason it's still there is at the bottom.\""),
  SM(EVN_, EVL((e) => "\"" + CAP(e.txt) + ", " + e.when + ". I've seen the budget for it.\" A small, satisfied tick in the ledger. \"Smaller than it looks. It'll look beautiful. That's Pilar.\"")),
  SM((s) => s.day <= 30, "\"Everybody's first month costs more than they planned. Show me your receipts and I'll show you which day it was.\" She considers. \"It's usually the Saturday.\""),
  SM((s) => s.day > 30, "\"You have a line in my ledger. It's tidy.\" A small nod, as one gives a neighbor's hedge. \"I look at it sometimes, after the theater's been in.\""),
  SM(AT_("pilar"), (s) => "\"Pilar's " + WHERE(s, "pilar") + ". If you want work, ask her. She hires, I pay. Same day.\""),
  SM(D2_, "\"Council sits Mondays and Thursdays at two. I read the budget out loud. Nobody listens. Everybody votes for it.\""),
];
MEET.imara = [
  N("A girl in a gold jacket with a ledger under her arm and a band of gold-threaded cloth in her hair, checking a figure under her breath."),
  { say: "imara", alias: "Girl with a ledger", text: "\"Imara Adeyemi. Council treasurer. If you take a campus job, I'm the one who pays you, and I'll want a receipt for everything except your smile.\"" },
  MET("imara", "Imara Adeyemi"),
  NOTE("imara", "Third-year treasurer of the student council. Pays out every campus job. Wants receipts."),
  LEARN("imara_1", "imara_3"),
];
TALK("imara", "post_placement", {
  main: [
    "\"First day of term, and every club wants its grant at once. I've paid three and refused five. The five had no receipts. They were all very sorry.\"",
    "\"Your placement reward isn't from the council, so don't thank me for it. But if you ever work a shift off the job board, that money is mine, and I pay it the same day.\"",
    LEARN("imara_2"),
    "\"The whole first year has come down Main Street this afternoon to spend a reward they got an hour ago. The Sleeve & Binder's had a very good Monday.\" A note in the ledger. \"Not my money. I still like to know where it went.\"",
    { choice: [
      { text: "\"What kind of jobs?\"", steps: [
        "\"Kitchen shifts at Mama's, sorting at the card shop, crew for events. About twenty SC a day. Sometimes more. Mostly not.\"",
        "\"The board's by the main gate. It opens tomorrow at eight. New slips go up on Monday mornings; today they forgot, because of you lot.\"",
        { choice: [
          { text: "\"Tomorrow at eight. I'll be there.\"", steps: ["\"Bring a pen. You sign twice.\""] },
          { text: "\"Twenty a day — call it a hundred a week, then.\"", steps: [
            "\"A hundred and five, if you work five days and Mama doesn't dock you for plates. Ninety-eight if she does.\" She doesn't look up. \"Don't call it anything. Count it.\"",
            LEARN("imara_dislike_1"),
          ] },
        ] },
        NOTE("imara", "Runs the money side of the job board by the main gate: kitchen shifts, card-shop sorting, event crew, about twenty SC a day."),
      ] },
      { text: "\"Why the same day?\"", steps: [
        "\"Because a job done today is owed today.\" She says it like a line she has said many times and still believes. \"Waiting for your money is a cost, and you didn't agree to pay it.\"",
        LEARN("imara_like_4"),
        AFF("imara", 1, "You asked her to explain, and listened."),
      ] },
      { text: "\"Couldn't you let one of the five off? Just this once?\"", steps: [
        "\"No.\" Pleasantly, at once. \"'Just this once' is how every ledger I have ever had to fix began. They'll come back with receipts. They always do.\"",
        LEARN("imara_dislike_2"),
        AFF("imara", -1, "You asked for 'just this once'."),
      ] },
      { text: "\"What do you study?\"", steps: [
        "\"Game Design. Resource systems.\" She taps the ledger as if it were a textbook. \"Most cards cost the wrong amount, you know. I'm here to fix that. Slowly. With a ledger.\"",
        LEARN("imara_6"),
        NOTE("imara", "Studies Game Design to build resource systems; thinks most cards cost the wrong amount."),
      ] },
    ] },
  ],
  again: ["\"Receipts!\" Warmly, over her shoulder."],
});
TALK("imara", "day2", {
  main: [
    "\"Did you hear me at orientation? Credits, fines, the job board. Twelve minutes. Three people took notes. I counted.\"",
    "\"New slips go up on Monday mornings. What's left from last term nobody wanted, and nobody wanted it for good reasons.\"",
    { choice: [
      { text: "\"How do I get paid?\"", steps: [
        "\"Do the work, then come to my table the same day. Sign there, and there. I count it into your hand. There is no other way, so please don't ask for one.\"",
        NOTE("imara", "Pays out on the day, in exact change, and makes you sign twice."),
        LEARN("imara_2"),
      ] },
      { text: "\"So a shift's worth about twenty, give or take?\"", steps: [
        "\"Not 'about'.\" She checks the figure aloud anyway. \"Ask me for the exact amount or don't ask me. 'Give or take' is where money goes to hide.\"",
        LEARN("imara_dislike_1"),
      ] },
      { text: "\"Twenty SC isn't much.\"", steps: [
        "\"No.\" She says it kindly, and doesn't argue. \"But it's the same twenty for a gray collar as for a white one. That part I'm proud of.\"",
        LEARN("imara_like_2"),
        AFF("imara", 1, "You were honest about money with her."),
      ] },
    ] },
  ],
  again: ["\"Sign there, and there.\""],
});
// Heimatort der Grundfassung (99-talk-route.js): das Job Board am Haupttor; spät abends die Lobby (eve_imara_day2 aus 99-talk-route.js)
STORY.talkHome.imara_day2 = ["job_board"];
TALK("imara", "classes", {
  main: [
    "\"Classes have started, so the clubs are back with the second drafts of their budgets. Better. Still wrong.\"",
    { when: (s) => KNOWS(s, "imara_6"), say: "imara", text: "\"The theater wants a new curtain, the swim squad wants a new clock, and nobody wants a new ledger.\" She turns a page. \"Most cards cost the wrong amount, too, but that's a different budget.\"" },
    { when: (s) => !KNOWS(s, "imara_6"), say: "imara", text: "\"The theater wants a new curtain, the swim squad wants a new clock, and nobody wants a new ledger.\" She turns a page. \"Most cards cost the wrong amount, you know. I'm studying Game Design to fix that. Slowly. With a ledger.\"" },
    NOTE("imara", "Studies Game Design to build resource systems; thinks most cards cost the wrong amount."),
    LEARN("imara_6"),
    { choice: [
      { text: "\"Which card costs the wrong amount?\"", steps: [
        "\"Treasure Chest. Everybody plays it, nobody counts what it costs them in tempo. I have a spreadsheet.\" She pauses. \"Dom has a better one. Don't tell him I said so.\"",
      ] },
      { text: "\"Show me the ledger?\"", steps: ["\"No.\" Pleasantly, immediately. \"You may see your own line. Nobody sees anybody else's. That's the whole trick.\"", LEARN("imara_5")] },
      { text: "\"Let them have the curtain. It's only one line.\"", steps: [
        N("The pen stops over the column."),
        "\"'Only one line.'\" She repeats it like a sum that won't come out. \"Every hole I have ever found started as only one line.\"",
        N("She goes on writing. She doesn't look up again."),
        LEARN("imara_dislike_4"),
        AFF("imara", -1, "Told me to let a line go."),
      ] },
    ] },
  ],
  again: ["\"Better. Still wrong.\" She's talking to the column, not to you."],
});
TALK("imara", "club_fair", {
  main: [
    { when: HERE("imara", "fair"), text: "Imara sits at a folding table between two stalls with a cash box, a ledger and a rubber stamp, like a customs post on a busy border." },
    { when: HERE("imara", "fair"), say: "imara", text: "\"Every stall here was paid for by somebody, and I'd like to know by whom. So far: the theater, the swim squad, and one megaphone, which is not a club.\"" },
    { when: (s) => !HERE("imara", "fair")(s), say: "imara", text: "\"The fair, in numbers: fourteen stalls, nine receipts, one megaphone confiscated, and a raffle nobody admits to. I'll find the raffle.\"" },
    { choice: [
      { text: "\"Any work going?\"", steps: [
        "\"Ask Pilar. She hires, I pay. If she likes you, you'll be on her list before you've finished asking.\"",
        NOTE("pilar", "Hires the paid crew for every event; Imara pays them."),
        LEARN("pilar_2", "pilar_6"),
      ] },
      { text: "Smile at her and ask whether first-years get a discount.", steps: [
        "\"That's a lovely smile.\" Deadpan, writing. \"It's worth nothing at this table. Neither is mine. That's why I keep it for later.\"",
        LEARN("imara_dislike_6"),
        AFF("imara", -1, "You aimed charm at the cash box."),
      ] },
      { text: "\"Who's winning, the clubs or you?\"", steps: ["\"The ledger.\" Deadpan, writing. \"The ledger always wins. I'm only its secretary.\"",
        { choice: [
          { text: "\"Does its secretary get paid?\"", steps: ["\"In receipts.\" The stamp comes down. \"I have a great many receipts.\""] },
          { text: "\"If somebody's short of money, could you point them at the paid jobs? You'd know who.\"", steps: [
            "\"I don't know who.\" A shade too fast. The pen keeps moving.",
            "\"And if I did, I wouldn't point. Pointing is how the whole Quad finds out.\"",
            LEARN("imara_dislike_7"),
          ] },
        ] },
      ] },
    ] },
  ],
  again: ["\"Receipts by five, please!\""],
});
TALK("imara", "town", {
  main: [
    { when: HERE("imara", "bank"), say: "imara", text: "\"Saturday bank run. The bank here opens three hours a week, and I'm always first in line. The teller and I have an understanding.\"" },
    { when: HERE("imara", "bank"), ...LEARN("imara_x_bank_run") },
    { when: (s) => !HERE("imara", "bank")(s), say: "imara", text: "\"Weekend shifts are on the board: Mama's kitchen on Sunday, and sorting at the card shop if Dex likes your face. He likes almost nobody's face.\"" },
    "\"Your first month is always tighter than you think. The laundromat costs more than the soap. Count it before you go, not after.\"",
  ],
  again: ["\"Count it before you go.\""],
});
TALK("imara", "beach", {
  main: [
    "\"Sunday, and I'm at the job board because nobody else will be. Mama wants a kitchen hand tomorrow at six. Tell your bungalow.\"",
    (s) => s.day === 7 && s.minutes < 840 ? "\"Yes, I know it's beach day. I'll go down. Twenty minutes. I'll count the umbrellas and come back.\""
      : "\"Yes, I know it's beach day. I've been. Twenty minutes. I counted the umbrellas and came back.\"",
  ],
  again: ["\"Six o'clock. Kitchen. Tell your bungalow.\""],
});
TALK("imara", "week2", {
  main: [
    "\"Monday slips are up. Kitchen, sorting, and crew for the stream on Tuesday night. Pilar's list, my pay.\"",
    { when: (s) => s.day <= 9 && !!s.flags["met_teobalt"], say: "imara", text: "\"There's a cake in the council chamber on Tuesday at four, for your Teobalt. I've budgeted it. It's a small cake, and it is fully accounted for.\"" },
    { when: (s) => s.day <= 9 && !!s.flags["met_teobalt"], ...LEARN("teobalt_x_birthday") },
    { choice: [
      { text: "\"Only a small cake? Let me chip in for a bigger one.\"", when: (s) => s.day <= 9 && !!s.flags["met_teobalt"], steps: [
        "\"That's kind.\" The pen stops. \"It would also be a line I can't enter anywhere, with your name on it, and his.\"",
        "\"The cake is the right size. It's been the right size since August.\"",
        N("She turns the page on the subject, quite gently, and doesn't turn it back."),
      ] },
      { text: "\"Do you ever stop counting?\"", steps: [
        "\"When somebody makes me.\"",
        LEARN("imara_like_7"),
        N("The gap between her front teeth shows; it's the first proper laugh you've had from her."),
        AFF("imara", 1, "You tried to make her stop counting."),
      ] },
      { text: "\"I'll look at the slips.\"", steps: ["\"Look today. The good ones go by noon, and the bad ones are always Chuck.\""] },
    ] },
  ],
  again: ["\"Receipts!\""],
});
TOD("imara", ["post_placement", "day2", "classes", "club_fair", "town", "beach", "week2"]);

// ═══════════ THANDI ═══════════ (4. Jahr Game Design, Junior Warden des Spectral Tower; das grüne Sign-Out-Buch für Georgie)
SMALL5.thandi = [
  SM(AT_("georgie"), (s) => "\"She's " + WHERE(s, "georgie") + ".\" The book stays closed; she doesn't need it. \"If she's out, she's signed for. I've the time she'll be back.\""),
  SM(AT_("branden"), (s) => "\"The ten-year-old is " + WHERE(s, "branden") + ". I know where he is approximately always. Approximately is the hard part.\""),
  SM(EVN_, EVL((e) => "\"" + CAP(e.txt) + ", " + e.when + ". " + CAP(e.det) + ".\" A pen comes out. \"" + (e.when === "right now" && e.d === 3 ? "Both of mine are signed out for it. I'll want them back on time." : "Two of mine will ask to go. I'll want to know when they'll be back.") + "\"")),
  SM((s) => KNOWS(s, "thandi_5"), "\"Choir: Saturday afternoon, three o'clock, the Little Theater. We still need a baritone. We will always need a baritone.\""),
  SM((s) => s.minutes >= 1320, "\"Everyone under eighteen is in the Tower and in bed. I've checked twice.\" A calm, closed-mouth smile. \"That's my good feeling for the week.\""),
  SM(null, "\"Back by when?\" She says it out of habit, then hears herself. \"Not you. You're Commons. I can't help it.\""),
];
MEET.thandi = [
  N("A tall girl with a razor-cut part in very short hair, holding a green sign-out book against her chest like a hymnal."),
  { say: "thandi", alias: "Tall girl with a sign-out book", text: "\"Thandi Mokoena. Junior warden, Spectral Tower. I sign two of ours in and out. A fourteen-year-old who is in bed before I ask, and a ten-year-old who is somewhere he shouldn't be before I've finished asking.\" A late, deadpan beat. \"Take either of them anywhere, you sign here first and tell me when they'll be back.\"" },
  MET("thandi", "Thandi Mokoena"),
  NOTE("thandi", "Spectral Tower's junior warden. Keeps the sign-out book for the two under-age residents: a fourteen-year-old who is no trouble at all and a ten-year-old who is nothing but."),
  LEARN("thandi_1"),
];
TALK("thandi", "post_placement", {
  main: [
    "\"One fourteen-year-old, three placement games, three wins, and she apologized after every one of them. I've written that down. Not the wins. The apologies.\"",
    LEARN("georgie_x_placement", "georgie_habit", "thandi_habit"),
    "\"And one ten-year-old, two and one, who has told me so seven times since four o'clock and intends to tell me an eighth at supper.\" A late, deadpan beat. \"I have written that down as well.\"",
    LEARN("branden_x_placement"),
    "\"You're Commons. You've no business with my book unless you're taking one of them somewhere. Are you?\"",
    TELL("thandi", "rowan_x_commons"),
    { choice: [
      { text: "\"No.\"", steps: ["\"Good. Then we can just talk.\" A calm, closed-mouth smile. \"It makes a change.\""] },
      { text: "\"Maybe someday.\"", steps: [
        "\"Then someday you sign, and you tell me when you'll have them back.\" She taps the book. \"'Back by when?' is the whole of my job.\"",
      ] },
    ] },
    { choice: [
      { text: "\"What's the book for, exactly?\"", steps: [
        "\"Anyone under eighteen leaves this Tower with a name, a place and a time in here. Both of them. Every time.\"",
        "\"The fourteen-year-old is in bed by eight; the ten-year-old is indoors by seven. They both made a face about it this afternoon, the same face, which is how I know it's fair.\"",
        LEARN("georgie_x_bedtime"),
        NOTE("thandi", "Signs Georgie and Branden out of the Tower: a name, a place, a time. Georgie in bed by eight, Branden indoors by seven."),
      ] },
      { text: "Lean over and read the open page of the green book.", steps: [
        N("You tilt your head to see the page. She closes the book on one finger before you have read a single line."),
        "\"Eyes on me, not the book.\" Low and even. \"There are children's names in there. They didn't sign up to be read.\"",
        LEARN("thandi_dislike_6"),
        AFF("thandi", -2, "You read the book over her shoulder."),
      ] },
      { text: "\"What do you study?\"", steps: [
        "\"Game Design, fourth year. My thesis is a game where nobody is eliminated.\" She seems to expect the frown, and gets yours. \"My professors call that a lack of tension. I call it a thesis.\"",
        LEARN("thandi_3"),
        NOTE("thandi", "Her thesis is a card format in which nobody is eliminated; her professors keep marking down its 'tension'."),
      ] },
    ] },
  ],
  again: ["\"Back by when?\" She asks it of the door, not of you."],
});
TALK("thandi", "day2", {
  main: [
    "\"She's on the board. One hundred and seventh, because the placements went in order and she was first. Somebody on the lawn called that showing off.\" A pause. \"I'd like his name.\"",
    LEARN("georgie_x_placement", "thandi_x_guards_georgie"),
    // Orientation (9 bis etwa 15 Uhr): vorher die Ankündigung, danach der Rückblick
    { when: (s) => s.day > 2 || s.minutes >= 900, say: "thandi", text: "\"Orientation ran long. The ten-year-old asked the Chancellor a question in front of the whole first year. It was a good question. I've written it down.\"" },
    { when: (s) => s.day === 2 && s.minutes < 900, say: "thandi", text: "\"Orientation at nine. Both of mine are going. The ten-year-old has prepared a question for the Chancellor, and I've asked him not to ask it.\"" },
    // Thesis: am Tag 1 schon erzählt, wenn Rowan „What do you study?“ gefragt hat (KNOWS thandi_3); sonst wie früher hier
    { when: (s) => !KNOWS(s, "thandi_3"), say: "thandi", text: "\"My thesis is a game where nobody is eliminated. My professors call that a lack of tension. I call it a thesis.\"" },
    NOTE("thandi", "Her thesis is a card format in which nobody is eliminated; her professors keep marking down its 'tension'."),
    LEARN("thandi_3"),
    { choice: [
      { text: "\"How does anyone win, in your game where nobody loses?\"", steps: ["\"By passing five tests. Nobody has to lose for you to pass one.\" She lines the page up with the edge of the desk. \"Yes, it's very dull to lose to. I've been told.\"", LEARN("thandi_deck"),
        { choice: [
          { text: "\"Five tests. Which is the hardest?\"", steps: ["\"The fourth. Patience.\" She waits. She goes on waiting. \"That was the fourth. Everybody fails the fourth.\""] },
          { text: "\"Dull's all right. Not every game has to be exciting.\"", steps: [
            "\"I said I'd been told.\" Evenly. \"I didn't say I agreed.\"",
            N("She makes a small note in the margin of the thesis, and doesn't read it out."),
          ] },
        ] },
      ] },
      { text: "\"A game nobody has to lose sounds kind.\"", steps: [
        "\"Kind isn't the word they use.\" She seems pleased all the same. \"Write it down. I'll quote you at my review.\"",
        AFF("thandi", 1, "You liked the idea of a game nobody has to lose."),
      ] },
      { text: "\"Games need a winner, though. Otherwise what's the point?\"", steps: [
        "\"The point is that everybody walks home.\" Low and even. \"Winner-takes-all is a design for people who expect to be the winner.\"",
        LEARN("thandi_dislike_7"),
        AFF("thandi", -1, "You defended winner-takes-all."),
      ] },
      { text: "\"What did he ask?\"", when: (s) => s.day > 2 || s.minutes >= 900, steps: ["\"Whether the volcano counts as school property.\" A late, deadpan beat. \"The Chancellor said he'd have to check. Nobody has ever seen the Chancellor check.\""] },
      { text: "\"What's his question?\"", when: (s) => s.day === 2 && s.minutes < 900, steps: ["\"Whether the volcano counts as school property.\" A late, deadpan beat. \"I've told him the Chancellor would have to check. Nobody has ever seen the Chancellor check.\""] },
    ] },
  ],
  again: ["\"Write it down.\""],
});
// Ortsfassung (99-talk-route.js): die Grundfassung oben spielt am Warden-Tisch in der Spectral-Lobby (morgens und abends); nachmittags im Design Lab
STORY.talkHome.thandi_day2 = ["spectral_lobby"];
TALK("thandi", "day2@design_lab", {
  main: [
    N("Thandi is at a drafting table in the Design Lab, a spread of hand-lettered prototype cards in front of her and the green book open beside them, as if either might need her at any moment."),
    (s) => s.minutes < 840 ? "\"Both of mine are on the Tower tour until two. I've signed them out to Sebastian. He signed in pencil. We'll be discussing that.\""
      : "\"Tours are over. The fourteen-year-old is back in the Tower with a book. The ten-year-old is 'nearby'. Nearby is not a place. I've written it down anyway.\"",
    "\"Meanwhile, this.\" She squares the prototype cards with one hand. \"Two years in, and it still won't do what I tell it. I'm told that's design.\"",
    { choice: [
      { text: "\"I can keep an eye on the book for you, if you want to work.\"", steps: [
        N("She closes the green book on one finger, gently, and leaves the finger there."),
        "\"Kind. No.\" Low and even. \"The book doesn't leave my hand. Not because of you. Because of the book.\"",
      ] },
      { text: "\"Can I try a hand?\"", steps: [
        "\"Sit.\" She deals you five cards without hesitating, which says more than she does. \"Nobody's ever asked on the first day. Play. I'll take notes and not explain anything.\"",
        N("You play a few turns with no real idea what you're doing. She writes something down after every one of them."),
        "\"Good. You did the wrong thing in an interesting order.\" From her, it sounds like praise.",
        AFF("thandi", 2, "Asked to play her prototype."),
        { time: 15 },
      ] },
      { text: "\"How long have you been working on it?\"", steps: [
        "\"Since second year. It's had four names and one idea.\" She turns one card face down, as if to spare it. \"The idea was fine. The names were the problem.\"",
      ] },
    ] },
  ],
  again: ["\"Back by when?\" She says it to the prototype."],
});
TALK("thandi", "classes", {
  main: [
    "\"First classes. She has hers, I have my thesis, and at eight o'clock we both have a bedtime. Only hers is enforced.\"",
    LEARN("georgie_x_bedtime"),
    "\"Netball on weekends, staff and students. Goal defense. I am not a gracious loser, and I've stopped apologizing for it.\"",
    NOTE("thandi", "Plays goal defense for the staff-and-student netball side, and is a furious loser."),
    LEARN("thandi_4", "thandi_dislike_5"),
    (s) => s.day === 3 ? "\"Club Fair this afternoon on the Quad. I'll be at the choir's table with the book under my arm. Both of mine are allowed to go, if they stay where I can see the fountain.\"" : "\"Your Commons has its bonfire tonight. The ten-year-old may stay till half past eight. The fourteen-year-old has asked, and I've said what I'll say tonight.\"",
  ],
  again: ["\"Back by nine means the pen is in your hand at nine.\""],
});
TALK("thandi", "club_fair", {
  main: [
    { when: HERE("thandi", "fair"), text: "Thandi stands behind a table with a hand-lettered sign, CHOIR · SATURDAYS · LITTLE THEATER, the green book tucked under her arm even here." },
    { when: HERE("thandi", "fair"), say: "thandi", text: "\"The choir needs a baritone. You look like a man nobody has asked. I'm asking.\"" },
    { when: HERE("thandi", "fair"), ...NOTE("thandi", "Leads the small choir that rehearses in the Little Theater on Saturday afternoons.") },
    { when: HERE("thandi", "fair"), ...LEARN("thandi_5") },
    { when: HERE("thandi", "fair"), choice: [
      { text: "\"Sign me up.\"", steps: [
        "\"Saturday, three o'clock, the Little Theater. Bring water and no excuses.\" She writes your name in a hand as straight as a ruler.",
        { choice: [
          { text: "\"Water and no excuses. Got it.\"", steps: ["\"Good.\" She underlines your name. Once."] },
          { text: "\"Is five past all right, if the cart's late?\"", steps: [
            "\"Three o'clock is three o'clock.\" Pleasantly, and without moving an inch. \"The cart is never late. People are.\"",
            LEARN("thandi_dislike_1"),
            AFF("thandi", -1, "Asked for five past."),
          ] },
        ] },
        { flag: "g5_thandi_choir" },
        AFF("thandi", 1, "You signed up for her choir."),
      ] },
      { text: "\"I can't sing.\"", steps: ["\"Neither can half the altos. We sing anyway. It's the only rule.\""] },
      { text: "\"Choir? I thought you'd be too busy being the Tower's matron.\"", steps: [
        "\"Warden.\" The joke arrives late, and this time it isn't one. \"Matrons fold towels. I sign children out of buildings and back into them.\"",
        LEARN("thandi_dislike_4"),
        AFF("thandi", -1, "You called her matron."),
      ] },
      { text: "\"I'll think about it.\"", steps: ["\"Write it down. That's how thinking turns into Saturday.\""] },
    ] },
    { when: (s) => !HERE("thandi", "fair")(s), say: "thandi", text: "\"Two new altos from the fair, and a tenor who thinks he's a baritone. A good afternoon.\"" },
    { when: (s) => !HERE("thandi", "fair")(s), choice: [
      { text: "\"Two altos and a tenor. That's a good haul.\"", steps: ["\"It is.\" A late, pleased beat. \"Write it down.\""] },
      { text: "\"You've got so much on. I could mind the green book for you on Saturdays, if it helps.\"", steps: [
        "\"No.\" Not unkind; immediate. \"The book has one hand in it. That's what makes it a book.\"",
        N("She moves it, very slightly, closer to her elbow."),
      ] },
    ] },
    { when: (s) => !HERE("thandi", "fair")(s), say: "thandi", text: "\"Choir's on Saturday afternoons in the Little Theater, if anyone in your bungalow has a voice and no plans.\"" },
    { when: (s) => !HERE("thandi", "fair")(s), ...LEARN("thandi_5") },
  ],
  again: ["\"Saturday. Three o'clock.\""],
});
TALK("thandi", "bonfire", {
  main: [
    { when: H(17, 24), say: "thandi", text: "\"Your Commons has its fire tonight. She asked to go. Fourteen, and it runs past ten. She's upstairs with a book about dragons and a cup of cocoa, and she is not pleased with me.\"" },
    { when: H(17, 24), ...LEARN("georgie_like_7", "thandi_x_guards_georgie") },
    { when: H(17, 24), say: "thandi", text: "\"Next year. Or with a signature and back by nine. Nobody asked to sign.\"" },
    { when: H(17, 24), choice: [
      { text: "\"I'd have signed her out.\"", steps: [
        "\"Would you.\" She studies you over the book. \"Then ask before, next time. Not after.\"",
        NOTE("thandi", "Likes being asked before, not forgiven after."),
        LEARN("thandi_like_2"),
      ] },
      { text: "\"Shame. She'd have beaten the whole Commons by the fire.\"", steps: [
        "\"She would.\" Evenly. \"And they'd have cheered, and passed her round like a cup.\" A pause. \"That's why she didn't come.\"",
        LEARN("thandi_dislike_3"),
        AFF("thandi", -1, "You wanted to show Georgie off."),
      ] },
      { text: "\"Dragons and cocoa sounds all right.\"", steps: ["\"It does, doesn't it.\" Softer. \"I'll tell her a first-year said so. She'll pretend not to care.\""] },
    ] },
    { when: (s) => s.minutes < 1020, say: "thandi", text: "\"Town Saturday. The lodge, nine till noon, with the book. Anybody taking her down to Main Street signs first.\"" },
    { when: (s) => s.minutes < 1020, choice: [
      { text: "\"Nine till noon. I'll pass it on.\"", steps: ["\"Thank you.\""] },
      { text: "\"Couldn't she just come down with us? We'd keep an eye on her.\"", steps: [
        "\"With a signature, she can.\" The pen taps the book once. \"'We'd keep an eye on her' isn't one.\"",
        LEARN("thandi_dislike_2"),
        AFF("thandi", -1, "Offered an eye instead of a signature."),
      ] },
    ] },
  ],
  again: ["\"Back by when?\""],
});
TALK("thandi", "town", {
  main: [
    { when: HERE("thandi", "gate"), text: "Thandi has set up at the lodge by the main gate with the green book open on a folding lectern and her pocket watch beside it." },
    { when: HERE("thandi", "gate"), ...LEARN("thandi_2") },
    { when: HERE("thandi", "gate"), say: "thandi", text: "\"Carts on the hour. Two signatures this morning, both for back by four. I believe one of them.\"" },
    { when: HERE("thandi", "choir"), say: "thandi", text: "\"Choir. Altos to the left, whoever-you-are to the right. You may sit at the back and listen if you don't sing. You may sing if you don't listen; that's most tenors.\"" },
    { when: HERE("thandi", "choir"), ...LEARN("thandi_5") },
    { when: AND(HERE("thandi", "choir"), (s) => !!s.flags["g5_thandi_choir"]), choice: [
      { text: "Sing.", steps: [
        { time: 60 },
        N("You stand at the end of a row of eight and get most of it wrong. Thandi takes the alto line under all of you like a floor, and by the last run-through the room sounds like one thing."),
        AFF("thandi", 1, "You came to choir as you said you would."),
      ] },
      { text: "Listen from the back.", steps: [N("You sit at the back. It's surprisingly good, and Thandi, who conducts with one hand and holds the book with the other, looks at you exactly once, approving.")] },
    ] },
    { when: (s) => !HERE("thandi", "gate")(s) && !HERE("thandi", "choir")(s), say: "thandi", text: "\"Everyone back from town who said they'd be back. I've checked twice. It's a good feeling, and I'm allowed one a week.\"" },
  ],
  again: ["\"Back by when?\""],
});
TALK("thandi", "beach", {
  main: [
    { when: HERE("thandi", "beach"), text: "Thandi sits in the shade of an umbrella with the green book on her knees and a battered detective paperback open on top of it, one eye on the towel tables." },
    { when: HERE("thandi", "beach"), say: "thandi", text: "\"Signed out at half past one, beach, back by six. I'm not supervising. I'm reading. I happen to be able to see the volleyball from here.\"" },
    { when: HERE("thandi", "beach"), choice: [
      { text: "\"Good book?\"", steps: [
        "\"Terrible. I've read it twice. Don't tell me who did it.\"",
        NOTE("thandi", "Reads dreadful detective paperbacks, twice, and asks not to be told who did it."),
        LEARN("thandi_6", "thandi_like_5"),
        AFF("thandi", 1, "You asked about her terrible book."),
      ] },
      { text: "\"Let them stay till six-thirty. Five more minutes won't hurt.\"", steps: [
        "\"Five more minutes.\" She turns a page without reading it. \"Every empty line I've ever had in this book started with five more minutes. Back by six.\"",
        LEARN("thandi_dislike_1"),
        AFF("thandi", -1, "You asked for five more minutes."),
      ] },
      { text: "\"Want me to keep an eye out?\"", steps: ["\"That's kind. No.\" She turns a page without looking at it. \"I keep the eye. You go and swim.\""] },
    ] },
    { when: (s) => !HERE("thandi", "beach")(s), say: "thandi", text: "\"Back from the beach, signed in at five fifty-two. Sunburned on one shoulder only. I've written that down too.\"" },
    { when: (s) => !HERE("thandi", "beach")(s), ...LEARN("thandi_2") },
  ],
  again: ["\"Don't tell me who did it.\""],
});
TALK("thandi", "week2", {
  main: [
    "\"A week, and nothing in the book I'd want to show the Chancellor. Write that down. It won't last.\"",
    { choice: [
      { text: "\"Who looks after you?\"", steps: [
        N("She looks at you for rather a long time."),
        "\"That isn't on the form.\" Then, more gently: \"Somebody on the infirmary rota asks whether I've eaten. That will do.\"",
        { choice: [
          { text: "\"Then I'll ask too. Have you eaten?\"", steps: ["\"Twice today.\" The smile arrives late. \"Write it down.\""] },
          { text: "\"You must be counting the days till she's old enough not to need signing out.\"", steps: [
            "\"Three years, three weeks.\" She doesn't need to check. \"I'm not counting them down.\"",
            N("The pen goes back to the book, and the book goes back to being the only thing she looks at."),
          ] },
        ] },
        LEARN("thandi_like_7", "thandi_x_infirmary_rota"),
        AFF("thandi", 1, "You noticed she is still on duty."),
      ] },
      { text: "\"Anything coming up I should know about?\"", steps: [
        (s) => s.day <= 9 ? "\"Judge Circle on Monday at seven, the Top Deck premiere on Tuesday. She'll want to watch the premiere; it runs past eight. I'll say no.\" The pen does not move. \"Write that down.\"" : "\"The Founder's Story Hour starts on the fifteenth, Monday afternoons in his workshop. She'll want to go. It ends before eight. I'll say yes.\"",
      ] },
      { text: "\"It'll last.\"", steps: ["\"That's what everybody says in week two.\" The smile arrives late, as her jokes do. \"I'd like you to be right.\""] },
    ] },
  ],
  again: ["\"Back by when?\""],
});
TOD("thandi", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"], [
  "\"I'm told there was a game at your fire last night. Candles. Late.\" The pen does not move. \"She wasn't there. She had a letter about it, very properly written, and she's kept it on her shelf.\"",
  LEARN("georgie_x_fiona_letter"),
  "\"Whoever wrote it did it right. Write that down for them.\"",
]);

// ═══════════ PILAR ═══════════ (2. Jahr, Rare Hall, Events & Presse des Councils; Klemmbrett, Sticker, „Trust me, it will be beautiful.“)
SMALL5.pilar = [
  SM(EVN_, EVL((e) => "\"" + CAP(e.txt) + " " + e.when + "! " + CAP(e.det) + ".\" She taps the clipboard. \"Trust me, it will be beautiful.\"")),
  SM(D2_, "\"Petitions at noon, every weekday, in the council chamber. In ink, please. Pencil petitions make the president sad, and she doesn't show it, which is worse.\""),
  SM((s) => s.day >= 8, "\"The Minute goes up on Mondays by the board. Read the bottom line. Nobody reads the bottom line.\""),
  SM(D2_, "\"I need crew for the stream on Tuesdays and Fridays. Cables, doors, coffee. It pays; Imara pays, same day. Think about it. Don't think too long.\""),
  SM((s) => s.day >= 4 && s.day <= 14, "\"The club sheets closed at five on Wednesday. If you missed one, ask the club. Most of them will pretend the sheet's still open. Trust me.\""),
  SM((s) => s.day >= 3 && s.day < 12, "\"Six people have asked me today where the Battle Team signs people up.\" Bright, unshakable. \"I've started telling them it's a surprise. It is! For everybody! Me too!\""),
  SM(TRYON, (s) => "\"This week's bulletin, in bold: Battle Team open tryouts, " + TRYWHEN(s) + ", Great Arena, sign-in at two.\" She taps the clipboard. \"One seat, and everybody may try for it. Trust me, it will be beautiful.\""),
];
MEET.pilar = [
  N("A petite girl with a high ponytail tied with a red ribbon is talking with her hands and her clipboard at once."),
  { say: "pilar", alias: "Girl with a red-ribboned ponytail", text: "\"You! Tall, quiet, gray collar. Perfect. Pilar Estévez, council events and press. I'll need you on a door one of these nights. It pays, and you get to hear me shout.\"" },
  MET("pilar", "Pilar Estévez"),
  NOTE("pilar", "Second-year council secretary for events and press. Runs every festival and stall; writes the weekly bulletin."),
  LEARN("pilar_1", "pilar_2"),
];
TALK("pilar", "post_placement", {
  main: [
    "\"Wildcard! Three games in the domes and still standing. Perfect, I need standing people.\"",
    "\"Tonight, the Commons supper: not mine, Mama's. Tomorrow, orientation at nine: mine. Wednesday, the Club Fair on the Quad: very mine. Stalls round the fountain, demonstrations on the steps at half past three, sheets close at five. Trust me, it will be beautiful.\"",
    LEARN("pilar_habit"),
    "\"Thirty-eight placements, three rounds, two domes, and the only thing that broke was a chair in Dome 1. I've already put it in the bulletin as 'a lively afternoon'.\"",
    LEARN("pilar_3"),
    { choice: [
      { text: "\"What is it like right now?\"", steps: ["\"On fire.\" Brightly. \"Metaphorically. Mostly.\"", "\"The president wants the orientation speech shorter. I wrote it. She'll cut the four cheerful words, and then it'll be shorter.\"", LEARN("pilar_x_writes_speeches")] },
      { text: "\"Need a hand?\"", steps: [
        "\"Always! Find me on Wednesday. I'll have forgotten I said yes, and then I'll remember, and then you're hired.\"",
        "\"It pays. Imara pays it. Same day. Ask her for a receipt and she'll love you forever.\"",
        AFF("pilar", 1, "You volunteered without being asked."),
      ] },
      { text: "\"You're the press office, right?\"", steps: [
        "\"Events.\" The smile stays exactly where it is, which is how you can tell. \"The press office is a cupboard with Bex in it.\"",
        LEARN("pilar_dislike_3"),
        AFF("pilar", -1, "You called her the press office."),
      ] },
      { text: "\"Is the Battle Team at the fair?\"", when: NOINV, steps: [
        "\"No.\" The smile doesn't move. \"They never have a stall. Invitation only. Every year forty red jackets walk round the fountain twice looking for it, and every year I put it in the bulletin anyway: 'The Battle Team does not take sign-ups.'\"",
        "\"If you want to see them, go and sit in the Arena when they practice. Trust me, it's beautiful, and nobody has to carry a table.\"",
        LEARN("lilia_x_invite_only"),
      ] },
    ] },
  ],
  again: ["\"Wednesday! Fountain! Beautiful!\""],
});
TALK("pilar", "day2", {
  main: [
    { when: HERE("pilar", "poster"), text: "Pilar is pinning a poster to a board by the fountain with three thumbtacks, a fourth held in her teeth." },
    { when: HERE("pilar", "poster"), say: "pilar", text: "\"CLUB FAIR, TOMORROW, TWO-THIRTY. Is it straight? Don't tell me. It's straight.\"" },
    "\"Orientation went beautifully. The president spoke for nine minutes. I wrote all nine. She changed four words.\"",
    LEARN("pilar_x_writes_speeches"),
    { choice: [
      { text: "\"I'll try to make the fair, if nothing else comes up.\"", steps: [
        "\"If nothing else comes up!\" Bright, instantly. \"Wonderful. I'll put you down as a maybe. I have a lot of maybes.\"",
        N("The pencil hovers over a box on the clipboard and doesn't tick it. Somewhere behind the smile, a room is being counted and coming up short."),
        AFF("pilar", -1, "Promised me a maybe."),
      ] },
      { text: "\"Which four?\"", steps: [
        "\"'Exciting', 'vibrant', 'together' and 'fun'.\" A tired flicker under the smile, there and gone. \"She replaced them all with 'available'.\"",
        NOTE("pilar", "Writes the council's speeches and notices; the president edits out the cheerful words."),
      ] },
      { text: "\"The poster's crooked.\"", when: HERE("pilar", "poster"), steps: [
        N("She looks. It is. The smile does not move a millimeter."),
        "\"Thank you so much.\"",
      ] },
      { text: "\"Sounds like a lot of work.\"", steps: ["\"It is.\" Off the clipboard for half a second. \"Nobody says that. Thank you.\" Back on. \"Fair! Tomorrow!\"", LEARN("pilar_like_8")] },
    ] },
  ],
  again: ["\"Tomorrow! Two-thirty! Bring friends!\""],
});
// Ortsfassung (99-talk-route.js): die Grundfassung oben spielt nachmittags am Plakat beim Brunnen auf dem Quad; mittags (Petitionen) in der Ratskammer
// (spät abends die Lobby: eve_pilar_day2 aus 99-talk-route.js)
STORY.talkHome.pilar_day2 = ["quad"];
TALK("pilar", "day2@council_room", {
  main: [
    N("In the council chamber, under the red roof, Pilar sits sideways in one of the horseshoe of chairs with a pen in her teeth and a stack of blank petition forms squared on her clipboard."),
    "\"Petitions at noon, every weekday! Today is a weekday. Tour or no tour.\" Bright. \"I left my lot with a very responsible first-year and the spare clipboard. Thirteen minutes. Then I'm a tour again.\"",
    "\"Nobody's come. Nobody ever comes on orientation day. But if somebody did, and the door was shut, it would be in the bulletin for a year.\"",
    { choice: [
      { text: "\"What do people petition for?\"", steps: [
        "\"Hot water after ten in the Rare Hall showers. A vending machine by the Domes. A dog.\" She ticks them off on her fingers. \"Twice, a dog. The president said 'noted'. That means no, beautifully.\"",
      ] },
      { text: "Sit down across the horseshoe from her, like a petitioner.", steps: [
        N("You take a chair. She sits up straight at once, uncaps the pen and holds it over a form."),
        "\"Name, dorm, petition. In ink.\" A beat, and for a second the smile is entirely real. \"Oh, I like this. Somebody came. I'm putting it in the bulletin: 'well attended'.\"",
        AFF("pilar", 2, "Played petitioner in the empty council chamber."),
      ] },
      { text: "\"Shouldn't you be with your tour?\"", steps: [
        N("The smile does not move a millimeter."),
        "\"Thank you so much.\" She checks her watch anyway, which she clearly did not need to do.",
        AFF("pilar", -1, "Reminded me about my tour."),
      ] },
    ] },
  ],
  again: ["\"Seven minutes! Then I'm a tour again!\""],
});
TALK("pilar", "classes", {
  main: [
    { when: AND(DAY(3), H(13.5, 14.5)), say: "pilar", text: (s) => "\"An hour to go. Fourteen stalls, three missing tables, and a first-year who isn't even on the council yet holding my clipboard. He's already found two of them." + (s.flags["met_teobalt"] ? " Teobalt. I love him." : " I love him.") + "\"" },
    { when: AND(DAY(3), H(13.5, 14.5), MET_("teobalt")), ...LEARN("teobalt_x_ran_club_fair") },
    { when: (s) => !(s.day === 3 && s.minutes >= 810), say: "pilar", text: (s) => s.day === 3 ? "\"Club Fair this afternoon! If you can carry a table, you can carry two. Don't tell your back I said that.\"" : "\"Tonight's your Commons bonfire! It isn't mine, it's Mama Odalys's, but it's in my bulletin, so it's a little bit mine.\"" },
    "\"Petitions at noon, every weekday. Write it down, sign it, and I promise somebody reads it. Usually me. Sometimes twice.\"",
  ],
  again: ["\"Noon! Petitions! In ink, please!\""],
});
TALK("pilar", "club_fair", {
  main: [
    { when: FAIR, say: "pilar", text: "\"Isn't it beautiful? Don't look at the megaphone. I'm handling the megaphone.\"" },
    { when: FAIR, ...LEARN("pilar_dislike_4") },
    { when: FAIR, say: "pilar", text: "\"Two clubs, not three, and sign the sheets by five or you don't exist until next year.\"" },
    { when: (s) => !FAIR(s), say: "pilar", text: "\"Fourteen stalls, zero injuries, one megaphone in a drawer. That's a sticker.\" She shows you the clipboard: a new gold star among dozens of others." },
    { when: (s) => !FAIR(s), ...NOTE("pilar", "Puts a sticker on her clipboard for every event she runs without a disaster.") },
    { when: (s) => !FAIR(s), ...LEARN("pilar_4") },
    { choice: [
      { text: "\"Did it all come in under budget?\"", steps: [
        "\"Budgets are for Mondays!\" Bright, and just loud enough for the nearest people to hear that the answer is no question at all.",
        N("Her smile doesn't move. The clipboard does: it comes up flat against her chest."),
        "\"Ask me on Monday. Ask Imara never.\"",
        AFF("pilar", -1, "Asked about the budget in public."),
      ] },
      { text: "\"What's the best club, really?\"", steps: [
        "\"Officially, all of them.\" Then, lower, off the clipboard: \"The Judge Circle. Nobody joins it and everybody needs it. Don't quote me.\"",
        LEARN("pilar_like_6", "pilar_x_judge_circle"),
        AFF("pilar", 1, "You asked what she really thinks."),
      ] },
      { text: "\"Nice work.\"", steps: ["\"The work, or the smile?\" She waits. \"People always mean the smile.\"", LEARN("pilar_like_3")] },
    ] },
  ],
  again: ["\"Beautiful! Next!\""],
});
TALK("pilar", "bonfire", {
  main: [
    { when: HERE("pilar", "fire"), text: "Pilar is at the top of the path with her clipboard, counting heads under her breath." },
    { when: HERE("pilar", "fire"), say: "pilar", text: "\"Eighty-one. Eighty-two. You. Eighty-three. For the bulletin: 'A record turnout.' It's always a record turnout. That's how bulletins work.\"" },
    { when: HERE("pilar", "fire"), ...LEARN("pilar_3") },
    { when: HERE("pilar", "fire"), say: "pilar", text: "\"No, I'm not staying. I don't stay at other people's events. I count them.\"" },
    { when: HERE("pilar", "fire"), choice: [
      { text: "\"Stay for one song.\"", steps: [
        N("She looks at the fire, then at the clipboard, then at the fire."),
        "\"One.\"",
        N("She stays for three, and on the last one she dances a few steps on the sand when she thinks nobody is looking."),
        LEARN("pilar_like_7"),
        { flag: "g5_pilar_stayed" },
        AFF("pilar", 1, "You got her to stay when the counting was done."),
      ] },
      { text: "\"Bit of a thin turnout, isn't it?\"", steps: [
        "\"Eighty-three.\" Brightly; a little too brightly. \"It's a beach, not a hall. Beaches always look emptier than they are.\" She counts the far side again, just to be sure.",
        LEARN("pilar_dislike_2"),
        AFF("pilar", -1, "You called the fire empty."),
      ] },
      { text: "\"Count me twice.\"", steps: ["\"Eighty-four.\" Without missing a beat. \"I'll put it down as enthusiasm.\""] },
    ] },
    { when: (s) => !HERE("pilar", "fire")(s), say: "pilar", text: "\"I counted your bonfire. Eighty-three. A record turnout. It's in Monday's bulletin; you heard it here first.\"" },
    { when: (s) => !HERE("pilar", "fire")(s), ...LEARN("pilar_3") },
  ],
  again: ["\"Eighty-three!\""],
});
TALK("pilar", "town", {
  main: [
    { when: HERE("pilar", "market"), say: "pilar", text: "\"The Night Market is the town's, not mine, which means I can simply enjoy it. I am enjoying it. Look at my face.\"" },
    { when: HERE("pilar", "market"), text: "It is a very bright face. Underneath it she looks tired." },
    { choice: [
      { text: "\"Take the night off.\"", when: HERE("pilar", "market"), steps: ["\"I am.\" She tucks the clipboard under her arm, where you can still see it.",
        { choice: [
          { text: "\"Good. You've earned a sticker for tonight already.\"", steps: ["\"Don't say that out loud, the night isn't over.\" But she touches the clipboard, pleased."] },
          { text: "\"Lots of people about. Imagine organizing all this and nobody turning up.\"", steps: [
            N("For half a second the bright face goes somewhere else entirely."),
            "\"Imagine.\" Lightly. \"Third stall, the empanadas. Go on.\"",
          ] },
        ] },
      ] },
      { text: "\"You look exhausted, Pilar.\"", when: HERE("pilar", "market"), steps: [
        N("The smile comes back on like a lamp somebody had forgotten to switch off."),
        "\"Do I? It's the lanterns. Paper light is very unflattering.\" Too quickly. \"Try the empanadas, third stall. Tell them I sent you.\"",
        LEARN("pilar_dislike_6"),
        AFF("pilar", -1, "You caught her without the smile."),
      ] },
      { text: "\"What's good here?\"", when: HERE("pilar", "market"), steps: [
        "\"The paella at the far end. It's wrong, all of it, and I eat there every time so I can argue with it.\"",
        { choice: [
          { text: "\"Wrong how?\"", steps: ["\"The rice! The rice is a tragedy. Come and watch me argue, it's the best show in town.\""] },
          { text: "\"Isn't paella just rice and whatever's going? How wrong can it be?\"", steps: [
            "\"Just rice.\" She says it the way other people say 'just a little fire'.",
            "\"My grandmother would — no. I won't. It's a lovely night.\" The smile goes back on, carefully, like a hat in wind.",
            AFF("pilar", -1, "Called paella just rice."),
          ] },
        ] },
        NOTE("pilar", "Eats at the Night Market paella stall every time, to argue with it."),
        LEARN("pilar_like_5"),
      ] },
    ] },
  ],
  again: ["\"Last cart's half past nine! I'm not counting you onto it; you'll have to manage that yourself.\""],
});
TALK("pilar", "week2", {
  main: [
    { when: HERE("pilar", "minute"), say: "pilar", text: "\"Bulletin's up! 'The Minute', week one. Read it. Please don't read it back to me; I wrote it.\"" },
    { when: HERE("pilar", "minute"), ...LEARN("pilar_dislike_7") },
    { when: (s) => s.day <= 9 && !!s.flags["met_teobalt"], say: "pilar", text: "\"Teobalt's birthday cake is Tuesday at four in the chamber. Don't tell him I told you. He knows. He scheduled it.\"" },
    { when: (s) => s.day <= 9 && !!s.flags["met_teobalt"], ...LEARN("teobalt_x_birthday") },
    { when: (s) => s.day <= 9, say: "pilar", text: "\"And The Top Deck is back on Tuesday night. Bex will call me 'the press office' on air. Twice, probably. I'll be watching.\"" },
    { when: (s) => s.day <= 9, ...LEARN("pilar_dislike_3", "bex_1", "bex_2") },
    { when: (s) => s.day > 9, say: "pilar", text: "\"Crew lists for next week are on my clipboard. Turn up on time and stay to the end, and you'll never be off them.\"" },
    { when: (s) => s.day > 9, ...LEARN("pilar_like_1") },
    { choice: [
      { text: "\"I love The Top Deck. Is Bex as funny in person?\"", when: (s) => s.day <= 9, steps: [
        "\"Funnier!\" Bright, instantly, and a little too loud. \"Everyone says so. Trust me.\"",
        N("She writes something on the clipboard and underlines it twice."),
        AFF("pilar", -1, "Raved about Bex's show."),
      ] },
      { text: "\"You and Bex don't get on?\"", when: (s) => s.day <= 9, steps: ["\"We started the stream together.\" Bright again, instantly. \"Now we compete for every story. It's very healthy. Trust me.\"", LEARN("pilar_5"),
        { choice: [
          { text: "\"Healthy. Right.\"", steps: ["\"Very.\" A sticker goes onto the clipboard, firmly. \"Read the bottom line.\""] },
          { text: "\"You should go on the show some time. You'd be the funny one.\"", steps: [
            "\"On air. With Bex.\" A bright little laugh. \"And be the press office live, twice an episode? I'll pass.\"",
          ] },
        ] },
      ] },
      { text: "\"Is the show worth going to?\"", steps: ["\"Doors at half past six, on air at seven, studio audience.\" Bright, instantly. \"I'll be at the back with a clipboard, pretending I'm not counting. Trust me, it's beautiful.\""] },
      { text: "\"I'll read the bulletin.\"", steps: ["\"Read the bottom line. That's the only one I'm proud of. Nobody ever gets that far.\""] },
    ] },
  ],
  again: ["\"Read the bottom line!\""],
});
TOD("pilar", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "week2"], [
  "\"A little bird tells me there was an unlicensed event at the bonfire pit last night. Candles, a bottle, no booking form.\"",
  "\"I'm not writing it up.\" She makes a tiny mark on the clipboard anyway. \"I'm noting it. Next time, tell your host the booking form is one page. I'd have lent her chairs.\"",
]);

// ═══════════ OCTAVIA ═══════════ (4. Jahr Game Design, Spectral, Council-Präsidentin; „Noted.“)
SMALL5.octavia = [
  SM(D2_, "\"Sessions on Mondays and Thursdays at two. Petitions at noon. Anything else, in writing.\""),
  SM(EVN_, EVL((e) => "\"" + CAP(e.txt) + ", " + e.when + ". Approved. " + CAP(e.det) + ".\"")),
  SM(D2_, (s) => "\"Your rank is " + RANK(s) + ".\" She does not look up. \"I mention it so that you know I know.\""),
  SM(CAPTOUR, (s) => "\"The captain's signature is away until " + CAPBACK(s) + ". She has the Chancellor's leave, in writing.\" A turn of the page. \"Her papers wait for her. I don't recommend it as a system.\""),
  SM(CAPLAND, "\"The captain signs nothing at weekends. She's on the mainland.\" A turn of the page. \"Everything waits for Monday. Including me.\""),
  SM(AT_("pilar"), (s) => "\"Miss Estévez is " + WHERE(s, "pilar") + ". If it's an event, it's her. If it's money, Miss Adeyemi. If it's anything else, it's in writing.\""),
];
MEET.octavia = [
  N("Silver-blonde hair in a flawless chignon, a dark council sash over a gold jacket, a leather folio. You last saw her reading the dorm lists on the Quad."),
  { say: "octavia", alias: "Girl with a council sash", text: "\"Vance. The Wildcard. Octavia Sterling, council president. We haven't been introduced; I read your name off a list, which I'm told counts.\"" },
  TELL("octavia", "rowan_x_wildcard"),
  MET("octavia", "Octavia Sterling"),
  NOTE("octavia", "Fourth-year president of the student council. Read out the dorm lists on arrival day. Cool, exact, economical."),
  LEARN("octavia_1"),
];
TALK("octavia", "post_placement", {
  main: [
    (s) => "\"Vance.\" She doesn't look up from her folio. \"" + REC(s) + ", provisional rank " + RANK(s) + ". The ladder opens at quarter to eight tomorrow, and orientation is at nine. Attendance isn't optional; it is merely unenforced.\"",
    TELL("octavia", "rowan_x_placement_record"),
    "\"Thirty-eight first-years, three dorms, one complaint about a mattress and one about a view. The mattress was justified.\"",
    { choice: [
      { text: "\"Do you know everybody's rank?\"", steps: [
        "\"Yes. It saves time.\"",
        NOTE("octavia", "Remembers every student's name, dorm and rank, and uses them."),
        LEARN("octavia_4"),
        (s) => "\"Santa, one hundred and seven. You, " + RANK(s) + ". The remaining hundred and forty-two I'll spare you.\"",
      ] },
      { text: "\"Thanks for the bungalow.\"", steps: ["\"Noted.\" A beat. \"It was the least bad allocation available. That isn't modesty. It's a fact.\"", LEARN("octavia_habit", "octavia_x_room_allocation")] },
      { text: "\"You'd make a good politician.\"", steps: [
        "\"That is an assessment, I assume, not a compliment.\" She makes a small mark in the folio. \"I would rather be called accurate. It's rarer.\"",
        LEARN("octavia_dislike_4"),
        AFF("octavia", -1, "You called her a politician."),
      ] },
      { text: "\"What does the council actually do?\"", steps: [
        "\"Petitions at noon on weekdays. Sessions on Mondays and Thursdays at two. Nothing in student life happens without a signature.\" A pause, perfectly timed. \"Mine.\"",
        LEARN("octavia_1", "octavia_x_council_hours"),
      ] },
    ] },
  ],
  again: ["\"Vance.\" A nod. She is already reading the next page."],
});
TALK("octavia", "day2", {
  main: [
    "\"Orientation went as planned, which is the most one can say of anything.\"",
    (s) => KNOWS(s, "octavia_x_council_hours") ? "\"The council's part was the three sentences I gave you yesterday, read more slowly. Nothing in student life happens without a signature.\" A pause, perfectly timed. \"Still mine.\""
      : "\"If you missed the council's part, it's three sentences: petitions at noon, sessions on Mondays and Thursdays, and nothing in student life happens without a signature. Mine.\"",
    LEARN("octavia_1", "octavia_x_council_hours"),
    { choice: [
      { text: "\"Is that a threat?\"", steps: [
        "\"It's an organizational chart.\"",
        N("Something dry and almost funny escapes her, and she looks faintly annoyed with it."),
      ] },
      { text: "\"What do you do when nobody's watching?\"", steps: [
        N("She stops writing. It takes her a moment to find the end of the sentence she was in."),
        "\"I'll let you know when it is scheduled.\"",
        LEARN("octavia_8", "octavia_like_8"),
        AFF("octavia", 1, "You asked what she would do if nobody were watching."),
      ] },
      { text: "\"Does the council president ever take walks with first-years?\"", steps: [
        "\"No.\" A pause in which nothing at all warms. \"Walks are not taken. Petitions are submitted, at noon, in writing.\"",
        LEARN("octavia_dislike_1"),
        AFF("octavia", -1, "You flirted, obviously."),
      ] },
      { text: "\"Who's running for first-year rep?\"", steps: [
        "\"Nominations open tomorrow at the fair; the ballot is in the second week.\" She turns a page. \"I expect a Mr. Pryce. I expect a great many forms in triplicate.\"",
      ] },
    ] },
  ],
  again: ["\"Noted.\" She does not slow down."],
});
// Heimatort der Grundfassung (99-talk-route.js): der Quad am Nachmittag; spät abends die Tower-Terrasse (eve_octavia_day2 aus 99-talk-route.js)
STORY.talkHome.octavia_day2 = ["quad"];
TALK("octavia", "classes", {
  main: [
    // Card Design (56-arc1-closed.js, umb_design_class) findet erst an Tag 5 statt
    (s) => s.day === 3 ? "\"Card Design with the Founder is on Friday, if you are a first-year who attends. He will tell you a story. Treat the story as fiction and the exercises as fact.\""
      : "\"Card Design with the Founder this morning, if you are a first-year who attended. He'll have told you a story. Treat the story as fiction and the exercises as fact.\"",
    LEARN("chuck_1"),
    "\"I designed my deck's core mechanic in my second year. He still mentions it, with mixed feelings. So do I.\"",
    NOTE("octavia", "Designed her own deck's core mechanic as a second-year project; Chuck mentions it with mixed feelings."),
    LEARN("octavia_3"),
    (s) => s.day === 3 ? "\"The council sits tomorrow at two: club charters. Mr. Thorne stamps them; I read them first.\"" : "\"The council sits on Monday at two. Petitions at noon until then, in ink.\"",
  ],
  again: ["\"Vance.\" A precise nod, timed to the second."],
});
TALK("octavia", "club_fair", {
  main: [
    { when: FAIR, say: "octavia", text: "\"Fourteen stalls. Thirteen licensed. Miss Estévez is dealing with the fourteenth.\"" },
    { when: FAIR, text: "Across the Quad, a megaphone falls silent in the middle of a word." },
    { when: FAIR, ...LEARN("pilar_dislike_4") },
    { when: (s) => !FAIR(s), say: "octavia", text: (s) => "\"Session at two " + (s.day === 4 ? "today" : "tomorrow") + ": club charters. Mr. Thorne stamps them; I read them first. Most of them would like to be a society. Most of them are a table.\"" },
    { when: (s) => !FAIR(s), ...LEARN("sebastian_1") },
    { when: NOINV, say: "octavia", text: "\"Join what you like. The Battle Team takes no sign-ups. The captain isn't here to explain why, which is exactly how she prefers it.\"" },
    { when: (s) => !NOINV(s), say: "octavia", text: "\"Join what you like. Then attend it. The council keeps a list of clubs that existed for one afternoon.\" The folio closes. \"It is the longest list we have.\"" },
    LEARN("lilia_x_no_tryouts"),
    { choice: [
      { text: "\"Which club did you join?\"", steps: [
        "\"The council.\" A pause. \"That was a joke. I'm told one recognizes them by the pause.\"",
      ] },
      { text: "\"You don't like the captain?\"", steps: ["\"She is the one person on this island I've never needed to manage.\" She closes the folio. \"That's the highest thing I say about anybody.\"", LEARN("octavia_x_on_lilia")] },
      { text: "\"President of the council. Your family must be so proud of you.\"", steps: [
        "\"They've been informed.\"",
        N("A pause, and not the kind that means a joke. She turns a page in the folio."),
        "\"Next year there will be something else to inform them of.\"",
      ] },
    ] },
  ],
  again: ["\"Noted.\""],
});
TALK("octavia", "town", {
  main: [
    { when: HERE("octavia", "cafe"), text: "Octavia has the corner table at Café Cantrip, a cup of black coffee and her folio open, as if the café were an annex of the council chamber." },
    { when: HERE("octavia", "cafe"), ...LEARN("octavia_x_cafe_saturdays") },
    { when: HERE("octavia", "cafe"), say: "octavia", text: "\"Saturday. I come here to work somewhere nobody petitions me. You are the exception. Sit, if you're sitting.\"" },
    { when: HERE("octavia", "cafe"), choice: [
      { text: "Sit, and drink something without talking.", steps: [
        { time: 15 },
        N("You sit. She works. Nobody asks her for anything. After a quarter of an hour she says, without looking up: \"This is acceptable.\""),
        LEARN("octavia_like_4"),
        { flag: "g5_octavia_sat" },
        AFF("octavia", 1, "You sat with her and wanted nothing from her office."),
      ] },
      { text: "\"While I've got you: can I petition about the Commons showers?\"", steps: [
        "\"You may. At noon. In the chamber.\" She does not look up from the page. \"Not here. Here is the one place where that sentence has not yet been said to me.\"",
        LEARN("octavia_dislike_2"),
        AFF("octavia", -1, "You brought council business to her Saturday."),
      ] },
      { text: "\"Do you ever not work?\"", steps: [
        N("She considers the question for an unusually long time."),
        "\"Noted.\"",
      ] },
    ] },
    { when: (s) => !HERE("octavia", "cafe")(s), say: "octavia", text: (s) => s.day === 6 ? "\"Saturday. Town is for people with nothing to file. Enjoy it on my behalf.\"" : "\"Sunday. The council does not sit, and nobody petitions it.\" A turn of the page. \"I have the rest of the day. I intend to file through all of it.\"" },
  ],
  again: ["\"Sit, if you're sitting.\""],
});
TALK("octavia", "week2", {
  main: [
    N("The week's petitions are squared on top of Octavia's folio, one corner of each turned down by exactly the same amount. The sheet on top is a drawing: a small, inky owl holding a kettle."),
    "\"Nine petitions in seven days. Six are complaints. Two are poems.\" She lifts the drawing by its edges. \"This one is from Miss Ishikawa, in the Design Lab. She would like a second kettle. It is on the back.\"",
    "\"The Founder had signed it before it reached me. He does that, for her.\" She sets it down a little straighter than it was. \"I am told it's charming.\"",
    NOTE("octavia", "The Founder signs Wren Ishikawa's petitions before Octavia has read them. She has been told it is charming."),
    { choice: [
      { text: "\"Then make it the council's kettle. You buy it, and it goes in the minutes.\"", steps: [
        N("The pen, which was on its way back into the folio, stops."),
        "\"The council's kettle.\" She tries it once, as if checking a sum. \"Purchased, numbered, and returned at the end of term.\" She writes it down. \"That is better than what I had. I don't say that weekly.\"",
        LEARN("octavia_like_2"),
        AFF("octavia", 1, "Had a better plan than mine."),
      ] },
      { text: "\"What would you do with it, if nobody were watching?\"", steps: [
        N("For a moment the pen doesn't move at all."),
        "\"I would ask her how she does the feathers.\" A pause, and not the kind that means a joke. \"You needn't mention that.\"",
        LEARN("octavia_like_8"),
        AFF("octavia", 1, "Asked what I'd do with nobody watching."),
      ] },
      { text: "\"Sounds like somebody's jealous of a kettle.\"", steps: [
        "\"Of a kettle.\" The smile arrives, exact, and is gone again on time. \"No. I have a budget for kettles.\"",
        N("The drawing goes to the bottom of the pile, and you, you suspect, go with it."),
        AFF("octavia", -1, "Made a joke of the kettle petition."),
      ] },
    ] },
    { when: MET_("dom"), say: "octavia", text: "\"You've met the vice-captain. Mr. Achterberg will give you your numbers. Believe them. I always have.\"" },
    { when: MET_("dom"), ...LEARN("dom_5") },
  ],
  again: ["\"Vance.\" A glance at the folio. \"Noted.\""],
});
TOD("octavia", ["post_placement", "day2", "classes", "club_fair", "town", "week2"]);

// ═══════════ DOM ═══════════ (3. Jahr, Spectral, Vize-Kapitän; Statistik; „Objectively“)
SMALL5.dom = [
  SM(NOBT_, "\"You have not yet been to a practice. I keep a column for who comes.\" He doesn't look up. \"It is a short column. Short columns are easy to remember.\""),
  SM(TP_, (s) => "\"Practice: weekdays, fifteen hundred to eighteen hundred. " + BTNEXT(s, true) + ". Be seated at fourteen fifty-five. Tann will tell you fifteen-oh-five is fine. I have a column for Tann.\""),
  SM(TP_, "\"I had one page on you. I have several now. The first is games you lost on the draw. The rest is what you did about it.\" A pause. \"The rest is the interesting part. I did not expect to write that.\""),
  SM(D2_, (s) => "\"You're " + RANK(s) + ". Window: twenty either way. Pick from the bottom of it until your games on the draw stop leaking.\""),
  SM(CAPTOUR, (s) => "\"The captain is away until " + CAPBACK(s) + ": one tournament, then the league tour. The team practices about seven percent better when she isn't watching.\" A pause. \"I have not told her.\""),
  SM(CAPLAND, "\"The captain is on the mainland until Sunday night. The team practices about seven percent better when she isn't watching.\" A pause. \"I have not told her.\""),
  SM(EVN_, EVL((e) => "\"" + CAP(e.txt) + ", " + e.when + ". Expected attendance: high. Expected value: unclear.\"")),
  SM((s) => s.day >= 3, (s) => "\"Kenji played " + WORDS(24 + (s.day * 7) % 13) + " games yesterday, practice and online included, win rate eighty-one percent.\" He doesn't look up. \"He's not satisfied. Neither am I. That's why it's eighty-one.\""),
  SM(AT_("saoirse"), (s) => "\"Flynn is " + WHERE(s, "saoirse") + ". If you mean to ask her for a game, ask before noon. Her win rate rises after lunch.\""),
  // 55f-saoirse-fan.js: Saoirse schwärmt; Dom führt Buch
  SM(SFAN1, "\"Flynn has said your name fourteen times at breakfast alone. I keep a tally. Objectively, she is not a reliable witness. I have opened a page on you anyway.\""),
  // Freshman Cup: Rowans Ergebnis
  SM(CUPWON, "\"You won the Freshman Cup. I had you at nine percent.\" He sets the tablet down, which he does not do. \"I have corrected the model. That is not an apology. An apology is once. A correction stays.\""),
  SM(CUP8, "\"Top eight at the Cup. Your results support it.\" A pause, exactly long enough. \"Your mulligans do not. I should like to know which of them is lying.\""),
  // Open Tryouts (Bibel battle_team_tryouts, Tag 33; Dom leitet die Tische; Snapshot Tag 31 setzt die Top 8 außerhalb des Teams)
  SM((s) => TRYON(s) && TP_(s), (s) => "\"Open tryouts, " + TRYWHEN(s) + ". One reserve seat. The members could not agree on one name for it, so the table will decide who is worthy. I run the tables. You are at one of them, with a practice deck, on our side.\"",
    "\"Play every candidate exactly as well as the last. A kindness at the table is a false entry in my column.\"",
    LEARN("lilia_x_tryouts_exception")),
  SM((s) => TRYON(s) && !TP_(s), (s) => "\"Open tryouts, " + TRYWHEN(s) + ". One reserve seat. The coach presides; I run the tables. The team takes no one it hasn't invited. This year the members could not agree on one name for the last seat, so the table will decide who is worthy.\"",
    "\"Objectively, it was the only fair method left to us. I disagree with it less than I expected to.\"",
    LEARN("lilia_x_tryouts_exception")),
  SM(TRYON, (s) => SNAPDONE(s) ? "\"The snapshot froze the board on Wednesday at eighteen hundred. The top eight non-team players are seeded. Everyone else may still enter the open bracket: sign-in at fourteen hundred, circuits at fourteen twenty.\""
      : "\"Ladder Snapshot on the Wednesday before, at the evening bell. The top eight non-team players are seeded into the tryouts at eighteen fifteen.\" He doesn't look up. \"Everyone else may still enter the open bracket on the day. Sign-in at fourteen hundred.\"",
    LEARN("lilia_x_tryouts_exception")),
];
MEET.dom = [
  N("A tall third-year with rimless glasses and a red jacket so pressed it looks starched, white-and-gold collar, Battle Team pin dead level. He holds a slim tablet and stands with his free hand behind his back."),
  { say: "dom", alias: "Boy with a match tablet", text: "\"Dominic Achterberg. Vice-captain of the Battle Team.\" He doesn't offer a hand; he offers a nod of exactly the right depth. \"You are the Wildcard. I have your placement games logged. I'd rather have thirty.\"" },
  TELL("dom", "rowan_x_wildcard", "rowan_x_placement_record"),
  MET("dom", "Dominic Achterberg"),
  NOTE("dom", "Third-year vice-captain of the Battle Team. Keeps statistics on every ranked player in the Academy."),
  LEARN("dom_1"),
];
TALK("dom", "post_placement", {
  main: [
    (s) => "\"" + REC(s) + ". Opening round against Marika, " + (RANA_WON(s) ? "won" : "lost") + ".\" He taps the tablet. \"Three games is not a sample. It's an anecdote.\"",
    (s) => { const me = WINS(s) === 3, u = UNB(s).length + (me ? 1 : 0);
      return "\"" + CAP(WORDS(u)) + " undefeated this year: " + UNBW(s, { georgie: "Santa", inya: "Bell", eberhart: "von Düsterwald", nathan: "Whisper", baylee: "Halvorsen" }, me ? "you" : null) + ".\" He doesn't look up. \"Santa's is the only one I'd bet on twice.\""; },
    "\"Come back when you have thirty. Then I can tell you something true.\"",
    { choice: [
      { text: "\"Tell me something now.\"", steps: [
        "\"Objectively?\" One finger moves down the tablet and stops. \"You played faster when you were ahead. Most people do. It's a leak.\"",
        LEARN("dom_habit"),
        WITNESS(["dom", "rowan"], "rowan_x_faster_when_ahead"),
        NOTE("dom", "Says you play faster when you're ahead: 'a leak'."),
      ] },
      { text: "\"Why do you care?\"", steps: ["\"I care about the team. The team is drawn from the ladder. You are on the ladder. It follows.\"", LEARN("dom_like_7")] },
      { text: "\"You sound like a robot, you know.\"", steps: [
        N("He stops talking and adjusts his glasses."),
        "\"Statistics are what a person says when he would like to be believed.\" Measured. \"You may disbelieve me in a different tone, Mr. Vance.\"",
        LEARN("dom_dislike_4"),
        AFF("dom", -1, "You called him a robot."),
      ] },
      { text: "\"How does anyone get on the team?\"", steps: [
        "\"The captain picks. No sign-ups, no stall, no tryouts you can enter today. I keep the numbers. She keeps the decisions. It's an efficient arrangement.\"",
        "\"Practice is weekdays, three to six, in the Great Arena, from tomorrow. I'd watch, in your place. Then I'd play thirty games.\"",
        LEARN("lilia_x_invite_only"),
        NOTE("dom", "The captain picks the Battle Team; Dom keeps the numbers. Practice: Great Arena, weekdays 3–6 PM, stands open."),
      ] },
    ] },
  ],
  again: ["\"Thirty games. Then talk to me.\""],
});
TALK("dom", "day2", {
  main: [
    { when: HERE("dom", "board"), text: "Dom stands square in front of the board as it clatters, writing on his tablet as fast as the names fall." },
    "\"One hundred and forty-four names. I've already had to correct two spellings on my own copy.\"",
    (s) => "\"You start at " + RANK(s) + ". Ranked challenges reach twenty places either way. Pick your first opponents from the bottom of that window, not the top. That is how you climb without bleeding.\"",
    TELL("dom", "rowan_x_placement_record"),
    { choice: [
      { text: "\"What are my odds against the top of it?\"", steps: [
        "\"Thirty-one percent, on three games of data. The number is honest and almost useless.\"",
        "\"Thank you for asking for the true one. Most people want the kind one.\"",
        LEARN("dom_5", "dom_like_6"),
        AFF("dom", 1, "You asked for the honest number and took it."),
      ] },
      { text: "\"I'll play whoever.\"", steps: ["\"That is a strategy.\" A pause, exactly long enough. \"It is not a good one.\""] },
    ] },
  ],
  again: ["\"Bottom of the window. Not the top.\""],
});
// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt morgens am Board auf dem Quad; nachmittags beim Training, abends auf der Tower-Terrasse
// (08:10–08:50 auf den Terraces spielt 50-orientation.js or_terr_dom; ab 21 Uhr auf der Terrasse eve_dom_day2 aus 99-talk-route.js)
STORY.talkHome.dom_day2 = ["quad"];
TALK("dom", "day2@great_arena", {
  main: [
    N("At the edge of the Great Arena's stage Dom stands with his tablet held dead level and his free hand behind his back, logging the Battle Team's first practice of the season one game at a time."),
    "\"First session. Eleven games from Watanabe by eighteen hundred, if he keeps his pace. He will.\"",
    "\"The stands are open. Sit in the third row. The first two are for people who want to be seen watching.\"",
    { choice: [
      { text: "Sit in the third row and watch a whole game before you say anything.", steps: [
        N("You take the third row. One game, start to finish, and you keep quiet for all of it. When it ends, Dom is standing at the rail below you."),
        "\"Forty-one minutes. You didn't look at your phone once.\" A nod of exactly the right depth. \"Most people manage nine.\"",
        AFF("dom", 2, "Watched a whole practice game in silence."),
        NOTE("dom", "Logs every game of Battle Team practice on his tablet. Recommends the third row of the Arena stands."),
        { time: 40 },
      ] },
      { text: "\"Want me to call out the results? Save you typing.\"", steps: [
        "\"Then there would be two records, yours and mine, and they would disagree by the third game.\" The tablet tilts away from you, one degree. \"Thank you. No.\"",
      ] },
      { text: "\"Which table should I watch?\"", steps: [
        "\"Table two. Raman, on the draw.\" He doesn't look up. \"Watch her mulligan, then watch her face when she keeps. It doesn't move. That is the lesson.\"",
      ] },
    ] },
  ],
  again: ["\"Third row.\" He doesn't look up from the tablet."],
});
TALK("dom", "day2@spectral_terrace", {
  main: [
    N("On the Tower terrace the pool is lit from below. Dom sits at a table by the rail with his jacket still buttoned, entering the day into his tablet with a stylus, as if the evening had a deadline."),
    "\"The first day of ranked play, totaled.\" He turns the tablet a few degrees toward you, then back. \"Your year played a hundred and twelve ranked games. Every one of them a challenge upward.\"",
    "\"Objectively, that is optimism. By Friday it will be arithmetic.\"",
    { choice: [
      { text: "\"What was the most surprising number today?\"", steps: [
        "\"Fourteen.\" No hesitation. \"Games conceded before turn five. I predicted forty. Your year is more stubborn than its records.\"",
        "\"I was wrong by twenty-six.\" He makes a small note. \"That is the best thing that happened all day.\"",
        AFF("dom", 2, "Asked for the surprising number."),
      ] },
      { text: "\"Do you ever stop counting?\"", steps: [
        "\"At twenty-two hundred.\" He taps the corner of the screen, where an alarm sits waiting. \"After that the numbers are tired, and so am I.\"",
        AFF("dom", 1, "Asked when he stops."),
      ] },
      { text: "\"It's a beautiful evening. You should get in the pool.\"", steps: [
        N("He looks at the pool as if it had handed in an incomplete form."),
        "\"It is a beautiful evening. I can see it from here, at the rail, dry.\" Back to the tablet. \"The pool is for people with unscheduled hair.\"",
      ] },
    ] },
  ],
  again: ["\"Twenty-two hundred. Then I stop.\""],
});
TALK("dom", "classes", {
  main: [
    { when: HERE("dom", "arena"), say: "dom", text: "\"Practice. The stands are open. Watch the reserves' mulligans; you'll learn more from their mistakes than from our wins.\"" },
    { when: (s) => !HERE("dom", "arena")(s), say: "dom", text: "\"First week of classes. The coach will have timed you in Practicum. Ask her for your numbers. She keeps them on a clipboard I designed.\"" },
    { choice: [
      { text: "\"Who's the best on the team?\"", steps: ["\"The captain. That isn't an opinion.\" A pause. \"Second is Flynn, who does not wear shoes. I have no theory for it.\"", LEARN("lilia_x_captain", "lilia_x_number_one", "saoirse_4"),
        { choice: [
          { text: "\"No theory at all?\"", steps: ["\"None I would publish.\""] },
          { text: "\"The team must love having you keep everybody's numbers.\"", steps: [
            "\"They tolerate it.\" Exactly. \"Which is a different number.\"",
          ] },
        ] },
      ] },
      { text: "\"Is it true Willas is the weakest starter?\"", when: MET_("willas"), steps: [
        N("He stops talking and adjusts his glasses."),
        "\"That thread is wrong.\" Very evenly. \"It is also not your business, nor mine to discuss in a corridor. Ask me about mulligans.\"",
        LEARN("dom_dislike_3"),
        AFF("dom", -2, "You repeated gossip about Willas."),
      ] },
      { text: "\"What's your deck?\"", steps: [
        "\"Endgame Study. Chess pieces. I play the board game too, over the board, at master level. It's quieter, and nobody shuffles.\"",
        "\"Practice is at three, if you'd like to see the deck lose to Flynn. It does, roughly forty percent of the time.\"",
        { choice: [
          { text: "\"Master level! You must be a sort of human computer.\"", steps: [
            "\"I am a person who practices.\" Evenly. \"Computers don't have to.\"",
            LEARN("dom_dislike_4"),
            AFF("dom", -1, "Called me a computer."),
          ] },
          { text: "\"Forty percent. Do you know why?\"", steps: ["\"Yes.\" A pause, exactly long enough. \"I'll tell you after you've lost to Flynn yourself.\""] },
        ] },
        NOTE("dom", "Plays a chess deck, Endgame Study, and over-the-board chess at master level."),
        LEARN("dom_deck", "dom_4"),
      ] },
    ] },
  ],
  again: ["\"Review your losses. Not your wins.\""],
});
TALK("dom", "club_fair", {
  main: [
    { when: HERE("dom", "fair"), text: "Dom stands at the edge of the fair with a slim tablet, watching the tables rather than standing at one. The Battle Team has no stall; as far as the first-years can tell, he is the only sign on the Quad that it exists." },
    { when: HERE("dom", "fair"), ...LEARN("lilia_x_no_tryouts") },
    // Die Regel kennt Rowan evtl. schon (Dom selbst an Tag 1, Pilar, Coach Delgado …): dann nur der Rückbezug
    { when: AND(HERE("dom", "fair"), (s) => !KNOWS(s, "lilia_x_invite_only")), say: "dom", text: "\"We don't have a stall and we don't take sign-ups. The team is invitation-only; the captain picks. Every red jacket on this Quad wants in, so I watch the Quad. Give me your name and your record and I'll file both.\"" },
    { when: AND(HERE("dom", "fair"), (s) => KNOWS(s, "lilia_x_invite_only")), say: "dom", text: "\"No stall, no sign-ups. You know that; the forty red jackets behind you don't, so I watch the Quad. Give me your name and your record and I'll file both.\"" },
    { when: HERE("dom", "fair"), ...LEARN("lilia_x_invite_only") },
    { when: (s) => !HERE("dom", "fair")(s), say: "dom", text: "\"Yesterday twenty-six people asked me where our stall was. Nine gave me a record, two of them invented. I've filed those separately, under 'optimism'.\"" },
    { choice: [
      { text: "\"File my name, then.\"", when: (s) => !s.flags["g5_dom_filed"], steps: [
        "\"Noted. Filed.\" He writes it. \"It won't make her pick you. It will make me watch you.\"",
        { flag: "g5_dom_filed" },
        NOTE("dom", "Filed your name and record at the Club Fair. 'It will make me watch you.'"),
      ] },
      { text: "\"Why no tryouts?\"", steps: [
        "\"Because the captain decided so. I disagree with exactly one of her decisions. It isn't that one.\"",
        NOTE("dom", "Disagrees with exactly one of the captain's decisions."),
        LEARN("dom_x_one_disagreement"),
      ] },
    ] },
  ],
  again: ["\"Filed.\""],
});
TALK("dom", "bonfire", {
  main: [
    N("Dom is at the terrace rail with a chess problem on his tablet. Far below, at the Commons, a fire is a small orange coin."),
    LEARN("dom_like_5"),
    "\"The Commons' fire. Statistically, somebody falls into the sand within the first hour.\" He doesn't look up. \"I was told it was all dorms. I wasn't told by anyone in particular.\"",
    { choice: [
      { text: "\"Come down to it.\"", steps: [
        N("He says nothing for a moment, which, you are beginning to learn, is a great deal for him."),
        "\"Perhaps at nine.\"",
        { choice: [
          { text: "\"Nine. I'll hold you to it.\"", steps: ["\"You will find I'm punctual.\""] },
          { text: "\"Octavia's down there, I think. You could sit with her.\"", steps: [
            N("He adjusts his glasses. Then he adjusts them again."),
            "\"That merger was called off.\" Evenly. \"Both parties are satisfied with the terms.\"",
          ] },
        ] },
        { flag: "g5_dom_invited" },
        AFF("dom", 1, "You invited him down to the bonfire."),
      ] },
      { text: "Leave him to the problem.", steps: ["\"White to play and mate in three.\" Absently, to the tablet. \"I've had it for two days. Good night, Vance.\""] },
    ] },
  ],
  again: ["\"Mate in three. Still.\""],
});
TALK("dom", "town", {
  main: [
    { when: HERE("dom", "shop"), say: "dom", text: "\"Singles at the Sleeve & Binder rise about four percent on a Saturday. I told Dex. Dex says that's because I come on Saturdays.\"" },
    { when: HERE("dom", "shop"), ...LEARN("dom_x_price_data") },
    { when: HERE("dom", "terr"), say: "dom", text: "\"Town Saturday. I've been. I bought one card and a great deal of data on what other people buy.\"" },
    { when: HERE("dom", "terr"), ...LEARN("dom_x_price_data") },
    { when: HERE("dom", "sky"), say: "dom", text: "\"The terrace is quiet on a weekend. The Tower goes to town and comes back with bags. I come back with notes.\"" },
    "\"If you're buying singles, buy for the deck you have, not the deck you want. The second costs four times as much and wins about two points more.\"",
  ],
  again: ["\"Buy for the deck you have.\""],
});
TALK("dom", "beach", {
  main: [
    "\"Beach day. I calculated the expected value of attending. It came out slightly negative, almost entirely because of sand.\"",
    "\"Flynn will teach somebody to surf and they'll fall off eleven times. She'll call it a success. By her measure, she's right.\"",
    LEARN("saoirse_3"),
  ],
  again: ["\"Sand. Negative.\""],
});
TALK("dom", "week2", {
  main: [
    (s) => "\"The first printed sheet. A week of movement in one column. You're at " + RANK(s) + " today.\" He checks something. \"Your win rate on the draw is lower than on the play. You're losing before the game starts. Fix your mulligans.\"",
    WITNESS(["dom", "rowan"], "rowan_x_weak_on_draw"),
    "\"Players who review their losses improve. Players who review their wins get comfortable.\"",
    LEARN("dom_like_3"),
    { choice: [
      { text: "\"It felt right at the time.\"", steps: ["\"'It felt right' is not a reason.\" Mildly. \"It is the sound a reason makes when it isn't there.\"", LEARN("dom_dislike_1"), AFF("dom", -1, "You said it felt right.")] },
      { text: "\"Will you go through a loss with me?\"", steps: [
        "\"Bring me the log. Turn by turn. If it's complete, yes.\"",
        N("He says it as if it were a small thing. It plainly isn't; he has a list of people he says that to, and it is short."),
        { choice: [
          { text: "\"Complete. Every turn.\"", steps: ["\"Then Thursday.\""] },
          { text: "\"You're much nicer than people say, you know.\"", steps: [
            "\"What do people say?\" Very evenly.",
            "\"No. Don't tell me. I have the number already.\"",
          ] },
        ] },
        TELL("dom", "rowan_x_replays_losses"),
        { flag: "g5_dom_review" },
        AFF("dom", 1, "You asked to review your own losses."),
      ] },
    ] },
  ],
  again: ["\"Mulligans.\""],
});
TOD("dom", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"]);

// ═══════════ KENJI ═══════════ (2. Jahr, Rare Hall, Stammspieler; spielt vierzehn Stunden am Tag; „GG“)
const KW = (s) => [[58, 47], [71, 59], [66, 50], [49, 41], [69, 58], [74, 61], [60, 49]][(Math.floor((s.day - 1) / 7) + 5) % 7];   // Partien, Siege der letzten Woche
SMALL5.kenji = [
  SM(D2_, "\"Queue's long today. Everybody's testing.\" Click. \"Good. More data.\""),
  SM(D2_, "\"Terraces in the evening. That's where the real games are. I tell everybody. Nobody listens.\""),
  SM(NOBT_, "\"Practice, I play eleven games. You can watch.\" He's already looking back at the table. \"Don't talk to me between games.\""),
  SM(TP_, (s) => "\"Practice at three. " + BTNEXT(s, true) + ". You and me, ten in a row. You can talk between games now. Not much.\""),
  SM(TP_, "\"Logged your practice games. You mulligan like you're apologizing to somebody. Stop. It costs you four seconds and a card.\""),
  SM(AT_("rana"), (s) => "\"Rana's " + WHERE(s, "rana") + ". Watch her. Nobody's watching her.\""),
  SM((s) => !CUPWON(s), "\"Same five decks at the top all week. Somebody break the meta, please.\" He doesn't look up. \"Not you. Yet.\""),
  // Freshman Cup: Kenji nimmt jede Partie auf
  SM(CUPWON, "\"Cup final. Game three.\" He looks up, properly, which is how you know. \"I've watched it nineteen times. I'd have played it different. I'd have lost.\""),
  SM(CUPWON, "\"Asked for somebody to break the meta. Got a first-year.\" He shakes his head at the queue. \"Six people brought your list tonight. They're all playing it wrong. It's great.\""),
  SM(CUP8, "\"Top eight at the Cup. I taped it. You lose that last game before you sit down.\" He finds the frame without looking. \"There. Shoulders. Fix the shoulders.\""),
  // seine Wochenbilanz: in Woche zwei Rückbezug auf week2 (63 Partien, 51 Siege), danach die jeweils letzte Woche
  SM((s) => s.day >= 8 && s.day <= 14, "\"Went back over week one. Twelve losses. I know what I did wrong in nine.\" He taps the table edge. \"Three were just somebody being better. I'm looking into it.\""),
  SM((s) => s.day >= 15, (s) => { const w = KW(s); return "\"Last week, " + WORDS(w[0]) + " ranked. " + CAP(WORDS(w[1])) + " wins.\" He says it like a temperature. \"Not enough.\""; }),
  // 55f-saoirse-fan.js: Kenji schneidet Tapes von Rowan für die Kapitänin (Fakt kenji_x_tapes_rowan)
  SM(SFAN1, "\"Flynn wanted tape of you. I had your placements already; I tape the domes. Cut it. Went over with the captain's post. Whether anybody watched it isn't my department.\"", LEARN("kenji_x_tapes_rowan")),
];
MEET.kenji = [
  N("A second-year with an undercut and big headphones round his neck is playing two games at once against nobody, an energy drink at each elbow, tapping a rhythm on the table edge."),
  { say: "kenji", alias: "Boy in big headphones", text: "\"Kenji. Second year, Rare, Battle Team.\" He doesn't look up. \"You're the Wildcard. Storm list. Haven't played it. Want to watch me side-deck?\"" },
  TELL("kenji", "rowan_x_wildcard", "rowan_deck"),
  MET("kenji", "Kenji Watanabe"),
  NOTE("kenji", "Second-year Battle Team starter from Rare Hall. Plays almost every waking hour."),
  LEARN("kenji_1"),
];
TALK("kenji", "post_placement", {
  main: [
    (s) => "\"Placements done?\" A glance. \"" + REC(s) + ". Okay. That's three. I played forty-one today.\"",
    TELL("kenji", "rowan_x_placement_record"),
    "\"You had Rana first.\" He taps the table. \"Best builder I know. If you beat her, you got her on a bad draw. If you lost, you got her.\"",
    LEARN("kenji_x_rates_rana", "rana_4"),
    (s) => "\"Three and oh: " + UNBW(s, { georgie: "Santa", inya: "Bell", eberhart: "the big Rare Hall guy", nathan: "Whisper", baylee: "Halvorsen" }, WINS(s) === 3 ? "you" : null) + ". Santa took the tablet kid in fourteen turns.\" He side-decks without looking. \"Rest of you are noise until about Thursday.\"",
    { choice: [
      { text: "\"Forty-one games?\"", steps: [
        "\"Forty-two, if you count the one I conceded to go and eat. Bad trade.\"",
        NOTE("kenji", "Plays something like fourteen hours a day and logs every game."),
      ] },
      { text: "\"Want a game?\"", steps: ["\"Can't. Queue pops in four minutes. Talk while I side-deck?\" He's already side-decking.", "\"Tomorrow ranked opens. Twenty-place rule. You can't reach me. Climb.\""] },
      { text: "\"Relax. It's only a game.\"", steps: [
        "\"It isn't.\" Instantly, without looking up. \"Nothing's only anything. Queue pops in three.\"",
        LEARN("kenji_dislike_1"),
        AFF("kenji", -1, "You said it's only a game."),
      ] },
      { text: "\"What's noise until Thursday?\"", steps: [
        "\"Everybody's first ranked games are nerves and showing off. By Thursday people play their decks.\" He shrugs. \"Then I start watching.\"",
        "\"Terraces, evenings. That's where the real games are. Domes are for people who want to be looked at.\"",
      ] },
    ] },
  ],
  again: ["\"GG.\" He doesn't look up."],
});
TALK("kenji", "day2", {
  main: [
    "\"Ranked's open. Everybody wants a game today. I've had nine challenges since quarter to eight. Seven were first-years who want to say they played me.\"",
    "\"Fine by me. Data's data.\"",
    { choice: [
      { text: "\"Me too, then.\"", steps: ["\"Can't. Twenty-place rule. Climb about eighty places and I'm all yours.\" He means it as encouragement. It almost sounds like it.",
        { choice: [
          { text: "\"No rush. It's only a game, after all.\"", steps: [
            "\"It's not only anything.\" He's already looking at the queue again.",
            LEARN("kenji_dislike_1"),
          ] },
          { text: "\"Eighty. I'll meet you up there.\"", steps: ["\"Bring logs.\" A beat. \"Good ones.\""] },
        ] },
      ] },
      { text: "\"You're just naturally gifted, aren't you?\"", steps: [
        "\"No.\" He actually looks up, which is rare. \"Forty games a night for two years. 'Gifted' is what people say so they don't have to do that.\"",
        LEARN("kenji_dislike_3"),
        AFF("kenji", -1, "You talked about natural talent."),
      ] },
      { text: "\"What's the best deck right now?\"", steps: [
        "\"Whatever beats the captain. Nobody knows what that is.\" He taps faster. \"I've logged every Pro League game she's played. My notes stop around turn four. 'Unclear why this works.'\"",
        NOTE("kenji", "Has logged every Pro League game the captain has played; his notes stop around turn four."),
        LEARN("kenji_9"),
        { choice: [
          { text: "\"Turn four. What happens at turn four?\"", steps: ["\"She stops doing what I'd do.\" He frowns at the screen. \"Every time.\""] },
          { text: "\"Maybe some of it's just instinct. You can't log everything.\"", steps: [
            "\"You can. It just hasn't been yet.\"",
            N("He taps faster, as if you'd started a clock."),
            LEARN("kenji_dislike_6"),
          ] },
        ] },
      ] },
    ] },
  ],
  again: ["\"Queue's up.\""],
});
// Ortsfassungen (99-talk-route.js): die Grundfassung oben spielt auf den Duel Terraces (mittags und abends); morgens am Board, nachmittags beim Training
// (08:10–08:50 auf den Terraces spielt 50-orientation.js or_terr_kenji; spät abends die Lobby: eve_kenji_day2)
// MEET.kenji beschreibt ihn am Spieltisch: am Board ein eigenes Kennenlernen mit denselben Zeilen
STORY.talkHome.kenji_day2 = ["duel_terraces"];
TALK("kenji", "day2@quad", {
  meet: [N("A second-year with an undercut and big headphones round his neck stands at the back of the crowd by the board, an energy drink in one hand, tapping a rhythm on the can."), ...MEET.kenji.slice(1)],
  main: [
    N((s) => s.minutes < 465 ? "Kenji stands at the back of the crowd in front of the blank board, headphones round his neck, drumming on a can."
      : "Kenji stands at the back of the crowd in front of the board, headphones round his neck, reading the bottom rows as they clatter in."),
    (s) => s.minutes < 465 ? "\"Quarter to eight, they said.\" Click. \"I've been here since seven. Data doesn't wait for a board.\""
      : "\"Hundred and forty-four names. Took the board nine minutes. I could've typed it in four.\"",
    "\"Season opens at five past eight. Then it's the Terraces till the bell. My queue's got names on it already.\"",
    { choice: [
      { text: "\"Bit early for an energy drink, isn't it?\"", steps: [
        "\"It's the first one. The first one's breakfast.\" He drinks it at you, slightly.",
      ] },
      { text: "\"Who are you looking for down there?\"", steps: [
        "\"Nobody yet. Bottom rows are noise till Thursday. I look anyway. Sometimes noise has a pattern.\"",
      ] },
      { text: "Wait beside him and count the names as they come in.", steps: [
        N("You stand beside him, and as the names clatter in you count with him, row by row, not quite out loud. He notices at about sixty and doesn't say anything, which from Kenji is an invitation to keep going."),
        "\"...Hundred and forty-four.\" He almost looks at you. \"You count fast.\"",
        AFF("kenji", 1, "Counted the board with him."),
      ] },
    ] },
  ],
  again: ["\"Five past eight. Terraces.\" He doesn't look up."],
});
TALK("kenji", "day2@great_arena", {
  main: [
    N("On the stage of the Great Arena Kenji is already shuffling for his next practice game before the last one is properly packed away, headphones on, one ear uncovered."),
    "\"Game six.\" He doesn't look up. \"Eleven by six o'clock. Flynn's next. She plays slow on purpose and I play fast on purpose, and one of us is wrong.\"",
    "\"Don't talk to me between games.\" A beat. \"This is between games. Fine. Quick.\"",
    { choice: [
      { text: "\"Who's wrong, usually?\"", steps: [
        "\"Her. Mostly.\" He cuts the deck. \"When she wins, nobody can tell me why. Including her. I've asked.\"",
      ] },
      { text: "Step back to the rail and let him shuffle in peace.", steps: [
        N("You step back without a word. He glances up once, as if to check you're really going, and nods."),
        "\"...GG.\" It isn't about a game. It may be the nicest thing he says all week.",
        AFF("kenji", 2, "Left me alone between games."),
      ] },
      { text: "\"Good luck against Saoirse!\"", steps: [
        "\"Luck's not —\" He stops himself, visibly. \"Thanks. Yeah.\" He goes back to the shuffle, slightly faster.",
      ] },
    ] },
  ],
  again: ["\"Game seven. Shh.\""],
});
TALK("kenji", "classes", {
  main: [
    "\"Classes. Yeah. I go. Dr. Blum takes my sixth drink at the door.\" He holds up a can. \"This is the fifth. It's legal.\"",
    NOTE("kenji", "Drinks five energy drinks a day; Dr. Blum confiscates the sixth."),
    LEARN("kenji_3", "blum_3"),
    "\"Sleep's just a long mulligan.\"",
    { choice: [
      { text: "\"You should sleep.\"", steps: [
        "\"Blum says that. Blum's allowed.\" Not unkindly, but the conversation is plainly over.",
        LEARN("kenji_dislike_4"),
        AFF("kenji", -1, "You told him to sleep."),
      ] },
      { text: "\"Found anything new?\"", steps: [
        N("He wakes up completely, as if someone had switched on a second Kenji behind the first."),
        "\"If the Copy Device copies the Battery, has anyone tried that? Nobody's tried that. I'm trying that.\"",
        { choice: [
          { text: "\"Has it worked?\"", steps: ["\"Not yet.\" He grins at the cards. \"That's the good part.\""] },
          { text: "\"Do you ever take a whole day off from all this?\"", steps: [
            "\"Days off are for people who've got something else.\" He says it lightly, to the cards.",
            N("Then he doesn't say anything for a while, which isn't like him."),
            AFF("kenji", -1, "Asked about a day off."),
          ] },
        ] },
        LEARN("kenji_like_1"),
        AFF("kenji", 1, "You asked about an interaction nobody has found yet."),
      ] },
    ] },
  ],
  again: ["\"Nobody's tried that.\" To the cards, not to you."],
});
TALK("kenji", "club_fair", {
  main: [
    "\"The fair? Dom stood at the edge of it with his tablet for three hours. People thought he was our stall. Somebody tried to sign him.\"",
    "\"I don't do clubs. Clubs are queue time with snacks. Practice is at three; that's my club.\"",
    LEARN("kenji_dislike_2"),
  ],
  again: ["\"Snacks. Queue. Same thing.\""],
});
TALK("kenji", "bonfire", {
  main: [
    "\"Bonfire? Down at the Commons? Yeah, heard. Can't hear the queue over the singing.\"",
    { when: (s) => KNOWS(s, "kenji_x_rates_rana"), say: "kenji", text: "\"Rana's down there, probably. Most nights she comes up late and we scrim. Best builder I know. I said that already. It's still true.\"" },
    { when: (s) => !KNOWS(s, "kenji_x_rates_rana"), say: "kenji", text: "\"Rana's down there, probably. Most nights she comes up late and we scrim. Best builder I know.\"" },
    NOTE("kenji", "Still scrims with Rana Marika late at night; calls her the best builder he knows."),
    LEARN("kenji_5", "kenji_x_rates_rana"),
    { choice: [
      { text: "\"Come down to the fire. Ten minutes.\"", steps: [
        N("He resists. Visibly. His thumb hovers over the queue button."),
        "\"...Ten minutes.\"",
        N("He doesn't move, but he takes his headphones off, which for Kenji is most of the way down the hill."),
        LEARN("kenji_like_6"),
        { flag: "g5_kenji_fire" },
        AFF("kenji", 1, "You tried to drag him outside."),
      ] },
      { text: "\"Good luck with the scrim.\"", steps: ["\"Luck's for people who don't log.\" A beat. \"Thanks, though.\""] },
    ] },
  ],
  again: ["\"Ten minutes. Then I queue.\""],
});
TALK("kenji", "town", {
  main: [
    "\"Town? Card shop, once a month, for singles. Not today. Today I'm on a streak.\"",
    { choice: [
      { text: "Pull up a chair and watch his next game over his shoulder.", steps: [
        { time: 10 },
        N("He plays with you breathing behind him. On turn nine he loses to something absurd, a card neither of you saw coming."),
        "\"…Twenty.\" It is not twenty. He takes one headphone off. \"Next time sit where I can't hear you thinking.\"",
        AFF("kenji", -1, "Watched over my shoulder; streak gone."),
      ] },
      { text: "\"Take the day off.\"", steps: [
        N("He looks at you as if you'd suggested he stop breathing for a while, just to see."),
        "\"And do what?\"",
        LEARN("kenji_7"),
        N("He seems to wait for an answer. Then he queues again before you can give one."),
      ] },
      { text: "\"How's the streak?\"", steps: ["\"Nineteen. Twenty.\" A click. \"Nineteen.\""] },
    ] },
  ],
  again: ["\"Streak. Talk later.\""],
});
TALK("kenji", "beach", {
  main: [
    "\"Beach. Sand gets in the sleeves. Hard pass.\"",
    "\"Bring me a coffee on your way back and I'll tell you what you're doing wrong on turn two. Everybody's doing something wrong on turn two.\"",
  ],
  again: ["\"Coffee. Turn two.\""],
});
TALK("kenji", "week2", {
  main: [
    "\"Printed sheet. Week one: sixty-three ranked games, fifty-one wins. Not enough.\"",
    "\"Rana's climbing. Watch her. Nobody's watching her. That's a mistake people are going to make for about a month.\"",
    LEARN("rana_x_week1_rise"),
    { choice: [
      { text: "\"Fifty-one wins! Take tonight off and celebrate.\"", steps: [
        "\"Celebrate what.\" He doesn't look up. \"Fifty-one isn't a number. It's a floor.\"",
        N("He queues before you can answer, and for a moment the room is very quiet apart from the click."),
      ] },
      { text: "\"I'm watching her.\"", steps: ["\"Good. GG.\" From Kenji, that is practically a medal.", AFF("kenji", 1, "You treat Rana as a real player."), LEARN("kenji_like_5")] },
      { text: "\"Fifty-one from sixty-three is good.\"", steps: ["\"It's good for a person.\" He doesn't elaborate."] },
    ] },
  ],
  again: ["\"Watch Rana.\""],
});
TOD("kenji", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"]);

})(defineWorld, defineScene);</script>
