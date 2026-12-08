<script>/* 10-10-ferry-deck.js */
(function(world,scene){// GENERIERT von campaign/tools/build.js aus src/10-ferry-deck.pps — nicht von Hand ändern.
scene("ferry_prologue", {
  once: true,
  background: "ferry_deck",
  music: "menu",
  steps: [
    {
      text: "Salt on your lips. An engine thrumming somewhere under your shoes. You must have dozed off against the railing again."
    },
    {
      text: "The ferry left the mainland at half past ten last night. Nine and a half hours of black water, one bench under a lifeboat, a cocoa you paid for with the last of your real money, and a string of naps that never quite counted as sleep."
    },
    {
      text: "Now the sky over the bow has gone the color of weak tea, and on the very edge of it, where the water stops, there is something that is not cloud."
    },
    {
      text: "An island. It is still far off, a gray smudge slowly deciding to become a cone, with a thin thread of smoke above it. Caldera Key. Pixel Academy."
    },
    {
      text: "Two weeks ago you were folding other people's sheets in Aunt Dee's laundromat, phone propped against the detergent shelf, climbing the online ladder one match at a time between dryer cycles."
    },
    {
      text: "Best_Tarleinn. Top ten on the online ladder. Winner of the Wildcard Qualifier, the last open seat of the year."
    },
    {
      text: "You have never once played this game on a real table. Never shuffled a real deck in front of a real person who was looking at your hands."
    },
    {
      text: "Your deck box sits in the pocket of your old rain jacket. Gather That Storm. Seventy-four cards, counting the three Heroes and their six starting Abilities, and you know every one of them by heart. You have known them for years, as pixels. You have owned them for a fortnight."
    },
    {
      text: "The box was the grand prize. A few days after the Qualifier a courier brought it to the laundromat: the list you won with, printed card for card, exactly as you registered it, down to the last Tea. Apart from those seventy-four, you own no cards at all."
    },
    { text: "Every one of them is a Common. The prize print always is: no foil, no shimmer, only the plain frame, and a Common plays exactly the same as the shiniest Storm Rare anyone ever pulled from a pack." },
    { text: "The box still smells of new card stock. It has only ever been shuffled at the folding table after closing, with nobody watching but the dryers." },
    {
      text: "The acceptance letter is still in your bag, folded so often it has gone soft. You know it by heart now, down to the line about Bungalow 7."
    },
    { text: "Folded inside the letter, a small canvas pouch: a hundred and forty Smug Coins, one starting purse for every student on the island, each stamped with a smirking little face." },
    { text: "The Academy's own money. Good here, and nowhere else. The few folded notes in your sock, which are every scrap of mainland money you own, are worth exactly nothing past the arch." },
    { text: "You do not know yet what that means." },
    {
      text: "Behind the pouch, a single stiff page: the uniform guide. It is the only part of the letter written like a rulebook, so you have learned it by heart as well."
    },
    { text: "The JACKET is your major. Red is Competitive Play, gold is Game Design, black is Auxiliary." },
    { text: "The COLLAR is your rank, which means your dorm, and the Academy does not pretend otherwise: white with a gold edge for Spectral at the top, blue for Rare in the middle, plain gray for the Commons at the foot." },
    { text: "At the bottom, in smaller print: \"Rank is where you start. It is not where you finish.\"" },
    { think: "Red jacket, gray collar. Competitive Play, and the bottom rung. Fine. I've started from lower." },
    { text: "Yours will be issued on arrival, the letter says. The others received theirs in the post a month ago." },
    { text: "The deck around you is filling up: duffel bags, deck boxes, thirty-odd people your age in stiff new jackets, mostly red, some gold, a few black, each with a collar of white-and-gold, blue or gray." },
    { text: "Every one of them is a stranger. You are the only person on deck in a rain jacket, and the only one who looks like it." },
    { text: "A loudspeaker crackles above the wheelhouse." },
    {
      name: "Loudspeaker",
      text: "\"Morning, all. Captain Stroud speaking. Thirty-eight new heads aboard, I counted twice. Reef's in the way, so we go round the long side: tie-up at ten-forty. There is coffee in the lounge. Hold on to your hats.\""
    },
    { enter: "nathan", x: 30, y: 98, h: 64 },
    {
      say: "nathan",
      alias: "Spiky-haired boy",
      text: "\"**DUDE.** Is that it? That's *IT*, right? That's the island! Hey — **HEY**, big guy, look, that's the island!\"",
      mood: "laughing",
      shake: true
    },
    LEARN("nathan_1"),
    {
      text: "The shout comes from about a foot behind your ear. Its owner has a square face, spiky charcoal hair standing up like a crown with one magenta clip at the temple, a chipped front tooth and the widest grin you have seen all week. He points at the volcano with his whole arm."
    },
    { enter: "baylee", x: 14, y: 99, h: 78 },
    {
      text: "The \"big guy\" is not hard to find. He is the tallest person on the deck by a head and a half, in a straw hat as wide as a cartwheel, sunburnt, built like a barn door, his jacket slung over one shoulder, and he stands with his shoulders pulled in so that people can get past him."
    },
    LEARN("baylee_x_holds_small"),
    { say: "baylee", alias: "Very tall boy in a straw hat", text: "\"…I see it.\"", mood: "shy" },
    {
      say: "nathan",
      alias: "Spiky-haired boy",
      text: "\"Nathan Whisper! War Counselors, best deck in the format, don't let anyone tell you different. You look wrecked. You a first-year too? What dorm? I'm the Commons, gray collar, I figure gray's the best color, it goes with everything.\"",
      mood: "happy"
    },
    LEARN("nathan_deck", "nathan_x_dorm", "nathan_x_loves_gray"),
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["nathan"]) s.names["nathan"] = "Nathan Whisper"; if (io && io.popup && !s.flags["met_nathan"]) io.popup({ type: 'met', id: "nathan", name: "Nathan Whisper" }); }
    },
    { flag: "met_nathan" },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_nathan"]) io.popup({ type: 'deck', id: "nathan" }); }
    },
    { flag: "deck_known_nathan" },
    { text: "He sticks out a hand. Behind him the giant gives you a small nod." },
    {
      say: "baylee",
      alias: "Very tall boy in a straw hat",
      text: "\"Baylee. Commons too. …He has been like this since the harbor.\""
    },
    LEARN("baylee_x_dorm"),
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["baylee"]) s.names["baylee"] = "Baylee"; if (io && io.popup && !s.flags["met_baylee"]) io.popup({ type: 'met', id: "baylee", name: "Baylee" }); }
    },
    { flag: "met_baylee" },
    { flag: "flag_prologue_done" },
    { learn: "ferry_lounge" },
    { learn: "ferry_stern" },
    { learn: "ferry_bridge" },
    {
      text: "Nathan's hand is still out. Two strangers are waiting to find out who you are, and nobody has told you yet how much of it you have to say."
    },
    {
      prompt: "How do you introduce yourself?",
      choice: [
        {
          text: "\"Rowan Vance. Yes, first-year, and I think I'm in the Commons as well, bungalow seven. I only got my housing two weeks ago, so I'm still catching up on what any of this means.\"",
          goto: "opt_2"
        },
        {
          text: "\"Rowan. Just Rowan for now. I'm in the Commons too, apparently. Have you had a look round the ship yet? Anything worth finding?\"",
          goto: "opt_3"
        },
        {
          text: "Shake his hand and say only that you are tired and new, and that you would rather listen for a while.",
          goto: "opt_4"
        }
      ]
    },
    { jump: "choiceend_1" },
    { label: "opt_2" },
    {
      say: "rowan",
      text: "\"Rowan Vance. Yes, first-year, and I think I'm in the Commons as well, bungalow seven. I only got my housing two weeks ago, so I'm still catching up on what any of this means.\""
    },
    WITNESS(["nathan", "baylee"], "rowan_x_bungalow7"),
    {
      add: { aff_nathan: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "nathan", n: 1, why: "Introduced himself properly" }); }
    },
    { flag: "follow_nathan" },
    { flag: "follow_baylee" },
    { text: "You take the hand. It shakes yours the way a pump handle would, if the pump were delighted." },
    { say: "nathan", text: "\"SEVEN! That's — hold on. Hold on. Vance? Vance, R.?\"", mood: "happy" },
    { text: "He lets go of your hand and stares at you with the kind of expression normally reserved for a UFO." },
    {
      say: "nathan",
      text: "\"There's a name on the passenger list. By the wheelhouse door. In INK, like somebody added it with a fountain pen at the last minute. 'Vance, R. — Wildcard.' Nobody knows who it is! There's a whole betting pool going on the lounge benches about who it is! That's YOU?\"",
      mood: "laughing"
    },
    {
      think: "A list. By the wheelhouse door, with my name on it, in ink. Nobody mentioned a list. And I've just handed him the surname to match it."
    },
    { flag: "nathan_read_list" },
    {
      choice: [
        {
          text: "\"Yes, that's me. I won the Wildcard Qualifier two weeks ago, the last open seat of the year. I still feel a bit strange saying it out loud.\"",
          goto: "opt_6"
        },
        {
          text: "\"Yes. But I would honestly rather the whole boat didn't hear about it before I've even found the lounge.\"",
          goto: "opt_7"
        },
        { text: "\"That's me. Does the betting pool pay out to the winner of the mystery? I'd like a cut.\"", goto: "opt_8" }
      ]
    },
    { jump: "choiceend_5" },
    { label: "opt_6" },
    {
      say: "rowan",
      text: "\"Yes, that's me. I won the Wildcard Qualifier two weeks ago, the last open seat of the year. I still feel a bit strange saying it out loud.\""
    },
    WITNESS(["nathan", "baylee"], "rowan_x_wildcard"),
    {
      say: "nathan",
      text: "\"THE LAST OPEN SEAT! Baylee, he got the last seat! That's like winning the lottery but with cards!\"",
      mood: "happy"
    },
    { say: "baylee", text: "\"Congratulations.\"" },
    {
      say: "nathan",
      text: "\"That's — Rowan. Rowan! You're famous! You're the whole boat's mystery! I've got to tell everyone!\"",
      mood: "grin"
    },
    { say: "rowan", text: "\"Please don't tell everyone. I only just got here.\"" },
    { say: "nathan", text: "\"I'm already telling everyone!\"", mood: "laughing" },
    LEARN("nathan_x_tells_everyone"),
    { flag: "told_wildcard" },
    { flag: "ship_knows_wildcard" },
    { jump: "choiceend_5" },
    { label: "opt_7" },
    {
      say: "rowan",
      text: "\"Yes. But I would honestly rather the whole boat didn't hear about it before I've even found the lounge.\""
    },
    WITNESS(["nathan", "baylee"], "rowan_x_wildcard"),
    {
      say: "nathan",
      text: "\"Oh. OH. You're shy! That's fine! I get it! I'll only tell, like, half the boat!\"",
      mood: "happy"
    },
    { say: "baylee", text: "\"Nathan.\"" },
    { say: "nathan", text: "\"A quarter! A QUARTER of the boat.\"", mood: "grin" },
    { say: "baylee", text: "\"He will tell all of it.\"" },
    LEARN("nathan_x_tells_everyone"),
    { say: "nathan", text: "\"I will tell all of it.\"", mood: "laughing" },
    { flag: "told_wildcard" },
    { flag: "ship_knows_wildcard" },
    { jump: "choiceend_5" },
    { label: "opt_8" },
    { say: "rowan", text: "\"That's me. Does the betting pool pay out to the winner of the mystery? I'd like a cut.\"" },
    WITNESS(["nathan", "baylee"], "rowan_x_wildcard"),
    {
      say: "nathan",
      text: "\"A CUT! Baylee, he wants a CUT! Tomi is holding the pool, Tomi is going to cry!\"",
      mood: "laughing"
    },
    LEARN("tomi_2"),
    { say: "baylee", text: "\"Tomi will not cry. Tomi will invoice.\"" },
    {
      say: "nathan",
      text: "\"Rowan, you're my favorite! I've known you for ninety seconds and you're my favorite!\"",
      mood: "grin"
    },
    { flag: "told_wildcard" },
    { flag: "ship_knows_wildcard" },
    { jump: "choiceend_5" },
    { label: "choiceend_5" },
    { jump: "choiceend_1" },
    { label: "opt_3" },
    {
      say: "rowan",
      text: "\"Rowan. Just Rowan for now. I'm in the Commons too, apparently. Have you had a look round the ship yet? Anything worth finding?\""
    },
    { flag: "follow_nathan" },
    { flag: "follow_baylee" },
    { say: "nathan", text: "\"ROWAN! Just Rowan! Like a wizard!\"", mood: "laughing" },
    { say: "baylee", text: "\"Like a bartender.\"" },
    {
      say: "nathan",
      text: "\"Like a WIZARD bartender. Okay. I like you. You asked ME a question. Nobody asked me a question since the harbor, they all just ran away!\"",
      mood: "grin"
    },
    {
      add: { aff_nathan: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "nathan", n: 1, why: "Asked him something" }); }
    },
    { flag: "nathan_gave_tour" },
    { jump: "choiceend_1" },
    { label: "opt_4" },
    { flag: "follow_nathan" },
    { flag: "follow_baylee" },
    {
      say: "rowan",
      text: "\"Rowan. Tired, and new. I'm going to listen for a bit, if that's all right. I think I came here with too many questions.\""
    },
    {
      say: "nathan",
      text: "\"Rowan! A listener! Okay, okay, I can talk for TWO people. That's my second-best skill!\"",
      mood: "happy"
    },
    { say: "baylee", text: "\"What's the first?\"" },
    { say: "nathan", text: "\"Talking for three!\"", mood: "grin" },
    { jump: "choiceend_1" },
    { label: "choiceend_1" },
    {
      say: "nathan",
      text: "\"Okay, listen. Down those steps there's a lounge with an actual card table, green felt and everything. A guy in white gloves has sat at it since before dawn. Gideon something. Won three in a row.\"",
      mood: "laughing"
    },
    LEARN("gideon_1"),
    {
      say: "nathan",
      text: "\"And there's this tiny girl with green hair, Inya, she's been waiting twenty minutes to play him and he won't. He just sits there. And a kid called Tomi is taking bets on it. Bets! On a boat!\"",
      mood: "grin"
    },
    LEARN("gideon_x_refuses_inya", "tomi_2"),
    {
      say: "nathan",
      text: "\"Also, at the back there's a girl with three treasure chests. Real ones. I counted. And the captain lets you look at the steering wheel if you ask nice.\"",
      mood: "happy"
    },
    LEARN("jessica_1"),
    {
      text: "Under the wheelhouse a door stands open on a flight of steps. You can hear it from here: cards slapping on felt, a girl's voice, quick and sharp, and a second voice that stays low and does not hurry. A few people on the benches have turned their heads that way."
    },
    {
      text: "A side deck runs aft past the funnel to the stern, where gulls hang over the wake. An iron stair climbs to the wheelhouse door. The island lies ahead, still small. The clock over the lounge door says eight o'clock."
    },
    {
      prompt: "What do you do?",
      choice: [
        { text: "\"Show me this card table. I want to see how he plays.\"", goto: "opt_10" },
        { text: "\"I'd like to have a look at the whole ship first. Come with me, if you want.\"", goto: "opt_11" },
        { text: "Stay at the rail and watch the island come closer.", goto: "opt_12" }
      ]
    },
    { jump: "choiceend_9" },
    { label: "opt_10" },
    { say: "rowan", text: "\"Show me this card table. I want to see how he plays.\"" },
    { say: "nathan", text: "\"THAT'S what I'm talking about. Baylee, he's a table guy!\"", mood: "happy" },
    { say: "baylee", text: "\"Seems so.\"" },
    { time: 3 },
    { jump: "toward_lounge" },
    { jump: "choiceend_9" },
    { label: "opt_11" },
    { say: "rowan", text: "\"I'd like to have a look at the whole ship first. Come with me, if you want.\"" },
    { say: "nathan", text: "\"Tour! Yes! I'm basically a tour guide! Baylee, we're a tour!\"", mood: "grin" },
    { say: "baylee", text: "\"We're a tour.\"" },
    { time: 5 },
    { jump: "stay" },
    { jump: "choiceend_9" },
    { label: "opt_12" },
    {
      text: "Nathan's mouth opens, thinks better of it, and closes. It is perhaps the longest he has been silent since the harbor."
    },
    { say: "baylee", text: "\"Let him look, Nathan.\"" },
    { say: "nathan", text: "\"I'll be around! I'm always around! I'm on the whole ship!\"" },
    {
      text: "The two of them peel away along the rail. The island does not look any nearer, but it does look more real."
    },
    { exit: "nathan" },
    { exit: "baylee" },
    { unflag: "follow_nathan" },
    { unflag: "follow_baylee" },
    { time: 10 },
    { jump: "stay" },
    { jump: "choiceend_9" },
    { label: "choiceend_9" },
    { label: "toward_lounge" },
    { goto: "ferry_lounge", travel: 2 },
    { scene: "lounge_first" },
    { end: true },
    { label: "stay" },
    { think: "Calm down. Nobody here has seen you play across a real table. The ones who know the name Best_Tarleinn have never seen the face behind it." },
    {
      text: "The deck is yours for the moment. The ship has several places in it, and a lot of people who have not yet decided what they think of you."
    },
    { end: true }
  ]
});

