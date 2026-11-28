// Inselkarte „Caldera Key“ – die Kartenansicht aus Pixel Academy (Paket map), für den Kampagnen-Playtest angebunden.
// Das Modul PaMap ist unverändert übernommen; nur die Anbindung (PaMapDeps) ist neu:
//   window.PaMapHost = { state(): { place, visited, gid, present, rel }, cast(): { id: … }, where(st, id) -> Orts-Id | null, name(st, id) -> Anzeigename }
//   PaMapOpen(knownIds, go) -> [DOM-Knoten]   (go(id) wird beim Klick auf „Go there“ bzw. ein Symbol aufgerufen)
var PaMapPlaces = {"ferry_deck":{"name":"Fore Deck of the Second Chance","zone":"campus","sight":"A blunt white-and-rust ferry shoulders through green swell, her fore deck slick with spray and crowded with duffel bags, deck boxes and first-years in new jackets."},"ferry_lounge":{"name":"Passenger Lounge","zone":"campus","part":"ferry_deck","sight":"A low saloon under the wheelhouse, its windows fogged with salt. Rows of bolted benches in cracked red vinyl run fore and aft, and duffel bags fill the aisles. At the forward end a galley hatch sells coffee and cinnamon rolls."},"ferry_stern":{"name":"Stern Deck","zone":"campus","part":"ferry_deck","sight":"The open after deck: a white wake running back to an empty horizon, gulls riding the air above the flagstaff, a wire luggage cage stacked to the top with trunks. One bench stands dry under a canvas awning; the rest of the planking shines with spray."},"ferry_bridge":{"name":"Wheelhouse Door","zone":"campus","part":"ferry_deck","sight":"An iron stair climbs from the fore deck to a narrow wing outside the wheelhouse. Through the open door you see a brass wheel, a compass in a glass bowl and a chart held flat by a mug."},"ferry_dock":{"name":"Academy Ferry Dock","zone":"campus","sight":"A long timber jetty on barnacled piles, half an hour's walk from Port Mulligan along the harbour road and five minutes below the main gate."},"main_gate":{"name":"Main Gate","zone":"campus","sight":"Two squat towers of black volcanic stone hold up a wrought-iron arch in the shape of a fanned hand of cards, each card a different rarity gem in coloured glass."},"quad":{"name":"The Quad","zone":"campus","sight":"A wide lawn framed by white colonnades and red-tiled roofs, cut by gravel paths that meet at a fountain: a bronze Chuck Kaboom, moustache and all, flinging a spray of bronze cards from which the water jumps."},"lecture_hall":{"name":"Kowalczyk Lecture Hall","zone":"campus","sight":"A steep wooden amphitheatre of two hundred seats, each with a fold-out felt playmat instead of a writing desk."},"classroom":{"name":"Seminar Room 2B","zone":"campus","sight":"A bright corner room with twenty paired duel desks, a wall-length blackboard dense with someone's probability tree, and tall windows over the duel terraces."},"design_lab":{"name":"The Design Lab","zone":"campus","sight":"A long north-lit loft that smells of fresh ink, cutting mats and instant noodles. Pinboards are shingled with card frames at every stage: pencil scribble, grey-box prototype, proof sheet."},"broadcast_studio":{"name":"Broadcast Studio","zone":"campus","sight":"A black-walled room behind a red ON AIR lamp. A two-seat casters' desk faces three cameras and a wall of monitors showing arena feeds, ladder tickers and a chat scrolling too fast to read. Cables are taped to the floor in careful rivers."},"library":{"name":"The Library","zone":"campus","sight":"Three galleried floors of dark shelving around a well of light, with green-shaded lamps on long tables and rolling ladders on brass rails."},"card_archive":{"name":"The Card Archive","zone":"campus","part":"library","sight":"A steel door gives onto a cold, dim room of flat drawers and glass cases, lit by lamps that click on one at a time as you walk."},"great_arena":{"name":"The Great Arena","zone":"campus","sight":"A bowl of four thousand seats under a ribbed glass roof, with a single raised duel stage at the centre like an altar."},"trial_dome":{"name":"The Trial Domes","zone":"campus","sight":"Four white geodesic domes stand in a row like half-buried golf balls, each with a brass number over the door."},"duel_terraces":{"name":"The Duel Terraces","zone":"campus","sight":"Broad stone steps descend the hillside like a rice paddy, each terrace set with weatherproof duel tables under striped awnings."},"cafeteria":{"name":"The Mess (Central Cafeteria)","zone":"campus","sight":"A vaulted hall of long tables under hanging dorm banners, loud as a railway station. The serving line steams with rice, grilled fish, noodles and something the menu calls 'Chef's Gamble'."},"student_lounge":{"name":"The Student Lounge","zone":"campus","sight":"A sprawling room of mismatched sofas, beanbags and low tables above the cafeteria, with a pull-down screen, two ancient arcade cabinets and a vending machine that sells boosters as well as soda. A corkboard wall is thick with flyers."},"council_room":{"name":"Student Council Chamber","zone":"campus","sight":"A panelled room with a horseshoe table, high-backed chairs and a gavel resting on a folded dorm banner. One wall is a cabinet of binders in perfect colour order; another holds portraits of past presidents, all with the same careful smile."},"faculty_wing":{"name":"The Faculty Wing","zone":"campus","sight":"A hushed upstairs corridor of frosted-glass doors, each with a name in gold leaf and a personality leaking out underneath: chalk dust by one, a pot of orchids by another, a neat tray of confiscated dice."},"chancellor_office":{"name":"The Chancellor's Office","zone":"campus","sight":"A tall room at the top of the main building, all dark wood, navy leather and one wall of windows over the quad. The desk is bare except for a blotter, a brass ship's clock and a single card in a lucite block."},"chuck_workshop":{"name":"Chuck's Workshop","zone":"campus","sight":"A converted boat shed behind the Design Lab, crammed to the rafters: ship models, a parrot perch with no parrot, jars of brushes, towers of shoeboxes labelled in a looping hand, a hammock, a stove with a kettle shaped like a dragon."},"infirmary":{"name":"The Infirmary","zone":"campus","sight":"A cool whitewashed bungalow with a verandah, at the quiet end of campus where the path dips toward the Commons cove. Inside: six curtained beds, a dispensary hatch, an eye chart made of card symbols, a jar of barley sugar."},"infirmary_ward":{"name":"Ward B","zone":"campus","part":"infirmary","sight":"A long room with drawn blinds and a row of iron beds. In each occupied one, someone lies or sits propped on pillows with open eyes, breathing slowly, looking at nothing. Drips tick."},"gym":{"name":"The Gymnasium","zone":"campus","sight":"A high timber hall striped with court lines, climbing ropes and a bouldering wall whose holds are shaped like Gold coins and card symbols."},"pool":{"name":"The Pool","zone":"campus","sight":"A fifty-metre outdoor pool of hard blue water set into a terrace above the sea, ringed with white loungers and a rank of flags that snap in the trade wind. The lane ropes are in dorm colours."},"spa":{"name":"The Campus Spa","zone":"campus","sight":"A low cedar bathhouse on the western edge of campus, fed by a pipe from the volcanic springs. Sliding screens open on a steaming indoor pool, a cold plunge, a row of wooden tubs and a relaxation room of reed mats and paper lamps."},"rooftop_garden":{"name":"The Rooftop Garden","zone":"campus","sight":"A hidden square of green on the main building's roof: raised beds of herbs and tomatoes, a pergola heavy with passionfruit, mismatched deckchairs and a rusty telescope on a tripod."},"clock_tower":{"name":"The Clock Tower","zone":"campus","sight":"A square white tower with four blue clock faces rises over the quad, each face ringed with the twelve card symbols instead of numerals. Inside, a wooden stair winds up past the slow brass works to a belfry open on all sides."},"campus_store":{"name":"The Campus Store","zone":"campus","sight":"A bright shop under the arcade selling everything a student needs and nothing a collector wants: uniform shirts, sleeves by the thousand, plain deck boxes, notebooks, sunscreen, instant noodles, current-set boosters at list price."},"theatre":{"name":"The Little Theatre","zone":"campus","sight":"A jewel-box playhouse of three hundred red velvet seats, a gilded proscenium chipped at child height, and a stage that still smells of sawdust and greasepaint. Costume rails crowd the wings; a painted volcano backdrop hangs half lowered."},"old_observatory":{"name":"The Old Observatory","zone":"campus","sight":"A small copper-green dome on the hill north-west of campus, reached by a path through wind-bent pines."},"greenhouse":{"name":"The Greenhouse","zone":"campus","sight":"A Victorian iron-and-glass house brought out in pieces by the plantation owners, now steamy with orchids, tree ferns and seedling trays. Condensation runs down the panes in slow rivers."},"job_board":{"name":"The Job Board","zone":"campus","sight":"A deep alcove tiled in blue and white with a cork wall three metres wide, bristling with slips of coloured paper: yellow for campus jobs, green for town, red for urgent. Tear-off tabs flutter in the draught."},"maintenance_tunnels":{"name":"The Maintenance Tunnels","zone":"campus","sight":"Brick-vaulted service tunnels run under the whole campus, warm and dim, lined with lagged steam pipes and bundled holo-cable. Bare bulbs in cages make a chain of yellow islands."},"commons_beach":{"name":"The Commons — Bungalow Row","zone":"dorms","sight":"A crooked row of eight weathered bungalows on stilts along the south cove (the first-year row; the upper years' Old Row begins beyond the rocks, further down the beach), paint flaking in coral, mint and sun-bleached blue, joined by a boardwalk of mismatched …"},"commons_room":{"name":"Bungalow 7 — Your Room","zone":"dorms","part":"commons_beach","sight":"One long plank room: two iron beds side by side on the left, the third under the window with its teal shutters and the sea in it, a trunk at the foot of each, and a ceiling fan that ticks on every fourth turn."},"commons_shore":{"name":"The Commons — The Beach Behind the Row","zone":"dorms","part":"commons_beach","sight":"Behind the bungalows the stilts stand in soft sand, and past the last palm the south cove opens: a wide, shallow curve of pale sand, a tide line of shells and sea-glass, and then nothing but water to the horizon."},"commons_kitchen":{"name":"Bungalow 1 — Mama's Kitchen","zone":"dorms","part":"commons_beach","sight":"Bungalow 1, the biggest on the row, is one open kitchen and one long table under a tin roof, walls hung with dented pans, strings of garlic and twelve years of group photographs. A blackened range roars; a radio plays boleros through static."},"bonfire_pit":{"name":"The Bonfire Pit","zone":"dorms","part":"commons_beach","sight":"A ring of sea-smoothed logs around a pit of black stones at the east end of the cove, where the sand is firm and the palms lean out to listen. By day it is just ash and driftwood."},"rare_lobby":{"name":"Rare Hall — Lobby","zone":"dorms","sight":"A proper dormitory at last: a four-storey sandstone block on the main campus with a blue-carpeted lobby, a wall of brass mailboxes, a noticeboard under glass and a lift that works on alternate days."},"rare_room":{"name":"A Room in Rare Hall","zone":"dorms","part":"rare_lobby","sight":"A tidy twin room with two desks, two beds, a sink and a window over the campus roofs — small, but every surface belongs to somebody."},"rare_common_room":{"name":"Rare Hall — Common Room","zone":"dorms","part":"rare_lobby","sight":"A long first-floor lounge with blue sofas, a kitchenette, a karaoke machine under a dust cover and a big table permanently set up for eight-player draft. A whiteboard tracks the floor-versus-floor ladder league in four colours of marker."},"spectral_lobby":{"name":"Spectral Tower — Atrium","zone":"dorms","sight":"A white tower stands on the western cliff, and its atrium is seven storeys of air: marble floor, a glass lift, a chandelier of prismatic card-shaped crystals that throws slow rainbows on the walls. A fountain whispers."},"spectral_suite":{"name":"A Suite in Spectral Tower","zone":"dorms","part":"spectral_lobby","sight":"A corner suite the size of a whole Commons bungalow: a bedroom, a sitting room with a private duel table, a bathroom with a tub you could swim in, and a curved window full of ocean. The furniture is pale and the carpets swallow sound."},"spectral_terrace":{"name":"Spectral Terrace Pool","zone":"dorms","part":"spectral_lobby","sight":"The tower's seventh-floor terrace juts over the cliff: an infinity pool that pours its edge into open sky, white cabanas, a bar of pale marble with a silent attendant. The drop below is two hundred feet to surf."},"umbra_house":{"name":"Umbra House","zone":"dorms","sight":"On the north ridge, forty minutes above campus where the pines give way to jungle, stands a dark three-storey house of volcanic stone with a slate roof and tall shuttered windows."},"umbra_room9":{"name":"Umbra House — Room 9","zone":"dorms","part":"umbra_house","sight":"A narrow study under the eaves, grey with nine years of dust. Bookshelves bow under site reports and bound rubbings; a field desk stands by the window with an oil lamp, a cold pipe and a mug with a dried ring in it."},"harbor":{"name":"Port Mulligan Harbour","zone":"town","sight":"A horseshoe of stone quay around green water, crowded with painted fishing boats, lobster pots and drying nets. Pastel houses climb the hill behind in tiers."},"main_street":{"name":"Main Street","zone":"town","sight":"One steep cobbled street runs from the harbour to the church, hung with bunting and booster-wrapper garlands, every shopfront painted a different sherbet colour."},"card_shop":{"name":"The Sleeve & Binder","zone":"town","sight":"A deep, narrow shop halfway up Main Street, its window a mosaic of single cards in stands. Inside: glass counters of singles sorted by colour and price, a wall of binders, long boxes of bulk at one credit a card, and at the back eight scarred tournament …"},"night_market":{"name":"The Night Market","zone":"town","sight":"After sunset the customs yard fills with awnings, paper lanterns and smoke from a dozen grills. Stalls sell skewers, shaved ice, counterfeit sleeves, lucky dice, cards in languages you cannot read and things that might be antiques."},"bar":{"name":"The Mulligan","zone":"town","sight":"A low harbour-front bar with a ship's figurehead over the door and a sign of seven cards being thrown back into a deck."},"cafe":{"name":"Café Cantrip","zone":"town","sight":"A sunny corner café at the top of Main Street with blue shutters, a tiled terrace and tables just big enough for two cups and two decks. The pastry case is a small exhibition; the chalkboard menu lists drinks named after spells."},"arcade":{"name":"Coin-Op Cove","zone":"town","sight":"A dim cave of a building near the quay, loud with chiptune and flashing in six colours: rows of old cabinets, a claw machine full of card-themed plushies, air hockey, a dance pad, and a line of first-generation Pixel Parties holo-pods where the heroes are …"},"boutique":{"name":"Maison Topdeck","zone":"town","sight":"A narrow shop with a bow window, a bell that sings two notes and racks of things too good for an island: gowns, linen suits, hats, gloves, one wall of masks. A long mirror in a gilded frame makes everyone look taller."},"pawn_shop":{"name":"Second Draw Pawn & Loan","zone":"town","sight":"Three steps down from an alley off Main Street, behind a window so cluttered it works as a wall: guitars, sextants, diving helmets, wedding rings on a card, and trays of single trading cards in yellowed sleeves."},"fish_market":{"name":"The Fish Market","zone":"town","sight":"An open iron-roofed hall on the quay where the catch is laid on crushed ice: silver heaps, red crabs, an octopus the colour of a bruise. Auctioneers rattle in a dialect you half follow; cats patrol; wet stone and scales glitter."},"boathouse":{"name":"The Boathouse","zone":"town","sight":"A tarred timber boathouse on the shingle between town and campus, its slipway running down into clear water. Surfboards, kayaks and two rowing shells hang from the rafters; a sailing dinghy sits on a trolley with its name half repainted."},"lighthouse":{"name":"Mulligan Point Light","zone":"town","sight":"A white tower with a red lantern gallery stands on the rocks at the eastern arm of the bay, a keeper's cottage crouched at its foot among sea-pinks."},"inn":{"name":"The Drowned Anchor Inn","zone":"town","sight":"A half-timbered inn on the quay with flower boxes, a low beamed dining room and a staircase that leans. A fire burns in the grate even in mild weather."},"beach_cove":{"name":"Driftwood Cove","zone":"wild","hike":1,"sight":"A crescent of pale sand between two black lava headlands, with water that goes from glass-green to deep blue in thirty strokes. Bleached driftwood trunks lie like benches; a rope swing hangs from a leaning palm. No building is in sight."},"tide_pools":{"name":"The Tide Pools","zone":"wild","hike":1,"sight":"Beyond the cove the lava shelf runs out flat into the sea, pitted with a hundred pools like spilled mirrors. Each is a small world: anemones, hermit crabs in borrowed shells, a blue starfish, fish the size of a fingernail."},"cliff_path":{"name":"The Cliff Path","zone":"wild","hike":1,"sight":"A goat track cut into the western cliffs, running from below Spectral Tower north toward the sea cave and the campsite. On one side, rock hung with succulents and nesting holes; on the other, nothing, and then the sea. Frigatebirds hang at eye level."},"jungle_trail":{"name":"The Jungle Trail","zone":"wild","hike":1,"sight":"Behind the campus the ground rises into green: tree ferns, strangler figs, vines as thick as your arm, and light that comes down in coins. The trail is red mud and roots, marked every hundred paces with a painted symbol on a trunk."},"waterfall":{"name":"Tarleinn's Falls","zone":"wild","hike":1,"sight":"The stream that feeds the campus drops thirty metres here over a lip of black basalt into a round green pool, and the whole clearing breathes spray. Rainbows stand in it on sunny mornings."},"hot_springs":{"name":"The Wild Hot Springs","zone":"wild","hike":1,"sight":"On a shelf of the mountain's eastern skirt, steam rises through bamboo from a staircase of natural rock pools, each a little cooler than the one above. The water is milky blue, the stone stained ochre and white, and the air smells faintly of struck matches."},"rope_bridge":{"name":"The Rope Bridge","zone":"wild","hike":2,"sight":"The trail ends at a lip of rock and continues as sixty metres of plank and cable over a ravine so deep the river at the bottom is a white thread. The bridge sags in the middle and sings in the wind."},"ruins_field":{"name":"The Ruins Field","zone":"wild","hike":2,"sight":"North of the Split the jungle opens on a plateau of knee-high grass studded with black stones: low walls, toppled pillars, pavements of small square tiles showing through the turf like scales. Nothing stands higher than your shoulder."},"ruin_gate":{"name":"The Ruin Gate","zone":"wild","hike":2,"sight":"Where the avenue meets the mountain there is a wall of fitted black stone four metres high, set back in a notch of the cliff and half curtained with fig roots."},"vault_antechamber":{"name":"The Antechamber","zone":"wild","part":"ruin_gate","hike":2,"sight":"A square hall cut into the living rock, lit by nothing you can find — the tiled walls give back a dim honey-coloured glow of their own. Every surface is mosaic: rows of small figures facing rows of other figures across grids, like a wall of frozen games."},"mosaic_vault":{"name":"The Mosaic Vault","zone":"wild","part":"ruin_gate","hike":2,"sight":"The passage opens into a space too large to see across: a domed cavern whose floor, walls and roof are one continuous mosaic of millions of hand-sized tiles, each a portrait — heroes, beasts, storms, cities, faces — glowing faintly from within like embers …"},"lava_tubes":{"name":"The Lava Tubes","zone":"wild","hike":2,"sight":"On the volcano's eastern shoulder a collapsed skylight drops into a tunnel as round and smooth as the inside of a pipe, big enough to drive a ferry through. Your torch slides over walls of ropey black glaze and drip-stalactites of frozen lava."},"volcano_rim":{"name":"The Caldera Rim","zone":"wild","hike":2,"sight":"The last hour is bare cinder, red and black, sliding under your boots. Then the ground stops and you are standing on the lip of a bowl a kilometre wide, its floor a jumble of grey rock, yellow sulphur stains and one small steaming lake the colour of jade."},"crater":{"name":"The Glass Crater","zone":"wild","hike":3,"sight":"The jungle stops as if cut with a knife. Beyond a ring of flattened, scorched trees lying with their heads all pointing outward, there is a bowl forty metres across lined with fused black glass, smooth as a pupil, still ticking as it cools."},"old_print_works":{"name":"The Old Print Works","zone":"wild","hike":2,"sight":"A long brick building with a sawtooth roof stands in a clearing the jungle is taking back, its chimney wrapped in creeper."},"radio_tower":{"name":"The Radio Tower","zone":"wild","hike":2,"sight":"A red-and-white lattice mast stands on a bald knuckle of the ridge, guyed with cables that moan in the wind. At its foot a concrete hut holds racks of humming equipment, a logbook, a camp chair and a hand-cranked emergency set under a dust cover."},"north_shore":{"name":"The North Shore","zone":"wild","hike":3,"sight":"A grey shingle beach under black cliffs, hammered by surf from an open ocean with nothing beyond it. Drift logs the size of buses are piled along the storm line; the ribs of a wooden trawler stick out of the stones like a picked carcass."},"islet":{"name":"Gull Rock","zone":"wild","hike":2,"sight":"A hump of rock and salt grass the size of a football pitch, with one wind-bent tree, a ruined stone hut and a beach of crushed white shell. Seals haul out on the seaward ledges and regard you with enormous dark eyes."},"sea_cave":{"name":"The Singing Cave","zone":"wild","hike":2,"sight":"The cliff opens in a pointed arch like a church door and the sea goes in. Inside, the light is blue-green and moving, thrown up from the water onto a roof crusted with shells."},"orchard":{"name":"The Old Orchard","zone":"wild","hike":1,"sight":"Row on row of mango, guava, breadfruit and gnarled orange trees run down a sunny slope in the grid the plantation planted a century ago, the grass between them cropped by a few half-wild goats. Windfalls ferment sweetly in the heat and bees work the blossom."},"campsite":{"name":"Windbreak Campsite","zone":"wild","hike":1,"sight":"A grassy hollow ringed by pines and a low dry-stone wall, with six tent platforms, a fire ring of blackened stones, a lean-to full of split wood and a long-drop with a view. Someone has built a duel table from a cable drum."},"summit_shrine":{"name":"The Summit Shrine","zone":"wild","hike":3,"sight":"On the north peak of the rim, above the last cinder and often above the cloud, stands a small roofless square of fitted black stones, open to the sky."},"hollow_field":{"name":"The Cold Table","zone":"special","sight":"The room you were standing in is still there, but far away, as if seen through thick ice. Sound drains out of the world until you can hear your own pulse and the tick of a card being turned. Your breath smokes."},"festival_grounds":{"name":"The Festival Grounds","zone":"special","sight":"Overnight the campus has become a fair: striped stalls along the colonnades, strings of paper lanterns from the clock tower to every roof, a stage in front of the fountain, the smell of caramel, grilled corn and gunpowder. Everyone is out of uniform."},"gala_ballroom":{"name":"The Winter Gala Ballroom","zone":"special","sight":"A long mirrored hall under three chandeliers, the parquet polished to water. Round tables with white cloths ring a dance floor; a string quartet saws bravely on a dais; frost-white paper stars hang from the ceiling on threads and turn in the warmth."},"commons_laundry":{"name":"Bungalow 8 — The Laundry","zone":"dorms","part":"commons_beach","sight":"The last bungalow on the row: four washing machines, three dryers, a folding table and a rota that nobody follows. It smells of detergent, and of home."}};
var PaMapCoords = {"ferry_deck":[72,95],"ferry_lounge":[76,97],"ferry_stern":[77,93],"ferry_bridge":[68,97],"ferry_dock":[66,84],"main_gate":[60,79],"quad":[48,68],"lecture_hall":[44,64],"classroom":[52,64],"design_lab":[57,60],"broadcast_studio":[60,64],"library":[48,60],"card_archive":[51,57],"great_arena":[40,58],"trial_dome":[36,62],"duel_terraces":[36,67],"cafeteria":[53,71],"student_lounge":[56,67],"council_room":[41,68],"faculty_wing":[44,56],"chancellor_office":[46,52],"chuck_workshop":[61,56],"infirmary":[40,78],"infirmary_ward":[43,81],"gym":[33,72],"pool":[37,75],"spa":[32,79],"rooftop_garden":[55,55],"clock_tower":[44,72],"campus_store":[57,74],"theatre":[62,69],"old_observatory":[37,50],"greenhouse":[65,60],"job_board":[52,75],"maintenance_tunnels":[48,76],"commons_beach":[47,91],"commons_room":[43,87],"commons_shore":[45,94],"commons_kitchen":[51,87],"bonfire_pit":[54,92],"rare_lobby":[56,79],"rare_room":[53,82],"rare_common_room":[57,83],"spectral_lobby":[22,66],"spectral_suite":[19,62],"spectral_terrace":[17,68],"umbra_house":[40,40],"umbra_room9":[43,37],"harbor":[80,86],"main_street":[80,78],"card_shop":[84,75],"night_market":[76,82],"bar":[85,83],"cafe":[77,74],"arcade":[88,79],"boutique":[81,71],"pawn_shop":[88,71],"fish_market":[75,88],"boathouse":[70,89],"lighthouse":[94,90],"inn":[84,90],"beach_cove":[36,92],"tide_pools":[28,90],"cliff_path":[21,78],"jungle_trail":[52,46],"waterfall":[62,44],"hot_springs":[69,50],"rope_bridge":[56,38],"ruins_field":[40,30],"ruin_gate":[44,27],"vault_antechamber":[48,25],"mosaic_vault":[52,28],"lava_tubes":[61,30],"volcano_rim":[56,23],"crater":[57,11],"old_print_works":[76,38],"radio_tower":[29,34],"north_shore":[50,4],"islet":[12,90],"sea_cave":[13,52],"orchard":[71,63],"campsite":[29,46],"summit_shrine":[53,18],"commons_laundry":[52.5,89.5]};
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

  // ---------- Geometrie der Insel (Einheiten 0..100 wie places.MAP) ----------
  const COAST0 = [[44,3],[50,1.5],[57,2],[64,4],[70,8],[74.5,14],[78,22],[81,30],[84,36],[86,43],[85.5,50],[87,57],[90,63],[93,67.5],[95,73],
    [94.5,80],[95.5,85],[97.8,88.3],[98.2,92],[95.5,94],[91,93.6],[87,94.2],[84.3,94],[82.6,92.6],[82.4,90],[82.3,88.2],[80,87.4],[77.7,88.2],[77.5,90.5],
    [77,92.6],[74.5,93],[71,92.6],[68.6,91],[67.8,88.6],[66.6,86.8],[64.5,87.2],[62,88.2],[59.8,90.6],[58.6,93.6],[55.5,95.6],[50,96.8],[45,97.2],[40,95.8],
    [36,95.2],[32,94.2],[28,93.2],[24,91],[21,87],[19,82],[17,78],[15,73],[13.4,68],[12.8,63],[12,58],[10.4,54],[10.8,49.5],[13.5,45],[17.5,41],[20.5,36],
    [23,30],[26,25],[30,20],[34,14],[38.5,8]];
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
  const COAST = smooth(COAST0, true, 3);
  const segD2 = (x, y, a, b) => {
    const vx = b[0] - a[0], vy = b[1] - a[1], wx = x - a[0], wy = y - a[1];
    let t = (wx * vx + wy * vy) / (vx * vx + vy * vy || 1); t = t < 0 ? 0 : t > 1 ? 1 : t;
    const dx = wx - vx * t, dy = wy - vy * t; return dx * dx + dy * dy;
  };
  const sdRaw = (x, y) => {
    let m = 1e9, ins = false;
    for (let i = 0, L = COAST.length, j = L - 1; i < L; j = i++) {
      const a = COAST[j], b = COAST[i], d = segD2(x, y, a, b);
      if (d < m) m = d;
      if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) ins = !ins;
    }
    m = Math.sqrt(m); return ins ? m : -m;
  };
  // Inselchen und Riffe: [x, y, Radius]
  const ISLETS = [[12, 90, 2.3], [8.2, 86.5, 0.8], [15.5, 93.5, 0.7], [5.5, 60, 0.9], [90, 99, 0.8], [30, 6, 1.0], [82, 12, 0.9], [96, 60, 0.8], [4.5, 38, 0.7]];
  const REEF = [[6, 78], [7.5, 82], [5, 84.5], [9, 94], [13, 96.5], [18, 96], [4, 91], [93, 97.5], [97, 82], [99, 76], [88, 46], [90, 38], [26, 10], [22, 16], [70, 2.5], [8, 44], [6, 66]];
  // Küstenabstand einmalig auf ein Raster (0,5 Einheiten) rechnen und danach bilinear abtasten – alle Ansichten teilen es sich
  const G0 = -8, GS = 0.5, GN = 233; let grid = null;
  const sdGrid = (x, y) => {
    if (!grid) { grid = new Float32Array(GN * GN); for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) grid[j * GN + i] = sdRaw(G0 + i * GS, G0 + j * GS); }
    const fx = clamp((x - G0) / GS, 0, GN - 1.001), fy = clamp((y - G0) / GS, 0, GN - 1.001), i = fx | 0, j = fy | 0, a = fx - i, b = fy - j, k = j * GN + i;
    return (grid[k] * (1 - a) + grid[k + 1] * a) * (1 - b) + (grid[k + GN] * (1 - a) + grid[k + GN + 1] * a) * b;
  };
  const sdf = (x, y) => {
    let d = sdGrid(x, y);
    const amp = Math.hypot(x - 79, y - 90) < 9 || Math.hypot(x - 64, y - 88) < 4 ? 0.25 : 1;
    d += ((vnoise(x * 0.45 + 7, y * 0.45 + 3) - 0.5) * 1.1 + (vnoise(x * 1.3, y * 1.3) - 0.5) * 0.45) * amp;
    for (const [ix, iy, r] of ISLETS) {
      const e = r - Math.hypot(x - ix, y - iy) + (vnoise(x * 1.1 + 5, y * 1.1) - 0.5) * 0.7;
      if (e > d) d = e;
    }
    return d;
  };
  const polyD = (pts, x, y) => {
    const bb = pts._bb || (pts._bb = [Math.min(...pts.map((p) => p[0])) - 2.2, Math.min(...pts.map((p) => p[1])) - 2.2, Math.max(...pts.map((p) => p[0])) + 2.2, Math.max(...pts.map((p) => p[1])) + 2.2]);
    if (x < bb[0] || y < bb[1] || x > bb[2] || y > bb[3]) return 9;
    let m = 1e9; for (let i = 1; i < pts.length; i++) { const d = segD2(x, y, pts[i - 1], pts[i]); if (d < m) m = d; } return Math.sqrt(m); };
  const VOL = [57, 14];
  const SPLIT = smooth([[30.5, 39.6], [35, 38], [40, 36.2], [46, 35.4], [51, 36.6], [56, 38.3], [60, 39.6], [62, 41.6]], false, 4);
  const RIVER = smooth([[62, 42.2], [62.4, 45.5], [64, 49], [66.4, 53], [67.4, 58], [68.4, 63.5], [68, 69], [66.6, 74.5], [64.8, 79.5], [63.8, 84], [63.2, 88.4]], false, 4);
  const BROOK = smooth([[66.5, 31.5], [65.6, 35], [63.6, 38.2], [62, 40.6]], false, 3);
  const LAVA = [smooth([[60.5, 21], [63, 25], [66.5, 28.5], [68.5, 33]], false, 3), smooth([[50.5, 10], [46, 9], [42.5, 11.5], [39, 11]], false, 3),
    smooth([[63.5, 9], [68, 10.5], [71.5, 14.5], [75, 16]], false, 3), smooth([[53, 21], [50, 24.5], [49.5, 28]], false, 3)];
  const elev = (x, y) => {
    const dx = x - VOL[0], dy = y - VOL[1], rr = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
    const r = rr * (1 + 0.1 * Math.sin(th * 5 + 1.3) + 0.05 * Math.sin(th * 11 + 0.4));
    let e = Math.max(0, 1 - r / 27); e = Math.pow(e, 1.15);
    e += (vnoise(x * 0.55, y * 0.55) - 0.5) * 0.06 + Math.sin(th * 16 + rr * 0.35) * 0.012 * Math.min(1, rr / 6);
    if (rr < 8.2) { const k = rr / 8.2; e = 0.665 - (1 - k * k * k) * 0.3 + (vnoise(x * 0.9, y * 0.9) - 0.5) * 0.03; }
    return e;
  };
  const cone = (x, y) => {
    const dx = x - VOL[0], dy = y - VOL[1], rr = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
    return 1 - (rr * (1 + 0.1 * Math.sin(th * 5 + 1.3) + 0.05 * Math.sin(th * 11 + 0.4))) / 27;
  };
  const ell = (x, y, cx, cy, rx, ry) => { const a = (x - cx) / rx, b = (y - cy) / ry; return a * a + b * b; };
  const inCampus = (x, y) => ell(x, y, 47.5, 66, 19.5, 14) < 1 || ell(x, y, 50, 82, 12, 9) < 1;
  const inTown = (x, y) => ell(x, y, 82.5, 80, 9.2, 11) < 1 || ell(x, y, 86, 90.5, 6, 3.2) < 1 || ell(x, y, 73.5, 89.5, 4.6, 3) < 1;
  const CLEAR = [[29, 46, 2.6], [40, 40, 2.4], [29, 34, 2], [76, 38, 2.6], [69, 50, 2], [71, 63, 3.6], [37, 50, 2], [22, 66, 3.5], [52, 46, 1.2]];
  const jungleV = (x, y) => {
    if (inCampus(x, y) || inTown(x, y)) return -5;
    let v = (55 - y) / 8 + (vnoise(x * 0.13 + 3, y * 0.13 + 9) - 0.5) * 2.4;
    const g = (cx, cy, r) => Math.max(0, 1 - Math.hypot(x - cx, y - cy) / r);
    v = Math.min(v, 1.6) + g(24, 57, 8) * 1.6 + g(85, 56, 9) * 1.6 + g(30, 84, 5) * 1.3 + g(88, 66, 4) * 1.2;
    if (ell(x, y, 44, 28.6, 8.5, 3.8) < 1) v -= 3;
    for (const [cx, cy, r] of CLEAR) { const d = Math.hypot(x - cx, y - cy); if (d < r) v -= 3 * (1 - d / r) + 0.6; }
    return v;
  };
  const coastKind = (x, y) => {
    const w = (vnoise(x * 0.3 + 11, y * 0.3) - 0.5) * 5;
    if (y + w < 21) return 2; // schwarzer Vulkansand
    if ((x + w < 30 - Math.max(0, y - 80) * 1.3 && y > 22 && y < 90) || (x + w > 67 && y < 63)) return 1; // Klippe
    return 0; // Strand
  };

  // ---------- Geländefarbe je Bildpunkt ----------
  // liefert Farbe; schreibt Biom nach B[idx]: 0 Meer, 1 Sand, 2 Wiese, 3 Dschungel, 4 Fels, 5 gesperrt (Weg/Wasser/Stadt), 6 Rasen, 7 Flachwasser
  const terrain = (x, y, px, py, ppu, out) => {
    const d = sdf(x, y), h = hash(px, py), b = bay(px, py);
    if (d < 0) {
      const dep = -d, kind = coastKind(x, y);
      out.b = dep < 2.4 ? 7 : 0;
      if (dep < 0.55 && kind !== 1 && (px + py * 3) % 9 < 6) return P.foam;
      if (dep < 0.5 && kind === 1 && h < 0.45) return P.foam;
      if (dep > 1.5 && dep < 1.95 && (px * 2 + py) % 11 < 4 && kind !== 1) return P.sea4;
      if (dep < 1.3) return P.sea4;
      if (dep < 2.6) return (dep - 1.3) / 1.3 > b ? P.sea3 : P.sea4;
      if (dep < 4.6) return (dep - 2.6) / 2 > b ? P.sea2 : P.sea3;
      if (dep < 8.5) return (dep - 4.6) / 3.9 > b ? P.sea1 : P.sea2;
      if (py % 7 === 3 && (px + ((py / 7) | 0) * 5) % 17 < 3 && hash((px / 17) | 0, (py / 7) | 0) < 0.55) return P.sea2;
      return (dep - 8.5) / 9 > b ? P.sea0 : P.sea1;
    }
    const kind = coastKind(x, y), c = cone(x, y), town = inTown(x, y);
    // Schlucht „The Split“ und Wasserläufe
    const ds = polyD(SPLIT, x, y), dr = polyD(RIVER, x, y), db = polyD(BROOK, x, y), rw = Math.max(0.42, 0.75 / ppu);
    if (dr < rw && d > 0.2) { out.b = 5; return y < 45.2 ? ((py + px) % 2 ? P.foam : P.riv2) : h < 0.22 ? P.riv2 : P.riv; }
    if (ds < 1.25) {
      out.b = 5;
      if (ds < 0.3 && x > 46) return h < 0.3 ? P.riv2 : P.riv;
      if (ds < 0.8) return ds / 0.8 > b + 0.25 ? P.ro1 : P.ro0;
      return polyD(SPLIT, x, y - 0.4) < ds ? P.ro4 : P.ro2;
    }
    if (db < rw * 0.8) { out.b = 5; return P.riv; }
    // Küste
    if (town && d < 0.75) { out.b = 5; return d < 0.3 ? P.ro1 : (px + py) % 2 ? P.ro4 : P.ro3; }
    if (kind === 1 && d < 2.1 && !town) {
      out.b = 4;
      if (d < 0.5) return P.ro0;
      if (d < 1.45) return px % 3 === 0 ? P.ro1 : h < 0.3 ? P.ro3 : P.ro2;
      return h < 0.35 ? P.ro5 : (px + py) % 2 ? P.ro4 : P.ro3;
    }
    const bw = kind === 2 ? 1.5 : 1.25 + (y > 86 && x > 30 && x < 60 ? 1.7 : 0) + (vnoise(x * 0.6, y * 0.6) - 0.5) * 0.8;
    if (d < bw && kind !== 1) {
      out.b = 1;
      if (kind === 2) return h < 0.18 ? P.bsand2 : P.bsand;
      return d > bw - 0.35 && b > 0.5 ? P.sand2 : h < 0.07 ? P.sand2 : P.sand;
    }
    // Vulkan
    const rr = Math.hypot(x - VOL[0], y - VOL[1]);
    const rocky = c > 0.5 || (c > 0.36 && (c - 0.36) / 0.14 > b) || (y < 22 && c > 0.2);
    if (rocky) {
      out.b = 4;
      for (let i = 0; i < LAVA.length; i++) {
        const dl = polyD(LAVA[i], x, y);
        const lw = Math.max(0.3, 0.8 / ppu);
        if (dl < lw) return h < 0.06 ? P.lava3 : h < 0.3 ? P.lava2 : h < 0.6 ? P.lava1 : P.lava0;
        if (dl < lw + 0.45 && h < 0.55) return P.ro0;
      }
      if (rr < 5.2) {
        const q = (rr * 2.2 + vnoise(x * 1.4, y * 1.4) * 2) | 0;
        if (rr < 0.8) return P.glint;
        if (h < 0.035) return P.glint;
        if (rr > 4.6) return P.ro0;
        return q % 2 ? P.glass : (px + py) % 2 ? P.glass2 : P.glass;
      }
      const e0 = elev(x, y), lit = (elev(x + 0.7, y) - e0 + (elev(x, y + 0.7) - e0)) * 26;
      let t = 2.4 + lit * 1.9 + (rr > 7.4 && rr < 9 ? 0.7 : 0);
      t = clamp(t, 0, 4.999);
      const ti = t | 0, hi = t - ti > b ? ti + 1 : ti;
      return [P.ro0, P.ro1, P.ro2, P.ro3, P.ro4, P.ro5][hi];
    }
    if (town) { out.b = 5; return (px + py) % 2 ? P.cob : h < 0.3 ? P.cob2 : P.cob; }
    // Ruinenfeld
    if (ell(x, y, 44, 28.6, 8.5, 3.8) < 1) { out.b = 2; return h < 0.05 ? P.ro4 : h < 0.3 ? P.dry2 : P.dry; }
    const jv = jungleV(x, y);
    if (jv > 0.55) { out.b = 3; return h < 0.3 ? P.ju0 : P.ju1; }
    if (inCampus(x, y)) {
      out.b = 6;
      if (Math.hypot(x - 48, y - 68) < 2.3) { out.b = 5; return (px + py) % 2 ? P.pave : P.pave2; }
      return h < 0.08 ? P.gr1 : (vnoise(x * 0.5, y * 0.5) > 0.55 ? P.lawn : P.lawn2);
    }
    out.b = 2;
    const g = vnoise(x * 0.22 + 2, y * 0.22) + (jv > 0.1 ? -0.25 : 0);
    if (h < 0.06) return P.gr0;
    return g > 0.62 ? (g - 0.62) / 0.2 > b ? P.gr3 : P.gr2 : g > 0.38 ? P.gr2 : (0.38 - g) / 0.2 > b ? P.gr0 : P.gr1;
  };

  // ---------- Ansichten ----------
  const VIEWS = {
    island: { r: [0, 0, 100], name: "Island", comp: [0.04, 0.04], scale: [10, "1 km"], sc: [0.05, 0.955] },
    campus: { r: [24, 46.5, 52], name: "Campus", comp: [0.035, 0.035], scale: [5, "500 m"], sc: [0.05, 0.965] },
    town: { r: [63.5, 65.5, 36], name: "Port Mulligan", comp: [0.035, 0.035], scale: [2.5, "250 m"], sc: [0.05, 0.965] },
    north: { r: [24, -1, 58], name: "Highlands", comp: [0.035, 0.035], scale: [5, "500 m"], sc: [0.05, 0.965] },
  };
  const stamp = (buf, N, rows, map, x0, y0) => {
    for (let j = 0; j < rows.length; j++) {
      const y = y0 + j; if (y < 0 || y >= N) continue;
      for (let i = 0; i < rows[j].length; i++) {
        const ch = rows[j][i], x = x0 + i; if (ch === "." || x < 0 || x >= N) continue;
        buf[y * N + x] = map[ch];
      }
    }
  };
  const TREE_S = [".hl.", "hlmm", "lmmd", ".dd."], TREE_L = ["..hl..", ".hllm.", "hllmmd", "llmmdd", ".mmdd.", "..dd.."], TREE_M = [".hll.", "hlmmd", "lmmdd", ".mdd."];
  const PALM = ["g.gg.", ".ggGg", "g.n.g", "..n..", "..n.."], PALM_L = [".gg.gg.", "g.ggg.g", ".gGnGg.", "g..n..g", "...n...", "...n...", "...N..."];
  const TMAP = [{ h: P.ju4, l: P.ju3, m: P.ju2, d: P.ju1 }, { h: P.ju3, l: P.ju3, m: P.ju2, d: P.ju0 }, { h: P.gr3, l: P.ju4, m: P.ju3, d: P.ju1 }];
  const PMAP = { g: P.ju4, G: P.ju2, n: P.wood, N: P.wood2 };
  const HOUSE = ["rrrr", "RRRR", "wwcw", "wnwc"], HOUSE_L = [".rrrrr.", "rrrrrrr", "RRRRRRR", "wwwwcww", "wbwwcbw", "wwnwcww"];
  const BOAT = ["..w..", ".ww..", "nnnnn", ".NNN."], BOAT2 = ["...w...", "..ww...", ".www...", "nnnnnnn", ".NNNNN."];
  const FERRY = ["......SS......", ".....rSSr.....", "...wwwwwwwww..", "..wbwbwbwbwbw.", "wwwwwwwwwwwwww", "RRRRRRRRRRRRRR", ".RRRRRRRRRRRR."];
  const ROCK = [".tt.", "tssS", "sSSS"], ROCK_L = ["..tt..", ".ttss.", "ttssSS", "tsSSSS"];
  const GULL = ["w.w", ".w."];
  const cache = new Map();
  const render = (vk, N) => {
    const key = vk + ":" + N; if (cache.has(key)) return cache.get(key);
    const V = VIEWS[vk], [vx, vy, vs] = V.r, ppu = N / vs;
    const cv = document.createElement("canvas"); cv.width = cv.height = N;
    const ctx = cv.getContext("2d"), img = ctx.createImageData(N, N), buf = new Uint32Array(img.data.buffer), B = new Uint8Array(N * N), out = { b: 0 };
    const U = (px) => vx + ((px + 0.5) / N) * vs, V2 = (py) => vy + ((py + 0.5) / N) * vs;
    for (let py = 0; py < N; py++) for (let px = 0; px < N; px++) { out.b = 0; buf[py * N + px] = terrain(U(px), V2(py), px, py, ppu, out); B[py * N + px] = out.b; }
    const big = ppu > 3.6, at = (px, py) => (px < 0 || py < 0 || px >= N || py >= N ? 5 : B[py * N + px]);
    const toPx = (x, y) => [Math.round(((x - vx) / vs) * N), Math.round(((y - vy) / vs) * N)];
    // Riffe und Möwenfelsen
    for (const [x, y] of REEF) { const [px, py] = toPx(x, y); if (at(px, py) === 0 || at(px, py) === 7) { stamp(buf, N, big ? ROCK_L : ROCK, { t: P.ro4, s: P.ro3, S: P.ro1 }, px, py); buf[clamp(py + (big ? 4 : 3), 0, N - 1) * N + clamp(px + 1, 0, N - 1)] = P.foam; } }
    // Ruinensteine
    for (let k = 0; k < 26; k++) {
      const x = 36.5 + hash(k, 91) * 15, y = 26 + hash(k, 92) * 5.4, [px, py] = toPx(x, y);
      if (at(px, py) === 2 && ell(x, y, 44, 28.6, 8, 3.4) < 1) stamp(buf, N, big ? (k % 3 ? ["tt", "ts", "ss", "SS"] : ["ttt.", "sSSt"]) : k % 3 ? ["t", "s"] : ["ts"], { t: P.ro5, s: P.ro3, S: P.ro1 }, px, py);
    }
    // Obstgarten: Baumreihen
    for (let r = -3; r <= 3; r++) for (let c = -3; c <= 3; c++) {
      const x = 71 + c * 1.05, y = 63 + r * 1.05; if (Math.hypot(c, r) > 3.3) continue;
      const [px, py] = toPx(x, y); if (at(px, py) !== 2) continue;
      stamp(buf, N, big ? [".hl.", "hlmo", "lmmd", ".dd."] : ["hl", "md"], { h: P.gr3, l: P.ju4, m: P.ju3, d: P.ju1, o: P.lava3 }, px - 1, py - 1);
    }
    // Häuschen in Port Mulligan (Pastelldächer)
    const roofs = [P.p1, P.p2, P.p3, P.p4, P.p5, P.roofr], hs = big ? HOUSE_L : HOUSE, hw = hs[0].length + 2, hh = hs.length + (big ? 3 : 2);
    for (let gy = 0; gy * hh < N; gy++) for (let gx = 0; gx * hw < N; gx++) {
      const px = gx * hw + ((gy % 2) * hw >> 1), py = gy * hh, x = U(px + hw / 2), y = V2(py + hh / 2);
      if (!(inTown(x, y) && sdf(x, y) > 1.6) || hash(gx + 40, gy) < 0.22) continue;
      const rc = roofs[(hash(gx, gy + 7) * roofs.length) | 0];
      stamp(buf, N, hs, { r: rc, R: P.roofd, w: P.wall, c: P.wall2, n: P.wood2, b: P.sea2 }, px, py);
      for (let j = 0; j < hs.length; j++) for (let i = 0; i < hs[0].length; i++) B[clamp(py + j, 0, N - 1) * N + clamp(px + i, 0, N - 1)] = 5;
    }
    // Bäume (Dschungel dicht, Wiese vereinzelt) und Palmen am Strand
    const cell = big ? 5 : 3, ts = big ? [TREE_L, TREE_M] : [TREE_S, TREE_S];
    for (let gy = -1; gy * cell < N + cell; gy++) for (let gx = -1; gx * cell < N + cell; gx++) {
      const hx = hash(gx + 300, gy), hy = hash(gx, gy + 300), hv = hash(gx + 77, gy + 13);
      const px = gx * cell + ((hx * cell) | 0) + ((gy & 1) * cell >> 1), py = gy * cell + ((hy * cell) | 0), bi = at(px + 2, py + 2);
      if (bi === 3) {
        const lit = elev(U(px) + 1, V2(py) + 1) - elev(U(px), V2(py));
        const tm = TMAP[lit > 0.012 ? 2 : hv < 0.3 ? 1 : 0], sp = ts[hv < 0.55 ? 0 : 1];
        if (at(px, py + sp.length - 1) === 5 || at(px + sp[0].length - 1, py) === 5) continue;
        for (let i = 1; i < sp[0].length; i++) { const k = clamp(py + sp.length, 0, N - 1) * N + clamp(px + i, 0, N - 1); if (B[k] === 3) buf[k] = P.ju0; }
        stamp(buf, N, sp, tm, px, py);
      } else if (bi === 2 && hv < (big ? 0.1 : 0.07) && at(px, py) === 2 && at(px + 3, py + 3) === 2) {
        stamp(buf, N, big ? TREE_M : TREE_S, TMAP[2], px, py);
      } else if (bi === 6 && hv < 0.035 && at(px, py) === 6 && at(px + 4, py + 4) === 6) {
        stamp(buf, N, big ? TREE_M : TREE_S, TMAP[2], px, py);
      } else if (bi === 1 && hv < (big ? 0.3 : 0.2) && V2(py) > 60 && at(px + 3, py + 4) === 1) {
        stamp(buf, N, big ? PALM_L : PALM, PMAP, px, py);
      }
    }
    // Stege, Boote, Fähre
    const hline = (x0, y0, x1, y1, col, w) => {
      let [ax, ay] = toPx(x0, y0); const [bx, by] = toPx(x1, y1), dx = Math.abs(bx - ax), dy = Math.abs(by - ay), sx = ax < bx ? 1 : -1, sy = ay < by ? 1 : -1; let err = dx - dy;
      for (let g = 0; g < 4000; g++) {
        for (let i = 0; i < w; i++) for (let j = 0; j < w; j++) { const X = ax + i, Y = ay + j; if (X >= 0 && Y >= 0 && X < N && Y < N) buf[Y * N + X] = typeof col === "function" ? col(X, Y) : col; }
        if (ax === bx && ay === by) break; const e2 = 2 * err; if (e2 > -dy) { err -= dy; ax += sx; } if (e2 < dx) { err += dx; ay += sy; }
      }
    };
    const pw = big ? 2 : 1, plank = (X, Y) => ((X + Y) % 3 ? P.wood : P.wood2);
    for (const [x0, y0, x1, y1] of [[78.6, 87.6, 78.6, 90.6], [80, 87.2, 80, 91.4], [81.4, 87.6, 81.4, 90.6], [65.6, 86.6, 65.6, 91.6], [70.3, 92, 70.3, 94.2], [47, 96.4, 47, 99.2], [86.5, 94, 86.5, 96]]) hline(x0, y0, x1, y1, plank, pw);
    for (const [x, y, k] of [[79.3, 89.4, 0], [80.7, 90.3, 1], [79.2, 91.6, 2], [81.9, 89.2, 3], [78, 92.6, 4], [69.3, 93.6, 5], [48.2, 98.4, 6], [66.8, 90.2, 7], [87.6, 95.6, 8], [36, 97.6, 9]]) {
      const [px, py] = toPx(x, y); stamp(buf, N, big ? BOAT2 : BOAT, { w: k % 2 ? P.white : P.p3, n: [P.roofr, P.p2, P.wood, P.p4][k % 4], N: P.wood2 }, px - 2, py - 2);
    }
    { // Fährroute und Fähre „Second Chance“
      const rt = smooth([[66.4, 91.8], [68, 94.5], [72, 96], [80, 99.5], [92, 104]], false, 6);
      for (let i = 0; i < rt.length; i++) if (i % 2 === 0) { const [px, py] = toPx(rt[i][0], rt[i][1]); if (px >= 0 && py >= 0 && px < N && py < N && (at(px, py) === 0 || at(px, py) === 7)) buf[py * N + px] = P.foam; }
      const [fx, fy] = toPx(72, 95);
      stamp(buf, N, FERRY, { S: P.ro1, r: P.roofr, w: P.white, b: P.sea2, R: P.roofd }, fx - 7, fy - 4);
      for (let i = 0; i < 9; i += 2) { const X = fx + 8 + i, Y = fy + 2 + (i >> 2); if (X < N && Y < N && X >= 0 && Y >= 0) buf[Y * N + X] = P.foam; }
    }
    for (const [ix, iy, r] of ISLETS) if (r > 2) { const [px, py] = toPx(ix, iy); stamp(buf, N, GULL, { w: P.white }, px + 2, py - 4); stamp(buf, N, GULL, { w: P.white }, px - 5, py - 2); }
    // Wasserfall-Gischt
    { const [px, py] = toPx(62.2, 44.4); for (let i = -1; i <= 1; i++) for (let j = 0; j < (big ? 3 : 2); j++) if ((i + j) & 1) { const X = px + i, Y = py + j; if (X >= 0 && Y >= 0 && X < N && Y < N) buf[Y * N + X] = P.white; } }
    ctx.putImageData(img, 0, 0);
    // Kompassrose und Massstab
    const R = big ? 11 : 9, cx = Math.round(V.comp[0] * N) + R + 3, cy = Math.round(V.comp[1] * N) + R + 6;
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
    const sl = Math.round(V.scale[0] * ppu), sx = Math.round(V.sc[0] * N), sy = Math.round(V.sc[1] * N);
    fr(HEX.ink, sx - 1, sy - 1, sl + 2, 4);
    for (let i = 0; i < 4; i++) fr(i % 2 ? HEX.ink : HEX.white, sx + Math.round((sl * i) / 4), sy, Math.round((sl * (i + 1)) / 4) - Math.round((sl * i) / 4), 2);
    cv._sc = [sx, sy, sl]; cv._res = [[cx - R - 3, cy - R - 7, cx + R + 4, cy + R + 4], [sx - 2, sy - 5, sx + sl + 26, sy + 5]];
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
  const EDGES = [
    ["quad", "lecture_hall", "p"], ["quad", "classroom", "p"], ["quad", "library", "p"], ["quad", "cafeteria", "p"], ["quad", "clock_tower", "p"], ["quad", "council_room", "p"],
    ["quad", "student_lounge", "p"], ["library", "card_archive", "p"], ["library", "faculty_wing", "p"], ["faculty_wing", "chancellor_office", "p"], ["lecture_hall", "great_arena", "p"],
    ["great_arena", "trial_dome", "p"], ["trial_dome", "duel_terraces", "p"], ["duel_terraces", "council_room", "p"], ["classroom", "design_lab", "p"], ["design_lab", "broadcast_studio", "p"],
    ["design_lab", "chuck_workshop", "p"], ["design_lab", "rooftop_garden", "p"], ["broadcast_studio", "student_lounge", "p"], ["student_lounge", "theatre", "p"], ["broadcast_studio", "greenhouse", "p"],
    ["cafeteria", "job_board", "p"], ["job_board", "campus_store", "p"], ["cafeteria", "student_lounge", "p"], ["job_board", "rare_lobby", "p"], ["rare_lobby", "main_gate", "p"],
    ["campus_store", "main_gate", "p"], ["clock_tower", "pool", "p"], ["pool", "gym", "p"], ["gym", "spa", "p"], ["pool", "infirmary", "p"], ["clock_tower", "duel_terraces", "p"],
    ["clock_tower", "maintenance_tunnels", "p"], ["maintenance_tunnels", "job_board", "p"], ["great_arena", "faculty_wing", "p"], ["rare_lobby", "rare_room", "p"], ["rare_lobby", "rare_common_room", "p"],
    ["infirmary", "infirmary_ward", "p"], ["theatre", "main_gate", "p"],
    ["great_arena", "old_observatory", "t"], ["main_gate", "ferry_dock", "r", [[63.2, 81.4], [65.2, 82.2]]], ["main_gate", "main_street", "r", [[64, 80.2], [66.5, 79.6], [71, 80.6], [75.5, 79]]],
    ["ferry_dock", "boathouse", "r", [[68, 86.6]]], ["infirmary", "commons_room", "t"], ["commons_room", "commons_beach", "t"], ["commons_beach", "commons_kitchen", "t"],
    ["commons_kitchen", "bonfire_pit", "t"], ["commons_beach", "commons_shore", "t"], ["job_board", "commons_kitchen", "t"], ["rare_room", "commons_kitchen", "t"],
    ["duel_terraces", "spectral_lobby", "r", [[30, 66.5]]], ["spectral_lobby", "spectral_suite", "p"], ["spectral_lobby", "spectral_terrace", "p"], ["spa", "cliff_path", "t"],
    ["spectral_lobby", "cliff_path", "t"], ["cliff_path", "tide_pools", "t"], ["tide_pools", "beach_cove", "t"], ["beach_cove", "commons_room", "t"],
    ["main_street", "cafe", "r"], ["main_street", "card_shop", "r"], ["main_street", "boutique", "r"], ["main_street", "night_market", "r"], ["main_street", "harbor", "r"],
    ["card_shop", "pawn_shop", "r"], ["main_street", "arcade", "r"], ["harbor", "bar", "r", [[83.6, 85.4]]], ["harbor", "fish_market", "r", [[77, 86.8]]], ["fish_market", "boathouse", "r"],
    ["bar", "inn", "r"], ["inn", "lighthouse", "r", [[89, 91.4]]], ["arcade", "bar", "r"], ["night_market", "fish_market", "r"],
    ["chancellor_office", "jungle_trail", "t"], ["jungle_trail", "rope_bridge", "t"], ["rope_bridge", "mosaic_vault", "t", [[55.4, 34.5]]], ["rope_bridge", "lava_tubes", "t", [[58.5, 34]]],
    ["mosaic_vault", "vault_antechamber", "t"], ["vault_antechamber", "ruin_gate", "t"], ["ruin_gate", "ruins_field", "t"], ["rope_bridge", "ruins_field", "t", [[53, 33.4], [46, 32.4]]],
    ["lava_tubes", "volcano_rim", "t"], ["volcano_rim", "summit_shrine", "t"], ["summit_shrine", "crater", "t"], ["crater", "north_shore", "t", [[52.5, 7]]],
    ["jungle_trail", "waterfall", "t", [[57, 45.6]]], ["waterfall", "hot_springs", "t", [[65.5, 46.4]]], ["hot_springs", "orchard", "t", [[71.5, 56]]], ["orchard", "greenhouse", "t"],
    ["hot_springs", "old_print_works", "t", [[73.5, 44]]], ["old_print_works", "boutique", "g", [[80.5, 47], [82.5, 58], [81.6, 66]]], ["old_observatory", "umbra_house", "t"],
    ["umbra_house", "umbra_room9", "p"], ["umbra_house", "campsite", "t", [[34, 44]]], ["campsite", "radio_tower", "t", [[27.4, 40]]], ["campsite", "sea_cave", "t", [[21, 50.5]]],
    ["spectral_lobby", "sea_cave", "t", [[17.5, 58]]], ["old_observatory", "campsite", "t"], ["tide_pools", "islet", "s", [[19, 94.2]]],
  ];
  const drawPaths = (ctx, vk, N, known) => {
    const [vx, vy, vs] = VIEWS[vk].r, ppu = N / vs, M = DEP.M() || {}, big = ppu > 3.6;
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
          if (ax >= -3 && ay >= -3 && ax < N + 3 && ay < N + 3) {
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
    // Brücken: Hängebrücke über die Schlucht, Steinbrücke der Hafenstrasse über den Fluss
    const px = (x, y) => [Math.round(((x - vx) / vs) * N), Math.round(((y - vy) / vs) * N)];
    if (known.rope_bridge) {
      const [bx, by] = px(56, 38.3), L = Math.max(4, Math.round(2.9 * ppu));
      for (let j = -(L >> 1); j <= L >> 1; j++) { set(bx - 1, by + j, HEX.wood2); set(bx + (big ? 2 : 1), by + j, HEX.wood2); for (let i = 0; i < (big ? 2 : 1); i++) set(bx + i, by + j, j & 1 ? HEX.sand : HEX.wood); }
    }
    if (known.main_street && known.main_gate) {
      const [bx, by] = px(65.4, 79.8), L = Math.max(4, Math.round(1.8 * ppu)), wd = big ? 3 : 2;
      ctx.fillStyle = HEX.ro1; ctx.fillRect(bx - (L >> 1), by - (wd >> 1) - 1, L, wd + 2); ctx.fillStyle = HEX.ro5; ctx.fillRect(bx - (L >> 1), by - (wd >> 1), L, wd);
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
    "A proper hike": "Eine richtige Wanderung", "A long, hard climb": "Ein langer, harter Aufstieg", "Part of ": "Teil von ", "Tap a symbol for details; tap it again to go there.": "Tippe ein Symbol für Details an; tippe es nochmals an, um hinzugehen.",
    "Grey shapes are places you have only heard of. Click a symbol to go there.":
      "Graue Schemen kennst du nur vom Hörensagen. Ein Klick auf ein Symbol schreibt den Weg in deine Eingabe.",
    "THE SPLIT": "DIE KLUFT", "CALDERA": "CALDERA", "PIXEL ACADEMY": "PIXEL ACADEMY", "THE COMMONS": "THE COMMONS", "PORT MULLIGAN": "PORT MULLIGAN", "PIXEL": "PIXEL", "ACADEMY": "ACADEMY", "PORT": "PORT", "MULLIGAN": "MULLIGAN", "MULLIGAN BAY": "MULLIGAN-BUCHT",
    "JUNGLE": "DSCHUNGEL", "WEST CLIFFS": "WESTKLIPPEN", "RUINS": "RUINEN", "ACADEMY PIER": "AKADEMIE-STEG", "HARBOUR": "HAFEN", "MAIN STREET": "HAUPTSTRASSE", "THE QUAD": "THE QUAD", "NORTH SHORE": "NORDKÜSTE",
    "1 km": "1 km", "500 m": "500 m", "250 m": "250 m", "Show names": "Namen zeigen",
  };
  // Regionen-Schriftzüge: [Text, Ansichten, Kandidaten (x,y in Einheiten), Stil]
  const REGL = [
    ["PIXEL|ACADEMY", "island", [[26.5, 57.5], [47, 48.6], [31, 76], [8, 80]], ""], ["PORT|MULLIGAN", "island", [[92, 60], [90, 98], [93, 66]], ""], ["CALDERA", "island", [[70, 16], [44, 15], [68, 22]], ""],
    ["THE SPLIT", "island north", [[45, 39.4], [37, 41], [48, 33]], "k"], ["THE COMMONS", "island", [[47, 99], [36, 99]], "s"], ["JUNGLE", "island north", [[60, 52], [44, 44.5], [70, 44]], "k"],
    ["WEST CLIFFS", "island", [[6, 72], [9, 60]], "s"], ["RUINS", "north", [[44, 33], [38, 26]], "k"], ["CALDERA", "north", [[69, 14], [45, 13]], ""], ["NORTH SHORE", "north", [[40, 2], [62, 1.5]], "s"],
    ["MULLIGAN BAY", "town", [[80, 97], [72, 97.5]], "s"], ["HARBOUR", "town", [[80, 93.5]], "s"], ["MAIN STREET", "town", [[73, 76.4], [86, 76.5]], "k"], ["ACADEMY PIER", "campus town", [[64.5, 93.6], [68, 95.5]], "s"],
    ["THE COMMONS", "campus", [[40, 96.8], [52, 96.8]], "s"], ["THE QUAD", "campus", [[48, 70.4]], "k"], ["PORT MULLIGAN", "town", [[81, 67.4], [90, 67.5]], ""], ["PIXEL ACADEMY", "campus", [[46.5, 48.6], [58, 51]], ""],
  ];
  const el = (tag, attrs, ...kids) => {
    const e = document.createElement(tag);
    for (const k in attrs || {}) { if (k === "class") e.className = attrs[k]; else if (k.startsWith("on")) e.addEventListener(k.slice(2), attrs[k]); else if (attrs[k] != null) e.setAttribute(k, attrs[k]); }
    for (const k of kids.flat(3)) if (k != null && k !== false) e.append(k);
    return e;
  };
  const ZNAME = { campus: "Main Campus", dorms: "The Dormitories", town: "Port Mulligan", wild: "The Wild Island" };
  const HIKE = { 1: "A short walk out of bounds", 2: "A proper hike", 3: "A long, hard climb" };
  let ui = { view: null, nm: { island: false, campus: true, town: true, north: true }, sel: null };
  const flagURL = (() => { let u; return () => { if (u) return u; const c = document.createElement("canvas"); c.width = 7; c.height = 9; const x = c.getContext("2d");
    ["kkkkkk.", "kmmmmk.", "kmmmmmk", "kmmmmk.", "kkkkkk.", "kk.....", "kk.....", "kk.....", "kk....."].forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== ".") { x.fillStyle = ch === "k" ? "#0d0b14" : "#ffd24a"; x.fillRect(i, j, 1, 1); } }));
    return (u = c.toDataURL()); }; })();

  // ---------- Tafelinhalt ----------
  const panel = (knownIds, go) => {
    const C = DEP.C(), st = DEP.I(), M = DEP.M() || {};
    const tk = document.querySelector("#pamHost"); tk && tk.classList.add("pam-breit");
    const iw = window.innerWidth, ih = window.innerHeight, two = iw >= 820;
    const availH = ih - 238, contentW = Math.min(1000, iw - 24) - 6 - 28;
    let N = two ? Math.min(contentW - 246, availH) : Math.min(contentW, 620);
    N = clamp(Math.floor(N / 2), 120, 320); const S = 2, W = N * S;
    tk && tk.style.setProperty("--pamw", (two ? W + 246 + 34 : 760) + "px");
    const here = st.place, hereAnchor = typeOf(here, C[here]) === "ferry" && M.ferry_deck ? "ferry_deck" : M[here] ? here : C[here]?.part && M[C[here].part] ? C[here].part : null;
    const ids = [...new Set([...knownIds, ...(hereAnchor ? [hereAnchor] : [])])].filter((id) => M[id] && C[id]);
    const known = {}; for (const id of ids) known[id] = true;
    // bekannte Personen: jetzt vermutlich dort (Stundenplan; nur wen Rowan gut genug kennt oder dort schon traf) / gerade in der Szene
    const who = {}, pname = (p) => { try { return String(DEP.CO(st, p)).split(" ")[0]; } catch { return p; } };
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
    const inView = (vk, id) => { const [vx, vy, vs] = VIEWS[vk].r, [x, y] = M[id]; return x > vx + 1.2 && y > vy + 1.2 && x < vx + vs - 1.2 && y < vy + vs - 1.2; };
    if (ui.fresh !== st.gid + ":" + here) { ui.fresh = st.gid + ":" + here; ui.sel = null; ui.view = "island"; }
    const root = el("div", { class: "pamap" + (two ? " two" : "") });
    const box = el("div", { class: "mapbox pam-box", style: `width:${W}px;height:${W}px` });
    const cv = el("canvas", { width: N, height: N, style: `width:${W}px;height:${W}px` }); box.append(cv);
    const info = el("div", { class: "pam-info" }), bar = el("div", { class: "pam-bar" });
    const hint = el("p", { class: "leise pam-hint" }, "Grey shapes are places you have only heard of. Click a symbol to go there.");
    const selId = () => (ui.sel && known[ui.sel] ? ui.sel : hereAnchor || ids[0]);
    const names = (a) => el("span", {}, a.slice(0, 6).flatMap((p, k) => [k ? ", " : null, el("span", {}, pname(p))]), a.length > 6 ? " …" : null);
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
        real === here ? el("p", { class: "pam-hier" }, "You are here.") : el("p", {}, el("button", { class: "haupt pam-go", onclick: () => go(id) }, "Go there", " ▸")),
      );
    };
    let hoverT = 0;
    const draw = () => {
      const vk = ui.view, [vx, vy, vs] = VIEWS[vk].r, base = render(vk, N), ctx = cv.getContext("2d");
      ctx.imageSmoothingEnabled = false; ctx.drawImage(base, 0, 0); drawPaths(ctx, vk, N, known);
      [...box.querySelectorAll(".pin,.pam-rl,.pam-sc")].forEach((n) => n.remove());
      for (const b of bar.querySelectorAll("[data-v]")) b.classList.toggle("an", b.dataset.v === vk);
      box.classList.toggle("names", !!ui.nm[vk]); bar.querySelector(".pam-nm").classList.toggle("an", !!ui.nm[vk]);
      const pos = (id) => [Math.round(((M[id][0] - vx) / vs) * N), Math.round(((M[id][1] - vy) / vs) * N)];
      const prio = (id) => (id === hereAnchor ? 0 : id === selId() ? 1 : LAND.has(id) ? 1.5 : (C[id].part ? 4 : 2) + (st.visited?.[id] ? 0 : 1));
      let list = ids.filter((id) => inView(vk, id) && (vk !== "island" || !C[id].part || id === hereAnchor) && !(TYP[id] === "ferry" && id !== hereAnchor)).sort((a, b) => prio(a) - prio(b) || M[a][1] - M[b][1]);
      const taken = [], hit = (r) => taken.some((t) => r[0] < t[2] && t[0] < r[2] && r[1] < t[3] && t[1] < r[3]);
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
        if (p.id === hereAnchor) b.append(el("i", { class: "pam-flag", style: `background-image:url(${flagURL()})` }));
        let touch = false;
        b.addEventListener("pointerdown", (e) => { touch = e.pointerType !== "mouse"; });
        b.addEventListener("pointerenter", (e) => { if (e.pointerType !== "mouse") return; clearTimeout(hoverT); hoverT = setTimeout(() => { if (ui.sel !== p.id) { ui.sel = p.id; mark(); showInfo(); } }, 30); });   // fast sofort (vorher 260 ms: wirkte träge)
        b.addEventListener("pointerleave", () => clearTimeout(hoverT));
        b.addEventListener("focus", () => { if (ui.sel !== p.id && b.matches(":focus-visible")) { ui.sel = p.id; mark(); showInfo(); } });
        b.addEventListener("click", () => {
          clearTimeout(hoverT);
          if (p.small && vk === "island") { const z = ["campus", "town", "north"].find((k) => inView(k, p.id)); if (z) { ui.view = z; ui.sel = p.id; draw(); showInfo(); return; } }
          if (touch && ui.sel !== p.id) { ui.sel = p.id; mark(); showInfo(); return; }
          if (p.id === hereAnchor) { ui.sel = p.id; mark(); showInfo(); return; }
          go(p.id);
        });
        box.append(b); lab.push([b, p]);
      }
      // Regionen-Schriftzüge
      const rl = [];
      for (const [txt, vws, cand, stil] of REGL) if (vws.split(" ").includes(vk)) { const e = el("div", { class: "pam-rl" + (stil ? " " + stil : "") }, txt.split("|").map((t) => el("div", {}, t))); box.append(e); rl.push([e, cand]); }
      const sc = base._sc; box.append(el("div", { class: "pam-sc", style: `left:${(sc[0] + sc[2] + 4) * S}px;top:${(sc[1] - 4) * S}px` }, VIEWS[vk].scale[1]));
      const mark = () => { for (const [b, p] of lab) b.classList.toggle("sel", p.id === selId()); };
      draw.mark = mark;
      // Entzerrung der Beschriftung (einmal messen, dann setzen)
      const place = () => {
        if (!box.isConnected) return;
        const rects = pins.map((p) => [p.x * S, p.y * S, (p.x + p.w) * S, (p.y + p.h) * S]), used = base._res.map((r) => r.map((v) => v * S));
        const hp = pins.find((p) => p.id === hereAnchor); if (hp) used.push([(hp.x + (hp.w >> 1) - 2) * S, hp.y * S - 30, (hp.x + (hp.w >> 1) + 6) * S, hp.y * S]);
        const free = (r, self) => r[0] >= 2 && r[1] >= 2 && r[2] <= W - 2 && r[3] <= W - 2 && !used.some((t) => r[0] < t[2] && t[0] < r[2] && r[1] < t[3] && t[1] < r[3]) && !rects.some((t, i) => i !== self && r[0] < t[2] && t[0] < r[2] && r[1] < t[3] && t[1] < r[3]);
        const sizes = lab.map(([b]) => { const s = b.firstChild; return [s.offsetWidth, s.offsetHeight]; }), rsz = rl.map(([e]) => [e.offsetWidth, e.offsetHeight]);
        // 1. aktueller Ort, 2. Regionen, 3. übrige Orte
        const order = lab.map((_, i) => i).sort((a, b) => prio(lab[a][1].id) - prio(lab[b][1].id));
        const put = (i, force) => {
          const [b, p] = lab[i], [w, h] = sizes[i], s = b.firstChild, cxp = (p.x + p.w / 2) * S, top = p.y * S, bot = (p.y + p.h) * S, lf = p.x * S, rt = (p.x + p.w) * S, cyp = (p.y + p.h / 2) * S;
          const cands = [[cxp - w / 2, bot + 1], [cxp - w / 2, top - h - 1], [rt + 3, cyp - h / 2], [lf - w - 3, cyp - h / 2], [rt + 1, bot - 2], [lf - w - 1, bot - 2], [rt + 1, top - h + 2], [lf - w - 1, top - h + 2]];
          for (const [x0, y0] of cands) {
            const x = clamp(Math.round(x0), 2, W - w - 2), y = clamp(Math.round(y0), 2, W - h - 2), r = [x, y + 2, x + w, y + h - 2];
            if (free(r, i)) { used.push(r); s.style.left = x - lf + "px"; s.style.top = y - top + "px"; b.classList.add("lab"); return true; }
          }
          const x = clamp(Math.round(cands[0][0]), 2, W - w - 2), y = clamp(Math.round(cands[0][1]), 2, W - h - 2);
          s.style.left = x - lf + "px"; s.style.top = y - top + "px";
          if (force) { used.push([x, y + 2, x + w, y + h - 2]); b.classList.add("lab"); }
          return false;
        };
        const iHere = order.find((i) => lab[i][1].id === hereAnchor); if (iHere != null) put(iHere, true);
        rl.forEach(([e, cand], k) => {
          const [w, h] = rsz[k]; let ok = false;
          for (const [ux, uy] of cand) {
            const x = clamp(Math.round(((ux - vx) / vs) * W - w / 2), 3, W - w - 3), y = clamp(Math.round(((uy - vy) / vs) * W - h / 2), 3, W - h - 3), r = [x, y, x + w, y + h];
            if (free(r, -1)) { used.push(r); e.style.left = x + "px"; e.style.top = y + "px"; ok = true; break; }
          }
          e.style.visibility = ok ? "" : "hidden";
        });
        for (const i of order) if (i !== iHere) put(i, false);
      };
      if (box.isConnected) place(); else requestAnimationFrame(() => (document.fonts?.ready || Promise.resolve()).then(place, place));
    };
    const drawLater = () => draw();
    for (const vk of Object.keys(VIEWS)) bar.append(el("button", { "data-v": vk, onclick: () => { ui.view = vk; draw(); } }, VIEWS[vk].name));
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
      legRow(mini((x) => { x.fillStyle = HEX.trail; for (let i = 0; i < 13; i += 5) x.fillRect(i, 5, 3, 2); }, 13, 11), "Trail"),
    );
    const side = el("div", { class: "pam-side" }, info, legend, el("p", { class: "leise pam-tip" }, "Tap a symbol for details; tap it again to go there."));
    root.append(hint, bar, el("div", { class: "pam-wrap" }, box, side));
    // Klick neben ein Symbol: nächstgelegenes Symbol im Umkreis wählen (Tipp-Hilfe)
    box.addEventListener("click", (e) => {
      if (e.target.closest(".pin")) return;
      const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, bd = 22 * 22;
      for (const b of box.querySelectorAll(".pin")) { const dx = b.offsetLeft + b.offsetWidth / 2 - x, dy = b.offsetTop + b.offsetHeight / 2 - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = b; } }
      if (best) { ui.sel = best.dataset.id; draw.mark && draw.mark(); showInfo(); }
    });
    draw(); showInfo();
    return [root];
  };
  return { panel, render, sprite, SPR, TYP, DICT, sdf, VIEWS, EDGES, typeOf, _ui: () => ui };
})();

window.PaMap = PaMap; window.PaMapPlaces = PaMapPlaces; window.PaMapCoords = PaMapCoords;
