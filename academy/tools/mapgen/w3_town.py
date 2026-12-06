# -*- coding: utf-8 -*-
"""What closes a map's edge instead of trees, and more street furniture: yard walls and gates, fences, barriers,
signs, parked cars and vans, skips and dustbins, boats laid up on trestles, blank gable walls; pillar box,
advertising column, bicycle, gas lamp, hydrant, flower tub, handcart with crates, washing tub, market crates.

    python3 w3_town.py out.png

Registered with the second-generation sprites (w3_interior.NAMES), so they are packed below everything older."""
import math
from pal import RAMP, tone, Img
import objects as O
import w3_interior as W3
from w3_interior import bx, C

_out = []
RIM = {}                                                     # style -> pieces, read by areas.py


def add(name, im, foot=(1, 1), flat=False):
    im.outline()
    _out.append((name, im, foot, flat))


def masonry(im, x0, y0, w, h, ramp, bw=6, bh=3, t=2.2):
    for y in range(h):
        for x in range(w):
            r = y // bh
            joint = y % bh == bh - 1 or (x + (bw // 2 if r % 2 else 0)) % bw == 0
            im.p(x0 + x, y0 + y, tone(ramp, t - 1.0 if joint else t + ((x // bw + r * 3) % 3) * 0.25, x0 + x, y0 + y))


def wall(kind):
    im = Img(16, 26)
    if kind == 'brick':
        masonry(im, 0, 3, 16, 23, 'brick'); bx(im, 0, 0, 16, 3, 'cobble', 2.8)
    elif kind == 'stone':
        masonry(im, 0, 3, 16, 23, 'cobble', 8, 4, 2.0); bx(im, 0, 0, 16, 3, 'slate', 2.4)
    elif kind == 'plaster':
        bx(im, 0, 3, 16, 23, 'cream', 2.6); bx(im, 0, 20, 16, 6, 'cobble', 2.0)
        for x in range(0, 16, 2):
            im.p(x, 1, C('tile', 2)); im.p(x + 1, 1, C('tile', 1)); im.p(x, 2, C('tile', 1)); im.p(x + 1, 0, C('tile', 2))
    elif kind == 'private':
        im = wall('plaster_'); bx(im, 2, 8, 12, 8, 'white', 2.9)
        for y in (10, 13):
            for x in range(4, 12):
                im.p(x, y, C('red', 2) if y == 10 else C('dark', 1))
    elif kind == 'ivy':
        im = wall('brick_')
        for i in range(40):
            x, y = (i * 7) % 16, 2 + (i * 11) % 20
            if (x + y * 2) % 5 < 3:
                im.p(x, y, C('leaf', 1 + i % 3)); im.p(x, y + 1, C('leaf', 1))
    elif kind in ('plaster_', 'brick_'):
        return wall(kind[:-1])
    elif kind == 'tin':
        for y in range(2, 26):
            for x in range(16):
                im.p(x, y, tone('slate', 2.6 if x % 4 < 2 else 1.8, x, y))
        for x in range(16):
            im.p(x, 2, C('slate', 3))
    return im


def gate(kind):
    im = Img(32, 28)
    pier = 'brick' if kind != 'iron' else 'cobble'
    for x in (0, 27):
        masonry(im, x, 2, 5, 26, pier, 5, 3); bx(im, x, 0, 5, 3, 'cobble', 3.0)
    if kind == 'wood':
        for y in range(6, 28):
            for x in range(5, 27):
                im.p(x, y, tone('wood', 2.4 - (0.8 if x % 4 == 0 or x == 16 else 0) - (0.5 if y in (9, 22) else 0), x, y))
        im.p(14, 17, C('gold', 3)); im.p(18, 17, C('gold', 3))
    else:
        for x in range(5, 27):
            for y in range(5 + abs(x - 16) // 4, 28):
                if x % 3 == 0 or y in (10, 24):
                    im.p(x, y, C('dark', 1))
    return im


def fence(kind):
    im = Img(16, 22)
    if kind == 'plank':
        for x in range(16):
            top = 2 + (1 if x % 4 in (0, 3) else 0)
            for y in range(top, 22):
                im.p(x, y, tone('plank', 2.6 - (1.0 if x % 4 == 0 else 0) - (0.5 if y in (7, 17) else 0), x, y))
    elif kind == 'iron':
        bx(im, 0, 16, 16, 6, 'cobble', 2.2)
        for x in range(1, 16, 3):
            for y in range(2, 16):
                im.p(x, y, C('dark', 1))
            im.p(x, 1, C('dark', 2))
        for x in range(16):
            im.p(x, 5, C('dark', 1)); im.p(x, 14, C('dark', 1))
    elif kind == 'white':
        for x in range(16):
            if x % 4 < 2:
                for y in range(4 + (x % 4), 22):
                    im.p(x, y, C('white', 3 - x % 2))
            for y in (9, 17):
                im.p(x, y, C('white', 2))
    elif kind == 'site':                                      # red and white building-site barrier
        for x in (2, 13):
            bx(im, x, 6, 2, 16, 'slate', 2.0)
        for y in range(7, 13):
            for x in range(16):
                im.p(x, y, C('red', 2) if ((x + y) // 4) % 2 else C('white', 3))
        bx(im, 0, 16, 16, 2, 'yellow', 2.6)
    return im


def sign(kind):
    im = Img(16, 26)
    bx(im, 7, 10, 2, 16, 'slate', 2.2)
    if kind == 'noentry':
        O.blob(im, 8, 7, 6, 6, 'red', 1.8, 2.6); bx(im, 4, 6, 8, 3, 'white', 3.0)
    elif kind == 'private':
        bx(im, 1, 2, 14, 10, 'white', 2.9)
        for y in (4, 6, 9):
            for x in range(3, 13 - (y == 9) * 4):
                im.p(x, y, C('dark', 1) if y != 4 else C('red', 2))
    else:                                                    # danger
        for y in range(1, 13):
            for x in range(8 - y // 2 - 1, 8 + y // 2 + 1):
                im.p(x, y, C('yellow', 3))
        bx(im, 7, 5, 2, 4, 'dark', 1.0); im.p(7, 10, C('dark', 0)); im.p(8, 10, C('dark', 0))
    return im


def car(col, kind='car'):
    w = 46 if kind != 'van' else 48
    im = Img(w, 24 if kind == 'car' else 30)
    h = im.h
    if kind == 'car':
        bx(im, 2, 10, w - 4, 9, col, 2.4)
        for x in range(10, 34):
            for y in range(3, 11):
                if x - 10 >= (10 - y) // 2 and 33 - x >= (10 - y):
                    im.p(x, y, tone(col, 2.8, x, y))
        bx(im, 14, 5, 7, 5, 'glass', 2.6); bx(im, 23, 5, 7, 5, 'glass', 2.2)
        bx(im, 1, 14, 3, 2, 'white', 3.0); bx(im, w - 4, 14, 3, 2, 'red', 2.0); bx(im, 2, 17, w - 4, 2, 'slate', 2.4)
    elif kind == 'van':
        bx(im, 2, 4, 32, 21, col, 2.5); bx(im, 34, 11, 12, 14, col, 2.3); bx(im, 35, 12, 8, 6, 'glass', 2.4)
        bx(im, 6, 9, 22, 9, 'white', 2.9)
        for x in range(9, 25, 2):
            im.p(x, 13, C(col, 1))
        bx(im, 2, 23, 44, 2, 'slate', 2.2)
    else:                                                    # pickup with a load
        bx(im, 2, 14, 28, 9, col, 2.3); bx(im, 30, 8, 14, 15, col, 2.5); bx(im, 32, 10, 9, 6, 'glass', 2.4)
        for i, x in enumerate((4, 12, 20)):
            bx(im, x, 7 + i % 2 * 2, 7, 7 - i % 2 * 2, ('thatch', 'plank', 'thatch')[i], 2.4)
        bx(im, 2, 22, 42, 2, 'slate', 2.2)
    for x in (10, w - 12):
        O.blob(im, x, h - 5, 4.5, 4.5, 'dark', 0.6, 1.6); O.blob(im, x, h - 5, 1.8, 1.8, 'slate', 2.2, 3.0)
    return im


def skip(col):
    im = Img(30, 22)
    for y in range(6, 20):
        ins = (y - 6) // 5
        for x in range(1 + ins, 29 - ins):
            im.p(x, y, tone(col, 2.4 - (0.7 if x % 7 == 0 else 0) - (y - 6) * 0.04, x, y))
    bx(im, 0, 4, 30, 3, col, 3.0)
    for i, x in enumerate((5, 11, 17, 22)):
        O.blob(im, x, 3, 2.5, 2, ('slate', 'thatch', 'dark', 'cream')[i], 1.6, 2.8)
    return im


def dustbin(k):
    im = Img(16, 20)
    if k < 2:
        O.blob(im, 8, 12, 5, 7, 'slate', 1.4, 2.8)
        for y in (9, 13):
            for x in range(4, 13):
                im.p(x, y, C('slate', 1))
        bx(im, 3, 3, 10, 2, 'slate', 3.0); bx(im, 7, 1, 2, 2, 'slate', 2.2)
        if k:
            O.blob(im, 12, 17, 2.5, 2, 'dark', 1.0, 1.8)
    else:
        bx(im, 3, 5, 10, 14, ('leaf', 'blue')[k - 2], 2.3); bx(im, 2, 3, 12, 3, ('leaf', 'blue')[k - 2], 3.0); bx(im, 4, 18, 2, 2, 'dark', 1.0); bx(im, 10, 18, 2, 2, 'dark', 1.0)
    return im


def boatstand(col):
    im = Img(46, 24)
    for x in range(2, 44):
        d = abs(x - 23)
        for y in range(6 + (d * d) // 90, 15 - (d * d) // 110):
            im.p(x, y, tone(col if y < 10 else 'white', 2.5 - (0.6 if y in (9,) else 0), x, y))
    for x in (9, 34):
        for i in range(8):
            im.p(x - i // 2, 15 + i, C('wood', 2)); im.p(x + 3 + i // 2, 15 + i, C('wood', 1))
        bx(im, x - 3, 15, 10, 2, 'wood', 2.2)
    return im


def gable(mat):
    im = Img(48, 60)
    for y in range(60):
        hw = min(24, 4 + y * 1.3) if y < 16 else 24
        for x in range(int(24 - hw), int(24 + hw)):
            if mat == 'brick':
                r = y // 3
                j = y % 3 == 2 or (x + (3 if r % 2 else 0)) % 6 == 0
                im.p(x, y, tone('brick', 1.2 if j else 2.1 + ((x // 6 + r) % 3) * 0.2, x, y))
            else:
                im.p(x, y, tone('cream', 2.5 - (0.5 if (x * 3 + y * 7) % 23 == 0 else 0) - (0.6 if y > 52 else 0), x, y))
    for y in range(16):
        hw = int(min(24, 4 + y * 1.3))
        for d in (0, 1):
            im.p(24 - hw + d, y, C('tile', 2)); im.p(23 + hw - d, y, C('tile', 1))
    if mat == 'brick':
        bx(im, 8, 24, 30, 16, 'cream', 2.7)                   # a painted advertisement, faded
        for y in (28, 32, 36):
            for x in range(11, 35 - (y % 8)):
                im.p(x, y, C('blue', 1) if y != 32 else C('red', 1))
    else:
        bx(im, 30, 26, 6, 8, 'glass', 2.0); bx(im, 29, 34, 8, 1, 'cobble', 2.8)
    return im


def furniture(kind, col='red'):
    im = Img({'bicycle': 24, 'handcart': 34, 'crates': 30, 'tubwash': 24}.get(kind, 16), {'gaslamp': 40, 'column': 34}.get(kind, 22))
    h = im.h
    if kind == 'pillarbox':
        bx(im, 4, 4, 8, 16, 'red', 2.4); bx(im, 3, 2, 10, 3, 'red', 3.0); bx(im, 5, 8, 6, 1, 'dark', 1.0); bx(im, 5, 11, 6, 4, 'white', 2.8); bx(im, 3, 19, 10, 2, 'dark', 1.6)
    elif kind == 'column':
        bx(im, 3, 6, 10, 25, 'cream', 2.6); O.blob(im, 8, 4, 6, 3, 'leaf', 1.6, 2.6); bx(im, 2, 30, 12, 3, 'cobble', 2.2)
        for i, (y, c) in enumerate(((8, 'red'), (15, 'blue'), (22, 'yellow'))):
            bx(im, 4 + i % 2, y, 7, 6, c, 2.6); bx(im, 5 + i % 2, y + 2, 5, 1, 'white', 3.0)
    elif kind == 'bicycle':
        for x in (6, 18):
            O.blob(im, x, 15, 5, 5, 'dark', 0.8, 1.4); O.blob(im, x, 15, 3.5, 3.5, 'white', 9, 9)
        for i in range(9):
            im.p(6 + i, 15 - i * 8 // 9, C(col, 2)); im.p(18 - i * 5 // 9, 15 - i, C(col, 2)); im.p(9 + i, 8, C(col, 3))
        bx(im, 8, 5, 4, 2, 'dark', 1.4); bx(im, 15, 4, 4, 1, 'dark', 1.4)
    elif kind == 'gaslamp':
        bx(im, 7, 10, 2, 28, 'dark', 1.6); bx(im, 5, 37, 6, 2, 'dark', 1.2); bx(im, 4, 3, 8, 8, 'dark', 1.4); bx(im, 5, 4, 6, 6, 'yellow', 3.0); bx(im, 5, 1, 6, 2, 'dark', 1.8); bx(im, 4, 14, 8, 1, 'dark', 1.6)
    elif kind == 'hydrant':
        bx(im, 5, 9, 6, 11, 'red', 2.4); O.blob(im, 8, 8, 3.5, 3, 'red', 2.0, 3.0); bx(im, 3, 12, 10, 3, 'red', 2.0); bx(im, 4, 20, 8, 2, 'slate', 2.0)
    elif kind == 'tub':
        bx(im, 2, 12, 12, 8, 'tile', 2.2); bx(im, 1, 11, 14, 2, 'tile', 2.9); O.blob(im, 8, 8, 6, 4, 'leaf', 1.4, 2.8)
        for x, y in ((4, 6), (8, 4), (12, 7), (6, 9), (10, 8)):
            im.p(x, y, C(col, 3)); im.p(x + 1, y, C(col, 2))
    elif kind == 'handcart':
        bx(im, 4, 9, 22, 7, 'plank', 2.4); O.blob(im, 12, 17, 4.5, 4.5, 'wood', 0.8, 2.2); O.blob(im, 12, 17, 1.5, 1.5, 'slate', 2, 3)
        for i in range(8):
            im.p(26 + i, 12 + i // 3, C('wood', 2))
        for i, x in enumerate((5, 12, 19)):
            O.blob(im, x + 2, 7, 3, 2.5, (col, 'leaf', 'orange')[i], 1.8, 3.0)
        bx(im, 22, 16, 2, 5, 'wood', 1.8)
    elif kind == 'crates':
        for i, (x, y) in enumerate(((1, 10), (11, 10), (20, 11), (6, 2))):
            bx(im, x, y, 9, 10 if i < 3 else 8, 'thatch', 2.4)
            for xx in range(x + 1, x + 8, 2):
                im.p(xx, y + 2, C(('orange', 'leaf', 'red', 'yellow')[i], 3)); im.p(xx, y + 3, C('wood', 1))
    elif kind == 'tubwash':
        O.blob(im, 12, 15, 10, 5, 'thatch', 1.0, 2.6); O.blob(im, 12, 13, 8, 3, 'foam', 2.0, 3.0); bx(im, 16, 6, 5, 8, 'white', 2.8)
    return im


def build():
    if _out:
        return _out
    for k in ('brick', 'stone', 'plaster', 'private', 'ivy', 'tin'):
        add('rim_wall_' + k, wall(k))
    for k in ('wood', 'iron'):
        add('rim_gate_' + k, gate(k), (2, 1))
    for k in ('plank', 'iron', 'white', 'site'):
        add('rim_fence_' + k, fence(k))
    for k in ('noentry', 'private', 'danger'):
        add('rim_sign_' + k, sign(k))
    for c in ('red', 'blue', 'cream', 'teal'):
        add('rim_car_' + c, car(c), (3, 1))
    add('rim_van_white', car('white', 'van'), (3, 1)); add('rim_van_leaf', car('leaf', 'van'), (3, 1)); add('rim_truck_blue', car('blue', 'truck'), (3, 1)); add('rim_truck_orange', car('orange', 'truck'), (3, 1))
    for c in ('leaf', 'slate', 'orange'):
        add('rim_skip_' + c, skip(c), (2, 1))
    for k in range(4):
        add('rim_bin%d' % k, dustbin(k))
    for c in ('blue', 'red', 'teal'):
        add('rim_boat_' + c, boatstand(c), (3, 1))
    add('rim_gable_brick', gable('brick'), (3, 1)); add('rim_gable_plaster', gable('plaster'), (3, 1))
    for k, cs, ft in (('pillarbox', ('red',), 1), ('column', ('red',), 1), ('bicycle', ('red', 'blue', 'leaf'), 1), ('gaslamp', ('red',), 1), ('hydrant', ('red',), 1), ('tub', ('red', 'yellow', 'pink', 'purple'), 1),
                      ('handcart', ('red', 'yellow'), 2), ('crates', ('red',), 2), ('tubwash', ('red',), 1)):
        for c in cs:
            add('st_%s%s' % (k, '_' + c if len(cs) > 1 else ''), furniture(k, c), (ft, 1))
    return _out


# rim styles: the pieces a stretch of edge is built from, in order, repeating. Pieces wider than one cell only on N and S edges.
RIM.update({
    'brick': ['rim_wall_brick', 'rim_wall_brick', 'rim_wall_ivy', 'rim_wall_brick', 'rim_gate_wood', 'rim_wall_brick', 'rim_wall_ivy'],
    'plaster': ['rim_wall_plaster', 'rim_wall_plaster', 'rim_wall_private', 'rim_wall_plaster', 'rim_gate_iron', 'rim_wall_plaster'],
    'stone': ['rim_wall_stone', 'rim_wall_stone', 'rim_wall_stone', 'rim_gate_iron', 'rim_wall_stone'],
    'plank': ['rim_fence_plank', 'rim_fence_plank', 'rim_fence_plank', 'rim_sign_private', 'rim_fence_plank'],
    'iron': ['rim_fence_iron', 'rim_fence_iron', 'rim_fence_iron', 'rim_gate_iron', 'rim_fence_iron'],
    'white': ['rim_fence_white'], 'hedge': ['hedge'], 'tin': ['rim_wall_tin', 'rim_wall_tin', 'rim_wall_tin', 'rim_sign_danger'],
    'site': ['rim_fence_site', 'rim_fence_site', 'rim_sign_noentry', 'rim_fence_site', 'rim_fence_site', 'rim_skip_orange'],
    'cars': ['rim_car_red', 'rim_bin0', 'rim_van_white', 'rim_car_blue', 'st_hydrant', 'rim_truck_blue', 'rim_car_cream', 'rim_bin2', 'rim_car_teal', 'rim_van_leaf', 'rim_truck_orange'],
    'bins': ['rim_skip_leaf', 'rim_bin0', 'rim_bin1', 'crate', 'rim_skip_slate', 'rim_bin3', 'barrel', 'stack', 'rim_bin2'],
    'boats': ['rim_boat_blue', 'net_rack', 'rim_boat_red', 'barrel', 'fishrack', 'rim_boat_teal', 'crate', 'net_rack'],
    'gables': ['rim_gable_brick', 'rim_wall_brick', 'rim_gable_plaster', 'rim_wall_plaster', 'rim_wall_plaster'],
    'lowwall': ['lowwall'], 'fence': ['fence'], 'rocks': ['rock_big', 'rock', 'boulder_big', 'rock2', 'rock_moss', 'rock3'],
})
CITY = {'N': ['gables', 'brick', 'cars', 'plaster', 'iron', 'site', 'gables', 'bins', 'plank', 'stone'], 'S': ['iron', 'cars', 'brick', 'bins', 'plank', 'hedge', 'site', 'plaster'],
        'W': ['brick', 'plank', 'bins', 'hedge', 'plaster', 'iron', 'tin'], 'E': ['plaster', 'iron', 'bins', 'brick', 'hedge', 'plank', 'site']}
QUAY = {'N': ['boats', 'tin', 'plank', 'bins', 'gables', 'boats', 'brick'], 'S': ['boats', 'plank', 'bins', 'tin'], 'W': ['plank', 'tin', 'bins', 'brick'], 'E': ['tin', 'plank', 'bins', 'brick']}
COUNTRY = {'N': ['lowwall', 'hedge', 'fence', 'rocks', 'white'], 'S': ['fence', 'lowwall', 'hedge', 'white'], 'W': ['hedge', 'lowwall', 'fence', 'rocks'], 'E': ['lowwall', 'fence', 'hedge', 'rocks']}


# ───────────── houses of the quarters ─────────────
# Every quarter of the port builds differently: (name, directions, width in tiles, building3 arguments).
# Each comes twice: `name` with a door (a house one can enter) and `name`x without (a neighbour's house).
QUARTER = {
    'old_lanes': [('ol_narrow', 4, ('cream', 'slate', 'slate', 3), dict(shutter='wood', dormers=True, chimney=True)), ('ol_gable', 4, ('orange', 'tile', 'tile', 3), dict(shutter='leaf')),
                  ('ol_stone', 5, ('rock', 'slate', 'slate', 2), dict(wtex='stone', chimney=True, shutter='wood')), ('ol_board', 5, ('wood', 'slate', 'slate', 2), dict(wtex='board', lit=True)),
                  ('ol_brick', 5, ('brick', 'tile', 'tile', 2), dict(wtex='brick', chimney=True, shutter='white')), ('ol_low', 6, ('white', 'thatch', 'thatch', 1), dict(chimney=True, shutter='wood'))],
    'market': [('mk_arcade', 7, ('cream', 'tile', 'tile', 3), dict(arcade=True, dormers=True, shutter='leaf')), ('mk_loggia', 6, ('yellow', 'slate', 'slate', 2), dict(arcade=True, trim='white')),
               ('mk_flat', 6, ('white', 'flat', 'cream', 3), dict(trim='gold', awn='blue')), ('mk_bank', 7, ('rock', 'flat', 'slate', 2), dict(wtex='stone', double=True, trim='gold')),
               ('mk_shop', 5, ('pink', 'tile', 'tile', 2), dict(awn='teal', flowers='white')), ('mk_tall', 5, ('blue', 'slate', 'slate', 3), dict(awn='yellow', dormers=True, chimney=True))],
    'terraces': [('te_villa', 7, ('white', 'flat', 'cream', 2), dict(shutter='blue', flowers='pink')), ('te_cube', 5, ('white', 'flat', 'cream', 1), dict(shutter='blue', flowers='yellow')),
                 ('te_tower', 5, ('yellow', 'flat', 'cream', 3), dict(shutter='white')), ('te_hip', 6, ('pink', 'tile', 'tile', 2), dict(hip=True, shutter='white', flowers='white', chimney=True)),
                 ('te_loggia', 6, ('cream', 'tile', 'tile', 1), dict(hip=True, arcade=True)), ('te_blue', 5, ('teal', 'flat', 'cream', 2), dict(shutter='white', awn='white'))],
    'church_hill': [('ch_parsonage', 7, ('white', 'slate', 'slate', 2), dict(hip=True, shutter='leaf', chimney=True, dormers=True)), ('ch_cottage', 5, ('rock', 'thatch', 'thatch', 1), dict(wtex='stone', chimney=True)),
                    ('ch_stone', 6, ('rock', 'slate', 'slate', 2), dict(wtex='stone', shutter='leaf', flowers='pink')), ('ch_alms', 6, ('cream', 'slate', 'slate', 1), dict(arcade=True, hip=True)),
                    ('ch_brick', 5, ('brick', 'slate', 'slate', 2), dict(wtex='brick', shutter='white', chimney=True))],
    'shipyard': [('sy_store', 6, ('brick', 'flat', 'slate', 3), dict(wtex='brick', double=True, door_ramp='plank')), ('sy_shed', 7, ('slate', 'slate', 'slate', 1), dict(wtex='board', double=True, door_ramp='plank')),
                 ('sy_office', 5, ('wood', 'slate', 'slate', 2), dict(wtex='board', chimney=True)), ('sy_loft', 6, ('red', 'slate', 'slate', 2), dict(wtex='board', double=True, door_ramp='plank')),
                 ('sy_brick', 5, ('brick', 'slate', 'slate', 1), dict(wtex='brick', chimney=True, lit=True))],
    'fishers_row': [('fr_red', 4, ('red', 'thatch', 'thatch', 1), dict(wtex='board', door_ramp='plank')), ('fr_blue', 4, ('blue', 'slate', 'slate', 1), dict(wtex='board', door_ramp='plank', chimney=True)),
                    ('fr_teal', 5, ('teal', 'thatch', 'thatch', 1), dict(wtex='board', chimney=True)), ('fr_yellow', 4, ('yellow', 'slate', 'slate', 1), dict(wtex='board', door_ramp='plank')),
                    ('fr_tar', 5, ('dark', 'slate', 'slate', 1), dict(wtex='board', door_ramp='plank', chimney=True)), ('fr_loft', 5, ('white', 'thatch', 'thatch', 2), dict(wtex='board', shutter='blue'))],
}
HOUSES = {n: w for L in QUARTER.values() for n, w, _, _ in L}


def quarter_house(quarter, old_w, door, k):
    """A house of this quarter no wider than the one it replaces (counted through, so neighbours differ)."""
    c = [n for n, w, _, _ in QUARTER[quarter] if w <= old_w] or [min(QUARTER[quarter], key=lambda q: q[1])[0]]
    return c[k % len(c)] + ('' if door else 'x')


def register(reg0):
    import m3, b3_buildings as B3
    spec = [(n, w, a, k) for L in QUARTER.values() for n, w, a, k in L]
    models = [B3.building3(w, *a, **k) for n, w, a, k in spec]
    done = B3.render_all(models)
    for i, (n, w, a, k) in enumerate(spec):
        M = models[i]
        M.render = (lambda kk, outline=True, i=i: done[(i, kk)])
        for nm, door in ((n, True), (n + 'x', False)):
            def reg(name, im, foot=(1, 1), flat=False, door=False):
                W3.NAMES.add(name)
                reg0(name, im, foot, flat=flat, door=door)
            m3.register8(reg, nm, M, door=door, dirs=(0, 1, 7))
        del M.render
    for name, im, foot, flat in build():
        W3.NAMES.add(name)
        reg0(name, im, foot, flat=flat)


if __name__ == '__main__':
    import sys
    from PIL import Image
    L = build()
    sheet = Image.new('RGBA', (900, 150), (96, 130, 96, 255))
    x, y = 2, 2
    for name, im, foot, flat in L:
        if x + im.w + 3 > 900:
            x, y = 2, y + 64
        sheet.alpha_composite(im.im, (x, y + 60 - im.h))
        x += im.w + 3
    sheet.save(sys.argv[1])
    print(len(L), 'sprites')
