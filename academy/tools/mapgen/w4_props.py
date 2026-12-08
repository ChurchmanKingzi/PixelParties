# -*- coding: utf-8 -*-
"""Props of the port's districts, drawn flat like the older street furniture (w3_town): the hull on the slip, the yard
crane, a rail trolley, timber and drums for the shipyard; boats pulled up and turned over, nets on poles, fish crates
and floats for the fishermen; the monument, a kiosk and cafe tables for the market; cypress, clipped lime, chest tomb
and cross for the church hill; a lemon tree and the lifeguard's chair for the terraces; a loaded wagon for the lanes.

Shading: one ramp per material (light from the top left), 2x2 dither in the steps of a gradient, grain on wood,
courses and moss on stone, rivets and rust on iron, foliage in clumps; sel-out outline (dark below/right, the darkest
tone of the touching material above/left). Cast shadows are thrown by the atlas (objects.cast), not drawn here.

    python3 w4_props.py out.png

Registered through w4_atlas (the fourth group of the object sheet)."""
import math
from pal import RAMP, Img, vnoise, OUTLINE
from objects import line

_h, _s = vnoise(419)
_out = []
_OUT = tuple(OUTLINE)
_RL = {}
for _k, _v in RAMP.items():
    for _i, _c in enumerate(_v):
        _RL.setdefault(tuple(_c), (_k, _i))


# ───────────────────────── the drawing kit ─────────────────────────
def C(r, i):
    rr = RAMP[r]
    return rr[max(0, min(len(rr) - 1, int(i)))]


T = lambda r, t: C(r, t)


def tn(r, t, x=0, y=0):
    """A ramp tone at a fractional position, with a 2x2 checker in the middle of each step (1-2 px dither bands)."""
    rr = RAMP[r]
    t = max(0.0, min(len(rr) - 1, t))
    i = int(t)
    f = t - i
    if i >= len(rr) - 1 or f < 0.3:
        return rr[min(i, len(rr) - 1)]
    if f > 0.7:
        return rr[i + 1]
    return rr[i + 1] if (x + y) % 2 == 0 else rr[i]


def sh(im, x, y, r, t):
    im.p(x, y, tn(r, t, x, y))


def _cl(v, a=0.0, b=1.0):
    return a if v < a else b if v > b else v


def selout(im):
    """Outline pass: OUTLINE below/right and in crevices, the darkest tone of the touching material above/left."""
    px, w, h = im.px, im.w, im.h
    op = lambda x, y: 0 <= x < w and 0 <= y < h and px[x, y][3] == 255
    todo = []
    for y in range(h):
        for x in range(w):
            if px[x, y][3]:
                continue
            dn, rt, up, lf = op(x, y + 1), op(x + 1, y), op(x, y - 1), op(x - 1, y)
            if not (dn or rt or up or lf):
                continue
            c = _OUT
            if (dn or rt) and not (up or lf):
                n = px[x, y + 1] if dn else px[x + 1, y]
                k = _RL.get(tuple(n[:3]))
                if k:
                    c = RAMP[k[0]][0]
            todo.append((x, y, c))
    for x, y, c in todo:
        im.p(x, y, c)
    return im


def hgrain(x, y, seed=0, k=0.7):
    """Wood grain along x: long dark streaks, a few lighter ones."""
    v = _s(x * 0.11 + seed * 3.7, y * 0.9 + seed * 5.3)
    return -k if v > 0.66 else (0.3 if v < 0.2 else 0.0)


def vgrain(x, y, seed=0, k=0.7):
    v = _s(x * 0.9 + seed * 5.3, y * 0.11 + seed * 3.7)
    return -k if v > 0.66 else (0.3 if v < 0.2 else 0.0)


def speck(x, y, seed=0, k=0.5):
    v = _h(x * 7 + seed, y * 5 + seed * 3)
    return -k if v > 0.9 else (k * 0.6 if v < 0.06 else 0.0)


def contact(im, x, y):
    """Darkens one pixel to the darkest tone of its own material (a contact seam)."""
    c = im.get(x, y)
    if c[3]:
        k = _RL.get(tuple(c[:3]))
        if k:
            im.p(x, y, RAMP[k[0]][0])


def bx(im, x, y, w, h, ramp, t=2.2, g=None, seed=0, top=1):
    """A box face: lit top arris and left edge, shade on the right and at the foot, optional grain ('h'/'v'/'s')."""
    for yy in range(h):
        for xx in range(w):
            X, Y = x + xx, y + yy
            v = t
            if yy < top and h > 2:
                v += 0.7
            if xx == 0 and w > 2:
                v += 0.3
            if xx == w - 1 and w > 2:
                v -= 0.7
            if yy == h - 1 and h > 2:
                v -= 0.5
            if g == 'h':
                v += hgrain(X, Y, seed, 0.5)
            elif g == 'v':
                v += vgrain(X, Y, seed, 0.5)
            elif g == 's':
                v += speck(X, Y, seed, 0.4)
            sh(im, X, Y, ramp, v)


def ball(im, cx, cy, rx, ry, r, lo=0.4, hi=3.3, gloss=0.0, rim=0.0, tex=None, clip=None):
    """Shaded ellipsoid; tex(x, y, dx, dy) adds to the tone; gloss puts a highlight up left, rim a reflex down right."""
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
            d = dx * dx + dy * dy
            if d > 1.0 or (clip and not clip(x, y)):
                continue
            nz = math.sqrt(1.0 - d)
            l = -0.5 * dx - 0.62 * dy + 0.6 * nz
            t = lo + (hi - lo) * _cl((l + 0.4) / 1.35)
            if rim and d > 0.7 and dx + dy > 0.5:
                t += rim
            if tex:
                t += tex(x, y, dx, dy)
            if gloss and (dx + 0.4) ** 2 + (dy + 0.45) ** 2 < gloss:
                t = 3.6
            sh(im, x, y, r, t)


def vcyl(im, x0, y0, w, h, r, lo=0.6, hi=3.2, gloss=False, tex=None):
    """Upright cylinder: lit at the left third, shade on the right."""
    for xx in range(w):
        u = (xx + 0.5) / w * 2 - 1
        nz = math.sqrt(max(0.0, 1 - u * u))
        t0 = lo + (hi - lo) * _cl((-0.62 * u + 0.78 * nz + 0.55) / 1.55)
        for yy in range(h):
            t = t0 + (tex(x0 + xx, y0 + yy) if tex else 0)
            if gloss and w >= 3 and xx == max(0, int(w * 0.25)):
                t = 3.6
            sh(im, x0 + xx, y0 + yy, r, t)


