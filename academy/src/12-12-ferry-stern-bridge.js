<script>/* 12-12-ferry-stern-bridge.js */
(function(world,scene){// GENERIERT von campaign/tools/build.js aus src/12-ferry-stern-bridge.pps — nicht von Hand ändern.
scene("stern_first", {
  once: true,
  background: "ferry_stern",
  steps: [
    {
      text: "You follow the side deck aft past the funnel, which breathes warmth over your shoulder like a large, sleeping animal. And then the noise falls away."
    },
    { text: "The open after deck: a long white wake running back to an empty horizon, gulls riding the air above the flagstaff, a wire luggage cage stacked to the top with trunks." },
    { text: "One bench stands dry under a blue-and-white striped awning, a lifebuoy hung on the rail beside it. The rest of the planking shines with spray." },
    { text: "It is quieter here than forward. The mainland is gone." },
    { show: "marit" },
    { text: "Half a dozen people are scattered across the deck, each in their own small piece of calm, and none of them is quarreling with anybody. A girl is reciting to the gulls." },
    LEARN("marit_x_declaims"),
    { show: ["ashton", "victoria"] },
    { text: "A boy is standing very nobly at the rail holding a rose. Beside the cage, a very still girl in a ruffled dress sits alone under a parasol." },
    LEARN("ashton_1", "victoria_1"),
    { think: "So this is where people go who want to meet each other." },
    { time: 3 }
  ]
});

scene("stern_wake", {
  steps: [
    {
      text: "The wake is a long white seam, stitched behind the ship and closing as it goes. Gulls ride the air above it with their wings fixed, barely moving. They watch the water like accountants."
    },
    {
      text: "You stand at the rail with the wind behind you and say nothing to anyone. It is, you realize, the longest you have been quiet since you got on the boat."
    },
    { think: "Nobody is looking at me. Nobody is waiting for me to do anything." },
    { text: "It feels, for a moment, like a gift." },
    { when: (s)=>!(!!!s.flags["found_lenscap"]), jump: "next_2" },
    {
      text: "Something small and round has rolled into the corner by the scuppers and is rattling there with every swell. A black lens cap, with a name scratched inside it in careful capitals: LUND P."
    },
    LEARN("pippa_x_camera"),
    { think: "Somebody on this ship is going to be very unhappy about this." },
    { item: "Pippa's lens cap" },
    { flag: "found_lenscap" },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_4" },
    {
      say: "nathan",
      text: "\"Look at the GULLS. That one is staring at me. Baylee, it's staring at me!\"",
      mood: "happy"
    },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_6" },
    { say: "baylee", text: "\"It wants your sandwich.\"" },
    { say: "nathan", text: "\"I haven't GOT a sandwich!\"", mood: "grin" },
    { say: "baylee", text: "\"It doesn't know that.\"" },
    { label: "next_6" },
    { label: "end_5" },
    { label: "next_4" },
    { label: "end_3" },
    { time: 8 }
  ]
});

scene("stern_cage", {
  steps: [
    {
      text: "The luggage cage is a wire pen stacked to the top with trunks, duffels, and one inexplicable tuba. Every item has a paper label tied to it, handwritten."
    },
    { text: "You read some. HALVORSEN B. — FRAGILE (a very large hard case that you suspect holds nothing breakable at all)." },
    { text: "WHISPER N. — OPEN ME AND DIE (a battered duffel, with a smaller, tidier label beneath that says in another hand: *please don't*). CAPULET V. — HANDLE WITH GRACE. LUND P. — CAMERA, DON'T. THANA O. — one small bag, tied twice." },
    LEARN("nathan_x_duffel_label", "pippa_x_camera", "livvie_x_one_small_bag"),
    {
      text: "At the bottom of the pile, sagging, you find your own duffel. The label says, in Aunt Dee's handwriting: ROWAN — CALL HER WHEN YOU LAND."
    },
    { think: "I will. I will call her the minute I know what to say." },
    { flag: "found_duffel" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_2" },
    { say: "nathan", text: "\"Which one is ours? Is it that one? Baylee, is that our one?\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_4" },
    { say: "baylee", text: "\"No.\"" },
    { label: "next_4" },
    { label: "end_3" },
    { label: "next_2" },
    { label: "end_1" },
    { time: 5 }
  ]
});

scene("ferry_jessica", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_jessica"]), jump: "next_2" },
    {
      text: "Beside a crewman's trolley stacked with three leather caskets, a beautiful girl sits with one ringed hand resting on the smallest."
    },
    {
      text: "Long golden curls under a small gold coronet set with a red stone and a blue one, blue eyes, a small beauty mark under the left."
    },
    {
      text: "A fine gold chain at her throat with a small swallow charm on it, chosen fresh this morning and worn as if it were nothing. Rings on three fingers, each of them a different stone."
    },
    {
      text: "A mild, patient look on her face, the look of someone who has been approached by a great many people with a great many lines."
    },
    {
      text: "She has, you notice, a very particular way of sitting: perfectly upright, perfectly still, her ankles crossed, as though a portrait were being painted and the artist had warned her not to blink."
    },
    { text: "She is not looking at you. She has, however, noticed you crossing the deck." },
    {
      choice: [
        {
          text: "Hello. I'm Rowan. I wanted to say it properly, because nobody else seems to have crossed the deck.",
          goto: "opt_4",
          hint: "Plain"
        },
        {
          text: "\"Those caskets look like they hold either jewels or a very elegant corpse.\"",
          goto: "opt_5",
          hint: "Line"
        },
        {
          text: "\"Forgive me, but the sea has never looked less beautiful than it does next to you.\"",
          goto: "opt_6",
          hint: "Cheesy"
        }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"Hello. I'm Rowan. I wanted to say it properly, because nobody else seems to have crossed the deck.\""
    },
    { say: "jessica", alias: "Girl with the caskets", text: "\"Hello.\"" },
    { text: "She looks up. A small, real smile, like a candle catching." },
    {
      say: "jessica",
      alias: "Girl with the caskets",
      text: "\"That's the first time this morning anyone has crossed the deck to say that and nothing else.\""
    },
    {
      say: "jessica",
      alias: "Girl with the caskets",
      text: "\"Jessica Montclair. I would shake your hand, but I do not take my hand off these.\""
    },
    { text: "A tilt of the head at the caskets." },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["jessica"]) s.names["jessica"] = "Jessica Montclair"; if (io && io.popup && !s.flags["met_jessica"]) io.popup({ type: 'met', id: "jessica", name: "Jessica Montclair" }); }
    },
    { flag: "met_jessica" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_8" },
    {
      say: "nathan",
      text: "\"Rowan, she's like a museum. A walking, talking, very expensive museum. I'm scared of her and I want her to like me.\"",
      mood: "happy"
    },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_10" },
    { say: "baylee", text: "\"Then be quiet.\"" },
    { say: "nathan", text: "\"I AM being quiet! This is my quiet!\"", mood: "grin" },
    { label: "next_10" },
    { label: "end_9" },
    { label: "next_8" },
    { label: "end_7" },
    { flag: "jessica_plain" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Those caskets look like they hold either jewels or a very elegant corpse.\"" },
    { say: "jessica", alias: "Girl with the caskets", text: "\"How lovely.\"" },
    { text: "It is a very warm, very final phrase." },
    {
      say: "jessica",
      alias: "Girl with the caskets",
      text: "\"Those are my jewels. Not the corpses you were about to suggest.\""
    },
    { say: "jessica", alias: "Girl with the caskets", text: "\"Jessica Montclair.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["jessica"]) s.names["jessica"] = "Jessica Montclair"; if (io && io.popup && !s.flags["met_jessica"]) io.popup({ type: 'met', id: "jessica", name: "Jessica Montclair" }); }
    },
    { flag: "met_jessica" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_12" },
    {
      say: "nathan",
      text: "\"Rowan, she's like a museum. A walking, talking, very expensive museum. I'm scared of her and I want her to like me.\"",
      mood: "happy"
    },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_14" },
    { say: "baylee", text: "\"Then be quiet.\"" },
    { say: "nathan", text: "\"I AM being quiet! This is my quiet!\"", mood: "grin" },
    { label: "next_14" },
    { label: "end_13" },
    { label: "next_12" },
    { label: "end_11" },
    {
      add: { aff_jessica: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "jessica", n: 1, why: "Made a joke" }); } },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"Forgive me, but the sea has never looked less beautiful than it does next to you.\"" },
    { say: "jessica", alias: "Girl with the caskets", text: "\"Ah.\"" },
    { text: "A gracious, faintly sorrowful lift of the brow." },
    {
      say: "jessica",
      alias: "Girl with the caskets",
      text: "\"I have been addressed that way four times this morning. By the same boy. You are, I think, an imitation, and I am not sure how I feel about that.\""
    },
    { say: "jessica", alias: "Girl with the caskets", text: "\"Jessica Montclair.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["jessica"]) s.names["jessica"] = "Jessica Montclair"; if (io && io.popup && !s.flags["met_jessica"]) io.popup({ type: 'met', id: "jessica", name: "Jessica Montclair" }); }
    },
    { flag: "met_jessica" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_16" },
    {
      say: "nathan",
      text: "\"Rowan, she's like a museum. A walking, talking, very expensive museum. I'm scared of her and I want her to like me.\"",
      mood: "happy"
    },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_18" },
    { say: "baylee", text: "\"Then be quiet.\"" },
    { say: "nathan", text: "\"I AM being quiet! This is my quiet!\"", mood: "grin" },
    { label: "next_18" },
    { label: "end_17" },
    { label: "next_16" },
    { label: "end_15" },
    {
      add: { aff_jessica: -2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "jessica", n: -2, why: "Used a line" }); } },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    {
      add: { ferry_talked: 1 }
    },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["jessica"] = s.notes["jessica"] || []); if (a.indexOf("Gracious and formal. Travels with three caskets of jewelry.") < 0) a.push("Gracious and formal. Travels with three caskets of jewelry."); }
    },
    { when: (s)=>!(!!s.flags["jessica_plain"]), jump: "next_20" },
    { say: "jessica", text: "\"Where are you going to be living?\"" },
    { say: "rowan", text: "\"The Commons. Bungalow seven.\"" },
    {
      say: "jessica",
      text: "\"Spectral Tower. I have a room on the second floor, apparently. With a view of the volcano.\""
    },
    { text: "A small, wry shrug." },
    { say: "jessica", text: "\"Nobody has told me yet whether I am meant to find that pleasant.\"" },
    { say: "rowan", text: "\"Do you?\"" },
    { say: "jessica", text: "\"I find it very large. I find that I may like it, in time.\"" },
    { text: "She looks at the island for a moment." },
    { say: "jessica", text: "\"It is nice to be asked.\"" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["jessica"] = s.notes["jessica"] || []); if (a.indexOf("Staying in the Spectral Tower, second floor, with a view of the volcano.") < 0) a.push("Staying in the Spectral Tower, second floor, with a view of the volcano."); }
    },
    { jump: "end_19" },
    { label: "next_20" },
    {
      say: "jessica",
      text: "\"You must forgive me. I am not accustomed to being spoken to without an introduction. It is an old habit.\""
    },
    { say: "rowan", text: "\"I'm sorry.\"" },
    {
      say: "jessica",
      text: "\"Do not be. It is a good habit to be broken of.\" She says it very lightly. \"It is just that it has been a long morning of lines.\""
    },
    { label: "end_19" },
    { time: 8 },
    { jump: "end_1" },
    { label: "next_2" },
    { when: (s)=>!(!!!s.flags["jessica_game_after_docks"]), jump: "next_24" },
    { say: "jessica", text: "\"Do sit.\"" },
    {
      choice: [
        {
          text: "\"May I keep you company for a while? I'm not much of a talker, but I'd like to hear about your crossing.\"",
          goto: "opt_26"
        },
        {
          text: "Would you like a game after all? I'll understand if the answer is still no.",
          goto: "opt_27",
          hint: "She declined earlier"
        },
        {
          text: "May I ask you a few things, if you've the patience?",
          goto: "opt_28",
          when: (s)=>!!!s.flags["chat_jessica_done"]
        },
        { text: "Excuse yourself.", goto: "opt_29" }
      ]
    },
    { jump: "choiceend_25" },
    { label: "opt_26" },
    {
      say: "rowan",
      text: "\"May I keep you company for a while? I'm not much of a talker, but I'd like to hear about your crossing.\""
    },
    {
      text: "For a few minutes the two of you watch the wake. She asks you real questions, and waits for the answers. It is an odd and pleasant feeling, like being held in warm light."
    },
    {
      say: "jessica",
      text: "\"I don't chase, Rowan. It isn't pride. It's that I should like to know someone crossed the room on purpose.\""
    },
    {
      add: { aff_jessica: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "jessica", n: 2, why: "Stayed to talk" }); } },
    { time: 15 },
    { jump: "choiceend_25" },
    { label: "opt_27" },
    { say: "rowan", text: "\"Would you like a game after all? I'll understand if the answer is still no.\"" },
    {
      say: "jessica",
      text: "\"On a boat? With my caskets in the way?\" A gracious headshake. \"After we dock. If you remember to ask me then.\""
    },
    { flag: "jessica_game_after_docks" },
    { jump: "choiceend_25" },
    { label: "opt_28" },
    { say: "rowan", text: "\"May I ask you a few things, if you've the patience?\"" },
    { scene: "chat_jessica" },
    { jump: "choiceend_25" },
    { label: "opt_29" },
    { say: "jessica", text: "\"Of course. Go and cross some other deck.\"" },
    { jump: "choiceend_25" },
    { label: "choiceend_25" },
    { jump: "end_23" },
    { label: "next_24" },
    { say: "jessica", text: "\"Rowan.\"" },
    { time: 3 },
    { label: "end_23" },
    { label: "end_1" },
    { when: (s)=>!((!!s.flags["met_jessica"]&&!!!s.flags["chat_jessica_offered"])), jump: "next_32" },
    { flag: "chat_jessica_offered" },
    { scene: "chat_jessica" },
    { label: "next_32" },
    { label: "end_31" }
  ]
});

