# -*- coding: utf-8 -*-
"""The island as a world of separate area maps (classic RPG style).

Each area is a 64x48 tile map with its own landmarks and dressing. Areas sit on a grid; neighbouring areas are joined
by a road that leaves through the shared edge. An edge without a neighbour is open sea."""
import math, random, heapq, os, json
import m3
from pal import vnoise
from tiles import TI

SC = 1.1
W, H = 70, 53
def _parts(cells):
    """Number of 4-connected groups among the cells."""
    left, n = set(cells), 0
    while left:
        n += 1
        q = [left.pop()]
        while q:
            x, y = q.pop()
            for c in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if c in left:
                    left.remove(c)
                    q.append(c)
    return n


DEEP = []        # (map, house, tx, ty, full depth, first depth, [(depth tried, [what was in the way])]) for every deepened house (build_area, step 9)
DEEP_LOOSE = ('stump', 'log', 'bench', 'towel', 'pot', 'barrel', 'crate', 'bin')   # these give way too, unless a first map's named spot was taken from them
# what gives way to the back of a deepened house: plants and loose stones (nothing one walks to, reads or enters)
DEEP_SOFT = ('tree', 'jtree', 'dtree', 'bigtree', 'palm', 'pine', 'fruit', 'bush', 'fern', 'flowers_', 'tallgrass', 'junglegrass', 'rock', 'lava_rock', 'mushrooms', 'tuft',
             'reeds', 'shard', 'boulder', 'basalt', 'vent', 'crop_', 'veg_', 'weed', 'grass')

# theme: base ground, road ground, trees for the border and the scatter, scatter density
THEMES = {
    'campus': dict(base='grass', road='plaza', trees=['tree0', 'tree1', 'palm1', 'palm0'], dens=0.05, lamps=True),
    'town':   dict(base='grass', road='cobble', trees=['tree0', 'tree1', 'palm0'], dens=0.04, lamps=True),
    'dorm':   dict(base='grass', road='dirt', trees=['palm0', 'palm1', 'tree0'], dens=0.06, lamps=False),
    'jungle': dict(base='jungle', road='dirt', trees=['jtree0', 'jtree1', 'dtree', 'palm0'], dens=0.10, lamps=False),
    'grove':  dict(base='grass', road='dirt', trees=['pine', 'dtree', 'tree1'], dens=0.12, lamps=False),
    'coast':  dict(base='rock', road='dirt', trees=['rock_big', 'palm0', 'rock2', 'boulder_big', 'rock_moss', 'bush2'], dens=0.05, lamps=False),
    'ash':    dict(base='ash', road='dirt', trees=['lava_rock', 'basalt', 'lava_rock2', 'bush_dry', 'rock_big', 'basalt', 'bush_dry'], dens=0.06, lamps=False),
    # the wider island (world_plan.py); `like` names the family whose rules a theme follows
    'lane':     dict(base='grass', road='dirt', trees=['tree0', 'tree1', 'palm0', 'tree1'], dens=0.05, lamps=False, like='dorm', rural=True),
    'pasture':  dict(base='grass', road='dirt', trees=['tree1', 'tree0', 'fruit', 'tree1'], dens=0.03, lamps=False, like='dorm', rural=True),
    'shore':    dict(base='grass', road='dirt', trees=['palm0', 'palm1', 'palm0', 'tree0'], dens=0.05, lamps=False, like='dorm', rural=True),
    'pinewood': dict(base='grass', road='dirt', trees=['pine', 'pine', 'dtree', 'pine', 'tree1'], dens=0.12, lamps=False, like='grove'),
    'park':     dict(base='grass', road='gravel', trees=['tree0', 'tree1', 'palm1', 'palm0'], dens=0.05, lamps=True, like='campus'),
    'quay':     dict(base='grass', road='cobble', trees=['palm0', 'tree1', 'palm1'], dens=0.03, lamps=True, like='town'),
}

# (sprite, x, y[, place id]) — x, y is the tile the sprite stands on (bottom centre)
AREAS = [
    dict(id='north_shore', name='The North Shore', grid=(2, 0), theme='coast', beach='rock', items=[
        ('ribs', 30, 16, 'north_shore'), ('log', 14, 20), ('log', 44, 14), ('log', 50, 22), ('rock_big', 22, 12), ('rock_big', 40, 24), ('lava_rock', 10, 28), ('lava_rock', 54, 30),
        ('pillar_b', 20, 30), ('pillar_b', 46, 34), ('stump', 34, 30)],
        extras=[('patch', 'sand', 30, 18, 12, 5), ('patch', 'jungle', 32, 42, 30, 6), ('scatter', 'rock', 30, 18, 20, 18), ('scatter', 'shard', 28, 30, 14, 6)]),
    dict(id='crater', name='The Glass Crater', grid=(3, 0), theme='ash', beach='rock', items=[
        ('crater_glass', 32, 26, 'crater'), ('sign', 24, 34)],
        extras=[('patch', 'jungle', 6, 40, 10, 9), ('patch', 'jungle', 58, 42, 9, 7), ('ring', 'stump', 32, 24, 13, 7, 16), ('scatter', 'shard', 32, 24, 16, 22), ('scatter', 'shard_big', 32, 24, 13, 8), ('scatter', 'vent', 32, 36, 14, 4)]),
    dict(id='radio', name='Radio Ridge', grid=(1, 1), theme='coast', beach='rock', ridges=[30], items=[
        ('mast', 32, 20, 'radio_tower'), ('b_shed', 40, 22), ('chainfence', 28, 22), ('chainfence', 27, 22), ('chainfence', 36, 22), ('bench', 22, 26), ('barrel', 43, 23), ('crate', 44, 22)],
        extras=[('patch', 'grass', 32, 22, 16, 7), ('patch', 'jungle', 44, 40, 18, 6), ('scatter', 'tallgrass', 32, 22, 15, 26), ('scatter', 'rock', 20, 14, 10, 8)]),
    dict(id='ruins', name='The Ruins', grid=(2, 1), theme='jungle', ridges=[18], items=[
        ('ruin_gate', 32, 12, 'ruin_gate'), ('pillar', 26, 15), ('pillar', 38, 15), ('pillar_b', 22, 15), ('pillar_b', 42, 15),
        ('sign', 30, 36, 'ruins_field'), ('ruin_wall', 18, 28), ('ruin_wall_s', 44, 27), ('ruin_wall_s', 22, 38), ('ruin_wall', 46, 37), ('ruin_wall_s', 34, 31),
        ('pillar', 28, 26), ('pillar_b', 40, 32), ('pillar_b', 14, 34), ('pillar', 50, 30), ('crate', 36, 37), ('tent_orange', 10, 40)],
        extras=[('patch', 'grass', 32, 32, 22, 9), ('patch', 'plaza', 32, 33, 7, 3), ('patch', 'cobble', 32, 14, 9, 2), ('scatter', 'flowers_white', 32, 32, 20, 14), ('scatter', 'tallgrass', 32, 32, 21, 30)]),
    dict(id='caldera', name='The Caldera', grid=(3, 1), theme='ash', ridges=[38], items=[
        ('sign', 32, 32, 'volcano_rim'), ('cave', 12, 14, 'lava_tubes'), ('ruin_wall_s', 50, 10, 'summit_shrine'), ('pillar_b', 46, 11), ('pillar_b', 54, 11), ('bench', 26, 33)],
        extras=[('pond', 32, 22, 11, 6), ('patch', 'rock', 32, 22, 15, 9, True), ('patch', 'plaza', 50, 12, 5, 2), ('scatter', 'vent', 32, 22, 16, 9), ('scatter', 'lava_rock', 14, 28, 8, 5), ('scatter', 'lava_rock', 52, 30, 8, 5), ('scatter', 'shard', 20, 10, 8, 5)]),
    dict(id='print_works', name='The Old Print Works', grid=(4, 1), theme='jungle', items=[
        ('works', 30, 22, 'old_print_works'), ('stack', 20, 24), ('crate', 40, 24), ('barrel', 41, 23), ('cart', 24, 30), ('chainfence', 14, 26), ('chainfence', 15, 26), ('chainfence', 16, 26),
        ('chainfence', 44, 26), ('chainfence', 45, 26), ('stump', 36, 30), ('stump', 18, 32), ('log', 42, 32)],
        extras=[('patch', 'cobble', 30, 25, 13, 4), ('patch', 'grass', 30, 30, 15, 5), ('scatter', 'tallgrass', 30, 28, 14, 30), ('scatter', 'bush', 30, 20, 16, 10)]),
    dict(id='sea_cave', name='The Singing Cave', grid=(0, 2), theme='coast', beach='rock', ridges=[20], items=[
        ('cave', 24, 18, 'sea_cave'), ('boat_teal', 18, 30), ('log', 34, 30), ('rock_big', 30, 16), ('rock_big', 16, 20), ('lava_rock', 40, 24), ('torch', 20, 20), ('torch', 28, 20)],
        extras=[('patch', 'sand', 26, 30, 14, 5), ('patch', 'jungle', 50, 38, 12, 9), ('scatter', 'rock', 28, 26, 16, 14), ('scatter', 'shard', 24, 24, 8, 4)]),
    dict(id='umbra', name='Umbra Heights', grid=(1, 2), theme='grove', ridges=[10], items=[
        ('b_umbra', 20, 22, 'umbra_house'), ('observatory', 46, 18, 'old_observatory'), ('well', 30, 26), ('statue', 12, 30), ('bench', 42, 22), ('bench', 50, 22), ('stump', 36, 34), ('stump', 26, 36),
        ('lamp', 40, 20), ('notice', 52, 26)],
        extras=[('fence', 'chainfence', 11, 13, 29, 25, 20), ('patch', 'plaza', 46, 20, 6, 2), ('scatter', 'tallgrass', 20, 20, 9, 26), ('scatter', 'mushrooms', 30, 34, 14, 8), ('scatter', 'pine', 20, 34, 12, 6), ('scatter', 'flowers_purple', 46, 30, 8, 8)]),
    dict(id='jungle', name='The Jungle Trail', grid=(2, 2), theme='jungle', items=[
        ('sign', 14, 32, 'jungle_trail'), ('sign', 38, 22, 'rope_bridge'), ('log', 20, 20), ('stump', 12, 26), ('stump', 48, 30), ('tent_teal', 50, 14), ('bonfire', 50, 18), ('log', 46, 19)],
        extras=[('gorge', 30, 24), ('patch', 'grass', 50, 16, 6, 4), ('scatter', 'mushrooms', 18, 28, 12, 8), ('scatter', 'fern', 32, 24, 28, 60), ('scatter', 'flowers_pink', 46, 34, 8, 8)]),
    dict(id='falls', name='Falls and Springs', grid=(3, 2), theme='jungle', ridges=[9], items=[
        ('sign', 26, 20, 'waterfall'), ('sign', 40, 30, 'hot_springs'), ('spring', 46, 30), ('spring_s', 52, 34), ('spring', 44, 36), ('spring_s', 50, 26), ('bench', 38, 34), ('towel_red', 42, 33), ('towel_blue', 48, 37),
        ('log', 14, 20), ('torch', 40, 28), ('torch', 54, 30)],
        extras=[('falls', 20, 9), ('patch', 'rock', 47, 32, 10, 7), ('scatter', 'vent', 47, 32, 9, 4), ('scatter', 'fern', 20, 20, 12, 20), ('scatter', 'flowers_yellow', 26, 24, 8, 10)]),
    dict(id='orchard', name='Orchard and Campsite', grid=(4, 2), theme='grove', items=[
        ('b_shed', 12, 12, 'orchard'), ('hay', 17, 13), ('hay', 18, 12), ('cart', 22, 16), ('well', 8, 16), ('tent_teal', 40, 34), ('tent_orange', 46, 32), ('tent_red', 52, 35), ('bonfire', 46, 38, 'campsite'),
        ('log', 43, 40), ('log', 49, 40), ('stump', 54, 30), ('b_shed', 38, 28), ('barrel', 36, 29)],
        extras=[('grid', 'fruit', 12, 20, 6, 4, 5, 5), ('patch', 'dirt', 46, 37, 8, 4), ('scatter', 'flowers_yellow', 24, 28, 16, 16), ('scatter', 'tallgrass', 24, 26, 18, 30), ('scatter', 'pine', 48, 26, 12, 8)]),
    dict(id='spectral', name='Spectral Point', grid=(0, 3), theme='campus', ridges=[12], items=[
        ('spectral', 34, 26, 'spectral_lobby'), ('sign', 20, 10, 'cliff_path'), ('sign', 22, 36, 'spectral_terrace'), ('parasol_yellow', 16, 34), ('parasol_blue', 28, 34), ('deckchair', 18, 35), ('deckchair', 26, 35),
        ('statue', 28, 28), ('statue', 40, 28), ('planter_white', 30, 27), ('planter_white', 38, 27), ('bench', 46, 30), ('lamp', 26, 30), ('lamp', 42, 30), ('fountain', 34, 34)],
        extras=[('pool', 18, 37, 9, 3), ('patch', 'plaza', 22, 38, 9, 5), ('patch', 'plaza', 34, 30, 10, 5), ('hedge', 22, 28, 5), ('hedge', 42, 28, 5), ('scatter', 'flowers_white', 46, 36, 8, 10), ('scatter', 'rock_big', 18, 8, 8, 4)]),
    dict(id='campus_west', name='Campus West: The Great Arena', grid=(1, 3), theme='campus', ndoors=3, items=[
        ('arena', 32, 32, 'great_arena'), ('trial_dome', 8, 42, 'trial_dome'), ('trial_dome', 14, 44), ('sign', 50, 40, 'duel_terraces'),
        ('duel_table', 50, 43), ('duel_table', 55, 43), ('duel_table', 50, 46), ('duel_table', 55, 46), ('parasol_red', 53, 43), ('parasol_teal', 58, 46),
        ('statue', 26, 37), ('statue', 38, 37), ('lamp', 24, 36), ('lamp', 40, 36), ('lamp', 20, 42), ('lamp', 44, 42), ('bench', 22, 40), ('bench', 42, 40), ('notice', 36, 40), ('bin', 28, 40),
        ('bike_rack', 44, 38), ('planter_pink', 29, 36), ('planter_pink', 35, 36),
        # Zwei weitere Kuppeln hinter der Arena, im Nordwesten: die Übungshallen (Spielgestalter 18.12.2026: genau zwei Trial Domes, die
        # beiden hinteren heißen im Spiel „Practice Hall“, Name in src/core/island.js; früher „vier Trial Domes … the others are
        # round the back“; Spielgestalter 8.12.2026). Am Ende der Liste, damit die Zufallsfolge der Dinge davor gleich bleibt;
        # ihre Innenräume sind campus_west__3 und __4 (ndoors: eigener Seed, kein anderer Raum verschiebt sich).
        ('trial_dome', 12, 8), ('trial_dome', 21, 8)],
        extras=[('patch', 'plaza', 32, 36, 16, 4), ('patch', 'plaza', 53, 44, 7, 3), ('patch', 'plaza', 11, 44, 6, 2)]),
    dict(id='campus_core', name='Campus: The Quad', grid=(2, 3), theme='campus', items=[
        ('b_library', 32, 9, 'library'), ('b_lecture', 12, 14, 'lecture_hall'), ('b_class', 52, 14, 'classroom'), ('clock_tower', 22, 22, 'clock_tower'), ('fountain', 32, 26, 'quad'),
        ('b_faculty', 10, 30, 'faculty_wing'), ('b_chancellor', 54, 30, 'chancellor_office'), ('b_council', 16, 42, 'council_room'), ('b_cafeteria', 46, 42, 'cafeteria'),
        ('bench', 24, 27), ('bench', 40, 27), ('bench', 32, 32), ('lamp', 26, 22), ('lamp', 38, 22), ('lamp', 26, 31), ('lamp', 38, 31), ('notice', 42, 22), ('statue', 32, 14),
        ('bed_pink', 27, 24), ('bed_yellow', 37, 24), ('bed_purple', 27, 30), ('bed_white', 37, 30), ('bike_rack', 42, 38), ('bin', 24, 38), ('planter_pink', 28, 11), ('planter_pink', 36, 11),
        ('towel_red', 30, 28), ('towel_blue', 35, 29)],
        extras=[('patch', 'plaza', 32, 27, 13, 8), ('patch', 'grass', 32, 27, 9, 5), ('patch', 'plaza', 32, 12, 9, 2), ('scatter', 'flowers_yellow', 32, 27, 8, 10), ('scatter', 'flowers_white', 46, 22, 6, 8)]),
    dict(id='campus_east', name='Campus East: The Workshops', grid=(3, 3), theme='campus', items=[
        ('b_design', 12, 12, 'design_lab'), ('b_studio', 30, 12, 'broadcast_studio'), ('b_workshop', 50, 14, 'chuck_workshop'), ('greenhouse', 48, 32, 'greenhouse'), ('b_theatre', 28, 32, 'theatre'),
        ('b_lounge', 10, 32, 'student_lounge'), ('stack', 44, 16), ('barrel', 55, 15), ('cart', 42, 20), ('bench', 20, 36), ('bench', 34, 36), ('lamp', 24, 16), ('lamp', 36, 16), ('lamp', 20, 30), ('lamp', 36, 30),
        ('bed_yellow', 42, 34), ('bed_pink', 54, 34), ('planter_purple', 25, 33), ('planter_purple', 31, 33), ('parasol_blue', 14, 36), ('duel_table', 8, 37), ('notice', 20, 14), ('bike_rack', 36, 14), ('statue', 28, 22)],
        extras=[('patch', 'plaza', 28, 22, 6, 3), ('grid', 'fruit', 44, 38, 4, 2, 4, 4), ('hedge', 40, 28, 16), ('scatter', 'flowers_purple', 48, 24, 8, 12)]),
    dict(id='town_north', name='Port Mulligan: Main Street', grid=(4, 3), theme='town', items=[
        ('b_cafe', 22, 12, 'cafe'), ('b_boutique', 42, 12, 'boutique'), ('b_cardshop', 22, 26, 'card_shop'), ('b_pawn', 42, 26, 'pawn_shop'), ('house0', 12, 12), ('house1', 52, 12), ('house2', 12, 26), ('house3', 52, 26),
        ('house4', 22, 40), ('house5', 42, 40), ('house1', 12, 40), ('sign', 34, 20, 'main_street'), ('parasol_blue', 26, 15), ('parasol_red', 18, 15), ('duel_table', 22, 16), ('planter_pink', 38, 14), ('planter_yellow', 46, 14),
        ('lamp', 29, 10), ('lamp', 35, 10), ('lamp', 29, 22), ('lamp', 35, 22), ('lamp', 29, 34), ('lamp', 35, 34), ('bench', 28, 30), ('cart', 38, 32), ('barrel', 46, 28), ('crate', 47, 28), ('well', 32, 28), ('bike_rack', 18, 30), ('bin', 26, 28)],
        extras=[('street', 32, 3), ('patch', 'cobble', 32, 28, 6, 4), ('scatter', 'flowers_pink', 50, 34, 6, 8)]),
    dict(id='tide', name='Driftwood Cove', grid=(0, 4), theme='coast', beach='sand', sea_depth=11, items=[
        ('sign', 22, 22, 'tide_pools'), ('sign', 44, 26, 'beach_cove'), ('log', 46, 30), ('log', 52, 28), ('log', 40, 33), ('boat_red', 36, 34), ('palm0', 50, 24), ('palm1', 56, 30), ('bonfire', 48, 32),
        ('towel_yellow', 44, 34), ('towel_red', 50, 35), ('parasol_yellow', 54, 34)],
        extras=[('islet', 7, 38, 5, 4), ('patch', 'sand', 48, 31, 13, 7), ('pools', 22, 26, 9, 6), ('scatter', 'rock', 22, 26, 12, 14), ('scatter', 'lava_rock', 14, 16, 8, 5)]),
    dict(id='campus_sw', name='Campus South: Pool and Spa', grid=(1, 4), theme='campus', items=[
        ('b_infirmary', 12, 12, 'infirmary'), ('b_pool', 34, 12, 'pool'), ('b_spa', 54, 30, 'spa'), ('b_gym', 54, 13, 'gym'), ('parasol_blue', 30, 20), ('parasol_yellow', 50, 20), ('deckchair', 32, 21), ('deckchair', 34, 21), ('deckchair', 46, 21), ('deckchair', 48, 21),
        ('towel_red', 36, 22), ('towel_teal', 44, 22), ('bench', 12, 16), ('lamp', 20, 14), ('lamp', 30, 14), ('lamp', 48, 14), ('bed_white', 10, 18), ('bed_pink', 20, 18), ('planter_white', 50, 30), ('planter_white', 54, 30),
        ('spring_s', 46, 32), ('spring_s', 58, 32), ('volley', 22, 32), ('board_rack', 12, 30), ('bin', 44, 14)],
        extras=[('pool', 34, 18, 12, 4), ('patch', 'plaza', 40, 18, 12, 6), ('patch', 'sand', 24, 33, 10, 4), ('hedge', 6, 22, 18), ('scatter', 'flowers_white', 16, 24, 8, 10)]),
    dict(id='commons', name='The Commons', grid=(2, 4), theme='dorm', beach='sand', sea_depth=10, items=[
        ('bungalow0', 8, 18), ('bungalow1', 14, 20), ('bungalow2', 20, 18), ('bungalow3', 26, 20), ('bungalow4', 32, 18), ('bungalow5', 38, 20), ('bungalow6', 44, 18, 'commons_beach'), ('bungalow7', 50, 20),
        ('b_kitchen', 56, 12, 'commons_kitchen'), ('bonfire', 42, 30, 'bonfire_pit'), ('log', 38, 31), ('log', 46, 31), ('log', 42, 33), ('sign', 22, 32, 'commons_shore'), ('clothesline', 12, 24), ('clothesline', 36, 24),
        ('board_rack', 28, 24), ('volley', 16, 31), ('boat_teal', 28, 33), ('towel_red', 12, 33), ('towel_yellow', 32, 34), ('parasol_red', 50, 32), ('deckchair', 52, 33), ('torch', 38, 28), ('torch', 46, 28),
        ('hay', 58, 16), ('barrel', 52, 13), ('crate', 53, 14), ('well', 4, 24), ('notice', 30, 12)],
        extras=[('patch', 'sand', 30, 30, 30, 6), ('patch', 'plank', 28, 22, 24, 1), ('scatter', 'palm0', 30, 26, 28, 10), ('scatter', 'flowers_pink', 20, 10, 10, 10)]),
    dict(id='gate', name='Main Gate and Ferry Dock', grid=(3, 4), theme='campus', beach='sand', sea_depth=12, items=[
        ('gate', 32, 8, 'main_gate'), ('b_rare', 14, 18, 'rare_lobby'), ('b_store', 48, 14, 'campus_store'), ('b_jobs', 50, 26, 'job_board'), ('b_boathouse', 12, 30, 'boathouse'), ('sign', 34, 30, 'ferry_dock'),
        ('lamp', 28, 12), ('lamp', 36, 12), ('lamp', 28, 22), ('lamp', 36, 22), ('bench', 26, 26), ('stack', 38, 30), ('cart', 26, 31), ('barrel', 40, 31), ('bike_rack', 44, 18), ('notice', 44, 28), ('boat_blue', 8, 34),
        ('board_rack', 18, 32), ('bed_pink', 10, 21), ('bed_yellow', 18, 21), ('planter_pink', 46, 16), ('planter_pink', 50, 16), ('anchor', 30, 31)],
        extras=[('jetty', 32, 9, 'ferry'), ('patch', 'plaza', 32, 28, 8, 3), ('hedge', 22, 8, 8), ('hedge', 36, 8, 8), ('scatter', 'flowers_white', 22, 14, 6, 8)]),
    dict(id='harbour', name='Port Mulligan: The Harbor', grid=(4, 4), theme='town', beach='sand', sea_depth=12, items=[
        ('b_fish', 12, 18, 'fish_market'), ('b_bar', 46, 12, 'bar'), ('b_arcade', 56, 22, 'arcade'), ('b_inn', 50, 32, 'inn'), ('sign', 34, 30, 'harbor'), ('sign', 30, 12, 'night_market'),
        ('stall_red', 20, 10), ('stall_blue', 24, 12), ('stall_teal', 28, 9), ('stall_purple', 36, 10), ('stall_yellow', 40, 12), ('net_rack', 20, 28), ('net_rack', 26, 30), ('pot', 22, 31), ('pot', 23, 30), ('pot', 18, 30),
        ('anchor', 40, 30), ('stack', 42, 28), ('barrel', 44, 30), ('barrel', 45, 29), ('crate', 16, 22), ('cart', 10, 24), ('lamp', 28, 20), ('lamp', 36, 20), ('lamp', 20, 20), ('lamp', 44, 20), ('bench', 30, 26), ('house2', 8, 10), ('house4', 56, 10)],
        extras=[('street', 32, 3), ('jetty', 32, 8, 'boats'), ('patch', 'cobble', 32, 28, 20, 3), ('patch', 'cobble', 30, 12, 13, 3)]),
    dict(id='lighthouse', name='Mulligan Point', grid=(5, 4), theme='coast', beach='rock', items=[
        ('lighthouse', 40, 22, 'lighthouse'), ('b_cottage', 32, 24), ('clothesline', 26, 26), ('well', 36, 28), ('bench', 44, 26), ('boat_red', 20, 32), ('net_rack', 24, 30), ('anchor', 30, 30), ('hay', 28, 22)],
        extras=[('patch', 'grass', 34, 24, 13, 6), ('scatter', 'flowers_yellow', 34, 24, 11, 14), ('scatter', 'tallgrass', 34, 24, 12, 20), ('scatter', 'rock', 44, 34, 8, 8)]),
]
BY_GRID = {a['grid']: a for a in AREAS}
DIRS = {'N': (0, -1), 'S': (0, 1), 'W': (-1, 0), 'E': (1, 0)}
# houses kept less deep on one map because the taller roof would stand in front of a neighbour's door (the sprite's box is too loose to tell)
DEEP_HOLD = {('harbour', 'b_inn_w'): 3}
_KEEP = []


