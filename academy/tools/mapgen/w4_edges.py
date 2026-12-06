# -*- coding: utf-8 -*-
"""More of what closes a map's edge: the yard walls, fences, gates and vehicles of w3_town as seen along a WEST or
EAST edge (running up the screen), and what closes an edge in the country: dry-stone wall, pasture fence with a
gate, earth bank, scree, reed belt, a tilled strip, a glowing crack in the lava field.

    python3 w4_edges.py out.png          contact sheet

A fourth group of sprites (NAMES): packed below and numbered after everything older."""
from pal import tone, Img
import objects as O
from w3_interior import bx, C
from w3_town import masonry

NAMES = set()
_out = []


def add(name, im, foot=(1, 1), flat=False):
    im.outline()
    _out.append((name, im, foot, flat))


def wall_s(kind):
    """A wall running up the screen: its top as a band six pixels wide, a sliver of its east face."""
    im = Img(16, 30)
    ramp, cap = {'brick': ('brick', 'cobble'), 'stone': ('cobble', 'slate'), 'plaster': ('cream', 'tile'), 'tin': ('slate', 'slate')}[kind]
    for y in range(0, 30):
        for x in range(5, 11):
            im.p(x, y, tone(cap, 2.9 if x < 9 else 2.2, x, y) if y < 16 else tone(ramp, 2.4 - (0.9 if (y % 3 == 2 or (x + (y // 3) * 3) % 6 == 0) and kind != 'tin' else 0), x, y))
        for x in range(11, 13):
            im.p(x, y, tone(ramp, 1.5 - (0.5 if y % 3 == 2 else 0), x, y))
    if kind == 'tin':
        for y in range(0, 30, 4):
            for x in range(5, 13):
                im.p(x, y, C('slate', 1))
    return im


def fence_s(kind):
    im = Img(16, 28)
    if kind == 'plank':
        for y in range(0, 28):
            for x in range(6, 10):
                im.p(x, y, tone('plank', 2.7 - (1.0 if y % 4 == 0 else 0) - (0.5 if x == 9 else 0), x, y))
    elif kind == 'iron':
        bx(im, 5, 22, 6, 6, 'cobble', 2.2)
        for y in range(0, 22):
            im.p(7, y, C('dark', 1)); im.p(8, y, C('dark', 2 if y % 3 == 0 else 1))
            if y % 3 == 0:
                im.p(6, y, C('dark', 1)); im.p(9, y, C('dark', 1))
    elif kind == 'white':
        for y in range(2, 28):
            if y % 4 < 2:
                bx(im, 6, y, 4, 1, 'white', 3.0)
            im.p(7, y, C('white', 2)); im.p(8, y, C('white', 3))
    elif kind == 'pasture':                                   # two rails on posts
        for y in range(0, 28):
            im.p(7, y, tone('wood', 2.6, 7, y)); im.p(9, y, tone('wood', 2.0, 9, y))
        for y in (2, 14, 26):
            bx(im, 6, y - 2, 5, 4, 'wood', 2.8)
    elif kind == 'drystone':
        for y in range(0, 28):
            for x in range(4, 12):
                im.p(x, y, tone('cobble', 2.8 - (1.1 if (y + (x // 4) * 2) % 4 == 3 or (x + y // 4) % 4 == 0 else 0) - (0.5 if x > 9 else 0), x, y))
    return im


def gate_s(kind):
    """A gate in a wall that runs up the screen: two piers, the leaves between them (two cells deep)."""
    im = Img(16, 46)
    for y0 in (0, 36):
        masonry(im, 4, y0, 8, 10, 'brick' if kind == 'wood' else 'cobble', 4, 3); bx(im, 4, y0, 8, 3, 'cobble', 3.0)
    for y in range(10, 36):
        if kind == 'wood':
            for x in range(6, 10):
                im.p(x, y, tone('wood', 2.5 - (0.9 if y % 4 == 0 or y == 23 else 0), x, y))
        else:
            im.p(7, y, C('dark', 1)); im.p(8, y, C('dark', 2 if y % 3 == 0 else 1))
    return im


def car_n(col, kind='car', rear=False):
    """A parked vehicle seen from the front (or the rear): two cells deep on the ground."""
    w, h = (22, 32) if kind == 'car' else (24, 38)
    im = Img(w, h)
    if kind == 'car':
        bx(im, 2, 12, w - 4, 16, col, 2.4); bx(im, 4, 3, w - 8, 10, col, 2.8); bx(im, 5, 5, w - 10, 6, 'glass', 2.2 if rear else 2.6)
        bx(im, 3, 20, 4, 3, 'red' if rear else 'white', 2.2 if rear else 3.0); bx(im, w - 7, 20, 4, 3, 'red' if rear else 'white', 2.2 if rear else 3.0)
        bx(im, 2, 26, w - 4, 2, 'slate', 2.4)
    elif kind == 'van':
        bx(im, 2, 3, w - 4, 31, col, 2.5); bx(im, 4, 6, w - 8, 9, 'glass' if not rear else col, 2.4)
        if rear:
            for y in range(6, 30):
                im.p(w // 2, y, C(col, 1))
        bx(im, 3, 26, 4, 3, 'red' if rear else 'white', 2.4); bx(im, w - 7, 26, 4, 3, 'red' if rear else 'white', 2.4); bx(im, 2, 32, w - 4, 2, 'slate', 2.2)
    else:                                                    # pickup, load first
        bx(im, 2, 14, w - 4, 20, col, 2.3); bx(im, 4, 4, w - 8, 12, col, 2.6); bx(im, 5, 6, w - 10, 6, 'glass', 2.4)
        bx(im, 4, 18, w - 8, 10, 'thatch', 2.5); bx(im, 2, 32, w - 4, 2, 'slate', 2.2)
    for x in (4, w - 5):
        O.blob(im, x, h - 4, 2.6, 3.4, 'dark', 0.6, 1.6)
    return im


def firewall():
    """The blank side wall of a house that stands on the neighbouring map, running up the screen (three cells)."""
    im = Img(16, 62)
    masonry(im, 3, 14, 10, 48, 'brick', 5, 3, 2.0)
    for y in range(0, 14):
        for x in range(3, 13):
            im.p(x, y, tone('slate', 2.7 - (0.8 if y % 3 == 2 else 0) - (0.4 if x > 8 else 0), x, y))
    bx(im, 6, 0, 4, 5, 'brick', 2.4); bx(im, 6, 0, 4, 2, 'dark', 1.2)
    return im


def country(kind):
    im = Img(16, 22)
    if kind == 'drystone':                                    # along a north or south edge
        for y in range(8, 22):
            for x in range(16):
                im.p(x, y, tone('cobble', 2.6 - (1.1 if y % 4 == 3 or (x + (y // 4) * 3) % 5 == 0 else 0) + (0.5 if y < 11 else 0), x, y))
        for x in range(0, 16, 3):
            im.p(x, 7, C('cobble', 2)); im.p(x + 1, 7, C('cobble', 3))
    elif kind == 'pasture':
        for x in (1, 13):
            bx(im, x, 6, 2, 16, 'wood', 2.4)
        for y in (9, 15):
            bx(im, 0, y, 16, 2, 'wood', 2.8)
    elif kind == 'bank':                                      # a step of earth and turf
        for y in range(6, 22):
            for x in range(16):
                im.p(x, y, tone('grass', 2.6 - (0.8 if (x * 3 + y) % 7 == 0 else 0), x, y) if y < 11 else tone('dirt', 2.2 - (y - 11) * 0.12 - (0.6 if (x + y * 2) % 5 == 0 else 0), x, y))
    elif kind == 'scree':
        for i, (cx, cy, r) in enumerate(((4, 15, 4), (11, 13, 4.5), (8, 18, 3.5), (13, 19, 2.5), (2, 20, 2))):
            O.blob(im, cx, cy, r, r * 0.8, 'rock', 1.2, 3.0)
    elif kind == 'reedbelt':
        for i in range(11):
            x = 1 + (i * 5) % 14
            top = 2 + (i * 5) % 7
            for y in range(top, 22):
                im.p(x, y, C('palm', 1 + (i + y // 5) % 3))
            im.p(x, top, C('wood', 2)); im.p(x, top + 1, C('wood', 1)); im.p(x, top + 2, C('wood', 2))
    elif kind == 'crack':                                     # the lava field has split
        im = Img(16, 16)
        for y in range(16):
            for x in range(16):
                d = abs(x - 8 - ((y * 5) % 7 - 3) * 0.6)
                im.p(x, y, C('lava', 3 if d < 1 else 2) if d < 2.2 else C('lava', 0) if d < 3.4 else tone('rock', 1.6 if d < 5 else 2.2, x, y))
    elif kind == 'crack_s':
        im = Img(16, 16)
        for y in range(16):
            for x in range(16):
                d = abs(y - 8 - ((x * 5) % 7 - 3) * 0.6)
                im.p(x, y, C('lava', 3 if d < 1 else 2) if d < 2.2 else C('lava', 0) if d < 3.4 else tone('rock', 1.6 if d < 5 else 2.2, x, y))
    return im


def pgate(side=False):
    """A field gate of five bars between two posts."""
    if side:
        im = Img(16, 42)
        for y0 in (0, 36):
            bx(im, 6, y0, 4, 6, 'wood', 2.8)
        for y in range(6, 36):
            im.p(7, y, tone('wood', 2.7, 7, y)); im.p(8, y, tone('wood', 2.1 if y % 6 else 1.2, 8, y))
        return im
    im = Img(32, 22)
    for x in (0, 29):
        bx(im, x, 4, 3, 18, 'wood', 2.5)
    for y in (8, 11, 14, 17):
        bx(im, 3, y, 26, 1, 'wood', 2.9)
    for i in range(26):
        im.p(3 + i, 8 + i * 9 // 26, C('wood', 2))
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
