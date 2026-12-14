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
    ship_deckhouse (house flag), the arena's entrance banners and the flags of its crowd   rippled
Whole pixels, no blending: every frame is drawn like the still cloth was, with the wave moved on."""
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


# ───────── round 5b: cloths painted into older sprites ─────────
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


def ripple(crop, box, ramps, k, down=True, amp=0.9, tail=0):
    """Frames drawn over a cloth that stays in its sprite: a fold of light runs along it (down the cloth or along it).
    tail: the hem (the lowest pixel of a column) swings a row lower now and then. -> (strip, fw, fh)"""
    px, T_ = crop.load(), _tones(ramps)
    x0, y0, x1, y1 = box
    fw, fh = x1 - x0, y1 - y0 + (1 if tail else 0)
    out = Img(fw * FRAMES, fh)
    for f in range(FRAMES):
        for x in range(x0, x1):
            low = None
            for y in range(y0, y1):
                q = T_.get(px[x, y][:3]) if 0 <= x < crop.width and 0 <= y < crop.height and px[x, y][3] else None
                if not q:
                    continue
                ph = ((y - y0) if down else (x - x0)) * k - 2 * math.pi * f / FRAMES
                c = C(q[0], q[1] + amp * math.sin(ph))
                out.p(f * fw + x - x0, y - y0, c)
                low = (y, c)
            if tail and low and math.sin((x - x0) * 0.9 - 2 * math.pi * f / FRAMES) > 0.6:
                out.p(f * fw + x - x0, low[0] - y0 + 1, low[1])
    out.px = out.im.load()
    return out, fw, fh


def house_flag(crop):
    """The house flag on the ferry's mast (seen from above on the deckhouse): blue with a white cross. -> box or None"""
    px = crop.load()
    wh = tuple(RAMP['white'][3])[:3]
    bl = set(tuple(c)[:3] for c in RAMP['blue'])
    for y in range(1, crop.height - 8):
        for x in range(6, crop.width - 6):
            if all(px[x, y + j][:3] == wh for j in range(5)) and all(px[x - 2, y + j][:3] in bl and px[x + 2, y + j][:3] in bl for j in (0, 1, 3, 4)):
                return (x - 5, y - 1, x + 6, y + 7)
    return None


FAN = ('red', 'gold', 'teal', 'yellow', 'blue', 'orange')


def fan_strip(col):
    """The little flags held up in the crowd (w7_arena._crowd: 4 x 3 on a stick): their pattern runs, the fly flicks."""
    out = Img(5 * FRAMES, 3)
    for f in range(FRAMES):
        s = f * 6 // FRAMES
        for q in range(3):
            for p_ in range(4):
                out.p(f * 5 + p_, q, RAMP[col][3] if (p_ + q + s) % 3 else RAMP['white'][3])
        if s % 3 == 1:
            out.p(f * 5 + 4, 1, RAMP[col][2])
    out.px = out.im.load()
    return out


def fan_flags(crop):
    """Where the crowd holds its flags in the full arena. -> [(x, y, colour)] (top left of the cloth)"""
    px = crop.load()
    wood, wh = tuple(RAMP['wood'][3])[:3], tuple(RAMP['white'][3])[:3]
    top = {c: tuple(RAMP[c][3])[:3] for c in FAN}
    out = []
    for y in range(crop.height - 5):
        for x in range(crop.width - 6):
            if px[x, y][:3] != wood or px[x, y + 1][:3] != wood or px[x, y + 2][:3] != wood or (y and px[x, y - 1][:3] == wood):
                continue
            for c, tc in top.items():
                if sum(1 for q in range(3) for p_ in range(4) if px[x + 1 + p_, y + q][:3] == (tc if (p_ + q) % 3 else wh)) >= 11:
                    out.append((x + 1, y, c))
                    break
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


BANNERS = tuple((i, col, 320 - 150 + i * 52 + (36 if i > 2 else 0), 196 + 188 + 64 - 58) for i, col in enumerate(('gold', 'red', 'blue', 'blue', 'red', 'gold')) if i != 2)   # big.arena(): the third hangs behind the porch


if __name__ == '__main__':
    import sys
    from PIL import Image
    S, _ = sprites()
    out = Image.new('RGBA', (sum(s[1].w + 4 for s in S) + 4, 64), (104, 168, 80, 255))
    x = 4
    for n, im, foot, c in S:
        out.alpha_composite(im.im, (x, 4)); x += im.w + 4
    out.resize((out.width * 3, out.height * 3), Image.NEAREST).save(sys.argv[1])
