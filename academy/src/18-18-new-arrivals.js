<script>/* 18-18-new-arrivals.js */
(function(world,scene){// GENERIERT von campaign/tools/build.js aus src/18-new-arrivals.pps — nicht von Hand ändern.
scene("ferry_branden", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_branden"]), jump: "next_2" },
    {
      text: "Somebody has taken the lifebuoy off the rail and is rolling it down the deck like a hoop. The somebody is perhaps ten years old. The first thing you notice is the hair, a flame-orange mop that stands up in spikes as if it is in the middle of a shout. The second is the jacket, three sizes too big, its sleeves flapping past his hands like flags. The third is the grin, which has already decided to regret nothing."
    },
    {
      say: "branden",
      alias: "Flame-haired kid",
      text: "\"You! Jacketless! Be my timekeeper! If I get this thing to the funnel before a crewman catches me, you owe me one Smug Coin. If I get caught, you don't, but I'll still say it was a *very* good attempt.\""
    },
    {
      choice: [
        { text: "\"That's the ship's lifebuoy. Somebody might need it. I'm Rowan, by the way.\"", goto: "opt_4" },
        { text: "\"All right. Rowan, timekeeper. I'll time you. Go.\"", goto: "opt_5" },
        { text: "\"How old are you, exactly? I'm Rowan, and I'm trying to work out who's in charge here.\"", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"That's the ship's lifebuoy. Somebody might need it. I'm Rowan, by the way.\"" },
    { say: "branden", alias: "Flame-haired kid", text: "\"Nobody's drowning. Technically. I checked the whole deck.\"" },
    {
      say: "branden",
      alias: "Flame-haired kid",
      text: "\"Branden Sunflower. National champion. Under tens. Two years running. And you're the boring one who's about to tell on me.\""
    },
    { say: "rowan", text: "\"I haven't told anyone.\"" },
    { say: "branden", alias: "Flame-haired kid", text: "\"*Yet!*\"" },
    { flag: "branden_scolded" },
    { flag: "branden_said_champion" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"All right. Rowan, timekeeper. I'll time you. Go.\"" },
    { say: "branden", alias: "Flame-haired kid", text: "\"A SPORT! Okay! On three! One! Two — \"" },
    {
      text: "He is off along the deck with the buoy bowling ahead of him. Half a dozen heads turn. From somewhere above the lounge stairs a voice that can only belong to a captain shouts \"WHO HAS MY LIFEBUOY?\" and the sprinter takes a corner so fast that he skids."
    },
    {
      say: "branden",
      alias: "Flame-haired kid",
      text: "\"Eleven seconds! Pay up!\" Breathless, magnificent, unashamed. \"Branden Sunflower! Remember it! You timed the best!\""
    },
    {
      text: "You fish a Smug Coin out of the pouch and put it in his hand. He bites it, looks wounded when it does not give, and pockets it with great dignity."
    },
    { coins: -1 },
    {
      add: { aff_branden: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "branden", n: 3, why: "Timed his run" }); } },
    { flag: "branden_prank_buddy" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"How old are you, exactly? I'm Rowan, and I'm trying to work out who's in charge here.\"" },
    { say: "branden", alias: "Flame-haired kid", text: "\"TEN. Ten and three quarters. Technically eleven in spirit.\"" },
    {
      say: "branden",
      alias: "Flame-haired kid",
      text: "\"Branden Sunflower. National champion. Under tens. Two years running. You can write it down, but I won't wait.\""
    },
    {
      add: { aff_branden: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "branden", n: 1, why: "Asked his age" }); } },
    { flag: "branden_said_champion" },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["branden"]) s.names["branden"] = "Branden Sunflower"; if (io && io.popup && !s.flags["met_branden"]) io.popup({ type: 'met', id: "branden", name: "Branden Sunflower" }); }
    },
    { flag: "met_branden" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_8" },
    {
      say: "nathan",
      text: "\"He's TEN! He has a LIFEBUOY! I want to be him when I'm ten, and I'm already past ten, so I'd like to be him NOW.\"",
      mood: "happy"
    },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_10" },
    { say: "baylee", text: "\"No.\"" },
    { label: "next_10" },
    { label: "end_9" },
    { label: "next_8" },
    { label: "end_7" },
    {
      add: { ferry_talked: 1 }
    },
    {
      say: "branden",
      text: "\"Everyone else on this boat is *old*. You're old. You're, what, nineteen? That's *ancient*. I'm the youngest here, so technically I've got the best seat in the house, and I'm not giving it up.\""
    },
    { time: 6 },
    { jump: "end_1" },
    { label: "next_2" },
    { say: "branden", text: "\"Jacketless!\"" },
    { text: "He has found a fresh bit of deck and is arranging a bucket on the lifeboat cover with enormous care." },
    { say: "branden", text: "\"Don't look at the bucket. There's no bucket.\"" },
    {
      choice: [
        {
          text: "\"Do you want a game, Branden?\"",
          goto: "opt_13",
          when: (s)=>(!!!s.flags["flag_branden_game"]&&!!!s.flags["branden_scolded"])
        },
        { text: "Can I ask you something, Branden?", goto: "opt_14", when: (s)=>!!!s.flags["chat_branden_done"] },
        { text: "\"Is that a bucket, Branden?\"", goto: "opt_15" },
        { text: "Leave him to his art.", goto: "opt_16" }
      ]
    },
    { jump: "choiceend_12" },
    { label: "opt_13" },
    { say: "rowan", text: "\"Do you want a game, Branden?\"" },
    { say: "branden", text: "\"A GAME! Finally somebody brave!\"" },
    { text: "He abandons the bucket without a backward glance." },
    {
      duel: "ferry_branden", arena: "schiffsdeck",
      opponent: "branden",
      opponentName: "Branden Sunflower",
      mustWin: false,
      onWin: [
        {
          say: "branden",
          text: "\"That doesn't count. That was a trial run. You got lucky, that's — hang on — what do you mean, *good game*?\""
        },
        {
          add: { aff_branden: 2 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "branden", n: 2, why: "Beat him fairly" }); } },
        { flag: "beat_branden" }
      ],
      onLose: [
        { say: "branden", text: "\"National champion! Two years running! Write it DOWN!\"" },
        { text: "He is jigging on the spot." },
        { say: "branden", text: "\"You were a *very* good opponent. For somebody ancient.\"" },
        {
          add: { aff_branden: 2 }
        },
        {
          run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "branden", n: 2, why: "Played a proper game" }); }
        }
      ]
    },
    { scene: "post_branden" },
    { flag: "flag_branden_game" },
    { time: 25 },
    { jump: "choiceend_12" },
    { label: "opt_14" },
    { say: "rowan", text: "\"Can I ask you something, Branden?\"" },
    { scene: "chat_branden" },
    { jump: "choiceend_12" },
    { label: "opt_15" },
    { say: "rowan", text: "\"Is that a bucket, Branden?\"" },
    { say: "branden", text: "\"NO.\"" },
    { say: "rowan", text: "\"It's a bucket on a lifeboat cover. Above the door to the lounge.\"" },
    {
      say: "branden",
      text: "\"…It's art.\" A pause. \"It's performance art. You haven't seen it. Walk through the door.\""
    },
    {
      add: { aff_branden: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "branden", n: 1, why: "Spotted the bucket" }); }
    },
    { jump: "choiceend_12" },
    { label: "opt_16" },
    { jump: "choiceend_12" },
    { label: "choiceend_12" },
    { time: 4 },
    { label: "end_1" },
    {
      when: (s)=>!(((!!s.flags["met_branden"]&&!!!s.flags["chat_branden_offered"])&&!!!s.flags["flag_branden_game"])),
      jump: "next_18"
    },
    { flag: "chat_branden_offered" },
    { scene: "chat_branden" },
    { label: "next_18" },
    { label: "end_17" }
  ]
});

