# -*- coding: utf-8 -*-
"""The rooms of the wider island, and the dressing of every room.

A house gets a floor plan (one of the LAYOUTS) and a household (one of the CHARACTERS: who lives there decides the
wallpaper, the floor, the windows, the rugs, what stands in which room and what lies around). Both are counted
through house by house with different strides, so no two houses share plan and household. Trades (bakery, grocer,
post office, chandler, tavern, guesthouse, school, customs, harbormaster, smithy, smokehouse, town hall, church,
chapel, mill, barn, warehouse, shipwright, boatshed) each have a room programme of their own.

dress() runs over the rooms authored in rooms.py: it never moves a wall or a solid piece (their walkable cells stay
exactly as they were), it changes floor, wall, windows, and swaps look-alike pieces of the same footprint."""
import random, zlib
from rooms import Room
import w3_interior as W3

import os as _os, json as _json
# the door cell of every room as first built (x of the cell inside the door): refurnishing a house re-rolls what stands
# in it, never the side its door is on
import re as _re
DOORS = _json.load(open(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'data', 'room_doors.json'), encoding='utf-8'))
KINDS = ('home', 'bakery', 'grocer', 'post', 'chandler', 'tavern', 'guesthouse', 'school', 'customs', 'harbormaster', 'smithy', 'smokehouse', 'townhall',
         'church', 'chapel', 'mill', 'barn', 'warehouse', 'shipwright', 'boatshed')
_count = {}


def _cat():
    if not W3.CAT:
        W3.build()
    return W3.CAT


def nth(key):
    _count[key] = _count.get(key, -1) + 1
    return _count[key]


class Pick:
    """Chooses pieces by family; prefers the household's colours and woods where a family comes in them."""
    def __init__(s, R, rr, cols=(), woods=()):
        s.R, s.rr, s.cols, s.woods, s.C = R, rr, list(cols), list(woods), _cat()

    def __call__(s, fams, any_=False):
        names = [n for f in fams.split('|') for n in s.C.get(f, [f] if f in s.R.SM else [])]
        names = [n for n in names if n in s.R.SM]
        if not names:
            return None
        if not any_:
            pref = [n for n in names if n.rsplit('_', 1)[-1] in s.cols + s.woods]
            if pref and s.rr.random() < 0.8:
                names = pref
        return s.R.nm(s.rr.choice(names))                    # the figure-sized successor, where the family has one (rooms.REPL)

    def some(s, fams, n):
        return [s(f, True) for f in (s.rr.sample(fams, min(n, len(fams))) if len(fams) >= n else fams)]


def near(R, name, x, y, solid=True, rad=2):
    if not name or name not in R.SM:
        return False
    for d in sorted(((dx, dy) for dx in range(-rad, rad + 1) for dy in range(-rad, rad + 1)), key=lambda p: abs(p[0]) + abs(p[1])):
        if R.putl(name, x + d[0], y + d[1], solid=solid):
            return (x + d[0], y + d[1])
    return False


def atwall(R, name, z, pref=None, air=False):
    """Stands a piece with its back against a wall of the zone (the back wall first, nearest to column pref): beds and
    stoves never stand free in a room."""
    if not name or R.nm(name) not in R.SM:
        return False
    name = R.nm(name)
    x0, y0, x1, y1 = zrect(R, z)
    fd = max(1, R.SM[name][5])
    pref = x0 if pref is None else pref
    for y in range(y0, y1 + 1):
        for x in sorted(range(x0, x1 + 1), key=lambda x: abs(x - pref)):
            if (x, y) in R.F and (x, y - 1) not in R.F and ((x - 1, y - 1) not in R.F or (x + 1, y - 1) not in R.F) and ((x - 1, y) in R.F or (x + 1, y) in R.F) \
                    and not ({(x, y - 2), (x, y - 3)} & R.F) and not (air and ({(x - 1, y), (x + 1, y)} & R.B)) and R.putl(name, x, y + fd - 1):
                return (x, y + fd - 1)
    return False


def zrect(R, z):
    return R.Z[z] if isinstance(z, str) else z


