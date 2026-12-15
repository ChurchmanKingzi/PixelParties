# -*- coding: utf-8 -*-
"""Home furniture at the scale of the figure: beds, bath, kitchen and stoves, narrow cupboards, piano, organ, boats,
the ship's wheel and every window shape - replacements for the pieces that are too small next to the player character
(17 x 31 px on 16 px cells). The measure is Sal's Barbershop (w5_salon.py): solid models in the make of the old 3D
furniture (f3_a.py: m3.Model, one unit = one pixel, seen from the front and above), sized to the figure.

    python3 w6_home.py out.png        contact sheet of everything registered here

Nothing older is touched: every sprite has a new name (i_y… furniture, i_win_y… windows) and REPLACE says which older
sprite it stands in for.

    NAMES          all sprite names of this module (known without rendering)
    REPLACE        {old name: new name}, direction variants included (i_bed_teal_w -> i_ybed_teal_w)
    FOOT           {name: (cells wide, cells deep)} - the blocked cells; the anchor is the bottom centre of the sprite on
                   the front row of the footprint, as for every other piece (rooms.Room.put)
    OVER           {name: px} how far the picture reaches past its footprint to the left and to the right (pieces of one
                   cell are 22-24 px wide, as in the salon: they want a free cell or a low neighbour beside them)
    WALL           {window name: px} windows have no footprint; the lower edge of the sprite hangs this many pixels
                   above the floor line (the back wall is 32 px high; the old i_win_ sprites hang at 8)
    sprites()      {name: {'im': Img, 'foot': (w, d), 'flat': bool, 'door': False, 'ax': anchor x[, 'poly', 'dir', 'base']}}
    extend(sheet, meta)   packs the group below everything older, exactly as w5_salon.extend does

Scale: a mattress holds a lying figure (31 long, 17 wide) and its pillow; counters, basins and stove tops are hip-high
(z 13..15); fridges, tiled stoves and cupboards reach above the head (z 32..36); a tub is long enough to lie in.
Time of day: as for all room sprites, indoor.py recolours the sheet; only the `glass` ramp (window panes) turns into
the evening and night sky and only `lava` (embers, flames) keeps its colour, so both are used for nothing else here."""
import os, math, pickle, hashlib, tempfile
from pal import RAMP, Img
import m3
import f3_a as F
import w3_interior as W3
from w3_interior import R, C, T, cube, ball, ell, hline, vline, BRASS, IRON, MIRROR, YEL, ORG, CLOTH

SOURCES = ('w6_home.py', 'm3.py', 'f3_a.py', 'w3_interior.py', 'pal.py')
K = F.C
DIRS = m3.DIRS


# ───────────────────────── helpers ─────────────────────────
def _new(W, D, cw, cd):
    """A model built in (0, 0)-(W, D); its footprint of cw x cd cells sits under its middle, flush with its front."""
    M = m3.Model()
    fw, fd = 16 * cw - 2, 16 * cd - 4
    M.foot = (W / 2.0 - fw / 2.0, D - fd, W / 2.0 + fw / 2.0, D)
    M.swap = {}
    return M


def _cl(M, col):
    """Cloth and paint by colour name: yellow and orange take their non-glowing stand-ins (as in w3_interior), drawn
    through a ramp nothing else in the model uses and exchanged tone by tone after rendering."""
    if col == 'yellow':
        M.swap['palm'] = YEL
        return 'palm'
    if col == 'orange':
        M.swap['grass'] = ORG
        return 'grass'
    return col


def _brass(M):
    M.swap['jungle'] = BRASS
    return 'jungle'


CHROME = lambda t=2.6: (lambda u, v: ('slate', t))


def _doors(w, h, ramp, t=2.6, n=2, knob='gold', top=0):
    """n cupboard doors with sunk panels; `top` rows of drawers above them."""
    dw = w / float(n)

    def tex(u, v):
        i = min(n - 1, int(u / dw))
        du = u - i * dw
        if du < 1:
            return (ramp, t - 1.3)
        if top and v < top:
            if v >= top - 1:
                return (ramp, t - 1.3)
            if abs(du - dw / 2.0) < 1.6 and abs(v - top / 2.0 + 0.5) < 0.6:
                return (knob, 2.9)
            return (ramp, t + (0.4 if v < 1 else 0))
        v2, hh = v - top, h - top
        kx = dw - 3.5 if i % 2 == 0 else 2.0
        if kx <= du < kx + 1.5 and hh * 0.4 <= v2 < hh * 0.4 + 2:
            return (knob, 2.9)
        e = min(du - 1, v2, dw - du, hh - v2)
        if 1.5 <= e < 2.5:
            return (ramp, t - 0.9 if (du < dw / 2.0 and v2 < hh - 3) or v2 < 3 else t + 0.5)
        if e >= 2.5:
            return (ramp, t - 0.3)
        return (ramp, t)
    return tex


# ───────────────────────── beds ─────────────────────────
QUILT = {'pink': 'purple', 'orange': 'cream', 'blue': 'pink', 'leaf': 'cream'}


