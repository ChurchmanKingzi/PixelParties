<script>/* 14-14-day1-commons.js */
(function(world,scene){// GENERIERT von campaign/tools/build.js aus src/14-day1-commons.pps — nicht von Hand ändern.
scene("row_boardwalk", {
  steps: [
    {
      text: "The path along the row is a long, patched argument between paving stones. Some have been replaced, some have been painted over, one has a footprint in it that is plainly older than the school."
    },
    { text: "You walk its whole length, and learn the row the way you learn a coastline: by its details." },
    {
      text: "Bungalow 2 has a megaphone on its porch rail and a line of wet banners drying beside it, the letters running into each other: WHAT IS IN THE SAUSAGE. A bee hotel under its eaves is humming. A row of empty bottles stands along the step like trophies."
    },
    LEARN("hedda_1", "hedda_3", "trixie_2", "freya_2"),
    {
      text: "Bungalow 3 has bunny bunting over the door. Through the screen you glimpse a spreadsheet pinned inside a wardrobe and, in the far corner, a bed hidden behind a sheet someone has hung from the rafters like a wall."
    },
    LEARN("livvie_x_spreadsheet", "rana_x_sheet_wall"),
    {
      text: "Bungalow 4 has a workbench on the porch with an unauthorized soldering iron on it, and next to it, in the shade, a small black parasol and a candle that nobody lit."
    },
    LEARN("maisie_1"),
    {
      text: "Bungalow 5 has a hand-painted sign on its step: TRADES — ASK TOMI. Under it, a map of the island has been taped to the railing with every forbidden place circled in red."
    },
    LEARN("tomi_1", "ed_x_forbidden_map"),
    {
      text: "Bungalow 6 has a thermos and a blanket and a long black coat, hung on a peg, over a pair of very worn hiking boots."
    },
    LEARN("dmitri_1", "sammy_1"),
    { text: "Bungalow 8, at the end, is the laundry. It smells of detergent, and of home." },
    { think: "Eight little worlds in a row. I'm going to have to learn all of them." },
    { when: (s)=>!(!!!s.flags["found_path_coins"]), jump: "next_2" },
    {
      text: "Between a pink paving stone and a teal one, where the sand has crept up, three Smug Coins are lying in a row like a dropped sentence. You pocket them. Nobody claims them."
    },
    { coins: 3 },
    { flag: "found_path_coins" },
    { label: "next_2" },
    { label: "end_1" },
    { flag: "walked_boardwalk" },
    { time: 15 }
  ]
});

scene("row_hammock", {
  steps: [
    {
      text: "A hammock hangs between a palm and a signpost on the beach side of the path, in the shade, with a very slight and inviting sag."
    },
    {
      text: "You lie in it. The rope creaks. The sun makes a lattice of light and shadow on your eyelids. Somewhere, a radio is playing a bolero. Somewhere else, a long way off, a crowd of strangers is laughing at something."
    },
    {
      text: "The players who know the name Best_Tarleinn are up in the Tower or the Rare Hall, and none of them has put a face to it yet. For twenty minutes, nobody here knows who you are at all, and it feels, unexpectedly, like a very large and generous present."
    },
    { when: (s)=>!(!!!s.flags["found_hammock_card"]), jump: "next_2" },
    {
      text: "When you climb out, something slides from the netting and lands face-up on the sand: a single card, unsleeved, slightly bent. Cute Cheese. There is no name on it, and nobody is looking."
    },
    { card: "Cute Cheese" },
    { flag: "found_hammock_card" },
    { label: "next_2" },
    { label: "end_1" },
    { flag: "rowan_hammock" },
    { time: 20 }
  ]
});

scene("row_lunch", {
  steps: [
    {
      text: "The kitchen is the biggest bungalow on the row, one open room and one long table under a tin roof, with walls hung with dented pans and strings of garlic and twelve years of group photographs. A blackened range roars in the corner. A radio plays boleros through static."
    },
    {
      text: "Mama Odalys is at the range with her sleeves rolled to the elbow, singing. She sees you in the doorway and the song stops mid-line."
    },
    LEARN("odalys_4"),
    { say: "odalys", text: "\"You! Ven acá. You have not eaten.\"" },
    { say: "rowan", text: "\"I'm not — \"" },
    { say: "odalys", text: "\"That was not a question. Sit.\"" },
    {
      text: "A bowl appears on the bench in front of you, as if conjured: black beans, rice, fried plantain. It is the best thing you have eaten in a fortnight. It might be the best thing you have eaten in your life."
    },
    {
      say: "odalys",
      text: "\"My rules. One, nobody eats alone. Two, nobody skips breakfast. Three, quiet from ten. Four, if you are sad — \""
    },
    LEARN("odalys_x_house_rules", "odalys_dislike_1"),
    { say: "odalys", text: "\"Three is not a curfew. You are grown, you go where you like at night. But after ten you come home like a cat, not like a goat.\"" },
    { say: "rowan", text: "\"You said. On the quad.\"" },
    { say: "odalys", text: "\"Good. You were listening. That is already more than your roommate.\"" },
    {
      say: "odalys",
      text: "\"And do not make that face about the Commons. Everybody starts somewhere. I have been feeding this somewhere for twelve years.\""
    },
    LEARN("odalys_dislike_3", "odalys_5"),
    { flag: "had_lunch" },
    {
      add: { aff_odalys: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "odalys", n: 3, why: "Fed him" }); } },
    { time: 25 }
  ]
});

scene("row_mama", {
  steps: [
    { text: "Mama Odalys is stirring a pot that could comfortably contain a person." },
    {
      choice: [
        { text: "\"How long have you been running this kitchen, Mrs Fuentes?\"", goto: "opt_2" },
        { text: "\"Can I help? I'm no cook, but I can wash anything you hand me.\"", goto: "opt_3" },
        { text: "\"Who is on the row? I'd like to know whose bungalow is whose.\"", goto: "opt_4" }
      ]
    },
    { jump: "choiceend_1" },
    { label: "opt_2" },
    { say: "rowan", text: "\"How long have you been running this kitchen, Mrs Fuentes?\"" },
    { say: "odalys", text: "\"Twelve years with this stove. The left burner and I are not on speaking terms.\"" },
    LEARN("odalys_5"),
    { text: "She says it with great affection." },
    {
      say: "odalys",
      text: "\"Before that, the coast-road kitchens. Before that, the old country, but I do not talk about that before supper.\""
    },
    LEARN("odalys_x_coast_kitchens", "odalys_x_old_country"),
    {
      add: { aff_odalys: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "odalys", n: 2, why: "Asked about her" }); } },
    { jump: "choiceend_1" },
    { label: "opt_3" },
    { say: "rowan", text: "\"Can I help? I'm no cook, but I can wash anything you hand me.\"" },
    TELL("odalys", "rowan_x_kitchen_help"),
    {
      say: "odalys",
      text: "\"Wash these. And then peel those. And then I will tell you what I think of the way you hold a knife.\""
    },
    {
      text: "You wash, and peel, and are told, within two minutes, that you hold the knife like you are angry at the onion. She shows you how. It is a better way."
    },
    LEARN("odalys_like_1"),
    TELL("odalys", "rowan_x_no_cook"),
    {
      add: { aff_odalys: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "odalys", n: 3, why: "Helped in the kitchen" }); }
    },
    { time: 20 },
    { jump: "choiceend_1" },
    { label: "opt_4" },
    { say: "rowan", text: "\"Who is on the row? I'd like to know whose bungalow is whose.\"" },
    {
      say: "odalys",
      text: "\"Eighteen. Six bungalows' worth. Every one of them mine.\" A heavy, fond pause. \"Do not let the loud one tell you he is the most trouble. He is the most noise. It is different.\""
    },
    LEARN("odalys_x_loud_one", "odalys_5"),
    { jump: "choiceend_1" },
    { label: "choiceend_1" },
    { time: 8 }
  ]
});

scene("room_unpack", {
  steps: [
    { text: "You unpack the duffel, slowly, on the thin mattress. It is a short job. There is not much in it." },
    {
      text: "A rain jacket, which you are wearing. A second pair of jeans. Three T-shirts, one of which says LAUNDRY KING in Aunt Dee's hand-painted iron-on letters."
    },
    { text: "One good shirt, folded in tissue. A wire-bound notebook in which you have, over four years, kept a handwritten record of every deck you have faced on the ladder." },
    { text: "The cracked phone, face-down, wrapped in a sock. And, at the bottom, tied with a ribbon, a small plastic tub of cinnamon sweets from Aunt Dee, which she must have slipped in when you were not looking." },
    {
      text: "At the bottom, in the seam, something stiff: a card in a sleeve that you did not pack. On the sleeve, in Aunt Dee's uphill handwriting: *for luck. Do not trade it. D.*"
    },
    { card: "Treasure Chest" },
    {
      text: "You set the good shirt on a hanger in the wardrobe. You set the notebook on the desk. You put the phone on the windowsill, where it picks up exactly one bar."
    },
    { think: "That's everything I own. It fits in a duffel. It also fits in a window." },
    { flag: "unpacked_done" },
    { time: 15 }
  ]
});

scene("room_goldfish", {
  steps: [
    {
      text: (s) => { const d = DECKCOUNT(s), m = (s.deck && s.deck.main) || null; const storm = !m || (m["Gathering Storm"] || 0) > 0; return "You lay " + (d.name || "your deck") + " out on the bed, card by card, in the old pattern: Heroes at the top, Abilities down the left, " + (storm ? "the Storm itself centered and facing you." : "the gap where the Storm used to go centered and facing you."); }
    },
    {
      text: (s) => "\"Goldfishing,\" the forums call it: playing a deck against nobody, to see if it works. You shuffle " + WORDS(DECKCOUNT(s).main) + " cards, deal a seven, and play the hand out against an invisible opponent, turn by turn, all by yourself."
    },
    { text: "It is a comfort. It is the only table in the world where your hands do not shake." },
    { time: 25 },
    {
      text: (s) => { const m = s.minutes, tod = m < 660 ? "morning" : m < 720 ? "late morning" : m < 1020 ? "afternoon" : m < 1260 ? "evening" : "night"; return "Not half an hour later, a row of cards across the blanket, the phone unlocked, the sea hushing, you realize that it has become the sort of " + tod + " in which the future is a single, very large, very friendly turn that has not happened yet."; }
    },
    { flag: "goldfished" }
  ]
});

scene("room_letter", {
  steps: [
    {
      text: "The letter is in a pale blue envelope, soft with folding. Aunt Dee's handwriting, which slopes uphill as if embarrassed by the paper."
    },
    { text: "*Rowan,*" },
    {
      text: "*If you are reading this, you are there, and I am very proud, and I have told every customer in the laundromat, including the ones who only came in to use the change machine.*"
    },
    {
      text: "*Don't be scared of the real table. A card on a table is the same card it is on a screen. It is the people who are different. They are scarier and better, and you have the second kind of courage already, you just haven't met the first.*"
    },
    { text: "*Call me when you land. Or text, if the signal is bad. Eat something green.*" },
    { text: "*The dryers will break again the minute you are gone. I will handle it.*" },
    { text: "*Love, Dee.*" },
    {
      text: "*P.S. I put sweets in the bottom of the bag. Don't tell your Uncle Marcus. He thinks they're for him.*"
    },
    {
      text: "You read it twice. The second time, you have to stop partway and look at the ceiling fan for a moment."
    },
    { flag: "read_letter" },
    { time: 10 }
  ]
});

