# -*- coding: utf-8 -*-
"""Small nature sprites, second pass: leafy bushes built from clumps, faceted rocks, basalt, tufts.

register(reg) replaces bush/fern/rock/... under their old names and footprints and adds new variety.
Same house rules as pal.py: ramps only, light from the top left, 2x2 checker dither, 1px outline."""
import math
from PIL import Image, ImageDraw
from pal import RAMP, tone, vnoise, Img, OUTLINE

_h, _s = vnoise(57)

BAS = [RAMP['dark'][0], RAMP['dark'][1], RAMP['dark'][2], RAMP['rock'][1], RAMP['rock'][2]]   # basalt
ROCK = RAMP['rock'] + [RAMP['cobble'][2], RAMP['cobble'][3]]
OBS = [RAMP['dark'][0], RAMP['dark'][1], RAMP['dark'][2], RAMP['dark'][3], RAMP['slate'][2]]  # obsidian


def col(ramp, t, x=0, y=0):
    """tone() for a named ramp, or the same 2x2 checker for a ramp given as a list of RAMP colours."""
    if isinstance(ramp, str):
        return tone(ramp, t, x, y)
    t = max(0.0, min(len(ramp) - 1, t))
    i = int(t)
    f = t - i
    if i >= len(ramp) - 1:
        return ramp[-1]
    if f < 0.4:
        return ramp[i]
    if f > 0.6:
        return ramp[i + 1]
    return ramp[i + 1] if (x + y) % 2 == 0 else ramp[i]


def crop(im, pad=1):
    """Cut a canvas down to its opaque pixels plus a margin (for the outline)."""
    bb = im.im.getbbox()
    if not bb:
        return im
    out = Img(bb[2] - bb[0] + 2 * pad, bb[3] - bb[1] + 2 * pad)
    out.im.alpha_composite(im.im.crop(bb), (pad, pad))
    out.px = out.im.load()
    return out


def seg(im, x0, y0, x1, y1, c):
    n = int(max(abs(x1 - x0), abs(y1 - y0)))
    for i in range(n + 1):
        t = i / max(1, n)
        im.p(int(round(x0 + (x1 - x0) * t)), int(round(y0 + (y1 - y0) * t)), c)


def segpts(x0, y0, x1, y1):
    n = int(max(abs(x1 - x0), abs(y1 - y0)))
    return [(int(round(x0 + (x1 - x0) * i / max(1, n))), int(round(y0 + (y1 - y0) * i / max(1, n)))) for i in range(n + 1)]


# ───────────────────────────── bushes ─────────────────────────────

def leafy(clumps, ramp='leaf', seed=0, stem=True, dots=None, dot_n=0):
    """Bush from overlapping leaf clumps (back to front). Each clump has a serrated leaf rim, a lit
    top left, a mid tone and a dark lower right, so the clumps separate by dark gaps."""
    W, H = 40, 40
    im = Img(W, H)
    info = {}
    for ci, (cx, cy, rx, ry) in enumerate(clumps):
        cx += 8
        cy += 8
        r = min(rx, ry)
        nsec = max(8, int(round(math.pi * (rx + ry) / 3.0)))
        for y in range(int(cy - ry - 3), int(cy + ry + 4)):
            for x in range(int(cx - rx - 3), int(cx + rx + 4)):
                dx, dy = (x - cx) / rx, (y - cy) / ry
                d = math.sqrt(dx * dx + dy * dy)
                a = (math.atan2(dy, dx) + math.pi) / (2 * math.pi) * nsec
                sec = int(a) % nsec
                f = a - int(a)
                if (sec + (1 if _h(ci * 5 + seed, 3) > 0.5 else 0)) % 2 == 0 or _h(sec, ci * 7 + seed) > 0.8:
                    ext = 0.2 + 0.9 * (1 - abs(2 * f - 1))      # a leaf tip
                else:
                    ext = -0.6                                   # a notch between two leaves
                if d <= 1 + ext / r:
                    info[(x, y)] = (ci, dx, dy, d)
    if not info:
        return im
    ys = [p[1] for p in info]
    y0, y1 = min(ys), max(ys)
    for (x, y), (ci, dx, dy, d) in info.items():
        l = -(dx * 0.6 + dy * 0.8)
        g = (y - y0) / float(y1 - y0)
        # three clear bands per clump: lit crown, mid tone, dark lower right
        if l > 0.30:
            t = 3.0 if (d > 0.55 or l > 0.62) else 2.5
        elif l > -0.30:
            t = 2.0 if l > 0.0 else 1.5
        else:
            t = 1.0
        t -= 0.9 * max(0.0, g - 0.55)
        hv = _h(x + seed * 11, y + seed * 5)
        if hv > 0.93:
            t += 0.8
        elif hv < 0.08:
            t -= 0.8
        if d > 0.76 and l < -0.15:
            t = min(t, 0.0 if d > 0.88 else 0.8)                 # dark underside
        # dark gap where a clump in front covers this one (crease above it, shadow to its right)
        for q, lim in (((x, y + 1), 0.0), ((x - 1, y), 0.0), ((x - 1, y + 1), 0.5), ((x + 1, y), 1.0), ((x, y + 2), 1.0)):
            o = info.get(q)
            if o and o[0] > ci:
                t = min(t, lim)
        im.p(x, y, tone(ramp, t, x, y))
    # highlight leaves: two bright pixels with a dark one under them
    n = 0
    for i in range(60):
        if n >= 5 + len(clumps):
            break
        x = int(8 + _h(i, 90 + seed) * 24)
        y = int(8 + _h(i, 91 + seed) * 20)
        a, b, c = info.get((x, y)), info.get((x + 1, y)), info.get((x + 1, y + 1))
        if a and b and c and a[0] == b[0] == c[0] and -(a[1] * 0.6 + a[2] * 0.8) > -0.25 and a[3] < 0.75:
            im.p(x, y, RAMP[ramp][3])
            im.p(x + 1, y, RAMP[ramp][3])
            im.p(x, y + 1, RAMP[ramp][1])
            im.p(x + 1, y + 1, RAMP[ramp][0])
            n += 1
    if dots:
        n = 0
        used = []
        for i in range(200):
            if n >= dot_n:
                break
            x = int(8 + _h(i, 70 + seed) * 24)
            y = int(8 + _h(i, 71 + seed) * 20)
            if all((x + a, y + b) in info for a in (-1, 0, 1, 2) for b in (-1, 0, 1, 2)) and all(abs(x - u) + abs(y - v) > 5 for u, v in used):
                used.append((x, y))
                im.p(x, y, RAMP[dots][3])
                im.p(x + 1, y, RAMP[dots][2])
                im.p(x, y + 1, RAMP[dots][2])
                im.p(x + 1, y + 1, RAMP[dots][0])
                im.p(x + 2, y + 1, RAMP[ramp][0])
                im.p(x + 1, y + 2, RAMP[ramp][0])
                n += 1
    if stem:
        xs = [p[0] for p in info if p[1] == y1]
        mx = (min(xs) + max(xs)) // 2
        for x in range(mx - 1, mx + 1):
            im.p(x, y1 + 1, RAMP['wood'][2 if x == mx - 1 else 1])
            im.p(x, y1, RAMP[ramp][0])
        im.p(mx - 2, y1, RAMP[ramp][0])
        im.p(mx + 1, y1, RAMP[ramp][0])
    im = crop(im)
    im.outline()
    return im


