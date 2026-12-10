// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// WOCHE 2: kleine Ereignisse aus der Bibel, die bisher keine Szene hatten (OPEN O-047, O-050, O-051, O-054).
//   w2_brant      Bibel nathan_e2 / Kalender ladder_week_1: Brant „tauscht“ mittags auf den Terraces Erstsemester aus ihren Rares,
//                 Nathan geht laut dazwischen und spielt ihn um Mikotos Karte; er verliert zwei eigene Rares (Bibel: „got his own rares
//                 taken for it“). Tag 8–12 werktags 11:30–14:00 an den Terraces (Brants Platz in 91-ambient.js), einmal.
//                 Rowan steht neben ihm (nathan_brant_backed, Bibel nathan_e2: Ersatzhüllen und etwas versehentlich Nettes), redet ihm
//                 vorher ab (nathan_brant_warned, spielt trotzdem), bleibt an seinem Tisch (nathan_brant_alone) oder nennt es „just a trade“
//                 (nathan_brant_shrugged). Rowan legt sich nicht selbst mit Brant an (Brant ist der Standard-Erstfall des Besuchers;
//                 dessen Streit gehört nicht Rowan).
//   ed_exped1     Bibel ed_e1 / Kalender ed_expedition_1: Eds Expedition Nr. 1 an der Blowhole, Tag 10, 15:00–16:45 an den Tide Pools.
//                 Ed will auf den Sims an der Kehle; Rowan hält ihn am Gürtel oder zählt die Wellen (ed_exp1_safe: ed_e1), lacht von den
//                 trockenen Felsen (ed_exp1_graze: Knie aufgeschürft, Viktor zieht ihn heraus) oder hält ihn zurück (ed_exp1_kept).
//                 Spielt umb_invite (57-arc1-rope.js) zuvor an den Tide Pools, ist das WHOOM schon erzählt: dann beginnt die Szene danach
//                 (Merker vars.ed_exp1_whoom, zur Laufzeit als erster Schritt in umb_invite eingehängt, ohne die Datei zu ändern;
//                 solange umb_invite gleich spielen wird, wartet ed_exped1).
//   rep_ballot    Bibel teobalt_2 / gideon_3, Kalender rep_ballot: Wahl des Erstsemester-Vertreters, Do Tag 11, 11:00–16:00 im Council
//                 Chamber. Rowan wählt Teobalt, Gideon oder gibt leer ab (vars.rep_vote).
//   rep_result    Fr Tag 12 ab 08:00 am Quad: Octavia hängt das Ergebnis aus (FULLINGTON 24 · PRYCE 13 · ein leerer Zettel). Gideon
//                 gratuliert makellos; mit gideon_x_runs_for_rep sagt er Rowan ehrlich „Eleven. I had it at nine.“ (gideon_3).
//                 Danach ist Teobalt Delegierter („Since this morning“, umb_teobalt_list in 58-arc1-inside.js).
//   baylee_dawn   Bibel baylee_e1: Baylee fragt (Freetime week2/tod, 93-talk-g2.js), ob Rowan um halb fünf mitkommt (vars.baylee_dawn =
//                 Tag); dann weckt sleep (45-days.js, hier eingehängt) um 04:30, und die Szene spielt statt der Morgenzeilen: die lose
//                 Verandastufe halten (baylee_dawn_fixed) oder still auf der Stufe sitzen (baylee_dawn_sat); beides setzt baylee_dawn_done.
// Gelesene Flags: talk_ed_expedition_yes, umb_viktor_wrist (über STORY.umbra.wrist), gideon_x_runs_for_rep (Wissen), met_*.
// Neue Fakten: data/knowledge/k66-week2.json.
(function(world, scene){
const W = STORY.world;
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const AND = (...f) => (s) => f.every(g => g(s)), OR = (...f) => (s) => f.some(g => g(s)), NOT = (f) => (s) => !f(s);
const V = (s, k) => (s.vars || {})[k];
const AT = (...l) => (s) => l.indexOf(s.location) >= 0;
const DOW = (s) => ((s.day - 1) % 7 + 7) % 7;                     // 0 = Montag (Tag 1 ist ein Montag)
const AL = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const SAY = (id, text, o) => Object.assign({ say: id, alias: AL(id), text }, o || {});
const ME = (t) => ({ say: "rowan", text: t });
const N = (t, o) => Object.assign({ text: t }, o || {});
const OPT = (t, steps, o) => Object.assign({ text: t, steps: (t.charAt(0) === "\"" ? [ME(t)] : []).concat(steps || []) }, o || {});
const IF = (c, st) => Object.assign({}, st, { when: c });
const WRIST = (s) => !!(STORY.umbra && STORY.umbra.wrist && STORY.umbra.wrist(s));

// ═══════════════ w2_brant · Nathan gegen Brant (Terraces, Mittag, Tag 8–12) ═══════════════
scene("w2_brant", {
  background: "@view",
  steps: [
    { show: ["nathan", "brant", "mikoto"] },
    N("Lunch on the Terraces. Brant Kessler has a table of his own on the middle terrace, two hangers-on and a gold chain, and a first-year across from him with a binder open and a face like a closed door."),
    N("It is Mikoto. Brant has one hand on his shoulder and the other on a Rare, and he is smiling the way people smile at dogs they don't own."),
    SAY("brant", "\"Fair trade, One-Forty. Three of mine for one of yours. That's math.\" He laughs a beat early, and the hangers-on catch up."),
    SAY("mikoto", "\"I — sorry. I think it's three commons.\" Very quietly. \"Sorry.\""),
    SAY("nathan", "\"THAT'S NOT A TRADE!\" From two terraces up, at full volume, with a sandwich. \"THAT'S A MUGGING WITH EXTRA STEPS!\""),
    N("Every table on the Terraces turns round. Nathan comes down the steps two at a time, still holding the sandwich, and stops in front of Brant's table like a very small wall."),
    LEARN("brant_x_bad_trades", "brant_2"),
    SAY("brant", "\"Relax. It's a joke.\" He looks Nathan up and down, slowly. \"Tell you what, Whisper. You want his card back? Play me for it. Two of your Rares against it. Best of one.\""),
    SAY("nathan", "\"DEAL.\" Before anyone can say anything. He looks round, sees you, and for half a second the volume drops. \"…Rowan. Hi. I'm doing a thing.\""),
    { choice: [
      OPT("Stand at his shoulder while he plays.", [
        N("You walk over and stand at Nathan's shoulder, close enough that Brant has to look past you to see him. Nobody says anything about it. Brant looks at you once, the way people look at a face they mean to keep."),
        { flag: "nathan_brant_backed" }, AFF("nathan", 2, "Stood next to me against Brant") ]),
      OPT("\"Nathan. Don't take the bet.\"", [
        SAY("nathan", "\"Somebody HAS to!\" He sits down anyway. Then, smaller: \"…Stay, though? You don't have to do anything. Just stay.\""),
        N("You stay. It isn't much, but he keeps glancing up to check that you're still there."),
        { flag: "nathan_brant_warned" }, AFF("nathan", 1, "Stayed, even though I didn't listen") ]),
      OPT("Stay at your own table.", [
        N("You stay where you are. From two tables away the game looks short and loud, and nobody stands behind Nathan at all."),
        { flag: "nathan_brant_alone" } ]),
      OPT("\"Come on, Nathan. It's just a trade.\"", [
        SAY("nathan", "\"It's NOT just a trade.\" He doesn't shout it. That is somehow worse. \"You SAW his face, Rowan.\""),
        N("He sits down across from Brant without looking at you again."),
        { flag: "nathan_brant_shrugged" }, AFF("nathan", -2, "Called it just a trade") ])
    ] },
    { time: 20 },
    N("It is not a long game. Brant's orcs come in a wave on turn four, and Nathan throws everything he has in front of them, loudly, with commentary, and it is not enough."),
    SAY("brant", "\"Good game, Whisper.\" He picks two Rares out of Nathan's binder without asking which, and pockets them. Then, because people are watching, he flicks Mikoto's card back across the table. \"Keep it. It's a bad card anyway.\""),
    N("Brant leaves with his two hangers-on and his laugh, a beat early, all the way down the steps."),
    { exit: "brant" },
    SAY("mikoto", "\"Thank you. I'm so sorry. Your Rares —\""),
    SAY("nathan", "\"Gone! Totally gone! Worth it!\" He is grinning, a bit too wide. \"I'm going to HANDLE it. I don't know how yet. That's the second part.\""),
    LEARN("nathan_x_stood_up_to_brant"),
    { when: F("nathan_brant_backed"), jump: "backed" },
    { when: F("nathan_brant_alone"), jump: "alone" },
    { time: 10 },
    { end: true },
    { label: "backed" },
    N("Later, on the steps, he digs in his bag and comes out with a box of penny sleeves, slightly squashed, and pushes it at you."),
    SAY("nathan", "\"Spares. Mom packs spares of everything.\" A pause, while he finds the next part. \"You stood there. Nobody ever stands there. Usually it's just me and the shouting.\""),
    { item: "Box of Penny Sleeves" },
    NOTE("nathan", "Took on Brant Kessler on the Terraces over Mikoto's Rare and lost two of his own. Gave you his spare sleeves because you stood with him."),
    { time: 10 },
    { end: true },
    { label: "alone" },
    N("When it's over he goes past your table without stopping, still grinning, and the grin doesn't quite reach anywhere."),
    { time: 10 }
  ]
});

// ═══════════════ ed_exped1 · Expedition Nummer eins (Tide Pools, Tag 10) ═══════════════
const WHOOMED = (s) => V(s, "ed_exp1_whoom") === s.day;   // umb_invite hat die Blowhole schon erzählt
// umb_invite (57-arc1-rope.js) spielt an Tag 10 an den Tide Pools, sobald viktor_trust steht, und erzählt Eds WHOOM selbst. Die Datei
//   lädt nach dieser; darum hängt WHOOM_HOOK den Merker erst zur Laufzeit (erste Prüfung von ed_exped1) als ersten Schritt in umb_invite.
const INVITE_NOW = (s) => !!s.flags.viktor_trust && !s.flags.umb_journal_invite && !s.flags.viktor_journal_seen && !s.flags.viktor_cut_off;
const WHOOM_HOOK = () => {
  const sc = STORY.scenes && STORY.scenes.umb_invite; if (!sc || !Array.isArray(sc.steps) || sc._w2) return; sc._w2 = true;
  sc.steps.unshift({ run: (s) => { if (s.day === 10 && (s.location === "tide_pools" || s.location === "beach_cove")) { s.vars = s.vars || {}; s.vars.ed_exp1_whoom = s.day; } }, _h: ["ed_exp1_whoom"] });
};
scene("ed_exped1", {
  background: "@view",
  steps: [
    { show: ["ed", "tomi", "trixie", "viktor"] },
    { when: WHOOMED, jump: "after" },
    N("Low water. The tide pools lie open like a drawer of jewelry, and at the north end of them, at the edge of the rock, a black hole in the stone breathes in and out with the sea."),
    SAY("ed", "\"ROWAN! You CAME!\" Ed, rope over one shoulder, hat jammed down. \"Everybody, Rowan came! That's five! That's an EXPEDITION!\"", { when: F("talk_ed_expedition_yes") }),
    SAY("ed", "\"ROWAN! You came anyway! That's five! That's an EXPEDITION!\"", { when: NF("talk_ed_expedition_yes") }),
    N("Tomi has a notebook of receipts and a pencil behind his ear. Trixie is lying on her front by a pool, in conversation with a crab. Viktor stands a little apart on a dry rock, looking at the water and not at anyone.", { when: NOT(WRIST) }),
    N("Tomi has a notebook of receipts and a pencil behind his ear. Trixie is lying on her front by a pool, in conversation with a crab. Viktor stands a little apart on a dry rock, his strapped wrist held against his chest.", { when: WRIST }),
    SAY("ed", "\"Okay! The BLOWHOLE.\" He explains it. Then he explains it again, for the sea. On the third explanation the rock goes WHOOM and a white column of spray comes up out of the hole and down on everybody standing where he told them to stand."),
    SAY("tomi", "\"My RECEIPTS.\" He holds up the notebook, which drips. \"That's it, my friend. I'm billing the sea.\""),
    LEARN("ed_x_blowhole_expedition"),
    { jump: "ledge" },
    { label: "after" },
    N("When Viktor has walked on, Ed is wringing out his hat, Tomi is holding up a notebook of receipts that drips, and Trixie is telling a crab that it is all perfectly all right."),
    SAY("tomi", "\"Billing the sea, my friend. Every penny.\""),
    LEARN("ed_x_blowhole_expedition"),
    { label: "ledge" },
    SAY("ed", "\"Now. NOW.\" He points at a shelf of wet rock just below the lip of the hole. \"If I'm on that ledge between the waves, I can see down where it BREATHES. Is it dangerous?\" With real hope. \"It's a little bit dangerous.\""),
    SAY("viktor", "\"Seven waves, then a gap.\" Not to anyone in particular. \"Go on the gap. Come back on six.\""),
    { choice: [
      OPT("Brace yourself and hold his belt.", [
        N("You plant your feet on the dry rock and take a fistful of Ed's belt. He leans out over the hole, all the way, and yells HELLO into it. It doesn't answer."),
        N("On the sixth wave you haul. He comes back up onto the rock like a sack of laundry, and the seventh goes WHOOM where his head was. You are both soaked, and you are both laughing so hard that Tomi stops writing."),
        SAY("ed", "\"It's got a VOICE, Rowan! Way down! Thank you!\" Sincerely, still on his back. \"I'd have been in SO much trouble.\""),
        { flag: "ed_exp1_safe" }, { flag: "ed_exp1_belt" }, AFF("ed", 2, "Held my belt at the blowhole") ]),
      OPT("Count the waves out loud for him.", [
        N("You count. Ed goes down on the gap, crouches at the lip, looks, and comes back up the rock on five, because you shouted FIVE as if it were six."),
        N("The seventh goes WHOOM behind him. He sits down on the wet rock and laughs until he has to lie flat, and you do too, for no good reason at all."),
        SAY("ed", "\"You COUNTED me back! That's the best thing anyone's ever done on an expedition!\" He thinks. \"It's the first expedition. Still counts.\""),
        { flag: "ed_exp1_safe" }, { flag: "ed_exp1_count" }, AFF("ed", 2, "Counted the waves for me") ]),
      OPT("\"Go on then, Ed. We'll watch from up here.\"", [
        N("You sit on the dry rocks and grin, and so do Tomi and the crab. Ed goes down on what he thinks is the gap. It is the fifth wave."),
        N("The rock goes WHOOM. Ed goes sideways. Viktor is off his rock before anyone else has moved and hauls him back up by the collar, one-handed, the way you'd lift a wet dog.", { when: WRIST }),
        N("The rock goes WHOOM. Ed goes sideways. Viktor is off his rock before anyone else has moved and hauls him back up by the collar, the way you'd lift a wet dog.", { when: NOT(WRIST) }),
        SAY("ed", "\"Is it bleeding? It's bleeding! GREAT!\" A grazed knee, a long thin one. He looks up at you, still grinning, but not quite at you. \"You laughed first, though.\""),
        SAY("viktor", "\"Salt water. It'll sting. It'll heal.\" He goes back to his rock."),
        { flag: "ed_exp1_graze" }, AFF("ed", -1, "Laughed at me from the dry rocks") ]),
      OPT("\"Ed. Not this one. Look from up here.\"", [
        SAY("ed", "\"Aww.\" He looks at the ledge for a long, sad moment, like a man saying goodbye to a cake. \"Okay. Okay. From up here.\""),
        N("He lies flat on the lip with his hat held down and looks as far as he can. It's not as far as the ledge. He tells you all about it anyway."),
        { flag: "ed_exp1_kept" } ])
    ] },
    { time: 50 },
    N("The tide turns at half past four. Viktor says so, once, and the whole expedition walks back along the pools in a dripping line, Trixie last, apologizing to every crab she steps over."),
    NOTE("ed", "Expedition Number One: the blowhole at the tide pools, Wednesday of the second week."),
    { time: 15 }
  ]
});

// ═══════════════ rep_leaflets · Flugblätter auf dem Quad (Di/Mi Tag 9–10; Bibel teobalt_e1 „You are teal“) ═══════════════
// Helfen (rep_leafleted, teobalt_e1_done) gibt Rowan eine Farbe in Teobalts Listen. Der Tippfehler „BOLIER“ fällt entweder
// Rowan auf (rep_typo_rowan) oder, schlimmer, Gideon. rep_result liest rep_leafleted / rep_leaflet_pencil.
scene("rep_leaflets", {
  background: "@view",
  steps: [
    { show: ["teobalt"] },
    N("At the foot of the clock tower someone has set up a folding table, squared it to the paving, and weighted a stack of leaflets with a teal stapler. The leaflets say FULLINGTON · 1. THE COMMONS BOILER · 2. THE SECOND LAUNDRY MACHINE · 3. THE GYM CLOCK · 4. ASK ME."),
    N("Beside them lies a sign-up sheet ruled into colored columns, and behind the table stands Teobalt, holding out a leaflet to a passing second-year with the arm of a man who has practiced holding out leaflets."),
    SAY("teobalt", (s) => (s.flags || {}).met_teobalt
      ? "\"Rowan. Good. Two things. One: a leaflet. Two: the sheet. You may take either, both, or neither, in that order of preference.\""
      : "\"Good afternoon. Fullington, Rare Hall, candidate. Two things. One: a leaflet. Two: the sheet. You may take either, both, or neither, in that order of preference.\""),
    { label: "menu" },
    { choice: [
      OPT("\"Put me down. What do I do?\"", [ { set: { rep_lf: "help" } } ]),
      OPT("\"Why you and not Pryce?\"", [
        SAY("teobalt", "\"Mr. Pryce is offering continuity. It is a good word. I have checked what it continues.\" He taps item one. \"The Commons boiler has been 'under review' for three years. I have the minutes. It is reviewed every spring and it is cold every winter.\""),
        SAY("teobalt", "\"I am offering four things. Three of them are broken and one of them is me. That is the whole manifesto. It fits on a leaflet, which I consider a virtue.\""),
        { set: { rep_leaflet_asked: true } } ], { when: (s) => !(s.vars || {}).rep_leaflet_asked }),
      OPT("\"Not today, sorry.\"", [ { set: { rep_lf: "pencil" } } ])
    ] },
    { when: (s) => !V(s, "rep_lf"), jump: "menu" },
    { when: (s) => V(s, "rep_lf") === "pencil", jump: "pencil" },

    SAY("teobalt", "\"Excellent.\" He writes before you have finished nodding. \"Procedure. Hand it over, say the name, never argue. If someone asks a question you cannot answer, point at item four. Item four is load-bearing.\""),
    N("He counts off half the stack into your hands, exactly half, and squares it for you."),
    { choice: [
      OPT("\"Teobalt. Item one says BOLIER.\"", [
        N("He goes very still. He takes the top leaflet back, holds it at reading distance, and looks at the word for a long time, the way people look at a dent in a new car."),
        SAY("teobalt", "\"That is a printer's error.\" A pause. \"The printer is me.\""),
        SAY("teobalt", "\"Two hundred copies. I proofread it three times. I proofread it for the content.\" He uncaps a pen. \"Half each. A small caret, then the O above the line. Neatly. We are a serious campaign.\""),
        N("So for the first twenty minutes you do not hand out a single leaflet. You sit on the edge of the table beside him and fix the boiler, two hundred times, while he hums something brisk and mutters \"bolier\" now and then, as if it were a person who had let him down."),
        { flag: "rep_typo_rowan" },
        AFF("teobalt", 1, "Caught my typo before anyone else did") ]),
      OPT("Say nothing and start handing them out.", [
        N("You take your half to the far side of the clock tower and start. A girl with a lacrosse stick takes one. A boy reading a book takes one without looking up and uses it as a bookmark. That counts, Teobalt says from across the paving. Everything counts.") ])
    ] },
    N("It is easier than it looks and harder than it should be. You say the name. People take the leaflet, or don't. One Commons first-year reads item two aloud and says \"oh, mate, yes,\" with real feeling, and asks where she signs."),
    { show: ["teobalt", "gideon"] },
    N("Toward the end of the hour Gideon Pryce comes across the Quad at an even pace, in his gloves, on his way somewhere with his own stack under his arm. He stops at the table and holds out his hand for a leaflet as courteously as if it were a hymn sheet."),
    { when: F("rep_typo_rowan"), jump: "g_fixed" },
    SAY("gideon", "\"Thank you.\" He reads it, all four items, without hurry. \"Item one. Is it a boiler, Mr. Fullington, or a cheese?\""),
    N("Teobalt takes the leaflet back, reads it, and turns the color of the stapler's opposite."),
    SAY("teobalt", "\"It is a boiler. The spelling is not part of the platform. It is not, procedurally, a point.\" Clipped, fast, every consonant on duty. \"The ballot is about the boiler.\""),
    SAY("gideon", "\"Of course.\" He folds the leaflet once and puts it in his breast pocket, carefully, as a keepsake. \"Good luck to you both.\""),
    { exit: "gideon" },
    N("Teobalt stands with the pen already out, looking at the stack. Then, without a word, he hands you half the pen. It is a figure of speech. It is a second pen."),
    N("You sit and fix the boiler, a hundred and something times, while he apologizes to you at length for having snapped at Pryce, who is not here, and then at slightly more length for apologizing to the wrong person."),
    { jump: "teal" },
    { label: "g_fixed" },
    SAY("gideon", "\"Thank you.\" He reads all four items without hurry, and his eyes rest on item one, on the small neat caret, for exactly one second longer than on the others. \"Item four is very brave.\""),
    SAY("teobalt", "\"Item four is the policy.\""),
    SAY("gideon", "\"Then I shall look forward to asking you.\" He folds the leaflet once and slides it into his breast pocket. \"Good afternoon.\""),
    { exit: "gideon" },

    { label: "teal" },
    N("When the stack is gone Teobalt takes up the sign-up sheet, uncaps a teal pen, the same teal as the stapler, and writes your name in the third column in small, square capitals."),
    SAY("teobalt", "\"You are teal.\" He holds the sheet out so that you can see. The teal column has two names in it. The other one is his. \"Teal is for people who turn up. There are not many teal people. It is a very short column.\""),
    SAY("teobalt", "\"Thank you, Rowan. Minuted.\""),
    { flag: "rep_leafleted" }, { flag: "teobalt_e1_done" },
    AFF("teobalt", 2, "Turned up and handed out leaflets"),
    LEARN("teobalt_2"),
    NOTE("teobalt", "Handed out his election leaflets on the Quad. He wrote me into his sign-up sheet in teal: 'Teal is for people who turn up.'"),
    { time: 60 },
    { jump: "end" },

    { label: "pencil" },
    SAY("teobalt", "\"Understood.\" He writes your name anyway, at the bottom of the sheet, lightly, in pencil. \"Pencil is for maybe. Pencil has no obligations. I keep it so that people can see the door is not locked.\""),
    N("He gives you a leaflet regardless, squared to its own edges. FULLINGTON · 1. THE COMMONS BOLIER."),
    { flag: "rep_leaflet_pencil" },
    { think: "Bolier. He'll find it. He'd want to find it himself, probably. Or he wouldn't, and it'd be worse." },
    { time: 5 },
    { label: "end" }
  ]
});

// ═══════════════ rep_ballot · Wahl des Erstsemester-Vertreters (Council Chamber, Do Tag 11) ═══════════════
scene("rep_ballot", {
  background: "@view",
  steps: [
    { show: ["octavia"] },
    N("Outside the council chamber two posters share a notice board. One says PRYCE · CONTINUITY in neat black capitals. The other is a list: FULLINGTON · 1. THE COMMONS BOILER · 2. THE SECOND LAUNDRY MACHINE · 3. THE GYM CLOCK · 4. ASK ME."),
    LEARN("teobalt_2"),
    N("Inside, at the end of the long table, a locked tin box and a girl in a black Spectral collar who does not look up when you come in."),
    SAY("octavia", "\"Name, collar, slip.\" She ticks you off a list with a silver pen, tears a slip from a pad, and slides it across. Two names, two boxes. \"One cross. In the box, not near the box.\""),
    { choice: [
      OPT("Put your cross next to Fullington.", [
        N("FULLINGTON, T. (RARE HALL). You make the cross small and neat, because it seems like the kind of cross he would want."),
        { run: (s) => { s.vars.rep_vote = "teobalt"; } } ]),
      OPT("Put your cross next to Pryce.", [
        N("PRYCE, G. (SPECTRAL TOWER). You make the cross, and somewhere, you suspect, it is already written down."),
        { run: (s) => { s.vars.rep_vote = "gideon"; } } ]),
      OPT("Fold it up blank.", [
        N("You fold the slip in half without marking it. It is still a slip. It still goes in the box."),
        { run: (s) => { s.vars.rep_vote = "blank"; } } ])
    ] },
    N("The slip goes into the tin through a slot exactly the width of a slip. Octavia ticks something else."),
    SAY("octavia", "\"Results on the Quad board at eight tomorrow.\" She still hasn't looked up. \"Thank you for participating.\""),
    { time: 10 }
  ]
});

// ═══════════════ rep_result · Das Ergebnis am Quad (Fr Tag 12, ab 08:00) ═══════════════
const VOTE = (v) => (s) => V(s, "rep_vote") === v;
scene("rep_result", {
  background: "@view",
  steps: [
    { show: ["teobalt", "gideon"] },
    N("By the board on the Quad there is a new sheet, pinned square with four pins: FIRST-YEAR REPRESENTATIVE · FULLINGTON, T. 24 · PRYCE, G. 13 · SPOILED 1. Octavia's initials, in silver, in the corner."),
    N("Teobalt stands in front of it holding his clipboard against his chest, very still, like a man who has been told that the train is, for once, on time."),
    N("Gideon comes across the Quad at an even pace, takes off his right glove, and holds out his hand."),
    SAY("gideon", "\"Congratulations, Mr. Fullington. The council has gained a clipboard and lost nothing.\" It is perfect. Every word of it is perfect."),
    SAY("teobalt", "\"Thank you. I — thank you.\" He shakes the hand. \"I'd like it minuted that I said thank you. Twice.\""),
    LEARN("gideon_3"),
    N("Teobalt goes off toward the council chamber at almost a run, which for Teobalt is a parade. Gideon puts his glove back on, one finger at a time."),
    { when: (s) => KNOWS(s, "gideon_x_runs_for_rep"), jump: "honest" },
    SAY("gideon", "\"Mr. Vance. A good morning for clipboards.\" He nods to you, pleasantly, and walks on."),
    { exit: "gideon" },
    { jump: "vote" },
    { label: "honest" },
    SAY("gideon", "\"Eleven.\" Quietly, to the sheet rather than to you. \"I had it at nine. I was out by two, which is the part I mind.\""),
    { choice: [
      OPT("\"You shook his hand like you meant it.\"", [
        SAY("gideon", "\"I did mean it. That is the trouble with meaning things, Mr. Vance. It shows.\""),
        AFF("gideon", 1, "Noticed that I meant it") ]),
      OPT("\"I'm sorry, Gideon.\"", [
        SAY("gideon", "\"Don't be. Be accurate.\" A thin smile. \"Thirteen people wanted me in a room. I shall try to deserve the thirteen.\"") ]),
      OPT("\"Eleven's a lot. Maybe they just like him better.\"", [
        SAY("gideon", "\"Very probably.\" Without a flicker. \"Most people do, once he has fixed something of theirs.\""),
        N("He writes nothing down. You get the feeling that is not a kindness."),
        AFF("gideon", -1, "Rubbed it in") ])
    ] },
    N("He inclines his head and walks on toward the Tower at exactly the pace he came."),
    { exit: "gideon" },
    { label: "vote" },
    { when: F("rep_leafleted"), text: "Halfway to the council chamber Teobalt turns, finds you across the Quad, and holds up his clipboard. There is a teal tick on it, big enough to see from here." },
    { when: F("rep_leaflet_pencil"), think: "My name's still on his sheet somewhere, in pencil. He'll have it rubbed out by now. Or he won't. He's not the rubbing-out sort." },
    { when: VOTE("teobalt"), think: "One of the twenty-four is mine. He'll want to thank everybody. He'll want a list." },
    { when: VOTE("gideon"), think: "One of the thirteen is mine. He'll have counted that too. He counts everything." },
    { when: VOTE("blank"), think: "The spoiled one is mine. It looks very small up there, all on its own." },
    NOTE("teobalt", "Won the first-year representative ballot against Gideon Pryce, 24 to 13."),
    { time: 5 }
  ]
});

// ═══════════════ baylee_dawn · Halb fünf (Bibel baylee_e1, Weckruf aus der Freetime) ═══════════════
scene("baylee_dawn", {
  background: "commons_room",
  steps: [
    N("Half past four. Somebody's hand on the end of your bunk, once, and then gone. The room is dark blue, and Nathan is a long, comfortable snore in it."),
    { bg: "commons_beach" },
    { show: ["baylee"] },
    N("Outside, the row is gray and the sea is gray and the boardwalk is wet with dew. Baylee is on his knees at the bottom of the porch steps of seven with a hammer and a coffee can of nails, and one step lifted out on the planks beside him."),
    SAY("baylee", "\"Step's loose.\" A pause. \"Heard it go, last night.\""),
    { choice: [
      OPT("Hold the board for him.", [
        N("You kneel on the other end of the step and hold it square while he sets the nails. He doesn't say how. You work it out: you lean when he leans."),
        N("Four nails. He taps each one twice after it is already in, like patting a horse."),
        SAY("baylee", "\"Obliged.\" He stands, and tests it with his whole weight. It holds. \"Good board.\""),
        { flag: "baylee_dawn_fixed" } ]),
      OPT("Sit on the top step and say nothing.", [
        N("You sit on the top step with your knees up and say nothing. He fixes the step. You watch the sea go from gray to pewter to the color of a pearl."),
        N("Neither of you talks. It turns out not to need any help."),
        SAY("baylee", "\"Sun's on time.\" A long while later. It is, you gather, the whole of the conversation, and it was a good one."),
        { flag: "baylee_dawn_sat" } ]),
      OPT("\"Too early. I'm going back to bed.\"", [
        SAY("baylee", "\"Yup.\" Not offended in the least. The hammer starts again before you've reached the door."),
        { goto: "commons_room", travel: 0 },
        { run: (s) => { s.minutes = 420; } },
        { end: true } ])
    ] },
    { flag: "baylee_dawn_done" },
    LEARN("baylee_1"),
    AFF("baylee", 2, "Got up at half past four with me"),
    NOTE("baylee", "Up at half past four every day. You kept him company once, before the row woke up."),
    { run: (s) => { s.minutes = 400; } },
    SAY("nathan", "\"WHAT.\" Nathan, in the doorway, at twenty to seven, in one sock. He looks from you to Baylee to the step. \"You're BOTH up. Is it a fire? Is it a holiday? Why didn't anybody TELL me?\""),
    { show: ["nathan", "baylee"] },
    SAY("baylee", "\"Step's fixed.\" A pause. \"Breakfast's at seven.\"")
  ]
});

// ═══════════════ Ereignisse ═══════════════
W.events = W.events || [];
W.events.push(
  { id: "w2_brant", scene: "w2_brant", at: "duel_terraces", from: "11:30", to: "14:00",
    when: (s) => s.day >= 8 && s.day <= 12 && DOW(s) <= 4 },
  // wartet, solange umb_invite (57-arc1-rope.js, später in W.events) hier gleich spielt; danach mit dem Merker aus WHOOM_HOOK
  { id: "ed_exped1", scene: "ed_exped1", at: "tide_pools", day: 10, from: "15:00", to: "16:30", when: (s) => { WHOOM_HOOK(); return !INVITE_NOW(s); } },
  // Bibel teobalt_e1: Flugblätter verteilen „around Day 10“ (Di/Mi), mittags am Uhrturm
  { id: "rep_leaflets", scene: "rep_leaflets", at: "quad", from: "12:00", to: "15:00", when: (s) => s.day >= 9 && s.day <= 10 },
  { id: "rep_ballot", scene: "rep_ballot", at: "council_room", day: 11, from: "11:00", to: "16:00" },
  { id: "rep_result", scene: "rep_result", at: "quad", day: 12, from: "08:00", to: "12:00" }
);


// Halb fünf: sleep (45-days.js) weckt am verabredeten Morgen früher und spielt baylee_dawn statt der Morgenzeilen
(function () {
  const sl = STORY.scenes && STORY.scenes.sleep, st = sl && sl.steps; if (!Array.isArray(st) || sl._bdawn) return; sl._bdawn = true;
  const DUE = (s) => V(s, "baylee_dawn_woke") === s.day;
  const i = st.findIndex(x => x && typeof x.run === "function" && /tfMorning/.test(String(x.run)));
  if (i < 0) return;
  st.splice(i + 1, 0, { run: (s) => { if (V(s, "baylee_dawn") === s.day && !s.flags.baylee_dawn_done) { s.minutes = 270; s.vars.baylee_dawn_woke = s.day; } }, _h: ["baylee_dawn_wake"] });
  const j = st.findIndex(x => x && x.fx === "daybreak");
  const k = st.findIndex(x => x && typeof x.run === "function" && /STORY\.post/.test(String(x.run)));
  if (j < 0 || k < 0 || k < j) return;
  st.splice(k, 0, { label: "bdawn_after" });
  st.splice(j + 1, 0, { when: DUE, scene: "baylee_dawn" }, { when: DUE, jump: "bdawn_after" });
})();
})(defineWorld, defineScene);
