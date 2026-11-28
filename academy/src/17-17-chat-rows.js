<script>/* 17-17-chat-rows.js */
(function(world,scene){// GENERIERT von campaign/tools/build.js aus src/17-chat-rows.pps — nicht von Hand ändern.
scene("chat_row_b2", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!(((!!s.flags["chat_hedda_done"]&&!!s.flags["chat_freya_done"])&&!!s.flags["chat_trixie_done"])),
      jump: "next_2"
    },
    { flag: "chat_row_b2_done" },
    { say: "freya", text: "\"That's the whole porch. You've done the rounds.\"" },
    { text: "The book comes down for a moment, and the pale blue eye is almost warm." },
    { say: "freya", text: "\"Come by tonight. We start at ten. The sausage will still be wrong.\"" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      prompt: "Who do you stay and talk to?",
      choice: [
        { text: "Stay with Hedda and her banner.", goto: "opt_4", when: (s)=>!!!s.flags["chat_hedda_done"] },
        { text: "Sit by Freya's chairs.", goto: "opt_5", when: (s)=>!!!s.flags["chat_freya_done"] },
        { text: "Hold still for Trixie and Belinda.", goto: "opt_6", when: (s)=>!!!s.flags["chat_trixie_done"] },
        { text: "\"I should get on. Thanks, all of you.\"", goto: "opt_7" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      choice: [
        { text: "\"What's the banner for, Hedda?\"", goto: "opt_9", when: (s)=>!!!s.flags["chat_hedda_1"] },
        {
          text: "\"Why the megaphone? You don't seem short of volume.\"",
          goto: "opt_10",
          when: (s)=>!!!s.flags["chat_hedda_2"]
        },
        { text: "Back to the porch.", goto: "opt_11" }
      ]
    },
    { jump: "choiceend_8" },
    { label: "opt_9" },
    { say: "rowan", text: "\"What's the banner for, Hedda?\"" },
    { say: "hedda", text: "\"Tonight's stew! It's a protest and a service announcement! 'Ask what's in the pot!'\"" },
    { text: "She jabs the brush at the red letters." },
    { say: "hedda", text: "\"People think a petition is a shout. A petition is a *list*. A list is what wins.\"" },
    { say: "rowan", text: "\"How many names have you got?\"" },
    {
      say: "hedda",
      text: "\"Eighty-one, since the harbour. I'd have ninety, but half of Rare Hall wouldn't sign without a lawyer.\" Fierce and quick, entirely delighted. \"I counted them twice. I always count twice.\""
    },
    {
      add: { aff_hedda: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "hedda", n: 2, why: "Asked about her cause" }); }
    },
    { flag: "chat_hedda_1" },
    { jump: "choiceend_8" },
    { label: "opt_10" },
    { say: "rowan", text: "\"Why the megaphone? You don't seem short of volume.\"" },
    {
      say: "hedda",
      text: "\"I'm *tiny*.\" Without a shred of embarrassment. \"In a crowd, nobody sees me. With a megaphone, nobody can miss me. It's not about being loud, it's about being the right size.\""
    },
    { say: "hedda", text: "\"And it makes the pigeons flinch. That's a bonus.\"" },
    {
      add: { aff_hedda: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "hedda", n: 1, why: "Took the megaphone seriously" }); }
    },
    { flag: "chat_hedda_2" },
    { jump: "choiceend_8" },
    { label: "opt_11" },
    { jump: "top" },
    { jump: "choiceend_8" },
    { label: "choiceend_8" },
    { when: (s)=>!((!!s.flags["chat_hedda_1"]&&!!s.flags["chat_hedda_2"])), jump: "next_13" },
    { flag: "chat_hedda_done" },
    { label: "next_13" },
    { label: "end_12" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    {
      choice: [
        {
          text: "\"Do you always lie on two chairs with a book on your face?\"",
          goto: "opt_15",
          when: (s)=>!!!s.flags["chat_freya_1"]
        },
        {
          text: "\"You said 'wicked by ten'. What does that mean, exactly?\"",
          goto: "opt_16",
          when: (s)=>!!!s.flags["chat_freya_2"]
        },
        { text: "Back to the porch.", goto: "opt_17" }
      ]
    },
    { jump: "choiceend_14" },
    { label: "opt_15" },
    { say: "rowan", text: "\"Do you always lie on two chairs with a book on your face?\"" },
    {
      say: "freya",
      text: "\"Only before ten.\" The book lifts. \"It's how I save my face for the evening. The rest of the day it's a rumour.\""
    },
    { say: "rowan", text: "\"What are you reading?\"" },
    {
      say: "freya",
      text: "\"Nothing. I have been looking at the same sentence since lunch. It is a very good sentence.\""
    },
    {
      add: { aff_freya: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "freya", n: 2, why: "Played along" }); } },
    { flag: "chat_freya_1" },
    { jump: "choiceend_14" },
    { label: "opt_16" },
    { say: "rowan", text: "\"You said 'wicked by ten'. What does that mean, exactly?\"" },
    {
      say: "freya",
      text: "\"It means that by ten I will tell you what I think of you, and then I will tell you what I should like to do about it.\" A cool, level pause. \"Both parts are, as a rule, flattering.\""
    },
    { say: "freya", text: "\"You'll want a water. Ask anyone. Everybody wants a water, eventually.\"" },
    {
      add: { aff_freya: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "freya", n: 1, why: "Asked straight" }); } },
    { flag: "chat_freya_2" },
    { jump: "choiceend_14" },
    { label: "opt_17" },
    { jump: "top" },
    { jump: "choiceend_14" },
    { label: "choiceend_14" },
    { when: (s)=>!((!!s.flags["chat_freya_1"]&&!!s.flags["chat_freya_2"])), jump: "next_19" },
    { flag: "chat_freya_done" },
    { label: "next_19" },
    { label: "end_18" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    {
      choice: [
        { text: "Who's Belinda?", goto: "opt_21", when: (s)=>!!!s.flags["chat_trixie_1"] },
        { text: "\"Do you keep bees at home?\"", goto: "opt_22", when: (s)=>!!!s.flags["chat_trixie_2"] },
        { text: "Back to the porch.", goto: "opt_23" }
      ]
    },
    { jump: "choiceend_20" },
    { label: "opt_21" },
    { say: "rowan", text: "\"Who's Belinda?\"" },
    {
      say: "trixie",
      text: "\"Honeybee! Very decent. Very busy. She's been on my finger since breakfast, and I have *not* been asked for a single piece of paperwork.\" A bright, gap-toothed grin. \"She's a good listener. Ask her anything. She'll wait till the end.\""
    },
    { say: "rowan", text: "\"Good morning, Belinda.\"" },
    {
      say: "trixie",
      text: "\"She says good morning!\" Wholly serious. \"She also says you've got a flower on your collar, which is nice, because that was me. I put it there when you weren't looking.\""
    },
    {
      add: { aff_trixie: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "trixie", n: 2, why: "Greeted the bee" }); } },
    { flag: "chat_trixie_1" },
    { jump: "choiceend_20" },
    { label: "opt_22" },
    { say: "rowan", text: "\"Do you keep bees at home?\"" },
    {
      say: "trixie",
      text: "\"My dad does! The orchard coast! Forty hives on a hillside, and a bee hotel under the eaves, which is for the ones with no home.\""
    },
    { text: "She rattles it off without drawing breath." },
    { say: "trixie", text: "\"I say good morning to the bees and they say it back. Mostly. In their own way.\"" },
    {
      say: "trixie",
      text: "\"It's sad here without them. I'm going to put a hotel under the bungalow roof. If you've got a spare plank, I'll love you forever.\""
    },
    {
      add: { aff_trixie: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "trixie", n: 2, why: "Asked about home" }); } },
    { flag: "chat_trixie_2" },
    { jump: "choiceend_20" },
    { label: "opt_23" },
    { jump: "top" },
    { jump: "choiceend_20" },
    { label: "choiceend_20" },
    { when: (s)=>!((!!s.flags["chat_trixie_1"]&&!!s.flags["chat_trixie_2"])), jump: "next_25" },
    { flag: "chat_trixie_done" },
    { label: "next_25" },
    { label: "end_24" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"I should get on. Thanks, all of you.\"" },
    { say: "hedda", text: "\"Come back! With a signature!\"" },
    { say: "trixie", text: "\"Bye! Belinda says bye!\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_row_b4", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!(((!!s.flags["chat_maisie_done"]&&!!s.flags["chat_fiona_done"])&&!!s.flags["chat_leona_done"])),
      jump: "next_2"
    },
    { flag: "chat_row_b4_done" },
    { say: "maisie", text: "\"Right! That's the lot of us. You can come by any time, love. Just mind the hot end.\"" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      prompt: "Who do you stay and talk to?",
      choice: [
        { text: "Watch Maisie work.", goto: "opt_4", when: (s)=>!!!s.flags["chat_maisie_done"] },
        { text: "Sit beside Fiona's candle.", goto: "opt_5", when: (s)=>!!!s.flags["chat_fiona_done"] },
        { text: "Sit with Leona on the step.", goto: "opt_6", when: (s)=>!!!s.flags["chat_leona_done"] },
        { text: "I should get on. It was good to meet you all.", goto: "opt_7" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      choice: [
        { text: "\"How does it work? The projector, I mean.\"", goto: "opt_9", when: (s)=>!!!s.flags["chat_maisie_1"] },
        {
          text: "\"Can I hold something? I'm not much use, but I can hand you things.\"",
          goto: "opt_10",
          when: (s)=>!!!s.flags["chat_maisie_2"]
        },
        { text: "Back to the porch.", goto: "opt_11" }
      ]
    },
    { jump: "choiceend_8" },
    { label: "opt_9" },
    { say: "rowan", text: "\"How does it work? The projector, I mean.\"" },
    { say: "maisie", text: "\"A lamp, some lenses and a lot of faith.\"" },
    { text: "She holds up a coil of wire like a trophy." },
    {
      say: "maisie",
      text: "\"Every hologram on the island is a slide with ambitions. I'm trying to make the light *stay put* long enough to be a thing.\""
    },
    { say: "rowan", text: "\"Is that possible?\"" },
    { say: "maisie", text: "\"Not yet. But 'not yet' is the best phrase in any language. It's got hope in it.\"" },
    {
      add: { aff_maisie: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "maisie", n: 2, why: "Asked how it works" }); }
    },
    { flag: "chat_maisie_1" },
    { jump: "choiceend_8" },
    { label: "opt_10" },
    { say: "rowan", text: "\"Can I hold something? I'm not much use, but I can hand you things.\"" },
    { say: "maisie", text: "\"A helper! Right. Screwdriver, the flat one — no, the *other* flat one. Ta.\"" },
    {
      text: "For a few minutes she says nothing at all, and you hold things in the places she points. It is the most quietly useful you have felt all day."
    },
    { say: "maisie", text: "\"You've got steady hands, you. Don't waste them.\"" },
    {
      add: { aff_maisie: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "maisie", n: 3, why: "Lent a hand" }); } },
    { flag: "chat_maisie_2" },
    { jump: "choiceend_8" },
    { label: "opt_11" },
    { jump: "top" },
    { jump: "choiceend_8" },
    { label: "choiceend_8" },
    { when: (s)=>!((!!s.flags["chat_maisie_1"]&&!!s.flags["chat_maisie_2"])), jump: "next_13" },
    { flag: "chat_maisie_done" },
    { label: "next_13" },
    { label: "end_12" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    {
      choice: [
        {
          text: "\"That candle's lit in broad daylight. Does it ever go out?\"",
          goto: "opt_15",
          when: (s)=>!!!s.flags["chat_fiona_1"]
        },
        { text: "\"What are you reading?\"", goto: "opt_16", when: (s)=>!!!s.flags["chat_fiona_2"] },
        { text: "Back to the porch.", goto: "opt_17" }
      ]
    },
    { jump: "choiceend_14" },
    { label: "opt_15" },
    { say: "rowan", text: "\"That candle's lit in broad daylight. Does it ever go out?\"" },
    {
      say: "fiona",
      text: "\"It has not gone out since I carried it in this morning.\" Low, slow, very grave. \"It is the only thing in the bungalow with any sense of occasion.\""
    },
    { say: "rowan", text: "\"Is it hard, keeping it alight?\"" },
    { say: "fiona", text: "\"Not at all. I simply don't open the window.\"" },
    { text: "The corner of her mouth moves, and she presses it flat again." },
    { say: "fiona", text: "\"That was a joke. Do not tell the others I make them.\"" },
    {
      add: { aff_fiona: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "fiona", n: 2, why: "Matched her deadpan" }); }
    },
    { flag: "chat_fiona_1" },
    { jump: "choiceend_14" },
    { label: "opt_16" },
    { say: "rowan", text: "\"What are you reading?\"" },
    { say: "fiona", text: "\"A book of very old, very upsetting poems. They are all about rain.\"" },
    { text: "She turns the leather cover so you can see the title." },
    { say: "fiona", text: "\"Do you like rain?\"" },
    {
      say: "rowan",
      text: "\"I grew up above a laundromat. I like anywhere with the windows closed and something warm in the next room.\""
    },
    {
      say: "fiona",
      text: "\"…\" A long, slow pause. \"That is the best thing anybody has said to me today. I shall not tell you so.\""
    },
    {
      add: { aff_fiona: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "fiona", n: 3, why: "Answered honestly" }); } },
    { flag: "chat_fiona_2" },
    { jump: "choiceend_14" },
    { label: "opt_17" },
    { jump: "top" },
    { jump: "choiceend_14" },
    { label: "choiceend_14" },
    { when: (s)=>!((!!s.flags["chat_fiona_1"]&&!!s.flags["chat_fiona_2"])), jump: "next_19" },
    { flag: "chat_fiona_done" },
    { label: "next_19" },
    { label: "end_18" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    {
      choice: [
        {
          text: "What do you like to do, when you're not playing?",
          goto: "opt_21",
          when: (s)=>!!!s.flags["chat_leona_1"]
        },
        {
          text: "\"Have you been in the bungalow long? Which bed is yours?\"",
          goto: "opt_22",
          when: (s)=>!!!s.flags["chat_leona_2"]
        },
        { text: "Back to the porch.", goto: "opt_23" }
      ]
    },
    { jump: "choiceend_20" },
    { label: "opt_21" },
    { say: "rowan", text: "\"What do you like to do, when you're not playing?\"" },
    {
      say: "leona",
      text: "\"Find out how buildings work. Where the stairs go. Who has the keys.\" Even, mild, entirely unhurried. \"It is relaxing. Everything has an order, if you look.\""
    },
    { say: "rowan", text: "\"Have you found out anything here?\"" },
    {
      say: "leona",
      text: "\"That the Commons has one front door and four ways out.\" A very small pause. \"That is a good number.\""
    },
    {
      add: { aff_leona: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "leona", n: 1, why: "Asked what she likes" }); }
    },
    { flag: "chat_leona_1" },
    { jump: "choiceend_20" },
    { label: "opt_22" },
    { say: "rowan", text: "\"Have you been in the bungalow long? Which bed is yours?\"" },
    {
      say: "leona",
      text: "\"This noon. The one by the window. I have made the bed.\" A beat. \"I remember what you told me. 'Rowan.' That is an easy name to remember.\""
    },
    { say: "rowan", text: "\"Thank you for remembering.\"" },
    { say: "leona", text: "\"People rarely say that.\" The faintest, mildest smile. \"I make a point of it.\"" },
    {
      add: { aff_leona: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "leona", n: 2, why: "Thanked her for remembering" }); }
    },
    { flag: "chat_leona_2" },
    { jump: "choiceend_20" },
    { label: "opt_23" },
    { jump: "top" },
    { jump: "choiceend_20" },
    { label: "choiceend_20" },
    { when: (s)=>!((!!s.flags["chat_leona_1"]&&!!s.flags["chat_leona_2"])), jump: "next_25" },
    { flag: "chat_leona_done" },
    { label: "next_25" },
    { label: "end_24" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"I should get on. It was good to meet you all.\"" },
    { say: "maisie", text: "\"Mind the cable, love!\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_row_b6", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!(((!!s.flags["chat_sammy_done"]&&!!s.flags["chat_tobias_done"])&&!!s.flags["chat_dmitri_done"])),
      jump: "next_2"
    },
    { flag: "chat_row_b6_done" },
    {
      say: "dmitri",
      text: "\"Hm.\" Slow and dry. \"That was a very full afternoon for bungalow 6. Come after midnight. It's better.\""
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      prompt: "Who do you stay and talk to?",
      choice: [
        { text: "Stay by Sammy at the edge of the shade.", goto: "opt_4", when: (s)=>!!!s.flags["chat_sammy_done"] },
        { text: "Lean on the rail by Tobias.", goto: "opt_5", when: (s)=>!!!s.flags["chat_tobias_done"] },
        { text: "Sit by Dmitri's hammock.", goto: "opt_6", when: (s)=>!!!s.flags["chat_dmitri_done"] },
        { text: "I should get on. Good to meet you all.", goto: "opt_7" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      choice: [
        { text: "\"Do you keep that coat on all the time?\"", goto: "opt_9", when: (s)=>!!!s.flags["chat_sammy_1"] },
        { text: "\"What brings you here, Sammy?\"", goto: "opt_10", when: (s)=>!!!s.flags["chat_sammy_2"] },
        { text: "Back to the porch.", goto: "opt_11" }
      ]
    },
    { jump: "choiceend_8" },
    { label: "opt_9" },
    { say: "rowan", text: "\"Do you keep that coat on all the time?\"" },
    { say: "sammy", text: "\"Always.\"" },
    { text: "Low, slow, ominous. Then, normal speed, very quickly:" },
    { say: "sammy", text: "\"Well — outside. Inside I hang it up. It's very heavy.\"" },
    { text: "He clears his throat and drops it again." },
    { say: "sammy", text: "\"It lends a certain atmosphere.\"" },
    { say: "rowan", text: "\"Does it work?\"" },
    {
      say: "sammy",
      text: "\"…Three people have asked me if I'm unwell since the harbour.\" A very small, hopeful pause. \"That is a very good result, I think.\""
    },
    {
      add: { aff_sammy: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sammy", n: 2, why: "Asked about the coat" }); }
    },
    { flag: "chat_sammy_1" },
    { jump: "choiceend_8" },
    { label: "opt_10" },
    { say: "rowan", text: "\"What brings you here, Sammy?\"" },
    {
      say: "sammy",
      text: "\"The cards. And the — the chance to be somebody.\" He clears his throat. \"Somebody who stands at the edge of a room and is *looked at*, not *looked past*. It's a bit more difficult than I planned.\""
    },
    { say: "rowan", text: "\"I'm looking at you.\"" },
    { say: "sammy", text: "\"…Yes.\" Normal voice, quite quiet. \"You are. That's — that was nice. Thank you.\"" },
    {
      add: { aff_sammy: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sammy", n: 3, why: "Looked at him" }); } },
    { flag: "chat_sammy_2" },
    { jump: "choiceend_8" },
    { label: "opt_11" },
    { jump: "top" },
    { jump: "choiceend_8" },
    { label: "choiceend_8" },
    { when: (s)=>!((!!s.flags["chat_sammy_1"]&&!!s.flags["chat_sammy_2"])), jump: "next_13" },
    { flag: "chat_sammy_done" },
    { label: "next_13" },
    { label: "end_12" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    {
      choice: [
        { text: "\"Is the new jacket really that obvious?\"", goto: "opt_15", when: (s)=>!!!s.flags["chat_tobias_1"] },
        { text: "\"What do you make of the Academy so far?\"", goto: "opt_16", when: (s)=>!!!s.flags["chat_tobias_2"] },
        { text: "Back to the porch.", goto: "opt_17" }
      ]
    },
    { jump: "choiceend_14" },
    { label: "opt_15" },
    { say: "rowan", text: "\"Is the new jacket really that obvious?\"" },
    { say: "tobias", text: "\"Stiff. Smells of the shop. Sleeves still creased.\"" },
    { text: "He does not take his hands out of his pockets." },
    { say: "tobias", text: "\"Don't worry. Give it a week. Then nobody can tell the new ones from the old ones.\"" },
    { say: "rowan", text: "\"Is that a good thing?\"" },
    { say: "tobias", text: "\"It's the only thing. A club for fat cats works hardest to hide who's new.\"" },
    {
      add: { aff_tobias: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tobias", n: 2, why: "Asked his opinion" }); } },
    { flag: "chat_tobias_1" },
    { jump: "choiceend_14" },
    { label: "opt_16" },
    { say: "rowan", text: "\"What do you make of the Academy so far?\"" },
    {
      say: "tobias",
      text: "\"A club for fat cats.\" Flat. \"Nothing against the cats. They can't help it. But I want a sister out of Saltgate, and this is the only door with my name on it.\""
    },
    { say: "rowan", text: "\"That's a good reason.\"" },
    {
      say: "tobias",
      text: "\"It's the *only* reason.\" A dry, level glance. \"Where I come from, you tell people your reasons, they know how to use them. Tell nobody. Mind your pockets.\""
    },
    {
      add: { aff_tobias: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tobias", n: 2, why: "Heard his reason" }); } },
    { flag: "chat_tobias_2" },
    { jump: "choiceend_14" },
    { label: "opt_17" },
    { jump: "top" },
    { jump: "choiceend_14" },
    { label: "choiceend_14" },
    { when: (s)=>!((!!s.flags["chat_tobias_1"]&&!!s.flags["chat_tobias_2"])), jump: "next_19" },
    { flag: "chat_tobias_done" },
    { label: "next_19" },
    { label: "end_18" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    {
      choice: [
        {
          text: "Do you actually sleep at night, or only talk about it?",
          goto: "opt_21",
          when: (s)=>!!!s.flags["chat_dmitri_1"]
        },
        { text: "What kind of tea?", goto: "opt_22", when: (s)=>!!!s.flags["chat_dmitri_2"] },
        { text: "Back to the porch.", goto: "opt_23" }
      ]
    },
    { jump: "choiceend_20" },
    { label: "opt_21" },
    { say: "rowan", text: "\"Do you actually sleep at night, or only talk about it?\"" },
    {
      say: "dmitri",
      text: "\"I sleep in the morning. In class. With my eyes open.\" A slow, dry smile. \"It is a very efficient system. Nobody has noticed, apart from the teachers.\""
    },
    { say: "rowan", text: "\"And the nights?\"" },
    {
      say: "dmitri",
      text: "\"The nights I watch. Tea, a thermos, a very good view of who comes home when.\" A beat. \"I do not repeat it. That is the other half of the system.\""
    },
    {
      add: { aff_dmitri: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "dmitri", n: 2, why: "Asked about his nights" }); }
    },
    { flag: "chat_dmitri_1" },
    { jump: "choiceend_20" },
    { label: "opt_22" },
    { say: "rowan", text: "\"What kind of tea?\"" },
    { say: "dmitri", text: "\"Strong. Black. Harbour-strong, which is a different kind of strong.\"" },
    { text: "For the first time he opens his eyes fully." },
    { say: "dmitri", text: "\"You ask about the tea first. Not the name, not the deck. The tea.\"" },
    {
      say: "dmitri",
      text: "\"Come by after midnight. I will pour you a cup. It will be, I think, the best conversation you have this week.\""
    },
    {
      add: { aff_dmitri: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "dmitri", n: 3, why: "Asked about the tea" }); }
    },
    { flag: "chat_dmitri_2" },
    { jump: "choiceend_20" },
    { label: "opt_23" },
    { jump: "top" },
    { jump: "choiceend_20" },
    { label: "choiceend_20" },
    { when: (s)=>!((!!s.flags["chat_dmitri_1"]&&!!s.flags["chat_dmitri_2"])), jump: "next_25" },
    { flag: "chat_dmitri_done" },
    { label: "next_25" },
    { label: "end_24" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"I should get on. Good to meet you all.\"" },
    { say: "sammy", text: (s)=>s.minutes < 720 ? "\"Good — morning. Yes. Good morning.\"" : s.minutes < 1080 ? "\"Good — afternoon. Yes. Good afternoon.\"" : "\"Good — evening. Yes. Good evening.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

})(defineWorld,defineScene);</script>