scene("ship_figures_it_out", {
  steps: [
    {
      text: "A cheer goes up near the lounge steps, a sharp ripple of laughter, and then a girl's voice, high and delighted, calling across the whole deck: \"It's the one without the jacket! It's the jacket!\""
    },
    {
      text: "Heads turn. Thirty-odd people check the collar of every other person, then the single rain jacket, and arrive, one by one, at the same conclusion."
    },
    {
      text: "The passenger list has been read, the arithmetic has been done, and the ship has worked out which of its passengers was added in ink."
    },
    { think: "Well. That didn't take long." },
    { flag: "ship_knows_wildcard" },
    WITNESS(["nathan", "baylee", "ed", "inya", "rana", "freya", "fiona", "tobias", "livvie", "hedda", "trixie", "leona", "dmitri", "maisie", "viktor", "tomi", "sammy", "eberhart", "mikoto", "teobalt", "junho", "cas", "rafa", "marit", "eloise", "noor", "sunny", "pippa", "victoria", "georgie", "jessica", "anni", "ashton", "gideon", "magnus", "freddie", "branden"], "rowan_x_wildcard", "rowan_x_no_jacket"),
    { time: 0 }
  ]
});

scene("deck_rail", {
  steps: [
    { text: "The bow rail is cold and wet and exactly the right height for elbows." },
    { when: (s)=>!((s.minutes<540)), jump: "next_2" },
    { text: "The island is still a smudge with ambitions. You can only tell it from the clouds by its edges." },
    { jump: "end_1" },
    { label: "next_2" },
    { when: (s)=>!((s.minutes<600)), jump: "next_3" },
    {
      text: "The island has grown a mountain. A real one: a gray cone with a thread of smoke and jungle running down its flanks to pale sand. A white speck at its foot has become a lighthouse."
    },
    { jump: "end_1" },
    { label: "next_3" },
    {
      text: "You can make out the shape of the bay now, the pier, a line of low roofs. A white building on the hill catches the sun like a dropped coin."
    },
    { label: "end_1" },
    { think: "Today I will be on a real table, in front of real people. I will be fine. I will be fine." },
    { when: (s)=>!(!!!s.flags["follow_nathan"]), jump: "next_6" },
    { show: "nathan" },
    { text: "Somewhere behind you Nathan is telling somebody about the plate." },
    { jump: "end_5" },
    { label: "next_6" },
    {
      say: "nathan",
      text: "\"Look at it! It's got a MOUNTAIN! Baylee, we're going to live on a MOUNTAIN!\"",
      mood: "happy"
    },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_9" },
    { say: "baylee", text: "\"It has smoke on it.\"" },
    { label: "next_9" },
    { label: "end_8" },
    { label: "end_5" },
    { when: (s)=>!(!!!s.flags["found_rail_coins"]), jump: "next_11" },
    {
      text: "Down by the foot of the rail, between two planks beside the lifebuoy, something small and gold winks at you. Two Smug Coins, wedged tight, that somebody lost their nerve over. You prise them out with a thumbnail."
    },
    { coins: 2 },
    { flag: "found_rail_coins" },
    { label: "next_11" },
    { label: "end_10" },
    { time: 10 }
  ]
});

