# -*- coding: utf-8 -*-
"""Flags that wave (round 5, package C).

The sprites of the maps keep their masts only; the cloth is a strip of FRAMES pictures beside them on the same sheet
(names <base>~f, or arena~<colour> for the eighteen rim flags of the arena) and map-anim.js draws one of them over the
mast: the wave runs out along the cloth, a picture per step, faster the harder the weather blows (weather.js, ppWind).

    flagpole               the town's and the campus's flagpole (two-colour swallowtail)
    pool_flag_<colour>     the pennants along the pool
    ship_flagstaff         the ensign at the ferry's stern
    arena, arena_live, arena_crowd   the rim flags (their masts are in the picture: big.py)
Round 5b: the cloths that were still painted into older sprites. lift() takes such a cloth off its mast (the sprite
loses it on the sheet, c5_atlas.extend) and makes the frames from its own pixels; ripple() leaves the sprite alone and
makes frames that are drawn over the cloth where it hangs before a wall or lies on a roof (only its tones move).
    townhall, p4_boat_mast_<colour>, ship_bow_rail   lifted (LIFT)
Round 6: no cloth is left that only changes its tones. Every one of them moves as cloth does, in whole pixels:
    ship_deckhouse         the house flag flies from the truck of the mast, out to the side (the sprite keeps the mast only)
    arena*                 the entrance banners hang free from rods on the wall, three either side of the porch (big.py
                           draws the rods, banner_cloth() the cloth): the cloth swings, its hem rises and falls (hang())
                           the flags of the crowd: w7_arena draws the sticks only, each with a knob in its colour; the
                           cloth flies from every stick that is found (fan_sticks)
                           the cloths spread over the top rows of the stands: a wave runs through them (waved())
    i_banner_<colour>, i_xflag_<colour>   indoors: taken off rod and staff (HANG), they sway slowly in the draught
    c5_windharp, c5_weatherstation        ribbons and pennant (c5_marks.CLOTH)
Whole pixels, no blending: every frame is drawn like the still cloth was, with the wave moved on.
No sound: a cloth in the wind is part of the standing scene (wind and rain already sound through weather.js)."""
import math
from pal import RAMP, Img, OUTLINE

FRAMES = 8
ARENA_COLS = ('red', 'gold', 'blue', 'teal')


def C(r, t):
    return RAMP[r][max(0, min(len(RAMP[r]) - 1, int(round(t))))]


