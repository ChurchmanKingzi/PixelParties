<script>/* 11-11-ferry-lounge.js */
(function(world,scene){// GENERIERT von campaign/tools/build.js aus src/11-ferry-lounge.pps — nicht von Hand ändern.
scene("lounge_first", {
  once: true,
  background: "ferry_lounge",
  steps: [
    {
      text: "The iron steps give onto a long saloon so full of sun that you stop on the bottom stair. The windows are huge and rounded and spotless, a row of clean panes with nothing in them but sea. Padded blue benches run along the wall beneath them, and duffel bags are piled on every seat."
    },
    { text: "It smells of coffee and warm wool. The engine is a hum you feel in the soles of your feet." },
    {
      text: "At the far end a steel urn steams on the counter of a galley hatch, with a hand-lettered sign for coffee and cinnamon rolls. Beside it, under a round porthole that frames the island like a postcard, stands the only real card table on the ship: green felt, a raised brass rim to keep the cards from sliding, a brass plate screwed to the edge, a ring of blue stools. People are standing round it two deep."
    },
    {
      text: "At the table sits a pale boy with a starched white-and-gold collar, squaring his deck against the felt. He does it twice, as if it might have changed. A pair of white cotton gloves lies folded beside it. He has not looked up since you came in."
    },
    {
      text: "On the bench behind him stand four matched leather cases with brass corners, strapped shut, and a card propped against them in a very neat hand: THE STAKES AT THIS TABLE: THE LOSER CARRIES THE WINNER'S LUGGAGE UP THE HILL."
    },
    {
      text: "At the far end of the table stands a small girl with mint-green hair in two low tails, held with a bunny-shaped clip. She is holding a deck box in both hands, a tiny bunny charm dangling from its clasp, and the box is shaking slightly, the way a leaf shakes."
    },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"The plate says winner stays.\"" },
    { say: "gideon", alias: "Boy in white gloves", text: "\"It does.\"" },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"So I'm next. I've been standing here twenty minutes.\"" },
    {
      say: "gideon",
      alias: "Boy in white gloves",
      text: "\"I did not say you were not next. I said I do not play first-comers.\""
    },
    {
      text: "He looks, for the first time, at her. Not at her face. At the plain gray collar above the oversized hoodie."
    },
    {
      say: "gideon",
      alias: "Boy in white gloves",
      text: "\"My time is not a free-for-all, Miss. A gray collar who has beaten nobody I have heard of has not yet earned a seat at this table. Come back when a player of standing has lost to you.\""
    },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"I've beaten three people this morning!\"" },
    { say: "gideon", alias: "Boy in white gloves", text: "\"Whom?\"" },
    {
      say: "inya",
      alias: "Girl with the bunny clip",
      text: "\"A deckhand. A boy with a pretzel. A — a girl who fell asleep.\""
    },
    { text: "A ripple goes round the benches. It is not quite laughter." },
    { say: "gideon", alias: "Boy in white gloves", text: "\"Quite.\"" },
    {
      text: "The pale boy's gray eyes travel round the saloon with the unhurried interest of a man choosing a book. They stop at the stairs, where a stranger in a rain jacket is standing among the jackets, and do not move on."
    },
    {
      say: "gideon",
      alias: "Boy in white gloves",
      text: "\"Then let us make it simple. There is, aboard, exactly one first-year who does not wear a collar at all. The Academy could not decide what to make of him. One name in ink at the bottom of a typed list: the Wildcard.\""
    },
    { text: "Every head turns the same way. Yours is not an exception." },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_2" },
    { say: "nathan", text: "\"THAT'S HIM,\"", mood: "happy" },
    { text: "says a whisper that carries to the galley." },
    { say: "nathan", text: "\"That's Rowan! I TOLD them! I told everybody!\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_4" },
    { say: "baylee", text: "\"He did.\"" },
    { label: "next_4" },
    { label: "end_3" },
    { label: "next_2" },
    { label: "end_1" },
    {
      say: "gideon",
      alias: "Boy in white gloves",
      text: "\"Beat him, in front of this table, and I will concede that you are worth my time. Then we shall play, for the usual stake: the loser carries the winner's luggage up the hill. Mine is those four cases, Vance. Yours, I gather, is one duffel. I shall try to be a gentle winner. Until then, the table is closed.\""
    },
    {
      text: "On the nearest bench a boy in a yellow bandana turns the lid of his binder towards the room and takes the pencil from behind his ear."
    },
    {
      say: "tomi",
      alias: "Boy in a yellow bandana",
      text: "\"Ladies and gentlemen, a new line! Even money, ten Smug Coins a head, on whether the Wildcard sits down! And a young lady with a bunny clip wants to know whose side she's on!\""
    },
    { text: "The small girl turns and looks you up and down. It does not take long." },
    {
      say: "inya",
      alias: "Girl with the bunny clip",
      text: "\"Him?\" Dubious. Sharp. \"The one in the rain jacket?\""
    },
    {
      text: "You have been looking for a way to be unnoticed on this ship for nine hours. It has just been taken from you in front of half the passengers."
    },
    { sfx: "ping" },
    { flag: "lounge_seen" },
    { flag: "gideon_rule_stated" },
    { flag: "rowan_singled_out" },
    { flag: "told_wildcard" },
    { flag: "ship_knows_wildcard" },
    { label: "top" },
    {
      prompt: "What do you do?",
      choice: [
        {
          text: "\"Hold on. I'm not anybody's hurdle. If she wants a game with you, she's earned one by standing there for twenty minutes.\"",
          goto: "opt_6",
          when: (s)=>(!!!s.flags["defended_inya_publicly"]&&!!!s.flags["stepped_past_inya"])
        },
        {
          text: "Inya, was I wrong to say it? I'd rather ask than guess.",
          goto: "opt_7",
          when: (s)=>(!!s.flags["defended_inya_publicly"]&&!!!s.flags["inya_asked_back"])
        },
        {
          text: "\"At least tell me your name. I'd like to know who I stood up for.\"",
          goto: "opt_8",
          when: (s)=>(!!s.flags["defended_inya_publicly"]&&!!!s.flags["met_inya"])
        },
        {
          text: "\"All right. If she's willing, I'll play her. That's easy enough.\"",
          goto: "opt_9",
          when: (s)=>!!!s.flags["stepped_past_inya"]
        },
        {
          text: "\"Gideon. I'll play you myself. She's waited long enough.\"",
          goto: "opt_10",
          when: (s)=>(!!s.flags["defended_inya_publicly"]&&!!!s.flags["stepped_past_inya"])
        },
        {
          text: "\"What is this really about? You don't care what color her collar is, do you?\"",
          goto: "opt_11",
          when: (s)=>!!!s.flags["gideon_curious_aloud"]
        },
        {
          text: "Say nothing and stay by the stairs, watching how it goes.",
          goto: "opt_12",
          when: (s)=>!!!s.flags["lounge_silent"]
        },
        {
          text: "Step aside, Inya. You're shaking. I'll handle him.",
          goto: "opt_13",
          when: (s)=>(!!!s.flags["defended_inya_publicly"]&&!!!s.flags["stepped_past_inya"])
        },
        { text: "Leave them to it, and go back up the stairs.", goto: "opt_14" }
      ]
    },
    { jump: "choiceend_5" },
    { label: "opt_6" },
    {
      say: "rowan",
      text: "\"Hold on. I'm not anybody's hurdle. If she wants a game with you, she's earned one by standing there for twenty minutes.\""
    },
    { say: "gideon", alias: "Boy in white gloves", text: "\"How noble. And how entirely beside the point.\"" },
    {
      say: "gideon",
      alias: "Boy in white gloves",
      text: "\"Gideon Pryce. Since you have chosen to join the conversation.\""
    },
    { text: "He does not offer a gloved hand." },
    { say: "gideon", alias: "Boy in white gloves", text: "\"You are Vance, I think. The ink name.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["gideon"]) s.names["gideon"] = "Gideon Pryce"; if (io && io.popup && !s.flags["met_gideon"]) io.popup({ type: 'met', id: "gideon", name: "Gideon Pryce" }); }
    },
    { flag: "met_gideon" },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"I didn't ask you to speak for me.\"" },
    {
      text: "Fast, flat. But the amber eyes have moved from you to him, and back again, and something in the set of her chin has changed."
    },
    {
      add: { aff_gideon: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "gideon", n: 1, why: "Showed some nerve" }); } },
    { flag: "defended_inya_publicly" },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_5" },
    { label: "opt_7" },
    { say: "rowan", text: "\"Inya, was I wrong to say it? I'd rather ask than guess.\"" },
    {
      say: "inya",
      alias: "Girl with the bunny clip",
      text: "\"…You asked.\" Grudging, and quieter. \"Don't do it again without asking. But — it was a good line.\""
    },
    { say: "gideon", alias: "Boy in white gloves", text: "\"How touching. Do carry on, the table has all morning.\"" },
    {
      add: { aff_inya: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Asked her first" }); } },
    { flag: "inya_asked_back" },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_5" },
    { label: "opt_8" },
    { say: "rowan", text: "\"At least tell me your name. I'd like to know who I stood up for.\"" },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"Inya. Bell.\"" },
    { text: "She says it like a password." },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"And you're Vance. I heard.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["inya"]) s.names["inya"] = "Inya Bell"; if (io && io.popup && !s.flags["met_inya"]) io.popup({ type: 'met', id: "inya", name: "Inya Bell" }); }
    },
    { flag: "met_inya" },
    { time: 1 },
    { jump: "top" },
    { jump: "choiceend_5" },
    { label: "opt_9" },
    { say: "rowan", text: "\"All right. If she's willing, I'll play her. That's easy enough.\"" },
    { say: "gideon", alias: "Boy in white gloves", text: "\"How obliging.\" The thinnest possible smile. \"Miss?\"" },
    { when: (s)=>!(!!s.flags["defended_inya_publicly"]), jump: "next_16" },
    {
      say: "inya",
      alias: "Girl with the bunny clip",
      text: "\"…Fine.\" A beat. \"I'll play you. But only because I asked myself first.\""
    },
    { jump: "end_15" },
    { label: "next_16" },
    {
      say: "inya",
      alias: "Girl with the bunny clip",
      text: "\"…Fine.\" A beat. \"I'll play you. But I'm not doing it because he said so. I'm doing it because I want to see if you're any good.\""
    },
    { label: "end_15" },
    { when: (s)=>!(!!!s.flags["met_inya"]), jump: "next_19" },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"Inya Bell. Remember it.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["inya"]) s.names["inya"] = "Inya Bell"; if (io && io.popup && !s.flags["met_inya"]) io.popup({ type: 'met', id: "inya", name: "Inya Bell" }); }
    },
    { flag: "met_inya" },
    { label: "next_19" },
    { label: "end_18" },
    { when: (s)=>!(!!!s.flags["met_gideon"]), jump: "next_21" },
    {
      say: "gideon",
      alias: "Boy in white gloves",
      text: "\"Gideon Pryce. I shall remember hers, Vance, as well as yours.\""
    },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["gideon"]) s.names["gideon"] = "Gideon Pryce"; if (io && io.popup && !s.flags["met_gideon"]) io.popup({ type: 'met', id: "gideon", name: "Gideon Pryce" }); }
    },
    { flag: "met_gideon" },
    { label: "next_21" },
    { label: "end_20" },
    {
      add: { aff_inya: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Took her up on it" }); } },
    { flag: "inya_engaged" },
    { flag: "inya_accepted_rowan" },
    { scene: "table_rowan_vs_inya" },
    { end: true },
    { jump: "choiceend_5" },
    { label: "opt_10" },
    { say: "rowan", text: "\"Gideon. I'll play you myself. She's waited long enough.\"" },
    { say: "gideon", alias: "Boy in white gloves", text: "\"Will you. How very interesting.\"" },
    {
      say: "inya",
      alias: "Girl with the bunny clip",
      text: "\"Hey. That's — \" She stops. \"…Fine. Do it. But if you lose, I'm owed a real game.\""
    },
    { flag: "inya_yielded" },
    { scene: "table_challenge_gideon" },
    { end: true },
    { jump: "choiceend_5" },
    { label: "opt_11" },
    { say: "rowan", text: "\"What is this really about? You don't care what color her collar is, do you?\"" },
    {
      say: "gideon",
      alias: "Boy in white gloves",
      text: "\"I care about the Wildcard. The Academy has not let one in for six years. I should like to see what it thought worth a late seat.\""
    },
    {
      say: "gideon",
      alias: "Boy in white gloves",
      text: "\"Gideon Pryce. Forgive me. I take an interest in everybody. It saves time later.\""
    },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["gideon"]) s.names["gideon"] = "Gideon Pryce"; if (io && io.popup && !s.flags["met_gideon"]) io.popup({ type: 'met', id: "gideon", name: "Gideon Pryce" }); }
    },
    { flag: "met_gideon" },
    {
      add: { aff_gideon: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "gideon", n: 1, why: "Asked him directly" }); }
    },
    { flag: "gideon_curious_aloud" },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_5" },
    { label: "opt_12" },
    {
      text: "Half the ship is looking at you, and you look back at none of them. The engine thrums under the floor. A gull, outside the window, screams."
    },
    { text: "Gideon waits with great patience. Inya, after a moment, folds her arms." },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_23" },
    { say: "nathan", text: "\"Say something,\"" },
    { text: "in a whisper that could be heard from the funnel." },
    { say: "nathan", text: "\"SAY something, Rowan.\"" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_25" },
    { say: "baylee", text: "\"Let him think.\"" },
    { label: "next_25" },
    { label: "end_24" },
    { label: "next_23" },
    { label: "end_22" },
    { flag: "lounge_silent" },
    { time: 2 },
    { jump: "top" },
    { jump: "choiceend_5" },
    { label: "opt_13" },
    { say: "rowan", text: "\"Step aside, Inya. You're shaking. I'll handle him.\"" },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"Excuse me?\"" },
    { say: "rowan", text: "\"You're shaking. I'll take the game.\"" },
    { text: "Her eyes narrow into two amber slits." },
    {
      say: "inya",
      alias: "Girl with the bunny clip",
      text: "\"I am NOT shaking. And I don't need anybody to 'handle' anybody. Inya Bell. Remember it, because you'll never speak for me again.\""
    },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["inya"]) s.names["inya"] = "Inya Bell"; if (io && io.popup && !s.flags["met_inya"]) io.popup({ type: 'met', id: "inya", name: "Inya Bell" }); }
    },
    { flag: "met_inya" },
    { text: "She turns her back on you, very precisely, and does not turn round again." },
    {
      say: "gideon",
      alias: "Boy in white gloves",
      text: "\"Gideon Pryce. A lesson in manners, Vance. I do appreciate a free one.\""
    },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["gideon"]) s.names["gideon"] = "Gideon Pryce"; if (io && io.popup && !s.flags["met_gideon"]) io.popup({ type: 'met', id: "gideon", name: "Gideon Pryce" }); }
    },
    { flag: "met_gideon" },
    {
      add: { aff_inya: -3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: -3, why: "Talked down to her" }); } },
    { flag: "stepped_past_inya" },
    { flag: "inya_shut_out" },
    { time: 3 },
    { end: true },
    { jump: "choiceend_5" },
    { label: "opt_14" },
    {
      text: "You have no stake in this table, whatever it thinks. The saloon door sighs shut behind you, and the voices drop to a murmur."
    },
    { time: 3 },
    { end: true },
    { jump: "choiceend_5" },
    { label: "choiceend_5" }
  ]
});

