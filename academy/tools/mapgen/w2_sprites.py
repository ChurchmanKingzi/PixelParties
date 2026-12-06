# -*- coding: utf-8 -*-
"""Sprites of the wider island (world_plan.py): the town's church, hall, mill and houses, wayside pieces for the
trails (signposts, milestones, a chapel, a watchtower, a wreck ...), farm and shore props.

Same means as the first set: palette ramps and the 2x2 dither of pal.py, light from the top left, one-pixel outline;
solid pieces are m3 models (their shadows follow the time of day), small props are drawn flat like objects.py.
register(reg) is called by objects.build_all() after every older module; the atlas packs these sprites BELOW the
first-generation ones, so nothing that existed before moves on the sheets."""
import math
from pal import RAMP, tone, vnoise, Img
import objects as O
import big
import m3
import b3_buildings as B3
import b3_landmarks as L

_h, _s = vnoise(311)
PI = math.pi
NAMES = set()            # every sprite name registered here (the atlas keeps them apart from the older ones)


def T(im, fb=('rock', 1.5)):
    return m3.img_tex(im, 0, 0, fallback=fb)


# ───────────────────────── solid landmarks ─────────────────────────
def church():
    """Port Mulligan's church: a white nave with a tiled roof, the bell tower at its left shoulder."""
    M = B3.Model3()
    W, D, H = 76, 58, 44
    fr = L.fill(W, H, 'white', 2.6, 'plaster')
    big.door(fr, W // 2 - 9, H - 27, 18, 27, 'wood', arch=True, double=True)
    for x in (10, W - 20):
        big.win(fr, x, 14, 10, 20, arch=True)
    sd = L.fill(D, H, 'white', 2.4, 'plaster', 3)
    for x in (8, 24, 40):
        big.win(sd, x, 12, 9, 20, arch=True)
    for im_ in (fr, sd):
        for x in range(im_.w):
            im_.p(x, H - 1, RAMP['cobble'][1])
            im_.p(x, H - 2, RAMP['cobble'][2])
    bk = L.fill(W, H, 'white', 2.3, 'plaster', 9)
    M.box(0, 0, 0, W, D, H, tex=T(sd, ('white', 2)), front=T(fr, ('white', 2)), back=T(bk, ('white', 2)))
    ge = Img(W + 4, 30)

    def gend(u, v):
        if abs(u - (W + 4) / 2.0) < 5 and 9 < v < 19:                # the round window in the gable
            return ('glass', 1.2 + (1.4 if u + v < (W + 4) / 2.0 + 13 else 0))
        if abs(u - (W + 4) / 2.0) < 7 and 7 < v < 21:
            return ('gold', 2.4)
        return ('white', 2.7)
    B3.roof_solid(M, -2, -2, H, W + 4, D + 4, 28, 'tile', 'tile', end=gend, ridge='y')
    # the tower: square, stone-footed, a belfry with dark openings, a slate spire and a gilt cross
    TW, TH = 30, 104
    tf = L.fill(TW, TH, 'white', 2.6, 'plaster', 5)
    for y in range(TH - 14, TH):
        for x in range(TW):
            tf.p(x, y, tone('cobble', 2.4 - (0.9 if y % 7 == 0 or (x + (y // 7) * 5) % 11 == 0 else 0), x, y))
    for x0 in (6, 17):
        for y in range(12, 30):
            for x in range(x0, x0 + 7):
                if y < 15 and (x - x0 < 15 - y or x0 + 6 - x < 15 - y):
                    continue
                tf.p(x, y, RAMP['dark'][1 if (x + y) % 5 else 2])
    for x in range(TW):
        tf.p(x, 34, RAMP['cobble'][1])
        tf.p(x, 8, RAMP['cobble'][1])
    L.slitwin(tf, 12, 52)
    L.slitwin(tf, 12, 76)
    M.box(-18, D - 34, 0, TW, TW, TH, tex=T(tf, ('white', 2)))
    M.hip(-20, D - 36, TH, TW + 4, TW + 4, 44, tex=L.tiles('slate', 2.3, 5, 5))
    M.box(-18 + TW // 2 - 1, D - 34 + TW // 2 - 1, TH + 40, 2, 2, 14, tex=m3.flat('gold', 3.0))
    M.box(-18 + TW // 2 - 4, D - 34 + TW // 2 - 1, TH + 48, 8, 2, 2, tex=m3.flat('gold', 3.0))
    M.foot = (-18, 0, W, D)
    return M


def chapel():
    """A wayside chapel: one whitewashed room, a tiled roof, a bell under its own little roof."""
    M = B3.Model3()
    W, D, H = 38, 30, 30
    fr = L.fill(W, H, 'white', 2.6, 'plaster', 2)
    big.door(fr, W // 2 - 7, H - 22, 14, 22, 'wood', arch=True)
    sd = L.fill(D, H, 'white', 2.4, 'plaster', 4)
    big.win(sd, D // 2 - 4, 8, 8, 14, arch=True)
    M.box(0, 0, 0, W, D, H, tex=T(sd, ('white', 2)), front=T(fr, ('white', 2)))
    B3.roof_solid(M, -2, -2, H, W + 4, D + 4, 15, 'tile', 'tile', end=m3.flat('white', 2.8), ridge='y')
    bell = Img(10, 12)
    O.box(bell, 0, 0, 10, 12, 'white', 2.6)
    for y in range(3, 10):
        for x in range(3, 7):
            bell.p(x, y, RAMP['dark'][1] if y < 6 else RAMP['gold'][2])
    M.box(W // 2 - 5, D - 9, H + 9, 10, 6, 12, tex=m3.flat('white', 2.3), front=T(bell, ('white', 2)))
    B3.roof_solid(M, W // 2 - 7, D - 11, H + 21, 14, 10, 5, 'tile', 'tile', end=m3.flat('white', 2.8), ridge='y')
    M.foot = (0, 0, W, D)
    return M


def townhall():
    """The town hall: the biggest front on the market square, arcaded, with a bell turret on the ridge."""
    M = B3.building3(12, 'cream', 'tile', 'tile', 3, 'star', arcade=True, dormers=True, double=True, wtex='stone', trim='blue', flowers='pink')
    W, H = 12 * 16 - 2, B3.HG + 2 * B3.HF
    tw = 22
    tf = L.fill(tw, 46, 'white', 2.6, 'plaster', 7)
    for y in range(26, 40):
        for x in range(6, 16):
            if y < 29 and (x - 6 < 29 - y or 15 - x < 29 - y):
                continue
            tf.p(x, y, RAMP['dark'][1] if y < 34 else RAMP['gold'][2 if x < 11 else 1])
    M.box(W // 2 - tw // 2, 10, H, tw, tw, 46, tex=T(tf, ('white', 2)))
    M.hip(W // 2 - tw // 2 - 2, 8, H + 46, tw + 4, tw + 4, 16, tex=L.tiles('blue', 2.2, 5, 5))
    M.box(W // 2 - 1, 20, H + 60, 2, 2, 12, tex=m3.flat('gold', 3.0))
    M.box(W // 2 + 1, 20, H + 66, 8, 1, 5, tex=m3.flat('red', 2.6))
    return M


def windmill():
    """A tower mill on the edge of town: tapering whitewashed stone, a wooden cap, four canvas sails at rest."""
    M = m3.Model()
    n, th = 9, 9
    r0, r1 = 21.0, 13.5
    wins = ((0.0, 44), (PI, 30), (PI / 2, 50), (-PI / 2, 26))

    def body(r, ztop):
        def tex(u, v):
            a = u / r - PI
            z = ztop - v
            s = a * r
            if abs(s) < 6 and z < 22:                           # the door, facing the front
                if abs(s) > 4.4 or z >= 20:
                    return ('cobble', 2.8)
                return ('wood', 2.2 - (0.7 if int(s) % 3 == 0 else 0))
            for wa, wz in wins:
                da = (a - wa + PI) % (2 * PI) - PI
                s2 = da * r
                if abs(s2) < 4 and wz <= z < wz + 10:
                    return ('white', 3.4) if abs(s2) > 2.6 or z >= wz + 8.5 or z < wz + 1.2 else ('glass', 1.3 + (1.4 if z > wz + 5 else 0))
            if z < 7:
                return ('cobble', 2.5 - (0.8 if int(u) % 9 == 0 or int(z) == 3 else 0))
            return ('cream', 2.9 - (0.5 if int(z) % 9 == 0 and int(u) % 5 else 0) - (0.4 if _h(int(u) // 6, int(z) // 5) > 0.82 else 0))
        return tex
    for i in range(n):
        r = r0 + (r1 - r0) * i / (n - 1.0)
        M.cyl(0, 0, i * th, r, th, tex=body(r, (i + 1) * th), top=m3.flat('cream', 1.8))
    Z = n * th
    M.cyl(0, 0, Z, r1 + 2, 3, tex=m3.flat('wood', 1.6), top=m3.flat('wood', 2.0))
    M.cone(0, 0, Z + 3, r1 + 3, 17, tex=lambda u, v: ('wood', 2.6 - (0.8 if int(u) % 7 < 1 else 0) - (0.3 if int(v) % 4 == 0 else 0)))
    hz, y0 = Z - 2, r1 + 3

    def sail(u, v, across):
        a, b = (u, v) if across else (v, u)                      # a runs along the arm, b across it
        if b < 1 or b > 9 or int(a) % 8 == 0:
            return ('wood', 1.4)
        return ('cream', 3.2 - (0.5 if int(a) % 8 == 7 else 0)) if b > 3 else ('wood', 2.2)
    M.box(-2, r1 - 2, hz - 2, 4, 6, 4, tex=m3.flat('wood', 1.2))
    for sx in (-1, 1):
        x0 = 4 if sx > 0 else -42
        M.box(x0, y0, hz - 5, 38, 1, 10, tex=lambda u, v: sail(u, v, True))
    for sz in (-1, 1):
        z0 = hz + 4 if sz > 0 else hz - 42
        M.box(-5, y0, z0, 10, 1, 38, tex=lambda u, v: sail(u, v, False))
    M.foot = (-21, -21, 21, 21)
    return M


def watchtower():
    """An old signal tower on a height: weathered stone, a barred door, half its crown fallen."""
    M = m3.Model()
    n, th, r = 7, 9, 17.0

    def body(ztop):
        def tex(u, v):
            a = u / r - PI
            z = ztop - v
            s = a * r
            if abs(s) < 6 and z < 20:
                if abs(s) > 4.4 or z >= 18:
                    return ('rock', 3.2)
                return ('wood', 1.3) if int(z) % 6 in (2, 3) else ('wood', 2.0 - (0.6 if int(s) % 3 == 0 else 0))
            for wa, wz in ((0.0, 40), (PI * 0.6, 28), (-PI * 0.6, 34)):
                da = (a - wa + PI) % (2 * PI) - PI
                if abs(da * r) < 1.6 and wz <= z < wz + 9:
                    return ('dark', 1.0)
            t = 2.5 - (0.9 if int(z) % 6 == 0 or (int(u) + (int(z) // 6) * 5) % 10 == 0 else 0) + (0.5 if _h(int(u) // 10, int(z) // 6) > 0.7 else 0)
            if _h(int(u) // 5 + 3, int(z) // 4) > 0.9 and z < 44:
                return ('leaf', 1.6 + (int(u + z) % 2))               # ivy
            return ('cobble', t)
        return tex
    for i in range(n):
        M.cyl(0, 0, i * th, r, th, tex=body((i + 1) * th), top=m3.flat('cobble', 1.4))
    Z = n * th
    M.cyl(0, 0, Z, r + 2, 3, tex=m3.flat('cobble', 2.0), top=lambda u, v: ('cobble', 1.2) if (u - r - 2) ** 2 + (v - r - 2) ** 2 < (r - 3) ** 2 else ('cobble', 2.8))
    for k in range(10):                                         # what is left of the battlements
        if k in (2, 3, 7):
            continue
        a = k * 2 * PI / 10
        M.box(math.cos(a) * (r - 1) - 3, math.sin(a) * (r - 1) - 3, Z + 3, 6, 6, 6 if k != 8 else 3, tex=m3.flat('cobble', 2.4), top=m3.flat('cobble', 3.0))
    M.foot = (-17, -17, 17, 17)
    return M


def gazebo():
    """The bandstand on the square: a round stone step, six posts, a pointed red roof."""
    M = m3.Model()
    R = 22
    M.cyl(0, 0, 0, R, 5, tex=lambda u, v: ('plaza', 2.4 - (0.8 if int(u) % 8 == 0 else 0)), top=lambda u, v: ('plank', 2.4 - (0.6 if int(v) % 5 == 0 else 0)))
    for k in range(6):
        a = k * PI / 3 + PI / 6
        M.cyl(math.cos(a) * (R - 3), math.sin(a) * (R - 3), 5, 1.6, 24, tex=m3.flat('white', 2.8))
    M.cyl(0, 0, 29, R + 1, 3, tex=m3.flat('white', 2.4), top=m3.flat('red', 2.0))
    M.cone(0, 0, 32, R + 2, 15, tex=lambda u, v: ('red', 2.7 - (0.8 if int(u) % 12 < 1 else 0)))
    M.box(-1, -1, 46, 2, 2, 6, tex=m3.flat('gold', 3.0))
    M.foot = (-R, -R, R, R)
    return M


def leanto():
    """A herdsman's shelter: three walls of rough boards under one slope of thatch, straw inside."""
    M = B3.Model3()
    W, D, H = 44, 26, 20
    bd = B3.planks('plank', 2.0, across=False)
    M.box(0, 0, 0, W, 2, H + 8, tex=bd)
    M.box(0, 0, 0, 2, D, H, tex=bd)
    M.box(W - 2, 0, 0, 2, D, H, tex=bd)
    M.box(4, 4, 0, 22, 12, 7, tex=lambda u, v: ('thatch', 2.6 - (0.7 if int(v) % 3 == 0 else 0)), top=m3.flat('thatch', 3.0))
    for x in (0, W - 3):
        M.box(x, D - 3, 0, 3, 3, H, tex=m3.flat('wood', 1.8))
    M.shed(-2, -2, H, W + 4, D + 6, 9, tex=lambda u, v: ('thatch', 2.4 - (0.8 if int(v) % 4 == 0 else 0) - (0.4 if int(u) % 7 == 0 else 0)), side=m3.flat('thatch', 1.6), low='front')
    M.foot = (0, 0, W, D)
    return M


# ───────────────────────── small props, drawn flat ─────────────────────────
def signpost():
    """A fingerpost: two painted arms pointing left and right."""
    im = Img(24, 26)
    O.box(im, 11, 6, 2, 19, 'wood', 1.8)
    for y0, x0, x1, tip in ((3, 2, 14, -1), (10, 10, 22, 1)):
        for y in range(y0, y0 + 5):
            for x in range(x0, x1):
                im.p(x, y, tone('cream', 3.0 - (0.5 if y == y0 + 4 else 0), x, y))
        for k in range(3):                                      # the pointed end
            xx = x0 - 1 - k if tip < 0 else x1 + k
            for y in range(y0 + k, y0 + 5 - k):
                im.p(xx, y, RAMP['cream'][2])
        for x in range(x0 + 2, x1 - 2):
            if _h(x, y0) > 0.35:
                im.p(x, y0 + 2, RAMP['dark'][2])
    im.p(11, 5, RAMP['wood'][3]); im.p(12, 5, RAMP['wood'][2])
    im.outline()
    O.ground_shadow(im, 12, 24, 4, 1)
    return im


def milestone():
    im = Img(12, 14)
    for y in range(2, 13):
        for x in range(2, 10):
            if y < 4 and (x < 4 - (y - 2) or x > 7 + (y - 2)):
                continue
            im.p(x, y, tone('cobble', 3.0 - (x - 2) * 0.25 - (0.5 if y > 10 else 0), x, y))
    for x in (4, 5, 7):
        im.p(x, 6, RAMP['dark'][2])
    for x in (4, 6, 7):
        im.p(x, 8, RAMP['dark'][2])
    im.p(3, 12, RAMP['leaf'][2]); im.p(8, 12, RAMP['leaf'][1])
    im.outline()
    return im


def grave(v=0):
    im = Img(12, 16)
    if v == 2:                                                  # a stone cross
        O.box(im, 5, 2, 3, 12, 'cobble', 2.6)
        O.box(im, 2, 5, 9, 3, 'cobble', 2.8)
    else:
        for y in range(3, 14):
            for x in range(2, 10):
                if v == 0 and y < 6 and (x - 2 < 6 - y - 1 or 9 - x < 6 - y - 1):
                    continue
                im.p(x, y, tone('cobble' if v == 0 else 'rock', 2.9 - (x - 2) * 0.22, x, y))
        for y in (7, 9):
            for x in range(4, 8):
                if _h(x + v, y) > 0.3:
                    im.p(x, y, RAMP['dark'][2])
    for x in (2, 3, 9):
        im.p(x, 14, RAMP['grass'][1])
    im.outline()
    return im


def lowwall(end=False):
    """A dry-stone wall, one tile long."""
    im = Img(16, 13)
    for y in range(3, 12):
        for x in range(0, 16):
            j = (x + (y // 3) * 4) % 7 == 0 or y % 3 == 0
            im.p(x, y, tone('cobble', (3.2 if y < 5 else 2.4) - (1.0 if j else 0) + (0.4 if _h(x // 7, y // 3) > 0.7 else 0), x, y))
    for x in range(16):
        if _h(x, 77) > 0.8:
            im.p(x, 3, RAMP['leaf'][2])
    im.outline()
    return im


def beehive():
    im = Img(14, 18)
    O.box(im, 2, 12, 10, 2, 'plank', 2.4)
    O.box(im, 3, 14, 2, 3, 'wood', 1.6); O.box(im, 9, 14, 2, 3, 'wood', 1.6)
    for y in range(2, 12):
        hw = 2 + min(4, (y - 1) * 0.8) if y < 7 else 5
        for x in range(int(7 - hw), int(7 + hw)):
            im.p(x, y, tone('thatch', 3.0 - (x - 3) * 0.2 - (0.9 if y % 2 else 0), x, y))
    im.p(6, 9, RAMP['dark'][0]); im.p(7, 9, RAMP['dark'][0]); im.p(6, 10, RAMP['dark'][0]); im.p(7, 10, RAMP['dark'][0])
    im.outline()
    return im


def scarecrow():
    im = Img(20, 26)
    O.box(im, 9, 6, 2, 19, 'wood', 1.8)
    O.box(im, 2, 9, 16, 2, 'wood', 2.0)
    O.box(im, 6, 8, 8, 9, 'red', 2.2)
    for x in range(2, 6):
        im.p(x, 11, RAMP['thatch'][2]); im.p(17 - x + 2, 11, RAMP['thatch'][2])
    O.blob(im, 9.5, 4.5, 3, 3, 'cream', 1.6, 3.0)
    for x in range(5, 15):
        im.p(x, 2, RAMP['thatch'][2])
    O.box(im, 7, 0, 6, 2, 'thatch', 2.2)
    im.p(8, 4, RAMP['dark'][0]); im.p(11, 4, RAMP['dark'][0])
    im.outline()
    O.ground_shadow(im, 10, 24, 4, 1)
    return im


def crop(kind='corn'):
    """One tile of a planted row (flat: walked over). Drawn bold and outlined, so a field reads as rows of plants from afar."""
    im = Img(18, 18 if kind == 'corn' else 14)
    for i in range(3):
        x = 2 + i * 5
        if kind == 'corn':
            for y in range(3, 16):
                im.p(x + 1, y, RAMP['leaf'][1])
                im.p(x + 2, y, RAMP['leaf'][2])
            for y0, sd in ((5, -1), (8, 1), (11, -1), (13, 1)):       # the long leaves, left and right in turn
                for k in range(3):
                    im.p(x + 1 + (0 if sd < 0 else 1) + sd * (k + 1), y0 + (k > 1), RAMP['leaf'][3 if k < 2 else 2])
            im.p(x + 1, 2, RAMP['yellow'][2]); im.p(x + 2, 2, RAMP['yellow'][3]); im.p(x + 2, 1, RAMP['yellow'][3])
            im.p(x + 3, 7, RAMP['yellow'][3]); im.p(x + 3, 6, RAMP['yellow'][2])
        elif kind == 'cabbage':
            O.blob(im, x + 2, 8.5, 2.6, 2.4, 'palm', 1.2, 3.4)
            im.p(x + 1, 8, RAMP['palm'][3]); im.p(x + 2, 7, RAMP['palm'][3])
        else:                                                   # vines on short stakes
            for y in range(2, 12):
                im.p(x + 2, y, RAMP['wood'][1 if y % 2 else 2])
            O.blob(im, x + 2, 6, 2.6, 2.6, 'leaf', 1.0, 3.2)
            im.p(x + 3, 9, RAMP['purple'][2]); im.p(x + 1, 8, RAMP['purple'][3]); im.p(x + 2, 10, RAMP['purple'][2])
    im.outline()
    return im


def banana():
    im = Img(34, 44)
    cx = 17
    for y in range(18, 42):
        for x in range(cx - 2, cx + 2):
            im.p(x, y, tone('palm', 2.4 - (x - cx + 2) * 0.5 - (0.6 if y % 6 == 0 else 0), x, y))
    for k, (dx, dy, ln) in enumerate(((-12, -4, 14), (12, -5, 14), (-8, -13, 13), (8, -14, 13), (0, -17, 13), (-13, 6, 11), (13, 5, 11))):
        for i in range(ln + 1):
            t = i / float(ln)
            x, y = cx + dx * t, 19 + dy * t + 5 * t * t
            wd = 3.4 * math.sin(PI * min(1.0, t * 1.1)) + 0.6
            for j in range(int(-wd), int(wd) + 1):
                xx, yy = (x + j * (0.3 if abs(dx) > 4 else 1), y + j * (1 if abs(dx) > 4 else 0.2))
                im.p(int(round(xx)), int(round(yy)), tone('palm', 2.0 + (1.0 if j < 0 else -0.6) + (0.4 if k % 2 else 0), int(xx), int(yy)))
    for i in range(5):                                          # the hand of fruit
        im.p(cx + 3 + i % 2, 22 + i, RAMP['yellow'][2 + i % 2]); im.p(cx + 4 + i % 2, 22 + i, RAMP['yellow'][1])
    im.outline()
    O.ground_shadow(im, cx, 42, 8, 2)
    return im


def wreck():
    """A fishing boat thrown up on the rocks long ago: the hull on its side, planks sprung, the mast gone to a stump."""
    im = Img(76, 40)
    for x in range(4, 72):
        t = (x - 4) / 68.0
        top = 16 - 9 * math.sin(PI * t) ** 0.7 + (3 if t > 0.8 else 0)
        bot = 30 + 5 * math.sin(PI * t) - (2 if t < 0.1 else 0)
        for y in range(int(top), int(bot)):
            hole = (30 < x < 44 and 20 < y < 29 and _h(x // 3, y // 3) > 0.25) or (52 < x < 60 and y > 24 and _h(x // 2, y // 2) > 0.5)
            if hole:
                if (x % 6 == 0):
                    im.p(x, y, RAMP['wood'][1])                 # ribs showing through
                elif y > 22:
                    im.p(x, y, RAMP['dark'][1])
                continue
            v = 2.6 - (y - top) * 0.09 - (0.8 if int(y - top) % 4 == 0 else 0) - (0.4 if _h(x // 5, y // 4) > 0.8 else 0)
            im.p(x, y, tone('plank' if y - top > 3 else 'wood', v, x, y))
    for x in range(8, 68):
        t = (x - 4) / 68.0
        y = int(16 - 9 * math.sin(PI * t) ** 0.7 + (3 if t > 0.8 else 0))
        im.p(x, y, RAMP['teal'][2 if x % 9 else 1])              # what is left of the painted gunwale
    O.box(im, 24, 0, 3, 12, 'wood', 1.8)                        # mast stump
    im.p(23, 1, RAMP['wood'][1]); im.p(27, 3, RAMP['wood'][1])
    for x in (12, 18, 62):
        im.p(x, 33, RAMP['leaf'][1]); im.p(x + 1, 34, RAMP['leaf'][2])
    im.outline()
    O.ground_shadow(im, 38, 37, 30, 2)
    return im


def crane():
    """The quay's hand crane: a post, a braced jib, a hook on its chain."""
    im = Img(34, 46)
    O.box(im, 8, 8, 4, 36, 'wood', 1.9)
    O.box(im, 4, 40, 12, 4, 'cobble', 2.4)
    O.line(im, 10, 9, 30, 3, RAMP['wood'][2]); O.line(im, 10, 10, 30, 4, RAMP['wood'][1]); O.line(im, 10, 11, 30, 5, RAMP['wood'][1])
    O.line(im, 11, 24, 24, 6, RAMP['wood'][1]); O.line(im, 12, 24, 25, 6, RAMP['wood'][0])
    for y in range(6, 26):
        im.p(29, y, RAMP['slate'][2 if y % 2 else 0])
    for x, y in ((28, 26), (29, 27), (30, 27), (31, 26), (31, 25)):
        im.p(x, y, RAMP['slate'][3])
    O.box(im, 6, 18, 8, 5, 'slate', 2.0)
    im.p(15, 20, RAMP['slate'][3]); im.p(16, 20, RAMP['slate'][3]); im.p(16, 21, RAMP['slate'][2])
    im.outline()
    O.ground_shadow(im, 12, 44, 8, 1)
    return im


def buoy():
    im = Img(12, 18)
    O.blob(im, 5.5, 12, 4.5, 4, 'red', 0.8, 3.2)
    for x in range(2, 10):
        im.p(x, 11, RAMP['white'][3 if x < 6 else 2])
    O.box(im, 5, 2, 2, 7, 'slate', 2.2)
    im.p(5, 1, RAMP['yellow'][3]); im.p(6, 1, RAMP['yellow'][2])
    im.outline()
    for x in range(1, 11):
        if x % 2:
            im.p(x, 17, RAMP['foam'][1])
    return im


def bollard():
    im = Img(10, 12)
    O.box(im, 2, 3, 6, 8, 'slate', 2.2)
    O.box(im, 1, 1, 8, 3, 'slate', 2.8)
    for x in range(2, 8):
        im.p(x, 6, RAMP['plank'][3 if x % 2 else 2])            # a turn of rope
    im.outline()
    return im


def fishrack():
    """Split fish drying on a pole frame."""
    im = Img(30, 22)
    O.box(im, 2, 3, 2, 18, 'wood', 1.8); O.box(im, 26, 3, 2, 18, 'wood', 1.8)
    O.box(im, 1, 3, 28, 2, 'wood', 2.3)
    O.box(im, 3, 10, 24, 1, 'wood', 1.6)
    for i in range(6):
        x = 5 + i * 4
        for y in range(5, 10 + i % 2):
            im.p(x, y, RAMP['white'][2]); im.p(x + 1, y, RAMP['cream'][1 + (y % 2)])
        im.p(x, 5, RAMP['slate'][2])
    im.outline()
    O.ground_shadow(im, 15, 20, 12, 1)
    return im


def picnic():
    im = Img(30, 18)
    O.box(im, 3, 4, 24, 4, 'plank', 2.6)
    O.box(im, 1, 10, 28, 3, 'plank', 2.2)
    O.box(im, 6, 8, 2, 8, 'wood', 1.6); O.box(im, 22, 8, 2, 8, 'wood', 1.6)
    for x in range(4, 26, 5):
        im.p(x, 5, RAMP['wood'][1]); im.p(x, 6, RAMP['wood'][1])
    im.outline()
    O.ground_shadow(im, 15, 16, 12, 1)
    return im


def scope():
    """A coin telescope on a post at a lookout."""
    im = Img(14, 22)
    O.box(im, 6, 9, 2, 12, 'slate', 2.2)
    O.box(im, 4, 19, 6, 2, 'slate', 1.6)
    O.box(im, 2, 4, 10, 4, 'gold', 2.2)
    O.box(im, 10, 3, 3, 6, 'gold', 2.8)
    im.p(1, 5, RAMP['dark'][1]); im.p(1, 6, RAMP['dark'][1])
    im.outline()
    return im


def cairn():
    im = Img(16, 18)
    for i, (cx, cy, rx, ry) in enumerate(((7.5, 14, 6.5, 3), (7.5, 10.5, 5, 2.6), (8, 7.5, 3.6, 2.2), (7.5, 5, 2.4, 1.8), (8, 3, 1.5, 1.3))):
        O.blob(im, cx, cy, rx, ry, 'cobble' if i % 2 else 'rock', 1.2, 3.2, seed=i)
    im.outline()
    return im


def woodpile():
    im = Img(26, 16)
    for r, (y, x0, n) in enumerate(((11, 2, 6), (7, 4, 5), (3, 6, 4))):
        for i in range(n):
            cx = x0 + i * 4 + 1.5
            O.blob(im, cx, y + 1.5, 2, 2, 'wood', 1.2, 3.0)
            im.p(int(cx), y + 1, RAMP['plank'][3]); im.p(int(cx) + 1, y + 2, RAMP['plank'][2])
    im.outline()
    return im


def trough():
    im = Img(26, 12)
    O.box(im, 1, 3, 24, 7, 'plank', 2.0)
    for x in range(3, 23):
        im.p(x, 4, RAMP['sea'][2 if (x // 3) % 2 else 3]); im.p(x, 5, RAMP['sea'][1])
    O.box(im, 3, 9, 2, 3, 'wood', 1.4); O.box(im, 21, 9, 2, 3, 'wood', 1.4)
    im.outline()
    return im


def pump():
    im = Img(14, 22)
    O.box(im, 5, 6, 4, 14, 'slate', 2.2)
    O.box(im, 4, 4, 6, 3, 'slate', 2.8)
    O.line(im, 9, 6, 13, 2, RAMP['slate'][3]); O.line(im, 9, 7, 13, 3, RAMP['slate'][1])
    O.box(im, 1, 10, 4, 2, 'slate', 2.6)
    im.p(1, 12, RAMP['sea'][3])
    O.box(im, 3, 19, 8, 2, 'cobble', 2.4)
    im.outline()
    return im


def flagpole(col='red'):
    im = Img(18, 46)
    O.box(im, 4, 2, 2, 43, 'white', 2.4)
    im.p(4, 1, RAMP['gold'][3]); im.p(5, 1, RAMP['gold'][2])
    for y in range(4, 13):
        for x in range(6, 17):
            if x > 13 and abs(y - 8) < x - 13:
                continue
            im.p(x, y + (1 if x > 10 else 0), tone(col if y < 9 else 'white', 2.8 - (0.6 if x % 5 == 0 else 0), x, y))
    im.outline()
    return im


def sheep():
    im = Img(18, 14)
    O.blob(im, 9, 6.5, 6.5, 4.5, 'white', 1.4, 3.2, speck=0.4)
    O.box(im, 1, 4, 4, 4, 'slate', 1.4)
    im.p(1, 5, RAMP['white'][3])
    for x in (5, 7, 11, 13):
        im.p(x, 11, RAMP['slate'][1]); im.p(x, 12, RAMP['slate'][0])
    im.outline()
    return im


def gull():
    """A gull on a mooring post."""
    im = Img(10, 22)
    O.box(im, 3, 9, 4, 12, 'wood', 1.8)
    O.box(im, 2, 9, 6, 2, 'wood', 2.6)
    O.blob(im, 5, 5.5, 3, 2.5, 'white', 1.8, 3.0)
    im.p(7, 3, RAMP['white'][3]); im.p(8, 3, RAMP['white'][3]); im.p(9, 4, RAMP['yellow'][2])
    im.p(8, 3, RAMP['dark'][0])
    im.p(2, 6, RAMP['slate'][2]); im.p(1, 6, RAMP['slate'][1])
    im.outline()
    return im


def shrine():
    """A small stone lantern of the old island kind, moss on its cap."""
    im = Img(14, 22)
    O.box(im, 3, 18, 8, 3, 'cobble', 2.2)
    O.box(im, 5, 11, 4, 7, 'cobble', 2.6)
    O.box(im, 3, 6, 8, 5, 'cobble', 2.8)
    im.p(6, 8, RAMP['lava'][3]); im.p(7, 8, RAMP['lava'][2]); im.p(6, 9, RAMP['lava'][2]); im.p(7, 9, RAMP['lava'][1])
    for y in range(2, 6):
        for x in range(1 + (5 - y), 13 - (5 - y)):
            im.p(x, y, tone('rock', 3.0 - (x - 2) * 0.15, x, y))
    for x in (3, 4, 8):
        im.p(x, 4, RAMP['leaf'][2])
    im.outline()
    return im


def obelisk():
    """The seamen's memorial: a grey needle on a stepped base, a bronze anchor on its face."""
    im = Img(22, 44)
    O.box(im, 1, 38, 20, 5, 'cobble', 2.4)
    O.box(im, 4, 33, 14, 5, 'cobble', 2.8)
    for y in range(4, 33):
        hw = 2.5 + (y - 4) * 0.09
        for x in range(int(11 - hw), int(11 + hw) + 1):
            im.p(x, y, tone('cobble', 3.2 - (x - 8) * 0.35, x, y))
    for y in range(0, 4):
        for x in range(11 - y, 11 + y + 1):
            im.p(x, y + 1, RAMP['cobble'][3 if x < 11 else 1])
    for y in range(20, 28):
        im.p(11, y, RAMP['gold'][2])
    for x in (9, 10, 12, 13):
        im.p(x, 21, RAMP['gold'][2]); im.p(x, 27 - abs(x - 11) + 1, RAMP['gold'][1])
    im.outline()
    O.ground_shadow(im, 11, 42, 10, 1)
    return im


def planks_stack():
    """Sawn timber stacked to season at the yard."""
    im = Img(30, 16)
    for r in range(4):
        y = 12 - r * 3
        O.box(im, 1 + r % 2, y, 28 - r % 2 * 2, 3, 'plank', 2.0 + r * 0.25)
        for x in range(4, 27, 6):
            im.p(x + r, y + 1, RAMP['wood'][1])
    im.outline()
    return im


def hull_frame():
    """A boat on the slip, half planked: keel, ribs and the first strakes."""
    im = Img(60, 30)
    for x in range(3, 57):
        t = (x - 3) / 54.0
        top = 12 - 6 * abs(2 * t - 1) ** 2.2 * (1 if t < 0.5 else 0.5) - (4 if t < 0.08 else 0)
        bot = 22 + 3 * math.sin(PI * t)
        if x % 5 == 0:
            for y in range(int(top), int(bot)):
                im.p(x, y, RAMP['plank'][3 if y < top + 3 else 2])
        for y in range(int(bot) - 5, int(bot)):
            im.p(x, y, tone('plank', 2.4 - (y - bot + 5) * 0.2 - (0.7 if y % 3 == 0 else 0), x, y))
        im.p(x, int(bot), RAMP['wood'][1])
    for x in (10, 30, 48):
        O.box(im, x, 24, 3, 5, 'wood', 1.6)                     # the cradle
    im.outline()
    O.ground_shadow(im, 30, 28, 26, 1)
    return im


# ───────────────────────── register ─────────────────────────
def house_specs():
    """(name, door, dirs, args, kwargs) of the new town and country buildings: building3 in other coats and sizes."""
    L_ = []
    add = lambda name, door, dirs, *a, **k: L_.append((name, door, dirs, a, k))
    near = (0, 1, 7)                                          # facing south, south-west, south-east
    # town houses: pastel plaster, shutters, flower boxes
    add('th_coral', True, near, 5, 'pink', 'tile', 'tile', 2, shutter='white', flowers='yellow', chimney=True)
    add('th_mint', True, near, 5, 'teal', 'tile', 'slate', 2, shutter='white')
    add('th_sun', True, near, 6, 'yellow', 'tile', 'tile', 2, shutter='leaf', flowers='pink')
    add('th_sky', True, near, 6, 'blue', 'tile', 'slate', 3, shutter='white', dormers=True, chimney=True)
    add('th_cream', True, near, 7, 'cream', 'tile', 'tile', 2, shutter='blue', flowers='pink', chimney=True)
    add('th_lilac', True, near, 5, 'purple', 'tile', 'slate', 2, shutter='white', flowers='white')
    add('th_peach', True, near, 6, 'orange', 'tile', 'tile', 1, shutter='white', flowers='yellow', chimney=True)
    add('th_white', True, near, 5, 'white', 'tile', 'tile', 1, shutter='blue', chimney=True)
    add('th_tall', False, near, 5, 'cream', 'tile', 'slate', 3, shutter='leaf', dormers=True)
    add('th_rose', False, near, 6, 'pink', 'tile', 'slate', 1, shutter='white', flowers='white')
    # shops and trades
    add('b_bakery', True, near, 6, 'cream', 'tile', 'tile', 2, 'fork', awn='yellow', flowers='pink', chimney=True)
    add('b_grocer', True, near, 6, 'teal', 'tile', 'tile', 1, 'cup', awn='red', flowers='yellow')
    add('b_post', True, near, 5, 'yellow', 'tile', 'slate', 1, 'pen', awn='red')
    add('b_chandler', True, near, 7, 'blue', 'tile', 'slate', 2, 'anchor', awn='yellow', wtex='board')
    add('b_tavern', True, near, 8, 'wood', 'slate', 'slate', 2, 'mug', wtex='board', lit=True, chimney=True, shutter='wood')
    add('b_guesthouse', True, near, 8, 'pink', 'tile', 'tile', 2, 'bed', shutter='white', flowers='white', chimney=True)
    add('b_school', True, (0,), 10, 'white', 'tile', 'tile', 1, 'book', arcade=True, double=True)
    add('b_customs', True, (0,), 9, 'white', 'slate', 'slate', 2, 'star', wtex='stone', trim='blue', double=True)
    add('b_harbormaster', True, near, 6, 'white', 'tile', 'blue', 2, 'anchor', trim='blue', shutter='blue')
    add('b_warehouse', True, (0, 2, 6), 10, 'brick', 'slate', 'slate', 2, None, wtex='brick', double=True, door_ramp='plank')
    add('b_warehouse2', True, (0, 2, 6), 9, 'wood', 'slate', 'slate', 1, None, wtex='board', double=True, door_ramp='plank')
    add('b_shipwright', True, (0, 1, 7), 9, 'wood', 'slate', 'slate', 1, 'gear', wtex='board', double=True, chimney=True, door_ramp='plank')
    add('b_smithy', True, near, 6, 'rock', 'slate', 'slate', 1, 'gear', wtex='stone', lit=True, chimney=True, door_ramp='dark')
    add('b_smokehouse', True, near, 5, 'dark', 'slate', 'slate', 1, 'fish', wtex='board', chimney=True, door_ramp='plank')
    # country
    add('b_farmhouse', True, range(8), 8, 'white', 'thatch', 'thatch', 1, shutter='leaf', flowers='pink', chimney=True)
    add('b_barn', True, (0, 1, 7, 2, 6), 9, 'red', 'slate', 'slate', 1, None, wtex='board', double=True, door_ramp='plank')
    add('b_hut', True, range(8), 5, 'wood', 'thatch', 'thatch', 1, wtex='board', door_ramp='plank')
    add('b_boatshed', True, (0, 1, 7, 2, 6), 6, 'blue', 'slate', 'slate', 1, 'anchor', wtex='board', double=True, door_ramp='plank')
    add('b_lodge', True, range(8), 7, 'wood', 'slate', 'slate', 1, wtex='board', chimney=True, shutter='leaf')
    add('b_planter', True, (0, 1, 7), 9, 'cream', 'tile', 'tile', 2, shutter='leaf', arcade=True, wtex='plaster')
    return L_


SOLIDS = [                                                    # (name, model, door, directions)
    ('church', church, True, (0,)),
    ('chapel', chapel, True, (0, 1, 7, 2, 6)),
    ('townhall', townhall, True, (0,)),
    ('windmill', windmill, True, (0,)),
    ('watchtower', watchtower, False, (0,)),
    ('gazebo', gazebo, False, (0,)),
    ('leanto', leanto, False, (0, 1, 7, 2, 6)),
]


def register(reg0):
    def reg(name, im, foot=(1, 1), flat=False, door=False):
        NAMES.add(name)
        reg0(name, im, foot, flat=flat, door=door)
    # buildings: all views of all models rendered together (in parallel where the platform can fork)
    S = house_specs()
    models = [B3.building3(*a, **k) for _, _, _, a, k in S] + [f() for _, f, _, _ in SOLIDS]
    spec = [(n, d, tuple(dr)) for n, d, dr, _, _ in S] + [(n, d, dr) for n, _, d, dr in SOLIDS]
    done = B3.render_all(models)
    for i, (name, door, dirs) in enumerate(spec):
        M = models[i]
        M.render = (lambda k, outline=True, i=i: done[(i, k)])
        m3.register8(reg, name, M, door=door, dirs=dirs)
        del M.render
    # props
    reg('signpost', signpost())
    reg('milestone', milestone())
    for v in range(3):
        reg('grave%d' % v, grave(v))
    reg('lowwall', lowwall())
    reg('beehive', beehive())
    reg('scarecrow', scarecrow())
    for k in ('corn', 'cabbage', 'vine'):
        reg('crop_' + k, crop(k), (0, 0), flat=True)
    reg('banana', banana())
    reg('wreck', wreck(), (4, 2))
    reg('crane', crane())
    reg('buoy', buoy(), (0, 0))
    reg('bollard', bollard())
    reg('fishrack', fishrack(), (2, 1))
    reg('picnic', picnic(), (2, 1))
    reg('scope', scope())
    reg('cairn', cairn())
    reg('woodpile', woodpile(), (2, 1))
    reg('trough', trough(), (2, 1))
    reg('pump', pump())
    reg('flagpole', flagpole('red'), (1, 1))
    reg('sheep', sheep())
    reg('gull', gull())
    reg('shrine', shrine())
    reg('obelisk', obelisk())
    reg('planks', planks_stack(), (2, 1))
    reg('hullframe', hull_frame(), (4, 1))


if __name__ == '__main__':                                    # contact sheet: python3 w2_sprites.py out.png
    import sys
    from PIL import Image
    S_ = {}
    register(lambda name, im, foot=(1, 1), flat=False, door=False: S_.__setitem__(name, im))
    items = [(n, im) for n, im in S_.items() if not n.endswith(('_sw', '_se', '_w', '_e', '_n', '_nw', '_ne'))]
    W_ = 1500
    x = y = rh = 0
    pos = []
    for n, im in items:
        if x + im.w + 6 > W_:
            x, y, rh = 0, y + rh + 6, 0
        pos.append((n, im, x, y))
        x += im.w + 6
        rh = max(rh, im.h)
    out = Image.new('RGBA', (W_, y + rh + 6), (98, 168, 74, 255))
    for n, im, x, y in pos:
        px = im.im.load()
        for yy in range(im.h):
            for xx in range(im.w):
                if px[xx, yy] == m3.SHADOW:
                    px[xx, yy] = (60, 110, 60, 255)
        out.alpha_composite(im.im, (x, y))
    out.save(sys.argv[1] if len(sys.argv) > 1 else 'w2.png')
    print(len(S_), 'sprites')
