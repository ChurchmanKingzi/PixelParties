# -*- coding: utf-8 -*-
"""The water of the wider island as ONE picture in world coordinates: coast, sounds and rivers.

A map of the wider island (world_plan.NEW) no longer draws its own sea strip and its own piece of river. It asks
this module, and every answer is a function of the WORLD cell (column * 70 + x, row * 53 + y), so a shoreline or a
river runs through from map to map cell by cell.

    field(map id, SM, legacy)   -> {'F': rows of signed distance to the shore (below 0: water), 'beach': rows of
                                    beach width, 'cliff': rows of bool (rocky shore without a beach)}
    rivers(map id)              -> {'cells': {(x, y): code}, 'objs': [(sprite, x, y)], 'falls': [(x, y)]}
                                    codes: w water, d deep water (gorge), s gravel bar, r rock rim, i river island
    seal(built maps, SM, old ids)   closes or opens edge cells so that both sides of every edge agree

How the shore is found
    1. The ocean is every grid cell without a map. The distance to it, minus a depth that is blended between the maps
       (`sea_depth`), minus noise of three sizes (bays and headlands) gives the shore. Where two sea sides meet, the
       corner of the island is rounded; where the island's outline steps inward, the sea cuts a round notch.
    2. The first 22 maps are frozen. Along each of their edges the water cells are read from the built map, and near
       such an edge the shore is pulled to exactly those cells (weights fall off over BLEND cells), so it leaves the
       old map at the same cell and then bends into its own course. No step is left at an edge.
    3. Dry ground is guaranteed around everything a map's plan places: items, house rows, roads, courts, fields, lines,
       grids, signs, spots, trail ends, plus optional rectangles `dry=[(x0, y0, x1, y1), ...]` in the plan, each
       with a margin of two cells. The water gives way to the plan, never the other way round; the plan of a map may
       change freely. Road crossings between maps (world_plan.LINKS) are dry too, except BRIDGED ones, which get a
       plank causeway.
    4. SOUNDS are arms of the sea along a polyline; RIVERS are polylines from a spring to a mouth with bends, pools,
       gravel bars, islands and reeds. Rivers are authored here and keep clear of the six quarters of the port.
"""
import math
from pal import vnoise

MW, MH = 70, 53
K = 8.0                 # the field is clipped to +-K
BLEND = 14.0            # reach of a frozen edge
ROUND = 13.0            # radius of a rounded island corner
_h, _s = vnoise(4711)
_C = {}