scene("lounge_plate", {
  steps: [
    {
      text: "The brass plate is screwed to the edge of the table and polished by a thousand sleeves. It reads, in small engraved capitals:"
    },
    { text: "WINNER STAYS" },
    {
      text: "Underneath, in a smaller and much more recent hand, somebody has scratched with a key: *(he doesn't have to play you though)*. On the bench behind it, four matched cases wait beside a neat card: STAKES: THE LOSER CARRIES THE WINNER'S LUGGAGE UP THE HILL."
    },
    { think: "The plate says who keeps the seat. It says nothing about who gets to sit down opposite." },
    { flag: "read_plate" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_2" },
    {
      say: "nathan",
      text: "\"WINNER STAYS. That's the best rule I've ever read! Why don't we have that rule everywhere?\"",
      mood: "happy"
    },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_4" },
    { say: "baylee", text: "\"Because you would never leave the table.\"" },
    { label: "next_4" },
    { label: "end_3" },
    { label: "next_2" },
    { label: "end_1" },
    { time: 2 }
  ]
});

scene("lounge_watch", {
  steps: [
    { when: (s)=>!(!!s.flags["table_resolved"]), jump: "next_2" },
    { show: "gideon" },
    {
      text: "Gideon has gone back to squaring his deck. The crowd has thinned. There is nothing left to watch that you have not already seen."
    },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!(!!s.flags["saw_counter"]), jump: "next_4" },
    { text: "You have seen enough of how he plays." },
    { end: true },
    { label: "next_4" },
    { label: "end_3" },
    {
      text: "A freckled deckhand on his break, a mug of tea in one hand and a deck of cards in the other, says, \"Go on, then. One. I've got eleven minutes.\""
    },
    { show: "gideon" },
    { text: "Gideon inclines his head a quarter of an inch. \"How kind.\"" },
    { text: "You find a spot at the rail of the crowd where you can see both hands." },
    { text: "The deckhand leads with everything he has: an Attack on turn one, another on turn two, a Creature behind it. Gideon does nothing. He builds." },
    { text: "A single Guardian Beast, two, then a third, set one beside the other like fence posts. The deckhand commits again on turn three and the board blinks." },
    LEARN("gideon_deck"),
    {
      text: "Gideon has not attacked once. He has not needed to. Every blow the deckhand swung came back at him, and then some."
    },
    { text: "The game ends on turn five." },
    {
      think: "He never attacks first. He sits behind the Guardians and lets you commit. He wins entirely on the counter-swing."
    },
    LEARN("gideon_5"),
    { think: "Which means the only way to beat him is to wait. Longer than he can." },
    { text: "The deckhand looks at the board for a while, shrugs, finishes his tea and goes back to work." },
    {
      text: "Gideon looks up, finds you across the felt, and for a half-second something very quiet and very attentive lives behind his gray eyes."
    },
    { say: "gideon", alias: "Boy in white gloves", text: "\"Did you find that instructive?\"" },
    TELL("gideon", "rowan_x_scouted_gideon"),
    { flag: "saw_beasts" },
    {
      choice: [
        { text: "\"Very. You build well.\"", goto: "opt_6" },
        { text: "\"Not especially. Nothing happened.\"", goto: "opt_7" }
      ]
    },
    { jump: "choiceend_5" },
    { label: "opt_6" },
    { say: "rowan", text: "\"Very. You build well.\"" },
    { say: "gideon", alias: "Boy in white gloves", text: "\"How resourceful of you to notice.\"" },
    LEARN("gideon_habit"),
    { jump: "choiceend_5" },
    { label: "opt_7" },
    { say: "rowan", text: "\"Not especially. Nothing happened.\"" },
    { say: "gideon", alias: "Boy in white gloves", text: "\"A pity. It is the whole of the art.\"" },
    { jump: "choiceend_5" },
    { label: "choiceend_5" },
    { flag: "saw_counter" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_9" },
    { say: "nathan", text: "\"GO ON, DECKHAND! GO ON!\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_11" },
    { say: "baylee", text: "\"He's drinking tea, Nathan. He lost.\"" },
    { label: "next_11" },
    { label: "end_10" },
    { label: "next_9" },
    { label: "end_8" },
    { time: 25 }
  ]
});

scene("lounge_galley", {
  steps: [
    {
      text: "A galley hatch with a hand-lettered sign: COFFEE 2 · CINNAMON ROLL 3. A cheerful woman in an apron is working it with the weary patience of someone who has watched four hundred first-years pretend not to be hungry."
    },
    {
      choice: [
        { text: "Buy a coffee. (2 Smug Coins)", goto: "opt_2", when: (s)=>((s.coins||0)>=2) },
        { text: "Buy a cinnamon roll. (3 Smug Coins)", goto: "opt_3", when: (s)=>((s.coins||0)>=3) },
        { text: "Leave it.", goto: "opt_4" }
      ]
    },
    { jump: "choiceend_1" },
    { label: "opt_2" },
    { coins: -2 },
    {
      text: "The coffee is dreadful, scalding and the best thing that has happened to you since last night's cocoa. You wrap both hands round the cup."
    },
    { flag: "had_coffee" },
    { jump: "choiceend_1" },
    { label: "opt_3" },
    { coins: -3 },
    {
      text: "The roll is soft, warm, and slightly flattened where somebody stacked something on it. You eat it in four bites and feel almost optimistic."
    },
    { flag: "had_roll" },
    { jump: "choiceend_1" },
    { label: "opt_4" },
    { text: "Eight Smug Coins' worth of will power. You move off." },
    { jump: "choiceend_1" },
    { label: "choiceend_1" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_6" },
    { say: "nathan", text: "\"A ROLL! Rowan, do you have three coins? I have… a button.\"", mood: "happy" },
    LEARN("nathan_like_2", "nathan_x_no_coins"),
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_8" },
    { say: "baylee", text: "\"No.\"" },
    { label: "next_8" },
    { label: "end_7" },
    { label: "next_6" },
    { label: "end_5" },
    { time: 3 }
  ]
});

scene("lounge_benches", {
  steps: [
    {
      text: "The padded benches run the whole length of the saloon, and every one of them has a duffel on it and a gap beneath. You get down on one knee and work your way along."
    },
    {
      text: "A tin whistle. A sock. Eleven pretzel crumbs, arranged almost artistically. And, behind the third duffel, a heavy teal stapler with TEOBALT F. stenciled neatly on its base, and below that, in smaller letters, IF FOUND, PLEASE STAPLE NOTHING."
    },
    LEARN("teobalt_like_5"),
    { think: "Somebody on this ship is missing this very badly." },
    { item: "Teobalt's stapler" },
    { flag: "found_stapler" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_2" },
    { say: "nathan", text: "\"What are you looking for? Is it a sock? I lost a sock!\"", mood: "grin" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_4" },
    { say: "baylee", text: "\"You lost four.\"" },
    LEARN("nathan_x_loses_socks"),
    { label: "next_4" },
    { label: "end_3" },
    { label: "next_2" },
    { label: "end_1" },
    { time: 6 }
  ]
});

scene("lounge_binder", {
  steps: [
    {
      text: "On the bench by the galley lies a trade binder, left open on its back, unattended. Someone has written TRADES — ASK TOMI in marker on the cover."
    },
    {
      text: "You page through it. Every sleeve holds a card, every card has a price in pencil, and every price has been crossed out and rewritten at least once. The cheapest is a common at one Smug Coin. The most expensive is a rare at fourteen, and it has a sleeve of its own."
    },
    LEARN("tomi_1"),
    {
      text: "You find, tucked into the back pocket, a small notebook. On the first page: a column of initials and numbers. G.P. 3–0. Then, next to it, in smaller letters: *never first. counters. 3 for 3.*"
    },
    LEARN("tomi_x_scouting_notes", "gideon_5"),
    { text: "You close it. It is not yours, and you have a conscience, or at least a very strict aunt." },
    { flag: "saw_counter" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_2" },
    {
      say: "nathan",
      text: "\"Is that Tomi's binder? You can't touch it, it's CURSED, it takes your coins!\"",
      mood: "happy"
    },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_4" },
    { say: "baylee", text: "\"That is a rumor.\"" },
    { label: "next_4" },
    { label: "end_3" },
    { label: "next_2" },
    { label: "end_1" },
    { time: 5 }
  ]
});

scene("ferry_gideon", {
  steps: [
    { when: (s)=>!(!!!s.flags["lounge_seen"]), jump: "next_2" },
    { scene: "lounge_first" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!(!!!s.flags["met_gideon"]), jump: "next_4" },
    {
      text: "Up close, he is smaller than you expected. Pale, blue-black hair combed flat to his eyebrows, a thin smile that does not reach gray eyes. His jacket is spotless, his collar starched, white and gold."
    },
    { text: "He does not look up. He squares his deck." },
    { say: "gideon", alias: "Boy in white gloves", text: "\"Vance.\"" },
    { think: "He knows my name. Nobody has told me his." },
    {
      choice: [
        { text: "\"You have the advantage of me. I take it you read the list.\"", goto: "opt_6" },
        { text: "\"That's me. And you are?\"", goto: "opt_7" }
      ]
    },
    { jump: "choiceend_5" },
    { label: "opt_6" },
    { say: "rowan", text: "\"You have the advantage of me. I take it you read the list.\"" },
    {
      say: "gideon",
      alias: "Boy in white gloves",
      text: "\"The list. The jacket.\" A small, dry pause. \"I can add.\""
    },
    { jump: "choiceend_5" },
    { label: "opt_7" },
    { say: "rowan", text: "\"That's me. And you are?\"" },
    { say: "gideon", alias: "Boy in white gloves", text: "\"Quick.\" The thinnest approval." },
    { jump: "choiceend_5" },
    { label: "choiceend_5" },
    {
      say: "gideon",
      alias: "Boy in white gloves",
      text: "\"Gideon Pryce. I would offer to shake hands, but you will understand that I never do before a game.\""
    },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["gideon"]) s.names["gideon"] = "Gideon Pryce"; if (io && io.popup && !s.flags["met_gideon"]) io.popup({ type: 'met', id: "gideon", name: "Gideon Pryce" }); }
    },
    { flag: "met_gideon" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_9" },
    { say: "nathan", text: "\"That's the glove guy! Don't look at him! He'll know!\"", mood: "grin" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_11" },
    { say: "baylee", text: "\"Quiet, Nathan. He's counting.\"" },
    { label: "next_11" },
    { label: "end_10" },
    { label: "next_9" },
    { label: "end_8" },
    {
      add: { ferry_talked: 1 }
    },
    { jump: "end_3" },
    { label: "next_4" },
    { say: "gideon", text: "\"Vance.\"" },
    { label: "end_3" },
    { when: (s)=>!(!!s.flags["table_resolved"]), jump: "next_14" },
    { when: (s)=>!(!!s.flags["ferry_table_won"]), jump: "next_16" },
    {
      say: "gideon",
      text: "\"I am told I owe you a bag. It will be at your door before supper. I do not intend to make a performance of it.\""
    },
    { jump: "end_15" },
    { label: "next_16" },
    { when: (s)=>!(!!s.flags["ferry_table_lost"]), jump: "next_17" },
    { say: "gideon", text: "\"Good. I look forward to the shoulders.\"" },
    { jump: "end_15" },
    { label: "next_17" },
    { when: (s)=>!(!!s.flags["ferry_table_settled"]), jump: "next_18" },
    {
      say: "gideon",
      text: "\"You are the only person on this ship who has made me play a game for nothing and not regretted it. Do not read into it.\""
    },
    { jump: "end_15" },
    { label: "next_18" },
    { when: (s)=>!(!!s.flags["ferry_inya_won"]), jump: "next_19" },
    { say: "gideon", text: "\"She stopped attacking. I wonder who told her.\"" },
    { text: "He looks at you for exactly one second." },
    { say: "gideon", text: "\"Never mind.\"" },
    { jump: "end_15" },
    { label: "next_19" },
    { when: (s)=>!(!!s.flags["ferry_inya_lost"]), jump: "next_20" },
    { say: "gideon", text: "\"A straightforward game. She attacked first.\"" },
    { jump: "end_15" },
    { label: "next_20" },
    { say: "gideon", text: "\"The table is closed. We dock shortly.\"" },
    { label: "end_15" },
    { label: "next_14" },
    { label: "end_13" },
    {
      prompt: "What do you say?",
      choice: [
        {
          text: "Why can't she just play you? What is the rule, exactly?",
          goto: "opt_23",
          when: (s)=>!!!s.flags["table_resolved"]
        },
        { text: "\"I'll play you myself, instead.\"", goto: "opt_24", when: (s)=>!!!s.flags["table_resolved"] },
        { text: "\"She should get her game. I'll vouch for her.\"", goto: "opt_25", when: (s)=>!!!s.flags["table_resolved"] },
        {
          text: "\"Then I'll play her, the way you said.\"",
          goto: "opt_26",
          when: (s)=>(!!!s.flags["table_resolved"]&&!!!s.flags["inya_accepted_rowan"])
        },
        {
          text: "\"What if there were a second table?\"",
          goto: "opt_27",
          when: (s)=>(!!s.flags["noor_ruled"]&&!!!s.flags["table_resolved"])
        },
        { text: "Tell me about your deck, Gideon.", goto: "opt_28", when: (s)=>!!!s.flags["deck_known_gideon"] },
        {
          text: "I'd like to ask you a few things, Gideon, if you'll allow it.",
          goto: "opt_29",
          when: (s)=>!!!s.flags["chat_gideon_done"]
        },
        { text: "Do you ever actually enjoy it?", goto: "opt_30", when: (s)=>!!!s.flags["table_resolved"] },
        { text: "Back away politely.", goto: "opt_31" }
      ]
    },
    { jump: "choiceend_22" },
    { label: "opt_23" },
    { say: "rowan", text: "\"Why can't she just play you? What is the rule, exactly?\"" },
    {
      say: "gideon",
      text: "\"It is not a rule. It is a preference, and I hold the table.\" A quarter-inch smile. \"I play those who have beaten somebody worth beating. Miss Bell has not. I have said how she might. I am a very reasonable man.\""
    },
    {
      add: { aff_gideon: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "gideon", n: 1, why: "Asked for the reasoning" }); }
    },
    { jump: "choiceend_22" },
    { label: "opt_24" },
    { say: "rowan", text: "\"I'll play you myself, instead.\"" },
    { scene: "table_challenge_gideon" },
    { jump: "choiceend_22" },
    { label: "opt_25" },
    { say: "rowan", text: "\"She should get her game. I'll vouch for her.\"" },
    { scene: "table_vouch" },
    { jump: "choiceend_22" },
    { label: "opt_26" },
    { say: "rowan", text: "\"Then I'll play her, the way you said.\"" },
    { say: "gideon", text: "\"I rather thought you might.\"" },
    { flag: "inya_engaged" },
    { scene: "table_rowan_vs_inya" },
    { jump: "choiceend_22" },
    { label: "opt_27" },
    { say: "rowan", text: "\"What if there were a second table?\"" },
    { say: "gideon", text: "\"A second table.\"" },
    { text: "He says it as if it were a foreign word." },
    { say: "gideon", text: "\"Do go on. I should like to see where you intend to put it.\"" },
    { scene: "table_settle" },
    { jump: "choiceend_22" },
    { label: "opt_28" },
    { say: "rowan", text: "\"Tell me about your deck, Gideon.\"" },
    { scene: "deck_gideon" },
    { jump: "choiceend_22" },
    { label: "opt_29" },
    { say: "rowan", text: "\"I'd like to ask you a few things, Gideon, if you'll allow it.\"" },
    { scene: "chat_gideon" },
    { jump: "choiceend_22" },
    { label: "opt_30" },
    { say: "rowan", text: "\"Do you ever actually enjoy it?\"" },
    {
      say: "gideon",
      text: "\"Enjoy.\" He tilts his head. \"You have a very quiet face, Vance. I find that I cannot tell what it is thinking at all.\""
    },
    { text: "The corner of his mouth moves." },
    { say: "gideon", text: "\"That is unusual. I wonder if it is also useful.\"" },
    {
      add: { aff_gideon: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "gideon", n: 1, why: "Held his gaze" }); } },
    { jump: "choiceend_22" },
    { label: "opt_31" },
    { say: "rowan", text: "\"I'll leave you to your cards.\"" },
    { say: "gideon", text: "\"Good morning, then.\"" },
    { jump: "choiceend_22" },
    { label: "choiceend_22" },
    { time: 5 }
  ]
});

