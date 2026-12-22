<script>/* 46f-classes.js */
// WERKTAGE, TEIL 3: ABHOLEN, UNTERRICHT, ABSETZEN (Spielgestalter 14.12.2026, Regel: academy/writing/WEEKDAYS.md Abschnitte 4–6).
// Die Tage 3–5 sind in 46c-weekday.js eingetragen; hier stehen ihre Szenen:
//   pick_3/4/5  08:55: jemand holt Rowan dort ab, wo er steht (Tag 3 und 4 Nathan, Tag 5 die Partnerin des Mixers, sonst Nathan).
//               Ohne Wahl in Woche 1. Endet am Unterrichtsort (endAt).
//   Unterricht  Tag 3: umb_rollcall (Lore & History, 56-arc1-closed.js) · cp150_d3 (Table Practicum, dies hier)
//               Tag 4: cp101_d4 (Tempo & Resource) · rj101_d4 (Rules & Judging)      Tag 5: umb_design_class · cp150_d5
//               Die vier Stunden hier sind STUBS: kurz, voll bespielt mit der Lehrkraft, einer Wahl und der Klasse; die echten Stunden
//               (Wochenpläne der Bibel, curriculum.COURSES[].weeks) folgen später und ersetzen sie unter derselben Szenen-Id.
//   end_3/4/5   Absetzen am Unterrichtsort, die Klasse strömt hinaus, am Date-Tag spricht die Partnerin Rowan an.
// Zeit (Spielgestalter 14.12.2026): Unterricht 1 09:00–≈10:45, Mittag 11:00–≈12:15 (46g-lunch.js), Unterricht 2 12:30–≈13:55.
(function (world, scene) {
const N = (text, o) => Object.assign({ text }, o || {});
const SAY = (id, text, o) => Object.assign({ say: id, text }, o || {});
const ME = (text) => ({ say: "rowan", text });
const TH = (text, o) => Object.assign({ think: text }, o || {});
const HM = (t) => { const p = t.split(":"); return (+p[0]) * 60 + (+p[1]); };
const AT = (t) => ({ run: (s) => { if (s.minutes < HM(t)) s.minutes = HM(t); } });
const F = (k) => (s) => !!(s.flags || {})[k];
const NF = (k) => (s) => !(s.flags || {})[k];
const RT = (s) => (STORY.romance && STORY.romance.route && STORY.romance.route(s)) || null;
// Wo steht Rowan gerade? (für den Satz, mit dem ihn jemand um 08:55 findet)
// Sitzt Rowan auf der eigenen Veranda (Zeitvertreib „Sit on the porch steps“, 48i-idle.js: STORY.idle.sitting), findet man ihn dort
const PL = (s) => (STORY.idle && STORY.idle.sitting && STORY.idle.sitting(s, "porch")) ? "on the steps of bungalow 7" : ({
  commons_beach: "on the sand in front of the Commons", commons_kitchen: "by Mama's kitchen door", commons_room: "at the door of bungalow 7",
  quad: "on the Quad", main_gate: "by the Main Gate", rare_lobby: "on the steps of the Rare Hall", great_arena: "at the edge of the Great Arena",
  duel_terraces: "on the Duel Terraces", trial_dome: "outside the Trial Domes"
}[s.location] || "right where you are standing");

// ══════════════ ABHOLEN ══════════════
scene("pick_3", {
  endAt: "lecture_hall",
  steps: [
    { flag: "wd3_picked" },
    { show: "nathan" },
    { text: (s) => "Five to nine. Down the path, from the Commons, something small and fast is coming that turns out to be Nathan, " + PL(s) + " in under a minute, because he has already looked for you in four other places." },
    SAY("nathan", "\"Rowan! RowanRowanRowan! Lecture Hall! Nine o'clock! The hall's a seven-minute walk if you go like a person and four if you go like me, and I've decided we go like me!\""),
    { when: (s) => !!s.flags["met_baylee"], show: "baylee" },
    { when: (s) => !!s.flags["met_baylee"], text: "Baylee turns up on your other side, hands in his pockets, not running. He somehow arrives at exactly the same moment." },
    SAY("nathan", "\"First class! First real class! What if she asks me something? What if she asks YOU something?\""),
    TH("Seven minutes' worth of Nathan. Down the long path, past the fountain, and up the hill to the hall, with the bell somewhere over my head counting us down."),
    { run: (s) => { s.minutes = Math.max(s.minutes, HM("08:58")); } }
  ]
});

scene("pick_4", {
  endAt: "lecture_hall",
  steps: [
    { flag: "wd4_picked" },
    { show: "nathan" },
    { text: (s) => "Five to nine. Nathan finds you " + PL(s) + ", and for once he does not run. He walks, very straight, with the face of a boy being taken to a dentist he admires." },
    SAY("nathan", "\"Tempo and Resource. The Lecture Hall. He calls on people by rank. Out loud. In order.\""),
    TH("In order. As in, from the bottom up, or from the top down, and I don't know which is worse."),
    { when: (s) => !!s.flags["met_baylee"], show: "baylee" },
    { when: (s) => !!s.flags["met_baylee"], text: "Baylee falls in beside you without a word. In his breast pocket is something shaped like a notebook. It is, as far as you know, the first thing he has ever taken to a class." },
    SAY("nathan", "\"If he asks me my number, I'm going to say it very clearly. Like a pilot.\""),
    { run: (s) => { s.minutes = Math.max(s.minutes, HM("08:58")); } }
  ]
});

const PARTNER_LINES = {
  inya: [
    { text: "Five to nine. A shadow on the path, and then Inya, who has not been walking so much as trailing a straight line to you through the crowd." },
    SAY("inya", "\"Vance. Five minutes. Design Lab. Chuck says nobody is late if they've got a drawing, and I've got a drawing.\""),
    { text: "She holds up a rolled sheet. A rabbit, fully armored, riding a smaller rabbit. Neither seems surprised." },
    SAY("inya", "\"It's not a joke. It's a unit.\" She falls in step. \"And tonight is tonight. We'll talk about tonight after. Walk.\"")
  ],
  fiona: [
    { text: "Five to nine. Fiona is waiting on the path with her bag over one shoulder and her watch held up between two fingers, as if it has disappointed her." },
    SAY("fiona", "\"Rowan Vance. You are not late. You are three minutes from being late, which is the same thing wearing a better coat.\""),
    SAY("fiona", "\"Design Lab. Come. I want to see what Mr. Kaboom does with thirty-eight people and no instructions.\" She starts walking, and she does not check that you follow. She knows.")
  ],
  marit: [
    { text: "Five to nine. A shout from three hundred yards: \"VANCE! HEY!\" Marit takes the last of the distance at a trot, a drumstick in one hand like a baton, a bagel in the other." },
    SAY("marit", "\"**Design Lab, five to.** I'm early to everything, it's how I get the front row. Walk with me, you're my wingman.\""),
    SAY("marit", "\"Tonight, Vance.\" Quieter, but not by much. \"I've got stuff to show you. Don't ask. Wear something you can sweat in.\"")
  ],
  pippa: [
    { text: "Five to nine. Pippa is sitting on a low wall near the path with a camera in her lap, and when you pass she lifts it, shoots, and lowers it before you can say anything." },
    SAY("pippa", "\"Sorry. The light's very good on your face this morning.\" A beat. \"It won't last. It's the kind of light that has an appointment.\""),
    SAY("pippa", "\"I'll walk you to the Lab. If that's all right. I have Card Design too, I think. I have every class too, I think. I forget.\" She smiles at the camera, not at you, and falls in beside you.")
  ]
};
scene("pick_5", {
  endAt: "design_lab",
  steps: [
    { flag: "wd5_picked" },
    ...Object.keys(PARTNER_LINES).map((id) => ({ when: (s) => RT(s) === id, show: id })),
    ...Object.keys(PARTNER_LINES).flatMap((id) => PARTNER_LINES[id].map((st) => Object.assign({}, st, { when: (s) => RT(s) === id }))),
    // ohne Partnerin (keine Route, Sunny oder noch nicht gefragt): Nathan
    { when: (s) => !PARTNER_LINES[RT(s)], show: "nathan" },
    { when: (s) => !PARTNER_LINES[RT(s)], text: (s) => "Five to nine. Nathan finds you " + PL(s) + ", already moving, already talking, one arm full of drawing paper he was not asked to bring." },
    { when: (s) => !PARTNER_LINES[RT(s)], say: "nathan", text: "\"Card Design! The Design Lab! Chuck! Mr. Kaboom! I'm going to make a card today and it's going to be PERFECT, and tonight, the bonfire, our bonfire, did I say that already? I said that already.\"" },
    { when: (s) => !PARTNER_LINES[RT(s)] && !!s.flags["met_baylee"], show: "baylee" },
    { when: (s) => !PARTNER_LINES[RT(s)] && !!s.flags["met_baylee"], text: "Baylee, one pace behind, carries three pencils and a ruler. He seems to have decided somebody should." },
    { run: (s) => { s.minutes = Math.max(s.minutes, HM("08:58")); } }
  ]
});

// ══════════════ TABLE PRACTICUM (Tag 3, Trial Domes) ══════════════
// Zeit-Echo der Fähre (Bibel plot.TIMELINE t_ferry_echo_*): die Flags der Loungepartie bestimmen, wer wen zum Spiel holt.
const FERRY = (s) => s.flags.ferry_table_won ? "won" : s.flags.ferry_table_lost ? "lost" : s.flags.ferry_inya_won ? "inya" : s.flags.ferry_table_settled ? "settled" : "default";
scene("cp150_d3", {
  background: "trial_dome",
  steps: [
    { run: (s) => { s.location = "trial_dome"; } },
    AT("12:28"),
    { music: "friends" },
    N("Dome 1 again, and somebody has put it to bed: the projectors dark in their lattice, and green felt laid over all ten holo-tables. Two chairs at each, more first-years than chairs, and all of them have discovered that a felt table is very difficult to stand next to."),
    { show: "rox" },
    N("Coach Delgado sits on a stool in the middle of the floor with a clipboard on her knee. She does not stand. She does not need to."),
    SAY("rox", "\"Sit.\" They sit. \"Table Practicum. Not theory. Nobody here learns how to play. You learn how to sit at a table like somebody who is meant to be there.\""),
    SAY("rox", "\"Back straight. Hands on the felt where I can see them. Say what you play, out loud, in the order you play it. If you want to be a coward, do it quietly and in a bad chair. Not at my tables.\""),
    N("She lets that settle. Then she taps the clipboard once."),
    SAY("rox", "\"And not only the plain game. This term you sit Single Hero: one Hero, nothing behind it to hide in. Doubles: two on two at one table, and you find out who listens. Deck Swap: you play the other one's deck and learn what it was for. Random Decks: the box deals, you play what it gives you. Whatever comes up, you sit the same way.\""),
    SAY("rox", "\"Today is the plain game. A whole one, start to finish, no stakes at my tables. Pair up. Two minutes. You have a stranger, or a friend; I can tell the difference, and so can they.\""),
    { when: (s) => FERRY(s) === "default", jump: "f_default" },
    { when: (s) => FERRY(s) === "won", jump: "f_won" },
    { when: (s) => FERRY(s) === "lost", jump: "f_lost" },
    { when: (s) => FERRY(s) === "inya", jump: "f_inya" },
    { jump: "f_settled" },

    // Jeder Zweig endet mit Rowan gegenüber Gideon (Spielgestalter 18.12.2026: im Practicum wird wirklich gespielt, gegen Gideon).
    { label: "f_default" },
    N("The room breaks into pairs like a plate dropped. Inya is across the felt from you before anyone else has moved, jaw set."),
    SAY("inya", "\"I'm not sitting across from a white collar today. Nathan, you. Or Vance. One of you two, now, before somebody asks.\""),
    N("It is not unkind, only exact. Nathan's hand goes up first, and she takes him off to the next table by the sleeve. Which leaves you, and an empty chair, and [[gideon|a boy in white gloves]] standing beside the only other one."),
    SAY("rox", "\"Pryce. Vance. Sit.\" The clipboard has spoken."),
    MET("gideon", "Gideon Pryce"),
    SAY("gideon", "\"Mr. Vance.\" He sits, and lays his gloves beside the deck. \"A game for nothing. Coach Delgado's rule, not mine. I shall try to bear it.\""),
    { jump: "after_pair" },

    { label: "f_won" },
    N("The pairs are still sorting themselves out when somebody crosses the dome, unhurried, one white glove in his hand."),
    SAY("gideon", "\"Mr. Vance. A game, if you will. Plain. No stake, and no audience.\""),
    N("Behind him the Commons first-years drift to the witness bench and sit down on it, all in a row, without being asked. Gideon pretends not to see them. It is a very good performance."),
    SAY("gideon", "\"I spent two nights thinking about the one game I saw. I would like a second to disagree with.\""),
    { jump: "after_pair" },

    { label: "f_lost" },
    N("The pairs are still sorting themselves out when Nathan tells the story again, to the whole bench, to anyone near enough. You can hear it from the felt."),
    SAY("nathan", "\"…and he carried FOUR CASES. To the TOWER. And did not DROP ONE.\" A pause for effect. \"His shoulders are made of rope.\""),
    SAY("gideon", "\"Mr. Vance.\" A nod, from across the dome. \"How are your shoulders?\" He sounds as though he genuinely wishes to know."),
    N("Inya has pulled the seat next to hers out from the table with one foot. Before you reach it, Gideon has pulled out the one across from yours."),
    SAY("gideon", "\"Your shoulders, and then a game. No stake, by Coach Delgado's rule. I shall try to bear it.\""),
    N("Inya lets her chair go back under the table, and is looking at the ceiling with great concentration. Then she finds Nathan."),
    { jump: "after_pair" },

    { label: "f_inya" },
    N("The pairs are still sorting themselves out when Inya, without looking up, hooks the chair next to hers out from the table with her foot."),
    SAY("inya", "\"Sit. Don't thank me.\""),
    SAY("rox", "\"No.\" Coach Delgado does not look up from the clipboard either. \"Bell, Whisper. Vance, Pryce. Strangers, today.\""),
    SAY("inya", "\"Rude.\" She hooks the chair back in, and goes to find Nathan."),
    SAY("gideon", "\"Mr. Vance.\" With exact courtesy, as he sits down across from you. \"It seems we are strangers. I shall do my best to keep it that way until the third turn.\""),
    { jump: "after_pair" },

    { label: "f_settled" },
    N("The pairs are still sorting themselves out when you catch a nod from across the dome. Gideon, white glove, a single dip of the head. He gives it to nobody else from the Commons."),
    N("Coach Delgado pairs the room by her clipboard, at random, and the clipboard sends Inya to Nathan and Gideon to you."),
    SAY("inya", "\"Fine.\" She looks at you very briefly on her way past. \"It's a game. That's all I want from today.\""),
    SAY("gideon", "\"Mr. Vance.\" He sits, and lays his gloves beside the deck. \"Plain, then. No stake. I am told it is good for the character.\""),
    { jump: "after_pair" },

    { label: "after_pair" },
    { show: "gideon" },
    N("Two minutes later every table is playing: a whole game, no stakes, every card said out loud. Nathan calls his in the voice of a ship's announcer. Baylee, across from somebody, says nothing, and moves, and the other kid says \"…oh.\""),
    N("Coach Delgado walks the floor with her clipboard. She stops at your table before your first card is down. She watches your hands. She watches them for a long time."),
    SAY("rox", "\"Vance. Your hands.\""),
    { choice: [
      { text: "Put them under the table.", hint: "Hide", steps: [
        N("You put them under the table. She waits. You put them back."),
        SAY("rox", "\"Under there they are a secret. Up here they are only hands.\" She writes something. \"Play.\"")
      ] },
      { text: "\"They do that.\"", hint: "Honest", steps: [
        ME("\"They do that.\""),
        SAY("rox", "\"Good.\" She makes a mark on the clipboard. \"Knowing it is half. The other half is the table. Which, Vance, is where we are. Play.\"")
      ] },
      { text: "Look at her, and play the first card.", hint: "Cool", steps: [
        N("You look at her, and play the first card, and say its name out loud. Your hands are doing something unattractive. You go on."),
        SAY("rox", "\"Mm.\" It is not praise. It is the sound of a woman who has seen a particular kind of boy before and is revising her odds.")
      ] }
    ] },
    { duel: "practicum_gideon", arena: "holoarena", opponent: "gideon", opponentName: "Gideon Pryce", mustWin: false,
      onWin: [
        N("Gideon looks at the board for a long moment, then at his own discard pile, and then, briefly, at you."),
        { when: (s) => FERRY(s) === "won", say: "gideon", text: "\"Twice, then. I had hoped the first one was the sea air.\"" },
        { when: (s) => FERRY(s) !== "won", say: "gideon", text: "\"Well played, Mr. Vance. I shall want to know how, eventually. Not today.\"" },
        N("He puts his gloves back on, one finger at a time."),
        AFF("gideon", 1, "A proper game"),
        NOTE("gideon", "Lost to you in the first Table Practicum, playing for nothing.")
      ],
      onLose: [
        N("Gideon gathers his cards before you have finished looking at the board, squares them, and lays them face down."),
        SAY("gideon", "\"Thank you, Mr. Vance. You made me work for the last two turns. I noticed.\""),
        N("He puts his gloves back on, one finger at a time."),
        AFF("gideon", 1, "A proper game"),
        NOTE("gideon", "Beat you in the first Table Practicum, playing for nothing.")
      ] },
    N("Coach Delgado is at the table again before either of you has stood up, clipboard on her forearm."),
    SAY("rox", "\"Pryce. Your turns, nine seconds, every one. Vance. Yours are four, and three of them are your hands.\" She writes."),
    SAY("rox", "\"Friday, same dome. Bring your own hands.\" She moves on."),
    TH("Ten tables, and both chairs at every one of them saying out loud what they're going to do. It's the strangest thing I've seen on this island, and I've seen a lot of strange things."),
    { run: (s) => { s.minutes = Math.max(s.minutes, HM("13:50")); } }
  ]
});

// ══════════════ TEMPO & RESOURCE (Tag 4, Lecture Hall) ══════════════
// Wo steht Rowan am Donnerstag? „up“: seit der Einstufung (Tag 1) aufgestiegen; „low“: Zeile 140 bis 144; sonst „mid“
const LADW = (s) => { const L = STORY.ladder; if (!L || !L.my) return "low"; const m = L.my(s) || 143;
  let a = null; try { a = L.rankOn(s, "rowan", 1); } catch (e) {}
  return a && m < a ? "up" : m >= 140 ? "low" : "mid"; };
scene("cp101_d4", {
  background: "lecture_hall",
  steps: [
    { run: (s) => { s.location = "lecture_hall"; } },
    { when: (s) => s.minutes < HM("08:58"), run: (s) => { s.minutes = HM("08:58"); } },
    N("The Lecture Hall, smaller than it was at Orientation; the first-years in the bottom tiers and the hologram table dark in its pit. Nobody has told anybody where to sit, and everybody has sat exactly where they were told."),
    { show: "santangel" },
    N("Professor Santángel comes down the side steps in a black turtleneck, with no papers, no pencil and no hurry. He stops at the board and writes one word on it. LEDGER."),
    SAY("santangel", "\"Every turn is a transaction. Three currencies: actions, Gold, cards. You will keep a ledger for every game you play this term. If you cannot tell me where your resources went, you did not play. You were played.\""),
    N("He caps the pen. Nobody has coughed for forty seconds."),
    // Rowan ist immer der Erste: unten (0–3 Siege, Zeile 140 und tiefer), aufgestiegen (Ranked seit Tag 2) oder mittendrin
    { when: (s) => LADW(s) === "low", ...SAY("santangel", "\"I call on you by your place on the ladder. It is the only fair order I know that nobody argues with. Let us start at the bottom.\"") },
    { when: (s) => LADW(s) === "low", text: "A pause, long enough for every one of the thirty-eight first-years to find out where the bottom is." },
    { when: (s) => LADW(s) === "up", ...SAY("santangel", "\"I call on you by your place on the ladder. It is the only fair order I know that nobody argues with. Let us start with somebody who has moved this week.\"") },
    { when: (s) => LADW(s) === "up", text: "A pause, in which thirty-seven first-years are suddenly very glad to have stayed where they were put." },
    { when: (s) => LADW(s) === "mid", ...SAY("santangel", "\"I call on you by your place on the ladder. The bottom expects me first, and the top expects me last. So let us begin where nobody has prepared.\"") },
    { when: (s) => LADW(s) === "mid", text: "A pause, long enough for every one of the thirty-eight first-years to count how far they are from the middle." },
    SAY("santangel", (s) => { const m = (STORY.ladder && STORY.ladder.my) ? STORY.ladder.my(s) : 0; return m ? "\"Vance. Row " + m + ". Tell me what a turn costs.\"" : "\"Vance. You are not on the ladder yet, which is a position of sorts. Tell me what a turn costs.\""; }),
    { choice: [
      { text: "\"Everything you did not do instead.\"", hint: "Sharp", steps: [
        ME("\"Everything you did not do instead.\""),
        SAY("santangel", "\"Adequate.\" He says it in the tone another man would use for \"superb.\" Somewhere behind you Nathan makes a small, strangled sound. \"Sit.\""),
        AFF("santangel", 1, "A sharp answer")
      ] },
      { text: "\"An action, some Gold and a card. I'd have to see the board.\"", hint: "Careful", steps: [
        ME("\"An action, some Gold and a card. I'd have to see the board.\""),
        SAY("santangel", "\"Correct. And honest. The second is rarer.\" He looks at you a moment longer. \"Sit.\"")
      ] },
      { text: "\"…A turn?\"", hint: "Blank", steps: [
        ME("\"…A turn?\""),
        SAY("santangel", "\"Yes, Mr. Vance. A turn. Take your time; I have the rest of my life.\" You do not take much time. \"Sit. We will return to it.\"")
      ] }
    ] },
    N("He works down the ladder, and up it, without once consulting a list: a girl with a clipboard answers like a bank, a boy two rows over answers in nine words and is told that nine was eight too many. Nathan, asked, says his number very clearly, like a pilot. Santángel writes nothing and misses nothing."),
    SAY("santangel", "\"Three currencies. Next week we price them. Dismissed.\""),
    { run: (s) => { s.minutes = Math.max(s.minutes, HM("10:40")); } }
  ]
});

// ══════════════ RULES & JUDGING (Tag 4, Classroom 2B) ══════════════
scene("rj101_d4", {
  background: "classroom",
  steps: [
    { run: (s) => { s.location = "classroom"; } },
    AT("12:28"),
    N("Classroom 2B is a long, light room with a whiteboard, thirty-odd desks and a window that sticks. On the board, in very small and very straight handwriting: A JUDGE DOES NOT HAVE AN OPINION."),
    { show: "hana" },
    N("Ms. Kirishima waits at the front with her hands folded on a pile of cases, and she does not so much begin the lesson as stop waiting for it to begin."),
    SAY("hana", "\"Rules and Judging. Please be precise with your terminology and do not narrate your emotions. This is not a debate. It is a measurement.\""),
    SAY("hana", "\"Today's first case. Two players, one table. One of them reaches across and touches the opponent's deck. Nobody says anything. What does a judge do first?\""),
    { choice: [
      { text: "\"Stop the clock.\"", hint: "Procedure", steps: [
        ME("\"Stop the clock.\""),
        SAY("hana", "\"Yes.\" She almost smiles; the corner of her mouth thinks about it. \"Stop. Call it. And only then ask what happened. In that order, every time. Thank you, Mr. Vance.\""),
        AFF("hana", 1, "Right order"), { flag: "rj101_clock" }
      ] },
      { text: "\"Ask what happened.\"", hint: "Kind", steps: [
        ME("\"Ask what happened.\""),
        SAY("hana", "\"A good second step. Not a first.\" She taps the case. \"The facts do not change while we collect them, but the table does. Stop it first.\""),
        { flag: "rj101_asked" }
      ] },
      { text: "\"Check who did it.\"", hint: "Quick", steps: [
        ME("\"Check who did it.\""),
        SAY("hana", "\"No.\" Not unkindly. \"A judge does not begin with a person. A judge begins with an event. The person comes later, and is usually innocent.\" She makes a small, fair mark."),
        { flag: "rj101_person" }
      ] }
    ] },
    // Zweiter Fall: Nathan und Rowan spielen ihn vor
    N("For the second case she moves a desk into the middle of the room, sets two chairs to it, and reads two names off her list without looking at either of you. One is yours. The other is Nathan's."),
    SAY("hana", "\"Mr. Whisper. The card you have just played says: draw one card. Please draw two.\""),
    SAY("nathan", "\"On PURPOSE?\""),
    SAY("hana", "\"By accident. Convincingly, please.\""),
    N("Nathan draws two cards by accident. It is the least convincing thing anybody has ever done. Then, out of pure nerves, he shuffles them into his hand, and you watch the color leave his face as he works out what that means."),
    SAY("hana", "\"Now nobody at this table knows which card is the extra one. That was not in my notes, Mr. Whisper. It is better.\" She turns to you. \"Mr. Vance. You are his opponent. What do you do?\""),
    { choice: [
      { text: "Put your hand up. \"Judge.\"", hint: "By the book", steps: [
        ME("\"Judge.\""),
        N("Your hand goes up. It is a strange thing to do to a friend, even for a grade. Nathan looks at it the way people look at a storm flag."),
        SAY("hana", "\"Good. That hand is not an accusation, and it protects him as well. If you had said nothing, and he had won, he would have wondered about it for a year.\""),
        SAY("nathan", "\"I would! I'd wonder about it for TWO!\""),
        AFF("hana", 1, "Called a judge on a friend")
      ] },
      { text: "\"Just put one back, Nathan. It's fine.\"", hint: "Friendly", steps: [
        ME("\"Just put one back, Nathan. It's fine.\""),
        SAY("nathan", "\"Which one?\""),
        N("It is a very good question. He fans his hand out toward you, and you find that you don't know, either. Neither does the room."),
        SAY("hana", "\"You have just made a ruling, Mr. Vance. It was quick, it was kind, and it cannot be carried out. This is why there are judges.\"")
      ] },
      { text: "Say nothing. It's Nathan.", hint: "Loyal", steps: [
        N("You look at the desk. So does Nathan. It goes on for some time, and it is remarkable how loud two people looking at a desk can be."),
        SAY("hana", "\"Mr. Whisper has one card too many, and now he has a friend who knows it. That is two people with a problem.\" She waits until you look up. \"It was well meant. Write that down, too. Most of them are.\"")
      ] }
    ] },
    SAY("noor", "\"The hand is shown to both players,\" Noor says, from the second row, in the voice of somebody reading a label. \"One card is taken from it by chance and shuffled back into the deck. To be precise: by chance, and not by preference. Nobody at the table is permitted to be clever about it.\""),
    SAY("hana", "\"Correct. And after that?\""),
    N("Nobody knows. Even Noor turns back a page. Then, very quietly, for him:"),
    SAY("nathan", "\"…Say sorry?\""),
    SAY("hana", "\"That is not in the rulebook, Mr. Whisper.\" She considers it. \"Do it anyway.\""),
    N("The last case is a pair of players with one rulebook between them. By then, half the room is writing in the same small, square hand. Hers, you realize, is contagious."),
    SAY("hana", "\"Terminology is not decoration. It is the only thing between a ruling and a fight. We will learn the words. I would ask you to learn them correctly, rather than quickly.\""),
    SAY("hana", "\"A correction to my own phrasing a moment ago: not 'decision', but 'ruling'. A judge issues rulings. Thank you.\" She says it as if she is thanking somebody for a favor. Nobody in the room dares breathe."),
    { run: (s) => { s.minutes = Math.max(s.minutes, HM("13:50")); } }
  ]
});

// ══════════════ TABLE PRACTICUM (Tag 5, Trial Domes) ══════════════
scene("cp150_d5", {
  background: "trial_dome",
  steps: [
    { run: (s) => { s.location = "trial_dome"; } },
    AT("12:28"),
    N("The dome again, the felt again, and the tables in rows. Friday afternoon makes the whole room a little looser around the shoulders, and the rumor of a bonfire is going round the benches faster than Coach Delgado can step on it."),
    { show: "rox" },
    SAY("rox", "\"Sit. I can hear the word 'bonfire' from here. You can have it at six. You have me until two.\""),
    SAY("rox", "\"Today: the silent minute. Everyone seated, hands where I can see them, and nobody says a word, plays a card or moves for sixty seconds. You will learn more about yourselves than I could tell you in a week. Starting now.\""),
    N("It is the longest minute of your life. The dome ticks. Far off, a gull. At the next table Sammy is vibrating gently with the effort not to talk; Tomi is counting something on his fingers that is probably money."),
    { choice: [
      { text: "Watch Coach Delgado.", hint: "Stay still", steps: [
        N("You watch Coach Delgado. She watches the room. Her eyes pass over you, stop for one second, and go on. You hold still. You hold very still. It's not the same as calm, but it passes for it."),
      ] },
      { text: "Look at Nathan.", hint: "Check on him", steps: [
        N("You look at Nathan. He is bright red and holding his breath, and you make the mistake of catching his eye. He makes a sound like a kettle. Across the dome somebody giggles, and then a lot of somebodies do."),
        SAY("rox", "\"Mr. Whisper. Fifteen seconds. Again.\" She does not smile. She very nearly does."),
        AFF("nathan", 1, "Laughed together")
      ] },
      { text: "Count the heartbeats.", hint: "Focus", steps: [
        N("You count your own heartbeats, since there is nothing else to count. They are much too fast. Somewhere around forty, they slow down. It's like walking down a stair you thought was one step too many.")
      ] }
    ] },
    SAY("rox", "\"Time.\" Not loud. The whole room exhales. \"That is the table. You can do the rest with cards. You cannot do the rest without this.\""),
    N("She spends the rest of the hour on shuffling, and cutting, and offering the cut; on saying a card's name as if it mattered. At some point Nathan is allowed to call his cards in the ship's-announcer voice again, and he does, with relief."),
    SAY("rox", "\"Monday, same dome. Sleep. Don't drink anything fizzy.\" A pause. \"And Vance. The hands were better.\""),
    { run: (s) => { s.minutes = Math.max(s.minutes, HM("13:50")); } }
  ]
});

// ══════════════ ABSETZEN (Ende des Unterrichtstages) ══════════════
// Die letzte Einheit endet am Unterrichtsort; die Klasse strömt hinaus, einzelne sprechen Rowan an. Rowan bleibt dort (endAt), der Nachmittag beginnt.
scene("end_3", {
  endAt: "trial_dome",
  steps: [
    { run: (s) => { s.location = "trial_dome"; s.minutes = Math.max(s.minutes, HM("14:00")); } },
    N("The dome empties like a bath. First-years pour out onto the terrace in twos and fours, loud with the relief of having been seen and survived."),
    { show: "nathan" },
    SAY("nathan", "\"The Quad! The Club Fair! Half past two! That's TWENTY-NINE MINUTES!\" He has counted. \"I want to hold a duck. Somebody said there's a duck.\""),
    { when: (s) => !!s.flags["met_baylee"], show: "baylee" },
    { when: (s) => !!s.flags["met_baylee"], say: "baylee", text: "\"Not a duck.\" He doesn't elaborate." },
    SAY("nathan", "\"Whatever it is, I want to hold it.\" He is already walking. Over his shoulder: \"Rowan! Come on! It's ours now! The whole afternoon!\""),
    TH("The whole afternoon. Not a bad sentence to be given."),
  ]
});

scene("end_4", {
  endAt: "classroom",
  steps: [
    { run: (s) => { s.location = "classroom"; s.minutes = Math.max(s.minutes, HM("14:00")); } },
    N("The window that sticks is pushed open from the outside, and the whole of Classroom 2B empties through the door in a single mumbling flood."),
    { show: "nathan" },
    SAY("nathan", "\"Round. TURN. Turn. Not round. Rowan, I said 'round' in my head the whole time. Do you think she heard me think it?\""),
    { when: (s) => !!s.flags["met_baylee"], show: "baylee" },
    { when: (s) => !!s.flags["met_baylee"], text: "Baylee, passing, makes a note of the word in his pocket notebook. It's the second thing it has ever had written in it." },
    TH("Two classes down, and I still know where my own shoes are. A decent first Thursday."),
    SAY("nathan", "\"The afternoon is ours! What do we do with it? Anything! Nothing! Don't tell me, I want to be surprised.\"")
  ]
});

const DATE_AT = { marit: "half past two, the little theater", pippa: "a quarter past four, the tide pools, for the golden hour", fiona: "seven, and not early", inya: null };
scene("end_5", {
  endAt: "trial_dome",
  steps: [
    { run: (s) => { s.location = "trial_dome"; s.minutes = Math.max(s.minutes, HM("14:00")); } },
    N("The dome lets out its Friday crowd: loud, sunburned by the glass, and in a hurry. The whole first year is smelling fire and thinking of dancing. Somebody at the door has already started to hum."),
    { show: "nathan" },
    SAY("nathan", "\"WOOD AT SIX! Where's the wood? Is there wood? I'll find wood.\" He goes down the terrace steps three at a time and is, in a few seconds, a very small, very loud voice."),
    { when: (s) => RT(s) === "inya", show: "inya" },
    { when: (s) => RT(s) === "inya", say: "inya", text: "\"Vance.\" She catches your sleeve on the way past. \"Stay there. Don't move. I'll be back in a minute with the thing.\" She runs." },
    { when: (s) => RT(s) === "marit", show: "marit" },
    { when: (s) => RT(s) === "marit", say: "marit", text: "\"**Half past two, little theater.**\" Passing at a walk, a drumstick tucked behind one ear. \"Don't be early, I want to be early, I'm better at it.\"" },
    { when: (s) => RT(s) === "pippa", show: "pippa" },
    { when: (s) => RT(s) === "pippa", say: "pippa", text: "\"A quarter past four. The tide pools.\" She is speaking half to the camera. \"Golden hour. It starts at about the time you get nervous, so you'll be in time for both.\"" },
    { when: (s) => RT(s) === "fiona", show: "fiona" },
    { when: (s) => RT(s) === "fiona", say: "fiona", text: "\"Seven, Rowan Vance.\" Gathering her bag. \"Do not be early. I shall be late, and it would be a pity to waste your punctuality on an empty stoop.\"" },
    { when: (s) => !RT(s), text: "Nobody stops you. The whole terrace is a river of people going somewhere else, and for the length of one breath you are the only still thing on it." },
    TH("The afternoon, and then a fire. It's hard to remember, standing here, that I arrived on this island with one suitcase and a bad feeling.")
  ]
});

})(defineWorld, defineScene);
</script>