scene("row_b2", {
  steps: [
    { when: (s)=>!(!!s.flags["met_hedda"]), jump: "next_2" },
    { text: "The porch of bungalow 2 is still a small war zone, and nobody minds you coming back." },
    { scene: "chat_row_b2" },
    { time: 10 },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      text: "The porch of bungalow 2 is a small war zone. Banners. A megaphone on the rail. A pot of lavender. A ceramic bowl of water for gulls. A tall girl with an ice-blonde braid is lying flat on her back across two chairs with a book on her face. A tiny green-haired girl with flowers in her hair is painting a banner in great red letters. And a honey-blonde girl in a yellow-and-black striped shirt is talking to a bee on the end of her finger."
    },
    { say: "hedda", alias: "???", text: "\"You! Are you for the sausage or against the sausage?\"" },
    { say: "rowan", text: "\"I — what sausage?\"" },
    {
      say: "hedda",
      alias: "???",
      text: "\"THE sausage. The one in the stew they're going to serve tonight. Do you know what is in a sausage? Do you? I've brought a leaflet.\""
    },
    { text: "She has indeed brought a leaflet. It is four pages long." },
    { say: "freya", alias: "???", text: "\"Hedda.\" The book does not move. \"Let the boy sit down first.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["hedda"]) s.names["hedda"] = "Hedda"; if (io && io.popup && !s.flags["met_hedda"]) io.popup({ type: 'met', id: "hedda", name: "Hedda" }); }
    },
    { flag: "met_hedda" },
    { say: "freya", alias: "???", text: "\"Freya Nordlicht.\"" },
    { text: "The book lifts a quarter of an inch. A pale blue eye regards you." },
    { say: "freya", alias: "???", text: "\"Good. A face. I like it. We'll talk tonight — I'm wicked by ten.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["freya"]) s.names["freya"] = "Freya Nordlicht"; if (io && io.popup && !s.flags["met_freya"]) io.popup({ type: 'met', id: "freya", name: "Freya Nordlicht" }); }
    },
    { flag: "met_freya" },
    {
      say: "trixie",
      alias: "???",
      text: "\"Hello! Sorry, I'm Trixie. This is Belinda. She's on my finger. Don't swat.\" A gap-toothed grin. \"Hold still, there's a lady on your collar. There! Off she goes.\""
    },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["trixie"]) s.names["trixie"] = "Trixie"; if (io && io.popup && !s.flags["met_trixie"]) io.popup({ type: 'met', id: "trixie", name: "Trixie" }); }
    },
    { flag: "met_trixie" },
    {
      choice: [
        { text: "Take the leaflet and read it.", goto: "opt_4", hint: "Fair hearing" },
        { text: "\"Maybe after dinner. I'd like to read it properly, and I don't want to rush it.\"", goto: "opt_5" },
        { text: "\"Is the sausage a witness, or a defendant?\"", goto: "opt_6", hint: "Risky" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { text: "You read all four pages. You disagree with one point, honestly, and agree with another." },
    { say: "hedda", text: "\"You read it.\" Almost suspicious. \"All of it?\"" },
    { say: "rowan", text: "\"Page two I'm not sure about. The figure for the ratio.\"" },
    { say: "hedda", text: "\"That's — okay, that's a fair point. I'll check the source.\"" },
    { text: "A beat, as if she did not expect to say it." },
    { say: "hedda", text: "\"…Thanks.\"" },
    {
      add: { aff_hedda: 4 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "hedda", n: 4, why: "Read the leaflet" }); } },
    { flag: "hedda_leaflet_read" },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Maybe after dinner. I'd like to read it properly, and I don't want to rush it.\"" },
    { say: "hedda", text: "\"After dinner. Fine. I'll hold my fire.\"" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"Is the sausage a witness, or a defendant?\"" },
    { text: "The megaphone comes up. You are very glad it is not switched on." },
    { say: "hedda", text: "\"Jokes about veganism! The OLDEST evasion in the book!\"" },
    { say: "freya", text: "\"Hedda. He is nineteen and he is new.\"" },
    {
      add: { aff_hedda: -2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "hedda", n: -2, why: "Joked about veganism" }); }
    },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { scene: "chat_row_b2" },
    {
      add: { ferry_talked: 1 }
    },
    { time: 15 }
  ]
});

scene("row_b4", {
  steps: [
    { when: (s)=>!(!!s.flags["met_maisie"]), jump: "next_2" },
    { text: "The workbench on the porch of bungalow 4 is still humming, not quite as it should." },
    { scene: "chat_row_b4" },
    { time: 10 },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      text: "A trestle workbench on the porch of bungalow 4 is covered in the entrails of a projector. A girl in oil-stained overalls and welding goggles is leaning over it, tongue between her teeth, with a soldering iron in one fist."
    },
    {
      say: "maisie",
      alias: "???",
      text: "\"It's meant to hum. It's not meant to hum like THAT. Stand a bit further back, love.\""
    },
    {
      say: "maisie",
      alias: "???",
      text: "\"Maisie Voltage. Table tech. Don't touch the hot end — it's the other end.\""
    },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["maisie"]) s.names["maisie"] = "Maisie Voltage"; if (io && io.popup && !s.flags["met_maisie"]) io.popup({ type: 'met', id: "maisie", name: "Maisie Voltage" }); }
    },
    { flag: "met_maisie" },
    {
      text: "Next to her, in the deep shade of the porch, a girl in black lace with a candle and a parasol sits very straight, reading a leather-bound book."
    },
    { say: "fiona", alias: "???", text: "\"You've a pleasant face.\"" },
    { text: "Low, slow, each syllable placed like a candle." },
    { say: "fiona", alias: "???", text: "\"It will make a lovely skull, eventually. That was a compliment.\"" },
    { say: "rowan", text: "\"…Thank you?\"" },
    { say: "fiona", alias: "???", text: "\"Fiona Blackwood.\"" },
    { text: "And then, a split second too fast, a little too light and clear and high:" },
    { say: "fiona", alias: "???", text: "\"I mean — pleased to meet you!\"" },
    { text: "A beat. Her face clenches. She lowers her voice again." },
    { say: "fiona", alias: "???", text: "\"…Pleased to meet you.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["fiona"]) s.names["fiona"] = "Fiona Blackwood"; if (io && io.popup && !s.flags["met_fiona"]) io.popup({ type: 'met', id: "fiona", name: "Fiona Blackwood" }); }
    },
    { flag: "met_fiona" },
    { think: "Was that her real voice? It sounded like a different person." },
    { flag: "fiona_slip" },
    {
      text: "A third girl is sitting on the step, so ordinary that for a second you take her for part of the porch. Medium everything: mousy-brown hair parted in the middle, gray-blue eyes, a canvas satchel on her knee."
    },
    { say: "leona", alias: "???", text: "\"Hello.\" An even, mild voice. \"I'm Leona.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["leona"]) s.names["leona"] = "Leona"; if (io && io.popup && !s.flags["met_leona"]) io.popup({ type: 'met', id: "leona", name: "Leona" }); }
    },
    { flag: "met_leona" },
    { say: "leona", text: "\"I got in the same way everyone did. There was a form.\"" },
    {
      choice: [
        { text: "\"What are you building, Maisie? Is that a hologram projector?\"", goto: "opt_4", hint: "Tech" },
        { text: "\"That is a very good pin, Fiona. Where did it come from?\"", goto: "opt_5", hint: "Aesthetic" },
        { text: "Sit with Leona.", goto: "opt_6", hint: "Quiet" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"What are you building, Maisie? Is that a hologram projector?\"" },
    {
      say: "maisie",
      text: "\"Oh! Oh, you're a person who asks.\" She comes alive. \"Every hologram on this island is a lantern slide with ambitions. I want one you can shake hands with.\""
    },
    {
      add: { aff_maisie: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "maisie", n: 3, why: "Asked about her work" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"That is a very good pin, Fiona. Where did it come from?\"" },
    { say: "fiona", text: "\"A gift. From my mother.\"" },
    { text: "A very small, very private pause." },
    {
      say: "fiona",
      text: "\"She owns a funeral home. It is a family business.\" A beat. \"I know. It's too good.\""
    },
    {
      add: { aff_fiona: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "fiona", n: 3, why: "Asked about the pin" }); }
    },
    { flag: "fiona_funeral_home" },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "leona", text: "\"Thank you.\" A small pause. \"People rarely do. It isn't a talent. It's a face.\"" },
    {
      add: { aff_leona: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "leona", n: 3, why: "Sat with her" }); } },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { scene: "chat_row_b4" },
    {
      add: { ferry_talked: 1 }
    },
    { time: 15 }
  ]
});

