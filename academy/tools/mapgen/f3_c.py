# -*- coding: utf-8 -*-
"""Props C in 3D: the lab/studio, gym, clinic, works/harbour, arcane and arena furniture of props_b.py and the small
outdoor props (crate, barrel, stack, bench, sign, boats, planters, well, cart, stalls, tents) as m3 models, rendered
from eight directions. Units are pixels: x = width, y = depth (front = +y), z = height.

Tones: a front face comes out 0.6 darker than its texture says, a top face 0.6 lighter (m3 shading)."""
import math
import m3
from m3 import Model
from pal import RAMP, Img
import props_b as PB

fl = m3.flat
_h, _s = PB._h, PB._s


# ───────────────────────── helpers ─────────────────────────
def beam(M, p0, p1, r, tex):
    """Square bar of half-width r from p0 to p1 (any direction)."""
    d = [p1[i] - p0[i] for i in range(3)]
    L = math.sqrt(sum(v * v for v in d))
    d = [v / L for v in d]
    if abs(d[2]) > 0.98:
        a = [1.0, 0.0, 0.0]
    else:
        a = [d[1], -d[0], 0.0]
        La = math.sqrt(a[0] ** 2 + a[1] ** 2)
        a = [a[0] / La, a[1] / La, 0.0]
    b = [d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]]
    dot = lambda n, p: n[0] * p[0] + n[1] * p[1] + n[2] * p[2]
    pl = [(d[0], d[1], d[2], dot(d, p1), tex), (-d[0], -d[1], -d[2], -dot(d, p0), tex)]
    for n in (a, b):
        pl.append((n[0], n[1], n[2], dot(n, p0) + r, tex))
        pl.append((-n[0], -n[1], -n[2], -dot(n, p0) + r, tex))
    M.poly(pl, (min(p0[0], p1[0]) - r, min(p0[1], p1[1]) - r, min(p0[2], p1[2]) - r,
                max(p0[0], p1[0]) + r, max(p0[1], p1[1]) + r, max(p0[2], p1[2]) + r))


def hcyl(M, axis, a0, a1, c1, c2, r, tex, end=None, n=10):
    """Lying cylinder (an n-sided prism) along x or y from a0 to a1; c1 = the other ground coordinate, c2 = z."""
    end = end or tex
    pl = []
    for i in range(n):
        an = 2 * math.pi * (i + 0.5) / n
        cs, s = math.cos(an), math.sin(an)
        if axis == 'x':
            pl.append((0, cs, s, c1 * cs + c2 * s + r, tex))
        else:
            pl.append((cs, 0, s, c1 * cs + c2 * s + r, tex))
    if axis == 'x':
        pl += [(1, 0, 0, a1, end), (-1, 0, 0, -a0, end)]
        bb = (a0, c1 - r, c2 - r, a1, c1 + r, c2 + r)
    else:
        pl += [(0, 1, 0, a1, end), (0, -1, 0, -a0, end)]
        bb = (c1 - r, a0, c2 - r, c1 + r, a1, c2 + r)
    M.poly(pl, bb)


def slab(M, x0, y0, x1, y1, t, z0, z1, tex, top=None):
    """Upright wall of thickness t between two ground points."""
    dx, dy = x1 - x0, y1 - y0
    L = math.hypot(dx, dy)
    dx, dy = dx / L, dy / L
    nx, ny = dy, -dx
    h = t / 2.0
    M.poly([(nx, ny, 0, nx * x0 + ny * y0 + h, tex), (-nx, -ny, 0, -(nx * x0 + ny * y0) + h, tex),
            (dx, dy, 0, dx * x1 + dy * y1, tex), (-dx, -dy, 0, -(dx * x0 + dy * y0), tex),
            (0, 0, 1, z1, top or tex), (0, 0, -1, -z0, None)],
           (min(x0, x1) - h, min(y0, y1) - h, z0, max(x0, x1) + h, max(y0, y1) + h, z1))


def ring(M, c, r, e1, e2, th, tex, n=10, a0=0.0, a1=2 * math.pi):
    pts = []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        pts.append(tuple(c[j] + r * (math.cos(a) * e1[j] + math.sin(a) * e2[j]) for j in range(3)))
    for p, q in zip(pts, pts[1:]):
        beam(M, p, q, th, tex)


def legs4(M, x, y, w, d, h, tex, s=2, z=0):
    for lx in (x, x + w - s):
        for ly in (y, y + d - s):
            M.box(lx, ly, z, s, s, h, tex)


def lines(ramp, t, n, d=0.6, horiz=True, ph=0):
    if horiz:
        return lambda u, v: (ramp, t - (d if int(v) % n == ph else 0))
    return lambda u, v: (ramp, t - (d if int(u) % n == ph else 0))


def crate_tex(w, h, ramp='plank', t=2.6):
    def tex(u, v):
        if u < 2 or u >= w - 2 or v < 2 or v >= h - 2:
            return (ramp, t - 0.3)
        if abs((u - 2) * (h - 4.0) / max(1.0, w - 4.0) - (v - 2)) < 1.2:
            return (ramp, t - 0.9)
        return (ramp, t + 0.4 - (0.4 if int(v) % 3 == 0 else 0))
    return tex


def crate(M, x, y, z, w, d, h, ramp='plank'):
    M.box(x, y, z, w, d, h, front=crate_tex(w, h, ramp), back=crate_tex(w, h, ramp), left=crate_tex(d, h, ramp),
          right=crate_tex(d, h, ramp), top=lambda u, v: (ramp, 2.3 - (0.5 if int(u) % 4 == 0 else 0) - (0.4 if (v < 1.5 or v > d - 1.5) else 0)))


