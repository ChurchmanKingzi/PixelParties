# -*- coding: utf-8 -*-
"""Interior furniture as small solid models (m3.Model), rendered from eight directions.

Replaces the front-only sprites of interior.build_furniture (same names, same tile footprints in direction 0).
Model units are pixels: x = width, y = depth (front = +y), z = height. Every piece is built inside its footprint
rectangle (0, 0)-(16*w-2, 16*d-4); small overhangs (table tops, cornices) are allowed, the footprint is set by hand.

Texture tones: a top face ends up about 0.6 lighter than the tone given, a face towards the viewer 0.6 darker."""
import math
from pal import RAMP, tone, Img
import m3
import interior

_h = interior._h


# ───────────────────────────── textures ─────────────────────────────
def C(ramp, t=2.3):
    return lambda u, v: (ramp, t)


def hl(ramp, t=2.3, step=4, d=0.5, o=0):
    """Horizontal lines (plank joints) every `step` pixels."""
    return lambda u, v: (ramp, t - (d if (int(v) + o) % step == 0 else 0))


def vl(ramp, t=2.3, step=4, d=0.5, o=0):
    return lambda u, v: (ramp, t - (d if (int(u) + o) % step == 0 else 0))


def framed(w, h, ramp, t=2.2, b=2, inner=None, d=0.5):
    """A panel with a raised frame of b pixels and a dark groove inside it."""
    def tex(u, v):
        e = min(u, v, w - u, h - v)
        if e < b:
            return (ramp, t + d)
        if e < b + 1:
            return (ramp, t - 0.8)
        return inner(u, v) if inner else (ramp, t)
    return tex


def backboard(w, h, ramp, t=2.0, step=5):
    """The back of a shelf or cupboard: upright boards in a frame with a cross rail."""
    def inner(u, v):
        if abs(v - h / 2.0) < 1.5:
            return (ramp, t + 0.5)
        return (ramp, t - (0.6 if int(u) % step == 0 else 0))
    return framed(w, h, ramp, t, 2, inner)


def doors(w, h, ramp, t=2.4, n=2, knob='gold', kick=0, kickramp='slate'):
    """n cupboard doors side by side, each with an inset panel and a 2px knob towards the middle gap."""
    dw = w / float(n)

    def tex(u, v):
        if v >= h - kick:
            return (kickramp, 1.8)
        i = min(n - 1, int(u / dw))
        du = u - i * dw
        if du < 1:
            return (ramp, t - 1.2)
        if du >= dw - 1:
            return (ramp, t + 0.5)
        hh = h - kick
        kx = dw - 4.5 if i % 2 == 0 else 2.5
        if kx <= du < kx + 2 and hh / 2.0 - 1 <= v < hh / 2.0 + 1:
            return (knob, 2.9)
        e = min(du - 1, v, dw - 1 - du, hh - v)
        if 2 <= e < 3:
            return (ramp, t - 0.7)
        return (ramp, t)
    return tex


def beam(M, p0, p1, w, tex, h=None, cap=None):
    """A square bar between two points (legs of a tripod, a tilted tube, leaves)."""
    h = h or w
    ax = [p1[i] - p0[i] for i in range(3)]
    L = math.sqrt(sum(a * a for a in ax))
    a = [v / L for v in ax]
    if abs(a[2]) > 0.99:
        p = [1.0, 0.0, 0.0]
    else:
        n = math.sqrt(a[0] * a[0] + a[1] * a[1])
        p = [-a[1] / n, a[0] / n, 0.0]
    q = [a[1] * p[2] - a[2] * p[1], a[2] * p[0] - a[0] * p[2], a[0] * p[1] - a[1] * p[0]]
    dot = lambda m, n_: m[0] * n_[0] + m[1] * n_[1] + m[2] * n_[2]
    neg = lambda m: [-m[0], -m[1], -m[2]]
    pl = []
    for n_, half in ((p, w / 2.0), (neg(p), w / 2.0), (q, h / 2.0), (neg(q), h / 2.0)):
        pl.append((n_[0], n_[1], n_[2], dot(n_, p0) + half, tex))
    pl.append((a[0], a[1], a[2], dot(a, p1), cap or tex))
    pl.append((-a[0], -a[1], -a[2], -dot(a, p0), tex))
    cs = [[e[i] + sp * p[i] * w / 2.0 + sq * q[i] * h / 2.0 for i in range(3)] for e in (p0, p1) for sp in (-1, 1) for sq in (-1, 1)]
    M.poly(pl, (min(c[0] for c in cs), min(c[1] for c in cs), min(c[2] for c in cs), max(c[0] for c in cs), max(c[1] for c in cs), max(c[2] for c in cs)))


def new(fw, fd):
    M = m3.Model()
    M.foot = (0, 0, fw, fd)
    return M


# ───────────────────────────── tables, chairs, desks ─────────────────────────────
def table(fw=30, ramp='plank', top=None, over=1):
    M = new(fw, 12)
    for x in (1, fw - 4):
        for y in (1, 8):
            M.box(x, y, 0, 3, 3, 8, tex=C('wood', 2.0))
    M.box(2, 2, 6, fw - 4, 8, 3, tex=C('wood', 1.7))                          # apron
    M.box(-over, -1, 9, fw + 2 * over, 14, 2, tex=C(ramp, 2.3), top=top or hl(ramp, 2.3, 4))
    return M


def duel_desk():
    cols = ('red', 'blue', 'teal')

    def top(u, v):
        u, v = int(u), int(v)
        if 3 <= u < 31 and 3 <= v < 11:
            if u in (3, 30) or v in (3, 10):
                return ('gold', 1.8)
            for i in range(3):
                cx = 6 + i * 6
                if cx <= u < cx + 4 and 4 <= v < 10:
                    if 1 <= u - cx < 3 and 6 <= v < 8:
                        return (cols[i], 1.6)
                    return ('white', 2.6)
            if 24 <= u < 29 and 4 <= v < 10:                                  # the deck, face down
                return ('blue', 0.6 if u in (24, 28) or v in (4, 9) else 1.6)
            return ('teal', 1.6)
        return ('plank', 2.3 - (0.5 if v % 4 == 0 else 0))
    return table(30, 'plank', top, over=2)