scene("row_b6", {
  steps: [
    { when: (s)=>!(!!s.flags["met_dmitri"]), jump: "next_2" },
    { text: "The long shade on the porch of bungalow 6 has moved a little, and everybody in it is where they were." },
    { scene: "chat_row_b6" },
    { time: 10 },
    { end: true },
    { label: "next_2" },
    { label: "end_1" },
    {
      text: "On the porch of bungalow 6 a boy in a long black coat is standing at the edge of the shade, brooding at the horizon with the stiffness of someone who has practiced it in a mirror. A black-haired boy with a broken nose is sitting on the step with a gray hoodie under his red jacket and his hands in his pockets. A hollow-eyed boy in a gray beanie is lying in a hammock under a blanket, one eye open."
    },
    { say: "sammy", alias: "???", text: "\"I am — \"" },
    {
      text: "Low, slow, ominous. He catches your eye. His voice jumps up an octave into something ordinary and sweet and northern:"
    },
    { say: "sammy", alias: "???", text: "\"Oh. Hello. Sorry. I was — never mind.\"" },
    { text: "He clears his throat and drops it again." },
    { say: "sammy", alias: "???", text: "\"Sammy Counts.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["sammy"]) s.names["sammy"] = "Sammy Counts"; if (io && io.popup && !s.flags["met_sammy"]) io.popup({ type: 'met', id: "sammy", name: "Sammy Counts" }); }
    },
    { flag: "met_sammy" },
    { say: "tobias", alias: "???", text: "\"Tobias.\"" },
    {
      text: "He does not take his hands out of his pockets. He gives you a once-over so smooth you would not know it was a once-over."
    },
    { say: "tobias", alias: "???", text: "\"Nice jacket. It's new. Standard issue. Thought so.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["tobias"]) s.names["tobias"] = "Tobias"; if (io && io.popup && !s.flags["met_tobias"]) io.popup({ type: 'met', id: "tobias", name: "Tobias" }); }
    },
    { flag: "met_tobias" },
    { say: "dmitri", alias: "???", text: "\"…Dmitri.\"" },
    { text: "Slow, dry, one word at a time as if each cost something." },
    { say: "dmitri", alias: "???", text: (s)=>s.minutes < 720 ? "\"Morning is a rumor. Noon is a threat. I am keeping my strength.\"" : "\"Morning is a rumor. It is afternoon. I am keeping my strength.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["dmitri"]) s.names["dmitri"] = "Dmitri"; if (io && io.popup && !s.flags["met_dmitri"]) io.popup({ type: 'met', id: "dmitri", name: "Dmitri" }); }
    },
    { flag: "met_dmitri" },
    {
      choice: [
        { text: "\"That is quite a coat, Sammy. Isn't it hot in that?\"", goto: "opt_4", hint: "Kind" },
        { text: "\"Where are you from, Tobias? I can't place the accent.\"", goto: "opt_5", hint: "Plain" },
        { text: "\"Why are you in the hammock, Dmitri, and not in a bed?\"", goto: "opt_6", hint: "Curious" }
      ]
    },
    { jump: "choiceend_3" },
    { label: "opt_4" },
    { say: "rowan", text: "\"That is quite a coat, Sammy. Isn't it hot in that?\"" },
    { say: "sammy", text: "\"I chose it before I knew about the weather here. I'm committed now.\"" },
    { text: "A very small, genuine smile, which he immediately tries to hide." },
    { say: "sammy", text: "\"Did that sound deliberate?\"" },
    {
      add: { aff_sammy: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sammy", n: 3, why: "Asked about the coat" }); }
    },
    { jump: "choiceend_3" },
    { label: "opt_5" },
    { say: "rowan", text: "\"Where are you from, Tobias? I can't place the accent.\"" },
    { say: "tobias", text: "\"Saltgate.\" A dry beat. \"It's a mill town. Nobody's heard of it.\"" },
    { say: "rowan", text: "\"I've heard of mills.\"" },
    { say: "tobias", text: "\"Good. That's the first right answer today.\"" },
    {
      add: { aff_tobias: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tobias", n: 3, why: "Plain question" }); } },
    { jump: "choiceend_3" },
    { label: "opt_6" },
    { say: "rowan", text: "\"Why are you in the hammock, Dmitri, and not in a bed?\"" },
    {
      say: "dmitri",
      text: "\"Because I am not in the bed.\" A slow, dry smile. \"You will find that the night is more interesting. Come and see, if you like. Bring tea.\""
    },
    {
      add: { aff_dmitri: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "dmitri", n: 3, why: "Curious" }); } },
    { jump: "choiceend_3" },
    { label: "choiceend_3" },
    { scene: "chat_row_b6" },
    {
      add: { ferry_talked: 1 }
    },
    { time: 15 }
  ]
});

// ── Placements (Tag 1): drei Runden im Schweizer System, ALLE 38 First-Years gleichzeitig an den zwanzig Tischen der Domes ──
// Etappen: placement_call (Ereignis 13:30, alle werden aufgerufen) → placement_duel (Runde 1) → Pause 1 → placement_r2 → Pause 2 →
// placement_r3 → Pause 3 (die übrigen spielen Runde 3 zu Ende) → pl_final (Rangkarten, Belohnung, Ausklang; 47-placement-afternoon.js).
// Rowan spielt jede Runde am Feature-Tisch in Dome 2 unter Ms. Kirishimas Augen; sein Deck ist schnell, er ist jedes Mal als Erster fertig
// und wartet, bis alle Tische fertig sind (Paarungen erst, wenn alle Ergebnisse da sind). Jede Runde endet IN Dome 2 (PL_IN).
// Aufrufe, Abholen, Pausen-Szenen, Tabelle aller Paarungen: 47-placement-afternoon.js (Kopf) und PL_TABLE in 05-helpers.js; Figuren:
// 90-people.js („Placement-Nachmittag“). Keine alphabetische Reihenfolge, keine Trennung nach Wohnheimen.
// Runde 1 immer gegen Rana (Duell placement_rana). Runde 2 (placement_r2) und 3 (placement_r3) gegen Gegner derselben Bilanz aus allen
// Wohnheimen; wer, entscheidet PL_PAIR beim Auslosen (bevorzugt jemand, gegen den Rowan heute noch nicht gespielt hat; sonst Zufall) und
// merkt es sich in s.vars.placement_r2 / placement_r3 (öffentlich erst, wenn Zeynep die Paarungen aushängt). Pools: PL_POOL2 / PL_POOL3
// (05-helpers.js): nach Sieg gegen Rana Freya, Tobias, Fiona, Jessica (Tower) oder Noor (Rare Hall); nach Niederlage Hedda, Trixie,
// Sammy oder Anni (Tower); Runde 3 bei 2–0 Nathan/Baylee, bei 1–1 Leona/Dmitri/Maisie, bei 0–2 die übrigen aus Hedda/Trixie/Sammy.
// Startrang im First-Year-Block 107–144 (106 obere Jahrgänge + 38 First-Years) aus der Bilanz; Tiebreak = Stärke der
// Gegner (wer spät verliert, hat gegen Stärkere verloren): PL_RANK (vergeben in pl_final). Belohnung je Bilanz dort.
// Setzt: s.vars.placement_wins, placement_r2, placement_r3 (hier), s.vars.ladder (pl_final); Flags placement_rana_won (Runde 1 gewonnen),
// placement_won (2–1/3–0) bzw. placement_lost (1–2/0–3), placement_unbeaten (3–0), placement_winless (0–3) nach Runde 3, placement_done (pl_final).
const PL_RANK = { WWW: 108, WWL: 112, WLW: 116, LWW: 120, WLL: 126, LWL: 130, LLW: 134, LLL: 143 };
const PL_KEYS = ["placement_rana", "placement_r2", "placement_r3"];
const PL_W = (s, n) => PL_KEYS.slice(0, n).filter(k => s.duels[k] === "won").length;   // Siege in den ersten n Runden
const PL_PAIR = (s, pool) => {
  const fresh = pool.filter(id => !s.duels["ferry_" + id] && !s.duels["isle_" + id]), a = fresh.length ? fresh : pool;
  return a[Math.floor(Math.random() * a.length)];
};
const PL_OPP = {
  freya: { full: "Freya Nordlicht",
    look: "A tall girl with a pale braid over one shoulder takes the chair opposite, as if it had been keeping itself for her.",
    lookMet: "Freya takes the chair opposite, unhurried, as if it had been keeping itself for her.",
    pre: ["\"Snowballs.\" She sets her deck down square. \"I tell everybody first. It is only fair.\"", LEARN("freya_deck")],
    win: ["\"Hm.\" A long, level look at your hands. \"They shake while you are thinking, and not while you are winning. Interesting.\"", TELL("freya", "rowan_x_hands_shake")],
    lose: ["\"Snow wins in the end. It always does, where I come from.\" She stands. \"Good game, Vance. Really.\""] },
  tobias: { full: "Tobias Crowe",
    look: "A black-haired boy with a broken nose and a hoodie under his jacket sits down opposite and looks at your shoes, your watch and your deck box, in that order.",
    lookMet: "Tobias sits down opposite, hood up under his jacket, and gives your deck box the look of a man pricing it.",
    pre: ["\"No offense.\" Low and unhurried. \"Sid'll have your best card off you. Only for the length of the game, mind.\"", LEARN("tobias_1", "tobias_3", "tobias_deck")],
    win: ["\"Fair's fair.\" He stands and gives you one short nod, the kind you give a man who has paid for his round."],
    lose: ["\"Nothing personal.\" He squares his deck. \"Sid just likes shiny things. Yours aren't even shiny. That's the funny part.\""] },
  fiona: { full: "Fiona Blackwood",
    look: "A pale girl in black lace sits down opposite with the slowness of a funeral arriving. Her lipstick is black. So, you suspect, is her deck.",
    lookMet: "Fiona sits down opposite with the slowness of a funeral arriving.",
    pre: ["\"How fitting that we should meet over a table.\" A pause, placed like a candle. \"Tables are where things are laid out.\"", LEARN("fiona_1", "fiona_habit", "fiona_deck")],
    win: ["\"You threw my demons away, and they did not come back.\" She considers it. \"Rude of them. Well played.\"", LEARN("fiona_4")],
    lose: ["\"Things that are thrown away come back, Mr. Vance.\" For a moment her voice jumps an octave, and she hauls it down again. \"I did warn you.\"", LEARN("fiona_4", "fiona_x_real_voice")] },
  hedda: { full: "Hedda Njord",
    look: "A tiny girl with green hair and flowers behind both ears drops into the chair opposite and puts a megaphone on the floor beside it, within reach.",
    lookMet: "Hedda drops into the chair opposite and puts her megaphone on the floor beside it, within reach.",
    pre: ["\"For the record, elves don't conquer anything. They defend a forest.\" She points at you. \"You are the forest's problem.\"", LEARN("hedda_1", "hedda_6", "hedda_deck")],
    win: ["\"FINE. Fine.\" Then, much quieter, to her deck: \"The forest regroups.\""],
    lose: ["\"We DEFENDED it!\" The benches flinch. She sits down again, pink to the ears. \"…Sorry. Good game. We defended it.\""] },
  trixie: { full: "Trixie Hollis", call: "Beatrix Hollis",
    look: "A gap-toothed girl in a yellow-and-black striped shirt bounces into the chair opposite, says hello to you and then, in exactly the same tone, to a fly on the table.",
    lookMet: "Trixie bounces into the chair opposite, says hello to you and then, in exactly the same tone, to a fly on the table.",
    pre: ["\"Trixie, please! Mine all blow up. Buzz, buzz, bang.\" A wide, gap-toothed smile. \"Sorry in advance!\"", LEARN("trixie_habit", "trixie_4", "trixie_deck")],
    win: ["\"Oh, you got the queen.\" She watches the hologram bee fizzle out. \"Off you go, my lovely. Good game!\""],
    lose: ["\"Buzz, buzz, BANG!\" She claps, then remembers where she is. \"Sorry! Sorry. Dad says it's not very respectful to bees.\""] },
  sammy: { full: "Sammy Counts",
    look: "A slight boy in a long black coat, far too warm for the day, sits down opposite very slowly, as if he had practiced it.",
    lookMet: "Sammy sits down opposite very slowly, coat and all, as if he had practiced it.",
    pre: ["\"Nobody really knows my deck.\" Low and slow. Then, in a quite different voice: \"That's deliberate. Did that sound deliberate?\"", LEARN("sammy_1", "sammy_habit", "sammy_x_two_voices", "sammy_deck")],
    win: ["\"Well played.\" The low voice. Then the ordinary one, soft and flat-voweled: \"No, really. That was good.\"", LEARN("sammy_x_two_voices")],
    lose: ["\"I won.\" In his ordinary voice, astonished. He clears his throat and tries again, low: \"As foretold.\"", LEARN("sammy_x_two_voices")] },
  nathan: { full: "Nathan Whisper",
    look: "Nathan comes in through the dome door at a trot and stops dead when he sees who is sitting at the table.",
    lookMet: "Nathan comes in through the dome door at a trot and stops dead when he sees who is sitting at the table.",
    pre: ["\"ROWAN! It's ME! Bungalow seven, table one! My six old guys hate you already!\"", { say: "hana", text: "\"Mr. Whisper. Indoor voice.\"" }, LEARN("nathan_deck", "nathan_1")],
    win: ["\"Okay. OKAY. That's fine.\" He shakes your hand far too hard. \"I'm telling everybody my roommate's a monster, though. In a good way.\""],
    lose: ["\"I BEAT THE —\" Ms Kirishima looks at him. He finishes in a very loud whisper: \"I beat the Wildcard.\""] },
  baylee: { full: "Baylee Halvorsen",
    look: "The dome door opens and fills up entirely. Baylee ducks under the frame, comes to the table and sits. The chair has something to say about it.",
    lookMet: "The dome door opens and fills up entirely. Baylee ducks under the frame, comes to the table and sits. The chair has something to say about it.",
    pre: ["\"Hey.\"", LEARN("baylee_deck")],
    win: ["He looks at the board for a long while. \"Good game.\" A longer while. \"Sky's yours.\""],
    lose: ["\"…Sorry.\" A long, flat, farm-country pause. \"Good game, though.\""] },
  leona: { full: "Leona Helical",
    look: "A girl you are almost sure you have seen before takes the chair opposite: gold jacket, plain face, a satchel. You could not describe her to anyone.",
    lookMet: "Leona takes the chair opposite so quietly that you notice her only once she is sitting.",
    pre: ["\"I play your cards.\" Mild and even. \"I thought you should know. Most people work it out on turn three and take it personally.\"", LEARN("leona_x_overlooked", "leona_2", "leona_deck")],
    win: ["\"Well. That settles it.\" She agrees with it, and that is the end of the subject."],
    lose: ["\"That card was yours a minute ago.\" She hands it back across the table. \"I'd apologize, but you'd only think I meant it.\""] },
  dmitri: { full: "Dmitri Volkov",
    look: "A hollow-eyed boy with a blanket over his gold jacket sits down opposite and blinks at the dome lights as if they owed him money.",
    lookMet: "Dmitri sits down opposite, blanket and all, and blinks at the dome lights as if they owed him money.",
    pre: ["\"My deck waits for the full moon.\" Slowly, as if each word were being paid for. \"It is broad daylight. We will see.\"", LEARN("dmitri_4", "dmitri_deck")],
    win: ["\"The moon was not up.\" He pulls the blanket closer. \"That is my excuse, and it is astronomy.\""],
    lose: ["\"Twenty minutes on the clock, and I waited nineteen.\" The faintest smile. \"It is the only thing insomnia teaches.\"", LEARN("dmitri_x_insomnia")] },
  maisie: { full: "Maisie Voltage",
    look: "A freckled girl in overalls sits down opposite, pushes a pair of welding goggles up into her hair and gives the holo-table a sharp, professional look.",
    lookMet: "Maisie sits down opposite, pushes her welding goggles up into her hair and gives the holo-table a sharp, professional look.",
    pre: ["\"It's humming flat, this. Somebody wants to look at that.\" She shuffles. \"Robots on credit, love. Brilliant till the bill comes.\"", LEARN("maisie_2", "maisie_x_northern_talk", "maisie_4", "maisie_deck")],
    win: ["\"And there's the bill.\" She laughs. \"Same as me dad's van. Good game, love.\""],
    lose: ["\"Paid it off! First time in history!\" She grins across the table. \"Don't tell me dad.\""] },
  jessica: { full: "Jessica Montclair",
    look: "A girl with long golden curls under a small gold coronet takes the chair opposite as if it had been held out for her. A brooch shaped like a small enamel bird sits at her collar.",
    lookMet: "Jessica takes the chair opposite as if it had been held out for her, and sets her deck down square with two fingers.",
    pre: ["\"Mr. Vance. I had hoped the draw would be kind enough to make this formal.\" A small, finished smile. \"It has been. Shall we?\"", LEARN("jessica_deck")],
    win: ["\"How lovely.\" She means, very clearly, the other thing. Then, warmer: \"No. Truly. That was well played. I shall say so where it will be repeated.\"", LEARN("jessica_habit")],
    lose: ["\"Thank you, Mr. Vance.\" She squares her cards without hurry. \"You were quicker than I was. You are not, I think, quicker than you will be.\""] },
  noor: { full: "Noor Al-Sayed",
    look: "A quiet girl in a blue hijab sits down opposite and lays a rulebook beside her deck, tabs outward. A small gold gavel is pinned at her temple.",
    lookMet: "Noor sits down opposite and lays her rulebook beside her deck, tabs outward, where both of you can reach it.",
    pre: ["\"Noor.\" She inclines her head. \"If you are unsure of a ruling, ask the judge, not me. I would answer, and that would not be fair to either of us.\"", LEARN("noor_deck")],
    win: ["\"Correct.\" A pause, entirely sincere. \"Your sequencing on the fourth turn was correct. I wanted to say so before the result made it sound like comfort.\""],
    lose: ["\"To be precise, you were one card short on the last turn.\" Quietly, not unkindly. \"Not one card wrong. One card short. It is the better problem to have.\"", LEARN("noor_habit")] },
  anni: { full: "Anneliese Brandt", call: "Anneliese Brandt",
    look: "A girl with a tight auburn bun and large square glasses sits down opposite, straight as a ruler. Her jacket hangs from her shoulders as if from a hanger. A red pen lies beside her deck.",
    lookMet: "Anni sits down opposite, straight as a ruler, and lays her red pen beside her deck, exactly parallel to it.",
    pre: ["\"Anni, please. Only the register says Anneliese.\" Crisp. \"I should tell you my dogs are loyal. It is in the name of every card. It is not a figure of speech.\"", LEARN("anni_deck")],
    win: ["\"Paragraph seven-one: a concession is made by the player, not the board.\" She lays her hand flat. \"I concede. Well played, Mr. Vance.\"", LEARN("anni_habit")],
    lose: ["\"That is a win.\" She checks the board once more, as if it might be appealed. \"Mine. I did not hesitate. I should like that noted somewhere.\""] },
};
const PL_ORD = ["", "one", "two", "three"];
// Ein Block je Gegner und Runde: Sprungmarke r<r>_<id>, Ansage mit Bilanz, Duell, Zeit, zurück zu r<r>_end
const PL_ROUND = (r, id) => {
  const c = PL_OPP[id], one = (x) => typeof x === "string" ? { say: id, text: x } : x;
  return [
    { label: "r" + r + "_" + id },
    { show: id, for: 3 },
    { when: (s)=>!s.flags["met_" + id], text: c.look },
    { when: (s)=>!!s.flags["met_" + id], text: c.lookMet },
    { say: "hana", text: (s) => { const w = PL_W(s, r - 1), l = r - 1 - w;
      return "\"" + (c.call || c.full) + ". " + (w && l ? "One win, one loss." : w ? (w === 1 ? "One win." : "Two wins.") : (l === 1 ? "No wins." : "Two losses.")) + "\""; } },
    MET(id, c.full),
    ...c.pre.map(one),
    { duel: "placement_r" + r, arena: "holoarena", opponent: id, opponentName: c.full, mustWin: false,
      onWin: [...c.win.map(one), AFF(id, 1, "A proper game"), NOTE(id, "Lost to you in round " + PL_ORD[r] + " of the placements.")],
      onLose: [...c.lose.map(one), AFF(id, 1, "A proper game"), NOTE(id, "Beat you in round " + PL_ORD[r] + " of the placements.")] },
    WITNESS([id], "rowan_deck", "rowan_x_fast_deck", "rowan_x_prize_deck"),
    { time: 8 },
    { jump: "r" + r + "_end" }
  ];
};
const PL_R2 = PL_POOL2.W.concat(PL_POOL2.L);
const PL_R3 = ["nathan", "baylee", "leona", "dmitri", "maisie", "hedda", "trixie", "sammy"];

// keepTalk: Spricht Rowan um halb zwei gerade mit Tomi, bleibt Tomi stehen und ruft die Placements aus dem Gespräch heraus aus
// (statt angerannt zu kommen). Wer Tomi schon kennt, sieht seinen Namen statt der Beschreibung.
scene("placement_call", {
  keepTalk: ["tomi"],
  steps: [
    { run: (s) => { s.vars["pl_phase"] = "r1"; if (s.day === 1 && s.minutes > 810) s.minutes = 810; } },   // Tomi kommt PUNKT halb zwei, egal wie lange das Gespräch davor gedauert hätte
    { when: (s)=>PL_HERE(s), jump: "here" },
    { when: ()=>TALKING("tomi"), jump: "talking" },
    { show: "tomi" },
    { when: (s)=>!s.flags["met_tomi"], text: "A boy in a yellow bandana is hammering up the boardwalk at a dead run." },
    { when: (s)=>!!s.flags["met_tomi"], text: "Tomi is hammering up the boardwalk at a dead run." },
    { say: "tomi", text: "\"WILDCARD! Placements! They're calling the whole first year, it's half one! All thirty-eight at once, twenty tables, three rounds, Swiss!\"" },
    { jump: "called" },
    { label: "talking" },
    { show: "tomi" },
    { text: "Tomi's phone buzzes in his pocket. He glances at it mid-sentence, then at you, and his eyes go very wide." },
    { say: "tomi", text: "\"It's half one. Wildcard, it's HALF ONE. Placements! They're calling the whole first year, all thirty-eight at once, twenty tables, three rounds, Swiss!\"" },
    { label: "called" },
    { say: "tomi", text: "\"Every hall in together: Commons, Rare Hall, the Tower, no favorites. And you're Dome two, the feature table, where the judge can see you. Lucky you.\"" },
    { say: "tomi", text: "\"Come ON. I've got ten Smug Coins on you not throwing up.\"" },
    LEARN("tomi_2"),
    { think: "I haven't thought about it all day. Not once. Which is exactly why it's here." },
    { goto: "trial_dome", travel: 12 },
    { scene: "placement_duel" },
    { end: true },
    { label: "here" },
    { bg: "trial_domes_plaza" },   // schon bei den Domes: auf dem Rasen davor
    { when: ()=>TALKING("tomi"), show: "tomi" },   // mitten im Gespräch mit Tomi: er bleibt nach dem Bildwechsel neben Rowan
    { show: "zeynep" },
    { text: "The door of the second dome bangs open. A small, neat girl with a brass stamp on a reel at her hip leans out and rings a handbell, three brisk strokes." },
    { say: "zeynep", alias: "???", text: "\"First years, please! All thirty-eight! Round one. Pairings are posted on both doors.\" A glance at her slip. \"Dome two, feature table: Vance and Marika.\"" },
    { text: "All over the lawn, people who have been pretending not to wait stop pretending: white-and-gold collars, blue collars, gray. They go in through both doors in one long, nervous crowd." },
    { when: ()=>TALKING("tomi"), jump: "here_talking" },
    { show: "tomi" },
    { when: (s)=>!s.flags["met_tomi"], text: "Down the path a boy in a yellow bandana arrives at a dead run, sees you already standing here, and looks personally cheated." },
    { when: (s)=>!!s.flags["met_tomi"], text: "Down the path Tomi arrives at a dead run, sees you already standing here, and looks personally cheated." },
    { say: "tomi", text: "\"You're HERE? I ran the whole cove! …Ten Smug Coins on you not throwing up. Go on, then.\"" },
    { jump: "here_go" },
    { label: "here_talking" },
    { show: "tomi" },
    { say: "tomi", text: "\"That's us. That's YOU.\" He shoves you toward the door with both hands. \"Ten Smug Coins on you not throwing up. Go on, then.\"" },
    { label: "here_go" },
    LEARN("tomi_2"),
    { think: "I haven't thought about it all day. Not once. Which is exactly why it's here." },
    { goto: "trial_dome", travel: 2 },
    { scene: "placement_duel" }
  ]
});

scene("placement_duel", {
  background: "trial_dome",
  steps: [
    {
      text: "Two white domes stand side by side like half-buried golf balls, each with a number over the door. You are Dome 2."
    },
    { text: "Inside, the roof is a lattice of cream and sky-blue triangles, bright as the inside of an egg. Ten holo-tables stand in two rows of five, and at every one of them two first-years are sitting down opposite each other." },
    { text: "Yours is the one in the middle of the front row, on a blue carpet, under its own ring of lights: the feature table. A high-backed judge's chair waits beside it. The acoustics are odd: a whisper at the table reaches the back wall." },
    {
      text: "Upper years fill the benches along the sides. Forty strangers, and every one of them looks at the feature table first. They are, in their way, the first people who have ever looked at your hands."
    },
    { enter: "hana" },
    { text: "A young woman in a pencil skirt, with a sleek indigo-black bob, red-framed glasses and a slim black brace on her right wrist stands at the judge's chair." },
    LEARN("hana_3"),
    { show: "zeynep" },
    { text: "A slim, straight-backed girl with short black hair and one silver-white lock at the front stands behind a table at the side with a stamp the size of her fist and the expression of someone who has never once misfiled anything." },
    {
      say: "hana",
      text: "\"Mr. Vance. I am Ms. Kirishima, Rules and Judging. These are the placement duels: three rounds, Swiss, the whole year at once. Twenty minutes on the clock, then five extra turns. Winners play winners; the rest play the rest.\""
    },
    LEARN("hana_x_rules_judging"),
    { say: "hana", text: "\"It is not an examination. It is a measurement. Please be precise with your terminology and do not narrate your emotions.\"" },
    LEARN("hana_like_1", "hana_1"),
    { say: "hana", text: "\"A round is paired when every table has finished, not before. Swiss does not pair on half the results. If you finish early, you wait. Everyone waits for the slowest table.\"" },
    { say: "hana", text: "\"Round one. Your opponent.\"" },
    { show: "rana", for: 4 },
    { text: "A girl comes through the dome door and walks to the opposite side of the table without looking at anyone. Blonde hair in two long hanging braids, each tied off with a large red bow." },
    { text: "Black polish, chipped. A plain gray collar studded with tiny silver studs, which she dares anyone to mention." },
    { say: "hana", text: "\"Rana Marika. Repeating year. Please be seated.\"" },
    LEARN("rana_1"),
    FEEL("rana", "hana", -1, "Announced her as a repeating year in front of the benches"),
    { when: (s)=>!(!!s.flags["met_rana"]), jump: "next_2" },
    {
      text: "She glances at you. A very flat flicker of recognition goes across her face, followed by an even flatter one of dread."
    },
    { say: "rana", text: "\"…You.\" Under her breath. \"Of course it's you.\"" },
    { jump: "end_1" },
    { label: "next_2" },
    { say: "rana", alias: "Scowling girl", text: "\"Whatever.\"" },
    Object.assign(LEARN("rana_habit"), { when: (s)=>!s.flags["met_rana"] }),
    { label: "end_1" },
    { show: "santangel" },
    {
      text: "A tall man in a black turtleneck has appeared in the doorway, hands in his pockets. Silver temples, a sharp goatee, a world-finalist's ring on his right hand that he is turning slowly with his thumb. He does not enter. He does not speak. He is, you understand, watching you."
    },
    LEARN("santangel_3"),
    { enter: "rox" },
    {
      text: "Beside the door, a tall, muscular woman with cropped dark hair, a red sweatband and a whistle round her neck is looking at your hands. She has a stopwatch in her fist. She does not click it."
    },
    {
      think: "Professor Santángel, from the prospectus. And Coach Delgado — 'Coach Rox', the same page called her. They're watching. Of course they're watching."
    },
    { text: "Your hands begin to shake." },
    {
      text: "You put them on the table. They shake on the table. You put them in your lap. They shake in your lap. The tremor is small, fine, ugly, and entirely your own."
    },
    TELL("rox", "rowan_x_hands_shake"),
    {
      choice: [
        { text: "Hide them under the table and breathe.", goto: "opt_5", hint: "Hide it" },
        { text: "\"My hands shake. It will pass once the first card goes down.\"", goto: "opt_6" },
        { text: "Look only at the cards.", goto: "opt_7" }
      ]
    },
    { jump: "choiceend_4" },
    { label: "opt_5" },
    {
      text: "You lock your fingers in your lap and breathe in for four counts, out for four. It does not work. It does, however, mean nobody can see it."
    },
    { say: "hana", text: "\"Mr. Vance, hands where the table may see them. It is a rule.\"" },
    { flag: "nerve_hid" },
    { jump: "choiceend_4" },
    { label: "opt_6" },
    { say: "rowan", text: "\"My hands shake. It will pass once the first card goes down.\"" },
    WITNESS(["hana", "rana", "rox", "santangel", "zeynep"], "rowan_x_hands_shake"),
    { say: "hana", text: "\"Noted.\"" },
    { text: "Not unkindly. She looks at you for a moment longer than the rule requires." },
    { say: "hana", text: "\"Stating a problem aloud is the first step in resolving it. Please proceed.\"" },
    { text: "A quiet murmur goes through the benches. It is not a mocking one." },
    { flag: "nerve_admitted" },
    {
      add: { aff_hana: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "hana", n: 2, why: "Honest about nerves" }); } },
    {
      add: { aff_rox: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "rox", n: 2, why: "Honest about nerves" }); } },
    { jump: "choiceend_4" },
    { label: "opt_7" },
    {
      text: "You look at the cards. Not the benches. Not the doorway. The cards are the same cards they always were on the screen. You pick up the deck and your hands, very slowly, begin to do what you have asked them to do."
    },
    { flag: "nerve_cards" },
    { jump: "choiceend_4" },
    { label: "choiceend_4" },
    { say: "hana", text: "\"Deck check, both players.\" She holds out a hand, palm up, without looking at it." },
    { text: "Rana's deck goes across the felt in one flat, contemptuous slide. Yours goes across less elegantly. Ms. Kirishima fans it in a single movement and reads it the way other people read a clock." },
    // Deckprüfung: zählt Rowans AKTUELLES Deck (er kann es umbauen); Abweichungen vom registrierten Preis-Deck benennt sie trocken.
    { say: "hana", text: (s) => {
      const d = DECKCOUNT(s), up = (w) => w.charAt(0).toUpperCase() + w.slice(1);
      return "\"" + up(WORDS(d.heroes)) + (d.heroes === 1 ? " Hero, " : " Heroes, ") + WORDS(d.abilities) + (d.abilities === 1 ? " starting Ability, " : " starting Abilities, ") + WORDS(d.main) + " in the main deck" + (d.potions ? ", " + WORDS(d.potions) + " in the Potion Deck." : ", and no Potion Deck.") + "\"";
    } },
    { say: "hana", when: (s) => { const d = DECKCOUNT(s), m = ((s.deck && s.deck.main) || {})["The Sacred Mirror"] || 0; return d.main !== 60 && m >= 4 && d.main > 60 && d.main <= 80; },
      text: (s) => "A pause. \"Four Sacred Mirrors. Then " + WORDS(DECKCOUNT(s).main) + " is permitted. I have checked that it is permitted.\"" },
    { say: "hana", when: (s) => { const d = DECKCOUNT(s), m = ((s.deck && s.deck.main) || {})["The Sacred Mirror"] || 0; return d.main !== 60 && !(m >= 4 && d.main > 60 && d.main <= 80); },
      text: "A pause, during which she counts again. \"A sanctioned main deck is sixty cards, Mr. Vance. This is a measurement, not a tournament, so I will allow it. I will also write it down.\"" },
    { say: "hana", when: (s) => DECKCOUNT(s).heroes !== 3,
      text: "\"The customary number of Heroes is three. I assume you know that. I assume you have a reason. Neither assumption is my business.\"" },
    { say: "hana", text: (s) => {
      const d = DECKCOUNT(s), R = (typeof DATA !== "undefined" && DATA.rowan) || {}, k = s.deck;
      const list = (a) => { const o = {}; for (const c of a || []) o[c.name] = (o[c.name] || 0) + c.n; return o; };
      const same = (a, b) => { a = a || {}; b = b || {}; const ks = Object.keys(Object.assign({}, a, b)); return ks.every(n => (a[n] || 0) === (b[n] || 0)); };
      const changed = !!k && (!same(k.main, list(R.main)) || !same(k.potions, list(R.potions)) || (k.heroes && k.heroes.map(h => (h && h.name) || h).join("|") !== (R.heroes || []).map(h => h.name).join("|")));
      const renamed = !!k && !!k.name && R.name && k.name !== R.name;
      let t = "\"Registered as '" + (R.name || "Gather That Storm!") + "', Wildcard Qualifier, prize print.";
      if (renamed) t += " The box now says '" + k.name + "'. The register has not been told, and will be.";
      if (!changed) return t + "\" She squares it with one tap. \"Common throughout. New stock. The edges are unmarked.\"";
      t += " It is not the list that was registered. It is a relative of it.\" She squares it with one tap.";
      return t + (d.allCommon ? " \"Common throughout, still. The edges are, for the most part, unmarked.\"" : " \"Common, with exceptions. I will not ask where the exceptions came from. I will note that they came from somewhere.\"");
    } },
    WITNESS(["hana", "zeynep", "rana", "santangel", "rox"], "rowan_x_prize_deck", "rowan_deck"),
    { say: "hana", text: "\"Whatever deck you bring to a table is the deck you play. Change it whenever you like. The register only keeps your name.\"" },
    { say: "hana", text: "\"Unsleeved, they will not stay unmarked, and a marked card is a matter for this office. Sleeves by Friday, Mr. Vance. That is not a penalty. It is a forecast.\"" },
    { when: (s)=>Object.keys(s.flags).filter((k)=>k.indexOf("deck_remark_")===0 && s.flags[k]).length === 1, think: "She's the second person today to remark on what these are printed on. The first one who can write it down." },
    { when: (s)=>Object.keys(s.flags).filter((k)=>k.indexOf("deck_remark_")===0 && s.flags[k]).length === 2, think: "That makes three people today with a remark about these cards. She's the first one who can write it down." },
    { when: (s)=>Object.keys(s.flags).filter((k)=>k.indexOf("deck_remark_")===0 && s.flags[k]).length >= 3, think: "Everybody has had something to say about these cards today. She's the first one who can write it down." },
    { when: (s)=>Object.keys(s.flags).filter((k)=>k.indexOf("deck_remark_")===0 && s.flags[k]).length === 0, think: "Prize print. It sounds more official when she says it. It also sounds a lot like 'cheap'." },
    { when: (s)=>!!s.flags["met_rana"], say: "rana", text: "\"…The prize list.\" Under her breath, to her own deck. \"Lovely.\"" },
    { flag: "rowan_commons_seen" },
    { flag: "deck_remark_hana" },
    { flag: "hana_checked_print" },
    { say: "hana", text: "\"Begin.\"" },
    {
      duel: "placement_rana", arena: "holoarena",
      opponent: "rana",
      opponentName: "Rana Marika",
      mustWin: false,
      onWin: [
        { text: "Rana looks at the board for a very long time. It is, you realize, not a defeat. It is an autopsy." },
        {
          say: "rana",
          text: "\"…You held it.\" Flat, furious, fast. \"You held the Locust for three turns. I didn't — you could have just — whatever.\""
        },
        {
          text: "She stands. She does not shake your hand. She does not look at you. At the door she turns, very quickly, and says to nobody:"
        },
        { say: "rana", text: "\"It was good. Don't say anything.\"" },
        LEARN("rana_habit", "rana_deck"),
        WITNESS(["rana", "hana", "zeynep", "santangel", "rox"], "rowan_x_beat_rana"),
        { flag: "placement_rana_won" },
        AFF("rana", 2, "Respected the game")
      ],
      onLose: [
        {
          text: "The last Hero goes down. The table settles. Your hands are, you notice, still shaking, and it is entirely possible they have been shaking the whole time."
        },
        { say: "rana", text: "\"…Good game.\"" },
        {
          text: "Flat, careful, a reflex. She does not look pleased. She looks, for a moment, like a person who has been given something she does not want to hold."
        },
        { say: "rana", text: "\"Whatever.\"" },
        LEARN("rana_habit", "rana_deck"),
        WITNESS(["rana", "hana", "zeynep", "santangel", "rox"], "rowan_x_lost_to_rana"),
        AFF("rana", 1, "Won without gloating")
      ]
    },
    {
      text: "The tall man in the doorway gives you one slow, level look. He turns, once, the ring flashing on his thumb, and walks out. Four minutes, by the score clock. Nobody has said a word."
    },
    { text: "Your table is the first in the dome to go dark. All around it the other nine are still lit, still murmuring, the first turns barely played." },
    WITNESS(["hana", "zeynep", "santangel", "rana"], "rowan_x_fast_deck"),
    { think: "That was quick. The deck is quick. Everybody said so online, and it turns out a dome agrees." },
    { time: 8 },
    { say: "hana", text: "\"Result recorded. Zeynep.\"" },
    { text: "At the side table the girl with the stamp brings it down on a slip with a brisk, authoritative thud." },
    LEARN("zeynep_1"),
    { say: "zeynep", alias: "???", text: (s) => s.duels["placement_rana"] === "won"
      ? "\"Vance, one. Marika, nothing. Winner signs first.\" She turns the slip round. \"No, the other line. Thank you.\""
      : "\"Marika, one. Vance, nothing. Winner signs first, then you, under her. Thank you.\"" },
    Object.assign(LEARN("zeynep_like_2"), { when: (s)=>s.duels["placement_rana"] === "won" }),
    MET("zeynep", "Zeynep"),
    MET("rana", "Rana Marika"),
    { think: "Eight minutes and a stamp. It's almost like playing online. Online doesn't sit on benches and watch your hands." },
    MET("hana", "Ms. Kirishima"),
    MET("rox", "Coach Delgado"),
    // Gegner der zweiten Runde schon jetzt auslosen: er steht in der Pause auf der Tafel und auf dem Vorplatz (47-placement-afternoon.js)
    { run: (s) => { s.vars["placement_r2"] = PL_PAIR(s, s.duels["placement_rana"] === "won" ? PL_POOL2.W : PL_POOL2.L); } },
    { say: "hana", text: "\"Your deck is quick, Mr. Vance. Most are not. Round two is paired when the last of the nineteen tables has finished, and called five minutes after.\"" },
    { say: "hana", text: "\"You may leave the dome. You may not leave earshot. When Zeynep rings, you come.\"" },
    { say: "zeynep", text: "\"Pairings go up on the board by the path when the last slip is in. Not before.\" She does not look up. \"Don't ask me who. I don't know yet either.\"" },
    { text: "Rana is already gone. Around your empty table the dome goes on playing: eighteen games in two domes, in whispers that carry to the back wall." },
    { text: "Ms. Kirishima tucks her clipboard under her arm and walks off between the rows, unhurried, toward the first dome. Coach Delgado has already stepped outside. Nobody saw her go." },
    { time: 3 },
    { run: (s) => { s.vars["pl_end1"] = s.minutes; s.vars["pl_phase"] = "p1"; } },
    PL_IN(12, 10)
  ]
});

