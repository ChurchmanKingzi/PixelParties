<script>/* 96-jobs_d.js */
// JOBS AM SCHWARZEN BRETT, Teil 4 (Runde 7, Agent „Jobs B“): einmalige grüne Zettel für Hafen, Fishermen's Row, Werft, Felder und die
// Außenkarten. System: 96-jobs.js (STORY.jobs, Kopfkommentar = API), Muster: 96-jobs_b.js. Ids mit Präfix „d_“.
// Spielgestalter 6.12.2026: „einmal erledigte Stadt-Quests nicht wiederholen … deutlich tieferer Fundus“, „Jobs sollten auch Packs,
// mehrere Karten, Kleidung, Sleeves, Geschenke und alles mögliche andere als Belohnungen liefern“, jede Aufgabe IMMER mit mindestens
// einer passenden Karte, Bezug zu Pixel Parties. Darum: KEIN Zettel hier ist wiederholbar (kein repeat); jeder hängt ab seinem
// Montag (from) bis zur Erledigung. Lohn: SC + Karte (J.PAY → STORY.reward.card) + abwechselnd give (95-rewards.js R.give: Packs,
// Kartenwürfe, Sleeves, Geschenke/Trinkets, Rezepte, Kleidung als Vormerkung).
//
// ZETTEL (Id · Auftraggeber · Ort · ab Tag · Bedingung):
//   Tag 8:   d_crate (Hob, Hafen), d_tally (Ox, Fischmarkt)
//   Tag 15:  d_tamsin (Old Tamsin, Hafenbank), d_twins (Luz und Leo, Hafen), d_nell (Nell, Fishermen's Row)
//   Tag 22:  d_greta (Greta, Hafen), d_scores (Dunstan, Werkstatt), d_hide (Maud und Hedda, Vogelhütte in den Saltings)
//   Tag 29:  d_lot7 (Kerensa, Zollhaus), d_senna (Senna, nur Zettel: drei Morgen hintereinander auf der Mole)
//   Tag 36:  d_referee (Ansel, Windmühle, sonntags; nur nach mill_fixed), d_cows (Hattie, Hof), d_oru (Madame Oru, Night Market)
//   Tag 43:  d_shearing (Morwenna, nur Zettel, mit Baylee; High Meadow), d_jory (Jory, Blue Boatshed)
//   Tag 50:  d_labels (Finnian und Edda, Honey Hollow), d_route (Wilf, Gate Hill → Foothills → River Run → Works Road; nur nach
//            pass_got), d_menu (Marisol, Noodle Bar)
//   Tag 57:  d_ships (Halvard, nur Zettel; Cliff Walk → seine Tür auf den Terraces), d_sketches (Ilse, nur Zettel; Cliff Walk)
//   Tag 64:  d_cup (Imogen, Harbor Cup samstags), d_smoker (Finnian, Bienenstöcke), d_toll (Petra, Zollhäuschen an der Toll Bridge)
//   Tag 71:  d_cabinet (Gus, Coin-Op Cove), d_cellar (Rosalind, Drowned Anchor)
//   Tag 78:  d_water (Maud; nur nach ws_launched: Sleeves per eigenem Boot zum Spit), d_watch (Odhran, Mole)
//   Tag 85:  d_relay (Greer, nur Zettel; Imogen → Signal Ridge; nur nach d_cup), d_samples (Runa, nur Zettel; Black Flow, Fumaroles,
//            Ash Fields → ihre Tür auf Church Hill), d_bow (Hob, Wrack an der Point Road)
//   Tag 92:  d_trail (Cormac, nur Zettel; Foothills), d_river (Linnea, nur Zettel; River Run)
//   Tag 99:  d_w7 (Barnaby, nur Zettel; Petra im Rathaus → Works Road; Kette: erst nach d_route ODER d_toll), d_invitational (Kalloways)
//   Tag 106: d_deckhand (Captain Stroud, Fähranleger), d_league (Josie, The Mulligan)
// Die Bibel-Figuren ohne eigene Sprite-Figur (Senna, Morwenna, Ilse, Halvard, Greer, Runa, Cormac, Linnea, Barnaby) treten nur über
// Zettel, Nachrichten, Stimmen durch Türen und Gegenstände an einer Stelle auf (kein say). Bestehende Figuren werden hier NICHT
// kennengelernt (kein MET); vor dem Kennenlernen zeigen Rede und Text ihre Beschreibung (alias, [[id|…]]).
// ZUSTAND (s.vars): d_senna_n, d_senna_last (Mole-Morgen), d_route_m (Bitmaske der Zustellungen), d_sk_m (Skizzen), d_trail_m,
//   d_smp_m (Proben), d_riv_m (Flusskarten), d_pick (Wahl im laufenden Auftrag). FLAGS: d_cup_won (Plate gewonnen), d_lot7_right,
//   d_cellar_declared, d_twins_fair, d_nell_returned. Rezepte (95-recipes.js): d_hattie_custard, d_edda_glaze, d_morwenna_hotpot.
// Kleidung (nur vorgemerkt, R.give clothes): harbor_cup_cap, ilse_smock, wilf_neckerchief, kalloway_gansey.
// Keine neuen Gegenstände (alle Namen aus sprites-*.js).
(function (world, scene) {
const J = STORY.jobs, W = STORY.world;
const { IN, ON, AND, OR, DOW } = J;
const ALIAS = (id) => (typeof DATA !== "undefined" && DATA.alias && DATA.alias[id]) || undefined;
const N = (text) => ({ text }), SAY = (id, text) => ({ say: id, text, alias: ALIAS(id) }), ME = (text) => ({ say: "rowan", text });
const TH = (t) => ({ think: t });
const F = (k) => (s) => !!(s.flags || {})[k], NF = (k) => (s) => !(s.flags || {})[k];
const V = (s, k) => (s.vars || {})[k] || 0;
const BIT = (k, i) => (s) => !!(V(s, k) & (1 << i));
const SETBIT = (k, i) => ({ run: (s) => { s.vars[k] = V(s, k) | (1 << i); } });
const AFF1 = (id, why) => AFF(id, 1, why);
const DONE = (id) => (s) => J.isDone(s, id);
const MOSA = (s) => DOW(s) <= 5, MOFR = (s) => DOW(s) <= 4;
const MKT_DAYS = [6, 20, 34, 48, 62, 76, 90, 104, 111, 125, 139, 153, 167, 181, 195, 209];   // Night Market (94-town-0.js MARKET)
const MKT = (s) => MKT_DAYS.indexOf(s.day) >= 0;
const add = (spec) => J.add(Object.assign({ color: "green" }, spec));

// ── Rezepte für Rafa (95-recipes.js) ──
const RC = STORY.recipes;
if (RC && RC.add) {
  RC.add("d_hattie_custard", { name: "Tuttle Farm Egg Custard", from: "hattie", where: "Hattie wrote it on the back of a feed bill, after the cows came in.",
    note: "Six eggs from hens that bite, a jug of cream from a cow named after a Hero, and a slow oven.",
    rafa: "\"A feed bill. There's a cow's hoofprint on it.\" He smooths it out like a treasure map. \"Slow oven. She underlined slow three times.\"",
    cards: ["Cute Cheese", "Sacred Cattle", "Grand Feast"] });
  RC.add("d_edda_glaze", { name: "Heather Honey Glaze", from: "edda", where: "Finnian copied it out for you on the back of a jar label.",
    note: "Dark heather honey, cider vinegar and black pepper, brushed on at the very end and never before.",
    rafa: "\"On a jar label. In a beautiful hand.\" He squints. \"Somebody has drawn a bee wearing a crown in the corner. I approve of everything here.\"",
    cards: ["Sparkfly Worker", "Golden Apple", "Grand Feast"] });
  RC.add("d_morwenna_hotpot", { name: "Shepherd's Rest Hotpot", from: "baylee", where: "Morwenna said it out loud at the shearing, and Baylee wrote it down.",
    note: "Mutton, onions, sliced potatoes on top like roof slates, and three hours in the bottom of the range.",
    rafa: "\"Baylee wrote it. In cups again.\" He nods slowly. \"Three hours. A shepherd's dinner. You put it in before you go out, and it's ready when you're frozen.\"",
    cards: ["Grand Feast", "Loyal Shepherd", "Tea"] });
}

// ═══════════════ Tag 8 · Hob: die Kiste im Netz ═══════════════
add({ id: "d_crate", title: "A CRATE IN THE NET", by: "hob", pay: 15, from: 8,
  place: "Penhallow's Tackle & Hardware, the Harbor", hours: "Mon–Sat, 8 AM–6 PM",
  slip: "A CRATE IN THE NET · CAME UP OFF THE BAR THIS MORNING · FULL OF CARDS, WET · WANTED: DRY HANDS AND AN HONEST EYE TO SORT AND VALUE · 15 SC · H. PENHALLOW, TACKLE. Underneath, smaller: TRUE STORY.",
  cards: ["Deepsea Treasure", "Shipwrecked", "Treasure Chest", "Capture Net", "Teal Fishing Rod", "Deepsea Encounter"],
  give: [{ item: "Waterproof Card Sleeves" }, { clothes: "pants_oilskin", name: "Hob's spare oilskin trousers" }],
  site: [{ map: "harbour", tx: 11, ty: 14, lid: "harbor", label: "Sort the crate from Hob's net", when: AND(MOSA, IN("08:00", "18:00")) }],
  scene: "job_d_crate", status: () => "The crate outside Penhallow's Tackle, Monday to Saturday, 8 AM–6 PM." });
scene("job_d_crate", { steps: [
  N("Outside the tackle shop a wooden crate sits on a bed of wet net, dripping. Stenciled on its side, half scraped off: …ILEY CARD CO. · FRAGILE. [[hob|The old man with the glass eye]] is sitting on it."),
  SAY("hob", "\"Came up off the bar at dawn. Forty fathoms. No, fifteen. A crate, anyway, and a crate full of cards, and nobody in the harbor knows a Common from a cod.\""),
  N("Inside: sleeved cards in rotten boxes, loose cards stuck together, and one tin box that kept the sea out. You lay everything on the net in three piles: dry, savable, gone."),
  SAY("hob", "\"There was a ship called the Bonny Kate went down off the bar with a whole card shop's stock aboard. Twenty years ago. Or it fell off a mainland ferry last Tuesday. Either way, it's a good story.\""),
  N("In the tin box, under a layer of wax paper, is one card in a hard case. Its foil still catches the light. Hob's good eye is on you, and so, somehow, is the other one."),
  { choice: [
    { text: "\"This one's worth real money, Hob. Keep it.\"", steps: [ME("\"This one is worth real money. Keep it somewhere dry.\""),
      SAY("hob", "\"Is it now.\" He turns it over in his big hands. \"Then it'll go on the wall behind the counter, and every child who asks gets the story. Bigger every time.\""), AFF1("hob", "told him the truth about the foil")] },
    { text: "\"Probably nothing. Want me to take it off your hands?\"", steps: [ME("\"Probably nothing special. I could take it off your hands.\""),
      SAY("hob", "\"Could you.\" He takes the case gently out of your fingers. \"Nelson says it's something. Nelson is never wrong about shiny things. He's glass.\""), N("He puts it in his breast pocket and pats it. He doesn't seem angry. He seems to have expected it.")] }
  ] },
  N("By the time the gulls lose interest, the savable pile is drying on the shop's window ledge in rows, held down with lead sinkers."),
  { time: 90 },
  SAY("hob", "\"Fifteen. And take your pick of the dry ones. And a packet of these; the shop on Main Street swears they keep out the sea. We'll see.\""),
  ...J.PAY("d_crate")
] });

// ═══════════════ Tag 8 · Ox: Schreiber bei der Fischauktion ═══════════════
add({ id: "d_tally", title: "AUCTION CLERK · ONE MORNING", by: "tomasz", pay: 18, from: 8,
  place: "The Fish Market, the Harbor", hours: "Mon–Sat, 6–11 AM",
  slip: "CLERK WANTED · ONE MORNING · WRITE DOWN WHAT I SAY, NOT WHAT I MEAN · CARDS ACCEPTED AS PAYMENT AT THE ISLAND RATE · 18 SC · T. WIERZBICKI, AUCTIONEER. The slip smells powerfully of mackerel.",
  cards: ["Bill, the Angry Auctioneer", "Smug Coin", "Market Crash", "Play Money", "Strong Ox Headbutt"],
  give: [{ item: "Kippers", n: 2 }],
  site: [{ map: "harbour__0", tx: 7, ty: 5, lid: "fish_market", label: "Clerk for Ox at the fish auction", when: AND(MOSA, IN("06:00", "11:00")) }],
  scene: "job_d_tally", status: () => "The fish market, Monday to Saturday, 6–11 AM." });
scene("job_d_tally", { steps: [
  N("The fish market is all ice, scales and shouting. On a crate at the end of the long table [[tomasz|the auctioneer]] is already selling, at a speed no human ear was built for. He waves a ledger at you without stopping."),
  SAY("tomasz", "\"CLERK! Sit! Write! Lot one, herring, three boxes, going to Marisol for nine, NINE, sold! Wrong! Ten! Write ten!\""),
  N("Half the fishermen pay in coins. The other half pay the island way: a card from their deck, laid face up on the ice, valued on the spot by the whole room shouting at once."),
  SAY("tomasz", "\"A Common is two coins! A shiny Common is three! An Uncommon is a box of herring and an argument! Write it down!\""),
  N("Lot eleven: an old fisherman lays down a card for a box of crabs. It is a Rare. The room goes quiet. Ox looks at it, then at the old man's boots, which have been mended more times than the nets."),
  SAY("tomasz", "\"A Common!\" he roars. \"Two coins! Change, give the man change!\" He looks at you hard. \"Write: COMMON.\""),
  { choice: [
    { text: "Write \"Common\", and give the man his change.", steps: [N("You write COMMON. The old fisherman leaves with his crabs, his change and his Rare, which Ox has slid back across the ice into his hand without anybody seeing."),
      SAY("tomasz", "\"Good clerk! Terrible clerk! Excellent!\" He thumps the table."), AFF1("tomasz", "wrote the kind lie in the ledger")] },
    { text: "Write what the card really is.", steps: [N("You write it down properly: one Rare, valued at a box of crabs. Ox reads it upside down."),
      SAY("tomasz", "\"Honest! Wrong! Fine.\" He takes the pen and adds, in his own hand, 'RETURNED'. Then he gives the card back to the old man, very loudly, as a mistake.")] }
  ] },
  { time: 160 },
  N("By eleven the ice is bare and your wrist aches. The ledger is a mess of numbers, fish and the names of cards."),
  SAY("tomasz", "\"Eighteen! And two kippers from the smoker! And a card from the ice! Wrong! Two kippers AND a card! Go!\""),
  ...J.PAY("d_tally")
] });

// ═══════════════ Tag 15 · Old Tamsin: ein Zug per Flaschenpost ═══════════════
add({ id: "d_tamsin", title: "READER WANTED · SMALL PRINT", by: "tamsin", pay: 12, from: 15,
  place: "The harbor bench", hours: "daily, 7 AM–5 PM",
  slip: "WANTED · YOUNG EYES TO READ SMALL PRINT · ONE AFTERNOON · BRING A PENCIL · 12 SC AND A STORY · OLD TAMSIN, THE BENCH. Written very large, with a drawing of a gull in a hat.",
  cards: ["Glimpse of the Future", "Chasing the Legend", "Brainstorming", "Letter of Misinformations", "Night, the Herald of Chess"],
  give: [{ item: "Message in a Bottle" }, { clothes: "tortoise_glasses", name: "Tamsin's old reading glasses" }],
  site: [{ map: "harbour", tx: 33, ty: 31, lid: "harbor", label: "Read the small print for Old Tamsin", when: IN("07:00", "17:00") }],
  scene: "job_d_tamsin", status: () => "The harbor bench, any day between 7 AM and 5 PM." });
scene("job_d_tamsin", { steps: [
  N("[[tamsin|The old woman on the harbor bench]] has a green glass bottle in her lap, crusted with barnacles. A gull in a very upright posture stands beside her like a butler."),
  SAY("tamsin", "\"Sit. The Admiral won't peck. Today.\" She pulls a curl of paper from the bottle. \"Fifty-one years I've played one game of cards with somebody I've never met. By bottle. One move a year, if the currents are kind.\""),
  SAY("tamsin", "\"My eyes have gone small. The move's written small. Read it to me.\""),
  N("The paper is a hand-drawn table: two hands of ordinary cards in pencil, one face up and one face down, and in fresh ink at the bottom: 'Queen of hearts. Your move, whoever you are. — S.'"),
  SAY("tamsin", "\"The queen! The cheek of it.\" She laughs until the Admiral looks embarrassed. \"Now. What do I answer?\""),
  { choice: [
    { text: "\"Something patient. Make them wait another year.\"", steps: [ME("\"Something patient. Hold back, and make them wait another year to see what you're doing.\""),
      SAY("tamsin", "\"Patient. At eighty-eight.\" She snorts. \"All right. You're right. It's the only advantage I've got left: I've got more years of waiting in me than they think.\""), { set: { d_pick: 1 } }] },
    { text: "\"Something loud. Hit back hard.\"", steps: [ME("\"Hit back. Something loud, so they know you got it.\""),
      SAY("tamsin", "\"Ha! Yes. Let them choke on their tea, wherever they are.\" She jabs the board with a crooked finger. \"There. Write that.\""), { set: { d_pick: 2 } }] },
    { text: "\"Ask them who they are.\"", steps: [ME("\"Ask them who they are. Fifty-one years.\""),
      N("She is quiet for a long time. The Admiral shifts from foot to foot."),
      SAY("tamsin", "\"No.\" Softly. \"If I knew, it would end. Write the move. And underneath, write: 'Still here.'\""), AFF1("tamsin", "asked the question she never would")] }
  ] },
  N("You write it out in your clearest hand. She rolls it, corks the bottle and hands it to you. You walk to the end of the harbor wall and throw it as far as you can into the outgoing tide."),
  { time: 60 },
  SAY("tamsin", "\"Twelve. And one of the empty bottles; I've a shed full. Who knows? Maybe you'll start a game of your own.\""),
  N("There is a card rolled up in the bottle already. She lets you find that out for yourself."),
  ...J.PAY("d_tamsin")
] });

// ═══════════════ Tag 15 · Leo und Luz: ein Schiedsrichter für einen Tausch ═══════════════
add({ id: "d_twins", title: "WANTED: A JUDGE FOR A TRADE", by: "luz", pay: 5, from: 15,
  place: "The harbor steps by the fish market", hours: "weekdays, 3–6:30 PM",
  slip: "WANTED A JUDGE FOR A TRADE · MUST BE FAIR · MUST BE OLD (LEO SAYS) · NOT TOO OLD (LUZ SAYS) · PAY: 5 SC FROM THE PIG · L. & L. RUIZ. Written in crayon, half in green and half in purple.",
  cards: ["Trade", "Cute Bunny", "Cheering Rabbit", "Bubbles, the Bouncy Bunny", "Mean Cute Cat"],
  give: [{ item: "Glass Marble" }],
  site: [{ map: "harbour", tx: 9, ty: 27, lid: "harbor", label: "Judge the twins' trade", when: AND(MOFR, IN("15:00", "18:30")) }],
  scene: "job_d_twins", status: () => "The harbor steps by the fish market, weekdays after school (3–6:30 PM)." });
scene("job_d_twins", { steps: [
  N("On the harbor steps two identical children are sitting back to back, each guarding a single card against their chest like a secret. [[leo|The boy]] sees you first."),
  SAY("leo", "\"The judge! Okay, so I want her bunny, the shiny one, and she wants my—\""),
  SAY("luz", "\"—my BUNNY is a FOIL, and he's offering a monster with a BITE on it.\""),
  SAY("leo", "\"It's a scary bite. It makes it scarier.\""),
  N("The foil is a Cute Bunny, very bright. The monster is a perfectly good Creature with a small, unmistakable tooth mark in one corner."),
  { choice: [
    { text: "\"A foil for a bitten card isn't fair. Leo adds something.\"", steps: [ME("\"A foil for a bitten card isn't even. Leo, you add something.\""),
      SAY("leo", "\"…I've got a marble.\""), SAY("luz", "\"The swirly one?\""), SAY("leo", "\"The swirly one.\""),
      N("They shake on it, solemnly, as if a kingdom changed hands."), { flag: "d_twins_fair" }, AFF1("luz", "made the trade fair")] },
    { text: "\"Don't trade at all. Play for it.\"", steps: [ME("\"Don't trade. Play one game, best of one, and the winner keeps both.\""),
      SAY("luz", "\"Both?\" Her eyes go enormous."), SAY("leo", "\"BOTH.\""),
      N("They play on the step, loudly. Luz wins, then gives Leo his monster back anyway, because, she says, it needs her bunny to look less scary next to."), AFF1("leo", "turned it into a game")] },
    { text: "\"Swap for a week. Then swap back.\"", steps: [ME("\"Swap for one week. Then swap back, and see if you still want it.\""),
      SAY("leo", "\"Like a library!\""), SAY("luz", "\"A card library.\" She looks at you as if you've invented fire."), AFF1("luz", "invented the card library")] }
  ] },
  { time: 30 },
  SAY("luz", "\"Your pay.\" Five coins, warm from a pocket, counted twice."),
  SAY("leo", "\"And a card from the doubles box. And a marble. Not the swirly one.\""),
  ...J.PAY("d_twins")
] });

// ═══════════════ Tag 15 · Nell: Übungspartner gesucht ═══════════════
add({ id: "d_nell", title: "SPARRING PARTNER · NO SNITCHES", by: "nell", pay: 6, from: 15,
  place: "Behind the net loft, Fishermen's Row", hours: "Mon–Sat, 4–7 PM",
  slip: "SPARRING PARTNER WANTED TO BEAT LEO RUIZ · MUST NOT SNITCH · MUST NOT ASK WHERE CARDS ARE FROM · 6 SC · N. The N is very large and has a skull drawn inside it.",
  cards: ["Sparrow, the Buffoon of the Treasure Cave", "Treasure Theft", "Mine! Mine! Mine!", "Golden Vermin", "Cute Cat"],
  give: [{ item: "Brass Button" }],
  site: [{ map: "fishers_row", tx: 35, ty: 22, lid: "w_net_green", label: "Meet Nell behind the net loft", when: AND(MOSA, IN("16:00", "19:00")) }],
  scene: "job_d_nell", status: () => "Behind the net loft on Fishermen's Row, Monday to Saturday, 4–7 PM." });
scene("job_d_nell", { steps: [
  N("Behind the net loft, between two stacks of lobster pots, [[nell|a girl with a gap-toothed grin]] has set up a table made from a fish box. Her deck is a magpie's nest of cards."),
  SAY("nell", "\"You came! Okay. Leo's got a monster deck and he's loud, so you be loud and monstrous. Go.\""),
  { duel: "d_nell", opponent: "nell", opponentName: "Nell Fairweather", mustWin: false,
    onWin: [SAY("nell", "\"Ugh! Again! No. Okay. I see it. You waited for my big one and then you ate it.\" She scribbles on her hand. \"I'm doing that to Leo.\"")],
    onLose: [SAY("nell", "\"HA! I'm going to destroy him!\" She does a small dance on a lobster pot.")] },
  N("Packing up, a card slips out of her deck onto the cobbles. On its back, in neat old-fashioned ink: PROPERTY OF G. PALLINO, BETA TEST, DO NOT REMOVE FROM COIN-OP COVE."),
  SAY("nell", "\"I found that.\" Instantly. \"On the floor. Of a place.\""),
  { choice: [
    { text: "\"Take it back to Gus. I'll come with you.\"", steps: [ME("\"Take it back to Gus. I'll come with you, so it's not weird.\""),
      SAY("nell", "\"…He'll be nice about it. He's always nice about it. That's the worst bit.\" A long, tragic sigh. \"Fine. Tomorrow. Don't snitch first.\""),
      { flag: "d_nell_returned" }, AFF1("nell", "didn't snitch, but didn't let it go either")] },
    { text: "Say nothing. You promised not to ask.", steps: [N("You say nothing. You did promise. Nell watches you not saying anything for a while, then tucks the card into a different pocket from the others, the one with a button on it."),
      SAY("nell", "\"…I might give it back. Not because you said.\"")] }
  ] },
  { time: 75 },
  SAY("nell", "\"Six coins.\" She produces them from three separate pockets. \"And a card. And a button. It's brass. Don't ask where from.\""),
  ...J.PAY("d_nell")
] });

// ═══════════════ Tag 22 · Greta: Karten im richtigen Licht ═══════════════
add({ id: "d_greta", title: "CARDS IN GOOD LIGHT", by: "greta", pay: 15, from: 22,
  place: "Holm Photographic, the Harbor", hours: "Mon–Sat, 9 AM–5 PM",
  slip: "WANTED · STEADY HANDS · TO HOLD PLAYING CARDS FOR A CALENDAR, 'TWELVE CARDS OF THE ISLAND' · NO FLASH · NO PHONES · 15 SC · M. HOLM. Typed on a card with a crisp black border, like a print.",
  cards: ["Cute Camera", "Tuscan Artist", "Alluring Light", "Lesson in the Arts", "Shooting Star"],
  give: [{ item: "Black-and-White Film" }, { item: "Printed Photograph" }],
  site: [{ map: "harbour", tx: 60, ty: 14, lid: "harbor", label: "Hold the cards for Greta's calendar", when: AND(MOSA, IN("09:00", "17:00")) }],
  scene: "job_d_greta", status: () => "Holm Photographic on the harbor, Monday to Saturday, 9 AM–5 PM." });
scene("job_d_greta", { steps: [
  N("[[greta|The silver-haired photographer]] has a plate camera on a wooden tripod outside her shop and twelve cards in a cigar box, each borrowed from somebody on the island and labeled with the lender's name."),
  SAY("greta", "\"A calendar for the Academy. Twelve cards, twelve months, twelve people who lent me their best. Hold them against the harbor wall. Do not move. Breathing is permitted, in moderation.\""),
  N("Hob's Teal Fishing Rod for March. The Kalloways' Spider Silk Bridge for October. A Cute Camera, lent by somebody called Pippa, which Greta holds a little longer than the others."),
  N("For the last card, December, the light is going. Greta looks at the sky, at the wall, and at you."),
  { choice: [
    { text: "\"Shoot it in the shadow. Let it be dark.\"", steps: [ME("\"Shoot it in the shadow of the wall. December is dark.\""),
      SAY("greta", "\"Hm.\" Then, suddenly warm: \"Yes. Yes! A card half in the dark. That is a picture.\""), AFF1("greta", "saw the picture in the shadow")] },
    { text: "\"Wait for the last of the sun.\"", steps: [ME("\"Wait for the last bit of sun on the water behind it.\""),
      SAY("greta", "\"Sentimental.\" She waits anyway. When it comes, the sun hits the foil and the whole card goes gold. She takes it and says nothing, which is better.")] },
    { text: "\"Use the fog coming in.\"", steps: [ME("\"The fog's coming in. Use it.\""),
      SAY("greta", "\"Fog is gray, and gray is every color at once.\" She nods, satisfied. \"Bergen weather. Good.\"")] }
  ] },
  { time: 120 },
  SAY("greta", "\"Fifteen. A roll of film, so you learn to wait between pictures. A print from my drawer. And a card from the cigar box; that one's mine to give.\""),
  ...J.PAY("d_greta")
] });

// ═══════════════ Tag 22 · Dunstan: alte Spielberichte ═══════════════
add({ id: "d_scores", title: "OLD SCORESHEETS · DRY HANDS", by: "dunstan", pay: 15, from: 22,
  place: "The Shipwright's Shop, the Shipyard", hours: "Mon–Sat, 4–7 PM",
  slip: "WANTED · DRY HANDS AND A NEAT PEN · TO COPY OUT OLD SCORESHEETS BEFORE THE DAMP HAS THEM · 15 SC · D. KEEL, SHIPWRIGHT. In the margin, a pencil sketch of a plank, measured to the sixteenth of an inch.",
  cards: ["Field Standard", "Wanted Poster", "Steam Dwarf Engineer", "Trial of Knowledge", "Excavator Bucket"],
  give: [{ item: "Carpenter's Pencil" }, { pack: "signature" }],
  site: [{ map: "shipyard__5", tx: 11, ty: 8, lid: "w_slip", label: "Copy out Dunstan's old scoresheets", when: AND(MOSA, IN("16:00", "19:00")) }],
  scene: "job_d_scores", status: () => "The Shipwright's Shop, Monday to Saturday, 4–7 PM." });
scene("job_d_scores", { steps: [
  N("The workshop smells of shavings and linseed. [[dunstan|The shipwright]] puts a biscuit tin on the bench, opens it and steps back, as if it might have teeth."),
  SAY("dunstan", "\"Harbor Cup. Every round, twelve years back. The damp's got into the tin. Copy them clean. Don't read 'em out loud.\""),
  N("The sheets are in four hands: Ox's huge capitals, Hob's flourishes, Ezekiel's spidery copperplate, and the neat square figures of Dunstan himself, ruled with a carpenter's pencil."),
  N("The last sheet, the final, is in Dunstan's hand. It stops halfway down. Two names at the top: D. KEEL and C. KALLOWAY. Turn by turn, to the ninth. Then nothing. No result."),
  { choice: [
    { text: "\"The final's not finished. Who won?\"", steps: [ME("\"The final stops at turn nine. Who won?\""),
      N("Dunstan puts down his plane. For a while he measures the window frame with his eyes, then the door."),
      SAY("dunstan", "\"Nine turns. She had me on the ninth. I knew it, she knew it. I stopped writing.\" A long breath. \"Never finished the sheet. Never finished the boat. Funny, that.\""), AFF1("dunstan", "asked about the unfinished final")] },
    { text: "Copy it exactly as it is, unfinished.", steps: [N("You copy it exactly: nine turns, two names, and an empty space where the result should be. Dunstan looks at your copy for a long time."),
      SAY("dunstan", "\"Neat.\" He puts it on top of the pile, square, and goes back to the plane.")] }
  ] },
  { time: 120 },
  SAY("dunstan", "\"Fifteen. A good pencil; you'll not find a better one. And a sealed pack I won off Hob in the year of the gale. Never opened it. Couldn't bear the man gloating if it was good.\""),
  N("The shop drawer sticks. When it gives, he takes out a card, blows the sawdust off it and lays it on top."),
  ...J.PAY("d_scores")
] });

// ═══════════════ Tag 22 · Maud und Hedda: Zählung in der Vogelhütte ═══════════════
add({ id: "d_hide", title: "THE COUNT AT THE HIDE", by: "maud", pay: 12, from: 22,
  place: "The Bird Hide, the Saltings", hours: "afternoons, 2–6 PM",
  slip: "VOLUNTEER WANTED FOR THE AUTUMN COUNT · THE HIDE, THE SALTINGS · ONE AFTERNOON · QUIET VOICE ESSENTIAL · 12 SC · M. PENGELLY. Underneath, in a much larger, much angrier hand: AND ACCURATE!!! — H.N.",
  cards: ["Bird", "Cute Bird", "Crying Seagulls", "Robird", "Golden Wings", "Scavenging Crane"],
  give: [{ item: "Seabird Field Guide" }, { clothes: "birdwatcher_hat", name: "Maud's spare birdwatching hat" }],
  site: [{ map: "saltings__0", tx: 10, ty: 7, lid: "w_bird_hide", label: "Help with the count at the hide", when: IN("14:00", "18:00") }],
  scene: "job_d_hide", status: () => "The Bird Hide in the Saltings, any afternoon, 2–6 PM." });
scene("job_d_hide", { steps: [
  N("Inside the hide two women sit at the long window: [[maud|a weathered woman with binoculars]], whispering, and [[hedda|a student with a megaphone in her lap]], visibly trying not to use it."),
  SAY("maud", "\"Sit between us,\" Maud whispers. \"You're the referee.\""),
  SAY("hedda", "\"There is nothing to referee. I have a system.\" Hedda opens a tally book. Next to the bird names, where she wasn't sure, she has written card names: ROBIRD (?), MAN-EATER BIRDS (gulls, probably), GOLDEN WINGS (!!!)."),
  N("For two hours you count. Redshank, curlew, a heron like a folded umbrella. Hedda counts out loud in a whisper that carries to the mainland; Maud counts with her lips moving and never once looks away from the glass."),
  N("At the end, the gulls on the sandbar: Hedda has 212. Maud has 209. Both look at you."),
  { choice: [
    { text: "\"I made it 209.\"", steps: [ME("\"I made it 209.\""), SAY("maud", "\"Thirty-four years,\" she whispers, not unkindly, \"and the gulls still try to cheat.\""), SAY("hedda", "\"Fine. FINE. I'll recount tomorrow. At dawn. With a clicker.\""), AFF1("maud", "counted carefully")] },
    { text: "\"I made it 212.\"", steps: [ME("\"I made it 212.\""), SAY("hedda", "\"THANK you.\" Then, catching Maud's eye, at a whisper: \"Thank you.\""), AFF1("hedda", "backed her count")] },
    { text: "\"I made it 210. Let's write down all three.\"", steps: [ME("\"I made it 210. Write down all three, and the average.\""),
      SAY("maud", "\"Three counters, three numbers. That's science.\""), SAY("hedda", "\"That's DEMOCRACY.\" She seems delighted with both."), AFF1("hedda", "made it a vote"), AFF1("maud", "kept the peace")] }
  ] },
  { time: 120 },
  SAY("maud", "\"Twelve, from the count fund. And a field guide. It's got the gulls in it. They're in it to be argued with.\""),
  N("It has a card in it for a bookmark, at the gulls."),
  ...J.PAY("d_hide")
] });

// ═══════════════ Tag 29 · Kerensa: Los sieben ═══════════════
const LOT_OWNERS = [["gus", "Gus at Coin-Op Cove: the first-edition cards fit his retro deck."], ["dex", "Dex at the Sleeve & Binder: it's a shop order."], ["mika", "Mika: the dog cards."]];
add({ id: "d_lot7", title: "UNCLAIMED · LOT SEVEN", by: "kerensa", pay: 15, from: 29,
  place: "The Customs House, the Shipyard", hours: "Mon–Sat, 9 AM–5 PM",
  slip: "UNCLAIMED PARCEL · LOT SEVEN · CONTENTS: CARDS · ADDRESS ILLEGIBLE · WANTED: A PERSON WHO KNOWS WHO PLAYS WHAT ON THIS ISLAND · 15 SC · K. VOSS, H.M. CUSTOMS. The slip is weighed and the weight written in the corner: 4 g.",
  cards: ["Treasure Chest", "Mystery Box", "Smuggler's Pier", "Dirty Smuggler", "Black Marketeer"],
  give: [{ pack: "random" }],
  site: [{ map: "shipyard__6", tx: 11, ty: 7, lid: "w_customs", label: "Look at Lot Seven with the customs officer", when: AND(MOSA, IN("09:00", "17:00")) }],
  scene: "job_d_lot7", status: () => "The Customs House at the shipyard, Monday to Saturday, 9 AM–5 PM." });
scene("job_d_lot7", { steps: [
  N("Behind a brass scale [[kerensa|the customs officer]] has laid out the contents of one parcel on a sheet of brown paper, each item with a little weighed tag."),
  SAY("kerensa", "\"Lot Seven. Eighty-eight days unclaimed. In two more, it goes under my hammer. I would rather it went home. The rain took the address; the sender's mark is a lighthouse. Tell me whose it is.\""),
  N("Inside: forty cards of the very first print run, in hard cases; a hand-written note, 'For the machine that eats them'; and three spare fuses, the kind for an old arcade cabinet."),
  { prompt: "Whose is Lot Seven?", choice: LOT_OWNERS.map(([id, t], i) => ({ text: t, steps: i === 0
    ? [SAY("kerensa", "\"First editions, fuses and a machine that eats cards.\" She writes 'Who it was really for: G. Pallino' in her ledger. \"Yes. I'll send it up to the Cove today.\""), { flag: "d_lot7_right" }, AFF1("kerensa", "found the owner of Lot Seven")]
    : [SAY("kerensa", "\"A reasonable guess.\" She taps the fuses with a pencil. \"But nobody sells fuses with cards, and nobody's dog eats them. A machine. Who keeps machines?\""),
      ME("\"…Gus. Coin-Op Cove.\""), SAY("kerensa", "\"Gus.\" She writes it in the ledger. \"Procedure works, given time.\"")] })) },
  { time: 60 },
  SAY("kerensa", "\"Fifteen. A card from the lot before this one, which nobody claimed and nobody will. And one sealed pack, damaged in transit, written off. Weight, twenty-two grams. Declared: gift.\""),
  ...J.PAY("d_lot7")
] });

// ═══════════════ Tag 29 · Senna (nur Zettel): die Stoppuhr, drei Morgen hintereinander ═══════════════
add({ id: "d_senna", title: "STOPWATCH HOLDER · THREE MORNINGS RUNNING", pay: 20, from: 29,
  place: "The end of the breakwater, by the Commons", hours: "7–8 AM, three mornings in a row",
  slip: "STOPWATCH HOLDER WANTED · THE BREAKWATER, 7 A.M. SHARP · THREE MORNINGS RUNNING, NO GAPS · YOU HOLD THE WATCH, I SWIM TO THE RED BUOY AND BACK · NO EXCUSES ACCEPTED · 20 SC · S. MARCHETTI. A stopwatch is drawn in the corner, very accurately.",
  cards: ["Tempeste Moana, the Rain Singer", "Water Golem", "Deepsea Siren", "Greatmaw Siren", "Divine Gift of Rain"],
  give: [{ item: "Stopwatch" }, { sleeve: "into-the-deep" }, { clothes: "pants_swim_club", name: "The breakwater swim club's warm-up trousers" }],
  site: [{ map: "breakwater", tx: 42, ty: 29, lid: "w_breakwater_end", label: "Hold the swimmer's stopwatch", when: AND((s) => V(s, "d_senna_last") !== s.day, IN("07:00", "08:00")) }],
  scene: "job_d_senna", status: (s) => "The end of the breakwater at 7 AM, three mornings in a row. Mornings so far: " + V(s, "d_senna_n") + " of 3." });
scene("job_d_senna", { steps: [
  { when: (s) => V(s, "d_senna_n") > 0 && V(s, "d_senna_last") !== s.day - 1, text: "Yesterday's morning went by without you. On the bollard, under a stone: a note in hard capitals. 'NO GAPS MEANS NO GAPS. AGAIN FROM ONE. — S.'" },
  { run: (s) => { const n = V(s, "d_senna_n"), last = V(s, "d_senna_last"); s.vars.d_senna_n = (n > 0 && last === s.day - 1) ? n + 1 : 1; s.vars.d_senna_last = s.day; } },
  { when: (s) => V(s, "d_senna_n") === 1, text: "At the last bollard a towel robe lies folded on a canvas bag, and on top of it a brass stopwatch and a card. 'START WHEN I'M IN. STOP WHEN I TOUCH THE STONE. WRITE IT ON THE CARD. — S.M.'" },
  { when: (s) => V(s, "d_senna_n") === 1 && NF("met_senna")(s), text: "A lean swimmer in goggles is already on the steps. She raises one arm without looking at you, drops into the gray water and is gone toward the red buoy." },
  // O-213: Rowan kennt Senna aus Freddies Quest („Every Creature in the Sea“: „You can hold the watch.“)
  { when: (s) => V(s, "d_senna_n") === 1 && F("met_senna")(s), text: "Senna Marchetti is already on the steps in her goggles. \"Academy. You. Good,\" she says, without looking round. \"I said you could hold the watch.\" Then she drops into the gray water and is gone toward the red buoy." },
  { when: (s) => V(s, "d_senna_n") === 2, text: "Same robe, same bag, same stopwatch. The swimmer gives you a short nod this time. That nod, you suspect, is a great deal from her." },
  { when: (s) => V(s, "d_senna_n") === 3, text: "Third morning. The sea is rougher. She looks at the buoy, then at the watch in your hand, then dives." },
  N("You watch the cap bob out to the buoy, round it, and back. When her hand slaps the stone, you stop the watch."),
  { prompt: "On the card, under yesterday's time:", choice: [
    { text: "Write the time exactly, to the tenth.", steps: [N("You write it to the tenth of a second. From the steps, out of breath, she reads it upside down and gives one sharp nod.")] },
    { text: "Round it down a little. She looks tired.", steps: [N("You round it down. She reads it, takes the pencil out of your hand and corrects it, without a word. Her number. Not a kinder one.")] }
  ] },
  { time: 50 },
  { when: (s) => V(s, "d_senna_n") < 3, text: "She shoulders the bag and is off up the breakwater at a jog. Over her shoulder, the card: 'TOMORROW. 7.'" },
  { when: (s) => V(s, "d_senna_n") >= 3, jump: "pay" },
  { jump: "end" },
  { label: "pay" },
  N("On the third card, under three times that each beat the one before, she has written: 'GOOD. THREE OF THREE.' And under that, smaller, as if it slipped out: 'Further, next year.'"),
  N("In the bag, waiting for you: twenty coins in a twist of paper, a spare stopwatch with a cracked glass, a card sleeve with something deep and blue on it, and one card."),
  ...J.PAY("d_senna"),
  { label: "end" }
] });

// ═══════════════ Tag 36 · Ansel: Schiedsrichter an der Mühle (nach mill_fixed) ═══════════════
add({ id: "d_referee", title: "REFEREE WANTED · SUNDAYS AT THE MILL", by: "ansel", pay: 15, from: 36, up: F("mill_fixed"),
  place: "The Windmill, Mulligan Fields", hours: "Sundays, 10 AM–4 PM",
  slip: "REFEREE WANTED · THE CHILDREN PLAY AT THE MILL DOOR ON SUNDAYS FOR A BAG OF FLOUR · I WILL NOT RULE · NEVER AGAIN · 15 SC · A. PRUITT. The words NEVER AGAIN have been written, crossed out, and written again.",
  cards: ["Tengu Windstorm", "Whirlwind Strike", "Future Tech Weathercock", "Guard Duty", "Field Standard"],
  give: [{ item: "Bag of Flour" }, { item: "Fig Rolls" }, { clothes: "whistle_lanyard", name: "The referee's whistle from the mill" }],
  site: [{ map: "fields", tx: 52, ty: 22, lid: "w_windmill", label: "Referee the children's game at the mill", when: AND(ON(6), IN("10:00", "16:00")) }],
  scene: "job_d_referee", status: () => "The windmill in Mulligan Fields, Sunday, 10 AM–4 PM." });
scene("job_d_referee", { steps: [
  N("On an upturned flour barrel by the mill door, two children are playing for a bag of flour that sits between them like a trophy. [[ansel|The miller]] stands in the doorway with his arms folded, looking anywhere else."),
  SAY("ansel", "\"They play. You rule. I grind.\" He doesn't move. He isn't grinding."),
  // Nach Noors Quest „The Ruling“ ist der alte Fall geklärt; der Zettel stammt noch von vorher
  { when: (s) => !!(STORY.quest && STORY.quest.done(s, "noor")), text: "The slip is still pinned to the door frame. He has crossed out NEVER AGAIN one last time, in ink, and written NOT YET next to it." },
  N("It goes well for twenty minutes. Then, on the same breath, both children shout the name of a Spell, and both slap a card down."),
  SAY("leo", "\"I SAID IT FIRST!\""), SAY("luz", "\"You said it SECOND, but LOUDER!\""),
  N("Behind you, very quietly, the miller makes a sound like a man who has stood between two players at a table before, twelve years ago, with half the town watching."),
  { choice: [
    { text: "\"Nobody saw it clearly. Play the turn again.\"", steps: [ME("\"Nobody saw it clearly, so nobody wins it. Take the cards back and play the turn again.\""),
      N("Both children groan, then do it. The second time, it isn't close."),
      SAY("ansel", "\"Play it again.\" He says it to himself, like a man tasting something. \"You can do that? You can just… play it again?\""), AFF1("ansel", "found a ruling nobody lost")] },
    { text: "\"Leo said it first.\"", steps: [ME("\"Leo said it first.\""), SAY("luz", "\"That's NOT—\" She stops, and looks at the miller. \"Fine. Rematch next Sunday.\""), SAY("ansel", "\"There. You see? It's never over. Never.\" He looks almost cheerful about it.")] },
    { text: "\"Luz did.\"", steps: [ME("\"Luz did.\""), SAY("leo", "\"I'm telling Mom.\""), SAY("ansel", "\"Tell her the referee's word is final. It is.\" Quietly, to you: \"It is. Even when it's wrong. Especially then.\"")] }
  ] },
  { time: 120 },
  SAY("ansel", "\"Fifteen. Flour, ground today. Wind was good.\" He looks at the kitchen clock and adds a packet of fig rolls."),
  N("Then he holds out the children's tin with the lid off. \"Not the bitten one,\" he says, and waits while you pick."),
  ...J.PAY("d_referee")
] });

// ═══════════════ Tag 36 · Hattie: die Kühe hören auf Heldennamen ═══════════════
const COWS = [
  ["The first is a sleek brown cow with a white crown-shaped mark on her forehead and a superior expression.", ["Fiona, the Princess of Blackport", "Maya, the Nature Fairy", "Güldefaber, the King of Dwarfs"], 0],
  ["The second is a soft, round, dreamy cow standing in the clover, chewing a daisy as if it were a thought.", ["Cute Princess Mary", "Maya, the Nature Fairy", "Arthor, the King of Blackport"], 1],
  ["The third is small, fluffy and pink-nosed, with ribbons in her bell collar that somebody's grandchild tied there.", ["Boris, the Guardian of Blackport", "Fiona, the Princess of Blackport", "Cute Princess Mary"], 2],
];
add({ id: "d_cows", title: "COWS WON'T COME IN", by: "hattie", pay: 15, from: 36,
  place: "The Tuttle farm, Mulligan Fields", hours: "Mon–Sat, 6–10 AM",
  slip: "COWS WON'T COME IN · THEY ONLY ANSWER TO THEIR FULL NAMES · THE FULL NAMES ARE ON THE CARDS · I'VE A COLD AND NO VOICE · 15 SC · TUTTLE. A crow has been drawn in the corner, laughing.",
  cards: ["Sacred Cattle", "Strong Ox Headbutt", "Cute Cheese", "Hammer Horse", "Güldefaber, the King of Dwarfs"],
  give: [{ item: "Farm Cream" }, { recipe: "d_hattie_custard" }, { clothes: "pants_farm", name: "Hattie's old work trousers, mud included" }],
  site: [{ map: "fields", tx: 24, ty: 21, lid: "w_windmill", label: "Bring Hattie's cows in", when: AND(MOSA, IN("06:00", "10:00")) }],
  scene: "job_d_cows", status: () => "The Tuttle farm in Mulligan Fields, Monday to Saturday, 6–10 AM." });
scene("job_d_cows", { steps: [
  N("[[hattie|The farmer in the straw hat]] is wrapped in three scarves and pointing at the far pasture. She opens her mouth, and a sound like a gate hinge comes out."),
  N("She hands you a shoebox instead: four old Hero cards, soft with handling. On the lid, in pencil: 'THEY KNOW THEIR NAMES. THE WHOLE NAME. NO SHORTCUTS.'"),
  { set: { d_pick: 0 } },
  ...COWS.flatMap(([look, names, ok], k) => [N(look), { prompt: "You call:", choice: names.map((nm, i) => ({ text: "\"" + nm + "!\"", steps: i === ok
    ? [N("The cow lifts her head at the full name, considers you, and ambles toward the gate with great dignity."), { add: { d_pick: 1 } }]
    : [N("The cow looks at you with deep contempt and goes back to grazing. Hattie croaks something from the gate that might be a laugh. You try the next card in the box, and that works.")] })) }]),
  N("Last, by the water trough, stands the bull: enormous, bearded, and wearing the look of a creature who has never been told no."),
  { choice: [
    { text: "\"Güldefaber, the King of Dwarfs!\"", steps: [N("At his full title the bull lowers his great head, and walks into the yard in front of you like a king entering his hall."), { add: { d_pick: 1 } }] },
    { text: "\"Here, boy!\"", steps: [N("The bull doesn't move. Hattie, wheezing with laughter, holds up the last card in the box and points at the name. You read it out properly. He comes.")] }
  ] },
  { when: (s) => V(s, "d_pick") >= 4, say: "hattie", text: "\"Four for four!\" A whisper, but a triumphant one. \"Nobody does that. Not even my grandson, and he named them.\"" },
  { when: (s) => V(s, "d_pick") >= 4, ...AFF1("hattie", "brought every cow in by her full name") },
  { when: (s) => V(s, "d_pick") < 4, say: "hattie", text: "\"They came. They always come in the end.\" A croak. \"Like grandchildren.\"" },
  { time: 90 },
  SAY("hattie", "\"Fifteen. A jug of cream. A card off the kitchen dresser. And my egg custard, wrote out; take it to that cook boy at the Commons. Slow oven.\""),
  ...J.PAY("d_cows")
] });

// ═══════════════ Tag 36 · Madame Oru: Geber am Night Market ═══════════════
add({ id: "d_oru", title: "A DEALER FOR THE READINGS", by: "oru", pay: 12, from: 36,
  place: "Madame Oru's stall, the Night Market on the Harbor", hours: "Night Market evenings (every other Saturday), 6–11 PM",
  slip: "A DEALER IS NEEDED FOR ONE NIGHT MARKET · MY HAND IS SPRAINED, NOT MY EYES · YOU DEAL, I READ · DO NOT LOOK AT THE CARDS FIRST · 12 SC · O. The slip is square, glazed, and made of thin clay.",
  cards: ["Glimpse of the Future", "Koperniko, the Stargazer", "Shooting Star", "Divine Gift of Time", "Lunatic Cycle - Full Moon"],
  give: [{ item: "Hag Stone" }],
  site: [{ map: "harbour", tx: 26, ty: 17, lid: "night_market", label: "Deal the readings for Madame Oru", when: AND(MKT, IN("18:00", "23:00")) }],
  scene: "job_d_oru", status: () => "The Night Market on the harbor (every other Saturday), 6–11 PM, at Madame Oru's stall." });
scene("job_d_oru", { steps: [
  N("At the little stall with the clay tiles, [[oru|the fortune teller]] sits with her right wrist bound in a silk scarf. She nods you to the stool beside her."),
  SAY("oru", "\"The customer gives you their deck. You shuffle. You lay three, face down. You do not look. The cards are theirs, not yours.\""),
  N("First, a fisherman who wants to know about the winter. Then a nervous student from the hill. Then, near eleven, a woman who asks nothing at all, only holds out her deck."),
  N("Shuffling her deck, you feel one card that is bent, a little, in a way you could find again blind."),
  { choice: [
    { text: "Shuffle fairly. Let it land wherever it lands.", steps: [N("You shuffle until you've lost the bent card yourself. You lay three. Madame Oru turns them, and talks to the woman for a long time, very quietly."),
      SAY("oru", "\"You did not help it.\" Without looking at you. \"Good. People who help the cards are the ones I read for later.\""), AFF1("oru", "dealt honestly")] },
    { text: "Put the bent card in the middle, where she'll see it.", steps: [N("You slide the bent card into the middle of the spread. Madame Oru turns the first and last, and the middle she turns over without looking at it, and back again."),
      SAY("oru", "\"The middle card is yours tonight, not hers.\" She says it so mildly that it takes you a moment to feel it.")] }
  ] },
  { time: 240 },
  SAY("oru", "\"Twelve. And a stone with a hole. Look through it, sometimes. Not often.\""),
  N("You look through it now. In the hole is one card, lying on the cloth, that you did not deal. She has gone back to rewinding her scarf."),
  ...J.PAY("d_oru")
] });

// ═══════════════ Tag 43 · Morwenna (nur Zettel) mit Baylee: Schurtag ═══════════════
const BEASTS = ["Guardian Beast Yang", "Guardian Beast Niu", "Guardian Beast Gou", "Guardian Beast Ma", "Guardian Beast Tu", "Guardian Beast Zhu"];
add({ id: "d_shearing", title: "AUTUMN SHEARING · HIGH MEADOW", by: "baylee", pay: 18, from: 43,
  place: "Shepherd's Shelter, the High Meadow", hours: "Mon–Sat, 8 AM–4 PM",
  slip: "AUTUMN SHEARING · HIGH MEADOW · HELP WANTED TO CATCH, HOLD AND SORT · ALL THE SHEEP HAVE NAMES · 18 SC AND DINNER · FOR M. TEAGUE, SHEPHERD'S REST. Written in slow, careful capitals, and signed at the bottom with a big M in a different pencil.",
  cards: ["Guardian Beast Yang", "Loyal Shepherd", "Loyal Terrier", "Animal Training", "Guardian Beast Niu"],
  give: [{ item: "Skein of Gray Wool" }, { recipe: "d_morwenna_hotpot" }, { clothes: "pants_fleece", name: "Sheepskin leggings from the high meadow" }],
  site: [{ map: "high_meadow", tx: 27, ty: 21, lid: "w_shepherd_shelter", label: "Help with the shearing at the shelter", when: AND(MOSA, IN("08:00", "16:00")) }],
  scene: "job_d_shearing", status: () => "Shepherd's Shelter on the High Meadow, Monday to Saturday, 8 AM–4 PM." });
scene("job_d_shearing", { steps: [
  N("The pen by the shelter is a sea of wool. A sturdy woman in a tweed coat tied with baler twine is shearing, a black-and-white collie is herding, and [[baylee|a quiet farm boy from the Academy]] is holding a sheep like it's made of glass."),
  SAY("baylee", "\"Hey. That's Morwenna. She can't stop, or they'll all escape. She says hi.\" A pause. \"She says hi, Primrose. She calls everybody after a sheep. You're Primrose now.\""),
  SAY("baylee", "\"Second time this year, she says. Spring and fall. Never gets cold enough here to do it once.\" He shifts his grip, and the sheep sighs. \"We only had cows.\""),
  N("Every sheep has a name, and the shepherd knows every one at a glance and calls it over the din. The names, you realize after the fourth sheep, are Pixel Parties cards: the twelve Guardian Beasts, twice over, and a ram called Orthos."),
  SAY("baylee", "\"She learned them off the kids' cards. Said they were good strong names.\" He doesn't say anything else, the way people don't when they're keeping something for someone."),
  N("Your job is to catch the one she calls. 'Yang!' you hear, over the bleating, and then 'Niu!', and then, very clearly, pointing straight at you: 'GOU! Primrose, GOU!'"),
  { prompt: "Six sheep look up at once. You grab:", choice: BEASTS.slice(0, 3).map((b, i) => ({ text: "The one with the ear tag that has a " + ["goat's head", "bull's horns", "dog's ears"][i] + " drawn on it.", steps: [
    N(i === 2 ? "Gou. The dog. The shepherd gives a whoop without looking up, and the collie looks personally offended to be outdone." : "Wrong sheep. It bolts, the collie fetches it back with a look of long-suffering, and the shepherd laughs, calls 'Primrose!' fondly, and points."),
    ...(i === 2 ? [AFF1("baylee", "caught the right sheep first time")] : [])] })) },
  { time: 240 },
  N("By four the meadow is full of pale, shocked-looking sheep, and the shelter is full of fleeces. The shepherd ladles out hotpot from a black pot in the range, says the whole recipe aloud to nobody, and Baylee quietly writes it down."),
  SAY("baylee", "\"Eighteen, she says. And wool, from the gray ewe. And a card. They're from the kids' deck. The one she learned the names from.\" He hands it over carefully. \"Don't tell her I said that last part.\""),
  ...J.PAY("d_shearing", { from: "baylee" })
] });

// ═══════════════ Tag 43 · Jory: der Regentag-Tisch im Bootsschuppen ═══════════════
add({ id: "d_jory", title: "RAINY-DAY TABLE · THE BLUE BOATSHED", by: "jory", pay: 14, from: 43,
  place: "The Blue Boatshed, the Cove Path", hours: "Mon–Sat, 9 AM–4 PM",
  slip: "SECOND PLAYER WANTED FOR THE RAINY-DAY TABLE · WALKERS OFF THE FERRY · TEACH, DON'T WIN · 14 SC · J. PENHALLOW. Underneath, in the same hand but smaller: BOAT HIRE. NO BOATS.",
  cards: ["Training", "Alex, Trainer of Heroes", "Leadership", "Strong Shield", "Spearman"],
  give: [{ pack: "signature" }],
  site: [{ map: "cove_path", tx: 23, ty: 39, lid: "w_cove_boatshed", label: "Sit in at Jory's rainy-day table", when: AND(MOSA, IN("09:00", "16:00")) }],
  scene: "job_d_jory", status: () => "The Blue Boatshed on the Cove Path, Monday to Saturday, 9 AM–4 PM." });
scene("job_d_jory", { steps: [
  N("Under the overhang of the blue shed [[jory|the old man by the BOAT HIRE sign]] has set up a folding table and two crates. A family off the ferry is sheltering from a squall: a father, a mother, and a boy of about eight who has never played."),
  SAY("jory", "\"Teach him. Don't win.\" That's all."),
  N("You deal the boy a starter deck from a tin. He holds his three Heroes like they might fly off."),
  { choice: [
    { text: "Teach him the rules, one at a time, as they come up.", steps: [N("You play with your cards face up and explain each one as it lands. By the fourth turn, he's explaining them back to you, slightly wrong and very confident."), AFF1("jory", "taught without winning")] },
    { text: "Let him play badly and lose, then explain.", steps: [N("He loses fast and goes quiet. You explain afterward. He nods and doesn't ask for another game until his mother nudges him.")] },
    { text: "Let him win. Obviously.", steps: [N("You lose, with great drama. He wins, with greater drama. Jory watches the whole performance with the faintest crease at one corner of his mouth.")] }
  ] },
  N("When the squall passes and the family has gone, Jory sits down across from you and takes out his own deck, without asking."),
  { duel: "d_jory", opponent: "jory", opponentName: "Jory Penhallow", mustWin: false,
    onWin: [SAY("jory", "\"Hm.\" He gathers the cards. \"Hob plays like that. All at once.\" Nothing else.")],
    onLose: [SAY("jory", "\"You were teaching me.\" He almost smiles. \"Don't.\"")] },
  { time: 150 },
  SAY("jory", "\"Fourteen. A card. And a pack the walkers left on the table. They always leave something.\""),
  ...J.PAY("d_jory")
] });

// ═══════════════ Tag 50 · Finnian und Edda: Etiketten für die Gläser ═══════════════
const JARS = [["the dark heather honey", ["Sparkfly Queen", "Bomblebee", "Hive's Crown"]], ["the pale lime-blossom honey", ["Sparkfly Worker", "Moonlight Butterfly", "Golden Apple"]]];
add({ id: "d_labels", title: "LABELS FOR THE JARS", by: "finnian", pay: 14, from: 50,
  place: "The Beekeeper's House, Honey Hollow", hours: "mornings, 9 AM–1 PM",
  slip: "LABEL ARTIST'S ASSISTANT WANTED · TWO HUNDRED JARS · ONE CARD MOTIF PER HONEY · NO BEES INVOLVED (PROMISE) · 14 SC · F. ROE, HONEY HOLLOW. A tiny bee in a crown is drawn in the corner, extremely well.",
  cards: ["Sparkfly Worker", "Sparkfly Queen", "Hive's Crown", "Bomblebee", "Sparkfly Attendant"],
  give: [{ item: "Orchard Honey" }, { recipe: "d_edda_glaze" }],
  site: [{ map: "honey_hollow__0", tx: 7, ty: 6, lid: "w_beekeeper", label: "Help Finnian with the jar labels", when: IN("09:00", "13:00") }],
  scene: "job_d_labels", status: () => "The Beekeeper's House in Honey Hollow, any morning, 9 AM–1 PM." });
scene("job_d_labels", { steps: [
  N("The kitchen table at Honey Hollow is covered in jars, and every jar is waiting for a label. [[finnian|The red-haired lad in leather gloves]] is drawing them by hand, one at a time, each a tiny card frame with a picture inside."),
  { set: { d_pick: 0 } },
  SAY("finnian", "\"Aunt Edda says a jar should tell you what's in it. I say it should tell you a story. So: each honey gets a card. You pick, I draw. You'll be fast. I'm slow, I keep adding legs.\""),
  ...JARS.flatMap(([honey, opts], k) => [N((k ? "Then " : "First ") + honey + "." + (k ? "" : " It's nearly black, and smells of moor and smoke.")), { prompt: "Which card for " + honey + "?", choice: opts.map(o => ({ text: o + ".", steps: [
    SAY("finnian", "\"" + o + "!\" He's already sketching. " + (o === "Sparkfly Queen" || o === "Moonlight Butterfly" ? "\"Oh, that's good. That's very good.\"" : "\"Grand. Yes. I can make that work.\"")),
    { add: { d_pick: (o === "Sparkfly Queen" || o === "Moonlight Butterfly") ? 1 : 0 } }] })) }]),
  N("By lunchtime there are two hundred labels drying on string across the kitchen. A low, slow voice from the door: [[edda|the beekeeper]], in her veiled hat, looking at the labels for a long time."),
  SAY("edda", "\"They tell a story.\" A very long pause. \"I suppose that is also what's in it.\""),
  { when: (s) => V(s, "d_pick") >= 2, ...AFF1("finnian", "picked the motifs he loved") },
  AFF1("edda", "helped with the jars"),
  { time: 180 },
  SAY("finnian", "\"Fourteen, and a jar with a label you picked. And I copied out Aunt Edda's glaze for you, on a spare label, so you've got something to show your cook.\""),
  N("The last label on the string turns out not to be a label. He unpegs the card, checks it for legs, and gives it to you."),
  ...J.PAY("d_labels")
] });

// ═══════════════ Tag 50 · Wilf (mit Island Pass): Kartenpost auf der langen Runde ═══════════════
const DROPS = [
  { map: "foothills", tx: 21, ty: 22, lid: "w_ranger_lodge", label: "Leave the card mail at the Ranger's Lodge", who: "the ranger",
    text: "The Ranger's Lodge is shut, but the hut book lies open on the porch table with a pencil on a string. You sign it, write 'card mail, from Wilf', and leave the parcel under the bench. Under the pencil, an envelope: 'FOR THE CARRIER. — C. DUNNE.' Inside, a card." },
  { map: "river_run", tx: 49, ty: 40, lid: "w_stone_bridge", label: "Leave the card mail at the angler's hut", who: "the angler",
    text: "The angler's hut by the river is empty, a fly-tying vise on the windowsill. You leave the parcel on the step. Pinned to the door: 'If that's my cards, there's one for you in the bucket. The fish story is free, and later. — L.H.'" },
  { map: "works_road", tx: 47, ty: 27, lid: "w_works_gatehouse", label: "Hand the card mail in at the gatehouse", who: "the gatekeeper",
    text: "At the gatehouse a hatch opens before you knock. A gloved hand takes the parcel, a rubber stamp comes down on your palm (RECEIVED), and the hatch closes. A moment later it opens again, and a card is slid out to you, face down, very correctly." },
];
add({ id: "d_route", title: "CARD MAIL · THE LONG ROUND", by: "wilf", pay: 25, from: 50, up: F("pass_got"),
  place: "Wilf's cart on Gate Hill, then the Foothills, the River Run and the Works Road", hours: "pick up 8–11 AM; deliveries 8 AM–7 PM",
  slip: "CARRIER WANTED · CARD MAIL FOR THE FAR END OF THE ISLAND · THREE DOORS IN ONE DAY, WHICH IS TWO MORE THAN MY TIMETABLE ALLOWS · 25 SC AND A CARD AT EVERY DOOR · W. KETTERING, GATE HILL. A hoofprint for a signature.",
  cards: ["Wheels", "Hammer Horse", "Warhorse", "Tharxian Horse", "Perilous Journey"],
  give: [{ cards: [[["Expedition", "Disgruntled Forest Warden"], "JOB"], [["Mountain Tear River", "Teal Fishing Rod"], "JOB"], [["Unguarded Gate", "Guard Change"], "JOB"]] },
    { clothes: "wilf_neckerchief", name: "A carter's red neckerchief from Wilf" }],
  site: [
    { stage: 0, map: "harbor_road", tx: 48, ty: 32, lid: "w_gate_hill", label: "Collect the card mail from Wilf", when: IN("08:00", "11:00"), scene: "job_d_route_pick" },
    ...DROPS.map((d, i) => ({ stage: 1, key: "drop" + i, map: d.map, tx: d.tx, ty: d.ty, lid: d.lid, label: d.label, when: AND((s) => !BIT("d_route_m", i)(s), IN("08:00", "19:00")), scene: "job_d_route_" + i })),
    { stage: 2, map: "harbor_road", tx: 48, ty: 32, lid: "w_gate_hill", label: "Tell Wilf the mail is delivered", when: IN("08:00", "20:00"), scene: "job_d_route_done" }],
  status: (s) => { const st = J.stage(s, "d_route"); if (st === 0) return "Collect three parcels from Wilf's cart on Gate Hill (8–11 AM).";
    if (st === 2) return "All delivered. Back to Wilf on Gate Hill.";
    return "Still to deliver: " + DROPS.filter((d, i) => !BIT("d_route_m", i)(s)).map(d => d.who).join(", ") + "."; } });
scene("job_d_route_pick", { steps: [
  N("[[wilf|The carter]] is sitting on the tailboard of his cart while an ancient pony eats something it shouldn't. He has three brown-paper parcels ready, tied with red string."),
  SAY("wilf", "\"Now then, young'un. Card mail. Ranger's Lodge up the Foothills, the angler's hut on the River Run, and the gatehouse on the Works Road. Parsnip'll take folk out there, but she'll not stand about at three doors in one day. Says it's in her contract.\""),
  SAY("wilf", "\"Folk out there order cards by post and wait weeks. Every door's good for a card back; they'll not take summat for nowt. Mind you keep the horses, if there's horses. I collect 'em.\""),
  { set: { d_route_m: 0 } }, J.STAGE("d_route", 1),
  { time: 10 }
] });
DROPS.forEach((d, i) => scene("job_d_route_" + i, { steps: [
  N(d.text), SETBIT("d_route_m", i),
  { run: (s) => { if (V(s, "d_route_m") === 7) J.setStage(s, "d_route", 2); } },
  { time: 10 }
] }));
scene("job_d_route_done", { steps: [
  SAY("wilf", "\"All three? Up hill and down? Well, I'll go to the foot of our stairs.\" He counts out coins from a tin that once held toffees."),
  SAY("wilf", "\"Twenty-five. One off my own pile; there's a horse on it, so it's a good 'un. And have this and all; it's a carter's neckerchief, red, so the gulls know you're working.\""),
  AFF1("wilf", "walked the long round"),
  ...J.PAY("d_route")
] });

// ═══════════════ Tag 50 · Marisol: die neue Menütafel ═══════════════
const BOWLS = [["the beef noodles with chili oil, so hot your eyes water", ["Luna, the Flame Fairy", "Gon, the Frostbringer"], 0], ["the cold sesame noodles with cucumber", ["Gon, the Frostbringer", "Luna, the Flame Fairy"], 0]];
add({ id: "d_menu", title: "NOODLE BAR · NEW MENU BOARD", by: "marisol", pay: 12, from: 50,
  place: "Marisol's Noodle Bar, the Harbor", hours: "evenings, 6 PM–midnight",
  slip: "NEW MENU BOARD · HERO BOWLS · I NEED SOMEBODY WHO KNOWS THE CARDS TO NAME MY BOWLS · NEAT CHALK HANDWRITING · PAID IN COINS AND NOODLES · 12 SC · M. ORTEGA. There is a grease spot shaped like a heart.",
  cards: ["Secret Red Spice", "Secret Green Spice", "Chaorc Pyre Grill Master", "Grand Feast", "Boiling Oil"],
  give: [{ item: "Noodle Cup", n: 2 }, { item: "Hot Sauce" }],
  site: [{ map: "harbour", tx: 47, ty: 27, lid: "harbor", label: "Chalk Marisol's new menu board", when: IN("18:00", "23:59") }],
  scene: "job_d_menu", status: () => "Marisol's Noodle Bar on the harbor, any evening after six." });
scene("job_d_menu", { steps: [
  N("[[marisol|The noodle cook]] wipes down a blackboard as tall as she is, hands you a box of chalk, and puts a bowl in front of you before you can say anything."),
  SAY("marisol", "\"Eat first. Then work. The students all order by card names anyway: 'one Flame Fairy, extra egg'. So the bowls get Hero names. Officially. You choose.\""),
  ...BOWLS.flatMap(([bowl, names]) => [{ prompt: "What do you call " + bowl + "?", choice: names.map((n, i) => ({ text: n + ".", steps: [
    N(i === 0 ? "You chalk it up. Marisol reads it and nods once, firmly." : "You chalk it up. Marisol looks at it, then at you. \"Funny,\" she says, not laughing, and you change it."),
    ] })) }]),
  N("The last bowl is the one she makes for the students who can't pay: noodles, broth, an egg, a lot of love, no charge."),
  { choice: [
    { text: "\"Call it Grand Feast.\"", steps: [ME("\"Call it Grand Feast.\""), SAY("marisol", "\"Grand Feast. For the ones with no money.\" She thinks about it, and smiles in a way that changes her whole face. \"Yes. That's what it is.\""), AFF1("marisol", "named the free bowl")] },
    { text: "\"Don't put it on the board. They'll know.\"", steps: [ME("\"Don't put it on the board at all. The ones who need it will know.\""), SAY("marisol", "\"…Mama Odalys said the same thing. Twenty years ago.\" She hugs you briefly and hard, like a slap. \"Don't tell her you agreed with her.\""), AFF1("marisol", "understood the free bowl")] }
  ] },
  { time: 90 },
  SAY("marisol", "\"Twelve. Two cups of instant for your bungalow, because I know what you eat at midnight. Hot sauce, my own. And a card a student paid his tab with. Don't tell him.\""),
  ...J.PAY("d_menu")
] });

// ═══════════════ Tag 57 · Halvard (nur Zettel): ein Morgen an seiner Strichliste ═══════════════
add({ id: "d_ships", title: "TALLY KEEPER · ONE MORNING", pay: 15, from: 57,
  place: "Lookout Terrace on the Cliff Walk, then Halvard's house on the Terraces", hours: "watch 7 AM–noon; book back noon–9 PM",
  slip: "TALLY KEEPER WANTED · ONE MORNING · THE TALLY OF SHIPS HAS NOT MISSED A DAY IN THIRTY YEARS AND WILL NOT MISS TOMORROW BECAUSE OF A DENTIST · BOOK AND PENCIL AT THE TELESCOPE · 15 SC · H. RIIS, PILOT (RET.)",
  cards: ["Whale Race Boat", "Race Boat Captain", "Pinta, the Singing Ship", "Crocodile Race Boat", "Codumbus, the Clueless Voyager"],
  give: [{ item: "Compass Needle" }],
  site: [
    { stage: 0, map: "cliff_walk", tx: 19, ty: 11, lid: "w_cliff_lookout", label: "Keep Halvard's tally of ships", when: IN("07:00", "12:00"), scene: "job_d_ships_watch" },
    { stage: 1, map: "terraces", tx: 38, ty: 17, label: "Bring the tally book back to Halvard's door", when: IN("12:00", "21:00"), scene: "job_d_ships_done" }],
  status: (s) => J.stage(s, "d_ships") === 0 ? "Keep the tally of ships at the Lookout Terrace on the Cliff Walk, 7 AM–noon." : "Bring the tally book back to Halvard's house on the Terraces (the door with a ship's bell)." });
scene("job_d_ships_watch", { steps: [
  N("Beside the coin telescope, wrapped in oilcloth and held together by a rubber band, is a tally book thirty years thick. A pencil is tied to it. The newest page has today's date ruled at the top in a precise, old-fashioned hand."),
  N("Each column has a ship name. The ferry. Ox's boat. The doctor's boat. A mainland freighter whose containers carry the Pixel Parties logo, crossing once a fortnight with the new sets."),
  { when: ON(2, 5), text: "You watch the sea. The ferry comes in: one stroke. Ox's boat comes in: one stroke. Then a long, empty hour of gray water, gulls and wind." },
  { when: (s) => !ON(2, 5)(s), text: "You watch the sea. No ferry today, so her column gets a dash. Ox's boat comes in: one stroke. Then a long, empty hour of gray water, gulls and wind." },
  { choice: [
    { text: "Put a coin in the telescope. Just one.", steps: [{ coins: -1 }, { set: { d_ship_coin: 1 } }, N("The telescope swallows your coin with a clunk and shows you nothing but black. On the brass, someone has scratched forty-one little strokes, in the same hand as the tally book. You add a forty-second, very small, in pencil.")] },
    { text: "Keep your eyes on the horizon.", steps: [N("You keep watching. Just before noon, low on the horizon, the card freighter comes out of the haze with its container stacks like a deck of cards on edge. You give it its stroke.")] }
  ] },
  J.STAGE("d_ships", 1),
  { time: 150 }
] });
scene("job_d_ships_done", { steps: [
  N("The house on the terrace has a ship's bell by the door. Before you can ring it, the letterbox opens from inside, and a voice behind the door says, dry as a logbook: \"Book, please. Through the slot.\""),
  N("You push it through. A long silence, broken only by pages turning."),
  N("\"Satisfactory. The freighter, entered at eleven fifty. Correct.\""),
  // O-213: Rowan kennt Halvard aus Freddies Quest (Lookout Terrace, die Abschrift seiner Liste)
  { when: F("met_halvard"), text: "Then, drier still: \"Rowan from the Academy. Freddie Camara's questions.\" A page turns. \"You asked better ones than most pilots. You keep a better tally, too.\"" },
  { when: (s) => V(s, "d_ship_coin") > 0, text: "A pause. \"And somebody has fed my telescope a coin, and written a forty-second stroke on the brass.\" A longer pause. \"In pencil. Hm.\"" },
  N("You decide not to answer that. Through the slot comes an envelope: fifteen coins, a compass needle on a thread, and a card with the bearing of the freighter written on the back."),
  ...J.PAY("d_ships")
] });

// ═══════════════ Tag 57 · Ilse (nur Zettel): Skizzen, vom Wind genommen ═══════════════
const SKETCH = [
  { map: "cliff_walk", tx: 10, ty: 41, label: "A sketch caught on the cairn", text: "Wedged in the stones of the cairn: a pencil sketch of the cliff, the same cliff, from exactly the same spot, for the four hundredth time, by the look of the date in the corner." },
  { map: "cliff_walk", tx: 52, ty: 40, label: "A sketch in the flower bed", text: "In the flower bed by the stone lantern: a watercolor of the cliff in fog. Somebody has painted the fog with real care and the cliff in four impatient strokes." },
  { map: "cliff_walk", tx: 50, ty: 11, label: "A sketch under the picnic table", text: "Under the picnic table: not the cliff at all, but a careful card frame, empty in the middle, with color notes in German. 'For E., gray study. Mix it yourself.'" },
];
add({ id: "d_sketches", title: "SKETCHES LOST TO THE WIND", pay: 9, from: 57,
  place: "The Cliff Walk", hours: "8 AM–6 PM",
  slip: "LOST TO THE WIND · THREE SKETCHES · THE CLIFF, THE CLIFF, AND SOMETHING ELSE · ONE COIN EACH AND THE RATE IS NOT NEGOTIABLE · BRING THEM TO THE EASEL · I. BRANDTNER. A thumbprint in gray paint.",
  cards: ["Tuscan Artist", "Lesson in the Arts", "Magic Arts", "Heart of Cards"],
  give: [{ coins: 6 }, { sleeve: "vanitas" }, { clothes: "ilse_smock", name: "Ilse's old paint-flecked smock" }],
  site: [
    ...SKETCH.map((k, i) => ({ stage: 0, key: "sk" + i, map: k.map, tx: k.tx, ty: k.ty, label: k.label, when: AND((s) => !BIT("d_sk_m", i)(s), IN("08:00", "18:00")), scene: "job_d_sk_" + i })),
    { stage: 1, map: "cliff_walk", tx: 17, ty: 11, lid: "w_cliff_lookout", label: "Bring the sketches to the easel", when: IN("08:00", "18:00"), scene: "job_d_sk_done" }],
  status: (s) => J.stage(s, "d_sketches") === 0 ? "Find the three sketches on the Cliff Walk (" + [0, 1, 2].filter(i => BIT("d_sk_m", i)(s)).length + " of 3)." : "Bring the sketches to the easel at the Lookout Terrace." });
SKETCH.forEach((k, i) => scene("job_d_sk_" + i, { steps: [
  N(k.text), SETBIT("d_sk_m", i),
  { run: (s) => { if (V(s, "d_sk_m") === 7) J.setStage(s, "d_sketches", 1); } },
  { time: 10 }
] }));
scene("job_d_sk_done", { steps: [
  N("At the Lookout Terrace a thin woman in a paint-flecked shirt stands at a folding easel, painting the cliff. She does not turn round. A slate hangs from the easel: 'TALKING TO THE CLIFF. LEAVE THEM ON THE STOOL.'"),
  N("You leave the cliff, the fog and the card frame on the stool. Without looking, she counts them with the end of her brush: one, two. At the third she stops, and squints at you for a long time, as if mixing your color."),
  N("She wipes the slate with her sleeve and writes: 'THE FRAME IS FOR A STUDENT. SHE PAINTS CARDS. YOU PLAY THEM?' You nod. She writes: 'THEN YOU KNOW THE GRAY BEHIND A CARD IS NOT GRAY.'"),
  { choice: [
    { text: "\"What color is it, then?\"", steps: [ME("\"What color is it, then?\""), N("She writes for a long time. 'Every color you didn't use. That is why it is hard.' Then she wipes it off, as if she'd said too much, and goes back to the cliff.")] },
    { text: "Look at the cliff with her for a while.", steps: [N("You stand beside her and look at the cliff. After a while she hands you a brush, and points at a corner of the canvas where the sea is. You paint one wave. She doesn't paint over it.")] }
  ] },
  { time: 30 },
  N("Three coins on the stool, and a fourth, and a fifth; the rate was not negotiable, but apparently it was generous. Then a card from her shirt pocket, a sleeve with a skull and flowers on it, and, rolled up, an old smock stiff with every color of cliff."),
  ...J.PAY("d_sketches")
] });

// ═══════════════ Tag 64 · Imogen: der Harbor Cup (Ordner) ═══════════════
add({ id: "d_cup", title: "THE HARBOR CUP · STEWARDS WANTED", by: "imogen", pay: 25, from: 64,
  place: "The harbor front", hours: "Saturday, 10 AM–4 PM",
  slip: "THE HARBOR CUP IS REVIVED · FIRST TIME IN TWELVE YEARS · SATURDAY ON THE HARBOR FRONT · STEWARDS WANTED: PAIRINGS, FLAGS, CROWD · WIND WEST, FRESHENING · 25 SC · I. ASHBY, HARBORMASTER. The slip has been folded with military corners.",
  cards: ["Field Standard", "Guard Duty", "Race Boat Captain", "Whale Race Boat", "Frog Race Boat", "Snake Race Boat"],
  give: [{ pack: "random", n: 2 }, { clothes: "harbor_cup_cap", name: "A Harbor Cup steward's cap" }],
  site: [{ map: "harbour", tx: 38, ty: 33, lid: "harbor", label: "Report to the harbormaster (Harbor Cup steward)", when: AND(ON(5), IN("10:00", "16:00")) }],
  scene: "job_d_cup", status: () => "The harbor front, Saturday, 10 AM–4 PM." });
scene("job_d_cup", { steps: [
  N("The harbor front is strung with signal flags. Trestle tables run along the quay, and at the head of them [[imogen|the harbormaster]] stands with a clipboard and a brass bell, as if about to start a regatta."),
  SAY("imogen", "\"Steward. Good. Rules: pairings on the board by the bell. Flags up for each round: blue, play; red, stop; yellow, judge called. Crowd behind the rope. Wind west. Visibility excellent. Begin.\""),
  N("Sixteen players: fishermen, shopkeepers, two of the Kalloway sisters, Ox, Hob, a dozen students from the hill. You chalk the pairings. Hob and Ox draw each other in round one, and both of them cheer."),
  N("Round two, table three: Ox has played a card and Hob says the card can't do that. Both are on their feet. Both are looking at you."),
  { choice: [
    { text: "Run up the yellow flag. Fetch the harbormaster.", steps: [N("You run the yellow flag up the mast. The harbormaster arrives at a measured march, reads the card text aloud, rules in eleven seconds, and leaves."),
      SAY("imogen", "\"Correct procedure, steward.\" Over her shoulder. \"Twelve years ago there was no yellow flag. That was the trouble.\""), AFF1("imogen", "flew the yellow flag")] },
    { text: "Read the card text out loud to both of them.", steps: [N("You pick up the card and read its text out loud, word for word. Silence. Hob sits down. Ox sits down. Ox says 'Wrong!' on principle, and plays on."),
      SAY("imogen", "\"Unorthodox,\" from across the quay. \"Effective. Carry on.\"")] }
  ] },
  N("At three o'clock the Plate, for the first-round losers, needs one more player for its final. The harbormaster points at you with her pen. Across the table, grinning, [[gus|the arcade owner]] is shuffling a deck of first editions."),
  { duel: "d_cup", opponent: "gus", opponentName: "Gus Pallino", mustWin: false,
    onWin: [N("The crowd behind the rope cheers. Imogen rings the brass bell, once, and writes your name in the book."), { flag: "d_cup_won" }],
    onLose: [SAY("gus", "\"She's a beauty, isn't she? Those first editions? Don't feel bad. She's been beating people since before you were born.\"")] },
  N("The Cup itself goes, at the end of a very long final, to one of the Kalloway sisters, who accepts it without standing up."),
  { time: 330 },
  SAY("imogen", "\"Twenty-five, steward. Two packs from the prize table. A card. And the cap; every steward of the Cup wore one, in the old photographs. Results go to the mainland by radio tonight, if I can find a runner.\""),
  ...J.PAY("d_cup")
] });

// ═══════════════ Tag 64 · Finnian: Raucher gesucht, keine Fragen ═══════════════
add({ id: "d_smoker", title: "SMOKER WANTED · NO QUESTIONS", by: "finnian", pay: 14, from: 64,
  place: "The hives at Honey Hollow", hours: "afternoons, 2–5 PM",
  slip: "WANTED · SOMEBODY TO WORK THE SMOKER AT THE HIVES FOR ONE AFTERNOON WHILE I DO THE ACCOUNTS · VEIL PROVIDED · NO QUESTIONS PLEASE · 14 SC · F.R. In the corner, a bee, crossed out, then drawn again with a little hat on.",
  cards: ["Smoke Vial", "Sparkfly Attendant", "Bomblebee Cluster", "Poison Pollen", "Time Bomblebee"],
  give: [{ pack: "signature" }],
  site: [{ map: "honey_hollow", tx: 45, ty: 21, lid: "w_beekeeper", label: "Work the smoker at the hives", when: IN("14:00", "17:00") }],
  scene: "job_d_smoker", status: () => "The hives at Honey Hollow, any afternoon, 2–5 PM." });
scene("job_d_smoker", { steps: [
  N("At the hives [[edda|the beekeeper]] is waiting in her veil. She looks at you, and then up the hill toward the house, where a window has a red-haired head in it, bent very studiously over a ledger."),
  SAY("edda", "\"So. He sent you.\" A long pause. \"Walk round the hives. Twice. Slowly.\""),
  N("You walk round the hives twice, slowly, puffing the smoker. On each hive, a little painted board with a card name: TENGU WINDSTORM, SPARKFLY QUEEN, MAGIC HAMMER, a dozen more."),
  SAY("edda", "\"Each hive is a card I once lost to.\" Lifting a frame thick with bees. \"I name them so I remember. Losing is a thing to keep. Not to hide.\""),
  { choice: [
    { text: "\"Is that about Finnian?\"", when: F("ws_finn_secret"), steps: [ME("\"Is that about Finnian?\""), N("She doesn't answer for a long time. A bee walks across the back of her glove."), SAY("edda", "\"It's about hives.\" Then, very quietly: \"Mostly.\""), AFF1("edda", "asked gently")] },
    { text: "\"Which one did you lose to most?\"", steps: [ME("\"Which card did you lose to most?\""), SAY("edda", "\"This one.\" She taps a board: MAGIC HAMMER. \"A smith in town. Twelve years ago he played it against me three times in an afternoon. I have never told him I named a hive after it.\"")] },
    { text: "Keep puffing, and say nothing.", steps: [N("You keep puffing and say nothing. Edda works through the hive in silence and, at the end, nods at you as if you had said something sensible.")] }
  ] },
  { time: 150 },
  N("Back at the house, Finnian has filled three pages of the ledger in his best handwriting and drawn a bee in every margin. He looks at your face, then away."),
  SAY("finnian", "\"Fourteen. A card. And Aunt Edda says you're to have a pack from the stall, because you walked slowly.\" He keeps his gloves on to hand it over."),
  ...J.PAY("d_smoker", { from: "edda" })
] });

// ═══════════════ Tag 64 · Petra: das Zollhäuschen an der Toll Bridge ═══════════════
add({ id: "d_toll", title: "INVENTORY · THE OLD TOLL HUT", by: "petra", pay: 15, from: 64,
  place: "The toll hut at the Toll Bridge", hours: "weekdays, 9 AM–4 PM",
  slip: "INVENTORY CLERK WANTED · THE OLD TOLL HUT, TOLL BRIDGE · ONE DAY · EVERYTHING TO BE LISTED, NOTHING TO BE REMOVED, LEAST OF ALL THE CARDS · 15 SC · P. NYQVIST, TOWN CLERK. Stamped twice, in two colors of ink.",
  cards: ["Smug Coin", "Play Money", "The Golden Gate", "Bifab, Bridge to Coolness", "Spider Silk Bridge"],
  give: [{ item: "Piece of Eight" }],
  site: [{ map: "toll_bridge", tx: 41, ty: 23, lid: "w_toll_bridge", label: "Take the inventory of the toll hut", when: AND(MOFR, IN("09:00", "16:00")) }],
  scene: "job_d_toll", status: () => "The toll hut at the Toll Bridge, weekdays, 9 AM–4 PM." });
scene("job_d_toll", { steps: [
  N("The toll hut hasn't taken a coin in years. [[petra|The town clerk]] unlocks it with a key from a ring of forty, and hands you a clipboard ruled into columns."),
  SAY("petra", "\"Everything. Furniture, ledgers, nails. The council wants to know what we own before somebody sells it by accident.\""),
  N("Chair, one. Stove, one, cold. Ledgers, eleven. And in the last ledger, under the printed tolls, a second table in faded brown ink: 'Walker, nothing. Bicycle, one penny. Van, one Common card. Mainland coach, one Rare.'"),
  SAY("petra", "\"Cards.\" She reads it twice. \"The last keeper took his tolls in cards. For eleven years. That explains the tin.\""),
  N("The tin is under the floorboard. Inside: a few hundred old Commons, a handful of Rares, and a list of every van that crossed, in the same brown ink."),
  { choice: [
    { text: "List every card, one by one.", steps: [N("You list every card. It takes three hours. Petra stamps every page as you finish it, twice, in two colors."), SAY("petra", "\"A complete inventory.\" She looks at it as some people look at sunsets."), AFF1("petra", "made a complete inventory")] },
    { text: "Write 'one tin of old cards' and move on.", steps: [N("You write 'one tin, old cards, approx. 300'. Petra reads it over your shoulder and says nothing, then quietly adds a column of her own, and spends the afternoon on it herself.")] }
  ] },
  { time: 180 },
  SAY("petra", "\"Fifteen. One card from the tin; the council can spare a Common, and I will minute that it did. And this coin was in with them. Nobody paid a toll in silver. I can't list what can't have happened.\""),
  ...J.PAY("d_toll")
] });

// ═══════════════ Tag 71 · Gus: Automat Nummer neun frisst Karten ═══════════════
add({ id: "d_cabinet", title: "CABINET NINE EATS CARDS", by: "gus", pay: 15, from: 71,
  place: "Coin-Op Cove, the Harbor", hours: "noon–10 PM",
  slip: "SMALL PERSON WANTED · OR A FLEXIBLE ONE · TO CRAWL BEHIND CABINET NINE (THE PACK-O-MATIC) AND SEE WHAT SHE'S BEEN EATING · 15 SC AND TOKENS · G. PALLINO. With a diagram of the cabinet, every screw numbered.",
  cards: ["Future Tech Gear", "Dark Gear", "Debt-O-Tron Model Money Printer", "Mystery Box", "Mana Absorbing Crystal"],
  give: [{ item: "Arcade Token Roll" }, { item: "Gacha Capsule" }, { clothes: "shoes_light_up", name: "Light-up sneakers from the arcade's lost property" }],
  site: [{ map: "harbour__2", tx: 14, ty: 6, lid: "arcade", label: "Crawl behind cabinet nine", when: IN("12:00", "22:00") }],
  scene: "job_d_cabinet", status: () => "Coin-Op Cove on the harbor, noon to 10 PM." });
scene("job_d_cabinet", { steps: [
  N("[[gus|The arcade owner]] has pulled cabinet nine away from the wall. She is an old card-pack dispenser, glossy red, with a holo-pod in her forehead and a coin slot shaped like a smile."),
  SAY("gus", "\"She takes your coin, she sings, she gives you a pack. Mostly. Lately she sings, and keeps the pack, and sometimes eats the card you were showing her to be friendly. In you go.\""),
  N("Behind her, in the dust: everything the machine ever swallowed. Tokens. A hair clip. Sixteen loose cards from the first print run. And, jammed in the feed roller, a whole sealed pack with a coffee stain."),
  N("Wedged behind the roller is one more card, a first edition, with a name on the back in fierce ballpoint: PROPERTY OF G. PALLINO, AGE 16."),
  { choice: [
    { text: "Give him the card with his own name on it.", steps: [N("You crawl out and hand it to him. Gus goes completely still."),
      SAY("gus", "\"She ate it the summer the game came out. I was sixteen. I cried for a week. Don't tell anybody that. I bought her, years later, to find it.\" He doesn't explain why he never looked behind her. \"Huh. She kept it safe.\""), AFF1("gus", "gave him back the card she ate")] },
    { text: "Hand him everything in one pile.", steps: [N("You hand everything over in one dusty pile. Gus sorts through it, humming, until he finds the ballpoint name. He stops humming."),
      SAY("gus", "\"Oh. Oh, you old girl.\" He pats the cabinet. You leave the two of them alone for a minute.")] }
  ] },
  N("The feed roller was bent. Gus straightens it with a spoon and a lot of muttering, and cabinet nine sings again, the right song this time, and drops a pack into the tray."),
  { time: 90 },
  SAY("gus", "\"Fifteen. A roll of tokens. A capsule from the gacha, because she's jealous. And a card from the dust pile; a first edition, mind, so treat her right.\""),
  ...J.PAY("d_cabinet")
] });

// ═══════════════ Tag 71 · Rosalind: der Kartentisch im Keller ═══════════════
add({ id: "d_cellar", title: "CELLAR TABLE TO CLEAR", by: "rosalind", pay: 18, from: 71,
  place: "The Drowned Anchor Inn, the Harbor", hours: "afternoons, 3–6 PM",
  slip: "WANTED · ONE STRONG BACK, ONE DISCREET MOUTH · TO CLEAR AN OLD CARD TABLE OUT OF THE INN CELLAR FOR FRIDAY GAMES · 18 SC · R. MALLORY. A second line, crossed out firmly, read: 'NOT FERGUS.'",
  cards: ["Smuggler's Pier", "Dirty Smuggler", "Treasure Theft", "Deepsea Pirate", "Doomed Pirate", "Gabby, the Pirate Zombie"],
  give: [{ sleeve: "porthole" }, { item: "Dark Blue Sealing Wax" }],
  site: [{ map: "harbour__3", tx: 11, ty: 6, lid: "inn", label: "Clear the cellar table for Rosalind", when: IN("15:00", "18:00") }],
  scene: "job_d_cellar", status: () => "The Drowned Anchor Inn on the harbor, any afternoon, 3–6 PM." });
scene("job_d_cellar", { steps: [
  N("[[rosalind|The innkeeper]] leads you down narrow stairs into a cellar of barrels and cobwebs. In the corner, under a tarpaulin, is a heavy card table with brass corners and a green baize top gone gray."),
  SAY("rosalind", "\"Smugglers' table. Fergus says. Fergus says a lot.\" She pulls the tarp off. \"Up the stairs, into the back room. Friday games start next week.\""),
  N("Tipping it onto its side to get it up the stairs, the baize top shifts. Underneath, in a hidden tray: a deck of cards, bound with string, and a ledger in a code of card names."),
  SAY("fergus", "\"I TOLD you!\" From the top of the stairs. [[fergus|The innkeeper's husband]] has appeared from nowhere, delighted. \"Smugglers! My father! Or somebody's!\""),
  SAY("rosalind", "\"Or somebody's.\""),
  { choice: [
    { text: "\"Take the ledger to the customs house. Declare it.\"", steps: [ME("\"Shouldn't this go to the customs house? To be declared?\""),
      SAY("rosalind", "\"…Yes.\" She looks almost pleased. \"Kerensa will weigh it and write it down and it will be the most exciting thing that's happened to her all year.\""), { flag: "d_cellar_declared" }, AFF1("rosalind", "did it properly")] },
    { text: "\"Frame it on the wall upstairs.\"", steps: [ME("\"Frame it. On the wall upstairs. People will come to see it.\""),
      SAY("fergus", "\"YES! A story for every guest!\""), SAY("rosalind", "\"He'll tell it wrong.\" Resigned, and fond. \"Fine.\""), AFF1("fergus", "gave him a story for the wall")] }
  ] },
  N("The table goes up the stairs in the end, with you at the heavy end and Fergus at the end that gives instructions."),
  { time: 120 },
  SAY("rosalind", "\"Eighteen. A card from the smugglers' deck; Fergus says they'd want it played. A sleeve with a porthole on it. And a stick of sealing wax, for when you have a secret worth keeping properly.\""),
  ...J.PAY("d_cellar")
] });

// ═══════════════ Tag 78 · Maud (nach ws_launched): Sleeves für den Spit, nur übers Wasser ═══════════════
add({ id: "d_water", title: "BY WATER ONLY · SLEEVES FOR THE SPIT", by: "maud", pay: 18, from: 78, up: F("ws_launched"),
  place: "The Sleeve & Binder on Main Street, then by your own boat from the shipyard jetty to the Spit", hours: "shop 10 AM–5 PM; sailing 7 AM–6 PM",
  slip: "BY WATER ONLY · THE PATH TO THE SPIT IS CLOSED FOR THE WINTER GEESE · A BOX OF SPLIT CARD SLEEVES WAITS AT THE SLEEVE & BINDER · BRING IT ROUND BY BOAT, QUIETLY · 18 SC · M. PENGELLY. In pencil, small, as if whispered.",
  cards: ["Bird", "Golden Wings", "Frog Race Boat", "Crocodile Race Boat", "Monster Nest"],
  give: [{ sleeve: "frost-nest" }, { item: "Box of Penny Sleeves" }],
  site: [
    { stage: 0, map: "town_north__2", tx: 6, ty: 12, lid: "card_shop", label: "Collect the box of split sleeves for Maud", when: AND(MOSA, IN("10:00", "17:00")), scene: "job_d_water_pick" },
    { stage: 1, map: "shipyard", tx: 41, ty: 44, lid: "w_slip", label: "Sail the sleeves round to the Spit", when: IN("07:00", "18:00"), scene: "job_d_water_sail" }],
  status: (s) => J.stage(s, "d_water") === 0 ? "Collect the box of split sleeves at the Sleeve & Binder (Mon–Sat, 10 AM–5 PM)." : "Take your boat from the shipyard jetty round to Sandpiper Spit." });
scene("job_d_water_pick", { steps: [
  N("At the Sleeve & Binder, [[mika|the drowsy clerk]] slides a shoebox across the counter without opening her eyes all the way. It is full of split and torn card sleeves, hundreds, glittering."),
  SAY("mika", "\"For the bird lady. We save her the splits. She ties them on her rope.\" A slow blink. \"You've got a boat now? Look at you. Captain.\""),
  J.STAGE("d_water", 1), { time: 10 }
] });
scene("job_d_water_sail", { steps: [
  N("You row out from the jetty with the shoebox wedged under the thwart, past the harbor mouth and round under the headland, where the swell lifts the bow and the town drops away behind you."),
  N("The Spit opens up ahead, pale and low, crowded with birds. On the shore by the net rack, [[maud|the warden]] is waiting with her hand raised: not a wave. Slow down."),
  { choice: [
    { text: "Ship the oars and drift in on the tide.", steps: [N("You ship the oars and let the tide carry you in. Not one bird lifts. On the beach, Maud lowers her hand, very slowly, and you understand that this is applause."), AFF1("maud", "came in on the tide without a sound")] },
    { text: "Row in briskly; the box is getting wet.", steps: [N("You row in briskly. A cloud of terns goes up off the point, screaming. Maud waits until they settle again before she says a single word, and the word is a whisper: \"Slower.\"")] }
  ] },
  SAY("maud", "\"The splits.\" She opens the box and lets the sleeves run through her fingers, flashing in the sun. \"Two hundred flags for the rope. The geese came in on Tuesday. Thank you for coming the quiet way.\""),
  { time: 90 },
  SAY("maud", "\"Eighteen. A sleeve that isn't split, from the bottom of the box. And a box of the cheap ones, for your own cards; they're no good for flags.\""),
  N("The sleeve that isn't split isn't empty either. By the time you've noticed, she is halfway along the rope."),
  ...J.PAY("d_water")
] });

// ═══════════════ Tag 78 · Odhran: die Leinen hüten ═══════════════
add({ id: "d_watch", title: "MIND MY LINES", by: "odhran", pay: 12, from: 78,
  place: "The end of the breakwater, by the Commons", hours: "Thursdays, 6–10 AM",
  slip: "WANTED · A PATIENT PERSON TO MIND MY LINES FOR ONE HOUR ON THURSDAY WHILE I SEE THE DOCTOR ABOUT MY KNEE · THE FISH WILL NOT BOTHER YOU · AFTER, A GAME, AND TEA · 12 SC · O. VAIL, THE BREAKWATER. A small, hopeful fish is drawn at the bottom.",
  cards: ["Teal Fishing Rod", "Angler Angel", "Deepsea Encounter", "Deepsea Siren", "Deepsea Witch"],
  give: [{ item: "Tin of Sardines" }, { pack: "signature" }, { clothes: "shoes_waders", name: "Odhran's old fishing waders" }],
  site: [{ map: "breakwater", tx: 43, ty: 29, lid: "w_breakwater_end", label: "Mind Odhran's lines", when: AND(ON(3), IN("06:00", "10:00")) }],
  scene: "job_d_watch", status: () => "The end of the breakwater, Thursday, 6–10 AM." });
scene("job_d_watch", { steps: [
  N("At the end of the breakwater [[odhran|the old angler]] has three rods propped against the bollards, three lines in the water, and a flask of tea. He shows you the rods as if introducing old friends."),
  SAY("odhran", "\"This one's for the bass. This one's for the bream. This one's for whoever turns up. None of them have turned up in forty-one years. But they might be running late.\""),
  N("He limps off up the breakwater. You sit. The water slaps the stones. The gulls eye the bait tin."),
  N("After half an hour, the tip of the middle rod twitches. Then again."),
  { choice: [
    { text: "Wait. Let it take the bait properly.", steps: [N("You wait, barely breathing. The tip twitches once more, and goes still. Whatever it was has gone. Somehow you don't mind.")] },
    { text: "Grab the rod and strike.", steps: [N("You strike. The line comes up empty, the bait gone, and a crab drops off the hook and back into the sea with an air of having won.")] }
  ] },
  N("When Odhran comes back, he listens to the whole story with his eyes shining as if you had landed a shark."),
  SAY("odhran", "\"A twitch! On the middle rod! Ah, they're getting closer, they are.\" He pours two teas. \"Now. A game. Two hours, if we're lucky.\""),
  { duel: "d_watch", opponent: "odhran", opponentName: "Odhran Vail", mustWin: false,
    onWin: [SAY("odhran", "\"Beaten! Lovely. Lovely game. More tea.\"")],
    onLose: [SAY("odhran", "\"Ah, the deep ones came through for me at the end. They usually do. More tea?\"")] },
  { time: 180 },
  SAY("odhran", "\"Twelve, and a tin of sardines; they're the only fish I've ever brought home. And a pack the pharmacist gave me, for minding his counter while he looked for his glasses. I only play the one deck.\""),
  N("From the tackle box, between the hooks and the cheese, he takes a card in a twist of wax paper, puts it in your shirt pocket and pats it."),
  AFF1("odhran", "minded his lines"),
  ...J.PAY("d_watch")
] });

// ═══════════════ Tag 85 · Greer (nur Zettel; nach d_cup): Ergebnisse zum Signal Ridge ═══════════════
add({ id: "d_relay", title: "RELAY RUNNER · RESULTS TO THE RIDGE", pay: 18, from: 85, up: DONE("d_cup"),
  place: "The Harbormaster's Office at the shipyard, then the Old Signal Tower on Signal Ridge", hours: "office 8 AM–noon & 2–5 PM; tower 8 AM–6 PM",
  slip: "RELAY RUNNER WANTED · COLLECT THE HARBOR CUP RESULTS AND FLAG SEQUENCE FROM THE HARBORMASTER · CARRY TO SIGNAL RIDGE · KNOCK THREE · 18 SC · G. HALLORAN, SIGNAL TOWER. OVER. Pencil in each corner, as if she ran out of room.",
  cards: ["Communication Device", "Future Tech Lamp", "Mana Beacon", "Sol Rym, the Thunder Djinn", "Bottled Lightning"],
  give: [{ item: "Radio Batteries" }, { sleeve: "night-watch" }, { clothes: "shoes_spikes", name: "A pair of running spikes from the Signal Tower" }],
  site: [
    { stage: 0, map: "shipyard__9", tx: 10, ty: 5, lid: "w_customs", label: "Collect the Harbor Cup results from the harbormaster", when: OR(IN("08:00", "12:00"), IN("14:00", "17:00")), scene: "job_d_relay_pick" },
    { stage: 1, map: "signal_ridge", tx: 25, ty: 32, lid: "w_signal_tower", label: "Knock three at the signal tower", when: IN("08:00", "18:00"), scene: "job_d_relay_done" }],
  status: (s) => J.stage(s, "d_relay") === 0 ? "Collect the results from the Harbormaster's Office at the shipyard." : "Carry them up to the Old Signal Tower on Signal Ridge. Knock three." });
scene("job_d_relay_pick", { steps: [
  N("In the Harbormaster's Office [[imogen|the harbormaster]] hands you a sealed envelope and a strip of card with nine colored squares on it, in order."),
  SAY("imogen", "\"Results of the Cup, every round. The flag sequence is the summary, for the mainland fleet. Halloran sends both. Do not fold the sequence. Do not get it wet. Wind north-west, rain by four.\""),
  { when: F("d_cup_won"), say: "imogen", text: "\"Your Plate win is on it. Third line.\" The faintest pause. \"Correctly spelled.\"" },
  J.STAGE("d_relay", 1), { time: 10 }
] });
scene("job_d_relay_done", { steps: [
  N("The signal tower's door is barred from inside. You knock three times. A hatch slides open at head height, and a crackly voice says: \"Papa, Papa. Pixel Parties. Results? Over.\""),
  ME("\"Results from the Harbor Cup. And the flag sequence.\""),
  N("A wiry hand with a pencil behind each knuckle takes them through the hatch. Inside, through the gap, you can see a wall of radio sets, a map of the sea, and a hundred enamel signal-flag pins on a fleece over a chair."),
  N("The voice reads the results into a microphone, briskly, in phonetic letters. Then it reads them again, slower, as if for someone very far away. Then it says, much more quietly: \"Anybody else out there? Over.\" And waits."),
  { choice: [
    { text: "Wait with her, quietly, until the static ends.", steps: [N("You wait outside the hatch. Static, for a full minute. Then the voice sighs, and says, quite cheerfully: \"Not tonight. Thanks for waiting with me, runner. Out.\"")] },
    { text: "Say \"over\" back, to be friendly.", steps: [ME("\"Over.\""), N("A crackly laugh through the hatch. \"Roger, runner. Nice manners. Rare up here. Out.\"")] }
  ] },
  { time: 30 },
  N("The hatch opens once more: eighteen coins in a paper twist, a pair of radio batteries, a card sleeve printed with a lighthouse beam, and a card. On the twist, in pencil: 'OVER AND OUT. — G.'"),
  ...J.PAY("d_relay")
] });

// ═══════════════ Tag 85 · Runa (nur Zettel): fünf Proben, eine Woche ═══════════════
const SAMPLES = [
  { map: "black_flow", tx: 31, ty: 22, label: "Take a sample at the edge of the Black Flow", where: "the edge of the Black Flow", text: "At the edge of the flow the rock is black and glassy and, under your palm, faintly warm. You chip a fist-sized piece into a bag." },
  { map: "fumaroles", tx: 25, ty: 27, label: "Take a sample by the sulfur pools", where: "the sulfur pools", text: "By the largest pool, the crust is yellow and crumbles like old cake. You scrape some into a bag, holding your breath against the smell of struck matches." },
  { map: "ash_fields", tx: 16, ty: 40, label: "Take a sample at the steaming cracks", where: "the steaming cracks in the Ash Fields", text: "Steam curls out of a crack beside the trail. The cinders around it are gray, then pink, then a strange bright orange. You bag the orange." },
];
const LABELS = ["Ragnarock", "Rockfall", "Heart of the Mountain"];
add({ id: "d_samples", title: "SAMPLE BAGS · NO NUMBERS", pay: 20, from: 85,
  place: "The Black Flow, the Sulfur Pools and the Ash Fields; then Dr. Albrecht's house on Church Hill", hours: "samples 8 AM–6 PM; delivery 5–10 PM",
  slip: "WANTED · THREE CLEAN SAMPLES, THREE PLACES, ONE WEEK · BAGS AND MAP IN THE BOX BY MY DOOR · LABEL EACH BAG WITH A CARD NAME, I HATE NUMBERS · 20 SC · DR. R. ALBRECHT. Taped to the slip: a pebble labeled 'Prof. Hartmann (pompous)'.",
  cards: ["Heart of the Mountain", "Sacred Hammer of the Volcano", "Rockfall", "Ragnarock", "Tearing Mountain"],
  give: [{ item: "Lava Glass Shard" }, { pack: "random" }],
  site: [
    ...SAMPLES.map((k, i) => ({ key: "smp" + i, map: k.map, tx: k.tx, ty: k.ty, label: k.label, when: AND((s) => J.stage(s, "d_samples") === 0 && !BIT("d_smp_m", i)(s), IN("08:00", "18:00")), scene: "job_d_smp_" + i })),
    { stage: 1, map: "church_hill", tx: 29, ty: 51, label: "Leave the samples at Dr. Albrecht's door", when: IN("17:00", "22:00"), scene: "job_d_smp_done" }],
  status: (s) => J.stage(s, "d_samples") === 1 ? "Leave the bags at Dr. Albrecht's door on Church Hill (5–10 PM)." : "Samples still to take: " + SAMPLES.filter((k, i) => !BIT("d_smp_m", i)(s)).map(k => k.where).join("; ") + "." });
SAMPLES.forEach((k, i) => scene("job_d_smp_" + i, { steps: [
  N(k.text),
  { prompt: "On the label you write:", choice: LABELS.map(l => ({ text: "\"" + l + "\"", steps: [N("You write " + l.toUpperCase() + " on the bag in capitals. It feels right. It feels a lot better than a number.")] })) },
  SETBIT("d_smp_m", i),
  { run: (s) => { if (V(s, "d_smp_m") === 7) J.setStage(s, "d_samples", 1); } },
  { time: 20 }
] }));
scene("job_d_smp_done", { steps: [
  N("The house on Church Hill has rocks on every windowsill, each with a little label. You leave the three bags in the box by the door. A light comes on inside, and a window bangs open."),
  N("A sunburnt woman in a hard hat with a crack in it leans out, weighs a bag in her hand, taps it with a geologist's hammer, and listens to it like a doctor."),
  N("She reads your labels, laughs once, loudly, and writes something in a notebook. Then the window bangs shut, and a moment later an envelope comes flying out of it and lands at your feet."),
  N("Inside: twenty coins, a shard of black volcanic glass labeled 'For the carrier, NOT a colleague', a sealed pack, and a card. On the envelope: 'WARMER THAN LAST YEAR. DON'T TELL ANYONE. — R.A.'"),
  ...J.PAY("d_samples")
] });

// ═══════════════ Tag 85 · Hob: eine Geschichte nachprüfen ═══════════════
add({ id: "d_bow", title: "A STORY TO CHECK", by: "hob", pay: 12, from: 85,
  place: "The wreck on the Point Road, then Penhallow's Tackle on the Harbor", hours: "wreck 7 AM–7 PM; shop Mon–Sat, 8 AM–6 PM",
  slip: "A WAGER TO SETTLE · ONE STORY, TO BE CHECKED BY AN HONEST PARTY · GO TO THE WRECK ON THE POINT, LOOK INSIDE THE BOW, REPORT · 12 SC · H. PENHALLOW. Under it, in another hand, very small: 'He lost. — T.W.'",
  cards: ["The Thing in the Ship", "Shipwrecked", "Madaga, the Forsaken Seafarer", "Deepsea Skeleton", "Treasure Skeleton"],
  give: [{ item: "Tarred Hemp Rope" }, { pack: "random" }],
  site: [
    { stage: 0, map: "point_road", tx: 28, ty: 21, lid: "w_point_wreck", label: "Look inside the bow of the wreck", when: IN("07:00", "19:00"), scene: "job_d_bow_wreck" },
    { stage: 1, map: "harbour", tx: 12, ty: 14, lid: "harbor", label: "Report to Hob about the wreck", when: AND(MOSA, IN("08:00", "18:00")), scene: "job_d_bow_done" }],
  status: (s) => J.stage(s, "d_bow") === 0 ? "Look inside the bow of the wreck on the Point Road." : "Tell Hob what you found (Penhallow's Tackle, Mon–Sat, 8 AM–6 PM)." });
scene("job_d_bow_wreck", { steps: [
  N("The trawler lies hard against the causeway, gray and gutted. You climb in over the bow rail. Inside the forepeak, out of the wind, someone long ago nailed a plank across two ribs to make a table."),
  N("Scratched into the plank with a knife, two columns of strokes under two names: HOB and OX. Under that: 'WINTER OF THE BIG GALE. 40 GAMES. LOSER BUYS THE BOAT.' Hob's column has nineteen strokes. Ox's has twenty-one."),
  N("Under the table, in a tin with a rusted lid: one card, face down, and a scrap of paper that says, in Hob's flourishing hand, 'GAME 41 IF HE DARES.'"),
  { set: { d_pick: 0 } }, J.STAGE("d_bow", 1), { time: 30 }
] });
scene("job_d_bow_done", { steps: [
  SAY("hob", "\"Well?\" [[hob|The old man]] leans on his counter, eye gleaming. \"Twenty-five to fifteen, it says. In my favor. Doesn't it.\""),
  { choice: [
    { text: "\"Twenty-one to nineteen. To Ox.\"", steps: [ME("\"Twenty-one to nineteen. To Ox.\""),
      N("Hob is silent for a long moment. Then he laughs until he has to sit down on a crate of bait."),
      SAY("hob", "\"Forty percent true! I told you! The forty percent was that I lost!\""), AFF1("hob", "told him the true score")] },
    { text: "\"It's too worn to read. Who can say?\"", steps: [ME("\"It's too worn to read. Who can say?\""), SAY("hob", "\"Who can say.\" He taps his glass eye. \"Nelson can. Nelson says you're a kind liar. Nelson approves.\"")] }
  ] },
  ME("\"There was a note. 'Game forty-one, if he dares.'\""),
  SAY("hob", "\"Did I write that?\" He looks genuinely moved. \"Well. Well, well. Maybe I'll dare.\""),
  { time: 20 },
  SAY("hob", "\"Twelve. A coil of tarred rope, the good stuff. A pack off the shelf. And the card from the tin. If it's the one I think it is, it's the one I should've played in game forty.\""),
  ...J.PAY("d_bow")
] });

// ═══════════════ Tag 92 · Cormac (nur Zettel): Wegzeichen ═══════════════
const MARKS = [
  { map: "foothills", tx: 26, ty: 23, label: "Repaint the trail mark at the map board", text: "At the map board, the trail mark has faded to a ghost. You paint it fresh from the little tins in the box: not an arrow, but a tiny card symbol, the kind every player on the island knows: a Spell's blue diamond." },
  { map: "foothills", tx: 54, ty: 42, label: "Repaint the trail mark by the hidden lantern", text: "By the lantern in the blind clearing, the mark is nearly lost in moss. You scrape it clean and paint a Creature's green leaf. Somebody, years ago, carved initials beside it." },
  { map: "foothills", tx: 51, ty: 17, label: "Repaint the trail mark by the beehives", text: "Near the three hives in the sunny gap, very carefully, you paint an Artifact's golden cog. A bee comes to inspect it and leaves, unimpressed." },
];
add({ id: "d_trail", title: "TRAIL MARKS TO REPAINT", pay: 16, from: 92,
  place: "The Foothill Trail and the Ranger's Lodge", hours: "8 AM–6 PM",
  slip: "VOLUNTEER WANTED · TRAIL MARKS TO REPAINT, THREE OF THEM · PAINT AND BRUSHES IN THE BOX ON THE LODGE PORCH · SIGN THE HUT BOOK BEFORE AND AFTER · NAME, BOOTS, DESTINATION · 16 SC · C. DUNNE, RANGER. A rubber stamp of a pine tree, slightly smudged.",
  cards: ["Disgruntled Forest Warden", "Foresta, the Guard", "Expedition", "Trample Sounds in the Forest", "Legendary Explorer Dajan"],
  give: [{ item: "Waterproof Map Case" }, { pack: "random" }],
  site: [
    ...MARKS.map((k, i) => ({ stage: 0, key: "mk" + i, map: k.map, tx: k.tx, ty: k.ty, label: k.label, when: AND((s) => !BIT("d_trail_m", i)(s), IN("08:00", "18:00")), scene: "job_d_mark_" + i })),
    { stage: 1, map: "foothills", tx: 20, ty: 22, lid: "w_ranger_lodge", label: "Sign the hut book at the Ranger's Lodge", when: IN("08:00", "20:00"), scene: "job_d_trail_done" }],
  status: (s) => J.stage(s, "d_trail") === 0 ? "Repaint the three trail marks on the Foothill Trail (" + [0, 1, 2].filter(i => BIT("d_trail_m", i)(s)).length + " of 3)." : "Sign the hut book at the Ranger's Lodge." });
MARKS.forEach((k, i) => scene("job_d_mark_" + i, { steps: [
  N(k.text), SETBIT("d_trail_m", i),
  { run: (s) => { if (V(s, "d_trail_m") === 7) J.setStage(s, "d_trail", 1); } },
  { time: 25 }
] }));
scene("job_d_trail_done", { steps: [
  N("On the lodge porch the hut book lies open. A bearded man in a green ranger's sweater is asleep in a chair beside it, a rubber stamp on a string round his neck rising and falling with each breath."),
  N("You sign the book: name, boots, destination. Under 'destination' you write 'back to the Academy, via three trail marks'. The ranger opens one eye."),
  N("He reads the line, nods, and stamps the page beside your name with the pine tree. Then he stamps the back of your hand, too, as if that were also procedure, and goes back to sleep."),
  N("On the porch table, weighted with a pine cone: an envelope with sixteen coins, a waterproof map case, a pack, and a card, and a note: 'For the painter. Thank you for writing where you were going. — C.D.'"),
  ...J.PAY("d_trail")
] });

// ═══════════════ Tag 92 · Linnea (nur Zettel): Karten im Fluss ═══════════════
const RIV = [
  { map: "river_run", tx: 24, ty: 39, label: "Fish cards out of the stream by the jetty", text: "From the angler's planks, with the landing net from the hut, you fish three cards out of the eddy. Each is in a waterproof sleeve. Somebody upstream sleeves their cards properly." },
  { map: "river_run", tx: 12, ty: 43, label: "Check the shallows by the rowboat", text: "By the rowboat on the west bank, two more cards have washed into the reeds, and a waterlogged deck box with initials burned into the lid: T.W." },
];
add({ id: "d_river", title: "CARDS IN THE RIVER", pay: 15, from: 92,
  place: "The River Run, and Linnea's hut by the anglers' jetty", hours: "river 7 AM–6 PM; hut 5–9 PM",
  slip: "CARDS IN THE RIVER · THEY COME DOWN FROM THE FALLS EVERY FEW DAYS · I CATCH THEM INSTEAD OF FISH · WANTED: SOMEBODY TO NET THE REST AND DRY THEM · 15 SC · L. HOLT, THE HUT. Two hands are drawn in the corner, held a long way apart.",
  cards: ["Mountain Tear River", "Water Golem", "Capture Net", "Rain of Spores", "Divine Gift of Rain"],
  give: [{ item: "Rainbow Trout" }, { sleeve: "rain-singer" }],
  site: [
    ...RIV.map((k, i) => ({ stage: 0, key: "rv" + i, map: k.map, tx: k.tx, ty: k.ty, label: k.label, when: AND((s) => !BIT("d_riv_m", i)(s), IN("07:00", "18:00")), scene: "job_d_riv_" + i })),
    { stage: 1, map: "river_run", tx: 49, ty: 40, lid: "w_stone_bridge", label: "Bring the dried cards to Linnea's hut", when: IN("17:00", "21:00"), scene: "job_d_river_done" }],
  status: (s) => J.stage(s, "d_river") === 0 ? "Net the cards out of the River Run: by the anglers' jetty and in the shallows by the rowboat." : "Bring the cards to Linnea's hut by the river, 5–9 PM." });
RIV.forEach((k, i) => scene("job_d_riv_" + i, { steps: [
  N(k.text), SETBIT("d_riv_m", i),
  { run: (s) => { if (V(s, "d_riv_m") === 3) J.setStage(s, "d_river", 1); } },
  { when: (s) => V(s, "d_riv_m") === 3, text: "You lay all five cards out to dry on the warm parapet of the stone bridge. By evening they're flat, a little rippled, and perfectly playable." },
  { time: 30 }
] }));
scene("job_d_river_done", { steps: [
  N("At the angler's hut, the door is open and nobody is in. On the table: a notebook open at a page of tiny writing (BAIT: RED WORM. HOUR: 5:40. RESULT: NOTHING. ENTRY 812.) and a note, held down by a reel."),
  N("'If you have the cards, leave them in the deck box on the shelf; I'll find out whose they are. The initials T.W. come down the river every spring, and I have never once met them. — L.H.'"),
  N("'Under the box: what I owe you. The fish is from this morning. It is NOT the big one. I'll tell you about the big one some other time. It was this long.' And below that, two dots, a very long way apart."),
  { choice: [
    { text: "Put the cards in the box, in the order you found them.", steps: [N("You put them in the order you netted them, and leave a note of your own: 'Jetty: 3. Rowboat: 2.' It seems like the kind of thing she would want to know.")] },
    { text: "Write 'T.W.?' and a question mark on her notebook.", steps: [N("Under her entry you write, very small: 'T.W.? Ask at the Academy.' It's not your notebook. You suspect she won't mind.")] }
  ] },
  { time: 15 },
  ...J.PAY("d_river")
] });

// ═══════════════ Tag 99 · Barnaby (nur Zettel): ein korrektes Formular W-7 ═══════════════
add({ id: "d_w7", title: "FORM W-7 · CORRECTLY COMPLETED", pay: 20, from: 99, up: OR(DONE("d_route"), DONE("d_toll")),
  place: "Town Hall on the Market Square, then the gatehouse on the Works Road", hours: "Town Hall weekdays 9 AM–5 PM, Sat 9–noon; gatehouse 8 AM–6 PM",
  slip: "NOTICE · PERSONS WISHING TO PASS THE WORKS ROAD BARRIER MUST PRESENT FORM W-7, CORRECTLY COMPLETED · FORMS OBTAINABLE AT TOWN HALL · A GRATUITY IS OFFERED TO ANY PERSON WHO OBTAINS ONE · 20 SC · B. CREWE, GATE. Typed on a machine with a sticking 'e'.",
  cards: ["Unguarded Gate", "Defending the Gate", "Gate to the Armory", "Guard Change", "Off Duty"],
  give: [{ item: "Fine Fountain Pen" }, { pack: "random" }],
  site: [
    { stage: 0, map: "market__19", tx: 5, ty: 11, lid: "w_townhall", label: "Ask the town clerk for a Form W-7", when: OR(AND(MOFR, IN("09:00", "17:00")), AND(ON(5), IN("09:00", "12:00"))), scene: "job_d_w7_form" },
    { stage: 1, map: "works_road", tx: 45, ty: 27, lid: "w_works_gatehouse", label: "Present Form W-7 at the gatehouse", when: IN("08:00", "18:00"), scene: "job_d_w7_done" }],
  status: (s) => J.stage(s, "d_w7") === 0 ? "Get a Form W-7 from the town clerk at Town Hall." : "Present the form at the gatehouse on the Works Road (8 AM–6 PM)." });
scene("job_d_w7_form", { steps: [
  N("[[petra|The town clerk]] hears the words 'Form W-7' and stops typing. She takes off her glasses, then puts them back on, as if to see you better."),
  SAY("petra", "\"W-7. Works Road, permission to pass. Withdrawn in 1961.\" A pause. \"I have looked for a blank one for nine years. He asks everyone. Everyone comes back to me. I have never been able to give one.\""),
  N("She goes down into the archive. She is gone for forty minutes. She comes back with dust on her sleeves and a single sheet of yellowed paper, held as if it were a butterfly."),
  SAY("petra", "\"The last blank. It was in the wrong drawer. In the wrong decade.\" She fills in the date with her own pen, stamps it twice, in two colors, and signs it. \"Correctly completed. Take it to him. Please.\""),
  ...[AFF1("petra", "found the last Form W-7 with her")],
  J.STAGE("d_w7", 1), { time: 50 }
] });
scene("job_d_w7_done", { steps: [
  N("At the barrier chain on the Works Road, the hatch of the gatehouse opens. A small, neat man in a railway cap looks out, consults his watch, and says, formally, before you can speak: \"Form W-7, please. I do apologize.\""),
  N("You hand it through the hatch. He reads it. He reads it again. He takes off his cap. For a moment he cannot say anything at all."),
  N("Then he consults his watch, very carefully, and says, in a voice that isn't quite steady: \"Correctly completed. Thank you. You may pass.\" A rubber stamp comes down on the form with great precision: PASSED."),
  N("He lowers the chain for you, separately, as for every walker. You walk through. You walk back. He raises it again, and lowers it again, and you have the strong feeling that this is the happiest he has been in a long time."),
  N("Through the hatch: twenty coins in an envelope marked GRATUITY, a fountain pen 'for future forms', a sealed pack, and one card, slid out face down, very correctly."),
  { time: 30 },
  ...J.PAY("d_w7")
] });

// ═══════════════ Tag 99 · die Kalloways: das Net Green Invitational ═══════════════
add({ id: "d_invitational", title: "THE NET GREEN INVITATIONAL", by: "constance", pay: 20, from: 99,
  place: "The Net Green, Fishermen's Row", hours: "Saturday, 9 AM–4 PM",
  slip: "THE NET GREEN INVITATIONAL · BY INVITATION ONLY · THIS IS THE INVITATION · TWO GAMES, TWO SISTERS · NO MAYORS · NO MARQUEES · 20 SC AND SHORTBREAD · A., B. & C. KALLOWAY. Three different signatures, each crowding the others.",
  cards: ["Crimson Web", "Spider Hive", "Box Spider", "Brain Spider", "Cute Spider", "Spider Silk Bridge"],
  give: [{ item: "Shortbread Tin" }, { sleeve: "spider-nest" }, { clothes: "kalloway_gansey", name: "A Kalloway gansey, knitted in the island pattern" }, { clothes: "shoes_plimsolls", name: "Net Green Invitational plimsolls" }],
  site: [{ map: "fishers_row", tx: 30, ty: 34, lid: "w_net_green", label: "Play in the Net Green Invitational", when: AND(ON(5), IN("09:00", "16:00")) }],
  scene: "job_d_invitational", status: () => "The Net Green on Fishermen's Row, Saturday, 9 AM–4 PM." });
scene("job_d_invitational", { steps: [
  N("On the Net Green a fish box has been turned into a card table, with a tablecloth. Three folding stools on one side, one on the other. [[ada|The sister in blue]] is keeping score on a slate."),
  SAY("ada", "\"Two games. Bess first, because she can't wait. Then Constance, because she can.\""),
  SAY("bess", "\"Spiders, dear. All of them. Don't take it personally when they eat you.\""),
  { duel: "d_inv_bess", opponent: "bess", opponentName: "Bess Kalloway", mustWin: false,
    onWin: [SAY("bess", "\"Well! Ate my spiders! Ada, write that down, nobody will believe it.\""), { add: { d_inv: 1 } }],
    onLose: [SAY("bess", "\"Eaten! I did warn you.\" She pats your hand with enormous satisfaction.")] },
  N("Constance takes the stool across from you. She doesn't say anything. She shuffles once, very precisely, and waits."),
  { duel: "d_inv_con", opponent: "constance", opponentName: "Constance Kalloway", mustWin: false,
    onWin: [SAY("constance", "\"Good.\" One word. Ada drops the chalk."), { add: { d_inv: 1 } }, AFF1("constance", "beat her at her own table")],
    onLose: [SAY("constance", "\"Close.\" From Constance, a compliment of the highest order.")] },
  { when: (s) => V(s, "d_inv") >= 2, say: "ada", text: "\"Both! Both of them! The Invitational champion! I'll get the shortbread. The GOOD shortbread.\"" },
  { when: (s) => V(s, "d_inv") < 2, say: "ada", text: "\"A respectable showing. Nobody's ever won it. Nobody's ever been invited before.\"" },
  { set: { d_inv: 0 } },
  { time: 180 },
  SAY("constance", "\"Twenty. A tin of shortbread. A sleeve with spiders on it, because Bess insisted. A card from the tackle box. And a gansey.\""),
  SAY("bess", "\"We knitted it in the evenings. Three of us, one each sleeve and the body by turns. It's the island pattern. Only family wears the island pattern.\""),
  SAY("ada", "\"And you.\""),
  AFF1("bess", "played in the Invitational"), AFF1("ada", "played in the Invitational"),
  ...J.PAY("d_invitational")
] });

// ═══════════════ Tag 106 · Captain Stroud: ein Deck für den neuen Decksmann ═══════════════
const DECKS = [
  ["Sea monsters and the deep. Something to make him feel at home.", ["Deepsea Primordium", "Deepsea Monstrosity", "Call of the Deepsea", "Greatmaw Shark"]],
  ["Race boats. Fast and loud, like the ferry on a good day.", ["Whale Race Boat", "Frog Race Boat", "Snake Race Boat", "Race Boat Captain"]],
  ["Guardians. Steady, patient, never leaving their post.", ["Guard Duty", "Boris, the Guardian of Blackport", "Guardian Angel", "Defending the Gate"]],
];
add({ id: "d_deckhand", title: "A DECK FOR THE NEW DECKHAND", by: "abel", pay: 18, from: 106,
  place: "The Academy Ferry Dock", hours: "ferry days (Wed & Sat), 9:30 AM–noon",
  slip: "A DECK WANTED FOR MY NEW DECKHAND · NEVER PLAYED · LONG CROSSINGS · BUILD IT FROM THE CRATE IN THE WHEELHOUSE · 18 SC · CAPT. A. STROUD. In the corner: \"Joke number four on request.\"",
  cards: ["Whale Race Boat", "Pinta, the Singing Ship"],
  give: [{ pack: "random" }, { item: "Whittled Cribbage Peg" }, { clothes: "captain_hat", name: "Captain Stroud's old cap" }],
  site: [{ map: "gate", tx: 39, ty: 33, lid: "ferry_dock", label: "Build a deck for Captain Stroud's deckhand", when: AND(ON(2, 5), IN("09:30", "12:00")) }],
  scene: "job_d_deckhand", status: () => "The Academy Ferry Dock, Wednesday or Saturday, 9:30 AM–noon." });
scene("job_d_deckhand", { steps: [
  N("The ferry is tied up and unloaded. [[abel|The ferry captain]] waves you up the gangway and into the wheelhouse, where a crate of loose cards sits under the chart table."),
  SAY("abel", "\"Morning! Head count: one. New deckhand starts Monday. Quiet lad, never played. Long crossings, long evenings. Build him something he can grow into.\""),
  N("The crate is everything that has been left on the ferry in twenty-two years: a sea of Commons and the odd surprise. You sort for an hour, then lay out three piles."),
  { prompt: "Which deck do you build him?", choice: DECKS.map(([t, cards], i) => ({ text: t, steps: [
    SAY("abel", i === 0 ? "\"Monsters from the deep! He's from a fishing town; he'll love it. And he'll respect the sea.\"" : i === 1 ? "\"Ha! Fast and loud. That's joke number two, that is. Not really. He'll love it.\"" : "\"Guardians.\" He nods slowly. \"Somebody who doesn't leave his post. That's what I'd want, at his age.\""),
    { time: 60 },
    SAY("abel", "\"Eighteen. A pack from the lost property, nobody's claimed it. A cribbage peg I whittled on the night crossing. And a card from your own pile; you built it, you've earned one.\""),
    ...J.PAY("d_deckhand", { cards })] })) },
  AFF1("abel", "built a deck for his deckhand")
] });

// ═══════════════ Tag 106 · Josie: die Ligatabelle zum Semesterende ═══════════════
add({ id: "d_league", title: "LEAGUE TABLE · END OF TERM", by: "josie", pay: 20, from: 106,
  place: "The Mulligan, on the harbor", hours: "evenings 6–11 PM, not Tuesdays",
  slip: "END OF TERM · THE BACK TABLE LEAGUE · SCORESHEETS TO ADD UP, ONE DECIDER TO PLAY · NO STUDENTS WHO CAN'T ADD · 20 SC · J.H. A ring from a glass of ginger beer, very neatly placed.",
  cards: ["Barkeeper", "Waitress", "Party Crasher", "Surprise Party", "Arthor, the King of Blackport"],
  give: [{ pack: "random", n: 2 }, { sleeve: "last-round" }, { clothes: "laurel_wreath", name: "A laurel wreath from the league table" }],
  site: [{ map: "harbour__1", tx: 6, ty: 6, lid: "bar", label: "Add up the league table for Josie", when: AND((s) => DOW(s) !== 1, IN("18:00", "23:00")) }],
  scene: "job_d_league", status: () => "The Mulligan, any evening except Tuesday, 6–11 PM." });
scene("job_d_league", { steps: [
  N("[[josie|The bartender]] slides a stack of beer-stained scoresheets and a pencil across the bar, then a ginger beer, then waits."),
  SAY("josie", "\"Whole term. Every game at the back table. Add it up. Whoever's top plays me for the bar's trophy, which is a tankard with a dent in it. If it's a tie, you play me.\""),
  N("You add. Then you add again. The sheets are in twelve hands and three kinds of ink. Halfway down, you find one game recorded twice, both times as a win for the same player."),
  { choice: [
    { text: "Point it out.", steps: [ME("\"This game's on here twice.\""), SAY("josie", "\"Is it now.\" She looks across the room at a corner table, where somebody suddenly finds their drink fascinating. \"Strike one. Honest adding. Rare.\""), AFF1("josie", "caught the double entry")] },
    { text: "Count it once, quietly, and say nothing.", steps: [N("You count it once and say nothing. Josie watches you correct it, and says nothing either, which, from her, is a long conversation.")] }
  ] },
  N("With the double entry gone, it's a tie at the top. Josie raises an eyebrow, and takes her deck out from under the bar."),
  SAY("josie", "\"Tie. You play me. Rules of the back table: no talking, no apologizing.\""),
  { duel: "d_league", opponent: "josie", opponentName: "Josie Hart", mustWin: false,
    onWin: [N("The bar goes quiet. Josie looks at the board for a long moment, then puts the dented tankard in front of you, upside down, and fills it with ginger beer."), SAY("josie", "\"Beaten at my own back table. Good. Don't let it go to your head.\"")],
    onLose: [SAY("josie", "\"Close.\" She sets the tankard back on its shelf. \"Next term. Bring that again.\"")] },
  { time: 150 },
  SAY("josie", "\"Twenty for the adding. Two packs from behind the bar. A sleeve; it's called Last Round, which is a hint. And a card off the trophy shelf.\""),
  ...J.PAY("d_league")
] });

})(defineWorld, defineScene);
</script>
