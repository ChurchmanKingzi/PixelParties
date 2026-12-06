# -*- coding: utf-8 -*-
"""The wider island: where every map lies, how the maps join, and the maps between the old places.

The 22 first maps (areas.AREAS) are built exactly as before - same seed, same exits, same roads - and only move to
a new cell of a larger grid; their neighbours change, their content does not (saves, scenes and room numbers hang
on it). Between them lie the maps described here: trails, the road to town, the town's other quarters, the coast.

Coordinates in this file are real tiles (maps are 70 x 53). An exit is given as the tile where the road crosses the
edge: x for exits to the north and south, y for exits to the west and east; an exit into one of the first maps
takes that map's own road position.

    GRID     map id -> (column, row) on the island grid (12 x 9)
    LINKS    pairs of neighbouring maps joined by a road, with the crossing tile where neither is a first map
    NEW      the new maps: theme, sea sides, landmarks, ground features, signs with their lettering and `spots`
             (named points for writers: an id, a tile and a few words; nothing happens there by itself)
    ZONES    which step of the island's opening a new map belongs to (the game opens the island in steps)
"""
import areas

GRID = {
    # the first maps in their new cells
    'north_shore': (3, 0), 'crater': (4, 0), 'radio': (2, 2), 'ruins': (3, 2), 'caldera': (4, 2), 'print_works': (6, 2),
    'sea_cave': (0, 4), 'umbra': (2, 4), 'jungle': (3, 4), 'falls': (4, 4), 'orchard': (6, 4),
    'spectral': (0, 6), 'campus_west': (2, 6), 'campus_core': (3, 6), 'campus_east': (4, 6), 'town_north': (8, 6),
    'tide': (0, 7), 'campus_sw': (2, 7), 'gate': (4, 7), 'harbour': (8, 7), 'lighthouse': (11, 7), 'commons': (3, 8),
    # the maps between them
    'storm_stair': (3, 1), 'fumaroles': (4, 1), 'works_road': (5, 2),
    'signal_ridge': (2, 3), 'far_gorge': (3, 3), 'ash_fields': (4, 3), 'black_flow': (5, 3), 'quarry': (6, 3),
    'pine_cliffs': (1, 4), 'plantation': (5, 4),
    'gull_stacks': (0, 5), 'high_meadow': (1, 5), 'pine_stair': (2, 5), 'foothills': (3, 5), 'river_run': (4, 5), 'honey_hollow': (5, 5),
    'fields': (6, 5), 'old_lanes': (7, 5), 'church_hill': (8, 5), 'terraces': (9, 5),
    'cliff_walk': (1, 6), 'harbor_road': (5, 6), 'toll_bridge': (6, 6), 'market': (7, 6),
    'cove_path': (1, 7), 'south_walk': (3, 7), 'ferry_bay': (5, 7), 'saltings': (6, 7), 'shipyard': (7, 7), 'fishers_row': (9, 7), 'point_road': (10, 7),
    'spit': (1, 8), 'headland': (2, 8), 'breakwater': (4, 8),
}
COLS, ROWS = 12, 9

# (map, map[, crossing tile]) - the two must be neighbours on the grid
LINKS = [
    ('north_shore', 'crater'), ('north_shore', 'storm_stair'), ('storm_stair', 'ruins'), ('crater', 'fumaroles'), ('fumaroles', 'caldera'), ('storm_stair', 'fumaroles', 26),
    ('radio', 'ruins'), ('ruins', 'caldera'), ('caldera', 'works_road'), ('works_road', 'print_works'), ('works_road', 'black_flow', 34),
    ('radio', 'signal_ridge'), ('signal_ridge', 'umbra'), ('ruins', 'far_gorge'), ('far_gorge', 'jungle'), ('caldera', 'ash_fields'), ('ash_fields', 'falls'),
    ('print_works', 'quarry'), ('quarry', 'orchard'), ('signal_ridge', 'far_gorge', 22), ('far_gorge', 'ash_fields', 30), ('ash_fields', 'black_flow', 24), ('black_flow', 'quarry', 28),
    ('sea_cave', 'pine_cliffs'), ('pine_cliffs', 'umbra'), ('umbra', 'jungle'), ('jungle', 'falls'), ('falls', 'plantation'), ('plantation', 'orchard'),
    ('sea_cave', 'gull_stacks'), ('gull_stacks', 'spectral'), ('pine_cliffs', 'high_meadow', 30), ('gull_stacks', 'high_meadow', 26), ('high_meadow', 'pine_stair', 24),
    ('high_meadow', 'cliff_walk', 36), ('umbra', 'pine_stair'), ('pine_stair', 'campus_west'), ('jungle', 'foothills'), ('foothills', 'campus_core'),
    ('falls', 'river_run'), ('river_run', 'campus_east'), ('pine_stair', 'foothills', 28), ('foothills', 'river_run', 22), ('river_run', 'honey_hollow', 30),
    ('honey_hollow', 'fields', 26), ('plantation', 'honey_hollow', 30), ('honey_hollow', 'harbor_road', 40), ('orchard', 'fields'), ('fields', 'old_lanes', 28),
    ('fields', 'toll_bridge', 30), ('old_lanes', 'church_hill', 30), ('church_hill', 'terraces', 26), ('old_lanes', 'market', 36), ('church_hill', 'town_north'),
    ('spectral', 'cliff_walk'), ('cliff_walk', 'campus_west'), ('campus_west', 'campus_core'), ('campus_core', 'campus_east'), ('campus_east', 'harbor_road'),
    ('harbor_road', 'toll_bridge', 24), ('toll_bridge', 'market', 24), ('market', 'town_north'), ('spectral', 'tide'), ('campus_west', 'campus_sw'),
    ('campus_core', 'south_walk'), ('campus_east', 'gate'), ('town_north', 'harbour'), ('cliff_walk', 'cove_path', 32), ('harbor_road', 'ferry_bay', 44),
    ('toll_bridge', 'saltings', 24), ('market', 'shipyard', 40), ('tide', 'cove_path'), ('cove_path', 'campus_sw'), ('campus_sw', 'south_walk'), ('south_walk', 'gate'),
    ('gate', 'ferry_bay'), ('ferry_bay', 'saltings', 27), ('saltings', 'shipyard', 27), ('shipyard', 'harbour'), ('harbour', 'fishers_row'), ('fishers_row', 'point_road', 24),
    ('point_road', 'lighthouse'), ('cove_path', 'spit', 36), ('spit', 'headland', 24), ('headland', 'commons'), ('south_walk', 'commons'), ('commons', 'breakwater'),
]

# house types the town's filler may put up (the ones with a door can be entered)
TOWN_FILL = ['th_coral', 'th_tall', 'th_mint', 'house2', 'th_sun', 'th_rose', 'th_lilac', 'house0', 'th_white', 'th_peach', 'house4', 'th_cream']