scene("ferry_inya", {
  steps: [
    { when: (s)=>!(!!!s.flags["lounge_seen"]), jump: "next_2" },
    { scene: "lounge_first" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!(!!!s.flags["met_inya"]), jump: "next_4" },
    {
      text: "Mint-green tails held by a bunny clip, an oversized hoodie, a bunny charm swinging from the clasp of a deck box, and amber eyes narrowing as she watches the gloved boy's hands: all of it points one way, like a compass needle."
    },
    { when: (s)=>!(!!s.flags["rowan_singled_out"]), jump: "next_6" },
    { text: "She has seen you coming. She has, evidently, been waiting for you to do exactly that." },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"You. The one he pointed at.\"" },
    { jump: "end_5" },
    { label: "next_6" },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"If you're here to tell me not to, don't.\"" },
    { label: "end_5" },
    {
      prompt: "How do you approach her?",
      choice: [
        {
          text: "\"I'm Rowan. I don't want to be anyone's hurdle. But I'd like a real game with you, if you'd rather have one of those than a test.\"",
          goto: "opt_9"
        },
        { text: "Gideon says you have to beat me first. Fine. Sit down, I'll play you.", goto: "opt_10" },
        { text: "\"Let me talk to him. Maybe I can make him listen to a reasonable argument.\"", goto: "opt_11" },
        { text: "\"Honestly, I'd walk away. He's baiting you, and it isn't even about you.\"", goto: "opt_12" },
        { text: "\"Would you mind if I took him on instead of you? You've waited long enough.\"", goto: "opt_13" },
        { text: "\"Step aside. I'll handle him.\"", goto: "opt_14" },
        { text: "Stand beside her and say nothing at all.", goto: "opt_15" }
      ]
    },
    { jump: "choiceend_8" },
    { label: "opt_9" },
    {
      say: "rowan",
      text: "\"I'm Rowan. I don't want to be anyone's hurdle. But I'd like a real game with you, if you'd rather have one of those than a test.\""
    },
    {
      say: "inya",
      alias: "Girl with the bunny clip",
      text: "\"A real game.\" Suspicious. \"As in — not because he said so.\""
    },
    { say: "rowan", text: "\"Exactly. Whatever he says about collars and standing, I'd rather find out how you play.\"" },
    {
      say: "inya",
      alias: "Girl with the bunny clip",
      text: "\"…Okay. Inya Bell.\" A beat. \"Bunnies. Don't say anything about the bunnies, you'd be the fifth.\""
    },
    { flag: "inya_said_bunnies" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["inya"]) s.names["inya"] = "Inya Bell"; if (io && io.popup && !s.flags["met_inya"]) io.popup({ type: 'met', id: "inya", name: "Inya Bell" }); }
    },
    { flag: "met_inya" },
    {
      add: { aff_inya: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 3, why: "Wanted a real game" }); } },
    { flag: "rowan_offered_real_game" },
    { flag: "inya_engaged" },
    { flag: "inya_accepted_rowan" },
    { scene: "table_rowan_vs_inya" },
    { jump: "choiceend_8" },
    { label: "opt_10" },
    { say: "rowan", text: "\"Gideon says you have to beat me first. Fine. Sit down, I'll play you.\"" },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"Just like that.\"" },
    { say: "rowan", text: "\"Just like that. You've waited long enough.\"" },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"Inya.\"" },
    { text: "She does not offer a hand. She has not, you realize, let go of the deck box." },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"Bell. And you'd better not let me win.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["inya"]) s.names["inya"] = "Inya Bell"; if (io && io.popup && !s.flags["met_inya"]) io.popup({ type: 'met', id: "inya", name: "Inya Bell" }); }
    },
    { flag: "met_inya" },
    {
      add: { aff_inya: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Took the challenge" }); } },
    { flag: "inya_engaged" },
    { flag: "inya_accepted_rowan" },
    { scene: "table_rowan_vs_inya" },
    { jump: "choiceend_8" },
    { label: "opt_11" },
    { say: "rowan", text: "\"Let me talk to him. Maybe I can make him listen to a reasonable argument.\"" },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"He doesn't listen to arguments. He listens to wins.\"" },
    { say: "rowan", text: "\"Then I'll tell him you've got some. I'm Rowan, by the way.\"" },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"Inya Bell.\" Grudging. \"Fine. Try.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["inya"]) s.names["inya"] = "Inya Bell"; if (io && io.popup && !s.flags["met_inya"]) io.popup({ type: 'met', id: "inya", name: "Inya Bell" }); }
    },
    { flag: "met_inya" },
    {
      add: { aff_inya: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Offered to speak for her" }); }
    },
    { scene: "table_vouch" },
    { jump: "choiceend_8" },
    { label: "opt_12" },
    { say: "rowan", text: "\"Honestly, I'd walk away. He's baiting you, and it isn't even about you.\"" },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"Not about me.\"" },
    {
      say: "rowan",
      text: "\"I think he wants to see what I play. You're the excuse. I'm Rowan, and I'm sorry I'm the reason you're standing here.\""
    },
    {
      say: "inya",
      alias: "Girl with the bunny clip",
      text: "\"Inya.\" A flat, furious beat. \"If I walk away, he's won. Even if I never sit down.\""
    },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["inya"]) s.names["inya"] = "Inya"; if (io && io.popup && !s.flags["met_inya"]) io.popup({ type: 'met', id: "inya", name: "Inya" }); }
    },
    { flag: "met_inya" },
    { flag: "inya_explained" },
    {
      choice: [
        { text: "\"Then let me play him instead, if you'll allow it. You've earned the right to say no.\"", goto: "opt_17" },
        { text: "\"Then at least play me, properly, and make him watch.\"", goto: "opt_18" },
        { text: "\"Then stay, and I'll stand next to you for as long as it takes.\"", goto: "opt_19" }
      ]
    },
    { jump: "choiceend_16" },
    { label: "opt_17" },
    { say: "rowan", text: "\"Then let me play him instead, if you'll allow it. You've earned the right to say no.\"" },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"…You'd ask?\"" },
    { say: "rowan", text: "\"I'm asking.\"" },
    {
      say: "inya",
      text: "\"Then yes. Take it. But if you lose, you owe me a real game, on a real table, and you don't tell Tomi what I said.\""
    },
    { flag: "inya_yielded" },
    {
      add: { aff_inya: 4 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 4, why: "Asked her first" }); } },
    { scene: "table_challenge_gideon" },
    { jump: "choiceend_16" },
    { label: "opt_18" },
    { say: "rowan", text: "\"Then at least play me, properly, and make him watch.\"" },
    { say: "inya", text: "\"…Yes.\"" },
    { text: "A very small, very fierce smile." },
    { say: "inya", text: "\"That I can do.\"" },
    {
      add: { aff_inya: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Gave her a way forward" }); }
    },
    { flag: "inya_engaged" },
    { flag: "inya_accepted_rowan" },
    { scene: "table_rowan_vs_inya" },
    { jump: "choiceend_16" },
    { label: "opt_19" },
    { say: "rowan", text: "\"Then stay, and I'll stand next to you for as long as it takes.\"" },
    {
      text: "She glances at you sideways, then back at the table. She does not say thank you. She does not move away either."
    },
    {
      add: { aff_inya: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Stood by her" }); } },
    { flag: "inya_engaged" },
    { jump: "choiceend_16" },
    { label: "choiceend_16" },
    { jump: "choiceend_8" },
    { label: "opt_13" },
    { say: "rowan", text: "\"Would you mind if I took him on instead of you? You've waited long enough.\"" },
    {
      text: "Her whole body goes sideways. She is not angry. She is not relieved. She is working out which of the two she is."
    },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"You'd carry four cases.\" Slowly. \"If you lost.\"" },
    { say: "rowan", text: "\"I know. I'm Rowan, by the way.\"" },
    { say: "inya", text: "\"You asked.\" A beat. \"Not 'move.' Not 'I'll handle it.' You asked.\"" },
    { say: "inya", text: "\"Inya. And — fine. Take it. But if you lose, you owe me a real game.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["inya"]) s.names["inya"] = "Inya"; if (io && io.popup && !s.flags["met_inya"]) io.popup({ type: 'met', id: "inya", name: "Inya" }); }
    },
    { flag: "met_inya" },
    { flag: "inya_yielded" },
    {
      add: { aff_inya: 4 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 4, why: "Asked her first" }); } },
    { scene: "table_challenge_gideon" },
    { jump: "choiceend_8" },
    { label: "opt_14" },
    { say: "rowan", text: "\"Step aside. I'll handle him.\"" },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"Excuse me?\"" },
    { say: "rowan", text: "\"You're shaking. I'll take the game.\"" },
    { text: "Her eyes narrow into two amber slits." },
    {
      say: "inya",
      alias: "Girl with the bunny clip",
      text: "\"I am NOT shaking. And I don't need anybody to 'handle' anybody. Inya Bell. Try that again, and ask.\""
    },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["inya"]) s.names["inya"] = "Inya Bell"; if (io && io.popup && !s.flags["met_inya"]) io.popup({ type: 'met', id: "inya", name: "Inya Bell" }); }
    },
    { flag: "met_inya" },
    {
      add: { aff_inya: -3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: -3, why: "Talked down to her" }); } },
    { flag: "stepped_past_inya" },
    { flag: "inya_shut_out" },
    { jump: "choiceend_8" },
    { label: "opt_15" },
    {
      text: "She glances at you sideways, then back at the table. She does not say thank you. She does not move away either."
    },
    { text: "After a minute, without looking at you: [inya?] \"…Inya.\"" },
    { say: "rowan", text: "\"Rowan.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["inya"]) s.names["inya"] = "Inya"; if (io && io.popup && !s.flags["met_inya"]) io.popup({ type: 'met', id: "inya", name: "Inya" }); }
    },
    { flag: "met_inya" },
    {
      add: { aff_inya: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Stood by her" }); } },
    { flag: "inya_engaged" },
    { jump: "choiceend_8" },
    { label: "choiceend_8" },
    {
      add: { ferry_talked: 1 }
    },
    { jump: "end_3" },
    { label: "next_4" },
    { when: (s)=>!((!!s.flags["inya_shut_out"]&&!!!s.flags["inya_forgave"])), jump: "next_22" },
    { say: "inya", text: "\"No.\"" },
    { text: "She does not turn round. Her shoulders are set the way a door is set." },
    {
      choice: [
        {
          text: "\"I was out of line. You didn't ask me to speak for you, and I did it anyway. I'm sorry.\"",
          goto: "opt_24"
        },
        { text: "Leave her be.", goto: "opt_25" }
      ]
    },
    { jump: "choiceend_23" },
    { label: "opt_24" },
    { say: "rowan", text: "\"I was out of line. You didn't ask me to speak for you, and I did it anyway. I'm sorry.\"" },
    { say: "inya", text: "\"…\"" },
    { text: "A long pause, still with her back to you." },
    { say: "inya", text: "\"Okay.\"" },
    { say: "inya", text: "\"You said it plainly. That's more than most people manage.\"" },
    { text: "She turns, at last, and does not quite look at you." },
    { say: "inya", text: "\"Don't do it again.\"" },
    {
      add: { aff_inya: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 3, why: "Apologized" }); } },
    { flag: "inya_forgave" },
    { jump: "choiceend_23" },
    { label: "opt_25" },
    { end: true },
    { jump: "choiceend_23" },
    { label: "choiceend_23" },
    { label: "next_22" },
    { label: "end_21" },
    { when: (s)=>!(!!!s.flags["table_resolved"]), jump: "next_27" },
    { say: "inya", text: "\"Rowan.\"" },
    {
      choice: [
        {
          text: "\"Do you want to play, the way he said? I'm ready if you are.\"",
          goto: "opt_29",
          when: (s)=>!!!s.flags["inya_accepted_rowan"]
        },
        {
          text: "\"Let me talk to him on your behalf. I'll make my case.\"",
          goto: "opt_30",
          when: (s)=>!!!s.flags["vouch_tried"]
        },
        {
          text: "Would you let me take Gideon on in your place?",
          goto: "opt_31",
          when: (s)=>(!!!s.flags["inya_yielded"]&&!!!s.flags["stepped_past_inya"])
        },
        { text: "\"Why does it matter this much to you?\"", goto: "opt_32" },
        {
          text: "\"He never attacks first. If you ever get your game, make him come to you.\"",
          goto: "opt_33",
          when: (s)=>!!s.flags["saw_counter"]
        },
        {
          text: "\"Tell me a bit about you, while we're both waiting.\"",
          goto: "opt_34",
          when: (s)=>!!!s.flags["chat_inya_done"]
        },
        { text: "\"I'll be nearby if you need me.\"", goto: "opt_35" }
      ]
    },
    { jump: "choiceend_28" },
    { label: "opt_29" },
    { say: "rowan", text: "\"Do you want to play, the way he said? I'm ready if you are.\"" },
    { say: "inya", text: "\"Yes. Now.\"" },
    { flag: "inya_engaged" },
    { flag: "inya_accepted_rowan" },
    { scene: "table_rowan_vs_inya" },
    { jump: "choiceend_28" },
    { label: "opt_30" },
    { say: "rowan", text: "\"Let me talk to him on your behalf. I'll make my case.\"" },
    { scene: "table_vouch" },
    { jump: "choiceend_28" },
    { label: "opt_31" },
    { say: "rowan", text: "\"Would you let me take Gideon on in your place?\"" },
    { say: "inya", text: "\"You'd ask.\" A beat. \"Yes. Take it.\"" },
    { flag: "inya_yielded" },
    {
      add: { aff_inya: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 3, why: "Asked her first" }); } },
    { scene: "table_challenge_gideon" },
    { jump: "choiceend_28" },
    { label: "opt_32" },
    { say: "rowan", text: "\"Why does it matter this much to you?\"" },
    {
      say: "inya",
      text: "\"Because he doesn't think I'm worth a game.\" Fast, flat. \"I've been standing here twenty minutes. I could have been somewhere else.\""
    },
    { say: "inya", text: "\"But if I leave now he's won already. Even if I never sit down.\"" },
    {
      add: { aff_inya: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Asked why" }); } },
    { flag: "inya_explained" },
    { jump: "choiceend_28" },
    { label: "opt_33" },
    { say: "rowan", text: "\"He never attacks first. If you ever get your game, make him come to you.\"" },
    { say: "inya", text: "\"Say that again.\"" },
    {
      say: "rowan",
      text: "\"Three games. Every one on the counter. He sets his wall and waits for you to commit. If you don't commit, he has nothing to counter with.\""
    },
    { say: "inya", text: "\"So I wait him out.\" Her face rearranges itself. \"So I make him come to me.\"" },
    { flag: "inya_has_tip" },
    {
      add: { aff_inya: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 3, why: "Gave her the key" }); } },
    { jump: "choiceend_28" },
    { label: "opt_34" },
    { say: "rowan", text: "\"Tell me a bit about you, while we're both waiting.\"" },
    { scene: "chat_inya" },
    { jump: "choiceend_28" },
    { label: "opt_35" },
    { say: "rowan", text: "\"I'll be nearby if you need me.\"" },
    { say: "inya", text: "\"I won't.\"" },
    {
      add: { aff_inya: 0 }
    },
    { jump: "choiceend_28" },
    { label: "choiceend_28" },
    { jump: "end_26" },
    { label: "next_27" },
    { when: (s)=>!(!!s.flags["ferry_inya_won"]), jump: "next_38" },
    { say: "inya", text: "\"I won.\"" },
    { text: "She says it as if testing whether it is true." },
    { say: "inya", text: "\"I WON. Four cases, and he's got to carry them, and — you told me. You told me how.\"" },
    { say: "rowan", text: "\"You waited. That was the hard part.\"" },
    { say: "inya", text: "\"Rude. Accurate, but rude.\" A tiny, fierce grin. \"Thank you.\"" },
    {
      add: { aff_inya: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Glad you helped" }); } },
    { jump: "end_37" },
    { label: "next_38" },
    { when: (s)=>!(!!s.flags["ferry_table_settled"]), jump: "next_39" },
    {
      say: "inya",
      text: "\"A bench and a bag and a game for nothing. And I got a real game out of him.\" She is still half-disbelieving. \"Thank you. Don't tell anyone I said so.\""
    },
    { jump: "end_37" },
    { label: "next_39" },
    { when: (s)=>!(!!s.flags["ferry_table_won"]), jump: "next_40" },
    { say: "inya", text: "\"You played him.\"" },
    { text: "She is looking at you very hard." },
    { say: "inya", text: "\"And then you beat him.\"" },
    {
      say: "inya",
      text: "\"I'd have lost. I know I'd have lost. Don't let me win next time. If you let me win I'll know.\""
    },
    { jump: "end_37" },
    { label: "next_40" },
    { when: (s)=>!(!!s.flags["ferry_table_lost"]), jump: "next_41" },
    {
      say: "inya",
      text: "\"You're going to carry the four cases.\" Quietly. \"I'll go with you to the tower door. It's the least.\""
    },
    { jump: "end_37" },
    { label: "next_41" },
    { when: (s)=>!(!!s.flags["ferry_table_denied"]), jump: "next_42" },
    { say: "inya", text: "\"He never played me.\" Flat. \"I'm fine. Don't say anything nice.\"" },
    { jump: "end_37" },
    { label: "next_42" },
    {
      say: "inya",
      text: "\"I lost.\" Flatly. \"I attacked first and he — I'm going to carry four cases up the avenue.\""
    },
    { say: "inya", text: "\"Don't say anything nice about it. I'll cry, and I don't have time.\"" },
    { label: "end_37" },
    {
      choice: [
        { text: "\"Can I ask you something, Inya?\"", goto: "opt_45", when: (s)=>!!!s.flags["chat_inya_done"] },
        {
          text: "\"Do you want a game? Loser buys the rolls.\"",
          goto: "opt_46",
          when: (s)=>(((s.coins||0)>=6)&&!!!s.flags["flag_inya_played"])
        },
        { text: "\"Another time. I'm glad I met you.\"", goto: "opt_47" }
      ]
    },
    { jump: "choiceend_44" },
    { label: "opt_45" },
    { say: "rowan", text: "\"Can I ask you something, Inya?\"" },
    { scene: "chat_inya" },
    { jump: "choiceend_44" },
    { label: "opt_46" },
    { say: "rowan", text: "\"Do you want a game? Loser buys the rolls.\"" },
    { say: "inya", text: "\"Six Smug Coins. Loser pays.\"" },
    { text: "The amber eyes light up with pure, undiluted competition." },
    { say: "inya", text: "\"Yes. On a bench. Right now.\"" },
    { scene: "inya_rematch" },
    { jump: "choiceend_44" },
    { label: "opt_47" },
    { say: "rowan", text: "\"Another time. I'm glad I met you.\"" },
    { say: "inya", text: "\"Another time. Don't forget.\"" },
    { jump: "choiceend_44" },
    { label: "choiceend_44" },
    { label: "end_26" },
    { label: "end_3" },
    { time: 8 }
  ]
});

