# -*- coding: utf-8 -*-
"""Sal's Barbershop on Main Street (map town_north): its house (a solid model in the make of b3_buildings, seen from
the south), the barber pole by its door, the furniture of its room and the room itself.

    python3 w5_salon.py out.png        contact sheet of everything registered here

A fifth group of sprites (NAMES): packed below and numbered after everything older (extend(), called by
objects.atlas()), cached on its own, so no older sprite moves on the sheet or changes its number.

    b_barber              the house: white boards, a wide shop window under a red-striped awning, a scissors board
    p5_barberpole         the pole by the door (its stripes are turned at run time: academy/src/map-anim.js, POLE)
    i_salon_chair         the barber chair one sits down in - the room's point of interaction (spot `salon_chair`)
    i_salon_seat          the other barber chairs           i_salon_station, i_salon_station2   mirror and console
    i_salon_wash          backwash unit                     i_salon_dryer                       hood dryer
    i_salon_shelf, i_salon_counter, i_salon_bench, i_salon_mags, i_salon_trolley, i_salon_broom, i_salon_hair0/1
    i_hang_salon_styles, i_hang_salon_colors (wall), i_win_salon (the shop window, seen from inside)

town_north is one of the first maps and is built exactly as before; stand() then puts the house on ten cells of the
lawn by the open-air duel table (export.py calls it on the built map). Its door is appended after the map's own four
(`ndoors`), so the room is town_north__4, has a seed of its own and shifts no other room.
The room (room(), kind 'salon' in rooms.build_room) is authored by hand: nothing in it is drawn by lot."""
import os, pickle, hashlib, tempfile
from pal import RAMP, Img
import w3_interior as W3
from w3_interior import R, C, T, cube, face, topf, pad, ball, cyl, ell, hline, vline, legs, bottle, jar, inset, knob, bx, MIRROR, STEEL, BRASS, IRON, YEL

NAMES = set()
SOURCES = ('w5_salon.py', 'b3_buildings.py', 'big.py', 'm3.py')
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
def chair(col):
    """A styling chair seen from behind (it faces the mirror on the back wall): headrest, padded back, chrome arms,
    a pedestal on a round foot plate."""
    im = Img(16, 26)
    q = R(col)
    pad(im, 5, 1, 6, 3, col, 3.0, 2.0, crease=False)
    vline(im, 7, 4, 5, STEEL[1]); vline(im, 8, 4, 5, STEEL[3])
    pad(im, 3, 5, 10, 10, col, 3.0, 1.0, 0.7, crease=False)
    for x in range(4, 12):                                    # piping and two buttons
        im.p(x, 6, q[3])
    im.p(6, 9, q[0]); im.p(9, 9, q[0]); im.p(6, 12, q[0]); im.p(9, 12, q[0])
    for x0, dk in ((1, 0), (13, 1)):                          # arms
        vline(im, x0, 10, 15, STEEL[3 - dk]); vline(im, x0 + 1, 10, 15, STEEL[2 - dk])
        im.p(x0, 9, q[2]); im.p(x0 + 1, 9, q[1])
    face(im, 2, 15, 12, 2, col, 1.5, 0.5, rs=2)
    hline(im, 3, 12, 15, q[0])
    cyl(im, 6, 17, 4, 4, STEEL, 0.8, 3.0, q=1.0)
    ell(im, 8, 22.5, 6, 2.4, lambda x, y, d: T(STEEL, 3.0 if d < 0.35 and x < 9 else 2.0 if x < 10 else 1.0, x, y))
    hline(im, 3, 12, 24, STEEL[0])
    return im