B1 = [(10, 6, 4.5, 4), (5.5, 8.5, 3.5, 3.5), (14.5, 8.5, 3.5, 3.5), (10, 11, 5, 3)]
B2 = [(10, 5, 4.5, 4), (6, 8.5, 4, 4), (14, 8.5, 4, 4), (10, 9, 4, 4), (6, 12.5, 3.5, 3), (14, 12.5, 3.5, 3), (10, 13, 4.5, 3)]
B3 = [(8, 6, 4.5, 4), (14, 7, 4.5, 4.5), (5, 10, 3.5, 3.5), (10.5, 11, 5, 3.5), (15.5, 11.5, 3, 3)]


def bush(kind=0, ramp='leaf', dots=None, n=0, seed=0):
    return leafy((B1, B2, B3)[kind], ramp, seed, True, dots, n)


def bush_dry():
    """Volcanic scrub: bare thorny twigs, a few dull leaves."""
    im = Img(22, 18)
    bx, by = 10, 15
    twigs = [  # (points), lit?
        ([(bx, by), (8, 11), (5, 8), (3, 4)], True),
        ([(8, 11), (8, 6), (6, 2)], True),
        ([(bx, by), (11, 10), (11, 5), (13, 1)], False),
        ([(11, 10), (14, 7), (17, 3)], False),
        ([(bx + 1, by), (14, 12), (18, 9), (19, 6)], False),
        ([(5, 8), (2, 8), (1, 6)], True),
        ([(14, 7), (15, 4)], False),
        ([(bx, by), (6, 13), (3, 12)], True),
        ([(14, 12), (17, 13)], False),
    ]
    k = 0
    for pts, lit in twigs:
        for a, b in zip(pts, pts[1:]):
            for (x, y) in segpts(a[0], a[1], b[0], b[1]):
                u = (by - y) / 14.0
                if lit:
                    c = RAMP['dirt'][3] if u > 0.55 else RAMP['dirt'][2] if u > 0.25 else RAMP['wood'][2]
                else:
                    c = RAMP['dirt'][1] if u > 0.5 else RAMP['wood'][1]
                im.p(x, y, c)
                k += 1
                if k % 4 == 0 and y < by - 3:                      # thorns
                    sx = -1 if (k // 4) % 2 else 1
                    if im.get(x + sx, y - 1)[3] == 0:
                        im.p(x + sx, y - 1, RAMP['wood'][2] if lit else RAMP['wood'][0])
    # thick base
    for (x, y) in ((bx, by), (bx + 1, by), (bx, by - 1), (bx - 1, by), (bx + 1, by - 1)):
        im.p(x, y, RAMP['wood'][1])
    im.p(bx - 1, by - 1, RAMP['wood'][3])
    im.p(bx, by - 2, RAMP['wood'][2])
    im.p(bx + 1, by + 1, RAMP['wood'][0])
    im.p(bx, by + 1, RAMP['wood'][1])
    im.p(bx - 1, by + 1, RAMP['wood'][2])
    # dull leaves, two pixels each
    for (x, y, d) in ((3, 3, 1), (6, 1, 1), (12, 1, -1), (17, 2, 1), (19, 5, -1), (1, 5, 1), (15, 3, 1), (8, 6, -1), (17, 12, 1), (3, 11, -1)):
        im.p(x, y, RAMP['ash'][3])
        im.p(x + d, y + 1, RAMP['ash'][2])
        im.p(x + d, y, RAMP['ash'][2] if d > 0 else RAMP['ash'][3])
    im = crop(im)
    im.outline()
    return im


def fern():
    im = Img(20, 15)
    bx, by = 10, 13
    for i, (dx, dy, bend) in enumerate([(-9, -3, 3), (-6, -9, 2), (0, -12, 0), (6, -9, 2), (9, -3, 3)]):
        n = 10
        for s in range(n + 1):
            u = s / float(n)
            x = int(round(bx + dx * u))
            y = int(round(by + dy * u + bend * u * u))
            lit = 3.0 - 1.2 * u - (0.9 if i >= 3 else 0)
            im.p(x, y, tone('palm', lit, x, y))
            if 0 < s < n and s % 2 == 0:                          # leaflets either side of the rib
                if abs(dx) > abs(dy):
                    im.p(x, y - 1, RAMP['palm'][3 if i < 3 else 2])
                    im.p(x, y + 1, RAMP['palm'][0])
                else:
                    im.p(x - 1, y, RAMP['palm'][3 if i < 3 else 2])
                    im.p(x + 1, y, RAMP['palm'][1 if i < 3 else 0])
                    if i == 2 and s < 8:
                        im.p(x - 2, y + 1, RAMP['palm'][2])
                        im.p(x + 2, y + 1, RAMP['palm'][0])
    im.p(bx, by, RAMP['palm'][0])
    im = crop(im)
    im.outline()
    return im


def tuft(kind=0, ramp='grass'):
    """Tall grass tuft: curved blades fanning from one root."""
    im = Img(22, 20)
    bx, by = 10, 17
    blades = ([(-5, 7, 0), (-3, 10, 1), (-1, 12, 0), (1, 9, 1), (3, 11, 0), (5, 6, 1), (2, 6, 0)] if kind == 0 else
              [(-6, 6, 1), (-4, 10, 0), (-2, 13, 1), (0, 10, 0), (2, 14, 1), (4, 10, 0), (6, 7, 1), (-2, 6, 0), (2, 6, 0)])
    for i, (lean, hgt, _) in enumerate(blades):
        for s in range(hgt + 1):
            u = s / float(hgt)
            x = int(round(bx + (i % 3 - 1) + lean * u * u))
            y = by - s
            t = 0.6 + 2.4 * u + (0.4 if lean < 0 else -0.5)
            im.p(x, y, tone(ramp, t, x, y))
            if s < hgt * 0.45:
                im.p(x + 1, y, RAMP[ramp][0 if lean >= 0 else 1])
        if kind == 1 and hgt >= 13:                               # seed heads
            x = int(round(bx + (i % 3 - 1) + lean))
            im.p(x, by - hgt, RAMP['thatch'][3])
            im.p(x, by - hgt - 1, RAMP['thatch'][3])
            im.p(x + 1, by - hgt, RAMP['thatch'][1])
    im = crop(im)
    im.outline(RAMP['pine'][0])
    return im


def reed_clump():
    im = Img(22, 28)
    by = 25
    for i, (x0, hgt, lean, head) in enumerate([(5, 14, -2, 0), (8, 21, -1, 1), (10, 17, 0, 0), (12, 23, 1, 1), (14, 15, 2, 1), (16, 11, 3, 0), (7, 9, -4, 0)]):
        for s in range(hgt + 1):
            u = s / float(hgt)
            x = int(round(x0 + lean * u * u))
            y = by - s
            im.p(x, y, tone('palm', 0.7 + 2.0 * u + (0.5 if lean <= 0 else -0.4), x, y))
        if head:
            x = int(round(x0 + lean))
            y = by - hgt
            im.p(x, y - 1, RAMP['thatch'][2])
            for k in range(4):
                im.p(x, y + k, RAMP['wood'][2 if k < 2 else 1])
                im.p(x + 1, y + k, RAMP['wood'][1 if k < 3 else 0])
            im.p(x, y, RAMP['wood'][3])
    for x in range(5, 17):                                        # dark root line
        if x % 3:
            im.p(x, by, RAMP['palm'][0])
    im = crop(im)
    im.outline(RAMP['pine'][0])
    return im


# ───────────────────────────── rocks ─────────────────────────────

KIND = {'T': (4.0, 0.7), 'B': (3.3, 0.4), 'L': (2.8, 1.1), 'R': (1.4, 1.1), 'D': (0.7, 0.6), 'M': (2.2, 0.5)}   # on a 6-tone scale


def faceted(w, h, facets, ramp=ROCK, hl=None, cracks=(), pebbles=(), glow=(), chips=()):
    """Rock from flat polygon facets: T top (lit), B bevel, L front left (mid), R front right (dark),
    D deep shade. Top edges that meet a front facet get a crisp highlight; cracks are 1px dark lines
    with a 1px light lip."""
    im = Img(w, h)
    hl = hl or RAMP['cobble'][3]
    sc = lambda r: (len(RAMP[r] if isinstance(r, str) else r) - 1) / 5.0
    ident = {}
    for fi, f in enumerate(facets):
        kind, pts = f[0], f[1]
        fr = f[2] if len(f) > 2 else ramp
        base, k = KIND[kind]
        base, k = base * sc(fr), k * sc(fr)
        m = Image.new('1', (w, h), 0)
        ImageDraw.Draw(m).polygon(pts, fill=1)
        mp = m.load()
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if not mp[x, y]:
                    continue
                if kind in ('T', 'B'):
                    u = ((x - x0) / float(max(1, x1 - x0)) + (y - y0) / float(max(1, y1 - y0))) / 2.0
                else:
                    u = (y - y0) / float(max(1, y1 - y0))
                im.p(x, y, col(fr, base - k * u, x, y))
                ident[(x, y)] = (kind, fi, fr)
    for (x, y), (kind, fi, fr) in list(ident.items()):
        below = ident.get((x, y + 1))
        if kind in ('T', 'B') and below and below[0] in ('L', 'R', 'D', 'M') and fr is ramp:
            im.p(x, y, hl)
        elif kind == 'T' and below and below[0] in ('L', 'R', 'D') and fr is not ramp:
            im.p(x, y, col(fr, 9))
        if kind == 'L' and (x - 1, y) not in ident and y % 3 != 0:
            im.p(x, y, col(ramp, KIND['B'][0] * sc(ramp), x, y))                       # lit left edge
    dark = col(ramp, 0)
    for pts in cracks:
        cp = []
        for a, b in zip(pts, pts[1:]):
            cp += segpts(a[0], a[1], b[0], b[1])
        for (x, y) in cp:
            if (x, y) in ident:
                im.p(x, y, dark)
        for (x, y) in cp:
            q = (x + 1, y)
            if q in ident and q not in cp and ident[q][0] != 'T':
                im.p(q[0], q[1], col(ramp, KIND[ident[q][0]][0] * sc(ramp) + 1.0))
            elif q in ident and q not in cp:
                im.p(q[0], q[1], hl)
    for (x, y) in chips:                                           # small chip: dark pixel, light lip under it
        k0 = KIND[ident[(x, y)][0]][0] * sc(ramp) if (x, y) in ident else 2
        im.p(x, y, col(ramp, k0 - 1.6))
        im.p(x + 1, y + 1, col(ramp, k0 + 1.0))
    for pts in glow:
        cp = []
        for a, b in zip(pts, pts[1:]):
            cp += segpts(a[0], a[1], b[0], b[1])
        for (x, y) in cp:
            for q in ((x + 1, y), (x, y + 1)):
                if q in ident and q not in cp:
                    im.p(q[0], q[1], RAMP['lava'][0])
        for i, (x, y) in enumerate(cp):
            if (x, y) in ident:
                e = min(i, len(cp) - 1 - i)
                im.p(x, y, RAMP['lava'][1] if e == 0 else RAMP['lava'][3] if (e % 3 == 1) else RAMP['lava'][2])
    for (x, y, pw) in pebbles:
        for i in range(pw):
            im.p(x + i, y, col(ramp, (3.0 if i < pw - 1 else 1.4) * sc(ramp)))
        if pw >= 3:
            for i in range(1, pw - 1):
                im.p(x + i, y - 1, col(ramp, (4.0 if i == 1 else 2.4) * sc(ramp)))
    im.outline()
    return im


def rock():
    return faceted(18, 13, [
        ('T', [(3, 4), (6, 1), (10, 1), (13, 3), (10, 6), (5, 6)]),
        ('L', [(3, 5), (5, 7), (10, 7), (9, 11), (2, 11), (1, 8)]),
        ('R', [(10, 7), (13, 4), (14, 7), (14, 11), (9, 11)]),
    ], cracks=[[(4, 8), (5, 9), (5, 10)]], chips=[(8, 3)], pebbles=[(16, 11, 2)])


def rock2():
    return faceted(17, 17, [
        ('T', [(6, 4), (9, 1), (12, 4), (10, 7), (6, 7)]),
        ('B', [(4, 7), (6, 4), (6, 7), (5, 9)]),
        ('L', [(4, 8), (6, 8), (10, 8), (9, 15), (3, 15), (2, 11)]),
        ('R', [(10, 8), (12, 5), (14, 10), (14, 15), (9, 15)]),
    ], cracks=[[(6, 10), (7, 12), (6, 14)]], pebbles=[(15, 15, 2)])


def rock3():
    return faceted(21, 14, [
        ('T', [(11, 3), (13, 1), (17, 2), (19, 4), (16, 6), (12, 6)]),
        ('L', [(11, 4), (12, 7), (16, 7), (15, 12), (10, 12), (10, 6)]),
        ('R', [(16, 7), (19, 5), (19, 9), (18, 12), (15, 12)]),
        ('T', [(2, 7), (5, 5), (10, 5), (12, 7), (9, 9), (4, 9)]),
        ('L', [(2, 8), (4, 10), (9, 10), (9, 12), (1, 12), (1, 10)]),
        ('R', [(9, 10), (12, 8), (13, 10), (12, 12), (9, 12)]),
    ], cracks=[[(13, 8), (13, 10)]], chips=[(6, 7)], pebbles=[])


def rock_moss():
    im = faceted(19, 15, [
        ('T', [(3, 5), (7, 2), (12, 2), (16, 4), (12, 7), (5, 7)], 'grass'),
        ('L', [(3, 6), (5, 8), (12, 8), (11, 13), (2, 13), (1, 9)]),
        ('R', [(12, 8), (16, 5), (17, 9), (16, 13), (11, 13)]),
    ], cracks=[[(7, 10), (8, 12)]], pebbles=[])
    # moss hanging over the edge, a few tufts and light blades on top
    for (x, y, n) in ((4, 8, 1), (6, 8, 2), (9, 8, 1), (11, 8, 2), (13, 7, 1), (15, 6, 2), (2, 7, 1)):
        for i in range(n):
            im.p(x, y + i, RAMP['grass'][1 if i == 0 else 0])
    for (x, y) in ((6, 4), (9, 3), (11, 5), (8, 6), (13, 4), (5, 6)):
        im.p(x, y, RAMP['grass'][3])
        im.p(x + 1, y + 1, RAMP['grass'][1])
    for (x, y) in ((7, 1), (11, 1), (4, 4)):
        im.p(x, y, RAMP['grass'][3])
    im2 = Img(im.w, im.h)
    for y in range(im.h):
        for x in range(im.w):
            p = im.px[x, y]
            if p[3] and p[:3] != OUTLINE:
                im2.p(x, y, p)
    im2.outline()
    return im2


def rock_big():
    return faceted(32, 23, [
        ('T', [(6, 7), (11, 2), (20, 1), (27, 5), (21, 10), (10, 11)]),
        ('B', [(3, 12), (6, 7), (10, 11), (7, 14)]),
        ('L', [(3, 13), (7, 15), (10, 12), (21, 11), (19, 21), (3, 21), (1, 16)]),
        ('R', [(21, 11), (27, 6), (29, 13), (28, 21), (19, 21)]),
        ('D', [(25, 8), (27, 6), (29, 13), (28, 21), (25, 21), (26, 14)]),
        ('T', [(5, 17), (9, 15), (14, 16), (12, 18), (6, 18)]),
    ], cracks=[[(15, 12), (14, 15), (16, 18), (15, 20)], [(15, 4), (17, 6), (16, 9)], [(22, 14), (23, 17)]],
        chips=[(11, 6), (22, 4)], pebbles=[(30, 21, 2)])


def boulder_big():
    return faceted(46, 37, [
        ('T', [(9, 11), (17, 3), (31, 2), (40, 8), (32, 15), (14, 16)]),
        ('B', [(4, 17), (9, 11), (14, 16), (10, 22), (5, 22)]),
        ('L', [(4, 18), (5, 23), (10, 23), (14, 17), (32, 16), (30, 34), (6, 34), (2, 26)]),
        ('R', [(32, 16), (40, 9), (43, 18), (42, 34), (30, 34)]),
        ('D', [(38, 12), (40, 9), (43, 18), (42, 34), (37, 34), (39, 22)]),
        ('T', [(7, 27), (14, 24), (23, 25), (20, 28), (9, 29)]),
        ('M', [(31, 26), (36, 22), (37, 34), (30, 34)]),
    ], cracks=[[(22, 17), (21, 21), (24, 25), (23, 29), (25, 33)], [(21, 21), (17, 23)], [(24, 3), (26, 6), (25, 9), (28, 12), (27, 15)], [(26, 6), (30, 7)],
               [(12, 9), (14, 11), (13, 14)], [(34, 18), (35, 22)], [(11, 30), (12, 33)]],
        chips=[(19, 8), (33, 8), (16, 20), (27, 22), (35, 27)], pebbles=[(0, 34, 2), (44, 34, 2)])


def lava_rock():
    """Jagged basalt teeth with lava glints."""
    return faceted(31, 24, [
        ('M', [(10, 21), (12, 9), (16, 1), (18, 10), (17, 21)], BAS),
        ('D', [(16, 1), (22, 9), (24, 21), (17, 21), (18, 10)], BAS),
        ('T', [(12, 9), (16, 1), (16, 5), (14, 10)], BAS),
        ('M', [(2, 21), (3, 13), (7, 6), (10, 13), (10, 21)], BAS),
        ('D', [(7, 6), (13, 14), (13, 21), (10, 21), (10, 13)], BAS),
        ('T', [(3, 13), (7, 6), (8, 10), (5, 14)], BAS),
        ('M', [(19, 21), (21, 14), (25, 8), (26, 14), (25, 21)], BAS),
        ('D', [(25, 8), (28, 15), (29, 21), (25, 21), (26, 14)], BAS),
        ('T', [(21, 14), (25, 8), (25, 11), (23, 15)], BAS),
    ], ramp=BAS, hl=RAMP['rock'][3], glow=[[(14, 13), (15, 15), (14, 17)], [(5, 16), (6, 18)], [(22, 17), (23, 18), (23, 19)]],
        cracks=[], pebbles=[(0, 21, 2)])


def lava_rock2():
    """Dark basalt block split by glowing cracks."""
    return faceted(32, 21, [
        ('T', [(4, 6), (9, 2), (24, 1), (29, 5), (23, 9), (7, 9)], BAS),
        ('L', [(4, 7), (7, 10), (23, 10), (22, 19), (3, 19), (2, 12)], BAS),
        ('D', [(23, 10), (29, 6), (30, 13), (28, 19), (22, 19)], BAS),
    ], ramp=BAS, hl=RAMP['rock'][3],
        glow=[[(11, 3), (13, 6), (12, 9), (14, 13), (13, 19)], [(18, 4), (20, 6), (19, 9)], [(14, 13), (18, 15), (19, 19)],
              [(25, 9), (26, 14), (25, 17)], [(5, 12), (7, 14)]],
        pebbles=[(0, 19, 2)])


def basalt():
    """Cluster of hexagonal basalt columns of different heights."""
    im = Img(25, 27)

    def column(x0, yt, yb, w=7):
        top = {0: (1, w - 2), 1: (0, w - 1), 2: (0, w - 1), 3: (1, w - 2)}
        for y in range(yt + 2, yb + 1):
            for i in range(w):
                if i in (0, w - 1) and y > yb - 1:
                    continue
                u = (y - yt) / float(max(1, yb - yt))
                t = (3.3 if i < 2 else 2.2 if i < w - 2 else 0.8) - (0.9 if u > 0.75 else 0.0)
                im.p(x0 + i, y, col(BAS, t, x0 + i, y))
        for r, (a, b) in top.items():
            for i in range(a, b + 1):
                c = RAMP['rock'][3] if (r + i) < 5 else RAMP['rock'][2]
                im.p(x0 + i, yt + r, c)
        for i in range(1, w - 2):
            im.p(x0 + i, yt, RAMP['cobble'][2])
        im.p(x0, yt + 1, RAMP['cobble'][2])
        # front edge of the cap and a seam between the faces
        for i in range(w):
            im.p(x0 + i, yt + (4 if 0 < i < w - 1 else 3), BAS[0] if i >= w - 2 else BAS[2])
        im.p(x0 + 3, yt + 2, RAMP['rock'][1])

    for (x, yt, yb) in ((2, 7, 21), (9, 1, 21), (16, 5, 21), (5, 13, 24), (12, 16, 24), (18, 12, 23)):
        column(x, yt, yb)
    # cracked rings across two of the tall columns
    for (x, y) in ((9, 11), (16, 12)):
        for i in range(7):
            im.p(x + i, y + (1 if i >= 5 else 0), BAS[0])
    im.p(1, 24, BAS[3])
    im.p(23, 24, BAS[3])
    im = crop(im)
    im.outline()
    return im


def shard(big=False):
    """Obsidian splinter: lit left facet, dark right facet, a bright glassy ridge between them."""
    im = Img(16, 24) if big else Img(10, 14)
    G = RAMP['glass']

    def splinter(tip, ridge, l0, l1, r0, r1, base):
        (tx, ty), (mx, my) = tip, ridge
        L = [(tx, ty), (l0, my), (l1, base), (mx, base), (mx, my)]
        R = [(tx, ty), (mx, my), (mx, base), (r1, base), (r0, my)]
        for pts, b, k in ((L, 4.0, 1.6), (R, 1.6, 1.6)):
            m = Image.new('1', (im.w, im.h), 0)
            ImageDraw.Draw(m).polygon(pts, fill=1)
            mp = m.load()
            for y in range(ty, base + 1):
                for x in range(im.w):
                    if mp[x, y]:
                        im.p(x, y, col(OBS, b - k * (y - ty) / float(base - ty), x, y))
        rp = segpts(tx, ty, mx, my) + segpts(mx, my, mx, base)
        for i, (x, y) in enumerate(rp):
            u = i / float(len(rp))
            im.p(x, y, G[3] if u < 0.45 else G[2] if u < 0.7 else G[1] if u < 0.9 else G[0])
        im.p(tx, ty, RAMP['white'][3])
        # left rim catches the light too
        for (x, y) in segpts(tx - 1, ty + 2, l0, my)[::2]:
            im.p(x, y, G[1])

    if big:
        splinter((11, 6), (10, 13), 8, 7, 13, 13, 21)
        splinter((6, 1), (5, 11), 3, 2, 8, 9, 21)
        splinter((3, 13), (3, 17), 1, 1, 5, 5, 21)
        im.p(4, 7, RAMP['white'][3])
    else:
        splinter((6, 5), (6, 8), 5, 5, 8, 8, 11)
        splinter((4, 1), (3, 6), 2, 1, 5, 5, 11)
    im = crop(im)
    im.outline()
    return im


# ───────────────────────────── hedge, stump, log ─────────────────────────────

def hedge():
    """Clipped box hedge, 16px wide, tiles seamlessly sideways: leafy top face, front face, dark base."""
    im = Img(16, 15)
    hh = lambda x, y: _h(x % 16, y + 300)
    top = [1 if hh(x // 2, 0) > 0.45 else 2 for x in range(16)]
    d = {}
    for y in range(1, 14):
        for x in range(16):
            v = hh(x, y)
            if v > 0.80:                                           # a leaf: light pixel(s), dark under-right
                d[(x, y)] = d.get((x, y), 0) + 0.9
                d[((x + 1) % 16, y)] = d.get(((x + 1) % 16, y), 0) + 0.5
                d[((x + 1) % 16, y + 1)] = d.get(((x + 1) % 16, y + 1), 0) - 1.0
    for x in range(16):
        for y in range(top[x], 14):
            if y <= 5:
                t = 2.7 if y <= 4 else 2.2                            # top face
            else:
                t = 1.5 - (y - 6) * 0.22                           # front face, darker towards the base
            if y == 6:
                t = 2.9 if hh(x // 2, 7) > 0.4 else 0.4            # lip of leaves over the front edge
            if y == 7 and hh(x // 2, 7) > 0.4:
                t = 0.5
            if y >= 12:
                t = 0.2 if (y == 13 or hh(x, 40) > 0.4) else 0.9
            t += d.get((x, y), 0) if 1 < y < 12 and y != 6 else 0
            im.p(x, y, tone('leaf', t, x, y))
        im.p(x, top[x] - 1, OUTLINE)
        im.p(x, 14, OUTLINE)
    for x in range(16):                                            # outline the steps of the leafy top
        if top[x] == 2 and (top[(x - 1) % 16] == 1 or top[(x + 1) % 16] == 1):
            pass
    return im


def stump():
    im = Img(18, 15)
    # bark: a short cylinder with flared roots
    for y in range(5, 13):
        for x in range(3, 15):
            if y == 12 and x in (3, 14):
                continue
            u = (x - 3) / 11.0
            t = 2.7 - 2.3 * u + (0.5 if u < 0.15 else 0)
            if x in (5, 8, 11, 13) and _h(x, y + 9) > 0.25:
                t -= 0.9                                           # bark grooves
            if x in (6, 9) and _h(x, y + 9) > 0.5:
                t += 0.5
            im.p(x, y, tone('wood', t, x, y))
    for (x, y, t) in ((2, 11, 2.6), (1, 12, 2.2), (2, 12, 2.0), (3, 12, 1.8), (15, 11, 0.6), (15, 12, 0.3), (16, 12, 0.3), (14, 12, 0.3),
                      (7, 13, 1.4), (8, 13, 1.0)):
        im.p(x, y, tone('wood', t, x, y))
    # cut face: pale rim, growth rings, lit top left
    cx, cy, rx, ry = 8.5, 4.5, 6.0, 3.0
    for y in range(1, 9):
        for x in range(2, 16):
            dx, dy = (x - cx) / rx, (y - cy) / ry
            dd = dx * dx + dy * dy
            if dd > 1.0:
                continue
            if dd > 0.72:
                c = RAMP['wood'][3] if (dx + dy) < 0.2 else RAMP['wood'][2]
            elif 0.30 < dd < 0.46:
                c = RAMP['cream'][1]
            elif dd < 0.06:
                c = RAMP['wood'][2]
            else:
                c = RAMP['cream'][3] if (dx + dy) < -0.1 else RAMP['cream'][2]
            im.p(x, y, c)
    seg(im, 10, 4, 13, 5, RAMP['cream'][0])                        # a split in the wood
    im.p(4, 8, RAMP['leaf'][3])                                    # moss at the foot
    im.p(3, 9, RAMP['leaf'][2])
    im.p(4, 9, RAMP['leaf'][1])
    im = crop(im)
    im.outline()
    return im


def log():
    im = Img(30, 13)
    for y in range(4, 11):
        for x in range(2, 24):
            if x == 2 and y in (4, 10):
                continue
            v = (y - 4) / 6.0
            t = 3.0 - 2.9 * v
            if y == 4:
                t = 2.4
            hv = _h(x // 3 + y * 5, y + 77)
            if hv > 0.72 and 5 < y < 10:
                t -= 0.8                                           # broken bark seams
            elif hv < 0.14:
                t += 0.5
            if x < 4:
                t -= 0.6
            im.p(x, y, tone('wood', t, x, y))
    # knot and branch stub
    for (x, y, c) in ((8, 7, 0), (9, 7, 0), (8, 6, 3), (9, 6, 2), (10, 7, 3)):
        im.p(x, y, RAMP['wood'][c])
    for (x, y, c) in ((15, 3, 3), (16, 3, 2), (15, 2, 3), (16, 2, 1), (15, 1, 2), (16, 1, 2)):
        im.p(x, y, RAMP['wood'][c])
    im.p(15, 1, RAMP['cream'][2])
    # moss on top
    for (x, y, c) in ((5, 4, 3), (6, 4, 2), (7, 4, 3), (6, 5, 1), (19, 4, 3), (20, 4, 2), (20, 5, 1), (11, 4, 2)):
        im.p(x, y, RAMP['leaf'][c])
    # cut end with rings
    cx, cy, rx, ry = 24.0, 7.0, 3.0, 3.6
    for y in range(3, 12):
        for x in range(20, 29):
            dx, dy = (x - cx) / rx, (y - cy) / ry
            dd = dx * dx + dy * dy
            if dd > 1.0:
                continue
            if dd > 0.62:
                c = RAMP['wood'][3] if dy < 0.1 else RAMP['wood'][1]
            elif 0.2 < dd < 0.4:
                c = RAMP['cream'][1]
            elif dd < 0.05:
                c = RAMP['wood'][2]
            else:
                c = RAMP['cream'][3] if (dx + dy) < 0 else RAMP['cream'][2]
            im.p(x, y, c)
    im = crop(im)
    im.outline()
    return im


# ───────────────────────────── registry ─────────────────────────────

def build():
    """[(name, image, foot, flat)] in display order."""
    return [
        ('bush', bush(0), (1, 1), False),
        ('bush_f', bush(0, 'leaf', 'pink', 5, 3), (1, 1), False),
        ('bush2', bush(1, 'leaf', None, 0, 1), (1, 1), False),
        ('bush_berry', bush(2, 'jungle', 'red', 6, 2), (1, 1), False),
        ('bush_dry', bush_dry(), (1, 1), False),
        ('hedge', hedge(), (1, 1), False),
        ('fern', fern(), (0, 0), True),
        ('tuft0', tuft(0), (0, 0), True),
        ('tuft1', tuft(1), (0, 0), True),
        ('reed_clump', reed_clump(), (0, 0), True),
        ('stump', stump(), (1, 1), False),
        ('log', log(), (2, 1), False),
        ('rock', rock(), (1, 1), False),
        ('rock2', rock2(), (1, 1), False),
        ('rock3', rock3(), (1, 1), False),
        ('rock_moss', rock_moss(), (1, 1), False),
        ('rock_big', rock_big(), (2, 1), False),
        ('boulder_big', boulder_big(), (3, 2), False),
        ('lava_rock', lava_rock(), (2, 1), False),
        ('lava_rock2', lava_rock2(), (2, 1), False),
        ('basalt', basalt(), (1, 1), False),
        ('shard', shard(), (1, 1), False),
        ('shard_big', shard(True), (1, 1), False),
    ]


def register(reg):
    for name, im, foot, flat in build():
        reg(name, im, foot, flat=flat)


def dummy():
    """16x20 stand-in for the player figure, for scale."""
    im = Img(16, 20)
    for y in range(2, 9):
        for x in range(4, 12):
            im.p(x, y, RAMP['skin'][3 if x < 9 else 2])
    for x in range(4, 12):
        im.p(x, 2, RAMP['wood'][1])
        im.p(x, 3, RAMP['wood'][2])
    im.p(6, 6, OUTLINE)
    im.p(9, 6, OUTLINE)
    for y in range(9, 15):
        for x in range(3, 13):
            im.p(x, y, RAMP['blue'][3 if x < 6 else 2 if x < 10 else 1])
    for y in range(15, 19):
        for x in (5, 6, 9, 10):
            im.p(x, y, RAMP['slate'][2 if x < 9 else 1])
    im.outline()
    return im


def sheet(items, path, scale=4, wrap=250):
    bgs = [RAMP['grass'][1], RAMP['ash'][1], RAMP['sand'][2]]
    rows, cur, x = [], [], 4
    items = [('me', dummy())] + list(items)
    for name, im in items:
        if x + im.w + 4 > wrap and cur:
            rows.append(cur)
            cur, x = [], 4
        cur.append((x, im))
        x += im.w + 5
    rows.append(cur)
    rh = [max(im.h for _, im in r) + 6 for r in rows]
    bh = sum(rh)
    out = Image.new('RGBA', (wrap, bh * 3), (0, 0, 0, 255))
    for b, bg in enumerate(bgs):
        out.paste(Image.new('RGBA', (wrap, bh), bg + (255,)), (0, b * bh))
        y = b * bh
        for r, hgt in zip(rows, rh):
            for x, im in r:
                out.alpha_composite(im.im, (x, y + hgt - 2 - im.h))
            y += hgt
    out = out.resize((out.width * scale, out.height * scale), Image.NEAREST)
    out.save(path)
    return out


if __name__ == '__main__':
    import os
    import sys
    os.makedirs('out', exist_ok=True)
    b = build()
    hd = hedge()
    h3 = Img(48, hd.h)
    for i in range(3):
        h3.paste(hd, i * 16, 0)
    sheet([(n, im) for n, im, _, _ in b] + [('hedge3', h3)], 'out/veg2.png')
    if 'old' in sys.argv:
        import objects as o
        old = [('bush', o.bush()), ('bush_f', o.bush('leaf', 'pink')), ('fern', o.fern()), ('hedge', o.hedge()), ('stump', o.stump()),
               ('log', o.log()), ('rock', o.rock()), ('rock_big', o.rock(True)), ('lava_rock', o.rock(True, 'dark')),
               ('shard', o.shard()), ('shard_big', o.shard(True))]
        sheet(old, 'out/veg2_old.png')
    for n, im, foot, flat in b:
        print('%s %dx%d foot=%s flat=%s' % (n, im.w, im.h, foot, flat))