def chair(ramp='plank'):
    M = new(10, 10)
    for x in (0, 8):
        for y in (0, 8):
            M.box(x, y, 0, 2, 2, 5, tex=C('wood', 1.9))
    M.box(0, 1, 5, 10, 9, 2, tex=C(ramp, 2.2), top=vl(ramp, 2.2, 3, 0.4))

    def back(u, v):
        if v < 2:
            return (ramp, 2.9)
        if u < 2 or u >= 8:
            return (ramp, 2.5)
        return (ramp, 2.6 if int(u) % 3 == 2 else 1.5)
    M.box(0, 0, 7, 10, 2, 9, tex=C(ramp, 2.2), front=back, back=back)
    return M


def desk(pc=False):
    M = new(30, 12)

    def drawers(u, v):
        u, v = int(u), int(v)
        if u < 1 or u >= 9 or v % 3 == 2:
            return ('wood', 1.4)
        if 4 <= u < 6 and v % 3 == 0:
            return ('gold', 3.0)
        return ('wood', 2.6)
    M.box(0, 0, 0, 10, 12, 9, tex=framed(12, 9, 'wood', 2.1), front=drawers, back=framed(10, 9, 'wood', 2.2))
    M.box(28, 0, 0, 2, 12, 9, tex=framed(12, 9, 'wood', 2.1))
    M.box(10, 0, 2, 18, 2, 7, tex=C('wood', 1.9), back=framed(18, 7, 'wood', 2.2))   # modesty panel at the back

    def top(u, v):
        u, v = int(u), int(v)
        if not pc and 5 <= u < 13 and 4 <= v < 10:
            return ('white', 2.6 if v % 2 == 0 or u in (5, 12) else 2.0)
        return ('wood', 2.4 - (0.4 if v % 5 == 0 else 0))
    M.box(-1, -1, 9, 32, 14, 2, tex=C('wood', 2.3), top=top)
    if pc:
        def screen(u, v):
            if min(u, v, 12 - u, 7 - v) < 1.5:
                return ('slate', 1.8)
            return ('glass', 2.6 + (0.9 if (u + v) % 7 < 2 else 0))

        def rear(u, v):
            if min(u, v, 12 - u, 7 - v) < 1.5:
                return ('slate', 2.6)
            return ('slate', 1.2 if int(v) % 2 == 0 else 2.0)
        M.box(14, 2, 11, 4, 2, 1.5, tex=C('slate', 1.8))
        M.box(10, 1.5, 12, 12, 3, 7, tex=C('slate', 1.9), front=screen, back=rear)
        M.box(8, 7, 11, 13, 4, 1, tex=C('white', 1.9), top=lambda u, v: ('white', 2.4 if (int(u) % 3 and int(v) % 2) else 1.4))
        M.box(24, 8, 11, 2, 3, 1, tex=C('white', 2.2))
    else:
        M.box(19, 2, 11, 6, 8, 2, tex=lambda u, v: ('white', 2.2) if 0.5 < v < 1.5 else ('red', 2.0), top=C('red', 1.8))
        M.cyl(27, 4, 11, 1.6, 3, tex=C('gold', 2.4), top=C('dark', 1.0))
    return M


def lectern():
    M = new(14, 12)
    M.box(0, 1, 0, 14, 10, 2, tex=C('wood', 1.9))

    def front(u, v):
        if abs(u - 6) + abs(v - 6) < 2.6:
            return ('gold', 2.9)
        return framed(12, 13, 'wood', 2.3)(u, v)

    def rear(u, v):
        if u < 2 or u >= 10 or v < 3:
            return ('wood', 2.6)
        if 6 <= v < 8 or v >= 11:
            return ('wood', 2.9)
        if 4 <= v < 6 and 3 <= u < 8:
            return ('red' if u < 5.5 else 'blue', 2.4)
        return ('dark', 1.0)
    M.box(1, 2, 0, 12, 8, 13, tex=framed(8, 13, 'wood', 2.1), front=front, back=rear)

    def book(u, v):
        if 3 <= u < 11 and 2.5 <= v < 8.5:
            if 6.5 <= u < 7.5:
                return ('white', 1.0)
            return ('white', 2.4 if int(v) % 2 else 1.9)
        return ('wood', 2.4)
    M.shed(0, 1, 13, 14, 10, 4, tex=book, side=C('wood', 2.2), low='back')
    return M


# ───────────────────────────── shelves and cupboards ─────────────────────────────
def bookshelf(ramp='wood', goods=False):
    im = interior.bookshelf(ramp, goods)
    it = m3.img_tex(im, 1, 5, (ramp, 1.4))

    def front(u, v):
        if v >= 29:
            return (ramp, 2.4 if v < 30 else 1.6)
        return it(u, v)
    M = new(30, 12)
    M.box(-1, 1, 0, 32, 10, 31, tex=framed(10, 31, ramp, 2.0), front=front, back=backboard(32, 31, ramp))
    M.box(-2, 0, 31, 34, 12, 2, tex=C(ramp, 2.3))
    return M


def cupboard():
    M = new(14, 12)
    M.box(-1, 2, 0, 16, 9, 2, tex=C('wood', 1.2))
    M.box(-2, 1, 2, 18, 11, 28, tex=framed(11, 28, 'wood', 2.1), front=doors(18, 28, 'wood', 2.5), back=backboard(18, 28, 'wood'))
    M.box(-3, 0, 30, 20, 13, 2, tex=C('wood', 2.3))
    return M