scene("deck_collars", {
  steps: [
    { text: "You lean against a bollard and count collars." },
    {
      text: "Jackets first, because they are easy: red for Competitive Play, the biggest share, perhaps fifteen of them. Nearly as many gold for Game Design, who carry sketchbooks. As many black for Auxiliary, who carry clipboards and look as if they are already running something."
    },
    {
      text: "Then collars, which are the interesting part. The white-and-gold ones, Spectral, stand a little apart from the others without seeming to try. The blue ones, Rare, are scattered through the crowd. The gray ones, the Commons, hold their bags in both arms."
    },
    {
      text: "You count eight white, twelve blue, seventeen gray. That makes thirty-seven, and the one without a collar at all is the thirty-eighth."
    },
    { text: "Rank, printed on every shoulder. You wonder how long it takes for people to stop reading it." },
    { flag: "counted_collars" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_2" },
    { say: "nathan", text: "\"Gray is the BEST color, I decided. It goes with EVERYTHING.\"", mood: "happy" },
    LEARN("nathan_x_loves_gray"),
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_4" },
    { say: "baylee", text: "\"The white-and-gold ones have a tower.\"" },
    { say: "nathan", text: "\"I HEARD about the tower! I heard it has a fountain!\"", mood: "grin" },
    { label: "next_4" },
    { label: "end_3" },
    { label: "next_2" },
    { label: "end_1" },
    { time: 5 }
  ]
});

scene("deck_lighthouse", {
  steps: [
    {
      text: "You borrow the captain's trick of squinting at the horizon, and there it is: a white pencil stroke on the cliff south of the bay. The lighthouse."
    },
    {
      text: "Beyond it, as the ferry swings its nose, you catch a second tower on the cliff and a thin white line of beach with a row of tiny roofs along it. The Commons, if the rumors are true. They look like a row of sugar cubes."
    },
    { flag: "saw_commons_roofs" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_2" },
    { say: "baylee", text: "\"That is a long way up.\"" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_4" },
    { say: "nathan", text: "\"Can we climb it? Are there stairs? Rowan, I am going to climb it.\"", mood: "happy" },
    { label: "next_4" },
    { label: "end_3" },
    { label: "next_2" },
    { label: "end_1" },
    { time: 5 }
  ]
});

scene("deck_seasick", {
  steps: [
    { text: "You have not been seasick for the whole crossing. This seems a waste of an opportunity." },
    {
      text: "You try it anyway, leaning over the leeward rail with a look of great suffering. A gull lands on the rail and stares at you with open scorn."
    },
    { think: "Not even the birds are fooled." },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_2" },
    { say: "nathan", text: "\"Are you actually seasick? Baylee, he's seasick, get a bucket!\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_4" },
    { say: "baylee", text: "\"He is not.\"" },
    { say: "nathan", text: "\"He's doing a very GOOD seasick!\"", mood: "laughing" },
    { label: "next_4" },
    { label: "end_3" },
    { label: "next_2" },
    { label: "end_1" },
    { time: 5 }
  ]
});

scene("ferry_nathan", {
  steps: [
    { when: (s)=>!((s.vars["ferry_talked"]>=5)), jump: "next_2" },
    {
      say: "nathan",
      text: "\"You've talked to — what — SIX people already? I was going to say seven! Baylee, pay me!\"",
      mood: "laughing"
    },
    { say: "baylee", text: "\"I did not bet.\"" },
    { say: "nathan", text: "\"You will!\"", mood: "grin" },
    { jump: "end_1" },
    { label: "next_2" },
    { when: (s)=>!((s.vars["ferry_talked"]>=2)), jump: "next_3" },
    {
      say: "nathan",
      text: "\"Hey! I heard you talked to somebody! Everyone's talking about it! Okay, I started it, but still!\"",
      mood: "grin"
    },
    {
      choice: [
        { text: "What exactly did you tell them about me?", goto: "opt_5" },
        { text: "Please remember that I haven't told you much, so you can't have much to repeat.", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_4" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What exactly did you tell them about me?\"" },
    {
      say: "nathan",
      text: "\"Only true things! That you're polite, that you shook my hand, and that you have a rain jacket.\"",
      mood: "happy"
    },
    { say: "rowan", text: "\"That's — fair.\"" },
    { say: "nathan", text: "\"No offense!\"", mood: "laughing" },
    {
      add: { aff_nathan: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "nathan", n: 1, why: "Asked him straight" }); }
    },
    { jump: "choiceend_4" },
    { label: "opt_6" },
    { say: "rowan", text: "\"Please remember that I haven't told you much, so you can't have much to repeat.\"" },
    { say: "nathan", text: "\"I made up the rest! That's okay, right? Most of it was flattering.\"", mood: "grin" },
    {
      add: { aff_nathan: 0 }
    },
    { jump: "choiceend_4" },
    { label: "choiceend_4" },
    { jump: "end_1" },
    { label: "next_3" },
    { when: (s)=>!(!!s.flags["told_wildcard"]), jump: "next_7" },
    {
      say: "nathan",
      text: "\"Rowan! I've told eleven people you're the Wildcard. Is that okay? I told them before you said it was okay.\"",
      mood: "happy"
    },
    {
      choice: [
        { text: "\"It's all right. Just let me say the next bit myself.\"", goto: "opt_9" },
        { text: "Nathan, I asked you to keep it quiet.", goto: "opt_10" }
      ]
    },
    { jump: "choiceend_8" },
    { label: "opt_9" },
    { say: "rowan", text: "\"It's all right. Just let me say the next bit myself.\"" },
    { say: "nathan", text: "\"Deal! I'll hold the introductions! I'll only do the volume!\"", mood: "grin" },
    {
      add: { aff_nathan: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "nathan", n: 2, why: "Fair deal" }); } },
    { jump: "choiceend_8" },
    { label: "opt_10" },
    { say: "rowan", text: "\"Nathan, I asked you to keep it quiet.\"" },
    { say: "nathan", text: "\"You did! And I did! For four seconds! That's a personal best!\"", mood: "laughing" },
    {
      add: { aff_nathan: -1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "nathan", n: -1, why: "Told everyone anyway" }); }
    },
    { jump: "choiceend_8" },
    { label: "choiceend_8" },
    { jump: "end_1" },
    { label: "next_7" },
    {
      say: "nathan",
      text: "\"Rowan! I've told everybody about the list, the one with the ink name! Nobody knows who it is! There's a pool going!\"",
      mood: "happy"
    },
    {
      choice: [
        { text: "Nathan, I'm the one in ink. Vance, R. Please don't announce it yet.", goto: "opt_13" },
        { text: "I hope they find out soon.", goto: "opt_14", hint: "Keep it to yourself" }
      ]
    },
    { jump: "choiceend_12" },
    { label: "opt_13" },
    { say: "rowan", text: "\"Nathan, I'm the one in ink. Vance, R. Please don't announce it yet.\"" },
    { say: "nathan", text: "\"THAT'S YOU. THAT'S —\"", mood: "happy" },
    { text: "He claps both hands over his own mouth. A pause." },
    {
      say: "nathan",
      text: "\"…sorry. Sorry. Sorry. I'm not telling. Nobody. Not a soul. That's the best secret I've ever had and I'm going to hold it for at least ten minutes.\"",
      mood: "happy"
    },
    { flag: "told_wildcard" },
    { jump: "choiceend_12" },
    { label: "opt_14" },
    { say: "rowan", text: "\"I hope they find out soon.\"" },
    { say: "nathan", text: "\"Right?! The suspense is killing me!\"", mood: "grin" },
    { jump: "choiceend_12" },
    { label: "choiceend_12" },
    { label: "end_1" },
    { time: 5 },
    { when: (s)=>!(!!!s.flags["chat_nathan_offered"]), jump: "next_16" },
    { flag: "chat_nathan_offered" },
    { scene: "chat_nathan" },
    { label: "next_16" },
    { label: "end_15" }
  ]
});

