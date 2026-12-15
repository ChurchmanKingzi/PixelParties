# -*- coding: utf-8 -*-
"""Chipset A: ground. Every terrain has 16 corner-mask tiles (dual-grid autotile) plus four full variants;
water is animated in three frames. Chipset rows are listed in ROWS; DECO holds single tiles (cliffs, stairs …)."""
import math
from pal import T, RAMP, tone, vnoise, Img, OUTLINE

TERRAINS = ['deep', 'sea', 'sand', 'bank', 'rock', 'ash', 'dirt', 'grass', 'jungle', 'cobble', 'plaza', 'plank', 'meadow', 'shade', 'gravel', 'void']
TI = {n: i for i, n in enumerate(TERRAINS)}
FRAMES = 3
COLS = 20           # 16 masks + 4 full variants
P = 32              # texture period in pixels (2x2 tiles)

_h, _s = vnoise(7)


def hp(x, y, k=0):
    return _h((x % P) + k * 97, (y % P) + k * 131)


def sp(x, y, f, k=0):
    """Smooth periodic value noise 0..1 (period P); f = lattice cells per period / 4."""
    n = max(1, int(4 * f))
    cell = P / n
    gx, gy = (x % P) / cell, (y % P) / cell
    x0, y0 = int(gx), int(gy)
    fx, fy = gx - x0, gy - y0
    fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)

    def v(i, j):
        return _h((i % n) + 31 * k, (j % n) + 57 * k + n)
    a, b, c, d = v(x0, y0), v(x0 + 1, y0), v(x0, y0 + 1), v(x0 + 1, y0 + 1)
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy


_VOR = {}


def stones(x, y, count, k):
    """Periodic irregular stones: returns (stone id, edge flag, lit flag, shade flag)."""
    key = (count, k)
    if key not in _VOR:
        pts = [(_h(i, k * 13 + 1) * P, _h(i, k * 13 + 2) * P) for i in range(count)]
        grid = {}
        for yy in range(P):
            for xx in range(P):
                best = []
                for i, (px, py) in enumerate(pts):
                    dx = min(abs(xx - px), P - abs(xx - px))
                    dy = min(abs(yy - py), P - abs(yy - py))
                    best.append((dx * dx + dy * dy * 1.6, i))
                best.sort()
                grid[(xx, yy)] = (best[0][1], best[1][0] ** 0.5 - best[0][0] ** 0.5)
        res = {}
        for yy in range(P):
            for xx in range(P):
                i, gap = grid[(xx, yy)]
                edge = gap < 1.1
                lit = not edge and (grid[((xx - 1) % P, yy)][0] != i or grid[(xx, (yy - 1) % P)][0] != i or grid[((xx - 1) % P, yy)][1] < 1.1 or grid[(xx, (yy - 1) % P)][1] < 1.1)
                shade = not edge and not lit and (grid[((xx + 1) % P, yy)][1] < 1.1 or grid[(xx, (yy + 1) % P)][1] < 1.1)
                res[(xx, yy)] = (i, edge, lit, shade)
        _VOR[key] = res
    return _VOR[key][(x % P, y % P)]


