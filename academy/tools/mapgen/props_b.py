# -*- coding: utf-8 -*-
"""Props B: lab/studio, gym, clinic, works/harbour, arcane and arena furniture.

Same rules as interior.py: shared ramps, light from the top left, 2x2 dither via tone(), 1px outline. Every piece
shows its top surface and its front face. Wall pieces keep 8 empty rows below so they hang at eye height."""
import math
from pal import RAMP, tone, vnoise, Img
import objects as O
from interior import slab

_h, _s = vnoise(91)
box, blob, line = O.box, O.blob, O.line
HANG = 8  # empty rows under a wall piece


def C(r, i):
    return RAMP[r][i]


def hl(im, x0, x1, y, c):
    for x in range(x0, x1 + 1):
        im.p(x, y, c)


def vl(im, x, y0, y1, c):
    for y in range(y0, y1 + 1):
        im.p(x, y, c)


def cyl(im, x, y, w, h, ramp, hi=3.0, lo=0.8):
    """Upright cylinder: shaded across its width, lit on the left."""
    for yy in range(h):
        for xx in range(w):
            u = xx / max(1, w - 1)
            t = hi - u * (hi - lo) - (0.5 if xx == 0 and w > 3 else 0)
            im.p(x + xx, y + yy, tone(ramp, t, x + xx, y + yy))


def hcyl(im, x, y, w, h, ramp, hi=3.0, lo=0.8):
    """Lying cylinder: shaded down its height, lit on top."""
    for yy in range(h):
        for xx in range(w):
            u = yy / max(1, h - 1)
            t = hi - u * (hi - lo) - (0.6 if xx > w - 3 else 0)
            im.p(x + xx, y + yy, tone(ramp, t, x + xx, y + yy))


def flame(im, cx, y0, h, w=2.0):
    """Small flame with its tip at y0 (hot core, darker rim)."""
    for yy in range(h):
        u = yy / max(1, h - 1)
        hw = 0.5 + w * math.sin(u * 2.4) if u < 0.9 else w * 0.6
        for xx in range(int(cx - hw), int(cx + hw) + 1):
            d = abs(xx - cx) / max(0.6, hw)
            im.p(xx, y0 + yy, tone('lava', 1.2 + u * 2.2 - d * 1.2, xx, y0 + yy))


def glow(im, cx, cy, rx, ry, ramp, i=3):
    """Dithered glow: checker pixels on empty ground only (called after the outline)."""
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            if d <= 1.0 and im.get(x, y)[3] == 0:
                if (d < 0.55 and (x + y) % 2 == 0) or (d >= 0.55 and x % 2 == 0 and y % 2 == 0):
                    im.p(x, y, C(ramp, i))


def legs(im, xs, y, h, ramp='wood', w=2, t=1.3):
    for x in xs:
        box(im, x, y, w, h, ramp, t)


def minicard(im, x, y, col, w=4, h=5):
    box(im, x, y, w, h, 'white', 2.8)
    for yy in range(1, h - 2):
        for xx in range(1, w - 1):
            im.p(x + xx, y + yy, C(col, 2))


# ───────────────────────────── school / lab / studio ─────────────────────────────
def _flask(im, x, y, col):
    """Erlenmeyer flask 7 wide, 9 tall, liquid in the lower half."""
    vl(im, x + 3, y, y + 3, C('glass', 3))
    im.p(x + 2, y, C('glass', 2))
    im.p(x + 4, y, C('glass', 2))
    for k in range(5):
        hw = min(3, 1 + k)
        for xx in range(x + 3 - hw, x + 4 + hw):
            c = C('glass', 3) if k < 2 else tone(col, 2.6 - (0.9 if xx > x + 4 else 0), xx, y + 4 + k)
            im.p(xx, y + 4 + k, c)
    im.p(x + 2, y + 7, C(col, 3))


def flasks():
    im = Img(32, 28)
    slab(im, 1, 10, 30, 9, 5, 'white', tt=2.6, ft=1.2)
    legs(im, (2, 27), 24, 3, 'slate', 3, 1.6)
    box(im, 6, 25, 20, 1, 'slate', 1.2)
    _flask(im, 2, 3, 'teal')
    _flask(im, 10, 5, 'purple')
    # burner with a round-bottomed flask on a stand
    box(im, 18, 14, 5, 3, 'slate', 2.0)
    flame(im, 20, 10, 4, 1.2)
    blob(im, 20, 6, 3, 3, 'red', 1.2, 3.0)
    vl(im, 20, 1, 3, C('glass', 3))
    # rack of test tubes
    box(im, 24, 13, 7, 4, 'plank', 2.4)
    for i, col in enumerate(('yellow', 'teal', 'pink')):
        vl(im, 25 + i * 2, 7, 9, C('glass', 3))
        vl(im, 25 + i * 2, 10, 13, C(col, 2))
    im.outline()
    return im


def microscope():
    im = Img(16, 28)
    slab(im, 1, 16, 14, 5, 3, 'plank')
    legs(im, (2, 12), 24, 3)
    box(im, 3, 17, 9, 2, 'slate', 1.4)                    # foot
    vl(im, 10, 5, 17, C('slate', 2))                      # pillar
    vl(im, 11, 5, 17, C('slate', 0))
    hl(im, 7, 11, 5, C('slate', 3))                       # arm
    hl(im, 7, 11, 6, C('slate', 1))
    for y in range(3, 12):                                # tube
        im.p(5, y, C('white', 3))
        im.p(6, y, C('white', 2))
        im.p(7, y, C('white', 0))
    box(im, 4, 1, 5, 2, 'dark', 3.0)                      # eyepiece
    im.p(6, 12, C('slate', 1))                            # objective
    hl(im, 3, 9, 14, C('white', 2))                       # stage with a slide
    im.p(6, 14, C('glass', 3))
    im.p(8, 15, C('slate', 1))
    im.p(12, 10, C('gold', 3))                            # focus knob
    im.p(12, 11, C('gold', 1))
    im.outline()
    return im


