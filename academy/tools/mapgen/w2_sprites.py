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
    for Mo in [M] + ([M.plan[0]] if getattr(M, 'plan', None) else []):     # the turret rides the ridge, however deep the hall is (plan: its first outline)
        o = (Mo.foot[3] - B3.D0) // 2
        Mo.box(W // 2 - tw // 2, 10 + o, H, tw, tw, 46, tex=T(tf, ('white', 2)))
        Mo.hip(W // 2 - tw // 2 - 2, 8 + o, H + 46, tw + 4, tw + 4, 16, tex=L.tiles('blue', 2.2, 5, 5))
        Mo.box(W // 2 - 1, 20 + o, H + 60, 2, 2, 12, tex=m3.flat('gold', 3.0))
        Mo.box(W // 2 + 1, 20 + o, H + 66, 8, 1, 5, tex=m3.flat('red', 2.6))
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
                return ('cobble', 2.3 - (0.9 if (int(u) + (int(z) // 3) * 4) % 9 == 0 or int(z) == 3 else 0))
            fl = _s(u * 0.22 + 3, z * 0.3)
            if fl > 0.76:                                        # plaster flaked off: the stone courses show
                return ('plaza', 1.9 - (0.9 if (int(u) + (int(z) // 4) * 5) % 8 == 0 or int(z) % 4 == 0 else 0))
            if fl > 0.72:
                return ('cream', 1.6)                            # the broken edge of the plaster
            t = 2.55 - (0.5 if int(z) % 9 == 0 and int(u) % 5 else 0) - (0.35 if z < 14 else 0)
            for wa, wz in wins:                                  # rain streaks under the windows
                da = (a - wa + PI) % (2 * PI) - PI
                if abs(da * r) < 3 and wz - 9 <= z < wz and int(u) % 2 == 0:
                    t -= 0.5
            if _h(int(u), int(z)) > 0.93:
                t -= 0.4
            return ('cream', t)
        return tex
    for i in range(n):
        r = r0 + (r1 - r0) * i / (n - 1.0)
        M.cyl(0, 0, i * th, r, th, tex=body(r, (i + 1) * th), top=m3.flat('cream', 1.8))
    Z = n * th
    M.cyl(0, 0, Z, r1 + 2, 3, tex=m3.flat('wood', 1.6), top=m3.flat('wood', 2.0))
    M.cone(0, 0, Z + 3, r1 + 3, 17, tex=lambda u, v: ('wood', 2.3 - (0.8 if (int(u) + (int(v) // 3) * 3) % 7 < 1 else 0) - (0.6 if int(v) % 3 == 2 else 0) + (0.3 if int(v) % 3 == 0 else 0)))
    hz, y0 = Z - 2, r1 + 3

    def sail(u, v, across):
        a, b = (u, v) if across else (v, u)                      # a runs along the arm, b across it
        if b < 1 or b > 9 or int(a) % 8 == 0:
            return ('wood', 1.4)
        return ('cream', 2.8 - (0.6 if int(a) % 8 == 7 else 0) - (0.3 if int(b) % 3 == 0 else 0)) if b > 3 else ('wood', 2.2)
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
    M.cyl(0, 0, 29, R + 1, 3, tex=lambda u, v: ('white', 2.4 - (0.7 if int(u) % 4 == 0 and v > 1 else 0)), top=m3.flat('red', 1.6))
    def roof(u, v, rr=R + 2):
        a = u / rr - PI
        seg = (u / (2 * PI * rr) * 12) % 1.0
        t = 1.9 - 0.6 * math.sin(a) + (0.4 if int(v) % 3 == 0 else 0) - (0.6 if int(v) % 3 == 2 else 0)
        if (int(u) + (int(v) // 3) * 2) % 4 == 0:
            t -= 0.3                                             # shingle joints
        if seg < 0.07 or seg > 0.95:
            return ('white', 2.4 - 0.5 * math.sin(a))             # the white ribs
        return ('red', t)
    M.dome(0, 0, 32, R + 2, 11, tex=roof)                       # (a cone this flat does not render: a low dome and a spire)
    M.cone(0, 0, 41, 6, 7, tex=lambda u, v: ('red', 2.0 - 0.6 * math.sin(u / 6.0 - PI) - (0.6 if int(v) % 3 == 2 else 0)))
    M.box(-1, -1, 47, 2, 2, 5, tex=m3.flat('gold', 0.5))                # brass, not a light: gold[0..1]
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
    M.box(4, 4, 0, 22, 12, 7, tex=lambda u, v: ('thatch', 2.2 - (0.8 if int(v) % 3 == 0 else 0) - (0.4 if _h(int(u), int(v)) > 0.7 else 0)),
          top=lambda u, v: ('thatch', 2.2 + (0.5 if _h(int(u), int(v) + 5) > 0.6 else -0.3)))
    for x in (0, W - 3):
        M.box(x, D - 3, 0, 3, 3, H, tex=m3.flat('wood', 1.8))
    def thatch(u, v):
        c = int(v) // 5
        rv = v - c * 5
        if v > 31.2 and _h(int(u), 99) > 0.45:
            return None                                          # the ragged eave
        st = _h(int(u) + c * 7, c)
        t = 1.7 + (0.5 if rv < 1.2 else 0) - (0.9 if rv > 4 else 0) + (0.4 if st > 0.72 else -0.35 if st < 0.25 else 0)
        if 0.5 < rv < 4 and _h(int(u) // 2 + c * 5, int(v)) > 0.9:
            t -= 0.6
        return ('thatch', t)
    M.shed(-2, -2, H, W + 4, D + 6, 9, tex=thatch, side=lambda u, v: ('thatch', 1.2 - (0.5 if int(u) % 3 == 0 else 0)), low='front')
    M.foot = (0, 0, W, D)
    return M


# ───────────────────────── small props, drawn flat ─────────────────────────
# A small kit for the props: shaded primitives (light from the top left), wood grain, stone courses, and a sel-out
# outline pass (dark below/right, the darkest tone of the touching material above/left). The generator throws the
# cast shadows itself (objects.cast), so the props draw none.
import pal as _pal
_OUT = tuple(_pal.OUTLINE)
_RL = {}
for _k, _v in RAMP.items():
    for _i, _c in enumerate(_v):
        _RL.setdefault(tuple(_c), (_k, _i))


def C(r, i):
    rr = RAMP[r]
    return rr[max(0, min(len(rr) - 1, int(i)))]


def tn(r, t, x=0, y=0):
    """Like pal.tone, with a slightly wider 2x2 checker band, so the steps of a gradient read as a 1-2 px dither."""
    rr = RAMP[r]
    t = max(0.0, min(len(rr) - 1, t))
    i = int(t)
    f = t - i
    if i >= len(rr) - 1 or f < 0.3:
        return rr[min(i, len(rr) - 1)]
    if f > 0.7:
        return rr[i + 1]
    return rr[i + 1] if (x + y) % 2 == 0 else rr[i]


def sh(im, x, y, r, t):
    im.p(x, y, tn(r, t, x, y))


def _cl(v, a=0.0, b=1.0):
    return a if v < a else b if v > b else v


def selout(im):
    """Outline pass: OUTLINE below/right and in crevices, the darkest tone of the touching material above/left."""
    px, w, h = im.px, im.w, im.h
    op = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y][3] == 255
    todo = []
    for y in range(h):
        for x in range(w):
            if px[x, y][3]:
                continue
            dn, rt, up, lf = op(x, y + 1), op(x + 1, y), op(x, y - 1), op(x - 1, y)
            if not (dn or rt or up or lf):
                continue
            c = _OUT
            if (dn or rt) and not (up or lf):
                n = px[x, y + 1] if dn else px[x + 1, y]
                k = _RL.get(tuple(n[:3]))
                if k:
                    c = RAMP[k[0]][0]
            todo.append((x, y, c))
    for x, y, c in todo:
        im.p(x, y, c)
    return im


def ball(im, cx, cy, rx, ry, r, lo=0.4, hi=3.3, gloss=0.0, rim=0.0, tex=None, clip=None, wob=0.0, tilt=0.0, seed=0):
    """Shaded ellipsoid (centre in pixel units, pixel centres at +0.5); tex(x, y, dx, dy) adds to the tone.
    wob roughens the rim (stones), tilt slants it (dy per dx)."""
    for y in range(int(cy - ry) - 3, int(cy + ry) + 4):
        for x in range(int(cx - rx) - 2, int(cx + rx) + 3):
            dx = (x + 0.5 - cx) / rx
            dy = (y + 0.5 - cy - tilt * (x + 0.5 - cx)) / ry
            d = dx * dx + dy * dy
            lim = 1.0
            if wob:
                lim = (1.0 + wob * (_s(math.atan2(dy, dx) * 1.9 + seed * 7.1, seed * 3.3) - 0.5)) ** 2
            if d > lim or (clip and not clip(x, y)):
                continue
            d = min(1.0, d / lim)
            nz = math.sqrt(1.0 - d)
            l = -0.5 * dx - 0.62 * dy + 0.6 * nz
            t = lo + (hi - lo) * _cl((l + 0.4) / 1.35)
            if rim and d > 0.7 and dx + dy > 0.5:
                t += rim
            if tex:
                t += tex(x, y, dx, dy)
            if gloss and (dx + 0.4) ** 2 + (dy + 0.45) ** 2 < gloss:
                t = 3.6
            sh(im, x, y, r, t)


def vcyl(im, x0, y0, w, h, r, lo=0.6, hi=3.2, gloss=False, tex=None):
    """Upright cylinder (post, pole, barrel side): lit at the left third, shade on the right."""
    for xx in range(w):
        u = (xx + 0.5) / w * 2 - 1
        nz = math.sqrt(max(0.0, 1 - u * u))
        t0 = lo + (hi - lo) * _cl((-0.62 * u + 0.78 * nz + 0.55) / 1.55)
        for yy in range(h):
            t = t0 + (tex(x0 + xx, y0 + yy) if tex else 0)
            if gloss and w >= 3 and xx == max(0, int(w * 0.25)):
                t = 3.6
            sh(im, x0 + xx, y0 + yy, r, t)


def hgrain(x, y, seed=0, k=0.7):
    """Wood grain along x: long dark streaks, a few lighter ones."""
    v = _s(x * 0.11 + seed * 3.7, y * 0.9 + seed * 5.3)
    return -k if v > 0.66 else (0.3 if v < 0.2 else 0.0)


def vgrain(x, y, seed=0, k=0.7):
    v = _s(x * 0.9 + seed * 5.3, y * 0.11 + seed * 3.7)
    return -k if v > 0.66 else (0.3 if v < 0.2 else 0.0)


def speck(x, y, seed=0, k=0.6):
    """Granular stone: a few darker and lighter grains."""
    v = _h(x * 7 + seed, y * 5 + seed * 3)
    return -k if v > 0.9 else (k * 0.6 if v < 0.06 else 0.0)


def contact(im, x, y):
    """Darkens one pixel to the darkest tone of its own material (a contact seam)."""
    c = im.get(x, y)
    if c[3]:
        k = _RL.get(tuple(c[:3]))
        if k:
            im.p(x, y, RAMP[k[0]][0])


def under(im, x, y):
    """Darkens one pixel a step (shadow cast by a part right above it)."""
    c = im.get(x, y)
    if c[3]:
        k = _RL.get(tuple(c[:3]))
        if k:
            im.p(x, y, RAMP[k[0]][max(0, k[1] - 1)])


def tuft(im, x, y, r='grass', n=3, seed=0):
    """A grass tuft growing up from (x, y): a few blades, lit on the left."""
    for i in range(n):
        hgt = 2 + int(_h(x + i * 3 + seed, y) * 2.5)
        bx_ = x + i - n // 2
        lean = -1 if i < n // 2 else (1 if i > n // 2 else 0)
        for k in range(hgt):
            xx = bx_ + (lean if k >= hgt - 1 and hgt > 2 else 0)
            im.p(xx, y - k, C(r, 3 if k == hgt - 1 else (2 if i <= n // 2 else 1)))


def engrave(im, x0, y0, rows, r):
    """Carved letters/marks: the groove in the shade tone, its lower-right lip catching the light."""
    pts = set()
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch != ' ':
                pts.add((x0 + i, y0 + j))
    for x, y in pts:
        if (x + 1, y + 1) not in pts and im.get(x + 1, y + 1)[3]:
            im.p(x + 1, y + 1, C(r, 3))
    for x, y in pts:
        im.p(x, y, C(r, 0))


def moss(im, x0, y0, w, h, seed=0, dens=0.55, r='leaf'):
    """Moss on stone: clumps (lit top-left pixel) where the noise is high, only on pixels already drawn."""
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            if im.get(x, y)[3] and _s(x * 0.45 + seed, y * 0.6 + seed * 2) > 1 - dens * 0.6:
                up = _s(x * 0.45 + seed, (y - 1) * 0.6 + seed * 2) > 1 - dens * 0.6
                im.p(x, y, C(r, 1 if up else 2) if (x + y) % 3 else C(r, 3 if not up else 2))


def board(im, x0, y0, w, h, r='plank', base=2.2, seed=0, top=1, edge=True):
    """A board seen from the front: lit top arris, grain, darker lower edge and right end."""
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            t = base + hgrain(x, y, seed)
            if y < y0 + top:
                t += 0.8
            if edge and y == y0 + h - 1:
                t -= 0.7
            if x == x0:
                t += 0.3
            if x == x0 + w - 1:
                t -= 0.6
            sh(im, x, y, r, t)


def signpost():
    """A fingerpost: two painted arms pointing left and right, lettered, worn at the edges."""
    W, H = 26, 36
    im = Img(W, H)
    vcyl(im, 12, 8, 3, 27, 'wood', 0.5, 2.9, tex=lambda x, y: vgrain(x, y, 1))
    im.p(13, 6, C('wood', 3)); im.p(12, 7, C('wood', 3)); im.p(13, 7, C('wood', 2)); im.p(14, 7, C('wood', 1))
    glyph = lambda x, y: _h(x * 3, y * 7) > 0.35
    for y0, x0, x1, tip in ((9, 4, 17, -1), (17, 9, 22, 1)):
        rows = (3.3, 2.7, 2.6, 2.5, 1.9, 1.0)
        for j, tr in enumerate(rows):
            y = y0 + j
            for x in range(x0, x1):
                t = tr - (0.3 if x > x1 - 3 else 0) + (0.3 if x < x0 + 2 else 0)
                if (j in (0, 5) or x in (x0, x1 - 1)) and _h(x, y + 9) > 0.72:
                    im.p(x, y, C('plank', 2 if j == 0 else 1))         # paint worn off at the edges
                else:
                    sh(im, x, y, 'cream', t)
            for k in range(3):                                   # the pointed end
                xx = x0 - 1 - k if tip < 0 else x1 + k
                for y in range(y0 + k, y0 + 6 - k):
                    sh(im, xx, y, 'cream', rows[y - y0] - 0.2 * k)
        for i, x in enumerate(range(x0 + 2, x1 - 1)):            # lettering
            if i % 4 == 3:
                continue
            if glyph(x, y0):
                im.p(x, y0 + 2, C('slate', 1))
            if glyph(x + 1, y0 + 3) or not glyph(x, y0):
                im.p(x, y0 + 3, C('slate', 1))
        im.p(13, y0 + 1, C('slate', 3)); im.p(13, y0 + 2, C('slate', 0))    # the nail
        for x in range(12, 15):
            contact(im, x, y0 + 6)
    tuft(im, 11, 34, 'grass', 3, 1); tuft(im, 15, 34, 'grass', 3, 4)
    return selout(im)


def milestone():
    """A milestone: a rounded stone with a carved number, lichen on its face, grass at its foot."""
    W, H = 15, 20
    im = Img(W, H)
    for y in range(3, 18):
        ins = (2, 1, 0)[min(2, y - 3)] if y < 6 else 0
        for x in range(2 + ins, 13 - ins):
            side = x >= 11 - ins
            t = (1.3 if side else 2.9 - (x - 2) * 0.1) + (0.4 if y < 6 else 0) - (0.5 if y > 15 else 0) + speck(x, y, 2)
            if y == 3 + ins and not side:
                t += 0.4
            sh(im, x, y, 'cobble', t)
    engrave(im, 5, 7, ('###', '  #', ' ##', '  #', '###'), 'cobble')
    engrave(im, 4, 13, ('#####',), 'cobble')
    for x, y in ((9, 5), (3, 11), (10, 13)):
        im.p(x, y, C('thatch', 2)); im.p(x + 1, y, C('thatch', 1))
    moss(im, 2, 15, 11, 3, 4, 0.8)
    tuft(im, 2, 18, 'grass', 3, 2); tuft(im, 12, 18, 'grass', 3, 5)
    return selout(im)


def grave(v=0):
    """Headstones: a rounded one, a dark slab with a crack, and a stone cross; each on a plinth, moss and grass."""
    W, H = 16, 20
    im = Img(W, H)
    r = 'rock' if v == 1 else 'cobble'
    for y in range(16, 19):                                     # the plinth
        for x in range(1, 15):
            t = (3.1 if y == 16 else 2.1 - (y - 17) * 0.5) - (0.6 if x == 14 else 0) + (0.3 if x == 1 else 0)
            sh(im, x, y, 'cobble', t + speck(x, y, 9))
    if v == 2:                                                  # a stone cross
        def part(x0, y0, w, h):
            for y in range(y0, y0 + h):
                for x in range(x0, x0 + w):
                    t = 2.8 - (x - x0) * 0.15 + speck(x, y, 3)
                    if x == x0 + w - 1:
                        t = 1.3
                    if y == y0:
                        t += 0.6
                    sh(im, x, y, r, t)
        part(6, 1, 4, 15)
        part(2, 5, 12, 4)
        for x in range(6, 10):
            contact(im, x, 9)
        for x in (2, 3, 4, 5, 10, 11, 12):
            under(im, x, 8)
        engrave(im, 7, 11, ('#', '#'), r)
    else:
        for y in range(2, 16):
            if v == 0 and y < 6:
                ins = (3, 1, 1, 0)[y - 2]
            elif v == 1 and y < 3:
                ins = 1
            else:
                ins = 0
            for x in range(3 + ins, 13 - ins):
                side = x >= 11 - (ins if y < 6 else 0)
                t = (1.2 if side else 2.9 - (x - 3) * 0.12) + speck(x, y, v * 5, 0.7 if v == 1 else 0.6)
                if y == 2 + (0 if v else 0) or (v == 0 and y < 6 and x - (3 + ins) < 1):
                    t += 0.5
                sh(im, x, y, r, t)
        if v == 0:
            engrave(im, 6, 5, (' # ', '###', ' # ', ' # '), r)
            engrave(im, 5, 11, ('####',), r); engrave(im, 5, 13, ('## #',), r)
        else:
            engrave(im, 5, 5, ('#####',), r); engrave(im, 5, 7, ('### #',), r); engrave(im, 6, 9, ('###',), r)
            for x, y in ((10, 2), (10, 3), (9, 4), (9, 5), (10, 6), (10, 7)):      # an old crack
                im.p(x, y, C(r, 0)); im.p(x + 1, y, C(r, 2))
        moss(im, 3, 2, 10, 3, 7 + v, 0.6)
        for x in range(3, 13):
            contact(im, x, 16)
    moss(im, 1, 17, 14, 2, 3 + v, 0.7)
    tuft(im, 2, 18, 'grass', 3, v); tuft(im, 13, 18, 'grass', 3, v + 3)
    return selout(im)


def lowwall(end=False):
    """A dry-stone wall, one tile long and seamless in a row: rounded coping stones, three courses, moss."""
    W, H = 16, 16
    im = Img(W, H)
    cope = ((0, 5), (5, 6), (11, 5))
    for x0, w in cope:                                          # coping: lit top face, rounded front
        for y in range(3, 7):
            for x in range(x0, x0 + w):
                e = min(x - x0, x0 + w - 1 - x)
                if y == 3 and e == 0:
                    continue
                t = (3.3 if y == 3 else 2.9 if y == 4 else 2.1 if y == 5 else 1.4) - (0.6 if x == x0 + w - 1 else 0) + (0.3 if x == x0 else 0)
                sh(im, x, y, 'cobble', t + speck(x, y, 2, 0.4))
    joints = ((7, 10, (3, 9, 14)), (10, 13, (0, 6, 12)), (13, 15, (4, 10)))
    for y0, y1, js in joints:
        for y in range(y0, y1):
            for x in range(W):
                if x in js:
                    im.p(x, y, C('cobble', 0) if y > y0 or x % 2 else C('rock', 1))
                    continue
                left = max([j for j in js if j < x] or [min(js) - W])
                right = min([j for j in js if j > x] or [max(js) + W])
                base = 2.0 + 0.6 * _h(left + 31, y0)
                t = base + (0.7 if y == y0 else 0) - (0.6 if y == y1 - 1 else 0) - (0.5 if x == right - 1 else 0) + (0.3 if x == left + 1 else 0)
                sh(im, x, y, 'cobble', t + speck(x, y, 5, 0.4))
    for x in range(W):
        contact(im, x, 7)
    for x0, w in ((1, 3), (9, 3)):                               # moss cushions on the coping and in a few joints
        for x in range(x0, x0 + w):
            top = 3 if im.get(x, 3)[3] else 4
            im.p(x, top, C('leaf', 3 if x < x0 + w - 1 else 2))
            im.p(x, top + 1, C('leaf', 2 if x < x0 + w - 1 else 1))
        im.p(x0 + w // 2, 5, C('leaf', 1))
    for x, y in ((6, 9), (11, 12), (1, 14), (2, 14)):
        im.p(x, y, C('leaf', 1))
    return selout(im)


def beehive():
    """A straw skep on a stand: coiled straw rings, bound, a dark entrance, the plank bench under it."""
    W, H = 18, 24
    im = Img(W, H)
    for x in (3, 4, 13, 14):                                    # the stand
        for y in range(19, 23):
            sh(im, x, y, 'wood', (2.6 if x in (3, 13) else 1.3) - (0.4 if y == 19 else 0))
    for y in range(17, 20):
        for x in range(1, 17):
            t = (3.1 if y == 17 else 2.2 if y == 18 else 1.4) + hgrain(x, y, 4, 0.5) - (0.5 if x == 16 else 0)
            sh(im, x, y, 'plank', t)
    cx = 9.0
    for y in range(3, 17):
        f = (16.5 - y) / 14.0
        hw = 7.4 * math.sqrt(max(0.0, 1 - f ** 2.4))
        band = (16 - y) // 2
        row = (16 - y) % 2
        for x in range(int(cx - hw + 0.5), int(cx + hw + 0.5)):
            u = (x + 0.5 - cx) / max(1.0, hw)
            nz = math.sqrt(max(0.0, 1 - u * u))
            t = 0.4 + 2.6 * _cl((-0.6 * u + 0.75 * nz + 0.5 + f * 0.4) / 1.6)
            t += 0.3 if row == 1 else -0.4
            if row == 0 and (x + band * 2) % 4 == 0:
                t = 0.0                                          # the binding round each coil
            sh(im, x, y, 'thatch', t)
    for x in range(int(cx) - 1, int(cx) + 1):
        im.p(x, 2, C('thatch', 3 if x < cx - 0.5 else 2))
    for (x, y) in ((7, 15), (8, 15), (9, 15), (10, 15), (8, 14), (9, 14)):
        im.p(x, y, C('dark', 0 if y == 15 else 1))
    im.p(8, 16, C('thatch', 1)); im.p(9, 16, C('thatch', 1))
    for x in range(2, 16):
        contact(im, x, 17) if im.get(x, 16)[3] else None
    return selout(im)


def scarecrow():
    """A scarecrow: patched coat on a crossbar, straw at the cuffs, a sack head with stitched face, straw hat."""
    W, H = 24, 37
    im = Img(W, H)
    vcyl(im, 11, 14, 2, 21, 'wood', 0.6, 2.8, tex=lambda x, y: vgrain(x, y, 2))
    for x in range(2, 22):                                      # the crossbar
        im.p(x, 13, C('wood', 3)); im.p(x, 14, C('wood', 1 if x % 5 else 0))
    for x in range(3, 21):                                      # sleeves and coat
        for y in range(12, 16):
            if 8 <= x <= 15:
                continue
            crease = (x % 3 == 0)
            t = (2.9 if y == 12 else 2.3 if y < 15 else 1.4) - (0.8 if crease and y > 12 else 0)
            sh(im, x, y, 'blue', t)
    for y in range(12, 26):
        hw = 4 + (1 if y > 18 else 0)
        for x in range(12 - hw, 12 + hw):
            u = (x + 0.5 - 12) / hw
            t = 2.6 - u * 1.0 - (0.4 if y > 22 else 0)
            if x in (10, 14) and y > 15:
                t -= 0.9                                         # folds
            if x in (9, 13) and y > 15:
                t += 0.4
            if x == 12:
                t = 1.0                                          # the opening
            sh(im, x, y, 'blue', t)
    for x in range(13, 16):                                     # a red patch, stitched
        for y in range(19, 22):
            sh(im, x, y, 'red', 2.6 if (x + y) % 2 else 2.0)
    for y in (19, 21):
        im.p(12, y, C('cream', 2))
    for y in (15, 18, 21):
        im.p(11, y, C('gold', 1))
    for x in range(8, 17):                                      # straw at the hem
        for k in range(1 + int(_h(x, 3) * 3)):
            im.p(x, 26 + k, C('thatch', 3 - k if (x + k) % 2 else 2 - k // 2))
    for x0, d in ((2, -1), (21, 1)):                            # straw at the cuffs
        for i, y in enumerate((12, 13, 14, 15, 16)):
            im.p(x0 + (d if i % 2 else 0), y, C('thatch', 3 if i < 2 else 2))
        im.p(x0 - d * 0, 17, C('thatch', 1))
    ball(im, 12, 8.5, 4.2, 4.2, 'cream', 0.6, 3.2, tex=lambda x, y, dx, dy: 0.25 if (x + y) % 2 else -0.25)   # the sack head
    im.p(10, 8, C('dark', 1)); im.p(14, 8, C('dark', 1)); im.p(10, 7, C('cream', 3))
    for x, y in ((9, 10), (10, 11), (11, 10), (12, 11), (13, 10), (14, 11)):
        im.p(x, y, C('wood', 1))
    for x in range(9, 16):                                      # the twine at the neck
        im.p(x, 12, C('thatch', 1 if x % 2 else 2))
    for x in range(5, 20):                                      # the hat: brim and crown with a red band
        im.p(x, 5, C('thatch', 3 if x < 13 else 2)); im.p(x, 6, C('thatch', 1 if (x + 1) % 3 else 0))
    for y in range(1, 5):
        for x in range(8, 16):
            sh(im, x, y, 'thatch', 3.0 - (x - 8) * 0.25 - (0.5 if (x + y) % 3 == 0 else 0))
    for x in range(8, 16):
        im.p(x, 4, C('red', 2 if x < 12 else 1))
    tuft(im, 9, 35, 'grass', 3, 3); tuft(im, 14, 35, 'grass', 3, 6)
    return selout(im)


def crop(kind='corn'):
    """One tile of a planted row (flat: walked over). Drawn bold and outlined, so a field reads as rows of plants from afar."""
    if kind == 'corn':
        im = Img(18, 22)
        for i in range(3):
            x = 1 + i * 6
            top = 3 + (i % 2)
            for y in range(top, 21):                             # stalk with nodes
                im.p(x + 1, y, C('leaf', 3 if y % 4 == 0 else 2))
                im.p(x + 2, y, C('leaf', 1 if y % 4 else 2))
            for y0, sd in ((top + 3, -1), (top + 6, 1), (top + 9, -1), (top + 12, 1), (top + 14, -1)):
                for k in range(4):
                    xx = x + 1 + (0 if sd < 0 else 1) + sd * (k + 1)
                    yy = y0 + (k + 1) // 2 - 1
                    im.p(xx, yy, C('leaf', 3 if k < 2 else 2))
                    im.p(xx, yy + 1, C('leaf', 1 if k < 3 else 0))
            for k, (dx, dy) in enumerate(((1, -1), (2, -2), (0, -2), (3, -1), (1, -3))):   # tassel
                im.p(x + 1 + dx - 1, top + dy, C('thatch', 3 if k % 2 else 2))
            cx = x + (3 if i % 2 == 0 else 0)                    # a cob in its husk
            for y in range(top + 7, top + 11):
                im.p(cx, y, C('palm', 3 if y < top + 9 else 2))
                im.p(cx + (1 if i % 2 == 0 else -1), y, C('sand', 3 if y % 2 else 2) if y < top + 10 else C('palm', 1))
            im.p(cx, top + 6, C('thatch', 3))
    elif kind == 'cabbage':
        im = Img(18, 14)
        for i in range(3):
            cx = 3.4 + i * 5.6
            ball(im, cx, 9.4, 3.7, 2.9, 'leaf', 0.2, 2.6, wob=0.4, seed=i,
                 tex=lambda x, y, dx, dy: -0.9 if abs(math.atan2(dy, dx) * 2.0 - round(math.atan2(dy, dx) * 2.0)) < 0.12 else 0)
            ball(im, cx - 0.2, 7.6, 2.8, 2.7, 'palm', 0.7, 3.4, gloss=0.03,
                 tex=lambda x, y, dx, dy: -1.1 if abs(dx - 0.35 * dy - 0.15) < 0.16 and dy > -0.5 else 0)
            for x in range(int(cx) - 2, int(cx) + 3):
                contact(im, x, 10) if abs(x + 0.5 - cx) < 2.2 else None
    else:                                                       # vines on short stakes, a wire along them
        im = Img(18, 17)
        for i in range(3):
            x = 2 + i * 6
            for y in range(2, 15):
                im.p(x + 1, y, C('wood', 2 if y % 3 else 3)); im.p(x + 2, y, C('wood', 1))
        for x in range(1, 17):
            if im.get(x, 4)[3] == 0:
                im.p(x, 4, C('slate', 3 if x % 2 else 2))
        for i in range(3):
            x = 2 + i * 6
            for lx, ly in ((x - 1, 5), (x + 3, 4), (x + 1, 7), (x - 1, 9), (x + 3, 9), (x + 1, 11)):
                for dx, dy, c in ((0, -1, 3), (-1, 0, 3), (0, 0, 2), (1, 0, 2), (0, 1, 1), (1, 1, 1), (1, -1, 2)):
                    im.p(lx + dx, ly + dy, C('leaf', c))
            gx, gy = x + (3 if i % 2 else 0), 10
            for dy, row in enumerate((3, 2, 2, 1)):              # a bunch of grapes
                for k in range(row):
                    xx = gx + k - row // 2 + (dy % 2) * 0
                    yy = gy + dy
                    im.p(xx, yy, C('purple', 3 if (k == 0 and dy < 2) else 2 if (xx + yy) % 2 else 1))
            im.p(gx + 1, gy + 3, C('purple', 0))
    return selout(im)


def banana():
    """A banana plant: a smooth streaked pseudo-stem, long paddle leaves arching out (pale midribs, torn edges, the
    shaded half darker), a dead leaf hanging down the stem, a hand of fruit with the red flower bud below."""
    W, H = 36, 46
    im = Img(W, H)
    cx, cy = 18.0, 14.5
    # (angle from upright, length, half width, droop, back): back leaves first and darker
    leaves = ((-0.2, 14, 2.5, 0.45, 1), (0.3, 14, 2.5, 0.45, 1), (-1.3, 17, 2.7, 0.8, 0), (1.3, 17, 2.7, 0.8, 0),
              (-0.7, 17, 2.9, 0.7, 0), (0.75, 17, 2.9, 0.7, 0))
    for k, (a, ln, wd, droop, back) in enumerate(leaves):
        steps = int(ln * 4)
        for si in range(steps + 1):
            s = si / float(steps)
            px_ = cx + math.sin(a) * ln * s
            py_ = cy - math.cos(a) * ln * s + droop * ln * s * s
            tx, ty = math.sin(a), -math.cos(a) + 2 * droop * s
            tl = math.hypot(tx, ty)
            nx, ny = -ty / tl, tx / tl
            if ny > 0 or (abs(ny) < 1e-6 and nx > 0):
                nx, ny = -nx, -ny                                 # n points to the upper (sunny) side
            if s < 0.16:
                w = 0.5
            else:
                q = (s - 0.16) / 0.84
                w = wd * math.sqrt(max(0.0, 1 - ((q - 0.45) / 0.55) ** 2)) + 0.2
            strip = (s * ln / 2.6 + k * 0.3) % 1.0
            j = -w
            while j <= w + 0.01:
                if s > 0.35 and strip < 0.14 and abs(j) > 0.45 * w:
                    j += 0.4
                    continue                                      # torn into strips
                x, y = int(math.floor(px_ + nx * j)), int(math.floor(py_ + ny * j))
                if abs(j) < 0.45:
                    t = 3.4 if s > 0.16 else 1.8                  # midrib
                elif j > 0:
                    t = 2.4 - 0.3 * (j / w) - (0.7 if strip > 0.86 else 0)
                else:
                    t = 1.5 - 0.4 * (-j / w) + (0.5 if strip < 0.25 else 0)
                    if j < -w + 0.5:
                        t = 0.0                                   # the lower rim, so the leaves part
                t -= 0.8 * back
                sh(im, x, y, 'palm', t)
                j += 0.4
    for y in range(15, 44):                                     # the pseudo-stem: smooth, streaked, dry sheaths below
        hw = 2.2 + (0.6 if y > 39 else 0)
        for x in range(int(cx - hw), int(cx + hw) + 1):
            u = (x + 0.5 - cx) / (hw + 0.5)
            t = 0.6 + 2.6 * _cl((-0.62 * u + 0.78 * math.sqrt(max(0.0, 1 - u * u)) + 0.5) / 1.55)
            t += vgrain(x, y, 9, 0.6)
            if y > 32 and _s(x * 0.9, y * 0.2) > 0.5:
                sh(im, x, y, 'thatch', t - 0.9)
            else:
                sh(im, x, y, 'palm', t - 0.3)
    for y in range(17, 29):                                     # a dead leaf hanging down the stem
        x0 = 13 + (y - 17) // 6
        for x in range(x0, x0 + 3):
            t = 2.6 - (x - x0) * 0.8 - (0.9 if (y + x) % 4 == 0 else 0)
            sh(im, x, y, 'thatch', t)
    for x in range(int(cx) - 2, int(cx) + 3):
        contact(im, x, 15)
    for i, (x, y) in enumerate(((20, 17), (21, 18), (22, 19), (23, 20), (24, 21), (24, 22))):   # the fruit stalk
        im.p(x, y, C('palm', 2)); im.p(x, y + 1, C('palm', 0))
    for tier, (ty, x0, n) in enumerate(((22, 21, 3), (25, 21, 3), (28, 22, 2))):
        for x in range(x0, x0 + 2 * n - 1):
            for d in range(3):
                im.p(x, ty + d, C('palm', 0))
        for f in range(n):                                       # fingers curving up, lit tips, dark gaps
            fx = x0 + 2 * f
            for d in range(3):
                im.p(fx, ty + d, C('thatch', (3 if d == 0 else 2) if f < n - 1 else (2 if d == 0 else 1)))
            im.p(fx + (1 if f < n - 1 else 0), ty - 1 + (1 if f == n - 1 else 0), C('thatch', 2)) if f < n - 1 else None
    for y in range(32, 34):
        im.p(24, y, C('palm', 1))
    ball(im, 24.5, 36.0, 1.8, 2.6, 'red', 0.3, 3.0)
    for x in range(int(cx) - 6, int(cx) + 7):                   # dry leaves at the foot
        if _h(x, 44) > 0.4 and not im.get(x, 44)[3]:
            im.p(x, 44, C('thatch', 1 if x > cx else 2))
    return selout(im)


def wreck():
    """A fishing boat thrown up on the rocks long ago: the hull on its side, planks sprung, the mast gone to a stump."""
    W, H = 76, 41
    im = Img(W, H)
    topf = lambda x: 16 - 9 * math.sin(PI * (x - 4) / 68.0) ** 0.7 + (3 if (x - 4) / 68.0 > 0.8 else 0)
    botf = lambda x: 31 + 5 * math.sin(PI * (x - 4) / 68.0) - (2 if (x - 4) / 68.0 < 0.1 else 0)
    O.box(im, 24, 0, 3, 13, 'wood', 1.8, tex=lambda u, v: vgrain(u + 24, v, 3))   # mast stump
    im.p(24, 0, C('wood', 3)); im.px[26, 0] = (0, 0, 0, 0); im.px[25, 0] = (0, 0, 0, 0)     # broken off
    im.p(23, 2, C('wood', 1)); im.p(27, 4, C('wood', 1))
    for x in range(4, 72):
        top, bot = topf(x), botf(x)
        for y in range(int(top), int(bot)):
            f = (y - top) / max(1.0, bot - top)
            hole = (30 < x < 44 and 20 < y < 29 and _h(x // 3, y // 3) > 0.25) or (52 < x < 60 and y > 25 and _h(x // 2, y // 2) > 0.5)
            if hole:
                if (x % 6 == 0):
                    im.p(x, y, C('wood', 2))                  # ribs showing through
                elif x % 6 == 1:
                    im.p(x, y, C('wood', 1))
                else:
                    im.p(x, y, C('dark', 1 if y > 23 else 2))
                continue
            st = int(y - top) // 4
            ry = int(y - top) % 4
            t = 3.2 - f * 2.4 + (0.6 if ry == 0 else 0) + hgrain(x, y, st, 0.5)
            if ry == 3 or (x + st * 17) % 31 == 0:
                t = 0.1                                          # plank seams and butts
            if _s(x * 0.1, y * 0.25) > 0.74 and f < 0.6 and ry != 3:
                sh(im, x, y, 'plaza', t - 0.4)                   # sun-bleached patches
            elif y > bot - 3 and _s(x * 0.5, 9) > 0.35:
                sh(im, x, y, 'teal', 1.6 - (y - bot + 3) * 0.4)    # weed at the waterline
            else:
                sh(im, x, y, 'plank' if y - top > 3 else 'wood', t)
            if bot - 7 < y < bot - 2 and _h(x * 3, y * 5) > 0.975 and ry != 3:
                im.p(x, y, C('white', 2)); im.p(x + 1, y, C('white', 0))   # barnacles
        for y in range(int(top), int(top) + 2):                # the painted gunwale, peeling
            if _h(x, 3) > 0.2:
                im.p(x, y, C('teal', 3 if y == int(top) else 1))
    for x0, y0 in ((33, 20), (40, 21), (55, 25)):               # sprung planks
        for i in range(5):
            im.p(x0 + i, y0 - i // 2, C('plank', 3)); im.p(x0 + i, y0 - i // 2 + 1, C('wood', 1))
    for cx_, cy_, rx, ry in ((9, 37, 6, 3), (40, 38.5, 8, 2.5), (66, 37, 6, 3.2), (24, 38.5, 4, 2)):
        ball(im, cx_, cy_, rx, ry, 'rock', 0.6, 3.3)
    return selout(im)


def crane():
    """The quay's hand crane: a squared post on a stone footing, braced jib, winch drum with rope, chain and hook."""
    W, H = 34, 48
    im = Img(W, H)
    for y in range(40, 47):                                     # stone footing
        for x in range(3, 18):
            j = (y > 41 and (x + (y // 3) * 4) % 7 == 0) or y == 44
            t = (3.1 if y == 40 else 2.6 if y == 41 else 2.0 - (0.3 if y > 44 else 0)) - (0.6 if x == 17 else 0) - (1.2 if j else 0)
            sh(im, x, y, 'cobble', t + speck(x, y, 6, 0.4))
    for x in range(8, 13):                                      # the post: lit face and shaded face
        for y in range(6, 40):
            t = (2.9, 2.5, 2.3, 1.3, 0.9)[x - 8] + vgrain(x, y, 6, 0.5)
            sh(im, x, y, 'wood', t)
    for x in range(8, 13):
        contact(im, x, 40)
    for i in range(20):                                         # the jib
        x = 12 + i
        yt = 8 - (i * 5) // 19
        im.p(x, yt, C('wood', 3)); sh(im, x, yt + 1, 'wood', 2.2 + hgrain(x, 0, 7)); im.p(x, yt + 2, C('wood', 1))
    for i in range(16):                                         # the brace
        x, y = 12 + i * 14 // 16, 27 - i * 19 // 16
        im.p(x, y, C('wood', 2)); im.p(x + 1, y, C('wood', 1)); im.p(x, y - 1, C('wood', 3)) if i % 3 == 0 else None
    for y in (11, 35):                                          # iron bands with rivets
        for x in range(7, 14):
            im.p(x, y, C('slate', 3 if x < 10 else 2)); im.p(x, y + 1, C('slate', 1))
        im.p(9, y, C('white', 3)); im.p(9, y + 1, C('slate', 0))
    ball(im, 31.5, 4.5, 2.0, 2.0, 'slate', 0.6, 3.3, gloss=0.15)   # sheave at the tip
    for i in range(18):                                         # rope from the drum to the sheave
        im.p(14 + i, 19 - (i * 13) // 18, C('thatch', 1 if i % 2 else 2))
    for y in range(18, 24):                                     # winch drum with rope coils
        for x in range(6, 15):
            v = (y - 18) / 5.0
            t = 3.0 - v * 2.0 + (0.4 if (x + y) % 3 == 0 else -0.2)
            sh(im, x, y, 'thatch' if 7 <= x <= 13 else 'slate', t)
    for x, y in ((15, 21), (16, 22), (17, 23), (17, 24)):
        im.p(x, y, C('slate', 2))
    im.p(18, 24, C('wood', 3)); im.p(18, 25, C('wood', 1))
    for y in range(7, 27):                                      # the chain
        if y % 3 == 0:
            im.p(30, y, C('slate', 2)); im.p(32, y, C('slate', 0))
        else:
            im.p(31, y, C('slate', 3 if y % 3 == 1 else 1))
    for x, y, c in ((31, 27, 3), (31, 28, 2), (32, 29, 2), (32, 30, 1), (31, 31, 1), (30, 31, 1), (29, 30, 2), (29, 29, 3)):
        im.p(x, y, C('slate', c))
    tuft(im, 4, 46, 'grass', 3, 7)
    return selout(im)


def buoy():
    """A channel buoy afloat: red and white bands, a cage with its lamp, rivets and rust, a ripple round it."""
    W, H = 16, 24
    im = Img(W, H)
    cx = 8.0
    for y in range(9, 21):
        if y < 15:
            hw = 3.0 + (y - 9) * 0.55
        else:
            hw = 6.2 * math.sqrt(max(0.0, 1 - ((y - 15) / 6.5) ** 2))
        for x in range(int(cx - hw + 0.5), int(cx + hw + 0.5)):
            u = (x + 0.5 - cx) / max(1.0, hw)
            nz = math.sqrt(max(0.0, 1 - u * u))
            t = 0.6 + 2.7 * _cl((-0.62 * u + 0.78 * nz + 0.45 - (y - 15) * 0.05) / 1.55)
            r = 'white' if 12 <= y <= 13 else 'red'
            if r == 'red' and y > 15 and _h(x, 3) > 0.75:
                r, t = 'brick', t - 0.8                          # rust streaks
            if x == int(cx - hw * 0.45) and y in (10, 11, 16, 17):
                t = 3.6                                          # gloss
            sh(im, x, y, r, t)
        if y in (14, 19):
            for x in range(int(cx - hw + 1.5), int(cx + hw - 0.5), 3):
                im.p(x, y, C('red', 3)); im.p(x + 1, y, C('red', 0))   # rivets
    for x in range(5, 11):
        contact(im, x, 14) if x % 2 else None
    for x in (5, 10):                                           # the cage and its lamp
        for y in range(3, 9):
            im.p(x, y, C('slate', 3 if x == 5 else 1))
    for x in range(5, 11):
        im.p(x, 6, C('slate', 2))
    for x, y, c in ((7, 2, 3), (8, 2, 2), (7, 3, 3), (8, 3, 2), (7, 4, 2), (8, 4, 1)):
        im.p(x, y, C('yellow', c))
    im.p(7, 1, C('slate', 2)); im.p(8, 1, C('slate', 1))
    for x in range(1, 15):                                      # ripple ring
        if im.get(x, 21)[3] == 0:
            im.p(x, 21, C('foam', 1) if x % 3 else C('sea', 3))
        if 3 <= x <= 12:
            im.p(x, 22, C('sea', 3 if x % 2 else 2))
    for x in range(3, 13):
        if im.get(x, 20)[3]:
            im.p(x, 20, C('sea', 2 if x % 2 else 3))
    return selout(im)


def bollard():
    """A cast-iron mooring bollard: a flared cap, two turns of rope, rust at the foot."""
    W, H = 14, 16
    im = Img(W, H)
    for y in range(12, 15):                                     # foot flange
        for x in range(2, 12):
            t = (3.0 if y == 12 else 1.9 if y == 13 else 1.2) + (0.3 if x == 2 else 0) - (0.6 if x == 11 else 0)
            sh(im, x, y, 'slate', t)
    vcyl(im, 4, 5, 6, 7, 'slate', 0.5, 3.1, gloss=True)
    for y in range(2, 6):                                       # the cap: lit top face, rounded front
        for x in range(2, 12):
            if y == 2 and x in (2, 11):
                continue
            u = (x + 0.5 - 7) / 5.0
            if y < 4:
                t = 3.2 - (u + 1) * 0.7
            else:
                t = 2.6 - (u + 1) * 1.0 - (0.5 if y == 5 else 0)
            sh(im, x, y, 'slate', t)
    im.p(4, 2, C('white', 3)); im.p(5, 3, C('slate', 3))
    for x in range(4, 10):
        contact(im, x, 6)
    for y in (7, 8, 9):                                         # rope turns
        for x in range(3, 11):
            if y == 9 and x > 8:
                continue
            im.p(x, y, C('thatch', 3 if (x + y) % 3 == 0 else 2 if (x + y) % 3 == 1 else 1) if x < 9 else C('thatch', 1 if (x + y) % 2 else 0))
    for x, y in ((5, 11), (8, 10), (9, 11), (3, 13), (10, 12)):
        im.p(x, y, C('brick', 1))
    return selout(im)


def fishrack():
    """Split fish drying on a pole frame: forked posts, two rails, a double row of fish hung by the tail."""
    W, H = 34, 32
    im = Img(W, H)
    for x0 in (3, 29):
        vcyl(im, x0, 5, 2, 26, 'wood', 0.6, 2.9, tex=lambda x, y: vgrain(x, y, 8))
        im.p(x0 - 1, 3, C('wood', 3)); im.p(x0 - 1, 4, C('wood', 2)); im.p(x0 + 2, 3, C('wood', 2)); im.p(x0 + 2, 4, C('wood', 1))
    for y0 in (4, 17):                                          # rails
        for x in range(1, 33):
            im.p(x, y0, C('wood', 3 if y0 == 4 else 2)); im.p(x, y0 + 1, C('wood', 1 if x % 7 else 0))
        for x0 in (3, 29):                                      # lashings
            im.p(x0, y0 - 1, C('thatch', 2)); im.p(x0 + 1, y0 + 2, C('thatch', 1)); im.p(x0, y0 + 2, C('thatch', 2))

    def fish(x, y0, ln):
        """A split fish hung by the tail: forked tail, silvery skin at the edges, pale flesh, the head below."""
        im.p(x, y0 + 1, C('thatch', 1))                        # twine
        im.p(x - 1, y0 + 2, C('slate', 3)); im.p(x + 1, y0 + 2, C('slate', 1)); im.p(x, y0 + 3, C('slate', 2))
        for k in range(ln):
            y = y0 + 4 + k
            if k == 0:
                im.p(x, y, C('white', 1))
                continue
            im.p(x - 1, y, C('white', 3 if k < ln - 2 else 2))
            im.p(x, y, C('cream', 3 if k % 3 else 2) if k < ln - 2 else C('white', 1))
            im.p(x + 1, y, C('slate', 2 if k < ln - 2 else 1))
        im.p(x, y0 + 4 + ln, C('slate', 1))
        im.p(x - 1, y0 + 2 + ln, C('dark', 1))                     # the eye
    for i, x in enumerate(range(7, 28, 4)):
        fish(x, 5, 7 + (i % 3))
    for i, x in enumerate(range(9, 27, 4)):
        fish(x, 18, 6 + (i % 2))
    tuft(im, 4, 30, 'grass', 3, 1); tuft(im, 30, 30, 'grass', 3, 2)
    return selout(im)


def picnic():
    """A picnic table seen from above and in front: planked top, A-frame legs, a bench either side."""
    W, H = 34, 24
    im = Img(W, H)
    for y in (3, 4):                                            # the far bench, mostly behind the table
        for x in range(4, 30):
            sh(im, x, y, 'plank', (3.0 if y == 3 else 1.6) + hgrain(x, y, 2, 0.4))
    for x0 in (6, 26):                                          # A-frame legs under the top
        for y in range(13, 22):
            x = x0 + ((-(y - 13) // 3) if x0 < 16 else ((y - 13) // 3))
            im.p(x, y, C('wood', 2)); im.p(x + 1, y, C('wood', 1))
    for y in range(5, 13):                                      # the top: three boards along the table, a front edge
        for x in range(2, 32):
            if y < 11:
                seam = y in (7, 9)
                t = (3.2 if y == 5 else 2.95 - (y - 6) * 0.11) - (0.9 if seam else 0) + hgrain(x, y, 5, 0.5) - (0.4 if x == 31 else 0) + (0.3 if x == 2 else 0)
            else:
                t = 1.9 if y == 11 else 1.2
                t -= 0.6 if x == 31 else 0
            sh(im, x, y, 'plank', t)
    for x in range(8, 30, 9):                                   # butt joints and nails on the top
        im.p(x, 6, C('plank', 1)); im.p(x, 8, C('plank', 1)); im.p(x - 1, 6, C('slate', 2))
    for x in range(1, 33):                                      # the near bench
        for y in range(15, 19):
            t = (3.1 if y == 15 else 2.7 if y == 16 else 1.8 if y == 17 else 1.1) + hgrain(x, y, 9, 0.4) - (0.5 if x == 32 else 0)
            sh(im, x, y, 'plank', t)
    for x0 in (4, 28):
        for y in range(19, 23):
            im.p(x0, y, C('wood', 2)); im.p(x0 + 1, y, C('wood', 1))
    for x in range(2, 32):
        under(im, x, 13) if im.get(x, 13)[3] else None
    return selout(im)


def scope():
    """A coin telescope on a post at a lookout: teal-painted tube with brass rims, coin box, footing."""
    W, H = 18, 30
    im = Img(W, H)
    for y in range(26, 29):                                     # footing
        for x in range(3, 15):
            sh(im, x, y, 'cobble', (3.0 if y == 26 else 2.0 if y == 27 else 1.4) - (0.6 if x == 14 else 0) + speck(x, y, 4, 0.4))
    vcyl(im, 7, 12, 4, 14, 'teal', 0.4, 3.0, gloss=True)
    for x in range(7, 11):
        contact(im, x, 26)
    for y in range(15, 20):                                     # coin box with slot and label
        for x in range(6, 12):
            t = (3.1 if y == 15 else 2.3) - (1.0 if x == 11 else 0) + (0.4 if x == 6 else 0)
            sh(im, x, y, 'teal', t)
    im.p(8, 16, C('dark', 1)); im.p(9, 16, C('dark', 1))
    for x in (7, 8, 9):
        im.p(x, 18, C('cream', 3 if x < 9 else 2))
    for x, y in ((7, 10), (7, 11), (10, 10), (10, 11), (8, 12), (9, 12)):   # yoke
        im.p(x, y, C('slate', 3 if x < 9 else 1))
    for x in range(3, 16):                                      # the tube, rising to the left
        dy = (16 - x) // 6
        for k in range(5):
            y = 5 + k + dy - (1 if x < 6 else 0)
            t = (3.0, 2.7, 2.1, 1.4, 0.8)[k]
            if x in (6, 13):
                im.p(x, y, C('gold', 1 if k < 2 else 0) if k else C('sand', 3))
            else:
                sh(im, x, y, 'teal', t)
    for k in range(7):                                          # the objective, brass rim and lens
        y = 3 + k
        im.p(2, y + 1, C('gold', 1 if k < 3 else 0))
        im.p(1, y + 1, C('blue', 1 if k > 1 else 2) if 0 < k < 6 else C('gold', 0))
    im.p(1, 5, C('white', 3))
    for y in (7, 8, 9):                                         # eyepiece
        im.p(16, y, C('dark', 2 if y == 7 else 1))
    return selout(im)


def cairn():
    """A cairn: flat stones stacked, each resting on the one below with a dark seam, lichen and moss."""
    W, H = 20, 25
    im = Img(W, H)
    stones = ((10, 20.0, 8.6, 3.6, 'cobble'), (9.2, 15.0, 6.9, 2.9, 'rock'), (11.0, 10.9, 5.6, 2.5, 'cobble'),
              (9.4, 7.2, 4.4, 2.1, 'plaza'), (10.6, 4.2, 3.0, 1.8, 'rock'), (10.2, 1.8, 1.5, 1.4, 'cobble'))
    for i, (cx, cy, rx, ry, r) in enumerate(stones):
        if i:
            for x in range(int(cx - rx), int(cx + rx) + 1):
                contact(im, x, int(cy + ry * 0.9) + 1)
        ball(im, cx, cy, rx, ry, r, 0.5 if r != 'rock' else 0.8, 3.3, tex=lambda x, y, dx, dy, i=i: speck(x, y, i, 0.5),
             wob=0.35, tilt=(0.12, -0.15, 0.1, -0.12, 0.15, 0)[i], seed=i + 2)
    for x, y in ((5, 18), (12, 13), (8, 9), (14, 19)):
        im.p(x, y, C('thatch', 2)); im.p(x + 1, y, C('cream', 1))
    moss(im, 1, 21, 18, 3, 8, 0.8)
    tuft(im, 2, 23, 'grass', 3, 3); tuft(im, 17, 23, 'grass', 3, 5)
    return selout(im)


def woodpile():
    """Split logs stacked end on: bark rims, pale end grain with rings and a check, dark gaps behind."""
    W, H = 32, 23
    im = Img(W, H)
    rows = ((19.0, 6, 3.5), (14.0, 5, 6.0), (9.0, 4, 8.5), (4.0, 3, 11.0))
    for cy, n, x0 in rows:                                      # the dark interior behind the logs
        for y in range(int(cy - 2), int(cy + 3)):
            for x in range(int(x0 - 1), int(x0 + (n - 1) * 5 + 2)):
                im.p(x, y, C('dark', 1 if (x + y) % 2 else 2))
    for ri, (cy, n, x0) in enumerate(rows):
        for i in range(n):
            cx = x0 + i * 5 + 0.5
            rr = 2.7 + 0.25 * _h(i, ri)
            for y in range(int(cy - rr) - 1, int(cy + rr) + 2):
                for x in range(int(cx - rr) - 1, int(cx + rr) + 2):
                    dx, dy = (x + 0.5 - cx) / rr, (y + 0.5 - cy) / rr
                    d = math.sqrt(dx * dx + dy * dy)
                    if d > 1.0:
                        continue
                    lit = -(dx + dy) * 0.5
                    if d > 0.72:
                        sh(im, x, y, 'wood', 1.4 + lit * 1.8)
                    elif abs(d - 0.42) < 0.12:
                        im.p(x, y, C('plank', 2))
                    elif d < 0.15:
                        im.p(x, y, C('plank', 1))
                    else:
                        sh(im, x, y, 'cream' if lit > 0 else 'plank', 2.4 + lit * 1.2 if lit > 0 else 3.0 + lit)
            if _h(i, ri + 5) > 0.5:                              # a check in the end
                im.p(int(cx) + 1, int(cy) + 1, C('plank', 0))
    return selout(im)


def trough():
    """A wooden water trough: planked sides bound with iron, water inside catching the light, short legs."""
    W, H = 32, 18
    im = Img(W, H)
    for x in (4, 5, 26, 27):                                    # legs
        for y in range(14, 17):
            im.p(x, y, C('wood', 2 if x in (4, 26) else 1))
    for y in range(3, 14):
        for x in range(2, 30):
            if y < 9 and 4 <= x <= 27 and y > 3:
                t = 2.4 + (0.9 if (x * 3 + y * 5) % 11 == 0 else 0) - (1.2 if y == 4 else 0) - (0.4 if x > 22 else 0)
                sh(im, x, y, 'sea', t)                            # the water
                continue
            if y < 9:
                t = 3.0 if y < 5 else 2.6                         # rims seen from above
                t -= 0.8 if x >= 28 else 0
            elif y == 9:
                t = 3.2
            else:
                t = 2.3 - (0.9 if y == 11 else 0) - (0.6 if y == 13 else 0)
                t += hgrain(x, y, 3, 0.5)
            if x == 29:
                t -= 0.7
            sh(im, x, y, 'plank', t)
    im.p(9, 6, C('foam', 1)); im.p(10, 6, C('foam', 0)); im.p(18, 7, C('foam', 1))
    for x0 in (6, 23):                                          # iron bands with rivets
        for y in range(9, 14):
            im.p(x0, y, C('slate', 3 if y == 9 else 2)); im.p(x0 + 1, y, C('slate', 1))
        im.p(x0, 12, C('white', 3))
    for x in range(2, 30):
        contact(im, x, 10) if x not in (6, 7, 23, 24) and x % 9 == 0 else None
    return selout(im)


def pump():
    """A cast-iron hand pump on a stone footing: fluted column, domed cap, the long handle, spout over a basin."""
    W, H = 20, 31
    im = Img(W, H)
    for y in range(21, 28):                                     # the stone basin under the spout
        for x in range(1, 11):
            if y < 23 and 2 < x < 10:
                sh(im, x, y, 'sea', 2.5 if y == 22 else 1.8)
                continue
            t = (3.1 if y < 23 else 2.2 - (y - 23) * 0.2) - (0.6 if x == 10 else 0)
            sh(im, x, y, 'cobble', t + speck(x, y, 7, 0.4))
    im.p(5, 22, C('foam', 1))
    for y in range(26, 30):                                     # footing
        for x in range(9, 18):
            sh(im, x, y, 'cobble', (3.0 if y == 26 else 2.0) - (0.6 if x == 17 else 0) + speck(x, y, 2, 0.4))
    vcyl(im, 11, 8, 5, 18, 'slate', 0.4, 3.2, gloss=True)
    for y in (12, 20):                                          # flanges
        for x in range(10, 17):
            im.p(x, y, C('slate', 3 if x < 13 else 2)); im.p(x, y + 1, C('slate', 0 if x > 10 else 1))
    for x, y in ((14, 14), (14, 15), (15, 22), (15, 23), (12, 24)):
        im.p(x, y, C('brick', 1))                                # rust
    ball(im, 13.5, 7.5, 3.5, 3.0, 'slate', 0.5, 3.4, gloss=0.12, clip=lambda x, y: y < 9)
    im.p(13, 3, C('slate', 3)); im.p(14, 3, C('slate', 1)); im.p(13, 2, C('slate', 2))
    for x in range(6, 11):                                      # spout
        im.p(x, 13, C('slate', 3)); im.p(x, 14, C('slate', 1))
    im.p(6, 15, C('slate', 2)); im.p(7, 15, C('slate', 1))
    im.p(6, 17, C('sea', 3)); im.p(6, 19, C('sea', 2))
    for i in range(6):                                          # handle
        x, y = 16 + i * 3 // 5, 8 - i
        im.p(x, y, C('slate', 3 if i % 2 else 2)); im.p(x + 1, y, C('slate', 0))
    im.p(16, 9, C('slate', 3)); im.p(17, 9, C('slate', 1))
    ball(im, 19.0, 2.0, 1.2, 1.2, 'wood', 1.0, 3.2)
    return selout(im)


def flagpole(col='red'):
    """A flagpole on a stone block: white glossy pole, brass finial, a waving two-colour pennant."""
    W, H = 18, 47
    im = Img(W, H)
    for y in range(41, 46):
        for x in range(1, 9):
            t = (3.1 if y == 41 else 2.2 - (0.5 if y == 45 else 0)) - (0.7 if x == 8 else 0) + (0.3 if x == 1 else 0)
            sh(im, x, y, 'cobble', t + speck(x, y, 3, 0.4))
    for y in range(3, 41):
        im.p(4, y, C('white', 3)); im.p(5, y, C('white', 1 if y % 9 else 0))
    for x in (4, 5):
        contact(im, x, 41)
    im.p(4, 1, C('sand', 3)); im.p(5, 1, C('gold', 1)); im.p(4, 2, C('gold', 1)); im.p(5, 2, C('gold', 0))
    for x in range(6, 17):
        ph = (x - 6) * 0.5
        dy = int(math.floor(0.5 + 1.0 * math.sin(ph)))
        for y in range(4, 14):
            if x > 13 and abs(y - 8.5) < x - 13:
                continue                                         # swallow tail
            fold = math.cos(ph)
            t = 2.2 + 0.9 * fold + (0.3 if y == 4 else 0) - (0.3 if y == 13 else 0)
            sh(im, x, y + dy, col if y < 9 else 'white', t)
    for y in (4, 12):
        im.p(6, y, C('slate', 2))
    tuft(im, 2, 45, 'grass', 2, 4)
    return selout(im)


def sheep():
    """A sheep: curly wool in little bumps, a dark face and legs, ears, a tuft on the brow."""
    W, H = 24, 19
    im = Img(W, H)
    cx, cy, rx, ry = 13.8, 9.0, 8.6, 5.6
    for x, lr in ((9, 0), (12, 1), (17, 0), (20, 1)):           # legs: far ones darker
        for y in range(13, 18):
            im.p(x, y, C('rock', (1 if lr else 2) if y < 17 else 0))
            im.p(x + 1, y, C('rock', 0 if lr else 1))
    for y in range(2, 16):
        for x in range(4, 24):
            dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
            d = dx * dx + dy * dy
            a = math.atan2(dy, dx)
            if d > (1.0 + 0.1 * math.sin(a * 9)) ** 2:
                continue
            nz = math.sqrt(max(0.0, 1 - min(1.0, d)))
            t = 0.4 + 3.0 * _cl((-0.5 * dx - 0.62 * dy + 0.6 * nz + 0.4) / 1.35)
            row = y // 3
            cx_ = (x + (row % 2) * 2) % 4
            cy_ = y % 3
            if cy_ == 2 and cx_ in (1, 2):
                t -= 0.9                                         # underside of a curl
            elif cy_ == 0 and cx_ == 1:
                t += 0.5
            sh(im, x, y, 'white', t)
    ball(im, 5.0, 7.5, 3.0, 3.4, 'rock', 0.8, 3.2)              # the head
    for x, y, c in ((4, 3, 3), (5, 3, 3), (6, 4, 2), (3, 4, 3), (4, 4, 3), (5, 4, 2)):
        im.p(x, y, C('white', c))
    im.p(7, 5, C('rock', 1)); im.p(8, 5, C('rock', 0))
    im.p(3, 7, C('white', 3)); im.p(3, 8, C('dark', 1))
    im.p(2, 10, C('rock', 1))
    im.p(23, 7, C('white', 2)); im.p(23, 8, C('white', 1))
    return selout(im)


def gull():
    """A gull on a mooring post: white head and breast, grey back, black wingtips, a hooked bill; rope and weed on the post."""
    W, H = 16, 30
    im = Img(W, H)
    vcyl(im, 5, 13, 6, 16, 'wood', 0.5, 2.9, tex=lambda x, y: vgrain(x, y, 4) - (0.8 if y > 25 else 0))
    for x in range(5, 11):                                      # sawn top with rings
        im.p(x, 12, C('plank', 3 if x < 9 else 2))
    im.p(7, 12, C('plank', 1))
    for y in (18, 19):                                          # a lashing of rope
        for x in range(5, 11):
            im.p(x, y, C('thatch', (3 if x < 8 else 1) if (x + y) % 2 else 2))
    for x in range(5, 11):
        if _h(x, 9) > 0.3:
            im.p(x, 26, C('teal', 2)); im.p(x, 27, C('teal', 1))
    for x in range(6, 10):
        contact(im, x, 13)
    ball(im, 8.8, 9.2, 4.8, 2.9, 'white', 0.8, 3.4)            # body
    for x in range(8, 15):                                      # the folded wing, grey, black tips
        for y in range(7, 11):
            if im.get(x, y)[3] or x > 12:
                if x >= 12:
                    im.p(x, y, C('dark', 3 if y == 7 else 2) if y < 10 else None)
                    if x == 13 and y == 8:
                        im.p(x, y, C('white', 3))
                else:
                    sh(im, x, y, 'white', 1.2 if y == 7 else 0.6 if y < 10 else 0.2)
    im.p(14, 9, C('dark', 1))
    ball(im, 5.5, 5.4, 2.6, 2.5, 'white', 1.2, 3.6)             # head
    im.p(5, 4, C('dark', 0)); im.p(5, 5, C('white', 1))
    im.p(2, 5, C('orange', 2)); im.p(1, 5, C('orange', 2)); im.p(2, 6, C('orange', 1)); im.p(0, 6, C('red', 2))
    im.p(7, 12, C('orange', 1)); im.p(10, 12, C('orange', 1))
    return selout(im)


def shrine():
    """A stone lantern of the old island kind: plinth, shaft, the glowing fire box, a moss-grown cap with a knob."""
    W, H = 18, 30
    im = Img(W, H)
    for y in range(25, 29):
        for x in range(2, 16):
            j = y > 25 and x == 9
            t = (3.1 if y == 25 else 2.2 - (y - 26) * 0.4) - (0.6 if x == 15 else 0) - (1.3 if j else 0)
            sh(im, x, y, 'cobble', t + speck(x, y, 11, 0.4))
    vcyl(im, 6, 17, 6, 8, 'cobble', 0.6, 3.1, tex=lambda x, y: speck(x, y, 3, 0.4))
    for y in (15, 16):
        for x in range(3, 15):
            sh(im, x, y, 'cobble', (3.0 if y == 15 else 1.8) - (0.6 if x == 14 else 0))
    for y in range(9, 15):                                      # the fire box with its window
        for x in range(4, 14):
            t = 2.7 - (x - 4) * 0.12 - (1.1 if x >= 12 else 0)
            sh(im, x, y, 'cobble', t + speck(x, y, 5, 0.4))
    for y in range(10, 14):
        for x in range(6, 12):
            if x == 9:
                im.p(x, y, C('cobble', 1))
                continue
            d = abs(x - 8.5) + abs(y - 11.5)
            im.p(x, y, C('lava', 3 if d < 1.6 else 2 if d < 2.6 else 1))
    for x in range(6, 12):
        im.p(x, 9, C('cobble', 0))
    for y in range(3, 9):                                       # the cap: two roof faces, upturned eaves
        inset = (8 - y) * 2 - (1 if y == 8 else 0)
        for x in range(max(0, 1 + inset - 1), min(W, 17 - inset + 1)):
            if y == 8:
                t = 1.0
            else:
                t = 3.0 - (x - inset) * 0.05 if x < 9 else 1.7
            sh(im, x, y, 'rock', t)
    im.p(0, 6, C('rock', 2)); im.p(17, 6, C('rock', 1))
    moss(im, 2, 4, 14, 3, 6, 0.9)
    ball(im, 9.0, 2.0, 1.6, 1.6, 'rock', 1.0, 3.4)
    for x in range(4, 14):
        contact(im, x, 9) if not (6 <= x < 12) else None
    tuft(im, 3, 28, 'grass', 3, 8); tuft(im, 14, 28, 'grass', 3, 1)
    return selout(im)


def obelisk():
    """The seamen's memorial: a grey needle in courses on a stepped base, a bronze anchor with verdigris, moss on the steps."""
    W, H = 24, 47
    im = Img(W, H)
    for y0, y1, x0, x1 in ((40, 46, 1, 23), (35, 40, 4, 20)):  # steps
        for y in range(y0, y1):
            for x in range(x0, x1):
                j = y > y0 + 1 and (x + (y // 3) * 3) % 7 == 0
                t = (3.2 if y == y0 else 2.9 if y == y0 + 1 else 2.1 - (0.4 if y == y1 - 1 else 0)) - (0.7 if x == x1 - 1 else 0) - (1.2 if j else 0)
                sh(im, x, y, 'cobble', t + speck(x, y, y0, 0.4))
        for x in range(x0 + 3, x1 - 3):
            contact(im, x, y0)
    for y in range(28, 35):                                     # the die with its inscription
        for x in range(6, 18):
            t = (3.0 if y == 28 else 2.6) - (x - 6) * 0.05 - (1.2 if x >= 15 else 0)
            sh(im, x, y, 'cobble', t + speck(x, y, 2, 0.4))
    engrave(im, 8, 30, ('#### ##', '## ###'), 'cobble')
    cx = 11.5
    for y in range(6, 28):                                      # the needle: lit face, shaded face, courses
        hw = 2.6 + (y - 6) * 0.1
        for x in range(int(cx - hw + 0.5), int(cx + hw + 0.5) + 1):
            lit = x <= int(cx)
            t = (3.1 - (x - (cx - hw)) * 0.12) if lit else 1.6 - (x - cx) * 0.08
            if x == int(cx):
                t = 3.3
            if (y - 6) % 7 == 6:
                t -= 0.8
            if _s(x * 0.8, y * 0.25) > 0.7 and (y - 6) % 7 > 1:
                t -= 0.5                                         # weathering streaks
            sh(im, x, y, 'cobble', t + speck(x, y, 8, 0.3))
        if y == 27:
            for x in range(int(cx - hw + 0.5), int(cx + hw + 0.5) + 1):
                contact(im, x, 28)
    for y in range(1, 6):                                       # pyramidion
        for x in range(int(cx) - (y - 1) // 1 // 2 - 1, int(cx) + (y - 1) // 2 + 2):
            im.p(x, y, C('cobble', 3 if x <= int(cx) else 1))
    anchor = ('  ##  ', ' #  # ', '  ##  ', '######', '  ##  ', '  ##  ', '  ##  ', '# ## #', '# ## #', ' #### ', '  ##  ')
    for j, row in enumerate(anchor):                            # the bronze anchor, a little verdigris
        for i, ch in enumerate(row):
            if ch == '#':
                x, y = 9 + i, 13 + j
                im.p(x, y, C('gold', 1 if i < 3 else 0))
                if im.get(x + 1, y + 1)[3] and anchor[min(len(anchor) - 1, j + 1)][min(5, i + 1)] != '#':
                    im.p(x + 1, y + 1, C('cobble', 1))
    im.p(11, 13, C('sand', 3)); im.p(9, 16, C('sand', 3))
    im.p(10, 22, C('teal', 2)); im.p(14, 21, C('teal', 2)); im.p(12, 18, C('teal', 1))
    moss(im, 1, 41, 22, 2, 9, 0.7); moss(im, 4, 36, 16, 1, 12, 0.6)
    return selout(im)


def planks_stack():
    """Sawn timber stacked to season at the yard: boards in layers on stickers, end grain at the right, bearers below."""
    W, H = 32, 21
    im = Img(W, H)
    for x0 in (4, 25):                                          # bearers
        for y in (18, 19):
            for x in range(x0, x0 + 4):
                sh(im, x, y, 'wood', (2.6 if y == 18 else 1.4) - (0.6 if x == x0 + 3 else 0))
    layers = ((15, 1, 30), (12, 2, 29), (9, 1, 30), (6, 2, 28))
    for li, (y0, x0, x1) in enumerate(layers):
        for y in (y0, y0 + 1):
            for x in range(x0, x1):
                if x >= x1 - 2:
                    t = 3.0 if y == y0 else 2.4                    # end grain
                    sh(im, x, y, 'cream' if x == x1 - 2 else 'plank', t)
                    continue
                t = (2.9 if y == y0 else 1.9) + hgrain(x, y, li, 0.5)
                if (x + li * 11) % 17 == 0:
                    t = 0.8                                      # butt joint
                sh(im, x, y, 'plank', t)
        if li < 3:
            gy = y0 - 1
            for x in range(x0 + 1, x1 - 1):
                stick = x in (5, 6, 7, 24, 25, 26)
                im.p(x, gy, C('wood', 2 if x in (5, 24) else 1) if stick else C('dark', 1 if x % 2 else 2))
    for y in range(2, 6):                                       # the top face of the upper layer
        for x in range(2, 28):
            t = 3.1 - (x - 2) * 0.03 - (0.8 if y == 3 and x % 9 else 0) - (0.4 if y == 5 else 0) + hgrain(x, y, 7, 0.4)
            sh(im, x, y, 'plank', t)
    for y in (2, 3, 4, 5):
        im.p(28, y, C('plank', 1)); im.p(29, y, C('plank', 0)) if y > 2 else None
    return selout(im)


def hull_frame():
    """A boat on the slip, half planked: keel on its blocks, ribs (the far ones darker), a ribband, the first strakes."""
    W, H = 64, 36
    im = Img(W, H)
    topf = lambda t: 8 + 6 * (1 - (2 * t - 1) ** 2) - (3 if t < 0.1 else 0) * (0.1 - t) * 10
    botf = lambda t: 29 - 7 * abs(2 * t - 1) ** 4
    for x in (12, 30, 48):                                      # cradle blocks
        for y in range(29, 35):
            for xx in range(x, x + 5):
                t = (3.0 if y == 29 else 2.2 + vgrain(xx, y, 2, 0.4)) - (0.8 if xx == x + 4 else 0)
                sh(im, xx, y, 'wood', t)
    for x in range(4, 60):
        t = (x - 4) / 55.0
        top, bot = topf(t), botf(t)
        mid = int(top + (bot - top) * 0.45)
        if (x - 4) % 5 == 2:                                     # far-side ribs
            for y in range(int(top) + 2, int(bot) - 8):
                im.p(x, y, C('wood', 1))
        if (x - 4) % 5 == 0:                                     # near ribs
            for y in range(int(top), int(bot) - 8):
                im.p(x, y, C('plank', 3)); im.p(x + 1, y, C('plank', 1))
        im.p(x, mid, C('wood', 3)); im.p(x, mid + 1, C('wood', 1))   # ribband
        im.p(x, int(top) - 1, C('plank', 3)); im.p(x, int(top), C('plank', 2)); im.p(x, int(top) + 1, C('wood', 1))   # sheer clamp
        for y in range(int(bot) - 9, int(bot)):                 # three strakes
            ry = (y - int(bot) + 9) % 3
            tt = 2.8 - (y - bot + 9) * 0.12 + (0.5 if ry == 0 else 0) + hgrain(x, y, 4, 0.4)
            if ry == 2:
                tt = 0.6
            if (x + (y // 3) * 11) % 23 == 0:
                tt = 0.6
            sh(im, x, y, 'plank', tt)
        for y in range(int(bot), int(bot) + 2):                  # the keel
            im.p(x, y, C('wood', 2 if y == int(bot) else 1))
    for i in range(14):                                         # stem and stern posts
        im.p(4 - i // 5, 26 - int(i * 1.5), C('wood', 3)); im.p(5 - i // 5, 26 - int(i * 1.5), C('wood', 1))
        im.p(59 + i // 6, 26 - int(i * 1.3), C('wood', 2)); im.p(60 + i // 6, 26 - int(i * 1.3), C('wood', 1))
    for x in (12, 13, 14, 15, 16, 30, 31, 32, 33, 34, 48, 49, 50, 51, 52):
        contact(im, x, 29)
    return selout(im)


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
    for M, (name, door, dirs) in zip(models, spec):
        m3.deep_views(M, name)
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