// Runde 2: ausgelöst von pl_call2/pl_fetch2 (Ereignisse) oder von Zeynep bzw. „Your seat“ in der Pause (47-placement-afternoon.js)
scene("placement_r2", {
  background: "trial_dome",
  steps: [
    { run: (s) => { s.vars["pl_phase"] = "r2"; } },
    { when: (s)=>!!s.flags["pl_has_locust"] && !s.flags["pl_locust_back"], show: "zeynep" },
    { when: (s)=>!!s.flags["pl_has_locust"] && !s.flags["pl_locust_back"], text: "On the way to your chair you leave the sleeved Locust on the console by Zeynep's ledger. \"Marika's,\" you tell her. She writes that down too." },
    { when: (s)=>!!s.flags["pl_has_locust"] && !s.flags["pl_locust_back"], flag: "pl_locust_zeynep" },
    { text: "Dome 2 again. Every table in both domes is full for the second time, thirty-eight people in new pairs, and the benches are filling too: some of the same faces, and some who have heard there might be something to see." },
    { when: (s)=>!!s.flags["pl_r2_late"], say: "hana", text: "\"Mr. Vance. Round two was called twelve minutes ago. Thirty-six people sat down on time. I have written down twelve.\"" },
    Object.assign(LEARN("hana_dislike_7"), { when: (s)=>!!s.flags["pl_r2_late"] }),
    Object.assign(WITNESS(["hana", "zeynep"], "rowan_x_late_placement"), { when: (s)=>!!s.flags["pl_r2_late"] }),
    Object.assign(AFF("hana", -1, "Late to the table"), { when: (s)=>!!s.flags["pl_r2_late"] }),
    { say: "hana", text: (s) => "\"Round two. " + (s.duels["placement_rana"] === "won" ? "Winners play winners." : "Those without a win play each other.") + " You remain at the feature table, Mr. Vance. The Wildcard is measured where the judge can see him.\"" },
    { when: (s)=>s.duels["placement_rana"] === "won", think: "My hands know this chair now. They shake anyway, but more politely." },
    { when: (s)=>s.duels["placement_rana"] !== "won", think: "Same chair. Same hands. Somebody new across the table." },
    ...PL_R2.map(id => ({ when: (s)=>s.vars["placement_r2"] === id, jump: "r2_" + id })),
    { jump: "r2_end" },
    ...[].concat(...PL_R2.map(id => PL_ROUND(2, id))),
    { label: "r2_end" },
    { show: "zeynep" },
    { text: "Thud. Zeynep slides the second slip across the table without looking up." },
    { say: "zeynep", text: (s) => [
      "\"Vance, nothing and two.\" Still without looking up. \"The last round counts the same as the first.\"",
      "\"Vance, one and one. The middle of the table.\" A pause. \"Most people live there. It is not a bad address.\"",
      "\"Vance, two and nothing. Winner signs first.\" A pause. \"You know which line now.\""][PL_W(s, 2)] },
    { when: (s)=>PL_W(s, 2) === 2, text: "On the benches somebody has started keeping your score on the back of a timetable. The person beside them is copying it." },
    { when: (s)=>PL_W(s, 2) === 1, text: "The benches empty and refill between rounds. Fewer people leave than came in." },
    { when: (s)=>PL_W(s, 2) === 0, text: "On the benches somebody says \"Wildcard\" in the tone people use for the weather." },
    { say: "hana", text: "\"Round three, the last, when every table has finished. Pairings by record, as before.\"" },
    { run: (s) => { const w = PL_W(s, 2), r2 = s.vars["placement_r2"];
      s.vars["placement_r3"] = PL_PAIR(s, PL_POOL3(r2, w)); } },
    { text: "Again your table is the first to go dark. Ms. Kirishima walks off down the rows toward the slowest games before the ink on the slip is dry." },
    { time: 3 },
    { run: (s) => { s.vars["pl_end2"] = s.minutes; s.vars["pl_phase"] = "p2"; } },
    PL_IN(12, 10)
  ]
});