def rugat(R, name, x, y, wide=False):
    if name and name in R.SM and (x, y) in R.F:
        R.objs.append((name, x * 16 + (16 if wide else 8), y * 16 + 16 + R.SM[name][3] // 2 - 8))


def bedside(R, name, x, y, pull):
    """The nightstand or bedside lamp: at the wall beside the bed, as near to it as the strip of floor between them allows
    (verify_clip.GAP_BED) - on the cell next to the bed or, pulled back towards it, on the one after."""
    return R.put(name, x, y, pull=pull) or R.put(name, x - pull, y, pull=pull)


def table_set(R, P, z, kind='tcloth|tround|tcoffee', chairs=2, dx=0, dy=0, chair='chair'):
    x0, y0, x1, y1 = zrect(R, z)
    t = P(kind)
    p = near(R, t, (x0 + x1) // 2 + dx, (y0 + y1) // 2 + dy)
    if p and chairs:
        fw = R.SM[t][4]
        c = P(chair)
        d = R.offset()                                       # the chairs stand where the table stands (Room.put may have set it a few pixels aside)
        for k in range(min(chairs, fw)):                     # in front of the table: seen from behind
            R.put(R.v(c, 'n'), p[0] + k, p[1] + 1, solid=False, shift=d)
        if chairs > fw:                                      # at its ends: turned to the table
            R.put(R.v(c, 'e'), p[0] - 1, p[1], solid=False, shift=d)
            R.put(R.v(c, 'w'), p[0] + fw, p[1], solid=False, shift=d)
    return p


# ───────────── what a room is for ─────────────
def heat(R, P, fams):
    """One cooker and one hearth (fireplace or tiled stove) to a house, however many rooms ask for one."""
    kind = 'cook' if fams.startswith(('stove', 'range')) else 'hearth'
    had = R.__dict__.setdefault('heat', set())
    if kind in had:
        return None
    had.add(kind)
    return P(fams)


def r_kitchen(R, P, z, rich=1):
    x0, y0, x1, y1 = zrect(R, z)
    R.back(z, [heat(R, P, 'stove|range'), P('ksink'), P('cupboard|pantry'), P('kcounter'), P('fridge')][:max(2, (x1 - x0 + 1) // 2)])
    table_set(R, P, z, 'tcloth|tround', 2, dy=1)
    R.side(z, 'L', [P('barrel|sack|crate|basket|water'), P('home_bucket|basket')], y0 + 2, y1)
    return ['hang_pans', 'hang_herbs', 'hang_plate', 'hang_wshelf', 'hang_clock']


def r_living(R, P, z, rich=1):
    x0, y0, x1, y1 = zrect(R, z)
    R.back(z, [heat(R, P, 'hearth|kachel'), P('books|vitrine|lowshelf'), P('clock|narrow|lampf'), P('books|dresser|piano')][:max(2, (x1 - x0 + 1) // 3 + 1)])
    cx, cy = (x0 + x1) // 2, (y0 + y1) // 2 + 1
    rugat(R, P('rug_persian|rug_round|rug_oval|rug_check|rug_stripe|rug_patch' if rich else 'rug_stripe|rug_patch|rug_mat'), cx, cy, True)
    so = near(R, P('sofa'), cx - 1, cy - 1, rad=1)
    near(R, P('tcoffee|tside|tgame'), cx - 1, cy + 1, rad=1)
    R.put(P('armchair|rocker'), x0, y1 - 1) or R.put(P('armchair'), x0 + 1, y1)
    R.put(P('lampf|plant'), x1, y1)
    R.put(P('home_radio|home_tv|home_aquarium|plant|home_vase'), x1, y0 + 2)
    return ['hang_painting', 'hang_landscape', 'hang_mirror', 'hang_clock', 'hang_sconce', 'hang_wshelf']


def r_bed(R, P, z, rich=1, double=None):
    x0, y0, x1, y1 = zrect(R, z)
    double = (x1 - x0 >= 5 and P.rr.random() < 0.5) if double is None else double
    right = P.rr.random() < 0.5
    ok = False
    for right in (right, not right):                         # the bed in a back corner; the other corner if a doorway is in the way
        if double:
            b = P('bed2')
            bx = x1 - 1 if right else x0
            ok = (bx, y0 - 1) not in R.F and (bx + 1, y0 - 1) not in R.F and R.putl(b, bx, y0 + 1)
            if ok:
                bedside(R, P('tside|lampt'), x1 - 2 if right else x0 + 2, y0, 1 if right else -1)
        if not ok:
            double = False
            b = P('bed|cot' if not rich else 'bed')
            bx = x1 if right else x0
            ok = (bx, y0 - 1) not in R.F and R.put(b, bx, y0 + 1)
            if ok:
                bedside(R, P('tside|lampt'), x1 - 1 if right else x0 + 1, y0, 1 if right else -1)
        if ok:
            break
    if not ok:
        right = False
        atwall(R, P('bed|cot'), z, x0)
    rest = (x0 + (0 if right else 3), y0, x1 - (3 if right else 0), y1)
    R.back(rest, ([P('wardrobe|narrow')] + (['i_xwashstand'] if getattr(R, 'wantwash', False) else []) + [P('dresser|vanity|trunk'), P('lowshelf|books')])[:max(1, (rest[2] - rest[0] + 1) // 2)])
    rugat(R, P('rug_oval|rug_round|rug_fur|rug_check'), (x0 + x1) // 2, min(y1, y0 + 3))
    R.put(P('chest|trunk|home_suitcase'), x0 if right else x1, y1)
    if (x1 - x0 + 1) * (y1 - y0 + 1) >= 24:                  # a large bedroom: a chair in the other front corner
        R.put(P('armchair|rocker'), x1 if right else x0, y1)
    return ['hang_mirror', 'hang_embroidery', 'hang_painting', 'hang_hooks', 'hang_sconce']


def r_bedsit(R, P, z, rich=1):
    x0, y0, x1, y1 = zrect(R, z)
    right = P.rr.random() < 0.5
    bx = x1 if right else x0
    ((bx, y0 - 1) not in R.F and R.put(P('bed|cot'), bx, y0 + 1)) or atwall(R, P('bed|cot'), z, bx)
    rest = (x0 + (0 if right else 2), y0, x1 - (2 if right else 0), y1)
    R.back(rest, ([heat(R, P, 'stove'), P('ksink|kcounter')] + (['i_xwashstand'] if getattr(R, 'wantwash', False) else []) + [P('narrow|wardrobe'), P('lowshelf|books')])[:max(2, (rest[2] - rest[0] + 1) // 2)])
    table_set(R, P, z, 'tside|tcloth|tround', 1, dx=-1 if right else 1, dy=1, chair='chair|stool')
    R.put(P('armchair|beanbag|rocker'), x0 if right else x1, y1 - 1)
    rugat(R, P('rug_stripe|rug_check|rug_round|rug_patch|rug_fur'), (x0 + x1) // 2, y1 - 1, True)
    return ['hang_poster', 'hang_calendar', 'hang_hooks', 'hang_wshelf', 'hang_clock']


def r_study(R, P, z, rich=1):
    x0, y0, x1, y1 = zrect(R, z)
    R.back(z, [P('books'), P('books|vitrine|apothecary'), P('filing|safe|clock'), P('books')][:max(2, (x1 - x0 + 1) // 2)])
    p = near(R, P('study_typing|i_desk|tlong'), (x0 + x1) // 2 - 1, (y0 + y1) // 2 + 1)
    if p:
        R.put(R.v(P('chair|stool'), 'n'), p[0], p[1] + 1, solid=False, shift=R.offset())
    R.put(P('study_globe|bust'), x1, y0 + 2)
    R.put(P('armchair'), x0, y1)
    R.put(P('lampf'), x0 + 1, y1) or R.put(P('lampf'), x1, y1)
    rugat(R, P('rug_persian|rug_check'), (x0 + x1) // 2, y1 - 1, True)
    return ['i_mapx0', 'i_mapx1', 'hang_diploma', 'hang_barometer', 'hang_painting', 'hang_butterflies']


def r_bath(R, P, z, rich=1):
    x0, y0, x1, y1 = zrect(R, z)
    R.refloor((x0, y0, x1, y1), P.rr.choice(['f_tile_blue', 'f_tile_green', 'f_bw', 'f_mosaic', 'f_hex']))
    R.wallz((x0, y0, x1, y1), 'tiled')
    R.back(z, ['i_xtub', 'i_xtoilet', 'i_xwashstand'] if x1 - x0 >= 5 else ['i_xtub', 'i_xtoilet'] if x1 - x0 >= 3 else ['i_xwashstand', 'i_xtoilet'])   # the tub first: a bathroom has one where it fits
    R.put(P('towels'), x0, y1) or R.put(P('home_laundry|home_bucket'), x1, y1)
    rugat(R, P('rug_mat'), (x0 + x1) // 2, y1)
    return ['hang_mirror', 'hang_hooks']


def r_store(R, P, z, rich=1):
    x0, y0, x1, y1 = zrect(R, z)
    R.back(z, [P('lowshelf|goods1|goods2|pantry'), P('barrel|crate'), P('sack|crate'), P('trunk|chest')][:max(2, (x1 - x0 + 1) // 2)])
    R.side(z, 'R', [P('sack'), P('barrel'), P('crate|basket')], y0 + 1, y1)
    R.put(P('i_xlantern|home_bucket'), x0, y1)
    return ['hang_hooks', 'hang_keys', 'hang_herbs']


def r_hall(R, P, z, rich=1):
    x0, y0, x1, y1 = zrect(R, z)
    R.back(z, [P('home_hatstand'), P('dresser|lowshelf|clock'), P('home_shoes')][:max(1, (x1 - x0 + 1) // 2)])
    rugat(R, P('rug_runnerv|rug_mat'), (x0 + x1) // 2, (y0 + y1) // 2)
    R.put(P('plant|home_vase'), x1, y0 + 1)
    return ['hang_hooks', 'hang_mirror', 'hang_painting', 'hang_keys']


def r_work(R, P, z, rich=1, tools=()):
    x0, y0, x1, y1 = zrect(R, z)
    tools = [t for t in tools if t in R.SM]
    big = [t for t in tools if R.SM[t][4] >= 2]
    small = [t for t in tools if R.SM[t][4] < 2]
    R.back(z, (big[:2] + small[:2])[:max(2, (x1 - x0 + 1) // 2)])
    for i, t in enumerate(big[2:] + small[2:]):
        near(R, t, (x0 + 1, x1 - 2, (x0 + x1) // 2)[i % 3], y1 - 1 - (i // 3) * 2, rad=1)
    for x in sorted(range(x0, x1 + 1), key=lambda x: abs(x - (x0 + x1) // 2)):   # the stool stands at a bench, not alone in the room
        if (x, y0) in R.B and R.put(P('stool'), x, y0 + 1, solid=False):
            break
    return ['i_toolwall', 'hang_hooks', 'hang_wshelf', 'hang_calendar']


ROLE = {'kitchen': r_kitchen, 'living': r_living, 'bed': r_bed, 'bedsit': r_bedsit, 'study': r_study, 'bath': r_bath, 'store': r_store, 'hall': r_hall, 'work': r_work}
ROLEFLOOR = {'kitchen': ['f_terracotta', 'f_bw', 'f_tile_blue', 'f_check', 'f_hex', 'f_flag'], 'bed': ['f_carpet_pink', 'f_carpet_ochre', 'f_carpet_teal', 'f_carpet_purple', 'f_carpet_gray', 'f_planks_light', 'f_herring'],
             'store': ['f_concrete', 'f_clay', 'f_cobble', 'f_planks_dark'], 'study': ['f_herring_dark', 'f_panel', 'f_carpet_gray', 'f_carpet_green'], 'hall': ['f_chess', 'f_flag', 'f_bw', 'f_planks_dark']}
ROLEWALL = {'kitchen': ['tiled', 'paint_yellow', 'limewash', 'wains_cream'], 'bed': ['flower_pink', 'flower_yellow', 'stripe_blue', 'paint_pink', 'paint_blue', 'diamond_purple', 'stripe_green'],
            'store': ['rubble', 'timber', 'brick', 'limewash'], 'study': ['wains_green', 'wains_blue', 'stripe_green', 'wood']}

# household: walls, floors, windows, colours, woods, rooms in order of importance, what lies around, what hangs, rugs, tools (work room)
CH = {
    'fisher': (['limewash', 'timber', 'paint_blue', 'wood'], ['f_planks_light', 'f_planks_dark', 'f_wood', 'f_clay'], ['i_win_porthole0', 'i_win_shutter0', 'i_win_sash0'], ['blue', 'teal'], ['thatch', 'plank'],
               ['kitchen', 'bed', 'work', 'store'], ['i_xbarrel2', 'i_xbasket2', 'i_coil', 'i_xbucket', 'i_xshipmodel', 'i_xcrate3', 'i_xlantern'], ['hang_fish', 'hang_anchor', 'hang_buoy', 'i_net', 'i_oars', 'hang_barometer'],
               ['i_xnetframe', 'i_xbarrel2', 'i_xsawhorse', 'i_xtoolchest'], 0),
    'captain': (['wains_blue', 'stripe_blue', 'wood', 'diamond_teal'], ['f_herring_dark', 'f_panel', 'f_herring'], ['i_win_bay0', 'i_win_tall0', 'i_win_curtain1', 'i_win_porthole0'], ['blue', 'red'], ['wood'],
                ['living', 'study', 'bed', 'kitchen'], ['i_xglobe', 'i_xshipmodel', 'i_xchest_wood', 'i_xarmor', 'i_xbust', 'i_xcandelabra', 'i_xtrunk_wood'], ['i_mapx1', 'hang_wheel', 'hang_barometer', 'hang_landscape', 'hang_diploma', 'hang_anchor'],
                [], 1),
    'student': (['paint_yellow', 'paint_green', 'plaster', 'paint_gray'], ['f_carpet_gray', 'f_carpet_teal', 'f_planks_light', 'f_painted'], ['i_win_blinds0', 'i_win_sash0'], ['orange', 'teal', 'yellow'], ['plank'],
                ['bedsit', 'kitchen', 'bath', 'study'], ['i_xbookpile_red', 'i_xbookpile_blue', 'i_xbookpile2', 'i_xsuitcase_red', 'i_xguitar_red', 'i_xlaundry_blue', 'i_xbean_red', 'i_xradio_plank'], ['hang_poster', 'hang_calendar', 'hang_hooks'],
                [], 0),
    'elder': (['flower_pink', 'flower_yellow', 'stripe_green', 'wains_cream'], ['f_carpet_ochre', 'f_carpet_pink', 'f_herring', 'f_wood'], ['i_win_curtain0', 'i_win_curtain3', 'i_win_box1'], ['pink', 'purple', 'leaf'], ['wood'],
              ['living', 'kitchen', 'bed', 'bath'], ['i_xrocker_wood', 'i_xcatbed_red', 'i_xbirdcage_yellow', 'i_xradio_wood', 'i_xvase_blue', 'i_xsewing', 'i_xflowers_pink', 'i_xplant_fern'], ['hang_plate', 'hang_embroidery', 'hang_painting', 'i_hang_clock2', 'hang_mirror'],
              [], 1),
    'weaver': (['halftimber', 'limewash', 'paint_yellow'], ['f_planks_light', 'f_wood', 'f_tatami'], ['i_win_lattice0', 'i_win_shutter1', 'i_win_sash0'], ['red', 'yellow', 'purple'], ['thatch'],
               ['work', 'kitchen', 'bed', 'store'], ['i_xbasket0', 'i_xmannequin_red', 'i_xlaundry_red', 'i_xspinning', 'i_xironing'], ['hang_tapestry', 'hang_hooks', 'hang_herbs', 'hang_embroidery'],
               ['i_xloom', 'i_xsewing', 'i_xspinning', 'i_xmannequin_blue', 'i_xgoods4', 'i_xmannequin_white'], 0),
    'painter': (['limewash', 'paint_gray', 'white', 'paint_blue'], ['f_painted', 'f_concrete', 'f_planks_light'], ['i_win_tall0', 'i_win_arch0'], ['yellow', 'blue', 'red'], ['plank', 'thatch'],
                ['work', 'bedsit', 'kitchen'], ['i_xeasel_red', 'i_xvase_yellow', 'i_xbust', 'i_xstool_plank', 'i_xbucket', 'i_xbookpile_red', 'i_xplant_snake'], ['hang_painting', 'hang_landscape', 'hang_painting', 'hang_poster'],
                ['i_xbench', 'i_xeasel_blue', 'i_xeasel_yellow', 'i_xeasel_red', 'i_lowshelfx2'], 0),
    'musician': (['stripe_red', 'diamond_purple', 'wains_cream', 'paint_pink'], ['f_herring', 'f_carpet_purple', 'f_chess'], ['i_win_curtain2', 'i_win_arch0', 'i_win_curtain4'], ['purple', 'red'], ['wood'],
                 ['living', 'bed', 'kitchen', 'study'], ['i_xharp_gold', 'i_xcello_wood', 'i_xstand_slate', 'i_xgramophone_wood', 'i_xdrum_red', 'i_xguitar_thatch', 'i_xcello_brick'], ['hang_poster', 'hang_painting', 'hang_sconce', 'hang_mirror'],
                 ['i_pianox_dark', 'i_xstand_slate', 'i_xharp_gold'], 1),
    'gardener': (['paint_green', 'wains_green', 'limewash', 'flower_yellow'], ['f_terracotta', 'f_flag', 'f_planks_light'], ['i_win_box0', 'i_win_box2', 'i_win_lattice0', 'i_win_box3'], ['leaf', 'yellow'], ['thatch', 'plank'],
                 ['kitchen', 'living', 'bed', 'store'], ['i_xplant_fern', 'i_xplant_orange', 'i_xplant_herbs', 'i_xflowers_red', 'i_xflowers_yellow', 'i_xplant_palm', 'i_xbucket', 'i_xbasket1', 'i_xplant_cactus', 'i_xflowers_purple'],
                 ['hang_herbs', 'hang_butterflies', 'hang_landscape', 'hang_wshelf'], [], 1),
    'collector': (['diamond_teal', 'wains_cream', 'stripe_blue', 'diamond_purple'], ['f_chess', 'f_panel', 'f_carpet_teal'], ['i_win_lattice0', 'i_win_stained0', 'i_win_tall0'], ['teal', 'purple'], ['wood'],
                  ['living', 'study', 'bed', 'kitchen'], ['i_xvit_wood', 'i_xbust', 'i_xarmor', 'i_xglobe', 'i_xaquarium', 'i_xvase_teal', 'i_xbirdcage_teal', 'i_xshipmodel'], ['hang_butterflies', 'hang_fish', 'hang_antlers', 'hang_painting', 'hang_plate', 'hang_tapestry'],
                  [], 1),
    'family': (['paint_pink', 'flower_yellow', 'paint_blue', 'stripe_green'], ['f_planks_light', 'f_carpet_pink', 'f_wood', 'f_check'], ['i_win_curtain0', 'i_win_shutter2', 'i_win_box1'], ['yellow', 'pink', 'blue'], ['plank', 'thatch'],
               ['kitchen', 'bed', 'living', 'bath'], ['i_xcradle_pink', 'i_xhorse_red', 'i_xblocks', 'i_xdollhouse', 'i_xteddy', 'i_xtrain', 'i_xlaundry_blue', 'i_xironing', 'i_xwashtub', 'i_xcatbed_blue'], ['hang_embroidery', 'hang_hooks', 'hang_poster', 'hang_clock', 'hang_plate'],
               [], 1),
    'scholar': (['wains_green', 'stripe_green', 'wood', 'paint_gray'], ['f_herring_dark', 'f_carpet_gray', 'f_panel'], ['i_win_tall0', 'i_win_lattice0', 'i_win_curtain3'], ['leaf', 'slate', 'red'], ['wood'],
                ['study', 'bed', 'kitchen', 'living'], ['i_xbookpile_red', 'i_xbookpile2', 'i_xabacus', 'i_xglobe', 'i_xbookpile_blue', 'i_xlampt_teal', 'i_xbust'], ['i_mapx0', 'hang_diploma', 'hang_butterflies', 'hang_barometer', 'hang_painting'],
                [], 1),
    'carpenter': (['timber', 'wood', 'rubble'], ['f_concrete', 'f_planks_dark', 'f_cobble'], ['i_win_slit0', 'i_win_sash0', 'i_win_shutter3'], ['red', 'leaf'], ['plank', 'thatch'],
                  ['work', 'kitchen', 'bed', 'store'], ['i_xsawhorse', 'i_xtoolchest', 'i_xbucket', 'i_xcrate0', 'i_xstool_plank', 'i_xbarrel0'], ['i_toolwall', 'hang_hooks', 'hang_calendar', 'hang_horseshoe'],
                  ['i_xbench', 'i_xlathe', 'i_xsawhorse', 'i_xgrindstone', 'i_xtoolchest', 'i_workbench'], 0),
    'cook': (['tiled', 'paint_yellow', 'limewash'], ['f_bw', 'f_terracotta', 'f_tile_blue', 'f_hex'], ['i_win_sash0', 'i_win_box0', 'i_win_curtain0'], ['red', 'white', 'yellow'], ['plank'],
             ['kitchen', 'living', 'bed', 'store'], ['i_xsack0', 'i_xsack3', 'i_xbarrel1', 'i_xcrate0', 'i_xcrate1', 'i_xbasket1', 'i_xplant_herbs', 'i_xchurn', 'i_xbutter'], ['hang_pans', 'hang_herbs', 'hang_plate', 'hang_wshelf', 'hang_pans'],
             [], 1),
    'hermit': (['rubble', 'tin', 'wood', 'timber'], ['f_clay', 'f_cobble', 'f_planks_dark'], ['i_win_slit0', 'i_win_shutter3'], ['slate', 'cream'], ['thatch'],
               ['bedsit', 'store'], ['i_xcrate0', 'i_xbucket', 'i_xlantern', 'i_xsack1', 'i_xbarrel0', 'i_xstool_thatch', 'i_xwaterbarrel'], ['hang_hooks', 'hang_herbs', 'hang_horseshoe'],
               [], 0),
    'hunter': (['timber', 'wood', 'halftimber'], ['f_planks_dark', 'f_flag', 'f_wood'], ['i_win_shutter3', 'i_win_lattice0'], ['leaf', 'red'], ['wood', 'thatch'],
               ['living', 'bed', 'store', 'kitchen'], ['i_xsaddle', 'i_xtrunk_thatch', 'i_xbarrel0', 'i_xlantern', 'i_xcatbed_teal', 'i_xstool_wood'], ['hang_antlers', 'hang_fish', 'hang_landscape', 'hang_horseshoe', 'hang_hooks'],
               [], 0),
    'potter': (['limewash', 'paint_yellow', 'rubble'], ['f_terracotta', 'f_clay', 'f_flag'], ['i_win_arch0', 'i_win_shutter1'], ['orange', 'teal'], ['thatch'],
               ['work', 'kitchen', 'bed'], ['i_xvase_blue', 'i_xvase_red', 'i_xvase_teal', 'i_xvase_yellow', 'i_xbucket', 'i_xsack2'], ['hang_wshelf', 'hang_plate', 'hang_wshelf', 'hang_plate'],
               ['i_xpotter', 'i_xkachel_tile', 'i_lowshelfx0', 'i_xcup_thatch', 'i_xpotter'], 0),
}
POOL = {
    'town': ['elder', 'captain', 'student', 'family', 'weaver', 'scholar', 'musician', 'collector', 'cook', 'painter', 'gardener', 'carpenter', 'fisher', 'potter'],
    'b_hut': ['fisher', 'hermit', 'carpenter', 'hunter', 'gardener', 'weaver', 'potter'],
    'b_farmhouse': ['family', 'cook', 'gardener', 'elder'],
    'b_lodge': ['hunter', 'hermit', 'scholar', 'collector'],
}


QPOOL = {'ol_': ['elder', 'weaver', 'cook', 'potter', 'musician', 'family', 'carpenter', 'student'], 'mk_': ['collector', 'captain', 'scholar', 'musician', 'elder', 'cook', 'family'],
         'te_': ['painter', 'gardener', 'captain', 'student', 'collector', 'family', 'musician'], 'ch_': ['scholar', 'elder', 'gardener', 'family', 'hunter', 'weaver'],
         'sy_': ['carpenter', 'fisher', 'student', 'hermit', 'cook'], 'fr_': ['fisher', 'hermit', 'family', 'weaver', 'fisher', 'potter']}
# ───────────── floor plans ─────────────
def l_single(mk, rr):
    R = mk(rr.choice((11, 13, 15)), rr.choice((9, 10, 11))); R.box(); return R, ['main']


def l_alcove(mk, rr):
    R = mk(rr.choice((13, 15)), 12); R.alcove(5, 3, rr.choice((1, None, R.w - 6))); return R, ['main', 'alc']


def l_L(mk, rr):
    R = mk(rr.choice((15, 17)), 13); R.L(rr.choice((5, 6)), 4, rr.choice(('tr', 'tl'))); return R, ['main', 'wing']


def l_side(mk, rr):
    R = mk(rr.choice((17, 19)), rr.choice((10, 11))); R.splitv(rr.choice((8, 9, 10)), 5); return R, ['a', 'b']


def l_frontback(mk, rr):
    R = mk(rr.choice((13, 15)), 15); R.splith(7, rr.choice((2, 5, R.w - 5))); return R, ['front', 'back']


def l_three(mk, rr):
    R = mk(17, 15); R.carve(1, 3, 15, 13); R.wallh(7, 1, 15, doors=[3, 11]); R.wallv(8, 3, 6)
    R.Z.update(front=(1, 10, 15, 13), bl=(1, 3, 7, 6), br=(9, 3, 15, 6)); return R, ['front', 'bl', 'br']


def l_corridor(mk, rr):
    R = mk(21, 11); R.carve(1, 3, 19, 9); R.wallv(7, 3, 9, doors=[5]); R.wallv(13, 3, 9, doors=[6])
    R.Z.update(mid=(8, 3, 12, 9), left=(1, 3, 6, 9), right=(14, 3, 19, 9)); return R, ['mid', 'left', 'right']


def l_suite(mk, rr):
    R = mk(19, 14); R.splitv(9, 9); R.wallh(6, 10, 17, doors=[13])
    R.Z.update(a=(1, 3, 8, 12), bt=(10, 3, 17, 5), bb=(10, 9, 17, 12)); return R, ['a', 'bb', 'bt']


def l_cross(mk, rr):
    R = mk(17, 12); R.cross(4, 2, 1); return R, ['main', 'left', 'right']


def l_octagon(mk, rr):
    R = mk(13, 12); R.octagon(2); R.Z['main'] = R.Z['mid']; return R, ['main']


def l_bays(mk, rr):
    R = mk(15, 13); R.bays(2, 3); return R, ['main', 'bay0', 'bay1']


def l_long(mk, rr):
    R = mk(9, 17); R.splith(8, 3); return R, ['front', 'back']


def l_niches(mk, rr):
    R = mk(17, 11); R.niches(3, [(4, 7)]); return R, ['main', 'nl0', 'nr0']


def l_four(mk, rr):
    R = mk(19, 16); R.carve(1, 3, 17, 14); R.wallh(7, 1, 17, doors=[3, 13]); R.wallv(9, 3, 6); R.wallv(9, 10, 14, doors=[11])
    R.Z.update(fl=(1, 10, 8, 14), fr=(10, 10, 17, 14), bl=(1, 3, 8, 6), br=(10, 3, 17, 6)); return R, ['fl', 'fr', 'bl', 'br']


# ───────────── filling up: no room stays half empty ─────────────
# What a room takes when its floor is still too open after its own furniture (share of blocked floor below FILL_TO):
# (pieces for the back wall, pieces for the side walls and front corners, a group for the open floor)
FILL = {'living': ('books|vitrine|dresser|clock|lowshelf|piano', 'plant|lampf|chest|armchair|home_vase|basket|trunk', 'dine'),
        'kitchen': ('cupboard|pantry|kcounter|lowshelf', 'barrel|sack|basket|crate|plant|home_bucket', 'dine'),
        'bed': ('dresser|lowshelf|wardrobe|narrow|trunk', 'chest|plant|armchair|home_suitcase|basket|home_laundry', 'seat'),
        'bedsit': ('books|lowshelf|dresser|cupboard|narrow', 'plant|chest|basket|barrel|lampf|armchair', 'dine'),
        'study': ('books|filing|vitrine|lowshelf', 'plant|lampf|study_globe|armchair|home_bust', 'seat'),
        'work': ('lowshelf|crate|barrel|goods1', 'crate|barrel|sack|basket', 'dine'),
        'store': ('barrel|crate|sack|lowshelf', 'sack|barrel|crate|basket', None),
        'bath': ('lowshelf|narrow', 'home_laundry|basket|plant|home_bucket', None),
        'hall': ('dresser|lowshelf|clock', 'plant|home_vase|chest', None)}
FILL_TO = 0.30


def _rooms_TABLE():
    import rooms as _r
    return _r._TABLE


def zshare(R, z):
    x0, y0, x1, y1 = zrect(R, z)
    cells = [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1) if (x, y) in R.F]
    return (sum(1 for c in cells if c in R.B) / float(len(cells)) if cells else 1.0), cells


def fillup(R, P, plan, rr):
    """Furnishes on where a room is still too open: a table with chairs or a seat with a side table on the open floor,
    then more pieces against the back wall and along the side walls, front corners first. Passages, doors and the
    walk between them stay free (Room.put); nothing is stood in the open without belonging to a group."""
    for z, role, inz in plan:
        cfg = FILL.get(role)
        if len(plan) == 1:                                   # a house of one room: all of it
            z = (1, 3, R.w - 2, R.h - 2)
        sh, cells = zshare(R, z)
        if not cfg or len(cells) < 8 or sh >= FILL_TO:
            continue
        x0, y0, x1, y1 = zrect(R, z)
        back, wall, group = cfg
        has = lambda rx: any(_re.search(rx, R.objs[i][0]) for i, cs, so in R.stood if set(cs) & set(cells))
        if group == 'dine' and not any(_rooms_TABLE().search(R.objs[i][0]) for i, cs, so in R.stood if set(cs) & set(cells)):
            for dx in (0, 2, -2, 1, -1):
                if table_set(R, P, z, 'tround|tcloth', 2, dx=dx, dy=1):
                    break
        elif group == 'seat' and not has(r'xarm|rocker'):
            for x in (x0, x1):
                for y in range(y1, y0 + 1, -1):
                    if R.put(R.v(P('armchair|rocker'), 'e' if x == x0 else 'w'), x, y):
                        R.put(P('tside|lampt|lampf'), x, y - 1)
                        break
                else:
                    continue
                break
        side = sorted([c for c in cells if c[1] > y0 and ((c[0] - 1, c[1]) not in R.F or (c[0] + 1, c[1]) not in R.F)], key=lambda c: (-c[1], c[0]))
        side = side[0::2] + side[1::2]                       # spread over both walls instead of filling one from the front
        prefs = [x0, x1, (x0 + x1) // 2, x0 + 2, x1 - 2]
        for k in range(10):
            if zshare(R, z)[0] >= FILL_TO:
                break
            if k % 2 == 0:
                b_ = None
                for _try in range(6):                        # one clock, piano, glass cabinet to a house
                    c_ = P(back)
                    m_ = c_ and _re.search(r'clock|piano|vitrine|filing', c_)
                    if c_ and not (m_ and any(m_.group(0) in o[0] for o in R.objs)):
                        b_ = c_
                        break
                if b_:
                    atwall(R, b_, z, prefs[(k // 2) % len(prefs)])
            else:
                n_ = None
                for _try in range(6):                        # nothing twice, and one easy chair to a room
                    c_ = P(wall)
                    if c_ and not any(o[0] == c_ for o in R.objs) and not (_re.search(r'arm|wing|rocker', c_) and has(r'arm|wing|rocker')):
                        n_ = c_
                        break
                for c in side:
                    if n_ and c not in R.used and not any((c[0], c[1] + d) in R.B for d in (-1, 1)) and R.put(R.v(n_, 'e' if (c[0] - 1, c[1]) not in R.F else 'w'), c[0], c[1]):
                        break


def washcorner(R, P, z):
    """A house without a bathroom washes in a corner of the bedroom: wash stand, towel rack, a mirror over it."""
    p = atwall(R, 'i_xwashstand', z, zrect(R, z)[2], air=True) or atwall(R, 'i_xwashstand', z, zrect(R, z)[0], air=True)   # wider than its cell: air either side
    if p:
        for dx in (2, -2):
            if not ({(p[0] + dx + 1, p[1]), (p[0] + dx - 1, p[1])} & R.B) and R.put('i_towelrack', p[0] + dx, p[1]):
                break
        m = P('hang_mirror', True)
        if m:
            R.hang(m, p[0], p[1] - 1)
    if not p:                                                # no room at the back wall: against a side wall
        x0, y0, x1, y1 = zrect(R, z)
        for y in range(y0 + 1, y1 + 1):
            for x in (x0, x1):
                if (x, y) in R.F and ((x - 1, y) not in R.F or (x + 1, y) not in R.F) and not ({(x - 1, y), (x + 1, y), (x, y - 1)} & R.B) and R.put(R.v('i_xwashstand', 'e' if x == x0 else 'w'), x, y):
                    return (x, y)
    return p


LAYOUTS = [l_single, l_side, l_alcove, l_frontback, l_L, l_three, l_cross, l_corridor, l_bays, l_suite, l_niches, l_octagon, l_long, l_four]
SMALL = [l_single, l_alcove, l_L, l_octagon, l_niches, l_side, l_bays, l_frontback, l_cross]


def finish(R, P, hang, sig, rr, nh=4, ns=4, wins=None, mat=True):
    if hang:
        R.walls([P(h, True) for h in hang], nh)
    sig = [s_ for s_ in sig if s_ in R.SM]
    rr.shuffle(sig)
    for s_ in [x for x in sig if R.SM[x][4] >= 2][:2]:
        c = [p for p in sorted(R.F) if p not in R.used and (p[0], p[1] - 1) not in R.F]
        rr.shuffle(c)
        for x, y in c[:6]:
            if R.putl(s_, x, y):
                break
    R.scatter([x for x in sig if R.SM[x][4] < 2 and R.SM[x][5] < 2], ns)
    if wins:
        R.winstyle = wins
    if mat:
        m = P('rug_mat', True)
        if m:
            R.objs.append((m, R.ex * 16, (R.h - 2) * 16 + 14))


def home(name, rid, SM, D, seed):
    import rooms as _rooms
    _rooms.CUR.update(rid=rid, flip='later')
    rr = random.Random(zlib.crc32(rid.encode()))
    if name[:3] in QPOOL:                                      # the quarters of the port have their own people
        POOL[name] = POOL.get(name) or QPOOL[name[:3]]
    pool = POOL.get(name, POOL['town'])
    n = nth('home:' + ('town' if name not in POOL else name[:3] if name[:3] in QPOOL else name))
    ch = pool[n % len(pool)]
    walls, floors, wins, cols, woods, rooms, sig, hang, tools, rich = CH[ch]
    lays = SMALL if name in ('b_hut', 'b_lodge') or name[:3] == 'fr_' or ch == 'hermit' else LAYOUTS
    lay = lays[(n * 3 + n // len(pool)) % len(lays)] if name not in POOL else lays[(n * 2 + 1) % len(lays)]
    k = n // len(pool) + rr.randrange(2)
    mat, floor = walls[k % len(walls)], floors[(k + n // 3) % len(floors)]
    R, zones = lay(lambda w, h: Room(w, h, mat, floor, SM, D, seed, True), rr)
    R.clean = True                                           # every piece stands where its picture has room (Room.put)
    main = zones[0]
    ex_want = (zrect(R, main)[0] + zrect(R, main)[2] + 1) // 2
    R.exit(ex_want)
    want = DOORS.get(rid)                                    # the side the door was on when the house was first built: it stays there
    flip = None if want is None or R.ex * 2 == R.w else want != R.ex
    R.reserve(rid, flip)
    P = Pick(R, rr, cols, woods)
    # Which room is what. A house has a place to cook and a place to sleep before it has anything else; a wide room that
    # would have to be both is furnished in two halves (kitchen end and living or sleeping end), each against its own wall.
    area = lambda z: (zrect(R, z)[2] - zrect(R, z)[0] + 1) * (zrect(R, z)[3] - zrect(R, z)[1] + 1)
    zs = [main] + sorted(zones[1:], key=lambda z: -area(z))
    big = [z for z in zs if area(z) > 12]
    first = rooms[0]
    if first == 'bedsit':
        order = ['bedsit'] + [r for r in rooms[1:] if r != 'bedsit']
    else:
        order = [first] + [r for r in ('bed', 'kitchen') if r != first] + [r for r in rooms[1:] if r not in ('bed', 'kitchen', first, 'bath')]
    parts = []                                               # (zone or rect, the zone it lies in or None)
    for z in big:
        x0, y0, x1, y1 = zrect(R, z)
        if x1 - x0 + 1 >= 10 and y1 - y0 + 1 >= 4 and len(big) + len([p_ for p_ in parts if p_[1]]) // 2 < len(order):
            xm = (x0 + x1) // 2
            halves = [(x0, y0, xm, y1), (xm + 1, y0, x1, y1)]
            if R.ex > xm:                                    # the half with the door first: it is the main room
                halves.reverse()
            parts += [(h_, z) for h_ in (halves if z == main else halves[::-1])]
        else:
            parts.append((z, None))
    if len(parts) == 1 and first != 'bedsit':
        order = ['bedsit' if first != 'work' else 'work']
    elif len(parts) == 2 and first in ('living', 'study'):   # two rooms: the kitchen is the room one lives in
        order = ['kitchen', 'bed']
    elif first == 'bedsit':                                  # more than one room: nobody cooks and sleeps in the same one
        order = ['kitchen', 'bed'] + [r for r in rooms[1:] if r not in ('kitchen', 'bed', 'bedsit', 'bath')]
    plan = []
    for i, (z, inz) in enumerate(parts):
        plan.append((z, order[i % len(order)], inz))
    k = 0
    for z in zs:
        if z in big:
            continue
        x0, y0, x1, y1 = zrect(R, z)
        got = [r for _, r, _ in plan]
        role = 'bed' if 'bed' not in got and 'bedsit' not in got and x1 - x0 >= 1 and y1 - y0 >= 2 else ('bath' if k % 2 == 0 and 'bath' not in got else 'store')
        k += 1
        plan.append((z, role, None))
    got = [r for _, r, _ in plan]
    if 'bath' not in got:                                    # a house of four rooms and more has a bathroom
        cand = [i for i, (z, role, inz) in enumerate(plan) if i >= 1 and not inz and role not in ('bed', 'bedsit') and (i >= 3 or (len(plan) >= 3 and area(z) <= 24))
                and (role != 'kitchen' or 'bed' in got or 'bedsit' in got)]
        if cand:
            i = min(cand, key=lambda i: area(plan[i][0]))
            plan[i] = (plan[i][0], 'bath', None)
    R.wantwash = 'bath' not in [r for _, r, _ in plan]         # no bathroom: a wash stand stands with the bed
    hangs = list(hang)
    R.plan = [(zrect(R, z), role) for z, role, _ in plan]    # what each part of the house is (for whoever hides things in it)
    R.winstyle = wins
    wd = max([(SM[R.nm(n_)][2] + 15) // 16 for n_ in wins if R.nm(n_) in SM] or [2])
    done_ = set()
    for z, role, inz in plan:                                # every room keeps a stretch of its back wall for a window
        key = inz or z
        if key not in done_ and R.window_bay(z, wd):
            done_.add(key)
    for i, (z, role, inz) in enumerate(plan):
        zr = zrect(R, z)
        if i and not inz and role in ROLEFLOOR:
            R.refloor(zr, ROLEFLOOR[role][(n + i) % len(ROLEFLOOR[role])])
        if i and not inz and role in ROLEWALL:
            R.wallz(zr, ROLEWALL[role][(n + i * 2) % len(ROLEWALL[role])])
        hangs += (ROLE[role](R, P, z, rich, tools) if role == 'work' else ROLE[role](R, P, z, rich))[:2]
    got = [r for _, r, _ in plan]
    mz = zrect(R, main)
    if 'bed' not in got and 'bedsit' not in got:              # everybody sleeps somewhere: a cot in a front corner, away from the cooker
        atwall(R, P('bed|cot'), main, mz[2]) or atwall(R, P('cot'), main, mz[0])
    if 'kitchen' not in got and 'bedsit' not in got:
        atwall(R, heat(R, P, 'stove'), main, mz[0])
        if len(plan) >= 3:                                   # the kitchen gave its room to the bath: it moves in with the main room
            atwall(R, P('ksink'), main, mz[0] + 2)
            atwall(R, P('cupboard|pantry'), main, mz[0] + 3)
    if R.wantwash and not any('washstand' in o[0] for o in R.objs):   # ... a smaller one a wash corner where it sleeps
        bz = [z for z, role, _ in plan if role in ('bed', 'bedsit')]
        any(washcorner(R, P, z_) for z_ in bz + [z for z, role, _ in plan if role not in ('bed', 'bedsit', 'hall')] + [main])
    fillup(R, P, plan, rr)
    finish(R, P, hangs, sig, rr, nh=3 + rich * 2 + len(zones), ns=3 + len(zones) + (0 if rich else 1), wins=wins)
    R.winstep, R.winoff = rr.choice((3, 4, 4, 5)), rr.randrange(3)
    f2 = rr.random() < 0.5
    R.lonely = True                                          # a chair whose table was taken out again goes as well (Room.done)
    R.nfinds, R.findseed = 2 + zlib.crc32(('finds ' + rid).encode()) % 3, zlib.crc32(('hide ' + rid).encode())   # two to four small things lie hidden in every house
    return R.done(f2 if flip is None else flip)


# ───────────── trades ─────────────
def trade(kind, name, rid, SM, D, seed):
    rr = random.Random(zlib.crc32(rid.encode()))
    n = nth(kind)
    v = n % 2
    st = {}

    def mk(w, h, mats, floors, wins, windows=True):
        R = Room(w, h, mats[n % len(mats)], floors[n % len(floors)], SM, D, seed, windows)
        R.winstyle = wins
        R.clean = kind not in __import__('rooms3').TRADE     # (a room furnished by hand keeps every piece: Room.unclip nudges there)
        st['R'] = R
        return R
    P = None
    hang, sig = [], []
    flip = n % 2 == 1
    import rooms as _rooms
    _rooms.CUR.update(rid=rid, flip=flip)
    import rooms3
    if kind in rooms3.TRADE:                                 # furnished by hand (rooms3.py)
        R, P, hang, sig = rooms3.TRADE[kind](mk, rr, n, v)
    elif kind == 'bakery':
        R = mk(19, 13, ['paint_yellow', 'tiled'], ['f_terracotta', 'f_bw'], ['i_win_shopfront0', 'i_win_box0'])
        if v == 0:
            R.splitv(12, 8, floor_b='f_flag'); shop, bake = 'a', 'b'
        else:
            R.splith(6, 13, floor_back='f_flag'); shop, bake = 'front', 'back'
        R.exit(6)
        P = Pick(R, rr, ['yellow', 'red'], ['plank'])
        R.wallz(bake, 'brick')
        x0, y0, x1, y1 = zrect(R, shop)
        R.back(shop, ['i_xgoods0', 'i_xgoods0', 'i_xgoods1'] if v == 0 else ['i_xgoods0', 'i_xcup_plank', 'i_xgoods0', 'i_xgoods1'])
        R.putl('i_xcounter0', x0 + 2, y0 + 3)
        table_set(R, P, (x0, y1 - 3, x0 + 4, y1), 'tcloth|tround', 2)
        if v:
            table_set(R, P, (x1 - 5, y1 - 3, x1, y1), 'tcloth|tround', 2)
        R.back(bake, ['i_firex_brick', 'i_xrange', 'i_xkcount_plank'][:2 if v == 0 else 3])
        R.side(bake, 'R', ['i_xsack0', 'i_xsack0', 'i_xbarrel0', 'i_xcrate1'])
        near(R, 'i_xlong_plank', zrect(R, bake)[0] + 1, zrect(R, bake)[3] - 1)
        hang, sig = ['hang_wshelf', 'hang_plate', 'hang_board', 'hang_clock', 'hang_pans'], ['i_xbasket0', 'i_xsack0', 'i_xflowers_yellow', 'i_xbasket2', 'i_xplant_herbs']
    elif kind == 'grocer':
        R = mk(17, 13, ['wains_cream', 'paint_green'], ['f_planks_light', 'f_hex'], ['i_win_shopfront1', 'i_win_sash0'])
        R.L(5, 4, 'tr'); R.exit(7)
        P = Pick(R, rr, ['leaf', 'red'], ['plank'])
        R.back('wing', ['i_xgoods1', 'i_xgoods2', 'i_xgoods3', 'i_xapo_plank'])
        R.putl('i_xcounter1', 2, 6)
        R.side('main', 'R', ['i_xgoods3', 'i_xpantry_red'], 8, 11)
        for i, x in enumerate((2, 3, 4, 8, 9, 10)):
            R.put(('i_xcrate0', 'i_xcrate1', 'i_xcrate2', 'i_xbarrel1', 'i_xsack3', 'i_xbasket1')[i], x, 9 if i < 3 else 8)
        R.back((12, 7, 15, 11), ['i_xicebox', 'i_xbarrel3'])
        hang, sig = ['hang_board', 'hang_wshelf', 'hang_calendar', 'hang_herbs', 'hang_clock'], ['i_xsack0', 'i_xsack1', 'i_xbarrel0', 'i_xbasket0', 'i_xcrate2', 'i_xchurn']
    elif kind == 'post':
        R = mk(17, 13, ['wains_blue', 'paint_blue'], ['f_chess', 'f_bw'], ['i_win_tall0', 'i_win_sash0'])
        R.splith(6, 3 if v == 0 else 11, floor_back='f_planks_dark'); R.exit(8)
        P = Pick(R, rr, ['blue', 'red'], ['wood'])
        R.back('back', ['i_xgoods9', 'i_mail', 'i_xsafe', 'i_xfiling_wood', 'i_xgoods9'])
        near(R, 'i_xtyping', 8, 5)
        f = zrect(R, 'front')
        R.putl('i_xcounter2', 6 if v == 0 else 4, f[1] + 1)
        R.putl('i_bench_in', f[0], f[3]); R.put('i_xflag_blue', f[2], f[1] + 1); R.put('i_xscales' if 'i_xscales' in SM else 'i_xsack1', f[2], f[3])
        R.put('i_xcrate0', f[2] - 1, f[3])
        hang, sig = ['i_mapx0', 'hang_calendar', 'hang_clock', 'hang_board', 'hang_poster', 'hang_keys'], ['i_xsack1', 'i_xcrate0', 'i_xplant_ficus', 'i_xsuitcase_blue', 'i_xtrunk_plank']
    elif kind == 'chandler':
        R = mk(17, 13, ['timber', 'wood'], ['f_planks_dark', 'f_wood'], ['i_win_porthole0', 'i_win_shopfront2'])
        R.bays(3, 3); R.exit(8)
        P = Pick(R, rr, ['blue', 'teal'], ['wood'])
        R.back('bay0', ['i_xgoods5', 'i_xgoods6']); R.back('bay1', ['i_xgoods8', 'i_xgoods3']); R.back('bay2', ['i_xnetframe', 'i_xapo_wood'])
        R.putl('i_xcounter3', 7, 8)
        R.side('main', 'L', ['i_xbarrel2', 'i_coil', 'i_anchor', 'i_xbarrel0'], 7, 11)
        R.side('main', 'R', ['i_xtrunk_wood', 'i_xcrate3', 'i_xshipmodel'], 7, 11)
        hang, sig = ['hang_wheel', 'hang_buoy', 'hang_anchor', 'hang_barometer', 'i_oars', 'i_net', 'hang_fish'], ['i_coil', 'i_xlantern', 'i_xbucket', 'i_xbarrel2', 'i_xcrate3', 'i_xsack1']
    elif kind == 'tavern':
        R = mk(21, 15, ['halftimber', 'wood'], ['f_planks_dark', 'f_flag'], ['i_win_lattice0'])
        if v == 0:
            R.alcove(7, 3, 12); nook = 'alc'
        else:
            R.L(7, 4, 'tl'); nook = 'wing'
        R.exit(10)
        P = Pick(R, rr, ['red', 'leaf'], ['wood'])
        m = zrect(R, 'main')
        R.back(nook, ['i_barshelf', 'i_keg', 'i_xbarrel0'])
        nz = zrect(R, nook)
        R.putl('i_xcounter4', nz[0] + 1, nz[3] + 2)
        for i in range(3):
            R.put(P('stool'), nz[0] + 1 + i, nz[3] + 3, solid=False)
        R.back((m[0], m[1], 10, m[3]) if v == 0 else (9, m[1], m[2], m[3]), ['i_firex_cobble' if v == 0 else 'i_firex_rock', 'i_xbarrel0'])
        for i, (x, y) in enumerate(((3, m[3] - 4), (3, m[3] - 1), (14, m[3] - 1), (8, m[3] - 3))):
            p = near(R, P('tround'), x, y, rad=1)
            if p:
                R.put(P('stool'), p[0], p[1] + 1, solid=False); R.put(P('stool'), p[0] + 1, p[1] + 1, solid=False); R.put(P('stool'), p[0] - 1, p[1], solid=False)
        near(R, 'i_pianox_wood', m[2] - 2, m[3] - 4)
        hang, sig = ['hang_antlers', 'hang_fish', 'hang_sconce', 'hang_landscape', 'i_dart', 'hang_sconce', 'hang_wshelf'], ['i_xbarrel0', 'i_keg', 'i_xhatstand_blue', 'i_xcrate3', 'i_xcandelabra', 'i_xguitar_thatch']
    elif kind == 'guesthouse':
        R = mk(23, 16, ['stripe_green', 'flower_yellow'], ['f_herring', 'f_carpet_ochre'], ['i_win_curtain1', 'i_win_curtain3', 'i_win_box2'])
        R.carve(1, 3, 21, 14); R.wallh(7, 1, 21, doors=[3, 10, 17]); R.wallv(7, 3, 6); R.wallv(14, 3, 6)
        R.Z.update(front=(1, 10, 21, 14), r0=(1, 3, 6, 6), r1=(8, 3, 13, 6), r2=(15, 3, 21, 6))
        R.exit(11)
        P = Pick(R, rr, ['leaf', 'red'], ['wood'])
        for i, z in enumerate(('r0', 'r1', 'r2')):
            R.refloor(R.Z[z], ('f_carpet_pink', 'f_carpet_teal', 'f_carpet_purple')[i]); R.wallz(z, ('flower_pink', 'stripe_blue', 'diamond_purple')[(i + n) % 3])
            P.cols = [('pink', 'teal', 'purple')[i]]
            r_bed(R, P, z, 1, double=i == 2)
        P.cols = ['leaf', 'red']
        R.putl('i_xcounter7', 15, 11)
        R.back((1, 10, 9, 14), ['i_booksx1', 'i_xclock_wood'])
        rugat(R, P('rug_persianbig'), 5, 12, True)
        near(R, P('sofa'), 3, 12); near(R, P('tcoffee'), 3, 13); R.put(P('armchair'), 7, 13)
        R.put('i_xhatstand_red', 21, 14); R.put('i_xsuitcase_leaf', 13, 14); R.put('i_xplant_palm', 1, 14)
        hang, sig = ['hang_keys', 'hang_landscape', 'hang_mirror', 'hang_painting', 'hang_sconce', 'hang_clock'], ['i_xsuitcase_red', 'i_xvase_red', 'i_xplant_fern', 'i_xlampf_cream']
    elif kind == 'school':
        R = mk(19, 14, ['wains_green', 'paint_yellow'], ['f_planks_light', 'f_wood'], ['i_win_tall0'])
        R.splitv(14, 9, floor_b='f_flag'); R.exit(7)
        P = Pick(R, rr, ['blue', 'leaf'], ['plank'])
        for x in (3, 7):
            R.hang('i_hang_board0', x, 2)
        R.putl('i_xteacher', 5, 4); R.put('i_xglobe', 11, 3); R.put('i_xabacus', 1, 3); R.put('i_xflag_red', 12, 4)
        R.grid((1, 6, 13, 12), 'i_xschooldesk', 3, 2, mx=1, my=0)
        R.back('b', ['i_booksx0', 'i_lowshelfx1'])
        R.side('b', 'R', ['i_xshoes', 'i_xtrunk_plank', 'i_xstand_slate'], 6, 12)
        R.put('i_xdrum_red', 15, 8)
        R.wallz('b', 'paint_blue')
        hang, sig = ['i_mapx0', 'hang_hooks', 'hang_poster', 'hang_clock', 'hang_butterflies', 'hang_calendar'], ['i_xblocks', 'i_xbookpile_blue', 'i_xplant_snake', 'i_xbucket']
    elif kind == 'customs':
        R = mk(23, 15, ['wains_blue', 'rubble'], ['f_flag', 'f_bw'], ['i_win_tall0', 'i_win_blinds0'])
        R.carve(1, 3, 21, 13); R.wallv(14, 3, 13, doors=[9]); R.wallh(7, 15, 21, doors=[17])
        R.Z.update(main=(1, 3, 13, 13), store=(15, 3, 21, 6), office=(15, 10, 21, 13))
        R.exit(7)
        P = Pick(R, rr, ['blue', 'slate'], ['wood'])
        R.refloor(R.Z['store'], 'f_concrete'); R.wallz('store', 'brick'); R.refloor(R.Z['office'], 'f_carpet_blue')
        R.back('main', ['i_xfiling_slate', 'i_xgoods9', 'i_xfiling_wood', 'i_booksx4', 'i_xclock_wood'])
        R.putl('i_xcounter7', 2, 7); R.putl('i_xcounter7', 8, 7)
        R.putl('i_bench_in', 1, 12); R.putl('i_bench_in', 10, 12); R.put('i_xflag_blue', 1, 4); R.put('i_xflag_red', 13, 4)
        R.back('store', ['i_xcrate3', 'i_xtrunk_wood', 'i_xbarrel0', 'i_xcrate0']); R.side('store', 'R', ['i_xsack1', 'i_xchest_wood'], 4, 6)
        R.back('office', ['i_xsafe', 'i_xapo_wood']); near(R, 'i_xtyping', 17, 12); R.put('i_xarm_blue', 21, 13)
        hang, sig = ['i_hang_board1', 'i_mapx1', 'hang_diploma', 'hang_keys', 'hang_calendar', 'hang_clock'], ['i_xsuitcase_blue', 'i_xcrate0', 'i_xtrunk_thatch', 'i_xplant_ficus']
    elif kind == 'harbormaster':
        R = mk(17, 13, ['wains_blue', 'stripe_blue'], ['f_herring_dark', 'f_panel'], ['i_win_bay0', 'i_win_porthole0'])
        R.alcove(9, 3, 4); R.exit(8)
        P = Pick(R, rr, ['blue', 'red'], ['wood'])
        R.winstep, R.winoff = 5, 3
        near(R, 'i_xtyping', 7, 5) or near(R, 'i_desk', 7, 5)
        R.put('i_xwing_slate', 5, 4)
        R.put('i_telescope', 11, 4) or R.put('i_xglobe', 12, 4)
        m = zrect(R, 'main')
        R.back((1, m[1], 3, m[3]), ['i_booksx2']); R.back((13, m[1], 15, m[3]), ['i_xfiling_wood', 'i_xsafe'])
        R.side('main', 'L', ['i_xshipmodel', 'i_xchest_wood'], 8, 11); R.side('main', 'R', ['i_xglobe', 'i_xclock_wood'], 8, 11)
        rugat(R, 'i_rug2_persian_blue', 8, 9, True)
        R.putl('i_bench_in', 3, 11)
        hang, sig = ['i_mapx1', 'hang_barometer', 'hang_wheel', 'hang_diploma', 'hang_keys', 'hang_landscape'], ['i_xlantern', 'i_xflag_blue', 'i_xplant_palm', 'i_coil']
    elif kind == 'smithy':
        R = mk(17, 12, ['rubble', 'brick'], ['f_cobble', 'f_clay'], ['i_win_slit0'])
        R.L(6, 3, 'tl'); R.exit(8)
        P = Pick(R, rr, ['red'], ['thatch'])
        R.back('wing', ['i_xforge', 'i_xbellows', 'i_xwaterbarrel', 'i_xtoolchest'])
        near(R, 'i_xanvil', 10, 5) or near(R, 'i_anvil', 10, 5)
        R.put('i_xgrindstone', 14, 6)
        m = zrect(R, 'main')
        R.back((1, m[1], 6, m[3]), ['i_xbench'])
        R.side('main', 'L', ['i_xbarrel0', 'i_xsack2', 'i_xcrate0'], 8, 10); R.side('main', 'R', ['i_xsaddle', 'i_xbucket', 'i_xsawhorse'], 7, 10)
        hang, sig = ['i_toolwall', 'hang_horseshoe', 'hang_hooks', 'i_toolwall', 'hang_horseshoe'], ['i_xbucket', 'i_xsack2', 'i_xlantern', 'i_xstool_thatch']
    elif kind == 'smokehouse':
        R = mk(18, 13, ['timber', 'brick', 'tin'], ['f_concrete', 'f_clay', 'f_planks_dark'], ['i_win_slit0'])
        if v == 0:
            R.splitv(11, 8, floor_b='f_flag'); smoke, shop = 'a', 'b'; R.exit(14)
        else:
            R.splith(6, 4, floor_back='f_cobble'); smoke, shop = 'back', 'front'; R.exit(9)
        P = Pick(R, rr, ['blue'], ['thatch'])
        R.wallz(smoke, 'brick')
        sz = zrect(R, smoke)
        if v == 0:
            R.grid((sz[0], sz[1], sz[2], sz[3]), 'i_xsmoker', 4, 4, mx=1, my=1)
        else:
            R.back(smoke, ['i_xsmoker', 'i_xsmoker', 'i_xsmoker', 'i_xbarrel2'])
        z = zrect(R, shop)
        R.putl('i_xcounter6', z[0] + (0 if v == 0 else 3), z[1] + 2)
        R.side(shop, 'R', ['i_xbarrel2', 'i_xcrate3', 'i_xbasket2', 'i_xsack1'], z[1] + 1, z[3])
        hang, sig = ['hang_fish', 'hang_hooks', 'i_net', 'hang_fish', 'hang_board'], ['i_xbarrel2', 'i_xbasket2', 'i_xbucket', 'i_xcrate3', 'i_xsack1', 'i_xwaterbarrel']
    elif kind == 'townhall':
        R = mk(21, 16, ['wains_cream'], ['f_chess'], ['i_win_tall0', 'i_win_arch0'])
        R.cross(4, 4, 1); R.exit(10)
        P = Pick(R, rr, ['red', 'blue'], ['wood'])
        R.refloor(R.Z['left'], 'f_carpet_red'); R.refloor(R.Z['right'], 'f_herring_dark')
        R.put('i_xpulpit_red', 10, 4); R.put('i_xflag_red', 7, 3); R.put('i_xflag_blue', 13, 3)
        for y in (7, 10):
            R.putl('i_xlong_wood', 7, y); R.putl('i_xlong_wood', 11, y)
            for x in range(7, 14):
                R.put(P('chair'), x, y + 1, solid=False)
        rugat(R, 'i_rug2_runnerv_red', 10, 13)
        R.back('left', ['i_xsafe', 'i_xfiling_wood']); near(R, 'i_xtyping', 1, 11); R.put('i_xwing_red', 4, 13)
        R.back('right', ['i_booksx4', 'i_xvit_wood']); R.put('i_xbust', 19, 12); R.put('i_xglobe', 17, 13); R.putl('i_bench_in', 17, 10)
        hang, sig = ['hang_painting', 'i_mapx0', 'hang_diploma', 'hang_painting', 'hang_tapestry', 'hang_clock', 'hang_sconce'], ['i_xplant_palm', 'i_xplant_ficus', 'i_xcandelabra', 'i_xarmor']
    elif kind in ('church', 'chapel'):
        big = kind == 'church'
        if big:
            R = mk(21, 18, ['limewash'], ['f_flag'], ['i_win_stained0', 'i_win_stained1', 'i_win_stained2'])
            R.cross(4, 2, 7); R.exit(10)
            R.winstep, R.winoff = 3, 1
            P = Pick(R, rr, ['red', 'purple'], ['wood'])
            R.put('i_altar', 10, 4) or R.put('i_xlong_wood', 10, 4)
            R.put('i_xcandelabra', 7, 4); R.put('i_xcandelabra', 13, 4); R.put('i_xpulpit_purple', 14, 6); R.put('i_xfont', 6, 6)
            R.back('left', ['i_xorgan']); R.put(P('stool'), 2, 7, solid=False)
            R.back('right', ['i_xconfess']); R.put('i_xcandelabra', 19, 8)
            rugat(R, 'i_rug2_runnerv_red', 10, 10); rugat(R, 'i_rug2_runnerv_red', 10, 13)
            for y in (9, 11, 13, 15):
                R.putl('i_pew', 6, y); R.putl('i_pew', 11, y)
            hang, sig = ['i_hang_cross1', 'hang_tapestry', 'hang_sconce', 'hang_painting', 'i_hang_board2', 'hang_sconce'], ['i_xflowers_white', 'i_xvase_blue', 'i_xstand_slate']
        else:
            R = mk(11, 11, ['limewash', 'rubble'], ['f_flag', 'f_slate'], ['i_win_stained1', 'i_win_arch0'] if v == 0 else ['i_win_stained2', 'i_win_stained0'])
            R.octagon(1) if v == 0 else R.alcove(5, 2)
            R.exit(5)
            R.winstep, R.winoff = 3, 0
            P = Pick(R, rr, ['blue'], ['wood'])
            R.hang('i_hang_cross0', 5, 2)
            R.put('i_altar', 5, 3) or R.put('i_xlong_wood', 5, 4)
            R.put('i_xfont' if v == 0 else 'i_xcandelabra', 8, 5); R.put('i_xcandelabra', 2, 5)
            R.putl('i_pew', 1 if v else 2, 7); R.putl('i_pew', 6, 7)
            rugat(R, 'i_rug2_runnerv_blue' if v else 'i_rug2_runnerv_purple', 5, 7)
            hang, sig = ['hang_sconce', 'i_hang_board2', 'hang_painting'], ['i_xflowers_white', 'i_xvase_blue']
    elif kind == 'mill':
        R = mk(13, 13, ['rubble', 'limewash'], ['f_planks_dark', 'f_flag'], ['i_win_slit0'], True)
        R.octagon(2); R.exit()
        P = Pick(R, rr, ['cream'], ['thatch'])
        R.back('mid', ['i_gears', 'i_stairs'])
        R.putl('i_gears', 5, 7) or R.put('i_xmillstone', 6, 7)
        R.put('i_xmillstone', 3, 6); R.put('i_xmillstone', 9, 8)
        R.side('main', 'L', ['i_xsack0', 'i_xsack0', 'i_xbarrel0'], 6, 9); R.side('main', 'R', ['i_xsack0', 'i_xcrate0'], 6, 9)
        R.put('hay', 2, 10); R.put('i_xsack0', 10, 10)
        hang, sig = ['i_torch_in', 'hang_hooks', 'hang_horseshoe'], ['i_xsack0', 'i_xbucket', 'i_xlantern']
    elif kind == 'barn':
        R = mk(19, 13, ['timber', 'wood'], ['f_clay', 'f_cobble'], ['i_win_slit0'])
        R.bays(4, 3); R.exit(9)
        P = Pick(R, rr, ['red'], ['thatch'])
        for i, it in enumerate((['hay', 'hay'], ['i_xchurn', 'i_xchurn', 'i_xbutter'], ['i_xsaddle', 'i_xbucket'], ['i_xsack3', 'i_xsack0', 'i_xbarrel0'])):
            R.back('bay%d' % i, it)
            R.refloor(R.Z['bay%d' % i], 'f_planks_dark' if i % 2 else 'f_clay')
        m = zrect(R, 'main')
        R.side('main', 'L', ['hay', 'i_xsawhorse', 'i_xcrate0'], m[1] + 1, m[3]); R.side('main', 'R', ['i_xwaterbarrel', 'i_xgrindstone', 'hay'], m[1] + 1, m[3])
        near(R, 'i_xpress', 4, m[3] - 1); near(R, 'i_xbench', 11, m[3] - 1)
        hang, sig = ['hang_horseshoe', 'hang_hooks', 'i_toolwall', 'hang_herbs', 'hang_horseshoe'], ['i_xbucket', 'i_xsack3', 'i_xbasket1', 'i_xlantern', 'i_xcrate0', 'i_xchurn']
    elif kind == 'warehouse':
        R = mk(19, 13, ['brick', 'tin', 'timber'], ['f_concrete', 'f_planks_dark', 'f_cobble'], ['i_win_slit0'])
        if v == 0:
            R.carve(1, 3, 17, 11); R.wallh(6, 12, 17); R.wallv(12, 3, 5, doors=[4])
            R.Z.update(main=(1, 3, 11, 11), office=(13, 3, 17, 5))
        else:
            R.niches(3, [(4, 6), (9, 11)])
        R.exit(8)
        P = Pick(R, rr, ['slate'], ['thatch'])
        m = zrect(R, 'main')
        R.grid((m[0], m[1], m[2], m[3] - 2), 'stack', 4, 3, mx=1, my=1)
        if 'office' in R.Z:
            R.refloor(R.Z['office'], 'f_wood'); R.wallz('office', 'wains_cream')
            R.back('office', ['i_xfiling_slate', 'i_xtyping', 'i_xsafe'])
        else:
            for z, it in (('nl0', ['i_xbarrel0', 'i_xbarrel3']), ('nr0', ['i_xcrate3', 'i_xcrate0']), ('nl1', ['i_xsack1', 'i_xsack0']), ('nr1', ['i_xtrunk_thatch'])):
                R.back(z, it)
        hang, sig = ['hang_hooks', 'hang_keys', 'i_hang_board1', 'hang_calendar'], ['i_xbarrel0', 'i_xcrate0', 'i_xsack1', 'crate', 'barrel', 'i_xcrate3', 'i_xlantern', 'i_coil']
    elif kind == 'shipwright':
        R = mk(19, 13, ['timber', 'wood'], ['f_planks_light', 'f_concrete'], ['i_win_sash0', 'i_win_porthole0'])
        R.L(7, 4, 'tr'); R.exit(8)
        P = Pick(R, rr, ['blue'], ['plank'])
        R.back('wing', ['i_xbench', 'i_xlathe', 'i_xtoolchest'])
        m = zrect(R, 'main')
        near(R, 'i_workbench', 3, m[1] + 2); near(R, 'i_xsawhorse', 8, m[1] + 2); near(R, 'i_xsawhorse', 10, m[1] + 2)
        R.back((12, m[1], 17, m[3]), ['i_xapo_plank', 'i_xgoods6'])
        R.side('main', 'L', ['i_coil', 'i_xbarrel0', 'i_xgrindstone'], m[1] + 3, m[3]); R.side('main', 'R', ['i_xpress', 'i_xcrate0'], m[1] + 2, m[3])
        hang, sig = ['i_toolwall', 'i_oars', 'i_mapx1', 'hang_hooks', 'hang_wheel', 'i_toolwall'], ['i_xbucket', 'i_xshipmodel', 'i_xstool_plank', 'i_xcrate0', 'i_coil', 'i_xlantern']
    else:                                                    # boatshed
        R = mk(18, 12, ['timber', 'wood', 'tin'], ['f_planks_dark', 'f_planks_light', 'f_wood'], ['i_win_porthole0', 'i_win_slit0'])
        if v == 0:
            R.box()
        elif n % 3 == 1:
            R.L(6, 3, 'tl')
        else:
            R.alcove(8, 2)
        R.exit(9)
        P = Pick(R, rr, ['teal', 'blue'], ['thatch'])
        m = zrect(R, 'main')
        R.back('main', [['i_xnetframe', 'i_xgoods5', 'i_xtoolchest', 'i_xnetframe'], ['i_xgoods5', 'i_xnetframe', 'i_xbench'], ['i_xbench', 'i_xnetframe', 'i_xapo_thatch']][n % 3])
        R.side('main', 'L', ['i_xbarrel2', 'i_coil', 'i_xcrate3'], m[1] + 2, m[3]); R.side('main', 'R', ['i_anchor', 'i_xsawhorse', 'i_xbarrel0'], m[1] + 2, m[3])
        # the boats lie side by side on the open floor (rooms3.stock); the work on them is done at the bench by the wall
        hang, sig = ['i_oars', 'i_net', 'hang_buoy', 'hang_anchor', 'hang_fish', 'i_oars', 'hang_hooks'], ['i_xbucket', 'i_coil', 'i_xlantern', 'i_xbasket2', 'i_xbarrel2', 'i_xcrate3']
    finish(R, P, hang, sig, rr, nh=len(hang), ns=4 + v, wins=R.winstyle, mat=kind not in ('church', 'chapel', 'barn', 'mill'))
    __import__('rooms3').dense(R, kind, name, rid)
    return R.done(flip)


def build(kind, name, rid, SM, D, seed):
    return home(name, rid, SM, D, seed) if kind == 'home' else trade(kind, name, rid, SM, D, seed)


# ───────────── the rooms authored in rooms.py ─────────────
LEG = {
    'library': (['wains_green'], ['f_herring_dark']), 'hall': (['wains_cream'], ['f_planks_dark']), 'class': (['paint_green'], ['f_planks_light']), 'lab': (['white'], ['f_hex']),
    'studio': (['paint_gray'], ['f_carpet_gray']), 'dining': (['paint_yellow'], ['f_check']), 'lounge': (['stripe_blue'], ['f_herring']), 'council': (['wains_blue'], ['f_carpet_blue']),
    'offices': (['wains_cream'], ['f_panel']), 'office': (['wood'], ['f_carpet_red']), 'workshop': (['timber'], ['f_concrete']), 'clinic': (['paint_blue'], ['f_tile_blue']),
    'gym': (['wood'], ['f_planks_light']), 'baths': (['tiled', 'white'], ['f_mosaic', 'f_tile_green']),
    'shop': (['plaster', 'stripe_red', 'paint_pink', 'wains_cream', 'diamond_teal', 'paint_blue'], ['f_wood', 'f_chess', 'f_carpet_pink', 'f_planks_light', 'f_carpet_teal', 'f_terracotta']),
    'theatre': (['stripe_red'], ['f_carpet_red']), 'dorm': (['paint_blue'], ['f_carpet_blue']), 'manor': (['diamond_purple', 'flower_yellow'], ['f_herring_dark', 'f_panel']),
    'kitchen': (['tiled'], ['f_terracotta']), 'cafe': (['paint_pink'], ['f_bw']), 'bar': (['halftimber'], ['f_planks_dark']), 'arcade': (['brick'], ['f_carpet_purple']),
    'storage': (['wood', 'timber', 'tin', 'rubble', 'brick', 'limewash'], ['f_stone', 'f_concrete', 'f_clay', 'f_planks_dark', 'f_cobble', 'f_planks_light']), 'inn': (['stripe_green'], ['f_herring']),
    'bungalow': (['wood', 'paint_yellow', 'limewash', 'paint_blue', 'flower_pink', 'paint_green', 'stripe_blue', 'wains_cream'],
                 ['f_wood', 'f_planks_light', 'f_carpet_teal', 'f_herring', 'f_carpet_pink', 'f_tatami', 'f_planks_dark', 'f_carpet_ochre']),
    'towerroom': (['stone', 'rubble', 'brick'], ['f_stone', 'f_flag', 'f_slate']), 'lobby': (['white'], ['f_mosaic']), 'jobs': (['paint_yellow'], ['f_check']),
    'observatory': (['stone'], ['f_slate']), 'works': (['brick'], ['f_concrete']), 'ferrylounge': (['white'], ['f_planks_light']),
}
LEGWIN = {'library': ['i_win_tall0'], 'hall': ['i_win_tall0'], 'class': ['i_win_sash0'], 'lab': ['i_win_blinds0'], 'dining': ['i_win_sash0', 'i_win_box0'], 'lounge': ['i_win_curtain1'], 'council': ['i_win_arch0'],
          'offices': ['i_win_blinds0'], 'office': ['i_win_curtain0'], 'workshop': ['i_win_slit0'], 'clinic': ['i_win_blinds0'], 'gym': ['i_win_tall0'], 'baths': ['i_win_porthole0'],
          'shop': ['i_win_shopfront0', 'i_win_shopfront1', 'i_win_shopfront2', 'i_win_shopfront3', 'i_win_sash0', 'i_win_lattice0'], 'dorm': ['i_win_curtain2'], 'manor': ['i_win_stained0', 'i_win_tall0'],
          'kitchen': ['i_win_box1'], 'cafe': ['i_win_curtain4', 'i_win_box3'], 'bar': ['i_win_lattice0'], 'storage': ['i_win_slit0'], 'inn': ['i_win_shutter0', 'i_win_curtain3'],
          'bungalow': ['i_win_shutter0', 'i_win_curtain0', 'i_win_box0', 'i_win_sash0', 'i_win_shutter2', 'i_win_curtain2', 'i_win_box2', 'i_win_blinds0'],
          'towerroom': ['i_win_slit0', 'i_win_arch0', 'i_win_porthole0'], 'lobby': ['i_win_tall0'], 'jobs': ['i_win_sash0'], 'ferrylounge': ['i_win_porthole0'], 'greenhouse': ['i_win_tall0']}
LEGHANG = {'shop': ['hang_wshelf', 'hang_clock', 'hang_mirror', 'hang_calendar'], 'bungalow': ['hang_painting', 'hang_poster', 'hang_mirror', 'hang_wshelf', 'hang_embroidery', 'hang_landscape'],
           'storage': ['hang_hooks', 'hang_keys', 'hang_horseshoe'], 'bar': ['hang_antlers', 'hang_fish', 'hang_sconce'], 'inn': ['hang_landscape', 'hang_keys', 'hang_mirror'],
           'cafe': ['hang_plate', 'hang_landscape', 'hang_sconce'], 'kitchen': ['hang_pans', 'hang_herbs', 'hang_plate'], 'manor': ['hang_tapestry', 'hang_painting', 'hang_sconce', 'hang_antlers'],
           'lounge': ['hang_landscape', 'hang_wshelf'], 'office': ['hang_diploma', 'hang_landscape'], 'offices': ['hang_calendar', 'hang_diploma'], 'dorm': ['hang_poster', 'hang_mirror'],
           'towerroom': ['hang_barometer', 'hang_sconce'], 'workshop': ['hang_hooks', 'hang_calendar'], 'baths': ['hang_hooks', 'hang_mirror'], 'ferrylounge': ['hang_buoy', 'hang_wheel', 'hang_barometer'],
           'dining': ['hang_landscape', 'hang_clock'], 'library': ['hang_butterflies'], 'council': ['hang_painting']}
SWAP = {'i_plant': 'plant', 'i_floorlamp': 'lampf', 'i_vase': 'home_vase', 'i_painting0': 'hang_painting', 'i_painting1': 'hang_landscape', 'i_painting2': 'hang_painting', 'i_painting3': 'hang_painting',
        'i_rug_red': 'rug_persianbig|rug_stripe|rug_roundbig', 'i_rug_blue': 'rug_persianbig|rug_check|rug_roundbig', 'i_rug_teal': 'rug_persianbig|rug_stripe|rug_patch'}


def dress(R, kind, name, rid):
    """New floor, wall, windows, rugs and wall pieces for a room authored in rooms.py; solid pieces only change for look-alikes of the same footprint."""
    rr = random.Random(zlib.crc32(rid.encode()) + 5)
    C = _cat()
    n = nth('leg:' + kind)
    if kind in LEG:
        walls, floors = LEG[kind]
        old = R.floor
        R.mat, R.floor = walls[n % len(walls)], floors[n % len(floors)]
        for p, f in list(R.fl.items()):                      # zones that were laid in the main floor follow it
            if f == old:
                del R.fl[p]
    if R.windows and kind in LEGWIN:
        R.winstyle = [LEGWIN[kind][n % len(LEGWIN[kind])]]
        R.winoff = 2
    objs = []
    for name_, x, y in R.objs:
        fam = SWAP.get(name_)
        if fam and rr.random() < 0.7:
            c = [k for f in fam.split('|') for k in C.get(f, []) if k in R.SM]
            if c:
                new = rr.choice(c)
                if name_.startswith('i_painting'):
                    y -= 7
                elif name_.startswith('i_rug'):
                    y += (R.SM[new][3] - R.SM[name_][3]) // 2
                name_ = new
        objs.append((name_, x, y))
    R.objs = objs
    if kind in LEGHANG and R.ex is not None:
        hs = [rr.choice(C[h]) for h in LEGHANG[kind]]
        R.walls(hs, 2 + n % 2)
    if R.ex is not None and kind in ('bungalow', 'shop', 'inn', 'cafe', 'lounge', 'office', 'dorm', 'manor', 'kitchen', 'bar'):
        m = C['rug_mat'][n % 4]
        if m in R.SM:
            R.objs.append((m, R.ex * 16, (R.h - 2) * 16 + 14))
