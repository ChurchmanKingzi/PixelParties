# -*- coding: utf-8 -*-
"""Seats and tables sized to the figure (17 x 31 px on 16 px cells), in the make and scale of Sal's Barbershop
(w5_salon.py): solid models (m3.Model, one unit = one pixel, seen from the front and above), a seat as wide as the
figure's shoulders (16..18), the seat 10 high, chair backs up to the shoulder of somebody sitting (z 20..24), table
tops hip-high (z 13..15) so a chair's seat goes under them.

    python3 w6_seating.py out.png        contact sheet of everything built here

Nothing here is registered by this file itself: an integrating step calls extend() after w5_salon.extend() (same
contract: packed below everything older, cached on its own, so no older sprite moves or changes its number).

    sprites()   -> {name: {'im': Img, 'foot': (w, d), 'flat': False, 'door': False, 'ax': anchor x}}
    extend(sheet, meta) -> (sheet, meta)      as w5_salon.extend
    NAMES       the names of this group (filled by sprites()/extend())
    REPLACE     {old sprite name: new sprite name} - every older seat and table that has a successor here
    UNFLAGGED   old names in REPLACE that the audit of 7.12.2026 did not call too small (side tables, bean bags ...)
    INDOOR_ONLY old names that are outdoor props too: replace them only where they stand in a room
    FOOT        {new name: (cells wide, cells deep)}; (0, 0) = does not block (a chair pushed to a table)
    GROWN       {new name: (old footprint, new footprint)} where the successor needs more cells than the old piece
    USE         {new name: sides a figure uses it from: letters of 'n', 'e', 's', 'w' (the cell on that side)}
    EXTRA       {name: {'poly', 'dir', 'base'}} for the turned sprites, as m3.EXTRA (extend() merges it into m3.EXTRA)
    CAT         {family: [names facing south]} in the manner of w3_interior.CAT

Anchor: as for every sprite, the middle of the bottom row stands on the middle of the footprint's front edge.
Directions follow m3 (and the old furniture): `name` shows its front to the viewer (somebody sitting on it looks
south), `name_w`, `name_n` (seen from behind: the chair of somebody sitting south of a table), `name_e`; the pieces
that replace old eight-direction models also come as `_sw`, `_nw`, `_ne`, `_se`.
Time of day: rooms use the afternoon sheet, recoloured colour by colour (indoor.py), so the pieces use the house ramps
only and carry no shadow of their own (dropped, as for the old 3D furniture indoors). Yellow, orange and brass use the
non-glowing stand-ins of w3_interior (YEL, ORG, BRASS)."""
import os, pickle, hashlib, tempfile
from pal import RAMP, Img
import w3_interior as W3

NAMES = set()
SOURCES = ('w6_seating.py', 'm3.py', 'f3_a.py', 'w3_interior.py', 'pal.py')
CLOTH = W3.CLOTH                                             # red, blue, teal, purple, pink, yellow, orange, leaf
WOODS = W3.WOODS                                             # wood, plank, thatch
REPLACE, UNFLAGGED, INDOOR_ONLY, FOOT, GROWN, USE, EXTRA, CAT = {}, set(), set(), {}, {}, {}, {}, {}
SWAP = {}                                                    # glowing ramp tones -> their stand-ins
for _n, _r in (('yellow', W3.YEL), ('orange', W3.ORG), ('gold', W3.BRASS)):
    for _i in range(4):
        SWAP[tuple(RAMP[_n][_i])] = tuple(_r[_i])


def _F():
    import f3_a
    return f3_a


# ───────────────────────── textures ─────────────────────────
def Cc(col, t=2.0):
    return lambda u, v: (col, t)


def cushion(col, w, h, t=2.0, button=False, seam=None, shade=''):
    """A cushion face: a lit top and left edge, a dark bottom and right edge, a glint top left, a button or a seam.
    shade: the sides ('t', 'l', 'r') where a back or an arm stands over a seat cushion and darkens it."""
    def tex(u, v):
        if ('t' in shade and v < 2.2) or ('l' in shade and u < 2.2) or ('r' in shade and u >= w - 2.2):
            return (col, t - 0.8)
        if v < 1 or u < 1:
            return (col, t + 0.6)
        if v >= h - 1 or u >= w - 1:
            return (col, t - 0.9)
        if button and abs(u - w / 2.0) < 1 and abs(v - h / 2.0) < 1:
            return (col, t - 1.3)
        if seam and abs(u - seam) < 0.6:
            return (col, t - 0.8)
        return (col, t + (0.4 if u + v < (w + h) * 0.3 else 0))
    return tex