def station(col):
    """A styling place: a mirror with lamps on the wall, a console with brushes and bottles under it. The mirror shows
    the back of the chair in front of it (col) and the room's far wall."""
    im = Img(24, 46)
    WF = R('white')
    for y in range(0, 26):
        for x in range(2, 22):
            edge = x in (2, 3, 20, 21) or y in (0, 1, 24, 25)
            if edge:
                im.p(x, y, WF[3] if (x == 2 or y == 0) else WF[1] if (x == 21 or y == 25) else WF[2])
            else:
                s_ = (x - 4) + (y - 2)
                im.p(x, y, MIRROR[3] if s_ in (5, 6, 11) and y < 15 else T(MIRROR, 2.0 if y < 8 else 1.5 if y < 13 else 1.0, x, y))
    for x in (6, 10, 14, 18):                                 # lamps along the top of the frame
        im.p(x, 0, RAMP['yellow'][3]); im.p(x, 1, RAMP['yellow'][2]); im.p(x - 1, 1, RAMP['yellow'][1])
    q = R(col)                                                # the reflection: the chair's headrest and back
    for y in range(15, 24):
        for x in range(7, 17):
            if y < 17 and not 9 <= x <= 14:
                continue
            if y == 17 and not 11 <= x <= 12:
                continue
            im.p(x, y, q[1] if (x > 13 or y > 21) else q[2] if (x + y) % 2 or y > 19 else q[1])
    for y in range(4, 12):                                    # and a picture frame on the wall behind the viewer
        for x in range(13, 19):
            if x in (13, 18) or y in (4, 11):
                im.p(x, y, MIRROR[0])
    cube(im, 1, 30, 22, 5, 9, 'white', 3.0, 2.0, 1.0)
    inset(im, 7, 37, 10, 5, 'white', 2.0)
    knob(im, 11, 39)
    legs(im, (2, 20), 44, 2, 'slate')
    bottle(im, 3, 32, 6, 'pink'); bottle(im, 7, 32, 5, 'teal')
    for x in range(11, 16):                                   # a brush
        im.p(x, 32, R('wood')[2]); im.p(x, 31, R('dark')[3] if x < 14 else None)
    bx(im, 17, 29, 4, 3, 'red', 2.2)                         # a hair dryer
    im.p(16, 30, R('red')[1]); im.p(19, 32, R('slate')[1]); im.p(19, 33, R('slate')[1])
    return im


def wash(col):
    """A backwash unit: the basin against the wall on the right, a chair leaning back into it."""
    im = Img(32, 28)
    q = R(col)
    # basin
    cube(im, 19, 6, 12, 6, 13, 'white', 3.0, 2.0, 1.0)
    ell(im, 25, 9.0, 4.5, 2.2, lambda x, y, d: R('white')[1] if d > 0.72 else T('slate', 1.0 if y < 9 else 2.0, x, y))
    im.p(24, 9, R('slate')[3])
    vline(im, 26, 2, 6, STEEL[2]); vline(im, 27, 2, 6, STEEL[1])
    hline(im, 23, 26, 2, STEEL[3]); im.p(23, 3, STEEL[2])
    face(im, 28, 10, 3, 6, 'pink', 3.0, 2.0, rs=1)
    hline(im, 20, 29, 22, R('white')[1])
    hline(im, 20, 30, 25, R('slate')[1]); hline(im, 20, 30, 26, R('slate')[0])
    # chair
    ell(im, 9, 25.0, 6.5, 2.2, lambda x, y, d: T(STEEL, 3.0 if d < 0.35 and x < 10 else 2.0 if x < 11 else 1.0, x, y))
    cyl(im, 7, 20, 4, 4, STEEL, 0.8, 3.0, q=1.0)
    pad(im, 2, 14, 13, 4, col, 3.0, 2.0, 0.6, 1, crease=False)
    face(im, 2, 18, 13, 2, col, 1.5, 0.5, rs=2)
    for i in range(8):                                        # the back, leaning into the basin
        y = 15 - i
        x0 = 12 + int(i * 0.9)
        for k in range(4):
            im.p(x0 + k, y, q[3] if k == 0 else q[2] if k < 3 else q[1])
    for k in range(3):                                        # neck rest on the rim
        im.p(18 + k, 7, q[3 - k]); im.p(18 + k, 6, R('white')[3 - k])
    hline(im, 0, 3, 21, STEEL[2]); hline(im, 0, 3, 22, STEEL[0]); vline(im, 3, 19, 21, STEEL[1])
    return im