NEW = [
    # ───────────────────────── campus surroundings ─────────────────────────
    dict(id='south_walk', name='The South Walk', theme='park', zone=0, bg='campus_south_walk', turn=0,
         pl={'w_bandstand': ('The Bandstand', 'A round bandstand under a pointed red roof, where the path to the bungalows leaves the campus lawns.')},
         items=[('gazebo', 24, 21, 'w_bandstand'), ('fountain', 47, 23), ('statue', 38, 13), ('picnic', 15, 35), ('picnic', 21, 38), ('duel_table', 52, 39), ('duel_table', 57, 41),
                ('parasol_teal', 55, 38), ('flagpole', 34, 9), ('flagpole', 42, 9), ('notice', 43, 28), ('bike_rack', 30, 33), ('pump', 11, 15), ('bench', 20, 26), ('bench', 44, 18)],
         extras=[('patch', 'plaza', 24, 22, 5, 3), ('patch', 'plaza', 47, 24, 5, 3), ('trail', 24, 23), ('trail', 17, 37), ('trail', 54, 41), ('trail', 47, 25),
                 ('scatter', 'flowers_white', 47, 35, 8, 10), ('scatter', 'flowers_yellow', 14, 22, 7, 10)],
         signs=[(41, 31, 'NORTH: THE QUAD · WEST: POOL AND SPA · EAST: MAIN GATE AND FERRY · SOUTH: THE COMMONS')],
         spots=[('bandstand_steps', 24, 23, 'steps of the bandstand'), ('fountain_rim', 47, 25, 'rim of the small fountain'), ('picnic_tables', 18, 37, 'two picnic tables on the lawn'),
                ('notice_post', 43, 29, 'notice board by the crossing'), ('flag_lawn', 38, 11, 'lawn between the two flagpoles'), ('duel_corner', 54, 41, 'duel tables under the teal parasol')]),
    dict(id='cliff_walk', name='The Cliff Walk', theme='park', zone=0, bg='cliff_path', ridges=[14], turn=0,
         pl={'w_cliff_lookout': ('Lookout Terrace', 'A railed terrace above the western cliffs with a coin telescope that has eaten more coins than it has shown ships.')},
         items=[('scope', 18, 9, 'w_cliff_lookout'), ('bench', 23, 9), ('shrine', 52, 38), ('statue', 36, 27), ('picnic', 50, 9), ('flagpole', 14, 9), ('cairn', 9, 40)],
         extras=[('patch', 'plaza', 19, 10, 6, 2), ('trail', 19, 10), ('trail', 52, 39), ('trail', 50, 11), ('scatter', 'flowers_purple', 52, 36, 6, 8), ('scatter', 'rock_big', 10, 42, 6, 3)],
         signs=[(34, 21, 'WEST: SPECTRAL POINT · EAST: THE GREAT ARENA · NORTH: HIGH MEADOW · SOUTH: DRIFTWOOD COVE')],
         spots=[('telescope', 18, 10, 'coin telescope on the lookout terrace'), ('terrace_bench', 23, 10, 'bench on the terrace, facing the sea'), ('stone_lantern', 52, 39, 'mossy stone lantern in the flower bed'),
                ('upper_picnic', 50, 10, 'picnic table on the upper level'), ('cairn_corner', 9, 41, 'cairn in the rocky south-west corner')]),
    dict(id='cove_path', name='The Cove Path', theme='shore', zone=1, bg='headland',
         pl={'w_cove_boatshed': ('The Blue Boatshed', 'A blue shed on the grass above the cove, padlocked more often than not, with a rack of boards at its side.')},
         items=[('b_boatshed', 20, 36, 'w_cove_boatshed'), ('board_rack', 26, 37), ('boat_teal', 14, 40), ('fishrack', 44, 38), ('picnic', 48, 14), ('log', 52, 40), ('bonfire', 50, 42),
                ('well', 12, 14), ('woodpile', 28, 33)],
         extras=[('bay', 5, 51, 13, 9, 'sand'), ('bay', 66, 52, 11, 7, 'sand'), ('patch', 'sand', 16, 42, 9, 4), ('patch', 'sand', 52, 43, 9, 4), ('trail', 48, 16), ('trail', 50, 41), ('trail', 14, 42),
                 ('scatter', 'palm0', 30, 42, 20, 6), ('scatter', 'flowers_pink', 44, 20, 8, 8)],
         signs=[(30, 24, 'WEST: DRIFTWOOD COVE · EAST: POOL AND SPA · NORTH: CLIFF WALK · SOUTH: SANDPIPER SPIT')],
         spots=[('boatshed_door', 20, 37, 'locked door of the blue boatshed'), ('drying_rack', 44, 39, 'rack of drying fish'), ('fire_ring', 50, 43, 'fire ring with a driftwood log'),
                ('west_cove', 13, 43, 'small west cove with a pulled-up boat'), ('picnic_rise', 48, 15, 'picnic table on the rise'), ('old_well', 12, 15, 'old well by the path')]),
    dict(id='spit', name='Sandpiper Spit', theme='shore', zone=1, bg='headland', sea=['W', 'S'], beach='sand', sea_depth=10,
         pl={'w_spit_wreck': ('The Wreck on the Spit', 'A fishing boat lies on her side above the tide line, paint gone to gray, ribs showing where the planks have sprung.')},
         items=[('wreck', 20, 30, 'w_spit_wreck'), ('log', 30, 36), ('log', 14, 22), ('gull', 10, 28), ('gull', 26, 38), ('parasol_yellow', 44, 34), ('towel_red', 46, 35), ('deckchair', 42, 35),
                ('boat_red', 52, 38), ('net_rack', 56, 30), ('cairn', 16, 14)],
         extras=[('patch', 'sand', 24, 32, 20, 9), ('patch', 'sand', 48, 36, 14, 5), ('trail', 22, 33), ('trail', 46, 36), ('trail', 16, 16), ('pools', 12, 36, 4, 3),
                 ('scatter', 'palm1', 40, 22, 14, 5), ('scatter', 'rock', 12, 20, 6, 6)],
         signs=[(38, 12, 'SANDPIPER SPIT · NESTING BIRDS · KEEP TO THE PATH'), (60, 22, 'EAST: THE HEADLAND AND THE COMMONS')],
         spots=[('wreck_hull', 22, 32, 'hole in the hull of the wreck'), ('tide_pools', 13, 38, 'tide pools at the tip of the spit'), ('gull_post', 10, 29, 'mooring post with a gull on it'),
                ('sunshade', 44, 35, 'yellow parasol on the sand'), ('net_rack', 56, 31, 'rack of mended nets'), ('north_cairn', 16, 15, 'cairn above the west shore')]),
    dict(id='headland', name='The Headland', theme='shore', zone=0, bg='headland', sea=['N', 'S'], beach='sand', sea_depth=11, ridges=[20],
         pl={'w_headland_light': ('The Old Beacon Stone', 'A stone lantern on the highest rock of the headland; people leave shells on its ledge.')},
         items=[('shrine', 34, 15, 'w_headland_light'), ('scope', 44, 15), ('bench', 39, 16), ('leanto', 16, 30), ('log', 26, 36), ('boat_blue', 50, 37), ('picnic', 54, 28), ('cairn', 24, 15)],
         extras=[('patch', 'rock', 34, 15, 12, 3), ('patch', 'sand', 36, 37, 22, 4), ('trail', 34, 17), ('trail', 44, 17), ('trail', 18, 32), ('trail', 50, 38),
                 ('scatter', 'palm0', 36, 30, 22, 7), ('scatter', 'flowers_yellow', 20, 26, 7, 8), ('scatter', 'rock_big', 30, 14, 14, 4)],
         signs=[(8, 26, 'WEST: SANDPIPER SPIT'), (60, 26, 'EAST: THE COMMONS')],
         spots=[('beacon_stone', 34, 17, 'stone lantern with shells on its ledge'), ('headland_scope', 44, 17, 'coin telescope looking south'), ('shelter', 18, 32, 'thatched shelter out of the wind'),
                ('south_beach', 40, 38, 'narrow south beach'), ('rowboat', 50, 39, 'blue rowboat above the tide line'), ('picnic_table', 54, 29, 'picnic table under the palms')]),
    dict(id='breakwater', name='The Breakwater', theme='coast', zone=0, bg='commons_shore', sea=['N', 'E', 'S'], beach='rock', sea_depth=16, sea_d={'N': 15, 'S': 17, 'E': 24},
         pl={'w_breakwater_end': ('The Breakwater', 'A mole of black rock built out to shelter the ferry dock, with bollards nobody ties up to and a red buoy turning beyond its end.')},
         items=[('bollard', 20, 27), ('bollard', 30, 27), ('bollard', 40, 27, 'w_breakwater_end'), ('gull', 44, 26), ('crane', 14, 24), ('b_boatshed', 10, 30), ('net_rack', 24, 33), ('pot', 28, 33),
                ('pot', 29, 34), ('anchor', 34, 33), ('boat_red', 18, 36), ('bench', 36, 31)],
         extras=[('land', 'rock', 30, 29, 18, 4), ('land', 'sand', 16, 31, 12, 5), ('rect', 'plank', 40, 28, 8, 2), ('trail', 44, 29), ('trail', 20, 35), ('scatter', 'rock', 30, 30, 16, 8)],
         signs=[(8, 26, 'BREAKWATER · NO MOORING · FERRY CHANNEL')],
         spots=[('mole_end', 46, 28, 'planks at the end of the breakwater'), ('last_bollard', 40, 28, 'last bollard, rope-worn'), ('hand_crane', 14, 25, 'old hand crane'),
                ('shed_door', 10, 31, 'door of the boatshed on the breakwater'), ('lobster_pots', 28, 34, 'stack of lobster pots'), ('mole_bench', 36, 32, 'bench facing the ferry dock')]),
    # ───────────────────────── west and north-west ─────────────────────────
    dict(id='gull_stacks', name='The Gull Stacks', theme='coast', zone=4, bg='cliff_path', sea=['W'], beach='rock', sea_depth=12, ridges=[38],
         pl={'w_stacks_view': ('Stacks Lookout', 'Three rock stacks stand off the cliff, white with birds. The path keeps a respectful distance from the edge.')},
         items=[('scope', 20, 24, 'w_stacks_view'), ('bench', 24, 25), ('cave', 46, 16), ('gull', 17, 30), ('gull', 18, 14), ('cairn', 26, 44), ('log', 40, 34)],
         extras=[('islet', 4, 14, 3, 3), ('islet', 5, 28, 3, 2), ('islet', 4, 42, 3, 3), ('patch', 'grass', 34, 30, 14, 8), ('trail', 21, 26), ('trail', 26, 45),
                 ('scatter', 'tallgrass', 34, 30, 12, 20), ('scatter', 'flowers_white', 36, 44, 8, 8)],
         signs=[(32, 22, 'NORTH: THE SINGING CAVE · SOUTH: SPECTRAL POINT · EAST: HIGH MEADOW'), (18, 20, 'DANGER · UNFENCED CLIFF EDGE')],
         spots=[('stacks_scope', 21, 26, 'coin telescope facing the rock stacks'), ('cliff_bench', 24, 26, 'bench near the cliff edge'), ('cliff_cave', 46, 18, 'cave mouth in the rock face'),
                ('gull_post', 17, 31, 'post where a gull always sits'), ('south_cairn', 26, 45, 'cairn below the terrace steps')]),
    dict(id='high_meadow', name="Shepherd's Rest", theme='pasture', zone=2, bg='observatory_path',
         pl={'w_shepherd_shelter': ("Shepherd's Shelter", 'Three walls of rough boards and a thatch roof on the open meadow, with straw inside and a trough at the door.')},
         items=[('leanto', 24, 18, 'w_shepherd_shelter'), ('trough', 30, 20), ('sheep', 36, 26), ('sheep', 42, 22), ('sheep', 46, 30), ('sheep', 20, 34), ('sheep', 52, 18), ('sheep', 14, 26),
                ('cairn', 54, 40), ('shrine', 12, 42), ('pump', 28, 16), ('hay', 20, 17), ('hay', 21, 16), ('bench', 50, 38)],
         extras=[('line', 'lowwall', 34, 12, 56, 12, 6), ('line', 'lowwall', 56, 13, 56, 20), ('line', 'lowwall', 10, 30, 10, 38), ('line', 'lowwall', 11, 38, 24, 38, 5), ('patch', 'meadow', 40, 26, 16, 9),
                 ('trail', 26, 20), ('trail', 54, 41), ('trail', 12, 43), ('scatter', 'flowers_yellow', 42, 28, 14, 16), ('scatter', 'tallgrass', 30, 36, 16, 24), ('scatter', 'flowers_white', 18, 22, 8, 8)],
         signs=[(34, 28, 'NORTH: WHISTLING PINES · EAST: THE PINE STAIR · SOUTH: CLIFF WALK · WEST: GULL STACKS')],
         spots=[('shelter_straw', 26, 20, 'straw bed inside the shelter'), ('trough', 30, 21, 'water trough'), ('knoll_cairn', 54, 41, 'cairn on the knoll with a view east'),
                ('wall_gap', 16, 39, 'gap in the dry-stone wall'), ('meadow_lantern', 12, 43, 'stone lantern in the long grass'), ('pump', 28, 17, 'hand pump')]),
    dict(id='pine_cliffs', name='Whistling Pines', theme='pinewood', zone=4, bg='observatory_path', sea=['N'], beach='rock', sea_depth=9, ridges=[24],
         pl={'w_pines_lodge': ('The Pine Lodge', 'A low lodge of dark boards among the pines, a stack of split wood against its wall.')},
         items=[('b_lodge', 20, 36, 'w_pines_lodge'), ('woodpile', 26, 37), ('scope', 40, 14), ('bench', 44, 15), ('picnic', 50, 36), ('stump', 30, 40), ('stump', 16, 42), ('log', 34, 16), ('cairn', 56, 14)],
         extras=[('patch', 'rock', 42, 13, 12, 3), ('trail', 41, 16), ('trail', 50, 38), ('trail', 56, 16), ('scatter', 'mushrooms', 28, 42, 10, 8), ('scatter', 'fern', 46, 40, 10, 14)],
         signs=[(32, 30, 'WEST: THE SINGING CAVE · EAST: UMBRA HEIGHTS · SOUTH: HIGH MEADOW')],
         spots=[('lodge_door', 20, 37, 'door of the pine lodge'), ('woodpile', 26, 38, 'woodpile with an axe mark in the block'), ('north_scope', 41, 16, 'telescope over the north water'),
                ('pine_picnic', 50, 37, 'picnic table in the pines'), ('east_cairn', 56, 15, 'cairn at the cliff top')]),
    dict(id='signal_ridge', name='Signal Ridge', theme='coast', zone=4, bg='observatory_path', sea=['W'], beach='rock', sea_depth=9, ridges=[17, 37],
         pl={'w_signal_tower': ('The Old Signal Tower', 'A round tower of weathered stone on the spine of the ridge, half its battlements gone and its door barred from inside.')},
         items=[('watchtower', 24, 29, 'w_signal_tower'), ('cairn', 44, 12), ('cairn', 50, 28), ('scope', 18, 31), ('bench', 30, 31), ('log', 46, 44), ('shrine', 54, 44)],
         extras=[('patch', 'grass', 34, 28, 16, 6), ('patch', 'grass', 40, 44, 14, 4), ('trail', 24, 31), ('trail', 54, 45), ('trail', 44, 13), ('scatter', 'tallgrass', 34, 28, 14, 20),
                 ('scatter', 'rock_big', 14, 26, 6, 4)],
         signs=[(38, 24, 'NORTH: RADIO RIDGE · SOUTH: UMBRA HEIGHTS · EAST: THE GORGE')],
         spots=[('tower_door', 24, 31, 'barred door of the signal tower'), ('ridge_scope', 18, 32, 'telescope on the windward side'), ('tower_bench', 30, 32, 'bench in the lee of the tower'),
                ('upper_cairn', 44, 13, 'cairn on the upper terrace'), ('south_lantern', 54, 45, 'stone lantern below the lower steps')]),
    dict(id='pine_stair', name='The Pine Stair', theme='pinewood', zone=2, bg='observatory_path', ridges=[15, 35],
         pl={'w_pine_chapel': ('The Wayside Chapel', 'A whitewashed chapel the size of a garden shed, halfway up the hill, its bell rope worn smooth.')},
         items=[('chapel', 22, 27, 'w_pine_chapel'), ('milestone', 41, 30), ('picnic', 54, 10), ('bench', 50, 11), ('b_hut', 52, 44), ('woodpile', 57, 45), ('stump', 48, 46), ('stump', 16, 44), ('well', 28, 30)],
         extras=[('trail', 54, 12), ('trail', 22, 29), ('trail', 52, 46), ('scatter', 'mushrooms', 14, 24, 8, 8), ('scatter', 'flowers_white', 24, 31, 6, 8), ('scatter', 'fern', 56, 26, 8, 12)],
         signs=[(36, 26, 'UP: UMBRA HEIGHTS · DOWN: THE GREAT ARENA · WEST: HIGH MEADOW · EAST: FOOTHILL TRAIL')],
         spots=[('chapel_door', 22, 29, 'door of the wayside chapel'), ('milestone', 41, 31, 'milestone at the halfway turn'), ('top_picnic', 54, 12, 'picnic table on the top terrace'),
                ('woodcutter_hut', 52, 46, "door of the woodcutter's hut"), ('chapel_well', 28, 31, 'well beside the chapel'), ('chopping_stump', 48, 47, 'chopping stump')]),
    # ───────────────────────── the foothills above the campus ─────────────────────────
    dict(id='foothills', name='The Foothill Trail', theme='jungle', zone=2, bg='jungle_trail',
         pl={'w_ranger_lodge': ("The Ranger's Lodge", 'A lodge of dark boards where the lawns end and the jungle begins, maps of the trails pinned under its eaves.')},
         items=[('b_lodge', 20, 19, 'w_ranger_lodge'), ('notice', 26, 21), ('tent_orange', 16, 40), ('bonfire', 20, 43), ('log', 24, 44), ('log', 16, 45), ('shrine', 54, 40), ('stump', 50, 42),
                ('beehive', 48, 14), ('beehive', 51, 14), ('beehive', 54, 14), ('woodpile', 14, 20)],
         extras=[('patch', 'grass', 20, 21, 9, 4), ('patch', 'grass', 18, 42, 8, 4), ('patch', 'grass', 52, 15, 7, 3), ('trail', 20, 44), ('trail', 54, 41), ('trail', 51, 16),
                 ('scatter', 'fern', 36, 30, 22, 40), ('scatter', 'flowers_pink', 52, 16, 6, 8), ('scatter', 'mushrooms', 54, 38, 6, 6)],
         signs=[(38, 24, 'NORTH: JUNGLE TRAIL · SOUTH: THE QUAD · WEST: THE PINE STAIR · EAST: RIVER RUN'), (30, 12, 'STAY ON THE MARKED TRAIL')],
         spots=[('lodge_porch', 20, 21, "porch of the ranger's lodge"), ('trail_board', 26, 22, 'board with the trail map'), ('campsite', 20, 44, 'fire ring of the campsite'),
                ('hidden_lantern', 54, 41, 'stone lantern in a blind clearing'), ('hives', 51, 16, 'three beehives in a sunny gap')]),
    dict(id='river_run', name='The River Run', theme='pinewood', zone=3, bg='jungle_trail',
         pl={'w_stone_bridge': ('The Old Stone Bridge', 'One low arch of fitted stone over the stream that comes down from the falls, older than the Academy and wide enough for a cart.')},
         items=[('milestone', 26, 20, 'w_stone_bridge'), ('b_hut', 50, 40), ('fishrack', 56, 41), ('bench', 26, 36), ('picnic', 46, 14), ('boat_teal', 12, 42), ('log', 10, 30), ('stump', 54, 36)],
         extras=[('river', [(18, 0), (20, 12), (17, 24), (21, 36), (18, 46), (16, 52)], 1.6), ('cross', 14, 21, 23, 21, 'plaza', 4), ('rect', 'plank', 21, 38, 4, 2), ('trail', 26, 38),
                 ('trail', 46, 16), ('trail', 50, 42), ('trail', 11, 42), ('scatter', 'reeds', 20, 30, 5, 10), ('scatter', 'flowers_yellow', 44, 30, 10, 12), ('scatter', 'fern', 8, 14, 5, 8)],
         signs=[(36, 26, 'UP: FALLS AND SPRINGS · DOWN: THE WORKSHOPS · WEST: FOOTHILL TRAIL · EAST: HONEY HOLLOW')],
         spots=[('bridge_crown', 18, 22, 'crown of the stone bridge'), ('angler_jetty', 23, 38, "angler's planks over the stream"), ('riverside_bench', 26, 37, 'bench on the east bank'),
                ('hut_door', 50, 42, "door of the fisherman's hut"), ('west_bank_boat', 11, 43, 'rowboat pulled up on the west bank'), ('milestone', 26, 21, 'milestone at the bridge')]),
    dict(id='honey_hollow', name='Honey Hollow', theme='pasture', zone=3, bg='orchard',
         pl={'w_beekeeper': ("The Beekeeper's House", 'A thatched farmhouse in a hollow full of flowers, with rows of straw hives on the slope behind it.')},
         items=[('b_farmhouse', 22, 20, 'w_beekeeper'), ('well', 30, 22), ('cart', 16, 24), ('pump', 26, 23), ('scarecrow', 50, 38), ('hay', 14, 18), ('picnic', 54, 16), ('bench', 34, 34)],
         extras=[('grid', 'beehive', 40, 12, 5, 3, 3, 3), ('field', 44, 36, 12, 6, 'crop_cabbage'), ('line', 'lowwall', 36, 9, 54, 9, 7), ('trail', 44, 19), ('trail', 54, 18), ('trail', 50, 43),
                 ('scatter', 'flowers_pink', 26, 34, 12, 18), ('scatter', 'flowers_yellow', 40, 26, 10, 16), ('scatter', 'flowers_purple', 14, 38, 8, 12), ('scatter', 'flowers_white', 56, 28, 8, 10)],
         signs=[(36, 28, 'WEST: RIVER RUN · EAST: MULLIGAN FIELDS · NORTH: OLD PLANTATION · SOUTH: HARBOR ROAD'), (38, 20, 'BEES AT WORK · WALK, DO NOT RUN')],
         spots=[('farmhouse_door', 22, 22, "door of the beekeeper's house"), ('hive_rows', 44, 19, 'rows of straw hives'), ('cabbage_gate', 50, 43, 'gate of the cabbage patch'),
                ('hollow_well', 30, 23, 'well in the yard'), ('flower_bench', 34, 35, 'bench among the flowers'), ('hill_picnic', 54, 18, 'picnic table above the hives')]),
    dict(id='plantation', cold=1, name='The Old Plantation', theme='pasture', zone=3, bg='orchard', turn=0,
         pl={'w_planter_house': ("The Planter's House", 'A two-story house with a deep arcade, shutters hanging, the banana rows it once ruled gone wild around it.')},
         items=[('b_planter', 24, 38, 'w_planter_house'), ('well', 34, 40), ('cart', 14, 40), ('fishrack', 40, 34), ('fishrack', 46, 34), ('barrel', 31, 37), ('crate', 32, 38), ('stump', 52, 42), ('b_shed', 54, 36)],
         extras=[('grid', 'banana', 10, 8, 9, 3, 4, 3), ('grid', 'banana', 46, 26, 5, 2, 4, 3), ('field', 50, 6, 10, 5, 'crop_vine'), ('trail', 24, 40), ('trail', 54, 38), ('trail', 54, 12),
                 ('scatter', 'tallgrass', 28, 12, 18, 30), ('scatter', 'junglegrass', 44, 30, 10, 14), ('scatter', 'bush', 36, 44, 14, 6)],
         signs=[(34, 24, 'WEST: FALLS AND SPRINGS · EAST: ORCHARD AND CAMPSITE · SOUTH: HONEY HOLLOW')],
         spots=[('planter_door', 24, 40, "front door of the planter's house"), ('drying_racks', 43, 35, 'drying racks in the yard'), ('wild_rows', 22, 12, 'banana rows gone wild'),
                ('vine_patch', 54, 12, 'fenced vines that someone still tends'), ('tool_shed', 54, 38, 'door of the tool shed'), ('yard_well', 34, 41, 'well in the yard')]),
    # ───────────────────────── the volcano's flanks ─────────────────────────
    dict(id='far_gorge', cold=1, name='The Far Side of the Gorge', theme='jungle', zone=4, bg='rope_bridge',
         pl={'w_survey_camp': ('The Survey Camp', 'Two tents and a cold fire on a shelf above the gorge, left as if their owners had only gone to look at something.')},
         items=[('tent_teal', 16, 16, 'w_survey_camp'), ('tent_red', 22, 14), ('bonfire', 20, 19), ('log', 16, 21), ('crate', 25, 18), ('pillar', 56, 16), ('pillar_b', 60, 20), ('ruin_wall_s', 58, 40),
                ('shrine', 54, 12), ('stump', 12, 40), ('cairn', 38, 44)],
         extras=[('gorge', 46, 30), ('patch', 'grass', 19, 18, 8, 5), ('trail', 20, 21), ('trail', 55, 14), ('trail', 38, 45), ('scatter', 'fern', 26, 34, 14, 30), ('scatter', 'mushrooms', 14, 38, 6, 8)],
         signs=[(36, 28, 'NORTH: THE RUINS · SOUTH: JUNGLE TRAIL · WEST: SIGNAL RIDGE · EAST: OVER THE BRIDGE TO THE ASH FIELDS'), (40, 32, 'BRIDGE: ONE AT A TIME')],
         spots=[('camp_fire', 20, 21, 'cold fire of the survey camp'), ('camp_crate', 25, 19, 'crate of instruments at the camp'), ('bridge_west', 41, 30, 'west end of the plank bridge'),
                ('fallen_pillars', 57, 18, 'two old pillars east of the gorge'), ('gorge_lantern', 55, 14, 'stone lantern above the gorge'), ('south_cairn', 38, 45, 'cairn at the gorge rim')]),
    dict(id='ash_fields', name='The Ash Fields', theme='ash', zone=5, bg='volcano_rim',
         pl={'w_refuge': ("The Hikers' Refuge", 'A plank hut on the bare slope, its door never locked, a stack of blankets and a logbook inside.')},
         items=[('b_hut', 24, 22, 'w_refuge'), ('woodpile', 29, 23), ('cairn', 40, 12), ('cairn', 42, 26), ('cairn', 40, 40), ('shrine', 56, 36), ('log', 18, 26)],
         extras=[('ring', 'stump', 54, 16, 7, 4, 12), ('trail', 24, 24), ('trail', 56, 38), ('trail', 54, 17), ('scatter', 'vent', 16, 40, 8, 5), ('scatter', 'shard', 54, 16, 6, 6), ('scatter', 'bush_dry', 30, 34, 12, 8)],
         signs=[(36, 20, 'UP: THE CALDERA · DOWN: FALLS AND SPRINGS · FOLLOW THE CAIRNS'), (30, 30, 'WEST: THE GORGE BRIDGE · EAST: THE BLACK FLOW')],
         spots=[('refuge_door', 24, 24, "door of the hikers' refuge"), ('dead_grove', 54, 18, 'ring of burnt stumps'), ('ash_lantern', 56, 38, 'stone lantern half buried in cinder'),
                ('middle_cairn', 42, 27, 'middle cairn of the trail'), ('steam_cracks', 16, 41, 'steaming cracks west of the trail')]),
    dict(id='fumaroles', name='The Fumarole Slope', theme='ash', zone=6, bg='volcano_rim', sea=['E'], beach='rock', sea_depth=9, ridges=[40],
         pl={'w_sulfur_pools': ('The Sulfur Pools', 'Three hot pools the color of weak tea in a hollow of yellow-crusted rock; the steam smells of struck matches.')},
         items=[('spring', 24, 24, 'w_sulfur_pools'), ('spring_s', 30, 27), ('spring', 20, 29), ('shrine', 16, 22), ('cairn', 40, 14), ('cairn', 42, 30), ('bench', 28, 31), ('log', 50, 44)],
         extras=[('patch', 'rock', 25, 26, 9, 5), ('trail', 26, 30), ('trail', 17, 24), ('scatter', 'vent', 44, 22, 12, 9), ('scatter', 'vent', 24, 26, 10, 5), ('scatter', 'lava_rock', 50, 34, 8, 5),
                 ('scatter', 'shard', 14, 36, 6, 5)],
         signs=[(40, 26, 'UP: THE GLASS CRATER · DOWN: THE CALDERA · WEST: THE STORM STAIR'), (34, 20, 'HOT GROUND · KEEP TO THE CAIRNS')],
         spots=[('sulfur_pool', 24, 26, 'edge of the largest sulfur pool'), ('pool_bench', 28, 32, 'bench by the pools'), ('pool_lantern', 17, 24, 'stone lantern crusted yellow'),
                ('upper_cairn', 40, 15, 'cairn where the trail turns'), ('steam_field', 44, 24, 'field of steaming vents')]),
    dict(id='storm_stair', name='The Storm Stair', theme='coast', zone=6, bg='cliff_path', sea=['W'], beach='rock', sea_depth=10, ridges=[13, 26, 39],
         pl={'w_stair_rest': ('The Halfway Ledge', 'A ledge on the long stair between the jungle and the north shore, where the wind first tastes of salt.')},
         items=[('bench', 30, 22, 'w_stair_rest'), ('scope', 22, 21), ('cairn', 46, 8), ('cairn', 48, 34), ('shrine', 54, 20), ('log', 24, 46), ('pillar_b', 52, 46)],
         extras=[('patch', 'grass', 44, 46, 12, 4), ('trail', 23, 23), ('trail', 54, 22), ('trail', 31, 24), ('scatter', 'rock_big', 18, 32, 6, 4), ('scatter', 'tallgrass', 44, 46, 10, 14)],
         signs=[(42, 20, 'DOWN: THE NORTH SHORE · UP: THE RUINS · EAST: FUMAROLE SLOPE'), (34, 10, 'STEPS SLIPPERY IN ANY WEATHER')],
         spots=[('ledge_bench', 30, 24, 'bench on the halfway ledge'), ('ledge_scope', 23, 23, 'telescope looking north-west'), ('stair_lantern', 54, 22, 'stone lantern on the middle terrace'),
                ('top_cairn', 46, 9, 'cairn at the foot of the stair'), ('lone_pillar', 51, 48, 'one old pillar at the top of the stair')]),
    dict(id='works_road', cold=1, name='The Works Road', theme='jungle', zone=5, bg='jungle_trail', sea=['N'], beach='rock', sea_depth=8, turn=0,
         pl={'w_works_gatehouse': ('The Gatehouse', 'A shed at a rusted chain across the old company road; the jungle has the road now, cobble by cobble.')},
         items=[('b_shed', 46, 24, 'w_works_gatehouse'), ('cart', 22, 24), ('cart', 54, 34), ('stack', 40, 24), ('barrel', 50, 25), ('ruin_wall_s', 16, 38), ('stump', 28, 36), ('crate', 23, 31),
                ('milestone', 30, 26), ('log', 58, 20)],
         extras=[('road', [(0, 29), (69, 29)], 1, 'cobble'), ('line', 'chainfence', 38, 26, 44, 26, 4), ('patch', 'grass', 44, 22, 8, 3), ('trail', 16, 40), ('trail', 55, 36),
                 ('scatter', 'tallgrass', 34, 32, 26, 40), ('scatter', 'bush', 30, 22, 20, 12), ('scatter', 'fern', 20, 40, 10, 14)],
         signs=[(34, 26, 'WEST: THE CALDERA · EAST: THE OLD PRINT WORKS · SOUTH: THE BLACK FLOW'), (44, 27, 'COMPANY ROAD · NO THOROUGHFARE')],
         spots=[('gatehouse_door', 46, 26, 'door of the gatehouse'), ('chain', 41, 27, 'rusted chain across the road'), ('tipped_cart', 22, 25, 'cart with a broken wheel'),
                ('ruined_wall', 16, 40, 'ruined wall in the undergrowth'), ('second_cart', 55, 36, 'cart left on the south spur'), ('milestone', 30, 27, 'milestone with the company mark')]),
    dict(id='black_flow', name='The Black Flow', theme='ash', zone=5, bg='volcano_rim',
         pl={'w_flow_edge': ('The Edge of the Flow', 'A river of black rock, stopped mid-pour. In two places it has not quite finished cooling.')},
         items=[('cairn', 30, 20, 'w_flow_edge'), ('cairn', 44, 26), ('shrine', 20, 38), ('bench', 26, 22), ('log', 16, 16), ('ribs', 52, 42)],
         extras=[('lava', 40, 14, 6, 2.5), ('lava', 50, 34, 5, 2.5), ('lava', 22, 44, 4, 2), ('patch', 'rock', 44, 24, 18, 10, True), ('trail', 21, 40), ('trail', 52, 44),
                 ('scatter', 'basalt', 44, 22, 16, 10), ('scatter', 'vent', 32, 36, 10, 5), ('scatter', 'lava_rock2', 56, 20, 8, 5)],
         signs=[(36, 24, 'WEST: THE ASH FIELDS · EAST: THE OLD QUARRY · NORTH: THE WORKS ROAD'), (38, 18, 'DANGER · OPEN LAVA')],
         spots=[('flow_cairn', 30, 21, 'cairn at the edge of the flow'), ('lava_window', 40, 17, 'glowing vein in the rock'), ('flow_bench', 26, 23, 'bench facing the flow'),
                ('south_lantern', 21, 40, 'stone lantern south of the trail'), ('old_bones', 52, 44, 'old timbers caught in the rock')]),
    dict(id='quarry', cold=1, name='The Old Quarry', theme='coast', zone=5, bg='volcano_rim', sea=['E'], beach='rock', sea_depth=9, ridges=[16], turn=0,
         pl={'w_quarry_pit': ('The Quarry Pit', 'The pit the town was cut from, flooded green at the bottom, with a hand crane rusted at its lip.')},
         items=[('crane', 40, 26, 'w_quarry_pit'), ('b_hut', 22, 28), ('cart', 30, 30), ('stack', 46, 30), ('stack', 26, 40), ('planks', 18, 34), ('cairn', 52, 12), ('bench', 44, 38), ('milestone', 34, 44)],
         extras=[('pond', 46, 24, 6, 3), ('patch', 'grass', 24, 36, 10, 6), ('patch', 'gravel', 36, 30, 8, 4), ('trail', 22, 30), ('trail', 40, 28), ('trail', 52, 13),
                 ('scatter', 'rock_big', 52, 30, 6, 5), ('scatter', 'tallgrass', 24, 36, 9, 14)],
         signs=[(38, 34, 'NORTH: THE OLD PRINT WORKS · SOUTH: ORCHARD AND CAMPSITE · WEST: THE BLACK FLOW'), (36, 24, 'DEEP WATER · NO SWIMMING')],
         spots=[('pit_crane', 40, 28, 'hand crane at the lip of the pit'), ('quarry_hut', 22, 30, "door of the quarrymen's hut"), ('stone_cart', 30, 31, 'cart still loaded with cut stone'),
                ('pit_bench', 44, 39, 'bench above the green water'), ('top_cairn', 52, 13, 'cairn on the upper level'), ('milestone', 34, 45, 'milestone on the works road')]),
    # ───────────────────────── the road to town ─────────────────────────
    dict(id='harbor_road', name='Harbor Road: Gate Hill', theme='lane', zone=1, bg='campus_south_walk',
         pl={'w_gate_hill': ('Gate Hill', 'The harbor road tops a low hill here; from the milestone you can see the campus roofs behind you and the town ahead.')},
         items=[('milestone', 34, 22, 'w_gate_hill'), ('bench', 30, 21), ('b_farmhouse', 18, 38), ('woodpile', 25, 39), ('well', 12, 40), ('shrine', 56, 12), ('picnic', 52, 14), ('cart', 50, 30),
                ('scarecrow', 22, 12), ('lamp', 12, 23), ('lamp', 26, 27), ('lamp', 46, 23), ('lamp', 60, 27)],
         extras=[('road', [(0, 25), (69, 25)], 1, 'cobble'), ('field', 14, 8, 12, 6, 'crop_corn'), ('trail', 18, 40), ('trail', 54, 15), ('scatter', 'flowers_yellow', 40, 36, 10, 12), ('scatter', 'flowers_white', 52, 16, 6, 8)],
         signs=[(42, 21, 'WEST: PIXEL ACADEMY · EAST: PORT MULLIGAN · NORTH: HONEY HOLLOW · SOUTH: FERRY BAY')],
         spots=[('hill_milestone', 34, 23, 'milestone on top of Gate Hill'), ('hill_bench', 30, 22, 'bench with the view of both roofs'), ('farm_door', 18, 40, 'door of the roadside farm'),
                ('corn_gate', 20, 15, 'gate of the corn field'), ('hill_lantern', 56, 13, 'stone lantern above the road'), ('abandoned_cart', 50, 31, 'cart left on the verge')]),
    dict(id='toll_bridge', name='Harbor Road: The Toll Bridge', theme='lane', zone=1, bg='main_street',
         pl={'w_toll_bridge': ('The Toll Bridge', 'A stone bridge over the mill stream at the edge of town, with a toll hut that has not taken a coin in years.')},
         items=[('b_hut', 40, 20, 'w_toll_bridge'), ('milestone', 54, 22), ('bench', 56, 30), ('boat_blue', 52, 40), ('fishrack', 58, 38), ('picnic', 14, 12), ('flagpole', 37, 21), ('well', 16, 38), ('lamp', 10, 23), ('lamp', 24, 27), ('lamp', 42, 27), ('lamp', 60, 23)],
         extras=[('river', [(48, 0), (46, 10), (49, 22), (46, 34), (44, 44), (44, 52)], 1.5), ('cross', 44, 23, 52, 23, 'plaza', 4), ('road', [(0, 25), (43, 25)], 1, 'cobble'), ('road', [(53, 25), (69, 25)], 1, 'cobble'), ('rect', 'plank', 49, 38, 4, 2), ('trail', 53, 39),
                 ('trail', 14, 14), ('trail', 16, 40), ('scatter', 'reeds', 47, 36, 4, 10), ('scatter', 'flowers_pink', 22, 34, 10, 12)],
         signs=[(34, 22, 'WEST: PIXEL ACADEMY · EAST: PORT MULLIGAN, MARKET SQUARE'), (26, 30, 'NORTH: MULLIGAN FIELDS · SOUTH: THE SALTINGS')],
         spots=[('toll_hut', 40, 22, 'door of the toll hut'), ('bridge_parapet', 48, 24, 'middle of the toll bridge'), ('stream_planks', 51, 39, 'planks over the stream below the bridge'),
                ('town_milestone', 54, 23, 'milestone on the town side'), ('riverside_bench', 56, 31, 'bench on the town bank'), ('meadow_well', 16, 40, 'well in the south meadow')]),
    dict(id='ferry_bay', name='Coast Road: Ferry Bay', theme='lane', zone=1, bg='harbor', sea=['S'], beach='sand', sea_depth=12,
         pl={'w_bay_chapel': ("The Sailors' Chapel", 'A chapel no bigger than a boat shed where the coast road meets the sand, one candle always lit in its window.')},
         items=[('chapel', 22, 21, 'w_bay_chapel'), ('milestone', 36, 25), ('boat_red', 20, 36), ('boat_teal', 30, 37), ('net_rack', 26, 33), ('bench', 52, 31), ('log', 44, 36), ('parasol_red', 56, 36),
                ('towel_yellow', 58, 37), ('anchor', 16, 32), ('picnic', 54, 12), ('lamp', 12, 26), ('lamp', 30, 30), ('lamp', 46, 26), ('lamp', 62, 30)],
         extras=[('road', [(0, 28), (69, 28)], 1, 'cobble'), ('patch', 'sand', 34, 36, 30, 4), ('trail', 22, 23), ('trail', 26, 35), ('trail', 54, 14), ('trail', 54, 36), ('scatter', 'palm0', 40, 33, 26, 4), ('scatter', 'flowers_white', 24, 14, 8, 10)],
         signs=[(40, 24, 'WEST: ACADEMY FERRY DOCK · EAST: PORT MULLIGAN · NORTH: GATE HILL')],
         spots=[('chapel_door', 22, 23, "door of the sailors' chapel"), ('bay_boats', 25, 37, 'two boats pulled up on the sand'), ('shore_bench', 52, 32, 'bench above the beach'),
                ('milestone', 36, 26, 'milestone on the coast road'), ('red_parasol', 56, 37, 'red parasol on the beach'), ('hill_picnic', 54, 14, 'picnic table north of the road')]),
    dict(id='saltings', name='Coast Road: The Saltings', theme='lane', zone=1, bg='harbor', sea=['S'], beach='sand', sea_depth=9,
         pl={'w_bird_hide': ('The Bird Hide', 'A plank hut on stilts at the end of a boardwalk through the reeds, where the mill stream runs out into the bay.')},
         items=[('b_hut', 56, 38, 'w_bird_hide'), ('milestone', 30, 25), ('bench', 20, 31), ('boat_blue', 30, 38), ('gull', 50, 36), ('gull', 38, 39), ('bollard', 60, 32), ('fishrack', 14, 34), ('lamp', 10, 26), ('lamp', 26, 30), ('lamp', 54, 26), ('lamp', 64, 30)],
         extras=[('river', [(44, 0), (43, 12), (45, 24), (43, 34), (44, 42)], 1.5), ('cross', 40, 26, 48, 26, 'plaza', 4), ('road', [(0, 28), (39, 28)], 1, 'cobble'), ('road', [(49, 28), (69, 28)], 1, 'cobble'), ('rect', 'plank', 46, 36, 9, 2), ('pond', 36, 36, 3, 2),
                 ('trail', 56, 40), ('trail', 22, 33), ('scatter', 'reeds', 44, 36, 10, 30), ('scatter', 'reeds', 36, 36, 5, 10), ('scatter', 'flowers_yellow', 20, 14, 10, 12)],
         signs=[(34, 24, 'WEST: FERRY BAY · EAST: PORT MULLIGAN, THE SHIPYARD · NORTH: THE TOLL BRIDGE'), (52, 33, 'QUIET PLEASE · BIRDS')],
         spots=[('bird_hide', 56, 40, 'door of the bird hide'), ('boardwalk', 50, 37, 'boardwalk through the reeds'), ('creek_bridge', 44, 27, 'bridge over the creek mouth'),
                ('saltings_bench', 20, 32, 'bench looking over the marsh'), ('reed_pool', 36, 38, 'still pool among the reeds'), ('beached_boat', 30, 39, 'blue boat left on the mud')]),
    # ───────────────────────── Port Mulligan ─────────────────────────
    dict(id='fields', name='Mulligan Fields', theme='pasture', zone=1, bg='orchard', turn=0.3, rim={'E': 'country'},
         pl={'w_windmill': ('The Windmill', 'A whitewashed tower mill on the rise behind the town, its sails tied off, flour dust still in the cracks of its door.')},
         items=[('windmill', 50, 19, 'w_windmill'), ('b_farmhouse', 16, 17), ('b_barn', 28, 16), ('well', 22, 20), ('cart', 34, 20), ('hay', 32, 15), ('hay', 33, 14), ('scarecrow', 14, 38),
                ('scarecrow', 50, 36), ('trough', 24, 22), ('sheep', 58, 28), ('sheep', 54, 30), ('pump', 12, 20), ('bench', 44, 22)],
         extras=[('field', 8, 34, 14, 8, 'crop_corn'), ('field', 38, 34, 12, 8, ('crop_cabbage', 'crop_corn')), ('field', 54, 6, 8, 5, 'crop_vine'), ('river', [(61, 38), (57, 44), (50, 48), (48, 52)], 1.3),
                 ('pond', 61, 37, 3, 2), ('line', 'lowwall', 52, 26, 62, 26, 5), ('trail', 50, 21), ('trail', 60, 34), ('scatter', 'flowers_yellow', 30, 28, 10, 12), ('scatter', 'reeds', 60, 39, 4, 8)],
         signs=[(38, 26, 'NORTH: THE ORCHARD · EAST: PORT MULLIGAN, OLD LANES · SOUTH: THE TOLL BRIDGE · WEST: HONEY HOLLOW')],
         spots=[('mill_door', 50, 21, 'door of the windmill'), ('barn_door', 28, 18, 'big door of the barn'), ('farm_yard', 22, 21, 'well in the farm yard'),
                ('corn_scarecrow', 14, 43, 'gate of the corn field'), ('mill_pond', 60, 35, 'bank of the mill pond'), ('sheep_wall', 57, 27, 'dry-stone wall of the sheep fold')]),
    dict(id='old_lanes', district=1, edge=0.45, name='Port Mulligan: The Old Lanes', theme='town', zone=1, bg='main_street', sea=['N'], beach='rock', sea_depth=7, fill=TOWN_FILL, turn=0.25,
         pl={'w_well_court': ('Well Court', 'The oldest corner of the town: a well under a fig tree, and lanes so narrow the washing lines reach across.')},
         items=[('well', 24, 30, 'w_well_court'), ('bigtree0', 28, 28), ('b_tavern', 14, 24), ('b_smithy', 44, 24), ('b_bakery', 54, 26), ('bench', 22, 32), ('clothesline', 34, 20),
                ('clothesline', 48, 40), ('barrel', 19, 25), ('crate', 49, 25), ('cart', 40, 32), ('bollard', 20, 11), ('bollard', 34, 11), ('bollard', 48, 11), ('gull', 27, 10), ('bin', 30, 34)],
         extras=[('road', [(0, 29), (20, 29), (30, 31), (69, 31)], 1, 'cobble'), ('road', [(37, 31), (37, 52)], 1, 'cobble'), ('road', [(10, 13), (60, 13)], 0, 'cobble'),
                 ('road', [(26, 13), (26, 29)], 0, 'cobble'), ('road', [(50, 13), (50, 31)], 0, 'cobble'), ('rect', 'cobble', 20, 27, 10, 6),
                 ('houses', 20, [9, 16, 33, 40, 57, 63], ['th_mint', 'th_coral', 'th_tall', 'th_sun', 'th_lilac', 'th_white']),
                 ('houses', 40, [8, 15, 22, 29, 45, 52, 59], ['th_peach', 'th_sky', 'b_post', 'th_rose', 'th_cream', 'th_mint', 'th_coral']),
                 ('houses', 47, [10, 18, 26, 46, 54, 62], ['th_lilac', 'house3', 'th_white', 'th_sun', 'th_tall', 'th_peach'])],
         signs=[(34, 33, 'WEST: MULLIGAN FIELDS · EAST: CHURCH HILL · SOUTH: MARKET SQUARE'), (40, 14, 'SEA WALL · MIND THE SPRAY')],
         spots=[('well_court', 24, 32, 'well under the fig tree'), ('tavern_door', 14, 26, 'door of the tavern'), ('smithy_door', 44, 26, 'door of the smithy'), ('bakery_door', 54, 28, 'door of the bakery'),
                ('sea_wall', 34, 12, 'bollard on the sea wall'), ('washing_lane', 34, 22, 'lane under the washing lines'), ('back_lane', 50, 20, 'narrow back lane to the sea wall')]),
    dict(id='church_hill', district=1, edge=0.45, name='Port Mulligan: Church Hill', theme='town', zone=1, bg='main_street', sea=['N'], beach='rock', sea_depth=7, fill=TOWN_FILL, turn=0.2,
         pl={'w_church': ("St. Brannoc's Church", 'The white church at the top of Main Street, its bell tower the first thing a boat sees of the town.'),
             'w_graveyard': ('The Churchyard', 'Leaning stones in long grass behind a dry-stone wall; the oldest names are worn to dents.')},
         items=[('church', 34, 22, 'w_church'), ('b_school', 55, 22), ('bench', 30, 27), ('bench', 44, 27), ('obelisk', 40, 30), ('flagpole', 48, 24), ('planter_white', 36, 25), ('planter_white', 43, 25),
                ('bigtree0', 12, 16), ('shrine', 20, 14, 'w_graveyard'), ('lamp', 28, 31), ('lamp', 48, 31)],
         extras=[('road', [(0, 31), (69, 27)], 1, 'cobble'), ('road', [(40, 28), (40, 52)], 1, 'cobble'), ('rect', 'cobble', 28, 24, 22, 8),
                 ('line', 'lowwall', 8, 11, 24, 11, 7), ('line', 'lowwall', 8, 12, 8, 24), ('line', 'lowwall', 9, 24, 24, 24, 6), ('grid', 'grave0', 11, 15, 3, 3, 4, 3), ('grid', 'grave1', 13, 16, 3, 2, 4, 3),
                 ('grid', 'grave2', 23, 14, 1, 3, 1, 3), ('houses', 42, [10, 17, 24, 31, 50, 57, 63], ['th_cream', 'th_coral', 'th_mint', 'th_white', 'b_guesthouse', 'th_sun', 'th_lilac']),
                 ('houses', 16, [52, 60], ['th_tall', 'th_peach']), ('scatter', 'tallgrass', 16, 18, 8, 14), ('scatter', 'flowers_white', 16, 20, 7, 8)],
         signs=[(44, 33, 'DOWN: MAIN STREET AND THE HARBOR · WEST: THE OLD LANES · EAST: THE TERRACES')],
         spots=[('church_door', 37, 24, 'main door of the church'), ('tower_foot', 28, 24, 'foot of the bell tower'), ('churchyard_gate', 16, 25, 'gap in the churchyard wall'),
                ('oldest_grave', 12, 17, 'oldest stone in the churchyard'), ('memorial', 40, 31, "seamen's memorial on the square"), ('school_door', 55, 24, 'door of the schoolhouse'),
                ('square_bench', 30, 28, 'bench on the church square')]),
    dict(id='terraces', district=1, edge=0.45, name='Port Mulligan: The Terraces', theme='town', zone=1, bg='main_street', sea=['N', 'E', 'S'], beach='sand', sea_depth=9, sea_d={'N': 7, 'E': 9, 'S': 10}, ridges=[20, 33],
         fill=TOWN_FILL, turn=0,
         pl={'w_terrace_view': ('The Belvedere', 'A railed corner at the end of the top terrace where the whole bay lies under you, lighthouse and all.')},
         items=[('scope', 56, 13, 'w_terrace_view'), ('bench', 52, 14), ('gazebo', 44, 41), ('parasol_blue', 30, 41), ('deckchair', 32, 42), ('towel_teal', 28, 42), ('boat_teal', 52, 41),
                ('flagpole', 59, 13), ('planter_pink', 20, 28), ('planter_yellow', 36, 28), ('planter_pink', 50, 28), ('clothesline', 26, 24), ('clothesline', 42, 37), ('pump', 12, 29)],
         extras=[('road', [(0, 27), (58, 27)], 1, 'cobble'), ('road', [(6, 15), (58, 15)], 0, 'cobble'), ('road', [(10, 39), (56, 39)], 0, 'gravel'), ('patch', 'sand', 34, 43, 24, 2),
                 ('houses', 13, [10, 17, 24, 31, 38, 45], ['th_coral', 'th_mint', 'th_sun', 'th_lilac', 'th_white', 'th_peach']),
                 ('houses', 25, [12, 19, 33, 40, 47, 54], ['th_sky', 'th_cream', 'th_coral', 'th_tall', 'th_mint', 'th_rose']),
                 ('houses', 37, [14, 21, 28, 35, 49, 56], ['th_peach', 'th_white', 'th_lilac', 'th_sun', 'th_rose', 'th_coral']),
                 ('trail', 56, 15), ('trail', 44, 43), ('trail', 30, 43)],
         signs=[(8, 29, 'THE TERRACES · WEST: CHURCH HILL'), (48, 40, 'TOWN BEACH · NO BOATS ON THE SAND')],
         spots=[('belvedere', 56, 15, 'telescope on the belvedere'), ('top_bench', 52, 15, 'bench on the top terrace'), ('beach_pavilion', 44, 43, 'pavilion on the town beach'),
                ('blue_parasol', 30, 43, 'blue parasol on the town beach'), ('middle_steps', 30, 22, 'steps between the top and middle terrace'), ('lower_steps', 40, 35, 'steps down to the lowest row'),
                ('washing_line', 26, 26, 'washing line across the lane')]),
    dict(id='market', district=1, edge=0.45, name='Port Mulligan: Market Square', theme='town', zone=1, bg='main_street', fill=TOWN_FILL, turn=0,
         pl={'w_townhall': ('Town Hall', 'Three stories of cream stone over an arcade, with a bell turret that rings the hours a little late.'),
             'w_market': ('The Market Square', 'Cobbles, striped awnings, a bandstand and a stone needle with an anchor on it, all within shouting distance of each other.')},
         items=[('townhall', 27, 19, 'w_townhall'), ('gazebo', 48, 21), ('obelisk', 37, 31, 'w_market'), ('fountain', 27, 32), ('stall_red', 45, 30), ('stall_blue', 50, 30), ('stall_yellow', 45, 34),
                ('stall_teal', 50, 34), ('stall_purple', 31, 22), ('cart', 22, 34), ('crate', 47, 31), ('barrel', 52, 31), ('crate', 43, 35), ('bench', 32, 29), ('bench', 40, 34), ('flagpole', 20, 20),
                ('flagpole', 35, 20), ('notice', 43, 22), ('planter_pink', 24, 21), ('planter_yellow', 31, 21), ('bike_rack', 54, 22), ('pump', 21, 30)],
         extras=[('road', [(0, 25), (69, 25)], 1, 'cobble'), ('road', [(37, 0), (37, 24)], 1, 'cobble'), ('road', [(41, 26), (41, 52)], 1, 'cobble'), ('rect', 'cobble', 19, 20, 37, 16),
                 ('houses', 18, [9, 44, 51, 58, 64], ['b_grocer', 'b_bakery', 'th_sun', 'b_post', 'th_mint']),
                 ('houses', 9, [10, 17, 24, 46, 53, 60], ['th_tall', 'th_coral', 'th_white', 'th_lilac', 'th_cream', 'th_peach']),
                 ('houses', 42, [8, 15, 22, 29, 49, 56, 63], ['th_sky', 'th_rose', 'b_chandler', 'th_coral', 'b_tavern', 'th_mint', 'th_sun']),
                 ('houses', 50, [12, 20, 28, 50, 58], ['th_white', 'house1', 'th_peach', 'th_lilac', 'house5'])],
         signs=[(34, 27, 'WEST: HARBOR ROAD AND THE ACADEMY · EAST: MAIN STREET · NORTH: THE OLD LANES · SOUTH: SHIPYARD AND CUSTOMS')],
         spots=[('hall_steps', 27, 21, 'steps of the town hall'), ('bandstand', 48, 23, 'steps of the bandstand'), ('memorial', 37, 32, 'stone needle with the anchor'), ('market_fountain', 27, 34, 'fountain on the square'),
                ('red_stall', 45, 31, 'stall under the red awning'), ('teal_stall', 50, 35, 'stall under the teal awning'), ('town_notices', 43, 23, 'town notice board'), ('square_pump', 21, 31, 'pump at the west end of the square')]),
    dict(id='shipyard', district=1, edge=0.45, name='Port Mulligan: Shipyard and Customs', theme='quay', zone=1, bg='harbor', sea=['S'], beach='sand', sea_depth=12, fill=TOWN_FILL, turn=0,
         pl={'w_slip': ('The Slip', 'A boat stands half planked on the slip, ribs open to the weather, and has stood there longer than anyone will admit.'),
             'w_customs': ('The Customs House', 'White stone, a slate roof and a brass plate; every crate for the island is meant to pass this door.')},
         items=[('b_shipwright', 16, 20), ('hullframe', 18, 33, 'w_slip'), ('planks', 26, 30), ('planks', 10, 28), ('crane', 28, 35), ('b_customs', 54, 20, 'w_customs'), ('b_warehouse', 30, 14),
                ('b_warehouse2', 58, 36), ('b_harbormaster', 46, 36), ('stack', 36, 31), ('stack', 50, 30), ('barrel', 38, 32), ('barrel', 52, 31), ('crate', 34, 32), ('anchor', 24, 37),
                ('bollard', 34, 37), ('bollard', 42, 37), ('bollard', 62, 39), ('net_rack', 12, 36), ('cart', 44, 22), ('flagpole', 60, 22), ('gull', 38, 38)],
         extras=[('road', [(0, 28), (69, 28)], 1, 'cobble'), ('road', [(41, 0), (41, 27)], 1, 'cobble'), ('rect', 'cobble', 30, 29, 26, 9), ('rect', 'plank', 14, 34, 8, 6), ('jetty', 40, 9, 'boats'),
                 ('houses', 10, [10, 17, 50, 57, 64], ['th_white', 'b_smokehouse', 'th_mint', 'th_tall', 'th_coral']), ('trail', 18, 35), ('trail', 28, 37)],
         signs=[(44, 30, 'WEST: COAST ROAD AND THE ACADEMY · EAST: THE HARBOR · NORTH: MARKET SQUARE'), (50, 22, 'CUSTOMS · ALL GOODS TO BE DECLARED')],
         spots=[('slip', 18, 35, 'half-built boat on the slip'), ('yard_crane', 28, 37, 'hand crane of the yard'), ('shipwright_door', 16, 22, 'door of the shipwright'), ('customs_door', 54, 22, 'door of the customs house'),
                ('warehouse_door', 30, 16, 'big door of the brick warehouse'), ('quay_stacks', 36, 33, 'stacked crates on the quay'), ('harbormaster_door', 46, 38, "door of the harbormaster's office"),
                ('yard_jetty', 41, 44, 'jetty below the yard')]),
    dict(id='fishers_row', district=1, edge=0.45, name="Port Mulligan: Fishermen's Row", theme='quay', zone=1, bg='harbor', sea=['N', 'S'], beach='sand', sea_depth=10, sea_d={'N': 9, 'S': 11}, turn=0.3,
         fill=['b_hut', 'th_white', 'house0', 'th_rose', 'b_hut', 'house2'],
         pl={'w_smokehouse': ('The Smokehouse', 'A tarred shed at the end of the row; the whole quarter smells of it on a still day.'),
             'w_net_green': ('The Net Green', 'A strip of grass between the huts and the sand where the nets are spread to dry and mended by whoever sits down.')},
         items=[('b_smokehouse', 54, 20, 'w_smokehouse'), ('fishrack', 46, 22), ('fishrack', 60, 22), ('net_rack', 22, 32, 'w_net_green'), ('net_rack', 28, 34), ('net_rack', 34, 32), ('pot', 24, 35), ('pot', 25, 34),
                ('pot', 38, 34), ('boat_red', 16, 38), ('boat_blue', 30, 39), ('boat_teal', 46, 38), ('anchor', 40, 31), ('barrel', 50, 21), ('bollard', 14, 14), ('bollard', 30, 13), ('bollard', 46, 13),
                ('gull', 22, 13), ('gull', 56, 38), ('bench', 38, 30), ('clothesline', 18, 22), ('woodpile', 58, 30)],
         extras=[('road', [(0, 25), (69, 25)], 1, 'cobble'), ('patch', 'sand', 34, 38, 30, 3), ('rect', 'plank', 50, 36, 3, 8), ('rect', 'plank', 10, 12, 3, 5),
                 ('houses', 20, [10, 17, 24, 31, 38], ['b_hut', 'th_white', 'b_hut', 'th_rose', 'b_hut']), ('trail', 51, 40), ('trail', 28, 36), ('trail', 11, 14)],
         signs=[(42, 27, "WEST: THE HARBOR · EAST: MULLIGAN POINT AND THE LIGHT"), (50, 34, 'BOAT RAMP · KEEP CLEAR')],
         spots=[('smokehouse_door', 54, 22, 'door of the smokehouse'), ('net_green', 28, 36, 'nets spread on the green'), ('boat_ramp', 51, 38, 'plank boat ramp'), ('north_steps', 11, 14, 'landing steps on the north side'),
                ('drying_racks', 46, 23, 'racks of drying fish'), ('row_bench', 38, 31, "bench where the old hands sit"), ('lobster_pots', 24, 36, 'heap of lobster pots')]),
    dict(id='point_road', name='The Point Road', theme='coast', zone=1, bg='headland', sea=['N', 'S'], beach='rock', sea_depth=13, sea_d={'N': 12, 'S': 14},
         pl={'w_point_wreck': ('The Wreck on the Point', "A trawler's hull lies where a winter left it, hard against the causeway to the light.")},
         items=[('wreck', 26, 18, 'w_point_wreck'), ('cairn', 44, 20), ('shrine', 52, 30), ('gull', 16, 20), ('gull', 38, 32), ('gull', 58, 18), ('bollard', 20, 29), ('bollard', 34, 21), ('bollard', 48, 29),
                ('bench', 40, 22), ('log', 14, 30), ('anchor', 56, 30), ('boat_red', 30, 33)],
         extras=[('road', [(0, 25), (69, 25)], 1, 'dirt'), ('pools', 46, 33, 5, 2), ('trail', 27, 20), ('trail', 52, 31), ('trail', 30, 34), ('scatter', 'rock', 34, 30, 20, 10), ('scatter', 'rock_big', 54, 20, 8, 4)],
         signs=[(10, 22, 'MULLIGAN POINT · THE LIGHT: TEN MINUTES · ROAD FLOODS AT SPRING TIDES')],
         spots=[('wreck_bow', 27, 20, 'bow of the wrecked trawler'), ('causeway_bench', 40, 23, 'bench halfway along the causeway'), ('point_lantern', 52, 31, 'stone lantern on the south side'),
                ('rock_pools', 46, 31, 'rock pools below the road'), ('point_cairn', 44, 21, 'cairn of rounded stones'), ('south_boat', 30, 34, 'boat chained to a ring in the rock')]),
]
BY_ID = {a['id']: a for a in NEW}
LEGACY = {a['id']: a for a in areas.AREAS}
DIR_OF = {(0, -1): 'N', (0, 1): 'S', (-1, 0): 'W', (1, 0): 'E'}
OPP = {'N': 'S', 'S': 'N', 'W': 'E', 'E': 'W'}