scene("ferry_baylee", {
  steps: [
    { when: (s)=>!(!!!s.flags["flag_baylee_chat"]), jump: "next_2" },
    { text: "Baylee stands with one hand on the rail, as if holding the ship in place while the rest of it moves." },
    {
      text: "In the full sun, with the straw hat pushed back and his jacket slung over one shoulder, he looks like a scarecrow that has been promoted. Several students walk round him, very carefully, as round a monument."
    },
    { text: "Somewhere behind you Nathan is telling somebody, with great volume, about a plate." },
    { say: "baylee", text: "\"Morning.\"" },
    { say: "rowan", text: "\"Morning.\"" },
    { text: "There is a pause. It is a comfortable pause, deep and slow, with a gull in it." },
    {
      choice: [
        {
          text: "Morning. Sorry about before, I think I ran over your introduction. Is he always like this?",
          goto: "opt_4"
        },
        { text: "I didn't catch much of that. Where are you from, Baylee?", goto: "opt_5" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"Morning. Sorry about before, I think I ran over your introduction. Is he always like this?\""
    },
    { say: "baylee", text: "\"Yup.\"" },
    { text: "A pause long enough to watch a gull cross the sky." },
    {
      say: "baylee",
      text: "\"Met him at the harbor. Sat next to me on the bus. Told me about his whole family before the first stop.\""
    },
    {
      say: "baylee",
      text: "\"Ten minutes in, I figured he was either going to be a problem or the best thing that happened to me this year.\""
    },
    { say: "rowan", text: "\"Which was it?\"" },
    { say: "baylee", text: "\"Still working that out.\"" },
    {
      text: "He says it without a smile. But something in the sunburnt face loosens a little, the way a knot loosens when somebody has stopped pulling at it."
    },
    {
      add: { aff_baylee: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "baylee", n: 1, why: "Asked about Nathan" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"I didn't catch much of that. Where are you from, Baylee?\"" },
    { say: "baylee", text: "\"North of everything. Farm. Dairy, mostly. Some corn.\"" },
    { text: "Another pause." },
    { say: "baylee", text: "\"Cows are easier to talk to. They tell you when they're upset.\"" },
    {
      think: "He said that completely seriously, and somehow it is the most reassuring thing anyone has said to me all week."
    },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["baylee"] = s.notes["baylee"] || []); if (a.indexOf("From a dairy farm. Says cows are easier to talk to.") < 0) a.push("From a dairy farm. Says cows are easier to talk to."); }
    },
    {
      add: { aff_baylee: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "baylee", n: 2, why: "Asked about home" }); } },
    { flag: "baylee_from_farm" },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    {
      text: "You lean on the rail beside him. The iron is warm. Below, the sea slides past in long green folds, and for a minute neither of you says anything, and it does not feel like a gap."
    },
    {
      choice: [
        { text: "He seems all right, actually. Loud, but all right.", goto: "opt_7" },
        { text: "Do you play? What do you run?", goto: "opt_8" },
        { text: "I'm a bit nervous about today, to be honest. First real table, first real people.", goto: "opt_9" }
      ]
    },
    { jump: "choiceend_6" },
    { label: "opt_7" },
    { say: "rowan", text: "\"He seems all right, actually. Loud, but all right.\"" },
    { say: "baylee", text: "\"He is.\"" },
    { text: "He says it quietly, to the sea." },
    { say: "baylee", text: "\"Loud. But he said hello to me first. Nobody does.\"" },
    { say: "rowan", text: "\"Nobody says hello to you?\"" },
    { say: "baylee", text: "\"They say 'sorry' and walk round.\"" },
    { text: "A long, slow shrug that moves the whole ship an inch." },
    { say: "baylee", text: "\"It's fine. I take up room.\"" },
    { say: "rowan", text: "\"I think you take up exactly the right amount.\"" },
    { say: "baylee", text: "\"…\"" },
    { text: "His ears go the color of the hat." },
    { say: "baylee", text: "\"Thanks.\"" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["baylee"] = s.notes["baylee"] || []); if (a.indexOf("People walk round him instead of saying hello. Nathan did say hello first.") < 0) a.push("People walk round him instead of saying hello. Nathan did say hello first."); }
    },
    {
      add: { aff_baylee: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "baylee", n: 2, why: "Agreed about Nathan" }); }
    },
    { jump: "choiceend_6" },
    { label: "opt_8" },
    { say: "rowan", text: "\"Do you play? What do you run?\"" },
    { say: "baylee", text: "\"Big Stomp. Dinosaurs.\"" },
    { text: "He holds up a hand the size of a dinner plate. The deck box is lost in it." },
    { say: "baylee", text: "\"Not good. Fun, though.\"" },
    { scene: "mutter_baylee" },
    { say: "baylee", text: "\"You can have a game later. If you want. If you're not busy.\"" },
    {
      add: { aff_baylee: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "baylee", n: 1, why: "Offered a game" }); } },
    { flag: "baylee_game_offered" },
    { jump: "choiceend_6" },
    { label: "opt_9" },
    { say: "rowan", text: "\"I'm a bit nervous about today, to be honest. First real table, first real people.\"" },
    { say: "baylee", text: "\"Yup.\"" },
    { text: "A very long pause. The kind that has a cow in it, and a gate, and weather." },
    { say: "baylee", text: "\"Me too.\"" },
    { say: "rowan", text: "\"You don't look nervous.\"" },
    { say: "baylee", text: "\"Big boy, small ship. Everybody looks. You learn to look calm so they stop.\"" },
    { say: "baylee", text: "\"Tables are just tables, though. They hold things up.\"" },
    { text: "You think about that for a while. It is, you decide, entirely true." },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["baylee"] = s.notes["baylee"] || []); if (a.indexOf("Gets nervous too. Looks calm so people stop staring.") < 0) a.push("Gets nervous too. Looks calm so people stop staring."); }
    },
    {
      add: { aff_baylee: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "baylee", n: 3, why: "Shared a worry" }); } },
    { flag: "told_baylee_nerves" },
    { jump: "choiceend_6" },
    { label: "choiceend_6" },
    { flag: "flag_baylee_chat" },
    { time: 8 },
    { jump: "end_1" },
    { label: "next_2" },
    { text: "Baylee is where he was, which seems to be the general policy." },
    { say: "baylee", text: "\"Yup?\"" },
    {
      choice: [
        { text: "\"How is the crossing treating you?\"", goto: "opt_12" },
        {
          text: "Mind if I stand here a while and ask you a few things?",
          goto: "opt_13",
          when: (s)=>!!!s.flags["chat_baylee_done"]
        },
        {
          text: "\"Do you fancy that game now?\"",
          goto: "opt_14",
          when: (s)=>(!!s.flags["baylee_game_offered"]&&!!!s.flags["flag_baylee_game"])
        },
        { text: "Leave him to his rail.", goto: "opt_15" }
      ]
    },
    { jump: "choiceend_11" },
    { label: "opt_12" },
    { say: "rowan", text: "\"How is the crossing treating you?\"" },
    {
      say: "baylee",
      text: "\"Long. Good long. Haven't been on a boat since the county fair ferry, and that was two minutes.\""
    },
    { jump: "choiceend_11" },
    { label: "opt_13" },
    { say: "rowan", text: "\"Mind if I stand here a while and ask you a few things?\"" },
    { scene: "chat_baylee" },
    { jump: "choiceend_11" },
    { label: "opt_14" },
    { say: "rowan", text: "\"Do you fancy that game now?\"" },
    { say: "baylee", text: "\"…Could do. Quick one. Casual.\"" },
    {
      duel: "ferry_baylee",
      opponent: "baylee",
      opponentName: "Baylee Halvorsen",
      mustWin: false,
      onWin: [
        {
          say: "baylee",
          text: "\"Good game. You've got — a way with the sky, with that deck. Looks like rain's coming in all at once.\""
        },
        {
          add: { aff_baylee: 2 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "baylee", n: 2, why: "Good game" }); } }
      ],
      onLose: [
        { say: "baylee", text: "\"Huh.\"" },
        { text: "He looks at his big dinosaurs for a long moment." },
        { say: "baylee", text: "\"Lucky. Sorry.\"" },
        {
          add: { aff_baylee: 2 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "baylee", n: 2, why: "Won kindly" }); } }
      ]
    },
    { scene: "post_baylee" },
    { flag: "flag_baylee_game" },
    { time: 25 },
    { jump: "choiceend_11" },
    { label: "opt_15" },
    { say: "baylee", text: "\"Thanks.\"" },
    { jump: "choiceend_11" },
    { label: "choiceend_11" },
    { time: 5 },
    { label: "end_1" },
    { when: (s)=>!((!!s.flags["met_baylee"]&&!!!s.flags["chat_baylee_offered"])), jump: "next_17" },
    { flag: "chat_baylee_offered" },
    { scene: "chat_baylee" },
    { label: "next_17" },
    { label: "end_16" }
  ]
});