scene("ferry_ashton", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_ashton"]), jump: "next_2" },
    {
      text: "A tall, slim boy with violet hair swept up into one smooth dome stands very nobly at the rail, holding a single rose by the stem. His other hand is turning a thorn between finger and thumb."
    },
    { text: "He is trying one line after another. Not one of them is working." },
    {
      say: "ashton",
      alias: "Boy with a rose",
      text: "\"A rose for the lady, and my condolences to every man she met before me.\""
    },
    { text: "The lady in question, thirty feet away, is looking at the sea." },
    { say: "ashton", alias: "Boy with a rose", text: "\"Ah. An audience.\"" },
    {
      text: "He swings round, seeing you for the first time, with the dazzling, wounded ease of a man who has not noticed he is wounded."
    },
    {
      say: "ashton",
      alias: "Boy with a rose",
      text: "\"Ashton Beaumont-Lyle. You'll know the name. If you don't, nobody does.\""
    },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["ashton"]) s.names["ashton"] = "Ashton Beaumont-Lyle"; if (io && io.popup && !s.flags["met_ashton"]) io.popup({ type: 'met', id: "ashton", name: "Ashton Beaumont-Lyle" }); }
    },
    { flag: "met_ashton" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_4" },
    {
      say: "nathan",
      text: "\"Rowan! He's got a ROSE! A real one! And he took the thorns off himself, I SAW!\"",
      mood: "happy"
    },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_6" },
    { say: "baylee", text: "\"That's a skill.\"" },
    { label: "next_6" },
    { label: "end_5" },
    { label: "next_4" },
    { label: "end_3" },
    {
      add: { ferry_talked: 1 }
    },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["ashton"] = s.notes["ashton"] || []); if (a.indexOf("Wealthy. Gives roses to every woman and talks like a novel.") < 0) a.push("Wealthy. Gives roses to every woman and talks like a novel."); }
    },
    {
      say: "ashton",
      text: "\"Vance, isn't it. The Wildcard. I can add up, old thing: a rain jacket, no collar, and a name in ink on the list at the wheelhouse door.\""
    },
    { say: "rowan", text: "\"That's — fair. I'm Rowan, and apparently I'm easy to work out.\"" },
    { say: "ashton", text: "\"Not at all. You have a very quiet face. It's the jacket that gives you away.\"" },
    {
      text: "He sets a thumbnail against the stem of the rose and, with three exact movements, removes a thorn you could not see."
    },
    {
      say: "ashton",
      text: "\"I do this for every rose. It is a courtesy. One should not give a lady a thing that could hurt her without asking.\""
    },
    { say: "rowan", text: "\"That's — actually quite nice.\"" },
    {
      say: "ashton",
      text: "\"Don't say it as if it were a surprise, old thing. I am a *very* nice person. It is simply a long way down.\""
    },
    { jump: "end_1" },
    { label: "next_2" },
    { say: "ashton", text: "\"Vance! Rescue me.\"" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "Is that working? From where I'm standing, she hasn't looked round in about ten minutes.",
          goto: "opt_9",
          hint: "Gestures at Jessica"
        },
        {
          text: "You mentioned the lounge table. What happened to you down there?",
          goto: "opt_10",
          when: (s)=>(!!s.flags["ashton_lost_table"]||!!s.flags["table_resolved"])
        },
        {
          text: "Have you heard what happened at the table since? Let me tell you how it ended.",
          goto: "opt_11",
          when: (s)=>!!s.flags["table_resolved"]
        },
        {
          text: "\"Would you fancy a casual game, Ashton? No stake, just something to do while the lady makes up her mind.\"",
          goto: "opt_12",
          when: (s)=>!!!s.flags["flag_ashton_game"]
        },
        {
          text: "Let's talk for a bit. I'd like to know what you make of all this.",
          goto: "opt_13",
          when: (s)=>!!!s.flags["chat_ashton_done"]
        },
        { text: "Go and speak to the girl with the caskets.", goto: "opt_14" }
      ]
    },
    { jump: "choiceend_8" },
    { label: "opt_9" },
    { say: "rowan", text: "\"Is that working? From where I'm standing, she hasn't looked round in about ten minutes.\"" },
    {
      say: "ashton",
      text: "\"No.\" Cheerfully. \"But she hasn't asked me to stop, and I have a theory that persistence is a kind of conversation.\""
    },
    { say: "ashton", text: "\"I lost at the lounge table half an hour ago, so I'm quite used to it.\"" },
    { flag: "ashton_lost_table" },
    {
      add: { aff_ashton: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ashton", n: 1, why: "Made him laugh" }); } },
    { jump: "choiceend_8" },
    { label: "opt_10" },
    { say: "rowan", text: "\"You mentioned the lounge table. What happened to you down there?\"" },
    {
      say: "ashton",
      text: "\"Gideon.\" A shrug of the shoulders. \"He did nothing. For nine turns he did nothing. I attacked, he sat there, I attacked more, and when I'd finished hanging myself, he took my head off.\""
    },
    { say: "ashton", text: "\"Elegant, really. I have never been so thoroughly beaten by someone doing so little.\"" },
    { flag: "saw_counter" },
    {
      add: { aff_ashton: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ashton", n: 1, why: "Shared the story" }); } },
    { jump: "choiceend_8" },
    { label: "opt_11" },
    { say: "rowan", text: "\"Have you heard what happened at the table since? Let me tell you how it ended.\"" },
    { when: (s)=>!(!!s.flags["ferry_table_won"]), jump: "next_16" },
    {
      say: "ashton",
      text: "\"Beaten! By YOU! Do you know what that is worth?\" He is delighted. \"He carried it very well. Said nothing. Looked ill. Bravo.\""
    },
    { jump: "end_15" },
    { label: "next_16" },
    { when: (s)=>!(!!s.flags["ferry_inya_won"]), jump: "next_17" },
    { say: "ashton", text: "\"Beaten by a child with bunnies! I wish I could have seen his face.\"" },
    { jump: "end_15" },
    { label: "next_17" },
    { when: (s)=>!(!!s.flags["ferry_table_lost"]), jump: "next_18" },
    { say: "ashton", text: "\"Oh, my dear boy. Four cases. Up that hill. I'd say bring a hat.\"" },
    { jump: "end_15" },
    { label: "next_18" },
    { when: (s)=>!(!!s.flags["ferry_table_settled"]), jump: "next_19" },
    { say: "ashton", text: "\"You — made him play for nothing. I want to hear about that for an hour.\"" },
    { jump: "end_15" },
    { label: "next_19" },
    { when: (s)=>!(!!s.flags["ferry_table_denied"]), jump: "next_20" },
    { say: "ashton", text: "\"He wouldn't play her at all? How perfectly like him. Poor child.\"" },
    { jump: "end_15" },
    { label: "next_20" },
    { say: "ashton", text: "\"The child lost. She attacked first. I could have told her.\"" },
    { label: "end_15" },
    {
      add: { aff_ashton: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ashton", n: 1, why: "Brought news" }); } },
    { jump: "choiceend_8" },
    { label: "opt_12" },
    {
      say: "rowan",
      text: "\"Would you fancy a casual game, Ashton? No stake, just something to do while the lady makes up her mind.\""
    },
    { say: "ashton", text: "\"For no stake. Lazily. Is she watching?\"" },
    { text: "He glances at Jessica, who is not." },
    { say: "ashton", text: "\"She is. Very well.\"" },
    {
      duel: "ferry_ashton", arena: "schiffsdeck",
      opponent: "ashton",
      opponentName: "Ashton Beaumont-Lyle",
      mustWin: false,
      onWin: [
        {
          say: "ashton",
          text: "\"Poisoned the field and still lost. How instructive. Naturally.\" A beat. \"…What was the question?\""
        },
        { flag: "beat_ashton" },
        {
          add: { aff_ashton: 2 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ashton", n: 2, why: "Good sport" }); } }
      ],
      onLose: [
        { say: "ashton", text: "\"Do tell the lady, if she asks, that I won gracefully.\"" },
        {
          add: { aff_ashton: 2 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ashton", n: 2, why: "Won gracefully" }); } }
      ]
    },
    { scene: "post_ashton" },
    { flag: "flag_ashton_game" },
    { time: 25 },
    { jump: "choiceend_8" },
    { label: "opt_13" },
    { say: "rowan", text: "\"Let's talk for a bit. I'd like to know what you make of all this.\"" },
    { scene: "chat_ashton" },
    { jump: "choiceend_8" },
    { label: "opt_14" },
    { say: "ashton", text: "\"Do. Do. And tell her I said hello. Or that I said nothing. Or don't.\"" },
    { jump: "choiceend_8" },
    { label: "choiceend_8" },
    { time: 6 },
    {
      when: (s)=>!(((!!s.flags["met_ashton"]&&!!!s.flags["chat_ashton_offered"])&&!!!s.flags["flag_ashton_game"])),
      jump: "next_23"
    },
    { flag: "chat_ashton_offered" },
    { scene: "chat_ashton" },
    { label: "next_23" },
    { label: "end_22" }
  ]
});

scene("ferry_victoria", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_victoria"]), jump: "next_2" },
    {
      text: "Under the one dry striped awning, on the one dry bench, a girl in a ruffled dress sits with a lace parasol open over her head, although she is already under an awning. Long pale-gold ringlets tied with ribbons. Wide sky-blue eyes that rest on things rather than people. She is watching the wake."
    },
    { text: "She does not look round." },
    {
      choice: [
        {
          text: "\"Excuse me. I'm Rowan. Is it all right if I sit with you for a moment? I won't talk much.\"",
          goto: "opt_4",
          hint: "Plain"
        },
        { text: "\"Is that for the sun, or in case the sea tries anything?\"", goto: "opt_5", hint: "Joke" },
        {
          text: "\"Hey, you, in the lace! What's the story with the parasol? Does it come with the dress, or is it an upgrade?\"",
          goto: "opt_6",
          hint: "Loud"
        }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"Excuse me. I'm Rowan. Is it all right if I sit with you for a moment? I won't talk much.\""
    },
    {
      say: "victoria",
      alias: "Girl with a parasol",
      text: "\"Yes.\" She turns her head, slowly. \"I should like that. I have been here since Tuesday.\" A pause. \"That is a joke. I am told that I do not make them. I was practicing.\""
    },
    { say: "victoria", alias: "Girl with a parasol", text: "\"Victoria Capulet.\"" },
    {
      add: { aff_victoria: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "victoria", n: 3, why: "Asked her plainly" }); }
    },
    { flag: "victoria_plain" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Is that for the sun, or in case the sea tries anything?\"" },
    {
      text: "The sea goes on being the sea. A gull crosses the sky. Nothing at all happens, and goes on happening, for what feels like a full minute."
    },
    { think: "Either she didn't hear me, or that was the longest mistake of my life." },
    {
      say: "victoria",
      alias: "Girl with a parasol",
      text: "\"I did not hear you, because I was looking at the wake.\""
    },
    { text: "She turns her head. The sky-blue eyes arrive on you like a slow, polite weather." },
    { say: "victoria", alias: "Girl with a parasol", text: "\"I have finished now.\"" },
    {
      say: "victoria",
      alias: "Girl with a parasol",
      text: "\"It is for the sun, and in case the sea tries anything. Both. I like to be prepared, and it is also pretty. Victoria Capulet.\""
    },
    {
      add: { aff_victoria: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "victoria", n: 1, why: "Waited for her answer" }); }
    },
    { flag: "victoria_parasol" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    {
      say: "rowan",
      text: "\"Hey, you, in the lace! What's the story with the parasol? Does it come with the dress, or is it an upgrade?\""
    },
    { text: "Heads turn along the rail. The silence from the bench is very polite. And then very, very long." },
    {
      say: "victoria",
      alias: "Girl with a parasol",
      text: "\"I did not hear you, because I was looking at the wake. I have finished now.\" She turns her head. \"You spoke rather quickly, and rather loudly, and I could not tell which part was the question.\""
    },
    {
      say: "victoria",
      alias: "Girl with a parasol",
      text: "\"I answer one thing at a time. If you would be so good as to ask again, more slowly, I should like to answer. Victoria Capulet.\""
    },
    {
      add: { aff_victoria: -1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "victoria", n: -1, why: "Hurried her" }); } },
    { flag: "victoria_hurried" },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["victoria"]) s.names["victoria"] = "Victoria Capulet"; if (io && io.popup && !s.flags["met_victoria"]) io.popup({ type: 'met', id: "victoria", name: "Victoria Capulet" }); }
    },
    { flag: "met_victoria" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_8" },
    { say: "nathan", text: "\"Is it going to rain? Is that why the umbrella? Baylee, check the sky!\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_10" },
    { say: "baylee", text: "\"She is already under an awning.\"" },
    { label: "next_10" },
    { label: "end_9" },
    { label: "next_8" },
    { label: "end_7" },
    {
      add: { ferry_talked: 1 }
    },
    { time: 8 },
    { jump: "end_1" },
    { label: "next_2" },
    { say: "victoria", text: "\"Rowan.\"" },
    { text: "She looks up. It is a very still, very attentive look." },
    { say: "victoria", text: "\"The sea has been exactly the same color since we left. I find that restful.\"" },
    {
      choice: [
        {
          text: "\"Would you play a game with me at some point? I'd like to see how you play.\"",
          goto: "opt_13",
          when: (s)=>!!!s.flags["victoria_game_after_docks"],
          hint: "After docks"
        },
        {
          text: "May I ask you a few things? One at a time.",
          goto: "opt_14",
          when: (s)=>!!!s.flags["chat_victoria_done"]
        },
        { text: "Let her be.", goto: "opt_15" }
      ]
    },
    { jump: "choiceend_12" },
    { label: "opt_13" },
    { say: "rowan", text: "\"Would you play a game with me at some point? I'd like to see how you play.\"" },
    {
      say: "victoria",
      text: "\"I do not play in a crowd. After we dock. At a table.\" A faint, almost-smile. \"I should like it very much.\""
    },
    { flag: "victoria_game_after_docks" },
    { jump: "choiceend_12" },
    { label: "opt_14" },
    { say: "rowan", text: "\"May I ask you a few things? One at a time.\"" },
    { scene: "chat_victoria" },
    { jump: "choiceend_12" },
    { label: "opt_15" },
    { say: "victoria", text: "\"Thank you.\"" },
    { jump: "choiceend_12" },
    { label: "choiceend_12" },
    { time: 4 },
    { label: "end_1" },
    { when: (s)=>!((!!s.flags["met_victoria"]&&!!!s.flags["chat_victoria_offered"])), jump: "next_17" },
    { flag: "chat_victoria_offered" },
    { scene: "chat_victoria" },
    { label: "next_17" },
    { label: "end_16" }
  ]
});