# links whose crossing lies in a sound: no dry bump, a plank causeway instead
BRIDGED = {('cove_path', 'spit')}
# arms of the sea: (points as (map, x, y), half width)
SOUNDS = [
    ([('cove_path', -6, 53.5), ('cove_path', 18, 54.5), ('cove_path', 44, 52.5), ('cove_path', 76, 53.5)], 4.3),
]
# bays (amount > 0) and capes (amount < 0): (map, x, y, radius, amount in cells)
SHAPES = [
    ('ferry_bay', 40, 50, 22, 4.5), ('saltings', 44, 48, 14, 4.0), ('saltings', 12, 50, 14, -3.5), ('point_road', 20, 0, 16, 4.5), ('point_road', 52, 52, 16, 4.5),
    ('point_road', 44, 0, 14, -4.0), ('gull_stacks', 0, 26, 18, 5.0), ('signal_ridge', 0, 14, 14, 4.5), ('signal_ridge', 0, 40, 12, -4.0), ('storm_stair', 0, 30, 16, 5.0),
    ('fumaroles', 69, 20, 16, 4.5), ('fumaroles', 69, 44, 12, -3.5), ('quarry', 69, 34, 16, 5.0), ('quarry', 69, 10, 12, -3.0), ('works_road', 30, 0, 18, 4.5), ('works_road', 60, 0, 12, -3.0),
    ('pine_cliffs', 24, 0, 16, 4.5), ('pine_cliffs', 54, 0, 12, -3.5), ('spit', 0, 34, 16, 4.0), ('spit', 34, 52, 16, -3.0), ('headland', 30, 52, 18, 4.0), ('breakwater', 52, 52, 14, 4.0),
    ('old_lanes', 40, 0, 16, 3.0), ('church_hill', 26, 0, 14, -3.0), ('terraces', 69, 28, 14, 3.0), ('fishers_row', 36, 0, 16, 3.5), ('fishers_row', 30, 52, 16, 3.0), ('shipyard', 20, 52, 14, 3.0),
    ('old_lanes', 56, 0, 11, 3.5), ('old_lanes', 8, 0, 9, -2.5), ('church_hill', 54, 0, 12, 4.0), ('church_hill', 8, 0, 9, 3.0), ('terraces', 22, 0, 11, 3.5), ('terraces', 42, 0, 9, -3.0),
    ('terraces', 30, 52, 13, 4.0), ('terraces', 56, 52, 9, -3.0), ('fishers_row', 56, 52, 10, 4.0), ('fishers_row', 12, 52, 9, -3.0), ('fishers_row', 54, 0, 11, -3.5), ('fishers_row', 18, 0, 9, 3.0),
]
# rivers: points are (map, x, y[, flags[, width factor]]); flag f = fixed (no bend here: bridges, edges)
RIVERS = [
    dict(id='falls_river', hw=1.55, mouth=True, pts=[
        ('river_run', 18.5, 7, 'f', 0.8), ('river_run', 20, 14), ('river_run', 18.5, 20, 'f'), ('river_run', 18.5, 26, 'f'), ('river_run', 20.5, 32), ('river_run', 19.5, 38, 'f'),
        ('river_run', 24, 45), ('river_run', 38, 47.5), ('river_run', 54, 45.5), ('honey_hollow', 0, 46.5, 'f'), ('honey_hollow', 14, 47.5), ('honey_hollow', 28, 46), ('honey_hollow', 40, 47.5, 'f'),
        ('honey_hollow', 56, 47), ('fields', 0, 45.5, 'f'), ('fields', 12, 46.5), ('fields', 24, 47.5), ('fields', 31.5, 47, 'f'), ('fields', 41, 46.5), ('fields', 46.5, 49.5, 'f', 1.15),
        ('toll_bridge', 48, 0, 'f', 1.15), ('toll_bridge', 46.5, 10, '', 1.2), ('toll_bridge', 48, 20, 'f', 1.1), ('toll_bridge', 48, 29, 'f', 1.1), ('toll_bridge', 46, 37, '', 1.25), ('toll_bridge', 44, 45, '', 1.2),
        ('saltings', 44, 0, 'f', 1.2), ('saltings', 43, 12, '', 1.3), ('saltings', 44, 24, 'f', 1.1), ('saltings', 44, 31, 'f', 1.1), ('saltings', 43.5, 37, '', 1.5), ('saltings', 44, 45, 'f', 2.2)],
        pools=[('river_run', 18.5, 5.5, 3.4, 2.5)], falls=[('river_run', 18.5, 9), ('river_run', 19.5, 29)], rocks=[('river_run', 18.5, 2.6)]),
    dict(id='mill_stream', hw=1.0, pts=[('fields', 60.5, 39, 'f', 0.9), ('fields', 58, 43), ('fields', 53, 46.5), ('fields', 47.2, 48.6, 'f')]),
    dict(id='gorge', hw=2.0, gorge=True, bend=0.55, pts=[('far_gorge', 45.5, 8, 'f'), ('far_gorge', 46.5, 18), ('far_gorge', 45.5, 27, 'f'), ('far_gorge', 45.5, 33, 'f'), ('far_gorge', 43, 40), ('far_gorge', 37, 47),
                                                         ('far_gorge', 33, 52, 'f'), ('far_gorge', 33, 53.5, 'f')], pools=[('far_gorge', 45.5, 7.5, 2.6, 2.2)]),
    dict(id='gorge_mouth', hw=2.0, gorge=True, bend=0, pts=[('foothills', 34, -0.5, 'f'), ('foothills', 34, 1.5, 'f'), ('foothills', 33.2, 6, 'f', 0.9)]),
    dict(id='gorge_stream', hw=1.15, pts=[('foothills', 32.5, 8.5, 'f', 1.2), ('foothills', 33.6, 13, 'f'), ('foothills', 34.5, 17.5, 'f'), ('foothills', 41, 18.5), ('foothills', 47.5, 25, 'f'), ('foothills', 57, 31), ('river_run', 0, 35, 'f'),
                                          ('river_run', 8, 36), ('river_run', 15, 34.5), ('river_run', 19.6, 34.6, 'f')], pools=[('foothills', 32.8, 8.5, 3.3, 2.5)], falls=[('foothills', 33.5, 5)]),
]