def foliage(im, cx, cy, rx, ry, r, seed=0, rc=3.2, lo=0, hi=3, inside=None, fill=True, squash=0.85, bump=1.12):
    """A crown of leaf clumps: a dark underfill, then clumps from the top down, each in one tone of the ramp (by its
    place in the crown, lit from the top left) with a lighter cap up left and a dark crescent down right, so the crown
    reads as overlapping leaf masses instead of a smooth ball."""
    if inside is None:
        inside = lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.0
    if fill:
        for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
            for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
                if inside(x + 0.5, y + 0.5):
                    im.p(x, y, C(r, lo))
    pts = []
    step = rc * 1.25
    row = 0
    y = cy - ry + rc * 0.5
    while y <= cy + ry - rc * 0.2:
        x = cx - rx + (step * 0.5 if row % 2 else 0) + rc * 0.3
        while x <= cx + rx - rc * 0.2:
            jx = (_h(int(x * 3) + seed, int(y * 3)) - 0.5) * step * 0.5
            jy = (_h(int(x * 3), int(y * 3) + seed * 7) - 0.5) * step * 0.4
            if inside(x + jx, y + jy):
                pts.append((x + jx, y + jy))
            x += step
        y += step * 0.7
        row += 1
    pts.sort(key=lambda p: p[1])
    for i, (px_, py_) in enumerate(pts):
        gx, gy = (px_ - cx) / rx, (py_ - cy) / ry
        shift = -0.6 * gx - 0.75 * gy + 0.15 + (_h(i, seed + 1) - 0.5) * 0.2
        base = int(max(lo + 1, min(hi - 1, round(1.5 + shift * 1.5))))
        rr = rc * (0.85 + 0.3 * _h(i, seed))
        loose = lambda x, y: inside(cx + (x - cx) / bump, cy + (y - cy) / bump)
        for yy in range(int(py_ - rr) - 1, int(py_ + rr) + 2):
            for xx in range(int(px_ - rr) - 1, int(px_ + rr) + 2):
                dx, dy = (xx + 0.5 - px_) / rr, (yy + 0.5 - py_) / (rr * squash)
                d = dx * dx + dy * dy
                if d > 1.0 or not loose(xx + 0.5, yy + 0.5):
                    continue
                k = base
                cap = (dx + 0.3) ** 2 + (dy + 0.45) ** 2
                chk = (xx + yy) % 2 == 0
                if dy > 0.25 and d > 0.5 and dx > -0.6:
                    k = base - 1 if d > 0.62 or chk else base        # the shaded crescent under the clump
                elif cap < 0.16:
                    k = base + 1                                     # its lit cap
                elif cap < 0.3 and chk:
                    k = base + 1
                im.p(xx, yy, C(r, max(lo, min(hi, k))))


def add(name, im, foot=(1, 1), flat=False, cast=True):
    selout(im)
    _out.append((name, im, foot, flat, cast))


