# -*- coding: utf-8 -*-
"""The landmark structures as solid models (m3), rendered from eight directions in the house pixel style.

Model units are pixels: x = width, y = depth (front = +y), z = height. Wall faces are drawn as small images with
the same helpers as the flat sprites (big.win, big.door ...) and wrapped on the solids with m3.img_tex, so the
front view keeps the character of the old drawings while the other seven views get their own designed faces.

Round bodies (lighthouse, domes, fountain) are wider than their tile footprint is deep; their footprint is the
front part of the circle (the same tile size as the flat sprites had), given per direction by `_round_feet`."""
import math
import sys
import time
from pal import RAMP, tone, vnoise, Img
import objects as O
import big
import m3

_h, _s = vnoise(97)
blob, line = O.blob, O.line
PI = math.pi


# ───────────────────────── helpers ─────────────────────────
def fill(w, h, ramp, t=2.2, kind='plaster', seed=0):
    im = Img(w, h)
    tx = big.wall_tex(kind)
    for y in range(h):
        for x in range(w):
            im.p(x, y, tone(ramp, t + tx(x + seed, y), x, y))
    return im


def rect(im, x0, y0, w, h, ramp, t):
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            im.p(x, y, tone(ramp, t(x, y) if callable(t) else t, x, y))


def ivy(im, n, seed, top=0, spread=None, ramp='leaf'):
    spread = spread or im.h
    for i in range(n):
        x = int(_h(i, seed) * (im.w - 4)) + 2
        y = top + int(_h(i, seed + 1) ** 2 * spread)
        for k in range(2 + int(_h(i, seed + 2) * 7)):
            if im.get(x, y + k)[3]:
                im.p(x + (k % 3 == 0), y + k, RAMP[ramp][1 + (i + k) % 3])
                im.p(x + (k % 3 == 0) + 1, y + k, RAMP[ramp][1 + (i + k + 1) % 2])


def tiles(ramp, base=2.0, rh=5, cw=6):
    def tex(u, v):
        u, v = int(u), int(v)
        row = v // rh
        return (ramp, base - (0.9 if v % rh == rh - 1 else 0) - (0.6 if (u + row * 3) % cw == 0 else 0) + (0.4 if (u + row * 3) % cw == 1 and v % rh == 0 else 0))
    return tex


