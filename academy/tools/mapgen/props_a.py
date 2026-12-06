# -*- coding: utf-8 -*-
"""Furniture set A: shop fittings, living-room, bath, kitchen and wall items for the interiors.

Same rules as interior.py: shared ramps, light from the top left, 2x2 dither via tone(), 1px outline.
Every piece shows its top surface and its front face. register(reg) hands all sprites to the caller."""
import math
import os
from pal import RAMP, tone, vnoise, Img
import objects as O
from interior import slab

_h, _s = vnoise(91)
box, blob, line = O.box, O.blob, O.line
WALL_GAP = 8          # transparent rows under a wall item so it hangs at eye height


def C(ramp, i):
    return RAMP[ramp][i]


def fin(im):
    """Guarantee a 1px margin where needed (never crops), then outline."""
    l = t = r = b = 0
    for y in range(im.h):
        if im.px[0, y][3]:
            l = 1
        if im.px[im.w - 1, y][3]:
            r = 1
    for x in range(im.w):
        if im.px[x, 0][3]:
            t = 1
        if im.px[x, im.h - 1][3]:
            b = 1
    if l or t or r or b:
        n = Img(im.w + l + r, im.h + t + b)
        n.paste(im, l, t)
        im = n
    im.outline()
    return im


def wall(im):
    """Outline a wall item and add the transparent rows below it."""
    im = fin(im)
    n = Img(im.w, im.h + WALL_GAP)
    n.paste(im, 0, 0)
    return n


def rrect(im, x0, y0, w, h, ramp, base=2.0, cut=1):
    """Box with clipped corners (rounded look without anti-aliasing)."""
    for y in range(h):
        for x in range(w):
            e = min(x, w - 1 - x) + min(y, h - 1 - y)
            if e < cut:
                continue
            t = base + (0.6 if x < 2 else 0) - (0.7 if w - 1 - x < 2 else 0)
            im.p(x0 + x, y0 + y, tone(ramp, t, x0 + x, y0 + y))


def shelf(w, h, rows, ramp='wood'):
    """Open shelf unit: top slab, side walls, dark back, a light board under each row."""
    im = Img(w, h)
    box(im, 2, 5, w - 4, h - 6, ramp, 1.5)
    slab(im, 1, 1, w - 2, 4, 1, ramp)
    for y0, hh in rows:
        for y in range(y0, y0 + hh):
            for x in range(4, w - 4):
                im.p(x, y, C(ramp, 0) if y > y0 else C('dark', 2))
        for x in range(3, w - 3):
            im.p(x, y0 + hh, C(ramp, 3))
    return im


def item(im, x, y, w, h, ramp, cap=None):
    """Small boxed good: light left column, dark right column, optional cap colour on the top row."""
    for yy in range(h):
        for xx in range(w):
            i = 3 if xx == 0 and w > 2 else (1 if xx == w - 1 else 2)
            im.p(x + xx, y + yy, C(ramp, i))
    if cap:
        for xx in range(w):
            im.p(x + xx, y, cap)


# ───────────────────────────── card shop ─────────────────────────────
def cardrack():
    im = Img(14, 31)
    blob(im, 6.5, 28.5, 4.5, 1.5, 'slate', 0.6, 2.6)
    box(im, 6, 22, 2, 6, 'slate', 2.2)
    box(im, 1, 3, 12, 21, 'slate', 1.4)
    box(im, 5, 1, 4, 2, 'gold', 2.4)
    cols = ('red', 'blue', 'teal', 'gold', 'purple', 'orange', 'leaf', 'pink')
    for r in range(4):
        y0 = 4 + r * 5
        for k in range(3):
            x0 = 1 + k * 4
            for yy in range(4):
                for xx in range(3):
                    im.p(x0 + xx, y0 + yy, C('white', 3 if xx < 2 else 2))
            col = cols[(k * 3 + r * 5) % 8]
            im.p(x0 + 1, y0 + 1, C(col, 2))
            im.p(x0 + 1, y0 + 2, C(col, 1))
            im.p(x0, y0 + 3, C('white', 1))
        for x in range(1, 13):
            im.p(x, y0 + 4, C('slate', 3 if x < 10 else 2))
    return fin(im)


def boosters():
    im = shelf(30, 36, ((7, 8), (17, 8), (27, 7)))
    cols = ('red', 'blue', 'gold', 'teal', 'purple', 'orange', 'leaf', 'pink')
    for r in range(2):
        y0 = 8 + r * 10
        for k in range(5):
            col = cols[(k * 3 + r * 2) % 8]
            x0 = 5 + k * 4 + (1 if k > 2 else 0)
            item(im, x0, y0, 3, 7, col, cap=C(col, 3))
            im.p(x0 + 1, y0 + 6, C(col, 0))
            im.p(x0 + 1, y0 + 3, C('white', 3) if (k + r) % 2 else C('yellow', 3))
            im.p(x0 + 1, y0 + 2, C(col, 3))
    for k in range(4):                                   # deck boxes on the bottom board
        col = ('blue', 'red', 'dark', 'teal')[k]
        x0 = 5 + k * 5
        item(im, x0, 29, 4, 5, col)
        for xx in range(4):
            im.p(x0 + xx, 30, C(col, 0 if col != 'dark' else 3))
        im.p(x0 + 1, 32, C('gold', 3))
    return fin(im)


def cardcase():
    im = Img(30, 22)
    slab(im, 1, 1, 28, 11, 8, 'wood')
    for y in range(2, 11):
        for x in range(3, 27):
            edge = x in (3, 26) or y in (2, 10)
            if edge:
                c = C('white', 3 if (x == 3 or y == 2) else 1)
            else:
                c = C('teal', 1 if (x + y) % 11 > 2 else 2)
            im.p(x, y, c)
    for k in range(5):
        x0 = 5 + k * 4 + (1 if k > 1 else 0) + (1 if k > 3 else 0)
        y0 = 4 + (k % 2)
        for yy in range(5):
            for xx in range(3):
                im.p(x0 + xx, y0 + yy, C('white', 3 if xx < 2 else 2))
        col = ('gold', 'red', 'blue', 'purple', 'orange')[k]
        im.p(x0 + 1, y0 + 1, C(col, 3))
        im.p(x0 + 1, y0 + 2, C(col, 2))
        im.p(x0, y0 + 4, C(col, 2))
        im.p(x0 + 1, y0 + 4, C(col, 2))
    im.p(5, 3, C('foam', 2))
    im.p(24, 9, C('glass', 3))
    for x in range(4, 26):                               # trim line and lock on the front face
        im.p(x, 15, C('wood', 3))
    im.p(14, 17, C('gold', 3))
    im.p(15, 17, C('gold', 2))
    return fin(im)


