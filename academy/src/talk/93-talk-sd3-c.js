<script>/* 93-talk-sd3-c.js */
// TAGES-DIALOGE TAG 3 (Mittwoch, erster Schultag), FREIE STUNDE 07:45–08:50, GRUPPE C: der Quad (Pläne: 91u-plans-d3.js; Bausteine: 93-talk-sd.js; Muster: 93-talk-sd2*.js).
// Je eine einmalige Szene sd_<figur>_3_fh für nathan, trixie, tomi, pippa, jessica, gideon, anni, noor, cas. Jede Szene: eine Erzählzeile, eine Themenwahl
// (Truth or Dare heute Abend / der erste Unterricht / der Mixer am Freitag bzw. die Rallye-Rolle), danach ein kurzer Abschluss.
// Gelesen wird nur, was Rowan bis zum Frühstück von Tag 3 sicher weiß (46e-breakfast.js bf_3, 50-orientation.js: Stundenplan „first bell at twenty to nine“, Ashdowns „Two pencils“,
// Delgados Praktikum): Fionas schwarz geränderte Karten kennt jeder vom Frühstückstisch; wer im Kreis ist (tod_night: Pippa, Jessica), hat seine Karte eben erst, nach dem Frühstück, von Hand bekommen, die anderen
// zählen, lästern oder sind erleichtert. Ob Rowans Einladung schon da ist, ist offen: die Szenen sagen nur „black envelopes“. Nichts vom Abend selbst.
// Der erste Unterricht (umb_rollcall, 56-arc1-closed.js) wird nur erwartet, nie vorweggenommen: kein Wort über den Aufruf, Heftführung oder Ashdowns Register außer „Namen werden aufgerufen“.
// Abgestimmt untereinander: Tomi verkauft heute Bleistifte (Nathan hat vier, drei davon von ihm: „bulk price, which is the price“); Trixie hat den Gangplatz erbeten und bringt den Käfer
// im Marmeladenglas mit (so steht es später in der Stunde); Cas ist alphabetisch der Erste auf jeder Liste (Abernathy; im Aufruf spricht er mit der Sendestimme); Anni nennt Georgie „Miss Santa“.
// Rowans Platz in der Rallye bleibt offen: nur Cas liest ihn (SD.RANK mit Rückfall „somewhere in the middle“).
(function (world, scene) {
const SD = STORY.sd, T = SD.say, ME = SD.me;
const N = (text) => ({ text });
const ORD = (n) => ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"][n] || (n + "th");
const FIN = (s) => { const n = SD.RANK(s) || 0; return n ? "in " + ORD(n) + " place" : "somewhere in the middle"; };

// ═══════════ Nathan: wartet auf 08:55 ═══════════
SD.scene("nathan", 3, "fh", [
  N("Nathan is planted at the foot of the fountain steps with a pencil behind each ear and a third in his fist, watching the path from the Commons like a boy who has been told the ferry is coming and does not believe it will be on time."),
  T("nathan", "\"ROWAN! You're not supposed to be here yet! I'm FETCHING you at five to nine, it's on my hand!\" He turns the palm out: FETCH ROWAN 8:55, in blue ink, over an older smear that says BUY PENCIL."),
  T("nathan", "\"So until then you're a free agent and I'm a lamppost! I'm very tall and I don't blink! Ask me anything, I can't go anywhere, I'm a post!\""),
  { choice: [
    { text: "\"Nervous about Lore and History?\"", steps: [
      ME("\"Nervous about Lore and History?\""),
      T("nathan", "\"Two PENCILS! She said TWO! I've got FOUR, one at breakfast and three more off Tomi, and when I asked what the bulk price was he said 'the price'!\" He rattles them. \"If it's a test, I'm passing it twice.\""),
      T("nathan", "\"AND I've got a question ready! For the end, when they go 'any questions'! It took me all NIGHT!\" He lowers his voice to what he believes is a whisper. \"I'm not telling you what it is. If somebody takes it, I've only got the backup, and the backup's about lunch.\""),
    ] },
    { text: "\"What do you make of Fiona's black envelopes?\"", steps: [
      ME("\"What do you make of Fiona's black envelopes?\""),
      T("nathan", "\"TWELVE!\" The pencil in his fist points at the sky. \"In the stack! I counted when she wasn't looking and again when she was! And I'm not one of them, I checked the pile AND my pockets!\""),
      T("nathan", "\"It's fine.\" Quieter, and his eyes go to the fountain. \"I'm terrible at secrets. Everybody knows. It's why nobody asks me for one.\" Then, at full volume: \"IF YOU GET ONE I WANT A REPORT! NOT THE SECRET PARTS! I'LL ASK FOR THOSE ANYWAY!\""),
    ] },
    { text: "\"What's on for Friday?\"", steps: [
      ME("\"What's on for Friday?\""),
      T("nathan", "\"The MIXER! At the fire! Mama's lighting it herself and Rafa's cooking for the ENTIRE island and there's DANCING and nobody's said who STARTS!\" He considers his own feet. \"I can't dance. Nobody's told them yet.\""),
      T("nathan", "\"Everybody's going to ask somebody. I'm going to ask the whole row. Hedda says that's not asking, that's a census.\""),
    ] }
  ] },
  T("nathan", "\"Five to nine! I'm HERE! You're THERE! At five to nine, you're HERE too!\" He taps the palm. \"It's on my hand. It can't go wrong. It's on my HAND.\"")
]);

// ═══════════ Trixie: Flyer an den Laternenpfählen ═══════════
SD.scene("trixie", 3, "fh", [
  N("Trixie is working her way along the lamp posts with a roll of tape in her teeth and a stack of flyers under one arm, pinning one up at each post, stepping back, and moving it two inches to the left."),
  T("trixie", "\"Rowan!\" The tape drops, and she catches it without looking. \"Hello! Can you hold this corner? There. CLUB FAIR, half past two, right here, all afternoon! That's fourteen posts, and every one of them said yes.\""),
  T("trixie", "\"I asked for the stack first, so I got it. I was up at six. The gulls were up at five, they're showing off.\" She adds a very small pencil bee to the corner of the flyer in your hand. \"Seven legs. Nobody's noticed yet.\""),
  { choice: [
    { text: "\"Did you get one of Fiona's black envelopes?\"", steps: [
      ME("\"Did you get one of Fiona's black envelopes?\""),
      T("trixie", "\"No!\" Cheerful, and then a notch more careful. \"I'm a bit disappointed, to be honest. That's allowed. I'll have it for a minute, here, by this post.\" She does, visibly, for about as long as it takes to say it. \"There. Done. Now I can be glad for whoever's going.\""),
      T("trixie", "\"Take a sweater if you're going. It gets cold at the fire once it's properly dark, and nobody ever thinks of it till they're shivering.\""),
    ] },
    { text: "\"Nervous about the first lesson?\"", steps: [
      ME("\"Nervous about the first lesson?\""),
      T("trixie", "\"A bit, about the sitting! Not the learning, I like a story that has an end.\" She tests the tape against her wrist. \"A whole hour and a half on one chair, Rowan. I've asked for the aisle. If I start to fidget I can stretch a leg into it, ever so quietly.\""),
      T("trixie", "\"I'm taking two pencils, like she said, and one very small beetle in a jam jar, with a leaf and air holes. He's good in lectures. He doesn't ask questions.\" A pause. \"Yet.\""),
    ] },
    { text: "\"What happens Friday?\"", steps: [
      ME("\"What happens Friday?\""),
      T("trixie", "\"The fire! Moths, Rowan. MOTHS. A big fire with everybody standing round it, faces up. It's the best thing that could ever happen to a moth.\""),
      T("trixie", "\"And somebody will probably ask me to dance, and I'll say yes, and then I'll talk about moths. I'm sorry in advance. I'm only telling you so you can warn them.\""),
    ] }
  ] },
  T("trixie", "\"Right, the next post is waiting. They get lonely.\" A pale gull has landed on the rail beside her stack. \"Hello, you. No. That's not for you.\"")
]);

// ═══════════ Tomi: die Zeilen des Tages ═══════════
SD.scene("tomi", 3, "fh", [
  N("Tomi works the Quad end to end with the ledger open on one forearm and a pencil behind his ear, stopping every fourth step to ask somebody something and writing the answer down without looking at the page."),
  T("tomi", "\"Wildcard.\" He doesn't look up; the pencil keeps moving. \"Page one of day three. Margins still clean. Do me a favor and don't be the first stain.\""),
  T("tomi", "\"Opening line: pudding at the Mess. I had it at evens yesterday. Rafa says 'something with fruit', and nobody in history has meant pudding by that, so it's gone to nine to one against. I love it when a kitchen leaks.\""),
  { choice: [
    { text: "\"Is there a line on Fiona's envelopes?\"", steps: [
      ME("\"Is there a line on Fiona's envelopes?\""),
      T("tomi", "\"No.\" The patter stops dead, flat and quick. \"I know how many went out, and whose doors. That isn't inventory, that's standing in the right place. What gets said at that fire, nobody prices. Not while I've got a pencil.\""),
      T("tomi", "\"Go or don't, Wildcard. Both are free.\" The pencil taps once. \"It's the only free thing I'll say all week, so don't tell Nathan.\""),
    ] },
    { text: "\"Ready for the first class?\"", steps: [
      ME("\"Ready for the first class?\""),
      T("tomi", "\"Lore and History takes two pencils. Ashdown said so in front of the whole first year. I had a box in my bag by supper.\" He turns the pencil like a cigar. \"Sold out by breakfast. Nathan took three at the bulk price, which is also the price.\""),
      T("tomi", "\"Table Practicum is a different problem. I'm retired, so I've borrowed a deck. Fresh sleeves on the way in, fresh sleeves on the way back. The owner will think it's a gift.\""),
    ] },
    { text: "\"What's the line on Friday?\"", steps: [
      ME("\"What's the line on Friday?\""),
      T("tomi", "\"Friday's the Mixer, and I'm not running a line on who asks who.\" The pencil comes down. \"Everybody wants one. It's the only market I'm too polite to open. Nathan offered me three coins to put him at evens. I told him he's at longer than that, as a friend.\""),
      T("tomi", "\"Seconds on Rafa's cooking, I can't price either. Everybody takes them. A market where everybody wins isn't a market. It's a meal.\""),
    ] }
  ] },
  T("tomi", "\"Bell's coming, Wildcard. Be early. I've got a small position on the hall being full by five to, and I'd hate for you to be the exception.\"")
]);

// ═══════════ Pippa: die ersten Bilder des Schultags ═══════════
SD.scene("pippa", 3, "fh", [
  N("Pippa sits on the low wall by the clock tower with the camera in her lap and one eye already shut, framing something nobody else can see: the fountain, the first sun on the gravel, and you, if you stand still."),
  T("pippa", "\"Rowan! Don't move — okay. Sorry. Got you.\" The shutter makes its small, dry click. \"That's four frames of the Quad. First day of lessons. I want the before, so there's an after to compare.\""),
  T("pippa", "\"I always shoot the first morning of anything. Nobody remembers how it looked at the start, only how they felt. And the feeling's usually wrong. You think you were brave. The frame says you were looking at your shoes.\""),
  { choice: [
    { text: "\"Did you get a black envelope?\"", steps: [
      ME("\"Did you get a black envelope?\""),
      T("pippa", "\"She brought it to the Rare Hall gate just now, by hand. Wax and everything, and my name in that long slope.\" She winds the film on a little further than she has to. \"'Candor required.' I read it four times. I'm good at watching. I'm not sure I'm any good at being the one who's watched.\""),
      T("pippa", "\"Does one bring a camera? It doesn't say don't.\" The grin arrives a little late. \"It's a practical question. The light by a fire is very kind to people. It has nothing to do with being brave.\""),
    ] },
    { text: "\"Ready for the first lesson?\"", steps: [
      ME("\"Ready for the first lesson?\""),
      T("pippa", "\"I'm looking forward to the backs of heads.\" She lifts the camera, lowers it. \"A whole hall facing one way, writing the same thing. Everybody's honest from behind. I'll ask Professor Ashdown if I can take one frame. If she says no, I'll photograph the pencils.\""),
      T("pippa", "\"Two pencils, she said. I've brought two and a spare, because I'm the person with a spare. Somebody always turns out to need one. It's usually Nathan.\""),
    ] },
    { text: "\"When do the Rally pictures come out?\"", steps: [
      ME("\"When do the Rally pictures come out?\""),
      T("pippa", "\"Next week! The darkroom's Thursdays, second-years first, and then me: two hours, and I've planned every minute.\" The camera goes against her chest, both hands. \"Nathan's teeth first. Then the board. Then the fish auction, from the back, where nobody's looking at me.\""),
      T("pippa", "\"You were in four frames, by the way. The people in the pictures always see them first. That one isn't even my rule. That's just manners.\""),
    ] }
  ] },
  T("pippa", "\"Go on, then. Be early.\" The camera comes up again. \"I'd hate to have to photograph your empty chair. It would be a very honest picture.\"")
]);

// ═══════════ Jessica: Agathe für den ersten Vortrag ═══════════
SD.scene("jessica", 3, "fh", [
  N("Jessica stands under the one tree at the edge of the Quad, parasol furled, one fingertip resting on a small black jet brooch at her collar, watching the lawn fill the way a hostess watches a room."),
  T("jessica", "\"Mr. Vance. Good morning.\" The smallest of nods. \"Agathe, today. She has sat through four funerals without once consulting a clock. I thought she was the right companion for a first lecture.\""),
  T("jessica", "\"Yesterday was Clémence, who slept. Today wants somebody who sits up.\""),
  { choice: [
    { text: "\"Did a black envelope find you?\"", steps: [
      ME("\"Did a black envelope find you?\""),
      T("jessica", "\"By hand, at the Tower door, not half an hour ago.\" Composure, perfectly applied. \"Black wax, a black border, and paper one could be buried in. Miss Blackwood keeps the only stationery on this island that I wholly approve of. I have accepted. I was rather looking forward to declining.\""),
      T("jessica", "\"It is a rare skill, Mr. Vance, to decline with good grace. Almost nobody practices it. I have practiced since I was six.\""),
    ] },
    { text: "\"What do you expect from Lore and History?\"", steps: [
      ME("\"What do you expect from Lore and History?\""),
      T("jessica", "\"A woman who reads a list as though the titles owed her money.\" The head tilts one degree. \"I took down the first title and half of the second. The rest I am holding on trust. I find it the correct way to meet a reading list.\""),
      T("jessica", "\"You may borrow my notes, Mr. Vance, if you are prepared for them to be mostly margins.\""),
    ] },
    { text: "\"And Friday? The fire?\"", steps: [
      ME("\"And Friday? The fire?\""),
      T("jessica", "\"The Commons are lighting a fire on a beach and calling it a mixer. There is to be dancing, and food from somebody with a gift for it, and I am expected to attend.\" A pause. \"I said I should consider it, which is what one says before saying yes.\""),
      T("jessica", "\"I have not decided what to wear to a thing that smells of smoke. It is not a ball. It is a bonfire with ambitions.\""),
    ] }
  ] },
  T("jessica", "\"One last thing, Mr. Vance.\" She lifts the parasol an inch, and does not open it. \"If Mr. Whisper offers you a pencil, take it. He has more than a stationer, and an expression of great need.\"")
]);

// ═══════════ Gideon: der Quad leert sich in einer bestimmten Reihenfolge ═══════════
SD.scene("gideon", 3, "fh", [
  N("Gideon stands at the foot of the clock tower, gloved hands folded behind his back, reading the ladder board the way other people read a menu they already know by heart."),
  T("gideon", "\"Mr. Vance.\" He does not turn his head. \"You are early for something. I should very much like to know what.\""),
  T("gideon", "\"I am here because the Quad empties in a particular order at five to nine. The order tells you who is afraid of a classroom. I find it more reliable than a questionnaire.\""),
  { choice: [
    { text: "\"Did you get one of Fiona's black envelopes?\"", steps: [
      ME("\"Did you get one of Fiona's black envelopes?\""),
      T("gideon", "\"I did not.\" It is said so evenly that it has no edges. \"Miss Blackwood has been delivering stationery since breakfast, and the Tower has talked of nothing else, in the most careful whispers I have ever heard. A game with a bottle is a confession with a bottle, Mr. Vance. I decline to be confessed.\""),
      N("He says her name to the clock face, and keeps his eyes there a moment longer than the clock deserves."),
      T("gideon", "\"If you are invited, there is one rule worth having. Answer the question that was asked, not the one you are afraid of.\" The left glove is tugged straight. \"It is only advice. I am told that is a kindness.\""),
    ] },
    { text: "\"Ready for Lore and History?\"", steps: [
      ME("\"Ready for Lore and History?\""),
      T("gideon", "\"I am looking forward to the register.\" Faint approval. \"I understand she calls one. It is the first honest document an institution produces: who is expected, and in what order.\""),
      T("gideon", "\"I like to hear how a person answers to his own name. Nobody has ever managed to fake it.\" The left glove is tugged straight. \"I shall listen to yours with particular interest, Mr. Vance.\""),
    ] },
    { text: "\"What about Friday's mixer?\"", steps: [
      ME("\"What about Friday's mixer?\""),
      T("gideon", "\"A fire on a beach, with music, and nobody in charge of it.\" Distaste, perfectly mannered. \"An unstructured room is a room in which everyone is on trial. If I attend, it will be for twenty minutes, by the watch, and I shall be extremely civil.\""),
      T("gideon", "\"Twenty minutes is as long as one can stand on a beach in gloves without being asked about them. You are welcome to join me, Mr. Vance, provided you are not enjoying yourself too visibly.\""),
    ] }
  ] },
  T("gideon", "\"Good morning, Mr. Vance. I find I do not mind that you were early.\" A pause, precisely measured. \"Do not tell anyone. It would damage the arrangement.\"")
]);

// ═══════════ Anni: Aufsicht auf dem Quad ═══════════
SD.scene("anni", 3, "fh", [
  N("Anni stands very straight beside a bench with her notebook shut on one finger and the red pen clipped to the cover, watching the first-years cross the Quad the way a lighthouse watches a harbor: nobody is in trouble, but it would notice."),
  T("anni", "\"Mr. Vance. Good morning.\" Her eyes drop, and come back up. \"Your collar is turned under on the left. I am not noting it. I am telling you.\""),
  ME("\"Thanks.\""),
  T("anni", "\"You are welcome. That is the whole of the correction.\" She considers the notebook. \"There are thirty-eight of us in the first year, Mr. Vance. I have learned thirty-one names. The remaining seven will be done by Friday.\""),
  { choice: [
    { text: "\"Did Fiona's black envelopes come to the Tower?\"", steps: [
      ME("\"Did Fiona's black envelopes come to the Tower?\""),
      T("anni", "\"Not to me.\" She says it to the notebook. \"I have decided to be relieved. I am also slightly insulted. I am recording both feelings in separate columns, so that neither is outvoted.\""),
      T("anni", "\"Miss Santa has had a letter instead, declining her, in ink, with reasons. I am told it was correct and kind. I should have liked to check it for errors. I do not think I would have found one.\""),
    ] },
    { text: "\"Where are you sitting in Lore and History?\"", steps: [
      ME("\"Where are you sitting in Lore and History?\""),
      T("anni", "\"Third row, left, on the aisle. It is the row from which one can see the whole room and the door.\" She nods once. \"I recommend it. I have recommended it to nine people, and one has said thank you.\""),
      T("anni", "\"I have fair-copied the timetable and pinned it to the corridor door. Corrections are welcome. I have so far received one, and it was correct, which I did not enjoy as much as I expected.\""),
    ] },
    { text: "\"Are you going to the fire on Friday?\"", steps: [
      ME("\"Are you going to the fire on Friday?\""),
      T("anni", "\"The notice says 'a dance with a different name'. I have asked what the different name is. Nobody has told me.\" The red pen is unclipped, and clipped again. \"I shall attend, in the capacity of supervisor, at the edge of the light.\""),
      { choice: [
        { text: "\"You could just enjoy it.\"", steps: [
          ME("\"You could just enjoy it.\""),
          T("anni", "\"That is a different capacity.\" A pause, long enough to count. \"I have not applied for it. It is not forbidden.\""),
        ] },
        { text: "Nod, and let her have the edge of the light.", steps: [
          N("You nod. She nods back, a fraction later, as if confirming a receipt."),
        ] }
      ] },
    ] }
  ] },
  T("anni", "\"First bell is at twenty to nine, Mr. Vance. I shall be in the hall at a quarter to.\" The pen is clipped back to the cover with a small click. \"It is a good seat. It would be a pity to waste it.\"")
]);

// ═══════════ Noor: Stundenplan gegen Charter ═══════════
SD.scene("noor", 3, "fh", [
  N("Noor stands beside the clock tower with the Academy Charter open in one hand and her folded timetable pinned under the thumb of the other, checking one against the other with the end of a pencil."),
  T("noor", "\"Rowan.\" She does not look up. \"The timetable puts this afternoon in 'the Trial Domes'. The Charter says 'the Domes'. It is not a contradiction. It is a lack of precision, which is worse, because nobody can be blamed for it.\""),
  T("noor", "\"I have written to the office. It is a courteous note. It asks which wording is intended, and encloses a stamp, in case the office has none.\""),
  { choice: [
    { text: "\"Did a black envelope reach you?\"", steps: [
      ME("\"Did a black envelope reach you?\""),
      T("noor", "\"No. That is not a slight. It is a roster.\" The pencil makes one small tick. \"I have heard the wording from two people who agree on it, which is rare. 'Candor required. Refusals honored.' One clause is a law and the other is a courtesy. I should like to know which one she intends to enforce.\""),
      T("noor", "\"If you are asked, the second is the stronger. A refusal can be honored. Candor can only be hoped for.\" A small exhale. \"That is not advice. It is only true.\""),
    ] },
    { text: "\"Ready for Lore and History?\"", steps: [
      ME("\"Ready for Lore and History?\""),
      T("noor", "\"I am ready for the reading list. I took it down at Orientation, and missed three titles.\" The pencil stills. \"Three is not a standard. I intend to find them.\""),
      T("noor", "\"Professor Ashdown said two pencils. I have brought two, and a third, for whoever has brought one. It is not charity. It is redundancy.\""),
    ] },
    { text: "\"What about the fire on Friday?\"", steps: [
      ME("\"What about the fire on Friday?\""),
      T("noor", "\"I have read the Charter's clause on assembly. A fire on a beach, with music and food, is a permitted assembly, provided the fire is attended. Mama Odalys will attend it. I find that reassuring.\" A pause. \"There is no clause on dancing. I checked. I find that unsettling.\""),
      T("noor", "\"I shall attend and be present. That is not the same as a promise to dance, and I should like it recorded that I said so.\""),
    ] }
  ] },
  T("noor", "\"Good morning, Rowan.\" She closes the Charter on the pencil. \"I shall be at the hall by ten to nine. I have not been late to anything this year, and it is only the third day.\"")
]);

// ═══════════ Cas: der Morgen auf Sendung ═══════════
SD.scene("cas", 3, "fh", [
  N("Cas sits on the rim of the fountain with the pocket recorder an inch from his mouth and his eyes on the Quad, giving the whole place a quiet play-by-play of its own first morning."),
  T("cas", "\"…and the Quad fills from the south, folks, a steady stream of red jackets, one pair of slippers, and a very determined pigeon holding the fountain's left flank.\" He lowers the recorder. \"Off air: Hello, Rowan. Sorry. Warming up. First day of lessons. I like to call the morning before it calls me.\""),
  T("cas", (s) => "\"Off air: I added yesterday's finish to the end of the tape this morning. The Wildcard's team, across the line " + FIN(s) + ", with applause. I put applause on everybody's. It's a tape. It can afford it.\""),
  { choice: [
    { text: "\"What's the word on Fiona's black envelopes?\"", steps: [
      ME("\"What's the word on Fiona's black envelopes?\""),
      T("cas", "\"On air: a black-edged envelope is going door to door, and every door it reaches closes a little faster than it opened.\" The hand comes down onto his knee. \"Off air: I'm not on the list. That's fine. I don't think it's a game anybody should describe. If it's good, it's quiet. You'd wreck it by calling it.\""),
      T("cas", "\"Off air: I'd want to, though. That's the trouble. If you go, I'll be on the Rare steps with the recorder off. Properly off. I'll find out what that's like.\""),
    ] },
    { text: "\"Ready for the first lesson?\"", steps: [
      ME("\"Ready for the first lesson?\""),
      T("cas", "\"Off air: I'm first on the list. Abernathy. An A, top of the first page. It's the one place the alphabet puts me ahead of everybody, and I've decided to be pleased about it.\""),
      T("cas", "\"Off air: I have a plan for it. The voice, one short word, and out. The voice is more reliable at nine in the morning than I am.\""),
    ] },
    { text: "\"What about Friday's fire?\"", steps: [
      ME("\"What about Friday's fire?\""),
      T("cas", "\"On air: Friday, the fire. Bulbs in the palms, smoke off the pit, and a kitchen that has promised me a new verb for the skewers.\" The recorder dips. \"Off air: Rafa did. I haven't had a new verb since the ferry.\""),
      T("cas", "\"Off air: M-Mama lights it herself. I'd like to be near that. It's the first thing on the island I'm sure I can't describe, and I want to hear it anyway.\""),
    ] }
  ] },
  T("cas", "\"On air: the bell is coming, and the Quad knows it.\" The recorder comes up halfway, and stops. \"Off air: Go early, Rowan. I will. First on the list. It's practically a duty.\"")
]);
})(defineWorld, defineScene);
</script>