scene("deck_branden", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_branden"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "\"What do you play, Branden?\"", goto: "opt_4" },
        { text: "Let the cards wait for now.", goto: "opt_5" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"What do you play, Branden?\"" },
    {
      say: "branden",
      text: "\"BURN! Hot Stuff! Luna Pele! The Flame Dancer! She turns every burning thing into a card! Heat Wave! Heart of the Mountain! You're welcome!\""
    },
    {
      say: "branden",
      text: "\"It's the Burning Inferno structure deck. Straight out of the box. I haven't changed *one card*. You don't fix a thing that's already perfect.\""
    },
    {
      say: "branden",
      text: "\"National champion! Under tens! Technically *burning* is the best way to win a championship. Nobody else has a plan for the other side of the table.\""
    },
    {
      add: { aff_branden: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "branden", n: 1, why: "Asked about his deck" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { flag: "deck_skipped_branden" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { text: "Rowan has put his head on one side. His voice comes out low and quick." },
    {
      say: "rowan",
      text: "\"…Luna Pele in the middle. Every burn, a card, up to four a turn. Barker puts a Creature down before his first turn's even started. Every Ability on Alex fetches another for the other two. Harpyformers burn whatever he points at. Heat Wave lights the whole board; Heart of the Mountain and the Candlestick Squires draw one per burning target. Luna Kiai sets his own Heroes on fire on purpose.\" A pause. \"And most of his board is thirty, fifty health. One sweep and he's three burning Heroes and a big hand.\""
    },
    { say: "branden", text: "\"There's *always* something!\"" },
    { text: "Offended, but a little too quick." },
    { say: "branden", text: "\"There's — Goff! Goff's got Gon underneath! Two hundred and fifty health!\"" },
    { say: "rowan", text: "\"There's one Goff.\"" },
    { say: "branden", text: "\"…It's a *very* good Goff.\"" },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_branden"]) io.popup({ type: 'deck', id: "branden" }); }
    },
    { flag: "deck_known_branden" }
  ]
});