def _keep_cells():
    """data/keep_cells.json: {map: [[x, y], ...]}, every cell the game's scripts set a figure on (the "map", x, y triples of
    academy/src, coordinates only). No house grows over one."""
    if not _KEEP:
        f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'keep_cells.json')
        _KEEP.append(json.load(open(f, encoding='utf-8')) if os.path.exists(f) else {})
    return _KEEP[0]


def exit_pos(grid, d):
    """Where the road crosses an edge; both neighbours compute the same spot."""
    c, r = grid
    if d in ('W', 'N'):
        dc, dr = DIRS[d]
        return exit_pos((c + dc, r + dr), 'E' if d == 'W' else 'S')
    n = (c * 7 + r * 13 + (3 if d == 'E' else 5)) % 10
    return int((19 + n) * SC) if d == 'E' else int((27 + n) * SC)


def scaled(A):
    """The specs are written on a 64x48 sketch grid; the real maps are SC times larger."""
    k = lambda v: int(round(v * SC))
    B = dict(A)
    B['items'] = [(it[0], k(it[1]), k(it[2])) + tuple(it[3:]) for it in A['items']]
    B['ridges'] = [k(r) for r in A.get('ridges', [])]
    B['sea_depth'] = int(A.get('sea_depth', 8) * 1.0)
    ex = []
    for f in A.get('extras', []):
        t = f[0]
        if t == 'patch':
            ex.append((t, f[1], k(f[2]), k(f[3]), f[4] * SC, f[5] * SC) + tuple(f[6:]))
        elif t in ('pond', 'pools'):
            ex.append((t, k(f[1]), k(f[2]), k(f[3]), k(f[4])))
        elif t == 'pool':
            ex.append((t, k(f[1]), k(f[2]), k(f[3]), k(f[4])))
        elif t == 'islet':
            ex.append((t, k(f[1]), k(f[2]), int(f[3] * 1.4), int(f[4] * 1.4)))
        elif t in ('gorge', 'falls'):
            ex.append((t, k(f[1]), k(f[2])))
        elif t == 'street':
            ex.append((t, k(f[1]), f[2] + 1))
        elif t == 'jetty':
            ex.append((t, k(f[1]), int(f[2] * 1.6), f[3]))
        elif t == 'hedge':
            ex.append((t, k(f[1]), k(f[2]), k(f[3])))
        elif t == 'fence':
            ex.append((t, f[1], k(f[2]), k(f[3]), k(f[4]), k(f[5]), k(f[6])))
        elif t == 'grid':
            ex.append((t, f[1], k(f[2]), k(f[3]), int(f[4] * 1.5), int(f[5] * 1.5), f[6], f[7]))
        elif t == 'ring':
            ex.append((t, f[1], k(f[2]), k(f[3]), k(f[4]), k(f[5]), int(f[6] * 1.5)))
        elif t == 'scatter':
            ex.append((t, f[1], k(f[2]), k(f[3]), k(f[4]), int(f[5] * 1.3)))
    B['extras'] = ex
    return B


_LEG = {}


def legacy_built(k, SM, D, places_pub):
    """A first map as built (kept: the wider island reads the frozen edges from it)."""
    if k not in _LEG:
        _LEG[k] = build_area(next(a for a in AREAS if a['id'] == k), SM, D, places_pub)
    return _LEG[k]


