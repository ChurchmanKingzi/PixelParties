# -*- coding: utf-8 -*-
"""The town's and the campus's buildings as solid models (m3), rendered from eight directions.

`building3` takes the parameters of big.building and returns an m3.Model: a wall body whose four walls each carry
their own drawn facade (the helpers of big.py: wall_tex, win, door, sign), a real roof (saddle, hipped or a flat
deck behind a parapet), chimney, dormers, awning, arcade (a loggia behind piers), porch, balcony and front steps.
`bungalow3` is the stilt hut. `register(reg)` registers every building under the name it has in big.register.

Model units are pixels: x = width, y = depth (the front is the +y side), z = height. Because the camera shows
heights 1:1 and depths 1:1, anything that sticks out of the front by n pixels hides the n pixels of wall below
it; awnings, porches and balconies are therefore mounted high and kept shallow."""
import math
import os
import sys
import time
from pal import RAMP, tone, vnoise, Img
import objects as O
import big
import m3

_h, _s = vnoise(57)
D0 = 3 * 16 - 4          # depth of a three-tile building: what every house had at first, and what the maps are still planned with


def depth_of(wt):
    """How deep a house of `wt` tiles' width is built (pixels): a small one about two thirds of its width, a long one five or
    six tiles. Houses used to be D0 deep whatever their width and read as thin slabs, most of all the ones standing at 45 degrees."""
    return (4 if wt <= 6 else 5 if wt <= 11 else 6) * 16 - 4
HG = 40                  # ground floor
HF = 30                  # each upper floor
GRASS = (98, 168, 74)


_VIEW = [0]


class Model3(m3.Model):
    """m3.Model that tells the roof textures which way the camera looks, so each roof plane gets its own tone."""

    def render(self, k=0, outline=True):
        _VIEW[0] = k
        return m3.Model.render(self, k, outline)


def facing(n):
    """Extra tone for a roof plane whose horizontal normal is n (model space) in the view being rendered:
    planes turned to the left are lit, to the right in shade, the far side catches the sky."""
    th = _VIEW[0] * math.pi / 4
    c, sn = math.cos(th), math.sin(th)
    wx, wy = c * n[0] - sn * n[1], sn * n[0] + c * n[1]
    return -0.75 * wx + 0.45 * max(0.0, -wy)


def roof_solid(M, x, y, z, w, d, h, style, ramp, hip=False, end=None, ridge='x', base=1.75):
    """Saddle or hipped roof on a rectangle, every plane with its own covering texture."""
    if hip:
        run = min(w, d) / 2.0
        Ls = math.sqrt(run * run + h * h)
        f = lambda n, ln: roof_fn(style, ramp, Ls, base, hip_run=run, hip_len=ln, n=n)
        M.poly([(0, h, run, h * (y + d) + run * z, f((0, 1), w)), (0, -h, run, -h * y + run * z, f((0, -1), w)),
                (h, 0, run, h * (x + w) + run * z, f((1, 0), d)), (-h, 0, run, -h * x + run * z, f((-1, 0), d)), (0, 0, -1, -z, None)],
               (x, y, z, x + w, y + d, z + h))
    elif ridge == 'x':
        r = d / 2.0
        Ls = math.sqrt(r * r + h * h)
        f = lambda n: roof_fn(style, ramp, Ls, base, n=n)
        M.poly([(0, h, r, h * (y + d) + r * z, f((0, 1))), (0, -h, r, -h * y + r * z, f((0, -1))), (-1, 0, 0, -x, end), (1, 0, 0, x + w, end),
                (0, 0, -1, -z, None)], (x, y, z, x + w, y + d, z + h))
    else:
        r = w / 2.0
        Ls = math.sqrt(r * r + h * h)
        f = lambda n: roof_fn(style, ramp, Ls, base, n=n)
        M.poly([(h, 0, r, h * (x + w) + r * z, f((1, 0))), (-h, 0, r, -h * x + r * z, f((-1, 0))), (0, 1, 0, y + d, end), (0, -1, 0, -y, end),
                (0, 0, -1, -z, None)], (x, y, z, x + w, y + d, z + h))


# ───────────────────────── textures ─────────────────────────
def wall_fn(ramp, kind, base=2.3):
    wt_ = big.wall_tex(kind)
    return lambda u, v: (ramp, base + wt_(int(u), int(v)))


ROOF_OVER = [None]       # (u, d, length, n) -> (ramp, tone) | None: what lies on the covering while a roof is being re-laid (the building site)


