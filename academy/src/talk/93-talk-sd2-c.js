<script>/* 93-talk-sd2-c.js */
// TAGES-DIALOGE TAG 2, ABEND NACH DER RALLYE, GRUPPE C (Strand der Commons; Pläne: 91u-plans-d2.js; Bausteine: 93-talk-sd.js; Pilot: 93-talk-sd2.js).
// Je eine einmalige Szene sd_<figur>_2_ev für victoria, ashton, maisie, junho, branden, trixie, cas, tomi, anni. Rowans eigener Platz ist variabel:
// Plätze nur über SD.rank(figur, s) (Platz des Teams der Figur, 1–12), SD.RANK(s) (Rowans Team) und die Fassungen unten. Feste Rallye-Fakten (Code, 97-rally.js):
// Lobsters (Maisie, Dmitri, Junho): drei Fehlversuche; Sprats (Branden, Trixie, Cas): drei Fehlversuche; Gulls (Inya, Eberhart, Anni): zwei Fehlversuche, Anni las eine Klausel falsch.
// Querverweise: Trixies Käfer (seit der ersten Station in der Tasche) kennen Cas und Trixie; Brandens Zeilen-Messen mit der Hand kennen Branden und Cas.
(function (world, scene) {
const SD = STORY.sd, T = SD.say, ME = SD.me;
const ORD = (n) => ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"][n] || (n + "th");
const R = (id, s) => SD.rank(id, s) || 6;               // Platz des Teams der Figur (Rückfall: Mitte)
const P = (id, s) => ORD(R(id, s));                     // ... als Ordnungszahl
const RW = (s) => SD.RANK(s) || 6;                      // Rowans Platz
const Cap = (t) => t.replace(/^./, (c) => c.toUpperCase());
const N = (text, o) => Object.assign({ text }, o || {});

// ═══════════ Victoria: nüchterne Nachbesprechung auf dem Felsen ═══════════
SD.scene("victoria", 2, "ev", [
  N("Victoria sits very upright on a flat rock above the tideline, parasol shut across her knees, the team sheet spread over it. She is touching a tiny wet brush to the fifth painted circle."),
  T("victoria", "\"Rowan. Please stay on that side; the paint is not dry. I am holding a debrief. Until a moment ago, attendance was one.\" A pause. \"I did not intend that as a joke. I shall keep it anyway.\""),
  T("victoria", (s) => "\"We finished " + P("victoria", s) + " of twelve. I have written it in the corner of the sheet, at the same size as the marbles.\"" + (R("victoria", s) <= 3 ? " She looks at it. \"I wrote it twice, very carefully, to be sure that it would stay.\"" : " She looks at it. \"It is not the order I would have chosen. It is the order that happened, and I wrote it that way.\"")),
  { choice: [
    { text: "\"Which part went best?\"", steps: [
      ME("\"Which part went best?\""),
      T("victoria", "\"The auction. A man held up a fish and nine people wanted it, and every one of them was polite about wanting it. I had not known that was possible.\""),
    ] },
    { text: "\"That was a great game against Sunny.\"", steps: [
      ME("\"That was a great game against Sunny.\""),
      T("victoria", "\"Thank you. She told me that it was slow, and she laughed. I had prepared for her to be angry.\" The brush dips. \"I shall prepare for less, next time.\""),
    ] },
    { text: "\"Would you do it again?\"", steps: [
      ME("\"Would you do it again?\""),
      T("victoria", "\"Yes. I wrote that down before I wrote the place, so that the place could not change it.\""),
    ] },
  ] },
  T("victoria", "\"That concludes the debrief. Mr. Beaumont-Lyle is writing a letter a little way along the beach. Please do not ask how long it is. I shall paint until the light goes.\"")
]);

// ═══════════ Ashton: Brief an Clemmie auf dem Treibholz ═══════════
SD.scene("ashton", 2, "ev", [
  N("Ashton sits on a driftwood log with a sheet of cream paper clipped to a hardback atlas, writing in a large, looping hand. There is dried mud on both cuffs, and he has given up pretending there is not."),
  T("ashton", "\"Vance. Don't read over my shoulder. It's a draft, and the critic is merciless.\" He does not look up. \"Clemmie marks them out of ten. The best I've had is a nine, and I have been chasing it ever since.\""),
  ME("\"How long is it?\""),
  T("ashton", (s) => "\"Page one is the lobster pot, which was dignified.\" " + (RW(s) === 1
    ? "He taps the nib. \"Page two is the part where we won, and I'm told I must describe that modestly. I've used 'unavoidably' three times.\""
    : RW(s) <= 3
      ? "He taps the nib. \"Page two is the podium. I've explained that it was the first podium in the family with no horse on it. She'll want a diagram.\""
      : "He taps the nib. \"Page two is where we finished " + P("ashton", s) + " of twelve, which I'm calling character-building. She'll give it a six for honesty.\"")),
  { choice: [
    { text: "\"What will she give it?\"", steps: [
      ME("\"What will she give it?\""),
      T("ashton", "\"A seven, if I leave out the mud. An eight, if I put it in. She likes mud. It's the one subject on which she and I have never needed a mediator.\""),
    ] },
    { text: "\"Put the Gauntlet in.\"", steps: [
      ME("\"Put the Gauntlet in.\""),
      T("ashton", "\"Page three. Georgie held her hand on turn four, Vance. Nobody holds on turn four unless she's read the replays. I'd like to know whose.\" He looks up, a little pink. \"Don't tell Clemmie I said I enjoyed losing.\""),
    ] },
    { text: "\"Tell her the Herrings were all right.\"", steps: [
      ME("\"Tell her the Herrings were all right.\""),
      T("ashton", "\"'The Herrings were all right.' She'll be appalled. She'll quote it for a week.\" He writes it down. \"Done. Credited to a gray-collared source.\""),
    ] },
  ] },
  T("ashton", "\"Now go and loiter somewhere else, would you? I have two pages to go and a pen with perhaps six lines left in it.\"")
]);

// ═══════════ Maisie: Planke auf zwei Kisten, fünf Lavaglas-Murmeln ═══════════
SD.scene("maisie", 2, "ev", [
  N("Maisie has laid a plank across two fish crates at the top of the beach and is rolling a screwdriver shaft along it, nudging five glass marbles into a line. Her sleeves are up. There is a black smear on her forehead."),
  T("maisie", "\"Hold that a sec, love.\" She puts a hand lamp in yours without looking. \"Not that end, that's the hot bit. Ta.\""),
  T("maisie", "\"Five lava-glass marbles and not one of 'em out of true. Whoever made these knew what they were about. Pretty things, mind. I'd not trust one with a sum.\""),
  { choice: [
    { text: "\"How did the Lobsters do?\"", steps: [
      ME("\"How did the Lobsters do?\""),
      T("maisie", (s) => R("maisie", s) <= 6
        ? "\"We came " + P("maisie", s) + ", love. Top half! Three duff goes at stations, fifteen minutes apiece, and still top half. Me dad'll want that on a postcard.\""
        : "\"We came " + P("maisie", s) + ", love. Three duff goes at stations, fifteen minutes apiece, that's what did us. We got all five marbles home, though, and I'll take that.\""),
    ] },
    { text: "\"Did you fix anything today?\"", steps: [
      ME("\"Did you fix anything today?\""),
      T("maisie", "\"A crank, at one of the stations. Great naked flywheel on it and no guard. I stood in front of it till a man put one up. Bit of wire and tin. Not pretty.\" A beat. \"Champion, though.\""),
    ] },
    { text: "\"You've got something on your forehead.\"", steps: [
      ME("\"You've got something on your forehead.\""),
      T("maisie", "\"Have I? Ta.\" She wipes it and moves the smear to her ear. \"Solder. It's always solder. I'll have it out of me hair by Friday.\""),
    ] },
  ] },
  T("maisie", "\"Right, you can set that lamp down, love. Tonight it's marbles. Tomorrow I've got a table that's been sulking since Monday, and it won't mend itself.\"")
]);

// ═══════════ Junho: der Bericht der Lobsters ═══════════
SD.scene("junho", 2, "ev", [
  N("Junho sits cross-legged on the sand a few yards from Maisie's plank, tablet propped on one knee, stylus moving in short, exact strokes. When your shadow reaches the screen he closes the cover halfway, thinks, and opens it again."),
  T("junho", "\"Rowan. These are the patch notes for the Town Rally, version one point one.\" A pause. \"No version one point one is planned. I would like it to be ready.\""),
  T("junho", "\"The scoring stays as it is. Walking costs nothing, talking costs nothing, and only a failed attempt costs. Nobody is punished for being slow, only for being wrong. I looked for a fault for an hour. I was glad not to find one.\""),
  T("junho", "\"Our three failed attempts are listed under 'known issues'. Maisie asked whether she could be one. I said she is a feature.\" It costs him nothing to say; he is reading it off the screen."),
  { choice: [
    { text: "\"Which attempt was yours?\"", steps: [
      ME("\"Which of the three was yours?\""),
      T("junho", "\"The third. A riddle with two valid readings. I chose the wrong one and defended it for four minutes.\" His ears go careful and even. \"Patch one: take the second reading first.\""),
    ] },
    { text: "\"Can I read it?\"", steps: [
      ME("\"Can I read it?\""),
      T("junho", "\"Not yet. Patch notes only ever list what was broken, so I have added a section called 'Things That Went Well'. It is two lines long. I would like it to be three before anyone reads it.\""),
    ] },
    { text: "\"Maisie says you counted everything.\"", steps: [
      ME("\"Maisie says you counted everything.\""),
      T("junho", "\"Walking was free, so I counted it anyway, for myself. Two thousand one hundred and six steps between the first station and the second. It is the only line on the page with no failures.\""),
    ] },
  ] },
  T("junho", "\"Thank you for stopping. I would like to finish this before the porch lamp goes on. It changes the reading.\"")
]);

// ═══════════ Branden: die Tafel im nassen Sand ═══════════
SD.scene("branden", 2, "ev", [
  N((s) => "Branden is crouched at the waterline, scratching a grid into the wet sand with a stick: twelve rows, tally marks down one side. The Sprats are on row " + R("branden", s) + ". A long arrow runs from there up to the Crabs near the top."),
  T("branden", "\"Don't step on the Sprats! That's US! It's a board! It's better than Tomi's, because it's got ARROWS!\""),
  T("branden", (s) => "\"Petra's register says three failed attempts. I say three practices. Practice doesn't count.\" He jabs the stick at the sand. \"The Crabs are " + Math.max(1, R("branden", s) - R("georgie", s)) + " rows up. I measured it with my hand.\" Much smaller: \"Don't write that down.\""),
  T("branden", "\"ANYWAY! Did you SEE the marbles?! Glass! From a VOLCANO!\""),
  { choice: [
    { text: "\"Three practices is a lot of practice.\"", hint: "Dry", steps: [
      ME("\"Three practices is a lot of practice.\""),
      T("branden", "\"It's the RIGHT amount! You can't be good at a thing till you've been bad at it three times. Somebody smart said that. Not me. I'm borrowing it. A borrowed rule is MINE now.\""),
    ] },
    { text: "\"Which volcano is it from?\"", steps: [
      ME("\"Which volcano is it from?\""),
      T("branden", "\"It's crater glass! From the crater! A volcano that gave up, and the glass kept going! I respect that more than anything.\""),
    ] },
    { text: "\"Draw the Herrings in.\"", steps: [
      ME("\"Draw the Herrings in.\""),
      T("branden", (s) => "\"You're row " + RW(s) + "! The ancient one gets a LINE!\" He scratches it in with a tiny " + (RW(s) === 1 ? "crown" : "flag") + " on the end. \"Don't stand on it.\""),
    ] },
  ] },
  T("branden", "\"And Thandi says Rally day doesn't COUNT for bedtime, so I've got till ten, same as Georgie!\" He is already pacing off the sand. \"I'm measuring the whole beach. Don't help. Helping ruins the number.\"")
]);

// ═══════════ Trixie: ein Käfer in der Tasche ═══════════
SD.scene("trixie", 2, "ev", [
  N("Trixie comes along the tide line at a slow, careful walk, one hand cupped in front of her as if she were carrying soup. When she sees you she does not speed up. She just changes direction."),
  T("trixie", "\"Rowan! Hello! Shh, don't — \" She opens her fingers a crack. \"A beetle. He climbed into my pocket at the very first station, and I didn't find him until the ride home. He's been ever so good about it.\""),
  T("trixie", "\"He came round the whole Rally with us, so he's a Sprat now. Cas narrated the whole route under his breath, even the queues, and honestly I think the beetle liked it.\""),
  T("trixie", "\"Are you all right, though? Properly? That square was ever so loud.\""),
  { choice: [
    { text: "\"Loud, but good.\"", steps: [
      ME("\"Loud, but good.\""),
      T("trixie", "\"Loud-but-good. I like that one. It's how a hive sounds on a warm day. You can stand right next to it.\""),
    ] },
    { text: "\"Honestly? A bit wrung out.\"", hint: "Honest", steps: [
      ME("\"Honestly? A bit wrung out.\""),
      T("trixie", "\"Thank you for saying it properly. Most people say fine. Sit a second, slowly, so he doesn't wobble. We can just be quiet for a bit.\""),
    ] },
    { text: "\"What's the beetle's name?\"", steps: [
      ME("\"What's the beetle's name?\""),
      T("trixie", "\"He hasn't said yet. I'm waiting. It's rude to hurry a name.\""),
    ] },
  ] },
  T("trixie", "\"Back round the palms, I think. The moths are about to come out.\" She nods at something small and pale over your shoulder. \"Hello, you.\"")
]);

// ═══════════ Cas: die Sendung für das Meer ═══════════
SD.scene("cas", 2, "ev", [
  N("Cas stands knee-deep in the shallows with his shoes in one hand and a pocket recorder in the other, giving the sea a play-by-play of the afternoon. He sees you and does not stop."),
  T("cas", "\"...and the Sprats come home to a polite round of applause, one heckling gull, and the sound of Tomi's pencil, folks, which is very much the sound of a man doing arithmetic.\""),
  T("cas", "He lowers the recorder. \"Off air: Hello, Rowan. Sorry. I was telling the sea. It's a good listener. It doesn't interrupt.\""),
  T("cas", "\"Off air: I've got the whole Rally on here. Branden has measured the gap to the top with his hand, and Trixie has a beetle in her pocket. We came home with more than we set out with, is how I'm putting it.\""),
  { choice: [
    { text: "\"Can I hear the tape?\"", steps: [
      ME("\"Can I hear the tape?\""),
      T("cas", "\"Off air: It's mostly Branden. B-Branden and a gull. I'd keep it, though.\""),
    ] },
    { text: "\"Do the moon.\"", hint: "Request", steps: [
      ME("\"Do the moon.\""),
      T("cas", "The recorder comes up. \"And that's the moon over Caldera Key, folks, or the place where the moon would be if it had read the program. In the foreground, the Wildcard, looking up like a man who has been told there'd be a show.\""),
    ] },
    { text: "\"You called the whole route out loud?\"", steps: [
      ME("\"You called the whole route out loud?\""),
      T("cas", "\"Off air: Every step. Station, queue, riddle. Branden said it helped him count. Trixie said it helped the beetle. I think the beetle was being polite.\""),
    ] },
  ] },
  T("cas", "\"Off air: Good to see you. I'll hand back to the sea now. It's been very patient.\"")
]);

// ═══════════ Tomi: das Buch wird geschlossen ═══════════
SD.scene("tomi", 2, "ev", [
  N("Tomi paces a ten-step stretch of dry sand, chalk to the wrists, flipping through a ledger with a fresh tab stuck in it. He stops mid-turn when he sees you, and keeps the pencil moving anyway."),
  T("tomi", "\"Wildcard! Perfect timing. I'm closing the book.\" He snaps the ledger shut. \"Rally's done, debts paid first, as always. Nobody sleeps owing on my page.\""),
  T("tomi", (s) => RW(s) === 1
    ? "\"Eleven to one on you, and it came in. The handling fee is the only reason I'm still standing. Barely.\" He taps the pencil against his teeth. \"Don't tell the Tower I said that.\""
    : RW(s) <= 3
      ? "\"Eleven to one on you, and it didn't quite come in. A podium isn't a payout, Wildcard. It's a story, and stories don't cover the handling fee.\""
      : "\"Eleven to one on you, and it didn't come in. I'll take that as a compliment to the market. I'd have taken the other as a compliment to you.\""),
  { choice: [
    { text: "\"Who won big?\"", steps: [
      ME("\"Who won big?\""),
      T("tomi", "\"Information is inventory, Wildcard.\" The pencil taps. \"A Commons kid with a coin on the Gulls at three to one is going to bed rich. That's all you're getting. Level.\""),
    ] },
    { text: "\"Did the board come out right?\"", steps: [
      ME("\"Did the board come out right?\""),
      T("tomi", "\"Twelve lines, one smudge. Petra checked it twice against the register and never found the smudge. I did. It's mine. It goes in the third ledger as an expense.\""),
    ] },
    { text: "\"What's tomorrow's line?\"", steps: [
      ME("\"What's tomorrow's line?\""),
      T("tomi", "\"Tomorrow's a school day. Odds on pudding at lunch in the Mess: evens. Odds on Nathan being early: I don't take that one. It would be cruel to the other side.\""),
    ] },
  ] },
  T("tomi", "\"Now excuse me. There are people on this beach who think they're square with me, and I have a page that says they are. I'd like to be early to the good news.\"")
]);

// ═══════════ Anni: der Bericht in neun Absätzen ═══════════
SD.scene("anni", 2, "ev", [
  N("Anni sits bolt upright on a folded blanket with a notebook on her knees, one red pen in her hand and a second tucked behind her ear for emergencies. She is not writing, which for Anni is the same as staring out to sea."),
  T("anni", "\"Mr. Vance. Good evening.\" She closes the notebook on the pen, to keep the place. \"I am drafting the rally report. Nobody asked for it. It is nine paragraphs.\""),
  T("anni", "\"Miss Bell regards the result as a loss, and is running laps on the shore, which is the permitted way to be upset. I have checked.\""),
  T("anni", "\"One of our failed attempts was mine: I misread a clause. It is recorded in full, in the same size as everything else. That is the rule for one's own errors.\""),
  { choice: [
    { text: "\"Does the report mention my team?\"", steps: [
      ME("\"Does the report mention my team?\""),
      T("anni", "\"There is an appendix. Mr. Beaumont-Lyle, on the quay, is paragraph seven. Miss Capulet committed nothing at all; I have never written that sentence before. You are in it too, Mr. Vance. Your entry says 'present'.\""),
    ] },
    { text: "\"What did the Gulls do right?\"", steps: [
      ME("\"What did the Gulls do right?\""),
      T("anni", "\"They kept to the map. Mr. Eberhart read the sky, I read the map, and Miss Bell read the pair of us. It is a division of labor I would recommend to any team.\""),
    ] },
    { text: "\"Can I read the nine paragraphs?\"", steps: [
      ME("\"Can I read the nine paragraphs?\""),
      T("anni", "\"Paragraph one is a table of contents. Paragraph nine is a table of corrections. You may have the middle, once it is fair-copied.\""),
    ] },
  ] },
  T("anni", "\"Lights-out on my floor is half past ten, Mr. Vance. I mention it only because I am on a beach, and cannot enforce it.\"")
]);
})(defineWorld, defineScene);
</script>
