# -*- coding: utf-8 -*-
"""Chipset B: everything that stands on the ground — trees, props and the island's landmarks.

All sprites share the palette ramps, the light from the top left and the 2x2 dither of pal.py, and get the same
one-pixel dark outline. Each sprite is returned with a footprint (tiles that block) so maps can be built from them."""
import math
from pal import T, RAMP, tone, vnoise, Img, OUTLINE

_h, _s = vnoise(23)


def blob(im, cx, cy, rx, ry, ramp, lo=0.4, hi=3.0, seed=0, speck=None):
    """Shaded ellipse: lit from the top left, dithered between tones, optional leaf specks."""
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            dx, dy = (x - cx) / rx, (y - cy) / ry
            if dx * dx + dy * dy > 1.0:
                continue
            l = -(dx * 0.55 + dy * 0.8)
            t = lo + (hi - lo) * (l * 0.5 + 0.5)
            if speck and _h(x + seed * 7, y + seed * 3) > 0.86:
                t += speck
            im.p(x, y, tone(ramp, t, x, y))


def box(im, x0, y0, w, h, ramp, base=2.0, light=1.0, shade=1.0, tex=None):
    """Front face of a box: light strip on the left, shade strip on the right, optional texture callback."""
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            t = base
            if x - x0 < 2:
                t += light * 0.6
            if x0 + w - 1 - x < 3:
                t -= shade * 0.7
            if tex:
                t += tex(x - x0, y - y0)
            im.p(x, y, tone(ramp, t, x, y))


def line(im, x0, y0, x1, y1, col):
    n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
    for i in range(n + 1):
        t = i / max(1, n)
        im.p(int(round(x0 + (x1 - x0) * t)), int(round(y0 + (y1 - y0) * t)), col)


def ground_shadow(im, cx, y, rx, ry=2):
    """Flat cast shadow under an object, dithered so it reads on any ground."""
    for yy in range(y - ry, y + ry + 1):
        for xx in range(cx - rx, cx + rx + 1):
            if ((xx - cx) / rx) ** 2 + ((yy - y) / max(1, ry)) ** 2 <= 1 and (xx + yy) % 2 == 0 and im.get(xx, yy)[3] == 0:
                im.p(xx, yy, RAMP['dark'][1])


# ───────────────────────────── nature ─────────────────────────────
def tree(variant=0, ramp='leaf', w=48, h=56):
    im = Img(w, h)
    cx = w // 2
    for y in range(h - 20, h - 2):
        for x in range(cx - 3, cx + 3):
            t = 2.2 - (x - cx + 3) * 0.4 + (0.5 if (y + x) % 5 == 0 else 0)
            im.p(x, y, tone('wood', t, x, y))
    for dx in (-4, 3):
        im.p(cx + dx, h - 3, RAMP['wood'][1])
        im.p(cx + dx, h - 4, RAMP['wood'][1])
    lobes = [(-12, 4, 11, 9), (11, 5, 12, 9), (0, 9, 13, 9), (-5, -5, 12, 10), (7, -6, 11, 9), (0, -12, 9, 7)]
    if variant % 2:
        lobes = [(-13, 2, 10, 9), (12, 2, 11, 10), (-2, 8, 14, 9), (-7, -7, 10, 9), (6, -8, 12, 9), (-1, -13, 8, 6)]
    cy = h - 34
    for i, (dx, dy, rx, ry) in enumerate(sorted(lobes, key=lambda l: l[1])):
        blob(im, cx + dx, cy + dy, rx, ry, ramp, 0.2, 3.2, seed=i + variant * 5, speck=0.7)
    im.outline()
    ground_shadow(im, cx, h - 2, 12, 2)
    return im