# ───────────────────────── the props ─────────────────────────
def hull():
    """A boat half planked on the stocks: keel and ribs open at the bow end, strakes on at the stern, shores under it."""
    im = Img(150, 74)
    keel = lambda x: 56 - int(8 * math.sin(math.pi * min(1.0, max(0.0, (x - 6) / 138.0))) ** 0.8) + (int((16 - x) * 0.9) if x < 16 else 0) * -1
    sheer = lambda x: 22 + int(10 * math.sin(math.pi * (x - 6) / 138.0)) - (int((20 - x) * 0.7) if x < 20 else 0) - (int((x - 128) * 0.5) if x > 128 else 0)
    for x in range(6, 145):
        k, s_ = keel(x) + 6, sheer(x)
        planked = x > 78 + (s_ % 5)
        mid = s_ + (k - s_) // 2
        for y in range(s_, k):
            f = (y - s_) / float(max(1, k - s_))
            if planked or f > 0.72:
                st, ry = (y - s_) // 5, (y - s_) % 5
                t = 3.0 - f * 1.9 + (0.7 if ry == 0 else 0) + hgrain(x, y, st, 0.5)
                if ry == 4 or (x + st * 29) % 41 == 0:
                    t = 0.3                                          # plank seams and butts
                if planked and abs(x - (78 + (s_ % 5))) < 2:
                    t -= 0.6
                sh(im, x, y, 'wood', t)
            elif (x - 8) % 9 < 2:                                    # the ribs, rounded
                sh(im, x, y, 'thatch', (3.1 if (x - 8) % 9 == 0 else 1.8) - f * 0.9 + vgrain(x, y, 2, 0.4))
            elif (x - 8) % 9 == 5 and y > s_ + 2:                    # the far ribs, seen through
                sh(im, x, y, 'wood', 1.3 - f * 0.5)
            elif y == s_:
                im.p(x, y, C('thatch', 3))                             # sheer strake
            elif y == s_ + 1:
                im.p(x, y, C('thatch', 1))
            elif y == mid:
                im.p(x, y, C('thatch', 2))                             # a ribband
            elif y == mid + 1:
                im.p(x, y, C('wood', 1))
    for x in range(4, 147):                                          # the keel timber
        for y in range(keel(x) + 6, keel(x) + 9):
            sh(im, x, y, 'wood', 2.2 - (y - keel(x) - 6) * 0.7 + hgrain(x, y, 5, 0.4))
    for i in range(18):                                              # stem and stern post
        for (bx_, by_, sx) in ((5 + i // 6, 54 - i * 2, 0), (144 - i // 9, 56 - i * 2, 1)):
            for dy in (0, -1):
                im.p(bx_, by_ + dy, C('wood', 3 if not sx else 2)); im.p(bx_ + 1, by_ + dy, C('wood', 1))
    for x in (22, 48, 74, 100, 126):                                 # stocks, wedges and shores
        bx(im, x - 5, 64, 12, 5, 'wood', 1.9, g='h', seed=x)
        bx(im, x - 3, 60, 8, 4, 'thatch', 2.2, g='v', seed=x)
        for xx in range(x - 3, x + 5):
            contact(im, xx, 64)
        for i in range(16):
            im.p(x - 12 + i // 2, 70 - i, C('thatch', 3)); im.p(x - 11 + i // 2, 70 - i, C('thatch', 1))
    for x in range(8, 142):                                          # the slipway's cradle beam
        im.p(x, 69, C('wood', 2 if (x // 2) % 2 else 1))
    bx(im, 84, 10, 2, 26, 'thatch', 2.2); bx(im, 110, 12, 2, 24, 'thatch', 2.2)      # a staging
    for x in (84, 110):
        im.p(x, 10 if x == 84 else 12, C('thatch', 3))
    bx(im, 82, 18, 32, 2, 'plank', 2.6, g='h', seed=3)
    for i in range(6):
        bx(im, 96, 20 + i * 4, 5, 1, 'thatch', 2.6)
        im.p(100, 20 + i * 4, C('thatch', 1))
    return im


def gantry():
    """The yard's crane: a timber tower on a stone ballast box, a riveted cab, a lattice jib with block and hook."""
    im = Img(96, 118)
    for y in range(98, 116):                                         # ballast box in courses
        for x in range(28 if y < 101 else 30, 62 if y < 101 else 60):
            if y < 101:
                t = 3.2 if y == 98 else 2.8 if y == 99 else 1.6
            else:
                c = (y - 101) // 4
                t = 2.4 - (y - 101) * 0.03 + (0.6 if (y - 101) % 4 == 0 else 0)
                if (y - 101) % 4 == 3 or (x + c * 5) % 10 == 0:
                    t = 0.7
            t -= 0.8 if x >= (61 if y < 101 else 59) else 0
            sh(im, x, y, 'cobble', t + speck(x, y, 3, 0.4))
    for y in range(22, 98):                                          # lattice tower
        w = 9 + (y - 22) * 5 // 76
        ph = (y - 22) % 16
        xx = int(-w + 2 + (2 * w - 4) * ph / 15.0)
        im.p(45 + xx, y, C('thatch', 3)); im.p(45 + xx + 1, y, C('thatch', 1))
        im.p(45 - xx, y, C('thatch', 2)); im.p(45 - xx + 1, y, C('thatch', 1))
        if ph == 0:
            for x in range(45 - w, 46 + w):
                im.p(x, y, C('wood', 3)); im.p(x, y + 1, C('wood', 1))
        im.p(45 - w, y, C('wood', 3)); im.p(46 - w, y, C('wood', 1)); im.p(44 + w, y, C('wood', 2)); im.p(45 + w, y, C('wood', 0))
        if ph == 0:                                                  # gusset plates with a rivet
            for gx in (45 - w, 44 + w):
                im.p(gx, y, C('slate', 3)); im.p(gx + 1, y, C('slate', 1)); im.p(gx, y + 1, C('slate', 2)); im.p(gx + 1, y + 1, C('slate', 0))
    for x in range(36, 56):
        contact(im, x, 98) if im.get(x, 97)[3] else None
    bx(im, 34, 12, 24, 12, 'slate', 2.0)                             # the cab
    for x in range(35, 57, 3):
        im.p(x, 13, C('slate', 3)); im.p(x, 22, C('slate', 3)); im.p(x + 1, 22, C('slate', 0))
    for y in range(15, 20):                                          # window
        for x in range(38, 44):
            im.p(x, y, C('glass', 3 if x - 38 + (y - 15) < 3 else 1 if x > 41 else 2))
    for x in range(37, 45):
        im.p(x, 14, C('white', 3)); im.p(x, 20, C('white', 1))
    for y in range(14, 21):
        im.p(37, y, C('white', 3)); im.p(44, y, C('white', 1))
    bx(im, 48, 15, 5, 8, 'slate', 1.4)                               # door
    im.p(49, 19, C('gold', 1))
    for y in range(9, 13):                                           # roof
        for x in range(32, 60):
            sh(im, x, y, 'tile', (3.1 if y == 9 else 2.4 if y < 12 else 1.2) - (0.7 if x == 59 else 0) + (0.3 if x == 32 else 0))
    for i in range(52):                                              # the jib: two chords and the lacing
        x, y = 56 + i * 36 // 52, 14 - i * 10 // 52
        yb = y + 5 - i * 4 // 52
        im.p(x, y, C('slate', 3)); im.p(x, y + 1, C('slate', 1))
        im.p(x, yb, C('slate', 2)); im.p(x, yb + 1, C('slate', 0))
        if i % 6 == 0:
            line(im, x, y + 2, x + 3, yb - 1, C('slate', 2) if (i // 6) % 2 else C('slate', 1))
            im.p(x, y, C('white', 3))
    for i in range(30):                                              # the back stay
        im.p(34 - i * 22 // 30, 12 + i * 12 // 30, C('slate', 1))
    bx(im, 8, 24, 10, 8, 'cobble', 2.0, g='s')                       # counterweight
    for x in range(8, 18):
        im.p(x, 28, C('cobble', 0))
    for y in range(6, 60):                                           # the fall and the hook
        im.p(91, y, C('slate', 1 if y % 2 else 0))
    bx(im, 88, 60, 7, 5, 'slate', 2.0)
    im.p(89, 61, C('white', 3)); im.p(93, 63, C('slate', 0))
    for x, y, c in ((91, 65, 2), (91, 66, 2), (91, 67, 1), (90, 68, 1), (89, 67, 2), (89, 66, 3), (92, 66, 1)):
        im.p(x, y, C('slate', c))
    return im


def trolley():
    """A rail trolley: an iron-strapped timber frame on two flanged wheels, a load of baulks lashed with chain."""
    im = Img(40, 24)
    bx(im, 2, 12, 36, 5, 'wood', 2.1, g='h', seed=2)
    for x in (6, 20, 33):
        for y in range(12, 17):
            im.p(x, y, C('slate', 3 if y == 12 else 2)); im.p(x + 1, y, C('slate', 1))
        im.p(x, 14, C('white', 3))
    for wx in (9, 30):                                               # wheels: tyre, web, hub
        for y in range(15, 24):
            for x in range(wx - 5, wx + 5):
                dx, dy = (x + 0.5 - wx) / 4.3, (y + 0.5 - 19.5) / 4.3
                d = dx * dx + dy * dy
                if d > 1.0:
                    continue
                lit = -(dx + dy) * 0.7
                if d > 0.62:
                    sh(im, x, y, 'slate', 1.6 + lit * 1.4)
                else:
                    sh(im, x, y, 'dark', 2.2 + lit)
        for x, y in ((wx - 1, 18), (wx, 18), (wx - 1, 19)):
            im.p(x, y, C('slate', 3))
        im.p(wx, 19, C('slate', 1)); im.p(wx - 2, 17, C('slate', 2)); im.p(wx + 1, 21, C('slate', 1))
    for i, (x, y, w) in enumerate(((4, 8, 30), (6, 4, 28), (5, 0, 24))):
        for k in range(w // 6):
            x0 = x + k * 6
            bx(im, x0, y, 6, 4, 'thatch', 2.5 - (k + i) % 3 * 0.3)
            im.p(x0 + 2, y + 2, C('thatch', 1)); im.p(x0 + 3, y + 1, C('thatch', 3))
    for x in range(4, 36):
        contact(im, x, 12) if im.get(x, 11)[3] else None
    for y in range(1, 12):                                           # the chain
        for cx_ in (12, 26):
            if im.get(cx_, y)[3]:
                im.p(cx_, y, C('slate', 3 if y % 2 else 1))
    return im


def timber():
    """Sawn baulks stacked end on with stickers between the layers: end grain with pith and rings, a check here and there."""
    im = Img(52, 30)
    for r in range(5):
        y = 24 - r * 5
        for k in range(8 - r % 2):
            x0 = 2 + k * 6 + (3 if r % 2 else 0)
            base = 2.7 - ((k * 3 + r) % 3) * 0.3
            for yy in range(4):
                for xx in range(6):
                    t = base + (0.6 if yy == 0 else 0) - (0.8 if xx == 5 else 0) - (0.5 if yy == 3 else 0) + (0.3 if xx == 0 else 0)
                    sh(im, x0 + xx, y + yy, 'thatch', t)
            im.p(x0 + 2, y + 2, C('thatch', 1)); im.p(x0 + 3, y + 2, C('thatch', 2)); im.p(x0 + 2, y + 1, C('thatch', 2))
            if _h(k, r) > 0.6:
                im.p(x0 + 4, y + 1, C('wood', 2)); im.p(x0 + 4, y + 2, C('wood', 2))     # a check
        if r < 4:
            for x in (8, 26, 44):
                for xx in range(x - 2, x + 2):
                    im.p(xx, y - 1, C('wood', 3 if xx == x - 2 else 1))
    for x in range(0, 52):
        im.p(x, 28, C('wood', 2 if x % 9 else 1)); im.p(x, 29, C('wood', 0))
    return im


def _drum(im, x, y, c, w=10, h=15, label=False, seed=0):
    vcyl(im, x, y + 2, w, h - 2, c, 0.5, 3.1, gloss=True)
    for yy in (y + 2 + (h - 2) // 3, y + 2 + 2 * (h - 2) // 3):     # rolling hoops
        for xx in range(x, x + w):
            im.p(xx, yy, C(c, 3 if xx < x + w // 2 else 2)); im.p(xx, yy + 1, C(c, 0))
    for xx in range(x, x + w):
        im.p(xx, y + h - 1, C(c, 0))
    for yy in range(y, y + 3):                                       # the lid seen from above
        for xx in range(x, x + w):
            dx = (xx + 0.5 - x - w / 2.0) / (w / 2.0)
            dy = (yy + 0.5 - y - 1.5) / 1.5
            if dx * dx + dy * dy > 1.15:
                continue
            rim = dx * dx + dy * dy > 0.5
            im.p(xx, yy, C(c, 3 if rim and dy < 0.3 else 1 if rim else 2))
    im.p(x + 2, y + 1, C('dark', 1)); im.p(x + 3, y + 1, C(c, 3))
    for k in range(3):
        rx_, ry_ = x + int(_h(seed, k) * (w - 2)) + 1, y + h - 2 - int(_h(k, seed) * 3)
        im.p(rx_, ry_, C('brick', 1))
    if label:
        for yy in range(y + 7, y + 10):
            for xx in range(x + 3, x + 7):
                im.p(xx, yy, C('cream', 3 if yy == y + 7 else 2))
        im.p(x + 4, y + 8, C('slate', 1)); im.p(x + 5, y + 8, C('slate', 1))


def drums():
    """Oil drums, two at the back, three in front: painted steel with rolling hoops, lids with a bung, rust, a label."""
    im = Img(32, 28)
    _drum(im, 6, 0, 'slate', seed=1)
    _drum(im, 16, 1, 'blue', seed=2)
    _drum(im, 1, 11, 'teal', seed=3)
    _drum(im, 11, 12, 'red', label=True, seed=4)
    _drum(im, 21, 11, 'slate', seed=5)
    return im


def sentry():
    """A striped sentry box: front and shaded side, a dark doorway with its bench, a pyramid roof with a knob."""
    im = Img(20, 38)
    for y in range(13, 36):
        for x in range(2, 18):
            st = ((x + y) // 4) % 2
            side = x >= 15
            if side:
                t = 1.4 if st else 0.4
            else:
                t = (2.8 - (x - 2) * 0.05) if st else 1.8
            sh(im, x, y, 'white' if st else 'dark', t)
    for y in range(16, 35):                                          # the doorway
        for x in range(5, 13):
            sh(im, x, y, 'dark', 0.3 + (y - 16) * 0.04 + (0.3 if x < 7 else 0))
    for x in range(5, 13):
        im.p(x, 15, C('white', 1)); im.p(x, 28, C('wood', 2)); im.p(x, 29, C('wood', 0))
    for y in range(15, 35):
        im.p(4, y, C('white', 3)); im.p(13, y, C('white', 1))
    for i in range(10):                                              # roof: lit face, shaded face, eave
        y = 12 - i
        for x in range(1 + i, 19 - i):
            if y == 12:
                t = 0.8
            else:
                t = 2.9 if x < 10 else 1.4
            sh(im, x, y, 'slate', t)
    for x in range(2, 18):
        contact(im, x, 13)
    im.p(9, 1, C('gold', 1)); im.p(10, 1, C('gold', 0)); im.p(9, 0, C('sand', 3))
    bx(im, 1, 35, 18, 3, 'cobble', 2.2, g='s')
    return im


def boat_up(col):
    """A boat turned keel up on trestles: tarred bottom and painted topsides in clinker strakes, the keel along the top."""
    im = Img(58, 22)
    for x in (9, 10, 11, 12, 43, 44, 45, 46):                       # trestles
        for y in range(16, 21):
            im.p(x, y, C('wood', 2 if x in (9, 43) else 1 if x in (12, 46) else 1 + (y % 2)))
    for x in range(2, 56):
        d = (x - 29) / 27.0
        top = 4 + int(11 * d ** 4) + (1 if abs(d) > 0.85 else 0)
        for y in range(top, 18):
            f = (y - top) / float(max(1, 18 - top))
            st, ry = (y - top) // 4, (y - top) % 4
            t = 3.1 - f * 1.9 + (0.6 if ry == 0 else 0) - abs(d) ** 3 * 0.6 + hgrain(x, y, st, 0.4)
            if ry == 3:
                t = 0.4
            if y == 17:
                im.p(x, y, C('white', 2 if x % 7 else 1))               # rubbing strake
                continue
            sh(im, x, y, col if y > 12 else 'wood', t)
    for x in range(6, 52):
        y = 3 + int(11 * ((x - 29) / 27.0) ** 4)
        im.p(x, y, C('wood', 3)); im.p(x, y + 1, C('wood', 1))
    return im


def boat_mast(col):
    """A fishing boat pulled up on the sand: clinker hull, painted band and stripe, mast with a furled sail, stays, shores."""
    im = Img(70, 76)
    for x in range(4, 66):
        d = (x - 35) / 31.0
        bot = 70 - int(7 * d * d) - (int((10 - x) * 0.8) if x < 10 else 0)
        top = 56 + int(2 * math.cos(d * 3)) - (4 if x < 10 or x > 60 else 0)
        for y in range(top, bot):
            band = y - top
            f = band / float(max(1, bot - top))
            t = 3.0 - f * 1.6 - abs(d) ** 3 * 0.7
            if band == 0:
                r, t = col, 3.3
            elif band < 5:
                r = col
                t += 0.2
            elif band < 7:
                r, t = 'white', 3.1 if band == 5 else 2.3
            else:
                r = 'wood'
                if (band - 7) % 4 == 3:
                    t = 0.4
                elif (band - 7) % 4 == 0:
                    t += 0.5
                t += hgrain(x, y, band // 4, 0.4)
            sh(im, x, y, r, t)
    vcyl(im, 33, 4, 3, 54, 'wood', 0.8, 3.1, tex=lambda x, y: vgrain(x, y, 4, 0.4))
    for i in range(40):                                              # the yard and its furled sail, with gaskets
        x, y = 14 + i, 20 - i // 5
        im.p(x, y, C('wood', 2))
        bump = (i % 5) < 3
        im.p(x, y + 1, C('white', 3 if bump else 2)); im.p(x, y + 2, C('white', 2 if bump else 1)); im.p(x, y + 3, C('white', 1 if bump else 0))
        if i % 5 == 4:
            for k in range(1, 4):
                im.p(x, y + k, C('thatch', 2 if k == 1 else 1))
    for i in range(50):                                              # stays
        im.p(34 - i * 28 // 50, 6 + i, C('wood', 1))
        im.p(35 + i * 28 // 50, 6 + i, C('wood', 1))
    for x in range(36, 44):                                          # the pennant
        for y in range(2, 2 + max(1, 4 - (x - 36) // 2)):
            im.p(x, y, C('red', 3 if y == 2 else 2 if x < 40 else 1))
    im.p(33, 3, C('gold', 1)); im.p(34, 3, C('gold', 0))
    for i in range(10):                                              # shores
        im.p(12 + i // 2, 74 - i, C('thatch', 3)); im.p(13 + i // 2, 74 - i, C('thatch', 1))
        im.p(54 - i // 2, 74 - i, C('thatch', 2)); im.p(55 - i // 2, 74 - i, C('thatch', 0))
    for x in range(24, 31):                                          # the registration board
        for y in range(60, 63):
            im.p(x, y, C('cream', 3 if y == 60 else 2))
    for x in (25, 26, 28, 29):
        im.p(x, 61, C('slate', 1))
    return im


def nets():
    """Nets hung to dry over a line between poles: the mesh in folds (lit ridges, dark hollows), cork floats along
    the head rope, lead weights at the foot."""
    im = Img(60, 36)
    for x in (4, 30, 55):
        vcyl(im, x, 4, 2, 31, 'wood', 0.8, 3.0)
        im.p(x, 3, C('wood', 3)); im.p(x + 1, 3, C('wood', 1))
    for x in range(5, 56):
        if x in (30, 31):
            continue
        sag = int(5 * math.sin(math.pi * ((x - 5) % 26) / 26.0))
        y0 = 7 + sag
        foot = 26 + sag // 2 + (x * 7 % 3)
        fold = math.sin(x * 0.55)
        r = 'teal' if (x // 26) % 2 == 0 else 'pine'
        for y in range(y0 + 1, foot):
            if (x + y) % 3 == 0 or (x - y) % 3 == 0:
                knot = (x + y) % 3 == 0 and (x - y) % 3 == 0
                t = 1.5 + fold * 1.0 - (y - y0) * 0.02 + (0.6 if knot else 0)
                sh(im, x, y, r, t)
        im.p(x, y0, C('thatch', 2)); im.p(x, y0 + 1, C('thatch', 0)) if (x + y0) % 3 else None
        if x % 6 == 0:                                               # cork floats
            im.p(x, y0 + 1, C('tile', 3)); im.p(x + 1, y0 + 1, C('tile', 2)); im.p(x, y0 + 2, C('tile', 2)); im.p(x + 1, y0 + 2, C('tile', 0))
        if x % 4 == 1:
            im.p(x, foot, C('slate', 2))
    return im


def _crate(im, x, y, w, h, seed=0, fish=True):
    """A fish crate: rim and the catch on ice seen from above (grey backs, white bellies), slatted front, corner posts."""
    if fish:
        pat_a = ('foam', 1), ('slate', 3), ('slate', 3), ('slate', 2), ('slate', 1)
        pat_b = ('white', 2), ('white', 3), ('white', 2), ('foam', 1), ('foam', 0)
        for yy in range(y, y + 3):
            for xx in range(x, x + w):
                if yy == y or xx in (x, x + w - 1):
                    im.p(xx, yy, C('thatch', 3 if yy == y else 2))
                    continue
                k = (xx - x + seed * 2 + (yy - y) * 1) % 5
                r, i = (pat_a if yy == y + 1 else pat_b)[k]
                im.p(xx, yy, C(r, i))
        y0 = y + 3
    else:
        y0 = y
    for yy in range(y0, y + h):                                      # slatted front
        ry = yy - y0
        for xx in range(x, x + w):
            if ry in (3, 7) or (yy == y + h - 1):
                im.p(xx, yy, C('wood', 0 if ry in (3, 7) else 1))
                continue
            t = 2.6 + (0.6 if ry in (0, 4) else 0) - (0.5 if ry in (2, 6) else 0) + hgrain(xx, yy, seed, 0.4)
            if xx in (x, x + 1):
                t = 2.0 + (0.6 if xx == x else 0)
            if xx in (x + w - 2, x + w - 1):
                t = 1.2 - (0.4 if xx == x + w - 1 else 0)
            sh(im, xx, yy, 'thatch', t)
    for xx in range(x + w // 2 - 2, x + w // 2 + 1):                  # a stencilled mark
        im.p(xx, y0 + 5, C('wood', 1))


def fishcrates():
    """Fish crates stacked two high: slatted sides, the catch on ice in the top ones, a stencil on each."""
    im = Img(38, 26)
    _crate(im, 1, 14, 12, 11, 1)
    _crate(im, 13, 14, 12, 11, 2)
    _crate(im, 25, 15, 12, 10, 3)
    _crate(im, 6, 6, 12, 10, 4)
    _crate(im, 19, 7, 12, 10, 5)
    for x in range(6, 31):
        contact(im, x, 16) if im.get(x, 15)[3] and im.get(x, 16)[3] else None
    return im


def buoys():
    """Net floats in a heap: glossy painted balls with bands and rope loops, a coil of rope at their foot."""
    im = Img(30, 24)
    for x in range(2, 28):                                           # the rope coil, twisted
        im.p(x, 21, C('thatch', 3 if x % 3 == 0 else 2 if x % 3 == 1 else 1))
        if 3 <= x <= 26:
            im.p(x, 22, C('thatch', 2 if x % 3 == 1 else 1 if x % 3 == 2 else 0))
    for x, y, r, c in ((13, 8, 6, 'thatch'), (24, 9, 4, 'white'), (7, 16, 6, 'tile'), (19, 17, 5, 'red')):
        band = 'white' if c in ('red', 'tile') else 'red'
        ball(im, x, y, r, r, c, 0.6, 3.2, gloss=0.05, rim=0.5)
        for xx in range(x - r, x + r + 1):                           # a painted band round the middle
            for yy in (y, y + 1):
                cc = im.get(xx, yy)
                if cc[3] and abs(xx + 0.5 - x) < r - 0.5:
                    k = _RL.get(tuple(cc[:3]))
                    im.p(xx, yy, C(band, k[1] if k else 2))
        im.p(x - 1, y - r - 1, C('slate', 3)); im.p(x, y - r - 1, C('slate', 1))          # the eye for the line
    return im


def monument():
    """A column on a stepped base with a bronze figure on top: steps with lit treads and moss, a moulded pedestal with
    a verdigris plaque, a fluted shaft in courses, a capital."""
    im = Img(48, 96)
    for i, (w, h) in enumerate(((46, 5), (38, 5), (30, 6))):
        x0, y0 = 24 - w // 2, 91 - i * 5 - (1 if i == 2 else 0)
        for y in range(y0, y0 + h):
            for x in range(x0, x0 + w):
                j = y > y0 + 1 and (x + i * 3) % 8 == 0
                t = (3.2 if y == y0 else 2.8 if y == y0 + 1 else 2.0 - (0.4 if y == y0 + h - 1 else 0)) - (0.7 if x == x0 + w - 1 else 0) - (1.2 if j else 0)
                sh(im, x, y, 'plaza', t + speck(x, y, i, 0.4))
        if i:
            for x in range(x0, x0 + w):
                contact(im, x, y0 + h) if im.get(x, y0 + h)[3] else None
    for x0, w in ((3, 4), (17, 3), (36, 5)):                       # moss cushions in the corners of the steps
        for x in range(x0, x0 + w):
            im.p(x, 91, C('leaf', 3 if x < x0 + w - 1 else 2)); im.p(x, 92, C('leaf', 2 if x < x0 + w - 1 else 1))
        im.p(x0 + 1, 90, C('leaf', 3)); im.p(x0 + 1, 93, C('leaf', 1))
    bx(im, 15, 62, 18, 18, 'cream', 2.4, g='s')                      # pedestal, cornice, base moulding
    bx(im, 13, 60, 22, 3, 'cream', 2.9)
    bx(im, 13, 78, 22, 3, 'cream', 2.3)
    for x in range(15, 33):
        contact(im, x, 63)
    for y in range(66, 75):                                          # the plaque
        for x in range(19, 29):
            if x == 19 or y == 66:
                im.p(x, y, C('gold', 1))                              # bronze: gold[0..1] only (gold[2:] glows at night)
            elif x == 28 or y == 74:
                im.p(x, y, C('gold', 0))
            else:
                im.p(x, y, tn('gold', 0.5 if x > 24 else 0.8, x, y))
    for y in (68, 70, 72):
        for x in range(21, 27):
            if _h(x, y) > 0.3:
                im.p(x, y, C('gold', 0))
    im.p(20, 73, C('teal', 2)); im.p(27, 67, C('teal', 1)); im.p(24, 73, C('teal', 2))
    for y in range(26, 60):                                          # the fluted shaft in courses
        for x in range(19, 29):
            u = (x + 0.5 - 24) / 5.0
            t = 0.9 + 2.3 * _cl((-0.62 * u + 0.78 * math.sqrt(max(0.0, 1 - u * u)) + 0.5) / 1.55)
            if (x - 19) % 3 == 2:
                t -= 0.6
            if (y - 26) % 9 == 8:
                t -= 0.5
            sh(im, x, y, 'cream', t)
    bx(im, 16, 22, 16, 4, 'cream', 2.8)                              # capital and abacus
    for x in (17, 30):
        im.p(x, 24, C('cream', 1)); im.p(x + 1, 24, C('cream', 3))
    bx(im, 18, 20, 12, 2, 'cream', 2.4)
    for x in range(19, 29):
        contact(im, x, 26)
    bx(im, 20, 18, 8, 2, 'teal', 1.4)                                # the figure: bronze, polished highlights
    ball(im, 24, 8, 3, 3, 'teal', 0.6, 3.0, gloss=0.08)
    for y in range(11, 18):
        for x in range(21, 27):
            u = (x + 0.5 - 24) / 3.0
            sh(im, x, y, 'teal', 2.6 - (u + 1) * 0.9 - (0.4 if (x + y) % 4 == 0 and y > 13 else 0))
    for y in range(12, 18):
        im.p(19, y, C('teal', 2)); im.p(20, y, C('teal', 1))
    for y in range(9, 14):
        im.p(27, y, C('teal', 2)); im.p(28, y, C('teal', 1))
    for y in range(2, 13):
        im.p(29, y, C('gold', 1 if y > 3 else 0))                       # the staff
    im.p(29, 1, C('sand', 3))
    return im


def kiosk():
    """A round kiosk: panelled green body, a window and a poster, a counter ledge; ribbed teal roof with a valance."""
    im = Img(34, 58)
    for y in range(22, 54):
        for x in range(5, 29):
            u = (x + 0.5 - 17) / 12.0
            t = 0.6 + 2.6 * _cl((-0.62 * u + 0.78 * math.sqrt(max(0.0, 1 - u * u)) + 0.5) / 1.55)
            if (x - 5) % 6 == 5:
                t -= 0.8                                              # panel seams
            if y in (26, 44):
                t += 0.6
            sh(im, x, y, 'pine', t)
    for y in range(28, 40):                                          # window
        for x in range(8, 17):
            if x in (8, 16) or y in (28, 39):
                im.p(x, y, C('white', 3 if (x == 8 or y == 28) else 1))
            else:
                im.p(x, y, C('glass', 3 if (x - 9) + (y - 29) < 4 else 1 if x > 13 or y > 36 else 2))
    for y in range(28, 40):                                          # poster
        for x in range(19, 26):
            im.p(x, y, C('cream', 3 if y == 28 or x == 19 else 1 if x == 25 or y == 39 else 2))
    for x in range(20, 25):
        im.p(x, 30, C('red', 2)); im.p(x, 31, C('red', 1))
    for y in (33, 35, 37):
        for x in range(20, 24 + (y % 2)):
            if _h(x, y) > 0.3:
                im.p(x, y, C('slate', 1))
    im.p(21, 35, C('blue', 2)); im.p(22, 35, C('blue', 2))
    bx(im, 6, 40, 22, 2, 'wood', 2.4, g='h')
    for x in range(6, 28):
        contact(im, x, 42)
    bx(im, 5, 52, 24, 4, 'cobble', 2.2, g='s')
    for i in range(13):                                              # the roof: ribbed cone
        y = 20 - i
        half = 14 - i
        for x in range(3 + i, 31 - i):
            u = (x + 0.5 - 17) / max(1.0, half)
            t = 0.8 + 2.4 * _cl((-0.62 * u + 0.78 * math.sqrt(max(0.0, 1 - u * u)) + 0.6) / 1.55)
            q = u * 4.0
            if abs(q - round(q)) < 0.12 * (1 + i * 0.08):
                t -= 0.9                                             # the ribs
            sh(im, x, y, 'teal', t)
    for x in range(2, 32):                                           # valance with scallops
        im.p(x, 20, C('white', 3 if x < 20 else 2)); im.p(x, 21, C('white', 2 if x < 20 else 1))
        if x % 3:
            im.p(x, 22, C('white', 1 if x % 3 == 1 else 0))
    im.p(16, 7, C('gold', 1)); im.p(17, 7, C('gold', 0)); im.p(16, 6, C('gold', 1)); im.p(17, 6, C('gold', 0))
    ball(im, 17, 4.5, 1.8, 1.8, 'gold', 0.2, 1.4)
    im.p(16, 3, C('sand', 3))
    return im


def cafe(col):
    """A cafe table under a striped parasol: radiating panels with a scalloped valance, a round glossy table top with
    a cup and a glass, two rattan chairs."""
    im = Img(44, 44)
    vcyl(im, 21, 8, 2, 22, 'wood', 1.0, 3.0)
    for i in range(10):                                              # the canopy
        y = 2 + i
        half = 2 * i + 2
        for x in range(22 - half, 22 + half):
            u = (x + 0.5 - 22) / float(half)
            seg = int(math.floor(u * 3 + 3))
            frac = u * 3 + 3 - seg
            t = 3.1 - (u + 1) * 0.75 - i * 0.04
            if frac < 0.18 or frac > 0.86:
                t -= 0.5                                             # panels sag between the ribs
            sh(im, x, y, col if seg % 2 else 'white', t)
    for x in range(2, 42):                                           # scalloped valance
        u = (x + 0.5 - 22) / 20.0
        seg = int(math.floor(u * 3 + 3))
        r = col if seg % 2 else 'white'
        im.p(x, 12, C(r, 2 if x < 30 else 1))
        if x % 3 != 2:
            im.p(x, 13, C(r, 1 if x % 3 == 0 else 0))
    for x in range(20, 25):
        contact(im, x, 14) if im.get(x, 14)[3] else None
    for x0, back in ((4, -1), (33, 1)):                              # rattan chairs
        for y in range(29, 32):
            for x in range(x0, x0 + 7):
                im.p(x, y, C('thatch', (3 if y == 29 else 2 if (x + y) % 2 else 1)))
        bxx = x0 if back < 0 else x0 + 6
        for y in range(21, 29):
            im.p(bxx, y, C('thatch', 2 if (y % 2) else 1)); im.p(bxx + (1 if back < 0 else -1), y, C('thatch', 3 if y % 2 == 0 else 2) if y > 22 else None)
        for x in (x0, x0 + 6):
            for y in range(32, 40):
                im.p(x, y, C('wood', 2 if x == x0 else 1))
    for y in range(31, 40):                                          # table pedestal and foot
        im.p(21, y, C('slate', 3)); im.p(22, y, C('slate', 1))
    for x in range(18, 26):
        im.p(x, 40, C('slate', 2 if x < 22 else 1))
    ball(im, 22, 29.5, 8.5, 2.6, 'white', 1.4, 3.3, gloss=0.03)
    for x in range(14, 31):
        im.p(x, 31, C('white', 0))
    im.p(19, 27, C('red', 2)); im.p(20, 27, C('red', 1)); im.p(19, 26, C('white', 3)); im.p(20, 26, C('white', 3))
    im.p(25, 25, C('white', 3)); im.p(25, 26, C('sea', 3)); im.p(26, 26, C('white', 1)); im.p(26, 25, C('white', 2)); im.p(25, 27, C('white', 1)); im.p(26, 27, C('white', 0))
    return im


def cypress():
    """A cypress: a narrow flame of dark foliage in upswept tufts, a short trunk."""
    im = Img(22, 64)
    vcyl(im, 10, 54, 3, 9, 'wood', 0.8, 2.6, tex=lambda x, y: vgrain(x, y, 1, 0.5))

    def wy(y):
        return min(8.6, 1.5 + (y - 2) * 0.32) * (1.0 if y < 44 else (56 - y) / 12.0 + 0.2)
    inside = lambda x, y: 2 <= y < 56 and abs(x - 11) <= wy(y)
    foliage(im, 11, 29, 9, 27, 'pine', seed=4, rc=3.0, inside=inside, squash=1.25, bump=1.03)
    return im


def lime():
    """A pollarded avenue tree: a straight trunk with bark and the knuckles of old cuts, a clipped crown in leaf clumps."""
    im = Img(34, 62)
    vcyl(im, 15, 28, 4, 33, 'wood', 0.6, 2.9, tex=lambda x, y: vgrain(x, y, 3, 0.6))
    for x in range(14, 20):
        im.p(x, 60, C('wood', 1 if x > 15 else 2))
    foliage(im, 17, 18, 15, 16, 'leaf', seed=2, rc=4.2, bump=1.04,
            inside=lambda x, y: ((x - 17) / 15.0) ** 4 + ((y - 18) / 16.0) ** 4 <= 1)
    for x in range(15, 19):
        contact(im, x, 34) if im.get(x, 34)[3] and not im.get(x, 33)[3] == 0 else None
    return im


def tomb():
    """A chest tomb: an overhanging lid with a lit top, three sunk panels, a plinth; moss on the lid, lichen, a crack."""
    im = Img(34, 22)
    bx(im, 1, 18, 32, 3, 'cobble', 2.0, g='s', seed=1)
    for y in range(7, 18):
        for x in range(2, 32):
            t = 2.5 - (0.8 if x >= 30 else 0) + (0.3 if x == 2 else 0) + speck(x, y, 2, 0.4)
            sh(im, x, y, 'cobble', t)
    for x in range(2, 32):
        contact(im, x, 7)
        contact(im, x, 18)
    for x in (9, 17, 25):                                            # sunk panels: shade at the top left, light at the lip
        for y in range(9, 16):
            for xx in range(x - 3, x + 3):
                if y == 9 or xx == x - 3:
                    im.p(xx, y, C('cobble', 0))
                elif y == 15 or xx == x + 2:
                    im.p(xx, y, C('cobble', 3))
                else:
                    sh(im, xx, y, 'cobble', 1.8 + speck(xx, y, 4, 0.4))
    for x in range(15, 20):
        if x != 17:
            im.p(x, 12, C('cobble', 0))
    for y in range(3, 7):                                            # the lid
        for x in range(0, 34):
            t = (3.3 if y == 3 else 3.0 if y == 4 else 2.2 if y == 5 else 1.3) - (0.7 if x == 33 else 0) + (0.3 if x == 0 else 0)
            sh(im, x, y, 'cobble', t + speck(x, y, 7, 0.3))
    for x, y, c in ((2, 3, 3), (3, 3, 3), (4, 3, 2), (5, 3, 2), (6, 3, 2), (7, 3, 1), (3, 4, 2), (4, 4, 2), (5, 4, 1), (2, 2, 2), (4, 2, 3), (5, 2, 2), (8, 4, 1), (1, 4, 2)):
        im.p(x, y, C('leaf', c))
    for x, y in ((12, 10), (26, 13), (20, 4)):
        im.p(x, y, C('thatch', 2)); im.p(x + 1, y, C('cream', 1))
    for x, y in ((29, 7), (29, 8), (28, 9), (28, 10), (29, 11)):     # a crack
        im.p(x, y, C('cobble', 0))
    return im


def cross():
    """A wheel-headed stone cross: shaft and arms with a shaded side, the ring, a carved boss, a stepped base, moss."""
    im = Img(18, 34)
    cx, cy = 8.5, 10.5
    for y in range(3, 19):                                           # the ring
        for x in range(1, 17):
            d = math.hypot(x + 0.5 - cx - 0.5, y + 0.5 - cy)
            if 4.0 <= d <= 6.0:
                a = math.atan2(y + 0.5 - cy, x + 0.5 - cx - 0.5)
                lit = -math.cos(a + 0.8)
                t = 2.2 + lit * 0.8 + (0.6 if d > 5.2 else -0.6 if d < 4.6 else 0) * (1 if lit > 0 else -1)
                sh(im, x, y, 'cobble', t)
    for y in range(2, 30):                                           # shaft
        for x in range(7, 11):
            sh(im, x, y, 'cobble', (3.0 - (x - 7) * 0.2 if x < 10 else 1.3) + (0.5 if y == 2 else 0) + speck(x, y, 5, 0.4))
    for y in range(9, 13):                                           # arms
        for x in range(2, 16):
            if 7 <= x <= 10:
                continue
            t = (3.1 if y == 9 else 2.5 if y < 12 else 1.4) - (0.8 if x == 15 else 0) + speck(x, y, 3, 0.4)
            sh(im, x, y, 'cobble', t)
    for x in range(7, 11):
        contact(im, x, 13) if x < 10 else None
    for x, y, c in ((8, 10, 0), (9, 11, 3), (8, 11, 2), (9, 10, 1)):    # the boss
        im.p(x, y, C('cobble', c))
    for y in (16, 19, 22, 25):
        im.p(8, y, C('cobble', 0)); im.p(9, y + 1, C('cobble', 3))     # carving down the shaft
    bx(im, 4, 29, 10, 4, 'cobble', 2.2, g='s', seed=2)
    for x in range(7, 11):
        contact(im, x, 29)
    for x, y, c in ((4, 29, 3), (5, 29, 2), (11, 29, 2), (12, 29, 1), (13, 30, 1), (4, 30, 2), (2, 12, 1), (3, 12, 1), (10, 6, 2)):
        im.p(x, y, C('leaf', c))
    return im


def lemon():
    """A lemon tree in a terracotta pot: lipped and banded pot, soil, a slender trunk, a crown of leaf clumps with fruit."""
    im = Img(26, 40)
    vcyl(im, 6, 29, 14, 9, 'tile', 0.6, 3.2)
    for x in range(6, 20):
        im.p(x, 32, C('tile', 1)); im.p(x, 33, C('cream', 2) if x % 3 == 1 else C('tile', 2 if x < 12 else 1))
    for y in (27, 28):                                               # the lip
        for x in range(5, 21):
            sh(im, x, y, 'tile', (3.2 if y == 27 else 2.2) - (0.8 if x == 20 else 0) + (0.3 if x == 5 else 0))
    for x in range(6, 20):
        im.p(x, 27, C('dirt', 0 if x % 2 else 1)) if 7 <= x <= 18 else None
        contact(im, x, 29)
    vcyl(im, 12, 18, 2, 10, 'wood', 0.8, 2.8)
    foliage(im, 13, 12, 11, 10, 'leaf', seed=3, rc=3.4)
    for x, y in ((7, 10), (15, 6), (18, 14), (10, 16), (13, 11), (5, 15), (20, 9)):
        im.p(x, y, C('sand', 3)); im.p(x + 1, y, C('thatch', 3)); im.p(x, y + 1, C('thatch', 3)); im.p(x + 1, y + 1, C('thatch', 1))
    return im


def lifeguard():
    """The lifeguard's high chair: white-painted legs and rungs, the seat with a red backrest, a ring buoy on its side."""
    im = Img(26, 46)
    for i in range(32):
        y = 44 - i
        im.p(4 + i // 6, y, C('white', 3)); im.p(5 + i // 6, y, C('white', 1))
        im.p(20 - i // 6, y, C('white', 2)); im.p(21 - i // 6, y, C('white', 0))
    for y in (22, 30, 38):
        x0 = 6 + (44 - y) // 8 - 1
        w = 14 - (44 - y) // 4 + 2
        for x in range(x0, x0 + w):
            im.p(x, y, C('white', 3 if x < x0 + w - 2 else 2)); im.p(x, y + 1, C('white', 0))
    for y in range(12, 15):                                          # the seat
        for x in range(5, 21):
            im.p(x, y, C('white', 3 if y == 12 else 2 if y == 13 else 0))
    for x0 in (6, 18):
        for y in range(4, 12):
            im.p(x0, y, C('white', 3 if x0 == 6 else 2)); im.p(x0 + 1, y, C('white', 1 if x0 == 6 else 0))
    for y in range(5, 11):                                           # the backrest with a white cross
        for x in range(8, 18):
            sh(im, x, y, 'red', 2.9 - (x - 8) * 0.12 - (0.6 if y == 10 else 0) + (0.4 if y == 5 else 0))
    for x, y in ((12, 6), (12, 7), (12, 8), (12, 9), (11, 7), (13, 7), (11, 8), (13, 8), (13, 6), (13, 9), (14, 7), (14, 8)):
        im.p(x, y, C('white', 3 if x < 13 else 2))
    for x in range(8, 18):
        contact(im, x, 12)
    cx, cy = 22.0, 20.5                                              # the ring buoy
    for y in range(15, 27):
        for x in range(17, 26):
            d = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            if 1.6 <= d <= 3.9:
                a = math.atan2(y + 0.5 - cy, x + 0.5 - cx)
                lit = -math.cos(a + 0.8) * (1 if d > 2.75 else -1)
                seg = int((a + math.pi) / (math.pi / 2)) % 2
                sh(im, x, y, 'red' if seg else 'white', 2.2 + lit * 0.9)
    for x, y in ((18, 18), (25, 22), (21, 24)):
        im.p(x, y, C('thatch', 2))
    return im


def _barrel(im, x, y, w=11, h=11, seed=0):
    for yy in range(h):
        ins = 1 if yy in (0, h - 1) else 0
        for xx in range(ins, w - ins):
            X, Y = x + xx, y + yy
            u = (xx + 0.5) / w * 2 - 1
            t = 0.7 + 2.3 * _cl((-0.62 * u + 0.78 * math.sqrt(max(0.0, 1 - u * u)) + 0.55) / 1.55)
            if xx % 3 == 2:
                t -= 0.7                                             # staves
            if yy in (2, h - 3):
                sh(im, X, Y, 'slate', t + 0.4)                         # hoops
                continue
            if yy in (3, h - 2):
                t -= 0.5
            sh(im, X, Y, 'wood', t + vgrain(X, Y, seed, 0.3))
    for xx in range(1, w - 1):                                       # the head, seen from above
        im.p(x + xx, y - 1, C('plank', 3 if xx < w // 2 else 2))
        im.p(x + xx, y, C('plank', 2 if xx < w // 2 else 1))
    for xx in range(2, w - 2):
        im.p(x + xx, y - 2, C('wood', 2))
    im.p(x + 3, y - 1, C('wood', 0))


def wagon():
    """A loaded farm wagon: planked bed with iron straps, spoked wheels with iron tyres, three barrels, the shafts."""
    im = Img(62, 34)
    for y in range(12, 22):                                          # the bed
        for x in range(6, 50):
            if y < 14:
                t = 3.0 if y == 12 else 2.2
            else:
                t = 2.4 - (0.9 if y in (17, 21) else 0) + (0.5 if y in (14, 18) else 0)
            t += hgrain(x, y, 6, 0.5) - (0.7 if x == 49 else 0) + (0.3 if x == 6 else 0)
            sh(im, x, y, 'wood' if y < 14 else 'plank', t)
    for x in (10, 26, 44):
        for y in range(12, 22):
            im.p(x, y, C('slate', 2)); im.p(x + 1, y, C('slate', 0))
        im.p(x, 15, C('white', 3)); im.p(x, 19, C('white', 3))
    for i in range(12):                                              # the shafts
        im.p(50 + i, 17 + i // 3, C('wood', 3)); im.p(50 + i, 18 + i // 3, C('wood', 1))
    for x0 in (9, 21, 33):
        _barrel(im, x0, 3, seed=x0)
        for x in range(x0, x0 + 11):
            contact(im, x, 12)
    for wx in (16, 40):                                              # wheels
        for y in range(17, 34):
            for x in range(wx - 8, wx + 9):
                dx, dy = (x + 0.5 - wx - 0.5), (y + 0.5 - 25.5)
                d = math.hypot(dx, dy)
                if d > 7.2:
                    continue
                lit = -(dx + dy) / max(1.0, d) * 0.7
                if d > 6.2:
                    sh(im, x, y, 'slate', 1.6 + lit * 1.2)
                elif d > 4.8:
                    sh(im, x, y, 'wood', 1.9 + lit * 1.2)
                elif d < 1.8:
                    sh(im, x, y, 'slate', 2.2 + lit * 1.2)
        for a in range(0, 360, 45):
            ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
            for rr in (2, 3, 4):
                X, Y = int(round(wx + rr * ca)), int(round(25 + rr * sa))
                im.p(X, Y, C('wood', 3 if a in (180, 225, 270) else 2))
        im.p(wx - 1, 24, C('white', 3))
    return im


def build():
    if _out:
        return _out
    add('p4_hull', hull(), (9, 3), cast=False)
    add('p4_gantry', gantry(), (2, 1))
    add('p4_trolley', trolley(), (2, 1))
    add('p4_timber', timber(), (3, 1))
    add('p4_drums', drums(), (2, 1))
    add('p4_sentry', sentry(), (1, 1))
    for c in ('red', 'blue', 'teal'):
        add('p4_boat_up_' + c, boat_up(c), (3, 1))
        add('p4_boat_mast_' + c, boat_mast(c), (4, 1))
    add('p4_nets', nets(), (3, 1))
    add('p4_fishcrates', fishcrates(), (2, 1))
    add('p4_buoys', buoys(), (1, 1))
    add('p4_monument', monument(), (3, 2))
    add('p4_kiosk', kiosk(), (2, 1))
    for c in ('red', 'blue', 'leaf'):
        add('p4_cafe_' + c, cafe(c), (2, 1))
    add('p4_cypress', cypress(), (1, 1))
    add('p4_lime', lime(), (1, 1))
    add('p4_tomb', tomb(), (2, 1))
    add('p4_cross', cross(), (1, 1))
    add('p4_lemon', lemon(), (1, 1))
    add('p4_lifeguard', lifeguard(), (1, 1))
    add('p4_wagon', wagon(), (3, 1))
    return _out


def register(reg0):
    for name, im, foot, flat, cast in build():
        reg0(name, im, foot, flat=flat, cast=cast)


if __name__ == '__main__':
    import sys
    from PIL import Image
    L = build()
    sheet = Image.new('RGBA', (900, 260), (150, 150, 140, 255))
    x, y = 2, 2
    for name, im, foot, flat, cast in L:
        if x + im.w + 4 > 900:
            x, y = 2, y + 126
        sheet.alpha_composite(im.im, (x, y + 122 - im.h))
        x += im.w + 4
    sheet = sheet.resize((1800, 520), Image.NEAREST)
    sheet.save(sys.argv[1])
    print(len(L), 'sprites')