def easel():
    im = Img(16, 30)
    line(im, 5, 2, 1, 28, C('wood', 3))
    line(im, 6, 2, 2, 28, C('wood', 2))
    line(im, 10, 2, 14, 28, C('wood', 1))
    line(im, 9, 2, 13, 28, C('wood', 2))
    vl(im, 7, 1, 24, C('wood', 1))
    vl(im, 8, 1, 24, C('wood', 0))
    for y in range(4, 19):                                # canvas
        for x in range(2, 14):
            c = C('white', 3)
            if x < 10 + (y % 3) - (y // 6):               # painted part, ragged edge
                c = tone('glass', 2.4, x, y) if y < 11 else tone('leaf', 2.6 - (y - 11) * 0.2, x, y)
                if y < 11 and (x - 5) ** 2 + (y - 7) ** 2 < 5:
                    c = C('yellow', 2)
            if x == 13 or y == 18:
                c = C('white', 1)
            im.p(x, y, c)
    box(im, 1, 19, 14, 2, 'wood', 2.8)                    # ledge
    im.p(4, 18, C('red', 2))
    im.p(5, 18, C('red', 2))
    im.outline()
    return im


def tripod():
    im = Img(16, 30)
    line(im, 7, 11, 2, 28, C('slate', 3))
    line(im, 8, 11, 3, 28, C('slate', 1))
    line(im, 8, 11, 13, 28, C('slate', 1))
    line(im, 9, 11, 14, 28, C('slate', 0))
    vl(im, 7, 11, 27, C('slate', 2))
    vl(im, 8, 11, 27, C('slate', 0))
    box(im, 6, 9, 4, 2, 'slate', 2.6)
    slab(im, 2, 2, 12, 2, 5, 'dark', tt=3.0, ft=2.0)      # camera body
    blob(im, 7.5, 6, 2.5, 2.5, 'glass', 0.6, 3.0)         # lens
    im.p(7, 5, C('white', 3))
    box(im, 10, 1, 3, 1, 'slate', 3.0)                    # shutter
    im.p(3, 4, C('red', 3))
    im.outline()
    return im


def spot():
    im = Img(16, 32)
    line(im, 7, 22, 2, 30, C('slate', 3))
    line(im, 8, 22, 13, 30, C('slate', 0))
    vl(im, 7, 11, 30, C('slate', 3))
    vl(im, 8, 11, 30, C('slate', 1))
    slab(im, 3, 2, 10, 2, 8, 'dark', tt=3.0, ft=2.0)      # lamp housing
    for y in range(4, 10):                                # lit face
        for x in range(4, 12):
            d = abs(x - 7.5) + abs(y - 6.5)
            im.p(x, y, tone('yellow', 3.4 - d * 0.42, x, y))
    for y in range(3, 11):                                # barn doors
        im.p(2, y, C('slate', 2))
        im.p(13, y, C('slate', 0))
    im.p(1, 2, C('slate', 2))
    im.p(14, 2, C('slate', 0))
    im.p(1, 11, C('slate', 2))
    im.p(14, 11, C('slate', 0))
    box(im, 6, 11, 4, 2, 'slate', 2.2)
    im.outline()
    return im


def backdrop():
    im = Img(46, 42)
    for x in (2, 41):                                     # stands
        vl(im, x, 3, 38, C('slate', 3))
        vl(im, x + 1, 3, 38, C('slate', 2))
        vl(im, x + 2, 3, 38, C('slate', 0))
        box(im, x - 1, 38, 5, 2, 'slate', 1.4)
    hcyl(im, 1, 1, 44, 5, 'cream', 3.0, 1.0)              # the roll
    for x in (1, 44):
        vl(im, x, 1, 5, C('wood', 1))
    for y in range(6, 30):                                # hanging sheet
        for x in range(6, 40):
            t = 2.5 - (0.5 if y == 6 else 0) - (0.7 if x > 37 else 0) + (0.5 if x < 8 else 0)
            im.p(x, y, tone('white', t, x, y))
    for y in range(30, 40):                               # sweep onto the floor
        k = (y - 30) // 3
        for x in range(6 - k, 40 + k):
            t = 3.0 - (0.5 if y == 30 else 0) - (0.6 if x > 37 + k else 0) - (0.9 if y == 39 else 0)
            im.p(x, y, tone('white', t, x, y))
    im.outline()
    return im


def seats():
    im = Img(46, 22)
    for i in range(3):
        x = 3 + i * 14
        box(im, x + 1, 1, 10, 5, 'red', 1.4)                                  # folded cushion beyond the back
        hl(im, x + 1, x + 10, 1, C('red', 2))
        slab(im, x, 5, 12, 3, 11, 'red', tt=3.0, ft=2.2)                      # back rest: top edge and back face
        hl(im, x + 2, x + 9, 10, C('red', 1))
        hl(im, x + 2, x + 9, 15, C('red', 1))
        vl(im, x + 2, 10, 15, C('red', 1))
        vl(im, x + 9, 10, 15, C('red', 1))
        im.p(x + 5, 12, C('gold', 2))                                         # seat number
        im.p(x + 6, 12, C('gold', 2))
        box(im, x + 4, 19, 4, 2, 'slate', 1.4)
    for i in range(4):                                                        # arm rests
        slab(im, 1 + i * 14, 8, 2, 3, 9, 'wood', tt=3.0, ft=1.8)
    im.outline()
    return im


def wallmap():
    im = Img(26, 20 + HANG)
    box(im, 1, 1, 24, 18, 'wood', 2.2)
    for y in range(3, 17):
        for x in range(3, 23):
            d = ((x - 12.5) / 7.0) ** 2 + ((y - 10) / 4.6) ** 2 + (_s(x * 0.6, y * 0.6) - 0.5) * 0.7
            if d < 0.45:
                c = tone('grass', 2.2 + (0.8 if (x + y) % 5 == 0 else 0), x, y)
            elif d < 0.8:
                c = C('sand', 3)
            elif d < 1.05:
                c = C('sea', 3)
            else:
                c = tone('sea', 1.4 - (0.6 if y > 14 else 0), x, y)
            im.p(x, y, c)
    im.p(12, 9, C('rock', 2))
    im.p(13, 9, C('rock', 3))
    im.p(12, 8, C('lava', 2))
    im.p(8, 11, C('red', 3))
    im.p(16, 11, C('red', 3))
    vl(im, 20, 4, 6, C('white', 3))                       # compass
    hl(im, 19, 21, 5, C('white', 3))
    im.outline()
    return im


def starchart():
    im = Img(22, 20 + HANG)
    box(im, 1, 1, 20, 18, 'gold', 2.0)
    for y in range(2, 18):
        for x in range(2, 20):
            im.p(x, y, tone('deep', 0.5 + (0.6 if (x - 11) ** 2 + (y - 10) ** 2 < 40 else 0), x, y))
    pts = ((4, 5), (7, 4), (9, 7), (6, 9), (13, 5), (16, 7), (15, 11), (12, 13), (17, 14), (5, 14), (8, 15))
    for a, b in ((0, 1), (1, 2), (2, 3), (3, 0), (4, 5), (5, 6), (6, 7), (9, 10)):
        line(im, pts[a][0], pts[a][1], pts[b][0], pts[b][1], C('blue', 2))
    for i, (x, y) in enumerate(pts):
        im.p(x, y, C('yellow', 3) if i % 3 == 0 else C('white', 3))
    im.p(3, 11, C('blue', 3))
    im.p(11, 3, C('blue', 3))
    im.p(18, 10, C('blue', 3))
    im.p(10, 16, C('blue', 3))
    im.outline()
    return im


def noticeboard():
    im = Img(26, 18 + HANG)
    box(im, 1, 1, 24, 16, 'wood', 2.2)
    for y in range(3, 15):
        for x in range(3, 23):
            im.p(x, y, tone('dirt', 2.5 - (0.6 if _h(x, y) > 0.8 else 0), x, y))
    for x, y, w, h, r, pin in ((4, 4, 5, 6, 'white', 'red'), (10, 3, 6, 4, 'cream', 'blue'), (17, 4, 5, 7, 'white', 'teal'),
                               (10, 8, 5, 6, 'yellow', 'red'), (4, 11, 4, 3, 'pink', 'gold')):
        box(im, x, y, w, h, r, 2.8)
        for k in range(2, h - 1, 2):
            hl(im, x + 1, x + w - 2, y + k, C(r, 1))
        im.p(x + w // 2, y, C(pin, 2))
    im.outline()
    return im


def cardtable():
    im = Img(32, 28)
    legs(im, (3, 26), 16, 11, 'wood', 3, 1.4)
    box(im, 6, 22, 20, 2, 'wood', 1.8)
    slab(im, 1, 5, 30, 13, 3, 'plank', tt=3.0, ft=1.4)    # tilted board: tall top, thin lip
    box(im, 3, 6, 21, 11, 'white', 2.8)                   # drawing sheet
    for i, col in enumerate(('red', 'blue', 'teal')):     # card sketches
        x = 5 + i * 6
        for yy in range(8, 15):
            for xx in range(x, x + 5):
                e = xx in (x, x + 4) or yy in (8, 14)
                im.p(xx, yy, C('blue', 2) if e else (C(col, 3) if i < 2 and yy < 12 else C('white', 3)))
        hl(im, x + 1, x + 3, 12, C('white', 1))
    line(im, 20, 16, 23, 13, C('gold', 2))                # pencil
    im.p(24, 12, C('dark', 0))
    vl(im, 28, 3, 9, C('slate', 2))                       # lamp
    line(im, 28, 3, 25, 1, C('slate', 2))
    box(im, 22, 1, 4, 2, 'slate', 2.6)
    hl(im, 22, 25, 3, C('yellow', 3))
    for x in range(21, 27):
        if x % 2 == 0:
            im.p(x, 5, C('yellow', 3))
    box(im, 26, 9, 4, 2, 'slate', 1.6)
    im.outline()
    return im


# ───────────────────────────── gym ─────────────────────────────
def treadmill():
    im = Img(16, 36)
    box(im, 3, 1, 10, 6, 'slate', 2.2)                    # console
    box(im, 5, 2, 6, 3, 'teal', 2.8)
    im.p(6, 3, C('foam', 2))
    im.p(8, 3, C('foam', 2))
    im.p(12, 5, C('red', 3))
    for x in (2, 12):                                     # posts and hand rails
        vl(im, x, 4, 16, C('slate', 3))
        vl(im, x + 1, 4, 16, C('slate', 1))
    hl(im, 1, 3, 9, C('dark', 3))
    hl(im, 12, 14, 9, C('dark', 3))
    slab(im, 1, 14, 14, 16, 4, 'slate', tt=2.0, ft=0.8)   # deck
    for y in range(15, 29):                               # belt
        for x in range(3, 13):
            im.p(x, y, tone('dark', 2.0 - (0.8 if y % 4 == 0 else 0) - (0.5 if x > 10 else 0), x, y))
    hl(im, 3, 12, 29, C('white', 1))
    im.p(3, 32, C('red', 2))
    im.outline()
    return im


def punchbag():
    im = Img(16, 34)
    slab(im, 1, 29, 14, 2, 2, 'slate', tt=2.6, ft=1.2)    # base plate
    vl(im, 12, 2, 29, C('slate', 3))                      # post
    vl(im, 13, 2, 29, C('slate', 1))
    hl(im, 4, 13, 1, C('slate', 3))                       # arm
    hl(im, 4, 13, 2, C('slate', 1))
    line(im, 10, 3, 12, 6, C('slate', 2))
    vl(im, 5, 3, 6, C('white', 1))                        # chain
    im.p(5, 4, C('slate', 0))
    cyl(im, 2, 7, 8, 18, 'red', 3.2, 0.6)
    hl(im, 2, 9, 7, C('red', 3))
    hl(im, 3, 8, 25, C('red', 0))
    hl(im, 2, 9, 10, C('dark', 2))                        # straps
    hl(im, 2, 9, 21, C('dark', 2))
    im.p(3, 13, C('white', 3))
    im.p(3, 14, C('white', 3))
    im.outline()
    return im


def horse():
    im = Img(30, 22)
    for x in (4, 22):
        box(im, x, 12, 3, 9, 'slate', 2.0)
    box(im, 3, 20, 5, 1, 'dark', 2.0)
    box(im, 21, 20, 5, 1, 'dark', 2.0)
    slab(im, 1, 4, 28, 5, 6, 'dirt', tt=3.0, ft=1.8)      # padded body
    for x, y in ((1, 4), (28, 4), (1, 14), (28, 14)):     # rounded corners
        im.px[x, y] = (0, 0, 0, 0)
    hl(im, 3, 25, 5, C('cream', 3))
    for x in (8, 21):                                     # seams
        vl(im, x, 9, 14, C('dirt', 0))
    for x in (10, 17):                                    # pommels
        box(im, x, 1, 1, 4, 'slate', 3.0)
        box(im, x + 2, 1, 1, 4, 'slate', 1.4)
        hl(im, x, x + 2, 1, C('white', 2))
    im.outline()
    return im


def benchpress():
    im = Img(32, 24)
    for x in (8, 21):                                     # rack uprights
        box(im, x, 3, 3, 18, 'slate', 2.2)
        im.p(x - 1, 5, C('slate', 3))
        im.p(x + 3, 5, C('slate', 1))
    hl(im, 1, 30, 4, C('white', 2))                       # bar
    hl(im, 1, 30, 5, C('slate', 1))
    for x in (2, 5, 24, 27):                              # plates
        cyl(im, x, 1, 3, 9, 'dark', 3.0, 0.8)
    for x in (2, 27):
        im.p(x, 4, C('red', 2))
    slab(im, 12, 8, 8, 9, 3, 'red', tt=2.8, ft=1.4)       # pad
    hl(im, 13, 18, 12, C('red', 1))
    box(im, 15, 20, 2, 3, 'slate', 1.6)
    box(im, 12, 22, 8, 1, 'slate', 1.2)
    im.outline()
    return im


def hoop():
    im = Img(20, 22 + HANG)
    box(im, 1, 1, 18, 12, 'white', 2.8)
    for x in range(6, 14):
        im.p(x, 5, C('red', 2))
        im.p(x, 10, C('red', 2))
    for y in range(5, 11):
        im.p(6, y, C('red', 2))
        im.p(13, y, C('red', 2))
    hl(im, 1, 18, 12, C('white', 0))
    hl(im, 5, 14, 13, C('orange', 3))                     # rim
    hl(im, 5, 14, 14, C('orange', 1))
    for k in range(6):                                    # net
        for x in range(6 + k // 3, 14 - k // 3):
            if (x + k) % 2 == 0:
                im.p(x, 15 + k, C('white', 3))
    im.outline()
    return im


_DIG = {'8': ('111', '101', '111', '101', '111'), '0': ('111', '101', '101', '101', '111')}


def digits(im, x, y, s, c):
    for i, ch in enumerate(s):
        for yy, row in enumerate(_DIG[ch]):
            for xx, b in enumerate(row):
                if b == '1':
                    im.p(x + i * 4 + xx, y + yy, c)


def scoreboard():
    im = Img(32, 17 + HANG)
    box(im, 1, 1, 30, 15, 'slate', 1.6)
    for y in range(2, 15):
        for x in range(2, 30):
            im.p(x, y, C('dark', 0))
    # two rows: team colour, name bar, life points
    for r, col in enumerate(('red', 'blue')):
        y = 2 + r * 7
        box(im, 3, y + 1, 4, 4, col, 2.6)
        hl(im, 9, 12, y + 1, C('white', 1))
        hl(im, 9, 11, y + 3, C('white', 0))
        digits(im, 14, y, '8000', C('yellow', 2) if r == 0 else C('lava', 3))
    hl(im, 2, 29, 8, C('slate', 1))
    im.outline()
    return im


# ───────────────────────────── clinic ─────────────────────────────
def screen():
    im = Img(32, 32)
    for i in range(3):
        x, y = 1 + i * 10, (3, 1, 3)[i]                   # folded: middle panel stands further back
        box(im, x, y, 10, 27, 'white', 2.2)
        for yy in range(y + 2, y + 25):
            for xx in range(x + 1, x + 9):
                fold = 1.0 if (xx - x) % 4 == 1 else (-1.0 if (xx - x) % 4 == 3 else 0)
                im.p(xx, yy, tone('foam', 1.0 + fold - (1.0 if yy > y + 22 else 0), xx, yy))
        hl(im, x, x + 9, y, C('white', 3))
        im.p(x + 1, y + 27, C('slate', 2))
        im.p(x + 1, y + 28, C('slate', 1))
        im.p(x + 8, y + 27, C('slate', 2))
        im.p(x + 8, y + 28, C('slate', 1))
    for x in (10, 11, 20, 21):                            # hinges
        im.p(x, 6, C('slate', 1))
        im.p(x, 22, C('slate', 1))
    im.outline()
    return im


def iv():
    im = Img(12, 32)
    vl(im, 5, 2, 28, C('white', 2))
    vl(im, 6, 2, 28, C('slate', 2))
    hl(im, 2, 9, 2, C('white', 2))
    im.p(2, 3, C('white', 1))
    im.p(9, 3, C('white', 1))
    box(im, 1, 4, 4, 8, 'glass', 2.8)                     # bag
    for y in range(7, 12):
        for x in range(1, 5):
            im.p(x, y, tone('teal', 2.6 - (0.8 if x > 3 else 0), x, y))
    im.p(2, 5, C('white', 3))
    vl(im, 3, 12, 20, C('foam', 0))                       # line
    im.p(4, 21, C('foam', 0))
    hl(im, 2, 9, 29, C('slate', 2))                       # wheeled foot
    for x in (2, 5, 9):
        im.p(x, 30, C('dark', 1))
    im.outline()
    return im


def medcab():
    im = Img(16, 32)
    slab(im, 1, 1, 14, 3, 25, 'white', tt=3.0, ft=2.6)
    box(im, 2, 29, 2, 2, 'slate', 1.6)
    box(im, 12, 29, 2, 2, 'slate', 1.6)
    for y in range(6, 16):                                # glass door, shelves behind
        for x in range(3, 13):
            im.p(x, y, tone('glass', 2.2 + (0.8 if (x + y) % 7 < 2 else 0), x, y))
    hl(im, 3, 12, 10, C('white', 1))
    for x, col in ((4, 'red'), (7, 'teal'), (10, 'yellow')):
        im.p(x, 9, C(col, 2))
        im.p(x, 8, C(col, 3))
        im.p(x, 14, C(col, 2))
    hl(im, 2, 13, 17, C('white', 0))
    for y in range(19, 26):                               # red cross
        for x in range(4, 12):
            if 6 <= x <= 9 and 19 <= y <= 25 or 21 <= y <= 23:
                im.p(x, y, C('red', 2 if x < 9 else 1))
    im.p(13, 22, C('slate', 1))
    im.outline()
    return im


# ───────────────────────────── works / tech / harbour ─────────────────────────────
def press():
    im = Img(48, 46)
    # iron bed
    slab(im, 1, 24, 46, 10, 9, 'slate', tt=2.6, ft=1.2)
    for x in (2, 41):
        box(im, x, 43, 5, 2, 'dark', 2.2)
    for x in range(5, 44, 6):
        im.p(x, 37, C('slate', 3))                        # rivets
    # frame
    for x in (5, 29):
        box(im, x, 4, 4, 22, 'wood', 2.2)
    slab(im, 3, 1, 32, 3, 3, 'wood', tt=3.0, ft=1.6)
    # rollers
    hcyl(im, 9, 9, 20, 5, 'gold', 3.2, 0.6)
    hcyl(im, 9, 15, 20, 6, 'dark', 3.2, 1.0)
    hl(im, 9, 28, 14, C('dark', 0))
    for x in (12, 18, 24):
        im.p(x, 16, C('slate', 3))
    # ink tray under the rollers
    box(im, 9, 21, 20, 3, 'slate', 1.4)
    hl(im, 10, 27, 21, C('purple', 1))
    # hand wheel
    for a in range(0, 360, 6):
        for rr in (5, 6):
            x, y = 40 + rr * math.cos(math.radians(a)), 13 + rr * math.sin(math.radians(a))
            im.p(int(round(x)), int(round(y)), tone('gold', 2.4 - (x - 40 + y - 13) / 8.0, int(x), int(y)))
    line(im, 35, 13, 45, 13, C('gold', 1))
    line(im, 40, 8, 40, 18, C('gold', 2))
    blob(im, 40, 13, 1.5, 1.5, 'gold', 2.0, 3.0)
    hl(im, 33, 37, 13, C('slate', 1))
    im.p(44, 8, C('wood', 3))
    im.p(45, 8, C('wood', 2))
    # printed sheet sliding out over the front edge
    box(im, 8, 25, 23, 14, 'white', 2.8)
    hl(im, 8, 30, 34, C('white', 1))
    hl(im, 8, 30, 38, C('white', 1))
    for r in range(2):
        for i, col in enumerate(('red', 'blue', 'teal', 'purple')):
            x, y = 10 + i * 5, 26 + r * 5 + (1 if r else 0)
            for yy in range(4 - r):
                for xx in range(4):
                    e = xx in (0, 3) or yy in (0, 3 - r)
                    im.p(x + xx, y + yy, C('gold', 1) if e else C(col, 2))
    im.outline()
    return im


def paper():
    im = Img(16, 22)
    box(im, 1, 16, 14, 2, 'plank', 2.6)                   # pallet
    for x in (1, 7, 12):
        box(im, x, 18, 3, 3, 'plank', 1.4)
    slab(im, 2, 3, 12, 5, 8, 'white', tt=3.0, ft=2.2)
    for y in range(9, 16, 2):
        hl(im, 2, 13, y, C('white', 1))
    hl(im, 2, 13, 12, C('cream', 1))                      # a different stock in the stack
    for i, x in enumerate((4, 8)):                        # top sheet: printed cards
        box(im, x, 4, 3, 3, ('red', 'blue')[i], 2.4)
    im.outline()
    return im


def console():
    im = Img(32, 26)
    slab(im, 1, 1, 30, 2, 8, 'slate', tt=3.0, ft=1.8)     # upright back
    box(im, 3, 4, 11, 6, 'dark', 1.0)                     # screen
    for y in range(5, 9):
        for x in range(4, 13):
            im.p(x, y, C('teal', 1))
    for x, y in ((4, 7), (5, 7), (6, 6), (7, 7), (8, 5), (9, 6), (10, 6), (11, 5), (12, 7)):
        im.p(x, y, C('teal', 3))
    for i in range(3):                                    # gauges
        blob(im, 18 + i * 5, 6.5, 1.5, 1.5, 'white', 2.0, 3.0)
        im.p(18 + i * 5, 6, C('red', 2))
    slab(im, 1, 11, 30, 7, 7, 'slate', tt=2.3, ft=1.0)    # slanted panel and front
    hl(im, 1, 30, 11, C('slate', 3))
    cols = ('red', 'yellow', 'teal', 'leaf', 'orange', 'blue')
    for i in range(6):
        for r in range(2):
            x, y = 3 + i * 3, 13 + r * 2
            im.p(x, y, C(cols[(i + r * 2) % 6], 3))
            im.p(x + 1, y, C(cols[(i + r * 2) % 6], 2))
    for i in range(3):                                    # levers
        vl(im, 23 + i * 3, 12, 15, C('white', 2))
        im.p(23 + i * 3, 12 + i, C('red', 3))
    for x in range(4, 14, 2):                             # vent
        vl(im, x, 20, 23, C('dark', 1))
    box(im, 19, 20, 9, 3, 'slate', 2.0)
    im.p(26, 21, C('yellow', 3))
    im.outline()
    return im


def radio():
    im = Img(32, 28)
    slab(im, 1, 13, 30, 7, 4, 'plank', tex=lambda x, y: -0.5 if y % 4 == 3 else 0)
    legs(im, (2, 27), 24, 3, 'wood', 3)
    vl(im, 17, 0, 5, C('white', 2))                       # aerial
    slab(im, 2, 4, 18, 2, 11, 'slate', tt=3.0, ft=1.9)    # receiver
    box(im, 4, 7, 9, 3, 'yellow', 2.6)                    # tuning band
    im.p(9, 7, C('red', 2))
    im.p(9, 8, C('red', 2))
    im.p(9, 9, C('red', 2))
    for x in (5, 9):                                      # dials
        blob(im, x, 13.5, 1.5, 1.5, 'gold', 1.6, 3.0)
    for y in range(8, 15, 2):                             # speaker
        hl(im, 15, 18, y, C('dark', 1))
    im.p(13, 13, C('leaf', 3))
    # headphones lying on the table
    for a in range(180, 361, 12):
        x, y = 25.5 + 3.5 * math.cos(math.radians(a)), 12 + 4 * math.sin(math.radians(a))
        im.p(int(round(x)), int(round(y)), C('dark', 3))
    box(im, 21, 11, 2, 4, 'dark', 2.2)
    box(im, 28, 11, 2, 4, 'dark', 1.6)
    # microphone
    box(im, 22, 18, 4, 1, 'slate', 2.8)
    vl(im, 23, 15, 18, C('slate', 3))
    blob(im, 23.5, 14.5, 1.5, 1.5, 'white', 1.0, 3.0)
    im.outline()
    return im


def lens():
    im = Img(32, 46)
    # brass pedestal
    slab(im, 3, 33, 26, 4, 7, 'gold', tt=3.0, ft=1.7)
    box(im, 6, 30, 20, 4, 'gold', 2.2)
    for x in range(6, 27, 4):
        im.p(x, 39, C('gold', 3))
    box(im, 1, 43, 30, 2, 'slate', 1.6)
    # glass barrel
    cx, cy = 15.5, 17.0
    for y in range(4, 31):
        v = (y - cy) / 13.5
        hw = 11.5 * math.sqrt(max(0.0, 1 - v * v * 0.55))
        for x in range(int(cx - hw + 0.5), int(cx + hw + 0.5)):
            u = (x - cx) / hw
            d = math.hypot(u, v)
            t = 2.6 - u * 1.2 - v * 0.5
            c = tone('glass', t, x, y)
            if d < 0.3:
                c = C('foam', 2)
            elif d < 0.52:
                c = tone('yellow', 3.5 - (d - 0.3) * 4.5, x, y)
            if (y - 4) % 5 == 4 and d >= 0.3:               # prism rings
                c = C('glass', 0) if d > 0.52 else C('yellow', 1)
            if abs(u) > 0.5 and int((x - cx) % 6) == 0 and d > 0.52:
                c = C('glass', 1)
            im.p(x, y, c)
    for y in range(7, 14):
        im.p(7, y, C('foam', 2))
    im.p(8, 6, C('foam', 2))
    # brass cap and cage ribs
    box(im, 9, 2, 14, 3, 'gold', 2.4)
    box(im, 13, 0, 6, 2, 'gold', 2.8)
    for x in (4, 27):
        vl(im, x, 9, 30, C('gold', 2 if x < 10 else 0))
    im.outline()
    glow(im, 15.5, 17, 19, 19, 'yellow', 3)
    return im


def anvil():
    im = Img(16, 22)
    slab(im, 3, 13, 10, 3, 5, 'wood', tt=3.0, ft=1.6, tex=lambda x, y: -0.5 if x % 3 == 0 else 0)   # block
    hl(im, 3, 12, 17, C('slate', 1))                      # iron band
    hl(im, 1, 13, 4, C('white', 2))                       # face
    hl(im, 1, 13, 5, C('slate', 3))
    hl(im, 0, 14, 6, C('slate', 2))
    for y in range(6, 9):                                 # horn tapering left, heel right
        hl(im, 0 + (y - 6) * 2, 14 - (y - 6), y, C('slate', 2 if y < 8 else 1))
    box(im, 5, 9, 6, 2, 'slate', 1.4)                     # waist
    box(im, 3, 11, 10, 2, 'slate', 2.0)                   # foot
    im.p(2, 5, C('white', 3))
    im.outline()
    return im


def toolwall():
    im = Img(30, 20 + HANG)
    box(im, 1, 1, 28, 18, 'wood', 2.0)
    for y in range(2, 18):
        for x in range(2, 28):
            im.p(x, y, C('thatch', 0) if (x % 3 == 0 and y % 3 == 0) else tone('thatch', 2.6 - (0.5 if x > 25 else 0), x, y))
    # hammer
    box(im, 3, 3, 6, 3, 'slate', 2.4)
    vl(im, 5, 6, 15, C('wood', 2))
    vl(im, 6, 6, 15, C('wood', 0))
    # saw
    for k in range(9):
        for yy in range(4 + k // 3, 9):
            im.p(11 + k, yy, C('white', 2) if yy < 8 else C('white', 0 if k % 2 else 3))
    box(im, 20, 3, 4, 7, 'wood', 2.0)
    im.p(21, 6, C('thatch', 2))
    im.p(22, 6, C('thatch', 2))
    # wrench
    line(im, 12, 15, 19, 12, C('white', 2))
    line(im, 12, 16, 19, 13, C('slate', 2))
    im.p(10, 15, C('white', 2))
    im.p(10, 17, C('slate', 3))
    im.p(11, 14, C('white', 2))
    im.p(11, 17, C('slate', 2))
    im.p(20, 11, C('white', 2))
    im.p(21, 13, C('slate', 2))
    # pliers / screwdriver
    vl(im, 25, 4, 9, C('white', 2))
    vl(im, 25, 10, 15, C('red', 2))
    vl(im, 26, 10, 15, C('red', 1))
    vl(im, 22, 12, 16, C('teal', 2))
    vl(im, 23, 12, 16, C('teal', 1))
    im.outline()
    return im


def _sack(im, x, y, w, h, mark):
    """A full sack lying flat: rounded block with a lit top, a seam along the front and tied corner ears."""
    for yy in range(h):
        for xx in range(w):
            if (xx in (0, w - 1)) and (yy in (0, h - 1)):
                continue
            t = (3.0 if yy < h * 0.45 else 1.9) - (0.8 if xx > w - 3 else 0) + (0.4 if xx < 2 else 0) - (0.7 if yy == h - 1 else 0)
            im.p(x + xx, y + yy, tone('cream', t, x + xx, y + yy))
    for xx in range(2, w - 2, 2):
        im.p(x + xx, y + h - 3, C('cream', 0))            # stitches
    im.p(x - 1, y, C('cream', 2))                         # ears
    im.p(x + w, y, C('cream', 1))
    hl(im, x + w // 2 - 2, x + w // 2 + 1, y + 2, C(mark, 1))
    hl(im, x + w // 2 - 1, x + w // 2, y + 1, C(mark, 1))


def sacks():
    im = Img(16, 20)
    _sack(im, 2, 10, 12, 9, 'red')
    _sack(im, 3, 2, 11, 9, 'teal')
    hl(im, 3, 12, 11, C('cream', 0))                      # shadow of the upper sack
    im.outline()
    return im


def coil():
    im = Img(16, 14)
    for y in range(1, 13):
        for x in range(1, 15):
            dx, dy = (x - 7.5) / 7.0, (y - 6.5) / 5.5
            d = math.hypot(dx, dy)
            if d > 1.0 or d < 0.24:
                continue
            ring = int(d * 7.6) % 2
            t = (2.9 if ring else 1.4) - (dx * 0.6 + dy * 0.9)
            if ring and (x + y * 2) % 4 == 0:
                t -= 0.9                                    # twist of the strands
            im.p(x, y, tone('thatch', t, x, y))
    for y in range(5, 9):                                 # dark hole
        for x in range(6, 10):
            if math.hypot((x - 7.5) / 7.0, (y - 6.5) / 5.5) < 0.24:
                im.p(x, y, C('wood', 0))
    hl(im, 12, 14, 11, C('thatch', 3))                    # loose end
    im.p(15, 12, C('thatch', 2))
    im.outline()
    return im


def oars():
    im = Img(24, 22 + HANG)
    for s in (1, -1):
        for k in range(20):
            u = k / 19.0
            x = int(round(11.5 + s * (u - 0.5) * 18))
            y = int(round(20 - u * 19))
            wood = C('plank', 3 if s > 0 else 2)
            if u > 0.62:                                   # blade
                for d in (-1, 0, 1, 2):
                    im.p(x + d, y, C('red', 2) if u > 0.86 else (C('plank', 3) if d < 1 else C('plank', 1)))
            else:
                im.p(x, y, wood)
                im.p(x + 1, y, C('plank', 1))
            if k == 1:
                im.p(x, y, C('wood', 0))
    box(im, 10, 9, 4, 3, 'slate', 2.4)                    # bracket
    im.outline()
    return im


def net():
    im = Img(32, 20 + HANG)
    top = lambda x: 3 + int(round(7 * (1 - ((x - 15.5) / 14.5) ** 2) * 0.55))
    bot = lambda x: 4 + int(round(15 * (1 - ((x - 15.5) / 14.5) ** 2)))
    for x in range(2, 30):
        for y in range(top(x), bot(x) + 1):
            if (x + y) % 4 == 0 or (x - y) % 4 == 0:
                im.p(x, y, C('cream', 3) if (x + y) % 4 == 0 else C('cream', 1))
            else:
                im.p(x, y, C('pine', 0))
        im.p(x, top(x), C('thatch', 3))
        im.p(x, bot(x), C('thatch', 1))
    for x in (1, 30):                                     # pegs
        box(im, x - 1 if x > 15 else x, 1, 2, 3, 'slate', 2.4)
    for x in (5, 11, 20, 26):                             # floats
        blob(im, x, top(x) - 0.5, 1.5, 1.5, 'red' if x in (5, 20) else 'orange', 1.4, 3.0)
    im.p(14, 12, C('glass', 3))                           # a caught shell
    im.p(15, 12, C('glass', 2))
    im.outline()
    return im


def anchor():
    im = Img(16, 24)

    def dot(x, y, t):
        im.p(x, y, tone('slate', t, x, y))
        im.p(x + 1, y, tone('slate', t - 1.0, x + 1, y))
    for k in range(18):                                   # leaning shank
        dot(9 - k // 5, 4 + k, 3.0)
    for a in range(0, 360, 20):                           # ring
        im.p(int(round(10 + 2 * math.cos(math.radians(a)))), int(round(2.5 + 2 * math.sin(math.radians(a)))), C('slate', 3))
    hl(im, 5, 13, 7, C('wood', 2))                        # stock
    hl(im, 5, 13, 8, C('wood', 1))
    for a in range(10, 171, 6):                           # arms
        x, y = 6.5 + 6 * math.cos(math.radians(a)), 16 + 6 * math.sin(math.radians(a))
        dot(int(round(x)), int(round(y)), 2.6 if a > 90 else 1.6)
    for x0, s in ((0, 1), (13, -1)):                      # flukes
        for k in range(3):
            hl(im, x0, x0 + 2 - k if s > 0 else x0 + 2, 15 - k, C('slate', 2)) if s > 0 else hl(im, x0 + k, x0 + 2, 15 - k, C('slate', 1))
    im.outline()
    return im


def shelf_metal():
    im = Img(32, 36)
    for y in range(3, 33):
        for x in range(2, 30):
            im.p(x, y, C('dark', 2))
    slab(im, 1, 1, 30, 2, 1, 'slate', tt=3.0, ft=2.0)
    for r in range(3):
        y1 = 12 + r * 10                                   # shelf board y
        if r == 0:
            box(im, 4, y1 - 6, 8, 6, 'plank', 2.4)
            hl(im, 4, 11, y1 - 4, C('cream', 2))
            for i, col in enumerate(('red', 'teal', 'gold')):
                cyl(im, 14 + i * 5, y1 - 5, 4, 5, col, 3.0, 1.0)
                hl(im, 14 + i * 5, 17 + i * 5, y1 - 5, C('white', 2))
        elif r == 1:
            for i, col in enumerate(('blue', 'orange')):
                cyl(im, 4 + i * 5, y1 - 6, 4, 6, col, 3.0, 1.0)
                hl(im, 4 + i * 5, 7 + i * 5, y1 - 6, C('white', 2))
            box(im, 15, y1 - 7, 12, 7, 'cream', 2.2)
            vl(im, 20, y1 - 7, y1 - 1, C('thatch', 1))
            im.p(23, y1 - 4, C('red', 2))
        else:
            box(im, 4, y1 - 7, 10, 7, 'plank', 2.0)
            hl(im, 4, 13, y1 - 4, C('plank', 0))
            box(im, 16, y1 - 5, 6, 5, 'slate', 2.6)
            box(im, 23, y1 - 6, 4, 6, 'leaf', 2.4)
            hl(im, 23, 26, y1 - 6, C('white', 2))
        hl(im, 2, 29, y1, C('white', 1))
        hl(im, 2, 29, y1 + 1, C('slate', 1))
    for x in (1, 29):                                     # uprights
        vl(im, x, 3, 34, C('slate', 3 if x < 10 else 2))
        vl(im, x + 1, 3, 34, C('slate', 2 if x < 10 else 0))
    for y in range(6, 33, 5):
        im.p(1, y, C('dark', 1))
        im.p(29, y, C('dark', 1))
    im.outline()
    return im


# ───────────────────────────── arcane / ruin / cave ─────────────────────────────
def altar():
    im = Img(30, 32)
    slab(im, 1, 23, 28, 3, 5, 'cobble', tt=2.6, ft=1.0)   # base step
    slab(im, 5, 14, 20, 5, 6, 'cobble', tt=3.0, ft=1.7, tex=lambda x, y: -0.5 if x % 7 == 0 and y > 4 else 0)
    slab(im, 3, 12, 24, 3, 2, 'cobble', tt=3.0, ft=2.0)   # top plate
    for x in range(10, 20):                               # inlaid ring on the plate
        im.p(x, 13, C('teal', 3) if x % 2 == 0 else C('teal', 2))
    for x, y in ((9, 18), (14, 19), (15, 19), (20, 18), (14, 21), (15, 21)):   # runes
        im.p(x, y, C('teal', 3))
    # floating card
    box(im, 11, 1, 8, 9, 'white', 2.8)
    for y in range(2, 9):
        for x in range(12, 18):
            im.p(x, y, tone('teal', 2.6 - (y - 2) * 0.2 + (0.9 if (x - 12) == (y - 2) or (x - 12) == (y - 3) else 0), x, y))
    im.p(14, 5, C('foam', 2))
    im.p(15, 4, C('foam', 2))
    im.outline()
    glow(im, 14.5, 6, 9, 8, 'teal', 3)
    return im


def brazier():
    im = Img(16, 26)
    line(im, 5, 14, 2, 24, C('slate', 2))
    line(im, 10, 14, 13, 24, C('slate', 0))
    vl(im, 7, 14, 24, C('slate', 1))
    vl(im, 8, 14, 24, C('slate', 0))
    hl(im, 4, 11, 20, C('slate', 1))
    for y in range(9, 15):                                # bowl
        k = (y - 9)
        for x in range(1 + k, 15 - k):
            im.p(x, y, tone('gold' if y == 9 else 'slate', 2.8 - (x - 1) * 0.16 - (0.4 if y > 11 else 0), x, y))
    for x in range(3, 13, 2):                             # coals
        im.p(x, 8, C('lava', 0))
        im.p(x + 1, 8, C('lava', 1))
    for cx, y0, h, w in ((5, 4, 5, 1.2), (10, 3, 6, 1.4), (7.5, 0, 9, 2.2)):
        flame(im, cx, y0, h, w)
    im.outline()
    return im


def stalag():
    im = Img(16, 28)
    for cx, tip, base, hw in ((6.5, 1, 26, 5.5), (12, 14, 26, 3.0)):
        for y in range(tip, base + 1):
            u = (y - tip) / float(base - tip)
            w = 0.6 + hw * (u ** 0.8) + (_h(int(cx), y) - 0.5)
            for x in range(int(round(cx - w)), int(round(cx + w)) + 1):
                d = (x - cx) / max(1.0, w)
                t = 2.2 - d * 1.6 - (0.7 if (y + int(cx)) % 6 == 0 and d > -0.3 else 0) + (0.5 if u < 0.2 else 0)
                im.p(x, y, tone('rock', t, x, y))
    for x, y in ((5, 6), (4, 12), (5, 13), (3, 19), (11, 18)):
        im.p(x, y, C('rock', 3))
    for x in range(1, 15):                                # scree at the foot
        if _h(x, 3) > 0.45:
            im.p(x, 26, C('rock', 1))
    im.outline()
    return im


def _shard(im, cx, base, tip, hw, ramp, lean=0.0):
    for y in range(tip, base + 1):
        u = (y - tip) / float(base - tip)
        w = hw * min(1.0, u * 3.0 + 0.15)
        xc = cx + lean * (1 - u) * (base - tip)
        for x in range(int(round(xc - w)), int(round(xc + w)) + 1):
            t = 3.0 if x < xc - w * 0.25 else (2.0 if x < xc + w * 0.4 else 0.8)
            im.p(x, y, tone(ramp, t - u * 0.6, x, y))
    im.p(int(round(cx + lean * (base - tip))), tip, C('foam', 2))


def crystal():
    im = Img(16, 24)
    _shard(im, 11.5, 21, 7, 2.5, 'purple', 0.12)
    _shard(im, 3.5, 21, 10, 2.2, 'purple', -0.1)
    _shard(im, 7.5, 22, 1, 3.4, 'teal', 0.0)
    _shard(im, 12.5, 22, 15, 1.8, 'teal', 0.1)
    _shard(im, 4.5, 22, 16, 1.6, 'teal', -0.05)
    for x in range(2, 15):
        im.p(x, 22, tone('rock', 1.6 - (x - 2) * 0.08, x, 22))
    vl(im, 6, 5, 11, C('foam', 2))
    im.outline()
    glow(im, 7.5, 12, 10, 12, 'teal', 3)
    return im


def candles():
    im = Img(16, 30)
    vl(im, 7, 10, 26, C('slate', 2))
    vl(im, 8, 10, 26, C('slate', 0))
    hl(im, 2, 13, 13, C('slate', 2))                      # arms
    hl(im, 2, 13, 14, C('slate', 0))
    im.p(7, 18, C('slate', 3))
    im.p(8, 20, C('slate', 3))
    for k in range(3):                                    # spreading foot
        hl(im, 6 - k * 2, 9 + k * 2, 26 + k, C('slate', 2 - min(1, k)))
    for x, y in ((2, 9), (7, 5), (12, 9)):
        hl(im, x - 1, x + 2, y + 4, C('slate', 3))        # drip pan
        box(im, x, y, 2, 4, 'cream', 3.0)
        im.p(x + 1, y + 1, C('cream', 1))
        flame(im, x + 0.5, y - 4, 4, 1.0)
    im.outline()
    return im


def brokenpillar():
    im = Img(16, 22)
    slab(im, 1, 15, 14, 2, 4, 'cobble', tt=2.8, ft=1.4)
    top = (6, 4, 3, 5, 7, 6, 9, 10, 8, 7)                 # jagged break
    for i, x in enumerate(range(3, 13)):
        for y in range(top[i], 16):
            t = 3.0 - (x - 3) * 0.26 - (0.4 if x % 3 == 0 else 0)
            if y <= top[i] + 1:
                t = 3.2                                    # lit broken top
            im.p(x, y, tone('cobble', t, x, y))
    hl(im, 3, 12, 12, C('cobble', 0))                     # drum joint
    line(im, 7, 9, 8, 14, C('cobble', 0))                 # crack
    for cx, cy, rx in ((2.5, 19.5, 1.5), (12.5, 20, 2), (8, 20.5, 1.2)):
        blob(im, cx, cy, rx, 1.2, 'cobble', 0.8, 3.0)
    im.outline()
    return im


def orrery():
    im = Img(30, 32)
    slab(im, 5, 23, 20, 3, 4, 'wood', tt=3.0, ft=1.6)     # base
    box(im, 11, 20, 8, 3, 'gold', 2.0)
    vl(im, 14, 12, 20, C('gold', 3))
    vl(im, 15, 12, 20, C('gold', 1))
    for rx, ry, tilt in ((13.0, 4.5, -0.18), (9.0, 8.5, 0.5)):   # rings
        for a in range(0, 360, 3):
            ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
            x = 14.5 + rx * ca * math.cos(tilt) - ry * sa * math.sin(tilt)
            y = 11 + rx * ca * math.sin(tilt) + ry * sa * math.cos(tilt)
            im.p(int(round(x)), int(round(y)), C('gold', 3 if sa < -0.2 else (2 if ca < 0 else 1)))
    blob(im, 14.5, 11, 3, 3, 'yellow', 1.2, 3.4)          # sun
    for x, y, r, col in ((3, 13, 2, 'blue'), (25, 8, 1.5, 'red'), (20, 17, 1.5, 'teal'), (9, 4, 1.2, 'purple')):
        blob(im, x, y, r, r, col, 1.2, 3.2)
    im.p(27, 12, C('white', 3))                           # moon
    im.outline()
    return im


def mural():
    im = Img(32, 22 + HANG)
    for y in range(1, 21):
        for x in range(1, 31):
            e = min(x - 1, y - 1, 30 - x, 20 - y)
            t = 2.4 + (_s(x * 0.4, y * 0.4) - 0.5) * 1.2
            if e == 0:
                t = 3.0 if (x == 1 or y == 1) else 0.8
            elif e == 2:
                t = 1.0
            im.p(x, y, tone('cobble', t, x, y))
    glyph = ('sun', 'wave', 'eye', 'peak')
    for i in range(4):                                    # four card-shaped panels
        x0, y0 = 5 + i * 6, 5
        for yy in range(12):
            for xx in range(5):
                e = xx in (0, 4) or yy in (0, 11)
                c = C('cobble', 0) if e else tone('plaza', 1.6 + (0.6 if yy < 6 else 0), x0 + xx, y0 + yy)
                im.p(x0 + xx, y0 + yy, c)
        col = C(('gold', 'teal', 'red', 'purple')[i], 2)
        g = glyph[i]
        if g == 'sun':
            for dx, dy in ((2, 3), (1, 4), (2, 4), (3, 4), (2, 5), (2, 8)):
                im.p(x0 + dx, y0 + dy, col)
        elif g == 'wave':
            for dx, dy in ((1, 4), (2, 3), (3, 4), (1, 7), (2, 6), (3, 7)):
                im.p(x0 + dx, y0 + dy, col)
        elif g == 'eye':
            for dx, dy in ((1, 4), (2, 3), (3, 4), (2, 5), (2, 4), (2, 8)):
                im.p(x0 + dx, y0 + dy, col if (dx, dy) != (2, 4) else C('dark', 0))
        else:
            for dx, dy in ((2, 3), (1, 5), (2, 4), (3, 5), (1, 8), (3, 8), (2, 5)):
                im.p(x0 + dx, y0 + dy, col)
    line(im, 22, 2, 25, 6, C('cobble', 0))                # crack and a chipped corner
    line(im, 25, 6, 24, 9, C('cobble', 0))
    for x, y in ((30, 1), (29, 1), (30, 2), (1, 20)):
        im.px[x, y] = (0, 0, 0, 0)
    im.outline()
    return im


def sarc():
    im = Img(32, 24)
    slab(im, 2, 6, 28, 0, 15, 'cobble', ft=1.6)           # chest
    slab(im, 1, 20, 30, 0, 3, 'cobble', ft=1.2)           # plinth
    slab(im, 1, 1, 30, 7, 3, 'cobble', tt=3.0, ft=2.2)    # lid
    for y in range(2, 7):                                 # carved lid: border, figure of a card
        for x in range(3, 29):
            if x in (3, 28) or y in (2, 6):
                im.p(x, y, C('cobble', 2))
    box(im, 13, 3, 6, 3, 'cobble', 1.8)
    im.p(15, 4, C('gold', 3))
    im.p(16, 4, C('gold', 2))
    hl(im, 2, 29, 11, C('cobble', 0))                     # shadow under the lid
    for i in range(3):                                    # front panels
        x0 = 4 + i * 8
        for yy in range(13, 19):
            for xx in range(x0, x0 + 7):
                e = xx in (x0, x0 + 6) or yy in (13, 18)
                im.p(xx, yy, C('cobble', 0) if e else tone('cobble', 2.4, xx, yy))
        im.p(x0 + 3, 15, C('teal', 3))
        im.p(x0 + 2, 16, C('teal', 2))
        im.p(x0 + 4, 16, C('teal', 2))
    im.outline()
    return im


# ───────────────────────────── arena ─────────────────────────────
def dais():
    w, top, front = 94, 46, 8
    im = Img(w + 2, top + front + 3)
    slab(im, 1, 1, w, top, front, 'plaza', tt=2.7, ft=1.2,
         tex=lambda x, y: -0.6 if (x % 16 == 0 or y % 12 == 0) else (-0.6 if _h(x // 3, y // 2) > 0.93 else 0))
    hl(im, 1, w, 1, C('plaza', 3))
    for x in range(1, w + 1):                             # lip and base of the front face
        im.p(x, top + 1, C('plaza', 0))
        im.p(x, top + front, C('rock', 2))
        if x % 16 == 8:
            vl(im, x, top + 2, top + front - 1, C('plaza', 0))
    ln, ln2 = C('cobble', 1), C('white', 3)
    x0, x1, y0, y1 = 6, w - 5, 4, top - 3
    for x in range(x0, x1 + 1):                           # field border
        im.p(x, y0, ln)
        im.p(x, y1, ln)
    for y in range(y0, y1 + 1):
        im.p(x0, y, ln)
        im.p(x1, y, ln)
    cy = (y0 + y1) // 2
    for x in range(x0 + 1, x1):                           # centre line
        if abs(x - 47.5) > 9:
            im.p(x, cy, ln2 if x % 4 < 3 else ln)
    for r, yz in enumerate((y0 + 3, y1 - 11)):            # two card zones, five slots each
        col = 'red' if r == 0 else 'blue'
        for i in range(5):
            xs = 16 + i * 13
            for yy in range(9):
                for xx in range(11):
                    e = xx in (0, 10) or yy in (0, 8)
                    if e:
                        im.p(xs + xx, yz + yy, C(col, 1 + (1 if (xx + yy) % 2 == 0 else 0)) if i != 2 else C('gold', 2))
                    else:
                        im.p(xs + xx, yz + yy, tone('plaza', 1.5, xs + xx, yz + yy))
            im.p(xs + 5, yz + 4, C(col, 2))
    for y in range(cy - 7, cy + 8):                       # gold emblem
        for x in range(38, 58):
            dx, dy = (x - 47.5) / 9.0, (y - cy) / 7.0
            d = math.hypot(dx, dy)
            if d <= 1.0:
                if d > 0.78:
                    c = tone('gold', 2.4 - dx * 0.9 - dy * 0.9, x, y)
                elif abs(dx) * 0.9 + abs(dy) < 0.56:
                    c = tone('gold', 2.9 - dx * 1.4 - dy * 1.4, x, y)
                else:
                    c = tone('teal', 1.4, x, y)
                im.p(x, y, c)
    im.p(47, cy - 1, C('foam', 2))
    for x in (3, w - 3):                                  # corner studs
        for y in (3, top - 2):
            im.p(x, y, C('gold', 3))
            im.p(x + 1, y, C('gold', 1))
    im.outline()
    return im


def tier():
    im = Img(48, 46)
    cols = (('purple', 'blue', 'teal', 'red'), ('red', 'teal', 'purple', 'blue'), ('blue', 'red', 'teal', 'purple'))
    for r in range(3):
        y = 1 + r * 14                                     # rows step down towards the viewer
        x0 = 1 + (2 - r) * 2                               # upper rows stand further back: slightly narrower
        w = 46 - (2 - r) * 4
        slab(im, x0, y + 6, w, 5, 5 if r < 2 else 6, 'cobble', tt=2.8, ft=1.3)
        for i in range(4):
            x = 4 + i * 9 + (6 if i > 1 else 0)
            col = cols[r][i]
            box(im, x, y + 1, 8, 6, col, 2.2)             # back rest facing us
            hl(im, x + 1, x + 6, y, C(col, 3))
            hl(im, x + 1, x + 6, y + 2, C(col, 3))
            slab(im, x, y + 7, 8, 3, 2, col, tt=3.0, ft=1.0)   # cushion and its front edge
            im.p(x, y + 11, C('slate', 0))
            im.p(x + 7, y + 11, C('slate', 0))
        for k in range(3):                                # aisle steps
            for xx in range(22, 26):
                im.p(xx, y + 6 + k * 2, C('cobble', 3))
                im.p(xx, y + 7 + k * 2, C('cobble', 1))
        for xx in range(22, 26):
            for yy in range(y + 12, y + 14 if r < 2 else y + 15):
                im.p(xx, yy, C('cobble', 0 if yy == y + 12 else 1))
    im.outline()
    return im


def gatebars():
    im = Img(30, 31)
    for y in range(1, 30):
        for x in range(1, 29):
            dx = (x - 14.5) / 14.0
            arch = 1 + 13 * (1 - math.sqrt(max(0.0, 1 - dx * dx)))
            if y < arch:
                continue
            idx = (x - 14.5) / 10.0
            inner = 5 + 9 * (1 - math.sqrt(max(0.0, 1 - idx * idx))) if abs(idx) < 1 else 99
            if y >= inner:                                 # opening
                c = C('dark', 0)
                if (x - 6) % 4 == 0:                       # vertical bars
                    c = C('slate', 3)
                elif (x - 6) % 4 == 1:
                    c = C('slate', 1)
                if (y - 9) % 7 == 0:                       # cross bars
                    c = C('slate', 2)
                elif (y - 9) % 7 == 1 and (x - 6) % 4 > 1:
                    c = C('dark', 2)
                if y >= 28 and (x - 6) % 4 > 1:
                    c = C('dark', 0)
            else:                                          # stone arch
                seam = (int(math.degrees(math.atan2(y - 15, x - 14.5))) // 22) % 2 if y < 15 else (y // 5) % 2
                t = 2.6 - dx * 0.9 - (0.6 if seam else 0) + (0.4 if y < arch + 1.5 else 0)
                c = tone('cobble', t, x, y)
            im.p(x, y, c)
    box(im, 12, 1, 6, 5, 'cobble', 3.0)                   # keystone
    im.p(14, 3, C('gold', 3))
    im.p(15, 3, C('gold', 2))
    im.outline()
    return im


def trophy_big():
    im = Img(16, 32)
    slab(im, 1, 19, 14, 3, 8, 'cobble', tt=3.0, ft=1.8)   # plinth
    box(im, 4, 23, 8, 3, 'gold', 1.8)                     # plaque
    hl(im, 5, 10, 24, C('gold', 3))
    hl(im, 1, 14, 29, C('cobble', 0))
    for y in range(2, 12):                                # bowl
        u = (y - 2) / 9.0
        hw = 4.4 * math.sqrt(max(0.0, 1 - u * u * 0.9)) if y > 3 else 4.4
        for x in range(int(round(7.5 - hw)), int(round(7.5 + hw)) + 1):
            im.p(x, y, tone('gold', 3.3 - (x - 3.5) * 0.34 - u * 0.5, x, y))
    hl(im, 3, 12, 1, C('gold', 3))
    hl(im, 4, 11, 2, C('gold', 0))                        # dark inside of the rim
    vl(im, 5, 4, 8, C('yellow', 3))
    for y in range(4, 8):                                 # handles
        im.p(1, y, C('gold', 3))
        im.p(14, y, C('gold', 1))
    for x in (2, 13):
        im.p(x, 3, C('gold', 2))
        im.p(x, 8, C('gold', 1))
    box(im, 6, 12, 4, 4, 'gold', 2.0)                     # stem
    box(im, 4, 16, 8, 3, 'gold', 2.4)                     # foot
    im.p(7, 6, C('red', 2))                               # jewel
    im.p(8, 6, C('red', 3))
    im.outline()
    return im


def torch_in():
    im = Img(10, 20 + HANG)
    flame(im, 4.5, 1, 8, 2.4)
    box(im, 2, 9, 6, 2, 'slate', 2.6)                     # cup
    box(im, 3, 11, 4, 1, 'slate', 1.6)
    box(im, 4, 12, 2, 6, 'wood', 2.2)                     # shaft
    hl(im, 3, 6, 14, C('slate', 2))                       # wall bracket
    hl(im, 3, 6, 17, C('slate', 1))
    im.p(4, 18, C('slate', 0))
    im.p(5, 18, C('slate', 0))
    im.outline()
    return im


SPECS = (
    ('i_flasks', flasks, (2, 1), False), ('i_microscope', microscope, (1, 1), False), ('i_easel', easel, (1, 1), False),
    ('i_tripod', tripod, (1, 1), False), ('i_spot', spot, (1, 1), False), ('i_backdrop', backdrop, (3, 1), False),
    ('i_seats', seats, (3, 1), False), ('i_map', wallmap, (0, 0), True), ('i_starchart', starchart, (0, 0), True),
    ('i_notice', noticeboard, (0, 0), True), ('i_cardtable', cardtable, (2, 1), False),
    ('i_treadmill', treadmill, (1, 2), False), ('i_bag', punchbag, (1, 1), False), ('i_horse', horse, (2, 1), False),
    ('i_benchpress', benchpress, (2, 1), False), ('i_hoop', hoop, (0, 0), True), ('i_scoreboard', scoreboard, (0, 0), True),
    ('i_screen', screen, (2, 1), False), ('i_iv', iv, (1, 1), False), ('i_medcab', medcab, (1, 1), False),
    ('i_press', press, (3, 2), False), ('i_paper', paper, (1, 1), False), ('i_console', console, (2, 1), False),
    ('i_radio', radio, (2, 1), False), ('i_lens', lens, (2, 2), False), ('i_anvil', anvil, (1, 1), False),
    ('i_toolwall', toolwall, (0, 0), True), ('i_sacks', sacks, (1, 1), False), ('i_coil', coil, (1, 1), False),
    ('i_oars', oars, (0, 0), True), ('i_net', net, (0, 0), True), ('i_anchor', anchor, (1, 1), False),
    ('i_shelf_metal', shelf_metal, (2, 1), False),
    ('i_altar', altar, (2, 1), False), ('i_brazier', brazier, (1, 1), False), ('i_stalag', stalag, (1, 1), False),
    ('i_crystal', crystal, (1, 1), False), ('i_candles', candles, (1, 1), False), ('i_brokenpillar', brokenpillar, (1, 1), False),
    ('i_orrery', orrery, (2, 1), False), ('i_mural', mural, (0, 0), True), ('i_sarc', sarc, (2, 1), False),
    ('i_dais', dais, (6, 3), False), ('i_tier', tier, (3, 2), False), ('i_gatebars', gatebars, (0, 0), True),
    ('i_trophy_big', trophy_big, (1, 1), False), ('i_torch_in', torch_in, (0, 0), True),
)


def register(reg):
    for name, fn, foot, flat in SPECS:
        reg(name, fn(), foot, flat=flat)


def _dummy():
    im = Img(16, 20)
    blob(im, 7.5, 5, 4, 4, 'skin', 1.4, 3.0)
    box(im, 4, 1, 8, 3, 'wood', 2.0)
    box(im, 4, 9, 8, 7, 'blue', 2.2)
    box(im, 5, 16, 2, 3, 'slate', 1.6)
    box(im, 9, 16, 2, 3, 'slate', 1.6)
    im.outline()
    return im


if __name__ == '__main__':
    import os
    from PIL import Image
    here = os.path.dirname(os.path.abspath(__file__))
    os.makedirs(os.path.join(here, 'out'), exist_ok=True)
    got = []
    register(lambda name, im, foot, flat=False: got.append((name, im, foot, flat)))
    W, pad = 240, 5
    rows, cur, x = [], [], pad
    for g in got:
        if x + g[1].w + pad > W and cur:
            rows.append(cur)
            cur, x = [], pad
        cur.append(g)
        x += g[1].w + pad
    rows.append(cur)
    rh = [max(g[1].h for g in r) + 26 for r in rows]
    canvas = Image.new('RGBA', (W, sum(rh)), RAMP['plank'][2] + (255,))
    px = canvas.load()
    for yy in range(canvas.size[1]):                       # floor tile grid for scale
        for xx in range(W):
            if xx % 16 == 0 or yy % 16 == 0:
                px[xx, yy] = RAMP['plank'][1] + (255,)
    dm = _dummy()
    y = 0
    for r, h in zip(rows, rh):
        x = pad
        for name, im, foot, flat in r:
            canvas.alpha_composite(im.im, (x, y + h - 24 - im.h))
            x += im.w + pad
        canvas.alpha_composite(dm.im, (W - 18, y + h - 24 - 20)) if x < W - 20 else None
        canvas.alpha_composite(dm.im, (pad, y + h - 21))
        y += h
    canvas.resize((W * 4, canvas.size[1] * 4), Image.NEAREST).save(os.path.join(here, 'out', 'props_b.png'))
    k = 0
    yy = 0
    for r, h in zip(rows, rh):                             # one crop per row for close inspection
        canvas.crop((0, yy, W, yy + h)).resize((W * 4, h * 4), Image.NEAREST).save(os.path.join(here, 'out', 'props_b_row%d.png' % k))
        print(k, [(n, i.w, i.h) for n, i, f, fl in r])
        yy += h
        k += 1
