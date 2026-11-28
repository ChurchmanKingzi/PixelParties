<script>/* 16-16-chat-hubs.js */
(function(world,scene){// GENERIERT von campaign/tools/build.js aus src/16-chat-hubs.pps — nicht von Hand ändern.
scene("chat_nathan", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_nathan_1"]&&!!s.flags["chat_nathan_2"])&&!!s.flags["shop_nathan_done"])&&!!s.flags["chat_nathan_x"])),
      jump: "next_2"
    },
    { flag: "chat_nathan_done" },
    {
      say: "nathan",
      text: "\"Okay, that's — we've covered, like, a THIRD of my life story! Come back for the rest! There's a lot of it and it's all great!\"",
      mood: "happy"
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "Where are you from, Nathan?", goto: "opt_4", when: (s)=>!!!s.flags["chat_nathan_1"] },
        {
          text: "What made you want to come here, of all places?",
          goto: "opt_5",
          when: (s)=>!!!s.flags["chat_nathan_2"]
        },
        {
          text: "What's the most embarrassing thing that's ever happened to you?",
          goto: "opt_6",
          when: (s)=>!!!s.flags["chat_nathan_x"]
        },
        { text: "Talk shop about his deck.", goto: "opt_7", when: (s)=>!!!s.flags["shop_nathan_done"] },
        { text: "\"I'd like to look around some more, Nathan. Thanks.\"", goto: "opt_8" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"Where are you from, Nathan?\"" },
    {
      say: "nathan",
      text: "\"Brinehaven! Four brothers, one bathroom, a dinner table the size of a postage stamp! You had to be louder than the food to get heard. That's not a personality, that's a survival adaptation.\"",
      mood: "happy"
    },
    { say: "rowan", text: "\"That explains the volume.\"" },
    { say: "nathan", text: "\"It explains EVERYTHING!\"", mood: "laughing" },
    {
      add: { aff_nathan: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "nathan", n: 1, why: "Asked about home" }); } },
    { flag: "chat_nathan_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["nathan"] = s.notes["nathan"] || []); if (a.indexOf("From a harbour town. One of four brothers; grew up shouting to be heard.") < 0) a.push("From a harbour town. One of four brothers; grew up shouting to be heard."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What made you want to come here, of all places?\"" },
    {
      say: "nathan",
      text: "\"Because at home there's the smart one, the strong one, the funny one — and then there's me. I'd like to be a different word.\"",
      mood: "grin"
    },
    { say: "rowan", text: "\"Which word?\"" },
    {
      say: "nathan",
      text: "\"I don't know yet! That's why I came! I figured the island would have one lying around!\"",
      mood: "happy"
    },
    {
      add: { aff_nathan: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "nathan", n: 2, why: "Asked him seriously" }); }
    },
    { flag: "chat_nathan_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["nathan"] = s.notes["nathan"] || []); if (a.indexOf("Wants a different word than 'the loud one'.") < 0) a.push("Wants a different word than 'the loud one'."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"What's the most embarrassing thing that's ever happened to you?\"" },
    {
      say: "nathan",
      text: "\"Oh, EASY. Okay. You ready? I was twelve. School bus. There's this girl in the back, Marcy, who has — had — the BEST laugh. I wanted to say hi.\"",
      mood: "grin"
    },
    {
      say: "nathan",
      text: "\"So I stood up and I shouted 'HI, MARCY' from the front. And the bus was quiet. I did not know the bus would be quiet! The bus is NEVER quiet!\"",
      mood: "happy"
    },
    { say: "rowan", text: "\"What happened?\"" },
    {
      say: "nathan",
      text: "\"Everyone said 'hi, Marcy' back. In unison. For the whole ride. For a MONTH.\"",
      mood: "laughing"
    },
    { say: "nathan", text: "\"…She married nobody. I checked. I'm just saying there's still time.\"" },
    {
      add: { aff_nathan: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "nathan", n: 1, why: "Heard the Marcy story" }); }
    },
    { flag: "chat_nathan_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["nathan"] = s.notes["nathan"] || []); if (a.indexOf("Once shouted 'HI, MARCY' across a quiet school bus. The whole bus said it back for a month.") < 0) a.push("Once shouted 'HI, MARCY' across a quiet school bus. The whole bus said it back for a month."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { scene: "shop_nathan" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { say: "rowan", text: "\"I'd like to look around some more, Nathan. Thanks.\"" },
    {
      say: "nathan",
      text: "\"Go! Go go go! Meet people! Come back and tell me everything! I'll know already, but still!\"",
      mood: "happy"
    },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_baylee", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_baylee_1"]&&!!s.flags["chat_baylee_2"])&&!!s.flags["chat_baylee_3"])&&!!s.flags["chat_baylee_x"])),
      jump: "next_2"
    },
    { flag: "chat_baylee_done" },
    {
      say: "baylee",
      text: "\"…That's about all I've got.\" A very small pause. \"Thanks for asking. Folks mostly don't.\""
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "How did you start playing, Baylee?", goto: "opt_4", when: (s)=>!!!s.flags["chat_baylee_1"] },
        {
          text: "It's a long way from the farm to here. What brought you?",
          goto: "opt_5",
          when: (s)=>!!!s.flags["chat_baylee_2"]
        },
        {
          text: "What's it like being the tallest person in every room?",
          goto: "opt_6",
          when: (s)=>!!!s.flags["chat_baylee_3"]
        },
        { text: "What's a morning on the farm like?", goto: "opt_7", when: (s)=>!!!s.flags["chat_baylee_x"] },
        { text: "Steer the talk to cards.", goto: "opt_8", when: (s)=>!!!s.flags["deck_known_baylee"] },
        { text: "I'll let you get back to the sea, Baylee.", goto: "opt_9" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"How did you start playing, Baylee?\"" },
    { say: "baylee", text: "\"Starter deck. Left on the counter at the feed store. Nineteen.\"" },
    { text: "He turns his hand over, like a man checking for rain." },
    {
      say: "baylee",
      text: "\"Read the card text for a week. Finger under the line. I'm slow at reading. Not dim. Slow.\""
    },
    { say: "rowan", text: "\"I don't think anyone who reads every line is slow.\"" },
    { say: "baylee", text: "\"…Yup.\"" },
    { text: "The sunburnt face does something complicated." },
    { say: "baylee", text: "\"Nobody's said that.\"" },
    {
      add: { aff_baylee: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "baylee", n: 2, why: "Respected how he reads" }); }
    },
    { flag: "chat_baylee_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["baylee"] = s.notes["baylee"] || []); if (a.indexOf("Learned the game at nineteen from a starter deck on a feed-store counter. Reads every card line by line.") < 0) a.push("Learned the game at nineteen from a starter deck on a feed-store counter. Reads every card line by line."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"It's a long way from the farm to here. What brought you?\"" },
    { say: "baylee", text: "\"Farm money. Dad put it by. Said it ought to go on something that mattered.\"" },
    { say: "baylee", text: "\"Seemed wrong to waste it on staying home.\"" },
    { say: "rowan", text: "\"I hope it does matter.\"" },
    { say: "baylee", text: "\"Me too.\" Plainly. \"Working on it.\"" },
    { flag: "chat_baylee_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["baylee"] = s.notes["baylee"] || []); if (a.indexOf("His father put the farm money by for something that mattered.") < 0) a.push("His father put the farm money by for something that mattered."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"What's it like being the tallest person in every room?\"" },
    { say: "baylee", text: "\"Doorways. Ceilings. People.\"" },
    { text: "A pause long enough to watch a gull." },
    { say: "baylee", text: "\"You learn to stand so folks can get past. Then you forget you're doing it.\"" },
    { say: "rowan", text: "\"I noticed. On the deck. You had your shoulders in.\"" },
    { say: "baylee", text: "\"…Yup. Most don't.\"" },
    {
      add: { aff_baylee: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "baylee", n: 1, why: "Noticed how he stands" }); }
    },
    { flag: "chat_baylee_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["baylee"] = s.notes["baylee"] || []); if (a.indexOf("Stands so people can get past him. Used to being walked around.") < 0) a.push("Stands so people can get past him. Used to being walked around."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"What's a morning on the farm like?\"" },
    { say: "baylee", text: "\"Half four. Never learned how not to.\"" },
    { say: "baylee", text: "\"Milk. Feed. Fix whatever broke in the night. Then breakfast, which is the good bit.\"" },
    { say: "rowan", text: "\"What's the good bit about it?\"" },
    {
      say: "baylee",
      text: "\"Quiet. Cows don't talk. Wind does. You hear it coming across the corn about a minute before it hits.\" A pause. \"Then it hits.\""
    },
    { say: "rowan", text: "\"Do you miss it?\"" },
    {
      say: "baylee",
      text: "\"…Yup.\" Simply. \"A bit. Not so much as I thought. There's a lot of weather here, too.\""
    },
    {
      add: { aff_baylee: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "baylee", n: 1, why: "Asked about the mornings" }); }
    },
    { flag: "chat_baylee_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["baylee"] = s.notes["baylee"] || []); if (a.indexOf("Wakes at half past four every day. Misses the quiet of the farm, a bit.") < 0) a.push("Wakes at half past four every day. Misses the quiet of the farm, a bit."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { scene: "deck_baylee" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { say: "rowan", text: "\"I'll let you get back to the sea, Baylee.\"" },
    { say: "baylee", text: "\"Yup. Mind the step.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_ed", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_ed_1"]&&!!s.flags["chat_ed_2"])&&!!s.flags["chat_ed_3"])&&!!s.flags["chat_ed_x"])),
      jump: "next_2"
    },
    { flag: "chat_ed_done" },
    {
      say: "ed",
      text: "\"That's my whole life story! Well — that's the parts where nobody got hurt. The rest is mostly injuries!\""
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "Tell me about the ranch, Ed.", goto: "opt_4", when: (s)=>!!!s.flags["chat_ed_1"] },
        { text: "What's first on your list for the island?", goto: "opt_5", when: (s)=>!!!s.flags["chat_ed_2"] },
        { text: "\"Does the hat ever come off?\"", goto: "opt_6", when: (s)=>!!!s.flags["chat_ed_3"] },
        {
          text: "Have you ever actually broken anything? Bones, I mean.",
          goto: "opt_7",
          when: (s)=>!!!s.flags["chat_ed_x"]
        },
        { text: "Steer the talk to cards.", goto: "opt_8", when: (s)=>!!!s.flags["deck_known_ed"] },
        { text: "I should go look at the rest of the ship. See you, Ed.", goto: "opt_9" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"Tell me about the ranch, Ed.\"" },
    {
      say: "ed",
      text: "\"Lazy V! Three thousand acres and one road, and the road's mostly a rumour! I've been bucked off four horses, a bull, a barn roof and one very surprised goat.\""
    },
    {
      say: "ed",
      text: "\"Mom says I'm half rope. She's right, I was walking on a fence before I was walking on the ground.\""
    },
    { say: "rowan", text: "\"And the other half?\"" },
    { say: "ed", text: "\"Hat!\"" },
    {
      add: { aff_ed: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ed", n: 1, why: "Asked about the ranch" }); } },
    { flag: "chat_ed_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["ed"] = s.notes["ed"] || []); if (a.indexOf("Grew up on the Lazy V Ranch. Calls himself half rope.") < 0) a.push("Grew up on the Lazy V Ranch. Calls himself half rope."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What's first on your list for the island?\"" },
    {
      say: "ed",
      text: "\"The crater! Then the ruins field! Then the north shore, which has a *sign* — it says DO NOT in capitals, and I think that's just rude. Somebody's got to answer a sign like that.\""
    },
    { say: "rowan", text: "\"And if somebody gets hurt?\"" },
    { say: "ed", text: "\"Then it's an adventure with a bandage! Is that dangerous? That's a bit dangerous. You in?\"" },
    {
      add: { aff_ed: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ed", n: 2, why: "Didn't tell him off" }); } },
    { flag: "chat_ed_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["ed"] = s.notes["ed"] || []); if (a.indexOf("First on his list: the crater, the ruins field, the north shore.") < 0) a.push("First on his list: the crater, the ruins field, the north shore."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"Does the hat ever come off?\"" },
    { say: "ed", text: "\"**NO.**\"" },
    { text: "Very fast, and very serious. Then, cheerfully, a half-second later:" },
    { say: "ed", text: "\"It was my grandad's. Rule one. Nobody touches the hat.\"" },
    { say: "rowan", text: "\"I wasn't going to.\"" },
    { say: "ed", text: "\"I know! You're a good guy! You can *look* at it, though.\"" },
    { text: "He tilts the brim a quarter-inch towards you, with the air of a man unveiling a statue." },
    {
      add: { aff_ed: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ed", n: 2, why: "Respected the hat" }); } },
    { flag: "chat_ed_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["ed"] = s.notes["ed"] || []); if (a.indexOf("The hat was his grandfather's. Nobody touches it.") < 0) a.push("The hat was his grandfather's. Nobody touches it."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"Have you ever actually broken anything? Bones, I mean.\"" },
    {
      say: "ed",
      text: "\"Collarbone! Twice! Left wrist! Right ankle! A rib — I think it was a rib — and three toes! Not at once! In order!\""
    },
    {
      say: "ed",
      text: "\"Mum kept the casts. She's got them on a shelf. There's a whole row. We call it the wall of fame.\""
    },
    { say: "rowan", text: "\"That is — more than I expected.\"" },
    {
      say: "ed",
      text: "\"It's a very *good* wall.\" He is glowing. \"The best bit is the nurse at the clinic back home knows me by my first name and she always does me a lollipop.\""
    },
    { say: "ed", text: "\"Do you think they've got lollipops at the infirmary here? Do you think I'd get a pass?\"" },
    {
      add: { aff_ed: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ed", n: 1, why: "Admired the wall of fame" }); }
    },
    { flag: "chat_ed_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["ed"] = s.notes["ed"] || []); if (a.indexOf("Has broken a collarbone twice, a wrist, an ankle, a rib and three toes. His mum keeps the casts on a shelf.") < 0) a.push("Has broken a collarbone twice, a wrist, an ankle, a rib and three toes. His mum keeps the casts on a shelf."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { scene: "deck_ed" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { say: "rowan", text: "\"I should go look at the rest of the ship. See you, Ed.\"" },
    { say: "ed", text: "\"See you on the sand! Bring rope!\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_georgie", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_georgie_1"]&&!!s.flags["chat_georgie_2"])&&!!s.flags["chat_georgie_3"])&&!!s.flags["chat_georgie_x"])),
      jump: "next_2"
    },
    { flag: "chat_georgie_done" },
    {
      say: "georgie",
      text: "\"Thank you for — for asking things. Normally people ask me about the winning.\" A tiny pause. \"You asked about the feather.\""
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "That feather is lovely. Is there a story to it?",
          goto: "opt_4",
          when: (s)=>!!!s.flags["chat_georgie_1"]
        },
        {
          text: "I'm nervous about playing at a table with people watching. I've never done it. Is it very hard?",
          goto: "opt_5",
          when: (s)=>!!!s.flags["chat_georgie_2"]
        },
        { text: "What do you do when you aren't playing?", goto: "opt_6", when: (s)=>!!!s.flags["chat_georgie_3"] },
        {
          text: "Have you met the boy with the lifebuoy? Branden?",
          goto: "opt_7",
          when: (s)=>(!!s.flags["met_branden"]&&!!!s.flags["chat_georgie_4"])
        },
        { text: "What's the best thing about tournaments?", goto: "opt_8", when: (s)=>!!!s.flags["chat_georgie_x"] },
        { text: "Steer the talk to cards.", goto: "opt_9", when: (s)=>!!!s.flags["deck_known_georgie"] },
        { text: "\"I'll leave you in peace, Georgie. Thank you.\"", goto: "opt_10" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"That feather is lovely. Is there a story to it?\"" },
    { say: "georgie", text: "\"Oh — thank you.\"" },
    { text: "She touches it, as if to make sure it is still there." },
    {
      say: "georgie",
      text: "\"I found it on the steps outside the hall where I played my first big final. Nobody else wanted it, and I thought somebody should.\""
    },
    { say: "rowan", text: "\"Did the final go well?\"" },
    { say: "georgie", text: "\"…It went fine.\"" },
    { text: "Barely a whisper, and then, braver:" },
    { say: "georgie", text: "\"It went very well. Sorry. That sounded like boasting.\"" },
    { say: "rowan", text: "\"It sounded like a feather story.\"" },
    {
      add: { aff_georgie: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "georgie", n: 2, why: "Asked about the feather" }); }
    },
    { flag: "chat_georgie_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["georgie"] = s.notes["georgie"] || []); if (a.indexOf("The dark-purple feather came from the steps outside the hall of her first big final.") < 0) a.push("The dark-purple feather came from the steps outside the hall of her first big final."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    {
      say: "rowan",
      text: "\"I'm nervous about playing at a table with people watching. I've never done it. Is it very hard?\""
    },
    { say: "georgie", text: "\"…Never?\"" },
    { text: "A flicker of surprise, and then something warmer." },
    { say: "georgie", text: "\"Then it's the hands. Everybody watches the hands. Don't. Watch the cards.\"" },
    {
      say: "georgie",
      text: "\"The cards are exactly the same as they were at home. They don't know anybody's looking.\""
    },
    { say: "rowan", text: "\"That's — actually very helpful.\"" },
    {
      say: "georgie",
      text: "\"I've had a lot of practice being frightened.\" A very small smile. \"I'm sorry. That wasn't a joke. It was a bit of a joke.\""
    },
    {
      add: { aff_georgie: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "georgie", n: 3, why: "Trusted her with it" }); }
    },
    { flag: "chat_georgie_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["georgie"] = s.notes["georgie"] || []); if (a.indexOf("Told you to watch the cards, not the hands.") < 0) a.push("Told you to watch the cards, not the hands."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"What do you do when you aren't playing?\"" },
    {
      say: "georgie",
      text: "\"Draw dragons. Eat pudding.\" She brightens, very slightly. \"And languages. Mother says it's good for me. It isn't. The verbs are horrible.\""
    },
    { say: "rowan", text: "\"Mine's worse. I took it for one term.\"" },
    { say: "georgie", text: "\"Then we could be bad at it together.\"" },
    { text: "The second the words leave her she goes red." },
    { say: "georgie", text: "\"If — if you wanted. It's fine if not.\"" },
    { say: "rowan", text: "\"I'd like that.\"" },
    {
      add: { aff_georgie: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "georgie", n: 2, why: "Offered to be bad at verbs with her" }); }
    },
    { flag: "chat_georgie_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["georgie"] = s.notes["georgie"] || []); if (a.indexOf("Draws dragons, eats pudding, is bad at languages.") < 0) a.push("Draws dragons, eats pudding, is bad at languages."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"Have you met the boy with the lifebuoy? Branden?\"" },
    { say: "georgie", text: "\"…Yes.\" Barely audible. \"He said I'm technically retired.\"" },
    {
      say: "georgie",
      text: "\"I used to be the youngest. It was — I liked it. People were gentle about it. He's *louder*, and he's ten, and he is already better at being young than I ever was.\""
    },
    { say: "rowan", text: "\"That's not a competition.\"" },
    { say: "georgie", text: "\"It feels like one.\"" },
    { text: "A very small, very brave pause." },
    { say: "georgie", text: "\"Is it bad that I want to win?\"" },
    { say: "rowan", text: "\"I don't think so.\"" },
    { flag: "chat_georgie_4" },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { say: "rowan", text: "\"What's the best thing about tournaments?\"" },
    { say: "georgie", text: "\"…The end.\"" },
    {
      say: "georgie",
      text: "\"Not the winning.\" Quickly. \"After. When the last handshake's done and everyone's tired and nobody's pretending any more, and somebody always has sandwiches.\""
    },
    {
      say: "georgie",
      text: "\"People share them. Everyone. Even the people who lost. It's the only time I'm in a room where nobody's looking at the table.\" A tiny, private smile. \"I like that part very much.\""
    },
    { say: "rowan", text: "\"I'll bring sandwiches.\"" },
    { say: "georgie", text: "\"…\"" },
    { text: "She looks at you for a long second." },
    { say: "georgie", text: "\"Okay.\"" },
    {
      add: { aff_georgie: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "georgie", n: 2, why: "Promised sandwiches" }); }
    },
    { flag: "chat_georgie_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["georgie"] = s.notes["georgie"] || []); if (a.indexOf("Likes the part of a tournament after the last handshake, when people share sandwiches.") < 0) a.push("Likes the part of a tournament after the last handshake, when people share sandwiches."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { scene: "deck_georgie" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_10" },
    { say: "rowan", text: "\"I'll leave you in peace, Georgie. Thank you.\"" },
    { say: "georgie", text: "\"Okay. Bye. Sorry — no. Not sorry.\" A breath. \"Bye.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_pippa", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_pippa_1"]&&!!s.flags["chat_pippa_2"])&&!!s.flags["chat_pippa_3"])&&!!s.flags["chat_pippa_x"])),
      jump: "next_2"
    },
    { flag: "chat_pippa_done" },
    {
      say: "pippa",
      text: "\"You're good at this. Most people want to be *in* the picture. You asked about the picture.\""
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "What are you hoping to find to photograph on the island?",
          goto: "opt_4",
          when: (s)=>!!!s.flags["chat_pippa_1"]
        },
        {
          text: "Do you know anybody here already?",
          goto: "opt_5",
          when: (s)=>(!!!s.flags["chat_pippa_2"]&&!!!s.flags["met_georgie"])
        },
        {
          text: "The girl with the green plush dragon — you were photographing her. Do you know her?",
          goto: "opt_6",
          when: (s)=>(!!!s.flags["chat_pippa_2"]&&!!s.flags["met_georgie"])
        },
        { text: "Why are you never in your own photographs?", goto: "opt_7", when: (s)=>!!!s.flags["chat_pippa_3"] },
        { text: "What's the best photograph you've ever taken?", goto: "opt_8", when: (s)=>!!!s.flags["chat_pippa_x"] },
        { text: "Steer the talk to cards.", goto: "opt_9", when: (s)=>!!!s.flags["deck_known_pippa"] },
        { text: "\"I'll let you get back to it. Thanks, Pippa.\"", goto: "opt_10" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"What are you hoping to find to photograph on the island?\"" },
    { say: "pippa", text: "\"Light. Tide pools. Hands doing something they've done a thousand times.\"" },
    { text: "She lifts the camera and does not click." },
    {
      say: "pippa",
      text: "\"And the one photograph where somebody looks like themselves. That's the whole job, really. Everything else is just practice.\""
    },
    { say: "rowan", text: "\"Have you taken one?\"" },
    { say: "pippa", text: "\"Not yet. Maybe the one of you at the rail. We'll see in a week.\"" },
    {
      add: { aff_pippa: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "pippa", n: 2, why: "Asked about her work" }); }
    },
    { flag: "chat_pippa_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["pippa"] = s.notes["pippa"] || []); if (a.indexOf("Wants one photograph where somebody looks like themselves.") < 0) a.push("Wants one photograph where somebody looks like themselves."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Do you know anybody here already?\"" },
    {
      say: "pippa",
      text: "\"No! That's why I'm shooting everyone I can before the boat docks. It's the quickest way I know of to find the ones I'm going to like.\""
    },
    { say: "pippa", text: "\"You find people through a lens. It's cheating. It works.\"" },
    {
      add: { aff_pippa: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "pippa", n: 1, why: "Asked about her" }); } },
    { flag: "chat_pippa_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["pippa"] = s.notes["pippa"] || []); if (a.indexOf("Shoots everyone she can to find the ones she will like.") < 0) a.push("Shoots everyone she can to find the ones she will like."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"The girl with the green plush dragon — you were photographing her. Do you know her?\"" },
    {
      say: "pippa",
      text: "\"Georgie. I met her ten minutes before you did. She's fourteen — did you know? Fourteen! National under-sixteens champion, and she asked me whether she was *allowed* to sit on the rope.\""
    },
    { say: "pippa", text: "\"I've decided I'm her older sister. It's not up for discussion.\"" },
    {
      add: { aff_pippa: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "pippa", n: 2, why: "Cared about Georgie" }); }
    },
    { flag: "chat_pippa_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["pippa"] = s.notes["pippa"] || []); if (a.indexOf("Has appointed herself Georgie's older sister.") < 0) a.push("Has appointed herself Georgie's older sister."); }
    },
    { flag: "pippa_georgie_sister" },
    { flag: "rel_pippa_georgie" },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"Why are you never in your own photographs?\"" },
    { say: "pippa", text: "\"Hm?\"" },
    { text: "The camera comes down an inch." },
    {
      say: "pippa",
      text: "\"Oh — that's — because somebody has to be behind it. It's a rule. There's always one person behind it.\""
    },
    { text: "A very small pause. It is quick, and she covers it with a grin, but it was there." },
    { say: "pippa", text: "\"Do you want to try? Take one of me. You'll be terrible. It'll be perfect.\"" },
    {
      add: { aff_pippa: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "pippa", n: 2, why: "Noticed she wasn't in the picture" }); }
    },
    { flag: "chat_pippa_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["pippa"] = s.notes["pippa"] || []); if (a.indexOf("Is never in her own photographs: 'somebody has to be behind the camera.'") < 0) a.push("Is never in her own photographs: 'somebody has to be behind the camera.'"); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { say: "rowan", text: "\"What's the best photograph you've ever taken?\"" },
    {
      say: "pippa",
      text: "\"Oh — easy. A man asleep on a night bus. Holding a goldfish in a bag. A real one. Alive. Swimming.\""
    },
    {
      say: "pippa",
      text: "\"He had his coat buttoned over it so that it'd stay warm, and he'd fallen asleep with his hand over the top, like a very small hat. I took it from the stairs. I've never printed it. I couldn't — it was too private.\""
    },
    { say: "rowan", text: "\"Why keep it?\"" },
    {
      say: "pippa",
      text: "\"Because it's the one where I thought, 'there's somebody who's looking after something.' And that's what I want to take, all the time. Somebody looking after something.\""
    },
    {
      add: { aff_pippa: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "pippa", n: 2, why: "Heard about the goldfish" }); }
    },
    { flag: "chat_pippa_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["pippa"] = s.notes["pippa"] || []); if (a.indexOf("Her best photograph is of a man asleep on a night bus with a goldfish in a bag, which she has never printed.") < 0) a.push("Her best photograph is of a man asleep on a night bus with a goldfish in a bag, which she has never printed."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { scene: "deck_pippa" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_10" },
    { say: "rowan", text: "\"I'll let you get back to it. Thanks, Pippa.\"" },
    { say: "pippa", text: "\"Hang on —\" Click. \"Okay. Go.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_mikoto", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_mikoto_1"]&&!!s.flags["chat_mikoto_2"])&&!!s.flags["chat_mikoto_3"])&&!!s.flags["chat_mikoto_x"])),
      jump: "next_2"
    },
    { flag: "chat_mikoto_done" },
    { say: "mikoto", text: "\"That's — that was nice. Sorry. I mean thank you, not sorry. I'm — I'm working on it.\"" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "What made you choose the Academy, Mikoto?", goto: "opt_4", when: (s)=>!!!s.flags["chat_mikoto_1"] },
        { text: "Does everybody get a nickname, or only me?", goto: "opt_5", when: (s)=>!!!s.flags["chat_mikoto_2"] },
        { text: "What are you most nervous about, today?", goto: "opt_6", when: (s)=>!!!s.flags["chat_mikoto_3"] },
        {
          text: "Do you only keep lists of things that could go wrong?",
          goto: "opt_7",
          when: (s)=>!!!s.flags["chat_mikoto_x"]
        },
        { text: "Steer the talk to cards.", goto: "opt_8", when: (s)=>!!!s.flags["deck_known_mikoto"] },
        { text: "\"I'll go and see more of the ship. Good talking to you, Mikoto.\"", goto: "opt_9" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"What made you choose the Academy, Mikoto?\"" },
    {
      say: "mikoto",
      text: "\"My mother looked it up. She thought, since I'm very good at lists, a place with lots of rules would suit me. Sorry. It does. Mostly.\""
    },
    { text: "A quick, high laugh, stopped at once." },
    { say: "mikoto", text: "\"There are fewer rules than I'd hoped.\"" },
    { say: "rowan", text: "\"Do you miss them?\"" },
    { say: "mikoto", text: "\"Yes. Rules are very kind. They tell you where the edge is.\"" },
    {
      add: { aff_mikoto: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "mikoto", n: 2, why: "Asked about him" }); } },
    { flag: "chat_mikoto_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["mikoto"] = s.notes["mikoto"] || []); if (a.indexOf("His mother thought a place full of rules would suit him.") < 0) a.push("His mother thought a place full of rules would suit him."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Does everybody get a nickname, or only me?\"" },
    {
      say: "mikoto",
      text: "\"Everybody! Sorry. It's — I can't help it. The captain's Bowler. The gull is Mrs. Pemberton. I haven't decided about the volcano yet, I'm waiting for it to do something.\""
    },
    { say: "rowan", text: "\"And what's mine, if I'd said no?\"" },
    {
      say: "mikoto",
      text: "\"Rowan.\" Very seriously. \"I wrote it down. I'd have used it sparingly. Like a good candle.\""
    },
    {
      add: { aff_mikoto: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "mikoto", n: 2, why: "Played along" }); } },
    { flag: "chat_mikoto_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["mikoto"] = s.notes["mikoto"] || []); if (a.indexOf("Nicknames everybody: the captain is Bowler, the gull is Mrs Pemberton.") < 0) a.push("Nicknames everybody: the captain is Bowler, the gull is Mrs Pemberton."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"What are you most nervous about, today?\"" },
    {
      say: "mikoto",
      text: "\"Everything. In order of likelihood. One: my first duel. Two: my roommate, whoever he is. Three: that I'll laugh at the wrong moment and somebody will think it's about them.\""
    },
    { say: "rowan", text: "\"I'm on that list too.\"" },
    { say: "mikoto", text: "\"Are you?\"" },
    { text: "A quick, startled look, magnified by the glasses." },
    { say: "mikoto", text: "\"Oh. Oh, that's — thank you. It's much better with two.\"" },
    {
      add: { aff_mikoto: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "mikoto", n: 3, why: "Admitted he was nervous too" }); }
    },
    { flag: "chat_mikoto_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["mikoto"] = s.notes["mikoto"] || []); if (a.indexOf("Keeps a list of everything that might go wrong. His first duel is at the top.") < 0) a.push("Keeps a list of everything that might go wrong. His first duel is at the top."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"Do you only keep lists of things that could go wrong?\"" },
    { say: "mikoto", text: "\"Oh — no. No, I — sorry. That's a very good question.\"" },
    { text: "He looks briefly stricken, as if he had been caught with a second notebook." },
    { say: "mikoto", text: "\"I keep two.\"" },
    {
      say: "mikoto",
      text: "\"The other one is nice things. It's much shorter. It's — it's got 'hot milk tea', and 'the sound the sea makes when the ship's engine stops', and 'when someone says \" sure \" and means it'.\""
    },
    { say: "rowan", text: "\"That's a good list.\"" },
    { say: "mikoto", text: "\"…Row-Row.\"" },
    { text: "A very small, very surprised voice." },
    { say: "mikoto", text: "\"Nobody's ever asked about the second one.\"" },
    {
      add: { aff_mikoto: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "mikoto", n: 3, why: "Asked about the second list" }); }
    },
    { flag: "chat_mikoto_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["mikoto"] = s.notes["mikoto"] || []); if (a.indexOf("Keeps two lists: what could go wrong, and nice things. Nobody had asked about the second one.") < 0) a.push("Keeps two lists: what could go wrong, and nice things. Nobody had asked about the second one."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { scene: "deck_mikoto" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { say: "rowan", text: "\"I'll go and see more of the ship. Good talking to you, Mikoto.\"" },
    { say: "mikoto", text: "\"Oh — you too! Sorry! Not sorry. Good. You too.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_gideon", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_gideon_1"]&&!!s.flags["chat_gideon_2"])&&!!s.flags["chat_gideon_3"])&&!!s.flags["chat_gideon_x"])),
      jump: "next_2"
    },
    { flag: "chat_gideon_done" },
    {
      say: "gideon",
      text: "\"That will do, Vance. I find that I have said rather more than I intended. Do not mention it to anyone.\" A quarter-inch of a smile. \"I shall know if you do.\""
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "How long have you been sitting at this table?", goto: "opt_4", when: (s)=>!!!s.flags["chat_gideon_1"] },
        { text: "\"Why the white gloves?\"", goto: "opt_5", when: (s)=>!!!s.flags["chat_gideon_2"] },
        {
          text: "You plainly have questions for me. Go on and ask.",
          goto: "opt_6",
          when: (s)=>!!!s.flags["chat_gideon_3"]
        },
        {
          text: "What do you make of the Commons? Do you know anyone there?",
          goto: "opt_7",
          when: (s)=>!!!s.flags["chat_gideon_x"]
        },
        { text: "Steer the talk to cards.", goto: "opt_8", when: (s)=>!!!s.flags["deck_known_gideon"] },
        { text: "\"I'll leave you to your cards, Gideon.\"", goto: "opt_9" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"How long have you been sitting at this table?\"" },
    {
      say: "gideon",
      text: "\"Since the harbour. It is the only real table on the ship. One must be seen to be using it.\" He squares the deck, once. \"A table that nobody is at is merely furniture.\""
    },
    { say: "rowan", text: "\"And a table somebody is at?\"" },
    { say: "gideon", text: "\"A position.\"" },
    {
      add: { aff_gideon: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "gideon", n: 1, why: "Asked about his habits" }); }
    },
    { flag: "chat_gideon_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["gideon"] = s.notes["gideon"] || []); if (a.indexOf("Has held the lounge table since the harbour: 'a table nobody sits at is furniture.'") < 0) a.push("Has held the lounge table since the harbour: 'a table nobody sits at is furniture.'"); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Why the white gloves?\"" },
    { say: "gideon", text: "\"Manners.\"" },
    { text: "He lays one hand flat on the felt, the way another boy might lay down a card." },
    { say: "gideon", text: "\"One should have clean hands when one touches things that belong to other people.\"" },
    { say: "gideon", text: "\"Cards, chiefly. Occasionally other things.\"" },
    { say: "rowan", text: "\"Which other things?\"" },
    { say: "gideon", text: "\"Hm.\"" },
    { text: "The grey eyes rest on you a moment." },
    { say: "gideon", text: "\"You do ask the right second question, Vance. It is a rare habit.\"" },
    {
      add: { aff_gideon: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "gideon", n: 2, why: "Asked the second question" }); }
    },
    { flag: "chat_gideon_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["gideon"] = s.notes["gideon"] || []); if (a.indexOf("Wears white gloves out of manners: clean hands for things that belong to other people.") < 0) a.push("Wears white gloves out of manners: clean hands for things that belong to other people."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"You plainly have questions for me. Go on and ask.\"" },
    { say: "gideon", text: "\"How very direct.\"" },
    { text: "He appears, for a moment, genuinely pleased." },
    { say: "gideon", text: "\"Where did you learn to play?\"" },
    {
      choice: [
        {
          text: "Online, mostly. I never played at a real table until today. I'd rather you didn't spread that around.",
          goto: "opt_11"
        },
        { text: "\"In a laundromat, between dryer cycles. It's a good place to learn patience.\"", goto: "opt_12" },
        { text: "\"I'd rather keep that to myself, thanks.\"", goto: "opt_13" }
      ]
    },
    { jump: "choiceend_10" },
    { label: "opt_11" },
    {
      say: "rowan",
      text: "\"Online, mostly. I never played at a real table until today. I'd rather you didn't spread that around.\""
    },
    { say: "gideon", text: "\"I shall not.\"" },
    { text: "He means it, which is the most unsettling part." },
    { say: "gideon", text: "\"That is a great deal to give a stranger, Vance. Thank you.\"" },
    {
      add: { aff_gideon: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "gideon", n: 2, why: "Was honest with him" }); }
    },
    { jump: "choiceend_10" },
    { label: "opt_12" },
    { say: "rowan", text: "\"In a laundromat, between dryer cycles. It's a good place to learn patience.\"" },
    {
      say: "gideon",
      text: "\"A laundromat.\" Slowly. \"Patience.\" Another quarter-inch. \"I begin to understand why you are quiet.\""
    },
    {
      add: { aff_gideon: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "gideon", n: 1, why: "Gave him a true answer" }); }
    },
    { jump: "choiceend_10" },
    { label: "opt_13" },
    { say: "rowan", text: "\"I'd rather keep that to myself, thanks.\"" },
    { say: "gideon", text: "\"A reasonable answer. Almost everyone says more.\"" },
    { text: "He makes a very small, dry note in his head." },
    { say: "gideon", text: "\"That is also informative.\"" },
    { jump: "choiceend_10" },
    { label: "choiceend_10" },
    { flag: "chat_gideon_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["gideon"] = s.notes["gideon"] || []); if (a.indexOf("Asks everybody questions and remembers every answer.") < 0) a.push("Asks everybody questions and remembers every answer."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"What do you make of the Commons? Do you know anyone there?\"" },
    { say: "gideon", text: "\"The cove.\"" },
    { text: "He says it with great precision, as if holding the word at arm's length." },
    { say: "gideon", text: "\"I have never set foot in it.\"" },
    {
      say: "gideon",
      text: "\"I have read a great deal. A beach, eight bungalows, a woman with a spoon. It sounds, I confess, extremely dull.\" A beat. \"It is also the only part of the Academy that I cannot see the whole of from the Tower.\""
    },
    { say: "rowan", text: "\"You don't like not being able to see?\"" },
    {
      say: "gideon",
      text: "\"I do not care for it, no.\" The quarter-inch smile. \"I make a point of finding out.\""
    },
    {
      add: { aff_gideon: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "gideon", n: 1, why: "Asked about the Commons" }); }
    },
    { flag: "chat_gideon_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["gideon"] = s.notes["gideon"] || []); if (a.indexOf("Calls the Commons 'the cove' and has never been there. Dislikes anywhere he cannot see the whole of.") < 0) a.push("Calls the Commons 'the cove' and has never been there. Dislikes anywhere he cannot see the whole of."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { scene: "deck_gideon" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { say: "rowan", text: "\"I'll leave you to your cards, Gideon.\"" },
    { say: "gideon", text: "\"Good morning, then.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_inya", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_inya_1"]&&!!s.flags["chat_inya_2"])&&!!s.flags["chat_inya_3"])&&!!s.flags["chat_inya_x"])),
      jump: "next_2"
    },
    { flag: "chat_inya_done" },
    {
      say: "inya",
      text: "\"Okay. That's enough. That was — that was more than I usually say to people.\" A narrow, fierce look. \"Don't make it weird.\""
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "Tell me about the rabbits. Properly. I won't call them bunnies.",
          goto: "opt_4",
          when: (s)=>!!!s.flags["chat_inya_1"]
        },
        { text: "What do you want out of the Academy, Inya?", goto: "opt_5", when: (s)=>!!!s.flags["chat_inya_2"] },
        { text: "What do you do when you lose?", goto: "opt_6", when: (s)=>!!!s.flags["chat_inya_3"] },
        {
          text: "Do the rabbits have anything to do with how you play?",
          goto: "opt_7",
          when: (s)=>!!!s.flags["chat_inya_x"]
        },
        { text: "Steer the talk to cards.", goto: "opt_8", when: (s)=>!!!s.flags["deck_known_inya"] },
        { text: "\"I'll leave you to it. Good talking to you, Inya.\"", goto: "opt_9" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"Tell me about the rabbits. Properly. I won't call them bunnies.\"" },
    { say: "inya", text: "\"…Rabbits.\"" },
    { text: "The amber eyes light up all at once, like a switch." },
    { say: "inya", text: "\"Nine, at home. Two lops, five spotted ones, a dwarf who's a menace, and Colonel.\"" },
    { say: "rowan", text: "\"Colonel?\"" },
    {
      say: "inya",
      text: "\"A Giant. Fifteen pounds. He isn't a rabbit, he's a *statement*. He sits on my feet when I study.\" A breath. \"I can list every breed by ear length. Do you want to hear it?\""
    },
    { say: "rowan", text: "\"Not all of it. Maybe the top three.\"" },
    {
      say: "inya",
      text: "\"Giant, Great Lop, Common Lop.\" Very fast. \"Ears, in that order. You listened. That's — fine.\""
    },
    {
      add: { aff_inya: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Asked about the rabbits" }); }
    },
    { flag: "chat_inya_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["inya"] = s.notes["inya"] || []); if (a.indexOf("Keeps nine rabbits at home, including a fifteen-pound one called Colonel.") < 0) a.push("Keeps nine rabbits at home, including a fifteen-pound one called Colonel."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What do you want out of the Academy, Inya?\"" },
    {
      say: "inya",
      text: "\"A pro seat.\" No hesitation. \"Not a favour. Not somebody's. *Earned.* I'm going to win it with the cards I've got, in my own name.\""
    },
    { say: "rowan", text: "\"Your own name?\"" },
    {
      say: "inya",
      text: "\"It's — a figure of speech.\" Fast and flat. \"I want the seat to be mine. That's all.\""
    },
    {
      add: { aff_inya: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Asked what she wanted" }); }
    },
    { flag: "chat_inya_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["inya"] = s.notes["inya"] || []); if (a.indexOf("Wants a pro seat she earned herself.") < 0) a.push("Wants a pro seat she earned herself."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"What do you do when you lose?\"" },
    { say: "inya", text: "\"Write it down.\"" },
    { text: "She does not look at you." },
    {
      say: "inya",
      text: "\"Every loss. One line, what I should have done. Four notebooks. I read them on the way to bed.\""
    },
    { say: "rowan", text: "\"Does it help?\"" },
    {
      say: "inya",
      text: "\"It's not supposed to *help*. It's supposed to *stay*.\" A very small pause. \"Don't tell Tomi. He'd put odds on it.\""
    },
    {
      add: { aff_inya: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 3, why: "Didn't laugh" }); } },
    { flag: "chat_inya_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["inya"] = s.notes["inya"] || []); if (a.indexOf("Writes down every loss, with one line on what she should have done.") < 0) a.push("Writes down every loss, with one line on what she should have done."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"Do the rabbits have anything to do with how you play?\"" },
    { say: "inya", text: "\"…\"" },
    { text: "She stares at you with enormous suspicion." },
    { say: "inya", text: "\"Why.\"" },
    { say: "rowan", text: "\"Because everything else about your deck seems to.\"" },
    {
      say: "inya",
      text: "\"…Colonel sits on my deck box. At home.\" Fast, flat, reluctant. \"It's a strategy. If he's sitting on it, I'm not shuffling. If I'm not shuffling, I'm thinking.\""
    },
    {
      say: "inya",
      text: "\"I do my best thinking with fifteen pounds of rabbit on a box of cards.\" A beat. \"Don't put it in a book.\""
    },
    {
      add: { aff_inya: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Took the rabbits seriously" }); }
    },
    { flag: "chat_inya_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["inya"] = s.notes["inya"] || []); if (a.indexOf("Does her best thinking with a rabbit sitting on her deck box.") < 0) a.push("Does her best thinking with a rabbit sitting on her deck box."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { scene: "deck_inya" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { say: "rowan", text: "\"I'll leave you to it. Good talking to you, Inya.\"" },
    { say: "inya", text: "\"Don't forget about the real game. I mean it.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_tomi", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_tomi_1"]&&!!s.flags["chat_tomi_2"])&&!!s.flags["chat_tomi_3"])&&!!s.flags["chat_tomi_x"])),
      jump: "next_2"
    },
    { flag: "chat_tomi_done" },
    {
      say: "tomi",
      text: "\"That's the whole sales pitch and the family history. Free, because I like you. The next one costs a Smug Coin.\" A grin. \"Friend price.\""
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "Where did you learn to trade?", goto: "opt_4", when: (s)=>!!!s.flags["chat_tomi_1"] },
        {
          text: "You keep saying 'friend price'. Does everyone get it?",
          goto: "opt_5",
          when: (s)=>!!!s.flags["chat_tomi_2"]
        },
        {
          text: "If you had to bet on how the first year goes, what would you say?",
          goto: "opt_6",
          when: (s)=>!!!s.flags["chat_tomi_3"]
        },
        { text: "What's the best trade you've ever made?", goto: "opt_7", when: (s)=>!!!s.flags["chat_tomi_x"] },
        { text: "Steer the talk to cards.", goto: "opt_8", when: (s)=>!!!s.flags["deck_known_tomi"] },
        { text: "\"I'll let you get back to business.\"", goto: "opt_9" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"Where did you learn to trade?\"" },
    {
      say: "tomi",
      text: "\"My uncle's stall at a flea market on the east docks. Age eight. First rule: never lie about the condition. Second rule: never lie about the price.\""
    },
    {
      say: "tomi",
      text: "\"Third rule: lie about nothing, and look like you're lying about everything. That's the whole job.\""
    },
    { say: "rowan", text: "\"Does the third rule work?\"" },
    { say: "tomi", text: "\"It's why they come back to check.\" Delighted. \"Information's inventory.\"" },
    {
      add: { aff_tomi: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tomi", n: 2, why: "Asked how he started" }); }
    },
    { flag: "chat_tomi_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["tomi"] = s.notes["tomi"] || []); if (a.indexOf("Learned to trade at an uncle's stall from the age of eight.") < 0) a.push("Learned to trade at an uncle's stall from the age of eight."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"You keep saying 'friend price'. Does everyone get it?\"" },
    {
      say: "tomi",
      text: "\"Everyone's a friend. Some are better friends. Commons kids get the best price.\" He taps the binder. \"I never cheat a Commons kid, and I give first-timers one free bad trade back. That's not charity. That's investment.\""
    },
    { say: "rowan", text: "\"And Gideon?\"" },
    { say: "tomi", text: "\"Gideon pays double. It's not personal. It's *marketing*.\"" },
    {
      add: { aff_tomi: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tomi", n: 2, why: "Asked about his rules" }); }
    },
    { flag: "chat_tomi_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["tomi"] = s.notes["tomi"] || []); if (a.indexOf("Commons kids get the best price. Gideon pays double.") < 0) a.push("Commons kids get the best price. Gideon pays double."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"If you had to bet on how the first year goes, what would you say?\"" },
    {
      say: "tomi",
      text: "\"Spectral wins the first week. Rare wins the first month. Commons wins the year.\" A shrug. \"Long odds, long game. Don't tell Gideon, he'll want to put money on it.\""
    },
    { say: "rowan", text: "\"Why would Commons win?\"" },
    {
      say: "tomi",
      text: "\"Because they're the ones who know what everything's worth. Prices don't care about a collar.\""
    },
    {
      add: { aff_tomi: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tomi", n: 1, why: "Played the odds with him" }); }
    },
    { flag: "chat_tomi_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["tomi"] = s.notes["tomi"] || []); if (a.indexOf("Thinks the Commons wins the long game.") < 0) a.push("Thinks the Commons wins the long game."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"What's the best trade you've ever made?\"" },
    {
      say: "tomi",
      text: "\"A bike.\" Instantly. \"For a card I'd pulled out of a pack of cereal. A *promo*. Not worth two Smug Coins on any market in the world. He wanted it more than the bike.\""
    },
    {
      say: "tomi",
      text: "\"That's the whole job, Wildcard. Find what somebody wants more than what they've got. Then be the person standing there.\""
    },
    { say: "rowan", text: "\"What happened to the bike?\"" },
    {
      say: "tomi",
      text: "\"Traded it for a binder. Binder for a bigger binder. And here we are.\" He pats the canvas bag. \"A very long chain, from one very stupid cereal.\""
    },
    {
      add: { aff_tomi: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tomi", n: 2, why: "Heard about the bike" }); }
    },
    { flag: "chat_tomi_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["tomi"] = s.notes["tomi"] || []); if (a.indexOf("Traded a promo card from a cereal box for a bike, and the bike for his first binder.") < 0) a.push("Traded a promo card from a cereal box for a bike, and the bike for his first binder."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { scene: "deck_tomi" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { say: "rowan", text: "\"I'll let you get back to business.\"" },
    { say: "tomi", text: "\"Come back with something to trade. Or a bet.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_magnus", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_magnus_1"]&&!!s.flags["chat_magnus_2"])&&!!s.flags["chat_magnus_3"])&&!!s.flags["chat_magnus_x"])),
      jump: "next_2"
    },
    { flag: "chat_magnus_done" },
    {
      say: "magnus",
      text: "\"That is quite enough. I have said more to you in the last ten minutes than to my own roommate.\""
    },
    { text: "He taps the stylus against his teeth." },
    { say: "magnus", text: "\"Do not let it go to your head.\"" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "Do you really keep a file on everyone?", goto: "opt_4", when: (s)=>!!!s.flags["chat_magnus_1"] },
        { text: "How do you pick your deck every week?", goto: "opt_5", when: (s)=>!!!s.flags["chat_magnus_2"] },
        {
          text: "Why does it matter so much to you, being ranked above me?",
          goto: "opt_6",
          when: (s)=>!!!s.flags["chat_magnus_3"]
        },
        {
          text: "What's your ladder handle? I never saw your real name.",
          goto: "opt_7",
          when: (s)=>!!!s.flags["chat_magnus_x"]
        },
        { text: "Steer the talk to cards.", goto: "opt_8", when: (s)=>!!!s.flags["deck_known_magnus"] },
        { text: "I should let you get back to the replays.", goto: "opt_9" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"Do you really keep a file on everyone?\"" },
    {
      say: "magnus",
      text: "\"On everyone who has beaten me. It is a short file.\" A thin, precise smile. \"It is, at present, one entry long.\""
    },
    { say: "rowan", text: "\"Do I get to see it?\"" },
    { say: "magnus", text: "\"No. But I update it every night.\"" },
    {
      add: { aff_magnus: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "magnus", n: 1, why: "Asked about the file" }); }
    },
    { flag: "chat_magnus_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["magnus"] = s.notes["magnus"] || []); if (a.indexOf("Keeps a file on everyone who has beaten him. It has one entry.") < 0) a.push("Keeps a file on everyone who has beaten him. It has one entry."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"How do you pick your deck every week?\"" },
    {
      say: "magnus",
      text: "\"The ladder. I take the three best lists of the week and look for what all three lose to.\" He does not look up. \"It is not creativity. It is arithmetic.\""
    },
    { say: "rowan", text: "\"That's more than most people do.\"" },
    { say: "magnus", text: "\"I am aware.\" A very small pause. \"Do you also do it? Pick by the numbers?\"" },
    {
      choice: [
        { text: "Sometimes. But mostly I just play what I understand.", goto: "opt_11" },
        { text: "No. I play the same deck every week. I've never changed it.", goto: "opt_12" }
      ]
    },
    { jump: "choiceend_10" },
    { label: "opt_11" },
    { say: "rowan", text: "\"Sometimes. But mostly I just play what I understand.\"" },
    { say: "magnus", text: "\"Understand.\"" },
    { text: "He writes the word on the tablet." },
    { say: "magnus", text: "\"I shall have to look up what that means in practice.\"" },
    {
      add: { aff_magnus: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "magnus", n: 1, why: "Answered honestly" }); } },
    { jump: "choiceend_10" },
    { label: "opt_12" },
    { say: "rowan", text: "\"No. I play the same deck every week. I've never changed it.\"" },
    {
      say: "magnus",
      text: "\"Never.\" The stylus stops. \"For *two years*. And it was *still* better than mine.\" A breath through the nose. \"Thank you. That is deeply unhelpful.\""
    },
    {
      add: { aff_magnus: -1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "magnus", n: -1, why: "Rubbed it in" }); } },
    { jump: "choiceend_10" },
    { label: "choiceend_10" },
    { flag: "chat_magnus_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["magnus"] = s.notes["magnus"] || []); if (a.indexOf("Picks his deck each week from the three best lists: 'arithmetic, not creativity.'") < 0) a.push("Picks his deck each week from the three best lists: 'arithmetic, not creativity.'"); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"Why does it matter so much to you, being ranked above me?\"" },
    {
      say: "magnus",
      text: "\"Because for two years I have been *second*, Vance.\" He says it very quietly. \"It is a rank nobody mentions. Nobody writes an article about the one below. Nobody makes a handle for the one below.\""
    },
    { say: "rowan", text: "\"I never knew you were there.\"" },
    { say: "magnus", text: "\"I know. That is what I find so difficult.\"" },
    { flag: "chat_magnus_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["magnus"] = s.notes["magnus"] || []); if (a.indexOf("Was ranked second for two years and nobody ever mentioned it.") < 0) a.push("Was ranked second for two years and nobody ever mentioned it."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"What's your ladder handle? I never saw your real name.\"" },
    { say: "magnus", text: "\"Prospero_GG.\"" },
    { text: "Quietly, as though there were somebody else it might hurt." },
    { say: "magnus", text: "\"You never typed it. I thought, perhaps, you had never noticed.\"" },
    { say: "rowan", text: "\"I noticed that somebody was always one rank behind.\"" },
    {
      say: "magnus",
      text: "\"…\" The stylus stops. \"That is — not what I expected. That is a more pleasant sentence than I had prepared for.\""
    },
    { say: "magnus", text: "\"I shall have to think about that.\"" },
    {
      add: { aff_magnus: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "magnus", n: 2, why: "Acknowledged the handle" }); }
    },
    { flag: "chat_magnus_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["magnus"] = s.notes["magnus"] || []); if (a.indexOf("His handle is Prospero_GG. He thought you had never noticed him.") < 0) a.push("His handle is Prospero_GG. He thought you had never noticed him."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { scene: "deck_magnus" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { say: "rowan", text: "\"I should let you get back to the replays.\"" },
    { say: "magnus", text: "\"I have all of them. One more will not hurt.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_noor", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_noor_1"]&&!!s.flags["chat_noor_2"])&&!!s.flags["chat_noor_3"])&&!!s.flags["chat_noor_x"])),
      jump: "next_2"
    },
    { flag: "chat_noor_done" },
    {
      say: "noor",
      text: "\"That is a more thorough conversation than I expected to have before docking. Thank you. I shall mark it down as a pleasant irregularity.\""
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "What got you interested in rules?", goto: "opt_4", when: (s)=>!!!s.flags["chat_noor_1"] },
        { text: "What do you want to do after the Academy?", goto: "opt_5", when: (s)=>!!!s.flags["chat_noor_2"] },
        {
          text: "Is there anywhere on the ship quiet enough for you, at midday? I'd gladly help keep the shouting down.",
          goto: "opt_6",
          when: (s)=>!!!s.flags["chat_noor_3"]
        },
        { text: "What does a head judge actually do?", goto: "opt_7", when: (s)=>!!!s.flags["chat_noor_x"] },
        { text: "Steer the talk to cards.", goto: "opt_8", when: (s)=>!!!s.flags["deck_known_noor"] },
        { text: "\"I'll leave you to article seven.\"", goto: "opt_9" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"What got you interested in rules?\"" },
    {
      say: "noor",
      text: "\"My grandmother.\" A small, private pause. \"She told me a promise is only as good as the person who can say what it meant. I wanted to be that person.\""
    },
    { say: "rowan", text: "\"Is it a good thing to be?\"" },
    {
      say: "noor",
      text: "\"It is a hard thing to be. But somebody has to stand at the line and say exactly where it is.\""
    },
    {
      add: { aff_noor: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "noor", n: 2, why: "Asked about her grandmother" }); }
    },
    { flag: "chat_noor_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["noor"] = s.notes["noor"] || []); if (a.indexOf("Her grandmother taught her that a promise is only as good as the person who can say what it meant.") < 0) a.push("Her grandmother taught her that a promise is only as good as the person who can say what it meant."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What do you want to do after the Academy?\"" },
    { say: "noor", text: "\"Be a head judge. Not a champion.\"" },
    { text: "She says it without apology, the way another girl might say she wants to be a pilot." },
    { say: "noor", text: "\"Somebody has to stand between the players and the clock.\"" },
    { say: "rowan", text: "\"I've never met anybody who wanted that.\"" },
    { say: "noor", text: "\"That is why there are so few good ones.\"" },
    {
      add: { aff_noor: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "noor", n: 2, why: "Respected her ambition" }); }
    },
    { flag: "chat_noor_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["noor"] = s.notes["noor"] || []); if (a.indexOf("Wants to be a head judge, not a champion.") < 0) a.push("Wants to be a head judge, not a champion."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    {
      say: "rowan",
      text: "\"Is there anywhere on the ship quiet enough for you, at midday? I'd gladly help keep the shouting down.\""
    },
    { say: "noor", text: "\"…\"" },
    { text: "She regards you for a moment, with great and courteous attention." },
    {
      say: "noor",
      text: "\"You asked, rather than assumed. Thank you. People usually either avoid the question or make it a debate.\""
    },
    {
      say: "noor",
      text: "\"The stern bench, at noon. It faces the wake. It is the quietest place on the ship, and it is not on the list of places to be seen.\""
    },
    { say: "rowan", text: "\"Then I'll make sure Nathan doesn't find it.\"" },
    { say: "noor", text: "\"A very small and well-chosen kindness.\" A faint dry smile. \"I accept it.\"" },
    {
      add: { aff_noor: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "noor", n: 3, why: "Asked, instead of assuming" }); }
    },
    { flag: "chat_noor_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["noor"] = s.notes["noor"] || []); if (a.indexOf("Needs a quiet place at midday: the stern bench.") < 0) a.push("Needs a quiet place at midday: the stern bench."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"What does a head judge actually do?\"" },
    { say: "noor", text: "\"A head judge does not decide who wins.\"" },
    { text: "She closes the book on her pencil." },
    { say: "noor", text: "\"She decides what it meant.\"" },
    {
      say: "noor",
      text: "\"A game is played. A card is misread. Two players come to the table with different stories. The judge must listen to both, and say what the rule is, and why, and she must say it in a way that both of them can live with.\""
    },
    { say: "rowan", text: "\"That sounds hard.\"" },
    {
      say: "noor",
      text: "\"It is the hardest thing I know.\" A faint, dry smile. \"I should like to be the person that people say it to without being afraid.\""
    },
    {
      add: { aff_noor: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "noor", n: 2, why: "Asked about her ambition" }); }
    },
    { flag: "chat_noor_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["noor"] = s.notes["noor"] || []); if (a.indexOf("A head judge decides what a rule meant, not who wins. She wants to be the judge nobody is afraid of.") < 0) a.push("A head judge decides what a rule meant, not who wins. She wants to be the judge nobody is afraid of."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { scene: "deck_noor" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { say: "rowan", text: "\"I'll leave you to article seven.\"" },
    { say: "noor", text: "\"Thank you. It is demanding.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_livvie", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_livvie_1"]&&!!s.flags["chat_livvie_2"])&&!!s.flags["chat_livvie_3"])&&!!s.flags["chat_livvie_x"])),
      jump: "next_2"
    },
    { flag: "chat_livvie_done" },
    {
      say: "livvie",
      text: "\"Quick thing — that's more than I usually give away for free. Don't tell Tomi. He'd want a cut.\""
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "How long have you been trading, Livvie?", goto: "opt_4", when: (s)=>!!!s.flags["chat_livvie_1"] },
        {
          text: "What's on that clipboard? Is it a list, or something you're making?",
          goto: "opt_5",
          when: (s)=>!!!s.flags["chat_livvie_2"]
        },
        {
          text: "I've got a hundred and forty Smug Coins and no idea what a week costs. Any advice?",
          goto: "opt_6",
          when: (s)=>!!!s.flags["chat_livvie_3"]
        },
        { text: "Why Game Design?", goto: "opt_7", when: (s)=>!!!s.flags["chat_livvie_x"] },
        { text: "Steer the talk to cards.", goto: "opt_8", when: (s)=>!!!s.flags["deck_known_livvie"] },
        { text: "\"I'll let you get back to your sums.\"", goto: "opt_9" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"How long have you been trading, Livvie?\"" },
    {
      say: "livvie",
      text: "\"Since I could count. There was a card shop in my town that gave you a shelf of free cards for working the till, so I worked the till.\""
    },
    { text: "Eyes down, a small sideways look." },
    { say: "livvie", text: "\"I know the price of every card in the Commons binder. To the coin.\"" },
    { say: "rowan", text: "\"That's impressive.\"" },
    { say: "livvie", text: "\"It's *arithmetic*. But — thank you.\"" },
    {
      add: { aff_livvie: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "livvie", n: 2, why: "Asked about her work" }); }
    },
    { flag: "chat_livvie_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["livvie"] = s.notes["livvie"] || []); if (a.indexOf("Has been trading since she could count. Worked the till at a card shop.") < 0) a.push("Has been trading since she could count. Worked the till at a card shop."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What's on that clipboard? Is it a list, or something you're making?\"" },
    { say: "livvie", text: "\"…Both.\"" },
    {
      text: "She holds it a half-inch closer to her chest, then, after a pause, turns it round. A tidy column of Smug Coins, and in the margin, in very small letters, a drawing of a card."
    },
    { say: "livvie", text: "\"Spare Change. A common. It costs nothing and pays one Smug Coin when it dies.\"" },
    { say: "rowan", text: "\"That's good. That's really good.\"" },
    { say: "livvie", text: "\"It's a *common*.\"" },
    { text: "But the corner of her mouth moves." },
    { say: "livvie", text: "\"I do them on the backs of receipts. It's cheaper than paper.\"" },
    {
      add: { aff_livvie: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "livvie", n: 3, why: "Praised her design" }); }
    },
    { flag: "chat_livvie_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["livvie"] = s.notes["livvie"] || []); if (a.indexOf("Designs cards on the backs of receipts. Her best so far is 'Spare Change'.") < 0) a.push("Designs cards on the backs of receipts. Her best so far is 'Spare Change'."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"I've got a hundred and forty Smug Coins and no idea what a week costs. Any advice?\"" },
    {
      say: "livvie",
      text: "\"Quick thing — ninety if you eat the Commons breakfast, a hundred and ten if you don't, plus sleeves, plus whatever Tomi's selling you as a necessity.\" Fast, exact, almost relaxed. \"Don't buy sleeves from Tomi. Buy them from me. I'm cheaper and I don't call it 'friend price'.\""
    },
    { say: "rowan", text: "\"I'll remember that.\"" },
    { say: "livvie", text: "\"Good. Don't make it a favour. Pay me a Smug Coin and it's a transaction.\"" },
    { text: "A very small, very real smile." },
    { say: "livvie", text: "\"Transactions I can do.\"" },
    {
      add: { aff_livvie: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "livvie", n: 2, why: "Asked for advice" }); } },
    { flag: "chat_livvie_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["livvie"] = s.notes["livvie"] || []); if (a.indexOf("A week costs about ninety Smug Coins with the Commons breakfast, a hundred and ten without.") < 0) a.push("A week costs about ninety Smug Coins with the Commons breakfast, a hundred and ten without."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"Why Game Design?\"" },
    { say: "livvie", text: "\"Quick thing — because the best cards are designed by someone who's been hungry.\"" },
    {
      say: "livvie",
      text: "\"You can tell. It's in the costs. A good cheap card, the kind that does exactly one thing well, was made by somebody who knew what one thing was worth.\""
    },
    { say: "rowan", text: "\"And a bad one?\"" },
    {
      say: "livvie",
      text: "\"Somebody who's never had to count.\" A small, sideways look. \"That's why I'm good. I've always had to count.\""
    },
    {
      add: { aff_livvie: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "livvie", n: 2, why: "Asked why design" }); } },
    { flag: "chat_livvie_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["livvie"] = s.notes["livvie"] || []); if (a.indexOf("Studies Game Design because good cheap cards are made by people who know what one thing is worth.") < 0) a.push("Studies Game Design because good cheap cards are made by people who know what one thing is worth."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { scene: "deck_livvie" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { say: "rowan", text: "\"I'll let you get back to your sums.\"" },
    { say: "livvie", text: "\"Quick thing — thank you. For the questions.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_jessica", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_jessica_1"]&&!!s.flags["chat_jessica_2"])&&!!s.flags["chat_jessica_3"])&&!!s.flags["chat_jessica_x"])),
      jump: "next_2"
    },
    { flag: "chat_jessica_done" },
    {
      say: "jessica",
      text: "\"I think that is the longest I have talked to anyone this morning without being asked for my hand.\" A small, real smile. \"It was a pleasant change.\""
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "Is there a reason for that brooch? A swallow?", goto: "opt_4", when: (s)=>!!!s.flags["chat_jessica_1"] },
        {
          text: "What's it like, travelling with three caskets?",
          goto: "opt_5",
          when: (s)=>!!!s.flags["chat_jessica_2"]
        },
        { text: "What made you come to the Academy?", goto: "opt_6", when: (s)=>!!!s.flags["chat_jessica_3"] },
        { text: "What do you do for fun, Jessica?", goto: "opt_7", when: (s)=>!!!s.flags["chat_jessica_x"] },
        { text: "Steer the talk to cards.", goto: "opt_8", when: (s)=>!!!s.flags["deck_known_jessica"] },
        { text: "\"I'll let you enjoy the crossing, Jessica.\"", goto: "opt_9" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"Is there a reason for that brooch? A swallow?\"" },
    { say: "jessica", text: "\"You noticed that it was chosen.\"" },
    { text: "Her fingers go to it, lightly." },
    {
      say: "jessica",
      text: "\"It was my grandmother's. Swallows come back, you see. Every spring. I thought it suitable for a crossing.\""
    },
    { say: "rowan", text: "\"Do you wear a different piece every day?\"" },
    {
      say: "jessica",
      text: "\"Every day, yes. It is a small discipline. It means I have to decide who I am, at least once, before breakfast.\""
    },
    {
      add: { aff_jessica: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "jessica", n: 3, why: "Noticed the brooch" }); }
    },
    { flag: "chat_jessica_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["jessica"] = s.notes["jessica"] || []); if (a.indexOf("The swallow brooch was her grandmother's: swallows come back.") < 0) a.push("The swallow brooch was her grandmother's: swallows come back."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What's it like, travelling with three caskets?\"" },
    {
      say: "jessica",
      text: "\"Ruinous. The leather is the very best, and the porters are not.\" A very small, dry smile. \"I should say I could manage with one. But I find I cannot decide which one.\""
    },
    { say: "rowan", text: "\"Is that a joke?\"" },
    { say: "jessica", text: "\"A very small one. I am practising them. It is said to be good for a person.\"" },
    {
      add: { aff_jessica: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "jessica", n: 1, why: "Made her smile" }); } },
    { flag: "chat_jessica_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["jessica"] = s.notes["jessica"] || []); if (a.indexOf("Cannot decide which of her three caskets she could manage without.") < 0) a.push("Cannot decide which of her three caskets she could manage without."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"What made you come to the Academy?\"" },
    { say: "jessica", text: "\"My family has a long tradition of attending things.\"" },
    { text: "She says it lightly, and watches the wake." },
    { say: "jessica", text: "\"I should like, in this case, to do something that was not on the list.\"" },
    { say: "rowan", text: "\"Is it going well?\"" },
    { say: "jessica", text: "\"I have not yet decided what it is.\" A pause. \"Ask me again in June.\"" },
    {
      add: { aff_jessica: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "jessica", n: 2, why: "Asked about her reasons" }); }
    },
    { flag: "chat_jessica_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["jessica"] = s.notes["jessica"] || []); if (a.indexOf("Came here to do something that was not on the family list.") < 0) a.push("Came here to do something that was not on the family list."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"What do you do for fun, Jessica?\"" },
    { say: "jessica", text: "\"I plan outings.\"" },
    {
      say: "jessica",
      text: "\"A picnic. A walk along a harbour wall. A dinner for four, with the seating arranged.\""
    },
    { text: "She says it with great seriousness, like a general describing a campaign." },
    {
      say: "jessica",
      text: "\"I give them the care that other people give a deck list. The right person, the right place, the right hour.\""
    },
    { say: "rowan", text: "\"Do you take them?\"" },
    {
      say: "jessica",
      text: "\"I am very rarely asked.\" A beat. \"It is a great waste. I am extremely good at it.\""
    },
    {
      add: { aff_jessica: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "jessica", n: 2, why: "Asked what she loves" }); }
    },
    { flag: "chat_jessica_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["jessica"] = s.notes["jessica"] || []); if (a.indexOf("Plans outings with the care other people give deck lists, but is hardly ever invited on any.") < 0) a.push("Plans outings with the care other people give deck lists, but is hardly ever invited on any."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { scene: "deck_jessica" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { say: "rowan", text: "\"I'll let you enjoy the crossing, Jessica.\"" },
    { say: "jessica", text: "\"Thank you, Rowan. It was a pleasure to be crossed to.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_ashton", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_ashton_1"]&&!!s.flags["chat_ashton_2"])&&!!s.flags["chat_ashton_3"])&&!!s.flags["chat_ashton_x"])),
      jump: "next_2"
    },
    { flag: "chat_ashton_done" },
    {
      say: "ashton",
      text: "\"You are an excellent listener, Vance. It is a much rarer vice than talking. Do come back, and I shall give you the sequel.\""
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "How many roses have you handed out since the harbour?",
          goto: "opt_4",
          when: (s)=>!!!s.flags["chat_ashton_1"]
        },
        {
          text: "How did you know so much about me? The jacket, the list, my name?",
          goto: "opt_5",
          when: (s)=>!!!s.flags["chat_ashton_2"]
        },
        { text: "Why Jessica? She's barely looked at you.", goto: "opt_6", when: (s)=>!!!s.flags["chat_ashton_3"] },
        {
          text: "What's the joke about gulls? You said you had one.",
          goto: "opt_7",
          when: (s)=>!!!s.flags["chat_ashton_x"]
        },
        { text: "Steer the talk to cards.", goto: "opt_8", when: (s)=>!!!s.flags["deck_known_ashton"] },
        { text: "\"I'll leave you to your campaign.\"", goto: "opt_9" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"How many roses have you handed out since the harbour?\"" },
    {
      say: "ashton",
      text: "\"Eleven.\" He examines the stem. \"Seven were accepted. Two were thrown overboard, with great and, I thought, admirable aim. Two are under review.\""
    },
    {
      say: "ashton",
      text: "\"A rose is a conversation. Hand one over, and you learn everything about a person from what they do next.\""
    },
    { say: "rowan", text: "\"And Jessica?\"" },
    {
      say: "ashton",
      text: "\"Jessica has not yet done anything at all.\" Cheerfully. \"It is the most promising reaction I have ever had.\""
    },
    {
      add: { aff_ashton: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ashton", n: 1, why: "Asked about the roses" }); }
    },
    { flag: "chat_ashton_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["ashton"] = s.notes["ashton"] || []); if (a.indexOf("Has handed out eleven roses since the harbour. Seven were accepted.") < 0) a.push("Has handed out eleven roses since the harbour. Seven were accepted."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"How did you know so much about me? The jacket, the list, my name?\"" },
    {
      say: "ashton",
      text: "\"Replays, old thing. I watch every replay of every player in the year. Your Qualifier, game four: your turn-three line was frankly insolent.\""
    },
    { say: "rowan", text: "\"You've watched my games?\"" },
    {
      say: "ashton",
      text: "\"Everybody's. It is how I pass the time on boats. One learns openers, hesitations, the way people hold a hand they dislike.\" He smiles. \"You hold a bad hand like a man waiting for a bus. Wholly serene. Rather unsettling.\""
    },
    {
      add: { aff_ashton: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ashton", n: 1, why: "Asked how he knew" }); } },
    { flag: "chat_ashton_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["ashton"] = s.notes["ashton"] || []); if (a.indexOf("Watches every replay of every player in the year.") < 0) a.push("Watches every replay of every player in the year."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"Why Jessica? She's barely looked at you.\"" },
    { say: "ashton", text: "\"No.\"" },
    { text: "He does not seem to mind, for once." },
    {
      say: "ashton",
      text: "\"But she hasn't asked me to stop. And everyone else said yes by the second sentence.\""
    },
    {
      say: "ashton",
      text: "\"I should like — very much — to be chosen by somebody who could easily have said no.\""
    },
    { text: "The smile stays, and something behind it moves." },
    { say: "ashton", text: "\"It is a ridiculous thing to want. I am aware.\"" },
    { say: "rowan", text: "\"It doesn't sound ridiculous.\"" },
    { say: "ashton", text: "\"Doesn't it? How very kind.\"" },
    { text: "A breath, and the old gloss comes back." },
    { say: "ashton", text: "\"Do not repeat that. I should have to challenge you.\"" },
    {
      add: { aff_ashton: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ashton", n: 2, why: "Took him seriously" }); }
    },
    { flag: "chat_ashton_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["ashton"] = s.notes["ashton"] || []); if (a.indexOf("Wants to be chosen by someone who could easily have said no.") < 0) a.push("Wants to be chosen by someone who could easily have said no."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"What's the joke about gulls? You said you had one.\"" },
    { say: "ashton", text: "\"Ah. You *were* listening.\"" },
    { text: "He clears his throat with enormous ceremony." },
    { say: "ashton", text: "\"Why did the gull cross the ocean?\"" },
    { say: "rowan", text: "\"I don't know. Why?\"" },
    { say: "ashton", text: "\"To get to the other tide.\"" },
    { text: "A long, appalled silence." },
    {
      say: "ashton",
      text: "\"…It does not work aloud. It works better on the page. I wrote it at four in the morning, and at four in the morning it killed.\""
    },
    { say: "rowan", text: "\"It's terrible.\"" },
    {
      say: "ashton",
      text: "\"It is *exquisite*, and I will hear no more.\" He is, nevertheless, grinning. \"Do not tell the lady. She would never forgive me.\""
    },
    {
      add: { aff_ashton: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "ashton", n: 2, why: "Heard the gull joke" }); }
    },
    { flag: "chat_ashton_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["ashton"] = s.notes["ashton"] || []); if (a.indexOf("Writes terrible puns at four in the morning and swears by them.") < 0) a.push("Writes terrible puns at four in the morning and swears by them."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { scene: "deck_ashton" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { say: "rowan", text: "\"I'll leave you to your campaign.\"" },
    { say: "ashton", text: "\"Do. Do. And wish me luck. Or don't. I shall pretend you did.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_victoria", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_victoria_1"]&&!!s.flags["chat_victoria_2"])&&!!s.flags["chat_victoria_3"])&&!!s.flags["chat_victoria_x"])),
      jump: "next_2"
    },
    { flag: "chat_victoria_done" },
    {
      say: "victoria",
      text: "\"Thank you for asking one thing at a time. It is a great kindness. I do not believe you know how great.\""
    },
    { text: "She looks at the wake again." },
    { say: "victoria", text: "\"I shall finish looking now.\"" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "What are you looking at, if you don't mind my asking?",
          goto: "opt_4",
          when: (s)=>!!!s.flags["chat_victoria_1"]
        },
        { text: "Is somebody meeting you on the island?", goto: "opt_5", when: (s)=>!!!s.flags["chat_victoria_2"] },
        {
          text: "What's the parasol for?",
          goto: "opt_6",
          when: (s)=>(!!!s.flags["chat_victoria_3"]&&!!!s.flags["victoria_parasol"])
        },
        {
          text: "What do you like about the game?",
          goto: "opt_7",
          when: (s)=>(!!!s.flags["chat_victoria_3"]&&!!s.flags["victoria_parasol"])
        },
        {
          text: "What's the best thing you've ever seen at sea?",
          goto: "opt_8",
          when: (s)=>!!!s.flags["chat_victoria_x"]
        },
        { text: "Steer the talk to cards.", goto: "opt_9", when: (s)=>!!!s.flags["deck_known_victoria"] },
        { text: "\"I'll let you look. Thank you, Victoria.\"", goto: "opt_10" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"What are you looking at, if you don't mind my asking?\"" },
    {
      say: "victoria",
      text: "\"The place where the wake becomes the sea. It is not a line. It is a decision.\" Quiet. \"It is not a very large decision. I like it.\""
    },
    { say: "rowan", text: "\"Has it decided yet?\"" },
    {
      say: "victoria",
      text: "\"Nearly. Each time, nearly.\" The smallest almost-smile. \"That is why I keep looking.\""
    },
    {
      add: { aff_victoria: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "victoria", n: 2, why: "Asked about her view" }); }
    },
    { flag: "chat_victoria_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["victoria"] = s.notes["victoria"] || []); if (a.indexOf("Watches the place where the wake becomes the sea: 'a decision, not a line.'") < 0) a.push("Watches the place where the wake becomes the sea: 'a decision, not a line.'"); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Is somebody meeting you on the island?\"" },
    { say: "victoria", text: "\"My sister, Ophelia.\"" },
    { text: "She says it with great steadiness." },
    {
      say: "victoria",
      text: "\"She is a second-year. She has been on the island since September. She is shorter than I am, and a great deal louder, and she will be on the pier.\""
    },
    {
      say: "victoria",
      text: "\"She has written to me that if anybody is unkind, I am to say her name. I have not yet had to. I am hopeful that I shall not have to.\""
    },
    { say: "rowan", text: "\"I hope not too.\"" },
    {
      say: "victoria",
      text: "\"Thank you.\" A very small pause. \"She will say 'Meaning what?' to you. It is her way of being fond.\""
    },
    {
      add: { aff_victoria: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "victoria", n: 2, why: "Asked about her sister" }); }
    },
    { flag: "chat_victoria_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["victoria"] = s.notes["victoria"] || []); if (a.indexOf("Her sister is a second-year and will be waiting on the pier.") < 0) a.push("Her sister is a second-year and will be waiting on the pier."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"What's the parasol for?\"" },
    {
      say: "victoria",
      text: "\"For the sun, and in case the sea tries anything. I like to be prepared, and it is also pretty.\""
    },
    { say: "rowan", text: "\"Has the sea tried anything?\"" },
    { say: "victoria", text: "\"Not yet.\"" },
    { text: "A very small, very pleased pause." },
    { say: "victoria", text: "\"That is how I know that it works.\"" },
    {
      add: { aff_victoria: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "victoria", n: 2, why: "Asked about the parasol" }); }
    },
    { flag: "chat_victoria_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["victoria"] = s.notes["victoria"] || []); if (a.indexOf("The parasol is for the sun, and in case the sea tries anything.") < 0) a.push("The parasol is for the sun, and in case the sea tries anything."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"What do you like about the game?\"" },
    { say: "victoria", text: "\"The pictures.\"" },
    { text: "At once, and with great warmth." },
    {
      say: "victoria",
      text: "\"Each card is a small window. I cannot open it, but I may look in. It is very restful.\""
    },
    { say: "rowan", text: "\"Do you have a favourite?\"" },
    {
      say: "victoria",
      text: "\"The Moonlight Butterfly. It is lovely. It does not do very much, which I find a comfort.\""
    },
    {
      add: { aff_victoria: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "victoria", n: 2, why: "Asked what she loves" }); }
    },
    { flag: "chat_victoria_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["victoria"] = s.notes["victoria"] || []); if (a.indexOf("Loves card art: each card is a small window.") < 0) a.push("Loves card art: each card is a small window."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { say: "rowan", text: "\"What's the best thing you've ever seen at sea?\"" },
    { say: "victoria", text: "\"A lemon.\"" },
    {
      say: "victoria",
      text: "\"It was floating, alone, in the middle of the water. We were a long way from any tree. I looked at it for eleven minutes. I wished to know who had lost it.\""
    },
    { say: "rowan", text: "\"Did you find out?\"" },
    {
      say: "victoria",
      text: "\"No. That is why it is the best thing I have seen.\" Very quietly, and quite seriously. \"I like a question that stays.\""
    },
    {
      add: { aff_victoria: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "victoria", n: 2, why: "Heard about the lemon" }); }
    },
    { flag: "chat_victoria_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["victoria"] = s.notes["victoria"] || []); if (a.indexOf("The best thing she has seen at sea is a lemon floating alone, far from any tree.") < 0) a.push("The best thing she has seen at sea is a lemon floating alone, far from any tree."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { scene: "deck_victoria" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_10" },
    { say: "rowan", text: "\"I'll let you look. Thank you, Victoria.\"" },
    { say: "victoria", text: "\"Thank you for the questions. They were kindly asked.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_sunny", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_sunny_1"]&&!!s.flags["chat_sunny_2"])&&!!s.flags["chat_sunny_3"])&&!!s.flags["chat_sunny_x"])),
      jump: "next_2"
    },
    { flag: "chat_sunny_done" },
    {
      say: "sunny",
      text: "\"Right! That's about everything interesting I've got. Which isn't much, but I'm very good at saying it fast!\""
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "How did you get into swimming?", goto: "opt_4", when: (s)=>!!!s.flags["chat_sunny_1"] },
        { text: "Tell me about the scholarship.", goto: "opt_5", when: (s)=>!!!s.flags["chat_sunny_2"] },
        {
          text: "Do you say that sort of thing to everyone? 'I like you'?",
          goto: "opt_6",
          when: (s)=>!!!s.flags["chat_sunny_3"]
        },
        {
          text: "Have you met Freddie? The other swimmer?",
          goto: "opt_7",
          when: (s)=>(!!s.flags["met_freddie"]&&!!!s.flags["chat_sunny_4"])
        },
        {
          text: "Why do you swim two kilometres before breakfast?",
          goto: "opt_8",
          when: (s)=>!!!s.flags["chat_sunny_x"]
        },
        { text: "Steer the talk to cards.", goto: "opt_9", when: (s)=>!!!s.flags["deck_known_sunny"] },
        { text: "I'd better go and look at the rest of the ship.", goto: "opt_10" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"How did you get into swimming?\"" },
    {
      say: "sunny",
      text: "\"Broke my leg when I was nine. Fell off a trampoline, do not ask. The pool was the only place that didn't hurt.\""
    },
    { text: "A grin, with a very small shadow behind it." },
    { say: "sunny", text: "\"And then I got fast. And then I got *faster*.\"" },
    { say: "rowan", text: "\"And the cards?\"" },
    {
      say: "sunny",
      text: "\"Physio waiting rooms! They had a deck on the table and nothing else to do. It was either cards or the fish tank.\""
    },
    {
      add: { aff_sunny: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sunny", n: 2, why: "Asked about her story" }); }
    },
    { flag: "chat_sunny_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["sunny"] = s.notes["sunny"] || []); if (a.indexOf("Started swimming after breaking a leg at nine. Learned cards in physio waiting rooms.") < 0) a.push("Started swimming after breaking a leg at nine. Learned cards in physio waiting rooms."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Tell me about the scholarship.\"" },
    { say: "sunny", text: "\"Four hundred metres, free. I came second at nationals.\"" },
    { text: "Her face does something between a grin and a wince." },
    { say: "sunny", text: "\"By a hand's breadth. I still think about the hand.\"" },
    { say: "rowan", text: "\"Does it get better?\"" },
    { say: "sunny", text: "\"It gets *quicker*. Same thing, I reckon.\"" },
    { text: "She kicks her feet over the wake." },
    { say: "sunny", text: "\"There's always a next race.\"" },
    {
      add: { aff_sunny: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sunny", n: 2, why: "Asked about the race" }); }
    },
    { flag: "chat_sunny_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["sunny"] = s.notes["sunny"] || []); if (a.indexOf("Came second at nationals by a hand's breadth.") < 0) a.push("Came second at nationals by a hand's breadth."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"Do you say that sort of thing to everyone? 'I like you'?\"" },
    {
      say: "sunny",
      text: "\"Only when it's true! I tell people the second I decide. And I tell them the second I stop. Saves time.\" Totally unembarrassed. \"You get used to it.\""
    },
    { say: "rowan", text: "\"That's — efficient.\"" },
    {
      say: "sunny",
      text: "\"It's *honest*. Efficient's a bonus.\" She leans back. \"You blush really nicely, by the way. Just saying.\""
    },
    {
      add: { aff_sunny: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sunny", n: 1, why: "Took it in stride" }); } },
    { flag: "chat_sunny_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["sunny"] = s.notes["sunny"] || []); if (a.indexOf("Tells people she likes them the second she decides, and the second she stops.") < 0) a.push("Tells people she likes them the second she decides, and the second she stops."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"Have you met Freddie? The other swimmer?\"" },
    {
      say: "sunny",
      text: "\"Freddie! Oh, we're racing at dawn tomorrow.\" A gleam. \"She thinks I haven't seen her breaststroke. I've seen it. I'm going to let her win. The first time.\""
    },
    { say: "sunny", text: "\"Then I'll take every single one after.\"" },
    {
      add: { aff_sunny: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sunny", n: 1, why: "Mentioned Freddie" }); } },
    { flag: "chat_sunny_4" },
    { flag: "rel_sunny_freddie" },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { say: "rowan", text: "\"Why do you swim two kilometres before breakfast?\"" },
    { say: "sunny", text: "\"Because the water's quiet at six.\"" },
    {
      say: "sunny",
      text: "\"You can hear your own heartbeat. Nobody's trying to be your friend, or your coach, or your doctor. It's just you and the line at the bottom of the pool going on and on and on.\""
    },
    { say: "rowan", text: "\"Doesn't it get dull?\"" },
    {
      say: "sunny",
      text: "\"It gets *honest*.\" A bright, quick grin. \"I like that. I'm not great at being anything else.\""
    },
    {
      add: { aff_sunny: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sunny", n: 2, why: "Asked about the early swim" }); }
    },
    { flag: "chat_sunny_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["sunny"] = s.notes["sunny"] || []); if (a.indexOf("Swims two kilometres at six every morning because the water is quiet and honest.") < 0) a.push("Swims two kilometres at six every morning because the water is quiet and honest."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { scene: "deck_sunny" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_10" },
    { say: "rowan", text: "\"I'd better go and look at the rest of the ship.\"" },
    { say: "sunny", text: "\"Go! See you on land, Wildcard! Don't fall in. If you do, I'm on shift.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_marit", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_marit_1"]&&!!s.flags["chat_marit_2"])&&!!s.flags["chat_marit_3"])&&!!s.flags["chat_marit_x"])),
      jump: "next_2"
    },
    { flag: "chat_marit_done" },
    {
      say: "marit",
      text: "\"**THAT** — ladies and gentlemen — was the *finest* intermission of the morning!\"",
      shake: true
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "How long have you been doing this, Marit?", goto: "opt_4", when: (s)=>!!!s.flags["chat_marit_1"] },
        { text: "Do you always narrate?", goto: "opt_5", when: (s)=>!!!s.flags["chat_marit_2"] },
        { text: "What's the drama society?", goto: "opt_6", when: (s)=>!!!s.flags["chat_marit_3"] },
        { text: "Do you have a favourite monologue?", goto: "opt_7", when: (s)=>!!!s.flags["chat_marit_x"] },
        { text: "Steer the talk to cards.", goto: "opt_8", when: (s)=>!!!s.flags["deck_known_marit"] },
        { text: "\"I'll let you get back to the gulls.\"", goto: "opt_9" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"How long have you been doing this, Marit?\"" },
    {
      say: "marit",
      text: "\"**DOING?** *Doing?* Darling. I have been **every part** in **every school play** in a town of four hundred souls! I was the **Wicked Stepmother!** The **Fairy Godmother!** Both **Ugly Sisters!** And the *Pumpkin!*\"",
      shake: true
    },
    { say: "rowan", text: "\"All in one production?\"" },
    { say: "marit", text: "\"In *separate* productions, thank you, I have *standards!*\"", shake: true },
    { text: "Then, quieter, ordinary, a plain aside:" },
    {
      say: "marit",
      text: "\"Four hundred people, right at the top of the map. It gets very dark there. You learn to make your own light.\"",
      shake: true
    },
    {
      add: { aff_marit: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "marit", n: 2, why: "Asked about her past" }); }
    },
    { flag: "chat_marit_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["marit"] = s.notes["marit"] || []); if (a.indexOf("Was every part in every school play in a town of four hundred people at the top of the map.") < 0) a.push("Was every part in every school play in a town of four hundred people at the top of the map."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Do you always narrate?\"" },
    {
      say: "marit",
      text: "\"**ALWAYS!** If I stop, it is just a girl standing on a bollard! With narration it is an **EVENT!** A **HAPPENING!** A **MOMENT IN HISTORY!**\"",
      shake: true
    },
    { say: "rowan", text: "\"And when you're alone?\"" },
    { say: "marit", text: "\"…\"" },
    { text: "A long pause, much quieter than anything she has done all morning." },
    {
      say: "marit",
      text: "\"Then I narrate for the walls. The quiet is the part I can't stand. I'd rather fill it with *anything*.\""
    },
    { say: "marit", text: "\"**ANYWAY!** Next question!\"", shake: true },
    {
      add: { aff_marit: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "marit", n: 3, why: "Asked what she's like when nobody watches" }); }
    },
    { flag: "chat_marit_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["marit"] = s.notes["marit"] || []); if (a.indexOf("Narrates to fill the quiet: she cannot stand silence.") < 0) a.push("Narrates to fill the quiet: she cannot stand silence."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"What's the drama society?\"" },
    {
      say: "marit",
      text: "\"**THE DRAMA SOCIETY!** Founded **this very morning!** By *me!* Membership is **FREE**, auditions are **OPTIONAL**, and parts are assigned **WITHOUT CONSENT!**\"",
      shake: true
    },
    { say: "rowan", text: "\"I've been cast already, haven't I?\"" },
    {
      say: "marit",
      text: "\"As the **BROODING STRANGER**, naturally! It is a *lead!* You are *welcome!*\"",
      shake: true
    },
    {
      add: { aff_marit: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "marit", n: 2, why: "Accepted the part" }); } },
    { flag: "chat_marit_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["marit"] = s.notes["marit"] || []); if (a.indexOf("Founded a drama society this morning and cast you as the brooding stranger.") < 0) a.push("Founded a drama society this morning and cast you as the brooding stranger."); }
    },
    { flag: "marit_cast_rowan" },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"Do you have a favourite monologue?\"" },
    {
      say: "marit",
      text: "\"Do I have a **FAVOURITE MONOLOGUE!** Sit! *Sit!* No — stand — no — **KNEEL** —\"",
      shake: true
    },
    {
      say: "marit",
      text: "\"It is called **'The Sandwich of Destiny.'** I wrote it when I was eleven. It runs for nine minutes. It is about a boy who is given a sandwich, and *refuses it*, and spends the rest of his life regretting the *mayonnaise!*\"",
      shake: true
    },
    { say: "rowan", text: "\"…That's quite a bit about a sandwich.\"" },
    { say: "marit", text: "\"It is the *human condition*, Rowan!\"", shake: true },
    { text: "Then, in the quick ordinary voice, very quietly:" },
    { say: "marit", text: "\"It's the only one I wrote with my brother. He did the boy. I did the sandwich.\"" },
    {
      add: { aff_marit: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "marit", n: 3, why: "Heard 'The Sandwich of Destiny'" }); }
    },
    { flag: "chat_marit_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["marit"] = s.notes["marit"] || []); if (a.indexOf("Her favourite monologue is 'The Sandwich of Destiny', written with her brother.") < 0) a.push("Her favourite monologue is 'The Sandwich of Destiny', written with her brother."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { scene: "deck_marit" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { say: "rowan", text: "\"I'll let you get back to the gulls.\"" },
    { say: "marit", text: "\"**EXIT**, stage left, pursued by a **PROTAGONIST!**\"", shake: true },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_rana", {
  steps: [
    { label: "top" },
    { when: (s)=>!((!!s.flags["chat_rana_1"]&&!!s.flags["chat_rana_2"])), jump: "next_2" },
    { flag: "chat_rana_done" },
    { say: "rana", text: "\"…That's enough.\" Without heat. \"Don't push it.\"" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "Sit quietly on the stair.", goto: "opt_4", when: (s)=>!!!s.flags["chat_rana_1"] },
        { text: "What's the best thing about this island so far?", goto: "opt_5", when: (s)=>!!!s.flags["chat_rana_2"] },
        { text: "Ask whether she plays.", goto: "opt_6", when: (s)=>!!!s.flags["deck_known_rana"] },
        { text: "\"I'll leave you to it.\"", goto: "opt_7" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      text: "Neither of you says anything for a while. The stair is cold. The gulls complain about the wake. Rana bites a nail, looks at it, and puts the hand down."
    },
    { say: "rana", text: "\"…Free ship.\"" },
    {
      add: { aff_rana: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "rana", n: 2, why: "Stayed, and said nothing" }); }
    },
    { flag: "chat_rana_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["rana"] = s.notes["rana"] || []); if (a.indexOf("Will let you sit near her if you say nothing.") < 0) a.push("Will let you sit near her if you say nothing."); }
    },
    { time: 3 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What's the best thing about this island so far?\"" },
    { say: "rana", text: "\"It's far away.\"" },
    { say: "rowan", text: "\"From what?\"" },
    {
      say: "rana",
      text: "\"Everything.\" A pause. \"…And there's meant to be a late bar at the Commons, apparently. Nobody's said where.\""
    },
    {
      add: { aff_rana: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "rana", n: 2, why: "Gave her something to say" }); }
    },
    { flag: "chat_rana_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["rana"] = s.notes["rana"] || []); if (a.indexOf("Likes the island because it is far away from everything.") < 0) a.push("Likes the island because it is far away from everything."); }
    },
    { time: 3 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { scene: "deck_rana" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"I'll leave you to it.\"" },
    { say: "rana", text: "\"Good.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("chat_teobalt", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!((((!!s.flags["chat_teobalt_1"]&&!!s.flags["chat_teobalt_2"])&&!!s.flags["chat_teobalt_3"])&&!!s.flags["chat_teobalt_x"])),
      jump: "next_2"
    },
    { flag: "chat_teobalt_done" },
    {
      say: "teobalt",
      text: "\"I find that I have exceeded my conversational allowance. I shall carry the surplus forward.\" A small, pleased pause. \"Thank you.\""
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "Have you solved number one yet, the unloading order?",
          goto: "opt_4",
          when: (s)=>!!!s.flags["chat_teobalt_1"]
        },
        { text: "Why do you make lists?", goto: "opt_5", when: (s)=>!!!s.flags["chat_teobalt_2"] },
        { text: "What do you want out of the Academy?", goto: "opt_6", when: (s)=>!!!s.flags["chat_teobalt_3"] },
        { text: "How does your colour system work?", goto: "opt_7", when: (s)=>!!!s.flags["chat_teobalt_x"] },
        { text: "Steer the talk to cards.", goto: "opt_8", when: (s)=>!!!s.flags["deck_known_teobalt"] },
        { text: "I'll let you get back to the rota.", goto: "opt_9" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"Have you solved number one yet, the unloading order?\"" },
    { say: "teobalt", text: "\"Provisionally. Duffels, then trunks, then the tuba.\"" },
    { text: "A very small, very pained pause." },
    { say: "teobalt", text: "\"I am less certain about the tuba.\"" },
    { say: "rowan", text: "\"Whose is it?\"" },
    {
      say: "teobalt",
      text: "\"I do not know. That is the item on the list that most concerns me. A thing nobody owns is a thing nobody will collect.\""
    },
    {
      add: { aff_teobalt: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "teobalt", n: 2, why: "Took the list seriously" }); }
    },
    { flag: "chat_teobalt_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["teobalt"] = s.notes["teobalt"] || []); if (a.indexOf("Does not know whose the tuba is. It worries him.") < 0) a.push("Does not know whose the tuba is. It worries him."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Why do you make lists?\"" },
    { say: "teobalt", text: "\"Because things go wrong in an *order*.\"" },
    { text: "He straightens his collar by a quarter of an inch." },
    { say: "teobalt", text: "\"If you know the order, you can stand in front of it.\"" },
    { say: "rowan", text: "\"And if you don't?\"" },
    { say: "teobalt", text: "\"Then you make a list of what you don't know. It is surprisingly effective.\"" },
    {
      add: { aff_teobalt: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "teobalt", n: 2, why: "Asked why" }); } },
    { flag: "chat_teobalt_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["teobalt"] = s.notes["teobalt"] || []); if (a.indexOf("Makes lists because things go wrong in an order.") < 0) a.push("Makes lists because things go wrong in an order."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"What do you want out of the Academy?\"" },
    {
      say: "teobalt",
      text: "\"For things to work.\" A pause. \"I know it sounds small. It is not small. Ask anyone who has ever lost a stapler.\""
    },
    { say: "rowan", text: "\"I think it sounds like a very good thing to want.\"" },
    {
      say: "teobalt",
      text: "\"Does it? Most people say it is a very dull one.\" The faintest, most pleased flush. \"Thank you.\""
    },
    {
      add: { aff_teobalt: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "teobalt", n: 2, why: "Took his aim seriously" }); }
    },
    { flag: "chat_teobalt_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["teobalt"] = s.notes["teobalt"] || []); if (a.indexOf("Wants things to work.") < 0) a.push("Wants things to work."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"How does your colour system work?\"" },
    { say: "teobalt", text: "\"Ah.\"" },
    { text: "A slight brightening, as of a lamp being turned up one notch." },
    {
      say: "teobalt",
      text: "\"Teal is for things I am worried about. Orange is for things that are ordinary. Violet is for things I have solved. Grey is for things I have not decided how to feel about.\""
    },
    { say: "rowan", text: "\"Is there a lot of grey?\"" },
    { say: "teobalt", text: "\"There is currently a *great* deal of grey. It is the whole of the island.\"" },
    { text: "He glances, with great gravity, at the horizon." },
    { say: "teobalt", text: "\"I do not know how to list it.\"" },
    {
      add: { aff_teobalt: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "teobalt", n: 2, why: "Asked about the colours" }); }
    },
    { flag: "chat_teobalt_x" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["teobalt"] = s.notes["teobalt"] || []); if (a.indexOf("Colour-codes his lists: teal for worries, orange for ordinary, violet for solved, grey for undecided.") < 0) a.push("Colour-codes his lists: teal for worries, orange for ordinary, violet for solved, grey for undecided."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { scene: "deck_teobalt" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { say: "rowan", text: "\"I'll let you get back to the rota.\"" },
    { say: "teobalt", text: "\"Thank you. It will not sort itself.\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

})(defineWorld,defineScene);</script>