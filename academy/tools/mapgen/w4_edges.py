# -*- coding: utf-8 -*-
"""More of what closes a map's edge: the yard walls, fences, gates and vehicles of w3_town as seen along a WEST or
EAST edge (running up the screen), and what closes an edge in the country: dry-stone wall, pasture fence with a
gate, earth bank, scree, reed belt, a tilled strip, a glowing crack in the lava field.

    python3 w4_edges.py out.png          contact sheet

A fourth group of sprites (NAMES): packed below and numbered after everything older.

Pieces that run up the screen stand one cell apart and overlap: only rows 0..15 of a piece show while another piece
stands below it, the rows beneath are the end of the run (its front face). So every pattern in rows 0..15 repeats
every 16 (or 8, 4) rows, and pieces along a north or south edge repeat every 16 pixels across.
Drawing kit, sel-out and the rules for colours: see w3_town."""
import math
from pal import tone, Img
from w3_town import C, T, bx, masonry, bricks, stones, coping, selout, hsh, face, cylt, ball, disc, wheel, glass_px, line, cloud

NAMES = set()
_out = []


def add(name, im, foot=(1, 1), flat=False):
    selout(im)
    _out.append((name, im, foot, flat))


def cap_band(im, x0, x1, y0, y1, ramp, seg=8, t=2.6):
    """The top of a wall seen from above, running up the screen: coping stones `seg` rows long, lit left edge,
    shaded right edge, a dark joint between stones."""
    for y in range(y0, y1):
        j = (y % seg) == seg - 1
        for x in range(x0, x1):
            u = (x - x0) / max(1, x1 - x0 - 1)
            v = t + 0.5 - u * 1.0 + (0.4 if (y % seg) == 0 else 0)
            if j:
                im.p(x, y, C(ramp, 0 if x > x0 else 1))
                continue
            if x == x0:
                v += 0.4
            im.p(x, y, tone(ramp, v, x, y))


