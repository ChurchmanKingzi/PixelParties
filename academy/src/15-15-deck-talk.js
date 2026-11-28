<script>/* 15-15-deck-talk.js */
(function(world,scene){// GENERIERT von campaign/tools/build.js aus src/15-deck-talk.pps — nicht von Hand ändern.
scene("shop_nathan", {
  steps: [
    { say: "rowan", text: "\"War Counselors. You said best deck in the format. Talk me through it.\"" },
    {
      say: "nathan",
      text: "\"SIX different dudes! Censpartan, Cykyran, Gorinthian, Harpthenean, Minocrete, Thebinxan, I can say them ALL, I practised in the shower! You play one a turn and every dude is better for every OTHER dude on the table. It's basically Thanksgiving!\"",
      mood: "happy"
    },
    { text: "Rowan's eyes have drifted out of focus. His lips are moving a half-second ahead of his voice." },
    {
      say: "rowan",
      text: "\"…One of each at a time. Each one stronger per Counselor out. War Chest pays for the Gathering Place, so the new one acts the turn it lands. Three or four out and the board does everything. Stuns. Doubled shots. Gold cannon.\" A breath. \"Over-commits every game. One sweep and the whole table goes at once. Right. *Right.*\""
    },
    { say: "nathan", text: "\"…Did you just say *sweep*?\"" },
    { say: "baylee", text: "\"He's right.\"" },
    { say: "nathan", text: "\"He's — okay, he's right! But nobody sweeps! It's rude!\"", mood: "laughing" },
    { say: "rowan", text: "\"Somebody always sweeps. I'd keep a Counselor in hand until I knew they couldn't.\"" },
    {
      say: "nathan",
      text: "\"A Counselor in HAND. Baylee! He said keep one in HAND! Nobody's ever told me that, they just tell me I'm loud!\"",
      mood: "happy"
    },
    {
      add: { aff_nathan: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "nathan", n: 2, why: "Took his deck seriously" }); }
    },
    { flag: "shop_nathan_done" },
    { time: 3 }
  ]
});

scene("deck_baylee", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_baylee"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "\"What do you run, Baylee? Only if you feel like saying.\"", goto: "opt_4" },
        { text: "Let the cards wait for now.", goto: "opt_5" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"What do you run, Baylee? Only if you feel like saying.\"" },
    { say: "baylee", text: "\"Big Stomp. Dinosaurs.\"" },
    { text: "He looks at his own hand for a moment." },
    { say: "baylee", text: "\"Not good. Fun, though.\"" },
    {
      add: { aff_baylee: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "baylee", n: 1, why: "Asked about his deck" }); }
    },
    { scene: "mutter_baylee" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { flag: "deck_skipped_baylee" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("mutter_baylee", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_baylee"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    { text: "Rowan's eyes have gone to the horizon. He talks to it, low and quick." },
    {
      say: "rowan",
      text: "\"…Güldefaber, Kit, Alex. Training. Performance. Stack the Summoning Magic until one hero can call a Gigantisaur. Four Chimeras to close. Stomp each turn for every hero beside a giant. Pier keeps the hand full.\" A beat. \"Slow. Honest. Heroes sit there for turns.\""
    },
    { say: "baylee", text: "\"…Yup.\" A very long pause. \"You've seen it.\"" },
    { say: "rowan", text: "\"Online. A few times. Never next to the man who plays it.\"" },
    { say: "baylee", text: "\"Folks think I'm asleep, those first turns. I'm not asleep.\"" },
    {
      add: { aff_baylee: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "baylee", n: 1, why: "Knew the deck" }); } },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_baylee"]) io.popup({ type: 'deck', id: "baylee" }); }
    },
    { flag: "deck_known_baylee" }
  ]
});

scene("deck_ed", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_ed"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "\"Cowboy hat, ranch, boots over the rail. Horses, I'd say. Warhorse, Sun Sword, everything piled on one hero?\"",
          goto: "opt_4",
          hint: "From his look"
        },
        { text: "\"What do you play, Ed?\"", goto: "opt_5" },
        { text: "Let the cards wait for now.", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"Cowboy hat, ranch, boots over the rail. Horses, I'd say. Warhorse, Sun Sword, everything piled on one hero?\""
    },
    { say: "ed", text: "\"Ha! Nope! Horses are lovely, I'd never say a word against a horse, but no.\"" },
    { say: "ed", text: "\"**MONKEES!** Two e's! Monkee Rodeo! The hat's for the *Rodeo!* Not the horse!\"" },
    { say: "rowan", text: "\"…Monkees. Right. That's — that's a better one than mine.\"" },
    {
      add: { aff_ed: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ed", n: 1, why: "Guessed wrong, cheerfully" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What do you play, Ed?\"" },
    {
      say: "ed",
      text: "\"Monkee Rodeo! Two e's! Every time I gain gold a Monkee wakes up and does something! Cheeky ones hit people, Nimble ones come out free, Non-Fungible ones pay twice!\""
    },
    { say: "ed", text: "\"I don't actually understand the Non-Fungible ones. Dad says it's financial.\"" },
    {
      add: { aff_ed: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ed", n: 1, why: "Asked about his deck" }); } },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { flag: "deck_skipped_ed" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    {
      text: "Rowan has stopped listening to the joke. His eyes are on the sea and his voice drops to a rapid undertone."
    },
    {
      say: "rowan",
      text: "\"…Gold in, Monkee out. Cheeky hits, Nimble free, Resilient free. Non-Fungible pays when it comes and when it goes. Wealth. Treasure Chest. Golden Bananas. Real money goes onto Logan as Invest Counters, rolls over, deletes a hero at end of turn. Smug Coin. Bamboo Shield.\" He frowns. \"Logan's the smallest hero on the table. Freeze him and the bank stops. Right.\""
    },
    { say: "ed", text: "\"Did he just say freeze my banker? Is that — can they do that? Is it dangerous?\"" },
    { say: "rowan", text: "\"Only if someone's watching the gold.\"" },
    { run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_ed"]) io.popup({ type: 'deck', id: "ed" }); } },
    { flag: "deck_known_ed" }
  ]
});

scene("deck_georgie", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_georgie"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "\"That dragon on your bag. Is the deck dragons?\"",
          goto: "opt_4",
          when: (s)=>!!s.flags["georgie_ember"],
          hint: "Ember is a clue"
        },
        { text: "\"Would it be all right if I asked what you play? You can say no.\"", goto: "opt_5" },
        { text: "Let the cards wait for now.", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"That dragon on your bag. Is the deck dragons?\"" },
    { say: "georgie", text: "\"…Yes.\"" },
    { text: "Barely a whisper. Then, quicker, as if she must say it before she loses the nerve:" },
    { say: "georgie", text: "\"Hatchery. Dragons, and eggs. The eggs come first.\"" },
    {
      add: { aff_georgie: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "georgie", n: 3, why: "Noticed Ember" }); } },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Would it be all right if I asked what you play? You can say no.\"" },
    {
      say: "georgie",
      text: "\"It's — Hatchery. Dragons and eggs. Rubin and Asriel and Luna Pele, she's — it's fine. It's a good deck.\""
    },
    { say: "georgie", text: "\"Sorry. I said it too quietly.\"" },
    {
      add: { aff_georgie: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "georgie", n: 2, why: "Asked gently" }); } },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { flag: "deck_skipped_georgie" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { text: "Rowan has gone very still. When he speaks it is to the middle distance, soft and fast." },
    {
      say: "rowan",
      text: "\"…Icy, Flaming, Shimmering eggs. Free, 1 HP. Worthless unless they break on your own turn. Sacrifice them into Green Dragoneer. Every sacrifice-summon, Rubin fires a Destruction spell on top. Black-Thorn Dragon, and neither can be touched by spells. Luna turns burns into cards.\" A breath. \"Tight. Never wastes a trigger.\""
    },
    { say: "georgie", text: "\"You — you know the *order*.\"" },
    { text: "She has gone pink to the ears." },
    { say: "georgie", text: "\"Nobody knows the order.\"" },
    { say: "rowan", text: "\"I saw it online. I've never seen it from this side.\"" },
    { say: "georgie", text: "\"…It's the best part. Nobody asks about the best part.\"" },
    {
      add: { aff_georgie: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "georgie", n: 1, why: "Knew the order of her deck" }); }
    },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_georgie"]) io.popup({ type: 'deck', id: "georgie" }); }
    },
    { flag: "deck_known_georgie" }
  ]
});