// Runde 3: ausgelöst von pl_call3/pl_fetch3 oder von Zeynep bzw. „Your seat“ in Pause 2; endet IN Dome 2 (PL_IN). Bilanz und Flags hier;
// Rang, Karte und Belohnung erst, wenn alle Tische fertig sind (Ereignis pl_final, 47-placement-afternoon.js).
scene("placement_r3", {
  background: "trial_dome",
  steps: [
    { run: (s) => { s.vars["pl_phase"] = "r3"; } },
    { text: "The third time, the walk from the door to the chair is eleven steps. You know, because you counted them, because your hands needed something to do." },
    { text: "Twenty tables, thirty-eight people, the last round. Both domes are quieter than they were at half past one; everybody in them now knows exactly what one game is worth." },
    { when: (s)=>!!s.flags["pl_r3_late"] && !!s.flags["pl_r2_late"], say: "hana", text: "\"Mr. Vance. Late twice is a habit, and a habit is a matter for this office. I have written it down.\"" },
    { when: (s)=>!!s.flags["pl_r3_late"] && !s.flags["pl_r2_late"], say: "hana", text: "\"Mr. Vance. The last round was called some time ago. I have written down how long.\"" },
    Object.assign(AFF("hana", -1, "Late to the table"), { when: (s)=>!!s.flags["pl_r3_late"] }),
    Object.assign(LEARN("hana_dislike_7"), { when: (s)=>!!s.flags["pl_r3_late"] }),
    Object.assign(WITNESS(["hana", "zeynep"], "rowan_x_late_placement"), { when: (s)=>!!s.flags["pl_r3_late"] }),
    { when: (s)=>!!s.flags["pl_r2_late"] && !s.flags["pl_r3_late"], say: "hana", text: "\"On time. Thank you, Mr. Vance.\" She does not look up, but she makes a small mark on her clipboard that is not a cross." },
    { say: "hana", text: "\"Round three, the last. Pairings by record, as before.\"" },
    ...PL_R3.map(id => ({ when: (s)=>s.vars["placement_r3"] === id, jump: "r3_" + id })),
    { jump: "r3_end" },
    ...[].concat(...PL_R3.map(id => PL_ROUND(3, id))),
    { label: "r3_end" },
    // Bilanz und Flags (der Rang folgt in pl_final, wenn alle Ergebnisse da sind)
    { run: (s) => { s.vars["placement_wins"] = PL_W(s, 3); } },
    { when: (s)=>PL_W(s, 3) >= 2, flag: "placement_won" },
    { when: (s)=>PL_W(s, 3) < 2, flag: "placement_lost" },
    { when: (s)=>PL_W(s, 3) === 3, flag: "placement_unbeaten" },
    { when: (s)=>PL_W(s, 3) === 0, flag: "placement_winless" },
    { show: "zeynep" },
    { text: "Thud. The third slip, the last of yours." },
    { say: "zeynep", text: (s) => "\"Vance, " + ["no wins in three", "one win in three", "two wins in three", "three in three"][PL_W(s, 3)] + ". Recorded.\" She looks up for once. \"Your rank, when every table is done. Not before.\"" },
    WITNESS(["zeynep", "hana"], "rowan_x_placement_record"),
    { say: "hana", text: "\"A rank is a comparison, Mr. Vance, and a comparison needs everyone in it. Tiebreaks are your opponents' results. Some of your opponents are still playing.\"" },
    { text: "For the third time your table is the first to go dark. Around it the rest of the year plays on, nineteen games for one last result each." },
    { think: "Three games. Fast ones. It's done, and it isn't, because a number has to wait for eighteen other tables." },
    { time: 3 },
    { run: (s) => { s.vars["pl_end3"] = s.minutes; s.vars["pl_phase"] = "p3"; } },
    PL_IN(12, 10)
  ]
});

