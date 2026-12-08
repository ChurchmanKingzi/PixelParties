# -*- coding: utf-8 -*-
"""Sal's Barbershop on Main Street (map town_north): its house (a solid model in the make of b3_buildings, seen from
the south), the barber pole by its door, the furniture of its room and the room itself.

    python3 w5_salon.py out.png        contact sheet of everything registered here

A fifth group of sprites (NAMES): packed below and numbered after everything older (extend(), called by
objects.atlas()), cached on its own, so no older sprite moves on the sheet or changes its number.

    b_barber              the house: white boards, a wide shop window under a red-striped awning, a scissors board
    p5_barberpole         the pole by the door (its stripes are turned at run time: academy/src/map-anim.js, POLE)
    i_salon_chair         the barber chair one sits down in - the room's point of interaction (spot `salon_chair`)
    i_salon_seat          the other barber chairs           i_salon_station      mirror and console, three cells wide
    i_salon_wash          backwash unit with its recliner   i_salon_dryer        hood dryer over its chair
    i_salon_shelf, i_salon_counter, i_salon_bench, i_salon_mags, i_salon_trolley, i_salon_stool, i_salon_bin,
    i_salon_umbrellas, i_salon_towels (solid models, sized to the figure: see "furniture" below), i_salon_broom,
    i_salon_hair0/1 and i_salon_runner (flat on the floor)
    i_hang_salon_styles, _colors, _shelf, _prices, _holder (wall), i_win_salon (the shop window, from inside)

town_north is one of the first maps and is built exactly as before; stand() then puts the house on ten cells of the
lawn by the open-air duel table (export.py calls it on the built map). Its door is appended after the map's own four
(`ndoors`), so the room is town_north__4, has a seed of its own and shifts no other room.
The room (room(), kind 'salon' in rooms.build_room) is authored by hand: nothing in it is drawn by lot."""
import os, pickle, hashlib, tempfile
from pal import RAMP, Img
import w3_interior as W3
from w3_interior import R, C, T, cube, face, topf, pad, ball, cyl, ell, hline, vline, legs, bottle, jar, inset, knob, bx, MIRROR, STEEL, BRASS, IRON, YEL

NAMES = set()
SOURCES = ('w5_salon.py', 'b3_buildings.py', 'big.py', 'm3.py', 'f3_a.py', 'w3_interior.py')
MAP = 'town_north'
HOUSE = 'b_barber'
TX, TY = 55, 37                                              # the house: centre cell of its front row (cells 53..57 x 36..37)
DOOR = (57, 38)                                              # the cell in front of its door
POLE = (58, 37)                                              # the barber pole at the corner by the door
PLACE = 'w_barbershop'                                       # the plain map place of the shop
PL = {PLACE: ("Sal's Barbershop", 'A white-boarded barbershop on Main Street with a red-striped awning over a wide window, a board with a pair of scissors on the eave and a barber pole turning by the door.')}
SPOT = 'salon_chair'                                         # the named point of the barber chair inside the room
DOOR_SPOT = ('barber_door', 'door of the barbershop')
DOOR_X = 65                                                  # the middle of the door, in pixels from the left edge of the front