scene("ferry_sunny", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_sunny"]), jump: "next_2" },
    {
      text: "A tall girl is sitting on the lower bar of the rail with her bare feet dangling over the wake. A towel is slung round her neck like a scarf. Her ponytail is wet, although it has not rained."
    },
    {
      text: "She is, at the exact moment you notice her, doing something with a deck of cards that involves flipping half of it into the air and catching it behind her back."
    },
    { text: "She catches it. Every card. She does not look at them." },
    { text: "She sees you looking and grins with her whole face." },
    { when: (s)=>!(!!s.flags["ship_knows_wildcard"]), jump: "next_4" },
    {
      say: "sunny",
      alias: "Girl on the rail",
      text: "\"You're the wildcard! Nice shoulders for a bloke who took the last seat. That's a compliment, don't make it weird.\""
    },
    { jump: "end_3" },
    { label: "next_4" },
    {
      say: "sunny",
      alias: "Girl on the rail",
      text: "\"You're the one without the jacket! Nice shoulders. That's a compliment, don't make it weird.\""
    },
    { label: "end_3" },
    { say: "rowan", text: "\"Thank you, I think. I'm Rowan. I wasn't expecting to be complimented before breakfast.\"" },
    {
      add: { ferry_talked: 1 }
    },
    {
      say: "sunny",
      alias: "Girl on the rail",
      text: "\"Sunny Aldane. Sports scholarship. I'm the lifeguard, as of — what — Monday. Everything on the island's going to fall in the water, and I'm the one who fishes it out. It's literally the job.\""
    },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["sunny"]) s.names["sunny"] = "Sunny Aldane"; if (io && io.popup && !s.flags["met_sunny"]) io.popup({ type: 'met', id: "sunny", name: "Sunny Aldane" }); }
    },
    { flag: "met_sunny" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_7" },
    {
      say: "nathan",
      text: "\"Is she a lifeguard? Could she save me? I'm not drowning, I'd just like to know!\"",
      mood: "happy"
    },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_9" },
    { say: "baylee", text: "\"Nathan.\"" },
    { label: "next_9" },
    { label: "end_8" },
    { label: "next_7" },
    { label: "end_6" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["sunny"] = s.notes["sunny"] || []); if (a.indexOf("Lifeguard on a sports scholarship. Says what she thinks the moment she thinks it.") < 0) a.push("Lifeguard on a sports scholarship. Says what she thinks the moment she thinks it."); }
    },
    { say: "sunny", text: "\"I like you. There, said it.\"" },
    { text: "She says it so simply, with so little fuss, that you have no idea where to put your hands." },
    { say: "sunny", text: "\"Your turn. Or we can race for it.\"" },
    {
      choice: [
        { text: "You like me? You've known me for about thirty seconds. I'm Rowan, by the way.", goto: "opt_11" },
        { text: "Race you where? I'm Rowan, and I should warn you I'm not especially fast.", goto: "opt_12" },
        { text: "Go red and say nothing.", goto: "opt_13" }
      ]
    },
    { jump: "choiceend_10" },
    { label: "opt_11" },
    { say: "rowan", text: "\"You like me? You've known me for about thirty seconds. I'm Rowan, by the way.\"" },
    { say: "sunny", text: "\"Takes me thirty. That's practically a marathon for me.\"" },
    { say: "rowan", text: "\"And if you stop liking me?\"" },
    {
      say: "sunny",
      text: "\"Then I'll tell you. Same speed.\" She shrugs, entirely unbothered. \"It saves a lot of time.\""
    },
    {
      add: { aff_sunny: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sunny", n: 3, why: "Liked directly" }); } },
    { jump: "choiceend_10" },
    { label: "opt_12" },
    { say: "rowan", text: "\"Race you where? I'm Rowan, and I should warn you I'm not especially fast.\"" },
    { say: "sunny", text: "\"Off the stern to the lifeboat and back! No — kidding, I'd get us both thrown off.\"" },
    { text: "She laughs, a big, easy sound." },
    { say: "sunny", text: "\"Cards. Come on. Loser does ten push-ups.\"" },
    {
      add: { aff_sunny: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sunny", n: 2, why: "Played along" }); } },
    { jump: "sunny_game" },
    { jump: "choiceend_10" },
    { label: "opt_13" },
    { say: "sunny", text: "\"Ha! There it is.\"" },
    { text: "She looks at you with open, delighted interest." },
    { say: "sunny", text: "\"That's a good color on you.\"" },
    {
      add: { aff_sunny: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sunny", n: 1, why: "Blushed" }); } },
    { jump: "choiceend_10" },
    { label: "choiceend_10" },
    { time: 8 },
    { jump: "end_1" },
    { label: "next_2" },
    { label: "sunny_game" },
    { when: (s)=>!(!!!s.flags["flag_sunny_game"]), jump: "next_16" },
    { say: "sunny", text: "\"Right. Ten push-ups for the loser. On the planks.\"" },
    {
      choice: [
        { text: "You're on. Ten push-ups for the loser, on the planks.", goto: "opt_18" },
        {
          text: "Let me ask you something first, before I hit the planks.",
          goto: "opt_19",
          when: (s)=>!!!s.flags["chat_sunny_done"]
        },
        { text: "\"Not on a wet deck, I'll slip. Find me on land and I'll take your challenge.\"", goto: "opt_20" }
      ]
    },
    { jump: "choiceend_17" },
    { label: "opt_18" },
    { say: "rowan", text: "\"You're on. Ten push-ups for the loser, on the planks.\"" },
    {
      duel: "ferry_sunny", arena: "schiffsdeck",
      opponent: "sunny",
      opponentName: "Sunny Aldane",
      mustWin: false,
      onWin: [
        { say: "sunny", text: "\"No dramas!\"" },
        { text: "She is already face-down on the planks, counting aloud, loudly, with great goodwill." },
        {
          say: "sunny",
          text: "\"Seven! Eight! Nine — I'm lying, that was six. TEN!\" She bounces up. \"Good game, Wildcard!\""
        },
        {
          add: { aff_sunny: 3 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sunny", n: 3, why: "Took the loss well" }); } }
      ],
      onLose: [
        { say: "sunny", text: "\"Ha!\" Triumphant. \"Ten! Go on! Face down!\"" },
        {
          text: "You do ten. By the seventh your arms are shaking. By the tenth you are lying on the planks next to a seagull with the sun on your back, and Sunny is lying next to you, laughing, and you realize you are laughing too."
        },
        {
          add: { aff_sunny: 4 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sunny", n: 4, why: "Did the push-ups" }); } }
      ]
    },
    { scene: "post_sunny" },
    { flag: "flag_sunny_game" },
    { time: 25 },
    { jump: "choiceend_17" },
    { label: "opt_19" },
    { say: "rowan", text: "\"Let me ask you something first, before I hit the planks.\"" },
    { scene: "chat_sunny" },
    { jump: "choiceend_17" },
    { label: "opt_20" },
    { say: "rowan", text: "\"Not on a wet deck, I'll slip. Find me on land and I'll take your challenge.\"" },
    { say: "sunny", text: "\"Chicken.\" Affectionately. \"Come find me on land.\"" },
    { jump: "choiceend_17" },
    { label: "choiceend_17" },
    { jump: "end_15" },
    { label: "next_16" },
    { say: "sunny", text: "\"Hey, Wildcard! Still alive?\"" },
    { time: 5 },
    { when: (s)=>!(!!!s.flags["chat_sunny_done"]), jump: "next_23" },
    {
      choice: [
        { text: "Have you got a minute? I've got questions.", goto: "opt_25" },
        { text: "Wave and move on.", goto: "opt_26" }
      ]
    },
    { jump: "choiceend_24" },
    { label: "opt_25" },
    { say: "rowan", text: "\"Have you got a minute? I've got questions.\"" },
    { scene: "chat_sunny" },
    { jump: "choiceend_24" },
    { label: "opt_26" },
    { jump: "choiceend_24" },
    { label: "choiceend_24" },
    { label: "next_23" },
    { label: "end_22" },
    { label: "end_15" },
    { label: "end_1" },
    {
      when: (s)=>!(((!!s.flags["met_sunny"]&&!!!s.flags["chat_sunny_offered"])&&!!!s.flags["flag_sunny_game"])),
      jump: "next_28"
    },
    { flag: "chat_sunny_offered" },
    { scene: "chat_sunny" },
    { label: "next_28" },
    { label: "end_27" }
  ]
});

scene("ferry_marit", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_marit"]), jump: "next_2" },
    {
      text: "A girl with two tall flame-shaped tufts of hair, each one tied up with an orange bow, is standing on a mooring bollard, reciting to the gulls."
    },
    {
      text: "\"…and in that hour, when the sea went gray as a forgotten promise —\" She has long flame-orange hair that flares up into two tall, flame-shaped tufts, one on each side of her head, each pinned through with little enamel flames. She is holding an invisible sword aloft. The gulls are paying attention in the way gulls do, which is to say, as a business matter."
    },
    { text: "She sees you. The recital stops." },
    {
      say: "marit",
      alias: "Girl on a bollard",
      text: "\"A **HUMAN!** An *AUDIENCE!* The gods are *generous* this morning! **BEHOLD!**\"",
      shake: true
    },
    {
      say: "marit",
      alias: "Girl on a bollard",
      text: "\"Marit Solberg! Commentary track! Theater kid **EXTRAORDINAIRE!** Flame-adjacent in every conceivable respect! And *you* — you are the **BROODING STRANGER** without a jacket!\"",
      shake: true
    },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["marit"]) s.names["marit"] = "Marit Solberg"; if (io && io.popup && !s.flags["met_marit"]) io.popup({ type: 'met', id: "marit", name: "Marit Solberg" }); }
    },
    { flag: "met_marit" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_4" },
    { say: "nathan", text: "\"THAT. Is the BEST person I have EVER heard!\"", mood: "laughing" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_6" },
    { say: "baylee", text: "\"She's loud.\"" },
    { say: "nathan", text: "\"She's *magnificent*.\"", mood: "happy" },
    { label: "next_6" },
    { label: "end_5" },
    { label: "next_4" },
    { label: "end_3" },
    {
      add: { ferry_talked: 1 }
    },
    { say: "rowan", text: "\"I'm Rowan Vance, and I'm not brooding. I'm just underdressed.\"" },
    {
      say: "marit",
      text: "\"**UNDERDRESSED!** Rowan Vance — brooding, underdressed and *brand new!* I have decided, here and now, upon this very bollard, that we are having an **ARC!**\"",
      shake: true
    },
    {
      choice: [
        { text: "What kind of arc did you have in mind? I'd like to know what I'm signing up for.", goto: "opt_8" },
        { text: "How about a game, then? Narrate away.", goto: "opt_9", hint: "She narrates" },
        { text: "\"Is all this a hobby, or a calling? You're very good at it.\"", goto: "opt_10" }
      ]
    },
    { jump: "choiceend_7" },
    { label: "opt_8" },
    { say: "rowan", text: "\"What kind of arc did you have in mind? I'd like to know what I'm signing up for.\"" },
    {
      say: "marit",
      text: "\"Oh, the **GOOD** kind! The kind where you start out terrified of something and end up with a *very* good coat!\" She grins. \"I'll let you know.\"",
      shake: true
    },
    {
      add: { aff_marit: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "marit", n: 2, why: "Played along" }); } },
    { jump: "choiceend_7" },
    { label: "opt_9" },
    { say: "rowan", text: "\"How about a game, then? Narrate away.\"" },
    {
      say: "marit",
      text: "\"A **GAME!** Yes. Yes yes **YES!** And I shall narrate every move, because I physically cannot *help* it!\"",
      shake: true
    },
    { jump: "marit_game" },
    { jump: "choiceend_7" },
    { label: "opt_10" },
    { say: "rowan", text: "\"Is all this a hobby, or a calling? You're very good at it.\"" },
    { say: "marit", text: "\"A **CALLING!**\"", shake: true },
    { text: "Then — quieter, an aside, almost ordinary:" },
    {
      say: "marit",
      text: "\"Also a hobby. I'm not 'too much'. I'm the correct amount for a larger room.\"",
      shake: true
    },
    {
      add: { aff_marit: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "marit", n: 3, why: "Saw behind the act" }); } },
    { jump: "choiceend_7" },
    { label: "choiceend_7" },
    { time: 8 },
    { jump: "end_1" },
    { label: "next_2" },
    { label: "marit_game" },
    { when: (s)=>!(!!!s.flags["flag_marit_game"]), jump: "next_13" },
    { say: "marit", text: "\"A game! I shall narrate. You will hate it. You will *love* it. **BEHOLD!**\"", shake: true },
    {
      choice: [
        { text: "\"All right, Marit. Let's play. And I'd like to hear the narration.\"", goto: "opt_15" },
        {
          text: "\"Let me ask you something first, and then we play.\"",
          goto: "opt_16",
          when: (s)=>!!!s.flags["chat_marit_done"]
        },
        { text: "\"Maybe later. I'd like to see the rest of the ship first.\"", goto: "opt_17" }
      ]
    },
    { jump: "choiceend_14" },
    { label: "opt_15" },
    { say: "rowan", text: "\"All right, Marit. Let's play. And I'd like to hear the narration.\"" },
    {
      text: "A small crowd gathers around the bollard in the time it takes to shuffle. Six people, then eight. The deckhand with the tea, two girls from the lounge, a boy with a clipboard. Your hands begin to shake the moment you pick up the deck."
    },
    { think: "Everyone's watching. Not me, exactly. The game. But close enough." },
    {
      say: "marit",
      text: "\"From the ashes of my frankly terrible opening hand — she **RETURNS!** *(I had no idea that would work.)*\"",
      shake: true
    },
    {
      duel: "ferry_marit", arena: "schiffsdeck",
      opponent: "marit",
      opponentName: "Marit Solberg",
      mustWin: false,
      onWin: [
        {
          say: "marit",
          text: "\"**ALAS!** *DEFEAT!* And what a defeat, ladies and gentlemen, what a — no. No, it's a good one.\"",
          shake: true
        },
        { text: "She drops, for exactly one sentence, into an ordinary voice." },
        { say: "marit", text: "\"Rowan Vance, you have a very quiet kind of thunder.\"", shake: true },
        {
          add: { aff_marit: 3 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "marit", n: 3, why: "Good game" }); } }
      ],
      onLose: [
        { say: "marit", text: "\"The **PHOENIX**, ladies and gentlemen! **ALWAYS** the Phoenix!\"", shake: true },
        { text: "She takes a very small, very private bow, then drops, mid-flourish, into her ordinary voice:" },
        { say: "marit", text: "\"That was lovely. Thank you for letting me.\"", shake: true },
        {
          add: { aff_marit: 3 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "marit", n: 3, why: "Played with her" }); } }
      ]
    },
    { scene: "post_marit" },
    { flag: "flag_marit_game" },
    { time: 25 },
    { jump: "choiceend_14" },
    { label: "opt_16" },
    { say: "rowan", text: "\"Let me ask you something first, and then we play.\"" },
    { scene: "chat_marit" },
    { jump: "choiceend_14" },
    { label: "opt_17" },
    { say: "rowan", text: "\"Maybe later. I'd like to see the rest of the ship first.\"" },
    { say: "marit", text: "\"Later! The **SEQUEL!** The sequel is *always* better!\"", shake: true },
    { jump: "choiceend_14" },
    { label: "choiceend_14" },
    { jump: "end_12" },
    { label: "next_13" },
    {
      say: "marit",
      text: "\"Rowan! **PROTAGONIST!** Have you seen the island? It has a **MOUNTAIN!** I have already written a monologue!\"",
      shake: true
    },
    { time: 5 },
    { when: (s)=>!(!!!s.flags["chat_marit_done"]), jump: "next_20" },
    {
      choice: [
        { text: "\"Do you have a minute between monologues? I've got questions.\"", goto: "opt_22" },
        { text: "Applaud politely and move on.", goto: "opt_23" }
      ]
    },
    { jump: "choiceend_21" },
    { label: "opt_22" },
    { say: "rowan", text: "\"Do you have a minute between monologues? I've got questions.\"" },
    { scene: "chat_marit" },
    { jump: "choiceend_21" },
    { label: "opt_23" },
    { jump: "choiceend_21" },
    { label: "choiceend_21" },
    { label: "next_20" },
    { label: "end_19" },
    { label: "end_12" },
    { label: "end_1" },
    {
      when: (s)=>!(((!!s.flags["met_marit"]&&!!!s.flags["chat_marit_offered"])&&!!!s.flags["flag_marit_game"])),
      jump: "next_25"
    },
    { flag: "chat_marit_offered" },
    { scene: "chat_marit" },
    { label: "next_25" },
    { label: "end_24" }
  ]
});

