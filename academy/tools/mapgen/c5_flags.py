# -*- coding: utf-8 -*-
"""Flags that wave (round 5, package C).

The sprites of the maps keep their masts only; the cloth is a strip of FRAMES pictures beside them on the same sheet
(names <base>~f, or arena~<colour> for the eighteen rim flags of the arena) and map-anim.js draws one of them over the
mast: the wave runs out along the cloth, a picture per step, faster the harder the weather blows (weather.js, ppWind).

    flagpole               the town's and the campus's flagpole (two-colour swallowtail)
    pool_flag_<colour>     the pennants along the pool
    ship_flagstaff         the ensign at the ferry's stern
    arena, arena_live, arena_crowd   the rim flags (their masts are in the picture: big.py)
Whole pixels, no blending: every frame is drawn like the still cloth was, with the wave moved on."""
import math
from pal import RAMP, Img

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


def _rim(col):
    return lambda u, v: (col, 2 if v < 3 else 1) if v < 6 - u // 3 else None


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
        st, fw, fh, A = strip(10, 6, _rim(col), 1.0, 0.8, sag=4, outline=False)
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
    A = 2                                                     # strip(..., amp 1.0): rows of air
    fw, fh = 12, 6 + 2 * A + 2
    return [['flag', 'arena~' + ARENA_COLS[i % 4], x + best[0], y + best[1] - 16 - A, fw, fh, FRAMES] for i, (x, y) in enumerate(pts)]


if __name__ == '__main__':
    import sys
    from PIL import Image
    S, _ = sprites()
    out = Image.new('RGBA', (sum(s[1].w + 4 for s in S) + 4, 64), (104, 168, 80, 255))
    x = 4
    for n, im, foot, c in S:
        out.alpha_composite(im.im, (x, 4)); x += im.w + 4
    out.resize((out.width * 3, out.height * 3), Image.NEAREST).save(sys.argv[1])