def links():
    """-> {map id: {direction: (neighbour id, crossing tile)}} for every map, checked against the grid and the first maps."""
    out = {k: {} for k in GRID}
    for ln in LINKS:
        a, b = ln[0], ln[1]
        (ca, ra), (cb, rb) = GRID[a], GRID[b]
        d = DIR_OF.get((cb - ca, rb - ra))
        assert d, 'not neighbours: %s %s' % (a, b)
        pos = None
        for m, dd in ((a, d), (b, OPP[d])):                    # a first map dictates where its road crosses the edge
            if m in LEGACY:
                p = areas.exit_pos(LEGACY[m]['grid'], dd)
                assert pos in (None, p), 'two first maps disagree: %s %s' % (a, b)
                pos = p
        if pos is None:
            assert len(ln) > 2, 'crossing missing: %s %s' % (a, b)
            pos = ln[2]
        out[a][d] = (b, pos)
        out[b][OPP[d]] = (a, pos)
    for m, A in LEGACY.items():                                # a first map keeps exactly the exits it always had
        g = A['grid']
        old = set(d for d, v in areas.DIRS.items() if (g[0] + v[0], g[1] + v[1]) in areas.BY_GRID)
        assert set(out[m]) == old, 'exits of %s changed: %s -> %s' % (m, sorted(old), sorted(out[m]))
    cells = {}
    for m, g in GRID.items():
        assert g not in cells, 'two maps in one cell: %s %s' % (m, cells.get(g))
        cells[g] = m
    return out