def palm(variant=0):
    w, h = 40, 56
    im = Img(w, h)
    lean = 5 if variant % 2 == 0 else -5
    top = (w // 2 + lean, 14)
    for i in range(34):
        t = i / 33.0
        x = int(w // 2 + lean * (1 - t) ** 1.5 * 1.0 - lean * 0.0)
        y = h - 3 - i
        x = int(w // 2 + lean * (t ** 1.6))
        for dx in (-1, 0, 1):
            tt = 2.3 - dx * 0.7 - (0.9 if i % 4 == 0 else 0)
            im.p(x + dx, y, tone('wood', tt, x + dx, y))
    fronds = [(-17, -3), (-14, 7), (-8, -10), (0, -12), (9, -10), (15, 6), (17, -2), (3, 10), (-4, 11)]
    for i, (dx, dy) in enumerate(fronds):
        n = 16
        for s in range(n + 1):
            u = s / n
            x = top[0] + dx * u
            y = top[1] + dy * u + 7 * u * u - 2 * u
            wdt = 1 + int(2.2 * math.sin(u * math.pi))
            for k in range(-wdt, wdt + 1):
                yy = int(y + k)
                tt = 2.6 - (k + wdt) * 0.5 + (0.6 if (s + i) % 3 == 0 else 0)
                im.p(int(x), yy, tone('palm', tt, int(x), yy))
    for dx, dy in ((-1, 1), (2, 2), (0, 3)):
        im.p(top[0] + dx, top[1] + dy, RAMP['orange'][1])
    im.outline()
    ground_shadow(im, w // 2, h - 2, 7, 1)
    return im


def pine():
    w, h = 32, 56
    im = Img(w, h)
    cx = w // 2
    for y in range(h - 10, h - 2):
        for x in range(cx - 2, cx + 2):
            im.p(x, y, tone('wood', 2.0 - (x - cx + 2) * 0.5, x, y))
    for tier in range(4):
        ty = 6 + tier * 10
        half = 5 + tier * 3
        for y in range(ty, ty + 14):
            u = (y - ty) / 13.0
            hw = int(1 + half * u)
            for x in range(cx - hw, cx + hw + 1):
                t = 2.6 - ((x - cx) / max(1, hw)) * 1.1 - u * 0.8 + (0.6 if _h(x, y + tier) > 0.8 else 0)
                if y == ty + 13 and (x + tier) % 3 == 0:
                    continue
                im.p(x, y, tone('pine', t, x, y))
    im.outline()
    ground_shadow(im, cx, h - 2, 8, 1)
    return im


def fruit_tree():
    im = tree(0, 'leaf', 40, 44)
    for i in range(9):
        x, y = 8 + int(_h(i, 91) * 24), 6 + int(_h(i, 92) * 18)
        if im.get(x, y)[3] and im.get(x, y)[:3] != OUTLINE:
            im.p(x, y, RAMP['orange'][2])
            im.p(x + 1, y, RAMP['orange'][1])
    return im


def bush(ramp='leaf', flowers=None):
    im = Img(16, 14)
    blob(im, 5, 8, 5, 4, ramp, 0.3, 3.1, 1, 0.7)
    blob(im, 10, 7, 5, 5, ramp, 0.3, 3.1, 2, 0.7)
    if flowers:
        for i in range(4):
            im.p(3 + int(_h(i, 5) * 10), 4 + int(_h(i, 6) * 6), RAMP[flowers][3])
    im.outline()
    return im


def fern():
    im = Img(16, 12)
    for i, (dx, dy) in enumerate([(-7, -4), (-5, -8), (0, -10), (5, -8), (7, -4)]):
        for s in range(8):
            u = s / 7.0
            x, y = int(8 + dx * u), int(11 + dy * u + 2 * u * u)
            im.p(x, y, tone('palm', 2.8 - u, x, y))
            if s % 2:
                im.p(x, y + 1, RAMP['palm'][0])
    im.outline()
    return im


def rock(big=False, ramp='rock'):
    w, h = (30, 22) if big else (14, 11)
    im = Img(w, h)
    blob(im, w / 2 - 0.5, h / 2 + 1, w / 2 - 1.5, h / 2 - 2, ramp, 0.3, 3.0)
    for i in range(3 if big else 1):
        x0 = int(w * (0.3 + 0.2 * i))
        line(im, x0, int(h * 0.3), x0 + 3, int(h * 0.75), RAMP[ramp][0])
    im.outline()
    return im


def flowers(col):
    im = Img(16, 16)
    for i in range(6):
        x, y = 2 + int(_h(i, 31 + len(col)) * 12), 3 + int(_h(i, 32) * 10)
        im.p(x, y + 1, RAMP['grass'][0])
        im.p(x, y, RAMP[col][3])
        im.p(x + 1, y, RAMP[col][2])
        im.p(x, y - 1, RAMP[col][2])
    return im


def tallgrass(ramp='grass'):
    im = Img(16, 16)
    for i in range(9):
        x = 1 + int(_h(i, 41) * 14)
        y0 = 8 + int(_h(i, 42) * 6)
        for k in range(5):
            im.p(x + (1 if k > 2 and i % 2 else 0), y0 - k, tone(ramp, 1.2 + k * 0.5, x, y0 - k))
    return im


def log():
    im = Img(26, 9)
    for y in range(2, 8):
        for x in range(2, 24):
            im.p(x, y, tone('wood', 2.8 - (y - 2) * 0.45 + (0.4 if x % 6 == 0 else 0), x, y))
    blob(im, 23, 4.5, 2.5, 3, 'cream', 1.0, 3.0)
    im.outline()
    return im


# ───────────────────────────── props ─────────────────────────────
def lamp():
    im = Img(12, 30)
    for y in range(8, 29):
        im.p(5, y, RAMP['slate'][2])
        im.p(6, y, RAMP['slate'][0])
    box(im, 3, 2, 6, 6, 'yellow', 2.6)
    for x in range(2, 10):
        im.p(x, 1, RAMP['slate'][1])
        im.p(x, 8, RAMP['slate'][1])
    box(im, 3, 27, 6, 2, 'slate', 1.5)
    im.outline()
    return im


def bench():
    im = Img(28, 14)
    box(im, 1, 2, 26, 4, 'plank', 2.4)
    box(im, 1, 7, 26, 3, 'plank', 1.8)
    for x in (3, 23):
        box(im, x, 6, 2, 7, 'slate', 1.2)
    im.outline()
    return im


def sign():
    im = Img(16, 20)
    box(im, 7, 9, 2, 10, 'wood', 1.6)
    box(im, 1, 1, 14, 9, 'plank', 2.4)
    for y in (3, 5, 7):
        for x in range(3, 13):
            if _h(x, y) > 0.3:
                im.p(x, y, RAMP['wood'][0])
    im.outline()
    return im


def crate(ramp='plank'):
    im = Img(14, 14)
    box(im, 1, 3, 12, 10, ramp, 1.8, tex=lambda x, y: -0.8 if x in (0, 11) or y in (0, 9) else (0.5 if y == 1 else 0))
    for i in range(10):
        im.p(2 + i, 4 + i * 8 // 10, RAMP[ramp][0])
    box(im, 1, 1, 12, 2, ramp, 2.8)
    im.outline()
    return im


def barrel():
    im = Img(12, 15)
    for y in range(2, 14):
        hw = 4 + (1 if 4 < y < 11 else 0)
        for x in range(6 - hw, 6 + hw):
            t = 2.6 - (x - (6 - hw)) * 0.3
            if y in (4, 11):
                im.p(x, y, tone('slate', 2.4 - (x - 2) * 0.2, x, y))
            else:
                im.p(x, y, tone('wood', t, x, y))
    blob(im, 5.5, 2.5, 4, 1.5, 'wood', 1.5, 3.0)
    im.outline()
    return im


def fence():
    im = Img(16, 12)
    for x in (1, 8):
        box(im, x, 1, 2, 10, 'plank', 2.2)
    box(im, 0, 3, 16, 2, 'plank', 2.6)
    box(im, 0, 7, 16, 2, 'plank', 1.8)
    return im


def chainfence():
    im = Img(16, 18)
    for y in range(2, 17):
        for x in range(16):
            if (x + y) % 4 == 0 or (x - y) % 4 == 0:
                im.p(x, y, RAMP['cobble'][2])
    for x in (0, 15):
        for y in range(1, 18):
            im.p(x, y, RAMP['slate'][2])
    for x in range(16):
        im.p(x, 1, RAMP['slate'][3])
    return im


def boat(col='red'):
    im = Img(34, 16)
    for y in range(5, 14):
        ins = (y - 5) // 2 if y > 9 else 0
        for x in range(2 + ins, 32 - ins):
            t = 2.4 - (y - 5) * 0.2
            im.p(x, y, tone(col if y < 9 else 'white', t, x, y))
    for x in range(4, 30):
        im.p(x, 6, RAMP['wood'][1])
    box(im, 12, 4, 10, 2, 'plank', 2.4)
    im.outline()
    return im


def bonfire(frame=0):
    im = Img(24, 22)
    for i in range(10):
        a = i / 10.0 * 2 * math.pi
        blob(im, 12 + 9 * math.cos(a), 16 + 4 * math.sin(a), 2.4, 1.8, 'rock', 0.6, 3.0)
    for i, (x0, x1) in enumerate(((6, 18), (8, 16))):
        line(im, x0, 17 - i, x1, 15 + i, RAMP['wood'][1 + i])
    for y in range(4, 16):
        u = (y - 4) / 11.0
        hw = int(1 + 4 * u)
        for x in range(12 - hw, 12 + hw + 1):
            flick = (x + y + frame * 2) % 3 == 0
            t = 3.2 - abs(x - 12) / max(1, hw) * 2.0 - (1 - u) * 0.6 + (0.5 if flick else 0)
            im.p(x + (1 if frame and y < 8 else 0), y, tone('lava', t, x, y))
    im.outline()
    return im


def tent(col='teal'):
    im = Img(34, 26)
    for y in range(3, 24):
        u = (y - 3) / 20.0
        hw = int(2 + 14 * u)
        for x in range(17 - hw, 17 + hw + 1):
            t = 2.6 - (x - 17) / max(1, hw) * 1.0 + (0.5 if (x - 17) % 6 == 0 else 0)
            im.p(x, y, tone(col, t, x, y))
    for y in range(12, 24):
        hw = int((y - 12) / 3)
        for x in range(17 - hw, 17 + hw + 1):
            im.p(x, y, RAMP['dark'][1])
    im.outline()
    return im


def stall(col='red'):
    im = Img(34, 34)
    for x in (3, 29):
        box(im, x, 10, 2, 22, 'wood', 2.0)
    box(im, 3, 20, 28, 10, 'plank', 2.0, tex=lambda x, y: -0.7 if y % 5 == 0 else 0)
    for i in range(6):
        blob(im, 7 + i * 4, 19, 2, 2, ['orange', 'red', 'yellow', 'leaf', 'pink', 'blue'][i], 1.0, 3.0)
    for y in range(2, 12):
        for x in range(1, 33):
            stripe = ((x - 1) // 4) % 2 == 0
            t = 2.8 - (y - 2) * 0.12
            if y == 11 and (x // 2) % 2:
                continue
            im.p(x, y, tone(col if stripe else 'white', t, x, y))
    im.outline()
    return im


def fountain():
    im = Img(48, 48)
    blob(im, 24, 36, 21, 9, 'cobble', 1.0, 3.0)
    blob(im, 24, 35, 18, 7, 'sea', 1.2, 3.0)
    box(im, 21, 22, 6, 13, 'cobble', 2.0)
    # the founder, a small bronze figure fanning cards
    box(im, 22, 10, 4, 12, 'gold', 1.6)
    blob(im, 24, 7, 3, 3, 'gold', 1.0, 3.0)
    line(im, 26, 12, 31, 7, RAMP['gold'][2])
    for i in range(4):
        box(im, 29 + i * 2, 3 + abs(i - 1), 2, 4, 'white', 2.4)
    for i in range(5):
        a = -0.8 + i * 0.4
        for s in range(12):
            x = 24 + (s * 1.3) * math.sin(a)
            y = 22 - 6 * (s / 11.0) + 10 * (s / 11.0) ** 2
            im.p(int(x), int(y), RAMP['foam'][2 if s % 2 else 1])
    im.outline()
    return im


# ───────────────────────────── buildings ─────────────────────────────
ICONS = {
    'book': ['.#####.', '#.....#', '#.#.#.#', '#.....#', '#.#.#.#', '#.....#', '.#####.'],
    'cards': ['.####..', '.#..##.', '.#..#.#', '.#..#.#', '.####.#', '..#...#', '..#####'],
    'fork': ['#.#.#..', '#.#.#..', '#####..', '..#....', '..#....', '..#....', '..#....'],
    'cross': ['..###..', '..###..', '#######', '#######', '#######', '..###..', '..###..'],
    'bell': ['...#...', '..###..', '.#####.', '.#####.', '#######', '...#...', '..###..'],
    'drop': ['...#...', '..###..', '..###..', '.#####.', '.#####.', '.#####.', '..###..'],
    'mask': ['.#####.', '#######', '#.###.#', '#######', '##...##', '.#####.', '..###..'],
    'coin': ['..###..', '.#####.', '##.#.##', '##.#.##', '##.#.##', '.#####.', '..###..'],
    'fish': ['.......', '..###.#', '.#####.', '#.#####', '.#####.', '..###.#', '.......'],
    'cup': ['.......', '#####..', '#####.#', '#####.#', '#####..', '.###...', '#####..'],
    'mug': ['.......', '.####..', '.####.#', '.####.#', '.####..', '.####..', '.......'],
    'anchor': ['..###..', '..#.#..', '...#...', '.#####.', '...#...', '#..#..#', '.#####.'],
    'hat': ['.......', '..###..', '..###..', '..###..', '#######', '.......', '.......'],
    'star': ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '#.....#'],
    'bed': ['.......', '#......', '#..###.', '#######', '#######', '#.....#', '.......'],
    'gear': ['.#.#.#.', '#######', '.##.##.', '###.###', '.##.##.', '#######', '.#.#.#.'],
    'leaf': ['....##.', '..####.', '.#####.', '.####..', '.###...', '.#.....', '#......'],
    'dumb': ['.......', '##...##', '##...##', '#######', '##...##', '##...##', '.......'],
    'mic': ['..###..', '..###..', '..###..', '.#.#.#.', '..###..', '...#...', '..###..'],
    'pen': ['.....##', '....###', '...###.', '..###..', '.###...', '##.....', '#......'],
    'eye': ['.......', '..###..', '.#...#.', '#..#..#', '.#...#.', '..###..', '.......'],
    'game': ['.......', '.#####.', '#.#...#', '###.#.#', '#.#...#', '.#####.', '.......'],
}


def icon(im, x, y, name, col):
    for j, row in enumerate(ICONS[name]):
        for i, ch in enumerate(row):
            if ch == '#':
                im.p(x + i, y + j, col)


def window(im, x, y, w=6, h=7, lit=False, shutter=None, arch=False):
    for yy in range(h):
        for xx in range(w):
            if arch and yy == 0 and xx in (0, w - 1):
                continue
            edge = xx in (0, w - 1) or yy in (0, h - 1)
            if edge:
                im.p(x + xx, y + yy, RAMP['white'][3] if not lit else RAMP['gold'][1])
            else:
                t = 0.8 + (1.6 if xx + yy < 4 else 0) + (0.8 if xx == 1 else 0)
                im.p(x + xx, y + yy, tone('yellow' if lit else 'glass', t if not lit else 2.4, x + xx, y + yy))
    for yy in range(1, h - 1):
        im.p(x + w // 2, y + yy, RAMP['white'][2])
    for xx in range(w):
        im.p(x + xx, y + h, RAMP['dark'][2])               # sill shadow
    if shutter:
        for yy in range(h):
            for sx in (x - 2, x - 1, x + w, x + w + 1):
                im.p(sx, y + yy, RAMP[shutter][2 if yy % 2 else 1])


def door(im, x, y, w=8, h=12, ramp='wood', arch=True):
    for yy in range(h):
        for xx in range(w):
            if arch and yy < 2 and (xx < 2 - yy or xx > w - 3 + yy):
                continue
            t = 2.2 - xx * 0.12 - (0.7 if xx == w // 2 else 0)
            im.p(x + xx, y + yy, tone(ramp, t, x + xx, y + yy))
    im.p(x + w - 2, y + h // 2, RAMP['gold'][3])
    for xx in range(-1, w + 1):
        im.p(x + xx, y + h, RAMP['cobble'][3])
        im.p(x + xx, y + h + 1, RAMP['cobble'][1])


def roof(im, x0, y0, w, h, style, ramp):
    """Roof seen from the front, slightly from above: rows get darker towards the eaves, ridge is lit."""
    for y in range(h):
        u = y / max(1, h - 1)
        inset = int((1 - u) * (5 if style in ('tile', 'slate', 'thatch') else 0))
        for x in range(inset, w - inset):
            if style == 'tile':
                t = 2.8 - u * 1.2 - (0.9 if y % 4 == 3 else 0) + (0.5 if (x + (y // 4) * 2) % 4 == 0 else 0)
            elif style == 'slate':
                t = 2.6 - u * 1.0 - (0.8 if y % 3 == 2 else 0) - (0.4 if (x + y // 3 * 3) % 6 == 0 else 0)
            elif style == 'thatch':
                t = 2.8 - u * 1.3 + (0.7 if _h(x, y) > 0.7 else 0) - (0.6 if (x + y) % 5 == 0 else 0)
            else:                                           # flat roof with parapet
                t = 2.4 if y < 2 else (1.0 if y == 2 else 1.8)
            if x - inset < 2:
                t += 0.5
            if w - inset - 1 - x < 3:
                t -= 0.6
            im.p(x0 + x, y0 + y, tone(ramp, t, x0 + x, y0 + y))
    if style != 'flat':
        for x in range(5, w - 5):
            im.p(x0 + x, y0, RAMP[ramp][3])
        for x in range(w):
            im.p(x0 + x, y0 + h, RAMP['dark'][1])            # eaves shadow on the wall
            im.p(x0 + x, y0 + h + 1, RAMP['dark'][2] if x % 2 else None)


def building(wt, wall='cream', rooft='tile', roofr='tile', floors=1, icon_name=None, awning=None, arcade=False, shutter=None,
             trim=None, lit=False, door_ramp='wood', chimney=False, wall_tex='plaster'):
    """A front-view house: wt tiles wide. Returns the sprite; the door is centred on the bottom edge."""
    w = wt * T
    hr = 12 + (wt >= 5) * 4
    hw = 18 + (floors - 1) * 15
    h = hr + hw + 4
    im = Img(w, h)

    def tex(x, y):
        if wall_tex == 'brick':
            return -0.9 if (y % 4 == 0 or (x + (y // 4) * 4) % 8 == 0) else 0
        if wall_tex == 'board':
            return -0.8 if y % 4 == 0 else (0.4 if y % 4 == 1 else 0)
        if wall_tex == 'stone':
            return -0.9 if (y % 6 == 0 or (x + (y // 6) * 5) % 10 == 0) else (0.5 if y % 6 == 1 else 0)
        return 0.4 if _h(x // 3, y // 2) > 0.85 else 0
    box(im, 1, hr, w - 2, hw, wall, 2.3, tex=tex)
    if trim:
        for x in range(1, w - 1):
            im.p(x, hr + hw - 4, RAMP[trim][2])
            im.p(x, hr + hw - 3, RAMP[trim][1])
    roof(im, 0, 0, w, hr, rooft, roofr)
    if chimney:
        box(im, w - 14, -0 + 1, 5, 8, 'brick', 2.0)
    dx = w // 2 - 4
    base = hr + hw
    if arcade:
        n = max(2, wt - 1)
        aw = (w - 6) // n
        for i in range(n):
            ax = 3 + i * aw
            for yy in range(13):
                for xx in range(1, aw - 1):
                    if yy < 3 and (xx < 3 - yy or xx > aw - 4 + yy):
                        continue
                    # depth: shaded walk, back wall with a door, floor lit by the opening
                    if yy > 9:
                        c = tone('plaza', 1.4 + (0.8 if xx < aw // 2 else 0), ax + xx, yy)
                    elif xx < 3:
                        c = RAMP['dark'][3]
                    else:
                        c = tone(wall, 0.8, ax + xx, yy)
                    im.p(ax + xx, base - 13 + yy, c)
            if i != n // 2:
                box(im, ax + aw // 2 - 2, base - 9, 4, 6, 'wood', 1.2)
        dx = 3 + (n // 2) * aw + aw // 2 - 4
        door(im, dx, base - 11, 8, 9, door_ramp)
    else:
        door(im, dx, base - 13, 8, 11, door_ramp)
        for i in range(wt):
            wx = i * T + 5
            if abs(wx + 3 - (dx + 4)) < 9:
                continue
            window(im, wx, base - 13, 6, 7, lit, shutter)
    for f in range(1, floors):
        for i in range(wt):
            window(im, i * T + 5, base - 13 - f * 15, 6, 7, lit, shutter, arch=True)
    if awning:
        for yy in range(5):
            for x in range(2, w - 2):
                stripe = (x // 4) % 2 == 0
                if yy == 4 and (x // 2) % 2:
                    continue
                im.p(x, base - 19 + yy, tone(awning if stripe else 'white', 2.8 - yy * 0.3, x, yy))
    if icon_name:
        sx = dx - 1
        box(im, sx, base - 26 if (awning or arcade or floors > 1) else hr + 1, 10, 9, 'plank', 2.6)
        icon(im, sx + 1, (base - 26 if (awning or arcade or floors > 1) else hr + 1) + 1, icon_name, RAMP['dark'][0])
    for x in range(1, w - 1):
        im.p(x, base, RAMP['dark'][2])
    im.outline()
    return im


def bungalow(col='teal', lit=False):
    w, h = 40, 46
    im = Img(w, h)
    for x in (5, 13, 26, 34):
        box(im, x, 34, 2, 10, 'wood', 1.6)
    box(im, 2, 31, 36, 4, 'plank', 2.2)
    box(im, 4, 16, 32, 15, col, 2.2, tex=lambda x, y: -0.8 if y % 4 == 0 else (0.5 if _h(x // 3, y // 4) > 0.8 else 0))
    door(im, 16, 20, 7, 10, 'wood', arch=False)
    window(im, 7, 20, 6, 6, lit, shutter='red')
    window(im, 27, 20, 6, 6, lit)
    roof(im, 0, 2, w, 14, 'thatch', 'thatch')
    for i in range(5):
        box(im, 15 + i, 35 + i * 2, 9, 2, 'plank', 2.6 - i * 0.2)
    im.outline()
    return im


def clock_tower():
    w, h = 32, 88
    im = Img(w, h)
    box(im, 6, 26, 20, 60, 'white', 2.3, tex=lambda x, y: -0.7 if y % 12 == 0 else 0)
    for y in range(4, 26):
        u = (y - 4) / 21.0
        hw = int(2 + 10 * u)
        for x in range(16 - hw, 16 + hw + 1):
            im.p(x, y, tone('blue', 2.8 - (x - 16) / max(1, hw) * 1.2 - (0.6 if y % 4 == 3 else 0), x, y))
    box(im, 15, 0, 2, 5, 'gold', 2.5)
    blob(im, 15.5, 38, 7, 7, 'cream', 2.2, 3.0)
    for a in range(12):
        im.p(int(15.5 + 6 * math.sin(a * math.pi / 6)), int(38 - 6 * math.cos(a * math.pi / 6)), RAMP['dark'][1])
    line(im, 15, 38, 15, 33, RAMP['dark'][0])
    line(im, 15, 38, 19, 40, RAMP['dark'][0])
    for yy in (52, 64):
        window(im, 13, yy, 6, 7, arch=True)
    door(im, 12, 74, 8, 11)
    im.outline()
    return im


def tower(ramp='white', trimr='gold', floors=7, wt=4):
    w = wt * T
    h = 20 + floors * 14 + 6
    im = Img(w, h)
    box(im, 2, 14, w - 4, h - 16, ramp, 2.4)
    for f in range(floors):
        y = 20 + f * 14
        for i in range(wt):
            window(im, i * T + 5, y, 6, 8, lit=(f + i) % 5 == 0)
        for x in range(2, w - 2):
            im.p(x, y + 11, RAMP[trimr][2])
    # crown
    for x in range(0, w):
        for y in range(8, 14):
            im.p(x, y, tone(trimr, 2.8 - (y - 8) * 0.3 - (x / w) * 0.8, x, y))
    for i in range(wt * 2):
        box(im, 1 + i * 8, 3, 4, 5, trimr, 2.4)
    door(im, w // 2 - 5, h - 15, 10, 13, 'glass')
    im.outline()
    return im


def lighthouse():
    w, h = 32, 84
    im = Img(w, h)
    for y in range(18, 82):
        u = (y - 18) / 63.0
        hw = int(6 + 5 * u)
        band = ((y - 18) // 11) % 2 == 0
        for x in range(16 - hw, 16 + hw + 1):
            im.p(x, y, tone('red' if band else 'white', 2.6 - (x - 16) / hw * 1.2, x, y))
    box(im, 8, 14, 16, 4, 'slate', 2.0)
    box(im, 10, 6, 12, 8, 'yellow', 2.6)
    for x in (10, 15, 21):
        for y in range(6, 14):
            im.p(x, y, RAMP['slate'][1])
    for y in range(0, 6):
        hw = y + 1
        for x in range(16 - hw, 16 + hw):
            im.p(x, y, tone('red', 2.6 - (x - 16) / hw, x, y))
    door(im, 12, 71, 8, 10)
    window(im, 13, 40, 6, 7, arch=True)
    im.outline()
    return im


def arena():
    w, h = 144, 96
    im = Img(w, h)
    cx = w / 2
    # outer wall: an ellipse of arches; inside it the bowl of blue seats and the glass roof ribs
    for y in range(h):
        for x in range(w):
            dx, dy = (x - cx) / (w / 2 - 2), (y - 46) / 42.0
            d = dx * dx + dy * dy
            if d > 1:
                continue
            if y > 46 and d > 0.55:
                t = 2.4 - dx * 0.9 - (0.9 if (x // 8) % 2 == 0 and 58 < y < 80 and d < 0.93 else 0)
                im.p(x, y, tone('white', t, x, y))
            elif d > 0.72:
                im.p(x, y, tone('white', 2.6 - dx * 0.8 - dy * 0.5, x, y))
            elif d > 0.32:
                ring = int(d * 22)
                im.p(x, y, tone('blue', 1.2 + (ring % 2) * 0.9 - dx * 0.6 - dy * 0.5, x, y))
            else:
                im.p(x, y, tone('cobble', 2.4 - dx - dy, x, y))
    for i in range(9):
        a = i / 8.0 * math.pi
        line(im, int(cx - 60 * math.cos(a)), int(46 - 30 * math.sin(a) * 0.0 - 20), int(cx), 8, RAMP['glass'][3])
    for i in range(3):
        box(im, int(cx) - 14 + i * 10, 70, 6, 10, ['gold', 'red', 'blue'][i], 2.2)
    door(im, int(cx) - 6, 82, 12, 12, 'dark')
    im.outline()
    return im


def dome(ramp='white', wt=3, slit=False, base='cobble'):
    w, h = wt * T, wt * 12 + 12
    im = Img(w, h)
    r = w / 2 - 2
    box(im, 3, h - 14, w - 6, 13, base, 2.0, tex=lambda x, y: -0.8 if y % 5 == 0 else 0)
    for y in range(h - 12):
        for x in range(w):
            dx, dy = (x - w / 2) / r, (y - (h - 14)) / (h - 16.0)
            if dx * dx + dy * dy <= 1 and dy <= 0:
                t = 2.9 + dx * -1.2 + dy * -0.3
                if (x * 2 + y) % 9 == 0 or (x * 2 - y) % 9 == 0:
                    t -= 0.6
                im.p(x, y, tone(ramp, t, x, y))
    if slit:
        for y in range(3, h - 14):
            for x in range(w // 2 + 2, w // 2 + 6):
                if im.get(x, y)[3]:
                    im.p(x, y, RAMP['dark'][1])
    door(im, w // 2 - 4, h - 12, 8, 10)
    im.outline()
    return im


def greenhouse():
    w, h = 64, 44
    im = Img(w, h)
    for y in range(4, 42):
        for x in range(2, w - 2):
            roofpart = y < 18
            if roofpart and abs(x - w / 2) > (y - 2) * 2.4:
                continue
            frame = x % 8 == 2 or y in (18, 41) or (not roofpart and y % 12 == 6)
            t = 1.6 + (1.2 if (x + y) % 11 < 3 else 0) - (x / w) * 0.6
            im.p(x, y, RAMP['white'][3] if frame else tone('glass', t, x, y))
    for i in range(7):
        blob(im, 8 + i * 8, 34, 3, 4, 'leaf', 0.8, 3.0, i)
    door(im, w // 2 - 4, 30, 8, 11, 'glass', arch=False)
    im.outline()
    return im


def mast():
    w, h = 32, 110
    im = Img(w, h)
    for y in range(2, 100):
        u = y / 100.0
        hw = int(1 + 7 * u)
        col = RAMP['red'][2] if (y // 12) % 2 == 0 else RAMP['white'][3]
        im.p(16 - hw, y, col)
        im.p(16 + hw, y, RAMP['red'][1] if (y // 12) % 2 == 0 else RAMP['white'][1])
        if y % 6 == 0:
            line(im, 16 - hw, y, 16 + hw, y + 5, col)
            line(im, 16 + hw, y, 16 - hw, y + 5, col)
    im.p(16, 1, RAMP['lava'][2])
    box(im, 8, 96, 16, 12, 'cobble', 2.0)
    door(im, 12, 98, 6, 9, 'slate', arch=False)
    im.outline()
    return im


def ferry():
    w, h = 176, 72
    im = Img(w, h)
    for y in range(40, 68):
        ins = max(0, (y - 56)) * 2
        for x in range(4 + ins, w - 4 - ins // 2):
            band = 44 <= y < 49
            t = 2.6 - (y - 40) * 0.05 - (0.8 if x % 24 == 0 else 0)
            im.p(x, y, tone('blue' if band else ('red' if y > 62 else 'white'), t, x, y))
    box(im, 28, 22, 110, 18, 'white', 2.6)
    for i in range(12):
        window(im, 32 + i * 9, 27, 6, 6)
    box(im, 44, 10, 60, 12, 'white', 2.4)
    for i in range(6):
        window(im, 48 + i * 9, 13, 6, 5)
    box(im, 112, 2, 14, 20, 'blue', 2.2)
    box(im, 112, 2, 14, 4, 'white', 2.6)
    for x in range(8, w - 8, 6):
        im.p(x, 38, RAMP['white'][3])
        im.p(x, 39, RAMP['white'][3])
    for x in range(8, w - 8):
        im.p(x, 37, RAMP['white'][2])
    blob(im, 20, 52, 4, 4, 'orange', 1.0, 3.0)
    im.outline()
    return im


def works():
    w, h = 96, 64
    im = Img(w, h)
    box(im, 1, 22, w - 2, 40, 'brick', 2.0, tex=lambda x, y: -0.9 if (y % 4 == 0 or (x + (y // 4) * 4) % 8 == 0) else 0)
    for i in range(4):
        for y in range(8, 22):
            for x in range(1 + i * 24, 25 + i * 24):
                if (x - 1 - i * 24) > (y - 8) * 1.7:
                    continue
                im.p(x, y, tone('slate' if (x - i * 24) < 6 else 'glass', 2.2 - (y - 8) * 0.06, x, y))
    box(im, 78, 0, 8, 24, 'brick', 1.8)
    for i in range(5):
        window(im, 6 + i * 18, 30, 10, 12)
        for k in range(6):
            im.p(7 + i * 18 + int(_h(i, k) * 8), 31 + int(_h(k, i) * 10), RAMP['leaf'][2])
    door(im, 42, 48, 12, 14, 'slate', arch=False)
    for i in range(30):
        x, y = int(_h(i, 61) * (w - 4)) + 2, 22 + int(_h(i, 62) * 38)
        if im.get(x, y)[3]:
            im.p(x, y, RAMP['leaf'][1 + i % 2])
    im.outline()
    return im


def ruin_wall(wt=5, mosaic=True):
    w, h = wt * T, 30
    im = Img(w, h)
    for y in range(6, 28):
        for x in range(1, w - 1):
            top = 6 + int(4 * _s(x / 9.0, 3))
            if y < top:
                continue
            t = 1.6 - (0.9 if y % 6 == 0 or (x + (y // 6) * 5) % 10 == 0 else 0) + (0.6 if y == top else 0)
            c = tone('rock', t, x, y)
            if mosaic and 12 <= y < 22 and (x % 4) and (y % 4):
                r = _h(x // 4, y // 4)
                if r > 0.45:
                    c = RAMP[['teal', 'gold', 'red', 'purple', 'blue', 'cream'][int(r * 97) % 6]][2]
            im.p(x, y, c)
    for i in range(12):
        x = int(_h(i, 71) * (w - 6)) + 2
        for k in range(int(4 + _h(i, 72) * 8)):
            im.p(x + (k % 3 == 0), 6 + k, RAMP['leaf'][1 + k % 2])
    im.outline()
    return im


def gate():
    w, h = 80, 56
    im = Img(w, h)
    for x0 in (2, 58):
        box(im, x0, 14, 20, 40, 'rock', 1.8, tex=lambda x, y: -0.9 if (y % 6 == 0 or (x + (y // 6) * 5) % 10 == 0) else 0)
        box(im, x0 + 7, 8, 6, 6, 'yellow', 2.6)
        box(im, x0 - 1, 12, 22, 3, 'slate', 2.2)
    for i in range(7):
        a = math.pi * (0.12 + 0.76 * i / 6.0)
        x, y = int(40 - 24 * math.cos(a)), int(24 - 18 * math.sin(a))
        box(im, x - 3, y - 4, 7, 9, 'white', 2.6)
        im.p(x, y, RAMP[['teal', 'blue', 'purple', 'gold', 'red', 'pink', 'leaf'][i]][2])
        im.p(x, y - 1, RAMP[['teal', 'blue', 'purple', 'gold', 'red', 'pink', 'leaf'][i]][3])
    for i in range(18):
        a = math.pi * (0.1 + 0.8 * i / 17.0)
        im.p(int(40 - 21 * math.cos(a)), int(27 - 15 * math.sin(a)), RAMP['slate'][1])
    im.outline()
    return im


def pool_house():
    return building(4, 'white', 'flat', 'white', awning='blue', icon_name='drop')


def bridge(wt=7):
    w, h = wt * T, 22
    im = Img(w, h)
    for x in range(w):
        sag = int(4 * math.sin(x / (w - 1) * math.pi))
        for y in range(8 + sag, 16 + sag):
            if x % 4 == 3:
                continue
            im.p(x, y, tone('plank', 2.4 - (y - 8 - sag) * 0.2, x, y))
        im.p(x, 4 + sag, RAMP['thatch'][2])
        im.p(x, 17 + sag, RAMP['thatch'][1])
    return im


def crater_glass():
    w, h = 128, 72
    im = Img(w, h)
    for y in range(h):
        for x in range(w):
            dx, dy = (x - 64) / 62.0, (y - 36) / 34.0
            d = dx * dx + dy * dy
            if d > 1:
                continue
            if d > 0.86:
                im.p(x, y, tone('ash', 1.0 + (1 if dy < 0 else 0), x, y))
            else:
                t = 0.4 + 2.2 * max(0, 1 - abs(d - 0.45) * 5) * (1 if dx + dy < 0 else 0.3)
                if abs((x - 64) * 0.5 + (y - 36)) < 2 and d < 0.5:
                    t += 1.5
                im.p(x, y, tone('dark', t, x, y))
    for i in range(10):
        a = i / 10.0 * 2 * math.pi
        x, y = int(64 + 66 * math.cos(a) * 0.93), int(36 + 37 * math.sin(a) * 0.93)
        line(im, x, y, int(x + 8 * math.cos(a)), int(y + 5 * math.sin(a)), RAMP['dark'][1])
    return im


def spring_pool(r=10):
    w, h = r * 2 + 6, r + 8
    im = Img(w, h)
    blob(im, w / 2, h / 2, r + 2, r / 2 + 2, 'cream', 1.0, 3.0)
    blob(im, w / 2, h / 2, r, r / 2, 'glass', 1.6, 3.0)
    for i in range(3):
        im.p(int(w / 2 - 4 + i * 4), int(h / 2 - 2 - i % 2), RAMP['foam'][2])
    im.outline()
    return im


def shed():
    return building(3, 'wood', 'tile', 'tile', wall_tex='board', door_ramp='plank')



# ───────────────────────────── more props (pass 2) ─────────────────────────────
def hedge():
    im = Img(16, 14)
    for y in range(2, 13):
        for x in range(16):
            t = 2.6 - (y - 2) * 0.18 + (0.7 if _h(x, y + 50) > 0.8 else 0) - (0.5 if _h(x + 9, y) > 0.85 else 0)
            im.p(x, y, tone('leaf', t, x, y))
    for x in range(16):
        im.p(x, 1, OUTLINE)
        im.p(x, 13, OUTLINE)
    return im


def flowerbed(col):
    im = Img(32, 12)
    box(im, 1, 2, 30, 9, 'dirt', 1.4)
    for i in range(14):
        x, y = 3 + i * 2, 4 + int(_h(i, len(col)) * 4)
        im.p(x, y + 1, RAMP['leaf'][1])
        im.p(x, y, RAMP[col][3])
        im.p(x + 1, y, RAMP[col][2])
    for x in range(1, 31):
        im.p(x, 1, RAMP['cobble'][3])
        im.p(x, 10, RAMP['cobble'][1])
    im.outline()
    return im


def duel_table():
    im = Img(26, 18)
    box(im, 11, 9, 4, 8, 'slate', 1.6)
    box(im, 2, 3, 22, 7, 'slate', 2.4)
    box(im, 3, 4, 20, 4, 'teal', 2.2)
    for i in range(3):
        box(im, 5 + i * 6, 5, 3, 2, 'white', 2.8)
    im.p(4, 4, RAMP['blue'][3])
    im.p(21, 7, RAMP['pink'][3])
    im.outline()
    return im


def parasol(col='red'):
    """A big beach umbrella (it shades two loungers; the figure is 17 x 31): eight gores in colour and white seen from above
    and in front, a scalloped edge, the dark underside showing, a pole in a stone foot."""
    import math
    im = Img(46, 50)
    cx = 22.5
    for y in range(22, 47):                                   # the pole
        im.p(22, y, RAMP['white'][3]); im.p(23, y, RAMP['white'][1])
    for y in range(44, 49):                                   # its foot
        for x in range(18, 28):
            im.p(x, y, tone('cobble', 2.6 - (y - 44) * 0.4 - (0.6 if x > 24 else 0), x, y))
    for y in range(2, 24):                                    # the canopy: a flattened dome
        t = (y - 2) / 21.0
        hw = 21.5 * math.sin(math.acos(max(-1.0, min(1.0, 1 - t * 1.35)))) if t < 0.74 else 21.5
        hw = min(21.5, hw)
        for x in range(46):
            dx = x - cx
            if abs(dx) > hw:
                continue
            if y >= 19:                                       # the scallops and the underside
                sc = int(abs(dx) + 2) % 6
                if y - 19 > (2 if sc in (1, 2, 3) else 1) + (1 if abs(dx) < 14 else 0):
                    continue
            a = dx / max(1.0, hw)                             # -1 .. 1 across the dome: the gores bunch towards the rim
            seg = int((math.asin(max(-1.0, min(1.0, a))) / math.pi + 0.5) * 8 - 1e-6)
            v = 3.1 - (a + 1) * 0.55 - t * 0.7 - (0.9 if y >= 19 else 0)
            im.p(x, y, tone(col if seg % 2 == 0 else 'white', v + (0.25 if seg % 2 else 0), x, y))
    for y in range(22, 26):                                   # the shade under the rim
        for x in range(10, 36):
            if im.get(x, y)[3] == 0 and (x + y) % 2 == 0 and abs(x - cx) < 13 - (y - 22) * 2:
                im.p(x, y, RAMP['dark'][3])
    im.p(22, 1, RAMP['gold'][3]); im.p(23, 1, RAMP['gold'][1]); im.p(22, 0, RAMP['gold'][3])
    im.outline()
    return im


def deckchair(col='blue'):
    """A sun lounger, head to the north: white frame, a striped mattress, the head rest propped up, shade under it."""
    im = Img(20, 34)
    for y in range(12, 31):                                   # the mattress on its frame
        for x in range(3, 17):
            stripe = (y // 3) % 2 == 0
            edge = x in (3, 16)
            im.p(x, y, RAMP['white'][3 if x == 3 else 1] if edge else tone(col if stripe else 'white', 2.8 - (x - 3) * 0.06 - (0.4 if not stripe else 0), x, y))
    for y in range(3, 13):                                    # the head rest, tilted towards us: shorter, lit
        for x in range(3, 17):
            stripe = (y // 2) % 2 == 0
            edge = x in (3, 16) or y == 3
            im.p(x, y, RAMP['white'][3] if edge else tone(col if stripe else 'white', 3.2 - (x - 3) * 0.05, x, y))
    for x in range(3, 17):
        im.p(x, 12, RAMP['white'][0]); im.p(x, 31, RAMP['white'][2])
    for x in (4, 15):                                         # legs
        im.p(x, 32, RAMP['white'][1]); im.p(x, 13, RAMP['white'][1])
    for y in range(14, 33):                                   # its shade on the ground
        if y % 2:
            im.p(17, y, RAMP['dark'][3]); im.p(18, y - 1, RAMP['dark'][3])
    for x in range(8, 13):                                    # a folded towel at the foot
        im.p(x, 27, RAMP['yellow'][3]); im.p(x, 28, RAMP['yellow'][2]); im.p(x, 29, RAMP['yellow'][0])
    im.outline()
    return im


def well():
    im = Img(20, 26)
    for x in (3, 16):
        box(im, x, 6, 2, 12, 'wood', 1.8)
    roof(im, 0, 1, 20, 6, 'tile', 'tile')
    blob(im, 9.5, 20, 8, 4.5, 'cobble', 0.8, 3.0)
    blob(im, 9.5, 18.5, 5.5, 2.2, 'deep', 1.0, 2.5)
    im.outline()
    return im


def stump():
    im = Img(14, 11)
    box(im, 2, 4, 10, 6, 'wood', 1.8, tex=lambda x, y: -0.6 if x % 3 == 0 else 0)
    blob(im, 6.5, 4, 5, 2.4, 'cream', 1.2, 3.0)
    im.p(6, 4, RAMP['wood'][2])
    im.outline()
    return im


def mushrooms():
    im = Img(16, 12)
    for x, y, c in ((3, 6, 'red'), (9, 4, 'red'), (12, 8, 'orange')):
        im.p(x, y + 2, RAMP['cream'][3])
        im.p(x, y + 3, RAMP['cream'][2])
        for dx in (-1, 0, 1):
            im.p(x + dx, y + 1, RAMP[c][2])
        im.p(x, y, RAMP[c][3])
        im.p(x - 1, y + 1, RAMP['white'][3])
    im.outline()
    return im


def statue():
    im = Img(16, 34)
    box(im, 2, 24, 12, 9, 'cobble', 2.0)
    box(im, 1, 22, 14, 3, 'cobble', 2.6)
    box(im, 5, 9, 6, 13, 'slate', 2.3)
    blob(im, 7.5, 6, 3, 3, 'slate', 1.2, 3.2)
    line(im, 10, 11, 14, 5, RAMP['slate'][3])
    box(im, 13, 2, 3, 4, 'gold', 2.6)
    im.outline()
    return im


def stack():
    im = Img(26, 24)
    im.paste(crate(), 1, 10)
    im.paste(crate(), 12, 10)
    im.paste(crate(), 6, 0)
    return im


def net_rack():
    im = Img(30, 20)
    for x in (2, 27):
        box(im, x, 2, 1, 17, 'wood', 1.8)
    line(im, 2, 3, 27, 3, RAMP['wood'][2])
    for y in range(4, 16):
        for x in range(4, 27):
            if (x + y) % 3 == 0 or (x - y) % 3 == 0:
                im.p(x, y, RAMP['teal'][2] if y < 12 else RAMP['teal'][1])
    for i in range(4):
        im.p(6 + i * 6, 16, RAMP['orange'][2])
    im.outline()
    return im


def pot():
    im = Img(14, 11)
    for y in range(2, 10):
        for x in range(2, 12):
            edge = x in (2, 11) or y in (2, 9) or (x + y) % 3 == 0
            if edge:
                im.p(x, y, tone('wood', 2.2 - (x - 2) * 0.1, x, y))
    im.outline()
    return im


def anchor():
    im = Img(14, 16)
    icon(im, 0, 0, 'anchor', RAMP['slate'][2])
    big = Img(14, 16)
    for y in range(7):
        for x in range(7):
            if im.get(x, y)[3]:
                for dx in range(2):
                    for dy in range(2):
                        big.p(x * 2 + dx, y * 2 + dy + 1, RAMP['slate'][2 if dx == 0 else 1])
    big.outline()
    return big


def planter(col='pink'):
    im = Img(14, 16)
    box(im, 2, 9, 10, 6, 'tile', 2.0)
    box(im, 1, 8, 12, 2, 'tile', 2.8)
    blob(im, 6.5, 5, 5, 4, 'leaf', 0.6, 3.0, 3, 0.6)
    for i in range(4):
        im.p(3 + i * 2 + (i % 2), 3 + i % 3, RAMP[col][3])
    im.outline()
    return im


def torch():
    im = Img(8, 24)
    box(im, 3, 8, 2, 15, 'wood', 1.8)
    box(im, 2, 6, 4, 3, 'thatch', 2.2)
    for y in range(1, 6):
        for x in range(2, 6):
            if abs(x - 3.5) <= (y - 0.5) * 0.5:
                im.p(x, y, tone('lava', 3.0 - (5 - y) * 0.4, x, y))
    im.outline()
    return im


def board_rack():
    im = Img(26, 26)
    box(im, 1, 16, 24, 2, 'wood', 2.0)
    for x in (2, 23):
        box(im, x, 14, 1, 11, 'wood', 1.6)
    for i, c in enumerate(('orange', 'teal', 'pink', 'yellow')):
        for y in range(2, 24):
            hw = 2 if 5 < y < 20 else 1
            for x in range(-hw, hw + 1):
                im.p(5 + i * 5 + x, y, tone(c, 2.6 - x * 0.4, x, y) if x else RAMP['white'][3])
    im.outline()
    return im


def clothesline():
    im = Img(40, 22)
    for x in (1, 38):
        box(im, x, 2, 1, 19, 'wood', 1.8)
    line(im, 1, 3, 38, 3, RAMP['white'][2])
    for i, c in enumerate(('red', 'white', 'blue', 'cobble', 'yellow')):
        box(im, 5 + i * 7, 4, 5, 7 + i % 2 * 2, c, 2.4)
    im.outline()
    return im


def cart():
    im = Img(26, 18)
    box(im, 3, 4, 18, 8, 'plank', 2.2, tex=lambda x, y: -0.7 if x % 5 == 0 else 0)
    line(im, 21, 8, 25, 5, RAMP['wood'][2])
    for cx in (7, 17):
        blob(im, cx, 13.5, 3.5, 3.5, 'wood', 0.6, 2.4)
        im.p(cx, 13, RAMP['slate'][3])
    for i in range(5):
        blob(im, 6 + i * 3, 3, 2, 2, ['orange', 'leaf', 'red', 'yellow', 'orange'][i], 1.2, 3.0)
    im.outline()
    return im


def hay():
    im = Img(18, 14)
    blob(im, 8.5, 8, 8, 5.5, 'thatch', 0.8, 3.2, 4, 0.6)
    for y in (5, 10):
        for x in range(3, 15):
            im.p(x, y, RAMP['thatch'][0])
    im.outline()
    return im


def vent():
    im = Img(16, 22)
    blob(im, 7.5, 17, 6, 3.5, 'ash', 0.6, 2.8)
    blob(im, 7.5, 16.5, 3, 1.5, 'lava', 1.0, 3.0)
    # the painted wisp of steam is gone: the map animates the steam at runtime (academy/src/map-anim.js, kind 'vent');
    # a still wisp under the moving one is exactly what was removed. (Delete .atlas_cache*.pkl before a new export.)
    for i in range(0):
        x, y = 5 + int(_h(i, 88) * 6), 2 + i * 2
        im.p(x, y, RAMP['white'][3])
        im.p(x + 1, y, RAMP['white'][2])
        im.p(x, y + 1, RAMP['white'][2] if i % 2 else None)
    return im


def ribs():
    im = Img(60, 30)
    line(im, 4, 26, 56, 24, RAMP['wood'][1])
    line(im, 4, 27, 56, 25, RAMP['wood'][0])
    for i in range(9):
        x = 8 + i * 6
        hgt = 14 + int(6 * math.sin(i / 8.0 * math.pi))
        for k in range(hgt):
            u = k / hgt
            xx = x + int(5 * u * u)
            im.p(xx, 25 - k, RAMP['wood'][2])
            im.p(xx + 1, 25 - k, RAMP['wood'][1])
    im.outline()
    return im


def shard(big=False):
    w, h = (14, 22) if big else (8, 12)
    im = Img(w, h)
    for y in range(1, h - 1):
        u = y / (h - 1.0)
        hw = max(0, int(u * (w / 2 - 1)))
        for x in range(w // 2 - hw, w // 2 + hw + 1):
            im.p(x, y, tone('dark', 1.0 + (2.0 if x < w // 2 else 0.4) - u * 0.5, x, y))
    im.p(w // 2 - 1, h // 2, RAMP['glass'][3])
    im.outline()
    return im


def pillar(broken=False):
    im = Img(12, 30)
    top = 12 if broken else 3
    box(im, 2, top, 8, 26 - top, 'cobble', 2.2, tex=lambda x, y: -0.6 if x % 3 == 1 else 0)
    if not broken:
        box(im, 1, 1, 10, 3, 'cobble', 2.8)
    box(im, 1, 26, 10, 3, 'cobble', 2.0)
    for i in range(5):
        im.p(3 + int(_h(i, 99) * 6), top + 2 + int(_h(i, 98) * 10), RAMP['leaf'][2])
    im.outline()
    return im


def cave():
    im = Img(48, 36)
    blob(im, 23.5, 22, 23, 14, 'rock', 0.4, 3.0)
    for y in range(12, 35):
        for x in range(14, 34):
            if ((x - 23.5) / 9.5) ** 2 + ((y - 34) / 21.0) ** 2 <= 1:
                im.p(x, y, RAMP['dark'][0] if y < 30 else RAMP['dark'][1])
    for i in range(6):
        line(im, 4 + i * 8, 10 + (i % 3) * 3, 7 + i * 8, 20 + (i % 2) * 5, RAMP['rock'][0])
    for y in range(35, 36):
        for x in range(1, 47):
            im.p(x, y, None)
    im.outline()
    return im


def bike_rack():
    im = Img(30, 16)
    for i in range(3):
        cx = 5 + i * 9
        for a in range(12):
            for r, c in ((0, cx), (0, cx + 7)):
                im.p(int(c + 3 * math.cos(a * math.pi / 6)), int(11 + 3 * math.sin(a * math.pi / 6)), RAMP['dark'][2])
        line(im, cx, 11, cx + 3, 6, RAMP[('red', 'blue', 'teal')[i]][2])
        line(im, cx + 3, 6, cx + 7, 11, RAMP[('red', 'blue', 'teal')[i]][2])
        line(im, cx + 2, 5, cx + 5, 5, RAMP['dark'][1])
    return im


def bin_():
    im = Img(10, 14)
    box(im, 2, 4, 6, 9, 'slate', 2.0, tex=lambda x, y: -0.5 if x % 2 else 0)
    box(im, 1, 2, 8, 2, 'slate', 2.8)
    im.outline()
    return im


def notice():
    im = Img(22, 24)
    for x in (3, 18):
        box(im, x, 10, 1, 13, 'wood', 1.8)
    box(im, 1, 3, 20, 12, 'thatch', 2.4)
    roof(im, 0, 0, 22, 3, 'tile', 'tile')
    for i in range(6):
        box(im, 3 + (i % 3) * 6, 5 + (i // 3) * 5, 4, 3, ('white', 'yellow', 'pink', 'white', 'glass', 'cream')[i], 2.8)
    im.outline()
    return im


def volley():
    im = Img(48, 22)
    for x in (1, 46):
        box(im, x, 2, 1, 19, 'wood', 1.8)
    for y in range(3, 10):
        for x in range(2, 46):
            if x % 3 == 0 or y % 3 == 0:
                im.p(x, y, RAMP['white'][2])
    return im


def towel(col='red'):
    """A beach towel laid out (as long as the figure): broad stripes, a pale band and fringe at both ends, folds in dither."""
    im = Img(18, 30)
    for y in range(2, 28):
        for x in range(2, 16):
            band = y in (4, 5, 24, 25)
            stripe = (x - 2) // 3 % 2 == 0
            v = 2.7 - (x - 2) * 0.05 - (0.5 if y in (12, 13, 19) and (x + y) % 2 else 0) + (0.3 if y in (11, 18) else 0)
            im.p(x, y, tone('white' if band else col if stripe else 'white', v - (0.3 if not stripe and not band else 0), x, y))
    for x in range(2, 16):
        if x % 2:
            im.p(x, 1, RAMP['white'][2]); im.p(x, 28, RAMP['white'][1])
    for y in range(3, 29):
        if y % 2:
            im.p(16, y, RAMP['dark'][3])
    return im

SPRITES = {}


def reg(name, im, foot=(1, 1), flat=False, door=False):
    """foot = (width, depth) in tiles that block, anchored bottom centre. flat = drawn under the player."""
    SPRITES[name] = {'im': im, 'foot': foot, 'flat': flat, 'door': door}


def build_all():
    for v in range(2):
        reg('tree%d' % v, tree(v, 'leaf'))
        reg('jtree%d' % v, tree(v, 'jungle' if v else 'leaf', 48, 56))
        reg('palm%d' % v, palm(v))
    reg('dtree', tree(1, 'pine', 48, 56))
    reg('pine', pine())
    reg('fruit', fruit_tree())
    reg('bush', bush())
    reg('bush_f', bush('leaf', 'pink'))
    reg('fern', fern(), (0, 0), flat=True)
    reg('rock', rock())
    reg('rock_big', rock(True), (2, 1))
    reg('lava_rock', rock(True, 'dark'), (2, 1))
    for c in ('yellow', 'pink', 'white', 'purple'):
        reg('flowers_' + c, flowers(c), (0, 0), flat=True)
    reg('tallgrass', tallgrass(), (0, 0), flat=True)
    reg('junglegrass', tallgrass('jungle'), (0, 0), flat=True)
    reg('log', log(), (2, 1))
    reg('lamp', lamp())
    reg('bench', bench(), (2, 1))
    reg('sign', sign())
    reg('crate', crate())
    reg('barrel', barrel())
    reg('fence', fence())
    reg('chainfence', chainfence())
    reg('boat_red', boat('red'), (2, 1))
    reg('boat_blue', boat('blue'), (2, 1))
    reg('boat_teal', boat('teal'), (2, 1))
    reg('bonfire', bonfire(), (1, 1))
    for c in ('teal', 'orange', 'red'):
        reg('tent_' + c, tent(c), (2, 1))
    for c in ('red', 'blue', 'teal', 'purple', 'yellow'):
        reg('stall_' + c, stall(c), (2, 1))
    reg('fountain', fountain(), (3, 2))
    for i, c in enumerate(('pink', 'teal', 'blue', 'cream', 'yellow', 'pink', 'teal', 'blue')):
        reg('bungalow%d' % i, bungalow(c), (2, 1), door=True)
    reg('clock_tower', clock_tower(), (2, 1), door=True)
    reg('lighthouse', lighthouse(), (2, 1), door=True)
    reg('arena', arena(), (9, 3), door=True)
    reg('spectral', tower('white', 'gold', 7, 5), (5, 2), door=True)
    reg('trial_dome', dome('white', 3), (3, 1), door=True)
    reg('observatory', dome('teal', 4, slit=True), (4, 2), door=True)
    reg('greenhouse', greenhouse(), (4, 2), door=True)
    reg('mast', mast(), (2, 1), door=True)
    reg('ferry', ferry(), (0, 0))
    reg('works', works(), (6, 2), door=True)
    reg('ruin_wall', ruin_wall(5), (5, 1))
    reg('ruin_wall_s', ruin_wall(3, False), (3, 1))
    reg('ruin_gate', ruin_wall(7), (7, 1), door=True)
    reg('gate', gate(), (0, 0))
    reg('bridge', bridge(7), (0, 0), flat=True)
    reg('crater_glass', crater_glass(), (0, 0), flat=True)
    reg('spring', spring_pool(10), (2, 1))
    reg('spring_s', spring_pool(7), (1, 1))
    reg('hedge', hedge())
    for c in ('pink', 'yellow', 'purple', 'white'):
        reg('bed_' + c, flowerbed(c), (2, 1))
        reg('planter_' + c, planter(c))
    reg('duel_table', duel_table(), (2, 1))
    for c in ('red', 'blue', 'yellow', 'teal'):
        reg('parasol_' + c, parasol(c))
        reg('towel_' + c, towel(c), (0, 0), flat=True)
    reg('deckchair', deckchair())
    reg('well', well())
    reg('stump', stump())
    reg('mushrooms', mushrooms(), (0, 0), flat=True)
    reg('statue', statue())
    reg('stack', stack(), (2, 1))
    reg('net_rack', net_rack(), (2, 1))
    reg('pot', pot())
    reg('anchor', anchor())
    reg('torch', torch())
    reg('board_rack', board_rack(), (2, 1))
    reg('clothesline', clothesline(), (0, 0))
    reg('cart', cart(), (2, 1))
    reg('hay', hay())
    reg('vent', vent(), (0, 0), flat=True)
    reg('ribs', ribs(), (4, 1))
    reg('shard', shard())
    reg('shard_big', shard(True))
    reg('pillar', pillar())
    reg('pillar_b', pillar(True))
    reg('cave', cave(), (3, 2), door=True)
    reg('bike_rack', bike_rack(), (2, 1))
    reg('bin', bin_())
    reg('notice', notice())
    reg('volley', volley(), (0, 0))
    B = building
    # campus: white plaster, red tile, arcades
    reg('b_lecture', B(6, 'white', 'tile', 'tile', 2, 'pen', arcade=True), (6, 2), door=True)
    reg('b_class', B(5, 'white', 'tile', 'tile', 2, 'book', arcade=True), (5, 2), door=True)
    reg('b_library', B(7, 'cream', 'tile', 'tile', 3, 'book', arcade=True, trim='blue'), (7, 2), door=True)
    reg('b_design', B(5, 'white', 'flat', 'white', 2, 'pen', trim='gold'), (5, 2), door=True)
    reg('b_studio', B(4, 'slate', 'flat', 'slate', 2, 'mic', lit=True, wall_tex='stone'), (4, 2), door=True)
    reg('b_cafeteria', B(6, 'cream', 'tile', 'tile', 1, 'fork', arcade=True), (6, 2), door=True)
    reg('b_lounge', B(4, 'cream', 'tile', 'tile', 1, 'game', awning='teal'), (4, 2), door=True)
    reg('b_council', B(4, 'white', 'tile', 'tile', 2, 'star', trim='blue', arcade=True), (4, 2), door=True)
    reg('b_faculty', B(6, 'cream', 'tile', 'tile', 2, 'eye', arcade=True), (6, 2), door=True)
    reg('b_chancellor', B(4, 'white', 'slate', 'slate', 3, 'star', trim='gold'), (4, 2), door=True)
    reg('b_workshop', B(4, 'wood', 'thatch', 'thatch', 1, 'gear', wall_tex='board', chimney=True), (4, 2), door=True)
    reg('b_infirmary', B(5, 'white', 'tile', 'teal', 1, 'cross', trim='teal'), (5, 2), door=True)
    reg('b_gym', B(6, 'wood', 'tile', 'slate', 2, 'dumb', wall_tex='board'), (6, 2), door=True)
    reg('b_pool', pool_house(), (4, 2), door=True)
    reg('b_spa', B(4, 'wood', 'slate', 'slate', 1, 'drop', wall_tex='board', trim='gold'), (4, 2), door=True)
    reg('b_store', B(4, 'cream', 'tile', 'tile', 1, 'cards', awning='red'), (4, 2), door=True)
    reg('b_theatre', B(5, 'red', 'tile', 'slate', 2, 'mask', trim='gold'), (5, 2), door=True)
    reg('b_jobs', B(3, 'blue', 'tile', 'tile', 1, 'pen', arcade=True), (3, 2), door=True)
    reg('b_rare', B(7, 'cream', 'tile', 'blue', 3, 'bed', trim='blue', shutter='blue', wall_tex='stone'), (7, 2), door=True)
    reg('b_umbra', B(6, 'rock', 'slate', 'slate', 3, None, shutter='slate', wall_tex='stone', door_ramp='dark'), (6, 2), door=True)
    reg('b_kitchen', B(4, 'wood', 'thatch', 'thatch', 1, 'fork', wall_tex='board', chimney=True), (4, 2), door=True)
    # town: painted weatherboard
    reg('b_cardshop', B(4, 'teal', 'tile', 'slate', 2, 'cards', awning='yellow', wall_tex='board'), (4, 2), door=True)
    reg('b_cafe', B(4, 'yellow', 'tile', 'tile', 2, 'cup', awning='blue', wall_tex='board', shutter='blue'), (4, 2), door=True)
    reg('b_bar', B(4, 'wood', 'slate', 'slate', 1, 'mug', wall_tex='board', lit=True), (4, 2), door=True)
    reg('b_arcade', B(5, 'purple', 'flat', 'purple', 1, 'game', awning='pink', lit=True), (5, 2), door=True)
    reg('b_boutique', B(4, 'pink', 'tile', 'slate', 2, 'hat', awning='purple', wall_tex='board'), (4, 2), door=True)
    reg('b_pawn', B(3, 'orange', 'tile', 'slate', 2, 'coin', wall_tex='board'), (3, 2), door=True)
    reg('b_fish', B(5, 'white', 'flat', 'teal', 1, 'fish', awning='teal'), (5, 2), door=True)
    reg('b_boathouse', B(4, 'dark', 'slate', 'slate', 1, 'anchor', wall_tex='board', door_ramp='plank'), (4, 2), door=True)
    reg('b_inn', B(5, 'cream', 'tile', 'tile', 2, 'bed', shutter='leaf', chimney=True, trim='wood'), (5, 2), door=True)
    for i, c in enumerate(('blue', 'pink', 'yellow', 'teal', 'cream', 'orange')):
        reg('house%d' % i, B(3, c, 'tile', 'tile' if i % 2 else 'slate', 1 + i % 2, wall_tex='board', shutter='white' if i % 2 else None), (3, 2))
    reg('b_shed', shed(), (3, 2), door=True)
    reg('b_cottage', B(3, 'white', 'tile', 'tile', 1), (3, 2))
    import big
    big.register(reg)
    import interior
    interior.build_furniture(reg)
    import importlib, os
    for mod in ('props_a', 'props_b', 'f3_a', 'f3_b', 'f3_c', 'b3_buildings', 'b3_landmarks', 'veg2', 'hedge3', 'ship3', 'ship_art', 'glow3', 'w2_sprites', 'w3_interior', 'w3_town', 'w4_edges', 'w7_aussen', 'w7_arena', 'w8_campus'):
        if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), mod + '.py')):
            importlib.import_module(mod).register(reg)
    return SPRITES


NO_CAST = ('i_', 'tree', 'jtree', 'dtree', 'palm', 'pine', 'fruit', 'bigtree', 'bush', 'hedge', 'ferry', 'bridge', 'chainfence', 'fence', 'volley', 'clothesline', 'gate')


def cast(im, base_off=0):
    """Adds the shadow the sprite throws on the ground: light from the top left and a little from the front, so a
    point z pixels above the ground shades the spot 0.45 z to the right and 0.25 z up the screen. Dithered."""
    w, h = im.w, im.h
    base = h - 1 - base_off
    import m3 as _m3
    lx, ly = _m3.LIGHT
    extra = min(260, int(h * lx) + 2)
    down = max(0, int(h * ly) + 1) if ly > 0 else 0
    out = Img(w + extra, h + down)
    seen = set()
    for y in range(h):
        z = base - y
        if z < 0:
            continue
        for x in range(w):
            if im.px[x, y][3]:
                seen.add((x + int(z * lx), base + int(z * ly)))
    for (x, y) in seen:
        if (x + y) % 2 == 0 and 0 <= x < out.w and 0 <= y < out.h:
            out.p(x, y, RAMP['dark'][1])
    out.paste(im, 0, 0)
    return out


def atlas():
    """The sheet of all sprites: the three older groups (_atlas0) and below them the buildings and props of the
    port's districts (w4_atlas, with its own cache), so that work on those never re-renders the older sprites."""
    import w4_atlas, w5_salon, w6_seating, w6_home
    sheet, meta = w5_salon.extend(*w4_atlas.extend(*_atlas0()))   # ... and the barbershop's (w5_salon), after those
    sheet, meta = w6_home.extend(*w6_seating.extend(sheet, meta))   # ... and the furniture sized to the figure (w6_seating, w6_home)
    import c5_atlas
    return c5_atlas.extend(sheet, meta)                           # ... and the campus pieces of round 5 (people at the tables, fountain, flags, landmarks), last


def _atlas0():
    """Packs all sprites into one sheet. Returns (image, {name: [x, y, w, h, footW, footD, flat, door, anchorX, vx, vd]}).
    vx/vd: for pieces standing at 45 degrees, the x offset of the front corner from the anchor and the footprint depth
    (the engine sorts the player against the slanted front edges with them); None otherwise.
    The result is cached on disk and rebuilt when any source file changes."""
    import os, glob, pickle, hashlib, m3
    here = os.path.dirname(os.path.abspath(__file__))
    # the cache lives outside the repository (MAPGEN_CACHE, default: the system's temp folder) and is keyed by the
    # CONTENT of the sprite sources, so a fresh checkout or a touched file never serves stale sprites
    import tempfile
    skip = ('areas.py', 'rooms.py', 'rooms2.py', 'rooms3.py', 'export.py', 'tiles.py', 'preview2.py', 'build.py', 'phases.py', 'indoor.py', 'sheets.py', 'preview.py', 'verify_rooms.py', 'verify_world.py', 'world_plan.py', 'spots.py', 'overview.py',
            'w4_kit.py', 'w4_buildings.py', 'w4_props.py', 'w4_tiles.py', 'w4_districts.py', 'w4_atlas.py', 'w4_water.py', 'w5_salon.py', 'w6_seating.py', 'w6_home.py', 'w8_plan.py', 'w10_walk.py', 'verify_figures.py', 'verify_clip.py', 'w11_clip.py',
            'c5_atlas.py', 'c5_holo.py', 'c5_marks.py', 'c5_flags.py', 'c5_plan.py')   # round 5, package C: packed by c5_atlas.extend, never cached (c5_people.py is part of the key: w9_duel draws its people with it)
    hk = hashlib.md5()
    for f in sorted(glob.glob(os.path.join(here, '*.py'))):
        if os.path.basename(f) not in skip:
            hk.update(os.path.basename(f).encode()); hk.update(open(f, 'rb').read())
    key = hk.hexdigest()
    cdir = os.environ.get('MAPGEN_CACHE') or os.path.join(tempfile.gettempdir(), 'pa-mapgen-cache')
    os.makedirs(cdir, exist_ok=True)
    cf = os.path.join(cdir, 'atlas_cache_%d.pkl' % m3.PHASE)
    if os.path.exists(cf):
        try:
            c = pickle.load(open(cf, 'rb'))
            if c['key'] == key and 'chim' in c:
                import w2_sprites as _w2
                _w2.NAMES.update(c['newer'])                 # the cache also remembers which sprites are the newer ones
                import w3_interior as _w3
                _w3.NAMES.update(c.get('newer3', ()))
                import w4_edges as _w4
                _w4.NAMES.update(c.get('newer4', ()))
                m3.CHIM.update(c.get('chim', {}))
                from PIL import Image
                sheet = Img(1, 1)
                sheet.im = Image.frombytes('RGBA', c['size'], c['data'])
                sheet.w, sheet.h = c['size']
                sheet.px = sheet.im.load()
                m3.EXTRA.clear()
                m3.EXTRA.update(c['extra'])
                return sheet, c['meta']
        except Exception:
            pass
    S = build_all()
    for name, sp in S.items():
        sp['ax'] = sp['im'].w // 2
        im_ = sp['im']
        px_ = im_.im.load()
        marks = [(x, y) for y in range(im_.h) for x in range(im_.w) if px_[x, y] == m3.SHADOW]
        if marks:                                          # a model's own shadow: dithered outdoors, dropped indoors
            keep_ = not sp['flat'] and not name.startswith(NO_CAST)
            for x, y in marks:
                px_[x, y] = (RAMP['dark'][1][0], RAMP['dark'][1][1], RAMP['dark'][1][2], 255) if keep_ and (x + y) % 2 == 0 else (0, 0, 0, 0)
            im_.px = px_
        elif not sp['flat'] and not name.startswith(NO_CAST):
            sp['im'] = cast(sp['im'], 6 if name.startswith(('b_', 'house')) and name not in m3.EXTRA else 0)
    # The first-generation sprites keep their places on the sheet; the sprites of the wider island (w2_sprites) are
    # packed below them, so a new sprite never moves an old one.
    import sys as _sys
    newer = getattr(_sys.modules.get('w2_sprites'), 'NAMES', set())
    newer3 = getattr(_sys.modules.get('w3_interior'), 'NAMES', set())          # third group: the second generation of furnishings
    newer4 = getattr(_sys.modules.get('w4_edges'), 'NAMES', set())            # fourth group: more edge pieces
    gen = lambda n: 3 if n in newer4 else 2 if n in newer3 else 1 if n in newer else 0
    W = 4096                                                 # wide, so that no sheet grows taller than the 16384 px some browsers and phones stop at
    x = y = rowh = 0
    pos = {}
    for group in (0, 1, 2, 3):
        items = sorted(((n, v) for n, v in S.items() if gen(n) == group), key=lambda kv: -kv[1]['im'].h)
        if group and items:
            x = 0
            y += rowh + 1
            rowh = 0
        for name, s in items:
            im = s['im']
            if x + im.w + 1 > W:
                x = 0
                y += rowh + 1
                rowh = 0
            pos[name] = (x, y)
            x += im.w + 1
            rowh = max(rowh, im.h)
    sheet = Img(W, y + rowh + 1)
    meta = {}
    for name, s in S.items():
        px, py = pos[name]
        sheet.paste(s['im'], px, py)
        e = m3.EXTRA.get(name)
        vx = vd = None
        if e and e['dir'] % 2:
            vx = int(round(max(e['poly'], key=lambda p: p[1])[0]))
            vd = int(round(-min(p[1] for p in e['poly'])))
        meta[name] = [px, py, s['im'].w, s['im'].h, s['foot'][0], s['foot'][1], 1 if s['flat'] else 0, 1 if s['door'] else 0, s['ax'], vx, vd]
    pickle.dump({'key': key, 'size': sheet.im.size, 'data': sheet.im.tobytes(), 'meta': meta, 'extra': dict(m3.EXTRA), 'newer': sorted(newer), 'newer3': sorted(newer3), 'newer4': sorted(newer4), 'chim': dict(m3.CHIM)}, open(cf, 'wb'))
    return sheet, meta


if __name__ == '__main__':
    import sys, json
    sheet, meta = atlas()
    sheet.im.save(sys.argv[1] if len(sys.argv) > 1 else 'chipset_objects.png')
    print(len(meta), sheet.im.size)