scene("inya_finds_rowan", {
  steps: [
    {
      text: "A small figure with two mint-green tails and a bunny-shaped clip marches the length of the deck and plants herself directly in front of you. Her deck box, a bunny charm swinging from its clasp, is clamped to her chest in both hands. She has the look of a person who has run out of better ideas."
    },
    { when: (s)=>!(!!!s.flags["met_inya"]), jump: "next_2" },
    { say: "inya", alias: "Girl with the bunny clip", text: "\"You. The one without the jacket. Inya Bell.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["inya"]) s.names["inya"] = "Inya Bell"; if (io && io.popup && !s.flags["met_inya"]) io.popup({ type: 'met', id: "inya", name: "Inya Bell" }); }
    },
    { flag: "met_inya" },
    { jump: "end_1" },
    { label: "next_2" },
    { say: "inya", text: "\"Rowan.\"" },
    { label: "end_1" },
    {
      say: "inya",
      text: "\"Gideon says I have to beat you before he'll play me. So: you. I've asked everyone else and they all said after docking, and after docking is too late. Sit.\""
    },
    {
      add: { ferry_talked: 1 }
    },
    { flag: "inya_engaged" },
    {
      choice: [
        { text: "\"All right. Where would you like to play?\"", goto: "opt_5" },
        { text: "\"I will, but only if you want a real game, not just a test. Do you?\"", goto: "opt_6" },
        {
          text: "\"I'm sorry, but I don't want to be used as a stepping stone. Can I try talking to him first?\"",
          goto: "opt_7"
        },
        {
          text: "\"I can't. I haven't played anyone on a real table yet, and I'm not ready to start with an audience.\"",
          goto: "opt_8"
        }
      ]
    },
    { jump: "choiceend_4" },
    { label: "opt_5" },
    { say: "rowan", text: "\"All right. Where would you like to play?\"" },
    { say: "inya", text: "\"Anywhere. The lounge. In front of him.\"" },
    { text: "Fast and fierce, but there is a thread of relief in it." },
    { say: "inya", text: "\"Thank you.\"" },
    { flag: "inya_accepted_rowan" },
    { goto: "ferry_lounge", travel: 2 },
    { scene: "table_rowan_vs_inya" },
    { jump: "choiceend_4" },
    { label: "opt_6" },
    { say: "rowan", text: "\"I will, but only if you want a real game, not just a test. Do you?\"" },
    { say: "inya", text: "\"…A real game.\"" },
    { text: "She looks at the deck box." },
    { say: "inya", text: "\"Yes. Obviously yes.\"" },
    {
      add: { aff_inya: 4 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 4, why: "Wanted it to be a real game" }); }
    },
    { flag: "rowan_offered_real_game" },
    { flag: "inya_accepted_rowan" },
    { goto: "ferry_lounge", travel: 2 },
    { scene: "table_rowan_vs_inya" },
    { jump: "choiceend_4" },
    { label: "opt_7" },
    {
      say: "rowan",
      text: "\"I'm sorry, but I don't want to be used as a stepping stone. Can I try talking to him first?\""
    },
    { say: "inya", text: "\"He won't listen.\" A beat. \"But — okay. Try.\"" },
    {
      add: { aff_inya: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 1, why: "Was straight with her" }); }
    },
    { goto: "ferry_lounge", travel: 2 },
    { scene: "table_vouch" },
    { jump: "choiceend_4" },
    { label: "opt_8" },
    {
      say: "rowan",
      text: "\"I can't. I haven't played anyone on a real table yet, and I'm not ready to start with an audience.\""
    },
    { say: "inya", text: "\"Oh.\"" },
    { text: "The fierce expression slips for a second into something much younger." },
    { say: "inya", text: "\"You're — oh. That's — honest.\"" },
    { say: "inya", text: "\"Then I'll wait. I'll just wait. For something.\"" },
    {
      add: { aff_inya: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Was honest about his nerves" }); }
    },
    { flag: "told_inya_nerves" },
    { jump: "choiceend_4" },
    { label: "choiceend_4" },
    { time: 5 }
  ]
});

