# -*- coding: utf-8 -*-
"""Nameless students (older years) for the duel tables, drawn in the build of the game's own walking figures.

The figures of the game (public/academy/assets/charsets) are about 12 px of head on 16 px of body: a big round head with a
cap of hair in three tones, eyes two pixels tall with a coloured iris, the outline in the darkest tone of the cloth it
bounds (never one black line round everything), jacket and trousers in three tones without dither, the academy's maroon
jacket with a gold hem and buttons over a white shirt, or the black blazer with a tie. These templates follow that, one
character a pixel; the colours are swapped per person.

  stander(seed, back)      16 x 28, seen from the front or from behind
  sitter(seed, lay)        24 x 28, on a stool seen from the side, facing right; row SEAT is the underside of the thighs.
                           lay: the far arm reaches out and lays a card (the idle animation's second frame: it only ADDS
                           pixels in front of the hand, so the frame can be drawn over the resting one)
  sider(seed, lay)         the same person standing at a table (the Trial Domes), seen from the side

Nobody here is a named character: hair, skin and clothes are dealt from the tables below by `seed`."""
from pal import Img, hx

SEAT = 20            # sitter: last row of the thighs (the stool's top lies under it)

SKIN = [('f0be8e', 'dc9e6e', 'c07c56', '8a4a36'), ('e0aa80', 'c08660', '9a6444', '5e3824'), ('b9805c', '96603f', '74462c', '3e2416'), ('f8d8c0', 'e4aa94', 'b06a66', '7a3a30'),
        ('8e5a3c', '70442c', '54301e', '2c160c')]
HAIR = [('5e4634', '45301f', '2e1e14', '170e0a'), ('3c3c4c', '2a2a38', '1c1c28', '0e0e16'), ('f8e694', 'e8c862', 'c09a42', '664a1c'), ('ea984a', 'c8662a', '9c4020', '4a180c'),
        ('c0503a', '9a3828', '722418', '3a100c'), ('a47a52', '86603c', '644428', '34200f'), ('7a499b', '4f217b', '421b66', '200e33'), ('58b4a0', '3a9282', '25705f', '0f3a30')]
COAT = [('960c1c', '7d0715', '610003', '240105'), ('960c1c', '7d0715', '610003', '240105'), ('424250', '2c2c38', '1a1a24', '0c0c14'), ('2c4a9a', '22397c', '1a2a5e', '0c1430')]
LEGS = [('acb3b3', '7b8080', '313333'), ('3a3d5c', '25243e', '1b1b3a'), ('5a5a66', '424250', '1c1c26')]
EYES = ['2450a0', '3a7a3a', '6a4020', '4a4a6a']
FIX = {'W': 'fbf4e6', 'w': 'cfcad6', 'G': 'f29a3e', 'g': 'fad54a', 'B': '42312a', 'b': '0e0000', 'E': '1b1b3a', 'c': 'f8f8f4', 'C': 'b9bfcc', 'r': 'c04a44', 'u': '3f6fc4',
       'm': '6a4a98', 'x': '141020', 'y': 'dcb040', 'T': 'c04a44'}