scene("deck_pippa", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_pippa"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "\"I've been wondering what a photographer plays. What's yours?\"", goto: "opt_4" },
        { text: "Let the cards wait for now.", goto: "opt_5" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"I've been wondering what a photographer plays. What's yours?\"" },
    { say: "pippa", text: "\"Slimes! They split when you hit them. More of them the worse it gets. Oof, I relate.\"" },
    { say: "pippa", text: "\"Alice, Stellan the cat, Barker. And a ridiculous amount of Cute Cheese.\"" },
    {
      add: { aff_pippa: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "pippa", n: 1, why: "Asked about her deck" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { flag: "deck_skipped_pippa" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { text: "Rowan is looking at the camera, but not through it. His voice comes out of the side of his mouth." },
    {
      say: "rowan",
      text: "\"…Slimy Infestation. Cloudy, Fiery, Shadowy, Splashy, Sparky, Shiny. Every slime does its job the moment it lands. Burn something forever. Freeze. Switch off. Slime Rancher doubles it. Shadowy brings them back. Alice hits for every creature that's sat a turn. Rain of Arrows hits the whole side.\" A pause. \"Wide board that lives a turn is the entire plan.\""
    },
    {
      say: "pippa",
      text: "\"Hang on — don't move —\" She clicks the shutter. \"That. That was your *face*. That was the face of somebody doing arithmetic. Does it do that every time?\""
    },
    { say: "rowan", text: "\"Every time.\"" },
    { say: "pippa", text: "\"When it's developed, I'm putting it on the wall.\"" },
    {
      add: { aff_pippa: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "pippa", n: 2, why: "Knew her deck" }); } },
    { run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_pippa"]) io.popup({ type: 'deck', id: "pippa" }); } },
    { flag: "deck_known_pippa" }
  ]
});

scene("deck_mikoto", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_mikoto"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "\"Would you mind telling me what you play, Mikoto? I'll understand if you'd rather not.\"", goto: "opt_4" },
        { text: "Let the cards wait for now.", goto: "opt_5" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"Would you mind telling me what you play, Mikoto? I'll understand if you'd rather not.\"" },
    {
      say: "mikoto",
      text: "\"Skeletons. Healers and mages, mostly. Sorry. They heal each other, and when one dies, The Bonegrinder turns it into a card. Is that all right? That's all right.\""
    },
    {
      add: { aff_mikoto: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "mikoto", n: 2, why: "Asked gently" }); } },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { flag: "deck_skipped_mikoto" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    {
      text: "Rowan's lips are moving. He is not looking at Mikoto any longer. He is looking at a board nobody else can see."
    },
    {
      say: "rowan",
      text: "\"…Tiny Bone Friends. Healer, Priest, Mage, Wizard. Necromancer brings one back. Treasure Skeleton draws. Bonegrinder turns every dead one into a card. Raise the Minions after a sweep, three at once. Vacarn is the weak point, he's always the weak point.\" A breath. \"Grinds. Doesn't rush. Patient.\""
    },
    {
      say: "mikoto",
      text: "\"You — you know all of them? Sorry. Sorry, I — nobody — they only ever know the Death Knight.\""
    },
    { say: "rowan", text: "\"The Death Knight's the dull one. The Healers are the deck.\"" },
    { say: "mikoto", text: "\"Oh.\"" },
    { text: "A small, wet laugh, stopped at once." },
    { say: "mikoto", text: "\"Oh, that's — thank you. Sorry. That's lovely.\"" },
    {
      add: { aff_mikoto: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "mikoto", n: 3, why: "Knew his deck" }); } },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_mikoto"]) io.popup({ type: 'deck', id: "mikoto" }); }
    },
    { flag: "deck_known_mikoto" }
  ]
});

scene("deck_gideon", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_gideon"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "\"I watched your game with the deckhand. Guardian Beasts, one beside the other, and you never attacked. Guardians of the Treasure Cave?\"",
          goto: "opt_4",
          when: (s)=>!!s.flags["saw_beasts"],
          hint: "From the game you watched"
        },
        { text: "\"What is it you run, exactly?\"", goto: "opt_5" },
        { text: "Let the cards wait for now.", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"I watched your game with the deckhand. Guardian Beasts, one beside the other, and you never attacked. Guardians of the Treasure Cave?\""
    },
    { say: "gideon", text: "\"Ma, Hou, Hu.\"" },
    { text: "A very small, very satisfied pause." },
    { say: "gideon", text: "\"You were watching the discard piles. Nobody watches the discard piles.\"" },
    {
      add: { aff_gideon: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "gideon", n: 2, why: "Read his deck" }); } },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What is it you run, exactly?\"" },
    {
      say: "gideon",
      text: "\"A deck.\" Mild. \"I should hate to spoil it for someone who might one day have to beat it.\""
    },
    { text: "He relents, by a quarter of an inch." },
    { say: "gideon", text: "\"Guardians of the Treasure Cave, Vance. I imagine you will meet them again.\"" },
    {
      add: { aff_gideon: 0 }
    },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { flag: "deck_skipped_gideon" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    {
      say: "rowan",
      text: "\"…Beasts only come down while your own pile's empty. Every one of them deletes cards when it lands. Yours. Mine. First Circle of Hell wipes an odd pile. Zhu skips a turn, eventually. Never attacks first, because every card he plays is a card he can't afford to lose.\" A breath. \"Lets Ma fill both piles. Right.\""
    },
    { say: "gideon", text: "\"How resourceful.\"" },
    { say: "rowan", text: "\"It only breaks if something lands in your pile and nothing is there to delete it.\"" },
    { say: "gideon", text: "\"…\"" },
    { text: "He squares his deck against the felt. Once. Twice." },
    { say: "gideon", text: "\"You may keep that thought. I shall be keeping it as well.\"" },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_gideon"]) io.popup({ type: 'deck', id: "gideon" }); }
    },
    { flag: "deck_known_gideon" }
  ]
});