scene("supper_call", {
  steps: [
    {
      text: "The first sign is the smell. It comes up from the Commons on the breeze, from the end of the row: cumin, garlic, frying plantain, something slow and dark with beans in it. It is warm and loud and unmistakably addressed to you."
    },
    {
      text: "Then a bell rings, once, with the particular, brassy authority of a woman who has been ringing it for twelve years. The whole boardwalk answers in a murmur of doors."
    },
    { say: "odalys", text: "\"SUPPER!\"" },
    { goto: "commons_kitchen", travel: 2 },
    { scene: "welcome_supper" }
  ]
});

scene("welcome_supper", {
  background: "commons_kitchen",
  steps: [
    { unflag: "follow_nathan" },
    { unflag: "follow_baylee" },
    { music: "friends" },
    {
      text: "Bungalow one, which is Mama's kitchen, is one long table, one blackened range, and a row's worth of strangers arriving in clumps."
    },
    { text: "The table is a single slab of dark wood under a tin roof, worn smooth by twelve years of elbows. The benches on both sides have been squeezed together." },
    { text: "Dented pans hang from the walls. Twelve years of group photographs look down from the rafters. A radio on the sill plays boleros through static." },
    {
      text: "Mama Odalys is carrying a pot that ought to need two people. She sets it down in the center of the table, in a cloud of steam, with a clang like the end of a bell."
    },
    { say: "odalys", text: "\"Sit! Sit! Eighteen of you, one bench each, no corners!\"" },
    { text: "Everyone sits. It takes four minutes, three arguments and one mild fire at the end of the table. A thin girl with a clipboard settles two of the arguments for a coin each. The third one is the fire." },
    {
      say: "odalys",
      text: "\"Names! I want every one of you to say your bungalow, your name and one true thing. Left of me. Go!\""
    },
    {
      say: "freya",
      text: "\"Freya Nordlicht. Two. Where I come from the sun goes away for three months. You learn to make your own entertainment.\""
    },
    WITNESS(["rowan", "odalys", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "freya_x_dorm", "freya_x_polar_night"),
    {
      say: "hedda",
      text: "\"Hedda Njord, bungalow two. Nothing in this stew was killed for it. I checked. The answer is 'mostly'.\""
    },
    WITNESS(["rowan", "odalys", "freya", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "hedda_x_dorm", "hedda_2"),
    { say: "trixie", text: "\"Beatrix! Trixie! Hollis! Two! Bees don't fib!\"" },
    WITNESS(["rowan", "odalys", "freya", "hedda", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "trixie_x_dorm"),
    {
      say: "inya",
      text: "\"Inya Bell. Three. A rabbit can turn ninety degrees at full speed. Name one of your storm clouds that can do that.\""
    },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "inya_x_dorm", "inya_2"),
    {
      say: "livvie",
      text: "\"Olivia Thana. Livvie. Three. If anybody needs anything carried, sorted, mended or counted, I'm quick and I'm cheap.\""
    },
    { say: "odalys", text: "\"And skinny as a fork.\" Mama Odalys points the ladle at her like a verdict. \"You sit nearer the pot, child. Nearer. There.\"" },
    { text: "Livvie moves one place nearer the pot and says nothing at all. Across the table Tomi catches her eye, taps his binder, and mouths: *later*." },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "inya", "rana", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "livvie_x_dorm", "livvie_11", "livvie_x_pale_thin"),
    { say: "rana", text: "\"Rana. Three.\" Silence. \"That's all you get.\"" },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "inya", "livvie", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "rana_x_dorm"),
    { say: "maisie", text: "\"Maisie Voltage! Four! It's meant to hum like that, I swear.\"" },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "maisie_x_dorm"),
    {
      say: "freddie",
      text: "\"Winifred Camara. Freddie. Not a bungalow, the tower. They've a dining room up there where a man pours your water. I came down for the noise.\""
    },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "freddie_x_dorm", "freddie_x_came_for_noise"),
    { say: "odalys", text: "\"Then nineteen! Plate for the tower! One true thing!\"" },
    { say: "freddie", text: "\"Five brothers. I have seen everything and I am unembarrassed by all of it.\"" },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "freddie_x_five_brothers"),
    { say: "fiona", text: "\"Fiona Blackwood. Four.\"" },
    { text: "Low, slow, a candle placed on every syllable." },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "fiona_x_dorm", "fiona_1"),
    { when: (s)=>!KNOWS(s, "fiona_4"), say: "fiona", text: "\"Things that are thrown away come back.\"" },
    { when: (s)=>KNOWS(s, "fiona_4"), say: "fiona", text: "\"Things that are thrown away come back.\"" },
    { when: (s)=>KNOWS(s, "fiona_4"), text: "The table hears it for the first time. You have heard it once already today, and it lands no softer." },
    { say: "leona", text: "\"Leona Helical. Four. I got in the same way everyone did. There was a form.\"" },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "leona_x_dorm", "leona_1"),
    { say: "ed", text: "\"ED VENTURE! Five! Lazy V Ranch, high plains! Is any of this dangerous?\"" },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "ed_x_dorm", "ed_5", "ed_habit"),
    { say: "tomi", text: "\"Tomás Reyes. Tomi. Five. Friend price. Everybody's a friend, the price is the price.\"" },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "ed", "sammy", "tobias", "dmitri", "nathan", "baylee"], "tomi_x_dorm", "tomi_habit"),
    {
      say: "sammy",
      text: "\"Sammy Counts. Six.\" Low, slow, ominous. \"Nobody really knows me. That's — I mean, that's deliberate.\" A beat. \"Did that sound deliberate?\""
    },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "tobias", "dmitri", "nathan", "baylee"], "sammy_x_dorm", "sammy_habit"),
    { say: "tobias", text: "\"Tobias Crowe. Six. Saltgate.\" And that, evidently, is all." },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "dmitri", "nathan", "baylee"], "tobias_x_dorm", "tobias_x_saltgate"),
    { say: "dmitri", text: "\"Dmitri Volkov. Six. Morning is a rumor. I have never seen evidence.\"" },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "nathan", "baylee"], "dmitri_x_dorm", "dmitri_x_no_mornings"),
    { say: "nathan", text: "\"NATHAN WHISPER! SEVEN! WAR COUNSELORS! I SNORE!\"" },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "baylee"], "nathan_x_dorm", "nathan_deck", "nathan_x_snores"),
    { say: "baylee", text: "\"Baylee Halvorsen. Seven.\" A long pause. \"…Yup.\"" },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan"], "baylee_x_dorm"),
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["freya"]) s.names["freya"] = "Freya Nordlicht"; if (io && io.popup && !s.flags["met_freya"]) io.popup({ type: 'met', id: "freya", name: "Freya Nordlicht" }); }
    },
    { flag: "met_freya" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["hedda"]) s.names["hedda"] = "Hedda Njord"; if (io && io.popup && !s.flags["met_hedda"]) io.popup({ type: 'met', id: "hedda", name: "Hedda Njord" }); }
    },
    { flag: "met_hedda" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["trixie"]) s.names["trixie"] = "Beatrix Hollis"; if (io && io.popup && !s.flags["met_trixie"]) io.popup({ type: 'met', id: "trixie", name: "Beatrix Hollis" }); }
    },
    { flag: "met_trixie" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["inya"]) s.names["inya"] = "Inya Bell"; if (io && io.popup && !s.flags["met_inya"]) io.popup({ type: 'met', id: "inya", name: "Inya Bell" }); }
    },
    { flag: "met_inya" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["livvie"]) s.names["livvie"] = "Olivia Thana"; if (io && io.popup && !s.flags["met_livvie"]) io.popup({ type: 'met', id: "livvie", name: "Olivia Thana" }); }
    },
    { flag: "met_livvie" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["rana"]) s.names["rana"] = "Rana"; if (io && io.popup && !s.flags["met_rana"]) io.popup({ type: 'met', id: "rana", name: "Rana" }); }
    },
    { flag: "met_rana" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["maisie"]) s.names["maisie"] = "Maisie Voltage"; if (io && io.popup && !s.flags["met_maisie"]) io.popup({ type: 'met', id: "maisie", name: "Maisie Voltage" }); }
    },
    { flag: "met_maisie" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["freddie"]) s.names["freddie"] = "Winifred Camara"; if (io && io.popup && !s.flags["met_freddie"]) io.popup({ type: 'met', id: "freddie", name: "Winifred Camara" }); }
    },
    { flag: "met_freddie" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["fiona"]) s.names["fiona"] = "Fiona Blackwood"; if (io && io.popup && !s.flags["met_fiona"]) io.popup({ type: 'met', id: "fiona", name: "Fiona Blackwood" }); }
    },
    { flag: "met_fiona" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["leona"]) s.names["leona"] = "Leona Helical"; if (io && io.popup && !s.flags["met_leona"]) io.popup({ type: 'met', id: "leona", name: "Leona Helical" }); }
    },
    { flag: "met_leona" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["ed"]) s.names["ed"] = "Ed"; if (io && io.popup && !s.flags["met_ed"]) io.popup({ type: 'met', id: "ed", name: "Ed" }); }
    },
    { flag: "met_ed" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["tomi"]) s.names["tomi"] = "Tomás Reyes"; if (io && io.popup && !s.flags["met_tomi"]) io.popup({ type: 'met', id: "tomi", name: "Tomás Reyes" }); }
    },
    { flag: "met_tomi" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["sammy"]) s.names["sammy"] = "Sammy Counts"; if (io && io.popup && !s.flags["met_sammy"]) io.popup({ type: 'met', id: "sammy", name: "Sammy Counts" }); }
    },
    { flag: "met_sammy" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["tobias"]) s.names["tobias"] = "Tobias Crowe"; if (io && io.popup && !s.flags["met_tobias"]) io.popup({ type: 'met', id: "tobias", name: "Tobias Crowe" }); }
    },
    { flag: "met_tobias" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["dmitri"]) s.names["dmitri"] = "Dmitri Volkov"; if (io && io.popup && !s.flags["met_dmitri"]) io.popup({ type: 'met', id: "dmitri", name: "Dmitri Volkov" }); }
    },
    { flag: "met_dmitri" },
    { run: (s)=>{ s.names = s.names || {}; s.names["livvie"] = "Olivia \"Livvie\" Thana"; } },
    { flag: "fullname_livvie" },
    { run: (s)=>{ s.names = s.names || {}; s.names["tomi"] = "Tomás \"Tomi\" Reyes"; } },
    { flag: "fullname_tomi" },
    { run: (s)=>{ s.names = s.names || {}; s.names["trixie"] = "Beatrix \"Trixie\" Hollis"; } },
    { flag: "fullname_trixie" },
    { run: (s)=>{ s.names = s.names || {}; s.names["freddie"] = "Winifred \"Freddie\" Camara"; } },
    { flag: "fullname_freddie" },
    { flag: "rel_freya_hedda" },
    { flag: "rel_freya_trixie" },
    { flag: "rel_hedda_trixie" },
    { flag: "rel_inya_livvie" },
    { flag: "rel_inya_rana" },
    { flag: "rel_livvie_rana" },
    { flag: "rel_maisie_fiona" },
    { flag: "rel_maisie_leona" },
    { flag: "rel_fiona_leona" },
    { flag: "rel_sammy_tobias" },
    { flag: "rel_sammy_dmitri" },
    {
      run: (s)=>{ s.notes = s.notes || {}; const a = (s.notes["sammy"] = s.notes["sammy"] || []); if (a.indexOf("The Academy lists him as Samuel Counts. He goes by Sammy, and flinches at the full name.") < 0) a.push("The Academy lists him as Samuel Counts. He goes by Sammy, and flinches at the full name."); }
    },
    { flag: "rel_tobias_dmitri" },
    {
      say: "odalys",
      text: "\"And last, as in the list, the Wildcard. Stand up, mijo. Everybody is looking at you anyway.\""
    },
    LEARN("odalys_habit"),
    WITNESS(["freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "rowan_x_wildcard"),
    {
      choice: [
        { text: "\"Rowan Vance. Seven. I'm — happy to be here.\"", goto: "opt_2" },
        { text: "\"Rowan. I fold sheets. Aunt Dee's laundromat.\"", goto: "opt_3" },
        { text: "\"Best_Tarleinn.\"", goto: "opt_4" }
      ]
    },
    { jump: "choiceend_1" },
    { label: "opt_2" },
    { say: "rowan", text: "\"Rowan Vance. Seven. I'm — happy to be here.\"" },
    WITNESS(["odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "rowan_x_bungalow7"),
    { text: "A polite, warm murmur. Nathan, loudly: \"HE'S HAPPY! He said so! Write it down!\"" },
    {
      add: { aff_nathan: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "nathan", n: 1, why: "Introduced himself" }); }
    },
    { jump: "choiceend_1" },
    { label: "opt_3" },
    { say: "rowan", text: "\"Rowan. I fold sheets. Aunt Dee's laundromat.\"" },
    WITNESS(["odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "rowan_x_laundromat_work"),
    { text: "A ripple of laughter, entirely kind. Mama Odalys's spoon bangs the pan once in approval." },
    { say: "odalys", text: "\"A man who folds sheets knows how to look after a household. Good.\"" },
    {
      add: { aff_odalys: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "odalys", n: 2, why: "Honest about home" }); } },
    { flag: "told_row_laundromat" },
    { jump: "choiceend_1" },
    { label: "opt_4" },
    { say: "rowan", text: "\"Best_Tarleinn.\"" },
    WITNESS(["odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "rowan_x_online_handle"),
    { text: "For a moment, nothing. And then a whole row of faces tilts." },
    { say: "tomi", text: "\"Wait. Wait. Hold on.\"" },
    { text: "A pencil appears from behind his ear, as if from nowhere." },
    { say: "tomi", text: "\"The ladder guy. Number five. The Tarleinn guy.\"" },
    { say: "rana", text: "\"…The Storm deck.\"" },
    { text: "Flat. Sharp. Something in her face has shifted very slightly." },
    { say: "rana", text: "\"That was you.\"" },
    WITNESS(["odalys", "freya", "hedda", "trixie", "inya", "livvie", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "rowan_deck"),
    LEARN("rana_x_knew_storm_deck"),
    { say: "nathan", text: "\"WHAT. WHAT. WHAT!\"" },
    { say: "inya", text: "\"Ranked. Five. I've watched your replays.\"" },
    LEARN("inya_x_watched_replays"),
    { text: "A very slight, very suspicious narrowing." },
    { say: "inya", text: "\"You better not be a fraud.\"" },
    {
      add: { aff_tomi: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tomi", n: 2, why: "The ladder guy" }); } },
    {
      add: { aff_rana: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "rana", n: 2, why: "Knew the deck" }); } },
    {
      add: { aff_inya: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 1, why: "Knew the name" }); } },
    { flag: "row_knows_handle" },
    { jump: "choiceend_1" },
    { label: "choiceend_1" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["odalys"]) s.names["odalys"] = "Mama Odalys"; if (io && io.popup && !s.flags["met_odalys"]) io.popup({ type: 'met', id: "odalys", name: "Mama Odalys" }); }
    },
    { flag: "met_odalys" },
    {
      prompt: "Where do you sit?",
      choice: [
        { text: "Between Nathan and Baylee.", goto: "opt_6", hint: "Your roommates" },
        { text: "At the end by the mint-green hair.", goto: "opt_7", hint: "Inya" },
        { text: "At the far end, by the scowl.", goto: "opt_8", hint: "Rana" },
        { text: "At the quiet end.", goto: "opt_9", hint: "Dmitri, Sammy, Tobias" }
      ]
    },
    { jump: "choiceend_5" },
    { label: "opt_6" },
    { text: "You take the gap between your roommates. Nathan has already made it, with an elbow." },
    { say: "nathan", text: "\"ROWAN! Sit, sit! You're on my right! Baylee's on my left! We're a unit!\"" },
    { say: "baylee", text: "\"…Pass the rice.\"" },
    { say: "nathan", text: "\"I'm passing the rice! I'm passing it LOUDLY!\"" },
    {
      add: { aff_nathan: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "nathan", n: 2, why: "Sat with him" }); } },
    {
      add: { aff_baylee: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "baylee", n: 2, why: "Sat with him" }); } },
    { flag: "supper_with_roommates" },
    { jump: "choiceend_5" },
    { label: "opt_7" },
    { show: "inya" },
    {
      text: "A small girl with long mint-green hair in two tails is sitting cross-legged on a bench, an oversized hoodie bunched up under her red jacket. She sees you coming. Her eyes narrow."
    },
    { say: "inya", text: "\"Don't sit here to be nice.\"" },
    LEARN("inya_x_suspects_niceness"),
    { say: "rowan", text: "\"I'm sitting here because there's a seat.\"" },
    { say: "inya", text: "\"…Fine.\" A beat. \"That's better.\"" },
    { show: "livvie" },
    {
      text: "Next to her, a pale girl with a violet-black bob is eating very fast and very neatly, as if each forkful is a transaction. She looks at your plate, looks at hers, and with a very slight movement pushes the last piece of plantain towards you."
    },
    { say: "livvie", text: "\"Quick thing. You can have that. I've had enough.\"" },
    LEARN("livvie_habit", "livvie_7"),
    { text: "She has not had enough. Nobody has ever, in the history of the world, had enough on that face." },
    {
      add: { aff_inya: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "inya", n: 2, why: "Sat with her" }); } },
    {
      add: { aff_livvie: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "livvie", n: 2, why: "Shared a plate" }); } },
    { flag: "supper_with_inya" },
    { jump: "choiceend_5" },
    { label: "opt_8" },
    {
      text: "Rana is at the far end of the long table with her back to the wall and a gap on either side of her that nobody has quite dared fill. She does not look up as you sit down."
    },
    LEARN("rana_x_sits_apart"),
    { say: "rana", text: "\"…Why.\"" },
    { say: "rowan", text: "\"There's a seat.\"" },
    { say: "rana", text: "\"There's a hundred seats.\"" },
    { say: "rowan", text: "\"Nineteen. I counted.\"" },
    TELL("rana", "rowan_x_counts_things"),
    {
      text: "A very long pause. And then, very slightly, something moves in the corner of her mouth. It is not a smile. It is its cousin."
    },
    { say: "rana", text: "\"…Pass the salt.\"" },
    {
      add: { aff_rana: 3 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "rana", n: 3, why: "Sat by her" }); } },
    { flag: "supper_with_rana" },
    { jump: "choiceend_5" },
    { label: "opt_9" },
    {
      text: "The far corner of the bench is occupied by the three boys from bungalow 6. Sammy, in his coat, is sitting very upright. Tobias, in his hoodie, is eating like someone who counts meals. Dmitri is wrapped in a blanket and entirely, perfectly awake."
    },
    LEARN("sammy_1", "tobias_x_counts_meals", "dmitri_1"),
    { say: "dmitri", text: "\"The only man at supper with the sun in his eyes. Hello.\"" },
    { say: "tobias", text: "\"Shove up, Sam.\"" },
    { say: "sammy", text: "\"Counts. It's — fine. Sorry.\"" },
    LEARN("sammy_x_not_sam"),
    { text: "He shuffles, and the coat catches the stew, and nobody says anything about it." },
    {
      add: { aff_dmitri: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "dmitri", n: 2, why: "Sat with him" }); } },
    {
      add: { aff_tobias: 1 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "tobias", n: 1, why: "Sat with him" }); } },
    {
      add: { aff_sammy: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "sammy", n: 2, why: "Sat with him" }); } },
    { flag: "supper_quiet_end" },
    { jump: "choiceend_5" },
    { label: "choiceend_5" },
    { text: "The whole row, bungalow by bungalow, in the steam." },
    {
      text: "At the head of the table, in an upright chair with a high back that is quite clearly hers and nobody else's, Mama Odalys is ladling stew with the grave dispatch of a quartermaster."
    },
    { text: "Down the left side: Freya, very upright, very cool, hair in a pale braid, saying nothing to anyone with great elegance. Next to her Hedda, who is inspecting the stew with a fork and the narrowed eyes of an investigator." },
    LEARN("freya_1", "hedda_2"),
    { text: "Next to her Trixie, who has something alive in a matchbox and is whispering to it. \"Don't tell Mama,\" she tells you. \"It's only a beetle.\"" },
    LEARN("trixie_1"),
    { text: "Further down, the one white collar at the table: Freddie, hair still wet, has taken two helpings and is explaining the anatomy of an octopus to an uninterested bench." },
    LEARN("freddie_x_swimmer", "freddie_x_octopus"),
    { text: "From bungalow 4: Maisie is taking the pepper mill apart. Fiona, in black lace, is saying grace in a very deep voice. Leona, ordinary, pleasant, forgettable, has chosen the seat nearest the door." },
    LEARN("maisie_2", "fiona_1", "fiona_x_says_grace", "leona_x_overlooked", "leona_x_seat_by_door"),
    {
      text: "From bungalow 5: Ed is leaning back on two legs of his chair asking Mama which part of the island is forbidden. Tomi is already trading something under the table, quietly, with a boy you do not recognize. The third place on their bench is empty."
    },
    LEARN("ed_4", "tomi_1"),
    {
      text: "From bungalow 6: Sammy, silent at people. Tobias, eating like someone who counts meals. Dmitri, wide awake when everyone else is fading."
    },
    LEARN("tobias_x_counts_meals", "dmitri_1"),
    { think: "Eighteen of us, and a swimmer from the tower. Nineteen names. I'm going to be here for two hundred days." },
    { say: "odalys", text: "\"House rules!\"" },
    { text: "The spoon hits a pan. The whole table goes silent." },
    {
      say: "odalys",
      text: "\"Nobody eats alone! Nobody skips breakfast! Quiet from ten! And if you are sad, you tell somebody!\""
    },
    LEARN("odalys_x_house_rules"),
    { say: "odalys", text: "\"If you cannot tell somebody, tell me! If you cannot tell me — \"" },
    {
      text: "The whole table, in ragged unison, from the people who have apparently been told this already: \"TELL THE SPOON.\""
    },
    { say: "odalys", text: "\"Good! Eat!\"" },
    { text: "The door bangs open." },
    { when: (s)=>!!s.flags["met_viktor"], show: "viktor" },
    { when: (s)=>!!s.flags["met_viktor"], text: "Viktor Hale, mud to both knees, has arrived late. The hat with the pale-blue feather, the gold jacket worn like something borrowed, the coil of rope, the brass compass in his fist." },
    {
      when: (s)=>!s.flags["met_viktor"],
      text: "A lean, tanned boy in a gold jacket worn like something borrowed, in a wide-brimmed gray-brown hat with a pale-blue feather in the band, mud to both knees, has arrived late. He carries a coil of rope and a brass compass."
    },
    {
      say: "viktor",
      alias: "???",
      text: "\"Sorry. I was — there's a path past the waterfall. I was exploring. It isn't on the map.\" A long pause. \"Mm.\""
    },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "nathan", "baylee"], "viktor_x_off_map_paths", "viktor_habit"),
    { say: "odalys", text: "\"Viktor Hale! SIT. Wash your hands. You smell of mountain.\"" },
    {
      run: (s,io)=>{ s.names = s.names || {}; if (!s.names["viktor"]) s.names["viktor"] = "Viktor Hale"; if (io && io.popup && !s.flags["met_viktor"]) io.popup({ type: 'met', id: "viktor", name: "Viktor Hale" }); }
    },
    { flag: "met_viktor" },
    { text: "The only gap left on the benches is the one nearest the door, beside Leona. He folds himself into it, rope and all." },
    { when: (s)=>!(s.notes && (s.notes.viktor || []).some(n => /own map/.test(n))), say: "viktor", text: "\"Paths come off maps for a reason.\" Low, to nobody. \"The Thornrigg Edge case. Thirty years back. Three walkers on a path somebody had rubbed off the map. Two came down.\"" },
    { when: (s)=>!!(s.notes && (s.notes.viktor || []).some(n => /own map/.test(n))), text: "He says it again, the thing about paths coming off maps, low, to nobody. Then something new." },
    { when: (s)=>!!(s.notes && (s.notes.viktor || []).some(n => /own map/.test(n))), say: "viktor", text: "\"The Thornrigg Edge case. Thirty years back. Three walkers on a path somebody had rubbed off the map. Two came down.\"" },
    WITNESS(["rowan", "leona"], "viktor_12"),
    { say: "leona", text: "\"And the rope came down with neither of them.\" Even, mild, without looking up from her plate. \"Somebody made a novel of it afterwards. It cheated. It gave the rope to a twin.\"" },
    { say: "viktor", text: "\"There was no twin.\"" },
    { say: "leona", text: "\"No. Knox's tenth rule: no twins, unless the reader has been warned. That is why it cheated.\"" },
    WITNESS(["rowan", "viktor"], "leona_13", "leona_like_2", "leona_dislike_8"),
    { text: "Viktor turns his head and looks at her: not at the horizon, not at the door. It lasts about as long as one of his bearings." },
    { say: "viktor", text: "\"Most people only ask about the rope.\"" },
    LEARN("viktor_like_11"),
    { text: "Neither of them says another word to the other all evening. But the salt goes back and forth between them before either has asked for it." },
    REL("leona", "viktor"),
    NOTE("viktor", "Collects real, unsolved murder cases and tells them flat, as warnings."),
    NOTE("viktor", "At the first supper he and Leona found out in two sentences that his murder cases and her detective novels overlap."),
    NOTE("leona", "At the first supper she and Viktor found out in two sentences that her detective novels and his murder cases overlap."),
    { flag: "supper_leona_viktor" },
    {
      text: "Ed asks Mama which part of the island is forbidden, and is told, very kindly and very firmly, that she will not be answering that. He seems delighted. He makes a note."
    },
    { say: "nathan", text: "\"So I snore.\"" },
    { text: "He says it to the entire table, at his own volume." },
    {
      say: "nathan",
      text: "\"I'm telling you all now. So you know. My mom says it's like living next to a chainsaw, but a friendly chainsaw.\""
    },
    WITNESS(["rowan", "odalys", "freya", "hedda", "trixie", "inya", "livvie", "rana", "maisie", "freddie", "fiona", "leona", "ed", "tomi", "sammy", "tobias", "dmitri", "baylee", "viktor"], "nathan_x_snores"),
    { say: "baylee", text: "\"We'll see.\"" },
    { say: "rowan", text: "\"Noted.\"" },
    { say: "nathan", text: "\"HA! 'Noted'! You hear that? He said 'noted'! Very formal! I like him!\"" },
    { text: "A very long, very loud, very good evening follows, in which nothing remotely important happens. Hedda finishes the stew, glares at the empty bowl and says, quietly, \"Fine. FINE. The rice is good.\"" },
    { text: "Freya laughs for the first time since you sat down, a low warm sound, and says \"To the ferry captain's hat.\" Nobody quite knows why. Everyone drinks. Livvie eats three helpings and does not look at anyone. Mama Odalys, noticing, slides a fourth in front of her without comment." },
    LEARN("freya_habit", "livvie_7", "odalys_2"),
    // Ansage für Tag 2 (Bibel-Kalender: ladder_s1_opens, orientation; Agenda Tag 2)
    { text: "When the pot is empty the spoon comes up again, and the table goes quiet without being told." },
    {
      say: "odalys",
      text: "\"Tomorrow! Breakfast from six, here, and nobody skips it. Quarter to eight they put every one of you up on the big board on the Quad. Nine o'clock, Orientation, in the Lecture Hall: the Chancellor, the teachers, the three majors, your ladder, the Charter.\""
    },
    {
      say: "odalys",
      text: "\"Eleven, the campus tours from the fountain, one for each dorm, and you go with the Commons. Lunch at the Mess at half past twelve, and you are done by two. Tomorrow you are all early. Understood?\""
    },
    { text: "A ragged, well-fed chorus: \"Yes, Mama.\"" },
    { flag: "heard_day2_plan" },
    // Gebietsstufen (zoneSteps in _tail.html): bis nach Orientation nur der Campus, danach die Stadt, der Rest nach und nach
    { say: "odalys", text: "\"And until Orientation is done, you stay on campus! The Arena, the Quad, the Workshops, the pool, the Commons, the gate and the Rare Hall, the Spectral Tower. No further. Not the town, not the hills, not the jungle.\"" },
    { say: "odalys", text: "\"After the tours you may go into town. The rest of the island you get a piece at a time, when you can find your way home in the dark.\"" },
    { say: "ed", text: "\"And the forbidden part?\"" },
    { say: "odalys", text: "\"Is still not being answered.\" She points the spoon at him until he puts the notebook away." },
    { flag: "heard_zone_rule" },
    {
      text: "By the time the last plate is dry the stars have come out over the cove and the radio has gone to a slow song that Mama hums, quietly, over the sink."
    },
    { flag: "supper_done" },
    { time: 120 },
    // Danach ist der Abend frei (Gesprächsstufe evening1); die erste Nacht beginnt, wenn Rowan Bungalow 7 betritt, spätestens um 23:00 (45-days.js).
    { text: "Mama Odalys shoos the last of you out of her kitchen with a tea towel. The row is lit, the night is young, and bungalow 7 will keep until you want it." }
  ]
});