scene("ferry_tomi", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_tomi"]), jump: "next_2" },
    {
      text: "He is small and quick, a yellow bandana knotted over spiky blue-black hair, a canvas bag of binders at his hip. He has the cheerful, unhurried eyes of someone who is already counting what you have in your pockets."
    },
    {
      text: "He is sitting on the back of a bench rather than the seat, so that he can see the whole saloon at once. A pencil is tucked behind one ear. Another is in his hand. A third, you suspect, is somewhere about his person."
    },
    {
      text: "On his knee lies a binder, open to a page of tight columns of names and figures. People keep leaning in, whispering, and leaning out again, having parted with something."
    },
    { when: (s)=>!(!!s.flags["ship_knows_wildcard"]), jump: "next_4" },
    {
      say: "tomi",
      alias: "Boy in a yellow bandana",
      text: "\"Wildcard! Wildcard Vance. Don't look at me like that, the whole ship's talking.\""
    },
    { jump: "end_3" },
    { label: "next_4" },
    {
      say: "tomi",
      alias: "Boy in a yellow bandana",
      text: "\"Hey. New face. You're the jacketless one, am I right? That makes you the ink name.\""
    },
    { label: "end_3" },
    { say: "tomi", alias: "Boy in a yellow bandana", text: "\"Tomás Reyes. Tomi. I run the book.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["tomi"]) s.names["tomi"] = "Tomás Reyes"; if (io && io.popup && !s.flags["met_tomi"]) io.popup({ type: 'met', id: "tomi", name: "Tomás Reyes" }); }
    },
    { flag: "met_tomi" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_7" },
    { say: "nathan", text: "\"He's got a BINDER! Baylee! BINDER!\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_9" },
    { say: "baylee", text: "\"He's also got a book on us.\"" },
    { label: "next_9" },
    { label: "end_8" },
    { label: "next_7" },
    { label: "end_6" },
    {
      add: { ferry_talked: 1 }
    },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["tomi"] = s.notes["tomi"] || []); if (a.indexOf("Runs the betting book on the ship. Everything has a friend price.") < 0) a.push("Runs the betting book on the ship. Everything has a friend price."); }
    },
    {
      choice: [
        { text: "Rowan Vance, yes. I'll admit I'm not sure I'm ready for the whole ship to know it.", goto: "opt_11" },
        { text: "That's me. And what would a book on me pay, out of curiosity?", goto: "opt_12" }
      ]
    },
    { jump: "choiceend_10" },
    { label: "opt_11" },
    { say: "rowan", text: "\"Rowan Vance, yes. I'll admit I'm not sure I'm ready for the whole ship to know it.\"" },
    { say: "tomi", text: "\"Fair. Information's inventory. I won't trade yours for free.\"" },
    { say: "rowan", text: "\"That's reassuring. I think.\"" },
    { say: "tomi", text: "\"It's not meant to be reassuring. It's meant to be *accurate*.\"" },
    {
      add: { aff_tomi: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tomi", n: 2, why: "Was straight about it" }); }
    },
    { jump: "choiceend_10" },
    { label: "opt_12" },
    { say: "rowan", text: "\"That's me. And what would a book on me pay, out of curiosity?\"" },
    { say: "tomi", text: "\"Even money that you don't throw up on the first duel. I've got ten on you. Friend price.\"" },
    { say: "rowan", text: "\"You've bet on me.\"" },
    {
      say: "tomi",
      text: "\"I've bet on *everyone*. It's the only way to make sure I'm always right about somebody.\" He grins. \"It's a very lonely system.\""
    },
    {
      add: { aff_tomi: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tomi", n: 1, why: "Played along" }); } },
    { jump: "choiceend_10" },
    { label: "choiceend_10" },
    { say: "tomi", text: "\"You need sleeves. Friend price. Everybody's a friend, the price is the price.\"" },
    { say: "tomi", text: "\"Smug Coins only, by the way. Mainland money is wallpaper out here.\"" },
    { time: 6 },
    { jump: "end_1" },
    { label: "next_2" },
    { say: "tomi", text: "\"Wildcard! Business?\"" },
    { label: "end_1" },
    {
      choice: [
        { text: "\"What's the book on the table?\"", goto: "opt_15", when: (s)=>!!!s.flags["table_resolved"] },
        { text: "Do you keep notes on the games?", goto: "opt_16", when: (s)=>!!!s.flags["saw_counter"] },
        { text: "\"How did the book go?\"", goto: "opt_17", when: (s)=>!!s.flags["table_resolved"] },
        { text: "Why do you keep the book at all?", goto: "opt_18" },
        {
          text: "Tell me how you got into this. The trading, the book.",
          goto: "opt_19",
          when: (s)=>!!!s.flags["chat_tomi_done"]
        },
        { text: "Show me what you've got in the binder.", goto: "opt_20" },
        { text: "Leave him to it.", goto: "opt_21" }
      ]
    },
    { jump: "choiceend_14" },
    { label: "opt_15" },
    { say: "rowan", text: "\"What's the book on the table?\"" },
    {
      say: "tomi",
      text: "\"Gideon three and oh. The girl's the longshot, and she's getting longer. Ten-coin limit, even money. You in?\""
    },
    {
      choice: [
        {
          text: "Put ten Smug Coins on Gideon.",
          goto: "opt_23",
          when: (s)=>((((s.coins||0)>=10)&&!!!s.flags["bet_gideon"])&&!!!s.flags["bet_inya"])
        },
        {
          text: "Put ten Smug Coins on whoever beats Gideon.",
          goto: "opt_24",
          when: (s)=>((((s.coins||0)>=10)&&!!!s.flags["bet_gideon"])&&!!!s.flags["bet_inya"])
        },
        { text: "Pass on the bet.", goto: "opt_25" }
      ]
    },
    { jump: "choiceend_22" },
    { label: "opt_23" },
    { coins: -10 },
    { flag: "bet_gideon" },
    { say: "tomi", text: "\"Smart. Boring, but smart.\"" },
    { text: "He writes it in the lid of the binder, a neat little line of numbers." },
    { jump: "choiceend_22" },
    { label: "opt_24" },
    { coins: -10 },
    { flag: "bet_inya" },
    { say: "tomi", text: "\"Heart over head. I respect that. I'll be sad to take it.\"" },
    { jump: "choiceend_22" },
    { label: "opt_25" },
    { say: "tomi", text: "\"Smart. Or poor. Same thing, on a boat.\"" },
    { jump: "choiceend_22" },
    { label: "choiceend_22" },
    {
      add: { aff_tomi: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tomi", n: 1, why: "Did business" }); } },
    { jump: "choiceend_14" },
    { label: "opt_16" },
    { say: "rowan", text: "\"Do you keep notes on the games?\"" },
    { say: "tomi", text: "\"Course I do. Information is inventory.\"" },
    { say: "tomi", text: "\"Three Smug Coins and I'll tell you what I've got on Pryce. Friend price.\"" },
    {
      choice: [
        { text: "Pay him three Smug Coins.", goto: "opt_27", when: (s)=>((s.coins||0)>=3) },
        { text: "Say no thanks.", goto: "opt_28" }
      ]
    },
    { jump: "choiceend_26" },
    { label: "opt_27" },
    { coins: -3 },
    {
      say: "tomi",
      text: "\"Never attacks first. Sets his wall and waits. Counter-swing, every game, three for three. If you want to beat him you've got to out-wait him. Which nobody's done, because nobody can stand it.\""
    },
    { flag: "saw_counter" },
    {
      add: { aff_tomi: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tomi", n: 2, why: "Paid fair" }); } },
    { jump: "choiceend_26" },
    { label: "opt_28" },
    { say: "tomi", text: "\"Offer stands. For as long as I'm in this room.\"" },
    { jump: "choiceend_26" },
    { label: "choiceend_26" },
    { jump: "choiceend_14" },
    { label: "opt_17" },
    { say: "rowan", text: "\"How did the book go?\"" },
    {
      when: (s)=>!((!!s.flags["bet_gideon"]&&(!!s.flags["ferry_table_lost"]||!!s.flags["ferry_inya_lost"]))),
      jump: "next_30"
    },
    {
      say: "tomi",
      text: "\"Gideon came through. I paid out what I had to.\" He taps the binder lid. \"You were good for ten, wasn't it? Twenty back.\""
    },
    { jump: "end_29" },
    { label: "next_30" },
    {
      when: (s)=>!((!!s.flags["bet_inya"]&&(!!s.flags["ferry_inya_won"]||!!s.flags["ferry_table_won"]))),
      jump: "next_31"
    },
    {
      say: "tomi",
      text: "\"Against Gideon is against Gideon, whoever does it. Your bet came in. I'm a poorer man, but a happier one. Twenty.\""
    },
    { jump: "end_29" },
    { label: "next_31" },
    { when: (s)=>!((!!s.flags["ferry_table_settled"]||!!s.flags["ferry_table_denied"])), jump: "next_32" },
    { say: "tomi", text: "\"No result, no money. All bets void. I'm giving everyone their ten back with a hurt look.\"" },
    { jump: "end_29" },
    { label: "next_32" },
    { say: "tomi", text: "\"Didn't go your way. Next time.\"" },
    { label: "end_29" },
    {
      add: { aff_tomi: 0 }
    },
    { jump: "choiceend_14" },
    { label: "opt_18" },
    { say: "rowan", text: "\"Why do you keep the book at all?\"" },
    {
      say: "tomi",
      text: "\"Because everybody's going to bet anyway.\" Easily. \"The only question is whether somebody keeps it honest.\""
    },
    { say: "tomi", text: "\"Cheating's bad business. You only get to do it once.\"" },
    {
      add: { aff_tomi: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tomi", n: 2, why: "Asked about him" }); } },
    { flag: "tomi_honest" },
    { jump: "choiceend_14" },
    { label: "opt_19" },
    { say: "rowan", text: "\"Tell me how you got into this. The trading, the book.\"" },
    { scene: "chat_tomi" },
    { jump: "choiceend_14" },
    { label: "opt_20" },
    { say: "rowan", text: "\"Show me what you've got in the binder.\"" },
    { scene: "lounge_binder" },
    { jump: "choiceend_14" },
    { label: "opt_21" },
    { say: "tomi", text: "\"Come back when you've got something to trade. Or a bet.\"" },
    { jump: "choiceend_14" },
    { label: "choiceend_14" },
    { time: 6 }
  ]
});

scene("ferry_magnus", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_magnus"]), jump: "next_2" },
    {
      text: "Two benches back from the table, a broad-shouldered blond boy, sprawled across the bench as if he had booked it, has a tablet balanced on his knee and a stylus in his teeth. His sneakers are designer and still creased from the box."
    },
    {
      text: "He has logged every game at the table. You can tell from the way his thumb hovers at the end of each round, and the way his lips move on the scores."
    },
    { text: "He has looked at you twice since you came in. Once, and then again, as if making sure." },
    { think: "I don't know him. I'm sure I don't know him." },
    {
      choice: [
        {
          text: "Hello. I'm Rowan. You've been looking at me since I came down the stairs. Do we know each other?",
          goto: "opt_4"
        },
        { text: "Best_Tarleinn?", goto: "opt_5", hint: "Say the handle" },
        { text: "Leave him to his tablet.", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"Hello. I'm Rowan. You've been looking at me since I came down the stairs. Do we know each other?\""
    },
    {
      say: "magnus",
      alias: "Boy with a tablet",
      text: "\"You're slow.\" He does not look up. \"Number six isn't a slow place. Number six has patience.\""
    },
    { say: "rowan", text: "\"…I'm sorry — what?\"" },
    { say: "magnus", alias: "Boy with a tablet", text: "\"Nothing.\"" },
    { text: "He still has not looked up. His thumb is going very fast on the tablet." },
    { jump: "magnus_game" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Best_Tarleinn?\"" },
    { text: "His head comes up so fast the stylus drops out of his mouth." },
    { say: "magnus", alias: "Boy with a tablet", text: "\"Finally.\"" },
    { flag: "handle_said" },
    { jump: "magnus_game" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { text: "His eyes follow you across the saloon, the way a cat tracks a fly." },
    { end: true },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { label: "magnus_game" },
    { say: "magnus", alias: "Boy with a tablet", text: "\"Magnus Prospero.\"" },
    { text: "He says it as a man says the name of an enemy he has had a very long time to prepare for." },
    {
      say: "magnus",
      alias: "Boy with a tablet",
      text: "\"Two years, Vance. Two years at number six, looking at your avatar in fifth. The Qualifier published your handle with your name, so I have known this face for three weeks, and your avatar for two years.\""
    },
    { say: "magnus", alias: "Boy with a tablet", text: "\"You don't even remember the series, do you?\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["magnus"]) s.names["magnus"] = "Magnus Prospero"; if (io && io.popup && !s.flags["met_magnus"]) io.popup({ type: 'met', id: "magnus", name: "Magnus Prospero" }); }
    },
    { flag: "met_magnus" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_8" },
    { say: "nathan", text: "\"A TABLET! At a CARD GAME!\"", mood: "grin" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_10" },
    { say: "baylee", text: "\"It's for the ladder.\"" },
    { label: "next_10" },
    { label: "end_9" },
    { label: "next_8" },
    { label: "end_7" },
    {
      add: { ferry_talked: 1 }
    },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["magnus"] = s.notes["magnus"] || []); if (a.indexOf("Ranked just below you on the online ladder for two years. Keeps a file.") < 0) a.push("Ranked just below you on the online ladder for two years. Keeps a file."); }
    },
    {
      choice: [
        {
          text: "The Nightfall Open, game three. You played the list off the top, and your read on turn four was late.",
          goto: "opt_12"
        },
        { text: "I don't remember a specific series. I'm sorry. Should I?", goto: "opt_13" },
        { text: "Sorry. I've played a lot of people, and I never saw the names.", goto: "opt_14" }
      ]
    },
    { jump: "choiceend_11" },
    { label: "opt_12" },
    {
      say: "rowan",
      text: "\"The Nightfall Open, game three. You played the list off the top, and your read on turn four was late.\""
    },
    { text: "A very long pause." },
    { say: "magnus", text: "\"…You held your sweeper for six turns and let me overextend.\"" },
    { say: "magnus", text: "\"Late.\"" },
    { text: "He says it as if tasting it." },
    { say: "magnus", text: "\"Yes. I'd — yes. I wrote that down.\"" },
    { text: "A tight, careful politeness slides over his face, much more telling than a scowl." },
    { say: "magnus", text: "\"One game. Right now. It will not count. I will remember it anyway.\"" },
    {
      add: { aff_magnus: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "magnus", n: 3, why: "Remembered the game" }); }
    },
    { flag: "magnus_recalled" },
    { jump: "choiceend_11" },
    { label: "opt_13" },
    { say: "rowan", text: "\"I don't remember a specific series. I'm sorry. Should I?\"" },
    { say: "magnus", text: "\"No.\" Very tight. \"No. Why would you.\"" },
    { text: "A breath through the nose." },
    { say: "magnus", text: "\"One game. It does not count. I will remember it anyway.\"" },
    {
      add: { aff_magnus: -2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "magnus", n: -2, why: "Forgot him" }); } },
    { jump: "choiceend_11" },
    { label: "opt_14" },
    { say: "rowan", text: "\"Sorry. I've played a lot of people, and I never saw the names.\"" },
    { say: "magnus", text: "\"Forty-one losses, Vance. I have kept the file.\"" },
    { say: "magnus", text: "\"One game. It does not count. I will remember it anyway.\"" },
    {
      add: { aff_magnus: -1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "magnus", n: -1, why: "Forgot the details" }); }
    },
    { jump: "choiceend_11" },
    { label: "choiceend_11" },
    { jump: "end_1" },
    { label: "next_2" },
    { when: (s)=>!(!!!s.flags["flag_magnus_played"]), jump: "next_17" },
    { say: "magnus", text: "\"One game. Now. It does not count.\"" },
    { jump: "end_16" },
    { label: "next_17" },
    {
      say: "magnus",
      text: "\"I am watching the replay. In my head. It is not pleasant.\" A thin smile. \"Congratulations.\""
    },
    { end: true },
    { label: "end_16" },
    { label: "end_1" },
    { when: (s)=>!(!!!s.flags["flag_magnus_played"]), jump: "next_20" },
    {
      choice: [
        { text: "\"All right. Let's play.\"", goto: "opt_22" },
        {
          text: "Before that: a few questions. If you'll allow them.",
          goto: "opt_23",
          when: (s)=>!!!s.flags["chat_magnus_done"]
        },
        { text: "\"Not right now. I'm still finding my feet.\"", goto: "opt_24" }
      ]
    },
    { jump: "choiceend_21" },
    { label: "opt_22" },
    { say: "rowan", text: "\"All right. Let's play.\"" },
    {
      duel: "ferry_magnus",
      opponent: "magnus",
      opponentName: "Magnus Prospero",
      mustWin: false,
      onWin: [
        { say: "magnus", text: "\"Congratulations. No, really. Enjoy it. I'll have the replay broken down by breakfast.\"" },
        { say: "magnus", text: "\"It did not count.\"" },
        {
          add: { aff_magnus: -1 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "magnus", n: -1, why: "Lost to you" }); } },
        { flag: "beat_magnus" }
      ],
      onLose: [
        {
          say: "magnus",
          text: "\"A clean loss on your side. I'll put it in the file. 'Casual, ferry, unofficial.'\" Thin, relieved smile. \"Forty-one and one.\""
        },
        {
          add: { aff_magnus: 1 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "magnus", n: 1, why: "Beat you fairly" }); } }
      ]
    },
    { scene: "post_magnus" },
    { flag: "flag_magnus_played" },
    { time: 25 },
    { jump: "choiceend_21" },
    { label: "opt_23" },
    { say: "rowan", text: "\"Before that: a few questions. If you'll allow them.\"" },
    { scene: "chat_magnus" },
    { jump: "choiceend_21" },
    { label: "opt_24" },
    { say: "rowan", text: "\"Not right now. I'm still finding my feet.\"" },
    { say: "magnus", text: "\"I can wait. I have been waiting two years.\"" },
    { jump: "choiceend_21" },
    { label: "choiceend_21" },
    { label: "next_20" },
    { label: "end_19" },
    { time: 8 }
  ]
});

scene("ferry_noor", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_noor"]), jump: "next_2" },
    {
      text: "A calm girl in a blue hijab sits on a window bench with the Academy rulebook open on her knee. Its margins are bristling with pencil tabs."
    },
    {
      text: "The window behind her is huge and spotless, and full of sea. She is not looking at the sea. She is reading, with the complete stillness of someone who finishes the sentence before reacting."
    },
    {
      text: "Around her, the saloon is a fairground of duffel bags and raised voices. The bench has a clear half-meter of space on either side, as if the whole crowd had agreed on it without being told."
    },
    { text: "You stand there for a moment. Then, unexpectedly, the pencil stops." },
    { say: "noor", alias: "Girl with a rulebook", text: "\"May I help you?\"" },
    {
      text: "It is a perfectly courteous question. It is also, you realize, a very polite way of saying that you have been standing in her light for a minute and a half."
    },
    {
      choice: [
        { text: "Sorry to interrupt. I'm Rowan Vance. I was curious what you were reading.", goto: "opt_4" },
        { text: "Hello. I'm Rowan. Is that book the rulebook for the whole Academy?", goto: "opt_5" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"Sorry to interrupt. I'm Rowan Vance. I was curious what you were reading.\"" },
    { say: "noor", alias: "Girl with a rulebook", text: "\"It's the Charter.\"" },
    { text: "She lifts the book half an inch so you can see the cover, a heavy, official, very worn blue." },
    {
      say: "noor",
      alias: "Girl with a rulebook",
      text: "\"Nine articles and the Handbook, bound together. I am on article seven, for the third time.\""
    },
    { say: "rowan", text: "\"Is it a hard article?\"" },
    {
      say: "noor",
      alias: "Girl with a rulebook",
      text: "\"It is the one about conflicts.\" A small, courteous pause. \"I find that it repays attention.\""
    },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Hello. I'm Rowan. Is that book the rulebook for the whole Academy?\"" },
    {
      say: "noor",
      alias: "Girl with a rulebook",
      text: "\"The Charter, yes, with the Handbook bound in. Nine articles.\""
    },
    { text: "She lets that settle." },
    {
      say: "noor",
      alias: "Girl with a rulebook",
      text: "\"I am on article seven, for the third time. It is the one about conflicts.\""
    },
    { say: "rowan", text: "\"Is it a hard one?\"" },
    { say: "noor", alias: "Girl with a rulebook", text: "\"It is a very good one. I find that it repays attention.\"" },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { say: "noor", alias: "Girl with a rulebook", text: "\"Noor Al-Sayed.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["noor"]) s.names["noor"] = "Noor Al-Sayed"; if (io && io.popup && !s.flags["met_noor"]) io.popup({ type: 'met', id: "noor", name: "Noor Al-Sayed" }); }
    },
    { flag: "met_noor" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_7" },
    { say: "nathan", text: "\"Is that the REAL rulebook? The really big one?\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_9" },
    { say: "baylee", text: "\"She has read all of it.\"" },
    { label: "next_9" },
    { label: "end_8" },
    { label: "next_7" },
    { label: "end_6" },
    {
      add: { ferry_talked: 1 }
    },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["noor"] = s.notes["noor"] || []); if (a.indexOf("Knows the Academy Charter by heart. Reading article seven for the third time.") < 0) a.push("Knows the Academy Charter by heart. Reading article seven for the third time."); }
    },
    { when: (s)=>!(!!s.flags["ship_knows_wildcard"]), jump: "next_11" },
    {
      say: "noor",
      text: "\"You are the entrant in ink. I read the list twice. It was nicely typed.\" A pause. \"I believe it is considered rude to mention it. I find that I cannot help myself.\""
    },
    { say: "rowan", text: "\"I'm getting used to it.\"" },
    { say: "noor", text: "\"That is a sensible strategy. It will not work, but it is sensible.\"" },
    { jump: "end_10" },
    { label: "next_11" },
    {
      say: "noor",
      text: "\"May I ask what you are going to do about the table? Everyone is waiting to see what everyone else will do. It seems to me a poor use of a morning.\""
    },
    { say: "rowan", text: "\"I haven't decided.\"" },
    { say: "noor", text: "\"That is honest. It is a rare quality in a crowd.\"" },
    { label: "end_10" },
    {
      think: "She hasn't once looked at the crowd. She hasn't once looked at the table. She is the calmest person on the ship."
    },
    { jump: "end_1" },
    { label: "next_2" },
    { say: "noor", text: "\"Rowan.\"" },
    { label: "end_1" },
    {
      choice: [
        {
          text: "What does 'winner stays' actually mean? Is there a rule about who gets to challenge?",
          goto: "opt_15",
          when: (s)=>!!!s.flags["noor_ruled"]
        },
        { text: "Would you like to play a game? No stake.", goto: "opt_16", when: (s)=>!!!s.flags["flag_noor_played"] },
        {
          text: "Help me build a second table, if you're willing.",
          goto: "opt_17",
          when: (s)=>(!!s.flags["noor_ruled"]&&!!!s.flags["table_resolved"])
        },
        { text: "Do you ever lose track of the rules?", goto: "opt_18" },
        {
          text: "May I ask you a few things? You don't have to answer.",
          goto: "opt_19",
          when: (s)=>!!!s.flags["chat_noor_done"]
        },
        { text: "Leave her to the book.", goto: "opt_20" }
      ]
    },
    { jump: "choiceend_14" },
    { label: "opt_15" },
    { say: "rowan", text: "\"What does 'winner stays' actually mean? Is there a rule about who gets to challenge?\"" },
    { say: "noor", text: "\"To be precise —\"" },
    { text: "She closes the book on her pencil." },
    {
      say: "noor",
      text: "\"It says who keeps the seat. It says nothing about who gets to sit down opposite. And it says nothing at all about luggage, or collars.\""
    },
    {
      say: "noor",
      text: "\"A second table is not forbidden. Neither is a game played for nothing. And a winner who declines every challenger has not defended the seat. The table does not become his property.\""
    },
    { say: "rowan", text: "\"So his rule is — \"" },
    { say: "noor", text: "\"A private preference. Binding on whoever accepts it. Not binding on anyone else.\"" },
    { flag: "noor_ruled" },
    {
      add: { aff_noor: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "noor", n: 2, why: "Asked the right question" }); }
    },
    { jump: "choiceend_14" },
    { label: "opt_16" },
    { say: "rowan", text: "\"Would you like to play a game? No stake.\"" },
    { say: "noor", text: "\"Gladly. No stake. I will announce every step; it is a habit.\"" },
    {
      duel: "ferry_noor",
      opponent: "noor",
      opponentName: "Noor Al-Sayed",
      mustWin: false,
      onWin: [
        { say: "noor", text: "\"To be precise, you did not win on time. You won on the board. That is better.\"" },
        {
          add: { aff_noor: 3 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "noor", n: 3, why: "Fair loss" }); } }
      ],
      onLose: [
        {
          say: "noor",
          text: "\"I announced it on turn two, and you were still surprised. That is a legitimate compliment to my honesty.\""
        },
        {
          add: { aff_noor: 3 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "noor", n: 3, why: "Played straight" }); } }
      ]
    },
    { scene: "post_noor" },
    { flag: "flag_noor_played" },
    { time: 25 },
    { jump: "choiceend_14" },
    { label: "opt_17" },
    { say: "rowan", text: "\"Help me build a second table, if you're willing.\"" },
    { scene: "table_settle" },
    { jump: "choiceend_14" },
    { label: "opt_18" },
    { say: "rowan", text: "\"Do you ever lose track of the rules?\"" },
    { say: "noor", text: "\"Never. I have lost track of everything else.\"" },
    {
      add: { aff_noor: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "noor", n: 1, why: "Dry exchange" }); } },
    { jump: "choiceend_14" },
    { label: "opt_19" },
    { say: "rowan", text: "\"May I ask you a few things? You don't have to answer.\"" },
    { scene: "chat_noor" },
    { jump: "choiceend_14" },
    { label: "opt_20" },
    { say: "noor", text: "\"Thank you. Article seven is demanding.\"" },
    { jump: "choiceend_14" },
    { label: "choiceend_14" },
    { time: 6 }
  ]
});

