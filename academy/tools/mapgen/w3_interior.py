# -*- coding: utf-8 -*-
"""Second generation of room furnishings: many more kinds of furniture, rugs, wall pieces and window shapes, so that
no two rooms need look alike. Every painter is parametric (wood, cloth colour, load), so one shape comes in several
makes; rooms.py picks them by house and character.

    python3 w3_interior.py out.png         contact sheet of everything registered here

Names: i_x… furniture (stands on the floor), i_hang_… wall pieces, i_win_… windows (hang on the upper wall face; their
glass uses the `glass` ramp, so indoor.py shows the evening and night sky in them), i_rug2_… rugs (flat).
All of them are registered as `newer` sprites: they are packed below the first-generation sprites on the sheet."""
import math
from pal import RAMP, tone, Img
import objects as O
from interior import slab

NAMES = set()
CAT = {}                                                     # family -> [names] (rooms.py chooses from these)
CLOTH = ['red', 'blue', 'teal', 'purple', 'pink', 'yellow', 'orange', 'leaf']
WOODS = ['wood', 'plank', 'thatch']
C = lambda r, i: RAMP[r][max(0, min(len(RAMP[r]) - 1, i))]
_out = []


def bx(im, x, y, w, h, ramp, t=2.2):
    for yy in range(h):
        for xx in range(w):
            im.p(x + xx, y + yy, tone(ramp, t + (0.5 if xx == 0 or yy == 0 else 0) - (0.6 if xx == w - 1 or yy == h - 1 else 0), x + xx, y + yy))


def add(fam, name, im, foot=(1, 1), flat=False, outline=True):
    if outline:
        im.outline()
    _out.append((name, im, foot, flat))
    CAT.setdefault(fam, []).append(name)


def legs(im, xs, y, h=4, ramp='wood'):
    for x in xs:
        bx(im, x, y, 2, h, ramp, 1.4)


