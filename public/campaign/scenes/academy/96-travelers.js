// Pixel Academy — Kampagne, Tag 1 (Überfahrt und Ankunft auf Caldera Key).
// Stand aus dem Artefakt „Academy Playtest“. Dieser Unterordner wird vom Story-Modus (app-campaign.jsx) NICHT geladen; spielbar ist die Academy als eigener Modus unter public/academy/ (Quelle: academy/, Einstieg app-academy.jsx).
// Beim Übertragen: helpers.story (= { world, scenes }) und helpers.data (Personen, Bezeichnungen; siehe data.json) muss der Lader bereitstellen;
// io.popup({ type: 'aff' | 'met' | 'deck', … }) ist optional (ohne es entfallen nur die Einblendungen).
// Der Runner muss Texte als Funktion erlauben (text: (s) => …, ausgewertet mit dem Spielstand) und beim card-Schritt die Seltenheit (rarity) beachten; s.deck = Rowans aktuelles Deck, s.owned = Sammlung je Seltenheit.
const STORY = helpers.story, DATA = helpers.data;
const { AFF, MET, DECK, NOTE, REL, PHOTO, DECKCOUNT, WORDS, ALPHA, CHAL, CHALLENGE, CHAL_ASK, CHAL_PORCH, CHAL_OPEN, LEARN, TELL, WITNESS, FEEL, KNOWS, HEARD, OPINION, BOND, BONDV, ROWAN_BED, ROWAN_BED_SPOT } = helpers;
// DURCHREISENDE (Runde 7, Spielgestalter 6.12.2026): „Statt einen festen Platz zu haben, wo ein Gegner sitzt, wäre eine Reihe von Plätzen,
// wo täglich insgesamt *mindestens ein Gegner* sitzt, besser. Der Pool muss dann natürlich relativ groß sein.“
//   · POOL: 32 Reisende (je einer pro Deck der Freitags-Drafts, public/campaign/decks/academy_fnd_*.txt; Stärke = Stufe des Decks:
//     weak/mid/strong). Jeder hat Namen, Herkunft, Aussehen (Sprite tv_<id>, tools/town-sprites-kirche.js), Gepäck (Elowen beschreibt
//     Gäste nach dem Gepäck), Spruch, kleine Geschichte, Preiskarten (aus dem eigenen Deck) und einen Wiederkehr-Abstand in Tagen.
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
//   s.vars.sv_book = Liste der Frühstücksgäste (Gästebuch). Flags: met_tv_<id>, tv_story_<id> (Geschichte gehört).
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
    prize: ["Goldify", "Golden Ladybug", "Magic Topaz"] },
  { id: "meena", name: "Meena Rao", first: "Meena", alias: "Woman with a bow case", from: "Calder", tier: "weak", deck: "fnd_weak_03", gap: 8,
    look: "A young woman in a green windbreaker with a long bow case slung across her back and a map that has clearly been rained on.",
    bag: "a bow case and a sock full of arrows", line: "Aim small, miss small. Or, in my case, miss medium.",
    story: ["Archery club. We were meant to walk the coast path together, all six of us.", "The other five took the bus. I took the ferry by mistake. Honestly? Best mistake of the summer."],
    prize: ["Flame Arrow", "Light Ball", "Healing Melody"] },
  { id: "bertil", name: "Bertil Ahlgren", first: "Bertil", alias: "Man with a sketchbook", from: "Norrvik", tier: "weak", deck: "fnd_weak_04", gap: 10,
    look: "A round man in a flat cap and a brown vest, flour-pale eyebrows, a sketchbook open on his knee full of windmills.",
    bag: "a rucksack with a folding stool strapped to it", line: "Every mill has a voice. Yours squeaks.",
    story: ["I draw windmills. I have drawn three hundred and twelve. Your island has one, behind the town, and it is a very good one.", "Its sails are tied off. A mill with its sails tied is a mill holding its breath. I would like to hear it breathe out before I die."],
    prize: ["Philosopher's Stone", "Grand Feast", "Plant Golem"] },
  { id: "cyril", name: "Cyril Pell", first: "Cyril", alias: "Man in a deerstalker", from: "Bramford", tier: "weak", deck: "fnd_weak_05", gap: 11,
    look: "A thin man in a checked coat and a deerstalker, writing in a notebook and glancing up at everyone who passes, narrowly.",
    bag: "a carpetbag that clicks when it is set down; there is a typewriter in it", line: "Everyone is a suspect. Especially the gulls.",
    story: ["I write detective novels. Eleven so far. None published. My detective is a retired lighthouse keeper.", "I came to find out how a real lighthouse keeper talks. He told me to get off his steps. It is going straight into chapter one."],
    prize: ["Wanted Poster", "Telekinesis", "Crystal Well"] },
  { id: "mei", name: "Mei Okada-Ross", first: "Mei", alias: "Woman in a yellow raincoat", from: "Port Ellery", tier: "weak", deck: "fnd_weak_06", gap: 8,
    look: "A small woman in a yellow raincoat with a rolled kite under one arm, watching the clouds the way other people watch traffic.",
    bag: "a long tube of kite spars and one sensible shoe bag", line: "Wind's from the west. Good. The west is honest.",
    story: ["I make kites. Not toys. Kites that lift a camera, or a person, if the person is small and brave.", "The wind on this island comes round the headland in two pieces. I've never seen that. I may stay a week. I may stay a year."],
    prize: ["Heart of Ice", "Doom Clock", "Spider Silk Bridge"] },
  { id: "juniper", name: "Juniper Oakes", first: "Juniper", alias: "Woman in a straw hat", from: "Fernley", tier: "weak", deck: "fnd_weak_07", gap: 9,
    look: "A woman in a straw hat and a green dress with grass-stained knees and field glasses round her neck.",
    bag: "a flower press and two jam jars of soil", line: "Don't step there. No, there either. Just float.",
    story: ["Botanist. There's a fern on this island that nobody has drawn since 1902. I have drawn it twice since breakfast.", "The jam jars are soil from the jungle edge. Customs will have opinions. Customs always have opinions."],
    prize: ["Golden Bananas", "Cute Phoenix", "Whale Race Boat"] },
  { id: "quentin", name: "Quentin Fenwick", first: "Quentin", alias: "Man in a starry waistcoat", from: "Harrowgate", tier: "weak", deck: "fnd_weak_10", gap: 10,
    look: "A man with a waxed mustache in a plum waistcoat with too many pockets; a coin walks across his knuckles and back again.",
    bag: "a trunk painted with stars, locked with three padlocks", line: "Pick a card. No, not that one. The other one. Perfect.",
    story: ["Children's parties. The Great Fenwick. I pull rabbits out of hats, although these days the rabbit is mostly a sock.", "I'm between bookings. That is a magician's way of saying nobody on the mainland turned five this week."],
    prize: ["Clone", "Super Fan", "Nerdy Cheese"] },
  { id: "rufus", name: "Rufus Garland", first: "Rufus", alias: "Bearded man in a tabard", from: "Castle Dunmarrow", tier: "weak", deck: "fnd_weak_12", gap: 12,
    look: "A big red-bearded man in a blue-and-gold tabard over a fleece, a wooden sword through his belt.",
    bag: "a hockey bag that holds a whole suit of mail", line: "Have at thee! ...Sorry. Habit.",
    story: ["Reenactment. Weekends I'm a knight of the Dunmarrow muster. Weekdays I fix photocopiers.", "We're short of a dragon for the autumn fair. I came to see if your island had one. Your volcano will do, in a pinch."],
    prize: ["Victory Phoenix Cannon", "Cottage at the Forest's Edge", "Spearman"] },
  { id: "odile", name: "Odile Ferrante", first: "Odile", alias: "Woman in a lab coat", from: "Lucca", tier: "weak", deck: "fnd_weak_13", gap: 9,
    look: "A woman with a dark bun and black glasses, still wearing a white lab coat as if she forgot to take it off at the airport.",
    bag: "a hard case of tuning forks and a single good dress", line: "Everything vibrates. Some of it in tune.",
    story: ["Physics teacher, on sabbatical. I'm measuring the bells of every church on the coast.", "Yours rings a quarter-tone flat. I haven't told the sexton. I think he knows. I think he likes it."],
    prize: ["Iterative Testing", "Mysterious Core", "Heal"] },
  { id: "kasimir", name: "Kasimir Strand", first: "Kasimir", alias: "Man in a wetsuit", from: "Skarhamn", tier: "weak", deck: "fnd_weak_14", gap: 8,
    look: "A pale blond man with his wetsuit rolled down to the waist and a towel around his neck like a scarf, dripping slightly.",
    bag: "a mesh bag of fins and a tank he keeps in the yard", line: "Down there it's quiet. Up here everyone talks.",
    story: ["Wreck diver. There's a trawler on the point and a brig on the reef, and the brig is two hundred years older.", "I don't take anything. I look, and I count the fish that live in it now. Wrecks make the best houses."],
    prize: ["Splashy Slime", "Slippery Narw", "Deepsea Bats"] },
  { id: "winifred", name: "Winifred Pease", first: "Winifred", alias: "Woman with a walking staff", from: "Wells-under-Edge", tier: "weak", deck: "fnd_weak_15", gap: 12,
    look: "A gray-haired woman in a brown coat with a scallop shell pinned to her hat and a walking staff taller than she is.",
    bag: "a rucksack with a scallop shell sewn on the flap", line: "Every road is a pilgrimage if your feet hurt enough.",
    story: ["I walk to chapels. Every chapel on every coast, one a day, since my husband died. He'd have hated it. He hated walking.", "There's one at the bay no bigger than a boat shed, with a candle always lit. I sat with it an hour. I told it about him."],
    prize: ["Expedition", "Guardian Angel", "Stoneskin"] },
  { id: "matthias", name: "Matthias Krell", first: "Matthias", alias: "Man with a violin case", from: "Kreuzheim", tier: "mid", deck: "fnd_mid_01", gap: 10,
    look: "A lean man with a trimmed brown beard in a corduroy jacket, a violin case worn on his back like a rucksack.",
    bag: "a violin case with no violin in it, only spare strings and a tin of rosin", line: "Everything can be repaired. Some things just shouldn't be.",
    story: ["I repair violins. The case is empty because the violin I came for is in your church, inside the organ loft, in pieces.", "The vicar found it in a cupboard. Somebody's grandfather's. I said I'd look. I looked. I've been looking for two days."],
    prize: ["Harpyformer Choir", "Frost Rune", "Coffee"] },
  { id: "peg", name: "Peg Doyle", first: "Peg", alias: "Skipper in a striped jersey", from: "Kinsale", tier: "mid", deck: "fnd_mid_02", gap: 11,
    look: "A leathery woman in a striped jersey and a navy skipper's cap, with a laugh you can hear before you see her.",
    bag: "a duffel bag that smells of diesel and oranges", line: "Wind's free. Everything else costs money.",
    story: ["Forty-foot ketch, the Saucy Gannet, moored off the breakwater. I've sailed her round three times. Round what? Everything.", "Your harbormaster charged me for a berth I'm not using. I paid him in oranges. He took them. That's my kind of town."],
    prize: ["Treasure Hunter's Backpack", "Shooting Star", "Golden Apple"] },
  { id: "zsofia", name: "Zsófia Várkonyi", first: "Zsófia", alias: "Woman with a tripod", from: "Pécs", tier: "mid", deck: "fnd_mid_03", gap: 10,
    look: "A tall woman with long black hair in a long dark coat, a telescope tripod over one shoulder like a rifle.",
    bag: "a tripod, a thermos and a star chart folded into eighths", line: "Clouds are just the sky being shy.",
    story: ["Astronomer. Amateur, which means I do it for love and nobody pays me.", "Your old observatory up the hill is closed. I sat outside it all night anyway. The sky doesn't care whether the door is locked."],
    prize: ["Magic Sapphire", "Gathering Storm", "Tea"] },
  { id: "cuthbert", name: "Brother Cuthbert", first: "Brother Cuthbert", alias: "Monk in a brown habit", from: "a priory on the mainland", tier: "mid", deck: "fnd_mid_04", gap: 14,
    look: "A bald, smiling monk in a brown habit with a white cord, sandals and very dusty feet.",
    bag: "a cloth bag with a loaf, a breviary and a deck of cards in a tin", line: "Blessed are the meek. They get the last draw.",
    story: ["I'm walking the island's three chapels. The Prior said it would do me good. I think he wanted a quiet week.", "Your vicar gave me tea and played the organ at me for an hour. I've never been so thoroughly welcomed."],
    prize: ["Golden Ankh", "Guardian Angel", "Cure"] },
  { id: "lotte", name: "Lotte Hazelaar", first: "Lotte", alias: "Woman with pencils in every pocket", from: "Leiden", tier: "mid", deck: "fnd_mid_07", gap: 9,
    look: "A brisk woman in a mustard cardigan with a pencil in every pocket, sketching rules on a napkin.",
    bag: "a crate of hand-drawn prototype boxes, each labeled DO NOT SHUFFLE", line: "That's a fun rule. Let's break it.",
    story: ["I design board games. I'm testing one about lighthouses on anyone who sits still for twenty minutes.", "So far your town has broken it in four different ways. The baker found the fifth. I owe him a credit on the box."],
    prize: ["Royal Corgi", "Create Illusion", "Mysterious Core"] },
  { id: "pascal", name: "Pascal Roux", first: "Pascal", alias: "Cook with a knife roll", from: "Lyon", tier: "mid", deck: "fnd_mid_08", gap: 10,
    look: "A dark-haired man with a thin mustache, chef's whites under a rain jacket, a knife roll tucked under his arm like a newspaper.",
    bag: "a knife roll and a cool box full of things from the fish market", line: "Salt, fire, patience. The rest is talk.",
    story: ["I'm writing a book on harbor food. Your fish market sells things I have no name for. I bought all of them.", "The woman at the noodle stall would not tell me what is in her broth. I respect her more than any chef in Lyon."],
    prize: ["Juice", "Fun-Fun Circus Elephant", "Magic Ruby"] },
  { id: "dag", name: "Dag Sørvik", first: "Dag", alias: "Man in a red survival suit", from: "Tromsø", tier: "mid", deck: "fnd_mid_09", gap: 11,
    look: "A broad blond man with a full beard in a bright red survival suit, a clipboard in a plastic sleeve under his arm.",
    bag: "a waterproof box of sample jars, labeled in tiny writing", line: "Cold water. Good water. Lots of life.",
    story: ["Marine biologist. I count jellyfish. Somebody has to.", "Your reef has a kind I have only seen in drawings. I sat in the shallows for three hours to be sure. I am still a little blue."],
    prize: ["Crocodile Race Boat", "Hymn of Rebirth", "Strong Shield"] },
  { id: "linfeng", name: "Lin Feng", first: "Lin", alias: "Man with a tea chest", from: "Hangzhou", tier: "mid", deck: "fnd_mid_14", gap: 12,
    look: "A neat man in a blue jacket, a tea tin in every pocket and a lacquered chest on little wheels beside him.",
    bag: "a lacquered tea chest on wheels", line: "Sit. The water isn't ready. Neither are you.",
    story: ["I sell tea to people who think they don't like tea. It is a growing market.", "The café on Main Street bought six tins. Then the barista bought a seventh with his own money. That is how I know it's working."],
    prize: ["Tea", "Golden Apple", "Cheering Rabbit"] },
  { id: "hester", name: "Hester Coombe", first: "Hester", alias: "Woman with a map tube", from: "Thornbury", tier: "mid", deck: "fnd_mid_15", gap: 10,
    look: "A freckled woman with red curls in a waxed coat, a map tube on her back and ink on both thumbs.",
    bag: "a map tube and a bag of wooden survey pegs", line: "Every map is wrong. Mine are just wrong more slowly.",
    story: ["Cartographer. The last proper survey of this island is older than your Academy. Half the paths on it are now jungle.", "I put a peg by your windmill and a goat ate it. I'm leaving that in the legend."],
    prize: ["Wise Village Elder", "Refreshing Night", "Magic Amber"] },
  { id: "heinrich", name: "Heinrich Lamm", first: "Heinrich", alias: "Old man with goggles", from: "Ulmstadt", tier: "strong", deck: "fnd_strong_03", gap: 13,
    look: "A wiry old man with goggles pushed up into wild white hair and a coat dotted with small burn marks.",
    bag: "a steamer trunk that ticks", line: "If it hasn't exploded, it isn't finished.",
    story: ["Inventor. Retired, according to my daughter. Between projects, according to me.", "I came for your volcano. I would like to boil a kettle on it. A very large kettle. The constable would like me not to."],
    prize: ["Time Bomblebee", "Soul Shard Ren", "Cute Phoenix"] },
  { id: "rosa", name: "Rosa Valli", first: "Rosa", alias: "Woman in a sequined top", from: "a winter circus in Varne", tier: "strong", deck: "fnd_strong_04", gap: 11,
    look: "A wiry woman with a tight black bun and a sequined top under a tracksuit jacket, chalk dust on her palms.",
    bag: "a hatbox full of chalk and a rope ladder", line: "Don't look down. Down is where the floor is.",
    story: ["Trapeze. Winters in Varne, summers wherever the big top goes. This summer it went bankrupt.", "So I'm on holiday. I don't know how to do holiday. I climbed your bell tower's drainpipe this morning out of pure nerves. The vicar waved."],
    prize: ["Treasure Chest", "Hell Fox", "Pinaxolotl"] },
  { id: "sven", name: "Sven Møller", first: "Sven", alias: "Man in an orange fleece", from: "Esbjerg", tier: "strong", deck: "fnd_strong_05", gap: 12,
    look: "A big fair-haired man with a trimmed beard in a faded orange fleece, a shark's tooth on a string at his throat.",
    bag: "a hard-shell case with a hydrophone in it", line: "Sharks are not the problem. People in boats are the problem.",
    story: ["I listen to sharks. With the hydrophone. They don't make much noise, which is why it takes so long.", "There is a big one off your headland every evening at six. Very punctual. I like her."],
    prize: ["Dragolfin", "Slippery Narw", "Icy Slime"] },
  { id: "nesta", name: "Nesta Llewellyn", first: "Nesta", alias: "Woman with a spanner in her bib pocket", from: "Cardiff", tier: "strong", deck: "fnd_strong_06", gap: 13,
    look: "A gray-haired woman in blue overalls with a pearl necklace, and a spanner in the bib pocket where a pen would be.",
    bag: "a toolbox she calls her handbag", line: "Everything's a machine if you're brave enough.",
    story: ["Ship's engineer. Thirty years down in the noise. Retired now, which means I fix other people's engines for biscuits.", "I've fixed the ferry's port winch, a fishing boat's bilge pump and a pram. The pram was the hardest."],
    prize: ["Future Tech Jetpack", "Diver Helmet", "Loyal Terrier"] },
  { id: "celeste", name: "Celeste Morvan", first: "Celeste", alias: "Woman in a purple shawl", from: "the pier at Saltby", tier: "strong", deck: "fnd_strong_07", gap: 10,
    look: "A dark-eyed woman in a purple head shawl and a violet dress, rings on every finger and one gold tooth.",
    bag: "a velvet bag with a crystal ball wrapped in socks", line: "I see a duel in your future. I also see you losing it.",
    story: ["I read palms on the pier at Saltby. Mostly I read sunburn. Sunburn tells you a great deal.", "I come here every year to have my own fortune told. Your old woman with the gull does it. She is always right. It's infuriating."],
    prize: ["Lovely Teddy", "Grinning Cat", "Fireball"] },
  { id: "bogdan", name: "Bogdan Kasprzak", first: "Bogdan", alias: "Old man with a chess clock", from: "Kraków", tier: "strong", deck: "fnd_strong_08", gap: 12,
    look: "A gray old man with a magnificent mustache, a long red scarf and fingerless gloves, a chess clock poking out of his coat.",
    bag: "a folding board and a clock that ticks louder than any trunk", line: "Your move. It was your move ten seconds ago.",
    story: ["In Kraków I played chess for money in the park for thirty years. I lost twice. Both times to children.", "Cards are better. In cards, at least the children have to shuffle."],
    prize: ["Unlikely Encounter", "Gigantisaur King Trex", "Strong Ox Headbutt"] },
  { id: "tarquin", name: "Tarquin Alvarado", first: "Tarquin", alias: "Man with a huge rucksack", from: "everywhere, lately", tier: "strong", deck: "fnd_strong_09", gap: 9,
    look: "A brown-skinned man with springy curls under a rucksack taller than his head, in very good boots and very bad shorts.",
    bag: "a rucksack taller than he is, with a frying pan clipped to the side", line: "The best road is the one you didn't plan.",
    story: ["I've been traveling for eleven years. I meant to stop after one. Then there was always one more island.", "This is the first one where the ferryman asked me if I was a student. I said no. Then I thought about it all the way across."],
    prize: ["Refreshing Night", "Cute Bird", "Treasure Chest"] },
  { id: "jem", name: "Jem Tolliver", first: "Jem", alias: "Busker with a guitar case", from: "nowhere in particular", tier: "strong", deck: "fnd_strong_10", gap: 9,
    look: "A long-haired man in a patched red coat, a harmonica on a wire brace round his neck and a guitar case at his feet.",
    bag: "a guitar case with coins still rattling in the lining", line: "Play one for the gulls. They tip in fish.",
    story: ["I busk. Harbors, mostly. Harbor people tip better; they know what it is to wait.", "There's a girl with a guitar on Main Street who plays better than me. I told her. She said she knew. I like her a lot."],
    prize: ["Skeleton Bard", "Fun-Fun Circus Director", "Amazing Finding"] },
  { id: "emre", name: "Emre Demir", first: "Emre", alias: "Man with safety glasses on a cord", from: "Izmir", tier: "strong", deck: "fnd_strong_12", gap: 12,
    look: "A tidy man with a short black beard in a very clean teal anorak, safety glasses hanging on a cord round his neck.",
    bag: "a cool box marked DO NOT OPEN that holds sandwiches", line: "Label everything. Especially the sandwiches.",
    story: ["Lab technician, on leave. My cousin is your pharmacist. He told me the island would rest my nerves.", "He has had me stocktaking his shelves for three days. My nerves are excellent. My back is not."],
    prize: ["Secret Lab Entrance", "Future Tech Drone", "Waitress"] },
  { id: "ingrid", name: "Ingrid Lindqvist", first: "Ingrid", alias: "Woman in a red down jacket", from: "Abisko", tier: "strong", deck: "fnd_strong_14", gap: 13,
    look: "A fair, wind-burned woman in a red down jacket with a yellow rope coiled over one shoulder and heavy boots.",
    bag: "an ice axe, on an island with no ice", line: "The top is optional. Coming down is not.",
    story: ["I climb mountains. Yours is a volcano, which is a mountain with a temper.", "I went up the stair as far as the signal ridge and the fog came in so thick I shook hands with a sheep. I'm going again tomorrow."],
    prize: ["Regeneration", "Muscle Training", "Golden Ladybug"] },
  { id: "ewan", name: "Ewan Pike", first: "Ewan", alias: "Lifeguard in red shorts", from: "Port Rhossili", tier: "strong", deck: "fnd_strong_15", gap: 10,
    look: "A sandy-haired young man in red shorts and a yellow top, a whistle on a cord and goosebumps up both arms.",
    bag: "a rescue float and nothing else", line: "Swim between the flags. Duel between the flags too.",
    story: ["Lifeguard. Off-season. My body doesn't know that; I keep counting heads on every beach I see.", "Your town beach has no flags. I've been sitting by the blue parasol all week out of pure professional anxiety."],
    prize: ["Fireshield", "Heal", "Victory Phoenix Cannon"] },
  { id: "ailsa", name: "Ailsa Kell", first: "Ailsa", alias: "Woman in a patched team jacket", from: "Galloway", tier: "strong", deck: "fnd_strong_16", gap: 14,
    look: "A red-haired woman with two long braids in a navy team jacket covered in patches, a deck box on a chain at her belt.",
    bag: "a deck box on a chain and a trophy wrapped in a towel", line: "I don't play for fun. I play for the face you make.",
    story: ["Touring player. Regional champion, twice. I came to see the Academy everyone talks about.", "They wouldn't let me in without a student card. So I'm playing the town instead. Your town is better than half the Academy, by the way."],
    prize: ["Glass Sword", "Homerun!", "Swellpnir, Mount of Coolness"] },
];
const BY = {}; for (const t of POOL) BY[t.id] = t;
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
  ["harbor_bench_east", "harbour", 43, 24, "harbor", true], ["harbor_table", "harbour", 60, 19, "harbor", true],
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
    { say: id, text: t.tier === "strong" ? "\"Well played. Properly played.\" A card slides across to you, face up. \"That's yours. You earned it the hard way.\"" : "\"Oh, well done!\" A card comes out of a pocket, a little bent. \"Here. A prize is a prize.\"" },
    Object.assign({ when: (s) => PRIZE_TABLE(t, s) === "QUEST" }, R.card(t.prize, { table: "QUEST", from: id })),
    Object.assign({ when: (s) => PRIZE_TABLE(t, s) !== "QUEST" }, R.card(t.prize, { table: "JOB", from: id })),
    { run: (s) => { s.vars["tv_w_" + t.id] = (s.vars["tv_w_" + t.id] || 0) + 1; } },
  ];
  return [
    { run: (s) => { s.vars["tv_d_" + t.id] = s.day; } },
    { duel: "tv_" + t.id, opponent: id, deckId: t.deck, opponentName: t.name, lines: BARK[t.tier](t),
      onWin: win,
      onLose: [{ say: id, text: t.tier === "weak" ? "\"I won! Don't tell anyone how surprised I am.\"" : "\"Good game. Come and find me next time I'm through. You'll have me.\"" }] },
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
    Y("\"Passing through. " + t.name + ", from " + t.from + ".\""),
    MET(id, t.name),
    { jump: "menu" },
    { label: "known" },
    { when: (s) => dueledToday(s, t.id), text: t.first + " nods at you over a cup of something. The cards from your game are still stacked neatly at the end of the bench." },
    { when: (s) => !dueledToday(s, t.id), text: t.first + " looks up and smiles. \"You again. I was hoping.\"" },
    { label: "menu" },
    { choice: [
      { text: "\"What brings you to the island?\"", when: (s) => !s.flags["tv_story_" + t.id], steps: [Y("\"" + t.story[0] + "\""), Y("\"" + t.story[1] + "\""), { flag: "tv_story_" + t.id }, { time: 6 }], goto: "menu" },
      { text: "\"Up for a duel?\"", hint: "Duel", when: (s) => !dueledToday(s, t.id), steps: [
        Y(t.tier === "weak" ? "\"Oh! Yes. I'm not very good. That's a warning, not a tactic.\"" : t.tier === "mid" ? "\"Go on, then. Winner gets a card. Loser gets the view.\"" : "\"Sure. I should say: I've been doing this a long time.\""),
        ...duelSteps(t)], goto: "menu" },
      { text: "\"Enjoy the island.\"", steps: [Y("\"I am. Every minute of it.\""), { time: 2 }] },
    ] },
  ] });
}