scene("ferry_livvie", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_livvie"]), jump: "next_2" },
    {
      text: "At the galley end of the saloon, a very pale, thin girl with a glossy violet-black bob and two bright cyan hair clips is adding a column on a clipboard."
    },
    {
      text: "Her gold jacket has been mended at both elbows in slightly different wool. The galley hatch is six feet away, selling cinnamon rolls. She has not bought one."
    },
    {
      text: "She has not looked up. Her pencil moves down the clipboard in short, exact strokes, and every so often it stops and makes a very small tick."
    },
    { think: "She's counting something. Or someone." },
    {
      text: "You stand there for what feels like a little too long. The smell of cinnamon is warm and loud and unfair."
    },
    { text: "Her stomach growls. It is a small, distinct, entirely audible sound." },
    { text: "She does not hear it. She very clearly does not hear it." },
    { say: "livvie", alias: "Girl with a clipboard", text: "\"Quick thing — are you using that rare?\"" },
    { say: "rowan", text: "\"What rare?\"" },
    {
      say: "livvie",
      alias: "Girl with a clipboard",
      text: "\"The one in your pocket.\" Eyes down. \"You've touched it three times. You're a good liar for somebody who keeps touching it.\""
    },
    { say: "rowan", text: "\"I don't have a rare on me. I'm Rowan. I've only just got here.\"" },
    { say: "livvie", alias: "Girl with a clipboard", text: "\"Oh.\"" },
    { text: "A tiny pause. A small sideways look to see whether it landed." },
    {
      say: "livvie",
      alias: "Girl with a clipboard",
      text: "\"Sorry. I wasn't looking at your pockets. Professionally speaking, I was.\""
    },
    {
      say: "livvie",
      alias: "Girl with a clipboard",
      text: "\"Livvie Thana. I trade. I run lists. I've eaten. I had a big breakfast.\""
    },
    { text: "A longer pause." },
    { say: "livvie", alias: "Girl with a clipboard", text: "\"Yesterday counts.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["livvie"]) s.names["livvie"] = "Livvie Thana"; if (io && io.popup && !s.flags["met_livvie"]) io.popup({ type: 'met', id: "livvie", name: "Livvie Thana" }); }
    },
    { flag: "met_livvie" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_4" },
    { say: "nathan", text: "\"Rowan, is that girl counting US?\"", mood: "grin" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_6" },
    { say: "baylee", text: "\"Everyone is counted.\"" },
    { label: "next_6" },
    { label: "end_5" },
    { label: "next_4" },
    { label: "end_3" },
    {
      add: { ferry_talked: 1 }
    },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["livvie"] = s.notes["livvie"] || []); if (a.indexOf("Trades, runs lists. Insists that she has eaten.") < 0) a.push("Trades, runs lists. Insists that she has eaten."); }
    },
    { text: "Her stomach growls again." },
    { think: "She very clearly did not hear that either." },
    {
      choice: [
        { text: "Offer to buy her a roll.", goto: "opt_8", when: (s)=>((s.coins||0)>=3) },
        { text: "Do you play, Livvie? What do you run?", goto: "opt_9" },
        { text: "Nod, and move on without pushing.", goto: "opt_10" }
      ]
    },
    { jump: "choiceend_7" },
    { label: "opt_8" },
    { say: "rowan", text: "\"I was about to get a cinnamon roll. Can I get you one as well? It's no trouble.\"" },
    { say: "livvie", text: "\"I couldn't.\"" },
    { text: "She says it quickly, to the clipboard. The pencil has stopped." },
    { say: "rowan", text: "\"I'd be getting one anyway.\"" },
    { say: "livvie", text: "\"…\"" },
    { say: "livvie", text: "\"…What kind?\"" },
    { say: "rowan", text: "\"Cinnamon. There's only the one kind.\"" },
    { say: "livvie", text: "\"Then okay. Yes. Thank you. I'll pay you back.\"" },
    {
      text: "You go to the hatch. The woman in the apron gives you a look that is the friendliest possible version of \"I have seen this before\", and slides a roll across the counter without a word. Three Smug Coins."
    },
    { coins: -3 },
    { text: "You carry it back. You hold it out." },
    { text: "She takes it in both hands, carefully, the way you take something that might be taken back." },
    { say: "livvie", text: "\"In information. I'll pay you back in information. Which is a currency.\"" },
    { say: "rowan", text: "\"I didn't ask you to pay me back.\"" },
    { say: "livvie", text: "\"I know. That's why I have to.\"" },
    { text: "She takes the first bite." },
    { text: "It is very small. She chews it for a very long time, with her eyes closed." },
    { say: "livvie", text: "\"…That's very good.\"" },
    {
      text: "She eats the rest of it in tiny, exact bites, one after another, with a pause between each, as if she were making it last until Thursday. She does not say anything else until it is gone."
    },
    {
      text: "Then she wipes her fingers on a handkerchief, folds the handkerchief, and looks at you properly for the first time."
    },
    { text: "Her eyes are gray, with shadows under them, and extremely clear." },
    { say: "livvie", text: "\"That was kind. I'm going to have to think about what I owe you now.\"" },
    { say: "rowan", text: "\"You don't owe me anything.\"" },
    { say: "livvie", text: "\"Everyone owes something. It's only a question of what it's worth.\"" },
    { text: "A small, tired, entirely sincere smile." },
    { say: "livvie", text: "\"Quick thing. Thank you.\"" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["livvie"] = s.notes["livvie"] || []); if (a.indexOf("Will not accept charity. Pays everything back in kind.") < 0) a.push("Will not accept charity. Pays everything back in kind."); }
    },
    {
      add: { aff_livvie: 4 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "livvie", n: 4, why: "Bought her lunch" }); } },
    { flag: "livvie_fed" },
    { jump: "choiceend_7" },
    { label: "opt_9" },
    { say: "rowan", text: "\"Do you play, Livvie? What do you run?\"" },
    { say: "livvie", text: "\"Crystal Gifts. For ten Smug Coins a side. Or not at all.\"" },
    { text: "She says it quickly, in the voice of someone reading a menu." },
    { say: "rowan", text: "\"That's a very specific price.\"" },
    { say: "livvie", text: "\"It's a very specific deck.\"" },
    { scene: "mutter_livvie" },
    {
      add: { aff_livvie: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "livvie", n: 1, why: "Asked about cards" }); } },
    { jump: "choiceend_7" },
    { label: "opt_10" },
    { say: "rowan", text: "\"Good to meet you. I'll leave you to your lists.\"" },
    { say: "livvie", text: "\"Quick thing.\"" },
    { text: "You stop." },
    {
      say: "livvie",
      text: "\"You could do with sleeves. Tomi's friend price is the price. I'm cheaper.\" A beat. \"Don't tell him I said that.\""
    },
    { say: "rowan", text: "\"I won't.\"" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["livvie"] = s.notes["livvie"] || []); if (a.indexOf("Sells sleeves cheaper than Tomi.") < 0) a.push("Sells sleeves cheaper than Tomi."); }
    },
    {
      add: { aff_livvie: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "livvie", n: 1, why: "Took the hint about sleeves" }); }
    },
    { jump: "choiceend_7" },
    { label: "choiceend_7" },
    { time: 8 },
    { jump: "end_1" },
    { label: "next_2" },
    { when: (s)=>!(!!!s.flags["flag_livvie_played"]), jump: "next_13" },
    { say: "livvie", text: "\"Ten a side?\"" },
    {
      choice: [
        { text: "Play for ten Smug Coins.", goto: "opt_15", when: (s)=>((s.coins||0)>=10) },
        {
          text: "Could I ask you a few things first? I'm new, and I've got a lot of questions.",
          goto: "opt_16",
          when: (s)=>!!!s.flags["chat_livvie_done"]
        },
        { text: "Decline politely.", goto: "opt_17" }
      ]
    },
    { jump: "choiceend_14" },
    { label: "opt_15" },
    { say: "livvie", text: "\"Ten. Thank you.\"" },
    {
      duel: "ferry_livvie",
      opponent: "livvie",
      opponentName: "Livvie Thana",
      mustWin: false,
      onWin: [
        { coins: 10 },
        { say: "livvie", text: "\"My deck gives people presents. They hate it.\"" },
        { text: "She pays out ten from a coin purse that is nearly empty." },
        { say: "livvie", text: "\"…It's the nicest thing I own.\"" },
        {
          add: { aff_livvie: 2 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "livvie", n: 2, why: "Fair game" }); } }
      ],
      onLose: [
        { coins: -10 },
        {
          say: "livvie",
          text: "\"I took ten off you.\" Eyes down. \"I'll give you five back if you promise not to say I did.\""
        },
        { text: "She does not wait for an answer." },
        { coins: 5 },
        {
          add: { aff_livvie: 2 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "livvie", n: 2, why: "Generous" }); } }
      ]
    },
    { scene: "post_livvie" },
    { flag: "flag_livvie_played" },
    { time: 25 },
    { jump: "choiceend_14" },
    { label: "opt_16" },
    { say: "rowan", text: "\"Could I ask you a few things first? I'm new, and I've got a lot of questions.\"" },
    { scene: "chat_livvie" },
    { jump: "choiceend_14" },
    { label: "opt_17" },
    { say: "livvie", text: "\"Another time.\"" },
    { jump: "choiceend_14" },
    { label: "choiceend_14" },
    { jump: "end_12" },
    { label: "next_13" },
    { say: "livvie", text: "\"Rowan.\" A small, wry nod. \"I've done the sums eleven ways. Ten need a miracle.\"" },
    { when: (s)=>!(!!!s.flags["chat_livvie_done"]), jump: "next_20" },
    {
      choice: [
        { text: "Do you have a minute? I'd like to ask you something.", goto: "opt_22" },
        { text: "Nod and leave her to the sums.", goto: "opt_23" }
      ]
    },
    { jump: "choiceend_21" },
    { label: "opt_22" },
    { say: "rowan", text: "\"Do you have a minute? I'd like to ask you something.\"" },
    { scene: "chat_livvie" },
    { jump: "choiceend_21" },
    { label: "opt_23" },
    { jump: "choiceend_21" },
    { label: "choiceend_21" },
    { label: "next_20" },
    { label: "end_19" },
    { label: "end_12" },
    { label: "end_1" },
    { time: 6 }
  ]
});

