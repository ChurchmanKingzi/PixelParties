<script>/* 93-talk-sd2-d.js */
// TAGES-DIALOGE TAG 2, ABEND NACH DER RALLYE, GRUPPE D (Küste, commons_shore; Pläne: 91u-plans-d2.js; Bausteine: 93-talk-sd.js; Pilot: 93-talk-sd2.js).
// Figuren: sunny, magnus (Marlins), rana, viktor, mikoto (Urchins), sammy, eloise (Anchovies), dmitri (Lobsters), jessica (Oysters), freddie (ohne Team, sieht zu).
// Jede Szene: eine Erzählzeile, Rede, genau eine Auswahl, kurzer Abschluss. Plätze nie fest: SD.rank(id, s) (Team der Figur), SD.RANK(s) (Rowans Team); lesbar von Platz 1 bis 12.
// Rallye-Allgemeines, das hier vorkommt: Murmeln aus Lavaglas, Fischauktion um 18:00 (Rally Tokens), Gauntlet am Market Square, Siegerehrung, Customs House, Arcade, Hafen.
(function (world, scene) {
const SD = STORY.sd, T = SD.say, ME = SD.me;
const ORD = (n) => ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"][n] || (n + "th");
const CAP = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const PL = (n) => (n ? ORD(n) : "somewhere in the middle");                     // Platz als Wort (Sicherung, falls kein Stand vorliegt)
const TR = (id, s) => SD.rank(id, s) || 0;                                       // Platz des Teams der Figur
const RK = (s) => SD.RANK(s) || 0;                                               // Platz von Rowans Team (Herrings)
const FL = (s) => (s && s.flags) || {};

// ═══════════ Sunny: zählt Boote ═══════════
SD.scene("sunny", 2, "ev", [
  { text: "Sunny sits on the sea wall with her bare feet over the drop, pointing at the dinghies tied off along the Commons end, one finger per hull. Her lips move." },
  T("sunny", "\"Eleven. Eleven boats, and one of them wasn't here at breakfast.\" She looks round, and the grin arrives half a second after her eyes. \"Wildcard! Sorry. Occupational. Sit, I'm done counting. Probably.\""),
  T("sunny", (s) => "\"The " + SD.fish("sunny") + " came " + ORD(TR("sunny", s)) + ". Magnus has a graph open to decide if that's good news. I decided already: it's great. And I lost my board to your Victoria, table two, and I want a rematch. Tell her I said so.\""),
  { choice: [
    { text: "\"Why count the boats?\"", steps: [
      ME("\"Why count the boats?\""),
      T("sunny", "\"If I know how many are out, I know how many ought to be in.\" Short and calm, and then the grin comes back, a little slower than usual. \"Habit. Heads on a beach, boats on a wall. Same job.\""),
    ] },
    { text: "\"Did Victoria beat you fair?\"", steps: [
      ME("\"Did Victoria beat you fair?\""),
      T("sunny", "\"Fair as a ruler. She played like she was reading me the rules out loud, and then the rules won.\" She laughs at the sea. \"Best loss I've had since I got here. Fair's fair.\""),
    ] },
    { text: "\"Is Ashton's dinner still on?\"", steps: [
      ME("\"Is Ashton's dinner still on, Saturday?\""),
      T("sunny", "\"Tablecloths! Yes!\" She holds up one finger. \"I'm ordering everything. Not a threat. A promise. Tell him to bring cash and a sense of humor.\""),
    ] }
  ] },
  T("sunny", "\"Go and eat before the kitchen shuts, Wildcard. I'll sit here a bit longer.\" Her eyes are already back on the boats. \"Somebody should watch them.\"")
]);

// ═══════════ Magnus: das Modell und die Rallye ═══════════
SD.scene("magnus", 2, "ev", [
  { text: "Magnus stands at the far end of the sea wall with the tablet held at arm's length, as if the sea might read it. The graph on the screen has a dotted line, a solid line, and one point a long way from both." },
  T("magnus", (s) => "\"Vance.\" He does not look up. \"Marlins: modeled third, finished " + PL(TR("magnus", s)) + ". I said the error bars were wide. They were not wide enough.\""),
  T("magnus", (s) => {
    const r = RK(s);
    if (r && r < 6) return "\"You were modeled sixth. You finished " + ORD(r) + ". That's " + (6 - r) + (6 - r === 1 ? " place" : " places") + " outside the interval, in your favor.\" A swipe. \"I'd like it noted that I said 'wide'.\"";
    if (r === 6) return "\"You: modeled sixth, finished sixth.\" A swipe. \"It validates nothing. One sample. I'm irritated anyway.\"";
    return "\"You: modeled sixth, finished " + PL(r) + ".\" A swipe, not unkind. \"That's noise. Probably. I'd assume the same, if I were you.\"";
  }),
  { choice: [
    { text: "\"Sounds like noise to me.\"", steps: [
      ME("\"Sounds like noise to me.\""),
      T("magnus", "\"That's my line.\" A long swipe. \"…Noted. I'm going to say it came from the model.\""),
    ] },
    { text: "\"What did the model miss?\"", steps: [
      ME("\"What did the model miss?\""),
      T("magnus", "\"Baylee, in front of one crate at the Customs House. A long time of nothing, then the right answer.\" He types. \"The model had no cell for 'stands quietly near the truth'. I'm adding one.\""),
    ] },
    { text: "\"You bid up to your number and stopped.\"", steps: [
      ME("\"You bid up to your number and stopped. At the auction.\""),
      T("magnus", "\"Expected value. Not a token over.\" He looks up, which is an event. \"Discipline is the one part of this I don't have to model.\""),
    ] }
  ] }
]);

// ═══════════ Rana: das Ende des Strands ═══════════
SD.scene("rana", 2, "ev", [
  { text: "Rana sits at the far end of the shore, back against the seawall, a sleeve of crackers on one knee, her thumb flicking the same three cards to the top of her hand. It is, obviously, the farthest end there is." },
  T("rana", "\"…You found it.\" She doesn't look up. \"The end of the beach. Congratulations. Don't make it a landmark.\""),
  T("rana", (s) => "\"Urchins. " + CAP(PL(TR("rana", s))) + ".\" A weather report. \"Hale read a tide table for a card shop. Yamaguchi apologized to a pigeon. Three times. It left anyway.\""),
  { choice: [
    { text: "\"Mind if I sit?\"", steps: [
      ME("\"Mind if I sit here?\""),
      T("rana", "\"It's a beach.\" A cracker slides across the sand and stops against your shoe. \"Don't talk.\""),
    ] },
    { text: "\"The route was good.\"", steps: [
      ME("\"Whoever built the route, it was good.\""),
      T("rana", "\"Harbor first, while the tide was out. The arcade last, because Yamaguchi's good at puzzles and bad at queues, and if you do a puzzle tired, it —\" She stops. \"Whatever. It was a route.\""),
    ] }
  ] },
  T("rana", "\"Late supper's on. Mama counts.\" Back to the cards. \"Go.\"")
]);

// ═══════════ Viktor: der Boden unter dem Meer ═══════════
SD.scene("viktor", 2, "ev", [
  { text: "Viktor sits on an upturned dinghy with a small sketchbook on his knee, drawing the line where the seawall meets the sand in hard, patient pencil. Not the sea. The ground under it." },
  T("viktor", (s) => "\"Rowan.\" He keeps drawing. \"Urchins, " + PL(TR("viktor", s)) + ". Three went out. Three came back.\" The pencil does not pause. \"That is the result I keep.\""),
  T("viktor", "\"Port Mulligan has more stairs than it admits to. Two flights were on no map in that square. We used both.\""),
  { choice: [
    { text: "\"Which station was the worst?\"", steps: [
      ME("\"Which station was the worst?\""),
      T("viktor", "\"The harbor steps.\" Flat. \"Green below the third. We took a different station. Rana didn't argue. That's how I knew.\""),
    ] },
    { text: "\"Can I see the drawing?\"", steps: [
      ME("\"Can I see the drawing?\""),
      T("viktor", "\"Seawall.\" He turns the book: forty-odd meters of it, stone by stone. \"Wrong by a foot at the east end. The tide is hiding the rest.\" He tilts it a degree. \"Don't lean on it. It's damp.\""),
    ] },
    { text: "\"Did you and Rana agree on the route?\"", steps: [
      ME("\"Did you and Rana agree on the route?\""),
      T("viktor", "\"No.\" A pause. \"It worked. That's different.\""),
    ] }
  ] },
  T("viktor", "\"Mm.\" He closes the book on the pencil to keep the page. \"Wind's gone round to the east. That's all the news. Go and eat.\"")
]);

// ═══════════ Mikoto: Liste und Möwe ═══════════
SD.scene("mikoto", 2, "ev", [
  { text: "Mikoto sits on the sea wall with his notebook open on his knees and a pencil behind one ear. A gull stands a polite distance off and watches the notebook as if it owed her money." },
  T("mikoto", (s) => "\"" + (FL(s).mikoto_rowrow ? "Row-Row" : "Rowan") + "! Hi! Sorry. Don't mind her, that's Mrs. Pemberton, she followed me from the harbor. I think she wants the list.\""),
  T("mikoto", (s) => "\"We came " + PL(TR("mikoto", s)) + "! Out of twelve! Number one on the list of what could go wrong was 'we come last'. Number two was 'I laugh at the board'. Neither happened. I'm framing the page.\""),
  { choice: [
    { text: "\"What's on the nice list today?\"", steps: [
      ME("\"What's on the nice list today?\""),
      T("mikoto", "\"One: a man in the fish hall who said 'take your time' when I dropped a token under a bench. Two: Rana said 'Yamaguchi' and it didn't sound like a complaint. Three —\" He looks at his shoes. \"Three's that you asked. Thank you. I mean — thank you. Not sorry.\""),
    ] },
    { text: "\"You didn't laugh at the board?\"", steps: [
      ME("\"You didn't laugh at the board? Not once?\""),
      T("mikoto", "\"Not once! Well, not at the board.\" He glances sideways, pink. \"Rana noticed. She didn't say a word. She pushed me a cracker. I'm fairly sure that's the highest honor in her country.\""),
    ] }
  ] }
]);

// ═══════════ Sammy: Letzter, und glücklich ═══════════
SD.scene("sammy", 2, "ev", [
  { text: "Sammy paces the same four strides of shore in his long coat: four strides, turn, four strides, turn, like a man waiting for an ominous tide that has not yet been told." },
  T("sammy", (s) => "\"The Anchovies.\" Low, slow, to the horizon. \"" + (TR("sammy", s) >= 12 ? "Last." : CAP(PL(TR("sammy", s))) + ".") + "\" Then ordinary, all at once: \"Sorry! That was meant to land harder. We lost every board, and it was the best day I've had here.\""),
  T("sammy", "\"Leona read the rule sheet standing up the whole way. Eloise painted a gull on her hand during the Gauntlet. I held doors. Fourteen doors.\" Ordinary, pleased. \"Nobody looked at me once when we were losing. They were looking at the board.\""),
  { choice: [
    { text: "\"Sounds like a good day.\"", steps: [
      ME("\"Sounds like a good day.\""),
      T("sammy", "\"It was.\" Low, then caught by surprise, ordinary: \"It really was. I mean, I was mysterious. Mostly. But nobody checked, and it was so much lighter.\""),
    ] },
    { text: "\"Got a new line, haven't you?\"", steps: [
      ME("\"You've got a new line, haven't you?\""),
      T("sammy", "\"Thirty-eight.\" Low, to the sea. \"'Last is only first, seen from behind.'\" Ordinary: \"Did that land? It sounded better at the auction.\""),
      ME("\"It landed.\""),
      T("sammy", "\"Really? Oh. Good. I'll keep it.\" Low, instantly: \"…Thank you.\" Ordinary: \"Sorry. Both of those.\""),
    ] }
  ] }
]);

// ═══════════ Eloise: Farben und Notizen auf der Hand ═══════════
SD.scene("eloise", 2, "ev", [
  { text: "Eloise sits cross-legged in the sand with a panel the size of a playing card propped on one knee, painting the last of the light with a brush that has maybe four hairs left. Her free hand is covered in small colored notes." },
  T("eloise", "\"Oh — the berry. Rowan.\" She doesn't look up. \"Stand just there. No, I've lost it. Stay anyway, you're a good color to have near.\""),
  T("eloise", (s) => "She holds out her palm. In careful orange: ANCHOVIES — " + PL(TR("eloise", s)).toUpperCase() + ". \"Sammy wrote it so I'd know what we were. I thought we'd done well. Leona said that was the wrong word, but she smiled, so I kept it.\""),
  T("eloise", "\"The red marble at the auction was the best part. The inside of a cherry. I wanted to look at it for an hour, honey, and a man with a bell kept saying it was for points.\""),
  { choice: [
    { text: "\"What are you painting?\"", steps: [
      ME("\"What are you painting?\""),
      T("eloise", "\"The harbor, just before the square.\" She tilts the panel: a thin wedge of gray-green with one orange spark. \"The water was doing something. I'm trying to get what it was doing, not how it looked.\""),
    ] },
    { text: "\"Do you know what day it is?\"", steps: [
      ME("\"Do you know what day it is?\""),
      T("eloise", "\"Tuesday.\" She checks her hand, where a small blue word has half washed off. \"I believe. It felt like one. A bit olive.\""),
    ] }
  ] }
]);

// ═══════════ Dmitri: der Abend beginnt ═══════════
SD.scene("dmitri", 2, "ev", [
  { text: "Dmitri sits at the end of the sea wall in his striped blanket with a thermos between his boots, watching the water as if somebody had to. By the time you reach him, one eye is entirely open." },
  T("dmitri", "\"Rowan.\" He shifts along without being asked. \"You came back from the town in one piece. I count that as a result. Sit. The tea is only a little cold.\""),
  T("dmitri", (s) => "\"The Lobsters finished " + PL(TR("dmitri", s)) + ". Maisie spoke to every machine in Port Mulligan, and two of them answered her. Junho wrote down all of it, including the answers.\""),
  T("dmitri", "\"I attended. Some of me. The part that attended was useful at the stations. The rest slept in a doorway by the harbor for a while. Nobody noticed. It was efficient.\""),
  { choice: [
    { text: "\"Was it fun?\"", steps: [
      ME("\"Was it fun?\""),
      T("dmitri", "\"It was loud. It was very honest.\" He considers the thermos. \"At the end, twelve teams stood in one square and found out how much they wanted it. I do not often see so many people want something in the open.\""),
    ] },
    { text: "\"Staying out here tonight?\"", steps: [
      ME("\"Are you staying out here tonight?\""),
      T("dmitri", "\"For a while. Somebody on the row ought to be awake, and tonight it is easy. They are all tired in the good way.\" He unscrews the cap of the thermos and holds it out to you."),
    ] }
  ] },
  T("dmitri", "\"The evening blend.\" He pours. \"It is mostly sugar. Drink it before it remembers it is tea.\"")
]);

// ═══════════ Jessica: Meeresluft und Clémence ═══════════
SD.scene("jessica", 2, "ev", [
  { text: "Jessica stands at the edge of the sand with her parasol furled and planted like a flag, one fingertip on the small enamel bird at her collar, watching the sea go slowly to slate." },
  T("jessica", (s) => "\"Mr. Vance.\" The smallest of nods. \"The Oysters placed " + PL(TR("jessica", s)) + ". Mr. Whisper is in the common room, composing a case against the board. Miss Lund is photographing it, for the record. I said I would take the sea air.\""),
  T("jessica", "\"Clémence slept through all of it.\" A touch to the bird. \"I bid once, at 'going twice'. A lady is never in a hurry. It is a pity auctioneers are.\""),
  { choice: [
    { text: "\"You and Ashton were very civil.\"", steps: [
      ME("\"You and Ashton were very civil to each other.\""),
      T("jessica", "\"Mr. Beaumont-Lyle bowed, and then regretted it.\" The head tilts one degree. \"I thought it was the most honest thing anyone did in that street all day.\""),
    ] },
    { text: "\"Nathan says oysters make pearls.\"", steps: [
      ME("\"Nathan says oysters make pearls.\""),
      T("jessica", "\"He does. I should like it noted that oysters make pearls out of irritation.\" Dry. \"I have decided to take it as a compliment to the whole team, and to Mr. Whisper in particular.\""),
    ] },
    { text: "\"Did you enjoy it?\"", steps: [
      ME("\"Did you enjoy it?\""),
      T("jessica", "\"I laughed twice. Out loud. In a public street.\" She looks briefly at the sky. \"Miss Lund photographed it. I am hoping the film was overexposed.\""),
    ] }
  ] }
]);

// ═══════════ Freddie: kein Team, aber alles gehört ═══════════
SD.scene("freddie", 2, "ev", [
  { text: "Freddie lies on her stomach on the sea wall with her chin over the edge and her goggles pushed up on her forehead, watching something in the water that you cannot see at all." },
  T("freddie", (s) => "\"" + (FL(s).freddie_held_jacket ? "Jacket man" : "Rowan") + "! Shh — there's a — no. It's gone. A wrasse. It looked at me like I was late.\" She rolls over. \"Everyone's been telling me everything since the carts came in. All at once.\""),
  T("freddie", (s) => "\"And the Herrings came " + PL(RK(s)) + "!\" She says it as if she had always known. \"FACT: a school of herring turns as one fish. Nobody's in charge. Who was in charge of you?\""),
  { choice: [
    { text: "\"Did you swim round the island?\"", steps: [
      ME("\"Did you swim round the island?\""),
      T("freddie", "\"NOT YET.\" She flops onto her back. \"I asked the mayor. He said yes before he understood the question. Then Mama Odalys said not in the dark and not on an empty plate. So: tomorrow, before breakfast.\""),
    ] },
    { text: "\"Victoria had the sheet. Ashton had the charm.\"", steps: [
      ME("\"Nobody, really. Victoria had the sheet. Ashton had the charm.\""),
      T("freddie", "\"That's a school! That's exactly a school!\" She points at you with a goggle strap. \"Nobody's in charge, and everybody knows when to turn. You're an octopus who's been hanging around with fish.\""),
    ] }
  ] }
]);
})(defineWorld, defineScene);
</script>