def dryer(col):
    """A hood dryer on its stand over a padded seat."""
    im = Img(16, 36)
    vline(im, 13, 6, 31, STEEL[2]); vline(im, 14, 6, 31, STEEL[0])
    hline(im, 10, 13, 5, STEEL[3]); hline(im, 10, 14, 6, STEEL[1])
    ball(im, 7, 6.5, 6.4, 5.8, 'white', 1.0, 3.0, spec=True)
    ell(im, 7, 10.6, 5.2, 1.9, lambda x, y, d: T('slate', 0.5 if d < 0.6 else 1.5, x, y))
    for x, y in ((4, 4), (6, 3), (8, 3), (5, 6), (7, 5), (9, 5)):
        im.p(x, y, R('white')[1])
    pad(im, 3, 14, 9, 8, col, 3.0, 1.0, 0.7, crease=False)
    pad(im, 2, 22, 11, 4, col, 3.0, 2.0, 0.6, 1, crease=False)
    face(im, 2, 26, 11, 3, col, 1.5, 0.5, rs=2)
    for x0, dk in ((1, 0), (12, 1)):
        vline(im, x0, 19, 27, STEEL[3 - dk])
    legs(im, (2, 11), 29, 5, STEEL)
    hline(im, 10, 15, 32, STEEL[1]); hline(im, 10, 15, 33, STEEL[0])
    return im


def shelf():
    """An open shelf of bottles, boxes of colour and folded towels."""
    im = Img(30, 44)
    W3.carcass(im, 0, 0, 30, 44, 'white', top=3, plinth=3)
    WF = R('white')
    rows = ((5, 14), (16, 25), (27, 36))
    for (ya, yb) in rows:
        for y in range(ya, yb + 1):
            for x in range(2, 28):
                im.p(x, y, T('slate', 0.0 if y == ya else 1.0 if x < 26 else 0.5, x, y))
        hline(im, 2, 27, yb + 1, WF[3])
    cols = ['pink', 'teal', 'purple', 'red', 'blue', 'orange', 'leaf', 'yellow']
    for i, x in enumerate(range(3, 26, 4)):                   # bottles
        bottle(im, x, 14, 6 + (i * 2) % 3, cols[i % 8])
    for i, x in enumerate(range(3, 27, 3)):                   # boxes of hair colour, a swatch on each
        c = cols[(i * 3 + 1) % 8]
        for yy in range(5):
            im.p(x, 25 - yy, WF[3]); im.p(x + 1, 25 - yy, WF[2])
        im.p(x, 23, C(c, 3)); im.p(x + 1, 23, C(c, 2)); im.p(x, 22, C(c, 2)); im.p(x + 1, 22, C(c, 1))
    jar(im, 3, 36, 4, 6, 'pink'); jar(im, 8, 36, 4, 5, 'teal')
    for k in range(3):                                        # towels
        pad(im, 14, 34 - k * 2 + 0, 6, 2, ('white', 'pink', 'white')[k], 3.0, 2.0, crease=False)
    pad(im, 21, 33, 6, 3, 'teal', 3.0, 2.0, crease=False)
    inset(im, 3, 38, 24, 3, 'white', 2.0)
    knob(im, 14, 39)
    return im


def counter():
    """The reception desk: a till, a bell, the appointment book."""
    im = Img(32, 28)
    cube(im, 0, 8, 32, 6, 14, 'white', 3.0, 2.0, 1.0)
    for x0 in (2, 12, 22):
        inset(im, x0, 16, 8, 8, 'red', 2.0)
    hline(im, 1, 30, 26, R('slate')[1]); hline(im, 1, 30, 27, R('slate')[0])
    # till
    cube(im, 19, 0, 11, 3, 8, IRON, 3.0, 2.0, 1.0)
    for x in range(21, 28, 2):
        for y in (5, 7):
            im.p(x, y, R('white')[2])
    hline(im, 21, 26, 3, R('teal')[3]); hline(im, 21, 26, 4, R('teal')[1])
    hline(im, 20, 28, 9, BRASS[2]); im.p(24, 10, BRASS[3])
    # bell and book
    ball(im, 5, 9.5, 2.2, 1.8, BRASS, 1.0, 3.0, spec=True)
    hline(im, 3, 7, 11, BRASS[0]); im.p(5, 7, BRASS[3])
    for y in range(9, 13):
        for x in range(9, 17):
            im.p(x, y, R('red')[1] if y == 12 or x == 9 else R('white')[3] if x != 13 else R('white')[1])
    hline(im, 10, 12, 10, R('slate')[2]); hline(im, 14, 15, 10, R('slate')[2]); hline(im, 14, 16, 11, R('slate')[2])
    return im