scene("post_branden", {
  steps: [
    { when: (s)=>!(!!!s.flags["deck_known_branden"]), jump: "next_2" },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_branden"]) io.popup({ type: 'deck', id: "branden" }); }
    },
    { flag: "deck_known_branden" },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!((s.duels["ferry_branden"]==="won")), jump: "next_4" },
    {
      text: "Branden is sitting very upright with his arms folded and his chin out, in the posture of a boy who is not going to cry because he is the national champion."
    },
    {
      say: "branden",
      text: "\"You swept my Squires. *All* my Squires. On your *own* turn. Nobody sweeps the Squires.\""
    },
    { say: "rowan", text: "\"They were thirty health and drawing you four cards a turn. They had to go.\"" },
    { say: "branden", text: "\"…\"" },
    { text: "He looks at you for a long, searching moment." },
    { say: "branden", text: "\"That's *rude*. And clever. Do it again tomorrow. When I'm ready.\"" },
    { jump: "end_3" },
    { label: "next_4" },
    {
      text: "Branden has climbed onto the bench and is standing on it, arms up, in the posture of a small and tremendous emperor."
    },
    { say: "branden", text: "\"HEAT WAVE! Did you SEE the Heat Wave? EVERYTHING on fire! And then I drew FOUR!\"" },
    { say: "rowan", text: "\"I saw it. I didn't have an answer.\"" },
    { say: "branden", text: "\"Nobody does! That's the *point!* National champion!\"" },
    { text: "He climbs down, suddenly almost shy." },
    { say: "branden", text: "\"…You were the first person today who didn't say it was luck.\"" },
    { label: "end_3" },
    {
      add: { aff_branden: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "branden", n: 1, why: "Talked it through" }); }
    }
  ]
});

