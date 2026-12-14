# -*- coding: utf-8 -*-
"""Rooms furnished by hand with the furniture sized to the figure (w6_seating, w6_home), in the manner of Sal's
Barbershop (w5_salon.room): every piece has its place, none is drawn by lot, none may be dropped silently.

The floor plans, the doors and the cells the game stands people on (rooms.RESERVED) are those of the rooms these
programmes replace; only what stands in them is new. Coordinates are cells of the unmirrored room (a trade's second
house is mirrored at the end, as before): p() takes the LEFT cell and the front row of a piece, as Room.putl does.

    mess, cafe, spa, boathouse        called from rooms.build_room (kinds dining, cafe, baths/b_spa, storage/b_boathouse)
    TRADE                             {kind: programme} for rooms2.trade (townhall, school, tavern, guesthouse)"""
import rooms


LEFT = []                                                   # seats left out of hand-furnished rooms, for the build log


class Hand:
    def __init__(s, R, what):
        R.hand = True                                   # furnished by hand: dense() leaves it alone
        s.R, s.what = R, what

    def p(s, name, xl, ty, solid=True):
        """A piece with its left cell on xl and its front row on ty."""
        if not s.R.putl(name, xl, ty, solid=solid, loose=True):
            assert __import__('os').environ.get('PP_HAND_SOFT'), (s.what, 'no room for', name, xl, ty)
            LEFT.append((s.what, 'P', name, xl, ty))

    def opt(s, name, xl, ty, solid=True):
        return s.R.putl(name, xl, ty, solid=solid, loose=True)

    def c(s, name, x, y, d=None):
        """A seat at a table: turned to d ('n' = seen from behind, 'e', 'w'), walked through like every chair at a table."""
        if not s.R.put(s.R.v(name, d) if d else name, x, y, solid=False):   # a seat that would stand in the walkway is left out (Room.lanes)
            LEFT.append((s.what, name, x, y))

    def seat(s, name, x, y, d=None, dx=0):
        """A seat on a cell the game stands somebody on (a stool they sit on): placed although the cell is reserved."""
        had = (x, y) in s.R.resv
        s.R.resv.discard((x, y))
        s.R.strict = False                              # the game seats somebody here: the seat stays wherever that is
        n0 = len(s.R.objs)
        s.c(name, x, y, d)
        if dx and len(s.R.objs) > n0:
            o = s.R.objs[-1]
            s.R.objs[-1] = (o[0], o[1] + dx, o[2])
        s.R.strict = True
        s.R.fixed.add((x, y))
        if had:
            s.R.resv.add((x, y))

    def row(s, name, cells, d=None):
        for x, y in cells:
            s.c(name, x, y, d)

    def w(s, name, x, y=2):
        """On the wall face whose lower cell is (x, y)."""
        assert s.R.hang(name, x, y), (s.what, 'no wall for', name, x, y)

    def px(s, name, cx, yb):
        """A flat piece by pixel: middle and lower edge."""
        if s.R.nm(name) in s.R.SM:
            s.R.objs.append((s.R.nm(name), cx, yb))

    def rug(s, name, cx, cy):
        """A rug with its middle on the pixel (cx, cy)."""
        if name in s.R.SM:
            s.R.objs.append((name, cx, cy + s.R.SM[name][3] // 2))

    def close(s):
        """Every free cell must be reached from the door; pockets behind furniture are closed. The door and the cells
        the game uses must be among the reached ones."""
        R = s.R
        seen = R._reach(set())
        for c_ in (R.F - R.B) - seen:
            R.B.add(c_)
        for c_ in R.resv | {(R.ex, R.h - 2), (R.ex - 1, R.h - 2)}:
            assert c_ in seen, (s.what, 'cell not reachable', c_)
        R.handn = len(R.objs)                               # what comes after this was not set by hand (see Room.apart)
        R.clean = True                                      # ... and stands only where its picture has room (Room.put)


def mess(mk):
    """The Mess: the kitchen behind the serving wall (range, sinks, a prep table), the serving line under the menu
    board, and four long tables set for six, each in the colour of the dorm banner it stands under."""
    R = mk(24, 18)
    R.splith(6, 17, 2, floor_back='f_stone')
    R.exit()
    H = Hand(R, 'mess')
    # the kitchen: along the back wall, stores along the wall of the serving line (row 4 stays the cooks' walk;
    # the prep tables are gone: their tops stood in the units of the back wall - verify_clip.py)
    H.p('i_fridge', 1, 3); H.p('i_kitchen', 3, 3); H.p('i_stove', 7, 3); H.p('i_sink', 9, 3); H.p('i_shelf_pots', 11, 3)
    H.p('i_cupboard', 14, 3); H.p('i_xkcount_white', 19, 3); H.p('i_sacks', 16, 3); H.p('i_fridge', 22, 3)
    H.p('i_xcrate1', 9, 5); H.p('i_xsack3', 10, 5); H.p('i_keg', 13, 5); H.p('i_xbarrel1', 14, 5)
    H.p('i_xbasket1', 21, 5); H.p('i_xcrate0', 22, 5)
    # the serving line
    H.p('i_counter_long', 2, 10); H.p('i_counter', 7, 10)
    H.w('i_board', 10, 8)
    for x, c_ in ((2, 'red'), (6, 'blue'), (14, 'teal'), (16, 'purple')):
        H.w('i_banner_' + c_, x, 8)
    H.p('i_stairs', 20, 10)
    H.p('i_vending', 22, 9); H.p('i_cooler', 22, 12)
    # four long tables, six chairs each
    for x, c_ in ((3, 'red'), (7, 'blue'), (16, 'teal'), (20, 'purple')):
        H.p('i_ylong_wood_e', x, 15)
        H.row('i_ychair_' + c_, [(x - 1, y) for y in (13, 14, 15)], 'e')
        H.row('i_ychair_' + c_, [(x + 1, y) for y in (13, 14, 15)], 'w')
    # the middle: the tray trolley and the water by the pillar of the door
    # (the two plants of the lower corners are gone: they stood in the end chairs and in the wall - verify_clip.py)
    H.p('i_xbarrel3', 14, 16); H.p('i_xplant_palm', 9, 16)       # a cell clear of the door mat either side
    H.close()
    return R


def cafe(mk):
    """Café Cantrip: the bar with its kitchen behind it and four stools in front, a sofa corner under the chalkboard,
    three round tables with padded chairs."""
    R = mk(19, 13)
    R.L(6, 3, 'tl')
    R.exit(11)
    H = Hand(R, 'cafe')
    H.p('i_kitchen', 7, 3); H.p('i_shelf_pots', 11, 3); H.p('i_xcup_white', 14, 3); H.p('i_fridge', 17, 3)
    H.p('i_counter_long', 8, 5); H.p('i_display', 14, 5)
    H.row('i_stool', [(9 + i, 6) for i in range(4)])
    H.w('i_board', 3, 5)
    # the sofa corner
    H.p('i_ysofa1_pink_e', 1, 8); H.p('i_xcoffee_wood', 2, 7); H.p('i_plant', 6, 6)
    # the tables
    T, C = 'i_roundtable', 'i_ychair_pink'
    # (three tables: the fourth stood in the sofa corner, its chair in the sofa - verify_clip.py)
    H.p(T, 7, 8); H.c(C, 6, 8, 'e'); H.c(C, 9, 8, 'w'); H.c(C, 7, 9, 'n'); H.c(C, 8, 7)
    H.p(T, 12, 10); H.c(C, 14, 10, 'w'); H.c(C, 12, 9); H.c(C, 13, 11, 'n')
    H.p(T, 15, 8); H.c(C, 14, 8, 'e'); H.c(C, 17, 8, 'w'); H.c(C, 16, 7)
    H.p('i_cooler', 17, 10); H.opt('i_plant', 17, 8); H.p('i_xplant_ficus', 7, 11)
    R.walls(['i_poster3', 'i_clock', 'i_painting2'], 3)
    H.close()
    return R


# ───────────── trades (rooms2.trade): -> (room, Pick, wall pieces, small pieces for the free wall spots) ─────────────
def townhall(mk, rr, n, v):
    """The council chamber: the council's table on the dais with the lectern beside it, benches for the town on either
    side of the red runner; the clerk's office in the left arm, the reading corner in the right."""
    import rooms2
    R = mk(21, 16, ['wains_cream'], ['f_chess'], ['i_win_tall0', 'i_win_arch0'])
    R.cross(4, 4, 1); R.exit(10)
    P = rooms2.Pick(R, rr, ['red', 'blue'], ['wood'])
    R.refloor(R.Z['left'], 'f_carpet_red'); R.refloor(R.Z['right'], 'f_herring_dark')
    H = Hand(R, 'townhall')
    H.p('i_xflag_red', 6, 3); H.p('i_xflag_blue', 14, 3)
    H.w('i_win_ytall0', 7); H.w('i_win_ytall0', 12)
    H.p('i_ylong_wood', 9, 5)
    H.row('i_ywing_red', [(9, 4), (11, 4)]); H.c('i_ywing_purple', 10, 4)
    H.p('i_xpulpit_red', 14, 6); H.p('i_xarmor', 5, 5)
    for y in (9, 11, 13):
        H.p('i_ypew_n', 6, y); H.p('i_ypew_n', 12, y)
    for y in (8, 11):
        H.rug('i_rug2_runnerv_red', 10 * 16 + 8, y * 16 + 8)
    # the clerk
    H.p('i_xsafe', 1, 7); H.p('i_xfiling_wood', 3, 7)
    H.p('i_yteacher', 1, 10); H.c('i_ychair_red', 1, 11, 'n')
    H.p('i_xplant_ficus', 1, 13); H.p('i_ywing_red', 4, 13)
    # the reading corner
    H.p('i_booksx4', 16, 7); H.p('i_xvit_wood', 18, 7)
    H.p('i_ysofa0_red_w', 19, 11); H.p('i_xcoffee_wood', 17, 10)
    H.p('i_xglobe', 16, 13); H.p('i_xbust', 19, 13)
    H.close()
    return R, P, ['hang_painting', 'i_mapx0', 'hang_diploma', 'hang_painting', 'hang_tapestry', 'hang_clock', 'hang_sconce'], ['i_xplant_palm', 'i_xcandelabra']


def school(mk, rr, n, v):
    """The schoolroom: the blackboard along the wall, the teacher's desk before it, three rows of double desks with
    an aisle up the middle; the cloakroom behind the partition."""
    import rooms2
    R = mk(19, 14, ['wains_green', 'paint_yellow'], ['f_planks_light', 'f_wood'], ['i_win_tall0'])
    R.splitv(14, 11, floor_b='f_flag'); R.exit(7)    # the cloakroom door below the last row of desks: its doorway stays clear
    P = rooms2.Pick(R, rr, ['blue', 'leaf'], ['plank'])
    H = Hand(R, 'school')
    H.w('i_board', 4); H.w('i_board', 8); H.w('i_win_ytall0', 11)
    H.p('i_xabacus', 1, 3); H.p('i_xglobe', 13, 3); H.p('i_xflag_red', 10, 3)
    H.p('i_yteacher', 5, 4); H.c('i_ychair', 6, 3)
    for y in (6, 8, 10):
        for x in (1, 3, 5, 8, 10, 12):
            H.p('i_yschooldesk_n', x, y)
    H.p('i_xplant_snake', 11, 12); H.p('i_xbookpile_blue', 1, 12)
    # the cloakroom
    R.wallz('b', 'paint_blue')
    H.p('i_booksx0', 15, 3); H.p('i_xplant_fern', 17, 3)
    H.p('i_ybench_e', 15, 6); H.p('i_xshoes', 17, 6); H.p('i_xstand_slate', 17, 8)
    H.p('i_xdrum_red', 17, 12); H.p('i_xblocks', 16, 10)
    H.close()
    return R, P, ['i_mapx0', 'hang_hooks', 'hang_poster', 'hang_clock', 'hang_butterflies', 'hang_calendar'], ['i_xbucket', 'i_xbookpile_red']


def tavern(mk, rr, n, v):
    """A tavern: the bar with its shelf of bottles and a row of bar stools, a fire with two wing chairs, a long table
    with chairs, round tables with stools, the piano by the wall. Two houses, two plans (v)."""
    import rooms2
    R = mk(21, 15, ['halftimber', 'wood'], ['f_planks_dark', 'f_flag'], ['i_win_lattice0'])
    H = Hand(R, 'tavern%d' % v)
    P = rooms2.Pick(R, rr, ['red', 'leaf'], ['wood'])
    ST, CH = 'i_ystool_wood', 'i_ychair'
    if v == 0:
        R.alcove(7, 3, 12); R.exit(10)
        # the bar in the alcove
        H.p('i_barshelf', 12, 3); H.p('i_keg', 16, 3); H.p('i_xbarrel0', 18, 3)
        H.p('i_xcounter4', 13, 7); H.p('i_xcounter4', 16, 7)
        H.row('i_stool', [(x, 8) for x in (13, 14, 15, 16, 17)])
        # the fire
        H.p('i_firex_cobble', 4, 6); H.w('i_win_ylattice0', 8, 5); H.w('i_win_ylattice0', 1, 5)
        H.rug('i_rug2_fur_wood', 5 * 16, 7 * 16 + 10)
        H.p('i_ywing_red_e', 3, 8); H.p('i_ywing_leaf_w', 6, 8); H.p('i_xbarrel0', 7, 6); H.p('i_xhatstand_blue', 10, 6)
        # the regulars' table (the game seats people on these stools)
        H.p('i_yround_wood', 8, 10)
        H.seat(ST, 7, 10, dx=-2); H.seat(ST, 8, 11, dx=1); H.seat(ST, 9, 11, dx=2)   # a hair apart: no stool in the next one
        # the long table
        H.p('i_ylong_wood', 2, 12); H.row(CH, [(2, 11), (3, 11), (4, 11)]); H.row(CH, [(2, 13), (3, 13), (4, 13)], 'n')
        H.p('i_yround_plank', 13, 11); H.row(ST, [(12, 11), (15, 11), (13, 12), (14, 10)])
        H.p('i_ypiano_wood', 17, 11); H.c(ST, 18, 12)
        H.p('i_xbarrel0', 1, 8); H.p('i_xcandelabra', 19, 13); H.p('i_keg', 19, 9); H.p('i_xcrate3', 6, 13)
    else:
        R.L(7, 4, 'tl'); R.exit(10)
        H.p('i_barshelf', 9, 3); H.p('i_keg', 13, 3); H.p('i_firex_rock', 15, 3); H.p('i_xbarrel0', 19, 3)
        H.p('i_xcounter4', 9, 5); H.row('i_stool', [(9, 6), (10, 6), (11, 6)])
        H.rug('i_rug2_fur_wood', 16 * 16, 4 * 16 + 10)
        H.p('i_ywing_red_e', 14, 5); H.p('i_ywing_leaf_w', 17, 5)
        # the settle and the long table under the windows
        H.w('i_win_ylattice0', 2, 6); H.w('i_win_ylattice0', 5, 6)
        H.p('i_ypew', 2, 7); H.p('i_ylong_wood', 2, 8); H.row(CH, [(2, 9), (3, 9), (4, 9)], 'n'); H.p('i_xhatstand_blue', 6, 7)
        H.p('i_yround_wood', 2, 12); H.row(ST, [(1, 12), (4, 12), (3, 11), (2, 13)])
        H.p('i_yround_plank', 7, 10); H.row(ST, [(6, 10), (9, 10), (7, 9), (8, 11)])
        H.p('i_yround_wood', 13, 9); H.row(ST, [(12, 9), (15, 9), (13, 8)])
        H.p('i_ycardtable', 13, 12); H.row(CH, [(13, 11), (14, 11)]); H.row(CH, [(13, 13), (14, 13)], 'n')
        H.p('i_ypiano_wood', 17, 9); H.c(ST, 18, 10)
        H.p('i_xbarrel0', 19, 13); H.p('i_keg', 19, 12); H.p('i_xcandelabra', 16, 13); H.p('i_xcrate3', 6, 13)
    H.close()
    return R, P, ['hang_antlers', 'hang_fish', 'hang_sconce', 'hang_landscape', 'i_dart', 'hang_sconce', 'hang_wshelf'], ['i_xguitar_thatch', 'i_xbarrel0', 'i_xcrate3']


def guesthouse(mk, rr, n, v):
    """A guesthouse: three bedrooms off the hall; in the hall the desk under the key board, a sofa corner by the
    bookcase and the breakfast table."""
    import rooms2
    R = mk(23, 16, ['stripe_green', 'flower_yellow'], ['f_herring', 'f_carpet_ochre'], ['i_win_curtain1', 'i_win_curtain3', 'i_win_box2'])
    R.carve(1, 3, 21, 14); R.wallh(7, 1, 21, doors=[3, 10, 17]); R.wallv(7, 3, 6); R.wallv(14, 3, 6)
    R.Z.update(front=(1, 10, 21, 14), r0=(1, 3, 6, 6), r1=(8, 3, 13, 6), r2=(15, 3, 21, 6))
    R.exit(11)
    P = rooms2.Pick(R, rr, ['leaf', 'red'], ['wood'])
    for i, z in enumerate(('r0', 'r1', 'r2')):
        R.refloor(R.Z[z], ('f_carpet_pink', 'f_carpet_teal', 'f_carpet_purple')[i]); R.wallz(z, ('flower_pink', 'stripe_blue', 'diamond_purple')[(i + n) % 3])
        P.cols = [('pink', 'teal', 'purple')[i]]
        rooms2.r_bed(R, P, z, 1, double=i == 2)
    P.cols = ['leaf', 'red']
    H = Hand(R, 'guesthouse')
    # the desk, the keys behind it
    H.w('i_hang_keys0', 14, 9); H.w('i_hang_clock1', 13, 9)
    H.p('i_xcounter7', 13, 11); H.p('i_xplant_ficus', 16, 10); H.c('i_ystool_wood', 14, 10)
    # the sofa corner
    H.p('i_booksx1', 5, 10); H.p('i_booksx3', 7, 10); H.p('i_xclock_wood', 9, 10)
    H.rug('i_rug2_persian_red', 4 * 16, 13 * 16 + 8)
    H.p('i_ysofa0_red', 3, 13); H.p(P('tcoffee'), 4, 14, solid=False); H.p('i_ywing_leaf_e', 1, 14); H.p('i_ywing_leaf_w', 7, 14)
    H.p('i_xlampf_cream', 1, 11)
    # breakfast
    H.w('i_hang_landscape2', 20, 9)
    H.p('i_ycloth_red', 17, 14); H.row('i_ychair', [(17, 13), (18, 13)]); H.c('i_ychair', 16, 14, 'e'); H.c('i_ychair', 19, 14, 'w')
    H.p('i_ywardrobe', 20, 10); H.p('i_xhatstand_red', 21, 14); H.p('i_xsuitcase_leaf', 14, 14); H.p('i_xplant_fern', 20, 14)
    H.close()
    return R, P, ['hang_landscape', 'hang_mirror', 'hang_painting', 'hang_sconce'], ['i_xvase_red', 'i_xsuitcase_red']


def spa(mk):
    """The Campus Spa: the warm pool and the cold plunge, two tubs behind a screen, towels and lockers along the
    wall; next door the quiet room with cots and reed mats."""
    R = mk(22, 14, mat_='wood')
    R.carve(1, 3, 20, 12)
    R.wallv(15, 3, 12, doors=[8])
    R.Z['a'], R.Z['b'] = (1, 3, 14, 12), (16, 3, 20, 12)
    R.refloor(R.Z['b'], 'f_wood')
    R.exit(12)
    H = Hand(R, 'spa')
    R.water(4, 6, 8, 9)
    R.water(11, 5, 13, 6)
    H.w('i_win_yporthole0', 5); H.w('i_win_yporthole0', 9)
    H.p('i_towelrack', 1, 3); H.p('i_xtowels_blue', 3, 3); H.p('i_ybench', 5, 3); H.p('i_xplant_palm', 8, 3); H.p('i_lockers', 10, 3); H.p('i_xtowels_pink', 12, 3)
    H.p('i_ybench_e', 1, 7); H.p('i_xplant_fern', 1, 9)
    H.p('i_ytub', 1, 11); H.p('i_screen', 4, 11); H.p('i_ytub', 6, 11); H.p('i_xbucket', 9, 11, solid=False)
    R.rug('towel_red', 10, 7); R.rug('towel_blue', 10, 11); R.rug('towel_yellow', 2, 5)
    H.opt('i_counter_w', 13, 11); H.opt('i_xplant_snake', 14, 4)   # the desk a row up: clear of the door mat
    # the quiet room
    H.w('i_hang_mirror1', 18)
    H.p('i_xplant_palm', 16, 3); H.p('i_xtowels_leaf', 17, 3)     # clear of the head of the cot by the wall
    H.p('i_ybedcot_cream', 16, 6); H.p('i_ybedcot_cream', 20, 6); H.p('i_ybedcot_cream', 20, 10)
    H.p('i_xlampt_cream', 18, 5); H.p('i_xlampf_cream', 16, 12); H.p('i_xplant_bonsai', 20, 12)
    for x, y in ((18, 5), (18, 11)):
        R.rug('i_mat', x, y)
    H.close()
    return R


def boathouse(mk, v):
    """The Boathouse: three boats on the floor (one being worked on by the bench), oars and boards along the back,
    the ladder to the loft, and the gear of a boat shed along the walls."""
    R = mk(18, 12, windows=False)
    R.L(5, 3, 'tl' if v % 2 else 'tr')
    R.exit(8)
    H = Hand(R, 'boathouse')
    m = (lambda x, wd=1: 17 - x - (wd - 1)) if v % 2 else (lambda x, wd=1: x)
    for nm_, x, wd in (('board_rack', 1, 2), ('i_workbench', 4, 3), ('i_xtoolchest', 7, 1)):
        H.p(nm_, m(x, wd), 3)
    H.p('i_stairs', m(9, 2), 4)
    H.p('i_yboat_red', m(5, 4), 6); H.p('i_yboat_teal', m(13, 4), 8); H.p('i_yboat_blue', m(2, 4), 9)
    for nm_, x, y in (('i_anchor', 1, 5), ('i_coil', 1, 7), ('i_xbarrel0', 1, 10), ('i_xcrate0', 13, 6), ('i_coil', 14, 6), ('i_sacks', 16, 6),
                      ('i_xcrate1', 16, 10), ('i_xbarrel1', 15, 10), ('i_xnetframe', 12 if v % 2 == 0 else 13, 10), ('i_xbucket', 10, 10)):
        H.p(nm_, m(x), y)
    H.close()
    R.walls(['i_net', 'i_oars', 'hang_buoy', 'hang_hooks'], 1)
    return R


def smithy(mk, rr, n, v):
    """The smithy, in zones: the forge with bellows and quenching barrel on the back wall, the anvil before it with
    room to swing; coal and iron in the corner beside; the workbench under the tool wall, the grindstone next to it;
    the counter by the door, finished work standing in a row along the wall. The middle stays free to work in."""
    import rooms2
    R = mk(17, 12, ['rubble', 'brick'], ['f_cobble', 'f_clay'], ['i_win_slit0'])
    R.L(6, 3, 'tl'); R.exit(8)
    P = rooms2.Pick(R, rr, ['red'], ['thatch'])
    H = Hand(R, 'smithy')
    # the forge
    H.p('i_xbellows', 8, 3); H.p('i_xforge', 9, 3); H.p('i_xwaterbarrel', 11, 3)
    H.p('i_anvil', 10, 5)
    # finished work on the wall beside, in a row
    H.p('i_xgoods6', 13, 3); H.p('i_xarmor', 15, 3)
    H.w('i_hang_horseshoe0', 12, 2)
    # the workbench
    H.w('i_toolwall', 2, 5); H.w('i_toolwall', 4, 5)
    H.p('i_xbench', 1, 6); H.p('i_xtoolchest', 4, 6); H.p('i_xgrindstone', 6, 6)
    # the counter by the door; coal and iron in the corner
    H.p('i_xcounter2', 11, 8)
    H.p('i_sacks', 15, 9); H.p('i_xbarrel0', 15, 10); H.p('i_xcrate0', 14, 10); H.p('i_xsack2', 13, 10)
    H.p('i_xarmor', 1, 8); H.p('i_xsaddle', 1, 10); H.p('i_xbucket', 12, 4, solid=False)
    H.close()
    return R, P, [], []


TRADE = {'townhall': townhall, 'school': school, 'tavern': tavern, 'guesthouse': guesthouse, 'smithy': smithy}


# ───────── furnishing the middle of rooms that were only furnished along their walls ─────────
# An island is a small group that stands free in the room: (cells wide, cells deep, pieces). A piece is
# (name, dx, dy, solid, turn); names in a tuple are a choice. It is only set down where the whole group AND a ring of one
# cell around it are free floor, so every walk stays open and nothing the game uses is covered.
_BOX = ('i_xcrate0', 'i_xcrate1', 'i_xcrate2', 'i_xcrate3', 'i_xbarrel0', 'i_xbarrel1', 'i_xsack0', 'i_xsack1', 'i_xsack2', 'i_sacks', 'i_xbasket0')
_PLANT = ('i_xplant_palm', 'i_xplant_ficus', 'i_xplant_fern', 'i_xplant_snake')
_CH = 'i_ychair'
I_STACK = (2, 2, [(_BOX, 0, 0, 1, 0), (_BOX, 1, 0, 1, 0), (_BOX, 0, 1, 1, 0), (_BOX, 1, 1, 1, 0)])
I_ROW = (3, 1, [(_BOX, 0, 0, 1, 0), (_BOX, 1, 0, 1, 0), (_BOX, 2, 0, 1, 0)])
I_PAIR = (2, 1, [(_BOX, 0, 0, 1, 0), (_BOX, 1, 0, 1, 0)])
I_BOAT = (4, 1, [(('i_yboat_red', 'i_yboat_blue', 'i_yboat_teal'), 0, 0, 1, 0)])
I_SAW = (3, 1, [('i_xsawhorse', 0, 0, 1, 0), ('i_xtoolchest', 1, 0, 1, 0), ('i_xsawhorse', 2, 0, 1, 0)])
I_TABLE = (2, 3, [(_CH, 0, 0, 0, 0), (_CH, 1, 0, 0, 0), (('i_ytable', 'i_ycloth_red', 'i_ycloth_blue'), 0, 1, 1, 0), (_CH, 0, 2, 0, 'n'), (_CH, 1, 2, 0, 'n')])
I_ROUND = (4, 1, [(_CH, 0, 0, 0, 'e'), (('i_yround_wood', 'i_yround_plank'), 1, 0, 1, 0), (_CH, 3, 0, 0, 'w')])
I_CARDS = (2, 3, [(_CH, 0, 0, 0, 0), ('i_ycardtable', 0, 1, 1, 0), (_CH, 1, 2, 0, 'n')])
I_SOFA = (3, 2, [(('i_ysofa0_red', 'i_ysofa0_blue', 'i_ysofa0_teal', 'i_ysofa1_blue', 'i_ysofa2_teal'), 0, 0, 1, 0), (('i_xcoffee_wood', 'i_xcoffee_plank'), 0, 1, 1, 0), (_PLANT, 2, 1, 1, 0)])
I_BEANS = (3, 1, [(('i_ybean_blue', 'i_ybean_red', 'i_ybean_teal', 'i_ybean_purple'), 0, 0, 1, 0), (('i_xbookpile_red', 'i_xbookpile_blue', 'i_xbookpile2'), 1, 0, 1, 0),
                  (('i_ybean_pink', 'i_ybean_teal', 'i_ybean_blue'), 2, 0, 1, 0)])
I_BENCH = (2, 1, [('i_ybench', 0, 0, 1, 0)])
I_BENCH2 = (2, 3, [('i_ybench', 0, 0, 1, 0), ('i_ybench_n', 0, 2, 1, 0)])
I_PLANT = (1, 1, [(_PLANT, 0, 0, 1, 0)])
I_ANVIL = (3, 1, [('i_xanvil', 0, 0, 1, 0), ('i_xwaterbarrel', 1, 0, 1, 0), ('i_xgrindstone', 2, 0, 1, 0)])
I_RUIN = (1, 1, [(('i_brokenpillar', 'i_pillar', 'i_brazier', 'i_xbust'), 0, 0, 1, 0)])
I_SARC = (2, 1, [('i_sarc', 0, 0, 1, 0)])
I_RACK = (2, 1, [(('i_clothrack', 'i_display'), 0, 0, 1, 0)])
I_MANNE = (1, 1, [(('i_xmannequin_blue', 'i_xmannequin_red', 'i_xmannequin_white'), 0, 0, 1, 0)])
I_DESK = (2, 2, [('i_yteacher', 0, 0, 1, 0), (_CH, 0, 1, 0, 'n')])
I_SHOW = (1, 1, [(('i_xglobe', 'i_xbust', 'i_xarmor'), 0, 0, 1, 0)])
I_BARN = (2, 1, [(('i_horse', 'i_xloom', 'i_xtrunk_plank'), 0, 0, 1, 0)])
I_FARM = (1, 1, [(('i_xchurn', 'i_xsaddle', 'i_xspinning', 'i_xhorse_white'), 0, 0, 1, 0)])
I_MUSIC = (3, 1, [(('i_xguitar_red', 'i_xguitar_thatch'), 0, 0, 1, 0), ('i_xdrum_red', 1, 0, 1, 0), (('i_xcello_wood', 'i_xcello_brick'), 2, 0, 1, 0)])
I_ART = (3, 1, [(('i_xeasel_red', 'i_xeasel_blue'), 0, 0, 1, 0), (_PLANT, 1, 0, 1, 0), (('i_xeasel_yellow', 'i_xeasel_blue'), 2, 0, 1, 0)])
I_TRAVEL = (3, 1, [(('i_xsuitcase_blue', 'i_xsuitcase_red', 'i_xsuitcase_leaf'), 0, 0, 1, 0), ('i_xtrunk_plank', 1, 0, 1, 0), ('i_xglobe', 2, 0, 1, 0)])
I_READ = (3, 1, [(('i_xbookpile_red', 'i_xbookpile_blue'), 0, 0, 1, 0), (('i_yarm_blue', 'i_yarm_red', 'i_yarm_teal'), 1, 0, 1, 0), (('i_xlampf_yellow', 'i_xlampf_cream'), 2, 0, 1, 0)])
# kind (or building name) -> (share of the floor that should be furnished, islands tried in this order, again and again)
DENSE = {
    'storage': (0.36, [I_STACK, I_ROW, I_SAW, I_PAIR, I_STACK, I_PAIR]),
    'warehouse': (0.38, [I_STACK, I_ROW, I_STACK, I_PAIR, I_SAW]),
    'boatshed': (0.36, [I_BOAT, I_SAW, I_BOAT, I_PAIR, I_STACK]),
    'barn': (0.36, [I_BARN, I_STACK, I_FARM, I_ROW, I_FARM, I_PAIR]),
    'harbormaster': (0.36, [I_SOFA, I_DESK, I_SHOW, I_BENCH, I_PLANT]),
    'office': (0.36, [I_SOFA, I_SHOW, I_PLANT, I_TABLE]),
    'offices': (0.36, [I_DESK, I_SOFA, I_PLANT, I_SHOW]),
    'post': (0.36, [I_BENCH2, I_TABLE, I_PAIR, I_PLANT]),
    'jobs': (0.36, [I_BENCH2, I_TABLE, I_PLANT, I_BENCH]),
    'lobby': (0.34, [I_SOFA, I_PLANT, I_BENCH2, I_SHOW]),
    'dorm': (0.36, [I_SOFA, I_CARDS, I_PLANT, I_BEANS]),
    'bungalow': (0.38, [I_BEANS, I_CARDS, I_PLANT]),
    # the bungalows of the row differ: music, a study group, card players, painters, the ones who have just arrived
    'bungalow1': (0.38, [I_MUSIC, I_BEANS, I_PLANT]), 'bungalow2': (0.38, [I_TABLE, I_READ, I_PLANT]), 'bungalow3': (0.38, [I_CARDS, I_BEANS, I_PLANT]),
    'bungalow4': (0.38, [I_ART, I_SOFA, I_PLANT]), 'bungalow5': (0.38, [I_TRAVEL, I_ROUND, I_READ, I_PLANT]),
    'lab': (0.28, [I_ART, I_READ, I_PLANT, I_SHOW]),
    'smithy': (0.36, [I_ANVIL, I_PAIR, I_STACK, I_SAW]),
    'ruin_gate': (0.30, [I_SARC, I_RUIN, I_RUIN, I_SARC, I_RUIN]),
    'shop': (0.36, [I_RACK, I_MANNE, I_RACK, I_PLANT]),
    'bakery': (0.36, [I_ROUND, I_TABLE, I_PLANT]),
    'home': (0.30, [I_TABLE, I_SOFA, I_PLANT, I_PAIR]),
}


# ───────── the residents' own things in the bungalows of the row ─────────
# Laid by hand, room by room: (piece, left cell, row, pixels aside) in the cells of the room AS IT SHOWS (a bungalow is mirrored by
# its number; bungalow() turns the places back). Every piece keeps its strip of floor to every other (verify_clip.py); what stands on
# row 7 never stands over a piece on row 8 or under one on row 6; lockers and luggage stand at a wall; nothing stands beside the
# door mat; the cells the story stands somebody on (rooms.RESERVED) stay free and in view. ('rug': the room's rug, its middle in pixels.)
BUNGALOW = {
    'commons__0': [('i_xplant_palm', 1, 6, 0), ('i_shoes', 1, 8, 0), ('i_ybean_teal', 3, 7, 0), ('i_ybean_purple', 5, 7, 0), ('i_xplant_fern', 11, 8, 0), ('i_xlampf_yellow', 13, 8, 0),
                   ('rug', 72, 118)],
    'commons__1': [('i_xplant_fern', 1, 6, 0), ('i_shoes', 1, 8, 0), ('i_xcello_wood', 3, 7, 0), ('i_xdrum_red', 4, 7, 0), ('i_xguitar_red', 5, 7, 0),
                   ('i_ybean_pink', 9, 7, 4), ('i_xbookpile_red', 11, 7, -4), ('i_ybean_teal', 12, 7, 4), ('rug', 72, 120)],
    'commons__2': [('i_lowshelf', 1, 8, 0), ('i_xlampf_yellow', 3, 7, 0), ('i_yarm_red', 4, 7, 6), ('i_xbookpile_red', 6, 7, -3),
                   ('i_xlampf_yellow', 9, 7, -1), ('i_yarm_teal', 10, 7, 5), ('i_xplant_snake', 13, 6, 0), ('i_xflowers_white', 12, 8, -3), ('i_xbookpile_red', 13, 8, 0),
                   ('rug', 128, 122)],
    'commons__3': [('i_xlampf_teal', 1, 8, 0), ('i_xbookpile2', 3, 7, 0), ('i_ybean_blue', 5, 7, 4), ('i_ybean_blue', 9, 6, 0), ('i_xbookpile_red', 10, 6, 8), ('i_ybean_blue', 12, 6, 0),
                   ('i_xplant_snake', 10, 8, 0), ('i_shoes', 13, 8, 0), ('rug', 176, 104)],
    'commons__4': [('i_floorlamp', 1, 8, 0), ('i_xeasel_red', 2, 7, 0), ('i_xplant_ficus', 3, 7, 3), ('i_xeasel_blue', 4, 7, 6),
                   ('i_xeasel_blue', 9, 7, -3), ('i_xplant_snake', 10, 7, 0), ('i_xeasel_blue', 11, 7, 3), ('i_xplant_fern', 13, 6, 0), ('i_shoes', 13, 8, 0), ('rug', 168, 120)],
    'commons__5': [('i_xplant_ficus', 1, 7, 0), ('i_xbookpile_blue', 2, 7, 2), ('i_yarm_red', 3, 7, 8), ('i_xlampf_yellow', 5, 7, -2),
                   ('i_xplant_herbs', 9, 8, 0), ('i_shoes', 11, 8, -1), ('i_xsuitcase_red', 13, 6, 0), ('i_xtrunk_plank', 12, 8, 0), ('rug', 160, 110)],
    'commons__6': [('i_xflowers_white', 1, 8, 0), ('i_ybean_teal', 2, 6, 0), ('i_xbookpile2', 3, 6, 5), ('i_ybean_teal', 8, 6, 0), ('i_xbookpile_red', 9, 6, 6), ('i_ybean_teal', 11, 6, -5),
                   ('i_xplant_fern', 10, 8, 0), ('i_lowshelf', 12, 8, 0), ('rug', 158, 104)],
}


def bungalow(R, rid, flip):
    """Stands the things of BUNGALOW[rid] (see there). A piece that has no room fails the build: these rooms are looked at."""
    for it in BUNGALOW[rid]:
        if it[0] == 'rug':
            k = next((i for i, o in enumerate(R.objs) if o[0].startswith(('i_rug', 'i_mat')) and not o[0].startswith('i_mat2')), None)
            if k is not None:
                n = R.objs[k][0]
                R.objs[k] = (n, R.w * 16 - it[1] if flip else it[1], it[2] + R.SM[n][3] // 2)
            continue
        n, xl, y, dx = it
        n = R.nm(n)
        fw = max(1, R.SM[n][4])
        if flip:
            xl, dx = R.w - xl - fw, -dx
        ok = R.putl(n, xl, y, loose=True, shift=dx)
        assert ok or __import__('os').environ.get('PP_HAND_SOFT'), (rid, 'no room for', it)
        if not ok:
            LEFT.append((rid, 'P') + tuple(it))
            cs_ = set(R.cells(n, xl + (fw - 1) // 2, y))
            x_ = xl * 16 + fw * 8 + dx
            print('bungalow: no room for', rid, it, 'resv' if cs_ & R.resv else 'keep' if cs_ & R.keep else 'used' if cs_ & R.used else 'lane' if cs_ & R.lanes() or rooms._reaches(R.SM, n, x_, y * 16 + 16, R.lanes()) else 'fit' if not R._fits(n, x_, y * 16 + 16) else 'way')


STOCK = ('storage', 'warehouse', 'barn', 'boatshed')


def stock(R, kind, name, rid):
    """Stores, sheds, barns and boat sheds are laid out, not heaped: aisles of shelves across the open floor (one kind
    of goods to a row, the way to the door left open as the cross aisle), boats hauled up side by side, and sorted
    stacks along the walls - sacks on one side, barrels on the other, crates either side of the door."""
    import random, zlib
    rr = random.Random(zlib.crc32(('stock ' + str(rid)).encode()))
    share = DENSE[kind][0]
    xs_ = [c[0] for c in R.F]; ys_ = [c[1] for c in R.F]
    x0, x1, y1 = min(xs_), max(xs_), max(ys_)
    top = lambda x: min(c[1] for c in R.F if c[0] == x)
    cover = lambda: len([c for c in R.F if c in R.B or c in R.used]) / max(1, len(R.F))
    clear = lambda cs: all(c in R.F and c not in R.B and c not in R.used for c in cs)
    n = 0
    if kind == 'boatshed':                                  # the boats lie in one line, bows the same way
        boats = ['i_yboat_red', 'i_yboat_blue', 'i_yboat_teal']
        rr.shuffle(boats)
        bx = None
        for y in range(y1 - 2, 4, -3):
            for x in ([bx] if bx is not None else sorted(range(x0 + 2, x1 - 4), key=lambda x: abs(x - (R.ex - 6 if R.ex > (x0 + x1) // 2 else R.ex + 3)))):
                if clear([(x + i, y + j) for i in range(-1, 5) for j in (-1, 0, 1)]) and R.putl(boats[n % 3], x, y):
                    bx = x; n += 1
                    break
    if kind in ('storage', 'barn'):                         # aisles of shelves (barn: one row of them, the rest is floor for the cart)
        goods = ['i_xgoods%d' % k for k in (1, 2, 3, 5, 6) if 'i_xgoods%d' % k in R.SM]
        rr.shuffle(goods)
        rows = 0
        for y in range(5, y1, 3):
            if cover() >= share or (kind == 'barn' and rows):
                break
            got = 0
            for x in range(x0 + 2, x1 - 2, 2):
                if x in (R.ex - 2, R.ex - 1, R.ex) or x + 1 in (R.ex - 1,):
                    continue                                # the cross aisle from the door
                if clear([(x + i, y + j) for i in (0, 1) for j in (-1, 0, 1)]) and top(x) < y - 1 and R.putl(goods[rows % len(goods)], x, y):
                    got += 1
            rows += got > 0; n += got
    L = [c for c in sorted(R.F, key=lambda c: c[1]) if (c[0] - 1, c[1]) not in R.F and c[1] > top(c[0])]
    Rr = [c for c in sorted(R.F, key=lambda c: c[1]) if (c[0] + 1, c[1]) not in R.F and c[1] > top(c[0])]
    sack, barrel, crate = rr.choice(['i_xsack0', 'i_xsack1', 'i_xsack2']), rr.choice(['i_xbarrel0', 'i_xbarrel1']), rr.choice(['i_xcrate0', 'i_xcrate1', 'i_xcrate3'])
    if kind == 'boatshed':
        sack, crate = 'i_coil', 'i_xcrate3'
    for cells_, piece in ((L, sack), (Rr, barrel)):         # sorted stacks along the side walls
        k = 0
        for c in cells_:
            if k >= 4 or cover() >= share:
                break
            if c not in R.used and R.put(piece, c[0], c[1]):
                k += 1; n += 1
    front = sorted([c for c in R.F if c[1] == y1 and abs(c[0] - R.ex) > 3], key=lambda c: -abs(c[0] - R.ex))
    k = 0
    for c in front:                                         # crates along the front wall, from the corners inwards
        if k >= 6 or cover() >= share:
            break
        if c not in R.used and R.put(crate, c[0], c[1]):
            k += 1; n += 1
    return n


def dense(R, kind, name, rid):
    """Sets islands into the open floor of a room until the wanted share is furnished (see DENSE)."""
    import random, zlib
    spec = DENSE.get(name) or DENSE.get(kind)
    if not spec or getattr(R, 'hand', False) or kind == 'vault' and name != 'ruin_gate':
        return 0
    if kind in STOCK and name != 'b_boathouse':
        return stock(R, kind, name, rid)
    share, isl = spec
    rr = random.Random(zlib.crc32(('dense ' + str(rid)).encode()))
    door = {(R.ex + dx, R.h - 2 - dy) for dx in (-2, -1, 0, 1) for dy in (0, 1, 2)}
    wet = getattr(R, 'wet', set())

    def free(c):
        return c in R.F and c not in R.B and c not in R.used and c not in wet

    def cover():
        return len([c for c in R.F if c in R.B or c in R.used]) / max(1, len(R.F))

    placed = []                                             # (left cell, front row) of the groups that stand
    failed = set()                                          # (size, spot) where a group had no room for its pictures (Room.put)
    n = miss = k = ones = 0
    while cover() < share and miss < len(isl) * 2:
        w, h, parts = isl[k % len(isl)]; k += 1
        if w * h == 1 and ones >= 2:                        # at most two single pieces (plants, busts) per room
            miss += 1
            continue
        parts = [(rr.choice(nm_) if isinstance(nm_, tuple) else nm_, dx, dy, so, t) for nm_, dx, dy, so, t in parts]
        parts = [(R.v(nm_, t) if t else nm_, dx, dy, so) for nm_, dx, dy, so, t in parts]
        if any(R.nm(nm_) not in R.SM for nm_, dx, dy, so in parts):
            miss += 1
            continue
        if w * h == 1:                                      # a single piece (plant, bust) stands against a wall, best in a corner
            spots = [(x, y) for (x, y) in sorted(R.F) if free((x, y)) and (x, y) not in R.resv and (x, y) not in R.keep and (x, y) not in door
                     and any(c_ not in R.F for c_ in ((x - 1, y), (x + 1, y), (x, y - 1)))
                     and not any((x + i, y + j) in R.B for i in (-1, 0, 1) for j in (-1, 0, 1))]
        else:
            spots = [(x, y) for (x, y) in sorted(R.F)
                     if all(free((x + i, y + j)) for i in range(-1, w + 1) for j in range(-1, h + 1))
                     and not any((x + i, y + j) in R.resv or (x + i, y + j) in R.keep or (x + i, y + j) in door for i in range(w) for j in range(h))]
        spots = [c_ for c_ in spots if (w, h, c_) not in failed]
        if not spots:
            miss += 1
            continue
        miss = 0
        # in order, not strewn: the first group in the middle of the open floor, the next ones in line with one that stands
        # already (same row or same column, the nearest such place); single pieces into the corners first
        if w * h == 1:
            walls_ = lambda c_: sum(n_ not in R.F for n_ in ((c_[0] - 1, c_[1]), (c_[0] + 1, c_[1]), (c_[0], c_[1] - 1), (c_[0], c_[1] + 1)))
            x, y = max(spots, key=lambda c_: (walls_(c_), -abs(c_[0] - R.w // 2), c_))
        else:
            line = [(min(abs(x - px) + abs(y + h - 1 - py) for px, py in placed if x == px or y + h - 1 == py), x, y)
                    for x, y in spots if any(x == px or y + h - 1 == py for px, py in placed)]
            if line:
                _, x, y = min(line)
            else:
                mx = sum(c_[0] for c_ in spots) / float(len(spots)); my = sum(c_[1] for c_ in spots) / float(len(spots))
                x, y = min(spots, key=lambda c_: (abs(c_[0] - mx) + abs(c_[1] - my), c_))
            placed.append((x, y + h - 1))
        n0, ok = len(R.objs), True
        for nm_, dx, dy, so in parts:
            ok = R.putl(nm_, x + dx, y + dy, solid=bool(so), loose=True, shift=0) and ok   # (a group stands as it was drawn: no piece of it aside)
            if not so:
                R.used.add((x + dx, y + dy))               # a seat: free to walk on, but taken
        if not ok and R.clean:                              # a group stands whole or not at all (a piece of it had no room: Room.put)
            R._drop(set(range(n0, len(R.objs))))
            for nm_, dx, dy, so in parts:
                if not so:
                    R.used.discard((x + dx, y + dy))
            failed.add((w, h, (x, y)))
            if w * h > 1:
                placed.pop()
            continue
        n += 1; ones += w * h == 1
    return n