scene("bridge_first", {
  once: true,
  background: "ferry_bridge",
  steps: [
    {
      text: "You take the iron stair two steps at a time. The wing at the top has a rope rail, a brass bell, a lifebuoy, and a fire axe in a red frame beside a clipboard."
    },
    { text: "The wheelhouse door stands open on its hook. Inside is a bright room of brass and polished wood: a big spoked wheel on a red rug, two banks of dials, a chart table." },
    { text: "Through the front windows lies the island, dead ahead and larger now, its gray cone trailing a thread of smoke." },
    { show: "abel" },
    { text: "A man in a navy suit and a blue bowler hat stands at the wheel with his feet apart, talking without turning round." },
    { text: "Out on the wing, if you lean over the rail, the whole ship lies below you." },
    { time: 3 }
  ]
});

scene("bridge_overlook", {
  steps: [
    { text: "You step back out onto the wing. From up here you can see who is where. A knot of people at the lounge stair. A girl on the stern rail with her feet over the wake." },
    { show: ["nathan", "baylee"] },
    { text: "A small crowd round a bollard where somebody is waving an arm at the gulls. Nathan, a spiky dot, in motion on the fore deck, talking at a very tall dot." },
    { when: (s)=>!(!!s.flags["table_resolved"]), jump: "next_2" },
    {
      text: "The lounge door lets out a ripple of noise, and then another. Whatever was going to happen at the table has happened."
    },
    { jump: "end_1" },
    { label: "next_2" },
    {
      text: "A small dot with a deck box stands at the end of a table. The deck has gone quiet, in the way decks do before something happens."
    },
    { label: "end_1" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_5" },
    { say: "nathan", text: "\"I can see the WHOLE SHIP from here! I'm the king of the ship!\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_7" },
    { say: "baylee", text: "\"You are on a stair.\"" },
    { label: "next_7" },
    { label: "end_6" },
    { label: "next_5" },
    { label: "end_4" },
    { time: 4 }
  ]
});

scene("bridge_plate", {
  steps: [
    {
      text: "A small brass plate is screwed to the wheelhouse door, bright where the sleeves of generations have rubbed it:"
    },
    { text: "M/V SECOND CHANCE — EVERYBODY GETS ONE." },
    { think: "That's either the most reassuring or the most alarming thing I've read all week." },
    { time: 2 }
  ]
});

scene("bridge_chart", {
  steps: [
    { text: "The chart is pinned flat by a chipped mug that says WORLD'S OKAYEST CAPTAIN." },
    { text: "It shows the island as a rough, blunt oval with a volcano at the center, the pier on the south coast, a bay with the town on its western curve, and a dotted line round the north shore labeled, in a very old hand, DO NOT." },
    { text: "Somebody has drawn a small boat on the south side, dead on the pier, and written: *tie up 10.40*." },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_2" },
    { say: "nathan", text: "\"That's US! That little dot is US!\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_4" },
    { say: "baylee", text: "\"That is a pin.\"" },
    { say: "nathan", text: "\"It's a very GOOD pin!\"", mood: "grin" },
    { label: "next_4" },
    { label: "end_3" },
    { label: "next_2" },
    { label: "end_1" },
    { time: 3 }
  ]
});

scene("bridge_binoculars", {
  steps: [
    { text: "The binoculars hang from a hook inside the door. Nobody stops you from borrowing them." },
    {
      text: "Through the lenses the island becomes sharp and brilliant: the black rim of the crater, the green flanks, a white tower on the south cliff that must be the lighthouse. And, clear as a sketch, a long curve of pale beach with a row of tiny roofs along it. Eight of them. You count."
    },
    { think: "Bungalow row. Eight roofs. One of them's mine, probably the worst one. Late admission." },
    { flag: "saw_commons_roofs" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_2" },
    { say: "nathan", text: "\"Me next! Me next!\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_4" },
    { say: "baylee", text: "\"Let him have his go, Nathan.\"" },
    { label: "next_4" },
    { label: "end_3" },
    { label: "next_2" },
    { label: "end_1" },
    { time: 5 }
  ]
});

scene("bridge_list", {
  steps: [
    { text: "The passenger list hangs on a clipboard beside the wheelhouse door, typed. You read down it." },
    {
      text: "Thirty-seven names in a tidy column, and then, at the bottom, a thirty-eighth, in ink, squeezed in at a slight angle as if added in a hurry:"
    },
    { text: "*Vance, R. — Wildcard.*" },
    { when: (s)=>!!s.flags["ship_knows_wildcard"], think: "Everyone who reads this list knows who the Wildcard is." },
    { when: (s)=>!s.flags["ship_knows_wildcard"], think: "Everyone who reads this list knows the Wildcard's name. Not many of them know his face. Yet." },
    { flag: "read_passenger_list" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_2" },
    // Nathan weiß es nur, wenn er die Liste schon mit Rowan zusammengebracht hat (Prolog), es ihm gesagt wurde (ferry_nathan) oder es herum ist.
    { when: (s)=>!(s.flags["nathan_read_list"] || s.flags["ship_knows_wildcard"]), jump: "nathan_unknowing" },
    { say: "nathan", text: "\"That's the list! The one with the ink name! That's YOU!\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_4" },
    { say: "baylee", text: "\"We know.\"" },
    { label: "next_4" },
    { jump: "end_3" },
    { label: "nathan_unknowing" },
    { when: (s)=>!!s.flags["nathan_inked"], say: "nathan", text: "\"That's the list! The one with the ink name! That's —\" He claps both hands over his own mouth. Through the fingers: \"…a very nice list.\"", mood: "happy" },
    { when: (s)=>!!s.flags["nathan_inked"] && !!s.flags["follow_baylee"], say: "baylee", text: "\"He's holding it.\"" },
    { when: (s)=>!s.flags["nathan_inked"], say: "nathan", text: "\"That's the list! I've read it four times. The ink one at the bottom, nobody knows who it is! I've got theories. Ask me later, it's a whole thing.\"", mood: "happy" },
    { when: (s)=>!s.flags["nathan_inked"], think: "He is standing a foot away from Vance, R., and it has not crossed his mind." },
    { label: "end_3" },
    { label: "next_2" },
    { label: "end_1" },
    { time: 3 }
  ]
});

scene("ferry_abel", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_abel"]), jump: "next_2" },
    {
      text: "The man at the wheel is barrel-chested, with a full white beard and a blue bowler hat gone soft with age. His face is the color and texture of a good saddle."
    },
    {
      text: "The wheelhouse is warm and bright with brass. He has both hands on the wheel, with his feet planted apart, as if the whole ship were a very large, very slow horse that needed to be reminded who was riding it."
    },
    {
      say: "abel",
      alias: "The captain",
      text: "\"Thirty-seven and — hold on. Thirty-eight! There you are. I counted thirty-seven.\""
    },
    { text: "He does not turn round." },
    { say: "abel", alias: "The captain", text: "\"Captain Abel Stroud. Welcome to the Second Chance.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["abel"]) s.names["abel"] = "Captain Stroud"; if (io && io.popup && !s.flags["met_abel"]) io.popup({ type: 'met', id: "abel", name: "Captain Stroud" }); }
    },
    { flag: "met_abel" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_4" },
    { say: "baylee", text: "\"Captain.\"" },
    {
      text: "He touches the brim of his own straw hat, and Captain Stroud, without turning round, touches the brim of his bowler. Something has been settled."
    },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_6" },
    { say: "nathan", text: "\"They did a HAT THING! Rowan! They did a hat thing!\"", mood: "laughing" },
    { label: "next_6" },
    { label: "end_5" },
    { label: "next_4" },
    { label: "end_3" },
    {
      add: { ferry_talked: 1 }
    },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["abel"] = s.notes["abel"] || []); if (a.indexOf("The ferry captain. Counts every student on and off.") < 0) a.push("The ferry captain. Counts every student on and off."); }
    },
    { say: "abel", text: "\"If you are going to be sick, do it leeward. That's the side that isn't me.\"" },
    { say: "rowan", text: "\"I'm not sick. I'm just — looking.\"" },
    { say: "abel", text: "\"That's the best thing to do on a bridge. Most of them come up here to complain.\"" },
    { jump: "end_1" },
    { label: "next_2" },
    { say: "abel", text: "\"Thirty-eight. Still thirty-eight.\"" },
    { label: "end_1" },
    {
      choice: [
        { text: "\"Captain, when do we dock? I'd like to know how long I've got to find my nerve.\"", goto: "opt_9" },
        { text: "How long have you been captain of this ferry, if you don't mind my asking?", goto: "opt_10" },
        { text: "\"What is the weather going to do today, Captain?\"", goto: "opt_11" },
        { text: "Do you play cards yourself, Captain, or do you only watch?", goto: "opt_12" },
        { text: "Is there anything I can carry ashore for you?", goto: "opt_13", when: (s)=>!!!s.flags["has_snapper"] },
        { text: "Thank him and go.", goto: "opt_14" }
      ]
    },
    { jump: "choiceend_8" },
    { label: "opt_9" },
    { say: "rowan", text: "\"Captain, when do we dock? I'd like to know how long I've got to find my nerve.\"" },
    {
      say: "abel",
      text: "\"Ten-forty! On the nose! Not a minute before, not a minute after, or I will eat my hat. Which is soft. I've considered it.\""
    },
    {
      add: { aff_abel: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "abel", n: 1, why: "Asked about docking" }); } },
    { jump: "choiceend_8" },
    { label: "opt_10" },
    { say: "rowan", text: "\"How long have you been captain of this ferry, if you don't mind my asking?\"" },
    {
      say: "abel",
      text: "\"Twenty-two years. I've carried champions, and I've carried trunks home without their owners. I know which I'd rather.\""
    },
    {
      say: "abel",
      text: "\"Hundred and forty-four out in September. I like a hundred and forty-four back in June. Don't spoil my sums.\""
    },
    {
      add: { aff_abel: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "abel", n: 2, why: "Asked about his work" }); }
    },
    { jump: "choiceend_8" },
    { label: "opt_11" },
    { say: "rowan", text: "\"What is the weather going to do today, Captain?\"" },
    { say: "abel", text: "\"Fair, then lumpy, then fair. Same as everyone's morning.\"" },
    { text: "He laughs at his own joke, a big, rolling laugh." },
    { say: "abel", text: "\"That's one of six. I'll do the next one in half an hour.\"" },
    {
      add: { aff_abel: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "abel", n: 1, why: "Laughed at the joke" }); } },
    { jump: "choiceend_8" },
    { label: "opt_12" },
    { say: "rowan", text: "\"Do you play cards yourself, Captain, or do you only watch?\"" },
    {
      say: "abel",
      text: "\"Not at sea. One game a year, on land, with Race Boats, which is a novelty deck and loses.\" A wink in his voice. \"Ask me in May.\""
    },
    { flag: "abel_game_may" },
    {
      add: { aff_abel: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "abel", n: 1, why: "Asked about cards" }); } },
    { jump: "choiceend_8" },
    { label: "opt_13" },
    { say: "rowan", text: "\"Is there anything I can carry ashore for you?\"" },
    { say: "abel", text: "\"Hm.\"" },
    { text: "A very long pause, and a very small cough into his beard." },
    {
      say: "abel",
      text: "\"There is a crate of snapper under the tarp by the door. For Mrs Fuentes — runs the kitchen at the Commons. You'll know her. You can't miss her. She will be the one with the spoon.\""
    },
    { say: "abel", text: "\"No message. Just — it's good snapper.\"" },
    { flag: "has_snapper" },
    {
      add: { aff_abel: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "abel", n: 3, why: "Offered to carry the snapper" }); }
    },
    { jump: "choiceend_8" },
    { label: "opt_14" },
    { say: "abel", text: "\"Mind the step!\"" },
    { jump: "choiceend_8" },
    { label: "choiceend_8" },
    { time: 5 }
  ]
});