def poster(k):
    im = Img(14, 20)
    X0, Y0, W, H = 1, 1, 12, 18
    if k == 0:                                           # card back
        for y in range(H):
            for x in range(W):
                e = min(x, y, W - 1 - x, H - 1 - y)
                c = C('white', 3) if e == 0 else (C('gold', 2) if e == 1 else tone('purple', 1.5 if (x + y) % 4 else 2.5, x, y))
                im.p(X0 + x, Y0 + y, c)
        blob(im, 6.5, 9.5, 3.2, 4.4, 'blue', 0.8, 3.0)
        blob(im, 6.5, 9.5, 1.2, 2.2, 'gold', 1.6, 3.0)
        for x, y in ((3, 3), (10, 3), (3, 16), (10, 16)):
            im.p(x, y, C('gold', 3))
    elif k == 1:                                         # duel monster silhouette
        for y in range(H):
            for x in range(W):
                e = min(x, y, W - 1 - x, H - 1 - y)
                d = math.hypot(x - 5.5, y - 7)
                c = C('dark', 1) if e == 0 else tone('lava', 3.0 if d < 3.5 else (2.0 if d < 6 else 1.0), x, y)
                im.p(X0 + x, Y0 + y, c)
        D = C('dark', 1)
        blob(im, 6.5, 12, 2.6, 4.2, 'dark', 1.0, 1.0)
        blob(im, 6.5, 6.5, 2.2, 1.8, 'dark', 1.0, 1.0)
        for x, y in ((4, 3), (4, 4), (9, 3), (9, 4), (5, 4), (8, 4)):          # horns
            im.p(x, y, D)
        for i in range(4):                               # wings
            for j in range(i + 1):
                im.p(3 - i + 1, 8 + i - j + 2, D) if 3 - i + 1 >= 2 else None
                im.p(10 + i - 1, 8 + i - j + 2, D) if 10 + i - 1 <= 11 else None
        for x in range(2, 12):
            im.p(x, 16, D)
            im.p(x, 17, C('yellow', 3) if x % 2 else D)
        im.p(5, 6, C('yellow', 3))
        im.p(8, 6, C('yellow', 3))
    elif k == 2:                                         # tournament bill
        for y in range(H):
            for x in range(W):
                im.p(X0 + x, Y0 + y, tone('cream', 3.0 - (0.8 if x > W - 3 else 0), x, y))
        box(im, 2, 2, 10, 4, 'red', 2.2)
        for x in (3, 5, 6, 8, 10):
            im.p(x, 3, C('white', 3))
        for x in (3, 4, 6, 8, 9, 10):
            im.p(x, 4, C('white', 3))
        for y, x0, x1 in ((7, 4, 9), (8, 4, 9), (9, 5, 8), (10, 6, 7), (11, 6, 7), (12, 5, 8)):   # cup
            for x in range(x0, x1 + 1):
                im.p(x, y, C('gold', 3 if x < 6 else (2 if x < 9 else 1)))
        im.p(3, 8, C('gold', 2))
        im.p(10, 8, C('gold', 1))
        for y, x1 in ((14, 11), (16, 9), (17, 10)):
            for x in range(3, x1):
                im.p(x, y, C('slate', 1) if y == 14 else C('cream', 0))
    else:                                                # island map
        for y in range(H):
            for x in range(W):
                e = min(x, y, W - 1 - x, H - 1 - y)
                im.p(X0 + x, Y0 + y, C('cream', 2 if (x + y) % 5 else 1) if e == 0 else tone('sea', 1.4 + (0.9 if _h(x, y) > 0.7 else 0), x, y))
        blob(im, 6.2, 9, 3.9, 5.6, 'sand', 2.0, 3.0)
        blob(im, 6.0, 8.6, 2.7, 4.2, 'grass', 1.0, 3.0)
        im.p(6, 7, C('rock', 2))
        im.p(7, 7, C('rock', 1))
        im.p(6, 6, C('lava', 2))
        for x, y in ((9, 16), (10, 15), (11, 13)):
            im.p(x, y, C('white', 3))
        im.p(10, 4, C('red', 2))
        im.p(11, 3, C('red', 2))
        im.p(11, 5, C('red', 2))
        im.p(9, 3, C('red', 2))
        im.p(9, 5, C('red', 2))
    return wall(im)


# ───────────────────────────── clothes shop ─────────────────────────────
def mannequin():
    im = Img(14, 31)
    blob(im, 6.5, 28.5, 4.5, 1.5, 'wood', 0.8, 2.8)
    box(im, 6, 19, 2, 9, 'wood', 2.2)
    box(im, 5, 1, 4, 4, 'cream', 2.6)
    im.p(6, 0, C('wood', 2))
    im.p(7, 0, C('wood', 1))
    rows = {4: (3, 10), 5: (2, 11), 12: (3, 10), 13: (3, 10), 14: (3, 10)}
    for y in range(4, 20):
        x0, x1 = rows.get(y, (2, 11))
        for x in range(x0, x1 + 1):
            t = 2.5 + (0.6 if x < 4 else 0) - (0.9 if x > 9 else 0) - (0.5 if y > 17 else 0)
            im.p(x, y, tone('blue', t, x, y))
    for y in range(6, 15):                               # sleeves
        im.p(1, y, C('blue', 2))
        im.p(12, y, C('blue', 0))
        im.p(2, y, C('blue', 3))
        im.p(11, y, C('blue', 1))
    for y, x0, x1 in ((4, 5, 8), (5, 5, 8), (6, 6, 7), (7, 6, 7)):               # shirt in the V
        for x in range(x0, x1 + 1):
            im.p(x, y, C('white', 3))
    for x, y in ((4, 4), (4, 5), (5, 6), (5, 7), (6, 8), (9, 4), (9, 5), (8, 6), (8, 7), (7, 8)):   # lapels
        im.p(x, y, C('blue', 0))
    for y in range(9, 20):
        im.p(7, y, C('blue', 0))
    for y in (10, 13, 16):
        im.p(6, y, C('gold', 3))
    im.p(3, 15, C('blue', 0))
    im.p(4, 15, C('blue', 0))
    im.p(9, 15, C('blue', 0))
    im.p(10, 15, C('blue', 0))
    return fin(im)


