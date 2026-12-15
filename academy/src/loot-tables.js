// Drop-Tables des Tages-Loots (loot-spawn.js): WAS auf welcher Karte liegen kann und WIE VIEL. Reine Daten, kein Code.
// Geladen im Browser (window.PPLootTables) und in Node (module.exports, test/academy-loot.test.js).
//
// ── Stellschrauben (TUNING) ──────────────────────────────────────────────────────────────────────────────────────────
//   firstDay   ab diesem Spieltag liegt Loot
//   skip       Karten ohne Loot (RegExp auf die Karten-Id): die Fähre
//   minGap     Mindestabstand zweier Fundstücke einer Karte in Zellen
//   density    je Kartentyp: Plätze = clamp(round(Kandidatenzellen / per), min, max); JEDER Platz liegt an einem Tag nur mit
//              Wahrscheinlichkeit `chance` wirklich da (darum respawnt nie alles, und nie dasselbe am selben Ort).
//                campusIndoor  Innenräume des Campus (am dichtesten)      campusOutdoor  Campus-Gelände
//                indoor        andere Innenräume (Läden, Hütten, Höhlen)   outdoor        alle anderen Außenkarten
//                house         Wohnhäuser, die schon house-finds.js haben  bungalow       die Bungalows der Commons
//   coins      [von, bis] SC eines Münzfunds;  purse  [von, bis] SC des seltenen Beutels
//   rarity     Seltenheit einer gefundenen Karte in Prozent (Fundart „rare“ ist immer rare)
// Fundarten (kinds, Gewichte): card, coins, gift, snack, purse, rare. Eine Tabelle überschreibt nur, was sie nennt.
//
// Tagesertrag bei „alles einsammeln“ (Simulation über 200 Tage gegen world.json; Grenzen in test/academy-loot.test.js):
//   ganze Insel (338 Karten, an einem Tag nicht zu schaffen): rund 107 Fundstücke, davon rund 82 SC in Münzen, 43 Karten
//   (darunter 6 Uncommon, 2–3 Rare), 25 Geschenke, 2–3 Snacks;
//   ganzer Campus (6 Außenkarten und ihre Räume): rund 31 Fundstücke, davon rund 24 SC, 13 Karten (Wert im Ankauf rund 12 SC,
//   knapp 1 Rare am Tag), 8 Geschenke. Zum Vergleich: eine Job-Schicht bringt 10–25 SC, ein Booster kostet 45 SC, ein kleines
//   Geschenk 6–12 SC.
//   Weniger Loot: density.*.chance senken; weniger Geld: coins/purse oder kinds.coins; weniger Geschenke: kinds.gift.
//
// ── Welche Tabelle gilt für eine Zelle? (die erste, die passt) ────────────────────────────────────────────────────────
//   1. AREAS mit rect   { map, rect: [x0, y0, x1, y1] }      fester Rechteckbereich einer Karte (Zellen, einschließlich)
//   2. AREAS mit place  { place: <Orts-Id>, radius }         Umkreis eines benannten Ortes (world.json › places; wandert mit der Karte)
//   3. ROOMS            { room: RegExp auf den Raumnamen, around: Zellen }   im Raum — und draußen im Umkreis `around` um seine Tür
//   4. MAPS             { <Karten-Id>: Tabelle }
//   5. REGIONS          { maps: [Außenkarten], … }           gilt auch für die Räume hinter den Türen dieser Karten
//   6. DEFAULT
// Karten (cards: [{ ar | name | type, w }], gewichtete Auswahl): ar = Archetypen aus cards.json, name = RegExp auf den Kartennamen,
//   type = Kartentyp, any = der allgemeine Vorrat. Jeder Archetyp, der hier irgendwo genannt ist, ist ORTSGEBUNDEN: er fällt nur
//   dort, wo er genannt ist (Paraseed nur im und um das Gewächshaus), nie aus `any`. So bleibt Erkunden interessant.
// Geschenke (gifts: Schlüssel aus sprites-gifts-*.js, GIFTS.<Thema> als Baustein): nur alltägliche Dinge; Einzelstücke, Briefe,
//   Preise und alles, was einer Geschichte gehört, steht hier bewusst nicht.
(function (root) {
  'use strict';

  const TUNING = {
    firstDay: 1,
    skip: '^ferry',
    minGap: 5,
    density: {
      campusIndoor: { per: 14, min: 2, max: 5, chance: 0.3 },
      campusOutdoor: { per: 130, min: 3, max: 5, chance: 0.35 },
      indoor: { per: 30, min: 1, max: 2, chance: 0.4 },
      outdoor: { per: 500, min: 1, max: 3, chance: 0.4 },
      house: { per: 9999, min: 1, max: 1, chance: 0.1 },
      bungalow: { per: 9999, min: 1, max: 1, chance: 0.3 },
    },
    coins: [1, 3],
    purse: [5, 8],
    rarity: { common: 82, uncommon: 15, rare: 3 },
  };

  // Geschenke nach Thema (Bausteine für die Tabellen unten)
  const GIFTS = {
    sweets: ['g1_toffee', 'g1_ginger_biscuits', 'g2_boiled_sweets', 'g2_shortbread', 'g1_mountain_chocolate', 'g1_liquorice', 'g1_dates_almonds', 'g1_dried_mango', 'g3_cherry_jam'],
    tea: ['g1_mint_tea', 'g1_masala_chai', 'g3_black_tea', 'g3_ginger_tea', 'g2_green_tea', 'g1_earl_grey', 'g3_breakfast_tea', 'g1_barley_tea', 'g3_rooibos_tin', 'g1_cardamom_coffee', 'g2_espresso_beans', 'g3_pot_coffee'],
    kitchen: ['g1_rye_loaf', 'g1_pickled_peppers', 'g3_coconut_buns', 'g3_chilies', 'g2_suya_spice', 'g2_hot_sauce', 'g3_good_bread', 'g2_tin_mug'],
    paper: ['g1_index_cards', 'g1_graph_paper', 'g1_four_color_pen', 'g3_red_pens', 'g1_pencil_leads', 'g3_lilac_index_cards', 'g3_flower_bookmark', 'g2_pencil_notebook', 'g3_blue_wax_pencil', 'g3_carbon_paper', 'g3_stamped_postcard'],
    books: ['g1_pocket_dictionary', 'g3_poetry_book', 'g3_detective_paperback', 'g3_paperback_western', 'g1_sea_paperback', 'g3_flower_bookmark', 'g1_blue_black_ink', 'g3_fountain_pen'],
    tools: ['g1_spanner', 'g2_multitool', 'g2_solder_reel', 'g1_batteries', 'g3_hinge_screw', 'g3_padlock', 'g3_coiled_cable', 'g1_flashlight', 'g1_work_gloves', 'g3_lamp_oil'],
    cards: ['g1_penny_sleeves', 'g2_inner_sleeves', 'g3_sleeve_dividers', 'g2_playing_cards', 'g2_bone_dice', 'g1_rules_booklet', 'g1_travel_chess'],
    arcade: ['g3_arcade_tokens', 'g2_cabinet_token', 'g1_sour_gum', 'g1_batteries'],
    sport: ['g2_athletic_tape', 'g3_hand_wraps', 'g2_wrist_wrap', 'g3_stopwatch', 'g1_dry_socks', 'g2_sneaker_cleaner', 'g1_swim_goggles', 'g1_sunscreen'],
    care: ['g2_liniment', 'g2_burn_cream', 'g3_throat_lozenges', 'g3_fabric_plasters', 'g2_ginger_tablets', 'g2_lavender_cream', 'g2_coconut_oil'],
    style: ['g2_red_lipstick', 'g2_hair_dye', 'g1_stage_makeup', 'g2_ribbon_spool', 'g1_sewing_kit', 'g1_cotton_gloves', 'g1_shoe_polish', 'g3_fabric_paint'],
    art: ['g1_design_paper', 'g2_sable_brushes', 'g2_ultramarine', 'g3_cobalt_tube', 'g2_model_paint', 'g1_bw_film', 'g1_lens_cloth'],
    sound: ['g3_blank_tape', 'g1_sheet_music', 'g1_cello_rosin', 'g2_bolero_record', 'g3_coiled_cable'],
    sea: ['g2_scallop_shell', 'g3_sardine_tin', 'g2_tinned_fish', 'g1_tarred_rope', 'g1_sea_paperback', 'g3_seabird_guide', 'g1_surf_wax', 'g1_sunscreen'],
    garden: ['g1_carrots', 'g1_honey', 'g2_plantains', 'g1_mango', 'g3_wildflower_seeds', 'g2_orchid_cutting'],
    trail: ['g1_thermos', 'g2_tin_mug', 'g1_flashlight', 'g2_battery_lantern', 'g3_marshmallow_fork', 'g1_dry_socks', 'g3_seabird_guide'],
    dark: ['g2_black_candles', 'g3_lamp_oil', 'g3_glow_tape', 'g3_star_stickers', 'g2_battery_lantern'],
    stone: ['g2_volcano_pin', 'g1_work_gloves', 'g1_flashlight', 'g2_tin_mug'],
  };
  const mix = (...keys) => [].concat(...keys.map(k => GIFTS[k]));

  const DEFAULT = {
    kinds: { card: 40, coins: 32, gift: 23, snack: 2, purse: 2, rare: 1 },
    cards: [{ any: true, w: 1 }],
    gifts: mix('sweets', 'paper', 'tea'),
    snacks: ['ginger_biscuits', 'coconut_rolls', 'currant_bun', 'stroopwafel'],
  };

  // Regionen: Außenkarten und die Räume hinter ihren Türen
  const REGIONS = [
    { id: 'campus', maps: ['campus_core', 'campus_west', 'campus_east', 'campus_sw', 'commons', 'gate'],
      cards: [{ any: true, w: 5 }, { ar: ['Trials', 'Loyals'], w: 1 }], gifts: mix('paper', 'cards', 'sweets', 'tea') },
    { id: 'town', maps: ['town_north', 'old_lanes', 'church_hill', 'terraces', 'market'],
      cards: [{ any: true, w: 5 }, { ar: ['Tuscan', 'Bonded Companions'], w: 1 }], gifts: mix('sweets', 'tea', 'kitchen', 'style') },
    { id: 'harbor', maps: ['harbour', 'shipyard', 'fishers_row', 'lighthouse', 'point_road', 'breakwater', 'ferry_bay'],
      cards: [{ any: true, w: 3 }, { ar: ['Race Boats', 'Deepsea', 'Aquatic'], w: 2 }, { name: '\\b(Pirate|Ship|Sailor|Anchor|Captain|Harbor)', w: 1 }], gifts: mix('sea', 'tools') },
    { id: 'coast', maps: ['north_shore', 'tide', 'south_walk', 'cliff_walk', 'headland', 'cove_path', 'spit', 'saltings', 'gull_stacks', 'sea_cave'],
      kinds: { card: 36, coins: 30, gift: 29, snack: 2, purse: 2, rare: 1 },
      cards: [{ any: true, w: 3 }, { ar: ['Deepsea', 'Aquatic', 'Slippery'], w: 2 }, { name: '\\b(Sea|Wave|Tide|Coral|Shark|Fish|Shell)', w: 1 }], gifts: mix('sea') },
    { id: 'farmland', maps: ['harbor_road', 'toll_bridge', 'fields', 'high_meadow', 'orchard', 'honey_hollow', 'plantation'],
      cards: [{ any: true, w: 3 }, { ar: ['Tamed', 'Guardian Beasts', 'Bomblebees'], w: 2 }], gifts: mix('garden', 'kitchen') },
    { id: 'wilds', maps: ['jungle', 'falls', 'river_run', 'pine_cliffs', 'pine_stair', 'foothills', 'signal_ridge', 'far_gorge', 'radio'],
      cards: [{ any: true, w: 3 }, { ar: ['Monkees', 'Gigantisaurs', 'Spiders', 'Greatmaw', 'Arrows', 'Elven'], w: 2 }], gifts: mix('trail', 'garden') },
    { id: 'volcano', maps: ['crater', 'caldera', 'ash_fields', 'fumaroles', 'storm_stair', 'black_flow', 'quarry'],
      cards: [{ any: true, w: 3 }, { ar: ['Drago', 'Crystals', 'Cardinal Beasts'], w: 2 }, { name: '\\b(Fire|Flame|Lava|Magma|Ember|Burn|Volcan)', w: 1 }], gifts: mix('stone', 'trail') },
    { id: 'works', maps: ['works_road', 'print_works'],
      cards: [{ any: true, w: 3 }, { ar: ['Pollution', 'Steam Dwarfs', 'Debt-O-Tron'], w: 2 }], gifts: mix('tools', 'paper') },
    { id: 'eerie', maps: ['ruins', 'umbra', 'spectral'],
      kinds: { card: 46, coins: 28, gift: 20, snack: 0, purse: 3, rare: 3 },
      cards: [{ any: true, w: 3 }, { ar: ['Skeletons', 'Soul Shards', 'Hell Circles', 'Lunatic'], w: 2 }], gifts: mix('dark') },
  ];

  // Einzelne Karten (schlägt die Region)
  const MAPS = {
    honey_hollow: { cards: [{ any: true, w: 2 }, { ar: ['Bomblebees'], w: 3 }], gifts: ['g1_honey', 'g3_wildflower_seeds', 'g3_cherry_jam'] },
    pine_cliffs: { cards: [{ any: true, w: 2 }, { ar: ['Arrows', 'Elven'], w: 3 }], gifts: mix('trail') },
    jungle: { cards: [{ any: true, w: 2 }, { ar: ['Monkees', 'Gigantisaurs', 'Spiders'], w: 3 }], gifts: ['g2_orchid_cutting', 'g1_mango', 'g2_plantains'] },
    crater: { cards: [{ any: true, w: 2 }, { ar: ['Crystals'], w: 3 }], gifts: mix('stone') },
    sea_cave: { cards: [{ any: true, w: 2 }, { ar: ['Slimes', 'Deepsea'], w: 3 }], gifts: ['g2_scallop_shell', 'g3_glow_tape'] },
  };

  // Räume nach Namen (world.json › maps[…].name); around: draußen im Umkreis so vieler Zellen um die Tür gilt dieselbe Tabelle
  const ROOMS = [
    { room: '^The Greenhouse', around: 9, kinds: { card: 46, coins: 22, gift: 27, snack: 2, purse: 2, rare: 1 },
      cards: [{ ar: ['Paraseed'], w: 5 }, { ar: ['Bomblebees', 'Sparkfly'], w: 2 }, { name: '\\b(Seed|Bloom|Flower|Vine|Thorn|Root|Garden)', w: 1 }, { any: true, w: 2 }], gifts: ['g3_wildflower_seeds', 'g2_orchid_cutting', 'g1_carrots', 'g1_honey'] },
    { room: '^The Library|Lecture Hall|^Seminar Room|^The Faculty Wing|^Schoolhouse', around: 0,
      cards: [{ any: true, w: 3 }, { ar: ['Chess', 'War Counselors'], w: 2 }, { type: 'Spell', w: 1 }], gifts: mix('books', 'paper') },
    { room: "^The Chancellor's Office|^Student Council Chamber|^Town Hall|^Post Office|^Harbormaster's Office|^The Customs House", around: 0,
      cards: [{ any: true, w: 3 }, { ar: ['War Counselors', 'Smugglers'], w: 2 }], gifts: mix('paper', 'books') },
    { room: '^The Clock Tower', around: 6, cards: [{ ar: ['Doom Clock'], w: 4 }, { any: true, w: 2 }], gifts: ['g3_stopwatch', 'g3_hinge_screw', 'g3_lamp_oil'] },
    { room: "^Chuck's Workshop|^The Design Lab|^Smithy|^Shipwright's Shop", around: 4,
      cards: [{ any: true, w: 2 }, { ar: ['Future Tech', 'Cybug', 'Harpyformers', 'Steam Dwarfs'], w: 3 }, { type: 'Artifact', w: 1 }], gifts: mix('tools', 'art') },
    { room: '^Broadcast Studio|^The Radio Tower', around: 0, cards: [{ any: true, w: 2 }, { ar: ['Future Tech', 'Sparkfly'], w: 2 }], gifts: mix('sound') },
    { room: '^The Little Theater', around: 5, cards: [{ ar: ['Fun-Fun Circus', 'Puppets'], w: 3 }, { any: true, w: 3 }], gifts: mix('style', 'sound') },
    { room: '^The Student Lounge|^Rare Hall', around: 0, cards: [{ any: true, w: 3 }, { ar: ['Chess', 'Cute', 'Cool'], w: 2 }], gifts: mix('cards', 'sweets') },
    { room: "^The Mess|Kitchen$|^Café Cantrip|^Bakery|^Grocer|^Tavern|^The Mulligan|^The Drowned Anchor Inn|^Guesthouse",
      around: 0, kinds: { card: 30, coins: 30, gift: 28, snack: 9, purse: 2, rare: 1 },
      cards: [{ any: true, w: 3 }, { ar: ['Spices', 'Waflav'], w: 3 }], gifts: mix('kitchen', 'tea', 'sweets') },
    { room: '^Maison Topdeck|^Sal\'s Barbershop', around: 0, cards: [{ any: true, w: 3 }, { ar: ['Cute', 'Cool'], w: 3 }], gifts: mix('style') },
    { room: '^The Sleeve & Binder|^The Campus Store|^Second Draw Pawn & Loan|^The Job Board', around: 0,
      cards: [{ any: true, w: 1 }], gifts: mix('cards', 'paper') },
    { room: '^Coin-Op Cove', around: 4, cards: [{ ar: ['PACMAN'], w: 4 }, { any: true, w: 2 }], gifts: mix('arcade') },
    { room: '^The Infirmary|^The Campus Spa', around: 0, cards: [{ type: 'Potion', w: 3 }, { any: true, w: 2 }], gifts: mix('care') },
    { room: '^The Pool|^The Boathouse|Boatshed$|^The Fish Market|^Ship Chandler|Smokehouse$', around: 4,
      cards: [{ any: true, w: 2 }, { ar: ['Aquatic', 'Deepsea', 'Race Boats', 'Slippery'], w: 3 }], gifts: mix('sea', 'sport') },
    { room: '^The Gymnasium|^The Great Arena|^Trial Dome|^The Trial Domes', around: 5,
      cards: [{ any: true, w: 2 }, { ar: ['Mischief Militia', 'Rebelliokai', 'Chaorcs', 'Loyals', 'Trials'], w: 3 }, { type: 'Attack', w: 1 }], gifts: mix('sport', 'cards') },
    { room: "Church$|Chapel$", around: 4, cards: [{ ar: ['Priests', 'Soul Shards'], w: 3 }, { any: true, w: 3 }], gifts: ['g2_black_candles', 'g3_lamp_oil', 'g3_poetry_book'] },
    { room: '^The Old Observatory|^Spectral Tower|^Mulligan Point Light', around: 4,
      cards: [{ ar: ['Lunatic', 'Sparkfly', 'Motharch'], w: 3 }, { any: true, w: 3 }], gifts: ['g3_star_stickers', 'g3_glow_tape', 'g1_lens_cloth', 'g2_battery_lantern'] },
    { room: '^Umbra House|^The Ruin Gate', around: 5, kinds: { card: 46, coins: 26, gift: 20, snack: 0, purse: 4, rare: 4 },
      cards: [{ ar: ['Skeletons', 'Hell Circles', 'Cycling Demons', 'Soul Shards'], w: 4 }, { any: true, w: 2 }], gifts: mix('dark') },
    { room: '^The Lava Tubes|^Cave', around: 0, cards: [{ ar: ['Slimes', 'Crystals', 'Drago'], w: 3 }, { any: true, w: 2 }], gifts: mix('stone') },
    { room: '^The Old Print Works|^Warehouse|^Store Room|^The Gatehouse', around: 0,
      cards: [{ ar: ['Pollution', 'Debt-O-Tron', 'Smugglers'], w: 3 }, { any: true, w: 3 }], gifts: mix('tools', 'paper') },
    { room: "^The Beekeeper's House", around: 5, cards: [{ ar: ['Bomblebees'], w: 4 }, { any: true, w: 2 }], gifts: ['g1_honey', 'g3_cherry_jam', 'g3_wildflower_seeds'] },
    { room: "^The Old Orchard|^The Planter's House|^Farmhouse|^Barn|^The Windmill|^Shed", around: 0,
      cards: [{ any: true, w: 3 }, { ar: ['Tamed', 'Guardian Beasts', 'Spices'], w: 2 }], gifts: mix('garden', 'kitchen') },
    { room: "Lodge$|Refuge$|^The Bird Hide|^Hut", around: 0, cards: [{ any: true, w: 3 }, { ar: ['Arrows', 'Tamed', 'Bonded Companions'], w: 2 }], gifts: mix('trail') },
    { room: '^Bungalow|^A Bungalow|^A House|^The Steward', around: 0, cards: [{ any: true, w: 4 }, { ar: ['Dream Landers'], w: 1 }], gifts: mix('sweets', 'tea', 'paper') },
  ];

  // Bereiche einer Karte: Umkreis eines benannten Ortes oder ein festes Rechteck (schlägt alles andere)
  const AREAS = [
    { place: 'bonfire_pit', radius: 6, kinds: { card: 30, coins: 30, gift: 34, snack: 3, purse: 2, rare: 1 }, gifts: ['g3_marshmallow_fork', 'g1_thermos', 'g2_tin_mug', 'g1_toffee'] },
    { place: 'duel_terraces', radius: 7, cards: [{ any: true, w: 2 }, { ar: ['Trials', 'Loyals', 'Mischief Militia'], w: 3 }], gifts: mix('cards') },
    { place: 'quad', radius: 6, kinds: { card: 34, coins: 44, gift: 18, snack: 1, purse: 2, rare: 1 } },   // Münzen am Brunnen
  ];

  const T = { TUNING, GIFTS, DEFAULT, REGIONS, MAPS, ROOMS, AREAS };
  if (typeof module === 'object' && module.exports) module.exports = T;
  if (root) root.PPLootTables = T;
})(typeof window !== 'undefined' ? window : null);