# ───────────────────────── the house ─────────────────────────
def _shopwin(im, x, y, w, h):
    """The shop window: one wide pane in a white frame, a ledge with wig heads and bottles. The glass uses the `glass`
    ramp, so the evening sheets light it."""
    from pal import tone
    KC = lambda r, i: RAMP[r][i]
    for yy in range(h):
        for xx in range(w):
            fr = xx in (0, 1, w - 2, w - 1) or yy in (0, 1, h - 1) or xx in (w // 2 - 1, w // 2)
            if fr:
                im.p(x + xx, y + yy, KC('white', 3 if xx < w // 2 else 2))
            else:
                im.p(x + xx, y + yy, tone('glass', 0.7 + (1.6 if xx + yy < w * 0.6 else 0) + (0.8 if (xx - yy) % 13 == 0 else 0), x + xx, y + yy))
    for i, cx in enumerate((x + 7, x + 16, x + w - 17, x + w - 8)):
        if i in (0, 3):                                      # wig heads
            col = ('wood', 0, 0, 'red')[i]
            for dx, dy, t in ((-1, -8, 3), (0, -8, 3), (1, -8, 2), (-2, -7, 3), (-1, -7, 3), (0, -7, 2), (1, -7, 2), (2, -7, 1), (-2, -6, 2), (2, -6, 1), (-2, -5, 2), (2, -5, 1)):
                im.p(cx + dx, y + h + dy, KC(col, t))
            for dx, dy, t in ((-1, -6, 3), (0, -6, 3), (1, -6, 2), (-1, -5, 3), (0, -5, 2), (1, -5, 2), (0, -4, 1)):
                im.p(cx + dx, y + h + dy, KC('skin', t))
            im.p(cx, y + h - 3, KC('white', 2)); im.p(cx - 1, y + h - 2, KC('white', 2)); im.p(cx, y + h - 2, KC('white', 3)); im.p(cx + 1, y + h - 2, KC('white', 1))
        else:                                                # bottles
            for k, c in enumerate(('teal', 'red', 'blue')):
                for dy in range(2, 6 + k % 2):
                    im.p(cx - 3 + k * 3, y + h - dy, KC(c, 3 if dy > 3 else 2))
                    im.p(cx - 2 + k * 3, y + h - dy, KC(c, 1))
    for xx in range(-1, w + 1):
        im.p(x + xx, y + h, KC('cobble', 3))
        im.p(x + xx, y + h + 1, KC('cobble', 1))


# The scissors on the shop board, drawn pixel by pixel (the 7x7 icon of big.sign read as an X at this size): two pointed
# blades, only slightly open, crossing at the screw, and below it two round finger rings.  # blade  o screw  r ring
SCISSORS = ('.......#.....#.......',
            '.......##...##.......',
            '.......##...##.......',
            '.......##...##.......',
            '........##.##........',
            '........##.##........',
            '........##.##........',
            '........##.##........',
            '.........###.........',
            '.........#o#.........',
            '.........rrr.........',
            '........rr.rr........',
            '.....rrrr...rrrr.....',
            '....rr..rr.rr..rr....',
            '....r....r.r....r....',
            '....rr..rr.rr..rr....',
            '.....rrrr...rrrr.....')


def _scissors_board():
    import big
    w, h = 24, 21
    im = Img(w, h)
    big.box(im, 0, 0, w, h, 'plank', 2.6)
    for xx in range(w):
        im.p(xx, 0, RAMP['wood'][0])
        im.p(xx, h - 1, RAMP['wood'][0])
    col = {'#': RAMP['dark'][0], 'o': RAMP['yellow'][3], 'r': RAMP['red'][1]}
    x0, y0 = (w - len(SCISSORS[0])) // 2 + 1, 2
    for j, row in enumerate(SCISSORS):
        for i, ch in enumerate(row):
            if ch != '.':
                im.p(x0 + i, y0 + j, col[ch])
    return im


def barbershop():
    """The shop as a solid model, built like b3_buildings.building3 (same walls, plinth, roof, awning, board and
    steps), but with the door at the right end of the front and one wide shop window beside it."""
    import math
    import objects as O
    import big, m3
    import b3_buildings as B3
    W, D, H = 5 * 16 - 2, 2 * 16 - 4, B3.HG
    wall, wtex, trim, rooft, roofr, awn = 'white', 'board', 'blue', 'tile', 'slate', 'red'
    M = B3.Model3()
    M.foot = (0, 0, W, D)
    dw = 16
    dx = DOOR_X - dw // 2
    fr = B3._base(W, H, wall, wtex, 1, trim, False)
    big.door(fr, dx, H - 29, dw, 26, 'blue')
    for k in range(3):
        for xx in range(dw):
            if k < 2 or xx % 2:
                fr.p(dx + xx, H - 29 + k, RAMP['dark'][1])
    _shopwin(fr, 6, H - 31, 46, 21)
    B3._shade(fr, 4, H - 31, 50, 3, wall, 0.4)
    for k, c in enumerate((RAMP['dark'][1], RAMP['yellow'][3], RAMP['yellow'][2], RAMP['dark'][1])):     # the lantern by the door
        fr.p(dx - 4, H - 27 + k, c); fr.p(dx - 3, H - 27 + k, c if k in (0, 3) else RAMP['yellow'][3])
    bk = B3._base(W, H, wall, wtex, 1, trim, False)
    big.door(bk, 14, H - 25, 12, 22, 'plank', arch=False)
    big.win(bk, 44, H - 30, 12, 16, False, None)
    B3._pipe(bk, 7, 9, H - 4)

    def side():
        im = B3._base(D, H, wall, wtex, 1, trim, False)
        big.win(im, D // 2 - 5, H - 30, 10, 16, False, None)
        return im
    T_ = m3.img_tex
    fb = (wall, 2.0)
    M.box(0, 0, 0, W, D, H, tex=B3.wall_fn(wall, wtex), front=T_(fr, 0, 0, fb), back=T_(bk, 0, 0, fb), left=T_(side(), 0, 0, fb), right=T_(side(), 0, 0, fb), top=m3.flat(roofr, 1.4))
    ov, hr = 3, 16
    run = (D + 2 * ov) / 2.0
    M.box(-ov, -ov, H - 2, W + 2 * ov, D + 2 * ov, 2, tex=m3.flat(roofr, 0.4), top=m3.flat(roofr, 1.0))
    B3.roof_solid(M, -2, -ov, H, W + 4, D + 2 * ov, hr, rooft, roofr, end=B3.gable_end_fn(wall, wtex, run, hr))
    cxx, cyy = 12, D // 2 - 8                                 # chimney
    M.box(cxx, cyy, H, 10, 9, hr + 9, tex=B3.wall_fn('brick', 'brick', 2.3))
    M.box(cxx - 1, cyy - 1, H + hr + 9, 12, 11, 3, tex=m3.flat('cobble', 2.4), top=m3.flat('cobble', 2.9))
    M.box(cxx + 2, cyy + 2, H + hr + 12, 6, 5, 1, tex=m3.flat('dark', 1.0))
    M.chim = (cxx + 5, cyy + 4.5, H + hr + 13)
    sg = _scissors_board()                                    # the shop board on the eave, over the window
    cx = 29
    M.box(cx - 13, D - 1, H, 26, 2, 23, tex=B3.planks('wood', 1.4), front=T_(sg, -1, -1, ('wood', 0.6)), top=m3.flat('wood', 2.2))
    for sx in (cx - 15, cx + 13):
        M.box(sx, D - 1.5, H, 2, 3, 25, tex=m3.flat('wood', 1.0), top=m3.flat('wood', 2.6))
    az, ah, ad = H - 4.5, 4.5, 5                              # the awning over the window
    M.shed(3, D, az, 52, ad, ah, tex=B3.stripes(awn), side=m3.flat(awn, 1.6))
    M.box(3, D + ad - 1.5, az - 2, 52, 1.5, 2.4, tex=lambda u, v: ((awn if (int(u) // 6) % 2 == 0 else 'white'), 1.9), top=B3.stripes(awn))
    st = B3.stone_fn('cobble', 2.6)
    M.box(dx - 4, D, 0, dw + 8, 3, 3, tex=st, top=m3.flat('cobble', 3.0))
    M.box(dx - 6, D, 0, dw + 11, 6, 1.5, tex=st, top=m3.flat('cobble', 2.8))
    return M


def _houses():
    """-> [(name, image, anchor x, chimney mouth)]"""
    import m3
    M = barbershop()
    im, foot = M.render(0)
    assert tuple(foot) == (5, 2), foot
    return [(HOUSE, im, im.w // 2, m3.anchor(M, 0, *M.chim))]


def stand(M, SM):
    """Puts the shop on the built map: the house on the lawn north of the open-air duel table, so that the cell west of
    the table (53, 38) lies right under the shop window; the pole at the corner by the door. Only ground that was open
    lawn is taken (ten cells for the house, one for the pole); nothing that stood on the map is moved."""
    cells = [(x, y) for y in (TY - 1, TY) for x in range(TX - 2, TX + 3)] + [POLE]
    for x, y in cells:
        assert not M['block'][y][x], ('barbershop: cell taken', x, y)
        M['block'][y][x] = True
    for c in (DOOR, (53, 38)):
        assert not M['block'][c[1]][c[0]], ('barbershop: cell in front blocked', c)
    M['objs'].append((HOUSE, TX * 16 + 8, TY * 16 + 16))
    M['objs'].append(('p5_barberpole', POLE[0] * 16 + 8, POLE[1] * 16 + 16))
    M['ndoors'] = len(M['doors'])
    M['doors'] = list(M['doors']) + [(HOUSE, PLACE, DOOR[0], DOOR[1], 0, -1, (TX - 2) * 16 + 1 + DOOR_X, DOOR[1] * 16)]
    M['places'].append({'id': PLACE, 'name': PL[PLACE][0], 'x': DOOR[0], 'y': DOOR[1]})
    M['xspots'] = [{'id': DOOR_SPOT[0], 'x': DOOR[0], 'y': DOOR[1], 'text': DOOR_SPOT[1]}]


# ───────────────────────── the barber pole ─────────────────────────
POLE_BAND = (3, 10, 6, 12)                                   # x, y, w, h of the striped glass in the sprite (see map-anim.js, POLE)


def barberpole():
    im = Img(12, 34)
    ball(im, 6, 4.5, 3.6, 3.6, RAMP['yellow'], 1.2, 3.0, spec=True)          # the lamp globe (lit at night)
    for y, wd in ((8, 8), (9, 8), (22, 8), (23, 8)):
        for xx in range(wd):
            im.p(2 + xx, y, T(STEEL, 3.0 if xx < 2 else 2.0 if xx < 6 else 1.0, 2 + xx, y))
    x0, y0, w, h = POLE_BAND
    for yy in range(h):
        for xx in range(w):
            col = ('red', 'white', 'blue')[((yy + xx) // 2) % 3]
            im.p(x0 + xx, y0 + yy, RAMP[col][3 if xx == 0 else 2 if xx < 4 else 1])
    for y in range(24, 30):
        for xx in range(4):
            im.p(4 + xx, y, T(IRON, 3.0 if xx == 0 else 2.0 if xx < 3 else 1.0, 4 + xx, y))
    cube(im, 2, 30, 8, 1, 3, 'cobble', 3.0, 2.0, 1.0)
    W3.finish(im)
    return im


# ───────────────────────── furniture ─────────────────────────
# Scale (game designer, 7.12.2026: "chairs and the other pieces are a little small next to the player character"): the
# figure on the map is 17 px wide and 31 px tall on 16 px cells. The pieces of this room are therefore solid models in
# the make of the old 3D furniture (f3_a.py: m3.Model, one unit = one pixel, seen from the front and above) and sized
# to that figure: a seat as wide as its shoulders (18), a chair back up to the head of somebody sitting (z 23..27),
# counters to its hip (z 13..15), mirrors, hood dryers and the shelf above its head (z 32..35).
def _F():
    import f3_a
    return f3_a


def _leather(col, w, h, rows=(5,), step=6, t=2.2):
    """A buttoned leather face: a lit top seam, a dark seam at the bottom, buttons in rows."""
    def tex(u, v):
        if v < 1:
            return (col, t + 0.8)
        if u < 1 or u >= w - 1:
            return (col, t + 0.3 if u < 1 else t - 0.6)
        if v >= h - 1:
            return (col, t - 0.9)
        for r in rows:
            if int(v) == r and int(u) % step == step // 2:
                return (col, t - 1.2)
            if int(v) == r - 1 and int(u) % step == step // 2:
                return (col, t + 0.7)
        return (col, t)
    return tex


CHROME = lambda t=2.6: (lambda u, v: ('slate', t))


def chair(col='red', cape=False):
    """A barber chair turned to face the room: buttoned leather back with a headrest, padded seat, chrome arms with
    leather pads, a heavy round foot with its pump column and a footrest of chrome bars in front."""
    F = _F()
    M = F.new(14, 12)
    M.cyl(7, 6, 0, 7.5, 1.5, tex=CHROME(2.2), top=lambda u, v: ('slate', 3.1 if u + v < 9 else 2.5))
    M.cyl(7, 6, 1.5, 3, 5, tex=lambda u, v: ('slate', 3.0 if int(u) % 5 < 2 else 2.2))
    M.box(5.5, 9, 3, 3, 6, 1.5, tex=CHROME(2.0))                               # the footrest on its arm
    M.box(0, 14, 3.5, 14, 3, 1.5, tex=CHROME(2.4), top=lambda u, v: ('slate', 3.2 if int(u) % 3 else 1.8))

    def seat(u, v):
        e = min(u, v, 17 - u, 12 - v)
        return (col, 0.6 if e < 1 else 2.6 if (u < 8 and v < 6) else 2.1)
    M.box(-2, -1, 6.5, 18, 13, 4.5, tex=F.C(col, 0.6), top=seat, front=lambda u, v: (col, 2.0 if v < 1 else 1.4 if v >= 3.5 else 1.9))
    M.box(-1, -4, 11, 16, 4, 12, tex=F.C(col, 0.6), front=_leather(col, 16, 12, rows=(4, 8), step=5, t=1.7), top=F.C(col, 1.2))
    M.box(3, -4, 23, 8, 3.5, 4, tex=F.C(col, 0.7), front=_leather(col, 8, 4, rows=(), t=1.7), top=F.C(col, 1.3))
    M.box(6, -3.5, 22, 2, 2, 2, tex=CHROME(2.4))
    for x in (-5, 16):                                                        # arms: chrome brackets, leather pads
        M.box(x + 0.5, 2, 7, 2, 2, 5, tex=CHROME(2.6))
        M.box(x + 0.5, 8, 7, 2, 2, 5, tex=CHROME(2.6))
        M.box(x, 0, 12, 3, 11.5, 2, tex=CHROME(2.4), top=lambda u, v: (col, 1.9 if v > 1 else 1.6))
    if cape:                                                                  # the cape, folded over the arm
        M.box(15.5, 3, 14, 4, 6, 1, tex=F.C('white', 2.0), top=lambda u, v: ('white', 2.4 if int(v) % 3 else 1.6))
    return M


def station():
    """A barber's place, three cells wide: a console of dark wood with a marble top and the tools of the trade, and
    over it the mirror in its wooden frame with a row of bulbs. The mirror shows the far wall and the shop window."""
    F = _F()
    M = F.new(46, 12)

    def front(u, v):
        if v >= 10:
            return ('wood', 0.8)
        k = int(u) // 15
        du, dv = u - k * 15, v
        if du < 1 or du >= 14:
            return ('wood', 1.2)
        if abs(dv - 5) < 0.6 and 2 <= du < 13:
            return ('wood', 1.0)                                              # the joint between two drawers
        if 6 <= du < 9 and int(dv) in (2, 7):
            return ('gold', 2.6)
        return ('wood', 2.0 if dv < 5 else 1.8)
    M.box(0, 3, 0, 45, 9, 11, tex=F.C('wood', 1.7), front=front)

    def marble(u, v):
        if (int(u * 3 + v * 5) % 23) == 0 or (int(u + v * 2) % 17 == 3 and int(u) % 4 == 0):
            return ('slate', 2.6)
        return ('white', 2.3)
    M.box(-1, 2, 11, 47, 11, 2, tex=F.C('white', 1.7), top=marble)
    # on the marble: a basin, the jar of combs in blue disinfectant, shaving mug and brush, bottles, a folded towel
    M.box(17, 4, 13, 12, 7, 0.6, tex=F.C('white', 2.4), top=lambda u, v: ('slate', 1.6) if 1.5 <= u < 10.5 and 1.5 <= v < 5.5 else ('white', 2.7))
    M.box(22, 3, 13.6, 2, 2, 3, tex=CHROME(2.8))
    M.box(22, 3, 16, 2, 4, 1, tex=CHROME(3.0))
    M.cyl(5, 7, 13, 2.2, 6, tex=lambda u, v: ('blue', 2.6 if v > 1.5 else 3.2), top=F.C('slate', 2.8))
    M.box(4.4, 6.4, 19, 1.2, 1.2, 2, tex=F.C('dark', 1.6))
    M.cyl(11, 8, 13, 2, 3, tex=F.C('white', 2.4), top=F.C('cream', 2.8))
    M.box(10.5, 7.5, 16, 1, 1, 3, tex=F.C('wood', 2.2), top=F.C('cream', 2.6))
    for i, (x, c, h) in enumerate(((33, 'orange', 6), (36.5, 'leaf', 5), (40, 'red', 7))):
        M.box(x, 5, 13, 2.5, 2.5, h, tex=F.C(c, 2.0), top=F.C('dark', 1.6))
    M.box(32, 8.5, 13, 9, 3, 1.6, tex=F.C('white', 2.0), top=lambda u, v: ('white', 2.7 if int(u) % 3 else 1.9))
    # the mirror on the wall
    G = lambda i: MIRROR[i]

    def glass(u, v):
        e = min(u, v, 32 - u, 20 - v)
        if e < 2:
            return ('wood', 2.6 if (u < 2 or v < 2) else 1.6)
        if e < 3:
            return ('gold', 2.0)
        s_ = u + v
        if 9 <= s_ < 11 or 13 <= s_ < 14 or 30 <= s_ < 31:
            return G(3)
        if 18 <= u < 28 and 5 <= v < 12:                                      # the shop window, far across the room
            return ('red', 2.0) if v < 7 and int(u) % 4 < 2 else G(3) if v < 7 else G(2)
        if v >= 14:
            return ('wood', 1.2) if int(v) == 14 else G(0)
        return G(1) if int(u) % 6 == 0 else G(2) if v < 9 else G(1)
    M.box(7, 0, 14, 32, 2, 20, tex=F.C('wood', 1.6), front=glass)
    for x in range(10, 37, 5):                                                # the bulbs over it
        M.box(x, 0.2, 34, 2, 2, 2, tex=F.C('yellow', 2.6), top=F.C('yellow', 3.0))
    M.box(8, 0, 34, 30, 1.5, 0.8, tex=F.C('wood', 1.4))
    return M


def dryer(col='red'):
    """A hood dryer, as tall as a man: the hood on its chrome stand over a padded chair."""
    F = _F()
    M = F.new(14, 12)
    for x in (0, 12):
        for y in (2, 10):
            M.box(x, y, 0, 2, 2, 5, tex=CHROME(2.4))
    M.box(-1, 1, 5, 16, 11, 4, tex=F.C(col, 0.6), top=lambda u, v: (col, 0.7 if min(u, v, 15 - u) < 1 else 2.2), front=lambda u, v: (col, 2.0 if v < 1 else 1.8))
    M.box(-1, -1, 9, 16, 3.5, 11, tex=F.C(col, 0.6), front=_leather(col, 16, 11, rows=(4,), step=5, t=1.7), top=F.C(col, 1.2))
    for x in (-3, 14.5):
        M.box(x, 1, 10, 2.5, 10, 2, tex=CHROME(2.6), top=F.C(col, 1.1))
        M.box(x + 0.5, 8, 5, 1.5, 2, 5, tex=CHROME(2.4))
    M.box(6, -4, 0, 2, 2, 31, tex=CHROME(2.6))                                 # the stand behind the chair
    M.box(1, -5, 0, 12, 4, 1.5, tex=CHROME(2.0))
    M.box(6, -4, 29, 2, 6, 2, tex=CHROME(2.8))
    M.cyl(7, 3.5, 22, 7.5, 3.5, tex=lambda u, v: ('white', 2.3) if v < 2.5 else ('slate', 1.4), top=F.C('white', 2.4))
    M.dome(7, 3.5, 25.5, 7.5, 7.5, tex=lambda u, v: ('white', 2.5 if int(u) % 6 else 1.9))
    M.box(5.5, 9.5, 24, 3, 1.5, 2, tex=F.C('red', 2.2))                        # the dial
    return M


def wash(col='red'):
    """A backwash unit, three cells wide: the basin on its pedestal at the right end, and a reclining chair as long
    as a body: leg rest, seat, and the back leaning down into the rim of the basin."""
    F = _F()
    M = F.new(46, 12)

    def bowl(u, v):
        dx, dy = (u - 7.5) / 5.5, (v - 6.5) / 4.6
        d = dx * dx + dy * dy
        if d < 0.5:
            return ('slate', 1.2 if dy < 0 else 1.8)
        if d < 1.0:
            return ('slate', 2.8)
        return ('white', 2.6)
    M.box(34, 2, 0, 10, 9, 10, tex=F.C('white', 1.8))
    M.box(31, 0, 10, 15, 13, 5, tex=F.C('white', 2.2), top=bowl)
    M.box(43, 5, 15, 2, 2, 6, tex=CHROME(2.6))
    M.box(38, 5.5, 20, 6, 1.5, 1.2, tex=CHROME(3.0))
    M.box(35, 11, 15, 2.5, 2, 4, tex=F.C('leaf', 2.0), top=F.C('dark', 1.6))
    M.box(38.5, 11, 15, 2.5, 2, 3, tex=F.C('orange', 2.0), top=F.C('dark', 1.6))
    M.cyl(13, 6, 0, 6.5, 1.5, tex=CHROME(2.2), top=CHROME(2.9))
    M.cyl(13, 6, 1.5, 3, 4.5, tex=CHROME(2.6))
    pad_ = lambda u, v: (col, 0.7 if min(v, 11 - v) < 1 or u < 1 else 1.6)
    side = lambda u, v: (col, 2.0 if v < 1 else 1.1)
    M.box(-3, 1.5, 3, 1.5, 9, 6, tex=CHROME(2.6))                              # foot plate
    M.box(-1.5, 1, 5, 8, 10, 2.5, tex=F.C(col, 1.2), top=pad_, front=side)      # leg rest
    M.box(6.5, 0.5, 6, 13, 11, 4, tex=F.C(col, 1.2), top=pad_, front=side)      # seat
    for i in range(6):                                                        # the back, leaning into the basin
        M.box(19.5 + i * 2, 0.5, 6.5 + i * 1.5, 2.2, 11, 3.5, tex=F.C(col, 1.2), top=lambda u, v: (col, 0.7 if min(v, 11 - v) < 1 else 1.7), front=side)
    M.box(30, 3, 15, 2.5, 7, 1.5, tex=F.C('dark', 2.2))                        # the neck rest on the rim
    for y in (-0.5, 10.5):
        M.box(8, y, 10, 10, 1.5, 2.5, tex=CHROME(2.6), top=lambda u, v: (col, 1.6))
    return M


def counter():
    """The reception desk, hip-high and three cells wide: panelled dark wood, a brass rail, the till, a bell, the
    appointment book and a jar of combs."""
    F = _F()
    M = F.new(46, 12)

    def cust(u, v):
        if v >= 11:
            return ('dark', 2.0)
        if v < 1.5:
            return ('gold', 2.4)
        k = int(u) // 15
        du = u - k * 15
        e = min(du, 15 - du, v - 1.5, 11 - v)
        if e < 1:
            return ('wood', 1.3)
        if e < 2.5:
            return ('wood', 2.5)
        if e < 3.5:
            return ('wood', 1.0)
        return ('wood', 2.0)
    M.box(0, 1, 0, 45, 10, 13, tex=F.C('wood', 1.8), front=cust, back=F.C('wood', 0.8))
    M.box(-1, 0, 13, 47, 12, 2, tex=F.C('plank', 1.9), top=F.vl('plank', 2.2, 9, 0.4))
    # the till: a cast-iron register with keys and a little window for the sum
    M.box(29, 2, 15, 12, 8, 5, tex=F.C('dark', 2.6), top=lambda u, v: ('white', 2.2) if int(u) % 2 and int(v) % 2 and 1 < u < 11 else ('dark', 2.4),
          front=lambda u, v: ('gold', 2.4) if 1 <= v < 2 or (5 <= u < 7 and v >= 3) else ('dark', 2.2))
    M.box(30, 2, 20, 10, 3, 4, tex=F.C('dark', 2.6), front=lambda u, v: ('cream', 2.8) if 2 <= u < 8 and 1 <= v < 3 else ('dark', 2.4), top=F.C('gold', 2.0))
    M.dome(8, 7, 15, 2.6, 2.6, tex=F.C('gold', 2.4))
    M.box(7.5, 6.5, 17.4, 1, 1, 1, tex=F.C('gold', 3.0))

    def book(u, v):
        if u < 1 or v >= 6:
            return ('red', 1.6)
        if 5 <= u < 6:
            return ('slate', 2.6)
        return ('slate', 2.2) if int(v) % 2 == 1 and 1.5 < u < 10.5 else ('white', 2.6)
    M.box(14, 3, 15, 12, 7, 1, tex=F.C('white', 1.8), top=book)
    M.cyl(4, 3.5, 15, 1.8, 5, tex=F.C('blue', 2.8), top=F.C('slate', 2.6))
    return M


def bench(col='pine'):
    """The waiting bench for three: a buttoned leather back, three seat cushions, wooden arms; a magazine left on it."""
    F = _F()
    M = F.new(46, 12)
    M.box(0, -1, 0, 46, 4, 20, tex=F.C(col, 1.9), front=_leather(col, 46, 12, rows=(4, 8), step=6), back=F.C('wood', 1.2), top=F.C('wood', 2.2))
    for x in (0, 42):
        M.box(x, 3, 0, 4, 10, 13, tex=F.framed(10, 13, 'wood', 2.0), top=F.C('wood', 2.4))

    def seat(u, v):
        if int(u) in (12, 13, 25, 26) or v < 1:
            return (col, 1.2)
        return (col, 2.5 if int(u) % 13 < 5 and v < 5 else 2.1)
    M.box(4, 3, 0, 38, 10, 8, tex=F.C(col, 1.7), top=seat, front=lambda u, v: ('wood', 1.4) if v >= 6 else (col, 2.5 if v < 1 else 1.2 if int(u) in (12, 13, 25, 26) else 1.9))
    M.box(19, 5, 8, 8, 6, 0.6, tex=F.C('white', 1.8), top=lambda u, v: ('red', 2.2) if v < 2 else ('skin', 2.4) if 3 <= u < 5 and v < 5 else ('white', 2.6))
    return M


def shelf():
    """The shelf of the trade, up to the ceiling: bottles of tonic and pomade, tins, shaving mugs, a stack of towels."""
    F = _F()
    M = F.new(30, 10)
    cols = ['orange', 'leaf', 'blue', 'red', 'thatch', 'cream', 'purple', 'yellow']

    def front(u, v):
        u_, v_ = int(u), int(v)
        if u < 2 or u >= 28 or v < 2:
            return ('wood', 2.5 if u < 2 or v < 1 else 1.5)
        if v >= 29:
            return ('wood', 1.7 if (u_ // 13) % 2 == 0 else 1.9) if not (v_ == 30 and u_ % 13 == 6) else ('gold', 2.6)
        row, dv = (v_ - 2) // 9, (v_ - 2) % 9
        if dv == 8:
            return ('wood', 2.7)
        if row == 0:                                                          # bottles
            k, du = (u_ - 3) // 4, (u_ - 3) % 4
            h = 5 + (k * 2) % 3
            if du < 3 and dv >= 8 - h:
                return ('dark', 1.6) if dv == 8 - h else (cols[k % 8], 2.6 if du == 0 else 1.9)
        elif row == 1:                                                        # tins and mugs
            k, du = (u_ - 3) // 5, (u_ - 3) % 5
            if du < 4 and dv >= 4:
                if k % 2:
                    return ('white', 2.7 if du == 0 else 2.1)
                return (cols[(k * 3 + 1) % 8], 1.6) if dv == 5 else ('cream', 2.4 if du < 2 else 1.9)
        else:                                                                 # towels
            if 3 <= u_ < 14 and dv >= 2:
                return ('white', 1.7 if dv % 2 == 0 else 2.6 - (0.5 if u_ > 11 else 0))
            if 16 <= u_ < 27 and dv >= 4:
                return ('red', 1.4 if dv % 2 == 0 else 2.2)
        return ('wood', 0.7)
    M.box(0, 0, 0, 30, 9, 34, tex=F.C('wood', 1.8), front=front, top=F.C('wood', 2.2))
    M.box(-1, -0.5, 34, 32, 10.5, 1.5, tex=F.C('wood', 2.2), top=F.C('wood', 2.4))
    return M


def mags():
    """A low table with the magazines of the waiting customers."""
    F = _F()
    M = F.new(14, 12)
    for x in (1, 11):
        for y in (2, 9):
            M.box(x, y, 0, 2, 2, 6, tex=F.C('wood', 1.8))
    M.box(0, 1, 6, 14, 11, 2, tex=F.C('wood', 2.0), top=F.hl('wood', 2.3, 4))
    for i, (x, y, c) in enumerate(((2, 2, 'blue'), (3, 3, 'thatch'), (2.5, 2.5, 'red'))):
        M.box(x, y, 8 + i, 8, 7, 1, tex=F.C('white', 1.9), top=(lambda c: lambda u, v: (c, 2.3) if v < 2.5 else ('skin', 2.4) if 3 <= u < 5 and v < 5.5 else ('white', 2.6))(c))
    return M


def trolley():
    """The barber's trolley: three trays between chrome posts; clippers, a mug and brush, a spray bottle, towels."""
    F = _F()
    M = F.new(12, 10)
    for x in (0, 10.5):
        for y in (0, 8.5):
            M.box(x, y, 0, 1.5, 1.5, 19, tex=CHROME(2.7))
    for z, top in ((4, lambda u, v: ('white', 2.6 if int(u) % 4 else 1.8) if 2 <= u < 10 and 2 <= v < 8 else ('slate', 2.6)), (11, CHROME(2.5)), (18, CHROME(2.7))):
        M.box(0, 0, z, 12, 10, 1.2, tex=CHROME(2.2), top=top)
    M.box(2, 2, 12.2, 6, 3, 1.5, tex=F.C('dark', 2.2), top=F.C('dark', 2.6))     # clippers
    M.box(8, 3, 12.2, 2, 2, 4, tex=F.C('blue', 2.2), top=F.C('white', 2.4))
    M.cyl(3.5, 6, 19.2, 2, 3, tex=F.C('white', 2.3), top=F.C('cream', 2.8))
    M.box(3, 5.5, 22.2, 1, 1, 2.5, tex=F.C('wood', 2.2), top=F.C('cream', 2.6))
    M.box(7, 2, 19.2, 3.5, 6, 1, tex=F.C('slate', 2.4), top=lambda u, v: ('dark', 2.0) if int(v) % 2 else ('slate', 2.8))   # combs
    return M


def stool():
    """The barber's stool: a round leather seat on a chrome column."""
    F = _F()
    M = F.new(12, 12)
    M.cyl(6, 6, 0, 5, 1.2, tex=CHROME(2.2), top=CHROME(2.9))
    M.cyl(6, 6, 1.2, 1.6, 8, tex=CHROME(2.7))
    M.cyl(6, 6, 9.2, 5.5, 2.8, tex=F.C('red', 1.8), top=lambda u, v: ('red', 2.6 - (u + v) * 0.08))
    return M


def bin_():
    """A wire paper basket."""
    F = _F()
    M = F.new(10, 10)
    M.cyl(5, 5, 0, 4.5, 10, tex=lambda u, v: ('slate', 2.6) if v < 1 or v >= 9 else ('slate', 2.0) if (int(u) + int(v)) % 3 == 0 else ('dark', 2.4),
          top=lambda u, v: ('white', 2.4) if (int(u * 1.7) + int(v * 2.3)) % 5 < 2 else ('dark', 1.8))
    return M


def umbrellas():
    """A brass umbrella stand with two umbrellas and a walking stick."""
    F = _F()
    M = F.new(10, 10)
    M.cyl(5, 5, 0, 4.5, 11, tex=lambda u, v: ('gold', 2.9 if int(u) % 7 < 2 else 2.0 if v > 1 else 2.6), top=F.C('dark', 1.4))
    for x, y, h, c, hc in ((3, 3.5, 21, 'dark', 'wood'), (5.5, 5, 18, 'red', 'thatch'), (6.5, 2.5, 23, 'wood', 'wood')):
        M.box(x, y, 9, 1.6, 1.6, h - 9, tex=F.C(c, 2.2))
        M.box(x, y, h, 3.2, 1.6, 1.6, tex=F.C(hc, 2.4))
    return M


def towels():
    """A wicker hamper with rolled towels."""
    F = _F()
    M = F.new(14, 11)
    wick = lambda u, v: ('thatch', 2.6 if (int(u) // 2 + int(v) // 2) % 2 else 1.7)
    M.box(0, 1, 0, 14, 10, 9, tex=wick, top=F.C('thatch', 1.4))
    for i in range(4):
        M.box(1 + i * 3, 2, 9, 3, 8, 2.5 - (i % 2) * 0.6, tex=F.C('white', 2.0), top=lambda u, v: ('white', 2.8 if u < 2 else 2.0), front=lambda u, v: ('white', 2.4) if 0.7 < u < 2.2 and v < 1.6 else ('slate', 2.6))
    return M


# ── flat things on the wall and on the floor ──
def wall_shelf():
    """A wall shelf: three cups the shop has won, bottles of tonic and the radio."""
    im = Img(32, 20)
    W_, B_ = R('wood'), BRASS
    for i, cx in enumerate((4, 11)):                          # cups
        for y, half in ((4, 2), (5, 2), (6, 2), (7, 1), (8, 1), (9, 0), (10, 0), (11, 1), (12, 2)):
            for x in range(cx - half, cx + half + 1):
                im.p(x, y + (1 if i else 0), B_[3] if x < cx else B_[2] if x == cx else B_[1])
        im.p(cx - 3, 5 + i, B_[2]); im.p(cx + 3, 5 + i, B_[1])
    for i, (x, c, h) in enumerate(((16, 'orange', 7), (19, 'leaf', 6))):
        for y in range(14 - h, 14):
            im.p(x, y, C(c, 3)); im.p(x + 1, y, C(c, 1))
        im.p(x, 13 - h, R('dark')[2]); im.p(x + 1, 13 - h, R('dark')[1])
    for y in range(6, 14):                                    # the radio
        for x in range(22, 31):
            edge = x in (22, 30) or y in (6, 13)
            im.p(x, y, W_[1] if edge else R('thatch')[2] if x < 27 and (x + y) % 2 else R('thatch')[1] if x < 27 else R('cream')[3] if y < 10 else W_[2])
    im.p(28, 11, B_[3]); im.p(29, 11, B_[2]); im.p(24, 5, R('slate')[2]); im.p(23, 4, R('slate')[2]); im.p(22, 3, R('slate')[3])
    for x in range(32):                                       # the board and its brackets
        im.p(x, 14, W_[3]); im.p(x, 15, W_[1])
    for x in (3, 28):
        for k in range(4):
            im.p(x, 16 + k, W_[2]); im.p(x + 1, 16 + k, W_[0])
    return im


def prices():
    """The price board: a blackboard in a wooden frame, a red head line and the list in chalk."""
    im = Img(22, 26)
    for y in range(26):
        for x in range(22):
            edge = x in (0, 1, 20, 21) or y in (0, 1, 24, 25)
            im.p(x, y, R('wood')[3 if (x < 1 or y < 1) else 1 if (x > 20 or y > 24) else 2] if edge else R('dark')[1 if (x + y) % 7 else 2])
    for x in range(5, 17):
        im.p(x, 4, R('red')[3]); im.p(x, 5, R('red')[2])
    for i, y in enumerate(range(8, 23, 3)):
        for x in range(4, 12 - (i % 3)):
            if (x + i) % 5:
                im.p(x, y, R('white')[2])
        im.p(16, y, R('white')[3]); im.p(17, y, R('white')[2])
        if i % 2 == 0:
            im.p(15, y, R('white')[2])
    return im


def holder():
    """On the wall by the basins: a socket and a hair dryer in its ring."""
    im = Img(12, 18)
    for y in range(0, 6):                                     # the socket
        for x in range(3, 9):
            im.p(x, y, R('white')[3 if (x == 3 or y == 0) else 1 if (x == 8 or y == 5) else 2])
    im.p(5, 2, R('dark')[1]); im.p(6, 2, R('dark')[1]); im.p(5, 3, R('dark')[2])
    for i in range(6):                                        # the cable
        im.p(5 + (i % 2), 6 + i, R('dark')[2])
    for x in range(2, 10):                                    # the ring and the dryer hanging in it
        im.p(x, 11, STEEL[3] if x < 6 else STEEL[1])
    for y in range(9, 14):
        for x in range(3, 9):
            im.p(x, y, R('red')[3 if x == 3 else 1 if x == 8 or y == 13 else 2])
    im.p(9, 10, R('dark')[2]); im.p(9, 11, R('dark')[1]); im.p(9, 12, R('dark')[2])
    for y in range(14, 18):
        im.p(4, y, R('red')[2]); im.p(5, y, R('red')[1])
    return im


def runner():
    """The runner in front of the waiting bench (flat): dark red, a cream border, a small pattern down the middle."""
    im = Img(46, 14)
    for y in range(14):
        for x in range(46):
            e = min(x, y, 45 - x, 13 - y)
            if e == 0:
                c = R('wood')[1]
            elif e in (1, 2):
                c = R('cream')[2 if e == 1 else 3]
            elif e == 3:
                c = R('red')[0]
            else:
                c = R('thatch')[2] if (x % 6 == 2 and y in (6, 7)) or (x % 6 in (1, 3) and y in (5, 8)) else R('red')[1 if (x + y) % 2 else 2]
            im.p(x, y, c)
    for x in (0, 45):                                         # fringe
        for y in range(1, 13, 2):
            im.p(x, y, R('cream')[1])
    return im


def broom():
    """A broom against the wall, a dustpan, and what was swept up today."""
    im = Img(16, 30)
    for i in range(22):                                       # the handle
        x = 12 - int(i * 0.28)
        im.p(x, 1 + i, R('plank')[3]); im.p(x + 1, 1 + i, R('plank')[1])
    for yy in range(6):                                       # the bristles
        for xx in range(3 + yy // 2, 12 - 0):
            x = 1 + xx - yy // 3
            im.p(x, 22 + yy, T('thatch', 2.5 if (xx + yy) % 3 else 1.5, x, 22 + yy))
    hline(im, 4, 12, 22, R('red')[2]); hline(im, 4, 12, 23, R('red')[1])
    for x, y, c in ((2, 28, 'wood'), (3, 28, 'wood'), (4, 29, 'wood'), (5, 28, 'thatch'), (6, 29, 'thatch'), (3, 29, 'dark'), (7, 28, 'wood'), (1, 29, 'thatch')):
        im.p(x, y, R(c)[2])
    for y in range(25, 29):                                   # the dustpan
        for x in range(11, 16):
            im.p(x, y, T(IRON, 3.0 if y == 25 else 2.0 if x < 14 else 1.0, x, y))
    return im


def hair(k):
    """Clippings on the floor (flat)."""
    im = Img(16, 10)
    cs = (('wood', 'thatch', 'wood'), ('dark', 'red', 'thatch'))[k % 2]
    pts = (((2, 3), (3, 2), (4, 2), (5, 3)), ((8, 6), (9, 5), (10, 5), (11, 6), (12, 6)), ((12, 2), (13, 1), (14, 2)), ((4, 7), (5, 8), (6, 8)), ((1, 6), (2, 7))) if k % 2 == 0 else \
        (((3, 5), (4, 4), (5, 4), (6, 5)), ((9, 2), (10, 1), (11, 2), (12, 2)), ((11, 7), (12, 8), (13, 7)), ((1, 2), (2, 1)), ((6, 8), (7, 8), (8, 7)))
    for i, st in enumerate(pts):
        for j, (x, y) in enumerate(st):
            im.p(x, y, R(cs[i % 3])[1 if j % 2 else 2])
    return im


def poster_styles():
    """A poster of six heads, each with another cut."""
    im = Img(28, 22)
    for y in range(22):
        for x in range(28):
            edge = x in (0, 27) or y in (0, 21)
            im.p(x, y, R('slate')[1] if edge else R('white')[3] if y < 19 else R('white')[2])
    cuts = [('wood', 'bob'), ('thatch', 'long'), ('red', 'curl'), ('dark', 'short'), ('plank', 'spike'), ('slate', 'bun')]
    for i, (c, cut) in enumerate(cuts):
        cx, cy = 5 + (i % 3) * 9, 6 + (i // 3) * 9
        q = R(c)
        for dx in (-1, 0, 1):                                 # face
            for dy in (0, 1, 2):
                im.p(cx + dx, cy + dy, R('skin')[3 if dx < 1 else 2])
        im.p(cx, cy + 3, R('skin')[1])
        for dx in (-2, -1, 0, 1, 2):                          # crown
            im.p(cx + dx, cy - 1, q[2 if dx < 1 else 1])
        for dx in (-1, 0, 1):
            im.p(cx + dx, cy - 2, q[3 if dx < 1 else 2])
        if cut == 'bob':
            for dy in (0, 1, 2):
                im.p(cx - 2, cy + dy, q[2]); im.p(cx + 2, cy + dy, q[1])
        elif cut == 'long':
            for dy in (0, 1, 2, 3, 4):
                im.p(cx - 2, cy + dy, q[3]); im.p(cx + 2, cy + dy, q[1])
        elif cut == 'curl':
            for dx, dy in ((-3, -1), (3, -1), (-2, 0), (2, 0), (-3, 1), (3, 1), (-2, -3), (0, -3), (2, -2)):
                im.p(cx + dx, cy + dy, q[2 if dx < 0 else 1])
        elif cut == 'spike':
            for dx in (-2, 0, 2):
                im.p(cx + dx, cy - 3, q[3]); im.p(cx + dx, cy - 4, q[2])
        elif cut == 'bun':
            for dx, dy in ((0, -3), (1, -3), (0, -4), (1, -4)):
                im.p(cx + dx, cy + dy, q[3 if dx == 0 else 1])
            im.p(cx - 2, cy, q[2]); im.p(cx + 2, cy, q[1])
    return im


def poster_colors():
    """The colour chart: sixteen swatches on a cream card."""
    im = Img(20, 22)
    for y in range(22):
        for x in range(20):
            edge = x in (0, 19) or y in (0, 21)
            im.p(x, y, R('wood')[1] if edge else R('red')[2 if x < 14 else 1] if y < 4 else R('cream')[3])
    cols = ['red', 'orange', 'yellow', 'leaf', 'pine', 'blue', 'purple', 'brick', 'wood', 'plank', 'thatch', 'dark', 'brick', 'slate', 'cream', 'white']
    for i, c in enumerate(cols):
        x0, y0 = 2 + (i % 4) * 4, 5 + (i // 4) * 4
        for dy in range(3):
            for dx in range(3):
                im.p(x0 + dx, y0 + dy, C(c, 3 if dx == 0 and dy == 0 else 1 if dx == 2 or dy == 2 else 2))
    return im


def shopfront():
    """The shop window seen from inside: three panes to the street, a scalloped valance, wig heads on the ledge."""
    im = Img(46, 30)
    G = RAMP['glass']
    WF = R('white')
    for y in range(0, 26):
        for x in range(0, 46):
            edge = x in (0, 1, 44, 45) or y in (0, 1, 24, 25)
            bar = x in (15, 30)
            if edge:
                im.p(x, y, WF[3] if (x == 0 or y == 0) else WF[1] if (x == 45 or y == 25) else WF[2])
            elif bar:
                im.p(x, y, WF[2])
            elif y < 7 and not (y == 6 and (x // 2) % 3 == 2):
                im.p(x, y, C('red' if (x // 3) % 2 == 0 else 'white', 3 if y < 4 else 2))
            else:
                s_ = ((x - 2) % 14) + (y - 7)
                im.p(x, y, G[3] if s_ in (4, 5, 9) else T(G, 2.0 if y < 12 else 1.5 if y < 17 else 1.0, x, y))
    for i, cx in enumerate((8, 22, 37)):                      # wig heads, seen from behind
        q = R(('wood', 'thatch', 'dark')[i])
        ell(im, cx, 18.0, 3.2, 3.6, lambda x, y, d, q=q: q[3] if (x - cx) + (y - 18) < -2 else q[2] if x <= cx else q[1])
        im.p(cx - 1, 22, WF[3]); im.p(cx, 22, WF[2]); im.p(cx - 2, 23, WF[3]); im.p(cx - 1, 23, WF[3]); im.p(cx, 23, WF[2]); im.p(cx + 1, 23, WF[1])
    cube(im, 0, 26, 46, 2, 2, 'white', 3.0, 2.0, 1.0)
    return im


def _model(M):
    """A model as a sprite: seen from the front (direction 0), without the shadow on the ground (indoors, as for the
    old 3D furniture) and cut to what is drawn, evenly on both sides, so the footprint stays under its middle."""
    import m3
    im, _ = M.render(0)
    px = im.im.load()
    for y in range(im.h):
        for x in range(im.w):
            if px[x, y] == m3.SHADOW:
                px[x, y] = (0, 0, 0, 0)
    bb = im.im.getchannel('A').getbbox()
    cut = min(bb[0], im.w - bb[2])
    out = Img(im.w - 2 * cut, im.h - bb[1])
    out.im.paste(im.im.crop((cut, bb[1], im.w - cut, im.h)), (0, 0))
    out.px = out.im.load()
    return out


def _pieces():
    """-> [(name, image, footprint, flat)]"""
    out = []
    for name, M, foot in (
            ('i_salon_chair', chair('red', True), (1, 1)), ('i_salon_seat', chair('red'), (1, 1)), ('i_salon_station', station(), (3, 1)),
            ('i_salon_wash', wash('red'), (3, 1)), ('i_salon_dryer', dryer('red'), (1, 1)), ('i_salon_shelf', shelf(), (2, 1)),
            ('i_salon_counter', counter(), (3, 1)), ('i_salon_bench', bench('pine'), (3, 1)), ('i_salon_mags', mags(), (1, 1)),
            ('i_salon_trolley', trolley(), (1, 1)), ('i_salon_stool', stool(), (1, 1)), ('i_salon_bin', bin_(), (1, 1)),
            ('i_salon_umbrellas', umbrellas(), (1, 1)), ('i_salon_towels', towels(), (1, 1))):
        out.append((name, _model(M), foot, False))
    for name, im, foot, flat, outline in (
            ('i_salon_broom', broom(), (1, 1), False, True),
            ('i_salon_hair0', hair(0), (0, 0), True, False), ('i_salon_hair1', hair(1), (0, 0), True, False), ('i_salon_runner', runner(), (0, 0), True, False),
            ('i_hang_salon_styles', poster_styles(), (0, 0), False, False), ('i_hang_salon_colors', poster_colors(), (0, 0), False, False),
            ('i_hang_salon_shelf', wall_shelf(), (0, 0), False, True),
            ('i_hang_salon_prices', prices(), (0, 0), False, False), ('i_hang_salon_holder', holder(), (0, 0), False, True),
            ('i_win_salon', shopfront(), (0, 0), False, True)):
        if outline:
            W3.finish(im)
        out.append((name, im, foot, flat))
    out.append(('p5_barberpole', barberpole(), (1, 1), False))
    return out


# ───────────────────────── the sheet ─────────────────────────
def _sprites():
    import m3
    S = {}
    for name, im, foot, flat in _pieces():
        S[name] = {'im': im, 'foot': foot, 'flat': flat, 'door': False, 'ax': im.w // 2}
    dk = RAMP['dark'][1]
    for name, im, ax, ch in _houses():
        px = im.im.load()
        marks = [(x, y) for y in range(im.h) for x in range(im.w) if px[x, y] == m3.SHADOW]
        if marks:                                             # the model's own shadow: dithered
            for x, y in marks:
                px[x, y] = (dk[0], dk[1], dk[2], 255) if (x + y) % 2 == 0 else (0, 0, 0, 0)
            im.px = px
        else:
            import objects as O
            im = O.cast(im, 6)
        S[name] = {'im': im, 'foot': (5, 2), 'flat': False, 'door': True, 'ax': ax, 'chim': ch}
    return S


def extend(sheet, meta_):
    """Packs this group below everything older (as w4_atlas.extend does for the fourth group)."""
    import m3
    from PIL import Image
    here = os.path.dirname(os.path.abspath(__file__))
    hk = hashlib.md5()
    for f in SOURCES:
        hk.update(f.encode()); hk.update(open(os.path.join(here, f), 'rb').read())
    key = hk.hexdigest()
    cdir = os.environ.get('MAPGEN_CACHE') or os.path.join(tempfile.gettempdir(), 'pa-mapgen-cache')
    cf = os.path.join(cdir, 'atlas5_cache_%d.pkl' % m3.PHASE)
    c = None
    if os.path.exists(cf):
        try:
            c = pickle.load(open(cf, 'rb'))
            if c['key'] != key:
                c = None
        except Exception:
            c = None
    if c is None:
        S = _sprites()
        c = {'key': key, 'chim': {n: v['chim'] for n, v in S.items() if v.get('chim')}, 'sp': [(n, s['im'].w, s['im'].h, s['im'].im.tobytes(), s['foot'], s['flat'], s['door'], s['ax']) for n, s in S.items()]}
        os.makedirs(cdir, exist_ok=True)
        pickle.dump(c, open(cf, 'wb'))
    m3.CHIM.update(c['chim'])
    W = sheet.w
    x = rowh = 0
    y = sheet.h
    pos = {}
    for n, w, h, data, foot, flat, door, ax in sorted(c['sp'], key=lambda s: (-s[2], s[0])):
        if x + w + 1 > W:
            x = 0
            y += rowh + 1
            rowh = 0
        pos[n] = (x, y)
        x += w + 1
        rowh = max(rowh, h)
    out = Img(W, y + rowh + 1)
    out.im.paste(sheet.im, (0, 0))
    meta_ = dict(meta_)
    for n, w, h, data, foot, flat, door, ax in c['sp']:
        out.im.paste(Image.frombytes('RGBA', (w, h), data), pos[n])
        meta_[n] = [pos[n][0], pos[n][1], w, h, foot[0], foot[1], 1 if flat else 0, 1 if door else 0, ax, None, None]
        NAMES.add(n)
    out.px = out.im.load()
    return out, meta_


# ───────────────────────── the room ─────────────────────────
CHAIR = (10, 5)                                              # the cell of the barber chair one sits down in


def room(name, rid, SM, D, seed):
    """The barbershop, 21 cells wide and 6 deep, furnished by hand. Along the back wall: the waiting bench under the
    shop window, then three barber's places (mirror and console; the chair of each stands two cells in front of it,
    turned to the room, so the barber can walk round it - the middle one is the chair to sit down in) and the shelf
    of the trade. Left of the door the reception desk, right of it the hood dryers and the backwash unit. Row 6 is
    the walkway: door, desk and all three chairs are reached from it.

    The result carries `spots`: [{'id': 'salon_chair', ...}] - the cell of that chair. export.py writes it into the
    room's map in world.json; the game hangs its hairstyle menu on that cell (academy/src/salon.js reads it there)."""
    import rooms
    Rm = rooms.Room(23, 10, 'wains_cream', 'f_bw', SM, D, seed, windows=False)
    Rm.strict = False                                        # authored cell by cell and approved as it stands: Room.lanes()/ways() leave it alone
    Rm.box()
    Rm.exit(11)
    bottom = Rm.h - 2

    def P(nm, x, y):                                          # every piece has its place: none may be dropped silently
        assert Rm.put(nm, x, y, loose=True), ('barbershop: no room for', nm, x, y)

    def PL_(nm, x, y):
        assert Rm.putl(nm, x, y, loose=True), ('barbershop: no room for', nm, x, y)

    def wall(nm, cx, yb=41):                                  # on the back wall: middle in pixels, lower edge
        Rm.objs.append((nm, cx, yb))

    def flat(nm, cx, yb):
        Rm.objs.append((nm, cx, yb))
    # the back wall, left to right
    PL_('i_salon_bench', 1, 3)
    Rm.objs.append(('i_win_salon', 2 * 16 + 8, 1 * 16 + 30))  # the shop window over the bench
    flat('i_salon_runner', 2 * 16 + 8, 4 * 16 + 15)
    P('i_salon_mags', 4, 3)
    wall('i_hang_salon_colors', 4 * 16 + 12)
    for k, cx in enumerate((6, 10, 14)):
        P('i_salon_station', cx, 3)
        P('i_salon_chair' if (cx, 5) == CHAIR else 'i_salon_seat', cx, 5)
    P('i_salon_towels', 8, 3)
    wall('i_hang_salon_prices', 8 * 16 + 2, 43)
    wall('i_hang_salon_holder', 9 * 16 + 4, 40)
    P('i_salon_bin', 12, 3)
    wall('i_hang_salon_styles', 12 * 16 + 8)
    P('i_salon_stool', 16, 3)
    P('i_xplant_fern', 18, 3)
    wall('i_hang_salon_shelf', 16 * 16 + 10, 36)
    clock = Rm.pick('i_hang_clock1', 'i_hang_clock0')
    if clock:
        wall(clock, 18 * 16 + 6, 38)
    PL_('i_salon_shelf', 19, 3)
    P('i_salon_broom', 21, 3)
    # beside the chairs
    P('i_salon_trolley', 8, 5)
    P('i_salon_stool', 12, 5)
    P('i_salon_trolley', 16, 5)
    # left of the door: reception, coats, umbrellas, a plant
    PL_('i_salon_counter', 1, 7)
    P('i_xhatstand_blue', 4, 7)
    P('i_salon_umbrellas', 6, bottom)
    P('i_xplant_palm', 7, bottom)
    # right of the door: the dryers with a low table between them, the backwash unit
    P('i_salon_bin', 13, bottom)
    P('i_xplant_ficus' if 'i_xplant_ficus' in SM else 'i_xplant_snake', 14, bottom)
    P('i_salon_dryer', 16, 7)
    P('i_salon_mags', 17, 7)
    P('i_salon_dryer', 18, 7)
    P('i_salon_towels', 20, 7)
    PL_('i_salon_wash', 19, bottom)
    for nm, x, y in (('i_salon_hair0', 9, 6), ('i_salon_hair1', 11, 5), ('i_salon_hair0', 15, 6), ('i_salon_hair1', 5, 5), ('i_salon_hair1', 13, 6), ('i_salon_hair0', 7, 6)):
        flat(nm, x * 16 + 8, y * 16 + 12)
    mat = sorted(n for n in SM if n.startswith('i_rug2_mat'))
    if mat:
        Rm.objs.append((mat[0], Rm.ex * 16, bottom * 16 + 14))
    # every free cell must be reachable from the door - above all the cell in front of the chair and the desk
    free = Rm.F - Rm.B
    seen = Rm._reach(set())
    for c in free - seen:                                     # pockets behind furniture: closed
        Rm.B.add(c)
    for c in ((CHAIR[0], CHAIR[1] + 1), (2, bottom), (Rm.ex, bottom)):
        assert c in seen, ('barbershop: cell not reachable', c)
    out = Rm.done(False)
    out['spots'] = [{'id': SPOT, 'x': CHAIR[0], 'y': CHAIR[1], 'text': 'barber chair in front of the middle mirror'}]
    return out


if __name__ == '__main__':
    import sys
    from PIL import Image
    L = [(n, im) for n, im, f, fl in _pieces()] + [(n, im) for n, im, ax, ch in _houses()]
    Wd = 640
    x = y = rh = 0
    pos = []
    for n, im in L:
        if x + im.w + 6 > Wd:
            x, y, rh = 0, y + rh + 6, 0
        pos.append((im, x, y))
        x += im.w + 6
        rh = max(rh, im.h)
    out = Image.new('RGBA', (Wd, y + rh + 6), (150, 140, 120, 255))
    for im, x, y in pos:
        out.alpha_composite(im.im, (x, y))
    out = out.resize((out.width * 3, out.height * 3), Image.NEAREST)
    out.save(sys.argv[1])
    print(len(L), 'sprites')
