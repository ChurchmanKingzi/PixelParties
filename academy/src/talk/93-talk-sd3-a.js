<script>/* 93-talk-sd3-a.js */
// TAGES-DIALOGE TAG 3 (Mittwoch, erster Schultag), FREIE STUNDE 07:45–08:50, GRUPPE A (Pläne: 91u-plans-d3.js; Bausteine: 93-talk-sd.js; Muster: 93-talk-sd2-a.js).
// Figuren und Orte: hedda (Strand am Wasser, zählt Möwen, abwesender und milder als sonst, nur vage; kein Wort über die Nacht), livvie und ed (Mamas Küche: Livvie trocknet auf
// einer Kiste am Spülstein, Ed sitzt auf der Hintertreppe mit einem Stiefel und der verbundenen Hand; die beiden Szenen stehen nebeneinander), rafa (Küche, räumt auf),
// tobias (Wäscherei, Parkin-Stück in der Manteltasche), maisie, leona und sammy (Strand der Commons, Maisie an der Werkbank, Leona auf der Bank vor Bungalow 4, Sammy im Winkel).
// Themen (je Figur zwei oder drei): Fionas schwarz geränderte Karten (Truth or Dare heute Abend; im Kreis: Hedda, Maisie, Leona, Sammy, Tobias; nicht im Kreis: Livvie, Ed, Rafa),
// der erste Unterricht (09:00 Lore & History, Ashdown ruft die Namen von Papier; 12:30 Table Practicum), der Mixer am Freitag, die Club-Fair-Flyer (nur erwähnt).
// Rowans eigene Einladung ist offen (kann schon da sein oder noch kommen): nur „the black-edged cards“, nie „deine Karte“. Fiona liefert gerade Haus für Haus aus (07:00–08:25).
// Beim Frühstück (bf_3) gingen sieben Karten offen den Tisch hinunter: Hedda, Leona, Maisie, Tobias, Inya, Freya, Sammy. Rana, Livvie, Ed, Rafa haben keine.
// Livvie zählte beim Frühstück zwölf Karten im Stapel (elf Gäste plus Rowan); das gilt nur als ihre Schätzung. Nichts über den Abend selbst, nichts über das rosa Licht der Nacht.
// Rallye-Nachlese: bewusst nicht (steht in bf_3 und sd_<id>_2_ev). Sammys neue Zeilennummer: 40 (38 steht in sd_sammy_2_ev).
(function (world, scene) {
const SD = STORY.sd, T = SD.say, ME = SD.me;
const N = (text) => ({ text });

// ═══════════ Strand am Wasser: Hedda ═══════════

SD.scene("hedda", 3, "fh", [
  N("Hedda stands ankle-deep at the edge of the tide with the ledger shut under one arm and the pencil behind her ear, not writing. Along the breakwater the gulls sit in a tidy row. She is looking past them, at nothing in particular."),
  T("hedda", "\"Vance.\" She turns as if from a long way off. \"Thirty-one. Thirty-four. I had it a second ago.\" She looks at the closed ledger, then at the gulls, and doesn't open it. \"They'll keep. They've kept for years.\""),
  { choice: [
    { text: "\"Did one of Fiona's cards find you?\"", steps: [
      ME("\"Did one of Fiona's cards find you?\""),
      T("hedda", "\"Down the table, between the toast and the jam. You saw it land.\" She slides it out from inside the ledger cover: thick card, black edge, already a little bent, as if it had been held a good deal. \"'Bring something to sit on.' I'm bringing the ledger.\""),
      T("hedda", "\"I'm going.\" Mild, almost surprised at it. \"Somebody should count the questions. I haven't checked the rules yet, and I should.\" She puts the card away, and does not check anything."),
    ] },
    { text: "\"Ashdown at nine. Ready?\"", steps: [
      ME("\"Ashdown at nine. Ready?\""),
      T("hedda", "\"I wrote three questions for her last night.\" She frowns at the sand. \"They were good. I read them again this morning and I couldn't remember what they were for.\" A small, baffled breath. \"It'll come back. It always comes back.\""),
    ] },
    { text: "\"And Friday? The grill?\"", steps: [
      ME("\"And Friday? The grill?\""),
      T("hedda", "\"The clean grill.\" Her head lifts, then settles. \"Corn, peppers, zucchini. Three hours of guarding it, I'd drafted.\" She says it like a sign she is reading off a wall. \"I'll do it. Probably. Somebody ought to.\""),
    ] }
  ] },
  T("hedda", "\"Go on, Vance. I'll start again.\" She has already turned back to the water, and the pencil stays where it is, behind her ear.")
]);

// ═══════════ Mamas Küche: Livvie am Spülstein, Ed auf der Hintertreppe, Rafa räumt auf ═══════════

SD.scene("livvie", 3, "fh", [
  N("Livvie has claimed an upturned crate beside Mama's sink and is drying plates two to a minute, the clipboard wedged against the flour tin so she can read it without turning her head. On the sill sits a stack of fresh pencils, sorted by length."),
  T("livvie", "\"Rowan. Sorry, eleven plates.\" She waits out the eleventh. \"Notebooks are three coins at the Campus Store, pencils one each, six for four. I priced it before breakfast. Take two to the Lecture Hall. Everybody brings one, and one always snaps.\""),
  { choice: [
    { text: "\"Did Fiona's cards come by yet?\"", steps: [
      ME("\"Did Fiona's cards come by yet?\""),
      T("livvie", "\"A dozen, by the edge of the stack. I counted it from the butter dish.\" The cloth squeaks. \"Seven went down the table, and Inya had hers over the toast. Rana asked her if it was a bill. There's none for me, and I've put that down as fine.\""),
      T("livvie", "\"A fire full of strangers is a counter with no till.\" Eyes on the plate. \"I'd rather have the till.\" A small sideways look. \"That was a joke. Mostly.\""),
    ] },
    { text: "\"What's Mama saying about Friday?\"", steps: [
      ME("\"What's Mama saying about Friday?\""),
      T("livvie", "\"That Rafa is doing the whole fire. A few dozen spits, if she's right.\" A plate goes on the rack. \"There's a tin for the wood. I asked who counts the coins in it. Mama said 'the tin does'.\" The cloth stops. \"I'd still count.\""),
    ] },
    { text: "Pick up a cloth and help dry.", steps: [
      N("You take the next plate, and the one after. She shifts along the crate without a word, and for a while there is only the squeak of cloth on china."),
      T("livvie", "\"Thank you. That's worth about six coins, at my rate.\" She does not look up. \"I'll put it in the column. The one that has two lines in it now.\""),
    ] }
  ] },
  T("livvie", "\"Gong's at five to nine.\" She taps the clipboard, then nods at the back step, where Ed is still lacing one boot. \"Somebody should point him at the Lecture Hall. He'll go for the pantry roof.\"")
]);

SD.scene("ed", 3, "fh", [
  N("Ed sits on the back step of the kitchen with one boot on and the other in his lap, lacing it one-handed because of the bandage, in no hurry at all. The hat is tipped back against the morning."),
  T("ed", "\"ROWAN! Look, it held!\" He waves the bandaged hand and a corner of gauze flaps. \"Livvie does it TIGHT. Like a saddle girth. I've never been so well-wrapped in my life.\""),
  T("ed", "\"First day of class! I mean, ever, here.\" He frowns at the boot. \"It's all sitting, right? Like, ALL of it? For a whole hour?\""),
  { choice: [
    { text: "\"Did Fiona's black cards get to you?\"", steps: [
      ME("\"Did Fiona's black cards get to you?\""),
      T("ed", "\"She went right by with the parasol and a whole stack, and I waved, and she gave me the NOD.\" He considers the nod. \"The nod isn't an envelope. Tomi says it's because I can't keep a secret. I said that's slander. Then I told him what I got for my birthday, and he said 'point made'.\""),
      T("ed", "\"Leona says it's a party or a murder. I voted murder.\" Delighted, then hushed. \"Don't tell Fiona. If you get one, tell me which.\""),
    ] },
    { text: "\"Looking forward to the Lecture Hall?\"", steps: [
      ME("\"Looking forward to the Lecture Hall?\""),
      T("ed", "\"I looked in at the door yesterday.\" He lowers his voice, as if the hall might hear. \"There's a window ledge. A REAL one, wide as a fence rail. I measured it with my hand.\" The bandage demonstrates. \"For research. Don't tell Professor Ashdown.\""),
    ] },
    { text: "\"What's that sticking out of your pocket?\"", steps: [
      ME("\"What's that sticking out of your pocket?\""),
      T("ed", "\"The Club Fair!\" He unfolds a flyer, one-handed, and a good deal of it stays folded. \"Trixie pinned them on every door. TODAY, on the Quad, half past two. I've underlined 'today' four times. In case it gets nervous.\""),
    ] }
  ] },
  T("ed", "\"Right! Boot!\" He holds it up like a trophy and starts at the laces again. \"Livvie says I'm to be pointed at the Lecture Hall by five to nine. Like a cannon.\"")
]);

SD.scene("rafa", 3, "fh", [
  N("Rafa is scraping the last of the breakfast pots into the scrap bucket, one sleeve rolled to the elbow, a clean cloth over his shoulder. Behind him Mama's calendar hangs on its nail, Friday circled twice in her big capitals."),
  T("rafa", "\"Vance.\" He takes one look at you, doesn't ask whether you've eaten, and puts a cloth parcel in your hand. \"Last of the sesame rolls. Two. For after the first class. The first lecture is where people get hungry without noticing.\""),
  { choice: [
    { text: "\"Fiona's cards. Are you on her list?\"", steps: [
      ME("\"Fiona's cards. Are you on her list?\""),
      T("rafa", "\"No.\" Easy, unbothered. \"Mama says a fire that starts at ten ends late, and somebody has to be hungry at the end of it. I'll leave a pot on the back of the stove.\" He wipes his hands. \"People confess faster over a pot. Ask the onions.\""),
    ] },
    { text: "\"Friday. What's going on the fire?\"", steps: [
      ME("\"Friday. What's going on the fire?\""),
      T("rafa", "\"Ask me Thursday.\" He is smiling at the pot, not at you. \"The corn I know. The meat I know. The smoke I'm still arguing with. A few dozen spits is a lot of arguing.\" A pause, and a nod at the calendar. \"Mama says the whole island's invited. I said that's a lot of plates. She said 'then wash fast'.\""),
    ] },
    { text: "\"What's a first day like, for a cook?\"", steps: [
      ME("\"What's a first day like, for a cook?\""),
      T("rafa", "\"Like the first night in a new kitchen.\" He thinks about it. \"Everybody's polite and nobody knows where the salt is. By Friday somebody has thrown a spoon.\" The corner of his mouth moves. \"Usually me.\""),
    ] }
  ] },
  T("rafa", "\"Go on.\" He waves the cloth at the door. \"If you're hungry at eleven, you'll say so. I'll know anyway.\"")
]);

// ═══════════ Wäscherei: Tobias ═══════════

SD.scene("tobias", 3, "fh", [
  N("Tobias sits on an upturned crate in the corner of the laundry, between the mangle and a rack of damp socks, with a black-edged card on his knee. He holds it at arm's length, as if it might be a summons."),
  T("tobias", "\"Vance.\" He doesn't pick it up, doesn't push it away. \"Heavy stock, hand-lettered, wax on the flap. Forty, if it was blank.\" A beat. \"It ain't blank. 'The darkest secrets of everyone on this island.'\""),
  T("tobias", "\"Truth or dare's just a list with a bonfire round it, yeah?\" Level. \"You tell it, they hear it, nobody forgets.\""),
  { choice: [
    { text: "\"Are you going?\"", steps: [
      ME("\"Are you going?\""),
      T("tobias", "\"Says you can say no.\" He taps the line with one finger. \"Ain't never seen that on a form. Forms say 'must'. This says 'may'.\" A pause. \"Dead odd, that. I'll go and see who's lying.\""),
    ] },
    { text: "\"First proper day of classes.\"", steps: [
      ME("\"First proper day of classes.\""),
      T("tobias", "\"Sit in a room while some professor reads names off a list, ain't it.\" Flat. \"I was never one for lists. Never liked who was holding them.\" A shrug. \"Thirty-eight names, one pen. Somebody'll nick it by Friday.\""),
    ] },
    { text: "\"Is that Maisie's parkin?\"", steps: [
      ME("\"Is that Maisie's parkin?\""),
      T("tobias", "\"Half.\" He breaks the corner off the piece in his pocket and holds it out, without looking at you. \"She said two. She never said I'd eat 'em at once. Don't tell her I gave you any.\" A pause. \"Cheers, for not telling.\""),
    ] }
  ] },
  T("tobias", "\"Bell's five to nine, yeah?\" He puts the card away at last, inside the coat, next to the parkin. \"Go on, Vance. I'll be along.\"")
]);

// ═══════════ Strand der Commons: Maisie, Leona, Sammy ═══════════

SD.scene("maisie", 3, "fh", [
  N("Maisie sits on an upturned bucket at her bench, a door laid across two fish crates, feeding a string of tiny bulbs through her fingers one at a time against a battery. A dead one goes in a tin lid. A live one earns a mutter. There is a smear of solder on her cheek."),
  T("maisie", "\"Take the battery, love, and keep your thumb on the end.\" It lands in your palm. \"Forty-two bulbs. Thirty-nine champion, three sulking. Palm trees at the fire on Friday, one string to a tree. Mama said I could.\""),
  { choice: [
    { text: "\"Are you going to Fiona's thing tonight?\"", steps: [
      ME("\"Are you going to Fiona's thing tonight?\""),
      T("maisie", "\"I share a room with her, love. She were up past one with a nib and a candle, writing every card by hand. Never seen anyone so keen on a party.\""),
      T("maisie", "\"Course I'm going. Truth or dare, round a fire? I'll bring a torch and a bit of string. You never know what'll need doing.\""),
    ] },
    { text: "\"Nervous about the first lecture?\"", steps: [
      ME("\"Nervous about the first lecture?\""),
      T("maisie", "\"Lore and history? Me? I fix things, love.\" She turns a bulb against the light. \"It's Table Practicum at half twelve I'm after. Real holo tables, in a proper room. I've told them I won't open one.\" A beat. \"I'll look at the screws, mind.\""),
    ] },
    { text: "\"Why only the palms?\"", steps: [
      ME("\"Why only the palms?\""),
      T("maisie", "\"Because that's where Mama said.\" She gives the nearest bulb a look. \"'Palms, not the pit.' She doesn't trust me near the pit.\" A grin. \"Fair. I did ask if I could rig the fire for sound.\""),
    ] }
  ] },
  T("maisie", "\"Off you go, then, love. Mind the cable.\" She shuts one eye at the next bulb. \"It's live. Well. It's lively.\"")
]);

SD.scene("leona", 3, "fh", [
  N("Leona sits on the bench in front of bungalow four with a paperback open on one knee and the other knee crossed over it, as if guarding it. Her steel watch lies on the plank beside her, five minutes fast. A black-edged card marks her place in the book."),
  T("leona", "\"Rowan.\" She lifts the card out of the book, reads the back of it as if it were new, and slides it in again. \"It lists a time, a place, the rules and a dress code. It does not list a murder. That is either honesty or a very good plan.\""),
  { choice: [
    { text: "\"Are you going?\"", steps: [
      ME("\"Are you going?\""),
      T("leona", "\"Yes.\" Mild. \"A circle of strangers round a fire is the nearest thing I've seen to a drawing-room scene. Everybody has a motive, and nobody has an alibi.\" A pause. \"I expect to be bored. I would like to be wrong.\""),
    ] },
    { text: "\"Nervous about the first lecture?\"", steps: [
      ME("\"Nervous about the first lecture?\""),
      T("leona", "\"No.\" Mild. \"Professor Ashdown calls the roll from paper, I'm told. A roll call is Rule one in practice. Everyone is mentioned early, so nobody can claim afterward that they weren't there.\" A pause. \"I'll listen to how she says the odd names.\""),
    ] },
    { text: "\"And the mixer on Friday?\"", steps: [
      ME("\"And the mixer on Friday?\""),
      T("leona", "\"I will stand near the food.\" Flat. \"Fire on one side, the dancing on the other, the food between. It is the only spot with a view of every exit.\" She turns a page. \"I did not choose it for that. It is where the food is.\""),
    ] }
  ] },
  T("leona", "\"The bell is at five to nine.\" She straps the watch on, still five minutes ahead of the island. \"I shall be in my seat before it rings. Being early is only a way of being on time for other people.\"")
]);

SD.scene("sammy", 3, "fh", [
  N("Sammy stands in the narrow shade at the end of the row, the long coat buttoned to the throat, the numbered notebook open in one hand and a pencil in the other. He is not writing. He is counting something on the roof of bungalow six, under his breath."),
  T("sammy", "\"Rowan Vance.\" Low, slow, from under the fringe. Then, ordinary: \"Sorry. I can't stop. Two hundred and six tiles. It was two hundred and five yesterday. I think one of us is wrong.\""),
  { choice: [
    { text: "\"Did one of the black cards find you?\"", steps: [
      ME("\"Did one of the black cards find you?\""),
      T("sammy", "\"It found me.\" Low, to the roof. Ordinary: \"Last one down the table, and she bowed to me. I have a bow. I've practiced it. I said 'thank you' to the marmalade.\""),
      T("sammy", "\"I've been preparing since breakfast. Three dark phrases, four pauses and one cheerful backup.\" Low, grave: \"The backup is classified.\" Ordinary: \"It's for if somebody says 'sweet'.\""),
    ] },
    { text: "\"Looking forward to class?\"", steps: [
      ME("\"Looking forward to class?\""),
      T("sammy", "\"The Lecture Hall.\" Low. Then ordinary: \"I have a seat. Third row from the back, on the aisle, a clear line to the door and the whole room.\" Low: \"Everyone enters. Everyone is seen.\" Ordinary: \"That was meant to be a line, and it's just a seat, isn't it. Sorry.\""),
    ] },
    { text: "\"What about the mixer on Friday?\"", steps: [
      ME("\"What about the mixer on Friday?\""),
      T("sammy", "\"There's a fire.\" Low, thoughtful. Ordinary: \"I asked Mama about the fire code. She said 'it is a fire, mijo,' and gave me a ladle.\" He holds up two fingers, as if the ladle were a medal. \"I think I'm on the ladle. Nobody said what that means.\""),
    ] }
  ] },
  T("sammy", "\"Forty.\" Low, to the horizon: \"'A bell rings for those already late.'\" Ordinary: \"That one's for the bell. It's practically a public service announcement. I'll rework it.\"")
]);
})(defineWorld, defineScene);
</script>