# ───────────────────────── furniture ─────────────────────────
def bed(col, wide=False, kind=''):
    w = 38 if wide else 22
    im = Img(w, 44 if kind == 'canopy' else 40)
    oy = 4 if kind == 'canopy' else 0
    wood = 'thatch' if kind == 'cot' else 'wood'
    slab(im, 1, 1 + oy, w - 2, 4, 5 if kind != 'cot' else 2, wood)
    for y in range(9 + oy, 34 + oy):
        for x in range(2, w - 2):
            t = 2.6 - (0.5 if x > w - 6 else 0) - (0.4 if (y - 9 - oy) % 7 == 6 else 0)
            quilt = kind == 'quilt' and ((x // 5) + (y // 5)) % 2
            im.p(x, y, tone('white' if y <= 16 + oy else (CLOTH[(CLOTH.index(col) + 3) % 8] if quilt else col), t, x, y))
    for px in ((w // 2,) if not wide else (10, w - 11)):
        O.blob(im, px + 0.5, 12.5 + oy, 6, 3, 'white', 2.2, 3.0)
    slab(im, 1, 34 + oy, w - 2, 2, 3, wood)
    if kind == 'canopy':
        for x in (1, w - 3):
            bx(im, x, 2, 2, 38, 'wood', 1.8)
        for x in range(1, w - 1):
            for y in range(0, 5):
                im.p(x, y, tone(col, 2.8 - y * 0.3 + (0.4 if x % 4 == 0 else 0), x, y))
    return im


def sofa(col, style=0):
    im = Img(32, 22)
    slab(im, 2, 1, 28, 5 if style == 0 else 3, 6, col, tt=2.9, ft=2.1)
    slab(im, 3, 11, 26, 5, 3, col, tt=2.5, ft=1.2)
    for x in (1, 28):
        slab(im, x, 8, 3, 4, 7, col if style != 2 else 'wood', tt=3.0, ft=1.7)
    for x in (10, 21):
        for y in range(11, 16):
            im.p(x, y, C(col, 0))
    if style == 1:                                           # buttoned back
        for x in range(6, 28, 5):
            im.p(x, 8, C(col, 0))
    if style == 2:                                           # a throw over one arm
        bx(im, 22, 7, 7, 6, CLOTH[(CLOTH.index(col) + 4) % 8], 2.6)
    legs(im, (3, 27), 19, 2)
    return im


def armchair(col, wing=False):
    im = Img(16, 22)
    slab(im, 2 if not wing else 1, 1, 12 if not wing else 14, 5 if wing else 4, 7, col, tt=2.9, ft=2.1)
    slab(im, 3, 12, 10, 5, 3, col, tt=2.5, ft=1.2)
    for x in (1, 12):
        slab(im, x, 9, 3, 4, 7, col, tt=3.0, ft=1.7)
    legs(im, (2, 12), 20, 2)
    return im


def seat(kind, wood, col=None):
    im = Img(14, 20)
    if kind == 'stool':
        slab(im, 3, 9, 8, 3, 2, wood)
        legs(im, (3, 9), 14, 5, wood)
    elif kind == 'rocker':
        bx(im, 3, 1, 8, 9, wood, 2.2)
        for y in range(2, 9, 2):
            for x in range(4, 10):
                im.p(x, y, C(wood, 0))
        slab(im, 2, 10, 10, 3, 2, col or wood)
        for x in range(1, 13):
            im.p(x, 18 if 3 < x < 10 else 17, C('wood', 1))
    elif kind == 'beanbag':
        O.blob(im, 7, 13, 6, 5, col, 1.2, 3.0)
    else:                                                    # chair with a cushion
        bx(im, 3, 2, 8, 8, wood, 2.3)
        bx(im, 5, 4, 4, 4, col or wood, 2.6)
        slab(im, 3, 10, 8, 3, 2, col or wood)
        legs(im, (3, 9), 15, 4, wood)
    return im


def table(kind, wood, col=None):
    w = {'round': 30, 'long': 46, 'side': 14, 'coffee': 30, 'cloth': 30, 'chess': 16, 'vanity': 30}[kind]
    im = Img(w, 26 if kind == 'vanity' else 22 if kind != 'coffee' else 16)
    if kind == 'round':
        for y in range(2, 14):
            hw = int(13 * math.sqrt(max(0, 1 - ((y - 7.5) / 6.5) ** 2)))
            for x in range(15 - hw, 15 + hw):
                im.p(x, y, tone(wood, 2.9 - (0.5 if x > 22 else 0) - (0.4 if (x + y) % 9 == 0 else 0), x, y))
        bx(im, 13, 14, 4, 6, 'wood', 1.5)
        bx(im, 9, 19, 12, 2, 'wood', 1.3)
    elif kind == 'vanity':
        bx(im, 9, 0, 12, 10, 'wood', 2.0)
        bx(im, 11, 2, 8, 6, 'glass', 2.8)
        slab(im, 1, 10, w - 2, 5, 5, wood)
        legs(im, (2, w - 4), 20, 5)
    else:
        top = 7 if kind in ('coffee',) else 10
        y0 = 2 if kind != 'coffee' else 4
        slab(im, 1, y0, w - 2, top, 3, wood, tex=lambda x, y: -0.5 if y % 4 == 0 else 0)
        legs(im, (2, w - 4), y0 + top + 3, im.h - y0 - top - 4)
        if kind == 'cloth':
            for y in range(y0, y0 + top + 2):
                for x in range(3, w - 3):
                    im.p(x, y, tone(col if ((x // 3) + (y // 3)) % 2 else 'white', 2.7, x, y))
        if kind == 'chess':
            for y in range(4, 10):
                for x in range(4, 12):
                    im.p(x, y, C('white', 3) if ((x // 2) + (y // 2)) % 2 else C('dark', 1))
        if kind == 'side' and col:
            O.blob(im, 7, 3, 2.5, 2.5, col, 1.6, 3.0)        # a pot or a bowl on it
        if kind == 'long' and col:
            for x in (10, 22, 34):
                bx(im, x, 4, 4, 3, col, 2.8)
    return im


def case(kind, wood, load=0):
    """Tall and low storage: wardrobe, dresser, glass cabinet, cupboard, bookshelf, apothecary chest, trunk, safe ..."""
    low = kind in ('dresser', 'trunk', 'lowshelf', 'chest')
    w = 16 if kind in ('narrow', 'safe', 'filing') else 30
    h = {'dresser': 26, 'trunk': 18, 'lowshelf': 24, 'chest': 18}.get(kind, 40)
    im = Img(w, h)
    paint = wood in CLOTH or wood in ('white', 'slate')
    slab(im, 1, 1, w - 2, 4 if not low else 6, h - (7 if not low else 9), wood, tt=2.9, ft=2.0)
    y0 = 6 if not low else 8
    if kind in ('wardrobe', 'narrow', 'cupboard'):
        for x in ((w // 2,) if w > 16 else ()):
            for y in range(y0, h - 3):
                im.p(x, y, C(wood, 0))
        for i, x in enumerate((w // 2 - 3, w // 2 + 2) if w > 16 else (w - 5,)):
            im.p(x, h // 2 + 2, C('gold', 3)); im.p(x, h // 2 + 3, C('gold', 1))
        if kind == 'cupboard':                               # open upper shelves with crockery
            for y in (y0 + 1, y0 + 8):
                bx(im, 3, y, w - 6, 6, 'dark', 1.6)
                for i, x in enumerate(range(5, w - 6, 5)):
                    O.blob(im, x + 1, y + 4, 1.8, 1.8, ('white', 'blue', 'white', 'orange', 'teal')[(i + load) % 5], 2.0, 3.0)
    elif kind in ('dresser', 'apothecary', 'filing'):
        rows = range(y0 + 1, h - 4, 6 if kind != 'apothecary' else 5)
        for y in rows:
            for x in (range(3, w - 6, 9) if kind == 'apothecary' else ((3,) if w <= 16 else (3, w // 2 + 1))):
                wd = 7 if kind == 'apothecary' else (w - 6 if w <= 16 else w // 2 - 4)
                bx(im, x, y, wd, 4, wood, 2.5)
                im.p(x + wd // 2, y + 2, C('gold', 3))
        if kind == 'dresser' and load:
            bx(im, 6, 0, 5, 4, CLOTH[load % 8], 2.6)
            bx(im, 18, 1, 6, 3, 'white', 2.8)
    elif kind in ('vitrine',):
        bx(im, 3, y0, w - 6, h - y0 - 8, 'glass', 2.4)
        for y in (y0 + 8, y0 + 16):
            for x in range(3, w - 3):
                im.p(x, y, C(wood, 1))
        for i in range(6):
            O.blob(im, 7 + (i % 3) * 8, y0 + 5 + (i // 3) * 9, 2, 2.5, ('gold', 'white', 'blue', 'red', 'teal', 'purple')[(i + load) % 6], 1.8, 3.0)
    elif kind in ('books', 'lowshelf'):
        for r, y in enumerate(range(y0, h - 8, 8)):
            bx(im, 3, y, w - 6, 7, 'dark', 1.4)
            x = 4
            k = 0
            while x < w - 5:
                gap = (load == 1 and (r + k) % 4 == 0) or (load == 3 and r % 2 == 1 and k > 3)
                if load == 2 and r == 1 and 9 < x < 18:      # an ornament between the books
                    O.blob(im, 13, y + 4, 3, 3, 'gold', 1.6, 3.0)
                    x = 18
                    continue
                if not gap:
                    hh = 5 + (k * 7 + r) % 2
                    col = (CLOTH + ['cream', 'slate'])[(k * 3 + r * 5 + load * 2) % 10] if load != 4 else ('wood', 'brick', 'thatch')[(k + r) % 3]
                    for yy in range(y + 7 - hh, y + 7):
                        im.p(x, yy, C(col, 2)); im.p(x + 1, yy, C(col, 1))
                x += 2 if not gap else 3
                k += 1
    elif kind in ('trunk', 'chest'):
        for x in range(2, w - 2):
            im.p(x, 9, C('dark', 1))
        for x in (5, w - 7):
            bx(im, x, 2, 2, h - 5, 'gold' if kind == 'chest' else 'slate', 2.2)
        bx(im, w // 2 - 1, 9, 3, 3, 'gold', 2.6)
    elif kind == 'safe':
        bx(im, 3, y0 + 2, w - 6, h - y0 - 8, 'slate', 2.2)
        O.blob(im, w // 2, h // 2 + 2, 2.5, 2.5, 'gold', 1.6, 3.0)
    return im


def kitchen(kind, col='white'):
    w = 16 if kind in ('stove', 'kachel', 'fridge', 'potbelly', 'icebox', 'barrelw') else 30
    im = Img(w, 40 if kind in ('kachel', 'fridge') else 30)
    if kind == 'stove':
        slab(im, 1, 8, 14, 6, 13, 'slate' if col == 'white' else col, tt=2.0, ft=1.4)
        bx(im, 4, 16, 8, 6, 'dark', 1.2); bx(im, 5, 18, 6, 3, 'lava', 2.0)
        bx(im, 6, 0, 3, 8, 'slate', 1.8)
        O.blob(im, 5, 10, 2, 1.5, 'dark', 1.0, 2.0); O.blob(im, 11, 10, 2, 1.5, 'dark', 1.0, 2.0)
    elif kind == 'potbelly':
        O.blob(im, 8, 18, 6, 8, 'slate', 0.8, 2.4)
        bx(im, 7, 0, 2, 11, 'slate', 1.8); bx(im, 6, 16, 4, 4, 'lava', 2.2); legs(im, (3, 11), 25, 3, 'slate')
    elif kind == 'kachel':                                   # tiled stove, floor to shoulder
        slab(im, 1, 4, 14, 4, 30, col, tt=3.0, ft=2.3)
        for y in range(9, 37):
            for x in range(1, 15):
                if (y - 9) % 6 == 0 or x % 5 == 0:
                    im.p(x, y, C(col, 0))
        bx(im, 5, 27, 6, 6, 'dark', 1.2); bx(im, 6, 29, 4, 3, 'lava', 2.4)
        slab(im, 3, 1, 10, 3, 2, 'white')
    elif kind == 'fridge':
        slab(im, 1, 2, 14, 4, 32, col, tt=3.0, ft=2.6)
        for x in range(1, 15):
            im.p(x, 18, C('slate', 1))
        bx(im, 11, 10, 2, 5, 'slate', 2.0); bx(im, 11, 22, 2, 6, 'slate', 2.0)
    elif kind == 'icebox':
        slab(im, 1, 10, 14, 5, 12, 'thatch'); bx(im, 3, 18, 10, 6, 'thatch', 2.6); bx(im, 7, 20, 2, 2, 'slate', 2.2)
    elif kind == 'barrelw':
        O.blob(im, 8, 19, 6.5, 9, 'wood', 0.9, 2.8)
        for y in (13, 24):
            for x in range(2, 14):
                im.p(x, y, C('slate', 2))
        bx(im, 4, 9, 8, 2, 'sea', 2.6)
    elif kind in ('sink', 'counter', 'range'):
        slab(im, 1, 8, 28, 7, 13, col if kind != 'range' else 'slate', tt=3.0, ft=2.2)
        for x in (10, 20):
            for y in range(16, 27):
                im.p(x, y, C(col if kind != 'range' else 'slate', 0))
        if kind == 'sink':
            bx(im, 9, 9, 12, 5, 'slate', 2.6); bx(im, 11, 10, 8, 3, 'sea', 2.4); bx(im, 14, 5, 2, 5, 'slate', 2.8)
        elif kind == 'range':
            for x in (6, 15, 24):
                O.blob(im, x, 11, 3, 2, 'dark', 0.8, 2.0)
            O.blob(im, 15, 7, 4, 3, 'orange', 1.4, 3.0); bx(im, 12, 18, 7, 6, 'dark', 1.2); bx(im, 13, 20, 5, 3, 'lava', 2.2)
        else:
            O.blob(im, 6, 9, 3, 3, 'orange', 1.4, 3.0); bx(im, 13, 6, 4, 6, 'glass', 2.6); bx(im, 20, 9, 7, 3, 'thatch', 2.6)
    elif kind == 'pantry':
        im = case('books', 'plank', 4)
        for i in range(8):
            O.blob(im, 6 + (i % 4) * 6, 10 + (i // 4) * 16, 2, 2.5, ('orange', 'red', 'yellow', 'leaf', 'white', 'purple')[(i + CLOTH.index(col) if col in CLOTH else i) % 6], 1.6, 3.0)
    return im


def hearth(mat):
    im = Img(30, 36)
    slab(im, 1, 4, 28, 4, 26, mat, tt=3.0, ft=2.2)
    for y in range(9, 33):
        for x in range(1, 29):
            if mat != 'white' and ((y % 4 == 0) or (x + (y // 4) * 4) % 8 == 0):
                im.p(x, y, C(mat, 0))
    bx(im, 8, 16, 14, 16, 'dark', 0.8)
    for x in range(10, 20):
        hh = 3 + int(5 * abs(math.sin(x * 1.3)))
        for y in range(31 - hh, 31):
            im.p(x, y, C('lava', 3 if y < 31 - hh + 2 else 2 if y < 29 else 1))
    slab(im, 0, 1, 30, 3, 2, 'wood' if mat != 'white' else 'white')
    O.blob(im, 6, 0, 2, 2, 'gold', 1.6, 3.0); bx(im, 20, -1, 5, 3, 'blue', 2.6)
    return im


def bath(kind, col='white'):
    im = Img(30 if kind in ('tub', 'towels') else 16, 26)
    if kind == 'tub':
        O.blob(im, 15, 14, 13, 8, 'white', 1.6, 3.0); O.blob(im, 15, 13, 10, 5, 'sea', 1.8, 3.0)
        bx(im, 25, 4, 2, 6, 'gold', 2.6); legs(im, (4, 24), 22, 3, 'gold')
    elif kind == 'washstand':
        slab(im, 1, 10, 14, 5, 8, 'thatch'); O.blob(im, 8, 11, 5, 2.5, 'white', 1.8, 3.0); bx(im, 7, 3, 3, 6, col, 2.6)
    elif kind == 'toilet':
        bx(im, 4, 2, 8, 9, 'white', 2.8); O.blob(im, 8, 17, 5, 5, 'white', 1.6, 3.0); O.blob(im, 8, 16, 3, 2.5, 'slate', 1.8, 2.6)
    else:                                                    # towel rail
        legs(im, (2, 26), 6, 18, 'thatch'); bx(im, 2, 7, 26, 2, 'thatch', 2.4)
        for i, x in enumerate((5, 13, 20)):
            bx(im, x, 8, 6, 11, CLOTH[(CLOTH.index(col) + i * 3) % 8], 2.6)
    return im


def tallclock(wood):
    im = Img(14, 42)
    slab(im, 2, 1, 10, 3, 9, wood); O.blob(im, 7, 8, 3.2, 3.2, 'white', 2.2, 3.0)
    im.p(7, 8, C('dark', 0)); im.p(7, 7, C('dark', 0)); im.p(8, 8, C('dark', 0))
    bx(im, 3, 13, 8, 22, wood, 2.2); bx(im, 5, 15, 4, 16, 'glass', 2.0); bx(im, 6, 20, 2, 9, 'gold', 2.6)
    slab(im, 1, 35, 12, 2, 4, wood)
    return im


def instrument(kind, col='wood'):
    im = Img(30 if kind in ('piano', 'organ') else 16, 40 if kind == 'organ' else 30)
    if kind == 'piano':
        slab(im, 1, 4, 28, 5, 14, col, tt=2.6, ft=1.9); bx(im, 2, 14, 26, 3, 'white', 3.0)
        for x in range(3, 27, 2):
            im.p(x, 14, C('dark', 0)); im.p(x, 15, C('dark', 0))
        legs(im, (2, 26), 23, 5, col); bx(im, 11, 6, 8, 5, 'white', 2.6)
    elif kind == 'organ':
        slab(im, 1, 18, 28, 4, 14, 'wood')
        for i, x in enumerate(range(3, 27, 3)):
            hh = 16 - abs(i - 4) * 2
            bx(im, x, 18 - hh, 2, hh, 'gold', 2.4)
        bx(im, 4, 24, 22, 2, 'white', 3.0); bx(im, 4, 28, 22, 2, 'white', 2.6)
    elif kind == 'harp':
        for y in range(2, 26):
            im.p(3, y, C('gold', 2)); im.p(4, y, C('gold', 1))
            im.p(4 + int((y - 2) * 0.4), 2 + int(abs(12 - y) * 0.1), C('gold', 3))
        for x in range(4, 13):
            for y in range(4 + (x - 4) // 2, 26 - (12 - x)):
                if x % 2 == 0:
                    im.p(x, y, C('white', 2))
            im.p(x, 3 + (x - 4) // 2, C('gold', 3)); im.p(x, 26 - (12 - x), C('gold', 1))
        bx(im, 2, 26, 8, 3, 'gold', 2.0)
    elif kind in ('cello', 'guitar'):
        O.blob(im, 8, 21, 5 if kind == 'cello' else 4, 6, col, 1.2, 3.0); O.blob(im, 8, 14, 3.5, 3, col, 1.4, 3.0)
        bx(im, 7, 1, 2, 13, 'dark', 1.4); O.blob(im, 8, 20, 1.5, 1.5, 'dark', 0.6, 1.2); legs(im, (3, 11), 26, 3, 'slate')
    elif kind == 'drum':
        slab(im, 2, 12, 12, 4, 9, 'red', tt=3.2, ft=2.2); bx(im, 2, 12, 12, 4, 'cream', 2.8)
        for x in range(3, 13, 3):
            for y in range(17, 24):
                im.p(x, y, C('gold', 2))
    elif kind == 'gramophone':
        slab(im, 3, 18, 10, 4, 5, 'wood'); O.blob(im, 8, 9, 6, 6, 'gold', 1.2, 3.0); O.blob(im, 8, 9, 2.5, 2.5, 'dark', 0.6, 1.4)
        bx(im, 7, 14, 2, 5, 'gold', 2.0)
    elif kind == 'stand':
        bx(im, 7, 10, 2, 16, 'slate', 2.0); bx(im, 3, 3, 10, 8, 'white', 2.9); legs(im, (4, 10), 26, 2, 'slate')
        for y in (5, 7, 9):
            for x in range(5, 12):
                im.p(x, y, C('dark', 1))
    return im


def plant(kind, col='red'):
    im = Img(16, 30 if kind in ('palm', 'ficus', 'orange') else 22)
    h = im.h
    slab(im, 4, h - 8, 8, 2, 5, 'tile' if kind != 'bonsai' else 'blue', tt=2.4, ft=1.8)
    if kind == 'fern':
        for a in range(7):
            for i in range(9):
                x, y = 8 + (a - 3) * i * 0.45, h - 8 - i * 1.1 + (abs(a - 3) * i * 0.12)
                im.p(int(x), int(y), C('leaf', 3 if i % 2 else 2)); im.p(int(x) + 1, int(y), C('leaf', 1))
    elif kind == 'cactus':
        bx(im, 6, h - 19, 4, 12, 'jungle', 2.6); bx(im, 2, h - 15, 3, 2, 'jungle', 2.4); bx(im, 2, h - 18, 2, 4, 'jungle', 2.6)
        bx(im, 11, h - 13, 3, 2, 'jungle', 2.4); bx(im, 12, h - 17, 2, 5, 'jungle', 2.6); im.p(7, h - 20, C('pink', 3))
    elif kind == 'snake':
        for i, x in enumerate((4, 6, 8, 10, 12)):
            for y in range(h - 9 - (10 if i % 2 else 13), h - 8):
                im.p(x, y, C('jungle', 3 if y % 3 else 1)); im.p(x - 1, y, C('yellow', 2) if y % 2 else C('jungle', 2))
    elif kind == 'flowers':
        O.blob(im, 8, h - 12, 5, 4, 'leaf', 1.2, 3.0)
        for x, y in ((4, h - 15), (8, h - 17), (12, h - 14), (6, h - 12), (10, h - 12)):
            O.blob(im, x, y, 1.6, 1.6, col, 2.0, 3.0); im.p(x, y, C('yellow', 3))
    elif kind in ('ficus', 'orange', 'palm'):
        bx(im, 7, h - 18, 2, 11, 'wood', 1.8)
        if kind == 'palm':
            for a in range(6):
                for i in range(8):
                    x, y = 8 + math.cos(a * 1.05 + 0.3) * i, h - 19 - abs(math.sin(a * 1.05 + 0.3)) * i * 0.9 + i * i * 0.07
                    im.p(int(x), int(y), C('palm', 3 if i % 2 else 2)); im.p(int(x), int(y) + 1, C('palm', 1))
        else:
            O.blob(im, 8, h - 22, 6.5, 6.5, 'leaf', 0.8, 3.0)
            if kind == 'orange':
                for x, y in ((5, h - 22), (10, h - 25), (11, h - 19), (7, h - 18)):
                    im.p(x, y, C('orange', 3)); im.p(x + 1, y, C('orange', 2))
    elif kind == 'bonsai':
        bx(im, 7, h - 13, 2, 5, 'wood', 1.6); O.blob(im, 6, h - 15, 4, 2.5, 'pine', 1.4, 3.0); O.blob(im, 11, h - 12, 3, 2, 'pine', 1.4, 3.0)
    elif kind == 'herbs':
        slab(im, 1, h - 8, 14, 2, 5, 'thatch')
        for x in range(2, 14):
            for y in range(h - 12 - (x * 7) % 4, h - 8):
                im.p(x, y, C(('leaf', 'grass', 'jungle')[x % 3], 2 + x % 2))
    return im


def lamp(kind, col='yellow'):
    im = Img(14, 34 if kind in ('floor', 'candelabra') else 20)
    h = im.h
    if kind == 'floor':
        bx(im, 6, 9, 2, h - 12, 'slate', 2.0); bx(im, 3, h - 3, 8, 2, 'slate', 1.6)
        slab(im, 2, 1, 10, 3, 6, col, tt=3.4, ft=2.8)
    elif kind == 'table':
        slab(im, 2, 10, 10, 3, 6, 'wood'); bx(im, 6, 6, 2, 5, 'gold', 2.2); slab(im, 3, 0, 8, 2, 5, col, tt=3.4, ft=2.8)
    elif kind == 'candelabra':
        bx(im, 6, 8, 2, h - 11, 'gold', 2.2); bx(im, 3, h - 3, 8, 2, 'gold', 1.6); bx(im, 1, 8, 12, 2, 'gold', 2.6)
        for x in (1, 6, 11):
            bx(im, x, 4, 2, 4, 'white', 2.8); im.p(x, 2, C('lava', 3)); im.p(x + 1, 3, C('lava', 2)); im.p(x, 3, C('yellow', 3))
    else:                                                    # lantern on a crate
        slab(im, 2, 11, 10, 3, 5, 'thatch'); bx(im, 4, 3, 6, 8, 'slate', 1.8); bx(im, 5, 5, 4, 4, 'yellow', 3.2)
    return im


def shop(kind, k=0):
    """Counters and loaded shelves: what a baker, a grocer, a post office, a chandler, a fishmonger or a tailor stands behind."""
    if kind == 'counter':
        im = Img(46, 30)
        wood = ('thatch', 'plank', 'wood', 'white', 'wood', 'plank', 'slate', 'thatch')[k]
        slab(im, 1, 7, 44, 9, 12, wood, tex=lambda x, y: -0.4 if x % 12 == 0 else 0)
        if k == 0:                                           # baker: loaves and a glass dome
            for x in range(5, 30, 6):
                O.blob(im, x, 10, 2.5, 1.8, 'thatch', 1.6, 3.0)
            O.blob(im, 37, 8, 5, 4, 'glass', 1.8, 3.0); O.blob(im, 37, 10, 3, 1.5, 'pink', 2.0, 3.0)
        elif k == 1:                                         # grocer: scales and a jar row
            bx(im, 4, 3, 10, 2, 'gold', 2.6); bx(im, 8, 5, 2, 5, 'gold', 2.0); O.blob(im, 5, 2, 2, 1.5, 'red', 2.0, 3.0)
            for i, x in enumerate(range(18, 42, 5)):
                bx(im, x, 5, 3, 6, ('orange', 'leaf', 'red', 'yellow', 'purple')[i], 2.6)
        elif k == 2:                                         # post: parcels, a stamp rack, a bell
            bx(im, 4, 4, 8, 6, 'thatch', 2.4); bx(im, 13, 6, 6, 4, 'thatch', 2.8); bx(im, 26, 5, 8, 5, 'white', 2.8); O.blob(im, 39, 9, 2.5, 2, 'gold', 1.6, 3.0)
            for y in (6, 8):
                for x in range(27, 33):
                    im.p(x, y, C('red', 2))
        elif k == 3:                                         # chandler: rope coils, a lantern, a brass bell
            for x in (7, 17):
                O.blob(im, x, 10, 4, 3, 'thatch', 1.0, 2.8); O.blob(im, x, 10, 1.5, 1, 'wood', 0.8, 1.6)
            bx(im, 27, 3, 5, 8, 'slate', 1.8); bx(im, 28, 5, 3, 4, 'yellow', 3.2); O.blob(im, 39, 8, 3, 3, 'gold', 1.6, 3.0)
        elif k == 4:                                         # tavern bar: taps and mugs
            for x in (8, 14, 20):
                bx(im, x, 2, 2, 8, 'gold', 2.4); bx(im, x - 1, 2, 4, 2, 'dark', 1.8)
            for x in (28, 33, 38):
                bx(im, x, 7, 3, 4, 'cream', 2.8); im.p(x + 3, 8, C('cream', 1))
        elif k == 5:                                         # tailor: bolts of cloth and a tape
            for i, x in enumerate((4, 12, 20)):
                slab(im, x, 6, 7, 3, 3, CLOTH[(i * 3 + 1) % 8], tt=3.0, ft=2.2)
            bx(im, 30, 9, 12, 1, 'yellow', 3.0); bx(im, 34, 6, 4, 3, 'slate', 2.6)
        elif k == 6:                                         # fish on ice
            bx(im, 3, 8, 40, 7, 'white', 3.0)
            for i, x in enumerate(range(6, 40, 7)):
                O.blob(im, x + 1, 11, 3, 1.5, ('slate', 'sea', 'pink', 'slate', 'orange')[i], 1.6, 3.0)
        else:                                                # customs / office: ledger, stamp, inkwell, lamp
            bx(im, 5, 8, 12, 6, 'white', 2.9); bx(im, 11, 8, 1, 6, 'dark', 1.4); bx(im, 22, 9, 4, 4, 'dark', 1.6); bx(im, 30, 4, 6, 3, 'leaf', 2.8); bx(im, 32, 7, 2, 4, 'gold', 2.2)
        return im
    if kind == 'shelf':
        im = Img(30, 40)
        slab(im, 1, 1, 28, 4, 33, 'wood' if k % 2 else 'plank', tt=2.9, ft=2.0)
        for r, y in enumerate((6, 15, 24)):
            bx(im, 3, y, 24, 8, 'dark', 1.4)
            for i, x in enumerate(range(4, 25, 4)):
                c = (CLOTH + ['white', 'cream'])[(i * 3 + r * 5 + k) % 10]
                if k == 0:
                    O.blob(im, x + 1.5, y + 5.5, 2, 2, 'thatch', 1.4, 3.0)                    # loaves
                elif k == 1:
                    bx(im, x, y + 3, 3, 5, c, 2.6); bx(im, x, y + 2, 3, 1, 'gold', 2.4)       # jars
                elif k == 2:
                    bx(im, x, y + 4, 3, 4, 'slate', 2.6); bx(im, x, y + 5, 3, 2, c, 2.6)      # tins
                elif k == 3:
                    bx(im, x + 1, y + 1, 1, 3, 'leaf', 2.0); bx(im, x, y + 3, 3, 5, ('leaf', 'wood', 'red')[i % 3], 2.2)   # bottles
                elif k == 4:
                    slab(im, x - 1, y + 3, 4, 2, 3, c, tt=3.0, ft=2.0)                       # bolts of cloth
                elif k == 5:
                    O.blob(im, x + 1.5, y + 5, 2, 2.5, 'thatch', 0.8, 2.6)                    # rope
                elif k == 6:
                    bx(im, x + 1, y + 1, 1, 6, 'wood', 2.4); bx(im, x, y + 1, 3, 2, 'slate', 2.6)   # tools
                elif k == 7:
                    O.blob(im, x + 1.5, y + 5.5, 2, 2, c, 1.6, 3.0)                           # toys and balls
                elif k == 8:
                    bx(im, x, y + 5, 3, 3, 'wood' if i % 2 else 'dark', 2.2); bx(im, x, y + 3, 2, 3, 'wood' if i % 2 else 'dark', 2.0)   # boots
                else:
                    bx(im, x, y + 2, 3, 6, 'white', 2.9); im.p(x + 1, y + 4, C(c, 2))          # letters in pigeonholes
        return im
    im = Img(16, 22)
    if kind == 'sack':
        O.blob(im, 8, 14, 6.5, 7, ('cream', 'thatch', 'sand', 'cream')[k], 1.2, 3.0)
        bx(im, 6, 5, 4, 2, 'wood', 2.0)
        if k == 3:
            for x, y in ((6, 8), (9, 7), (8, 9)):
                O.blob(im, x, y, 1.5, 1.5, 'dirt', 1.6, 3.0)
        elif k:
            bx(im, 6, 13, 4, 3, ('', 'red', 'wood')[k], 2.2)
    elif kind == 'barrel':
        O.blob(im, 8, 14, 6.5, 7.5, 'wood', 0.9, 2.8)
        for y in (10, 18):
            for x in range(2, 14):
                im.p(x, y, C('slate', 2))
        O.blob(im, 8, 8, 5, 2, ('wood', 'red', 'sea', 'leaf')[k], 1.6, 3.0)
        if k:
            for x in (5, 8, 11):
                O.blob(im, x, 7, 1.4, 1.4, ('', 'red', 'slate', 'leaf')[k], 2.0, 3.0)
    elif kind == 'crate':
        slab(im, 1, 8, 14, 5, 8, 'thatch'); bx(im, 3, 9, 10, 3, 'dark', 1.4)
        for i, x in enumerate((4, 7, 10)):
            O.blob(im, x + 0.5, 9.5, 1.6, 1.6, (('orange', 'red', 'leaf', 'glass')[k]), 1.8, 3.0)
    elif kind == 'basket':
        O.blob(im, 8, 15, 6, 5, 'thatch', 1.0, 2.8); O.blob(im, 8, 12, 5, 2, ('white', 'red', 'sand')[k], 1.8, 3.0)
        for x in range(3, 13, 2):
            im.p(x, 16, C('wood', 1))
    return im


def craft(kind):
    w = {'loom': 30, 'forge': 30, 'bench': 46, 'lathe': 30, 'netframe': 30, 'smoker': 30, 'press': 30}.get(kind, 16)
    im = Img(w, {'loom': 38, 'forge': 34, 'smoker': 38}.get(kind, 26))
    h = im.h
    if kind == 'anvil':
        slab(im, 4, 15, 8, 3, 6, 'wood'); bx(im, 2, 9, 12, 4, 'slate', 2.4); bx(im, 5, 13, 6, 3, 'slate', 1.6); bx(im, 0, 10, 3, 2, 'slate', 2.8)
    elif kind == 'forge':
        slab(im, 1, 12, 28, 6, 14, 'brick', tt=2.2, ft=1.8); bx(im, 7, 13, 16, 4, 'dark', 1.0)
        for x in range(8, 22):
            im.p(x, 14 + x % 2, C('lava', 1 + (x * 7) % 3))
        bx(im, 10, 0, 10, 12, 'slate', 1.6); bx(im, 8, 10, 14, 2, 'slate', 2.4)
    elif kind == 'bellows':
        O.blob(im, 8, 15, 6, 6, 'wood', 1.0, 2.6); bx(im, 7, 4, 2, 6, 'thatch', 2.4); bx(im, 13, 14, 3, 2, 'slate', 2.2)
        for y in (12, 15, 18):
            for x in range(4, 12):
                im.p(x, y, C('dark', 1))
    elif kind == 'loom':
        legs(im, (2, 26), 4, 32, 'thatch'); bx(im, 2, 4, 26, 2, 'thatch', 2.6); bx(im, 2, 24, 26, 3, 'thatch', 2.2)
        for x in range(5, 26, 2):
            for y in range(6, 24):
                im.p(x, y, C('white', 2) if y > 15 else C(CLOTH[(y // 2) % 8], 2))
        for y in range(6, 15):
            for x in range(5, 26):
                im.p(x, y, C(CLOTH[(y // 2) % 8], 2 + x % 2))
    elif kind == 'sewing':
        slab(im, 1, 13, 14, 4, 2, 'wood'); bx(im, 3, 6, 10, 4, 'dark', 1.6); bx(im, 3, 9, 3, 4, 'dark', 1.4); O.blob(im, 12, 9, 2, 2, 'gold', 1.6, 3.0)
        legs(im, (2, 12), 19, 5, 'slate'); bx(im, 2, 22, 12, 1, 'slate', 2.0)
    elif kind == 'spinning':
        O.blob(im, 6, 11, 5.5, 5.5, 'thatch', 1.0, 2.6); O.blob(im, 6, 11, 3.5, 3.5, 'dark', 0.4, 1.0); O.blob(im, 6, 11, 1, 1, 'thatch', 2.0, 3.0)
        bx(im, 2, 18, 13, 2, 'thatch', 2.2); legs(im, (3, 12), 20, 4, 'thatch'); bx(im, 13, 9, 2, 9, 'thatch', 2.4); O.blob(im, 13.5, 8, 1.5, 2, 'white', 2.0, 3.0)
    elif kind == 'potter':
        slab(im, 2, 14, 12, 4, 6, 'wood'); O.blob(im, 8, 14, 5, 2, 'slate', 1.6, 2.8); O.blob(im, 8, 10, 2.5, 4, 'tile', 1.4, 3.0)
    elif kind == 'grindstone':
        O.blob(im, 8, 11, 6, 6, 'cobble', 0.8, 2.8); O.blob(im, 8, 11, 1, 1, 'dark', 0.5, 1.0); legs(im, (2, 12), 14, 10, 'wood'); bx(im, 1, 22, 14, 2, 'wood', 1.6)
    elif kind in ('bench', 'lathe'):
        slab(im, 1, 8, w - 2, 7, 4, 'plank', tex=lambda x, y: -0.5 if y % 3 == 0 else 0); legs(im, (2, w - 4), 19, 6)
        bx(im, 2, 21, w - 4, 2, 'wood', 1.6)
        if kind == 'bench':
            bx(im, 4, 5, 6, 5, 'slate', 2.2); bx(im, 16, 9, 10, 2, 'thatch', 2.8); bx(im, 30, 6, 2, 6, 'wood', 2.4); bx(im, 29, 5, 4, 2, 'slate', 2.6); bx(im, 37, 9, 5, 3, 'red', 2.4)
        else:
            bx(im, 3, 4, 5, 7, 'slate', 2.0); bx(im, 22, 5, 5, 6, 'slate', 2.0); bx(im, 8, 7, 14, 2, 'thatch', 2.8)
    elif kind == 'toolchest':
        slab(im, 1, 10, 14, 4, 9, 'red', tt=2.8, ft=2.2)
        for y in (16, 19):
            bx(im, 3, y, 10, 2, 'red', 2.9); im.p(8, y + 1, C('slate', 3))
    elif kind == 'sawhorse':
        bx(im, 1, 10, 14, 3, 'thatch', 2.6); legs(im, (2, 12), 13, 11, 'thatch'); bx(im, 3, 6, 9, 4, 'plank', 2.8)
    elif kind == 'netframe':
        legs(im, (2, 26), 3, 21, 'thatch'); bx(im, 2, 3, 26, 2, 'thatch', 2.6)
        for y in range(5, 22):
            for x in range(4, 26):
                if (x + y) % 4 == 0 or (x - y) % 4 == 0:
                    im.p(x, y, C('teal', 1))
    elif kind == 'smoker':                                   # a rack of fish over a smoulder pan
        legs(im, (2, 26), 2, 34, 'wood'); bx(im, 2, 3, 26, 2, 'wood', 2.2); bx(im, 2, 16, 26, 2, 'wood', 2.0)
        for r, y in enumerate((5, 18)):
            for x in range(5, 25, 4):
                O.blob(im, x + 0.5, y + 4, 1.5, 4, 'thatch' if r else 'orange', 1.2, 2.8)
        bx(im, 7, 31, 16, 4, 'slate', 1.6); bx(im, 9, 32, 12, 2, 'lava', 1.6)
    elif kind == 'press':
        slab(im, 1, 16, 28, 4, 4, 'wood'); legs(im, (3, 25), 2, 14, 'wood'); bx(im, 3, 2, 24, 3, 'wood', 2.4); bx(im, 14, 5, 2, 8, 'slate', 2.4); bx(im, 8, 12, 14, 4, 'thatch', 2.4)
    elif kind == 'millstone':
        O.blob(im, 8, 14, 7, 5, 'cobble', 1.0, 2.8); O.blob(im, 8, 10, 6, 3.5, 'cobble', 1.8, 3.2); O.blob(im, 8, 10, 1.5, 1, 'dark', 0.5, 1.0)
    elif kind == 'churn':
        O.blob(im, 8, 16, 4.5, 7, 'slate', 1.2, 3.0); bx(im, 6, 5, 4, 4, 'slate', 2.6); bx(im, 5, 4, 6, 2, 'slate', 3.0)
    elif kind == 'butter':
        slab(im, 4, 12, 8, 3, 9, 'thatch'); bx(im, 7, 2, 2, 11, 'wood', 2.4)
        for y in (15, 20):
            for x in range(4, 12):
                im.p(x, y, C('slate', 2))
    elif kind == 'saddle':
        bx(im, 2, 12, 12, 2, 'wood', 2.2); legs(im, (3, 11), 14, 10, 'wood'); O.blob(im, 8, 9, 6, 3.5, 'brick', 1.2, 3.0); bx(im, 6, 11, 4, 6, 'brick', 1.8)
    return im


def study(kind, col='blue'):
    w = {'schooldesk': 16, 'teacher': 30, 'pulpit': 16, 'font': 16, 'confess': 30, 'typing': 30, 'abacus': 16, 'flag': 14, 'easel': 16, 'globe': 16}[kind]
    im = Img(w, 40 if kind in ('confess',) else 30 if kind in ('pulpit', 'flag', 'easel') else 24)
    if kind == 'schooldesk':
        slab(im, 1, 6, 14, 6, 3, 'plank'); legs(im, (2, 12), 15, 4, 'slate'); bx(im, 4, 7, 5, 4, 'white', 2.9); bx(im, 3, 18, 10, 2, 'plank', 2.4); legs(im, (4, 10), 20, 3, 'slate')
    elif kind == 'teacher':
        slab(im, 1, 6, 28, 7, 8, 'wood'); bx(im, 4, 7, 8, 5, 'white', 2.9); O.blob(im, 22, 7, 2.5, 2.5, 'red', 1.8, 3.0); bx(im, 15, 8, 3, 3, 'dark', 1.6)
    elif kind == 'pulpit':
        slab(im, 2, 6, 12, 4, 16, 'wood'); bx(im, 4, 12, 8, 8, col, 2.4); bx(im, 7, 13, 2, 6, 'gold', 2.6); bx(im, 5, 15, 6, 2, 'gold', 2.6); bx(im, 4, 3, 8, 3, 'white', 2.9)
    elif kind == 'font':
        O.blob(im, 8, 9, 6.5, 4, 'white', 1.6, 3.0); O.blob(im, 8, 8, 4.5, 2, 'sea', 1.8, 3.0); bx(im, 6, 12, 4, 8, 'white', 2.4); bx(im, 4, 19, 8, 3, 'white', 2.0)
    elif kind == 'confess':
        slab(im, 1, 2, 28, 4, 30, 'wood', tt=2.4, ft=1.8); bx(im, 4, 10, 9, 22, 'purple', 1.8); bx(im, 17, 10, 9, 22, 'dark', 1.2)
        for y in range(12, 22, 2):
            for x in range(18, 25, 2):
                im.p(x, y, C('wood', 3))
    elif kind == 'typing':
        slab(im, 1, 8, 28, 7, 4, 'plank'); legs(im, (2, 26), 19, 4); bx(im, 5, 4, 10, 6, 'dark', 1.8); bx(im, 6, 2, 8, 3, 'white', 2.9); bx(im, 19, 6, 7, 5, 'white', 2.8); bx(im, 20, 3, 5, 3, 'white', 2.5)
    elif kind == 'abacus':
        legs(im, (2, 12), 4, 18, 'wood'); bx(im, 2, 4, 12, 2, 'wood', 2.4)
        for r, y in enumerate((8, 11, 14, 17)):
            for x in range(4, 12):
                im.p(x, y, C('slate', 1))
            for x in ((4, 5, 6, 10), (4, 9, 10, 11), (4, 5, 10, 11), (5, 6, 7, 11))[r]:
                im.p(x, y, C(CLOTH[r * 2], 3)); im.p(x, y + 1, C(CLOTH[r * 2], 1))
    elif kind == 'flag':
        bx(im, 6, 1, 2, 26, 'gold', 2.2); bx(im, 3, 27, 8, 2, 'gold', 1.6)
        for y in range(2, 14):
            for x in range(8, 13 - (y % 5 == 4)):
                im.p(x, y + (x - 8) // 2, C(col, 3 - (x % 3 == 0)))
    elif kind == 'easel':
        for y in range(2, 28):
            im.p(3 - (y > 20), y, C('thatch', 2)); im.p(12 + (y > 20), y, C('thatch', 1)); im.p(8, min(27, y + 2), C('thatch', 0))
        bx(im, 2, 5, 12, 12, 'white', 2.9); O.blob(im, 7, 10, 3, 3, col, 1.8, 3.0); bx(im, 4, 13, 8, 2, 'leaf', 2.4); bx(im, 2, 17, 12, 2, 'thatch', 2.4)
    elif kind == 'globe':
        O.blob(im, 8, 9, 6, 6, 'sea', 1.2, 3.0); O.blob(im, 6, 8, 2.5, 3, 'leaf', 1.8, 3.0); O.blob(im, 11, 11, 2, 1.5, 'leaf', 1.8, 3.0)
        bx(im, 7, 15, 2, 4, 'gold', 2.2); bx(im, 4, 19, 8, 2, 'wood', 2.0)
    return im


def homey(kind, col='blue'):
    w = 30 if kind in ('aquarium', 'train', 'ironing', 'bookpile2', 'washtub') else 16
    im = Img(w, 30 if kind in ('birdcage', 'hatstand', 'mannequin', 'bust', 'armor') else 22)
    h = im.h
    if kind == 'aquarium':
        slab(im, 1, 12, 28, 3, 7, 'wood'); bx(im, 2, 1, 26, 12, 'sea', 2.4); bx(im, 2, 1, 26, 1, 'slate', 2.6)
        for x, y, c in ((7, 5, 'orange'), (15, 8, 'yellow'), (22, 4, 'red')):
            O.blob(im, x, y, 2, 1.2, c, 2.0, 3.0)
        for x in (5, 19, 24):
            for y in range(8, 12):
                im.p(x + y % 2, y, C('leaf', 2))
    elif kind == 'radio':
        slab(im, 2, 12, 12, 3, 7, 'thatch'); slab(im, 3, 3, 10, 2, 7, col if col in ('wood', 'plank') else 'wood'); O.blob(im, 6, 8, 2, 2, 'thatch', 1.0, 2.2); bx(im, 9, 6, 3, 2, 'yellow', 3.0)
    elif kind == 'tv':
        slab(im, 2, 13, 12, 3, 6, 'wood'); slab(im, 2, 2, 12, 2, 9, 'slate', tt=2.4, ft=1.8); bx(im, 4, 5, 8, 6, 'glass', 2.6); im.p(4, 1, C('slate', 3)); im.p(11, 0, C('slate', 3))
    elif kind == 'horse':
        O.blob(im, 8, 11, 5, 3, col, 1.6, 3.0); bx(im, 10, 5, 3, 6, col, 2.6); bx(im, 11, 4, 4, 3, col, 2.8); legs(im, (4, 10), 13, 4, col)
        for x in range(2, 14):
            im.p(x, 18 if 3 < x < 12 else 17, C('wood', 2))
    elif kind == 'blocks':
        for x, y, c in ((2, 14, 'red'), (7, 14, 'blue'), (4, 9, 'yellow'), (11, 15, 'leaf')):
            slab(im, x, y, 4, 2, 3, c, tt=3.2, ft=2.4)
    elif kind == 'dollhouse':
        slab(im, 2, 8, 12, 2, 11, 'pink', tt=3.0, ft=2.6)
        for y in range(2, 8):
            for x in range(8 - (y - 1), 8 + (y - 1)):
                im.p(x, y, C('red', 2 + (x + y) % 2))
        for x, y in ((4, 12), (9, 12), (4, 16)):
            bx(im, x, y, 3, 3, 'glass', 2.6)
        bx(im, 9, 16, 3, 4, 'wood', 2.2)
    elif kind == 'teddy':
        O.blob(im, 8, 15, 4, 4.5, 'thatch', 1.4, 3.0); O.blob(im, 8, 9, 3, 3, 'thatch', 1.6, 3.0); im.p(5, 6, C('thatch', 2)); im.p(11, 6, C('thatch', 2)); im.p(7, 9, C('dark', 0)); im.p(9, 9, C('dark', 0))
    elif kind == 'train':
        for x in range(2, 28):
            im.p(x, 18, C('slate', 2)); im.p(x, 20, C('slate', 1))
        for i, x in enumerate((3, 11, 19)):
            slab(im, x, 11, 7, 2, 4, ('red', 'blue', 'yellow')[i], tt=3.0, ft=2.4); im.p(x + 1, 18, C('dark', 0)); im.p(x + 5, 18, C('dark', 0))
        bx(im, 4, 7, 2, 4, 'dark', 1.6)
    elif kind == 'cradle':
        slab(im, 2, 9, 12, 4, 5, 'thatch'); bx(im, 4, 10, 8, 3, col, 2.8); bx(im, 2, 4, 5, 6, 'thatch', 2.4)
        for x in range(1, 15):
            im.p(x, 19 if 3 < x < 12 else 18, C('wood', 2))
    elif kind == 'birdcage':
        bx(im, 7, 14, 2, 14, 'slate', 2.0); bx(im, 4, 27, 8, 2, 'slate', 1.6)
        for x in range(3, 13, 2):
            for y in range(3, 14):
                im.p(x, y, C('gold', 2))
        for x in range(3, 13):
            im.p(x, 3, C('gold', 3)); im.p(x, 13, C('gold', 1))
        O.blob(im, 8, 9, 1.8, 2, col, 2.0, 3.0)
    elif kind == 'shipmodel':
        slab(im, 1, 15, 14, 3, 3, 'wood'); O.blob(im, 8, 13, 6, 2, 'wood', 1.2, 2.6)
        for y in range(2, 12):
            im.p(8, y, C('wood', 1))
            for x in range(9, 9 + (y - 1) // 2 + 1):
                im.p(x, y, C('white', 3)); im.p(8 - (x - 8), y + 1 if y < 11 else y, C('white', 2))
    elif kind == 'ironing':
        slab(im, 2, 8, 26, 4, 2, 'white'); bx(im, 8, 5, 7, 4, 'slate', 2.6)
        for i in range(8):
            im.p(8 + i, 14 + i, C('slate', 1)); im.p(22 - i, 14 + i, C('slate', 2))
    elif kind == 'washtub':
        O.blob(im, 15, 14, 12, 6, 'thatch', 1.0, 2.6); O.blob(im, 15, 12, 10, 3.5, 'foam', 1.8, 3.0); bx(im, 20, 4, 6, 9, 'thatch', 2.4)
    elif kind == 'laundry':
        O.blob(im, 8, 15, 6, 5, 'thatch', 1.0, 2.8); O.blob(im, 6, 11, 3, 2, 'white', 2.0, 3.0); O.blob(im, 10, 11, 3, 2, col, 2.0, 3.0)
    elif kind == 'bucket':
        slab(im, 4, 12, 8, 2, 7, 'slate', tt=2.0, ft=2.4); bx(im, 10, 1, 2, 12, 'thatch', 2.4); bx(im, 9, 0, 4, 2, 'white', 2.6)
    elif kind == 'catbed':
        O.blob(im, 8, 15, 6.5, 4, col, 1.2, 2.8); O.blob(im, 8, 14, 3.5, 2.2, ('thatch', 'dark', 'cobble', 'orange')[CLOTH.index(col) % 4], 1.6, 3.0)
    elif kind in ('bookpile', 'bookpile2'):
        for i in range(5 if kind == 'bookpile' else 9):
            x = 3 + (i % 2) + (14 if i >= 5 else 0)
            slab(im, x, 16 - (i % 5) * 3, 9, 1, 2, CLOTH[(i * 3 + CLOTH.index(col)) % 8], tt=3.0, ft=2.2)
    elif kind == 'suitcase':
        slab(im, 2, 11, 12, 3, 7, col if col != 'blue' else 'wood'); bx(im, 6, 9, 4, 2, 'dark', 1.6)
        for x in (4, 11):
            bx(im, x, 11, 1, 10, 'gold', 2.4)
    elif kind == 'vase':
        bx(im, 5, 14, 6, 6, 'white', 2.4); O.blob(im, 8, 9, 3, 4.5, col, 1.4, 3.0); bx(im, 7, 3, 2, 3, col, 2.6)
        for x, y in ((6, 1), (9, 0), (10, 2)):
            im.p(x, y, C('pink', 3)); im.p(x, y + 1, C('leaf', 2))
    elif kind == 'hatstand':
        bx(im, 7, 3, 2, 24, 'wood', 2.2); bx(im, 4, 27, 8, 2, 'wood', 1.6)
        for x, y in ((3, 5), (11, 7), (4, 10)):
            im.p(x, y, C('wood', 3)); im.p(x + 1, y, C('wood', 2))
        O.blob(im, 8, 3, 4, 2, 'dark', 1.4, 2.6); bx(im, 9, 8, 4, 10, col, 2.4)
    elif kind == 'mannequin':
        bx(im, 7, 18, 2, 9, 'wood', 2.2); bx(im, 4, 27, 8, 2, 'wood', 1.6); O.blob(im, 8, 11, 4, 7, col, 1.4, 3.0); O.blob(im, 8, 3, 2, 2, 'thatch', 1.8, 3.0)
    elif kind == 'bust':
        slab(im, 3, 16, 10, 3, 9, 'white', tt=3.0, ft=2.2); O.blob(im, 8, 12, 4, 3.5, 'cobble', 1.6, 3.0); O.blob(im, 8, 6, 3, 3.5, 'cobble', 1.8, 3.2)
    elif kind == 'armor':
        bx(im, 7, 20, 2, 7, 'wood', 2.0); bx(im, 4, 27, 8, 2, 'wood', 1.6); O.blob(im, 8, 13, 4.5, 6, 'slate', 1.4, 3.2); O.blob(im, 8, 5, 3, 3.5, 'slate', 1.8, 3.2); bx(im, 6, 5, 4, 1, 'dark', 1.0)
    elif kind == 'shoes':
        slab(im, 1, 10, 14, 2, 9, 'thatch')
        for y in (13, 17):
            for i, x in enumerate((2, 6, 10)):
                bx(im, x, y, 3, 2, ('dark', 'wood', 'red', 'blue')[(i + y) % 4], 2.4)
    return im


# ───────────────────────── wall pieces ─────────────────────────
def hang(kind, k=0):
    w = 30 if kind in ('tapestry', 'wshelf', 'bigmap', 'pans', 'board', 'hooks', 'landscape', 'butterflies') else 14
    im = Img(w, 16 if kind not in ('tapestry',) else 22)
    c = CLOTH[k % 8]
    if kind in ('painting', 'landscape'):
        fr = ('gold', 'wood', 'dark', 'white')[k % 4]
        bx(im, 0, 1, w, 13, fr, 2.2)
        for y in range(3, 12):
            for x in range(2, w - 2):
                sub = k % 5
                if sub == 0:
                    col = tone('glass', 2.4, x, y) if y < 7 else tone('sea', 2.0 + (x + y) % 2, x, y)
                elif sub == 1:
                    col = tone('glass', 2.6, x, y) if y < 5 + abs(x - w // 2) // 2 else tone('pine', 2.2, x, y)
                elif sub == 2:
                    col = tone('cream', 2.6, x, y) if abs(x - w / 2) > 2.5 or y < 4 else tone(('skin', c)[y > 8], 2.4, x, y)
                elif sub == 3:
                    col = tone(c, 1.6 + ((x * 3 + y * 5) % 7) * 0.25, x, y)
                else:
                    col = tone('dark', 1.6, x, y) if (x - w / 2) ** 2 + (y - 7) ** 2 > 9 else tone(('orange', 'yellow', 'red')[k % 3], 2.6, x, y)
                im.p(x, y, col)
    elif kind == 'mirror':
        for y in range(1, 15):
            hw = (5 if k != 1 else int(5.5 * math.sqrt(max(0, 1 - ((y - 7.5) / 7.0) ** 2)))) + 1
            for x in range(7 - hw, 7 + hw):
                edge = x in (7 - hw, 7 + hw - 1) or y in (1, 14)
                im.p(x, y, C(('gold', 'gold', 'wood')[k], 2) if edge else tone('glass', 2.2 + (1.0 if (x + y) % 7 < 2 else 0), x, y))
    elif kind == 'clock':
        if k == 2:                                           # cuckoo clock
            bx(im, 3, 3, 8, 8, 'wood', 2.2)
            for y in range(0, 4):
                for x in range(7 - y - 1, 7 + y + 1):
                    im.p(x, y, C('wood', 1))
            bx(im, 6, 11, 1, 4, 'gold', 2.4); bx(im, 8, 11, 1, 3, 'gold', 2.4)
            O.blob(im, 7, 7, 2.5, 2.5, 'white', 2.2, 3.0)
        else:
            O.blob(im, 7, 8, 6, 6, ('gold', 'slate')[k], 1.4, 2.6); O.blob(im, 7, 8, 4.5, 4.5, 'white', 2.4, 3.0)
        im.p(7, 8, C('dark', 0)); im.p(7, 6 + (k == 2), C('dark', 0)); im.p(8, 8 - (k == 2), C('dark', 0))
    elif kind == 'wshelf':
        bx(im, 1, 11, 28, 2, 'wood', 2.4); im.p(4, 13, C('wood', 1)); im.p(25, 13, C('wood', 1))
        for i, x in enumerate(range(3, 26, 4)):
            j = (i + k * 2) % 6
            if j < 2:
                bx(im, x, 5, 3, 6, CLOTH[(i * 3 + k) % 8], 2.6)
            elif j < 4:
                O.blob(im, x + 1.5, 8, 2, 2.6, ('white', 'tile', 'blue', 'gold')[(i + k) % 4], 1.6, 3.0)
            else:
                bx(im, x, 7, 2, 4, 'leaf', 2.4); bx(im, x, 9, 3, 2, 'tile', 2.2)
    elif kind == 'antlers':
        bx(im, 5, 9, 4, 5, 'wood', 2.2)
        for sx in (-1, 1):
            for i in range(6):
                im.p(7 + sx * (1 + i), 9 - i, C('cream', 2)); im.p(7 + sx * (3 + i // 2), 5 - i // 2 + 2, C('cream', 3))
    elif kind == 'fish':
        bx(im, 0, 3, 14, 10, 'wood', 2.0); O.blob(im, 6, 8, 5, 2.5, ('sea', 'slate', 'orange')[k % 3], 1.6, 3.2); im.p(12, 6, C('sea', 2)); im.p(12, 10, C('sea', 2)); im.p(3, 7, C('dark', 0))
    elif kind == 'bigmap':
        bx(im, 0, 1, 30, 14, 'wood', 2.0); bx(im, 2, 3, 26, 10, 'cream' if k % 2 == 0 else 'sea', 2.6)
        for x, y, r in ((9, 8, 4), (19, 7, 3), (24, 10, 1.5)):
            O.blob(im, x, y, r, r * 0.7, 'leaf' if k % 2 else 'sand', 1.8, 3.0)
        for x in range(4, 26, 3):
            im.p(x, 5 + (x * 5) % 6, C('red', 2))
    elif kind == 'poster':
        bx(im, 1, 1, 12, 14, 'white', 2.9); bx(im, 2, 2, 10, 7, c, 2.4); O.blob(im, 7, 5, 2.5, 2.5, CLOTH[(k + 3) % 8], 2.0, 3.0)
        for y in (11, 13):
            for x in range(3, 11):
                im.p(x, y, C('dark', 1))
    elif kind == 'hooks':
        bx(im, 1, 2, 28, 2, 'wood', 2.4)
        for i, x in enumerate((4, 11, 18, 24)):
            im.p(x, 4, C('gold', 3))
            if (i + k) % 3 != 2:
                bx(im, x - 2, 5, 5, 10, CLOTH[(i * 3 + k) % 8] if (i + k) % 2 else 'slate', 2.3)
    elif kind == 'tapestry':
        for y in range(1, 21):
            for x in range(2, 28):
                edge = x < 4 or x > 25 or y < 3 or y > 18
                d_ = abs((x % 8) - 3.5) + abs((y % 8) - 3.5)
                im.p(x, y, C('gold', 2) if edge and (x + y) % 2 else tone(c if d_ > 2.5 else CLOTH[(k + 4) % 8], 2.2, x, y))
        bx(im, 0, 0, 30, 2, 'wood', 2.2)
    elif kind == 'plate':
        O.blob(im, 7, 8, 5.5, 5.5, 'white', 2.2, 3.0); O.blob(im, 7, 8, 3, 3, c, 2.0, 3.0); im.p(7, 8, C('white', 3))
    elif kind == 'sconce':
        bx(im, 6, 8, 2, 6, 'gold', 2.2); bx(im, 4, 12, 6, 2, 'gold', 2.6)
        if k == 0:
            bx(im, 6, 5, 2, 3, 'white', 2.8); im.p(6, 3, C('lava', 3)); im.p(7, 4, C('lava', 2)); im.p(6, 4, C('yellow', 3))
        else:
            slab(im, 3, 3, 8, 2, 4, ('yellow', 'cream', 'orange')[k % 3], tt=3.4, ft=2.9)
    elif kind == 'cross':
        bx(im, 6, 1, 2, 14, 'gold' if k else 'wood', 2.4); bx(im, 3, 4, 8, 2, 'gold' if k else 'wood', 2.6)
    elif kind == 'anchor':
        bx(im, 6, 2, 2, 11, 'slate', 2.4); bx(im, 4, 4, 6, 1, 'slate', 2.8); O.blob(im, 7, 2, 1.5, 1.5, 'slate', 2.0, 3.0)
        for i in range(4):
            im.p(3 + i, 13 - i // 2, C('slate', 2)); im.p(10 - i, 13 - i // 2, C('slate', 1))
    elif kind == 'buoy':
        O.blob(im, 7, 8, 6, 6, 'white', 2.0, 3.0); O.blob(im, 7, 8, 3, 3, 'dark', 0.0, 0.4)
        for x, y in ((2, 8), (11, 8), (7, 3), (7, 12)):
            bx(im, x - (x == 7), y - (x != 7), 2 + (x == 7), 2 + (x != 7), 'red', 2.4)
    elif kind == 'wheel':
        O.blob(im, 7, 8, 5.5, 5.5, 'wood', 1.4, 2.8); O.blob(im, 7, 8, 3.5, 3.5, 'dark', 0.2, 0.6); O.blob(im, 7, 8, 1.2, 1.2, 'gold', 2.0, 3.0)
        for dx, dy in ((0, -7), (0, 7), (-7, 0), (7, 0), (-5, -5), (5, 5), (-5, 5), (5, -5)):
            im.p(7 + dx * 6 // 7, 8 + dy * 6 // 7, C('wood', 3))
            im.p(7 + dx // 2, 8 + dy // 2, C('wood', 2))
    elif kind == 'calendar':
        bx(im, 2, 1, 10, 14, 'white', 2.9); bx(im, 2, 1, 10, 4, 'red', 2.4)
        for y in range(7, 14, 2):
            for x in range(4, 11, 2):
                im.p(x, y, C('dark', 1))
    elif kind == 'diploma':
        bx(im, 0, 3, 14, 10, ('wood', 'gold')[k % 2], 2.0); bx(im, 2, 5, 10, 6, 'cream', 2.9); im.p(10, 9, C('red', 2)); im.p(10, 10, C('red', 1))
        for x in range(3, 9):
            im.p(x, 7, C('dark', 1))
    elif kind == 'pans':
        bx(im, 1, 2, 28, 2, 'slate', 2.2)
        for i, x in enumerate((5, 12, 19, 25)):
            O.blob(im, x, 9, 3 - i % 2, 3 - i % 2, ('slate', 'gold', 'dark', 'gold')[(i + k) % 4], 1.4, 3.0); bx(im, x, 4, 1, 3, 'dark', 1.6)
    elif kind == 'herbs':
        bx(im, 1, 2, 12, 1, 'wood', 2.2)
        for i, x in enumerate((3, 6, 9)):
            O.blob(im, x + 0.5, 8, 1.5, 4.5, ('leaf', 'thatch', 'purple', 'white')[(i + k) % 4], 1.4, 3.0)
    elif kind == 'horseshoe':
        for a in range(10):
            t_ = math.pi * (0.1 + a * 0.2)
            im.p(int(7 + 4.5 * math.cos(t_)), int(7 - 5 * math.sin(t_)) + 2, C('slate', 3)); im.p(int(7 + 3.5 * math.cos(t_)), int(7 - 4 * math.sin(t_)) + 2, C('slate', 1))
    elif kind == 'embroidery':
        O.blob(im, 7, 8, 6, 6, 'thatch', 1.6, 2.6); O.blob(im, 7, 8, 4.5, 4.5, 'white', 2.6, 3.0); O.blob(im, 7, 8, 2, 2, c, 2.0, 3.0); im.p(7, 11, C('leaf', 2))
    elif kind == 'butterflies':
        bx(im, 0, 1, 30, 14, 'wood', 2.0); bx(im, 2, 3, 26, 10, 'cream', 2.8)
        for i, x in enumerate(range(5, 26, 5)):
            for y in (5, 9):
                cc = CLOTH[(i * 3 + y + k) % 8]
                im.p(x, y + 1, C('dark', 0)); im.p(x - 1, y, C(cc, 3)); im.p(x + 1, y, C(cc, 3)); im.p(x - 1, y + 1, C(cc, 2)); im.p(x + 1, y + 1, C(cc, 2))
    elif kind == 'board':                                    # school blackboard / tariff board / hymn board
        bx(im, 0, 1, 30, 14, 'wood', 2.2); bx(im, 2, 3, 26, 10, ('pine', 'dark', 'slate')[k % 3], 1.4)
        for y in (5, 8, 11)[: 2 + k % 2]:
            for x in range(4, 20 + (y * 3) % 6):
                if (x * 7 + y) % 5:
                    im.p(x, y, C('white', 3))
    elif kind == 'keys':
        bx(im, 1, 3, 12, 9, 'wood', 2.2)
        for x in range(3, 12, 3):
            im.p(x, 5, C('gold', 3)); im.p(x, 6, C('gold', 2)); im.p(x, 7, C('gold', 2)); im.p(x + 1, 8, C('gold', 1))
    elif kind == 'barometer':
        bx(im, 5, 1, 4, 14, 'wood', 2.2); O.blob(im, 7, 10, 3.5, 3.5, 'white', 2.4, 3.0); im.p(7, 10, C('dark', 0)); im.p(8, 9, C('red', 2)); bx(im, 6, 3, 2, 4, 'glass', 2.6)
    return im


def window(kind, k=0):
    """A window on the upper wall face. One tile wide (bay and shop windows two)."""
    w = 30 if kind in ('bay', 'shopfront') else 16
    im = Img(w, 16)
    c = CLOTH[k % 8]
    gl = lambda x, y: tone('glass', 1.4 + (1.4 if (x + y) % 16 < 7 else 0), x, y)
    if kind == 'porthole':
        O.blob(im, 8, 9, 5.5, 5.5, 'gold', 1.6, 2.8)
        for y in range(5, 14):
            for x in range(4, 13):
                if (x - 8) ** 2 + (y - 9) ** 2 <= 12:
                    im.p(x, y, gl(x, y))
    elif kind == 'slit':
        bx(im, 3, 9, 10, 5, 'cobble', 1.8)
        for y in range(10, 13):
            for x in range(4, 12):
                im.p(x, y, gl(x, y) if x % 3 else C('dark', 1))
    else:
        x0, x1, y0, y1 = (2, w - 3, 3, 14) if kind != 'tall' else (4, 11, 1, 15)
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if kind == 'arch' and y < y0 + 4 and (x - (x0 + x1) / 2.0) ** 2 > ((x1 - x0) / 2.0 + 0.5) ** 2 - ((y0 + 4 - y) * 1.6) ** 2:
                    continue
                edge = x in (x0, x1) or y in (y0, y1)
                bar = False
                if kind in ('sash', 'curtain', 'shutter', 'box', 'bay', 'shopfront'):
                    bar = (x - x0) % (6 if w == 16 else 7) == 0 or y == (y0 + y1) // 2
                elif kind == 'lattice':
                    bar = (x + y) % 4 == 0 or (x - y) % 4 == 0
                elif kind in ('tall', 'arch'):
                    bar = x == (x0 + x1) // 2 or (y - y0) % 5 == 4
                elif kind == 'blinds':
                    bar = y % 2 == 0
                col = C('white' if kind not in ('lattice', 'stained') else 'slate', 3 if not edge else 2) if (edge or bar) else gl(x, y)
                if kind == 'stained' and not edge:
                    seg = ((x - x0) // 3 + (y - y0) // 3 * 2 + k)
                    col = C('dark', 0) if (x - x0) % 3 == 0 or (y - y0) % 3 == 0 else C(('red', 'blue', 'yellow', 'teal', 'purple', 'orange')[seg % 6], 3)
                if kind == 'blinds' and bar and not edge:
                    col = C('cream', 2)
                im.p(x, y, col)
        if kind == 'curtain':
            for y in range(y0, y1 + 1):
                for x in (x0, x0 + 1, x0 + 2, x1 - 2, x1 - 1, x1):
                    if not (y > y1 - 4 and x in (x0 + 2, x1 - 2)):
                        im.p(x, y, C(c, 3 if x % 2 else 2))
            bx(im, x0 - 1, y0 - 1, x1 - x0 + 3, 1, 'wood', 2.4)
        elif kind == 'shutter':
            for sx in (x0 - 2, x1 + 1):
                for y in range(y0, y1 + 1):
                    im.p(sx, y, C(c, 2 + y % 2)); im.p(sx + 1, y, C(c, 1 + y % 2))
        elif kind == 'box':
            bx(im, x0 - 1, y1, x1 - x0 + 3, 2, 'tile', 2.2)
            for x in range(x0, x1 + 1, 2):
                im.p(x, y1 - 1, C(c, 3)); im.p(x + 1, y1 - 1, C('leaf', 2))
        elif kind == 'shopfront':
            for i, x in enumerate(range(5, 26, 5)):
                O.blob(im, x, 11, 1.8, 1.8, CLOTH[(i * 3 + k) % 8], 2.0, 3.0)
            for x in range(1, 29):
                im.p(x, 2, C(c, 3 if (x // 3) % 2 else 1)); im.p(x, 1, C(c, 2))
    return im


# ───────────────────────── rugs ─────────────────────────
def rug(kind, col, size=1):
    w, h = {'runner': (62, 14), 'runnerv': (14, 46), 'round': (30 + 16 * size, 20 + 10 * size), 'persian': (46 + 32 * size, 30 + 16 * size), 'patch': (46, 30),
            'fur': (30, 22), 'mat': (30, 10), 'stripe': (62, 30), 'check': (46, 30), 'oval': (46, 26)}[kind]
    im = Img(w, h)
    c2 = CLOTH[(CLOTH.index(col) + 3) % 8] if col in CLOTH else 'cream'
    for y in range(h):
        for x in range(w):
            edge = min(x, y, w - 1 - x, h - 1 - y)
            nx, ny = (x - w / 2.0 + 0.5) / (w / 2.0), (y - h / 2.0 + 0.5) / (h / 2.0)
            r2 = nx * nx + ny * ny
            c = None
            if kind in ('runner', 'runnerv'):
                u = x if kind == 'runner' else y
                c = C('cream', 2) if edge < 1 else C(col, 0) if edge < 2 else tone(col if abs((u % 12) - 6) + abs((y if kind == 'runner' else x) - (h if kind == 'runner' else w) // 2) > 4 else c2, 2.2, x, y)
                if (u < 2 or u > (w if kind == 'runner' else h) - 3) and (x + y) % 2:
                    c = None
            elif kind in ('round', 'oval'):
                if r2 <= 1:
                    ring = int(math.sqrt(r2) * (4 if kind == 'round' else 6))
                    c = tone((col, c2, col, 'cream', col, c2)[ring % 6], 2.2 + (0.4 if ring % 2 else 0), x, y)
            elif kind == 'persian':
                if edge < 1:
                    c = C('cream', 2) if (x + y) % 2 else None
                elif edge < 3:
                    c = C(col, 0)
                elif edge < 6:
                    c = C('gold', 2) if (x + y) % 4 < 2 else C(c2, 2)
                else:
                    med = abs(nx) * 1.4 + abs(ny) * 1.4
                    c = tone(c2 if med < 0.5 else 'cream' if med < 0.62 else col, 2.0 + (0.6 if (x // 3 + y // 3) % 2 and med > 0.62 else 0), x, y)
            elif kind == 'patch':
                c = tone(CLOTH[((x // 8) * 3 + (y // 8) * 5 + CLOTH.index(col)) % 8], 2.3 - (0.8 if x % 8 == 0 or y % 8 == 0 else 0), x, y)
            elif kind == 'fur':
                if r2 <= 1 + 0.25 * math.sin(math.atan2(ny, nx) * 4) and not (abs(nx) < 0.25 and ny > 0.75):
                    c = tone(col, 2.0 + (0.8 if (x * 7 + y * 3) % 5 == 0 else 0) + (0.6 if col == 'white' and ((x // 6 + y // 5) % 3 == 0) and False else 0), x, y)
                    if col == 'white' and ((x // 7) * 3 + (y // 6)) % 4 == 0 and r2 < 0.7:
                        c = tone('dark', 1.6, x, y)
            elif kind == 'mat':
                c = C('wood', 0) if edge < 1 else tone(col, 1.6 + (0.8 if y % 3 == 0 else 0), x, y)
            elif kind == 'stripe':
                c = tone((col, 'cream', c2, 'cream')[(y // 4) % 4], 2.3, x, y) if 2 <= x < w - 2 or (x + y) % 2 else None
            elif kind == 'check':
                c = C(col, 0) if edge < 1 else tone(col if ((x // 6) + (y // 6)) % 2 else 'cream', 2.4, x, y)
            if c:
                im.p(x, y, c)
    return im


def build():
    if _out:
        return _out
    for c in CLOTH:
        add('bed', 'i_bedx_' + c, bed(c), (1, 2))
    for c in ('red', 'blue', 'teal', 'purple', 'yellow', 'leaf'):
        add('bed2', 'i_bedx2_' + c, bed(c, True), (2, 2))
    for c in ('pink', 'orange', 'blue', 'leaf'):
        add('bed', 'i_bedxq_' + c, bed(c, False, 'quilt'), (1, 2))
    for c in ('red', 'purple', 'blue'):
        add('bed2', 'i_bedxc_' + c, bed(c, True, 'canopy'), (2, 2))
    for c in ('cream', 'slate'):
        add('cot', 'i_bedxcot_' + c, bed(c, False, 'cot'), (1, 2))
    for st in range(3):
        for c in CLOTH[:6] if st else CLOTH:
            add('sofa', 'i_xsofa%d_%s' % (st, c), sofa(c, st), (2, 1))
    for c in CLOTH:
        add('armchair', 'i_xarm_' + c, armchair(c))
    for c in ('red', 'leaf', 'purple', 'slate'):
        add('armchair', 'i_xwing_' + c, armchair(c, True))
    for w_ in WOODS:
        add('stool', 'i_xstool_' + w_, seat('stool', w_))
        add('rocker', 'i_xrocker_' + w_, seat('rocker', w_, 'red' if w_ == 'wood' else 'blue'))
        add('tround', 'i_xround_' + w_, table('round', w_), (2, 1))
        add('tlong', 'i_xlong_' + w_, table('long', w_, ('white', 'blue', None)[WOODS.index(w_)]), (3, 1))
        add('tcoffee', 'i_xcoffee_' + w_, table('coffee', w_), (2, 1))
        add('clock', 'i_xclock_' + w_, tallclock(w_))
    for i, c in enumerate(CLOTH):
        add('chair', 'i_xchair_' + c, seat('chair', WOODS[i % 3], c))
        if i < 5:
            add('beanbag', 'i_xbean_' + c, seat('beanbag', 'wood', c))
            add('tcloth', 'i_xcloth_' + c, table('cloth', 'plank', c), (2, 1))
        add('tside', 'i_xside_' + c, table('side', WOODS[i % 3], c if i % 2 else None))
    add('tgame', 'i_xchess', table('chess', 'wood'))
    add('vanity', 'i_xvanity', table('vanity', 'thatch'), (2, 1))
    for i, w_ in enumerate(['wood', 'plank', 'thatch', 'white', 'blue', 'leaf', 'red']):
        add('wardrobe', 'i_xward_' + w_, case('wardrobe', w_), (2, 1))
        add('dresser', 'i_xdress_' + w_, case('dresser', w_, i), (2, 1))
        if i < 4:
            add('cupboard', 'i_xcup_' + w_, case('cupboard', w_, i), (2, 1))
            add('narrow', 'i_xnarrow_' + w_, case('narrow', w_))
            add('vitrine', 'i_xvit_' + w_, case('vitrine', w_, i), (2, 1))
    for ld in range(5):
        add('books', 'i_booksx%d' % ld, case('books', WOODS[ld % 3], ld), (2, 1))
        add('lowshelf', 'i_lowshelfx%d' % ld, case('lowshelf', WOODS[(ld + 1) % 3], ld), (2, 1))
    for w_ in WOODS:
        add('trunk', 'i_xtrunk_' + w_, case('trunk', w_), (2, 1))
        add('chest', 'i_xchest_' + w_, case('chest', w_), (2, 1))
        add('apothecary', 'i_xapo_' + w_, case('apothecary', w_), (2, 1))
    add('safe', 'i_xsafe', case('safe', 'slate'))
    add('filing', 'i_xfiling_slate', case('filing', 'slate'))
    add('filing', 'i_xfiling_wood', case('filing', 'plank'))
    for c in ('white', 'red', 'slate'):
        add('stove', 'i_stovex_' + c, kitchen('stove', c))
    add('stove', 'i_xpotbelly', kitchen('potbelly'))
    for c in ('white', 'teal', 'blue', 'leaf', 'tile'):
        add('kachel', 'i_xkachel_' + c, kitchen('kachel', c))
    for c in ('white', 'cream', 'sea'):
        add('fridge', 'i_fridgex_' + c, kitchen('fridge', c))
    add('fridge', 'i_xicebox', kitchen('icebox'))
    add('water', 'i_xwaterbarrel', kitchen('barrelw'))
    for c in ('white', 'plank', 'blue', 'leaf', 'thatch'):
        add('ksink', 'i_sinkx_' + c, kitchen('sink', c), (2, 1))
        add('kcounter', 'i_xkcount_' + c, kitchen('counter', c), (2, 1))
    add('range', 'i_xrange', kitchen('range'), (2, 1))
    for c in ('red', 'leaf', 'yellow'):
        add('pantry', 'i_xpantry_' + c, kitchen('pantry', c), (2, 1))
    for m in ('brick', 'cobble', 'white', 'rock'):
        add('hearth', 'i_firex_' + m, hearth(m), (2, 1))
    add('bath', 'i_xtub', bath('tub'), (2, 1))
    add('bath', 'i_xwashstand', bath('washstand', 'blue'))
    add('bath', 'i_xtoilet', bath('toilet'))
    for c in ('blue', 'pink', 'leaf'):
        add('towels', 'i_xtowels_' + c, bath('towels', c), (2, 1))
    for c in ('wood', 'dark', 'white'):
        add('piano', 'i_pianox_' + c, instrument('piano', c), (2, 1))
    add('organ', 'i_xorgan', instrument('organ'), (2, 1))
    for k_, c in (('harp', 'gold'), ('cello', 'wood'), ('cello', 'brick'), ('guitar', 'thatch'), ('guitar', 'red'), ('drum', 'red'), ('gramophone', 'wood'), ('stand', 'slate')):
        add('music', 'i_x%s_%s' % (k_, c), instrument(k_, c))
    for k_ in ('fern', 'cactus', 'snake', 'ficus', 'orange', 'palm', 'bonsai', 'herbs'):
        add('plant', 'i_xplant_' + k_, plant(k_))
    for c in ('red', 'pink', 'yellow', 'purple', 'white', 'orange'):
        add('plant', 'i_xflowers_' + c, plant('flowers', c))
    for c in ('yellow', 'cream', 'red', 'teal', 'pink'):
        add('lampf', 'i_xlampf_' + c, lamp('floor', c))
        add('lampt', 'i_xlampt_' + c, lamp('table', c))
    add('candle', 'i_xcandelabra', lamp('candelabra'))
    add('candle', 'i_xlantern', lamp('lantern'))
    for k_ in range(8):
        add('counter%d' % k_, 'i_xcounter%d' % k_, shop('counter', k_), (3, 1))
    for k_ in range(10):
        add('goods%d' % k_, 'i_xgoods%d' % k_, shop('shelf', k_), (2, 1))
    for k_ in range(4):
        add('sack', 'i_xsack%d' % k_, shop('sack', k_))
        add('barrel', 'i_xbarrel%d' % k_, shop('barrel', k_))
        add('crate', 'i_xcrate%d' % k_, shop('crate', k_))
        if k_ < 3:
            add('basket', 'i_xbasket%d' % k_, shop('basket', k_))
    for k_, ft in (('anvil', 1), ('forge', 2), ('bellows', 1), ('loom', 2), ('sewing', 1), ('spinning', 1), ('potter', 1), ('grindstone', 1), ('bench', 3), ('lathe', 2), ('toolchest', 1),
                   ('sawhorse', 1), ('netframe', 2), ('smoker', 2), ('press', 2), ('millstone', 1), ('churn', 1), ('butter', 1), ('saddle', 1)):
        add('craft_' + k_, 'i_x' + k_, craft(k_), (ft, 1))
    for k_, ft, cs in (('schooldesk', 1, ('blue',)), ('teacher', 2, ('blue',)), ('pulpit', 1, ('red', 'purple')), ('font', 1, ('blue',)), ('confess', 2, ('blue',)), ('typing', 2, ('blue',)),
                       ('abacus', 1, ('blue',)), ('flag', 1, ('red', 'blue', 'leaf')), ('easel', 1, ('red', 'blue', 'yellow')), ('globe', 1, ('blue',))):
        for c in cs:
            add('study_' + k_, 'i_x%s%s' % (k_, '_' + c if len(cs) > 1 else ''), study(k_, c), (ft, 1))
    for k_, ft, cs in (('aquarium', 2, ('blue',)), ('radio', 1, ('wood', 'plank')), ('tv', 1, ('blue',)), ('horse', 1, ('red', 'white')), ('blocks', 1, ('blue',)), ('dollhouse', 1, ('blue',)),
                       ('teddy', 1, ('blue',)), ('train', 2, ('blue',)), ('cradle', 1, ('blue', 'pink')), ('birdcage', 1, ('yellow', 'teal')), ('shipmodel', 1, ('blue',)), ('ironing', 2, ('blue',)),
                       ('washtub', 2, ('blue',)), ('laundry', 1, ('blue', 'red')), ('bucket', 1, ('blue',)), ('catbed', 1, ('red', 'blue', 'teal')), ('bookpile', 1, ('red', 'blue')),
                       ('bookpile2', 2, ('leaf',)), ('suitcase', 1, ('blue', 'red', 'leaf')), ('vase', 1, ('blue', 'red', 'teal', 'yellow')), ('hatstand', 1, ('blue', 'red')),
                       ('mannequin', 1, ('red', 'blue', 'white')), ('bust', 1, ('blue',)), ('armor', 1, ('blue',)), ('shoes', 1, ('blue',))):
        for c in cs:
            add('home_' + k_, 'i_x%s%s' % (k_, '_' + c if len(cs) > 1 else ''), homey(k_, c), (ft, 1), flat=k_ in ('train', 'blocks'))
    H = [('painting', 12), ('landscape', 8), ('mirror', 3), ('clock', 3), ('wshelf', 5), ('antlers', 1), ('fish', 3), ('bigmap', 2), ('poster', 6), ('hooks', 3), ('tapestry', 5), ('plate', 4),
         ('sconce', 3), ('cross', 2), ('anchor', 1), ('buoy', 1), ('wheel', 1), ('calendar', 1), ('diploma', 2), ('pans', 2), ('herbs', 2), ('horseshoe', 1), ('embroidery', 3), ('butterflies', 2),
         ('board', 3), ('keys', 1), ('barometer', 1)]
    for k_, n in H:
        for i in range(n):
            add('hang_' + k_, ('i_mapx%d' % i) if k_ == 'bigmap' else 'i_hang_%s%d' % (k_, i), hang(k_, i), (0, 0), flat=True)
    for k_, n in (('sash', 1), ('arch', 1), ('porthole', 1), ('tall', 1), ('lattice', 1), ('blinds', 1), ('slit', 1), ('curtain', 5), ('shutter', 4), ('box', 4), ('stained', 3), ('bay', 1), ('shopfront', 4)):
        for i in range(n):
            add('win_' + k_, 'i_win_%s%d' % (k_, i), window(k_, i * 2 + (1 if k_ == 'shutter' else 0)), (0, 0), flat=True)
    for c in ('red', 'blue', 'teal', 'purple', 'leaf', 'orange'):
        add('rug_runner', 'i_rug2_runner_' + c, rug('runner', c), (0, 0), True, False)
        add('rug_runnerv', 'i_rug2_runnerv_' + c, rug('runnerv', c), (0, 0), True, False)
        add('rug_round', 'i_rug2_round_' + c, rug('round', c, 0), (0, 0), True, False)
        add('rug_roundbig', 'i_rug2_roundbig_' + c, rug('round', c, 1), (0, 0), True, False)
        add('rug_persian', 'i_rug2_persian_' + c, rug('persian', c, 0), (0, 0), True, False)
        add('rug_persianbig', 'i_rug2_persianbig_' + c, rug('persian', c, 1), (0, 0), True, False)
    for c in ('red', 'blue', 'leaf', 'yellow'):
        add('rug_stripe', 'i_rug2_stripe_' + c, rug('stripe', c), (0, 0), True, False)
        add('rug_check', 'i_rug2_check_' + c, rug('check', c), (0, 0), True, False)
        add('rug_oval', 'i_rug2_oval_' + c, rug('oval', c), (0, 0), True, False)
    for c in ('red', 'teal'):
        add('rug_patch', 'i_rug2_patch_' + c, rug('patch', c), (0, 0), True, False)
    for c in ('thatch', 'white', 'cobble', 'wood'):
        add('rug_fur', 'i_rug2_fur_' + c, rug('fur', c), (0, 0), True, False)
    for c in ('thatch', 'red', 'leaf', 'slate'):
        add('rug_mat', 'i_mat2_' + c, rug('mat', c), (0, 0), True, False)
    return _out


def register(reg0):
    for name, im, foot, flat in build():
        NAMES.add(name)
        reg0(name, im, foot, flat=flat)


if __name__ == '__main__':
    import sys
    from PIL import Image
    L = build()
    W, x, y, rowh = 1200, 2, 2, 0
    pos = []
    for name, im, foot, flat in L:
        if x + im.w + 3 > W:
            x, y, rowh = 2, y + rowh + 3, 0
        pos.append((x, y))
        x += im.w + 3
        rowh = max(rowh, im.h)
    sheet = Image.new('RGBA', (W, y + rowh + 3), (96, 110, 96, 255))
    for (name, im, foot, flat), (px, py) in zip(L, pos):
        sheet.alpha_composite(im.im, (px, py))
    sheet.save(sys.argv[1])
    print(len(L), 'sprites;', ', '.join('%s %d' % (k, len(v)) for k, v in sorted(CAT.items())))