import w3_town as _wt
OLDW = {'th_coral': (5, 1), 'th_mint': (5, 1), 'th_sun': (6, 1), 'th_sky': (6, 1), 'th_cream': (7, 1), 'th_lilac': (5, 1), 'th_peach': (6, 1), 'th_white': (5, 1), 'th_tall': (5, 0), 'th_rose': (6, 0),
        'house0': (6, 0), 'house1': (6, 0), 'house2': (6, 0), 'house3': (6, 0), 'house4': (6, 0), 'house5': (6, 0)}


def specs():
    """The new maps as build_area takes them: with their links, their number (the seed) and their grid cell."""
    L = links()
    out = []
    for i, A in enumerate(NEW):
        B = dict(A, idx=len(areas.AREAS) + i, grid=GRID[A['id']], links=L[A['id']])
        if A['id'] in _wt.QUARTER:                          # the quarters of the port build their own houses (w3_town.QUARTER)
            k_ = [0]

            def sub(n):
                if n in OLDW:
                    k_[0] += 1
                    return _wt.quarter_house(A['id'], OLDW[n][0], OLDW[n][1], k_[0] * 5 + i)
                return n
            B['extras'] = [(e[0], e[1], e[2], [sub(n) for n in e[3]]) + tuple(e[4:]) if e[0] == 'houses' else e for e in A.get('extras', [])]
            B['items'] = [(sub(it[0]),) + tuple(it[1:]) for it in A.get('items', [])]
            if A.get('fill'):
                B['fill'] = [sub(n) for n in A['fill']]
        B.setdefault('sea', [])
        out.append(B)
    return out


ZONE_NAMES = ['campus', 'town', 'umbra', 'falls', 'ridge', 'caldera', 'north']
ZONES = {a['id']: a['zone'] for a in NEW}
BG = {a['id']: a['bg'] for a in NEW}