scene("ferry_rana", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_rana"]), jump: "next_2" },
    {
      text: "At the head of the iron stair, just off the top step, a girl is sitting with her arms round her knees and her back turned to the rail, as far from anybody as it is possible to be on a ship."
    },
    {
      text: "Blonde hair in two long braids that hang down in front of her shoulders, each one tied off with a large red bow. Black nail polish, chipped from biting. A plain gray collar studded with tiny silver studs."
    },
    { text: "She is watching the planks." },
    {
      text: "She knows you are there. You can tell from the set of her shoulders, which have gone, very slightly, a little straighter, in the manner of an animal that has heard a twig."
    },
    { text: "She does not look up." },
    { say: "rana", alias: "Scowling girl", text: "\"No.\"" },
    { say: "rowan", text: "\"I haven't — \"" },
    { say: "rana", alias: "Scowling girl", text: "\"No. Whatever it is. No.\"" },
    {
      choice: [
        { text: "Sit down on the stair near her.", goto: "opt_4", hint: "Quiet" },
        { text: "\"I'm Rowan. I don't mean to bother you. What's your name?\"", goto: "opt_5" },
        { text: "\"Why are you sitting all the way out here by yourself?\"", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { text: "She makes a very small noise in her throat. It is not welcome, but it is not a wall, either." },
    { text: "You sit. You say nothing." },
    {
      text: "The stair is cold iron, with salt on it. Below you, the whole ship is in motion, a thousand little conversations, and up here, in this narrow corner, it is oddly peaceful."
    },
    { text: "After a while she speaks, without looking at you." },
    {
      say: "rana",
      alias: "Scowling girl",
      text: "\"…You can read, right? There's a list. I'm on it. I'm on a different list, too, with a different collar.\""
    },
    { text: "A very quick, very bitter glance." },
    { say: "rana", alias: "Scowling girl", text: "\"Don't.\"" },
    { say: "rowan", text: "\"Don't what?\"" },
    { say: "rana", alias: "Scowling girl", text: "\"Whatever you were going to ask.\"" },
    { text: "After a while, grudgingly, to the planks:" },
    { say: "rana", alias: "Scowling girl", text: "\"…Rana. Since you're not going away.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["rana"]) s.names["rana"] = "Rana"; if (io && io.popup && !s.flags["met_rana"]) io.popup({ type: 'met', id: "rana", name: "Rana" }); }
    },
    { flag: "met_rana" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_8" },
    { say: "nathan", text: "\"Hi! I'm Nathan! I like your hair! The bows! They're very RED!\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_10" },
    { say: "baylee", text: "\"Nathan. She's reading.\"" },
    { label: "next_10" },
    { label: "end_9" },
    { label: "next_8" },
    { label: "end_7" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["rana"] = s.notes["rana"] || []); if (a.indexOf("Sits apart. Says she is on a different list with a different collar.") < 0) a.push("Sits apart. Says she is on a different list with a different collar."); }
    },
    {
      add: { aff_rana: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "rana", n: 2, why: "Didn't push" }); } },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"I'm Rowan. I don't mean to bother you. What's your name?\"" },
    { say: "rana", alias: "Scowling girl", text: "\"Rana. That's all you get.\"" },
    { text: "It is under six words, nearly." },
    { say: "rana", alias: "Scowling girl", text: "\"Why.\"" },
    { say: "rowan", text: "\"I just wanted to know who I'd be sharing the stairs with.\"" },
    { say: "rana", alias: "Scowling girl", text: "\"…You're not sharing them. I was here first.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["rana"]) s.names["rana"] = "Rana"; if (io && io.popup && !s.flags["met_rana"]) io.popup({ type: 'met', id: "rana", name: "Rana" }); }
    },
    { flag: "met_rana" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_12" },
    { say: "nathan", text: "\"Hi! I'm Nathan! I like your hair! The bows! They're very RED!\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_14" },
    { say: "baylee", text: "\"Nathan. She's reading.\"" },
    { label: "next_14" },
    { label: "end_13" },
    { label: "next_12" },
    { label: "end_11" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["rana"] = s.notes["rana"] || []); if (a.indexOf("Scowls. Keeps everyone at a distance.") < 0) a.push("Scowls. Keeps everyone at a distance."); }
    },
    {
      add: { aff_rana: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "rana", n: 1, why: "Asked plainly" }); } },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"Why are you sitting all the way out here by yourself?\"" },
    { text: "Her whole body goes rigid. The scowl, which looked permanent, finds another notch." },
    { say: "rana", alias: "Scowling girl", text: "\"Why do you care.\"" },
    { say: "rana", alias: "Scowling girl", text: "\"…Rana. Now go away.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["rana"]) s.names["rana"] = "Rana"; if (io && io.popup && !s.flags["met_rana"]) io.popup({ type: 'met', id: "rana", name: "Rana" }); }
    },
    { flag: "met_rana" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_16" },
    { say: "nathan", text: "\"Hi! I'm Nathan! I like your hair! The bows! They're very RED!\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_18" },
    { say: "baylee", text: "\"Nathan. She's reading.\"" },
    { label: "next_18" },
    { label: "end_17" },
    { label: "next_16" },
    { label: "end_15" },
    {
      add: { aff_rana: -2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "rana", n: -2, why: "Pushed" }); } },
    { flag: "rana_pressed" },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    {
      add: { ferry_talked: 1 }
    },
    { time: 6 },
    { jump: "end_1" },
    { label: "next_2" },
    { when: (s)=>!(!!s.flags["rana_pressed"]), jump: "next_21" },
    { say: "rana", text: "\"Whatever.\"" },
    { time: 2 },
    { jump: "end_20" },
    { label: "next_21" },
    { say: "rana", text: "\"…Yeah?\"" },
    {
      choice: [
        {
          text: "\"Do you play? I'm not asking for a game. I just don't know what anybody's running.\"",
          goto: "opt_24",
          when: (s)=>!!!s.flags["deck_known_rana"],
          hint: "Tentative"
        },
        {
          text: "Would it be all right if I sat here a while? I won't talk.",
          goto: "opt_25",
          when: (s)=>!!!s.flags["chat_rana_done"]
        },
        { text: "Good to see you again.", goto: "opt_26" },
        { text: "Leave her.", goto: "opt_27" }
      ]
    },
    { jump: "choiceend_23" },
    { label: "opt_24" },
    { say: "rowan", text: "\"Do you play? I'm not asking for a game. I just don't know what anybody's running.\"" },
    { scene: "answer_rana" },
    { jump: "choiceend_23" },
    { label: "opt_25" },
    { say: "rowan", text: "\"Would it be all right if I sat here a while? I won't talk.\"" },
    { scene: "chat_rana" },
    { jump: "choiceend_23" },
    { label: "opt_26" },
    { say: "rowan", text: "\"Good to see you again.\"" },
    { say: "rana", text: "\"Mm.\"" },
    { jump: "choiceend_23" },
    { label: "opt_27" },
    { say: "rana", text: "\"Good.\"" },
    { jump: "choiceend_23" },
    { label: "choiceend_23" },
    { time: 4 },
    { label: "end_20" },
    { label: "end_1" }
  ]
});