scene("deck_inya", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_inya"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "Bunny hairclip, a bunny charm on the deck box. I'm going to guess bunnies.",
          goto: "opt_4",
          when: (s)=>!!!s.flags["inya_said_bunnies"],
          hint: "From her look"
        },
        {
          text: "What do you play, Inya? I won't say a word about bunnies.",
          goto: "opt_5",
          when: (s)=>!!!s.flags["inya_said_bunnies"]
        },
        { text: "\"You said bunnies. What's the plan?\"", goto: "opt_6", when: (s)=>!!s.flags["inya_said_bunnies"] },
        { text: "Let the cards wait for now.", goto: "opt_7" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"Bunny hairclip, a bunny charm on the deck box. I'm going to guess bunnies.\"" },
    { say: "inya", text: "\"It is *not* a pile.\" Instantly. \"Hop and Pop. It's a deck. There's a plan.\"" },
    {
      add: { aff_inya: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Spotted the bunnies" }); } },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What do you play, Inya? I won't say a word about bunnies.\"" },
    { say: "inya", text: "\"Hop and Pop. Bunnies.\" A narrow look. \"You promised.\"" },
    {
      add: { aff_inya: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 1, why: "Asked about her deck" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"You said bunnies. What's the plan?\"" },
    { say: "inya", text: "\"Hop and Pop. It's a deck.\" A narrow look. \"There's a plan. Don't say 'pile'.\"" },
    {
      add: { aff_inya: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 1, why: "Asked about her deck" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { flag: "deck_skipped_inya" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { text: "Rowan's eyes have unfocused. His voice runs on under his breath." },
    {
      say: "rowan",
      text: "\"…Bubbles soaks the hits. Cute Bunny, Cheering Rabbit, Town Guard, wide and cheap. Haressassins strike every turn, from the turn after they land. Bunny Bombs ticking in the back, and she picks when it goes. Deepsea Idol and Thicket for cover.\" A pause. \"Fast. Thin. Bubbles falls, everything falls.\""
    },
    { say: "inya", text: "\"…\"" },
    { text: "She looks at him for a long moment." },
    { say: "inya", text: "\"Who told you about Bubbles.\"" },
    { say: "rowan", text: "\"Nobody. It's the whole deck.\"" },
    { say: "inya", text: "\"Rude.\" Quietly, delighted. \"Accurate. But rude.\"" },
    {
      add: { aff_inya: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 1, why: "Understood the plan" }); } },
    { run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_inya"]) io.popup({ type: 'deck', id: "inya" }); } },
    { flag: "deck_known_inya" }
  ]
});

scene("deck_tomi", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_tomi"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "A binder on your hip and prices in your head. You count what everyone's holding. Gold? Wealth, Treasure Chests, a big pile?",
          goto: "opt_4",
          hint: "From his look"
        },
        { text: "\"Is your deck as much of a business as you are? What do you run?\"", goto: "opt_5" },
        { text: "Let the cards wait for now.", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"A binder on your hip and prices in your head. You count what everyone's holding. Gold? Wealth, Treasure Chests, a big pile?\""
    },
    {
      say: "tomi",
      text: "\"Ha! Right pocket, wrong direction.\" Delighted. \"I don't *pile* it, Wildcard. I take yours.\""
    },
    {
      say: "tomi",
      text: "\"Free Port. Thieving on all three heroes, Mimics, Pirates, Dirty Smugglers, and every turn your purse is a little emptier.\""
    },
    {
      add: { aff_tomi: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tomi", n: 1, why: "Nearly had it" }); } },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Is your deck as much of a business as you are? What do you run?\"" },
    {
      say: "tomi",
      text: "\"Free Port. Smugglers. I take your gold. Thieving on all three heroes, and then I buy with it.\""
    },
    {
      add: { aff_tomi: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tomi", n: 1, why: "Asked about his deck" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { flag: "deck_skipped_tomi" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { text: "Rowan has stopped listening to the patter. Under his breath, quick and flat:" },
    {
      say: "rowan",
      text: "\"…Thieving. Mimic. Deepsea Pirate. Dirty Smuggler. Golden Abomination redirects the income. Key buys the artifacts out from under you. Smuggler's Pier, so he spends it on the way past. Thieving Strikes, soft hits.\" A beat. \"Answers that cost gold can't be paid for. Gold Trap?\""
    },
    { say: "tomi", text: "\"Three. And you're the first person who's ever asked that without wanting to rob me.\"" },
    {
      add: { aff_tomi: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tomi", n: 1, why: "Understood his plan" }); } },
    { run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_tomi"]) io.popup({ type: 'deck', id: "tomi" }); } },
    { flag: "deck_known_tomi" }
  ]
});

scene("deck_magnus", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_magnus"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "You change lists every week or two, if I remember right. What's it this week?", goto: "opt_4" },
        { text: "Let the cards wait for now.", goto: "opt_5" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"You change lists every week or two, if I remember right. What's it this week?\"" },
    {
      say: "magnus",
      text: "\"Whatever the data says.\" A glance at the tablet. \"One-Two-Punch. Ghuanjun, Bill, Elana. Win rate fifty-nine point four.\" A very small pause. \"You remember that.\""
    },
    {
      add: { aff_magnus: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "magnus", n: 1, why: "Remembered how he plays" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { flag: "deck_skipped_magnus" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { text: "Rowan's eyes go to the stylus in Magnus's hand, and stay there, and his voice comes out low and fast." },
    {
      say: "rowan",
      text: "\"…Ferocious Tiger Kick, Blow of the Venom Snake, Whirlwind Strike. Three attacks a turn, the second and third with a bonus. Stun. Discard. Poison. First turn can't kill. Stranglehold and the Sun Sword next turn. Jump in the River keeps the one attacker alive.\" A breath. \"One hero deep. Every attack announced.\""
    },
    { say: "magnus", text: "\"You have looked at the same lists I have.\"" },
    { say: "rowan", text: "\"Everyone has. It's the best list on the ladder this week.\"" },
    { say: "magnus", text: "\"…It is.\"" },
    { text: "He does not say anything else for a moment. Then, carefully:" },
    { say: "magnus", text: "\"It is a clean list. It is not a deck I *love*.\"" },
    {
      add: { aff_magnus: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "magnus", n: 1, why: "Spoke his language" }); }
    },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_magnus"]) io.popup({ type: 'deck', id: "magnus" }); }
    },
    { flag: "deck_known_magnus" }
  ]
});

scene("deck_noor", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_noor"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "\"Would you tell me what you play, Noor?\"", goto: "opt_4" },
        { text: "Let the cards wait for now.", goto: "opt_5" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"Would you tell me what you play, Noor?\"" },
    { say: "noor", text: "\"To be precise —\"" },
    { text: "She closes the book on her pencil." },
    {
      say: "noor",
      text: "\"Countdown. The Doom Clock. Twenty counters end the game for whoever places the last one.\" A pause. \"It is entirely transparent. It seems only fair to give notice.\""
    },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { flag: "deck_skipped_noor" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { text: "Rowan's mouth has started moving a half-second before his voice does." },
    {
      say: "rowan",
      text: "\"…Doom Prophecy fetches the Clock with three counters on it. Only she takes them off. Eagle Warrior, Jaguar Warrior — enter by removing one. Basketskull, a fistful off, turned into damage. Warrior of Teocuilatl spends them as shields. Archers shoot when one lands.\" A breath. \"Twentieth one falls on whoever she's picked. Right. Right.\""
    },
    { say: "noor", text: "\"…You have said that in the correct order.\"" },
    {
      say: "rowan",
      text: "\"Transparent, and nearly impossible to interrupt. It's the most honest threat in the format.\""
    },
    { say: "noor", text: "\"Thank you.\"" },
    { text: "A very faint, very dry smile." },
    { say: "noor", text: "\"I have been trying to say that for two years.\"" },
    {
      add: { aff_noor: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "noor", n: 2, why: "Knew her deck" }); } },
    { run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_noor"]) io.popup({ type: 'deck', id: "noor" }); } },
    { flag: "deck_known_noor" }
  ]
});

