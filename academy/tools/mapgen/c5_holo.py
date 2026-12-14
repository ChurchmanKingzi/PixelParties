# -*- coding: utf-8 -*-
"""The holo duel tables of the Trial Domes (round 5, package C).

The same table as on the lawn terraces (w9_duel.py): for two, the players left and right, the mat with its zones lying on
their side (4 x 3 px; from the centre line outward Hero purple, Surprise red, Ability blue, Support mustard, three rows) —
but built of metal and dark glass: a lit edge round the top, the zones as light frames in the glass, a light band in the
apron, a column with a glowing ring. In play the cards lie in the zones and a projection stands over each side's Hero.

    i_holo           the table alone, in standby (2 x 1 cells like the wooden table before it: the players are figures of the game left and right of it)
    i_holo_on        the same in play
    i_holo_p1..3     a game in play with two students from the higher years seated at it (4 x 1 cells), for the open domes
    i_holo_on~h, i_holo_pN~h    the frames of the projection (c5_atlas.ANIM, map-anim.js: the light flickers and scans)
The people are c5_people's (the figures of the game's character sheets); nobody here is a figure of the story."""
from pal import RAMP, Img, hx
from c5_people import sitter, SEAT

PLAYED = 3
TW, TH = 68, 54
SX0, SX1 = 15, 52                       # the slab (38 px: two cells and 3 px either side)
TOP, APRON = 21, 38                     # first row of the top face, first row of the apron
HEAD = 14                               # rows of air over the top the projection uses
ROWS = (TOP + 2, TOP + 7, TOP + 12)
ZONES = ('purple', 'red', 'blue', 'thatch')
ART = ('red', 'teal', 'orange', 'pink', 'blue', 'grass', 'purple', 'yellow')
GLASS = [hx(c) for c in ('0c1220', '141c30', '1c2844', '26385e')]
EDGE = [hx(c) for c in ('1c7c84', '38c8c0', '9cf4e4', 'e8fffa')]          # the light in the edges
HOLO = {'teal': [hx(c) for c in ('2a9c9c', '58dcd0', 'b4fff0')], 'pink': [hx(c) for c in ('b04c98', 'f084cc', 'ffd0f0')]}
FRAMES = 4


def C(r, i):
    return RAMP[r][max(0, min(len(RAMP[r]) - 1, int(i)))]


def hsh(a, b=0, c=0):
    n = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791)
    n = (n ^ (n >> 13)) * 1274126177 & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff) / 65536.0


def _stool(im, x0):
    """A seat of the dome: a metal drum with a light ring, its top at row 42."""
    for y in range(42, 53):
        for x in range(x0, x0 + 11):
            if y in (42, 52) and x in (x0, x0 + 10):
                continue
            if y < 45:
                c = C('slate', 3 if y == 42 else 2) if x < x0 + 8 else C('slate', 1)
            elif y == 46:
                c = EDGE[2 if x < x0 + 7 else 1]
            elif 3 <= x - x0 <= 7 or y >= 50:
                c = C('slate', 2 if x < x0 + 5 else 1 if x < x0 + 9 else 0)
            else:
                continue
            im.p(x, y, c)


def _figure(im, x, y, col, f, kind):
    """A projection over a Hero zone: a small figure of light, 6 x 11, its scan line at frame f."""
    shapes = (['..aa..', '.abba.', '.abba.', '..aa..', '.aaaa.', 'aabbaa', 'a.bb.a', '..bb..', '.a..a.', '.a..a.', 'aa..aa'],
              ['.a..a.', '.aaaa.', 'abbbba', '.abba.', '..aa..', 'aaaaaa', '.abba.', '.abba.', '.a..a.', 'aa..aa', '......'],
              ['...a..', '..aba.', '.abba.', '.abba.', '..aa.a', '.aaaaa', 'aabba.', '..bb..', '..aa..', '.a..a.', '.a..a.'])
    rows = shapes[kind % 3]
    H = HOLO[col]
    for j, row in enumerate(rows):
        if (j + f) % 4 == 3 and f % 2 == 1:
            continue                                        # the picture breaks up a line at a time
        for i, ch in enumerate(row):
            if ch == '.':
                continue
            t = 2 if ch == 'b' else 1
            if (j + 2 * f) % 5 == 0:
                t = min(2, t + 1)                           # the scan line running down it
            elif (i + j) % 2 and ch == 'a':
                t = 0
            im.p(x + i, y + j, H[t])
    for j in range(2):                                      # the beam it stands in: two dithered rows on the glass
        for i in range(-1, 7):
            if (i + j + f) % 2 == 0:
                im.p(x + i, y + 11 + j, H[0])


