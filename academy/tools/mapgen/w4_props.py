# -*- coding: utf-8 -*-
"""Props of the port's districts, drawn flat like the older street furniture (w3_town): the hull on the slip, the yard
crane, a rail trolley, timber and drums for the shipyard; boats pulled up and turned over, nets on poles, fish crates
and floats for the fishermen; the monument, a kiosk and cafe tables for the market; cypress, clipped lime, chest tomb
and cross for the church hill; a lemon tree and the lifeguard's chair for the terraces; a loaded wagon for the lanes.

    python3 w4_props.py out.png

Registered through w4_atlas (the fourth group of the object sheet)."""
import math
from pal import RAMP, tone, Img
import objects as O
from objects import blob, line

T = lambda r, t: tuple(RAMP[r][max(0, min(3, int(t)))])
_out = []


def bx(im, x, y, w, h, ramp, t=2.2):
    for yy in range(h):
        for xx in range(w):
            im.p(x + xx, y + yy, tone(ramp, t + (0.5 if xx == 0 or yy == 0 else 0) - (0.6 if xx == w - 1 or yy == h - 1 else 0), x + xx, y + yy))


def add(name, im, foot=(1, 1), flat=False, cast=True):
    im.outline()
    _out.append((name, im, foot, flat, cast))


def hull():
    """A boat half planked on the stocks: keel and ribs open at the bow end, strakes on at the stern, shores under it."""
    im = Img(150, 74)
    keel = lambda x: 56 - int(8 * math.sin(math.pi * min(1.0, max(0.0, (x - 6) / 138.0))) ** 0.8) + (int((16 - x) * 0.9) if x < 16 else 0) * -1
    sheer = lambda x: 22 + int(10 * math.sin(math.pi * (x - 6) / 138.0)) - (int((20 - x) * 0.7) if x < 20 else 0) - (int((x - 128) * 0.5) if x > 128 else 0)
    for x in range(6, 145):
        k, s_ = keel(x) + 6, sheer(x)
        planked = x > 78 + (s_ % 5)
        for y in range(s_, k):
            if planked or (y - s_) > (k - s_) * 0.72:
                st = (y - s_) // 5
                j = (y - s_) % 5 == 4 or (x + st * 9) % 23 == 0
                im.p(x, y, tone('wood', (1.2 if j else 2.5 - (y - s_) * 0.03) + (0.5 if y == s_ else 0), x, y))
            elif (x - 8) % 9 < 2:                                              # the ribs
                im.p(x, y, tone('thatch', 2.6 - (0.9 if (x - 8) % 9 else 0), x, y))
            elif y in (s_, s_ + 1) or y == s_ + (k - s_) // 2:                 # sheer strake and a ribband
                im.p(x, y, T('thatch', 2))
    for x in range(4, 147):                                                    # the keel timber
        for y in range(keel(x) + 6, keel(x) + 9):
            im.p(x, y, tone('wood', 1.3 - (y - keel(x) - 6) * 0.3, x, y))
    for i in range(18):                                                        # stem and stern post
        im.p(5 + i // 6, 54 - i * 2, T('wood', 1)); im.p(6 + i // 6, 54 - i * 2, T('wood', 2)); im.p(5 + i // 6, 53 - i * 2, T('wood', 1)); im.p(6 + i // 6, 53 - i * 2, T('wood', 2))
        im.p(144 - i // 9, 56 - i * 2, T('wood', 1)); im.p(145 - i // 9, 56 - i * 2, T('wood', 2)); im.p(144 - i // 9, 55 - i * 2, T('wood', 1)); im.p(145 - i // 9, 55 - i * 2, T('wood', 2))
    for x in (22, 48, 74, 100, 126):                                           # stocks and shores
        bx(im, x - 5, 64, 12, 5, 'wood', 1.8); bx(im, x - 3, 60, 8, 4, 'thatch', 2.0)
        for i in range(16):
            im.p(x - 12 + i // 2, 70 - i, T('thatch', 2)); im.p(x - 11 + i // 2, 70 - i, T('thatch', 1))
    for x in range(8, 142, 2):                                                 # the slipway's cradle beam
        im.p(x, 69, T('wood', 1)); im.p(x + 1, 69, T('wood', 2))
    bx(im, 84, 10, 2, 26, 'thatch', 2.2); bx(im, 110, 12, 2, 24, 'thatch', 2.2); bx(im, 82, 18, 32, 2, 'plank', 2.4)      # a staging
    for i in range(6):
        bx(im, 96, 20 + i * 4, 5, 1, 'thatch', 1.6)
    return im


def gantry():
    """The yard's crane: a timber tower on a ballast box, a long jib with block and hook."""
    im = Img(96, 118)
    bx(im, 30, 100, 30, 16, 'cobble', 1.8); bx(im, 28, 98, 34, 3, 'cobble', 2.8)
    for y in range(22, 98):                                                    # lattice tower
        w = 9 + (y - 22) * 5 // 76
        im.p(45 - w, y, T('wood', 2)); im.p(46 - w, y, T('wood', 1)); im.p(45 + w, y, T('wood', 1)); im.p(44 + w, y, T('wood', 2))
        ph = (y - 22) % 16
        xx = int(-w + 2 + (2 * w - 4) * ph / 15.0)
        im.p(45 + xx, y, T('thatch', 2)); im.p(45 - xx, y, T('thatch', 1))
        if ph == 0:
            for x in range(45 - w, 46 + w):
                im.p(x, y, T('wood', 2)); im.p(x, y + 1, T('wood', 1))
    bx(im, 34, 12, 24, 12, 'slate', 2.0); bx(im, 32, 9, 28, 4, 'tile', 2.2); bx(im, 38, 15, 6, 5, 'glass', 2.2)       # the cab
    for i in range(52):                                                        # the jib, out to the right
        x, y = 56 + i * 36 // 52, 14 - i * 10 // 52
        im.p(x, y, T('dark', 1)); im.p(x, y + 1, T('slate', 1)); im.p(x, y + 5 - i * 4 // 52, T('slate', 2))
        if i % 6 == 0:
            line(im, x, y + 1, x + 3, y + 5 - i * 4 // 52, T('slate', 1))
    for i in range(30):                                                        # the back stay
        im.p(34 - i * 22 // 30, 12 + i * 12 // 30, T('dark', 1))
    bx(im, 8, 24, 10, 8, 'cobble', 1.6)
    for y in range(6, 60):                                                     # the fall and the hook
        im.p(91, y, T('dark', 1))
    bx(im, 88, 60, 7, 5, 'slate', 2.0); im.p(91, 65, T('dark', 1)); im.p(91, 66, T('dark', 1)); im.p(90, 67, T('dark', 1)); im.p(89, 66, T('dark', 1))
    return im


def trolley():
    im = Img(40, 24)
    bx(im, 2, 12, 36, 5, 'wood', 2.0)
    for x in (9, 30):
        blob(im, x, 19, 4, 4, 'dark', 0.8, 1.6); blob(im, x, 19, 1.5, 1.5, 'slate', 2, 3)
    for i, (x, y, w) in enumerate(((4, 8, 30), (6, 4, 28), (5, 0, 24))):
        for k in range(w // 6):
            bx(im, x + k * 6, y, 6, 4, 'thatch', 2.6 - (k + i) % 2 * 0.5)
    return im


def timber():
    """Sawn baulks stacked with stickers between the layers."""
    im = Img(52, 30)
    for r in range(5):
        y = 24 - r * 5
        for k in range(8 - r % 2):
            bx(im, 2 + k * 6 + (3 if r % 2 else 0), y, 6, 4, 'thatch', 2.7 - ((k * 3 + r) % 3) * 0.4)
            im.p(4 + k * 6 + (3 if r % 2 else 0), y + 2, T('wood', 2))
        if r < 4:
            for x in (8, 26, 44):
                bx(im, x - 2, y - 1, 4, 1, 'wood', 1.4)
    bx(im, 0, 28, 52, 2, 'wood', 1.4)
    return im


def drums():
    im = Img(30, 26)
    for x, y, c in ((1, 8, 'teal'), (11, 8, 'red'), (20, 9, 'slate'), (6, 0, 'slate')):
        bx(im, x, y + 2, 9, 13, c, 2.2); blob(im, x + 4, y + 2, 4.5, 2, c, 2.4, 3.2)
        for yy in (y + 6, y + 11):
            bx(im, x, yy, 9, 1, c, 1.2)
    return im


def sentry():
    im = Img(20, 38)
    for y in range(8, 36):
        for x in range(3, 17):
            st = ((x + y) // 4) % 2
            im.p(x, y, tone('white' if st else 'dark', 2.6 if st else 1.4, x, y))
    bx(im, 6, 16, 8, 20, 'dark', 0.8)
    for i in range(8):
        for x in range(1 + i, 19 - i):
            im.p(x, 8 - i, T('slate', 2 if x < 10 else 1))
    bx(im, 2, 35, 16, 3, 'cobble', 2.0)
    return im


def boat_up(col):
    """A boat turned keel up on the sand."""
    im = Img(58, 22)
    for x in range(2, 56):
        d = (x - 29) / 27.0
        top = 4 + int(11 * d * d * d * d) + (1 if abs(d) > 0.85 else 0)
        for y in range(top, 18):
            st = (y - top) // 4
            j = (y - top) % 4 == 3
            im.p(x, y, tone(col if y > 12 else 'wood', (1.3 if j else 2.6 - st * 0.35), x, y))
    for x in range(6, 52):
        im.p(x, 3 + int(11 * ((x - 29) / 27.0) ** 4), T('dark', 1))
    bx(im, 8, 17, 6, 4, 'thatch', 2.0); bx(im, 42, 17, 6, 4, 'thatch', 2.0)
    return im


def boat_mast(col):
    """A fishing boat pulled up on the sand: mast, furled sail, a prop under the bilge."""
    im = Img(70, 76)
    for x in range(4, 66):
        d = (x - 35) / 31.0
        bot = 70 - int(7 * d * d) - (int((10 - x) * 0.8) if x < 10 else 0)
        top = 56 + int(2 * math.cos(d * 3)) - (4 if x < 10 or x > 60 else 0)
        for y in range(top, bot):
            band = y - top
            im.p(x, y, tone(col if band < 5 else 'white' if band < 7 else 'wood', 2.6 - band * 0.08 - (0.8 if band % 4 == 3 and band > 7 else 0), x, y))
    bx(im, 33, 4, 3, 54, 'thatch', 2.2)
    for i in range(40):                                                        # the yard with its furled sail, the stays
        x, y = 14 + i, 20 - i // 5
        im.p(x, y, T('wood', 1)); im.p(x, y + 1, T('white', 2)); im.p(x, y + 2, T('white', 3)); im.p(x, y + 3, T('white', 1) if i % 5 else T('wood', 1))
    for i in range(50):
        im.p(34 - i * 28 // 50, 6 + i, T('dark', 1)) if i % 2 else None
        im.p(35 + i * 28 // 50, 6 + i, T('dark', 1)) if i % 2 else None
    bx(im, 30, 2, 9, 3, 'red', 2.6)
    for i in range(10):
        im.p(12 + i // 2, 74 - i, T('thatch', 2)); im.p(54 - i // 2, 74 - i, T('thatch', 1))
    bx(im, 24, 60, 6, 3, 'dark', 0.8)
    return im


def nets():
    """Nets hung to dry over a line between poles, floats along the head rope."""
    im = Img(60, 36)
    for x in (4, 30, 55):
        bx(im, x, 4, 2, 31, 'wood', 2.0)
    for x in range(5, 56):
        sag = int(5 * math.sin(math.pi * ((x - 5) % 26) / 26.0))
        y0 = 7 + sag
        im.p(x, y0, T('thatch', 2))
        for y in range(y0 + 1, 26 + sag // 2 + (x * 7 % 3)):
            if (x + y) % 3 == 0 or (x - y) % 3 == 0:
                im.p(x, y, T('teal', 1) if (x // 9) % 2 else T('pine', 2))
        if x % 6 == 0:
            im.p(x, y0 + 1, T('tile', 2)); im.p(x + 1, y0 + 1, T('tile', 3)); im.p(x, y0 + 2, T('tile', 1))
    return im


def fishcrates():
    im = Img(38, 24)
    for i, (x, y) in enumerate(((1, 12), (14, 12), (26, 13), (7, 3), (20, 4))):
        bx(im, x, y, 12, 10 if i < 3 else 9, 'thatch', 2.3)
        for xx in range(x + 1, x + 11):
            im.p(xx, y + 1, T('slate', 3) if (xx + i) % 3 else T('white', 3)); im.p(xx, y + 2, T('slate', 2) if (xx + i) % 4 else T('blue', 2))
        bx(im, x, y + 5, 12, 1, 'wood', 1.4)
    return im


def buoys():
    im = Img(30, 24)
    for x, y, r, c in ((7, 16, 6, 'tile'), (19, 17, 5, 'red'), (13, 8, 6, 'thatch'), (24, 9, 4, 'white')):
        blob(im, x, y, r, r, c, 1.0, 3.2)
        im.p(x, y - r - 1, T('dark', 1)); im.p(x - 1, y - r, T('dark', 1)); im.p(x + 1, y - r, T('dark', 1))
    for i in range(12):
        im.p(2 + i * 2, 22 + (i % 2), T('thatch', 2))
    return im


def monument():
    """A column on a stepped base with a figure on top: the middle of the square."""
    im = Img(48, 96)
    for i, (w, h) in enumerate(((46, 5), (38, 5), (30, 6))):
        bx(im, 24 - w // 2, 91 - i * 5 - (1 if i == 2 else 0), w, h, 'plaza', 2.2 + i * 0.2)
    bx(im, 15, 62, 18, 18, 'cream', 2.4); bx(im, 13, 60, 22, 3, 'cream', 3.0); bx(im, 13, 78, 22, 3, 'cream', 2.0)
    bx(im, 19, 66, 10, 9, 'thatch', 1.4)
    for y in range(26, 60):
        for x in range(19, 29):
            im.p(x, y, tone('cream', 3.0 - (x - 19) * 0.22 - (0.5 if (x - 19) % 3 == 2 else 0), x, y))
    bx(im, 16, 22, 16, 4, 'cream', 2.8); bx(im, 18, 20, 12, 2, 'cream', 2.2)
    blob(im, 24, 8, 3, 3, 'teal', 1.0, 2.6); bx(im, 21, 11, 6, 9, 'teal', 1.8); bx(im, 19, 12, 2, 6, 'teal', 1.4); bx(im, 27, 10, 2, 5, 'teal', 2.0)
    bx(im, 29, 3, 1, 10, 'teal', 1.2)
    return im


def kiosk():
    im = Img(34, 58)
    for y in range(20, 54):
        for x in range(5, 29):
            d = (x - 17) / 12.0
            im.p(x, y, tone('pine', 2.6 - abs(d + 0.3) * 1.6, x, y))
    bx(im, 8, 28, 9, 12, 'glass', 2.0); bx(im, 19, 28, 7, 12, 'cream', 2.6); bx(im, 20, 30, 5, 2, 'red', 2.4); bx(im, 20, 34, 5, 2, 'blue', 2.4)
    bx(im, 6, 40, 22, 2, 'wood', 2.2); bx(im, 5, 52, 24, 4, 'cobble', 2.0)
    for i in range(12):
        for x in range(3 + i, 31 - i):
            im.p(x, 20 - i, tone('teal', 2.8 - abs(x - 14) * 0.12, x, 20 - i))
    bx(im, 2, 20, 30, 2, 'white', 2.6); bx(im, 16, 4, 2, 5, 'thatch', 2.6); blob(im, 17, 3, 2, 2, 'thatch', 2.0, 3.4)
    return im


def cafe(col):
    im = Img(44, 44)
    bx(im, 21, 8, 2, 30, 'wood', 2.0)
    for i in range(10):
        for x in range(22 - 2 * i - 2, 22 + 2 * i + 2):
            seg = (x - 2) // 5
            im.p(x, 2 + i, tone(col if seg % 2 else 'white', 2.8 - i * 0.08 - (0.5 if x > 26 else 0), x, 2 + i))
    blob(im, 22, 30, 8, 3, 'white', 2.0, 3.2); bx(im, 21, 32, 2, 8, 'slate', 1.6); bx(im, 18, 40, 8, 1, 'slate', 1.4)
    for x in (5, 33):
        bx(im, x, 30, 6, 2, 'thatch', 2.6); bx(im, x, 22 if x < 20 else 22, 1 if x < 20 else 1, 9, 'wood', 1.8) if x < 20 else bx(im, x + 5, 22, 1, 9, 'wood', 1.8)
        bx(im, x, 32, 1, 8, 'wood', 1.6); bx(im, x + 5, 32, 1, 8, 'wood', 1.6)
    im.p(20, 28, T('red', 2)); im.p(24, 28, T('glass', 2)); im.p(24, 27, T('glass', 3))
    return im


def cypress():
    im = Img(22, 64)
    bx(im, 10, 54, 3, 9, 'wood', 1.6)
    for y in range(2, 56):
        w = min(9.0, 1.5 + (y - 2) * 0.32) * (1.0 if y < 44 else (56 - y) / 12.0 + 0.2)
        for x in range(int(11 - w), int(11 + w) + 1):
            d = (x - 11) / max(1.0, w)
            im.p(x, y, tone('pine', 1.6 - d * 1.1 + ((x * 5 + y * 3) % 7 == 0) * 0.7 - (0.5 if (x + y * 2) % 9 == 0 else 0), x, y))
    return im


def lime():
    """A pollarded avenue tree: a straight trunk and a clipped, squarish crown."""
    im = Img(34, 62)
    bx(im, 15, 30, 4, 31, 'wood', 1.8)
    for y in range(2, 34):
        for x in range(2, 32):
            dx, dy = (x - 17) / 15.0, (y - 18) / 16.0
            if dx ** 4 + dy ** 4 > 1:
                continue
            l = -(dx * 0.55 + dy * 0.8)
            im.p(x, y, tone('leaf', 1.6 + l * 1.3 + ((x * 7 + y * 5) % 11 == 0) * 0.8, x, y))
    return im


def tomb():
    im = Img(34, 22)
    bx(im, 2, 6, 30, 12, 'cobble', 2.4); bx(im, 0, 3, 34, 4, 'cobble', 3.0); bx(im, 1, 18, 32, 3, 'cobble', 1.8)
    for x in (9, 17, 25):
        bx(im, x - 3, 9, 6, 7, 'cobble', 1.6)
    blob(im, 6, 4, 4, 2, 'leaf', 1.2, 2.2)
    return im


def cross():
    im = Img(18, 34)
    bx(im, 7, 2, 4, 28, 'cobble', 2.6); bx(im, 2, 9, 14, 4, 'cobble', 2.6); bx(im, 4, 29, 10, 4, 'cobble', 2.0)
    blob(im, 9, 11, 5, 5, 'cobble', 9, 9) if False else None
    for a in range(0, 360, 12):
        im.p(int(round(9 + 5.5 * math.cos(math.radians(a)))), int(round(10.5 + 5.5 * math.sin(math.radians(a)))), T('cobble', 2))
    return im


def lemon():
    im = Img(26, 40)
    bx(im, 6, 28, 14, 10, 'tile', 2.2); bx(im, 5, 27, 16, 2, 'tile', 3.0); bx(im, 12, 18, 2, 10, 'wood', 1.8)
    blob(im, 13, 12, 11, 10, 'leaf', 1.0, 3.0, seed=3, speck=0.6)
    for x, y in ((7, 10), (15, 6), (18, 14), (10, 16), (13, 11), (5, 15)):
        im.p(x, y, T('thatch', 3)); im.p(x + 1, y, T('thatch', 2)); im.p(x, y + 1, T('thatch', 2))
    return im


def lifeguard():
    im = Img(26, 46)
    for i in range(30):
        im.p(4 + i // 6, 44 - i, T('white', 2)); im.p(21 - i // 6, 44 - i, T('white', 1))
    for y in (22, 30, 38):
        bx(im, 6 + (44 - y) // 8 - 2, y, 14 - (44 - y) // 4 + 4, 1, 'white', 2.0)
    bx(im, 6, 12, 14, 3, 'white', 2.8); bx(im, 6, 4, 2, 9, 'white', 2.4); bx(im, 18, 4, 2, 9, 'white', 2.0); bx(im, 8, 5, 10, 6, 'red', 2.4)
    blob(im, 22, 20, 3, 3, 'red', 1.6, 3.0); blob(im, 22, 20, 1.2, 1.2, 'white', 3, 3)
    return im


def wagon():
    im = Img(62, 34)
    bx(im, 6, 14, 44, 8, 'plank', 2.2); bx(im, 6, 12, 44, 2, 'wood', 2.4)
    for x in (16, 40):
        blob(im, x, 25, 7, 7, 'wood', 0.8, 2.0); blob(im, x, 25, 5, 5, 'plank', 9, 9) if False else None
        for a in range(0, 360, 45):
            line(im, x, 25, int(round(x + 5 * math.cos(math.radians(a)))), int(round(25 + 5 * math.sin(math.radians(a)))), T('thatch', 2))
        blob(im, x, 25, 1.5, 1.5, 'slate', 2, 3)
    for i in range(12):
        im.p(50 + i, 17 + i // 3, T('wood', 2)); im.p(50 + i, 18 + i // 3, T('wood', 1))
    for x in (9, 21, 33):
        bx(im, x, 2, 11, 11, 'wood', 2.2); bx(im, x, 4, 11, 1, 'slate', 1.6); bx(im, x, 10, 11, 1, 'slate', 1.6); blob(im, x + 5, 2, 5.5, 2, 'thatch', 2.0, 3.0)
    return im


def build():
    if _out:
        return _out
    add('p4_hull', hull(), (9, 3), cast=False)
    add('p4_gantry', gantry(), (2, 1))
    add('p4_trolley', trolley(), (2, 1))
    add('p4_timber', timber(), (3, 1))
    add('p4_drums', drums(), (2, 1))
    add('p4_sentry', sentry(), (1, 1))
    for c in ('red', 'blue', 'teal'):
        add('p4_boat_up_' + c, boat_up(c), (3, 1))
        add('p4_boat_mast_' + c, boat_mast(c), (4, 1))
    add('p4_nets', nets(), (3, 1))
    add('p4_fishcrates', fishcrates(), (2, 1))
    add('p4_buoys', buoys(), (1, 1))
    add('p4_monument', monument(), (3, 2))
    add('p4_kiosk', kiosk(), (2, 1))
    for c in ('red', 'blue', 'leaf'):
        add('p4_cafe_' + c, cafe(c), (2, 1))
    add('p4_cypress', cypress(), (1, 1))
    add('p4_lime', lime(), (1, 1))
    add('p4_tomb', tomb(), (2, 1))
    add('p4_cross', cross(), (1, 1))
    add('p4_lemon', lemon(), (1, 1))
    add('p4_lifeguard', lifeguard(), (1, 1))
    add('p4_wagon', wagon(), (3, 1))
    return _out


def register(reg0):
    for name, im, foot, flat, cast in build():
        reg0(name, im, foot, flat=flat, cast=cast)


if __name__ == '__main__':
    import sys
    from PIL import Image
    L = build()
    sheet = Image.new('RGBA', (900, 260), (150, 150, 140, 255))
    x, y = 2, 2
    for name, im, foot, flat, cast in L:
        if x + im.w + 4 > 900:
            x, y = 2, y + 126
        sheet.alpha_composite(im.im, (x, y + 122 - im.h))
        x += im.w + 4
    sheet = sheet.resize((1800, 520), Image.NEAREST)
    sheet.save(sys.argv[1])
    print(len(L), 'sprites')