scene("deck_livvie", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_livvie"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "Quick thing — what's in your box, Livvie?", goto: "opt_4" },
        { text: "Let the cards wait for now.", goto: "opt_5" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"Quick thing — what's in your box, Livvie?\"" },
    { say: "livvie", text: "\"Crystal Gifts.\"" },
    { text: "Eyes down, a small sideways look to see if it landed." },
    {
      say: "livvie",
      text: "\"Cooldin opens the Well on turn one. I give you a card a turn. It sits revealed in your hand, and it breaks something.\""
    },
    {
      add: { aff_livvie: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "livvie", n: 1, why: "Asked about her deck" }); }
    },
    { scene: "mutter_livvie" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { flag: "deck_skipped_livvie" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("mutter_livvie", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_livvie"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    { text: "Rowan has stopped looking at her. His voice is flat and very fast." },
    {
      say: "rowan",
      text: "\"…Crystal Well. A gift a turn. Crystals break spell levels, shuffling, hero effects, until you pay to get rid of them. Letter of Misinformations takes the best two cards. Mary draws for every gift. Slow, Magic Amber, Spreading Rumor strip the rest of the hand. Laser Volley asks for what's left.\" A breath. \"No board. Heroes like glass.\""
    },
    { say: "livvie", text: "\"…That's all of it.\"" },
    { text: "Her voice has gone quite small." },
    { say: "livvie", text: "\"Nobody has ever said all of it.\"" },
    { say: "rowan", text: "\"It's a gift economy. With teeth.\"" },
    { say: "livvie", text: "\"…That's what I call it.\" A tiny, tired smile. \"Don't tell anyone I do.\"" },
    {
      add: { aff_livvie: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "livvie", n: 2, why: "Knew her deck" }); } },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_livvie"]) io.popup({ type: 'deck', id: "livvie" }); }
    },
    { flag: "deck_known_livvie" }
  ]
});

scene("deck_jessica", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_jessica"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "Three caskets of jewellery. Is the deck the same idea? Everything you own piled onto one hero, Sun Sword, Warhorse?",
          goto: "opt_4",
          hint: "From her caskets"
        },
        { text: "What do you play, Jessica? I'd love to hear what a person with your taste builds.", goto: "opt_5" },
        { text: "Let the cards wait for now.", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"Three caskets of jewellery. Is the deck the same idea? Everything you own piled onto one hero, Sun Sword, Warhorse?\""
    },
    { say: "jessica", text: "\"How lovely.\"" },
    { text: "The most gracious tilt of the head." },
    { say: "jessica", text: "\"That was a considered guess. Dowry.\"" },
    {
      say: "jessica",
      text: "\"I out-spend people, Rowan. Willy takes five cards or a pile of gold, and all of it goes into jewellery for Boris.\""
    },
    {
      add: { aff_jessica: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "jessica", n: 3, why: "Read her deck" }); } },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What do you play, Jessica? I'd love to hear what a person with your taste builds.\"" },
    {
      say: "jessica",
      text: "\"Dowry. It is, I am told, an acquired taste: gold, artifacts, and a great deal of patience.\""
    },
    {
      add: { aff_jessica: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "jessica", n: 1, why: "Asked about her deck" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { flag: "deck_skipped_jessica" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { text: "Rowan's gaze drifts to the nearest casket, and goes through it." },
    {
      say: "rowan",
      text: "\"…Wealth. Treasure Chest. Mimic. A gold pile nobody else has. Sun Sword, Warhorse, the Vampiric Sword when it comes. All on Boris. Heavy Hit stuns, Quick Attack swings again, heals off the damage. Golden Apple borrows a hero of mine.\" A pause. \"Everything she paid for sits on one hero. Freeze him, stun him — the whole dowry sits.\""
    },
    { say: "jessica", text: "\"You read the hero card.\" She says it quietly. \"Most people read the jewellery.\"" },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_jessica"]) io.popup({ type: 'deck', id: "jessica" }); }
    },
    { flag: "deck_known_jessica" }
  ]
});

scene("deck_ashton", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_ashton"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "\"A rose, and you trim the thorns yourself. A flower with a very sharp edge. Rain of Arrows? A thousand small cuts?\"",
          goto: "opt_4",
          hint: "From his rose"
        },
        { text: "\"What do you play, Ashton? I assume it's flashy.\"", goto: "opt_5" },
        { text: "Let the cards wait for now.", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"A rose, and you trim the thorns yourself. A flower with a very sharp edge. Rain of Arrows? A thousand small cuts?\""
    },
    {
      say: "ashton",
      text: "\"Good heavens, no.\" Genuinely wounded. \"The thorns are for the roses, old thing. They are not a *strategy*.\""
    },
    { say: "ashton", text: "\"Spell Industrialization. Pollution. Naturally.\"" },
    {
      add: { aff_ashton: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ashton", n: 1, why: "Guessed wrong" }); } },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What do you play, Ashton? I assume it's flashy.\"" },
    { say: "ashton", text: "\"Spell Industrialization. Pollution. Naturally.\"" },
    {
      add: { aff_ashton: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ashton", n: 1, why: "Asked about his deck" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { flag: "deck_skipped_ashton" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { text: "Rowan's eyes have gone distant. He speaks without moving his head." },
    {
      say: "rowan",
      text: "\"…Pyroblast, as many targets as he likes. One Pollution Token on his own side for each. Every token shrinks the hand. Victorica lifts one a turn. Piranha is summoned by removing one. Spewer fires when one leaves. Rain of Arrows across my whole side.\" A breath. \"Eraser Beam, once a game. Slow start. Zones clog. Power on credit.\""
    },
    { say: "ashton", text: "\"On *credit!*\"" },
    { text: "He is, for a moment, entirely sincere." },
    { say: "ashton", text: "\"Somebody understands the economics.\"" },
    { say: "rowan", text: "\"It's a very beautiful way to lose, if you misjudge the tokens.\"" },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_ashton"]) io.popup({ type: 'deck', id: "ashton" }); }
    },
    { flag: "deck_known_ashton" }
  ]
});