scene("ferry_ed", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_ed"]), jump: "next_2" },
    { text: "Somebody is hanging off the bow rail by one hand." },
    {
      text: "He is hanging the way other people stand, entirely at ease, the other hand holding a battered cowboy hat in place against the wind. The sea slides past thirty feet below his dangling boots."
    },
    { text: "Nobody else on the deck seems to find this remarkable." },
    { text: "You stop. You look. You look again. He is whistling." },
    {
      say: "ed",
      alias: "Boy in a battered hat",
      text: "\"Hey! Hey, you! Can you see it? The volcano? It's got a CRATER. I read about it. There's a hole in the middle you can walk down into!\""
    },
    {
      choice: [
        {
          text: "I can see it. But would you mind coming back over the rail first? I'd rather not watch you go in.",
          goto: "opt_4"
        },
        { text: "That's a very long drop. I'm Rowan, by the way. Does that hand ever get tired?", goto: "opt_5" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"I can see it. But would you mind coming back over the rail first? I'd rather not watch you go in.\""
    },
    {
      say: "ed",
      alias: "Boy in a battered hat",
      text: "\"Is it — is it dangerous, coming back over? That's what I'd want to know.\""
    },
    { say: "rowan", text: "\"It's a lot less dangerous than staying out there.\"" },
    { say: "ed", alias: "Boy in a battered hat", text: "\"…Huh.\"" },
    { text: "He considers this for a moment, upside down." },
    { say: "ed", alias: "Boy in a battered hat", text: "\"That's a good point.\"" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"That's a very long drop. I'm Rowan, by the way. Does that hand ever get tired?\"" },
    {
      say: "ed",
      alias: "Boy in a battered hat",
      text: "\"Rowan! Nope! It's the other hand that gets tired. I switch.\""
    },
    { text: "He demonstrates, with a flourish, and the hat goes briefly airborne and is caught." },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    {
      text: "He swings a leg up, hooks it over the rail with the grace of a boy who has done this on fences, and lands in a crouch on the planks, grinning like the sun just rose."
    },
    {
      say: "ed",
      text: "\"Ed Venture. Lazy V Ranch, up on the high plains. Bungalow five, supposedly. They put the Commons on a beach. A BEACH.\""
    },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["ed"]) s.names["ed"] = "Ed Venture"; if (io && io.popup && !s.flags["met_ed"]) io.popup({ type: 'met', id: "ed", name: "Ed Venture" }); }
    },
    { flag: "met_ed" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_7" },
    {
      say: "nathan",
      text: "\"He's hanging by ONE HAND! Rowan, that's a ranch thing, right? Is that a ranch thing?\"",
      mood: "happy"
    },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_9" },
    { say: "baylee", text: "\"It's a fence thing.\"" },
    { label: "next_9" },
    { label: "end_8" },
    { label: "next_7" },
    { label: "end_6" },
    {
      add: { ferry_talked: 1 }
    },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["ed"] = s.notes["ed"] || []); if (a.indexOf("Grew up on a ranch. Hangs off things. Wants to go everywhere that has a fence round it.") < 0) a.push("Grew up on a ranch. Hangs off things. Wants to go everywhere that has a fence round it."); }
    },
    {
      say: "ed",
      text: "\"Do you know how long it's been since I saw water I couldn't walk across? This is the best thing that ever happened to me. Don't tell my mom, she'll think I've become soft.\""
    },
    { say: "rowan", text: "\"I won't.\"" },
    { say: "ed", text: "\"What's yours?\"" },
    {
      choice: [
        {
          text: "Rowan Vance. I'm in the Commons too, bungalow seven, so two doors down from you. I got in late, so I'm still finding out what's where.",
          goto: "opt_11"
        },
        { text: "Rowan. I'd rather you didn't fall in the sea. I've only just met you.", goto: "opt_12" },
        {
          text: "Rowan Vance. What's the most dangerous place on the island, do you think?",
          goto: "opt_13",
          hint: "Bold"
        }
      ]
    },
    { jump: "choiceend_10" },
    { label: "opt_11" },
    {
      say: "rowan",
      text: "\"Rowan Vance. I'm in the Commons too, bungalow seven, so two doors down from you. I got in late, so I'm still finding out what's where.\""
    },
    { say: "ed", text: "\"Two doors down! Rowan! That's a good name, it goes up and down, like a horse on a hill.\"" },
    { say: "rowan", text: "\"I've never been compared to a horse before.\"" },
    { say: "ed", text: "\"It's the highest compliment I've got!\"" },
    { jump: "choiceend_10" },
    { label: "opt_12" },
    { say: "rowan", text: "\"Rowan. I'd rather you didn't fall in the sea. I've only just met you.\"" },
    { say: "ed", text: "\"Aw, I won't.\"" },
    { text: "He pats the rail as if it were a horse." },
    { say: "ed", text: "\"I've got — I always have a plan. It's a small plan, usually, but it's got steps.\"" },
    { say: "rowan", text: "\"What are the steps?\"" },
    { say: "ed", text: "\"One: don't fall in. Two: if I fall in, swim.\" A beat. \"I haven't worked out three.\"" },
    {
      add: { aff_ed: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ed", n: 1, why: "Worried about him" }); } },
    { jump: "choiceend_10" },
    { label: "opt_13" },
    { say: "rowan", text: "\"Rowan Vance. What's the most dangerous place on the island, do you think?\"" },
    { text: "Ed's whole face lights up like a pinball machine." },
    { say: "ed", text: "\"Okay. Okay okay okay. I've got a MAP. Hang on. Not on me. It's in my bag.\"" },
    {
      say: "ed",
      text: "\"It's got all the forbidden places on it. Volcano rim, ruins field, the north shore, I'm going to go to all of them. All of them! You in?\""
    },
    { say: "rowan", text: "\"I'll think about it.\"" },
    { say: "ed", text: "\"That's a yes in ranch!\"" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["ed"] = s.notes["ed"] || []); if (a.indexOf("Has a map of every dangerous place on the island, and plans to visit them all.") < 0) a.push("Has a map of every dangerous place on the island, and plans to visit them all."); }
    },
    {
      add: { aff_ed: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ed", n: 3, why: "Shared his enthusiasm" }); } },
    { flag: "ed_map_offered" },
    { jump: "choiceend_10" },
    { label: "choiceend_10" },
    { time: 10 },
    { jump: "end_1" },
    { label: "next_2" },
    { when: (s)=>!(!!!s.flags["flag_ed_game"]), jump: "next_16" },
    { text: "Ed has his hat on and his sleeves rolled and a look of bright, unfocused enthusiasm." },
    {
      say: "ed",
      text: "\"Rowan! You want to play? On the rail? I'd do it on the rail, but they say that's against the rules, which is a real shame.\""
    },
    {
      choice: [
        { text: "Sure, let's play. On a bench, with both feet on the ground.", goto: "opt_18" },
        { text: "Maybe later. I want to see the rest of the ship.", goto: "opt_19" },
        { text: "First, tell me about the ranch.", goto: "opt_20", when: (s)=>!!!s.flags["chat_ed_done"] }
      ]
    },
    { jump: "choiceend_17" },
    { label: "opt_18" },
    { say: "rowan", text: "\"Sure, let's play. On a bench, with both feet on the ground.\"" },
    { say: "ed", text: "\"Fine, fine! Both feet! Mostly!\"" },
    {
      duel: "ferry_ed", arena: "schiffsdeck",
      opponent: "ed",
      opponentName: "Ed Venture",
      mustWin: false,
      onWin: [
        {
          say: "ed",
          text: "\"Ha! Whoa! You did a thing with the lightning! I didn't see that thing coming. Is it — would you say it's dangerous? That deck?\""
        },
        {
          add: { aff_ed: 2 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ed", n: 2, why: "Loved the loss" }); } }
      ],
      onLose: [
        {
          say: "ed",
          text: "\"WHOOP! Grab the shiny thing and figure it out on the way down! Good game, Rowan! GOOD game!\""
        },
        {
          add: { aff_ed: 2 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ed", n: 2, why: "Won happily" }); } }
      ]
    },
    { scene: "post_ed" },
    { flag: "flag_ed_game" },
    { time: 25 },
    { jump: "choiceend_17" },
    { label: "opt_19" },
    { say: "rowan", text: "\"Maybe later. I want to see the rest of the ship.\"" },
    { say: "ed", text: "\"Later! Great! Later's my second favorite time!\"" },
    { jump: "choiceend_17" },
    { label: "opt_20" },
    { say: "rowan", text: "\"First, tell me about the ranch.\"" },
    { scene: "chat_ed" },
    { jump: "choiceend_17" },
    { label: "choiceend_17" },
    { jump: "end_15" },
    { label: "next_16" },
    {
      say: "ed",
      text: "\"Rowan! Hey! Did you see the lighthouse? It's real. They keep it lit even in the daytime! I asked the captain! Is that dangerous? Lighting it in the day?\""
    },
    { time: 5 },
    { label: "end_15" },
    { label: "end_1" },
    { when: (s)=>!((!!s.flags["met_ed"]&&!!!s.flags["chat_ed_offered"])), jump: "next_23" },
    { flag: "chat_ed_offered" },
    { scene: "chat_ed" },
    { label: "next_23" },
    { label: "end_22" }
  ]
});

scene("ferry_georgie", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_georgie"]), jump: "next_2" },
    {
      text: "She is sitting on a coil of rope with a deck box held in both hands, in a jacket at least one size too big, its cuffs turned back twice. A dark-purple feather is pinned in her wild black hair."
    },
    { text: "A girl with a camera is orbiting her with great concentration." },
    {
      say: "pippa",
      alias: "Girl with a camera",
      text: "\"Chin up. No — down. No — up again. Look at the volcano like it owes you money.\""
    },
    { text: "The girl on the rope looks at the volcano. It does not owe her money. Her face says so." },
    {
      text: "There is something curiously still about her. It is not calm. It is more the stillness of a small animal that has learned that moving is what gets you noticed."
    },
    { text: "She notices you looking, and goes the color of a tomato." },
    { say: "georgie", alias: "Girl with the plush dragon", text: "\"Sorry. Was I — is this your rope?\"" },
    {
      choice: [
        {
          text: "No, it's not my rope. I'm Rowan, I was only looking at your deck box. Is it a good deck?",
          goto: "opt_4"
        },
        { text: "Please sit wherever you like. I'm Rowan, by the way. Don't mind me.", goto: "opt_5" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"No, it's not my rope. I'm Rowan, I was only looking at your deck box. Is it a good deck?\""
    },
    { say: "georgie", alias: "Girl with the plush dragon", text: "\"Oh. Okay.\"" },
    { text: "She makes herself smaller, and then, quite suddenly, bigger." },
    { say: "georgie", alias: "Girl with the plush dragon", text: "\"It is. It's — yes. It's a very good deck.\"" },
    { say: "georgie", alias: "Girl with the plush dragon", text: "\"I'm Georgie. Sorry. Santa. Georgie Santa.\"" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Please sit wherever you like. I'm Rowan, by the way. Don't mind me.\"" },
    { say: "georgie", alias: "Girl with the plush dragon", text: "\"Okay. Thank you.\"" },
    { text: "She hesitates, plainly deciding whether this is a trick." },
    {
      say: "georgie",
      alias: "Girl with the plush dragon",
      text: "\"Georgie.\" A pause. \"Santa. Georgie Santa. Sorry.\""
    },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["georgie"]) s.names["georgie"] = "Georgie Santa"; if (io && io.popup && !s.flags["met_georgie"]) io.popup({ type: 'met', id: "georgie", name: "Georgie Santa" }); }
    },
    { flag: "met_georgie" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_7" },
    { say: "nathan", text: "\"Is that a DRAGON? On her ARM? Baylee, she's got a dragon on her arm!\"", mood: "grin" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_9" },
    { say: "baylee", text: "\"It's a plush.\"" },
    { label: "next_9" },
    { label: "end_8" },
    { label: "next_7" },
    { label: "end_6" },
    {
      add: { ferry_talked: 1 }
    },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["georgie"] = s.notes["georgie"] || []); if (a.indexOf("Very small, very shy. Holds her deck box in both hands.") < 0) a.push("Very small, very shy. Holds her deck box in both hands."); }
    },
    {
      text: "The girl with the camera lowers it, and gives you a look of frank assessment, as though weighing you for a composition."
    },
    {
      say: "pippa",
      alias: "Girl with a camera",
      text: "\"She's fourteen, you know.\" Quite gently. \"She's allowed to sit on the rope. I've told her. She doesn't believe me.\""
    },
    { say: "georgie", text: "\"…Pippa.\"" },
    { say: "pippa", alias: "Girl with a camera", text: "\"I'm only saying.\"" },
    {
      choice: [
        { text: "\"Is that a dragon on your bag?\"", goto: "opt_11" },
        { text: "Would you like to play a game, Georgie? Nothing riding on it, just for fun.", goto: "opt_12" },
        { text: "Nice to meet you, Georgie. I'll leave you in peace.", goto: "opt_13" }
      ]
    },
    { jump: "choiceend_10" },
    { label: "opt_11" },
    { say: "rowan", text: "\"Is that a dragon on your bag?\"" },
    {
      text: "A green plush dragon hangs from her backpack by one wing, much loved and slightly gray around the edges."
    },
    { say: "georgie", text: "\"Ember.\"" },
    { text: "It is almost a whisper." },
    { say: "georgie", text: "\"She's been to nationals twice. Please don't hold her by the wing.\"" },
    { say: "rowan", text: "\"I won't. She looks like she's seen worse.\"" },
    { say: "georgie", text: "\"She has.\"" },
    { text: "A tiny, startled smile." },
    { say: "georgie", text: "\"…Thank you for asking first.\"" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["georgie"] = s.notes["georgie"] || []); if (a.indexOf("Her green dragon plush is called Ember. Do not hold it by the wing.") < 0) a.push("Her green dragon plush is called Ember. Do not hold it by the wing."); }
    },
    { flag: "georgie_ember" },
    { jump: "choiceend_10" },
    { label: "opt_12" },
    { say: "rowan", text: "\"Would you like to play a game, Georgie? Nothing riding on it, just for fun.\"" },
    { say: "georgie", text: "\"…Yes.\"" },
    { text: "It is almost inaudible. Then, braver:" },
    {
      say: "georgie",
      text: "\"Yes. Please. Not for anything. I don't — I'm not allowed to play for anything. But yes.\""
    },
    { flag: "georgie_game_asked" },
    {
      add: { aff_georgie: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "georgie", n: 2, why: "Asked for a game" }); } },
    { jump: "georgie_game" },
    { jump: "choiceend_10" },
    { label: "opt_13" },
    { say: "rowan", text: "\"Nice to meet you, Georgie. I'll leave you in peace.\"" },
    { say: "georgie", text: "\"Nice to — yes. You too. Sorry.\"" },
    { say: "pippa", text: "\"She means it. She says 'sorry' when she means thank you.\"" },
    { say: "georgie", text: "\"Pippa!\"" },
    { jump: "choiceend_10" },
    { label: "choiceend_10" },
    { time: 8 },
    { jump: "end_1" },
    { label: "next_2" },
    { when: (s)=>!(!!s.flags["flag_georgie_played"]), jump: "next_16" },
    {
      text: "Georgie is back to holding her deck box with both hands. The camera girl has moved on to somebody else's elbow."
    },
    { say: "georgie", text: "\"Hi, Rowan.\"" },
    { when: (s)=>!(!!!s.flags["chat_georgie_done"]), jump: "next_18" },
    {
      choice: [
        { text: "May I ask you something? Only if you don't mind.", goto: "opt_20" },
        { text: "Smile and let her be.", goto: "opt_21" }
      ]
    },
    { jump: "choiceend_19" },
    { label: "opt_20" },
    { say: "rowan", text: "\"May I ask you something? Only if you don't mind.\"" },
    { scene: "chat_georgie" },
    { jump: "choiceend_19" },
    { label: "opt_21" },
    { jump: "choiceend_19" },
    { label: "choiceend_19" },
    { label: "next_18" },
    { label: "end_17" },
    { end: true },
    { label: "next_16" },
    { label: "end_15" },
    { label: "georgie_game" },
    { when: (s)=>!(!!!s.flags["flag_georgie_played"]), jump: "next_23" },
    { text: "You find a flat bit of deck. She opens her box with enormous care, as if the cards might wake." },
    {
      choice: [
        { text: "Play her.", goto: "opt_25" },
        { text: "Tell her you would rather wait.", goto: "opt_26" }
      ]
    },
    { jump: "choiceend_24" },
    { label: "opt_25" },
    { say: "georgie", text: "\"Thank you for the game.\"" },
    {
      duel: "ferry_georgie", arena: "schiffsdeck",
      opponent: "georgie",
      opponentName: "Georgie Santa",
      mustWin: false,
      onWin: [
        { text: "Georgie stares at the board for a long time, completely still." },
        {
          say: "georgie",
          text: "\"…You didn't attack on turn three. I thought you'd attack on turn three.\" A pause. \"I was really scared you'd notice that I had nothing.\""
        },
        { say: "rowan", text: "\"I noticed on turn four.\"" },
        {
          say: "georgie",
          text: "\"That's — that's when it stopped working.\" A tiny wondering smile. \"Good game. Really good game.\""
        },
        {
          add: { aff_georgie: 4 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "georgie", n: 4, why: "Beat her fairly" }); } },
        { flag: "beat_georgie" }
      ],
      onLose: [
        {
          say: "georgie",
          text: "\"In response, I hatch.\" Quietly. Then, very small: \"…That's your last Hero. Good game.\""
        },
        { say: "georgie", text: "\"Sorry.\"" },
        { say: "rowan", text: "\"For what?\"" },
        { say: "georgie", text: "\"For winning. I always say it. I can't stop.\"" },
        {
          add: { aff_georgie: 3 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "georgie", n: 3, why: "Played well" }); } }
      ]
    },
    { scene: "post_georgie" },
    { flag: "flag_georgie_played" },
    { time: 25 },
    { jump: "choiceend_24" },
    { label: "opt_26" },
    { say: "rowan", text: "\"Not right now. I'd love a game later, though, if that's all right.\"" },
    { say: "georgie", text: "\"Okay. It's fine.\"" },
    { end: true },
    { jump: "choiceend_24" },
    { label: "choiceend_24" },
    { label: "next_23" },
    { label: "end_22" },
    { label: "end_1" },
    {
      when: (s)=>!(((!!s.flags["met_georgie"]&&!!!s.flags["chat_georgie_offered"])&&!!!s.flags["flag_georgie_played"])),
      jump: "next_28"
    },
    { flag: "chat_georgie_offered" },
    { scene: "chat_georgie" },
    { label: "next_28" },
    { label: "end_27" }
  ]
});