def wall_s(kind):
    """A wall running up the screen: its top as a band six pixels wide, a sliver of its east face; at the foot of a
    run (rows 16..29) the end of the wall seen from the front."""
    im = Img(16, 30)
    ramp, cap = {'brick': ('brick', 'cobble'), 'stone': ('cobble', 'slate'), 'plaster': ('cream', 'tile'), 'tin': ('slate', 'slate')}[kind]
    # east face (sliver): the courses of the wall in shade
    for y in range(0, 30):
        for x in (11, 12):
            if kind == 'brick':
                c = C('cobble', 1) if y % 4 == 3 else tone('brick', 1.4 - (x - 11) * 0.4 + (0.5 if y % 4 == 0 else 0), x, y)
            elif kind == 'stone':
                c = C('rock', 1) if y % 5 == 4 or (y // 5) % 2 and x == 12 and y % 5 == 2 else tone('cobble', 1.3 - (x - 11) * 0.4 + (0.5 if y % 5 == 0 else 0), x, y)
            elif kind == 'plaster':
                c = tone('cream', 1.4 - (x - 11) * 0.5 + (cloud(x, y % 16, 0, 3.0) - 0.5), x, y)
            else:
                c = C('slate', 1 if (y % 4) < 2 else 0)
            im.p(x, y, c)
    # top of the wall
    if kind == 'brick':                                       # a brick-on-edge coping: as red as the wall it tops (it used to be grey stone)
        cap_band(im, 5, 11, 0, 16, 'brick', 4, 2.3)
    elif kind == 'stone':
        cap_band(im, 5, 11, 0, 16, 'slate', 8, 2.3)
        for y in (3, 12):
            im.p(6, y, C('leaf', 2)); im.p(7, y, C('leaf', 1)); im.p(6, y + 1, C('leaf', 1))
    elif kind == 'plaster':                                   # ridge tiles overlapping down the screen
        for y in range(0, 16):
            ph = y % 4
            for x in range(5, 11):
                u = (x - 5) / 5
                v = 2.9 - u * 1.4 - ph * 0.3
                if ph == 3:
                    v -= 0.6
                im.p(x, y, tone('tile', v, x, y))
            im.p(5, y, C('tile', 2 if ph == 3 else 3))
    else:                                                     # sheet tin edge on a timber rail
        for y in range(0, 16):
            for x in range(5, 11):
                if x in (7, 8):
                    im.p(x, y, C('slate', 3) if x == 7 and y % 4 < 2 else C('slate', 2) if x == 7 else C('slate', 1))
                elif x == 6 or x == 9:
                    im.p(x, y, tone('wood', 2.6 if x == 6 else 1.5, x, y))
            if y % 8 == 0:
                im.p(7, y, C('white', 2)); im.p(8, y, C('slate', 0))
            if y % 16 == 5:
                im.p(9, y, C('tile', 0)); im.p(9, y + 1, C('orange', 0))
    # the end of the run: coping front edge, then the face of the wall
    if kind == 'tin':
        for y in range(16, 30):
            for x in range(5, 11):
                u = (x - 5) % 4
                im.p(x, y, tone('slate', (3.0, 2.3, 1.4, 0.8)[u] - (y - 16) * 0.03, x, y))
        for x in range(5, 11):
            im.p(x, 16, C('slate', 3)); im.p(x, 28, C('tile', 0) if x % 2 else C('orange', 0))
    else:
        for x in range(5, 11):
            im.p(x, 16, C(cap, 3)); im.p(x, 17, C(cap, 2) if x < 10 else C(cap, 1)); im.p(x, 18, C(cap, 0))
        if kind == 'brick':
            bricks(im, 5, 19, 6, 11, 'brick', 6, 4, 2.0, period=6, damp=0.6)
        elif kind == 'stone':
            stones(im, 5, 19, 6, 11, 'cobble', 2.1, ('rock', 1), period=6, seed=5, bh=4, moss=0.5)
        else:
            for y in range(19, 30):
                for x in range(5, 11):
                    v = 2.4 + (cloud(x, y, 0, 3.0) - 0.5) * 1.6 - (x - 5) * 0.08 - (0.6 if y > 26 else 0)
                    im.p(x, y, tone('cream', v, x, y) if y < 27 else tone('cobble', 2.2 - (y - 27) * 0.4, x, y))
    return im


def fence_s(kind):
    """A fence running up the screen, seen from above; rows 16..27: its last length seen from the front."""
    im = Img(16, 28)
    if kind == 'plank':
        for y in range(0, 28):
            b = y % 4
            for x in range(6, 10):
                if y < 16:                                    # board tops: each board a short dash, a gap between
                    v = 2.9 - (x - 6) * 0.45 - (0.4 if b == 2 else 0)
                    im.p(x, y, C('plank', 0) if b == 3 and x > 6 else tone('plank', v, x, y))
                else:                                         # the last board's face down to the ground
                    v = 2.5 - (x - 6) * 0.45 - (y - 16) * 0.05 - (0.6 if (x * 3 + y // 3) % 7 == 0 else 0)
                    im.p(x, y, tone('plank', v, x, y))
            im.p(10, y, C('plank', 0) if y < 16 else C('plank', 1))       # rail behind, in shade
        for y in (6, 14):
            im.p(6, y, C('slate', 2))                         # nail heads
        for x in range(6, 10):
            im.p(x, 16, C('plank', 3))
    elif kind == 'iron':
        for y in range(0, 28):                                # plinth seen from above, railing on it
            for x in range(5, 11):
                if y < 22:
                    v = 2.6 - (x - 5) * 0.3 - (0.9 if y % 8 == 7 else 0)
                else:
                    v = 2.3 - (y - 22) * 0.25 - (x - 5) * 0.1
                im.p(x, y, tone('cobble', v, x, y))
        for y in range(0, 22):
            im.p(7, y, C('slate', 2) if y % 4 else C('slate', 3)); im.p(8, y, C('dark', 2) if y % 4 else C('slate', 1))
            if y % 4 == 0:
                im.p(6, y, C('dark', 2)); im.p(9, y, C('dark', 1))   # spear tips, shadow cast right
        for y in range(4, 8):                                 # a post every 16 rows
            for x in range(6, 10):
                im.p(x, y, C('slate', 3) if x == 6 or y == 4 else C('slate', 1) if x == 9 or y == 7 else C('slate', 2))
        for x in range(5, 11):
            im.p(x, 22, C('cobble', 3))
    elif kind == 'white':
        for y in range(0, 28):
            b = y % 4
            if y < 16:
                for x in range(6, 10):
                    if b == 3:
                        im.p(x, y, C('white', 0) if x in (6, 9) else C('white', 1))   # rail between pickets
                    else:
                        im.p(x, y, C('white', 3) if x == 6 or (x == 7 and b == 0) else C('white', 2) if x < 9 else C('white', 1))
            else:
                for x in range(6, 10):
                    im.p(x, y, tone('white', 2.9 - (x - 6) * 0.45 - (y - 16) * 0.05, x, y))
        for x in range(6, 10):
            im.p(x, 16, C('white', 3))
    elif kind == 'pasture':                                   # two rails on posts
        for y in range(0, 28):
            im.p(6, y, tone('wood', 2.8, 6, y)); im.p(7, y, C('wood', 1))
            im.p(9, y, tone('wood', 2.4, 9, y)); im.p(10, y, C('wood', 0))
            if y % 7 == 3:
                im.p(6, y, C('wood', 1)); im.p(9, y, C('wood', 1))   # grain
        for y0 in (5, 21):
            for y in range(y0, y0 + 4):
                for x in range(5, 11):
                    v = 3.0 - (x - 5) * 0.35 - (y - y0) * 0.2
                    im.p(x, y, tone('wood', v, x, y))
            im.p(7, y0 + 1, C('wood', 1)); im.p(8, y0 + 2, C('wood', 1))      # end grain rings
        for y in range(25, 28):
            for x in range(5, 11):
                im.p(x, y, tone('wood', 1.8 - (x - 5) * 0.2, x, y))
    elif kind == 'drystone':
        for y in range(0, 28):
            for x in range(4, 12):
                if y < 18:
                    row = y // 4
                    cv = y % 4
                    off = 2 if row % 2 else 0
                    cu = (x - 4 + off) % 4
                    if cv == 3 or cu == 3:
                        im.p(x, y, C('rock', 1))
                        continue
                    v = 2.4 - (x - 4) * 0.12 + (0.6 if cv == 0 or cu == 0 else 0) - (0.5 if cv == 2 else 0) + (hsh(row, (x - 4 + off) // 4, 3) - 0.5) * 0.8
                    if hsh(x // 2, y // 2, 9) < 0.12:
                        im.p(x, y, C('leaf', 1 + (x + y) % 2))
                        continue
                    im.p(x, y, tone('cobble', v, x, y))
                else:
                    im.p(x, y, tone('cobble', 2.0 - (x - 4) * 0.1 - (y - 18) * 0.1 - (1.0 if y % 4 == 1 or (x + (y // 4) * 3) % 5 == 0 else 0), x, y))
    return im


def gate_s(kind):
    """A gate in a wall that runs up the screen: two piers, the leaves between them (two cells deep)."""
    im = Img(16, 46)
    pier = 'brick' if kind == 'wood' else 'cobble'
    for y0 in (0, 36):                                        # piers from above: cap with a lit edge, the shaded east face
        for y in range(y0, y0 + 8 if y0 == 0 else y0 + 4):
            for x in range(4, 12):
                v = 3.0 - (x - 4) * 0.2 - (y - y0) * 0.1
                im.p(x, y, tone('cobble', v, x, y) if x < 11 else C('cobble', 1))
        for x in range(4, 12):
            im.p(x, y0, C('cobble', 3))
        for x in (12,):
            for y in range(y0, y0 + 10):
                im.p(x, y, C(pier, 0))
    for x in range(4, 12):
        im.p(x, 8, C('cobble', 0)); im.p(x, 9, C('cobble', 0) if x > 9 else C(pier, 1))
    if pier == 'brick':                                       # front face of the lower pier
        bricks(im, 4, 40, 8, 6, 'brick', 4, 3, 2.0, period=8)
    else:
        stones(im, 4, 40, 8, 6, 'cobble', 2.1, ('rock', 1), period=8, seed=4, bh=3)
    for x in range(4, 12):
        im.p(x, 40, C('cobble', 0))
    for y in range(10, 36):
        if kind == 'wood':
            for x in range(6, 10):
                b = (y - 10) % 4
                v = 2.8 - (x - 6) * 0.4
                if b == 3 or y in (22, 23):
                    im.p(x, y, C('wood', 0) if y not in (22, 23) or x > 6 else C('wood', 1))
                else:
                    im.p(x, y, tone('wood', v, x, y))
            if y in (12, 20, 26, 33):
                im.p(6, y, C('slate', 2)); im.p(7, y, C('slate', 2)); im.p(8, y, C('slate', 1))    # hinge straps
        else:
            im.p(7, y, C('slate', 2) if y % 3 else C('slate', 3)); im.p(8, y, C('dark', 2))
            if y % 3 == 0:
                im.p(6, y, C('dark', 2)); im.p(9, y, C('dark', 1))
    if kind != 'wood':
        for dy, dx in ((-1, 0), (0, -1), (0, 2), (1, 0), (1, 1)):     # scroll at the meeting of the leaves
            im.p(7 + dx, 22 + dy, C('slate', 3 if dy < 0 else 1))
    return im


def car_n(col, kind='car', rear=False):
    """A parked vehicle seen from the front (or the rear): two cells deep on the ground."""
    if kind == 'van':
        return van_n(col, rear)
    if kind == 'truck':
        return truck_n(col)
    w, h = 24, 32
    im = Img(w, h)
    # roof from above
    for y in range(4, 10):
        ins = 1 if y in (4, 9) else 0
        for x in range(6 + ins, 18 - ins):
            u = (x - 6) / 11
            v = 3.0 if u < 0.35 else 2.0 if u < 0.85 else 1.4
            if 0.3 < u < 0.4 or 0.8 < u < 0.9:
                v = 2.5 if u < 0.5 else 1.5
            im.p(x, y, tone(col, v, x, y))
    for x in range(7, 17):
        im.p(x, 4, C(col, 3))
    im.p(8, 5, C('white', 3)); im.p(9, 5, C('white', 3))
    # windscreen / rear window, wider at its foot
    y0, y1 = (10, 16) if not rear else (10, 15)
    for y in range(y0, y1 + 1):
        ins = (y1 - y) * 3 // (y1 - y0 + 1)
        xl, xr = 4 + ins, 19 - ins
        for x in range(xl, xr + 1):
            if x in (xl, xr):
                im.p(x, y, C(col, 2 if x == xl else 1))
            else:
                im.p(x, y, glass_px(x, y, y0, y1 + 1))
    if not rear:
        im.p(11, 11, C('slate', 0)); im.p(12, 11, C('slate', 1))     # mirror behind the glass
    else:
        for x in range(5, 19):
            im.p(x, 16, C(col, 2))
    # bonnet / boot lid
    for y in range(17, 23):
        for x in range(3, 21):
            u = (x - 3) / 17
            v = 2.8 - u * 1.1 - (y - 17) * 0.05
            if x in (8, 15) and not rear:
                v -= 0.7                                      # creases
            if x in (9, 16) and not rear:
                v += 0.3
            if rear and y == 18:
                v -= 0.8                                      # the boot lid's edge
            im.p(x, y, tone(col, v, x, y))
    for x in range(3, 21):
        im.p(x, 17, C(col, 3) if x < 18 else C(col, 2))
    im.p(5, 18, C('white', 3)); im.p(6, 18, C('white', 2))
    for x in (2, 3, 20, 21):                                  # wing mirrors
        im.p(x, 15, C(col, 3) if x < 12 else C(col, 1)); im.p(x, 16, C(col, 1) if x < 12 else C(col, 0))
    # the face: lamps, grille or boot, plate, bumper
    for y in range(23, 28):
        for x in range(2, 22):
            v = 2.0 - (y - 23) * 0.15 - (x - 2) * 0.03
            im.p(x, y, tone(col, v, x, y))
    for x in range(2, 22):
        im.p(x, 23, C(col, 0))                                # shut line under the bonnet
    lamp = 'red' if rear else 'white'
    for x0 in (3, 17):
        for y in (24, 25):
            for x in range(x0, x0 + 4):
                im.p(x, y, C(lamp, 3 if (y == 24 and x < x0 + 2) else 2) if lamp == 'white' else C('red', 3 if y == 24 else 2))
        im.p(x0 + (3 if x0 < 10 else 0), 26, C('orange', 2))
    if not rear:
        for y in range(24, 27):
            for x in range(8, 16):
                im.p(x, y, C('white', 2) if y == 24 else C('slate', 0) if (x + y) % 2 else C('slate', 2))
    for x in range(9, 15):                                    # plate
        im.p(x, 27, C('white', 3) if x not in (10, 13) else C('slate', 1))
    for x in range(1, 23):
        im.p(x, 28, C('white', 3) if x < 8 else C('white', 2)); im.p(x, 29, C('white', 1) if 3 < x < 20 else C('slate', 1))
    for x0 in (2, 18):                                        # tyres under the bumper
        for y in range(30, 32):
            for x in range(x0, x0 + 4):
                im.p(x, y, C('dark', 3) if x == x0 else C('dark', 1))
    if rear:
        im.p(17, 30, C('slate', 2)); im.p(17, 31, C('slate', 1))     # exhaust
    return im


def van_n(col, rear):
    w, h = 24, 38
    im = Img(w, h)
    for y in range(1, 18):                                    # roof with ribs
        for x in range(3, 21):
            u = (x - 3) / 17
            v = 3.0 if u < 0.3 else 2.0 if u < 0.85 else 1.3
            if y % 4 == 3:
                v -= 0.9
            elif y % 4 == 0 and u < 0.85:
                v = 3.0
            im.p(x, y, tone(col, v, x, y))
    for x in range(4, 20):
        im.p(x, 1, C(col, 3))
    im.p(5, 3, C('white', 3)); im.p(6, 3, C('white', 3))
    if not rear:
        for y in range(18, 25):                               # windscreen
            for x in range(3, 21):
                im.p(x, y, C(col, 2) if x == 3 else C(col, 1) if x == 20 else glass_px(x, y, 18, 25))
        for x in range(3, 21):
            im.p(x, 25, C(col, 3)); im.p(x, 26, tone(col, 2.4 - (x - 3) * 0.05, x, 26)); im.p(x, 27, C(col, 0))
        for y in range(28, 33):
            for x in range(2, 22):
                im.p(x, y, tone(col, 2.0 - (y - 28) * 0.12, x, y))
        for y in range(28, 31):
            for x in range(8, 16):
                im.p(x, y, C('slate', 0) if (y % 2) else C('slate', 2))
        for x0 in (3, 17):
            for y in (28, 29):
                for x in range(x0, x0 + 4):
                    im.p(x, y, C('white', 3) if y == 28 and x < x0 + 2 else C('white', 2))
            im.p(x0 + (3 if x0 < 10 else 0), 30, C('orange', 2))
        for x in (1, 2, 21, 22):
            im.p(x, 20, C(col, 3) if x < 12 else C(col, 1)); im.p(x, 21, C(col, 1) if x < 12 else C(col, 0))
    else:
        for y in range(18, 33):                               # rear doors
            for x in range(2, 22):
                v = 2.5 - (y - 18) * 0.05 - (x - 2) * 0.04
                if x in (11, 12):
                    im.p(x, y, C(col, 0) if x == 11 else C(col, 3) if y < 24 else tone(col, 2.3, x, y))
                    continue
                if 19 <= y <= 23 and x not in (2, 21, 10, 13):
                    im.p(x, y, glass_px(x, y, 19, 24))
                    continue
                im.p(x, y, tone(col, v, x, y))
        for x in range(2, 22):
            im.p(x, 18, C(col, 3))
        for x in (9, 14):
            im.p(x, 27, C('white', 3)); im.p(x, 28, C('slate', 1))   # handles
        for x0 in (2, 20):
            for y in range(25, 31):
                im.p(x0, y, C('red', 3) if y < 28 else C('red', 2)); im.p(x0 + 1, y, C('red', 2) if y < 28 else C('orange', 2))
    for x in range(9, 15):
        im.p(x, 31, C('white', 3) if x not in (10, 13) else C('slate', 1))
    for x in range(1, 23):
        im.p(x, 33, C('white', 3) if x < 8 else C('white', 2)); im.p(x, 34, C('white', 1) if 3 < x < 20 else C('slate', 1))
    for x0 in (2, 18):
        for y in range(35, 38):
            for x in range(x0, x0 + 4):
                im.p(x, y, C('dark', 3) if x == x0 else C('dark', 1))
    return im


def truck_n(col):
    """A pickup seen from behind: cab roof, rear window, the load in the bed, the tailgate."""
    w, h = 24, 38
    im = Img(w, h)
    for y in range(3, 10):                                    # cab roof
        for x in range(5, 19):
            im.p(x, y, tone(col, 2.9 - (x - 5) * 0.09 - (y - 3) * 0.05, x, y))
    for x in range(6, 18):
        im.p(x, 3, C(col, 3))
    im.p(7, 4, C('white', 3)); im.p(8, 4, C('white', 3))
    for y in range(10, 14):                                   # rear window
        for x in range(5, 19):
            im.p(x, y, C(col, 2) if x == 5 else C(col, 1) if x == 18 else glass_px(x, y, 10, 14))
    for y in range(14, 30):                                   # bed walls and floor
        for x in range(2, 22):
            if x in (2, 3):
                im.p(x, y, C(col, 3) if x == 2 else C(col, 2))
            elif x in (20, 21):
                im.p(x, y, C(col, 1) if x == 20 else C(col, 0))
            else:
                im.p(x, y, C('slate', 1) if (x % 3 == 0) else C('slate', 2) if x < 8 else C('slate', 1))
    for x in range(2, 22):
        im.p(x, 14, C(col, 3) if x < 20 else C(col, 2))
    for y0, x0, mat in ((15, 4, 'thatch'), (15, 12, 'thatch'), (22, 5, 'plank')):     # load: two straw bales, a crate
        ww, hh = (8, 7) if mat == 'thatch' else (9, 6)
        for y in range(y0, y0 + hh):
            for x in range(x0, min(20, x0 + ww)):
                v = 2.6 - (y - y0) * 0.15 - (x - x0) * 0.08 + (0.5 if y == y0 else 0)
                if mat == 'thatch' and hsh(x, y, 2) < 0.15:
                    v -= 0.8
                if mat == 'plank' and (y - y0) % 2 == 1:
                    v -= 0.8
                im.p(x, y, tone(mat, v, x, y))
        if mat == 'thatch':
            for y in range(y0, y0 + hh):
                im.p(x0 + 2, y, C('wood', 1)); im.p(min(19, x0 + ww - 3), y, C('wood', 1))
        for x in range(x0, min(20, x0 + ww)):
            im.p(x, y0 + hh, C('dark', 1))                    # contact shadow on the bed floor
    for y in range(29, 34):                                   # tailgate
        for x in range(2, 22):
            im.p(x, y, tone(col, 2.4 - (y - 29) * 0.15 - (x - 2) * 0.03, x, y))
    for x in range(2, 22):
        im.p(x, 29, C(col, 3)); im.p(x, 28, C(col, 0))
    for x0 in (2, 20):
        for y in (30, 31):
            im.p(x0, y, C('red', 3) if y == 30 else C('red', 2)); im.p(x0 + 1, y, C('red', 2))
    for x in range(9, 15):
        im.p(x, 32, C('white', 3) if x not in (10, 13) else C('slate', 1))
    for x in range(1, 23):
        im.p(x, 34, C('white', 2) if x < 8 else C('white', 1)); im.p(x, 35, C('slate', 1))
    for x0 in (2, 18):
        for y in range(35, 38):
            for x in range(x0, x0 + 4):
                im.p(x, y, C('dark', 3) if x == x0 else C('dark', 1))
    return im


def firewall():
    """The blank side wall of a house that stands on the neighbouring map, running up the screen (three cells)."""
    im = Img(16, 62)
    for y in range(0, 14):                                    # the roof seen from above: slates in courses
        for x in range(3, 13):
            row, cv = y // 3, y % 3
            cu = (x + (2 if row % 2 else 0)) % 4
            v = 2.6 - (x - 3) * 0.15 + (0.4 if cv == 0 else -0.5 if cv == 2 else 0) - (0.4 if cu == 3 else 0)
            im.p(x, y, tone('slate', v, x, y))
        im.p(12, y, C('slate', 0)); im.p(3, y, C('slate', 3) if y % 3 == 0 else C('slate', 2))
    for x in range(3, 13):                                    # gutter
        im.p(x, 14, C('slate', 3) if x < 10 else C('slate', 2)); im.p(x, 15, C('dark', 2))
    bricks(im, 3, 16, 10, 40, 'brick', 5, 4, 2.0, period=10, damp=0.7)
    for y in range(16, 56):                                   # the shaded side of the wall's corner
        im.p(12, y, tone('brick', 1.0, 12, y) if y % 4 != 3 else C('cobble', 1))
    for y in range(56, 62):                                   # plinth
        for x in range(3, 13):
            im.p(x, y, C('cobble', 3) if y == 56 else tone('cobble', 2.2 - (y - 56) * 0.2 - (x - 3) * 0.06 - (1.0 if (x + (2 if y > 58 else 0)) % 5 == 4 else 0), x, y))
    for y in range(16, 56):                                   # a downpipe with brackets
        im.p(4, y, C('slate', 3) if y % 9 else C('slate', 1)); im.p(5, y, C('slate', 1))
    for y in range(0, 6):                                     # chimney with two pots
        for x in range(6, 11):
            im.p(x, y + 2, tone('brick', 2.6 - (x - 6) * 0.35, x, y + 2) if y % 3 != 2 else C('cobble', 1))
    for x in range(6, 11):
        im.p(x, 1, C('cobble', 3) if x < 9 else C('cobble', 2)); im.p(x, 8, C('slate', 0))
    for x in (7, 9):
        im.p(x, 0, C('tile', 3) if x == 7 else C('tile', 2)); im.p(x, 1, C('dark', 1))
    return im


def country(kind):
    im = Img(16, 22)
    if kind == 'drystone':                                    # along a north or south edge
        for y in range(9, 22):
            row, cv = (y - 9) // 4, (y - 9) % 4
            for x in range(16):
                off = (row * 5) % 16
                cu = (x + off) % 6 if (x + off) % 16 < 12 else ((x + off) % 16 - 12) % 4
                st = (x + off) // 6
                if cv == 3 or cu == 0:
                    im.p(x, y, C('rock', 1))
                    continue
                v = 2.3 + (hsh(row, st % 3, 4) - 0.5) * 0.8 + (0.6 if cv == 0 else -0.5 if cv == 2 else 0) + (0.3 if cu == 1 else 0) - (y - 9) * 0.04
                if hsh(x // 2, y // 2, 7) < 0.1 * (y - 9) / 6:
                    im.p(x, y, C('leaf', 1 + (x + y) % 2))
                    continue
                im.p(x, y, tone('cobble', v, x, y))
        for x in range(16):                                   # coping of stones set on edge
            k = x % 3
            hgt = 3 if k == 1 else 2
            for y in range(9 - hgt, 9):
                im.p(x, y, C('cobble', 3) if y == 9 - hgt or k == 0 else C('cobble', 2) if k == 1 else C('cobble', 1))
            if k == 2:
                im.p(x, 8, C('rock', 1))
    elif kind == 'pasture':
        for y0 in (9, 15):                                    # rails
            for x in range(16):
                im.p(x, y0, C('wood', 3) if (x * 5) % 11 else C('wood', 2)); im.p(x, y0 + 1, tone('wood', 1.9, x, y0 + 1)); im.p(x, y0 + 2, C('wood', 0))
        for y in range(5, 22):                                # one post in each length
            im.p(6, y, tone('wood', 2.9, 6, y)); im.p(7, y, tone('wood', 2.2, 7, y) if y % 6 else C('wood', 1)); im.p(8, y, C('wood', 1))
        for x in (6, 7, 8):
            im.p(x, 5, C('wood', 3) if x < 8 else C('wood', 2))
        for y in (10, 16):
            im.p(7, y, C('slate', 2))                         # nails
        for x in (4, 5, 9, 10, 11):
            im.p(x, 21, C('grass', 2) if x % 2 else C('grass', 1)); im.p(x, 20, C('grass', 3) if x in (5, 10) else C('grass', 2))
    elif kind == 'bank':                                      # a step of earth and turf
        for y in range(6, 22):
            for x in range(16):
                lip = 11 + (1 if x % 5 in (1, 2) else 0)
                if y < lip:
                    v = 2.9 - (y - 6) * 0.25 + (0.3 if (x + y) % 4 == 0 else 0)
                    im.p(x, y, tone('grass', v, x, y))
                else:
                    stratum = ((y - 11) // 3) % 2
                    v = 2.2 - (y - lip) * 0.1 - (0.5 if stratum else 0) + (cloud(x, y, 16, 2.5) - 0.5) * 1.0
                    im.p(x, y, tone('dirt', v, x, y))
        for x in range(16):                                   # grass tufts hanging over the lip, a shadow under them
            lip = 11 + (1 if x % 5 in (1, 2) else 0)
            im.p(x, lip, C('dirt', 0))
            if x % 5 == 3:
                im.p(x, lip, C('grass', 1)); im.p(x, lip + 1, C('grass', 0))
            if x % 4 == 1:
                im.p(x, 6, C('grass', 3)); im.p(x, 5, C('grass', 2))
        for cx, cy in ((4, 16), (12, 18), (8, 20)):           # stones in the earth
            ball(im, cx, cy, 1.6, 1.2, 'cobble', 0.8, 3.0)
        for x, y in ((10, 13), (11, 14), (11, 15), (2, 14), (3, 15)):   # roots
            im.p(x, y, C('wood', 2))
    elif kind == 'scree':
        for i, (cx, cy, r) in enumerate(((4, 16, 4), (11, 14, 4.5), (8, 18.5, 3.5), (13.5, 19, 2.5), (2, 20, 2))):
            ball(im, cx, cy, r, r * 0.8, 'rock', 0.6, 3.2)
            for k in range(3):                                # facets and cracks
                x, y = int(cx - r * 0.3) + k, int(cy - r * 0.1) + (k % 2)
                im.p(x, y, C('rock', 1))
            im.p(int(cx - r * 0.5), int(cy - r * 0.5), C('rock', 3))
            if i in (1, 3):
                im.p(int(cx), int(cy - r * 0.7), C('leaf', 2)); im.p(int(cx) + 1, int(cy - r * 0.7), C('leaf', 1))
        for x, y in ((7, 21), (9, 21), (15, 21), (0, 21)):    # grit
            im.p(x, y, C('rock', 2))
    elif kind == 'reedbelt':
        for i in range(12):
            x = (1 + i * 5) % 15
            top = 3 + int(hsh(i, 2) * 6)
            lean = 1 if i % 3 == 0 else 0
            for y in range(top, 22):
                xx = x + (lean if y < top + 4 else 0)
                im.p(xx, y, C('palm', 3) if (y - top) < 3 else C('palm', 2) if i % 2 else C('palm', 1))
            if i % 2 == 0:                                    # a reed mace
                for y in range(top, top + 4):
                    im.p(x, y, C('wood', 2) if y < top + 2 else C('wood', 1)); im.p(x + 1, y, C('wood', 1) if y < top + 3 else C('wood', 0))
                im.p(x, top - 1, C('thatch', 1))
            else:                                             # blades bending out
                for k in range(3):
                    im.p(x - 1 - k, top + 3 + k, C('palm', 3 - k // 2)); im.p(x + 1 + k, top + 5 + k, C('palm', 2 - k // 2))
        for x in range(16):
            im.p(x, 21, C('dirt', 0) if x % 3 else C('palm', 0))
    elif kind in ('crack', 'crack_s'):                       # the lava field has split, along the edge
        im = Img(16, 16)
        for y in range(16):
            for x in range(16):
                a, b = (x, y) if kind == 'crack' else (y, x)  # a: along the edge, b: across it
                c = 8 + 1.6 * math.sin(2 * math.pi * a / 16) + 0.8 * math.sin(2 * math.pi * a * 2 / 16 + 1)
                d = b - c
                ad = abs(d)
                if ad < 0.9:
                    col = C('lava', 3)
                elif ad < 1.9:
                    col = C('lava', 2) if d < 0 or (x + y) % 2 else C('lava', 3)
                elif ad < 2.6:
                    col = C('lava', 1)
                elif ad < 3.3:
                    col = C('lava', 0) if d > 0 else C('ash', 3)      # the lit lip on the far side, glow on the near one
                else:
                    v = 2.1 + (cloud(x, y, 16, 2.5) - 0.5) * 1.6 - (0.5 if ad < 4.5 else 0)
                    col = tone('rock', v, x, y)
                im.p(x, y, col)
    return im


def pgate(side=False):
    """A field gate of five bars between two posts, braced on the diagonal."""
    if side:
        im = Img(16, 42)
        for y0 in (0, 36):                                    # posts from above
            for y in range(y0, y0 + 6):
                for x in range(5, 11):
                    im.p(x, y, tone('wood', 3.0 - (x - 5) * 0.3 - (y - y0) * 0.15, x, y))
            im.p(7, y0 + 2, C('wood', 1)); im.p(8, y0 + 3, C('wood', 1))
        for y in range(6, 36):                                # top bar of the gate
            im.p(7, y, tone('wood', 2.8, 7, y) if y % 6 else C('wood', 1)); im.p(8, y, tone('wood', 1.9, 8, y))
        for y in (8, 33):
            im.p(7, y, C('slate', 2)); im.p(8, y, C('slate', 1))
        return im
    im = Img(32, 22)
    for x0 in (0, 29):                                        # posts with lit tops
        for y in range(3, 22):
            im.p(x0, y, tone('wood', 2.8, x0, y)); im.p(x0 + 1, y, tone('wood', 2.1, x0 + 1, y)); im.p(x0 + 2, y, C('wood', 0))
        im.p(x0, 3, C('wood', 3)); im.p(x0 + 1, 3, C('wood', 3)); im.p(x0 + 2, 3, C('wood', 1))
    for y in (6, 9, 12, 15, 18):                              # five bars
        for x in range(3, 29):
            im.p(x, y, C('wood', 3) if y == 6 or (x * 3) % 13 else C('wood', 2)); im.p(x, y + 1, C('wood', 1))
    for i in range(26):                                       # the brace, rising from the hinge foot to the latch
        x, y = 3 + i, 18 - i * 12 // 25
        im.p(x, y, C('wood', 3)); im.p(x, y + 1, C('wood', 0))
    for x in (3, 4, 25, 26):
        im.p(x, 6, C('wood', 3))
    for y in range(6, 19):                                    # the head and heel stiles
        im.p(3, y, C('wood', 3)); im.p(27, y, C('wood', 2)); im.p(28, y, C('wood', 0))
    for y in (7, 17):
        im.p(2, y, C('slate', 3)); im.p(3, y, C('slate', 2)); im.p(4, y, C('slate', 1))   # hinges
    im.p(28, 9, C('slate', 3)); im.p(29, 9, C('slate', 2)); im.p(29, 10, C('slate', 1))   # latch
    for x in (1, 4, 8, 24, 28, 31):                           # grass at the feet
        im.p(x, 21, C('grass', 2)); im.p(x, 20, C('grass', 3) if x % 2 else C('grass', 2))
    return im


def build():
    if _out:
        return _out
    for k in ('brick', 'stone', 'plaster', 'tin'):
        add('rim_wall_%s_s' % k, wall_s(k))
    for k in ('plank', 'iron', 'white', 'pasture', 'drystone'):
        add('rim_fence_%s_s' % k, fence_s(k))
    for k in ('wood', 'iron'):
        add('rim_gate_%s_s' % k, gate_s(k), (1, 2))
    for c in ('red', 'blue', 'cream', 'teal'):
        add('rim_car_%s_n' % c, car_n(c, rear=c in ('blue', 'teal')), (1, 2))
    add('rim_van_white_n', car_n('white', 'van'), (1, 2)); add('rim_van_leaf_n', car_n('leaf', 'van', True), (1, 2)); add('rim_truck_blue_n', car_n('blue', 'truck'), (1, 2)); add('rim_truck_orange_n', car_n('orange', 'truck'), (1, 2))
    add('rim_firewall_s', firewall(), (1, 3))
    for k in ('drystone', 'pasture', 'bank', 'scree', 'reedbelt'):
        add('rim_' + k, country(k))
    add('rim_crack', country('crack'), (1, 1), True); add('rim_crack_s', country('crack_s'), (1, 1), True)
    add('rim_pgate', pgate(), (2, 1)); add('rim_pgate_s', pgate(True), (1, 2))
    return _out


# styles for a WEST or EAST edge: pieces in order, repeating; a piece two or three cells deep takes that many cells of the edge
SIDE = {
    'brick': ['rim_wall_brick_s', 'rim_wall_brick_s', 'rim_wall_brick_s', 'rim_gate_wood_s', 'rim_wall_brick_s'], 'plaster': ['rim_wall_plaster_s', 'rim_wall_plaster_s', 'rim_gate_iron_s', 'rim_wall_plaster_s'],
    'stone': ['rim_wall_stone_s', 'rim_wall_stone_s', 'rim_wall_stone_s', 'rim_gate_iron_s'], 'tin': ['rim_wall_tin_s'], 'plank': ['rim_fence_plank_s'], 'iron': ['rim_fence_iron_s', 'rim_fence_iron_s', 'rim_fence_iron_s', 'rim_gate_iron_s'],
    'white': ['rim_fence_white_s'], 'hedge': ['hedge'], 'site': ['rim_fence_site', 'rim_sign_noentry', 'rim_fence_site', 'rim_skip_orange'],
    'cars': ['rim_car_red_n', 'rim_bin0', 'rim_van_white_n', 'rim_car_blue_n', 'st_hydrant', 'rim_truck_blue_n', 'rim_car_cream_n', 'rim_bin2', 'rim_car_teal_n', 'rim_van_leaf_n', 'rim_truck_orange_n'],
    'bins': ['rim_bin0', 'rim_bin1', 'crate', 'rim_bin3', 'barrel', 'rim_bin2'], 'boats': ['net_rack', 'barrel', 'fishrack', 'crate'], 'gables': ['rim_firewall_s', 'rim_wall_brick_s', 'rim_firewall_s', 'rim_wall_plaster_s'],
    'lowwall': ['rim_fence_drystone_s'], 'drystone': ['rim_fence_drystone_s'], 'fence': ['rim_fence_pasture_s', 'rim_fence_pasture_s', 'rim_fence_pasture_s', 'rim_fence_pasture_s', 'rim_pgate_s'],
    'pasture': ['rim_fence_pasture_s', 'rim_fence_pasture_s', 'rim_fence_pasture_s', 'rim_pgate_s', 'rim_fence_pasture_s'], 'rocks': ['rock_big', 'rock', 'rock2', 'rock_moss', 'rock3'],
    'bank': ['rim_bank'], 'scree': ['rim_scree', 'rock', 'rim_scree', 'rock2'], 'reeds': ['rim_reedbelt'], 'crack': ['rim_crack_s'], 'field': ['crop_corn'], 'woods': [],
}
# and for a NORTH or SOUTH edge (added to w3_town.RIM)
FLAT = {
    'drystone': ['rim_drystone'], 'pasture': ['rim_pasture', 'rim_pasture', 'rim_pasture', 'rim_pgate', 'rim_pasture', 'rim_pasture'], 'bank': ['rim_bank'], 'scree': ['rim_scree', 'rock', 'rim_scree', 'rock2', 'rim_scree'],
    'reeds': ['rim_reedbelt'], 'crack': ['rim_crack'], 'field': ['crop_corn'], 'woods': [],
}
# what a stretch of edge may be, by the kind of country (the same stretch looks the same from both maps)
COUNTRY = ['drystone', 'woods', 'pasture', 'hedge', 'bank', 'woods', 'field', 'drystone', 'reeds', 'pasture', 'woods', 'rocks']
WILD = ['woods', 'woods', 'rocks', 'woods', 'bank', 'woods', 'reeds', 'woods', 'scree']
ROCKY = ['woods', 'scree', 'rocks', 'woods', 'bank', 'scree', 'woods']
ASH = ['woods', 'scree', 'crack', 'rocks', 'woods', 'crack', 'scree']


def register(reg0):
    for name, im, foot, flat in build():
        NAMES.add(name)
        reg0(name, im, foot, flat=flat)


if __name__ == '__main__':
    import sys
    from PIL import Image
    L = build()
    sheet = Image.new('RGBA', (640, 160), (96, 130, 96, 255))
    x, y = 4, 2
    for name, im, foot, flat in L:
        if x + im.w + 6 > 640:
            x, y = 4, y + 76
        sheet.alpha_composite(im.im, (x, y + 70 - im.h))
        x += im.w + 6
    sheet = sheet.resize((1920, 480), Image.NEAREST)
    sheet.save(sys.argv[1])
    print(len(L), 'sprites')
