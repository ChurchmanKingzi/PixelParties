# -*- coding: utf-8 -*-
"""What closes a map's edge instead of trees, and more street furniture: yard walls and gates, fences, barriers,
signs, parked cars and vans, skips and dustbins, boats laid up on trestles, blank gable walls; pillar box,
advertising column, bicycle, gas lamp, hydrant, flower tub, handcart with crates, washing tub, market crates.

    python3 w3_town.py out.png

Registered with the second-generation sprites (w3_interior.NAMES), so they are packed below everything older.

Drawing kit (also used by w4_edges): every material is a 4-tone ramp lit from the top left, 2x2 dither between
neighbouring tones, sel-out outline (the lit top/left rim in the darkest tone of the material, the shaded rim
`OUTLINE`). Car and lorry windows use `blue`/`slate`, never `glass` (that ramp lights up as a house window at night);
the `yellow` ramp only for things that glow (lantern panes, a warning lamp)."""
import math
from pal import RAMP, tone, Img, OUTLINE, vnoise, fbm
import w3_interior as W3

_out = []
RIM = {}                                                     # style -> pieces, read by areas.py
OUT = OUTLINE


def C(r, i):
    L = RAMP[r]
    return L[max(0, min(len(L) - 1, int(i)))]


def T(im, x, y, r, t):
    im.p(x, y, tone(r, t, x, y))


def hsh(*a):
    """Deterministic 0..1 from integers."""
    n = 2166136261
    for v in a:
        n = ((n ^ (int(v) & 0xffffffff)) * 16777619) & 0xffffffff
    n ^= n >> 15
    n = (n * 2246822519) & 0xffffffff
    n ^= n >> 13
    return (n & 0xffff) / 65535.0


_vh, _vs = vnoise(17)


def cloud(x, y, period=0, sc=4.0):
    """Soft 0..1 noise for weathered render and stone; with `period` it repeats across (for wall pieces that join)."""
    if period:
        a = 2 * math.pi * x / period
        r = period / (2 * math.pi * sc)
        return 0.5 * _vs(math.cos(a) * r + 5, y / sc) + 0.5 * _vs(math.sin(a) * r + 11, y / sc + 7)
    return fbm(_vs, x / sc, y / sc, 3)


def bx(im, x, y, w, h, ramp, t=2.2):
    """A small box face: lit top/left edge, shaded bottom/right edge."""
    for yy in range(h):
        for xx in range(w):
            im.p(x + xx, y + yy, tone(ramp, t + (0.5 if xx == 0 or yy == 0 else 0) - (0.6 if xx == w - 1 or yy == h - 1 else 0), x + xx, y + yy))


def face(im, x0, y0, w, h, ramp, t=2.0, grad=0.6, lit=0.5, dk=0.6, top=0.6, bot=0.4):
    """A flat face: lighter at the top (grad = drop from top to bottom, dithered), lit left column and top row,
    shaded right column and bottom row."""
    for yy in range(h):
        for xx in range(w):
            v = t + grad * (0.5 - yy / max(1, h - 1))
            if xx == 0:
                v += lit
            if xx == w - 1:
                v -= dk
            if yy == 0:
                v += top
            if yy == h - 1:
                v -= bot
            im.p(x0 + xx, y0 + yy, tone(ramp, v, x0 + xx, y0 + yy))


def cylt(u, lo=0.8, hi=3.0):
    """Shade across a cylinder, u = 0 (left edge) .. 1 (right edge): brightest a third in from the left."""
    if u < 0.3:
        return hi - (0.3 - u) / 0.3 * 0.8
    return hi - (hi - lo) * ((u - 0.3) / 0.7) ** 1.1