scene("deck_victoria", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_victoria"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "\"The ribbons, the lace, the parasol. Is the deck pretty things? Birds and butterflies and healers?\"",
          goto: "opt_4",
          hint: "From her look"
        },
        { text: "\"Which cards do you play, Victoria? I'd like to hear how you choose.\"", goto: "opt_5" },
        { text: "Let the cards wait for now.", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"The ribbons, the lace, the parasol. Is the deck pretty things? Birds and butterflies and healers?\""
    },
    { say: "victoria", text: "\"Yes.\"" },
    { text: "A pause as the thought settles." },
    { say: "victoria", text: "\"How did you know that? I am told people do not usually guess it.\"" },
    {
      say: "victoria",
      text: "\"I chose each one because it is lovely. Pretty Things. The Moonlight Butterfly. The Golden Apple. The Rainbow's Arrow.\""
    },
    {
      add: { aff_victoria: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "victoria", n: 3, why: "Understood her deck" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Which cards do you play, Victoria? I'd like to hear how you choose.\"" },
    {
      say: "victoria",
      text: "\"The lovely ones.\" A calm blink. \"I am told this is not a strategy. I consider it one.\""
    },
    {
      add: { aff_victoria: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "victoria", n: 1, why: "Asked about her deck" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { flag: "deck_skipped_victoria" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { text: "Rowan's eyes have unfocused, and for a few seconds the words come out without a face behind them." },
    {
      say: "rowan",
      text: "\"…Moonlight Butterfly. Cute Bird, no Phoenix behind it. Rainbow's Arrow. Angelfeather Arrow, an arrow with no attack. Gems, every colour. Heal. Healing Melody. Golden Apple — borrows a hero of mine. Magic Ruby. No engine. No finisher. Wins if I beat myself.\""
    },
    { text: "He blinks. His eyes come back. He has said all of that out loud." },
    {
      say: "rowan",
      text: "\"I'm — that was out loud. I'm sorry. That was a rude thing to say about somebody's cards.\""
    },
    { say: "victoria", text: "\"It was perfectly accurate.\"" },
    { text: "She does not seem offended in the least." },
    {
      say: "victoria",
      text: "\"I am told it is not a strategy. I consider it one. I should like it very much if you were *kind* about the Golden Apple.\""
    },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_victoria"]) io.popup({ type: 'deck', id: "victoria" }); }
    },
    { flag: "deck_known_victoria" }
  ]
});

scene("deck_sunny", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_sunny"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "Towel, goggle tan, wet ponytail. Water, then? Deepsea Idols, sharks, something from the deep end?",
          goto: "opt_4",
          hint: "From her look"
        },
        { text: "\"What do you play? I'm guessing it's something with a lot of splash.\"", goto: "opt_5" },
        { text: "Let the cards wait for now.", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"Towel, goggle tan, wet ponytail. Water, then? Deepsea Idols, sharks, something from the deep end?\""
    },
    { say: "sunny", text: "\"Ha! Right pool, wrong temperature! It's the cold end. **Ice!**\"" },
    {
      say: "sunny",
      text: "\"Slip 'n Slide. Everything slides, nothing stays where you put it. Drives the control kids mental.\""
    },
    {
      add: { aff_sunny: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sunny", n: 2, why: "Close enough" }); } },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What do you play? I'm guessing it's something with a lot of splash.\"" },
    { say: "sunny", text: "\"Slip 'n Slide! Everything slides. No dramas.\"" },
    {
      add: { aff_sunny: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sunny", n: 1, why: "Asked about her deck" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { flag: "deck_skipped_sunny" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { text: "Rowan's mouth moves before his voice does, low and quick." },
    {
      say: "rowan",
      text: "\"…Pengu, Polar, Snobbit, Snowman. Skates for an extra slide. Spikeblock. Whoolmoth once every hero has a creature. Every Slippery slides into the neighbouring hero each turn, and every slide does something. Ingo gets paid per slide.\" A beat. \"Middle hero falls, outer ones aren't neighbours. Right.\""
    },
    { say: "sunny", text: "\"…Oh, he's *good*.\"" },
    { text: "She says it to the gulls." },
    { say: "sunny", text: "\"That's the whole weakness and he said it in one go. Rude.\"" },
    { say: "rowan", text: "\"It's only a weakness if the other side finds the middle hero.\"" },
    { say: "sunny", text: "\"That's what I said. Rude *and* clever.\"" },
    { run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_sunny"]) io.popup({ type: 'deck', id: "sunny" }); } },
    { flag: "deck_known_sunny" }
  ]
});

scene("deck_marit", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_marit"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "\"Hair like two flames, little enamel flames pinned all through it, and you stepped onto a bollard like it was a stage. Let me guess: Phoenix.\"",
          goto: "opt_4",
          hint: "From her look"
        },
        { text: "\"What do you play, Marit?\"", goto: "opt_5" },
        { text: "Let the cards wait for now.", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"Hair like two flames, little enamel flames pinned all through it, and you stepped onto a bollard like it was a stage. Let me guess: Phoenix.\""
    },
    {
      say: "marit",
      text: "\"**OH!** *Oh!* He is **GOOD!** Ladies and gentlemen, the stranger has **SEEN** me!\"",
      shake: true
    },
    { say: "marit", text: "\"**PHOENIX ENCORE!** The *rise!* The *fall!* The **RISE AGAIN!**\"", shake: true },
    {
      add: { aff_marit: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "marit", n: 3, why: "Read her from her look" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What do you play, Marit?\"" },
    {
      say: "marit",
      text: "\"**Phoenix Encore!** A *grand* revival, a discard pile in a *petting zoo!* Cute Cat, Cute Dog, Cute **PHOENIX!**\"",
      shake: true
    },
    {
      add: { aff_marit: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "marit", n: 2, why: "Asked about her deck" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { flag: "deck_skipped_marit" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { text: "Rowan has put one hand over his mouth. Behind it his voice is a steady, level murmur." },
    {
      say: "rowan",
      text: "\"…Cute Bird in front. It dies, she discards two, a Phoenix comes off the deck. Cats mill three. Dog comes back out of the pile. Skull Necklace pays on the way down. Glass of Marbles. Gravedigger Slap for every differently named creature in the pile.\" A breath. \"Right. *Right.*\""
    },
    { say: "marit", text: "\"Is he — is he doing a *monologue?* He's doing a **monologue!** Ladies and gentlemen —\"" },
    { say: "rowan", text: "\"Sorry. Sorry. The discard pile's the engine, not the bin. That's all.\"" },
    { say: "marit", text: "\"It is the **SECOND ACT!** *Thank* you!\"", shake: true },
    { run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_marit"]) io.popup({ type: 'deck', id: "marit" }); } },
    { flag: "deck_known_marit" }
  ]
});

scene("deck_rana", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_rana"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!(!!s.flags["rana_pressed"]), jump: "next_4" },
    { end: true },
    { label: "next_4" },
    { label: "end_3" },
    {
      choice: [
        { text: "\"Do you play? I'm not asking for a game. I just don't know what anybody's running.\"", goto: "opt_6" },
        { text: "Let the cards wait for now.", goto: "opt_7" }
      ]
    },
    { jump: "choiceend_5" },
    { label: "opt_6" },
    { say: "rowan", text: "\"Do you play? I'm not asking for a game. I just don't know what anybody's running.\"" },
    { scene: "answer_rana" },
    { jump: "choiceend_5" },
    { label: "opt_7" },
    { flag: "deck_skipped_rana" },
    { end: true },
    { jump: "choiceend_5" },
    { label: "choiceend_5" }
  ]
});

scene("answer_rana", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_rana"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    { say: "rana", text: "\"…\"" },
    { text: "A very long pause. The scowl does not change. Something in her shoulders does." },
    { say: "rana", text: "\"Debug Mode.\"" },
    { say: "rana", text: "\"Face-down cards. They each wait for one thing you do.\"" },
    { text: "A shrug that tries very hard to be indifferent." },
    { say: "rana", text: "\"It's not interesting.\"" },
    {
      add: { aff_rana: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "rana", n: 1, why: "Asked, and didn't push" }); }
    },
    { text: "Rowan says nothing for a moment. Then, so low she may not be meant to hear:" },
    {
      say: "rowan",
      text: "\"…Cybug LOCUST copies whatever you attach to my hero. LADYBUG cancels an Ability. ANTS punishes damage that doesn't kill. Bee, Centipede, Rhinoceros, Scarab. Each one waits for exactly one thing. Bakhm hits for every Surprise that fires. Paid for by deleting the matching artifact.\" A breath. \"Troop Annihilation refills them. Nobody plays it like that.\""
    },
    { say: "rana", text: "\"…You read the names.\" Under her breath. \"Nobody reads the names.\"" },
    { say: "rana", text: "\"Whatever.\"" },
    { flag: "rana_deck_talk" },
    { run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_rana"]) io.popup({ type: 'deck', id: "rana" }); } },
    { flag: "deck_known_rana" }
  ]
});