scene("ferry_pippa", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_pippa"]), jump: "next_2" },
    {
      text: "A girl with a heavy old film camera hung round her neck is crouched on the deck, taking a picture of absolutely nothing."
    },
    {
      text: "Strawberry-orange hair sticks up at the crown. There is a yellow bow tie under her chin and freckles on every visible surface. She is crouched at a very odd angle, like a heron deciding about a fish."
    },
    { text: "The camera clicks. She waits, as if for the light to answer. It does not. She clicks again." },
    {
      say: "pippa",
      alias: "Girl with a camera",
      text: "\"Hang on — don't move — okay. Sorry. You were looking at the island with your hand on your jacket pocket. That's the shot. I got it.\""
    },
    {
      choice: [
        { text: "I'm sorry, what shot? I'm Rowan, and I didn't know I was being photographed.", goto: "opt_4" },
        { text: "Did you just take my picture? Do I get to see it, at least?", goto: "opt_5" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"I'm sorry, what shot? I'm Rowan, and I didn't know I was being photographed.\"" },
    { say: "pippa", alias: "Girl with a camera", text: "\"Light. Foreground. You were backlit. Good, actually.\"" },
    { text: "She lowers the camera and, for the first time, looks at you without a lens in the way." },
    {
      say: "pippa",
      alias: "Girl with a camera",
      text: "\"Pippa Lund. I'm the photographer. Nobody asked me to be. I just got here first.\""
    },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Did you just take my picture? Do I get to see it, at least?\"" },
    {
      say: "pippa",
      alias: "Girl with a camera",
      text: "\"Later! It's film. I'll develop it in a week. You'll hate it. It'll be perfect.\""
    },
    { text: "She lowers the camera." },
    { say: "pippa", alias: "Girl with a camera", text: "\"Pippa Lund. Photographer, by default.\"" },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["pippa"]) s.names["pippa"] = "Pippa Lund"; if (io && io.popup && !s.flags["met_pippa"]) io.popup({ type: 'met', id: "pippa", name: "Pippa Lund" }); }
    },
    { flag: "met_pippa" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_7" },
    { say: "nathan", text: "\"Take MY picture! Take Baylee's! He's got a very big face for it!\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_9" },
    { say: "baylee", text: "\"…No.\"" },
    { label: "next_9" },
    { label: "end_8" },
    { label: "next_7" },
    { label: "end_6" },
    {
      add: { ferry_talked: 1 }
    },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["pippa"] = s.notes["pippa"] || []); if (a.indexOf("The photographer. Shoots on film.") < 0) a.push("The photographer. Shoots on film."); }
    },
    {
      choice: [
        {
          text: "Rowan Vance. I only came aboard in a hurry, so I'm not wearing the jacket they sent everybody else.",
          goto: "opt_11"
        },
        { text: "Is that an old film camera? I didn't think anybody still shot on film.", goto: "opt_12" },
        { text: "\"Do you always shoot strangers without asking?\"", goto: "opt_13" }
      ]
    },
    { jump: "choiceend_10" },
    { label: "opt_11" },
    {
      say: "rowan",
      text: "\"Rowan Vance. I only came aboard in a hurry, so I'm not wearing the jacket they sent everybody else.\""
    },
    { when: (s)=>!(!!s.flags["ship_knows_wildcard"]), jump: "next_15" },
    {
      say: "pippa",
      text: "\"Vance! The Wildcard. Your name's on the list at the wheelhouse door. In ink. Very dramatic.\""
    },
    { say: "rowan", text: "\"Is everyone going to say that?\"" },
    { say: "pippa", text: "\"Probably. Hope not. Might be sort of nice.\"" },
    { jump: "end_14" },
    { label: "next_15" },
    { say: "pippa", text: "\"Vance. Rowan Vance.\"" },
    { text: "She says it like a caption." },
    {
      say: "pippa",
      text: "\"That'll be on the list at the wheelhouse door. I've been reading it. There's one name in ink and I think I've just found it.\""
    },
    { say: "rowan", text: "\"…You may have.\"" },
    { say: "pippa", text: "\"I'm good at finding the thing in a picture that doesn't match.\"" },
    { flag: "told_wildcard" },
    { label: "end_14" },
    {
      add: { aff_pippa: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "pippa", n: 1, why: "Offered his name" }); } },
    { jump: "choiceend_10" },
    { label: "opt_12" },
    { say: "rowan", text: "\"Is that an old film camera? I didn't think anybody still shot on film.\"" },
    { say: "pippa", text: "\"Film is the only honest thing left.\"" },
    { text: "She turns it so you can see the dented brass." },
    {
      say: "pippa",
      text: "\"You can't delete it. You get one frame, and you have to be sorry about it afterwards if it's bad.\""
    },
    { say: "pippa", text: "\"It was my aunt's. It has a light leak in the corner. I think it gives them character.\"" },
    { say: "rowan", text: "\"Do you always shoot people without asking?\"" },
    {
      say: "pippa",
      text: "\"Only the ones who hold still.\" A beat. \"You did, actually. Quite well. Nobody's ever held that still for me.\""
    },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["pippa"] = s.notes["pippa"] || []); if (a.indexOf("The camera was her aunt's. Everything she shoots is one frame, no deleting.") < 0) a.push("The camera was her aunt's. Everything she shoots is one frame, no deleting."); }
    },
    {
      add: { aff_pippa: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "pippa", n: 2, why: "Asked about her camera" }); }
    },
    { flag: "pippa_film" },
    { jump: "choiceend_10" },
    { label: "opt_13" },
    { say: "rowan", text: "\"Do you always shoot strangers without asking?\"" },
    { say: "pippa", text: "\"Only the ones that hold still. Which — you did, actually. Quite well.\"" },
    {
      say: "pippa",
      text: "\"Nobody's ever held that still for me. I think it's the jacket. It makes you look like you're waiting for a verdict.\""
    },
    { say: "rowan", text: "\"I don't have a jacket.\"" },
    { say: "pippa", text: "\"Exactly. That's the picture.\"" },
    {
      add: { aff_pippa: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "pippa", n: 1, why: "Held still" }); } },
    { jump: "choiceend_10" },
    { label: "choiceend_10" },
    { time: 8 },
    { jump: "end_1" },
    { label: "next_2" },
    {
      say: "pippa",
      text: "\"Hang on — hang on —\" She lifts the camera, clicks. \"Sorry. Habit. How's the crossing?\""
    },
    { time: 5 },
    { when: (s)=>!(!!!s.flags["chat_pippa_done"]), jump: "next_19" },
    {
      choice: [
        { text: "Could I ask you something, while you're not shooting?", goto: "opt_21" },
        { text: "Nod and move on.", goto: "opt_22" }
      ]
    },
    { jump: "choiceend_20" },
    { label: "opt_21" },
    { say: "rowan", text: "\"Could I ask you something, while you're not shooting?\"" },
    { scene: "chat_pippa" },
    { jump: "choiceend_20" },
    { label: "opt_22" },
    { jump: "choiceend_20" },
    { label: "choiceend_20" },
    { label: "next_19" },
    { label: "end_18" },
    { label: "end_1" },
    {
      when: (s)=>!(((!!s.flags["met_pippa"]&&!!s.flags["found_lenscap"])&&!!!s.flags["lenscap_returned"])),
      jump: "next_24"
    },
    {
      choice: [
        { text: "Give Pippa the lens cap you found.", goto: "opt_26" },
        { text: "Keep it a little longer.", goto: "opt_27" }
      ]
    },
    { jump: "choiceend_25" },
    { label: "opt_26" },
    { say: "pippa", text: "\"My — oh, my CAP! It was in the — I have been using a sock!\"" },
    { text: "She presses it to her chest, then, quickly, onto the lens." },
    {
      say: "pippa",
      text: "\"Click. Home. Where did you — never mind, don't tell me, I'll want it to be a mystery.\""
    },
    { say: "pippa", text: "\"You get a photograph. A good one. I'll have it by the end of the week.\"" },
    { item: "Pippa's lens cap", n: -1 },
    { flag: "lenscap_returned" },
    { flag: "pippa_photo_promised" },
    { coins: 5 },
    {
      add: { aff_pippa: 4 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "pippa", n: 4, why: "Returned her lens cap" }); }
    },
    { jump: "choiceend_25" },
    { label: "opt_27" },
    { jump: "choiceend_25" },
    { label: "choiceend_25" },
    { label: "next_24" },
    { label: "end_23" },
    { when: (s)=>!((!!s.flags["met_pippa"]&&!!!s.flags["chat_pippa_offered"])), jump: "next_29" },
    { flag: "chat_pippa_offered" },
    { scene: "chat_pippa" },
    { label: "next_29" },
    { label: "end_28" }
  ]
});

