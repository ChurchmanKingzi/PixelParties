<script>/* 93-talk-g5.js */
// GESPRÄCHSSTUFEN, GRUPPE 5 (obere Jahrgänge): Ophelia, Cati, Saoirse, Priya, Wren, Shirin, Imara, Thandi, Pilar, Octavia, Dom, Kenji.
// Auftrag des Autors: nach den Placements und nach jedem großen Ereignis neue Sätze und neue Plätze (Rahmen: 06-talk.js, 99-talk-route.js).
// Szenen talk_<id>_<stufe> für post_placement, day2, classes, club_fair, bonfire, town, beach, week2 (wo die Figur zu sehen ist), dazu
//   talk_<id>_tod: ein Verteiler. Am Truth-or-Dare-Abend und am Tag danach hat die Stufe „tod“ Vorrang, der Rückgriff in 99-talk-route.js
//   ginge dann auf week2 (auch an Tag 5–7). Der Verteiler spielt stattdessen die Szene der Stufe OHNE tod (BASE), vorher bei manchen
//   einmal eine Zeile über die Nacht am Feuer (die oberen Jahrgänge waren nicht dabei; sie haben nur davon gehört).
// Aufbau jeder Szene (TALK): Kennenlernen mit MET, falls met_<id> fehlt (MEET[id] oder o.meet), dann der Hauptteil (o.main);
//   Flag talk_<id>_<stufe>_seen; beim nächsten Ansprechen derselben Stufe nur eine kurze Zeile (o.again).
// Plätze (SCHED): eigene Zeilen in STORY.talkAt, je Figur in Vorrang-Reihenfolge (eine Zeile gilt nur, wenn keine frühere derselben Figur
//   gilt). Die Zeilen von 91-ambient.js (PLAN) weichen automatisch, solange eine dieser Zeilen gilt. Stufe hier ohne tod (EP), damit die
//   Figuren am Tag nach Truth or Dare nicht verschwinden. Dom und Kenji haben sonst keinen Platz (kein PLAN); Thandi im PLAN nur nachts.
//   Club Fair Tag 3 (14:30–17:00, Quad um den Brunnen): Battle-Team-Tisch Dom 44/26, Priya 45/27, Saoirse 46/26; Tutor Desk Shirin 29/25;
//   Gartenclub Wren 26/33; Chor Thandi 41/24; Kasse Imara 39/27; Pilar 36/31 (13:30–17:30); Octavia 33/31 (15:30–16:45); Ophelia 43/32.
//   Bonfire Tag 5 (Commons, um die Feuerstelle 46/33): Ophelia 40/35, Saoirse 50/35, Cati 52/32 (bis 22:00/22:30; am Truth-or-Dare-Abend
//   nur bis 21:30), Priya 38/31 (19:30–21:00), Pilar 48/29 (19:00–20:30).
// Neue Flags: talk_<id>_<stufe>_seen, talk_<id>_tod_seen; g5_cati_sack, g5_saoirse_surf, g5_shirin_hoops, g5_thandi_choir, g5_dom_filed,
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
    STORY.talkAt.push({ id, lid, spot, when, tag: "g5" + tag });
    (PLACES[id] = PLACES[id] || {})[tag] = when;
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
  ["bank", "main_street", ["town_north", 28, 20], AND(ON(5), H(10, 13))],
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
  ["fair", "quad", ["campus_core", 36, 31], AND(DAY(3), H(13.5, 17.5))],
  ["poster", "quad", ["campus_core", 36, 31], AND(DAY(2), H(15, 17))],
  ["fire", "bonfire_pit", ["commons", 48, 29], AND(DAY(5), H(19, 20.5))],
  ["market", "night_market", ["harbour", 31, 16], AND(DAY(6), H(18, 20))],
  ["minute", "quad", ["campus_core", 31, 34], AND(MONDAY2, H(7.5, 9))],
]);
SCHED("octavia", [
  ["fair", "quad", ["campus_core", 33, 31], AND(DAY(3), H(15.5, 16.75))],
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
    { when: (s) => !!s.flags[seen], jump: "again" },
    { label: "main" },
    ...LN(id, o.main),
    { flag: seen }, { time: o.time || 5 }, { end: true },
    { label: "meet" },
    ...LN(id, o.meet || MEET[id]),
    { jump: "main" },
    { label: "again" },
    ...LN(id, o.again),
    { time: 2 }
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
  if (lines) steps.push({ label: "tod" }, VIEW, ...LN(id, lines), { flag: seen }, { time: 3 });
  scene(k, { steps });
}
const RANK = (s) => { const p = PLACEMENT(s); return p.rank ? String(p.rank) : "somewhere near the bottom"; };
const REC = (s) => PLACEMENT(s).rec;
const WINS = (s) => PLACEMENT(s).wins;
const RANA_WON = (s) => PLACEMENT(s).rana === "won";      // Rowan hat Runde 1 gegen Rana gewonnen

// ═══════════ OPHELIA ═══════════ (Rare Hall, 2. Jahr; Victorias Schwester; nimmt alles wörtlich)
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
    { choice: [
      { text: "\"How did Victoria do?\"", steps: [
        "\"She played three. I didn't watch any of them.\" A pause. \"I happened to be standing in the doorway of Dome 2. Doorways are a place to stand.\"",
        LEARN("ophelia_x_doorway"),
        NOTE("ophelia", "Says she didn't watch her sister's placements. She was standing in the doorway of Dome 2 at the time."),
      ] },
      { text: "\"How do you know who I played?\"", steps: [
        "\"The results sheet is on the path. I read it. All of it.\" She frowns. \"Was that a joke? Meaning what?\"",
        LEARN("ophelia_habit", "ophelia_x_reads_lists"),
      ] },
      { text: "\"Rough afternoon.\"", steps: [
        "\"It was three games. Rough is when the boiler goes in January.\"",
      ] },
    ] },
  ],
  again: ["\"Supper's at six. Your lot eat at Mama Odalys's. Don't be late; she notices.\"", LEARN("odalys_x_kitchen_rules")],
});
TALK("ophelia", "day2", {
  main: [
    (s) => "\"You're on the board. " + RANK(s) + ".\" She says it the way other people say good morning. \"I read the whole board at quarter to eight. Every name. I wasn't looking for anyone in particular.\"",
    TELL("ophelia", "rowan_x_placement_record"),
    N("She says it a little too fast. Somewhere in the hundreds there is a Capulet who is not her."),
    LEARN("ophelia_x_reads_lists"),
    "\"Orientation. Did you go? The Charter part matters. The rest is people introducing themselves for an hour.\"",
    { choice: [
      { text: "\"The council president was something.\"", steps: [
        "\"Sterling? She said nothing wrong. That's her whole talent. I'd vote for her. I wouldn't eat with her.\"",
        LEARN("ophelia_x_on_octavia"),
      ] },
      { text: "\"I didn't make it.\"", steps: [
        "\"Then read the Charter. It's eleven pages. I'll know if you didn't.\"",
        N("She won't. She looks as if she would."),
      ] },
    ] },
  ],
  again: ["\"I'm not hovering. I'm standing. There's a difference and I'm on the right side of it.\""],
});
TALK("ophelia", "classes", {
  main: [
    { when: DAY(3), say: "ophelia", text: (s) => "\"First classes. " + (s.minutes < 780 ? "You've Practicum with Delgado at eleven-thirty." : "You had Practicum with Delgado.") + " She'll tell you your legs are weak. She's right. She's right about everybody's.\"" },
    { when: DAY(3), ...LEARN("rox_x_weak_legs") },
    { when: DAY(5), say: "ophelia", text: (s) => "\"Card Design with the Founder " + (s.minutes < 630 ? "this morning. He tells stories." : "this morning, if you went. He tells stories.") + " Write down the exercises; forget the stories.\"" },
    { when: DAY(5), ...LEARN("chuck_1") },
    "\"The second-floor tap in Rare Hall has been dripping since August. I fixed it this morning. Nobody asked who did. Good.\"",
    LEARN("ophelia_6", "ophelia_like_2"),
    NOTE("ophelia", "Fixed a dripping tap in Rare Hall herself, and was pleased that nobody asked who did it."),
    { choice: [
      { text: "\"You fix taps?\"", steps: [
        "\"Somebody has to. The porter's form takes nine days. A washer takes four minutes.\"",
      ] },
      { text: "\"I won't mention it.\"", steps: [
        "\"Good.\"",
        N("She almost smiles. Almost."),
        AFF("ophelia", 1, "You didn't make a fuss about the tap."),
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
        LEARN("ophelia_9", "ophelia_like_4", "ophelia_like_5"),
        NOTE("ophelia", "Asked which club she'd join, she didn't know. 'Something with tools, maybe.'"),
        AFF("ophelia", 1, "You asked what she would want."),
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
      { text: "Sit with her and say nothing.", steps: [
        N("You sit. Neither of you says anything for a while. Somebody across the fire is singing badly. It's the most comfortable silence you've had all week."),
        AFF("ophelia", 1, "You sat with her without making her talk."),
      ] },
      { text: "\"Want me to tell your sister you're here?\"", steps: [
        "\"No.\" Flat and immediate. \"She knows. It doesn't need saying, and it doesn't need saying by you.\"",
        LEARN("ophelia_dislike_4"),
        AFF("ophelia", -1, "You offered to speak to Victoria for her."),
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
    { when: HERE("ophelia", "town"), text: "Ophelia is coming down Main Street with a string bag: a tin of soup, a card of darning thread, a paper twist of tap washers." },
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
      { text: "\"Thanks for the tip.\"", steps: [
        "\"It isn't a tip. It's what happens if you don't.\"",
      ] },
    ] },
  ],
  again: ["\"Sleeves. Not singles.\""],
});
TALK("ophelia", "beach", {
  main: [
    "\"The whole Commons is at the cove. I can hear them from here.\" She doesn't seem to mind.",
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
        LEARN("brant_x_mimicked"),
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
MEET.cati = [
  { say: "cati", alias: "Girl with a mail satchel", text: (s) => "\"Wildcard! I caught your ferry's rope " + (s.day === 1 ? "this morning" : s.day === 2 ? "yesterday morning" : "the morning you came in") + ". Cati, campus post. If you've got a letter for home, give it to me. If you don't, I'll find you one.\"" },
  LEARN("cati_1", "cati_3"),
  TELL("cati", "rowan_x_wildcard"),
  MET("cati", "Cati Fagundes"),
];
TALK("cati", "post_placement", {
  main: [
    (s) => "\"Wildcard! Survived the domes, so?\" " + ["\"Nothing from three. Listen: the sea doesn't care and neither will anyone at home. Write anyway.\"",
      "\"One from three. Ah, it's a long year. Write home anyway, and leave the score out.\"",
      "\"Two from three! Respectable. Somebody at home will want that on a postcard.\"",
      "\"Three from three! The whole store heard it through the window. I'll put it on a postcard myself.\""][WINS(s)] || "\"Write home!\"",
    TELL("cati", "rowan_x_placement_record"),
    "\"First post goes out Wednesday on the boat. Anything for home comes through this window. I weigh it, I stamp it, I never read it. Postcards I read. Everybody knows that.\"",
    LEARN("cati_2", "cati_7"),
    { choice: [
      { text: "\"I'll write tonight.\"", steps: [
        "\"Liar. Everybody says tonight.\" She grins, chipped tooth and all. \"Wednesday, eight sharp, I'll be at the pier.\"",
      ] },
      { text: "\"Who would I write to?\"", steps: [
        N("She tilts her head. For a second the grin isn't quite there. Then it is."),
        "\"Somebody. There's always somebody. Even if it's only to say the food's good.\"",
      ] },
    ] },
  ],
  again: ["\"Wednesday! Eight sharp! The boat doesn't wait and neither do I!\""],
});
TALK("cati", "day2", {
  main: [
    "\"Board went up this morning and half the Commons came past my window to look at it. Nobody bought a thing. I sold one pencil.\"",
    (s) => "\"" + RANK(s) + ", so. Where I'm from we'd say a rank's an address, not a verdict. It's only where the post finds you.\"",
    LEARN("cati_9"),
    TELL("cati", "rowan_x_placement_record"),
    NOTE("cati", "Says a rank is only an address: 'where the post finds you'."),
    { choice: [
      { text: "\"Where are you from?\"", steps: [
        "\"The Halyard Isles. South and a bit west and a long way. Nine days by post, if the sea's in a good mood.\"",
        LEARN("cati_5", "cati_like_8"),
        "\"Ask me again some other time and I'll tell you about the harbor wall.\" She goes back to her sorting, pleased.",
        NOTE("cati", "Comes from the Halyard Isles: nine days by post."),
        AFF("cati", 1, "You asked about the Halyard Isles."),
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
        N("The sack is heavier than it looks and the hill is longer than it looks. Cati talks the whole way up and doesn't let go of her end once."),
        "\"There. Now you've carried the post, you're practically staff. Don't tell Imara; she'll want a receipt.\"",
        LEARN("cati_1", "cati_like_3", "imara_habit"),
        { flag: "g5_cati_sack" },
        NOTE("cati", "Carries the mail sack up the hill from every Wednesday and Saturday ferry."),
        AFF("cati", 1, "You helped carry the mail sack up the hill."),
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
    ] },
  ],
  again: ["\"Watch their thumbs. That's lesson one.\""],
});
TALK("cati", "bonfire", {
  main: [
    { when: HERE("cati", "fire"), text: "Cati has a tiny radio pressed to one ear and a skewer of something charred in her other hand." },
    { when: HERE("cati", "fire"), say: "cati", text: "\"The Reds are one up. Don't speak to me.\" A beat. \"Fine, speak. Quietly. I'm Old Row: bungalow eleven, past the rocks. We come to your fire because yours is better and we bring nothing.\"" },
    { when: HERE("cati", "fire"), ...NOTE("cati", "Lives on the Old Row, bungalow eleven. Follows the Reds, her islands' football club, on a bad radio.") },
    { when: HERE("cati", "fire"), ...LEARN("cati_6", "cati_like_5", "cati_x_old_row_eleven") },
    { when: HERE("cati", "fire"), choice: [
      { text: "\"Who are the Reds?\"", steps: [
        "\"Only the greatest football club in the Halyard Isles and the worst in the world. Both true. Shh.\"",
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
        { flag: "g5_cati_limpets" },
        AFF("cati", 1, "You let her feed you grilled limpets."),
      ] },
      { text: "\"Limpets?\"", steps: [
        "\"Your loss, landlubber. More for me.\"",
      ] },
    ] },
    { when: (s) => !HERE("cati", "market")(s), say: "cati", text: "\"Saturday post's in. Half of it's for Rare Hall, as ever. Off you go to town, Wildcard. The carts leave on the hour.\"" },
    { when: (s) => !HERE("cati", "market")(s), say: "cati", text: "\"When the lanterns go up on the customs yard tonight, find the limpet stall. Tell them Cati sent you. They'll charge you double.\"" },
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
        NOTE("cati", "Won two fish at net-whist off the net-menders while you watched."),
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
    "\"Nothing for you today. The sea's slow this week.\" She flicks through the bundle in her hand again anyway, to be sure.",
    { choice: [
      { text: "\"Thanks for checking twice.\"", steps: ["\"I always check twice. Once for you and once for the sea.\""] },
      { text: "\"Any post for me?\"", quiet: true, steps: [R("\"Any post for me?\""), "\"I just told you. Ask me tomorrow. Once.\""] },
    ] },
  ],
  again: ["\"Write home!\""],
});
TOD("cati", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"], [
  "\"Heard the first-years had a fire of their own last night, late, with a bottle going round and no radio. Truth or dare, was it?\"",
  "\"Don't tell me what anybody said. I carry the post; I don't read it.\" A grin. \"Postcards excepted.\"",
]);

// ═══════════ SAOIRSE ═══════════ (3. Jahr, Battle Team Nr. 2, wohnt im Bootshaus, barfuß)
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
  ],
  again: ["\"Go and eat. Mama Odalys will have something in a pot the size of a boat.\""],
});
TALK("saoirse", "day2", {
  main: [
    "\"Board's up, so. All the little first-years at the bottom like crabs in a bucket. I'm number two, did anyone tell you? It's a mildly funny accident.\"",
    LEARN("saoirse_4"),
    "\"Number one's away. She's always away. Her name's on the board anyway. That's how famous she is.\"",
    { choice: [
      { text: "\"Who's number one?\"", steps: [
        "\"Lilia Mann. Captain. My best friend, the poor thing.\" Lazy, fond. \"You'll hear her name forty times a day. You'll see her about once a year.\"",
        NOTE("saoirse", "Best friends with Lilia Mann, the captain."),
        LEARN("saoirse_x_lilia_best_friend", "lilia_x_captain", "lilia_x_number_one"),
      ] },
      { text: "\"How do you get to number two?\"", steps: [
        "\"I don't chase waves. I sit where they're going to be.\" She stretches. \"Works on people, too.\"",
      ] },
    ] },
  ],
  again: [N("\"Wildcard.\" Barefoot, unhurried, gone back to whatever she was watching.")],
});
TALK("saoirse", "classes", {
  main: [
    "\"Classes have started? I'll take your word for it. I slept through Lore & History in my first year and I'm told I learned a great deal.\"",
    "\"Ms. Kirishima writes me up for the shoes every month. We've a lovely relationship. She writes very neatly.\"",
    NOTE("saoirse", "Hasn't worn shoes on campus in three years. Ms. Kirishima writes her up for it monthly."),
    LEARN("saoirse_2", "saoirse_3", "hana_x_shoe_writeups"),
    { choice: [
      { text: "\"Why no shoes?\"", steps: ["\"Sand gets in them. Sand gets in everything. Why fight it, pet?\"", LEARN("saoirse_habit")] },
      { text: "\"Maybe wear them once.\"", steps: [
        "\"Shoes are a rule, pet, and I've a sort of an allergy.\" She wiggles her toes at you. \"Lectures about shoes give me a rash too.\"",
        LEARN("saoirse_habit", "saoirse_dislike_3"),
        AFF("saoirse", -1, "You lectured her about shoes."),
      ] },
    ] },
  ],
  again: ["\"If anyone asks, I was at the lecture. Spiritually.\""],
});
TALK("saoirse", "club_fair", {
  main: [
    { when: HERE("saoirse", "fair"), text: "Saoirse is sitting on the grass at the edge of the fair, barefoot, eating an apple, a little apart from all the folding tables. First-years keep drifting past her, looking for a Battle Team stall that is not there." },
    { when: HERE("saoirse", "fair"), say: "saoirse", text: "\"There's no stall for us, pet. Never has been. No tryouts, no sheet. The team's invite-only: the captain picks, and she doesn't pick off a folding table. She's not here, so you're stuck with me and an apple.\"" },
    { when: HERE("saoirse", "fair"), ...LEARN("lilia_x_invite_only") },
    { when: (s) => !HERE("saoirse", "fair")(s), say: "saoirse", text: "\"Did you go looking for our stall at the fair? Everybody does. Half the red jackets on the Quad walked it twice looking for us. There isn't one, pet. There never is.\"" },
    { when: (s) => !HERE("saoirse", "fair")(s), ...LEARN("lilia_x_invite_only") },
    "\"Captain's Pick. If she wants you, she'll come and find you. You'll know. Everybody will know.\"",
    LEARN("lilia_x_no_tryouts"),
    { choice: [
      { text: "\"What does she look for?\"", steps: ["\"Ask her. I've been asking for three years and she just smiles at me.\""] },
      { text: "\"Got another apple?\"", steps: [
        N("She produces one from a jacket pocket, polishes it on her rash vest and lobs it to you underhand."),
        "\"Good catch. That's a point in your favor. I don't keep the points, mind.\"",
        AFF("saoirse", 1, "You asked for an apple instead of a team place."),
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
    { when: HERE("saoirse", "bar"), say: "saoirse", text: "\"Josie runs this place. Josie's the nearest thing to a big sister I've got. Be nice to her, or be nowhere near me.\"" },
    { when: HERE("saoirse", "bar"), ...NOTE("saoirse", "Calls Josie, who runs The Mulligan, the nearest thing she has to a big sister.") },
    { when: HERE("saoirse", "bar"), ...LEARN("saoirse_x_josie_big_sister", "josie_1") },
    { when: (s) => !HERE("saoirse", "bar")(s), say: "saoirse", text: "\"Town Saturday. Go up Main Street, look at the card shop, weep at the prices, come down to the harbor and look at the sea. The sea's free.\"" },
    "\"Last cart's half nine. Miss it and you're walking. I've walked it barefoot. I don't recommend the bit with the gravel.\"",
  ],
  again: ["\"Mind the gravel.\""],
});
TALK("saoirse", "beach", {
  main: [
    { when: HERE("saoirse", "beach"), text: "Saoirse is standing ankle-deep with a battered longboard under one arm, squinting at the swell as if it were a hand she could read." },
    { when: HERE("saoirse", "beach"), say: "saoirse", text: "\"Surfing lesson, quarter past three, and you're early. You'll fall off. Everybody falls off. The trick is to think it's funny.\"" },
    { when: HERE("saoirse", "beach"), ...LEARN("saoirse_3") },
    { when: HERE("saoirse", "beach"), choice: [
      { text: "\"I'll try.\"", steps: [
        { time: 45 },
        N("You fall off eleven times. On the twelfth you stand for very nearly two seconds, and Saoirse whoops so loud that the lifeguard blows her whistle at both of you."),
        "\"Two seconds! That's two more than a fair few of the Battle Team. Don't tell them I said so.\"",
        { flag: "g5_saoirse_surf" },
        NOTE("saoirse", "Gave you a surfing lesson at Driftwood Cove. You stood for nearly two seconds."),
        LEARN("saoirse_like_1"),
        AFF("saoirse", 1, "You came out on the water with her."),
      ] },
      { text: "\"Maybe next time.\"", steps: ["\"No pressure. The sea'll be here. That's the one thing you can say for it.\""] },
    ] },
    { when: (s) => !HERE("saoirse", "beach")(s), say: "saoirse", text: "\"Beach day's over, so. Sunburnt first-years from here to the bungalows. I'd a lovely time.\"" },
  ],
  again: ["\"Again? Go on. The sea's in a good mood today.\""],
});
TALK("saoirse", "week2", {
  main: [
    "\"First week down. You're still here, so. That's the hard bit done.\"",
    "\"The printed sheet says I'm two. It always says I'm two. I'd frame it, but I've no wall that isn't a boat.\"",
    LEARN("saoirse_4", "saoirse_1"),
    { when: (s) => s.day <= 12 && !!s.flags["met_freya"], say: "saoirse", text: "\"Your Freya's having a party at the cove on Friday. I said I'd come. I always come to things on beaches.\"" },
    { when: (s) => s.day <= 12 && !!s.flags["met_freya"], ...LEARN("freya_x_cove_party") },
  ],
  again: [N("\"Wildcard.\" A lazy salute with two fingers, and she's back to watching the water.")],
});
TOD("saoirse", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"], [
  "\"I hear you lot played truth or dare round the fire last night, with candles. Brave.\"",
  "\"I'd have taken dare every time. Truth's only a dare with no running in it.\"",
  LEARN("saoirse_x_always_dare"),
]);

// ═══════════ PRIYA ═══════════ (Rare Hall, 2. Jahr, erste Reserve des Battle Teams, Bogenschützin; „Fair.“)
MEET.priya = [
  N("A long black braid, a leather archery guard on the left wrist, a red jacket with a blue collar and a gray-rimmed Battle Team pin."),
  { say: "priya", alias: "Girl with an archer's wrist guard", text: "\"Priya Raman. Second year, Rare Hall, Battle Team reserve.\" A breath before the rest. \"You're the Wildcard. I'd assumed the online rank was soft. We'll see.\"" },
  LEARN("priya_1"),
  TELL("priya", "rowan_x_wildcard", "rowan_x_online_handle"),
  MET("priya", "Priya Raman"),
  NOTE("priya", "Second-year Battle Team reserve and competitive archer. Even, direct, disciplined."),
];
TALK("priya", "post_placement", {
  main: [
    N("Priya finishes whatever she was counting under her breath before she looks up. Then she looks up properly."),
    (s) => "\"Vance. " + REC(s) + ".\" A breath. \"You played Rana in the first round.\"",
    TELL("priya", "rowan_x_placement_record"),
    { when: RANA_WON, say: "priya", text: "\"She'll replay it tonight, every turn. She always does. Did she play well?\"" },
    { when: RANA_WON, ...LEARN("rana_x_replays_losses") },
    { when: RANA_WON, choice: [
      { text: "\"She played very well.\"", steps: [
        "\"Good. She does.\"",
        N("Something in her face eases, and she doesn't seem to notice it has."),
        LEARN("priya_like_5"),
        AFF("priya", 1, "You spoke well of Rana."),
      ] },
      { text: "\"Not well enough.\"", steps: ["\"That's accurate. It's also unkind. Both can be true.\""] },
    ] },
    { when: (s) => !RANA_WON(s), say: "priya", text: "\"She beat you. Good.\" Then, quickly: \"Not good that you lost. Good that she won. You understand the difference.\"" },
    NOTE("priya", "Asked how Rana played in the placements before she asked anything about you."),
    LEARN("priya_x_rana_first"),
  ],
  again: ["\"Forty lengths. You count them or they don't happen.\"", LEARN("priya_x_forty_lengths")],
});
TALK("priya", "day2", {
  main: [
    (s) => "\"The board went up at quarter to eight. I was there at twenty to.\" A level look. \"You're " + RANK(s) + ". I'm a long way above you, and I'm not where I want to be either.\"",
    TELL("priya", "rowan_x_placement_record"),
    "\"First reserve. Gray rim on the pin. Willas Tann is in the seat I've earned. I've told him so to his face. I'm telling you so to yours.\"",
    NOTE("priya", "Believes Willas Tann holds the Battle Team seat she has earned, and says so to his face."),
    LEARN("priya_1", "priya_3"),
    { choice: [
      { text: "\"Then challenge him for it.\"", steps: [
        "\"I have asked to. Three times. The request goes up through the coach and comes back down from the captain.\" A breath. \"Declined.\"",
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
    ] },
  ],
  again: ["\"Again. You rushed the release.\" Then, less sharply: \"Not you. Habit.\""],
});
TALK("priya", "club_fair", {
  main: [
    { when: HERE("priya", "fair"), say: "priya", text: "\"We're not recruiting. We're informing. There's a difference, and Dom will explain it to you with a chart.\"" },
    { when: (s) => !HERE("priya", "fair")(s), say: "priya", text: "\"Forty-one people stopped at our table yesterday. Thirty-eight asked where the captain was. Three asked how to get better. I gave those three my training times.\"" },
    "\"If you want to train with us, the arena stands are open from three to six on weekdays. Sit, watch, don't heckle. That's the only sign-up there is.\"",
    { choice: [
      { text: "\"Did you join any clubs?\"", steps: ["\"Archery. I am the archery club, mostly. Two members and a target with a hole worn through the middle.\"", LEARN("priya_x_archery_club")] },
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
      { text: "Offer her a marshmallow.", steps: [
        "\"No, thank you.\" A breath. \"Yes. Thank you.\"",
        N("She toasts it with the same care she gives everything, turning it a quarter at a time, and eats it standing up."),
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
      { text: "\"Fair enough.\"", steps: ["\"Fair.\""] },
    ] },
  ],
  again: ["\"Breath. Anchor. Release.\" To the mirror, or the target, or to you."],
});
TALK("priya", "beach", {
  main: [
    "\"Everyone's at the cove. Good. The gym is empty and the range is mine.\"",
    "\"I don't mind beaches. I mind wasting a whole afternoon on purpose. Somebody once told me that was the point.\" She frowns. \"I'm still thinking about it.\"",
    LEARN("priya_8"),
  ],
  again: ["\"Vance.\" A nod. \"Fair.\""],
});
TALK("priya", "week2", {
  main: [
    "\"Printed sheet. I'm where I was last week. That isn't a failure, it's a plateau. Plateaus end.\"",
    "\"Dom has a spreadsheet that says I should be starting. I don't want a spreadsheet to give me the seat. I want the seat because I beat him for it.\"",
    LEARN("dom_2", "priya_dislike_6"),
    { choice: [
      { text: "\"You'll get there.\"", steps: [
        "\"Fair.\"",
        N("She almost smiles, and catches it."),
      ] },
      { text: "\"Maybe the spreadsheet's wrong.\"", steps: ["\"It might be. I'd rather lose to a better player than win on a number.\""] },
    ] },
  ],
  again: ["\"Training's at three.\""],
});
TOD("priya", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"]);

// ═══════════ WREN ═══════════ (3. Jahr Game Design, lebt im Design Lab; Chucks Lieblingsschülerin)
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
  ],
  again: ["\"Hold this. By the edges.\" She hands you a card, then forgets she did."],
});
TALK("wren", "day2", {
  main: [
    "\"Was there an orientation? I think I was in it. Chuck waved at me from the stage and I waved back with a scalpel. People moved away from me after that.\"",
    "\"What day is it? No, don't tell me. I'll lose the thread.\" A pause. \"Tell me.\"",
    { choice: [
      { text: "\"Tuesday. The second day of term.\"", steps: [
        "\"Oh no.\" A longer pause. \"Thank you. That was kindly done. People usually say it like a diagnosis.\"",
        LEARN("wren_like_6"),
        AFF("wren", 1, "You told her what day it was, kindly."),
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
    "\"He calls me his best student. I wish he wouldn't. It's an excuse not to explain anything.\"",
    NOTE("wren", "Chuck calls her his best student. She dislikes it: 'an excuse not to explain anything'."),
    LEARN("wren_2", "wren_dislike_5"),
    { choice: [
      { text: "\"Explain something, then.\"", steps: [
        "\"Hmm.\" She holds up a half-cut card. \"This one costs two. It should cost three. Not because it's strong. Because winning with it should feel like you paid for it.\"",
        LEARN("wren_like_2"),
        AFF("wren", 1, "You asked her to explain instead of calling her clever."),
      ] },
      { text: "\"You probably are, though.\"", steps: ["\"Mm.\" She goes back to cutting, a little more slowly. \"That's what everyone says just before they stop listening.\""] },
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
    { when: H(17, 24), choice: [
      { text: "\"Come down to it.\"", steps: ["\"Mm. Loud.\" She weighs it honestly. \"Next one. Bring me back a marshmallow and tell me how the fire felt. Not looked. Felt.\"", LEARN("wren_dislike_6")] },
      { text: "Leave her to it.", steps: [N("She doesn't notice you go. On the way out you see she has drawn the glow from the window three times, each one warmer.")] },
    ] },
  ],
  again: ["\"Orange. Everything's orange tonight.\" She hums."],
});
TALK("wren", "town", {
  main: [
    "\"Town? Oh. No. Town is very far away. Two miles, I'm told. I'll take their word for it.\"",
    LEARN("wren_8"),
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
      { text: "\"Which half is usually true?\"", steps: ["\"The half you'd least expect.\" She stops cutting. \"That's not a riddle. It's just how he is.\""] },
      { text: "\"Will you be there?\"", steps: ["\"I'm always there. I put the kettle on. Nobody else knows which kettle.\"", LEARN("wren_x_story_hour_kettle")] },
    ] },
  ],
  again: ["\"Which half. Remember.\""],
});
TOD("wren", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"]);

// ═══════════ SHIRIN ═══════════ (3. Jahr, Rare Hall, Tutor Desk der Bibliothek; „Okay — so what do we know?“)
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
      { text: "\"The first one.\"", steps: ["\"Nerves. Everybody's first game is nerves. That isn't a skill problem; it's a stomach problem.\""] },
      { text: "\"None of them.\"", steps: ["\"Then you're lying or you're lucky, and I can't tutor either.\" She laughs, easily."] },
      { text: "\"All of them.\"", steps: ["\"Good answer! Wrong, but good. Come and see me when classes start.\""] },
    ] },
    N("She writes something on an index card from the steel ring on her belt and clips it back without letting you see."),
    NOTE("shirin", "Wrote something about you on an index card from the ring on her belt."),
    LEARN("shirin_2"),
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
TALK("shirin", "classes", {
  main: [
    { when: DAY(3), say: "shirin", text: "\"First classes! You had Lore with Professor Ashdown? She'll make you love a dead king by Friday. Resist. Or don't; it's good for your grade.\"" },
    { when: DAY(5), say: "shirin", text: "\"Card Design with the Founder! Did you understand any of it? Good. Neither did I, my first year, and I passed with an A.\"" },
    { when: PLAN("shirin", "gym"), say: "shirin", text: "\"Yes, I'm at the gym. Thinking is a full-body activity. That's science. Probably.\"" },
    "\"Ranked match for me on Saturday. No, I don't want to talk about it. Ask me about your homework.\"",
    LEARN("shirin_x_ranked_silence"),
    { choice: [
      { text: "\"Good luck on Saturday.\"", steps: ["\"I said I didn't want to talk about it.\" A pause. \"Thank you.\""] },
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
    "\"Beach day. I'm working. I'll go down at four and get sunburned for exactly one hour, like a responsible adult.\"",
    "\"Somebody has to be here for the ones who panic on a Sunday. There's always one. Sometimes it's me.\"",
    LEARN("shirin_x_sometimes_panics"),
  ],
  again: ["\"Four o'clock. One hour. Then sunburn.\""],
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
      { text: "\"Forty points. Got it.\"", steps: ["\"Write it on your hand. People who write it on their hand pass.\""] },
    ] },
  ],
  again: ["\"Forty points! Attendance!\""],
});
TOD("shirin", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"]);

// ═══════════ IMARA ═══════════ (3. Jahr Game Design, Rare Hall, Schatzmeisterin des Councils; Quittungen)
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
    { choice: [
      { text: "\"What kind of jobs?\"", steps: [
        "\"Kitchen shifts at Mama's, sorting at the card shop, crew for events. About twenty credits a day. Sometimes more. Mostly not.\"",
        NOTE("imara", "Runs the money side of the job board: kitchen shifts, card-shop sorting, event crew, about twenty credits a day."),
      ] },
      { text: "\"Why the same day?\"", steps: [
        "\"Because a job done today is owed today.\" She says it like a line she has said many times and still believes. \"Waiting for your money is a cost, and you didn't agree to pay it.\"",
        LEARN("imara_like_4"),
        AFF("imara", 1, "You asked her to explain, and listened."),
      ] },
    ] },
  ],
  again: ["\"Receipts!\" Warmly, over her shoulder."],
});
TALK("imara", "day2", {
  main: [
    "\"Did you hear me at orientation? Credits, fines, the job board. Eleven minutes. Three people took notes. I counted.\"",
    "\"New slips go up on Monday mornings. What's left from last term nobody wanted, and nobody wanted it for good reasons.\"",
    { choice: [
      { text: "\"How do I get paid?\"", steps: [
        "\"Do the work, then come to my table the same day. Sign there, and there. I count it into your hand. There is no other way, so please don't ask for one.\"",
        NOTE("imara", "Pays out on the day, in exact change, and makes you sign twice."),
        LEARN("imara_2"),
      ] },
      { text: "\"Twenty credits isn't much.\"", steps: [
        "\"No.\" She says it kindly, and doesn't argue. \"But it's the same twenty for a gray collar as for a white one. That part I'm proud of.\"",
        LEARN("imara_like_2"),
        AFF("imara", 1, "You were honest about money with her."),
      ] },
    ] },
  ],
  again: ["\"Sign there, and there.\""],
});
TALK("imara", "classes", {
  main: [
    "\"Classes have started, so the clubs are back with the second drafts of their budgets. Better. Still wrong.\"",
    "\"Most cards cost the wrong amount, you know. I'm studying Game Design to fix that. Slowly. With a ledger.\"",
    NOTE("imara", "Studies Game Design to build resource systems; thinks most cards cost the wrong amount."),
    LEARN("imara_6"),
    { choice: [
      { text: "\"Which card costs the wrong amount?\"", steps: [
        "\"Treasure Chest. Everybody plays it, nobody counts what it costs them in tempo. I have a spreadsheet.\" She pauses. \"Dom has a better one. Don't tell him I said so.\"",
      ] },
      { text: "\"Show me the ledger?\"", steps: ["\"No.\" Pleasantly, immediately. \"You may see your own line. Nobody sees anybody else's. That's the whole trick.\"", LEARN("imara_5")] },
    ] },
  ],
  again: ["\"Better. Still wrong.\" She's talking to the column, not to you."],
});
TALK("imara", "club_fair", {
  main: [
    { when: HERE("imara", "fair"), text: "Imara sits at a folding table between two stalls with a cash box, a ledger and a rubber stamp, like a customs post on a busy border." },
    { when: HERE("imara", "fair"), say: "imara", text: "\"Every stall here was paid for by somebody, and I'd like to know by whom. So far: the theater, the swim squad, and one megaphone, which is not a club.\"" },
    { when: (s) => !HERE("imara", "fair")(s), say: "imara", text: "\"The fair, in numbers: fourteen stalls, eleven receipts, one megaphone confiscated, and a raffle nobody admits to. I'll find the raffle.\"" },
    { choice: [
      { text: "\"Any work going?\"", steps: [
        "\"Ask Pilar. She hires, I pay. If she likes you, you'll be on her list before you've finished asking.\"",
        NOTE("pilar", "Hires the paid crew for every event; Imara pays them."),
        LEARN("pilar_2", "pilar_6"),
      ] },
      { text: "\"Who's winning, the clubs or you?\"", steps: ["\"The ledger.\" Deadpan, writing. \"The ledger always wins. I'm only its secretary.\""] },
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
    "\"Yes, I know it's beach day. I've been. Twenty minutes. I counted the umbrellas and came back.\"",
  ],
  again: ["\"Six o'clock. Kitchen. Tell your bungalow.\""],
});
TALK("imara", "week2", {
  main: [
    "\"Monday slips are up. Kitchen, sorting, and crew for the stream on Tuesday night. Pilar's list, my pay.\"",
    { when: (s) => s.day <= 9 && !!s.flags["met_teobalt"], say: "imara", text: "\"There's a cake in the council chamber on Tuesday at four, for your Teobalt. I've budgeted it. It's a small cake, and it is fully accounted for.\"" },
    { when: (s) => s.day <= 9 && !!s.flags["met_teobalt"], ...LEARN("teobalt_x_birthday") },
    { choice: [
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
MEET.thandi = [
  N("A tall girl with a razor-cut part in very short hair, holding a green sign-out book against her chest like a hymnal."),
  { say: "thandi", alias: "Tall girl with a sign-out book", text: "\"Thandi Mokoena. Junior warden, Spectral Tower. If you're taking anybody under eighteen anywhere, you sign here first and tell me when you'll have her back.\"" },
  MET("thandi", "Thandi Mokoena"),
  NOTE("thandi", "Spectral Tower's junior warden. Keeps the sign-out book for the under-age residents."),
  LEARN("thandi_1"),
];
TALK("thandi", "post_placement", {
  main: [
    "\"One fourteen-year-old, three placement games, three wins, and she apologized after every one of them. I've written that down. Not the wins. The apologies.\"",
    LEARN("georgie_x_placement", "georgie_habit", "thandi_habit"),
    "\"You're Commons. You've no business with my book unless you're taking her somewhere. Are you?\"",
    TELL("thandi", "rowan_x_commons"),
    { choice: [
      { text: "\"No.\"", steps: ["\"Good. Then we can just talk.\" A calm, closed-mouth smile. \"It makes a change.\""] },
      { text: "\"Maybe someday.\"", steps: [
        "\"Then someday you sign, and you tell me when you'll have her back.\" She taps the book. \"'Back by when?' is the whole of my job.\"",
      ] },
    ] },
  ],
  again: ["\"Back by when?\" She asks it of the door, not of you."],
});
TALK("thandi", "day2", {
  main: [
    { when: HERE("thandi", "lab"), text: "Thandi is at a drafting table in the Design Lab, the green book open beside her prototype as if either might need her at any moment." },
    "\"She's on the board. One hundred and seventh, because the placements went in order and she was first. Somebody on the lawn called that showing off.\" A pause. \"I'd like his name.\"",
    LEARN("georgie_x_placement", "thandi_x_guards_georgie"),
    "\"My thesis is a game where nobody is eliminated. My professors call that a lack of tension. I call it a thesis.\"",
    NOTE("thandi", "Her thesis is a card format in which nobody is eliminated; her professors keep marking down its 'tension'."),
    LEARN("thandi_3"),
    { choice: [
      { text: "\"How does anyone win?\"", steps: ["\"By passing five tests. Nobody has to lose for you to pass one.\" A late, deadpan beat. \"Yes, it's very dull to lose to. I've been told.\"", LEARN("thandi_deck")] },
      { text: "\"Sounds like a kind game.\"", steps: [
        "\"Kind isn't the word they use.\" She seems pleased all the same. \"Write it down. I'll quote you at my review.\"",
        AFF("thandi", 1, "You liked the idea of a game nobody has to lose."),
      ] },
    ] },
  ],
  again: ["\"Write it down.\""],
});
TALK("thandi", "classes", {
  main: [
    "\"First classes. She has hers, I have my thesis, and at eight o'clock we both have a bedtime. Only hers is enforced.\"",
    LEARN("georgie_x_bedtime"),
    "\"Netball on weekends, staff and students. Goal defense. I am not a gracious loser, and I've stopped apologizing for it.\"",
    NOTE("thandi", "Plays goal defense for the staff-and-student netball side, and is a furious loser."),
    LEARN("thandi_4", "thandi_dislike_5"),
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
        { flag: "g5_thandi_choir" },
        AFF("thandi", 1, "You signed up for her choir."),
      ] },
      { text: "\"I can't sing.\"", steps: ["\"Neither can half the altos. We sing anyway. It's the only rule.\""] },
      { text: "\"I'll think about it.\"", steps: ["\"Write it down. That's how thinking turns into Saturday.\""] },
    ] },
    { when: (s) => !HERE("thandi", "fair")(s), say: "thandi", text: "\"Two new altos from the fair, and a tenor who thinks he's a baritone. A good afternoon.\"" },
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
      { text: "\"Dragons and cocoa sounds all right.\"", steps: ["\"It does, doesn't it.\" Softer. \"I'll tell her a first-year said so. She'll pretend not to care.\""] },
    ] },
    { when: (s) => s.minutes < 1020, say: "thandi", text: "\"Town Saturday. The lodge, nine till noon, with the book. Anybody taking her down to Main Street signs first.\"" },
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
        LEARN("thandi_like_7", "thandi_x_infirmary_rota"),
        AFF("thandi", 1, "You noticed she is still on duty."),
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
    "\"Club Fair, Wednesday, on the Quad. Stalls round the fountain, demonstrations on the steps at half past three, sheets close at five. Trust me, it will be beautiful.\"",
    LEARN("pilar_habit"),
    { choice: [
      { text: "\"What is it like right now?\"", steps: ["\"On fire.\" Brightly. \"Metaphorically. Mostly.\""] },
      { text: "\"Need a hand?\"", steps: [
        "\"Always! Find me on Wednesday. I'll have forgotten I said yes, and then I'll remember, and then you're hired.\"",
        AFF("pilar", 1, "You volunteered without being asked."),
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
TALK("pilar", "classes", {
  main: [
    { when: AND(DAY(3), H(13.5, 14.5)), say: "pilar", text: (s) => "\"An hour to go. Fourteen stalls, three missing tables, and a first-year rep holding my clipboard who has already found two of them." + (s.flags["met_teobalt"] ? " Teobalt. I love him." : " I love him.") + "\"" },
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
      { text: "\"Take the night off.\"", when: HERE("pilar", "market"), steps: ["\"I am.\" She tucks the clipboard under her arm, where you can still see it."] },
      { text: "\"What's good here?\"", when: HERE("pilar", "market"), steps: [
        "\"The paella at the far end. It's wrong, all of it, and I eat there every time so I can argue with it.\"",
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
      { text: "\"You and Bex don't get on?\"", steps: ["\"We started the stream together.\" Bright again, instantly. \"Now we compete for every story. It's very healthy. Trust me.\"", LEARN("pilar_5")] },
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
    { choice: [
      { text: "\"Do you know everybody's rank?\"", steps: [
        "\"Yes. It saves time.\"",
        NOTE("octavia", "Remembers every student's name, dorm and rank, and uses them."),
        LEARN("octavia_4"),
      ] },
      { text: "\"Thanks for the bungalow.\"", steps: ["\"Noted.\" A beat. \"It was the least bad allocation available. That isn't modesty. It's a fact.\"", LEARN("octavia_habit", "octavia_x_room_allocation")] },
    ] },
  ],
  again: ["\"Vance.\" A nod. She is already reading the next page."],
});
TALK("octavia", "day2", {
  main: [
    "\"Orientation went as planned, which is the most one can say of anything.\"",
    "\"If you missed the council's part, it's three sentences: petitions at noon, sessions on Mondays and Thursdays, and nothing in student life happens without a signature. Mine.\"",
    LEARN("octavia_1"),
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
    ] },
  ],
  again: ["\"Noted.\" She does not slow down."],
});
TALK("octavia", "classes", {
  main: [
    "\"Card Design with the Founder this morning, if you are a first-year who attended. He'll have told you a story. Treat the story as fiction and the exercises as fact.\"",
    LEARN("chuck_1"),
    "\"I designed my deck's core mechanic in my second year. He still mentions it, with mixed feelings. So do I.\"",
    NOTE("octavia", "Designed her own deck's core mechanic as a second-year project; Chuck mentions it with mixed feelings."),
    LEARN("octavia_3"),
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
    "\"Join what you like. The Battle Team takes no sign-ups. The captain isn't here to explain why, which is exactly how she prefers it.\"",
    LEARN("lilia_x_no_tryouts"),
    { choice: [
      { text: "\"Which club did you join?\"", steps: [
        "\"The council.\" A pause. \"That was a joke. I'm told one recognizes them by the pause.\"",
      ] },
      { text: "\"You don't like the captain?\"", steps: ["\"She is the one person on this island I've never needed to manage.\" She closes the folio. \"That's the highest thing I say about anybody.\"", LEARN("octavia_x_on_lilia")] },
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
      { text: "\"Do you ever not work?\"", steps: [
        N("She considers the question for an unusually long time."),
        "\"Noted.\"",
      ] },
    ] },
    { when: (s) => !HERE("octavia", "cafe")(s), say: "octavia", text: "\"Saturday. Town is for people with nothing to file. Enjoy it on my behalf.\"" },
  ],
  again: ["\"Sit, if you're sitting.\""],
});
TALK("octavia", "week2", {
  main: [
    { when: (s) => s.day <= 10, say: "octavia", text: "\"The registration deadline is Wednesday evening. Lists countersigned at the clerk's desk, or ten ranks' penalty. I don't make exceptions. I rarely need to; nobody asks twice.\"" },
    { when: (s) => s.day > 10, say: "octavia", text: "\"Your list is countersigned, I assume. If not, you have already lost ten ranks and the reason why.\"" },
    { when: MET_("dom"), say: "octavia", text: "\"You've met the vice-captain. Mr. Achterberg will give you your numbers. Believe them. I always have.\"" },
    { when: MET_("dom"), ...LEARN("dom_5") },
  ],
  again: ["\"Vance.\" A glance at the folio. \"Noted.\""],
});
TOD("octavia", ["post_placement", "day2", "classes", "club_fair", "town", "week2"]);

// ═══════════ DOM ═══════════ (3. Jahr, Spectral, Vize-Kapitän; Statistik; „Objectively“)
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
    "\"Come back when you have thirty. Then I can tell you something true.\"",
    { choice: [
      { text: "\"Tell me something now.\"", steps: [
        "\"Objectively?\" He adjusts his glasses. \"You played faster when you were ahead. Most people do. It's a leak.\"",
        LEARN("dom_habit"),
        WITNESS(["dom", "rowan"], "rowan_x_faster_when_ahead"),
        NOTE("dom", "Says you play faster when you're ahead: 'a leak'."),
      ] },
      { text: "\"Why do you care?\"", steps: ["\"I care about the team. The team is drawn from the ladder. You are on the ladder. It follows.\"", LEARN("dom_like_7")] },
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
TALK("dom", "classes", {
  main: [
    { when: HERE("dom", "arena"), say: "dom", text: "\"Practice. The stands are open. Watch the reserves' mulligans; you'll learn more from their mistakes than from our wins.\"" },
    { when: (s) => !HERE("dom", "arena")(s), say: "dom", text: "\"First week of classes. The coach will have timed you in Practicum. Ask her for your numbers. She keeps them on a clipboard I designed.\"" },
    { choice: [
      { text: "\"Who's the best on the team?\"", steps: ["\"The captain. That isn't an opinion.\" A pause. \"Second is Flynn, who does not wear shoes. I have no theory for it.\"", LEARN("lilia_x_captain", "lilia_x_number_one", "saoirse_4")] },
      { text: "\"What's your deck?\"", steps: [
        "\"Endgame Study. Chess pieces. I play the board game too, over the board, at master level. It's quieter, and nobody shuffles.\"",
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
    { when: HERE("dom", "fair"), say: "dom", text: "\"We don't have a stall and we don't take sign-ups. The team is invitation-only; the captain picks. Every red jacket on this Quad wants in, so I watch the Quad. Give me your name and your record and I'll file both.\"" },
    { when: HERE("dom", "fair"), ...LEARN("lilia_x_invite_only") },
    { when: (s) => !HERE("dom", "fair")(s), say: "dom", text: "\"Yesterday forty-one people asked me where our stall was. Nine gave me a record, two of them invented. I've filed those separately, under 'optimism'.\"" },
    { choice: [
      { text: "\"File my name, then.\"", when: (s) => !s.flags["g5_dom_filed"], steps: [
        "\"Noted. Filed.\" He writes it. \"It won't make her pick you. It will make me watch you.\"",
        { flag: "g5_dom_filed" },
        NOTE("dom", "Filed your name and record at the Club Fair. 'It will make me watch you.'"),
      ] },
      { text: "\"Why no tryouts?\"", steps: [
        "\"Because the captain decided so.\" He adjusts his glasses. \"I disagree with exactly one of her decisions. It isn't that one.\"",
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
        N("He adjusts his glasses and says nothing for a moment, which, you are beginning to learn, is a great deal for him."),
        "\"Perhaps at nine.\"",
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
      { text: "\"Will you go through a loss with me?\"", steps: [
        "\"Bring me the log. Turn by turn. If it's complete, yes.\"",
        N("He says it as if it were a small thing. It plainly isn't; he has a list of people he says that to, and it is short."),
        TELL("dom", "rowan_x_replays_losses"),
        { flag: "g5_dom_review" },
        AFF("dom", 1, "You asked to review your own losses."),
      ] },
      { text: "\"It felt right at the time.\"", steps: ["\"'It felt right' is not a reason.\" Mildly. \"It is the sound a reason makes when it isn't there.\"", LEARN("dom_dislike_1")] },
    ] },
  ],
  again: ["\"Mulligans.\""],
});
TOD("dom", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"]);

// ═══════════ KENJI ═══════════ (2. Jahr, Rare Hall, Stammspieler; spielt vierzehn Stunden am Tag; „GG“)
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
    { choice: [
      { text: "\"Forty-one games?\"", steps: [
        "\"Forty-two, if you count the one I conceded to go and eat. I ate, so.\"",
        NOTE("kenji", "Plays something like fourteen hours a day and logs every game."),
      ] },
      { text: "\"Want a game?\"", steps: ["\"Can't. Queue pops in four minutes. Talk while I side-deck?\" He's already side-decking."] },
    ] },
  ],
  again: ["\"GG.\" He doesn't look up."],
});
TALK("kenji", "day2", {
  main: [
    "\"Ranked's open. Everybody wants a game today. I've had nine challenges since quarter to eight. Seven were first-years who want to say they played me.\"",
    "\"Fine by me. Data's data.\"",
    { choice: [
      { text: "\"Me too, then.\"", steps: ["\"Can't. Twenty-place rule. Climb about eighty places and I'm all yours.\" He means it as encouragement. It almost sounds like it."] },
      { text: "\"What's the best deck right now?\"", steps: [
        "\"Whatever beats the captain. Nobody knows what that is.\" He taps faster. \"I've logged every Pro League game she's played. My notes stop around turn four. 'Unclear why this works.'\"",
        NOTE("kenji", "Has logged every Pro League game the captain has played; his notes stop around turn four."),
        LEARN("kenji_9", "lilia_7"),
      ] },
    ] },
  ],
  again: ["\"Queue's up. GG.\""],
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
        LEARN("kenji_like_1"),
        AFF("kenji", 1, "You asked about an interaction nobody has found yet."),
      ] },
    ] },
  ],
  again: ["\"Nobody's tried that.\" To the cards, not to you."],
});
TALK("kenji", "club_fair", {
  main: [
    "\"The fair? Dom's running the table. He put my game count on the leaflet. Then he took it off. Said it frightened people.\"",
    "\"I don't do clubs. Clubs are queue time with snacks.\"",
    LEARN("kenji_dislike_2"),
  ],
  again: ["\"GG.\""],
});
TALK("kenji", "bonfire", {
  main: [
    "\"Bonfire? Down at the Commons? Yeah, heard. Can't hear the queue over singing, so.\"",
    "\"Rana comes up after midnight anyway. We scrim. She's the best builder I know; I said that already. It's still true.\"",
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
      { text: "\"Take the day off.\"", steps: [
        N("He looks at you as if you'd suggested he stop breathing for a while, just to see."),
        "\"And do what?\"",
        LEARN("kenji_7"),
        N("He seems to wait for an answer. Then he queues again before you can give one."),
      ] },
      { text: "\"How's the streak?\"", steps: ["\"Eleven. Twelve.\" A click. \"Eleven.\""] },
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
    "\"Printed sheet. Week one: sixty-three games, fifty-one wins. Not enough.\"",
    "\"Rana's climbing. Watch her. Nobody's watching her. That's a mistake people are going to make for about a month.\"",
    LEARN("rana_x_week1_rise"),
    { choice: [
      { text: "\"I'm watching her.\"", steps: ["\"Good. GG.\" From Kenji, that is practically a medal.", AFF("kenji", 1, "You treat Rana as a real player."), LEARN("kenji_like_5")] },
      { text: "\"Fifty-one from sixty-three is good.\"", steps: ["\"It's good for a person.\" He doesn't elaborate."] },
    ] },
  ],
  again: ["\"Watch Rana.\""],
});
TOD("kenji", ["post_placement", "day2", "classes", "club_fair", "bonfire", "town", "beach", "week2"]);

})(defineWorld, defineScene);</script>