def tufted(col, w, h, t=2.0, step=6, rows=(4, 9)):
    """Buttoned upholstery: buttons in staggered rows, each with a glint above it."""
    def tex(u, v):
        if v < 1:
            return (col, t + 0.7)
        if v >= h - 1:
            return (col, t - 0.9)
        for k, r in enumerate(rows):
            o = (step // 2) * (k % 2)
            if int(u + o) % step == step // 2:
                if int(v) == r:
                    return (col, t - 1.3)
                if int(v) == r - 1:
                    return (col, t + 0.6)
        return (col, t)
    return tex


def skirt(col, h, t=1.9, wood=None, seams=()):
    """The front of an upholstered base: piping on top, a dark hem (or a wooden plinth) at the bottom."""
    def tex(u, v):
        if v < 1:
            return (col, t + 0.9)
        if v >= h - 1.5:
            return (wood, 1.8) if wood else (col, t - 1.0)
        if any(abs(u - s) < 0.6 for s in seams):
            return (col, t - 0.8)
        return (col, t)
    return tex


def panel(col, w, h, t=2.3, hem=2, seam=None):
    """The outside of an upholstered back or arm: piping along the top, a stitched panel, a dark hem."""
    def tex(u, v):
        if v < 1:
            return (col, t + 0.7)
        if v >= h - hem:
            return (col, t - 1.1)
        e = min(u, v, w - u, h - hem - v)
        if 2 <= e < 3:
            return (col, t - 0.9)
        if seam is not None and abs(u - seam) < 0.6 and e >= 3:
            return (col, t - 0.9)
        return (col, t + (0.3 if e < 2 else 0))
    return tex


def boards(wood, t=2.2, step=5, d=0.5, along='u'):
    return (lambda u, v: (wood, t - (d if int(u) % step == step - 1 else 0))) if along == 'u' else (lambda u, v: (wood, t - (d if int(v) % step == step - 1 else 0)))


def slats(wood, w, h, t=2.4, rail=3, stile=2, step=4):
    """A chair back of upright slats under a top rail: open between the slats."""
    def tex(u, v):
        if v < rail:
            return (wood, t + (0.5 if v < 1 else 0))
        if u < stile or u >= w - stile:
            return (wood, t)
        if v >= h - 2:
            return (wood, t - 0.3)
        return (wood, t - 0.2) if int(u - stile) % step in (1, 2) else None
    return tex


def spindles(wood, w, h, t=2.4):
    """Turned spindles (a rocking chair): thin rods, a top rail."""
    def tex(u, v):
        if v < 3:
            return (wood, t + (0.5 if v < 1 else 0))
        if u < 2 or u >= w - 2:
            return (wood, t)
        return (wood, t + 0.2) if int(u) % 3 == 0 else None
    return tex


def checker(col, t=2.2, sq=3, fringe=None):
    """A checked table cloth; hanging sides fold (fringe = their height: the hem is scalloped)."""
    def tex(u, v):
        if fringe and v >= fringe - 1 and int(u) % 3 == 1:
            return None
        c = col if (int(u) // sq + int(v) // sq) % 2 else 'white'
        tt = t if c == 'white' else t - 0.2
        if fringe:
            ph = int(u + 1) % 5
            tt += 0.6 if ph == 0 else -0.7 if ph == 2 else 0
            if v < 1:
                tt += 0.6
        return (c, tt)
    return tex


# ───────────────────────── chairs ─────────────────────────
def chair(wood='plank', col=None, back='pad', rock=False, frame=None):
    """A dining chair, 16 wide and 14 deep: seat at 10, back up to 21 and leaning back a little (its upper part stands
    one pixel behind the stiles). back: 'pad' (an upholstered panel with a button), 'slat' (the plain wooden chair),
    'spindle'. rock: a rocking chair with arms on two long skids. frame: the wood of legs, rails and stiles."""
    F = _F()
    M = F.new(14, 12)
    fr = frame or wood
    x0, y0, w, d = -1, -2, 16, 14
    lz = 2 if rock else 0
    for x in (x0, x0 + w - 2):
        for y in (y0, y0 + d - 2):
            M.box(x, y, lz, 2, 2, 9 - lz, tex=Cc(fr, 1.8))
    if rock:
        for x in (x0, x0 + w - 2):
            M.box(x, y0 - 1, 0, 2, d + 2, 1.5, tex=Cc(fr, 2.0), top=Cc(fr, 2.2))
            M.box(x, y0 - 3, 1, 2, 3, 1.5, tex=Cc(fr, 2.0), top=Cc(fr, 2.2))
            M.box(x, y0 + d, 1, 2, 2, 1.5, tex=Cc(fr, 2.0), top=Cc(fr, 2.2))
    else:
        M.box(x0 + 2, y0 + d - 1.5, 4, w - 4, 1, 1.2, tex=Cc(fr, 1.5))         # stretchers: front and both sides
        for x in (x0 + 0.5, x0 + w - 1.5):
            M.box(x, y0 + 2, 5, 1, d - 4, 1.2, tex=Cc(fr, 1.5))

    def seat(u, v):
        if min(u, v, w - u, d - v) < 1:
            return (fr, 1.5)
        return (wood, 2.3 - (0.5 if int(u) % 4 == 3 else 0))
    edge = lambda u, v: (fr, 2.7 if v < 0.8 else 1.9)
    M.box(x0, y0, 9, w, d, 1.6, tex=edge, top=seat)
    if col:
        ce = lambda u, v: (col, 2.7 if v < 0.6 else 1.7)
        M.box(x0 + 1.5, y0 + 3, 10.6, w - 3, d - 4.5, 1.4, tex=ce, top=cushion(col, w - 3, d - 4.5, 2.0, shade='t'))
    h = 10.5 if not rock else 12.5
    for x in (x0, x0 + w - 2):                                                # the stiles up to the back
        M.box(x, y0, 10.6, 2, 2, 3.4, tex=Cc(fr, 2.1))
    ph = h - 3
    if back == 'pad' and col:
        def bb(u, v):
            if v < 2 or u < 2 or u >= w - 2 or v >= ph - 1.5:
                return (fr, 2.7 + (0.4 if v < 1 else 0))
            return (wood, 2.3 - (0.5 if int(u) % 4 == 1 else 0))
        M.box(x0, y0 - 1, 13.6, w, 2, ph, tex=Cc(fr, 2.1), front=Cc(fr, 2.6), back=bb, top=Cc(fr, 2.4))
        M.box(x0 + 2, y0 + 1, 14.6, w - 4, 1, ph - 2.5, tex=Cc(col, 1.9), front=cushion(col, w - 4, ph - 2.5, 2.5, True), top=Cc(col, 2.4))
    else:
        tx = spindles(fr, w, ph) if back == 'spindle' else slats(fr, w, ph)
        M.box(x0, y0 - 1, 13.6, w, 2, ph, tex=Cc(fr, 2.1), front=tx, back=tx, top=Cc(fr, 2.4))
    if rock:
        for x in (x0 - 1, x0 + w - 2):                                        # arms on a post
            M.box(x + 0.5, y0 + d - 3, 10.6, 2, 2, 4.5, tex=Cc(fr, 2.0))
            M.box(x, y0 + 1, 15, 3, d - 1, 1.5, tex=Cc(fr, 2.2), top=Cc(fr, 2.5))
    return M


def stool(wood='wood'):
    """A three-legged wooden stool, 14 across, 12 high: a thick round seat, rungs between the legs."""
    F = _F()
    M = F.new(14, 12)
    for x, y in ((0.5, 9), (11.5, 9), (6, 1)):
        M.box(x, y, 0, 2, 2, 9, tex=Cc(wood, 1.7))
    M.box(2.5, 9.5, 3.5, 9, 1, 1.2, tex=Cc(wood, 1.4))
    M.box(1, 2, 3.5, 1, 7, 1.2, tex=Cc(wood, 1.4))
    M.box(12, 2, 3.5, 1, 7, 1.2, tex=Cc(wood, 1.4))
    M.cyl(7, 5.5, 9, 7, 3, tex=lambda u, v: (wood, 2.9 if v < 0.8 else 1.5 if v >= 2.2 else 2.1),
          top=lambda u, v: (wood, 2.1 - (0.5 if int((u - 7) ** 2 + (v - 7) ** 2) in range(9, 16) else 0) + (0.4 if u + v < 9 else 0) - (0.5 if (u - 7) ** 2 + (v - 7) ** 2 > 36 else 0)))
    return M


def barstool(col='red'):
    """A bar stool: a thick round padded seat at 14 (as high as a counter top) on four steel legs with a foot ring."""
    F = _F()
    M = F.new(14, 12)
    for x, y in ((1.5, 1.5), (11, 1.5), (1.5, 9.5), (11, 9.5)):
        M.box(x, y, 0, 1.5, 1.5, 11, tex=lambda u, v: ('slate', 3.0 if u < 0.8 else 2.2))
    for y in (1.8, 9.8):
        M.box(3, y, 4, 8, 1, 1, tex=Cc('slate', 2.8), top=Cc('slate', 3.2))
    for x in (1.8, 11.3):
        M.box(x, 3, 4, 1, 6.5, 1, tex=Cc('slate', 2.4), top=Cc('slate', 3.0))
    M.cyl(7, 6, 10.5, 5.5, 1, tex=Cc('slate', 1.6))
    M.cyl(7, 6, 11.5, 6.4, 2.8, tex=lambda u, v: (col, 2.9 if v < 0.8 else 1.2 if v >= 2 else 1.9),
          top=lambda u, v: (col, 2.5 - (u + v) * 0.07 - (0.7 if (u - 6.4) ** 2 + (v - 6.4) ** 2 > 28 else 0)))
    return M


def beanbag(col='red'):
    """A bean bag one sinks into: a big slumped sack with a raised back."""
    F = _F()
    M = F.new(14, 12)
    M.dome(7, 1.5, 0, 9.5, 8.5, tex=lambda u, v: (col, 2.4 - (0.7 if int(u) % 9 == 0 else 0)))
    M.dome(7, 5, 0, 11, 6, tex=lambda u, v: (col, 2.2 - (0.7 if int(u) % 11 == 3 else 0) - (0.7 if v < 1.4 else 0)))
    return M


# ───────────────────────── armchairs ─────────────────────────
def armchair(col='red', style='arm', wood='wood'):
    """An armchair, 24 wide: 'arm' (soft: rolled arms, a loose seat and back cushion), 'wing' (a high buttoned back
    with wings, on turned legs), 'club' (the square leather chair of the lounges, buttoned back, wooden plinth).
    The upper back stands a pixel behind the lower one (it leans), the tops of arms and back are rounded off, the
    seat cushion comes forward of the arms."""
    F = _F()
    M = F.new(14, 12)
    x0, y0, w, d = -5, -2, 24, 15
    wing, club = style == 'wing', style == 'club'
    base = 4 if wing else 2 if club else 3
    if not club:
        for x in (x0 + 1, x0 + w - 3):
            for y in (y0 + 1, y0 + d - 3):
                M.box(x, y, 0, 2, 2, base, tex=Cc(wood, 1.7))
    else:
        M.box(x0 + 1, y0 + 1, 0, w - 2, d - 2, 2, tex=Cc(wood, 1.6))
    M.box(x0 + 1, y0 + 0.5, base, w - 2, d - 1.5, 4.5, tex=Cc(col, 1.5), front=skirt(col, 4.5, 1.8))
    sz = base + 4.5
    ce = lambda u, v: (col, 2.9 if v < 1 else 1.3 if v >= 2.2 else 2.0)
    M.box(x0 + 4.5, y0 + 3.5, sz, w - 9, d - 2.5, 3, tex=ce, top=cushion(col, w - 9, d - 2.5, 2.0, shade='tlr'))
    ah = 12.5 if wing else 13.5
    for k, x in enumerate((x0, x0 + w - 5)):
        def afront(u, v):
            if v < 1:
                return (col, 2.9)
            if club and abs(u - 2.5) < 0.6 and int(v) in (3, 6):
                return (col, 1.0)
            if not club and 1 <= u < 4 and 1 <= v < 4.5:
                return (col, 2.6)                                             # the roll of the arm, end on
            if not club and 4.5 <= v < 5.5:
                return (col, 1.3)
            return (col, 2.1 if u < 4 else 1.6)
        ap = panel(col, d - 2, ah - base, 2.3)
        M.box(x, y0 + 2, base, 5, d - 2, ah - base, tex=Cc(col, 1.9), front=afront, left=ap, right=ap, top=lambda u, v, k=k: (col, 1.5 if (u >= 4.2 if k == 0 else u < 0.8) else 2.2))
        M.box(x + (1 if k == 0 else 0), y0 + 2, ah, 4, d - 3, 1, tex=Cc(col, 2.1), front=Cc(col, 3.0), top=Cc(col, 2.5))       # rounded off
    bh = {'arm': 24, 'wing': 28, 'club': 21}[style]
    bw = w - 2
    zs = ah + 2                                                               # where the back starts to lean
    uh = bh - 1 - zs

    def bfront(u, v):
        if u < 4 or u >= bw - 4 or v < 1.5:
            return (col, 2.3 + (0.6 if v < 1 else 0))
        if club or wing:
            return tufted(col, bw - 8, 20, 2.5, 5, (3, 7))(u - 4, v - 1.5)
        return (col, 2.2)
    bside = panel(col, 3.5, uh, 2.3, 0)
    M.box(x0 + 1, y0 + 0.5, base, bw, 3.5, zs - base, tex=Cc(col, 1.9), front=Cc(col, 2.2), back=panel(col, bw, zs - base + 3, 2.6, 2, None if club else bw / 2.0), left=panel(col, 3.5, zs - base, 2.3), right=panel(col, 3.5, zs - base, 2.3))
    M.box(x0 + 1, y0 - 0.5, zs, bw, 3.5, uh, tex=Cc(col, 1.9), front=bfront, back=panel(col, bw, uh + 3, 2.6, 0, None if club else bw / 2.0), left=bside, right=bside, top=Cc(col, 2.2))
    M.box(x0 + 3, y0 - 0.5, bh - 1, bw - 4, 3.5, 1, tex=Cc(col, 2.0), front=Cc(col, 3.2), back=Cc(col, 2.9), top=Cc(col, 2.4))
    if style == 'arm':                                                        # the loose back cushion
        M.box(x0 + 5, y0 + 3, sz + 2.5, w - 10, 2, bh - sz - 6, tex=Cc(col, 1.8), front=cushion(col, w - 10, bh - sz - 6, 2.6, True), top=Cc(col, 2.5))
    if wing:
        for x in (x0, x0 + w - 3):
            M.box(x, y0 + 0.5, ah + 1, 3, 6, bh - ah - 3, tex=Cc(col, 2.0), front=lambda u, v: (col, 2.9 if v < 1 else 2.4), left=panel(col, 6, bh - ah - 3, 2.3, 0), right=panel(col, 6, bh - ah - 3, 2.3, 0), top=Cc(col, 2.4))
            M.box(x, y0 + 0.5, ah + 1, 3, 9, 4, tex=Cc(col, 2.0), front=Cc(col, 2.4), top=Cc(col, 2.4))
    return M


# ───────────────────────── sofas, benches ─────────────────────────
def sofa(col='red', style=0, seats=2):
    """A sofa: 46 wide for two (three cells), 62 for three (four cells), 15 deep, back up to 21.
    style 0: loose cushions, rolled arms. 1: buttoned all over, arms as high as the back. 2: a wooden frame with
    cushions and a throw of another colour over the right arm. 3: the plain square sofa of the campus lounges."""
    F = _F()
    W = 46 if seats == 2 else 62
    M = F.new(W, 12)
    y0, d = -2, 15
    aw = (5, 6, 4, 5)[style]
    sw = (W - 2 * aw) / float(seats)
    seams = [aw + sw * i for i in range(1, seats)]
    wood = 'wood'
    if style == 2:                                                            # the frame
        for x in (0, W - aw):
            M.box(x, y0 + 2, 0, aw, d - 2, 14, tex=Cc(wood, 2.0), front=F.framed(aw, 14, wood, 2.3, 1), left=F.framed(d - 2, 14, wood, 2.3, 2), right=F.framed(d - 2, 14, wood, 2.0, 2), top=Cc(wood, 2.4))
        M.box(0, y0, 0, W, 2.5, 21, tex=Cc(wood, 2.0), back=F.backboard(W, 21, wood, 2.2, 6), front=Cc(wood, 2.4), top=Cc(wood, 2.5))
        M.box(aw, y0 + 2, 3, W - 2 * aw, d - 2.5, 4, tex=Cc(wood, 1.8), front=lambda u, v: (wood, 2.6 if v < 1 else 2.1))
        for i in range(seats):
            x = aw + sw * i
            M.box(x + 0.3, y0 + 2.5, 10, sw - 0.6, 3, 10, tex=Cc(col, 1.9), front=cushion(col, sw - 0.6, 10, 2.6, True), top=Cc(col, 2.3))
            M.box(x + 0.3, y0 + 5, 7, sw - 0.6, d - 4.5, 3.2, tex=lambda u, v: (col, 2.9 if v < 1 else 1.3 if v >= 2.4 else 2.0), top=cushion(col, sw - 0.6, d - 4.5, 2.0, shade='t'))
        c2 = CLOTH[(CLOTH.index(col) + 4) % 8] if col in CLOTH else 'cream'
        th = lambda u, v: (c2, 2.2 + (0.6 if int(u + v / 2) % 3 == 0 else 0))

        def thf(u, v):
            if v >= 9 and int(u) % 2:
                return None
            return (c2, 2.5 + (0.6 if int(u + v / 2) % 3 == 0 else 0))
        M.box(W - aw - 1.5, y0 + 5, 5, aw + 2.2, 7, 9.7, tex=th, front=thf, right=thf, left=thf, top=th)
        return M
    if style == 3:
        M.box(1, y0 + 1, 0, W - 2, d - 2, 2, tex=Cc(wood, 1.6))
    else:
        xs = (1.5, W - 4) if style == 0 else (1.5, W / 2.0 - 1.2, W - 4)
        for x in xs:
            for y in (y0 + 1, y0 + d - 3):
                M.box(x, y, 0, 2.5, 2, 2, tex=Cc(wood, 1.7))
    M.box(0.5, y0, 2, W - 1, d - 0.5, 5, tex=Cc(col, 1.6), front=skirt(col, 5, 1.9))
    ah, bh = ((13, 20), (17.5, 17.5), None, (12, 17))[style]
    for k, x in enumerate((0, W - aw)):
        def afront(u, v):
            if v < 1:
                return (col, 2.9)
            if style == 1 and abs(u - aw / 2.0) < 0.6 and int(v) in (3, 6, 9):
                return (col, 1.0)
            if style == 0 and 1 <= u < aw - 1 and 1 <= v < 4.5:
                return (col, 2.6)                                             # the roll of the arm, end on
            if style == 0 and 4.5 <= v < 5.5:
                return (col, 1.3)
            return (col, 2.1 if u < aw - 1.5 else 1.6)
        ap = panel(col, d - 2, ah - 2, 2.3)
        M.box(x, y0 + 2, 2, aw, d - 2, ah - 2, tex=Cc(col, 1.9), front=afront, left=ap, right=ap, top=lambda u, v, k=k: (col, 1.5 if (u >= aw - 0.8 if k == 0 else u < 0.8) else 2.2))
        M.box(x + (1 if k == 0 else 0), y0 + 2, ah, aw - 1, d - 3, 1, tex=Cc(col, 2.1), front=Cc(col, 3.0), top=Cc(col, 2.5))       # rounded off

    pn = panel(col, W, bh - 2, 2.6)

    def rear(u, v):
        if style == 3 and int(u) % 10 in (5, 6) and int(v) in (7, 8):
            return (col, 1.1)
        if 3 <= v < bh - 7 and any(abs(u - (W - s)) < 0.6 for s in seams):
            return (col, 1.7)
        return pn(u, v)
    bf = tufted(col, W, bh - 2, 2.5, 6, (3, 7)) if style == 1 else Cc(col, 2.4)
    bs = panel(col, 4, bh - 2, 2.3)
    M.box(0, y0, 2, W, 4, bh - 2, tex=Cc(col, 1.9), front=bf, back=rear, left=bs, right=bs, top=Cc(col, 2.2))
    M.box(2, y0, bh, W - 4, 3.5, 1, tex=Cc(col, 2.0), front=Cc(col, 3.2), back=Cc(col, 2.9), top=Cc(col, 2.5))       # rounded off
    ce = lambda u, v: (col, 2.9 if v < 1 else 1.3 if v >= 2.4 else 2.0)
    if style == 1:
        tt = tufted(col, W - 2 * aw, d - 3.5, 2.0, 6, (4, 8))
        M.box(aw, y0 + 4, 7, W - 2 * aw, d - 3.5, 3, tex=ce, top=lambda u, v: (col, 1.2) if v < 2.2 or u < 2.2 or u >= W - 2 * aw - 2.2 else tt(u, v))
        return M
    for i in range(seats):
        x = aw + sw * i
        sh = 't' + ('l' if i == 0 else '') + ('r' if i == seats - 1 else '')
        if style == 0:
            M.box(x + 0.3, y0 + 3, 9.5, sw - 0.6, 3, 10, tex=Cc(col, 1.8), front=cushion(col, sw - 0.6, 10, 2.6, True), top=Cc(col, 2.5))
        else:
            M.box(x + 0.5, y0 + 3, 10, sw - 1, 2, 6, tex=Cc(col, 1.8), front=cushion(col, sw - 1, 6, 2.7), top=Cc(col, 2.5))
        M.box(x + 0.2, y0 + 5, 7, sw - 0.4, d - 4.5, 3.2, tex=ce, top=cushion(col, sw - 0.4, d - 4.5, 2.0, shade=sh))
    return M


def pew():
    """A church pew for three: a high panelled back with a hymn-book ledge behind; the ends are carved boards that
    step up from the arm to the back, with a rounded top."""
    F = _F()
    M = F.new(46, 12)
    y0, d = -1, 13

    def end(dd, hh):
        fr = F.framed(dd, hh, 'wood', 2.3, 1)

        def tex(u, v):
            if hh > 10 and (abs(u - dd / 2.0) < 1.6 and abs(v - 6) < 1.6) and not (abs(u - dd / 2.0) < 0.6 and abs(v - 6) < 0.6):
                return ('wood', 1.2)                                          # a carved quatrefoil
            return fr(u, v)
        return tex
    for x in (0, 43.5):
        M.box(x, y0, 0, 2.5, d, 12, tex=end(d, 12), top=Cc('wood', 2.6))
        M.box(x, y0, 12, 2.5, d - 1.5, 1, tex=Cc('wood', 2.2), top=Cc('wood', 2.7))
        M.box(x, y0, 13, 2.5, 7, 4, tex=Cc('wood', 2.2), top=Cc('wood', 2.6))
        M.box(x, y0, 17, 2.5, 4, 4, tex=Cc('wood', 2.2), top=Cc('wood', 2.6))
        M.box(x, y0 + 0.5, 21, 2.5, 3, 1, tex=Cc('wood', 2.2), top=Cc('wood', 2.7))

    def rear(u, v):
        if 9 <= v < 11:
            return ('wood', 3.0)                                              # the hymn-book ledge
        if 5 <= v < 9 and int(u) % 11 in (3, 4, 5):
            return (('red', 'blue', 'teal')[int(u) // 11 % 3], 2.6 if v > 5.9 else 3.2)
        return F.framed(46, 21, 'wood', 2.2, 2, F.vl('wood', 2.1, 6))(u, v)

    def fr(u, v):
        if v >= 12:
            return ('wood', 1.5)
        if v < 2:
            return ('wood', 2.9)
        return ('wood', 2.6 - (0.6 if int(u) % 7 == 0 else 0))
    M.box(2, y0, 0, 42, 2.5, 21, tex=Cc('wood', 2.3), front=fr, back=rear, top=Cc('wood', 2.6))
    M.box(2, y0 + 2, 8, 42, d - 2, 2, tex=Cc('wood', 2.0), top=lambda u, v: ('wood', 1.4) if v < 2 else ('wood', 2.2 - (0.6 if int(v) % 4 == 3 else 0)), front=lambda u, v: ('wood', 2.8 if v < 1 else 2.0))
    M.box(22, y0 + 3, 0, 2, d - 4, 8, tex=Cc('wood', 1.7))
    return M


def bench(wood='plank'):
    """A plain bench for two, without a back: 32 wide, 10 high."""
    F = _F()
    M = F.new(30, 12)
    for x in (2, 26):
        M.box(x, 2, 0, 3, 9, 8, tex=Cc('wood', 1.9))
    M.box(5, 5.5, 3, 21, 2, 1.5, tex=Cc('wood', 1.6))
    M.box(-1, 0, 8, 32, 12, 2, tex=Cc(wood, 2.2), top=lambda u, v: (wood, 2.3 - (0.5 if int(v) % 4 == 3 else 0) - (0.4 if u >= 30 else 0)), front=lambda u, v: (wood, 2.8 if v < 1 else 2.2))
    return M


# ───────────────────────── tables ─────────────────────────
def _frame(M, x, y, w, d, z, wood='wood', leg=3, apron=3):
    """Four legs and an apron under a top at z."""
    for xx in (x, x + w - leg):
        for yy in (y, y + d - leg):
            M.box(xx, yy, 0, leg, leg, z - 1, tex=Cc(wood, 1.9))
    M.box(x + 1, y + 1, z - apron, w - 2, d - 2, apron, tex=Cc(wood, 1.6))


def _plate(M, x, y, z, r=3.2, food=None, cutlery='x'):
    """A place laid: a plate with a rim (and something on it), a fork and a knife beside it (along x or y)."""
    M.cyl(x, y, z, r, 0.6, tex=Cc('white', 1.4), top=lambda u, v: ('white', 2.6) if (u - r) ** 2 + (v - r) ** 2 >= (r - 1.1) ** 2 else ('white', 1.5))
    if food:
        M.dome(x, y, z + 0.5, r - 1.6, 1.4, tex=Cc(food, 2.4))
    st = Cc('slate', 3.4)
    if cutlery == 'x':
        M.box(x - r - 1.6, y - 2, z, 0.9, 4, 0.3, tex=st)
        M.box(x + r + 0.8, y - 2, z, 0.9, 4, 0.3, tex=st)
    elif cutlery == 'y':
        M.box(x - 2, y - r - 1.6, z, 4, 0.9, 0.3, tex=st)
        M.box(x - 2, y + r + 0.8, z, 4, 0.9, 0.3, tex=st)


def _cup(M, x, y, z, col='white'):
    M.cyl(x, y, z, 2.3, 0.4, tex=Cc('white', 1.5), top=Cc('white', 2.3))
    M.cyl(x, y, z + 0.4, 1.5, 1.8, tex=lambda u, v: (col, 2.9 if v < 0.7 else 2.2), top=Cc('dirt', 0.8))


def _jug(M, x, y, z, col='blue'):
    M.cyl(x, y, z, 2.2, 4, tex=lambda u, v: (col, 2.9 if int(u) % 7 < 2 else 2.2) if not 1.5 <= v < 2.5 else ('white', 2.4), top=Cc(col, 0.8))
    M.cyl(x, y, z + 4, 1.6, 1.2, tex=Cc(col, 2.6), top=Cc('dark', 2.4))
    M.box(x + 2, y - 0.6, z + 1.5, 1.4, 1.2, 2.6, tex=Cc(col, 2.0))


def _candle(M, x, y, z):
    M.cyl(x, y, z, 1.8, 1, tex=Cc('gold', 2.2), top=Cc('gold', 2.6))
    M.box(x - 0.8, y - 0.8, z + 1, 1.6, 1.6, 5.5, tex=Cc('white', 2.4), top=Cc('dark', 2.6))


def _plant(M, x, y, z, pot='tile', leaf='leaf', r=3.5):
    M.cyl(x, y, z, r * 0.7, 3.5, tex=lambda u, v: (pot, 2.7 if v < 1 else 2.1), top=Cc('dirt', 0.8))
    M.dome(x, y, z + 3, r, r * 1.4, tex=lambda u, v: (leaf, 2.2 + (0.9 if (int(u * 1.3) + int(v * 1.7)) % 4 == 0 else -0.5 if (int(u) + int(v * 2)) % 5 == 0 else 0)))


def _bowl(M, x, y, z):
    M.cyl(x, y, z, 3.6, 1.6, tex=Cc('white', 2.3), top=Cc('white', 1.6))
    for dx, dy, c in ((-1.4, 0.3, 'orange'), (1.3, -0.3, 'red'), (0.2, 1.2, 'leaf')):
        M.dome(x + dx, y + dy, z + 1.2, 1.7, 1.9, tex=Cc(c, 2.4))


DUELTOP = ('red', 'blue', 'teal')


def table(wood='plank', top=None, load=None):
    """The work and dining table on two cells: 34 x 15, top at 15. load: None, 'duel' (the card mat of the duel
    tables), 'cards' (the card table: a mat, three cards, a desk lamp and a pencil)."""
    F = _F()
    M = F.new(30, 12)
    x0, y0, w, d = -2, -2, 34, 15
    _frame(M, x0 + 2, y0 + 1.5, w - 4, d - 3, 13)
    tt = top or boards(wood, 2.3, 5, 0.5, 'v')
    if load == 'duel':
        def tt(u, v):
            u, v = int(u), int(v)
            if 3 <= u < 31 and 3 <= v < 12:
                if u in (3, 30) or v in (3, 11):
                    return ('gold', 1.8)
                for i in range(3):
                    cx = 6 + i * 6
                    if cx <= u < cx + 4 and 4 <= v < 11:
                        return (DUELTOP[i], 1.6) if (1 <= u - cx < 3 and 6 <= v < 9) else ('white', 2.6)
                if 24 <= u < 29 and 4 <= v < 11:
                    return ('blue', 0.6 if u in (24, 28) or v in (4, 10) else 1.6)
                return ('teal', 1.6)
            return (wood, 2.3 - (0.5 if v % 5 == 4 else 0))
    elif load == 'cards':
        def tt(u, v):
            if 2 <= u < 23 and 2 <= v < 13:
                for i, c in enumerate(('red', 'blue', 'blue')):
                    xa = 4 + i * 6
                    if xa <= u < xa + 5 and 3.5 <= v < 11.5:
                        return ('gold', 1.6) if (u - xa < 1 or u - xa >= 4 or v < 4.5 or v >= 10.5) else (c, 2.2)
                return ('white', 2.7 - (0.9 if (u < 3 or u >= 22 or v < 3 or v >= 12) else 0))
            return (wood, 2.4 - (0.5 if int(u) % 7 == 0 else 0))
    M.box(x0, y0, 13, w, d, 2, tex=Cc(wood, 2.2), top=tt, front=lambda u, v: (wood, 2.9 if v < 1 else 2.2))
    if load == 'cards':
        M.cyl(x0 + 29, y0 + 4, 15, 2, 1, tex=Cc('slate', 2.0), top=Cc('slate', 2.5))
        M.cyl(x0 + 29, y0 + 4, 16, 1, 8, tex=Cc('slate', 2.6))
        M.box(x0 + 24, y0 + 3.2, 23.5, 6, 1.6, 1, tex=Cc('slate', 2.4))
        M.box(x0 + 22, y0 + 2.5, 21, 4.5, 4, 3, tex=Cc('gold', 2.6), top=Cc('gold', 2.0))
        M.box(x0 + 25, y0 + 10, 15, 4, 1.2, 0.8, tex=Cc('yellow', 2.4))
    return M


def round_table(wood='wood', load='fruit'):
    """A round table, 30 across on one pedestal; it hangs over to the back and to the front, so chairs on all four
    sides stand with their seats under its rim. load: 'fruit' (a lace doily, a bowl of fruit), 'cafe' (a cloth, a
    small vase), None."""
    F = _F()
    M = F.new(30, 12)
    cx, cy, r = 15, 6, 15
    M.box(cx - 7, cy - 1.5, 0, 14, 3, 1.6, tex=Cc(wood, 1.7), top=Cc(wood, 2.1))
    M.box(cx - 1.5, cy - 7, 0, 3, 13, 1.6, tex=Cc(wood, 1.7), top=Cc(wood, 2.1))
    M.cyl(cx, cy, 1.6, 2.6, 10.4, tex=lambda u, v: (wood, 2.6 if int(u) % 6 < 2 else 2.0))
    M.cyl(cx, cy, 11, 6, 1.5, tex=Cc(wood, 1.6))

    def top(u, v):
        dd = (u - r) ** 2 + (v - r) ** 2
        if load == 'cafe':
            if dd < 81:
                return ('white', 2.4 - (0.5 if 64 <= dd else 0)) if dd >= 6 else ('red', 2.0)
        elif load == 'fruit' and dd < 36:
            return ('white', 2.4 if (int(u) + int(v)) % 2 else 1.9)
        return (wood, 2.3 - (0.5 if int(v) % 6 == 2 else 0) + (0.3 if (int(u) // 7) % 2 else 0) - (0.5 if dd > (r - 1.5) ** 2 else 0))
    M.cyl(cx, cy, 12.5, r, 2.5, tex=lambda u, v: (wood, 2.8 if v < 1 else 2.1), top=top)
    if load == 'fruit':
        _bowl(M, cx, cy - 1, 15)
        _cup(M, cx - 8, cy + 6, 15, 'blue')
        _cup(M, cx + 8, cy - 7, 15, 'blue')
    elif load == 'cafe':
        M.cyl(cx, cy - 1, 15, 1.5, 3, tex=Cc('blue', 2.4), top=Cc('blue', 1.6))
        M.dome(cx, cy - 1, 17.5, 2.2, 2.6, tex=lambda u, v: ('red', 2.6) if int(u) % 3 else ('leaf', 2.2))
        _cup(M, cx - 5.5, cy + 3, 15)
        _cup(M, cx + 5.5, cy - 4, 15)
        M.box(cx + 1.5, cy + 3.5, 15, 4, 3, 0.4, tex=Cc('cream', 2.4), top=lambda u, v: ('slate', 2.6) if int(v) == 1 and 0.5 < u < 3.5 else ('cream', 2.6))
    return M


def cloth_table(col='red'):
    """A table for two under a checked cloth that hangs down on all sides; a bowl of fruit."""
    F = _F()
    M = F.new(30, 12)
    x0, y0, w, d = -1, -2, 32, 16
    for xx in (x0 + 2, x0 + w - 4.5):
        for yy in (y0 + 2, y0 + d - 4.5):
            M.box(xx, yy, 0, 2.5, 2.5, 9, tex=Cc('plank', 1.8))
    side = checker(col, 2.6, 3, 8)
    M.box(x0, y0, 7, w, d, 8, tex=side, top=checker(col, 2.1, 3))
    _bowl(M, x0 + w / 2.0, y0 + d / 2.0 - 1, 15)
    _plate(M, x0 + 6, y0 + d / 2.0 + 1, 15, 3, None, 'y')
    _plate(M, x0 + w - 6, y0 + d / 2.0 + 1, 15, 3, None, 'y')
    return M


def long_table(wood='wood', load='plates'):
    """The long dining table on three cells: 48 x 18, top at 15, a stretcher between its trestle ends.
    load: 'plates' (three places laid), 'runner' (a blue runner and a potted plant), 'bread' (candles, a loaf)."""
    F = _F()
    M = F.new(46, 12)
    x0, y0, w, d = -1, -3, 48, 18
    for xx in (x0 + 3, x0 + w - 6):
        M.box(xx, y0 + 2, 0, 3, d - 4, 1.5, tex=Cc(wood, 1.7), top=Cc(wood, 2.0))
        M.box(xx, y0 + d / 2.0 - 2.5, 1.5, 3, 5, 11.5, tex=Cc(wood, 1.9))
    M.box(x0 + 6, y0 + d / 2.0 - 1, 5, w - 12, 2, 2, tex=Cc(wood, 1.6), top=Cc(wood, 2.0))
    M.box(x0 + 2, y0 + 2, 11, w - 4, d - 4, 2, tex=Cc(wood, 1.6))

    def top(u, v):
        if load == 'runner' and 5 <= v < 13 and 4 <= u < w - 4:
            return ('blue', 2.3 if v < 6 or v >= 12 else 1.5 if int(u) % 8 < 2 else 1.9)
        return (wood, 2.3 - (0.5 if int(v) % 6 == 5 else 0) - (0.4 if int(u) in (12, 24, 36) else 0))
    M.box(x0, y0, 13, w, d, 2, tex=Cc(wood, 2.2), top=top, front=lambda u, v: (wood, 2.9 if v < 1 else 2.2))
    cy = y0 + d / 2.0
    if load == 'plates':
        for i, xx in enumerate((x0 + 9, x0 + 24, x0 + 39)):
            _plate(M, xx, cy + 4.6, 15, 3, ('leaf', None, 'orange')[i])
            _plate(M, xx, cy - 4.6, 15, 3, (None, 'tile', None)[i])
        _jug(M, x0 + 16.5, cy, 15, 'blue')
        _cup(M, x0 + 31.5, cy + 0.5, 15)
    elif load == 'runner':
        _plant(M, x0 + 24, cy, 15, 'white', 'leaf', 4)
        _cup(M, x0 + 9, cy + 5, 15)
        _cup(M, x0 + 39, cy - 5, 15)
        M.box(x0 + 33, cy + 3.4, 15, 6, 4, 0.8, tex=Cc('red', 2.0), top=lambda u, v: ('white', 2.4) if u >= 5 else ('red', 2.2))       # a book
    else:
        _candle(M, x0 + 8, cy - 1, 15)
        _candle(M, x0 + 40, cy - 1, 15)
        M.box(x0 + 17, cy - 4, 15, 14, 7, 0.8, tex=Cc('plank', 2.0), top=Cc('plank', 2.4))
        M.dome(x0 + 23, cy - 0.5, 15.8, 4.5, 3.2, tex=lambda u, v: ('sand', 1.4 if int(u) % 5 == 0 else 2.2))
        M.box(x0 + 28, cy - 0.2, 15.8, 2.5, 0.8, 0.3, tex=Cc('slate', 3.4))                    # the bread knife
        _jug(M, x0 + 13, cy + 5, 15, 'tile')
        _cup(M, x0 + 34, cy + 5, 15)
        _cup(M, x0 + 20, cy + 6, 15)
    return M


def side_table(wood='wood', col=None):
    """A small table by a chair: a potted plant on it (col = the pot) or a doily and a cup."""
    F = _F()
    M = F.new(14, 12)
    _frame(M, 0.5, 1, 13, 10, 11, wood, 2, 2)
    M.box(1.5, 2, 4, 11, 8, 1, tex=Cc(wood, 1.7), top=Cc(wood, 2.0))
    M.box(-1, 0, 11, 16, 12, 1.6, tex=Cc(wood, 2.2), top=boards(wood, 2.3, 4, 0.4, 'v'), front=lambda u, v: (wood, 2.9 if v < 1 else 2.2))
    if col:
        _plant(M, 7, 6, 12.6, col, 'leaf', 4)
    else:
        M.box(0.5, 2, 12.6, 7, 5, 0.9, tex=Cc('white', 1.8), top=lambda u, v: ('red', 2.2) if u < 6 else ('white', 2.4))       # a book
        _cup(M, 11, 8, 12.6, 'blue')
    return M


def chess_table():
    """A game table: an inlaid board, a few pieces."""
    F = _F()
    M = F.new(14, 12)
    _frame(M, 0.5, 0.5, 13, 11, 12, 'wood', 2, 2)

    def top(u, v):
        if 2 <= u < 14 and 1 <= v < 13:
            return ('white', 2.4) if (int(u - 2) // 2 + int(v - 1) // 2) % 2 else ('dark', 2.2)
        return ('wood', 2.4)
    M.box(-1, -1, 12, 16, 14, 1.6, tex=Cc('wood', 2.2), top=top, front=lambda u, v: ('wood', 2.9 if v < 1 else 2.2))
    for x, y, c, h in ((3, 2, 'dark', 3), (9, 4, 'dark', 2.2), (5, 9, 'white', 2.2), (11, 10, 'white', 3)):
        M.box(x, y, 13.6, 1.6, 1.6, h, tex=Cc(c, 2.6 if c == 'white' else 3.0), top=Cc(c, 2.8))
    return M


def teacher_desk():
    """The teacher's desk, 34 wide: two pedestals of drawers and a knee hole on the side one sits at (the front), a
    panelled back; on it papers, an apple, an inkwell, the bell and a pointer."""
    F = _F()
    M = F.new(30, 12)
    x0, y0, w, d = -2, -1, 34, 14

    def drawers(u, v):
        if u < 1 or u >= 10 or v < 1 or int(v) % 4 == 0:
            return ('wood', 1.5)
        if 4.5 <= u < 6.5 and int(v) % 4 == 2:
            return ('gold', 2.6)
        return ('wood', 2.5)
    for xx in (x0 + 1, x0 + w - 12):
        M.box(xx, y0 + 1, 0, 11, d - 2, 13, tex=Cc('wood', 2.0), front=drawers, left=F.framed(d - 2, 13, 'wood', 2.5, 2), right=F.framed(d - 2, 13, 'wood', 2.5, 2))
    M.box(x0 + 12, y0 + 1, 0, w - 24, 1.5, 13, tex=Cc('wood', 1.7))
    M.box(x0 + 1, y0 + 0.4, 0, w - 2, 1.5, 13, tex=Cc('wood', 2.0), back=F.framed(w - 2, 13, 'wood', 2.6, 2, F.vl('wood', 2.5, 7)))
    M.box(x0, y0, 13, w, d, 2, tex=Cc('wood', 2.2), top=boards('wood', 2.2, 5, 0.4, 'v'), front=lambda u, v: ('wood', 2.9 if v < 1 else 2.2))
    M.box(x0 + 4, y0 + 4, 15, 9, 7, 0.6, tex=Cc('white', 2.0), top=lambda u, v: ('slate', 2.6) if int(v) % 2 and 1.5 < u < 7.5 else ('white', 2.5))
    M.dome(x0 + 24, y0 + 6, 15, 2.2, 3.2, tex=Cc('red', 2.4))
    M.box(x0 + 23.6, y0 + 5.6, 18, 0.9, 0.9, 1.2, tex=Cc('wood', 2.0), top=Cc('leaf', 2.4))
    M.box(x0 + 17, y0 + 3, 15, 3, 3, 2, tex=Cc('dark', 2.6), top=Cc('glass', 1.0))
    M.dome(x0 + 29.5, y0 + 9, 15, 2.2, 2.4, tex=Cc('gold', 2.4))
    M.box(x0 + 14, y0 + 10.5, 15, 9, 1, 0.8, tex=Cc('wood', 2.4))
    return M


def school_desk():
    """A pupil's desk with its bench, on iron frames: a sloping lid with a pencil groove, an inkwell and an exercise
    book; the bench is on the front side (the pupil looks north)."""
    F = _F()
    M = F.new(14, 12)
    x0, w = -2, 18
    for xx in (x0 + 1, x0 + w - 3):
        M.box(xx, -6, 0, 2, 18, 1.4, tex=Cc('slate', 1.4), top=Cc('slate', 2.0))            # one cast-iron skid under desk and bench
        M.box(xx, -3, 1.4, 2, 2, 10, tex=Cc('slate', 1.7))
        M.box(xx, -5, 6, 2, 6, 1.2, tex=Cc('slate', 1.5))
        M.box(xx, 8, 1.4, 2, 2, 6, tex=Cc('slate', 1.7))
        M.box(xx, 3, 3.5, 2, 5, 1.2, tex=Cc('slate', 1.5))
    M.box(x0 + 1, -6, 8, w - 2, 9.5, 3.5, tex=Cc('plank', 1.9), front=lambda u, v: ('plank', 2.4) if v < 1 else ('dark', 2.2) if 1 <= u < w - 3 else ('plank', 2.0))

    def lid(u, v):
        if v < 2.2:
            return ('plank', 1.7) if 3 <= u < w - 5 and v >= 1 else ('dark', 1.8) if abs(u - (w - 3.5)) < 1 and v < 2 else ('plank', 2.4)
        if 3 <= u < 10 and 3.5 <= v < 9:
            return ('slate', 2.4) if int(v) % 2 == 0 and 4 < u < 9 else ('white', 2.3)
        if 11 <= u < 16 and abs(v - 5) < 0.6:
            return ('yellow', 2.2) if u < 15 else ('pink', 2.2)
        return ('plank', 2.4 - (0.5 if int(v) % 4 == 1 else 0))
    M.shed(x0, -7, 11.5, w, 11, 2, tex=lid, side=Cc('plank', 2.0))
    be = lambda u, v: ('plank', 2.9 if v < 0.8 else 1.6)
    M.box(x0 + 1, 6.5, 7.2, w - 2, 5.5, 2, tex=be, top=boards('plank', 2.3, 3, 0.5, 'v'))
    return M


def sewing_table():
    """A treadle sewing machine: a wooden top on cast-iron sides, the black machine with its wheel, a length of cloth."""
    F = _F()
    M = F.new(14, 12)
    x0, w = -2, 18
    iron = lambda u, v: ('slate', 1.8) if u < 1.5 or u >= 8.5 or v < 1.2 or v >= 9.8 or abs(u - v * 0.9) < 0.8 or abs((10 - u) - v * 0.9) < 0.8 else None     # a cast-iron side: a frame and a cross
    for xx in (x0 + 0.5, x0 + w - 2):
        M.box(xx, 1, 0, 1.5, 10, 11, tex=Cc('slate', 1.4), left=iron, right=iron)
    M.box(x0 + 2, 5, 1, w - 4, 6, 1, tex=Cc('slate', 1.6), top=lambda u, v: ('slate', 2.0 if (int(u) + int(v)) % 3 else 1.2))     # the treadle
    M.cyl(x0 + w - 4, 3, 2.5, 3.2, 1.2, tex=Cc('slate', 1.4))
    M.box(x0, 0, 11, w, 12, 2, tex=Cc('wood', 2.2), top=boards('wood', 2.3, 4, 0.4, 'v'), front=lambda u, v: ('gold', 2.4) if 7 <= u < 11 and v >= 1 else ('wood', 2.9 if v < 1 else 2.2))
    M.box(x0 + 3, 2, 13, 12, 4, 1.4, tex=Cc('dark', 2.6), top=Cc('dark', 3.0))
    M.box(x0 + 11, 2, 14.4, 4, 4, 6.5, tex=Cc('dark', 2.6), front=lambda u, v: ('gold', 2.4) if int(v) == 3 and 1 <= u < 3 else ('dark', 2.8), top=Cc('dark', 3.0))
    M.box(x0 + 3, 2.5, 18, 9, 3, 2.9, tex=Cc('dark', 2.6), front=lambda u, v: ('gold', 2.2) if int(v) == 1 and int(u) % 2 else ('dark', 2.8), top=Cc('dark', 3.0))
    M.box(x0 + 3, 2.5, 14.4, 2.5, 3, 3.6, tex=Cc('dark', 2.6), front=lambda u, v: ('slate', 3.0) if u >= 1 and v >= 2 else ('dark', 2.8))
    wh = lambda u, v: None if (u - 2.5) ** 2 + (v - 2.5) ** 2 > 7.5 else ('gold', 2.4) if (u - 2.5) ** 2 + (v - 2.5) ** 2 < 1 else ('slate', 3.2)
    M.box(x0 + 15.5, 1.5, 14.6, 1.2, 5, 5, tex=Cc('slate', 2.8), left=wh, right=wh)             # the hand wheel
    M.box(x0 + 1, 6.5, 13, 9, 5.5, 0.6, tex=Cc('red', 2.0), top=lambda u, v: ('red', 2.3 - (0.6 if int(u) % 4 == 3 else 0)), front=Cc('red', 2.6))
    M.box(x0 + 1, 11.6, 9.5, 7, 0.6, 3.6, tex=Cc('red', 1.8), front=lambda u, v: None if v >= 2.6 and int(u) % 3 == 0 else ('red', 2.6 - (0.6 if int(u) % 4 == 3 else 0)))
    return M


# ───────────────────────── catalogue ─────────────────────────
LIGHT = (0.45, -0.25)                                        # the afternoon light of m3 (rooms use the afternoon sheet)
D4, D8, D1, D2 = (0, 2, 4, 6), tuple(range(8)), (0,), (0, 6)
SIDE = {0: 's', 1: 'sw', 2: 'w', 3: 'nw', 4: 'n', 5: 'ne', 6: 'e', 7: 'se'}
_ROT = 'swne'                                                # the model's front, turned k quarter turns clockwise


def _catalogue():
    """-> [(family, base name, model factory, footprint in direction 0, directions, use ('f' front, 'fb' front and
    back, '*' every side), {direction: old name} or [old names] replaced by the south-facing sprite, old footprint)]"""
    L = []
    old8 = lambda name: {k: name if k == 0 else '%s_%s' % (name, SIDE[k]) for k in D8}
    A = lambda *a: L.append(a)
    # chairs
    A('chair', 'i_ychair', lambda: chair('plank', None, 'slat', False, 'wood'), (0, 0), D8, 'f', old8('i_chair'), (0, 0))
    for i, c in enumerate(CLOTH):
        A('chair', 'i_ychair_' + c, lambda c=c, i=i: chair(WOODS[i % 3], c, 'pad'), (1, 1), D4, 'f', ['i_xchair_' + c], (1, 1))
    for w_ in WOODS:
        A('rocker', 'i_yrocker_' + w_, lambda w_=w_: chair(w_, 'red' if w_ == 'wood' else 'blue', 'spindle', True), (1, 1), D4, 'f', ['i_xrocker_' + w_], (1, 1))
        A('stool', 'i_ystool_' + w_, lambda w_=w_: stool(w_), (1, 1), D1, '*', ['i_xstool_' + w_], (1, 1))
    A('barstool', 'i_ybarstool', lambda: barstool('red'), (0, 0), D1, '*', ['i_stool'], (0, 0))
    for c in CLOTH[:5]:
        A('beanbag', 'i_ybean_' + c, lambda c=c: beanbag(c), (1, 1), D1, 'f', ['i_xbean_' + c], (1, 1))
    # armchairs
    for c in CLOTH:
        A('armchair', 'i_yarm_' + c, lambda c=c: armchair(c, 'arm'), (1, 1), D4, 'f', ['i_xarm_' + c], (1, 1))
    for c in ('red', 'leaf', 'purple', 'slate'):
        A('armchair', 'i_ywing_' + c, lambda c=c: armchair(c, 'wing'), (1, 1), D4, 'f', ['i_xwing_' + c], (1, 1))
    for c in ('red', 'blue'):
        A('club', 'i_yclub_' + c, lambda c=c: armchair(c, 'club'), (1, 1), D8, 'f', old8('i_armchair_' + c), (1, 1))
    # sofas
    for st in range(3):
        for c in (CLOTH[:6] if st else CLOTH):
            A('sofa', 'i_ysofa%d_%s' % (st, c), lambda c=c, st=st: sofa(c, st), (3, 1), D4, 'f', ['i_xsofa%d_%s' % (st, c)], (2, 1))
    for c in ('blue', 'red', 'teal'):
        A('sofa_old', 'i_ysofa_' + c, lambda c=c: sofa(c, 3), (3, 1), D8, 'f', old8('i_sofa_' + c), (3, 1))
    for c in CLOTH:
        A('sofa3', 'i_ysofa3_' + c, lambda c=c: sofa(c, 0, 3), (4, 1), D4, 'f', [], None)
    A('pew', 'i_ypew', pew, (3, 1), D8, 'f', old8('i_pew'), (3, 1))
    A('bench', 'i_ybench', bench, (2, 1), D8, 'fb', old8('i_bench_in'), (2, 1))
    # tables
    A('table', 'i_ytable', lambda: table('plank'), (2, 1), D8, '*', old8('i_table'), (2, 1))
    A('duel', 'i_yduel', lambda: table('plank', None, 'duel'), (2, 1), D8, 'fb', old8('i_duel'), (2, 1))
    A('cardtable', 'i_ycardtable', lambda: table('wood', None, 'cards'), (2, 1), D8, 'f', old8('i_cardtable'), (2, 1))
    A('tround', 'i_yround_cafe', lambda: round_table('plank', 'cafe'), (2, 1), D1, '*', ['i_roundtable'], (2, 1))
    for w_ in WOODS:
        A('tround', 'i_yround_' + w_, lambda w_=w_: round_table(w_, 'fruit'), (2, 1), D1, '*', ['i_xround_' + w_], (2, 1))
        A('tlong', 'i_ylong_' + w_, lambda w_=w_: long_table(w_, ('plates', 'runner', 'bread')[WOODS.index(w_)]), (3, 1), D2, '*', ['i_xlong_' + w_], (3, 1))
    for c in CLOTH[:5]:
        A('tcloth', 'i_ycloth_' + c, lambda c=c: cloth_table(c), (2, 1), D2, '*', ['i_xcloth_' + c], (2, 1))
    for i, c in enumerate(CLOTH):
        A('tside', 'i_yside_' + c, lambda c=c, i=i: side_table(WOODS[i % 3], c if i % 2 else None), (1, 1), D1, '*', ['i_xside_' + c], (1, 1))
    A('tgame', 'i_ychess', chess_table, (1, 1), D1, 'fb', ['i_xchess'], (1, 1))
    A('study_teacher', 'i_yteacher', teacher_desk, (2, 1), D4, 'f', ['i_xteacher'], (2, 1))
    A('study_schooldesk', 'i_yschooldesk', school_desk, (1, 1), D4, 'f', ['i_xschooldesk'], (1, 1))
    A('craft_sewing', 'i_ysewing', sewing_table, (1, 1), D4, 'f', ['i_xsewing'], (1, 1))
    return L


_UNFLAGGED_FAM = ('beanbag', 'tside', 'tgame')               # no target size in the audit; redrawn so the room is of one make
_UNFLAGGED_OLD = ('i_pew', 'i_sofa_blue', 'i_sofa_red', 'i_sofa_teal', 'i_bench_in', 'i_bench_in_n', 'i_duel')   # these fitted; their turned views did not


def _fill():
    """Fills the tables that need no rendering (REPLACE, FOOT, USE, GROWN, CAT)."""
    if FOOT:
        return
    for fam, base, fn, foot, dirs, use, old, ofoot in _catalogue():
        CAT.setdefault(fam, []).append(base)
        for k in dirs:
            nm = base if k == 0 else '%s_%s' % (base, SIDE[k])
            if k % 2 == 0:
                FOOT[nm] = foot if k % 4 == 0 else (foot[1], foot[0])
                q = k // 2
                USE[nm] = ''.join(sorted(_ROT[(_ROT.index(s) + q) % 4] for s in {'f': 's', 'fb': 'sn', '*': 'nesw'}[use]))
            else:
                FOOT[nm] = None                                               # slanted: set from the model by sprites()
                USE[nm] = SIDE[k] if use == 'f' else '*'
            if isinstance(old, dict) and k in old:
                REPLACE[old[k]] = nm
                if fam in _UNFLAGGED_FAM or old[k] in _UNFLAGGED_OLD:
                    UNFLAGGED.add(old[k])
            elif k == 0:
                for o in old:
                    REPLACE[o] = nm
                    if fam in _UNFLAGGED_FAM:
                        UNFLAGGED.add(o)
            if ofoot and ofoot != foot and k % 2 == 0:
                GROWN[nm] = (ofoot, foot) if k % 4 == 0 else ((ofoot[1], ofoot[0]), (foot[1], foot[0]))
    REPLACE['duel_table'] = 'i_yduel'                        # the open-air duel table where it stands in a room
    INDOOR_ONLY.add('duel_table')


_fill()


# ───────────────────────── sprites ─────────────────────────
def _model(M, k=0):
    """A model as a sprite, as w5_salon._model: no shadow on the ground (indoors), cut to what is drawn, evenly on
    both sides, so the footprint stays under its middle; glowing ramp tones swapped for their stand-ins."""
    import m3
    light = m3.LIGHT
    m3.LIGHT = LIGHT                                         # the canvas (and with it the dither raster) must not depend on the time of day
    try:
        im, foot = M.render(k)
    finally:
        m3.LIGHT = light
    px = im.im.load()
    for y in range(im.h):
        for x in range(im.w):
            c = px[x, y]
            if c == m3.SHADOW:
                px[x, y] = (0, 0, 0, 0)
            elif c[3] and c[:3] in SWAP:
                px[x, y] = SWAP[c[:3]] + (255,)
    bb = im.im.getchannel('A').getbbox()
    cut = min(bb[0], im.w - bb[2])
    out = Img(im.w - 2 * cut, im.h - bb[1])
    out.im.paste(im.im.crop((cut, bb[1], im.w - cut, im.h)), (0, 0))
    out.px = out.im.load()
    return out, foot


def _pieces(only=None):
    """-> [(name, image, footprint, flat)]"""
    import m3
    out = []
    for fam, base, fn, foot, dirs, use, old, ofoot in _catalogue():
        if only and base not in only:
            continue
        M = fn()
        for k in dirs:
            nm = base if k == 0 else '%s_%s' % (base, SIDE[k])
            im, mfoot = _model(M, k)
            if FOOT[nm] is None:
                FOOT[nm] = (0, 0) if foot == (0, 0) else mfoot
            if k:
                EXTRA[nm] = {'poly': m3.foot_poly(M, k), 'dir': k, 'base': base}
            out.append((nm, im, FOOT[nm], False))
    return out


def sprites(only=None):
    """All sprites of this group: {name: {'im', 'foot', 'flat', 'door', 'ax'}} (the make of w5_salon._sprites)."""
    S = {}
    for name, im, foot, flat in _pieces(only):
        S[name] = {'im': im, 'foot': foot, 'flat': flat, 'door': False, 'ax': im.w // 2}
        NAMES.add(name)
    return S


def extend(sheet, meta_):
    """Packs this group below everything older (as w5_salon.extend does for the fifth group). The turned sprites are
    entered in m3.EXTRA; a slanted one gets its vx/vd in the meta row as objects._atlas0 writes them."""
    import m3
    from PIL import Image
    here = os.path.dirname(os.path.abspath(__file__))
    hk = hashlib.md5()
    for f in SOURCES:
        hk.update(f.encode()); hk.update(open(os.path.join(here, f), 'rb').read())
    key = hk.hexdigest()
    cdir = os.environ.get('MAPGEN_CACHE') or os.path.join(tempfile.gettempdir(), 'pa-mapgen-cache')
    cf = os.path.join(cdir, 'atlas6s_cache_%d.pkl' % m3.PHASE)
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
        c = {'key': key, 'extra': dict(EXTRA), 'sp': [(n, s['im'].w, s['im'].h, s['im'].im.tobytes(), s['foot'], s['flat'], s['door'], s['ax']) for n, s in S.items()]}
        os.makedirs(cdir, exist_ok=True)
        pickle.dump(c, open(cf, 'wb'))
    EXTRA.update(c['extra'])
    m3.EXTRA.update(c['extra'])
    W = sheet.w
    x = rowh = 0
    y = sheet.h
    pos = {}
    for n, w, h, data, foot, flat, door, ax in sorted(c['sp'], key=lambda s: (-s[2], s[0])):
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
    for n, w, h, data, foot, flat, door, ax in c['sp']:
        out.im.paste(Image.frombytes('RGBA', (w, h), data), pos[n])
        e = c['extra'].get(n)
        vx = vd = None
        if e and e['dir'] % 2:
            vx = int(round(max(e['poly'], key=lambda p: p[1])[0]))
            vd = int(round(-min(p[1] for p in e['poly'])))
        FOOT[n] = tuple(foot)
        meta_[n] = [pos[n][0], pos[n][1], w, h, foot[0], foot[1], 1 if flat else 0, 1 if door else 0, ax, vx, vd]
        NAMES.add(n)
    out.px = out.im.load()
    return out, meta_


if __name__ == '__main__':
    import sys
    from PIL import Image
    L = _pieces()
    Wd = 900
    x = y = rh = 0
    pos = []
    for n, im, f, fl in L:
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
    print(len(L), 'sprites;', len(REPLACE), 'replaced')