def cyl(im, x0, y0, w, h, ramp, lo=0.8, hi=3.0, spec=None):
    for xx in range(w):
        t = cylt((xx + 0.5) / w, lo, hi)
        for yy in range(h):
            im.p(x0 + xx, y0 + yy, tone(ramp, t, x0 + xx, y0 + yy))
    if spec and w >= 5:                                      # a glint on paint, metal, glaze
        sx = x0 + max(1, w // 4)
        for yy in range(1, min(h - 1, 3)):
            im.p(sx, y0 + yy, spec)


def line(im, x0, y0, x1, y1, c):
    n = max(abs(x1 - x0), abs(y1 - y0), 1)
    pts = []
    for i in range(n + 1):
        x, y = int(round(x0 + (x1 - x0) * i / n)), int(round(y0 + (y1 - y0) * i / n))
        im.p(x, y, c(x, y, i) if callable(c) else c)
        pts.append((x, y))
    return pts


def disc(im, cx, cy, r, fn):
    """Calls fn(x, y, dx, dy, d) for every pixel of a disc (d = distance / r)."""
    for y in range(int(cy - r - 1), int(cy + r + 2)):
        for x in range(int(cx - r - 1), int(cx + r + 2)):
            dx, dy = x - cx, y - cy
            d = math.hypot(dx, dy) / r
            if d <= 1.0:
                c = fn(x, y, dx, dy, d)
                if c is not None:
                    im.p(x, y, c)


def ball(im, cx, cy, rx, ry, ramp, lo=0.6, hi=3.0, spec=None):
    """Shaded ellipse lit from the top left, darker towards the lower right (no pillow shading)."""
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            dx, dy = (x - cx) / rx, (y - cy) / ry
            if dx * dx + dy * dy > 1.0:
                continue
            l = -(dx * 0.6 + dy * 0.8)
            im.p(x, y, tone(ramp, lo + (hi - lo) * (l * 0.5 + 0.55), x, y))
    if spec:
        im.p(int(cx - rx * 0.4), int(cy - ry * 0.45), spec)


# sel-out: the rim on the lit side takes the darkest tone of the material it borders
_DARK = {}
for _r, _L in RAMP.items():
    for _c in _L:
        _DARK.setdefault(_c, _L[0])
_DARK[RAMP['dark'][0]] = OUT
for _c in RAMP['yellow'] + RAMP['lava'] + RAMP['glass']:      # no rim of a tone that lights up at night
    _DARK[_c] = OUT
_NOGLOW = {RAMP['orange'][3]: RAMP['sand'][2]}                # orange paint must not glow after dark (see phases.py)


def selout(im):
    w, h, px = im.w, im.h, im.px
    holes = getattr(im, 'holes', ())

    def sol(x, y):
        return 0 <= x < w and 0 <= y < h and px[x, y][3] == 255
    todo = []
    for y in range(h):
        for x in range(w):
            if px[x, y][3] or (x, y) in holes:
                continue
            r, d, l, u = sol(x + 1, y), sol(x, y + 1), sol(x - 1, y), sol(x, y - 1)
            if not (r or d or l or u):
                continue
            c = OUT
            if (r or d) and not (l or u):
                src = px[x + 1, y] if r else px[x, y + 1]
                c = _DARK.get(src[:3], OUT)
            todo.append((x, y, c))
    for x, y, c in todo:
        px[x, y] = (c[0], c[1], c[2], 255)
    for y in range(h):
        for x in range(w):
            c = _NOGLOW.get(px[x, y][:3])
            if c and px[x, y][3]:
                px[x, y] = (c[0], c[1], c[2], 255)


def add(name, im, foot=(1, 1), flat=False):
    selout(im)
    _out.append((name, im, foot, flat))


def bricks(im, x0, y0, w, h, ramp='brick', bw=8, bh=4, t=2.0, mort=('cobble', 2, 'cobble', 1), period=16, damp=0.0, ox=0):
    """Brickwork with light mortar joints: each brick lit along its top and left edge, shaded along its bottom; a few
    bricks darker or dithered. The pattern repeats every `period` pixels across, so wall pieces join seamlessly."""
    rh, ih, rv, iv = mort
    for v in range(h):
        row = v // bh
        off = (bw // 2) * (row % 2)
        for u in range(w):
            cu = (u + ox + off) % bw
            col = ((u + ox + off) // bw) % max(1, period // bw)
            cv = v % bh
            x, y = x0 + u, y0 + v
            dmp = damp * max(0.0, (v - h * 0.6) / (h * 0.4)) if damp else 0.0
            if cv == bh - 1:
                im.p(x, y, C(rh, ih - (1 if dmp > 0.5 else 0)))
                continue
            if cu == bw - 1:
                im.p(x, y, C(rv, iv))
                continue
            k = hsh(col, row, bw, bh)
            tb = t + (-0.45 if k < 0.2 else 0.3 if k > 0.8 else 0.5 if 0.45 < k < 0.55 else 0.0)
            if cv == 0:
                tb += 0.6
            if cu == 0:
                tb += 0.3
            if cv == bh - 2:
                tb -= 0.5
            if cu == bw - 2:
                tb -= 0.25
            im.p(x, y, tone(ramp, tb - dmp, x, y))


def stones(im, x0, y0, w, h, ramp='cobble', t=2.0, mort=('rock', 1), period=16, seed=1, bh=5, moss=0.0):
    """Rough-cut stone courses: blocks of varying length, lit top edge, shaded bottom and right, dark joints; moss
    creeping up from the foot. Repeats every `period` pixels across."""
    for v in range(h):
        row, cv = v // bh, v % bh
        cuts, q = [], int(hsh(seed, row) * 5)
        while q < period:
            cuts.append(q)
            q += 5 + int(hsh(seed, row, q) * 5)
            if period - q < 3:
                break
        for u in range(w):
            x, y = x0 + u, y0 + v
            uu = (u + 0) % period
            if cv == bh - 1 or uu in cuts:
                im.p(x, y, C(mort[0], mort[1]))
                continue
            st = max([c for c in cuts if c < uu] or [cuts[-1] - period])
            nx = min([c for c in cuts if c > uu] or [cuts[0] + period])
            k = hsh(seed, row, st % period)
            tb = t + (k - 0.5) * 0.9
            if cv == 0:
                tb += 0.6
            if uu == (st + 1) % period:
                tb += 0.3
            if cv == bh - 2:
                tb -= 0.5
            if uu == (nx - 1) % period:
                tb -= 0.45
            if moss and hsh(seed + 7, u // 2, v // 2) < moss * (v / h) ** 1.5:
                im.p(x, y, tone('leaf', 0.8 + hsh(u, v) * 1.6, x, y))
                continue
            im.p(x, y, tone(ramp, tb, x, y))


def masonry(im, x0, y0, w, h, ramp, bw=6, bh=3, t=2.2):
    """Older call (w4_edges): plain coursed masonry."""
    bricks(im, x0, y0, w, h, ramp, bw, bh, t - 0.2, period=16)


def coping(im, x0, y0, w, ramp='cobble', t=2.4, seg=8):
    """Coping stones on a wall: lit top row, a front edge, the dark drip line below."""
    for u in range(w):
        x = x0 + u
        j = (u % seg) == seg - 1
        im.p(x, y0, C(ramp, 3))
        im.p(x, y0 + 1, tone(ramp, (t - 0.9) if j else t + 0.3, x, y0 + 1))
        im.p(x, y0 + 2, tone(ramp, (t - 1.2) if j else t - 0.5, x, y0 + 2))
        im.p(x, y0 + 3, C(ramp, 0))


# ───────────── walls, gates, fences, signs ─────────────
def wall(kind):
    im = Img(16, 26)
    if kind == 'brick':
        bricks(im, 0, 4, 16, 22, 'brick', 8, 4, 2.0, damp=0.6)
        coping(im, 0, 0, 16, 'cobble')
    elif kind == 'stone':
        stones(im, 0, 4, 16, 22, 'cobble', 2.0, ('rock', 1), seed=3, moss=0.35)
        coping(im, 0, 0, 16, 'slate', 2.2)
    elif kind == 'plaster':
        for y in range(4, 26):
            for x in range(16):
                v = 2.25 + (cloud(x, y, 16, 3.0) - 0.5) * 2.4 + (0.6 if y < 6 else 0)
                im.p(x, y, tone('cream', v, x, y))
        for x in range(16):                                   # the tiled coping, one roof tile every 4 px
            u = x % 4
            im.p(x, 0, C('tile', 3 if u == 0 else 2))
            im.p(x, 1, C('tile', 3 if u in (0, 1) else 2 if u == 2 else 1))
            im.p(x, 2, C('tile', 2 if u in (0, 1) else 1 if u == 2 else 0))
            im.p(x, 3, C('cream', 0))                         # shadow under the coping
        for x, y in ((3, 9), (4, 10), (4, 11), (5, 12), (11, 6), (12, 7)):   # hairline cracks
            im.p(x, y, C('cream', 1))
        for y in range(21, 26):                               # stone plinth
            for x in range(16):
                im.p(x, y, tone('cobble', 2.4 - (y - 21) * 0.2 - (1.0 if (x + (4 if y > 23 else 0)) % 8 == 7 or y == 23 else 0), x, y))
        for x in range(16):
            im.p(x, 21, C('cobble', 3)); im.p(x, 20, C('cream', 1))
    elif kind == 'private':
        im = wall('plaster')
        face(im, 2, 7, 12, 9, 'white', 2.6, 0.4)             # enamel plate, screwed on
        for x in range(2, 14):
            im.p(x, 16, C('cream', 0))
        for y in range(7, 16):
            im.p(14, y, C('cream', 1))
        for x in range(4, 12):
            if x != 7:
                im.p(x, 9, C('red', 1 + (x % 2)))
        for x in range(4, 12):
            if x not in (6, 9):
                im.p(x, 12, C('slate', 0))
        for x in range(4, 9):
            im.p(x, 14, C('slate', 1))
        for x, y in ((3, 8), (12, 8), (3, 14), (12, 14)):
            im.p(x, y, C('slate', 2))
    elif kind == 'ivy':
        im = wall('brick')
        for x, y in ((2, 25), (3, 22), (3, 19), (4, 16), (6, 14), (7, 12), (9, 13), (11, 10), (13, 8), (14, 12), (12, 15)):
            im.p(x, y, C('wood', 1))
        for i, (cx, cy) in enumerate(((2, 21), (5, 15), (8, 11), (12, 8), (14, 13), (11, 16), (3, 9), (6, 5), (15, 5), (1, 14), (9, 19))):
            for dx, dy, tt in ((0, 0, 3), (1, 0, 2), (0, 1, 2), (1, 1, 1), (-1, 1, 1), (0, 2, 0), (2, 1, 0)):
                if 0 <= cx + dx < 16:
                    im.p(cx + dx, cy + dy, C('leaf', tt if (i + dx) % 3 else max(0, tt - 1)))
    elif kind == 'tin':
        for y in range(1, 26):
            for x in range(16):
                u = x % 4
                v = (3.0, 2.3, 1.4, 0.8)[u] - (y - 1) * 0.02
                im.p(x, y, tone('slate', v, x, y))
        for x in range(16):
            im.p(x, 0, C('slate', 3 if x % 4 < 2 else 2))
            im.p(x, 4, C('slate', 1 if x % 4 else 0)); im.p(x, 21, C('slate', 1 if x % 4 else 0))
        for x in (1, 9):                                      # rivets and their rust runs
            for y in (3, 20):
                im.p(x, y, C('white', 2)); im.p(x + 1, y, C('slate', 0))
            for y in range(5, 5 + 3 + x // 3):
                im.p(x + 1, y, C('tile', 0) if y % 2 else C('orange', 0))
        for x in range(16):                                   # rust along the foot
            if hsh(x, 9) < 0.5:
                im.p(x, 25, C('tile', 0));
            if hsh(x, 8) < 0.3:
                im.p(x, 24, C('orange', 0))
    return im


def gate(kind):
    im = Img(32, 28)
    pier = 'brick' if kind != 'iron' else 'cobble'
    for x0 in (0, 26):
        if pier == 'brick':
            bricks(im, x0, 5, 6, 23, 'brick', 6, 3, 2.0, period=6)
        else:
            stones(im, x0, 5, 6, 23, 'cobble', 2.1, ('rock', 1), period=6, seed=11, bh=4)
        for y in range(5, 28):
            im.p(x0 + 5, y, tone(pier, 1.0, x0 + 5, y))
        for x in range(x0, x0 + 6):                           # pier cap
            im.p(x, 1, C('cobble', 3)); im.p(x, 2, C('cobble', 3 if x == x0 else 2)); im.p(x, 3, C('cobble', 1 if x < x0 + 5 else 0)); im.p(x, 4, C('rock', 1))
        for x in range(x0 + 1, x0 + 5):
            im.p(x, 0, C('cobble', 3 if x < x0 + 3 else 2))
    if kind == 'wood':
        for x in range(6, 26):
            top = 7 + abs(x - 15.5) // 4
            b = (x - 6) % 4
            for y in range(int(top), 28):
                v = 2.2 + (0.6 if b == 0 else -0.6 if b == 3 else 0) - (y - 7) * 0.035
                if hsh(x, y // 3, 5) < 0.12 and b in (1, 2):
                    v -= 0.6                                  # grain
                im.p(x, y, tone('wood', v, x, y))
            im.p(x, int(top), C('wood', 3) if b < 3 else C('wood', 2))
        for y in range(7, 28):                                # the meeting stiles
            im.p(15, y, C('wood', 0)); im.p(16, y, C('wood', 3) if y % 4 else C('wood', 2))
        for x in range(6, 26):                                # ledges
            if x in (15, 16):
                continue
            for y in (11, 23):
                im.p(x, y, C('wood', 3)); im.p(x, y + 1, tone('wood', 2.0, x, y + 1)); im.p(x, y + 2, C('wood', 0))
        for i in range(10):                                   # one brace per leaf, rising to the latch side
            for xa, sx in ((7, 1), (24, -1)):
                x, y = xa + sx * (i * 7 // 9), 22 - i
                if 13 < y < 23:
                    im.p(x, y, C('wood', 3)); im.p(x + sx, y, tone('wood', 2.0, x + sx, y)); im.p(x, y + 1, C('wood', 0))
        for x0, x1 in ((6, 12), (20, 26)):                    # strap hinges with nail heads
            for y in (12, 24):
                for x in range(x0, x1):
                    im.p(x, y, C('slate', 2) if (x + y) % 3 else C('white', 1))
        for x, y in ((13, 17), (18, 17)):                     # ring pulls (brass, not lit)
            im.p(x, y, C('gold', 1)); im.p(x - 1, y + 1, C('gold', 1)); im.p(x + 1, y + 1, C('gold', 0)); im.p(x, y + 2, C('gold', 0))
        for x in range(6, 26):
            im.p(x, 27, C('wood', 0))
    else:
        im.holes = set()
        for x in range(6, 26):
            arch = 7 + abs(x - 16) // 3
            for y in range(arch, 28):
                im.holes.add((x, y))
            if x % 3 == 1 or x in (15, 16):
                for y in range(arch, 28):
                    im.p(x, y, C('slate', 2) if y % 7 else C('slate', 1))
                im.p(x, arch - 1, C('slate', 3)); im.p(x, arch - 2, C('slate', 2))
        for y in (12, 25):
            for x in range(6, 26):
                im.p(x, y, C('slate', 3)); im.p(x, y + 1, C('dark', 2))
        for cx in (11, 21):                                   # scrolls
            for dx, dy in ((0, -2), (1, -2), (2, -1), (2, 0), (1, 1), (0, 0), (-1, -1), (-2, 0), (-2, 1), (-1, 2)):
                im.p(cx + dx, 18 + dy, C('slate', 3 if dy < 0 else 1))
        for y in range(9, 28):
            im.p(15, y, C('dark', 3)); im.p(16, y, C('slate', 1))
    return im


def fence(kind):
    im = Img(16, 22)
    if kind == 'plank':
        for x in range(16):
            b = x % 4
            top = 2 + (0 if b in (1, 2) else 1)
            for y in range(top, 22):
                v = 2.3 + (0.6 if b == 0 else 0.15 if b == 1 else -0.25 if b == 2 else -1.1) - (y - 2) * 0.03
                if (x * 5 + y // 4) % 9 == 0 and b in (1, 2):
                    v -= 0.6
                im.p(x, y, tone('plank', v, x, y))
            im.p(x, top, C('plank', 3) if b < 3 else C('plank', 1))
        for x in range(16):                                   # nail heads on the rails behind
            if x % 4 == 1:
                im.p(x, 7, C('slate', 2)); im.p(x, 17, C('slate', 2))
        for x in range(16):
            if hsh(x, 3) < 0.35:
                im.p(x, 21, C('leaf', 1)); im.p(x, 20, C('leaf', 2) if hsh(x, 4) < 0.5 else C('plank', 1))
    elif kind == 'iron':
        im.holes = set((x, y) for x in range(16) for y in range(2, 16))
        for y in range(16, 22):                               # low plinth
            for x in range(16):
                v = 2.2 - (y - 16) * 0.2 - (1.0 if x % 8 == 7 and y > 16 else 0)
                im.p(x, y, tone('cobble', v, x, y))
        for x in range(16):
            im.p(x, 16, C('cobble', 3)); im.p(x, 17, C('cobble', 2) if x % 8 != 7 else C('cobble', 1))
        for x in range(1, 16, 4):
            for y in range(3, 16):
                im.p(x, y, C('slate', 2)); im.p(x + 1, y, C('dark', 2))
            im.p(x, 2, C('slate', 3)); im.p(x + 1, 2, C('slate', 1)); im.p(x, 1, C('slate', 3))
        for x in range(16):
            for y in (5, 13):
                im.p(x, y, C('slate', 3 if x % 4 == 1 else 2)); im.p(x, y + 1, C('dark', 1))
    elif kind == 'white':
        im.holes = set((x, y) for x in range(16) for y in range(0, 22) if x % 4 == 3)
        for x in range(16):
            b = x % 4
            if b == 3:
                continue
            top = 3 if b == 1 else 4
            for y in range(top, 22):
                v = (3.0, 2.6, 1.6)[b] - (y - 3) * 0.04
                im.p(x, y, tone('white', v, x, y))
            if b == 1:
                im.p(x, 2, C('white', 3))
        for x in range(16):
            for y in (8, 16):
                if x % 4 == 3:
                    im.p(x, y, C('white', 1)); im.p(x, y + 1, C('white', 0))
                else:
                    im.p(x, y + 2, C('white', 1))                # shadow of the rail under each picket's paint
        for x in range(16):
            if hsh(x, 7) < 0.4:
                im.p(x, 21, C('leaf', 1))
    elif kind == 'site':                                      # red and white building-site barrier on trestle feet
        for x0 in (2, 12):
            for y in range(6, 20):
                im.p(x0, y, C('slate', 3)); im.p(x0 + 1, y, C('slate', 1))
            for i in range(3):
                im.p(x0 - 1 - i, 19 + i // 2, C('slate', 2)); im.p(x0 + 2 + i, 19 + i // 2, C('slate', 1))
            for x in range(x0 - 3, x0 + 5):
                im.p(x, 21, C('dark', 2))
        for y0, hh in ((7, 6), (15, 3)):
            for y in range(y0, y0 + hh):
                for x in range(16):
                    red = ((x + y) // 4) % 2
                    v = 2.4 + (0.5 if y == y0 else -0.6 if y == y0 + hh - 1 else 0)
                    im.p(x, y, tone('red', v, x, y) if red else tone('white', v + 0.4, x, y))
        im.p(2, 5, C('yellow', 2)); im.p(3, 5, C('yellow', 3)); im.p(2, 4, C('yellow', 3)); im.p(3, 4, C('yellow', 2))   # warning lamp (it glows)
        im.p(2, 6, C('dark', 2)); im.p(3, 6, C('dark', 2))
    return im


def post(im, x, y0, y1):
    for y in range(y0, y1):
        im.p(x, y, C('slate', 3)); im.p(x + 1, y, C('slate', 1))
    im.p(x, y1, C('slate', 2)); im.p(x + 1, y1, C('slate', 0))
    for xx in range(x - 1, x + 3):
        im.p(xx, y1 + 1, C('cobble', 1 if xx > x else 2))


def sign(kind):
    im = Img(16, 26)
    post(im, 7, 12, 24)
    if kind == 'noentry':
        cx, cy, r = 7.5, 7.5, 6.6
        disc(im, cx, cy, r, lambda x, y, dx, dy, d: C('red', 1) if d > 0.86 else tone('red', 2.4 - (dx + dy) * 0.12, x, y))
        for x in range(3, 13):
            im.p(x, 7, C('white', 3)); im.p(x, 8, C('white', 2) if x < 12 else C('white', 1))
        im.p(4, 3, C('red', 3)); im.p(5, 3, C('red', 3)); im.p(3, 4, C('red', 3))
        im.p(5, 2, C('white', 3))
    elif kind == 'private':
        face(im, 1, 2, 14, 10, 'white', 2.6, 0.5)
        for x in range(1, 15):
            im.p(x, 2, C('red', 2)); im.p(x, 3, C('red', 1))
        for y, xs in ((5, range(3, 12)), (7, range(3, 13)), (9, range(3, 9))):
            for x in xs:
                if (x + y) % 5:
                    im.p(x, y, C('slate', 0 if y == 5 else 1))
        im.p(2, 10, C('slate', 2)); im.p(13, 10, C('slate', 2))
        for x in range(2, 15):
            im.p(x, 12, C('slate', 0))
    else:                                                    # danger: red-bordered warning triangle
        for y in range(0, 13):
            hw = y * 0.62 + 0.5
            for x in range(16):
                dxx = abs(x - 7.5)
                if dxx <= hw:
                    edge = dxx > hw - 1.6 or y > 10
                    if edge:
                        im.p(x, y, C('red', 3 if x < 8 and y < 11 else 2 if y < 11 else 1))
                    else:
                        im.p(x, y, tone('white', 3.0 - y * 0.08, x, y))
        for y in range(4, 8):
            im.p(7, y, C('dark', 1)); im.p(8, y, C('dark', 2))
        im.p(7, 9, C('dark', 1)); im.p(8, 9, C('dark', 2))
    return im


# ───────────── vehicles ─────────────
def wheel(im, cx, cy, r=4.6, hub='white'):
    """Tyre with a lit shoulder, hub cap with a glint and wheel nuts."""
    def f(x, y, dx, dy, d):
        if d > 0.62:
            if d > 0.86 and dx + dy < -1.5:
                return C('dark', 3)
            return C('dark', 2) if dx + dy < 0 and d < 0.86 else C('dark', 1)
        if d > 0.5:
            return C('slate', 1)
        lt = -(dx + dy) / r
        return C(hub, 3 if lt > 0.35 else 2 if lt > -0.15 else 1)
    disc(im, cx, cy, r, f)
    im.p(int(round(cx)), int(round(cy)), C('slate', 2))
    im.p(int(round(cx - 1)), int(round(cy - 1)), C('white', 3))


def arch(im, cx, cy, r):
    """Dark wheel arch cut into the body above a wheel, with a lit lip."""
    for y in range(int(cy - r - 2), int(cy) + 1):
        for x in range(int(cx - r - 2), int(cx + r + 3)):
            d = math.hypot(x - cx, y - cy)
            if d <= r + 1.2:
                im.p(x, y, C('dark', 0))
            elif d <= r + 2.0 and im.get(x, y)[3]:
                im.p(x, y, C('slate', 1))


def glass_px(x, y, y0, y1):
    """A car window: sky reflected at the top, the dark interior below, a diagonal streak of light."""
    f = (y - y0) / max(1, y1 - y0)
    if (x + y) % 9 in (0, 1) and f < 0.8:
        return C('blue', 3) if (x + y) % 9 == 0 else C('white', 2)
    if f < 0.3:
        return tone('blue', 2.3 - f * 2, x, y)
    if f < 0.6:
        return tone('blue', 1.5 - (f - 0.3) * 2, x, y)
    return tone('slate', 1.6 - (f - 0.6) * 2, x, y)


def paint_t(y, ytop, ybot):
    """Lacquer down a car's side: bright shoulder, mid flank (dithered), dark sill with a little reflected light."""
    f = (y - ytop) / max(1, ybot - ytop)
    if f <= 0.0:
        return 3.0
    if f < 0.15:
        return 2.7
    if f < 0.55:
        return 2.4 - (f - 0.15) * 2.0
    if f < 0.9:
        return 1.6 - (f - 0.55) * 1.6
    return 1.3


def car(col, kind='car'):
    if kind == 'van':
        return van(col)
    if kind == 'truck':
        return pickup(col)
    w, h = 46, 26
    im = Img(w, h)
    wl, wr, wy = 10, 35, 21
    # lower body
    for x in range(1, 45):
        top = 12 if 4 <= x <= 41 else {1: 15, 2: 14, 3: 13, 42: 12, 43: 13, 44: 14}[x]
        bot = 21 if 3 <= x <= 42 else 20
        for y in range(top, bot + 1):
            v = paint_t(y, top, bot) + (0.2 if x < 12 else 0) - (0.2 if x > 38 else 0)
            im.p(x, y, tone(col, v, x, y))
        im.p(x, top, C(col, 3))
    # cabin
    for y in range(3, 12):
        xl = 16 - (y - 3) * 6 // 8
        xr = 29 + (y - 3) * 7 // 8
        for x in range(xl, xr + 1):
            if y <= 4:
                im.p(x, y, C(col, 3) if y == 3 else tone(col, 2.6, x, y))
            elif x in (xl, xr) or x in (23, 24) or y == 11:
                im.p(x, y, tone(col, 1.6 if x != xl else 2.4, x, y))
            else:
                im.p(x, y, glass_px(x, y, 5, 10))
    for x in range(11, 37):                                   # chrome strip under the windows
        im.p(x, 11, C('white', 2) if x < 30 else C('white', 1))
    for x, y in ((17, 3), (18, 3), (6, 12), (7, 12), (5, 13)):
        im.p(x, y, C('white', 3))                             # glints on roof and wing
    for x in (15, 25, 34):                                    # door shut lines
        for y in range(12, 20):
            im.p(x, y, C(col, 0)); im.p(x + 1, y, C(col, 3) if y < 15 else tone(col, 2.0, x + 1, y))
    for x in (20, 30):                                        # handles
        im.p(x, 14, C('white', 3)); im.p(x + 1, 14, C('white', 1)); im.p(x, 15, C(col, 0)); im.p(x + 1, 15, C(col, 0))
    for x in range(3, 43):                                    # rubbing strip
        if not 8 < x < 13 and not 32 < x < 38:
            im.p(x, 17, C('white', 1) if x % 7 else C('white', 2))
    im.p(13, 10, C(col, 3)); im.p(14, 10, C(col, 2)); im.p(13, 11, C(col, 1))   # mirror
    for y in (14, 15):                                        # lamps and bumpers
        im.p(1, y, C('white', 3)); im.p(2, y, C('white', 2) if y == 15 else C('white', 3))
    im.p(2, 16, C('orange', 2))
    for y in (13, 14, 15):
        im.p(44, y, C('red', 3 if y == 13 else 2)); im.p(43, y, C('red', 2) if y > 13 else C('red', 3))
    for x in list(range(0, 4)) + list(range(42, 46)):
        im.p(x, 18, C('white', 3) if x in (0, 1, 42) else C('white', 2)); im.p(x, 19, C('white', 1)); im.p(x, 20, C('slate', 1))
    im.p(45, 21, C('slate', 2)); im.p(44, 21, C('slate', 1))
    for cx in (wl, wr):
        arch(im, cx, wy, 4.6)
        wheel(im, cx, wy, 4.6)
    return im


def van(col):
    w, h = 48, 32
    im = Img(w, h)
    wl, wr, wy = 10, 38, 27
    for x in range(1, 34):                                    # cargo box
        for y in range(3, 27):
            v = 2.55 - (y - 3) * 0.05 + (0.35 if x == 1 else 0) - (0.4 if (x - 2) % 8 == 7 else 0) + (0.35 if (x - 2) % 8 == 0 and x > 2 else 0)
            im.p(x, y, tone(col, v, x, y))
        im.p(x, 3, C(col, 3)); im.p(x, 4, C(col, 3) if x < 6 else C(col, 2)); im.p(x, 5, C(col, 1))
        im.p(x, 26, C(col, 0))
    pan, ink = ('blue', 'white') if col == 'white' else ('white', col)
    face(im, 5, 9, 22, 9, pan, 2.4 if pan == 'blue' else 2.8, 0.4)
    for y, xs in ((11, range(7, 20)), (13, range(7, 25)), (15, range(7, 16))):
        for x in xs:
            if (x * 3 + y) % 7 not in (0,):
                im.p(x, y, C(ink, 3 if pan == 'blue' else 1) if y == 11 else C(ink, 2 if pan == 'blue' else 0))
    ball(im, 23, 12, 2.2, 2.2, 'red' if col == 'white' else 'orange', 1.0, 3.0)  # logo
    for y in range(6, 26):                                    # sliding-door shut line and rail
        im.p(29, y, C(col, 0)); im.p(30, y, C(col, 3) if y < 12 else tone(col, 2.2, 30, y))
    for x in range(5, 29):
        im.p(x, 20, C(col, 1))
    im.p(27, 16, C('white', 3)); im.p(27, 17, C('slate', 1))
    for x in range(34, 47):                                   # cab
        top = 8 if x <= 40 else 8 + (x - 40) * 8 // 6
        for y in range(top, 27):
            v = paint_t(y, 17, 26) if y >= 17 else 2.6
            im.p(x, y, tone(col, v, x, y))
        im.p(x, top, C(col, 3))
    for y in range(10, 16):                                   # side window and windscreen edge
        xr = 40 + (y - 9) * 6 // 8
        for x in range(36, xr):
            im.p(x, y, glass_px(x, y, 10, 15))
        im.p(xr, y, C(col, 1))
    for x in range(35, 47):
        im.p(x, 16, C('white', 1))
    for y in range(16, 26):
        im.p(34, y, C(col, 0))
    im.p(35, 9, C('white', 3)); im.p(36, 9, C('white', 3)); im.p(3, 4, C('white', 3)); im.p(4, 4, C('white', 3))
    im.p(38, 18, C('white', 3)); im.p(39, 18, C('white', 1)); im.p(38, 19, C(col, 0))
    im.p(34, 12, C(col, 3)); im.p(33, 12, C(col, 2)); im.p(33, 13, C(col, 1))   # mirror
    for y in (18, 19):
        im.p(46, y, C('white', 3)); im.p(45, y, C('white', 3) if y == 18 else C('white', 2))
    im.p(46, 20, C('orange', 2)); im.p(1, 7, C('red', 3)); im.p(1, 8, C('red', 2)); im.p(1, 22, C('red', 2)); im.p(1, 23, C('red', 1))
    for x in list(range(0, 4)) + list(range(43, 48)):
        im.p(x, 24, C('white', 3) if x in (0, 43) else C('white', 2)); im.p(x, 25, C('white', 1)); im.p(x, 26, C('slate', 1))
    for cx in (wl, wr):
        arch(im, cx, wy, 4.6)
        wheel(im, cx, wy, 4.6)
    return im


def pickup(col):
    w, h = 46, 28
    im = Img(w, h)
    wl, wr, wy = 10, 36, 23
    for x in range(1, 46):                                    # lower body: bed side and cab
        top = 14 if x < 28 else 16 if x > 40 else 14
        if x >= 44:
            top = 17
        for y in range(top, 24):
            v = paint_t(y, top, 23) + (0.2 if x < 6 else 0)
            im.p(x, y, tone(col, v, x, y))
        im.p(x, top, C(col, 3))
    for y in range(7, 16):                                    # cab
        xl, xr = 28, 37 + max(0, (y - 8)) * 5 // 7
        for x in range(xl, xr + 1):
            if y == 7:
                if 29 <= x <= 37:
                    im.p(x, y, C(col, 3))
                continue
            if 30 <= x <= xr - 1 and 9 <= y <= 13 and x != 34:
                im.p(x, y, glass_px(x, y, 9, 13))
            else:
                im.p(x, y, tone(col, 2.6 if x < 33 else 2.0, x, y))
    for x in range(29, 44):
        im.p(x, 14, C('white', 1))
    for y in range(14, 23):                                   # bed / cab gap, door line
        im.p(27, y, C(col, 0)); im.p(38, y, C(col, 0)); im.p(39, y, tone(col, 2.6, 39, y))
    im.p(35, 16, C('white', 3)); im.p(36, 16, C('white', 1))
    for x in range(2, 27, 6):                                 # bed stake pockets
        im.p(x, 15, C(col, 1)); im.p(x, 16, C(col, 0))
    # the load
    for i, (x0, y0, ww, hh, mat) in enumerate(((3, 6, 8, 8, 'thatch'), (12, 8, 7, 6, 'plank'), (19, 5, 8, 9, 'thatch'))):
        if mat == 'thatch':                                   # a straw bale with its twine
            for y in range(y0, y0 + hh):
                for x in range(x0, x0 + ww):
                    v = 2.4 + (0.6 if y == y0 else 0) + (0.3 if x == x0 else -0.6 if x == x0 + ww - 1 else 0) - (y - y0) * 0.1
                    if hsh(x, y, 4) < 0.18:
                        v -= 0.8
                    im.p(x, y, tone('thatch', v, x, y))
            for y in range(y0, y0 + hh):
                im.p(x0 + 2, y, C('wood', 1)); im.p(x0 + ww - 3, y, C('wood', 1))
        elif mat == 'plank':                                  # a slatted crate
            face(im, x0, y0, ww, hh, 'plank', 2.3, 0.4)
            for y in range(y0 + 2, y0 + hh, 2):
                for x in range(x0 + 1, x0 + ww - 1):
                    im.p(x, y, C('plank', 0))
        else:                                                 # a sack lying on top
            ball(im, x0 + ww / 2, y0 + hh / 2, ww / 2, hh / 2, 'cream', 0.6, 3.0)
            im.p(x0 + 1, y0 + hh // 2, C('thatch', 0)); im.p(x0, y0 + hh // 2, C('thatch', 1))
    im.p(30, 8, C('white', 3)); im.p(31, 8, C('white', 3)); im.p(3, 15, C('white', 3)); im.p(4, 15, C('white', 3))
    for y in (17, 18):
        im.p(45, y, C('white', 3)); im.p(1, y, C('red', 3 if y == 17 else 2))
    for x in list(range(0, 4)) + list(range(42, 46)):
        im.p(x, 21, C('white', 3) if x in (0, 42) else C('white', 2)); im.p(x, 22, C('white', 1))
    for cx in (wl, wr):
        arch(im, cx, wy, 4.6)
        wheel(im, cx, wy, 4.6)
    return im


# ───────────── skips, bins, boats, gables ─────────────
def skip(col):
    im = Img(32, 24)
    top, bot = 10, 21
    # the load first, heaped above the rim: rubble, brick ends, earth, a sack, a plank
    for x0, y0, ww, hh, mat in ((3, 6, 5, 4, 'cobble'), (19, 5, 6, 5, 'cobble'), (7, 4, 5, 4, 'brick'), (10, 5, 6, 5, 'dirt'), (15, 3, 5, 5, 'plaza'),
                                (23, 6, 5, 4, 'brick'), (26, 7, 4, 3, 'dirt'), (12, 2, 4, 3, 'cobble'), (5, 8, 4, 2, 'dirt'), (17, 7, 4, 3, 'brick')):
        for y in range(y0, y0 + hh):
            for x in range(x0, x0 + ww):
                v = 2.9 if y == y0 else 2.3 - (y - y0) * 0.3
                if x == x0 + ww - 1:
                    v -= 0.7
                elif x == x0:
                    v += 0.3
                im.p(x, y, tone(mat, v, x, y))
    for i in range(10):                                       # a plank sticking out
        im.p(17 + i, 6 - i // 2, C('plank', 3)); im.p(17 + i, 7 - i // 2, C('plank', 1))
    ball(im, 7.5, 5, 3, 2.6, 'dark', 1.0, 3.2, C('slate', 2))  # a rubbish sack
    im.p(7, 2, C('dark', 3)); im.p(8, 2, C('dark', 2))
    for y in range(top, bot + 1):                             # the steel body, sloped ends, ribs
        k = (y - top) * 5 // (bot - top)
        xl, xr = 1 + k, 30 - k
        for x in range(xl, xr + 1):
            end = x < xl + 3 or x > xr - 3
            v = 2.5 - (y - top) * 0.08
            if end:
                v += 0.3 if x < 15 else -0.8
            else:
                rx = (x - 4) % 6
                v += 0.6 if rx == 0 else -0.7 if rx == 1 else 0
            im.p(x, y, tone(col, v, x, y))
        if y > top + 1:
            im.p(xl, y, C(col, 3)); im.p(xr, y, C(col, 0))
    for x in range(0, 32):                                    # the rolled rim and the shadow under it
        im.p(x, top - 1, C(col, 3) if x < 26 else C(col, 2)); im.p(x, top, C(col, 2) if x < 30 else C(col, 1)); im.p(x, top + 1, C(col, 0))
    for x in (0, 31):                                         # lifting lugs
        im.p(x, top + 2, C('slate', 2) if x == 0 else C('slate', 1)); im.p(x, top + 3, C('slate', 1) if x == 0 else C('slate', 0))
    for x in range(4, 28):                                    # runners
        im.p(x, bot + 1, C('slate', 1) if x % 6 else C('slate', 2)); im.p(x, bot + 2, C('dark', 1))
    rust = ('tile', 0), ('brick', 1), ('orange', 0)
    for i, x in enumerate(range(5, 27, 6)):                   # rust bleeding down from the rim at the ribs
        n = 2 + int(hsh(i, len(col)) * 4)
        for j in range(n):
            im.p(x + 1, top + 2 + j, C(*rust[(i + j) % 3]) if j < n - 1 else C(col, 1))
    for x0 in (6 + len(col) % 4, 17, 24 - len(col) % 3):      # rust patches along the foot
        for x in range(x0, x0 + 3):
            im.p(x, bot, C('tile', 0)); im.p(x, bot - 1, C('brick', 1) if x == x0 + 1 else im.get(x, bot - 1)[:3])
    for x in (10, 21):                                        # a dent: lit lip over a shadow
        im.p(x, 15, C(col, 3)); im.p(x + 1, 15, C(col, 3)); im.p(x, 16, C(col, 0)); im.p(x + 1, 16, C(col, 1))
    return im


def dustbin(k):
    im = Img(16, 22)
    if k < 2:                                                 # galvanised bin with ribs and a domed lid
        for x in range(2, 13):
            u = (x - 2 + 0.5) / 11
            for y in range(7, 21):
                v = cylt(u, 0.6, 3.0) - (0.6 if y in (10, 16) else 0) + (0.5 if y in (11, 17) else 0)
                im.p(x, y, tone('white' if v > 1.6 else 'slate', v + (0 if v > 1.6 else 1.0), x, y))
        for x in range(1, 14):
            u = (x - 1 + 0.5) / 13
            im.p(x, 6, C('white', 3) if u < 0.5 else C('white', 2) if u < 0.8 else C('white', 0))
            im.p(x, 7, C('slate', 2))
        for x in range(3, 12):
            u = (x - 3 + 0.5) / 9
            im.p(x, 5, C('white', 3) if u < 0.6 else C('white', 1))
            if 4 <= x <= 10:
                im.p(x, 4, C('white', 2) if u < 0.6 else C('white', 1))
        for x in range(6, 9):                                 # handle on the lid
            im.p(x, 2, C('slate', 3) if x < 8 else C('slate', 1))
        im.p(5, 3, C('slate', 2)); im.p(9, 3, C('slate', 1))
        im.p(1, 9, C('slate', 2)); im.p(13, 9, C('slate', 1))
        for x in range(2, 13):
            im.p(x, 21, C('slate', 0))
        for x, y in ((4, 18), (11, 13), (10, 19)):            # dents and dirt
            im.p(x, y, C('slate', 2))
        if k:
            ball(im, 12, 18, 3.5, 3.2, 'dark', 1.2, 3.0, C('slate', 2))   # bin bag beside it
            im.p(12, 14, C('dark', 2)); im.p(13, 14, C('dark', 3)); im.p(12, 13, C('dark', 3))
    else:                                                     # wheelie bin
        r = ('leaf', 'blue')[k - 2]
        for y in range(7, 20):
            ins = (y - 7) // 9
            for x in range(3 + ins, 13 - ins):
                v = 2.4 - (y - 7) * 0.05 + (0.5 if x == 3 + ins else -0.9 if x == 12 - ins else -0.35 if x == 11 - ins else 0)
                im.p(x, y, tone(r, v, x, y))
        for x in range(2, 14):                                # lid with its lip
            im.p(x, 4, C(r, 3) if x < 12 else C(r, 2)); im.p(x, 5, C(r, 3) if x == 2 else C(r, 2)); im.p(x, 6, C(r, 0))
        for x in range(3, 13):
            im.p(x, 3, C(r, 2))
        for x in range(4, 12):                                # handle bar behind
            im.p(x, 2, C('slate', 2) if x < 9 else C('slate', 1))
        for y in (9, 10):
            for x in range(5, 11):
                im.p(x, y, C(r, 1) if y == 10 else C(r, 3))  # front grip moulding
        for x in range(6, 10):                                # sticker with the house number
            for y in (12, 13, 14):
                im.p(x, y, C('white', 3) if y == 12 or x == 6 else C('white', 2))
        im.p(7, 13, C('slate', 0)); im.p(8, 13, C('slate', 0)); im.p(8, 14, C('slate', 1))
        for x in (4, 10):
            ball(im, x + 1, 20, 1.6, 1.6, 'dark', 1.0, 3.0)
    return im


def boatstand(col):
    """A clinker-built boat laid up on two trestles: gunwale, overlapping strakes, boot-top, antifouling."""
    im = Img(46, 26)
    prof = {}
    for x in range(2, 44):
        u = (x - 2) / 41.0
        sheer = int(round(7 - 4 * u ** 4 - 1.2 * (1 - u) ** 3))
        keel = int(round(18 - 9 * u ** 5 - 3 * (1 - u) ** 4))
        prof[x] = (sheer, keel)
        for y in range(sheer, keel + 1):
            f = (y - sheer) / max(1, keel - sheer)
            if y == sheer:
                c = C('wood', 3) if x < 40 else C('wood', 2)
            elif y == sheer + 1:
                c = C('wood', 1)
            elif y < 13:
                ph = (y - sheer - 2) % 3
                v = (2.8, 2.3, 1.6)[ph] - u * 0.3
                c = tone(col, v, x, y)
            elif y == 13:                                     # boot-top: the waterline is level
                c = C('white', 3) if x < 36 else C('white', 2)
            elif y == keel:
                c = C('wood', 0)
            else:
                c = tone('tile', 2.0 - (y - 14) * 0.35, x, y)
            im.p(x, y, c)
    for y in range(prof[2][0], prof[2][1] + 1):               # transom (stern), lit
        im.p(2, y, C(col, 3) if y > prof[2][0] + 1 else C('wood', 3)); im.p(3, y, im.get(3, y)[:3])
    for y in range(prof[43][0] - 1, prof[43][1] + 1):          # stem post (bow)
        im.p(43, y, C('wood', 1)); im.p(44, y + 1, C('wood', 0))
    for x in range(30, 38):                                   # name on the bow quarter
        if x % 4:
            im.p(x, prof[x][0] + 3, C('white', 3))
    for x in (6, 7, 8):
        im.p(x, prof[x][0] + 2, C('white', 3))                # glint on the paint
    for x0 in (11, 32):                                       # trestles: beam under the keel, splayed legs
        by = prof[x0][1] + 1
        for x in range(x0 - 4, x0 + 6):
            im.p(x, by, C('wood', 3) if x < x0 + 3 else C('wood', 2)); im.p(x, by + 1, C('wood', 1))
        for i in range(25 - by - 1):
            y = by + 2 + i
            im.p(x0 - 1 - i // 2, y, C('wood', 3)); im.p(x0 - i // 2, y, C('wood', 1))
            im.p(x0 + 2 + i // 2, y, C('wood', 2)); im.p(x0 + 3 + i // 2, y, C('wood', 0))
        sy = by + 2 + (25 - by) // 2
        for x in range(x0 - 1 - (sy - by - 2) // 2, x0 + 4 + (sy - by - 2) // 2):
            im.p(x, sy, C('wood', 2) if x < x0 + 2 else C('wood', 1))
    return im


def gable(mat):
    im = Img(48, 60)
    for y in range(60):
        hw = min(24, 4 + y * 1.3) if y < 16 else 24
        x0, x1 = int(24 - hw), int(24 + hw)
        for x in range(x0, x1):
            if y >= 53:                                       # stone plinth
                v = 2.3 - (y - 53) * 0.15 - (1.0 if y == 56 or (x + (4 if y > 56 else 0)) % 8 == 7 else 0)
                im.p(x, y, C('cobble', 3) if y == 53 else tone('cobble', v, x, y))
            elif mat == 'brick':
                pass
            else:
                n = cloud(x, y, 0, 4.5)
                v = 2.05 + (n - 0.5) * 2.0 + (0.8 if y < 17 else 0.4 if y < 20 else 0)   # weathered render, lit under the verge
                if y > 44:
                    v -= 0.5 if y > 47 else 0.25              # damp creeping up from the plinth
                im.p(x, y, tone('cream', v, x, y))
    if mat == 'brick':
        for y in range(53):                                   # brickwork, course by course, darker towards the plinth
            hw = min(24, 4 + y * 1.3) if y < 16 else 24
            x0, x1 = int(24 - hw), int(24 + hw)
            for x in range(x0, x1):
                cv, row = y % 4, y // 4
                off = 4 * (row % 2)
                cu = (x + off) % 8
                if cv == 3:
                    im.p(x, y, C('cobble', 2))
                elif cu == 7:
                    im.p(x, y, C('cobble', 1))
                else:
                    k = hsh((x + off) // 8, row, 3)
                    tb = 2.0 + (-0.45 if k < 0.2 else 0.3 if k > 0.8 else 0.5 if 0.45 < k < 0.55 else 0.0)
                    tb += 0.6 if cv == 0 else -0.5 if cv == 2 else 0
                    tb += 0.3 if cu == 0 else -0.25 if cu == 6 else 0
                    tb -= max(0, (y - 44) * 0.08)
                    im.p(x, y, tone('brick', tb, x, y))
        face(im, 8, 23, 32, 17, 'cream', 2.5, 0.8, 0.2, 0.3)  # a painted advertisement, faded
        for y in range(23, 40):
            for x in range(8, 40):
                if hsh(x, y, 9) < 0.12:
                    im.p(x, y, C('cream', 1))             # flaking paint
        for x in range(10, 38):
            if (x // 4) % 3 != 2:
                im.p(x, 26, C('red', 1)); im.p(x, 27, C('red', 2) if x % 2 else C('red', 1))
        for y, n in ((31, 24), (34, 18)):
            for x in range(12, 12 + n):
                if (x * 5 + y) % 6:
                    im.p(x, y, C('blue', 1))
        for x in range(10, 38):
            im.p(x, 37, C('blue', 2) if x % 4 else C('blue', 1))
        for cx, cy in ((12, 46), (36, 46)):                   # tie-rod anchor plates (an S of iron)
            for dx, dy in ((0, -2), (1, -2), (-1, -1), (0, 0), (1, 1), (-1, 2), (0, 2)):
                im.p(cx + dx, cy + dy, C('slate', 3 if dy < 0 else 1))
            im.p(cx + 1, cy - 1, C('brick', 0)); im.p(cx - 1, cy + 1, C('brick', 0))
    else:
        for x, y in ((14, 20), (15, 21), (15, 22), (16, 23), (16, 24), (17, 25), (38, 40), (37, 41), (37, 42)):
            im.p(x, y, C('cream', 1))                         # cracks in the render
        for x, y in ((10, 33), (11, 33), (10, 34)):
            im.p(x, y, C('brick', 2))
        face(im, 29, 25, 8, 9, 'cream', 1.4, 0.2, 0.0, 0.0)  # window reveal
        for y in range(26, 33):
            for x in range(30, 36):
                im.p(x, y, tone('glass', 2.4 - (y - 26) * 0.2, x, y) if (x + y) % 7 else C('glass', 3))
        for y in range(26, 33):
            im.p(32, y, C('white', 2)); im.p(33, y, C('white', 1))
        for x in range(30, 36):
            im.p(x, 29, C('white', 2))
        for x in range(28, 38):                               # sill
            im.p(x, 34, C('cobble', 3)); im.p(x, 35, C('cobble', 1))
        for y in range(36, 52):                               # rain streak below the sill
            if hsh(y, 3) < 0.6:
                im.p(30 + (y % 2), y, C('cream', 1))
    for y in range(17):                                       # verge: tiles and a bargeboard
        hw = int(min(24, 4 + y * 1.3))
        for d in range(3):
            xl, xr = 24 - hw + d, 23 + hw - d
            im.p(xl, y, C('tile', (3, 2, 0)[d])); im.p(xr, y, C('tile', (1, 1, 0)[d]))
        if y % 3 == 0:
            im.p(24 - hw, y, C('tile', 1)); im.p(23 + hw, y, C('tile', 0))
    for x in range(20, 28):
        im.p(x, 0, C('tile', 3) if x < 24 else C('tile', 2))
    return im


# ───────────── street furniture ─────────────
FLOWER = {'red': ('red', 'red'), 'yellow': ('sand', 'thatch'), 'pink': ('pink', 'pink'), 'purple': ('purple', 'purple'), 'blue': ('blue', 'blue'), 'leaf': ('leaf', 'leaf')}


def foliage(im, cx, cy, rx, ry, seed=0):
    """A clump of leaves: dark under-mass, then shaded leaf clusters of 3x3, lit ones top left."""
    ball(im, cx, cy, rx, ry, 'leaf', 0.3, 1.4)
    for gy in range(int(cy - ry), int(cy + ry) + 1, 2):
        for gx in range(int(cx - rx), int(cx + rx) + 1, 3):
            jx = gx + (1 if (gy // 2) % 2 else 0) + int(hsh(gx, gy, seed) * 2) - 1
            dx, dy = (jx - cx) / rx, (gy - cy) / ry
            if dx * dx + dy * dy > 0.8:
                continue
            l = -(dx * 0.6 + dy * 0.8)
            t = 1.6 + l * 1.1
            for ox, oy, dt in ((0, 0, 0.6), (1, 0, 0), (0, 1, 0), (1, 1, -0.7), (-1, 1, -0.4)):
                im.p(jx + ox, gy + oy, tone('leaf', t + dt, jx + ox, gy + oy))


def blossom(im, x, y, col):
    pr, cr = FLOWER.get(col, (col, col))
    im.p(x, y - 1, C(pr, 3)); im.p(x - 1, y, C(pr, 3)); im.p(x + 1, y, C(pr, 2)); im.p(x, y + 1, C(pr, 1 if pr != 'sand' else 2))
    im.p(x, y, C('orange', 1) if col in ('yellow',) else C('thatch', 3) if col != 'red' else C('sand', 3))


def furniture(kind, col='red'):
    W = {'bicycle': 26, 'handcart': 34, 'crates': 32, 'tubwash': 26, 'gaslamp': 16, 'column': 16}
    H = {'gaslamp': 40, 'column': 38, 'bicycle': 19, 'handcart': 24, 'crates': 27, 'tubwash': 21, 'pillarbox': 24, 'hydrant': 20, 'tub': 21}
    im = Img(W.get(kind, 16), H.get(kind, 22))
    if kind == 'pillarbox':
        cyl(im, 3, 7, 10, 13, 'red', 0.8, 3.0, C('white', 3))
        for x in range(2, 14):                                # cap and its rim
            u = (x - 2 + 0.5) / 12
            im.p(x, 6, C('red', 3) if u < 0.45 else C('red', 2) if u < 0.8 else C('red', 1)); im.p(x, 7, C('red', 0))
        for y in range(2, 6):
            hw = (4.5, 5.2, 5.6, 5.8)[y - 2]
            for x in range(3, 13):
                if abs(x - 7.5) <= hw:
                    l = -((x - 7.5) / 6 * 0.6 + (y - 5) / 4 * 0.8)
                    im.p(x, y, tone('red', 1.8 + l * 1.4, x, y))
        im.p(5, 3, C('white', 3)); im.p(6, 3, C('red', 3))
        for x in range(5, 11):                                # slot with its hood
            im.p(x, 9, C('red', 3)); im.p(x, 10, C('dark', 0)); im.p(x, 11, C('red', 1))
        face(im, 5, 13, 6, 4, 'white', 2.6, 0.3)               # collection plate
        for x in (6, 7, 9):
            im.p(x, 14, C('slate', 1))
        im.p(7, 18, C('gold', 1)); im.p(8, 18, C('gold', 0))   # emblem
        for x in range(2, 14):
            u = (x - 2 + 0.5) / 12
            im.p(x, 20, C('dark', 3) if u < 0.5 else C('dark', 2)); im.p(x, 21, C('dark', 1)); im.p(x, 22, C('dark', 1))
    elif kind == 'column':                                    # advertising column
        for x in range(2, 14):                                # shaft with posters (shaded as a cylinder)
            u = (x - 2 + 0.5) / 12
            ct = cylt(u, 0.9, 3.0) - 2.0
            for y in range(8, 32):
                band = (y - 8) // 8
                pr = ('red', 'blue', 'orange')[band]
                py = (y - 8) % 8
                if py == 0:
                    v = 2.4 + ct
                    im.p(x, y, tone('cream', v, x, y))
                    continue
                if py in (2, 4) and 3 < x < 12 and (x + band) % 4:
                    im.p(x, y, tone('white', 2.4 + ct, x, y))
                    continue
                if band == 1 and py == 6 and 4 < x < 11:
                    im.p(x, y, tone('cream', 2.6 + ct, x, y))
                    continue
                im.p(x, y, tone(pr, 2.2 + ct, x, y))
        for y in range(9, 13):                                # torn corner
            for x in range(10, 10 + (13 - y) // 1):
                if x < 14:
                    im.p(x, y, tone('cream', 2.2 + cylt((x - 2 + 0.5) / 12, 0.9, 3.0) - 2.0, x, y))
        for x in range(1, 15):                                # cornice and dome
            u = (x - 1 + 0.5) / 14
            im.p(x, 6, C('leaf', 3) if u < 0.4 else C('leaf', 2) if u < 0.8 else C('leaf', 1)); im.p(x, 7, C('leaf', 0))
        for y in range(1, 6):
            hw = (2, 3.6, 4.8, 5.6, 6.2)[y - 1]
            for x in range(1, 15):
                if abs(x - 7.5) <= hw:
                    l = -((x - 7.5) / 7 * 0.6 + (y - 5) / 5 * 0.8)
                    im.p(x, y, tone('leaf', 1.7 + l * 1.4, x, y))
        im.p(7, 0, C('gold', 1)); im.p(5, 2, C('leaf', 3)); im.p(6, 2, C('white', 2))
        for x in range(1, 15):
            u = (x - 1 + 0.5) / 14
            im.p(x, 32, C('leaf', 3) if u < 0.4 else C('leaf', 2) if u < 0.8 else C('leaf', 0))
            for y in range(33, 37):
                im.p(x, y, tone('cobble', cylt(u, 0.8, 2.8) - (y - 33) * 0.25, x, y))
    elif kind == 'bicycle':
        r, wy = 5.5, 12
        rw, fw = 6, 20
        bb, S, Hd = (12, 13), (10, 6), (18, 5)

        def wh(x, y, dx, dy, d):
            if d > (r - 1) / r:                               # tyre, its shoulder lit top left
                return C('dark', 3) if dx + dy < -r * 0.75 else C('dark', 1)
            if d > (r - 2) / r:                               # silver rim
                return C('white', 2) if dx + dy < -1 else C('white', 1) if dx + dy < 2 else C('slate', 2)
            if d < 0.2:
                return C('white', 2)
            if abs(dx - dy) < 0.6 or abs(dx + dy) < 0.6:      # spokes
                return C('slate', 2) if dx + dy < 0 else C('slate', 1)
            return None
        if col == 'leaf':                                     # mudguards
            for cx in (rw, fw):
                for a in range(195, 346, 6):
                    x = int(round(cx + math.cos(math.radians(a)) * (r + 0.9)))
                    y = int(round(wy + math.sin(math.radians(a)) * (r + 0.9)))
                    im.p(x, y, C(col, 3 if a < 265 else 2 if a < 310 else 1))
        for cx in (rw, fw):
            disc(im, cx, wy, r, wh)
        line(im, S[0], S[1], rw, wy, C(col, 1))                            # seat stays
        line(im, bb[0], bb[1], rw + 1, wy, C(col, 1))                      # chain stays
        line(im, rw, wy - 1, bb[0], bb[1] - 2, lambda x, y, i: C('slate', 1) if i % 2 else C('slate', 2))   # chain
        line(im, rw, wy + 1, bb[0], bb[1] + 2, lambda x, y, i: C('slate', 1) if i % 2 else C('slate', 0))
        line(im, S[0], S[1], bb[0], bb[1], C(col, 2))                      # seat tube
        line(im, Hd[0], Hd[1] + 2, bb[0], bb[1], C(col, 2))                # down tube
        line(im, Hd[0] - 1, Hd[1] + 2, bb[0] - 1, bb[1] - 1, C(col, 3))
        line(im, S[0], S[1], Hd[0], Hd[1] + 1, C(col, 3))                  # top tube
        for y in range(Hd[1], Hd[1] + 4):                                   # head tube, fork
            im.p(Hd[0], y, C(col, 3)); im.p(Hd[0] + 1, y, C(col, 1))
        line(im, Hd[0] + 1, Hd[1] + 4, fw, wy, C(col, 1))
        for dx, dy in ((0, -1), (1, 0), (0, 1), (-1, 0), (1, -1), (-1, 1), (1, 1), (-1, -1)):   # chainring
            im.p(bb[0] + dx, bb[1] + dy, C('white', 2) if dx + dy < 0 else C('slate', 1))
        im.p(bb[0], bb[1], C('slate', 0))
        im.p(13, 15, C('slate', 2)); im.p(13, 16, C('dark', 3)); im.p(14, 16, C('dark', 2))   # crank, pedal
        im.p(10, 5, C('slate', 2))                                          # seat post, saddle
        for x in range(7, 12):
            im.p(x, 4, C('dark', 3) if x < 10 else C('dark', 2))
        im.p(7, 3, C('wood', 2)); im.p(8, 3, C('wood', 3)); im.p(9, 3, C('wood', 2)); im.p(11, 5, C('dark', 1))
        im.p(18, 4, C('slate', 2)); im.p(18, 3, C('slate', 3))             # stem, bars, grip
        im.p(17, 2, C('slate', 3)); im.p(16, 2, C('slate', 2)); im.p(15, 2, C('dark', 3)); im.p(14, 2, C('dark', 2)); im.p(19, 3, C('slate', 1))
        if col == 'blue':                                     # wicker basket on the front
            for y in range(2, 8):
                for x in range(20, 26):
                    im.p(x, y, C('thatch', 3) if y == 2 else C('thatch', 0) if x == 25 or y == 7 else C('thatch', 2 if (x + y) % 2 else 1))
            im.p(21, 1, C('leaf', 3)); im.p(22, 1, C('leaf', 2)); im.p(23, 1, C('red', 2)); im.p(22, 0, C('leaf', 1))
        elif col == 'red':                                    # rack over the rear wheel, a bell
            for x in range(2, 10):
                im.p(x, 5, C('slate', 3) if x < 6 else C('slate', 2))
            line(im, 3, 6, 5, 11, C('slate', 1))
            im.p(16, 1, C('gold', 1)); im.p(16, 0, C('gold', 0))
        # only the wheels get a rim: everything between the tubes and spokes stays open
        im.holes = set()
        for y in range(im.h):
            for x in range(im.w):
                if not im.get(x, y)[3]:
                    dmin = min(math.hypot(x - cx, y - wy) for cx in (rw, fw))
                    if dmin < r + 0.4 or not (dmin < r + 1.3 or y < 6):
                        im.holes.add((x, y))
    elif kind == 'gaslamp':
        for y in range(34, 40):                               # stepped plinth
            hw = 4 if y >= 37 else 3
            for x in range(8 - hw, 8 + hw):
                u = (x - (8 - hw) + 0.5) / (2 * hw)
                im.p(x, y, tone('dark', cylt(u, 0.6, 3.0), x, y) if y not in (34, 37) else C('slate', 2 if u < 0.6 else 1))
        for y in range(14, 34):                               # fluted shaft
            im.p(6, y, C('dark', 3)); im.p(7, y, C('slate', 2) if y % 4 else C('slate', 1)); im.p(8, y, C('dark', 2)); im.p(9, y, C('dark', 1))
        for y in (24, 25):
            for x in range(5, 11):
                im.p(x, y, C('slate', 2) if x < 7 else C('dark', 2) if y == 24 else C('dark', 1))
        for x in range(2, 14):                                # ladder bar
            im.p(x, 14, C('slate', 2) if x < 8 else C('dark', 2)); im.p(x, 15, C('dark', 1))
        im.p(2, 13, C('slate', 2)); im.p(13, 13, C('dark', 2))
        for y in range(4, 12):                                # lantern: four panes in a frame
            for x in range(3, 13):
                fr = x in (3, 12) or y in (4, 11) or x == 8
                if fr:
                    im.p(x, y, C('slate', 2) if x < 8 and x != 8 else C('dark', 2))
                else:
                    g = 3 if (x < 8 and y < 8) else 2
                    im.p(x, y, C('yellow', g) if (x + y) % 5 else C('lava', 3))
        for x in range(4, 12):                                # tapering foot and the roof
            im.p(x, 12, C('dark', 2) if x > 7 else C('slate', 1))
        for x in range(5, 11):
            im.p(x, 13, C('dark', 1))
        for y, hw in ((3, 6), (2, 4), (1, 2)):
            for x in range(8 - hw, 8 + hw):
                im.p(x, y, C('slate', 3) if x < 8 - hw + 2 else C('slate', 2) if x < 8 else C('dark', 2))
        im.p(7, 0, C('slate', 3)); im.p(8, 0, C('dark', 2))
    elif kind == 'hydrant':
        cyl(im, 4, 8, 8, 10, 'red', 0.8, 3.0, C('white', 3))
        for x in range(3, 13):                                # collar
            u = (x - 3 + 0.5) / 10
            im.p(x, 7, C('red', 3) if u < 0.5 else C('red', 2)); im.p(x, 8, C('red', 1) if u < 0.8 else C('red', 0))
        for y in range(3, 7):                                 # dome and nut
            hw = (2.6, 3.4, 3.8, 4.0)[y - 3]
            for x in range(3, 13):
                if abs(x - 7.5) <= hw:
                    l = -((x - 7.5) / 4 * 0.6 + (y - 6) / 3 * 0.8)
                    im.p(x, y, tone('red', 1.8 + l * 1.2, x, y))
        im.p(6, 4, C('white', 3))
        for x in range(6, 10):
            im.p(x, 1, C('slate', 3) if x < 8 else C('slate', 2)); im.p(x, 2, C('slate', 1))
        for x0, lit in ((1, True), (12, False)):              # outlets with caps and chain
            for y in range(10, 14):
                for x in range(x0, x0 + 3):
                    v = 2.6 - (y - 10) * 0.4 + (0.3 if lit else -0.5)
                    im.p(x, y, tone('red', v, x, y))
            im.p(x0 if lit else x0 + 2, 10, C('red', 3) if lit else C('red', 1))
        im.p(2, 14, C('slate', 2)); im.p(3, 15, C('slate', 1)); im.p(13, 14, C('slate', 1))
        for x in range(2, 14):                                # base flange with bolts
            u = (x - 2 + 0.5) / 12
            im.p(x, 18, C('red', 2) if u < 0.5 else C('red', 1)); im.p(x, 19, C('red', 0))
        for x in (3, 7, 11):
            im.p(x, 18, C('slate', 3)); im.p(x + 1, 18, C('slate', 1))
    elif kind == 'tub':
        for y in range(12, 20):                               # terracotta pot, tapering
            ins = (y - 12) // 4
            for x in range(2 + ins, 14 - ins):
                u = (x - 2 - ins + 0.5) / (12 - 2 * ins)
                v = cylt(u, 0.7, 2.9) - (y - 12) * 0.06
                if y == 16:
                    v += 0.4
                if y == 17:
                    v -= 0.4
                im.p(x, y, tone('tile', v, x, y))
        for x in range(1, 15):                                # rolled rim
            u = (x - 1 + 0.5) / 14
            im.p(x, 10, C('tile', 3) if u < 0.6 else C('tile', 2)); im.p(x, 11, tone('tile', cylt(u, 0.8, 2.6), x, 11)); im.p(x, 12, C('tile', 0))
        for x in range(4, 12):
            im.p(x, 20, C('tile', 0))
        foliage(im, 8, 6.5, 7, 4.5, seed=len(col))
        for x, y in ((3, 5), (5, 3), (6, 6), (10, 3), (12, 5), (10, 6), (13, 8)):   # blossoms in two clusters and a straggler
            blossom(im, x, y, col)
        im.p(4, 11, C('white', 3))                            # glaze glint on the rim
    elif kind == 'handcart':
        for y in range(10, 17):                               # the box: side boards with grain
            for x in range(3, 27):
                b = (y - 10) // 3
                v = 2.4 - b * 0.35 + (0.5 if (y - 10) % 3 == 0 else 0) - (0.7 if (y - 10) % 3 == 2 else 0)
                if hsh(x // 3, y, 2) < 0.12:
                    v -= 0.5
                im.p(x, y, tone('plank', v, x, y))
        for y in range(9, 18):                                # corner posts
            for x0 in (3, 25):
                im.p(x0, y, C('wood', 3)); im.p(x0 + 1, y, C('wood', 1))
        for x in range(26, 34):                               # shafts with a grip
            y = 13 + (x - 26) // 3
            im.p(x, y, C('wood', 3)); im.p(x, y + 1, C('wood', 1))
        im.p(33, 14, C('dark', 3)); im.p(33, 15, C('dark', 2))
        for y in range(17, 24):                               # prop leg
            im.p(24, y, C('wood', 2)); im.p(25, y, C('wood', 0))
        # load: three baskets of produce
        prod = ((col if col != 'yellow' else 'thatch', 0), ('leaf', 1), ('orange', 2))
        for i, (r, _) in enumerate(prod):
            x0 = 4 + i * 7
            for y in range(6, 10):                            # wicker
                for x in range(x0, x0 + 7):
                    im.p(x, y, C('thatch', 3 if y == 6 else 2 if (x + y) % 2 else 1) if x < x0 + 6 else C('thatch', 0))
            for k_ in range(4):                               # fruit heaped on top
                fx, fy = x0 + 1 + (k_ % 2) * 3 + (k_ // 2), 5 - (k_ // 2) * 2 + (k_ % 2)
                ball(im, fx + 0.5, fy, 1.6, 1.4, r, 1.0, 3.0 if r != 'orange' else 2.2)
        ball(im, 12.5, 18.5, 5.8, 5.8, 'slate', 0.8, 3.0)       # big wheel: iron tyre, wooden spokes, hub
        disc(im, 12.5, 18.5, 4.6, lambda x, y, dx, dy, d: C('wood', 3) if (abs(dx) < 0.6 or abs(dy) < 0.6 or abs(abs(dx) - abs(dy)) < 0.7) and dx + dy < 0 else C('wood', 1) if (abs(dx) < 0.6 or abs(dy) < 0.6 or abs(abs(dx) - abs(dy)) < 0.7) else C('dark', 1))
        disc(im, 12.5, 18.5, 1.4, lambda x, y, dx, dy, d: C('slate', 3) if dx + dy < 0 else C('slate', 1))
    elif kind == 'crates':                                    # stacked market crates, fruit in the top ones
        def crate(x0, y0, ww, hh, fruit):
            for y in range(y0, y0 + hh):
                for x in range(x0, x0 + ww):
                    sl = (y - y0 - 3) % 4
                    if y < y0 + 3:                            # open top: rim and the dark inside
                        v = None
                    elif x in (x0, x0 + ww - 1):
                        v = 2.8 if x == x0 else 1.2
                    elif sl == 3:
                        im.p(x, y, C('wood', 0))
                        continue
                    else:
                        v = 2.5 - sl * 0.35 - (y - y0) * 0.03 - (0.5 if x > x0 + ww - 4 else 0)
                        if hsh(x // 2, y, x0) < 0.1:
                            v -= 0.6
                    if v is not None:
                        im.p(x, y, tone('plank', v, x, y))
            for x in range(x0, x0 + ww):
                im.p(x, y0, C('plank', 3)); im.p(x, y0 + 1, C('wood', 0)); im.p(x, y0 + 2, C('plank', 1) if x not in (x0, x0 + ww - 1) else C('plank', 2))
            for k_ in range(ww // 3):                          # fruit showing over the rim
                fx = x0 + 2 + k_ * 3
                ball(im, fx, y0, 1.6, 1.5, fruit, 1.0, 3.0 if fruit != 'orange' else 2.2)
            for x, y in ((x0 + 1, y0 + 4), (x0 + ww - 2, y0 + 4), (x0 + 1, y0 + hh - 2), (x0 + ww - 2, y0 + hh - 2)):
                im.p(x, y, C('slate', 2))
        crate(1, 13, 15, 13, 'red')
        crate(16, 13, 15, 13, 'leaf')
        crate(8, 2, 15, 11, 'orange')
        for x in range(1, 31):
            im.p(x, 26, C('wood', 0))
        for x in range(8, 23):
            im.p(x, 13, C('wood', 0) if im.get(x, 13)[3] else C('wood', 0))   # contact under the top crate
    elif kind == 'tubwash':
        for y in range(9, 20):                                # staved tub with iron hoops
            ins = 0 if y < 16 else 1
            for x in range(2 + ins, 20 - ins):
                u = (x - 2 + 0.5) / 18
                v = cylt(u, 0.8, 2.8) - (0.6 if (x - 2) % 3 == 2 else 0)
                im.p(x, y, tone('plank', v, x, y))
            if y in (11, 17):
                for x in range(2 + ins, 20 - ins):
                    im.p(x, y, C('slate', 2) if x < 12 else C('slate', 1))
        for x in range(2, 20):                                # rim and soapy water
            im.p(x, 8, C('plank', 3) if x < 14 else C('plank', 2))
        for x in range(3, 19):
            im.p(x, 7, tone('foam', 1.2 + (0.8 if (x * 3) % 5 == 0 else 0), x, 7))
            if 5 < x < 16:
                im.p(x, 6, C('foam', 2) if x % 3 else C('foam', 1))
        ball(im, 6, 5, 2.4, 1.6, 'foam', 0.8, 2.4)
        ball(im, 12, 5, 1.6, 1.2, 'foam', 0.8, 2.4)
        for x in range(3, 8):                                 # a shirt hung over the rim
            for y in range(8, 14 - (x % 2)):
                im.p(x, y, tone('blue', 2.6 - (y - 8) * 0.25 - (0.5 if x == 7 else 0), x, y))
        for y in range(1, 19):                                # washboard leaning on it
            for x in range(19, 25):
                if x in (19, 24) or y < 3 or y > 15:
                    im.p(x, y, C('wood', 3) if x == 19 or y == 1 else C('wood', 1))
                else:
                    im.p(x, y, C('white', 3) if y % 2 else C('white', 1))
        for x in range(3, 20):
            im.p(x, 20, C('plank', 0))
    return im


def build():
    if _out:
        return _out
    for k in ('brick', 'stone', 'plaster', 'private', 'ivy', 'tin'):
        add('rim_wall_' + k, wall(k))
    for k in ('wood', 'iron'):
        add('rim_gate_' + k, gate(k), (2, 1))
    for k in ('plank', 'iron', 'white', 'site'):
        add('rim_fence_' + k, fence(k))
    for k in ('noentry', 'private', 'danger'):
        add('rim_sign_' + k, sign(k))
    for c in ('red', 'blue', 'cream', 'teal'):
        add('rim_car_' + c, car(c), (3, 1))
    add('rim_van_white', car('white', 'van'), (3, 1)); add('rim_van_leaf', car('leaf', 'van'), (3, 1)); add('rim_truck_blue', car('blue', 'truck'), (3, 1)); add('rim_truck_orange', car('orange', 'truck'), (3, 1))
    for c in ('leaf', 'slate', 'orange'):
        add('rim_skip_' + c, skip(c), (2, 1))
    for k in range(4):
        add('rim_bin%d' % k, dustbin(k))
    for c in ('blue', 'red', 'teal'):
        add('rim_boat_' + c, boatstand(c), (3, 1))
    add('rim_gable_brick', gable('brick'), (3, 1)); add('rim_gable_plaster', gable('plaster'), (3, 1))
    for k, cs, ft in (('pillarbox', ('red',), 1), ('column', ('red',), 1), ('bicycle', ('red', 'blue', 'leaf'), 1), ('gaslamp', ('red',), 1), ('hydrant', ('red',), 1), ('tub', ('red', 'yellow', 'pink', 'purple'), 1),
                      ('handcart', ('red', 'yellow'), 2), ('crates', ('red',), 2), ('tubwash', ('red',), 1)):
        for c in cs:
            add('st_%s%s' % (k, '_' + c if len(cs) > 1 else ''), furniture(k, c), (ft, 1))
    return _out


# rim styles: the pieces a stretch of edge is built from, in order, repeating. Pieces wider than one cell only on N and S edges.
RIM.update({
    'brick': ['rim_wall_brick', 'rim_wall_brick', 'rim_wall_ivy', 'rim_wall_brick', 'rim_gate_wood', 'rim_wall_brick', 'rim_wall_ivy'],
    'plaster': ['rim_wall_plaster', 'rim_wall_plaster', 'rim_wall_private', 'rim_wall_plaster', 'rim_gate_iron', 'rim_wall_plaster'],
    'stone': ['rim_wall_stone', 'rim_wall_stone', 'rim_wall_stone', 'rim_gate_iron', 'rim_wall_stone'],
    'plank': ['rim_fence_plank', 'rim_fence_plank', 'rim_fence_plank', 'rim_sign_private', 'rim_fence_plank'],
    'iron': ['rim_fence_iron', 'rim_fence_iron', 'rim_fence_iron', 'rim_gate_iron', 'rim_fence_iron'],
    'white': ['rim_fence_white'], 'hedge': ['hedge'], 'tin': ['rim_wall_tin', 'rim_wall_tin', 'rim_wall_tin', 'rim_sign_danger'],
    'site': ['rim_fence_site', 'rim_fence_site', 'rim_sign_noentry', 'rim_fence_site', 'rim_fence_site', 'rim_skip_orange'],
    'cars': ['rim_car_red', 'rim_bin0', 'rim_van_white', 'rim_car_blue', 'st_hydrant', 'rim_truck_blue', 'rim_car_cream', 'rim_bin2', 'rim_car_teal', 'rim_van_leaf', 'rim_truck_orange'],
    'bins': ['rim_skip_leaf', 'rim_bin0', 'rim_bin1', 'crate', 'rim_skip_slate', 'rim_bin3', 'barrel', 'stack', 'rim_bin2'],
    'boats': ['rim_boat_blue', 'net_rack', 'rim_boat_red', 'barrel', 'fishrack', 'rim_boat_teal', 'crate', 'net_rack'],
    'gables': ['rim_gable_brick', 'rim_wall_brick', 'rim_gable_plaster', 'rim_wall_plaster', 'rim_wall_plaster'],
    'lowwall': ['lowwall'], 'fence': ['fence'], 'rocks': ['rock_big', 'rock', 'boulder_big', 'rock2', 'rock_moss', 'rock3'],
})
CITY = {'N': ['gables', 'brick', 'cars', 'plaster', 'iron', 'site', 'gables', 'bins', 'plank', 'stone'], 'S': ['iron', 'cars', 'brick', 'bins', 'plank', 'hedge', 'site', 'plaster'],
        'W': ['brick', 'plank', 'bins', 'hedge', 'plaster', 'iron', 'tin'], 'E': ['plaster', 'iron', 'bins', 'brick', 'hedge', 'plank', 'site']}
QUAY = {'N': ['boats', 'tin', 'plank', 'bins', 'gables', 'boats', 'brick'], 'S': ['boats', 'plank', 'bins', 'tin'], 'W': ['plank', 'tin', 'bins', 'brick'], 'E': ['tin', 'plank', 'bins', 'brick']}
COUNTRY = {'N': ['lowwall', 'hedge', 'fence', 'rocks', 'white'], 'S': ['fence', 'lowwall', 'hedge', 'white'], 'W': ['hedge', 'lowwall', 'fence', 'rocks'], 'E': ['lowwall', 'fence', 'hedge', 'rocks']}


# ───────────── houses of the quarters ─────────────
# Every quarter of the port builds differently: (name, directions, width in tiles, building3 arguments).
# Each comes twice: `name` with a door (a house one can enter) and `name`x without (a neighbour's house).
QUARTER = {
    'old_lanes': [('ol_narrow', 4, ('cream', 'slate', 'slate', 3), dict(shutter='wood', dormers=True, chimney=True)), ('ol_gable', 4, ('orange', 'tile', 'tile', 3), dict(shutter='leaf')),
                  ('ol_stone', 5, ('rock', 'slate', 'slate', 2), dict(wtex='stone', chimney=True, shutter='wood')), ('ol_board', 5, ('wood', 'slate', 'slate', 2), dict(wtex='board', lit=True)),
                  ('ol_brick', 5, ('brick', 'tile', 'tile', 2), dict(wtex='brick', chimney=True, shutter='white')), ('ol_low', 6, ('white', 'thatch', 'thatch', 1), dict(chimney=True, shutter='wood'))],
    'market': [('mk_arcade', 7, ('cream', 'tile', 'tile', 3), dict(arcade=True, dormers=True, shutter='leaf')), ('mk_loggia', 6, ('yellow', 'slate', 'slate', 2), dict(arcade=True, trim='white')),
               ('mk_flat', 6, ('white', 'flat', 'cream', 3), dict(trim='gold', awn='blue')), ('mk_bank', 7, ('rock', 'flat', 'slate', 2), dict(wtex='stone', double=True, trim='gold')),
               ('mk_shop', 5, ('pink', 'tile', 'tile', 2), dict(awn='teal', flowers='white')), ('mk_tall', 5, ('blue', 'slate', 'slate', 3), dict(awn='yellow', dormers=True, chimney=True))],
    'terraces': [('te_villa', 7, ('white', 'flat', 'cream', 2), dict(shutter='blue', flowers='pink')), ('te_cube', 5, ('white', 'flat', 'cream', 1), dict(shutter='blue', flowers='yellow')),
                 ('te_tower', 5, ('yellow', 'flat', 'cream', 3), dict(shutter='white')), ('te_hip', 6, ('pink', 'tile', 'tile', 2), dict(hip=True, shutter='white', flowers='white', chimney=True)),
                 ('te_loggia', 6, ('cream', 'tile', 'tile', 1), dict(hip=True, arcade=True)), ('te_blue', 5, ('teal', 'flat', 'cream', 2), dict(shutter='white', awn='white'))],
    'church_hill': [('ch_parsonage', 7, ('white', 'slate', 'slate', 2), dict(hip=True, shutter='leaf', chimney=True, dormers=True)), ('ch_cottage', 5, ('rock', 'thatch', 'thatch', 1), dict(wtex='stone', chimney=True)),
                    ('ch_stone', 6, ('rock', 'slate', 'slate', 2), dict(wtex='stone', shutter='leaf', flowers='pink')), ('ch_alms', 6, ('cream', 'slate', 'slate', 1), dict(arcade=True, hip=True)),
                    ('ch_brick', 5, ('brick', 'slate', 'slate', 2), dict(wtex='brick', shutter='white', chimney=True))],
    'shipyard': [('sy_store', 6, ('brick', 'flat', 'slate', 3), dict(wtex='brick', double=True, door_ramp='plank')), ('sy_shed', 7, ('slate', 'slate', 'slate', 1), dict(wtex='board', double=True, door_ramp='plank')),
                 ('sy_office', 5, ('wood', 'slate', 'slate', 2), dict(wtex='board', chimney=True)), ('sy_loft', 6, ('red', 'slate', 'slate', 2), dict(wtex='board', double=True, door_ramp='plank')),
                 ('sy_brick', 5, ('brick', 'slate', 'slate', 1), dict(wtex='brick', chimney=True, lit=True))],
    'fishers_row': [('fr_red', 4, ('red', 'thatch', 'thatch', 1), dict(wtex='board', door_ramp='plank')), ('fr_blue', 4, ('blue', 'slate', 'slate', 1), dict(wtex='board', door_ramp='plank', chimney=True)),
                    ('fr_teal', 5, ('teal', 'thatch', 'thatch', 1), dict(wtex='board', chimney=True)), ('fr_yellow', 4, ('yellow', 'slate', 'slate', 1), dict(wtex='board', door_ramp='plank')),
                    ('fr_tar', 5, ('dark', 'slate', 'slate', 1), dict(wtex='board', door_ramp='plank', chimney=True)), ('fr_loft', 5, ('white', 'thatch', 'thatch', 2), dict(wtex='board', shutter='blue'))],
}
HOUSES = {n: w for L in QUARTER.values() for n, w, _, _ in L}


def quarter_house(quarter, old_w, door, k):
    """A house of this quarter no wider than the one it replaces (counted through, so neighbours differ)."""
    c = [n for n, w, _, _ in QUARTER[quarter] if w <= old_w] or [min(QUARTER[quarter], key=lambda q: q[1])[0]]
    return c[k % len(c)] + ('' if door else 'x')


def register(reg0):
    import m3, b3_buildings as B3
    spec = [(n, w, a, k) for L in QUARTER.values() for n, w, a, k in L]
    models = [B3.building3(w, *a, **k) for n, w, a, k in spec]
    for M, (n, w, a, k) in zip(models, spec):
        m3.deep_views(M, n, n + 'x')
    done = B3.render_all(models)
    for i, (n, w, a, k) in enumerate(spec):
        M = models[i]
        M.render = (lambda kk, outline=True, i=i: done[(i, kk)])
        for nm, door in ((n, True), (n + 'x', False)):
            def reg(name, im, foot=(1, 1), flat=False, door=False):
                W3.NAMES.add(name)
                reg0(name, im, foot, flat=flat, door=door)
            m3.register8(reg, nm, M, door=door, dirs=(0, 1, 7))
        del M.render
    for name, im, foot, flat in build():
        W3.NAMES.add(name)
        reg0(name, im, foot, flat=flat)


if __name__ == '__main__':
    import sys
    from PIL import Image
    L = build()
    sheet = Image.new('RGBA', (900, 150), (96, 130, 96, 255))
    x, y = 2, 2
    for name, im, foot, flat in L:
        if x + im.w + 3 > 900:
            x, y = 2, y + 64
        sheet.alpha_composite(im.im, (x, y + 60 - im.h))
        x += im.w + 3
    sheet.save(sys.argv[1])
    print(len(L), 'sprites')
