<script>/* 95-places.js */
// ORTE DER INSELERWEITERUNG (Runde 7, Spielgestalter 6.12.2026): Die Orte der neuen Stadtviertel und Außenkarten standen bisher
// nur als „places“ in public/academy/assets/map/world.json (w_…) und als neutrale Marken auf der Inselkarte. Hier werden sie zu
// echten Orten der Geschichte (STORY.world.locations): Name, gemaltes Bild (das Bild ihres Kartengebiets, data/bg-areas.json),
// Musik. Damit
//   · folgt S.location dem Spieler beim Vorbeigehen (_tail.html followPlace/areaPlace; Orte mit Tür beim Herauskommen),
//   · funktioniert T.PUT(id, "w_market", …) bzw. STORY.talkAt mit lid: "w_…" (andere Agenten benutzen GENAU diese Ids – nicht ändern),
//   · kennt die Inselkarte sie als anwählbare Orte (PaMapPlaces mit Symbol-Typ, Lage aus PaMapGeo.marks, map-panel.js).
// Dazu die Regionen der Insel (STORY.places.REGIONS): Seiten des Inselpasses (96-travel.js) und Gruppen für Wilfs Karren. Jede
// Außenkarte gehört zu genau einer Region (Zuordnung wie die Öffnungsstufen ZONE_CAMPUS/ZONE_STEPS in _tail.html).
// Keine Flags, keine Gegenstände. Muss vor allen 96-*.js laden (Name 95-places.js).
(function (world, scene) {
// [Id, Kartengebiet, Name, Bild, Musik, Zone der Inselkarte, Symbol der Inselkarte, Beschreibung (world.json)]
const P = [
  ["w_market", "market", "The Market Square", "main_street", "market", "town", "stall", "Cobbles, striped awnings, a bandstand and a stone needle with an anchor on it, all within shouting distance of each other."],
  ["w_townhall", "market", "Town Hall", "main_street", "office", "town", "hall", "Three stories of cream stone over an arcade, with a bell turret that rings the hours a little late."],
  ["w_well_court", "old_lanes", "Well Court", "main_street", "town", "town", "fountain", "The oldest corner of the town: a well under a fig tree, and lanes so narrow the washing lines reach across."],
  ["w_graveyard", "church_hill", "The Churchyard", "main_street", "emotional", "town", "shrine", "Leaning stones in long grass behind a dry-stone wall; the oldest names are worn to dents."],
  ["w_church", "church_hill", "St. Brannoc's Church", "main_street", "town", "town", "school", "The white church at the top of Main Street, its bell tower the first thing a boat sees of the town."],
  ["w_terrace_view", "terraces", "The Belvedere", "main_street", "town", "town", "sign", "A railed corner at the end of the top terrace where the whole bay lies under you, lighthouse and all."],
  ["w_slip", "shipyard", "The Slip", "harbor", "workshop", "town", "boat", "A boat stands half planked on the slip, ribs open to the weather, and has stood there longer than anyone will admit."],
  ["w_customs", "shipyard", "The Customs House", "harbor", "office", "town", "office", "White stone, a slate roof and a brass plate; every crate for the island is meant to pass this door."],
  ["w_net_green", "fishers_row", "The Net Green", "harbor", "town", "town", "fish", "A strip of grass between the huts and the sand where the nets are spread to dry and mended by whoever sits down."],
  ["w_smokehouse", "fishers_row", "The Smokehouse", "harbor", "town", "town", "factory", "A tarred shed at the end of the row; the whole quarter smells of it on a still day."],
  ["w_toll_bridge", "toll_bridge", "The Toll Bridge", "main_street", "town", "town", "bridge", "A stone bridge over the mill stream at the edge of town, with a toll hut that has not taken a coin in years."],
  ["w_windmill", "fields", "The Windmill", "orchard", "festival", "wild", "house", "A whitewashed tower mill on the rise behind the town, its sails tied off, flour dust still in the cracks of its door."],
  ["w_gate_hill", "harbor_road", "Gate Hill", "campus_south_walk", "plaza", "wild", "sign", "The harbor road tops a low hill here; from the milestone you can see the campus roofs behind you and the town ahead."],
  ["w_bay_chapel", "ferry_bay", "The Sailors' Chapel", "harbor", "beach", "wild", "shrine", "A chapel no bigger than a boat shed where the coast road meets the sand, one candle always lit in its window."],
  ["w_bird_hide", "saltings", "The Bird Hide", "harbor", "beach", "wild", "hut", "A plank hut on stilts at the end of a boardwalk through the reeds, where the mill stream runs out into the bay."],
  ["w_point_wreck", "point_road", "The Wreck on the Point", "headland", "beach", "wild", "boat", "A trawler's hull lies where a winter left it, hard against the causeway to the light."],
  ["w_cove_boatshed", "cove_path", "The Blue Boatshed", "headland", "beach", "wild", "boat", "A blue shed on the grass above the cove, padlocked more often than not, with a rack of boards at its side."],
  ["w_spit_wreck", "spit", "The Wreck on the Spit", "headland", "beach", "wild", "boat", "A fishing boat lies on her side above the tide line, paint gone to gray, ribs showing where the planks have sprung."],
  ["w_bandstand", "south_walk", "The Bandstand", "campus_south_walk", "plaza", "campus", "stall", "A round bandstand under a pointed red roof, where the path to the bungalows leaves the campus lawns."],
  ["w_cliff_lookout", "cliff_walk", "Lookout Terrace", "cliff_path", "beach", "campus", "sign", "A railed terrace above the western cliffs with a coin telescope that has eaten more coins than it has shown ships."],
  ["w_headland_light", "headland", "The Old Beacon Stone", "headland", "beach", "campus", "shrine", "A stone lantern on the highest rock of the headland; people leave shells on its ledge."],
  ["w_breakwater_end", "breakwater", "The Breakwater", "commons_shore", "beach", "campus", "pier", "A mole of black rock built out to shelter the ferry dock, with bollards nobody ties up to and a red buoy turning beyond its end."],
  ["w_shepherd_shelter", "high_meadow", "Shepherd's Shelter", "observatory_path", "beach_day", "wild", "hut", "Three walls of rough boards and a thatch roof on the open meadow, with straw inside and a trough at the door."],
  ["w_pine_chapel", "pine_stair", "The Wayside Chapel", "observatory_path", "spectral", "wild", "shrine", "A whitewashed chapel the size of a garden shed, halfway up the hill, its bell rope worn smooth."],
  ["w_ranger_lodge", "foothills", "The Ranger's Lodge", "jungle_trail", "jungle", "wild", "hut", "A lodge of dark boards where the lawns end and the jungle begins, maps of the trails pinned under its eaves."],
  ["w_stone_bridge", "river_run", "The Old Stone Bridge", "jungle_trail", "jungle", "wild", "bridge", "One low arch of fitted stone over the stream that comes down from the falls, older than the Academy and wide enough for a cart."],
  ["w_beekeeper", "honey_hollow", "The Beekeeper's House", "orchard", "festival", "wild", "house", "A thatched farmhouse in a hollow full of flowers, with rows of straw hives on the slope behind it."],
  ["w_planter_house", "plantation", "The Planter's House", "orchard", "jungle", "wild", "haunt", "A two-story house with a deep arcade, shutters hanging, the banana rows it once ruled gone wild around it."],
  ["w_stacks_view", "gull_stacks", "Stacks Lookout", "cliff_path", "beach", "wild", "rock", "Three rock stacks stand off the cliff, white with birds. The path keeps a respectful distance from the edge."],
  ["w_pines_lodge", "pine_cliffs", "The Pine Lodge", "observatory_path", "spectral", "wild", "hut", "A low lodge of dark boards among the pines, a stack of split wood against its wall."],
  ["w_signal_tower", "signal_ridge", "The Old Signal Tower", "observatory_path", "spectral", "wild", "clock", "A round tower of weathered stone on the spine of the ridge, half its battlements gone and its door barred from inside."],
  ["w_survey_camp", "far_gorge", "The Survey Camp", "rope_bridge", "jungle", "wild", "tent", "Two tents and a cold fire on a shelf above the gorge, left as if their owners had only gone to look at something."],
  ["w_refuge", "ash_fields", "The Hikers' Refuge", "volcano_rim", "volcano", "wild", "hut", "A plank hut on the bare slope, its door never locked, a stack of blankets and a logbook inside."],
  ["w_works_gatehouse", "works_road", "The Gatehouse", "jungle_trail", "workshop", "wild", "gate", "A shed at a rusted chain across the old company road; the jungle has the road now, cobble by cobble."],
  ["w_flow_edge", "black_flow", "The Edge of the Flow", "volcano_rim", "volcano", "wild", "peak", "A river of black rock, stopped mid-pour. In two places it has not quite finished cooling."],
  ["w_quarry_pit", "quarry", "The Quarry Pit", "volcano_rim", "volcano", "wild", "cave", "The pit the town was cut from, flooded green at the bottom, with a hand crane rusted at its lip."],
  ["w_sulfur_pools", "fumaroles", "The Sulfur Pools", "volcano_rim", "spa", "wild", "pool", "Three hot pools the color of weak tea in a hollow of yellow-crusted rock; the steam smells of struck matches."],
  ["w_stair_rest", "storm_stair", "The Halfway Ledge", "cliff_path", "beach", "wild", "sign", "A ledge on the long stair between the jungle and the north shore, where the wind first tastes of salt."],
];

// ── Orte der Geschichte ──
const locs = {};
for (const [id, , name, bg, music] of P) locs[id] = { name, background: bg, music };
world({ locations: locs });

// ── Regionen (Seiten des Inselpasses). Kartengebiete ohne „__N“; Räume zählen zu ihrem Haus. ──
const REGIONS = [
  { id: "academy", name: "Pixel Academy", short: "Academy", maps: ["campus_west", "campus_core", "campus_east", "campus_sw", "commons", "gate", "spectral", "south_walk", "cliff_walk", "headland", "breakwater"] },
  { id: "town", name: "Port Mulligan", short: "Town", maps: ["town_north", "harbour", "market", "old_lanes", "church_hill", "terraces", "shipyard", "fishers_row", "toll_bridge"] },
  { id: "coast", name: "Harbor Road and the Point", short: "Coast", maps: ["harbor_road", "ferry_bay", "saltings", "fields", "lighthouse", "tide", "point_road", "cove_path", "spit"] },
  { id: "heights", name: "Umbra Heights and the Jungle", short: "Heights", maps: ["umbra", "jungle", "pine_stair", "foothills", "high_meadow"] },
  { id: "falls", name: "The Falls and the Orchard", short: "Falls", maps: ["falls", "orchard", "river_run", "honey_hollow", "plantation"] },
  { id: "ridge", name: "Radio Ridge and the Ruins", short: "Ridge", maps: ["radio", "sea_cave", "ruins", "signal_ridge", "far_gorge", "pine_cliffs", "gull_stacks"] },
  { id: "caldera", name: "The Caldera and the Print Works", short: "Caldera", maps: ["caldera", "print_works", "ash_fields", "black_flow", "works_road", "quarry"] },
  { id: "north", name: "The Glass Crater and the North Shore", short: "North", maps: ["crater", "north_shore", "storm_stair", "fumaroles"] },
];
const BY_MAP = {}; for (const r of REGIONS) for (const m of r.maps) BY_MAP[m] = r.id;
const base = (m) => String(m || "").replace(/__\d+$/, "");
STORY.places = {
  NEW: P.map(p => p[0]), REGIONS,
  regionOfMap: (m) => BY_MAP[base(m)] || null,
  region: (rid) => REGIONS.find(r => r.id === rid) || null,
  mapOf: (id) => { const p = P.find(x => x[0] === id); return p ? p[1] : null; },
};

// ── Inselkarte (map-panel.js): Namen, Zonen, Symbole und Lage (die Marke aus PaMapGeo wird zum Ort) ──
if (typeof window !== "undefined" && typeof PaMapPlaces !== "undefined" && PaMapPlaces) {
  const marks = {}; try { for (const m of (PaMapGeo && PaMapGeo.marks) || []) if (m[0] === "p") marks[m[1]] = [m[3], m[4]]; } catch (e) {}
  for (const [id, , name, , , zone, type, sight] of P) {
    if (!PaMapPlaces[id]) PaMapPlaces[id] = { name, zone, type, sight };
    if (typeof PaMapCoords !== "undefined" && PaMapCoords && !PaMapCoords[id] && marks[id]) PaMapCoords[id] = marks[id];
  }
}
})(defineWorld, defineScene);
</script>