// ── Frühstück in den Seaview Rooms (96-terraces.js ruft trav_breakfast): der Gast des Tages ──
// Elowen stellt ihn über sein Gepäck vor (ihr Tick), Geschichte, Duell um eine Karte, und er legt eine Karte ins Gästebuch für Rowan.
const bfSteps = [];
for (const t of POOL) {
  const id = "tv_" + t.id, IS = (s) => TV.guest(s) === t.id, Y = (text) => ({ say: id, text, when: IS }), w = (st) => Object.assign({ when: IS }, st);
  bfSteps.push(
    w({ show: id }),
    w({ say: "elowen", text: "\"Room Two. Came in on the last cart with " + t.bag + ".\" She says it the way other people say a name. \"I put them down as interesting. Sit.\"" }),
    w(N(t.look)),
    Y("\"Morning. " + t.name + ". " + t.from.charAt(0).toUpperCase() + t.from.slice(1) + ".\""),
    w(MET(id, t.name)),
    Y("\"" + t.story[0] + "\""),
    Y("\"" + t.story[1] + "\""),
    w({ flag: "tv_story_" + t.id }),
    w({ choice: [
      { text: "\"Want a game before you head out?\"", hint: "Duel", when: (s) => !dueledToday(s, t.id), steps: [
        { say: id, text: "\"Over breakfast? Why not. Mind the marmalade.\"" }, ...duelSteps(t)] },
      { text: "Just eat, and listen.", steps: [{ say: id, text: "\"Quiet company. The best kind at this hour.\"" }, { time: 10 }] },
    ] }),
    w({ run: (s) => { s.vars["tv_bf_" + t.id] = s.day; const b = (s.vars.sv_book = Array.isArray(s.vars.sv_book) ? s.vars.sv_book : []); if (b.indexOf(t.id) < 0) b.push(t.id); } }),
    w(N("On the way out " + t.first + " stops at the desk, writes something in the guestbook and tucks a card between its pages. Elowen slides the book across to you without a word.")),
    w({ say: "elowen", text: "\"It's addressed to 'the student at the window table'. That'll be you. Guests do that. I don't encourage it. I don't stop it.\"" }),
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