scene("chat_branden", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!(((!!s.flags["chat_branden_1"]&&!!s.flags["chat_branden_2"])&&!!s.flags["chat_branden_3"])),
      jump: "next_2"
    },
    { flag: "chat_branden_done" },
    { say: "branden", text: "\"That's enough questions. You're welcome. Go and be ancient somewhere else.\"" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "Tell me about being national champion.",
          goto: "opt_4",
          when: (s)=>(!!!s.flags["chat_branden_1"]&&!!s.flags["branden_said_champion"])
        },
        { text: "What's the best prank you've ever pulled?", goto: "opt_5", when: (s)=>!!!s.flags["chat_branden_2"] },
        { text: "What are you hoping to find on the island?", goto: "opt_6", when: (s)=>!!!s.flags["chat_branden_3"] },
        {
          text: "\"Have you met Georgie? The girl with the green plush dragon?\"",
          goto: "opt_7",
          when: (s)=>(!!s.flags["met_georgie"]&&!!!s.flags["chat_branden_4"])
        },
        { text: "Steer the talk to cards.", goto: "opt_8", when: (s)=>!!!s.flags["deck_known_branden"] },
        { text: "\"I'll leave you to your bucket.\"", goto: "opt_9" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"Tell me about being national champion.\"" },
    {
      say: "branden",
      text: "\"Two years running. Under tens. The final was in a *school gym*, the other kid cried, I did a lap of honor, they let me keep the trophy for a week.\""
    },
    {
      say: "branden",
      text: "\"I do not *give* the trophy back. They keep sending letters. I have a drawer for the letters.\""
    },
    { say: "rowan", text: "\"Do you read them?\"" },
    { say: "branden", text: "\"I *file* them.\" Dignified. \"Technically that's a different thing.\"" },
    {
      add: { aff_branden: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "branden", n: 2, why: "Let him boast" }); } },
    { flag: "chat_branden_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["branden"] = s.notes["branden"] || []); if (a.indexOf("National champion, under tens, two years running. Files the trophy letters in a drawer.") < 0) a.push("National champion, under tens, two years running. Files the trophy letters in a drawer."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What's the best prank you've ever pulled?\"" },
    {
      say: "branden",
      text: "\"Oh, *wow*, do you have an hour? There was the bucket. And the other bucket. And the time I put every single shoe in the school gym on the roof.\""
    },
    { say: "rowan", text: "\"How did you get them up there?\"" },
    {
      say: "branden",
      text: "\"A *ladder*, Rowan.\" Very patient. \"I'm not a *magician*. Technically I'm *better*.\""
    },
    { say: "branden", text: "\"Don't tell my mom I said 'roof'. She thinks it was a window.\"" },
    {
      add: { aff_branden: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "branden", n: 2, why: "Asked about the pranks" }); }
    },
    { flag: "chat_branden_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["branden"] = s.notes["branden"] || []); if (a.indexOf("Pranks: the bucket, and every shoe in the school gym on the roof.") < 0) a.push("Pranks: the bucket, and every shoe in the school gym on the roof."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"What are you hoping to find on the island?\"" },
    {
      say: "branden",
      text: "\"A volcano. They have a *volcano*. I'm going to find out if you can toast a marshmallow on it, and then I'm going to find out if you can toast a *person* on it, and then I'm going to be told no.\""
    },
    { say: "rowan", text: "\"Probably in that order.\"" },
    { say: "branden", text: "\"In that order! You're good at this!\"" },
    { text: "A very small, very brief flash of something different." },
    {
      say: "branden",
      text: "\"…At home nobody wanted to find things out with me. They said I was too much. This is the first place that's got a *volcano*.\""
    },
    {
      add: { aff_branden: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "branden", n: 1, why: "Asked what he wants" }); }
    },
    { flag: "chat_branden_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["branden"] = s.notes["branden"] || []); if (a.indexOf("Wants to find out whether you can toast a marshmallow on the volcano. At home nobody wanted to explore with him.") < 0) a.push("Wants to find out whether you can toast a marshmallow on the volcano. At home nobody wanted to explore with him."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"Have you met Georgie? The girl with the green plush dragon?\"" },
    {
      say: "branden",
      text: "\"The *old* one?\" A snort. \"She's fourteen. She won the under-sixteens. Technically that's the *old people's* league.\""
    },
    { say: "rowan", text: "\"She seemed a bit nervous.\"" },
    { say: "branden", text: "\"That's because she's seen the competition.\"" },
    { text: "A beat, and then, a little less loudly:" },
    {
      say: "branden",
      text: "\"…She asked if she could sit on the rope. Nobody asks that. I was going to say yes if she'd asked me. I was going to charge her a Smug Coin.\""
    },
    {
      say: "branden",
      text: "\"…It's *annoying*. She used to be the youngest. Now it's me. And everyone's still looking at her *first*.\""
    },
    { flag: "chat_branden_4" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["branden"] = s.notes["branden"] || []); if (a.indexOf("Is jealous that Georgie used to be the youngest.") < 0) a.push("Is jealous that Georgie used to be the youngest."); }
    },
    { flag: "rel_branden_georgie" },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { scene: "deck_branden" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { say: "rowan", text: "\"I'll leave you to your bucket.\"" },
    { say: "branden", text: "\"There's no bucket!\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

scene("ferry_freddie", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_freddie"]), jump: "next_2" },
    {
      text: "At the stern rail a girl with a mop of wet red hair, a pair of diving goggles pushed up on her forehead and a gold jacket with a white, gold-edged collar worn open over a swimsuit is hanging over the wake by her waist, peering at the water with her bare eyes, with her bare feet hooked round the lowest bar. A frond of green algae is plastered in her hair. She is, with great concentration, talking to the sea."
    },
    {
      say: "freddie",
      alias: "Girl with goggles on her head",
      text: "\"Come on — come ON — I saw you, you big brown — that's a ray. That's a *ray*. Hey! Jacketless! Is that a ray?\""
    },
    {
      choice: [
        { text: "\"I can't see anything. I think that's the shadow of a cloud.\"", goto: "opt_4" },
        { text: "\"Should you be hanging off the stern like that?\"", goto: "opt_5" },
        { text: "\"I'm Rowan. I can hold your jacket, if you want to lean out a bit further.\"", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"I can't see anything. I think that's the shadow of a cloud.\"" },
    { say: "freddie", alias: "Girl with goggles on her head", text: "\"A cloud.\"" },
    {
      text: "She hauls herself upright with one arm, completely unbothered, and looks at you as if you had said something endearing."
    },
    {
      say: "freddie",
      alias: "Girl with goggles on her head",
      text: "\"Shadows don't flap. Come here. Look. *There.*\""
    },
    { text: "You look. Something broad and brown does indeed flap, deep down, in the white seam of the wake." },
    {
      say: "freddie",
      alias: "Girl with goggles on her head",
      text: "\"Ray. Told you.\" A hundred-watt grin. \"Winifred Camara. Freddie. I answer to anything but Winifred.\""
    },
    {
      add: { aff_freddie: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "freddie", n: 2, why: "Looked where she pointed" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Should you be hanging off the stern like that?\"" },
    {
      say: "freddie",
      alias: "Girl with goggles on her head",
      text: "\"Five brothers.\" Cheerfully, hanging there. \"If I'd waited for permission I'd still be stuck in the hallway at home.\""
    },
    {
      say: "freddie",
      alias: "Girl with goggles on her head",
      text: "\"Winifred Camara. Freddie. I answer to anything but Winifred. And you've got the face of somebody about to say something about *safety*, so don't, I can swim the last mile of this whole ship's wake, I've timed myself.\""
    },
    {
      add: { aff_freddie: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "freddie", n: 1, why: "Asked straight" }); } },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"I'm Rowan. I can hold your jacket, if you want to lean out a bit further.\"" },
    { say: "freddie", alias: "Girl with goggles on her head", text: "\"Oh, *yes*. Good man. Hold this.\"" },
    {
      text: "She shrugs the jacket off, tosses it over, and, entirely without ceremony, begins to wriggle out of the top of a wetsuit that you now realize she has been wearing underneath all this time, rolling it down to her waist over a sports top."
    },
    {
      say: "freddie",
      alias: "Girl with goggles on her head",
      text: "\"Turn round if you like. I don't mind either way.\" A pause. \"You've gone red. That's sweet. Five brothers, Rowan. There is nothing you could be embarrassed about in front of me that I haven't seen on a sleeping bag. Winifred Camara. Freddie.\""
    },
    {
      add: { aff_freddie: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "freddie", n: 3, why: "Helped without making it weird" }); }
    },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["freddie"]) s.names["freddie"] = "Winifred Camara"; if (io && io.popup && !s.flags["met_freddie"]) io.popup({ type: 'met', id: "freddie", name: "Winifred Camara" }); }
    },
    { flag: "met_freddie" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_8" },
    { say: "nathan", text: "\"She's HANGING OFF THE BOAT!\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_10" },
    { say: "baylee", text: "\"She's fine.\"" },
    { label: "next_10" },
    { label: "end_9" },
    { label: "next_8" },
    { label: "end_7" },
    {
      add: { ferry_talked: 1 }
    },
    {
      say: "freddie",
      text: "\"I only enrolled to be near the sea. The cards are a lovely bonus. I'm going to swim round this whole island before the end of the week, and then the other way. You in? I mean it. I'll hold the towel.\""
    },
    { time: 8 },
    { jump: "end_1" },
    { label: "next_2" },
    { say: "freddie", text: "\"Jacketless! Come and look at this, there's a — oh, it's gone.\"" },
    { text: "She leans out again, unashamed and upside down." },
    { say: "freddie", text: "\"It was a *shark*. Probably.\"" },
    {
      choice: [
        { text: "\"Fancy a game, Freddie?\"", goto: "opt_13", when: (s)=>!!!s.flags["flag_freddie_game"] },
        { text: "Can I ask you a few things, Freddie?", goto: "opt_14", when: (s)=>!!!s.flags["chat_freddie_done"] },
        { text: "Wave and let her look for the shark.", goto: "opt_15" }
      ]
    },
    { jump: "choiceend_12" },
    { label: "opt_13" },
    { say: "rowan", text: "\"Fancy a game, Freddie?\"" },
    { say: "freddie", text: "\"A game! Brilliant. I get to show off Mizune.\"" },
    {
      duel: "ferry_freddie", arena: "schiffsdeck",
      opponent: "freddie",
      opponentName: "Freddie Camara",
      mustWin: false,
      onWin: [
        {
          say: "freddie",
          text: "\"Oh, you beat me! Good. That's fair, I never got to the Aquatics. Does that count as a loss?\""
        },
        { text: "She does not seem to mind in the least." },
        { say: "freddie", text: "\"It was lovely to look at, anyway.\"" },
        {
          add: { aff_freddie: 2 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "freddie", n: 2, why: "Good game" }); } }
      ],
      onLose: [
        {
          say: "freddie",
          text: "\"I WON! With the *sea*! Did you see the Golem? Did you see the whole *aquarium*?\" She hugs the nearest rail. \"Nobody expects the aquarium.\""
        },
        {
          add: { aff_freddie: 2 }
        },
        {
          run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "freddie", n: 2, why: "Played a proper game" }); }
        }
      ]
    },
    { scene: "post_freddie" },
    { flag: "flag_freddie_game" },
    { time: 25 },
    { jump: "choiceend_12" },
    { label: "opt_14" },
    { say: "rowan", text: "\"Can I ask you a few things, Freddie?\"" },
    { scene: "chat_freddie" },
    { jump: "choiceend_12" },
    { label: "opt_15" },
    { jump: "choiceend_12" },
    { label: "choiceend_12" },
    { time: 4 },
    { label: "end_1" },
    {
      when: (s)=>!(((!!s.flags["met_freddie"]&&!!!s.flags["chat_freddie_offered"])&&!!!s.flags["flag_freddie_game"])),
      jump: "next_17"
    },
    { flag: "chat_freddie_offered" },
    { scene: "chat_freddie" },
    { label: "next_17" },
    { label: "end_16" }
  ]
});

