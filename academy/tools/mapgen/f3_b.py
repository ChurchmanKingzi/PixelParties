# -*- coding: utf-8 -*-
"""Furniture set A as small solid models (see m3.py), rendered from eight directions.

Every free-standing sprite of props_a.py gets a model with the same name and the same tile footprint. Model units
are pixels: x = width, y = depth (front = +y), z = height. Flat fronts (shelf contents, machine fronts) reuse the
2D drawings of props_a as face textures; everything else is built from solids with their own textures.
register(reg) hands all sprites to the caller: `name` faces south, `name_sw`, `name_w` ... the other directions."""
import math
import os
from pal import RAMP, OUTLINE, Img
import m3
import props_a as A

F = m3.flat
_h = A._h


def NM(tw, td=1):
    """New model whose footprint is tw x td tiles (16 px each, 2 px / 4 px smaller like the 2D sprites)."""
    M = m3.Model()
    M.foot = (0, 0, tw * 16 - 2, td * 16 - 4)
    return M


def IT(im, ox, oy, fb=('wood', 1.5), su=1.0, sv=1.0):
    """Face texture from a drawn sprite; transparent and outline pixels fall back to `fb`."""
    def tex(u, v):
        c = im.get(int(u * su) + ox, int(v * sv) + oy)
        if c[3] == 0 or (c[0], c[1], c[2]) == OUTLINE:
            return fb
        return (c[0], c[1], c[2])
    return tex


def panel(w, h, ramp='wood', t=2.2, b=2):
    """Framed side panel: lighter frame, dark inner edge, slightly sunk field."""
    def f(u, v):
        if u < b or u >= w - b or v < b or v >= h - b:
            return (ramp, t + 0.4)
        if u < b + 1 or v < b + 1:
            return (ramp, t - 0.9)
        return (ramp, t - 0.4)
    return f


def backboard(w, h, ramp='wood', t=1.9, seam=5, rail=True):
    """Back of a cupboard: frame, vertical boards, a cross rail."""
    def f(u, v):
        if u < 2 or u >= w - 2 or v < 2 or v >= h - 2:
            return (ramp, t + 0.8)
        if rail and h > 16 and abs(v - h / 2.0) < 1:
            return (ramp, t + 0.8)
        if int(u) % seam == 0:
            return (ramp, t - 0.9)
        return (ramp, t)
    return f


def lr(f, d):
    """(left, right) side textures from one function whose u runs from the back (0) to the front (d)."""
    return f, (lambda u, v: f(d - u, v))


def cab(M, im, ox, oy, w, h, x=2, y=1, d=10, ramp='wood', side=None, lip=2):
    """Cupboard: body with the drawn front, framed sides, board back, overhanging top slab."""
    M.box(x, y, 0, w, d, h, tex=side or panel(d, h, ramp), front=IT(im, ox, oy, (ramp, 1.5)), back=backboard(w, h, ramp), top=F(ramp, 2.2))
    if lip:
        M.box(x - 1, y - 1, h, w + 2, d + 2, lip, F(ramp, 2.3))


def shade_tex(h):
    """Lamp shade lit from inside: bright rim at the bottom, orange towards the top."""
    return lambda u, v: ('yellow', 3.4) if v > h - 1.2 else (('orange', 2.6) if v < h * 0.35 else ('yellow', 2.1))


def lamp(M, cx, cy, z, r, h):
    M.cone(cx, cy, z, r, h, shade_tex(h))
    M.cyl(cx, cy, z + h - 2.6, 1.3, 3.2, F('gold', 2.4))


# ───────────────────────────── card shop ─────────────────────────────
def cardrack():
    im = A.cardrack()
    M = NM(1)
    M.cyl(7, 6, 0, 4.5, 1.5, F('slate', 1.8), F('slate', 2.2))
    M.cyl(7, 6, 1.5, 1.2, 4, F('slate', 2.6))
    cards = IT(im, 1, 3, ('slate', 2))
    side = lambda u, v: ('slate', 3.0 if int(v) % 5 == 4 else 2.0)
    M.box(1, 4, 5, 12, 4, 21, tex=side, front=cards, back=cards, top=F('slate', 2.2))
    M.box(5, 5, 26, 4, 2, 2, F('gold', 2.8))
    return M


def boosters():
    M = NM(2)
    cab(M, A.boosters(), 2, 6, 26, 29)
    return M