def tex(name, x, y, frame=0):
    """Colour of terrain `name` at world pixel (x, y)."""
    X, Y = x % P, y % P
    if name in ('deep', 'sea'):
        # water: a mid tone broken by darker swells and bright wave crests in staggered rows; the pattern drifts
        # sideways with the frame
        t = 1.0 if name == 'deep' else 1.5
        band, row = Y // 8, Y % 8
        ph = (X + frame * 3 + band * 13) % 32
        a, b_ = (2, 6) if band % 2 == 0 else (4, 0)
        if row == a and ph < 9:
            t += 1.5 if 1 <= ph < 7 else 1.0             # crest
        elif row == a + 1 and ph < 10:
            t -= 1.0                                     # its shadow
        elif row == b_ and 16 <= ph < 22:
            t += 1.0
        elif row == (b_ + 1) % 8 and 15 <= ph < 24:
            t -= 0.5 if (X + Y) % 2 else 1.0             # a swell, dithered
        elif row == (a + 3) % 8 and 22 <= ph < 30:
            t -= 0.5 if (X + Y) % 2 else 0.0
        if hp((X + frame * 3) % P, Y, 31) > 0.992:
            return RAMP['foam'][0]                      # a glint
        return RAMP[name][max(0, min(3, int(round(t))))]
    if name == 'bank':                                    # wet shingle along fresh water and dark shores
        i, edge, lit, shade = stones(x, y, 30, 5)
        t = 1.2 + (_h(i, 79) - 0.5) * 1.2
        if edge:
            t = 0.0
        elif lit:
            t += 0.9
        return tone('cobble', t - 0.4, x, y) if _h(i, 80) > 0.35 else tone('rock', t + 0.6, x, y)
    if name == 'sand':
        # smooth sand: one tone, short wind ripples in staggered rows, a few grains and shell specks
        t = 2.0
        band, row = Y // 8, Y % 8
        ph = (X + band * 11) % 32
        if row == (3 if band % 2 else 5) and (ph < 6 or 16 <= ph < 19):
            t -= 0.6
        elif row == (4 if band % 2 else 6) and (ph < 6 or 16 <= ph < 19):
            t += 0.6
        r = hp(X, Y, 1)
        if r > 0.975:
            t += 1.0
        elif r < 0.02:
            t -= 1.0
        return tone('sand', t, x, y)
    if name == 'dirt':
        t = 1.2 + 1.2 * sp(x, y, 1, 4)
        t = 1.0 if t < 1.6 else (1.5 if t < 1.8 else 2.0)
        r = hp(X, Y, 2)
        if r > 0.95:
            t += 1.1                                   # pebble top
        elif r > 0.90:
            t -= 0.9                                   # pebble shade
        if Y % 16 == 9 and hp(X // 3, Y, 6) > 0.6:
            t -= 0.6                                   # wheel rut
        return tone('dirt', t, x, y)
    if name in ('grass', 'jungle'):
        t = 2.0 if hp(X // 2, Y // 2, 6) > 0.9 else 1.5
        # tufts: a small "v" of light blades with a dark root, on a jittered grid
        gx, gy = X // 8, Y // 8
        ox, oy = int(hp(gx, gy, 4) * 5), int(hp(gx, gy, 5) * 5)
        lx, ly = X - gx * 8 - ox, Y - gy * 8 - oy
        if hp(gx, gy, 7) > 0.55:
            if (lx, ly) in ((0, 0), (2, 0), (1, 1)):
                t += 1.0
            elif (lx, ly) == (1, 2):
                t -= 0.6
        if name == 'jungle' and hp(X, Y, 9) > 0.965:
            return tone('dirt', 1.5, x, y)             # leaf litter
        if name == 'grass' and hp(X, Y, 8) > 0.992:
            return RAMP['yellow'][2]                   # a flower speck now and then
        return tone(name, t, x, y)
    if name == 'ash':
        # cinder ground: dark and light clinker in dithered drifts, grit, cracks with a lit lip, small stones, embers
        t = 1.5
        m = sp(x, y, 1, 21)
        if m > 0.62:
            t = 2.0 if (m > 0.7 or (X + Y) % 2) else 1.5
        elif m < 0.36:
            t = 1.0 if (m < 0.28 or (X + Y) % 2) else 1.5
        r = hp(X, Y, 11)
        if r > 0.9:
            t += 1.0
        elif r < 0.1:
            t -= 1.0
        gx, gy = X // 8, Y // 8
        k = hp(gx, gy, 12)
        ox_, oy_ = int(hp(gx, gy, 13) * 3), int(hp(gx, gy, 14) * 3)
        lx, ly = X - gx * 8 - ox_, Y - gy * 8 - oy_
        if k > 0.6:                                        # a crack
            flip = hp(gx, gy, 15) > 0.5
            cy_ = (lx + 1) // 2 if flip else (5 - lx) // 2
            if 0 <= lx < 6 and ly == cy_:
                t = 0.0
            elif 0 <= lx < 6 and ly == cy_ + 1:
                t = 3.0
        elif k < 0.25:                                     # a stone
            if (lx, ly) in ((0, 0), (1, 0), (2, 0), (0, 1)):
                t = 3.0
            elif (lx, ly) in ((1, 1), (2, 1)):
                t = 2.0
            elif (lx, ly) in ((0, 2), (1, 2), (2, 2), (3, 1), (3, 2)):
                t = 0.0
        if r > 0.994:
            return RAMP['lava'][2]
        return tone('ash', t, x, y)
    if name == 'rock':
        i, edge, lit, shade = stones(x, y, 9, 1)
        t = 1.5 + (_h(i, 77) - 0.5) * 0.9 + 0.3 * sp(x, y, 2, 8)
        if edge:
            t = 0.2
        elif lit:
            t += 0.9
        elif shade:
            t -= 0.5
        return tone(name, t, x, y)
    if name == 'cobble':
        i, edge, lit, shade = stones(x, y, 26, 3)
        t = 1.8 + (_h(i, 78) - 0.5) * 1.3
        if edge:
            t = 0.2
        elif lit:
            t += 0.9
        elif shade:
            t -= 0.6
        return tone('cobble', t, x, y)
    if name == 'plaza':
        cx, cy = X % 16, Y % 16
        t = 2.2 + (hp(X // 16, Y // 16, 13) - 0.5) * 0.6 + 0.3 * sp(x, y, 2, 3) - 0.15
        if cx == 0 or cy == 0:
            return tone('plaza', 0.6, x, y)
        if cx == 1 or cy == 1:
            t += 0.6
        if hp(X, Y, 14) > 0.985:
            t -= 1.0
        return tone('plaza', t, x, y)
    if name == 'plank':
        cy = Y % 4
        board = Y // 4
        t = 1.9 + (hp(0, board, 15) - 0.5) * 0.8
        if cy == 0:
            return tone('plank', 0.2, x, y)
        if cy == 1:
            t += 0.6
        if (X + board * 7) % 16 == 0:
            return tone('plank', 0.5, x, y)             # butt joint
        if (X + board * 7) % 16 in (1, 15) and cy == 2:
            return RAMP['dark'][2]                     # nail
        if hp(X // 3, Y, 16) > 0.9:
            t -= 0.4                                   # grain
        return tone('plank', t, x, y)
    if name == 'void':
        return RAMP['dark'][0]
    if name == 'meadow':                                  # lighter, flowering grass
        t = 2.5 if hp(X // 2, Y // 2, 17) > 0.8 else 2.0
        gx, gy = X // 8, Y // 8
        lx, ly = X - gx * 8 - int(hp(gx, gy, 18) * 5), Y - gy * 8 - int(hp(gx, gy, 19) * 5)
        if (lx, ly) in ((0, 0), (2, 0), (1, 1)):
            t += 0.8
        r = hp(X, Y, 20)
        if r > 0.975:
            return RAMP[('yellow', 'white', 'pink', 'yellow')[int(r * 4000) % 4]][3]
        return tone('grass', t, x, y)
    if name == 'shade':                                   # dark grass under trees
        t = 0.5 if hp(X // 2, Y // 2, 21) > 0.75 else 1.0
        gx, gy = X // 8, Y // 8
        lx, ly = X - gx * 8 - int(hp(gx, gy, 22) * 5), Y - gy * 8 - int(hp(gx, gy, 23) * 5)
        if hp(gx, gy, 24) > 0.4 and (lx, ly) in ((0, 0), (2, 0), (1, 1)):
            t += 0.9
        if hp(X, Y, 25) > 0.985:
            return tone('dirt', 1.0, x, y)
        return tone('grass', t, x, y)
    if name == 'gravel':                                  # raked garden path
        r = hp(X, Y, 26)
        t = 2.0 + (0.9 if r > 0.8 else -0.9 if r < 0.15 else 0)
        if (Y + int(2 * sp(x, y, 1, 5))) % 6 == 0:
            t -= 0.4
        return tone('plaza', t, x, y)
    return (255, 0, 255)


def wob(x, y, k):
    a = 2 * math.pi / 16
    return 0.07 * math.sin(a * x * 2 + k) * math.cos(a * y + 1.7 * k) + 0.06 * math.sin(a * (x - y) + 2.3 * k)


def inside(mask, x, y, k):
    """Is pixel (x, y) of a 16px tile covered, given the four corner bits (TL=1, TR=2, BL=4, BR=8)?"""
    u, v = (x + 0.5) / T, (y + 0.5) / T
    tl, tr, bl, br = mask & 1, (mask >> 1) & 1, (mask >> 2) & 1, (mask >> 3) & 1
    val = tl * (1 - u) * (1 - v) + tr * u * (1 - v) + bl * (1 - u) * v + br * u * v
    edge = min(u, 1 - u, v, 1 - v)                     # no wobble on the tile border, so neighbours join
    return val + wob(x, y, k) * min(1.0, edge * 6) > 0.5


EDGE = {  # (rim tone on the lit side, rim tone on the shaded side, ramp)
    'deep': None, 'sea': None, 'sand': 'foam', 'rock': ('rock', 3, 0), 'ash': ('ash', 3, 0), 'dirt': ('dirt', 3, 0),
    'grass': ('grass', 3, 0), 'jungle': ('jungle', 3, 0), 'cobble': ('cobble', 3, 0), 'plaza': ('plaza', 3, 0),
    'plank': ('plank', 3, 0), 'meadow': None, 'shade': None, 'gravel': ('plaza', 3, 0), 'void': None, 'bank': ('cobble', 2, 0),
}


def make_tile(name, mask, frame=0, ox=0, oy=0):
    im = Img(T, T)
    k = TI[name] * 1.3
    cov = [[mask == 15 or inside(mask, x, y, k) for x in range(T)] for y in range(T)]

    def c(x, y):
        if 0 <= x < T and 0 <= y < T:
            return cov[y][x]
        return mask == 15 or inside(mask, min(max(x, 0), T - 1), min(max(y, 0), T - 1), k)
    for y in range(T):
        for x in range(T):
            if not cov[y][x]:
                continue
            col = tex(name, x + ox, y + oy, frame)
            if mask != 15:
                up, left, down, right = c(x, y - 1), c(x - 1, y), c(x, y + 1), c(x + 1, y)
                e = EDGE[name]
                if e == 'foam':
                    # shoreline: a line of foam, then two pixels of wet sand
                    if not (up and left and down and right):
                        col = RAMP['foam'][1 + (x + y + frame) % 2]
                    elif not (c(x, y - 2) and c(x - 2, y) and c(x, y + 2) and c(x + 2, y)):
                        col = tone('sand', 0.5, x, y) if name == 'sand' else tone('rock', 0.6, x, y)
                elif e:
                    if not up or not left:
                        col = RAMP[e[0]][e[1]]          # lit rim
                    elif not down or not right:
                        col = RAMP[e[0]][e[2]]          # shaded rim
                    elif not c(x + 1, y + 1):
                        col = RAMP[e[0]][1]
            im.p(x, y, col)
    return im


def cliff(kind, variant=0):
    """Rock face tiles, light from the top left: 'top' has the lip, 'mid' strata, 'base' the contact shadow."""
    im = Img(T, T)
    for y in range(T):
        for x in range(T):
            col_i = (x + variant * 5) // 5
            t = 1.6 + (hp(col_i, variant, 21) - 0.5) * 1.0
            lx = (x + variant * 5) % 5
            if lx == 0:
                t -= 1.0                                # joint between columns
            elif lx == 1:
                t += 0.7
            if (y + int(hp(col_i, 3, 22) * 6)) % 7 == 0:
                t -= 0.6                                # bedding
            if kind == 'top':
                if y < 2:
                    t = 3.0
                elif y < 4:
                    t += 0.6
            if kind == 'base':
                if y > 12:
                    t -= 1.2
                elif y > 9:
                    t -= 0.5
            im.p(x, y, tone('rock', t, x, y))
    return im


def cliff_end(kind, variant, side):
    """The end of a rock face, turned 45 degrees: 'l' faces south-west (lit), 'r' south-east (in shade). The foot of
    the turned facet runs up and away, so the corner of the tile stays open."""
    im = cliff(kind, variant)
    out = Img(T, T)
    for y in range(T):
        for x in range(T):
            d = x if side == 'l' else T - 1 - x          # distance from the outer edge
            if kind == 'base' and d < 7 and (T - 1 - y) < (7 - d):
                continue
            if d < 7:
                t = (2.6 if side == 'l' else 0.7) - (0.7 if (y + d) % 6 == 0 else 0) - (0.5 if kind == 'base' and y > 10 else 0)
                if kind == 'top' and y < 2:
                    t = 3.0
                c = RAMP['dark'][1] if d == 0 else tone('rock', t, x, y)
            else:
                c = im.get(x, y)
            out.p(x, y, c)
    return out


def cliff_rim(sides):
    """Edge of raised ground seen from above where no face shows: north, west, east and their corners. An overlay."""
    im = Img(T, T)
    for y in range(T):
        for x in range(T):
            c = None
            if 'n' in sides and y < 3:
                c = RAMP['dark'][1] if y == 0 else tone('rock', 3.0 if y == 1 else 2.2, x, y)
            if 'w' in sides and x < 5:
                c = RAMP['dark'][1] if x == 0 else tone('rock', 2.9 - (0.8 if y % 5 == 0 else 0) - (0.5 if x > 2 else 0), x, y)
            if 'e' in sides and x > 10:
                c = RAMP['dark'][1] if x == 15 else tone('rock', 0.9 + (0.7 if y % 5 == 0 else 0) + (0.9 if x < 13 else 0), x, y)
            if c:
                im.p(x, y, c)
    return im


def cliff_diag(part, side):
    """A rock face running at 45 degrees, one tile wide and three high: 'a' holds the slanted lip, 'b' is all face,
    'c' holds the slanted foot. side 'l' faces south-west (lit), 'r' south-east (in shade)."""
    im = Img(T, T)
    oy = {'a': 0, 'b': 16, 'c': 32}[part]
    for y in range(T):
        for x in range(T):
            d = x if side == 'l' else T - 1 - x
            Y = y + oy
            if Y < d or Y >= 32 + d:
                continue
            h_ = Y - d                                  # distance below the lip
            t = 2.3 if side == 'l' else 0.9
            jx = (d + 2) % 5
            if jx == 0:
                t -= 0.9
            elif jx == 1:
                t += 0.5
            if (h_ + int(hp(d // 5, 3, 23) * 6)) % 7 == 0:
                t -= 0.6
            if h_ < 2:
                t = 3.0 if side == 'l' else 2.4
            elif h_ < 4:
                t += 0.5
            if h_ > 28:
                t -= 1.2
            elif h_ > 25:
                t -= 0.5
            im.p(x, y, tone('rock', t, x, y))
    return im


def rim_diag(side):
    """Slanted back edge of raised ground: 'nw' runs from the bottom left to the top right, 'ne' the other way."""
    im = Img(T, T)
    for y in range(T):
        for x in range(T):
            k = (x + y - 15) if side == 'nw' else (y - x)
            if k == -1:
                im.p(x, y, RAMP['dark'][1])
            elif k in (0, 1):
                im.p(x, y, tone('rock', 3.0 if k == 0 else 2.2, x, y))
    return im


def mesa_tile(mat, vx, vy, sides='', diag=None, face=None, over=None):
    """Top of raised ground as its own tile, so its outline is crisp whatever ground lies around it: the top texture,
    cut along a slanted back corner (diag 'nw'/'ne'), with the rims of the given sides, or with the slanted lip of a
    face running through it (face 'l'/'r')."""
    im = Img(T, T)
    for y in range(T):
        for x in range(T):
            if diag:
                k = (x + y - 15) if diag == 'nw' else (y - x)
                if k < 0:
                    continue
                if k == 0:
                    im.p(x, y, RAMP['dark'][1])
                    continue
                if k <= 2:
                    im.p(x, y, tone('rock', 3.0 if k == 1 else 2.2, x, y))
                    continue
            im.p(x, y, tex(mat, x + vx * T, y + vy * T))
    if sides:
        im.paste(cliff_rim(sides), 0, 0)
    if face:
        im.paste(cliff_diag('a', face), 0, 0)
    if over:
        im.paste(over(), 0, 0)
    return im


_CAVE = None


def cave_mouth(i):
    """A cave mouth set into a rock face, three tiles wide and two high."""
    global _CAVE
    if _CAVE is None:
        im = Img(48, 32)
        for ty in range(2):
            for tx in range(3):
                im.paste(cliff('top' if ty == 0 else 'base', tx % 2), tx * 16, ty * 16)
        for y in range(32):
            for x in range(48):
                dx, dy = (x - 23.5) / 17.0, (y - 33.0) / 27.0
                q = dx * dx + dy * dy
                if q <= 1.0:
                    depth = 1.0 - q
                    c = RAMP['dark'][0] if depth > 0.3 else (RAMP['dark'][1] if depth > 0.16 or (x + y) % 2 == 0 else RAMP['dark'][2])
                    im.p(x, y, c)
                elif q <= 1.32:
                    lit = dx < -0.1 or dy < -0.75
                    stone = int((math.atan2(dy, dx) + 3.2) * 4.2)
                    t = (2.9 if lit else 1.9) - (1.4 if int((math.atan2(dy, dx) + 3.2) * 4.2 + 0.12) != stone else 0)
                    im.p(x, y, RAMP['dark'][1] if q > 1.27 or q < 1.04 else tone('rock', t, x, y))
        _CAVE = im
    out = Img(T, T)
    out.im = _CAVE.im.crop(((i % 3) * 16, (i // 3) * 16, (i % 3) * 16 + 16, (i // 3) * 16 + 16))
    out.px = out.im.load()
    return out


def stairs(material):
    im = Img(T, T)
    for y in range(T):
        for x in range(T):
            s = y % 4
            t = [3.0, 2.2, 1.6, 0.4][s]
            if x in (0, 15):
                t -= 0.8
            im.p(x, y, tone(material, t, x, y))
    return im


# Steps up a rock face (areas.py, the ridges). A flight stands in the wall's two rows; it used to be drawn in the wall's own
# rock with even bands, and read as a shutter let into the cliff. Now: dressed stone one step lighter than the face
# ('cobble' on 'rock'), every step with a light nosing, its tread and a dark riser with the line of its shadow; the steps
# grow taller towards the foot (nearer the eye), so up and down differ; a cheek of cap stones closes the flight on either
# side, with a post at head and foot, and still fills its cell to the edge, so the wall meets it without a gap; the head
# is a landing slab on the line of the cliff's lip, the foot ends in a shadow.
#   h: 'l' left column, 'm' inner, 'r' right column, 's' a flight one cell wide (both cheeks)
#   v: 't' upper row, 'b' lower row, 'm' a row between, 'o' a flight one row high
_STEPS = {'t': (4, 4, 4), 'm': (5, 5, 6), 'b': (5, 5, 6), 'o': (4, 4, 4)}


def stairs_flight(h, v):
    im = Img(T, T)
    C, R = RAMP['cobble'], RAMP['rock']
    rows, tread = [], {}                                  # per pixel row: colour of the step there; tread rows -> number of their step
    if v in ('t', 'o'):
        rows += [C[3], C[3], C[0], R[1]]                  # the landing slab at the head and its riser
    for i, n in enumerate(_STEPS[v]):
        for j in range(1, 1 + (n - 3 if n < 6 else 2)):
            tread[len(rows) + j] = i + (0 if v in ('t', 'o') else 1)
        rows += [C[3]] + [C[2]] * (n - 3 if n < 6 else 2) + [C[1]] * (1 if n < 6 else 2) + [R[1]]
    if v in ('b', 'o'):
        rows[-2], rows[-1] = R[1], R[0]                   # the foot: the last riser stands in its own shadow
    lc, rc = h in ('l', 's'), h in ('r', 's')
    for y in range(T):
        for x in range(T):
            c = rows[y]
            if y in tread and (x + tread[y] * 5 + (3 if h == 'm' else 0)) % 8 == 6 and 3 < x < 12:
                c = C[1]                                  # joints between the slabs of a tread, staggered step by step
            if lc and x == 3 and c in (C[2], C[3]):
                c = C[1] if c == C[2] else C[2]           # the left cheek's shadow on the steps (light from the top left)
            if (lc and x < 3) or (rc and x > 12):
                d = x if lc and x < 3 else T - 1 - x      # 0 = the outer edge
                post = (v in ('t', 'o') and y < 5) or (v in ('b', 'o') and y > 10)
                if d == 0:
                    c = R[0]
                elif post:
                    yy = y if y < 5 else y - 11
                    c = R[0] if yy == 4 else C[3] if yy == 0 or (d == 1 and lc and x < 3) else C[2]
                else:
                    c = R[1] if y % 8 == (2 if v == 'b' else 7) else (C[2] if d == 1 else C[1]) if lc and x < 3 else (C[1] if d == 1 else C[2])
            im.p(x, y, c)
    return im


def stairs_foot():
    """The shadow a flight's foot throws on the ground below it: an overlay, dithered."""
    im = Img(T, T)
    for x in range(T):
        im.p(x, 0, RAMP['dark'][1] if x % 2 == 0 else None)
    return im


def waterfall(frame):
    im = Img(T, T)
    for y in range(T):
        for x in range(T):
            ph = (y - frame * 5 + x * 3) % 16
            t = 2.0 + (1.0 if ph < 4 else 0.0) - (0.6 if 8 <= ph < 10 else 0.0)
            if x % 5 == 0:
                t -= 0.5
            im.p(x, y, tone('sea', t + 0.6, x, y) if t < 2.8 else RAMP['foam'][2])
    return im


def lava(frame):
    im = Img(T, T)
    for y in range(T):
        for x in range(T):
            t = 1.5 + 1.2 * sp(x + frame * 4, y + frame * 2, 2, 9) - 0.6
            if hp(x, y, 30 + frame) > 0.9:
                t += 0.8
            im.p(x, y, tone('lava', t, x, y))
    return im


def glass(variant):
    im = Img(T, T)
    for y in range(T):
        for x in range(T):
            t = 0.8 + 0.6 * sp(x, y, 1, 12)
            if (x + y * 2 + variant * 7) % 23 < 2:
                t += 1.6                                # sheen streak
            im.p(x, y, tone('dark', t, x, y))
    return im


def spring(frame):
    im = Img(T, T)
    for y in range(T):
        for x in range(T):
            t = 2.4 + 0.5 * sp(x + frame * 2, y, 2, 4)
            if hp(x, y, 40 + frame) > 0.95:
                t = 3.0
            im.p(x, y, tone('glass', t, x, y))
    return im


def floor_tile(kind, v=0):
    im = Img(T, T)
    for y in range(T):
        for x in range(T):
            if kind == 'wood':
                row = y // 4
                t = 2.2 + (hp(v, row, 51) - 0.5) * 0.8
                if y % 4 == 0:
                    t = 0.8
                elif (x + row * 5 + v * 3) % 16 == 0:
                    t = 1.0
                elif y % 4 == 1:
                    t += 0.4
                c = tone('plank', t, x, y)
            elif kind == 'check':
                a = ((x // 8) + (y // 8)) % 2
                t = 2.6 if a else 1.2
                if x % 8 == 0 or y % 8 == 0:
                    t -= 0.5
                c = tone('plaza' if a else 'cobble', t, x, y)
            elif kind == 'stone':
                t = 1.9 + (hp(x // 8 + v, y // 8, 52) - 0.5) * 0.9
                if x % 8 == 0 or y % 8 == 0:
                    t = 0.7
                elif x % 8 == 1 or y % 8 == 1:
                    t += 0.5
                c = tone('cobble', t, x, y)
            elif kind in ('carpet_red', 'carpet_blue', 'carpet_green'):
                ramp = {'carpet_red': 'red', 'carpet_blue': 'blue', 'carpet_green': 'teal'}[kind]
                t = 1.8 + (0.5 if (x + y) % 8 == 0 or (x - y) % 8 == 0 else 0) - (0.3 if hp(x, y, 53) > 0.8 else 0)
                c = tone(ramp, t, x, y)
            elif kind == 'mat':
                t = 1.4 + (0.8 if y % 3 == 0 else 0)
                c = tone('thatch', t, x, y) if 1 <= x <= 14 else RAMP['wood'][0]
            else:                                         # cave floor
                t = 1.2 + (hp(x // 3, y // 3, 54) - 0.5) * 1.2
                c = tone('rock', t, x, y)
            im.p(x, y, c)
    return im


WALLS = {'plaster': 'cream', 'wood': 'wood', 'stone': 'cobble', 'brick': 'brick', 'white': 'white', 'rockw': 'rock'}


def wall_tile(mat, part):
    """part: 'cap' = the top of the wall seen from above, 'top' = upper face (in the cap's shadow), 'base' = lower face with skirting."""
    im = Img(T, T)
    ramp = WALLS[mat]
    for y in range(T):
        for x in range(T):
            if part in ('cap', 'capm'):
                t = 1.0 + (1.6 if y > 12 and part == 'cap' else 0) - (0.4 if x % 8 == 0 else 0)
                c = tone('slate', t, x, y)
            else:
                t = 2.4
                if mat == 'wood':
                    t = 2.3 - (0.9 if x % 5 == 0 else 0) + (0.4 if x % 5 == 1 else 0)
                elif mat in ('stone', 'rockw'):
                    t = 2.0 - (0.9 if (y % 8 == 0 or (x + (y // 8) * 5) % 10 == 0) else 0)
                elif mat == 'brick':
                    t = 2.0 - (0.9 if (y % 4 == 0 or (x + (y // 4) * 4) % 8 == 0) else 0)
                else:
                    t = 2.5 - (0.3 if hp(x // 3, y // 2, 55) > 0.85 else 0)
                if part == 'top' and y < 5:
                    t -= 1.4 if y < 3 else (0.7 if (x + y) % 2 == 0 else 0)
                c = tone(ramp, t, x, y)
                if part == 'base' and y >= 12:
                    c = tone('wood', 2.4 if y == 12 else (1.2 if y < 15 else 0.4), x, y)
            im.p(x, y, c)
    return im


def wall_door(mat, part):
    """A wooden door set into a wall face (two tiles high): the way into a further room."""
    im = wall_tile(mat, part)
    for y in range(T):
        for x in range(2, 14):
            Y = y + (0 if part == 'top' else T)          # 0..31 down the wall
            if Y < 6:
                continue
            fr = x in (2, 13) or Y == 6
            if fr:
                c = RAMP['dark'][1]
            else:
                t = 2.2 - (0.8 if x in (7, 8) else 0) - (0.6 if Y in (7, 18, 19) else 0) + (0.5 if x == 3 else 0) - (0.6 if x == 12 else 0)
                c = tone('wood', t, x, y)
                if Y in (20, 21) and x in (10, 11):
                    c = RAMP['gold'][3 if x == 10 else 1]
            im.p(x, y, c)
    return im


def wall_window():
    im = wall_tile('plaster', 'top')
    for y in range(4, 15):
        for x in range(3, 13):
            fr = x in (3, 12, 7, 8) or y in (4, 14, 9)
            im.p(x, y, RAMP['white'][3] if fr else tone('glass', 1.4 + (1.4 if x + y < 15 else 0), x, y))
    return im


DECO_SPEC = [
    ('cliff_top0', lambda: cliff('top', 0)), ('cliff_top1', lambda: cliff('top', 1)),
    ('cliff_mid0', lambda: cliff('mid', 0)), ('cliff_mid1', lambda: cliff('mid', 1)),
    ('cliff_base0', lambda: cliff('base', 0)), ('cliff_base1', lambda: cliff('base', 1)),
    ('cliff_rim_n', lambda: cliff_rim('n')), ('cliff_rim_w', lambda: cliff_rim('w')), ('cliff_rim_e', lambda: cliff_rim('e')),
    ('cliff_rim_nw', lambda: cliff_rim('nw')), ('cliff_rim_ne', lambda: cliff_rim('ne')), ('cliff_rim_we', lambda: cliff_rim('we')), ('cliff_rim_nwe', lambda: cliff_rim('nwe')),
] + [('cliff_%s%d_%s' % (k, v, sd), (lambda k=k, v=v, sd=sd: cliff_end(k, v, sd))) for k in ('top', 'base') for v in (0, 1) for sd in ('l', 'r')] + [
] + [('cliff_d%s_%s' % (pt, sd), (lambda pt=pt, sd=sd: cliff_diag(pt, sd))) for pt in 'abc' for sd in 'lr'] + [
    ('cliff_rim_dnw', lambda: rim_diag('nw')), ('cliff_rim_dne', lambda: rim_diag('ne')),
] + [('mt_%s_%d%d_%s' % (mt, vx, vy, sd or 'o'), (lambda mt=mt, vx=vx, vy=vy, sd=sd: mesa_tile(mt, vx, vy, sd)))
     for mt in ('rock', 'meadow') for vx in (0, 1) for vy in (0, 1) for sd in ('', 'n', 'w', 'e', 'nw', 'ne', 'we', 'nwe')] + [
    ('md_%s_%d%d_%s' % (mt, vx, vy, dg), (lambda mt=mt, vx=vx, vy=vy, dg=dg: mesa_tile(mt, vx, vy, diag=dg)))
    for mt in ('rock', 'meadow') for vx in (0, 1) for vy in (0, 1) for dg in ('nw', 'ne')] + [
    ('mf_%s_%d%d_%s' % (mt, vx, vy, fc), (lambda mt=mt, vx=vx, vy=vy, fc=fc: mesa_tile(mt, vx, vy, face=fc)))
    for mt in ('rock', 'meadow') for vx in (0, 1) for vy in (0, 1) for fc in ('l', 'r')
] + [('mc_%s_%d%d_%s' % (mt, vx, vy, fc), (lambda mt=mt, vx=vx, vy=vy, fc=fc: mesa_tile(mt, vx, vy, over=lambda: cliff_diag('c', fc))))
     for mt in ('rock', 'meadow') for vx in (0, 1) for vy in (0, 1) for fc in ('l', 'r')] + [
    ('me_%s_%d%d_%s' % (mt, vx, vy, fc), (lambda mt=mt, vx=vx, vy=vy, fc=fc: mesa_tile(mt, vx, vy, over=lambda: cliff_end('base', vx, fc))))
    for mt in ('rock', 'meadow') for vx in (0, 1) for vy in (0, 1) for fc in ('l', 'r')
] + [('cave_m%d' % i, (lambda i=i: cave_mouth(i))) for i in range(6)] + [
    ('stairs_stone', lambda: stairs('cobble')), ('stairs_wood', lambda: stairs('plank')), ('stairs_rock', lambda: stairs('rock')),
    ('fall0', lambda: waterfall(0)), ('fall1', lambda: waterfall(1)), ('fall2', lambda: waterfall(2)),
    ('lava0', lambda: lava(0)), ('lava1', lambda: lava(1)), ('lava2', lambda: lava(2)),
    ('glass0', lambda: glass(0)), ('glass1', lambda: glass(1)),
    ('spring0', lambda: spring(0)), ('spring1', lambda: spring(1)), ('spring2', lambda: spring(2)),
    ('f_wood0', lambda: floor_tile('wood', 0)), ('f_wood1', lambda: floor_tile('wood', 1)), ('f_check', lambda: floor_tile('check')),
    ('f_stone0', lambda: floor_tile('stone', 0)), ('f_stone1', lambda: floor_tile('stone', 3)), ('f_carpet_red', lambda: floor_tile('carpet_red')),
    ('f_carpet_blue', lambda: floor_tile('carpet_blue')), ('f_carpet_green', lambda: floor_tile('carpet_green')), ('f_mat', lambda: floor_tile('mat')), ('f_cave', lambda: floor_tile('cave')),
    ('w_cap', lambda: wall_tile('plaster', 'cap')), ('w_capm', lambda: wall_tile('plaster', 'capm')), ('w_window', wall_window),
] + [('w_%s_%s' % (m, part), (lambda m=m, part=part: wall_tile(m, part))) for m in WALLS for part in ('top', 'base')] + [('w_%s_door_%s' % (m, part), (lambda m=m, part=part: wall_door(m, part))) for m in WALLS for part in ('top', 'base')]


def _darker(c):
    for r in RAMP.values():
        for i, k in enumerate(r):
            if tuple(k[:3]) == tuple(c[:3]):
                return r[max(0, i - 1)]
    return c


def shaded(fn, top, left):
    """Floor in the shadow of a wall: under a wall face (top) and/or right of a wall (left). Light comes from the top left."""
    def make():
        im = fn()
        for y in range(T):
            for x in range(T):
                d = 99
                if top:
                    d = min(d, y)
                if left:
                    d = min(d, x)
                if d < 3 or (d < 5 and (x + y) % 2 == 0):
                    im.p(x, y, _darker(im.get(x, y)))
        return im
    return make


DECO_SPEC += [(n + suf, shaded(fn, tp, lf)) for n, fn in list(DECO_SPEC) if n.startswith('f_') and n != 'f_mat' for suf, tp, lf in (('_s', 1, 0), ('_l', 0, 1), ('_sl', 1, 1))]


# ───────────────────────── second generation: many more floors and walls for rooms, lava edges ─────────────────────────
# Appended after everything above, so every older tile keeps its number.
FLOORS2 = ['herring', 'herring_dark', 'planks_light', 'planks_dark', 'chess', 'panel', 'terracotta', 'bw', 'mosaic', 'hex', 'flag', 'slate',
           'carpet_purple', 'carpet_pink', 'carpet_ochre', 'carpet_gray', 'carpet_teal', 'concrete', 'clay', 'cobble', 'tile_blue', 'tile_green', 'painted', 'tatami']


def floor2(kind):
    im = Img(T, T)
    for y in range(T):
        for x in range(T):
            if kind in ('herring', 'herring_dark'):               # herringbone parquet: short staves in a zigzag
                u, v_ = (x + y) % 8, (x - y) % 8
                a = ((x + y) // 8 + (x - y) // 8) % 2
                t = (2.5 if a else 1.9) - (0.9 if (u == 0 if a else v_ == 0) else 0) - (0.5 if (v_ % 4 == 0 if a else u % 4 == 0) else 0)
                c = tone('plank' if kind == 'herring' else 'wood', t + (0.3 if kind == 'herring_dark' else 0), x, y)
            elif kind in ('planks_light', 'planks_dark', 'painted'):  # long boards, wider than the old floor
                row = y // 8
                t = 2.4 + (hp(row, 3, 61) - 0.5) * 0.7 - (1.2 if y % 8 == 0 else 0) - (0.9 if (x + row * 7) % 16 == 0 else 0) + (0.3 if y % 8 == 1 else 0)
                if hp(x // 2, y, 62) > 0.93:
                    t -= 0.4
                c = tone({'planks_light': 'thatch', 'planks_dark': 'wood', 'painted': 'brick'}[kind], t, x, y)
            elif kind == 'chess':                                 # parquet squares laid crosswise
                a = ((x // 8) + (y // 8)) % 2
                t = 2.3 - (0.8 if (x % 8 == 0 or y % 8 == 0) else 0) - (0.4 if ((y % 8) % 3 == 0 if a else (x % 8) % 3 == 0) else 0)
                c = tone('plank' if a else 'wood', t + (0 if a else 0.6), x, y)
            elif kind == 'panel':                                 # panel parquet: a framed square with a diamond
                dx, dy = abs(x - 7.5), abs(y - 7.5)
                t = 2.4 - (1.0 if max(dx, dy) > 7 else 0) + (0.5 if dx + dy < 5 else 0) - (0.5 if abs(dx + dy - 5) < 0.6 else 0)
                c = tone('plank' if dx + dy >= 5 else 'thatch', t, x, y)
            elif kind == 'terracotta':
                t = 2.2 + (hp(x // 8, y // 8, 63) - 0.5) * 0.9 - (1.3 if (x % 8 == 0 or y % 8 == 0) else 0) + (0.4 if (x % 8 == 1 or y % 8 == 1) else 0)
                c = tone('tile' if (x % 8 and y % 8) else 'sand', t, x, y)
            elif kind == 'bw':
                a = ((x // 8) + (y // 8)) % 2
                c = tone('white' if a else 'dark', (2.8 if a else 2.2) - (0.6 if (x % 8 == 7 or y % 8 == 7) else 0), x, y)
            elif kind == 'mosaic':
                k = (x // 2 + (y // 2) * 3 + int(hp(x // 2, y // 2, 64) * 3)) % 5
                c = tone(('teal', 'cream', 'blue', 'cream', 'sand')[k], 2.0 + (0.6 if (x % 2 == 0 and y % 2 == 0) else 0) - (0.5 if (x % 2 and y % 2) else 0), x, y)
            elif kind == 'hex':
                yy = y % 8
                xx = (x + (4 if (y // 8) % 2 else 0)) % 8
                edge = yy == 0 or (xx == 0 and 2 <= yy <= 6) or (yy in (1, 7) and xx in (1, 7))
                c = tone('cream' if not edge else 'cobble', 2.6 - (1.4 if edge else 0) + (hp(x // 8, y // 8, 65) - 0.5) * 0.4, x, y)
            elif kind == 'flag':                                  # big uneven flagstones
                gx = x + int(2 * math.sin(y / 2.6))
                edge = gx % 11 == 0 or (y + (gx // 11) * 5) % 9 == 0
                c = tone('rock' if not edge else 'dark', (2.4 + (hp(gx // 11, (y + (gx // 11) * 5) // 9, 66) - 0.5) * 1.0) if not edge else 2.2, x, y)
            elif kind == 'slate':
                edge = y % 8 == 0 or (x + (y // 8) * 6) % 12 == 0
                c = tone('slate', 2.3 - (1.2 if edge else 0) + (0.5 if hp(x, y // 2, 67) > 0.9 else 0), x, y)
            elif kind.startswith('carpet_'):
                ramp = {'carpet_purple': 'purple', 'carpet_pink': 'pink', 'carpet_ochre': 'thatch', 'carpet_gray': 'cobble', 'carpet_teal': 'jungle'}[kind]
                pat = {'carpet_purple': (x % 8 in (0, 1)) != (y % 8 in (0, 1)), 'carpet_pink': (x % 4 == 0 and y % 4 == 0) or (x % 4 == 2 and y % 4 == 2),
                       'carpet_ochre': (x + y) % 6 == 0, 'carpet_gray': hp(x, y, 68) > 0.7, 'carpet_teal': abs((x % 8) - 3.5) + abs((y % 8) - 3.5) < 1.6}[kind]
                c = tone(ramp, 1.9 + (0.7 if pat else 0), x, y)
            elif kind == 'concrete':
                t = 2.2 + (sp(x, y, 1, 69) - 0.5) * 0.8 - (1.0 if x == 0 or y == 0 else 0)
                c = tone('plaza', t - 0.6, x, y)
            elif kind == 'clay':
                t = 2.0 + (sp(x, y, 2, 70) - 0.5) * 1.2 - (0.6 if hp(x, y, 71) > 0.94 else 0)
                c = tone('dirt', t, x, y)
            elif kind == 'cobble':
                cx_, cy_ = (x + (3 if (y // 5) % 2 else 0)) % 6, y % 5
                edge = cx_ == 0 or cy_ == 0
                c = tone('cobble', (2.3 + (hp((x + (3 if (y // 5) % 2 else 0)) // 6, y // 5, 72) - 0.5) * 1.2 + (0.5 if cx_ == 1 and cy_ == 1 else 0)) if not edge else 0.7, x, y)
            elif kind in ('tile_blue', 'tile_green'):
                r2 = {'tile_blue': 'blue', 'tile_green': 'leaf'}[kind]
                dia = abs((x % 8) - 3.5) + abs((y % 8) - 3.5) < 2.2
                edge = x % 8 == 0 or y % 8 == 0
                c = tone(r2, 2.4, x, y) if dia else tone('white', 2.9 - (1.3 if edge else 0), x, y)
            else:                                                 # tatami: woven mats in a brick bond
                horiz = (y // 8) % 2 == 0
                edge = y % 8 == 0 or ((x + (0 if horiz else 8)) % 16 == 0)
                c = tone('grass' if not edge else 'pine', (2.6 - (0.4 if (x if horiz else y) % 2 else 0)) if not edge else 1.2, x, y)
            im.p(x, y, c)
    return im


# material -> (pattern, ramp of the field, second ramp)
WALLS2 = {
    'stripe_red': ('stripe', 'cream', 'red'), 'stripe_blue': ('stripe', 'white', 'blue'), 'stripe_green': ('stripe', 'cream', 'leaf'),
    'flower_pink': ('flower', 'cream', 'pink'), 'flower_yellow': ('flower', 'white', 'yellow'), 'diamond_teal': ('diamond', 'teal', 'white'), 'diamond_purple': ('diamond', 'purple', 'gold'),
    'wains_cream': ('wains', 'cream', 'wood'), 'wains_blue': ('wains', 'blue', 'plank'), 'wains_green': ('wains', 'leaf', 'wood'),
    'paint_pink': ('paint', 'pink', None), 'paint_blue': ('paint', 'sea', None), 'paint_green': ('paint', 'grass', None), 'paint_yellow': ('paint', 'yellow', None), 'paint_gray': ('paint', 'plaza', None),
    'limewash': ('limebrick', 'white', None), 'rubble': ('rubble', 'rock', None), 'tiled': ('tiled', 'white', 'blue'), 'timber': ('timber', 'wood', None), 'halftimber': ('half', 'cream', 'wood'),
    'tin': ('tin', 'slate', None),
}


def wall2(mat, part):
    pat, r1, r2 = WALLS2[mat]
    im = Img(T, T)
    for y in range(T):
        for x in range(T):
            Y = y + (0 if part == 'top' else T)
            ramp, t = r1, 2.5
            if pat == 'stripe':
                ramp, t = (r2, 2.3) if x % 8 in (2, 3, 4) else (r1, 2.6)
                if x % 8 == 6:
                    ramp, t = r2, 2.9
            elif pat == 'flower':
                fx, fy = (x + (4 if (Y // 8) % 2 else 0)) % 8, Y % 8
                d_ = abs(fx - 3) + abs(fy - 3)
                if d_ == 0:
                    ramp, t = 'yellow', 3.0
                elif d_ == 1:
                    ramp, t = r2, 2.6
                elif fx == 3 and fy in (5, 6):
                    ramp, t = 'leaf', 2.2
            elif pat == 'diamond':
                d_ = (abs((x % 8) - 3.5) + abs((Y % 8) - 3.5))
                if abs(d_ - 3.5) < 0.6:
                    ramp, t = r2, 2.6
                else:
                    t = 2.1 + (0.5 if d_ < 1.2 else 0)
            elif pat == 'wains':
                if part == 'base' and y >= 2:
                    ramp = r2
                    t = 2.3 - (1.0 if x % 8 == 0 or y == 2 else 0) + (0.5 if x % 8 == 1 else 0) - (0.4 if 5 <= y <= 10 and x % 8 in (2, 6) else 0) + (0.3 if 5 <= y <= 10 and 3 <= x % 8 <= 5 else 0)
                elif part == 'base':
                    ramp, t = r2, 2.9 if y == 0 else 1.2
                else:
                    t = 2.5 - (0.3 if hp(x // 3, y // 2, 73) > 0.85 else 0)
            elif pat == 'paint':
                t = 2.4 - (0.3 if hp(x // 3, y // 2, 74) > 0.85 else 0) + (0.3 if part == 'top' and y in (8, 9) else 0)
            elif pat == 'limebrick':
                t = 2.9 - (0.7 if (Y % 4 == 0 or (x + (Y // 4) * 4) % 8 == 0) else 0)
            elif pat == 'rubble':
                gx = x + int(1.5 * math.sin(Y / 2.0))
                edge = (Y + (gx // 7) * 3) % 6 == 0 or gx % 7 == 0
                t = 0.8 if edge else 2.1 + (hp(gx // 7, (Y + (gx // 7) * 3) // 6, 75) - 0.5) * 1.3
            elif pat == 'tiled':
                if part == 'base' or y >= 8:
                    edge = x % 4 == 0 or Y % 4 == 0
                    t = 1.9 if edge else 3.0
                    if Y in (9, 10) and not edge:
                        ramp, t = r2, 2.4
                else:
                    ramp, t = 'cream', 2.6
            elif pat == 'timber':
                t = 2.2 - (1.1 if Y % 5 == 0 else 0) + (0.4 if Y % 5 == 1 else 0) - (0.5 if (x + (Y // 5) * 6) % 16 == 0 else 0)
            elif pat == 'half':
                beam = x % 16 in (0, 1) or Y in (5, 6) or (part == 'top' and abs((x % 16) - (y - 4)) < 1.2 and y > 6)
                ramp, t = (r2, 1.6) if beam else (r1, 2.7 - (0.3 if hp(x // 3, y // 2, 76) > 0.85 else 0))
            elif pat == 'tin':
                t = 2.0 + 0.9 * math.sin(x * math.pi / 2.0) - (0.6 if Y % 16 == 0 else 0)
                if hp(x // 2, Y // 3, 77) > 0.92:
                    ramp, t = 'brick', 1.6
            if part == 'top' and y < 5:
                t -= 1.4 if y < 3 else (0.7 if (x + y) % 2 == 0 else 0)
            c = tone(ramp, t, x, y)
            if part == 'base' and y >= 12 and pat not in ('wains',):
                c = tone('wood' if pat != 'tiled' else 'slate', 2.4 if y == 12 else (1.2 if y < 15 else 0.4), x, y)
            im.p(x, y, c)
    return im


_wall_tile1 = wall_tile


def wall_tile(mat, part):                                     # the door tiles and the room builder ask here for any material
    return wall2(mat, part) if mat in WALLS2 and part in ('top', 'base') else _wall_tile1(mat, part)


def lava_edge(mask):
    """Lava against rock: the rock reaches in from the sides named in the mask (1 N, 2 E, 4 S, 8 W) with an uneven, glowing lip."""
    im = lava(0)
    for y in range(T):
        for x in range(T):
            d = 99
            n_ = int(3 * hp(x // 2, y // 2, 78))
            if mask & 1:
                d = min(d, y - n_)
            if mask & 2:
                d = min(d, (T - 1 - x) - n_)
            if mask & 4:
                d = min(d, (T - 1 - y) - n_)
            if mask & 8:
                d = min(d, x - n_)
            if d < 4:
                im.p(x, y, tone('rock', 1.6 + (hp(x // 3, y // 3, 79) - 0.5) * 1.2, x, y))
            elif d < 5:
                im.p(x, y, RAMP['dark'][1])
            elif d < 6 and (x + y) % 2 == 0:
                im.p(x, y, RAMP['lava'][0])
    return im


_N0 = len(DECO_SPEC)
DECO_SPEC += [('f_' + k, (lambda k=k: floor2(k))) for k in FLOORS2]
DECO_SPEC += [(n + suf, shaded(fn, tp, lf)) for n, fn in list(DECO_SPEC[_N0:]) for suf, tp, lf in (('_s', 1, 0), ('_l', 0, 1), ('_sl', 1, 1))]
DECO_SPEC += [('w_%s_%s' % (m, part), (lambda m=m, part=part: wall2(m, part))) for m in WALLS2 for part in ('top', 'base')]
DECO_SPEC += [('w_%s_door_%s' % (m, part), (lambda m=m, part=part: wall_door(m, part))) for m in WALLS2 for part in ('top', 'base')]
DECO_SPEC += [('lava_e%d' % m, (lambda m=m: lava_edge(m))) for m in range(1, 16)]


import w4_tiles                                                # the pavings of the port's districts: appended, so no older tile moves
DECO_SPEC += w4_tiles.SPEC
DECO_SPEC += [('stairs_f%s%s' % (h_, v_), (lambda h_=h_, v_=v_: stairs_flight(h_, v_))) for v_ in 'tmbo' for h_ in 'lmrs'] + [('stfoot', stairs_foot)]   # the flights of the ridges (round 6): numbered last
DECO_SPEC += w4_tiles.SPEC2                                   # round 7: steps through the retaining walls, wall ends - appended, so no older tile moves


def build():
    """Returns (image, meta). Row layout: deep x3 frames, sea x3 frames, then one row per other terrain, then deco."""
    rows = []
    for name in ('deep', 'sea'):
        for f in range(FRAMES):
            rows.append((name, f))
    for name in TERRAINS[2:]:
        rows.append((name, 0))
    deco_rows = (len(DECO_SPEC) + COLS - 1) // COLS
    sheet = Img(COLS * T, (len(rows) + deco_rows) * T)
    row_of = {}
    for r, (name, f) in enumerate(rows):
        row_of.setdefault(name, []).append(r)
        for m in range(1, 16):
            sheet.paste(make_tile(name, m, f), m * T, r * T)
        for v in range(4):
            sheet.paste(make_tile(name, 15, f, (v % 2) * T, (v // 2) * T), (16 + v) * T, r * T)
    deco = {}
    for i, (name, fn) in enumerate(DECO_SPEC):
        cx, cy = i % COLS, len(rows) + i // COLS
        sheet.paste(fn(), cx * T, cy * T)
        deco[name] = cy * COLS + cx
    return sheet, {'tile': T, 'cols': COLS, 'terrains': TERRAINS, 'rows': row_of, 'frames': FRAMES, 'deco': deco}


if __name__ == '__main__':
    import json, sys
    sheet, meta = build()
    sheet.im.save(sys.argv[1] if len(sys.argv) > 1 else 'chipset_ground.png')
    print(json.dumps(meta))
