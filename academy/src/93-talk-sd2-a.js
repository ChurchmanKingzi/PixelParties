<script>/* 93-talk-sd2-a.js */
// TAGES-DIALOGE TAG 2, ABEND NACH DER RALLYE, GRUPPE A (Pläne: 91u-plans-d2.js; Bausteine: 93-talk-sd.js; Pilot: 93-talk-sd2.js).
// Figuren: rafa, tobias, hedda (Küche, Groupers: drei Fehlversuche = 45 Minuten, ein Brett gewonnen, zwei verloren, Rafas Bäckerei, Heddas Möwenzählung,
// Tobias' Strichliste; die drei Szenen stehen nebeneinander und dürfen sich nicht widersprechen), livvie (Eels, Küche), leona (Anchovies, Küche),
// nathan, pippa (Oysters) und baylee (Marlins) im Gemeinschaftsraum.
// Rowans eigener Platz ist offen: SD.RANK(s) bzw. SD.rank(id, s); nichts über Plätze fest behaupten, außer für Teams mit festen Zeiten ohne Rowan-Bezug.
// Livvies Eels sind immer Erster oder Zweiter (Gideon 4:26 gegen Rowans offene Zeit); die Preisrechnung folgt RL.PRIZE (97t) bei 20 SC je Booster.
(function (world, scene) {
const SD = STORY.sd, T = SD.say, ME = SD.me;
const N = (text) => ({ text });
const ORD = (n) => ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"][n] || (n + "th");
const CAP = (t) => t.replace(/^./, (c) => c.toUpperCase());
const MINE = (s) => SD.RANK(s);
const RK = (id) => (s) => ORD(SD.rank(id, s));

// ═══════════ Küche: Spätabendessen bei Mama Odalys ═══════════

SD.scene("rafa", 2, "ev", [
  N("Rafa is working the stove with a ladle in one hand and a bread knife in the other. He sees you, doesn't ask whether you've eaten, and reaches for a bowl instead."),
  T("rafa", "\"Hold this.\" The bowl lands in your hands, a heel of warm bread balanced on top. \"Bakery up from the harbor. Hedda says it cost the Groupers a marble. I say it cost a marble and bought a loaf. We're both eating it.\""),
  T("rafa", "\"I was at the back of the square when the board went up. A cook reads a board from the bottom: who ate last, and why.\" He looks at you properly. \"Where did the Herrings finish, Vance?\""),
  ME((s) => "\"" + CAP(ORD(MINE(s))) + ". Of twelve.\""),
  T("rafa", (s) => {
    const r = MINE(s);
    if (r === 1) return "\"First.\" He actually stops stirring. \"Then you eat first and you get the good spoon. That's not a prize. That's how a table works.\"";
    if (r <= 3) return "\"On the podium.\" He nods slowly, the way he nods at rice. \"Good. The chair's yours tonight, then. Nobody argues with the podium.\"";
    if (r <= 9) return "\"Middle of the pot.\" Approving. \"That's where the flavor is. The top is foam and the bottom sticks.\"";
    return "\"The bottom.\" Said kindly. \"That's where the good part sticks. You scrape for it. Nobody who scrapes goes home hungry.\"";
  }),
  T("rafa", (s) => "\"We came " + RK("rafa")(s) + ". Tobias has it to the minute, Hedda has it in writing, and I have the loaf.\""),
  { choice: [
    { text: "\"What was in the bakery?\"", steps: [
      ME("\"What was in the bakery?\""),
      T("rafa", "\"Sesame rolls.\" He turns the loaf in your hands like an introduction. \"And a woman who let me look in the back. Wood-fired brick oven, older than the board. First thing in this town I'd call a kitchen.\""),
    ] },
    { text: "\"Is anybody not eating yet?\"", steps: [
      ME("\"Is anybody not eating yet?\""),
      T("rafa", "\"Tobias ate. Standing up, like a job.\" A glance across the kitchen, quick, so he won't be caught. \"Hedda ate and is angry about it. Leona is reading hers cold. I'll put the next bowl closer.\""),
    ] },
    { text: "Carry two plates over to the table.", steps: [
      N("You take the two plates he points to. \"Left one's Hedda's,\" Rafa says, low. \"She won't say thanks. She'll say 'noted.'\""),
      N("Hedda looks at the plate, then at you, and writes something in her ledger. \"Noted,\" she says."),
    ] }
  ] },
  T("rafa", "\"Eat slow. The first bowl is the quiet one. The second is where people talk.\"")
]);

SD.scene("tobias", 2, "ev", [
  N("Tobias is eating at the counter standing up, a heel of bread in one fist and the other hand flat on a slip of paper with tally marks down the edge. He doesn't look up until you stop beside him."),
  T("tobias", "\"Vance.\" A nod. \"Three.\" He taps the tally. \"Failed attempts. Fifteen minutes a go, that's forty-five off the clock, and we never got a marble for it.\""),
  ME("\"You kept count the whole way?\""),
  T("tobias", "\"Someone's got to.\" He chews, level. \"Board in the square ain't telling you why, only where you finished. So I wrote the why.\""),
  T("tobias", "\"Tokens.\" He turns one over in his knuckles, brass, the town crest on it. \"Four, if you could melt it. You can't. So it's worth whatever some mug'll give you, and by morning that's nothing.\""),
  { choice: [
    { text: "\"Forty-five minutes. Would that have won it?\"", steps: [
      ME("\"Forty-five minutes. Would that have won it?\""),
      T("tobias", "\"Won?\" Flat. \"Never had a prayer. Posh lot up front, they had the maps.\" A pause. \"But forty-five's forty-five. Money dropped on the floor ain't stopped being money.\""),
    ] },
    { text: "\"Did the board bother you?\"", steps: [
      ME("\"Did the board bother you?\""),
      T("tobias", "\"Chalk.\" A shrug. \"Some bloke wipes it with his sleeve by morning. Ain't worth a second look.\""),
    ] },
    { text: "Stand beside him and eat your bread.", steps: [
      N("You eat your bread beside him and say nothing. He doesn't move away, which from him is a good deal. Once, he turns the slip face down."),
    ] }
  ] },
  T("tobias", "\"Bread ain't for leaving, Vance.\"")
]);

SD.scene("hedda", 2, "ev", [
  N("Hedda sits at the end of the long table with the ledger open and a pencil behind each ear, eating Rafa's bread under visible protest. On the windowsill outside, a single gull has caught her eye and is not getting away with it."),
  T("hedda", "\"VANCE. Good. I need a witness.\" She swivels the ledger round. \"GULLS: sixty-three on the fish market roof at six. TERNS: one, harbor, I'll come to that. THE BROWN ONE: customs roof, third chimney. And one violation.\""),
  ME("\"Which violation?\""),
  T("hedda", (s) => "\"The Rally had a THIRD round.\" She slaps the page. \"The Gauntlet. I wrote ABOLISH ROUND THREE on a lamppost yesterday, and the town built one anyway. The Groupers came " + RK("hedda")(s) + ", which I'd have accepted in two rounds. It's in the minutes. I checked.\""),
  { choice: [
    { text: "\"Three rounds is one too many.\"", steps: [
      ME("\"Three rounds is one too many.\""),
      T("hedda", "\"Thank you.\" A beat; the pencil moves. \"I hate how easy that was. It makes me check myself.\""),
    ] },
    { text: "\"What about the tern?\"", steps: [
      ME("\"What about the tern?\""),
      N("Her voice drops all at once, like a gate lifted off its latch."),
      T("hedda", "\"One. On a piling by the harbor, on its own.\" No capitals at all. \"I stood there four minutes. Rafa waited with the bread. Tobias watched the church clock so I wouldn't have to. Nobody said a word. I'd like that in the minutes.\""),
    ] },
    { text: "\"It's only a rally, Hedda.\"", steps: [
      ME("\"It's only a rally, Hedda.\""),
      T("hedda", "\"'ONLY a rally.'\" The pencil goes down, very precisely. \"Tell it to the gulls. Tell it to Tobias, who has forty-five minutes of consequences on a slip of paper. Go on. He'll show you.\""),
    ] }
  ] }
]);

// ═══════════ Küche: am Tisch ═══════════

SD.scene("livvie", 2, "ev", [
  N("Livvie has the clipboard squared in front of her, a small ledger beside the bowl, and a pencil that moves between them without her eyes ever leaving the numbers."),
  T("livvie", "\"Rowan.\" She doesn't look up. \"Sorry. Four more lines. At the auction I priced the marble at eight and I'd not have gone to nine. If somebody did, that's their marble and my lesson. I'll write both down.\""),
  ME("\"How did the Eels do?\""),
  T("livvie", (s) => {
    const r = SD.rank("livvie", s);
    if (r === 1) return "\"First.\" The pencil stops, once. \"Three boosters a head, sixty coins and a sleeve nobody's priced yet. At list, a hundred and twenty before the sleeve. Gideon says it's the principle. I say it's a hundred and twenty.\"";
    if (r === 2) return "\"Second.\" The pencil keeps going. \"Two boosters a head and thirty coins. Seventy at list. Gideon says it's not the number. It's always the number.\"";
    return "\"" + CAP(ORD(r)) + ".\" The pencil keeps going. \"I've written it down.\"";
  }),
  { choice: [
    { text: "\"No failed attempts, though. How?\"", steps: [
      ME("\"No failed attempts, though. How?\""),
      T("livvie", "\"Three readers.\" The pencil ticks. \"Noor read the regulations, Gideon read the people, I read the prices. Nobody had to guess, and guessing's the expensive bit.\""),
    ] },
    { text: "Pull out the chair opposite and let her finish adding.", steps: [
      N("You sit and wait. She adds, lips barely moving. At the bottom of the page she turns the ledger a quarter inch toward you, which is as much of an invitation as she has."),
      T("livvie", "\"There's a column for things that cost nothing and still counted.\" Eyes down. \"Today it's got one line. You'd not like to know which.\""),
    ] },
    { text: "\"Do you ever stop counting?\"", steps: [
      ME("\"Do you ever stop counting?\""),
      T("livvie", "\"When it comes out even.\" The pencil pauses. \"Twice, so far. I remember both.\""),
    ] }
  ] }
]);

SD.scene("leona", 2, "ev", [
  N("Leona has pushed her bowl aside and propped a paperback against the pepper pot. Her steel watch, five minutes fast, lies face-up beside the spoon, and she turns a page without lifting her eyes."),
  T("leona", "\"Rowan.\" Mild. \"Rule eight. Every clue must be shown to the reader.\" She taps the rally sheet, folded small beside the watch. \"'Bring brass, not silver.' That is a fair clue. I would like to meet whoever wrote it.\""),
  ME("\"How did the Anchovies finish?\""),
  T("leona", (s) => "\"" + CAP(RK("leona")(s)) + ".\" Even. \"The board is right. I checked Tomi's sums, and they add up. That is rarer in a board than in a novel.\""),
  T("leona", "\"Sammy said every thought he had out loud, all afternoon. Rule nine. The Watson conceals no thoughts.\" A pause. \"It is the kindest rule there is. It is a poor way to run a rally.\""),
  { choice: [
    { text: "\"What are you reading?\"", steps: [
      ME("\"What are you reading?\""),
      T("leona", "\"Do you ask everybody that, or only the people who read?\" She turns the paperback so you can see the cover, then turns it back. \"Sayers. The one with the bells.\" Warmer, by a single degree. \"Everything is on the page. Even the part you'd rather it wasn't.\""),
    ] },
    { text: "\"Anything about the rally strike you as odd?\"", steps: [
      ME("\"Anything about the rally strike you as odd?\""),
      T("leona", "\"The lobster pot.\" Even. \"The mayor drew the teams from it by hand. Nobody cheated. I watched his hands.\" A pause. \"A fair draw is much rarer than people think.\""),
    ] },
    { text: "\"Near the bottom of the board. Doesn't that bother you?\"", steps: [
      ME("\"Near the bottom of the board. Doesn't that bother you?\""),
      T("leona", (s) => "\"No.\" Mild. \"Nobody remembers who came " + RK("leona")(s) + ". It's restful.\""),
    ] }
  ] }
]);

// ═══════════ Gemeinschaftsraum ═══════════

SD.scene("nathan", 2, "ev", [
  N("Nathan is cross-legged on the rug in the common room with the notebook on one knee and a pencil behind each ear, in case one of them quits."),
  T("nathan", "\"ROWAN! Sit! I'm writing today up while it's FRESH!\" He turns a page so hard it tears a little. \"Entry one: the fish auction. Jessica says 'Nathan, now.' So I yell 'IS THAT A REAL FISH?' as LOUD as I can, the whole room turns round, and SHE BIDS. Once. Perfect.\""),
  ME("\"Did she tell you why you were yelling?\""),
  T("nathan", "\"Nope.\" The pencil goes still. He says the next part at about half his usual volume. \"She just said 'now.' Like I was something she'd been saving. Nobody's ever asked me for the loud. They ask for less.\""),
  T("nathan", "\"ANYWAY! Pippa got a picture of me mid-yell! It's mostly teeth! EVIDENCE!\""),
  { choice: [
    { text: "\"What's the rest of the evidence?\"", steps: [
      ME("\"What's the rest of the evidence?\""),
      T("nathan", "\"Entry two: a crate marked HERRING that was SHOES! Entry three: the mayor drew the teams out of a LOBSTER POT! Entry four: you. Herrings.\" He stabs the page. \"Nobody has explained Herrings. I WILL find out what they make.\""),
    ] },
    { text: "\"Did the Oysters make a pearl?\"", steps: [
      ME("\"Did the Oysters make a pearl?\""),
      T("nathan", (s) => "\"PEARLS: zero!\" He's delighted anyway. \"We came " + RK("nathan")(s) + " of twelve. Jessica says a pearl takes years. I said that's a terrible rate of return, and she said it's the first thing I'd said all day she'd put in a ledger!\""),
    ] },
    { text: "\"Was it good, being the loud part?\"", steps: [
      ME("\"Was it good, being the loud part?\""),
      N("He actually thinks about it, which is a rare thing to watch."),
      T("nathan", "\"Yeah.\" Quiet again. \"I'd do it again, if she asks.\" Then, at full volume, to the whole room: \"AND IF SHE DOESN'T, I'LL YELL ANYWAY!\""),
    ] }
  ] }
]);

SD.scene("pippa", 2, "ev", [
  N("Pippa is perched on the arm of the sofa winding film with great care, the camera in her lap like something asleep. A strip of tape on the back reads, in her small neat hand, TOWN RALLY."),
  T("pippa", "\"Rowan!\" Up goes the camera, down it comes. \"I got the board. Tomi said I could, before they took it down. Every line, level, no glare. Also Nathan mid-shout, which is mostly teeth. I won't know till it's developed. That's DAYS.\""),
  T("pippa", "\"Did Victoria win her game? Tomi says she did, but Tomi says everything.\""),
  { choice: [
    { text: "\"She won. She said to ask you to write it on a card.\"", steps: [
      ME("\"She won. She said to ask you to write it on a card.\""),
      T("pippa", "\"A card.\" The camera goes to her chest, both hands. \"Okay. Okay okay okay.\" A pause. \"I do her card for tomorrow every night. Tonight it gets one line at the very top, in capitals. YOU WON.\""),
    ] },
    { text: "\"She played every card exactly as written and described the art out loud.\"", steps: [
      ME("\"She played every card exactly as written and described the art out loud.\""),
      T("pippa", "\"She did NOT.\" The grin arrives all at once. \"She DID. To Sunny. Who plays like a fire alarm.\" The camera comes up again, helplessly. \"I'd give a whole roll to have seen it.\""),
    ] },
    { text: "\"Ask her yourself.\"", steps: [
      ME("\"Ask her yourself.\""),
      T("pippa", "\"I will.\" She winds the film on a little further than she has to. \"I'm practicing my face first. I want it to be a normal one.\""),
    ] }
  ] }
]);

SD.scene("baylee", 2, "ev", [
  N("Baylee sits on the bottom stair with his phone, which looks like a matchbox in his hand, and puts it away as you come in."),
  T("baylee", "\"Ma.\" He lifts the phone a little, then lowers it. A pause. \"Asked if I'd eaten. Asked if the town had cows.\" A longer pause. \"It hasn't.\""),
  ME("\"What did you tell her about the rally?\""),
  T("baylee", (s) => "\"Came " + RK("baylee")(s) + ".\" A pause. \"Said Magnus read the map. Sunny ran. I held the water.\" He considers it. \"Told her it was a good job.\""),
  T("baylee", "\"Fella walked into my back at the auction. Bounced. I said sorry.\" A pause. \"Water on three sides of that dock. Kept to the middle.\""),
  { choice: [
    { text: "\"Did Magnus enjoy it?\"", steps: [
      ME("\"Did Magnus enjoy it?\""),
      T("baylee", "\"Read the whole route off the tablet. Never looked up.\" A pause. \"At the end he looked at the harbor. Said 'Huh.'\" Another pause. \"Good enough, from him.\""),
    ] },
    { text: "\"Sunny lost to Victoria. Was she upset?\"", steps: [
      ME("\"Sunny lost to Victoria. Was she upset?\""),
      T("baylee", "\"Sunny?\" Very nearly a smile. \"Laughed all the way back from the square. Said it was the slowest game she ever played. Said she'd play it again.\""),
    ] },
    { text: "Sit on the step below him.", steps: [
      N("You sit on the step below, which puts your head about level with his elbow. After a while he says, to the dark window: \"Sky's good.\""),
    ] }
  ] }
]);
})(defineWorld, defineScene);
</script>
