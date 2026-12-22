<script>/* 71-q-nathan.js */
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
// FIGUREN-QUEST: NATHAN — „The Evidence“ (QUESTS.md › Nathan; Rahmen 70-quests.js; Heft: 71-q-nathan-case.js, STORY.casebook)
// Erste Quest der Gruppe 1; Vorbild für die übrigen: Dateien 71-q-<id>.js, Szenen q_<id>_…, Flags/Vars q_<id>_…, nur die
// Schnittstellen STORY.quest / QUEST.* / STORY.casebook. KEIN Questlog, keine Toasts: Termine nur im Kalender (window.ppDatesExtra),
// sonst erinnern Figuren im Gespräch (STORY.talkExtra) an Einzelheiten.
//
// ZEITFENSTER: Start nur an Tag 13–25 (window). Bis Tag 25: Nathan fällt in jedem Lauf (Bibel HOSTS._common.victims), ab Tag 26 beginnt
//   seine Quest nicht mehr. Ab Tag 13: Der Fall setzt voraus, dass Nathan seine Rares in Woche zwei verloren hat (w2_brant, Tag 8–12)
//   und Brant schon mehrere Freitagsseiten von Tomi genommen hat. Gideons Schuldscheine (Bibel-Bond ab Tag 15) erst ab Tag 15.
//
// ABLAUF (Stufen über QUEST.stage, intern):
//   1  q_nathan_start (Bungalow 7 oder seine Veranda, 21:00–23:00, Nathan wach): neue Seite „CARDS“. Der Fall ist offen bis zum nächsten
//      Freitag, an dem Brant Tomis nächste Seite holt (vars.q_nathan_due; mindestens zwei Tage). Spuren als Gesprächsoptionen bei den
//      Figuren selbst (Entscheidungsraum, mehr Wege als Zeit; jede kostet ausdrücklich Zeit):
//        Trixie (moth), Ed (ed; Karte kam aufs Kissen zurück: tobias_6), Sammy (sammy; „the dark“, in Wahrheit Brants „Tausch“ in
//        Woche zwei, Bibel AGENDA Tag 8/12), Hedda (hedda; Petition), Tomi (tomi; Binderlücken, gegen Nathans Schuld oder einen Tipp;
//        hat Sammys Tausch gesehen), Dex (dex; braucht einen ehrlichen Grund), Mama Odalys (Flag q_nathan_mama: der Satz, der das Ende ändert),
//        Gideon (gideon; erst nach einem Hinweis von Tomi oder Dex, ab Tag 15; Rowan kann Diskretion versprechen: q_nathan_gid_promise).
//      Bei Nathan: „How's the case?“ (q_nathan_check) erinnert an offene Spuren und öffnet ab zwei Spuren das Ordnen.
//   2  q_nathan_order (über Nathan, sonst von selbst am Vorabend des Freitags oder später in den Commons, 19:00–23:00): Rowan liest
//      Nathan seine Seiten vor und ordnet sie (eine Zeile je Karte, Blockbuchstaben, Farben statt Wörter); Nathan nimmt an oder wirft um.
//      Schwache Zeilen: Sammys (falls nicht berichtigt: „the dark“, kein Tag, kein Ort), Nathans eigene Rares (er hat „DEAL“ gesagt) –
//      Nathan streicht sie selbst, wenn Rowan es anspricht. Berichtigt: Sammys Zeile bleibt als SOMEBODY oder fliegt auf seinen Wunsch
//      raus. Hat Rowan keine Karten-Spur, trägt Nathan Tomis Freitagsseite selbst ein (er hat sie gesehen; q_nathan_thin). Gideon: rein oder raus. nathan_8 als einziger leiser Satz (ab Stufe Friend). Dann der Weg (vars.q_nathan_route):
//        tavita  → Rowan bringt Tavita das Heft (Gesprächsoption bei Tavita; q_nathan_tavita), Rückgabe zwei Tage später auf der Row.
//        bex     → Rowan fragt Bex (q_nathan_bex), Sendung am nächsten Di/Fr (q_nathan_air, Kalender), Rückgabe am Tag danach auf der Row;
//                  verpasst Rowan den Abend, war Nathan allein auf Sendung und erzählt es (q_nathan_air_heard).
//        charter → Herausforderung mittags auf den Terraces (q_nathan_challenge), Brant verschiebt auf den nächsten Werktag (Kalender);
//                  q_nathan_charter: Rowan spielt (Einsatz: seine beste Karte gegen alle Karten im Heft) ODER Nathan spielt und Rowan sieht
//                  von der Bank zu (Ergebnis nach Rowans Rat: q_nathan_coached). Sieg → Rückgabe sofort; Niederlage → Heft an Tavita.
//   3  Weg läuft (Heft bei Tavita / Sendung gebucht / Herausforderung gesprochen).
//      KEINE SACKGASSE (die Quest hält sonst alle anderen Quests und Nathans Fall auf): Tut Rowan drei Tage nach der Wahl nichts (Charter:
//      dazu mindestens zwei Werktags-Mittage ohne Cup, LUNCHES), oder
//      kommt er nicht zum Charter-Termin (ein Tag Luft), bringt Nathan das Heft selbst zu Tavita (q_nathan_stall, Weg tavita).
//   4  q_nathan_return (Row nach dem Abendessen, 18:30–23:00, ab vars.q_nathan_ret_day, oder direkt nach dem Charter-Sieg): Brant gibt die Karten einzeln zurück,
//      Nathan liest jeden Namen aus dem Heft. Leise (nur mit q_nathan_mama): Brant spielt zum ersten Mal nicht (brant_5), legt Nathans Rares
//      dazu. Nathan schreibt „CASE CLOSED. I WAS RIGHT.“ und trägt Rowan hinten ein: „THE ONE WITNESS I TRUST“ (Andenken). QUEST.finish.
//   FASSUNG „BRANT FÄLLT“ (QUESTS.md): Setzt die Akt-2-Logik das Bibel-Flag brant_hollowed, solange die Quest läuft und die Karten noch
//      nicht zurück sind, spielt q_nathan_fallen statt der Wege (Karten über Tavita nach dem Heft verteilt; Dex wirft Brants Anhang hinaus;
//      Ward B, „CASE CLOSED“ / „NOBODY WON“). Heute setzt niemand das Flag (Akt 2 nicht gebaut): OPEN O-137.
// GELESEN: w2_brant (scenesDone), nathan_brant_backed/warned/alone/shrugged, met_*, Bibel-Flag brant_hollowed, Wissen nathan_x_narrates_hand.
// NEUE FLAGS: q_nathan_mama, q_nathan_gid_lead, q_nathan_gid_promise, q_nathan_gid_broke, q_nathan_dex_shut, q_nathan_tomi_paid,
//   q_nathan_hedda_signed, q_nathan_page_lost, q_nathan_read_fast, q_nathan_rowan_plays, q_nathan_nathan_plays, q_nathan_coached,
//   q_nathan_challenged, q_nathan_tavita_given, q_nathan_bex_booked, q_nathan_aired, q_nathan_won, q_nathan_lost, q_nathan_quiet,
//   q_nathan_loud, q_nathan_rematch, q_nathan_fallen, q_nathan_ward_with, q_nathan_thin, q_nathan_stalled; Vars q_nathan_due,
//   q_nathan_route, q_nathan_route_day, q_nathan_air_day, q_nathan_duel_day, q_nathan_ret_day, q_nathan_ante_card, q_nathan_ante_rar,
//   q_nathan_chal_skip.
// NEUE FAKTEN: data/knowledge/k72-q-nathan.json.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════
(function(world, scene){
const W = STORY.world, CB = STORY.casebook, Q = STORY.quest;
const ID = "nathan";
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => (s.vars || {})[k];
const MT = (id) => (s) => !!(s.flags || {})["met_" + id];
const SEEN = (id) => (s) => !!(s.scenesDone || {})[id];
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7;                       // 0 = Montag (Tag 1 ist ein Montag)
const DOWOF = (d) => ((d - 1) % 7 + 7) % 7;
const WDAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => Object.assign({ say: id, alias: AL(id), text }, o || {});
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const IF = (c, st) => Object.assign({}, st, { when: c });
const SET = (k, v) => ({ run: (s) => { s.vars = s.vars || {}; s.vars[k] = typeof v === "function" ? v(s) : v; }, _h: ["set", k] });
const cap = (t) => t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
// Brant nennt Jüngere bei ihrer Ladder-Zahl (wie 93-talk-g6.js), Nathan seit w2_brant „Whisper“
const RANKNAME = (s) => { const n = s && s.vars && s.vars.ladder; if (!n) return "Wildcard"; if (n < 100) return cap(WORDS(n));
  const r = n - 100; return "One-" + (r === 0 ? "Hundred" : r < 10 ? "Oh-" + cap(WORDS(r)) : cap(WORDS(r))); };
// Zustand der Quest
const RUN = (s) => Q.running(s, ID);
const STG = (s) => Q.stage(s, ID);
const AT_STAGE = (...n) => (s) => RUN(s) && n.indexOf(STG(s)) >= 0;
const ROUTE = (r) => (s) => V(s, "q_nathan_route") === r;
const FALLEN = (s) => !!(s.flags || {}).brant_hollowed;                 // Bibel plot.FLAGS.brant_hollowed (Akt 2; heute nie gesetzt)
const OPEN_CASE = (s) => RUN(s) && STG(s) === 1 && !FALLEN(s);
const HAS = (k) => (s) => CB.has(s, k), HASNT = (k) => (s) => !CB.has(s, k);
const LEADS = (s) => ["moth", "ed", "sammy", "hedda", "tomi", "dex", "gideon"].filter(k => CB.has(s, k)).length + ((s.flags || {}).q_nathan_mama ? 1 : 0);
const W2 = SEEN("w2_brant");
const COMMONS = ["commons_room", "commons_beach", "commons_kitchen", "commons_laundry", "commons_shore", "bonfire_pit"];
const IN_COMMONS = (s) => COMMONS.indexOf(s.location) >= 0;
const PH = (id, s) => { try { return STORY.evening && STORY.evening.phase ? STORY.evening.phase(id, s) : null; } catch (e) { return null; } };
const NATHAN_HOME = (s) => { const p = PH("nathan", s); return p === "porch" || p === "room"; };
const FRIEND = (s) => BOND(s, ID) >= 2;
// Nächster Freitag mit mindestens zwei Tagen Luft (Brant holt Tomis Seite freitags mittags)
const DUE = (s) => { let d = (4 - DOW(s) + 7) % 7; if (d < 2) d += 7; return s.day + d; };
// Nächster Sendeabend der Top Deck (Di/Fr, 91-ambient.js), frühestens morgen
const NEXT_SHOW = (s) => { for (let d = s.day + 1; d <= s.day + 7; d++) if (DOWOF(d) === 1 || DOWOF(d) === 4) return d; return s.day + 1; };
// Freshman Cup (55h-freshman-cup.js, Bibel-Kalender freshman_cup: Tag 19–20): an diesen Tagen spielen Nathan und die Erstsemester in den
// Domes; keine Herausforderung und kein Charter-Termin
const CUP = (d) => d === 19 || d === 20;
// Nächster Werktag (Brant sitzt werktags mittags auf den Terraces), nicht am Cup-Tag
const NEXT_WD = (s) => { for (let d = s.day + 1; d <= s.day + 5; d++) if (DOWOF(d) <= 4 && !CUP(d)) return d; return s.day + 1; };
const ON_DAY = (s, d) => d === s.day ? "today" : d === s.day + 1 ? "tomorrow" : WDAY[DOWOF(d)];
// Rowans beste Karte für den Charter-Einsatz: höchste Seltenheit (nie Common) unter den ÜBRIGEN Kopien, nie eine, die in einem seiner
// Decks steckt (wie beim Tausch, 96-trade.js STORY.trade.spare); ohne solche Karte fünfzehn Smug Coins
const RORD = ["common", "uncommon", "rare", "prismatic", "super", "storm", "spectral", "stained", "umbra"];
const RLAB = { uncommon: "Uncommon", rare: "Rare", prismatic: "Prismatic", super: "Super Rare", storm: "Storm Rare", spectral: "Spectral", stained: "Stained Rare", umbra: "Umbra" };
const SPARE = (s, c) => { try { return (STORY.trade && STORY.trade.spare) ? STORY.trade.spare(s, c).by || {} : {}; } catch (e) { return {}; } };
const BEST = (s) => { let b = null;
  for (const c of Object.keys(s.owned || {})) for (const [r, n] of Object.entries(SPARE(s, c))) {
    const k = RORD.indexOf(r); if (!n || k < 1) continue; if (!b || k > b[2] || (k === b[2] && c < b[0])) b = [c, r, k]; }
  return b; };
const ANTE = (s) => { const c = V(s, "q_nathan_ante_card"), r = V(s, "q_nathan_ante_rar"); return c ? "your " + (RLAB[r] || "Rare") + " " + c : "fifteen Smug Coins"; };
const PAY_ANTE = { run: (s) => { const c = V(s, "q_nathan_ante_card"), r = V(s, "q_nathan_ante_rar");
  if (c && s.owned && s.owned[c] && (SPARE(s, c)[r] || 0) > 0) { const o = s.owned[c]; o[r] = Math.max(0, (o[r] || 0) - 1); if (!o[r]) delete o[r];
    if (!Object.keys(o).length) delete s.owned[c]; s.collection = s.collection || {};
    s.collection[c] = Math.max(0, (s.collection[c] || 0) - 1); if (!s.collection[c]) delete s.collection[c]; }
  else s.coins = Math.max(0, (s.coins || 0) - 15); }, _h: ["q_nathan_ante"] };
const BL = (k) => CB.LINE[k];

// ═══════════════ Anmelden ═══════════════
Q.def(ID, {
  title: "The Evidence",
  start: "q_nathan_start",
  window: (s) => s.day >= 13 && s.day < 26,
  cheat: (s) => {
    if (s.day < 15) s.day = 15; if (s.day > 25) s.day = 25;
    s.minutes = 21 * 60 + 40;
    s.flags = s.flags || {};
    for (const id of ["nathan", "baylee", "trixie", "ed", "sammy", "hedda", "tomi", "odalys", "tavita", "bex", "dex", "gideon"]) s.flags["met_" + id] = true;
  }
});

// ═══════════════ 1 · Der Fall wird eröffnet (Bungalow 7, Nacht) ═══════════════
scene("q_nathan_start", {
  background: "@view",
  steps: [
    QUEST.begin(ID), QUEST.stage(ID, 1),
    SET("q_nathan_due", DUE),
    CB.add("rares"),
    { show: "nathan" },
    N("Bungalow 7, after dark. Nathan is sitting cross-legged on his bunk with the EVIDENCE notebook open on his knees, the rubber band round his wrist and a pen in his teeth, and he has not said a word for nearly a minute, which has never happened.", { when: (s) => s.location === "commons_room" }),
    N("The porch light of Bungalow 7 is on. Nathan is on the top step with the EVIDENCE notebook open on his knees, the rubber band round his wrist and a pen in his teeth, and he has not said a word for nearly a minute, which has never happened.", { when: (s) => s.location !== "commons_room" }),
    N("Baylee is a long shape under a straw hat on the middle bunk, already somewhere else.", { when: (s) => s.location === "commons_room" && s.minutes >= 1320 }),
    SAY("nathan", "\"ROWAN.\" The pen comes out. \"New page. Look. LOOK.\" He turns the notebook around. There is one word on the page, in letters an inch high: CRADS."),
    SAY("nathan", "\"Cards. It says cards.\" He doesn't look at it again. \"I'm not saying it's aliens. I'm saying it's not NOT aliens.\""),
    { choice: [
      OPT("\"Go on. I'm listening.\"", [
        SAY("nathan", "\"You're doing the listening face! The real one! Okay. OKAY.\""),
        AFF(ID, 1, "Listened to the notebook") ]),
      OPT("\"Is this the fourth major again?\"", [
        SAY("nathan", "\"No! The fourth major is page ONE and it's ONGOING.\" He flips back to make sure. \"This is different. This one's real.\"") ], { when: (s) => KNOWS(s, "nathan_6") }),
      OPT("Wait for him to get there on his own.", [
        N("You sit down on the end of the bunk and don't say anything. He takes a breath, and another one, and lets them both out.") ])
    ] },
    SAY("nathan", "\"Okay. Not aliens.\" Quieter than you have ever heard him, which is still quite loud. \"Trixie's lost her best Moth. Tomi's binder's got a page missing. Every week, Rowan. And my Rares. You know about my Rares.\"", { when: W2 }),
    SAY("nathan", "\"Okay. Not aliens.\" Quieter than you have ever heard him, which is still quite loud. \"Trixie's lost her best Moth. Tomi's binder's got a page missing. Every week, Rowan. And my Rares. Two. In the second week, on the Terraces.\"", { when: NOT(W2) }),
    SAY("nathan", "\"Everybody's losing cards. Everybody in the Commons. And nobody writes it DOWN.\""),
    SAY("nathan", "\"It's Brant. Brant Kessler. Gold chain, Rare Hall, laughs before the joke.\" He taps the page. \"Everybody KNOWS it's Brant. Knowing isn't anything. Knowing is just being loud in a hallway. I want it WRITTEN.\""),
    LEARN("nathan_x_case_cards", "brant_1"),
    { choice: [
      OPT("\"Then we write it down. All of it.\"", [
        SAY("nathan", "\"WE.\" He writes WE at the top of the page and draws a box around it. \"You said we. That's in the notebook now. You can't take it back.\""),
        AFF(ID, 2, "Said 'we' about the case") ]),
      OPT("\"Why not just tell Tavita?\"", [
        SAY("nathan", "\"Tell him WHAT? 'Hi, Tavi, a big guy was mean'?\" He holds up the page. \"Tavita likes stuff that's true. I want to bring him something that's true all the way down.\"") ]),
      OPT("\"Nathan, nobody's going to read that.\"", [
        SAY("nathan", "\"I know.\" Not loud at all. Then, loud again: \"That's what YOU'RE for. You've got the face people tell things to. I've got the face people hide in bushes from.\""),
        AFF(ID, -1, "Said nobody would read it") ])
    ] },
    SAY("nathan", "\"I asked Trixie about her Moth. She hid in a BUSH. I asked Ed, and he went red under the hat. Sammy said a poem at me. Hedda's got a petition, which means she knows something, because Hedda doesn't do petitions about nothing.\""),
    SAY("nathan", "\"Tomi knows everything and charges for it. Dex knows every card on the island and won't tell me anything, he just says 'depends who's asking', and it's always not me.\""),
    SAY("nathan", (s) => "\"Brant takes Tomi's page on Fridays. At lunch. Every Friday.\" He counts on his fingers, which takes a while. \"So we've got till " + (V(s, "q_nathan_due") - s.day === 2 ? "Friday. That's the day after tomorrow" : V(s, "q_nathan_due") - s.day < 7 ? "Friday" : "next Friday. Not this one, the NEXT one") + ". Then he takes another one, and Tomi's binder's a PAMPHLET.\""),
    SAY("nathan", "\"You ask. People tell you things. I remember things. I remember EVERYTHING anybody says to me, I just can't —\" He stops, and turns the page with CRADS on it face down on his knee. \"You ask. I'll remember.\""),
    { think: "He wants it proved, not just known. I can do asking." },
    NOTE(ID, "Opened a case in his notebook: cards vanishing from Commons first-years. He's sure it's Brant Kessler and wants it written down, all of it, before Brant takes Tomi's next binder page on Friday."),
    { time: 20 }
  ]
});

// ═══════════════ Spuren (Gesprächsoptionen bei den Figuren, solange der Fall offen ist) ═══════════════
// Trixie: ihr Moth. Leise fragen → die ganze Geschichte; drängen → nur, dass er es „zurückgibt“.
scene("q_nathan_l_trixie", { steps: [
  { show: "trixie" },
  N("Trixie stops bouncing, which is how you know you have asked the right question and possibly the wrong way."),
  { choice: [
    OPT("\"You don't have to tell me. I'd just like to know he's all right. Your Moth.\"", [
      SAY("trixie", "\"Sir Dusty.\" At once, gravely. \"Motharch Squire. Foil. He's got a little lance. He's my best one, and he's on loan.\""),
      SAY("trixie", "\"A big boy on the Terraces said he'd look after him for a day. At lunch. Gold chain, rings. He said relax, it's a joke, so I relaxed. That was a Wednesday, and it's been a lot of days since.\""),
      SAY("trixie", "\"I didn't tell Nathan because Nathan would go and SHOUT at him, and then the boy would be cross with Sir Dusty.\" She thinks about this. \"That isn't how it works. Is it?\""),
      CB.add("moth"), AFF("trixie", 1, "Asked after Sir Dusty"),
      NOTE("trixie", "Her best card, a foil Motharch Squire she calls Sir Dusty, went 'on loan' to a boy with a gold chain on the Terraces. She was still waiting for it.") ]),
    OPT("\"Brant took your card, didn't he?\"", [
      SAY("trixie", "\"He's LOOKING AFTER it.\" Very quickly. \"He said. People don't say things they don't mean.\" She looks at her shoes. \"Do they?\""),
      SAY("trixie", "\"It was a Moth. On the Terraces. That's all I'm saying, because I want him back and not a fight.\""),
      CB.add("moth") ]),
    OPT("\"Never mind. Another time.\"", [
      SAY("trixie", "\"Another time is good. I like another time.\"") ], { hint: "Leave it" })
  ] },
  LEARN("trixie_x_moth_loan"),
  { time: 15 }
] });

// Ed: Tausch gegen eine Kette, die Karte kam aufs Kissen zurück (Kanon tobias_6: „ask the first-years, not him“)
scene("q_nathan_l_ed", { steps: [
  { show: "ed" },
  N("Ed pushes his hat back, then forward, then back."),
  { choice: [
    OPT("\"Nathan says you went red. Is it dangerous?\"", [
      SAY("ed", "\"Ha!\" Delighted, then not. \"No. It's DUMB. That's worse.\""),
      SAY("ed", "\"I traded my best card to the big Rare Hall guy. For a gold chain. A REAL gold chain, he said. Cowboys wear chains, I figured.\" He pulls his collar down. There is a faint green ring around his neck. \"It's brass, buddy. It's going green.\""),
      SAY("ed", "\"And THEN.\" He leans in. \"Four days later, my card's back. On my pillow. In a sleeve. Nobody says it was them. I asked everybody. I asked VIKTOR.\""),
      CB.add("ed"), LEARN("ed_x_chain_trade", "tobias_6"), AFF("ed", 1, "Asked like it was an adventure"),
      NOTE("ed", "Traded his best card to Brant for a 'gold' chain that turned his neck green. Four days later the card was back on his pillow, sleeved. Nobody owns up.") ]),
    OPT("\"Did Brant con you?\"", [
      SAY("ed", "\"Con's a strong word.\" A pause. \"It's the right word. It was a trade. Sort of. For a chain.\" He tugs his collar up higher. \"I got the card back, anyhow. Don't ask me how.\""),
      CB.add("ed"), LEARN("ed_x_chain_trade") ]),
    OPT("\"Forget it, Ed.\"", [SAY("ed", "\"Forgotten! Mostly.\"")], { hint: "Leave it" })
  ] },
  { time: 15 }
] });

// Sammy: „taken by the dark“; mit Respekt gefragt sagt er es in seiner eigenen Stimme: Brant hat ihn in Woche zwei auf den Terraces um
// seine Rare „getauscht“ (Bibel AGENDA Tag 8/12: „trading first-years — Sammy, Trixie, Mikoto — out of their rares“)
scene("q_nathan_l_sammy", { steps: [
  { show: "sammy" },
  SAY("sammy", "\"My best card?\" Low and ominous. \"It was taken. By the dark.\" He lets it hang there."),
  { choice: [
    OPT("\"That's a good line. What happened, though? Really.\"", [
      SAY("sammy", "\"…You remembered it was a line.\" Ordinary voice, ordinary speed. He looks at the floor. \"The Terraces. The second week. He gave me three commons for my Rare.\""),
      SAY("sammy", "\"He had his hand on my shoulder the whole time. And when it was done, I said thank you.\" He winces. \"I said *thank you*.\""),
      { think: "Three commons for a Rare, and a hand on the shoulder. Word for word what he did to Mikoto.", when: W2 },
      SAY("sammy", "\"Please don't let Nathan read that out anywhere. I'd rather it was the dark.\""),
      CB.add("sammy"), CB.fix("sammy"), LEARN("sammy_x_traded_out"), AFF("sammy", 2, "Asked for the real voice"),
      NOTE("sammy", "Brant 'traded' him out of his best card on the Terraces in the second week: three commons for his Rare, a hand on his shoulder. Sammy said thank you. He tells people the dark took it.") ]),
    OPT("\"The dark. Right. When was this?\"", [
      SAY("sammy", "\"The dark keeps no calendar.\" Lower still. \"Write that down, if you like. Nathan did.\""),
      CB.add("sammy") ]),
    OPT("\"Okay, Samuel.\"", [
      SAY("sammy", "He flinches, all the way down the coat. \"Don't.\" In his ordinary voice, which is worse. \"Just don't.\""),
      AFF("sammy", -2, "Called me Samuel") ])
  ] },
  { time: 10 }
] });

// Hedda: Petition gegen die „Terraces tax“ (Daten); unterschreiben und meinen
scene("q_nathan_l_hedda", { steps: [
  { show: "hedda" },
  SAY("hedda", "\"Cards. On the Terraces. Finally somebody asks.\" She produces a clipboard from somewhere about her person. \"Petition. 'End the Terraces Tax.' Read it.\""),
  N((s) => "It is a page of dates in very hard pencil. " + (s.day >= 18 ? "Three" : "Two") + " Wednesdays, two Fridays, a Tuesday. A name beside each one. At the bottom there are two signatures: Hedda's, and a small drawing of a bee."),
  SAY("hedda", "\"Every time I've seen him do it, or somebody's told me. Dates and times. Trixie signed. She's the bee.\" Darkly: \"Nobody else will. They say it's just how things are.\""),
  { choice: [
    OPT("Sign it, properly.", [
      N("You sign it under the bee. Hedda reads your name twice, to be sure you meant it."),
      SAY("hedda", "\"Three.\" With enormous satisfaction. \"Take a copy. I've got carbon. Give it to the loud one, he's the only person on this island who writes things down besides me.\""),
      { flag: "q_nathan_hedda_signed" }, CB.add("hedda"), AFF("hedda", 2, "Signed the petition and meant it") ]),
    OPT("\"Can I just copy the dates?\"", [
      SAY("hedda", "\"You can copy them.\" She does not offer the pencil. \"Information's free. Courage costs a signature. Go on, then.\""),
      CB.add("hedda") ]),
    OPT("\"Petitions don't get cards back, Hedda.\"", [
      SAY("hedda", "\"No. People do. Petitions are how you find out which people.\" She tucks the clipboard away. \"Clearly not you.\""),
      AFF("hedda", -1, "Said petitions don't work") ])
  ] },
  LEARN("hedda_x_terraces_petition"),
  { time: 15 }
] });

// Tomi: die Lücken im Binder, nicht umsonst; sein Buch widerlegt Sammys Zeile, und er weiß, dass Brant oben Schulden hat
scene("q_nathan_l_tomi", { steps: [
  { show: "tomi" },
  SAY("tomi", "\"The binder.\" He puts a hand flat on it. \"I know what you want, my friend. You want to look at the holes. Holes are information. Information is inventory.\""),
  { choice: [
    { text: "\"I'll pay off Nathan's tab.\" (9 Smug Coins)", when: COINS(9), steps: [
      ME("\"I'll pay off Nathan's tab.\""),
      { coins: -9 }, { flag: "q_nathan_tomi_paid" },
      SAY("tomi", "\"Nine. It was six, and then he bet on himself again.\" He crosses a line out in a small book, very neatly. \"Paid in full.\""),
      SAY("tomi", "\"Don't tell him it was you. No. Tell him. I want to see his face.\""),
      { flag: "q_nathan_tomi_open" } ] },
    OPT("\"Here's one for free: Hedda's petition has three signatures now.\"", [
      SAY("tomi", "\"Three? Up from two?\" He writes it down. \"That's not nothing. That's a trend.\" He weighs it. \"All right. A look. Not a long look.\""),
      { flag: "q_nathan_tomi_open" } ], { when: F("q_nathan_hedda_signed") }),
    OPT("\"Friend price?\"", [
      SAY("tomi", "\"Friend price is the same as the price.\" Fondly. \"Come back with the price.\"") ]),
    OPT("\"Another time.\"", [SAY("tomi", "\"The binder will be here. Fewer pages, but here.\"")], { hint: "Leave it" })
  ] },
  { when: NF("q_nathan_tomi_open"), end: true },
  N("He opens the binder. Near the back the rings hold torn stubs instead of pages, a ragged little fringe of them, each one ripped clean at the holes."),
  SAY("tomi", (s) => "\"" + cap(WORDS(CB.pages(s))) + ". One a week. Fridays, lunch, the Terraces. Never the same page twice: he takes the best one that week, and he knows which is the best one, because I'm the one who told him.\""),
  SAY("tomi", "\"I'm not saying a name. I'm saying a chain.\" He shuts the binder. \"And the chain is broke. Owes money up the hill. Tower money. You didn't get that from me.\""),
  CB.add("tomi"), { flag: "q_nathan_gid_lead" }, LEARN("tomi_x_binder_gaps"),
  NOTE("tomi", "Brant takes one page from his trade binder every Friday at lunch. Tomi won't say the name. He says the 'chain' owes money 'up the hill'."),
  { when: AND(HAS("sammy"), (s) => !CB.fixed(s, "sammy")), flag: "q_nathan_tomi_saw" },
  IF(F("q_nathan_tomi_saw"), SAY("tomi", "\"Sammy's card? The coat?\" The patter stops. \"Second week, middle terrace. Three commons for his Rare, and a hand on his shoulder. I was two tables away.\"")),
  IF(F("q_nathan_tomi_saw"), SAY("tomi", "\"I didn't say anything.\" Quiet and level. \"Put that in the book too, if you want.\"")),
  IF(F("q_nathan_tomi_saw"), CB.fix("sammy")),
  IF(F("q_nathan_tomi_paid"), AFF("tomi", 1, "Paid Nathan's tab")),
  { time: 15 }
] });

// Dex: sagt nichts ohne Grund; ein ehrlicher Grund öffnet ihn, Spekulieren schließt ihn
scene("q_nathan_l_dex", { steps: [
  { show: "dex" },
  N("Dex doesn't look up from the sleeve he is fitting.", { when: NF("q_nathan_dex_once") }),
  SAY("dex", "\"Depends who's asking.\"", { when: NF("q_nathan_dex_once") }),
  SAY("dex", "\"You again.\" Over the top of his glasses. \"Still depends.\"", { when: F("q_nathan_dex_once") }),
  { flag: "q_nathan_dex_once" },
  { choice: [
    OPT("\"Commons first-years are losing their cards. I'm trying to get them back to them.\"", [
      SAY("dex", "\"Huh.\" He puts the sleeve down. \"That's a reason.\""),
      SAY("dex", (s) => "\"" + (s.day >= 20 ? "Friday before last" : "Last Friday") + ", ten minutes before I shut, a kid tries to sell me a foil Motharch Squire. Lovely card. Name on the sleeve in felt pen: TRIXIE, with a bee.\" He taps the counter. \"He says he's a friend of the owner. Gold chain. Rings.\""),
      SAY("dex", "\"I don't buy cards with somebody else's name on. I told him so. He tried to put a booster on account instead.\" Flatly. \"I don't do accounts. Somebody up in the Tower does, I hear.\""),
      CB.add("dex"), { flag: "q_nathan_gid_lead" }, LEARN("dex_x_refused_moth"), AFF("dex", 1, "Asked for the kids, not for the cards"),
      NOTE("dex", "Refused to buy a foil Motharch Squire with TRIXIE on the sleeve from a kid with a gold chain. Doesn't do accounts; 'somebody up in the Tower does'.") ]),
    OPT("\"I'm buying. Anybody been selling Rares cheap lately?\"", [
      SAY("dex", "\"No.\" He picks the sleeve back up. \"And if they had, I wouldn't tell a speculator.\""),
      { flag: "q_nathan_dex_shut" }, AFF("dex", -1, "Came in like a speculator") ]),
    OPT("\"Just browsing.\"", [SAY("dex", "\"Browse, then. Don't bend anything.\"")], { hint: "Leave it" })
  ] },
  { time: 10 }
] });

// Mama Odalys: kein Beweis, nur der Satz
scene("q_nathan_l_mama", { steps: [
  { show: "odalys" },
  N("Mama Odalys keeps stirring while you ask. She doesn't hurry, and she doesn't stop."),
  SAY("odalys", "\"Brant.\" The spoon goes around once more. \"I know him. I set him a plate, some Sundays. Sometimes he comes.\""),
  SAY("odalys", "\"I won't say a word against him in my kitchen, mijo. Not because you're wrong.\" She taps the spoon on the rim, twice. \"He was a scared boy once. Mind how you go.\""),
  { flag: "q_nathan_mama" }, LEARN("odalys_x_brant_scared"),
  NOTE("odalys", "About Brant Kessler she said only: 'He was a scared boy once. Mind how you go.' She sets him a plate some Sundays."),
  { think: "Not evidence. I'll remember it anyway." },
  { time: 10 }
] });

// Gideon: zwei Schuldscheine (Kanon); wofür, bleibt verborgen. Rowan kann Diskretion versprechen.
scene("q_nathan_l_gideon", { steps: [
  { show: "gideon" },
  SAY("gideon", "\"Mr. Kessler's finances.\" He smooths a glove, finger by finger. \"What an unusual thing to be curious about, Mr. Vance.\""),
  SAY("gideon", "\"Yes. He owes me a little. Twice, on paper. I find it useful to be owed.\" A small smile. \"What I find it useful for is my own affair.\""),
  CB.add("gideon"), LEARN("gideon_x_brant_iou"),
  { choice: [
    OPT("\"It stays out of Nathan's notebook. You have my word.\"", [
      SAY("gideon", "\"Discretion. How rare in the cove.\" He inclines his head a precise inch. \"I'll remember that you offered it.\""),
      { flag: "q_nathan_gid_promise" }, AFF("gideon", 1, "Offered discretion") ]),
    OPT("\"Useful for what?\"", [
      SAY("gideon", "\"For being owed.\" Pleasantly. \"Good day, Mr. Vance.\"") ]),
    OPT("Thank him and leave it there.", [N("He watches you go the way he watches a game he has already won.")])
  ] },
  NOTE("gideon", "Holds two of Brant Kessler's IOUs. Wouldn't say what for."),
  { time: 10 }
] });

// ═══════════════ Bei Nathan: „How's the case?“ (Erinnerung; ab zwei Spuren: ordnen) ═══════════════
const MISSING = (s) => {
  const out = [];
  if (!CB.has(s, "moth")) out.push("Trixie. Ask TRIXIE. She'll tell you, you've got the face.");
  if (!CB.has(s, "ed")) out.push("Ed went red. Red is evidence, Rowan.");
  if (!CB.has(s, "hedda")) out.push("Hedda's petition. She keeps it on a clipboard. She keeps everything on a clipboard.");
  if (!CB.has(s, "tomi")) out.push("Tomi's binder. He'll want paying. He always wants paying. I owe him nine, so don't say my name.");
  if (!CB.has(s, "sammy")) out.push("Sammy. He said a poem at me. I wrote the poem down, it didn't help.");
  if (!CB.has(s, "dex") && !(s.flags || {}).q_nathan_dex_shut && MT("dex")(s)) out.push("Dex, down in town. You need a REASON with Dex. A good one.");
  return out;
};
scene("q_nathan_check", { steps: [
  { show: "nathan" },
  { when: AT_STAGE(1), jump: "open" },
  { when: AT_STAGE(2, 3, 4), jump: "after" },
  { end: true },
  { label: "open" },
  SAY("nathan", (s) => { const n = LEADS(s) - ((s.flags || {}).q_nathan_mama ? 1 : 0); return n === 0 ? "\"Nothing yet! That's FINE. Day one of a case is always nothing. On TV it's nothing for twenty minutes.\""
    : "\"" + cap(WORDS(n)) + "! " + (n === 1 ? "One thing" : cap(WORDS(n)) + " things") + " in the notebook that weren't there before! I've read them back to myself. Slowly. They're GREAT.\""; }),
  SAY("nathan", (s) => { const m = MISSING(s); return m.length ? "\"" + m[(s.day + s.minutes) % m.length] + "\"" : "\"I can't think of anybody else. I've thought of EVERYBODY. I thought of Baylee. Baylee said 'nope'.\""; }),
  SAY("nathan", (s) => { const d = V(s, "q_nathan_due"); return d > s.day ? "\"And Friday. " + (d - s.day === 1 ? "Tomorrow." : cap(WORDS(d - s.day)) + " days.") + " Brant gets Tomi's next page Friday lunch.\"" : "\"It's Friday. He's had the page. I'm not even upset. I'm VERY upset.\""; }),
  { when: (s) => LEADS(s) < 2, end: true },
  { choice: [
    OPT("\"Let's sit down and put it in order.\"", [{ scene: "q_nathan_order" }]),
    OPT("\"Not yet. A bit more first.\"", [SAY("nathan", "\"A bit more! Good! More is MORE!\"")])
  ] },
  { end: true },
  { label: "after" },
  SAY("nathan", (s) => {
    const r = V(s, "q_nathan_route");
    if (r === "tavita" && !(s.flags || {}).q_nathan_tavita_given) return "\"Have you given it to Tavita yet? He does the Quad at night, with the lantern. Every night. I've WATCHED.\"";
    if (r === "tavita") return "\"Tavita's got it.\" He looks at his empty hands. \"It feels weird not having it. Like a sock's missing. Do you think he's reading it RIGHT?\"";
    if (r === "bex" && !(s.flags || {}).q_nathan_bex_booked) return "\"Have you asked Bex yet? She's in the studio, east side. Tuesdays and Fridays she's on air. She doesn't know who I am. That's normal. Nobody knows who I am on the radio.\"";
    if (r === "bex" && !(s.flags || {}).q_nathan_aired) return "\"I'm going on THE TOP DECK.\" He has clearly said this to several people already. \"I practiced in the mirror. Baylee said 'mm'. That's a good mm.\"";
    if (r === "charter" && !(s.flags || {}).q_nathan_challenged) return "\"Terraces. Lunchtime, a weekday. He's always there. You say it out loud, by name, with a witness. I'll be the witness. I'm the LOUDEST witness.\"";
    if (r === "charter") return "\"The Charter Duel's on the calendar. The real one, on the noticeboard. I saw my name next to his. I nearly fainted. In a good way.\"";
    return "\"He has to give them back now. Everybody knows. It's WRITTEN.\""; }),
  { time: 3 }
] });

// ═══════════════ 2 · Das Heft ordnen (Gesprächsfolge, kein Schrifträtsel) ═══════════════
scene("q_nathan_order", {
  background: "@view",
  steps: [
    { show: "nathan" },
    { when: (s) => s.day > V(s, "q_nathan_due") || (s.day === V(s, "q_nathan_due") && s.minutes >= 840), flag: "q_nathan_page_lost" },
    SAY("nathan", "\"He took it. Tomi's page. Friday, lunch, in front of the whole Terraces.\" He puts the notebook down between you. \"So that's another line. And we're doing it NOW.\"", { when: (s) => !!(s.flags || {}).q_nathan_page_lost }),
    N("Nathan sits down next to you, puts the notebook down between you and sits on his hands, which is how he stops himself grabbing it back.", { when: (s) => !(s.flags || {}).q_nathan_page_lost }),
    SAY("nathan", "\"You read. Out loud. I'll tell you if you get it wrong.\" A pause. \"You won't get it wrong. I'll just say it anyway.\""),
    N("It is mostly arrows. Names in a big uneven hand, half of them crossed through and written again beside themselves; arrows from names to other names; a drawing of a chain; three pages that say BRANT and then go somewhere else entirely."),
    N("You read it to him, page by page. He knows what comes next before you get there, every time, word for word, and every time he waits for you to say it anyway."),
    // Ordnung 1: wie
    { choice: [
      OPT("\"One line for each card. Whose, what, where, which day.\"", [
        SAY("nathan", "\"That's so BORING.\" He thinks about it. \"…Boring is what Tavita likes. Do it.\""),
        AFF(ID, 1, "Made it one line a card") ]),
      OPT("\"One page for each person who lost something.\"", [
        SAY("nathan", "\"No. No — the CARDS are the victims. People get their feelings all over a page. Cards just sit there being true.\" He's surprised by himself. \"One line a card. I just thought of that. Write down that I thought of that.\"") ]),
      OPT("\"Keep the arrows. They're working for you.\"", [
        SAY("nathan", "\"The arrows are MAD, Rowan. Mad isn't evidence.\" Gently, for him. \"One line a card. Then the arrows can calm down.\"") ])
    ] },
    // Ordnung 2: Blockbuchstaben und Farben
    SAY("nathan", "\"And BIG. Capitals. Small letters move about.\" Fast, like it doesn't matter. \"Capitals stay where you put them.\""),
    { choice: [
      OPT("\"Colors instead of words. Red for the Terraces, blue for Fridays.\"", [
        N("He empties his jacket pockets until he finds them: a red pen, a blue one, a green one and a black one that is mostly chewed."),
        SAY("nathan", "\"Red's the Terraces. Blue's Fridays. Green is —\" He looks at Ed's line. \"Green is NECK. I'm keeping that.\"", { when: HAS("ed") }),
        SAY("nathan", "\"Red's the Terraces. Blue's Fridays. Green is for when we find out what green is for.\"", { when: HASNT("ed") }),
        AFF(ID, 1, "Colors instead of words") ]),
      OPT("\"Just capitals. Nice and plain.\"", [
        SAY("nathan", "\"Plain.\" He nods slowly. \"Plain, and then I'm doing the Terraces in RED, because it's the scene of the crime and I've got a red pen.\"") ])
    ] },
    CB.order(),
    // Hat Rowan keine Karten-Spur gebracht, ist Nathan selbst der Zeuge: Er hat Brant freitags Tomis Seite nehmen sehen (Start-Szene)
    { when: (s) => !CB.has(s, "moth") && !CB.has(s, "ed") && !CB.has(s, "tomi") && !(CB.has(s, "sammy") && CB.fixed(s, "sammy")), flag: "q_nathan_thin" },
    IF(F("q_nathan_thin"), SAY("nathan", "\"It's thin. I know it's thin.\" He chews the black pen. \"But I SAW the Friday one. Tomi's page, at lunch. I was on the Terraces. That's a witness. I'm the witness.\"")),
    IF(F("q_nathan_thin"), CB.add("tomi")),
    // Die Zeilen
    N("You write it out fresh, a clean page, one line a card, while he watches every letter go down."),
    N((s) => BL("moth"), { when: HAS("moth") }),
    N((s) => "TOMI — " + WORDS(CB.pages(s)).toUpperCase() + " BINDER PAGES — FRIDAYS (blue) — TERRACES (red) — LUNCH", { when: HAS("tomi") }),
    N((s) => BL("ed"), { when: HAS("ed") }),
    N((s) => BL("rares")),
    // Sammy: falsche Zeile?
    { when: AND(HAS("sammy"), (s) => CB.fixed(s, "sammy")), jump: "sammy_fixed" },
    { when: HAS("sammy"), jump: "sammy_dark" },
    { jump: "rares" },
    { label: "sammy_fixed" },
    N(BL("sammyFixed")),
    SAY("nathan", "\"Sammy. Not the dark. Brant, and a hand on his shoulder.\" Quieter. \"He doesn't want it read out. He'd rather be haunted.\""),
    { choice: [
      OPT("\"Keep the card. Lose the name.\"", [
        CB.keep("sammy"), N("He crosses out SAMMY, carefully, and writes over it in capitals: SOMEBODY."),
        SAY("nathan", "\"Somebody's a name. Somebody gets his Rare back, and nobody ever knows it was him.\" He looks at it. \"I'm a GENIUS. Don't tell anyone.\""),
        AFF(ID, 1, "Kept the card and lost the name") ]),
      OPT("\"Leave him out. He asked.\"", [
        CB.cross("sammy"), N("He crosses it out with one long careful line. Then he goes back and blacks it out completely."),
        SAY("nathan", "\"That one I'm keeping SECRET. I can keep secrets now. I've been practicing.\"") ])
    ] },
    { jump: "rares" },
    { label: "sammy_dark" },
    N(BL("sammy")),
    SAY("nathan", "\"Sammy. 'The dark.' I don't know what the dark is. I wrote it down anyway. I write everything down.\""),
    CB.keep("sammy"),
    // Nathans eigene Rares: Er hat „DEAL“ gesagt
    { label: "rares" },
    SAY("nathan", "\"And mine. Two Rares. That's the BIG one.\" He taps it with the red pen. \"That's the one everybody SAW.\""),
    { choice: [
      OPT("\"Nathan. You said 'deal' first. Everyone saw that too.\"", [
        N("He opens his mouth. He shuts it. He looks at the line for a long time."),
        SAY("nathan", "\"I did. I said it first. I said it before he'd finished.\" Quietly. \"That's a bet. That's not a mugging. I can't put a bet on a mugging page.\""),
        CB.cross("rares"), N("He crosses out his own line, one long careful stroke, and doesn't black it out. \"So people can see I was HONEST about it.\""),
        LEARN("nathan_x_crossed_own_rares"), AFF(ID, 2, "Made me honest about my own line") ], { when: W2 }),
      OPT("\"You were playing for Mikoto's card. Write that.\"", [
        N("He stops with the red pen in the air."),
        SAY("nathan", "\"THAT'S the mugging.\" Slowly, working it out. \"Mikoto's was the mugging. Mine's just the bet I made ABOUT it. I said 'deal' before he'd finished the sentence.\""),
        CB.cross("rares"), N("He crosses out his own line, one long careful stroke, and squeezes a new one in underneath: MIKOTO — 3 COMMONS FOR 1 RARE — GOT IT BACK."),
        SAY("nathan", "\"It should say who got it back.\" He looks at the page. \"I'm not writing that part. It'd look like I was showing off.\""),
        LEARN("nathan_x_crossed_own_rares"), AFF(ID, 2, "Remembered who I was playing for") ], { when: W2 }),
      OPT("\"How did he get yours, exactly?\"", [
        SAY("nathan", "\"He had Mikoto's Rare, right, and he goes, 'you want it back, play me for it, two of yours', and I said DEAL. I said it before he'd —\" He stops."),
        N("He looks at the line for a long time."),
        SAY("nathan", "\"That's a bet.\" Quietly. \"That's not a mugging. I can't put a bet on a mugging page.\""),
        CB.cross("rares"), N("He crosses out his own line, one long careful stroke, and doesn't black it out. \"So people can see I was HONEST about it.\""),
        LEARN("nathan_x_crossed_own_rares"), AFF(ID, 2, "Made me honest about my own line") ], { when: NOT(W2) }),
      OPT("Say nothing. It's his line.", [
        CB.keep("rares"), SAY("nathan", "\"Two Rares. Terraces. Red.\" He goes over the red twice. \"Good.\"") ])
    ] },
    // Gideon: rein oder raus
    { when: HAS("gideon"), jump: "gid" },
    { jump: "conf" },
    { label: "gid" },
    SAY("nathan", "\"And PRYCE.\" He is already writing. \"Gideon Pryce. Holds two IOUs. That's SUSPICIOUS. That's a whole other page. That's a CONSPIRACY.\""),
    { choice: [
      OPT("\"Leave Gideon out. He's not who took the cards.\"", [
        CB.cross("gideon"),
        SAY("nathan", "\"…Fine.\" He rubs it out, which takes a while, because it was in pen. \"But I'm starting a SEPARATE notebook. A small one.\""),
        IF(F("q_nathan_gid_promise"), N("You told Gideon it would stay out. It stays out.")),
        IF(F("q_nathan_gid_promise"), AFF(ID, 1, "Kept his word to somebody else")) ]),
      OPT("\"Put him in. It's true.\"", [
        CB.keep("gideon"),
        SAY("nathan", "\"It IS true.\" He underlines it. \"True things go in. That's the whole rule.\""),
        IF(F("q_nathan_gid_promise"), { flag: "q_nathan_gid_broke" }),
        IF(F("q_nathan_gid_promise"), { think: "I gave Gideon my word. Now it's in ink." }) ])
    ] },
    // Bestätigungen
    { label: "conf" },
    N((s) => F("q_nathan_hedda_signed")(s) ? BL("hedda").replace("2 SIGNATURES", "3 SIGNATURES") : BL("hedda"), { when: HAS("hedda") }),
    N(BL("dex"), { when: HAS("dex") }),
    // Nathan liest selbst, schnell
    N("When you are done he takes the notebook back and reads the page. Out loud, all of it, top to bottom, without stopping once and without his finger under the line."),
    SAY("nathan", "\"I read it.\" He reads it again, faster. \"Rowan. I read it FAST. My own notebook. I've never read my own notebook fast. It's usually like wading.\""),
    { flag: "q_nathan_read_fast" }, LEARN("nathan_x_reads_fast"),
    // nathan_8: der eine leise Satz (nur ab Stufe Friend)
    { when: AND(FRIEND, (s) => s.day >= 15), jump: "quiet" },
    { jump: "where" },
    { label: "quiet" },
    SAY("nathan", "At about half his usual volume: \"At school they said I was stupid. Teachers. Two of my brothers. Every year, till I was fourteen and somebody worked out it was the letters.\""),
    { choice: [
      OPT("\"You're not.\"", [
        SAY("nathan", "\"I know.\" He says it like he is trying it out. \"I KNOW. It's on the page. Look at the page.\""),
        AFF(ID, 2, "Said I'm not") ]),
      OPT("Don't make a face. Just nod.", [
        N("You nod. That's all. He watches your face for the thing he is waiting for, and it doesn't come."),
        SAY("nathan", "\"You didn't make the face.\" Back to full volume, almost. \"Everybody makes the face.\""),
        AFF(ID, 2, "Didn't make the face") ])
    ] },
    LEARN("nathan_8"),
    // Wohin damit
    { label: "where" },
    QUEST.stage(ID, 2),
    SAY("nathan", "\"Okay. OKAY. Where does it GO? It can't just stay in the notebook. Then it's just a notebook.\""),
    { choice: [
      OPT("\"Tavita. The proper way. Rules, council, slips.\"", [
        SET("q_nathan_route", "tavita"),
        SAY("nathan", "\"Tavita.\" A little less loud. \"Yeah. Tavita's fair. Tavita's REALLY fair.\" He holds the notebook out to you. \"You give it to him. He listens to you. You've got the face.\""),
        SAY("nathan", "\"It'll be quiet, though, won't it? Tavita does things QUIET.\" He tries to look pleased about that. It doesn't stick.") ]),
      OPT("\"Bex. The Top Deck. You read it out yourself.\"", [
        SET("q_nathan_route", "bex"),
        SAY("nathan", "\"ON THE TOP DECK?\" He has to stand up. \"I've heard EVERY episode. I've seen that studio through the GLASS. I waved for a whole MINUTE.\""),
        SAY("nathan", "\"Me. Reading. Out loud. On air.\" He looks at the page, at the capitals, at the red. \"…I could read that. I could read THAT.\"") ]),
      OPT("\"Brant himself. Under the Charter.\"", [
        SET("q_nathan_route", "charter"),
        SAY("nathan", "\"YES. Charter. Out loud, by name, with a witness, and he can't say no!\" He's already up. \"I'll challenge him. My Rares against the whole page. I've got three left. They're my LUCKY Rares.\""),
        { choice: [
          OPT("\"Let me play him. You read the names.\"", [
            { flag: "q_nathan_rowan_plays" },
            SAY("nathan", "\"You?\" He sits back down. \"…You'd actually win. That's annoying. That's SO annoying. Fine. I'll do the reading. I'm good at the reading now.\""),
            AFF(ID, 1, "Offered to play Brant for us") ]),
          OPT("\"Your case. Your challenge. I'll be on the bench.\"", [
            { flag: "q_nathan_nathan_plays" },
            SAY("nathan", "\"MY challenge.\" He says it twice, to hear it. \"You'll be on the bench. The bench is important. The bench is where the witness sits.\""),
            AFF(ID, 1, "Let it be my challenge") ])
        ] } ])
    ] },
    SET("q_nathan_route_day", (s) => s.day),
    NOTE(ID, "Rowan read him his own notebook and they put it in order: one line a card, capitals, colors for places. For the first time he could read it back fast himself."),
    { time: 40 }
  ]
});

// ═══════════════ 3a · Tavita (Rowan bringt das Heft) ═══════════════
scene("q_nathan_tavita", { steps: [
  { show: "tavita" },
  N("Tavita takes the notebook in one big hand and reads the clean page all the way down, then turns back and reads the arrows too, slowly, as if they had a right to be read."),
  SAY("tavita", "\"Who wrote this out?\" He doesn't wait for an answer. \"Good. This I can use. This I can take into a room.\""),
  IF((s) => CB.weak(s).indexOf("sammy") >= 0, SAY("tavita", "\"This one.\" A thick finger on Sammy's line. \"'The dark.' No day, no place. I can't take the dark into a room, bro. It comes off, or the whole page looks like padding.\"")),
  IF((s) => CB.weak(s).indexOf("rares") >= 0, SAY("tavita", "\"And Nathan's two. I was on the Terraces that week. He took the game. Loud, but he took it.\" He sighs. \"I'll leave it on. He'll argue. I'll lose, probably.\"")),
  IF(AND(HAS("gideon"), (s) => !CB.crossed(s, "gideon")), SAY("tavita", "\"Pryce holding paper isn't against any rule I've got.\" He shuts his mouth on the rest of it. \"I'll ask him. Politely. He'll hate that.\"")),
  IF(AND(HAS("gideon"), (s) => !CB.crossed(s, "gideon"), F("q_nathan_gid_broke")), AFF("gideon", -3, "Gave my name to the proctor after promising discretion")),
  IF(AND(HAS("gideon"), (s) => !CB.crossed(s, "gideon"), NF("q_nathan_gid_broke")), AFF("gideon", -1, "My name in a first-year's notebook")),
  SAY("tavita", "\"Here's how it goes. I talk to Kessler. Not in front of anybody. He gets his warning, the one, and he knows it's the one.\" He tucks the notebook under his arm. \"The cards come back. Slowly. Kessler does everything slowly that isn't his idea.\""),
  SAY("tavita", (s) => "\"" + cap(ON_DAY(s, s.day + 2)) + ", after supper, on the Row. He hands them back himself. I'll be standing there being large. Bring the loud one. Tell him to bring the book.\""),
  { flag: "q_nathan_tavita_given" }, SET("q_nathan_ret_day", (s) => s.day + 2), QUEST.stage(ID, 3),
  AFF("tavita", 2, "Brought me something true, written down"),
  NOTE("tavita", "Took Nathan's reordered notebook to deal with Brant Kessler the quiet way: one warning, and Brant hands the cards back on the Row after supper."),
  { time: 20 }
] });

// ═══════════════ 3b · Bex (Sendung) ═══════════════
scene("q_nathan_bex", { steps: [
  { show: "bex" },
  SAY("bex", "\"Storm. You've got a face like a pitch.\" She holds out a hand without looking. \"Give.\""),
  N("She reads Nathan's clean page twice, the second time with a pencil, the way she reads anything somebody wants on air."),
  IF((s) => CB.weak(s).length > 0, SAY("bex", (s) => "\"I don't air a line I can't stand behind.\" Two quick pencil strokes. \"" + (CB.weak(s).indexOf("sammy") >= 0 ? "The dark one's got no day and no place. " : "") + (CB.weak(s).indexOf("rares") >= 0 ? "Your friend's own two, he played for. " : "") + "Off. The rest stands up on its own.\"")),
  IF(AND(HAS("gideon"), (s) => !CB.crossed(s, "gideon")), SAY("bex", "\"And I don't read a name out for owning paper. Ever.\" A third stroke.")),
  SAY("bex", "\"I don't out people, Storm. Nobody's name goes out who didn't say yes, except the one with the chain, and I won't need to say his.\""),
  SAY("bex", "\"Who's the loud kid? The handwriting's the loud kid. I can hear it.\" She's grinning. \"He reads it himself. Live. If he can't read it, he doesn't go on.\""),
  SAY("bex", (s) => "\"" + cap(ON_DAY(s, NEXT_SHOW(s))) + ", seven, the studio. ON AIR light means you knock and wait.\" She hands the page back. \"BREAKING: the Terraces tax. I've been waiting a year for somebody to write it down.\""),
  { flag: "q_nathan_bex_booked" }, SET("q_nathan_air_day", NEXT_SHOW), QUEST.stage(ID, 3),
  AFF("bex", 1, "Brought me a sourced story"),
  NOTE("bex", "Booked Nathan onto The Top Deck to read his notebook live about the 'Terraces tax'. Struck the lines she couldn't stand behind."),
  { time: 15 }
] });

scene("q_nathan_air", {
  background: "broadcast_studio",
  steps: [
    { show: ["bex", "nathan"] },
    N("The ON AIR lamp over the studio door is red. Nathan is standing in front of it with the notebook held against his chest in both arms, very straight, like somebody waiting to be knighted."),
    SAY("nathan", "\"I've got it memorized. I've got it memorized and I'm going to READ it anyway, because that's the POINT.\" He is whispering. Everybody can hear it."),
    N("The lamp goes dark. The door opens. Bex looks down at him from inside, cat ears and headset, and Nathan stops breathing entirely."),
    SAY("nathan", "\"You're LIFE-SIZE.\" Horrified, delighted. \"I mean — of course you're life-size. I've just never — not from HERE — I've heard every episode. EVERY episode. Even the one where the mic was in the kettle.\""),
    SAY("bex", "\"That was a good one.\" She steps aside. \"In you come, loud kid. Sit where the tape is. Read like you're telling me.\""),
    { time: 10 },
    N("The lamp goes red again. Bex does thirty seconds of the week in her own voice, fast and funny, and then turns the second microphone toward Nathan and doesn't say anything at all, which is the most generous thing you have ever seen her do."),
    SAY("nathan", (s) => "\"This is Nathan Whisper, Commons, Bungalow seven, and this is evidence.\" He doesn't look up from the page. He doesn't need his finger. \"" + (CB.has(s, "moth") ? "One Motharch Squire, foil. Terraces. Lunch. A loan. " : "") + (CB.has(s, "tomi") ? cap(WORDS(CB.pages(s))) + " binder pages. Fridays. Terraces. Lunch. " : "") + (CB.has(s, "ed") ? "One best card, for a brass chain. " : "") + "Every line's got a day.\""),
    N("He reads every line, in capitals you can hear. He doesn't stumble once. Somewhere halfway through Bex stops writing and just listens."),
    IF(HAS("hedda"), SAY("nathan", (s) => "\"And there's a petition. It's got " + (F("q_nathan_hedda_signed")(s) ? "three" : "two") + " signatures, if you count the bee. Hedda counts the bee.\"")),
    SAY("bex", "\"Not one name, and nobody needed one.\" To the room, the island, everyone: \"BREAKING, folks: somebody on the Terraces has been taxing first-years, and the first-years wrote it down. You know where the Row is. So does he.\""),
    { time: 30 },
    N("Outside, after, the lamp goes off. Nathan sits on the studio step with the notebook on his knees and doesn't say anything at all."),
    SAY("bex", "\"Loud kid.\" She has come out with two cans of something fizzy. She gives him one. \"You read that like it was yours. Come back. I mean it, I don't say that.\""),
    SAY("nathan", "\"She means it.\" To you, once she has gone back in. \"She doesn't SAY that. I've heard every episode.\""),
    { flag: "q_nathan_aired" }, SET("q_nathan_ret_day", (s) => s.day + 1), QUEST.stage(ID, 4),
    LEARN("nathan_x_on_air"), WITNESS(["bex"], "nathan_x_case_cards"),
    AFF(ID, 2, "Got me on The Top Deck"), AFF("bex", 1, "Brought me a voice"),
    NOTE(ID, "Read his case live on The Top Deck from the reordered notebook, without stumbling. Bex told him to come back."),
    { time: 15 }
  ]
});

// ═══════════════ 3c · Charter (Herausforderung und Duell) ═══════════════
const BRANT_IN = [MET("brant", "Brant Kessler")];
scene("q_nathan_challenge", {
  background: "@view",
  steps: [
    { show: ["nathan", "brant"] },
    N("Lunch on the Terraces. Brant has his table under the awning, feet up on the second chair, and the two hangers-on, and the chain. Nathan walks straight down the steps with the notebook open in front of him like a lantern."),
    SAY("nathan", "\"BRANT KESSLER.\" Every table turns around. \"Give them BACK. All of them. It's written down.\""),
    ...BRANT_IN,
    SAY("brant", "\"Whisper.\" He laughs a beat early, and the hangers-on catch up. \"Written down. Scary.\" He takes his feet off the chair. \"You want them back, win them back.\""),
    { when: F("q_nathan_nathan_plays"), jump: "nathan" },
    // Rowan fordert
    { run: (s) => { const b = BEST(s); s.vars = s.vars || {}; s.vars.q_nathan_ante_card = b ? b[0] : null; s.vars.q_nathan_ante_rar = b ? b[1] : null; } },
    { choice: [
      OPT("\"Brant Kessler. I challenge you under the Charter.\"", [
        N((s) => "Out loud, by name, in front of a witness, the way they said it at Orientation. Then the ante, because the Charter wants it said: " + ANTE(s) + ", against every card in that notebook.") ]),
      OPT("Not today. Get Nathan off the Terraces.", [
        N("You take Nathan by the elbow. He comes, still talking, all the way up the steps."),
        SAY("nathan", "\"Tomorrow, then. TOMORROW. I'm not scared. I'm just doing it tomorrow.\""),
        SET("q_nathan_chal_skip", (s) => s.day), { exit: ID },
        { time: 10 }, { end: true } ])
    ] },
    SAY("brant", (s) => "\"" + RANKNAME(s) + ", making speeches.\" He looks at you properly for the first time, the way you'd look at a price. \"The Charter. Fine. I get to name the day. " + cap(ON_DAY(s, NEXT_WD(s))) + ". Here. One o'clock. Bring a crowd.\""),
    { jump: "booked" },
    // Nathan fordert
    { label: "nathan" },
    SAY("nathan", "\"Brant Kessler, I challenge you under the Charter!\" Very fast, so he can't stop himself. \"My three Rares against every card in this notebook! Rowan's the witness! Everybody's the witness!\""),
    SAY("brant", (s) => "\"Your LUCKY ones?\" He grins. \"The Charter. Fine. I get to name the day. " + cap(ON_DAY(s, NEXT_WD(s))) + ". Here. One o'clock. Bring your bench.\""),
    N("Afterwards, on the top step, Nathan shakes. Not his voice. His hands."),
    SAY("nathan", "\"Tell me something. Anything. For the game. You've played him in your head. I KNOW you have.\""),
    { choice: [
      OPT("\"Don't talk your hand through. Not one card. Make him guess.\"", [
        { flag: "q_nathan_coached" },
        SAY("nathan", "\"I DO that. Do I do that?\"", { when: (s) => !KNOWS(s, "nathan_x_narrates_hand") }),
        SAY("nathan", "\"The Cup. I did it at the Cup. I told the whole table my hand.\"", { when: (s) => KNOWS(s, "nathan_x_narrates_hand") }),
        SAY("nathan", "\"Okay. Silent. I can be silent.\" A pause. \"I've never been silent. I'm going to be SO good at it.\""),
        AFF(ID, 1, "Told me the real thing") ]),
      OPT("\"Be loud. Rattle him.\"", [
        SAY("nathan", "\"LOUD I can do.\" He beams. \"I'm a natural at loud.\"") ]),
      OPT("\"You'll be fine.\"", [
        SAY("nathan", "\"I'll be FINE.\" He nods too many times. \"Fine is good. Fine is a plan.\"") ])
    ] },
    { label: "booked" },
    { flag: "q_nathan_challenged" }, SET("q_nathan_duel_day", NEXT_WD), QUEST.stage(ID, 3),
    { time: 20 }
  ]
});

scene("q_nathan_charter", {
  background: "@view",
  steps: [
    { show: ["nathan", "brant"] },
    ...BRANT_IN,
    N("One o'clock, and the Terraces are full in a way they are only full for a fight. Somebody has chalked CHARTER on the step."),
    N((s) => (MT("zeynep")(s) ? "Zeynep" : "The ladder registrar") + " has brought the stamp book down from the ladder table, because a Charter result has to be written somewhere official."),
    { when: F("q_nathan_nathan_plays"), jump: "bench" },
    SAY("brant", (s) => "\"" + RANKNAME(s) + ". " + cap(ANTE(s)) + " against Whisper's homework. That's the ante, said out loud.\" The early laugh. \"Relax. It's a joke. The ante isn't.\""),
    IF((s) => CB.weak(s).indexOf("sammy") >= 0, SAY("brant", "\"'The dark'?\" The early laugh. \"Which day was that, Whisper? Where?\" He flicks the page. \"Your homework's got holes.\"")),
    IF((s) => CB.weak(s).indexOf("sammy") >= 0, CB.cross("sammy")),
    // Brants Deck: die Quest-Fassung academy_brant_charter (academy/data/decks/figures/brant_charter.txt, wie Livvies Charter-Duell).
    // O-367: gegen das Bibel-„Pyre“ gewann Rowans Startdeck CPU gegen CPU 36 von 40 (90 %), gegen die Charter-Fassung 75 von 120 (62,5 %).
    { duel: "q_nathan_charter", arena: "holoarena", opponent: "brant", opponentName: "Brant Kessler", deckId: "brant_charter", mustWin: false,
      onWin: [{ flag: "q_nathan_won" }, AFF(ID, 3, "Won them back"),
        N("Brant looks at the table for a long moment after it ends. Then at the crowd. Then, because the Charter binds and everyone heard the ante, he starts taking cards out of his deck box.")],
      onLose: [{ flag: "q_nathan_lost" }, PAY_ANTE,
        N((s) => "It isn't close at the end. Brant's orcs come in a wave and keep coming. He holds out his hand, and the Charter means you put " + ANTE(s) + " in it."),
        SAY("brant", "\"Good game.\" He means it as a bruise."),
        SAY("nathan", "\"It's still TRUE.\" Loud, to the whole Terraces, to Brant's back. \"Losing doesn't make it not true! It's WRITTEN!\""),
        AFF(ID, 2, "Played for us anyway")] },
    { time: 25 },
    { when: F("q_nathan_won"), jump: "back" },
    { jump: "to_tavita" },
    // Nathan spielt, Rowan auf der Bank
    { label: "bench" },
    SAY("brant", "\"Whisper. Three lucky Rares against your homework. Said out loud.\" The early laugh. \"Sit down, then.\""),
    N("You sit on the bench behind Nathan's shoulder, where the witness sits. You can see his hand. So, for the first three turns, can nobody else."),
    { when: F("q_nathan_coached"), jump: "bench_win" },
    N("On the fourth turn he starts to explain. Not on purpose. \"Okay, so I've got the — no. I mean. I might have a —\" Brant smiles and plays around exactly that, and around the next thing too."),
    N("It goes on two more turns than it should, because Nathan doesn't know how to stop. Then his last Hero goes, and the Terraces go quiet."),
    { flag: "q_nathan_lost" },
    SAY("nathan", "\"Good game.\" He hands over three Rares, one by one, and his voice only goes on the last one. Then he stands up on the bench. \"It's still TRUE! Losing doesn't make it not true! It's WRITTEN!\""),
    AFF(ID, 1, "Sat on the bench for me"),
    { time: 30 },
    { jump: "to_tavita" },
    { label: "bench_win" },
    N("On the fourth turn you can see him want to explain. His mouth opens. He shuts it so hard you hear his teeth."),
    N("He plays the rest of it in total silence, which no one on the Terraces has ever heard him do. Brant keeps looking up at him, waiting for the tell, and it never comes. Nathan's old men grind the orcs down one argument at a time."),
    N("When it's over he turns around to you on the bench, still silent. Then all at once:"),
    SAY("nathan", "\"I DIDN'T SAY ANYTHING. For TWENTY MINUTES. Rowan. That's a RECORD.\""),
    { flag: "q_nathan_won" }, AFF(ID, 3, "Taught me silence and watched me win"),
    { time: 30 },
    { label: "back" },
    QUEST.stage(ID, 4),
    { scene: "q_nathan_return" },
    { end: true },
    // Niederlage: der Beweis bleibt wahr und geht an Tavita
    { label: "to_tavita" },
    SAY("nathan", "\"It's still true.\" Afterwards, on the top step, small. \"I'm taking it to Tavita. Tonight. Myself.\" He holds the notebook against his chest. \"He can't argue with it. Nobody can argue with it. It's in CAPITALS.\""),
    SET("q_nathan_route", "tavita"), { flag: "q_nathan_tavita_given" }, SET("q_nathan_ret_day", (s) => s.day + 2), QUEST.stage(ID, 3),
    NOTE(ID, "Lost the Charter Duel against Brant, and took the notebook to Tavita himself the same night: 'It's still true.'")
  ]
});

// ═══════════════ 4 · Rückgabe und Abschluss ═══════════════
// Ort der Rückgabe im Text: nach dem Charter-Sieg gleich auf den Terraces, sonst auf dem Row
const PLACE = (s) => (F("q_nathan_won")(s) ? "Terraces" : "Row");
// Was Nathan vorliest: die stehenden Karten-Zeilen, höchstens zwei (Boxlänge); Sammy nur berichtigt und nur als SOMEBODY
const STANDS = (s, k) => CB.has(s, k) && !CB.crossed(s, k);
const READ = (s, loud) => { const out = [];
  if (STANDS(s, "moth")) out.push(loud ? "TRIXIE. MOTHARCH SQUIRE, FOIL. TERRACES. A LOAN!" : "Trixie. Motharch Squire. Terraces.");
  if (STANDS(s, "tomi")) out.push(loud ? "TOMI. " + WORDS(CB.pages(s)).toUpperCase() + " BINDER PAGES. FRIDAYS!" : "Tomi. " + cap(WORDS(CB.pages(s))) + " pages. Fridays.");
  if (STANDS(s, "sammy") && CB.fixed(s, "sammy")) out.push(loud ? "SOMEBODY. ONE RARE. TERRACES, WEEK TWO!" : "Somebody. One Rare. Week two.");
  if (STANDS(s, "ed")) out.push(loud ? "ED. BEST CARD. CAME BACK BY ITSELF. STILL COUNTS!" : "Ed. Best card. Came back by itself.");
  return out.slice(0, 2); };
// was beim lauten Vorlesen über den Tisch geht (Schlüssel: erstes Wort der Zeile)
const ASIDE = { TRIXIE: "The card goes into his hand.", TOMI: "A wad of sleeved pages.", SOMEBODY: "A card, face down. Nobody asks.",
  ED: "Nothing to hand over. He reads it anyway." };

scene("q_nathan_return", {
  background: "@view",
  steps: [
    { when: NOT(F("q_nathan_won")), bg: "commons_beach" },
    N("A fist on the door of Bungalow 7.", { when: (s) => NF("q_nathan_won")(s) && s.location === "commons_room" }),
    SAY("nathan", "\"ROWAN. He's HERE. On the Row. Come ON.\"", { when: (s) => NF("q_nathan_won")(s) && s.location === "commons_room" }),
    { show: ["nathan", "brant"] },
    ...BRANT_IN,
    { when: AND(ROUTE("tavita"), NOT(F("q_nathan_won"))), jump: "tav" },
    { when: AND(ROUTE("bex"), NOT(F("q_nathan_won"))), jump: "pub" },
    { jump: "go" },
    { label: "tav" },
    { show: "tavita", for: 16 },   // Tavita bleibt bei der Rückgabe stehen („I'll be standing there being large“), bis zum exit unten
    N("After supper the Row is ordinary: porch lights, somebody's radio, Hedda's banners drying. Then Tavita comes down it with his lantern, not hurrying, and Brant Kessler walks beside him with his hands in his jacket and his face shut."),
    SAY("tavita", "\"Kessler's got some things that belong down here.\" Mild as milk. \"He's going to give them back now. Nobody's going to make a song about it.\" A look at Nathan. \"Are they, Whisper.\""),
    { jump: "go" },
    { label: "pub" },
    N("The evening after the show, the Row is fuller than it ought to be. Half the Commons is on its porches pretending to do something else. When Brant comes down between the bungalows with a deck box under his arm, nobody pretends any more."),
    SAY("brant", "\"Heard I was on the radio.\" To nobody, to everyone. The laugh comes early and nobody catches up with it. \"Fine. FINE. Here's your radio.\""),
    { label: "go" },
    N("Nathan opens the notebook. Brant opens the deck box. And it goes the only way it can: Brant takes a card out, and Nathan reads the line it belongs to."),
    { choice: [
      OPT("\"Nathan. Read it quietly. You don't have to win twice.\"", [
        { flag: "q_nathan_quiet" },
        SAY("nathan", "\"…Quietly.\" He looks at you, and at Brant, and back at the page. \"Okay. Quietly. I've been practicing quiet. Ish.\"") ], { when: F("q_nathan_mama") }),
      OPT("Let him read it out, as loud as he likes.", [
        { flag: "q_nathan_loud" } ]),
      OPT("Stand beside him and say nothing.", [
        { flag: "q_nathan_loud" }, N("You stand next to him. It's the same place you'd stand for anything.") ])
    ] },
    { when: F("q_nathan_quiet"), jump: "quiet" },
    // laut
    SAY("nathan", (s) => READ(s, true).map(x => "\"" + x + "\" " + ASIDE[x.split(".")[0]]).join(" ") + " \"NEXT LINE! There's MORE!\""),
    N((s) => "Every line gets a cheer from somewhere on the " + PLACE(s) + ". Brant hands over each card a little more slowly than the last, and smiles a little harder, and by the end the smile is doing all of the work on his face by itself."),
    SAY("brant", (s) => F("q_nathan_won")(s)
      ? "\"Relax.\" To the Terraces, the crowd, the stamp book. \"It's a joke.\" Nobody laughs, and he walks away up the steps like a man walking into weather."
      : "\"Relax.\" To the Row, the porches, the radio. \"It's a joke.\" Nobody laughs, and he walks away up the Row like a man walking into weather."),
    AFF("brant", -1, "Made a show of it"),
    { jump: "after" },
    // leise
    { label: "quiet" },
    N((s) => "Nathan reads each line at about half his usual volume, which on the " + PLACE(s) + " is almost private. " + READ(s, false).map(x => "\"" + x + "\" ").join("") + "Brant puts each card in his hand without looking at him."),
    N("No one cheers. There's nothing to cheer at. Halfway down the page, Brant's mouth opens for the joke, and stays open, and then shuts again on nothing at all."),
    N("When the last line is read, he stays where he is."),
    SAY("brant", "\"…Somebody took mine.\" Flat, nearly too low to hear. \"Third week. Fourth-year. Nobody wrote it down either.\""),
    N("Then he takes the Rares he won off Nathan out of the box, the ones he won fair, and puts them on top of the pile without a word, and goes."),
    LEARN("brant_5"), WITNESS(["nathan"], "brant_5"),
    AFF("brant", 2, "Didn't make me perform it"), AFF(ID, 2, "Asked me to do it quiet"),
    { label: "after" },
    // Charter-Sieg: Revanche ohne Spott (Bibel brant_e2)
    { when: F("q_nathan_won"), choice: [
      OPT("\"Brant. Rematch sometime. No ante.\"", [
        { flag: "q_nathan_rematch" },
        N("He stops. For half a second he looks almost surprised."),
        SAY("brant", "\"…Yeah. Sometime.\" He doesn't laugh."),
        AFF("brant", 2, "Offered a rematch without the mockery"), LEARN("brant_like_6") ]),
      OPT("Let him go.", [])
    ] },
    { exit: "brant" }, { exit: "tavita" },
    CB.returned(), QUEST.stage(ID, 5),
    LEARN("brant_x_returned_cards"),
    // Abschluss: das Heft
    N("Afterwards Nathan sits on the steps of Bungalow 7 with the notebook and the red pen, and writes the last line himself, slowly, in capitals that take up most of the page."),
    N("CASE CLOSED. I WAS RIGHT."),
    SAY("nathan", "\"I was right.\" He looks at it. \"I've been right before. Like twice. Nobody WROTE it.\""),
    N("Then he turns to the very back of the notebook, past the aliens and Bigfoot and the fourth major, to a page with nothing on it, and writes, in block letters with a box drawn around them, your name. Underneath: THE ONE WITNESS I TRUST."),
    SAY("nathan", "\"There. You're in the back. The back's the important bit. That's where they put the index.\""),
    { choice: [
      OPT("\"Thanks, Nathan.\"", [SAY("nathan", "\"Don't thank me. I'm just writing things down. It's my JOB.\" He is grinning so hard it has to hurt.")]),
      OPT("\"You wrote it. I just read it.\"", [SAY("nathan", "\"You read it OUT LOUD. That's the hard bit.\" He thinks. \"No. Writing it's the hard bit. Both bits are hard. We did BOTH bits.\"")])
    ] },
    LEARN("nathan_x_case_closed", "nathan_x_witness_trust"), WITNESS(["nathan"], "nathan_x_case_closed"),
    AFF(ID, 2, "Closed the case with me"),
    NOTE(ID, "Case closed: Brant handed the cards back one by one while Nathan read the owners' names from the notebook. He wrote 'CASE CLOSED. I WAS RIGHT.' and put you in the back, in block letters: THE ONE WITNESS I TRUST."),
    IF(F("q_nathan_quiet"), NOTE("brant", "Gave the Commons first-years their cards back on the Row while Nathan read the names quietly. Didn't perform it. Said someone took his, in his third week.")),
    IF(F("q_nathan_loud"), NOTE("brant", "Gave the Commons first-years their cards back on the Row while Nathan read the names out to the whole Row. Walked off saying it was a joke.")),
    QUEST.finish(ID),
    { time: 30 }
  ]
});

// ═══════════════ FASSUNG „BRANT FÄLLT“ (nur mit brant_hollowed; Akt 2, OPEN O-137) ═══════════════
scene("q_nathan_fallen", {
  background: "@view",
  steps: [
    { show: "nathan" },
    { flag: "q_nathan_fallen" },
    N("Nathan finds you with the notebook shut and both arms around it."),
    SAY("nathan", "\"Brant's in Ward B.\" He says it the way people say the weather when the weather is bad. \"They found him in the Domes. At a table. And on the table there were CARDS, Rowan. Stacks. With names on.\""),
    SAY("nathan", "\"Somebody did my homework and then he got SICK.\" He looks down at the notebook. \"That's not how a case is supposed to go. That's not ANY way.\""),
    { think: "Nobody did his homework. Somebody just finished it." },
    N("The cards go back through Tavita. Tavita stands at the kitchen table on the Row with the stacks in front of him and Nathan's reordered page beside them, and reads the names off it, one line a card, and nobody has to ask whose is whose."),
    SAY("nathan", "\"Two of his friends tried to sell 'his collection' at the Sleeve and Binder. Yesterday.\" A small, fierce nod. \"I put the notebook on Dex's counter. He READ it. All of it. Then he threw them OUT. Like, physically. Like a DOOR.\""),
    { choice: [
      OPT("\"Do you want to go and see him? I'll come.\"", [
        { flag: "q_nathan_ward_with" },
        SAY("nathan", "\"I was going to read him the names. Like I planned. So he'd HEAR them.\" Quiet. \"Yeah. Come. Please.\""),
        { scene: "q_nathan_ward" } ]),
      OPT("\"You don't owe him anything, Nathan.\"", [
        SAY("nathan", "\"I know.\" He stands up anyway. \"I'm going to read him the names. That was the PLAN. A plan's a plan.\" He goes. You let him."),
        { exit: ID },
        { time: 60 },
        { show: "nathan" },
        N("He comes back an hour later and sits down next to you without saying anything, which is the third time ever."),
        SAY("nathan", "\"He didn't know his name, Rowan. I said 'Brant' and he didn't — it didn't go anywhere.\" He opens the notebook to show you. \"I stopped after the second line.\""),
        { scene: "q_nathan_closed_sad" } ])
    ] },
    { time: 20 }
  ]
});
scene("q_nathan_ward", {
  background: "infirmary_ward",
  steps: [
    { show: "nathan" },
    N("Ward B is quiet enough to hear the drip stands. Brant is sitting up in a bed by the window with his eyes open, breathing, and nobody there. His chain is in a dish on the locker."),
    SAY("nathan", "\"Brant.\" Nothing. Not a flicker."),
    SAY("nathan", (s) => "\"" + (READ(s, false)[0] || "Nathan. Two Rares. Terraces.") + "\" He reads it at about half his usual volume, from the open notebook, and watches the bed."),
    SAY("nathan", (s) => "\"" + (READ(s, false)[1] || "Tomi. Binder pages. Fridays.").split(" ").slice(0, 2).join(" ") + " —\" He stops. He shuts the notebook on his thumb. \"He doesn't know whose they are. He doesn't know whose HE is.\""),
    N("You walk back down the hill together. He doesn't say anything the whole way, which is the third time ever."),
    { time: 60 },
    { scene: "q_nathan_closed_sad" }
  ]
});
scene("q_nathan_closed_sad", { steps: [
  { show: "nathan" },
  N("On the steps of Bungalow 7 he writes the last line, in capitals. CASE CLOSED. Underneath, where I WAS RIGHT was always going to go, he writes something else."),
  N("NOBODY WON."),
  SAY("nathan", "\"I was right. It just doesn't feel like anything.\" He turns to the very back, and writes your name there anyway, in a box. THE ONE WITNESS I TRUST. \"That bit's still true. That bit's always true.\""),
  LEARN("nathan_x_witness_trust", "nathan_x_nobody_won"),
  NOTE(ID, "Brant fell before the case was closed. Nathan read him two names in Ward B and stopped. He wrote 'CASE CLOSED' and 'NOBODY WON', and put you in the back as THE ONE WITNESS I TRUST."),
  QUEST.stage(ID, 5), QUEST.finish(ID)
] });

// ═══════════════ Keine Sackgasse: Rowan tut nichts ═══════════════
// Die Quest hält, solange sie läuft, alle anderen Quests und Nathans Fall auf (70-quests.js). Darum: Hat Rowan drei Tage nach der Wahl des
// Wegs nichts getan, oder kommt er nicht zum Charter-Termin (ein Tag Luft), bringt Nathan das Heft selbst zu Tavita (wie nach einer
// verlorenen Charter). Kein Fehlschlag: Die Rückgabe auf der Row und das Ende laufen wie im Tavita-Weg.
// Charter-Weg: gezählt werden nur Mittage, an denen Rowan Brant wirklich herausfordern konnte (Werktag, kein Cup-Tag), mindestens zwei
const LUNCHES = (s) => { let n = 0; for (let d = (V(s, "q_nathan_route_day") || 99) + 1; d <= s.day; d++) if (DOWOF(d) <= 4 && !CUP(d)) n++; return n; };
const STALLED = (s) => RUN(s) && !FALLEN(s) && (
  (STG(s) === 2 && s.day >= (V(s, "q_nathan_route_day") || 99) + 3 && (!ROUTE("charter")(s) || LUNCHES(s) >= 2)) ||
  (STG(s) === 3 && ROUTE("charter")(s) && F("q_nathan_challenged")(s) && NF("q_nathan_won")(s) && NF("q_nathan_lost")(s)
    && s.day > (V(s, "q_nathan_duel_day") || 99) + 1));
scene("q_nathan_stall", {
  background: "@view",
  steps: [
    { show: "nathan" },
    { flag: "q_nathan_stalled" },
    N("Nathan is waiting for you with the notebook nowhere in sight."),
    SAY("nathan", "\"I took it off your shelf. Sorry. It's my notebook.\" He takes a breath. \"And I gave it to Tavita. Myself. On the Quad, with the lantern and everything.\"", { when: ROUTE("tavita") }),
    SAY("nathan", "\"I went to the studio. I stood outside the door for an HOUR.\" A pause. \"The light never went off. So I took it to Tavita instead. Myself.\"", { when: ROUTE("bex") }),
    SAY("nathan", "\"The bench was empty.\" Not loud. \"You can't do a Charter without your witness. I checked. So I took it to Tavita. Myself.\"", { when: AND(ROUTE("charter"), F("q_nathan_challenged"), F("q_nathan_nathan_plays")) }),
    SAY("nathan", "\"You didn't come.\" Not loud. \"Brant sat there a whole lunch with his feet up, and then he started laughing again. I didn't wait for another lunch. I took it to Tavita. Myself.\"", { when: AND(ROUTE("charter"), F("q_nathan_challenged"), NF("q_nathan_nathan_plays")) }),
    SAY("nathan", "\"I sat on the Terraces at lunch. Brant sat there too. He WAVED.\" A pause. \"So I took it to Tavita. Myself.\"", { when: AND(ROUTE("charter"), NF("q_nathan_challenged")) }),
    SAY("nathan", "\"He read the WHOLE thing. Even the arrows. He said 'Who wrote this out?' and I said 'my roommate', and he said 'good'.\""),
    { choice: [
      OPT("\"Sorry. I should have been there.\"", [
        SAY("nathan", "\"Yeah.\" Then, because he can't help it: \"It's fine. It's FINE. You did the reading. The reading was the hard bit.\"") ]),
      OPT("\"You did it on your own. That's good, Nathan.\"", [
        SAY("nathan", "\"I DID do it on my own.\" He thinks about this, and cheers up all at once. \"I did, didn't I. I walked right up to him.\""),
        AFF(ID, 1, "Said I did it right on my own") ]),
      OPT("Say nothing.", [
        N("He waits a second, in case you are going to. Then he shrugs, which on Nathan takes his whole body.") ])
    ] },
    SAY("nathan", "\"Two days, he said. After supper, on the Row. He's going to make Brant bring them down himself.\""),
    AFF(ID, -1, "Left me to do it alone"),
    SET("q_nathan_route", "tavita"), { flag: "q_nathan_tavita_given" }, SET("q_nathan_ret_day", (s) => s.day + 2), QUEST.stage(ID, 3),
    NOTE(ID, "Took the notebook to Tavita himself when Rowan didn't come through. Tavita read all of it, the arrows too."),
    { time: 10 }
  ]
});
// Bex-Weg: Rowan war am Sendeabend nicht im Studio. Bex hatte Nathan gebucht; er war allein auf Sendung und erzählt es.
const AIR_MISSED = (s) => RUN(s) && STG(s) === 3 && ROUTE("bex")(s) && F("q_nathan_bex_booked")(s) && NF("q_nathan_aired")(s) && !FALLEN(s)
  && (s.day > (V(s, "q_nathan_air_day") || 99) || (s.day === V(s, "q_nathan_air_day") && s.minutes >= 21 * 60));
scene("q_nathan_air_heard", {
  background: "@view",
  steps: [
    { show: "nathan" },
    SAY("nathan", "\"You MISSED it!\" Not cross. There isn't room in him for cross. \"I was ON. On the TOP DECK. INSIDE the glass, Rowan. There's TAPE on the floor for where you sit, and I sat on it.\""),
    SAY("nathan", "\"I read the whole page and I didn't stop once. She didn't say anything the whole time. She just turned the other microphone round at me and LISTENED.\""),
    SAY("nathan", "\"She said come back.\" He hugs the notebook. \"She said she doesn't say that. I've heard every episode. She DOESN'T.\""),
    { choice: [
      OPT("\"I'm sorry I wasn't there.\"", [
        SAY("nathan", "\"You'd have been on the step. That's where I'd have put you.\" A pause. \"Next time. There's going to be a next time. She SAID.\"") ]),
      OPT("\"Tell me all of it.\"", [
        N("He tells you all of it, twice, the second time with the voices."),
        AFF(ID, 1, "Wanted to hear all of it"), { time: 15 } ])
    ] },
    // Rückgabe am Abend nach der Sendung („The evening after the show“); erfährt Rowan es erst an diesem Abend, am nächsten
    { flag: "q_nathan_aired" }, SET("q_nathan_ret_day", (s) => Math.max(s.day + (s.minutes >= 17 * 60 ? 1 : 0), (V(s, "q_nathan_air_day") || s.day) + 1)), QUEST.stage(ID, 4),
    LEARN("nathan_x_on_air"), WITNESS(["bex"], "nathan_x_case_cards"),
    NOTE(ID, "Read his case live on The Top Deck from the reordered notebook, on his own. Bex told him to come back."),
    { time: 5 }
  ]
});

// ═══════════════ Ereignisse ═══════════════
W.events = W.events || [];
const START_OK = (s) => Q.ready(s, ID) && NATHAN_HOME(s) && !FALLEN(s);
W.events.push(
  // Einstieg: in Bungalow 7 oder auf seiner Veranda (die Row), solange Nathan wach zu Hause ist
  { id: "ev_q_nathan_start", scene: "q_nathan_start", at: "commons_room", from: "21:00", to: "23:00", when: START_OK },
  { id: "ev_q_nathan_start_porch", scene: "q_nathan_start", at: "commons_beach", from: "21:00", to: "23:00", when: START_OK },
  // Ordnen: am Vorabend des Freitags oder später, abends in den Commons (sonst über „How's the case?“)
  { id: "ev_q_nathan_order", scene: "q_nathan_order", once: false, from: "19:00", to: "23:00",
    when: (s) => OPEN_CASE(s) && IN_COMMONS(s) && s.day >= (V(s, "q_nathan_due") || 99) - 1 },
  // Charter: Herausforderung werktags mittags auf den Terraces; Duell am gebuchten Tag (Brant wartet bis zu zwei Tage)
  { id: "ev_q_nathan_challenge", scene: "q_nathan_challenge", once: false, at: "duel_terraces", from: "11:30", to: "14:00",
    when: (s) => AT_STAGE(2)(s) && ROUTE("charter")(s) && !FALLEN(s) && DOW(s) <= 4 && !CUP(s.day) && NF("q_nathan_challenged")(s) && V(s, "q_nathan_chal_skip") !== s.day },
  { id: "ev_q_nathan_charter", scene: "q_nathan_charter", once: false, at: "duel_terraces", from: "12:45", to: "14:00",
    when: (s) => AT_STAGE(3)(s) && ROUTE("charter")(s) && !FALLEN(s) && F("q_nathan_challenged")(s) && s.day >= (V(s, "q_nathan_duel_day") || 99) },
  // Bex: am gebuchten Sendeabend (verpasst: Nathan war allein dort, q_nathan_air_heard)
  { id: "ev_q_nathan_air", scene: "q_nathan_air", once: false, at: "broadcast_studio", from: "18:30", to: "21:00",
    when: (s) => AT_STAGE(3)(s) && ROUTE("bex")(s) && !FALLEN(s) && s.day === V(s, "q_nathan_air_day") },
  // Rückgabe auf der Row (Tavita- und Bex-Weg, auch nach verlorenem Charter-Duell); überall in den Commons, damit sie nicht ausbleibt
  // (die Szene stellt die Row als Bühne; im Bungalow klopft Nathan)
  { id: "ev_q_nathan_return", scene: "q_nathan_return", once: false, from: "18:30", to: "23:00",
    when: (s) => RUN(s) && IN_COMMONS(s) && (STG(s) === 3 || STG(s) === 4) && !FALLEN(s) && (ROUTE("tavita")(s) && F("q_nathan_tavita_given")(s) || ROUTE("bex")(s) && F("q_nathan_aired")(s))
      && s.day >= (V(s, "q_nathan_ret_day") || 99) },
  // Keine Sackgasse: Nathan bringt das Heft selbst zu Tavita / erzählt von der Sendung, die Rowan verpasst hat
  { id: "ev_q_nathan_stall", scene: "q_nathan_stall", once: false, from: "19:00", to: "23:00", when: (s) => STALLED(s) && IN_COMMONS(s) },
  { id: "ev_q_nathan_air_heard", scene: "q_nathan_air_heard", once: false, from: "07:00", to: "23:00", when: (s) => AIR_MISSED(s) && IN_COMMONS(s) },
  // Brant fällt (Akt 2, Bibel-Flag brant_hollowed), solange die Quest läuft und nichts zurückgegeben ist
  { id: "ev_q_nathan_fallen", scene: "q_nathan_fallen", from: "07:30", to: "22:00",
    when: (s) => RUN(s) && FALLEN(s) && !CB.isReturned(s) && IN_COMMONS(s) && NF("q_nathan_fallen")(s) }
);

// ═══════════════ Gesprächsoptionen (99-talk-route.js, STORY.talkExtra) ═══════════════
STORY.talkExtra = STORY.talkExtra || [];
const LEAD = (id, key, text, sc, extra) => ({ text, when: (s) => OPEN_CASE(s) && !CB.has(s, key) && (!extra || extra(s)), steps: [ME(text), { scene: sc }] });
const LEAD_ = { // (Spuren, die Rowan selbst ausspricht)
  trixie: [LEAD("trixie", "moth", "\"Trixie, can I ask about your Moth?\"", "q_nathan_l_trixie")],
  ed: [LEAD("ed", "ed", "\"Ed, did you lose a card to Brant?\"", "q_nathan_l_ed")],
  sammy: [LEAD("sammy", "sammy", "\"Sammy, Nathan says you lost a card.\"", "q_nathan_l_sammy")],
  hedda: [LEAD("hedda", "hedda", "\"Hedda, what's the petition about?\"", "q_nathan_l_hedda")],
  tomi: [LEAD("tomi", "tomi", "\"Tomi, can I see your binder? The back of it.\"", "q_nathan_l_tomi")],
  dex: [LEAD("dex", "dex", "\"Has anyone tried to sell you a card that isn't theirs?\"", "q_nathan_l_dex", NF("q_nathan_dex_shut"))],
  gideon: [LEAD("gideon", "gideon", "\"Does Brant Kessler owe you money?\"", "q_nathan_l_gideon", (s) => F("q_nathan_gid_lead")(s) && s.day >= 15)],
  odalys: [{ text: "\"Mama, do you know Brant Kessler?\"", when: (s) => RUN(s) && STG(s) <= 3 && !FALLEN(s) && NF("q_nathan_mama")(s),
    steps: [ME("\"Mama, do you know Brant Kessler?\""), { scene: "q_nathan_l_mama" }] }],
  nathan: [{ text: "\"How's the case?\"", when: (s) => RUN(s) && STG(s) >= 1 && STG(s) <= 4 && !FALLEN(s),
    steps: [ME("\"How's the case?\""), { scene: "q_nathan_check" }] }],
  tavita: [{ text: "Give Tavita Nathan's notebook.", when: (s) => AT_STAGE(2)(s) && ROUTE("tavita")(s) && !FALLEN(s), steps: [{ scene: "q_nathan_tavita" }] }],
  bex: [{ text: "\"Bex. I've got a story, and somebody who wants to read it.\"", when: (s) => AT_STAGE(2)(s) && ROUTE("bex")(s) && !FALLEN(s),
    steps: [ME("\"Bex. I've got a story, and somebody who wants to read it.\""), { scene: "q_nathan_bex" }] }]
};
STORY.talkExtra.push((id) => LEAD_[id] || null);

// ═══════════════ Kalender (nur feste Termine, die Rowan kennt) ═══════════════
const DX = (window.ppDatesExtra = window.ppDatesExtra || []);
DX.push(
  { day: (s) => V(s, "q_nathan_air_day") || null, at: "19:00", short: "Nathan on air", title: "The Top Deck, live: Nathan reads his notebook", place: "broadcast_studio",
    known: (s) => RUN(s) && F("q_nathan_bex_booked")(s) && NF("q_nathan_aired")(s) },
  { day: (s) => V(s, "q_nathan_duel_day") || null, at: "13:00", short: "Charter Duel", title: "Charter Duel with Brant Kessler on the Terraces: every card in Nathan's notebook is the ante", place: "duel_terraces",
    known: (s) => RUN(s) && F("q_nathan_challenged")(s) && NF("q_nathan_won")(s) && NF("q_nathan_lost")(s) },
  { day: (s) => V(s, "q_nathan_ret_day") || null, at: "18:30", short: "The Row", title: "On the Row after supper: Brant hands the cards back, Tavita stands by", place: "commons_beach",
    known: (s) => RUN(s) && ROUTE("tavita")(s) && F("q_nathan_tavita_given")(s) }
);
})(defineWorld, defineScene);
</script>