def _plan():
    if 'plan' not in _C:
        import world_plan as wp
        cells = {g: k for k, g in wp.GRID.items()}
        depth = {wp.GRID[a['id']]: float(a.get('sea_depth', 9)) for a in wp.NEW}
        _C['plan'] = (wp, cells, depth)
    return _C['plan']


def P(m, x, y):
    wp = _plan()[0]
    return (wp.GRID[m][0] * MW + x, wp.GRID[m][1] * MH + y)


def _depth(gx, gy):
    depth = _plan()[2]
    fx, fy = gx / MW - 0.5, gy / MH - 0.5
    c0, r0 = int(math.floor(fx)), int(math.floor(fy))
    tx, ty = fx - c0, fy - r0
    v = lambda c, r: depth.get((c, r), 9.0)
    return (v(c0, r0) * (1 - tx) + v(c0 + 1, r0) * tx) * (1 - ty) + (v(c0, r0 + 1) * (1 - tx) + v(c0 + 1, r0 + 1) * tx) * ty


def _seg_dist(px, py, ax, ay, bx, by):
    dx, dy = bx - ax, by - ay
    L2 = dx * dx + dy * dy
    t = 0.0 if L2 == 0 else max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / L2))
    return math.hypot(px - ax - dx * t, py - ay - dy * t)