FRONT = [
    '.....oooooo.....',
    '...ooHHHHHHoo...',
    '..oHHHhHHhHHho..',
    '..oHhHHhHhhHho..',
    '.oHhhhhhhhhhhdo.',
    '.ohhhSShhhSShdo.',
    '.ohhSSSSSSSSsdo.',
    '.ohSEISSSSIESdo.',
    '.ohSEISSSSIEsdo.',
    '..eSSSSssSSSse..',
    '..eSSSsttsSSse..',
    '...essSSSSsse...',
    '...KKeesseeKK...',
    '..KJjjWWGWjjkK..',
    '.KJjjjWwGwjjjkK.',
    '.KJjKjjWGjjKjkK.',
    '.KjjKjjjGjjKjkK.',
    '.KjjKjjjgjjKjkK.',
    '.KjkKjjjjjjKjkK.',
    '.eSseGGGGGGeSse.',
    '..eeqPPpqPPpqe..',
    '....qPPpqPPpq...',
    '....qPPpqPPpq...',
    '....qPPpqPPpq...',
    '....qPppqPppq...',
    '....qPppqPppq...',
    '...bBBBbbBBBBb..',
    '...bbbbb.bbbbb..',
]
BACK = [
    '.....oooooo.....',
    '...ooHHHHHHoo...',
    '..oHHHhHHhHHho..',
    '..oHhHHhHhhHho..',
    '.oHhhHhhhhhhhdo.',
    '.oHhhhhHhhhhhdo.',
    '.ohhhhhhhhhhddo.',
    '.ohhhHhhhhhhddo.',
    '.ohhhhhhhhdhddo.',
    '..ohhhhhdhhddo..',
    '..oddhhdddhddo..',
    '...ooddddddoo...',
    '...KKoessseKK...',
    '..KJjjjjjjjjkK..',
    '.KJjjjjjkjjjjkK.',
    '.KJjKjjjkjjKjkK.',
    '.KjjKjjjkjjKjkK.',
    '.KjjKjjjkjjKjkK.',
    '.KjkKjjjkjjKjkK.',
    '.eSseGGGGGGeSse.',
    '..eeqPPpqPPpqe..',
    '....qPPpqPPpq...',
    '....qPPpqPPpq...',
    '....qPPpqPPpq...',
    '....qPppqPppq...',
    '....qPppqPppq...',
    '...bBBBbbBBBBb..',
    '...bbbbb.bbbbb..',
]
SIDE_HEAD = [
    '.....oooooo.............',
    '...ooHHHHHHoo...........',
    '..oHHhHHhHHHho..........',
    '..oHhHHhHHhhhho.........',
    '.oHhhhhhhhhhhho.........',
    '.ohhhhhhhhSSSSe.........',
    '.ohhhhhhhSSSSSe.........',
    '.ohhdhhhhSSEISe.........',
    '.ohhdhhhsSSEISSe........',
    '..ohddhhsSSSSSe.........',
    '..odddhhtSSSste.........',
    '...oooddetssse..........',
]
SIT_BODY = [
    '....KKKessKK............',
    '....KjjJJWGK............',
    '...KkjjJJJWKKKKK........',
    '...KkjKjJJJJJJJeSe......',
    '...KkjKkjjjjjjjeSe......',
    '...KkjjKKKKKKKKKee......',
    '...KkjjqPPPPPPPPq.......',
    '...KGGGpPPPPPPPPpq......',
    '....qqqqpppppqPPpq......',
    '............qPPpq.......',
    '............qPPpq.......',
    '............qPppq.......',
    '............qPppq.......',
    '............qPppq.......',
    '............bBBBBb......',
    '............bbbbbb......',
]
STAND_BODY = [
    '....KKKessKK............',
    '....KjjJJWGK............',
    '...KkjjJJJWKKKKK........',
    '...KkjKjJJJJJJJeSe......',
    '...KkjKkjjjjjjjeSe......',
    '...KkjjKKKKKKKKKee......',
    '...KkjjjjjjK............',
    '...KGGGGGGGK............',
    '....qPPPppq.............',
    '....qPPPppq.............',
    '....qPPPppq.............',
    '....qPPpppq.............',
    '....qPPpppq.............',
    '....qPPpppq.............',
    '....bBBBBBBb............',
    '....bbbbbbbb............',
]
# what the hands hold (drawn over the body; '.' leaves the body as it is): a fan of three cards in the near hand,
# and for `lay` the far forearm stretched out with one card going down flat
FAN = (15, 10, ['xxx.x.', 'xcxxux', 'xcrcCx', 'xcccCx', '.xxxx.'])
LAY = (15, 16, ['KKKKKexxxx', 'jjjjjSScCx', 'KKKKKeexxx'])
# hair cuts over the short cap: (template name) -> list of (x, y, rows)
LONG = {'front': [(1, 9, ['oh............ho', 'ohd..........dho', 'ohd..........dho', '.od..........do.', '.oo..........oo.'])],
        'back': [(1, 9, ['ohhhhhhdhhhhhdo.', 'ohhHhhhhhdhhddo.', 'ohhhhdhhhhhdddo.', '.ohdhhhdhhdddo..', '.ohdhdhhdhdddo..', '..oodddddddoo...'])],
        'side': [(1, 9, ['ohhd', 'ohhdd', 'ohhdo', '.ohdo', '.ohdo', '.ooo.'])]}