def cardcase():
    im = A.cardcase()
    M = NM(2)

    def front(u, v):
        if 3 <= v < 4 and 3 <= u < 25:
            return ('wood', 3.4)
        if 13 <= u < 15 and 5 <= v < 7:
            return ('gold', 3.4)
        if v >= 11:
            return ('wood', 1.4)
        return ('wood', 2.3 + (0.5 if u < 2 else 0) - (0.6 if u >= 26 else 0))

    def back(u, v):                                      # the keeper's side: open shelf with stock
        if u < 2 or u >= 26 or v < 2 or v >= 11 or abs(u - 14) < 1:
            return ('wood', 2.5)
        if 6 <= v < 7:
            return ('wood', 3.2)
        if v >= 8 and int(u) % 5 < 3:
            return (('red', 'blue', 'gold', 'teal')[int(u) // 5 % 4], 2.6)
        if 3 <= v < 6 and int(u) % 6 < 4:
            return ('white', 3.0)
        return ('dark', 2.0)
    M.box(1, 0, 0, 28, 12, 13, tex=panel(12, 13), front=front, back=back, top=F('wood', 2.3))
    M.box(2, 1, 13, 26, 10, 2, tex=F('glass', 2.8), top=IT(im, 3, 2, ('teal', 1.5), 24 / 26.0, 9 / 10.0))
    return M


def mannequin():
    M = NM(1)
    M.cyl(7, 6, 0, 4.5, 1.5, F('wood', 1.6), F('wood', 2.2))
    M.cyl(7, 6, 1.5, 1.1, 8, F('wood', 2.6))

    def front(u, v):
        u, v = int(u), int(v)
        a = abs(u - 4.5)
        open_ = 2.5 - (v // 2) if v < 4 else 0
        if v < 4 and a < open_:
            return ('white', 3.6)
        if v < 5 and a < open_ + 1:
            return ('blue', 0.6)
        if u == 5 and v >= 4:
            return ('blue', 0.6)
        if u == 4 and v in (5, 8, 11):
            return ('gold', 3.6)
        if v == 9 and (1 <= u <= 2 or 7 <= u <= 8):
            return ('blue', 0.6)
        return ('blue', 3.0 + (0.6 if u < 2 else 0) - (0.9 if u > 7 else 0) - (0.5 if v > 10 else 0))

    def back(u, v):
        if 4.5 <= u < 5.5:
            return ('blue', 1.2)
        if v < 2:
            return ('blue', 1.6)
        if v >= 9 and 4 <= u < 6:
            return ('blue', 0.6)
        return ('blue', 2.6 - (0.5 if v > 10 else 0))
    M.box(2, 4, 9, 10, 4, 13, tex=F('blue', 2.4), front=front, back=back, top=F('blue', 2.4))
    sl = lambda u, v: ('blue', 2.6 - (1.0 if v >= 8 else 0))
    M.box(0, 4.5, 12, 2, 3, 9, tex=sl, top=F('blue', 2.6))
    M.box(12, 4.5, 12, 2, 3, 9, tex=sl, top=F('blue', 2.6))
    M.cyl(7, 6, 22, 2, 3, F('cream', 2.6))
    M.cyl(7, 6, 25, 1, 1.5, F('wood', 2.2))
    return M


def clothrack():
    M = NM(2)
    for x in (2, 26):
        M.box(x, 1, 0, 2, 10, 2, F('slate', 2.2))
        M.box(x, 5, 2, 2, 2, 21, F('slate', 2.8))
    M.box(4, 5, 21, 22, 2, 2, F('slate', 3.0))
    spec = (('red', 15), ('yellow', 10), ('teal', 17), ('purple', 12), ('white', 14), ('orange', 9))
    for i, (col, ln) in enumerate(spec):
        x0 = 5 + i * 3 + (i // 2)
        w = 4 if i % 2 == 0 else 3
        band = i % 3 == 0

        def edge(u, v, col=col, ln=ln, w=w, band=band):
            if band and ln - 4 <= v < ln - 3:
                return ('white', 3.6)
            return (col, 2.6 + (1 if u < 1 else 0) - (1 if u >= w - 1 else 0) - (1 if v >= ln - 1 else 0))

        def broad(u, v, col=col, ln=ln, band=band):        # the garment seen flat, from the end of the rail
            if v < 2 and 3 <= u < 5:
                return (col, 0.8)
            if band and ln - 4 <= v < ln - 2:
                return ('white', 3.4)
            if int(u) == 4:
                return (col, 1.6)
            return (col, 2.7 - (1 if v >= ln - 1 else 0) - (0.5 if u >= 6 else 0))

        def top(u, v, col=col):
            return ('slate', 2.4) if 3 <= v < 5 and 1 <= u < 2 else (col, 2.4)
        M.box(x0, 2, 21 - ln, w, 8, ln, tex=broad, front=edge, back=edge, top=top)
    return M


def mirror():
    M = NM(1)
    for x in (2, 10):
        M.box(x, 2, 0, 2, 8, 2, F('wood', 2.0))
        M.box(x, 5, 2, 2, 2, 2, F('wood', 2.2))

    def front(u, v):
        if u < 2 or u >= 10 or v < 2 or v >= 20:
            return ('wood', 2.8 + (0.4 if u < 1 or v < 1 else 0))
        d = int(u - 2) + int(v - 2)
        if d in (5, 6) and v < 9:
            return ('foam', 2.6)
        return ('glass', 2.8 + (0.9 if d % 9 in (4, 5) else 0) - (0.9 if v >= 17 or u >= 9 else 0))

    def back(u, v):
        if u < 2 or u >= 10 or v < 2 or v >= 20:
            return ('wood', 2.7)
        if abs(v - 11) < 1 or abs(u - 6) < 1:
            return ('wood', 2.9)
        if 4 <= v < 6 and 3 <= u < 5:
            return ('slate', 2.6)                           # hanging eye
        return ('plank', 1.6 - (0.6 if int(v) % 4 == 0 else 0))
    M.box(1, 5, 3, 12, 2, 22, tex=F('wood', 2.4), front=front, back=back, top=F('wood', 2.4))
    M.box(5, 5, 25, 4, 2, 2, F('wood', 2.8))
    return M


# ───────────────────────────── fish shop / pawn shop ─────────────────────────────
def fishice():
    im = A.fishice()
    M = NM(3)

    def front(u, v):
        if 18 <= u < 26 and 4 <= v < 8:
            return ('blue', 1.6) if (5 <= v < 7 and int(u) in (20, 21, 23)) else ('white', 3.4)
        if 2 <= v < 3:
            return ('cobble', 3.4 if int(u) % 2 else 2.6)
        return ('cobble', 2.3 + (0.5 if u < 2 else 0) - (0.6 if u >= 42 else 0) - (0.6 if v >= 10 else 0))

    def back(u, v):
        if u < 2 or u >= 42 or v < 2 or v >= 10 or int(u) % 14 == 0:
            return ('cobble', 2.8)
        if 5 <= v < 7 and int(u) % 14 in (6, 7):
            return ('slate', 1.6)
        return ('cobble', 1.8)
    M.box(1, 0, 0, 44, 12, 11, tex=panel(12, 11, 'cobble', 2.4), front=front, back=back, top=F('cobble', 2.3))
    M.box(3, 1, 11, 40, 10, 2, tex=lambda u, v: ('foam', 1.6 if (int(u) + int(v)) % 3 else 2.6), top=IT(im, 3, 3, ('foam', 1.0)))
    return M


def curio():
    M = NM(2)
    cab(M, A.curio(), 2, 6, 26, 29)
    return M


# ───────────────────────────── home ─────────────────────────────
def chest():
    M = NM(1)
    band = lambda u: 2 <= u < 4 or 10 <= u < 12

    def body(lock):
        def f(u, v):
            if band(u):
                return ('slate', 3.0)
            if lock and 6 <= u < 8 and v < 3:
                return ('gold', 3.4 - (0.8 if u >= 7 else 0) - (0.8 if v >= 2 else 0))
            if v < 1:
                return ('wood', 1.0)
            return ('plank', 2.4 - (0.5 if int(v) % 3 == 0 else 0))
        return f

    def side(u, v):
        if 3 <= u < 7 and 2 <= v < 4:
            return ('slate', 2.4)
        if v < 1:
            return ('wood', 1.0)
        return ('plank', 2.4 - (0.5 if int(v) % 3 == 0 else 0))

    def lid(u, v):
        if band(u):
            return ('slate', 3.0)
        return ('plank', 2.6 - (0.4 if int(u) % 5 == 0 else 0))
    lidside = lambda u, v: ('plank', 2.6)
    M.box(0, 1, 0, 14, 10, 7, tex=side, front=body(True), back=body(False))
    M.box(0, 1, 7, 14, 10, 2, tex=lidside, front=lid, back=lid)
    M.gable(0, 1, 9, 14, 10, 2.5, tex=lid, end=lidside)
    return M


def wardrobe():
    M = NM(1)
    for x in (1, 10):
        for y in (1, 8):
            M.box(x, y, 0, 3, 3, 2, F('wood', 1.4))

    def door(u, v):
        u, v = int(u), int(v)
        if u == 5:
            return ('wood', 0.6)
        if u == 6:
            return ('wood', 3.6)
        if v in (14, 15) and u in (4, 7):
            return ('gold', 3.6 if u == 4 else 2.6)
        for x0 in (1, 7):
            for y0, hh in ((2, 11), (16, 10)):
                if x0 <= u < x0 + 4 and y0 <= v < y0 + hh:
                    if v == y0 or u == x0:
                        return ('wood', 0.6)
                    if v == y0 + hh - 1 or u == x0 + 3:
                        return ('wood', 3.6)
                    return ('wood', 1.6)
        return ('wood', 2.6)
    M.box(1, 1, 2, 12, 10, 28, tex=panel(10, 28, 'wood', 2.2), front=door, back=backboard(12, 28), top=F('wood', 2.2))
    M.box(0, 0, 30, 14, 12, 2, F('wood', 2.5))
    return M


def nightstand():
    M = NM(1)

    def front(u, v):
        u, v = int(u), int(v)
        if 2 <= u < 10 and 2 <= v < 6:
            if u in (5, 6) and v in (3, 4):
                return ('gold', 3.6 if u == 5 else 2.6)
            if v == 2 or u == 2:
                return ('wood', 0.6)
            if v == 5 or u == 9:
                return ('wood', 3.6)
            return ('wood', 2.6)
        if v == 8:
            return ('wood', 0.6)
        return ('wood', 2.3 + (0.5 if u < 2 else 0) - (0.6 if u >= 10 else 0))
    M.box(1, 1, 0, 12, 10, 10, tex=panel(10, 10), front=front, back=backboard(12, 10), top=F('wood', 2.3))
    M.cyl(7, 6, 10, 2.4, 1, F('gold', 2.0))
    M.cyl(7, 6, 11, 1.1, 3, F('gold', 2.6))
    lamp(M, 7, 6, 13, 5, 7)
    return M


def floorlamp():
    M = NM(1)
    M.cyl(7, 6, 0, 4, 1.5, F('slate', 1.6), F('slate', 2.2))
    M.cyl(7, 6, 1.5, 1.1, 15, F('slate', 2.8))
    lamp(M, 7, 6, 16, 5.5, 8)
    return M


def roundtable():
    M = NM(2)
    cx, cy, r = 15, 1, 11                                 # the round top keeps the 2x1 tiles and hangs over to the back
    M.cyl(cx, cy, 0, 5.5, 1.5, F('wood', 1.6), F('wood', 2.0))
    M.cyl(cx, cy, 1.5, 2.2, 8.5, F('wood', 2.2))

    def top(u, v):
        d = math.hypot(u - r, v - r)
        if d < 1.7:
            return ('red', 2.2 - (0.8 if u > r else 0))
        if d < 3.6:
            return ('white', 2.6 - (0.6 if u + v > 2 * r + 2 else 0))
        return ('plank', 2.2 - (0.6 if int(v) % 5 == 2 else 0) + (0.3 if (int(u) // 6) % 2 else 0))
    M.cyl(cx, cy, 10, r, 2, F('plank', 1.6), top)
    return M


def coffee():
    M = NM(2)
    for x in (2, 25):
        for y in (2, 7):
            M.box(x, y, 0, 3, 3, 5, F('wood', 1.8))

    def top(u, v):
        u, v = int(u), int(v)
        for x0, y0, col in ((15, 4, 'blue'), (19, 3, 'gold'), (23, 4, 'teal')):
            if x0 <= u < x0 + 3 and y0 <= v < y0 + 4:
                return (col, 2.0) if (u == x0 + 1 and v in (y0 + 1, y0 + 2)) else ('white', 2.6 if u < x0 + 2 else 2.0)
        return ('plank', 2.3 - (0.5 if v % 4 == 3 else 0) - (0.5 if u >= 26 else 0))
    M.box(1, 1, 5, 28, 10, 2, tex=F('plank', 2.2), top=top)
    M.box(4, 3, 7, 7, 5, 1.5, tex=F('red', 2.4), top=lambda u, v: ('white', 2.6) if (1 <= u < 6 and 1 <= v < 2) else (('yellow', 2.6) if (2 <= u < 4 and 3 <= v < 4) else ('red', 2.2)))
    return M


def armchair(col):
    M = NM(1)
    for x in (1, 11):
        for y in (1, 9):
            M.box(x, y, 0, 2, 2, 2, F('wood', 1.4))
    M.box(1, 1, 2, 12, 10, 3, F(col, 2.0))

    def seat(u, v):
        return (col, 1.4 if v < 1 else 2.0 - (0.5 if u >= 6 else 0))
    M.box(3, 3, 5, 8, 8, 3, tex=F(col, 2.2), top=seat)

    def arm(u, v):
        return (col, 2.9 if v < 1 else 2.3)
    for x in (0, 11):
        M.box(x, 2, 5, 3, 9, 5, tex=arm, top=F(col, 2.5))

    def bfront(u, v):
        if v < 1:
            return (col, 3.4)
        if 5 <= u < 7 and 3 <= v < 5:
            return (col, 1.0)                               # button
        return (col, 2.7 + (0.4 if u < 2 else 0) - (0.5 if u >= 10 else 0))

    def bback(u, v):
        if u < 2 or u >= 10 or v < 2:
            return (col, 2.9)
        if v >= 12:
            return (col, 1.6)
        if u < 3 or v < 3:
            return (col, 1.2)
        if 5.5 <= u < 6.5:
            return (col, 1.6)
        return (col, 2.2)
    M.box(1, 0, 2, 12, 3, 14, tex=arm, front=bfront, back=bback, top=F(col, 2.6))
    return M


def bench_in():
    M = NM(2)
    for x in (3, 24):
        M.box(x, 3, 0, 3, 6, 5, F('wood', 1.9))
    M.box(6, 5, 2, 18, 2, 1.5, F('wood', 1.6))
    M.box(1, 2, 5, 28, 8, 2, tex=F('plank', 2.2), top=lambda u, v: ('plank', 2.3 - (0.5 if int(v) % 3 == 2 else 0) - (0.5 if u >= 26 else 0)))
    return M


def lowshelf():
    M = NM(2)
    cab(M, A.lowshelf(), 2, 13, 26, 14, lip=1)
    M.cyl(7, 6, 15, 3, 4, F('tile', 2.4), F('dirt', 0.6))
    M.dome(7, 6, 18.5, 4, 4, lambda u, v: ('palm', 2.0 + (1.0 if _h(int(u), int(v)) > 0.6 else 0)))
    for x, col, hh in ((17, 'blue', 4), (19, 'gold', 5), (21, 'red', 3)):
        M.box(x, 4, 15, 2, 5, hh, tex=lambda u, v, col=col: (col, 2.6 if u >= 1 else 3.2), top=F('white', 2.2))
    return M


def globe():
    M = NM(1)
    M.cyl(7, 6, 0, 4.5, 1.5, F('wood', 1.6), F('wood', 2.2))
    M.cyl(7, 6, 1.5, 1.1, 6.5, F('wood', 2.6))

    def earth(u, v):
        s = math.sin(u * 0.55 + 1.0) + math.cos(v * 0.9 + u * 0.25)
        if s > 0.75:
            return ('grass', 2.4)
        return ('sea', 2.2)
    M.cyl(7, 6, 8, 4.8, 2.5, lambda u, v: ('sea', 1.4))
    M.cyl(7, 6, 10.5, 6.6, 1.2, F('gold', 2.4), F('gold', 2.4))
    M.dome(7, 6, 11.7, 6, 6.3, earth)
    M.cyl(7, 6, 17.4, 1.1, 1.8, F('gold', 2.8))
    return M


def vase():
    M = NM(1)
    M.box(2, 1, 0, 10, 10, 6, tex=lambda u, v: ('cobble', 2.5 - (0.8 if v >= 5 else 0)), top=F('cobble', 2.4))
    M.cyl(7, 6, 6, 3.7, 5.5, lambda u, v: ('gold', 2.8) if 2 <= v < 3.2 else ('blue', 2.4), F('blue', 2.0))
    M.dome(7, 6, 11.5, 3.7, 2.4, F('blue', 2.4))
    M.cyl(7, 6, 13, 1.8, 3, F('blue', 2.6), F('dark', 1.0))
    M.dome(7, 6, 15.5, 3.6, 2.6, lambda u, v: ('leaf', 1.8 + (0.8 if _h(int(u), int(v) + 5) > 0.5 else 0)))
    M.dome(3.8, 6.5, 17.5, 2.3, 2.6, F('red', 2.0))
    M.dome(7.5, 5, 19.5, 2.3, 2.6, F('yellow', 2.2))
    M.dome(10.6, 7, 17, 2.1, 2.4, F('pink', 2.0))
    return M


def trophy():
    M = NM(2)

    def pane(u, v):
        if u < 2 or u >= 8 or v < 2 or v >= 27:
            return ('wood', 2.6)
        if int(v) in (12, 23):
            return ('white', 3.2)
        return ('glass', 2.0 + (1.0 if (int(u) + int(v)) % 13 < 3 else 0))
    cab(M, A.trophy(), 2, 6, 26, 29, side=pane)
    return M


# ───────────────────────────── bar / games ─────────────────────────────
def piano():
    M = NM(3)

    def front(u, v):
        u, v = int(u), int(v)
        if 3 <= u < 39 and 1 <= v < 8:
            if v == 1 or u == 3:
                return ('wood', 0.6)
            if v == 7 or u == 38:
                return ('wood', 2.8)
            return ('wood', 1.7)
        if v == 13 and 3 <= u < 39:
            return ('wood', 0.6)
        return ('wood', 1.9 + (0.5 if u < 2 else 0) - (0.5 if u >= 40 else 0) - (0.3 if v >= 12 else 0))

    def back(u, v):
        if u < 2 or u >= 40 or v < 2 or v >= 17:
            return ('wood', 2.4)
        if abs(v - 6) < 1 or abs(v - 12) < 1 or int(u) in (13, 14, 27, 28):
            return ('wood', 2.6)
        if 8 <= v < 10 and (5 <= u < 10 or 32 <= u < 37):
            return ('dark', 1.6)                            # grips for moving it
        return ('plank', 1.2 - (0.5 if int(u) % 4 == 0 else 0))
    M.box(2, 0, 0, 42, 7, 19, tex=panel(7, 19, 'wood', 1.9), front=front, back=back, top=F('wood', 1.7))
    M.box(1, 0, 19, 44, 8, 1, tex=F('wood', 2.0), top=F('wood', 1.8))

    def keys(u, v):
        u, v = int(u), int(v)
        if u < 1 or u >= 41:
            return ('wood', 1.4)
        k = u - 1
        if v < 3:
            kk, r_ = k // 3, k % 3
            if r_ >= 1 and kk % 7 not in (2, 6) and k % 3 in (2,):
                return ('dark', 0.0)
            if r_ == 0 and kk > 0 and (kk - 1) % 7 not in (2, 6):
                return ('dark', 1.6)
        return ('white', 2.4 if (k % 3 < 2 or v < 3) else 0.6)

    def keyfront(u, v):
        if v < 1 and 1 <= u < 41:
            return ('white', 1.6)
        return ('wood', 1.4)
    M.box(2, 7, 8, 42, 5, 3, tex=F('wood', 1.6), top=keys, front=keyfront)
    for x in (2, 41):
        M.box(x, 7, 0, 3, 5, 12, tex=F('wood', 1.8), top=F('wood', 1.6))
    sheet = lambda u, v: ('slate', 1.6) if (int(v) in (2, 4) and 2 <= u < 8 and (int(u) + int(v)) % 3) else ('white', 3.4)
    M.box(18, 7, 11, 10, 1, 6, tex=F('wood', 2.6), front=sheet, top=F('white', 2.0))
    for x in (19, 22, 25):
        M.box(x, 7, 0, 2, 3, 1, F('gold', 2.8))
    return M


def jukebox():
    im = A.jukebox()
    M = NM(1)
    x0, x1, y0, y1, z1, c = 0, 14, 2, 11, 26, 4
    cols = (('yellow', 3.0), ('orange', 3.0), ('pink', 2.2))

    def side(u, v):
        if v < 17:
            return cols[int(v) // 2 % 3]
        if 17 <= v < 18:
            return ('gold', 2.8)
        return ('wood', 2.4 - (0.5 if v >= 24 else 0))

    def cham(u, v):
        return cols[int(v * 0.707) // 2 % 3]

    def back(u, v):
        if u < 2 or u >= 12 or v < 2 or v >= 24:
            return ('wood', 2.6)
        if 5 <= v < 14 and int(v) % 2 == 1 and 3 <= u < 11:
            return ('dark', 1.4)                            # vents
        if 17 <= v < 22 and 4 <= u < 10:
            return ('slate', 1.6 if (u < 5 or v < 18) else 2.4)   # service hatch
        return ('wood', 1.7)
    front = IT(im, 1, 1, ('yellow', 3))
    M.poly([(0, 0, 1, z1, F('pink', 1.6)), (0, 0, -1, 0, None), (0, 1, 0, y1, front), (0, -1, 0, -y0, back), (-1, 0, 0, -x0, side), (1, 0, 0, x1, side),
            (1, 0, 1, x1 + z1 - c, cham), (-1, 0, 1, -x0 + z1 - c, cham)], (x0, y0, 0, x1, y1, z1))
    M.box(0, 1, 0, 14, 11, 1.5, F('wood', 1.4))
    return M


def pooltable():
    M = NM(3, 2)
    for x in (2, 40):
        for y in (2, 22):
            M.box(x, y, 0, 4, 4, 6, tex=lambda u, v: ('wood', 2.0 - (0.6 if v >= 4 else 0)))
    pockets = ((3, 3), (41, 3), (3, 23), (41, 23), (22, 2.5), (22, 23.5))

    def top(u, v):
        for px_, py_ in pockets:
            if abs(u - px_) < 1.5 and abs(v - py_) < 1.5:
                return ('dark', 0.0)
        if u < 3 or u >= 41 or v < 3 or v >= 23:
            if int(u) in (11, 12, 31, 32) and (1 <= v < 2 or 24 <= v < 25):
                return ('gold', 2.4)
            return ('wood', 2.2 - (0.5 if u >= 42 else 0))
        return ('leaf', 1.4 - (0.9 if (v < 4 or u < 4) else 0) + (0.5 if (v >= 22 or u >= 40) else 0))

    def apron(plaque):
        def f(u, v):
            if plaque and 19 <= u < 25 and 2 <= v < 4:
                return ('gold', 2.8)
            if 1 <= v < 2:
                return ('wood', 3.4)
            return ('wood', 2.3 - (0.5 if v >= 4 else 0))
        return f
    M.box(1, 1, 6, 44, 26, 5, tex=apron(False), front=apron(True), top=top)
    balls = ((11, 12, 'white'), (28, 12, 'yellow'), (31, 10, 'red'), (31, 14, 'blue'), (34, 8, 'purple'), (34, 12, 'dark'), (34, 16, 'orange'), (20, 7, 'red'), (25, 17, 'blue'))
    for x, y, col in balls:
        M.box(x, 3 + (y - 4) * 20 / 18.0, 11, 2, 2, 1.5, tex=F(col, 2.0), top=F(col, 2.4))
    M.box(5, 20, 11, 3, 1.4, 1, F('wood', 2.0))
    M.box(8, 20, 11, 11, 1.4, 1, F('cream', 2.6))
    return M


# ───────────────────────────── machines / office / kitchen / bath ─────────────────────────────
def vending():
    im = A.vending()
    M = NM(1)
    M.box(1, 2, 0, 12, 8, 2, F('slate', 1.4))

    def side(u, v):
        if 4 <= v < 7:
            return ('white', 3.2) if int(u) % 4 else ('red', 3.4)
        if v >= 24:
            return ('red', 1.8)
        return ('red', 2.6)

    def back(u, v):
        if u < 2 or u >= 12 or v < 2 or v >= 25:
            return ('red', 2.4)
        if 4 <= v < 15 and int(v) % 3 == 1 and 3 <= u < 11:
            return ('dark', 1.4)                            # vent slots
        if 17 <= v < 23 and 3 <= u < 11:
            if 9 <= u < 11 and 18 <= v < 20:
                return ('yellow', 3.0)
            return ('slate', 1.4)                           # compressor hatch
        return ('slate', 2.6)
    M.box(0, 1, 2, 14, 10, 27, tex=side, front=IT(im, 1, 4, ('red', 2)), back=back, top=F('red', 2.4))
    M.box(2, 3, 29, 10, 6, 1, F('slate', 2.2))
    return M


def cooler():
    im = A.cooler()
    M = NM(1)
    M.box(3, 2, 0, 8, 8, 1, F('slate', 1.2))

    def back(u, v):
        if 3 <= v < 9 and int(v) % 2 == 1 and 2 <= u < 6:
            return ('slate', 1.6)
        if v >= 11 and 3 <= u < 5:
            return ('dark', 2.0)                            # cable
        return ('white', 2.6)
    side = lambda u, v: ('white', 1.4) if 8 <= v < 9 else ('white', 2.9)
    M.box(3, 2, 1, 8, 8, 13, tex=side, front=IT(im, 2, 12, ('white', 2.4)), back=back, top=F('white', 2.4))
    M.cyl(7, 6, 14, 2, 1, F('glass', 1.8))

    def bottle(u, v):
        if v < 2:
            return ('glass', 3.4)
        if 12 <= u < 13.2 and v < 5:
            return ('foam', 2.4)
        return ('glass', 2.6)
    M.cyl(7, 6, 15, 3.2, 5.5, bottle, F('glass', 2.4))
    M.dome(7, 6, 20.5, 3.2, 2, F('glass', 2.6))
    return M


def filing():
    im = A.filing()
    M = NM(1)
    side = lambda u, v: ('cobble', 1.4) if int(v) % 7 == 0 and v >= 1 else ('cobble', 2.8)

    def back(u, v):
        if u < 1 or u >= 11 or v < 1 or v >= 21:
            return ('cobble', 3.0)
        if 5.5 <= u < 6.5:
            return ('cobble', 1.4)
        return ('cobble', 2.2)
    M.box(1, 1, 0, 12, 10, 22, tex=side, front=IT(im, 1, 5, ('cobble', 2.3)), back=back, top=F('cobble', 2.4))
    M.box(3, 3, 22, 8, 6, 1.5, tex=F('slate', 2.2), top=lambda u, v: ('white', 2.6) if (1 <= u < 7 and 1 <= v < 5) else ('slate', 2.0))
    return M


def fridge():
    im = A.fridge()
    M = NM(1)
    M.box(1, 2, 0, 12, 8, 1, F('slate', 1.2))

    def side(u, v):                                       # u runs to the front: door gap near the front edge
        if 8 <= u < 9:
            return ('white', 1.2)
        if u >= 9 and 9 <= v < 10:
            return ('white', 0.8)
        return ('white', 2.9 - (0.6 if v >= 25 else 0))
    sl, sr = lr(side, 10)

    def back(u, v):
        if u < 1 or u >= 13 or v < 1 or v >= 26:
            return ('white', 2.6)
        if v >= 20:
            return ('dark', 2.2) if (3 <= u < 11 and v < 25) else ('slate', 2.0)   # compressor bay
        if 3 <= v < 18 and int(v) % 2 == 1 and 2 <= u < 12:
            return ('dark', 1.6)                            # condenser coil
        if int(u) in (2, 11) and 3 <= v < 18:
            return ('dark', 1.6)
        return ('slate', 2.8)
    M.box(0, 1, 1, 14, 10, 27, left=sl, right=sr, front=IT(im, 1, 4, ('white', 2.5)), back=back, top=F('white', 2.4))
    return M


def sink():
    M = NM(1)

    def front(u, v):
        u, v = int(u), int(v)
        if v == 1 or v == 11:
            return ('white', 0.6)
        if u == 7 and 2 <= v < 11:
            return ('white', 0.6)
        if u in (5, 9) and v in (4, 5):
            return ('slate', 1.8)
        return ('white', 2.7 + (0.5 if u < 2 else 0) - (0.9 if u >= 12 else 0) - (0.6 if v > 11 else 0))

    def back(u, v):
        if 6 <= u < 8 and v >= 2:
            return ('slate', 2.6)                           # waste pipe
        if u < 1 or u >= 13 or v < 1:
            return ('white', 2.9)
        return ('white', 2.0)

    def top(u, v):
        if 2 <= u < 12 and 4 <= v < 10:
            if u < 3 or u >= 11 or v < 5 or v >= 9:
                return ('slate', 2.0)
            if (int(u), int(v)) in ((8, 7), (9, 6)):
                return ('foam', 1.4)
            return ('sea', 0.6 if (v < 6 or u < 4) else 1.8)
        return ('white', 2.4 - (0.5 if u >= 12 else 0))
    M.box(0, 0, 0, 14, 12, 13, tex=F('white', 2.8), front=front, back=back, top=top)
    M.box(6, 1, 13, 2, 2, 6, F('slate', 3.2))
    M.box(6, 3, 17, 2, 3, 2, F('slate', 3.0))
    M.box(3, 1, 13, 2, 2, 1.5, F('red', 2.4))
    M.box(9, 1, 13, 2, 2, 1.5, F('blue', 2.4))
    return M


def tub():
    M = NM(2)
    for x in (3, 24):
        for y in (2, 8):
            M.box(x, y, 0, 3, 2, 2, F('gold', 2.6))
    M.box(3, 2, 1, 24, 8, 2, F('white', 1.6))
    bub = ((19, 5, 2.6), (23, 4, 1.9), (16, 6.5, 1.6))

    def top(u, v):
        if u < 2 or u >= 26 or v < 2 or v >= 8:
            return ('white', 2.4 - (0.5 if u >= 27 else 0))
        for bx, by, br in bub:
            if math.hypot(u - bx, v - by) < br:
                return ('foam', 1.0 + (0.6 if u < bx else 0))
        return ('sea', 1.6 + (0.9 if _h(int(u) // 2, int(v)) > 0.7 else 0) - (1.0 if (v < 3 or u < 3) else 0))

    def side(u, v):
        return ('white', 2.7 - (0.7 if v < 1 else 0) - (0.6 if v >= 5 else 0))
    M.box(1, 1, 3, 28, 10, 7, tex=side, top=top)
    M.box(2, 5, 10, 2, 2, 5, F('slate', 3.2))
    M.box(4, 5, 13, 3, 2, 1.5, F('slate', 3.0))
    M.box(2, 2.5, 10, 2, 2, 1.2, F('red', 2.4))
    M.box(2, 7.5, 10, 2, 2, 1.2, F('blue', 2.4))
    return M


def towelrack():
    M = NM(1)
    for x in (1, 11):
        M.box(x, 1, 0, 2, 10, 1.5, F('wood', 2.0))
        M.box(x, 5, 1.5, 2, 2, 19, F('wood', 2.7))
    for z in (18, 9):
        M.box(3, 5, z, 8, 2, 1.5, F('wood', 2.9))

    def towel(col, st, hh, w):
        def f(u, v):
            if hh - 3 <= v < hh - 2:
                return (st, 3.4 if st == 'white' else 2.6)
            return (col, 2.7 + (0.8 if (u < 1 or v < 1) else 0) - (0.8 if v >= hh - 1 else 0))
        return f
    for x, z, w, hh, col, st in ((3, 12, 4, 8, 'teal', 'white'), (7, 14, 4, 6, 'white', 'blue'), (3, 3, 8, 8, 'pink', 'white')):
        M.box(x, 4, z, w, 4, hh, tex=towel(col, st, hh, w), top=F(col, 2.4))
    return M


def keg():
    M = NM(1)
    for y in (2, 8):
        M.box(2, y, 0, 10, 2, 4, F('wood', 2.0))
    M.box(6, 4, 1, 2, 4, 1.5, F('wood', 1.6))
    cx, zc, r, y0, y1 = 7.0, 9.0, 6.5, 1, 11

    def stave(u, v):                                      # u along the barrel, v around it
        if u < 1.5 or u >= 8.5 or 4.2 <= u < 5.8:
            return ('slate', 2.8)
        return ('plank', 2.5 - (0.7 if int(v) % 3 == 0 else 0))

    def end(tap):
        def f(u, v):
            d = math.hypot(u - 6.5, v - 6.5)
            if d > 5.0:
                return ('slate', 3.4 if u + v < 11 else (2.8 if u + v < 17 else 2.0))
            if tap and 5.5 <= u < 7.5 and 5 <= v < 6:
                return ('red', 3.2)
            if not tap and d < 1.3:
                return ('wood', 1.2)                        # bung
            return ('plank', 2.8 - (0.9 if int(u) % 4 == 2 else 0) - (0.5 if u + v > 16 else 0) + (0.5 if u + v < 9 else 0))
        return f
    P = [(0, 1, 0, y1, end(True)), (0, -1, 0, -y0, end(False))]
    for a in range(8):
        ca, sa = math.cos(a * math.pi / 4), math.sin(a * math.pi / 4)
        if abs(ca) < 1e-6:
            ca = 0.0
        P.append((ca, 0, sa, ca * cx + sa * zc + r, (lambda u, v: stave(v, u)) if ca == 0.0 else stave))
    M.poly(P, (cx - r, y0, zc - r, cx + r, y1, zc + r))
    M.box(6, 11, 5, 2, 1, 3, tex=F('gold', 3.0), top=F('red', 2.4))
    return M


def shelf_pots():
    M = NM(2)
    cab(M, A.shelf_pots(), 2, 6, 26, 29)
    return M


def tv():
    im = A.tv()
    M = NM(2)
    for x in (2, 25):
        for y in (1, 8):
            M.box(x, y, 0, 3, 3, 2, F('wood', 1.2))

    def front(u, v):
        u, v = int(u), int(v)
        if u in (9, 18) and v >= 1:
            return ('wood', 0.6)
        if v in (2, 3) and u in (4, 5, 13, 14, 22, 23):
            return ('gold', 3.6 if u % 9 == 4 else 2.8)
        return ('wood', 2.3 + (0.5 if u < 2 else 0) - (0.6 if u >= 26 else 0) - (0.5 if v < 1 else 0))
    M.box(1, 0, 2, 28, 12, 7, tex=panel(12, 7), front=front, back=backboard(28, 7), top=F('wood', 2.3))
    M.box(11, 4, 9, 8, 4, 1, F('slate', 1.8))

    def back(u, v):
        if u < 2 or u >= 24 or v < 2 or v >= 12:
            return ('slate', 2.8)
        return ('slate', 2.0)

    def bulge(u, v):
        if 2 <= u < 12 and 2 <= v < 7 and int(v) % 2 == 0:
            return ('dark', 1.6)
        if 10 <= u < 12 and 7 <= v < 9:
            return ('white', 2.6)
        return ('slate', 1.8)
    M.box(2, 5, 10, 26, 3, 14, tex=F('slate', 2.0), front=IT(im, 2, 1, ('slate', 1.4)), back=back, top=F('slate', 1.8))
    M.box(8, 3, 12, 14, 2, 9, tex=F('slate', 1.7), back=bulge, top=F('slate', 1.6))
    return M


def bunk():
    M = NM(1, 2)
    for x in (0, 12):
        for y in (0, 24):
            M.box(x, y, 0, 2, 2, 27, tex=F('wood', 2.6), top=F('wood', 2.4))

    def blanket(col, dark=0.0):
        def f(u, v):
            if v < 5:
                d = ((u - 5) / 4.0) ** 2 + ((v - 2.3) / 2.0) ** 2
                return ('white', (2.4 if d < 1 else 1.6) - (0.6 if u >= 8 else 0) - dark)
            if v < 6:
                return ('white', 2.4 - dark)
            return (col, 2.0 - (0.6 if u >= 8 else 0) - (0.4 if int(v) % 6 == 5 else 0) - dark)
        return f

    def mside(col):
        return lambda u, v: ('white', 2.2) if v < 1 else (col, 2.2)
    for z, col, dk in ((4, 'red', 0.8), (16, 'blue', 0.0)):
        M.box(1, 1, z, 12, 24, 2, tex=lambda u, v: ('wood', 2.6 if v < 1 else 2.0))
        M.box(2, 2, z + 2, 10, 22, 2, tex=mside(col), top=blanket(col, dk))
        M.box(2, 0, z + 2, 10, 2, 6, tex=panel(10, 6, 'wood', 2.4, 1), top=F('wood', 2.4))        # head board
        M.box(2, 24, z + 2, 10, 2, 3, tex=F('wood', 2.6), top=F('wood', 2.4))                    # foot board
    for x in (0, 12):
        M.box(x + 0.25, 2, 21, 1.5, 22, 2, tex=F('wood', 2.8), top=F('wood', 2.4))                # guard rails
    for x in (7, 10.5):
        M.box(x, 26, 0, 1.5, 2, 22, tex=F('plank', 3.2), top=F('plank', 2.4))
    for z in (3, 7, 11, 15, 19):
        M.box(8.5, 26.4, z, 2, 1.2, 1.4, tex=F('plank', 2.6), top=F('plank', 2.4))
    return M


def drawers():
    im = A.drawers()
    M = NM(1)
    side = lambda u, v: ('wood', 0.9) if int(v) in (4, 8) else ('wood', 2.3)
    M.box(0, 1, 0, 14, 10, 13, tex=side, front=IT(im, 1, 11, ('wood', 1.7)), back=backboard(14, 13), top=F('wood', 2.3))

    def pback(u, v):
        if u < 1 or u >= 6 or v < 1:
            return ('gold', 2.4)
        if 3 <= u < 4 and v >= 3:
            return ('wood', 2.6)                            # stand
        return ('plank', 1.6)
    M.box(4, 3, 13, 7, 2, 8, tex=F('gold', 2.6), front=IT(im, 5, 1, ('gold', 2)), back=pback, top=F('gold', 2.4))
    return M


def shoes():
    im = A.shoes()
    M = NM(1)
    M.box(1, 2, 0, 12, 8, 8, tex=panel(8, 8, 'wood', 2.2, 1), front=IT(im, 1, 5, ('wood', 1.6)), back=backboard(12, 8), top=F('wood', 2.2))
    M.box(0, 1, 8, 14, 10, 1.5, tex=F('plank', 2.3), top=lambda u, v: ('plank', 2.3 - (0.5 if int(v) % 4 == 3 else 0)))
    for x in (3, 7):
        M.box(x, 4, 9.5, 2, 4, 1.5, tex=F('blue', 2.4), top=lambda u, v: ('dark', 1.0) if v < 2 else ('white', 2.4))
    return M


# ───────────────────────────── registry ─────────────────────────────
EIGHT = [
    ('i_cardrack', cardrack), ('i_boosters', boosters), ('i_cardcase', cardcase), ('i_mannequin', mannequin),
    ('i_clothrack', clothrack), ('i_mirror', mirror), ('i_fishice', fishice), ('i_curio', curio), ('i_chest', chest),
    ('i_wardrobe', wardrobe), ('i_nightstand', nightstand), ('i_coffee', coffee),
    ('i_armchair_red', lambda: armchair('red')), ('i_armchair_blue', lambda: armchair('blue')), ('i_bench_in', bench_in),
    ('i_lowshelf', lowshelf), ('i_trophy', trophy), ('i_piano', piano), ('i_jukebox', jukebox), ('i_pooltable', pooltable),
    ('i_vending', vending), ('i_cooler', cooler), ('i_filing', filing), ('i_fridge', fridge), ('i_sink', sink), ('i_tub', tub),
    ('i_towelrack', towelrack), ('i_keg', keg), ('i_shelf_pots', shelf_pots), ('i_tv', tv), ('i_bunk', bunk),
    ('i_drawers', drawers), ('i_shoes', shoes),
]
ONCE = [('i_floorlamp', floorlamp), ('i_roundtable', roundtable), ('i_globe', globe), ('i_vase', vase)]


def register(reg):
    for name, f in EIGHT:
        m3.register8(reg, name, f())
    for name, f in ONCE:
        im, foot = f().render(0)
        reg(name, im, foot)


def sheets(per_page=5, scale=3, only=None):
    from PIL import Image, ImageDraw
    here = os.path.dirname(os.path.abspath(__file__))
    os.makedirs(os.path.join(here, 'out'), exist_ok=True)
    old = {n: (im, foot) for n, im, foot, flat in A.all_sprites() if not flat}
    todo = [(n, f, 8) for n, f in EIGHT] + [(n, f, 1) for n, f in ONCE]
    if only:
        todo = [t for t in todo if t[0] in only]
    missing = set(old) - set(n for n, f in EIGHT + ONCE)
    if missing:
        print('MISSING', sorted(missing))
    pal = set(c for r in RAMP.values() for c in r) | {tuple(OUTLINE)}
    d = A.dummy()
    bg = RAMP['dirt'][2]
    rows = []
    for name, f, n in todo:
        M = f()
        R = [M.render(k) for k in range(n)]
        if R[0][1] != tuple(old[name][1]):
            print('FOOT', name, R[0][1], 'should be', old[name][1])
        bad = set()
        for im, _ in R:
            for y in range(im.h):
                for x in range(im.w):
                    p = im.px[x, y]
                    if p[3] not in (0, 255) or (p[3] == 255 and p[:3] not in pal):
                        bad.add(p)
        print(name, R[0][0].w, R[0][0].h, 'old', old[name][0].w, old[name][0].h, ('BADCOL %s' % bad) if bad else '')
        rows.append((name, [old[name][0]] + [r[0] for r in R]))
    for pg in range(0, len(rows), per_page):
        part = rows[pg:pg + per_page]
        W = max(d.w + 8 + sum(im.w + 6 for im in ims) for _, ims in part) + 4
        hs = [max(max(im.h for im in ims), 22) + 14 for _, ims in part]
        S = Image.new('RGBA', (W, sum(hs)), (bg[0], bg[1], bg[2], 255))
        y = 0
        for (name, ims), hh in zip(part, hs):
            base = y + hh - 3
            S.alpha_composite(d.im, (3, base - d.h))
            x = d.w + 8
            for im in ims:
                S.alpha_composite(im.im, (x, base - im.h))
                x += im.w + 6
            y += hh
        S = S.resize((S.width * scale, S.height * scale), Image.NEAREST)
        dr = ImageDraw.Draw(S)
        y = 0
        for (name, ims), hh in zip(part, hs):
            dr.text((6, y * scale + 4), name, fill=(20, 16, 32, 255))
            y += hh
        S.save(os.path.join(here, 'out', 'f3_b_%d.png' % (pg // per_page)))


if __name__ == '__main__':
    import sys
    sheets(only=set(sys.argv[1:]) or None)