def _global(gx, gy):
    """Signed distance to the shore from the ocean cells, sounds, shapes and noise alone (gx, gy: a cell centre)."""
    wp, cells, _ = _plan()
    c, r = int(gx // MW), int(gy // MH)
    x, y = gx - c * MW, gy - r * MH
    D = _depth(gx, gy)
    T = D + ROUND
    dN, dS, dW, dE = y, MH - y, x, MW - x
    emp = lambda dc, dr: (c + dc, r + dr) not in cells
    q = 0.0
    for e_, d_ in ((emp(0, -1), dN), (emp(0, 1), dS), (emp(-1, 0), dW), (emp(1, 0), dE)):
        if e_ and d_ < T:
            q += (T - d_) ** 2
    for dc, dr, da, db in ((-1, -1, dW, dN), (1, -1, dE, dN), (-1, 1, dW, dS), (1, 1, dE, dS)):
        if emp(dc, dr) and not emp(dc, 0) and not emp(0, dr):
            d_ = math.hypot(da, db)
            if d_ < T:
                q += (T - d_) ** 2
    F = K
    if q > 0:
        do = T - math.sqrt(q)
        n = (_s(gx / 37.0 + 5, gy / 37.0 + 9) - 0.5) * 30 + (_s(gx / 15.0 + 31, gy / 15.0) - 0.5) * 15 + (_s(gx / 6.0, gy / 6.0 + 77) - 0.5) * 4.5
        for m, sx, sy, rad, amt in SHAPES:
            ox, oy = P(m, sx, sy)
            d_ = math.hypot(gx - ox, gy - oy)
            if d_ < rad:
                n += amt * (1 - d_ / rad) ** 2 * 2.2
        n = max(2.6 - D, min(ROUND - 2.0, n))
        F = do - D - n
    for pts, hw in SOUNDS:
        W = [P(*p) for p in pts]
        d_ = min(_seg_dist(gx, gy, a[0], a[1], b[0], b[1]) for a, b in zip(W, W[1:]))
        if d_ < hw + 6:
            F = min(F, d_ - hw - (_s(gx / 5.0 + 13, gy / 5.0) - 0.5) * 3.2)
    for ln in wp.LINKS:                                     # the road between two maps crosses dry
        if (ln[0], ln[1]) in BRIDGED or len(ln) < 3:
            continue
        (ca, ra), (cb, rb) = wp.GRID[ln[0]], wp.GRID[ln[1]]
        ox, oy = (max(ca, cb) * MW, ra * MH + ln[2] + 1.5) if ra == rb else (ca * MW + ln[2] + 1.5, max(ra, rb) * MH)
        d_ = math.hypot(gx - ox, gy - oy)
        if d_ < 7:
            F = max(F, K * (1 - d_ / 7.0))
    return max(-K, min(K, F))


def _old_edges(legacy):
    """Per frozen map and side: the world line of the edge and the signed run length of water (-) and land (+) along it."""
    if 'old' not in _C:
        wp = _plan()[0]
        out = []
        for k in wp.LEGACY:
            terr = legacy(k)['terr']
            c, r = wp.GRID[k]
            for d in 'NSWE':
                wat = [terr[0][i] < 2 for i in range(MW)] if d == 'N' else [terr[MH - 1][i] < 2 for i in range(MW)] if d == 'S' else [terr[i][0] < 2 for i in range(MH)] if d == 'W' else [terr[i][MW - 1] < 2 for i in range(MH)]
                n = len(wat)
                sd = []
                for i in range(n):
                    j = 1
                    while j < K and not (0 <= i - j and wat[i - j] != wat[i]) and not (i + j < n and wat[i + j] != wat[i]):
                        j += 1
                    sd.append((-1 if wat[i] else 1) * (j - 0.5))
                x0, y0 = c * MW, r * MH
                line = {'N': (x0, y0, 1, 0), 'S': (x0, y0 + MH, 1, 0), 'W': (x0, y0, 0, 1), 'E': (x0 + MW, y0, 0, 1)}[d]
                out.append((line, n, sd, wat, k, d))
        _C['old'] = out
    return _C['old']


def reserved_cells(A, SM):
    """The cells of a map that its plan needs dry (see the module text), as local (x, y)."""
    out = set()

    def box(x0, y0, x1, y1):
        for y in range(int(y0), int(y1) + 1):
            for x in range(int(x0), int(x1) + 1):
                out.add((x, y))

    def item(n, x, y):
        m = SM.get(n)
        import m3 as _m3
        pl = _m3.EXTRA.get(n, {}).get('plan')              # a deepened house: the coast is drawn round the outline the maps are planned with
        if m and pl:
            m = m[:3] + [pl['h'], pl['foot'][0], pl['foot'][1]] + m[6:]
        fw, fd = (max(1, m[4]), max(1, m[5])) if m else (5, 3)
        if m and fw >= 3:
            y = max(y, min(MH - 6, (m[3] + 15) // 16 - 1))
        x0 = x - (fw - 1) // 2
        box(x0 - 2, y - fd - 1, x0 + fw + 1, y + 3)

    def line(pts, half):
        for (ax, ay), (bx, by) in zip(pts, pts[1:]):
            n = int(max(abs(bx - ax), abs(by - ay))) + 1
            for i in range(n + 1):
                px, py = ax + (bx - ax) * i / n, ay + (by - ay) * i / n
                box(px - half, py - half, px + half, py + half)
    for it in A.get('items', ()):
        item(it[0], it[1], it[2])
    for f in A.get('extras', ()):
        k = f[0]
        if k == 'road':
            line(f[1], f[2] + 2)
        elif k == 'rect':
            box(f[2] - 1, f[3] - 1, f[2] + f[4], f[3] + f[5])
        elif k == 'cross':
            pass
        elif k == 'houses':
            for i, x in enumerate(f[2]):
                item(f[3][i % len(f[3])], x, f[1])
        elif k == 'field':
            box(f[1] - 3, f[2] - 3, f[1] + f[3] + 2, f[2] + f[4] + 2)
        elif k == 'line':
            line([(f[2], f[3]), (f[4], f[5])], 1)
        elif k == 'grid':
            for j in range(f[5]):
                for i in range(f[4]):
                    item(f[1], f[2] + i * f[6], f[3] + j * f[7])
        elif k == 'trail':
            box(f[1] - 1, f[2] - 1, f[1] + 2, f[2] + 2)
    for sg in A.get('signs', ()):
        box(sg[0] - 1, sg[1] - 1, sg[0] + 1, sg[1] + 2)
    for sp in A.get('spots', ()):
        box(sp[1] - 1, sp[2] - 1, sp[1] + 1, sp[2] + 1)
    for r_ in A.get('dry', ()):
        box(*r_)
    return out


def _reserved(SM):
    if 'res' not in _C:
        wp = _plan()[0]
        res = set()
        for A in wp.specs():
            ox, oy = P(A['id'], 0, 0)
            for x, y in reserved_cells(A, SM):             # the margins reach over the edge into the next map
                res.add((ox + x, oy + y))
        _C['res'] = res
    return _C['res']


def field(mid, SM, legacy):
    if ('F', mid) in _C:
        return _C[('F', mid)]
    wp, cells, _ = _plan()
    ox, oy = P(mid, 0, 0)
    olds = [e for e in _old_edges(legacy) if _seg_dist(ox + MW / 2.0, oy + MH / 2.0, e[0][0], e[0][1], e[0][0] + e[0][2] * e[1], e[0][1] + e[0][3] * e[1]) < BLEND + 45]
    res = _reserved(SM)
    F = [[0.0] * MW for _ in range(MH)]
    beach = [[0.0] * MW for _ in range(MH)]
    cliff = [[False] * MW for _ in range(MH)]
    for y in range(MH):
        for x in range(MW):
            gx, gy = ox + x + 0.5, oy + y + 0.5
            f = _global(gx, gy)
            sw, sf, force = 0.0, 0.0, []
            for (lx, ly, ux, uy), n, sd, wat, k_, d_ in olds:
                t = (gx - lx) * ux + (gy - ly) * uy
                perp = abs((gx - lx) * uy - (gy - ly) * ux)
                i = max(0, min(n - 1, int(math.floor(t))))
                over = 0.0 if 0 <= t <= n else (-t if t < 0 else t - n)
                dist = math.hypot(perp, over)
                if dist >= BLEND:
                    continue
                u = dist / BLEND
                w = ((1 - u) / u) ** 2
                sw += w
                sf += w * max(-K, min(K, sd[i]))
                if perp < 1 and over == 0:
                    force.append(wat[i])
            if sw:
                f = (f + sf) / (1 + sw)
            if f < 2.7:                                    # dry ground around everything the plans place (never right at a frozen edge)
                best = 9
                for dy in range(-4, 5):
                    for dx in range(-4, 5):
                        if (ox + x + dx, oy + y + dy) in res:
                            best = min(best, math.hypot(dx, dy))
                f = max(f, min(2.7, (4.2 - best) * 0.9))
            if not force and f >= 0:                       # no land reaches the outer edge of the island's grid
                c_, r_ = ox // MW, oy // MH
                if (y < 2 and (c_, r_ - 1) not in cells) or (y > MH - 3 and (c_, r_ + 1) not in cells) or (x < 2 and (c_ - 1, r_) not in cells) or (x > MW - 3 and (c_ + 1, r_) not in cells):
                    f = -0.6
            if force:
                wet = any(force)
                if wet != (f < 0):
                    f = -0.5 if wet else 0.5
            F[y][x] = f
            beach[y][x] = 0.8 + 5.2 * _s(gx / 19.0 + 3, gy / 19.0 + 50)
            cliff[y][x] = _s(gx / 27.0 + 70, gy / 27.0) > 0.61
    _C[('F', mid)] = {'F': F, 'beach': beach, 'cliff': cliff}
    return _C[('F', mid)]


def hash2(gx, gy):
    return _h(gx, gy)


# ───────────────────────── rivers ─────────────────────────
def _spline(W):
    """Catmull-Rom through the world points; -> [(x, y, index as float)] about every third of a cell."""
    out = []
    n = len(W)
    for i in range(n - 1):
        p0, p1, p2, p3 = W[max(0, i - 1)], W[i], W[i + 1], W[min(n - 1, i + 2)]
        st = max(2, int(math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * 3))
        for j in range(st):
            t = j / float(st)
            t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * (2 * p1[a] + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3) for a in (0, 1)) + (i + t,))
    out.append((W[-1][0], W[-1][1], float(n - 1)))
    return out


def _rivers():
    if 'riv' in _C:
        return _C['riv']
    cells, objs, falls = {}, [], []
    rank = {'i': 6, 'd': 5, 'w': 4, 'r': 2, 's': 1}

    def put(c, code):
        if rank[code] > rank.get(cells.get(c), 0):
            cells[c] = code
    for ri, R in enumerate(RIVERS):
        pts = [tuple(p) + ('', 1.0)[len(p) - 3:] for p in R['pts']]
        W = [P(p[0], p[1], p[2]) for p in pts]
        fix = [i for i, p in enumerate(pts) if 'f' in p[3]]
        S = _spline(W)
        arc, L = [0.0], 0.0
        for a, b in zip(S, S[1:]):
            L += math.hypot(b[0] - a[0], b[1] - a[1])
            arc.append(L)
        farc = [arc[min(range(len(S)), key=lambda j: abs(S[j][2] - i))] for i in fix]
        amp0 = R.get('bend', 1.0)
        gorge = R.get('gorge')
        line = []
        for j, (x, y, ti) in enumerate(S):
            a, b = S[max(0, j - 2)], S[min(len(S) - 1, j + 2)]
            tl = math.hypot(b[0] - a[0], b[1] - a[1]) or 1.0
            nx, ny = -(b[1] - a[1]) / tl, (b[0] - a[0]) / tl
            free = min([abs(arc[j] - fa) for fa in farc] or [99])
            am = amp0 * min(2.7, free / 3.2)
            off = am * (math.sin(arc[j] / 5.3 + ri * 2.1) * 0.75 + (_s(arc[j] / 7.0 + ri * 17, ri * 3.3) - 0.5) * 1.6)
            i0 = min(len(pts) - 2, int(ti))
            wf = pts[i0][4] + (pts[i0 + 1][4] - pts[i0][4]) * (ti - i0)
            r = R['hw'] * wf * (1.0 if gorge else 0.78 + 0.75 * _s(arc[j] / 6.0 + 40, ri * 9.1) + 0.5 * max(0.0, math.sin(arc[j] / 11.0 + ri)) * min(1.0, free / 6.0))
            line.append((x + nx * off, y + ny * off, r, free, nx, ny))
        for j, (x, y, r, free, nx, ny) in enumerate(line):
            bar = (not gorge) and _s(x / 3.0 + 60, y / 3.0) > 0.60
            isl = (not gorge) and r > 2.25 and free > 5 and _s(x / 4.0 + 5, y / 4.0 + 80) > 0.5
            for cy in range(int(y - r - 3), int(y + r + 4)):
                for cx in range(int(x - r - 3), int(x + r + 4)):
                    d2 = (cx + 0.5 - x) ** 2 + (cy + 0.5 - y) ** 2
                    if d2 <= r * r + 0.3:
                        if isl and d2 < 0.55:
                            put((cx, cy), 'i')
                        put((cx, cy), 'd' if gorge else 'w')
                    elif gorge and d2 <= (r + 1.15) ** 2:
                        put((cx, cy), 'r')
                    elif bar and d2 <= (r + 1.3) ** 2:
                        put((cx, cy), 's')
            if not gorge and j % 4 == 0:
                side = 1 if _h(j, ri * 7 + 1) > 0.5 else -1
                bxy = (int(math.floor(x + nx * side * (r + 0.9))), int(math.floor(y + ny * side * (r + 0.9))))
                hv = _h(j * 3 + 1, ri * 11 + 5)
                if hv < 0.34:
                    objs.append(('reeds', bxy[0], bxy[1]))
                elif hv > 0.93:
                    objs.append(('rock', bxy[0], bxy[1]))
        for m, px, py, rx, ry in R.get('pools', ()):
            ox, oy = P(m, px, py)
            for cy in range(int(oy - ry - 3), int(oy + ry + 4)):
                for cx in range(int(ox - rx - 3), int(ox + rx + 4)):
                    q = ((cx + 0.5 - ox) / rx) ** 2 + ((cy + 0.5 - oy) / ry) ** 2 - (_s(cx / 2.5, cy / 2.5) - 0.5) * 0.4
                    if q <= 1:
                        put((cx, cy), 'd' if gorge else 'w')
                    elif q <= 1.9 and gorge:
                        put((cx, cy), 'r')
                    elif q <= 1.7 and _h(cx, cy) > 0.45:
                        put((cx, cy), 's')
            if not gorge:
                for k in range(7):
                    a = k * 0.9 + 0.3
                    objs.append((('reeds', 'rock', 'reeds', 'bush')[k % 4], int(math.floor(ox + (rx + 1.2) * math.cos(a))), int(math.floor(oy + (ry + 1.2) * math.sin(a)))))
        for m, px, py in R.get('rocks', ()):
            ox, oy = P(m, px, py)
            objs.append(('boulder_big', int(ox), int(oy)))
            objs.append(('rock_moss', int(ox) - 3, int(oy) + 1))
            objs.append(('rock2', int(ox) + 3, int(oy) + 1))
        for m, px, py in R.get('falls', ()):
            ox, oy = P(m, px, py)
            for cx in range(int(ox) - 5, int(ox) + 6):
                falls.append((cx, int(oy)))
        if R.get('mouth'):                                  # a sandbank off the mouth, split by two channels
            ox, oy = W[-1]
            for cy in range(int(oy) + 1, int(oy) + 6):
                for cx in range(int(ox) - 6, int(ox) + 7):
                    q = ((cx + 0.5 - ox) / 4.6) ** 2 + ((cy + 0.5 - oy - 3.2) / 1.5) ** 2 - (_s(cx / 2.0, cy / 2.0) - 0.5) * 0.5
                    if q <= 1 and abs(cx + 0.5 - ox) > 0.9:
                        put((cx, cy), 'i')
    falls = [c for c in falls if cells.get(c) in ('w', 'd') and cells.get((c[0], c[1] - 1)) in ('w', 'd') and cells.get((c[0], c[1] + 1)) in ('w', 'd')]
    _C['riv'] = (cells, objs, falls)
    return _C['riv']


def rivers(mid):
    cells, objs, falls = _rivers()
    ox, oy = P(mid, 0, 0)
    ins = lambda c: 0 <= c[0] - ox < MW and 0 <= c[1] - oy < MH
    return {'cells': {(c[0] - ox, c[1] - oy): v for c, v in cells.items() if ins(c)}, 'objs': [(n, x - ox, y - oy) for n, x, y in objs if ins((x, y))],
            'falls': [(c[0] - ox, c[1] - oy) for c in falls if ins(c)]}


# ───────────────────────── edges ─────────────────────────
SEAL = {'cobble': ('lowwall',),          # one low wall along a closed stretch of street (a row of mixed crates and bins reads as filler)
         'plaza': ('planter_white', 'hedge', 'planter_pink'), 'gravel': ('hedge', 'bush'), 'sand': ('rock', 'log', 'rock'),
        'rock': ('rock', 'rock_big', 'rock2'), 'bank': ('rock', 'rock2'), 'ash': ('lava_rock', 'rock', 'shard'), 'jungle': ('fern', 'bush', 'jtree0'), 'plank': ('crate', 'barrel')}
OPPD = {'N': 'S', 'S': 'N', 'W': 'E', 'E': 'W'}


def edge_cells(d):
    return {'N': [(i, 0) for i in range(MW)], 'S': [(i, MH - 1) for i in range(MW)], 'W': [(0, i) for i in range(MH)], 'E': [(MW - 1, i) for i in range(MH)]}[d]


def seal(built, SM, old, terrains):
    """After all maps are built: on both sides of every edge the same cells are open. `built`: id -> the dict
    build_area returns; `old`: the frozen maps (never changed). A cell that is open on one side only is opened on
    the other side when only a tree or a one-cell piece stands there, else it is closed with something visible."""
    wp = _plan()[0]
    L = wp.links()
    free = lambda M, c: not M['block'][c[1]][c[0]] and M['terr'][c[1]][c[0]] >= 2
    stats = {'opened': 0, 'closed': 0}

    def at(M, c):
        return [o for o in M['objs'] if o[1] // 16 == c[0] and (o[2] - 1) // 16 == c[1]]

    def openable(M, c):
        if M['terr'][c[1]][c[0]] < 2 or M['deco'][c[1]][c[0]] or (c[0] in (0, MW - 1) and c[1] in (0, MH - 1)) or c in M.get('solid', ()):
            return False
        if any(SM[o[0]][4] > 1 or SM[o[0]][5] > 1 or SM[o[0]][7] for o in at(M, c)):
            return False
        for o in M['objs']:                                 # under a wider piece next door?
            m = SM[o[0]]
            if m[4] > 1 and not m[6]:
                tx, ty = (o[1] - 8) // 16, (o[2] - 1) // 16
                x0 = tx - (m[4] - 1) // 2
                if x0 - 1 <= c[0] <= x0 + m[4] and ty - m[5] <= c[1] <= ty:
                    return False
        return True

    def close(M, c, k):
        t = terrains[M['terr'][c[1]][c[0]]]
        names = SEAL.get(t, ('bush', 'rock', 'bush_f', 'stump'))
        M['objs'][:] = [o for o in M['objs'] if o not in at(M, c) or not SM[o[0]][6]]
        nm = names[k % len(names)]
        if nm not in SM:
            nm = 'rock'
        M['objs'].append((nm, c[0] * 16 + 8, c[1] * 16 + 16))
        M['block'][c[1]][c[0]] = True
        stats['closed'] += 1
    for a in list(built) * 2:
        for d, (b, pos) in L[a].items():
            if d not in 'SE' and not (b in old and a not in old):
                continue                                    # each pair once (from its north or west map), or from the new side of a frozen map
            if a in old and b in old:
                continue
            A, B = built[a], built[b]
            ca, cb = edge_cells(d), edge_cells(OPPD[d])
            for i, (p, q) in enumerate(zip(ca, cb)):
                fa, fb = free(A, p), free(B, q)
                if fa == fb:
                    continue
                Mf, cf, Mb, cbk, idf, idb = (A, p, B, q, a, b) if fa else (B, q, A, p, b, a)
                if idb not in old and openable(Mb, cbk):
                    for o in at(Mb, cbk):
                        Mb['objs'].remove(o)
                    Mb['block'][cbk[1]][cbk[0]] = False
                    stats['opened'] += 1
                elif idf not in old:
                    close(Mf, cf, i)
    return stats