TAIL = {'front': [(6, 0, ['.oo.', 'oHho'])],
        'back': [(6, 9, ['ohho', 'oHho', 'ohdo', 'ohdo', 'oddo', '.oo.'])],
        'side': [(0, 3, ['oo.', 'oHo', 'ohho', 'ohdo', '.ohdo', '.ohdo', '..oo.'])]}
TIE = [(8, 13, ['T', 'T', 'T'])]              # the blazer's tie in place of the gold buttons


def hsh(a, b=0):
    n = (a * 73856093) ^ (b * 19349663) ^ 0x5bd1e995
    n = (n ^ (n >> 13)) * 1274126177 & 0xffffffff
    return (n ^ (n >> 16)) & 0xffff


def cast(seed):
    """Who this is: the colours behind every template letter, and the cut of the hair."""
    sk, ha, co, lg = SKIN[hsh(seed, 1) % len(SKIN)], HAIR[hsh(seed, 2) % len(HAIR)], COAT[hsh(seed, 3) % len(COAT)], LEGS[hsh(seed, 4) % len(LEGS)]
    pal = dict(zip('Sste', sk))
    pal.update(zip('Hhdo', ha))
    pal.update(zip('JjkK', co))
    pal.update(zip('Ppq', lg))
    pal['I'] = EYES[hsh(seed, 5) % len(EYES)]
    pal.update(FIX)
    if co[0] != '960c1c':                               # the blazer: no gold hem, a tie
        pal['G'], pal['g'] = co[1], co[1]
    return {k: hx(v) for k, v in pal.items()}, ('short', 'long', 'tail', 'short')[hsh(seed, 6) % 4], co[0] != '960c1c'


def _put(im, rows, x0, y0, pal):
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch != '.':
                im.p(x0 + i, y0 + j, pal[ch])


def stander(seed, back=False):
    pal, cut, blazer = cast(seed + 100)
    rows = BACK if back else FRONT
    assert all(len(r) == 16 for r in rows)
    im = Img(16, 28)
    _put(im, rows, 0, 0, pal)
    for x, y, r in ({'long': LONG, 'tail': TAIL}.get(cut, {})).get('back' if back else 'front', []):
        _put(im, r, x, y, pal)
    if blazer and not back:
        for x, y, r in TIE:
            _put(im, r, x, y, pal)
    return im


def _side(seed, body, lay):
    pal, cut, blazer = cast(seed)
    rows = SIDE_HEAD + body
    assert all(len(r) == 24 for r in rows), [len(r) for r in rows]
    im = Img(26, 28)
    _put(im, rows, 0, 0, pal)
    for x, y, r in ({'long': LONG, 'tail': TAIL}.get(cut, {})).get('side', []):
        _put(im, r, x, y, pal)
    if lay:
        _put(im, LAY[2], LAY[0], LAY[1], pal)
    _put(im, FAN[2], FAN[0], FAN[1], pal)
    return im


def sitter(seed, lay=False):
    return _side(seed, SIT_BODY, lay)


def sider(seed, lay=False):
    return _side(seed + 50, STAND_BODY, lay)


if __name__ == '__main__':                                    # contact sheet:  python3 c5_people.py out.png [scale]
    import sys
    from PIL import Image
    sc = int(sys.argv[2]) if len(sys.argv) > 2 else 6
    out = Image.new('RGBA', (30 * 10 + 8, 34 * 4 + 8), (104, 168, 80, 255))
    for i in range(10):
        out.alpha_composite(stander(i).im, (4 + i * 30, 4))
        out.alpha_composite(stander(i, True).im, (4 + i * 30, 38))
        out.alpha_composite(sitter(i, i % 2 == 1).im, (4 + i * 30, 72))
        out.alpha_composite(sider(i, i % 2 == 0).im, (4 + i * 30, 106))
    out.resize((out.width * sc, out.height * sc), Image.NEAREST).save(sys.argv[1])