def bed(col, wide=False, kind='', wood='wood'):
    """A bed as long as a body: mattress 32 px (a lying figure is 31), pillow, blanket turned down, head and foot board.
    kind: '' plain, 'quilt' patchwork, 'canopy' four-poster with a half tester and curtains, 'cot' an iron camp bed,
    'hospital' a white ward bed."""
    W, L = (38 if wide else 22), 36
    M = _new(W, L, 2 if wide else 1, 2)
    cc = _cl(M, col)
    iron = kind in ('cot', 'hospital')
    if iron:
        fr = 'white' if kind == 'hospital' else 'slate'
        ft = 2.6 if kind == 'hospital' else 2.2

        def bars(h):
            def tex(u, v):
                if v < 1.5:
                    return (_brass(M), 2.6) if kind == 'cot' else (fr, 3.2)
                if u < 2 or u >= W - 2:
                    return (fr, ft + 0.4)
                if v >= h - 5:
                    return (fr, ft - 0.6)
                return (fr, ft + 0.5) if int(u) % 3 == 1 else ('dark', 1.8)
            return tex
        hh, fh = 14, 9
        M.box(0, 0, 0, W, 2, hh, tex=K(fr, ft), front=bars(hh), back=bars(hh))
        M.box(0, L - 2, 0, W, 2, fh, tex=K(fr, ft), front=bars(fh), back=bars(fh))
        for x in (0.5, W - 2.5):
            M.box(x, 2, 4, 2, L - 4, 2, tex=K(fr, ft - 0.4))
        z = 6
        M.box(1.5, 2, z, W - 3, L - 4, 3, tex=K('white' if kind == 'hospital' else 'cream', 1.9))
    else:
        hh, fh = 15, 8
        M.box(0, 0, 0, W, 2.5, hh, tex=K(wood, 2.2), front=F.framed(W, hh, wood, 2.5), back=F.backboard(W, hh, wood, 2.2, 6), top=K(wood, 2.4))
        M.box(0, L - 2.5, 0, W, 2.5, fh, tex=K(wood, 2.2), front=F.framed(W, fh, wood, 2.5), back=F.framed(W, fh, wood, 2.3), top=K(wood, 2.4))
        for x in (0, W - 3):
            M.box(x, 0, 0, 3, 3, (30 if kind == 'canopy' else hh + 2), tex=K(wood, 2.5), top=K(wood, 2.8))
            M.box(x, L - 3, 0, 3, 3, (30 if kind == 'canopy' else fh + 2), tex=K(wood, 2.5), top=K(wood, 2.8))
        M.box(0.5, 2.5, 3, W - 1, L - 5, 4, tex=F.hl(wood, 2.2, 3, 0.5, 1))
        z = 7
        M.box(1.5, 2.5, z, W - 3, L - 5, 3, tex=K('white', 1.9))
    zt = z + 3
    for x0, pw in (((3, W - 6),) if not wide else ((2.5, 15.5), (20, 15.5))):
        M.box(x0, 3.5, zt, pw, 7, 2.2, tex=K('white', 2.0), top=lambda u, v, pw=pw: ('white', 1.7 if min(u, v, pw - u, 7 - v) < 1 else 2.5 if (u < pw * 0.6 and v < 4) else 2.2))
    c2 = QUILT.get(col, 'white')
    bw = W - 2

    def blanket(u, v):
        if v < 3.5:
            return ('white', 2.5 if v < 2.5 else 1.7)                          # the sheet turned down over the blanket
        if u < 1 or u >= bw - 1:
            return (cc, 1.4)
        if kind == 'quilt':
            a, b = int(u - 1) // 4, int(v - 3.5) // 4
            if int(u - 1) % 4 == 0 or int(v - 3.5) % 4 == 0:
                return (cc, 1.0)
            return ((cc, 1.8), (c2, 1.9), (cc, 1.2), ('white', 2.0))[(a + b * 3 + (a * b) % 2) % 4]
        if kind in ('cot', 'hospital'):
            if int(v) in (9, 10, 13):
                return (_brass(M), 2.0) if kind == 'cot' else ('white', 2.2)
            return (cc, 1.5 + (0.5 if v < 6 else 0))
        if wide and abs(u - bw / 2.0) < 0.6:
            return (cc, 1.5)                                                   # the dip between two sleepers
        if v >= 17 and (int(u) + int(v) // 2) % 7 == 3 and int(v) % 5 < 3:
            return (cc, 0.9)                                                   # folds
        return (cc, 1.5 - (0.6 if int(v) % 9 == 8 else 0) + (0.6 if 3.5 <= v < 6 else 0) - (0.5 if u >= bw - 3 else 0))
    M.box(1, 12, z, bw, (L - 14.2 if not iron else L - 13.7), 3.7, tex=K(cc, 1.8), top=blanket)
    if kind == 'hospital':                                                    # the chart on the foot rail
        M.box(W / 2.0 - 4, L, 2, 8, 0.6, 6, tex=K('white', 3.0), front=lambda u, v: ('slate', 2.4) if int(v) in (2, 4) and 1 <= u < 7 else ('red', 2.6) if v < 1 else ('white', 3.2))
    if kind == 'canopy':
        drape = lambda u, v: (cc, 2.4 - (0.9 if int(u) % 4 == 3 else 0) + (0.4 if int(u) % 4 == 1 else 0))
        M.box(3, 0.3, hh, W - 6, 1, 28 - hh, tex=drape)                        # the curtain behind the head
        for x in (0.5, W - 4):                                                 # curtains gathered at the head posts
            M.box(x, 3, 12, 3.5, 3, 16, tex=drape)
            M.box(x - 0.2, 3, 17, 3.9, 3.2, 1.5, tex=K(_brass(M), 2.6))
        scal = lambda u, v: None if (v >= 3.5 and int(u) % 6 in (0, 5)) or (v >= 4.5 and int(u) % 6 in (1, 4)) else (cc, 2.8 if v < 1 else 2.2 - (0.6 if int(u) % 6 in (0, 5) else 0))
        M.box(-0.5, -0.5, 28, W + 1, 16, 2.5, tex=K(cc, 2.2), top=lambda u, v: (cc, 1.5 - (0.6 if int(u) % 6 == 0 else 0) + (0.5 if int(u) % 6 == 1 else 0) - (0.4 if v < 2 else 0)), front=K(cc, 2.6))
        M.box(-0.5, 15.5, 25, W + 1, 0.6, 5.5, tex=K(cc, 2.2), front=scal)       # the scalloped valance
        for x in (0, W - 3):
            M.box(x - 0.3, L - 3.3, 30, 3.6, 3.6, 2, tex=K(_brass(M), 2.6), top=K(_brass(M), 3.0))
    return M


def bunk(top='blue', low='red'):
    """A bunk bed: two full-length beds on four posts, a guard rail and the ladder at the foot."""
    W, L = 22, 36
    M = _new(W, L, 1, 2)
    wood = 'wood'
    for x in (0, W - 3):
        for y in (0, L - 3):
            M.box(x, y, 0, 3, 3, 40, tex=K(wood, 2.4), top=K(wood, 2.8))

    def lad(u, v):
        if 12 <= u < 20:
            if int(u) in (12, 19):
                return (wood, 3.0)
            if int(v) % 5 == 2:
                return (wood, 3.2)
        return (wood, 2.4 if v < 2 or v >= 5 else 1.8)
    for z0, col in ((5, low), (25, top)):
        M.box(0.5, 0.5, z0, W - 1, 2, 9, tex=K(wood, 2.2), front=F.framed(W - 1, 9, wood, 2.5), back=F.backboard(W - 1, 9, wood, 2.2, 6))
        M.box(0.5, 2.5, z0, W - 1, L - 5, 3, tex=F.hl(wood, 2.2, 3, 0.5, 1))
        M.box(0.5, L - 2.5, z0, W - 1, 2, 6, tex=K(wood, 2.2), front=F.framed(W - 1, 6, wood, 2.5), back=F.framed(W - 1, 6, wood, 2.3))
        M.box(1.5, 2.5, z0 + 3, W - 3, L - 5, 2.5, tex=K('white', 1.9))
        M.box(3, 3.5, z0 + 5.5, W - 6, 7, 2, tex=K('white', 2.0), top=K('white', 2.4))
        M.box(1, 12, z0 + 3, W - 2, L - 14.5, 3.2, tex=K(col, 1.8), top=lambda u, v, col=col: ('white', 2.4) if v < 3 else (col, 1.5 - (0.6 if int(v) % 9 == 8 else 0) + (0.6 if v < 5.5 else 0)))
    M.box(0.5, 12, 33, 1.5, L - 15, 2, tex=K(wood, 2.6))                        # guard rails of the upper bed
    M.box(W - 2, 12, 33, 1.5, L - 15, 2, tex=K(wood, 2.6))
    for x in (12, 19):                                                        # the ladder
        M.box(x, L, 0, 1.5, 1, 31, tex=K(wood, 2.9))
    for zz in range(4, 30, 5):
        M.box(13.5, L, zz, 5.5, 1, 1.2, tex=K(wood, 3.2))
    return M


# ───────────────────────── bath ─────────────────────────
def _water(inside, bubbles=()):
    """Bath water for a top face in model coordinates: fn(x, y) says whether a point lies inside the rim."""
    def tex(x, y):
        if not inside(x, y):
            return ('white', 2.5)
        if not inside(x - 1.4, y - 1.6):
            return ('slate', 2.4)                                              # the shaded inner wall
        for bx_, by_, br in bubbles:
            if math.hypot(x - bx_, y - by_) < br:
                return ('foam', 1.2 + (0.7 if x < bx_ and y < by_ else 0))
        return ('sea', 1.6 + (0.9 if W3.hsh(int(x) // 2, int(y), 3) > 0.72 else 0))
    return tex


def tub(claw=True):
    """A bathtub to lie in: 44 px long. claw: a free-standing tub on brass feet with a brass tap; otherwise a white
    built-in tub with a panelled apron and chrome fittings."""
    W, D = 44, 14
    M = _new(W, D, 3, 1)
    bub = ((30, 6, 3.4), (35, 8, 2.6), (25.5, 8.5, 2.2), (38, 5, 1.8))
    if claw:
        r = 7.0
        ins = lambda x, y: math.hypot(min(max(x, r), W - r) - x, y - r) < r - 2.2
        wt = _water(ins, bub)
        side = lambda u, v: ('white', 3.2 if v < 1.5 else 2.7 - (0.7 if v >= 6 else 0))
        gb = _brass(M)
        for x in (5, W - 8):
            for y in (2, 9.5):
                M.box(x, y, 0, 3, 2.5, 3, tex=K(gb, 2.6))
        M.box(r, 1.5, 2, W - 2 * r, D - 3, 2, tex=K('white', 1.6))
        M.box(r, 0, 4, W - 2 * r, D, 9, tex=side, top=lambda u, v: wt(u + r, v))
        M.cyl(r, r, 4, r, 9, tex=lambda u, v: side(u, v), top=lambda u, v: wt(u, v))
        M.cyl(W - r, r, 4, r, 9, tex=lambda u, v: side(u, v), top=lambda u, v: wt(u + W - 2 * r, v))
        M.box(2.5, 6, 13, 2, 2, 6, tex=K(gb, 2.6))                              # the tap at the head end
        M.box(2.5, 6, 18, 6, 2, 1.5, tex=K(gb, 2.9))
        M.box(2, 3, 13, 2, 2, 1.5, tex=K('red', 2.4))
        M.box(2, 9.5, 13, 2, 2, 1.5, tex=K('blue', 2.4))
    else:
        ins = lambda x, y: 3 <= x < W - 3 and 2.5 <= y < D - 2.5 and not ((x < 4.5 or x >= W - 4.5) and (y < 4 or y >= D - 4))
        wt = _water(ins, bub)

        def apron(u, v):
            if v < 2:
                return ('white', 3.3)
            if v >= 11:
                return ('slate', 2.4)
            k = int(u) // 11
            du = u - k * 11
            return ('white', 2.2 if du < 1 else 3.0 if (v < 3 or du < 2) else 2.7)
        M.box(0, 0, 0, W, D, 12, tex=apron, top=lambda u, v: wt(u, v))
        M.box(2, 6, 12, 2, 2, 6, tex=CHROME(2.9))
        M.box(2, 6, 17, 6, 2, 1.5, tex=CHROME(3.2))
        M.box(1.5, 3, 12, 2, 2, 1.5, tex=K('red', 2.4))
        M.box(1.5, 9.5, 12, 2, 2, 1.5, tex=K('blue', 2.4))
        M.box(W - 9, 0.5, 12, 6, 3, 1.2, tex=K('pink', 2.2), top=K('pink', 2.6))   # soap
    return M


def toilet():
    """Seat at the height of a chair, the cistern behind it up to the hip of somebody standing."""
    W, D = 16, 15
    M = _new(W, D, 1, 1)
    M.cyl(8, 8.5, 0, 4, 4, tex=K('white', 2.3))
    M.box(4.5, 2, 0, 7, 5, 6, tex=K('white', 2.2))

    def seat(u, v):
        d = math.hypot(u - 6, (v - 6) * 1.1)
        if d < 2.7:
            return ('sea', 1.2 if v < 5.5 else 2.0)
        if d < 3.5:
            return ('slate', 2.4)
        if d > 5.2:
            return ('white', 2.0)
        return ('white', 2.6)
    M.cyl(8, 8.5, 4, 6, 6, tex=lambda u, v: ('white', 3.1 if v < 1.5 else 2.6 if v < 4 else 2.2), top=seat)
    M.box(1, -1, 8, 14, 4.5, 11, tex=K('white', 2.5), front=lambda u, v: ('white', 3.3 if v < 1 else 2.2 if v >= 10 else 2.9),
          top=lambda u, v: ('white', 2.0) if min(u, v, 14 - u, 4.5 - v) < 0.8 else ('white', 2.6))
    M.box(11, 0.5, 19, 2.5, 2, 1, tex=CHROME(3.0))                              # the flush button
    return M


def washstand(col='blue'):
    """A washstand of dark wood with a marble top: bowl and jug, a mirror on the tall splash board."""
    W, D = 18, 11
    M = _new(W, D, 1, 1)
    for x in (0, W - 2.5):
        for y in (0.5, D - 3):
            M.box(x, y, 0, 2.5, 2.5, 3, tex=K('wood', 2.0))
    M.box(0, 0.5, 3, W, D - 1, 10, tex=K('wood', 2.0), front=_doors(W, 10, 'wood', 2.6, 2, _brass(M), top=3))
    M.box(-1, 0, 13, W + 2, D + 0.5, 1.5, tex=K('white', 2.2), top=lambda u, v: ('white', 2.5))
    M.cyl(11.5, 6.5, 14.5, 4.6, 2.2, tex=K(col, 2.6), top=lambda u, v: (col, 2.4) if math.hypot(u - 4.6, v - 4.6) > 3.4 else ('sea', 2.0 if v > 4 else 1.2))
    M.cyl(4, 7, 14.5, 2.4, 5, tex=lambda u, v: ('white', 3.0) if 2 <= v < 3 else (col, 2.6), top=lambda u, v: (col, 1.0) if math.hypot(u - 2.4, v - 2.4) < 1.4 else (col, 2.4))

    def board(u, v):
        if 4 <= u < 14 and 1.5 <= v < 9.5:
            e = min(u - 4, 14 - u, v - 1.5, 9.5 - v)
            if e < 1:
                return ('wood', 1.4)
            return MIRROR[3] if int(u + v) % 7 == 0 else MIRROR[2] if v < 5 else MIRROR[1]
        return ('wood', 3.0 if v < 1 else 2.5)
    M.box(0, 0, 14.5, W, 1.5, 14, tex=K('wood', 2.0), top=K('wood', 2.6), front=board)
    return M


def washer(dry=False):
    """Washing machine / tumble dryer, hip-high: a round door, the panel with dial and lamps on a raised back."""
    W, D, H = 17, 12, 16
    M = _new(W, D, 1, 1)
    body, t = ('cobble', 2.9) if dry else ('white', 2.9)
    og = _cl(M, 'orange')

    def front(u, v):
        d = math.hypot(u - 8.5, v - 9)
        if v < 3:
            if v >= 2:
                return ('slate', 2.6)
            if 2 <= u < 4:
                return ('red', 2.8)
            if 5 <= u < 7:
                return ('teal', 2.8) if not dry else (og, 3.0)
            if 11 <= u < 15:
                return ('dark', 2.4)
            return (body, t)
        if d < 3.6:
            if dry:
                return (og, 2.2) if (u - 8.5) + (v - 9) > 0.5 else (og, 3.2)
            return ('sea', 3.2) if (u - 8.5) + (v - 9) < -2 else ('blue', 2.4 if v > 9.5 else 2.9)
        if d < 5:
            return ('slate', 3.0 if u + v < 17 else 2.2)
        if v >= H - 1.5:
            return ('slate', 2.2)
        return (body, t)
    M.box(0, 0, 0, W, D, H, tex=K(body, t - 0.2), front=front, top=K(body, 2.4))
    M.box(0, 0, H, W, 3, 2.5, tex=K(body, t - 0.2), top=K(body, 2.5), front=lambda u, v: ('dark', 2.6) if 10 <= u < 15 and v >= 0.8 else ('red', 2.9) if 2 <= u < 3.5 and v >= 0.8 else (body, t))
    if not dry:
        M.box(3, 5, H, 8, 5, 1.6, tex=K('blue', 2.2), top=lambda u, v: ('white', 2.6) if 1 <= u < 4 and 1 <= v < 4 else ('blue', 2.4))   # the box of powder
    else:
        M.box(4, 5, H, 9, 5, 2, tex=K('white', 2.2), top=lambda u, v: ('white', 2.7 if int(u) % 3 else 2.0))                              # folded washing
    return M


# ───────────────────────── kitchen and stoves ─────────────────────────
def stove(col='white', flue=False):
    """A cooking stove wider than the figure: enamelled body on feet, an oven door with a glowing window, a rail, four
    plates (one of them hot, a pot on another) and a splash board with a shelf. flue: the black range of the old
    kitchens, a stove pipe instead of the board."""
    W, D = 22, 12
    M = _new(W, D, 1, 1)
    for x in (0, W - 2.5):
        for y in (1, D - 3):
            M.box(x, y, 0, 2.5, 2, 2, tex=K('slate', 1.4))

    def front(u, v):
        if v < 2.5:
            if 0.8 <= v < 2 and int(u) % 5 == 3 and 2 < u < W - 2:
                return ('dark', 2.4) if col != 'slate' else ('white', 2.6)
            return (col, 3.0)
        if 2.5 <= v < 3.5 and 4 <= u < W - 4:
            return ('white', 3.4) if col != 'white' else ('slate', 3.2)        # the rail
        if 3 <= u < W - 3 and 4.5 <= v < 11:
            e = min(u - 3, W - 3 - u, v - 4.5, 11 - v)
            if e < 1:
                return (col, 1.5)
            if 7 <= u < W - 7 and 6 <= v < 10:
                if u < 8 or u >= W - 8 or v < 7:
                    return ('dark', 2.0)
                return ('lava', 3.2 if (int(u) + int(v)) % 2 else 2.2)
            return (col, 2.4)
        return (col, 2.6 - (0.5 if v >= 11 else 0))

    def top(u, v):
        for cx, cy, hot in ((6, 4, 0), (16.5, 4, 0), (6, 9.2, 0), (16.5, 9.2, 1)):
            d = math.hypot(u - cx, v - cy)
            if d < 3.0:
                if hot:
                    return ('lava', 2.6 if d < 1.2 else 1.4 if d < 2.2 else 0.4)
                return ('dark', 2.2) if d >= 2.0 or d < 0.8 else ('slate', 1.4)
        return ('slate', 2.0)
    M.box(0, 0.5, 2, W, D - 0.5, 11.5, tex=K(col, 2.4), front=front, back=K(col, 2.0))
    M.box(0, 0, 13.5, W, D + 0.5, 1.5, tex=K('slate', 2.3), top=top)
    M.cyl(6, 8.5, 15, 3.6, 4.5, tex=lambda u, v: ('white', 2.4) if v < 1 else ('slate', 3.4 if int(u) % 11 < 4 else 2.8), top=lambda u, v: ('white', 2.2) if math.hypot(u - 3.6, v - 3.6) < 1.1 else ('slate', 3.0 if math.hypot(u - 3.6, v - 3.6) > 2.6 else 2.5))
    M.box(1, 8, 17.5, 1.5, 1.2, 1, tex=K('dark', 2.2))
    M.box(9.6, 8, 17.5, 1.5, 1.2, 1, tex=K('dark', 2.2))
    if flue:
        M.cyl(16.5, 2.5, 15, 2.6, 20, tex=lambda u, v: ('slate', 1.5 if int(v) % 7 == 6 else 2.6), top=K('dark', 0.4))
        M.cyl(16.5, 2.5, 15, 3.4, 1.5, tex=K('slate', 2.9))
    else:
        M.box(0, 0, 15, W, 1.5, 8, tex=K(col, 2.2), top=K(col, 2.6), front=lambda u, v: (col, 3.1 if v < 1 else 2.7))
        M.box(0, 0, 23, W, 3.5, 1, tex=K(col, 2.2), top=K(col, 2.6))
        M.box(2, 0.5, 24, 3, 2.5, 3.5, tex=K('red', 2.4), top=K('dark', 2.0))
        M.box(6.5, 0.5, 24, 3, 2.5, 2.5, tex=K('cream', 2.4), top=K('wood', 2.0))
    return M


def potbelly():
    """A cast-iron pot-bellied stove with its pipe: a round belly between a narrower foot and shoulder, the mica
    window of its door glows."""
    M = _new(20, 14, 1, 1)
    iron = lambda t: (lambda u, v: ('slate', t))
    for dx, dy in ((-5, 3.5), (5, 3.5), (-5, -2), (5, -2)):
        M.box(10 + dx - 1, 7.5 + dy - 1, 0, 2, 2, 3.5, tex=iron(1.4))
    M.cyl(10, 7.5, 2.5, 6.5, 3, tex=iron(1.7), top=iron(1.6))

    def belly(u, v):
        a = u / 9.0                                                           # the angle round the stove; pi faces the viewer
        if abs(a - math.pi) < 0.8 and 2 <= v < 9:
            if abs(a - math.pi) > 0.62 or v < 3 or v >= 8:
                return ('slate', 3.0)
            return ('lava', 2.9 if int(v) % 2 else 1.9)
        if int(v) in (0, 10):
            return ('slate', 2.8)
        return ('slate', 1.9)
    M.cyl(10, 7.5, 5.5, 9, 11, tex=belly, top=iron(1.5))
    M.cyl(10, 7.5, 16.5, 6.5, 3.5, tex=iron(1.8), top=iron(1.6))
    M.cyl(10, 7.5, 20, 7.5, 1.5, tex=iron(2.8), top=lambda u, v: ('dark', 2.2) if math.hypot(u - 7.5, v - 9) < 2.6 else ('slate', 2.0))
    M.cyl(10, 5, 21.5, 2.4, 12, tex=lambda u, v: ('slate', 1.4 if int(v) % 7 == 6 else 2.5), top=K('dark', 0.4))
    M.box(1.5, 12, 0, 6, 4, 0.8, tex=K('cobble', 2.0), top=lambda u, v: ('dark', 2.0) if (int(u) + int(v)) % 2 else ('cobble', 1.6))   # ash
    return M


def kachel(col='leaf'):
    """A tiled stove, wider and taller than the figure: stone plinth, a body of glazed tiles with the iron fire door,
    a ledge, a narrower upper stage and a crown."""
    W, D = 22, 11
    M = _new(W, D, 1, 1)

    def tiles(w, door=False, h=0):
        def tex(u, v):
            if door and abs(u - w / 2.0) < 4.5 and h - 11 <= v < h - 3:
                e = min(u - (w / 2.0 - 4.5), w / 2.0 + 4.5 - u, v - (h - 11), h - 3 - v)
                if e < 1.2:
                    return ('dark', 2.8)
                return ('lava', 3.0 if (int(u) + int(v)) % 2 else 1.8) if int(v) % 3 else ('dark', 2.0)
            o = (w % 5) // 2
            tu, tv = int(u + 5 - o) % 5, int(v) % 5
            if tu == 0 or tv == 0:
                return (col, 1.4)
            if tu == 1 and tv == 1:
                return (col, 3.7)
            if tu == 2 and tv == 2:
                return (col, 2.3)
            return (col, 2.8)
        return tex
    M.box(0, 0, 0, W, D, 3, tex=K('cobble', 2.4), top=K('cobble', 2.6))
    M.box(1, 0.5, 3, W - 2, D - 1, 22, tex=tiles(D - 1), front=tiles(W - 2, True, 22))
    M.box(0, 0, 25, W, D, 2, tex=K('white', 2.4), top=K('white', 2.5))
    M.box(3, 1.5, 27, W - 6, D - 3, 9, tex=tiles(D - 3), front=tiles(W - 6))
    M.box(2, 1, 36, W - 4, D - 2, 1.5, tex=K('white', 2.4), top=lambda u, v: ('white', 2.4) if min(u, v, W - 4 - u, D - 2 - v) < 1.5 else (col, 1.6 if (int(u) % 5 == 1 or int(v) % 5 == 1) else 2.2))
    return M


def fridge(col='white', modern=False):
    """A refrigerator as tall as a man: freezer door above, the big door below, chrome handles. modern: the flat white
    one of the campus kitchens, with notes and magnets on its door."""
    W, D, H = 22, (16 if modern else 12), 35
    M = _new(W, D, 1, 1)

    def front(u, v):
        if v < 1 or u < 1:
            return (col, 3.4)
        if u >= W - 1.5:
            return (col, 2.2)
        if 11 <= v < 12:
            return (col, 1.3) if col != 'white' else ('slate', 2.6)            # the gap between the doors
        if modern:
            if 14.5 <= v < 19.5 and 4 <= u < 9:
                return ('yellow', 2.8) if v < 18.5 else ('thatch', 2.6)        # a note
            if 15 <= v < 21 and 11 <= u < 16:
                return ('white', 3.4) if int(v) % 2 else ('slate', 3.2)
            if (int(u), int(v)) in ((12, 14), (6, 13)):
                return ('red', 2.8)
            if (int(u), int(v)) in ((14, 23), (7, 22)):
                return ('teal', 2.8)
            if u >= W - 4 and (4 <= v < 9 or 14 <= v < 24) and u < W - 2.5:
                return ('slate', 3.0)
            return ('white', 3.0 - (0.4 if v >= H - 4 else 0))
        if 3 <= u < 5 and (5 <= v < 10 or 13.5 <= v < 21):
            return ('white', 3.4) if col != 'white' else ('slate', 3.2)        # handles
        if 14 <= u < 19 and 2.5 <= v < 4.5:
            return ('slate', 3.0) if int(u) % 2 else (col, 2.4)               # the maker's badge
        if 6.5 <= u < 8 and 2 <= v < H - 4 and not 10 <= v < 13:
            return (col, 3.3)                                                  # a sheen down the enamel
        if v >= H - 3:
            return ('slate', 2.4) if int(u) % 2 else ('dark', 2.6)            # the grille at the foot
        return (col, 2.8)

    def back(u, v):
        if u < 1 or u >= W - 1 or v < 1:
            return (col, 2.6)
        if v >= H - 8:
            return ('dark', 2.2) if 4 <= u < W - 4 else ('slate', 2.0)
        return ('dark', 1.8) if int(v) % 2 == 1 and 3 <= u < W - 3 else ('slate', 2.6)
    M.box(1, 1.5, 0, W - 2, D - 3, 1, tex=K('slate', 1.4))
    sd = lambda fr: (lambda u, v: (col, 1.6) if (D - 3.5 <= u < D - 2.5 if fr else 2 <= u < 3) or ((u >= D - 2.5 if fr else u < 2) and 11 <= v < 12) else (col, 2.7 - (0.5 if v >= H - 4 else 0)))
    M.box(0, 0.5, 1, W, D - 0.5, H - 1, tex=K(col, 2.6), front=front, back=back, top=K(col, 2.4), left=sd(True), right=sd(False))
    if not modern:
        M.box(1, 1.5, H, W - 2, D - 2.5, 1, tex=K(col, 2.6), top=K(col, 2.6))
    return M


def icebox():
    """An oak ice chest, chest-high: two doors with brass hinges and catches, a zinc top with the drip tray."""
    W, D, H = 22, 12, 21
    M = _new(W, D, 1, 1)
    gb = _brass(M)
    for x in (0, W - 2.5):
        for y in (1, D - 3):
            M.box(x, y, 0, 2.5, 2, 2, tex=K('wood', 1.6))

    def front(u, v):
        if u < 1 or u >= W - 1 or v < 1 or v >= H - 3:
            return ('wood', 2.9 if (u < 1 or v < 1) else 1.8)
        dv = v if v < 8.5 else v - 8.5
        hh = 8.5 if v < 8.5 else H - 11.5
        if dv < 1:
            return ('wood', 1.4)
        if u >= W - 4 and abs(dv - hh / 2.0) < 1.5:
            return (gb, 2.9)
        if u < 3 and (1.5 <= dv < 3 or hh - 2.5 <= dv < hh - 1):
            return (gb, 2.6)
        e = min(u - 1, W - 1 - u, dv - 1, hh - dv)
        return ('wood', 1.7) if 1.5 <= e < 2.5 else ('wood', 2.5 - (0.4 if int(u) % 4 == 0 else 0))
    M.box(0, 0.5, 2, W, D - 0.5, H - 2, tex=F.vl('wood', 2.3, 4, 0.4), front=front)
    M.box(-0.5, 0, H, W + 1, D + 0.5, 1.5, tex=K('wood', 2.6), top=F.vl('wood', 2.2, 6, 0.4))
    M.box(3, 3, H + 1.5, 8, 6, 3, tex=K('white', 2.3), top=lambda u, v: ('foam', 1.6) if 1 <= u < 7 and 1 <= v < 5 else ('white', 2.6))   # a block of ice in its pan
    M.cyl(16, 6, H + 1.5, 2.4, 4.5, tex=K('white', 2.6), top=K('cream', 2.4))                                                           # the milk can
    return M


def kcab(col='white', sink=True):
    """Two cells of kitchen, hip-high and a cell deep: a cupboard with drawers under a worktop. sink: a basin with its
    tap under a tiled splash board; otherwise a board with bread, a bowl of fruit and a jar."""
    W, D = 28, 12
    M = _new(W, D, 2, 1)
    wooden = col in ('plank', 'thatch', 'wood')
    wt = 'white' if not wooden or sink else 'plank'
    M.box(0.5, 1, 0, W - 1, D - 2, 2, tex=K('slate' if not wooden else 'wood', 1.6))
    M.box(0, 0.5, 2, W, D - 0.5, 11, tex=K(col, 2.3), front=_doors(W, 11, col, 2.6, 2, ('white' if col in ('blue', 'leaf') else _brass(M)), top=3.5), back=K(col, 1.9))
    if sink:
        def top(u, v):
            if 4 <= u < 17 and 3 <= v < 10.5:
                if u < 5 or u >= 16 or v < 4 or v >= 9.5:
                    return ('slate', 2.6)
                if (int(u), int(v)) in ((9, 6), (10, 7), (12, 5)):
                    return ('foam', 1.6)
                return ('sea', 0.8 if (v < 5.2 or u < 6.5) else 1.9)
            return ('white', 2.5 - (0.5 if (int(u * 2 + v * 3) % 17) == 0 else 0))
        M.box(-1, 0, 13, W + 2, D + 1, 1.8, tex=K('white', 2.4), top=top)

        def splash(u, v):
            if v < 1.5:
                return (col, 3.0)
            return ('white', 2.2) if int(u) % 5 == 0 or int(v - 1.5) % 4 == 3 else ('white', 3.2)
        M.box(-1, 0, 14.8, W + 2, 1.5, 9, tex=K('white', 2.4), front=splash, top=K(col, 2.6))
        M.box(9.5, 1.5, 14.8, 2, 2, 5.5, tex=CHROME(2.9))
        M.box(9.5, 3, 19, 2, 4, 1.3, tex=CHROME(3.2))
        M.box(6.5, 1.5, 14.8, 2, 2, 1.5, tex=K('red', 2.4))
        M.box(13, 1.5, 14.8, 2, 2, 1.5, tex=K('blue', 2.4))
        M.box(20, 3, 14.8, 6, 5, 1.2, tex=K('white', 2.0), top=lambda u, v: ('white', 2.8) if (int(u) + int(v)) % 2 else ('slate', 2.8))   # the draining rack
        M.cyl(22, 5.5, 16, 2.4, 1, tex=K('white', 2.6), top=lambda u, v: ('white', 2.0) if math.hypot(u - 2.4, v - 2.4) < 1.3 else ('white', 2.7))
        M.box(20.5, 9.5, 14.8, 4, 2.5, 1.5, tex=K('yellow', 2.0), top=K('leaf', 2.2))                                                     # a sponge
    else:
        M.box(-1, 0, 13, W + 2, D + 1, 1.8, tex=K(wt, 2.3), top=(F.vl('plank', 2.4, 7, 0.4) if wt == 'plank' else lambda u, v: ('white', 2.5 - (0.5 if (int(u * 2 + v * 3) % 17) == 0 else 0))))
        M.box(-1, 0, 14.8, W + 2, 1.5, 2.5, tex=K(wt, 2.3), top=K(wt, 2.5))
        M.box(2, 5, 14.8, 11, 6, 0.8, tex=K('wood', 2.2), top=F.hl('thatch', 2.4, 3, 0.3))                                               # the bread board
        M.box(3, 6, 15.6, 7, 4, 2.2, tex=K('thatch', 2.2), top=lambda u, v: ('thatch', 1.6) if int(u) in (2, 4) and v < 3 else ('thatch', 2.6))
        M.box(11, 7.5, 15.6, 1.2, 3, 0.6, tex=CHROME(3.0))
        M.cyl(22, 6.5, 14.8, 4.5, 2.5, tex=K('blue', 2.6), top=K('blue', 1.8))
        M.dome(20.5, 6.5, 16.5, 2.3, 2.6, tex=K('red', 2.6))
        M.dome(23.6, 7.2, 16.5, 2.2, 2.4, tex=K('leaf', 2.8))
        M.dome(22.2, 5, 16.8, 2.1, 2.8, tex=K(_cl(M, 'orange'), 2.8))
        M.cyl(18, 2.5, 14.8, 1.8, 5, tex=lambda u, v: ('wood', 2.4) if v < 1.2 else ('cream', 2.8), top=K('wood', 2.4))
        M.cyl(25, 2.5, 14.8, 1.8, 3.5, tex=lambda u, v: ('wood', 2.4) if v < 1.2 else ('tile', 2.6), top=K('wood', 2.4))
    return M


# ───────────────────────── narrow cupboards ─────────────────────────
def narrow(wood='wood', two=False):
    """A cupboard one cell wide, broader than the figure and above its head: one panelled door (two: a pair), a cornice."""
    W, D, H = (22 if two else 20), (16 if two else 10), 34          # the turned piece is deep enough to stand as wide as the figure from the side
    M = _new(W, D, 1, 1)
    painted = wood == 'white'
    gb = _brass(M)
    for x in (0.5, W - 3):
        for y in (1, D - 3):
            M.box(x, y, 0, 2.5, 2, 2, tex=K(wood, 1.5))

    def door(u, v):
        if u < 1 or u >= W - 1 or v < 1 or v >= H - 3:
            return (wood, 3.0 if (u < 1 or v < 1) else 1.9)
        if two and abs(u - W / 2.0) < 0.6:
            return (wood, 1.2)
        kx = (W / 2.0 - 2.6, W / 2.0 + 1.2) if two else (W - 4.5,)
        if any(k <= u < k + 1.5 for k in kx) and 15 <= v < 17.5:
            return (gb, 2.9)
        x0, x1 = (1, W - 1)
        if two:
            x0, x1 = (1, W / 2.0) if u < W / 2.0 else (W / 2.0, W - 1)
        for y0, y1 in ((1, 13.5), (13.5, H - 3)):
            if y0 <= v < y1:
                e = min(u - x0, x1 - u, v - y0, y1 - v)
                if 2 <= e < 3:
                    return (wood, 1.5 if (u - x0 < 3 or v - y0 < 3) else 3.2)
                if e >= 3:
                    return (wood, 2.3 - (0 if painted else 0.4 if int(u) % 3 == 0 else 0))
        return (wood, 2.7)
    M.box(0, 0.5, 2, W, D - 0.5, H - 2, tex=(K(wood, 2.5) if painted else F.vl(wood, 2.4, 4, 0.4)), front=door, back=F.backboard(W, H - 2, wood, 2.1, 5), top=K(wood, 2.2),
          left=F.framed(D - 0.5, H - 2, wood, 2.4, 2), right=F.framed(D - 0.5, H - 2, wood, 2.4, 2))
    M.box(-1, 0, H, W + 2, D + 1, 2, tex=K(wood, 2.6), top=K(wood, 2.4))
    return M


def filing(col='slate', tray=False):
    """A filing cabinet of four deep drawers, each with its label and pull. tray: the grey office one, a letter tray on top."""
    W, D, H = (20 if not tray else 19), (15 if tray else 11), 32
    M = _new(W, D, 1, 1)
    metal = col in ('slate', 'cobble')
    hd = ('white' if metal else _brass(M))

    def front(u, v):
        if u < 1 or u >= W - 1 or v < 1 or v >= H - 2:
            return (col, 3.1 if (u < 1 or v < 1) else 1.8)
        dv = (v - 1) % 7.25
        if dv < 1:
            return (col, 1.3)
        if dv >= 6.25:
            return (col, 3.1)
        if 2 <= dv < 4 and 6 <= u < W - 6:
            return ('cream', 3.2) if dv < 3.2 or u >= W - 7 else ('cream', 2.6)
        if 4.6 <= dv < 5.6 and 7.5 <= u < W - 7.5:
            return (hd, 3.2)
        return (col, 2.6)
    M.box(0, 0.5, 0, W, D - 0.5, H, tex=(K(col, 2.4) if metal else F.vl(col, 2.4, 4, 0.4)), front=front, back=F.framed(W, H, col, 2.0, 1), top=K(col, 2.3),
          left=F.framed(D - 0.5, H, col, 2.5, 1, d=0.4), right=F.framed(D - 0.5, H, col, 2.5, 1, d=0.4))
    if tray:
        M.box(4, 5, H, 11, 7, 1.6, tex=K('slate', 2.3), top=lambda u, v: ('white', 2.7) if 1 <= u < 10 and 1 <= v < 6 else ('slate', 2.1))
    else:
        M.box(-0.5, 0, H, W + 1, D + 0.5, 1.2, tex=K(col, 2.5), top=K(col, 2.4))
    return M


def safe():
    """A strongbox as tall as a man: riveted steel, a brass dial and a spoked handle, heavy hinges."""
    W, D, H = 22, 12, 32
    M = _new(W, D, 1, 1)
    gb = _brass(M)

    def front(u, v):
        e = min(u, W - u, v, H - 2 - v)
        if v >= H - 2:
            return ('dark', 2.6)
        if e < 2:
            if (int(u) % 5 == 1 and (v < 2 or v >= H - 4)) or (int(v) % 5 == 1 and (u < 2 or u >= W - 2)):
                return ('slate', 3.6)
            return ('slate', 2.9 if (u < 2 or v < 2) else 2.0)
        if e < 3:
            return ('dark', 2.2)
        d = math.hypot(u - 11, v - 11)
        if d < 1.2:
            return (gb, 3.4)
        if d < 3.6:
            return (gb, 2.9 if (u - 11) + (v - 11) < 0 else 2.0) if int(math.atan2(v - 11, u - 11) * 3 + 9) % 2 or d < 2.4 else ('dark', 2.4)
        hd = math.hypot(u - 11, v - 21)
        if hd < 1.3 or (hd < 4.6 and (abs(u - 11) < 0.7 or abs(v - 21) < 0.7)) or 3.6 <= hd < 4.6:
            return ('white', 3.0 if u + v < 32 else 2.4)
        if u >= W - 5 and (5 <= v < 8 or 23 <= v < 26):
            return ('slate', 3.6)
        if 5 <= u < 13 and 27 <= v < 28.5:
            return (gb, 2.6)                                                   # the maker's plate
        return ('slate', 2.4 + (0.5 if (4 <= u < 5.5 and v < 16) else 0))
    M.box(1, 1.5, 0, W - 2, D - 3, 2, tex=K('dark', 2.4))
    M.box(0, 0.5, 2, W, D - 0.5, H - 2, tex=lambda u, v: ('slate', 3.2) if int(u) % 5 == 1 and int(v) % 6 == 1 else ('slate', 2.2), front=front, top=K('slate', 2.2))
    return M


def medcab():
    """The medicine cabinet of the infirmary: glass doors over rows of bottles, a red cross on the cupboard below."""
    W, D, H = 20, 15, 34
    M = _new(W, D, 1, 1)

    def front(u, v):
        if v < 2 or u < 1 or u >= W - 1:
            return ('white', 3.3 if (u < 1 or v < 1) else 2.4 if u >= W - 1 else 3.0)
        if v < 19:
            if abs(u - W / 2.0) < 1 or int(v) in (7, 13):
                return ('white', 3.3)
            dv = (int(v) - 2) % 6
            if dv in (3, 4) and int(u) % 4 == 2 and abs(u - W / 2.0) > 2:
                c = ('red', 'teal', 'thatch', 'blue', 'pink')[int(u // 4 + v // 6) % 5]
                return (c, 3.2 if dv > 3 else 2.4)
            return MIRROR[3] if int(u + v) % 11 < 1 else MIRROR[2] if v < 7 else MIRROR[1]
        if v < 20.5:
            return ('white', 2.2)
        if (abs(u - W / 2.0) < 1.5 and 23 <= v < 31) or (abs(u - W / 2.0) < 4 and 25.5 <= v < 28.5):
            return ('red', 3.2)
        if v >= H - 2:
            return ('slate', 2.8)
        return ('white', 3.4 if 3 <= u < 4.5 else 3.0)

    def side(u, v):
        if (2 <= u < D - 2 and int(v) in (3, 18, 21, 31)) or (3 <= v < 32 and int(u) in (2, int(D) - 3)):
            return ('white', 2.2)
        return ('white', 3.0)
    M.box(1, 1, 0, W - 2, D - 2, 2, tex=K('slate', 2.2))
    M.box(0, 0, 2, W, D, H - 2, tex=side, front=front, back=lambda u, v: ('slate', 2.8) if int(v) in (4, 5, 26, 27) else ('white', 2.2), top=K('white', 2.6))
    return M


# ───────────────────────── piano, organ ─────────────────────────
def piano(col='wood'):
    """An upright piano three cells wide: panelled case, the keys on their shelf between two cheeks, turned legs, a
    music desk with a sheet, brass candle arms and pedals."""
    W, D = 46, 12
    M = _new(W, D, 3, 1)
    wd, dt = {'wood': ('wood', 0.0), 'dark': ('slate', -1.0), 'white': ('white', 0.3)}[col]
    lo = 'wood' if col == 'wood' else 'dark' if col == 'dark' else 'slate'
    gb = _brass(M)
    P_ = lambda t: (wd, t + dt)

    def front(u, v):
        if 3 <= u < W - 5 and 2 <= v < 10:
            e = min(u - 3, W - 5 - u, v - 2, 10 - v)
            if e < 1:
                return P_(1.2) if (u < 4 or v < 3) else P_(3.3)
            k = (u - 3) // 13
            if int(u - 3) % 13 == 12:
                return P_(1.4)
            return P_(2.3 + (0.4 if (int(u) + int(v) * 2) % 9 < 2 else 0))
        if 14 <= v < 15 and 3 <= u < W - 5:
            return P_(1.2)
        if 17 <= v < 23 and 4 <= u < W - 6:
            return P_(1.3) if min(u - 4, W - 6 - u, v - 17, 23 - v) < 1 else P_(2.0)   # the panel behind the pedals
        return P_(2.6 - (0.4 if v >= 15 else 0))

    def back(u, v):
        if u < 2 or u >= W - 4 or v < 2 or v >= 22:
            return P_(2.4)
        return ('plank', 1.6 - (0.5 if int(u) % 4 == 0 else 0)) if abs(v - 11) > 1 else P_(2.6)
    M.box(1, 0, 0, W - 2, 7, 25, tex=P_(2.3) and (lambda u, v: P_(2.3)), front=front, back=back, top=lambda u, v: P_(2.2))
    M.box(0, -0.5, 25, W, 8, 1.2, tex=lambda u, v: P_(2.6), top=lambda u, v: P_(2.4 + (0.5 if 4 <= u < 16 and 2 <= v < 3.5 else 0)))

    def keys(u, v):
        if u < 1.5 or u >= W - 3.5:
            return P_(2.0)
        k = int(u - 1.5)
        if v < 3:
            if k % 3 == 2 and (k // 3) % 7 not in (2, 6):
                return ('dark', 1.0)
        return ('white', 2.7 if k % 3 < 2 or v < 3 else 1.6)
    M.box(1, 7, 11, W - 2, 5, 3, tex=lambda u, v: P_(2.2), top=keys, front=lambda u, v: ('white', 2.2) if v < 1 and 1.5 <= u < W - 3.5 else P_(2.0))
    for x in (1, W - 4):
        M.box(x, 7, 11, 3, 5, 5, tex=lambda u, v: P_(2.5), top=lambda u, v: P_(2.6))         # cheeks
        M.box(x + 0.5, 9.5, 0, 2, 2, 11, tex=lambda u, v: P_(2.6 if int(v) % 4 else 1.8))    # legs
    sheet = lambda u, v: ('slate', 2.2) if (int(v) in (2, 4, 6) and 1.5 <= u < 12.5 and (int(u) + int(v)) % 4) else ('dark', 2.6) if int(u) == 7 else ('white', 3.4)
    M.box(16, 7, 15, 14, 1, 8, tex=lambda u, v: P_(2.8), front=sheet, top=K('white', 2.2))
    for x in (7, W - 9):                                                       # candle arms
        M.box(x, 7, 19, 2, 2.5, 1, tex=K(gb, 2.6))
        M.box(x + 0.3, 8.3, 20, 1.4, 1.4, 3.5, tex=K('cream', 2.9), top=K('cream', 2.6))
    for x in (19, 22.5, 26):
        M.box(x, 7, 0.5, 2, 3.5, 1, tex=K(gb, 2.9))
    return M


def organ():
    """A parlour pipe organ that fills its wall: a console with two manuals, stop knobs and pedals between two towers,
    and above it a front of brass pipes rising to the middle."""
    W, D = 46, 14
    M = _new(W, D, 3, 1)
    gb = _brass(M)
    wd = 'wood'
    for x in (0, W - 7):
        M.box(x, 0, 0, 7, 9, 29, tex=F.vl(wd, 2.3, 4, 0.4), front=F.framed(7, 29, wd, 2.6, 1), top=K(wd, 2.4))
        M.box(x - 0.5, -0.5, 29, 8, 10, 2, tex=K(wd, 2.7), top=K(wd, 2.5))
        M.cone(x + 3.5, 4.5, 31, 3, 4, tex=K(gb, 2.4))
    M.box(7, 0, 0, W - 14, 8, 20, tex=K(wd, 2.2), front=lambda u, v: (wd, 1.3) if min(u - 2, W - 16 - u, v - 6, 18 - v) in (0, 1) and v >= 6 else (wd, 2.0 if v >= 6 else 2.6))
    n = 11
    for i in range(n):                                                        # the pipes
        x = 8.6 + i * 2.9
        h = 17 - abs(i - n // 2) * 1.8                                     # (round 8: the organ stays under the wall's upper edge)
        mouth = lambda u, v, h=h: ('dark', 1.8) if h - 5 <= v < h - 3.6 and 3.2 < u < 6 else (gb, 3.2 if u < 4 else 2.6)
        M.cyl(x + 0.6, 3.5, 20, 1.5, h, tex=mouth, top=K('dark', 1.6))
    M.box(7, 0.3, 20, W - 14, 1.2, 20, tex=K(wd, 1.6), front=lambda u, v: ('dark', 2.2) if v > 4 else (wd, 2.0))      # the dark case behind them
    M.box(6.5, 0, 39, W - 13, 2, 2, tex=K(wd, 2.7), top=K(wd, 2.5))

    def keys(u, v):
        if u < 1 or u >= W - 15:
            return (wd, 2.2)
        k = int(u - 1)
        if v < 2 and k % 3 == 2 and (k // 3) % 7 not in (2, 6):
            return ('dark', 1.0)
        return ('white', 2.7 if k % 3 < 2 or v < 2 else 1.6)
    stops = lambda u, v: ('cream', 3.2) if int(u) % 4 == 1 and 1 <= v < 2.2 and 2 < u < W - 16 else (wd, 2.6)
    M.box(7, 8, 0, W - 14, 1, 16, tex=K(wd, 2.0), front=lambda u, v: (wd, 1.4) if v >= 4 and int(u) % 6 == 0 else (wd, 2.1))
    M.box(7, 5, 16, W - 14, 5, 2, tex=K(wd, 2.2), top=keys, front=stops)                                               # upper manual
    M.box(7, 8, 12.5, W - 14, 5.5, 2, tex=K(wd, 2.2), top=keys, front=lambda u, v: (wd, 2.3))                          # lower manual
    M.box(17, 5, 18, 12, 1, 6, tex=K(wd, 2.8), front=lambda u, v: ('slate', 2.2) if int(v) in (1, 3) and 1.5 <= u < 10.5 and int(u) % 3 else ('white', 3.4))
    M.box(11, 9, 0, W - 22, 5, 1.5, tex=K(wd, 2.2), top=lambda u, v: (wd, 1.4) if int(u) % 3 == 0 else ('plank', 2.6))   # pedal board
    return M


# ───────────────────────── boats, the wheel ─────────────────────────
def boat(col='blue'):
    """A rowing boat for two (the old one, drawn twice as long): hull in colour and white, two thwarts, a bow deck,
    a coil of rope, the oars laid across the thwarts."""
    sx, sy, sz = 2.0, 1.5, 1.6
    M = m3.Model()
    M.swap = {}
    fl = m3.flat

    def hull(u, v):
        if v < 3.4:
            return (col, 3.0)
        if 3.4 <= v < 4.4:
            return ('white', 2.4)
        return ('white', 3.2 - (0.5 if v > 7 else 0))

    def inside(x, y):
        return x > -12.5 and abs(y) < 4.5 and x + 1.2 * abs(y) < 11.0

    def top(u, v):
        x, y = u / sx - 17, v / sy - 6
        if not inside(x, y):
            return (col, 2.8)
        if not inside(x - 0.7, y - 1.0):
            return ('wood', 0.8)
        return ('plank', 1.4 - (0.6 if int(u) % 6 == 0 else 0) + (0.5 if abs(y) < 0.4 else 0))
    P = lambda a, b, c, d, t: (a / sx, b / sy, c / sz, d, t)
    M.poly([P(0, 0, 1, 5.0, top), P(0, 0, -1, 0, None), P(-1, 0, 0.3, 13.5, hull), P(0, 1, -0.4, 4.0, hull), P(0, -1, -0.4, 4.0, hull),
            P(1, 1.2, -0.5, 12.5, hull), P(1, -1.2, -0.5, 12.5, hull)], (-17 * sx, -6 * sy, 0, 15 * sx, 6 * sy, 5 * sz))
    seat = lambda u, v: ('plank', 2.8 - (0.5 if int(v) % 5 == 0 else 0))
    for x in (-8, 1):                                                         # thwarts
        M.box(x * sx, -5.6 * sy, 4.6 * sz, 3 * sx - 1, 11.2 * sy, 1.6, fl('plank', 2.6), top=seat)
    M.poly([P(0, 0, 1, 6.0, fl('plank', 2.2)), P(0, 0, -1, -4.6, None), P(-1, 0, 0, -8.5, fl('plank', 2.6)),
            P(1, 1.2, 0, 15, fl(col, 2.6)), P(1, -1.2, 0, 15, fl(col, 2.6))], (8.5 * sx, -6 * sy, 4.6 * sz, 15 * sx, 6 * sy, 6.0 * sz))   # bow deck
    M.box(13 * sx, -1.2, 5.5 * sz, 2.4, 2.4, 3.5, fl('wood', 2.8))             # mooring post at the bow
    for y in (4.2, -4.6):                                                     # the oars on the thwarts
        F.beam(M, (-10 * sx, y, 9.6), (7.5 * sx, y * 0.75, 9.6), 1.2, fl('wood', 3.0))
        M.box(6.5 * sx, y * 0.75 - 1.3, 9.2, 6, 2.6, 1.2, fl('plank', 3.2))
    M.box(-5 * sx, -2, 5.4, 7, 5, 3, fl('thatch', 2.2), top=lambda u, v: ('thatch', 2.8 if (int(u) + int(v)) % 2 else 1.8))   # a coil of rope on the boards
    M.foot = (-31, -6, 31, 6)
    return M


def helm():
    """The ship's wheel on its pedestal, breast-high (drawn flat): eight spokes with turned handles, a brass hub and
    band, a brass-bound column on a stepped foot."""
    im = Img(27, 40)
    cx, cy, ro, ri = 13, 13, 9.6, 7.2
    Wd = R('wood')
    for y in range(22, 38):                                                   # the column behind the wheel
        for x in range(10, 17):
            im.p(x, y, T('wood', 3.0 if x == 10 else 2.0 if x < 15 else 1.0, x, y))
    for y in (25, 33):
        for x in range(10, 17):
            im.p(x, y, BRASS[3 if x < 12 else 2 if x < 15 else 1])
    cube(im, 7, 36, 13, 1, 2, 'wood', 3.0, 2.0, 1.0)
    cube(im, 5, 38, 17, 1, 1, 'wood', 2.6, 1.6, 1.0)
    for k in range(8):                                                        # spokes and handles
        a = k * math.pi / 4 + math.pi / 8
        for i in range(0, 27):
            r = i * 0.5
            x, y = cx + math.cos(a) * r, cy + math.sin(a) * r
            lit = math.cos(a) * 0.6 + math.sin(a) * 0.8 < 0
            c = Wd[3] if (lit and r > ro) else Wd[2] if lit else Wd[1]
            im.p(int(round(x)), int(round(y)), c)
            if r > ro + 0.8:                                                  # the handle swells
                im.p(int(round(x - math.sin(a) * 0.6)), int(round(y + math.cos(a) * 0.6)), Wd[2] if lit else Wd[1])
    for y in range(0, 27):                                                    # the rim
        for x in range(0, 27):
            d = math.hypot(x - cx, y - cy)
            if ri <= d < ro:
                l = -((x - cx) * 0.6 + (y - cy) * 0.8) / ro
                im.p(x, y, T('wood', 2.0 + l * 1.3 + (0.6 if d < ri + 0.9 else 0), x, y) if not (ri + 0.9 <= d < ri + 1.7) else BRASS[2 if l > 0 else 1])
            elif d < 3.3:
                im.p(x, y, BRASS[3] if d < 1.2 else BRASS[2] if (x - cx) + (y - cy) < 1 else BRASS[1])
    im.p(cx - 1, cy - 1, BRASS[3])
    W3.finish(im)
    return im


# ───────────────────────── windows ─────────────────────────
# Windows hang on the back wall (32 px high) and have no footprint. They are drawn flat, as the older windows are, with
# a frame that has a body (a lit outer casing, a shaded reveal) and a sill; every pane uses the `glass` ramp, so the
# evening and night sheets show the sky in it (indoor.py).
G = RAMP['glass']


def _gl(x, y, x0, y0, h):
    """Glass: lighter towards the top, thin diagonal reflections, dithered between the tones."""
    s_ = (x - x0) + (y - y0)
    if s_ in (5, 6) or s_ == 10 or s_ == 19:
        return G[3]
    v = (y - y0) / float(max(1, h))
    return T(G, 2.0 if v < 0.3 else 1.5 if v < 0.5 else 1.0 if v < 0.85 else 0.5, x, y)


def _casing(im, x0, y0, x1, y1, fr, inside=None, arch=0):
    """The frame body: two pixels of casing (lit above and on the left), then a shaded reveal on the top and left
    inner edge. inside(x, y) paints what lies within; arch rounds the top with that radius."""
    def out(x, y, grow=0.0):
        if arch and y < y0 + arch:
            cx = (x0 + x1) / 2.0
            rr = (x1 - x0) / 2.0 + 0.5 + grow
            dy = (y0 + arch - y) * (rr / float(arch + grow))
            return (x - cx) ** 2 + dy ** 2 > rr ** 2
        return False
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if out(x, y):
                continue
            edge = x < x0 + 2 or x > x1 - 2 or y < y0 + 2 or y > y1 - 2 or out(x, y, -2.0)
            if edge:
                lit = x == x0 or y == y0 or (arch and out(x, y, -1.0) and x < (x0 + x1) / 2.0 + 3)
                dk = x == x1 or y == y1
                im.p(x, y, fr[3] if lit and not dk else fr[1] if dk else fr[2])
            else:
                rev = x == x0 + 2 or y == y0 + 2 or out(x, y, -3.0)
                c = inside(x, y) if inside else _gl(x, y, x0, y0, y1 - y0)
                im.p(x, y, fr[0] if rev else c)


def _sill(im, x0, x1, y, ramp='white'):
    cube(im, x0 - 2, y, x1 - x0 + 5, 2, 2, ramp, 3.0, 2.0, 1.0)


def window(kind, k=0):
    c = CLOTH[k % 8]
    WF = R('white')
    WD = R('wood')
    if kind == 'porthole':
        im = Img(26, 26)
        cx = cy = 12.5

        def fn(x, y, d):
            if d > 0.62:
                return BRASS[3] if (x + y < 20 and d > 0.8) else BRASS[2] if x + y < 26 else BRASS[1] if d > 0.8 or x + y < 30 else BRASS[0]
            if d > 0.52:
                return BRASS[0]
            return _gl(x, y, 4, 4, 18)
        ell(im, cx + 0.5, cy + 0.5, 12.5, 12.5, fn)
        for a in range(10):
            ang = a * math.pi / 5 + 0.3
            im.p(int(round(cx + math.cos(ang) * 10.6)), int(round(cy + math.sin(ang) * 10.6)), BRASS[3] if math.cos(ang) + math.sin(ang) < 0.4 else BRASS[0])   # bolts
        for y in range(11, 15):                                               # the hinge and the dog
            im.p(0, y, BRASS[1]); im.p(1, y, BRASS[2])
            im.p(24, y, BRASS[2]); im.p(25, y, BRASS[0])
        return im
    if kind == 'slit':
        im = Img(30, 13)
        for y in range(0, 12):
            for x in range(0, 30):
                e = min(x, y, 29 - x, 11 - y)
                st = T('cobble', 3.0 if (y == 0 or x == 0) else 1.0 if (y == 11 or x == 29) else 2.0 - (1.0 if (x % 8 == 3 and y < 3) or (x % 8 == 7 and y > 8) or (y in (4, 7) and (x < 3 or x > 26)) else 0), x, y)
                im.p(x, y, st if e < 3 else R('cobble')[0] if (y == 3 or x == 3) else IRON[1] if (x - 4) % 6 == 5 else _gl(x, y, 3, 3, 6))
        hline(im, 4, 25, 8, IRON[0])
        cube(im, 1, 11, 28, 1, 1, 'cobble', 3.0, 1.5, 1.0)
        return im
    if kind == 'tall':
        im = Img(22, 31)
        x0, y0, x1, y1 = 2, 0, 19, 26
        _casing(im, x0, y0, x1, y1, WF, lambda x, y: WF[2] if x in (10, 11) or (y - y0 - 2) % 6 == 5 else _gl(x, y, x0, y0, y1 - y0))
        _sill(im, x0, x1, y1 + 1)
        return im
    if kind in ('bay', 'shopfront'):
        im = Img(46, 30 if kind == 'shopfront' else 29)
        if kind == 'bay':
            x0, y0, x1, y1 = 1, 0, 44, 24

            def ins(x, y):
                side = x < 11 or x > 34
                if x in (10, 11, 34, 35):
                    return WF[1] if x in (11, 34) else WF[3]
                if side:
                    if (x - (3 if x < 11 else 36)) % 4 == 3 or (y - 2) % 7 == 6:
                        return WF[1]
                    return T(G, 1.0 if y < 12 else 0.5, x, y) if (x + y) % 9 else G[2]   # the angled side lights lie in shade
                if x in (22, 23) or (y - 2) % 11 == 10:
                    return WF[2]
                return _gl(x, y, 12, 2, 22)
            _casing(im, x0, y0, x1, y1, WF, ins)
            cube(im, 0, 25, 46, 2, 2, 'white', 3.0, 2.0, 1.0)                  # the window seat
            for x in (3, 4, 41, 42):
                im.p(x, 28, WF[1])
            pad_ = R(c)
            for x in range(13, 33):                                           # a cushion on it
                im.p(x, 24, pad_[3] if x < 30 else pad_[2]); im.p(x, 25, pad_[2] if x % 5 else pad_[1])
            return im
        x0, y0, x1, y1 = 1, 3, 44, 25

        def ins(x, y):
            if x in (15, 16, 29, 30):
                return WD[2] if x in (15, 29) else WD[1]
            return _gl(x, y, (x0 + 2, 17, 31)[(x > 16) + (x > 30)], y0 + 4, 18)
        _casing(im, x0, y0, x1, y1, WD, ins)
        for x in range(0, 46):                                                # the awning, seen from inside: stripes and a scalloped edge
            st = (x // 4) % 2
            q = R(c) if st else WF
            for y in range(0, 6):
                im.p(x, y, q[3] if y < 2 else q[2] if y < 4 else q[1])
            if x % 4 in (1, 2):
                im.p(x, 6, q[1])
        for i, x in enumerate(range(6, 44, 6)):                               # wares in the window
            if x in (16, 30):
                continue
            col = CLOTH[(i * 3 + k) % 8]
            if i % 3 == 0:
                ball(im, x, 20.5, 2.6, 2.6, col, 1.0, 3.0, spec=True)
            elif i % 3 == 1:
                W3.jar(im, x - 2, 23, 4, 6, col)
            else:
                W3.bottle(im, x - 1, 23, 7, col)
        hline(im, 3, 42, 23, WD[3]); hline(im, 3, 42, 24, WD[1])
        cube(im, 0, 26, 46, 2, 2, 'wood', 3.0, 2.0, 1.0)
        return im
    # the windows of two cells: sash, arch, lattice, blinds, curtain, shutter, box, stained
    wide = kind == 'shutter'
    cur = kind == 'curtain'
    im = Img(34 if wide else 30 if cur else 26, 30 if kind in ('arch', 'stained', 'box', 'curtain') else 28)
    ox = (im.w - 24) // 2
    top = 3 if cur else 0
    x0, y0, x1, y1 = ox, top, ox + 23, im.h - 5 - (1 if kind == 'box' else 0)
    lead = kind in ('lattice', 'stained')
    fr = IRON if kind == 'lattice' else R('cobble') if kind == 'stained' else WD if kind in ('shutter', 'box') and k % 4 == 3 else WF
    mx = (x0 + x1) // 2
    my = (y0 + y1) // 2 + (2 if kind in ('arch', 'stained') else 0)

    def ins(x, y):
        g = _gl(x, y, x0 + 2 if x <= mx else mx + 2, y0 + 2 if y <= my else my + 1, (y1 - y0) // 2)
        if kind == 'lattice':
            return IRON[2] if (x + y) % 5 == 0 or (x - y) % 5 == 0 else _gl(x, y, x0, y0, y1 - y0)
        if kind == 'stained':
            u, v = x - x0 - 2, y - y0 - 2
            if u % 5 == 4 or v % 5 == 4 or (u // 5 + v // 5) % 2 == 0 and (u % 5) == (v % 5):
                return W3.SOOT[1]
            sc = ('red', 'blue', 'yellow', 'teal', 'purple', 'orange')[(u // 5 + (v // 5) * 2 + k) % 6]
            if abs(u - 9.5) < 5 and abs(v - 11) < 5.5 and abs(u - 9.5) + abs(v - 11) < 7:
                sc = ('yellow', 'red', 'blue')[(k // 2) % 3]                    # the rose in the middle
            return RAMP[sc][3] if (u % 5 in (0, 1) and v % 5 in (0, 1)) else RAMP[sc][2]
        if kind == 'blinds':
            v = y - y0 - 2
            if y <= y0 + 15:
                return R('cream')[3 if x < x1 - 4 else 2] if v % 3 != 2 else R('cream')[1]
            if x in (mx, mx + 1):
                return WF[2]
            return g
        if kind == 'arch':
            if x in (mx, mx + 1) or y == my:
                return WF[2]
            if y < my:
                dx, dy = x - (mx + 0.5), my - y
                a = math.atan2(dy, abs(dx))
                if abs(a - math.pi / 4) < 0.07 and math.hypot(dx, dy) > 3:
                    return WF[2]                                               # the fan of the arch
            return g
        if x in (mx, mx + 1) or y in (my, my + 1):
            return WF[2] if fr is WF else fr[2]
        if kind in ('sash',) and (y - y0 - 2) % 6 == 5 and y < my:
            return WF[1]
        return g
    _casing(im, x0, y0, x1, y1, fr, ins, arch=(10 if kind == 'arch' else 12 if kind == 'stained' else 0))
    if kind == 'blinds':
        vline(im, x1 - 4, y0 + 2, y1 - 6, R('cream')[0])                       # the cord
        im.p(x1 - 4, y1 - 5, BRASS[2])
        hline(im, x0 + 2, x1 - 2, y0 + 2, R('cream')[1])
    if kind == 'sash':
        hline(im, x0 + 2, x1 - 2, my + 1, WF[1])
        im.p(mx, my + 3, BRASS[2]); im.p(mx + 1, my + 3, BRASS[1])
    _sill(im, x0, x1, y1 + 1, 'cobble' if lead else 'wood' if fr is WD else 'white')
    if cur:
        cl = R(c)
        for y in range(y0 - 1, y1 + 1):
            tied = y > y1 - 9
            for side in (0, 1):
                wdt = 8 if not tied else 4 if y > y1 - 7 else 6
                if y == y1 - 8:
                    wdt = 5
                for i in range(wdt):
                    x = x0 - 2 + i if side == 0 else x1 + 2 - i
                    t = (3.0, 2.0, 1.0, 2.0, 3.0, 2.0, 1.0, 1.0)[i if side == 0 else (i + 2) % 8] - (0.5 if side else 0)
                    im.p(x, y, T(cl, t if y != y1 - 8 else 0.5, x, y))
            if y == y1 - 8:
                for side in (0, 1):
                    for i in range(1, 4):
                        x = x0 - 2 + i if side == 0 else x1 + 2 - i
                        im.p(x, y, BRASS[3 - i + 1] if i < 3 else BRASS[1])
        for x in range(x0 + 6, x1 - 5):                                       # the valance
            for dy in range(0, 4 if (x - x0) % 4 in (1, 2) else 3):
                im.p(x, y0 - 1 + dy, T(cl, 2.5 - dy * 0.6 - (0.5 if (x - x0) % 4 == 3 else 0), x, y0 + dy))
        cube(im, 0, 0, im.w, 0, 2, 'wood', 0, 2.5, 1.5)                        # the rod
        for x in (0, im.w - 1):
            im.p(x, 0, BRASS[2]); im.p(x, 1, BRASS[1])
    elif kind == 'shutter':
        cl = R(c)
        for sx in (x0 - 5, x1 + 1):
            for y in range(y0, y1 + 1):
                for i in range(5):
                    x = sx + i
                    edge = i in (0, 4) or y in (y0, y1) or y == my
                    louver = (y - y0) % 3
                    im.p(x, y, cl[3 if (i == 0 or y == y0) else 1] if edge else cl[(3, 2, 0)[louver]] if i < 3 else cl[(2, 1, 0)[louver]])
            im.p(sx + (4 if sx < x0 else 0), y0 + 6, IRON[2]); im.p(sx + (4 if sx < x0 else 0), y1 - 6, IRON[2])
    elif kind == 'box':
        cube(im, x0 - 2, y1, x1 - x0 + 5, 2, 3, 'tile', 3.0, 2.0, 1.0)
        cl = R(c)
        for x in range(x0 - 1, x1 + 2):
            ph = (x * 3 + k) % 5
            im.p(x, y1, R('leaf')[1] if x % 2 else R('leaf')[0])
            im.p(x, y1 - 1, R('leaf')[2] if ph % 2 else R('leaf')[3])
            if ph in (0, 3):
                im.p(x, y1 - 2, R('leaf')[2])
            if ph == 0:                                                       # blossoms
                im.p(x, y1 - 3, cl[3]); im.p(x + 1, y1 - 3, cl[2]); im.p(x, y1 - 4, cl[2]); im.p(x - 1, y1 - 3, cl[2]); im.p(x, y1 - 2, cl[1])
            elif ph == 3:
                im.p(x, y1 - 3, R('leaf')[3])
    return im


def window_old():
    """The window of the older rooms: a wooden frame, heavy red curtains half drawn, a brass rod."""
    im = Img(26, 31)
    WD = R('wood')
    x0, y0, x1, y1 = 1, 2, 24, 26
    _casing(im, x0, y0, x1, y1, WD, lambda x, y: WD[2] if x in (12, 13) or y == 14 else _gl(x, y, 3 if x < 12 else 14, 4 if y < 14 else 15, 11))
    cl = R('red')
    for y in range(y0 + 2, y1 - 1):
        for side in (0, 1):
            wdt = 8 if y < y1 - 9 else 5 if y != y1 - 9 else 4
            for i in range(wdt):
                x = x0 + 2 + i if side == 0 else x1 - 2 - i
                t = (3.0, 2.0, 1.0, 2.0, 2.5, 1.5, 1.0, 0.5)[i] - (0.5 if side else 0)
                im.p(x, y, BRASS[2 if i < 2 else 1] if y == y1 - 9 else T(cl, t, x, y))
    cube(im, 0, 0, 26, 0, 2, 'wood', 0, 2.5, 1.5)
    for x in (0, 25):
        im.p(x, 0, BRASS[3]); im.p(x, 1, BRASS[1])
    _sill(im, x0, x1, y1 + 1, 'wood')
    return im


# ───────────────────────── the list ─────────────────────────
# (name, builder, footprint, mode, replaces). mode: 1 = one sprite from the front, 8 = all eight directions (the old 3D
# pieces had them: name, name_sw, name_w ... as m3.register8 names them), 'flat' = drawn flat with an outline pass,
# 'win' = a window (flat on the wall).
def _spec():
    L = []
    A = lambda name, fn, foot, mode, old: L.append((name, fn, foot, mode, old))
    for c in CLOTH:
        A('i_ybed_x_' + c, lambda c=c: bed(c, wood=('wood', 'plank')[CLOTH.index(c) % 2]), (1, 2), 1, 'i_bedx_' + c)
    for c in ('red', 'blue', 'teal', 'purple', 'yellow', 'leaf'):
        A('i_ybed2_' + c, lambda c=c: bed(c, True), (2, 2), 1, 'i_bedx2_' + c)
    for c in ('pink', 'orange', 'blue', 'leaf'):
        A('i_ybedq_' + c, lambda c=c: bed(c, False, 'quilt', 'plank'), (1, 2), 1, 'i_bedxq_' + c)
    for c in ('red', 'purple', 'blue'):
        A('i_ybedc_' + c, lambda c=c: bed(c, True, 'canopy'), (2, 2), 1, 'i_bedxc_' + c)
    for c in ('cream', 'slate'):
        A('i_ybedcot_' + c, lambda c=c: bed(c, False, 'cot'), (1, 2), 1, 'i_bedxcot_' + c)
    for c in ('blue', 'red', 'teal'):
        A('i_ybed_' + c, lambda c=c: bed(c), (1, 2), 8, 'i_bed_' + c)
    A('i_yhbed', lambda: bed('teal', False, 'hospital'), (1, 2), 8, 'i_hbed')
    A('i_ybunk', lambda: bunk(), (1, 2), 8, 'i_bunk')
    A('i_ytub', lambda: tub(True), (3, 1), 1, 'i_xtub')
    A('i_ytub2', lambda: tub(False), (3, 1), 8, 'i_tub')
    A('i_ytoilet', toilet, (1, 1), 1, 'i_xtoilet')
    A('i_ywashstand', lambda: washstand('blue'), (1, 1), 1, 'i_xwashstand')
    A('i_ywasher', lambda: washer(False), (1, 1), 1, 'i_washer')
    A('i_ydryer', lambda: washer(True), (1, 1), 1, 'i_dryer')
    for c in ('white', 'red', 'slate'):
        A('i_ystove_' + c, lambda c=c: stove(c), (1, 1), 1, 'i_stovex_' + c)
    A('i_ystove2', lambda: stove('slate', True), (1, 1), 8, 'i_stove')
    A('i_ypotbelly', potbelly, (1, 1), 1, 'i_xpotbelly')
    for c in ('white', 'teal', 'blue', 'leaf', 'tile'):
        A('i_ykachel_' + c, lambda c=c: kachel(c), (1, 1), 1, 'i_xkachel_' + c)
    for c in ('white', 'cream', 'sea'):
        A('i_yfridge_' + c, lambda c=c: fridge(c), (1, 1), 1, 'i_fridgex_' + c)
    A('i_yfridge2', lambda: fridge('white', True), (1, 1), 8, 'i_fridge')
    A('i_yicebox', icebox, (1, 1), 1, 'i_xicebox')
    for c in ('white', 'plank', 'blue', 'leaf', 'thatch'):
        A('i_ysink_' + c, lambda c=c: kcab(c, True), (2, 1), 1, 'i_sinkx_' + c)
        A('i_ykcount_' + c, lambda c=c: kcab(c, False), (2, 1), 1, 'i_xkcount_' + c)
    for w_ in ('wood', 'plank', 'thatch', 'white'):
        A('i_ynarrow_' + w_, lambda w_=w_: narrow(w_), (1, 1), 1, 'i_xnarrow_' + w_)
    A('i_yfiling_slate', lambda: filing('slate'), (1, 1), 1, 'i_xfiling_slate')
    A('i_yfiling_wood', lambda: filing('plank'), (1, 1), 1, 'i_xfiling_wood')
    A('i_ysafe', safe, (1, 1), 1, 'i_xsafe')
    A('i_ywardrobe', lambda: narrow('wood', True), (1, 1), 8, 'i_wardrobe')
    A('i_yfiling2', lambda: filing('cobble', True), (1, 1), 8, 'i_filing')
    A('i_ymedcab', medcab, (1, 1), 8, 'i_medcab')
    for c in ('wood', 'dark', 'white'):
        A('i_ypiano_' + c, lambda c=c: piano(c), (3, 1), 1, 'i_pianox_' + c)
    A('i_yorgan', organ, (3, 1), 1, 'i_xorgan')
    for c in ('blue', 'teal', 'red'):
        A('i_yboat_' + c, lambda c=c: boat(c), (4, 1), 8, 'boat_' + c)
    A('i_yhelm', helm, (1, 1), 'flat', 'i_helm')
    for k_, n in (('sash', 1), ('arch', 1), ('porthole', 1), ('tall', 1), ('lattice', 1), ('blinds', 1), ('slit', 1), ('curtain', 5), ('shutter', 4), ('box', 4), ('stained', 3), ('bay', 1), ('shopfront', 4)):
        for i in range(n):
            kk = i * 2 + (1 if k_ == 'shutter' else 0)
            if k_ == 'curtain' and i == 4:
                kk = 1                                                        # the fifth curtain was a second red one: blue
            A('i_win_y%s%d' % (k_, i), lambda k_=k_, kk=kk: window(k_, kk), (0, 0), 'win', 'i_win_%s%d' % (k_, i))
    A('i_win_ycurtain_old', window_old, (0, 0), 'win', 'i_window_curtain')
    return L


SPEC = _spec()
NAMES = set()
REPLACE = {}
FOOT = {}
WALL = {}
LIFT = {'tall': 2, 'slit': 17, 'porthole': 4, 'bay': 2, 'shopfront': 2}       # px between the floor line and the lower edge of a window (default 3)
for _n, _fn, _foot, _mode, _old in SPEC:
    for _k in (range(8) if _mode == 8 else (0,)):
        _s = '' if _k == 0 else '_' + DIRS[_k]
        NAMES.add(_n + _s)
        REPLACE[_old + _s] = _n + _s
        FOOT[_n + _s] = _foot if _k in (0, 4) else (_foot[1], _foot[0]) if _k in (2, 6) else None     # diagonals: see sprites()
    if _mode == 'win':
        WALL[_n] = next((v for k_, v in LIFT.items() if _n.startswith('i_win_y' + k_)), 3)
OVER = {}                                                    # filled by sprites(): px the picture reaches past its cells on either side


def _cut(im, swap):
    """A rendered model as a sprite: without the shadow on the ground (indoors, as for the old 3D furniture), cut to
    what is drawn - evenly on both sides, so the footprint stays under its middle - and with the stand-in ramps
    exchanged."""
    px = im.im.load()
    lut = {}
    for k, r in (swap or {}).items():
        for i, c in enumerate(RAMP[k]):
            lut[tuple(c)] = tuple(r[i])
    for y in range(im.h):
        for x in range(im.w):
            p = px[x, y]
            if p == m3.SHADOW:
                px[x, y] = (0, 0, 0, 0)
            elif lut and p[3] and p[:3] in lut:
                px[x, y] = lut[p[:3]] + (255,)
    bb = im.im.getchannel('A').getbbox()
    cut = min(bb[0], im.w - bb[2])
    out = Img(im.w - 2 * cut, im.h - bb[1])
    out.im.paste(im.im.crop((cut, bb[1], im.w - cut, im.h)), (0, 0))
    out.px = out.im.load()
    return out


_S = {}


def sprites(only=None):
    """-> {name: {'im', 'foot', 'flat', 'door', 'ax'}}; turned pieces also carry 'poly' (the footprint's corners in
    pixels from the anchor), 'dir' and 'base', as m3.EXTRA holds them for the old 3D furniture; windows carry 'lift'."""
    out = {}
    for name, fn, foot, mode, old in SPEC:
        if only and name not in only:
            continue
        if name in _S:
            out.update(_S[name])
            continue
        res = {}
        if mode in ('flat', 'win'):
            im = fn()
            if mode == 'win':
                W3.finish(im)
            res[name] = {'im': im, 'foot': foot, 'flat': mode == 'win', 'door': False, 'ax': im.w // 2}
            if mode == 'win':
                res[name]['lift'] = WALL[name]
        else:
            M = fn()
            for k in (range(8) if mode == 8 else (0,)):
                im, ft = M.render(k)
                im = _cut(im, M.swap)
                nm = name if k == 0 else '%s_%s' % (name, DIRS[k])
                res[nm] = {'im': im, 'foot': tuple(ft), 'flat': False, 'door': False, 'ax': im.w // 2}
                if mode == 8:
                    res[nm].update({'poly': m3.foot_poly(M, k), 'dir': k, 'base': name})
                FOOT[nm] = tuple(ft)
        for nm, s in res.items():
            OVER[nm] = max(0, (s['im'].w - 16 * max(1, s['foot'][0])) // 2) if s['foot'][0] else 0
        _S[name] = res
        out.update(res)
    return out


def extend(sheet, meta_):
    """Packs this group below everything older (as w5_salon.extend does), cached on its own. -> (sheet, meta)"""
    from PIL import Image
    here = os.path.dirname(os.path.abspath(__file__))
    hk = hashlib.md5()
    for f in SOURCES:
        hk.update(f.encode()); hk.update(open(os.path.join(here, f), 'rb').read())
    key = hk.hexdigest()
    cdir = os.environ.get('MAPGEN_CACHE') or os.path.join(tempfile.gettempdir(), 'pa-mapgen-cache')
    cf = os.path.join(cdir, 'atlas6_home_cache.pkl')                           # indoor pieces: no shadow, the same in every phase
    c = None
    if os.path.exists(cf):
        try:
            c = pickle.load(open(cf, 'rb'))
            if c['key'] != key:
                c = None
        except Exception:
            c = None
    if c is None:
        S = sprites()
        c = {'key': key, 'sp': [(n, s['im'].w, s['im'].h, s['im'].im.tobytes(), s['foot'], s['flat'], s['ax'], s.get('poly'), s.get('dir'), s.get('base')) for n, s in S.items()]}
        os.makedirs(cdir, exist_ok=True)
        pickle.dump(c, open(cf, 'wb'))
    W = sheet.w
    x = rowh = 0
    y = sheet.h
    pos = {}
    for n, w, h, data, foot, flat, ax, poly, d, base in sorted(c['sp'], key=lambda s: (-s[2], s[0])):
        if x + w + 1 > W:
            x = 0
            y += rowh + 1
            rowh = 0
        pos[n] = (x, y)
        x += w + 1
        rowh = max(rowh, h)
    out = Img(W, y + rowh + 1)
    out.im.paste(sheet.im, (0, 0))
    meta_ = dict(meta_)
    for n, w, h, data, foot, flat, ax, poly, d, base in c['sp']:
        out.im.paste(Image.frombytes('RGBA', (w, h), data), pos[n])
        vx = vd = None
        if poly:
            m3.EXTRA[n] = {'poly': poly, 'dir': d, 'base': base}
            if d % 2:
                vx = int(round(max(poly, key=lambda p: p[1])[0]))
                vd = int(round(-min(p[1] for p in poly)))
        meta_[n] = [pos[n][0], pos[n][1], w, h, foot[0], foot[1], 1 if flat else 0, 0, ax, vx, vd]
        FOOT[n] = tuple(foot)
    out.px = out.im.load()
    return out, meta_


if __name__ == '__main__':
    import sys
    from PIL import Image
    S = sprites()
    Wd = 900
    x = y = rh = 0
    pos = []
    for n, s in S.items():
        im = s['im']
        if x + im.w + 6 > Wd:
            x, y, rh = 0, y + rh + 6, 0
        pos.append((im, x, y))
        x += im.w + 6
        rh = max(rh, im.h)
    out = Image.new('RGBA', (Wd, y + rh + 6), (150, 140, 120, 255))
    for im, x, y in pos:
        out.alpha_composite(im.im, (x, y))
    out = out.resize((out.width * 3, out.height * 3), Image.NEAREST)
    out.save(sys.argv[1])
    print(len(S), 'sprites')