def strip(w, h, fn, amp, k, sag=0, outline=True):
    """FRAMES pictures of a cloth w x h side by side. fn(u, v) -> (ramp, tone) or None. -> (Img, frame width, frame height, rows of air above the cloth)"""
    A = int(math.ceil(amp)) + 1
    fw, fh = w + 2, h + 2 * A + (w // sag if sag else 0)
    out = Img(fw * FRAMES, fh)
    for f in range(FRAMES):
        im = Img(fw, fh)
        for u in range(w):
            ph = u * k - 2 * math.pi * f / FRAMES
            dy = int(round(amp * min(1.0, u / 3.0) * math.sin(ph))) + (u // sag if sag else 0)
            fold = math.cos(ph)
            for v in range(h):
                q = fn(u, v)
                if q:
                    im.p(1 + u, A + v + dy, C(q[0], q[1] + 0.75 * fold * min(1.0, u / 2.0)))
        if outline:
            im.outline()
            for y in range(fh):
                im.px[0, y] = (0, 0, 0, 0)                   # the hoist lies against the mast: no line there
        out.im.paste(im.im, (f * fw, 0))
    out.px = out.im.load()
    return out, fw, fh, A


def _pole_fn(u, v):
    if u > 7 and abs(v - 4.5) < u - 7:
        return None
    return ('red' if v < 5 else 'white', 2.2 + (0.3 if v == 0 else 0) - (0.3 if v == 9 else 0))


def _pennant(col):
    def fn(u, v):
        hh = max(1, 9 - u // 2)
        j = v - (9 - hh) // 2
        return (col, 2.7 - j * 0.25) if 0 <= j < hh else None
    return fn


def _ensign(u, v):
    if u < 8 and v < 6:
        return ('white', 2.6) if u in (3, 4) or v in (2, 3) else ('blue', 1.6)
    return ('red', 2.0)


RIM_FLAG = (14, 8, 1.3, 5)                                    # the pennants on the arena's rim: width, height, amplitude, sag


def _rim(col):
    return lambda u, v: (col, 3 if v < 3 else 2) if v < 8 - u // 3 else None      # round 7: 14 x 8 in a dark line (was 10 x 6 without one: a speck on the white rim)


def _wipe(im, x0, y0, x1, y1):
    for y in range(max(0, y0), min(im.h, y1)):
        for x in range(max(0, x0), min(im.w, x1)):
            im.px[x, y] = (0, 0, 0, 0)


def sprites():
    """-> ([(name, Img, foot, cast?)], anim).  The masts replace the older sprites of the same name."""
    import w2_sprites, w8_campus, ship_art
    out, anim = [], {}
    # flagpole: mast at x 4..5, cloth from x 6, rows 4..13
    p = w2_sprites.flagpole('red'); p.px = p.im.load()
    line = p.px[6, 25]
    _wipe(p, 6, 0, p.w, 17)
    for y in range(3, 17):
        p.px[6, y] = line
    st, fw, fh, A = strip(11, 10, _pole_fn, 1.3, 0.55)
    out += [('flagpole', p, (1, 1), True), ('flagpole~f', st, (0, 0), False)]
    anim['flagpole'] = [['flag', 'flagpole~f', 5, 4 - A, fw, fh, FRAMES]]
    for col in w8_campus.FLAGS:
        p = w8_campus.pool_flag(col); p.px = p.im.load()
        line = p.px[6, 25]
        _wipe(p, 6, 0, p.w, 20)
        for y in range(2, 20):
            p.px[6, y] = line
        st, fw, fh, A = strip(14, 9, _pennant(col), 1.4, 0.7)
        out += [('pool_flag_' + col, p, (1, 1), True), ('pool_flag_%s~f' % col, st, (0, 0), False)]
        anim['pool_flag_' + col] = [['flag', 'pool_flag_%s~f' % col, 5, 5 - A, fw, fh, FRAMES]]
    # the ferry's ensign: staff at x 6..7 (line at 8), cloth from x 9, row 7
    p = ship_art.flagstaff()
    if not isinstance(p, Img):
        p = p['im'] if isinstance(p, dict) else p[0]
    p.px = p.im.load()
    _wipe(p, 9, 7, p.w, 30); _wipe(p, 10, 0, p.w, 30)
    st, fw, fh, A = strip(19, 12, _ensign, 1.6, 1 / 3.0, sag=6)
    out += [('ship_flagstaff', p, (0, 0), False), ('ship_flagstaff~f', st, (0, 0), False)]
    anim['ship_flagstaff'] = [['flag', 'ship_flagstaff~f', 8, 7 - A, fw, fh, FRAMES]]
    for col in ARENA_COLS:
        st, fw, fh, A = strip(RIM_FLAG[0], RIM_FLAG[1], _rim(col), RIM_FLAG[2], 0.42, sag=RIM_FLAG[3])
        out.append(('arena~' + col, st, (0, 0), False))
    return out, anim


def arena_flags(crop):
    """Where the eighteen masts of the rim stand in an arena sprite (PIL image, as it lies on the sheet):
    -> anim rows, or [] when they cannot be found. The mast: 17 px of slate[2] up from (fx, fy), see big.arena()."""
    mast = tuple(RAMP['slate'][2])[:3]
    px = crop.load()
    cx, cy, rx, ry = 320, 196, 316, 188
    pts = []
    for i in range(18):
        a = math.pi * (i + 0.5) / 18
        pts.append((int(cx - rx * 0.97 * math.cos(a)), int(cy - ry * 0.97 * math.sin(a))))
    ok = lambda x, y: 0 <= x < crop.width and 0 <= y < crop.height and px[x, y][3] and px[x, y][:3] == mast
    best = None
    for oy in range(-8, 140):
        for ox in range(-8, 80):
            if all(ok(x + ox, y + oy - 8) and ok(x + ox, y + oy - 15) for x, y in pts):
                best = (ox, oy)
                break
        if best:
            break
    if not best:
        return []
    w_, h_, amp, sag = RIM_FLAG
    A = int(math.ceil(amp)) + 1                               # as strip() lays its frames out
    fw, fh = w_ + 2, h_ + 2 * A + w_ // sag
    return [['flag', 'arena~' + ARENA_COLS[i % 4], x + best[0], y + best[1] - 16 - A, fw, fh, FRAMES] for i, (x, y) in enumerate(pts)]


# ───────── round 5b: cloths painted into older sprites ─────────
def _boat_pennant(u, v):
    """The pennant at a fishing boat's masthead (round 6: 13 x 7, it was 8 x 4 and its wave could not be seen): red, a white
    stripe along the middle, cut to a point."""
    hh = max(1, 7 - u // 2)
    j = v - (7 - hh) // 2
    if not 0 <= j < hh:
        return None
    return ('white', 2.6) if v == 3 and u < 9 else ('red', 2.6 - j * 0.3)


BIGGER = {'p4_boat_mast_blue': (13, 7, _boat_pennant, 1.6, 0.6), 'p4_boat_mast_red': (13, 7, _boat_pennant, 1.6, 0.6), 'p4_boat_mast_teal': (13, 7, _boat_pennant, 1.6, 0.6)}   # lifted cloths that are drawn anew: w, h, picture, amplitude, wave number
LIFT = (   # sprite, ramps of the cloth, rows searched (from the top; None: all), amplitude, wave number, sag
    ('townhall', ('red',), 16, 1.2, 0.8, 0),
    ('p4_boat_mast_blue', ('red',), 9, 1.0, 0.9, 0),
    ('p4_boat_mast_red', ('red',), 9, 1.0, 0.9, 0),
    ('p4_boat_mast_teal', ('red',), 9, 1.0, 0.9, 0),
    ('ship_bow_rail', ('yellow', 'blue'), None, 1.2, 0.7, 0),
)
_OL = tuple(OUTLINE)[:3]


def _tones(ramps):
    return {tuple(c)[:3]: (r, i) for r in ramps for i, c in enumerate(RAMP[r])}


def lift(crop, ramps, rows, amp, k, sag=0):
    """A cloth painted into a sprite (PIL image), found by its colours. -> (strip, fw, fh, dx, dy, pixels to wipe) or None.
    dx, dy: where a frame lies in the sprite (from its left and top edge)."""
    px, T_ = crop.load(), _tones(ramps)
    H = crop.height if rows is None else min(rows, crop.height)
    cloth = {(x, y): T_[px[x, y][:3]] for y in range(H) for x in range(crop.width) if px[x, y][3] and px[x, y][:3] in T_}
    if not cloth:
        return None
    x0, y0 = min(p[0] for p in cloth), min(p[1] for p in cloth)
    w, h = max(p[0] for p in cloth) - x0 + 1, max(p[1] for p in cloth) - y0 + 1
    A = int(math.ceil(amp)) + 1
    fw, fh = w + 2, h + 2 * A + (w // sag if sag else 0)
    out = Img(fw * FRAMES, fh)
    for f in range(FRAMES):
        im = Img(fw, fh)
        for (x, y), (r, i) in cloth.items():
            u = x - x0
            ph = u * k - 2 * math.pi * f / FRAMES
            dy = int(round(amp * min(1.0, u / 3.0) * math.sin(ph))) + (u // sag if sag else 0)
            im.p(1 + u, A + y - y0 + dy, C(r, i + 0.75 * math.cos(ph) * min(1.0, u / 2.0)))
        im.outline()
        for y in range(fh):
            im.px[0, y] = (0, 0, 0, 0)
        out.im.paste(im.im, (f * fw, 0))
    out.px = out.im.load()
    wipe = set(cloth)
    near = ((1, 0), (-1, 0), (0, 1), (0, -1))
    solid = lambda x, y: 0 <= x < crop.width and 0 <= y < crop.height and px[x, y][3] == 255 and px[x, y][:3] != _OL and (x, y) not in cloth
    for (x, y) in cloth:                                      # its outline goes with it, the mast's stays
        for ax, ay in near:
            q = (x + ax, y + ay)
            if 0 <= q[0] < crop.width and 0 <= q[1] < crop.height and px[q][3] and px[q][:3] == _OL and not any(solid(q[0] + bx, q[1] + by) for bx, by in near):
                wipe.add(q)
    return out, fw, fh, x0 - 1, y0 - A, sorted(wipe)


def pick(crop, ramps, x0=0, y0=0, x1=None, y1=None):
    """The pixels of a cloth painted into a sprite (PIL image), found by its colours inside a box.
    -> ({(x, y): (ramp, tone)}, pixels to wipe: the cloth and the part of the outline that is its own)"""
    px, T_ = crop.load(), _tones(ramps)
    x1 = crop.width if x1 is None else min(x1, crop.width)
    y1 = crop.height if y1 is None else min(y1, crop.height)
    cloth = {(x, y): T_[px[x, y][:3]] for y in range(y0, y1) for x in range(x0, x1) if px[x, y][3] and px[x, y][:3] in T_}
    wipe = set(cloth)
    near = ((1, 0), (-1, 0), (0, 1), (0, -1))
    solid = lambda x, y: 0 <= x < crop.width and 0 <= y < crop.height and px[x, y][3] == 255 and px[x, y][:3] != _OL and (x, y) not in cloth
    for (x, y) in cloth:
        for ax, ay in near:
            q = (x + ax, y + ay)
            if 0 <= q[0] < crop.width and 0 <= q[1] < crop.height and px[q][3] and px[q][:3] == _OL and not any(solid(q[0] + bx, q[1] + by) for bx, by in near):
                wipe.add(q)
    return cloth, sorted(wipe)


def hang(cloth, amp=2.0, k=0.2, hem=1.0, hoist=False, fold=0.7):
    """FRAMES pictures of a cloth that hangs: from a rod along its top row, or (hoist) from a staff along its left edge.
    cloth: {(u, v): (ramp, tone)}. The cloth swings sideways, more the lower it hangs, and the swing runs down it as a
    wave; the hem rises and falls along its width; the folds are lit and shaded as they pass.
    -> (Img, frame width, frame height, columns of air left of the cloth, rows of air above it)"""
    u0, v0 = min(p[0] for p in cloth), min(p[1] for p in cloth)
    w, h = max(p[0] for p in cloth) - u0 + 1, max(p[1] for p in cloth) - v0 + 1
    pad, top = int(math.ceil(amp)) + 1, 1
    fw, fh = w + 2 * pad, h + int(math.ceil(hem)) + 2
    out = Img(fw * FRAMES, fh)
    for f in range(FRAMES):
        ph = 2 * math.pi * f / FRAMES
        im = Img(fw, fh)
        for Y in range(h + int(math.ceil(hem))):
            for X in range(-pad, w + pad):
                low = min(1.0, Y / float(h))
                side = min(1.0, max(0.0, X / float(w))) ** 0.7 if hoist else 1.0
                v = Y - int(round(hem * low * low * side * math.sin(ph - X * 0.55 + 0.9)))
                if v < 0 or v >= h:
                    continue
                wv = (v / float(h)) ** 1.4 * side
                u = X - int(round(amp * wv * math.sin(ph - v * k)))
                q = cloth.get((u0 + u, v0 + v))
                if q:
                    im.p(pad + X, top + Y, C(q[0], q[1] + fold * min(1.0, wv * 2.5) * math.cos(ph - v * k)))
        im.outline()
        if hoist:
            for y in range(fh):                                # the hoist lies against the staff
                for x in range(pad):
                    im.px[x, y] = (0, 0, 0, 0)
        else:
            for x in range(fw):                                # the top lies against the rod
                im.px[x, 0] = (0, 0, 0, 0)
        out.im.paste(im.im, (f * fw, 0))
    out.px = out.im.load()
    return out, fw, fh, pad, top


HANG = (   # indoors: sprite, ramps of the cloth, its box in the sprite (x0, y0, x1), hoist?, amplitude, hem
    ('i_banner_blue', ('blue', 'gold', 'foam'), (3, 2, 11), False, 1.2, 1.0),
    ('i_banner_red', ('red', 'gold', 'foam'), (3, 2, 11), False, 1.2, 1.0),
    ('i_banner_teal', ('teal', 'gold', 'foam'), (3, 2, 11), False, 1.2, 1.0),
    ('i_banner_purple', ('purple', 'gold', 'foam'), (3, 2, 11), False, 1.2, 1.0),
    ('i_xflag_blue', ('blue', 'white'), (8, 0, None), True, 1.3, 1.0),
    ('i_xflag_red', ('red', 'white'), (8, 0, None), True, 1.3, 1.0),
    ('i_xflag_leaf', ('leaf', 'white'), (8, 0, None), True, 1.3, 1.0),
)
INDOOR_SLOW = 2                                               # a draught, not a wind: two steps of the outdoor beat to a picture (three pictures a second)


def stand_cloth(col, w=11, h=18):
    """The cloth of a flag on a stand indoors, as it hangs: w x h in its colour, a white band across it. -> {(u, v): (ramp, tone)}"""
    return {(u, v): (('white', 2.6) if v in (6, 7, 8) else (col, 2.0)) for v in range(h) for u in range(w)}


def drape(cloth, amp=3.0, k=0.42):
    """FRAMES pictures of a flag that hangs down its staff indoors (round 6: it hung as a narrow strip whose outline twitched).
    The cloth falls wide, its outer corner hanging lowest, and ONE fold runs down it from the top to the hem: where the
    fold passes, the free edge swings out and in by `amp` pixels, and a band of light with a band of shade behind it
    travels down the cloth with it.
    cloth: {(u, v): (ramp, tone)}, its hoist at the left. -> (Img, frame width, frame height, columns of air left, rows of air above)"""
    u0, v0 = min(p[0] for p in cloth), min(p[1] for p in cloth)
    w, h = max(p[0] for p in cloth) - u0 + 1, max(p[1] for p in cloth) - v0 + 1
    pad, top = 1, 1
    fw, fh = w + int(math.ceil(amp)) + 2 + pad, h + 2
    out = Img(fw * FRAMES, fh)
    for f in range(FRAMES):
        ph = 2 * math.pi * f / FRAMES
        im = Img(fw, fh)
        for Y in range(h):
            low = min(1.0, (Y + 1) / 5.0)                     # held at the top of the staff: the fold opens below it
            edge = w + int(round(amp * low * math.sin(ph - Y * k)))   # the free edge in this row
            for X in range(edge):
                u = min(w - 1, int(X * w / float(edge)))
                if Y >= h - (w - 1 - u) // 3:                 # the hem slants: the outer corner hangs lowest
                    continue
                q = cloth.get((u0 + u, v0 + Y))
                if not q:
                    continue
                band = math.cos(ph - Y * k - X * 0.5 + 0.8)   # the fold's light side and its shade, slanting down the cloth
                im.p(pad + X, top + Y, C(q[0], q[1] + (1.0 if band > 0.5 else -1.0 if band < -0.5 else 0) * low))
        im.outline()
        for y in range(fh):                                   # the hoist lies against the staff
            im.px[0, y] = (0, 0, 0, 0)
        out.im.paste(im.im, (f * fw, 0))
    out.px = out.im.load()
    return out, fw, fh, pad, top


def banner_cloth(col):
    """An entrance banner of the arena, 14 x 40: the colour, a white roundel, gold bands, a swallowtail. -> {(u, v): (ramp, tone)}"""
    out = {}
    for v in range(40):
        for u in range(14):
            if v > 33 and abs(u - 6.5) < (v - 33) * 0.95:
                continue
            t = 2.4 + (0.6 if u < 3 else 0) - (0.8 if u > 10 else 0)
            q = (col, t)
            if v in (1, 2) or v in (30, 31):
                q = ('gold' if col != 'gold' else 'white', 3.0 if u < 9 else 2.0)
            d = math.hypot(u - 6.5, (v - 14) * 0.85)
            if d < 4.3:
                q = ('white', 3.0 if u + v < 21 else 2.0)
            out[(u, v)] = q
    return out


def _house(u, v):
    """The ferry's house flag: blue, a white cross."""
    return ('white', 3.0) if u in (4, 5) or v == 3 else ('blue', 1.8)


def mast_truck(crop):
    """The gilded truck of the ferry's mast in the deckhouse sprite (ship_art.py). -> (x, y) of its left pixel, or None"""
    px = crop.load()
    g3, g2, wh = tuple(RAMP['gold'][3])[:3], tuple(RAMP['gold'][2])[:3], tuple(RAMP['white'][3])[:3]
    for y in range(crop.height - 6):
        for x in range(1, crop.width - 2):
            if px[x, y][:3] == g3 and px[x + 1, y][:3] == g2 and all(px[x, y + j][:3] == wh for j in (1, 2, 3, 4)) and px[x - 1, y + 2][:3] == _OL and px[x + 2, y + 2][:3] == _OL:
                return x, y
    return None


FAN = ('red', 'thatch', 'teal')                               # the colours of the crowd's flags (w7_arena._crowd)


def fan_strip(col):
    """A flag on a stick in the crowd. Round 7: 12 x 8 of cloth in a dark line - two plain bands, white over the colour,
    nothing else on it -, one slow wave running out along it (it was 9 x 6 with a shaded lower band, and at the
    size of the ranks' heads read as a speck). -> (Img, fw, fh, rows of air)"""
    return strip(12, 8, lambda u, v: ('white', 3.0) if v < 3 else (col, 3.0 if v < 6 else 2.0), 1.5, 0.42)


def fan_sticks(crop):
    """Where the crowd holds up its sticks in the full arena: a knob in the flag's colour on four pixels of wood
    (w7_arena._crowd draws them last, so none is covered). -> [(x, y, colour)] (the knob)"""
    px = crop.load()
    lit = lambda c: (c[0], c[1], c[2] ^ 1)                    # at dusk and at night the floodlit pixels are marked (w7_arena.mark)
    w_ = tuple(RAMP['wood'][3])[:3]
    wood = (w_, lit(w_))
    top = {}
    for c in FAN:
        t = tuple(RAMP[c][3])[:3]
        top[t] = c; top[lit(t)] = c
    out = []
    for y in range(1, crop.height - 5):
        for x in range(crop.width):
            c = top.get(px[x, y][:3])
            if c and px[x, y][3] and all(px[x, y + j][:3] in wood for j in (1, 2, 3, 4)) and px[x, y - 1][:3] not in wood:
                out.append((x, y, c))
    return out


def waved(crop, pts, upright, k=0.55):
    """A cloth that lies spread out (the block flags over the top rows of the stands). Round 6: the wave is a band of light
    with a band of shade behind it that travels across the cloth (every pixel a step up or down its own ramp), and where
    the crest stands the cloth's far edge lifts by one pixel - an edge that visibly runs, where the whole outline used to
    wobble by two and left loose pixels behind. pts: its pixels in crop; upright: the wave runs along x and lifts the
    cloth up (else: along y, to the left).
    -> (Img, fw, fh, x, y) : where a frame lies in crop"""
    px = crop.load()
    S_ = set(pts)
    ramp = {}
    for r in RAMP:
        for i, c in enumerate(RAMP[r]):
            ramp.setdefault(tuple(c)[:3], (r, i))
    def tone(c, d):
        """c a step lighter (d > 0) or darker; a floodlit colour (w7_arena.mark) keeps its mark."""
        if not d:
            return c
        for m in (0, 1):
            q = ramp.get((c[0], c[1], c[2] ^ m))
            if q:
                n = RAMP[q[0]][max(0, min(len(RAMP[q[0]]) - 1, q[1] + d))]
                return (n[0], n[1], n[2] ^ m, 255)
        return c
    # round 7: the cloth's far edge really moves. Along the wave's direction every line of the cloth (a column where it lies
    # upright, a row where it lies sideways) is held at its near end and stretched at the far one by 0 to LIFT pixels, as
    # the crest passes - the hem runs out and back in a travelling wave of LIFT pixels, where it used to stand still but
    # for one pixel. The cloth is only ever stretched beyond its still outline, never drawn in, so the still picture under
    # the frames never shows. The band of light and shade travels with the crest as before.
    LIFT = 3
    x0, y0 = min(p[0] for p in pts) - 1 - (0 if upright else LIFT), min(p[1] for p in pts) - 1 - (LIFT if upright else 0)
    fw, fh = max(p[0] for p in pts) - x0 + 2, max(p[1] for p in pts) - y0 + 2
    lines = {}                                                # line -> its pixels' positions across the wave, near end last
    for (x, y) in pts:
        lines.setdefault(x if upright else y, []).append(y if upright else x)
    out = Img(fw * FRAMES, fh)
    for f in range(FRAMES):
        ph = 2 * math.pi * f / FRAMES
        for a_, vs in lines.items():
            far, near = min(vs), max(vs)
            n_ = near - far + 1
            s_ = math.sin(a_ * k - ph)
            d = int(round(LIFT * (0.5 + 0.5 * s_))) if n_ >= 4 else 0
            have = set(vs)
            for t in range(far - d, near + 1):                # target position; its source in the still cloth
                src = far + int((t - (far - d)) * n_ / float(n_ + d))
                while src not in have and src < near:
                    src += 1
                sx, sy = (a_, src) if upright else (src, a_)
                tx, ty = (a_, t) if upright else (t, a_)
                out.p(f * fw + tx - x0, ty - y0, tone(px[sx, sy], 1 if s_ > 0.45 else -1 if s_ < -0.6 else 0))
    out.px = out.im.load()
    return out, fw, fh, x0, y0


def ola(crop, people, x0, y0, w, h, n=8):
    """A stretch of the crowd doing the wave: n pictures of the box (x0, y0, w, h) of crop. Round 7: it could not be seen
    (two pixels of skin by a head, for half a second). Now a band a sixth of the box wide runs through it from left to
    right, and everybody in it is ON HIS FEET: the whole figure stands up to three pixels higher, highest in the middle of
    the band, both arms thrown up above the head. people: [(x, y)] the middle of each head's top row, in crop.
    map-anim.js shows the pictures every few seconds (kind 'ola'); between two waves the still picture stands."""
    px = crop.load()
    out = Img(w * n, h)
    out.im.paste(crop.crop((x0, y0, x0 + w, y0 + h)), (0, 0))
    for f in range(1, n):
        out.im.paste(out.im.crop((0, 0, w, h)), (f * w, 0))
    out.px = out.im.load()
    band = w / float(n) * 1.3
    mine = sorted((p for p in people if x0 + 4 <= p[0] < x0 + w - 4 and y0 + 5 <= p[1] < y0 + h - 6), key=lambda p: p[1])
    for f in range(n):
        xc = x0 + (f + 0.5) * w / float(n)
        for (x, y) in mine:                                   # back rows first: who stands in front covers who stands behind
            if abs(x - xc) >= band or not px[x, y + 1][3]:
                continue
            up = int(round(3 * math.cos((x - xc) / band * math.pi / 2)))
            if up < 1:
                continue
            for dy in range(-1, 6):                           # the figure (head, shoulders, lap) that much higher
                for dx in (-2, -1, 0, 1, 2):
                    c = px[x + dx, y + dy]
                    if c[3]:
                        out.px[f * w + x - x0 + dx, y - y0 + dy - up] = c
            if up >= 2:                                       # the arms up, in his own skin
                skin = px[x, y + 1]
                for dx in (-2, 2):
                    for dy in (-3, -2, -1):
                        if 0 <= y - y0 + dy - up < h:
                            out.px[f * w + x - x0 + dx, y - y0 + dy - up] = skin
    return out


def arena_offset(crop):
    """How far the arena's own picture lies inside its sprite (found by the masts of the rim). -> (ox, oy) or None"""
    mast = tuple(RAMP['slate'][2])[:3]
    px = crop.load()
    cx, cy, rx, ry = 320, 196, 316, 188
    pts = [(int(cx - rx * 0.97 * math.cos(math.pi * (i + 0.5) / 18)), int(cy - ry * 0.97 * math.sin(math.pi * (i + 0.5) / 18))) for i in range(18)]
    ok = lambda x, y: 0 <= x < crop.width and 0 <= y < crop.height and px[x, y][3] and px[x, y][:3] == mast
    for oy in range(-8, 140):
        for ox in range(-8, 80):
            if all(ok(x + ox, y + oy - 8) and ok(x + ox, y + oy - 15) for x, y in pts):
                return ox, oy
    return None


if __name__ == '__main__':
    import sys
    from PIL import Image
    S, _ = sprites()
    out = Image.new('RGBA', (sum(s[1].w + 4 for s in S) + 4, 64), (104, 168, 80, 255))
    x = 4
    for n, im, foot, c in S:
        out.alpha_composite(im.im, (x, 4)); x += im.w + 4
    out.resize((out.width * 3, out.height * 3), Image.NEAREST).save(sys.argv[1])