scene("deck_teobalt", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_teobalt"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "A clipboard, a rota, a list for everything. You'd play something that makes rules. Control? A lock?",
          goto: "opt_4",
          hint: "From his clipboard"
        },
        { text: "\"What do you play, Teobalt? I'd guess it involves procedure.\"", goto: "opt_5" },
        { text: "Let the cards wait for now.", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"A clipboard, a rota, a list for everything. You'd play something that makes rules. Control? A lock?\""
    },
    {
      say: "teobalt",
      text: "\"Three things.\" Brightly. \"One: yes. Two: *yes*. Three: I can't believe you guessed it.\""
    },
    { say: "teobalt", text: "\"Order of Tusca. Hatusbal forbids shuffling, and every Tuscan adds another clause.\"" },
    {
      add: { aff_teobalt: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "teobalt", n: 2, why: "Read his deck" }); } },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What do you play, Teobalt? I'd guess it involves procedure.\"" },
    {
      say: "teobalt",
      text: "\"Order of Tusca. Control. Hatusbal makes it impossible to shuffle, and each creature adds a clause.\""
    },
    { text: "A very small, very pleased pause." },
    { say: "teobalt", text: "\"Yes, that is how it sounds.\"" },
    {
      add: { aff_teobalt: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "teobalt", n: 1, why: "Asked about his deck" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { flag: "deck_skipped_teobalt" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { text: "Rowan has taken a half-step back. His voice is low and exact, as if reading from a sheet." },
    {
      say: "rowan",
      text: "\"…Aristocrat, Artist, Mystic, Prisoner. Each one a clause. No Potions. No multi-card draws. No extra gold. Natas makes a Master's Plan every turn and cancels the one card that mattered. Slow. Icy Grave. Forbidden Zone. Mr. Jiggles and a Haressassin grind for the damage.\" A breath. \"Plain mid-sized bodies. One Master's Plan a turn, no more.\""
    },
    { say: "teobalt", text: "\"…You are describing my deck.\"" },
    { text: "A very quiet, very serious voice." },
    {
      say: "teobalt",
      text: "\"That is the most accurate description I have ever heard of my deck, including my own.\""
    },
    {
      add: { aff_teobalt: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "teobalt", n: 1, why: "Knew his deck" }); } },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_teobalt"]) io.popup({ type: 'deck', id: "teobalt" }); }
    },
    { flag: "deck_known_teobalt" }
  ]
});

scene("post_baylee", {
  steps: [
    { when: (s)=>!(!!!s.flags["deck_known_baylee"]), jump: "next_2" },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_baylee"]) io.popup({ type: 'deck', id: "baylee" }); }
    },
    { flag: "deck_known_baylee" },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!((s.duels["ferry_baylee"]==="won")), jump: "next_4" },
    { text: "Baylee turns his hand over, one big dinosaur at a time, and studies the board." },
    { say: "baylee", text: "\"You didn't attack at all.\"" },
    {
      say: "rowan",
      text: "\"I waited until you'd stacked your Summoning Magic and then I killed the hero that would have called the Chimera. You never got to call it.\""
    },
    { say: "baylee", text: "\"Huh.\" Slowly. \"Good animal, that one. Big. Never got out of the barn.\"" },
    { say: "rowan", text: "\"If I'd let the Chimera land I'd have lost. It's the best card in your deck.\"" },
    { say: "baylee", text: "\"Don't tell Nathan I said that. He'd put it on a T-shirt.\"" },
    { jump: "end_3" },
    { label: "next_4" },
    { text: "Baylee sets down his last giant. It is, you notice, almost apologetic." },
    { say: "baylee", text: "\"Sorry. Chimera came down on turn six.\"" },
    {
      say: "rowan",
      text: "\"I should have killed Alex when he was still doing nothing. Everything else was built around him.\""
    },
    { say: "baylee", text: "\"That's right.\"" },
    { text: "Pleased, and visibly embarrassed about being pleased." },
    { say: "baylee", text: "\"You'd have to get him early. Most folks don't.\"" },
    { say: "baylee", text: "\"Your storm's something, though. Hit three of my big ones at once. I'd not seen that.\"" },
    { label: "end_3" },
    {
      add: { aff_baylee: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "baylee", n: 1, why: "Talked it through" }); } }
  ]
});

scene("post_ed", {
  steps: [
    { when: (s)=>!(!!!s.flags["deck_known_ed"]), jump: "next_2" },
    { run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_ed"]) io.popup({ type: 'deck', id: "ed" }); } },
    { flag: "deck_known_ed" },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!((s.duels["ferry_ed"]==="won")), jump: "next_4" },
    { text: "Ed is flat on his back on the planks with his hat on his chest, grinning at the sky." },
    {
      say: "ed",
      text: "\"Whoa. I didn't see the Storm come back around. It just — kept zapping! Every turn! Is that allowed?\""
    },
    {
      say: "rowan",
      text: "\"That's the whole deck. Gathering Storm attaches to a hero and keeps hitting three of your targets at the start of every turn.\""
    },
    {
      say: "ed",
      text: "\"Three! Every turn! My bananas didn't stand a chance.\" He sits up. \"I gained a lot of gold, though. Did you see how much gold I gained?\""
    },
    { say: "rowan", text: "\"I saw. If I hadn't destroyed Logan, that bank would have woken every Monkee at once.\"" },
    { jump: "end_3" },
    { label: "next_4" },
    { text: "Ed leaps up and does a lap of the rail, hat held on with one hand." },
    {
      say: "ed",
      text: "\"I WON! Did you see Logan? Did you see how much gold? It was like a bank robbery but the other way!\""
    },
    {
      say: "rowan",
      text: "\"You gained gold on three different turns and a Monkee woke up every time. I couldn't keep up.\""
    },
    { say: "ed", text: "\"That's the whole deck!\" He grins. \"It's a good deck, right? It wasn't just the hat.\"" },
    { say: "rowan", text: "\"It wasn't the hat. Although the hat helps.\"" },
    { label: "end_3" },
    {
      add: { aff_ed: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ed", n: 1, why: "Talked it through" }); } }
  ]
});

scene("post_georgie", {
  steps: [
    { when: (s)=>!(!!!s.flags["deck_known_georgie"]), jump: "next_2" },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_georgie"]) io.popup({ type: 'deck', id: "georgie" }); }
    },
    { flag: "deck_known_georgie" },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!((s.duels["ferry_georgie"]==="won")), jump: "next_4" },
    { text: "Georgie is looking at her last egg, which is still unbroken. She has gone very quiet." },
    {
      say: "georgie",
      text: "\"I couldn't break it. They only pay when they break on my turn, and you never let me have a turn where it mattered.\""
    },
    {
      say: "rowan",
      text: "\"I killed Asriel first, before he could sacrifice an egg the turn it came down. With him alive, every egg breaks on your turn.\""
    },
    { say: "georgie", text: "\"You noticed Asriel.\" A very small voice. \"Usually they notice the dragons.\"" },
    { say: "rowan", text: "\"The dragons are what people see. He's why they come so early.\"" },
    { text: "A tiny, astonished smile." },
    { say: "georgie", text: "\"That's — yes. That's what Pippa says.\"" },
    { jump: "end_3" },
    { label: "next_4" },
    {
      text: "Georgie has already stacked her cards into a tidy pile and is holding Ember, the green plush dragon, on her knee."
    },
    { say: "georgie", text: "\"Sorry.\"" },
    { say: "rowan", text: "\"You don't have to say sorry.\"" },
    {
      say: "georgie",
      text: "\"I always do. I can't stop.\" A pause. \"You attacked on turn four. I thought you'd attack on turn three.\""
    },
    {
      say: "rowan",
      text: "\"I wanted to see whether you'd break an egg early. You didn't, and then it was too late for me.\""
    },
    {
      say: "georgie",
      text: "\"Everyone breaks an egg early.\" She looks at her hands. \"You're the first person who waited.\""
    },
    { label: "end_3" },
    {
      add: { aff_georgie: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "georgie", n: 1, why: "Talked it through" }); }
    }
  ]
});