scene("ferry_teobalt", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_teobalt"]), jump: "next_2" },
    {
      text: "A boy with dark-blue hair standing up in neat spikes, in a long red coat buttoned to the collar, is standing very straight at the wheelhouse door with a clipboard. He is looking slightly over the heads of the crowd below, as if counting them. There is a spare pen behind his ear."
    },
    {
      text: "He is not so much waiting as supervising the idea of waiting. Every few seconds the pen leaves his ear, makes a very small mark on the clipboard, and returns to its place with a tiny click."
    },
    {
      say: "teobalt",
      alias: "Boy with a clipboard",
      text: "\"Excuse me. Do you know in what order the luggage comes off? It is a question of logistics.\""
    },
    {
      say: "rowan",
      text: "\"I — no, I'm sorry. I came aboard late and I don't know anything about the unloading. I'm Rowan.\""
    },
    {
      say: "teobalt",
      alias: "Boy with a clipboard",
      text: "\"No. Nobody does. I have asked the captain, and he says it comes off in the order it comes off.\""
    },
    { say: "teobalt", alias: "Boy with a clipboard", text: "\"That is, I'm afraid, not an order.\"" },
    { say: "teobalt", alias: "Boy with a clipboard", text: "\"Teobalt Fullington. I have drawn up a list.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["teobalt"]) s.names["teobalt"] = "Teobalt Fullington"; if (io && io.popup && !s.flags["met_teobalt"]) io.popup({ type: 'met', id: "teobalt", name: "Teobalt Fullington" }); }
    },
    { flag: "met_teobalt" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_4" },
    {
      say: "nathan",
      text: "\"Is that a CLIPBOARD? Baylee, he's got a clipboard! I've always wanted to meet a person with a clipboard!\"",
      mood: "happy"
    },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_6" },
    { say: "baylee", text: "\"I've met several.\"" },
    { label: "next_6" },
    { label: "end_5" },
    { label: "next_4" },
    { label: "end_3" },
    {
      add: { ferry_talked: 1 }
    },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["teobalt"] = s.notes["teobalt"] || []); if (a.indexOf("Keeps lists and a clipboard. Worried about the unloading order.") < 0) a.push("Keeps lists and a clipboard. Worried about the unloading order."); }
    },
    {
      choice: [
        { text: "Do you mind if I see your list? It sounds like it might save us all a lot of trouble.", goto: "opt_8" },
        {
          text: "Hand him the stapler you found.",
          goto: "opt_9",
          when: (s)=>(!!s.flags["found_stapler"]&&!!!s.flags["stapler_returned"])
        },
        { text: "Would you play a game with me at some point?", goto: "opt_10" },
        { text: "Sorry to bother you.", goto: "opt_11" }
      ]
    },
    { jump: "choiceend_7" },
    { label: "opt_8" },
    { say: "rowan", text: "\"Do you mind if I see your list? It sounds like it might save us all a lot of trouble.\"" },
    { say: "teobalt", text: "\"Three things.\"" },
    { text: "A rustle, a page, a pen." },
    {
      say: "teobalt",
      text: "\"One: the unloading order, which I have taken the liberty of estimating. Two: who has my stapler, which is not relevant yet. Three is confidential until I have solved one and two.\""
    },
    { text: "He tears out a clean copy and hands it over. It is color-coded." },
    { say: "teobalt", text: "\"I used teal for the items I am worried about.\"" },
    { say: "rowan", text: "\"There's a lot of teal.\"" },
    { say: "teobalt", text: "\"I am a worrying person.\"" },
    { text: "A very small, very pleased pause." },
    { say: "teobalt", text: "\"It is a gift.\"" },
    { item: "Teobalt's unloading list" },
    { flag: "has_unloading_list" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["teobalt"] = s.notes["teobalt"] || []); if (a.indexOf("Has lost his stapler. Item three on his list is confidential.") < 0) a.push("Has lost his stapler. Item three on his list is confidential."); }
    },
    {
      add: { aff_teobalt: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "teobalt", n: 3, why: "Wanted the list" }); } },
    { jump: "choiceend_7" },
    { label: "opt_9" },
    { say: "teobalt", text: "\"That is — \"" },
    {
      text: "He stops. He takes it in both hands, turns it over, finds his own stencil, and for a moment says nothing at all."
    },
    { say: "teobalt", text: "\"Item two. Solved.\"" },
    { say: "teobalt", text: "\"I had it down as stolen. I had made a list of suspects.\"" },
    { text: "A very small, very bright pause." },
    { say: "teobalt", text: "\"You are not on it. You have never been on it.\"" },
    { item: "Teobalt's stapler", n: -1 },
    { flag: "stapler_returned" },
    { coins: 10 },
    {
      add: { aff_teobalt: 4 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "teobalt", n: 4, why: "Returned his stapler" }); }
    },
    { jump: "choiceend_7" },
    { label: "opt_10" },
    { say: "rowan", text: "\"Would you play a game with me at some point?\"" },
    { say: "teobalt", text: "\"Thursday. I am making a list.\"" },
    { text: "A faint, regretful smile." },
    { say: "teobalt", text: "\"It is an excellent offer. I accept it for Thursday.\"" },
    { flag: "teobalt_thursday" },
    { jump: "choiceend_7" },
    { label: "opt_11" },
    { say: "rowan", text: "\"Sorry to bother you.\"" },
    { say: "teobalt", text: "\"It is no bother. It is, at worst, an interruption. And I like those, in moderation.\"" },
    { jump: "choiceend_7" },
    { label: "choiceend_7" },
    { time: 6 },
    { jump: "end_1" },
    { label: "next_2" },
    { say: "teobalt", text: "\"Rowan. Is the list working?\"" },
    { when: (s)=>!(!!s.flags["has_unloading_list"]), jump: "next_14" },
    { say: "rowan", text: "\"It's wonderful. It's teal.\"" },
    { say: "teobalt", text: "\"Teal. Yes.\"" },
    { text: "A very small, very pleased pause." },
    { say: "teobalt", text: "\"Nobody ever notices the teal.\"" },
    {
      add: { aff_teobalt: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "teobalt", n: 2, why: "Noticed the teal" }); } },
    { label: "next_14" },
    { label: "end_13" },
    { time: 3 },
    { when: (s)=>!((!!s.flags["found_stapler"]&&!!!s.flags["stapler_returned"])), jump: "next_16" },
    {
      choice: [
        { text: "Hand him the stapler you found.", goto: "opt_18" },
        { text: "Keep it a little longer, as a joke.", goto: "opt_19" }
      ]
    },
    { jump: "choiceend_17" },
    { label: "opt_18" },
    { say: "teobalt", text: "\"That is — \"" },
    {
      text: "He stops. He takes it in both hands, turns it over, finds his own stencil, and for a moment says nothing at all."
    },
    { say: "teobalt", text: "\"Item two. Solved.\"" },
    { say: "teobalt", text: "\"I had it down as stolen. I had made a list of suspects.\"" },
    { text: "A very small, very bright pause." },
    { say: "teobalt", text: "\"You are not on it. You have never been on it.\"" },
    {
      say: "teobalt",
      text: "\"Item three, since you have earned it, is the tuba. Somebody boarded with a tuba, and nobody has claimed it. A thing nobody owns is a thing nobody will collect.\""
    },
    { item: "Teobalt's stapler", n: -1 },
    { flag: "stapler_returned" },
    { flag: "teobalt_tuba_quest" },
    { coins: 10 },
    {
      add: { aff_teobalt: 4 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "teobalt", n: 4, why: "Returned his stapler" }); }
    },
    { jump: "choiceend_17" },
    { label: "opt_19" },
    { say: "teobalt", text: "\"…I beg your pardon?\"" },
    { say: "rowan", text: "\"Never mind. Here.\"" },
    { jump: "choiceend_17" },
    { label: "choiceend_17" },
    { label: "next_16" },
    { label: "end_15" },
    { when: (s)=>!(!!!s.flags["chat_teobalt_done"]), jump: "next_21" },
    {
      choice: [
        { text: "Have you got a moment between items? I've got a few questions.", goto: "opt_23" },
        { text: "\"I'll let you get back to it.\"", goto: "opt_24" }
      ]
    },
    { jump: "choiceend_22" },
    { label: "opt_23" },
    { say: "rowan", text: "\"Have you got a moment between items? I've got a few questions.\"" },
    { scene: "chat_teobalt" },
    { jump: "choiceend_22" },
    { label: "opt_24" },
    { say: "rowan", text: "\"I'll let you get back to it.\"" },
    { jump: "choiceend_22" },
    { label: "choiceend_22" },
    { label: "next_21" },
    { label: "end_20" },
    { label: "end_1" },
    { when: (s)=>!((!!s.flags["met_teobalt"]&&!!!s.flags["chat_teobalt_offered"])), jump: "next_26" },
    { flag: "chat_teobalt_offered" },
    { scene: "chat_teobalt" },
    { label: "next_26" },
    { label: "end_25" }
  ]
});

})(defineWorld,defineScene);</script>