def roof_fn(style, ramp, length, base=1.75, hip_run=None, hip_len=None, n=(0, 1)):
    """Roof covering for a slope: u runs along the eave, v down the slope from the ridge (`length` = slope length).
    Courses are counted up from the eave, so the lowest course is always whole. With hip_run the face is a hip
    face of `hip_len` along the eave and gets its hip tiles along the two slanted edges."""
    over = ROOF_OVER[0]

    def tex(u, v):
        d = length - v                       # distance up from the eave
        yy, x = int(d), int(u)
        fc = facing(n)
        if over:
            r = over(u, d, length, n)
            if r:
                return (r[0], r[1] + fc)
        if d < 1.0:
            return (ramp, 0.0)               # the eave's shaded lip
        if v < 2.2:                          # ridge tiles
            return (ramp, 3.4 if (x % 6) > 1 else 1.4)
        if hip_run is not None:
            s = v * hip_run / length         # horizontal distance from the ridge
            e = min(u - (hip_run - s), (hip_len - hip_run + s) - u)
            if e < 2.6:
                return (ramp, 3.4 if (yy % 5) > 0 else 1.4)
        if style == 'tile':
            row = yy // 5
            t = (-1.0 if yy % 5 == 0 else (0.5 if yy % 5 == 1 else 0)) - (0.6 if (x + row * 4) % 8 < 2 and yy % 5 > 1 else 0)
        elif style == 'slate':
            row = yy // 4
            t = (-1.1 if yy % 4 == 0 else (0.4 if yy % 4 == 1 else 0)) - (0.6 if (x + row * 5) % 10 < 2 and yy % 4 > 0 else 0)
        else:                                # thatch
            t = (0.8 if _h(x // 2, yy // 2) > 0.7 else 0) - (0.7 if ((x // 2) + (yy // 2) * 3) % 7 == 0 else 0) - (0.6 if yy % 8 == 0 else 0)
        if d < 3.0:
            t += 0.7                         # the lit butt of the lowest course
        return (ramp, max(0.3, base + fc + t - 0.3 * (d / length < 0.25) + 0.2 * (v / length < 0.3)))
    return tex


def gable_end_fn(wall, kind, run, h, board='white', vent=True):
    """The triangle under a saddle roof: wall, a barge board along the slopes and a little attic vent."""
    wt_ = big.wall_tex(kind)

    def tex(u, v):
        half = v * run / h
        du = abs(u - run)
        if du > half - 2.6:
            return (board, 2.8)
        if vent and du < 3 and h * 0.5 <= v < h * 0.5 + 6:
            if du >= 2 or v < h * 0.5 + 1 or v >= h * 0.5 + 5:
                return ('white', 2.6)
            return ('dark', 1.0 + (int(v) % 2))
        return (wall, 2.1 + wt_(int(u), int(v)))
    return tex


def stripes(col, pitch=6):
    return lambda u, v: ((col if (int(u) // pitch) % 2 == 0 else 'white'), 2.9 - 0.12 * v)


def planks(ramp='plank', base=2.2, across=True):
    if across:
        return lambda u, v: (ramp, base - (0.9 if int(v) % 4 == 0 else 0) - (0.3 if _h(int(u) // 5, int(v) // 4) > 0.8 else 0))
    return lambda u, v: (ramp, base - (0.9 if int(u) % 4 == 0 else 0) - (0.3 if _h(int(u) // 4, int(v) // 5) > 0.8 else 0))


def stone_fn(ramp='cobble', base=2.3):
    return lambda u, v: (ramp, base - (0.8 if (int(u) + (int(v) // 3) * 4) % 9 == 0 or int(v) % 3 == 2 else 0))


def rail_fn(light='white', dark='dark'):
    return lambda u, v: (light, 3.0) if (v < 2 or int(u) % 4 < 2) else (dark, 2.0)


# ───────────────────────── facades ─────────────────────────
def _shade(im, x, y, w, h, wall, t=0.9):
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            if (xx + yy) % 2 == 0 and im.get(xx, yy)[3]:
                im.p(xx, yy, tone(wall, t, xx, yy))


def _base(W, H, wall, wtex, floors, trim, flat, hg=HG):
    """A bare wall as seen from outside: texture, the shadow under the eaves, plinth, corner stones, string courses."""
    im = Img(W, H)
    O.box(im, 0, 0, W, H, wall, 2.3, light=0.5, shade=0.4, tex=big.wall_tex(wtex))
    if flat:
        for x in range(W):                                # a cornice under the parapet
            im.p(x, 0, RAMP['white'][3])
            im.p(x, 1, RAMP['white'][2])
            im.p(x, 2, tone(wall, 0.6, x, 2))
            if x % 2:
                im.p(x, 3, tone(wall, 0.9, x, 3))
    else:
        for y in range(0, 11):                            # deep shadow under the eaves
            for x in range(W):
                if y < 6:
                    im.p(x, y, tone(wall, 0.2, x, y))
                elif y < 9 or (x + y) % 2 == 0:
                    im.p(x, y, tone(wall, 0.9, x, y))
    for y in range(H - 6, H):                             # plinth
        for x in range(W):
            im.p(x, y, tone('cobble', (2.6 if y == H - 6 else 1.5) - (0.7 if (x + (y // 3) * 4) % 9 < 2 else 0), x, y))
    q = 'cream' if wall != 'cream' else 'white'
    for y in range(4 if flat else 9, H - 6):               # corner stones
        for x in list(range(0, 5)) + list(range(W - 5, W)):
            if (y // 6) % 2 == 0 or x in (0, 1, W - 1, W - 2):
                im.p(x, y, tone(q, 2.6, x, y))
    if trim:
        ys = [H - 6 - 3] + [H - hg - (f - 1) * HF for f in range(1, floors)]
        for yy in ys:
            for x in range(W):
                im.p(x, yy - 1, RAMP[trim][3])
                im.p(x, yy, RAMP[trim][2])
                im.p(x, yy + 1, RAMP[trim][0])
                if x % 2:
                    im.p(x, yy + 2, tone(wall, 0.8, x, yy))
    return im


def _cols(W):
    n = max(2, (W - 12) // 26)
    pitch = (W - 8) / float(n)
    return [4 + int(i * pitch + pitch / 2) for i in range(n)]


def _pipe(im, x, y0, y1, ramp='slate'):
    for y in range(y0, y1):
        im.p(x, y, RAMP[ramp][3])
        im.p(x + 1, y, RAMP[ramp][2])
        im.p(x + 2, y, RAMP[ramp][0])
        if y % 14 == 3:
            for k in range(-1, 4):
                im.p(x + k, y, RAMP[ramp][1])


# ───────────────────────── the generator ─────────────────────────

def _boarded(im, x, y, w, h):
    """A window nailed shut: boards across it and one slanted over them."""
    for yy in range(h):
        for xx in range(-1, w + 1):
            k = yy % 6
            if k == 5:
                im.p(x + xx, y + yy, RAMP['dark'][1])
            else:
                im.p(x + xx, y + yy, tone('plank', 2.6 - (0.7 if k == 4 else 0) - (0.5 if _h(xx // 3 + x, yy // 6 + y) > 0.6 else 0), x + xx, y + yy))
    for i in range(h + 2):                                 # the slanted board
        xx = x - 1 + int(i * (w + 1) / float(h + 1))
        for d in (0, 1):
            im.p(xx + d, y + h - i, RAMP['plank'][3 if d == 0 else 1])
    for xx, yy in ((x, y + 1), (x + w - 1, y + 2), (x, y + h - 3), (x + w - 1, y + h - 2)):
        im.p(xx, yy, RAMP['slate'][3])                     # nail heads


def _sheeted(im, x, y, w, h):
    """A window opening behind builder's sheeting: pale film in dither over the dark hole, battens round it."""
    for yy in range(h):
        for xx in range(w):
            edge = xx in (0, w - 1) or yy in (0, h - 1)
            if edge:
                im.p(x + xx, y + yy, RAMP['plank'][2 if (xx + yy) % 5 else 3])
            elif (xx + yy) % 2 == 0 or (xx - yy) % 7 == 0:
                im.p(x + xx, y + yy, RAMP['white'][2 if (xx + 2 * yy) % 9 else 3])
            else:
                im.p(x + xx, y + yy, RAMP['dark'][2])


def _roof_works(W, D, ov):
    """What lies on the roof of the building site: on the right half of the front slope the old covering is off (felt and
    battens), a blue tarpaulin is weighted down over part of it; the right hip slope is stripped to the battens too."""
    x_open = W * 0.46 + ov                                 # along the eave of the front slope (u = x + ov)

    def over(u, d, length, n):
        if d < 1.0:
            return None
        if n == (0, 1):
            if u < x_open:
                return None
            if u < x_open + 2:                             # the ragged edge of the remaining slates
                return ('dark', 0.6) if int(d) % 4 < 2 else None
            ta, tb = x_open + 20, x_open + 62              # the tarpaulin
            if ta <= u < tb and 4 <= d < length - 5:
                if int(u - ta) in (0, 1) or int(tb - u) in (1, 2) or d < 5.2 or d > length - 6.4:
                    return ('blue', 3.2)                   # its hem
                if (int(u - ta) + int(d) // 2) % 13 == 0:
                    return ('blue', 0.9)                   # folds
                return ('blue', 2.0 + (0.6 if (int(u - ta) // 7 + int(d) // 5) % 2 else 0))
            if ta - 3 <= u < tb + 3 and (int(d) in (3, 4) or int(length - d) in (4, 5)):
                return ('plank', 2.8)                      # the battens that hold it down
        elif n == (1, 0):
            if u > D + 2 * ov - 14:                        # the back end of the hip slope still carries its slates
                return None
        else:
            return None
        if int(d) % 5 == 2:
            return ('plank', 2.9)                          # battens
        if int(d) % 5 == 3:
            return ('wood', 1.0)
        if int(u) % 16 == 5:
            return ('wood', 1.6)                           # rafters showing through the felt
        return ('dark', 2.2 + (0.5 if (int(u) // 3 + int(d) // 5) % 4 == 0 else 0))
    return over


def _site(M, W, D, H, floors, cx, dw):
    """The scaffolding of the building site as real tubes, decks and ladders (so it has depth, throws its shadow and hides
    what stands behind it): along the right part of the front, round the corner and along the whole right side. A green
    safety net hangs in front of the upper lifts in dither. The outer tubes stand 12 px off the wall."""
    tube = lambda u, v: ('white', 2.6 if int(v) % 9 else 1.2)
    tubed = m3.flat('white', 1.4)
    deck = lambda u, v: ('plank', 2.7 - (0.9 if int(v) % 4 == 3 else 0) - (0.5 if int(u) % 17 == 0 else 0))
    edge = lambda u, v: ('plank', 2.2 if int(u) % 13 else 0.8)
    toe = lambda u, v: ('yellow', 2.4) if (int(u) // 4) % 2 else ('dark', 1.6)
    out, zt = 12, H + 9
    lifts = [HG - 3] + [HG - 3 + f * HF for f in range(1, floors)]
    x0 = cx + dw // 2 + 6                                   # the front run starts right of the door
    xs = [x0 + i * (W + out - 2 - x0) / 4.0 for i in range(5)]
    ys = [D + out - 2 - i * (D + out - 4) / 3.0 for i in range(4)]
    for x in xs:                                           # standards of the front run: an inner and an outer row
        M.box(x, D + 1, 0, 2, 2, zt, tex=tube)
        M.box(x, D + out - 2, 0, 2, 2, zt, tex=tube)
        M.box(x - 1, D + out - 3, 0, 4, 4, 1.5, tex=m3.flat('wood', 1.6), top=m3.flat('plank', 2.4))     # sole boards
    for y in ys[1:]:                                       # ... and of the side run
        M.box(W + 1, y, 0, 2, 2, zt, tex=tube)
        M.box(W + out - 2, y, 0, 2, 2, zt, tex=tube)
        M.box(W + out - 3, y - 1, 0, 4, 4, 1.5, tex=m3.flat('wood', 1.6), top=m3.flat('plank', 2.4))
    for i, z in enumerate(lifts):
        M.box(x0, D + 1, z, W + out - x0, out - 1, 2, tex=edge, top=deck)                               # decks
        M.box(W + 1, ys[-1], z, out - 1, D + 1 - ys[-1], 2, tex=edge, top=deck)
        M.box(x0, D + out - 1, z + 2, W + out - x0, 1, 3, tex=toe)                                      # toe boards
        M.box(W + out - 1, ys[-1], z + 2, 1, D + out - ys[-1], 3, tex=toe)
        for zz in (z + 9, z + 15):                                                                      # guard rails
            M.box(x0, D + out - 1.5, zz, W + out - x0, 1.2, 1.2, tex=tube, top=m3.flat('white', 3.0))
            M.box(W + out - 1.5, ys[-1], zz, 1.2, D + out - ys[-1], 1.2, tex=tube, top=m3.flat('white', 3.0))
    M.box(x0, D + out - 1.5, 14, W + out - x0, 1.2, 1.2, tex=tubed)                                     # ledger of the ground lift
    M.box(W + out - 1.5, ys[-1], 14, 1.2, D + out - ys[-1], 1.2, tex=tubed)
    # what stands on the decks: stacks of slates and a mortar tub on the top lift, a coil of rope below
    zt_ = lifts[-1] + 2
    slates = lambda u, v: ('slate', 2.6 if int(v) % 2 == 0 else 1.2)
    M.box(xs[1] + 5, D + 3, zt_, 8, 6, 6, tex=slates, top=m3.flat('slate', 3.0))
    M.box(xs[2] + 6, D + 3, zt_, 8, 6, 4, tex=slates, top=m3.flat('slate', 3.0))
    M.box(W + 3, ys[2] + 5, zt_, 6, 8, 5, tex=slates, top=m3.flat('slate', 3.0))
    M.cyl(xs[3] + 8, D + 6, zt_, 3, 4, tex=m3.flat('cobble', 1.8), top=m3.flat('cobble', 3.2))
    if floors > 1:
        M.cyl(xs[1] + 12, D + 6, lifts[0] + 2, 3, 3, tex=m3.flat('thatch', 2.0), top=lambda u, v: ('thatch', 3.0 if (u - 3) ** 2 + (v - 3) ** 2 > 2 else 1.0))
    # something new that catches the sun up there: a length of bright zinc flashing lying across the top lift
    M.box(xs[3] - 2, D + 2, zt_, 3, 9, 1.5, tex=m3.flat('white', 3.0), top=lambda u, v: ('white', 4.0 if int(v) % 3 else 3.0))
    # see-through parts: diagonal braces, ladders from lift to lift, and the net
    M.veil(True)
    lad = lambda u, v: ('plank', 3.0) if (u < 1.2 or u >= 4.8) else (('plank', 2.2) if int(v) % 4 == 1 else None)
    brace = lambda u, v: ('white', 1.8)
    zs = [0] + lifts
    for i in range(len(lifts)):
        za, zb = zs[i] + (2 if i else 0), zs[i + 1]
        j = 1 + (i % 2) * 2                                # ladders alternate between two bays
        M.box(xs[j] + 4, D + out - 0.6, za, 6, 0.6, zb - za + 8, tex=lad)
        a, b = (xs[i % 4], xs[i % 4 + 1]) if i % 2 == 0 else (xs[i % 4 + 1], xs[i % 4])                 # one brace per lift
        _brace(M, a + 1, b + 1, za, zb, D + out - 0.9, 'y', brace)
        ya, yb = (ys[1], ys[2]) if i % 2 == 0 else (ys[2], ys[1])
        _brace(M, ya + 1, yb + 1, za, zb, W + out - 0.9, 'x', brace)
    if floors > 1:
        zn = lifts[0] + 6                                  # the net: from the first lift up to the top of the standards
        net = lambda u, v: None if (int(u) + int(v)) % 2 else (('teal', 3.0) if int(v) < 2 or int(u) % 30 == 0 else ('teal', 1.6 + (0.8 if (int(u) // 5 + int(v) // 7) % 3 == 0 else 0)))
        M.box(xs[2], D + out, zn, W + out - xs[2], 0.5, zt - zn - 1, tex=net)
        M.box(W + out, ys[2], zn, 0.5, D + out - ys[2], zt - zn - 1, tex=net)
    M.veil(False)


def _brace(M, a, b, za, zb, pos, axis, tex):
    """A thin diagonal tube from (a, za) to (b, zb) in the plane `axis` = pos (axis 'y': along x; axis 'x': along y)."""
    L = math.hypot(b - a, zb - za)
    da, dz = (b - a) / L, (zb - za) / L
    na, nz = -dz, da                                        # normal to the tube within its plane
    c = na * a + nz * za
    lo, hi = min(a, b), max(a, b)
    if axis == 'y':
        M.poly([(na, 0, nz, c + 0.7, tex), (-na, 0, -nz, -(c - 0.7), tex), (0, 1, 0, pos + 0.6, tex), (0, -1, 0, -pos, tex), (1, 0, 0, hi, tex), (-1, 0, 0, -lo, tex),
                (0, 0, 1, max(za, zb), tex), (0, 0, -1, -min(za, zb), tex)], (lo, pos, min(za, zb), hi, pos + 0.6, max(za, zb)))
    else:
        M.poly([(0, na, nz, c + 0.7, tex), (0, -na, -nz, -(c - 0.7), tex), (1, 0, 0, pos + 0.6, tex), (-1, 0, 0, -pos, tex), (0, 1, 0, hi, tex), (0, -1, 0, -lo, tex),
                (0, 0, 1, max(za, zb), tex), (0, 0, -1, -min(za, zb), tex)], (pos, lo, min(za, zb), pos + 0.6, hi, max(za, zb)))


def building3(wt, wall='cream', rooft='tile', roofr='tile', floors=1, icon_name=None, awn=None, arcade=False, shutter=None, trim=None, lit=False,
              door_ramp='wood', chimney=False, wtex='plaster', flowers=None, dormers=False, double=False, hip=None, depth=None,
              scaffold=False, thin=False):
    """thin=True builds the house as shallow as it first was (D0): only its outline is used, to plan the maps (m3.plan_of).
    scaffold=True is the house as a building site (Umbra House while it is being restored): see _site."""
    W, D = wt * 16 - 2, (D0 if thin else depth or depth_of(wt))
    H = HG + (floors - 1) * HF
    flat = rooft == 'flat'
    if hip is None:
        hip = wt >= 8
    M = Model3()
    M.foot = (0, 0, W, D)
    if not thin and D != D0:
        kw = dict(wall=wall, rooft=rooft, roofr=roofr, floors=floors, icon_name=icon_name, awn=awn, arcade=arcade, shutter=shutter, trim=trim, lit=lit, door_ramp=door_ramp,
                  chimney=chimney, wtex=wtex, flowers=flowers, dormers=dormers, double=double, hip=hip)
        M.plan = (building3(wt, thin=True, **kw), (W / 2.0, D), (W / 2.0, D0))
    dw = 22 if double else 16
    cx = W // 2
    dx = cx - dw // 2
    cols = _cols(W)
    sign_up = bool(icon_name) and floors > 1               # the sign hangs on the first floor; else it stands on the eave
    balcony = floors > 1 and wt >= 8 and not awn
    hgl = HG - 5                                           # height of the arcade's openings

    def upper(im, Wd, xs, front=False, wn=12):
        for f in range(1, floors):
            fy = H - HG - f * HF + 6
            for i, wx in enumerate(xs):
                if front and f == 1 and sign_up and abs(wx - cx) < 17:
                    continue
                big.win(im, wx - wn // 2, fy, wn, 16, lit and (i + f) % 2 == 0, shutter, arch=True, flowers=flowers if f == 1 else None)

    # front
    fr = _base(W, H, wall, wtex, floors, trim, flat)
    if arcade:
        for y in range(H - HG, H - hgl):                   # the beam over the piers
            for x in range(W):
                k = y - (H - HG)
                fr.p(x, y, RAMP['white'][3] if k == 0 else (RAMP['white'][2] if k < 4 else RAMP['white'][0]))
    else:
        big.door(fr, dx, H - 29, dw, 26, door_ramp, double=double)
        for k in range(3):                                 # the doorway is set back: shadow at its head
            for xx in range(dw):
                if k < 2 or xx % 2:
                    fr.p(dx + xx, H - 29 + k, RAMP['dark'][1])
        for wx in cols:
            if abs(wx - cx) < dw // 2 + 14:
                continue
            big.win(fr, wx - 6, H - 30, 12, 16, lit, shutter, flowers=flowers)
        if awn:
            _shade(fr, 4, H - 29, W - 8, 3, wall, 0.4)
        if double:
            _shade(fr, dx - 6, H - 31, dw + 12, 3, wall, 0.4)
    upper(fr, W, cols, front=True)
    if scaffold:                                           # the building site: two windows boarded up, one behind sheeting
        _boarded(fr, cols[-1] - 6, H - 30, 12, 16)
        if floors > 1:
            _sheeted(fr, cols[-2] - 6, H - HG - HF + 6, 12, 16)
    if balcony:                                            # a glazed door onto the balcony when no sign is in the way
        if not sign_up:
            big.door(fr, cx - 6, H - HG - 24, 12, 22, 'dark' if door_ramp == 'dark' else 'white', arch=True)

    # back: the same window rhythm, a plain back door, rain pipes, a vent
    bk = _base(W, H, wall, wtex, floors, trim, flat)
    bdx = cols[0] + 14 if len(cols) > 2 else W // 2 - 6
    big.door(bk, bdx, H - 25, 12, 22, 'plank', arch=False)
    for wx in cols:
        if abs(wx - (bdx + 6)) < 18:
            continue
        big.win(bk, wx - 6, H - 30, 12, 16, False, shutter)
    upper(bk, W, cols)
    _pipe(bk, 7, 4 if flat else 9, H - 4)
    _pipe(bk, W - 10, 4 if flat else 9, H - 4)
    vx = bdx + 20
    O.box(bk, vx, H - 16, 8, 6, 'slate', 1.6)
    for k in range(3):
        for xx in range(1, 7):
            bk.p(vx + xx, H - 15 + k * 2, RAMP['dark'][1])

    # sides
    def side(mirror):
        im = _base(D, H, wall, wtex, floors, trim, flat)
        if shutter:
            xs, wn = [D // 2], 12
        else:
            xs, wn = [D // 4 + 1, D - D // 4 - 1], 10
        if D != D0:                                        # a deeper house has more windows along its side, not wider ones
            n_ = max(1, (D - 10) // (24 if shutter else 22))
            xs = [int(round(5 + (D - 10) * (i + 0.5) / n_)) for i in range(n_)]
        for wx in xs:
            big.win(im, wx - wn // 2, H - 30, wn, 16, lit and not mirror, shutter, flowers=flowers)
        upper(im, D, xs, wn=wn)
        return im
    lf, rt = side(False), side(True)
    if scaffold and floors > 2:
        _boarded(rt, D // 4 - 1, H - HG - 2 * HF + 6, 12, 16)
    T = m3.img_tex
    fb = (wall, 2.0)

    # wall body
    if arcade:
        rec = 7
        rim = Img(W, hgl)                                  # the wall at the back of the loggia, in shade
        O.box(rim, 0, 0, W, hgl, wall, 1.3, light=0, shade=0, tex=big.wall_tex(wtex))
        for y in range(hgl - 5, hgl):
            for x in range(W):
                rim.p(x, y, tone('cobble', 1.2, x, y))
        nb = max(3, int(round(W / 28.0)))
        if nb % 2 == 0:
            nb += -1 if double else 1
        p = (W - 4) / float(nb)
        px = [int(round(i * p)) for i in range(nb + 1)]
        for i in range(nb):
            bc = (px[i] + px[i + 1] + 4) // 2
            if i == nb // 2:
                big.door(rim, cx - dw // 2, hgl - 27, dw, 24, door_ramp, double=double)
            else:
                big.win(rim, bc - 5, hgl - 24, 10, 14, lit or i % 2 == 1)
        M.box(0, 0, 0, W, D - rec, hgl, tex=wall_fn(wall, wtex), front=T(rim, 0, 0, fb), back=T(bk, 0, H - hgl, fb),
              left=T(lf, 0, H - hgl, fb), right=T(rt, rec, H - hgl, fb))
        M.box(0, D - rec, 0, W, rec, 1.2, tex=lambda u, v: ('plaza', 1.4 + (0.8 if (int(u) // 8 + int(v) // 4) % 2 else 0)), side=stone_fn())
        M.box(0, 0, hgl, W, D, H - hgl, tex=wall_fn(wall, wtex), front=T(fr, 0, 0, fb), back=T(bk, 0, 0, fb), left=T(lf, 0, 0, fb), right=T(rt, 0, 0, fb),
              top=m3.flat(roofr, 1.4))
        pier = lambda u, v: ('white', 2.9) if 3 <= v < hgl - 4 else ('cobble', 2.6 if v < 3 else 2.0)
        arch = m3.flat('white', 2.7)
        for i, x in enumerate(px):
            M.box(x, D - 4, 0, 4, 4, hgl, tex=pier)
            a0, a1 = max(0, x - 4), min(W, x + 8)          # stepped haunches: the openings read as arches
            M.box(a0, D - 3, hgl - 3, a1 - a0, 3, 3, tex=arch)
            a0, a1 = max(0, x - 2), min(W, x + 6)
            M.box(a0, D - 3, hgl - 6, a1 - a0, 3, 3, tex=arch)
    else:
        M.box(0, 0, 0, W, D, H, tex=wall_fn(wall, wtex), front=T(fr, 0, 0, fb), back=T(bk, 0, 0, fb), left=T(lf, 0, 0, fb), right=T(rt, 0, 0, fb),
              top=m3.flat(roofr, 1.4))

    # roof
    if flat:
        deck = lambda u, v: (roofr, 0.9 - (0.5 if (int(u) // 10 + int(v) // 7) % 2 else 0) - (0.5 if v < 5 else 0))
        M.box(3, 3, H, W - 6, D - 6, 0.5, tex=deck)
        par = lambda u, v: (wall, 2.3 + big.wall_tex(wtex)(int(u), int(v))) if v >= 2 else ('white', 3.0 if v < 1 else 2.2)
        cap = m3.flat('cobble', 2.9)
        ph = 5
        M.box(0, 0, H, W, 3, ph, tex=par, top=cap)
        M.box(0, D - 3, H, W, 3, ph, tex=par, top=cap)
        M.box(0, 3, H, 3, D - 6, ph, tex=par, top=cap)
        M.box(W - 3, 3, H, 3, D - 6, ph, tex=par, top=cap)
        # roof furniture: a hatch, a skylight, a vent and a cooling unit
        sk = Img(18, 12)
        big.win(sk, 0, 0, 18, 12, lit)
        M.box(12, 9, H, 14, 10, 6, tex=stone_fn('cobble', 2.2), top=m3.flat('cobble', 2.7))
        M.box(14, 18.5, H, 8, 1, 5, tex=m3.flat('wood', 1.4))
        M.box(cx - 9, 14, H, 18, 12, 3, tex=m3.flat('white', 2.2), top=T(sk, 0, 0, ('white', 2)))
        M.cyl(W - 30, 14, H, 4, 8, tex=lambda u, v: ('slate', 2.4 - (1.0 if int(v) % 3 == 0 else 0)), top=m3.flat('dark', 1.0))
        M.box(W - 22, 22, H, 12, 9, 6, tex=lambda u, v: ('white', 2.3) if int(v) % 2 == 0 or u < 1 or u > 11 else ('slate', 1.0),
              top=lambda u, v: ('white', 2.6) if (u - 6) ** 2 + (v - 4.5) ** 2 > 9 else ('slate', 1.0 + (int(u) + int(v)) % 2))
        if D >= D0 + 16:                                   # a deeper deck: the stair head with its door, and a water tank
            hut = Img(14, 12)
            O.box(hut, 0, 0, 14, 12, wall, 2.2, light=0.3, shade=0.3, tex=big.wall_tex(wtex))
            big.door(hut, 4, 2, 7, 10, 'slate', arch=False)
            M.box(W - 34, D - 26, H, 14, 12, 12, tex=wall_fn(wall, wtex, 2.0), front=T(hut, 0, 0, fb), top=m3.flat('cobble', 2.5))
            M.cyl(22, D - 17, H, 6, 9, tex=lambda u, v: ('plank', 2.4 - (0.9 if int(u) % 4 == 0 else 0)) if int(v) % 5 else ('slate', 1.6), top=m3.flat('plank', 1.6))
        ztop = H + ph
    else:
        ov = 3
        hr = 20 if rooft == 'thatch' else (18 if wt >= 8 else 16)
        if D != D0:                                        # the roof keeps most of its pitch over the deeper body
            hr = int(round(hr * (0.45 + 0.55 * (D + 6) / (D0 + 6.0))))
        if scaffold:
            ROOF_OVER[0] = _roof_works(W, D, ov)
        run = (D + 2 * ov) / 2.0
        Ls = math.sqrt(run * run + hr * hr)
        M.box(-ov, -ov, H - 2, W + 2 * ov, D + 2 * ov, 2, tex=m3.flat(roofr, 0.4), top=m3.flat(roofr, 1.0))   # the eave board
        if hip:
            roof_solid(M, -ov, -ov, H, W + 2 * ov, D + 2 * ov, hr, rooft, roofr, hip=True)
        else:
            roof_solid(M, -2, -ov, H, W + 4, D + 2 * ov, hr, rooft, roofr, end=gable_end_fn(wall, wtex, run, hr))
        ROOF_OVER[0] = None
        ztop = H + hr
        if chimney:
            cxx, cyy = W - 40, D // 2 - 12
            M.box(cxx, cyy, H, 10, 9, hr + 9, tex=wall_fn('brick', 'brick', 2.3))
            M.box(cxx - 1, cyy - 1, H + hr + 9, 12, 11, 3, tex=m3.flat('cobble', 2.4), top=m3.flat('cobble', 2.9))
            M.box(cxx + 2, cyy + 2, H + hr + 12, 6, 5, 1, tex=m3.flat('dark', 1.0))
            M.chim = (cxx + 5, cyy + 4.5, H + hr + 13)
        if dormers:
            n = max(1, wt // 4)
            dimg = Img(14, 12)
            O.box(dimg, 0, 0, 14, 12, wall, 2.5, light=0.3, shade=0.3)
            big.win(dimg, 2, 0, 10, 10, lit)
            for i in range(n):
                x0 = int(W * (i + 1) / float(n + 1)) - 7
                M.box(x0, D - 20, H, 14, 16, 12, tex=m3.flat(wall, 2.0), front=T(dimg, 0, 0, fb))
                roof_solid(M, x0 - 2, D - 21, H + 12, 18, 18, 5, rooft, roofr, end=gable_end_fn(wall, 'plaster', 9, 5, vent=False), ridge='y')

    # the sign
    if icon_name:
        sg = Img(18, 17)
        big.sign(sg, 0, 0, icon_name)
        sfb = ('wood', 0.6)
        if sign_up:
            M.box(cx - 10, D, HG + 7, 20, 1.6, 19, tex=planks('wood', 1.2), front=T(sg, -1, -1, sfb))
        else:                                              # a shop board standing on the eave, on two brackets
            zb = H + (5 if flat else 0)
            M.box(cx - 10, D - 1, zb, 20, 2, 19, tex=planks('wood', 1.4), front=T(sg, -1, -1, sfb), top=m3.flat('wood', 2.2))
            for sx in (cx - 12, cx + 10):
                M.box(sx, D - 1.5, zb, 2, 3, 21, tex=m3.flat('wood', 1.0), top=m3.flat('wood', 2.6))

    # awning: a striped lean-to over the whole shop front, with a valance
    if awn:
        az, ah, ad = HG - 4.5, 4.5, 5
        M.shed(4, D, az, W - 8, ad, ah, tex=stripes(awn), side=m3.flat(awn, 1.6))
        M.box(4, D + ad - 1.5, az - 2, W - 8, 1.5, 2.4, tex=lambda u, v: ((awn if (int(u) // 6) % 2 == 0 else 'white'), 1.9), top=stripes(awn))

    # porch on two columns over a double door
    if double and not arcade:
        pw = dw + 18
        px0 = cx - pw // 2
        for sx in (px0 + 2.5, px0 + pw - 2.5):
            M.cyl(sx, D + 4, 0, 2.5, 36, tex=lambda u, v: ('white', 3.0 if v > 2 else 2.0), top=m3.flat('white', 3))
            M.box(sx - 3.5, D + 0.5, 0, 7, 7, 3, tex=m3.flat('cobble', 2.3), top=m3.flat('cobble', 2.9))
        M.box(px0 - 2, D, 36, pw + 4, 7.5, 2, tex=m3.flat('white', 2.6), top=m3.flat('cobble', 2.2))
        pr = roofr if not flat else 'cobble'
        ped = gable_end_fn('white', 'plaster', (pw + 4) / 2.0, 6, board=pr, vent=False)
        roof_solid(M, px0 - 2, D, 38, pw + 4, 7.5, 6, 'slate' if flat else rooft, pr, end=ped, ridge='y')

    # balcony
    if balcony:
        bw = 40
        bx = cx - bw // 2
        M.box(bx, D, HG - 1.5, bw, 5, 2, tex=m3.flat('cobble', 2.0), top=m3.flat('plaza', 2.4))
        rl = rail_fn('white', 'dark') if wall not in ('white', 'rock', 'slate', 'dark') else rail_fn('slate', 'dark')
        M.box(bx, D + 3.5, HG + 0.5, bw, 1.5, 7, tex=rl)
        M.box(bx, D, HG + 0.5, 1.5, 3.5, 7, tex=rl)
        M.box(bx + bw - 1.5, D, HG + 0.5, 1.5, 3.5, 7, tex=rl)
        for sx in (bx + 3, bx + bw - 6):                   # brackets
            M.box(sx, D, HG - 5, 3, 3, 3.5, tex=m3.flat('cobble', 1.6))

    # front steps
    st = stone_fn('cobble', 2.6)
    M.box(dx - 5, D, 0, dw + 10, 3, 3, tex=st, top=m3.flat('cobble', 3.0))
    M.box(dx - 8, D, 0, dw + 16, 6, 1.5, tex=st, top=m3.flat('cobble', 2.8))

    # behind the house: crates, or a barrel by the back door
    if icon_name:
        crate = lambda u, v: ('plank', 2.4) if (2 <= u % 9 < 7 and 2 <= v % 9 < 7) else ('wood', 1.6)
        bx0 = max(12, min(W - 30, W - (bdx + 6) - 40))
        M.box(bx0, -9, 0, 9, 9, 9, tex=crate, top=m3.flat('plank', 2.8))
        M.box(bx0 + 10, -8, 0, 8, 8, 7, tex=crate, top=m3.flat('plank', 2.6))
    if chimney:
        bxx = W - 22
        M.cyl(bxx, -5, 0, 4, 10, tex=lambda u, v: ('plank', 2.2) if int(v) % 5 not in (1,) else ('slate', 2.0), top=m3.flat('wood', 1.6))
    if scaffold:
        _site(M, W, D, H, floors, cx, dw)
    return M


# ───────────────────────── stilt bungalow ─────────────────────────
def bungalow3(col='teal', lit=False, thin=False):
    W, D = 4 * 16 - 2, (2 if thin else 3) * 16 - 4          # at first two tiles deep (thin: the outline the maps are planned with)
    M = Model3()
    M.foot = (0, 0, W, D)
    if not thin:
        M.plan = (bungalow3(col, lit, thin=True), (W / 2.0, D), (W / 2.0, 2 * 16 - 4))
    post = planks('wood', 1.9)
    for x in (3, 20, 38, 55):
        for y in (2, D - 6):
            M.box(x, y, 0, 4, 4, 18, tex=post)
    M.box(4, 3, 9, W - 8, 2, 2, tex=m3.flat('wood', 1.2))            # ties between the stilts
    M.box(4, D - 5, 9, W - 8, 2, 2, tex=m3.flat('wood', 1.2))
    M.box(0, 0, 18, W, D, 4, tex=planks('plank', 2.1), top=planks('plank', 2.5, across=False))
    cw, cd, ch, z0 = W - 8, D - 4, 30, 22
    wt_ = big.wall_tex('board')

    def wall(Wd):
        im = Img(Wd, ch)
        O.box(im, 0, 0, Wd, ch, col, 2.2, light=0.4, shade=0.4, tex=wt_)
        for i in range(Wd // 2):                                     # peeling paint shows bare wood
            x, y = 1 + int(_h(i, 11 + Wd) * (Wd - 3)), 9 + int(_h(i, 12 + Wd) * (ch - 11))
            if _h(i, 13) > 0.5:
                im.p(x, y, RAMP['plank'][2])
                im.p(x + 1, y, RAMP['plank'][1])
        for y in range(0, 9):
            for x in range(Wd):
                if y < 6 or (x + y) % 2 == 0:
                    im.p(x, y, tone(col, 0.3, x, y))
        return im
    fr = wall(cw)
    big.door(fr, cw // 2 - 7, 10, 14, 18, 'wood', arch=False)
    big.win(fr, 7, 12, 12, 12, lit, shutter='red')
    big.win(fr, cw - 19, 12, 12, 12, lit, shutter='red')
    bk = wall(cw)
    big.win(bk, 9, 12, 12, 12, False)
    big.win(bk, cw - 21, 12, 12, 12, False)
    sd = wall(cd)
    for wx in ([cd // 2] if thin else [cd // 4 + 1, cd - cd // 4 - 1]):
        big.win(sd, wx - 5, 12, 10, 12, lit)
    T = m3.img_tex
    fb = (col, 2.0)
    M.box(4, 0, z0, cw, cd, ch, tex=m3.flat(col, 2), front=T(fr, 0, 0, fb), back=T(bk, 0, 0, fb), left=T(sd, 0, 0, fb), right=T(sd, 0, 0, fb))
    rl = lambda u, v: ('plank', 3.0) if v < 2 else (('plank', 2.2) if int(u) % 4 < 2 else ('wood', 0.6))
    gap0, gap1 = W // 2 - 9, W // 2 + 9
    M.box(0, D - 1.5, z0, gap0, 1.5, 7, tex=rl)
    M.box(gap1, D - 1.5, z0, W - gap1, 1.5, 7, tex=rl)
    M.box(0, cd, z0, 1.5, D - cd - 1.5, 7, tex=rl)
    M.box(W - 1.5, cd, z0, 1.5, D - cd - 1.5, 7, tex=rl)
    for x in (0, gap0 - 2, gap1, W - 2):                             # posts carrying the roof over the porch
        M.box(x, D - 2, z0, 2, 2, ch, tex=m3.flat('wood', 1.8))
    ov, hr = 3, (13 if thin else 16)
    H = z0 + ch
    M.box(-ov, -ov, H - 1.5, W + 2 * ov, D + ov + 1, 1.5, tex=m3.flat('thatch', 0.3))
    roof_solid(M, -ov, -ov, H, W + 2 * ov, D + ov + 1, hr, 'thatch', 'thatch', hip=True)
    n = 6                                                            # the stair down to the ground
    for i in range(n):
        M.box(gap0 + 1, D + i * 2, 0, gap1 - gap0 - 2, 2, z0 - (i + 1) * (z0 / float(n)) + 0.01 if i < n - 1 else 2,
              tex=planks('plank', 2.0), top=m3.flat('plank', 2.9 - i * 0.12))
    return M


# ───────────────────────── registry ─────────────────────────
def specs():
    """(name, model factory, door flag) for every building, in the order of big.register."""
    B = building3
    L = []
    add = lambda name, door, fn, *a, **k: (L.append((name, (lambda: fn(*a, **k)), door)), ARGS.__setitem__(name, (fn, a, k, door)))
    for i, c in enumerate(('pink', 'teal', 'blue', 'cream', 'yellow', 'pink', 'teal', 'blue')):
        add('bungalow%d' % i, True, bungalow3, c)
    add('b_lecture', True, B, 11, 'white', 'tile', 'tile', 2, 'pen', arcade=True, dormers=True, double=True)
    add('b_class', True, B, 9, 'white', 'tile', 'tile', 2, 'book', arcade=True)
    add('b_library', True, B, 13, 'cream', 'tile', 'tile', 3, 'book', arcade=True, trim='blue', dormers=True, double=True, wtex='stone')
    add('b_design', True, B, 9, 'white', 'flat', 'white', 2, 'pen', trim='gold')
    add('b_studio', True, B, 8, 'slate', 'flat', 'slate', 2, 'mic', lit=True, wtex='stone')
    add('b_cafeteria', True, B, 11, 'cream', 'tile', 'tile', 1, 'fork', arcade=True, double=True, chimney=True)
    add('b_lounge', True, B, 8, 'cream', 'tile', 'tile', 1, 'game', awn='teal', flowers='pink')
    add('b_council', True, B, 8, 'white', 'tile', 'tile', 2, 'star', trim='blue', arcade=True)
    add('b_faculty', True, B, 11, 'cream', 'tile', 'tile', 2, 'eye', arcade=True, dormers=True)
    add('b_chancellor', True, B, 8, 'white', 'slate', 'slate', 3, 'star', trim='gold', dormers=True, double=True, wtex='stone')
    add('b_workshop', True, B, 8, 'wood', 'thatch', 'thatch', 1, 'gear', wtex='board', chimney=True, double=True)
    add('b_infirmary', True, B, 10, 'white', 'tile', 'teal', 1, 'cross', trim='teal', flowers='white')
    add('b_gym', True, B, 11, 'wood', 'tile', 'slate', 2, 'dumb', wtex='board', double=True)
    add('b_pool', True, B, 8, 'white', 'flat', 'white', 1, 'drop', awn='blue')
    add('b_spa', True, B, 8, 'wood', 'slate', 'slate', 1, 'drop', wtex='board', trim='gold', chimney=True)
    add('b_store', True, B, 8, 'cream', 'tile', 'tile', 1, 'cards', awn='red', flowers='yellow')
    add('b_theatre', True, B, 10, 'red', 'tile', 'slate', 2, 'mask', trim='gold', double=True, wtex='brick')
    add('b_jobs', True, B, 6, 'blue', 'tile', 'tile', 1, 'pen', arcade=True)
    add('b_rare', True, B, 13, 'cream', 'tile', 'blue', 3, 'bed', trim='blue', shutter='blue', wtex='stone', dormers=True, double=True, flowers='pink')
    add('b_umbra', True, B, 11, 'rock', 'slate', 'slate', 3, None, shutter='slate', wtex='stone', door_ramp='dark', dormers=True, chimney=True, scaffold=True)
    add('b_kitchen', True, B, 8, 'wood', 'thatch', 'thatch', 1, 'fork', wtex='board', chimney=True)
    add('b_cardshop', True, B, 8, 'teal', 'tile', 'slate', 2, 'cards', awn='yellow', wtex='board', flowers='yellow')
    add('b_cafe', True, B, 8, 'yellow', 'tile', 'tile', 2, 'cup', awn='blue', wtex='board', shutter='blue', flowers='pink')
    add('b_bar', True, B, 8, 'wood', 'slate', 'slate', 1, 'mug', wtex='board', lit=True, chimney=True)
    add('b_arcade', True, B, 9, 'purple', 'flat', 'purple', 1, 'game', awn='pink', lit=True)
    add('b_boutique', True, B, 8, 'pink', 'tile', 'slate', 2, 'hat', awn='purple', wtex='board', flowers='white')
    add('b_pawn', True, B, 6, 'orange', 'tile', 'slate', 2, 'coin', wtex='board', shutter='wood')
    add('b_fish', True, B, 10, 'white', 'flat', 'teal', 1, 'fish', awn='teal', double=True)
    add('b_boathouse', True, B, 8, 'dark', 'slate', 'slate', 1, 'anchor', wtex='board', door_ramp='plank', double=True)
    add('b_inn', True, B, 10, 'cream', 'tile', 'tile', 2, 'bed', shutter='leaf', chimney=True, trim='wood', flowers='pink', dormers=True)
    for i, c in enumerate(('blue', 'pink', 'yellow', 'teal', 'cream', 'orange')):
        add('house%d' % i, False, B, 6, c, 'tile', 'tile' if i % 2 else 'slate', 1 + i % 2, wtex='board', shutter='white' if i % 2 else None,
            flowers='pink' if i % 3 == 0 else None, chimney=i % 2 == 0)
    add('b_shed', True, B, 6, 'wood', 'tile', 'tile', 1, wtex='board', door_ramp='plank', double=True)
    add('b_cottage', False, B, 6, 'white', 'tile', 'tile', 1, flowers='pink', chimney=True, shutter='blue')
    return L


# The views of the deepened houses that stand on a map (m3.deep_views). A house placed in another direction stays as shallow
# as it first was until its name is added here; the build prints the names that are missing ("deep view missing").
DEEP_USED = set('''
b_bar b_barn b_boathouse b_boatshed b_cardshop b_chancellor_se b_class b_council_w b_design_se b_farmhouse b_fish b_hut_se b_hut_sw
b_infirmary_sw b_lecture_se b_lodge_e b_lodge_sw b_rare_se b_shed b_shed_se b_shed_sw b_spa b_store b_theatre b_umbra_sw b_workshop_sw
bungalow0 bungalow1 bungalow2_sw bungalow3 bungalow4_sw bungalow5_sw bungalow6 bungalow7_se
house0 house1_ne house2_nw house3_nw house4 house5_w
b_arcade b_boutique b_inn_w b_library b_lounge_w b_pawn_sw b_planter b_pool_se house2
'''.split())
m3.DEEP_ONLY = DEEP_USED

ARGS = {}                # house -> (factory, args, kwargs, door), filled by specs(): w7_aussen builds the same houses less deep from it
_ONLY = None             # {model index: directions} when render_all is to render only some views
_JOBS = []


def _job(j):
    i, k = j
    M = m3.view_model(_JOBS[i], k)
    im, foot = M.render(k)
    if M is not _JOBS[i]:                                   # a view left shallow (m3.deep_views): the maps still plan with the deepened house's cells
        foot = m3.extent(_JOBS[i], k)[2]
    return (i, k, im.w, im.h, im.im.tobytes(), foot)


def render_all(models, procs=None):
    """Renders every model in eight directions; uses all cores when the platform can fork. -> {(i, k): (Img, foot)}"""
    global _JOBS
    jobs = [(i, k) for i in range(len(models)) for k in range(8) if not _ONLY or k in _ONLY.get(i, range(8))]
    out = {}
    procs = procs or int(os.environ.get('B3_PROCS', '0')) or (os.cpu_count() or 1)
    res = None
    if procs > 1 and len(jobs) > 8:
        try:
            import multiprocessing as mp
            _JOBS = models
            with mp.get_context('fork').Pool(procs) as pool:
                res = pool.map(_job, jobs, chunksize=1)
        except Exception:
            res = None
    if res is None:
        _JOBS = models
        res = [_job(j) for j in jobs]
    from PIL import Image
    for i, k, w, h, data, foot in res:
        im = Img(w, h)
        im.im = Image.frombytes('RGBA', (w, h), data)
        im.px = im.im.load()
        out[(i, k)] = (im, foot)
    return out


def register(reg, names=None):
    S = [s for s in specs() if names is None or s[0] in names]
    models = [s[1]() for s in S]
    for s, M in zip(S, models):
        m3.deep_views(M, s[0])
    done = render_all(models)
    for i, (name, _, door) in enumerate(S):
        M = models[i]
        M.render = (lambda k, outline=True, i=i: done[(i, k)])       # register8 picks up the views rendered above
        m3.register8(reg, name, M, door=door)
        del M.render
    return [s[0] for s in S]


# ───────────────────────── contact sheets ─────────────────────────
def dummy():
    im = Img(16, 20)
    O.box(im, 4, 1, 8, 7, 'skin', 2.4)
    O.box(im, 4, 0, 8, 3, 'wood', 1.4)
    O.box(im, 3, 8, 10, 7, 'blue', 2.2)
    O.box(im, 4, 15, 3, 4, 'slate', 1.6)
    O.box(im, 9, 15, 3, 4, 'slate', 1.6)
    im.outline()
    return im


def sheet(name, views, scale=2):
    from PIL import Image
    d = dummy()
    gap = 22
    Wd = sum(v[0].w + gap for v in views) + 4
    Hh = max(v[0].h for v in views) + 12
    c = Image.new('RGB', (Wd, Hh), GRASS)
    x = 2
    for im, foot in views:
        c.paste(im.im, (x, Hh - 8 - im.h), im.im)
        c.paste(d.im, (x + im.w + 3, Hh - 8 - d.h), d.im)
        x += im.w + gap
    c.resize((Wd * scale, Hh * scale), Image.NEAREST).save('out/b3_%s.png' % name)


if __name__ == '__main__':
    want = sys.argv[1:] or None
    S = [s for s in specs() if want is None or s[0] in want]
    t0 = time.time()
    models = [s[1]() for s in S]
    done = render_all(models)
    for i, s in enumerate(S):
        views = [done[(i, k)] for k in range(8)]
        sheet(s[0], views)
        print(s[0], 'foot', [v[1] for v in views], 'size', views[0][0].w, views[0][0].h)
    print('%d buildings, %.1f s' % (len(S), time.time() - t0))
    if want is None:                                       # overview: every building from the front and from the south-west
        from PIL import Image
        for k in (0, 1, 5):
            ims = [done[(i, k)][0] for i in range(len(S))]
            per = 8
            rows = [ims[j:j + per] for j in range(0, len(ims), per)]
            Wd = max(sum(m.w + 6 for m in r) for r in rows)
            Hh = sum(max(m.h for m in r) + 6 for r in rows)
            c = Image.new('RGB', (Wd, Hh), GRASS)
            y = 0
            for r in rows:
                x, hh = 0, max(m.h for m in r)
                for m in r:
                    c.paste(m.im, (x, y + hh - m.h), m.im)
                    x += m.w + 6
                y += hh + 6
            c.save('out/b3_all_%d.png' % k)