scene("table_rowan_vs_inya", {
  background: "ferry_lounge",
  steps: [
    { when: (s)=>!(!!s.flags["table_resolved"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    { flag: "inya_engaged" },
    {
      text: "Gideon rises from the brass-rimmed table for the first time all morning, takes his gloves, and steps aside onto the nearest bench. He sets himself down with his hands folded, as if the room had been built around a show."
    },
    { say: "gideon", text: "\"The table is yours, Vance. For the demonstration.\"" },
    {
      text: "The saloon closes around you like a crowd round a street fight. Half the ship. Tomi is writing in the lid of his binder at a speed that suggests he has been waiting for this all morning."
    },
    {
      text: "Inya sits across from you. The deck box in her hands has stopped shaking. Yours is a different matter. Your fingers will not do what you tell them, and they know that you know."
    },
    { say: "inya", text: "\"You're shaking.\"" },
    {
      choice: [
        { text: "\"I am. It happens when people are watching. It'll settle once the first card goes down.\"", goto: "opt_4" },
        { text: "\"Yes. But I'm going to play you as hard as I can. You've earned that.\"", goto: "opt_5" },
        { text: "Say nothing and shuffle.", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"I am. It happens when people are watching. It'll settle once the first card goes down.\"" },
    { say: "inya", text: "\"…Okay.\"" },
    { text: "Very quietly, so that nobody else can hear it." },
    { say: "inya", text: "\"I'd rather you told me.\"" },
    { say: "inya", text: "\"Don't let me win.\"" },
    { flag: "told_inya_nerves" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Yes. But I'm going to play you as hard as I can. You've earned that.\"" },
    { say: "inya", text: "\"Good.\" Immediate. Fierce. \"Good.\"" },
    {
      add: { aff_inya: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Took her seriously" }); } },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { text: "She watches your hands. She says nothing either." },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { flag: "gideon_scouts_rowan" },
    {
      duel: "table_rowan_inya", arena: "dueltisch",
      opponent: "inya",
      opponentName: "Inya Bell",
      mustWin: false,
      onWin: [
        { text: "Inya stares at the board for a long, unmoving time. It is not defeat. It is something more private." },
        { say: "inya", text: "\"Rude.\" Barely above a whisper. \"Accurate, but rude.\"" },
        { say: "gideon", text: "\"A pity.\"" },
        { text: "He rises, retrieving his gloves one finger at a time, and his voice does not change at all." },
        {
          say: "gideon",
          text: "\"A win over the Wildcard would have been something. A loss to him is not a win over anybody. The table remains closed, Miss Bell.\""
        },
        { say: "inya", text: "\"…I know what you said.\" Flat, fast, very quiet. \"Beat him. And I didn't.\"" },
        { say: "gideon", text: "\"Exactly so. I am glad that we understand each other.\"" },
        { text: "The ripple round the benches is not laughter this time. It is closer to a wince." },
        { flag: "rowan_beat_inya" },
        {
          add: { aff_inya: -1 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: -1, why: "Beat her" }); } },
        {
          prompt: "What do you do?",
          choice: [
            { text: "\"Then play me, Gideon. You wanted to see the Wildcard. Here he is.\"", goto: "opt_8" },
            { text: "Turn to Inya and tell her that she played a good game and that he is wrong.", goto: "opt_9" },
            { text: "Say nothing and let the room drift apart.", goto: "opt_10" }
          ]
        },
        { jump: "choiceend_7" },
        { label: "opt_8" },
        { say: "rowan", text: "\"Then play me, Gideon. You wanted to see the Wildcard. Here he is.\"" },
        { say: "gideon", text: "\"How very agreeable.\"" },
        { scene: "table_challenge_gideon" },
        { jump: "choiceend_7" },
        { label: "opt_9" },
        {
          say: "rowan",
          text: "\"That was a good game. You made me think on every turn. He's wrong about you, and he knows it.\""
        },
        { say: "inya", text: "\"Don't.\"" },
        { text: "Fast. But her mouth is trembling at one corner." },
        { say: "inya", text: "\"Don't be nice. I'll cry. I don't have time.\"" },
        {
          add: { aff_inya: 4 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 4, why: "Meant it" }); } },
        { flag: "ferry_table_denied" },
        { flag: "table_resolved" },
        { scene: "table_payout" },
        { jump: "choiceend_7" },
        { label: "opt_10" },
        { flag: "ferry_table_denied" },
        { flag: "table_resolved" },
        { scene: "table_payout" },
        { jump: "choiceend_7" },
        { label: "choiceend_7" }
      ],
      onLose: [
        { text: "Inya looks at the last Hero going down. For one second her face does nothing at all." },
        { text: "Then, very slowly, she smiles." },
        { say: "inya", text: "\"I win.\" As if testing it. \"I win. I actually — I beat the Wildcard.\"" },
        { say: "gideon", text: "\"So you have.\"" },
        {
          text: "He stands, and in the same motion takes up his gloves. It is the first time all morning that he has looked entirely sure of himself."
        },
        {
          say: "gideon",
          text: "\"Well, Miss Bell. You have beaten somebody I have heard of. The table is open to you. Four cases, as discussed.\""
        },
        { say: "inya", text: "\"Four cases.\"" },
        { flag: "inya_qualified" },
        { flag: "rowan_lost_to_inya" },
        {
          add: { aff_inya: 3 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 3, why: "Beaten fairly" }); } },
        { scene: "table_inya_vs_gideon" }
      ]
    },
    { time: 25 }
  ]
});

scene("table_challenge_gideon", {
  background: "ferry_lounge",
  steps: [
    { when: (s)=>!(!!s.flags["table_resolved"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!(!!s.flags["stepped_past_inya"]), jump: "next_4" },
    { text: "Inya looks at you across the felt as you pull out the chair. She says nothing. She does not need to." },
    { label: "next_4" },
    { label: "end_3" },
    { say: "rowan", text: "\"Gideon. I'll play you.\"" },
    {
      text: "The room goes quiet in the particular way rooms go quiet when somebody is about to be embarrassed on purpose."
    },
    { say: "gideon", text: "\"Vance.\"" },
    { text: "He looks you over, gray eyes taking inventory." },
    { say: "gideon", text: "\"I did not think you would volunteer. How very interesting.\"" },
    {
      say: "gideon",
      text: "\"The loser carries the winner's luggage from the dock to the winner's door. I have four cases. You have, I take it, one duffel.\""
    },
    { say: "rowan", text: "\"One.\"" },
    { say: "gideon", text: "\"Then the odds on the book are fair to you.\"" },
    { text: "Tomi, three benches back, is writing furiously." },
    {
      text: "Your hands shake the moment you pick up the deck. You hide them under the table, take a long breath, and try to remember that the cards under your fingers are the same cards you have played four hundred times in a laundromat."
    },
    { think: "Don't attack first. Don't attack first. He's waiting for you to attack first." },
    { flag: "gideon_scouts_rowan" },
    {
      duel: "table_gideon_rowan", arena: "dueltisch",
      opponent: "gideon",
      opponentName: "Gideon Pryce",
      mustWin: false,
      onWin: [
        { text: "Gideon looks at the board for a long moment. A very slight line appears between his eyebrows." },
        { say: "gideon", text: "\"You did not attack.\"" },
        { say: "rowan", text: "\"Not once.\"" },
        { say: "gideon", text: "\"No.\"" },
        { text: "He says it as if it were a diagnosis." },
        { say: "gideon", text: "\"That is — most irregular.\"" },
        { text: "He puts his gloves back on, one finger at a time, and does not look at you as he speaks." },
        { say: "gideon", text: "\"Well played, Vance. Your duffel will be at your door.\"" },
        {
          text: "The saloon erupts into noise. Nathan, from somewhere behind the crowd, is bellowing \"THE WILDCARD! THE WILDCARD!\" to a room that has already turned to look at him."
        },
        { sfx: "victory" },
        { flag: "ferry_table_won" },
        { flag: "table_resolved" },
        {
          add: { aff_gideon: 2 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "gideon", n: 2, why: "Beat him fairly" }); } },
        {
          add: { aff_inya: 2 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Played for her" }); } }
      ],
      onLose: [
        { text: "Gideon sets down his last card with a courteous little click." },
        { when: (s)=>!(!!s.flags["deck_known_gideon"]), jump: "next_6" },
        { text: "The board is full of Guardians." },
        { jump: "end_5" },
        { label: "next_6" },
        {
          text: "The board is full of tall, patient Creatures, set shoulder to shoulder, not one of them having attacked."
        },
        { label: "end_5" },
        { text: "Your hand, you notice, has stopped shaking. It just hasn't done anything useful." },
        { say: "gideon", text: "\"Four cases. The Spectral Tower, Vance. I will go first. Do try to keep up.\"" },
        {
          text: "A groan goes through the saloon, rolling aft like a wave. Nathan, at the back: \"He CARRIED them? He's going to CARRY them? Baylee, he's going to carry them!\""
        },
        { say: "baylee", text: "\"I heard.\"" },
        { flag: "ferry_table_lost" },
        { flag: "table_resolved" },
        {
          add: { aff_gideon: 1 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "gideon", n: 1, why: "Beaten, politely" }); } },
        {
          add: { aff_inya: 1 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 1, why: "Played for her" }); } }
      ]
    },
    { scene: "table_payout" },
    { time: 25 }
  ]
});

scene("table_inya_vs_gideon", {
  background: "ferry_lounge",
  steps: [
    { when: (s)=>!(!!s.flags["table_resolved"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      text: "She takes the seat. Her hands are quite still now. She sets the deck on the felt and squares it, twice, as if she had learned that from watching him."
    },
    {
      text: "You are two benches away, close enough to see her face. She looks back at you for one half-second, as if she were wondering whether you might say something."
    },
    {
      choice: [
        {
          text: "Tell her how Gideon plays.",
          goto: "opt_4",
          when: (s)=>(!!s.flags["saw_counter"]||!!s.flags["inya_has_tip"])
        },
        { text: "\"Take your time, Inya. Don't hurry him, and don't hurry yourself.\"", goto: "opt_5" },
        { text: "Wish her luck and step back.", goto: "opt_6" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    {
      say: "rowan",
      text: "\"He never attacks first. He sets his board and waits for you to commit. Don't commit. Make him come to you.\""
    },
    { say: "inya", text: "\"I make him come to me.\" Hardly a whisper. \"Okay. Okay.\"" },
    { flag: "inya_has_tip" },
    {
      add: { aff_inya: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 3, why: "Told her how" }); } },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Take your time, Inya. Don't hurry him, and don't hurry yourself.\"" },
    { say: "inya", text: "\"Take my time.\" A flicker of a smile. \"I'll try.\"" },
    { flag: "told_inya_patience" },
    {
      add: { aff_inya: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 1, why: "Encouraged her" }); } },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"Good luck.\"" },
    { say: "inya", text: "\"I don't need luck.\" A beat. \"…Thanks.\"" },
    {
      add: { aff_inya: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 1, why: "Wished her luck" }); } },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { text: "They play." },
    { when: (s)=>!(!!s.flags["inya_has_tip"]), jump: "next_8" },
    {
      text: "You watch her do it. She builds, a single sad little bunny at a time, a wall of them, a field, and she does not attack. She does not attack on turn three or on turn four or on turn five. The crowd murmurs. Tomi's pencil has stopped."
    },
    { text: "By turn eight, a flicker of impatience crosses Gideon's face for the first time all morning." },
    { text: "On turn nine, he attacks first." },
    {
      text: "Inya takes the counter-swing in both hands and sets off a chain of Bunny Bombs that makes the saloon lights flicker."
    },
    { when: (s)=>!(!!s.flags["deck_known_gideon"]), jump: "next_10" },
    { text: "The Guardians fall in a row." },
    { jump: "end_9" },
    { label: "next_10" },
    { text: "The tall, patient Creatures fall in a row." },
    { label: "end_9" },
    { text: "Nobody speaks." },
    { say: "gideon", text: "\"…How interesting.\"" },
    { text: "He looks, not at her, but straight at you." },
    { say: "inya", text: "\"Rude. Accurate.\"" },
    { text: "She is not smiling. She is shaking all over." },
    { say: "inya", text: "\"Four cases, Pryce.\"" },
    { say: "gideon", text: "\"Four cases.\"" },
    {
      text: "And he stands, and does it without ceremony: he takes off his jacket, folds it, and starts looking for his luggage."
    },
    { text: "The saloon explodes. Nathan: \"THE LITTLE ONE! THE LITTLE ONE!\"" },
    { sfx: "victory" },
    { flag: "ferry_inya_won" },
    {
      add: { aff_inya: 5 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 5, why: "You told her how" }); } },
    { jump: "end_7" },
    { label: "next_8" },
    { text: "Inya attacks on turn one." },
    { text: "It is a good attack. It is also precisely what he has been waiting for." },
    {
      text: "The counter-swing lands on turn three, and the next one on turn five, and by the end the tall, patient Creatures stand in a neat row across a table that holds only a few scattered rabbits."
    },
    { say: "gideon", text: "\"Four cases. The Spectral Tower. Do try to keep up.\"" },
    { say: "inya", text: "\"…I know what I agreed to.\"" },
    {
      text: "She does not cry. She does not look at anyone. She folds her deck very carefully, puts it in the box, and walks out onto the fore deck without a word."
    },
    { when: (s)=>!(!!s.flags["rowan_lost_to_inya"]), jump: "next_14" },
    {
      text: "You watch her go. She earned that seat from you, fair and square, and then lost it in front of the room."
    },
    { label: "next_14" },
    { label: "end_13" },
    { flag: "ferry_inya_lost" },
    { label: "end_7" },
    { flag: "table_resolved" },
    { scene: "table_payout" },
    { time: 25 }
  ]
});

scene("table_vouch", {
  background: "ferry_lounge",
  steps: [
    { when: (s)=>!(!!s.flags["table_resolved"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    { flag: "vouch_tried" },
    { show: "gideon" },
    { text: "You cross to the brass-rimmed table. The boy in the white gloves does not look up." },
    { say: "rowan", text: "\"I'd like to speak for Inya Bell.\"" },
    { say: "gideon", text: "\"How kind. And what, exactly, is your standing?\"" },
    {
      when: (s)=>!(((!!s.flags["beat_magnus"]||!!s.flags["beat_georgie"])||!!s.flags["beat_ashton"])),
      jump: "next_4"
    },
    {
      choice: [
        {
          text: "\"I've beaten people of standing aboard this ship this morning, and I'd say she plays at least as well. Take my word for it, or ask them.\"",
          goto: "opt_6"
        },
        {
          text: "\"Never mind my standing. She's waited twenty minutes and she's beaten three people. That should be enough for anyone.\"",
          goto: "opt_7"
        }
      ]
    },
    { jump: "choiceend_5" },
    { label: "opt_6" },
    {
      say: "rowan",
      text: "\"I've beaten people of standing aboard this ship this morning, and I'd say she plays at least as well. Take my word for it, or ask them.\""
    },
    WITNESS(["gideon", "inya"], "rowan_x_ferry_wins"),
    { text: "A pause. The gray eyes narrow, thoughtfully." },
    { say: "gideon", text: "\"I did hear that Prospero's tablet recorded something unusual.\"" },
    LEARN("gideon_4"),
    { text: "Or Santa. Or Beaumont-Lyle. He does not say which." },
    {
      say: "gideon",
      text: "\"Very well. A voucher is only as good as the vouchee's wins, and yours are on record. Miss Bell. Sit.\""
    },
    { flag: "inya_qualified" },
    {
      add: { aff_gideon: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "gideon", n: 1, why: "Backed up with results" }); }
    },
    {
      add: { aff_inya: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 3, why: "Vouched for her" }); } },
    { scene: "table_inya_vs_gideon" },
    { jump: "choiceend_5" },
    { label: "opt_7" },
    {
      say: "rowan",
      text: "\"Never mind my standing. She's waited twenty minutes and she's beaten three people. That should be enough for anyone.\""
    },
    {
      say: "gideon",
      text: "\"Three nobodies, by her own account.\" Mild. \"It does not become more with repetition.\""
    },
    FEEL("inya", "gideon", -1, "He dismissed her three wins as three nobodies."),
    {
      add: { aff_gideon: 0 }
    },
    {
      add: { aff_inya: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 1, why: "Tried for her" }); } },
    { jump: "choiceend_5" },
    { label: "choiceend_5" },
    { jump: "end_3" },
    { label: "next_4" },
    {
      choice: [
        {
          text: "\"I haven't played anybody yet, if I'm honest. But I'd put my word behind her anyway. She seems to me very good.\"",
          goto: "opt_10"
        },
        {
          text: "\"She's earned a game by standing there. Isn't that enough for a table that says winner stays?\"",
          goto: "opt_11"
        }
      ]
    },
    { jump: "choiceend_9" },
    { label: "opt_10" },
    {
      say: "rowan",
      text: "\"I haven't played anybody yet, if I'm honest. But I'd put my word behind her anyway. She seems to me very good.\""
    },
    { say: "gideon", text: "\"An honest man. How rare. And how entirely without effect.\"" },
    {
      say: "gideon",
      text: "\"A voucher is only as good as his wins. Beat somebody of standing aboard this ship, Vance, and I shall listen to you with great attention.\""
    },
    {
      add: { aff_gideon: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "gideon", n: 1, why: "Was honest" }); } },
    {
      add: { aff_inya: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 1, why: "Tried for her" }); } },
    { jump: "choiceend_9" },
    { label: "opt_11" },
    {
      say: "rowan",
      text: "\"She's earned a game by standing there. Isn't that enough for a table that says winner stays?\""
    },
    { say: "gideon", text: "\"It says who stays. I have always found it a very fair plate.\"" },
    {
      add: { aff_gideon: 0 }
    },
    { jump: "choiceend_9" },
    { label: "choiceend_9" },
    { label: "end_3" },
    { time: 5 }
  ]
});