scene("deck_freddie", {
  steps: [
    { when: (s)=>!(!!s.flags["deck_known_freddie"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "\"Diving goggles on your forehead, algae in your hair, wet from head to foot. I'm guessing the deck is the sea. Aquatic?\"",
          goto: "opt_4",
          hint: "From her gear"
        },
        { text: "\"What do you play, Freddie?\"", goto: "opt_5" },
        { text: "Let the cards wait for now.", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"Diving goggles on your forehead, algae in your hair, wet from head to foot. I'm guessing the deck is the sea. Aquatic?\""
    },
    { say: "freddie", text: "\"AQUATIC!\"" },
    { text: "She slaps the rail so hard that a gull relocates." },
    {
      say: "freddie",
      text: "\"He's *seen* me! Aquatic! Silent Water Mizune! He's the best-looking Hero in the whole game, and everything else follows!\""
    },
    {
      add: { aff_freddie: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "freddie", n: 3, why: "Read her from her gear" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What do you play, Freddie?\"" },
    { say: "freddie", text: "\"Aquatic! Mizune! It's the sea! It's gorgeous! You'll love it!\"" },
    {
      add: { aff_freddie: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "freddie", n: 1, why: "Asked about her deck" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { flag: "deck_skipped_freddie" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { text: "Rowan has stopped listening to her and started on the sea." },
    {
      say: "rowan",
      text: "\"…Mizune sends a Surprise to the discard, draws a card. Water Golem for the Surprise. Frolake draws two. Land Sharks, Narwhal, Diver Helmet. Aquatic Shield. Aquatic Arrows. Aquatic Spear.\" He stops. \"Aquatic Arrows is Destruction Magic. Mizune hasn't got Destruction Magic. None of your Heroes have.\""
    },
    { say: "freddie", text: "\"…\"" },
    { text: "A very long, very serene pause." },
    { say: "freddie", text: "\"They're *aquatic*. Casting them is not the *point*.\"" },
    { say: "rowan", text: "\"Then what's the point?\"" },
    { say: "freddie", text: "\"Look at them! They've got *waves* on! They've got a little *fish*!\"" },
    { text: "She holds up a card she apparently carries about in her hand." },
    { say: "freddie", text: "\"They look gorgeous *in my hand*!\"" },
    { say: "rowan", text: "\"…That's — fair. They do.\"" },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_freddie"]) io.popup({ type: 'deck', id: "freddie" }); }
    },
    { flag: "deck_known_freddie" }
  ]
});

scene("post_freddie", {
  steps: [
    { when: (s)=>!(!!!s.flags["deck_known_freddie"]), jump: "next_2" },
    {
      run: (s,io)=>{ if (io && io.popup && !s.flags["deck_known_freddie"]) io.popup({ type: 'deck', id: "freddie" }); }
    },
    { flag: "deck_known_freddie" },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!((s.duels["ferry_freddie"]==="won")), jump: "next_4" },
    {
      text: "Freddie is studying the board with the cheerful attention of a naturalist who has found a very interesting dead fish."
    },
    {
      say: "freddie",
      text: "\"I couldn't cast a single Aquatic. Not *one*. Not even Aquatic Shield, and Mizune can cast that.\" She considers. \"That's a design flaw. Do you want to hear my solution?\""
    },
    { say: "rowan", text: "\"Is it 'add a Destruction Magic Hero'?\"" },
    { say: "freddie", text: "\"…Ah. No. It's 'bigger crabs'.\"" },
    { jump: "end_3" },
    { label: "next_4" },
    { text: "Freddie is on her back on the planks with her arms spread, looking up at the sky." },
    {
      say: "freddie",
      text: "\"I *won*. With a Water Golem and a shark. The Aquatics didn't do anything at all, and I won anyway.\" She is thrilled. \"Is that allowed? Is it *always* going to be this easy?\""
    },
    { say: "rowan", text: "\"It isn't. You had a lot of draw and I had nowhere to hide.\"" },
    { say: "freddie", text: "\"Mizune did that! I'll tell him.\" She pats the deck box. \"Good boy.\"" },
    { label: "end_3" },
    {
      add: { aff_freddie: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "freddie", n: 1, why: "Talked it through" }); }
    }
  ]
});

scene("chat_freddie", {
  steps: [
    { label: "top" },
    {
      when: (s)=>!(((!!s.flags["chat_freddie_1"]&&!!s.flags["chat_freddie_2"])&&!!s.flags["chat_freddie_3"])),
      jump: "next_2"
    },
    { flag: "chat_freddie_done" },
    {
      say: "freddie",
      text: "\"Right! That's me! Biography, anatomy and a free shark! You've been wonderful. Hold the towel next time.\""
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      choice: [
        { text: "You said five brothers. Where do you fit?", goto: "opt_4", when: (s)=>!!!s.flags["chat_freddie_1"] },
        { text: "What's your favorite thing in the sea?", goto: "opt_5", when: (s)=>!!!s.flags["chat_freddie_2"] },
        { text: "Did you say you're going to design cards?", goto: "opt_6", when: (s)=>!!!s.flags["chat_freddie_3"] },
        {
          text: "You and Sunny both swim, don't you?",
          goto: "opt_7",
          when: (s)=>(!!s.flags["met_sunny"]&&!!!s.flags["chat_freddie_4"])
        },
        { text: "Steer the talk to cards.", goto: "opt_8", when: (s)=>!!!s.flags["deck_known_freddie"] },
        { text: "I'll let you get back to the shark.", goto: "opt_9" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"You said five brothers. Where do you fit?\"" },
    {
      say: "freddie",
      text: "\"Smack in the middle! Three older, two younger. Sandwich filling. You learn very quickly who's going to shout, who's going to steal your sandwich, and who needs you to hold the little one's hand.\""
    },
    {
      say: "freddie",
      text: "\"One bathroom. Seven people. If you have shame, you have it for about a week, and then you have a towel.\""
    },
    { say: "rowan", text: "\"That explains the towel.\"" },
    { say: "freddie", text: "\"It explains *everything*.\"" },
    {
      add: { aff_freddie: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "freddie", n: 2, why: "Asked about her family" }); }
    },
    { flag: "chat_freddie_1" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["freddie"] = s.notes["freddie"] || []); if (a.indexOf("Middle of five brothers, three older and two younger. One bathroom, no shame.") < 0) a.push("Middle of five brothers, three older and two younger. One bathroom, no shame."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"What's your favorite thing in the sea?\"" },
    {
      say: "freddie",
      text: "\"Octopuses.\" No hesitation. \"They have three hearts, they can open jars, and every single time somebody tells them to stay in the tank, they leave. I think we'd get on.\""
    },
    {
      say: "freddie",
      text: "\"I want to draw all of them. Every creature in the sea. I keep a notebook. It's waterproof.\""
    },
    {
      add: { aff_freddie: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "freddie", n: 2, why: "Asked about the sea" }); }
    },
    { flag: "chat_freddie_2" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["freddie"] = s.notes["freddie"] || []); if (a.indexOf("Loves octopuses. Keeps a waterproof notebook.") < 0) a.push("Loves octopuses. Keeps a waterproof notebook."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"Did you say you're going to design cards?\"" },
    { say: "freddie", text: "\"I'm in the Design stream! Hello! I'm going to do *all* the sea ones.\"" },
    { text: "A fat pencil appears from nowhere." },
    {
      say: "freddie",
      text: "\"Look. This is Moray, the Eel With Opinions. She can't be Burned, because she's wet, and she can't be Frozen, because she's an eel.\""
    },
    { say: "rowan", text: "\"That would break the game.\"" },
    {
      say: "freddie",
      text: "\"Then they'll have to put a *rule* about it.\" She grins. \"Isn't that the best thing about cards? You get to make the rules.\""
    },
    {
      add: { aff_freddie: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "freddie", n: 3, why: "Admired her card" }); } },
    { flag: "chat_freddie_3" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["freddie"] = s.notes["freddie"] || []); if (a.indexOf("Is in the Design stream and wants to draw all the sea cards.") < 0) a.push("Is in the Design stream and wants to draw all the sea cards."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_7" },
    { say: "rowan", text: "\"You and Sunny both swim, don't you?\"" },
    {
      say: "freddie",
      text: "\"Oh, *Sunny*.\" Warmly, and a little threatening. \"We're racing at dawn tomorrow. Two kilometers. She thinks she's going to win. She has no idea about my breaststroke.\""
    },
    { say: "freddie", text: "\"I'm going to let her think so for a *bit*.\"" },
    {
      add: { aff_freddie: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "freddie", n: 1, why: "Mentioned Sunny" }); } },
    { flag: "chat_freddie_4" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["freddie"] = s.notes["freddie"] || []); if (a.indexOf("Is racing Sunny at dawn.") < 0) a.push("Is racing Sunny at dawn."); }
    },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_8" },
    { scene: "deck_freddie" },
    { jump: "top" },
    { jump: "choiceend_3" },
    { label: "opt_9" },
    { say: "rowan", text: "\"I'll let you get back to the shark.\"" },
    { say: "freddie", text: "\"It was a ray. Probably. Go on, off with you!\"" },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" }
  ]
});

})(defineWorld,defineScene);</script>