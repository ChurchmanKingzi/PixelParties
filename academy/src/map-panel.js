// Inselkarte „Caldera Key“ – die Kartenansicht aus Pixel Academy (Paket map), für den Kampagnen-Playtest angebunden.
// Das Modul PaMap ist unverändert übernommen; nur die Anbindung (PaMapDeps) ist neu:
//   window.PaMapHost = { state(): { place, visited, gid, present, rel }, cast(): { id: … }, where(st, id) -> Orts-Id | null, name(st, id) -> Anzeigename }
//   PaMapOpen(knownIds, go) -> [DOM-Knoten]   (go(id) nur noch über den Knopf aus PaMapHost.ride(id): Wilfs Inselkarren, 96-travel.js;
//   ein Klick auf ein Symbol wählt den Ort nur aus – die freie Schnellreise über die Karte ist abgeschafft, Runde 7)
var PaMapPlaces = {"ferry_deck":{"name":"Fore Deck of the Second Chance","zone":"campus","sight":"A blunt white-and-rust ferry shoulders through green swell, her fore deck slick with spray and crowded with duffel bags, deck boxes and first-years in new jackets."},"ferry_lounge":{"name":"Passenger Lounge","zone":"campus","part":"ferry_deck","sight":"A low saloon under the wheelhouse, its windows fogged with salt. Rows of bolted benches in cracked red vinyl run fore and aft, and duffel bags fill the aisles. At the forward end a galley hatch sells coffee and cinnamon rolls."},"ferry_stern":{"name":"Stern Deck","zone":"campus","part":"ferry_deck","sight":"The open after deck: a white wake running back to an empty horizon, gulls riding the air above the flagstaff, a wire luggage cage stacked to the top with trunks. One bench stands dry under a canvas awning; the rest of the planking shines with spray."},"ferry_bridge":{"name":"Wheelhouse Door","zone":"campus","part":"ferry_deck","sight":"An iron stair climbs from the fore deck to a narrow wing outside the wheelhouse. Through the open door you see a brass wheel, a compass in a glass bowl and a chart held flat by a mug."},"ferry_dock":{"name":"Academy Ferry Dock","zone":"campus","sight":"A long timber jetty on barnacled piles, half an hour's walk from Port Mulligan along the harbor road and five minutes below the main gate."},"main_gate":{"name":"Main Gate","zone":"campus","sight":"Two squat towers of black volcanic stone hold up a wrought-iron arch in the shape of a fanned hand of cards, each card a different rarity gem in colored glass."},"quad":{"name":"The Quad","zone":"campus","sight":"A wide lawn framed by white colonnades and red-tiled roofs, cut by gravel paths that meet at a fountain: a bronze Chuck Kaboom, mustache and all, flinging a spray of bronze cards from which the water jumps."},"lecture_hall":{"name":"Kowalczyk Lecture Hall","zone":"campus","sight":"A steep wooden amphitheater of two hundred seats, each with a fold-out felt playmat instead of a writing desk."},"classroom":{"name":"Seminar Room 2B","zone":"campus","sight":"A bright corner room with twenty paired duel desks, a wall-length blackboard dense with someone's probability tree, and tall windows over the duel terraces."},"design_lab":{"name":"The Design Lab","zone":"campus","sight":"A long north-lit loft that smells of fresh ink, cutting mats and instant noodles. Pinboards are shingled with card frames at every stage: pencil scribble, gray-box prototype, proof sheet."},"broadcast_studio":{"name":"Broadcast Studio","zone":"campus","sight":"A black-walled room behind a red ON AIR lamp. A two-seat casters' desk faces three cameras and a wall of monitors showing arena feeds, ladder tickers and a chat scrolling too fast to read. Cables are taped to the floor in careful rivers."},"library":{"name":"The Library","zone":"campus","sight":"Three galleried floors of dark shelving around a well of light, with green-shaded lamps on long tables and rolling ladders on brass rails."},"card_archive":{"name":"The Card Archive","zone":"campus","part":"library","sight":"A steel door gives onto a cold, dim room of flat drawers and glass cases, lit by lamps that click on one at a time as you walk."},"great_arena":{"name":"The Great Arena","zone":"campus","sight":"A bowl of four thousand seats under a ribbed glass roof, with a single raised duel stage at the center like an altar."},"trial_dome":{"name":"The Trial Domes","zone":"campus","sight":"Four white geodesic domes sit like half-buried golf balls, two beside the arena and two behind it, each with a brass number over the door."},"duel_terraces":{"name":"The Duel Terraces","zone":"campus","sight":"Broad stone steps descend the hillside like a rice paddy, each terrace set with weatherproof duel tables under striped awnings."},"cafeteria":{"name":"The Mess (Central Cafeteria)","zone":"campus","sight":"A vaulted hall of long tables under hanging dorm banners, loud as a railway station. The serving line steams with rice, grilled fish, noodles and something the menu calls 'Chef's Gamble'."},"student_lounge":{"name":"The Student Lounge","zone":"campus","sight":"A sprawling room of mismatched sofas, beanbags and low tables above the cafeteria, with a pull-down screen, two ancient arcade cabinets and a vending machine that sells boosters as well as soda. A corkboard wall is thick with flyers."},"council_room":{"name":"Student Council Chamber","zone":"campus","sight":"A paneled room with a horseshoe table, high-backed chairs and a gavel resting on a folded dorm banner. One wall is a cabinet of binders in perfect color order; another holds portraits of past presidents, all with the same careful smile."},"faculty_wing":{"name":"The Faculty Wing","zone":"campus","sight":"A hushed upstairs corridor of frosted-glass doors, each with a name in gold leaf and a personality leaking out underneath: chalk dust by one, a pot of orchids by another, a neat tray of confiscated dice."},"chancellor_office":{"name":"The Chancellor's Office","zone":"campus","sight":"A tall room at the top of the main building, all dark wood, navy leather and one wall of windows over the quad. The desk is bare except for a blotter, a brass ship's clock and a single card in a lucite block."},"chuck_workshop":{"name":"Chuck's Workshop","zone":"campus","sight":"A converted boat shed behind the Design Lab, crammed to the rafters: ship models, a parrot perch with no parrot, jars of brushes, towers of shoeboxes labeled in a looping hand, a hammock, a stove with a kettle shaped like a dragon."},"infirmary":{"name":"The Infirmary","zone":"campus","sight":"A cool whitewashed bungalow with a verandah, at the quiet end of campus where the path dips toward the Commons cove. Inside: six curtained beds, a dispensary hatch, an eye chart made of card symbols, a jar of barley sugar."},"infirmary_ward":{"name":"Ward B","zone":"campus","part":"infirmary","sight":"A long room with drawn blinds and a row of iron beds. In each occupied one, someone lies or sits propped on pillows with open eyes, breathing slowly, looking at nothing. Drips tick."},"gym":{"name":"The Gymnasium","zone":"campus","sight":"A high timber hall striped with court lines, climbing ropes and a bouldering wall whose holds are shaped like Gold coins and card symbols."},"pool":{"name":"The Pool","zone":"campus","sight":"A fifty-meter outdoor pool of hard blue water set into a terrace above the sea, ringed with white loungers and a rank of flags that snap in the trade wind. The lane ropes are in dorm colors."},"spa":{"name":"The Campus Spa","zone":"campus","sight":"A low cedar bathhouse on the western edge of campus, fed by a pipe from the volcanic springs. Sliding screens open on a steaming indoor pool, a cold plunge, a row of wooden tubs and a relaxation room of reed mats and paper lamps."},"rooftop_garden":{"name":"The Rooftop Garden","zone":"campus","sight":"A hidden square of green on the main building's roof: raised beds of herbs and tomatoes, a pergola heavy with passionfruit, mismatched deckchairs and a rusty telescope on a tripod."},"clock_tower":{"name":"The Clock Tower","zone":"campus","sight":"A square white tower with four white clock faces rises over the quad, each face ringed with the twelve card symbols instead of numerals. Inside, a wooden stair winds up past the slow brass works to a belfry open on all sides."},"campus_store":{"name":"The Campus Store","zone":"campus","sight":"A bright shop under the arcade selling everything a student needs and nothing a collector wants: uniform shirts, sleeves by the thousand, plain deck boxes, notebooks, sunscreen, instant noodles, current-set boosters at list price."},"theatre":{"name":"The Little Theater","zone":"campus","sight":"A jewel-box playhouse of three hundred red velvet seats, a gilded proscenium chipped at child height, and a stage that still smells of sawdust and greasepaint. Costume rails crowd the wings; a painted volcano backdrop hangs half lowered."},"music_room":{"name":"The Music Room","zone":"campus","part":"theatre","sight":"A long, low practice room behind the stage-right wing that smells of rosin and old carpet. An upright piano with three sticky keys, a wall of guitars on pegs numbered in white paint, a cello asleep in the corner and violin cases on a shelf; by the door, the sign-out book."},"old_observatory":{"name":"The Old Observatory","zone":"campus","sight":"A small copper-green dome on the hill north-west of campus, reached by a path through wind-bent pines."},"greenhouse":{"name":"The Greenhouse","zone":"campus","sight":"A Victorian iron-and-glass house brought out in pieces by the plantation owners, now steamy with orchids, tree ferns and seedling trays. Condensation runs down the panes in slow rivers."},"job_board":{"name":"The Job Board","zone":"campus","sight":"A deep alcove tiled in blue and white with a cork wall three meters wide, bristling with slips of colored paper: yellow for campus jobs, green for town, red for urgent. Tear-off tabs flutter in the draft."},"maintenance_tunnels":{"name":"The Maintenance Tunnels","zone":"campus","sight":"Brick-vaulted service tunnels run under the whole campus, warm and dim, lined with lagged steam pipes and bundled holo-cable. Bare bulbs in cages make a chain of yellow islands."},"commons_beach":{"name":"The Commons — Bungalow Row","zone":"dorms","sight":"A crooked row of eight weathered bungalows on stilts along the south cove (the first-year row; the upper years' Old Row begins beyond the rocks, further down the beach), paint flaking in coral, mint and sun-bleached blue, joined by a boardwalk of mismatched …"},"commons_room":{"name":"Bungalow 7 — Your Room","zone":"dorms","part":"commons_beach","sight":"One long plank room: two iron beds side by side on the left, the third under the window with its teal shutters and the sea in it, a trunk at the foot of each, and a ceiling fan that ticks on every fourth turn."},"commons_shore":{"name":"The Commons — The Beach Behind the Row","zone":"dorms","part":"commons_beach","sight":"Behind the bungalows the stilts stand in soft sand, and past the last palm the south cove opens: a wide, shallow curve of pale sand, a tide line of shells and sea-glass, and then nothing but water to the horizon."},"commons_kitchen":{"name":"Bungalow 1 — Mama's Kitchen","zone":"dorms","part":"commons_beach","sight":"Bungalow 1, the biggest on the row, is one open kitchen and one long table under a tin roof, walls hung with dented pans, strings of garlic and twelve years of group photographs. A blackened range roars; a radio plays boleros through static."},"bonfire_pit":{"name":"The Bonfire Pit","zone":"dorms","part":"commons_beach","sight":"A ring of sea-smoothed logs around a pit of black stones at the east end of the cove, where the sand is firm and the palms lean out to listen. By day it is just ash and driftwood."},"rare_lobby":{"name":"Rare Hall — Lobby","zone":"dorms","sight":"A proper dormitory at last: a four-story sandstone block on the main campus with a blue-carpeted lobby, a wall of brass mailboxes, a noticeboard under glass and a lift that works on alternate days."},"rare_room":{"name":"A Room in Rare Hall","zone":"dorms","part":"rare_lobby","sight":"A tidy twin room with two desks, two beds, a sink and a window over the campus roofs — small, but every surface belongs to somebody."},"rare_common_room":{"name":"Rare Hall — Common Room","zone":"dorms","part":"rare_lobby","sight":"A long first-floor lounge with blue sofas, a kitchenette, a karaoke machine under a dust cover and a big table permanently set up for eight-player draft. A whiteboard tracks the floor-versus-floor ladder league in four colors of marker."},"spectral_lobby":{"name":"Spectral Tower — Atrium","zone":"dorms","sight":"A white tower stands on the western cliff, and its atrium is seven stories of air: marble floor, a glass lift, a chandelier of prismatic card-shaped crystals that throws slow rainbows on the walls. A fountain whispers."},"spectral_suite":{"name":"A Suite in Spectral Tower","zone":"dorms","part":"spectral_lobby","sight":"A corner suite the size of a whole Commons bungalow: a bedroom, a sitting room with a private duel table, a bathroom with a tub you could swim in, and a curved window full of ocean. The furniture is pale and the carpets swallow sound."},"spectral_terrace":{"name":"Spectral Terrace Pool","zone":"dorms","part":"spectral_lobby","sight":"The tower's seventh-floor terrace juts over the cliff: an infinity pool that pours its edge into open sky, white cabanas, a bar of pale marble with a silent attendant. The drop below is two hundred feet to surf."},"umbra_house":{"name":"Umbra House","zone":"dorms","sight":"On the north ridge, forty minutes above campus where the pines give way to jungle, stands a dark three-story house of volcanic stone with a slate roof and tall shuttered windows, its south front caged in scaffolding."},"umbra_room9":{"name":"Umbra House — Room 9","zone":"dorms","part":"umbra_house","sight":"A narrow study under the eaves, gray with nine years of dust. Bookshelves bow under site reports and bound rubbings; a field desk stands by the window with an oil lamp, a cold pipe and a mug with a dried ring in it."},"harbor":{"name":"Port Mulligan Harbor","zone":"town","sight":"A horseshoe of stone quay around green water, crowded with painted fishing boats, lobster pots and drying nets. Pastel houses climb the hill behind in tiers."},"main_street":{"name":"Main Street","zone":"town","sight":"One steep cobbled street runs from the harbor to the church, hung with bunting and booster-wrapper garlands, every shopfront painted a different sherbet color."},"card_shop":{"name":"The Sleeve & Binder","zone":"town","sight":"A deep, narrow shop halfway up Main Street, its window a mosaic of single cards in stands. Inside: glass counters of singles sorted by color and price, a wall of binders, long boxes of bulk at one SC a card, and at the back eight scarred tournament …"},"night_market":{"name":"The Night Market","zone":"town","sight":"After sunset the customs yard fills with awnings, paper lanterns and smoke from a dozen grills. Stalls sell skewers, shaved ice, counterfeit sleeves, lucky dice, cards in languages you cannot read and things that might be antiques."},"bar":{"name":"The Mulligan","zone":"town","sight":"A low harbor-front bar with a ship's figurehead over the door and a sign of seven cards being thrown back into a deck."},"cafe":{"name":"Café Cantrip","zone":"town","sight":"A sunny corner café at the top of Main Street with blue shutters, a tiled terrace and tables just big enough for two cups and two decks. The pastry case is a small exhibition; the chalkboard menu lists drinks named after Spells."},"arcade":{"name":"Coin-Op Cove","zone":"town","sight":"A dim cave of a building near the quay, loud with chiptune and flashing in six colors: rows of old cabinets, a claw machine full of card-themed plushies, air hockey, a dance pad, and a line of first-generation Pixel Parties holo-pods where the Heroes are …"},"boutique":{"name":"Maison Topdeck","zone":"town","sight":"A narrow shop with a bow window, a bell that sings two notes and racks of things too good for an island: gowns, linen suits, hats, gloves, one wall of masks. A long mirror in a gilded frame makes everyone look taller."},"pawn_shop":{"name":"Second Draw Pawn & Loan","zone":"town","sight":"Three steps down from an alley off Main Street, behind a window so cluttered it works as a wall: guitars, sextants, diving helmets, wedding rings on a card, and trays of single trading cards in yellowed sleeves."},"fish_market":{"name":"The Fish Market","zone":"town","sight":"An open iron-roofed hall on the quay where the catch is laid on crushed ice: silver heaps, red crabs, an octopus the color of a bruise. Auctioneers rattle in a dialect you half follow; cats patrol; wet stone and scales glitter."},"boathouse":{"name":"The Boathouse","zone":"town","sight":"A tarred timber boathouse on the shingle between town and campus, its slipway running down into clear water. Surfboards, kayaks and two rowing shells hang from the rafters; a sailing dinghy sits on a trolley with its name half repainted."},"lighthouse":{"name":"Mulligan Point Light","zone":"town","sight":"A white tower with a red lantern gallery stands on the rocks at the eastern arm of the bay, a keeper's cottage crouched at its foot among sea-pinks."},"inn":{"name":"The Drowned Anchor Inn","zone":"town","sight":"A half-timbered inn on the quay with flower boxes, a low beamed dining room and a staircase that leans. A fire burns in the grate even in mild weather."},"beach_cove":{"name":"Driftwood Cove","zone":"wild","hike":1,"sight":"A crescent of pale sand between two black lava headlands, with water that goes from glass-green to deep blue in thirty strokes. Bleached driftwood trunks lie like benches; a rope swing hangs from a leaning palm. No building is in sight."},"tide_pools":{"name":"The Tide Pools","zone":"wild","hike":1,"sight":"Beyond the cove the lava shelf runs out flat into the sea, pitted with a hundred pools like spilled mirrors. Each is a small world: anemones, hermit crabs in borrowed shells, a blue starfish, fish the size of a fingernail."},"cliff_path":{"name":"The Cliff Path","zone":"wild","hike":1,"sight":"A goat track cut into the western cliffs, running from below Spectral Tower north toward the sea cave and the campsite. On one side, rock hung with succulents and nesting holes; on the other, nothing, and then the sea. Frigatebirds hang at eye level."},"jungle_trail":{"name":"The Jungle Trail","zone":"wild","hike":1,"sight":"Behind the campus the ground rises into green: tree ferns, strangler figs, vines as thick as your arm, and light that comes down in coins. The trail is red mud and roots, marked every hundred paces with a painted symbol on a trunk."},"waterfall":{"name":"Tarleinn's Falls","zone":"wild","hike":1,"sight":"The stream that feeds the campus drops thirty meters here over a lip of black basalt into a round green pool, and the whole clearing breathes spray. Rainbows stand in it on sunny mornings."},"hot_springs":{"name":"The Wild Hot Springs","zone":"wild","hike":1,"sight":"On a shelf of the mountain's eastern skirt, steam rises through bamboo from a staircase of natural rock pools, each a little cooler than the one above. The water is milky blue, the stone stained ochre and white, and the air smells faintly of struck matches."},"rope_bridge":{"name":"The Rope Bridge","zone":"wild","hike":2,"sight":"The trail ends at a lip of rock and continues as sixty meters of plank and cable over a ravine so deep the river at the bottom is a white thread. The bridge sags in the middle and sings in the wind."},"ruins_field":{"name":"The Ruins Field","zone":"wild","hike":2,"sight":"North of the Split the jungle opens on a plateau of knee-high grass studded with black stones: low walls, toppled pillars, pavements of small square tiles showing through the turf like scales. Nothing stands higher than your shoulder."},"ruin_gate":{"name":"The Ruin Gate","zone":"wild","hike":2,"sight":"Where the avenue meets the mountain there is a wall of fitted black stone four meters high, set back in a notch of the cliff and half curtained with fig roots."},"vault_antechamber":{"name":"The Antechamber","zone":"wild","part":"ruin_gate","hike":2,"sight":"A square hall cut into the living rock. These weeks it is lit by nothing you can find: the tiled walls give back a dim honey-colored glow of their own."},"mosaic_vault":{"name":"The Mosaic Vault","zone":"wild","part":"ruin_gate","hike":2,"sight":"The passage opens into a space too large to see across: a domed cavern whose floor, walls and roof are one continuous mosaic of millions of hand-sized tiles, each a picture — heroes, beasts, storms, cities, faces — and this year, for the first time in nine, glowing faintly from within like embers under ash. They are warm. The air smells of rain on hot stone. At the far end the mosaic simply stops, at a raw opening in the rock that your light does not seem to reach into."},"lava_tubes":{"name":"The Lava Tubes","zone":"wild","hike":2,"sight":"On the volcano's eastern shoulder a collapsed skylight drops into a tunnel as round and smooth as the inside of a pipe, big enough to drive a ferry through. Your torch slides over walls of ropy black glaze and drip-stalactites of frozen lava."},"volcano_rim":{"name":"The Caldera Rim","zone":"wild","hike":2,"sight":"The last hour is bare cinder, red and black, sliding under your boots. Then the ground stops and you are standing on the lip of a bowl a kilometer wide, its floor a jumble of gray rock, yellow sulfur stains and one small steaming lake the color of jade."},"crater":{"name":"The Glass Crater","zone":"wild","hike":3,"sight":"The jungle stops as if cut with a knife. Beyond a ring of flattened, scorched trees lying with their heads all pointing outward, there is a bowl forty meters across lined with fused black glass, smooth as a pupil, still ticking as it cools."},"old_print_works":{"name":"The Old Print Works","zone":"wild","hike":2,"sight":"A long brick building with a sawtooth roof stands in a clearing the jungle is taking back, its chimney wrapped in creeper."},"radio_tower":{"name":"The Radio Tower","zone":"wild","hike":2,"sight":"A red-and-white lattice mast stands on a bald knuckle of the ridge, guyed with cables that moan in the wind. At its foot a concrete hut holds racks of humming equipment, a logbook, a camp chair and a hand-cranked emergency set under a dust cover."},"north_shore":{"name":"The North Shore","zone":"wild","hike":3,"sight":"A gray shingle beach under black cliffs, hammered by surf from an open ocean with nothing beyond it. Drift logs the size of buses are piled along the storm line; the ribs of a wooden trawler stick out of the stones like a picked carcass."},"islet":{"name":"Gull Rock","zone":"wild","hike":2,"sight":"A hump of rock and salt grass the size of a football pitch, with one wind-bent tree, a ruined stone hut and a beach of crushed white shell. Seals haul out on the seaward ledges and regard you with enormous dark eyes."},"sea_cave":{"name":"The Singing Cave","zone":"wild","hike":2,"sight":"The cliff opens in a pointed arch like a church door and the sea goes in. Inside, the light is blue-green and moving, thrown up from the water onto a roof crusted with shells."},"orchard":{"name":"The Old Orchard","zone":"wild","hike":1,"sight":"Row on row of mango, guava, breadfruit and gnarled orange trees run down a sunny slope in the grid the plantation planted a century ago, the grass between them cropped by a few half-wild goats. Windfalls ferment sweetly in the heat and bees work the blossom."},"campsite":{"name":"Windbreak Campsite","zone":"wild","hike":1,"sight":"A grassy hollow ringed by pines and a low dry-stone wall, with six tent platforms, a fire ring of blackened stones, a lean-to full of split wood and a long-drop with a view. Someone has built a duel table from a cable drum."},"summit_shrine":{"name":"The Summit Shrine","zone":"wild","hike":3,"sight":"On the north peak of the rim, above the last cinder and often above the cloud, stands a small roofless square of fitted black stones, open to the sky."},"hollow_field":{"name":"The Cold Table","zone":"special","sight":"The room you were standing in is still there, but it has gone very quiet, as if everyone else were holding their breath. The holograms flicker as they always do; nothing about this game looks special, and that is the worst of it. The table edge is cold where its hands rest. Across from you, the thing wearing your friend's face has named the stake plainly and waits, with real interest, for your move."},"festival_grounds":{"name":"The Festival Grounds","zone":"special","sight":"Overnight the campus has become a fair: striped stalls along the colonnades, strings of paper lanterns from the clock tower to every roof, a stage in front of the fountain, the smell of caramel, grilled corn and gunpowder. Everyone is out of uniform."},"gala_ballroom":{"name":"The Winter Gala Ballroom","zone":"special","sight":"A long mirrored hall under three chandeliers, the parquet polished to water. Round tables with white cloths ring a dance floor; a string quartet saws bravely on a dais; frost-white paper stars hang from the ceiling on threads and turn in the warmth."},"commons_laundry":{"name":"Bungalow 8 — The Laundry","zone":"dorms","part":"commons_beach","sight":"The last bungalow on the row: four washing machines, three dryers, a folding table and a rota that nobody follows. It smells of detergent, and of home."}};
// Lage der Orte: aus der Welt gebacken (map-geo.js, academy/tools/island_map.py)
var PaMapCoords = (typeof PaMapGeo !== "undefined" && PaMapGeo && PaMapGeo.coords) || {};
var PaMapDeps = { C: function () { return PaMapPlaces; }, I: function () { return window.PaMapHost.state(); }, M: function () { return PaMapCoords; }, B: function () { return window.PaMapHost.cast(); },
  KO: function (st, p) { return window.PaMapHost.where(st, p); }, CO: function (st, p) { return window.PaMapHost.name(st, p); } };