def lockers():
    M = new(30, 12)

    def front(u, v):
        u, v = int(u), int(v)
        du = u % 8
        if du == 0:
            return ('blue', 0.6)
        if du == 7:
            return ('blue', 3.2)
        if 2 <= du < 6 and v in (3, 5, 7):
            return ('blue', 0.8)
        if 5 <= du < 7 and 14 <= v < 17:
            return ('white', 3.4)
        if 2 <= du < 5 and 10 <= v < 12:
            return ('white', 2.6)                                             # name tag
        return ('blue', 2.6)

    def side(u, v):
        if min(u, v, 10 - u, 30 - v) < 1.5:
            return ('blue', 2.7)
        if 3 <= u < 7 and int(v) in (4, 6, 8):
            return ('blue', 0.9)
        return ('blue', 2.2)

    def rear(u, v):
        e = min(u, v, 32 - u, 30 - v)
        if e < 2:
            return ('blue', 2.7)
        if int(u) % 8 == 0:
            return ('blue', 1.2)
        if abs(v - 15) < 1:
            return ('blue', 1.4)
        return ('blue', 2.1)
    M.box(0, 2, 0, 30, 8, 2, tex=C('slate', 1.6))
    M.box(-1, 1, 2, 32, 10, 30, tex=side, front=front, back=rear, top=C('blue', 2.3))
    return M


def barshelf():
    im = interior.barshelf()
    it = m3.img_tex(im, 1, 4, ('wood', 1.3))
    M = new(46, 12)
    M.box(-1, 0, 0, 48, 12, 9, tex=framed(12, 9, 'wood', 2.1), front=doors(48, 9, 'wood', 2.5, n=4), back=backboard(48, 9, 'wood'),
          top=C('wood', 2.4))
    M.box(-1, 0, 9, 48, 8, 26, tex=framed(8, 26, 'wood', 2.0), front=it, back=backboard(48, 26, 'wood'))
    M.box(-2, -1, 35, 50, 10, 2, tex=C('wood', 2.3))
    return M


def mailboxes():
    M = new(46, 12)

    def front(u, v):
        u, v = int(u), int(v)
        cu, r, c = u % 8, (v - 2) // 9, u // 8
        cv = (v - 2) % 9
        if v < 2 or not (1 <= cu < 7) or cv >= 7:
            return ('gold', 1.9)
        if (r + c) % 4 == 0 and 1 <= cv < 3 and 2 <= cu < 6:
            return ('white', 3.4)
        if 3 <= cu < 5 and 3 <= cv < 5:
            return ('dark', 0.6)
        if cv == 0 or cu == 1:
            return ('gold', 3.4)
        return ('gold', 2.9)

    def rear(u, v):                                                           # the sorting side: open pigeon holes
        u, v = int(u), int(v)
        cu, r, c = u % 8, (v - 2) // 9, u // 8
        cv = (v - 2) % 9
        if v < 2 or not (1 <= cu < 7) or cv >= 7:
            return ('gold', 2.7)
        if (r * 2 + c) % 3 != 1 and cv >= 5 - (r + c) % 2 * 2 and cu < 6:
            return ('white', 3.2 if cv % 2 else 2.4)
        return ('dark', 1.6 if cv < 2 else 0.9)
    M.box(0, 2, 0, 46, 8, 2, tex=C('wood', 1.4))
    M.box(-1, 1, 2, 48, 10, 28, tex=framed(10, 28, 'gold', 2.0), front=front, back=rear)
    M.box(-2, 0, 30, 50, 12, 1.5, tex=C('gold', 2.4))
    return M