scene("post_mikoto", {
  steps: [
    { when: (s)=>!(!!!s.flags["deck_known_mikoto"]), jump: "next_2" },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_mikoto"]) io.popup({ type: 'deck', id: "mikoto" }); }
    },
    { flag: "deck_known_mikoto" },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!((s.duels["ferry_mikoto"]==="won")), jump: "next_4" },
    {
      text: "Mikoto is looking at the board with wide, unfocused eyes. A skeleton at the bottom of his discard pile has not quite finished falling over."
    },
    {
      say: "mikoto",
      text: "\"Sorry — oh. Sorry. You killed all my healers before they could heal anything. I didn't — that's — that's good. That's what you should do.\""
    },
    {
      say: "rowan",
      text: "\"I went after the Necromancer first. If he'd survived, Raise the Minions would have brought three back.\""
    },
    {
      say: "mikoto",
      text: "\"It would have! It would have, wouldn't it? I had it in my hand!\" A giggle, then quick embarrassment. \"Sorry. It was a very good plan.\""
    },
    { jump: "end_3" },
    { label: "next_4" },
    {
      text: "Mikoto stares at his board, and then at you, and then bursts into a breathless laugh that is half relief."
    },
    {
      say: "mikoto",
      text: "\"I won! I'm sorry, I'm so — I won. The Bonegrinder came down on turn five and it turned every skeleton you killed into a card.\""
    },
    { say: "rowan", text: "\"I should have left them alone. Every time I killed one I was drawing for you.\"" },
    {
      say: "mikoto",
      text: "\"Nothing's ever properly finished.\" Quietly, for him. \"That's — I've been trying to say that for years.\""
    },
    { label: "end_3" },
    {
      add: { aff_mikoto: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "mikoto", n: 1, why: "Talked it through" }); } }
  ]
});

scene("post_ashton", {
  steps: [
    { when: (s)=>!(!!!s.flags["deck_known_ashton"]), jump: "next_2" },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_ashton"]) io.popup({ type: 'deck', id: "ashton" }); }
    },
    { flag: "deck_known_ashton" },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!((s.duels["ferry_ashton"]==="won")), jump: "next_4" },
    { text: "Ashton regards a board that is mostly smoke." },
    { say: "ashton", text: "\"I over-leaked. I always over-leak. It's a vice.\"" },
    {
      say: "rowan",
      text: "\"You Pyroblasted three targets on turn two and your hand shrank to four cards. Then I could just wait.\""
    },
    {
      say: "ashton",
      text: "\"A sound plan. Waiting for me to run out of hand.\" He smiles ruefully. \"It's the one thing I can't afford, old thing. A patient opponent.\""
    },
    { say: "rowan", text: "\"Then I'll be patient.\"" },
    { jump: "end_3" },
    { label: "next_4" },
    { text: "Ashton sweeps the last cards together with a flourish." },
    { say: "ashton", text: "\"I do hope the lady was watching.\"" },
    {
      say: "rowan",
      text: "\"You Pyroblasted everything I put down and then laundered the tokens through the Piranhas. I didn't have an answer.\""
    },
    { say: "ashton", text: "\"Do tell her that.\"" },
    { text: "He glances at Jessica, who is looking at the sea." },
    { say: "ashton", text: "\"…Or don't. I'll tell her myself.\"" },
    { label: "end_3" },
    {
      add: { aff_ashton: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ashton", n: 1, why: "Talked it through" }); } }
  ]
});

scene("post_sunny", {
  steps: [
    { when: (s)=>!(!!!s.flags["deck_known_sunny"]), jump: "next_2" },
    { run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_sunny"]) io.popup({ type: 'deck', id: "sunny" }); } },
    { flag: "deck_known_sunny" },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!((s.duels["ferry_sunny"]==="won")), jump: "next_4" },
    {
      text: "Sunny is still on her face on the planks, counting push-ups aloud, and then rolls over with a grin and a towel on her face."
    },
    { say: "sunny", text: "\"Ten! No dramas! Nobody told me you'd go for the Whoolmoth first.\"" },
    {
      say: "rowan",
      text: "\"It was the only card that could slide into three of my heroes. If it landed, I'd have lost.\""
    },
    {
      say: "sunny",
      text: "\"It never landed. Clever.\" She sits up. \"I like your storm. It doesn't slide. It just waits.\""
    },
    { jump: "end_3" },
    { label: "next_4" },
    {
      text: "You are lying next to a seagull on your back, arms burning. Sunny rolls onto her side, propping her head on one hand."
    },
    {
      say: "sunny",
      text: "\"That was a proper game! Everything slides, and you kept the Spikeblock off your Hero for four turns. That's hard.\""
    },
    {
      say: "rowan",
      text: "\"I couldn't stop the Snowman, though. That froze me in position for a turn and I couldn't use the spell.\""
    },
    {
      say: "sunny",
      text: "\"That's the trick.\" Cheerfully. \"You can't stop everything. You can only choose what hurts less.\""
    },
    { label: "end_3" },
    {
      add: { aff_sunny: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sunny", n: 1, why: "Talked it through" }); } }
  ]
});

scene("post_marit", {
  steps: [
    { when: (s)=>!(!!!s.flags["deck_known_marit"]), jump: "next_2" },
    { run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_marit"]) io.popup({ type: 'deck', id: "marit" }); } },
    { flag: "deck_known_marit" },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!((s.duels["ferry_marit"]==="won")), jump: "next_4" },
    {
      say: "marit",
      text: "\"**ALAS!** *DEFEAT!* And what a defeat, ladies and gentlemen — the **GREATEST** defeat of the **MORNING!**\"",
      shake: true
    },
    {
      text: "The crowd, which has grown to a dozen, applauds. Marit takes a very small, very private bow and drops, mid-flourish, into her ordinary voice."
    },
    {
      say: "marit",
      text: "\"That was the Storm. It never stopped hitting. I couldn't get a Phoenix to stay on the board for more than a turn.\""
    },
    {
      say: "rowan",
      text: "\"The Cute Bird died while you only had one card in hand. You couldn't discard two, so nothing came off the deck. After that I just kept the Phoenix off the table.\""
    },
    {
      say: "marit",
      text: "\"You *starved* the Bird. Oh, that's cold.\" A bright, delighted laugh. \"I love it. Nobody's ever had the nerve.\""
    },
    {
      say: "rowan",
      text: "\"Your deck is gorgeous. I mean it. The discard pile as an engine. I'd never have built it.\""
    },
    { say: "marit", text: "\"*Thank* you. I stay up at night thinking nobody understands it.\"" },
    { text: "She looks, for a second, entirely sincere." },
    { say: "marit", text: "\"You do.\"" },
    { jump: "end_3" },
    { label: "next_4" },
    {
      say: "marit",
      text: "\"**THE PHOENIX!** Ladies and gentlemen, **BEHOLD** — the *PHOENIX!* **ALWAYS** the Phoenix!\"",
      shake: true
    },
    {
      text: "She takes a bow so deep the flames in her hair nearly sweep the planks. The small crowd cheers. And then she drops, mid-flourish, into her ordinary voice, the quick, wry one."
    },
    { say: "marit", text: "\"That was lovely. Thank you for letting me. Your Storm was very hard to play around.\"" },
    {
      say: "rowan",
      text: "\"I held Chain Lightning for three turns and you discarded two Cute Cats. I thought I had you, and then the Cute Bird died and the Phoenix came back.\""
    },
    {
      say: "marit",
      text: "\"From the ashes of my frankly terrible opening hand.\" A beat. \"I had no idea that would work. I really didn't.\""
    },
    { say: "rowan", text: "\"It works because you're willing to throw cards away. Most people can't.\"" },
    { say: "marit", text: "\"It's the **ONLY** thing I'm good at!\"", shake: true },
    { label: "end_3" },
    {
      say: "marit",
      text: "\"Properly, by the way, it's Marit. Not 'the one with the bows'. Come and find me at the commentary desk, Rowan Vance. I'll tell you *everything*.\""
    },
    {
      add: { aff_marit: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "marit", n: 1, why: "Talked it through" }); } }
  ]
});

