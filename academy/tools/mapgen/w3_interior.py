# -*- coding: utf-8 -*-
"""Second generation of room furnishings: many more kinds of furniture, rugs, wall pieces and window shapes, so that
no two rooms need look alike. Every painter is parametric (wood, cloth colour, load), so one shape comes in several
makes; rooms.py picks them by house and character.

    python3 w3_interior.py out.png         contact sheet of everything registered here

Names: i_x… furniture (stands on the floor), i_hang_… wall pieces, i_win_… windows (hang on the upper wall face; their
glass uses the `glass` ramp, so indoor.py shows the evening and night sky in them), i_rug2_… rugs (flat).
All of them are registered as `newer` sprites: they are packed below the first-generation sprites on the sheet.

Shading follows the house rules: light from the top left, four tones per material (top faces lightest, fronts in the
middle tone, the right side and the floor edge dark), 2x2 dither bands between tones on larger faces, joints and creases
in the shade tone of the material, a selective outline (the material's darkest tone on the lit top/left rim, the house
outline on the shaded bottom/right rim). Only `glass` is window glass (mirrors and display cases use MIRROR), and the
glowing ramps (yellow, lava, gold[2:], orange[3]) are kept for flames, lamps and screens; brass uses BRASS."""
import math
from pal import RAMP, OUTLINE, tone, Img
import objects as O
from interior import slab

NAMES = set()
CAT = {}                                                     # family -> [names] (rooms.py chooses from these)
CLOTH = ['red', 'blue', 'teal', 'purple', 'pink', 'yellow', 'orange', 'leaf']
WOODS = ['wood', 'plank', 'thatch']
_out = []

# ───────────────────────── ramps and shading helpers ─────────────────────────
# Mixed ramps built only from palette tones (dark -> light).
BRASS = [RAMP['gold'][0], RAMP['gold'][1], RAMP['thatch'][3], RAMP['sand'][3]]          # brass that does not glow at night
MIRROR = [RAMP['slate'][2], RAMP['sea'][1], RAMP['sea'][3], RAMP['foam'][1]]            # mirror and display glass (not a window)
YEL = [RAMP['thatch'][1], RAMP['thatch'][2], RAMP['thatch'][3], RAMP['sand'][3]]        # yellow cloth and paint that does not glow
STEEL = [RAMP['slate'][1], RAMP['slate'][3], RAMP['white'][0], RAMP['white'][2]]        # polished metal (pans, chrome)
IRON = [RAMP['dark'][1], RAMP['slate'][0], RAMP['slate'][1], RAMP['slate'][2]]          # cast iron
FLAME = [RAMP['lava'][1], RAMP['lava'][2], RAMP['yellow'][2], RAMP['yellow'][3]]        # fire (glows)
WATER = [RAMP['deep'][2], RAMP['sea'][1], RAMP['sea'][2], RAMP['sea'][3]]
SOOT = [RAMP['dark'][0], RAMP['dark'][1], RAMP['dark'][2], RAMP['dark'][3]]


def R(r):
    if isinstance(r, str):
        return YEL if r == 'yellow' else RAMP[r]
    return r


def C(r, i):
    """Tone i of a ramp ('yellow' is the non-glowing YEL; pass RAMP['yellow'] itself for light)."""
    r = R(r)
    return r[max(0, min(len(r) - 1, i))]


def T(r, t, x=0, y=0):
    """Tone at a fractional ramp position; between two tones a 2x2 checker."""
    r = R(r)
    t = max(0.0, min(len(r) - 1, t))
    i = int(t)
    f = t - i
    if i >= len(r) - 1:
        return r[-1]
    if f < 0.35:
        return r[i]
    if f > 0.65:
        return r[i + 1]
    return r[i + 1] if (x + y) % 2 == 0 else r[i]


def hsh(*a):
    n = 0x9E3779B1
    for v in a:
        n = ((n ^ (int(v) & 0xffffffff)) * 0x85EBCA6B) & 0xffffffff
        n ^= n >> 13
    n = (n * 0xC2B2AE35) & 0xffffffff
    n ^= n >> 16
    return (n & 0xffff) / 65535.0


def band(i, n, hi, lo, at=0.55, bw=2, mid=None):
    """Tone for row i of n: hi above, lo below, a dithered band of bw rows between them. With mid: three levels
    (hi / mid / lo) split at about a third and at `at`, each step a one-row band."""
    if mid is not None:
        a1 = max(1, int(round(n * 0.3)))
        a2 = max(a1 + 2, int(round(n * at)))
        if i < a1:
            return hi
        if i == a1:
            return (hi + mid) / 2.0
        if i < a2:
            return mid
        if i == a2:
            return (mid + lo) / 2.0
        return lo
    b0 = int(round(n * at - bw / 2.0))
    if i < b0:
        return hi
    if i >= b0 + bw:
        return lo
    return (hi + lo) / 2.0


def face(im, x, y, w, h, r, hi=2.0, lo=1.0, at=0.6, bw=2, rs=2, ls=1, tex=None, skip=None, mid=None):
    """A front face: hi above, lo below with a dither band, the right rs columns a tone darker, the left ls columns lit."""
    r = R(r)
    for yy in range(h):
        t = band(yy, h, hi, lo, at, bw, mid)
        for xx in range(w):
            if skip and skip(xx, yy):
                continue
            u = t
            if xx >= w - rs:
                u -= 0.5 if (xx == w - rs and rs > 1) else 1.0
            elif xx < ls:
                u += 1.0
            if tex:
                u += tex(xx, yy)
            im.p(x + xx, y + yy, T(r, u, x + xx, y + yy))


def topf(im, x, y, w, h, r, t=3.0, tex=None, lip=True):
    """A lit top surface: the back row a half tone darker, the right two columns shaded, a bright front lip."""
    r = R(r)
    for yy in range(h):
        for xx in range(w):
            u = t - (0.5 if yy == 0 and h > 2 else 0) - (0.5 if yy == 0 and h > 5 else 0) - (0.5 if yy == 1 and h > 5 else 0)
            if xx >= w - 2:
                u -= 0.5 if xx == w - 2 else 1.0
            if tex:
                u += tex(xx, yy)
            if lip and yy == h - 1 and xx < w - 2:
                u = max(u, 3.0)
            im.p(x + xx, y + yy, T(r, u, x + xx, y + yy))


def cube(im, x, y, w, top, front, r, tt=3.0, hi=2.0, lo=1.0, at=0.6, tex=None, ftex=None, rs=2):
    """A block seen from above and in front (top face lit, front face in the middle tone, right and bottom dark)."""
    if top:
        topf(im, x, y, w, top, r, tt, tex)
    if front:
        face(im, x, y + top, w, front, r, hi, lo, at, 2 if front > 5 else 1, rs, 1, ftex)