var PaMap = (() => {
  "use strict";
  const DEP = PaMapDeps;
  // ---------- deterministisches Rauschen ----------
  const hash = (x, y) => {
    let l = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) >>> 0;
    l = Math.imul(l ^ (l >>> 13), 1274126177) >>> 0;
    return ((l ^ (l >>> 16)) >>> 0) / 4294967296;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (px, py) => (BAYER[(py & 3) * 4 + (px & 3)] + 0.5) / 16;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // ---------- Palette ----------
  const HEX = {
    sea0: "#0c2130", sea1: "#103041", sea2: "#16475a", sea3: "#1f6672", sea4: "#2f8a8a", foam: "#d6f1e8",
    sand: "#e2cb93", sand2: "#bfa36c", bsand: "#55506a", bsand2: "#3f3b52",
    gr0: "#356b35", gr1: "#47823c", gr2: "#5f9c47", gr3: "#7db455", lawn: "#6fae52", lawn2: "#5d9b49", dry: "#8c9a4c", dry2: "#75843f",
    ju0: "#143626", ju1: "#1d4a30", ju2: "#2a653a", ju3: "#3c8445", ju4: "#5fa652",
    ro0: "#262437", ro1: "#3b384f", ro2: "#57546d", ro3: "#77748e", ro4: "#9d9ab0", ro5: "#c3c0d2",
    glass: "#1a1730", glass2: "#2a2550", glint: "#7fd6e8", lava0: "#5c2330", lava1: "#a13a48", lava2: "#d9576b", lava3: "#f2a65e",
    pave: "#d9d2bd", pave2: "#aaa38c", road: "#cfae74", road2: "#8c6f43", trail: "#b08a55", cob: "#a59c8d", cob2: "#8b8375",
    riv: "#3f9bb5", riv2: "#8fd3e0", wood: "#8a6540", wood2: "#573d27",
    roofr: "#c2493f", roofd: "#8a2f33", wall: "#f1e8d0", wall2: "#b9ad96", ink: "#0d0b14", gold: "#e8c170", white: "#f6f2e6",
    p1: "#e39aa0", p2: "#8fc0d8", p3: "#e8c170", p4: "#9fd0a0", p5: "#c9a0dc",
  };
  const u32 = (h) => { const n = parseInt(h.slice(1), 16); return (255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16); };
  const P = {}; for (const k in HEX) P[k] = u32(HEX[k]);

  // ---------- Geografie der Insel ----------
  // Gebacken aus der begehbaren Welt (world.json) von academy/tools/island_map.py nach map-geo.js: ein Code je Zelle (Boden, Wege,
  // Wasser, Stege), dazu Häuser, Boote, die Lage aller Orte und die Schriftzüge. Einheiten: 100 = Bildbreite der Insel-Ansicht.
  const GEO = (typeof PaMapGeo !== "undefined" && PaMapGeo) || { w: 2, h: 2, cell: 2, k: 25, aspect: 0.6, grid: "", bld: [], boats: [], coords: {}, marks: [], regl: [], views: { island: [0, 0, 100] }, ferry: [50, 50], islet: [5, 50], rocks: [] };
  const GW = GEO.w, GH = GEO.h, CU = GEO.k * GEO.cell, ASPECT = GEO.aspect, VH = 100 * ASPECT;
  const G_SEA = 0, G_SAND = 1, G_GRASS = 2, G_MEADOW = 3, G_WOODS = 4, G_JUNGLE = 5, G_ROCK = 6, G_ASH = 7, G_TRAIL = 8, G_ROAD = 9, G_PLAZA = 10, G_PLANK = 11, G_WATER = 12, G_BANK = 13, G_VOID = 14, G_LAVA = 15, G_PIER = 16;
  // Was beim Verkleinern nicht verschwinden darf (Strassen, Stege, Wasserläufe); Pfade dünnen dagegen aus und wirken gestrichelt
  const G_PRIO = [0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 4, 7, 5, 0, 3, 2, 8];
  const smooth = (pts, closed, n) => {
    const o = [], L = pts.length, g = (i) => (closed ? pts[((i % L) + L) % L] : pts[clamp(i, 0, L - 1)]);
    for (let i = 0; i < (closed ? L : L - 1); i++) {
      const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        o.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
                0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
      }
    }
    if (!closed) o.push(pts[L - 1]);
    return o;
  };
  let cells = null, dist = null, rockH = null;
  // Abstand zur nächsten Zelle ausserhalb (Chamfer, in Zellen)
  const chamfer = (inside) => {
    const d = new Float32Array(GW * GH), D = Math.SQRT2;
    for (let i = 0; i < d.length; i++) d[i] = inside(i) ? 1e6 : 0;
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      const i = y * GW + x; let v = d[i]; if (!v) continue;
      if (x && d[i - 1] + 1 < v) v = d[i - 1] + 1;
      if (y) { if (d[i - GW] + 1 < v) v = d[i - GW] + 1; if (x && d[i - GW - 1] + D < v) v = d[i - GW - 1] + D; if (x < GW - 1 && d[i - GW + 1] + D < v) v = d[i - GW + 1] + D; }
      d[i] = v;
    }
    for (let y = GH - 1; y >= 0; y--) for (let x = GW - 1; x >= 0; x--) {
      const i = y * GW + x; let v = d[i]; if (!v) continue;
      if (x < GW - 1 && d[i + 1] + 1 < v) v = d[i + 1] + 1;
      if (y < GH - 1) { if (d[i + GW] + 1 < v) v = d[i + GW] + 1; if (x < GW - 1 && d[i + GW + 1] + D < v) v = d[i + GW + 1] + D; if (x && d[i + GW - 1] + D < v) v = d[i + GW - 1] + D; }
      d[i] = v;
    }
    return d;
  };
  const geoInit = () => {
    if (cells) return;
    cells = new Uint8Array(GW * GH);
    try { const raw = atob(GEO.grid); for (let i = 0, p = 0; i + 1 < raw.length; i += 2) { const n = raw.charCodeAt(i + 1); cells.fill(raw.charCodeAt(i), p, p + n); p += n; } } catch (e) {}
    const land = (i) => cells[i] !== G_SEA && cells[i] !== G_PIER, dl = chamfer(land), ds = chamfer((i) => !land(i));
    dist = new Float32Array(GW * GH);
    for (let i = 0; i < dist.length; i++) dist[i] = (land(i) ? dl[i] - 0.5 : 0.5 - ds[i]) * CU;
    rockH = chamfer((i) => cells[i] === G_ROCK || cells[i] === G_ASH || cells[i] === G_LAVA);
  };
  const bilin = (f, x, y) => {
    const fx = clamp(x / CU - 0.5, 0, GW - 1.001), fy = clamp(y / CU - 0.5, 0, GH - 1.001), i = fx | 0, j = fy | 0, a = fx - i, b = fy - j, k = j * GW + i;
    return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + GW] * (1 - a) + f[k + GW + 1] * a) * b;
  };
  // Küstenabstand in Einheiten: > 0 Land, < 0 See; ein leichtes Rauschen nimmt der Küste das Raster
  const sdf = (x, y) => { geoInit(); return bilin(dist, x, y) + (vnoise(x * 0.45 + 7, y * 0.45 + 3) - 0.5) * 0.5 + (vnoise(x * 1.3, y * 1.3) - 0.5) * 0.3; };
  const cellAt = (x, y) => { const i = (x / CU) | 0, j = (y / CU) | 0; return x < 0 || y < 0 || i >= GW || j >= GH ? G_SEA : cells[j * GW + i]; };
  // Zelle unter einem Bildpunkt der Breite `fp` (Einheiten): die wichtigste im Fussabdruck, sonst die in der Mitte
  const cellFor = (x, y, fp) => {
    const c = cellAt(x, y); if (fp <= CU) return c;
    let best = c, bp = G_PRIO[c];
    const i0 = Math.max(0, ((x - fp / 2) / CU) | 0), i1 = Math.min(GW - 1, ((x + fp / 2) / CU) | 0), j0 = Math.max(0, ((y - fp / 2) / CU) | 0), j1 = Math.min(GH - 1, ((y + fp / 2) / CU) | 0);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = cells[j * GW + i], p = G_PRIO[q]; if (p > bp) { bp = p; best = q; } }
    return best;
  };
  const rockE = (x, y) => Math.min(9, bilin(rockH, x, y)) / 9 + (vnoise(x * 0.55, y * 0.55) - 0.5) * 0.5 + (vnoise(x * 1.7 + 9, y * 1.7) - 0.5) * 0.1;

  // ---------- Geländefarbe je Bildpunkt ----------
  // liefert Farbe; schreibt Biom nach out.b: 0 Meer, 1 Sand, 2 Wiese, 3 Dschungel, 4 Fels, 5 gesperrt (Weg/Wasser/Stadt), 6 Rasen, 7 Flachwasser, 8 Wald
  const ROCKS6 = [P.ro0, P.ro1, P.ro2, P.ro3, P.ro4, P.ro5], ASH6 = [P.ro0, P.ro0, P.ro1, P.ro1, P.bsand, P.ro2];
  const terrain = (x, y, px, py, ppu, out) => {
    const fp = 1 / ppu, c = cellFor(x, y, fp), h = hash(px, py), b = bay(px, py);
    // Stege, Strassen, Plätze und Brücken stehen fest, auch wo das Küstenrauschen darüber ginge
    if (c === G_PIER || c === G_PLANK) { out.b = 5; return (px + py) % 3 ? P.wood : P.wood2; }
    if (c === G_ROAD) { out.b = 5; return h < 0.12 ? P.road2 : P.road; }
    if (c === G_PLAZA) { out.b = 5; return (px + py) % 2 ? P.pave : P.pave2; }
    const d = sdf(x, y);
    if (d < 0 || c === G_SEA) {
      const dep = Math.max(0.01, -d);
      out.b = dep < 2.4 ? 7 : 0;
      if (dep < 0.5 && (px + py * 3) % 9 < 6) return P.foam;
      if (dep > 1.4 && dep < 1.8 && (px * 2 + py) % 11 < 4) return P.sea4;
      if (dep < 1.2) return P.sea4;
      if (dep < 2.4) return (dep - 1.2) / 1.2 > b ? P.sea3 : P.sea4;
      if (dep < 4.2) return (dep - 2.4) / 1.8 > b ? P.sea2 : P.sea3;
      if (dep < 7.5) return (dep - 4.2) / 3.3 > b ? P.sea1 : P.sea2;
      if (py % 7 === 3 && (px + ((py / 7) | 0) * 5) % 17 < 3 && hash((px / 17) | 0, (py / 7) | 0) < 0.55) return P.sea2;
      return (dep - 7.5) / 8 > b ? P.sea0 : P.sea1;
    }
    if (c === G_TRAIL && (fp <= CU ? (px + py) % 4 < 3 : (px + py) % 2 === 0)) { out.b = 5; return P.trail; }   // Pfade gestrichelt, in der Übersicht nur getupft
    if (c === G_WATER) { out.b = 5; return h < 0.2 ? P.riv2 : P.riv; }
    if (c === G_BANK) { out.b = 5; return h < 0.3 ? P.ro3 : P.sand2; }
    if (c === G_VOID) { out.b = 5; return cellAt(x, y - CU) !== G_VOID ? P.ro4 : h < 0.25 ? P.ro1 : P.ro0; }
    if (c === G_LAVA) { out.b = 5; return h < 0.08 ? P.lava3 : h < 0.35 ? P.lava2 : h < 0.7 ? P.lava1 : P.lava0; }
    if (c === G_ROCK || c === G_ASH) {
      out.b = 4;
      if (d < 0.35) return P.ro0;                                   // Klippe: dunkle Kante zur See
      if (d < 1.0 && c === G_ROCK) return px % 3 === 0 ? P.ro1 : h < 0.3 ? P.ro3 : P.ro2;
      const e0 = rockE(x, y), lit = (rockE(x + 0.5, y) - e0 + (rockE(x, y + 0.5) - e0)) * 9;
      const t = clamp(2.5 + lit * 1.9, 0, 4.999), ti = t | 0, hi = t - ti > b ? ti + 1 : ti;
      if (c === G_ASH) return h < 0.05 ? P.ro3 : ASH6[hi];
      return ROCKS6[hi];
    }
    if (c === G_SAND) { out.b = 1; return d < 0.45 && b > 0.5 ? P.sand2 : h < 0.07 ? P.sand2 : P.sand; }
    if (c === G_JUNGLE) { out.b = 3; return h < 0.3 ? P.ju0 : P.ju1; }
    if (c === G_WOODS) { out.b = 8; return h < 0.25 ? P.ju2 : h < 0.5 ? P.gr1 : P.gr0; }
    if (c === G_MEADOW) { out.b = 6; return h < 0.08 ? P.gr2 : vnoise(x * 0.5, y * 0.5) > 0.55 ? P.gr3 : P.lawn; }
    out.b = 2;
    const g = vnoise(x * 0.22 + 2, y * 0.22);
    if (c === G_TRAIL) return P.gr1;
    if (h < 0.06) return P.gr0;
    return g > 0.62 ? (g - 0.62) / 0.2 > b ? P.lawn : P.gr2 : g > 0.38 ? P.gr2 : (0.38 - g) / 0.2 > b ? P.gr1 : P.lawn2;
  };

  // ---------- Ansichten ----------
  // r = [links, oben, Breite] in Einheiten; die Höhe folgt aus dem Seitenverhältnis des Bildes (ASPECT)
  const GV = GEO.views || {};
  const VIEWS = {
    island: { r: GV.island || [0, 0, 100], name: "Island", comp: [0.02, 0.03], scale: [10, "1 km"], sc: [0.83, 0.07] },
    campus: { r: GV.campus || [0, 20, 50], name: "Campus", comp: [0.02, 0.03], scale: [5, "500 m"], sc: [0.04, 0.94] },
    town: { r: GV.town || [45, 20, 55], name: "Port Mulligan", comp: [0.02, 0.03], scale: [5, "500 m"], sc: [0.04, 0.94] },
    north: { r: GV.north || [10, 0, 55], name: "Highlands", comp: [0.02, 0.03], scale: [5, "500 m"], sc: [0.8, 0.07] },
  };
  const stamp = (buf, N, rows, map, x0, y0, NH) => {
    NH = NH || N;
    for (let j = 0; j < rows.length; j++) {
      const y = y0 + j; if (y < 0 || y >= NH) continue;
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i], x = x0 + i; if (ch === "." || x < 0 || x >= N) continue;
        buf[y * N + x] = map[ch];
      }
    }
  };
  const TREE_S = [".hl.", "hlmm", "lmmd", ".dd."], TREE_L = ["..hl..", ".hllm.", "hllmmd", "llmmdd", ".mmdd.", "..dd.."], TREE_M = [".hll.", "hlmmd", "lmmdd", ".mdd."], TREE_T = ["hl", "md"];
  const PALM = ["g.gg.", ".ggGg", "g.n.g", "..n..", "..n.."], PALM_L = [".gg.gg.", "g.ggg.g", ".gGnGg.", "g..n..g", "...n...", "...n...", "...N..."];
  const TMAP = [{ h: P.ju4, l: P.ju3, m: P.ju2, d: P.ju1 }, { h: P.ju3, l: P.ju3, m: P.ju2, d: P.ju0 }, { h: P.gr3, l: P.ju4, m: P.ju3, d: P.ju1 }];
  const PMAP = { g: P.ju4, G: P.ju2, n: P.wood, N: P.wood2 };
  const HOUSE_T = ["rrr", "RRR", "wcw"], HOUSE = ["rrrr", "RRRR", "wwcw", "wnwc"], HOUSE_M = [".rrrr.", "rrrrrr", "RRRRRR", "wwcwww", "wnwcbw"], HOUSE_L = [".rrrrr.", "rrrrrrr", "RRRRRRR", "wwwwcww", "wbwwcbw", "wwnwcww"];
  const BOAT_T = [".w.", "nnn"], BOAT = ["..w..", ".ww..", "nnnnn", ".NNN."], BOAT2 = ["...w...", "..ww...", ".www...", "nnnnnnn", ".NNNNN."];
  const FERRY = ["......SS......", ".....rSSr.....", "...wwwwwwwww..", "..wbwbwbwbwbw.", "wwwwwwwwwwwwww", "RRRRRRRRRRRRRR", ".RRRRRRRRRRRR."], FERRY_T = ["...SS...", ".wwwwww.", "wwbwbwww", "RRRRRRRR"];
  const ROCK = [".tt.", "tssS", "sSSS"], ROCK_L = ["..tt..", ".ttss.", "ttssSS", "tsSSSS"];
  const GULL = ["w.w", ".w."];
  // Kompassrose und Maßstab auf eine Leinwand (Bild N × NH Punkte): in der Grundansicht ins Bild gebacken, im Zoom als feste Ebene über der Karte
  const decor = (ctx, V, ppu, N, NH) => {
    const mid = ppu > 2.6, R = mid ? 11 : N < 200 ? 6 : 9, cx = Math.round(V.comp[0] * N) + R + 3, cy = Math.round(V.comp[1] * N) + R + 6;
    const fr = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    fr(HEX.ink, cx - R - 3, cy - R - 7, 2 * R + 7, 2 * R + 11); fr(HEX.sea1, cx - R - 2, cy - R - 6, 2 * R + 5, 2 * R + 9);
    for (let i = 0; i <= R; i++) {
      const w = Math.max(0, ((R - i) / 3) | 0);
      fr(HEX.white, cx - w, cy - i, w + 1, 1); fr(HEX.ro3, cx + 1, cy - i, w, 1);
      fr(HEX.ro3, cx - w, cy + i, w + 1, 1); fr(HEX.white, cx + 1, cy + i, w, 1);
      fr(HEX.ro3, cx - i, cy - w, 1, w + 1); fr(HEX.white, cx - i, cy + 1, 1, w);
      fr(HEX.white, cx + i, cy - w, 1, w + 1); fr(HEX.ro3, cx + i, cy + 1, 1, w);
    }
    for (let i = 1; i < R * 0.55; i++) for (const [a, b2] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) fr(HEX.gold, cx + a * i, cy + b2 * i, 1, 1);
    fr(HEX.roofr, cx, cy - R, 1, 3); fr(HEX.gold, cx, cy, 1, 1);
    for (const [i, j] of [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 1], [2, 2], [3, 3], [4, 0], [4, 1], [4, 2], [4, 3], [4, 4]]) fr(HEX.gold, cx - 2 + i, cy - R - 5 + (j * 4 / 5 | 0), 1, 1);
    const sl = Math.round(V.scale[0] * ppu), sx = Math.round(V.sc[0] * N), sy = Math.round(V.sc[1] * NH);
    fr(HEX.ink, sx - 1, sy - 1, sl + 2, 4);
    for (let i = 0; i < 4; i++) fr(i % 2 ? HEX.ink : HEX.white, sx + Math.round((sl * i) / 4), sy, Math.round((sl * (i + 1)) / 4) - Math.round((sl * i) / 4), 2);
    return { sc: [sx, sy, sl], res: [[cx - R - 3, cy - R - 7, cx + R + 4, cy + R + 4], [sx - 2, sy - 5, sx + sl + 26, sy + 5]] };
  };
  const cache = new Map();
  const render = (vk, N) => {
    const key = vk + ":" + N; if (cache.has(key)) return cache.get(key);
    geoInit();
    const V = VIEWS[vk], [vx, vy, vs] = V.r, ppu = N / vs, NH = Math.round(N * ASPECT), M = DEP.M() || {};
    const cv = document.createElement("canvas"); cv.width = N; cv.height = NH;
    const ctx = cv.getContext("2d"), img = ctx.createImageData(N, NH), buf = new Uint32Array(img.data.buffer), B = new Uint8Array(N * NH), out = { b: 0 };
    const U = (px) => vx + ((px + 0.5) / N) * vs, V2 = (py) => vy + ((py + 0.5) / N) * vs;
    for (let py = 0; py < NH; py++) for (let px = 0; px < N; px++) { out.b = 0; buf[py * N + px] = terrain(U(px), V2(py), px, py, ppu, out); B[py * N + px] = out.b; }
    // Strassen bekommen unten eine dunkle Kante (wie gezeichnet, nicht wie gerastert)
    for (let py = NH - 2; py >= 0; py--) for (let px = 0; px < N; px++) { const k = py * N + px; if (buf[k] === P.road && buf[k + N] !== P.road && buf[k + N] !== P.road2 && B[k + N] !== 5) buf[k + N] = P.road2; }
    const big = ppu > 5.2, mid = ppu > 2.6, at = (px, py) => (px < 0 || py < 0 || px >= N || py >= NH ? 5 : B[py * N + px]);
    const toPx = (x, y) => [Math.round(((x - vx) / vs) * N), Math.round(((y - vy) / vs) * N)];
    const dot = (X, Y, c) => { if (X >= 0 && Y >= 0 && X < N && Y < NH) buf[Y * N + X] = c; };
    // Riffe und Möwenfelsen: einzelne Felsen im flachen Wasser
    const reef = [...(GEO.rocks || [])];
    for (let k = 0; k < 90 && reef.length < 22; k++) { const x = hash(k, 51) * 100, y = hash(k, 52) * VH, d = bilin(dist, x, y); if (d < -1.1 && d > -3.2) reef.push([x, y]); }
    for (const [x, y] of reef) { const [px, py] = toPx(x, y); if (at(px, py) === 0 || at(px, py) === 7) { stamp(buf, N, mid ? ROCK_L : ROCK, { t: P.ro4, s: P.ro3, S: P.ro1 }, px, py, NH); dot(clamp(px + 1, 0, N - 1), py + (mid ? 4 : 3), P.foam); } }
    // Ruinensteine
    if (M.ruins_field) for (let k = 0; k < 26; k++) {
      const x = M.ruins_field[0] + (hash(k, 91) - 0.5) * 6, y = M.ruins_field[1] + (hash(k, 92) - 0.5) * 3.4, [px, py] = toPx(x, y), a = at(px, py);
      if (a === 2 || a === 6) stamp(buf, N, mid ? (k % 3 ? ["tt", "ts", "ss", "SS"] : ["ttt.", "sSSt"]) : k % 3 ? ["t", "s"] : ["ts"], { t: P.ro5, s: P.ro3, S: P.ro1 }, px, py, NH);
    }
    // Obstgarten: Baumreihen
    if (M.orchard) for (let r = -3; r <= 3; r++) for (let c = -3; c <= 3; c++) {
      const x = M.orchard[0] + c * 0.62, y = M.orchard[1] + 0.9 + r * 0.62; if (Math.hypot(c, r) > 3.3) continue;
      const [px, py] = toPx(x, y), a = at(px, py); if (a !== 2 && a !== 6) continue;
      stamp(buf, N, mid ? [".hl.", "hlmo", "lmmd", ".dd."] : ["hl", "md"], { h: P.gr3, l: P.ju4, m: P.ju3, d: P.ju1, o: P.lava3 }, px - 1, py - 1, NH);
    }
    // Bäume (Dschungel dicht, Wald licht, Wiese vereinzelt) und Palmen am Strand
    const cell = big ? 5 : mid ? 4 : 3, ts = big ? [TREE_L, TREE_M] : mid ? [TREE_M, TREE_S] : [TREE_S, TREE_T];
    for (let gy = -1; gy * cell < NH + cell; gy++) for (let gx = -1; gx * cell < N + cell; gx++) {
      const hx = hash(gx + 300, gy), hy = hash(gx, gy + 300), hv = hash(gx + 77, gy + 13);
      const px = gx * cell + ((hx * cell) | 0) + ((gy & 1) * cell >> 1), py = gy * cell + ((hy * cell) | 0), bi = at(px + 2, py + 2);
      if (bi === 3 || (bi === 8 && hv < 0.72)) {
        const lit = hash(gx + 5, gy + 900) < 0.3;
        const tm = bi === 8 ? TMAP[hv < 0.4 ? 2 : 0] : TMAP[lit ? 2 : hv < 0.3 ? 1 : 0], sp = ts[hv < 0.55 ? 0 : 1];
        if (at(px, py + sp.length - 1) === 5 || at(px + sp[0].length - 1, py) === 5 || at(px + 1, py + 1) === 5) continue;
        for (let i = 1; i < sp[0].length; i++) { const k = clamp(py + sp.length, 0, NH - 1) * N + clamp(px + i, 0, N - 1); if (B[k] === 3 || B[k] === 8) buf[k] = P.ju0; }
        stamp(buf, N, sp, tm, px, py, NH);
      } else if ((bi === 2 || bi === 6) && hv < (bi === 2 ? 0.07 : 0.03) && at(px, py) === bi && at(px + 3, py + 3) === bi) {
        stamp(buf, N, mid ? TREE_M : TREE_S, TMAP[2], px, py, NH);
      } else if (bi === 1 && hv < (mid ? 0.26 : 0.16) && V2(py) > VH * 0.5 && at(px + 3, py + 4) === 1) {
        stamp(buf, N, mid ? PALM_L : PALM, PMAP, px, py, NH);
      }
    }
    // Häuser (aus der Welt: jedes Haus der Karten steht hier als Häuschen; Pastelldächer in der Stadt)
    const roofs = [P.p1, P.p2, P.p3, P.p4, P.p5, P.roofr], bl = GEO.bld || [];
    for (let k = 0; k + 2 < bl.length; k += 3) {
      const x = (bl[k] + 0.5) * CU, y = (bl[k + 1] + 0.5) * CU, [px, py] = toPx(x, y); if (px < -8 || py < -8 || px > N + 8 || py > NH + 8) continue;
      const hs = big ? (bl[k + 2] ? HOUSE_L : HOUSE_M) : mid ? (bl[k + 2] ? HOUSE_M : HOUSE) : bl[k + 2] ? HOUSE : HOUSE_T, x0 = px - (hs[0].length >> 1), y0 = py - hs.length + 1;
      stamp(buf, N, hs, { r: roofs[(hash(bl[k], bl[k + 1] + 7) * roofs.length) | 0], R: P.roofd, w: P.wall, c: P.wall2, n: P.wood2, b: P.sea2 }, x0, y0, NH);
      for (let j = 0; j < hs.length; j++) for (let i = 0; i < hs[0].length; i++) { const X = x0 + i, Y = y0 + j; if (X >= 0 && Y >= 0 && X < N && Y < NH) B[Y * N + X] = 5; }
    }
    // Boote
    const bo = GEO.boats || [];
    for (let k = 0; k + 1 < bo.length; k += 2) {
      const [px, py] = toPx((bo[k] + 0.5) * CU, (bo[k + 1] + 0.5) * CU), a = at(px, py), q = k >> 1; if (a !== 0 && a !== 7 && a !== 1) continue;
      if (!mid && q % 2) continue;
      const sp = big ? BOAT2 : mid ? BOAT : BOAT_T;
      stamp(buf, N, sp, { w: q % 2 ? P.white : P.p3, n: [P.roofr, P.p2, P.wood, P.p4][q % 4], N: P.wood2 }, px - (sp[0].length >> 1), py - (sp.length >> 1), NH);
    }
    { // Fährroute und Fähre „Second Chance“
      const [f0, f1] = GEO.ferry, rt = smooth([[f0 + 1, f1 + 0.6], [f0 + 4, f1 + 2.6], [f0 + 11, f1 + 4.4], [f0 + 22, f1 + 5.6], [f0 + 40, f1 + 6.4], [f0 + 70, f1 + 7]], false, 14);
      for (let i = 0; i < rt.length; i++) if (i % 2 === 0) { const [px, py] = toPx(rt[i][0], rt[i][1]); if (at(px, py) === 0 || at(px, py) === 7) dot(px, py, P.foam); }
      const [fx, fy] = toPx(f0, f1), fs = mid ? FERRY : FERRY_T;
      stamp(buf, N, fs, { S: P.ro1, r: P.roofr, w: P.white, b: P.sea2, R: P.roofd }, fx - (fs[0].length >> 1), fy - (fs.length >> 1), NH);
    }
    if (GEO.islet) { const [px, py] = toPx(GEO.islet[0], GEO.islet[1]); stamp(buf, N, GULL, { w: P.white }, px + 2, py - 4, NH); stamp(buf, N, GULL, { w: P.white }, px - 5, py - 2, NH); }
    // Wasserfall-Gischt
    if (M.waterfall) { const [px, py] = toPx(M.waterfall[0], M.waterfall[1] - 0.4); for (let i = -1; i <= 1; i++) for (let j = 0; j < (mid ? 3 : 2); j++) if ((i + j) & 1) dot(px + i, py + j, P.white); }
    ctx.putImageData(img, 0, 0);
    // Zoomebene (Ausschnitt mit Rand zum Verschieben): Kompass und Maßstab liegen als feste Ebene darüber (decor in panel)
    if (!V.plane) { const d = decor(ctx, V, ppu, N, NH); cv._sc = d.sc; cv._res = d.res; }
    cache.set(key, cv); return cv;
  };

  // ---------- Orts-Symbole ----------
  const SC = { k: "#0d0b14", w: "#f6f2e6", c: "#b9ad96", r: "#c2493f", R: "#8a2f33", b: "#3f9bb5", B: "#2a6f85", l: "#8fd3e0", g: "#5f9c47", G: "#2a653a", h: "#9fd98a",
    y: "#e8c170", o: "#f2a65e", n: "#8a6540", N: "#573d27", s: "#77748e", S: "#3b384f", t: "#c3c0d2", p: "#e39aa0", v: "#6b5ca5", V: "#a58be0", m: "#d9576b", e: "#e2cb93", d: "#1a1730" };
  const SPR = {
    hall: ["......r......", "....rrrrr....", "..rrrrrrrrr..", "rrrrrrrrrrrrr", ".ccccccccccc.", ".wcwcwcwcwcw.", ".wcwcwcwcwcw.", ".wcwcNNNcwcw.", ".wcwcNNNcwcw.", "ttttttttttttt"],
    school: [".....y.....", ".....n.....", "..rrrrrrr..", ".rrrrrrrrr.", "rrrrrrrrrrr", ".wwwwwwwww.", ".wbwbwbwbw.", ".wwwwwwwww.", ".wbwwNwwbw.", ".wwwwNwwww."],
    clock: ["....y....", "...rrr...", "..rrrrr..", "..wwwww..", "..wlllw..", "..wlklw..", "..wlkkw..", "..wlllw..", "..wwwww..", "..wcwcw..", "..wwwww..", ".wwcwcww.", ".ccNNNcc."],
    spire: ["....y....", "....y....", "...www...", "...wyw...", "..wwwww..", "..wlwlw..", "..wwwww..", "..wlwlw..", "..wwwww..", "..wlwlw..", ".ywwwwwy.", ".wwwNwww.", "yyyyNyyyy"],
    fountain: [".....l.....", "...l.l.l...", "..l..w..l..", ".....w.....", "....www....", ".ttttttttt.", "tblbblbblbt", "tbbblbbbbbt", ".ttttttttt."],
    arena: ["...ttttttt...", ".ttsssssssstt", "tssrrrrrrrsst".slice(0, 13), "tsrggggggrrst".slice(0, 13), "tsrgghgggrrst".slice(0, 13), "tssrrrrrrrsst".slice(0, 13), ".ttsssssssstt", "..SttttttttS.", "..S.S.SS.S.S."],
    dome: ["....ttttt....", "..ttwwwwwtt..", ".twwlwwwwsst.", ".twlwwwwwsst.", "twwwwwwwwssst", "twwwwwwwsssst", "tcccccccccsst", "tcNNcccccNNct".slice(0, 13), "ttttttttttttt"],
    duel: ["rrrr...bbbb", "rwwr...bwwb", "rwwr.y.bwwb", "rwwryyybwwb", "rrrr.y.bbbb", "...y...y...", "..yyy.yyy..", ".ttttttttt.", "ttttttttttt"],
    lab: ["....www....", "....wlw....", "....wlw....", "....wlw....", "...wlllw...", "..wlhhhlw..", ".wlhhhhhlw.", ".whhhGhhhw.", ".whhhhhhhw.", "..wwwwwww.."],
    studio: ["..........m", ".........m.", "..y.....m..", ".yyy...s...", "..y...s....", ".rrrrsrrrr.", "rrrrrrrrrrr", ".wwwwwwwww.", ".wmwwwwbbw.", ".wwwwNwbbw.", ".wwwwNwwww."],
    book: ["...........", ".rrrr.rrrr.", "rwwwwrwwwwr", "rwkkwrwkkwr", "rwwwwrwwwwr", "rwkkwrwkkwr", "rwwwwrwwwwr", "rwkkwrwkkwr", "rrrrrrrrrrr", ".RRRR.RRRR."],
    archive: [".yyyyyyyyy.", "ynnnnnnnnny", "ynwwnwwnwwn", "ynwrnwbnwgn".slice(0, 11), "ynnnnnnnnny", "ynwwnwwnwwn".slice(0, 11), "ynwbnwrnwvn".slice(0, 11), "ynnnnnnnnny", "ynnnnynnnny", ".yyyyyyyyy."],
    food: ["t.t.t...tt.", "t.t.t..ttt.", "t.t.t..ttt.", "ttttt..ttt.", ".ttt...ttt.", "..t.....t..", "..t.....t..", "..t.....t..", "..t.....t..", "..t.....t.."],
    lounge: ["...........", ".vvvvvvvvv.", "vVVVVVVVVVv", "vVVVVVVVVVv", "vvvvvvvvvvv", "VvVVVVVVVvV", "VvVVVVVVVvV", "VVVVVVVVVVV", "vvvvvvvvvvv", "N.........N"],
    council: ["n..........", "nyyyyyyyy..", "nyvvvvvvyy.", "nyvvyvvvvy.", "nyvyyyvvyy.", "nyvvyvvyy..", "nyvvvvvvyy.", "nyyyyyyyyy.", "n..........", "n..........", "n.........."],
    office: ["...n.......", "...nyyy....", "...nyy.....", "...n.......", "..rrrrrrr..", ".rrrrrrrrr.", "rrrrrrrrrrr", ".wwwwwwwww.", ".wywwwwwyw.", ".wwwwNwwww.", ".wywwNwwyw.", "ttttttttttt"],
    workshop: ["....ss.....", ".s..ss..s..", ".ssssssss..", "..ssttss...", "ssstddtsss.", "ssstddtsss.", "..ssttss.nn", ".ssssssssnn", ".s..ss..nn.", "....ss.nn.."],
    medic: ["..wwwwwww..", ".wwwwwwwww.", "wwwwmmmwwww", "wwwwmmmwwww", "wwmmmmmmmww", "wwmmmmmmmww", "wwmmmmmmmww", "wwwwmmmwwww", "wwwwmmmwwww", ".wwwwwwwww.", "..wwwwwww.."],
    gym: ["...........", ".ss.....ss.", ".ss.....ss.", "sss.....sss", "sssttttttss".slice(0, 11), "sssttttttss".slice(0, 11), "sss.....sss", ".ss.....ss.", ".ss.....ss.", "..........."],
    pool: [".ttttttttt.", "tbbbbbbbbbt", "tblbbblbbbt", "tbblbbblbbt", "tbbbbbbbbbt", "tblbbblbbbt", "tbblbbblbbt", "tbbbbbbbbbt", ".ttttttttt.", "..s.....s.."],
    spa: ["..w...w....", ".w...w...w.", "..w...w.w..", ".w...w...w.", "...........", ".sssssssss.", "sblbbblbbbs", "sbblbbblbbs", "sbbbbbbbbbs", ".sssssssss."],
    garden: ["....h......", "...hgh..h..", "..hgGgh.gh.", "...hgh.hgGh", "....g...gh.", "....g...g..", ".nnnnnnnnn.", ".neeeeeeen.", ".nnnnnnnnn.", "..N.....N.."],
    greenhouse: ["....lll....", "...lwlwl...", "..lwlllwl..", ".lwllgllwl.", "lwlglgglwwl".slice(0, 11), "wwwwwwwwwww", "wlglwlwgllw", "wlggwlwgglw", "wlglwNwlglw", "wwwwwNwwwww"],
    shop: ["...........", ".rrrrrrrrr.", "rrrrrrrrrrr", "rwrwrwrwrwr", "wrwrwrwrwrw", ".wwwwwwwww.", ".wbbbwNNww.", ".wbbbwNNww.", ".wwwwwNNww.", "ttttttttttt"],
    theatre: [".yyyyyyyyy.", "yrrrrrrrrry", "yrRrrrrrRry", "yRr.....rRy", "yr.......ry", "yr..www..ry", "yr.wkwkw.ry", "yr.wwwww.ry", "yr..wkw..ry", "nnnnnnnnnnn", "NNNNNNNNNNN"],
    observatory: ["....ttt....", "..ttwwkkt..", ".twwwkksst.", ".twwkkssst.", "twwkkssssst", "tttttttttts".slice(0, 11), ".wwwwwwwww.", ".wcwwwwwcw.", ".wcwwNwwcw.", ".wwwwNwwww."],
    board: ["...........", "nnnnnnnnnnn", "neeeeeeeeen", "newweymmeen".slice(0, 11), "newweyeeeen".slice(0, 11), "neeeeebbwen".slice(0, 11), "nevveebbeen".slice(0, 11), "neeeeeeeeen", "nnnnnnnnnnn", ".n.......n.", ".n.......n."],
    hatch: ["...........", ".sssssssss.", "sSSSSSSSSSs", "sSkkkkkkkSs", "sSkyykkkkSs".slice(0, 11), "sSkkkkkkkSs", "sSkkkknnkSs".slice(0, 11), "sSkkknnkkSs".slice(0, 11), "sSSSSSSSSSs", ".sssssssss."],
    hut: ["...........", "....nnn....", "..nnnnnnn..", ".nnyyyyynn.", "nnyyyyyyynn", ".wwwwwwwww.", ".wbwwNNwbw.", ".wwwwNNwww.", ".n.......n.", ".n.......n."],
    bed: ["...........", "n..........", "n.........n", "nwww......n", "nwwwbbbbbbn", "nbbbbbbbbbn", "nnnnnnnnnnn", "n.........n", "n.........n"],
    palm: ["..gg..ggg..", ".gggggGgg..", "gg.gGgggGg.", "g.ggngg.gg.", "..g.n..g.g.", "....n....g.", "....n......", "....n......", "eeeennneeee", ".eeeeeeeee."],
    pot: ["...w...w...", "....w...w..", "...w...w...", "...........", "s.sssssss.s", "sssssssssss", ".sSSSSSSSs.", ".sSSSSSSSs.", ".sSSSSSSSs.", "..sssssss.."],
    fire: [".....o.....", "....om.....", "...omo.o...", "...mmo.om..", "..ommyomo..", "..mmyyymm..", "..myywyym..", ".nmmyyymmn.", "nnnnmmmnnnn", ".NNnnnnnNN."],
    dorm: ["...........", ".bbbbbbbbb.", "bbbbbbbbbbb", "BBBBBBBBBBB", "wwwwwwwwwww", "wlwlwlwlwlw", "wwwwwwwwwww", "wlwlwlwlwlw", "wwwwwNwwwww", "wlwlwNwlwlw", "ttttttttttt"],
    haunt: ["...S.......", "..SSS...S..", ".SSSSS.SSS.", "SSSSSSSSSSS", "vvvvvvvvvvv", "vkvvkvvkvvv".slice(0, 11), "vvvvvvvvvvv", "vkvvvNvvkvv".slice(0, 11), "vvvvvNvvvvv", "s.s.s.s.s.s"],
    door: ["..nnnnnnn..", ".nNNNNNNNn.", ".nNnnnnnNn.", ".nNnnnnnNn.", ".nNnnnnnNn.", ".nNnnnynNn.", ".nNnnnnnNn.", ".nNnnnnnNn.", ".nNnnnnnNn.", ".nNNNNNNNn."],
    gate: ["y.........y", "tt.......tt", "ttrrrrrrrtt", "ttyyyyyyytt", "tt.......tt", "tt.S.S.S.tt", "tt.S.S.S.tt", "tt.S.S.S.tt", "tt.S.S.S.tt", "ss.......ss"],
    pier: ["...........", "..m........", "..mm.......", "..m........", "n.n.n.n.n.n", "nnnnnnnnnnn", "N.N.N.N.N.N", "N.N.N.N.N.N", "b.b.b.b.b.b", ".b.b.b.b.b."],
    ferry: [".....SS......", "....rSSr.....", "..wwwwwwwww..", ".wwbwbwbwbww.", "wwwwwwwwwwwww", "RRRRRRRRRRRRR", ".RRRRRRRRRRR.", "b.bb.bbb.bb.b"],
    anchor: ["....sss....", "....s.s....", "....sss....", "..sssssss..", ".....s.....", ".....s.....", "s....s....s", "ss...s...ss", ".ss..s..ss.", "..sssssss..", "....sss...."],
    street: ["....yyy....", "....yoy....", "....yyy....", ".....S.....", ".p...S...l.", "ppp..S..lll", "ppp..S..lll", "www..S..www", "wNw..S..wNw", "ttttttttttt"],
    cards: ["..bbbbbb...", "..bwwwwbvv.", "..bwmmwbwvv".slice(0, 11), ".rbwmmwbwwv", "rrbwwwwbwwv", "rwbwwwwbywv", "rwbbbbbbwwv", "rwwrr.vwwwv", "rwwwr.vvvvv", "rrrrr......"],
    stall: [".....y.....", ".mmwmmwmmw.", "mmwmmwmmwmm", "mwmmwmmwmmw".slice(0, 11), ".n.......n.", ".n.o.y.o.n.", ".nnnnnnnnn.", ".neeeeeeen.", ".nnnnnnnnn.", ".n.......n."],
    mug: ["..www.ww...", ".wwwwwwww..", ".wwwwwwww..", ".yyyyyyyytt", ".yoyyyyyy.t", ".yoyyyyyy.t", ".yoyyyyyy.t", ".yoyyyyyytt", ".yyyyyyyy..", "..nnnnnn..."],
    cup: ["...w..w....", "....w..w...", "...w..w....", "...........", ".wwwwwwww..", ".wnnnnnnwww", ".wwwwwwww.w", ".wwwwwwwwww", "..wwwwww...", "ttttttttttt"],
    arcade: ["..vvvvvvv..", ".vVVVVVVVv.", ".vdddddddv.", ".vdlddmddv.", ".vdddhdddv.", ".vdddddddv.", ".vvvvvvvvv.", ".vvmvvyyvv.", ".vvmvvvvvv.", ".vVVVVVVVv.", ".vv.....vv."],
    boutique: ["...........", ".ppppppppp.", "ppppppppppp", "pwpwpwpwpwp", "wpwpwpwpwpw", ".wwwwwwwww.", ".wvvwNNwmw.", ".wvvwNNwmw.", ".wwwwNNwww.", "ttttttttttt"],
    pawn: ["...........", ".GGGGGGGGG.", "GGGGGGGGGGG", "GwGwGwGwGwG", "wGwGwGwGwGw", ".wwwwwwwww.", ".wyywNNwyw.", ".wyywNNwww.", ".wwwwNNwww.", "ttttttttttt"],
    fish: ["...........", "...........", "b...lllll..", "bb.lbbbbbl.", "bbblbbbbkbl", "bbbbbbbbbbl", "bbblbbbbbl.", "bb.lllbll..", "b.....b....", "..........."],
    boat: [".....n.....", ".....nw....", ".....nww...", ".....nwww..", ".....nwwww.", ".....n.....", "rrrrrrrrrrr", ".rRRRRRRRr.", "..rrrrrrr..", "b.b.b.b.b.b"],
    lighthouse: ["...yyy...", "y.yyoyy.y", "...yyy...", "...kkk...", "...www...", "...rrr...", "...www...", "..rrrrr..", "..wwwww..", "..rrrrr..", "..wwNww..", ".ssssss.."],
    inn: ["........S..", "...rr...S..", "..rrrr.rS..", ".rrrrrrrrr.", "rrrrrrrrrrr", ".wwwwwwwww.", ".wywwwwwyw.", ".wwwwNwwww.", ".wywwNwwyw.", "ttttttttttt"],
    tide: ["...........", "....o......", "....o......", "oooooooo...", ".oomoooo...", "..ooooo.ll.", "..oo.oo.lbl", ".oo...oo.l.", ".o.....o...", "bbblbbbbblb"],
    sign: ["...........", ".nnnnnnnn..", ".neeeeeenn.", ".nekkkeennn".slice(0, 11), ".neeeeeenn.", ".nnnnnnnn..", "....nn.....", "....nn.....", "....nn.....", "..ggnngg..."],
    falls: ["sswlwlwlwss", "sswlwlwlwss".replace(/l/g, "b").slice(0, 11), "sswlblwlwss", "sswbwlwbwss", "sswlwbwlwss", "sswbwlwlwss", "sswlwlwbwss", "swwwwwwwwws", "wwlwwwwwlww", "blbbwlwbblb"],
    bridge: ["...........", "n.........n", "nn.......nn", "n.nn...nn.n", "n...nnn...n", "nnnnnnnnnnn", "eNeNeNeNeNe", "nnnnnnnnnnn", "S.........S", "SS.......SS"],
    ruin: ["...........", ".tt........", ".tt...tt...", ".ss...tt.t.", ".tt...ss.t.", ".tt...tt.s.", ".ss.t.tt.t.", ".tt.s.ss.t.", "ttttttttttt", ".sss.ss.ss."],
    rgate: [".ttttttttt.", "ttssssssstt", "tt.......tt", "ts.ddddd.st", "tt.ddddd.tt", "tt.ddydd.tt", "st.ddddd.ts", "tt.ddddd.tt", "tt.ddddd.tt", "ss.ddddd.ss"],
    mosaic: [".yyyyyyyyy.", "ybmbybmbyby".slice(0, 11), "ymbybmbybmy".slice(0, 11), "ybybmbybmby".slice(0, 11), "yybmbybmbyy".slice(0, 11), "ybmbybmbyby".slice(0, 11), "ymbybmbybmy".slice(0, 11), "ybybmbybmby".slice(0, 11), "yybmbybmbyy".slice(0, 11), ".yyyyyyyyy."],
    cave: ["...sssss...", "..sstttss..", ".sstsssstS.", ".stskkksSS.", "sstkkkkksSS", "stskkkkkkSS".slice(0, 11), "sskkkkkkkSS", "sskkkkkkkSS", "SSkkkkkkkSS"],
    peak: [".....w.....", "....wwt....", "....wtt....", "...ttsss...", "...tsssS...", "..ttssSSS..", "..tsssSSS..", ".ttsssSSSS.", ".tssssSSSS.", "ttsssSSSSSS"],
    crater: ["...........", "...ttttt...", ".ttsssssSS.", "tssdddddsSS", "tsddlddddSS".slice(0, 11), "tsdddVdddSS".slice(0, 11), "tssdddddsSS", ".ssSSSSSSS.", "..SSSSSSS.."],
    factory: [".......ss..", ".......ss..", ".......SS..", "..s....ss..", ".sS.s..ss..", "sSSsSs.ss..", "sSSSSSsss..", "sdSdSdSss..", "sSSSSSSss..", "sdSNNdSss.."],
    mast: ["....m......", "....s......", "...sss.l...", "...s.s..l..", "..ss.ss.l..", "..s.s.s....", "..ss.ss....", ".ss.s.ss...", ".s.s.s.s...", "ss.....ss.."],
    shore: ["...........", "...........", "....w......", "...www..w..", "..S....www.", "..SS.......", "SSSSSS.....", "bblbbbblbbb", "blbbblbbbbl", "bbbblbbblbb"],
    rock: ["....w.w....", ".....w.....", "....tt.....", "...ttss....", "..ttsssS...", ".ttsssSSS..", ".tssssSSSS.", "ttsssSSSSSS", "lblbblbbblb"],
    tree: ["....hh.....", "..hhggh....", ".hgggogg...", ".ggoggggG..", "hggggggoG..", ".gggoggGG..", "..ggGGGG...", "....nn.....", "....nn.....", "...nnnn...."],
    tent: [".....m.....", ".....n.....", "....yyy....", "...yyoyy...", "...yyoyy...", "..yyookyy..", "..yyokkyy..", ".yyookkkyy.", ".yyokkkkyy.", "nyyokkkkyyn"],
    shrine: ["rrrrrrrrrrr", ".rrrrrrrrr.", "..r.....r..", ".rrrrrrrrr.", "..r.....r..", "..r..y..r..", "..r.yyy.r..", "..r..y..r..", "..r.....r..", ".sss...sss."],
    house: ["........S..", "...yy...S..", "..yyyy.yS..", ".yyyyyyyyy.", "yyyyyyyyyyy", ".wwwwwwwww.", ".wbwwwwwbw.", ".wwwwNwwww.", ".wbwwNwwbw.", "ttttttttttt"],
  };
  const TYP = { ferry_deck: "ferry", ferry_lounge: "ferry", ferry_stern: "ferry", ferry_bridge: "ferry", ferry_dock: "pier", main_gate: "gate", quad: "fountain", lecture_hall: "hall",
    classroom: "school", design_lab: "lab", broadcast_studio: "studio", library: "book", card_archive: "archive", great_arena: "arena", trial_dome: "dome", duel_terraces: "duel",
    cafeteria: "food", student_lounge: "lounge", council_room: "council", faculty_wing: "hall", chancellor_office: "office", chuck_workshop: "workshop", infirmary: "medic",
    infirmary_ward: "bed", gym: "gym", pool: "pool", spa: "spa", rooftop_garden: "garden", clock_tower: "clock", campus_store: "shop", theatre: "theatre", old_observatory: "observatory",
    greenhouse: "greenhouse", job_board: "board", maintenance_tunnels: "hatch", commons_beach: "hut", commons_room: "bed", commons_shore: "palm", commons_kitchen: "pot", bonfire_pit: "fire",
    rare_lobby: "dorm", rare_room: "bed", rare_common_room: "lounge", spectral_lobby: "spire", spectral_suite: "bed", spectral_terrace: "pool", umbra_house: "haunt", umbra_room9: "door",
    harbor: "anchor", main_street: "street", card_shop: "cards", night_market: "stall", bar: "mug", cafe: "cup", arcade: "arcade", boutique: "boutique", pawn_shop: "pawn", fish_market: "fish",
    boathouse: "boat", lighthouse: "lighthouse", inn: "inn", beach_cove: "palm", tide_pools: "tide", cliff_path: "sign", jungle_trail: "sign", waterfall: "falls", hot_springs: "spa",
    rope_bridge: "bridge", ruins_field: "ruin", ruin_gate: "rgate", vault_antechamber: "door", mosaic_vault: "mosaic", lava_tubes: "cave", volcano_rim: "peak", crater: "crater",
    old_print_works: "factory", radio_tower: "mast", north_shore: "shore", islet: "rock", sea_cave: "cave", orchard: "tree", campsite: "tent", summit_shrine: "shrine" };
  const KEYW = [[/light/, "lighthouse"], [/tower|spire/, "clock"], [/arena|stadium/, "arena"], [/dome/, "dome"], [/librar|archive|book/, "book"], [/shop|store|market|boutique/, "shop"],
    [/caf|coffee|tea/, "cup"], [/bar|pub|tavern/, "mug"], [/kitchen|cafeteria|mess|diner/, "food"], [/room|suite|ward|bunk/, "bed"], [/dorm|hall|house/, "dorm"], [/green|garden/, "greenhouse"],
    [/dock|pier|jetty|harbo/, "pier"], [/boat|ferry|ship/, "boat"], [/camp|tent/, "tent"], [/fire/, "fire"], [/cave|tunnel|tube|grotto/, "cave"], [/ruin|temple/, "ruin"], [/gate/, "gate"],
    [/shrine|altar/, "shrine"], [/fall/, "falls"], [/observ/, "observatory"], [/radio|mast|antenna/, "mast"], [/pool|spring|spa|bath/, "pool"], [/beach|cove|shore/, "palm"],
    [/lab|workshop/, "lab"], [/theat|stage/, "theatre"], [/trail|path|road/, "sign"], [/bridge/, "bridge"], [/rock|islet|reef/, "rock"], [/peak|rim|summit|crater/, "peak"]];
  const typeOf = (id, pl) => {
    if (TYP[id]) return TYP[id];
    if (pl?.type && SPR[pl.type]) return pl.type;                       // Orte der Inselerweiterung (95-places.js) bringen ihr Symbol mit
    const s = (id + " " + (pl?.name || "")).toLowerCase();
    for (const [re, t] of KEYW) if (re.test(s)) return t;
    return { campus: "school", dorms: "dorm", town: "house", wild: "sign" }[pl?.zone] || "sign";
  };
  const GREY = { 0: "#3c4254", 1: "#5a6072", 2: "#8087a0", 3: "#a9b0c0" };
  const lum = (h) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; };
  const sprCache = new Map();
  // Symbol als Canvas (mit 1 px dunkler Kontur); grey = „nur gehört“-Schemen
  const sprite = (type, grey) => {
    const key = type + (grey ? "#" : ""); if (sprCache.has(key)) return sprCache.get(key);
    const rows0 = SPR[type] || SPR.sign, w0 = Math.max(...rows0.map((r) => r.length)), rows = rows0.map((r) => r.padEnd(w0, "."));
    const w = w0 + 2, h = rows.length + 2, cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d"), op = (i, j) => j >= 0 && j < rows.length && i >= 0 && i < w0 && rows[j][i] !== ".";
    ctx.fillStyle = grey ? "#1b1d29" : SC.k;
    for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= w0; i++) if (!op(i, j) && (op(i - 1, j) || op(i + 1, j) || op(i, j - 1) || op(i, j + 1))) ctx.fillRect(i + 1, j + 1, 1, 1);
    for (let j = 0; j < rows.length; j++) for (let i = 0; i < w0; i++) {
      const ch = rows[j][i]; if (ch === ".") continue;
      const col = SC[ch] || SC.s; ctx.fillStyle = grey ? GREY[Math.min(3, (lum(col) * 4) | 0)] : col; ctx.fillRect(i + 1, j + 1, 1, 1);
    }
    sprCache.set(key, cv); return cv;
  };
  const LAND = new Set(["quad", "great_arena", "clock_tower", "library", "main_gate", "commons_beach", "rare_lobby", "spectral_lobby", "harbor", "main_street", "lighthouse", "ferry_dock", "cafeteria", "umbra_house"]);
  const QM = ["yyy", "..y", ".y.", "...", ".y."];
  const ZCOL = { campus: "#c2493f", dorms: "#3f9bb5", town: "#e8c170", wild: "#5f9c47" };

  // ---------- Wege zwischen Orten: [von, nach, Art, (Zwischenpunkte)] ; Art: p Pflaster, r Strasse, t Pfad, b Hängebrücke, s Seeweg, g Gleis ----------
  // Strassen, Pfade und Brücken stehen im Gelände selbst (aus der Welt gebacken); hier bleibt nur, was keine Karte hat: der Seeweg.
  const EDGES = [["tide_pools", "islet", "s"]];
  const drawPaths = (ctx, vk, N, known) => {
    const [vx, vy, vs] = VIEWS[vk].r, ppu = N / vs, NH = Math.round(N * ASPECT), M = DEP.M() || {}, big = ppu > 3.6;
    const set = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
    for (const pass of [0, 1]) for (const [a, b, kind, via] of EDGES) {
      if (!known[a] || !known[b] || !M[a] || !M[b]) continue;
      let pts = [M[a], ...(via || []), M[b]];
      if (!via && kind === "t") { const mx = (M[a][0] + M[b][0]) / 2, my = (M[a][1] + M[b][1]) / 2, dx = M[b][0] - M[a][0], dy = M[b][1] - M[a][1], k = (hash(M[a][0] * 7 + M[b][0], M[a][1] * 7 + M[b][1]) - 0.5) * 0.3; pts = [M[a], [mx - dy * k, my + dx * k], M[b]]; }
      if (pts.length > 2) pts = smooth(pts, false, 6);
      const w = kind === "r" ? (big ? 3 : 2) : kind === "p" ? (big ? 2 : 1) : big ? 2 : 1;
      let n = 0;
      for (let i = 1; i < pts.length; i++) {
        let ax = Math.round(((pts[i - 1][0] - vx) / vs) * N), ay = Math.round(((pts[i - 1][1] - vy) / vs) * N);
        const bx = Math.round(((pts[i][0] - vx) / vs) * N), by = Math.round(((pts[i][1] - vy) / vs) * N), dx = Math.abs(bx - ax), dy = Math.abs(by - ay), sx = ax < bx ? 1 : -1, sy = ay < by ? 1 : -1;
        let err = dx - dy;
        for (let g = 0; g < 3000; g++, n++) {
          if (ax >= -3 && ay >= -3 && ax < N + 3 && ay < NH + 3) {
            const X = ax - (w >> 1), Y = ay - (w >> 1);
            if (pass === 0) { if (kind === "r" || kind === "p" || kind === "b") { ctx.fillStyle = kind === "p" ? HEX.pave2 : HEX.road2; ctx.fillRect(X - (kind === "r" ? 1 : 0), Y + 1 - (kind === "r" ? 1 : 0), w + (kind === "r" ? 2 : 0), w + (kind === "r" ? 1 : 0)); } }
            else if (kind === "r") { ctx.fillStyle = HEX.road; ctx.fillRect(X, Y, w, w); }
            else if (kind === "p") { ctx.fillStyle = HEX.pave; ctx.fillRect(X, Y, w, w); }
            else if (kind === "t") { if (n % (big ? 5 : 3) < (big ? 3 : 2)) { ctx.fillStyle = HEX.trail; ctx.fillRect(X, Y, w, w); if (big) set(X, Y + w, HEX.wood2); } }
            else if (kind === "s") { if (n % 4 < 1) set(ax, ay, HEX.foam); }
            else if (kind === "g") { if (n % (big ? 4 : 3) === 0) { ctx.fillStyle = HEX.wood2; ctx.fillRect(X, Y, w, w); } else if (n % 2) set(ax, ay, HEX.ro3); }
          }
          if (ax === bx && ay === by) break; const e2 = 2 * err; if (e2 > -dy) { err -= dy; ax += sx; } if (e2 < dx) { err += dx; ay += sy; }
        }
      }
    }
  };

  // ---------- Texte (EN; die Seite übersetzt UI-Texte über ihr Wörterbuch, siehe DICT) ----------
  const DICT = {
    "Island": "Insel", "Campus": "Campus", "Port Mulligan": "Port Mulligan", "Highlands": "Hochland", "Names": "Namen",
    "You are here": "Du bist hier", "Visited": "Besucht", "Heard of, never visited": "Nur gehört, nie besucht", "Someone you know is probably there": "Dort ist wohl gerade jemand, den du kennst",
    "Road": "Straße", "Trail": "Pfad", "Legend": "Legende", "Go there": "Hingehen", "You are here.": "Du bist hier.",
    "You have heard of this place but never been there.": "Du hast von diesem Ort gehört, warst aber noch nie dort.",
    "Here with you now: ": "Gerade bei dir: ", "Probably here now: ": "Vermutlich jetzt hier: ", "Last seen here: ": "Zuletzt hier gesehen: ",
    "The Dormitories": "Die Wohnheime", "The Wild Island": "Die wilde Insel", "Main Campus": "Hauptcampus", "A short walk out of bounds": "Kurzer Fußweg ins Gelände",
    "A proper hike": "Eine richtige Wanderung", "A long, hard climb": "Ein langer, harter Aufstieg", "Part of ": "Teil von ", "Tap a symbol for details; tap it again to go there.": "Tippe ein Symbol für Details an; tippe es nochmals an, um hinzugehen.", "Drag the map sideways to see the rest of the island.": "Schiebe die Karte seitlich, um den Rest der Insel zu sehen.",
    "Gray shapes are places you have only heard of. Click a symbol to go there.":
      "Graue Schemen kennst du nur vom Hörensagen. Ein Klick auf ein Symbol schreibt den Weg in deine Eingabe.",
    "THE SPLIT": "DIE KLUFT", "CALDERA": "CALDERA", "PIXEL ACADEMY": "PIXEL ACADEMY", "THE COMMONS": "THE COMMONS", "PORT MULLIGAN": "PORT MULLIGAN", "PIXEL": "PIXEL", "ACADEMY": "ACADEMY", "PORT": "PORT", "MULLIGAN": "MULLIGAN", "MULLIGAN BAY": "MULLIGAN-BUCHT",
    "JUNGLE": "DSCHUNGEL", "WEST CLIFFS": "WESTKLIPPEN", "RUINS": "RUINEN", "ACADEMY PIER": "AKADEMIE-STEG", "HARBOR": "HAFEN", "MAIN STREET": "HAUPTSTRASSE", "THE QUAD": "THE QUAD", "NORTH SHORE": "NORDKÜSTE",
    "1 km": "1 km", "500 m": "500 m", "250 m": "250 m", "Show names": "Namen zeigen",
  };
  // Regionen-Schriftzüge: [Text, Ansichten, Kandidaten (x,y in Einheiten), Stil]
  const REGL = GEO.regl || [];
  const el = (tag, attrs, ...kids) => {
    const e = document.createElement(tag);
    for (const k in attrs || {}) { if (k === "class") e.className = attrs[k]; else if (k.startsWith("on")) e.addEventListener(k.slice(2), attrs[k]); else if (attrs[k] != null) e.setAttribute(k, attrs[k]); }
    for (const k of kids.flat(3)) if (k != null && k !== false) e.append(k);
    return e;
  };
  const ZNAME = { campus: "Main Campus", dorms: "The Dormitories", town: "Port Mulligan", wild: "The Wild Island" };
  const HIKE = { 1: "A short walk out of bounds", 2: "A proper hike", 3: "A long, hard climb" };
  let ui = { view: null, nm: { island: false, campus: true, town: true, north: true }, sel: null, z: null };
  // Zoom (Spielgestalter 7.12.2026: „reinzoomen können, vor allem der Campus ist sonst unübersichtlich“): Stufe 1–4 je Ansicht,
  // ui.z = { vk, lvl, cx, cy, pl } (Mitte in Karteneinheiten). Der gezoomte Ausschnitt ist eine eigene, neu gerechnete Ansicht (kein
  // Hochskalieren: die Insel wird in feinerem Raster gezeichnet). Gerechnet wird eine „Zoomebene“: der sichtbare Ausschnitt plus Rand
  // (ZRAND, je Seite ein Fünftel der Bildbreite). Verschieben verrückt nur den Ausschnitt in der Ebene (ganze Bildpunkte, kein Neurechnen);
  // erst wer über den Rand hinaus schiebt, bekommt eine neue Ebene. Schlüssel „<ansicht>@<stufe>@<x>@<y>“ (Bildpunkte der Stufe);
  // höchstens 12 im Speicher.
  const ZMAX = 4, ZRAND = 0.2;
  // Ansicht der Ebene anlegen: pax/pay = linke obere Ecke in Bildpunkten der Stufe (ab dem Rand der Grundansicht), Np Punkte breit
  const planeView = (vk, lvl, pax, pay, Np, u) => {
    const B = VIEWS[vk], [bx, by] = B.r, k = vk + "@" + lvl + "@" + pax + "@" + pay;
    if (!VIEWS[k]) {
      const zk = Object.keys(VIEWS).filter((n) => n.indexOf("@") > 0);
      if (zk.length >= 12) for (const n of zk.slice(0, zk.length - 11)) { delete VIEWS[n]; for (const c of [...cache.keys()]) if (c.startsWith(n + ":")) cache.delete(c); }
      // Maßstab: glatter Wert (50, 100, 200, 250, 500 m, 1 km …) nahe der halben Bildbreite des alten Balkens
      const bm = parseFloat(B.scale[1]) * (/km/.test(B.scale[1]) ? 1000 : 1), want = bm / lvl * 1.5;
      const m = [50, 100, 200, 250, 500, 1000, 2000].reduce((a, c) => (Math.abs(c - want) < Math.abs(a - want) ? c : a));
      VIEWS[k] = Object.assign({}, B, { r: [bx + pax * u, by + pay * u, Np * u], plane: true, scale: [B.scale[0] * m / bm, m >= 1000 ? m / 1000 + " km" : m + " m"] });
    }
    return k;
  };
  const flagURL = (() => { let u; return () => { if (u) return u; const c = document.createElement("canvas"); c.width = 7; c.height = 9; const x = c.getContext("2d");
    ["kkkkkk.", "kmmmmk.", "kmmmmmk", "kmmmmk.", "kkkkkk.", "kk.....", "kk.....", "kk.....", "kk....."].forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== ".") { x.fillStyle = ch === "k" ? "#0d0b14" : "#ffd24a"; x.fillRect(i, j, 1, 1); } }));
    return (u = c.toDataURL()); }; })();

  // ---------- Tafelinhalt ----------
  const panel = (knownIds, go) => {
    const C = DEP.C(), st = DEP.I(), M = DEP.M() || {};
    const tk = document.querySelector("#pamHost"); tk && tk.classList.add("pam-breit");
    const iw = window.innerWidth, ih = window.innerHeight, two = iw >= 820;
    const availH = ih - 238, contentW = Math.min(1000, iw - 24) - 6 - 28;
    // Das Bild ist quer (die Insel ist breiter als hoch): Breite N, Höhe NH Bildpunkte, je 2 × 2 px gross
    // Schmale Schirme (Handy): das Bild ist breiter als der Schirm und lässt sich seitlich schieben, sonst wäre die Insel zu klein.
    let N = two ? Math.min(contentW - 246, availH / ASPECT) : Math.min(Math.max(contentW, Math.min(contentW * 1.35, 460)), 760);
    N = clamp(Math.floor(N / 2), 120, 360); const S = 2, W = N * S, NH = Math.round(N * ASPECT), HH = NH * S;
    tk && tk.style.setProperty("--pamw", (two ? W + 246 + 34 : 760) + "px");
    const here = st.place, hereAnchor = typeOf(here, C[here]) === "ferry" && M.ferry_deck ? "ferry_deck" : M[here] ? here : C[here]?.part && M[C[here].part] ? C[here].part : null;
    const ids = [...new Set([...knownIds, ...(hereAnchor ? [hereAnchor] : [])])].filter((id) => M[id] && C[id]);
    const known = {}; for (const id of ids) known[id] = true;
    // bekannte Personen: jetzt vermutlich dort (Stundenplan; nur wen Rowan gut genug kennt oder dort schon traf) / gerade in der Szene
    const who = {}, pname = (p) => { try { const n = String(DEP.CO(st, p)); return /^(Captain|Prof\.|Professor|Dr\.|Ms\.|Mr\.|Mrs\.|Miss|Nurse|Coach|Chancellor|Mama|Madame|Deckhand|Officer|Mate|Constable|Mayor|Old|The)(?=\s)/.test(n) ? n : n.split(" ")[0]; } catch { return p; } };   // Titel wie in STAFF_TITLE (_tail.html): ganzer Name
    try {
      for (const p of Object.keys(st.present || {})) if (st.rel?.[p]?.met) (who[hereAnchor] = who[hereAnchor] || { now: [], prob: [], seen: [] }).now.push(p);
      for (const p of Object.keys(DEP.B())) {
        const r = st.rel?.[p]; if (!r?.met || p === "rowan") continue;
        const sp = r.seen?.place; if (sp && known[sp]) (who[sp] = who[sp] || { now: [], prob: [], seen: [] }).seen.push(p);
        if (st.present?.[p]) continue;
        const at = DEP.KO(st, p); if (!at || !known[at] || at === here) continue;
        if ((r.stage || 0) >= 1 || sp === at) (who[at] = who[at] || { now: [], prob: [], seen: [] }).prob.push(p);
      }
    } catch {}
    if (!ui.view || !VIEWS[ui.view]) ui.view = "island";
    const inRect = (vk, x, y, m) => { const [vx, vy, vs] = VIEWS[vk].r; return x > vx + m && y > vy + m && x < vx + vs - m && y < vy + vs * ASPECT - m; };
    const inView = (vk, id) => inRect(vk, M[id][0], M[id][1], 1.2);
    if (ui.fresh !== st.gid + ":" + here) { ui.fresh = st.gid + ":" + here; ui.sel = null; ui.view = "island"; ui.z = null; }
    // Lage des Ausschnitts in der Zoomebene (planeView): Schlüssel der Ebene, ihre Größe, der Ausschnitt darin (ox, oy in Bildpunkten),
    // vax/vay = Ausschnitt in Bildpunkten der Stufe, view = Ausschnitt in Karteneinheiten [x, y, Breite]
    const geom = (vk0) => {
      const z = ui.z, B = VIEWS[vk0];
      if (!z || z.vk !== vk0 || z.lvl <= 1) return { vk: vk0, Np: N, NHp: NH, ox: 0, oy: 0, lvl: 1, view: B.r };
      const [bx, by, bs] = B.r, lvl = z.lvl, u = bs / lvl / N, Wabs = N * lvl, Habs = Math.max(NH, Math.round(bs * ASPECT / u));
      const vax = clamp(Math.round((z.cx - N * u / 2 - bx) / u), 0, Wabs - N), vay = clamp(Math.round((z.cy - NH * u / 2 - by) / u), 0, Habs - NH);
      z.cx = bx + (vax + N / 2) * u; z.cy = by + (vay + NH / 2) * u;
      let pl = z.pl;
      if (!pl || pl.lvl !== lvl || vax < pl.pax || vay < pl.pay || vax + N > pl.pax + pl.Np || vay + NH > pl.pay + pl.NHp) {
        const mx = Math.round(N * ZRAND), Np = N + 2 * mx, NHp = Math.round(Np * ASPECT), my = Math.floor((NHp - NH) / 2);
        pl = z.pl = { lvl, pax: vax - mx, pay: vay - my, Np, NHp };
      }
      return { vk: planeView(vk0, lvl, pl.pax, pl.pay, pl.Np, u), Np: pl.Np, NHp: pl.NHp, ox: vax - pl.pax, oy: vay - pl.pay, lvl, vax, vay, Wabs, Habs, u, bx, by, view: [bx + vax * u, by + vay * u, N * u] };
    };
    const root = el("div", { class: "pamap" + (two ? " two" : "") });
    // box = fester Rahmen (Ausschnitt), lay = Ebene mit Karte, Symbolen und Namen (wird beim Verschieben ganzzahlig versetzt), top = Kompass und Maßstab im Zoom
    const box = el("div", { class: "mapbox pam-box", style: `width:${W}px;height:${HH}px` });
    const lay = el("div", { class: "pam-lay", style: `width:${W}px;height:${HH}px` });
    const cv = el("canvas", { width: N, height: NH, style: `width:${W}px;height:${HH}px` }); lay.append(cv); box.append(lay);
    const cvTop = el("canvas", { class: "pam-top", width: N, height: NH, style: `width:${W}px;height:${HH}px`, hidden: "" }); box.append(cvTop);
    let curOff = [0, 0];   // Lage der Ebene im Rahmen (Bildpunkte)
    const setOff = (ox, oy, dx, dy) => { curOff = [ox, oy]; lay.style.transform = ox || oy || dx || dy ? "translate(" + (-ox * S + (dx || 0)) + "px," + (-oy * S + (dy || 0)) + "px)" : ""; };
    const info = el("div", { class: "pam-info" }), bar = el("div", { class: "pam-bar" });
    const hint = el("p", { class: "leise pam-hint" }, "Gray shapes are places you have only heard of. Click a symbol for details.");
    const selId = () => (ui.sel && known[ui.sel] ? ui.sel : hereAnchor || ids[0]);
    const names = (a) => el("span", {}, a.slice(0, 6).flatMap((p, k) => [k ? ", " : null, el("span", {}, pname(p))]), a.length > 6 ? " …" : null);
    // Unter der Beschreibung: Wilfs Inselkarren (96-travel.js über PaMapHost.ride: { ok, label, why } oder null) statt „Go there“
    const rideRow = (id) => {
      let r = null; try { r = window.PaMapHost && window.PaMapHost.ride ? window.PaMapHost.ride(id) : null; } catch (e) { r = null; }
      if (!r) return null;
      if (r.ok) return el("p", {}, el("button", { class: "haupt pam-go", onclick: () => go(id) }, r.label || "Ride there", " ▸"));
      return el("p", { class: "pam-text leise" }, r.why || "");
    };
    const showInfo = () => {
      const id = selId(); info.innerHTML = ""; if (!id) return;
      const pl = C[id], vis = !!st.visited?.[id] || id === here || id === hereAnchor, w = who[id], ic = el("canvas", { class: "pam-ic" }), sp = sprite(typeOf(id, pl), !vis);
      ic.width = sp.width; ic.height = sp.height; ic.style.width = sp.width * 3 + "px"; ic.style.height = sp.height * 3 + "px"; ic.getContext("2d").drawImage(sp, 0, 0);
      let sight = vis ? String(pl.sight || "") : "";
      if (sight.length > 260) { const cut = sight.slice(0, 260), k = cut.lastIndexOf(". "); sight = k > 90 ? cut.slice(0, k + 1) : cut.slice(0, cut.lastIndexOf(" ")) + " …"; }
      const real = id === hereAnchor && here !== id ? here : id;
      const add = (...k) => { for (const n of k) if (n) info.append(n); };
      add(
        el("div", { class: "pam-kopf" }, ic, el("div", {}, el("div", { class: "pam-name" }, C[real]?.name || pl.name), el("div", { class: "pam-reg" }, ZNAME[pl.zone] || ""),
          pl.part && C[pl.part] ? el("div", { class: "pam-reg" }, el("span", {}, "Part of "), el("span", {}, C[pl.part].name)) : null,
          pl.hike && HIKE[pl.hike] ? el("div", { class: "pam-reg" }, HIKE[pl.hike]) : null)),
        vis ? (sight ? el("p", { class: "pam-text" }, sight) : null) : el("p", { class: "pam-text leise" }, "You have heard of this place but never been there."),
        w?.now.length ? el("p", { class: "pam-leute" }, el("span", {}, "Here with you now: "), names(w.now)) : null,
        w?.prob.length ? el("p", { class: "pam-leute" }, el("span", {}, "Probably here now: "), names(w.prob)) : null,
        !w?.now.length && !w?.prob.length && w?.seen.length ? el("p", { class: "pam-leute leise" }, el("span", {}, "Last seen here: "), names(w.seen)) : null,
        real === here ? el("p", { class: "pam-hier" }, "You are here.") : rideRow(id),
      );
    };
    let hoverT = 0;
    const draw = () => {
      const vk0 = ui.view, G = geom(vk0), vk = G.vk, Np = G.Np, NHp = G.NHp, Wp = Np * S, HHp = NHp * S, [vx, vy, vs] = VIEWS[vk].r, base = render(vk, Np), ctx = cv.getContext("2d");
      if (cv.width !== Np || cv.height !== NHp) { cv.width = Np; cv.height = NHp; cv.style.width = Wp + "px"; cv.style.height = HHp + "px"; lay.style.width = Wp + "px"; lay.style.height = HHp + "px"; }
      ctx.imageSmoothingEnabled = false; ctx.drawImage(base, 0, 0); drawPaths(ctx, vk, Np, known);
      setOff(G.ox, G.oy);
      // Kompass und Maßstab: in der Grundansicht im Bild, im Zoom als feste Ebene über der verschiebbaren Karte
      let dec;
      if (G.lvl > 1) { const tg = cvTop.getContext("2d"); tg.clearRect(0, 0, N, NH); dec = decor(tg, VIEWS[vk], Np / vs, N, NH); cvTop.hidden = false; } else { cvTop.hidden = true; dec = { sc: base._sc, res: base._res }; }
      box.style.touchAction = G.lvl > 1 ? "none" : "pan-x pan-y";
      [...lay.querySelectorAll(".pin,.pam-rl,.pam-wm,.pam-you")].forEach((n) => n.remove()); [...box.querySelectorAll(".pam-sc")].forEach((n) => n.remove());
      for (const b of bar.querySelectorAll("[data-v]")) b.classList.toggle("an", b.dataset.v === vk0);
      box.classList.toggle("names", !!ui.nm[vk0]); bar.querySelector(".pam-nm").classList.toggle("an", !!ui.nm[vk0]);
      zb.lvl.textContent = "×" + (ui.z && ui.z.vk === vk0 ? ui.z.lvl : 1); zb.minus.disabled = !(ui.z && ui.z.vk === vk0 && ui.z.lvl > 1); zb.plus.disabled = !!(ui.z && ui.z.vk === vk0 && ui.z.lvl >= ZMAX);
      const pos = (id) => [Math.round(((M[id][0] - vx) / vs) * Np), Math.round(((M[id][1] - vy) / vs) * Np)];
      const mo = st.at && GEO.maps && GEO.maps[st.at.map], you = mo ? [mo[0] + st.at.x * GEO.k, mo[1] + st.at.y * GEO.k] : null;
      const youFar = !!you && !(hereAnchor && Math.hypot(M[hereAnchor][0] - you[0], M[hereAnchor][1] - you[1]) < 2.5);   // Rowan steht abseits des Ortes der Geschichte
      const prio = (id) => (id === hereAnchor ? 0 : id === selId() ? 1 : LAND.has(id) ? 1.5 : (C[id].part ? 4 : 2) + (st.visited?.[id] ? 0 : 1));
      let list = ids.filter((id) => inView(vk, id) && (vk0 !== "island" || !C[id].part || id === hereAnchor) && !(TYP[id] === "ferry" && id !== hereAnchor)).sort((a, b) => prio(a) - prio(b) || M[a][1] - M[b][1]);
      const taken = [], hit = (r) => taken.some((t) => r[0] < t[2] && t[0] < r[2] && r[1] < t[3] && t[1] < r[3]);
      // Schlichte Kartenorte (w_…) und die Namen der Wegekarten: kleine neutrale Marken, nicht anwählbar. Orte nur in den Ausschnitten.
      const wm = [];
      for (const [kind, mid, nm, x, y] of GEO.marks || []) {
        if (kind === "p" && known[mid] && C[mid] && M[mid]) continue;                 // schon ein echter Ort mit Symbol (95-places.js)
        if (!inRect(vk, x, y, 0.8) || (kind === "p" && vk0 === "island")) continue;
        const cx = Math.round(((x - vx) / vs) * Np), cy = Math.round(((y - vy) / vs) * Np);
        if (kind === "p") { ctx.fillStyle = HEX.ink; ctx.fillRect(cx - 2, cy - 1, 5, 3); ctx.fillRect(cx - 1, cy - 2, 3, 5); ctx.fillStyle = HEX.ro5; ctx.fillRect(cx - 1, cy - 1, 3, 3); ctx.fillStyle = HEX.ro3; ctx.fillRect(cx, cy, 1, 1); }
        const e = el("div", { class: "pam-wm" + (kind === "a" ? " a" : "") }, nm); lay.append(e); wm.push([e, kind, cx, cy]);
      }
      const pins = [];
      for (const id of list) {
        const pl = C[id], vis = !!st.visited?.[id] || id === hereAnchor, sp = sprite(typeOf(id, pl), !vis), [cx, cy] = pos(id);
        let x = cx - (sp.width >> 1), y = cy - (sp.height >> 1), small = false, r = [x, y, x + sp.width, y + sp.height];
        if (hit(r)) { small = true; x = cx - 3; y = cy - 3; r = [x, y, x + 7, y + 7]; }
        taken.push(small ? r : [r[0] + 1, r[1] + 1, r[2] - 1, r[3] - 1]);
        pins.push({ id, pl, vis, sp, x, y, small, cx, cy, w: small ? 7 : sp.width, h: small ? 7 : sp.height });
      }
      for (const p of pins.slice().reverse()) {
        if (p.small) {
          ctx.fillStyle = HEX.ink; ctx.fillRect(p.x + 2, p.y, 3, 7); ctx.fillRect(p.x, p.y + 2, 7, 3); ctx.fillRect(p.x + 1, p.y + 1, 5, 5);
          ctx.fillStyle = p.vis ? ZCOL[p.pl.zone] || HEX.gold : "#5a6072"; ctx.fillRect(p.x + 2, p.y + 1, 3, 5); ctx.fillRect(p.x + 1, p.y + 2, 5, 3);
          ctx.fillStyle = p.vis ? HEX.white : "#a9b0c0"; ctx.fillRect(p.x + 2, p.y + 2, 1, 1);
        } else {
          ctx.drawImage(p.sp, p.x, p.y);
        }
        const w = who[p.id], heads = w ? (p.id === hereAnchor ? w.now : w.prob).length : 0;
        for (let k = 0; k < Math.min(3, heads); k++) { const hx = p.x + p.w - 3 - k * 4, hy = p.y + p.h - 4; ctx.fillStyle = HEX.ink; ctx.fillRect(hx, hy, 4, 5); ctx.fillStyle = "#f2c9a0"; ctx.fillRect(hx + 1, hy + 1, 2, 2); ctx.fillStyle = ["#d9576b", "#7fd6e8", "#e8c170"][k]; ctx.fillRect(hx + 1, hy + 3, 2, 1); }
      }
      // Knöpfe (Klickziele) und Beschriftung
      const lab = [];
      for (const p of pins) {
        const real = p.id === hereAnchor ? here : p.id, nm = C[real]?.name || p.pl.name;
        const pad = p.small ? 4 : Math.max(0, Math.ceil((28 - p.w * S) / 2));
        const b = el("button", { class: `pin${p.id === hereAnchor ? " here" : p.vis ? "" : " new"}${p.small ? " klein" : ""}${p.id === selId() ? " sel" : ""}`, "data-id": p.id, "aria-label": nm,
          style: `left:${p.x * S}px;top:${p.y * S}px;width:${p.w * S}px;height:${p.h * S}px;--pad:${-pad}px` }, el("span", {}, nm));
        if (p.id === hereAnchor && !youFar) b.append(el("i", { class: "pam-flag", style: `background-image:url(${flagURL()})` }));
        let touch = false;
        b.addEventListener("pointerdown", (e) => { touch = e.pointerType !== "mouse"; });
        b.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse") return; clearTimeout(hoverT); hoverT = setTimeout(() => { if (ui.sel !== p.id) { ui.sel = p.id; mark(); showInfo(); } }, 30); });   // fast sofort (vorher 260 ms: wirkte träge)
        b.addEventListener("pointerleave", () => clearTimeout(hoverT));
        b.addEventListener("focus", () => { if (ui.sel !== p.id && b.matches(":focus-visible")) { ui.sel = p.id; mark(); showInfo(); } });
        b.addEventListener("click", () => {
          clearTimeout(hoverT);
          if (p.small && vk0 === "island") { const z = ["campus", "town", "north"].find((k) => inView(k, p.id)); if (z) { ui.view = z; ui.z = null; ui.sel = p.id; draw(); showInfo(); center(); return; } }
          if (touch && ui.sel !== p.id) { ui.sel = p.id; mark(); showInfo(); return; }
          // Keine freie Schnellreise mehr (Spielgestalter 6.12.2026): ein Klick wählt nur aus; reisen nur mit Wilfs Karren (rideRow)
          ui.sel = p.id; mark(); showInfo();
        });
        lay.append(b); lab.push([b, p]);
      }
      // Unterwegs zwischen den Orten (Wegekarten ohne Ort der Geschichte): die Fahne steht dort, wo Rowan wirklich ist
      if (youFar && inRect(vk, you[0], you[1], 0.3)) {
        const yx = Math.round(((you[0] - vx) / vs) * Np), yy = Math.round(((you[1] - vy) / vs) * Np);
        ctx.fillStyle = HEX.ink; ctx.fillRect(yx - 2, yy - 1, 5, 3); ctx.fillRect(yx - 1, yy - 2, 3, 5); ctx.fillStyle = "#ffd24a"; ctx.fillRect(yx - 1, yy - 1, 3, 3);
        lay.append(el("i", { class: "pam-flag pam-you", style: `left:${yx * S}px;top:${yy * S - 22}px;background-image:url(${flagURL()})` }));
      }
      // Regionen-Schriftzüge
      const rl = [];
      for (const [txt, vws, cand, stil] of REGL) if (vws.split(" ").includes(vk0) && (vk === vk0 || cand.some(([ux, uy]) => inRect(vk, ux, uy, 2)))) { const e = el("div", { class: "pam-rl" + (stil ? " " + stil : "") }, txt.split("|").map((t) => el("div", {}, t))); lay.append(e); rl.push([e, cand]); }
      const sc = dec.sc; box.append(el("div", { class: "pam-sc", style: `left:${(sc[0] + sc[2] + 4) * S}px;top:${(sc[1] - 4) * S}px` }, VIEWS[vk].scale[1]));
      const mark = () => { for (const [b, p] of lab) b.classList.toggle("sel", p.id === selId()); };
      draw.mark = mark;
      // Entzerrung der Beschriftung (einmal messen, dann setzen)
      const place = () => {
        if (!box.isConnected) return;
        const scE = box.querySelector(".pam-sc"); if (scE) scE.style.left = Math.max(2, Math.min(parseFloat(scE.style.left), W - scE.offsetWidth - 3)) + "px";   // Maßstabstext bleibt im Rahmen
        const rects = pins.map((p) => [p.x * S, p.y * S, (p.x + p.w) * S, (p.y + p.h) * S]), used = dec.res.map((r) => [(r[0] + G.ox) * S, (r[1] + G.oy) * S, (r[2] + G.ox) * S, (r[3] + G.oy) * S]);
        const hp = pins.find((p) => p.id === hereAnchor); if (hp) used.push([(hp.x + (hp.w >> 1) - 2) * S, hp.y * S - 30, (hp.x + (hp.w >> 1) + 6) * S, hp.y * S]);
        const free = (r, self) => r[0] >= 2 && r[1] >= 2 && r[2] <= Wp - 2 && r[3] <= HHp - 2 && !used.some((t) => r[0] < t[2] && t[0] < r[2] && r[1] < t[3] && t[1] < r[3]) && !rects.some((t, i) => i !== self && r[0] < t[2] && t[0] < r[2] && r[1] < t[3] && t[1] < r[3]);
        const sizes = lab.map(([b]) => { const s = b.firstChild; return [s.offsetWidth, s.offsetHeight]; }), rsz = rl.map(([e]) => [e.offsetWidth, e.offsetHeight]);
        // 1. aktueller Ort, 2. Regionen, 3. übrige Orte
        const order = lab.map((_, i) => i).sort((a, b) => prio(lab[a][1].id) - prio(lab[b][1].id));
        const put = (i, force) => {
          const [b, p] = lab[i], [w, h] = sizes[i], s = b.firstChild, cxp = (p.x + p.w / 2) * S, top = p.y * S, bot = (p.y + p.h) * S, lf = p.x * S, rt = (p.x + p.w) * S, cyp = (p.y + p.h / 2) * S;
          const cands = [[cxp - w / 2, bot + 1], [cxp - w / 2, top - h - 1], [rt + 3, cyp - h / 2], [lf - w - 3, cyp - h / 2], [rt + 1, bot - 2], [lf - w - 1, bot - 2], [rt + 1, top - h + 2], [lf - w - 1, top - h + 2]];
          for (const [x0, y0] of cands) {
            const x = clamp(Math.round(x0), 2, Wp - w - 2), y = clamp(Math.round(y0), 2, HHp - h - 2), r = [x, y + 2, x + w, y + h - 2];
            if (free(r, i)) { used.push(r); s.style.left = x - lf + "px"; s.style.top = y - top + "px"; b.classList.add("lab"); return true; }
          }
          const x = clamp(Math.round(cands[0][0]), 2, Wp - w - 2), y = clamp(Math.round(cands[0][1]), 2, HHp - h - 2);
          s.style.left = x - lf + "px"; s.style.top = y - top + "px";
          if (force) { used.push([x, y + 2, x + w, y + h - 2]); b.classList.add("lab"); }
          return false;
        };
        const iHere = order.find((i) => lab[i][1].id === hereAnchor); if (iHere != null) put(iHere, true);
        rl.forEach(([e, cand], k) => {
          const [w, h] = rsz[k]; let ok = false;
          for (const [ux, uy] of cand) {
            const x = clamp(Math.round(((ux - vx) / vs) * Wp - w / 2), 3, Wp - w - 3), y = clamp(Math.round(((uy - vy) / vs) * Wp - h / 2), 3, HHp - h - 3), r = [x, y, x + w, y + h];
            if (free(r, -1)) { used.push(r); e.style.left = x + "px"; e.style.top = y + "px"; ok = true; break; }
          }
          e.style.visibility = ok ? "" : "hidden";
        });
        for (const i of order) if (i !== iHere) put(i, false);
        // zuletzt die neutralen Marken: nur, wo noch Platz ist (sie weichen allem anderen)
        for (const [e, kind, cx, cy] of wm) {
          const w = e.offsetWidth, h = e.offsetHeight, X = cx * S, Y = cy * S; let ok = false;
          for (const [x0, y0] of kind === "a" ? [[X - w / 2, Y - h / 2], [X - w / 2, Y - h - 8], [X - w / 2, Y + 8]] : [[X - w / 2, Y + 5], [X - w / 2, Y - h - 5], [X + 7, Y - h / 2], [X - w - 7, Y - h / 2]]) {
            const x = Math.round(x0), y = Math.round(y0), r = [x, y + 1, x + w, y + h - 1];
            if (free(r, -1)) { used.push(r); e.style.left = x + "px"; e.style.top = y + "px"; ok = true; break; }
          }
          e.classList.toggle("lab", ok);
        }
      };
      if (box.isConnected) place(); else requestAnimationFrame(() => (document.fonts?.ready || Promise.resolve()).then(place, place));
    };
    const scr = el("div", { class: "pam-scroll" }, box);
    const center = () => { const dr = root.querySelector(".pam-drag"); if (dr) dr.hidden = !(scr.scrollWidth > scr.clientWidth + 2); const hp = box.querySelector(".pin.sel") || box.querySelector(".pin.here"); if (scr.scrollWidth > scr.clientWidth + 2) scr.scrollLeft = hp ? hp.offsetLeft + hp.offsetWidth / 2 - scr.clientWidth / 2 : (scr.scrollWidth - scr.clientWidth) / 2; };
    for (const vk of Object.keys(VIEWS)) if (vk.indexOf("@") < 0) bar.append(el("button", { "data-v": vk, onclick: () => { ui.view = vk; ui.z = null; draw(); center(); } }, VIEWS[vk].name));
    // Zoom: Knöpfe (Mitte: gewählter Ort bzw. bisherige Mitte), Mausrad (Mitte: Mauszeiger), Ziehen verschiebt den gezoomten Ausschnitt
    const zoomTo = (lvl, ux, uy) => {
      const vk0 = ui.view, cur = ui.z && ui.z.vk === vk0 ? ui.z : null, L = clamp(lvl, 1, ZMAX);
      if (L === (cur ? cur.lvl : 1)) return;
      const r = geom(vk0).view;
      if (ux == null) { const id = ui.sel && known[ui.sel] ? ui.sel : null; if (!cur && id && M[id] && inRect(vk0, M[id][0], M[id][1], 0)) { ux = M[id][0]; uy = M[id][1]; } else { ux = r[0] + r[2] / 2; uy = r[1] + r[2] * ASPECT / 2; } }
      ui.z = L > 1 ? { vk: vk0, lvl: L, cx: ux, cy: uy } : null;
      try { if (typeof sfx === "function") sfx("ui_click", .3, { rate: L > (cur ? cur.lvl : 1) ? 1.15 : .85 }); } catch (e) {}
      draw(); showInfo();
    };
    const zb = { minus: el("button", { class: "pam-z", title: "Zoom out", onclick: () => zoomTo((ui.z && ui.z.vk === ui.view ? ui.z.lvl : 1) - 1) }, "−"),
      lvl: el("span", { class: "pam-zl" }, "×1"),
      plus: el("button", { class: "pam-z", title: "Zoom in", onclick: () => zoomTo((ui.z && ui.z.vk === ui.view ? ui.z.lvl : 1) + 1) }, "+") };
    bar.append(el("span", { class: "pam-zg" }, zb.minus, zb.lvl, zb.plus));
    // Eine Zoomstufe um den Punkt (clientX, clientY) rauf (dir > 0) oder runter; der Punkt unter dem Zeiger bleibt stehen
    const zoomStep = (dir, clientX, clientY) => {
      const cur = ui.z && ui.z.vk === ui.view ? ui.z.lvl : 1, L = cur + (dir > 0 ? 1 : -1);
      if (L < 1 || L > ZMAX) return;
      const r = box.getBoundingClientRect(), [vx, vy, vs] = geom(ui.view).view;
      if (!(clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom)) { clientX = r.left + r.width / 2; clientY = r.top + r.height / 2; }
      const ux = vx + ((clientX - r.left) / W) * vs, uy = vy + ((clientY - r.top) / W) * vs;
      const s1 = VIEWS[ui.view].r[2] / L, fx = (clientX - r.left) / W, fy = (clientY - r.top) / HH;
      zoomTo(L, ux + (0.5 - fx) * s1, uy + (0.5 - fy) * s1 * ASPECT);
    };
    // Mausrad und Trackpad: ein Rastschritt (~100) ist eine Stufe; Trackpad und Pinch (Strg+Rad) melden dutzende kleine Werte und werden
    // gesammelt (sonst sprang jede Meldung eine ganze Stufe samt Neuaufbau). Nach einer Stufe kurz Pause. Strg+Rad (Pinch) wirkt überall im
    // Fenster nur auf die Karte (nie auf die Seite); das Mausrad zoomt nur über der Karte, daneben scrollt das Fenster wie gewohnt.
    let wAcc = 0, wT = 0, wLast = 0;
    const onWheel = (e) => {
      const inBox = box.contains(e.target); if (!inBox && !e.ctrlKey) return;
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1); if (!dy) return;
      const now = performance.now(); if (now - wT > 220) wAcc = 0; wT = now;
      if (now - wLast < 110) return;
      wAcc += dy; const th = e.ctrlKey ? 24 : 60;
      if (Math.abs(wAcc) < th) return;
      const dir = wAcc < 0 ? 1 : -1; wAcc = 0; wLast = now; zoomStep(dir, e.clientX, e.clientY);
    };
    (tk || root).addEventListener("wheel", onWheel, { passive: false });
    // Safari (Trackpad-Pinch als Gestenereignis) und Handy (zwei Finger): ebenfalls nur die Karte zoomen, nie die Seite
    let gBase = 1;
    (tk || root).addEventListener("gesturestart", (e) => { e.preventDefault(); gBase = 1; });
    (tk || root).addEventListener("gesturechange", (e) => { e.preventDefault(); const q = e.scale / gBase; if (q > 1.3) { zoomStep(1, e.clientX, e.clientY); gBase = e.scale; } else if (q < 0.77) { zoomStep(-1, e.clientX, e.clientY); gBase = e.scale; } });
    // Ziehen verschiebt den Ausschnitt in der Zoomebene: nur die Ebene wandert (ganze Bildpunkte, ein Bild pro Anzeigebild), der Rahmen
    // bleibt stehen, nichts wird neu gerechnet; erst jenseits des Randes der Ebene entsteht eine neue.
    let drag = null, dragged = false;
    const pts = new Map(); let pinch = null;
    const commitView = (ax, ay) => { const G = geom(ui.view); ui.z.cx = G.bx + (ax + N / 2) * G.u; ui.z.cy = G.by + (ay + NH / 2) * G.u; };
    const applyDrag = () => {
      if (!drag) return; drag.raf = 0;
      const g = drag.g, mx = Math.round((drag.lx - drag.x) / S), my = Math.round((drag.ly - drag.y) / S);
      const ax = clamp(drag.ax - mx, 0, g.Wabs - N), ay = clamp(drag.ay - my, 0, g.Habs - NH), pl = ui.z.pl;
      if (ax < pl.pax || ay < pl.pay || ax + N > pl.pax + pl.Np || ay + NH > pl.pay + pl.NHp) {
        // über den Rand der Ebene hinaus: eine neue Ebene um die jetzige Stelle, und von hier weiterziehen
        commitView(ax, ay); draw(); drag.g = geom(ui.view); drag.ax = ax; drag.ay = ay; drag.x = drag.lx; drag.y = drag.ly; return;
      }
      const dx = ax - pl.pax, dy = ay - pl.pay; setOff(dx, dy); drag.cur = [ax, ay];
    };
    box.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse") { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) }; if (drag) { drag = null; box.classList.remove("pam-zieht"); } return; } }
      if (!(ui.z && ui.z.vk === ui.view && ui.z.lvl > 1) || e.button > 0) return;
      const g = geom(ui.view); drag = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, id: e.pointerId, on: false, g, ax: g.vax, ay: g.vay, cur: [g.vax, g.vay], raf: 0 }; dragged = false;
    });
    box.addEventListener("pointermove", (e) => {
      if (pts.has(e.pointerId)) pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pinch && pts.size >= 2) {
        const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), q = d / (pinch.d || d);
        if (q > 1.35 || q < 0.74) { zoomStep(q > 1 ? 1 : -1, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); pinch.d = d; }
        return;
      }
      if (!drag || e.pointerId !== drag.id) return;
      drag.lx = e.clientX; drag.ly = e.clientY;
      if (!drag.on && Math.hypot(drag.lx - drag.x, drag.ly - drag.y) < 6) return;
      if (!drag.on) { drag.on = true; try { box.setPointerCapture(e.pointerId); } catch (er) {} box.classList.add("pam-zieht"); }
      if (!drag.raf) drag.raf = requestAnimationFrame(applyDrag);
    });
    const dragEnd = (e) => {
      if (e) { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; }
      if (!drag || (e && e.pointerId !== drag.id)) return;
      const d = drag; drag = null; box.classList.remove("pam-zieht"); if (d.raf) cancelAnimationFrame(d.raf);
      if (!d.on) return;
      if (!e) { const G0 = geom(ui.view); setOff(G0.ox, G0.oy); return; }
      d.lx = e.clientX; d.ly = e.clientY; drag = d; applyDrag(); drag = null;   // letzte Lage übernehmen
      dragged = true; setTimeout(() => { dragged = false; }, 0);
      commitView(d.cur[0], d.cur[1]);
    };
    box.addEventListener("pointerup", dragEnd); box.addEventListener("pointercancel", (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; dragEnd(null); });
    box.addEventListener("click", (e) => { if (dragged) { e.stopPropagation(); e.preventDefault(); } }, true);
    bar.append(el("span", { class: "pam-luft" }), el("button", { class: "pam-nm", title: "Show names", onclick: (e) => { ui.nm[ui.view] = !ui.nm[ui.view]; box.classList.toggle("names", ui.nm[ui.view]); e.currentTarget.classList.toggle("an", ui.nm[ui.view]); } }, "Names"));
    const legRow = (c, t) => el("div", { class: "pam-lr" }, c, el("span", {}, t));
    const mini = (fn, w, h) => { const c = el("canvas", { width: w, height: h, style: `width:${w * 2}px;height:${h * 2}px` }); fn(c.getContext("2d")); return c; };
    const legend = el("div", { class: "pam-leg" },
      el("h3", { class: "ptitel" }, "Legend"),
      legRow(mini((x) => { const f = new Image(); f.onload = () => x.drawImage(f, 3, 1); f.src = flagURL(); }, 13, 11), "You are here"),
      legRow(mini((x) => x.drawImage(sprite("hall"), 0, 0), 15, 12), "Visited"),
      legRow(mini((x) => { x.drawImage(sprite("hall", true), 0, 0); }, 15, 12), "Heard of, never visited"),
      legRow(mini((x) => { for (let k = 0; k < 2; k++) { x.fillStyle = HEX.ink; x.fillRect(3 + k * 4, 3, 4, 5); x.fillStyle = "#f2c9a0"; x.fillRect(4 + k * 4, 4, 2, 2); x.fillStyle = k ? "#7fd6e8" : "#d9576b"; x.fillRect(4 + k * 4, 6, 2, 1); } }, 13, 11), "Someone you know is probably there"),
      legRow(mini((x) => { x.fillStyle = HEX.road2; x.fillRect(0, 4, 13, 4); x.fillStyle = HEX.road; x.fillRect(0, 4, 13, 3); }, 13, 11), "Road"),
      legRow(mini((x) => { x.fillStyle = HEX.trail; x.fillRect(0, 5, 13, 1); }, 13, 11), "Trail"),
    );
    const side = el("div", { class: "pam-side" }, info, legend, el("p", { class: "leise pam-tip" }, "Tap a symbol for details."), el("p", { class: "leise pam-tip pam-drag", hidden: "" }, "Drag the map sideways to see the rest of the island."));
    root.append(hint, bar, el("div", { class: "pam-wrap" }, scr, side));
    // Klick neben ein Symbol: nächstgelegenes Symbol im Umkreis wählen (Tipp-Hilfe)
    box.addEventListener("click", (e) => {
      if (e.target.closest(".pin")) return;
      const r = lay.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, bd = 22 * 22;
      for (const b of box.querySelectorAll(".pin")) { const dx = b.offsetLeft + b.offsetWidth / 2 - x, dy = b.offsetTop + b.offsetHeight / 2 - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = b; } }
      if (best) { ui.sel = best.dataset.id; draw.mark && draw.mark(); showInfo(); }
    });
    draw(); showInfo();
    requestAnimationFrame(center);
    return [root];
  };
  return { panel, render, sprite, SPR, TYP, DICT, sdf, VIEWS, EDGES, GEO, typeOf, _ui: () => ui };
})();

window.PaMap = PaMap; window.PaMapPlaces = PaMapPlaces; window.PaMapCoords = PaMapCoords;