def stone(ramp, base=2.6, bh=8, bw=14):
    def tex(u, v):
        u, v = int(u), int(v)
        return (ramp, base - (0.9 if (v % bh == 0 or (u + (v // bh) * 7) % bw == 0) else 0) + (0.4 if v % bh == 1 else 0) + (0.3 if _h(u // bw, v // bh) > 0.75 else 0))
    return tex


def T(im, fb=('rock', 1.5), ox=0, oy=0):
    return m3.img_tex(im, ox, oy, fallback=fb)


def clock(im, cx, cy, r):
    blob(im, cx, cy, r, r, 'gold', 1.0, 3.0)
    blob(im, cx, cy, r - 2, r - 2, 'cream', 2.4, 3.0)
    for a in range(12):
        x, y = cx + (r - 4) * math.sin(a * PI / 6), cy - (r - 4) * math.cos(a * PI / 6)
        im.p(int(round(x)), int(round(y)), RAMP['dark'][0])
    for k in (0, 1):
        line(im, int(cx) + k, int(cy), int(cx) + k, int(cy) - (r - 5), RAMP['dark'][0])
        line(im, int(cx), int(cy) + k, int(cx) + r - 7, int(cy) + 3 + k, RAMP['dark'][0])


def slitwin(im, x, y, w=6, h=12):
    for yy in range(h):
        for xx in range(w):
            if yy < 2 and xx in (0, w - 1):
                continue
            fr = xx in (0, w - 1) or yy in (0, h - 1)
            im.p(x + xx, y + yy, RAMP['white'][3 if xx == 0 or yy == 0 else 1] if fr else tone('glass', 0.4 + (1.6 if xx + yy < h * 0.5 else 0), x + xx, y + yy))
    for xx in range(-1, w + 1):
        im.p(x + xx, y + h, RAMP['dark'][2])


def cyl_img(r, h, ramp, t=2.2, kind='stone'):
    """An unrolled cylinder wall: width = circumference; the front of the body is at the middle column."""
    return fill(int(math.ceil(2 * PI * r)) + 1, h, ramp, t, kind)


def _round_feet(F, W, D):
    """Footprint of a round body per direction: the front W x D pixels up to the frontmost extent F."""
    def feet(k):
        if k % 2:
            a = F / math.sqrt(2.0)
            return (-a, -a, a, a)
        pts = []
        th = -k * PI / 4
        c, s = round(math.cos(th)), round(math.sin(th))
        for x, y in ((-W / 2.0, F - D), (W / 2.0, F)):
            pts.append((c * x - s * y, s * x + c * y))
        return (min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts))
    return feet


# ───────────────────────── clock tower (4,2) ─────────────────────────
def clock_tower():
    M = m3.Model()
    H = 116

    def face(w, kind):
        im = fill(w, H, 'white', 2.5, 'stone', seed=w + len(kind))
        clock(im, w / 2.0 - 0.5, 20, 13 if w > 30 else 12)
        for x in range(w):                                   # string course under the belfry
            im.p(x, 78, RAMP['dark'][2])
            if x % 2:
                im.p(x, 79, RAMP['dark'][2])
        if kind == 'front':
            big.win(im, w // 2 - 6, 52, 12, 16, arch=True)
            big.door(im, w // 2 - 8, H - 24, 16, 24)
            for k in range(3):
                for x in range(w // 2 - 8, w // 2 + 8):
                    im.p(x, H - 24 + k, RAMP['dark'][1])
        elif kind == 'back':
            big.win(im, w // 2 - 6, 52, 12, 16, arch=True)
            big.win(im, w // 2 - 6, 88, 12, 16, lit=True)
            ivy(im, 16, 7, 60, 50)
        else:
            slitwin(im, w // 2 - 3, 50, 6, 14)
            slitwin(im, w // 2 - 3, 86, 6, 14)
        return im
    fb = ('white', 2)
    M.box(14, 1, 0, 36, 28, H, tex=m3.flat('white', 2.2), front=T(face(36, 'front'), fb), back=T(face(36, 'back'), fb),
          left=T(face(28, 'l'), fb), right=T(face(28, 'r'), fb))
    for z, o in ((74, 2), (112, 3)):                         # cornices that wrap round the tower
        M.box(14 - o, 1 - o, z, 36 + 2 * o, 28 + 2 * o, 4, tex=m3.flat('cream', 2.9), top=m3.flat('cream', 2.4))
    M.hip(9, -4, 116, 46, 38, 48, tex=tiles('blue', 2.3))
    M.box(31, 14, 163, 2, 2, 10, tex=m3.flat('gold', 3.0))
    M.box(30, 13, 169, 4, 4, 2, tex=m3.flat('gold', 3.0))
    # two low aisles left and right, each under a lean-to roof
    for x0, low in ((1, 'left'), (50, 'right')):
        im = fill(13, 30, 'white', 2.5, 'stone', seed=x0)
        slitwin(im, 4, 9, 6, 12)
        side = fill(24, 30, 'white', 2.5, 'stone', seed=x0 + 3)
        slitwin(side, 4, 9, 6, 12)
        slitwin(side, 14, 9, 6, 12)
        M.box(x0, 5, 0, 13, 22, 30, tex=T(side, fb), front=T(im, fb), back=T(im, fb))
        M.shed(x0 - 1, 3, 30, 15, 26, 10, tex=tiles('blue', 2.3), side=m3.flat('white', 2.6), low=low)
    step = lambda u, v: ('cobble', 2.6 if v < 1 or int(v) == 0 else 1.6)
    M.box(21, 29, 0, 22, 3, 2, tex=step, top=m3.flat('cobble', 2.4))
    M.foot = (0, 0, 64, 32)
    return M


# ───────────────────────── greenhouse (9,4) ─────────────────────────
def greenhouse():
    M = m3.Model()
    HW = 42

    def wall(w, seed, dr=False):
        im = Img(w, HW)
        for y in range(HW):
            for x in range(w):
                im.p(x, y, tone('glass', 1.2 + (1.5 if (x + y + seed) % 17 < 5 else 0) - (x / float(w)) * 0.7, x, y))
        n = w // 12
        for i in range(n):
            j = i + seed
            cx = 8 + i * 12 + (j % 2)
            blob(im, cx, 27 - (j % 3) * 4, 5, 7 + (j % 2) * 3, 'leaf' if j % 3 else 'palm', 0.6, 3.0, j, 0.6)
            if j % 2:
                for dx, dy in ((0, 0), (1, 0), (-2, 3), (-1, 3)):
                    im.p(cx + dx, 17 - (j % 3) * 4 + dy, RAMP['pink' if j % 4 == 1 else 'yellow'][3])
            if j % 5 == 2:                                    # a tall palm crown behind the panes
                blob(im, cx, 10, 6, 4, 'palm', 0.8, 3.0, j, 0.5)
                for yy in range(13, 24):
                    im.p(cx, yy, RAMP['wood'][2])
                    im.p(cx + 1, yy, RAMP['wood'][1])
        for y in range(HW):
            for x in range(w):
                if x % 12 == 0 or x % 12 == 1 and x == w - 1 or y % 17 == 6:
                    im.p(x, y, RAMP['white'][3 if x < w * 0.6 else 2])
        for x in range(w):
            im.p(x, 0, RAMP['white'][3])
            im.p(x, 1, RAMP['slate'][1])
            im.p(x, 2, RAMP['slate'][1])
            if x % 2:
                im.p(x, 3, RAMP['slate'][1])
            im.p(x, w and HW - 8, RAMP['white'][2])
        for y in range(HW - 7, HW):
            for x in range(w):
                im.p(x, y, tone('brick', (2.8 if y == HW - 7 else 1.8) - (0.8 if (x + y // 3 * 4) % 8 == 0 else 0), x, y))
        if dr:
            big.door(im, w // 2 - 9, HW - 26, 18, 26, 'glass', arch=False, double=True)
        return im
    fb = ('glass', 1.5)
    M.box(2, 2, 0, 140, 60, HW, tex=m3.flat('glass', 2), front=T(wall(140, 0, True), fb), back=T(wall(140, 5), fb),
          left=T(wall(60, 2), fb), right=T(wall(60, 9), fb))

    def roof(u, v):
        u, v = int(u), int(v)
        if u % 12 in (2, 3) or v % 10 in (0, 1):
            return ('white', 2.6)
        t = 1.7 + (0.9 if (u * 2 + v) % 23 < 4 else 0)
        g = _s(u / 9.0, v / 7.0 + 3)
        if g > 0.66 and (u + v) % 2 == 0:
            return ('leaf', 1.4 + (g - 0.62) * 4)             # the crowns of the plants under the glass
        return ('glass', t)

    def end(u, v):
        u, v = int(u), int(v)
        if u % 12 in (3, 4) or v >= 23 or abs(u - 33.5) < 1.5:
            return ('white', 3.0)
        return ('glass', 2.0 + (0.9 if (u + v) % 11 < 3 else 0))
    M.gable(0, 0, HW, 144, 64, 25, tex=roof, end=end)
    M.box(-1, 31, HW + 24, 146, 2, 3, tex=m3.flat('white', 3.0))                   # ridge beam
    for x in (30, 70, 110):                                                       # roof vents propped open
        M.shed(x, 22, HW + 19, 10, 9, 5, tex=m3.flat('glass', 2.6), side=m3.flat('white', 2.8), low='back')
    M.box(58, 62, 0, 28, 2, 2, tex=m3.flat('cobble', 2.6))
    M.foot = (0, 0, 144, 64)
    return M


# ───────────────────────── the Old Print Works (14,4) ─────────────────────────
def works():
    M = m3.Model()
    HW, D = 56, 60

    def window(im, wx, wy, i, w=20, h=30):
        for yy in range(h):
            for xx in range(w):
                fr = xx % 5 == 0 or yy % 10 == 0 or xx == w - 1 or yy == h - 1
                broken = _h(i * 7 + xx // 5, yy // 10) > 0.7
                im.p(wx + xx, wy + yy, RAMP['slate'][2] if fr else (RAMP['dark'][1] if broken else tone('glass', 1.0 + (1 if (xx + yy) % 7 < 2 else 0), xx, yy)))
        for xx in range(-1, w + 1):
            im.p(wx + xx, wy + h, RAMP['cream'][2])
            im.p(wx + xx, wy + h + 1, RAMP['dark'][2])
            im.p(wx + xx, wy - 1, RAMP['brick'][3])
        for xx in range(w):
            im.p(wx + xx, wy, RAMP['dark'][1])

    def roller(im, x, y, w, h):
        for yy in range(h):
            for xx in range(w):
                fr = xx < 2 or xx >= w - 2 or yy < 2
                im.p(x + xx, y + yy, RAMP['cream'][2 if xx < w // 2 else 1] if fr else tone('slate', 2.4 - (1.2 if yy % 4 == 0 else 0) - xx * 0.02, x + xx, y + yy))
        for xx in range(4, w - 4, 6):                          # hazard stripe at the sill
            for k in range(3):
                im.p(x + xx + k, y + h - 2, RAMP['yellow'][2])
                im.p(x + xx + k, y + h - 1, RAMP['yellow'][1])

    def wall(w, kind, seed):
        im = fill(w, HW, 'brick', 2.1, 'brick', seed)
        for y in range(0, 7):                                 # shade under the eaves
            for x in range(w):
                if y < 3 or (x + y) % 2 == 0:
                    im.p(x, y, RAMP['dark'][2])
        if kind == 'front':
            for wx in (10, 40, 70, 134):
                window(im, wx, 14, wx)
            big.door(im, 98, HW - 30, 28, 30, 'slate', arch=False, double=True)
            roller(im, 164, HW - 38, 48, 38)
            box_sign = fill(40, 9, 'cream', 2.4, 'plaster')
            for i in range(8):                                # the faded letters of the old sign
                if i != 4:
                    rect(box_sign, 3 + i * 4 + (i > 4) * 2, 2, 3, 5, 'dark', 1.0)
            im.paste(box_sign, 92, 9)
        elif kind == 'back':
            for wx in (12, 44, 76, 108, 172, 198):
                window(im, wx, 14, wx + 3)
            for y in range(4, HW):                            # a rusty downpipe
                im.p(144, y, RAMP['orange'][1])
                im.p(145, y, RAMP['orange'][0])
            rect(im, 150, HW - 22, 12, 22, 'slate', lambda x, y: 1.8 - (0.8 if y % 5 == 0 else 0))
        elif kind == 'left':
            for wx in (6, 34):
                window(im, wx, 14, wx + 5)
        else:
            window(im, 6, 14, 9)
            roller(im, 30, HW - 34, 26, 34)
        ivy(im, w, seed + 60, 0, HW - 2)
        return im
    fb = ('brick', 2)
    M.box(0, 0, 0, 224, D, HW, tex=m3.flat('brick', 2), front=T(wall(224, 'front', 0), fb), back=T(wall(224, 'back', 11), fb),
          left=T(wall(D, 'left', 23), fb), right=T(wall(D, 'right', 31), fb))
    M.box(-2, -2, HW, 228, D + 4, 3, tex=m3.flat('slate', 2.2), top=m3.flat('slate', 1.6))
    # saw-tooth roof: north-light glass facing the front, slate slopes falling to the back
    slate = tiles('slate', 2.0, 4, 8)

    def glass(u, v):
        u, v = int(u), int(v)
        if u % 14 in (0, 1) or v < 1 or v >= 8:
            return ('white', 2.8)
        if _h(u // 14, 5) > 0.72:
            return ('dark', 1.6)
        return ('glass', 2.6 + (0.9 if (u + v) % 9 < 2 else 0))

    def gab(u, v):
        return ('brick', 2.4 - (0.9 if int(v) % 5 == 0 else 0))
    z0, td, th = HW + 3, 20, 9
    for i in range(3):
        y = i * td
        M.poly([(0, -th, td, -th * (y + td) + td * (z0 + th), slate), (0, 0, -1, -z0, None), (0, 1, 0, y + td, glass), (0, -1, 0, -y, slate),
                (-1, 0, 0, 0, gab), (1, 0, 0, 224, gab)], (0, y, z0, 224, y + td, z0 + th))
    # the stack
    def stack(u, v):
        u, v = int(u), int(v)
        if v < 5:
            return ('cobble', 2.8)
        if 30 <= v < 36 or 40 <= v < 43:
            return ('cream', 2.4)
        return ('brick', 2.7 - (0.9 if (v % 5 == 0 or (u + (v // 5) * 5) % 10 == 0) else 0) - (0.5 if v < 16 else 0))
    M.box(186, 8, 0, 16, 16, 132, tex=stack, top=m3.flat('dark', 0.4))
    M.box(184, 6, 127, 20, 20, 5, tex=m3.flat('cobble', 2.8), top=lambda u, v: ('dark', 0.6) if 3 <= u < 17 and 3 <= v < 17 else ('cobble', 2.4))
    # loading dock under a canopy, and the doorstep
    M.box(160, D, 0, 56, 4, 6, tex=lambda u, v: ('cobble', 2.6 - (0.8 if int(u) % 9 == 0 else 0)), top=m3.flat('cobble', 2.4))
    M.shed(158, D, HW - 16, 60, 6, 4, tex=tiles('slate', 2.2, 4, 8), side=m3.flat('slate', 1.6), low='front')
    M.box(94, D, 0, 36, 3, 2, tex=m3.flat('cobble', 2.6), top=m3.flat('cobble', 2.4))
    # crates left by the back wall are someone else's props; a vent box on the roof
    M.box(40, 24, z0 + 2, 14, 10, 12, tex=lambda u, v: ('slate', 2.8 - (0.9 if int(v) % 3 == 0 else 0)), top=m3.flat('slate', 2.4))
    M.foot = (0, 0, 224, 64)
    return M


# ───────────────────────── Spectral Hall (10,7) ─────────────────────────
def spectral():
    """The luxury dorm tower: a cream plinth storey with the glass lobby, a white shaft on a cross-shaped plan
    (the four corners set back), balcony bands all round, and a stepped top - the arms end two storeys below
    the crown, whose roof carries the pool terrace and the penthouse."""
    M = m3.Model()
    FH = 22
    PZ = 44                                                   # plinth storey
    Z1 = PZ + 7 * FH                                          # 198: roofs of the four arms
    Z2 = Z1 + 2 * FH                                          # 242: the pool terrace
    fb = ('white', 2)

    def glass(im, x0, y0, w, h, step=12):
        for y in range(y0, y0 + h):
            for x in range(x0, x0 + w):
                fr = (x - x0) % step == 0 or x == x0 + w - 1 or y in (y0, y0 + h - 1)
                im.p(x, y, RAMP['gold'][2] if fr else tone('glass', 1.2 + (1.4 if (x + y) % 13 < 4 else 0), x, y))

    def face(w, floors, seed, skip=None, stair=False, cols=None):
        """One shaft face: a row of windows per storey over a glass balustrade, the shade under each balcony."""
        h = floors * FH
        im = fill(w, h, 'white', 2.6, 'plaster', seed=seed * 7)
        n = max(1, (w - 6) // 16)
        x0 = (w - (n * 16 - 6)) // 2
        for f in range(floors):
            y = 4 + f * FH
            for i in range(n):
                xx = x0 + i * 16
                if skip and skip[0] <= xx + 5 < skip[1]:
                    continue
                if cols is not None and i not in cols:
                    continue
                big.win(im, xx, y, 10, 13, lit=(f * 3 + i + seed) % 7 == 0)
            rect(im, 1, y + 11, w - 2, 5, 'glass', lambda x, y: 2.8 if x % 16 else 1.6)      # the glass balustrade
            for x in range(w):
                im.p(x, y + 16, RAMP['white'][3])
                im.p(x, y + 17, RAMP['gold'][2])
                if f < floors - 1:
                    im.p(x, min(h - 1, y + 18), RAMP['dark'][2])
                    if x % 2:
                        im.p(x, min(h - 1, y + 19), RAMP['dark'][2])
        if stair:                                             # the stair shaft: one tall strip of glass
            glass(im, w // 2 - 6, 3, 12, h - 6, 11)
            for y in range(3, h - 3, 11):
                for x in range(w // 2 - 6, w // 2 + 6):
                    im.p(x, y, RAMP['gold'][2])
        for y in range(h):                                    # gilded corner strips
            for k in (0, 1):
                im.p(k, y, RAMP['gold'][3])
                im.p(w - 1 - k, y, RAMP['gold'][1])
        return im

    def deck(w, d, pool=None, loungers=(), planters=()):
        im = Img(w, d)
        for y in range(d):
            for x in range(w):
                c = tone('cream', 1.8 - (0.7 if (x // 8 + y // 6) % 2 else 0), x, y)
                if pool and pool[0] <= x < pool[0] + pool[2] and pool[1] <= y < pool[1] + pool[3]:
                    c = tone('sea', 1.6 + (0.8 if (x + y * 2) % 7 == 0 else 0) + (0.5 if y - pool[1] < 5 else 0), x, y)
                    if x - pool[0] < 2 or pool[0] + pool[2] - x <= 2 or y - pool[1] < 2 or pool[1] + pool[3] - y <= 2:
                        c = RAMP['white'][2]
                if y < 3 or y >= d - 3 or x < 3 or x >= w - 3:
                    c = RAMP['gold'][2 if (y < 3 or x < 3) else 1]
                im.p(x, y, c)
        for i, (lx, ly) in enumerate(loungers):
            col = ['red', 'teal', 'pink', 'blue'][i % 4]
            rect(im, lx, ly, 5, 9, col, 1.6)
            rect(im, lx, ly, 5, 2, 'white', 2.0)
            rect(im, lx, ly + 9, 5, 1, 'dark', 1.6)
        for px, py in planters:
            rect(im, px, py, 8, 6, 'tile', 1.4)
            blob(im, px + 3.5, py + 2, 4, 3, 'leaf', 0.4, 2.4, px, 0.6)
        return im

    # ── plinth storey: cream stone, tall gilded windows, the lobby ──
    def plinth(w, kind):
        im = fill(w, PZ, 'cream', 2.3, 'stone', seed=w + len(kind))
        n = (w - 12) // 22
        x0 = (w - (n * 22 - 8)) // 2
        for i in range(n):
            xx = x0 + i * 22
            if kind == 'front' and abs(xx + 7 - w // 2) < 40:
                continue
            if kind == 'back' and i == n // 2:
                rect(im, xx, PZ - 30, 14, 26, 'slate', lambda x, y: 2.0 - (0.9 if y % 6 == 0 else 0))    # service door
                im.p(xx + 11, PZ - 16, RAMP['gold'][3])
                im.p(xx + 11, PZ - 15, RAMP['gold'][1])
                continue
            glass(im, xx, 8, 14, 28, 7)
            for x in range(xx - 1, xx + 15):
                im.p(x, 36, RAMP['white'][3])
                im.p(x, 37, RAMP['dark'][2])
        if kind == 'front':
            c = w // 2
            glass(im, c - 34, 4, 68, PZ - 4, 17)
            big.door(im, c - 11, PZ - 28, 22, 26, 'glass', arch=False, double=True)
            for y in range(4, 12):
                for x in range(c - 36, c + 36):
                    if (x + y) % 2 == 0:
                        im.p(x, y, RAMP['dark'][2])
        for y in range(PZ - 5, PZ):
            for x in range(w):
                im.p(x, y, tone('cobble', 2.2 - (0.8 if x % 12 == 0 else 0), x, y))
        return im
    PW, PD = 160, 104
    ptop = deck(PW, PD, planters=[(x, y) for x in (10, 40, 110, 142) for y in (4, 94)] + [(2, 40), (2, 62), (150, 40), (150, 62)])
    M.box(0, 0, 0, PW, PD, PZ, tex=m3.flat('cream', 2), top=T(ptop, ('cream', 2)), front=T(plinth(PW, 'front'), fb), back=T(plinth(PW, 'back'), fb),
          left=T(plinth(PD, 'left'), fb), right=T(plinth(PD, 'right'), fb))
    M.box(-2, -2, PZ - 5, PW + 4, PD + 4, 5, tex=lambda u, v: ('gold', 3.2 if v < 2 else 2.4), top=T(ptop, ('cream', 2), -2, -2))

    # ── shaft: two crossing blocks, seven storeys ──
    AX, AY, AW, AD = 8, 18, 144, 68                           # the wide block (arms left and right)
    BX, BY, BW, BD = 24, 6, 112, 92                           # the deep block (arms front and back)
    hs = 7 * FH
    atop = deck(AW, AD, loungers=((5, 8), (5, 22), (5, 36), (5, 50), (AW - 10, 8), (AW - 10, 22), (AW - 10, 36), (AW - 10, 50)))
    btop = deck(BW, BD, planters=((8, 3), (30, 3), (74, 3), (96, 3), (8, BD - 9), (96, BD - 9)), loungers=((44, BD - 12), (52, BD - 12), (60, BD - 12)))
    M.box(AX, AY, PZ, AW, AD, hs, tex=m3.flat('white', 2), top=T(atop, ('cream', 2)),
          front=T(face(AW, 7, 1, cols=(0, 8)), fb), back=T(face(AW, 7, 2, cols=(0, 8)), fb), left=T(face(AD, 7, 3), fb), right=T(face(AD, 7, 4), fb))
    M.box(BX, BY, PZ, BW, BD, hs, tex=m3.flat('white', 2), top=T(btop, ('cream', 2)),
          front=T(face(BW, 7, 5), fb), back=T(face(BW, 7, 6, skip=(BW // 2 - 12, BW // 2 + 12), stair=True), fb),
          left=T(face(BD, 7, 7, cols=(0, 4)), fb), right=T(face(BD, 7, 8, cols=(0, 4)), fb))
    slab = lambda u, v: ('gold', 2.9) if v >= 1 else ('white', 3.4)
    for f in range(6):                                        # balcony slabs standing out all round both blocks
        z = PZ + hs - FH * (f + 1)
        M.box(AX - 2, AY - 2, z, AW + 4, AD + 4, 2, tex=slab, top=m3.flat('white', 2.4))
        M.box(BX - 2, BY - 2, z, BW + 4, BD + 4, 2, tex=slab, top=m3.flat('white', 2.4))
    cop = lambda u, v: ('gold', 3.2 if v < 2 else 2.6)
    M.box(AX - 1, AY - 1, Z1 - 3, AW + 2, AD + 2, 3, tex=cop, top=T(atop, ('cream', 2), -1, -1))     # gilded copings of the arm roofs
    M.box(BX - 1, BY - 1, Z1 - 3, BW + 2, BD + 2, 3, tex=cop, top=T(btop, ('cream', 2), -1, -1))
    for x, y in ((AX, AY), (AX, AY + AD - 4), (AX + AW - 4, AY), (AX + AW - 4, AY + AD - 4), (BX, BY), (BX + BW - 4, BY), (BX, BY + BD - 4), (BX + BW - 4, BY + BD - 4)):
        M.box(x, y, Z1, 4, 4, 7, tex=m3.flat('gold', 3.0), top=m3.flat('gold', 2.4))

    # ── the crown: two more storeys on the core, the pool terrace on top ──
    CX, CY, CW, CD = 24, 18, 112, 68
    ctop = deck(CW, CD, pool=(8, 22, 62, 38), loungers=((10, 6), (18, 6), (26, 6), (40, 6), (48, 6), (56, 6)), planters=((98, 56), (98, 46), (76, 56)))
    M.box(CX, CY, Z1, CW, CD, 2 * FH, tex=m3.flat('white', 2), top=T(ctop, ('cream', 2)),
          front=T(face(CW, 2, 11), fb), back=T(face(CW, 2, 12, skip=(CW // 2 - 12, CW // 2 + 12), stair=True), fb),
          left=T(face(CD, 2, 13), fb), right=T(face(CD, 2, 14), fb))
    M.box(CX - 2, CY - 2, Z1 + FH - 2, CW + 4, CD + 4, 2, tex=slab, top=m3.flat('white', 2.4))
    M.box(CX - 2, CY - 2, Z2 - 3, CW + 4, CD + 4, 3, tex=cop, top=T(ctop, ('cream', 2), -2, -2))
    for x, y in ((CX, CY), (CX + CW - 4, CY), (CX, CY + CD - 4), (CX + CW - 4, CY + CD - 4), (CX + CW // 2 - 2, CY + CD - 4), (CX + CW // 2 - 2, CY)):
        M.box(x, y, Z2, 4, 4, 8, tex=m3.flat('gold', 3.0), top=m3.flat('gold', 2.4))

    def pent(w, dr=False):
        im = fill(w, 18, 'white', 2.6, 'plaster', w)
        glass(im, 3, 3, w - 6, 11, 8)
        if dr:
            rect(im, w // 2 - 4, 4, 8, 14, 'slate', lambda x, y: 2.0 - (0.8 if y % 5 == 0 else 0))
        return im
    M.box(CX + 76, CY + 6, Z2, 30, 32, 18, tex=m3.flat('white', 2.6), front=T(pent(30, True), fb), back=T(pent(30), fb), left=T(pent(32, True), fb), right=T(pent(32), fb))
    M.box(CX + 74, CY + 4, Z2 + 18, 34, 36, 3, tex=cop, top=lambda u, v: ('gold', 1.8 - (0.5 if int(u) % 8 == 0 else 0)))
    M.box(CX + 86, CY + 14, Z2 + 21, 10, 10, 5, tex=lambda u, v: ('slate', 2.8 - (0.9 if int(v) % 2 else 0)), top=m3.flat('slate', 2.2))   # plant on the penthouse roof
    for px, py, col in ((CX + 36, CY + 14, 'red'), (CX + 62, CY + 14, 'teal')):          # parasols by the pool
        M.cyl(px, py, Z2, 1.5, 12, tex=m3.flat('white', 2.2))
        M.cone(px, py, Z2 + 11, 8, 9, tex=lambda u, v, c=col: (c if int(u) % 12 < 6 else 'white', 3.0))

    # ── the canopy over the entrance on two gilded posts, and the steps ──
    c = PW // 2
    M.box(c - 40, PD - 2, 40, 80, 10, 4, tex=m3.flat('gold', 2.6), top=lambda u, v: ('gold', 2.4 - (0.6 if int(u) % 10 == 0 else 0)))
    for x in (c - 38, c + 34):
        M.box(x, PD + 4, 0, 4, 3, 40, tex=m3.flat('gold', 2.9))
    M.box(c - 24, PD, 0, 48, 3, 4, tex=m3.flat('cobble', 2.8), top=m3.flat('cobble', 2.4))
    M.box(c - 28, PD + 3, 0, 56, 3, 2, tex=m3.flat('cobble', 2.8), top=m3.flat('cobble', 2.4))
    M.foot = (0, 0, PW, 112)
    return M


# ───────────────────────── ruins (8,2) (5,2) (11,2) ─────────────────────────
def ruin_wall(wt=8, mosaic=True, gate=False):
    M = m3.Model()
    W = wt * 16
    cols = ['teal', 'gold', 'red', 'purple', 'blue', 'cream']

    def masonry(x, z, base=2.3):
        x, z = int(x), int(z)
        return base - (0.9 if z % 8 == 0 or (x + (z // 8) * 7) % 14 == 0 else 0) + (0.4 if z % 8 == 7 else 0) - (0.5 if z < 5 else 0) + (0.3 if _h(x // 14 + wt, z // 8) > 0.7 else 0)

    def front(x0, h, portal=False):
        def tex(u, v):
            x, z = x0 + int(u), h - int(v) - 1
            if portal:
                dx = abs(x - W / 2.0 + 0.5)
                if dx < 12 and z < 34:
                    if dx > 9 or z > 31:
                        return ('gold', 2.8 if x < W / 2 else 2.0)
                    return ('dark', 0.6 if z > 5 else 1.6)
            if v < 2:
                return ('rock', 3.2)
            if _h(x // 2 + wt * 9, 3) > 0.8 and v < 4 + _h(x // 2, wt) * 16:
                return ('leaf', 2.0 + ((x + int(v)) % 2))                      # creepers hanging from the top
            if mosaic and 11 <= z < 31 and (x % 4) and (z % 4) and not (portal and abs(x - W / 2.0) < 14):
                r = _h(x // 4, z // 4 + wt)
                ring = (abs(x - W // 2) // 4 + (z - 11) // 4) % 3 == 0
                if r > 0.3:
                    return (cols[int(r * 97) % 6 if not ring else 1], 2.9 if (x + z) % 5 else 3.6)
            return ('rock', masonry(x, z))
        return tex

    def back(x1, h, portal=False):
        def tex(u, v):
            x, z = x1 - int(u) - 1, h - int(v) - 1
            if portal and abs(x - W / 2.0 + 0.5) < 10 and z < 32:
                return ('dark', 0.6 if z > 5 else 1.6)
            if v < 2:
                return ('rock', 3.2)
            g = _s(x / 9.0, z / 7.0 + wt)
            if g > 0.66 and z < 26:
                return ('jungle', 2.2 + ((x + z) % 3) * 0.5)                   # moss creeping up the rough side
            if _h(x // 14 + 5, z // 8 + wt) > 0.82 and z % 8 and (x + (z // 8) * 7) % 14:
                return ('cream', 2.2)                                          # a patch of the old plaster
            return ('rock', masonry(x + 5, z, 2.1))
        return tex

    def end(h, flip=False):
        return lambda u, v: ('rock', 3.2 if v < 2 else masonry(u + (9 if flip else 2), h - v))

    def top(x0):
        return lambda u, v: ('rock', 2.2 - (0.7 if (int(u) + x0) % 9 == 0 or int(v) % 7 == 3 else 0) + (0.4 if _h(int(u) + x0, int(v)) > 0.85 else 0)) \
            if _h((int(u) + x0) // 2, int(v) // 2 + wt) < 0.9 else ('leaf', 1.6)

    x, i = 0, 0
    c = W / 2.0
    while x < W:
        w = 10 + int(_h(i, wt * 3) * 4) * 4
        if W - (x + w) < 10:
            w = W - x
        mid = x + w / 2.0
        h = 30 + int(round(_s(x / 14.0, 3 + wt) * 5)) * 3 + (0 if not gate else int(8 * (1 - abs(mid - c) / c)))
        if i == 0 or x + w >= W:
            h -= 9                                             # the broken ends step down
        dy = int(_h(i, wt + 40) * 3)
        portal = False
        if gate and x <= c - 14 < x + w:                       # the gate block: one tall piece around the portal
            w = int(c + 14 - x)
            h, dy, portal = 50, 0, True
        M.box(x, 7 + dy, 0, w, 18, h, tex=m3.flat('rock', 2), front=front(x, h, portal), back=back(x + w, h, portal), top=top(x),
              left=end(h), right=end(h, True))
        if not portal and _h(i, wt + 50) > 0.45 and w >= 14:   # a course or two still standing on top
            w2 = w - 6 - int(_h(i, 9) * 2) * 2
            M.box(x + 3, 9 + dy, h, w2, 13, 5, tex=lambda u, v: ('rock', 2.9 if v < 1 else 2.1 - (0.7 if int(u) % 7 == 0 else 0)), top=top(x + 3))
        x += w
        i += 1
    if gate:
        for x0 in (c - 18, c + 14):                            # pilasters either side, a gilded lintel
            for y0 in (25, 4):
                M.box(x0, y0, 0, 4, 3, 38, tex=stone('rock', 2.9, 6, 9), top=m3.flat('gold', 2.4))
        M.box(c - 19, 5, 50, 38, 22, 4, tex=m3.flat('gold', 2.9), top=lambda u, v: ('gold', 2.0 - (0.6 if int(u) % 6 == 0 else 0)))
        M.box(c - 15, 9, 54, 30, 14, 4, tex=stone('rock', 2.8, 4, 9), top=top(3))
    for k in range(wt):                                        # fallen stones at the foot of the wall
        r = _h(k, wt + 60)
        rx = int(4 + r * (W - 14))
        if gate and abs(rx + 3 - c) < 20:
            continue
        s = 4 + int(_h(k, wt + 61) * 3) * 2
        y0 = 26 if k % 2 else 7 - s
        M.box(rx, max(0, y0), 0, s + 2, min(s, 6), s - 1, tex=lambda u, v: ('rock', 2.6 if v < 1 else 2.0), top=m3.flat('rock', 2.3))
    M.foot = (0, 0, W, 32)
    return M


# ───────────────────────── campus gate (foot (0,0)) ─────────────────────────
def gate():
    M = m3.Model()
    PH = 78

    def pier(kind, seed):
        w = 36 if kind in ('front', 'back', 'charter') else 24
        im = fill(w, PH, 'rock', 1.9, 'stone', seed)
        if kind in ('front', 'back'):
            big.win(im, w // 2 - 5, 18, 10, 14, arch=True)
        if kind == 'charter':
            big.win(im, w // 2 - 5, 18, 10, 14, arch=True)
            O.box(im, 6, 40, 24, 18, 'gold', 2.2)             # the bronze charter
            for i in range(5):
                for x in range(9, 27):
                    if _h(x, i) > 0.3:
                        im.p(x, 43 + i * 3, RAMP['gold'][0])
        if kind == 'side':
            slitwin(im, w // 2 - 3, 20, 6, 12)
        if kind == 'inner':                                    # the iron hinge pins of the old gate leaves
            for y in (30, 60):
                rect(im, w // 2 - 4, y, 8, 4, 'slate', 2.6)
                rect(im, w // 2 - 4, y + 4, 8, 1, 'dark', 1.0)
        for x in range(w):
            for k in range(4):
                im.p(x, PH - 1 - k, tone('rock', 1.0 + (0.6 if k == 3 else 0), x, k))
        return im
    fb = ('rock', 2)
    cols = ['teal', 'blue', 'purple', 'gold', 'red', 'pink', 'leaf']
    for x0, left in ((-76, True), (40, False)):
        M.box(x0, 0, 0, 36, 24, PH, tex=m3.flat('rock', 2), front=T(pier('charter' if left else 'front', 3 if left else 8), fb),
              back=T(pier('back', 14 if left else 19), fb),
              left=T(pier('side' if left else 'inner', 5), fb), right=T(pier('inner' if left else 'side', 9), fb))
        M.box(x0 - 3, -3, PH, 42, 30, 6, tex=lambda u, v: ('slate', 3.2 if v < 2 else 2.4), top=m3.flat('slate', 2.0))
        lan = lambda u, v: ('slate', 1.8) if int(u) in (0, 1, 10, 11) or v < 1 else ('yellow', 3.4 - v * 0.05)
        M.box(x0 + 12, 6, PH + 6, 12, 12, 15, tex=lan)
        M.hip(x0 + 10, 4, PH + 21, 16, 16, 6, tex=m3.flat('slate', 2.6))
    # the arch: a stepped iron bow between the piers, and the fan of seven cards standing on it
    def az(x):
        return 52 + 40 * math.sqrt(max(0.0, 1 - (x / 44.0) ** 2))
    n = 16
    for i in range(n):
        xa, xb = -40 + i * 5, -40 + (i + 1) * 5
        za, zb = az(xa), az(xb)
        lo, hi = min(za, zb), max(za, zb)
        M.box(xa, 10, int(lo) - 3, 5, 4, int(hi - lo) + 5, tex=m3.flat('slate', 2.4), top=m3.flat('slate', 2.6))

    def card(col):
        def tex(u, v):
            u, v = int(u), int(v)
            if ((u - 6.5) / 4.0) ** 2 + ((v - 9.5) / 5.0) ** 2 <= 1:
                return (col, 3.4 - u * 0.12 - v * 0.08)
            return ('white', 2.2 if (u in (0, 13) or v in (0, 18)) else 3.4)
        return tex
    for i in range(7):
        a = PI * (0.10 + 0.80 * i / 6.0)
        x = -44 * math.cos(a)
        z = az(x * 0.9) + 1 + 4 * math.sin(a)
        M.box(int(round(x)) - 7, 10 + (i % 2), int(z), 14, 3, 19, tex=m3.flat('white', 2.8), front=card(cols[i]), back=card(cols[6 - i] if False else cols[i]))
    M.foot = (-80, 0, 80, 24)
    return M


# ───────────────────────── cave (6,3) ─────────────────────────
def cave():
    M = m3.Model()

    def rock(seed, moss=True):
        def tex(u, v):
            u, v = int(u), int(v)
            n = _s((u + seed * 5) / 6.0, v / 10.0 + seed)
            t = 1.9 + round(n * 3) * 0.45 + (0.7 if v < 2 else 0)
            if abs(_s((u + seed) / 9.0 + v / 30.0, v / 13.0 + seed) - 0.5) < 0.035:
                t -= 1.3                                       # cracks running down the face
            if int(v + n * 9) % 14 == 0:
                t -= 0.6                                       # strata
            if moss and v < 2 + _h(u // 2, seed) * 6 and _h(u // 2, seed + 1) > 0.6:
                return ('pine', 2.8 + (u + v) % 2)
            return ('rock', t)
        return tex

    def top(seed):
        def tex(u, v):
            u, v = int(u), int(v)
            g = _s((u + seed) / 6.0, v / 5.0 + seed)
            if g > 0.58:
                return ('pine' if g < 0.72 else 'jungle', 1.8 + (g - 0.58) * 4)
            return ('rock', 2.0 - (0.7 if abs(_s(u / 5.0 + seed, v / 4.0) - 0.5) < 0.05 else 0) + (0.5 if _h(u, v + seed) > 0.9 else 0))
        return tex
    MH = 56

    def mouth(u, v):
        z = MH - v * 0.97
        dx = (u - 40) / 16.0
        if abs(dx) < 1:
            lim = 38 * math.sqrt(1 - dx * dx)
            if z < lim - 3:
                if z < lim - 9 and abs(dx) < 0.82:
                    return ('dark', 0.4 if z > 7 else 1.4)
                return ('dark', 2.6)                           # the first rock inside still catches a little light
            if z < lim and int(u) % 6 < 2:
                return ('rock', 3.4)                           # drip stones at the lip
        return rock(4)(u, v)
    M.hip(8, 4, 0, 80, 40, MH, tex=rock(4), top=top(2), run=12)
    M.prims[-1][1][0] = M.prims[-1][1][0][:4] + (mouth,)
    M.hip(20, 10, MH, 30, 20, 10, tex=rock(11), top=top(7), run=6)             # crags on top
    M.hip(52, 16, MH, 22, 14, 5, tex=rock(15), top=top(8), run=4)
    M.hip(11, 28, 0, 23, 20, 38, tex=rock(21), top=top(5), run=7)              # the two jambs of the mouth
    M.hip(62, 30, 0, 24, 18, 31, tex=rock(33), top=top(9), run=7)
    M.hip(0, 4, 0, 30, 28, 24, tex=rock(41), top=top(13), run=9)               # shoulders left and right, boulders behind
    M.hip(68, 0, 0, 28, 30, 36, tex=rock(55), top=top(17), run=8)
    M.hip(24, 0, 0, 30, 14, 30, tex=rock(63), top=top(21), run=5)
    M.hip(50, 0, 0, 22, 12, 18, tex=rock(67), top=top(23), run=4)
    M.hip(2, 34, 0, 12, 12, 9, tex=rock(71, False), top=top(25), run=4)
    M.hip(84, 36, 0, 11, 11, 11, tex=rock(77, False), top=top(29), run=4)
    M.foot = (0, 0, 96, 48)
    return M


# ───────────────────────── fountain (5,2) ─────────────────────────
def fountain():
    M = m3.Model()
    R = 36

    def rim(u, v):
        return ('cobble', 3.2 if v < 2 else 2.6 - (0.8 if int(u) % 11 == 0 else 0) - (0.5 if v > 6 else 0))

    def water(u, v):
        dx, dy = u - R, v - R
        d = math.sqrt(dx * dx + dy * dy)
        if d > R - 5:
            return ('cobble', 2.4 - (0.7 if int(math.atan2(dy, dx) * 9 + 40) % 3 == 0 else 0))
        if d > R - 7:
            return ('sea', 0.4)
        a = math.atan2(dy, dx)
        # Kein gemalter Schaum mehr, wo die Strahlen auftreffen: Strahl, Spritzer und Ringe zeichnet das Spiel zur Laufzeit
        # (academy/src/map-anim.js, Brunnen). Hier bleibt ein Becken mit ruhigem Wasser. Vor einem Neuexport .atlas_cache*.pkl löschen.
        if int(d) % 7 == 3 and int((a + PI) * 5 + d) % 3:
            return ('sea', 2.6)
        return ('sea', 1.4 + (0.6 if dx + dy < 0 else 0))
    M.cyl(0, 0, 0, R, 8, tex=rim, top=water)

    def shaft(u, v):
        # das herablaufende Wasser am Schaft ist ebenfalls Animation (map-anim.js), nicht mehr gemalt
        return ('cobble', 2.8 - (0.8 if int(v) % 8 == 0 else 0))
    M.cyl(0, 0, 6, 7, 24, tex=shaft)

    def bowl(u, v):
        dx, dy = u - 15, v - 15
        d = math.sqrt(dx * dx + dy * dy)
        return ('cobble', 2.6) if d > 12 else ('sea', 2.0 + (0.8 if int(d) % 4 == 0 else 0))
    M.cyl(0, 0, 30, 11, 2, tex=m3.flat('cobble', 2.0), top=m3.flat('cobble', 1.4))
    M.cyl(0, 0, 32, 15, 4, tex=lambda u, v: ('cobble', 3.2 if v < 2 else 2.4), top=bowl)
    M.cyl(0, 0, 36, 6, 4, tex=m3.flat('cobble', 2.8), top=m3.flat('cobble', 2.4))
    # the founder in bronze, fanning a hand of cards
    M.cyl(0, 0, 40, 5, 20, tex=lambda u, v: ('gold', 2.4 - (0.7 if int(v) in (7, 8) else 0)), top=m3.flat('gold', 1.8))
    M.cyl(0, 0, 60, 4, 4, tex=m3.flat('gold', 2.6))
    M.dome(0, 0, 64, 4, 4, tex=m3.flat('gold', 2.6))
    M.box(5, -1, 52, 5, 2, 2, tex=m3.flat('gold', 2.4))
    for i in range(3):
        M.box(9 + i * 3, -1, 53 + i * 2 - (i == 2) * 3, 3, 2, 8, tex=lambda u, v: ('white', 3.4 if int(u) else 2.4))
    return M


# ───────────────────────── lighthouse (3,2) ─────────────────────────
def lighthouse():
    M = m3.Model()
    n, th = 12, 10
    r0, r1 = 21.0, 13.0
    wins = ((0.0, 52), (0.0, 88), (PI, 40), (PI, 76), (PI / 2, 64), (-PI / 2, 64), (PI / 2, 100), (-PI / 2, 100))

    def body(r, ztop):
        def tex(u, v):
            a = u / r - PI
            z = ztop - v
            for wa, wz in wins:
                da = (a - wa + PI) % (2 * PI) - PI
                s = da * r
                if abs(s) < 5 and wz <= z < wz + 14:
                    if abs(s) > 3.4 or z >= wz + 12 or z < wz + 1.5:
                        return ('white', 3.4)
                    return ('glass', 1.4 + (1.6 if z > wz + 7 else 0))
                if abs(s) < 6 and wz - 2 <= z < wz:
                    return ('white', 2.2)
            band = int(z // 20) % 2 == 0
            t = 2.8 - (0.6 if int(z) % 20 == 0 else 0)
            if z < 6:
                return ('cobble', 2.6 - (0.8 if int(u) % 9 == 0 else 0))
            return ('red' if band else 'white', t)
        return tex
    for i in range(n):
        r = r0 + (r1 - r0) * i / (n - 1.0)
        M.cyl(0, 0, i * th, r, th, tex=body(r, (i + 1) * th), top=m3.flat('red' if (i // 2) % 2 == 0 else 'white', 1.6))
    Z = n * th                                                 # 120: the gallery
    M.cyl(0, 0, Z, 18, 3, tex=m3.flat('slate', 2.6), top=m3.flat('slate', 2.2))

    def rail(u, v):
        return ('slate', 3.4) if v < 2 or int(u) % 5 < 2 else ('slate', 1.4)
    M.cyl(0, 0, Z + 3, 18, 6, tex=rail, top=lambda u, v: ('slate', 1.0) if (u - 18) ** 2 + (v - 18) ** 2 < 256 else ('slate', 3.0))

    def lantern(u, v):
        a = u / 11.0 - PI
        if int(u) % 9 < 2 or v < 2 or v >= 20:
            return ('slate', 2.2)
        if abs(a) < 0.95:
            return ('foam', 3.0) if abs(a) < 0.5 and 5 < v < 16 else ('yellow', 3.6)        # the lamp looks out to the front
        return ('glass', 1.6 + (1.0 if v < 8 else 0)) if abs(a) > 1.9 else ('yellow', 2.6)
    M.cyl(0, 0, Z + 3, 11, 22, tex=lantern, top=m3.flat('slate', 2))
    M.cone(0, 0, Z + 25, 14, 17, tex=lambda u, v: ('red', 2.8 - (0.7 if int(u) % 11 < 2 else 0)))
    M.box(-1, -1, Z + 40, 2, 2, 7, tex=m3.flat('gold', 3.0))
    # porch with the door
    pf = fill(20, 30, 'white', 2.5, 'stone')
    big.door(pf, 4, 6, 12, 24)
    ps = fill(8, 30, 'white', 2.5, 'stone', 5)
    fb = ('white', 2)
    M.box(-10, 16, 0, 20, 8, 30, tex=T(ps, fb), front=T(pf, fb))
    M.gable(-12, 14, 30, 24, 10, 9, tex=tiles('red', 2.2), end=m3.flat('white', 2.8), ridge='y')
    return M


# ───────────────────────── mast (3,2) ─────────────────────────
def mast():
    M = m3.Model()
    HH = 34

    def hut(kind):
        w = 44 if kind in ('front', 'back') else 28
        im = fill(w, HH, 'cobble', 2.0, 'stone', len(kind) * 5)
        if kind == 'front':
            big.door(im, 14, HH - 24, 16, 24, 'slate', arch=False)
            big.win(im, 34, 12, 8, 10, lit=True)
            rect(im, 3, 10, 8, 10, 'yellow', 2.2)             # the warning plate
            for k in range(6):
                im.p(6 + (k % 2), 12 + k, RAMP['dark'][0])
        elif kind == 'back':
            rect(im, 6, 8, 14, 20, 'slate', lambda x, y: 2.2 - (0.9 if y % 3 == 0 else 0))   # cooling grille
            rect(im, 26, 14, 10, 14, 'white', lambda x, y: 2.2 - (0.8 if x in (26, 35) or y in (14, 27) else 0))
            for y in range(4, HH):
                im.p(40, y, RAMP['slate'][1])
                im.p(41, y, RAMP['slate'][0])
        else:
            big.win(im, 10, 12, 8, 10, lit=kind == 'left')
        return im
    fb = ('cobble', 2)
    M.box(2, 2, 0, 44, 28, HH, tex=m3.flat('cobble', 2), front=T(hut('front'), fb), back=T(hut('back'), fb), left=T(hut('left'), fb), right=T(hut('right'), fb))
    M.box(0, 0, HH, 48, 32, 4, tex=lambda u, v: ('slate', 3.2 if v < 2 else 2.2), top=lambda u, v: ('slate', 1.8 - (0.5 if (int(u) // 8 + int(v) // 8) % 2 else 0)))
    Z, TH, B, TOPW = HH + 4, 160, 26, 4
    run = (B - TOPW) / 2.0
    hyp = TH / math.sqrt(TH * TH + run * run)

    def lattice(u, v):
        z = v * hyp
        hw = TOPW / 2.0 + run * (z / TH)
        x = u - B / 2.0
        red = int(z // 20) % 2 == 0
        ramp = 'red' if red else 'white'
        if abs(x) > hw - 2.2:
            return (ramp, 3.4 if x < 0 else 2.4)
        cell = 12.0
        f = (z % cell) / cell
        if z % cell < 1.6:
            return (ramp, 2.6)
        if hw < 4:
            return (ramp, 2.4)
        d1 = abs(x - (-hw + 2 * hw * f))
        d2 = abs(x - (hw - 2 * hw * f))
        if min(d1, d2) < 1.1:
            return (ramp, 3.0)
        return None
    M.hip(11, 3, Z, B, B, TH, tex=lattice, top=m3.flat('red', 2), run=run)
    M.box(23, 15, Z + TH, 2, 2, 8, tex=m3.flat('slate', 2.8))
    M.box(22, 14, Z + TH + 8, 4, 4, 3, tex=m3.flat('lava', 2.6), top=m3.flat('lava', 2.0))
    for x, y, z, r in ((13, 21, Z + 96, 5), (35, 12, Z + 66, 6), (24, 6, Z + 118, 4)):   # dishes
        M.cyl(x, y, z, r, 3, tex=m3.flat('white', 2.4), top=m3.flat('white', 2.2))
        M.dome(x, y, z + 3, r, r, tex=m3.flat('white', 2.8))
    M.foot = (0, 0, 48, 32)
    return M


# ───────────────────────── domes: trial dome (5,2), observatory (8,3) ─────────────────────────
def dome(ramp='white', R=38, slit=False):
    M = m3.Model()
    HD = 30
    drum = cyl_img(R, HD, 'cobble', 2.0, 'stone')
    cw = drum.w
    for k in range(8 if R < 50 else 12):
        n = 8 if R < 50 else 12
        if k * 2 == n:
            continue                                            # the porch stands at the front
        x = int(round(cw * k / float(n))) % cw
        big.win(drum, x - 4, 8, 8, 10, lit=(k % 5 == 2))
    for x in range(cw):
        drum.p(x, 0, RAMP['dark'][2])
        if x % 2:
            drum.p(x, 1, RAMP['dark'][2])
    M.cyl(0, 0, 0, R, HD, tex=T(drum, ('cobble', 2)), top=m3.flat('cobble', 2))
    M.cyl(0, 0, HD, R + 1, 2, tex=m3.flat('white', 3.2), top=m3.flat('white', 2.6))
    rd, hd = R - 1.0, R * 0.6
    a0 = 0.5

    def skin(u, v):
        a = u / rd - PI
        zr = hd - v
        rho = rd * math.sqrt(max(0.0, 1 - (zr / hd) ** 2))
        if slit:
            da = (a - a0 + PI) % (2 * PI) - PI
            lat = rho * math.sin(da)
            if (math.cos(da) > 0 or rho < 9) and zr > 3:
                if abs(lat) < 5:
                    return ('dark', 1.4 if lat > 2 else 0.6)
                if abs(lat) < 7.5:
                    return (ramp, 3.6 if lat < 0 else 1.6)      # the shutter rails
        t = 2.6
        seg = 2 * PI / 16
        if abs(((a + seg / 2) % seg) - seg / 2) * rho < 0.8 and rho > 6:
            t -= 0.8
        lat_ = math.asin(min(1.0, zr / hd))
        if abs((lat_ % 0.38) - 0.19) < 0.022 + 0.01:
            t -= 0.8
        elif _h(int((a + PI) / seg), int(lat_ / 0.38)) > 0.7:
            t += 0.3
        return (ramp, t)
    M.dome(0, 0, HD + 2, rd, hd, tex=skin)
    if slit:
        # the telescope looking out of the slit
        ca, sa = math.cos(a0), math.sin(a0)
        M.cyl(sa * rd * 0.45, ca * rd * 0.45, HD + 2 + hd * 0.80, 4, 9, tex=m3.flat('slate', 3.0), top=lambda u, v: ('glass', 2.4) if (u - 4) ** 2 + (v - 4) ** 2 < 8 else ('slate', 2.0))
    else:
        M.cyl(0, 0, HD + 2 + hd - 1, 4, 3, tex=m3.flat('gold', 2.8), top=m3.flat('gold', 2.4))
        M.dome(0, 0, HD + 4 + hd, 3, 3, tex=m3.flat('gold', 3.0))
    pf = fill(22, 30, 'cobble', 2.2, 'stone', 3)
    big.door(pf, 3, 6, 16, 24)
    ps = fill(10, 30, 'cobble', 2.2, 'stone', 8)
    fb = ('cobble', 2)
    M.box(-11, R - 8, 0, 22, 10, 30, tex=T(ps, fb), front=T(pf, fb))
    M.gable(-13, R - 10, 30, 26, 12, 9, tex=tiles(ramp if ramp != 'white' else 'slate', 2.3), end=m3.flat('white', 2.8), ridge='y')
    return M


# ───────────────────────── street lamp ─────────────────────────
def lamp():
    M = m3.Model()
    M.cyl(0, 0, 0, 4, 3, tex=m3.flat('slate', 2.2), top=m3.flat('slate', 1.8))
    M.cyl(0, 0, 3, 3, 3, tex=m3.flat('slate', 2.8), top=m3.flat('slate', 2.2))
    M.cyl(0, 0, 6, 1.5, 28, tex=lambda u, v: ('slate', 3.2 if int(v) in (6, 7, 22, 23) else 2.6))
    M.cyl(0, 0, 12, 2.5, 2, tex=m3.flat('slate', 2.8), top=m3.flat('slate', 2.2))
    M.cyl(0, 0, 28, 2.5, 2, tex=m3.flat('slate', 2.8), top=m3.flat('slate', 2.2))
    M.box(-3, -3, 33, 6, 6, 2, tex=m3.flat('slate', 2.4))
    pane = lambda u, v: ('slate', 2.0) if int(u) in (0, 7) or v < 1 or v >= 9 else ('yellow', 3.6 - v * 0.1 + (0.4 if 2 <= int(u) <= 4 and 3 <= int(v) <= 6 else 0))
    M.box(-4, -4, 35, 8, 8, 10, tex=pane)
    M.hip(-6, -6, 45, 12, 12, 5, tex=m3.flat('slate', 2.6))
    M.box(-1, -1, 49, 2, 2, 3, tex=m3.flat('gold', 3.0))
    M.foot = (-8, -12, 8, 4)
    return M


# ───────────────────────── registration ─────────────────────────
# name -> (builder, door, kind)   kind: 'box' = plain register8, ('round', F, W, D) = round body, 'once', 'gate'
SPEC = [
    ('clock_tower', clock_tower, True, 'box'),
    ('greenhouse', greenhouse, True, 'box'),
    ('works', works, True, 'box'),
    ('spectral', spectral, True, 'box'),
    ('ruin_wall', lambda: ruin_wall(8), False, 'box'),
    ('ruin_wall_s', lambda: ruin_wall(5, False), False, 'box'),
    ('ruin_gate', lambda: ruin_wall(11, True, gate=True), True, 'box'),
    ('gate', gate, False, 'gate'),
    ('cave', cave, True, 'box'),
    ('fountain', fountain, False, ('once', 36, 80, 32)),
    ('lighthouse', lighthouse, True, ('round', 24, 48, 32)),
    ('mast', mast, True, 'box'),
    ('trial_dome', lambda: dome('white', 38), True, ('round', 40, 80, 32)),
    ('observatory', lambda: dome('teal', 62, slit=True), True, ('round', 64, 128, 48)),
    ('lamp', lamp, False, 'once'),
]
_CACHE = {}


def views(name):
    """[(sprite name, Img, foot, dir, model)] for one structure; rendered once."""
    if name in _CACHE:
        return _CACHE[name]
    nm_, build, door, kind = [s for s in SPEC if s[0] == name][0]
    M = build()
    feet = None
    dirs = range(8)
    if isinstance(kind, tuple):
        feet = _round_feet(kind[1], kind[2], kind[3])
        if kind[0] == 'once':
            dirs = [0]
    elif kind == 'once':
        dirs = [0]
    out = []
    for k in dirs:
        if feet:
            M.foot = feet(k)
        im, foot = M.render(k)
        nm = name if k == 0 else '%s_%s' % (name, m3.DIRS[k])
        out.append((nm, im, foot, k, m3.foot_poly(M, k)))
    _CACHE[name] = out
    return out


def register(reg):
    for name, build, door, kind in SPEC:
        for nm, im, foot, k, poly in views(name):
            if kind == 'gate':
                reg(nm, im, (0, 0))
            elif name == 'lamp':
                reg(nm, im)
            else:
                reg(nm, im, foot, flat=False, door=door)
            m3.EXTRA[nm] = {'poly': poly, 'dir': k, 'base': name}


def sheet(name):
    from PIL import Image
    vs = views(name)
    fig = Img(16, 20)
    rect(fig, 4, 0, 8, 7, 'skin', 2.4)
    rect(fig, 3, 7, 10, 8, 'blue', 2.2)
    rect(fig, 4, 15, 8, 5, 'slate', 1.6)
    fig.outline()
    per = 4 if max(v[1].w for v in vs) > 150 and len(vs) > 4 else len(vs)
    rows = [vs[i:i + per] for i in range(0, len(vs), per)]
    W = max(sum(v[1].w + 26 for v in row) for row in rows) + 4
    H = sum(max(v[1].h for v in row) + 8 for row in rows)
    c = Image.new('RGBA', (W, H), (98, 168, 74, 255))
    y = 0
    for row in rows:
        hh = max(v[1].h for v in row)
        x = 2
        for nm, im, foot, k, poly in row:
            c.alpha_composite(im.im, (x, y + hh - im.h + 4))
            c.alpha_composite(fig.im, (x + im.w + 2, y + hh - 20 + 4))
            x += im.w + 26
        y += hh + 8
    c.convert('RGB').resize((W * 2, H * 2), Image.NEAREST).save('out/l3_%s.png' % name)
    return [(v[0], v[1].w, v[1].h, v[2]) for v in vs]


if __name__ == '__main__':
    names = sys.argv[1:] or [s[0] for s in SPEC]
    t0 = time.time()
    for n in names:
        t = time.time()
        info = sheet(n)
        print('%-12s %5.1fs  %s' % (n, time.time() - t, info[0][1:]), [i[3] for i in info])
    print('total %.1fs' % (time.time() - t0))