def grain(seed=0, k=1.0, step=3):
    """Wood grain for face(): broken 1-px streaks in the shade tone."""
    def g(x, y):
        if (y + seed) % step == 1 and hsh(x // 5, y, seed) > 0.45:
            return -k
        if hsh(x, y, seed + 7) > 0.97:
            return -k
        return 0
    return g


def vgrain(seed=0, k=1.0):
    """Vertical grain (doors, planks standing upright)."""
    def g(x, y):
        if (x + seed) % 3 == 1 and hsh(x, y // 4, seed) > 0.5:
            return -k
        return 0
    return g


def hline(im, x0, x1, y, c):
    for x in range(x0, x1 + 1):
        im.p(x, y, c)


def vline(im, x, y0, y1, c):
    for y in range(y0, y1 + 1):
        im.p(x, y, c)


def inset(im, x, y, w, h, r, base=2.0, tex=None):
    """A sunk panel (door, drawer front): shade on its top and left inner edge, light on the bottom and right edge."""
    r = R(r)
    for yy in range(h):
        for xx in range(w):
            u = base
            if tex:
                u += tex(xx, yy)
            im.p(x + xx, y + yy, T(r, u, x + xx, y + yy))
    hline(im, x, x + w - 1, y, r[0])
    vline(im, x, y, y + h - 1, r[0])
    hline(im, x + 1, x + w - 1, y + h - 1, r[min(3, int(base) + 1)])
    vline(im, x + w - 1, y + 1, y + h - 1, r[min(3, int(base) + 1)])


def knob(im, x, y, r=BRASS, big=False):
    """A small knob or handle with a glint."""
    im.p(x, y, r[3])
    im.p(x + 1, y, r[1])
    if big:
        im.p(x, y + 1, r[1])
        im.p(x + 1, y + 1, r[0])


def ball(im, cx, cy, rx, ry, r, lo=0.6, hi=3.0, spec=False, step=0.5):
    """Shaded ellipse lit from the top left (quantised, dithered between tones); spec adds a glint."""
    r = R(r)
    for y in range(int(math.floor(cy - ry)), int(math.ceil(cy + ry)) + 1):
        for x in range(int(math.floor(cx - rx)), int(math.ceil(cx + rx)) + 1):
            dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
            d2 = dx * dx + dy * dy
            if d2 > 1.0:
                continue
            l = -(dx * 0.6 + dy * 0.8) * 0.5 + 0.5 - (0.15 if d2 > 0.75 else 0)
            t = lo + (hi - lo) * max(0, min(1, l * 1.2))
            t = round(t / step) * step
            im.p(x, y, T(r, t, x, y))
    if spec:
        im.p(int(cx - rx * 0.45), int(cy - ry * 0.45), r[3])


def cyl(im, x, y, w, h, r, lo=0.6, hi=2.8, tex=None, bot=True, q=None):
    """Front of an upright cylinder: lit a third of the way in from the left, dark on the right (q: tone step; small
    cylinders take whole tones, wide ones half tones with a dithered column between)."""
    r = R(r)
    q = q or (0.5 if w >= 8 else 1.0)
    for xx in range(w):
        u = (xx + 0.5) / w
        t = hi - 3.4 * (hi - lo) / 2.2 * (u - 0.3) ** 2 * (1.0 if u > 0.3 else 0.8)
        t = round(t / q) * q
        for yy in range(h):
            v = t - (0.5 if bot and yy == h - 1 else 0)
            if tex:
                v += tex(xx, yy)
            im.p(x + xx, y + yy, T(r, v, x + xx, y + yy))


def ell(im, cx, cy, rx, ry, fn):
    """Fills an ellipse; fn(x, y, d2) gives the colour (d2 = squared normalised radius)."""
    for y in range(int(math.floor(cy - ry)), int(math.ceil(cy + ry)) + 1):
        for x in range(int(math.floor(cx - rx)), int(math.ceil(cx + rx)) + 1):
            dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
            d2 = dx * dx + dy * dy
            if d2 <= 1.0:
                c = fn(x, y, d2)
                if c is not None:
                    im.p(x, y, c)


def foliage(im, cx, cy, rx, ry, seed=0, ramp='leaf', n=None, deep='jungle', lr=2.6):
    """A crown of leaf groups: a dark core, then clusters lit from the top left, back ones first."""
    ell(im, cx, cy, rx, ry, lambda x, y, d: T(deep, 1.0 if d > 0.5 else 1.5, x, y) if deep else T(ramp, 0.5, x, y))
    n = n or max(5, int(rx * ry / 3.5))
    pts = []
    for i in range(n):
        a = hsh(i, seed, 1) * 6.283
        d = math.sqrt(hsh(i, seed, 2)) * 0.82
        pts.append((cx + math.cos(a) * d * rx, cy + math.sin(a) * d * ry))
    pts.sort(key=lambda p: p[1] + p[0] * 0.3)
    for px_, py_ in pts:
        rr = lr * (0.8 + 0.4 * hsh(int(px_ * 7), int(py_ * 5), seed))
        lit = 0.5 - ((px_ - cx) / max(1, rx) * 0.35 + (py_ - cy) / max(1, ry) * 0.5)
        ball(im, px_, py_, rr, rr * 0.85, ramp, 0.2 + lit * 0.8, 2.2 + lit * 1.2)


def books(im, x0, x1, yb, hmax, seed=0, cols=None, gaps=0.0):
    """A row of books standing on a shelf (yb = the row the books stand on): varied heights and widths, lit spines, a few
    leaning ones; returns nothing. The contact line under them is the shelf's job."""
    cols = cols or (CLOTH + ['cream', 'slate', 'brick', 'wood'])
    x = x0
    k = 0
    while x <= x1:
        hh = hsh(k, seed, 3)
        bw = 2 if hh < 0.6 else 3 if hh < 0.85 else 1
        bw = min(bw, x1 - x + 1)
        if gaps and hsh(k, seed, 9) < gaps:
            x += 2
            k += 1
            continue
        bh = hmax - int(hsh(k, seed, 4) * 3)
        r = R(cols[int(hsh(k, seed, 5) * len(cols)) % len(cols)])
        lean = hsh(k, seed, 6) > 0.9 and bw == 2 and x + 3 <= x1
        for yy in range(bh):
            y = yb - 1 - yy
            sh = (1 if lean and yy > bh // 2 else 0)
            for xx in range(bw):
                c = r[2] if xx == 0 else r[1] if xx == bw - 1 else r[2]
                if yy == bh - 1:
                    c = r[3] if xx == 0 else r[2]
                if bh > 4 and yy in (bh - 3, 1) and bw > 1:
                    c = r[0] if xx else r[1]                 # bands on the spine
                im.p(x + xx + sh, y, c)
        x += bw + (1 if lean else 0)
        k += 1


def stitch(im, x0, x1, y, c, step=2, off=0):
    for x in range(x0, x1 + 1):
        if (x + off) % step == 0:
            im.p(x, y, c)


# Selective outline: the lit (top/left) rim takes the darkest tone of the material it touches, the shaded rim the house outline.
_INFO = {}
for _k, _v in RAMP.items():
    for _i, _c in enumerate(_v):
        _INFO.setdefault(tuple(_c), _k)
_SELO = {'white': RAMP['slate'][2], 'foam': RAMP['sea'][0], 'cream': RAMP['plank'][1], 'sand': RAMP['dirt'][1], 'plaza': RAMP['cobble'][0],
         'yellow': RAMP['thatch'][0], 'lava': RAMP['brick'][0], 'glass': RAMP['slate'][1], 'gold': RAMP['gold'][0], 'skin': RAMP['brick'][0],
         'cobble': RAMP['rock'][1], 'thatch': RAMP['thatch'][0], 'sea': RAMP['deep'][1], 'orange': RAMP['brick'][0], 'pink': RAMP['pink'][0]}


def selc(c):
    k = _INFO.get(tuple(c[:3]))
    if not k:
        return OUTLINE
    return _SELO.get(k, RAMP[k][0])


def finish(im):
    """Outline pass (replaces Img.outline): OUTLINE below and right of the shape, the material's dark tone above and left."""
    todo = []
    for y in range(im.h):
        for x in range(im.w):
            if im.px[x, y][3] != 0:
                continue
            l, u = im.get(x - 1, y)[3] == 255, im.get(x, y - 1)[3] == 255
            r_, d = im.get(x + 1, y)[3] == 255, im.get(x, y + 1)[3] == 255
            if not (l or u or r_ or d):
                continue
            if l or u:
                todo.append((x, y, OUTLINE))
            else:
                todo.append((x, y, selc(im.get(x + 1, y) if r_ else im.get(x, y + 1))))
    for x, y, c in todo:
        im.px[x, y] = (c[0], c[1], c[2], 255)


def add(fam, name, im, foot=(1, 1), flat=False, outline=True):
    if outline:
        finish(im)
    _out.append((name, im, foot, flat))
    CAT.setdefault(fam, []).append(name)


def bx(im, x, y, w, h, ramp, t=2.2):
    """Small part (kept for tiny pieces): lit left column and top row, shaded right column and bottom row."""
    r = R(ramp) if not isinstance(ramp, list) else ramp
    for yy in range(h):
        for xx in range(w):
            im.p(x + xx, y + yy, T(r, t + (0.5 if xx == 0 or yy == 0 else 0) - (0.6 if xx == w - 1 or yy == h - 1 else 0), x + xx, y + yy))


def legs(im, xs, y, h=4, ramp='wood', w=2):
    """Turned legs: lit left pixel, dark right pixel, a darker foot."""
    r = R(ramp)
    for x in xs:
        for yy in range(h):
            im.p(x, y + yy, r[2] if yy < h - 1 else r[1])
            if w > 1:
                im.p(x + 1, y + yy, r[1] if yy < h - 1 else r[0])


def pad(im, x, y, w, h, r, hi=3.0, lo=1.0, at=0.7, bw=1, tex=None, crease=True, mid=None):
    """A cushion: rounded corners, lit top, shaded bottom and right, a soft crease and a glint of light top left."""
    r = R(r)
    sk = lambda xx, yy: (xx in (0, w - 1)) and (yy in (0, h - 1))
    m_ = (hi + lo) / 2.0
    if mid is None and h >= 6 and hi - lo >= 1.5:
        mid = round(m_)
    face(im, x, y, w, h, r, hi, lo if h > 3 else m_, at, bw, 2 if w > 5 else 1, 1, tex, sk, mid if h >= 6 else None)
    if w > 4 and h > 3:
        im.p(x + 1, y + 1, r[3])
        if crease:
            for yy in range(1, h - 1):
                if hsh(x, yy, w) > 0.5 and yy > h // 3:
                    im.p(x + w // 2 + (yy % 2), y + yy, r[max(0, int(lo))])


# ───────────────────────── furniture ─────────────────────────
def paint_of(wood):
    return wood in CLOTH or wood in ('white', 'slate', 'cream', 'sea', 'tile')


def post(im, x, y0, y1, r, knob_=True):
    """A turned bed or chair post, two pixels wide, with a ball on top."""
    r = R(r)
    for y in range(y0, y1 + 1):
        im.p(x, y, r[2] if (y - y0) % 7 else r[3])
        im.p(x + 1, y, r[1] if (y - y0) % 7 else r[2])
    if knob_:
        im.p(x, y0 - 1, r[3]); im.p(x + 1, y0 - 1, r[2])
        im.p(x, y0 - 2, r[2]); im.p(x + 1, y0 - 2, r[1])


def bed(col, wide=False, kind=''):
    w = 38 if wide else 22
    can = kind == 'canopy'
    cot = kind == 'cot'
    oy = 8 if can else 0
    im = Img(w, 40 + oy)
    wd = 'thatch' if cot else 'wood'
    q = R(col)
    q2 = R(CLOTH[(CLOTH.index(col) + 3) % 8]) if col in CLOTH else R('white')
    W_ = R('white')
    y = oy
    if can:                                                  # canopy frame, valance and curtains
        cube(im, 0, 0, w, 1, 2, wd)
        for x in range(1, w - 1):
            ph = x % 4
            for yy in range(3, 8 + (1 if ph in (1, 2) else 0)):
                t = (2.5 if ph == 0 else 2.0 if ph < 3 else 1.0) - (0.5 if yy > 6 else 0) - (0.5 if x > w - 4 else 0)
                im.p(x, yy, T(q, t, x, yy))
        hline(im, 1, w - 2, 3, q[3])
    if not cot:
        for x in (1, w - 3):
            post(im, x, (2 if can else y + 2), y + 11, wd)
        cube(im, 3, y + 2, w - 6, 2, 7, wd, ftex=grain(1))
        for i in range(2 if wide else 1):
            pw = (w - 12) // (2 if wide else 1) - (1 if wide else 0)
            inset(im, 5 + i * (pw + 2), y + 5, pw, 4, wd, 1.6, grain(2 + i))
    else:
        cube(im, 2, y + 5, w - 4, 2, 3, wd, ftex=grain(4))
        for x in (2, w - 4):
            legs(im, (x,), y + 8, 3, wd)
    # mattress under the sheet, pillows
    top0 = y + 10
    for yy in range(top0, top0 + 9):
        for x in range(2, w - 2):
            t = 1.5 - (0.5 if x >= w - 4 else 0) + (0.5 if x == 2 else 0)
            im.p(x, yy, T(W_, t, x, yy))
    pws = ((4, w - 9),) if not wide else ((4, 14), (20, 14))
    for px_, pw_ in pws:
        pad(im, px_, top0 + 1, pw_, 6, 'white', 3.0, 2.0, 0.7, 1, crease=False, mid=3.0)
        hline(im, px_ + 1, px_ + pw_ - 2, top0 + 7, W_[0])                   # the pillow's shadow on the sheet
        for k_ in (1, 2):                                                  # a dent and a fold in the pillow
            im.p(px_ + pw_ // 2 - 1 + k_, top0 + 3, W_[1]); im.p(px_ + pw_ // 2 - 2 + k_, top0 + 4, W_[2])
        im.p(px_ + 1, top0 + 2, W_[3])
    # the quilt with its turned-down sheet
    qy = top0 + 9
    qh = 32 + y - qy
    folds = [int(w * 0.32), int(w * 0.68)] if not wide else [9, 18, 27]
    for yy in range(qh + 4):
        for x in range(2, w - 2):
            front = yy >= qh
            if yy < 3:                                       # turn-down: the sheet folded over the quilt
                t = (3.0, 2.0, 1.0)[yy] - (1.0 if x >= w - 4 else 0)
                im.p(x, qy + yy, T(W_, t, x, qy + yy))
                continue
            rr = q
            if kind == 'quilt' and ((x - 2) // 4 + (yy - 3) // 4) % 2:
                rr = q2
            if front:
                t = (2.0, 1.0, 1.0, 0.5)[yy - qh]
            else:
                t = band(yy - 3, qh - 3, 3.0, 2.0, 0.35, 2)
            if x >= w - 4:
                t -= 1.0 if x >= w - 3 else 0.5
            elif x == 2 and not front:
                t += 0.5
            for fx in folds:
                fxx = fx + (yy - 3) // 5
                if yy > 4 and x == fxx:
                    t += 1.0
                elif yy > 4 and x == fxx + 1:
                    t -= 1.0
            if yy == 3:
                t = min(t, 1.0)                              # the fold's shadow on the quilt
            if cot and (yy - 3) % 9 in (5, 6) and not front:
                rr = R('cream' if col != 'cream' else 'red')                # woven stripes across the blanket
            if kind == 'quilt' and not front and ((x - 2) % 4 == 0 or (yy - 3) % 4 == 0) and (x + yy) % 2:
                t -= 1.0                                     # stitched seams
            if front and yy == qh + 3 and (x % 3 == 0):
                continue                                     # a scalloped hem
            im.p(x, qy + yy, T(rr, t, x, qy + yy))
    # the footboard
    fy = y + 35
    if not cot:
        cube(im, 3, fy, w - 6, 1, 4, wd, ftex=grain(5))
        for x in (1, w - 3):
            post(im, x, fy - 3, y + 39, wd)
    else:
        cube(im, 2, fy, w - 4, 1, 2, wd)
        for i in range(4):                                   # crossed legs
            im.p(3 + i, fy + 3 + i // 2, C(wd, 1)); im.p(w - 4 - i, fy + 3 + i // 2, C(wd, 0))
        legs(im, (2, w - 4), fy + 3, 2, wd)
    if can:                                                  # curtains gathered at the head posts
        for sx, dirn in ((1, 1), (w - 6, -1)):
            for yy in range(8, y + 22):
                tie = y + 13
                wdt = 5 if yy < tie - 3 or yy > tie + 3 else 3
                for k_ in range(wdt):
                    x = sx + (k_ if dirn > 0 else 4 - k_)
                    t = (2.5, 2.0, 1.5, 1.0, 1.0)[k_] if dirn > 0 else (2.0, 2.0, 1.5, 1.0, 0.5)[k_]
                    if (x + yy // 3) % 3 == 0:
                        t -= 1.0
                    im.p(x, yy, T(q, t, x, yy))
            for k_ in range(5):
                im.p(sx + k_, y + 13, BRASS[2 if k_ < 2 else 1])
    return im


def sofa(col, style=0):
    im = Img(32, 22)
    q = R(col)
    arm = 'wood' if style == 2 else col
    # back
    if style == 1:                                           # a buttoned (tufted) back
        cube(im, 2, 0, 28, 2, 10, col, hi=2.0, lo=1.0, at=0.7)
        for yy in range(3, 11, 3):
            for x in range(5 + (yy // 3 % 2) * 2, 28, 4):
                im.p(x, yy, q[0]); im.p(x - 1, yy - 1, q[3]); im.p(x + 1, yy + 1, q[1])
    else:
        cube(im, 2, 0, 28, 2 if style == 0 else 3, 3, col, hi=2.0, lo=1.0)
        for i, cx in enumerate((5, 16)):
            pad(im, cx, 3 if style == 0 else 4, 11, 8 if style == 0 else 7, col, 3.0, 1.0, 0.75)
    hline(im, 3, 28, 11, q[0])                               # where back cushions meet the seat
    # seat cushions
    for cx in (4, 16):
        pad(im, cx, 11, 12, 4, col, 3.0, 2.0, 0.6, 1, crease=False)
        face(im, cx, 14, 12, 4, col, 2.0, 1.0, 0.5, 1, 2, 1)
        hline(im, cx + 1, cx + 10, 14, q[3])                 # piping on the front edge
    vline(im, 16, 11, 17, q[0])
    # skirt
    face(im, 3, 18, 26, 1, col, 0.5, 0.5, rs=0)
    # arms
    for x0, dk in ((0, 0.0), (27, 0.5)):
        if style == 2:
            cube(im, x0 + 1, 7, 4, 2, 11, 'wood', 3.0, 2.0 - dk, 1.0 - dk, ftex=vgrain(x0))
        else:
            ball(im, x0 + 2.5, 8.2, 2.6, 2.0, col, 1.4 - dk, 3.0 - dk)
            face(im, x0 + 1, 9, 4, 10, col, 2.0 - dk, 1.0 - dk, 0.55, 2, 1, 1)
            if style == 1:
                for yy in range(10, 18, 2):
                    im.p(x0 + 3, yy, q[0])
    if style == 2:                                           # a throw over the right arm
        t2 = R(CLOTH[(CLOTH.index(col) + 4) % 8])
        for yy in range(6, 16):
            for x in range(22, 29):
                if yy > 12 and x < 24 + (yy - 12):
                    continue
                t = 2.5 - (1.0 if x > 26 else 0) - (0.5 if yy > 10 else 0) + (0.5 if (x + yy // 2) % 3 == 0 else 0)
                im.p(x, yy, T(t2, t, x, yy))
        for x in range(24, 29, 2):
            im.p(x + 1, 16, t2[1])                           # fringe
    legs(im, (3, 27), 19, 3, 'wood')
    if style == 1:
        legs(im, (15,), 19, 2, 'wood')
    return im


def armchair(col, wing=False):
    im = Img(16, 24)
    q = R(col)
    if wing:
        cube(im, 2, 1, 12, 2, 8, col, hi=2.0, lo=1.5, at=0.7)
        for x0 in (0, 12):                                   # wings
            face(im, x0, 2, 4, 9, col, 2.5 if x0 == 0 else 1.5, 1.5 if x0 == 0 else 0.5, 0.6, 2, 1, 1)
            im.p(x0 + 1, 1, q[3] if x0 == 0 else q[2]); im.p(x0 + 2, 1, q[2])
    else:
        cube(im, 2, 2, 12, 2, 3, col)
        pad(im, 3, 4, 10, 8, col, 3.0, 1.0, 0.75)
    hline(im, 3, 12, 12, q[0])
    pad(im, 3, 12, 10, 4, col, 3.0, 2.0, 0.6, 1, crease=False)
    face(im, 3, 15, 10, 4, col, 2.0, 1.0, 0.5, 1, 2, 1)
    hline(im, 4, 11, 15, q[3])
    for x0, dk in ((0, 0.0), (12, 0.5)):
        ball(im, x0 + 2, 10.2, 2.1, 1.8, col, 1.4 - dk, 3.0 - dk)
        face(im, x0, 11, 4, 9, col, 2.0 - dk, 1.0 - dk, 0.55, 2, 1, 1)
    face(im, 3, 19, 10, 1, col, 0.5, 0.5, rs=0)
    legs(im, (1, 13), 20, 3, 'wood')
    return im


def seat(kind, wood, col=None):
    im = Img(14, 22)
    wr = R(wood)
    if kind == 'stool':
        legs(im, (3,), 12, 9, wood, 1); legs(im, (10,), 12, 9, wood, 1); legs(im, (6, ), 12, 8, wood)
        hline(im, 4, 9, 17, wr[1]); hline(im, 4, 9, 18, wr[0])
        ell(im, 7, 10.5, 6, 2.5, lambda x, y, d: T(wood, 3.0 if (x - 7) + (y - 10) * 2 < 1 else 2.5, x, y) if d < 0.7 else T(wood, 2.0, x, y))
        for x in range(1, 13):
            im.p(x, 12, T(wood, 1.5 if x < 10 else 0.5, x, 12)); im.p(x, 13, wr[0] if x > 1 and x < 12 else None)
        for x in (4, 8):
            im.p(x, 10, wr[1])                               # grain rings
        return im
    if kind == 'beanbag':
        q = R(col)
        ball(im, 7, 15.5, 6.5, 5.8, col, 0.5, 3.0)
        ell(im, 7, 12, 4, 2, lambda x, y, d: T(col, 1.5 if d > 0.5 else 2.0, x, y))       # the dent where one sits
        for x, y in ((3, 16), (4, 17), (5, 18), (10, 14), (11, 15), (9, 19)):
            im.p(x, y, q[0])                                 # seams and wrinkles
        for x, y in ((3, 13), (2, 15)):
            im.p(x, y, q[3])
        return im
    rocker = kind == 'rocker'
    cush = R(col or wood)
    # back: stiles and a top rail
    for x in (2, 10):
        legs(im, (x,), 2, 12 if not rocker else 11, wood)
    cube(im, 2, 1, 10, 1, 2, wood)
    if rocker or col is None:
        for x in range(4, 10, 2):                            # spindles
            vline(im, x, 4, 11, wr[2]); vline(im, x + 1, 4, 11, wr[0])
    else:
        pad(im, 4, 3, 6, 8, col, 3.0, 1.0, 0.75, crease=False)
        im.p(6, 6, cush[0]); im.p(5, 5, cush[3])          # a button
    hline(im, 4, 9, 11, wr[0])
    # seat
    if col:
        pad(im, 1, 11, 12, 3, col, 3.0, 2.0, 0.6, 1, crease=False)
    else:
        topf(im, 1, 11, 12, 3, wood, tex=grain(3))
    face(im, 1, 14, 12, 2, wood, 2.0, 1.0, 0.5, 1, 2, 1, grain(6))
    if not rocker:
        legs(im, (2, 10), 16, 6, wood)
        hline(im, 4, 9, 19, wr[1])
        im.p(4, 18, wr[0]); im.p(9, 18, wr[0])           # back legs behind
    else:
        legs(im, (2, 10), 16, 3, wood)
        for x in range(0, 14):
            yy = 19 if 2 < x < 11 else 18 if 0 < x < 13 else 17
            im.p(x, yy, wr[2] if x < 7 else wr[1]); im.p(x, yy + 1, wr[0])
    return im


def table(kind, wood, col=None):
    w = {'round': 30, 'long': 46, 'side': 14, 'coffee': 30, 'cloth': 30, 'chess': 16, 'vanity': 30}[kind]
    im = Img(w, 30 if kind == 'vanity' else 22 if kind != 'coffee' else 16)
    wr = R(wood)
    if kind == 'round':
        ell(im, 15, 8.5, 14, 6.5, lambda x, y, d: T(wood, 1.0 if x > 22 else 1.5, x, y))          # the rim (front edge)
        g = grain(2)
        ell(im, 15, 7.5, 14, 6.5, lambda x, y, d: T(wood, (3.0 if (x - 15) * 0.4 + (y - 7) < 0 else 2.5 if d < 0.8 else 2.0)
                                                    - (0.5 if x > 24 else 0) + (g(x, y) if 0.15 < d < 0.85 else 0), x, y))
        for a in range(8, 22):                               # a glint on the varnish
            if a % 4:
                im.p(a, 3 + (a - 8) // 6, wr[3])
        cyl(im, 13, 15, 4, 4, wood, 0.8, 2.4)
        cube(im, 8, 19, 14, 1, 2, wood)
        return im
    if kind == 'vanity':
        cube(im, 7, 0, 16, 1, 13, wood, ftex=grain(4))
        for yy in range(2, 12):
            for x in range(9, 21):
                t = 2.0 + (1.0 if 0 <= (x - 9) - (yy - 2) * 0.8 < 2 or 4 <= (x - 9) - (yy - 2) * 0.8 < 5 else 0) - (0.5 if x > 18 else 0)
                im.p(x, yy, T(MIRROR, t, x, yy))
        hline(im, 9, 20, 2, MIRROR[0]); vline(im, 9, 2, 11, MIRROR[0])
        cube(im, 1, 13, w - 2, 4, 6, wood, ftex=grain(5))
        for i, x in enumerate((3, 11, 19)):
            inset(im, x, 18, 7, 3, wood, 1.6)
            knob(im, x + 3, 19)
        legs(im, (2, w - 4), 23, 7, wood)
        ball(im, 5, 14.5, 1.6, 1.6, 'pink', 1.0, 3.0, spec=True)            # a scent bottle and a brush
        hline(im, 23, 27, 15, R('cream')[2]); hline(im, 23, 27, 16, wr[1])
        return im
    if kind == 'cloth':
        c2 = R(col)
        for yy in range(2, 21):
            for x in range(1, w - 1):
                drape = yy >= 12
                if drape and yy == 20 and x % 3 == 1:
                    continue
                sq = ((x // 3) + (yy // 3)) % 2
                rr = c2 if sq else R('white')
                if drape:
                    t = 2.0 - (0.5 if yy > 16 else 0)
                    ph = (x + 1) % 5
                    t += 1.0 if ph == 0 else -1.0 if ph == 2 else 0
                else:
                    t = 3.0 if yy > 3 else 2.5
                    if yy == 11:
                        t = 3.0
                if x >= w - 3:
                    t -= 1.0
                im.p(x, yy, T(rr, t, x, yy))
        hline(im, 2, w - 3, 12, R('white')[0])
        ball(im, 15, 6, 3.5, 2.2, 'white', 1.6, 3.0)                       # a bowl
        ball(im, 15, 5.5, 2, 1, 'orange', 1.0, 3.0)
        legs(im, (3, w - 5), 20, 2, wood)
        return im
    top = {'coffee': 6, 'side': 5, 'chess': 7}.get(kind, 9)
    y0 = {'coffee': 2, 'side': 7, 'chess': 6}.get(kind, 2)
    topf(im, 1, y0, w - 2, top, wood, tex=grain(1, 0.5 if not paint_of(wood) else 0, 2))
    if kind == 'long':
        for x in (12, 23, 34):
            vline(im, x, y0, y0 + top - 1, wr[1])           # board joints
    face(im, 1, y0 + top, w - 2, 2, wood, 1.5, 1.0, 0.5, 1, 2, 1)
    hline(im, 2, w - 4, y0 + top + 2, wr[0])                 # the apron's shadow
    ly = y0 + top + 2
    legs(im, (2, w - 4), ly, im.h - ly, wood)
    if w > 20:
        legs(im, (5, w - 7), ly, im.h - ly - 2, wood)       # back legs
    if kind == 'coffee':
        hline(im, 4, w - 5, im.h - 3, wr[2]); hline(im, 4, w - 5, im.h - 2, wr[0])        # the lower shelf
        books(im, 8, 14, im.h - 3, 3, 4)
        for x in range(18, 24):
            im.p(x, 4, R('white')[3] if x < 20 else R('white')[2])              # a newspaper
            im.p(x, 5, R('white')[1])
    if kind == 'chess':
        for yy in range(y0 + 1, y0 + top - 1):
            for x in range(3, 13):
                d = ((x - 3) // 2 + (yy - y0 - 1)) % 2
                im.p(x, yy, R('white')[3] if d else R('dark')[2])
        for x, c in ((5, 'white'), (10, 'dark'), (8, 'white')):
            im.p(x, y0, R(c)[2]); im.p(x, y0 - 1, R(c)[3] if c == 'white' else R(c)[3])
    if kind == 'side' and col:
        cyl(im, 4, 3, 6, 4, col, 0.8, 2.8)                    # a pot with a plant
        hline(im, 4, 9, 7, R(col)[0])
        foliage(im, 7, 2.5, 4.5, 2.5, 3, 'leaf', lr=1.8)
    elif kind == 'side':
        ball(im, 7, 8, 3, 1.5, 'white', 1.6, 3.0)            # a doily and a cup
        ball(im, 7, 6, 1.6, 1.6, 'blue', 1.0, 3.0, spec=True)
    if kind == 'long' and col == 'white':
        for x in (8, 22, 36):
            ell(im, x, 6, 3.5, 2, lambda xx, yy, d: R('white')[3] if d > 0.5 else R('white')[2])
            im.p(x + 1, 6, R('white')[1])
    elif kind == 'long' and col:
        for yy in range(y0 + 3, y0 + top - 2):
            for x in range(4, w - 4):
                t = 3.0 if yy == y0 + 3 else 2.0 if yy < y0 + top - 3 else 1.0
                if (x // 2) % 4 == 0:
                    t -= 1.0
                im.p(x, yy, T(col, t, x, yy))
        ball(im, 22, 5, 3, 2.5, 'white', 1.4, 3.0)
        foliage(im, 22, 3.5, 3, 2, 5, 'leaf', lr=1.5)
    return im


def carcass(im, x, y, w, h, wood, top=3, plinth=3, feet=True, gr=True):
    """Body of a cabinet: a lit top, a moulded cornice, the front, a dark plinth on feet."""
    r = R(wood)
    pnt = paint_of(wood)
    topf(im, x, y, w, top, wood, tex=None if pnt else grain(1, 0.5, 2))
    face(im, x, y + top, w, h - top - plinth, wood, 2.0, 1.5 if pnt else 1.0, 0.85, 2, 2, 1,
         None if (pnt or not gr) else vgrain(3, 0.5))
    hline(im, x, x + w - 1, y + top, r[0])                   # the shadow under the cornice
    face(im, x, y + h - plinth, w, plinth, wood, 1.0, 0.5, 0.5, 1, 2, 1)
    hline(im, x + 1, x + w - 2, y + h - plinth, r[2])        # the plinth's lit edge
    if feet:
        for xx in range(x + 3, x + w - 3):
            im.px[xx, y + h - 1] = (0, 0, 0, 0)


def case(kind, wood, load=0):
    """Tall and low storage: wardrobe, dresser, glass cabinet, cupboard, bookshelf, apothecary chest, trunk, safe ..."""
    low = kind in ('dresser', 'trunk', 'lowshelf', 'chest')
    w = 16 if kind in ('narrow', 'safe', 'filing') else 30
    h = {'dresser': 26, 'trunk': 18, 'lowshelf': 24, 'chest': 18}.get(kind, 40)
    im = Img(w, h)
    r = R(wood)
    if kind in ('trunk', 'chest'):
        band_ = BRASS if kind == 'chest' else IRON
        for yy in range(1, 9):                               # a rounded lid
            for x in range(1, w - 1):
                t = (2.0, 2.5, 3.0, 3.0, 2.5, 2.0, 2.0, 1.5)[yy - 1] - (1.0 if x >= w - 3 else 0) + (0.5 if x == 1 else 0)
                if yy == 1 and x in (1, w - 2):
                    continue
                if (yy in (4, 7)) and hsh(x // 4, yy) > 0.4:
                    t -= 1.0
                im.p(x, yy, T(wood, t, x, yy))
        hline(im, 1, w - 2, 9, OUTLINE if kind == 'trunk' else r[0])
        face(im, 1, 10, w - 2, h - 11, wood, 2.0, 1.0, 0.6, 2, 2, 1, grain(5))
        hline(im, 2, w - 3, 13, r[0])                        # a board joint
        for x in (4, w - 7):                                 # metal bands
            for yy in range(1, h - 1):
                im.p(x, yy, band_[2] if yy in (2, 3) else band_[1]); im.p(x + 1, yy, band_[0] if yy > 2 else band_[1]); im.p(x + 2, yy, band_[0] if yy > 9 else None)
            im.p(x, 6, band_[3]); im.p(x, 12, band_[3])       # rivets
        for x in range(w // 2 - 2, w // 2 + 2):
            for yy in range(8, 13):
                im.p(x, yy, band_[2] if x < w // 2 else band_[1])
        im.p(w // 2 - 1, 8, band_[3]); im.p(w // 2 - 1, 11, OUTLINE); im.p(w // 2, 11, OUTLINE)
        for x in (0, w - 2):                                 # side handles
            im.p(x if x else x, 12, band_[1]); im.p(x + 1, 12, band_[0])
        hline(im, 2, w - 3, h - 1, r[0])
        return im
    if kind == 'safe':
        carcass(im, 1, 4, 14, 36, IRON, 2, 2)
        inset(im, 3, 9, 10, 25, IRON, 2.0)
        for yy in (11, 31):
            im.p(13, yy, STEEL[2]); im.p(14, yy, STEEL[0])  # hinges
        for x, yy in ((4, 10), (11, 10), (4, 32), (11, 32)):
            im.p(x, yy, STEEL[3])                            # rivets
        ell(im, 8, 18, 3, 3, lambda x, y, d: STEEL[3] if d > 0.55 and x + y < 25 else STEEL[1] if d > 0.55 else STEEL[2])
        im.p(8, 18, OUTLINE); im.p(8, 16, STEEL[3])
        for x in range(6, 11):
            im.p(x, 25, BRASS[2] if x < 8 else BRASS[1])     # handle
        im.p(6, 24, BRASS[3])
        hline(im, 5, 10, 28, STEEL[0]); hline(im, 6, 9, 28, BRASS[1])
        return im
    paint = paint_of(wood)
    carcass(im, 1, 0, w - 2, h, wood, 3 if not low else 4, 3)
    y0 = 5 if not low else 6
    yb = h - 4                                               # last row of the front above the plinth
    if kind in ('wardrobe', 'narrow', 'cupboard'):
        top_ = y0
        if kind == 'cupboard':                               # open upper shelves with crockery
            for i, yy in enumerate((y0, y0 + 8)):
                face(im, 3, yy, w - 6, 7, SOOT, 2.0, 1.0, 0.4, 2, 2, 0)
                hline(im, 3, w - 4, yy + 6, r[3]); hline(im, 3, w - 4, yy + 7, r[1])
                for j, x in enumerate(range(5, w - 6, 5)):
                    cc = ('white', 'blue', 'white', 'orange', 'teal')[(j + load + i) % 5]
                    if (j + i) % 2:
                        ell(im, x + 1.5, yy + 3.5, 2, 2.5, lambda xx, y_, d: C(cc, 3 if xx < x + 1 else 2) if d > 0.45 else C(cc, 1))
                    else:
                        cyl(im, x, yy + 3, 3, 3, cc, 1.0, 3.0); im.p(x + 3, yy + 4, C(cc, 1))
            hline(im, 2, w - 3, y0 + 15, r[3]); hline(im, 2, w - 3, y0 + 16, r[0])
            top_ = y0 + 17
        doors = (w // 2,) if w > 16 else ()
        if w > 16:
            for i, x in enumerate((3, w // 2 + 1)):
                dw = w // 2 - 4
                inset(im, x, top_ + 1, dw, (yb - top_ - 2) * 3 // 5, wood, 1.8, None if paint else vgrain(i, 0.5))
                inset(im, x, top_ + 2 + (yb - top_ - 2) * 3 // 5, dw, yb - top_ - 2 - (yb - top_ - 2) * 3 // 5, wood, 1.8, None if paint else vgrain(i + 2, 0.5))
            for x in doors:
                vline(im, x, top_, yb, r[0]); vline(im, x + 1, top_, yb, r[2])
            knob(im, w // 2 - 2, (top_ + yb) // 2, BRASS, True); knob(im, w // 2 + 2, (top_ + yb) // 2, BRASS, True)
        else:
            inset(im, 3, top_ + 1, w - 6, yb - top_ - 8, wood, 1.8, None if paint else vgrain(1, 0.5))
            inset(im, 3, yb - 5, w - 6, 5, wood, 1.8)
            knob(im, w - 6, (top_ + yb) // 2 - 3, BRASS, True); knob(im, w // 2 - 1, yb - 3)
    elif kind in ('dresser', 'apothecary', 'filing'):
        if kind == 'apothecary':
            for yy in range(y0 + 1, yb - 3, 5):
                for x in range(3, w - 5, 6):
                    inset(im, x, yy, 6, 4, wood, 1.8)
                    im.p(x + 2, yy + 1, R('cream')[3]); im.p(x + 3, yy + 1, R('cream')[2])
                    im.p(x + 2, yy + 2, BRASS[2]); im.p(x + 3, yy + 2, BRASS[0])
        else:
            rows = range(y0 + 1, yb - 3, 6 if kind == 'dresser' else 7)
            for yy in rows:
                for x in ((3,) if w <= 16 else (3, w // 2 + 1)):
                    wd = w - 6 if w <= 16 else w // 2 - 4
                    hh = 5 if kind == 'dresser' else 6
                    inset(im, x, yy, wd, hh, wood, 1.8, None if paint else grain(yy, 0.5))
                    if kind == 'filing':
                        hline(im, x + 3, x + 6, yy + 1, R('white')[3]); hline(im, x + 3, x + 6, yy + 2, R('white')[1])
                        hline(im, x + 3, x + 6, yy + 4, STEEL[3]); im.p(x + 7, yy + 4, STEEL[0])
                    else:
                        for kx in (x + 2, x + wd - 4):
                            knob(im, kx, yy + 2)
        if kind == 'dresser' and load:                      # things on top: a jewellery box, a doily and a vase
            im2 = Img(w, h + 6)
            im2.paste(im, 0, 6)
            im = im2
            c = CLOTH[load % 8]
            cube(im, 5, 4, 7, 2, 3, c)
            im.p(8, 7, BRASS[2]); hline(im, 5, 11, 6, C(c, 3))
            ell(im, 21, 7, 5, 1.6, lambda x, y, d: R('white')[3] if (x + y) % 2 else R('white')[2])
            cyl(im, 19, 2, 4, 5, 'blue', 0.8, 3.0)
            hline(im, 19, 22, 1, R('blue')[0])
            for x, y, c_ in ((19, 0, 'pink'), (21, -1 + 1, 'red'), (22, 0, 'pink')):
                im.p(x, y, C(c_, 3)); im.p(x, y + 1, C('leaf', 2))
    elif kind == 'vitrine':
        face(im, 3, y0, w - 6, yb - y0 - 4, SOOT, 2.5, 1.5, 0.6, 2, 2, 0)
        for i in range(6):
            cc = ('gold', 'white', 'blue', 'red', 'teal', 'purple')[(i + load) % 6]
            cx, cy = 7 + (i % 3) * 8, y0 + 5 + (i // 3) * 9
            ball(im, cx, cy, 2, 2.8, BRASS if cc == 'gold' else cc, 0.8, 3.0, spec=True)
            hline(im, cx - 1, cx + 1, cy + 3, C(cc, 0) if cc != 'gold' else BRASS[0])
        for yy in (y0 + 8, y0 + 17):
            hline(im, 3, w - 4, yy, R(wood)[3] if not paint else R(wood)[3]); hline(im, 3, w - 4, yy + 1, SOOT[1])
        for yy in range(y0, yb - 4):                         # glass: a pale sheen in diagonal streaks
            for x in range(3, w - 3):
                s_ = (x - 3) + (yy - y0) * 0.6
                if 3 <= s_ % 22 < 4.5 or 6.5 <= s_ % 22 < 7.5:
                    im.p(x, yy, MIRROR[3] if (x + yy) % 2 == 0 else None)
        vline(im, w // 2, y0, yb - 5, r[2]); vline(im, w // 2 + 1, y0, yb - 5, r[0])
        knob(im, w // 2 - 2, y0 + 12); knob(im, w // 2 + 2, y0 + 12)
        inset(im, 3, yb - 3, w - 6, 3, wood, 1.6)
    elif kind in ('books', 'lowshelf'):
        face(im, 3, y0, w - 6, yb - y0, SOOT, 2.0, 1.0, 0.5, 2, 2, 0)
        nrow = max(1, (yb - y0 + 1) // 7)
        st = (yb - y0 + 1) // nrow
        for rw, yy in enumerate(range(y0, y0 + nrow * st, st)):
            yl = yy + st - 1                                 # the shelf board the books stand on
            hline(im, 3, w - 4, yl, r[3]); hline(im, 3, w - 4, yl + 1, r[1])
            if load == 2 and rw == 1:
                books(im, 4, 10, yl, st - 2, rw + load * 7)
                ball(im, 15, yl - 3, 2.5, 3, BRASS, 0.8, 3.0, spec=True)          # an ornament
                books(im, 19, w - 5, yl, st - 2, rw + 30)
            elif load == 3 and rw % 2 == 1:
                books(im, 4, 12, yl, st - 2, rw + 11)
                for k_ in range(4):                          # a stack lying flat
                    hline(im, 16 + k_ % 2, 22 + k_ % 2, yl - 1 - k_, C(CLOTH[(k_ * 3 + rw) % 8], 2 if k_ % 2 else 1))
            else:
                cols = ['wood', 'brick', 'thatch', 'plank', 'red'] if load == 4 else None
                books(im, 4, w - 5, yl, st - 2, rw * 5 + load * 13, cols, 0.12 if load == 1 else 0.0)
            hline(im, 3, w - 4, yl - st + 1, SOOT[0])
    return im


def jar(im, x, yb, w, h, col, lid=BRASS):
    """A glass jar standing on yb (its bottom row): contents in col, a pale sheen on the left, a lid."""
    for yy in range(h - 1):
        for xx in range(w):
            y = yb - yy
            t = 2.0 if xx == 0 else 1.0 if xx == w - 1 else 1.5
            if yy > h - 3:
                c = MIRROR[2] if xx == 0 else MIRROR[1]
            else:
                c = T(col, t, x + xx, y)
            im.p(x + xx, y, c)
    im.p(x, yb - h + 3, MIRROR[3])
    for xx in range(w):
        im.p(x + xx, yb - h + 1, lid[2] if xx == 0 else lid[1] if xx < w - 1 else lid[0])


def bottle(im, x, yb, h, col):
    for yy in range(h):
        y = yb - yy
        if yy < h - 3:
            im.p(x, y, C(col, 2)); im.p(x + 1, y, C(col, 1)); im.p(x + 2, y, C(col, 0))
        else:
            im.p(x + 1, y, C(col, 2) if yy < h - 1 else R('cream')[2])
    im.p(x, yb - h + 4, C(col, 3))
    hline(im, x, x + 2, yb - h // 2, R('cream')[3])
    im.p(x + 2, yb - h // 2, R('cream')[1])


def pot(im, cx, yb, w, h, ramp='tile', soil=True):
    """A flower pot standing on row yb: a lit rim, a tapering body, dark soil."""
    x0 = cx - w // 2
    for yy in range(h - 2):
        y = yb - yy
        k = (h - 3 - yy) * 2 // max(1, h) if h > 4 else 0
        cyl(im, x0 + 1 + (1 if yy < h // 3 else 0), y, w - 2 - (2 if yy < h // 3 else 0), 1, ramp, 0.6, 2.6, bot=False)
    cube(im, x0, yb - h + 1, w, 1, 1, ramp, 3.0, 2.0, 2.0)
    if soil:
        hline(im, x0 + 1, x0 + w - 2, yb - h + 1, R('dirt')[0])
    hline(im, x0 + 2, x0 + w - 3, yb, C(ramp, 0))


def kitchen(kind, col='white'):
    w = 16 if kind in ('stove', 'kachel', 'fridge', 'potbelly', 'icebox', 'barrelw') else 30
    im = Img(w, 40 if kind in ('kachel', 'fridge', 'pantry') else 30)
    h = im.h
    if kind == 'stove':
        body = IRON if col == 'slate' else col
        cyl(im, 6, 0, 3, 9, IRON, 0.5, 2.5)                  # the flue pipe and its collar
        hline(im, 5, 9, 5, IRON[3]); hline(im, 5, 9, 6, IRON[1])
        cube(im, 1, 9, 14, 4, 0, IRON)
        for cx in (5, 11):
            ell(im, cx, 10.5, 2.5, 1.5, lambda x, y, d: IRON[0] if d < 0.4 else IRON[3] if y < 11 else IRON[1])
        face(im, 1, 13, 14, 15, body, 2.0, 1.0, 0.7, 2, 2, 1)
        hline(im, 1, 14, 13, C(body, 3))
        inset(im, 3, 15, 10, 6, body, 2.0)                   # oven door
        hline(im, 5, 10, 16, STEEL[3]); hline(im, 5, 10, 17, STEEL[0])
        for x in range(4, 12):                               # firebox with a glow through the vents
            for y in range(22, 26):
                im.p(x, y, IRON[1] if y in (22, 25) or x in (4, 11) else (C('lava', 2) if (x % 2 == 0 and y == 23) else C('lava', 1) if y == 24 and x % 2 == 0 else IRON[0]))
        legs(im, (2, 12), 28, 2, IRON)
    elif kind == 'potbelly':
        cyl(im, 7, 0, 3, 11, IRON, 0.5, 2.5)
        hline(im, 6, 10, 2, IRON[3]); hline(im, 6, 10, 3, IRON[1])
        ell(im, 8, 11.5, 4, 1.5, lambda x, y, d: IRON[3] if d < 0.5 else IRON[2])
        ball(im, 8, 18, 6.5, 7.5, IRON, 0.4, 3.0)
        for x in range(6, 11):                               # the fire door, glowing
            for y in range(16, 21):
                im.p(x, y, IRON[1] if x in (6, 10) or y in (16, 20) else C('lava', 2 if y == 18 else 1) if (x + y) % 2 == 0 else C('lava', 0))
        im.p(7, 17, C('lava', 3))
        hline(im, 2, 14, 25, IRON[3]); hline(im, 2, 14, 26, IRON[1])
        legs(im, (3, 12), 27, 3, IRON, 1)
    elif kind == 'kachel':                                   # a tiled stove, floor to shoulder
        r = R(col)
        cube(im, 2, 0, 12, 2, 2, 'white')
        cube(im, 1, 4, 14, 3, 0, col)
        hline(im, 1, 14, 7, r[0])
        for y in range(8, 37):
            for x in range(1, 15):
                ty, tx = (y - 8) % 6, (x - 1 + (3 if (y - 8) // 6 % 2 else 0)) % 5
                t = 2.0
                if ty == 0 or tx == 0:
                    t = 3.0 if ty == 0 else 2.5
                elif ty == 5 or tx == 4:
                    t = 1.0
                if x >= 13:
                    t -= 1.0
                if tx == 1 and ty == 1:
                    t = 3.0                                  # the glaze glint on each tile
                im.p(x, y, T(r, t, x, y))
        for x in range(5, 11):
            for y in range(27, 33):
                edge = x in (5, 10) or y in (27, 32)
                im.p(x, y, IRON[2] if edge and (x == 5 or y == 27) else IRON[0] if edge else (C('lava', 2) if y == 31 and x % 2 else C('lava', 1) if y >= 30 else SOOT[1]))
        im.p(9, 29, BRASS[2])
        face(im, 1, 37, 14, 3, 'white', 1.0, 0.5, 0.5, 1)
    elif kind == 'fridge':
        r = R(col)
        face(im, 1, 3, 14, 34, col, 3.0, 1.5, 0.85, 2, 2, 1, mid=2.0)
        for x in range(2, 14):                               # rounded top
            im.p(x, 2, r[3] if x < 12 else r[2])
        im.p(1, 3, None); im.px[1, 3] = (0, 0, 0, 0); im.px[14, 3] = (0, 0, 0, 0)
        hline(im, 1, 14, 15, r[0]); hline(im, 2, 13, 16, r[3])
        for y0_, y1_ in ((7, 12), (19, 28)):                 # chrome handles
            vline(im, 11, y0_, y1_, STEEL[3]); vline(im, 12, y0_, y1_, STEEL[0])
        vline(im, 3, 5, 13, r[3]); vline(im, 3, 18, 34, r[3])  # the enamel's sheen
        for x in range(3, 13, 2):
            im.p(x, 35, SOOT[2])
        hline(im, 2, 13, 37, SOOT[1])
        legs(im, (2, 12), 38, 2, STEEL, 2)
    elif kind == 'icebox':
        cube(im, 1, 6, 14, 3, 0, 'wood', tex=grain(1, 0.5, 2))
        face(im, 1, 9, 14, 19, 'wood', 2.0, 1.0, 0.8, 2, 2, 1, vgrain(2, 0.5))
        inset(im, 3, 10, 10, 7, 'wood', 2.0, vgrain(3, 0.5)); inset(im, 3, 19, 10, 7, 'wood', 2.0, vgrain(4, 0.5))
        for y in (12, 21):
            im.p(11, y, BRASS[3]); im.p(12, y, BRASS[1]); im.p(11, y + 1, BRASS[1]); im.p(12, y + 1, BRASS[0])
        for y in (11, 15, 20, 24):
            im.p(3, y, BRASS[2])
        legs(im, (2, 12), 28, 2, 'wood')
    elif kind == 'barrelw':
        sv = lambda xx, yy: -1.0 if xx % 3 == 2 else 0
        cyl(im, 2, 10, 12, 18, 'wood', 0.6, 2.8, sv)
        for y in (12, 19, 26):
            cyl(im, 2, y, 12, 1, IRON, 0.5, 3.0, bot=False)
        ell(im, 8, 9.5, 6, 2.5, lambda x, y, d: R('wood')[3] if d > 0.6 and y < 10 else R('wood')[1] if d > 0.6 else T(WATER, 2.5 if (x + y) % 5 == 0 else 1.5, x, y))
        for i in range(5):                                   # a ladle hooked on the rim
            im.p(10 + i // 2, 5 + i, STEEL[2])
        im.p(12, 3, STEEL[3]); im.p(13, 4, STEEL[1])
    elif kind in ('sink', 'counter', 'range'):
        body = IRON if kind == 'range' else col
        topm = IRON if kind == 'range' else ('cream' if col in ('white', 'blue', 'leaf') else 'white')
        cube(im, 1, 8, 28, 4, 0, topm, tex=None)
        face(im, 1, 12, 28, 15, body, 2.0, 1.0, 0.8, 2, 2, 1, None if paint_of(col) or kind == 'range' else vgrain(5, 0.5))
        hline(im, 1, 28, 12, C(body, 3)); hline(im, 1, 28, 13, C(body, 0))
        if kind == 'range':
            for x in (3, 15):
                inset(im, x, 15, 11, 9, IRON, 2.0)
                hline(im, x + 2, x + 8, 16, STEEL[3]); hline(im, x + 2, x + 8, 17, STEEL[0])
            for x in range(6, 11):
                im.p(x, 21, C('lava', 2) if x % 2 else C('lava', 1))
            for cx in (6, 15, 24):
                ell(im, cx, 9.5, 3, 1.5, lambda x, y, d: SOOT[0] if d < 0.35 else IRON[3] if y < 10 else IRON[1])
            cyl(im, 12, 3, 7, 6, STEEL, 0.5, 3.0)            # a stock pot
            hline(im, 12, 18, 3, STEEL[3]); im.p(11, 5, STEEL[1]); im.p(19, 5, STEEL[0])
            hline(im, 13, 17, 2, STEEL[1])
            cube(im, 1, 5, 28, 1, 2, IRON)                   # the back rail
            cyl(im, 12, 3, 7, 6, STEEL, 0.5, 3.0); hline(im, 12, 18, 3, STEEL[3]); hline(im, 13, 17, 2, STEEL[1])
        else:
            for i, x in enumerate((3, 11, 20)):
                dw = 7 if i < 2 else 7
                inset(im, x, 15, dw, 10, body, 1.8, None if paint_of(col) else vgrain(i, 0.5))
                knob(im, x + (dw - 2 if i == 0 else 1), 19)
            vline(im, 19, 14, 25, C(body, 0))
        face(im, 2, 27, 26, 3, SOOT, 1.0, 0.5, 0.5, 1, 0, 0)
        hline(im, 2, 27, 27, C(body, 0))
        if kind == 'sink':
            for x in range(9, 21):
                for y in range(9, 13):
                    edge = y == 9 or x in (9, 20)
                    im.p(x, y, STEEL[0] if edge else T(WATER, 2.5 if (x + y) % 6 == 0 else 1.5, x, y))
            hline(im, 10, 20, 8, STEEL[3])
            vline(im, 14, 3, 8, STEEL[2]); vline(im, 15, 3, 8, STEEL[0])          # the tap
            hline(im, 14, 17, 3, STEEL[3]); im.p(17, 4, STEEL[1]); im.p(17, 5, R('sea')[3])
            im.p(12, 7, STEEL[3]); im.p(18, 7, STEEL[3])
            cube(im, 22, 5, 5, 1, 2, 'thatch')               # a scrubbing brush
            for x in range(22, 27):
                im.p(x, 8, R('cream')[1] if x % 2 else R('cream')[2])
        elif kind == 'counter':
            ball(im, 6, 8.5, 3.5, 2.5, 'tile', 0.8, 3.0)      # a bowl of oranges
            for x, y in ((5, 7), (7, 6), (8, 8)):
                ball(im, x, y, 1.4, 1.4, 'orange', 1.0, 2.9)
            jar(im, 12, 10, 4, 7, 'thatch')
            cube(im, 18, 9, 9, 2, 1, 'plank', tex=grain(7, 0.5, 2))   # a board with a loaf and a knife
            ball(im, 22, 8, 3, 2, 'thatch', 1.0, 3.0)
            im.p(21, 7, R('cream')[3])
            hline(im, 18, 21, 11, STEEL[3])
    elif kind == 'pantry':
        carcass(im, 1, 0, 28, 40, 'plank', 3, 3)
        face(im, 3, 5, 24, 32, SOOT, 2.0, 1.0, 0.5, 2, 2, 0)
        ci = CLOTH.index(col) if col in CLOTH else 0
        for rw, yl in enumerate((12, 20, 28, 36)):
            hline(im, 3, 26, yl, R('plank')[3]); hline(im, 3, 26, yl + 1, R('plank')[1])
            x = 4
            k = 0
            while x < 25:
                v = int(hsh(k, rw, ci) * 5)
                c = ('orange', 'red', 'yellow', 'leaf', 'white', 'purple', 'tile')[(k + rw * 2 + ci) % 7]
                if v < 2:
                    jar(im, x, yl - 1, 4, 6 if v else 5, c)
                    x += 5
                elif v < 3:
                    bottle(im, x, yl - 1, 6, ('leaf', 'wood', 'red', 'blue')[(k + rw) % 4])
                    x += 4
                elif rw == 3:
                    ball(im, x + 2.5, yl - 3, 2.6, 3, 'cream', 0.8, 3.0)  # a flour sack
                    im.p(x + 2, yl - 6, R('wood')[1])
                    x += 6
                else:
                    cyl(im, x, yl - 4, 4, 4, STEEL, 0.6, 3.0)          # a tin with a label
                    hline(im, x, x + 3, yl - 3, C(c, 2)); hline(im, x, x + 3, yl - 2, C(c, 1))
                    x += 5
                k += 1
            hline(im, 3, 26, yl - 7, SOOT[0])
    return im


def masonry(im, x0, y0, w, h, mat, seed=0):
    """A wall of brick, stone or plaster: each brick lit on its top left, mortar in the darkest tone."""
    r = R(mat)
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            yy, xx = y - y0, x - x0
            rs = 1.0 if x >= x0 + w - 2 else 0
            if mat == 'white':
                t = 2.5 if yy < 2 else 2.0
                if hsh(x, y, seed) > 0.93:
                    t -= 1.0
                im.p(x, y, T(r, t - rs, x, y))
                continue
            if mat == 'brick':
                row, bh, bw_ = yy // 3, 3, 6
            else:
                row, bh, bw_ = yy // 4, 4, 7 + (yy // 4) % 2
            off = (row * 3 + int(hsh(row, seed) * 4)) % bw_
            bx_ = (xx + off) % bw_
            by_ = yy % bh
            col = bx_ + row * 17
            if by_ == bh - 1 or bx_ == bw_ - 1:
                t = 0.0
            elif by_ == 0 or bx_ == 0:
                t = 3.0 if mat != 'brick' else 2.5
            else:
                t = 2.0 + (0.5 if hsh(col, row, seed) > 0.6 else 0) - (0.5 if hsh(col, row, seed + 1) > 0.75 else 0)
            im.p(x, y, T(r, t - rs, x, y))


def fire(im, x0, x1, yb, hmax, seed=0):
    """Logs on the grate and flames above them (lava and yellow: they glow at night)."""
    for x in range(x0, x1 + 1):
        u = (x - x0) / max(1, x1 - x0)
        hh = int(hmax * (0.45 + 0.55 * math.sin(u * math.pi)) * (0.7 + 0.3 * hsh(x, seed)))
        for k in range(hh):
            f = k / max(1, hh)
            c = C('lava', 1) if f < 0.25 else C('lava', 2) if f < 0.55 else RAMP['yellow'][2] if f < 0.8 else RAMP['yellow'][3]
            if k > hh - 3 and (x + k) % 2:
                c = C('lava', 2)
            im.p(x, yb - 2 - k, c)
    for x in range(x0 - 1, x1 + 2):                          # two logs, the embers between them
        im.p(x, yb - 1, R('wood')[2] if x < (x0 + x1) // 2 else R('wood')[1])
        im.p(x, yb, R('wood')[0] if x % 3 else C('lava', 2))
    for x in (x0 + 1, x1 - 1):
        im.p(x, yb - 1, R('wood')[3])


def hearth(mat):
    im = Img(30, 38)
    masonry(im, 1, 8, 28, 26, mat, 3)
    for y in range(14, 34):                                  # the opening: soot dark at the back, an arch on top
        for x in range(7, 23):
            dx = abs(x - 14.5)
            if y < 17 and dx > 7.5 - (17 - y) * 1.6:
                continue
            t = 0.0 if y < 22 else 1.0 if y < 28 else 1.5
            im.p(x, y, T(SOOT, t + (0.5 if x > 20 else 0), x, y))
    arch = R(mat)
    for x in range(7, 23):                                   # a lintel of lighter stones
        dx = abs(x - 14.5)
        y = 14 + max(0, int(3 - (7.5 - dx) / 1.6)) if dx > 4 else 13
        im.p(x, y, arch[3] if x < 15 else arch[2]); im.p(x, y - 1, arch[1])
    for x in (9, 20):                                        # firedogs
        vline(im, x, 28, 32, IRON[2]); im.p(x, 27, IRON[3])
    fire(im, 10, 19, 32, 9, 1)
    for x in range(8, 22):
        im.p(x, 33, T(SOOT, 2.5 if (x % 3) else 3.0, x, 33))
    cube(im, 0, 34, 30, 2, 2, 'cobble', 3.0, 2.0, 1.0)      # the hearthstone
    hline(im, 1, 28, 36, R('cobble')[0])
    mw = 'wood' if mat != 'white' else 'white'
    cube(im, 0, 5, 30, 2, 3, mw, ftex=None if mw == 'white' else grain(2))   # the mantel shelf
    hline(im, 1, 28, 10, C(mw, 0) if mw != 'white' else R('slate')[2])
    for x in (4, 24):                                        # candlesticks
        vline(im, x, 1, 4, R('white')[3]); vline(im, x + 1, 1, 4, R('white')[1])
        im.p(x, 0, RAMP['yellow'][3]); im.p(x + 1, 0, C('lava', 2))
        hline(im, x - 1, x + 2, 4, BRASS[2]); im.p(x + 2, 4, BRASS[0])
    cube(im, 12, 0, 6, 1, 4, 'wood')                         # a mantel clock
    ell(im, 15, 2.5, 1.8, 1.6, lambda x, y, d: R('white')[3] if d < 0.6 else BRASS[1])
    im.p(15, 2, OUTLINE)
    return im


def bath(kind, col='white'):
    im = Img(30 if kind in ('tub', 'towels') else 16, 26)
    W_ = R('white')
    if kind == 'tub':
        legs(im, (4, 24), 21, 5, BRASS)                      # claw feet
        for y in range(5, 22):                               # the outer shell, rolled rim
            for x in range(1, 29):
                dx = (x - 14.5) / 14.0
                yb = 21 - int(3 * dx * dx)
                if y > yb or (y < 8 and abs(dx) > 0.97):
                    continue
                if y < 9:
                    t = 3.0 if x < 26 else 2.0
                else:
                    t = band(y - 9, yb - 9, 2.0, 1.0, 0.6, 2) - (1.0 if dx > 0.8 else 0) + (1.0 if dx < -0.85 else 0)
                im.p(x, y, T(W_, t, x, y))
        for y in range(6, 11):                               # inside and the water
            for x in range(3, 27):
                if y == 6 or x in (3, 26):
                    c = W_[1]
                else:
                    c = T(WATER, 3.0 if (x - y * 2) % 9 == 0 else 2.0 if y < 8 else 1.5, x, y)
                im.p(x, y, c)
        hline(im, 2, 27, 11, W_[3])
        vline(im, 26, 1, 6, BRASS[2]); vline(im, 27, 1, 6, BRASS[0]); hline(im, 24, 27, 1, BRASS[3]); im.p(24, 2, BRASS[1])
        ball(im, 8, 7.5, 2, 1.4, 'white', 1.6, 3.0)          # foam
        ball(im, 11, 8, 1.5, 1.1, 'white', 1.6, 3.0)
    elif kind == 'washstand':
        cube(im, 1, 12, 14, 3, 8, 'wood', ftex=grain(4))
        inset(im, 3, 16, 10, 4, 'wood', 1.6)
        knob(im, 7, 17)
        legs(im, (2, 12), 23, 3, 'wood')
        ell(im, 8, 13, 5.5, 2.2, lambda x, y, d: W_[3] if d > 0.55 and y < 13 else W_[2] if d > 0.55 else T(WATER, 1.5, x, y))
        cyl(im, 5, 4, 5, 7, col, 0.6, 3.0)                    # the jug
        hline(im, 5, 9, 4, C(col, 3)); im.p(4, 4, C(col, 2)); im.p(10, 6, C(col, 0)); im.p(10, 7, C(col, 0)); im.p(11, 6, C(col, 1))
        hline(im, 5, 9, 8, W_[3])
    elif kind == 'toilet':
        cube(im, 3, 1, 10, 2, 8, 'white')          # the cistern
        im.p(10, 5, STEEL[3]); im.p(11, 5, STEEL[0])
        hline(im, 4, 11, 11, W_[0])
        ell(im, 8, 15.5, 5.5, 4.5, lambda x, y, d: T(W_, 3.0 if (x < 8 and y < 16) else 2.0 if x < 12 else 1.0, x, y))  # the bowl and its seat
        ell(im, 8, 15.5, 3.3, 2.5, lambda x, y, d: T(WATER, 1.5 if d > 0.4 else 2.0, x, y))
        cyl(im, 6, 20, 5, 4, 'white', 0.8, 2.8)
        hline(im, 5, 11, 24, W_[0])
    else:                                                    # towel rail
        legs(im, (2, 26), 5, 20, 'thatch')
        cube(im, 2, 4, 26, 1, 1, 'thatch')
        for i, x in enumerate((5, 13, 20)):
            c = CLOTH[(CLOTH.index(col) + i * 3) % 8]
            ln = 11 + (i % 2) * 2
            for y in range(6, 6 + ln):
                for xx in range(6):
                    t = (3.0 if y < 8 else 2.0) - (1.0 if xx >= 4 else 0) + (1.0 if xx == 0 else 0)
                    if (xx == 2 and y > 9) or (xx == 4 and y > 12):
                        t -= 1.0                                     # folds
                    if y in (6 + ln - 3, 6 + ln - 2):
                        t = 2.5 if y == 6 + ln - 3 else 1.0          # the hem stripe
                        im.p(x + xx, y, T('white', t - (1.0 if xx >= 4 else 0), x + xx, y))
                        continue
                    im.p(x + xx, y, T(c, t, x + xx, y))
            hline(im, x, x + 5, 6, C(c, 0))                  # the fold over the rail
    return im


def tallclock(wood):
    im = Img(14, 44)
    r = R(wood)
    cube(im, 1, 2, 12, 2, 12, wood, ftex=vgrain(1, 0.5))   # the hood
    for x in range(3, 11):                                   # a broken pediment
        im.p(x, 1 + (1 if 5 <= x <= 8 else 0), r[3] if x < 7 else r[2])
    im.p(6, 0, BRASS[3]); im.p(7, 0, BRASS[1])
    ell(im, 7, 9, 4, 4, lambda x, y, d: BRASS[2] if d > 0.75 and x + y < 16 else BRASS[0] if d > 0.75 else T('white', 3.0 if x + y < 15 else 2.0, x, y))
    for a in range(12):                                      # hour marks
        ang = a * math.pi / 6
        im.p(int(round(7 + math.sin(ang) * 2.8 - 0.5)), int(round(9 - math.cos(ang) * 2.8 - 0.5)), R('dark')[2] if a % 3 else R('dark')[0])
    vline(im, 7, 7, 9, R('dark')[0]); hline(im, 7, 9, 9, R('dark')[0])
    hline(im, 2, 11, 14, r[0])
    face(im, 3, 15, 8, 21, wood, 2.0, 1.0, 0.8, 2, 2, 1, vgrain(2, 0.5))
    for y in range(17, 32):                                  # the trunk window with the pendulum
        for x in range(5, 9):
            im.p(x, y, MIRROR[2] if x == 5 else MIRROR[1] if x < 8 else MIRROR[0])
    vline(im, 6, 17, 27, BRASS[1])
    ball(im, 6.5, 28.5, 1.8, 1.8, BRASS, 0.5, 3.0)
    hline(im, 5, 8, 16, r[0]); vline(im, 4, 16, 32, r[0]); hline(im, 5, 8, 32, r[3])
    cube(im, 1, 36, 12, 2, 6, wood, ftex=grain(3))
    for x in range(4, 10):
        im.px[x, 43] = (0, 0, 0, 0)
    return im


def instrument(kind, col='wood'):
    im = Img(30 if kind in ('piano', 'organ') else 16, 40 if kind == 'organ' else 30)
    if kind == 'piano':
        r = R(col)
        cube(im, 1, 2, 28, 3, 9, col, ftex=None if col != 'wood' else vgrain(1, 0.5))
        inset(im, 4, 6, 22, 5, col, 1.8)
        cube(im, 10, 4, 10, 1, 3, 'white', 3.0, 2.5, 2.0)    # sheet music on the desk
        for y in (5, 6):
            for x in range(11, 19, 2):
                im.p(x, y, R('dark')[2])
        for x in (3, 25):                                    # candle holders
            hline(im, x, x + 1, 5, BRASS[2]); vline(im, x, 2, 4, R('white')[3]); im.p(x, 1, RAMP['yellow'][3])
        cube(im, 0, 13, 30, 1, 1, col)                       # the key bed
        for x in range(2, 28):
            for y in (14, 15, 16):
                im.p(x, y, R('white')[3] if y == 14 else R('white')[2] if y == 15 else R('white')[1])
            if x % 2 == 0:
                im.p(x, 16, R('white')[0])
        for x in range(2, 27):                               # black keys in twos and threes
            if (x - 2) % 14 in (1, 3, 7, 9, 11):
                im.p(x, 14, R('dark')[1]); im.p(x, 15, R('dark')[0])
        face(im, 1, 17, 28, 6, col, 1.5, 1.0, 0.5, 1)
        hline(im, 2, 27, 17, r[0])
        for x in (12, 15):
            im.p(x, 22, BRASS[2]); im.p(x + 1, 22, BRASS[0])
        legs(im, (2, 26), 23, 6, col)
        hline(im, 3, 26, 28, r[0])
    elif kind == 'organ':
        for i, x in enumerate(range(3, 27, 3)):              # pipes: rounded tops, mouths
            hh = 18 - abs(i - 3.5) * 2.4
            top = int(20 - hh)
            cyl(im, x, top, 3, 21 - top, BRASS, 0.5, 3.0, bot=False)
            im.p(x + 1, top - 1, BRASS[2])
            im.p(x + 1, top + 4, SOOT[0]); im.p(x + 1, top + 5, BRASS[0])
        cube(im, 1, 20, 28, 2, 16, 'wood', ftex=vgrain(2, 0.5))
        for yk in (24, 28):                                  # two manuals
            hline(im, 4, 25, yk - 1, R('wood')[0])
            for x in range(4, 26):
                im.p(x, yk, R('white')[3] if x % 2 else R('white')[2]); im.p(x, yk + 1, R('white')[1] if x % 2 else R('white')[0])
        for x in range(4, 26, 3):
            im.p(x, 22, (R('red')[2], R('white')[3], R('dark')[2])[x % 3])
        for x in range(5, 25, 2):                            # pedals
            im.p(x, 36, R('wood')[3]); im.p(x, 37, R('wood')[1])
        hline(im, 2, 27, 38, R('wood')[0])
    elif kind == 'harp':
        for y in range(3, 26):                               # the pillar, the neck curving over, strings
            im.p(3, y, BRASS[2]); im.p(4, y, BRASS[1])
        for x in range(3, 14):
            yt = 3 + int(2 * math.sin((x - 3) / 10.0 * math.pi)) + (x - 3) // 3
            im.p(x, yt, BRASS[3] if x < 9 else BRASS[2]); im.p(x, yt + 1, BRASS[1])
            if x > 4 and x % 2:
                for y in range(yt + 2, 25 - (13 - x)):
                    im.p(x, y, R('cream')[3] if y < 14 else R('cream')[2])
        for y in range(10, 26):                              # the sound box
            x = 13 - int((25 - y) * 0.5)
            im.p(x, y, R('wood')[3]); im.p(x + 1, y, R('wood')[1]); im.p(x + 2, y, R('wood')[0])
        ell(im, 3.5, 2.5, 1.5, 1.5, lambda x, y, d: BRASS[3] if x < 4 else BRASS[1])
        cube(im, 1, 26, 14, 1, 2, BRASS)
    elif kind in ('cello', 'guitar'):
        big = kind == 'cello'
        r = R(col)
        ball(im, 8, 21.5 if big else 22, 5.5 if big else 5, 5.5 if big else 5, col, 0.6, 3.0)
        ball(im, 8, 14 if big else 15.5, 4 if big else 3.6, 3.6 if big else 3.2, col, 0.8, 3.0)
        for y in range(1, 15 if big else 16):                # the neck and the head
            im.p(7, y, R('dark')[2]); im.p(8, y, R('dark')[1])
        cube(im, 6, 0, 4, 1, 3, 'wood')
        for y in (1, 2):
            im.p(5, y, BRASS[2]); im.p(10, y, BRASS[1])
        if big:
            for y in (17, 18, 19):
                im.p(5, y + (y == 19), R('dark')[0]); im.p(10, y + (y == 19), R('dark')[0])       # f-holes
        else:
            ell(im, 8, 18, 1.6, 1.6, lambda x, y, d: R('dark')[0])
        for y in range(10, 25):
            im.p(8 if y % 2 else 7, y, R('cream')[3] if y > 14 else R('white')[2])                  # strings
        hline(im, 6, 9, 24, R('dark')[1])
        if big:
            vline(im, 8, 27, 29, STEEL[1])                   # the endpin
        im.p(4, 19, r[3]); im.p(5, 18, r[3])
    elif kind == 'drum':
        r = R('red')
        cyl(im, 2, 13, 12, 10, 'red', 0.6, 2.8)
        for x in range(2, 14, 3):                            # tension rods
            vline(im, x + 1, 14, 21, BRASS[2] if x < 8 else BRASS[1])
        hline(im, 2, 13, 13, BRASS[3]); hline(im, 2, 13, 22, BRASS[0])
        ell(im, 8, 11, 6, 2.5, lambda x, y, d: T('cream', 3.0 if x + y < 17 else 2.0, x, y) if d < 0.65 else BRASS[2] if y < 11 else BRASS[1])
        for i in range(6):                                   # drumsticks
            im.p(4 + i, 4 + i // 2 + 2, R('thatch')[3]); im.p(12 - i, 5 + i // 2 + 2, R('thatch')[2])
        legs(im, (3, 11), 23, 4, STEEL, 1)
        hline(im, 4, 11, 26, STEEL[0])
    elif kind == 'gramophone':
        cube(im, 2, 17, 12, 3, 6, 'wood', ftex=grain(4))
        ell(im, 7, 18, 4.5, 1.5, lambda x, y, d: SOOT[1] if d > 0.3 else C('red', 2))           # the record
        im.p(5, 17, SOOT[3])
        for y in range(9, 18):
            im.p(10 + (y - 9) // 4, y, BRASS[2]); im.p(11 + (y - 9) // 4, y, BRASS[0])
        for y in range(1, 13):                               # the horn
            rr = max(0.6, (12 - y) * 0.55)
            for x in range(int(8 - rr), int(8 + rr) + 1):
                d = (x - 8) / max(0.6, rr)
                t = 3.0 if d < -0.3 else 2.0 if d < 0.4 else 1.0
                if y < 4:
                    t = 3.0 if d < 0 else 1.0
                im.p(x, y, T(BRASS, t, x, y))
        ell(im, 8, 2.5, 6, 2, lambda x, y, d: BRASS[0] if d < 0.4 else None)
        knob(im, 13, 20)
    elif kind == 'stand':
        vline(im, 7, 12, 26, STEEL[2]); vline(im, 8, 12, 26, STEEL[0])
        for i in range(4):
            im.p(6 - i, 26 + i // 2, STEEL[2]); im.p(9 + i, 26 + i // 2, STEEL[0])
        cube(im, 2, 2, 12, 1, 10, 'white', 3.0, 3.0, 2.0, 0.8)
        for y in (4, 6, 8, 10):                              # staves and notes
            for x in range(3, 13):
                im.p(x, y, R('white')[1])
            for x in range(4 + y % 3, 12, 3):
                im.p(x, y - 1, R('dark')[1])
        hline(im, 2, 13, 12, STEEL[2]); hline(im, 2, 13, 13, STEEL[0])
    return im


def plant(kind, col='red'):
    im = Img(16, 32 if kind in ('palm', 'ficus', 'orange') else 24)
    h = im.h
    yb = h - 1
    if kind == 'herbs':
        cube(im, 1, h - 7, 14, 2, 5, 'plank', ftex=grain(2))
        hline(im, 2, 13, h - 7, R('dirt')[0])
        for i, (x0, rp) in enumerate(((2, 'leaf'), (6, 'grass'), (10, 'jungle'))):
            for k in range(7):
                x = x0 + int(hsh(k, i) * 4)
                y = h - 9 - int(hsh(k, i, 2) * 6)
                ball(im, x + 0.5, y + 0.5, 1.6, 1.4, rp, 0.8, 3.0)
            for y in range(h - 8, h - 6):
                im.p(x0 + 1, y, C(rp, 0))
        for x, y in ((4, h - 14), (11, h - 13)):
            im.p(x, y, R('purple')[3]); im.p(x + 1, y, R('purple')[2]); im.p(x, y + 1, R('white')[3])
        return im
    if kind == 'bonsai':
        cube(im, 2, h - 5, 12, 1, 4, 'blue', 3.0, 2.0, 1.0, 0.5)
        hline(im, 3, 12, h - 5, R('dirt')[0]); legs(im, (3, 11), h - 1, 1, 'blue', 2)
        for y in range(h - 12, h - 5):                       # a twisting trunk
            x = 7 + int(1.5 * math.sin((y - h + 12) * 0.9))
            im.p(x, y, R('wood')[2]); im.p(x + 1, y, R('wood')[0])
        for i in range(4):
            im.p(8 + i, h - 10 - i // 2, R('wood')[1])
        for cx, cy, rx in ((5, h - 14, 3.5), (11, h - 12, 3), (8, h - 17, 3)):     # pads of needles
            ell(im, cx, cy, rx, 1.8, lambda x, y, d: T('pine', 3.0 if y < cy - 0.3 and x < cx + 1 else 2.0 if d < 0.7 else 1.0, x, y))
        return im
    pw = 10 if kind in ('ficus', 'orange', 'palm') else 9
    ph = 8 if kind in ('ficus', 'orange', 'palm') else 7
    pot(im, 8, yb, pw, ph, 'tile')
    top = yb - ph + 1
    if kind == 'fern':
        for a in range(-4, 5):                               # arching fronds with leaflets
            ang = a * 0.36
            for i in range(11 - abs(a) // 2):
                x = 8 + math.sin(ang) * i * 0.75
                y = top - i * math.cos(ang) * 1.0 + (abs(a) * i * i * 0.045)
                xi, yi = int(round(x)), int(round(y))
                im.p(xi, yi, C('leaf', 1))
                if i > 1 and i % 2 == 0:
                    im.p(xi - 1, yi, C('leaf', 3 if a <= 0 else 2)); im.p(xi + 1, yi, C('leaf', 2 if a <= 0 else 1))
                    im.p(xi, yi - 1, C('grass', 3) if a < 0 else C('leaf', 2))
    elif kind == 'cactus':
        for x0, y0_, w_, h_ in ((6, top - 15, 4, 15), (2, top - 11, 3, 4), (12, top - 9, 3, 4)):
            for y in range(y0_, y0_ + h_):
                for xx in range(w_):
                    t = 3.0 if xx == 0 else 2.0 if xx < w_ - 1 else 1.0
                    if xx == 1 and w_ == 4:
                        t = 2.0
                    im.p(x0 + xx, y, T('jungle', t, x0 + xx, y))
            hline(im, x0 + 1, x0 + w_ - 2, y0_ - 1, C('jungle', 2))
        for y in range(top - 8, top - 6):
            im.p(5, y, C('jungle', 2)); im.p(11, y + 1, C('jungle', 1))
        for x, y in ((6, top - 12), (9, top - 8), (7, top - 4), (3, top - 9), (13, top - 7)):
            im.p(x, y, R('cream')[3])                        # spines
        im.p(7, top - 17, R('pink')[3]); im.p(8, top - 17, R('pink')[2]); im.p(7, top - 16, R('pink')[1])
    elif kind == 'snake':
        for i, x in enumerate((4, 6, 8, 10, 12)):
            hh = (13, 10, 15, 11, 12)[i]
            for k in range(hh):
                y = top - 1 - k
                xx = x + (1 if k > hh * 0.6 and i < 2 else -1 if k > hh * 0.6 and i > 2 else 0)
                band_ = (k + i) % 4 == 0
                im.p(xx, y, C('jungle', 1 if band_ else 3 if i < 3 else 2))
                im.p(xx + 1, y, C('jungle', 0) if k < hh - 1 else None)
                if k < hh - 2:
                    im.p(xx - 1, y, C('yellow', 1) if i % 2 == 0 and k % 3 else None)
    elif kind == 'flowers':
        foliage(im, 8, top - 4, 6, 4, 3, 'leaf', lr=2.2)
        for i, (x, y) in enumerate(((4, top - 7), (8, top - 9), (12, top - 6), (6, top - 4), (10, top - 4))):
            ball(im, x, y, 1.8, 1.6, col, 1.2, 3.0)
            im.p(int(x), int(y), C('orange', 2) if col != 'orange' else C('red', 2))
    elif kind in ('ficus', 'orange', 'palm'):
        for y in range(top - 12, top):                       # the trunk
            im.p(7, y, R('wood')[2]); im.p(8, y, R('wood')[1])
        if kind == 'palm':
            for a in range(7):
                ang = -2.7 + a * 0.9
                for i in range(9):
                    x = 8 + math.cos(ang) * i * 0.85
                    y = top - 13 + math.sin(ang) * i * 0.55 + i * i * 0.06
                    xi, yi = int(round(x)), int(round(y))
                    im.p(xi, yi, C('palm', 2))
                    if i > 1:
                        im.p(xi, yi + 1, C('palm', 1 if i % 2 else 0)); im.p(xi, yi - 1, C('palm', 3) if a < 4 and i % 2 else None)
            ball(im, 8, top - 13, 1.6, 1.4, 'wood', 1.0, 3.0)
        else:
            foliage(im, 8, top - 17, 7, 7, 9 if kind == 'ficus' else 4, 'leaf', lr=2.6)
            if kind == 'orange':
                for x, y in ((5, top - 18), (10, top - 21), (11, top - 15), (6, top - 13), (8, top - 17)):
                    ball(im, x, y, 1.3, 1.3, 'orange', 1.0, 2.9)
    return im


def lamp(kind, col='yellow'):
    im = Img(14, 36 if kind in ('floor', 'candelabra') else 22)
    h = im.h
    glow = RAMP['yellow']
    if kind == 'floor':
        vline(im, 6, 10, h - 3, BRASS[2]); vline(im, 7, 10, h - 3, BRASS[0])
        ell(im, 7, h - 2, 4.5, 1.5, lambda x, y, d: BRASS[3] if x < 6 and y < h - 2 else BRASS[1] if d < 0.6 else BRASS[0])
        shade_ = RAMP['yellow'] if col == 'yellow' else R(col)
        for y in range(1, 11):                               # a pleated shade, flaring out
            hw = 3 + (y - 1) * 0.35
            for x in range(int(7 - hw), int(7 + hw) + 1):
                d = (x - 7) / hw
                t = 3.0 if d < -0.3 else 2.0 if d < 0.5 else 1.0
                if (x % 2 == 0) and y > 2:
                    t -= 0.5
                im.p(x, y, T(shade_, t, x, y))
        hline(im, 4, 10, 1, shade_[3])
        for x in range(4, 11):
            im.p(x, 11, glow[3] if 5 <= x <= 9 else glow[2])      # the light under the shade
    elif kind == 'table':
        cube(im, 1, 12, 12, 3, 5, 'wood', ftex=grain(2))
        legs(im, (2, 10), 20, 2, 'wood')
        cyl(im, 5, 7, 4, 5, 'white' if col != 'white' else 'blue', 0.6, 3.0)        # a ceramic base
        im.p(6, 8, R('white')[3])
        shade_ = RAMP['yellow'] if col == 'yellow' else R(col)
        for y in range(0, 6):
            hw = 2.5 + y * 0.5
            for x in range(int(7 - hw), int(7 + hw) + 1):
                d = (x - 7) / hw
                im.p(x, y, T(shade_, 3.0 if d < -0.3 else 2.0 if d < 0.5 else 1.0, x, y))
        hline(im, 4, 9, 6, glow[3])
    elif kind == 'candelabra':
        vline(im, 6, 9, h - 4, BRASS[2]); vline(im, 7, 9, h - 4, BRASS[0])
        for y in (15, 22):
            hline(im, 5, 8, y, BRASS[3]); hline(im, 5, 8, y + 1, BRASS[1])
        ell(im, 7, h - 2.5, 4.5, 2, lambda x, y, d: BRASS[3] if x < 6 and y < h - 2 else BRASS[1] if d < 0.6 else BRASS[0])
        for x in range(1, 13):                               # the arms
            y = 10 - (2 if x in (1, 2, 11, 12) else 1 if x in (3, 10) else 0)
            im.p(x, y, BRASS[2] if x < 7 else BRASS[1]); im.p(x, y + 1, BRASS[0])
        for x in (1, 6, 11):
            cyl(im, x, 3, 2, 5, 'white', 1.0, 3.0, bot=False)
            hline(im, x - 1, x + 2, 8, BRASS[2])
            im.p(x, 1, glow[3]); im.p(x, 2, C('lava', 2)); im.p(x + 1, 2, glow[2]); im.p(x, 0, glow[2])
    else:                                                    # a lantern on a crate
        cube(im, 1, 12, 12, 2, 8, 'plank', ftex=grain(4))
        hline(im, 2, 11, 16, R('plank')[0]); hline(im, 2, 11, 19, R('plank')[0])
        cube(im, 4, 2, 6, 1, 1, IRON)
        im.p(6, 0, IRON[2]); im.p(7, 0, IRON[1]); im.p(5, 1, IRON[2]); im.p(8, 1, IRON[0])
        for y in range(4, 11):
            for x in range(4, 10):
                frame = x in (4, 9) or y in (4, 10)
                im.p(x, y, (IRON[2] if x == 4 else IRON[0]) if frame else glow[3] if 6 <= x <= 7 and 6 <= y <= 8 else glow[2] if (x + y) % 2 else C('lava', 2))
        im.p(6, 7, R('white')[3])
        hline(im, 4, 9, 11, IRON[1])
    return im


def loaf(im, x, y, w=5, h=3, ramp='thatch'):
    ball(im, x + w / 2.0, y + h / 2.0, w / 2.0, h / 2.0 + 0.3, ramp, 0.8, 3.0)
    for k in range(1, w - 1, 2):
        im.p(x + k, y + 1, C(ramp, 1))                       # score marks


def fishy(im, x, y, ln, ramp):
    """A fish lying on its side, head to the left."""
    ball(im, x + ln / 2.0, y + 1, ln / 2.0, 1.6, ramp, 0.8, 3.0)
    im.p(x + ln, y, C(ramp, 2)); im.p(x + ln, y + 2, C(ramp, 1)); im.p(x + ln + 1, y - 1, C(ramp, 2)); im.p(x + ln + 1, y + 3, C(ramp, 0))
    im.p(x + 1, y + 1, OUTLINE); im.p(x + 1, y, R('white')[3])


def coil(im, cx, cy, rx, ry, ramp='thatch'):
    ball(im, cx, cy, rx, ry, ramp, 0.8, 3.0)
    for k in (0.65, 0.35):
        ell(im, cx, cy, rx * k + 0.4, ry * k + 0.3, lambda x, y, d: C(ramp, 0) if d > 0.7 else None)
    im.p(int(cx), int(cy), C(ramp, 0))


def shop(kind, k=0):
    """Counters and loaded shelves: what a baker, a grocer, a post office, a chandler, a fishmonger or a tailor stands behind."""
    if kind == 'counter':
        im = Img(46, 30)
        wood = ('thatch', 'plank', 'wood', 'white', 'wood', 'plank', 'slate', 'thatch')[k]
        r = R(wood)
        pnt = paint_of(wood)
        topf(im, 1, 8, 44, 4, wood, tex=None if pnt else grain(k, 0.5, 2))
        face(im, 1, 12, 44, 15, wood, 2.0, 1.0, 0.8, 2, 2, 1)
        hline(im, 1, 44, 12, r[0])
        for i, x in enumerate((3, 17, 31)):                  # panels
            inset(im, x, 14, 12, 10, wood, 1.8, None if pnt else vgrain(i + k, 0.5))
        face(im, 1, 27, 44, 3, SOOT if k == 4 else wood, 1.0, 0.5, 0.5, 1)
        hline(im, 2, 43, 27, r[2])
        if k == 4:
            hline(im, 2, 43, 26, BRASS[2]); hline(im, 2, 43, 27, BRASS[0])      # the brass foot rail
        if k == 0:                                           # baker: loaves and a glass dome
            for i, x in enumerate(range(3, 26, 6)):
                loaf(im, x, 7 - (i % 2), 5, 3, 'thatch' if i % 3 else 'sand')
            ell(im, 36, 11, 6, 1.5, lambda x, y, d: R('white')[3] if y < 11 else R('white')[1])
            ball(im, 36, 8.5, 3, 2, 'pink', 1.0, 3.0)
            hline(im, 34, 38, 7, R('white')[3])
            ell(im, 36, 7, 5.5, 5, lambda x, y, d: (MIRROR[3] if (x - y) in (26, 27) else None) if d < 0.75 else MIRROR[2] if x < 36 and y < 8 else MIRROR[1] if d > 0.85 else None)
            im.p(36, 1, MIRROR[3])
        elif k == 1:                                         # grocer: scales and a jar row
            vline(im, 9, 3, 9, BRASS[1]); hline(im, 3, 15, 3, BRASS[2]); hline(im, 3, 15, 4, BRASS[0])
            for cx in (4, 14):
                ell(im, cx, 6, 2.8, 1.2, lambda x, y, d: BRASS[3] if y < 6 else BRASS[1])
            ball(im, 4, 4.5, 1.5, 1.3, 'red', 1.0, 3.0)
            cube(im, 7, 9, 5, 1, 1, BRASS)
            for i, x in enumerate(range(19, 43, 5)):
                jar(im, x, 10, 4, 7, ('orange', 'leaf', 'red', 'yellow', 'purple')[i])
        elif k == 2:                                         # post: parcels, a stamp rack, a bell
            cube(im, 3, 3, 9, 2, 5, 'thatch')
            vline(im, 7, 3, 9, R('red')[2]); hline(im, 3, 11, 5, R('red')[1])
            cube(im, 13, 6, 6, 2, 3, 'thatch'); vline(im, 15, 6, 10, R('cream')[3])
            cube(im, 24, 4, 10, 1, 6, 'wood')
            for y in (6, 8):
                for x in range(25, 33):
                    im.p(x, y, R(('red', 'blue', 'leaf', 'red')[(x // 2) % 4])[2 if x % 2 else 1])
            ball(im, 39, 8.5, 2.5, 2, BRASS, 0.6, 3.0, spec=True); im.p(39, 6, BRASS[1])
            for x in range(16, 22):
                im.p(x, 10, R('white')[3] if x % 3 else R('white')[2])                # letters
        elif k == 3:                                         # chandler: rope coils, a lantern, a brass bell
            for x in (7, 17):
                coil(im, x, 8.5, 4.5, 2.8)
            cube(im, 26, 2, 6, 1, 1, IRON)
            for y in range(4, 10):
                for x in range(26, 32):
                    fr = x in (26, 31) or y in (4, 9)
                    im.p(x, y, (IRON[2] if x == 26 else IRON[0]) if fr else RAMP['yellow'][3] if 28 <= x <= 29 and 5 <= y <= 7 else RAMP['yellow'][2])
            ball(im, 39, 8, 3, 2.8, BRASS, 0.6, 3.0, spec=True); im.p(39, 11, BRASS[0]); im.p(39, 4, BRASS[1])
        elif k == 4:                                         # tavern bar: taps and mugs
            for x in (8, 14, 20):
                vline(im, x, 3, 9, BRASS[2]); vline(im, x + 1, 3, 9, BRASS[0])
                cube(im, x - 1, 1, 4, 1, 1, 'wood'); im.p(x + 2, 8, BRASS[1])
            hline(im, 6, 23, 10, BRASS[1])
            for x in (28, 33, 38):
                cyl(im, x, 6, 4, 5, 'cream', 0.8, 3.0)
                hline(im, x, x + 3, 5, R('white')[3]); im.p(x + 1, 4, R('white')[3])
                im.p(x + 4, 7, R('cream')[1]); im.p(x + 4, 8, R('cream')[0])
        elif k == 5:                                         # tailor: bolts of cloth, a tape and scissors
            for i, x in enumerate((3, 11, 19)):
                c = CLOTH[(i * 3 + 1) % 8]
                cube(im, x, 5, 7, 3, 3, c)
                for y in range(5, 11):
                    im.p(x + 6, y, C(c, 0) if y % 2 else C(c, 1))
                im.p(x + 1, 6, C(c, 3))
            for x in range(28, 43):
                im.p(x, 10 if x < 36 else 9, YEL[2] if x % 3 else R('dark')[1])
            ell(im, 33, 9.5, 2, 1.4, lambda x, y, d: YEL[2] if d > 0.4 else YEL[0])
            for i in range(4):
                im.p(37 + i, 5 + i, STEEL[3] if i < 2 else STEEL[1]); im.p(41 - i, 5 + i, STEEL[2])
        elif k == 6:                                         # fish on ice
            for y in range(7, 12):
                for x in range(3, 43):
                    im.p(x, y, T('foam', 2.0 if (x * 3 + y * 5) % 7 < 2 else 1.0 if y < 10 else 0.5, x, y))
            hline(im, 3, 42, 12, R('sea')[0])
            for i, x in enumerate(range(5, 40, 7)):
                fishy(im, x, 7 + (i % 2), 5, ('slate', 'sea', 'pink', 'slate', 'orange')[i])
            ball(im, 40, 9, 1.4, 1.4, 'yellow', 1.0, 3.0)
        else:                                                # customs / office: ledger, stamp, inkwell, lamp
            cube(im, 4, 7, 14, 2, 2, 'white')
            vline(im, 11, 7, 10, R('white')[0])
            for y in (7, 8):
                for x in range(5, 17, 2):
                    if x != 11:
                        im.p(x, y, R('dark')[3])
            cube(im, 21, 8, 4, 1, 2, SOOT); im.p(22, 7, MIRROR[2])
            vline(im, 24, 3, 7, R('white')[3])               # a quill
            cube(im, 27, 8, 3, 1, 1, 'wood'); vline(im, 28, 5, 7, R('wood')[2])       # a stamp
            vline(im, 37, 5, 9, BRASS[2]); hline(im, 34, 40, 10, BRASS[1])
            for x in range(32, 43):
                im.p(x, 3, R('leaf')[3] if x < 37 else R('leaf')[2]); im.p(x, 4, R('leaf')[1])
            hline(im, 33, 41, 5, RAMP['yellow'][3])
        return im
    if kind == 'shelf':
        im = Img(30, 40)
        wood = 'wood' if k % 2 else 'plank'
        r = R(wood)
        carcass(im, 1, 0, 28, 40, wood, 3, 3)
        face(im, 3, 5, 24, 32, SOOT, 2.0, 1.0, 0.5, 2, 2, 0)
        for rw, yl in enumerate((12, 20, 28, 36)):
            hline(im, 3, 26, yl, r[3]); hline(im, 3, 26, yl + 1, r[1])
            for i, x in enumerate(range(4, 25, 4)):
                c = (CLOTH + ['white', 'cream'])[(i * 3 + rw * 5 + k) % 10]
                yb = yl - 1
                if k == 0:
                    loaf(im, x - (rw % 2), yb - 3, 5, 3, 'thatch' if (i + rw) % 3 else 'sand')                       # loaves
                elif k == 1:
                    jar(im, x, yb, 3, 6, c)                                                                         # jars
                elif k == 2:
                    cyl(im, x, yb - 4, 3, 5, STEEL, 0.6, 3.0); hline(im, x, x + 2, yb - 2, C(c, 2)); hline(im, x, x + 2, yb - 1, C(c, 1))   # tins
                elif k == 3:
                    bottle(im, x, yb, 7, ('leaf', 'wood', 'red')[i % 3])                                            # bottles
                elif k == 4:
                    cube(im, x - 1, yb - 3, 4, 2, 2, c, 3.0, 2.0, 1.0)
                    im.p(x + 2, yb - 3, C(c, 0)); im.p(x + 2, yb - 1, C(c, 0))                                       # bolts of cloth
                elif k == 5:
                    coil(im, x + 1.5, yb - 2.5, 2.2, 2.6)                                                           # rope
                elif k == 6:
                    vline(im, x + 1, yb - 6, yb, R('thatch')[3]); vline(im, x + 2, yb - 4, yb, R('thatch')[1])       # tools
                    hline(im, x, x + 2, yb - 6, STEEL[3]); hline(im, x, x + 2, yb - 5, STEEL[1])
                elif k == 7:
                    ball(im, x + 1.5, yb - 1.5, 2, 2, c, 0.8, 3.0, spec=True)                                       # toys and balls
                elif k == 8:
                    bc = ('brick', 'thatch', 'wood')[(i + rw) % 3]
                    cube(im, x, yb - 2, 3, 1, 2, bc); cube(im, x, yb - 5, 2, 1, 3, bc)                             # boots
                else:
                    cube(im, x, yb - 5, 3, 0, 6, 'white', 3.0, 3.0, 2.0); im.p(x + 1, yb - 3, C(c, 2))              # letters in pigeonholes
                    vline(im, x + 3, yl - 7, yb, r[1])
            hline(im, 3, 26, yl - 7, SOOT[0])
        return im
    im = Img(16, 22)
    if kind == 'sack':
        sk = ('cream', 'thatch', 'sand', 'cream')[k]
        ball(im, 8, 14.5, 6.5, 7, sk, 0.6, 3.0)
        hline(im, 3, 13, 21, C(sk, 0))
        for x, y in ((6, 9), (5, 10), (10, 10), (11, 11), (4, 15), (12, 16)):
            im.p(x, y, C(sk, 1))                             # creases
        for x, y in ((5, 9), (4, 14)):
            im.p(x, y, C(sk, 3))
        cyl(im, 6, 5, 4, 3, sk, 1.0, 3.0)                    # the gathered neck and the cord
        hline(im, 6, 9, 7, R('wood')[1]); im.p(10, 8, R('wood')[0])
        for x in range(5, 11):
            im.p(x, 4, C(sk, 2 if x % 2 else 1))
        if k == 3:
            for x, y in ((6, 3), (9, 3), (8, 2)):
                ball(im, x, y, 1.6, 1.4, 'dirt', 1.0, 3.0)
        elif k:
            for y in range(13, 17):
                for x in range(6, 11):
                    if (x + y) % 2 == 0 or y in (13, 16):
                        im.p(x, y, C(('', 'red', 'wood')[k], 1 if y > 14 else 2))
    elif kind == 'barrel':
        cyl(im, 2, 7, 12, 14, 'wood', 0.6, 2.8, lambda xx, yy: -1.0 if xx % 3 == 2 else 0)
        for y in (9, 17):
            cyl(im, 2, y, 12, 1, IRON, 0.5, 3.0, bot=False)
        hline(im, 3, 12, 21, R('wood')[0])
        top = ('wood', 'red', 'sea', 'leaf')[k]
        ell(im, 8, 6.5, 6, 2.5, lambda x, y, d: R('wood')[3] if d > 0.6 and y < 7 else R('wood')[1] if d > 0.6 else
            (T('wood', 2.0 if x % 3 else 1.0, x, y) if k == 0 else T(top, 1.5, x, y)))
        if k:
            for x, y in ((5, 5), (8, 4), (11, 5), (7, 6), (10, 7)):
                if k == 2:
                    fishy(im, x - 2, y, 3, 'slate')
                else:
                    ball(im, x, y, 1.6, 1.5, top, 1.0, 3.0)
    elif kind == 'crate':
        cube(im, 1, 8, 14, 3, 10, 'thatch', ftex=grain(k))
        for y in (13, 17):
            hline(im, 1, 14, y, R('thatch')[0])
        vline(im, 2, 11, 20, R('thatch')[3]); vline(im, 13, 11, 20, R('thatch')[0])
        for x, y in ((3, 13), (12, 13), (3, 18), (12, 18)):
            im.p(x, y, IRON[3])                              # nails
        face(im, 2, 9, 12, 2, SOOT, 1.0, 0.5, 0.5, 1, 0, 0)
        cc = ('orange', 'red', 'leaf', 'glass')[k]
        for i, x in enumerate((4, 7, 10, 5.5, 8.5)):
            y = 8.5 if i < 3 else 7
            if cc == 'glass':
                bottle(im, int(x) - 1, 10, 6, ('leaf', 'wood', 'leaf', 'red', 'wood')[i])
            else:
                ball(im, x + 0.5, y, 1.8, 1.7, cc, 0.8, 3.0, spec=cc != 'leaf')
        hline(im, 1, 14, 21, R('thatch')[0])
    elif kind == 'basket':
        for y in range(11, 21):                              # woven body
            hw = 6.5 - max(0, y - 17) * 0.8
            for x in range(int(8 - hw), int(8 + hw) + 1):
                d = (x - 8) / hw
                t = 3.0 if d < -0.4 else 2.0 if d < 0.5 else 1.0
                if (x + (y // 2) * 2) % 4 < 2 and y % 2:
                    t -= 1.0
                im.p(x, y, T('thatch', t, x, y))
        hline(im, 2, 14, 11, R('thatch')[3])
        hline(im, 3, 13, 20, R('thatch')[0])
        cc = ('white', 'red', 'sand')[k]
        for x, y in ((5, 9.5), (8, 8.5), (11, 9.5), (6.5, 10.5), (9.5, 10.5)):
            if cc == 'sand':
                loaf(im, int(x) - 2, int(y) - 1, 4, 2, 'sand')
            else:
                ball(im, x, y, 1.6, 1.4 if cc == 'red' else 1.8, cc, 1.0, 3.0, spec=True)
        for i in range(11):                                  # the handle
            a = math.pi * i / 10
            im.p(int(round(8 - math.cos(a) * 6)), int(round(10 - math.sin(a) * 7)), R('thatch')[2] if i < 6 else R('thatch')[1])
    return im


def craft(kind):
    w = {'loom': 30, 'forge': 30, 'bench': 46, 'lathe': 30, 'netframe': 30, 'smoker': 30, 'press': 30}.get(kind, 16)
    im = Img(w, {'loom': 38, 'forge': 34, 'smoker': 38}.get(kind, 26))
    h = im.h
    if kind == 'anvil':
        cyl(im, 5, 16, 6, 8, 'wood', 0.6, 2.8)               # the stump
        ell(im, 8, 16, 3.5, 1.2, lambda x, y, d: R('wood')[3] if d > 0.5 else R('wood')[2])
        hline(im, 4, 11, 24, R('wood')[0])
        cube(im, 2, 8, 12, 2, 3, IRON, 3.0, 2.0, 1.0)        # face and horn
        for i in range(3):
            im.p(i, 9 + (i > 1), IRON[3 if i else 2]); im.p(i, 10, IRON[1])
        hline(im, 2, 13, 8, STEEL[3])
        face(im, 5, 13, 6, 3, IRON, 1.5, 0.5, 0.5, 1)
        cube(im, 3, 16, 10, 1, 0, IRON)
        vline(im, 13, 5, 8, R('wood')[2]); hline(im, 11, 15, 5, IRON[2])       # a hammer resting on it
    elif kind == 'forge':
        masonry(im, 1, 14, 28, 18, 'brick', 2)
        cube(im, 0, 12, 30, 2, 0, 'cobble')
        for x in range(5, 25):                               # the glowing coals
            c = C('lava', 2 if (x * 7) % 5 < 2 else 1) if x % 2 else SOOT[1]
            im.p(x, 13, c); im.p(x, 12, RAMP['yellow'][2] if (x * 3) % 7 == 0 else C('lava', 1) if x % 3 == 0 else SOOT[2])
        for y in range(0, 12):                               # the hood narrowing into a chimney
            hw = 4 + max(0, y - 4) * 1.2
            for x in range(int(15 - hw), int(15 + hw)):
                d = (x - 15) / hw
                im.p(x, y, T(IRON, 2.5 if d < -0.5 else 1.5 if d < 0.5 else 0.5, x, y))
        hline(im, 3, 26, 11, IRON[3])
        for x in (4, 25):
            for i in range(3):                               # tongs hanging on the side
                im.p(x + (i if x < 10 else -i), 16 + i * 2, STEEL[2])
        vline(im, 27, 16, 30, R('wood')[2])
        hline(im, 2, 27, 32, R('brick')[0])
        face(im, 10, 22, 10, 9, SOOT, 1.0, 0.5, 0.5, 1, 1, 0)
        for x in range(11, 19):
            im.p(x, 29, C('lava', 1) if x % 2 else SOOT[2])
    elif kind == 'bellows':
        for y in range(9, 21):                               # leather body between two boards
            hw = 6 - abs(y - 15) * 0.45
            for x in range(int(8 - hw), int(8 + hw) + 1):
                t = 2.0 - (1.0 if (y - 9) % 3 == 0 else 0) - (0.5 if x > 10 else 0) + (0.5 if x < 5 else 0)
                im.p(x, y, T('brick', t, x, y))
        hline(im, 2, 13, 9, R('wood')[3]); hline(im, 2, 13, 10, R('wood')[1])
        hline(im, 2, 13, 20, R('wood')[2]); hline(im, 2, 13, 21, R('wood')[0])
        vline(im, 7, 3, 8, R('wood')[2]); vline(im, 8, 3, 8, R('wood')[0])
        for x in range(13, 16):
            im.p(x, 15, BRASS[2]); im.p(x, 16, BRASS[0])
        for x in (4, 11):
            im.p(x, 10, IRON[3])
    elif kind == 'loom':
        r = R('thatch')
        legs(im, (2, 26), 3, 34, 'thatch')
        cube(im, 2, 3, 26, 1, 2, 'thatch')
        cube(im, 2, 24, 26, 1, 3, 'thatch')
        cube(im, 4, 30, 22, 1, 2, 'thatch')
        for x in range(5, 26):                               # warp threads above, the woven cloth below
            for y in range(6, 24):
                if y < 15:
                    if x % 2:
                        im.p(x, y, R('white')[2 if y < 12 else 1])
                else:
                    c = CLOTH[((y - 15) // 3) % 8]
                    t = 2.0 + (1.0 if (x + y) % 2 == 0 else 0) - (1.0 if x > 23 else 0)
                    im.p(x, y, T(c, t, x, y))
        hline(im, 5, 25, 15, R('wood')[2]); hline(im, 5, 25, 16, R('wood')[0])      # the beater
        ball(im, 12, 26, 2.5, 1.2, 'red', 1.0, 3.0)           # a shuttle
        for x in range(9, 17):
            im.p(x, 26, R('wood')[2] if x < 13 else R('wood')[1])
    elif kind == 'sewing':
        cube(im, 1, 13, 14, 3, 2, 'wood', tex=grain(2, 0.5, 2))
        legs(im, (2, 12), 18, 6, IRON, 1)
        for x in range(3, 13):                               # the treadle and its wheel
            im.p(x, 22, IRON[2] if x % 2 else IRON[0])
        ell(im, 11, 20, 2, 2, lambda x, y, d: IRON[2] if d > 0.5 else None)
        cube(im, 3, 6, 10, 1, 3, SOOT)                       # the machine arm
        cube(im, 3, 9, 3, 0, 4, SOOT)
        hline(im, 5, 11, 7, BRASS[2])
        ell(im, 12.5, 9, 2, 2, lambda x, y, d: BRASS[2] if d > 0.5 and x + y < 22 else BRASS[1] if d > 0.5 else SOOT[1])
        vline(im, 4, 13, 14, STEEL[3])
        ball(im, 9, 14, 2, 1, 'red', 1.0, 3.0)
    elif kind == 'spinning':
        ell(im, 6, 11, 5.5, 5.5, lambda x, y, d: R('thatch')[2] if d > 0.75 and x < 7 else R('thatch')[0] if d > 0.75 else None)
        for a in range(8):                                   # spokes
            ang = a * math.pi / 4
            for k in range(1, 5):
                im.p(int(round(6 + math.cos(ang) * k)), int(round(11 + math.sin(ang) * k)), R('thatch')[1])
        ball(im, 6, 11, 1.2, 1.2, 'thatch', 1.0, 3.0)
        cube(im, 2, 18, 13, 1, 2, 'thatch')
        legs(im, (3, 12), 21, 4, 'thatch')
        vline(im, 13, 8, 17, R('thatch')[2]); vline(im, 14, 8, 17, R('thatch')[0])
        ball(im, 13.5, 7, 1.8, 2.2, 'white', 1.2, 3.0)        # fleece on the distaff
        hline(im, 7, 13, 9, R('white')[2])
    elif kind == 'potter':
        cube(im, 1, 16, 14, 2, 6, 'wood', ftex=grain(4))
        legs(im, (2, 12), 24, 2, 'wood')
        ell(im, 8, 15.5, 6, 1.8, lambda x, y, d: STEEL[3] if d > 0.6 and y < 16 else IRON[2] if d > 0.6 else IRON[1])
        for y in range(7, 15):                               # a pot rising on the wheel
            hw = 2.0 + math.sin((y - 6) / 9.0 * math.pi) * 1.8
            for x in range(int(8 - hw), int(8 + hw) + 1):
                d = (x - 8) / hw
                im.p(x, y, T('tile', 3.0 if d < -0.4 else 2.0 if d < 0.4 else 1.0, x, y))
        hline(im, 6, 9, 7, R('tile')[0])
    elif kind == 'grindstone':
        legs(im, (2, 12), 13, 11, 'wood')
        cube(im, 1, 22, 14, 1, 1, 'wood')
        ell(im, 8, 11, 6, 6, lambda x, y, d: T('cobble', (3.0 if x + y < 17 else 2.0 if x + y < 22 else 1.0) - (1.0 if 0.55 < d < 0.62 else 0), x, y))
        ell(im, 8, 11, 1.3, 1.3, lambda x, y, d: IRON[1])
        hline(im, 8, 15, 11, IRON[2]); vline(im, 15, 9, 11, R('wood')[2])
        ell(im, 8, 21.5, 4, 1.2, lambda x, y, d: T(WATER, 1.5, x, y))
    elif kind in ('bench', 'lathe'):
        topf(im, 1, 8, w - 2, 5, 'plank', tex=grain(3, 1.0, 2))
        face(im, 1, 13, w - 2, 3, 'plank', 2.0, 1.0, 0.5, 1)
        hline(im, 2, w - 3, 16, R('plank')[0])
        legs(im, (2, w - 4), 16, 10, 'wood')
        legs(im, (5, w - 7), 16, 8, 'wood')
        cube(im, 3, 21, w - 6, 1, 1, 'wood')
        if kind == 'bench':
            cube(im, 3, 4, 7, 2, 4, IRON)                    # a vice
            hline(im, 5, 11, 7, STEEL[3])
            vline(im, 11, 6, 9, STEEL[2])
            for x in range(15, 27):                          # a plank being planed, shavings
                im.p(x, 9, R('thatch')[3]); im.p(x, 10, R('thatch')[2])
            cube(im, 19, 7, 5, 1, 2, 'wood'); im.p(21, 6, R('wood')[3])
            for x, y in ((28, 10), (29, 11), (31, 10)):
                im.p(x, y, R('thatch')[3])
            vline(im, 33, 4, 10, R('wood')[2]); hline(im, 32, 35, 4, STEEL[3]); hline(im, 32, 35, 5, STEEL[1])   # a hammer
            cube(im, 37, 8, 6, 1, 2, 'red')                   # a box of nails
            for x in range(38, 42):
                im.p(x, 8, STEEL[3] if x % 2 else STEEL[1])
        else:
            cube(im, 2, 3, 6, 1, 7, IRON)                    # headstock, tailstock, the turning piece
            cube(im, 21, 4, 6, 1, 6, IRON)
            for x in range(8, 21):
                hw = 1.5 + math.sin((x - 8) / 12.0 * math.pi * 2) * 0.6
                for y in range(int(7 - hw), int(7 + hw) + 1):
                    im.p(x, y, R('thatch')[3] if y < 7 else R('thatch')[1])
            hline(im, 3, 7, 5, STEEL[3]); hline(im, 22, 26, 6, STEEL[3])
    elif kind == 'toolchest':
        cube(im, 1, 8, 14, 3, 15, 'red')
        hline(im, 1, 14, 11, R('red')[0])
        for y in (13, 17, 21):
            inset(im, 2, y, 12, 3, 'red', 2.0)
            hline(im, 6, 9, y + 1, STEEL[3]); im.p(10, y + 1, STEEL[0])
        hline(im, 5, 10, 7, STEEL[2]); im.p(4, 8, STEEL[1]); im.p(11, 8, STEEL[0])     # the handle on the lid
        legs(im, (2, 12), 24, 2, IRON)
    elif kind == 'sawhorse':
        cube(im, 0, 9, 16, 2, 2, 'thatch', tex=grain(1, 0.5, 2))
        for i in range(12):                                  # splayed legs
            y = 13 + i
            if y > 25:
                break
            im.p(2 - i // 6, y, R('thatch')[2]); im.p(3 - i // 6, y, R('thatch')[1])
            im.p(12 + i // 6, y, R('thatch')[1]); im.p(13 + i // 6, y, R('thatch')[0])
        hline(im, 3, 12, 19, R('thatch')[1])
        cube(im, 3, 5, 12, 2, 2, 'plank', tex=grain(4, 0.5, 2))
        for x in range(7, 10):                               # a saw in the cut
            im.p(x, 3 + (x - 7), STEEL[3]); im.p(x + 1, 3 + (x - 7), STEEL[1])
        cube(im, 5, 1, 3, 1, 2, 'wood')
    elif kind == 'netframe':
        legs(im, (2, 26), 3, 23, 'thatch')
        cube(im, 2, 2, 26, 1, 2, 'thatch')
        for y in range(5, 23):
            for x in range(4, 26):
                sag = int(1.5 * math.sin((x - 4) / 21.0 * math.pi))
                yy = y + sag
                if ((x + y) % 4 == 0 or (x - y) % 4 == 0) and yy < 24:
                    im.p(x, yy, R('teal')[2] if y < 12 else R('teal')[1])
        for x in (8, 16, 22):
            ball(im, x, 22, 1.6, 1.6, 'orange', 1.0, 3.0, spec=True)    # floats
        legs(im, (2, 26), 24, 2, 'thatch')
    elif kind == 'smoker':                                   # a rack of fish over a smoulder pan
        legs(im, (2, 26), 2, 34, 'wood')
        cube(im, 2, 2, 26, 1, 2, 'wood')
        cube(im, 2, 16, 26, 1, 2, 'wood')
        for rw, y in enumerate((5, 19)):
            for x in range(5, 25, 4):
                for yy in range(7):
                    t = 2.0 + (1.0 if yy < 2 else 0) - (1.0 if yy > 4 else 0)
                    im.p(x, y + yy, T('orange' if not rw else 'thatch', t + 0.5, x, y + yy))
                    im.p(x + 1, y + yy, T('orange' if not rw else 'thatch', t - 1.0, x + 1, y + yy))
                im.p(x, y - 1, R('wood')[1])
                im.p(x - 1, y + 7, C('orange' if not rw else 'thatch', 1)); im.p(x + 2, y + 7, C('orange' if not rw else 'thatch', 0))
        cube(im, 6, 31, 18, 1, 4, IRON)
        for x in range(8, 22):
            im.p(x, 31, C('lava', 1) if x % 3 else C('lava', 2))
        for i, x in enumerate((10, 15, 20)):                 # smoke
            for k in range(3):
                im.p(x + (k % 2), 28 - k * 2 - i % 2, R('white')[1] if k else R('white')[2])
    elif kind == 'press':
        legs(im, (3, 25), 2, 18, 'wood')
        cube(im, 3, 1, 24, 1, 3, 'wood')
        vline(im, 14, 5, 11, STEEL[3]); vline(im, 15, 5, 11, STEEL[0])          # the screw
        for y in range(5, 12, 2):
            im.p(14, y, STEEL[1])
        hline(im, 10, 19, 4, IRON[2]); im.p(9, 4, IRON[3]); im.p(20, 4, IRON[1])
        cube(im, 8, 11, 14, 1, 2, 'wood')
        cyl(im, 8, 14, 14, 3, 'thatch', 0.6, 2.8, lambda xx, yy: -1.0 if xx % 2 else 0)    # the basket of fruit pulp
        cube(im, 1, 17, 28, 2, 3, 'wood', ftex=grain(4))
        hline(im, 2, 27, 22, R('wood')[0])
        legs(im, (2, 26), 22, 4, 'wood')
        ell(im, 26, 23, 2, 1, lambda x, y, d: R('purple')[1])            # a drip of juice
    elif kind == 'millstone':
        ell(im, 8, 15, 7, 5, lambda x, y, d: T('cobble', 1.0 if y > 15 else 2.0, x, y))
        cyl(im, 1, 15, 14, 5, 'cobble', 0.6, 2.4)
        ell(im, 8, 11, 6.5, 3.8, lambda x, y, d: T('cobble', (3.0 if x + y * 1.5 < 23 else 2.0) - (1.0 if (int((x - 8) * 1.5 + (y - 11) * 2)) % 4 == 0 and d > 0.15 else 0), x, y))
        cyl(im, 2, 12, 12, 3, 'cobble', 0.6, 2.6, bot=False)
        ell(im, 8, 11, 6.5, 3.8, lambda x, y, d: T('cobble', (3.0 if x + y * 1.5 < 23 else 2.0) - (1.0 if (int((x - 8) * 1.5 + (y - 11) * 2)) % 4 == 0 and 0.15 < d < 0.9 else 0), x, y))
        ell(im, 8, 11, 1.5, 1, lambda x, y, d: SOOT[1])
        vline(im, 8, 5, 10, R('wood')[2]); vline(im, 9, 5, 10, R('wood')[0])
        for x, y in ((3, 20), (12, 21), (13, 19)):
            im.p(x, y, R('white')[3])                        # spilt flour
    elif kind == 'churn':
        sv = lambda xx, yy: -1.0 if xx % 3 == 2 else 0
        for y in range(9, 25):                               # a tapering churn of staves
            hw = 4 + (y - 9) * 0.12
            x0 = int(round(8 - hw))
            cyl(im, x0, y, int(round(hw * 2)), 1, 'wood', 0.6, 2.8, sv, bot=False, q=0.5)
        for y in (11, 21):
            hline(im, 4, 12, y, IRON[2]); im.p(12, y, IRON[0])
        hline(im, 4, 12, 25, R('wood')[0])
        ell(im, 8, 8.5, 4.5, 1.5, lambda x, y, d: R('wood')[3] if y < 9 else R('wood')[1])
        vline(im, 8, 1, 8, R('thatch')[3]); vline(im, 9, 1, 8, R('thatch')[1])  # the dasher
        hline(im, 6, 11, 1, R('thatch')[2])
    elif kind == 'butter':
        cube(im, 3, 12, 10, 2, 9, 'plank', ftex=grain(3))
        for y in (15, 19):
            hline(im, 3, 12, y, IRON[2]); im.p(12, y, IRON[0])
        vline(im, 8, 2, 12, R('wood')[2]); vline(im, 9, 2, 12, R('wood')[0])
        hline(im, 4, 13, 3, R('wood')[3]); hline(im, 4, 13, 4, R('wood')[1])
        legs(im, (4, 10), 23, 3, 'plank')
        cube(im, 0, 19, 4, 1, 3, 'cream', 3.0, 2.5, 2.0)     # a pat of butter
    elif kind == 'saddle':
        cube(im, 2, 13, 12, 1, 1, 'wood')
        for i in range(10):                                  # a saddle stand with splayed legs
            im.p(3 - i // 5, 15 + i, R('wood')[2]); im.p(12 + i // 5, 15 + i, R('wood')[0])
        hline(im, 3, 12, 21, R('wood')[1])
        for y in range(6, 17):                               # the saddle
            hw = 6.5 - abs(y - 10) * 0.35
            for x in range(int(8 - hw), int(8 + hw) + 1):
                d = (x - 8) / hw
                t = (3.0 if y < 9 else 2.0) - (1.0 if d > 0.5 else 0) + (0.5 if d < -0.6 else 0)
                if y > 12:
                    t = 1.5 - (0.5 if d > 0.3 else 0)
                im.p(x, y, T('brick', t, x, y))
        ball(im, 12, 6, 1.6, 1.6, 'brick', 1.0, 3.0)
        vline(im, 5, 13, 19, R('brick')[0]); hline(im, 4, 6, 19, STEEL[3])      # a stirrup
        stitch(im, 4, 12, 9, R('cream')[2])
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