def build_area(A0, SM, D, places_pub):
    if A0.get('district') and not A0.get('_raw'):      # a district of the port laid out by hand (w4_districts); only its coast is built here
        import w4_districts
        if A0['id'] in w4_districts.LAYOUT:
            return w4_districts.build(A0, SM, D, places_pub)
    wide = 'links' in A0                               # a map of the wider island (world_plan.py): explicit exits, real tile coordinates
    idx = A0['idx'] if wide else AREAS.index(A0)
    A = dict(A0, items=list(A0.get('items', [])), extras=list(A0.get('extras', [])), ridges=list(A0.get('ridges', [])), sea_depth=A0.get('sea_depth', 8)) if wide else scaled(A0)
    h, s = vnoise(101 + idx * 7)
    th = THEMES[A['theme']]
    theme = th.get('like', A['theme'])                 # the family a theme behaves like (woods, rocks, built-up ...)
    base = TI[th['base']]
    terr = [[base] * W for _ in range(H)]
    deco = [[0] * W for _ in range(H)]
    block = [[False] * W for _ in range(H)]
    keep = [[False] * W for _ in range(H)]          # cells no scatter may touch
    objs, places = [], []
    if wide:
        exits = {d: v[0] for d, v in A0['links'].items()}
        epos = {d: v[1] for d, v in A0['links'].items()}
        seaS = set(A0.get('sea', ()))
    else:
        exits = {d: BY_GRID[(A['grid'][0] + v[0], A['grid'][1] + v[1])]['id'] for d, v in DIRS.items() if (A['grid'][0] + v[0], A['grid'][1] + v[1]) in BY_GRID}
        epos = {d: exit_pos(A['grid'], d) for d in exits}
        seaS = set(d for d in DIRS if d not in exits)
    sea_d = A0.get('sea_d', {})

    def inb(x, y):
        return 0 <= x < W and 0 <= y < H

    def water(x, y):
        return terr[y][x] < 2

    def plan_of(name):
        """A house that was made deeper after the maps were laid out (b3_buildings.depth_of): everything here is still PLANNED
        with its first, shallow footprint (cells, door, turning, lanes), so every door stays on its cell; the house itself then
        stands with its front where it always stood and its new depth behind it (put). None for every other piece."""
        e = m3.EXTRA.get(name)
        return e.get('plan') if e else None

    def height_of(name):
        pl = plan_of(name)
        return pl['h'] if pl else SM[name][3]

    def cells_of(name, tx, ty):
        """Ground cells a piece stands on; pieces turned 45 degrees cover the cells inside their slanted footprint."""
        m = SM[name]
        e = m3.EXTRA.get(name)
        pl = e.get('plan') if e else None
        if pl:
            e, m = dict(e, poly=pl['poly']), m[:4] + [pl['foot'][0], pl['foot'][1]] + m[6:]
        if e and e['dir'] % 2:
            ax, ay = tx * 16 + 8, ty * 16 + 16
            P = [(ax + px, ay + py) for px, py in e['poly']]
            out = []
            for yy in range(int(min(p[1] for p in P)) // 16 - 1, ty + 2):
                for xx in range(int(min(p[0] for p in P)) // 16 - 1, int(max(p[0] for p in P)) // 16 + 2):
                    cx_, cy_ = xx * 16 + 8, yy * 16 + 8
                    ds = []
                    for i in range(4):
                        ex_, ey_ = P[(i + 1) % 4][0] - P[i][0], P[(i + 1) % 4][1] - P[i][1]
                        ds.append((ex_ * (cy_ - P[i][1]) - ey_ * (cx_ - P[i][0])) / (math.hypot(ex_, ey_) or 1))
                    if all(v >= -3 for v in ds) or all(v <= 3 for v in ds):
                        out.append((xx, yy))
            return out
        fw, fd = max(1, m[4]), max(1, m[5])
        return [(xx, yy) for yy in range(ty - fd + 1, ty + 1) for xx in range(tx - (fw - 1) // 2, tx - (fw - 1) // 2 + fw)]

    def cells_deep(name, tx, ty):
        """The cells a deepened house covers BEHIND its planned footprint (see plan_of), nearest row first."""
        e = m3.EXTRA[name]
        pl, k = e['plan'], e['dir']
        old = cells_of(name, tx, ty)
        seen = set(old)
        if k % 2 == 0:                                     # straight: whole rows of cells behind the old back wall
            n = SM[name][5 if k in (0, 4) else 4] - pl['foot'][1 if k in (0, 4) else 0]
            xs, ys = [c[0] for c in old], [c[1] for c in old]
            out = []
            for i in range(1, n + 1):
                if k == 0:
                    out += [(x, min(ys) - i) for x in range(min(xs), max(xs) + 1)]
                elif k == 4:
                    out += [(x, max(ys) + i) for x in range(min(xs), max(xs) + 1)]
                elif k == 2:
                    out += [(max(xs) + i, y) for y in range(min(ys), max(ys) + 1)]
                else:
                    out += [(min(xs) - i, y) for y in range(min(ys), max(ys) + 1)]
            return out
        ax, ay = tx * 16 + 8 + pl['shift'][0], ty * 16 + 16 + pl['shift'][1]
        P = [(ax + px, ay + py) for px, py in e['poly']]
        P0 = [(tx * 16 + 8 + px, ty * 16 + 16 + py) for px, py in pl['poly']]
        bm, fm = ((P0[0][0] + P0[1][0]) / 2.0, (P0[0][1] + P0[1][1]) / 2.0), ((P0[2][0] + P0[3][0]) / 2.0, (P0[2][1] + P0[3][1]) / 2.0)
        bl = math.hypot(bm[0] - fm[0], bm[1] - fm[1]) or 1.0
        bn = ((bm[0] - fm[0]) / bl, (bm[1] - fm[1]) / bl)   # the way the house grows: out of its old back wall
        out = []
        for yy in range(int(min(p[1] for p in P)) // 16 - 1, int(max(p[1] for p in P)) // 16 + 2):
            for xx in range(int(min(p[0] for p in P)) // 16 - 1, int(max(p[0] for p in P)) // 16 + 2):
                cx_, cy_ = xx * 16 + 8, yy * 16 + 8
                ds = []
                for i in range(4):
                    ex_, ey_ = P[(i + 1) % 4][0] - P[i][0], P[(i + 1) % 4][1] - P[i][1]
                    ds.append((ex_ * (cy_ - P[i][1]) - ey_ * (cx_ - P[i][0])) / (math.hypot(ex_, ey_) or 1))
                if (all(v >= -3 for v in ds) or all(v <= 3 for v in ds)) and (xx, yy) not in seen and (cx_ - bm[0]) * bn[0] + (cy_ - bm[1]) * bn[1] > -8:
                    out.append((xx, yy))               # ... and only cells behind the old back wall, never beside the front
        dc = door_of(name, tx, ty)                         # never the door's own cell nor the one before it
        return [c for c in out if c not in ((dc[0], dc[1]), (dc[0] - dc[2], dc[1] - dc[3]))]

    def door_of(name, tx, ty):
        """(cell to stand on, direction to walk) for the door in the middle of a piece's front."""
        m = SM[name]
        e = m3.EXTRA.get(name)
        pl = e.get('plan') if e else None
        if pl:
            e, m = dict(e, poly=pl['poly']), m[:4] + [pl['foot'][0], pl['foot'][1]] + m[6:]
        k = e['dir'] if e else 0
        fw, fd = max(1, m[4]), max(1, m[5])
        x0 = tx - (fw - 1) // 2
        # also the door's own spot on the ground in pixels: the engine opens the door when the player is close to it
        if k == 0:
            return (tx, ty + 1, 0, -1, tx * 16 + 8, ty * 16 + 16)
        if k == 4:
            return (x0 + fw // 2, ty - fd, 0, 1, (x0 + fw // 2) * 16 + 8, (ty - fd + 1) * 16)
        if k == 2:
            return (x0 - 1, ty - fd // 2, 1, 0, x0 * 16, (ty - fd // 2) * 16 + 8)
        if k == 6:
            return (x0 + fw, ty - fd // 2, -1, 0, (x0 + fw) * 16, (ty - fd // 2) * 16 + 8)
        ax, ay = tx * 16 + 8, ty * 16 + 16
        P = [(ax + px, ay + py) for px, py in e['poly']]
        mx_, my_ = (P[2][0] + P[3][0]) / 2.0, (P[2][1] + P[3][1]) / 2.0
        th_ = k * math.pi / 4
        nx_, ny_ = -math.sin(th_), math.cos(th_)
        return (int((mx_ + nx_ * 14) // 16), int((my_ + ny_ * 14) // 16), -1 if nx_ > 0 else 1, -1 if ny_ > 0 else 1, int(round(mx_)), int(round(my_)))

    benches = []
    deep_houses = []

    def put(name, tx, ty, blockit=True):
        if name == 'bench':                               # benches keep their distance and face the path beside them
            if any(abs(bx - tx) < 5 and abs(by - ty) < 4 for bx, by in benches):
                return
            benches.append((tx, ty))
            try:
                pe = any(inb(tx + d_, ty) and path[ty][tx + d_] for d_ in (2, 3))
                pw = any(inb(tx - d_, ty) and path[ty][tx - d_] for d_ in (1, 2))
                ps = any(inb(tx, ty + d_) and path[ty + d_][tx] for d_ in (1, 2))
            except NameError:
                pe = pw = ps = False
            nm = 'bench' if ps or pe == pw else ('bench_e' if pe else 'bench_w')
            if nm != 'bench' and nm in SM and fits(nm, tx, ty):
                name = nm
        elif name in ('crate', 'stack', 'cart') and name + '_w' in SM:      # loose things stand any way round
            hv = int(s(tx * 7.3 + 3, ty * 5.1) * 1000)
            nm = name + '_' + m3.DIRS[hv % 8]
            if nm in SM and fits(nm, tx, ty):
                name = nm
        m = SM[name]
        if name == 'lamp' and 'lamp_glow' in SM:             # its pool of light (shown in the evening and at night)
            objs.append(('lamp_glow', tx * 16 + 8, ty * 16 + 36))
        pl = plan_of(name)
        # A low piece on an EVEN number of cells (bench, log, boat, big rock: two cells) stands on the cells tx .. tx + fw - 1
        # (cells_of), whose middle is the cell boundary, not the middle of cell tx: drawn at the cell's middle it stood half a
        # cell left of its own collision (one walked into its left end, and bumped into nothing at its right). Its picture
        # goes where its cells are. Houses keep their place: their door is planned on the middle of cell tx (door_of).
        ev_ = 8 if (not pl and m[4] and m[4] % 2 == 0 and m[4] <= 4 and not m[6] and not m[7] and m[3] <= 64
                    and not (m3.EXTRA.get(name) and m3.EXTRA[name]['dir'] % 2) and not name.startswith(('bungalow', 'house', 'b_'))) else 0
        objs.append((name, tx * 16 + 8 + ev_ + (pl['shift'][0] if pl else 0), ty * 16 + 16 + (pl['shift'][1] if pl else 0)))
        for xx, yy in cells_of(name, tx, ty):
            if inb(xx, yy):
                keep[yy][xx] = True
                if blockit and m[4]:
                    block[yy][xx] = True
        if pl and blockit and m[4]:                        # its new depth takes its cells when the map is finished (deepen)
            deep_houses.append((name, tx, ty))

    def fits(name, tx, ty, margin=0):
        for cx_, cy_ in cells_of(name, tx, ty):
            for yy in range(cy_ - margin, cy_ + margin + 1):
                for xx in range(cx_ - margin, cx_ + margin + 1):
                    if not inb(xx, yy) or block[yy][xx] or keep[yy][xx] or water(xx, yy) or deco[yy][xx]:
                        return False
        return True

    def patch(t, cx, cy, rx, ry, under=False, noise=1.0):
        for y in range(int(cy - ry - 2), int(cy + ry + 3)):
            for x in range(int(cx - rx - 2), int(cx + rx + 3)):
                if inb(x, y) and not water(x, y) and ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 + (s(x / 3.0, y / 3.0) - 0.5) * 0.5 * noise:
                    if under and terr[y][x] != base:
                        continue
                    terr[y][x] = TI[t]

    # ── 1. the sea on every edge without a neighbour
    depth = A['sea_depth']
    bt = TI[A.get('beach', 'sand')]
    # The maps of the wider island take their shore from ONE picture of the island's water in world coordinates
    # (w4_water): it runs through from map to map and meets the frozen first maps at exactly their cells.
    WF = RV = None
    riv = [[False] * W for _ in range(H)]
    if wide:
        import w4_water
        WF = w4_water.field(A['id'], SM, lambda k_: legacy_built(k_, SM, D, places_pub))
        RV = w4_water.rivers(A['id'])
        for y in range(H):
            for x in range(W):
                f_ = WF['F'][y][x]
                if f_ < -4:
                    terr[y][x] = TI['deep']
                elif f_ < 0:
                    terr[y][x] = TI['sea']
                elif WF['cliff'][y][x]:
                    if f_ < 2.3:
                        terr[y][x] = TI['rock']
                elif f_ < WF['beach'][y][x]:
                    terr[y][x] = bt if (bt != TI['rock'] or s(x / 4.0, y / 4.0) > 0.3) else TI['sand']
        for (x, y), c_ in RV['cells'].items():             # rivers, gorges, their gravel bars and islands
            if c_ in 'wd':
                terr[y][x] = TI['deep'] if c_ == 'd' else TI['sea']
                keep[y][x] = True
                riv[y][x] = c_
            elif c_ == 'i':
                terr[y][x] = TI['sand']
                keep[y][x] = True
            elif c_ == 'r':
                terr[y][x] = TI['rock']
                keep[y][x] = True
            elif terr[y][x] >= 2:
                terr[y][x] = TI['sand']
        for x, y in RV['falls']:                           # a step in the stream bed
            deco[y][x] = D['fall0']
            block[y][x] = True
        for d_ in exits:                                   # a plank causeway where the road to the next map crosses a sound
            if (A['id'], exits[d_]) in w4_water.BRIDGED or (exits[d_], A['id']) in w4_water.BRIDGED:
                for q_ in (0, 1):
                    j_ = 0
                    while j_ < 20:
                        x, y = {'N': (epos[d_] + q_, j_), 'S': (epos[d_] + q_, H - 1 - j_), 'W': (j_, epos[d_] + q_), 'E': (W - 1 - j_, epos[d_] + q_)}[d_]
                        if terr[y][x] >= 2 and j_ > 2:
                            break
                        terr[y][x] = TI['plank']
                        keep[y][x] = True
                        j_ += 1
    for y in range(H if not wide else 0):
        for x in range(W):
            dsea = 99
            n = (s(x / 7.0, y / 7.0) - 0.5) * 5
            if 'N' in seaS:
                dsea = min(dsea, y - (sea_d.get('N', depth) + n))
            if 'S' in seaS:
                dsea = min(dsea, (H - 1 - y) - (sea_d.get('S', depth) + n))
            if 'W' in seaS:
                dsea = min(dsea, x - (sea_d.get('W', depth) + n))
            if 'E' in seaS:
                dsea = min(dsea, (W - 1 - x) - (sea_d.get('E', depth) + n))
            if dsea < -4:
                terr[y][x] = TI['deep']
            elif dsea < 0:
                terr[y][x] = TI['sea']
            elif dsea < 4:
                terr[y][x] = bt if (bt != TI['rock'] or s(x / 4.0, y / 4.0) > 0.3) else TI['sand']
    # ── 2. authored ground and water features
    feats = A.get('extras', [])
    for f in feats:
        k = f[0]
        if k == 'patch':
            patch(*f[1:])
        elif k == 'pond':
            _, cx, cy, rx, ry = f
            for y in range(cy - ry - 1, cy + ry + 2):
                for x in range(cx - rx - 1, cx + rx + 2):
                    if inb(x, y) and ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 + (s(x / 2.5, y / 2.5) - 0.5) * 0.5:
                        terr[y][x] = TI['sea']
                        keep[y][x] = True
        elif k == 'pool':
            _, x0, y0, w, hh = f
            for y in range(y0 - 1, y0 + hh + 1):
                for x in range(x0 - 1, x0 + w + 1):
                    terr[y][x] = TI['sea'] if (x0 <= x < x0 + w and y0 <= y < y0 + hh) else TI['plaza']
                    keep[y][x] = True
        elif k == 'pools':
            _, cx, cy, rx, ry = f
            patch('rock', cx, cy, rx + 2, ry + 2)
            for i in range(9):
                px, py = int(cx + (h(i, 1) - 0.5) * 2 * rx), int(cy + (h(i, 2) - 0.5) * 2 * ry)
                for dx in range(2 + i % 2):
                    for dy in range(1 + i % 2):
                        if inb(px + dx, py + dy):
                            terr[py + dy][px + dx] = TI['sea']
                            keep[py + dy][px + dx] = True
        elif k == 'islet':
            _, cx, cy, rx, ry = f
            for y in range(cy - ry, cy + ry + 1):
                for x in range(cx - rx, cx + rx + 1):
                    if inb(x, y) and ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1:
                        terr[y][x] = TI['rock'] if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 0.5 else TI['sand']
            put('rock_big', cx, cy)
            put('palm0', cx + 2, cy + 1)
        elif k == 'gorge':
            _, gx, by = f
            for y in range(H):
                cx = gx + int(2.5 * math.sin(y / 6.0))
                for x in range(cx - 2, cx + 2):
                    if abs(y - by) <= 0:
                        continue
                    terr[y][x] = TI['deep'] if abs(y - by) > 1 else terr[y][x]
                    keep[y][x] = True
                for x in (cx - 3, cx + 2):
                    if abs(y - by) > 1:
                        terr[y][x] = TI['rock']
                        keep[y][x] = True
            cx = gx + int(2.5 * math.sin(by / 6.0))
            for x in range(cx - 4, cx + 4):
                for y in (by - 1, by, by + 1):
                    terr[y][x] = TI['plank'] if y == by or cx - 3 <= x < cx + 3 and y == by else terr[y][x]
            for y in (by - 1, by + 1):
                for x in range(cx - 2, cx + 2):
                    terr[y][x] = TI['deep']
            A['_bridge'] = (cx - 3, by, cx + 2)
        elif k == 'falls':
            _, fx, fy = f
            for y in range(fy, fy + 5):
                for x in range(fx - 5, fx + 6):
                    block[y][x] = True
                    keep[y][x] = True
                    terr[y][x] = TI['rock']
                    deco[y][x] = D['fall0'] if abs(x - fx) <= 1 else D['cliff_top%d' % (x % 2)] if y == fy else D['cliff_base%d' % (x % 2)] if y == fy + 4 else D['cliff_mid%d' % (x % 2)]
            for y in range(fy + 5, fy + 11):
                for x in range(fx - 6, fx + 7):
                    if ((x - fx) / 6.0) ** 2 + ((y - fy - 7.5) / 3.2) ** 2 <= 1 + (s(x / 2.0, y / 2.0) - 0.5) * 0.5:
                        terr[y][x] = TI['sea']
                        keep[y][x] = True
            for i, (dx, dy) in enumerate(((-7, 6), (7, 7), (-5, 11), (6, 11), (0, 12))):
                put('rock' if i % 2 else 'fern', fx + dx, fy + dy, blockit=i % 2 == 1)
        elif k == 'street':
            _, sx, half = f
            for y in range(H):
                for x in range(sx - half, sx + half + 1):
                    if not water(x, y):
                        terr[y][x] = TI['cobble']
        elif k == 'jetty':
            _, jx, ln, what = f
            y0 = next(y for y in range(H // 2, H) if water(jx, y))
            for y in range(y0 - 2, min(H - 2, y0 + ln)):
                for x in (jx - 1, jx, jx + 1, jx + 2):
                    terr[y][x] = TI['plank']
                    keep[y][x] = True
            A['_jetty'] = (jx, y0 - 3)
            if what == 'ferry':
                fy = min(H - 2, y0 + ln)                     # alongside the jetty, the whole ship in view
                # her bow lies at the jetty and the gangway's end on its planks (big._gangway; round 7: there was open water between them)
                objs.append(('ferry', (jx - 1) * 16 + 3 - (SM['ferry'][2] - SM['ferry'][8]), fy * 16))
                for x in range(jx - 23, jx - 1):
                    for y in range(fy - 9, fy):
                        if inb(x, y):
                            keep[y][x] = True
            else:
                for i, (dx, dy, c) in enumerate(((-6, 2, 'red'), (6, 3, 'blue'), (-10, 7, 'teal'), (9, 8, 'red'), (-5, 11, 'blue'), (7, 12, 'teal'))):
                    objs.append(('boat_' + c + ('', '_sw', '_w', '_se', '_e', '_n')[i] if 'boat_' + c + '_w' in SM else 'boat_' + c, (jx + dx) * 16, (y0 + dy) * 16))
    preroad, crossings = [], []
    for f in feats:
        k = f[0]
        if k == 'land':                                    # water becomes ground: moles, spits, sandbars
            _, t, cx, cy, rx, ry = f[:6]
            for y in range(int(cy - ry - 2), int(cy + ry + 3)):
                for x in range(int(cx - rx - 2), int(cx + rx + 3)):
                    if inb(x, y) and ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 + (s(x / 3.0, y / 3.0) - 0.5) * 0.4 * (f[6] if len(f) > 6 else 1):
                        terr[y][x] = TI[t]
        elif k == 'bay':                                   # the sea cuts into the land; the shore pass lays its beach
            _, cx, cy, rx, ry = f[:5]
            for y in range(int(cy - ry - 2), int(cy + ry + 3)):
                for x in range(int(cx - rx - 2), int(cx + rx + 3)):
                    if inb(x, y):
                        q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 - (s(x / 3.0, y / 3.0) - 0.5) * 0.45
                        if q <= 0.55:
                            terr[y][x] = TI['deep']
                        elif q <= 1:
                            terr[y][x] = TI['sea']
                        elif q <= 1.5 and terr[y][x] >= 2 and len(f) > 5:
                            terr[y][x] = TI[f[5]]
                        if q <= 1:
                            keep[y][x] = True
        elif k == 'river' and not wide:                    # a stream along a polyline (the wider island's rivers: w4_water)
            _, pts, hw = f[:3]
            for (ax_, ay_), (bx_, by_) in zip(pts, pts[1:]):
                n_ = int(max(abs(bx_ - ax_), abs(by_ - ay_)) * 2) + 1
                seg_ = math.hypot(bx_ - ax_, by_ - ay_) or 1.0
                for i in range(n_ + 1):
                    px_, py_ = ax_ + (bx_ - ax_) * i / n_, ay_ + (by_ - ay_) * i / n_
                    px_ += (s(py_ / 5.0 + 7, px_ / 9.0) - 0.5) * 2.2
                    if wide:                               # a real bend in every reach (none at its two ends, where bridges and the next map join), pools and narrows
                        bend_ = math.sin(math.pi * i / n_) * (s(ax_ * 0.37 + 3, ay_ * 0.37) - 0.5) * min(7.0, seg_ * 0.5)
                        px_ += -(by_ - ay_) / seg_ * bend_
                        py_ += (bx_ - ax_) / seg_ * bend_
                    r_ = hw + (s(px_ / 4.0, py_ / 4.0 + 30) - 0.5) * (0.9 if not wide else 1.9) + (0.9 * math.sin(math.pi * i / n_) ** 2 * (s(ax_ + 9, by_) - 0.3) if wide else 0)
                    if wide and s(px_ / 3.0 + 60, py_ / 3.0) > 0.66:   # gravel bars on the banks
                        for y in range(int(py_ - r_ - 2), int(py_ + r_ + 3)):
                            for x in range(int(px_ - r_ - 2), int(px_ + r_ + 3)):
                                if inb(x, y) and terr[y][x] >= 2 and not keep[y][x] and (x + 0.5 - px_) ** 2 + (y + 0.5 - py_) ** 2 <= (r_ + 1.2) ** 2:
                                    terr[y][x] = TI['sand']
                    for y in range(int(py_ - r_ - 1), int(py_ + r_ + 2)):
                        for x in range(int(px_ - r_ - 1), int(px_ + r_ + 2)):
                            if inb(x, y) and (x + 0.5 - px_) ** 2 + (y + 0.5 - py_) ** 2 <= r_ * r_ + 0.3:
                                terr[y][x] = TI['sea']
                                keep[y][x] = True
        elif k == 'lava':                                  # an open vein of lava in a rim of bare rock
            _, cx, cy, rx, ry = f[:5]
            for y in range(int(cy - ry - 2), int(cy + ry + 3)):
                for x in range(int(cx - rx - 2), int(cx + rx + 3)):
                    if inb(x, y) and not water(x, y):
                        q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 - (s(x / 2.5, y / 2.5) - 0.5) * 0.7
                        if q <= 1:
                            deco[y][x] = D['lava0']
                            block[y][x] = True
                            keep[y][x] = True
                            terr[y][x] = TI['rock']
                        elif q <= 1.9:
                            terr[y][x] = TI['rock']
            if 'lava_e1' in D:                             # the rim of the vein: rock reaching into the glow (still tiles; the middle keeps flowing)
                LV = set(D.get('lava_e%d' % m_) for m_ in range(1, 16)) | {D['lava0']}
                for y in range(int(cy - ry - 2), int(cy + ry + 3)):
                    for x in range(int(cx - rx - 2), int(cx + rx + 3)):
                        if inb(x, y) and deco[y][x] in LV:
                            m_ = sum(b_ for b_, (dx_, dy_) in ((1, (0, -1)), (2, (1, 0)), (4, (0, 1)), (8, (-1, 0))) if not inb(x + dx_, y + dy_) or deco[y + dy_][x + dx_] not in LV)
                            deco[y][x] = D['lava_e%d' % m_] if m_ else D['lava0']
        elif k == 'rect':                                  # a paved court or a yard
            _, t, x0, y0, w_, h_ = f[:6]
            for y in range(y0, y0 + h_):
                for x in range(x0, x0 + w_):
                    if inb(x, y) and not water(x, y):
                        terr[y][x] = TI[t]
    for f in feats:
        k = f[0]
        if k == 'cross':                                   # a bridge or a causeway: walkable cells over the water, a road end on each bank
            _, x0, y0, x1, y1, t = f[:6]
            wd = f[6] if len(f) > 6 else 2
            hz = y0 == y1
            for i in range((x1 - x0 if hz else y1 - y0) + 1):
                for j in range(wd):
                    x, y = (x0 + i, y0 + j) if hz else (x0 + j, y0 + i)
                    if inb(x, y):
                        terr[y][x] = TI[t]
                        keep[y][x] = True
            crossings.append(((x0 - 1, y0), (x1 + 1, y0)) if hz else ((x0, y0 - 1), (x0, y1 + 1)))
        elif k == 'road':                                  # an authored road: the trails are laid over it and follow it
            _, pts, half, t = f[:4]
            for (ax_, ay_), (bx_, by_) in zip(pts, pts[1:]):
                n_ = max(abs(bx_ - ax_), abs(by_ - ay_)) + 1
                for i in range(n_ + 1):
                    px_, py_ = int(round(ax_ + (bx_ - ax_) * i / n_)), int(round(ay_ + (by_ - ay_) * i / n_))
                    for y in range(py_ - half, py_ + half + 1):
                        for x in range(px_ - half, px_ + half + 1):
                            if inb(x, y) and not water(x, y):
                                if t:
                                    terr[y][x] = TI[t]
                                preroad.append((x, y))
    if theme == 'ash':                                # the cinder field is broken up by slabs of bare rock and scree
        for y in range(H):
            for x in range(W):
                if terr[y][x] == base and not keep[y][x]:
                    n_ = s(x / 6.0 + 40, y / 5.0 + 7) * 0.65 + s(x / 2.5 + 3, y / 2.5 + 90) * 0.35
                    if n_ > 0.62:
                        terr[y][x] = TI['bank']
    # ── 3. terraces: a cliff line across the map, two tiles high. It runs straight for a while, then turns 45 degrees
    #       up or down for a few tiles, so the wall faces south, south-west and south-east.
    cliff = [[False] * W for _ in range(H)]
    diag = [[False] * W for _ in range(H)]
    ridges = []                                           # per ridge: {x: row of the upper face tile}
    for ri, ry in enumerate(A.get('ridges', [])):
        rg = random.Random(idx * 53 + ri * 17 + 1)
        ys, yv = [], 0
        while len(ys) < W:
            ys += [yv] * rg.randint(4, 9)
            dd = rg.choice((-1, 1))
            if abs(yv + dd * 3) > 3:
                dd = -dd
            for _ in range(rg.randint(2, 3)):
                yv += dd
                ys.append(yv)
        col = {}
        for x in range(W):
            y0 = ry + ys[x]
            if all(inb(x, y0 + i) and not water(x, y0 + i) and not block[y0 + i][x] for i in (-1, 0, 1)):
                col[x] = y0
        ridges.append(col)

    def ridge_cells(col, x):
        """Blocked cells of one ridge column: the two face tiles, plus the tile above where the lip runs slanted."""
        y0 = col[x]
        sl = col.get(x - 1) == y0 - 1 or col.get(x + 1) == y0 - 1
        return [(x, y0), (x, y0 + 1)] + ([(x, y0 - 1)] if sl else [])
    for col in ridges:
        for x in col:
            for cx_, cy_ in ridge_cells(col, x):
                cliff[cy_][cx_] = True
                block[cy_][cx_] = True
                keep[cy_][cx_] = True
                diag[cy_][cx_] = cy_ == col[x] - 1

    def paint_ridges():
        for col in ridges:
            for x, y0 in col.items():
                if stairs_at.get((id(col), x)):
                    continue
                if col.get(x - 1) == y0 - 1:
                    sd = 'l'
                elif col.get(x + 1) == y0 - 1:
                    sd = 'r'
                else:
                    sd = None
                if sd:
                    for i, pt in enumerate('abc'):
                        deco[y0 - 1 + i][x] = D['cliff_d%s_%s' % (pt, sd)]
                else:
                    deco[y0][x] = D['cliff_top%d' % (x % 2)]
                    deco[y0 + 1][x] = D['cliff_base%d' % (x % 2)]
    stairs_at = {}

    mtop = set()

    def mesa(x0, top, w, h, d, topt, seed=0, level=0):
        """Raised ground with eight sides: faces to the south, south-west and south-east, rims on the other five.
        The corners are cut unevenly, and a big enough top carries a second, smaller level set back to the north,
        then loose rock and spires, so a rock mass steps up instead of ending in one flat table. The top is laid
        with its own tiles (not terrain), so every edge and slanted corner is drawn exactly."""
        mg = random.Random(idx * 71 + x0 * 13 + top * 7 + seed + level)
        d = max(0, min(d, (w - 3) // 2, (h - 1) // 2))
        mat = 'rock' if topt == TI['rock'] else 'meadow'
        dl, dr = max(1, d - mg.randint(0, 1)) if d else 0, max(1, d - mg.randint(0, 1)) if d else 0
        tl, tr = mg.randint(0, d), mg.randint(0, d)
        if level:
            tl = tr = 0                                  # an upper level's back corners would open onto the level below
        cb = lambda i: max(0, dl - i, dr - (w - 1 - i))
        ct = lambda i: max(0, tl - 1 - i, tr - 1 - (w - 1 - i))
        for i in range(w):
            x = x0 + i
            yt, yb = top + ct(i), top + h - 1 - cb(i)
            sd = 'l' if 0 < i <= dl else 'r' if w - 1 - dr <= i < w - 1 else None
            for y in range(yt, yb + 3):
                if not inb(x, y):
                    continue
                block[y][x] = True
                keep[y][x] = True
                par = '%d%d' % (x % 2, y % 2)
                if y <= yb:
                    mtop.add((x, y))
                    if y == yt and (i < tl or i > w - 1 - tr):
                        deco[y][x] = D['md_%s_%s_%s' % (mat, par, 'nw' if i < tl else 'ne')]
                    elif y == yb and sd:
                        deco[y][x] = D['mf_%s_%s_%s' % (mat, par, sd)]
                    else:
                        sides = ('n' if y == yt else '') + ('w' if i == 0 else '') + ('e' if i == w - 1 else '')
                        deco[y][x] = D['mt_%s_%s_%s' % (mat, par, sides or 'o')]
                else:
                    j = y - yb
                    if sd:
                        deco[y][x] = D['mc_%s_%s_%s' % (mat, par, sd)] if j == 2 and level else D['cliff_d%s_%s' % ('abc'[j], sd)]
                    else:
                        end = 'l' if i == 0 else 'r' if i == w - 1 else None
                        part = 'top' if j == 1 else 'base'
                        if end and part == 'base' and level:
                            deco[y][x] = D['me_%s_%s_%s' % (mat, par, end)]
                        else:
                            deco[y][x] = D['cliff_%s%d%s' % (part, x % 2, '_' + end if end else '')]
        if level < 2 and w >= 7 and h >= 6 and topt == TI['rock']:                 # the next level up
            w2 = w - mg.randint(3, 5)
            h2 = h - 3 - (1 if h >= 8 and mg.random() < 0.5 else 0)
            if w2 >= 4 and h2 >= 2:
                mesa(x0 + mg.randint(1, w - w2 - 1), top, w2, h2, min(d, (w2 - 2) // 2, (h2 - 1) // 2 if h2 > 2 else 0), topt, seed, level + 1)
        if level == 0 and topt == TI['rock']:               # spires and loose blocks on the ledges
            for _ in range(max(2, w // 3)):
                i = mg.randint(1, w - 2)
                x = x0 + i
                y = top + h - 1 - cb(i) - mg.randint(0, 1)
                if (x, y) in mtop and (x, y + 1) in mtop and (x - 1, y) in mtop and (x + 1, y) in mtop:
                    objs.append((mg.choice(('basalt', 'rock2', 'shard_big', 'rock3', 'basalt')), x * 16 + 8, y * 16 + 16))
    # ── 4. landmarks and props
    A['items'] = [(it[0], it[1], max(it[2], min(H - 6, (height_of(it[0]) + 15) // 16 - 1)) if SM[it[0]][4] >= 3 else (H - 14 if it[0] == 'arena' else it[2])) + tuple(it[3:]) for it in A['items']]
    # buildings do not all face south: where there is room, some are turned to another of the eight directions
    ro = random.Random(idx * 977 + 5)
    special = ('crater_glass', 'arena', 'gate', 'cave')
    foot0 = {}
    for i_, it in enumerate(A['items']):
        if it[0] not in special:
            cs = set(cells_of(it[0], it[1], it[2]))
            if SM[it[0]][7]:
                cs.add(door_of(it[0], it[1], it[2])[:2])
            foot0[i_] = cs
    turned = []
    for i_, it in enumerate(A['items']):
        name, x, y = it[0], it[1], it[2]
        hasdoor = SM[name][7]
        if name not in special and name != 'spectral' and name + ('_sw' if wide else '_w') in SM and (hasdoor or name.startswith('house') or name == 'b_cottage') and ro.random() < A0.get('turn', 0.6):
            others = set()
            for j_, cs in foot0.items():
                if j_ != i_:
                    others |= cs
            for k in ro.sample([1, 7, 2, 6, 1, 7] + ([] if hasdoor else [4, 3, 5]), 4):
                nm = name + '_' + m3.DIRS[k]
                if nm not in SM:
                    continue
                cs = cells_of(nm, x, y)
                need = set((cx_ + ddx, cy_ + ddy) for cx_, cy_ in cs for ddx in (-1, 0, 1) for ddy in (-1, 0, 1))
                dc = door_of(nm, x, y)
                need.add((dc[0], dc[1]))
                need.add((dc[0] - dc[2], dc[1] - dc[3]))
                if y * 16 + 16 - height_of(nm) < 0:
                    continue
                if all(3 <= cx_ < W - 3 and 3 <= cy_ < H - 3 and not block[cy_][cx_] and not keep[cy_][cx_] and not water(cx_, cy_) and not deco[cy_][cx_] and (cx_, cy_) not in others for cx_, cy_ in need):
                    it = (nm,) + tuple(it[1:])
                    foot0[i_] = set(cs) | {(dc[0], dc[1])}
                    break
        turned.append(it)
    A['items'] = turned
    for it in A['items']:
        name, x, y = it[0], it[1], it[2]
        if name == 'crater_glass':
            objs.append((name, x * 16 + 8, y * 16 + 72))
            for yy in range(y - 5, y + 6):
                for xx in range(x - 8, x + 9):
                    keep[yy][xx] = True
                    block[yy][xx] = ((xx - x) / 7.2) ** 2 + ((yy - y) / 4.0) ** 2 <= 1
        elif name == 'arena':
            objs.append((name, x * 16 + 8, y * 16 + 16))
            for yy in range(y - 29, y + 1):
                for xx in range(x - 20, x + 21):
                    if inb(xx, yy):
                        ins = ((xx - x) / 20.3) ** 2 + ((yy - (y - 15.5)) / 15.2) ** 2 <= 1
                        keep[yy][xx] = keep[yy][xx] or ins or yy > y - 16 and abs(xx - x) <= 20
                        block[yy][xx] = block[yy][xx] or ins or (yy > y - 16 and yy <= y - 1 and ((xx - x) / 20.3) ** 2 + ((yy - 4 - (y - 15.5)) / 15.2) ** 2 <= 1)
            block[y][x] = True
        elif name == 'cave':                               # a mouth in the south face of a rock outcrop
            mesa(x - 7, y - 10, 15, 9, 2, TI['rock'])
            for i in range(6):
                deco[y - 1 + i // 3][x - 1 + i % 3] = D['cave_m%d' % i]
        elif name == 'gate':
            objs.append((name, x * 16 + 8, y * 16 + 16))
            for dx in range(-5, 6):
                block[y][x + dx] = abs(dx) >= 3
                keep[y][x + dx] = True
        else:
            put(name, x, y)
        if len(it) > 3:
            pid = it[3]
            dc_ = door_of(name, x, y) if name not in special and SM[name][7] else (x, y + 1)
            places.append({'id': pid, 'name': A0['pl'][pid][0] if pid in A0.get('pl', {}) else places_pub[pid]['n'], 'x': dc_[0], 'y': dc_[1]})
    auto_doors, signs_out = [], []
    for f in feats:
        if f[0] == 'houses':                               # a row of houses facing south; the ones with a door can be entered
            _, y, xs, names = f[:4]
            for i, x in enumerate(xs):
                nm_ = names[i % len(names)]
                if fits(nm_, x, y):
                    put(nm_, x, y)
                    if SM[nm_][7]:
                        auto_doors.append((nm_, x, y))
        elif f[0] == 'field':                              # a tilled field: rows of a crop, a fence with a gap in the south side
            _, x0, y0, w_, h_, crop = f[:6]
            fen = f[6] if len(f) > 6 else 'fence'
            for y in range(y0, y0 + h_):
                for x in range(x0, x0 + w_):
                    if inb(x, y) and not water(x, y) and not block[y][x]:
                        terr[y][x] = TI['dirt']
                        keep[y][x] = True
                        if crop and (y - y0) % 2 == 0 and not deco[y][x]:
                            objs.append((crop[(y - y0) // 2 % len(crop)] if isinstance(crop, (list, tuple)) else crop, x * 16 + 8, y * 16 + 16))
            if fen:
                for x in range(x0 - 1, x0 + w_ + 1):
                    for y in (y0 - 1, y0 + h_):
                        if not (y == y0 + h_ and abs(x - (x0 + w_ // 2)) <= 1) and fits(fen, x, y):
                            put(fen, x, y)
                for y in range(y0, y0 + h_):
                    for x in (x0 - 1, x0 + w_):
                        if fits(fen, x, y):
                            put(fen, x, y)
        elif f[0] == 'line':                               # things in a row: a wall, a fence, a line of posts (every `gap`-th left open)
            _, name, x0, y0, x1, y1 = f[:6]
            gap = f[6] if len(f) > 6 else 0
            n_ = max(abs(x1 - x0), abs(y1 - y0))
            for i in range(n_ + 1):
                x, y = int(round(x0 + (x1 - x0) * i / max(1, n_))), int(round(y0 + (y1 - y0) * i / max(1, n_)))
                if not (gap and i % gap == gap // 2) and fits(name, x, y):
                    put(name, x, y)
    for sg in A0.get('signs', ()):                         # signposts with their own lettering
        x, y, txt = sg[:3]
        nm_ = sg[3] if len(sg) > 3 else 'signpost'
        if fits(nm_, x, y):
            put(nm_, x, y)
            signs_out.append([x, y, txt])
    for f in feats:
        if f[0] == 'hedge':
            _, x0, y, n = f
            for i in range(n):
                if fits('hedge', x0 + i, y) and i % 7 != 3:
                    put('hedge', x0 + i, y)
        elif f[0] == 'fence':
            _, name, x0, y0, x1, y1, gate = f
            for x in range(x0, x1 + 1):
                for y in (y0, y1):
                    if not (y == y1 and abs(x - gate) <= 1) and fits(name, x, y):
                        put(name, x, y)
            for y in range(y0, y1):
                for x in (x0, x1):
                    if fits(name, x, y):
                        put(name, x, y)
        elif f[0] == 'grid':
            _, name, x0, y0, nx, ny, sx, sy = f
            for j in range(ny):
                for i in range(nx):
                    if fits(name, x0 + i * sx, y0 + j * sy, 1):
                        put(name, x0 + i * sx, y0 + j * sy)
        elif f[0] == 'ring':
            _, name, cx, cy, rx, ry, n = f
            for i in range(n):
                a = i / n * 2 * math.pi
                x, y = int(cx + rx * math.cos(a)), int(cy + ry * math.sin(a))
                if fits(name, x, y):
                    put(name, x, y)
    # ── 5. roads: exits and every door, joined by the cheapest tree of paths
    path = [[False] * W for _ in range(H)]
    nodes = []
    ez = {}                                                # per exit: the edge cells the road leaves through
    for d in exits:
        e = epos[d]
        ez[d] = list(range(e - 1, e + 4))
        if wide and any(a_['id'] == exits[d] for a_ in AREAS):   # a frozen neighbour: the road leaves where ITS edge is open
            LB = legacy_built(exits[d], SM, D, places_pub)
            oc = {'N': lambda i: (i, H - 1), 'S': lambda i: (i, 0), 'W': lambda i: (W - 1, i), 'E': lambda i: (0, i)}[d]
            mc = {'N': lambda i: (i, 0), 'S': lambda i: (i, H - 1), 'W': lambda i: (0, i), 'E': lambda i: (W - 1, i)}[d]
            ok = [i for i in range(max(1, e - 7), min((W if d in 'NS' else H) - 1, e + 10))
                  if not LB['block'][oc(i)[1]][oc(i)[0]] and LB['terr'][oc(i)[1]][oc(i)[0]] >= 2 and terr[mc(i)[1]][mc(i)[0]] >= 2]
            if len(ok) >= 2:
                c0 = min(ok, key=lambda i: abs(i - e - 1))
                run = [i for i in ok if all(j in ok for j in range(min(i, c0), max(i, c0) + 1))]
                run.sort(key=lambda i: abs(i - c0))
                ez[d] = sorted(run[:5])
                e = ez[d][len(ez[d]) // 2]
        nodes.append({'N': (e, 1), 'S': (e, H - 2), 'W': (1, e), 'E': (W - 2, e)}[d])
    for it in A['items']:
        if SM[it[0]][7] or len(it) > 3 or it[0] in ('gate',):
            dc_ = door_of(it[0], it[1], it[2]) if it[0] not in special and SM[it[0]][7] else (it[1], it[2] + 1)
            nodes.append((max(1, min(W - 2, dc_[0])), max(1, min(H - 2, dc_[1]))))
    for nm_, x, y in auto_doors:                           # a lane to every door of the house rows
        dc_ = door_of(nm_, x, y)
        nodes.append((max(1, min(W - 2, dc_[0])), max(1, min(H - 2, dc_[1]))))
    if '_jetty' in A:
        nodes.append(A['_jetty'])
    if '_bridge' in A:
        x0, by, x1 = A['_bridge']
        nodes += [(x0 - 1, by), (x1 + 1, by)]
    for a_, b_ in crossings:
        nodes += [a_, b_]
    for f in feats:
        if f[0] == 'trail':                                # a side path ends here (a lookout, a hut, a cove)
            nodes.append((f[1], f[2]))
    for x, y in preroad:
        if terr[y][x] >= 2 and not block[y][x]:
            path[y][x] = True

    def cost(x, y):
        if block[y][x] and not cliff[y][x]:
            return 60.0
        if terr[y][x] < 2:
            return 14.0 if riv[y][x] == 'w' else 80.0
        c = 0.3 if path[y][x] else 1.0
        if cliff[y][x]:
            c += 30.0 if diag[y][x] or (x > 0 and diag[y - 1][x]) or diag[y - 2][x] else 6.0
        elif any(terr[yy][xx] < 2 for xx, yy in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1), (x + 2, y), (x - 2, y), (x, y + 2), (x, y - 2)) if inb(xx, yy)):
            c += 4.0                                       # keep off the water's edge
        return c + 1.5 * s(x / 5.0, y / 5.0)

    def astar(a, b):
        openq = [(0, a[0], a[1])]
        g = {a: 0.0}
        came = {}
        while openq:
            _, x, y = heapq.heappop(openq)
            if (x, y) == b:
                break
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if not (0 <= nx < W - 1 and 0 <= ny < H - 1):
                    continue
                ng = g[(x, y)] + cost(nx, ny)
                if ng < g.get((nx, ny), 1e18):
                    g[(nx, ny)] = ng
                    came[(nx, ny)] = (x, y)
                    heapq.heappush(openq, (ng + 0.5 * (abs(nx - b[0]) + abs(ny - b[1])), nx, ny))
        cur, out = b, [b]
        while cur in came:
            cur = came[cur]
            out.append(cur)
        return out
    bridged = set()
    if nodes:
        done = [nodes[0]]
        rest = nodes[1:]
        while rest:
            best = min(((abs(a[0] - b[0]) + abs(a[1] - b[1]), a, b) for a in done for b in rest), key=lambda t: t[0])
            bt_ = TI['plaza'] if preroad or th['road'] != 'dirt' else TI['plank'] if h(best[2][0] + 3, best[2][1]) > 0.42 else TI['bank']
            for x, y in astar(best[1], best[2]):
                wet_ = riv[y][x] == 'w' and terr[y][x] < 2      # the trail meets a river: a bridge, or a ford of wet shingle
                for dx, dy in (((0, 0), (1, 0), (0, 1), (1, 1), (2, 0), (2, 1), (0, 2), (1, 2), (2, 2)) if th['lamps'] else ((0, 0), (1, 0), (0, 1), (1, 1))):
                    xx, yy = x + dx, y + dy
                    if wet_ and inb(xx, yy) and riv[yy][xx] == 'w' and terr[yy][xx] < 2 and not block[yy][xx]:
                        terr[yy][xx] = bt_
                        keep[yy][xx] = True
                        bridged.add((xx, yy))
                    if inb(xx, yy) and terr[yy][xx] >= 2 and (not block[yy][xx] or cliff[yy][xx]):
                        path[yy][xx] = True
            done.append(best[2])
            rest.remove(best[2])
    # where a road climbs a terrace the steps form one straight flight: the cliff is levelled over the road's width.
    # The wall then has to MEET the flight on both sides (it used to keep its own row beside it, so a flight laid across a
    # slanting stretch lay loose in the road, rows away from the wall ends, and one walked round it): right beside the
    # steps the cliff stands on the steps' row or one row lower (the slanted piece then runs out of the flight's edge), and
    # from there it returns to its old line one row per column. Road that lay in the wall's new way goes (the road now
    # leads over the steps); only where that would cut a road in two the flight grows by that column instead.
    def road_parts(cut=()):
        seen_, n_ = set(cut), 0
        for y in range(H):
            for x in range(W):
                if path[y][x] and (x, y) not in seen_:
                    n_ += 1
                    q_ = [(x, y)]
                    seen_.add((x, y))
                    while q_:
                        cx_, cy_ = q_.pop()
                        for c_ in ((cx_ + 1, cy_), (cx_ - 1, cy_), (cx_, cy_ + 1), (cx_, cy_ - 1)):
                            if inb(*c_) and path[c_[1]][c_[0]] and c_ not in seen_:
                                seen_.add(c_)
                                q_.append(c_)
        return n_
    FLIGHT_W, FLIGHT_GAP = 5, 6
    walled = set()                                         # steps turned back into wall: no road, and no exit, opens them again
    for col in ridges:
        was = dict((x, ridge_cells(col, x)) for x in col)
        xs = sorted(x for x in col if any(path[cy_][cx_] for cx_, cy_ in was[x]))
        runs = []
        for x in xs:
            if runs and x == runs[-1][-1] + 1:
                runs[-1].append(x)
            else:
                runs.append([x])
        if not runs:
            continue
        flight = {}                                        # column -> row of the steps there
        mine = set(c for cs in was.values() for c in cs)   # cells this ridge held: free to stand on again
        free_ = lambda cx_, cy_: inb(cx_, cy_) and not water(cx_, cy_) and ((cx_, cy_) in mine or path[cy_][cx_] or not (block[cy_][cx_] or keep[cy_][cx_]))

        laid = set()                                       # road this ridge's flights added (landings above and below the steps)

        def lay(x, yb):
            flight[x] = col[x] = yb
            for y in range(yb - 2, yb + 4):
                if inb(x, y) and not water(x, y) and (y in (yb, yb + 1) or (x, y) in mine or not block[y][x]):
                    if not path[y][x]:
                        laid.add((x, y))
                    path[y][x] = True
        for run in runs:
            yb = col[run[len(run) // 2]]
            for x in run:
                lay(x, yb)
        grow = True
        while grow:
            grow = False
            ends = [(x, -1) for x in sorted(flight) if x - 1 not in flight] + [(x, 1) for x in sorted(flight) if x + 1 not in flight]
            for x0_, dr_ in ends:
                yb, d_, x = flight[x0_], 1, x0_ + dr_
                moved, cut = {}, set()
                while x in col and x not in flight:
                    old_ = col[x]
                    col[x] = min(max(old_, yb - (d_ - 1)), yb + d_)
                    cs = ridge_cells(col, x)
                    if not all(free_(cx_, cy_) for cx_, cy_ in cs):                 # something stands there: the wall keeps its line
                        col[x] = old_
                        break
                    moved[x] = old_
                    cut |= set(c_ for c_ in cs if path[c_[1]][c_[0]])
                    if col[x] == old_:
                        break
                    d_ += 1
                    x += dr_
                if cut and road_parts(cut) > road_parts():
                    for x, old_ in moved.items():
                        col[x] = old_
                    x = x0_ + dr_
                    if x in col and all(free_(x, y) for y in (yb, yb + 1)):
                        lay(x, yb)
                        grow = True
                    continue
                for cx_, cy_ in cut:
                    path[cy_][cx_] = False
            # two flights that have grown into each other stand on ONE row (they used to meet rows apart: each ended in the
            # open road, with no wall to either side of the joint). The narrower takes the row of the wider - or of the one
            # that runs out through the map's edge, where the neighbour's steps lie on that row.
            for x in sorted(flight):
                if x + 1 in flight and flight[x + 1] != flight[x]:
                    la = [x]
                    while la[-1] - 1 in flight and flight[la[-1] - 1] == flight[x]:
                        la.append(la[-1] - 1)
                    lb = [x + 1]
                    while lb[-1] + 1 in flight and flight[lb[-1] + 1] == flight[x + 1]:
                        lb.append(lb[-1] + 1)
                    ea, eb = min(la) == 0, max(lb) == W - 1
                    stay, go = (lb, la) if (eb and not ea) or (ea == eb and len(lb) > len(la)) else (la, lb)
                    for xc in go:
                        lay(xc, flight[stay[0]])
                    grow = True
                    break
        # a flight is as wide as a way, not as wide as the stretch of road that happened to run along the wall (flights of
        # 9 to 15 cells read as a shutter let into the cliff, and one ran out through the map's edge): at most FLIGHT_W
        # columns stay steps - those the road leads on from, above and below -, the rest is wall on the steps' row, so the
        # wall still meets the flight on both sides. A flight no road needs (the road only ran along the wall there) goes
        # altogether when another flight of this ridge lies within FLIGHT_GAP columns of it; the dip of the wall between two such stretches is
        # straightened. Landings laid for steps that are gone are taken back. Nothing here may cut a road in two.
        def road_real(cut=()):
            seen_, n_ = set(cut), 0
            for y in range(H):
                for x in range(W):
                    if path[y][x] and (x, y) not in seen_:
                        q_, comp = [(x, y)], [(x, y)]
                        seen_.add((x, y))
                        while q_:
                            cx_, cy_ = q_.pop()
                            for c_ in ((cx_ + 1, cy_), (cx_ - 1, cy_), (cx_, cy_ + 1), (cx_, cy_ - 1)):
                                if inb(*c_) and path[c_[1]][c_[0]] and c_ not in seen_:
                                    seen_.add(c_)
                                    q_.append(c_)
                                    comp.append(c_)
                        if any(c_ not in laid for c_ in comp):
                            n_ += 1
            return n_

        def groups():
            gs = []
            for x in sorted(flight):
                if gs and x == gs[-1][-1] + 1 and flight[x] == flight[gs[-1][-1]]:
                    gs[-1].append(x)
                else:
                    gs.append([x])
            return gs
        steps_of = lambda xs: set((x, flight[x] + i) for x in xs for i in (0, 1))
        base_ = road_real()
        for g in sorted(groups(), key=len):                # 1. flights no road needs
            if any(o is not g and (0 < g[0] - o[-1] <= FLIGHT_GAP or 0 < o[0] - g[-1] <= FLIGHT_GAP) for o in groups()) and road_real(steps_of(g)) <= base_:
                for cx_, cy_ in steps_of(g):
                    path[cy_][cx_] = False
                    walled.add((cx_, cy_))
                for x in g:
                    del flight[x]
        for g in groups():                                 # 2. the others: FLIGHT_W columns wide at most
            if len(g) <= FLIGHT_W:
                continue
            yb = flight[g[0]]
            on = lambda x, y: inb(x, y) and path[y][x] and (x, y) not in laid
            sc = lambda x: (2 if on(x, yb - 3) or on(x, yb - 2) else 0) + (2 if on(x, yb + 4) or on(x, yb + 3) else 0) + (3 if (on(x, yb - 3) or on(x, yb - 2)) and (on(x, yb + 4) or on(x, yb + 3)) else 0)
            mid = (g[0] + g[-1]) / 2.0
            wins = sorted((g[i:i + FLIGHT_W] for i in range(len(g) - FLIGHT_W + 1)),
                          key=lambda w_: (-sum(sc(x) for x in w_), 0 in w_ or W - 1 in w_, abs((w_[0] + w_[-1]) / 2.0 - mid)))
            for w_ in wins:
                cut = steps_of(x for x in g if x not in w_)
                if road_real(cut) <= base_:
                    for cx_, cy_ in cut:
                        path[cy_][cx_] = False
                        walled.add((cx_, cy_))
                    for x in g:
                        if x not in w_:
                            del flight[x]
                    break
        for x in sorted(col):                              # 3. the wall between two stretches on one row runs straight
            if x in flight or x - 1 not in col or col[x] == col[x - 1] or not ((x - 1, col[x - 1]) in walled or x - 1 in flight):
                continue
            yb, x1 = col[x - 1], x
            while x1 in col and x1 not in flight and (x1, yb) not in walled and x1 - x < 8:
                x1 += 1
            if not (x1 in col and col[x1] == yb and (x1 in flight or (x1, yb) in walled)) or not ((x - 1, yb) in walled or (x1, yb) in walled):
                continue                                   # only beside steps this pass has walled up: every other wall keeps its line
            cs = set((xx, yb + i) for xx in range(x, x1) for i in (0, 1))
            if all(free_(cx_, cy_) for cx_, cy_ in cs) and road_real(set(c_ for c_ in cs if path[c_[1]][c_[0]])) <= base_:
                for xx in range(x, x1):
                    col[xx] = yb
                for cx_, cy_ in cs:
                    path[cy_][cx_] = False
                    walled.add((cx_, cy_))
        keepl = set((x, flight[x] + i) for x in flight for i in range(-2, 4))
        drop = [c_ for c_ in laid if c_ not in keepl and path[c_[1]][c_[0]]]
        for cx_, cy_ in drop:                              # 4. landings of steps that are gone
            path[cy_][cx_] = False
        if road_real() > base_:
            for cx_, cy_ in drop:
                path[cy_][cx_] = True
        for cs in was.values():
            for cx_, cy_ in cs:
                cliff[cy_][cx_] = block[cy_][cx_] = diag[cy_][cx_] = False
        for x in sorted(col):
            if x in flight:
                yb = flight[x]
                stairs_at[(id(col), x)] = True
                for y in range(yb - 2, yb + 4):
                    if inb(x, y) and path[y][x]:
                        block[y][x] = False
                for y in (yb, yb + 1):
                    deco[y][x] = D['stairs_rock']
                    keep[y][x] = True
            else:
                for cx_, cy_ in ridge_cells(col, x):
                    if inb(cx_, cy_) and not path[cy_][cx_]:
                        cliff[cy_][cx_] = block[cy_][cx_] = keep[cy_][cx_] = True
                        diag[cy_][cx_] = cy_ == col[x] - 1
    paint_ridges()
    road = TI[th['road']]
    for y in range(H):
        for x in range(W):
            if not path[y][x]:
                continue
            keep[y][x] = True
            if cliff[y][x]:
                cliff[y][x] = False
                deco[y][x] = D['stairs_rock']
                block[y][x] = False
            elif terr[y][x] not in (TI['plank'], TI['plaza'], TI['cobble']) and (x, y) not in bridged:
                terr[y][x] = road
    # every step takes the picture of its place in the flight (tiles.stairs_flight): cheeks at the two sides, the landing at
    # the head, the foot with its shadow on the ground below
    stc = set((x, y) for y in range(H) for x in range(W) if deco[y][x] == D['stairs_rock'])
    for x, y in sorted(stc):
        up, dn, lf, rt = (x, y - 1) in stc, (x, y + 1) in stc, (x - 1, y) in stc, (x + 1, y) in stc
        deco[y][x] = D['stairs_f%s%s' % ('m' if lf and rt else 'r' if lf else 'l' if rt else 's', 'm' if up and dn else 'b' if up else 't' if dn else 'o')]
        if not dn and 0 < x < W - 1 and y + 1 < H - 1 and not deco[y + 1][x] and not block[y + 1][x] and not water(x, y + 1):
            deco[y + 1][x] = D['stfoot']
    for d in exits:                                       # the road runs out through the edge
        for e_ in ez[d]:
            for j in range(3):
                x, y = {'N': (e_, j), 'S': (e_, H - 1 - j), 'W': (j, e_), 'E': (W - 1 - j, e_)}[d]
                if inb(x, y) and terr[y][x] >= 2 and (x, y) not in walled:
                    if terr[y][x] not in (TI['plank'], TI['plaza'], TI['cobble']):
                        terr[y][x] = road
                    path[y][x] = True
                    keep[y][x] = True
                    block[y][x] = False
    # ── 5b. the water's edge: a strip of shore between water and any other ground (sand, or wet shingle on dark ground)
    shore = []
    for y in range(H):
        for x in range(W):
            t_ = terr[y][x]
            if t_ < 2 or t_ in (TI['sand'], TI['plank'], TI['plaza'], TI['bank']) or deco[y][x]:
                continue
            if any(inb(x + dx, y + dy) and terr[y + dy][x + dx] < 2 for dx in (-1, 0, 1) for dy in (-1, 0, 1)):
                shore.append((x, y, TI['bank'] if t_ in (TI['rock'], TI['ash'], TI['cobble']) or theme in ('ash', 'coast') else TI['sand']))
    for x, y, t_ in shore:
        terr[y][x] = t_
    if WF:                                                # along the water: reeds and stones on the river banks, rocks off the shore, boulders under the cliffs
        for n_, x, y in RV['objs']:
            if inb(x, y) and fits(n_, x, y) and not path[y][x]:
                put(n_, x, y, blockit=not SM[n_][6])
        jx_ = A['_jetty'][0] if '_jetty' in A else None
        for y in range(1, H - 1):
            for x in range(1, W - 1):
                f_ = WF['F'][y][x]
                hv = w4_water.hash2(A['grid'][0] * W + x, A['grid'][1] * H + y)
                if -6.5 < f_ < -2.2 and hv < 0.016 and terr[y][x] < 2 and not keep[y][x] and not riv[y][x] and (jx_ is None or abs(x - jx_) > 16):
                    terr[y][x] = TI['rock']
                    block[y][x] = keep[y][x] = True
                    objs.append((('rock_big', 'rock2', 'rock3', 'basalt')[int(hv * 4000) % 4], x * 16 + 8, y * 16 + 16))
                elif WF['cliff'][y][x] and 0 <= f_ < 2.3 and hv < 0.4 and not path[y][x] and fits('rock', x, y):
                    put(('rock_big', 'rock2', 'rock', 'rock3', 'rock_moss')[int(hv * 5000) % 5], x, y)
    # ── 5c. outcrops: raised ground with rock walls on all eight sides, in dead corners away from the trails
    OUTCROPS = []
    rr = random.Random(idx * 131 + 7)
    nm = {'ash': 7, 'coast': 5, 'jungle': 4, 'grove': 3}.get(theme, 2)
    tries = 0
    while nm > 0 and tries < 500:
        tries += 1
        w_, h_ = rr.randint(6, 13), rr.randint(4, 9)
        d_ = min(rr.randint(1, 3), (h_ - 1) // 2, (w_ - 4) // 2)
        x0_, y0_ = rr.randint(3, W - w_ - 4), rr.randint(4, H - h_ - 7)
        if any(not inb(x, y) or terr[y][x] < 2 or keep[y][x] or path[y][x] or block[y][x] or deco[y][x] for y in range(y0_ - 2, y0_ + h_ + 4) for x in range(x0_ - 2, x0_ + w_ + 2)):
            continue
        nm -= 1
        topt = TI['rock'] if theme in ('ash', 'coast') else TI['meadow']
        oc_ = {'box': (x0_ - 1, y0_ - 1, x0_ + w_, y0_ + h_ + 3), 'n0': len(objs),      # (round 8, see deepen: an outcrop a deepened house grows over goes again)
               'was': {(x, y): (terr[y][x], deco[y][x], block[y][x], keep[y][x]) for y in range(y0_ - 1, y0_ + h_ + 4) for x in range(x0_ - 1, x0_ + w_ + 1) if inb(x, y)}}
        mesa(x0_, y0_, w_, h_, d_, topt)
        for _ in range(rr.randint(1, 3) if topt != TI['rock'] else 0):
            ox_, oy_ = x0_ + rr.randint(min(d_ + 1, w_ // 2), max(w_ - d_ - 2, w_ // 2)), y0_ + rr.randint(1, h_ - 2)
            objs.append((rr.choice(('rock_big', 'pine', 'rock', 'bush') if topt == TI['rock'] else ('tree0', 'bush', 'tree1', 'rock_big', 'bush_f')), ox_ * 16 + 8, oy_ * 16 + 16))
        oc_['objs'] = list(objs[oc_['n0']:])
        OUTCROPS.append(oc_)

    # ── 6. woods with a natural outline: a forest of uneven depth along every land edge, and in the wild areas
    #       everything away from the trails is dense forest, so the trails become real paths between the trees
    trees = th['trees']
    INF = 999
    dpk = [[INF] * W for _ in range(H)]
    q = [(x, y) for y in range(H) for x in range(W) if path[y][x] or keep[y][x]]
    for x, y in q:
        dpk[y][x] = 0
    qi = 0
    while qi < len(q):
        x, y = q[qi]
        qi += 1
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if inb(nx, ny) and dpk[ny][nx] > dpk[y][x] + 1:
                dpk[ny][nx] = dpk[y][x] + 1
                q.append((nx, ny))
    wild = theme in ('jungle', 'grove')
    rocky = theme in ('coast', 'ash')
    forest = [[False] * W for _ in range(H)]
    # How each land edge of a map of the wider island is closed (A0['rim'] = {'N': style, ...} overrides):
    #   None     woods, as on the first maps
    #   'open'   nothing: street, square and meadow run on into the next map (both maps are open there)
    #   'city'   one row of walls, gates, fences, barriers, parked cars, bins, laid-up boats (w3_town.RIM), in stretches
    #   'country' a thin wood with dry-stone walls, fences and hedges in its gaps
    rimof, rimline, rimplan, rimback = {}, {}, {}, []
    if wide:
        import world_plan as _wp
        import w3_town as _wt
        import w4_edges as _we
        OPENISH = ('town', 'quay', 'pasture', 'lane', 'park')
        rawt = A0.get('theme')
        for d_ in 'NSWE':
            if d_ in seaS and d_ not in exits:
                continue
            r_ = A0.get('rim', {}).get(d_, 0)
            if r_ == 0:
                nb_ = _wp.BY_ID.get(exits.get(d_))
                r_ = None
                if exits.get(d_) and not nb_:
                    r_ = 'old'                             # a frozen map closes its side with trees: the same belt on this side
                elif rawt in OPENISH:
                    r_ = 'open' if nb_ and nb_['theme'] in OPENISH and (rawt in ('town', 'quay') or nb_['theme'] in ('town', 'quay')) else ('city' if rawt in ('town', 'quay') else 'country' if rawt != 'park' else None)
            rimof[d_] = r_
            # the edge in stretches of 4 to 10 cells, each in one style and set back 0 to 2 cells; both maps of an edge cut
            # the same stretches (the seed is the pair), each builds them from its own kind of pieces
            nb_ = exits.get(d_) or 'sea'
            rs_ = random.Random(sum(ord(c_) * (i_ + 3) for i_, c_ in enumerate(min(A['id'], nb_) + '|' + max(A['id'], nb_))) + (1 if d_ in 'NS' else 2))
            lst_ = ['open'] if r_ == 'open' else ['woods'] if r_ == 'old' else (_wt.QUAY if rawt == 'quay' else _wt.CITY)[d_] if r_ == 'city' else _we.COUNTRY if r_ == 'country' else _we.ASH if theme == 'ash' else _we.ROCKY if theme == 'coast' else _we.WILD
            arr_ = []
            while len(arr_) < W:
                n_, k_, dp_ = rs_.randint(4, 10), rs_.randrange(1000), rs_.choice((0, 0, 1, 1, 2))
                arr_ += [(lst_[k_ % len(lst_)], 0 if r_ == 'city' else dp_, len(arr_))] * n_
            rimplan[d_] = arr_
    for y in range(H):
        for x in range(W):
            if terr[y][x] < 2 or keep[y][x] or path[y][x]:
                continue
            dists = [(x if 'W' not in seaS else 99, 'W'), ((W - 1 - x) if 'E' not in seaS else 99, 'E'), (y if 'N' not in seaS else 99, 'N'), ((H - 1 - y) if 'S' not in seaS else 99, 'S')]
            edge, side = min(dists)
            rim = rimof.get(side)
            st_ = rimplan[side][x if side in 'NS' else y] if side in rimplan else ('woods', 0, 0)
            built_ = st_[0] not in ('woods', 'open')
            if built_ and edge <= st_[1] and not (rim != 'city' and dpk[y][x] <= 1):
                if edge == st_[1]:
                    rimline[(x, y)] = side
                else:
                    rimback.append((x, y, st_[0]))
            if dpk[y][x] <= 1:
                continue
            n1 = s(x / 6.0 + 20, y / 6.0)
            n2 = s(x / 13.0, y / 13.0 + 20)
            f = edge < (2 + 4.5 * n1 + 4.5 * n2 if wild or rocky else 1.5 + 3 * n1 + 3 * n2) * (max(0.8, A0.get('edge', 1)) if rim == 'old' else A0.get('edge', 1)) * (0.45 if rim == 'country' and st_[0] != 'woods' else 1)
            if rim in ('open', 'city') or (built_ and edge <= st_[1] + 1):
                f = False
            if wild and terr[y][x] == base and dpk[y][x] > 3 + 3.5 * n1 + (2 if theme == 'grove' else 0) and not (built_ and edge <= st_[1]):
                f = True
            if theme == 'ash' and terr[y][x] == base and dpk[y][x] > 6 + 4 * n1 and n2 > 0.45 and not (built_ and edge <= st_[1]):
                f = True
            forest[y][x] = f
    for y in range(H):
        for x in range(W):
            if not forest[y][x]:
                continue
            block[y][x] = True
            keep[y][x] = True
            if not rocky and terr[y][x] in (TI['grass'], TI['sand'], TI['dirt']):
                terr[y][x] = TI['shade']
            if rocky:
                if (x + 2 * y) % 3 == 0:
                    objs.append((trees[int(h(x, y) * 97) % len(trees)] if h(x, y + 5) > 0.3 else 'rock', x * 16 + 8 + int(h(x + 3, y) * 8) - 4, y * 16 + 16))
            elif (x + y) % 2 == 0:
                name = trees[int(h(x, y) * 97) % len(trees)]
                if h(x + 9, y) > 0.88:
                    name = 'bigtree1' if wild else 'bigtree0'
                objs.append((name, x * 16 + 8 + int(h(x + 3, y) * 8) - 4, y * 16 + 16 - int(h(x, y + 3) * 6)))
    # the rim: every stretch in its style; on a west or east edge the pieces are the ones drawn running up the screen
    if rimline:
        for side in 'NSWE':
            flat_ = side in 'NS'
            cells_ = sorted((c for c, sd in rimline.items() if sd == side and not forest[c[1]][c[0]]), key=lambda c: (c[0], c[1]) if flat_ else (c[1], c[0]))
            # (an earth bank is drawn running across the screen only: along a west or east edge, scrub and stones stand for it)
            pieces = dict(_wt.RIM, **_we.FLAT) if flat_ else dict(_we.SIDE, bank=['bush', 'rock', 'bush_f', 'tallgrass', 'rock2', 'bush'])
            i = 0
            while i < len(cells_):
                cx_, cy_ = cells_[i]
                st_, dp_, s0_ = rimplan[side][cx_ if flat_ else cy_]
                pcs = [n_ for n_ in pieces.get(st_, ()) if n_ in SM] or ['hedge']
                name = pcs[((cx_ if flat_ else cy_) - s0_) % len(pcs)]
                fw_ = max(1, SM[name][4 if flat_ else 5])
                if fw_ > 1 and not all(i + q < len(cells_) and cells_[i + q] == ((cx_ + q, cy_) if flat_ else (cx_, cy_ + q)) for q in range(fw_)):
                    name = next((n_ for n_ in pcs if max(1, SM[n_][4 if flat_ else 5]) == 1), 'hedge')
                    fw_ = 1
                if st_ in ('field', 'crack'):
                    terr[cy_][cx_] = TI['dirt'] if st_ == 'field' else TI['rock']
                objs.append((name, cx_ * 16 + 8 * fw_, cy_ * 16 + 16) if flat_ else (name, cx_ * 16 + 8, (cy_ + fw_ - 1) * 16 + 16))
                for q in range(fw_):
                    xx, yy = (cx_ + q, cy_) if flat_ else (cx_, cy_ + q)
                    block[yy][xx] = True
                    keep[yy][xx] = True
                i += fw_
        for x, y, st_ in rimback:                          # the ground between the pieces and the edge
            if forest[y][x] or block[y][x]:
                continue
            block[y][x] = keep[y][x] = True
            if st_ == 'field':
                terr[y][x] = TI['dirt']
                objs.append(('crop_corn' if 'crop_corn' in SM else 'bush', x * 16 + 8, y * 16 + 16))
            elif st_ in ('crack', 'scree', 'rocks'):
                if h(x + 5, y) > 0.35:
                    objs.append((('rock', 'rock2', 'rock_big', 'rock3')[int(h(x, y + 9) * 4) % 4], x * 16 + 8, y * 16 + 16))
            else:
                if terr[y][x] in (TI['grass'], TI['dirt']):
                    terr[y][x] = TI['shade']
                if (x + y) % 2 == 0 or h(x, y + 2) > 0.6:
                    objs.append((('bush', 'tallgrass', 'bush_f', 'fern', 'bush')[int(h(x + 1, y) * 5) % 5], x * 16 + 8, y * 16 + 16))
    # ── 7. lamps and benches along the roads of the built-up areas
    if th['lamps']:
        n = 0
        for y in range(3, H - 3):
            for x in range(3, W - 3):
                if path[y][x] and not path[y][x - 1] and (x * 3 + y * 5) % 13 == 0 and fits('lamp', x - 1, y):
                    put('lamp' if n % 3 else 'bench' if fits('bench', x - 2, y) else 'lamp', x - 1 - (0 if n % 3 else 1), y)
                    n += 1
    # ── 7b. fill the gaps: more houses in town, hedges, beds and benches on campus
    def near_road(x, y, r):
        return any(path[yy][xx] for yy in range(max(0, y - r), min(H, y + r + 1)) for xx in range(max(0, x - r), min(W, x + r + 1)))
    if theme == 'town':
        n = 0
        for y in range(10, H - 14, 2):
            for x in range(8, W - 8, 2):
                name = A0['fill'][n % len(A0['fill'])] if A0.get('fill') else 'house%d' % (n % 6)
                if terr[y][x] == TI['grass'] and near_road(x, y + 2, 3) and fits(name, x, y, 2) and not any(path[yy][xx] for yy in range(y - 6, y + 1) for xx in range(x - 4, x + 5)):
                    put(name, x, y)
                    if wide and SM[name][7]:
                        auto_doors.append((name, x, y))
                        dc_ = door_of(name, x, y)
                        if inb(dc_[0], dc_[1]):               # nothing may be put down in front of the door
                            keep[dc_[1]][dc_[0]] = True
                    if fits('planter_pink', x - 4, y + 1):
                        yard = ('planter_pink', 'barrel', 'planter_yellow', 'crate')
                        if wide and 'st_tub_red' in SM:          # what stands by a front door differs from house to house
                            yard = ('st_tub_red', 'st_bicycle_blue', 'planter_yellow', 'rim_bin0', 'st_tub_purple', 'barrel', 'st_tubwash', 'st_bicycle_red', 'st_tub_yellow', 'crate', 'rim_bin2', 'st_tub_pink', 'st_bicycle_leaf')
                        put(yard[(n * 5 + idx) % len(yard)], x - 4, y + 1)
                    n += 1
    if theme in ('campus', 'town'):
        n = 0
        for y in range(6, H - 6):
            for x in range(6, W - 6):
                if path[y][x] or not path[y + 1][x] or (x * 7 + y * 3) % 11:
                    continue
                name = ('bed_pink', 'hedge', 'bed_yellow', 'planter_white', 'hedge', 'bed_purple', 'bin', 'bed_white')[n % 8]
                if wide and theme == 'town' and 'st_column' in SM:   # along the streets of the port: what a real street collects
                    name = ('st_gaslamp', 'rim_car_red', 'st_pillarbox', 'bed_pink', 'st_handcart_red', 'st_column', 'rim_car_cream', 'st_hydrant', 'st_crates', 'hedge', 'rim_van_white', 'st_bicycle_red', 'bed_yellow',
                            'rim_truck_blue', 'st_tub_pink', 'rim_car_teal', 'bin', 'st_handcart_yellow', 'rim_car_blue', 'planter_white', 'rim_skip_leaf')[(n * 4 + idx * 3) % 21]
                if terr[y][x] == TI['grass'] and fits(name, x, y, 0) and fits(name, x + 1, y, 0) and (SM[name][4] < 3 or fits(name, x + 2, y, 0)):
                    put(name, x, y)
                    n += 1
    if wide and A0.get('theme') in ('town', 'quay') and 'st_column' in SM:
        # street life of the port: every quarter has its own mix standing along its roads
        MIX = {'old_lanes': ('st_gaslamp', 'st_handcart_red', 'st_tubwash', 'barrel', 'st_tub_red', 'st_crates', 'st_bicycle_red', 'st_gaslamp', 'rim_bin0', 'st_tub_yellow', 'st_pillarbox'),
               'market': ('st_column', 'rim_car_red', 'st_handcart_yellow', 'st_crates', 'st_gaslamp', 'rim_van_white', 'st_tub_pink', 'st_pillarbox', 'st_bicycle_blue', 'rim_car_cream', 'st_hydrant', 'st_handcart_red'),
               'church_hill': ('st_tub_purple', 'st_gaslamp', 'bench', 'st_tub_pink', 'rim_car_blue', 'st_bicycle_leaf', 'st_tub_yellow', 'st_pillarbox', 'st_gaslamp'),
               'terraces': ('st_tub_red', 'st_bicycle_red', 'rim_car_teal', 'st_tub_yellow', 'st_tubwash', 'rim_bin2', 'st_tub_pink', 'st_bicycle_blue', 'rim_car_cream', 'st_hydrant'),
               'shipyard': ('rim_truck_blue', 'st_crates', 'rim_skip_slate', 'barrel', 'rim_truck_orange', 'crate', 'rim_van_leaf', 'rim_boat_blue', 'st_hydrant', 'rim_bin1', 'stack', 'rim_skip_orange'),
               'fishers_row': ('rim_boat_red', 'net_rack', 'barrel', 'rim_boat_teal', 'st_crates', 'fishrack', 'st_handcart_red', 'rim_boat_blue', 'crate', 'st_tubwash', 'rim_bin0')}.get(A['id'], ('st_gaslamp', 'st_tub_red', 'rim_car_red', 'st_bicycle_blue'))
        n = 0
        for y in range(5, H - 5):
            for x in range(5, W - 5):
                if path[y][x] or keep[y][x] or terr[y][x] != TI['grass'] or not (path[y + 1][x] or path[y - 1][x]) or h(x * 3 + 7, y * 5 + idx) > 0.09:
                    continue
                name = MIX[n % len(MIX)]
                fw_ = max(1, SM[name][4])
                if all(fits(name, x + q, y, 0) and not path[y][x + q] for q in range(fw_ + 1)):
                    put(name, x + (fw_ - 1) // 2, y)
                    n += 1
    # ── 8. authored scatter, then the theme's own vegetation
    for f in feats:
        if f[0] == 'scatter':
            _, name, cx, cy, r, n = f
            for i in range(n * 3):
                if n <= 0:
                    break
                a, rr = h(i, 40 + len(name)) * 2 * math.pi, math.sqrt(h(i, 41 + len(name))) * r
                x, y = int(cx + rr * math.cos(a)), int(cy + rr * 0.7 * math.sin(a))
                if inb(x, y) and fits(name, x, y) and not path[y][x]:
                    put(name, x, y, blockit=not SM[name][6])
                    n -= 1
    # ── 8b. no big empty ground: the widest open spots each get a feature (pond, flower meadow, grove, garden …)
    GROUNDS = (TI['grass'], TI['meadow'], TI['sand'], TI['rock'], TI['ash'], TI['shade'])

    def is_open(x, y):
        return inb(x, y) and not (keep[y][x] or block[y][x] or path[y][x] or deco[y][x]) and terr[y][x] in GROUNDS

    def place(name, x, y, blockit=True):
        if inb(x, y) and fits(name, x, y) and not path[y][x]:
            put(name, x, y, blockit=blockit and not SM[name][6])
            return True
        return False

    def ground(t, cx, cy, rx, ry, only=None):
        for yy in range(int(cy - ry - 1), int(cy + ry + 2)):
            for xx in range(int(cx - rx - 1), int(cx + rx + 2)):
                if inb(xx, yy) and ((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1 + (s(xx / 2.5, yy / 2.5) - 0.5) * 0.6:
                    if not path[yy][xx] and not block[yy][xx] and terr[yy][xx] >= 2 and (only is None or terr[yy][xx] in only) and terr[yy][xx] not in (TI['plaza'], TI['cobble'], TI['plank']):
                        terr[yy][xx] = TI[t]
    FLW = ('flowers_yellow', 'flowers_pink', 'flowers_white', 'flowers_purple')
    for it in range(60):
        dist = [[0 if not is_open(x, y) else INF for x in range(W)] for y in range(H)]
        q = [(x, y) for y in range(H) for x in range(W) if dist[y][x] == 0]
        qi = 0
        while qi < len(q):
            x, y = q[qi]
            qi += 1
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if inb(nx, ny) and dist[ny][nx] > dist[y][x] + 1:
                    dist[ny][nx] = dist[y][x] + 1
                    q.append((nx, ny))
        best = max(((dist[y][x], -abs(x - W // 2) - abs(y - H // 2), x, y) for y in range(3, H - 3) for x in range(3, W - 3) if dist[y][x] < INF), default=(0, 0, 0, 0))
        d, _, cx, cy = best
        if d < 4:
            break
        r = min(d - 1, 6)
        t0 = terr[cy][cx]
        rn = lambda i: h(cx * 31 + i * 7, cy * 17 + i * 3)
        around = lambda i, rr: (int(round(cx + rr * math.cos(rn(i) * 6.283))), int(round(cy + rr * 0.75 * math.sin(rn(i) * 6.283))))
        kind = int(rn(0) * 997) % 6
        if t0 in (TI['grass'], TI['meadow']):
            built = theme in ('campus', 'town', 'dorm') and not th.get('rural')
            hw, hh = r - 1, max(3, int(r * 0.7))
            if kind == 3 and built and r >= 5:             # a garden needs its whole court free; else plant a grove
                while hw >= 4 and not all(is_open(xx, yy) for yy in range(cy - hh, cy + hh + 1) for xx in range(cx - hw, cx + hw + 1)):
                    hw, hh = hw - 1, max(3, hh - 1)
                if hw < 4:
                    kind = 2
            if kind == 0 and r >= 3:                      # a pond with reeds, lilies and a bench
                ground('meadow', cx, cy, r, r * 0.8)
                wr = r - 1.5
                wet = []
                for yy in range(cy - r, cy + r + 1):
                    for xx in range(cx - r, cx + r + 1):
                        if is_open(xx, yy) and ((xx - cx) / wr) ** 2 + ((yy - cy) / (wr * 0.7)) ** 2 <= 1 + (s(xx / 2.0, yy / 2.0) - 0.5) * 0.5 and (not wide or (2 <= xx < W - 2 and 2 <= yy < H - 2)):
                            wet.append((xx, yy))
                for xx, yy in wet:
                    terr[yy][xx] = TI['sea']
                    keep[yy][xx] = True
                for k, (xx, yy) in enumerate(wet):
                    if k % 5 == 2:
                        objs.append(('lily', xx * 16 + 8, yy * 16 + 14))
                for k in range(10):
                    place('reeds' if k % 3 else 'bush', *around(k + 1, wr + 1.2))
                place('bench', cx, cy + int(wr * 0.7) + 2)
                place('rock', cx - int(wr) - 1, cy + 1)
            elif kind == 1 or (kind == 0):                # a flower meadow
                ground('meadow', cx, cy, r, r * 0.8)
                for k in range(int(r * r * 0.9)):
                    place(FLW[(k + int(rn(40) * 4)) % 4] if k % 4 else 'tallgrass', *around(k + 1, r * math.sqrt(rn(k + 50))), blockit=False)
                place('bush_f', *around(90, r * 0.5))
                place('stump' if not built else 'bench', cx, cy)
            elif kind == 2:                               # a grove
                ground('shade', cx, cy, r, r * 0.8)
                for k in range(3 + r):
                    xx, yy = around(k + 1, r * 0.75 * math.sqrt(rn(k + 50)))
                    if is_open(xx, yy) and fits('tree0', xx, yy, 1):
                        put('bigtree0' if k == 0 else trees[k % len(trees)], xx, yy)
                for k in range(6):
                    place(('mushrooms', 'fern', 'stump', 'bush', 'mushrooms', 'log')[k], *around(k + 20, r * 0.8), blockit=k in (2, 3, 5))
            elif kind == 3 and built and r >= 5:          # a formal garden behind hedges, with room to walk round
                for yy in range(cy - hh, cy + hh + 1):
                    for xx in range(cx - hw, cx + hw + 1):
                        if is_open(xx, yy):
                            terr[yy][xx] = TI['gravel']
                for xx in range(cx - hw, cx + hw + 1):
                    for yy in (cy - hh, cy + hh):
                        if not (yy == cy + hh and abs(xx - cx) <= 1):
                            place('hedge', xx, yy)
                for yy in range(cy - hh + 1, cy + hh):
                    place('hedge', cx - hw, yy)
                    place('hedge', cx + hw, yy)
                place(('statue', 'well', 'statue')[int(rn(3) * 3)], cx, cy)
                place('bench', cx - hw + 2, cy - hh + 1)
                place('bench', cx + hw - 3, cy - hh + 1)
                place('bed_pink', cx - hw + 1, cy + hh - 1)
                place('bed_yellow', cx + hw - 1, cy + hh - 1)
            elif kind == 4 and built:                     # a place to sit and play
                ground('meadow', cx, cy, r, r * 0.8)
                place('parasol_' + ('red', 'blue', 'yellow', 'teal')[int(rn(5) * 4)], cx, cy)
                place('duel_table', cx + 2, cy + 1)
                place('bench', cx - 3, cy + 1)
                place('towel_red', cx - 1, cy + 3, blockit=False)
                place('towel_blue', cx + 2, cy - 2, blockit=False)
                place('planter_pink', cx - 3, cy - 2)
                for k in range(6):
                    place(FLW[k % 4], *around(k + 30, r * 0.9), blockit=False)
            else:                                         # rocks in long grass
                ground('shade' if kind % 2 else 'meadow', cx, cy, r, r * 0.8)
                place('rock_big', cx, cy)
                for k in range(8):
                    place(('rock', 'tallgrass', 'tallgrass', 'bush', FLW[k % 4], 'tallgrass', 'rock', 'bush_f')[k], *around(k + 1, r * 0.8 * math.sqrt(rn(k + 60) + 0.1)), blockit=k in (0, 3, 6, 7))
        elif t0 == TI['sand']:
            for k in range(3):
                xx, yy = around(k + 1, r * 0.6)
                if is_open(xx, yy) and fits('palm0', xx, yy, 1):
                    put('palm%d' % (k % 2), xx, yy)
            place('parasol_' + ('red', 'yellow', 'blue', 'teal')[int(rn(5) * 4)], cx, cy)
            for k, name in enumerate(('towel_red', 'towel_yellow', 'deckchair', 'log', 'rock', 'boat_blue', 'towel_teal')):
                place(name, *around(k + 10, r * 0.8 * math.sqrt(rn(k + 70) + 0.1)), blockit=name in ('log', 'rock', 'boat_blue', 'deckchair'))
        else:
            ash = t0 == TI['ash']
            place('lava_rock' if ash else 'rock_big', cx, cy)
            for k in range(9):
                name = (('vent', 'shard', 'lava_rock', 'shard_big', 'rock', 'shard', 'vent', 'rock', 'shard') if ash else ('rock', 'rock_big', 'rock', 'log', 'rock', 'stump', 'rock', 'rock_big', 'rock'))[k]
                place(name, *around(k + 1, r * 0.85 * math.sqrt(rn(k + 80) + 0.1)))
            if not ash and r >= 3:
                for xx, yy in ((cx + 2, cy + 2), (cx + 3, cy + 2)):
                    if is_open(xx, yy) and (not wide or (2 <= xx < W - 2 and 2 <= yy < H - 2)):   # no water ends at an edge
                        terr[yy][xx] = TI['sea']
                        keep[yy][xx] = True
        for yy in range(cy - r, cy + r + 1):
            for xx in range(cx - r, cx + r + 1):
                if inb(xx, yy) and ((xx - cx) / (r + 0.5)) ** 2 + ((yy - cy) / (r * 0.8 + 0.5)) ** 2 <= 1:
                    keep[yy][xx] = True
    dens = th['dens']
    for y in range(2, H - 2):
        for x in range(2, W - 2):
            if keep[y][x] or block[y][x] or path[y][x] or water(x, y) or deco[y][x]:
                continue
            t = terr[y][x]
            r = h(x, y)
            cl = s(x / 8.0, y / 8.0)
            if t == TI['jungle']:
                if (x + 2 * y) % 3 == 0 and r < dens * (0.5 + cl) and fits('jtree0', x, y, 1):
                    put(('jtree0', 'jtree1', 'dtree', 'palm0', 'bigtree1')[int(r * 977) % 5], x, y)
                elif r > 0.90:
                    put(('fern', 'junglegrass', 'bush', 'mushrooms', 'fern')[int(r * 991) % 5], x, y, blockit=int(r * 991) % 5 == 2)
            elif t in (TI['grass'], TI['meadow']):
                if (x * 3 + y) % 5 == 0 and r < dens * (0.3 + 1.4 * max(0, cl - 0.35)) * 3 and fits('tree0', x, y, 1):
                    put('bigtree0' if int(r * 9973) % 4 == 0 and th['base'] == 'grass' and theme != 'dorm' else trees[int(r * 977) % len(trees)], x, y)
                elif r > 0.93:
                    put(('flowers_yellow', 'flowers_pink', 'flowers_white', 'flowers_purple', 'tallgrass', 'tallgrass', 'bush_f')[int(r * 983) % 7], x, y, blockit=int(r * 983) % 7 == 6)
            elif t == TI['sand']:
                if r < 0.012 and fits('palm0', x, y, 1):
                    put('palm%d' % (int(r * 9973) % 2), x, y)
                elif r > 0.985:
                    put(('rock', 'log', 'rock')[int(r * 991) % 3] if fits('log', x, y) else 'rock', x, y)
            elif t in (TI['rock'], TI['ash']):
                if r < 0.025 and fits('rock_big', x, y, 1):
                    put('lava_rock' if t == TI['ash'] else 'rock_big', x, y)
                elif r > 0.975:
                    put('rock' if t == TI['rock'] or r > 0.99 else 'shard', x, y)
    if '_bridge' in A:
        x0, by, x1 = A['_bridge']
        for x in range(x0, x1 + 1):
            block[by][x] = False
    spots_out = []
    for sp in A0.get('spots', ()):                          # named points for authors: snapped to the nearest free cell
        sid, sx_, sy_, txt = sp[:4]
        best_ = min(((abs(x - sx_) + abs(y - sy_), x, y) for y in range(max(1, sy_ - 4), min(H - 1, sy_ + 5)) for x in range(max(1, sx_ - 4), min(W - 1, sx_ + 5)) if not block[y][x] and terr[y][x] >= 2), default=None)
        if best_:
            spots_out.append({'id': sid, 'x': best_[1], 'y': best_[2], 'text': txt})
    seen_h, keep_o = set(), []
    for o_ in objs:                                        # one hedge piece per cell
        if o_[0] == 'hedge':
            c_ = (o_[1] // 16, (o_[2] - 1) // 16)
            if c_ in seen_h:
                continue
            seen_h.add(c_)
        keep_o.append(o_)
    lone = set(c_ for c_ in seen_h if not any((c_[0] + dx, c_[1] + dy) in seen_h for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))))
    for c_ in lone:                                        # a single block of hedge is no hedge: it goes, and the cell is free again
        block[c_[1]][c_[0]] = False
    objs[:] = [o_ for o_ in keep_o if not (o_[0] == 'hedge' and (o_[1] // 16, (o_[2] - 1) // 16) in lone)]
    hc = set((x // 16, (y - 1) // 16) for n, x, y in objs if n == 'hedge')
    if 'hedge_1' in SM:                                    # hedge pieces pick their contour from their neighbours
        for i, (n, x, y) in enumerate(objs):
            if n == 'hedge':
                cx_, cy_ = x // 16, (y - 1) // 16
                m_ = (1 if (cx_, cy_ - 1) in hc else 0) | (2 if (cx_ + 1, cy_) in hc else 0) | (4 if (cx_, cy_ + 1) in hc else 0) | (8 if (cx_ - 1, cy_) in hc else 0)
                if m_:
                    objs[i] = ('hedge_%d' % m_, x, y)
    for it in A['items']:                                  # nothing may open the rock behind a cave mouth
        if it[0] == 'cave':
            for yy in (it[2] - 1, it[2]):
                for xx in range(it[1] - 1, it[1] + 2):
                    block[yy][xx] = True
                    deco[yy][xx] = D['cave_m%d' % ((yy - it[2] + 1) * 3 + xx - it[1] + 1)]
    for it in A['items']:                                  # die Arena sperrt genau, was gezeichnet ist (erst hier, damit die Zufallsfolge
        if it[0] == 'arena':                               # der Bepflanzung oben unverändert bleibt; Befund 7.12.2026)
            x, y = it[1], it[2]
            for yy in range(y - 29, y):
                for xx in range(x - 20, x + 21):
                    if not inb(xx, yy):
                        continue
                    old = ((xx - x) / 20.3) ** 2 + ((yy - (y - 15.5)) / 15.2) ** 2 <= 1 or (yy > y - 16 and ((xx - x) / 20.3) ** 2 + ((yy - 4 - (y - 15.5)) / 15.2) ** 2 <= 1)
                    if old:                                # big.arena: Rand-Ellipse rx 316, ry 188 px, 196 px unter der Oberkante, Mauer 64 px, Sprite 452 px hoch
                        px_, py_ = (xx - x) * 16, yy * 16 + 8 - (y * 16 + 16 - 452)
                        block[yy][xx] = (px_ / 316) ** 2 + ((py_ - 196) / 188) ** 2 <= 1 or (px_ / 316) ** 2 + ((py_ - 260) / 188) ** 2 <= 1
    # ── 9. the houses' new depth. The whole map above was laid out with the houses' first, shallow footprints (plan_of), so it is
    # cell for cell the map it always was. Only now does each deepened house take the cells behind it: plants and loose stones
    # there go (DEEP_SOFT). If anything else is in the way (a lane, water, rock, another piece, a door, a named spot, the map's
    # rim, or a walk that would be cut off), the house is built less deep there: `<house>_d<N>` is the same house N tiles deep
    # (w7_aussen.SHALLOW lists the ones that exist); what was tried is noted in DEEP.
    def deepen(protect=()):
        """protect: (name, x, y) of things that must stay (the pieces a first map's named spots were taken from) and (x, y) cells."""
        if not deep_houses:
            return
        all_doors = [door_of(nm_, x, y) for nm_, x, y in auto_doors] + [door_of(it[0], it[1], it[2]) for it in A['items'] if it[0] not in special and SM[it[0]][7]]
        fixed = set((d_[0], d_[1]) for d_ in all_doors) | set((d_[0] - d_[2], d_[1] - d_[3]) for d_ in all_doors)
        fixed |= set((p_['x'], p_['y']) for p_ in places) | set((p_['x'], p_['y']) for p_ in spots_out) | set((sg[0], sg[1]) for sg in signs_out)
        fixed |= set((sg[0], sg[1] + 1) for sg in signs_out) | set(c for c in protect if len(c) == 2)
        fixed |= set(tuple(c) for c in _keep_cells().get(A['id'], ()))      # cells the story sets figures on
        held = set(c for c in protect if len(c) == 3)
        if A.get('_jetty'):
            fixed.add(tuple(A['_jetty'][:2]))

        def cells_obj(o):
            n_, x, y = o
            m = SM[n_]
            if n_ == 'lamp_glow' or m[6] or not (m[4] or m[5]):
                return [(x // 16, (y - 1) // 16)]
            return cells_of(n_, (x - 8) // 16, (y - 16) // 16)

        def reach_():
            ok = lambda x, y: inb(x, y) and not block[y][x] and terr[y][x] >= 2
            q = [c for c in [(x, y) for x in range(W) for y in (0, H - 1)] + [(x, y) for y in range(H) for x in (0, W - 1)] if ok(*c)]
            seen = set(q)
            while q:
                x, y = q.pop()
                for c in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if c not in seen and ok(*c):
                        seen.add(c)
                        q.append(c)
            return seen
        own = {}                                           # cell -> objects standing on it
        for o in objs:
            if not plan_of(o[0]) and o[0] != 'lamp_glow':
                for c in cells_obj(o):
                    own.setdefault(c, []).append(o)
        soft = lambda o: o[0].startswith(DEEP_SOFT) or (o[0].startswith(DEEP_LOOSE) and tuple(o) not in held)
        planned = set()
        for name, tx, ty in deep_houses:
            planned |= set(cells_of(name, tx, ty))
        for name, tx, ty in deep_houses:
            e = m3.EXTRA[name]
            suf = '' if e['dir'] == 0 else '_' + m3.DIRS[e['dir']]
            full, first = e['plan']['deep']
            tried = []
            for n_ in range(full, first - 1, -1):
                nm = name if n_ == full else '%s_d%d%s' % (e['base'], n_, suf)
                if nm not in SM:
                    tried.append((n_, ['no sprite']))
                    continue
                cs = [c for c in cells_deep(nm, tx, ty) if c not in planned]
                why = []
                for x, y in cs:
                    if not (1 <= x < W - 1 and 1 <= y < H - 1):
                        why.append('rim')
                    elif water(x, y):
                        why.append('water')
                    elif deco[y][x]:
                        why.append('deco')
                    elif (x, y) in fixed:
                        why.append('spot')
                    elif any(not soft(o) for o in own.get((x, y), ())):
                        why.append('obj:' + next(o[0] for o in own[(x, y)] if not soft(o)))
                    elif block[y][x] and not own.get((x, y)):
                        why.append('rock')
                if not why:
                    before = reach_()
                    was = [(x, y) for x, y in cs if not block[y][x]]
                    for x, y in was:
                        block[y][x] = True
                    lost = (before - reach_()) - set(cs)   # a small pocket of bare ground shut in behind the house is no loss (it is closed)
                    if lost and (len(lost) > 14 or any(c in fixed or path[c[1]][c[0]] for c in lost)):
                        why.append('cut')
                        lost = set()
                    for x, y in was:
                        block[y][x] = False
                    pocket = lost
                if not why and any(path[y][x] for x, y in cs):
                    # paving under the new back wall: only the fringe of a square or of a broad road may go. Every paved cell
                    # that stays must keep a paved way to the rest (no lane is cut, none ends at a wall), and the cells that
                    # go must have been fringe: each of them had paving beside it that stays.
                    gone_ = set(c for c in cs if path[c[1]][c[0]])
                    rest = [(x, y) for y in range(H) for x in range(W) if path[y][x] and (x, y) not in gone_]
                    comp = lambda skip: _parts([(x, y) for y in range(H) for x in range(W) if path[y][x] and (x, y) not in skip])
                    # (Since the second round houses may take more room: the paving behind one may go as long as the
                    # paved network stays in one piece and everything is still reached; DEEP_STRICT=1 brings the old rule back.)
                    strict = bool(os.environ.get('DEEP_STRICT'))
                    if comp(set()) != comp(gone_) or (strict and any(sum(1 for dx in (-1, 0, 1) for dy in (-1, 0, 1) if inb(x + dx, y + dy) and path[y + dy][x + dx]) < 6 for x, y in gone_)):
                        why.append('path')
                    elif strict and any(sum(1 for c in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)) if c in gone_ or (inb(*c) and block[c[1]][c[0]])) >= 3 for x, y in rest
                                        if any(abs(x - gx) + abs(y - gy) == 1 for gx, gy in gone_)):
                        why.append('path')
                if n_ > DEEP_HOLD.get((A['id'], name), 99):
                    tried.append((n_, ['held']))
                    continue
                lower = [n2 for n2 in range(n_ - 1, first - 1, -1) if '%s_d%d%s' % (e['base'], n2, suf) in SM]
                if not why and lower:
                    # the taller roof must not stand in front of another house's door or the cell before it
                    # (only where a less deep sprite exists to fall back on; what that one covers anyway does not count)
                    def rect_(nm2):
                        p2 = plan_of(nm2)
                        cx2, by2 = tx * 16 + 8 + p2['shift'][0], ty * 16 + 16 + p2['shift'][1]
                        return cx2 - SM[nm2][2] / 2 + 2, by2 - SM[nm2][3] + 2, cx2 + SM[nm2][2] / 2 - 2, by2 - 16
                    inr = lambda r, px, py: r[0] < px < r[2] and r[1] < py < r[3]
                    rn, ro = rect_(nm), rect_('%s_d%d%s' % (e['base'], lower[-1], suf))
                    mine = set(cells_of(name, tx, ty)) | set(cs)
                    for d_ in all_doors:
                        if (d_[0] - d_[2], d_[1] - d_[3]) in mine or (d_[0], d_[1]) in mine:
                            continue
                        for px_, py_ in ((d_[0] * 16 + 8, d_[1] * 16 + 8), ((d_[0] - d_[2]) * 16 + 8, (d_[1] - d_[3]) * 16 + 4), (d_[4], d_[5] - 10), (d_[4], d_[5] - 22)):
                            if inr(rn, px_, py_) and not inr(ro, px_, py_):
                                why.append('cover')
                tried.append((n_, sorted(set(why))))
                if why:
                    continue
                for x, y in pocket:
                    block[y][x] = True
                gone = set(id(o) for c in cs for o in own.get(c, ()))
                for c in cs:
                    for o in own.get(c, ()):
                        for c2 in cells_obj(o):            # a wider stone: its other cells are free again
                            if c2 not in cs and all(id(o2) in gone for o2 in own.get(c2, ())):
                                block[c2[1]][c2[0]] = False
                    own[c] = []
                    keep[c[1]][c[0]] = True
                    block[c[1]][c[0]] = True
                for c2, L_ in own.items():
                    own[c2] = [o for o in L_ if id(o) not in gone]
                pl, pn = plan_of(name), plan_of(nm)
                was_ = (name, tx * 16 + 8 + pl['shift'][0], ty * 16 + 16 + pl['shift'][1])
                now_ = (nm, tx * 16 + 8 + pn['shift'][0], ty * 16 + 16 + pn['shift'][1])
                objs[:] = [(now_ if o == was_ else o) for o in objs if id(o) not in gone]
                break
            DEEP.append((A['id'], name, tx, ty, full, first, tried))
        # round 8: an outcrop was set into a dead corner of the map as first laid out. A house that has grown deeper since
        # may paint its roof over the outcrop's wall (the plateau ran into the roof). Such an outcrop is taken back: the
        # ground as it was, its tree and stones gone.
        for oc_ in OUTCROPS:
            bx0, by0, bx1, by1 = oc_['box']
            hit = False
            for o in objs:
                m_ = SM[o[0]]
                if m_[4] >= 3 and m_[3] >= 80 and not m_[6] and (m_[7] or m_[9] is not None) and o[2] > by1 * 16:   # a house standing before it
                    px0, py0 = o[1] - m_[8], o[2] - m_[3]
                    if px0 + 16 < bx1 * 16 and px0 + m_[2] - 16 > (bx0 + 1) * 16 and py0 + 16 < by1 * 16:
                        hit = True
                        break
            if hit:
                for (x, y), v in oc_['was'].items():
                    terr[y][x], deco[y][x], block[y][x], keep[y][x] = v
                gone_ = set(oc_['objs'])
                objs[:] = [o for o in objs if o not in gone_]
                print('outcrop under a house taken back:', A['id'], oc_['box'])
        del OUTCROPS[:]
    M_ = {'id': A['id'], 'name': A['name'], 'grid': A['grid'], 'w': W, 'h': H, 'terr': terr, 'deco': deco, 'block': block, 'objs': objs, 'places': places, 'exits': exits,
            'spots': spots_out, 'signs': signs_out, 'jetty': A.get('_jetty'), 'doors': [(nm_, None) + door_of(nm_, x, y) for nm_, x, y in auto_doors] + [(it[0], it[3] if len(it) > 3 else None) + (door_of(it[0], it[1], it[2]) if it[0] not in special else (it[1], it[2] + 1, 0, -1, it[1] * 16 + 8, it[2] * 16 + 16)) for it in A['items'] if SM[it[0]][7]]}
    if wide:
        deepen()
    else:
        M_['deepen'] = deepen                              # a first map: export.py calls it once the map's named spots are taken
    if wide and not A0.get('_raw'):                        # what the town puts out into the country around it (w4_districts.LAND)
        import w4_districts
        if A['id'] in w4_districts.LAND:
            w4_districts.post(M_, A0, SM, D, places_pub)
    return M_
