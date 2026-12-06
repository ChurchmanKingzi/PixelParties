# -*- coding: utf-8 -*-
"""Pavings and built ground of the port's quarters, as single ground tiles (appended to tiles.DECO_SPEC, so every
older tile keeps its number): setts, fan cobbles, flagstones and their bands and rosette, brick herringbone,
concrete slabs, ballast with rails, boards running north-south, a slipway, garden soil, quay stones, and the
masonry retaining walls and steps of the terraces.

Each paving comes in the four variants of a 2 x 2 tile repeat (name + '00', '10', '01', '11'); `at(name, x, y)`
gives the variant for a cell.

    python3 w4_tiles.py out.png        contact sheet"""
import math
from pal import T, RAMP, tone, vnoise, Img

_h, _s = vnoise(23)
P = 32


def hp(x, y, k=0):
    return _h((x % P) + k * 97, (y % P) + k * 131)


def _tile(fn, ox=0, oy=0):
    im = Img(T, T)
    for y in range(T):
        for x in range(T):
            im.p(x, y, fn(x + ox, y + oy))
    return im


def sett(x, y):
    """Small squared setts in running bond."""
    r = (y % P) // 4
    xx = (x + (r % 2) * 2) % P
    i = xx // 4
    t = 1.9 + (hp(i, r, 1) - 0.5) * 1.5
    if y % 4 == 3 or xx % 4 == 3:
        return tone('cobble', 0.3, x, y)
    if y % 4 == 0 and xx % 4 < 3:
        t += 0.6
    return tone('cobble', t, x, y)


