<script>/* 93-talk-sd2-b.js */
// TAGES-DIALOGE TAG 2, ABEND NACH DER RALLYE, GRUPPE B: Lagerfeuerplatz (Pläne: 91u-plans-d2.js, 20:30–22:15; Freya bis 22:00).
// Figuren: Fionas Team (fiona, teobalt, ed), Georgies Team (georgie, freya, marit), Gideons Team (gideon, noor), dazu Eberhart (Inyas Team, geht um das Feuer).
// Feste Rallye-Fakten, auf die sich die Szenen stützen (97-rally.js, 97t-rally-teams.js): Squids (Fiona, Ed, Teobalt) vier Fehlversuche, zwei Finalrunden gewonnen,
// Pause auf dem Kirchhof, Ed kletterte, Teobalt schrieb es auf; Crabs (Georgie, Freya, Marit) ein Fehlversuch, drei Finalrunden, Marit erzählt, Georgie zählt Schritte
// (Georgie schlägt Ashton im Gauntlet: „Sorry“, „best game of my week“), Freya nannte ihre Zahl am Kistenlos; Eels (Gideon, Livvie, Noor) null Fehlversuche, Gideon
// lehnte den Draft ab, Noor liest die Rallye-Regeln (Regel sieben); Gulls (Inya, Eberhart, Anni) zwei Fehlversuche. Plätze nie fest: SD.rank(id, s) bzw. SD.RANK(s).
// Rowans Duell gegen Gideon im Gauntlet (s.rally.fin) kann gewonnen oder verloren sein: Gideons Szene fragt es ab.
(function (world, scene) {
const SD = STORY.sd, T = SD.say, ME = SD.me;
const ORD = (n) => ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"][n] || (n + "th");
const CAP = (x) => x.replace(/^./, (c) => c.toUpperCase());
const PL = (id) => (s) => CAP(ORD(SD.rank(id, s)));          // "Fourth"
const pl = (id) => (s) => ORD(SD.rank(id, s));                // "fourth"
// Rowans Partie gegen Gideon im Gauntlet: "W", "L" oder "" (nicht gespielt)
const DUEL = (s) => ((((s.rally || {}).fin) || []).find((x) => x[0] === "rowan") || [])[2] || "";

// ═══════════ Fionas Team: Squids ═══════════
SD.scene("fiona", 2, "ev", [
  { text: "Fiona has taken the one log that sits out of the smoke and out of the lamplight, and is knitting something black by feel alone. Ed lies full length on the sand beside her. Teobalt kneels over a clipboard." },
  T("fiona", (s) => "\"Rowan Vance. Sit, and be counted.\" The needles do not pause. \"The Squids came " + pl("fiona")(s) + ". Four failed attempts, a quarter hour apiece. I buried each one with full honors.\""),
  ME("\"Four sounds like a lot of funerals.\""),
  T("fiona", "\"It was a good week for the trade.\" She nods at the clipboard. \"Mr. Fullington has the figures. Mr. Venture has the injuries, and counts them as medals. I sat in the churchyard and was, for forty minutes, entirely in my element.\""),
  { choice: [
    { text: "\"Did the churchyard help?\"", steps: [
      ME("\"Did the churchyard help?\""),
      T("fiona", "\"Greatly. Nobody there hurries, and nobody there needs a marble.\" A very small pause. \"It also has the best view of the harbor. One notices these things, professionally.\""),
    ] },
    { text: "\"How did the boards go?\"", steps: [
      ME("\"How did the boards go?\""),
      T("fiona", "\"Two of three.\" She does not look up. \"I shall not say whose was the third. One does not speak ill of the guest of honor, and he is lying right there.\""),
    ] },
    { text: "Hold out your hands for the wool.", steps: [
      { text: "You hold your hands out, palms up. Fiona considers them, the way she might consider a coffin lid, and loops a skein of black wool over both." },
      T("fiona", "\"Wider. Thank you.\" She begins to wind. \"A skein holds still far better than a fire does. Do not move.\""),
    ] }
  ] },
  T("fiona", "\"The fire is warm, the sea is dark, and the town is somebody else's problem until morning.\" The needles click. \"I find I can live with that.\"")
]);

SD.scene("teobalt", 2, "ev", [
  { text: "Teobalt sits on an upturned crate with the clipboard flat across his knees, copying the day out in three colors of ink and plainly running short of violet." },
  T("teobalt", (s) => "\"Rowan. Good, a witness.\" He does not look up. \"The Squids came " + pl("teobalt")(s) + ". Item: four failed attempts, a quarter hour apiece. Item: the shipyard man counts slowly. Petra spelled Fullington right in the register. I checked twice.\""),
  ME("\"How many of the four were yours?\""),
  T("teobalt", "\"Two.\" Click. \"One was Ed's, but I allowed it, because it happened on a crane. One was mine, which I have written in the wrong color on purpose, so that I keep looking at it.\""),
  { choice: [
    { text: "\"What color was the day?\"", steps: [
      ME("\"What color was the day?\""),
      T("teobalt", "\"Orange, mostly. Ordinary things in the order they happened.\" He turns the page round. One line is violet. \"That is the crane. Ed came down on his own, which I had not budgeted for.\""),
    ] },
    { text: "\"You wrote down the crane?\"", steps: [
      ME("\"You wrote down the crane?\""),
      T("teobalt", "\"Eleven minutes, four rungs from the top.\" A very faint wince. \"For the record. Someone has to be the record, and Ed will not volunteer.\""),
    ] },
    { text: "Say nothing, and let him finish the page.", steps: [
      { text: "You sit on the sand and say nothing. He finishes a whole line, then another, caps the pen, and glances over at you with something close to relief." },
      T("teobalt", "\"Most people fill that. Thank you.\""),
    ] }
  ] },
  T("teobalt", "\"Rowan.\" He taps the bottom line, the only one with a tick beside it. \"Every team came home. I counted them in. That was the one line I was actually worried about.\"")
]);

SD.scene("ed", 2, "ev", [
  { text: "Ed is flat on his back in the sand with his boots up on a driftwood log and the hat tipped over his eyes. A fresh scrape runs the length of one forearm, and he is holding it up to the firelight like a trophy." },
  T("ed", (s) => "\"ROWAN! Look! CRANE!\" He waves the arm. \"Nine rungs from the top, and the man said 'please come down', and I said 'thank you!' and kept going, and then he said it a third time and I did. We came " + pl("ed")(s) + "! Teobalt says that's 'upper middle'. I say anything with 'place' on the end is a PLACE.\""),
  T("ed", "\"And Fiona found us a CHURCHYARD, and said it was the break, and it was the best forty minutes of the whole day. There was a stone with a HORSE on it, Rowan. Pickles would've loved it.\""),
  { choice: [
    { text: "\"Let me see the scrape.\"", steps: [
      ME("\"Let me see the scrape.\""),
      T("ed", "\"Look at that!\" He turns the arm like a prize ham. \"The nurse said clean it. I said it IS clean, it's from a CLEAN crane. She didn't think that was funny. I do.\""),
    ] },
    { text: "Tell him you stayed on the ground all day.", steps: [
      ME("\"I stayed on the ground all day.\""),
      T("ed", "\"The GROUND!\" He sits up so fast the hat stays on out of sheer loyalty. \"That's where the marbles are! Honestly, Rowan? Respect.\""),
    ] },
    { text: "Sit down in the sand next to him.", steps: [
      { text: "You sit. Ed scoots over to make room, which for Ed involves a roll, and a small shower of sand over both of you." },
      T("ed", "\"There. Best seat on the island.\" He points straight up. \"You can see exactly one more star from here than from the porch. I counted.\""),
    ] }
  ] },
  T("ed", "\"Tomorrow there's CLASS.\" He says it the way other people say 'rodeo'. \"I'm going to sit by a window. For research.\"")
]);

// ═══════════ Georgies Team: Crabs ═══════════
SD.scene("georgie", 2, "ev", [
  { text: "Georgie is walking the same short strip of sand beside the fire, ten steps up, ten steps back, Ember tucked under one arm. Her lips are moving. She reaches ten, turns, and starts again." },
  T("georgie", (s) => "\"Oh. Hello, Rowan. Sorry, I'm counting. It isn't important. It's only a sum.\" She does not stop. \"The Crabs came " + pl("georgie")(s) + ". The Eels came in eleven minutes ahead of us. I've checked it three times. It's still eleven.\""),
  T("georgie", "\"Your friend Ashton had a turn three I hadn't seen. I'm going to write it down for Ember.\" A beat. \"He said not to tell anyone. I haven't. You're on his team, so I don't think it counts.\""),
  { choice: [
    { text: "\"Eleven minutes isn't much.\"", steps: [
      ME("\"Eleven minutes isn't much.\""),
      T("georgie", "\"It's six hundred and sixty seconds. That feels like a lot of seconds.\" She considers it. \"Marit says a good finish is a feeling and not a number. I'm still checking.\""),
    ] },
    { text: "\"Mind if I walk with you?\"", steps: [
      ME("\"Mind if I walk with you?\""),
      T("georgie", "\"Okay.\" She shifts Ember to her other arm to make room. \"Ten up, ten back. You can talk, but you have to keep the count. I lose it if two people lose it.\""),
    ] },
    { text: "\"Ember did well today.\"", steps: [
      ME("\"Ember did well today.\""),
      T("georgie", "\"She says thank you.\" Georgie holds the dragon a little closer. \"She didn't do anything, but she was there for all of it. That's most of the job.\""),
    ] }
  ] },
  T("georgie", "\"Ten up.\" She starts the strip again. \"I'm allowed one late night. Today counts.\"")
]);

SD.scene("freya", 2, "ev", [
  { text: "Freya has the best seat at the fire: back against a driftwood log, boots toward the coals, a battered steel flask upright in the sand beside her and a paperback face-down on one knee. It is not yet ten, and she is behaving accordingly." },
  T("freya", (s) => "\"Vance.\" Level. \"The Crabs came " + pl("freya")(s) + ". Three boards, three wins. I won mine badly, which is the only way I play before ten. It still counts.\" She lifts the flask. \"To Captain Abel's stopwatch. May it be wrong in everyone's favor.\""),
  { choice: [
    { text: "\"Is that coffee in the flask?\"", steps: [
      ME("\"Is that coffee in the flask?\""),
      T("freya", "\"Coffee. It is always coffee before ten.\" She passes it over. \"Black. You will hate it, and then you will want more. It is information. It is not a bill.\""),
    ] },
    { text: "\"Georgie beat Ashton, you know.\"", steps: [
      ME("\"Georgie beat Ashton, you know.\""),
      T("freya", "\"I know. I watched.\" The faintest gleam. \"He built a good turn three and she closed it like a door. I carried the dragon for an hour, Vance. A dragon is not a toy. It is a responsibility with ears.\""),
    ] },
    { text: "Sit down on the sand and watch the fire.", steps: [
      { text: "You settle in on the sand a respectable distance away. Freya glances sideways, says nothing, and nudges the flask an inch toward you." },
      T("freya", "\"Good.\" Not a flicker. \"Most people talk at a fire. It is why fires have to burn so long.\""),
    ] }
  ] },
  T("freya", "\"Tomorrow is class.\" She picks the paperback up again and lays it, spine open, over her face. \"I will be there, under a book, hearing everything.\"")
]);

SD.scene("marit", 2, "ev", [
  { text: "Marit is sitting very still on a log with her chin on her knees. On anyone else it would be rest. On Marit it is an announcement." },
  T("marit", (s) => "\"Rowan Vance.\" The ordinary voice, no capitals at all. \"I'm between acts. I spent my whole voice on a magpie at five o'clock and it hasn't come back.\" A breath. \"The Crabs finished " + pl("marit")(s) + ". Three boards, three wins.\""),
  T("marit", "She lifts one arm, very slowly. \"**ACT THREE: THE CRABS TAKE THE SQUARE.**\" It is about a quarter of her usual volume. The arm drops. Ordinary: \"That's all I've got tonight. Georgie won the finale for us, and Freya carried the dragon. I narrated.\""),
  { choice: [
    { text: "\"What's the review?\"", steps: [
      ME("\"What's the review?\""),
      T("marit", "\"**'A TRIUMPH OF THE SMALL VOICE.'**\" Her mouth twitches. Ordinary: \"I wrote it myself. I'm not above it.\""),
    ] },
    { text: "\"Say something big.\"", steps: [
      ME("\"Go on. Say something big.\""),
      T("marit", "She draws a breath and aims it at the sea. \"**BEHOLD. THE FIRE.**\" It carries about as far as the nearest log. Ordinary: \"Tomorrow, when it's back, I'll do the whole thing. You can sit in the front.\""),
    ] },
    { text: "Sit on the log beside her.", steps: [
      { text: "You sit on the other end of the log. Marit does not look round. After a moment her chin moves a quarter of an inch, which you decide to count as a nod." },
      T("marit", "\"Thank you.\" Ordinary, quick. \"I don't say that at full volume. It doesn't fit the room.\""),
    ] }
  ] },
  T("marit", "\"Credit where it's due.\" Her chin goes back on her knees. \"Whatever you did at the square, the back row loved it. I'll put it in the notebook. With your name on.\"")
]);

// ═══════════ Gideons Team: Eels (Livvie steht in der Küche) ═══════════
SD.scene("gideon", 2, "ev", [
  { text: "Gideon sits apart on the dry side of the fire ring, gloves on, notebook shut on one knee, watching the flames the way other people watch an opponent's hand." },
  T("gideon", (s) => "\"Mr. Vance.\" He does not turn his head. \"" + CAP(ORD(SD.rank("gideon", s))) + ". No failed attempt, no wasted token. Miss Thana and Miss Al-Sayed voted to mark it down here. I was outvoted, two to one.\""),
  T("gideon", (s) => DUEL(s) === "W"
    ? "\"And you beat me, in front of the whole town.\" He squares the notebook on his knee. \"I have decided to be interested in that, rather than anything else.\""
    : DUEL(s) === "L"
      ? "\"You played turn four as if it were a question.\" He squares the notebook on his knee. \"I took it as one. It was not the sort of loss that is a comment on the loser.\""
      : "\"You and I are owed a game.\" He squares the notebook on his knee. \"The town will have to wait for it.\""),
  { choice: [
    { text: "\"No failed attempts. How?\"", steps: [
      ME("\"No failed attempts. How?\""),
      T("gideon", "\"Miss Thana priced every risk. Miss Al-Sayed read every rule. I chose which ones to take.\" A glove is tugged straight. \"I declined the draft. One does not pay for what cannot be done twice.\""),
    ] },
    { text: "\"Is it hard being the one to beat?\"", steps: [
      ME("\"Is it hard, being the one everyone wants to beat?\""),
      T("gideon", "\"It is quiet.\" The flames move on his face. \"That is the only part I do not mind, Mr. Vance.\""),
    ] },
    { text: "Sit down on the dry side.", steps: [
      { text: "You sit down at a polite distance. Gideon's eyes move once, to your shoes, and back to the fire." },
      T("gideon", "\"You may stay. You need not entertain me. I have my own.\" He taps the notebook, very lightly, with one finger."),
    ] }
  ] },
  T("gideon", "\"Good night, Mr. Vance.\" It is, you suspect, the closest thing to warmth he owns. \"Do try not to get lost between here and bed.\"")
]);

SD.scene("noor", 2, "ev", [
  { text: "Noor sits on a flat rock at the edge of the firelight with the Charter open on her knee and a pencil in her hand, tilting the page toward the flames to read." },
  T("noor", (s) => "\"Rowan.\" She marks her place and closes the book on the pencil. \"The Eels came " + pl("noor")(s) + ". No failed attempts. I should like to call it a rule-bound triumph. It was only a tidy one.\""),
  T("noor", "\"Regulation seven applied to me at last. A token, by the harbor wall, found by my own foot, with two witnesses.\" A small exhale, which in someone else might be a laugh. \"It is the second best thing that has happened to me this week.\""),
  { choice: [
    { text: "\"Was the Gauntlet fair?\"", steps: [
      ME("\"Was the Gauntlet fair?\""),
      T("noor", "\"Entirely. I watched the clocks on all three tables.\" She looks at the fire. \"That is not praise for either of you. It is a finding.\""),
    ] },
    { text: "\"And the best thing?\"", steps: [
      ME("\"And the best thing?\""),
      T("noor", "\"The customs house.\" She does not even pause. \"Cargo manifests with a contradiction in each. I have not been so happy since the Charter arrived by post.\""),
    ] },
    { text: "Tilt the page toward the firelight for her.", steps: [
      { text: "You lean over and tilt the open Charter toward the flames, so that she has both hands free. Noor looks at the page, then at you, then at the page." },
      T("noor", "\"Thank you.\" Plainly. \"Light was the one regulation nobody thought to draft.\""),
    ] }
  ] },
  T("noor", "\"To be precise —\" She stops herself. \"No. Good night, Rowan. That one needs no correction.\"")
]);

// ═══════════ Inyas Team: Eberhart geht um das Feuer ═══════════
SD.scene("eberhart", 2, "ev", [
  { text: "Eberhart is walking the fire: east side, south side, west, north, at a pace that would be slow for anyone else and is, for him, deliberately slower." },
  T("eberhart", (s) => "\"Vance.\" He does not stop. \"Fourth lap. I am cooling down. Bell is running the shore, which is also cooling down, in her way. The Gulls came " + pl("eberhart")(s) + ". Two failed attempts. I own one of them: a manifest does not fence back.\""),
  T("eberhart", "\"Bell wished to be ahead of Pryce. She was not.\" The path bends; so does he. \"I told her exactness is not cheating. She said that is the problem with exactness.\""),
  { choice: [
    { text: "\"Mind if I walk with you?\"", steps: [
      ME("\"Mind if I walk with you?\""),
      T("eberhart", "\"On the outside. At my pace.\" He slows by exactly one step. \"One does not overtake at a fire. That is the courtesy.\""),
    ] },
    { text: "\"Did the Gulls enjoy it?\"", steps: [
      ME("\"Did the Gulls enjoy it?\""),
      T("eberhart", "\"Two boards of three. A fair result.\" He thinks. \"One does not enjoy a fair result. One checks it. Enjoyment was Brandt's. She enjoyed the harbor bylaws.\""),
    ] },
    { text: "Stand by the fire and count his laps.", steps: [
      { text: "You stand with your back to the coals and count. When he passes you for the ninth time you say it aloud." },
      ME("\"Nine.\""),
      T("eberhart", "\"Correct.\" He does not break stride. It may be the warmest thing he has said all day. \"I thought no one was keeping it.\""),
    ] }
  ] },
  T("eberhart", "\"The regimen has a line for tomorrow. It says: rest.\" He completes the corner. \"I am not good at that line. Until a quarter past ten, I walk.\"")
]);
})(defineWorld, defineScene);
</script>