def table(game=None, people=False, frame=0):
    """The whole picture on the 68 x 54 canvas (cut by the callers). game: None = standby, else the number of a game."""
    im = Img(TW, TH)
    on = game is not None
    if people:
        _stool(im, 2); _stool(im, TW - 13)
    for y in range(51, 54):                                   # the foot plate
        for x in range(22, 46):
            if y == 53 and x in (22, 45):
                continue
            im.p(x, y, C('slate', 2 if y == 51 and x < 40 else 1 if x < 40 else 0))
    for y in range(42, 51):                                   # the column, a ring of light round it
        for x in range(28, 40):
            c = C('slate', 2 if x < 31 else 1 if x < 36 else 0)
            if y in (45, 46):
                c = EDGE[2 if x < 33 else 1] if on else EDGE[1 if x < 33 else 0]
            im.p(x, y, c)
    for y in range(TOP, APRON):                               # the top: dark glass in a metal frame, the light in its edge
        for x in range(SX0, SX1 + 1):
            if y == TOP and x in (SX0, SX1):
                continue
            rim = x in (SX0, SX1) or y in (TOP, APRON - 1)
            lit = x in (SX0 + 1, SX1 - 1) or y in (TOP + 1, APRON - 2)
            if rim:
                c = C('slate', 3 if y == TOP or x == SX0 else 2)
            elif lit:
                c = EDGE[(2 if on else 1) if (x + y) % 6 else (3 if on else 2)]
            else:
                c = GLASS[1 + (1 if (x // 2 + y // 2) % 4 == 0 and (x + y) % 2 == 0 else 0)]
            im.p(x, y, c)
    for y in range(APRON, 42):                                # the apron: brushed metal, a light band
        for x in range(SX0, SX1 + 1):
            if y == 41 and x in (SX0, SX1):
                continue
            c = C('slate', (2 if x < SX1 - 6 else 1) - (1 if y == 41 else 0))
            if y == 39 and SX0 + 3 <= x <= SX1 - 3 and (x - SX0) % 9 != 0:
                c = EDGE[1 if on else 0]
            im.p(x, y, c)
    for y in range(TOP + 2, APRON - 2):                       # the centre line
        im.p(33, y, EDGE[0] if (y - TOP) % 2 else GLASS[3]); im.p(34, y, EDGE[0] if (y - TOP) % 2 else GLASS[3])
    h = lambda k, s: hsh(game or 0, k, s + 11)
    heroes = {}
    for side in (0, 1):
        for r, y in enumerate(ROWS):
            for zi, ramp in enumerate(ZONES):
                x = 29 - zi * 4 if side == 0 else 35 + zi * 4
                card = None
                if on and h(side * 40 + r * 4 + zi, 1) < (0.8, 0.12, 0.3, 0.2)[zi]:
                    card = ART[int(h(side * 40 + r * 4 + zi, 2) * len(ART))]
                    if zi == 0:
                        heroes.setdefault(side, []).append(r)
                for j in range(3):
                    for i in range(4):
                        edge = i in (0, 3) or j in (0, 2)
                        if card is None:
                            c = C(ramp, 3 if on else 2) if edge else GLASS[0]
                        else:
                            c = C('white', 3) if edge else C(card, 3 if i == 1 else 2)
                        im.p(x + i, y + j, c)
    im.outline()
    if on:
        for side in (0, 1):                                   # one projection a side, over a Hero
            rs = heroes.get(side) or [1]
            r = rs[int(h(side, 7) * len(rs))]
            x = 27 if side == 0 else 35
            _figure(im, x, ROWS[r] - 11, ('teal', 'pink')[side], frame + side * 2, int(h(side, 9) * 3))
    if people:
        L = sitter(game * 2 + 21)
        Rr = sitter(game * 2 + 22)
        im.paste(L, 0, 42 - SEAT)
        fl = Img(Rr.w, Rr.h)
        for y in range(Rr.h):
            for x in range(Rr.w):
                c = Rr.get(x, y)
                if c is not None and c[3]:
                    fl.p(Rr.w - 1 - x, y, c)
        im.paste(fl, TW - Rr.w, 42 - SEAT)
    return im


def lay_patch(game, side):
    """The seated player of one side with the arm out over the table: (Img, x, y) on the table's canvas."""
    s = sitter(game * 2 + 21 + side, lay=True)
    if side:
        fl = Img(s.w, s.h)
        for y in range(s.h):
            for x in range(s.w):
                c = s.get(x, y)
                if c is not None and c[3]:
                    fl.p(s.w - 1 - x, y, c)
        s = fl
    return s, (TW - s.w if side else 0), 42 - SEAT


def _crop(im, x0, y0, x1, y1):
    o = Img(x1 - x0, y1 - y0)
    o.im.paste(im.im.crop((x0, y0, x1, y1)), (0, 0))
    o.px = o.im.load()
    return o


HX0, HY0, HX1, HY1 = 25, TOP - HEAD, 43, APRON - 2          # the part of the picture the projection changes


def strip(game, people):
    """The frames of the projection side by side: the middle of the table from the top of the air to the mat's last row."""
    w, hgt = HX1 - HX0, HY1 - HY0
    o = Img(w * FRAMES, hgt)
    for f in range(FRAMES):
        o.im.paste(table(game, people, f).im.crop((HX0, HY0, HX1, HY1)), (f * w, 0))
    o.px = o.im.load()
    return o


def sprites():
    """-> [(name, Img, foot)], anim {base: [...]} (offsets from the sprite's top left corner)"""
    out, anim = [], {}
    out.append(('i_holo', _crop(table(), SX0 - 1, TOP - 1, SX1 + 2, TH), (2, 1)))
    out.append(('i_holo_on', _crop(table(7), SX0 - 1, TOP - HEAD, SX1 + 2, TH), (2, 1)))
    out.append(('i_holo_on~h', strip(7, False), (0, 0)))
    anim['i_holo_on'] = [['cyc', 'i_holo_on~h', HX0 - (SX0 - 1), 0, HX1 - HX0, HY1 - HY0, FRAMES, 250]]
    for k in range(1, PLAYED + 1):
        n = 'i_holo_p%d' % k
        base = table(k, True)
        out.append((n, _crop(base, 0, TOP - HEAD, TW, TH), (4, 1)))
        out.append((n + '~h', strip(k, True), (0, 0)))
        a = [['cyc', n + '~h', HX0, 0, HX1 - HX0, HY1 - HY0, FRAMES, 250]]
        for side in (0, 1):
            p, px, py = lay_patch(k, side)
            out.append((n + '~' + 'ab'[side], p, (0, 0)))
            a.append(['lay', n + '~' + 'ab'[side], px, py - (TOP - HEAD), p.w, p.h, side])
        anim[n] = a
    return out, anim


if __name__ == '__main__':
    import sys
    from PIL import Image
    S, _ = sprites()
    sc = int(sys.argv[2]) if len(sys.argv) > 2 else 5
    W = sum(s[1].w + 6 for s in S) + 6
    out = Image.new('RGBA', (W, 70), (70, 76, 96, 255))
    x = 6
    for n, im, foot in S:
        out.alpha_composite(im.im, (x, 6)); x += im.w + 6
    out.resize((out.width * sc, out.height * sc), Image.NEAREST).save(sys.argv[1])