def fan(x, y):
    """Fan-laid cobbles: arcs of small stones, the way old squares are paved."""
    X, Y = x % 16, y % 16
    best = None
    for cx, cy in ((8, 16), (-8, 16), (24, 16), (0, 8), (16, 8), (8, 0), (0, 24), (16, 24), (8, 32)):
        dx, dy = X - cx + 0.5, Y - cy + 0.5
        if dy > 0:
            continue
        r = math.hypot(dx, dy)
        if r < 11.4 and (best is None or cy < best[1] or (cy == best[1] and r < best[0])):
            best = (r, cy, math.atan2(dx, -dy), cx)
    if best is None:
        return tone('plaza', 1.0, x, y)
    r, cy, a, cx = best
    ring = int(r // 2.85)
    seg = int((a + 1.6) * (2.2 + ring * 1.3))
    if r % 2.85 < 0.75:
        return tone('plaza', 0.3, x, y)
    t = 1.5 + (hp(seg + cx, ring + cy, 3) - 0.5) * 1.6 + (0.5 if ring == 3 else 0)
    return tone('plaza', t, x, y)


def flag(kind):
    """Large dressed flagstones, one to a tile: light, dark, a diamond inlay or a dark band stone."""
    def f(x, y):
        X, Y = x % 16, y % 16
        v = hp(x // 16, y // 16, 5)
        if X == 0 or Y == 0:
            return tone('plaza', 0.4, x, y)
        if kind == 'band':
            t = 1.7 + (v - 0.5) * 0.6 - (0.5 if hp(x, y, 6) > 0.9 else 0)
            if X == 1 or Y == 1:
                t += 0.7
            return tone('cobble', t, x, y)
        t = (2.9 if kind in ('a', 'd') else 1.9) + (v - 0.5) * 0.4
        if X == 1 or Y == 1:
            t += 0.5
        if X == 15 or Y == 15:
            t -= 0.5
        if hp(x, y, 7) > 0.985:
            t -= 0.9
        if kind == 'd' and abs(X - 8) + abs(Y - 8) < 5:
            return tone('tile', 2.0 if abs(X - 8) + abs(Y - 8) < 4 else 0.8, x, y)
        return tone('plaza', t, x, y)
    return f


def rosette(x, y):
    """Compass rose over 4 x 4 tiles (64 px), centre at (32, 32) of its own space."""
    dx, dy = x - 31.5, y - 31.5
    r = math.hypot(dx, dy)
    a = math.atan2(dy, dx)
    if r > 30:
        return flag('a')(x, y)
    if r > 27 or 12.5 < r < 14:
        return tone('cobble', 1.2, x, y)
    k = (a / (math.pi / 4)) % 2.0
    spoke = abs(k - 1.0)                                    # 0 on a main point, 1 between
    reach = 26 * (1 - spoke) ** 0.6
    if r < 4:
        return tone('gold', 1.0, x, y)
    if r < reach:
        return tone('tile', 1.8, x, y) if (k < 1.0) else tone('cobble', 0.9, x, y)
    return tone('plaza', 3.0 if r > 14 else 2.2, x, y)


def herring(x, y):
    """Brick paving in herringbone."""
    X, Y = x % 16, y % 16
    k = (X + Y) % 8
    m = (X - Y) % 8
    horiz = ((X // 4 + Y // 4) % 2) == 0
    joint = (Y % 4 == 3) if horiz else (X % 4 == 3)
    end = ((X + (Y // 4) * 4) % 8 == 7) if horiz else ((Y + (X // 4) * 4) % 8 == 7)
    if joint or end:
        return tone('brick', 0.2, x, y)
    t = 1.9 + (hp(x // 4, y // 4, 9) - 0.5) * 1.2
    return tone('brick', t, x, y) if hp(x // 4 + 3, y // 4, 10) < 0.85 else tone('tile', t - 0.6, x, y)


def concrete(x, y):
    X, Y = x % P, y % P
    if X == 0 or Y == 0:
        return tone('cobble', 0.6, x, y)
    t = 2.6 + (hp(x // 32, y // 32, 11) - 0.5) * 0.5
    if X == 1 or Y == 1:
        t += 0.5
    n = hp(X // 2, Y // 2, 12)
    if n > 0.9:
        t -= 0.6
    if abs((X - 9) - (Y * 7 // 10)) < 1 and 6 < Y < 22 and hp(0, 0, 13) > 0.2:
        return tone('cobble', 0.9, x, y)                    # a crack
    if (X - 22) ** 2 + (Y - 23) ** 2 < 14:
        t -= 0.9                                            # an oil stain
    return tone('cobble', t, x, y)


def ballast(x, y):
    n = hp(x, y, 14)
    t = 1.6 + (1.0 if n > 0.72 else -1.0 if n < 0.2 else 0) + (0.5 if hp(x // 2, y // 2, 15) > 0.7 else 0)
    return tone('rock', t, x, y) if hp(x // 2 + 5, y // 2, 16) < 0.75 else tone('cobble', t - 0.4, x, y)


def rail(vert):
    def f(x, y):
        a, b = (x % 16, y % 16) if vert else (y % 16, x % 16)
        c = ballast(x, y)
        if b % 8 in (2, 3, 4):                              # a sleeper
            c = tone('wood', 1.3 + (0.7 if b % 8 == 2 else 0) - (0.5 if a in (0, 15) else 0), x, y)
            if a in (0, 15):
                c = ballast(x, y)
        if a in (3, 12):
            return RAMP['white'][1]
        if a in (4, 11):
            return RAMP['slate'][2]
        if a in (5, 13):
            return RAMP['dark'][1]
        return c
    return f


def boards_v(x, y):
    """Deck boards running north-south."""
    cx = x % 4
    board = (x % P) // 4
    t = 1.9 + (hp(board, 0, 17) - 0.5) * 0.8
    if cx == 0:
        return tone('plank', 0.2, x, y)
    if cx == 1:
        t += 0.6
    if (y + board * 7) % 16 == 0:
        return tone('plank', 0.5, x, y)
    if (y + board * 7) % 16 in (1, 15) and cx == 2:
        return RAMP['dark'][2]
    if hp(x, y // 3, 18) > 0.9:
        t -= 0.4
    return tone('plank', t, x, y)


def slip(x, y):
    """The slipway: heavy baulks across, two greased ways running down to the water."""
    X = x % 16
    c = tone('plank', 1.2 + (0.8 if y % 8 == 1 else 0) - (1.0 if y % 8 == 0 else 0) - (0.3 if hp(x // 3, y, 19) > 0.85 else 0), x, y)
    if X in (3, 4, 11, 12):
        return tone('wood', 0.6 if X in (4, 12) else 1.4, x, y)
    if X in (2, 10):
        return RAMP['thatch'][2]
    return c


def soil(x, y):
    """Dug garden soil in ridges."""
    Y = y % 8
    t = 1.2 + (0.9 if Y in (1, 2) else -0.6 if Y in (5, 6) else 0) + (0.5 if hp(x, y, 20) > 0.85 else 0)
    return tone('dirt', t, x, y)


def quay(x, y):
    """Big dressed quay stones."""
    r = (y % P) // 8
    xx = (x + (r % 2) * 8) % P
    if y % 8 == 7 or xx % 16 == 15:
        return tone('cobble', 0.2, x, y)
    t = 2.3 + (hp(xx // 16, r, 21) - 0.5) * 0.9
    if y % 8 == 0 or xx % 16 == 0:
        t += 0.6
    return tone('cobble', t - (0.5 if hp(x, y, 22) > 0.93 else 0), x, y)


def hazard(x, y):
    c = concrete(x, y)
    if ((x + y) // 4) % 2 == 0 and (y % 16 < 5 or y % 16 > 10):
        return tone('thatch', 2.6, x, y)
    if y % 16 < 5 or y % 16 > 10:
        return RAMP['dark'][2]
    return c


def gutter(vert):
    def f(x, y):
        a = (x if vert else y) % 16
        if a in (7, 8):
            return tone('rock', 0.8 + (0.6 if ((y if vert else x) % 4) == 0 else 0), x, y)
        if a in (6, 9):
            return tone('cobble', 2.8, x, y)
        return sett(x, y)
    return f


def drain(x, y):
    X, Y = x % 16, y % 16
    if 4 <= X < 12 and 5 <= Y < 11:
        if X in (4, 11) or Y in (5, 10):
            return RAMP['slate'][2]
        return RAMP['dark'][0] if X % 2 == 0 else RAMP['slate'][1]
    return sett(x, y)


# ── retaining walls of the terraces: a coping and two courses of light masonry; steps cut through them
def rwall(part):
    def f(x, y):
        Y = y % 16
        if part == 'top':
            if Y < 4:
                return tone('plaza', 3.0 - (0.9 if Y == 3 or x % 16 == 0 else 0), x, y)
            if Y == 4:
                return tone('cream', 0.0, x, y)
            yy = Y - 5
        else:
            yy = Y + 11
        r = yy // 6
        xx = (x + (r % 2) * 5) % P
        if yy % 6 == 5 or xx % 10 == 0:
            return tone('cream', 0.3, x, y)
        t = 2.0 + (hp(xx // 10, r, 24) - 0.5) * 1.2 + (0.5 if yy % 6 == 0 else 0)
        if part == 'base' and Y > 12:
            t -= 0.8 + (0.5 if Y > 14 else 0)
        return tone('cream', t, x, y)
    return f


def rsteps(x, y):
    Y = y % 16
    X = x % 16
    k = Y % 4
    t = 2.9 if k == 0 else (2.3 if k == 1 else 1.7 if k == 2 else 0.6)
    if X == 0:
        t -= 1.0
    return tone('plaza', t - (0.3 if hp(x, y, 25) > 0.9 else 0), x, y)


def lowwall(x, y):
    """A garden wall one tile high, seen from the front: coping and face."""
    Y = y % 16
    if Y < 5:
        return tone('plaza', 2.9 - (1.0 if Y == 4 or x % 16 == 0 else 0), x, y)
    r = (Y - 5) // 4
    xx = (x + r * 4) % 8
    if (Y - 5) % 4 == 3 or xx == 0:
        return tone('cream', 0.2, x, y)
    return tone('cream', 1.9 + (hp(x // 8, r, 26) - 0.5) - (0.7 if Y > 13 else 0), x, y)


SPEC = []


def _four(name, fn):
    for vy in (0, 1):
        for vx in (0, 1):
            SPEC.append(('%s%d%d' % (name, vx, vy), (lambda fn=fn, vx=vx, vy=vy: _tile(fn, vx * 16, vy * 16))))


for _n, _f in (('pv_sett', sett), ('pv_fan', fan), ('pv_brick', herring), ('pv_conc', concrete), ('pv_ballast', ballast), ('pv_boardv', boards_v), ('pv_slip', slip),
               ('pv_soil', soil), ('pv_quay', quay), ('pv_flag_a', flag('a')), ('pv_flag_b', flag('b')), ('pv_band', flag('band')), ('pv_rail_h', rail(False)), ('pv_rail_v', rail(True)),
               ('pv_hazard', hazard), ('rw_top', rwall('top')), ('rw_base', rwall('base')), ('rw_low', lowwall), ('rw_steps', rsteps)):
    _four(_n, _f)
SPEC += [('pv_flag_d', lambda: _tile(flag('d'))), ('pv_gutter_v', lambda: _tile(gutter(True))), ('pv_gutter_h', lambda: _tile(gutter(False))), ('pv_drain', lambda: _tile(drain))]
SPEC += [('pv_rose%d%d' % (i, j), (lambda i=i, j=j: _tile(rosette, i * 16, j * 16))) for j in range(4) for i in range(4)]
FOUR = set(n[:-2] for n, _ in SPEC[:19 * 4])


def at(D, name, x, y):
    """Deco number of paving `name` for the cell (x, y)."""
    return D['%s%d%d' % (name, x % 2, y % 2)] if name in FOUR else D[name]


if __name__ == '__main__':
    import sys
    from PIL import Image
    names = sorted(FOUR) + ['pv_flag_d', 'pv_gutter_v', 'pv_gutter_h', 'pv_drain']
    S = dict(SPEC)
    out = Image.new('RGBA', (len(names) * 70 + 80, 70), (98, 168, 74, 255))
    for i, n in enumerate(names):
        for yy in range(4):
            for xx in range(4):
                k = '%s%d%d' % (n, xx % 2, yy % 2) if n in FOUR else n
                out.alpha_composite(S[k]().im, (i * 70 + xx * 16, 3 + yy * 16))
    for j in range(4):
        for i in range(4):
            out.alpha_composite(S['pv_rose%d%d' % (i, j)]().im, (len(names) * 70 + 8 + i * 16, 3 + j * 16))
    out = out.resize((out.size[0] * 2, out.size[1] * 2), Image.NEAREST)
    out.save(sys.argv[1])
    print(len(SPEC), 'tiles')
