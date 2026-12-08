# -*- coding: utf-8 -*-
"""Pool of lamplight on the ground: a dithered warm ellipse, drawn under everything. The engine shows it only in the
evening and at night."""
from pal import RAMP, Img


def register(reg):
    im = Img(72, 44)
    c = RAMP['yellow'][3]
    for y in range(44):
        for x in range(72):
            d = ((x - 35.5) / 36.0) ** 2 + ((y - 21.5) / 22.0) ** 2
            if d < 0.35 and (x + y) % 2 == 0:
                im.p(x, y, c)
            elif d < 0.75 and x % 2 == 0 and y % 2 == 0:
                im.p(x, y, c)
            elif d < 1.0 and x % 4 == 0 and y % 4 == 0:
                im.p(x, y, c)
    reg('lamp_glow', im, (0, 0), flat=True)