def cabinet(col='purple'):
    """Arcade cabinet: screen and slanted control panel in front, vent slats and a service hatch behind."""
    scr = ('pink', 'teal', 'yellow', 'dark')
    M = new(14, 12)

    def low(u, v):
        if min(u, 16 - u) < 1.5:
            return (col, 2.9)
        if 5 <= u < 11 and 4 <= v < 7:
            return ('dark', 0.8)
        if 7 <= u < 9 and 8 <= v < 10:
            return ('yellow', 3.2)
        return (col, 2.4)

    def side(u, v):
        if 2 <= (u + v * 0.5) % 9 < 5:
            return (col, 3.0)
        return (col, 2.2)

    def rear(u, v):
        e = min(u, v, 16 - u, 28 - v)
        if e < 2:
            return (col, 2.8)
        if v < 11:
            return ('dark', 1.0) if int(v) % 2 == 0 else (col, 2.0)
        if 15 <= v < 24 and 4 <= u < 12:
            return ('slate', 1.6 if min(u - 4, 12 - u, v - 15, 24 - v) < 1 else 2.6)
        return (col, 2.1)
    M.box(-1, 1, 0, 16, 11, 13, tex=side, front=low, back=lambda u, v: rear(u, v + 15))

    def screen(u, v):
        if min(u, 16 - u) < 2 or v >= 14 or v < 3:
            return (col, 2.2)
        if min(u - 2, 14 - u, v - 3, 14 - v) < 1:
            return ('dark', 0.6)
        return (scr[int(_h(int(u) // 2, int(v) // 2 + len(col)) * 4)], 3.1)
    M.box(-1, 1, 13, 16, 6, 15, tex=side, front=screen, back=rear)

    def panel(u, v):
        if 3 <= u < 5 and 2 <= v < 5:
            return ('red', 3.0)
        if 8 <= u < 10 and 2 <= v < 5:
            return ('yellow', 3.0)
        if 11 <= u < 13 and 2 <= v < 5:
            return ('white', 2.6)
        return (col, 2.6)
    M.shed(-1, 7, 13, 16, 5, 3, tex=panel, side=C(col, 2.2), low='front')
    M.box(-1, 1, 28, 16, 8, 3, tex=C(col, 2.3), front=lambda u, v: ('yellow', 3.2) if 2 <= u < 14 and v < 2 else (col, 2.9))                             # hood over the screen
    return M


# ───────────────────────────── beds, sofas, benches ─────────────────────────────
def bed(col='blue', hospital=False):
    M = new(14, 28)
    M.foot = (2, 1, 16, 29)
    fr = 'white' if hospital else 'wood'
    if hospital:
        bars = lambda u, v: (fr, 3.2) if v < 2 or u < 2 or u >= 16 else ((fr, 2.9) if int(u) % 3 == 0 else (fr, 1.2))
        for x in (0, 16):
            for y in (2, 26):
                M.box(x, y, 0, 2, 2, 5, tex=C('slate', 2.4))
        M.box(0, 0, 0, 18, 2, 15, tex=C(fr, 2.2), front=bars, back=bars)
        M.box(0, 28, 0, 18, 2, 10, tex=C(fr, 2.2), front=bars, back=bars)
        M.box(1, 2, 4, 16, 26, 2, tex=C('slate', 2.2))
        z = 6
    else:
        M.box(0, 0, 0, 18, 2, 14, tex=C(fr, 2.2), front=framed(18, 14, fr, 2.5), back=backboard(18, 14, fr, 2.2, 6))
        M.box(0, 28, 0, 18, 2, 8, tex=C(fr, 2.2), front=framed(18, 8, fr, 2.5), back=framed(18, 8, fr, 2.3))
        M.box(1, 2, 0, 16, 26, 5, tex=hl(fr, 2.0, 3, 0.5, 1))
        z = 5
    M.box(1, 2, z, 16, 26, 3, tex=C('white', 1.9))
    M.box(4, 3, z + 3, 10, 5, 2, tex=C('white', 2.3))

    def blanket(u, v):
        if v < 3:
            return ('white', 2.4)
        return (col, 2.0 - (0.5 if int(v) % 7 == 6 else 0))
    M.box(0.5, 10, z, 17, 18, 3.6, tex=C(col, 2.0), top=blanket)
    return M


def sofa(col='red'):
    M = new(46, 12)

    def rear(u, v):
        if min(u, v, 44 - u) < 2:
            return (col, 2.7)
        if v >= 12:
            return ('wood', 1.8)
        if int(u) % 10 in (5, 6) and int(v) in (6, 7):
            return (col, 1.0)
        return (col, 2.1)
    M.box(1, -1, 0, 44, 4, 15, tex=C(col, 2.2), back=rear, front=C(col, 2.6))

    def arm(u, v):
        return (col, 2.4) if v < 8 else ('wood', 1.8)
    for x in (1, 40):
        M.box(x, 3, 0, 5, 10, 10, tex=arm, top=C(col, 2.4))

    def seat(u, v):
        return (col, 1.2) if 16 <= u < 18 else (col, 2.0)

    def skirt(u, v):
        if v >= 5:
            return ('wood', 1.8)
        return (col, 1.4) if 16 <= u < 18 or 2 <= v < 3 else (col, 2.0)
    M.box(6, 3, 0, 34, 10, 7, tex=C(col, 1.9), top=seat, front=skirt)
    for x in (6.5, 23.5):
        M.box(x, 3, 7, 16, 2, 6, tex=C(col, 2.5))                             # back cushions
    return M


def pew():
    M = new(46, 12)
    for x in (0, 22, 44):
        M.box(x, 0, 0, 2, 12, 9, tex=framed(12, 9, 'wood', 2.2, 1))

    def rear(u, v):
        if 6 <= v < 9:
            return ('wood', 2.9)                                              # hymn-book ledge
        if 3 <= v < 6 and int(u) % 11 in (3, 4, 5):
            return (('red', 'blue', 'teal')[int(u) // 11 % 3], 2.6)
        return framed(46, 16, 'wood', 2.2, 2, vl('wood', 2.1, 6))(u, v)
    M.box(0, 0, 0, 46, 2, 16, tex=C('wood', 2.3), front=lambda u, v: ('wood', 1.6) if v >= 9 else ('wood', 2.5 - (0.5 if int(u) % 6 == 0 else 0)), back=rear)
    M.box(0, 2, 5, 46, 10, 2, tex=C('wood', 2.0), top=hl('wood', 2.2, 3, 0.7))
    return M


def stool():
    M = new(10, 10)
    M.cyl(5, 5, 0, 2.6, 1, tex=C('slate', 1.6))
    M.cyl(5, 5, 1, 1.2, 9.5, tex=C('slate', 2.6))
    M.cyl(5, 5, 10.5, 3.3, 1.5, tex=C('red', 2.0), top=lambda u, v: ('red', 2.4 - ((u - 3.3) + (v - 3.3)) * 0.15))
    return M


# ───────────────────────────── counters, kitchen, stove ─────────────────────────────
def counter(w=46, ramp='plank', till=True):
    """Customer side in front (panelled); the staff side behind is open: shelves with stock, and the till's screen."""
    M = new(w, 12)

    def cust(u, v):
        if v >= 10:
            return ('wood', 1.6)
        if int(u) % 12 == 0:
            return (ramp, 1.5)
        if int(u) % 12 == 1:
            return (ramp, 2.8)
        return (ramp, 2.3)
    M.box(0, 9, 0, w, 3, 12, tex=C(ramp, 2.0), front=cust, back=C('wood', 0.6))
    n = max(2, int(round(w / 22.0)))
    for i in range(n + 1):
        M.box(min(w - 2, i * (w - 2) / float(n)), 0, 0, 2, 9, 12, tex=C(ramp, 2.2))
    M.box(2, 0, 0, w - 4, 9, 1.5, tex=C('wood', 1.9))
    M.box(2, 2, 6, w - 4, 7, 1.5, tex=C('wood', 2.2))
    stock = ('white', 'red', 'teal', 'gold', 'blue', 'orange')
    for i in range((w - 6) // 7):
        x = 4 + i * 7
        if (x - 1) % ((w - 2) // n) < 3 or (x + 4) % ((w - 2) // n) < 3:
            continue
        if i % 3 != 2:
            M.box(x, 3, 7.5, 4, 4, 3, tex=C(stock[i % 6], 2.3))
        if i % 2 == 0:
            M.box(x, 1, 1.5, 5, 5, 3, tex=C(stock[(i + 3) % 6] if i % 4 else 'cream', 2.0))
    M.box(-1, -1, 12, w + 2, 14, 2, tex=C(ramp, 2.2), top=vl(ramp, 2.3, 12, 0.4))
    if till:
        def scr(u, v):
            if min(u, v, 10 - u, 6 - v) < 1.5:
                return ('slate', 2.4)
            return ('glass', 3.2)

        def keys(u, v):
            return ('white', 2.0) if int(u) % 3 and int(v) % 3 else ('slate', 1.2)
        M.box(w - 16, 2, 14, 10, 7, 3, tex=C('slate', 2.0), top=keys)
        M.box(w - 16, 6, 17, 10, 3, 3, tex=C('slate', 2.2), back=scr, front=lambda u, v: ('glass', 3.0) if 2 <= u < 8 and 1 <= v < 2.5 else ('slate', 2.6))
    for i in range((w - 22) // 8):
        M.dome(6 + i * 8, 6, 14, 2.5, 3, tex=C(('orange', 'white', 'red', 'teal')[i % 4], 2.2))
    return M


def display():
    M = new(30, 12)

    def rear(u, v):                                                           # two sliding doors for the shopkeeper
        if min(u, v, 30 - u, 9 - v) < 1.5:
            return ('wood', 2.8)
        if 14 <= u < 16:
            return ('wood', 1.2)
        if (11 <= u < 13 or 17 <= u < 19) and 3 <= v < 6:
            return ('gold', 3.0)
        return ('wood', 2.2)
    M.box(0, 0, 0, 30, 12, 9, tex=framed(12, 9, 'wood', 2.2), front=framed(30, 9, 'wood', 2.3, 2, vl('wood', 2.3, 10)), back=rear)
    cols = ('red', 'blue', 'teal')

    def top(u, v):
        u, v = int(u), int(v)
        if min(u, v, 27 - u, 9 - v) < 1:
            return ('wood', 2.4)
        for k, (ox, oy) in enumerate(((3, 2), (16, 3))):
            for i in range(3):
                cx = ox + i * 4
                if cx <= u < cx + 3 and oy <= v < oy + 5:
                    return (cols[(i + k) % 3], 1.6) if oy + 1 <= v < oy + 3 and u == cx + 1 else ('white', 2.3)
        return ('glass', 1.2 + (1.0 if (u + v) % 9 < 3 else 0))

    def glass(u, v):
        if v >= 3 or int(u) % 9 == 0:
            return ('wood', 2.4)
        return ('glass', 2.4)
    M.box(1, 1, 9, 28, 10, 4, tex=glass, top=top)
    return M


def kitchen():
    M = new(46, 12)

    def front(u, v):
        u, v = int(u), int(v)
        if v >= 10:
            return ('slate', 1.8)
        d = u % 12
        if d == 11:
            return ('white', 1.4)
        if u < 12 and v in (3, 4) and 4 <= d < 8:
            return ('slate', 2.6)                                             # drawer pull
        if u < 12 and v == 6:
            return ('white', 1.6)
        if u >= 12 and d in (8, 9) and v in (2, 3):
            return ('slate', 2.6)
        return ('white', 2.6)

    def rear(u, v):
        if min(u, v, 46 - u, 12 - v) < 1.5:
            return ('white', 2.6)
        if 30 <= u < 33:
            return ('slate', 2.6)                                             # drain pipe of the sink
        return ('white', 1.7 - (0.5 if int(u) % 8 == 0 else 0))
    M.box(0, 1, 0, 46, 11, 12, tex=framed(11, 12, 'white', 2.1), front=front, back=rear)

    def top(u, v):
        u, v = int(u), int(v)
        if 5 <= u < 20 and 3 <= v < 11:
            if u in (5, 6, 18, 19) or v in (3, 10):
                return ('slate', 2.2)
            return ('sea', 1.4 + (0.8 if (u + v) % 5 == 0 else 0))
        if 25 <= u < 44 and 4 <= v < 11:
            return ('plank', 2.2 - (0.5 if u % 6 == 0 else 0))
        return ('white', 2.4)
    M.box(-1, 0, 12, 48, 13, 2, tex=C('white', 2.2), top=top)
    M.box(11, 0.5, 14, 2, 2, 5, tex=C('slate', 2.8))
    M.box(11, 2.5, 17.5, 2, 4, 1.5, tex=C('slate', 2.8))
    for i in range(3):
        M.dome(28 + i * 6, 7, 14, 2.5, 3, tex=C(('red', 'leaf', 'orange')[i], 2.2))
    return M


def stove():
    M = new(14, 12)
    for x in (-1, 13):
        for y in (1, 10):
            M.box(x, y, 0, 2, 2, 2, tex=C('slate', 1.2))

    def front(u, v):
        if 3 <= u < 13 and 3 <= v < 9:
            if min(u - 3, 13 - u, v - 3, 9 - v) < 1:
                return ('slate', 3.2)
            return ('dark', 1.6) if int(u) % 2 else ('lava', 2.9)
        if 4 <= u < 12 and 1 <= v < 2:
            return ('slate', 3.4)
        return ('slate', 1.9)

    def side(u, v):
        if min(u, v, 11 - u, 11 - v) < 1.5:
            return ('slate', 2.5)
        if 4 <= v < 6 and 3 <= u < 8:
            return ('slate', 3.2)
        return ('slate', 1.7)

    def rear(u, v):
        if 6 <= u < 10:
            return ('slate', 2.7)                                             # the flue runs up the back
        if int(v) % 4 == 0:
            return ('slate', 1.2)
        return ('slate', 1.9)

    def top(u, v):
        for cx, r in ((4.5, 'dark'), (12.5, 'lava')):
            d = (u - cx) ** 2 + (v - 7.5) ** 2
            if d < 2:
                return (r, 0.6 if r == 'dark' else 2.6)
            if d < 9:
                return (r, 0.0 if r == 'dark' else 1.2)
        return ('slate', 1.9)
    M.box(-1, 1, 2, 16, 11, 11, tex=side, front=front, back=rear)
    M.box(-1.5, 0.5, 13, 17, 12, 1, tex=C('slate', 2.3), top=top)
    M.cyl(7, 3, 14, 2.2, 17, tex=lambda u, v: ('slate', 1.5 if int(v) % 6 == 5 else 2.6), top=C('dark', 0.4))
    M.cyl(7, 3, 14, 3, 1.5, tex=C('slate', 2.9))
    return M


def fireplace():
    M = new(30, 12)

    def stone(u, v):
        u, v = int(u), int(v)
        return ('cobble', 2.6 - (0.9 if (v % 6 == 0 or (u + (v // 6) * 5) % 10 == 0) else 0))

    def brick(u, v):
        u, v = int(u), int(v)
        return ('cobble', 2.2 - (0.9 if (v % 4 == 0 or (u + (v // 4) * 4) % 8 == 0) else 0))
    M.box(-1, 1, 0, 7, 10, 20, tex=stone, back=brick)
    M.box(24, 1, 0, 7, 10, 20, tex=stone, back=brick)
    M.box(6, 1, 0, 18, 3, 20, tex=brick, front=C('dark', 0.8))
    M.box(6, 4, 0, 18, 7, 1.5, tex=C('ash', 1.4))
    M.box(-1, 1, 20, 32, 10, 7, tex=stone, back=brick)
    M.box(-2, 0, 27, 34, 12, 2, tex=C('wood', 2.3))
    M.box(5, 1, 29, 20, 7, 9, tex=stone, back=brick)                          # chimney breast
    M.box(9, 6, 1.5, 12, 3, 2, tex=lambda u, v: ('wood', 1.2 if int(u) % 4 == 0 else 2.2))
    M.cone(15, 7, 3, 4.5, 11, tex=lambda u, v: ('lava', 3.4 - v * 0.2))
    M.cone(11, 7.5, 3, 2.5, 6, tex=C('lava', 2.2))
    M.cone(19, 7.5, 3, 2.5, 7, tex=C('lava', 2.4))
    return M


# ───────────────────────────── workshop, gym, stage ─────────────────────────────
def workbench():
    M = new(46, 12)
    for x in (1, 41):
        for y in (1, 8):
            M.box(x, y, 0, 4, 3, 12, tex=C('wood', 1.9))
    M.box(5, 2, 3, 36, 8, 1.5, tex=C('wood', 2.0), top=hl('wood', 1.9, 3))    # lower shelf
    M.box(8, 4, 4.5, 8, 5, 4, tex=C('slate', 2.2))                            # tool box under the bench
    M.box(28, 3, 4.5, 9, 6, 3, tex=C('cream', 2.0))

    def top(u, v):
        u, v = int(u), int(v)
        if 30 <= u < 36 and 4 <= v < 11:
            if 32 <= u < 34 and 6 <= v < 9:
                return ('teal', 1.8)
            return ('white', 2.6)                                             # a half-made card
        if 15 <= u < 27 and 8 <= v < 10:
            return ('slate', 2.6 if u < 23 else 1.2)                          # chisel
        return ('plank', 2.3 - (0.5 if u % 9 == 0 else 0))
    M.box(0, -1, 12, 46, 14, 2, tex=C('plank', 2.2), top=top)

    def tools(u, v):
        u, v = int(u), int(v)
        if min(u, 46 - u) < 2 or v < 1:
            return ('wood', 2.9)
        if 6 <= u < 8 and 2 <= v < 8:
            return ('plank', 3.2)                                             # hammer
        if 4 <= u < 10 and 2 <= v < 4:
            return ('slate', 3.2)
        if 14 <= u < 24 and 3 <= v < 6 and (u - 14) >= (v - 3) * 2:
            return ('white', 2.8)                                             # saw
        if 22 <= u < 26 and 3 <= v < 7:
            return ('red', 2.8)
        if 30 <= u < 32 and 2 <= v < 8:
            return ('slate', 3.2)                                             # wrench
        if 29 <= u < 33 and 2 <= v < 4:
            return ('slate', 2.4)
        if 37 <= u < 41 and 2 <= v < 7:
            return ('gold', 2.6 if v < 4 else 3.2)
        return ('cream', 1.9 if (u % 3 == 0 and v % 3 == 0) else 2.6)
    M.box(0, -1, 14, 46, 2, 9, tex=C('wood', 2.2), front=tools, back=backboard(46, 9, 'wood', 2.1))
    M.box(4, 8, 14, 7, 5, 3, tex=C('slate', 2.3))                             # vice
    M.box(6, 10, 17, 3, 2, 2, tex=C('slate', 2.9))
    M.cyl(40, 6, 14, 1.8, 4, tex=C('red', 2.2), top=C('red', 2.8))
    return M


def _plate(M, x0, x1, cy, cz, r, tex):
    pl = [(1, 0, 0, x1, tex), (-1, 0, 0, -x0, tex)]
    for k in range(8):
        a = k * math.pi / 4 + math.pi / 8
        pl.append((0, math.cos(a), math.sin(a), cy * math.cos(a) + cz * math.sin(a) + r, C('dark', 1.6)))
    M.poly(pl, (x0, cy - r, cz - r, x1, cy + r, cz + r))


def weights():
    """A weight bench under a loaded barbell on its rack."""
    M = new(30, 12)
    for x in (8, 20):
        M.box(x - 1, 0, 0, 4, 5, 1, tex=C('slate', 1.6))
        M.box(x, 1, 1, 2, 2, 14, tex=C('slate', 2.3))
        M.box(x, 3, 12, 2, 2, 1.5, tex=C('slate', 2.6))                       # hooks
    M.box(0, 3, 13.5, 30, 1.5, 1.5, tex=C('white', 2.0))                      # the bar

    def disc(r):
        def tex(u, v):
            d = math.hypot(u - r, v - r)
            if d < 1.5:
                return ('white', 2.2)
            return ('dark', 2.6) if d < r * 0.6 else ('dark', 1.6)
        return tex
    for x0, r in ((1, 5.5), (4, 4.5), (24, 4.5), (27, 5.5)):
        _plate(M, x0, x0 + 2, 3.75, 14.25, r, disc(r))
    M.box(12, 3, 0, 6, 2, 5, tex=C('slate', 1.9))
    M.box(13, 9, 0, 4, 2, 5, tex=C('slate', 1.9))
    M.box(11, 1, 5, 8, 11, 2, tex=C('red', 2.0), top=lambda u, v: ('red', 1.4 if 5 <= v < 6 else 2.1))
    return M


def stage(w=110):
    M = new(w, 28)

    def front(u, v):
        if v < 1.5:
            return ('gold', 3.2)
        u = int(u)
        if u % 22 < 2:
            return ('wood', 2.4)
        return ('plank', 1.6 if u % 22 > 2 else 1.0)

    def top(u, v):
        if v >= 26 or v < 1.5 or min(u, w - u) < 1.5:
            return ('gold', 2.2)
        return ('plank', 2.0 - (0.5 if int(v) % 5 == 0 else 0) - (0.3 if (int(u) + int(v) // 5 * 9) % 26 == 0 else 0))

    def rear(u, v):
        return ('wood', 2.6) if int(u) % 22 < 2 or v < 1.5 else ('wood', 1.7 - (0.5 if int(v) % 3 == 0 else 0))
    M.box(0, 0, 0, w, 28, 9, tex=front, top=top, back=rear)
    for i in range(7):                                                        # footlights along the front edge
        M.dome(7 + i * 16, 25, 9, 2, 2, tex=C('yellow', 2.6))
    return M


def stairs():
    M = new(30, 28)
    n = 7

    def tread(u, v):
        return ('plank', 2.5) if v >= 2.5 else ('plank', 2.0)
    for i in range(n):
        M.box(2, 28 - 4 * (i + 1), 0, 26, 4, 3 * (i + 1), tex=C('plank', 1.9), top=tread, back=backboard(26, 3 * n, 'plank', 1.9, 6))
    for x in (0, 28):
        M.box(x, 0, 0, 2, 28, 4, tex=C('wood', 2.1))
        M.shed(x, 0, 4, 2, 28, 21, tex=C('wood', 2.0), side=hl('wood', 2.1, 5, 0.4), low='front')
        M.box(x, 26, 0, 2, 2, 9, tex=C('wood', 2.4))                          # newel posts
    return M


def _gear(M, cx, cz, R, y0, y1, bars, rot=0.0):
    rim = C('gold', 1.8)

    def face(ex, ez):
        def tex(u, v):
            d = math.hypot(u - ex, ez - v)
            if d < R * 0.2:
                return ('dark', 1.0)
            if d < R * 0.5:
                return ('gold', 1.9)
            return ('gold', 2.9 if d < R * 0.8 else 2.4)
        return tex
    r = R * 0.8
    pl = [(0, 1, 0, y1, face(r, r)), (0, -1, 0, -y0, face(r, r))]
    for k in range(12):
        a = k * math.pi / 6
        pl.append((math.cos(a), 0, math.sin(a), cx * math.cos(a) + cz * math.sin(a) + r, rim))
    M.poly(pl, (cx - r, y0, cz - r, cx + r, y1, cz + r))
    wd = max(2.0, R * 0.36)
    for k in range(bars):
        a = rot + k * math.pi / bars
        c, s = math.cos(a), math.sin(a)
        ex, ez = R * abs(c) + wd / 2 * abs(s), R * abs(s) + wd / 2 * abs(c)
        f = face(ex, ez)
        pl = [(0, 1, 0, y1, f), (0, -1, 0, -y0, f), (c, 0, s, cx * c + cz * s + R, rim), (-c, 0, -s, -(cx * c + cz * s) + R, rim),
              (-s, 0, c, -cx * s + cz * c + wd / 2, rim), (s, 0, -c, cx * s - cz * c + wd / 2, rim)]
        M.poly(pl, (cx - ex, y0, cz - ez, cx + ex, y1, cz + ez))


def gears():
    """Clockwork: three meshing wheels on a riveted plate, the motor and its steam pipe behind."""
    M = new(30, 12)
    M.box(0, 0, 0, 30, 12, 4, tex=framed(30, 4, 'slate', 2.0, 1))

    def plate(u, v):
        if min(u, v, 28 - u) < 2:
            return ('slate', 2.9 if (int(u) + int(v)) % 5 < 2 else 2.4)
        return ('slate', 1.8)
    M.box(1, 4, 4, 28, 2, 30, tex=plate)
    _gear(M, 10.5, 22, 9, 6, 9, 4)
    _gear(M, 23, 12, 6, 6, 8.5, 3, 0.3)
    _gear(M, 23.5, 27.5, 4.5, 6, 8.5, 2, 0.4)
    M.box(4, 0, 4, 12, 4, 10, tex=C('red', 2.0), back=framed(12, 10, 'red', 2.2, 2, hl('red', 1.9, 2, 0.8)))
    M.cyl(23, 2, 4, 2, 26, tex=lambda u, v: ('orange', 1.4 if int(v) % 8 == 7 else 2.4), top=C('dark', 0.6))
    M.box(16, 1, 9, 6, 2, 2, tex=C('orange', 2.2))
    return M


def telescope():
    M = new(30, 12)
    hub = (15, 6, 15)
    for f in ((3, 10.5, 0), (27, 10.5, 0), (15, 1, 0)):
        beam(M, f, hub, 2, C('wood', 2.3))
    M.box(13, 4, 14, 4, 4, 3, tex=C('slate', 2.2))
    a = (4.5, 6, 12.5)
    b = (27, 6, 26)
    d = [b[i] - a[i] for i in range(3)]
    at = lambda t: tuple(a[i] + d[i] * t for i in range(3))
    band = lambda u, v: ('gold', 1.4 if int(v * 0.5) % 8 == 7 else 2.4)
    beam(M, at(0.0), at(0.8), 4, band)
    beam(M, at(0.78), at(1.0), 6, C('gold', 2.0), cap=C('glass', 2.6))
    beam(M, at(-0.12), at(0.0), 2, C('slate', 2.0))
    return M


# ───────────────────────────── same from all sides ─────────────────────────────
def bigplant():
    M = new(14, 12)
    M.cyl(7, 6, 0, 4, 7, tex=C('tile', 2.2))
    M.cyl(7, 6, 7, 5, 2, tex=C('tile', 2.6), top=C('dirt', 0.8))
    M.cone(7, 6, 9, 2.5, 14, tex=C('palm', 2.2))
    for k in range(7):
        a = k * 2 * math.pi / 7 + 0.4
        r1, r2 = (5, 8.5) if k % 2 == 0 else (4, 7)
        h1 = 15 if k % 2 == 0 else 11
        p1 = (7 + math.cos(a) * r1, 6 + math.sin(a) * r1 * 0.8, 9 + h1)
        p2 = (7 + math.cos(a) * r2, 6 + math.sin(a) * r2 * 0.8, 9 + h1 - 5)
        beam(M, (7, 6, 9), p1, 2, C('palm', 2.2))
        beam(M, p1, p2, 2, C('palm', 2.9))
    return M


def pillar():
    M = new(14, 12)
    M.box(0, 0, 0, 14, 12, 3, tex=C('cobble', 2.1), top=C('cobble', 2.5))
    M.cyl(7, 6, 3, 5, 31, tex=lambda u, v: ('cobble', 2.7 - (0.9 if int(u) % 4 == 0 else 0) - (0.5 if v < 2 or v > 29 else 0)))
    M.box(0, 0, 34, 14, 12, 4, tex=C('cobble', 1.9), top=C('cobble', 2.0))
    return M


# ───────────────────────────── registry ─────────────────────────────
def _reg8(reg, name, model, foot):
    """Like m3.register8, but with the footprint given (pieces that do not block: chairs)."""
    for k in range(8):
        im, _ = model.render(k)
        nm = name if k == 0 else '%s_%s' % (name, m3.DIRS[k])
        reg(nm, im, foot)
        m3.EXTRA[nm] = {'poly': m3.foot_poly(model, k), 'dir': k, 'base': name}


def models():
    """name -> (Model, mode); mode 8 = eight directions, 1 = one sprite, 0 = eight directions with footprint (0, 0)."""
    L = [('i_table', table(), 8), ('i_duel', duel_desk(), 8), ('i_chair', chair(), 0), ('i_desk', desk(), 8), ('i_deskpc', desk(True), 8),
         ('i_books', bookshelf(), 8), ('i_goods', bookshelf('plank', True), 8)]
    for c in ('blue', 'red', 'teal'):
        L += [('i_bed_' + c, bed(c), 8), ('i_sofa_' + c, sofa(c), 8)]
    L += [('i_counter', counter(), 8), ('i_counter_long', counter(78), 8), ('i_display', display(), 8), ('i_stove', stove(), 8),
          ('i_kitchen', kitchen(), 8), ('i_cupboard', cupboard(), 8), ('i_lockers', lockers(), 8), ('i_barshelf', barshelf(), 8),
          ('i_stool', stool(), 1)]
    for c in ('purple', 'teal', 'red'):
        L.append(('i_cab_' + c, cabinet(c), 8))
    L += [('i_hbed', bed('teal', True), 8), ('i_workbench', workbench(), 8), ('i_weights', weights(), 8), ('i_stage', stage(), 8),
          ('i_telescope', telescope(), 8), ('i_plant', bigplant(), 1), ('i_mail', mailboxes(), 8), ('i_stairs', stairs(), 8),
          ('i_lectern', lectern(), 8), ('i_fire', fireplace(), 8), ('i_gears', gears(), 8), ('i_pew', pew(), 8), ('i_pillar', pillar(), 1)]
    return L


def register(reg, only=None):
    for name, M, mode in models():
        if only and name not in only:
            continue
        if mode == 8:
            m3.register8(reg, name, M)
        elif mode == 0:
            _reg8(reg, name, M, (0, 0))
        else:
            im, foot = M.render(0)
            reg(name, im, (0, 0) if name == 'i_stool' else foot)


if __name__ == '__main__':
    import sys
    import os
    from PIL import Image
    only = set(sys.argv[1:]) or None
    old, neu = {}, {}
    interior.build_furniture(lambda n, im, foot=(1, 1), flat=False, door=False: old.__setitem__(n, (im, foot, flat)))
    register(lambda n, im, foot=(1, 1), flat=False, door=False: neu.__setitem__(n, (im, foot)), only)
    man = Img(16, 20)
    for y in range(20):
        for x in range(16):
            if y < 9 and (x - 7.5) ** 2 + (y - 4.5) ** 2 < 20:
                man.p(x, y, tone('skin' if y > 3 else 'wood', 2.4, x, y))
            elif 9 <= y < 16 and 3 <= x < 13:
                man.p(x, y, tone('blue', 2.4 - (0.8 if x > 9 else 0), x, y))
            elif y >= 16 and (4 <= x < 7 or 9 <= x < 12):
                man.p(x, y, tone('slate', 1.6, x, y))
    man.outline()
    rows = []
    for n, (oim, ofoot, fl) in old.items():
        if fl:
            continue
        if n not in neu:
            if not only:
                print('MISSING', n)
            continue
        ims = [oim.im, man.im] + [neu[k][0].im for k in [n] + ['%s_%s' % (n, d) for d in m3.DIRS[1:]] if k in neu]
        if neu[n][1] != ofoot:
            print('FOOT', n, 'old', ofoot, 'new', neu[n][1])
        rows.append((n, ims))
    bg = RAMP['plank'][1]
    pages, cur, hh = [], [], 0
    for r in rows:
        h = max(i.size[1] for i in r[1]) + 8
        if cur and hh + h > 330:
            pages.append(cur)
            cur, hh = [], 0
        cur.append(r)
        hh += h
    if cur:
        pages.append(cur)
    os.makedirs('out', exist_ok=True)
    for pi, pg in enumerate(pages):
        W = max(sum(i.size[0] + 6 for i in r[1]) for r in pg) + 6
        H = sum(max(i.size[1] for i in r[1]) + 8 for r in pg) + 4
        c = Image.new('RGB', (W, H), bg)
        y = 4
        for n, ims in pg:
            h = max(i.size[1] for i in ims)
            x = 4
            for i in ims:
                c.paste(i, (x, y + h - i.size[1]), i)
                x += i.size[0] + 6
            y += h + 8
        fn = 'out/f3_a_%s.png' % ('t%d' % pi if only else '%02d' % pi)
        c.resize((W * 3, H * 3), Image.NEAREST).save(fn)
        print(fn, [n for n, _ in pg], c.size)