scene("ferry_mikoto", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_mikoto"]), jump: "next_2" },
    { text: "A thin boy in round glasses is addressing a gull." },
    {
      text: "The gull has his sandwich. It sits on the rail, delicately lifting a corner of bread, while the boy holds out both hands as if to calm a small child."
    },
    {
      say: "mikoto",
      alias: "Apologetic boy",
      text: "\"I'm sorry. I'm so sorry. It's just — that was my lunch. That was — I'm not angry. I just — sorry.\""
    },
    { text: "The gull eats the sandwich." },
    { say: "mikoto", alias: "Apologetic boy", text: "\"…Sorry.\"" },
    { text: "He notices you and laughs, a high, helpless giggle that stops as quickly as it started." },
    {
      say: "mikoto",
      alias: "Apologetic boy",
      text: "\"Sorry! I'm Mikoto. I laugh when I'm frightened. It isn't funny. I know it isn't funny.\""
    },
    {
      choice: [
        { text: "It's all right, really. I'm Rowan. And I think the gull won that one fair and square.", goto: "opt_4" },
        { text: "\"Don't apologize to the gull. I'm Rowan. Are you all right?\"", goto: "opt_5" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"It's all right, really. I'm Rowan. And I think the gull won that one fair and square.\"" },
    { say: "mikoto", alias: "Apologetic boy", text: "\"She did. She really did.\"" },
    { text: "A breathless little laugh, and then, mercifully, a genuine smile." },
    {
      say: "mikoto",
      alias: "Apologetic boy",
      text: "\"She's called Mrs. Pemberton. I decided. She's very good at what she does.\""
    },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Don't apologize to the gull. I'm Rowan. Are you all right?\"" },
    { say: "mikoto", alias: "Apologetic boy", text: "\"Oh — yes. No. A bit. I'm — thank you for asking, nobody asks.\"" },
    {
      say: "mikoto",
      alias: "Apologetic boy",
      text: "\"It's a very big boat. And a very big sea. And I've made a list of everything that could happen, and so far, three of the things have.\""
    },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["mikoto"]) s.names["mikoto"] = "Mikoto"; if (io && io.popup && !s.flags["met_mikoto"]) io.popup({ type: 'met', id: "mikoto", name: "Mikoto" }); }
    },
    { flag: "met_mikoto" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_7" },
    { say: "nathan", text: "\"He apologized to a GULL!\"", mood: "laughing" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_9" },
    { say: "baylee", text: "\"I would have too. It was a big gull.\"" },
    { label: "next_9" },
    { label: "end_8" },
    { label: "next_7" },
    { label: "end_6" },
    {
      add: { ferry_talked: 1 }
    },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["mikoto"] = s.notes["mikoto"] || []); if (a.indexOf("Laughs when frightened. Keeps lists. Gives everyone a nickname.") < 0) a.push("Laughs when frightened. Keeps lists. Gives everyone a nickname."); }
    },
    { when: (s)=>!(!!s.flags["ship_knows_wildcard"]), jump: "next_11" },
    {
      say: "mikoto",
      text: "\"You're — oh. You're the one with the — Nathan told me everything. Wildcard. Rowan. Is it all right if I call you Row-Row? I won't. I'll ask first. May I?\""
    },
    { jump: "end_10" },
    { label: "next_11" },
    {
      say: "mikoto",
      text: "\"Rowan. That's a nice name. It sounds like a bird. Would it be all right — would you mind if I gave you a nickname? I won't. I'll ask first. May I?\""
    },
    { label: "end_10" },
    {
      choice: [
        { text: "\"Sure. Row-Row is fine.\"", goto: "opt_14" },
        {
          text: "I'd rather keep it as Rowan, thanks. Maybe you can try again once we know each other better.",
          goto: "opt_15"
        },
        { text: "Offer to buy him a replacement sandwich.", goto: "opt_16" }
      ]
    },
    { jump: "choiceend_13" },
    { label: "opt_14" },
    { say: "rowan", text: "\"Sure. Row-Row is fine.\"" },
    { say: "mikoto", text: "\"Row-Row!\"" },
    {
      text: "A brilliant smile breaks over his whole face, and he claps a hand to his mouth as though it might get out."
    },
    { say: "mikoto", text: "\"Oh, that's — thank you! I'll try not to — I'll use it sparingly! Like a good candle!\"" },
    {
      add: { aff_mikoto: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "mikoto", n: 3, why: "Allowed the nickname" }); }
    },
    { flag: "mikoto_rowrow" },
    { jump: "choiceend_13" },
    { label: "opt_15" },
    {
      say: "rowan",
      text: "\"I'd rather keep it as Rowan, thanks. Maybe you can try again once we know each other better.\""
    },
    { say: "mikoto", text: "\"Rowan. Of course. Rowan.\"" },
    { text: "A tiny nod. He takes a notebook out of his pocket and writes something in it, very carefully." },
    { say: "mikoto", text: "\"Sorry. I'll remember. I've written it down.\"" },
    { say: "rowan", text: "\"What did you write?\"" },
    { say: "mikoto", text: "\"'Rowan. Not Row-Row. Yet.'\"" },
    { text: "A small, hopeful look over the rim of the glasses." },
    { say: "mikoto", text: "\"I've put the 'yet' in brackets.\"" },
    {
      add: { aff_mikoto: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "mikoto", n: 1, why: "Respectful" }); } },
    { jump: "choiceend_13" },
    { label: "opt_16" },
    { say: "rowan", text: "\"Let me get you another lunch. There's a galley hatch downstairs.\"" },
    { say: "mikoto", text: "\"Oh — I couldn't — oh, would you?\"" },
    { text: "He looks at you as if you had offered him a kidney." },
    { text: "You find him one at the lounge hatch later; it costs three Smug Coins and a lot of his gratitude." },
    { coins: -3 },
    {
      add: { aff_mikoto: 4 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "mikoto", n: 4, why: "Bought him lunch" }); } },
    { flag: "mikoto_sandwich" },
    { jump: "choiceend_13" },
    { label: "choiceend_13" },
    { time: 8 },
    { jump: "end_1" },
    { label: "next_2" },
    { when: (s)=>!(!!!s.flags["flag_mikoto_game"]), jump: "next_19" },
    {
      say: "mikoto",
      text: "\"Rowan! Hi. Hello. Would you — would you like a game? You don't have to. I'll understand. I'm a bit — I'll apologize all the way through.\""
    },
    {
      choice: [
        { text: "\"Sure, let's play. I'd like that.\"", goto: "opt_21" },
        { text: "Maybe on the island, once I've got my bearings.", goto: "opt_22" }
      ]
    },
    { jump: "choiceend_20" },
    { label: "opt_21" },
    { say: "rowan", text: "\"Sure, let's play. I'd like that.\"" },
    { say: "mikoto", text: "\"Oh! Oh good. Oh no. I mean — good! I'll — sorry!\"" },
    {
      duel: "ferry_mikoto",
      opponent: "mikoto",
      opponentName: "Mikoto Yamaguchi",
      mustWin: false,
      onWin: [
        {
          say: "mikoto",
          text: "\"Sorry — sorry — you beat me — that's fine — that's what's supposed to happen — sorry — they get up again, you see. The skeletons. Nothing's ever properly finished.\""
        },
        {
          add: { aff_mikoto: 2 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "mikoto", n: 2, why: "Enjoyed the game" }); } }
      ],
      onLose: [
        {
          say: "mikoto",
          text: "\"I won? I'm sorry! I didn't — I'm — oh, I'm so sorry!\" He laughs, stops, laughs again. \"That was wonderful. Sorry.\""
        },
        {
          add: { aff_mikoto: 2 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "mikoto", n: 2, why: "Played with him" }); } }
      ]
    },
    { scene: "post_mikoto" },
    { flag: "flag_mikoto_game" },
    { time: 25 },
    { jump: "choiceend_20" },
    { label: "opt_22" },
    { say: "rowan", text: "\"Maybe on the island, once I've got my bearings.\"" },
    { say: "mikoto", text: "\"Of course. Of course. Sorry. On the island.\"" },
    { jump: "choiceend_20" },
    { label: "choiceend_20" },
    { jump: "end_18" },
    { label: "next_19" },
    { say: "mikoto", text: "\"Rowan! Hello. The gull's still looking at me. I think she wants dessert.\"" },
    { time: 5 },
    { when: (s)=>!(!!!s.flags["chat_mikoto_done"]), jump: "next_25" },
    {
      choice: [
        { text: "Do you mind if I ask you a few things? Only if it's all right.", goto: "opt_27" },
        { text: "Leave him to his gull.", goto: "opt_28" }
      ]
    },
    { jump: "choiceend_26" },
    { label: "opt_27" },
    { say: "rowan", text: "\"Do you mind if I ask you a few things? Only if it's all right.\"" },
    { scene: "chat_mikoto" },
    { jump: "choiceend_26" },
    { label: "opt_28" },
    { jump: "choiceend_26" },
    { label: "choiceend_26" },
    { label: "next_25" },
    { label: "end_24" },
    { label: "end_18" },
    { label: "end_1" },
    {
      when: (s)=>!(((!!s.flags["met_mikoto"]&&!!!s.flags["chat_mikoto_offered"])&&!!!s.flags["flag_mikoto_game"])),
      jump: "next_30"
    },
    { flag: "chat_mikoto_offered" },
    { scene: "chat_mikoto" },
    { label: "next_30" },
    { label: "end_29" }
  ]
});

})(defineWorld,defineScene);</script>