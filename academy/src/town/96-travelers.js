<script>/* 96-travelers.js */
// DURCHREISENDE (Runde 7, Spielgestalter 6.12.2026): „Statt einen festen Platz zu haben, wo ein Gegner sitzt, wäre eine Reihe von Plätzen,
// wo täglich insgesamt *mindestens ein Gegner* sitzt, besser. Der Pool muss dann natürlich relativ groß sein.“
//   · POOL: 32 Reisende (je einer pro Deck der Freitags-Drafts, public/campaign/decks/academy_fnd_*.txt; Stärke = Stufe des Decks:
//     weak/mid/strong). Jeder hat Namen, Herkunft, Aussehen (Sprite tv_<id>, tools/town-sprites-kirche.js), Gepäck (Elowen beschreibt
//     Gäste nach dem Gepäck), Spruch, kleine Geschichte, Preiskarten (aus dem eigenen Deck) und einen Wiederkehr-Abstand in Tagen.
//     Dazu die eigenen Sätze (fertiger Sprechtext samt Anführungszeichen): hi (stellt sich auf der Bank vor), again (Wiedersehen),
//     yes (nimmt das Duell an), win/lose (Rowan gewinnt/verliert), bye („Enjoy the island.“), after (beim nächsten Frühstück: was
//     seit der Geschichte passiert ist; darf eine Funktion von s sein).
//   · SEATS: Bänke, Picknicktische und Hütten auf Stadt- und Außenkarten (Stellen aus world.json). Täglich deterministisch (nur vom
//     Tag abhängig, nicht vom Spielstand): 1 Reisender, an Wochenenden +1, an Fähr-/Wochenmarkttagen (Mi, Sa) +1, an Night-Market-
//     Tagen +1, an manchen Werktagen ein zweiter; höchstens 4. Der erste sitzt immer in der Stadt und hat die Nacht davor in Elowens
//     Seaview Rooms geschlafen (Frühstücksgast, 96-terraces.js). Wer da war, kommt frühestens nach seinem Abstand wieder.
//   · Ansprechen (Figur auf der Karte, Szene trav_<id>): Kennenlernen (MET tv_<id>), Herkunft und Geschichte, Duell mit dem Deck
//     des Reisenden ({ duel, opponent, deckId, opponentName, lines } wie fnd.js). Sieg: eine Karte aus seinen Preiskarten
//     (STORY.reward.card; beim ersten Sieg gegen starke Reisende Tabelle QUEST, sonst JOB). Ein Duell pro Reisendem und Tag.
//   · Frühstück in den Seaview Rooms: Szene trav_breakfast (wählt den heutigen Gast; Text, Duell, Karte im Gästebuch).
// API: STORY.travelers = { POOL, SEATS, today(s|day) → [{ id, seat, from, to }], guest(s) → id | null, where(s) → [{ id, label }], byId }.
// Zustand: s.vars.tv_d_<id> = Tag des letzten Duells, s.vars.tv_w_<id> = Siege, s.vars.tv_bf_<id> = Tag des Frühstücks,
//   s.vars.sv_book = Liste der Frühstücksgäste (Gästebuch). Flags: met_tv_<id>, tv_story_<id> (Geschichte gehört),
//   tv_after_<id> (Nachsatz gehört). s.vars.sv_bf_n = Zahl der Frühstücke mit Gast (Elowens Sätze: das erste Mal voll, dann vier Fassungen).
// Keine Gegenstände. Die Reisenden stehen in W.cast, DATA.px und DATA.alias, NICHT in DATA.people (das Personen-Fenster bleibt
// den Inselleuten vorbehalten).
(function (world, scene) {
const W = STORY.world, L = W.locations;
const T = STORY.town8 || {};
const OUTSIDE = T.OUTSIDE || (() => false);
const N = (text, o) => Object.assign({ text }, o || {});
const ME = (text) => ({ say: "rowan", text });

// ── Der Pool ── tier: weak/mid/strong; gap: Tage bis zur nächsten Durchreise
const POOL = [
  { id: "hendrik", name: "Hendrik Vos", first: "Hendrik", alias: "Man in a bowler hat", from: "Dunmere, on the mainland", tier: "weak", deck: "fnd_weak_02", gap: 9,
    look: "A neat old man in a gray suit and a bowler hat, a ledger under one arm, sitting very upright as if the bench might audit him.",
    bag: "a cardboard suitcase tied shut with a belt", line: "Everything balances in the end. Usually in my favor.",
    story: ["I was a tax inspector for forty-one years. In 1979 they sent me here to audit the lighthouse fund.", "The books were perfect and the keeper gave me fish. I have come back to see whether the light is still on. It is. I find that very satisfying."],
    prize: ["Goldify", "Golden Ladybug", "Magic Topaz"],
    hi: "\"Passing through, with a receipt. Hendrik Vos, from Dunmere, on the mainland.\"",
    again: "\"You again. Good. I had you down as recurring.\"",
    yes: "\"Very well. I should declare that I am not good. I believe in declaring things.\"",
    win: "\"A loss. Properly documented.\" He enters it in the ledger, then slides a card across with one finger. \"And your refund.\"",
    lose: "\"I appear to be in profit.\" He checks it twice, to be fair to you. \"Do keep the paperwork.\"",
    bye: "\"I am enjoying it within reason. Thank you.\"",
    after: "\"I went up to the light again. The keeper is a different man now. He also gave me fish. It must be in the accounts somewhere.\"" },
  { id: "meena", name: "Meena Rao", first: "Meena", alias: "Woman with a bow case", from: "Calder", tier: "weak", deck: "fnd_weak_03", gap: 8,
    look: "A young woman in a green windbreaker with a long bow case slung across her back and a map that has clearly been rained on.",
    bag: "a bow case and a sock full of arrows", line: "Aim small, miss small. Or, in my case, miss medium.",
    story: ["Archery club. We were meant to walk the coast path together, all six of us.", "The other five took the bus. I took the ferry by mistake. Honestly? Best mistake of the summer."],
    prize: ["Flame Arrow", "Light Ball", "Healing Melody"],
    hi: "\"Visiting by accident. Meena Rao, from Calder.\"",
    again: "\"Hey, you! I aimed for you this time and everything.\"",
    yes: "\"Oh! Yes. I should warn you, I mostly hit things near the thing.\"",
    win: "\"Bullseye. Yours, not mine.\" She digs a card out of the sock with the arrows. \"It's only a little bent.\"",
    lose: "\"I hit it? I HIT it.\" She looks behind her, as if someone else might have. \"Nobody from the club is ever going to believe me.\"",
    bye: "\"I am! I've only been lost twice today.\"",
    after: "\"The other five finally finished the coast path. It rained on all of them. I sent them a picture of my ferry ticket.\"" },
  { id: "bertil", name: "Bertil Ahlgren", first: "Bertil", alias: "Man with a sketchbook", from: "Norrvik", tier: "weak", deck: "fnd_weak_04", gap: 10,
    look: "A round man in a flat cap and a brown vest, flour-pale eyebrows, a sketchbook open on his knee full of windmills.",
    bag: "a rucksack with a folding stool strapped to it", line: "Every mill has a voice. Yours squeaks.",
    story: ["I draw windmills. I have drawn three hundred and twelve. Your island has one, behind the town, and it is a very good one.", (s) => (s.flags || {}).mill_fixed
      ? "They tell me its sails were tied off until a student carried a bearing up the hill. I came to draw a mill holding its breath, and I am too late. I have never been so pleased to be too late."
      : "Its sails are tied off. A mill with its sails tied is a mill holding its breath. I would like to hear it breathe out before I die."],
    prize: ["Philosopher's Stone", "Grand Feast", "Plant Golem"],
    hi: "\"Visiting the windmill. The rest of the island came with it. Bertil Ahlgren, from Norrvik.\"",
    again: "\"Ah, it's you. I drew you on the back of number three hundred and nine. You came out quite like a mill.\"",
    yes: "\"A game? Yes, why not. I play the way I draw. Slowly, and with a lot of erasing.\"",
    win: "\"Well turned.\" He looks at the sketchbook, looks tempted, and gives you a card instead. \"The mills stay with me. This you can have.\"",
    lose: "\"I won? By accident, I think. The wind was behind me.\" He writes the date in the corner of his page.",
    bye: "\"Oh, I do. It has a mill.\"",
    after: (s) => (s.flags || {}).mill_fixed
      ? "\"She breathes. I stood under the sails for an hour with the pencil in my hand and did not draw a line. Three hundred and thirteen can wait.\""
      : "\"The sails are still tied. I have drawn them from the north side as well, so that I can say I tried everything except a ladder.\"" },
  { id: "cyril", name: "Cyril Pell", first: "Cyril", alias: "Man in a deerstalker", from: "Bramford", tier: "weak", deck: "fnd_weak_05", gap: 11,
    look: "A thin man in a checked coat and a deerstalker, writing in a notebook and glancing up at everyone who passes, narrowly.",
    bag: "a carpetbag that clicks when it is set down; there is a typewriter in it", line: "Everyone is a suspect. Especially the gulls.",
    story: ["I write detective novels. Eleven so far. None published. My detective is a retired lighthouse keeper.", "I came to find out how a real lighthouse keeper talks. He told me to get off his steps. It is going straight into chapter one."],
    prize: ["Wanted Poster", "Telekinesis", "Crystal Well"],
    hi: "\"Visiting. Allegedly. Cyril Pell, from Bramford. Write that down. No, I will.\"",
    again: "\"You. Returned to the scene. They always do.\"",
    yes: "\"A duel.\" He makes a note. \"The suspect agreed readily. Too readily.\"",
    win: "\"So it was you all along.\" He hands over a card as if it were evidence. \"I should have seen it by chapter three.\"",
    lose: "\"Case closed?\" He sounds appalled. \"It's never closed. Nobody will believe this ending.\"",
    bye: "\"'Enjoy,' said the stranger.\" The pencil is already moving. \"Good line. Suspicious, but good.\"",
    after: "\"The keeper threw me off his steps a second time. Different words, too. That's chapter two. I may have to come back for the rest of the book.\"" },
  { id: "mei", name: "Mei Okada-Ross", first: "Mei", alias: "Woman in a yellow raincoat", from: "Port Ellery", tier: "weak", deck: "fnd_weak_06", gap: 8,
    look: "A small woman in a yellow raincoat with a rolled kite under one arm, watching the clouds the way other people watch traffic.",
    bag: "a long tube of kite spars and one sensible shoe bag", line: "Wind's from the west. Good. The west is honest.",
    story: ["I make kites. Not toys. Kites that lift a camera, or a person, if the person is small and brave.", "The wind on this island comes round the headland in two pieces. I've never seen that. I may stay a week. I may stay a year."],
    prize: ["Heart of Ice", "Doom Clock", "Spider Silk Bridge"],
    hi: "\"Visiting the wind. Mei Okada-Ross, from Port Ellery.\"",
    again: "\"There you are. The wind said somebody would turn up. It wasn't specific.\"",
    yes: "\"All right. Quickly, though, before the good gusts are gone. I'm not much of a player.\"",
    win: "\"Down it comes.\" She weighs a card on one finger before she hands it to you. \"Good balance, this one. It would almost fly.\"",
    lose: "\"Oh! It stayed up.\" She looks at her own board the way she looks at clouds. \"They don't usually stay up.\"",
    bye: "\"I am. There's a lot of sky here for such a small place.\"",
    after: "\"I got both halves of that wind into one kite. For about a minute. Then each half wanted it, and now I have two kites.\"" },
  { id: "juniper", name: "Juniper Oakes", first: "Juniper", alias: "Woman in a straw hat", from: "Fernley", tier: "weak", deck: "fnd_weak_07", gap: 9,
    look: "A woman in a straw hat and a green dress with grass-stained knees and field glasses round her neck.",
    bag: "a flower press and two jam jars of soil", line: "Don't step there. No, there either. Just float.",
    story: ["Botanist. There's a fern on this island that nobody has drawn since 1902. I have drawn it twice since breakfast.", "The jam jars are soil from the jungle edge. Customs will have opinions. Customs always have opinions."],
    prize: ["Golden Bananas", "Cute Phoenix", "Whale Race Boat"],
    hi: "\"Visiting the ferns. Juniper Oakes, from Fernley. Yes, I know.\"",
    again: "\"Oh, hello! Wonderful. Mind the moss. Sorry, I say that to everyone.\"",
    yes: "\"A game? Lovely. I warn you, I get attached to the little ones and forget to attack with them.\"",
    win: "\"Well, that's me composted.\" She shakes a card out of the flower press, perfectly flat. \"There. Pressed it myself.\"",
    lose: "\"Did I? Goodness. It must be the soil.\"",
    bye: "\"I am, thank you. I've only looked at the top of it so far. Next I'm going to look underneath.\"",
    after: "\"Customs did have opinions. The officer weighed both jars, twice, and asked what the fern was called. So I told her. She's written it down as cargo.\"" },
  { id: "quentin", name: "Quentin Fenwick", first: "Quentin", alias: "Man in a starry waistcoat", from: "Harrowgate", tier: "weak", deck: "fnd_weak_10", gap: 10,
    look: "A man with a waxed mustache in a plum waistcoat with too many pockets; a coin walks across his knuckles and back again.",
    bag: "a trunk painted with stars, locked with three padlocks", line: "Pick a card. No, not that one. The other one. Perfect.",
    story: ["Children's parties. The Great Fenwick. I pull rabbits out of hats, although these days the rabbit is mostly a sock.", "I'm between bookings. That is a magician's way of saying nobody on the mainland turned five this week."],
    prize: ["Clone", "Super Fan", "Nerdy Cheese"],
    hi: "\"Visiting, vanishing, visiting.\" The coin disappears and comes back. \"Quentin Fenwick, from Harrowgate.\"",
    again: "\"And for my next trick, the same person, twice.\" He bows from the waist up.",
    yes: "\"With pleasure. I promise there is nothing up my sleeve. I've looked. It's very disappointing.\"",
    win: "\"Is this your card?\" It wasn't. It is now. \"Well played. I'd clap, but I'd drop the coin.\"",
    lose: "\"Ta-da?\" He seems as surprised as you are. \"Usually that's the part where the sock falls out.\"",
    bye: "\"Enormously. I've had it up my sleeve all day.\"",
    after: "\"I got a booking. Here, on the island. A little girl's birthday, and she asked me how the sock breathes. I have never been asked a better question.\"" },
  { id: "rufus", name: "Rufus Garland", first: "Rufus", alias: "Bearded man in a tabard", from: "Castle Dunmarrow", tier: "weak", deck: "fnd_weak_12", gap: 12,
    look: "A big red-bearded man in a blue-and-gold tabard over a fleece, a wooden sword through his belt.",
    bag: "a hockey bag that holds a whole suit of mail", line: "Have at thee! ...Sorry. Habit.",
    story: ["Reenactment. Weekends I'm a knight of the Dunmarrow muster. Weekdays I fix photocopiers.", "We're short of a dragon for the autumn fair. I came to see if your island had one. Your volcano will do, in a pinch."],
    prize: ["Victory Phoenix Cannon", "Cottage at the Forest's Edge", "Spearman"],
    hi: "\"Visiting, good traveler! Rufus Garland, of Castle Dunmarrow. There's no castle. There's a parking lot where it was.\"",
    again: "\"Well met a second time!\" He lowers his voice. \"Or a third. I lose count in the helmet.\"",
    yes: "\"I accept thy challenge! I'm not very good. That's not a knight thing, that's a me thing.\"",
    win: "\"Slain!\" He dies for quite a long time, then opens one eye and holds out a card. \"Take it, victor. My knees are getting cold.\"",
    lose: "\"Victory! For Dunmarrow!\" Somewhere a gull takes off. \"Sorry. Sorry. Nobody ever lets me do that part.\"",
    bye: "\"I shall! I mean, I am. It's great.\"",
    after: "\"They said no to the volcano. Too far to bring the horses. We're building the dragon out of two photocopiers and a green sheet. It has a working paper tray.\"" },
  { id: "odile", name: "Odile Ferrante", first: "Odile", alias: "Woman in a lab coat", from: "Lucca", tier: "weak", deck: "fnd_weak_13", gap: 9,
    look: "A woman with a dark bun and black glasses, still wearing a white lab coat as if she forgot to take it off at the airport.",
    bag: "a hard case of tuning forks and a single good dress", line: "Everything vibrates. Some of it in tune.",
    story: ["Physics teacher, on sabbatical. I'm measuring the bells of every church on the coast.", "Yours rings a quarter-tone flat. I haven't told the sexton. I think he knows. I think he likes it."],
    prize: ["Iterative Testing", "Mysterious Core", "Heal"],
    hi: "\"Visiting the bells. Odile Ferrante, from Lucca. I also have a dress, in case there is a concert.\"",
    again: "\"You again. Good. A result is only a result if you can repeat it.\"",
    yes: "\"Yes. I know the theory very well. In practice, please expect noise.\"",
    win: "\"Consistent with my hypothesis, which was that I would lose.\" She gives you a card. \"The sample. Please don't drop it.\"",
    lose: "\"That cannot be right.\" She counts again. \"No. It is right. How strange. I will need a second trial.\"",
    bye: "\"I am. It hums in B-flat, did you know?\"",
    after: "\"I told the sexton about the quarter-tone, in the end. He said he tells the vicar so every Sunday, and went on sweeping.\"" },
  { id: "kasimir", name: "Kasimir Strand", first: "Kasimir", alias: "Man in a wetsuit", from: "Skarhamn", tier: "weak", deck: "fnd_weak_14", gap: 8,
    look: "A pale blond man with his wetsuit rolled down to the waist and a towel around his neck like a scarf, dripping slightly.",
    bag: "a mesh bag of fins and a tank he keeps in the yard", line: "Down there it's quiet. Up here everyone talks.",
    story: ["Wreck diver. There's a trawler on the point and a brig on the reef, and the brig is two hundred years older.", "I don't take anything. I look, and I count the fish that live in it now. Wrecks make the best houses."],
    prize: ["Splashy Slime", "Slippery Narw", "Deepsea Bats"],
    hi: "\"Visiting. Mostly from underneath. Kasimir Strand, from Skarhamn.\"",
    again: "\"Ah. You again. I come up for air, and here you are.\"",
    yes: "\"All right. I hold my breath when I think, so don't worry if I go quiet.\"",
    win: "\"You took me down.\" He wrings out the end of his towel and finds you a card, dry, in a bag inside a bag. \"Fair salvage.\"",
    lose: "\"I won?\" He blinks, slowly. \"Must be the pressure. Or the lack of it.\"",
    bye: "\"I do. Both halves of it.\"",
    after: "\"I went back down to the brig. There's an octopus in the captain's cabin now. It has moved the furniture.\" A pause. \"It was better before, but I didn't say so.\"" },
  { id: "winifred", name: "Winifred Pease", first: "Winifred", alias: "Woman with a walking staff", from: "Wells-under-Edge", tier: "weak", deck: "fnd_weak_15", gap: 12,
    look: "A gray-haired woman in a brown coat with a scallop shell pinned to her hat and a walking staff taller than she is.",
    bag: "a rucksack with a scallop shell sewn on the flap", line: "Every road is a pilgrimage if your feet hurt enough.",
    story: ["I walk to chapels. Every chapel on every coast, one a day, since my husband died. He'd have hated it. He hated walking.", "There's one at the bay no bigger than a boat shed, with a candle always lit. I sat with it an hour. I told it about him."],
    prize: ["Expedition", "Guardian Angel", "Stoneskin"],
    hi: "\"Walking through, dear, not visiting. Winifred Pease, from Wells-under-Edge.\"",
    again: "\"Oh, good. A face I know. At my age the road runs short of them.\"",
    yes: "\"Cards? Go on, then. My feet could do with a long game.\"",
    win: "\"Beaten by a mile, and I know what a mile is.\" She finds a card in the rucksack, under the socks. \"There you are. Clean socks, I promise.\"",
    lose: "\"Did I win? My husband would be furious. He always said I played cards as if I were feeding ducks.\"",
    bye: "\"I am, dear. Uphill and down.\"",
    after: "\"I went back to the little one at the bay. Somebody had put a second candle next to the first. I never found out who. I don't think I want to.\"" },
  { id: "matthias", name: "Matthias Krell", first: "Matthias", alias: "Man with a violin case", from: "Kreuzheim", tier: "mid", deck: "fnd_mid_01", gap: 10,
    look: "A lean man with a trimmed brown beard in a corduroy jacket, a violin case worn on his back like a rucksack.",
    bag: "a violin case with no violin in it, only spare strings and a tin of rosin", line: "Everything can be repaired. Some things just shouldn't be.",
    story: ["I repair violins. The case is empty because the violin I came for is in your church, inside the organ loft, in pieces.", "The vicar found it in a cupboard. Somebody's grandfather's. I said I'd look. I looked. I've been looking for two days."],
    prize: ["Harpyformer Choir", "Frost Rune", "Coffee"],
    hi: "\"Working, actually. Matthias Krell, from Kreuzheim. The island is what I look at while the glue dries.\"",
    again: "\"You're back. Good. Things that come back can usually be mended.\"",
    yes: "\"Gladly. My hands need something to do that can't crack.\"",
    win: "\"Clean work. No visible joins.\" He takes a card out of the rosin tin and blows the dust off it. \"For you.\"",
    lose: "\"That one held together. I wasn't sure it would.\"",
    bye: "\"I do. It creaks nicely.\"",
    after: "\"It has a neck again, and a back. No voice yet. The vicar comes up to the loft every evening, stands there, and doesn't ask. I have never been so politely rushed.\"" },
  { id: "peg", name: "Peg Doyle", first: "Peg", alias: "Skipper in a striped jersey", from: "Kinsale", tier: "mid", deck: "fnd_mid_02", gap: 11,
    look: "A leathery woman in a striped jersey and a navy skipper's cap, with a laugh you can hear before you see her.",
    bag: "a duffel bag that smells of diesel and oranges", line: "Wind's free. Everything else costs money.",
    story: ["Forty-foot ketch, the Saucy Gannet, moored off the breakwater. I've sailed her round three times. Round what? Everything.", "Your harbormaster charged me for a berth I'm not using. I paid her in oranges. She weighed them. That's my kind of town."],
    prize: ["Treasure Hunter's Backpack", "Shooting Star", "Golden Apple"],
    hi: "\"Visiting? I'm parked! Peg Doyle, from Kinsale.\"",
    again: "\"Ha! You again! Small island. I've had bigger anchors.\"",
    yes: "\"Now you're talking! Winner gets a card, loser gets to complain about the wind.\"",
    win: "\"Sunk! With all hands!\" She laughs loud enough to move a gull, and slaps a card into your palm. It smells of oranges.",
    lose: "\"And THAT is how you come about! Don't sulk, kid. Everybody hits a sandbar.\"",
    bye: "\"It's an island! What's not to enjoy? It's mostly shore!\"",
    after: "\"Your harbormaster wrote me a receipt. For the oranges. Twelve, one bruised. I've had it framed, it's over the bunk.\"" },
  { id: "zsofia", name: "Zsófia Várkonyi", first: "Zsófia", alias: "Woman with a tripod", from: "Pécs", tier: "mid", deck: "fnd_mid_03", gap: 10,
    look: "A tall woman with long black hair in a long dark coat, a telescope tripod over one shoulder like a rifle.",
    bag: "a tripod, a thermos and a star chart folded into eighths", line: "Clouds are just the sky being shy.",
    story: ["Astronomer. Amateur, which means I do it for love and nobody pays me.", "Your old observatory up the hill is closed. I sat outside it all night anyway. The sky doesn't care whether the door is locked."],
    prize: ["Magic Sapphire", "Gathering Storm", "Tea"],
    hi: "\"Visiting the dark. You have very good dark here. Zsófia Várkonyi, from Pécs.\"",
    again: "\"You again. How nice. Most things I look at take years to come around.\"",
    yes: "\"Yes. The sky is no use before nine anyway.\"",
    win: "\"Eclipsed,\" she says, quite calmly, and hands you a card out of the folds of the star chart. \"It happens. It passes.\"",
    lose: "\"That was luck. Astronomers are allowed luck. We call it a clear night.\"",
    bye: "\"I will, once it gets dark.\"",
    after: "\"I sat outside your observatory again. This time I brought a cushion. Four hours on the step, and Saturn the whole time. Nobody with a key has ever seen it better.\"" },
  { id: "cuthbert", name: "Brother Cuthbert", first: "Brother Cuthbert", alias: "Monk in a brown habit", from: "a priory on the mainland", tier: "mid", deck: "fnd_mid_04", gap: 14,
    look: "A bald, smiling monk in a brown habit with a white cord, sandals and very dusty feet.",
    bag: "a cloth bag with a loaf, a breviary and a deck of cards in a tin", line: "Blessed are the meek. They get the last draw.",
    story: ["I'm walking the island's three chapels. The Prior said it would do me good. I think he wanted a quiet week.", "Your vicar gave me tea and played the organ at me for an hour. I've never been so thoroughly welcomed."],
    prize: ["Golden Ankh", "Guardian Angel", "Cure"],
    hi: "\"Visiting, by the grace of the Prior. Brother Cuthbert. A small priory, on the mainland. You wouldn't have heard us; we're quiet.\"",
    again: "\"Ah, a friend! I said a prayer for your deck. I can't promise it was the right kind.\"",
    yes: "\"I'd be delighted. I'll ask forgiveness for the gloating in advance. It saves time.\"",
    win: "\"Pride goeth,\" says Brother Cuthbert cheerfully, \"and there it went.\" He gives you a card out of the tin. \"Take it. We're not supposed to own things.\"",
    lose: "\"Oh, dear. I enjoyed that far too much. That's a week without jam.\"",
    bye: "\"I am, and I shall have to confess how much.\"",
    after: "\"The Prior wrote back. He says if the walking is doing me so much good, I must stay away as long as I like. He underlined 'as long'.\"" },
  { id: "lotte", name: "Lotte Hazelaar", first: "Lotte", alias: "Woman with pencils in every pocket", from: "Leiden", tier: "mid", deck: "fnd_mid_07", gap: 9,
    look: "A brisk woman in a mustard cardigan with a pencil in every pocket, sketching rules on a napkin.",
    bag: "a crate of hand-drawn prototype boxes, each labeled DO NOT SHUFFLE", line: "That's a fun rule. Let's break it.",
    story: ["I design board games. I'm testing one about lighthouses on anyone who sits still for twenty minutes.", "So far your town has broken it in four different ways. The baker found the fifth. I owe him a credit on the box."],
    prize: ["Royal Corgi", "Create Illusion", "Mysterious Core"],
    hi: "\"Visiting, and testing. Lotte Hazelaar, from Leiden. How long can you sit still?\"",
    again: "\"You! Good. A returning player. That's my favorite kind of data.\"",
    yes: "\"Yes. And if a rule annoys you, say so out loud. I collect those.\"",
    win: "\"You broke my plan in the third place. I'd have done it in the second.\" She initials a card in pencil and gives it to you. \"Winner's copy.\"",
    lose: "\"I win, but I liked your idea better. Do it again next time, one turn sooner.\"",
    bye: "\"I enjoy the bits that don't work. There's a lovely staircase that goes nowhere.\"",
    after: "\"The lighthouse game is done. The keeper can't win, he can only not lose. The baker cried. I've put his name on the box, in small letters, next to the ship.\"" },
  { id: "pascal", name: "Pascal Roux", first: "Pascal", alias: "Cook with a knife roll", from: "Lyon", tier: "mid", deck: "fnd_mid_08", gap: 10,
    look: "A dark-haired man with a thin mustache, chef's whites under a rain jacket, a knife roll tucked under his arm like a newspaper.",
    bag: "a knife roll and a cool box full of things from the fish market", line: "Salt, fire, patience. The rest is talk.",
    story: ["I'm writing a book on harbor food. Your fish market sells things I have no name for. I bought all of them.", "The woman at the noodle stall would not tell me what is in her broth. I respect her more than any chef in Lyon."],
    prize: ["Juice", "Fun-Fun Circus Elephant", "Magic Ruby"],
    hi: "\"Working, eating. It's the same thing. Pascal Roux, from Lyon.\"",
    again: "\"Ah, you. You smell of toast. Good toast. Continue.\"",
    yes: "\"Of course. But we play it properly. One does not rush a sauce.\"",
    win: "\"Overcooked. Me, not you.\" He wipes a card on his sleeve and lays it in front of you like a plate. \"Voilà.\"",
    lose: "\"You see? Patience. You turned the heat up too soon.\"",
    bye: "\"I am. I've had four lunches.\"",
    after: "\"I went back to the noodle stall nine times. On the ninth she let me stir. She still didn't tell me what. It is the happiest chapter in the book.\"" },
  { id: "dag", name: "Dag Sørvik", first: "Dag", alias: "Man in a red survival suit", from: "Tromsø", tier: "mid", deck: "fnd_mid_09", gap: 11,
    look: "A broad blond man with a full beard in a bright red survival suit, a clipboard in a plastic sleeve under his arm.",
    bag: "a waterproof box of sample jars, labeled in tiny writing", line: "Cold water. Good water. Lots of life.",
    story: ["Marine biologist. I count jellyfish. Somebody has to.", "Your reef has a kind I have only seen in drawings. I sat in the shallows for three hours to be sure. I am still a little blue."],
    prize: ["Crocodile Race Boat", "Hymn of Rebirth", "Strong Shield"],
    hi: "\"Yes. Dag Sørvik. Tromsø.\" He thinks. \"Jellyfish.\"",
    again: "\"You again. Good. Most things I count don't come back.\"",
    yes: "\"Yes. Slowly. My hands are still cold.\"",
    win: "\"Good.\" A long pause. \"Very good.\" He takes a card out of the clipboard's plastic sleeve. It is completely dry.",
    lose: "\"I won. It happens in cold water.\"",
    bye: "\"Yes.\" He looks toward the sea. \"Very much.\"",
    after: "\"I wrote to the man who made the drawings. He's ninety. He asked only one thing, what color it was. I wrote back four pages.\"" },
  { id: "linfeng", name: "Lin Feng", first: "Lin", alias: "Man with a tea chest", from: "Hangzhou", tier: "mid", deck: "fnd_mid_14", gap: 12,
    look: "A neat man in a blue jacket, a tea tin in every pocket and a lacquered chest on little wheels beside him.",
    bag: "a lacquered tea chest on wheels", line: "Sit. The water isn't ready. Neither are you.",
    story: ["I sell tea to people who think they don't like tea. It is a growing market.", "The café on Main Street bought six tins. Then the barista bought a seventh with his own money. That is how I know it's working."],
    prize: ["Tea", "Golden Apple", "Cheering Rabbit"],
    hi: "\"Traveling. Lin Feng, from Hangzhou. And this is the chest. It travels better than I do.\"",
    again: "\"You're back. Good. A second cup is always better than the first.\"",
    yes: "\"We have time for one. The leaves need it anyway.\"",
    win: "\"You waited for it. Most people pour too early.\" He takes a card from under a tea tin. \"This one has been steeping a while.\"",
    lose: "\"A little bitter? That means you'll remember it.\"",
    bye: "\"I do. It's a very good temperature.\"",
    after: "\"The barista wrote to me. He told one customer about the seventh tin, and now there's a list. Eleven names. I'm told the owner is furious, and fourth.\"" },
  { id: "hester", name: "Hester Coombe", first: "Hester", alias: "Woman with a map tube", from: "Thornbury", tier: "mid", deck: "fnd_mid_15", gap: 10,
    look: "A freckled woman with red curls in a waxed coat, a map tube on her back and ink on both thumbs.",
    bag: "a map tube and a bag of wooden survey pegs", line: "Every map is wrong. Mine are just wrong more slowly.",
    story: ["Cartographer. The last proper survey of this island is older than your Academy. Half the paths on it are now jungle.", "I put a peg by your windmill and a goat ate it. I'm leaving that in the legend."],
    prize: ["Wise Village Elder", "Refreshing Night", "Magic Amber"],
    hi: "\"Surveying. Hester Coombe, from Thornbury. Are you staying where you are? Good, I'll put you on.\"",
    again: "\"You moved. I had you forty yards west of here.\"",
    yes: "\"Go ahead. I'll get lost in the middle, I always do. It's how I find things.\"",
    win: "\"You knew the way and I didn't.\" She unrolls a map, and a card drops out of it. \"I wondered where that went. Keep it.\"",
    lose: "\"Ha! A shortcut! It's not on any map, don't ask me to find it twice.\"",
    bye: "\"I do. It's very badly drawn.\"",
    after: "\"I put in a new peg by the windmill, and a second one as a decoy. The goat ate the real one. It knows.\"" },
  { id: "heinrich", name: "Heinrich Lamm", first: "Heinrich", alias: "Old man with goggles", from: "Ulmstadt", tier: "strong", deck: "fnd_strong_03", gap: 13,
    look: "A wiry old man with goggles pushed up into wild white hair and a coat dotted with small burn marks.",
    bag: "a steamer trunk that ticks", line: "If it hasn't exploded, it isn't finished.",
    story: ["Inventor. Retired, according to my daughter. Between projects, according to me.", "I came for your volcano. I would like to boil a kettle on it. A very large kettle. The constable would like me not to."],
    prize: ["Time Bomblebee", "Soul Shard Ren", "Cute Phoenix"],
    hi: "\"Visiting! For science! Heinrich Lamm, from Ulmstadt. Is that smoke me? No. Good.\"",
    again: "\"Ha, you! Still in one piece! So am I, mostly.\"",
    yes: "\"Yes! I've rebuilt this deck four times. Twice on purpose.\"",
    win: "\"BOOM,\" he says happily, and fishes a card out of his coat. One corner is singed. \"The prototype always fails. Take it, take it.\"",
    lose: "\"It worked!\" He looks at his hands. \"It has never worked. Write down what I did!\"",
    bye: "\"Tremendously! Nobody has confiscated anything since yesterday!\"",
    after: "\"I boiled an egg on the volcano. Just the one. Four minutes. The constable ate half and said she had seen nothing.\"" },
  { id: "rosa", name: "Rosa Valli", first: "Rosa", alias: "Woman in a sequined top", from: "a winter circus in Varne", tier: "strong", deck: "fnd_strong_04", gap: 11,
    look: "A wiry woman with a tight black bun and a sequined top under a tracksuit jacket, chalk dust on her palms.",
    bag: "a hatbox full of chalk and a rope ladder", line: "Don't look down. Down is where the floor is.",
    story: ["Trapeze. Winters in Varne, summers wherever the big top goes. This summer it went bankrupt.", "So I'm on holiday. I don't know how to do holiday. I climbed your bell tower's drainpipe this morning out of pure nerves. The vicar waved."],
    prize: ["Treasure Chest", "Hell Fox", "Pinaxolotl"],
    hi: "\"I'm on vacation. People keep telling me that's what this is. Rosa Valli, from a winter circus in Varne.\"",
    again: "\"You. Good. Give me something to do.\"",
    yes: "\"Yes. Please. I've been sitting down for an hour and I can feel it in my teeth.\"",
    win: "\"You caught me. That's rare.\" She flicks a card to you, end over end, and nods when you don't drop it.",
    lose: "\"You looked down. Somewhere in the middle. Everybody does.\"",
    bye: "\"I'm trying. I did some of it yesterday. I pulled something.\"",
    after: "\"Somebody in Varne is putting a new show together for the winter. Six acts and a net. I said I'd come without the net. They're thinking about it, and so is my mother.\"" },
  { id: "sven", name: "Sven Møller", first: "Sven", alias: "Man in an orange fleece", from: "Esbjerg", tier: "strong", deck: "fnd_strong_05", gap: 12,
    look: "A big fair-haired man with a trimmed beard in a faded orange fleece, a shark's tooth on a string at his throat.",
    bag: "a hard-shell case with a hydrophone in it", line: "Sharks are not the problem. People in boats are the problem.",
    story: ["I listen to sharks. With the hydrophone. They don't make much noise, which is why it takes so long.", "There is a big one off your headland every evening at six. Very punctual. I like her."],
    prize: ["Dragolfin", "Slippery Narw", "Icy Slime"],
    hi: "\"Listening, mostly. Sven Møller, from Esbjerg.\"",
    again: "\"I heard you coming. It's all right. I hear everyone coming.\"",
    yes: "\"Fine. I'm quiet when I play. It doesn't mean I'm losing.\"",
    win: "\"Good bite. No splash.\" He takes a card out from under the hydrophone's foam and gives it to you.",
    lose: "\"You circled too long. A shark would have gone in.\"",
    bye: "\"I do. Below the surface, especially.\"",
    after: "\"She was late. Twenty past six. I was so worried I ate my sandwich in the boat. Then two of them came by.\" He holds up two fingers, very gently. \"Two.\"" },
  { id: "nesta", name: "Nesta Llewellyn", first: "Nesta", alias: "Woman with a spanner in her bib pocket", from: "Cardiff", tier: "strong", deck: "fnd_strong_06", gap: 13,
    look: "A gray-haired woman in blue overalls with a pearl necklace, and a spanner in the bib pocket where a pen would be.",
    bag: "a toolbox she calls her handbag", line: "Everything's a machine if you're brave enough.",
    story: ["Ship's engineer. Thirty years down in the noise. Retired now, which means I fix other people's engines for biscuits.", "I've fixed the ferry's port winch, a fishing boat's bilge pump and a pram. The pram was the hardest."],
    prize: ["Future Tech Jetpack", "Diver Helmet", "Loyal Terrier"],
    hi: "\"Retired! So no, not visiting, working. Nesta Llewellyn, from Cardiff.\"",
    again: "\"You again! Nothing broken? Pity. Come here anyway.\"",
    yes: "\"Go on, then. I learned cards on top of a boiler. I've played worse hands in worse light.\"",
    win: "\"Well, you found the loose bolt.\" She hands you a card, wiped on a clean bit of rag. \"Parts and labor.\"",
    lose: "\"She runs! Always listen for the knock. You had a knock on turn three.\"",
    bye: "\"I am! Half of it rattles. It's heaven.\"",
    after: "\"The pram came back. Same wheel. Turns out the baby kicks it. I've given her a wooden spoon to chew and put a second brake on.\"" },
  { id: "celeste", name: "Celeste Morvan", first: "Celeste", alias: "Woman in a purple shawl", from: "the pier at Saltby", tier: "strong", deck: "fnd_strong_07", gap: 10,
    look: "A dark-eyed woman in a purple head shawl and a violet dress, rings on every finger and one gold tooth.",
    bag: "a velvet bag with a crystal ball wrapped in socks", line: "I see a duel in your future. I also see you losing it.",
    story: ["I read palms on the pier at Saltby. Mostly I read sunburn. Sunburn tells you a great deal.", "I come here every year to have my own fortune told. Your old woman with the gull does it. She is always right. It's infuriating."],
    prize: ["Lovely Teddy", "Grinning Cat", "Fireball"],
    hi: "\"I knew you'd ask. I always say yes. Celeste Morvan, from the pier at Saltby.\"",
    again: "\"I knew you'd come back. I say that to everyone, but sometimes it's true.\"",
    yes: "\"I've seen how this ends. I'm not telling you. It would spoil the middle.\"",
    win: "\"The cards never lie,\" she says. \"They do sulk.\" She turns one over and pushes it across to you. \"This one wants to go with you.\"",
    lose: "\"I did warn you. It was in the stars.\" It is broad daylight.",
    bye: "\"I will. I checked.\"",
    after: "\"I had it told again, by the old woman with the gull. She looked at my hand and said, 'You'll lose your umbrella.' That was all. I lost it on the way out.\"" },
  { id: "bogdan", name: "Bogdan Kasprzak", first: "Bogdan", alias: "Old man with a chess clock", from: "Kraków", tier: "strong", deck: "fnd_strong_08", gap: 12,
    look: "A gray old man with a magnificent mustache, a long red scarf and fingerless gloves, a chess clock poking out of his coat.",
    bag: "a folding board and a clock that ticks louder than any trunk", line: "Your move. It was your move ten seconds ago.",
    story: ["In Kraków I played chess for money in the park, every day it did not snow. I lost twice. Both times to children.", "Cards are better. In cards, at least the children have to shuffle."],
    prize: ["Unlikely Encounter", "Gigantisaur King Trex", "Strong Ox Headbutt"],
    hi: "\"Visiting, yes. Bogdan Kasprzak, Kraków. You took four seconds to ask.\"",
    again: "\"You're late. We had no appointment. Still.\"",
    yes: "\"Finally.\" The chess clock is already out of his coat.",
    win: "\"Mm.\" He stops the clock and looks at the board for so long that you start to worry. \"Yes. Correct.\" A card comes across, exactly square.",
    lose: "\"You thought too long about the wrong thing. I know. I watched you do it.\"",
    bye: "\"I enjoy it. Eleven minutes a day, after lunch.\"",
    after: "\"I was beaten by a child again. Here, on the island. Small, quick, very rude about my clock. That's three now. I bought her an ice cream; one must respect a system.\"" },
  { id: "tarquin", name: "Tarquin Alvarado", first: "Tarquin", alias: "Man with a huge rucksack", from: "everywhere, lately", tier: "strong", deck: "fnd_strong_09", gap: 9,
    look: "A brown-skinned man with springy curls under a rucksack taller than his head, in very good boots and very bad shorts.",
    bag: "a rucksack taller than he is, with a frying pan clipped to the side", line: "The best road is the one you didn't plan.",
    story: ["I've been traveling for eleven years. I meant to stop after one. Then there was always one more island.", "This is the first one where the ferryman asked me if I was a student. I said no. Then I thought about it all the way across."],
    prize: ["Refreshing Night", "Cute Bird", "Treasure Chest"],
    hi: "\"Visiting's a strong word. I got off. Tarquin Alvarado, from everywhere, lately.\"",
    again: "\"No way. You again! I never see anybody twice. This is great.\"",
    yes: "\"Sure. I learned this deck off a guy on a night train. He wanted it back. I think about him a lot.\"",
    win: "\"Nice. Really nice.\" He undoes nine buckles, finds the card in the tenth pocket and does up none of them. \"Here. Less to carry.\"",
    lose: "\"Ha! Eleven years of playing strangers. It had to be good for something.\"",
    bye: "\"I am. That's the problem with islands.\"",
    after: "\"I left. I got as far as the harbor on the other side, and then I came back. The ferryman didn't ask me anything this time. He just moved over.\"" },
  { id: "jem", name: "Jem Tolliver", first: "Jem", alias: "Busker with a guitar case", from: "nowhere in particular", tier: "strong", deck: "fnd_strong_10", gap: 9,
    look: "A long-haired man in a patched red coat, a harmonica on a wire brace round his neck and a guitar case at his feet.",
    bag: "a guitar case with coins still rattling in the lining", line: "Play one for the gulls. They tip in fish.",
    story: ["I busk. Harbors, mostly. Harbor people tip better; they know what it is to wait.", "There's a girl with a guitar on Main Street who plays better than me. I told her. She said she knew. I like her a lot."],
    prize: ["Skeleton Bard", "Fun-Fun Circus Director", "Amazing Finding"],
    hi: "\"Just till the tips dry up. Jem Tolliver, from nowhere in particular.\"",
    again: "\"Hey, it's my audience!\" He looks past you. \"All of it!\"",
    yes: "\"Sure. I'll play you for a card. Or a sandwich, but then you'd have to bring the sandwich.\"",
    win: "\"And the crowd goes home happy.\" He shakes a card out of the guitar case. A few coins come with it, and he takes those back.",
    lose: "\"Thank you, thank you. I'm here till the ferry.\"",
    bye: "\"Working on it. Two gulls and a dog so far.\"",
    after: "\"That girl with the guitar taught me one of hers. Took me two days. She listened to me play it and said, 'Almost.' I've had reviews in newspapers that meant less.\"" },
  { id: "emre", name: "Emre Demir", first: "Emre", alias: "Man with safety glasses on a cord", from: "Izmir", tier: "strong", deck: "fnd_strong_12", gap: 12,
    look: "A tidy man with a short black beard in a very clean teal anorak, safety glasses hanging on a cord round his neck.",
    bag: "a cool box marked DO NOT OPEN that holds sandwiches", line: "Label everything. Especially the sandwiches.",
    story: ["Lab technician, on leave. My cousin is your pharmacist. He told me the island would rest my nerves.", "He has had me stocktaking his shelves for three days. My nerves are excellent. My back is not."],
    prize: ["Secret Lab Entrance", "Future Tech Drone", "Waitress"],
    hi: "\"On leave. Supposedly. Emre Demir, from Izmir.\"",
    again: "\"Hello again. If anybody asks, I'm resting. I've been told to look like I'm resting.\"",
    yes: "\"Yes. Sit. As long as I'm playing, my cousin can't hand me a box.\"",
    win: "\"Good result. Reproducible, I suspect.\" He sticks a small label on your sleeve and hands you a card. The label says WINNER.",
    lose: "\"That was the first thing I've won on this vacation. Thank you. I mean it.\"",
    bye: "\"I've seen the inside of a pharmacy and four hundred boxes of cough drops. The boxes are very nice.\"",
    after: "\"I labeled my cousin's shelves. All of them. Now he can't find anything, because he'd learned where everything was wrong. I've been banned from the stockroom. My back is wonderful.\"" },
  { id: "ingrid", name: "Ingrid Lindqvist", first: "Ingrid", alias: "Woman in a red down jacket", from: "Abisko", tier: "strong", deck: "fnd_strong_14", gap: 13,
    look: "A fair, wind-burned woman in a red down jacket with a yellow rope coiled over one shoulder and heavy boots.",
    bag: "an ice axe, on an island with no ice", line: "The top is optional. Coming down is not.",
    story: ["I climb mountains. Yours is a volcano, which is a mountain with a temper.", "I went up the stair as far as the signal ridge and the fog came in so thick I shook hands with a sheep. I'm going again tomorrow."],
    prize: ["Regeneration", "Muscle Training", "Golden Ladybug"],
    hi: "\"Visiting the high part. Ingrid Lindqvist, from Abisko.\"",
    again: "\"You're still here. Good. That's most of mountaineering.\"",
    yes: "\"Yes. One thing at a time, three points of contact.\"",
    win: "\"You kept going. I'd have turned back at the second ridge, and I'd have been right.\" She unclips a card from her jacket. \"Summit prize.\"",
    lose: "\"You rushed the last part. Most accidents happen on the last part.\"",
    bye: "\"I do. It has an up.\"",
    after: "\"I went up again. No fog. I stood where I could see the whole island, and the sheep was there too. It had known the way all along.\"" },
  { id: "ewan", name: "Ewan Pike", first: "Ewan", alias: "Lifeguard in red shorts", from: "Port Rhossili", tier: "strong", deck: "fnd_strong_15", gap: 10,
    look: "A sandy-haired young man in red shorts and a yellow top, a whistle on a cord and goosebumps up both arms.",
    bag: "a rescue float and nothing else", line: "Swim between the flags. Duel between the flags too.",
    story: ["Lifeguard. Off-season. My body doesn't know that; I keep counting heads on every beach I see.", "Your town beach has no flags. I've been sitting by the blue parasol all week out of pure professional anxiety."],
    prize: ["Fireshield", "Heal", "Victory Phoenix Cannon"],
    hi: "\"Visiting. Off-duty. Don't run on the... sorry. Ewan Pike, from Port Rhossili.\"",
    again: "\"Oh, good, you're back. That's everyone, then.\" He stops counting.",
    yes: "\"Okay, but not straight after eating. ...That's swimming. That's a swimming rule. Okay.\"",
    win: "\"You were in control the whole way.\" He blows the whistle, very softly, and hands you a card. \"That's the all clear.\"",
    lose: "\"You went out too far. It's fine, everybody does it once. I watched you the whole time.\"",
    bye: "\"I'm trying to. Is that kid supposed to be out that far?\" He is already standing up.",
    after: "\"The town let me put up two flags for an afternoon. My own, I brought them. Nobody swam between them. They swam everywhere else, and I've never slept better.\"" },
  { id: "ailsa", name: "Ailsa Kell", first: "Ailsa", alias: "Woman in a patched team jacket", from: "Galloway", tier: "strong", deck: "fnd_strong_16", gap: 14,
    look: "A red-haired woman with two long braids in a navy team jacket covered in patches, a deck box on a chain at her belt.",
    bag: "a deck box on a chain and a trophy wrapped in a towel", line: "I don't play for fun. I play for the face you make.",
    story: ["Touring player. Regional champion, twice. I came to see the Academy everyone talks about.", "They wouldn't let me in without a student card. So I'm playing the town instead. Your town is better than half the Academy, by the way."],
    prize: ["Glass Sword", "Homerun!", "Swellpnir, Mount of Coolness"],
    hi: "\"Touring. Ailsa Kell, from Galloway. You'll have heard of me. No? Give it an hour.\"",
    again: "\"Good, you. I was getting bored of winning.\"",
    yes: "\"Sit. And don't go easy on me, I can hear it.\"",
    win: "She doesn't say anything for a second. Then she grins, with all of it. \"THAT's the face. It was mine, this time.\" The card she gives you has been played to softness.",
    lose: "\"There it is. That face. I'd cross the sea for that, and I did.\"",
    bye: "\"I'll enjoy it when I've beaten all of it.\"",
    after: "\"I wrote to the Academy. They sent back a form. 'Purpose of visit.' I wrote: 'To win.' They've sent it back again with the box circled.\"" },
];
const BY = {}; for (const t of POOL) BY[t.id] = t;
// Geschichte (story[0]/story[1]; eine Zeile darf vom Spielstand abhängen, z. B. Bertils Mühle)
const TALE = (t, i) => typeof t.story[i] === "function" ? (s) => "\"" + t.story[i](s) + "\"" : "\"" + t.story[i] + "\"";
// Rowans Frage bei einer späteren Begegnung auf der Bank; die Antwort ist der Nachsatz (after), der auch am Frühstückstisch kommt
const ASK = {
  hendrik: "Did the lighthouse fund still balance?", meena: "Any word from the other five?", bertil: "How's the windmill?",
  cyril: "How is chapter one?", mei: "What did the wind do?", juniper: "Did you get your soil past customs?",
  quentin: "Any bookings?", rufus: "Did you find your dragon?", odile: "Did you ever tell the sexton?",
  kasimir: "Been back down to the wrecks?", winifred: "Did you go back to the chapel at the bay?", matthias: "How's the violin?",
  peg: "Still arguing with the harbor about that berth?", zsofia: "Did you get another clear night?", cuthbert: "Heard anything from the Prior?",
  lotte: "Is the lighthouse game finished?", pascal: "Did you find out what's in the broth?", dag: "Was it the jellyfish from the drawings?",
  linfeng: "Is the café still buying tea?", hester: "Did the goat leave you a peg?", heinrich: "Did you get your kettle onto the volcano?",
  rosa: "Getting any better at vacation?", sven: "Is the big one still on time?", nesta: "What are you fixing now?",
  celeste: "Did you have your fortune told?", bogdan: "Still only two losses?", tarquin: "I thought you'd left?",
  jem: "Heard any more from the girl with the guitar?", emre: "Did your cousin let you rest?", ingrid: "Did you get back up the mountain?",
  ewan: "Is the town beach still missing its flags?", ailsa: "Did the Academy let you in?" };
const BARK = {
  weak: (t) => ({ greeting: "\"" + t.line + "\"", victory: "\"I won? I won! Write that down somewhere!\"", defeat: "\"Ah well. It was worth the ferry fare.\"", heroKilled: "\"Oh dear. Oh, dear.\"" }),
  mid: (t) => ({ greeting: "\"" + t.line + "\"", victory: "\"Ha! The road provides.\"", defeat: "\"Fair and square. Good game.\"", heroKilled: "\"There goes my plan A.\"" }),
  strong: (t) => ({ greeting: "\"" + t.line + "\"", victory: "\"Good game. You'll get there.\"", defeat: "\"Well. That was worth the trip.\"", heroKilled: "\"Hm. Didn't see that coming.\"" }),
};

// ── Registrierung: Sprecher, Sprite, Bezeichnung vor dem Kennenlernen ──
for (const t of POOL) {
  const id = "tv_" + t.id;
  if (!W.cast[id]) W.cast[id] = { name: t.first, portrait: id, sprite: id, color: "#ccb799" };
  if (typeof DATA !== "undefined") {
    DATA.px = DATA.px || []; if (DATA.px.indexOf(id) < 0) DATA.px.push(id);
    DATA.alias = DATA.alias || {}; if (!DATA.alias[id]) DATA.alias[id] = t.alias;
  }
}

// ── Plätze ── [Schlüssel, Karte, x, y, Ort (STORY.world.locations), Stadt?]
const SEATS = [
  ["mainst_bench", "town_north", 40, 21, "main_street", true], ["mainst_bench_low", "town_north", 47, 32, "main_street", true],
  ["mainst_table", "town_north", 53, 38, "main_street", true], ["harbor_bench", "harbour", 30, 14, "harbor", true],
  ["harbor_bench_east", "harbour", 43, 24, "harbor", true], ["harbor_table", "harbour", 61, 16, "harbor", true],
  ["church_square", "church_hill", 36, 26, "w_church", true], ["terrace_top", "terraces", 53, 15, "w_terrace_view", true],
  ["town_beach", "terraces", 31, 42, "w_terrace_view", true], ["sea_wall", "old_lanes", 27, 13, "w_well_court", true],
  ["row_bench", "fishers_row", 42, 28, "w_net_green", true],
  ["headland_picnic", "headland", 54, 29, "w_headland_light", false], ["headland_shelter", "headland", 18, 32, "w_headland_light", false],
  ["bay_bench", "ferry_bay", 52, 32, "w_bay_chapel", false], ["bay_parasol", "ferry_bay", 56, 37, "w_bay_chapel", false],
  ["bay_picnic", "ferry_bay", 54, 14, "w_bay_chapel", false], ["pine_picnic", "pine_stair", 54, 12, "w_pine_chapel", false],
  ["causeway", "point_road", 40, 23, "w_point_wreck", false], ["stacks_bench", "gull_stacks", 24, 26, "w_stacks_view", false],
].map(([key, map, x, y, lid, town]) => ({ key, map, x, y, lid, town }));
const SEAT_LABEL = {
  mainst_bench: "a bench on Main Street", mainst_bench_low: "a bench on lower Main Street", mainst_table: "the duel table on Main Street",
  harbor_bench: "a bench by the harbor", harbor_bench_east: "a bench on the quay", harbor_table: "the duel table on the quay",
  church_square: "the bench on the church square", terrace_top: "the bench on the top terrace", town_beach: "the blue parasol on the town beach",
  sea_wall: "the sea wall in the old lanes", row_bench: "the old hands' bench on Fishers' Row", headland_picnic: "the picnic table on the headland",
  headland_shelter: "the shelter on the headland", bay_bench: "the bench above Ferry Bay", bay_parasol: "the red parasol at Ferry Bay",
  bay_picnic: "the picnic table above Ferry Bay", pine_picnic: "the picnic table at the top of the pine stair", causeway: "the bench on the causeway",
  stacks_bench: "the cliff bench at the Gull Stacks" };

// ── Tagesplan: deterministisch aus der Tagesnummer (gleich für jeden Spielstand) ──
const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rng = (seed) => { let a = hash(seed); return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const DOW = (d) => ((d - 1) % 7 + 7) % 7;                     // 0 = Montag
const MARKET = [6, 20, 34, 48, 62, 76, 90, 104, 111, 125, 139, 153, 167, 181, 195, 209];   // Night Market (94-town-0.js)
const HOURS = [[600, 1080], [570, 780], [720, 1020], [840, 1170], [660, 960]];   // [von, bis] in Minuten
const count = (d) => {
  const w = DOW(d), r = rng("tvn" + d)();
  let n = 1;
  if (w === 5 || w === 6) n++;                                  // Wochenende
  if (w === 2 || w === 5) n++;                                  // Fähr- und Wochenmarkttage (Mi, Sa)
  if (MARKET.indexOf(d) >= 0) n++;                              // Night Market
  if (w < 5 && r < 0.35) n++;                                   // manchmal ein zweiter unter der Woche
  return Math.min(4, n);
};
const PLAN = [], LAST = {};
const planDay = (d) => {
  if (d < 2) return [];
  for (let k = PLAN.length ? PLAN.length : 2; k <= d; k++) {
    if (k < 2) { PLAN[k] = []; continue; }
    const r = rng("tvp" + k), n = count(k);
    const free = POOL.filter(t => LAST[t.id] == null || k - LAST[t.id] >= t.gap).map(t => ({ t, w: r() })).sort((a, b) => a.w - b.w).map(x => x.t);
    const town = SEATS.filter(x => x.town), all = SEATS.slice(), used = {}, out = [];
    for (let i = 0; i < n && i < free.length; i++) {
      const pool = (i === 0 || r() < 0.6 ? town : all).filter(x => !used[x.key]);
      const seat = pool[Math.floor(r() * pool.length)]; if (!seat) break; used[seat.key] = true;
      const h = i === 0 ? HOURS[0] : HOURS[1 + Math.floor(r() * (HOURS.length - 1))];
      out.push({ id: free[i].id, seat: seat.key, from: h[0], to: h[1] });
      LAST[free[i].id] = k;
    }
    PLAN[k] = out;
  }
  return PLAN[d] || [];
};
const SEAT = {}; for (const x of SEATS) SEAT[x.key] = x;
const todayOf = (x) => planDay(typeof x === "number" ? x : (x && x.day) || 0);
const here = (s, id) => todayOf(s).find(p => p.id === id && s.minutes >= p.from && s.minutes < p.to) || null;
const V = (s, k) => (s.vars || {})[k];
const dueledToday = (s, id) => V(s, "tv_d_" + id) === s.day;
const TV = STORY.travelers = {
  POOL, SEATS, byId: BY, today: todayOf,
  guest: (s) => { const p = todayOf(s)[0]; return p ? p.id : null; },
  where: (s) => todayOf(s).map(p => ({ id: p.id, label: SEAT_LABEL[p.seat] || p.seat, from: p.from, to: p.to, town: !!(SEAT[p.seat] || {}).town })),
  seatLabel: (k) => SEAT_LABEL[k] || k,
  name: (s, id) => (s.flags || {})["met_tv_" + id] ? BY[id].name : BY[id].alias.toLowerCase(),
};

// ── Figuren auf der Karte: ein Objekt je Reisendem, Platz und Zeit kommen aus dem Tagesplan ──
const HOST = L.main_street || L[Object.keys(L)[0]];
HOST.objects = HOST.objects || [];
for (const t of POOL) {
  const id = "tv_" + t.id;
  const o = { id: "tv_obj_" + t.id, sprite: id, scene: "trav_" + t.id, free: true,
    when: (s) => s.day >= 2 && STORY.epoch(s) !== "arrival" && !!here(s, t.id) };
  Object.defineProperty(o, "spot", { enumerable: true, configurable: true, get: () => {
    try { const p = here(S, t.id); const x = p && SEAT[p.seat]; return x ? [x.map, x.x, x.y] : null; } catch (e) { return null; } } });
  Object.defineProperty(o, "label", { enumerable: true, configurable: true, get: () => {
    try { return S.flags["met_" + id] ? t.name : t.alias; } catch (e) { return t.alias; } } });
  HOST.objects.push(o);
}

// ── Duell (gemeinsam für Bank und Frühstück) ──
const PRIZE_TABLE = (t, s) => (t.tier === "strong" && !V(s, "tv_w_" + t.id)) ? "QUEST" : "JOB";
const duelSteps = (t, after) => {
  const id = "tv_" + t.id, R = STORY.reward;
  // Karte: erster Sieg gegen einen starken Reisenden aus der QUEST-Tabelle, sonst JOB (die Seltenheit würfelt 95-rewards.js); erst danach zählt der Sieg
  const win = [
    { say: id, text: t.win },
    Object.assign({ when: (s) => PRIZE_TABLE(t, s) === "QUEST" }, R.card(t.prize, { table: "QUEST", from: id })),
    Object.assign({ when: (s) => PRIZE_TABLE(t, s) !== "QUEST" }, R.card(t.prize, { table: "JOB", from: id })),
    { run: (s) => { s.vars["tv_w_" + t.id] = (s.vars["tv_w_" + t.id] || 0) + 1; } },
  ];
  return [
    { run: (s) => { s.vars["tv_d_" + t.id] = s.day; } },
    { duel: "tv_" + t.id, opponent: id, deckId: t.deck, opponentName: t.name, lines: BARK[t.tier](t),
      onWin: win,
      onLose: [{ say: id, text: t.lose }] },
    { time: 25 },
    ...(after || []),
  ];
};
TV.duelSteps = duelSteps;

// ── Szenen: trav_<id> (auf der Bank) ──
for (const t of POOL) {
  const id = "tv_" + t.id, Y = (text) => ({ say: id, text });
  scene("trav_" + t.id, { steps: [
    { bg: "@view", when: OUTSIDE },
    { when: (s) => !!s.flags["met_" + id], jump: "known" },
    N(t.look),
    Y("\"" + t.line + "\""),
    ME("\"Hi. Are you visiting?\""),
    Y(t.hi),
    MET(id, t.name),
    { jump: "menu" },
    { label: "known" },
    { when: (s) => dueledToday(s, t.id), text: t.first + " nods at you over a cup of something. The cards from your game are still stacked neatly at the end of the bench." },
    { when: (s) => !dueledToday(s, t.id), say: id, text: t.again },
    { label: "menu" },
    { choice: [
      { text: "\"What brings you to the island?\"", when: (s) => !s.flags["tv_story_" + t.id], steps: [Y(TALE(t, 0)), Y(TALE(t, 1)), { flag: "tv_story_" + t.id }, { run: (s) => { s.vars["tv_sd_" + t.id] = s.day; } }, { time: 6 }], goto: "menu" },
      // ab der nächsten Begegnung: wie es weiterging (einmal, hier oder am Frühstückstisch)
      { text: "\"" + (ASK[t.id] || "How have you been?") + "\"", when: (s) => !!s.flags["tv_story_" + t.id] && !s.flags["tv_after_" + t.id] && s.day > (V(s, "tv_sd_" + t.id) || 0), steps: [Y(t.after), { flag: "tv_after_" + t.id }, { time: 4 }], goto: "menu" },
      { text: "\"Up for a duel?\"", hint: "Duel", when: (s) => !dueledToday(s, t.id), steps: [
        Y(t.yes),
        ...duelSteps(t)], goto: "menu" },
      { text: "\"Enjoy the island.\"", steps: [Y(t.bye), { time: 2 }] },
    ] },
  ] });
}

// ── Frühstück in den Seaview Rooms (96-terraces.js ruft trav_breakfast): der Gast des Tages ──
// Elowen stellt ihn über sein Gepäck vor (ihr Tick), Geschichte, Duell um eine Karte, und er legt eine Karte ins Gästebuch für Rowan.
// Wer Rowan schon kennt, stellt sich nicht noch einmal vor; die Geschichte kommt nur einmal, beim nächsten Mal der Nachsatz (after).
const BFN = (s) => V(s, "sv_bf_n") || 0;   // Frühstücke mit Gast bisher
const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
const SV_IN = [
  (t) => "\"Room Two.\" Mrs. Trask inclines her head about an inch. \"Came in with " + t.bag + ". Wiped both feet. Sit.\"",
  (t) => "\"Room Two arrived with " + t.bag + ". I asked no questions. You may.\"",
  (t) => "\"With " + t.bag + ",\" says Mrs. Trask to the toast rack. \"Room Two. The eggs are getting cold.\"",
  (t) => "\"Room Two. " + cap(t.bag) + ". It's in the ledger. Sit, both of you.\""];
const SV_EAT = [
  (t) => "You eat. The radio reads out sea areas, one after another, and for a while nobody at the table needs anything from anybody.",
  (t) => t.first + " passes you the butter before you've started looking for it. Apart from that, you both leave the morning alone.",
  (t) => "Toast, tea, gulls on the gutter. " + t.first + " says something about the weather, you agree with it, and that's the whole conversation. It's a good one.",
  (t) => "You listen to the house: a stair, a kettle, Elowen counting spoons under her breath. " + t.first + " seems to be doing the same."];
const SV_OUT = [
  (t) => t.first + " signs the guestbook on the way out. Elowen turns it around with one finger until it faces you. There's a card lying in the fold.",
  (t) => "\"Pencil,\" says Elowen, holding one out before anybody has asked. " + t.first + " writes a line, thinks about it, and adds a card. The book comes across the desk to you.",
  (t) => t.first + " is out of the door before you reach the desk. The guestbook lies open, with a card across it. Elowen is looking out of the window, very thoroughly.",
  (t) => t.first + " takes a long time over the guestbook and no time at all over the door. Elowen holds a card out to you between two fingers, like a bill."];
const bfSteps = [];
for (const t of POOL) {
  const id = "tv_" + t.id, IS = (s) => TV.guest(s) === t.id, Y = (text) => ({ say: id, text, when: IS }), w = (st) => Object.assign({ when: IS }, st),
    X = (cond, st) => Object.assign({}, st, { when: (s) => IS(s) && cond(s) }), FLG = (k) => (s) => !!s.flags[k + t.id];
  const met = FLG("met_tv_"), told = FLG("tv_story_"), after = FLG("tv_after_"), been = (s) => V(s, "tv_bf_" + t.id) != null;
  bfSteps.push(
    w({ show: id }),
    w({ run: (s) => { if (V(s, "sv_bf_n") == null) s.vars.sv_bf_n = Array.isArray(s.vars.sv_book) ? s.vars.sv_book.length : 0; } }),   // ältere Spielstände
    // schon bekannt (Bank oder früheres Frühstück)
    X((s) => met(s) && !been(s), { say: "elowen", text: "\"Room Two.\" She looks from one of you to the other. \"You've met. That saves me the introductions. Sit.\"" }),
    X((s) => met(s) && been(s), { say: "elowen", text: "\"Room Two, back again. Still with " + t.bag + ".\" The second cup is already on your table. \"Sit.\"" }),
    X(met, { say: id, text: t.again }),
    // noch nicht bekannt (MET zuletzt)
    X((s) => !met(s) && BFN(s) === 0, { say: "elowen", text: "\"Room Two. Checked in last night with " + t.bag + ".\" With Elowen the luggage comes first; the name can wait. \"I put them down as interesting. Sit.\"" }),
    ...SV_IN.map((f, i) => X((s) => !met(s) && BFN(s) > 0 && (BFN(s) - 1) % SV_IN.length === i, { say: "elowen", text: f(t) })),
    X((s) => !met(s), N(t.look)),
    X((s) => !met(s), { say: id, text: "\"Morning. " + t.name + ". " + cap(t.from) + ".\"" }),
    X((s) => met(s) && !told(s), ME("\"What brings you to the island, anyway?\"")),
    w(MET(id, t.name)),
    X((s) => told(s) && after(s), N(t.first + " asks how the cards are treating you, and actually waits for the answer, toast in hand.")),
    X((s) => told(s) && !after(s), { say: id, text: t.after }),
    X(told, { flag: "tv_after_" + t.id }),
    X((s) => !told(s), { say: id, text: TALE(t, 0) }),
    X((s) => !told(s), { say: id, text: TALE(t, 1) }),
    X((s) => !told(s), { run: (s) => { s.vars["tv_sd_" + t.id] = s.day; } }),
    w({ flag: "tv_story_" + t.id }),
    w({ choice: [
      { text: "\"Want a game before you head out?\"", hint: "Duel", when: (s) => !dueledToday(s, t.id), steps: [
        { say: id, text: t.yes }, ...duelSteps(t)] },
      { text: "Just eat, and listen.", steps: [...SV_EAT.map((f, i) => ({ when: (s) => BFN(s) % SV_EAT.length === i, text: f(t) })), { time: 10 }] },
    ] }),
    w({ run: (s) => { s.vars["tv_bf_" + t.id] = s.day; const b = (s.vars.sv_book = Array.isArray(s.vars.sv_book) ? s.vars.sv_book : []); if (b.indexOf(t.id) < 0) b.push(t.id); } }),
    X((s) => BFN(s) === 0, N("On the way out " + t.first + " stops at the desk, writes something in the guestbook and tucks a card between its pages. Elowen slides the book across to you without a word.")),
    X((s) => BFN(s) === 0, { say: "elowen", text: "\"It's addressed to 'the student at the window table'. That'll be you. Guests do that. I don't encourage it. I don't stop it.\"" }),
    ...SV_OUT.map((f, i) => X((s) => BFN(s) > 0 && (BFN(s) - 1) % SV_OUT.length === i, N(f(t)))),
    w({ run: (s) => { s.vars.sv_bf_n = BFN(s) + 1; } }),
    w(STORY.reward.card(t.prize, { table: "JOB", from: id })),
    w({ exit: id }),
  );
}
scene("trav_breakfast", { steps: [
  { when: (s) => !TV.guest(s), text: "The other tables are empty this morning. Elowen reads the shipping forecast out loud to nobody in particular." },
  ...bfSteps,
] });

// ── Hilfen für den Glockenturm (96-church.js): heutige Plätze als Satz ──
TV.sightings = (s) => {
  const list = TV.where(s);
  if (!list.length) return "Nobody new on the benches today; the island has only its own people.";
  return list.map(p => {
    const t = BY[p.id], who = (s.flags || {})["met_tv_" + p.id] ? t.name : "a " + t.alias.charAt(0).toLowerCase() + t.alias.slice(1);
    return who + " at " + p.label;
  }).join("; ");
};

})(defineWorld, defineScene);
</script>