scene("first_night", {
  background: "commons_beach",   // erst die Reihe bei Nacht, dann Bungalow 7
  steps: [
    { music: "emotional" },
    {
      text: "The row at night is a string of yellow windows. The surf breathes. The geckos chirp under the eaves. Every paving stone rocks a different note under your feet."
    },
    { goto: "commons_room", travel: 2 },   // erst nach dem Gang über die Reihe: Bild wechselt zu Bungalow 7
    {
      text: "Back in bungalow 7, the ceiling fan ticks on every fourth turn. Three beds. Three trunks. One bare bulb that is, at last, switched off."
    },
    { text: "In the dark, a voice from the bed at the other end of the room says, quite quietly for him:" },
    { say: "nathan", text: "\"Rowan. You awake?\"" },
    { say: "rowan", text: "\"…Yeah.\"" },
    { say: "nathan", text: "\"Can I ask you something?\"" },
    { say: "rowan", text: "\"Sure.\"" },
    { text: "A long, comfortable pause, full of surf." },
    {
      say: "nathan",
      text: (s) => s.vars["placement_r3"] === "nathan"
        ? "\"Were you scared? Today? When the little domes thing happened. I was right across the table from you and I still couldn't tell.\""
        : "\"Were you scared? Today? When the little domes thing happened. I was in the back. I couldn't tell.\""
    },
    { show: "baylee" },
    {
      text: "You look at the ceiling. The fan ticks. From the middle bed, the very large, very gentle shape of Baylee has gone entirely still, which means, you have already learned, that he is listening."
    },
    LEARN("baylee_x_still_listening"),
    {
      choice: [
        { text: "\"They did, honestly. My hands shook the whole time.\"", goto: "opt_2" },
        { text: "\"It was fine, really. I've done harder things.\"", goto: "opt_3" },
        { text: "\"Were you, Nathan? Scared, I mean?\"", goto: "opt_4" }
      ]
    },
    { jump: "choiceend_1" },
    { label: "opt_2" },
    { say: "rowan", text: "\"They did, honestly. My hands shook the whole time.\"" },
    WITNESS(["nathan", "baylee"], "rowan_x_hands_shake"),
    { say: "nathan", text: "\"…Huh.\" A pause. \"I would've said they didn't. I was watching. Honest.\"" },
    { say: "baylee", text: "\"Yup. Didn't see it.\"" },
    { say: "nathan", text: "\"The thing is, I'm scared all the time. Of everything. I just do it louder.\"" },
    WITNESS(["rowan", "baylee"], "nathan_x_always_scared"),
    FEEL("baylee", "nathan", 1, "Nathan admitted in the dark that he is scared all the time"),
    { think: "I did not expect that. I did not expect a lot of things today." },
    {
      add: { aff_nathan: 3 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "nathan", n: 3, why: "Told him the truth" }); }
    },
    {
      add: { aff_baylee: 2 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "baylee", n: 2, why: "Told them both the truth" }); }
    },
    { flag: "told_roommates_nerves" },
    { jump: "choiceend_1" },
    { label: "opt_3" },
    { say: "rowan", text: "\"It was fine, really. I've done harder things.\"" },
    { say: "nathan", text: "\"Cool! Yeah! Cool! I'd have thrown up.\"" },
    { say: "baylee", text: "\"He would.\"" },
    { say: "nathan", text: "\"I WOULD.\"" },
    {
      add: { aff_nathan: 1 }
    },
    {
      run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "nathan", n: 1, why: "Cheerful night talk" }); }
    },
    { jump: "choiceend_1" },
    { label: "opt_4" },
    { say: "rowan", text: "\"Were you, Nathan? Scared, I mean?\"" },
    {
      say: "nathan",
      text: "\"Me? NO.\" A pause. \"…A bit. Nobody here's from anywhere near where I'm from. At home it's me and three brothers and you have to SHOUT to get the potatoes. Here nobody even knows to pass me the potatoes.\""
    },
    WITNESS(["rowan", "baylee"], "nathan_x_far_from_home", "nathan_3"),
    { say: "baylee", text: "\"I've got a lot of cows.\"" },
    WITNESS(["rowan", "nathan"], "baylee_x_cows"),
    { say: "nathan", text: "\"BAYLEE'S GOT COWS!\"" },
    { say: "baylee", text: "\"I've got cows.\"" },
    {
      add: { aff_nathan: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "nathan", n: 2, why: "Asked him back" }); } },
    {
      add: { aff_baylee: 2 }
    },
    { run: (s,io)=>{ if (io && io.popup) io.popup({ type: 'aff', id: "baylee", n: 2, why: "Joined in" }); } },
    { jump: "choiceend_1" },
    { label: "choiceend_1" },
    {
      text: "A very long, very comfortable silence follows. The surf hushes. Somewhere on the boardwalk, a gecko chirps twice, as if checking the room."
    },
    { say: "nathan", text: "\"Quarter to eight tomorrow. The board.\" A rustle, as of a boy counting on his fingers in the dark. \"Then Orientation at nine, the Lecture Hall. If I don't wake up, wake me up. I always wake up.\"" },
    { say: "baylee", text: "\"I'll wake him.\"" },
    { say: "nathan", text: "\"'Night, Wildcard.\"" },
    { say: "baylee", text: "\"Night.\"" },
    { say: "rowan", text: "\"…Night.\"" },
    { text: "Within three minutes, the bed at the other end of the room begins to snore." },
    LEARN("nathan_x_snores"),
    {
      text: "It is a tremendous snore. It is the snore of a chainsaw, a friendly chainsaw, at a very great distance, in a room designed for the purpose. You lie awake and listen to it for a very long time, and discover, somewhere around the fortieth minute, that you are smiling at the ceiling."
    },
    { think: "Day one. I'm still here. I didn't throw up." },
    {
      think: "Tomorrow the school starts for real. Tonight it is just a bed, and a ceiling, and a friendly chainsaw."
    },
    { flag: "day1_complete" },
    { time: 60 }
  ]
});

scene("sleep", {
  steps: [
    { fx: "fadeout", ms: 700 },
    { text: "You sleep. Somewhere on the island a bell rings. Somewhere on the row, a chainsaw, friendly, goes on." },
    { when: (s)=>!(!!s.flags["day1_complete"]), jump: "next_2" },
    { run: (s)=>{ s.day += 1; s.minutes = 420; } },
    { goto: "commons_room", travel: 0 },
    { fx: "fadein", ms: 700 },
    {
      gameOver: "END OF THE CURRENT BUILD. Day 1 is complete; Day 2 (Orientation Day) is not written yet. Your save is kept."
    },
    { jump: "end_1" },
    { label: "next_2" },
    { run: (s)=>{ s.day += 1; s.minutes = 420; } },
    { goto: "commons_room", travel: 0 },
    { fx: "fadein", ms: 700 },
    {
      text: "Morning on Caldera Key. Day 2 has not been written yet. You are free to wander the row, but there is nothing waiting for you."
    },
    { label: "end_1" }
  ]
});

})(defineWorld,defineScene);</script>