scene("post_noor", {
  steps: [
    { when: (s)=>!(!!!s.flags["deck_known_noor"]), jump: "next_2" },
    { run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_noor"]) io.popup({ type: 'deck', id: "noor" }); } },
    { flag: "deck_known_noor" },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!((s.duels["ferry_noor"]==="won")), jump: "next_4" },
    { say: "noor", text: "\"To be precise, you did not win on time. You won on the board.\"" },
    { text: "She turns her last card face up." },
    { say: "noor", text: "\"I had four counters on the Clock and no way to use them.\"" },
    {
      say: "rowan",
      text: "\"I killed your Warriors before they could remove counters. If one had landed I'd have been two turns from losing.\""
    },
    {
      say: "noor",
      text: "\"It was a very clean read.\" Quiet, honest. \"I have not been beaten by a read in a long time.\""
    },
    { jump: "end_3" },
    { label: "next_4" },
    {
      say: "noor",
      text: "\"I announced it on turn two.\" A faint, almost mischievous pause. \"The Doom Clock reached twenty on turn nine. You were still surprised.\""
    },
    {
      say: "rowan",
      text: "\"I was. I knew it was coming and I still couldn't stop it. Every counter I tried to remove, you took back.\""
    },
    { say: "noor", text: "\"That is the value of notice. It does not help the person who receives it.\"" },
    { say: "rowan", text: "\"That's the best advertisement for a deck I've ever heard.\"" },
    { label: "end_3" },
    {
      add: { aff_noor: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "noor", n: 1, why: "Talked it through" }); } }
  ]
});

scene("post_livvie", {
  steps: [
    { when: (s)=>!(!!!s.flags["deck_known_livvie"]), jump: "next_2" },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_livvie"]) io.popup({ type: 'deck', id: "livvie" }); }
    },
    { flag: "deck_known_livvie" },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!((s.duels["ferry_livvie"]==="won")), jump: "next_4" },
    { text: "Livvie counts the five Smug Coins twice, each coin with great precision." },
    { say: "livvie", text: "\"Quick thing — your Gathering Storm broke a Crystal I handed you. Did you notice?\"" },
    { say: "rowan", text: "\"I noticed. I played around the Well by not taking the first one. It cost me tempo.\"" },
    {
      say: "livvie",
      text: "\"That's the intended counter.\" She looks, unexpectedly, impressed. \"Nobody works it out. They all take the gift.\""
    },
    { jump: "end_3" },
    { label: "next_4" },
    {
      text: "Livvie takes your five Smug Coins, then, a half-second later, hands three of them back without looking at you."
    },
    {
      say: "livvie",
      text: "\"The Crystal Well gave you a Crystal on turn one and you used it to break my own spell level.\""
    },
    { say: "rowan", text: "\"That was the whole deck: turn her own present against her.\"" },
    { say: "livvie", text: "\"Nobody does that.\"" },
    { text: "Eyes down, a small sideways look." },
    { say: "livvie", text: "\"It was quite clever. Don't say I said so.\"" },
    { label: "end_3" },
    {
      add: { aff_livvie: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "livvie", n: 1, why: "Talked it through" }); } }
  ]
});

scene("post_magnus", {
  steps: [
    { when: (s)=>!(!!!s.flags["deck_known_magnus"]), jump: "next_2" },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_magnus"]) io.popup({ type: 'deck', id: "magnus" }); }
    },
    { flag: "deck_known_magnus" },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!((s.duels["ferry_magnus"]==="won")), jump: "next_4" },
    { text: "Magnus is staring at the tablet. He has already started a note." },
    {
      say: "magnus",
      text: "\"One-Two-Punch cannot kill on the first turn. You knew that. You used the first turn to set up a Storm that kills before the second.\""
    },
    { say: "rowan", text: "\"It kills on the third. I wasn't racing you. I was making you commit.\"" },
    { say: "magnus", text: "\"Commit.\"" },
    { text: "A thin, careful smile that looks almost real." },
    { say: "magnus", text: "\"I committed. And you did not.\"" },
    {
      say: "rowan",
      text: "\"I don't think the deck you run is the point. The point is what you do when the list stops working.\""
    },
    { say: "magnus", text: "\"That is not a comfortable sentence.\"" },
    { jump: "end_3" },
    { label: "next_4" },
    { text: "Magnus makes a clean note on the tablet. Forty-one and one." },
    { say: "magnus", text: "\"Casual, ferry, unofficial. It did not count.\"" },
    { text: "But there is a look in his face that is not quite a smile." },
    { say: "magnus", text: "\"Your Storm was well timed.\"" },
    { say: "rowan", text: "\"You hit me three times a turn. I had one turn to answer.\"" },
    {
      say: "magnus",
      text: "\"And yet you did not hurry.\" He looks up. \"I would very much like to understand how you do that.\""
    },
    { say: "rowan", text: "\"Honestly? I don't know.\"" },
    { label: "end_3" },
    {
      add: { aff_magnus: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "magnus", n: 1, why: "Talked it through" }); } }
  ]
});

scene("post_inya", {
  steps: [
    { when: (s)=>!(!!!s.flags["deck_known_inya"]), jump: "next_2" },
    { run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_inya"]) io.popup({ type: 'deck', id: "inya" }); } },
    { flag: "deck_known_inya" },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!((s.duels["ferry_inya"]==="won")), jump: "next_4" },
    { text: "Inya looks at the board for a long time. Her last bunny is still on it." },
    { say: "inya", text: "\"I should have set off the Bomb on turn five.\"" },
    {
      say: "rowan",
      text: "\"You waited because you wanted to see whether I'd kill Bubbles. I didn't, and that was the mistake.\""
    },
    {
      say: "inya",
      text: "\"Don't be nice.\" Quick, sharp, almost cheerful. \"You attacked the Haressassins instead of the hero. They're my whole clock.\""
    },
    { say: "rowan", text: "\"They were the only part of it I could actually reach.\"" },
    { jump: "end_3" },
    { label: "next_4" },
    { text: "Inya's bunnies are scattered across the table in an enormous, happy mess." },
    {
      say: "inya",
      text: "\"That was *my* turn five. You kept the Bomb ticking and you didn't set it off, and it took three of your heroes down with it.\""
    },
    { say: "rowan", text: "\"I tried to wait you out. You didn't blink.\"" },
    { say: "inya", text: "\"Rabbits turn ninety degrees at full speed.\"" },
    { text: "Pointed, and very pleased with herself." },
    { say: "inya", text: "\"Name one of your storm clouds that can do that.\"" },
    { label: "end_3" },
    {
      add: { aff_inya: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 1, why: "Talked it through" }); } }
  ]
});

})(defineWorld,defineScene);</script>