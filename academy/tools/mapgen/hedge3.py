# -*- coding: utf-8 -*-
"""Hedge as a solid block one tile square: leafy top and leafy front. Pieces join without seams in rows AND in
columns, so a hedge running up the screen reads as one long wall seen from above, not as stacked fronts."""
from pal import RAMP, tone, vnoise
import m3
_h, _s = vnoise(91)


def leafy(base):
    def tex(u, v):
        x, y = int(u), int(v)
        t = base + (0.9 if _h(x // 2, y // 2) > 0.72 else 0) - (0.9 if _h(x // 2 + 7, y // 2 + 3) > 0.8 else 0)
        if (x + (y // 3) * 2) % 5 == 0 and y % 3 == 0:
            t += 0.5                                     # leaf tips
        return ('leaf', t)
    return tex


def register(reg):
    M = m3.Model()
    M.box(0, 0, 0, 16, 16, 11, tex=leafy(1.9), top=leafy(1.6))
    im, foot = M.render(0, outline=False)
    # the foot of the front face sits in its own shade
    for x in range(im.w):
        for y in range(im.h - 3, im.h):
            if im.get(x, y)[3]:
                im.p(x, y, RAMP['leaf'][0] if y >= im.h - 2 or (x + y) % 2 == 0 else RAMP['leaf'][1])
    from pal import OUTLINE, Img
    bb = im.im.getbbox()
    c_ = Img(bb[2] - bb[0], bb[3] - bb[1])
    c_.im = im.im.crop(bb)
    c_.px = c_.im.load()
    im = c_
    # sixteen pieces by neighbours (bit 1 north, 2 east, 4 south, 8 west): the dark outline runs only along the sides
    # where the hedge ends, so a run in any direction has one unbroken contour and no seams
    for m in range(16):
        o = Img(im.w, im.h)
        o.paste(im, 0, 0)
        for y in range(o.h):
            for x in range(o.w):
                if not o.get(x, y)[3]:
                    continue
                if (not m & 1 and y == 0) or (not m & 2 and x == o.w - 1) or (not m & 8 and x == 0) or (not m & 4 and y == o.h - 1):
                    o.p(x, y, OUTLINE)
                elif y == o.h - 12 and not m & 4:
                    o.p(x, y, RAMP['leaf'][0])           # the edge between top and front
        reg('hedge' if m == 0 else 'hedge_%d' % m, o, (1, 1))