def clothrack():
    im = Img(30, 30)
    for x in (2, 26):
        box(im, x, 2, 2, 25, 'slate', 2.4)
        box(im, x - 1, 27, 4, 2, 'slate', 1.6)
    for x in range(2, 28):
        im.p(x, 1, C('slate', 3))
        im.p(x, 2, C('slate', 2))
    spec = (('red', 15), ('yellow', 10), ('teal', 17), ('purple', 12), ('white', 14), ('orange', 9))
    for i, (col, ln) in enumerate(spec):
        x0 = 5 + i * 3 + (i // 2)
        w = 4 if i % 2 == 0 else 3
        im.p(x0 + 1, 3, C('slate', 3))
        for yy in range(ln):
            for xx in range(w):
                if yy == 0 and xx in (0, w - 1):
                    continue
                idx = 3 if xx == 0 else (1 if xx == w - 1 else 2)
                if yy == ln - 1:
                    idx = max(0, idx - 1)
                im.p(x0 + xx, 4 + yy, C(col, idx))
        if i % 3 == 0:
            for xx in range(w):
                im.p(x0 + xx, 4 + ln - 4, C('white', 3))
    return fin(im)


def mirror():
    im = Img(14, 30)
    for x in (2, 10):
        box(im, x, 24, 2, 5, 'wood', 1.4)
    box(im, 1, 28, 4, 1, 'wood', 1.2)
    box(im, 9, 28, 4, 1, 'wood', 1.2)
    rrect(im, 1, 1, 12, 25, 'wood', 2.2, cut=2)
    for y in range(3, 24):
        for x in range(3, 11):
            if min(x - 3, 10 - x) + min(y - 3, 23 - y) < 1:
                continue
            d = (x - 3) + (y - 3)
            t = 2.2 + (0.9 if d % 9 in (4, 5) else 0) - (0.9 if y > 20 or x > 9 else 0)
            im.p(x, y, tone('glass', t, x, y))
    for i in range(5):
        im.p(4 + i, 9 - i, C('foam', 2))
        im.p(4 + i, 10 - i, C('foam', 2))
    im.p(8, 19, C('foam', 2))
    im.p(9, 18, C('foam', 2))
    return fin(im)


# ───────────────────────────── fish shop / pawn shop ─────────────────────────────
def fishice():
    im = Img(46, 24)
    slab(im, 1, 4, 44, 10, 9, 'cobble', tt=2.8, ft=1.7)
    for y in range(3, 13):
        for x in range(3, 43):
            n = _h(x, y)
            if y == 3 and n < 0.55:
                continue
            c = C('foam', 2) if n > 0.62 else (C('foam', 1) if n > 0.25 else C('foam', 0))
            if y == 12:
                c = C('foam', 0) if n > 0.4 else C('glass', 2)
            im.p(x, y, c)
    fish = (('blue', 10, 6, 1), ('red', 21, 9, -1), ('slate', 32, 6, 1), ('orange', 36, 10, -1), ('teal', 9, 10, 1))
    for col, cx, cy, d in fish:
        for yy, x0, x1, i in ((-1, -2, 3, 1), (0, -4, 4, 2), (1, -2, 3, None)):
            for xx in range(x0, x1 + 1):
                im.p(cx + xx * d, cy + yy, C(col, i) if i is not None else C('white', 3))
        im.p(cx - d * 5, cy - 1, C(col, 1))
        im.p(cx - d * 5, cy + 1, C(col, 1))
        im.p(cx - d * 6, cy - 1, C(col, 2))
        im.p(cx - d * 6, cy + 1, C(col, 2))
        im.p(cx - d * 6, cy - 2, C(col, 2))
        im.p(cx - d * 6, cy + 2, C(col, 2))
        im.p(cx + d * 3, cy, C('dark', 0))
        im.p(cx - d * 1, cy, C(col, 3))
        im.p(cx, cy, C(col, 3))
    im.p(27, 11, C('yellow', 2))
    im.p(28, 11, C('yellow', 3))
    im.p(16, 5, C('leaf', 2))
    for x in range(3, 43):
        im.p(x, 16, C('cobble', 3) if x % 2 else C('cobble', 2))
    box(im, 19, 17, 8, 4, 'white', 2.8)
    for x in (21, 22, 24):
        im.p(x, 19, C('blue', 1))
    return fin(im)


def curio():
    im = shelf(30, 36, ((7, 8), (17, 8), (27, 7)))
    # row 1: vase, clock, lamp, cup
    blob(im, 7, 12, 2.4, 2.8, 'blue', 0.8, 3.0)
    im.p(6, 8, C('blue', 3)); im.p(7, 8, C('blue', 2)); im.p(8, 8, C('blue', 1))
    im.p(7, 9, C('blue', 2))
    item(im, 12, 9, 5, 6, 'gold')
    for x, y in ((13, 10), (14, 10), (15, 10), (13, 11), (15, 11), (13, 12), (14, 12), (15, 12)):
        im.p(x, y, C('white', 3))
    im.p(14, 11, C('dark', 0))
    im.p(14, 8, C('gold', 3))
    for y, x0, x1 in ((8, 21, 22), (9, 20, 23), (10, 19, 24), (11, 19, 24)):     # lamp shade
        for x in range(x0, x1 + 1):
            im.p(x, y, C('yellow', 3 if x < 22 else 2))
    im.p(21, 12, C('slate', 3)); im.p(22, 12, C('slate', 2))
    im.p(21, 13, C('slate', 3)); im.p(22, 13, C('slate', 2))
    for x in range(20, 24):
        im.p(x, 14, C('slate', 2))
    # row 2: small guitar, books, radio
    blob(im, 7, 22, 2.4, 2.4, 'orange', 1.0, 3.0)
    im.p(7, 22, C('dark', 0))
    for i in range(5):
        im.p(8 + (i + 1) // 2, 20 - i, C('wood', 3))
    im.p(11, 17, C('white', 3))
    for i, col in enumerate(('red', 'teal', 'cream')):
        item(im, 13 + i * 2, 19 + i % 2, 2, 6 - i % 2, col)
    item(im, 20, 20, 6, 5, 'slate')
    im.p(21, 21, C('dark', 0)); im.p(22, 22, C('dark', 0)); im.p(21, 23, C('dark', 0)); im.p(22, 21, C('dark', 0))
    im.p(21, 22, C('dark', 0)); im.p(22, 23, C('dark', 0))
    im.p(24, 21, C('red', 3))
    im.p(24, 23, C('yellow', 3))
    line(im, 25, 19, 25, 18, C('slate', 3))
    # row 3: crate, orb, jewel box
    item(im, 5, 29, 6, 5, 'plank')
    for x in range(5, 11):
        im.p(x, 31, C('wood', 1))
    blob(im, 15, 31, 2.4, 2.4, 'purple', 1.0, 3.0)
    im.p(14, 30, C('foam', 2))
    for x in range(13, 18):
        im.p(x, 33, C('gold', 2))
    item(im, 20, 30, 6, 4, 'red')
    for x in range(20, 26):
        im.p(x, 31, C('gold', 3))
    im.p(22, 32, C('gold', 3))
    return fin(im)


# ───────────────────────────── home ─────────────────────────────
def chest():
    im = Img(16, 16)
    slab(im, 1, 1, 14, 5, 3, 'plank', tt=2.9, ft=2.1)
    box(im, 1, 9, 14, 6, 'plank', 1.7)
    for x in range(1, 15):
        im.p(x, 9, C('wood', 0))
    for x in (3, 11):
        for y in range(1, 15):
            if y == 9:
                continue
            im.p(x, y, C('slate', 3 if y < 6 else 2))
            im.p(x + 1, y, C('slate', 2 if y < 6 else 1))
    for x, y, i in ((7, 8, 3), (8, 8, 2), (7, 9, 3), (8, 9, 2), (7, 10, 2), (8, 10, 1)):
        im.p(x, y, C('gold', i))
    im.p(7, 10, C('dark', 0))
    return fin(im)


def wardrobe():
    im = Img(16, 36)
    box(im, 2, 32, 3, 3, 'wood', 1.0)
    box(im, 11, 32, 3, 3, 'wood', 1.0)
    box(im, 2, 6, 12, 27, 'wood', 2.0)
    slab(im, 1, 1, 14, 3, 2, 'wood', tt=3.0, ft=2.5)
    for x0 in (3, 9):
        for y0, hh in ((8, 11), (22, 9)):
            for yy in range(hh):
                for xx in range(4):
                    c = C('wood', 0) if (yy == 0 or xx == 0) else (C('wood', 3) if (yy == hh - 1 or xx == 3) else C('wood', 1))
                    im.p(x0 + xx, y0 + yy, c)
    for y in range(6, 33):
        im.p(7, y, C('wood', 0))
        im.p(8, y, C('wood', 3) if y < 31 else C('wood', 1))
    for y in (20, 21):
        im.p(6, y, C('gold', 3))
        im.p(9, y, C('gold', 2))
    for x in range(2, 14):
        im.p(x, 32, C('wood', 0))
    return fin(im)


def lampshade(im, cx, y0, rows, lit=True):
    """Trapezoid shade, warm and lit from inside: bright bottom rim, orange towards the top right."""
    n = len(rows)
    for i, hw in enumerate(rows):
        for x in range(cx - hw + 1, cx + hw + 1):
            u = (x - (cx - hw + 1)) / max(1, 2 * hw - 1)
            t = 2.6 - u * 1.3 + (0.6 if i >= n - 2 else 0)
            im.p(x, y0 + i, tone('yellow', t, x, y0 + i) if (i > 0 or not lit) else C('orange', 2))
        if i == n - 1 and lit:
            for x in range(cx - hw + 2, cx + hw):
                im.p(x, y0 + i, C('foam', 2) if abs(x - cx) < hw - 2 else C('yellow', 3))


def nightstand():
    im = Img(14, 24)
    slab(im, 1, 10, 12, 4, 9, 'wood')
    box(im, 6, 7, 2, 4, 'gold', 2.2)
    im.p(5, 11, C('gold', 1)); im.p(8, 11, C('gold', 1))
    lampshade(im, 6, 1, (2, 3, 3, 4, 4, 5))
    for yy in range(4):
        for xx in range(8):
            c = C('wood', 0) if (yy == 0 or xx == 0) else (C('wood', 3) if (yy == 3 or xx == 7) else C('wood', 2))
            im.p(3 + xx, 15 + yy, c)
    im.p(6, 17, C('gold', 3)); im.p(7, 17, C('gold', 2))
    for x in range(3, 11):
        im.p(x, 21, C('wood', 0))
    return fin(im)


def floorlamp():
    im = Img(12, 31)
    blob(im, 5.5, 28.5, 3.6, 1.5, 'slate', 0.6, 2.8)
    box(im, 5, 9, 2, 19, 'slate', 2.2)
    lampshade(im, 5, 1, (2, 2, 3, 3, 4, 4, 5, 5))
    im.p(5, 9, C('yellow', 3)); im.p(6, 9, C('yellow', 2))
    im.p(5, 0, C('gold', 2)); im.p(6, 0, C('gold', 1))
    return fin(im)


def roundtable():
    im = Img(28, 22)
    blob(im, 13.5, 19.5, 6.5, 1.6, 'wood', 0.6, 2.2)
    box(im, 12, 12, 4, 7, 'wood', 1.5)
    blob(im, 13.5, 9.5, 13, 6.2, 'plank', 0.4, 1.4)
    blob(im, 13.5, 7.5, 13, 6.2, 'plank', 2.0, 3.0)
    for x in range(4, 24):                               # plank seams on the top
        for y in (5, 9):
            if im.get(x, y)[3]:
                im.p(x, y, C('plank', 2) if (x // 6) % 2 else C('plank', 3))
    blob(im, 13.5, 7, 3.4, 2.2, 'white', 2.0, 3.0)
    blob(im, 13.5, 6.4, 1.5, 1.2, 'red', 1.4, 3.0)
    im.p(13, 5, C('leaf', 3))
    return fin(im)


def coffee():
    im = Img(28, 16)
    for x in (2, 23):
        box(im, x, 11, 3, 4, 'wood', 1.4)
    slab(im, 1, 2, 26, 7, 3, 'plank', tex=lambda x, y: -0.5 if y == 3 else 0)
    item(im, 4, 3, 7, 5, 'red')
    for x in range(5, 10):
        im.p(x, 4, C('white', 3))
    im.p(6, 6, C('yellow', 3)); im.p(7, 6, C('yellow', 3))
    for k, (x0, y0, col) in enumerate(((14, 4, 'blue'), (18, 3, 'gold'), (22, 4, 'teal'))):
        for yy in range(4):
            for xx in range(3):
                im.p(x0 + xx, y0 + yy, C('white', 3 if xx < 2 else 2))
        im.p(x0 + 1, y0 + 1, C(col, 2))
    return fin(im)


def armchair(col):
    im = Img(16, 20)
    box(im, 2, 17, 2, 2, 'wood', 1.2)
    box(im, 12, 17, 2, 2, 'wood', 1.2)
    slab(im, 2, 1, 12, 4, 6, col, tt=2.9, ft=2.1)
    slab(im, 3, 10, 10, 5, 3, col, tt=2.5, ft=1.2)
    for x in (1, 12):
        slab(im, x, 7, 3, 4, 7, col, tt=3.0, ft=1.7)
    for x in range(4, 12):
        im.p(x, 5, C(col, 3))
    im.p(7, 8, C(col, 0)); im.p(8, 8, C(col, 0))
    return fin(im)


def bench_in():
    im = Img(30, 14)
    for x in (3, 24):
        box(im, x, 9, 3, 4, 'wood', 1.4)
    box(im, 6, 10, 18, 1, 'wood', 1.0)
    slab(im, 1, 1, 28, 6, 2, 'plank', tex=lambda x, y: -0.5 if y % 3 == 2 else 0)
    return fin(im)


def lowshelf():
    im = Img(30, 27)
    box(im, 2, 12, 26, 14, 'wood', 1.5)
    slab(im, 1, 7, 28, 4, 1, 'wood')
    cols = ('red', 'blue', 'teal', 'gold', 'purple', 'cream', 'orange', 'leaf')
    for r, (y0, hh) in enumerate(((13, 6), (20, 5))):
        for y in range(y0, y0 + hh):
            for x in range(4, 26):
                im.p(x, y, C('wood', 0))
        for x in range(4, 26):
            k = (x - 4) // 2
            if r == 1 and 10 <= x < 15:
                continue
            col = cols[int(_h(k + 3, r + 7) * 8)]
            hgt = hh - 1 - int(_h(k, r + 2) * 2)
            for yy in range(hh - hgt, hh):
                im.p(x, y0 + yy, C(col, 2 if (x - 4) % 2 == 0 else 1))
        for x in range(3, 27):
            im.p(x, y0 + hh, C('wood', 3))
    item(im, 10, 23, 5, 2, 'cream')                      # lying books in the gap
    item(im, 10, 21, 4, 2, 'red')
    # plant pot on top
    box(im, 4, 5, 6, 4, 'tile', 2.2)
    for x in range(3, 11):
        im.p(x, 4, C('tile', 3 if x < 8 else 2))
    blob(im, 6.5, 2, 3.6, 2.4, 'palm', 0.8, 3.0)
    im.p(3, 0, C('palm', 3)); im.p(9, 0, C('palm', 2)); im.p(6, 0, C('palm', 3))
    # two books and a small frame on the right of the top
    item(im, 17, 5, 2, 4, 'blue')
    item(im, 19, 4, 2, 5, 'gold')
    item(im, 21, 6, 2, 3, 'red')
    return fin(im)


def globe():
    im = Img(16, 25)
    blob(im, 7.5, 22.5, 4.5, 1.5, 'wood', 0.8, 2.8)
    box(im, 7, 16, 2, 6, 'wood', 2.2)
    cx, cy = 7.5, 8.5
    for y in range(0, 18):
        for x in range(0, 16):
            d = math.hypot(x - cx, y - cy)
            if 6.3 <= d < 7.4 and (x > cx + 1 or y > cy + 4) and y > 2:
                im.p(x, y, C('gold', 3 if y < cy else 2))
    blob(im, cx, cy, 5.6, 5.6, 'sea', 0.4, 3.2)
    land = ((5, 5), (6, 5), (5, 6), (6, 6), (7, 6), (4, 7), (5, 7), (6, 7), (5, 8), (6, 9), (6, 10), (5, 9),
            (9, 8), (10, 8), (9, 9), (10, 9), (11, 9), (10, 10), (9, 11), (10, 11), (8, 4), (9, 4), (10, 12))
    for x, y in land:
        im.p(x, y, C('grass', 3 if x + y < 14 else (2 if x + y < 19 else 1)))
    im.p(4, 5, C('foam', 2))
    im.p(7, 2, C('gold', 3)); im.p(8, 2, C('gold', 2))
    im.p(7, 1, C('gold', 3))
    return fin(im)


def vase():
    im = Img(14, 31)
    slab(im, 2, 22, 10, 3, 5, 'cobble', tt=3.0, ft=1.9)
    for x in range(3, 11):
        im.p(x, 29, C('cobble', 1))
    for x, y in ((6, 9), (6, 8), (5, 7), (5, 6), (4, 5), (7, 9), (7, 8), (7, 7), (7, 6), (7, 5), (8, 9), (8, 8), (9, 7), (9, 6), (10, 6)):
        im.p(x, y, C('leaf', 2 if x < 8 else 1))
    im.p(4, 8, C('leaf', 3)); im.p(3, 8, C('leaf', 2)); im.p(10, 9, C('leaf', 2)); im.p(9, 9, C('leaf', 3))
    blob(im, 3.5, 4, 2.2, 2.2, 'red', 1.2, 3.0)
    blob(im, 7.5, 2.5, 2.2, 2.2, 'yellow', 1.2, 3.0)
    blob(im, 10.5, 5, 2.0, 2.0, 'pink', 1.2, 3.0)
    im.p(3, 4, C('yellow', 3)); im.p(7, 2, C('orange', 2)); im.p(10, 5, C('white', 3))
    blob(im, 6.5, 16.5, 3.8, 5.2, 'blue', 0.6, 3.2)
    box(im, 5, 10, 4, 3, 'blue', 2.2)
    for x in range(4, 10):
        im.p(x, 10, C('blue', 3 if x < 8 else 2))
    for x in range(3, 11):
        if im.get(x, 16)[3]:
            im.p(x, 16, C('gold', 3 if x < 7 else 2))
    im.p(5, 14, C('foam', 2)); im.p(4, 15, C('foam', 2))
    return fin(im)


def cup(im, x, y, big=False, ramp='gold'):
    """Trophy cup, 5 (7) wide; (x, y) is the top left of the bowl."""
    w = 7 if big else 5
    hb = 4 if big else 3
    for yy in range(hb):
        ins = 1 if yy == hb - 1 else 0
        for xx in range(ins, w - ins):
            im.p(x + xx, y + yy, C(ramp, 3 if xx < w // 2 else (2 if xx < w - 1 else 1)))
    im.p(x - 1, y + 1, C(ramp, 2)); im.p(x + w, y + 1, C(ramp, 1))
    m = x + w // 2
    for yy in range(hb, hb + 2):
        im.p(m, y + yy, C(ramp, 2))
    for xx in range(-1 - (1 if big else 0), 2 + (1 if big else 0)):
        im.p(m + xx, y + hb + 2, C(ramp, 2 if xx < 1 else 1))
    im.p(x + 1, y, C('foam', 2))


def trophy():
    im = Img(30, 36)
    box(im, 2, 5, 26, 30, 'wood', 1.6)
    slab(im, 1, 1, 28, 4, 1, 'wood')
    for y in range(7, 30):
        for x in range(4, 26):
            d = (x + y) % 13
            im.p(x, y, tone('glass', 1.0 + (1.0 if d < 3 else 0) - (0.6 if y in (7, 19) else 0), x, y))
    for x in range(4, 26):
        im.p(x, 18, C('white', 3)); im.p(x, 29, C('white', 3))
        im.p(x, 30, C('wood', 3))
    for y in range(7, 30):
        im.p(14, y, C('wood', 1)); im.p(15, y, C('wood', 3))
    cup(im, 6, 11)
    cup(im, 18, 9, big=True)
    cup(im, 6, 22, ramp='white')
    cup(im, 19, 22)
    im.p(11, 28, C('gold', 3)); im.p(12, 28, C('gold', 2))
    im.p(11, 27, C('red', 2)); im.p(12, 26, C('red', 2))
    im.p(13, 32, C('gold', 3)); im.p(16, 32, C('gold', 2))
    return fin(im)


def banner(col):
    im = Img(14, 22)
    for x in range(1, 13):
        im.p(x, 1, C('gold', 3 if x < 9 else 2))
        im.p(x, 2, C('gold', 1)) if x in (1, 12) else None
    for y in range(2, 21):
        k = y - 16
        for x in range(3, 11):
            if k > 0 and abs(x - 6.5) < k * 0.9:
                continue
            t = 2.4 + (0.6 if x < 5 else 0) - (0.9 if x > 8 else 0) - (0.7 if y == 2 else 0)
            c = tone(col, t, x, y)
            if x in (3, 10) and y > 2:
                c = C('gold', 2 if x == 3 else 1)
            im.p(x, y, c)
    for y in range(5, 12):                               # emblem: gold diamond with a bright core
        for x in range(4, 10):
            d = abs(x - 6.5) + abs(y - 8)
            if d <= 3:
                im.p(x, y, C('gold', 3 if d < 1.6 else (2 if x < 7 else 1)))
    im.p(6, 8, C('foam', 2))
    for x in range(4, 10):
        im.p(x, 14, C('gold', 2 if x < 8 else 1))
    return wall(im)


def clock():
    im = Img(12, 12)
    blob(im, 5.5, 5.5, 5.6, 5.6, 'wood', 0.8, 3.0)
    blob(im, 5.5, 5.5, 4.2, 4.2, 'white', 2.2, 3.0)
    for x, y in ((5, 2), (6, 2), (9, 5), (9, 6), (5, 9), (6, 9), (2, 5), (2, 6)):
        im.p(x, y, C('gold', 1))
    for y in (3, 4, 5):
        im.p(5, y, C('dark', 0))
    im.p(6, 6, C('dark', 0)); im.p(7, 6, C('dark', 0)); im.p(5, 6, C('red', 1))
    return _lift(im, 5)                                  # hangs a little higher than the posters


def _lift(im, extra):
    w = wall(im)
    n = Img(w.w, w.h + extra)
    n.paste(w, 0, 0)
    return n


def dart():
    im = Img(12, 12)
    cx = cy = 5.5
    for y in range(12):
        for x in range(12):
            d = math.hypot(x - cx, y - cy)
            if d > 5.8:
                continue
            sec = int((math.atan2(y - cy, x - cx) + math.pi + 0.39) / (math.pi / 4)) % 2
            if d > 4.9:
                c = C('dark', 2 if x + y < 11 else 1)
            elif d > 3.8:
                c = C('red', 2) if sec else C('leaf', 2)
            elif d > 1.6:
                c = C('cream', 3) if sec else C('dark', 1)
            elif d > 0.8:
                c = C('leaf', 2)
            else:
                c = C('red', 3)
            im.p(x, y, c)
    im.p(8, 3, C('yellow', 3)); im.p(9, 2, C('yellow', 2)); im.p(10, 1, C('white', 3))
    return _lift(im, 5)


def window_curtain():
    im = Img(16, 22)
    box(im, 1, 2, 14, 18, 'wood', 2.2)
    for y in range(4, 18):
        for x in range(3, 13):
            t = 2.4 + (0.8 if (x + y) % 8 < 2 else 0) - (0.8 if y < 5 else 0)
            im.p(x, y, tone('glass', t, x, y))
    for y in range(4, 18):
        im.p(7, y, C('wood', 3)); im.p(8, y, C('wood', 1))
    for x in range(3, 13):
        im.p(x, 11, C('wood', 2))
    for y in range(3, 19):                               # curtains: closed at the rod, tied back below
        hw = 5 if y < 7 else (4 if y < 10 else (3 if y < 13 else 2))
        if y >= 16:
            hw = 3
        for k in range(hw):
            for x, lit in ((2 + k, True), (13 - k, False)):
                t = 2.0 + (0.9 if k % 2 == 0 else -0.5) - (0 if lit else 0.5) - (0.8 if y == 3 else 0)
                im.p(x, y, tone('red', t, x, y))
    for x in (2, 3, 12, 13):
        im.p(x, 14, C('gold', 3 if x < 8 else 2))
        im.p(x, 15, C('gold', 2 if x < 8 else 1))
    for x in range(1, 15):
        im.p(x, 1, C('gold', 3 if x < 11 else 2))
        im.p(x, 19, C('plank', 3 if x < 12 else 2))
        im.p(x, 20, C('plank', 1))
    return wall(im)


# ───────────────────────────── lounge / games ─────────────────────────────
def piano():
    im = Img(44, 30)
    box(im, 1, 26, 4, 3, 'wood', 0.6)
    box(im, 39, 26, 4, 3, 'wood', 0.6)
    box(im, 2, 5, 40, 11, 'wood', 1.3)
    slab(im, 1, 1, 42, 4, 1, 'wood', tt=2.4, ft=1.4)
    for yy in range(7):                                  # inset panel
        for xx in range(34):
            c = C('wood', 0) if (yy == 0 or xx == 0) else (C('wood', 2) if (yy == 6 or xx == 33) else C('wood', 1))
            im.p(5 + xx, 7 + yy, c)
    box(im, 17, 7, 10, 7, 'white', 2.8)                  # sheet music
    for y in (9, 11):
        for x in range(19, 25):
            im.p(x, y, C('slate', 1) if (x + y) % 3 else C('white', 1))
    for x in range(16, 28):
        im.p(x, 14, C('wood', 3))
    slab(im, 1, 15, 42, 5, 2, 'wood', tt=2.0, ft=0.8)    # key shelf
    for y in range(16, 20):
        for x in range(3, 41):
            k = (x - 3) % 3
            im.p(x, y, C('white', 3) if (k < 2 or y < 18) else C('white', 1))
        im.p(40, y, C('white', 2))
    for k in range(12):
        if k % 7 in (2, 6):
            continue
        x = 3 + k * 3 + 2
        for y in (16, 17):
            im.p(x, y, C('dark', 0)); im.p(x + 1, y, C('dark', 2))
    for x in range(3, 41):
        im.p(x, 20, C('white', 0))
    box(im, 2, 22, 40, 6, 'wood', 1.1)
    for x in range(5, 39):
        im.p(x, 23, C('wood', 0))
    for x in (19, 22, 25):
        im.p(x, 27, C('gold', 3)); im.p(x, 28, C('gold', 1))
    im.p(8, 3, C('gold', 3)); im.p(9, 3, C('gold', 2))
    return fin(im)


def jukebox():
    im = Img(16, 28)
    def span(y, ins=0):
        a = {1: 5, 2: 3, 3: 2}.get(y, 1)
        if ins:
            a = {3: 5, 4: 4}.get(y, 3)
        return a, 15 - a
    for y in range(1, 27):
        a, b = span(y)
        for x in range(a, b + 1):
            if y < 18:
                seg = (y + (0 if x < 8 else 1)) // 2 % 3
                c = (C('yellow', 3), C('orange', 3), C('pink', 2))[seg]
                if y == 1:
                    c = C('yellow', 3)
            else:
                c = tone('wood', 2.2 + (0.6 if x < 3 else 0) - (0.8 if x > 12 else 0), x, y)
            im.p(x, y, c)
    for y in range(3, 18):
        a, b = span(y, 1)
        for x in range(a, b + 1):
            im.p(x, y, tone('wood', 1.6 - (0.6 if x > 10 else 0), x, y))
    for y in range(5, 11):                               # record window
        for x in range(4, 12):
            im.p(x, y, tone('glass', 2.0 + (1.0 if (x + y) % 7 < 2 else 0), x, y))
    blob(im, 7.5, 8, 2.6, 1.8, 'dark', 0.6, 2.4)
    im.p(7, 8, C('red', 3)); im.p(8, 8, C('red', 2))
    for x in range(4, 12):
        im.p(x, 12, C('white', 3 if x < 10 else 2)); im.p(x, 13, C('white', 2 if x < 10 else 1))
    for x, col in ((5, 'red'), (7, 'blue'), (9, 'leaf')):
        im.p(x, 13, C(col, 2))
    for x in range(4, 12):
        im.p(x, 15, C('gold', 3) if x % 2 else C('gold', 1))
    for y in range(19, 25):                              # speaker grille
        for x in range(3, 13):
            im.p(x, y, C('gold', 2) if (x + y) % 2 == 0 else C('dark', 1))
    for x in range(3, 13):
        im.p(x, 18, C('gold', 3)); im.p(x, 25, C('gold', 1))
    for x in range(1, 15):
        im.p(x, 26, C('wood', 0))
    return fin(im)


def pooltable():
    im = Img(46, 36)
    for x in (2, 40):
        box(im, x, 30, 4, 5, 'wood', 1.2)
    slab(im, 1, 1, 44, 24, 6, 'wood', tt=2.7, ft=1.7)
    for y in range(4, 22):
        for x in range(4, 42):
            t = 2.0 - (0.9 if (y == 4 or x == 4) else 0) + (0.5 if (y == 21 or x == 41) else 0)
            im.p(x, y, tone('leaf', t, x, y))
    for px_, py_ in ((3, 3), (41, 3), (3, 21), (41, 21), (22, 3), (22, 21)):
        for dx in (0, 1):
            for dy in (0, 1):
                im.p(px_ + dx, py_ + dy, C('dark', 0))
    for x in (12, 32):
        for y in (2, 23):
            im.p(x, y, C('gold', 3))
    def ball(x, y, col):
        im.p(x, y, C(col, 3)); im.p(x + 1, y, C(col, 2)); im.p(x, y + 1, C(col, 2)); im.p(x + 1, y + 1, C(col, 1))
        im.p(x + 2, y + 1, C('leaf', 0)); im.p(x + 1, y + 2, C('leaf', 0)); im.p(x + 2, y + 2, C('leaf', 0))
    ball(11, 12, 'white')
    for x, y, col in ((28, 12, 'yellow'), (31, 10, 'red'), (31, 14, 'blue'), (34, 8, 'purple'), (34, 12, 'dark'), (34, 16, 'orange'), (20, 7, 'red'), (25, 17, 'blue')):
        ball(x, y, col)
    line(im, 6, 18, 19, 15, C('cream', 3))
    line(im, 6, 19, 9, 18, C('wood', 1))
    im.p(19, 15, C('blue', 3))
    for x in range(3, 43):
        im.p(x, 27, C('wood', 3) if x < 38 else C('wood', 2))
    box(im, 20, 28, 6, 2, 'gold', 2.2)
    return fin(im)


# ───────────────────────────── machines / office / kitchen / bath ─────────────────────────────
def vending():
    im = Img(16, 33)
    box(im, 2, 31, 12, 1, 'slate', 0.6)
    slab(im, 1, 1, 14, 3, 27, 'red', tt=3.0, ft=2.1)
    for x in range(3, 11):
        im.p(x, 5, C('white', 3))
    for y in range(7, 21):
        for x in range(3, 11):
            im.p(x, y, C('dark', 1) if y > 7 else C('dark', 0))
    cans = (('blue', 'yellow', 'teal'), ('orange', 'white', 'purple'), ('leaf', 'red', 'blue'))
    for r in range(3):
        for k in range(3):
            col = cans[r][k]
            x0, y0 = 3 + k * 3, 8 + r * 4
            im.p(x0, y0, C(col, 3)); im.p(x0 + 1, y0, C(col, 2))
            im.p(x0, y0 + 1, C(col, 2)); im.p(x0 + 1, y0 + 1, C(col, 1))
            im.p(x0, y0 + 2, C(col, 2)); im.p(x0 + 1, y0 + 2, C(col, 1))
        for x in range(3, 11):
            im.p(x, 11 + r * 4, C('slate', 3))
    im.p(4, 8, C('foam', 2)); im.p(5, 9, C('foam', 2))
    for y in range(7, 21):
        im.p(12, y, C('slate', 2)); im.p(13, y, C('slate', 1))
    im.p(12, 9, C('dark', 0)); im.p(12, 12, C('yellow', 3)); im.p(12, 14, C('leaf', 3)); im.p(12, 16, C('white', 3))
    for y in range(24, 28):
        for x in range(3, 11):
            im.p(x, y, C('dark', 0) if y > 24 else C('slate', 3))
    for x in range(4, 10):
        im.p(x, 26, C('slate', 1))
    for x in range(3, 13):
        im.p(x, 22, C('white', 3) if x % 3 else C('red', 3))
    return fin(im)


def cooler():
    im = Img(12, 27)
    rrect(im, 3, 1, 6, 8, 'glass', 2.2)
    im.p(4, 3, C('foam', 2)); im.p(4, 4, C('foam', 2)); im.p(4, 5, C('glass', 3))
    for x in range(3, 9):
        im.p(x, 6, C('glass', 1) if x > 5 else C('glass', 2))
    box(im, 4, 9, 4, 1, 'glass', 1.2)
    slab(im, 2, 10, 8, 2, 13, 'white', tt=3.0, ft=2.4)
    for x in range(3, 9):
        im.p(x, 13, C('slate', 1) if x > 3 else C('slate', 0))
        im.p(x, 14, C('slate', 2))
    im.p(4, 14, C('red', 2)); im.p(7, 14, C('blue', 2))
    im.p(4, 15, C('red', 3)); im.p(7, 15, C('blue', 3))
    box(im, 3, 17, 6, 2, 'slate', 1.8)
    for x in range(3, 9):
        im.p(x, 21, C('white', 0))
    box(im, 2, 25, 8, 1, 'slate', 0.8)
    return fin(im)


def filing():
    im = Img(14, 28)
    slab(im, 1, 1, 12, 4, 22, 'cobble', tt=3.0, ft=2.3)
    for k in range(3):
        y0 = 6 + k * 7
        for yy in range(6):
            for xx in range(10):
                c = None
                if yy == 0 or xx == 0:
                    c = C('cobble', 3)
                elif yy == 5 or xx == 9:
                    c = C('cobble', 0)
                if c:
                    im.p(2 + xx, y0 + yy, c)
        for x in range(5, 9):
            im.p(x, y0 + 1, C('white', 3))
            im.p(x, y0 + 3, C('slate', 0))
        im.p(5, y0 + 4, C('slate', 0)); im.p(8, y0 + 4, C('slate', 0))
    return fin(im)


def fridge():
    im = Img(16, 33)
    box(im, 2, 31, 12, 1, 'slate', 0.6)
    slab(im, 1, 1, 14, 3, 27, 'white', tt=3.0, ft=2.5)
    for x in range(1, 15):
        im.p(x, 13, C('white', 0)); im.p(x, 14, C('white', 3) if x < 12 else C('white', 2))
    for y in range(7, 12):
        im.p(11, y, C('slate', 3)); im.p(12, y, C('slate', 1))
    for y in range(16, 24):
        im.p(11, y, C('slate', 3)); im.p(12, y, C('slate', 1))
    im.p(4, 7, C('red', 2)); im.p(5, 7, C('red', 3))
    box(im, 4, 17, 3, 3, 'cream', 3.0)
    im.p(5, 16, C('blue', 2))
    im.p(7, 9, C('yellow', 2))
    for x in range(3, 13):
        im.p(x, 29, C('white', 0))
    return fin(im)


def sink():
    im = Img(16, 24)
    slab(im, 1, 6, 14, 8, 9, 'white', tt=3.0, ft=2.1)
    box(im, 3, 7, 10, 6, 'slate', 2.6)
    for y in range(8, 12):
        for x in range(4, 12):
            im.p(x, y, tone('sea', 1.2 if y == 8 or x == 4 else 2.4, x, y))
    im.p(9, 10, C('foam', 2)); im.p(10, 9, C('foam', 2))
    box(im, 7, 1, 2, 6, 'slate', 3.0)
    for x in range(6, 10):
        im.p(x, 1, C('slate', 3))
    im.p(7, 4, C('white', 3))
    im.p(5, 6, C('red', 2)); im.p(10, 6, C('blue', 2))
    for y in range(16, 22):
        im.p(8, y, C('white', 0))
    for x in range(2, 14):
        im.p(x, 15, C('white', 0)); im.p(x, 22, C('white', 0))
    im.p(6, 18, C('slate', 1)); im.p(10, 18, C('slate', 1))
    return fin(im)


def tub():
    im = Img(30, 21)
    for x in (3, 24):
        box(im, x, 17, 3, 3, 'gold', 2.0)
    rrect(im, 1, 3, 28, 12, 'white', 3.0, cut=2)
    for y in range(12, 19):                              # front face, drawn in below the rim
        ins = 0 if y < 16 else (1 if y < 18 else 3)
        for x in range(1 + ins, 29 - ins):
            t = 2.0 + (0.6 if x < 4 else 0) - (0.9 if x > 24 else 0) - (0.6 if y > 16 else 0) - (0.7 if y == 12 else 0)
            im.p(x, y, tone('white', t, x, y))
    for x in range(2, 28):
        im.p(x, 11, C('white', 3))
    for y in range(5, 10):
        for x in range(3, 27):
            if min(x - 3, 26 - x) + min(y - 5, 9 - y) < 1:
                continue
            t = 2.2 + (0.9 if _h(x // 2, y) > 0.7 else 0) - (1.0 if y == 5 or x == 3 else 0)
            im.p(x, y, tone('sea', t, x, y))
    for cx_, cy_, r in ((20, 7, 2.2), (23.5, 6.5, 1.6), (17, 8, 1.4)):          # foam bubbles
        blob(im, cx_, cy_, r, r * 0.8, 'foam', 1.0, 2.0)
    box(im, 5, 0, 2, 5, 'slate', 3.0)                    # tap
    im.p(7, 1, C('slate', 3)); im.p(8, 1, C('slate', 2)); im.p(8, 2, C('slate', 2))
    im.p(4, 3, C('red', 2)); im.p(7, 3, C('blue', 2))
    return fin(im)


def towelrack():
    im = Img(14, 25)
    for x in (1, 11):
        box(im, x, 1, 2, 22, 'wood', 2.2)
        box(im, x - 1 if x == 1 else x, 23, 3, 1, 'wood', 1.2)
    for y in (2, 12):
        for x in range(1, 13):
            im.p(x, y, C('wood', 3)); im.p(x, y + 1, C('wood', 1))
    for x0, y0, w, h, col, st in ((3, 2, 4, 8, 'teal', 'white'), (7, 2, 4, 6, 'white', 'blue'), (3, 12, 8, 8, 'pink', 'white')):
        for yy in range(h):
            for xx in range(w):
                i = 3 if (xx == 0 or yy == 0) else (1 if xx == w - 1 else 2)
                if yy == h - 1:
                    i = max(0, i - 1)
                im.p(x0 + xx, y0 + yy, C(col, i))
        for xx in range(w):
            im.p(x0 + xx, y0 + h - 3, C(st, 2 if st != 'white' else 3))
    for y in range(13, 19):
        im.p(7, y, C('pink', 1))
    return fin(im)


def keg():
    im = Img(16, 21)
    for x in (2, 11):
        box(im, x, 14, 3, 6, 'wood', 1.4)
    box(im, 2, 16, 12, 2, 'wood', 1.9)
    blob(im, 7.5, 6.5, 6.6, 6.0, 'plank', 2.4, 3.0)      # barrel body going back
    cx, cy = 7.5, 8.5
    for y in range(2, 16):
        for x in range(1, 15):
            dx, dy = (x - cx) / 6.6, (y - cy) / 6.0
            d = dx * dx + dy * dy
            if d > 1.0:
                continue
            if d > 0.70:
                c = C('slate', 3 if x + y < 14 else (2 if x + y < 20 else 1))
            else:
                t = 2.2 - (0.9 if (x - 3) % 4 == 3 else 0) - (0.5 if x + y > 18 else 0) + (0.5 if x + y < 12 else 0)
                c = tone('plank', t, x, y)
            im.p(x, y, c)
    for x, y, i in ((7, 10, 3), (8, 10, 2), (7, 11, 2), (8, 11, 1), (7, 12, 2), (8, 12, 1), (6, 12, 2), (9, 12, 1)):
        im.p(x, y, C('gold', i))
    im.p(7, 9, C('red', 3)); im.p(8, 9, C('red', 2))
    im.p(7, 13, C('gold', 1))
    return fin(im)


def shelf_pots():
    im = shelf(30, 36, ((7, 8), (17, 8), (27, 7)))
    def pot(x, y, w, h, ramp):
        item(im, x, y, w, h, ramp)
        for xx in range(-1, w + 1):
            im.p(x + xx, y, C(ramp, 3 if xx < w - 2 else 2))
        im.p(x + w // 2, y - 1, C('dark', 1))
        im.p(x - 1, y + 2, C(ramp, 1)); im.p(x + w, y + 2, C(ramp, 0))
    pot(6, 10, 6, 5, 'slate')
    pot(15, 11, 4, 4, 'orange')
    pot(21, 9, 4, 6, 'red')
    im.p(25, 11, C('red', 1)); im.p(26, 10, C('red', 1))        # kettle spout
    # row 2: pans hanging from a rail
    for x in range(4, 26):
        im.p(x, 18, C('slate', 3))
    for cx_, r, ramp in ((7, 2.6, 'dark'), (14, 2.2, 'orange'), (20.5, 2.6, 'slate')):
        im.p(int(cx_), 19, C('slate', 2)); im.p(int(cx_), 20, C('wood', 3))
        blob(im, cx_, 22.4, r, r - 0.4, ramp, 1.0, 3.0)
        blob(im, cx_, 22.4, r - 1.2, r - 1.4, ramp, 0.6, 1.4)
    im.p(24, 19, C('slate', 3)); im.p(24, 20, C('slate', 3)); im.p(24, 21, C('slate', 2)); im.p(24, 22, C('slate', 2))
    im.p(23, 23, C('slate', 3)); im.p(24, 23, C('slate', 2)); im.p(25, 23, C('slate', 1)); im.p(24, 24, C('slate', 1))
    # row 3: jars
    for k, (lid, fill) in enumerate((('red', 'cream'), ('gold', 'orange'), ('teal', 'leaf'), ('red', 'pink'), ('gold', 'sand'))):
        x0 = 5 + k * 4 + (1 if k > 2 else 0)
        for yy in range(5):
            for xx in range(3):
                c = C('glass', 3 if xx == 0 else 2) if yy < 2 else C(fill, 3 if xx == 0 else (2 if xx == 1 else 1))
                im.p(x0 + xx, 29 + yy, c)
        for xx in range(3):
            im.p(x0 + xx, 28, C(lid, 2 if xx < 2 else 1))
    return fin(im)


def tv():
    im = Img(30, 28)
    for x in (2, 25):
        box(im, x, 25, 3, 2, 'wood', 1.0)
    slab(im, 1, 15, 28, 5, 6, 'wood')
    box(im, 11, 14, 8, 2, 'slate', 1.4)
    rrect(im, 2, 1, 26, 14, 'slate', 1.4, cut=1)
    for y in range(3, 13):
        for x in range(4, 26):
            im.p(x, y, tone('blue', 1.4 + (0.6 if 6 <= x <= 23 and y not in (3, 12) else 0), x, y))
    for x in range(6, 24):
        im.p(x, 7, C('blue', 3)) if x % 2 == 0 else None
        im.p(x, 8, C('blue', 3)) if x % 2 == 1 else None
    for r, y0 in enumerate((4, 9)):                      # card zones, some occupied
        for k in range(5):
            x0 = 6 + k * 4 - (0 if k < 3 else 0)
            for yy in range(3):
                for xx in range(3):
                    im.p(x0 + xx, y0 + yy, C('blue', 3) if (xx != 1 or yy != 1) else C('blue', 1))
            occ = ((1, 'red'), (3, 'gold')) if r == 0 else ((0, 'white'), (2, 'teal'), (3, 'white'))
            for kk, col in occ:
                if kk == k:
                    for yy in range(3):
                        for xx in range(3):
                            im.p(x0 + xx, y0 + yy, C(col, 3 if xx < 2 else 2))
                    im.p(x0 + 1, y0 + 1, C('orange' if col == 'white' else col, 1))
    im.p(5, 4, C('foam', 2)); im.p(6, 3, C('foam', 2)); im.p(5, 3, C('foam', 2))
    im.p(25, 14, C('red', 3))
    for x in (10, 19):
        for y in range(21, 26):
            im.p(x, y, C('wood', 0))
    im.p(6, 23, C('gold', 3)); im.p(14, 23, C('gold', 3)); im.p(15, 23, C('gold', 2)); im.p(23, 23, C('gold', 3))
    return fin(im)


def bunk():
    im = Img(16, 45)

    def bedtop(y0, n, col, pillow=True, shade=0):
        for y in range(y0, y0 + n):
            for x in range(3, 13):
                t = 2.6 - (0.6 if x > 10 else 0) - (0.4 if (y - y0) % 6 == 5 else 0) - (shade if y < y0 + 2 else 0)
                im.p(x, y, tone(col, t, x, y))
        if pillow:
            for y in range(y0, y0 + 4):
                for x in range(3, 13):
                    im.p(x, y, tone('white', 2.2 if (y == y0 + 3 or x > 10) else 3.0, x, y))
            blob(im, 7.5, y0 + 1.5, 3.4, 1.4, 'white', 2.2, 3.0)
            for x in range(3, 13):
                im.p(x, y0 + 4, C('white', 3))

    for y in range(22, 27):                              # dark space under the upper bunk
        for x in range(3, 13):
            im.p(x, y, C('dark', 1) if y < 24 else C('wood', 0))
    bedtop(4, 14, 'blue')
    bedtop(25, 11, 'red', pillow=False, shade=1.2)
    for y in range(25, 27):
        for x in range(3, 13):
            im.p(x, y, tone('white', 1.0, x, y))
    for x in (1, 13):
        box(im, x, 1, 2, 43, 'wood', 2.2 if x == 1 else 1.6)
    slab(im, 1, 1, 14, 2, 2, 'wood', tt=3.0, ft=2.2)     # head board
    slab(im, 1, 18, 14, 1, 4, 'wood', tt=3.0, ft=2.0)    # upper front rail
    slab(im, 1, 36, 14, 1, 4, 'wood', tt=3.0, ft=1.8)    # lower front rail
    for y in range(18, 43):                              # ladder
        im.p(8, y, C('plank', 3)); im.p(11, y, C('plank', 1))
    for y in range(20, 42, 4):
        for x in range(8, 12):
            im.p(x, y, C('plank', 3)); im.p(x, y + 1, C('plank', 0))
    return fin(im)


def drawers():
    im = Img(16, 24)
    slab(im, 1, 7, 14, 4, 12, 'wood')
    for k in range(3):
        y0 = 12 + k * 4
        for x in range(2, 14):
            im.p(x, y0 + 3, C('wood', 0))
            im.p(x, y0, C('wood', 3) if x < 12 else C('wood', 2))
        im.p(4, y0 + 1, C('gold', 3)); im.p(11, y0 + 1, C('gold', 2))
    box(im, 5, 1, 7, 8, 'gold', 2.4)                     # framed photo
    for y in range(2, 8):
        for x in range(6, 11):
            im.p(x, y, C('glass', 3) if y < 5 else C('grass', 2))
    im.p(8, 4, C('skin', 3)); im.p(8, 5, C('red', 2)); im.p(8, 6, C('red', 1)); im.p(7, 6, C('red', 2)); im.p(9, 6, C('red', 1))
    im.p(8, 3, C('wood', 1))
    return fin(im)


def shoes():
    im = Img(14, 14)
    box(im, 1, 4, 12, 9, 'wood', 1.6)
    slab(im, 1, 1, 12, 3, 1, 'plank')
    for y0 in (5, 9):
        for y in range(y0, y0 + 3):
            for x in range(2, 12):
                im.p(x, y, C('wood', 0) if y > y0 else C('dark', 2))
        for x in range(2, 12):
            im.p(x, y0 + 3, C('plank', 3))
    def shoe(x, y, col):
        im.p(x, y, C(col, 2)); im.p(x + 1, y, C(col, 1))
        im.p(x, y + 1, C(col, 3)); im.p(x + 1, y + 1, C(col, 2)); im.p(x + 2, y + 1, C(col, 2))
    shoe(2, 6, 'red'); shoe(6, 6, 'red'); shoe(9, 6, 'white')
    shoe(2, 10, 'blue'); shoe(5, 10, 'blue'); shoe(9, 10, 'yellow')
    return fin(im)


# ───────────────────────────── registry ─────────────────────────────
def all_sprites():
    """(name, sprite, foot, flat) in sheet order."""
    L = []

    def a(name, im, foot, flat=False):
        L.append((name, im, foot, flat))

    a('i_cardrack', cardrack(), (1, 1))
    a('i_boosters', boosters(), (2, 1))
    a('i_cardcase', cardcase(), (2, 1))
    for k in range(4):
        a('i_poster%d' % k, poster(k), (0, 0), True)
    a('i_mannequin', mannequin(), (1, 1))
    a('i_clothrack', clothrack(), (2, 1))
    a('i_mirror', mirror(), (1, 1))
    a('i_fishice', fishice(), (3, 1))
    a('i_curio', curio(), (2, 1))
    a('i_chest', chest(), (1, 1))
    a('i_wardrobe', wardrobe(), (1, 1))
    a('i_nightstand', nightstand(), (1, 1))
    a('i_floorlamp', floorlamp(), (1, 1))
    a('i_roundtable', roundtable(), (2, 1))
    a('i_coffee', coffee(), (2, 1))
    a('i_armchair_red', armchair('red'), (1, 1))
    a('i_armchair_blue', armchair('blue'), (1, 1))
    a('i_bench_in', bench_in(), (2, 1))
    a('i_lowshelf', lowshelf(), (2, 1))
    a('i_globe', globe(), (1, 1))
    a('i_vase', vase(), (1, 1))
    a('i_trophy', trophy(), (2, 1))
    for col in ('red', 'blue', 'teal', 'purple'):
        a('i_banner_' + col, banner(col), (0, 0), True)
    a('i_clock', clock(), (0, 0), True)
    a('i_piano', piano(), (3, 1))
    a('i_jukebox', jukebox(), (1, 1))
    a('i_pooltable', pooltable(), (3, 2))
    a('i_dart', dart(), (0, 0), True)
    a('i_vending', vending(), (1, 1))
    a('i_cooler', cooler(), (1, 1))
    a('i_filing', filing(), (1, 1))
    a('i_fridge', fridge(), (1, 1))
    a('i_sink', sink(), (1, 1))
    a('i_tub', tub(), (2, 1))
    a('i_towelrack', towelrack(), (1, 1))
    a('i_keg', keg(), (1, 1))
    a('i_shelf_pots', shelf_pots(), (2, 1))
    a('i_tv', tv(), (2, 1))
    a('i_bunk', bunk(), (1, 2))
    a('i_drawers', drawers(), (1, 1))
    a('i_shoes', shoes(), (1, 1))
    a('i_window_curtain', window_curtain(), (0, 0), True)
    return L


def register(reg):
    for name, im, foot, flat in all_sprites():
        reg(name, im, foot, flat=flat)


def dummy():
    """16x20 stand-in figure for scale."""
    im = Img(16, 20)
    blob(im, 7.5, 5, 4.5, 4.5, 'skin', 1.6, 3.0)
    for y in range(1, 4):
        for x in range(3, 13):
            if im.get(x, y)[3]:
                im.p(x, y, C('wood', 1))
    im.p(6, 6, C('dark', 0)); im.p(9, 6, C('dark', 0))
    box(im, 4, 10, 8, 6, 'teal', 2.2)
    box(im, 5, 16, 2, 3, 'slate', 1.6)
    box(im, 9, 16, 2, 3, 'slate', 1.6)
    im.outline()
    return im


def sheet(path='out/props_a.png', scale=4, per_row=300):
    from PIL import Image
    L = all_sprites()
    d = dummy()
    rows, cur, x = [], [], d.w + 6
    for e in L:
        w = e[1].w
        if x + w + 5 > per_row:
            rows.append(cur)
            cur, x = [], d.w + 6
        cur.append(e)
        x += w + 5
    rows.append(cur)
    hs = [max(max(e[1].h for e in r), 22) + 6 for r in rows]
    bg = RAMP['dirt'][2]
    S = Image.new('RGBA', (per_row, sum(hs)), (bg[0], bg[1], bg[2], 255))
    y = 0
    for r, hh in zip(rows, hs):
        base = y + hh - 3
        S.alpha_composite(d.im, (3, base - d.h))
        x = d.w + 6
        for name, im, foot, flat in r:
            S.alpha_composite(im.im, (x, base - im.h))
            x += im.w + 5
        y += hh
    here = os.path.dirname(os.path.abspath(__file__))
    out = os.path.join(here, path)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    S.resize((S.width * scale, S.height * scale), Image.NEAREST).save(out)
    y = 0
    for i, hh in enumerate(hs):                          # one strip per row for close inspection
        S.crop((0, y, per_row, y + hh)).resize((per_row * scale, hh * scale), Image.NEAREST).save(out.replace('.png', '_r%d.png' % i))
        y += hh
    pal = set(c for r in RAMP.values() for c in r) | {(20, 16, 32)}
    for name, im, foot, flat in L:
        bad = set()
        for yy in range(im.h):
            for xx in range(im.w):
                p = im.px[xx, yy]
                if p[3] not in (0, 255) or (p[3] == 255 and p[:3] not in pal):
                    bad.add(p)
        warn = ' TOO WIDE' if foot[0] and im.w > foot[0] * 16 else ''
        print('%s %dx%d%s%s' % (name, im.w, im.h, warn, ' BADCOL %s' % bad if bad else ''))
    return len(hs)


if __name__ == '__main__':
    sheet()