def bench(col):
    """The waiting bench: buttoned back, padded seat, a magazine left lying on it."""
    im = Img(32, 22)
    q = R(col)
    pad(im, 1, 1, 30, 8, col, 3.0, 1.0, 0.7, crease=False)
    for x in range(5, 28, 6):
        im.p(x, 4, q[0]); im.p(x, 3, q[3])
    hline(im, 1, 30, 9, q[0])
    pad(im, 0, 10, 32, 4, col, 3.0, 2.0, 0.6, 1, crease=False)
    face(im, 0, 14, 32, 3, col, 1.5, 0.5, rs=2)
    legs(im, (2, 28), 17, 4, STEEL)
    for y in range(9, 13):                                    # the magazine
        for x in range(19, 26):
            im.p(x, y, R('pink')[3] if y < 11 and x < 22 else R('white')[3] if x < 25 else R('white')[1])
    im.p(23, 10, R('skin')[2]); im.p(23, 9, R('wood')[1]); im.p(24, 9, R('wood')[1])
    return im


def mags():
    """A low table with a pile of magazines."""
    im = Img(16, 22)
    cube(im, 1, 10, 14, 5, 4, 'plank', 3.0, 2.0, 1.0, tex=W3.grain(2, 0.5))
    legs(im, (2, 12), 19, 3, 'wood')
    for k, (c, dx) in enumerate((('teal', 0), ('yellow', 1), ('pink', -1))):
        y = 12 - k * 2
        for x in range(4 + dx, 12 + dx):
            im.p(x, y, C(c, 3 if x < 9 + dx else 2)); im.p(x, y + 1, R('white')[2 if x < 11 + dx else 0])
    for x in range(4, 11):                                    # the cover on top
        im.p(x, 7, R('pink')[3]); im.p(x, 6, R('pink')[2])
    im.p(7, 6, R('skin')[3]); im.p(7, 5, R('wood')[1]); im.p(8, 5, R('wood')[1]); im.p(6, 5, R('wood')[1])
    return im


def trolley():
    """A trolley with rollers, combs and a spray bottle."""
    im = Img(14, 24)
    for x in (1, 12):
        vline(im, x, 5, 21, STEEL[3 if x == 1 else 1])
    for k, y in enumerate((5, 12, 18)):
        cube(im, 1, y, 12, 2, 2, 'white', 3.0, 2.0, 1.0)
        hline(im, 1, 12, y + 3, STEEL[0])
    for i, x in enumerate((2, 5, 8)):                         # rollers
        c = ('pink', 'teal', 'yellow')[i]
        im.p(x, 4, C(c, 3)); im.p(x + 1, 4, C(c, 2)); im.p(x, 5, C(c, 2)); im.p(x + 1, 5, C(c, 1))
    bottle(im, 10, 5, 5, 'blue')
    hline(im, 3, 8, 11, R('dark')[3]); im.p(3, 12, R('dark')[3]); im.p(5, 12, R('dark')[3]); im.p(7, 12, R('dark')[3])
    pad(im, 3, 16, 7, 2, 'pink', 3.0, 2.0, crease=False)
    for x in (2, 11):
        im.p(x, 22, R('dark')[2]); im.p(x, 23, R('dark')[0])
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
    cuts = [('wood', 'bob'), ('thatch', 'long'), ('red', 'curl'), ('dark', 'short'), ('pink', 'spike'), ('teal', 'bun')]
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
            im.p(x, y, R('wood')[1] if edge else R('pink')[3 if x < 14 else 2] if y < 4 else R('cream')[3])
    cols = ['red', 'orange', 'yellow', 'leaf', 'teal', 'blue', 'purple', 'pink', 'wood', 'plank', 'thatch', 'dark', 'brick', 'slate', 'cream', 'white']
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
        q = R(('pink', 'yellow', 'teal')[i])
        ell(im, cx, 18.0, 3.2, 3.6, lambda x, y, d, q=q: q[3] if (x - cx) + (y - 18) < -2 else q[2] if x <= cx else q[1])
        im.p(cx - 1, 22, WF[3]); im.p(cx, 22, WF[2]); im.p(cx - 2, 23, WF[3]); im.p(cx - 1, 23, WF[3]); im.p(cx, 23, WF[2]); im.p(cx + 1, 23, WF[1])
    cube(im, 0, 26, 46, 2, 2, 'white', 3.0, 2.0, 1.0)
    return im