scene("table_settle", {
  background: "ferry_lounge",
  steps: [
    { when: (s)=>!(!!s.flags["table_resolved"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!(!!!s.flags["noor_ruled"]), jump: "next_4" },
    { think: "I don't know enough about the plate to argue it. Somebody on this ship does." },
    { end: true },
    { label: "next_4" },
    { label: "end_3" },
    { show: "noor" },
    { text: "You cross the saloon to the bench where Noor is reading. She looks up at once." },
    { say: "rowan", text: "\"If a second table isn't forbidden — \"" },
    { say: "noor", text: "\"It is not.\"" },
    { say: "rowan", text: "\"Then I'd like to build one.\"" },
    { say: "noor", text: "\"To be precise,\"" },
    LEARN("noor_habit"),
    { text: "and there is, for the first time, something almost like delight under the dry courtesy," },
    { say: "noor", text: "\"you may use the hatch side. The benches are bolted in. You will need a bag.\"" },
    {
      text: "Between you, you pull two benches into an L, set a duffel across the gap, and lay a rolled-up jacket on top for a surface. It wobbles. You smooth it with both hands."
    },
    { say: "inya", text: "\"That's the worst table I've ever seen.\"" },
    { text: "But she has already sat down on one end of it." },
    { say: "rowan", text: "\"Gideon.\"" },
    { text: "You say it loud enough to carry." },
    { say: "rowan", text: "\"There's a free table at the galley end. No luggage. A game for the plate.\"" },
    {
      text: "A silence. He looks at the new table. At Noor, standing beside it with her rulebook open to a marked page. At the crowd, who are starting, slowly, to look at the new table too."
    },
    { text: "The room has two centers. His is no longer the only one." },
    { say: "noor", text: "\"To be precise, a winner who declines every challenger has not defended the seat.\"" },
    LEARN("noor_1"),
    FEEL("gideon", "noor", -1, "She ruled against him in front of the whole lounge."),
    { say: "gideon", text: "\"No luggage.\"" },
    { say: "rowan", text: "\"No stake. Nobody carries anything.\"" },
    { say: "gideon", text: "\"I do not play for nothing.\"" },
    LEARN("gideon_x_never_for_nothing"),
    {
      say: "rowan",
      text: "\"Then play for the room. Everyone's going to watch, whatever you do. You may as well win in front of them.\""
    },
    {
      text: "He considers that for a long moment. And then, slowly, a thin smile appears on his face, the first real one all morning."
    },
    { say: "gideon", text: "\"How resourceful.\"" },
    LEARN("gideon_habit"),
    { text: "He crosses the saloon, takes off his gloves, and sits at the worst table on the ship." },
    LEARN("gideon_1"),
    { text: "The new table is at the galley end, and the galley end already has somebody in it: a thin girl with a clipboard, who turns to a clean page before anybody has drawn a card." },
    { when: (s)=>!!s.flags["met_livvie"], say: "livvie", text: "\"Quick thing. You'll want somebody keeping score who doesn't care who wins. That's me. A coin each.\"" },
    { when: (s)=>!s.flags["met_livvie"], say: "livvie", alias: "Girl with a clipboard", text: "\"Quick thing. You'll want somebody keeping score who doesn't care who wins. That's me. A coin each.\"" },
    { text: "Gideon puts down two coins without looking at her, one for himself and one for Inya. Inya takes hers back off the felt and puts down her own. The girl writes both names at the top of the page, alphabetically." },
    LEARN("livvie_12"),
    {
      text: "The game takes twenty minutes, and it is, by all accounts, quite good. Inya waits him out for six turns, and he finally attacks first, and she loses by the width of a single rabbit. She shakes his hand afterwards and says \"Rematch\" and he says \"I should be delighted.\""
    },
    LEARN("inya_deck", "inya_like_1"),
    FEEL("inya", "gideon", 1, "He finally played her and agreed to a rematch."),
    FEEL("gideon", "inya", 1, "She waited him out for six turns at the table."),
    FEEL("inya", "noor", 1, "Her ruling got Inya the game she had waited for."),
    { text: "Nobody carries anything." },
    { flag: "ferry_table_settled" },
    { flag: "table_resolved" },
    WITNESS(["gideon", "inya", "noor"], "rowan_x_built_table"),
    {
      add: { aff_inya: 4 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 4, why: "Found a peaceful way" }); }
    },
    {
      add: { aff_gideon: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "gideon", n: 2, why: "Played for the room" }); }
    },
    {
      add: { aff_noor: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "noor", n: 3, why: "Read the Charter" }); } },
    { scene: "table_payout" },
    { time: 30 }
  ]
});

scene("table_default", {
  steps: [
    { when: (s)=>!(!!s.flags["table_resolved"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!(s.location==="ferry_lounge"), jump: "next_4" },
    { bg: "ferry_lounge" },
    { text: "Gideon looks at the clock, then at the girl at the end of his table, who has not moved." },
    { say: "gideon", text: "\"We dock in half an hour. The table is closed.\"" },
    { text: "He gathers his gloves, one by one." },
    { say: "gideon", text: "\"Do give my regards to the Commons.\"" },
    {
      text: "He rises. Inya does not follow him with her eyes. She stays exactly where she is, deck box in both hands, until the crowd has drifted off and the benches have emptied."
    },
    {
      text: "After a long moment she puts the deck box into her pocket and walks out onto the fore deck without a word."
    },
    { jump: "end_3" },
    { label: "next_4" },
    {
      text: "You hear about it second-hand, at the rail, from somebody who was in the lounge: Gideon shut the table at five past ten, the little girl with the green hair never got her game, and Tomi paid out nobody."
    },
    { label: "end_3" },
    { flag: "ferry_table_denied" },
    { flag: "table_resolved" },
    { scene: "table_payout" }
  ]
});

scene("inya_rematch", {
  steps: [
    { when: (s)=>!(!!!s.flags["met_inya"]), jump: "next_2" },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    { when: (s)=>!(!!s.flags["flag_inya_played"]), jump: "next_4" },
    { say: "inya", text: "\"We did that. I remember. I'm still thinking about it.\"" },
    { end: true },
    { label: "next_4" },
    { label: "end_3" },
    { text: "A bench near the galley. Two decks. The cards held down with a coffee cup." },
    {
      say: "inya",
      text: "\"Don't let me win. Loser pays for the rolls. Two cinnamon rolls, six Smug Coins, no arguments.\""
    },
    LEARN("inya_dislike_1"),
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_6" },
    { say: "nathan", text: "\"I'll hold the bets! Nobody's betting! I'll hold the NOT-bets!\"", mood: "happy" },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_8" },
    { say: "baylee", text: "\"He means he'll watch.\"" },
    { label: "next_8" },
    { label: "end_7" },
    { label: "next_6" },
    { label: "end_5" },
    {
      duel: "ferry_inya", arena: "dueltisch",
      opponent: "inya",
      opponentName: "Inya Bell",
      mustWin: false,
      onWin: [
        { say: "inya", text: "\"Rude.\"" },
        LEARN("inya_habit"),
        { text: "Instantly. Four seconds of furious sulking pass across her face. Then, very fast:" },
        { say: "inya", text: "\"Rematch. Not now. Later. On a real table. You owe me a real table.\"" },
        LEARN("inya_like_1"),
        { say: "inya", text: "\"And I owe you rolls. I know. I pay what I owe.\"" },
        LEARN("inya_x_pays_debts"),
        {
          add: { aff_inya: 3 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 3, why: "Fair fight" }); } },
        { flag: "inya_paid_rolls" }
      ],
      onLose: [
        { say: "inya", text: "\"HA.\"" },
        { text: "She slaps the table. Then, remembering herself:" },
        { say: "inya", text: "\"Good game. Accurate. Your storm was wrong for my bunnies and I told you so.\"" },
        { say: "inya", text: "\"I'll take the rolls. Six Smug Coins. You said.\"" },
        {
          add: { aff_inya: 4 }
        },
        { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 4, why: "Won fairly" }); } },
        { flag: "rowan_paid_rolls" }
      ]
    },
    LEARN("inya_deck"),
    TELL("inya", "rowan_deck"),
    { scene: "inya_rolls" },
    { scene: "post_inya" },
    { flag: "flag_inya_played" },
    { time: 25 }
  ]
});

scene("inya_rolls", {
  background: "ferry_lounge",
  steps: [
    { text: "At the galley hatch, the woman in the apron looks from one of you to the other and asks no questions." },
    { when: (s)=>!(!!s.flags["inya_paid_rolls"]), jump: "next_2" },
    {
      text: "Inya counts six Smug Coins onto the counter one at a time, as though each of them had personally disappointed her. \"Two,\" she says, in the voice of somebody ordering a sentence."
    },
    { jump: "end_1" },
    { label: "next_2" },
    { coins: -6 },
    {
      text: "You count six Smug Coins out of the pouch. Inya reads every coin as it goes down, as though she were checking your arithmetic."
    },
    { label: "end_1" },
    {
      text: "Two cinnamon rolls slide across the counter, still warm and slightly flattened where something heavy has sat on them."
    },
    {
      text: "The only free bit of bench is under a window, with the island framed in it like a postcard. You sit. She sits at the other end, cross-legged on the cushion, her deck box between you like a chaperone."
    },
    { say: "inya", text: "\"Rule. Nobody says the word 'rabbit' while there is icing.\"" },
    {
      text: "She eats hers in a very particular order: the outside spiral first, then the middle, then the last bite slowly, with her eyes shut."
    },
    { when: (s)=>!(!!s.flags["inya_paid_rolls"]), jump: "next_5" },
    {
      say: "inya",
      text: "\"I lost, and I'm sitting here, and I'm happy. That's not a thing that usually goes together.\""
    },
    { text: "She says it to the window." },
    { say: "inya", text: "\"Don't make it weird.\"" },
    { jump: "end_4" },
    { label: "next_5" },
    {
      say: "inya",
      text: "\"I won, and the winner's allowed to be smug about the rolls. That's a Smug Coin joke. I'm allowed to make those.\""
    },
    { label: "end_4" },
    {
      choice: [
        { text: "Is it true that you know every rabbit breed by the length of its ears?", goto: "opt_8" },
        { text: "What did you really think of Gideon?", goto: "opt_9" },
        { text: "Eat, and say nothing, and watch the island get bigger.", goto: "opt_10" }
      ]
    },
    { jump: "choiceend_7" },
    { label: "opt_8" },
    { say: "rowan", text: "\"Is it true that you know every rabbit breed by the length of its ears?\"" },
    { say: "inya", text: "\"It's not *only* the ears.\"" },
    { text: "Flat, brisk, the tone other people keep for tax law." },
    {
      say: "inya",
      text: "\"Mini Lop: ears hang, face is a brick. Mini Rex: ears stand, coat's like velvet. Flemish Giant: it isn't the ears at all, it's that you can't lift it. I've had rabbits since I was five.\""
    },
    { say: "rowan", text: "\"I thought you said no rabbits during icing.\"" },
    { say: "inya", text: "\"That was a rule for *you*.\"" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["inya"] = s.notes["inya"] || []); if (a.indexOf("Has kept rabbits since she was five and knows every breed by the length of its ears.") < 0) a.push("Has kept rabbits since she was five and knows every breed by the length of its ears."); }
    },
    {
      add: { aff_inya: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Asked about the rabbits" }); }
    },
    { jump: "choiceend_7" },
    { label: "opt_9" },
    { say: "rowan", text: "\"What did you really think of Gideon?\"" },
    {
      say: "inya",
      text: "\"That he's scared.\" A mouthful of roll. \"People who need a wall that tall are scared of something. I just don't know what yet.\""
    },
    { say: "rowan", text: "\"He said I carry his cases if I lose.\"" },
    {
      say: "inya",
      text: "\"He'd have carried yours if you'd won. People don't say that about him. It's the only fair thing about him.\""
    },
    { jump: "choiceend_7" },
    { label: "opt_10" },
    {
      text: "You eat. The island, in its window, slides a little closer. For nearly a minute neither of you says anything, and it does not feel like a silence you have to fix."
    },
    { jump: "choiceend_7" },
    { label: "choiceend_7" },
    { when: (s)=>!(!!s.flags["follow_nathan"]), jump: "next_12" },
    {
      say: "nathan",
      text: "\"Are those CINNAMON ROLLS? Is there a THIRD ROLL? Baylee, they've got rolls and they didn't TELL us!\"",
      mood: "happy"
    },
    { when: (s)=>!(!!s.flags["follow_baylee"]), jump: "next_14" },
    { say: "baylee", text: "\"You had one at six.\"" },
    { say: "nathan", text: "\"That was in a different TIME.\"" },
    { label: "next_14" },
    { label: "end_13" },
    { label: "next_12" },
    { label: "end_11" },
    { text: "She licks the icing off her thumb, stands, and tucks the deck box under her arm." },
    { say: "inya", text: "\"Rematch. When I'm ready. You'll know. It'll be loud.\"" },
    { time: 8 }
  ]
});

scene("table_payout", {
  steps: [
    {
      when: (s)=>!((!!s.flags["bet_gideon"]&&(!!s.flags["ferry_table_lost"]||!!s.flags["ferry_inya_lost"]))),
      jump: "next_2"
    },
    { coins: 20 },
    { show: "tomi" },
    {
      text: "Tomi finds you in the crowd afterwards and presses twenty Smug Coins into your palm. \"Gideon came in. As written. You were good for ten, wasn't it?\""
    },
    LEARN("tomi_2"),
    { jump: "end_1" },
    { label: "next_2" },
    {
      when: (s)=>!((!!s.flags["bet_inya"]&&(!!s.flags["ferry_inya_won"]||!!s.flags["ferry_table_won"]))),
      jump: "next_3"
    },
    { coins: 20 },
    { show: "tomi" },
    {
      text: "Tomi finds you in the crowd afterwards and presses twenty Smug Coins into your palm. \"Against Gideon came in. You and four other optimists. I'm a poorer man, but a happier one.\""
    },
    LEARN("tomi_2"),
    { jump: "end_1" },
    { label: "next_3" },
    {
      when: (s)=>!(((!!s.flags["bet_gideon"]||!!s.flags["bet_inya"])&&(!!s.flags["ferry_table_settled"]||!!s.flags["ferry_table_denied"]))),
      jump: "next_4"
    },
    { coins: 10 },
    { show: "tomi" },
    {
      text: "Tomi finds you afterwards and presses your ten Smug Coins back into your hand. \"No result, no money. All bets void.\""
    },
    LEARN("tomi_2"),
    { jump: "end_1" },
    { label: "next_4" },
    { when: (s)=>!((!!s.flags["bet_gideon"]||!!s.flags["bet_inya"])), jump: "next_5" },
    { text: "The bookmaker in the yellow bandana, passing, taps the lid of his binder, shrugs sympathetically, and does not stop walking." },
    { label: "next_5" },
    { label: "end_1" }
  ]
});

})(defineWorld,defineScene);</script>