def stone(t=2.2, bw=8, bh=4, ramp='cobble'):
    def tex(u, v):
        r = int(v // bh)
        if int(v) % bh == 0 or int(u + (bw // 2 if r % 2 else 0)) % bw == 0:
            return (ramp, t - 0.7)
        return (ramp, t)
    return tex


def origin(M, k):
    """Image position of model coordinates: returns f(x, y, z) -> (px, py) for render(k)."""
    th = k * math.pi / 4
    c, sn = math.cos(th), math.sin(th)
    if k % 2 == 0:
        c, sn = float(round(c)), float(round(sn))
    B = M.bounds()
    rot = lambda x, y: (c * x - sn * y, sn * x + c * y)
    xs, sys_ = [], []
    for p in M.prims:
        b = p[2]
        for x in (b[0], b[3]):
            for y in (b[1], b[4]):
                xw, yw = rot(x, y)
                xs.append(xw)
                sys_ += [yw - b[2], yw - b[5]]
    f = M.foot or (B[0], B[1], B[3], B[4])
    fc = [rot(x, y) for x in (f[0], f[2]) for y in (f[1], f[3])]
    fx0, fx1 = min(p[0] for p in fc), max(p[0] for p in fc)
    cxw = (fx0 + fx1) / 2.0
    half = int(math.ceil(max(cxw - min(xs), max(xs) - cxw) - 1e-6)) + 1
    top = int(math.floor(min(sys_) + 1e-6)) - 1

    def f2(x, y, z):
        xw, yw = rot(x, y)
        return (xw - (cxw - half), yw - z - top)
    return f2


def padded(im, p):
    """Room for glow: p empty pixels left, right and above (the anchor, bottom centre, stays)."""
    out = Img(im.w + 2 * p, im.h + p)
    out.paste(im, p, p)
    return out


def glow_at(points, pad=4):
    """post(im, k, M): dithered glow around model points [(x, y, z, rx, ry, ramp)] after the outline."""
    def post(im, k, M):
        f = origin(M, k)
        out = padded(im, pad)
        for x, y, z, rx, ry, ramp in points:
            px, py = f(x, y, z)
            PB.glow(out, px + pad, py + pad, rx, ry, ramp)
        return out
    return post


POST = {}      # name -> post(im, k, model)
ONCE = set()   # names registered in one direction only


# ───────────────────────── lab / studio ─────────────────────────
def m_flasks():
    M = Model()
    M.box(1, 1, 0, 28, 10, 2, fl('slate', 1.8))

    def front(u, v):
        if u < 1 or u > 29 or int(u) in (9, 10, 19, 20):
            return ('white', 1.8)
        if 2 <= v <= 3 and int(u) % 10 in (3, 4, 5, 6):
            return ('slate', 2.6)
        return ('white', 2.9)

    def back(u, v):
        if 4 <= u <= 12 and 1 <= v <= 5:
            return ('slate', 2.0 if int(v) % 2 else 1.0)
        if 20 <= u <= 22 and 2 <= v <= 4:
            return ('dark', 2.0)
        return ('white', 2.4)
    M.box(0, 0, 2, 30, 12, 7, tex=fl('white', 2.6), front=front, back=back)
    M.box(18, -1, 0, 2, 1, 6, fl('dark', 2.0))                         # cable down the back
    M.box(0, 0, 9, 30, 12, 2, tex=fl('white', 3.4), top=lambda u, v: ('white', 2.6 - (0.6 if (u < 1 or u > 29 or v < 1) else 0)))
    M.cone(5, 6, 11, 3.6, 6, lambda u, v: ('teal', 3.2 if v < 3 else 2.2))        # conical flask
    M.cyl(5, 6, 15, 1.3, 4, fl('glass', 3.4), top=fl('white', 2.4))
    M.box(10, 3, 11, 5, 5, 3, fl('purple', 2.8), top=fl('purple', 2.4))        # notebook / box
    M.cyl(17, 6, 11, 2.0, 2, fl('slate', 2.0))                                 # burner with round flask
    M.cyl(17, 6, 13, 1, 1, fl('lava', 3.0))
    M.dome(17, 6, 14, 3.2, 5, lambda u, v: ('red', 3.2 if v < 2 else 2.4))
    M.cyl(17, 6, 18, 1.1, 3, fl('glass', 3.4), top=fl('white', 2.4))
    M.box(22, 3, 11, 7, 6, 2, fl('wood', 2.6), top=fl('wood', 2.0))            # test tube rack
    for i, c in enumerate(('yellow', 'pink', 'blue')):
        M.cyl(23.5 + i * 2.2, 6, 13, 1.0, 4 + (i % 2), fl(c, 3.2), top=fl(c, 2.4))
    return M


def m_microscope():
    M = Model()
    M.box(0, 1, 7, 14, 10, 2, fl('wood', 3.2), top=lambda u, v: ('wood', 2.4 - (0.5 if int(u) % 5 == 0 else 0)))
    legs4(M, 1, 2, 12, 8, 7, fl('wood', 2.0))
    M.box(1, 2, 3, 12, 1.5, 1.5, fl('wood', 1.6))
    M.box(3, 3, 9, 8, 7, 2, fl('dark', 3.0), top=fl('dark', 2.4))             # foot
    M.box(6, 3, 11, 2.5, 2.5, 10, fl('slate', 2.6))                           # arm
    M.box(4, 5, 14, 6, 5, 1.5, fl('slate', 3.2), top=lambda u, v: ('glass', 2.6) if 2 <= u <= 4 and 1 <= v <= 3 else ('slate', 2.4))
    M.box(5.5, 3, 19, 3.5, 6, 2.5, fl('dark', 3.0), top=fl('slate', 1.6))     # head
    M.cyl(7.2, 8, 16, 1.6, 3, fl('white', 3.2))                              # objective
    M.cyl(7.2, 8, 21.5, 1.5, 3, fl('white', 3.4), top=fl('dark', 1.6))       # eyepiece tube
    M.box(3.5, 4, 17, 2, 2, 2, fl('gold', 3.0))                              # focus knobs
    M.box(9, 4, 17, 2, 2, 2, fl('gold', 3.0))
    return M


def m_easel():
    M = Model()
    w = fl('wood', 2.6)
    beam(M, (2, 11, 0), (6, 4.5, 22), 1.0, w)
    beam(M, (12, 11, 0), (8, 4.5, 22), 1.0, w)
    beam(M, (7, 0.5, 0), (7, 4.5, 22), 1.0, fl('wood', 2.0))
    M.box(1, 8, 5, 12, 3.5, 1.5, fl('wood', 3.0), top=fl('wood', 2.6))        # ledge

    def paint(u, v):
        if u < 1 or u >= 11 or v < 1 or v >= 13:
            return ('white', 3.6)
        if v > 8 - (2 if 3 < u < 8 else 0):
            return ('leaf', 3.2 if u < 6 else 2.6)
        if 6 <= u <= 8 and 2 <= v <= 4:
            return ('yellow', 3.6)
        return ('sea', 3.4)

    def back(u, v):
        if u < 1.5 or u >= 10.5 or v < 1.5 or v >= 12.5 or 5 <= u < 7 or 6 <= v < 8:
            return ('wood', 2.8)
        return ('cream', 2.4)
    M.box(1, 7, 6.5, 12, 1.6, 14, tex=fl('wood', 2.6), front=paint, back=back, top=fl('wood', 2.6))
    return M


def _tripod_legs(M, ax, ay, az, tex, spread=6):
    beam(M, (ax, ay, az), (ax - spread, ay + spread * 0.7, 0), 0.9, tex)
    beam(M, (ax, ay, az), (ax + spread, ay + spread * 0.7, 0), 0.9, tex)
    beam(M, (ax, ay, az), (ax, ay - spread, 0), 0.9, tex)


def m_tripod():
    M = Model()
    _tripod_legs(M, 7, 6, 17, fl('slate', 1.8))
    M.cyl(7, 6, 15, 1.5, 3, fl('slate', 2.6))

    def back(u, v):
        if 1 <= u < 6 and 1 <= v < 5:
            return ('teal', 3.4 if (u + v) % 4 < 2 else 2.8)
        if u >= 7 and 2 <= v < 4:
            return ('red', 3.0)
        return ('dark', 3.4)
    M.box(2.5, 3, 18, 9, 6, 7, tex=fl('dark', 3.2), top=fl('slate', 1.6), back=back,
          front=lambda u, v: ('dark', 3.4) if v > 1 else ('slate', 2.8))
    M.box(4.5, 9, 19, 5, 3, 5, tex=fl('slate', 2.2), top=fl('slate', 1.8),
          front=lambda u, v: ('glass', 3.6 if (u < 2.5 and v < 2.5) else 2.6) if 1 <= u < 4 and 1 <= v < 4 else ('dark', 3.2))
    M.box(3.5, 4, 25, 3, 3, 2, fl('white', 2.8), top=fl('white', 2.6))        # flash
    M.box(9, 5, 25, 2, 2, 1, fl('red', 3.0))
    return M


def m_spot():
    M = Model()
    _tripod_legs(M, 7, 6, 12, fl('slate', 1.8))
    M.cyl(7, 6, 0, 1.0, 17, fl('slate', 2.6))

    def front(u, v):
        if u < 1.5 or u >= 9.5 or v < 1.5 or v >= 9.5:
            return ('dark', 3.2)
        d = math.hypot(u - 5.5, v - 5.5)
        return ('yellow', 4.2 if d < 2.2 else 3.4 if d < 3.6 else 2.8)

    def back(u, v):
        if 2 <= u < 9 and int(v) % 3 == 1:
            return ('dark', 1.6)
        return ('slate', 2.4)
    M.box(1.5, 4, 16, 11, 4, 11, tex=fl('slate', 2.2), top=fl('slate', 1.8), front=front, back=back)
    M.box(0.5, 6, 17, 1.2, 4.5, 9, fl('dark', 3.0))                           # barn doors
    M.box(12.3, 6, 17, 1.2, 4.5, 9, fl('dark', 3.0))
    M.box(1.5, 6, 27, 11, 4, 1.2, fl('dark', 3.0), top=fl('dark', 2.6))
    M.box(5, 2.5, 19, 4, 1.5, 3, fl('dark', 2.6))                             # cable box
    M.foot = (0, 0, 14, 12)
    return M


def _spot_post(im, k, M):
    if k not in (7, 0, 1):
        return im
    return glow_at([(7, 8, 21.5, 9, 9, 'yellow')], 5)(im, k, M)


def m_backdrop():
    M = Model()
    pole = fl('slate', 2.0)
    for x in (0, 44):
        M.box(x, 5, 0, 2, 2, 38, pole)
        M.box(x - 0.5, 1, 0, 3, 10, 1.5, fl('dark', 3.0), top=fl('slate', 1.4))
        beam(M, (x + 1, 2, 1), (x + 1, 6, 9), 0.9, pole)
    M.box(0, 4.5, 37, 46, 3, 3, tex=fl('cream', 3.2), top=lambda u, v: ('cream', 2.6 - (0.8 if (u < 2 or u > 44) else 0)),
          left=fl('wood', 2.4), right=fl('wood', 2.4))

    def paper(u, v):
        return ('white', 3.7 - (0.5 if v > 30 else 0) - (0.3 if (u < 1 or u > 39) else 0))

    def pback(u, v):
        if (4 <= u < 8 or 32 <= u < 36) and 2 <= v < 5:
            return ('cream', 3.0)                                             # tape
        return ('white', 2.4 - (0.5 if int(v) % 9 == 8 else 0))
    M.box(3, 6, 1, 40, 1.4, 36, tex=fl('white', 2.6), front=paper, back=pback)
    M.box(3, 7, 0, 40, 5, 1.2, fl('white', 3.4), top=fl('white', 2.6))        # sweep on the floor
    return M


def m_seats():
    M = Model()

    def bfront(u, v):
        if v < 2:
            return ('red', 3.4)
        if 3 <= u < 10 and int(v) in (5, 9):
            return ('red', 2.0)
        return ('red', 2.9 - (0.4 if (u < 1 or u >= 12) else 0))

    def bback(u, v):
        if 4 <= u < 9 and 3 <= v < 6:
            return ('gold', 2.6)                                              # seat number plate
        if v > 11:
            return ('dark', 3.0)
        return ('red', 1.8 - (0.5 if (u < 1 or u >= 12 or v < 1) else 0))
    for i, x in enumerate((2, 17, 32)):
        M.box(x + 1, 4, 0, 11, 7, 3, fl('dark', 3.0))
        M.box(x, 3, 3, 13, 9, 4, tex=fl('red', 2.6), top=lambda u, v: ('red', 2.6 - (0.5 if v < 1.5 else 0) + (0.3 if 3 < u < 10 else 0)),
              front=lambda u, v: ('red', 2.8 if v < 2 else 2.2))
        M.box(x, 0.5, 3, 13, 3, 15, tex=fl('red', 2.2), front=bfront, back=bback, top=fl('red', 2.6))
    for x in (0, 15, 30, 45):
        M.box(x, 2, 0, 2, 9.5, 10, fl('wood', 2.2), top=fl('gold', 1.8))
    M.foot = (0, 0, 47, 12)
    return M


def m_cardtable():
    M = Model()

    def top(u, v):
        if 2 <= u < 21 and 1.5 <= v < 10.5:
            for i, c in enumerate(('red', 'blue', 'blue')):
                x0 = 3.5 + i * 6
                if x0 <= u < x0 + 5 and 2.5 <= v < 9.5:
                    return ('gold', 1.6) if (u - x0 < 1 or u - x0 >= 4 or v < 3.5 or v >= 8.5) else (c, 2.2)
            return ('white', 2.9 - (0.9 if (u < 3 or u >= 20 or v < 2.5 or v >= 9.5) else 0))
        return ('wood', 2.6 - (0.5 if int(u) % 7 == 0 else 0))

    def drawer(u, v):
        if 3 <= u < 10 and v < 2.6:
            return ('wood', 3.4) if not (5 <= u < 8 and 1 <= v < 2) else ('gold', 3.0)
        return ('wood', 2.6)
    M.box(0, 0, 9, 30, 12, 2, tex=fl('wood', 3.2), top=top)
    M.box(1, 1, 6, 28, 10, 3, tex=fl('wood', 2.4), left=drawer, right=drawer)
    legs4(M, 1, 1, 28, 10, 6, fl('wood', 2.0))
    M.box(3, 9.5, 2, 24, 1.2, 1.5, fl('wood', 1.8))
    M.cyl(26, 3, 11, 1.6, 1, fl('slate', 2.0))                                # desk lamp
    M.cyl(26, 3, 11, 0.9, 8, fl('slate', 2.6))
    beam(M, (26, 3, 18.5), (21.5, 4.5, 18.5), 0.9, fl('slate', 2.4))
    M.box(19.5, 2.5, 16, 4, 4, 2.5, fl('gold', 2.8), top=fl('gold', 2.0))
    M.box(22, 2, 11, 3, 2, 1, fl('yellow', 3.0))                              # pencil stub
    return M


# ───────────────────────── gym ─────────────────────────
def m_treadmill():
    M = Model()

    def belt(u, v):
        if u < 2 or u >= 10:
            return ('slate', 2.2)
        return ('dark', 2.6 - (0.9 if int(v) % 4 == 0 else 0))
    M.box(1, 5, 0, 12, 23, 3, tex=fl('slate', 2.0), top=belt,
          front=lambda u, v: ('red', 3.2) if (8 <= u < 10 and v >= 1) else ('dark', 3.2))

    def hood_back(u, v):
        if 2 <= u < 10 and int(v) % 2 == 1 and v < 5:
            return ('dark', 1.4)
        if u >= 9 and v >= 5:
            return ('red', 2.6)
        return ('slate', 2.4)
    M.box(1, 0, 0, 12, 6, 6, tex=fl('slate', 2.4), top=fl('slate', 1.8), back=hood_back, front=fl('dark', 3.0))
    M.box(5, -1, 0, 2, 1, 3, fl('dark', 2.2))                                 # mains cable
    for x in (1, 11):
        M.box(x, 2, 6, 2, 2, 12, fl('slate', 2.2))
        M.box(x, 4, 13, 2, 9, 2, fl('dark', 3.2), top=fl('dark', 2.6))        # hand rails
    M.box(1, 1, 17, 12, 4, 5, tex=fl('dark', 3.2), top=fl('slate', 1.6),
          front=lambda u, v: ('teal', 3.6 if int(u + v) % 3 else 3.0) if (3 <= u < 9 and 1 <= v < 4) else ('dark', 3.2),
          back=lambda u, v: ('slate', 1.8) if 2 <= u < 10 and 1 <= v < 4 else ('dark', 2.8))
    M.foot = (0, 0, 14, 28)
    return M


def m_bag():
    M = Model()
    M.box(0, 1, 0, 14, 10, 2, fl('slate', 2.0), top=fl('slate', 1.6))
    M.box(1, 5, 2, 2.5, 2.5, 27, fl('slate', 2.6))
    M.box(1, 4.7, 27, 9, 3, 2, fl('slate', 2.6), top=fl('slate', 2.0))
    beam(M, (2, 6, 21), (7, 6, 28), 0.8, fl('slate', 2.0))
    M.cyl(8.5, 6, 24, 0.9, 3.5, fl('white', 2.2))                               # chain

    def bag(u, v):
        if 2 <= v < 4 or 12 <= v < 14:
            return ('white', 3.0)
        return ('red', 2.9 - (0.4 if int(v) == 9 else 0))
    M.cyl(8.5, 6, 7, 4.2, 16, bag, top=fl('red', 1.8))
    M.dome(8.5, 6, 23, 4.2, 1.5, fl('red', 2.6))
    return M


def m_horse():
    M = Model()
    lg = fl('slate', 2.0)
    for x0, x1 in ((6, 3), (24, 27)):
        for y0, y1 in ((4, 1.5), (8, 10.5)):
            beam(M, (x0, y0, 9), (x1, y1, 0), 1.0, lg)
    M.box(4, 5.3, 4, 22, 1.4, 1.4, fl('slate', 1.6))
    leather = lambda u, v: ('dirt', 3.6 if v < 1.5 else 3.0 - (0.5 if v > 4.5 else 0))
    M.box(2, 2, 9, 26, 8, 5, tex=leather, top=lambda u, v: ('dirt', 2.9 - (0.5 if (v < 1 or u < 1 or u > 25) else 0)))
    hcyl(M, 'y', 2, 10, 2.5, 11.5, 2.5, fl('dirt', 3.0), n=8)                  # rounded ends
    hcyl(M, 'y', 2, 10, 27.5, 11.5, 2.5, fl('dirt', 2.6), n=8)
    M.box(2, 2, 8, 26, 8, 1, fl('wood', 2.0))
    for x in (10, 18):                                                        # pommels
        M.box(x, 3.5, 14, 2, 1.5, 4, fl('slate', 3.0))
        M.box(x, 7, 14, 2, 1.5, 4, fl('slate', 3.0))
        M.box(x, 3.5, 17, 2, 5, 1.5, fl('white', 3.0), top=fl('white', 2.6))
    return M


def m_benchpress():
    M = Model()
    fr = fl('dark', 3.2)
    for x in (7, 21):
        M.box(x, 1, 0, 2, 2, 18, fr)
        M.box(x - 0.5, 0.5, 0, 3, 5, 1.5, fr, top=fl('slate', 1.4))
        M.box(x, 3, 16, 2, 2, 2, fl('slate', 2.6))                            # bar hooks
    M.box(7, 1.2, 8, 16, 1.6, 1.6, fr)
    M.box(12, 3, 0, 6, 1.5, 6, fr)                                            # bench legs
    M.box(12, 10, 0, 6, 1.5, 6, fr)
    M.box(11, 1.5, 6, 8, 11, 2.5, tex=fl('red', 2.8), top=lambda u, v: ('red', 2.6 - (0.4 if int(v) in (3, 7) else 0) - (0.4 if (u < 1 or u >= 7) else 0)),
          front=lambda u, v: ('red', 3.2 if v < 1 else 2.4))
    hcyl(M, 'x', 0, 30, 2.2, 18.2, 1.0, fl('white', 2.6), n=6)                 # bar

    def plate(u, v):
        d = math.hypot(u - 5.5, v - 5.5)
        return ('slate', 2.8) if d < 1.6 else ('dark', 3.4 if 3 < d < 4.2 else 2.6)
    for a0, a1, r in ((1, 3.5, 5.5), (3.5, 5, 4.0), (26.5, 29, 5.5), (25, 26.5, 4.0)):
        hcyl(M, 'x', a0, a1, 2.2 + (5.5 - r) * 0, 18.2, r, fl('dark', 2.8), end=plate if r > 5 else fl('slate', 2.0), n=10)
    M.foot = (0, 0, 30, 12)
    return M


# ───────────────────────── clinic ─────────────────────────
def m_screen():
    M = Model()
    pts = ((1, 3.5), (10.5, 9), (20, 3), (29, 8.5))
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, y1 - y0)

        def cloth(u, v, L=L):
            if u < 1.6 or u > L - 1.6 or v < 2 or v > 21 or 11 <= v < 12.5:
                return ('white', 3.0)
            return ('glass', 4.0 - (0.9 if int(u) % 3 == 0 else 0))
        slab(M, x0, y0, x1, y1, 1.4, 3, 27, cloth, top=fl('white', 2.6))
    for x, y in pts:
        M.box(x - 1, y - 1, 0, 2, 2, 27.5, fl('white', 2.2), top=fl('white', 2.6))
        M.box(x - 1.5, y - 1.5, 0, 3, 3, 1.5, fl('slate', 2.2))
    M.foot = (0, 0, 30, 12)
    return M


def m_iv():
    M = Model()
    M.box(1, 5, 0, 10, 2, 1.5, fl('slate', 2.4))
    M.box(5, 1, 0, 2, 10, 1.5, fl('slate', 2.4))
    M.cyl(6, 6, 0, 1.0, 30, fl('white', 2.8))
    M.box(1.5, 5, 29, 9, 2, 1.5, fl('white', 3.0), top=fl('white', 2.6))

    def bag(u, v):
        if v < 1:
            return ('white', 3.4)
        return ('teal', 3.4) if v > 3.5 else ('glass', 3.8)
    M.box(1, 4.5, 20, 4, 3, 8, tex=bag, top=fl('white', 2.4))
    M.box(2.5, 5.5, 28, 1.2, 1.2, 1.5, fl('slate', 2.6))
    beam(M, (3, 6, 20), (4.5, 8, 9), 0.7, fl('glass', 3.4))                   # tube
    M.box(8.5, 5.4, 22, 2, 1.4, 5, fl('white', 3.2))                          # chart clip
    return M


def m_medcab():
    M = Model()

    def front(u, v):
        if v < 2 or u < 1 or u >= 13:
            return ('white', 3.0)
        if v < 15:
            if 6 <= u < 8 or int(v) == 8:
                return ('white', 3.4)
            if int(v) in (6, 7, 12, 13):
                c = ('red', 'teal', 'yellow', 'blue', 'pink')[int(u * 1.3 + v // 8) % 5]
                return (c, 3.0) if int(u) % 2 else ('glass', 3.4)
            return ('glass', 3.4 if (u + v) % 7 < 2 else 2.9)
        if v < 16.5:
            return ('white', 2.6)
        if (6 <= u < 8 and 18 <= v < 25) or (3.5 <= u < 10.5 and 20.5 <= v < 22.5):
            return ('red', 3.2)
        return ('white', 3.6)

    def side(u, v):
        if 2 <= u < 8 and (int(v) in (2, 14, 17, 26)) or (2 <= v < 27 and int(u) in (2, 7)):
            return ('white', 2.2)
        return ('white', 3.0)

    def back(u, v):
        if int(v) in (3, 4, 22, 23):
            return ('slate', 2.8)                                             # wall rails
        return ('white', 2.2 - (0.4 if int(u) == 7 else 0))
    M.box(1, 1, 0, 12, 9, 2, fl('slate', 2.2))
    M.box(0, 0, 2, 14, 11, 27, tex=side, front=front, back=back, top=lambda u, v: ('white', 2.9 - (0.5 if (u < 1 or u >= 13 or v < 1) else 0)))
    M.box(8, 3, 29, 4, 4, 3, fl('cream', 3.0), top=fl('cream', 2.6))          # box of bandages on top
    return M


# ───────────────────────── works ─────────────────────────
def m_press():
    M = Model()

    def bfront(u, v):
        if v > 8:
            return ('slate', 1.6)
        if int(u) in (0, 39) or v < 1:
            return ('slate', 3.2)
        return ('slate', 2.6)

    def bback(u, v):
        if 5 <= u < 17 and 2 <= v < 8:
            return ('dark', 3.2) if (int(v) % 2 == 0) else ('slate', 1.8)     # vent
        if 22 <= u < 34 and 1 <= v < 9:
            return ('slate', 3.0) if (u < 23 or u >= 33 or v < 2 or v >= 8) else ('slate', 2.2)   # service door
        return ('slate', 2.6)
    M.box(0, 2, 0, 40, 22, 10, tex=fl('slate', 2.6), front=bfront, back=bback, top=fl('slate', 2.6))

    def case(u, v):
        if u < 1.5 or u >= 26.5 or v < 1 or v >= 9:
            return ('white', 2.4)
        cu, cv = int((u - 2) // 4), int((v - 1) // 4)
        if (u - 2) % 4 < 3 and (v - 1) % 4 < 3:
            return (('red', 'blue', 'yellow', 'teal', 'orange', 'purple')[(cu + cv * 2) % 6], 2.6)
        return ('white', 2.9)
    M.shed(6, 22, 4, 28, 6, 8, tex=case, side=fl('slate', 2.4), low='front')   # type case
    for x in (3, 31):
        M.box(x, 9, 10, 4, 4, 21, lines('wood', 2.8, 5))
    M.box(1, 7, 30, 36, 8, 5, tex=lines('wood', 3.0, 4, 0.4), top=lambda u, v: ('wood', 2.4 - (0.5 if int(u) % 9 == 0 else 0)))
    M.box(8, 4, 10, 22, 16, 3, fl('dark', 3.2), top=lambda u, v: ('white', 3.0) if (3 <= u < 19 and 2 <= v < 9) else ('dark', 2.4))
    hcyl(M, 'x', 8, 30, 20.5, 14.5, 2.0, fl('dark', 3.0), n=8)                 # ink roller
    M.box(9, 5, 21, 20, 13, 4, tex=lines('gold', 3.0, 2, 0.5), top=fl('gold', 2.2))   # platen
    M.cyl(19, 11, 25, 2.2, 5, lines('slate', 2.8, 2, 0.7))                    # screw
    M.box(1, 17, 10, 5, 6, 4, lines('white', 3.4, 2, 0.7), top=fl('white', 2.8))      # printed sheets

    def wheel(u, v):
        a, b = u - 9, v - 9
        d = math.hypot(a, b)
        if d > 6.6:
            return ('gold', 2.6)
        if d < 2.2:
            return ('gold', 3.4)
        if abs(a) < 1 or abs(b) < 1 or abs(abs(a) - abs(b)) < 1.3:
            return ('gold', 3.0)
        return ('dark', 2.6)
    M.box(37, 9, 0, 3.5, 6, 22, fl('slate', 2.2), top=fl('slate', 2.0))       # bearing stand
    hcyl(M, 'x', 35, 41, 12, 20, 1.5, fl('slate', 2.8), n=6)
    hcyl(M, 'x', 41, 44, 12, 20, 9, lines('gold', 2.6, 2, 0.5, horiz=False), end=wheel, n=14)
    M.box(44, 11, 25, 2, 2, 2, fl('wood', 2.8))                               # crank handle
    M.foot = (-1, 0, 45, 28)
    return M


def m_paper():
    M = Model()
    M.box(1, 1, 6, 12, 10, 2, fl('wood', 3.0), top=fl('wood', 2.2))
    legs4(M, 2, 2, 10, 8, 6, fl('wood', 2.0))

    def top(u, v):
        if 1 <= v < 4 and 1 <= u < 4:
            return ('red', 2.0)
        if 1 <= v < 4 and 5 <= u < 8:
            return ('blue', 2.0)
        if int(v) in (5, 7) and 1 <= u < 9:
            return ('white', 0.8)
        return ('white', 2.6)
    M.box(2, 2, 8, 10, 8, 7, tex=lines('white', 3.4, 2, 0.9), top=top)
    return M


def m_console():
    M = Model()

    def body_front(u, v):
        if v > 8.5:
            return ('dark', 2.6)
        if 2 <= u < 18 and int(v) % 2 == 1 and v > 2:
            return ('dark', 2.4)                                              # grille
        if 21 <= u < 27 and 3 <= v < 6:
            return ('slate', 3.4)
        return ('slate', 2.4)

    def back(u, v):
        if u < 1 or u >= 29 or v < 1:
            return ('slate', 2.8)
        if 3 <= v < 6 and int(u) % 4 in (1, 2) and u < 22:
            return (('dark', 1.0), ('gold', 2.6), ('red', 2.6), ('teal', 2.8))[int(u // 4) % 4]   # sockets
        if 10 <= v < 18 and 20 <= u < 27:
            return ('dark', 1.6) if int(v) % 2 else ('slate', 1.6)            # fan grille
        return ('dark', 3.0)
    M.box(0, 1, 0, 30, 11, 10, tex=fl('slate', 2.4), front=body_front, back=fl('dark', 3.0))

    def panel(u, v):
        if u < 1 or u >= 29:
            return ('slate', 2.4)
        if u < 16:
            if int(u) % 3 == 1 and int(v) % 3 == 1:
                return (('red', 'yellow', 'teal', 'orange', 'blue')[int(u // 3) % 5], 2.8)
            return ('dark', 2.4)
        if int(u) % 3 == 0:
            return ('white', 3.0) if int(v + u // 3) % 5 in (1, 2) else ('dark', 1.6)   # faders
        return ('slate', 1.8)
    M.shed(0, 4, 10, 30, 8, 4, tex=panel, side=fl('slate', 2.4), low='front')

    def riser(u, v):
        if u < 1 or u >= 29 or v < 1:
            return ('slate', 3.0)
        if 2 <= u < 13 and 2 <= v < 7:
            if abs((v - 4.5) - 1.6 * math.sin(u * 1.1)) < 0.9:
                return ('teal', 4.0)
            return ('teal', 1.6)
        if 15 <= u < 28 and 2 <= v < 7:
            cx = 17 + 4 * int((u - 15) // 4)
            d = math.hypot(u - cx - 0.5, v - 4.5)
            return ('white', 3.6) if d < 1.7 and not (v < 4.5 and abs(u - cx - 0.5) < 0.6) else ('red', 3.0) if d < 1.7 else ('dark', 3.2)
        return ('dark', 3.2)
    M.box(0, 1, 10, 30, 3.5, 12, tex=fl('slate', 2.4), front=riser, back=fl('dark', 3.0), top=fl('slate', 2.0))
    M.box(0, 0.4, 0, 30, 0.8, 22, tex=back, top=fl('slate', 2.0))            # back panel
    for x, c, h in ((5, 'red', 17), (9, 'gold', 17), (13, 'dark', 16), (17, 'teal', 12)):
        M.box(x, -0.8, 0, 1.6, 1.4, h, fl(c, 2.4 if c != 'dark' else 1.4))    # cables down to the floor
    M.box(5, -2.5, 0, 14, 2, 1.2, fl('dark', 2.6))
    M.foot = (0, 0, 30, 12)
    return M


def m_radio():
    M = Model()
    M.box(0, 0, 9, 30, 12, 2, fl('wood', 3.2), top=lambda u, v: ('wood', 2.5 - (0.5 if int(v) % 4 == 0 else 0)))
    M.box(1, 1, 6, 28, 10, 3, fl('wood', 2.4))
    legs4(M, 1, 1, 28, 10, 6, fl('wood', 2.0))

    def front(u, v):
        if u < 1 or u >= 15 or v < 1 or v >= 9:
            return ('slate', 3.2)
        if 2 <= u < 8 and 2 <= v < 5:
            return ('yellow', 3.8) if int(u) != 5 else ('red', 3.0)           # tuning dial
        if 2 <= u < 8 and 6 <= v < 8:
            return ('yellow', 3.4) if int(u) % 3 != 1 else ('slate', 2.0)     # knobs
        if 9 <= u < 14 and 2 <= v < 8:
            return ('dark', 2.6) if int(v) % 2 == 0 else ('slate', 2.6)       # speaker
        return ('slate', 2.4)

    def rback(u, v):
        if u < 1 or u >= 15 or v < 1:
            return ('slate', 2.8)
        if 2 <= u < 9 and int(v) % 2 == 0 and v < 7:
            return ('dark', 1.6)
        if 10 <= u < 14 and 2 <= v < 5:
            return ('gold', 2.8) if int(u) % 2 == 0 else ('dark', 1.4)
        return ('slate', 1.8)
    M.box(2, 2, 11, 16, 7, 10, tex=fl('slate', 2.4), front=front, back=rback, top=fl('slate', 2.0))
    M.box(5, 4, 21, 9, 2, 1.5, fl('dark', 3.0))                               # handle
    M.cyl(15.5, 3.5, 21, 0.9, 8, fl('white', 2.6))                            # aerial
    M.box(11, 0.8, 0, 1.6, 1.4, 18, fl('dark', 2.0))                          # cables from the back to the floor
    M.box(14, 0.8, 9, 1.6, 1.4, 6, fl('red', 2.4))
    M.box(14, -0.6, 0, 1.6, 1.6, 10, fl('red', 2.4))
    M.box(20, 6, 11, 8, 5, 1.2, fl('wood', 2.0), top=fl('wood', 1.4))         # morse key
    beam(M, (21, 8.5, 13), (27, 8.5, 12.5), 0.8, fl('gold', 3.0))
    M.cyl(21.5, 8.5, 12, 1.4, 2.2, fl('dark', 3.0))
    ring(M, (24, 3, 11), 3.2, (1, 0, 0), (0, 0, 1), 0.8, fl('dark', 3.2), n=5, a0=0, a1=math.pi)   # headphones
    M.box(19.6, 2, 11, 2.4, 2, 3, fl('slate', 2.6))
    M.box(26, 2, 11, 2.4, 2, 3, fl('slate', 2.6))
    M.foot = (0, 0, 30, 12)
    return M


def m_lens():
    M = Model()
    M.cyl(0, 0, 0, 12, 2, lambda u, v: ('gold', 2.4 - (0.6 if int(u) % 8 == 0 else 0)),
          top=lambda u, v: ('gold', 1.2 if int(math.hypot(u - 12, v - 12)) not in (10,) else 0.2))
    M.cyl(0, 0, 2, 8.5, 4, lambda u, v: ('gold', 3.6 if v < 1.5 else 2.8 - (0.6 if int(u) % 6 == 0 else 0)), top=fl('gold', 2.0))
    R = 7.0

    def glass(u, v):
        a = u / R - math.pi                                                  # 0 = front
        d = math.hypot(a * R / 4.2, (v - 10.5) / 6.0)
        if d < 1.0:
            return ('white', 4.2) if d < 0.45 else ('yellow', 3.8 if d < 0.75 else 2.8)
        if int(v) % 4 == 3:
            return ('glass', 1.4)                                             # prism rings
        if int(u + 2) % 6 == 0:
            return ('glass', 1.6)
        return ('glass', 3.4 if a < -0.3 else 2.6)
    M.cyl(0, 0, 6, R, 20, glass)
    M.dome(0, 0, 26, R, 4.5, lambda u, v: ('glass', 2.6 - (1.0 if int(u + 2) % 6 == 0 else 0)))
    M.cyl(0, 0, 29.5, 3.0, 2, fl('gold', 3.0), top=fl('gold', 2.4))
    M.cone(0, 0, 31.5, 2.0, 3.5, fl('gold', 3.2))
    for a in range(4):
        an = math.pi / 4 + a * math.pi / 2
        x, y = (R + 0.6) * math.cos(an), (R + 0.6) * math.sin(an)
        M.box(x - 1, y - 1, 6, 2, 2, 20.5, fl('gold', 2.8))
    M.foot = (-15, -14, 15, 14)
    return M


def m_anvil():
    M = Model()
    M.cyl(7, 6.5, 0, 5.5, 6, lambda u, v: ('wood', 2.6 - (0.6 if int(u) % 3 == 0 else 0)) if not 2 <= v < 4 else ('slate', 2.4),
          top=lambda u, v: ('plank', 3.0 if int(math.hypot(u - 5.5, v - 5.5)) % 2 else 2.2))
    st = fl('slate', 2.2)
    M.box(3.5, 4.5, 6, 7, 4, 2, st, top=fl('slate', 1.2))                      # foot
    M.box(5, 5, 8, 4, 3, 3.5, fl('slate', 1.8))                                # waist
    M.box(2, 4, 11.5, 8.5, 5, 3.5, lambda u, v: ('white', 1.8) if v < 1 else ('slate', 2.2), top=lambda u, v: ('white', 0.9 - (0.6 if (u < 1 or v < 1) else 0)))
    M.poly([(1, 0, 0, 14.5, None), (-1, 0, 0, -10.5, None), (0, 0, 1, 15.0, fl('white', 0.6)), (0, 0, -1, -11.5, None),
            (0.55, 1, 0, 0.55 * 10.5 + 9.0, fl('slate', 2.6)), (0.55, -1, 0, 0.55 * 10.5 - 4.0, fl('slate', 2.4)),
            (0.7, 0, -1, 0.7 * 10.5 - 11.5, fl('slate', 1.6))], (10.5, 4, 11.5, 14.5, 9, 15))   # horn
    M.box(0.5, 5, 12.5, 1.5, 3, 2.5, fl('slate', 2.4), top=fl('slate', 2.6))   # heel
    M.box(5, 5.5, 15, 2, 2, 0.6, fl('dark', 2.0))                              # hardy hole
    M.foot = (0, 0, 14, 12)
    return M


def m_sacks():
    M = Model()

    def sack(mark, w):
        def tex(u, v):
            if 1.5 <= v < 3:
                return (mark, 3.0)
            return ('cream', 3.3 - (0.5 if (u < 1 or u >= w - 1) else 0))
        return tex

    def one(x, y, z, w, d, mark, tie):
        M.box(x, y, z, w, d, 4, tex=sack(mark, w), left=sack(mark, d), right=sack(mark, d))
        M.hip(x, y, z + 4, w, d, 1.5, tex=fl('cream', 3.0), run=2.5,
              top=lambda u, v: (mark, 2.4) if (abs(u - (w - 5) / 2.0 - 0.5) < 2 and abs(v - (d - 5) / 2.0) < 1.6) else ('cream', 2.8))
        M.box(x + tie, y + d / 2.0 - 1.2, z + 2, 1.6, 2.4, 2.5, fl('thatch', 2.8))        # tied end
    one(1, 1, 0, 12, 10, 'red', 11.5)
    one(2, 2.5, 5.5, 10, 8, 'teal', -1.2)
    M.dome(2, 11, 0, 1.8, 1.2, fl('sand', 3.0))                                           # spilt grain
    M.foot = (0, 0, 14, 12)
    return M


def m_coil():
    M = Model()
    rope = lambda u, v: ('thatch', 2.9 - (1.1 if int(u + v * 2) % 4 < 1 else 0))

    def top(r):
        def tex(u, v):
            d = math.hypot(u - r, v - r)
            if d < 2.0:
                return ('dark', 1.6)
            return ('thatch', 2.9 if int(d) % 2 else 1.3)
        return tex
    M.cyl(7, 6.5, 0, 6.6, 2.5, rope, top=top(6.6))
    M.cyl(7, 6.5, 2.5, 5.0, 2, rope, top=top(5.0))
    beam(M, (12, 9, 1), (14.5, 12, 1), 0.9, fl('thatch', 2.8))                # loose end
    M.foot = (0, 0, 14, 13)
    return M


def m_anchor():
    M = Model()
    st = fl('slate', 2.4)
    M.box(2, 3, 0, 10, 6, 2, lines('plank', 2.8, 3, horiz=False), top=fl('plank', 2.0))
    M.box(6, 5, 2, 2.2, 2.2, 18, st)                                          # shank
    M.box(2, 5.1, 17, 10, 2, 2, fl('slate', 3.0), top=fl('slate', 2.4))       # stock
    ring(M, (7.1, 6.1, 22.5), 2.3, (1, 0, 0), (0, 0, 1), 0.8, fl('slate', 3.0), n=6)
    ring(M, (7.1, 6.1, 9.5), 6.2, (1, 0, 0), (0, 0, 1), 1.1, st, n=6, a0=math.pi * 1.05, a1=math.pi * 1.95)   # arms
    for x, sx in ((1.3, -1), (12.9, 1)):                                      # flukes
        M.poly([(0, 1, 0, 7.2, st), (0, -1, 0, -5.0, st), (0, 0, -1, -7.5, None), (sx, 0, 0.6, sx * x + 0.6 * 7.5 + 2.6, fl('slate', 3.0)),
                (-sx, 0, 0.5, -sx * x + 0.5 * 7.5 + 2.2, st)], (x - 3, 5.0, 7.5, x + 3, 7.2, 12.5))
    M.foot = (0, 0, 14, 12)
    return M


def m_shelf_metal():
    M = Model()
    post = fl('slate', 2.6)
    for x in (0, 28):
        for y in (0, 10):
            M.box(x, y, 0, 2, 2, 35, post)
    for z in (3, 13, 23, 33):
        M.box(0, 0, z, 30, 12, 1.5, fl('slate', 3.0), top=fl('slate', 2.2))
    beam(M, (1, 0.6, 4), (29, 0.6, 33), 0.7, fl('slate', 2.0))                # cross brace at the back
    beam(M, (29, 0.6, 4), (1, 0.6, 33), 0.7, fl('slate', 2.0))

    def item(x, y, z, w, d, h, ramp, label=None):
        def tex(u, v):
            if label and 1 <= v < h - 2 and 1 <= u < 4:
                return (label, 3.4)
            return (ramp, 3.0 - (0.5 if v < 1 else 0))
        M.box(x, y, z, w, d, h, tex=tex, top=fl(ramp, 2.2))
    item(3, 2, 4.5, 10, 8, 7, 'sand', 'white')
    item(15, 3, 4.5, 4, 6, 5, 'red')
    item(20, 3, 4.5, 4, 6, 6, 'teal')
    item(24, 4, 4.5, 3, 5, 4, 'gold')
    item(3, 3, 14.5, 4, 6, 6, 'blue')
    item(8, 3, 14.5, 4, 6, 5, 'orange')
    item(14, 2, 14.5, 12, 8, 7, 'cream', 'red')
    item(3, 2, 24.5, 11, 8, 6, 'sand', 'white')
    item(16, 3, 24.5, 3, 6, 6, 'red')
    item(20, 3, 24.5, 3, 6, 5, 'teal')
    item(24, 3, 24.5, 3, 6, 6, 'gold')
    item(18, 2, 34.5, 8, 7, 4, 'plank', 'white')
    return M


# ───────────────────────── arcane ─────────────────────────
def _runes(t=2.4, step=8, ramp='cobble'):
    def tex(u, v):
        if 3 <= v < 6 and 2 <= (u % step) < 5:
            return ('teal', 3.6) if not (int(v) == 4 and int(u % step) == 3) else ('teal', 2.0)
        return (ramp, t - (0.5 if v < 1 else 0))
    return tex


def m_altar():
    M = Model()
    M.box(0, 0, 0, 30, 12, 3, stone(2.2, 10, 3), top=fl('cobble', 1.8))
    M.box(2, 1, 3, 26, 10, 7, _runes(2.8, 6), top=fl('cobble', 2.0))

    def top(u, v):
        if (int(u) in (2, 25) and 2 <= v < 10) or (int(v) in (2, 9) and 2 <= u < 26):
            return ('teal', 2.6)
        return ('cobble', 2.6 - (0.5 if (u < 1 or v < 1) else 0))
    M.box(1, 0, 10, 28, 12, 2.5, fl('cobble', 3.2), top=top)
    M.box(10.5, 3.5, 12.5, 9, 4, 2, fl('cobble', 2.4), top=fl('cobble', 1.8))

    def tab(u, v):
        if u < 1.5 or u >= 8.5 or v < 1.5 or v >= 8.5:
            return ('slate', 3.4)
        if abs(u - 5) + abs(v - 5) < 2.4:
            return ('teal', 2.6) if abs(u - 5) + abs(v - 5) > 1.2 else ('foam', 3.0)
        return ('teal', 4.0)

    def tback(u, v):
        if (int(u) in (4, 5) and 2 <= v < 8) or (int(v) in (3, 4) and 2 <= u < 8):
            return ('teal', 3.0)
        return ('slate', 2.6)
    M.box(10, 4.5, 14.5, 10, 2.5, 10, tex=fl('slate', 2.8), front=tab, back=tback, top=fl('slate', 2.4))
    for x in (3.5, 26.5):                                                     # offering bowls
        M.cyl(x, 6, 12.5, 1.8, 2, fl('gold', 2.8), top=fl('teal', 2.6))
    return M


def m_brazier():
    M = Model()
    lg = fl('dark', 3.2)
    for a in range(3):
        an = math.pi / 2 + a * 2 * math.pi / 3
        beam(M, (7 + 1.5 * math.cos(an), 6 + 1.5 * math.sin(an), 11), (7 + 7 * math.cos(an), 6 + 5.5 * math.sin(an), 0), 0.9, lg)
    M.cyl(7, 6, 10, 3.2, 1.5, fl('slate', 2.2))
    M.cyl(7, 6, 11.5, 4.6, 2.5, lambda u, v: ('slate', 3.4 if v < 1 else 2.4),
          top=lambda u, v: ('slate', 1.2) if math.hypot(u - 4.6, v - 4.6) > 3.6 else ('lava', 0.4 + ((int(u) + int(v)) % 2) * 1.4))
    M.cone(7, 5.6, 13.5, 2.6, 9, lambda u, v: ('lava', 1.2 + v * 0.22))
    M.cone(5.4, 6.4, 13.5, 1.6, 5, lambda u, v: ('lava', 1.4 + v * 0.3))
    M.cone(8.7, 6.6, 13.5, 1.5, 4, lambda u, v: ('lava', 1.4 + v * 0.3))
    M.cone(7, 6.9, 13.5, 1.5, 5.5, lambda u, v: ('lava', 3.9))
    M.foot = (0, 0, 14, 12)
    return M


def m_stalag():
    M = Model()

    def rock(seed):
        return lambda u, v: ('rock', 2.0 + 1.6 * _s((u + seed) * 0.35, v * 0.22) - (0.5 if int(v) % 7 == 6 else 0))
    M.cone(7, 5.5, 0, 6.2, 26, rock(1))
    M.cone(11, 8.5, 0, 3.4, 12, rock(9))
    M.cone(3, 9, 0, 2.8, 7, rock(17))
    M.dome(8, 6, 0, 6.8, 2.5, rock(5))
    M.foot = (0, 0, 14, 12)
    return M


def _shard(M, cx, cy, w, h, ramp, t=3.0):
    tex = lambda u, v: (ramp, t + (0.5 if u < w * 0.4 else 0))
    M.box(cx - w / 2.0, cy - w / 2.0, 0, w, w, h * 0.62, tex)
    M.hip(cx - w / 2.0, cy - w / 2.0, h * 0.62, w, w, h * 0.38, fl(ramp, t + 0.3))


def m_crystal():
    M = Model()
    M.dome(7, 6, 0, 6.8, 3, lambda u, v: ('rock', 2.2 + 1.2 * _s(u * 0.4, v)))
    _shard(M, 7, 5, 5.5, 22, 'teal', 3.0)
    _shard(M, 2.8, 7, 4, 13, 'purple', 3.0)
    _shard(M, 11.2, 6.5, 4, 14, 'purple', 2.8)
    _shard(M, 7, 10, 3.5, 8, 'teal', 3.4)
    M.foot = (0, 0, 14, 12)
    return M


def m_candles():
    M = Model()
    ir = fl('dark', 3.2)
    M.cyl(7, 6, 0, 3.6, 1.5, ir, top=fl('slate', 1.4))
    M.cyl(7, 6, 1.5, 1.9, 1.5, ir)
    M.cyl(7, 6, 3, 1.1, 18, ir)
    M.cyl(7, 6, 11, 1.9, 2, fl('slate', 2.4))
    M.box(1, 5.1, 19, 12, 1.8, 1.6, ir, top=fl('slate', 1.6))
    for x, z in ((2, 20.5), (7, 22), (12, 20.5)):
        M.cyl(x, 6, z - 1 if x == 7 else z, 1.8, 1.2, fl('slate', 2.4))
        M.cyl(x, 6, z, 1.3, 4, fl('cream', 3.6), top=fl('cream', 3.0))
        M.cone(x, 6, z + 4, 1.3, 4, lambda u, v: ('lava', 1.6 + v * 0.7))
    M.foot = (0, 0, 14, 12)
    return M


def m_brokenpillar():
    M = Model()
    flute = lambda u, v: ('cobble', 3.2 - (1.0 if int(u) % 4 < 1.5 else 0) - (0.4 if v < 1 else 0))
    M.cyl(7, 6, 0, 6.6, 2.5, fl('cobble', 2.6), top=fl('cobble', 1.8))
    M.cyl(7, 6, 2.5, 5.0, 9, flute, top=fl('cobble', 1.0))
    bf = lambda u, v: ('cobble', 3.0 - (0.9 if int(u) % 3 == 0 else 0))
    M.shed(2.5, 2.5, 11.5, 4, 6, 6, tex=fl('cobble', 2.8), side=bf, low='right')    # what is left of the shaft
    M.shed(6.5, 1.8, 11.5, 4.5, 4, 3.5, tex=fl('cobble', 2.4), side=bf, low='front')
    M.box(8.5, 7, 11.5, 2.5, 3, 1.5, bf, top=fl('cobble', 2.6))
    M.dome(12.2, 10.5, 0, 2.0, 1.8, fl('cobble', 2.4))
    M.dome(1.8, 10.5, 0, 1.8, 1.4, fl('cobble', 2.8))
    M.box(9.5, 0.2, 0, 4, 2.5, 2, fl('cobble', 2.6), top=fl('cobble', 2.0))
    M.foot = (0, 0, 14, 12)
    return M


def m_orrery():
    M = Model()
    M.box(5, 1, 0, 20, 10, 3, lines('wood', 2.8, 2, 0.4), top=lambda u, v: ('wood', 2.6 - (0.6 if (u < 1.5 or u >= 18.5 or v < 1.5 or v >= 8.5) else 0)))
    M.cyl(15, 6, 3, 3, 1.5, fl('gold', 2.4))
    M.cyl(15, 6, 4.5, 1.2, 7, fl('gold', 2.4))
    c0 = (15, 6, 15)
    M.cyl(15, 6, 12, 3.0, 3, fl('yellow', 3.2), top=fl('yellow', 2.8))        # the sun
    M.dome(15, 6, 15, 3.0, 3, fl('yellow', 3.2))
    e1, e2 = (1, 0, 0), (0, -0.3, 0.954)
    ring(M, c0, 10.5, e1, e2, 0.75, fl('gold', 3.0), n=12)
    e1b, e2b = (0.6, 0.8, 0), (0.55, -0.42, 0.72)
    ring(M, c0, 6.8, e1b, e2b, 0.75, fl('gold', 2.2), n=10)
    for (rr, a, col, a1, a2) in ((10.5, 0.75, 'red', e1, e2), (10.5, 2.7, 'blue', e1, e2), (6.8, 4.4, 'purple', e1b, e2b)):
        p = [c0[j] + rr * (math.cos(a) * a1[j] + math.sin(a) * a2[j]) for j in range(3)]
        M.cyl(p[0], p[1], p[2] - 1.5, 1.6, 1.5, fl(col, 2.8))
        M.dome(p[0], p[1], p[2], 1.6, 1.6, fl(col, 3.0))
    M.foot = (0, 0, 30, 12)
    return M


def m_sarc():
    M = Model()
    M.box(0, 0, 0, 30, 12, 2, fl('cobble', 2.4), top=fl('cobble', 1.6))

    def panels(w):
        n = max(1, int(round((w - 2) / 9.0)))
        pw = (w - 2.0) / n

        def tex(u, v):
            q = (u - 1) % pw
            if u < 1 or u >= w - 1 or v < 1.5 or v >= 7.5 or q < 1 or q >= pw - 1:
                return ('cobble', 3.2)
            if q < 2 or v < 2.5:
                return ('cobble', 1.4)                                        # sunken panel, shaded edge
            if abs(q - pw / 2.0) < 1.6 and 3.5 <= v < 6:
                return ('teal', 3.6) if abs(q - pw / 2.0) > 0.6 or int(v) != 4 else ('teal', 2.2)
            return ('cobble', 2.2)
        return tex
    M.box(1, 1, 2, 28, 10, 9, tex=panels(28), left=panels(10), right=panels(10), top=fl('cobble', 2.0))

    def lid(u, v):
        return ('gold', 3.2) if 12 <= u < 18 else ('cobble', 3.4 - (0.6 if v > 1.5 else 0))
    M.box(0, 0, 11, 30, 12, 2.5, tex=lambda u, v: ('cobble', 3.4 - (0.6 if v > 1.5 else 0)), front=lid, back=lid, top=fl('cobble', 2.0))

    def ltop(u, v):
        if u < 1 or u >= 20 or v < 0.8 or v >= 3.2:
            return ('cobble', 1.6)
        if 7 <= u < 14:
            return ('gold', 2.4) if not (9.5 <= u < 11.5) else ('lava', 2.6)
        return ('cobble', 2.6)
    M.hip(1.5, 1, 13.5, 27, 10, 3, tex=lambda u, v: ('cobble', 2.9 - (0.5 if int(u) % 9 == 0 else 0)), top=ltop, run=3)
    return M


def m_dais():
    M = Model()
    M.box(0, 0, 0, 94, 44, 3, stone(2.6, 12, 3, 'plaza'), top=fl('plaza', 1.6))

    def top(u, v):
        if u < 1 or u >= 89 or v < 1 or v >= 39:
            return ('plaza', 1.4)
        if (int(u) in (5, 84) and 4 <= v < 36) or (int(v) in (4, 35) and 5 <= u < 85):
            return ('plaza', 0.4)
        for row, c in ((8, 'red'), (25, 'blue')):
            if row <= v < row + 8:
                for i in range(5):
                    x0 = 14 + i * 13
                    if x0 <= u < x0 + 9:
                        edge = u - x0 < 1 or u - x0 >= 8 or v - row < 1 or v - row >= 7
                        cc = 'gold' if i == 2 else c
                        if edge:
                            return (cc, 1.4)
                        return ('plaza', 0.9) if abs(u - x0 - 4.5) < 1 and abs(v - row - 4) < 1 else ('sand', 0.9)
        d = math.hypot((u - 45) / 9.0, (v - 20.5) / 4.8)
        if d < 1.0:
            if d > 0.78:
                return ('gold', 1.0)
            return ('teal', 1.0) if d > 0.5 else ('yellow', 2.4 if d < 0.28 else 1.6)
        if int(v) == 20 and int(u) % 4 < 2 and 8 <= u < 82:
            return ('plaza', 0.4)
        if (int(u + (int(v // 10) % 2) * 8) % 16 == 0 or int(v) % 10 == 0) and _h(int(u // 8), int(v // 5)) > 0.45:
            return ('plaza', 1.6)                                             # worn joints
        return ('plaza', 2.4)

    def side(u, v):
        return ('plaza', 3.4 if v < 1 else 2.6 - (0.7 if int(u) % 14 == 0 else 0))
    M.box(2, 2, 3, 90, 40, 4, tex=side, top=top)
    for x in (3.5, 88.5):
        for y in (3.5, 38.5):
            M.box(x, y, 7, 2, 2, 1, fl('gold', 2.6), top=fl('gold', 2.0))
    return M


TIER_COLS = (('purple', 'blue', 'teal', 'red'), ('red', 'teal', 'purple', 'blue'), ('blue', 'red', 'teal', 'purple'))


def m_tier():
    M = Model()
    st = stone(2.6, 8, 4)

    def ptop(u, v):
        if 20.5 <= u < 25.5:
            return ('cobble', 2.6 - (1.0 if int(v) % 3 == 0 else 0))          # aisle
        return ('cobble', 1.9 - (0.5 if int(u) % 12 == 0 else 0))
    hs = (3, 9, 15)
    for j in range(3):                                                        # j = 0 front row ... 2 back row
        y0 = 19 - 9 * j if j else 18
        d = 10 if j == 0 else 9
        M.box(0, y0, 0, 46, d, hs[j], tex=st, top=ptop,
              front=lambda u, v: ('cobble', 3.4 - (0.9 if int(v) % 3 == 0 else 0)) if 20.5 <= u < 25.5 else st(u, v))
        for i, x in enumerate((1, 10.5, 27.5, 37)):
            c = TIER_COLS[j][i]
            M.box(x, y0 + 3, hs[j], 8, 5, 3, tex=fl(c, 2.2), top=lambda u, v, c=c: (c, 1.5 + (0.6 if (1 <= u < 7 and v >= 1.5) else 0)),
                  front=lambda u, v, c=c: (c, 2.9 if v < 1 else 1.6))
            M.box(x, y0 + 0.8, hs[j], 8, 2.2, 7, tex=fl(c, 2.2), top=fl(c, 3.2),
                  front=lambda u, v, c=c: (c, 3.4 - (0.8 if (u < 1 or u >= 7) else 0) - (0.9 if v >= 3 else 0)),
                  back=lambda u, v, c=c: (c, 1.6) if not (2 <= u < 6 and 2 <= v < 4) else ('gold', 2.4))
            M.box(x - 0.8, y0 + 1.5, hs[j], 1.3, 6, 4.5, fl('slate', 2.2), top=fl('slate', 1.8))      # arm rests
            M.box(x + 7.5, y0 + 1.5, hs[j], 1.3, 6, 4.5, fl('slate', 2.2), top=fl('slate', 1.8))
    M.box(21, 16, 3, 4, 3, 3, st, top=fl('cobble', 2.8))                       # half steps in the aisle
    M.box(21, 7, 9, 4, 3, 3, st, top=fl('cobble', 2.8))

    def back(u, v):
        if 18 <= u < 28 and v > 8 + (2 if (u < 20 or u >= 26) else 0):
            return ('dark', 2.4)                                              # archway under the stand
        if 16 <= u < 30 and 6 <= v:
            if u < 18 or u >= 28 or v < 8:
                return ('cobble', 3.4)
        if v < 3:
            return ('cobble', 3.2 - (0.8 if int(u) % 6 == 0 else 0))
        return st(u, v)
    M.box(0, 0, 0, 46, 1.5, 21, tex=st, back=back, front=fl('cobble', 2.2),
          top=lambda u, v: ('cobble', 2.6 - (0.8 if int(u) % 6 == 0 else 0)))  # back parapet
    for x in (0, 44.5):
        M.box(x, 0, 21, 1.5, 1.5, 3, fl('cobble', 3.0), top=fl('gold', 2.2))
    M.foot = (0, 0, 46, 28)
    return M


def m_trophy():
    M = Model()

    def pl(u, v):
        if 3 <= u < 9 and 3 <= v < 6:
            return ('gold', 3.2) if int(v) != 4 or int(u) in (3, 8) else ('gold', 2.0)
        return ('cobble', 3.0 - (0.5 if v < 1 else 0))
    M.box(1, 3, 0, 12, 8, 8, tex=fl('cobble', 2.6), front=pl, top=lambda u, v: ('cobble', 2.2 - (0.6 if (u < 1 or u >= 11 or v < 1) else 0)))
    M.cyl(7, 7, 8, 2.4, 1.5, fl('gold', 2.4), top=fl('gold', 1.4))
    M.cyl(7, 7, 9.5, 1.0, 4, fl('gold', 2.6))

    def cup(r):
        def tex(u, v):
            a = u / r - math.pi
            return ('gold', 3.9 if -1.2 < a < -0.4 else 3.0 if a < 0.6 else 2.2)
        return tex
    M.cyl(7, 7, 13.5, 1.8, 1.5, cup(1.8))
    M.cyl(7, 7, 15, 2.6, 2, cup(2.6))
    M.cyl(7, 7, 17, 3.2, 6, lambda u, v: ('red', 2.8) if (2 <= v < 4 and abs(u / 3.2 - math.pi) < 0.7) else cup(3.2)(u, v),
          top=lambda u, v: ('wood', 0.2) if math.hypot(u - 3.2, v - 3.2) < 2.3 else ('gold', 3.0))
    for x, sx in ((3.2, -1), (9.2, 1)):                                        # handles
        M.box(x + sx * 0.6, 6.2, 21, 1.6, 1.6, 1.4, fl('gold', 3.0))
        M.box(x + sx * 2.0 - (0 if sx > 0 else 0), 6.2, 17.5, 1.6, 1.6, 4.9, fl('gold', 3.0))
        M.box(x + sx * 0.6, 6.2, 17.5, 1.6, 1.6, 1.4, fl('gold', 2.4))
    M.foot = (0, 0, 14, 12)
    return M


# ───────────────────────── outdoor ─────────────────────────
def m_crate():
    M = Model()
    crate(M, 0, 0, 0, 12, 11, 10)
    return M


def m_barrel():
    M = Model()

    def side(u, v):
        if 1 <= v < 3 or 6 <= v < 8:
            return ('slate', 2.6)
        return ('plank', 3.0 - (0.7 if int(u) % 4 == 0 else 0) + (0.3 if 3 <= v < 6 else 0))
    M.cyl(0, 0, 0, 5.0, 9, side, top=lambda u, v: ('plank', 1.0) if math.hypot(u - 5.0, v - 5.0) > 3.8 else ('plank', 2.4 - (0.6 if int(u) % 3 == 0 else 0)))
    M.foot = (-7, -6, 7, 6)
    return M


def m_stack():
    M = Model()
    crate(M, 0, 1, 0, 13, 11, 10)
    crate(M, 16, 0, 0, 14, 11, 11)
    crate(M, 7, 2, 10, 13, 9, 10)
    M.foot = (0, 0, 30, 12)
    return M


def m_bench():
    M = Model()
    lg = fl('slate', 2.2)
    for x in (2, 26):
        M.box(x, 2.5, 0, 2, 2, 7, lg)
        M.box(x, 9, 0, 2, 2, 7, lg)
        M.box(x, 4.5, 3, 2, 4.5, 1.5, lg)
        M.box(x, 1, 7, 2, 1.8, 10, fl('plank', 2.2))
    M.box(0, 2, 7, 30, 10, 2, tex=fl('plank', 3.0), top=lambda u, v: ('plank', 2.6 - (0.7 if int(v) % 3 == 0 else 0) - (0.3 if int(u) % 11 == 0 else 0)),
          front=lambda u, v: ('plank', 3.4 if v < 1 else 2.6))
    slat = lambda u, v: ('plank', 3.2 - (0.9 if int(v) == 3 else 0) - (0.3 if int(u) % 11 == 0 else 0))
    M.box(0, 0.6, 11, 30, 1.6, 7, tex=fl('plank', 2.4), front=slat,
          back=lambda u, v: ('plank', 2.4 - (0.7 if int(v) == 3 else 0)), top=fl('plank', 2.8))
    M.foot = (0, 0, 30, 12)
    return M


def m_sign():
    M = Model()
    M.box(-1.2, -1.2, 0, 2.4, 2.4, 19, lines('wood', 2.8, 5))

    def front(u, v):
        if u < 1.5 or u >= 20.5 or v < 1.5 or v >= 10.5:
            return ('plank', 2.6)
        if int(v) in (3, 4) and 4 <= u < 18:
            return ('wood', 1.6)
        if int(v) in (7, 8) and 5 <= u < 15 and int(u) % 5 != 4:
            return ('wood', 1.8)
        return ('plank', 3.6)

    def back(u, v):
        if 4 <= u < 6.5 or 15.5 <= u < 18:
            return ('wood', 2.8)                                              # battens
        return ('plank', 2.6 - (0.7 if int(v) % 4 == 0 else 0))
    M.box(-11, -0.3, 16, 22, 2.2, 12, tex=fl('plank', 2.6), front=front, back=back, top=fl('plank', 2.8))
    M.foot = (-7, -6, 7, 6)
    return M


def m_boat(col='red'):
    M = Model()

    def hull(u, v):
        if v < 2.2:
            return (col, 3.0)
        return ('white', 3.2 - (0.5 if v > 4.2 else 0))

    def inside(x, y):
        return x > -12.5 and abs(y) < 4.2 and x + 1.2 * abs(y) < 11.0

    def top(u, v):
        x, y = u - 17, v - 6
        if not inside(x, y):
            return (col, 2.8)
        if not inside(x - 1.2, y - 1.5):
            return ('wood', 0.6)                                              # shaded inner wall
        return ('plank', 1.2 - (0.6 if int(x) % 4 == 0 else 0))
    M.poly([(0, 0, 1, 5.0, top), (0, 0, -1, 0, None), (-1, 0, 0.3, 13.5, hull), (0, 1, -0.4, 4.0, hull), (0, -1, -0.4, 4.0, hull),
            (1, 1.2, -0.5, 12.5, hull), (1, -1.2, -0.5, 12.5, hull)], (-17, -6, 0, 15, 6, 5))
    seat = lambda u, v: ('plank', 2.8 - (0.5 if int(v) % 4 == 0 else 0))
    M.box(-8, -5.6, 4.6, 3, 11.2, 1.4, fl('plank', 2.8), top=seat)            # thwarts
    M.box(1, -5.6, 4.6, 3, 11.2, 1.4, fl('plank', 2.8), top=seat)
    M.poly([(0, 0, 1, 6.0, fl('plank', 2.2)), (0, 0, -1, -4.6, None), (-1, 0, 0, -8.5, fl('plank', 2.6)),
            (1, 1.2, 0, 15, fl(col, 2.6)), (1, -1.2, 0, 15, fl(col, 2.6))], (8.5, -6, 4.6, 15, 6, 6.0))   # bow deck
    M.box(13, -1, 5.5, 2, 2, 2.5, fl('wood', 2.8))                            # mooring post at the bow
    M.box(-16.5, -1, 0.5, 2, 2, 7, fl('wood', 2.6), top=fl('wood', 2.6))      # rudder post at the stern
    M.box(-17, -0.8, 6.5, 6, 1.6, 1.4, fl('wood', 3.0))                       # tiller
    beam(M, (-11, 3.2, 6.6), (7, 2.2, 6.6), 0.8, fl('wood', 3.0))             # oar on the thwarts
    M.box(6, 1, 6, 3.5, 2.4, 1.2, fl('plank', 3.2))
    M.foot = (-15, -6, 15, 6)
    return M


def m_planter(col='pink'):
    M = Model()
    M.cyl(0, 0, 0, 4.4, 6, lambda u, v: ('tile', 3.0 - (0.4 if v > 4 else 0)))
    M.cyl(0, 0, 6, 5.4, 2, fl('tile', 3.4), top=fl('dirt', 1.0))

    def plant(u, v):
        if v < 0.5 or (1.2 <= v < 2.8 and int(u / 2.2) % 3 == 1):
            return (col, 3.6 if col != 'white' else 3.9)
        return ('leaf', 2.6 + 1.2 * _s(u * 0.5, v * 0.5))
    M.dome(0, 0, 7.5, 5.2, 4.5, plant)
    M.dome(-3, 1.5, 7.5, 3, 3.5, plant)
    M.dome(3.2, -1, 7.5, 3, 4, plant)
    M.foot = (-7, -6, 7, 6)
    return M


def m_well():
    M = Model()
    M.cyl(0, 0, 0, 8, 7, stone(3.0, 6, 3), top=lambda u, v: ('deep', 1.4 + (0.8 if (int(u) + int(v) * 2) % 5 == 0 else 0))
          if math.hypot(u - 8, v - 8) < 5.2 else ('cobble', 2.6 - (0.6 if int(math.atan2(v - 8, u - 8) * 4) % 2 else 0)))
    for x in (-8, 6):
        M.box(x, -1, 5, 2, 2, 15, lines('wood', 2.8, 5))
    hcyl(M, 'x', -8, 9, 0, 16, 1.0, fl('wood', 2.6), n=6)                      # windlass
    M.box(9, -0.8, 13, 1.6, 1.6, 4, fl('slate', 2.6))                         # crank
    M.box(9, -0.8, 12, 3, 1.6, 1.6, fl('slate', 2.6))
    M.cyl(-1, 0, 9, 0.8, 7, fl('thatch', 2.6))                                # rope and bucket
    M.cyl(-1, 0, 7, 2.3, 3.5, lambda u, v: ('plank', 3.0) if not 1 <= v < 2 else ('slate', 2.6), top=fl('deep', 1.6))
    rt = lambda u, v: ('tile', 2.6 - (0.9 if int(v) % 3 == 0 else 0) + (0.4 if (int(u) + int(v // 3) * 2) % 4 == 0 else 0))
    M.box(-10, -6, 19, 20, 12, 1.5, fl('wood', 2.6))
    M.hip(-11, -7, 20, 22, 14, 6, tex=rt, top=fl('tile', 2.6), run=6)
    M.foot = (-8, -7, 8, 7)
    return M


def m_cart():
    M = Model()

    def wheel(u, v):
        a, b = u - 4.5, v - 4.5
        d = math.hypot(a, b)
        if d > 3.0:
            return ('wood', 1.6)
        if d < 1.3:
            return ('slate', 2.6)
        if abs(a) < 0.8 or abs(b) < 0.8:
            return ('wood', 3.0)
        return ('dark', 2.6)
    hcyl(M, 'y', 0, 1.8, 10, 4.5, 4.5, fl('wood', 1.8), end=wheel, n=10)
    hcyl(M, 'y', 10.2, 12, 10, 4.5, 4.5, fl('wood', 1.8), end=wheel, n=10)
    hcyl(M, 'y', 1.8, 10.2, 10, 4.5, 1.0, fl('slate', 2.2), n=6)
    side = lambda u, v: ('plank', 3.2 - (0.9 if int(v) % 3 == 2 else 0) - (0.5 if int(u) % 7 == 0 else 0))
    M.box(1, 1.8, 5, 21, 8.4, 6, tex=side, top=lambda u, v: ('plank', 1.2) if (1.5 <= u < 19.5 and 1.5 <= v < 7) else ('plank', 2.8))
    for (x, y, r, h, c) in ((5.5, 6, 3.6, 3.4, 'leaf'), (11.5, 5, 3.4, 3.2, 'orange'), (17, 6.8, 3.2, 3, 'yellow'), (16, 3.6, 2.4, 2.4, 'red'),
                            (8, 3.4, 2.2, 2.2, 'yellow')):
        M.dome(x, y, 10.5, r, h, lambda u, v, c=c: (c, 3.2 - (0.6 if (int(u * 0.8) + int(v)) % 3 == 0 else 0)))
    for y in (2.6, 9.4):
        beam(M, (21, y, 9.5), (29, y, 8), 0.9, fl('wood', 2.8))               # shafts
    M.box(28, 2, 7.2, 1.6, 8, 1.6, fl('wood', 3.0))
    M.box(20, 5, 0, 2, 2, 5, fl('wood', 2.2))                                 # prop leg
    M.foot = (0, 0, 30, 12)
    return M


WARES = ('orange', 'red', 'yellow', 'leaf', 'pink', 'blue', 'orange', 'purple', 'red')


def m_stall(col='red'):
    M = Model()
    board = lambda u, v: ('plank', 2.9 - (0.9 if int(v) % 4 == 3 else 0) - (0.4 if int(u + (v // 4) * 5) % 13 == 0 else 0))
    vboard = lambda u, v: ('plank', 2.4 - (0.8 if int(u) % 5 == 0 else 0) - (0.3 if int(v) == 9 else 0))
    for x in (0, 44):
        M.box(x, 0, 0, 2, 2, 31, fl('wood', 2.6))
        M.box(x, 10, 0, 2, 2, 28, fl('wood', 2.6))
    M.box(0, 6.5, 0, 46, 5.5, 11, tex=board, back=fl('wood', 2.0))             # counter
    M.box(-1, 5, 11, 48, 8, 1.5, tex=fl('plank', 3.2), top=lambda u, v: ('plank', 2.5 - (0.5 if int(u) % 9 == 0 else 0)))
    M.box(3, 5.5, 12.5, 40, 2.6, 2, fl('wood', 2.6), top=fl('wood', 1.8))      # raised display step
    for i, c in enumerate(WARES):
        M.dome(5 + i * 4.5, 10, 12.5, 2.1, 2.6, fl(c, 3.0))
        if i % 2 == 0:
            M.dome(6.5 + i * 4.5, 6.8, 14.5, 2.0, 2.4, fl(WARES[(i + 3) % 9], 3.0))
    M.box(2, 0.3, 0, 42, 1.4, 22, tex=vboard, front=lambda u, v: ('wood', 1.6 - (0.6 if int(u) % 5 == 0 else 0)), top=fl('plank', 2.2))   # closed back
    M.box(2, 0.3, 22, 42, 1.4, 1.5, fl('wood', 2.8))
    for x in (0.3, 44.3):                                                      # low side boards
        M.box(x, 2, 0, 1.4, 4.5, 11, lines('plank', 2.6, 4, 0.8))
    crate(M, 5, -9, 0, 11, 9, 9)                                               # stock behind the stall
    crate(M, 6.5, -8, 9, 9, 7, 7)
    crate(M, 18, -8, 0, 10, 8, 8, ramp='wood')

    def bar(u, v):
        if 2 <= v < 4 or 8 <= v < 10:
            return ('slate', 2.6)
        return ('plank', 2.8 - (0.7 if int(u) % 4 == 0 else 0))
    M.cyl(36, -5, 0, 4.6, 11, bar, top=lambda u, v: ('plank', 2.2 if math.hypot(u - 4.6, v - 4.6) < 3.6 else 1.2))
    M.box(29, -6, 0, 2, 5, 6, fl('thatch', 3.0), top=fl('thatch', 2.4))        # sack

    def canopy(u, v):
        return (col, 2.7) if int(u // 6) % 2 == 0 else ('white', 2.9)

    def canopy_side(u, v):
        return (col, 3.0) if int(u // 6) % 2 == 0 else ('white', 3.2)
    M.shed(-3, -6, 28, 52, 19, 5, tex=canopy, side=canopy_side, low='front')

    def val(u, v):
        if v > 2.5 and int(u // 3) % 2:
            return (col, 1.6) if int(u // 6) % 2 == 0 else ('white', 2.0)
        return (col, 2.6) if int(u // 6) % 2 == 0 else ('white', 3.0)
    M.box(-3, 12.2, 24.5, 52, 1, 3.6, tex=val)                                   # hanging front edge
    # round 7: a lantern hangs under the front edge - the harbor's stalls are a night market and stood in the dark. Its
    # panes are lava tones, the one light colour that is never paint: phases.py leaves them lit at dusk and at night and
    # lays their light on the stall round them (phases.stall_light).
    M.box(22.6, 13.8, 22.6, 0.8, 0.8, 2.0, fl('slate', 1.0))
    M.box(21.1, 12.8, 22.0, 3.8, 2.8, 0.9, fl('slate', 1.4), top=fl('slate', 2.4))
    M.box(21.6, 13.2, 18.6, 2.8, 2.0, 3.4, fl('lava', 3.0), top=fl('lava', 3.0))
    M.box(21.1, 12.8, 17.8, 3.8, 2.8, 0.8, fl('slate', 1.2))
    M.foot = (0, 0, 46, 12)
    return M


def m_tent(col='teal'):
    M = Model()
    W, D, H = 46.0, 28.0, 30.0
    slope_len = math.hypot(W / 2, H)

    def cloth(u, v):
        t = 2.6 + (0.5 if int(u) % 9 == 4 else 0)
        if v > slope_len - 4:
            t -= 0.6
        if int(v) % 13 == 12:
            t -= 0.4
        return (col, t)

    def front(u, v):
        a = abs(u - W / 2)
        ow = (v - 9) * 0.36
        if v > 9 and a < ow:
            if a > ow - 1.6:
                return (col, 1.4)
            if a < 1 and v < 20:
                return (col, 2.4)                                             # tied-back flap cord
            return ('dark', 2.2 if v < 26 else 2.8)
        if v > 9 and a < ow + 2.5:
            return (col, 3.8)                                                 # rolled flap
        return (col, 3.0 - (0.4 if int(v) % 13 == 12 else 0))

    def back(u, v):
        a = abs(u - W / 2)
        if a < 1:
            return (col, 1.8)                                                 # seam
        if 13 <= v < 19 and 2 <= a < 6:
            return ('dark', 2.6) if (int(u) + int(v)) % 2 else (col, 1.6)     # mesh vent
        if 12 <= v < 20 and 1 <= a < 7:
            return (col, 3.2)
        if int(v) in (22, 23) and a < 0.42 * v:
            return ('white', 2.6) if int(u) % 4 < 2 else (col, 2.0)           # lacing
        return (col, 2.4 - (0.4 if int(v) % 13 == 12 else 0))
    M.poly([(H, 0, W / 2, H * W, cloth), (-H, 0, W / 2, 0, cloth), (0, 1, 0, D, front), (0, -1, 0, 0, back), (0, 0, -1, 0, None)], (0, 0, 0, W, D, H))
    M.box(W / 2 - 1, D / 2 - 8, H - 1.5, 2, 16, 1.5, fl(col, 3.4), top=fl(col, 3.0))   # ridge cap
    M.box(W / 2 - 1, D - 3, H - 1, 2, 2, 5, fl('wood', 3.0))                   # pole tips
    M.box(W / 2 - 1, 1, H - 1, 2, 2, 5, fl('wood', 3.0))
    for x in (0.5, W - 2.5):                                                   # pegs
        for y in (1, D - 3):
            M.box(x, y, 0, 2, 2, 2.5, fl('wood', 2.8))
    M.foot = (0, 0, W, D)
    return M


# ───────────────────────── table of pieces ─────────────────────────
EIGHT = [
    ('i_flasks', m_flasks), ('i_microscope', m_microscope), ('i_easel', m_easel), ('i_tripod', m_tripod), ('i_spot', m_spot),
    ('i_backdrop', m_backdrop), ('i_seats', m_seats), ('i_cardtable', m_cardtable), ('i_treadmill', m_treadmill), ('i_bag', m_bag),
    ('i_horse', m_horse), ('i_benchpress', m_benchpress), ('i_screen', m_screen), ('i_iv', m_iv), ('i_medcab', m_medcab),
    ('i_press', m_press), ('i_paper', m_paper), ('i_console', m_console), ('i_radio', m_radio), ('i_anvil', m_anvil),
    ('i_sacks', m_sacks), ('i_anchor', m_anchor), ('i_shelf_metal', m_shelf_metal), ('i_altar', m_altar), ('i_orrery', m_orrery),
    ('i_sarc', m_sarc), ('i_tier', m_tier),
    ('crate', m_crate), ('stack', m_stack), ('bench', m_bench), ('sign', m_sign), ('well', m_well), ('cart', m_cart),
]
for _c in ('red', 'blue', 'teal'):
    EIGHT.append(('boat_' + _c, lambda c=_c: m_boat(c)))
for _c in ('red', 'blue', 'teal', 'purple', 'yellow'):
    EIGHT.append(('stall_' + _c, lambda c=_c: m_stall(c)))
for _c in ('teal', 'orange', 'red'):
    EIGHT.append(('tent_' + _c, lambda c=_c: m_tent(c)))

SINGLE = [
    ('i_lens', m_lens), ('i_coil', m_coil), ('i_brazier', m_brazier), ('i_stalag', m_stalag), ('i_crystal', m_crystal),
    ('i_candles', m_candles), ('i_brokenpillar', m_brokenpillar), ('i_dais', m_dais), ('i_trophy_big', m_trophy), ('barrel', m_barrel),
]
for _c in ('pink', 'yellow', 'purple', 'white'):
    SINGLE.append(('planter_' + _c, lambda c=_c: m_planter(c)))

POST['i_spot'] = _spot_post
POST['i_altar'] = glow_at([(15, 6, 20, 8, 8, 'teal')], 4)
POST['i_lens'] = glow_at([(0, 0, 18, 12, 18, 'yellow')], 5)
POST['i_crystal'] = glow_at([(7, 6, 12, 9, 12, 'teal')], 4)
POST['i_brazier'] = glow_at([(7, 6, 18, 6, 7, 'lava')], 3)


def register(reg):
    for name, fn in EIGHT:
        M = fn()
        post = POST.get(name)
        if post is None:
            m3.register8(reg, name, M)
        else:
            def reg2(nm, im, foot, flat=False, door=False, M=M, post=post, name=name):
                suffix = nm[len(name) + 1:]
                k = m3.DIRS.index(suffix) if suffix else 0
                reg(nm, post(im, k, M), foot, flat=flat, door=door)
            m3.register8(reg2, name, M)
    for name, fn in SINGLE:
        M = fn()
        im, foot = M.render(0)
        if name in POST:
            im = POST[name](im, 0, M)
        reg(name, im, foot)
        ONCE.add(name)


# ───────────────────────── contact sheets ─────────────────────────
def _originals():
    import objects as O
    import big
    o = {n: f for n, f, foot, flat in PB.SPECS}
    o.update({'crate': O.crate, 'barrel': O.barrel, 'stack': O.stack, 'bench': big.bench, 'sign': big.signpost, 'well': O.well, 'cart': O.cart})
    for c in ('red', 'blue', 'teal'):
        o['boat_' + c] = lambda c=c: O.boat(c)
    for c in ('pink', 'yellow', 'purple', 'white'):
        o['planter_' + c] = lambda c=c: O.planter(c)
    for c in ('red', 'blue', 'teal', 'purple', 'yellow'):
        o['stall_' + c] = lambda c=c: big.stall(c)
    for c in ('teal', 'orange', 'red'):
        o['tent_' + c] = lambda c=c: big.tent(c)
    return o


if __name__ == '__main__':
    import os
    import sys
    from PIL import Image
    here = os.path.dirname(os.path.abspath(__file__))
    os.makedirs(os.path.join(here, 'out'), exist_ok=True)
    only = set(sys.argv[1:])
    got = {}
    order = []

    def reg(name, im, foot, flat=False, door=False):
        base = m3.EXTRA.get(name, {}).get('base')
        if base is None:
            for d in m3.DIRS[1:]:
                if name.endswith('_' + d) and name[:-len(d) - 1] in got:
                    base = name[:-len(d) - 1]
            base = base or name
        if base not in got:
            got[base] = []
            order.append(base)
        got[base].append((im, foot))
    if only:
        EIGHT[:] = [e for e in EIGHT if e[0] in only]
        SINGLE[:] = [e for e in SINGLE if e[0] in only]
    register(reg)
    orig = _originals()
    dm = PB._dummy()
    skip = {'boat_blue', 'boat_teal', 'stall_blue', 'stall_teal', 'stall_purple', 'tent_orange', 'tent_red', 'planter_yellow', 'planter_purple'}
    rows = []
    for name in order:
        feet = [f for im, f in got[name]]
        print(name, len(got[name]), feet[0], 'feet:', feet if len(set(feet)) > 1 else 'same', 'size', got[name][0][0].w, got[name][0][0].h)
        if name in skip and not only:
            continue
        ims = [dm] + ([orig[name]()] if name in orig else []) + [im for im, f in got[name]]
        rows.append((name, ims))
    # singles share rows
    packed = []
    cur = []
    for name, ims in rows:
        if len(ims) > 4:
            if cur:
                packed.append(cur)
                cur = []
            packed.append(ims)
        else:
            cur += ims[1:]
            if sum(i.w + 5 for i in cur) > 300:
                packed.append([dm] + cur)
                cur = []
    if cur:
        packed.append([dm] + cur)
    pages, page, hh = [], [], 0
    for ims in packed:
        h = max(i.h for i in ims) + 8
        if page and hh + h > 330:
            pages.append(page)
            page, hh = [], 0
        page.append(ims)
        hh += h
    pages.append(page)
    for old in os.listdir(os.path.join(here, 'out')):
        if old.startswith('f3_c_p') and not only:
            os.remove(os.path.join(here, 'out', old))
    for n, page in enumerate(pages):
        W = max(sum(i.w + 5 for i in ims) for ims in page) + 5
        H = sum(max(i.h for i in ims) + 8 for ims in page)
        cv = Image.new('RGBA', (W, H), RAMP['dirt'][1] + (255,))
        y = 0
        for ims in page:
            h = max(i.h for i in ims) + 8
            x = 5
            for i, im in enumerate(ims):
                cv.alpha_composite(im.im, (x, y + h - 4 - im.h))
                x += im.w + 5
                if i == 1 and len(ims) > 4:
                    for yy in range(y + 2, y + h - 2, 2):
                        cv.putpixel((x - 3, yy), RAMP['dirt'][3] + (255,))
            y += h
        fn = os.path.join(here, 'out', ('f3_c_x%d.png' if only else 'f3_c_p%02d.png') % n)
        cv.resize((W * 3, H * 3), Image.NEAREST).save(fn)
        print(fn, W, H)
