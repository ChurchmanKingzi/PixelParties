# -*- coding: utf-8 -*-
"""Pavings and built ground of the port's quarters, as single ground tiles (appended to tiles.DECO_SPEC, so every
older tile keeps its number): setts, fan cobbles, flagstones and their bands and rosette, brick herringbone,
concrete slabs, ballast with rails, boards running north-south, a slipway, garden soil, quay stones, and the
masonry retaining walls and steps of the terraces.

Each paving comes in the four variants of a 2 x 2 tile repeat (name + '00', '10', '01', '11'); `at(name, x, y)`
gives the variant for a cell.

How they are drawn: every paving is first laid out as a map of stones (a region id per pixel, wrapping at the
32 px repeat, so the tiles stay seamless); `_joint` cuts a 1 px joint on the right and lower side of every stone,
and `_shade` lights each stone from the top left (lit upper/left rim, shaded lower/right rim, a dithered slope
across the face), with a tone of its own per stone. Cracks, moss in old joints, knots and grain, rust and worn
paint are laid over that. Colours are ramp tones only (pal.RAMP), contrasts stay low: the ground is backdrop.

    python3 w4_tiles.py out.png        contact sheet"""
import math
import random
from pal import T, RAMP, vnoise, Img

_h, _s = vnoise(23)
P = 32


def hp(x, y, k=0):
    return _h((x % P) + k * 97, (y % P) + k * 131)


def rnd(k, *a):
    """A stable 0..1 hash of any integers (ids of stones, boards ...)."""
    n = (k * 7919 + 12345) & 0xffffffff
    for v in a:
        n = (n * 1000003 + int(v) * 2654435761 + 97) & 0xffffffff
        n ^= n >> 15
    return _h(n & 0xffff, (n >> 16) & 0xffff)


def pn(x, y, k=0, N=P):
    """Smooth noise 0..1 that repeats every N px (a few waves with whole periods): for patches and damp."""
    v = 0.0
    for i in range(5):
        fx = int(rnd(k, i, 1) * 3) - 1 if i < 3 else int(rnd(k, i, 1) * 5) - 2
        fy = int(rnd(k, i, 2) * 3) + (0 if i < 3 else 1)
        if fx == 0 and fy == 0:
            fy = 1
        ph = rnd(k, i, 3) * 2 * math.pi
        v += math.sin(2 * math.pi * (fx * x + fy * y) / N + ph) / (1 + i * 0.6)
    return 0.5 + v / 5.0


def _patch(add, N, k, thr, amt, where=None):
    """Weathered patches: inside a soft blob the tone shifts by amt (dithered rim, solid core)."""
    for y in range(N):
        for x in range(N):
            if where and not where(x, y):
                continue
            v = pn(x, y, k, N)
            if v > thr + 0.08:
                add[(x, y)] = add.get((x, y), 0) + amt
            elif v > thr:
                add[(x, y)] = add.get((x, y), 0) + amt * 0.5


def R(*parts):
    """A ramp spliced from tones of pal.RAMP: R('plaza', ('white', 3)) = the plaza ramp with one lighter step."""
    out = []
    for p in parts:
        if isinstance(p, str):
            out += RAMP[p]
        else:
            name, i = p
            out.append(RAMP[name][i])
    return out


def tn(ramp, t, x=0, y=0):
    """Like pal.tone, for a ramp name or a spliced list: fractional tones get the house 2 x 2 checker."""
    r = RAMP[ramp] if isinstance(ramp, str) else ramp
    t = max(0.0, min(len(r) - 1, t))
    i = int(t)
    f = t - i
    if i >= len(r) - 1:
        return r[-1]
    if f < 0.4:
        return r[i]
    if f > 0.6:
        return r[i + 1]
    return r[i + 1] if (x + y) % 2 == 0 else r[i]


def tone(ramp, t, x=0, y=0):
    return tn(ramp, t, x, y)


def _tile(fn, ox=0, oy=0):
    im = Img(T, T)
    for y in range(T):
        for x in range(T):
            im.p(x, y, fn(x + ox, y + oy))
    return im


# ── the stone machinery ─────────────────────────────────────────────────────────────────────────────────────────
def _grid(N, fn):
    return [[fn(x, y) for x in range(N)] for y in range(N)]


def _joint(reg, N, soft=False):
    """Region map -> stone map: a pixel whose right, lower or lower-right neighbour lies in another region becomes
    joint (None). Regions given as None stay joint/background (soft: and do not cut a joint of their own)."""
    lab = [[None] * N for _ in range(N)]
    for y in range(N):
        for x in range(N):
            r = reg[y][x]
            if r is None:
                continue
            nb = (reg[y][(x + 1) % N], reg[(y + 1) % N][x], reg[(y + 1) % N][(x + 1) % N])
            if any(v != r and not (soft and v is None) for v in nb):
                continue
            lab[y][x] = r
    return lab


def _runs(lab, N, x, y):
    r = lab[y][x]
    out = []
    for dx, dy in ((0, -1), (0, 1), (-1, 0), (1, 0)):
        k = 0
        while k < 8 and lab[(y + dy * (k + 1)) % N][(x + dx * (k + 1)) % N] == r:
            k += 1
        out.append(k)
    return out                                              # up, down, left, right


def _shade(lab, N, info, joint, add=None):
    """Colours of a stone map. info(id) -> dict(ramp, t, hi, sh, g, round); joint(x, y) -> colour;
    add: {(x, y): tone offset} (cracks, wear ...)."""
    out = [[None] * N for _ in range(N)]
    memo = {}
    for y in range(N):
        for x in range(N):
            r = lab[y][x]
            if r is None:
                out[y][x] = joint(x, y)
                continue
            if r not in memo:
                memo[r] = info(r)
            I = memo[r]
            du, dd, dl, dr = _runs(lab, N, x, y)
            t = I['t']
            g = I.get('g', 0.0)
            if g and du + dd >= 4 and dl + dr >= 4:          # a soft diagonal slope across bigger stones
                t += g * ((dd - du) / (du + dd) + (dr - dl) / (dl + dr)) / 2
            hi, sh, side = I.get('hi', 1.0), I.get('sh', 1.0), I.get('side', 1.0)
            tall = du + dd + 1
            if I.get('round') and dd == 0 and dr == 0 and tall >= 2 and dl + dr >= 1:
                out[y][x] = joint(x, y)
                continue
            if du == 0:                                     # lit upper rim, a dithered band below it
                t += hi
            elif du == 1 and tall >= 4 and I.get('band', False):
                t += hi * 0.5
            if dl == 0 and du > 0:                          # lit left side
                t += hi * side
            if dd == 0:                                     # shaded lower rim
                t -= sh
            elif dd == 1 and tall >= 6 and I.get('band', False):
                t -= sh * 0.5
            if dr == 0 and dd > 0:                          # shaded right side
                t -= sh * side
            if I.get('round') and du == 0 and dl == 0:
                t -= hi * 0.5
            if add:
                t += add.get((x, y), 0.0)
            out[y][x] = tn(I['ramp'], t, x, y)
    return out