def _pieces():
    """-> [(name, image, footprint, flat, cast)]"""
    out = []
    for name, im, foot, flat, outline in (
            ('i_salon_chair', chair('red'), (1, 1), False, True), ('i_salon_seat', chair('teal'), (1, 1), False, True),
            ('i_salon_station', station('red'), (1, 1), False, True), ('i_salon_station2', station('teal'), (1, 1), False, True),
            ('i_salon_wash', wash('teal'), (2, 1), False, True), ('i_salon_dryer', dryer('red'), (1, 1), False, True),
            ('i_salon_shelf', shelf(), (2, 1), False, True), ('i_salon_counter', counter(), (2, 1), False, True),
            ('i_salon_bench', bench('teal'), (2, 1), False, True), ('i_salon_mags', mags(), (1, 1), False, True),
            ('i_salon_trolley', trolley(), (1, 1), False, True), ('i_salon_broom', broom(), (1, 1), False, True),
            ('i_salon_hair0', hair(0), (0, 0), True, False), ('i_salon_hair1', hair(1), (0, 0), True, False),
            ('i_hang_salon_styles', poster_styles(), (0, 0), False, False), ('i_hang_salon_colors', poster_colors(), (0, 0), False, False),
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
def room(name, rid, SM, D, seed):
    """The barbershop: three places along the back wall (the middle chair is the one to sit down in), dryers, the
    shelf of colours, two backwash units on the right, reception and waiting bench under the shop window on the left.

    The result carries `spots`: [{'id': 'salon_chair', ...}] - the cell of the styling chair. export.py writes it into
    the room's map in world.json; the game hangs its hairstyle menu on that cell (academy/src/engine.js, LOOK)."""
    import rooms
    Rm = rooms.Room(23, 13, 'wains_cream', 'f_bw', SM, D, seed, windows=False)
    Rm.box()
    Rm.exit(11)
    Rm.refloor((18, 5, 21, 10), 'f_mosaic')                   # the wet corner
    Rm.wallz((17, 3, 21, 3), 'tiled')
    P = Rm.put
    # the back wall
    P('i_xplant_palm', 1, 3)
    Rm.putl('i_salon_bench', 2, 3)
    P('i_salon_mags', 4, 3)
    for x, st, ch in ((7, 'i_salon_station2', 'i_salon_seat'), (11, 'i_salon_station', 'i_salon_chair'), (15, 'i_salon_station2', 'i_salon_seat')):
        P(st, x, 3)
        P(ch, x, 4)
    P('i_salon_dryer', 17, 3); P('i_salon_dryer', 18, 3)
    Rm.putl('i_salon_shelf', 20, 3)
    Rm.objs.append(('i_win_salon', 3 * 16 + 8, 1 * 16 + 30))  # the shop window over the bench
    for c in (2, 3, 4):
        Rm.hung.add((c, 2))
    Rm.hang('i_hang_salon_styles', 9, 2)
    Rm.hang('i_hang_salon_colors', 13, 2)
    Rm.hang(Rm.pick('i_hang_clock1', 'i_hang_clock0'), 5, 2)
    # the right side: backwash units, the broom
    Rm.putl('i_salon_wash', 20, 6)
    Rm.putl('i_salon_wash', 20, 9)
    P('i_salon_broom', 21, 11)
    P('i_xplant_fern', 17, 11)
    # reception and the corner by the door
    Rm.putl('i_salon_counter', 3, 8)
    P('i_salon_trolley', 13, 4)
    P('i_xplant_ficus', 1, 11) or P('i_xplant_snake', 1, 11)
    P('i_xhatstand_blue', 1, 6)
    for nm, x, y in (('i_salon_hair0', 10, 5), ('i_salon_hair1', 12, 6), ('i_salon_hair0', 15, 6), ('i_salon_hair1', 8, 5)):
        if nm in SM:
            Rm.objs.append((nm, x * 16 + 8, y * 16 + 12))
    mat = sorted(n for n in SM if n.startswith('i_rug2_mat'))
    if mat:
        Rm.objs.append((mat[0], Rm.ex * 16, (Rm.h - 2) * 16 + 14))
    out = Rm.done(False)
    out['spots'] = [{'id': SPOT, 'x': 11, 'y': 4, 'text': 'barber chair in front of the middle mirror'}]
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