def _moss(x, y, k, amount, N=P, dens=0.65):
    """Moss / grass in a joint: patchy (8 px cells), never a single stray pixel field. None = bare joint."""
    cell = rnd(k, (x // 8) % (N // 8), (y // 8) % (N // 8))
    if cell > amount:
        return None
    n = rnd(k + 1, x % N, y % N)
    if n < 1 - dens:
        return None
    n = (n - (1 - dens)) / dens
    return RAMP['jungle'][2] if n > 0.88 else RAMP['grass'][0] if n > 0.7 else RAMP['pine'][2] if n > 0.5 else RAMP['jungle'][1]


def _crack(lab, N, sid, rng, add, depth=1.1, length=None):
    """A thin crack wandering across stone `sid` (tone offset in `add`)."""
    pts = [(x, y) for y in range(N) for x in range(N) if lab[y][x] == sid]
    inner = [(x, y) for x, y in pts if all(lab[(y + dy) % N][(x + dx) % N] == sid for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    if not inner:
        return
    x, y = rng.choice(inner)
    dx = rng.choice((-1, 1))
    n = length or rng.randint(3, 6)
    for i in range(n):
        if lab[y % N][x % N] != sid:
            break
        add[(x % N, y % N)] = add.get((x % N, y % N), 0) - depth
        if rng.random() < 0.55:
            x += dx
        else:
            y += 1
        if rng.random() < 0.2:
            dx = -dx


GREY = R(('rock', 2), 'cobble')                                  # setts, quay, band: body index 3
GREY_W = R(('rock', 2), ('cobble', 0), ('cobble', 1), ('plaza', 0), ('plaza', 1))   # a warmer, beige-grey stone
CR = R(('plaza', 0), 'cream')                                    # light masonry: body index 3
CR_G = R(('plaza', 0), ('plaza', 0), 'plaza')                     # greyer stones
CR_S = R(('plaza', 0), 'sand')                                   # yellower stones


def pick(v, *opts):
    """opts: (weight, value) ...; v in 0..1."""
    tot = sum(w for w, _ in opts)
    a = 0.0
    for w, val in opts:
        a += w / tot
        if v <= a:
            return val
    return opts[-1][1]


_CACHE = {}


def _cached(key, build):
    if key not in _CACHE:
        _CACHE[key] = build()
    return _CACHE[key]


def _sample(key, build, N):
    def f(x, y):
        return _cached(key, build)[y % N][x % N]
    return f


# ── setts: small squared stones in rows of mixed widths, geometry repeating every 16 px ──────────────────────────
_SETT_W = ((4, 4, 5, 3), (5, 3, 4, 4), (3, 5, 4, 4), (4, 4, 3, 5))
_SETT_O = (0, 2, 1, 3)


def _sett_reg(x, y):
    r = y // 4
    o = _SETT_O[r % 4]
    xx = x + o
    m = xx % 16
    k, c = 0, 0
    for w in _SETT_W[r % 4]:
        if m < c + w:
            break
        c += w
        k += 1
    return (r % 8, k, (xx // 16) % 2)


def _sett():
    N = P
    lab = _joint(_grid(N, _sett_reg), N)
    rng = random.Random(41)
    add = {}
    ids = sorted(set(v for row in lab for v in row if v is not None))
    for sid in ids:
        if rng.random() < 0.06:
            _crack(lab, N, sid, rng, add, 0.9, 2)

    def info(r):
        ramp, t = pick(rnd(1, *r), (6, (GREY, 3)), (1.5, (GREY, 2)), (1.5, (GREY_W, 3)))
        return {'ramp': ramp, 't': t, 'round': True}

    def joint(x, y):
        return _moss(x, y, 3, 0.3, dens=0.14) or RAMP['cobble'][0]
    return _shade(lab, N, info, joint, add)


sett = _sample('sett', _sett, P)


# ── fan cobbles: arcs of small stones in scales 16 px wide ───────────────────────────────────────────────────────
def _fan_reg(x, y):
    """Scales 32 px wide (one per 2 x 2 tiles, offset rows), each laid in rings of small stones."""
    X, Y = x % 32, y % 32
    best = None
    for cx, cy in ((16, 32), (-16, 32), (48, 32), (0, 16), (32, 16), (16, 0), (0, 48), (32, 48), (16, 64)):
        dx, dy = X - cx + 0.5, Y - cy + 0.5
        if dy > 0:
            continue
        r = math.hypot(dx, dy)
        if r < 22.8 and (best is None or cy < best[1] or (cy == best[1] and r < best[0])):
            best = (r, cy, math.atan2(dx, -dy), cx)
    if best is None:
        return (99, 0, 0, 0)
    r, cy, a, cx = best
    PIT = 4.5
    ring = min(4, int(r / PIT))
    if r - ring * PIT < 1.0 and ring:
        return None                                         # joint between rings
    rm = (ring + 0.5) * PIT
    n = max(2, int(rm * math.pi / 5.0 + 0.5)) if ring else 1
    f = (a + math.pi / 2) / math.pi * n + (0.5 if ring % 2 else 0)
    if ring and (f % 1.0) * (math.pi * r / n) < 0.95:
        return None                                         # joint between the stones of a ring
    return (cx % 32, cy % 32, ring, int(f))


FAN = R(('cobble', 1), 'plaza')
FAN_C = R(('cobble', 1), 'cream')


def _fan():
    N = P
    lab = _joint(_grid(N, _fan_reg), N, soft=True)

    def info(r):
        v = rnd(2, *r)
        ramp, t = pick(v, (6, (FAN, 3)), (1.5, (FAN, 2)), (2, (FAN_C, 3)))
        if r[2] == 4:
            ramp, t = (FAN, 2) if v < 0.75 else (FAN_C, 2)     # the outer row of each fan a shade darker: the arcs show
        return {'ramp': ramp, 't': t, 'round': True}

    def joint(x, y):
        return _moss(x, y, 5, 0.25, dens=0.12) or FAN[0]
    return _shade(lab, N, info, joint)


fan = _sample('fan', _fan, P)


# ── flagstones, one to a tile (a few split in two), light, dark, dark band stones, a diamond inlay ────────────────
FLAG_RAMP = {'a': R('plaza', ('white', 3)), 'b': R(('cobble', 2), 'plaza'), 'band': R(('rock', 2), 'cobble')}
FLAG_ALT = {'a': R(('plaza', 0), ('cream', 1), ('cream', 2), ('cream', 3), ('white', 3)),
            'b': R(('cobble', 2), ('cream', 0), ('cream', 1), ('cream', 2), ('cream', 3)), 'band': GREY_W}


def _flag_reg(kind):
    def f(x, y):
        X, Y = x % 16, y % 16
        q = ((x // 16) % 2, (y // 16) % 2)
        if kind == 'a' and q == (0, 1):
            return q + (Y // 8,)
        if kind == 'b' and q == (1, 1):
            return q + (X // 8,)
        if kind == 'band' and q == (1, 0):
            return q + (Y // 8,)
        return q + (0,)
    return f


def _flag(kind):
    N = P
    lab = _joint(_grid(N, _flag_reg(kind)), N)
    rng = random.Random({'a': 7, 'b': 8, 'band': 9}[kind])
    add = {}
    ids = sorted(set(v for row in lab for v in row if v is not None))
    for sid in ids:
        if rng.random() < 0.35:
            _crack(lab, N, sid, rng, add, 1.0)
    for y in range(N):
        for x in range(N):
            X, Y = x % 16, y % 16
            if lab[y][x] is None:
                continue
            d = math.hypot(X - 7.5, Y - 7.5)                # worn smooth in the middle: a dithered lighter heart
            if rnd(11, x, y) > 0.975:                       # the odd fossil / pit
                add[(x, y)] = add.get((x, y), 0) - 1.0
    _patch(add, N, {'a': 46, 'b': 47, 'band': 48}[kind], 0.62, -0.5, lambda x, y: lab[y][x] is not None)   # weathering
    base = {'a': 3, 'b': 2, 'band': 2}[kind]

    def info(r):
        v = rnd(12, *r)
        return {'ramp': FLAG_ALT[kind] if v > 0.7 else FLAG_RAMP[kind], 't': base}

    def joint(x, y):
        if kind == 'band':
            return _moss(x, y, 13, 0.12) or FLAG_RAMP[kind][0]
        return FLAG_RAMP[kind][0]
    g = _shade(lab, N, info, joint, add)
    if kind != 'band':                                      # a chipped corner here and there
        for (cx, cy) in ((15, 31), (16, 0)):
            if kind == 'a':
                g[cy][cx] = FLAG_RAMP[kind][0]
    return g


def flag(kind):
    if kind == 'd':
        return _sample('flag_d', _flag_d, 16)
    return _sample('flag_' + kind, lambda: _flag(kind), P)


def _flag_d():
    """A light flagstone with a terracotta diamond inlaid, its facets lit from the top left."""
    base = _cached('flag_a', lambda: _flag('a'))
    TR = R('tile')
    out = [[base[y][x] for x in range(16)] for y in range(16)]
    for y in range(16):
        for x in range(16):
            dx, dy = x - 7.5, y - 7.5
            m = abs(dx) + abs(dy)
            if m < 6:
                if m >= 5:
                    out[y][x] = TR[0]                       # the joint round the inlay
                    continue
                if m < 1.5:
                    out[y][x] = FLAG_RAMP['a'][2 if dx + dy > 0 else 3]
                    continue
                if m < 2.5:
                    out[y][x] = TR[0]
                    continue
                lit = (dx < 0) + (dy < 0)                   # facets towards the light are lighter
                t = (1.2, 2.0, 2.9)[lit]
                if m >= 4:
                    t += 0.4 if (dx < 0 or dy < 0) and lit == 2 else -0.4 if lit == 0 else 0
                out[y][x] = tn(TR, t, x, y)
    return out


# ── compass rose over 4 x 4 tiles (64 px), centre at (32, 32) of its own space ──────────────────────────────────
def _rose():
    N = 64
    LA = FLAG_RAMP['a']

    def reg(x, y):
        dx, dy = x - 31.5, y - 31.5
        r = math.hypot(dx, dy)
        if r > 30.4:
            return (0, x // 16, y // 16)
        if r > 26.6:
            a = math.atan2(dy, dx)
            return (1, int((a + math.pi) / (2 * math.pi) * 28) % 28, 0)
        if r > 13.6:
            return (2, 0, 0)
        if r > 11.4:
            a = math.atan2(dy, dx)
            return (3, int((a + math.pi) / (2 * math.pi) * 16) % 16, 0)
        return (4, 0, 0)
    lab = _joint(_grid(N, reg), N)
    add = {}
    for y in range(N):
        for x in range(N):
            d = math.hypot(x - 31.5, y - 31.5)
            if 14 < d < 26 and rnd(31, x, y) > 0.975:
                add[(x, y)] = -0.7

    def info(r):
        if r[0] == 0:
            return {'ramp': FLAG_ALT['a'] if rnd(32, *r) > 0.7 else LA, 't': 3}
        if r[0] in (1, 3):
            return {'ramp': GREY_W if rnd(33, *r) > 0.8 else GREY, 't': 3 if r[0] == 1 else 2, 'round': r[0] == 1}
        if r[0] == 2:
            return {'ramp': LA, 't': 3}
        return {'ramp': FLAG_RAMP['b'], 't': 3}
    g = _shade(lab, N, info, lambda x, y: LA[0] if math.hypot(x - 31.5, y - 31.5) > 30 else FLAG_RAMP['band'][0], add)
    # the points: four long (terracotta) and four short (grey), each split along its axis into a lit and a shaded half
    TR, GR = R('tile'), R(('rock', 2), 'cobble')
    light = math.atan2(-1, -1)
    for y in range(N):
        for x in range(N):
            dx, dy = x - 31.5, y - 31.5
            r = math.hypot(dx, dy)
            if r > 26.5:
                continue
            a = math.atan2(dy, dx)
            best = None
            for k in range(8):
                th = k * math.pi / 4
                main = k % 2 == 0
                reach = 25.5 if main else 17.5
                half = 6.5 if main else 4.6
                rel = math.atan2(math.sin(a - th), math.cos(a - th))
                along = r * math.cos(rel)
                side = r * math.sin(rel)
                if along <= 0:
                    continue
                wid = half * (1 - along / reach)
                if abs(side) <= wid and (best is None or main):
                    best = (k, side, wid - abs(side), main)
            if best is None:
                continue
            k, side, room, main = best
            th = k * math.pi / 4
            nrm = th + (math.pi / 2 if side > 0 else -math.pi / 2)
            lit = math.cos(nrm - light) > 0
            ramp = TR if main else GR
            if room < 0.75:
                c = ramp[0]
            else:
                t = 2.7 if lit else 1.3
                if abs(side) < 0.6:
                    t = 3.0 if lit else 1.0                 # the keel along the axis
                c = tn(ramp, t, x, y)
            g[y][x] = c
    # the boss: a brass stud, lit top left
    for y in range(N):
        for x in range(N):
            dx, dy = x - 31.5, y - 31.5
            r = math.hypot(dx, dy)
            if r < 3.3:
                c = RAMP['gold'][1] if dx + dy < 1.5 else RAMP['gold'][0]
                if r > 2.4 and dx + dy > 0:
                    c = RAMP['orange'][0]
                if -2.4 < dx < -0.4 and -2.4 < dy < -0.4 and dx + dy < -2.0:
                    c = RAMP['cream'][3]
                g[y][x] = c
    return g


rosette = _sample('rose', _rose, 64)


# ── brick paving in herringbone (2:1 bricks on a 4 px cell, the zigzag repeating every 16 px) ────────────────────
def _herr_reg(x, y):
    I, J = x // 4, y // 4
    m = (I + J) % 4
    if m == 0:
        a = (0, I, J)
    elif m == 1:
        a = (0, I - 1, J)
    elif m == 2:
        a = (1, I, J)
    else:
        a = (1, I, J - 1)
    return (a[0], a[1] % 8, a[2] % 8)


def _herring():
    N = P
    lab = _joint(_grid(N, _herr_reg), N)
    rng = random.Random(17)
    add = {}
    for sid in sorted(set(v for row in lab for v in row if v is not None)):
        if rng.random() < 0.12:
            _crack(lab, N, sid, rng, add, 0.8, 3)
    BR = R('brick', ('tile', 3))
    BT = R(('brick', 0), ('tile', 0), ('tile', 1), ('tile', 2), ('tile', 3))

    def info(r):
        ramp, t = pick(rnd(18, *r), (6, (BR, 2)), (0.8, (BT, 2)), (1.2, (BR, 1)))   # some more orange, some over-fired
        return {'ramp': ramp, 't': t}

    def joint(x, y):
        return tn(R('dirt'), 0.4 if rnd(20, x, y) > 0.3 else 1.0, x, y)
    return _shade(lab, N, info, joint, add)


herring = _sample('herring', _herring, P)


# ── concrete: one big slab per 2 x 2 tiles, aggregate, a crack, an oil stain ────────────────────────────────────
CONC = R(('rock', 2), 'cobble')


def _concrete():
    N = P
    lab = _joint(_grid(N, lambda x, y: 0), N)
    add = {}
    for y in range(N):
        for x in range(N):
            n = rnd(40, x, y)
            if n > 0.96:
                add[(x, y)] = -1.0                          # dark aggregate
            elif n < 0.025:
                add[(x, y)] = 1.0                           # pale grit
            o = math.hypot((x - 22.5) / 1.3, y - 23.5)
            if o < 3.6:
                add[(x, y)] = add.get((x, y), 0) - (1.0 if o < 1.8 else 0.5)
    _patch(add, N, 44, 0.66, -1.0)                          # damp, darker patches
    _patch(add, N, 45, 0.74, 0.5)                           # and a few sun-bleached ones
    # the crack: a jagged line with a little branch
    x, y = 7, 5
    rng = random.Random(3)
    while y < 19:
        add[(x, y)] = -1.0
        if rng.random() < 0.45:
            x += 1
            add[(x, y)] = -1.0
        y += 1
        if y == 13:
            bx, by = x, y
    for i in range(3):
        bx -= 1
        by += i % 2
        add[(bx, by)] = -1.0

    def info(r):
        return {'ramp': CONC, 't': 3}
    return _shade(lab, N, info, lambda x, y: CONC[0], add)


concrete = _sample('conc', _concrete, P)


# ── ballast: packed pebbles, each lit on its upper left ─────────────────────────────────────────────────────────
def _ballast_lab():
    N = P
    reg = [[None] * N for _ in range(N)]
    rng = random.Random(5)
    sid = 0
    for _ in range(1400):
        w, h = rng.choice(((2, 2), (3, 2), (2, 3), (3, 3), (3, 3), (4, 3), (3, 4)))
        x0, y0 = rng.randrange(N), rng.randrange(N)
        cells = [((x0 + i) % N, (y0 + j) % N) for j in range(h) for i in range(w)
                 if not (w >= 3 and h >= 3 and (i, j) in ((0, 0), (w - 1, h - 1)))]
        ring = [((x0 + i) % N, (y0 + j) % N) for j in range(-1, h + 1) for i in range(-1, w + 1)]
        if any(reg[cy][cx] is not None for cx, cy in ring):
            continue
        for cx, cy in cells:
            reg[cy][cx] = sid
        sid += 1
    return reg


def _ballast():
    N = P
    lab = _ballast_lab()

    def info(r):
        v = rnd(50, r)
        ramp, t = pick(v, (5, (GREY, 2)), (2, (GREY, 3)), (2, (GREY_W, 2)), (1, (R('rock'), 2)))
        return {'ramp': ramp, 't': t}

    def joint(x, y):
        return RAMP['rock'][1] if rnd(52, x, y) < 0.75 else RAMP['rock'][0]
    return _shade(lab, N, info, joint)


ballast = _sample('ballast', _ballast, P)


# ── track: sleepers on ballast, two rails with tie plates; a little rust ────────────────────────────────────────
def _rail(vert):
    N = P
    bal = _cached('ballast', _ballast)
    WD = R('wood', ('plank', 3))

    def reg(x, y):
        a, b = (x % 16, y) if vert else (y % 16, x)
        if 1 <= a <= 14 and b % 8 in (1, 2, 3, 4):        # sleeper, 3 px wide + its joint
            return (b // 8,)
        return None
    raw = _grid(N, reg)
    lab = _joint(raw, N)
    add = {}
    for y in range(N):
        for x in range(N):
            if lab[y][x] is not None:
                a, b = (x % 16, y) if vert else (y % 16, x)
                if rnd(60, a // 3, b // 8) > 0.6 and b % 8 == 2 and 2 < a < 13:
                    add[(x, y)] = -1.0                      # grain along the sleeper
                if (a, b % 8) in ((7, 3), (8, 2)) and rnd(61, b // 8) > 0.5:
                    add[(x, y)] = -1.0                      # a split

    def info(r):
        return {'ramp': WD, 't': 2}

    def joint(x, y):
        a, b = (x % 16, y) if vert else (y % 16, x)
        if raw[y][x] is not None or (1 <= a <= 14 and b % 8 == 0):
            return RAMP['dark'][1] if rnd(63, x, y) < 0.5 else RAMP['rock'][0]   # shadow of the sleeper
        return bal[y][x]
    g = _shade(lab, N, info, joint, add)
    for y in range(N):
        for x in range(N):
            a, b = (x % 16, y) if vert else (y % 16, x)
            on = raw[y][x] is not None
            for c0 in (3, 11):
                k = a - c0
                if k == 0:
                    g[y][x] = RAMP['white'][2] if rnd(64, x, y) > 0.12 else RAMP['white'][1]   # polished head
                elif k == 1:
                    g[y][x] = RAMP['white'][0]
                elif k == 2:                                # web in shade, rust along it
                    g[y][x] = RAMP['orange'][0] if rnd(65, x, y) > 0.75 else RAMP['slate'][1]
                elif k == 3:
                    if on:
                        g[y][x] = RAMP['slate'][2] if b % 8 in (1, 2) else RAMP['slate'][0]
                    else:
                        g[y][x] = RAMP['dark'][1]           # the rail's shadow on the ballast
                elif k == -1 and on:                        # tie plate, a bolt on it
                    g[y][x] = RAMP['slate'][3] if b % 8 == 2 else RAMP['slate'][1]
                    if b % 8 == 3 and rnd(66, x, y) > 0.5:
                        g[y][x] = RAMP['tile'][0]
    return g


def rail(vert):
    return _sample('rail%d' % vert, lambda: _rail(vert), P)


# ── deck boards running north-south: grain, knots, staggered butt joints with nails ─────────────────────────────
_BOARDS = (5, 5, 6, 5, 6, 5)
PL = R(('wood', 0), 'plank')
PL_D = R(('wood', 0), ('plank', 0), ('dirt', 1), ('dirt', 2), ('dirt', 3))   # a paler, newer board


def _board_of(x):
    c = 0
    for k, w in enumerate(_BOARDS):
        if x < c + w:
            return k, x - c, w
        c += w
    return 0, 0, 5


def _boards():
    N = P
    ends = [(k * 11 + 5) % 32 for k in range(len(_BOARDS))]

    def reg(x, y):
        k, u, w = _board_of(x)
        return (k, 1 if (y - ends[k]) % 32 < 16 + (k % 3) * 3 else 2) if k % 2 else (k, 0)
    lab = _joint(_grid(N, reg), N)
    add = {}
    knots = []
    for k, w in enumerate(_BOARDS):
        c = sum(_BOARDS[:k])
        gx = c + 1 + int(rnd(70, k) * (w - 3))
        y = 0
        while y < N:                                        # one wandering grain line per board
            if 0 <= gx - c < w - 1:
                add[(gx, y)] = add.get((gx, y), 0) - 1.0
            y += 1
            if rnd(71, k, y) > 0.82:
                gx += 1 if gx - c < 2 else -1
        if rnd(72, k) > 0.45:
            ky = int(rnd(73, k) * 28) + 2
            kx = c + 1 + int(rnd(74, k) * (w - 3))
            knots.append((kx, ky))
    for kx, ky in knots:                                    # knot: a dark eye with a pale rim above it
        add[(kx, ky)] = -1.6
        add[(kx, ky + 1)] = -1.2
        add[(kx, (ky - 1) % N)] = add.get((kx, (ky - 1) % N), 0) + 0.6
        add[(kx + 1, ky + 1)] = add.get((kx + 1, ky + 1), 0) - 0.5

    def info(r):
        v = rnd(75, *r)
        ramp, t = pick(v, (6, (PL, 3)), (1.5, (PL_D, 3)), (1, (PL, 2)))
        return {'ramp': ramp, 't': t, 'side': 1.0, 'band': False}
    g = _shade(lab, N, info, lambda x, y: PL[0], add)
    # nails: a pair at each butt joint and at the board ends where the joists run (every 16 px)
    for y in range(N):
        for x in range(N):
            k, u, w = _board_of(x)
            if lab[y][x] is None:
                continue
            below = lab[(y + 1) % N][x]
            above = lab[(y - 1) % N][x]
            if u in (1, w - 3) and ((above is None and y % 32 != 0) or (y - 3) % 16 == 0):
                if lab[y][x] is not None and (above is None or (y - 3) % 16 == 0):
                    g[y][x] = RAMP['wood'][0]
                    g[(y - 1) % N][x] = g[(y - 1) % N][x] if above is None else tn(PL, 4, x, y)
    return g


boards_v = _sample('boards', _boards, P)


# ── the slipway: heavy baulks across, two greased ways running down to the water ────────────────────────────────
def _slip():
    N = P

    def reg(x, y):
        if y % 8 == 7:
            return None                                     # mud between the baulks
        return (y // 8, 0 if (x + (y // 8) * 11) % 32 < 19 else 1)
    raw = _grid(N, reg)
    lab = _joint(raw, N)
    add = {}
    for y in range(N):
        for x in range(N):
            if lab[y][x] is not None and y % 8 in (2, 3, 4) and rnd(80, x // 5, y) > 0.55:
                add[(x, y)] = -1.0                          # grain along the baulk
    WD = R('wood', ('plank', 3))
    BK = R(('wood', 0), 'plank')

    def info(r):
        return {'ramp': BK, 't': 2 if rnd(81, *r) < 0.7 else 3, 'band': False}

    def joint(x, y):
        if y % 8 == 6:
            return RAMP['wood'][0]                          # the baulk's lower edge
        return RAMP['dirt'][1] if rnd(84, x, y) < 0.6 else RAMP['dirt'][0]
    g = _shade(lab, N, info, joint, add)
    for y in range(N):
        for x in range(N):
            X = x % 16
            if X in (2, 10):
                g[y][x] = WD[3] if y % 8 != 7 else WD[2]    # the lit edge of the way
            elif X in (3, 11):
                g[y][x] = RAMP['rock'][3] if y % 8 == 2 else RAMP['rock'][1] if y % 8 == 3 else tn(WD, 2.0 if (y // 3) % 4 else 2.5, x, y)
            elif X in (4, 12):
                g[y][x] = RAMP['rock'][2] if rnd(82, x, y) > 0.85 else WD[1]   # greased, a glint here and there
            elif X in (5, 13):
                g[y][x] = RAMP['wood'][0] if raw[y][x] is not None else RAMP['dark'][1]   # the way's shadow
    return g


slip = _sample('slip', _slip, P)


# ── dug garden soil in wavy ridges, lumps and the odd pebble ────────────────────────────────────────────────────
_SOIL = (0.25, 1.5, 2.9, 2.5, 2.0, 1.5, 1.0, 0.55)


def _soil():
    N = P
    D = R('dirt')
    g = [[None] * N for _ in range(N)]
    for y in range(N):
        for x in range(N):
            w = 1 if math.sin((x + 3 * (y // 8)) * math.pi / 8) > 0.55 else 0
            Y = (y - w) % 8
            t = _SOIL[Y]
            if rnd(90, x // 2, y) > 0.8 and Y in (2, 3, 4):
                t -= 0.6
            g[y][x] = tn(D, t, x, y)
    rng = random.Random(91)
    for _ in range(14):                                      # clods: lit top, shaded bottom
        x, y = rng.randrange(N), rng.randrange(N)
        g[y][x] = D[3]
        g[y][(x + 1) % N] = D[2]
        g[(y + 1) % N][x] = D[1]
        g[(y + 1) % N][(x + 1) % N] = D[0]
    for _ in range(4):                                       # pebbles
        x, y = rng.randrange(N), rng.randrange(N)
        g[y][x] = RAMP['cobble'][3]
        g[(y + 1) % N][x] = RAMP['cobble'][1]
    return g


soil = _sample('soil', _soil, P)


# ── big dressed quay stones in running bond, weed and salt in the joints ─────────────────────────────────────────
def _quay():
    N = P

    def reg(x, y):
        r = y // 8
        xx = (x + (r % 2) * 8) % N
        return (r, xx // 16)
    lab = _joint(_grid(N, reg), N)
    rng = random.Random(23)
    add = {}
    for sid in sorted(set(v for row in lab for v in row if v is not None)):
        if rng.random() < 0.4:
            _crack(lab, N, sid, rng, add, 1.0, rng.randint(3, 5))
    for y in range(N):
        for x in range(N):
            if lab[y][x] is not None and rnd(24, x, y) > 0.96:
                add[(x, y)] = add.get((x, y), 0) - 1.0       # tool marks / pits
    _patch(add, N, 49, 0.6, -0.5, lambda x, y: lab[y][x] is not None)   # damp
    Q = GREY

    def info(r):
        ramp, t = pick(rnd(25, *r), (6, (GREY, 3)), (2, (GREY_W, 3)), (1.5, (GREY, 2)))
        return {'ramp': ramp, 't': t, 'round': True}

    def joint(x, y):
        return _moss(x, y, 26, 0.2) or Q[0]
    g = _shade(lab, N, info, joint, add)
    return g


quay = _sample('quay', _quay, P)


# ── hazard band: worn yellow/black paint on the concrete ────────────────────────────────────────────────────────
def _hazard():
    N = P
    base = _cached('conc', _concrete)
    Y = R('thatch')
    g = [[None] * N for _ in range(N)]
    for y in range(N):
        for x in range(N):
            c = base[y][x]
            yy = y % 16
            if yy < 5 or yy > 10:
                d = min(abs(yy - 2), abs(yy - 13))
                wear = rnd(100, x // 2, y // 2) * 0.6 + rnd(101, x, y) * 0.4
                if wear < 0.12 + (0.12 if d == 0 else 0):
                    g[y][x] = c                              # paint worn through
                    continue
                if ((x + y) // 4) % 2 == 0:
                    t = 3.0 if yy in (0, 11) else 2.4 if yy in (4, 15) else 2.7
                    if c in (CONC[0], CONC[1]):
                        t -= 1.0                             # crack and stain show through
                    g[y][x] = tn(Y, t, x, y)
                else:
                    g[y][x] = RAMP['slate'][0] if c not in (CONC[0],) else RAMP['dark'][1]
                continue
            g[y][x] = c
    return g


hazard = _sample('hazard', _hazard, P)


# ── gutters: a dished channel between two kerbs, cut into the setts ─────────────────────────────────────────────
def gutter(vert):
    def build():
        N = 16
        s = _cached('sett', _sett)
        g = [[s[y][x] for x in range(N)] for y in range(N)]
        C = R(('rock', 2), 'cobble')
        for y in range(N):
            for x in range(N):
                a, b = (x, y) if vert else (y, x)
                if a == 5:
                    g[y][x] = C[0]                           # joint against the setts
                elif a == 6:
                    g[y][x] = C[0] if b % 8 == 7 else tn(C, 4.0 if b % 8 == 0 else 3.6, x, y)   # lit kerb
                elif a == 7:
                    g[y][x] = RAMP['rock'][1] if b % 4 else RAMP['rock'][0]   # shaded inner wall
                elif a == 8:
                    g[y][x] = RAMP['slate'][1] if rnd(110, b // 3, 0) > 0.6 else tn(R('rock'), 2.0 if b % 4 else 1.0, x, y)
                elif a == 9:
                    g[y][x] = C[0] if (b + 4) % 8 == 7 else tn(C, 2.2, x, y)   # kerb facing the light: lit face
                elif a == 10:
                    g[y][x] = C[0]
        return g
    return _sample('gutter%d' % vert, build, 16)


# ── a drain: an iron grate set into the setts, rust bleeding from it ────────────────────────────────────────────
def _drain():
    N = 16
    s = _cached('sett', _sett)
    g = [[s[y][x] for x in range(N)] for y in range(N)]
    S = RAMP['slate']
    for y in range(4, 12):
        for x in range(3, 13):
            g[y][x] = RAMP['cobble'][0]                      # the bed the frame sits in
    for y in range(5, 11):
        for x in range(4, 12):
            if x == 4 or y == 5:
                c = S[3]
            elif x == 11 or y == 10:
                c = S[1]
            elif x % 2 == 1:
                c = RAMP['dark'][0] if y > 6 else RAMP['dark'][1]   # the slots
            else:
                c = S[2] if y < 9 else S[1]
            g[y][x] = c
    for x, y in ((10, 10), (11, 9), (5, 10), (11, 6), (6, 5)):
        g[y][x] = RAMP['orange'][0]                           # rust on the frame
    for x, y in ((9, 12), (10, 12), (10, 13), (6, 12)):      # and its stain on the setts below
        g[y][x] = tn(R(('tile', 0), 'brick'), 1.5 if y == 12 else 1.0, x, y)
    return g


drain = _sample('drain', _drain, 16)


# ── retaining walls of the terraces: a coping and courses of light masonry; steps cut through them ──────────────
_WALL_W = ((11, 10, 11), (6, 10, 9, 7), (10, 12, 10), (8, 9, 8, 7))


def _coping(g, y0, rows, shift, N=P):
    """A coping of dressed slabs on a wall: `rows` rows of lit top and a shaded front edge, slabs 16 px long."""
    PZ = R('plaza', ('white', 3))
    for x in range(N):
        u = (x + shift) % 16
        for k in range(rows + 1):
            y = y0 + k
            if k == rows:
                c = RAMP['cream'][0]                                    # its shadow on the wall below
            elif k == rows - 1:
                c = PZ[1] if u != 15 else PZ[0]                         # front edge
                if u == 0:
                    c = PZ[2]
            elif u == 15:
                c = PZ[0]                                               # joint between slabs
            elif k == 0 or u == 0:
                c = PZ[4]                                               # lit back and left arris
            elif u == 14:
                c = PZ[2]
            else:
                t = 3.0 if k < rows - 2 else 2.0
                if rnd(120, x, y) > 0.96:
                    t -= 1.0
                c = tn(PZ, t, x, y)
            g[y][x] = c


def _course(xx, widths):
    c = 0
    for k, w in enumerate(widths):
        if xx < c + w:
            return k
        c += w
    return 0


def _rwall():
    """Both rows of the wall at once: 32 px wide, 32 tall (rw_top on top, rw_base below)."""
    N = P

    def reg(x, y):
        if y < 4:
            return (90, (x + 4) // 16 % 2)                   # coping slabs
        if y == 4:
            return None
        yy = y - 5
        r = yy // 6
        if r > 4:
            r = 4
        xx = (x + r * 5) % N
        return (r, _course(xx, _WALL_W[r % 4]))
    lab = _joint(_grid(N, reg), N)
    rng = random.Random(27)
    add = {}
    for sid in sorted(set(v for row in lab for v in row if v is not None)):
        if sid[0] != 90 and rng.random() < 0.3:
            _crack(lab, N, sid, rng, add, 0.9, 3)
    for x in range(N):                                       # weather streaks down from the coping
        if rnd(28, x) > 0.82:
            for y in range(5, 5 + 3 + int(rnd(29, x) * 5)):
                if lab[y][x] is not None:
                    add[(x, y)] = add.get((x, y), 0) - 0.5
    _patch(add, N, 50, 0.64, -0.5, lambda x, y: y > 5 and lab[y][x] is not None)
    for y in range(N):                                       # the foot of the wall: damp, darker
        for x in range(N):
            if y > 26:
                add[(x, y)] = add.get((x, y), 0) - 0.25 * (y - 26)

    def info(r):
        if r[0] == 90:
            return {'ramp': R('plaza', ('white', 3)), 't': 2.9, 'hi': 0.9, 'sh': 1.6, 'g': 0.6}
        return {'ramp': pick(rnd(30, *r), (6, CR), (2, CR_G), (0.35, CR_S)), 't': 3}

    def joint(x, y):
        if y == 4:
            return RAMP['cream'][0] if x % 3 else RAMP['plaza'][0]   # the coping's shadow on the wall
        if y < 4:
            return RAMP['plaza'][0]
        if y > 22:
            m = _moss(x, y, 31, 0.3)
            if m:
                return m
        return CR[0]
    g = _shade(lab, N, info, joint, add)
    _coping(g, 0, 4, 4)
    for x in range(N):                                       # tufts at the foot
        if rnd(32, x // 2) > 0.55 and rnd(33, x) > 0.3:
            h = 1 + int(rnd(34, x) * 2.5)
            for k in range(h):
                g[31 - k][x] = RAMP['grass'][1] if k == h - 1 and rnd(35, x) > 0.4 else RAMP['grass'][0]
    return g


def rwall(part):
    def f(x, y):
        g = _cached('rwall', _rwall)
        return g[(y % 16) + (16 if part == 'base' else 0)][x % P]
    return f


def _steps():
    N = P

    def reg(x, y):
        row = (y // 4) % 8
        return (row, ((x + row * 9 + 5) % 32) // 16)            # each tread of two slabs, joints staggered
    lab = _joint(_grid(N, reg), N)
    PZ = R(('cream', 0), 'plaza', ('white', 3))
    add = {}
    for y in range(N):
        for x in range(N):
            if lab[y][x] is not None and y % 4 == 0 and abs((x % 16) - 7.5) < 3.5:
                add[(x, y)] = -1.0                          # the nosing worn round in the middle of each cell
            if lab[y][x] is not None and rnd(36, x, y) > 0.97:
                add[(x, y)] = add.get((x, y), 0) - 1.0

    def info(r):
        return {'ramp': PZ, 't': 3}

    def joint(x, y):
        return PZ[0] if y % 4 == 3 else PZ[1]
    return _shade(lab, N, info, joint, add)


rsteps = _sample('steps', _steps, P)


def _lowwall():
    """A garden wall one tile high, seen from the front: coping and face."""
    N = P

    def reg(x, y):
        Y = y % 16
        if Y < 5:
            return (90, (x + 6) // 16 % 2, y // 16)
        if Y == 5:
            return None
        r = (Y - 6) // 4
        xx = (x + r * 4 + (y // 16) * 3) % N
        return (r, (xx // 8) % 4, y // 16)
    lab = _joint(_grid(N, reg), N)
    add = {}
    _patch(add, N, 51, 0.64, -0.5, lambda x, y: y % 16 > 5 and lab[y][x] is not None)
    for y in range(N):
        for x in range(N):
            if y % 16 > 12:
                add[(x, y)] = add.get((x, y), 0) - 0.3

    def info(r):
        if r[0] == 90:
            return {'ramp': R('plaza', ('white', 3)), 't': 2.9, 'hi': 0.9, 'sh': 1.6, 'g': 0.6}
        return {'ramp': pick(rnd(38, *r), (6, CR), (2, CR_G), (0.35, CR_S)), 't': 3}

    def joint(x, y):
        Y = y % 16
        if Y == 5:
            return RAMP['cream'][0]
        if Y < 5:
            return RAMP['plaza'][0]
        if Y > 12:
            m = _moss(x, y, 39, 0.25)
            if m:
                return m
        return CR[0]
    g = _shade(lab, N, info, joint, add)
    _coping(g, 0, 5, 6)
    _coping(g, 16, 5, 1)
    return g


lowwall = _sample('lowwall', _lowwall, P)


SPEC = []


def _four(name, fn):
    for vy in (0, 1):
        for vx in (0, 1):
            SPEC.append(('%s%d%d' % (name, vx, vy), (lambda fn=fn, vx=vx, vy=vy: _tile(fn, vx * 16, vy * 16))))


for _n, _f in (('pv_sett', sett), ('pv_fan', fan), ('pv_brick', herring), ('pv_conc', concrete), ('pv_ballast', ballast), ('pv_boardv', boards_v), ('pv_slip', slip),
               ('pv_soil', soil), ('pv_quay', quay), ('pv_flag_a', flag('a')), ('pv_flag_b', flag('b')), ('pv_band', flag('band')), ('pv_rail_h', rail(False)), ('pv_rail_v', rail(True)),
               ('pv_hazard', hazard), ('rw_top', rwall('top')), ('rw_base', rwall('base')), ('rw_low', lowwall), ('rw_steps', rsteps)):
    _four(_n, _f)
SPEC += [('pv_flag_d', lambda: _tile(flag('d'))), ('pv_gutter_v', lambda: _tile(gutter(True))), ('pv_gutter_h', lambda: _tile(gutter(False))), ('pv_drain', lambda: _tile(drain))]
SPEC += [('pv_rose%d%d' % (i, j), (lambda i=i, j=j: _tile(rosette, i * 16, j * 16))) for j in range(4) for i in range(4)]
FOUR = set(n[:-2] for n, _ in SPEC[:19 * 4])


# ── round 7: flights of steps through the retaining walls, and the walls' ends ───────────────────────────────────
# The steps used to be one flat tile of thin courses (rw_steps): a piece of wall with narrower stones, not a stair, and
# with no join to the wall left and right of it. Now, built like the flights of the rock ridges (tiles.stairs_flight):
# every step a light nosing, its tread and a dark riser, the steps taller towards the foot (nearer the eye); a pier of
# the wall's own masonry closes the flight on either side - its cap carries on the wall's coping, its courses lie on the
# wall's courses, and it fills its cell to the edge, so wall and stair are one piece of building; the head is a landing
# slab on the line of the coping, the foot stands in its own shadow.
#   rws_<h><v>   h: 'l' left column, 'm' inner, 'r' right column, 's' a flight one cell wide
#                v: 't' the wall's upper row, 'b' its lower row, 'o' a flight one row high (a lane that drops a step or two)
#   rwe_<l|r><t|b><0|1>   the wall's free end, left or right, upper or lower row, for an even or odd column: the wall's own
#                tile with a pier at the end - the wall used to stop like a cut cake
_SZ = R(('cream', 0), 'plaza', ('white', 3))                # 0 shadow, 1 riser, 2..4 stone, 5 the light nosing
_RSTEPS = {'t': (4, 4, 4), 'b': (5, 5, 6), 'o': (4, 4, 4)}


def _pier(im, x0, v):
    """A pier 4 px wide in the columns x0..x0+3 of a wall tile (v: 't' upper row, 'b' lower row, 'o' one row high)."""
    for y in range(T):
        for i in range(4):
            x = x0 + i
            if v in ('t', 'o') and y < 5:                 # the cap: one stone on the line of the coping
                c = _SZ[5] if y == 0 else _SZ[0] if y == 4 else (_SZ[2] if i == 3 else _SZ[5] if i == 0 else _SZ[4])
            else:
                yy = y + (16 if v == 'b' else 0)
                joint = (yy - 5) % 6 == 5
                c = RAMP['sand'][0] if i == 3 and x0 == 0 else _SZ[1] if (joint or i == 3) else _SZ[4] if i == 0 else _SZ[3]
                if v in ('b', 'o') and y >= 13:
                    c = _SZ[0] if (y == 15 or i == 3) else _SZ[1] if joint else _SZ[2]   # the plinth, damp at the foot
            im.p(x, y, c)
    return im


def rw_stair(h, v):
    im = Img(T, T)
    # round 8: the steps read as a banded wall (riser and shadow one tone under the tread). Every step now ends in a dark
    # riser and a line of deep shadow under its nosing, so that the flight shows as steps at the size of the game
    RI, SH = RAMP['cream'][0], RAMP['wood'][2]            # riser, and the line of shadow under it
    rows, tread = [], {}
    if v in ('t', 'o'):
        rows += [_SZ[5], _SZ[4], RI, SH]                  # the landing slab on the line of the coping, and its riser
    for i, n in enumerate(_RSTEPS[v]):
        body = n - 3 if n < 6 else 2
        for j in range(1, 1 + body):
            tread[len(rows) + j] = i + (0 if v != 'b' else 3)
        rows += [_SZ[5]] + [_SZ[4]] * body + [RI] * (1 if n < 6 else 2) + [SH]
    if v in ('b', 'o'):
        rows[-1] = _SZ[1]                                 # the foot: the last riser stands in its own shadow
    lc, rc = h in ('l', 's'), h in ('r', 's')
    for y in range(T):
        for x in range(T):
            c = rows[y]
            if y in tread and (x + tread[y] * 5 + (3 if h == 'm' else 0)) % 8 == 6:
                c = _SZ[3]                                # joints between the slabs of a tread, staggered step by step
            if lc and x in (4, 5):                        # the left pier's shadow on the steps (light from the top left)
                c = {_SZ[5]: _SZ[3] if x == 4 else _SZ[4], _SZ[4]: _SZ[3], _SZ[3]: _SZ[2], RI: RAMP['sand'][0] if x == 4 else RI}.get(c, c)
            im.p(x, y, c)
    if lc:
        _pier(im, 0, v)
    if rc:
        _pier(im, 12, v)
    return im


def rw_end(side, v, par):
    im = _tile(rwall('top' if v == 't' else 'base'), par * 16, 0)
    return _pier(im, 0 if side == 'l' else 12, v)


SPEC2 = [('rws_%s%s' % (h_, v_), (lambda h_=h_, v_=v_: rw_stair(h_, v_))) for v_ in 'tbo' for h_ in 'lmrs']
SPEC2 += [('rwe_%s%s%d' % (s_, v_, p_), (lambda s_=s_, v_=v_, p_=p_: rw_end(s_, v_, p_))) for s_ in 'lr' for v_ in 'tb' for p_ in (0, 1)]


def at(D, name, x, y):
    """Deco number of paving `name` for the cell (x, y)."""
    return D['%s%d%d' % (name, x % 2, y % 2)] if name in FOUR else D[name]


if __name__ == '__main__':
    import sys
    from PIL import Image
    names = sorted(FOUR) + ['pv_flag_d', 'pv_gutter_v', 'pv_gutter_h', 'pv_drain']
    S = dict(SPEC)
    out = Image.new('RGBA', (len(names) * 70 + 80, 70), (98, 168, 74, 255))
    for i, n in enumerate(names):
        for yy in range(4):
            for xx in range(4):
                k = '%s%d%d' % (n, xx % 2, yy % 2) if n in FOUR else n
                out.alpha_composite(S[k]().im, (i * 70 + xx * 16, 3 + yy * 16))
    for j in range(4):
        for i in range(4):
            out.alpha_composite(S['pv_rose%d%d' % (i, j)]().im, (len(names) * 70 + 8 + i * 16, 3 + j * 16))
    out = out.resize((out.size[0] * 2, out.size[1] * 2), Image.NEAREST)
    out.save(sys.argv[1])
    print(len(SPEC), 'tiles')
