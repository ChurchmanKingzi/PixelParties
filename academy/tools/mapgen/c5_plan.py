# -*- coding: utf-8 -*-
"""Round 5, package C: what changes on the outdoor maps (export.py calls apply() for every map, after w8_plan).

  1. The founder's fountain stands once: on the Quad, as upright slices (c5_marks.fountain_slices) on the cells the old
     one blocked. Where else the old sprite stood, another landmark takes its place (FOUNT_REPL; the room: rooms.py).
  2. Every small draw well (sprite well) becomes one of five garden pieces (WELL_REPL); its named spot keeps id and cell.
  3. One landmark of its own for every road map (LANDMARK), set near the way on free ground: never on a cell a figure
     of the game stands on (keep), never against a door, a sign or a place.
  4. Props that stood in each other's picture on neighbouring cells are moved apart, or one of them goes (declutter).
  5. The cells of the second ladder board on the court of the Duel Terraces are checked and handed to the game (LADDER).
LOG collects what was done (printed by export.py)."""
import re
import tiles
import c5_atlas, c5_marks

T = 16
TI = tiles.TI
PATH = set(TI[k] for k in ('dirt', 'cobble', 'plaza', 'plank', 'gravel') if k in TI)
LOG = []
LADDER = []

QUAD = 'campus_core'
FOUNT_REPL = {'spectral': ('c5_armillary', 'foot of the armillary sphere'), 'south_walk': ('c5_lilybasin', 'rim of the lily basin'),
              'market': ('c5_fishfount', 'fish fountain on the square')}
WELL_REPL = {'umbra': 'c5_sundial', 'orchard': 'c5_tubs', 'town_north': 'c5_urn', 'commons': 'c5_planters', 'lighthouse': 'c5_sundial', 'cove_path': 'c5_birdbath',
             'pine_stair': 'c5_urn', 'honey_hollow': 'c5_birdbath', 'plantation': 'c5_tubs', 'harbor_road': 'c5_planters', 'toll_bridge': 'c5_birdbath', 'fields': 'c5_tubs'}
WELL_WORD = {'c5_sundial': 'sundial', 'c5_tubs': 'flower tubs', 'c5_urn': 'stone urn', 'c5_planters': 'flower pots', 'c5_birdbath': 'bird bath'}
# road map -> (sprite, the ground it likes best)
LANDMARK = {
    'cliff_walk': ('c5_windharp', ()), 'harbor_road': ('c5_waycross', ()), 'toll_bridge': ('c5_tollbox', ()), 'cove_path': ('c5_boatwreck', ('sand',)),
    'ferry_bay': ('c5_buoys', ('sand',)), 'saltings': ('c5_saltheaps', ('sand', 'bank')), 'point_road': ('c5_weatherstation', ()), 'spit': ('c5_whalebone', ('sand',)),
    'headland': ('c5_lookout', ()), 'breakwater': ('c5_stormbell', ()), 'high_meadow': ('c5_beehives', ('meadow',)), 'pine_stair': ('c5_shrinepost', ()),
    'foothills': ('c5_stonecircle', ()), 'river_run': ('c5_millwheel', ('bank',)), 'honey_hollow': ('c5_honeycart', ()), 'works_road': ('c5_handcar', ()),
    'signal_ridge': ('c5_semaphore', ()), 'far_gorge': ('c5_ropewinch', ()), 'ash_fields': ('c5_ashtree', ('ash',)), 'black_flow': ('c5_lavabomb', ('ash', 'rock')),
    'quarry': ('c5_derrick', ('rock',)), 'pine_cliffs': ('c5_totem', ()), 'gull_stacks': ('c5_figurehead', ('sand',)), 'storm_stair': ('c5_lightningrod', ()),
    'fumaroles': ('c5_gauge', ('ash',)), 'plantation': ('c5_dryrack', ()), 'fields': ('c5_scarecrow', ()),
}
PLANTS = ('tree', 'jtree', 'dtree', 'bigtree', 'palm', 'pine', 'fruit', 'bush', 'fern', 'flowers_', 'tallgrass', 'junglegrass', 'mushrooms', 'tuft', 'reeds', 'lily', 'hedge',
          'lawn_', 'stump', 'log', 'corn', 'wheat', 'vine')
SCENERY = PLANTS + ('rock', 'boulder', 'basalt', 'shard', 'lava_rock', 'cliff', 'edge', 'fence', 'chainfence', 'wall', 'ter_', 'lamp_glow', 'bridge', 'stair', 'gate', 'rim_',
                    'pool_', 'duel_', 'fount_s', 'arena', 'site_', 'jetty', 'pier', 'quay')
SETS = (('deckchair', 'parasol_'), ('log', 'parasol_'), ('boat_', 'parasol_'), ('towel_', 'parasol_'), ('boat_', 'deckchair'), ('crate', 'barrel'), ('st_crates', 'lamp'),
        ('hay', 'hay'), ('crate', 'crate'), ('barrel', 'barrel'), ('net_rack', 'boat_'), ('fishrack', 'fishrack'), ('stall_', 'stall_'), ('stall_', 'crate'), ('stall_', 'barrel'))
MOVABLE = ('bench', 'pump', 'planter_', 'bin', 'bike_rack', 'crate', 'barrel', 'pot', 'trough', 'picnic', 'bed_', 'stump', 'log')
THIN = ('lamp', 'sign', 'signpost', 'flagpole', 'pool_flag', 'statue', 'torch', 'notice', 'milestone', 'scope', 'bollard', 'mast', 'st_', 'p4_', 'stall_', 'tent_', 'crane', 'stack')   # tall or big things: what stands by them is layered, not cluttered
TOWN = ('town_north', 'church_hill', 'terraces', 'market', 'old_lanes', 'harbour', 'shipyard', 'fishers_row')     # the port town is package B's: nothing is moved there


def _cells(SM, o):
    m = SM[o[0]]
    fw, fd = m[4], m[5]
    if m[6] or fw <= 0 or fd <= 0:
        return []
    x0 = (o[1] - 8 * fw) // T
    y1 = (o[2] - 1) // T
    return [(x, y) for y in range(y1 - fd + 1, y1 + 1) for x in range(x0, x0 + fw)]


def _reach(M):
    w, h = M['w'], M['h']
    ok = lambda x, y: 0 <= x < w and 0 <= y < h and not M['block'][y][x] and M['terr'][y][x] >= 2
    q = [c for c in [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)] if ok(*c)]
    seen = set(q)
    while q:
        x, y = q.pop()
        for c in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if c not in seen and ok(*c):
                seen.add(c)
                q.append(c)
    return seen


def _body(SM, o):
    """The picture of a thing without its shadow: (x0, y0, x1, y1) in map pixels."""
    m = SM[o[0]]
    bw = min(m[2], 2 * m[8] + 1)
    return (o[1] - m[8], o[2] - m[3], o[1] - m[8] + bw, o[2])


def _over(a, b):
    ix = min(a[2], b[2]) - max(a[0], b[0])
    iy = min(a[3], b[3]) - max(a[1], b[1])
    if ix <= 0 or iy <= 0:
        return 0.0
    return ix * iy / float(min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1])))


def _fixed(M, keep, spots):
    f = set(keep) | set((s['x'], s['y']) for s in spots or []) | set((p['x'], p['y']) for p in M.get('places', []))
    f |= set((g[0], g[1] + 1) for g in M.get('signs', []) or []) | set((g[0], g[1]) for g in M.get('signs', []) or [])
    for d in M.get('doors', []):
        f |= {(d[2], d[3]), (d[2] - d[4], d[3] - d[5])}
    return f


# ───────────────────────── 1. the fountain ─────────────────────────
def quad_fountain(M, SM):
    old = [o for o in M['objs'] if o[0] == 'fountain']
    if not old:
        return
    o = old[0]
    F = c5_atlas.FOUNT
    M['objs'][:] = [q for q in M['objs'] if q is not o]
    x0, base = o[1] - F['cx'], o[2] + 2                       # the wall's front foot: 2 px before the last blocked row, as a round rim stands
    for (n, (xa, top)), dy in zip(sorted(F['slices'].items(), key=lambda kv: kv[1][0]), F['dy']):
        M['objs'].append((n, x0 + xa + SM[n][8], base - dy))
    cx0, row = x0 // T, (o[2] - 1) // T                       # round 5b: the cells it stands on are those of its ground plan (the step and the basin), nothing else
    for dx, dy in c5_marks.fountain_cells():
        M['block'][row + dy][cx0 + dx] = True
    LOG.append('%s: fountain as %d slices at %d,%d' % (M['id'], len(F['slices']), o[1], o[2]))


def swap_fountain(M, SM, name, spots, text):
    for i, o in enumerate(M['objs']):
        if o[0] != 'fountain':
            continue
        for x, y in _cells(SM, o):
            M['block'][y][x] = False
        fw, fd = SM[name][4], SM[name][5]
        left = (o[1] - 8 * fw + 8) // T
        ty = (o[2] - 1) // T
        for y in range(ty - fd + 1, ty + 1):
            for x in range(left, left + fw):
                M['block'][y][x] = True
        M['objs'][i] = (name, left * T + 8 * fw, o[2])
        LOG.append('%s: fountain -> %s' % (M['id'], name))
    for s in spots or []:
        if 'fountain' in s.get('text', ''):
            s['text'] = text


# ───────────────────────── 2. the wells ─────────────────────────
def swap_wells(M, SM, name, spots):
    n = 0
    for i, o in enumerate(M['objs']):
        if o[0] == 'well':
            M['objs'][i] = (name, o[1], o[2])
            n += 1
    if n:
        for s in spots or []:
            if re.search(r'\bwell\b', s.get('text', '')):
                s['text'] = re.sub(r'\b(old )?well\b', WELL_WORD[name], s['text'])
        LOG.append('%s: %d well -> %s' % (M['id'], n, name))


# ───────────────────────── 3. a landmark per road map ─────────────────────────
def landmark(M, SM, name, likes, fixed):
    if any(o[0] == name for o in M['objs']):
        return
    m = SM[name]
    fw, fd = m[4], m[5]
    w, h = M['w'], M['h']
    bw, bh = 2 * m[8] + 1, m[3]
    reach = _reach(M)
    path = [c for c in reach if M['terr'][c[1]][c[0]] in PATH] or list(reach)
    dist = {c: 0 for c in path}
    q = list(path)
    while q:                                                  # steps from the way, over any ground
        nq = []
        for x, y in q:
            for c in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if c not in dist and 0 <= c[0] < w and 0 <= c[1] < h and dist[(x, y)] < 6:
                    dist[c] = dist[(x, y)] + 1
                    nq.append(c)
        q = nq
    solid = [(o, _body(SM, o)) for o in M['objs'] if not SM[o[0]][6] and o[0] != 'lamp_glow']
    like = set(TI[k] for k in likes if k in TI)
    best = None
    for relax in (0, 1):
        for ty in range(6, h - 5):
            for tx in range(5, w - 5 - fw):
                cs = [(x, y) for y in range(ty - fd + 1, ty + 1) for x in range(tx, tx + fw)]
                ring = [(x, y) for y in range(ty - fd, ty + 2) for x in range(tx - 1, tx + fw + 1)]
                if any(M['block'][y][x] or M['terr'][y][x] < 2 or M['terr'][y][x] in PATH or (x, y) in fixed for x, y in cs):
                    continue
                if any(M['block'][y][x] or M['terr'][y][x] < 2 for x, y in ring) and not relax:
                    continue
                if any(c in fixed for c in ring):
                    continue
                front = [(x, ty + 1) for x in range(tx, tx + fw)]
                if not all(c in reach for c in front):
                    continue
                d = min(dist.get(c, 99) for c in cs)
                if d < 1 or d > 4:
                    continue
                X, Y = tx * T + 8 * fw, ty * T + T
                box = (X - bw // 2 - 6, Y - bh - 4, X + bw // 2 + 6, Y + 26)
                clash = False
                for o, b in solid:
                    if b[2] <= box[0] or b[0] >= box[2]:
                        continue
                    if o[0].startswith(PLANTS):
                        if Y - 14 < o[2] < Y + 34 and abs(o[1] - X) < bw // 2 + 14:      # a plant right before it, or in it
                            clash = True
                    elif box[1] < o[2] and b[1] < box[3]:
                        clash = True
                    if clash:
                        break
                if clash:
                    continue
                near = min([abs(p['x'] - tx) + abs(p['y'] - ty) for p in M.get('places', [])] + [99])
                if near < 4:
                    continue
                sc = abs(d - 2) * 3 + (abs(tx + fw / 2.0 - w / 2.0) + abs(ty - h / 2.0)) * 0.5
                if like and not all(M['terr'][y][x] in like for x, y in cs):
                    sc += 30
                if best is None or sc < best[0]:
                    best = (sc, tx, ty)
        if best:
            break
    if not best:
        LOG.append('%s: NO PLACE for %s' % (M['id'], name))
        return
    _, tx, ty = best
    cs = set((x, y) for y in range(ty - fd + 1, ty + 1) for x in range(tx, tx + fw))
    M['objs'][:] = [o for o in M['objs'] if not ((o[1] // T, (o[2] - 1) // T) in cs and (SM[o[0]][6] or not _cells(SM, o)) and o[0] != 'lamp_glow')]   # flowers under it
    for x, y in cs:
        M['block'][y][x] = True
    M['objs'].append((name, tx * T + 8 * fw, ty * T + T))
    LOG.append('%s: %s at %d,%d' % (M['id'], name, tx, ty))


# ───────────────────────── 4. props in each other's picture ─────────────────────────
def declutter(M, SM, fixed):
    def prop(o):
        m = SM[o[0]]
        return not m[6] and 0 < m[4] * m[5] <= 4 and not o[0].startswith(SCENERY) and not m[7]
    P = [o for o in M['objs'] if prop(o)]
    pairs = []
    for i in range(len(P)):
        ca = _cells(SM, P[i])
        for j in range(i + 1, len(P)):
            a, b = P[i], P[j]
            if abs(a[1] - b[1]) > 64 or abs(a[2] - b[2]) > 48:
                continue
            if any(a[0].startswith(s) and b[0].startswith(t) or b[0].startswith(s) and a[0].startswith(t) for s, t in SETS):
                continue
            cb = _cells(SM, b)
            if min(max(abs(x - u), abs(y - v)) for x, y in ca for u, v in cb) > 1:
                continue
            if a[0].startswith(THIN) or b[0].startswith(THIN):
                continue
            if _over(_body(SM, a), _body(SM, b)) > 0.4:
                pairs.append((a, b))
    gone = set()
    for a, b in pairs:
        if id(a) in gone or id(b) in gone:
            continue
        cand = [o for o in (a, b) if o[0].startswith(MOVABLE) and o[0] != 'lamp']
        if not cand:
            continue
        o = min(cand, key=lambda q: (SM[q[0]][2] * SM[q[0]][3]))     # the smaller one gives way
        other = b if o is a else a
        m = SM[o[0]]
        fw, fd = m[4], m[5]
        cs0 = _cells(SM, o)
        tx0, ty0 = cs0[0][0], cs0[-1][1]
        for x, y in cs0:
            M['block'][y][x] = False
        rest = [(q, _body(SM, q)) for q in M['objs'] if q is not o and not SM[q[0]][6] and q[0] != 'lamp_glow' and abs(q[1] - o[1]) < 160 and abs(q[2] - o[2]) < 160]
        reach = _reach(M)
        done = None
        for r in (2, 3, 4):
            for dx, dy in sorted(((dx, dy) for dx in range(-r, r + 1) for dy in range(-r, r + 1) if max(abs(dx), abs(dy)) == r), key=lambda v: (abs(v[1]), abs(v[0]), v)):
                tx, ty = tx0 + dx, ty0 + dy
                cs = [(x, y) for y in range(ty - fd + 1, ty + 1) for x in range(tx, tx + fw)]
                if any(not (2 <= x < M['w'] - 2 and 2 <= y < M['h'] - 2) or M['block'][y][x] or M['terr'][y][x] != M['terr'][cs0[0][1]][cs0[0][0]] or (x, y) in fixed for x, y in cs):
                    continue
                q = (o[0], tx * T + 8 * fw, ty * T + T)
                bq = _body(SM, q)
                if any(_over(bq, bb) > 0.12 for _, bb in rest):
                    continue
                for x, y in cs:
                    M['block'][y][x] = True
                r2 = _reach(M)
                if (reach - r2) - set(cs) or not any(c in r2 for x, y in cs for c in ((x, y + 1), (x - 1, y), (x + 1, y), (x, y - 1))):
                    for x, y in cs:
                        M['block'][y][x] = False
                    continue
                done = q
                break
            if done:
                break
        k = [i for i, q in enumerate(M['objs']) if q is o][0]
        if done:
            M['objs'][k] = done
            LOG.append('%s: %s moved %d,%d -> %d,%d (stood in the picture of %s)' % (M['id'], o[0], tx0, ty0, done[1] // T, (done[2] - 1) // T, other[0]))
        else:
            for x, y in cs0:
                M['block'][y][x] = True
            LOG.append('%s: %s at %d,%d stays in the picture of %s (no free place near)' % (M['id'], o[0], tx0, ty0, other[0]))
        gone.add(id(o))


# ───────────────────────── 5. the second ladder board ─────────────────────────
def ladder(M, fixed):
    """Two cells side by side on the court of the Duel Terraces for the board the game sets there (99y-ladder-terraces.js)."""
    reach = _reach(M)
    for tx, ty in ((52, 43), (51, 43), (62, 48), (53, 48), (60, 48)):
        cs = [(tx, ty), (tx + 1, ty)]
        if any(M['block'][y][x] or (x, y) in fixed or M['terr'][y][x] < 2 for x, y in cs):
            continue
        front = (tx + 1, ty + 1)
        if front not in reach or M['block'][front[1]][front[0]]:
            continue
        for x, y in cs:
            M['block'][y][x] = True
        cut = (reach - _reach(M)) - set(cs)
        for x, y in cs:
            M['block'][y][x] = False                          # the game blocks them when it sets the board
        if cut:
            continue
        M['objs'][:] = [o for o in M['objs'] if (o[1] // T, (o[2] - 1) // T) not in cs or o[0] == 'lamp_glow']
        LADDER[:] = [M['id'], tx, ty]
        LOG.append('%s: ladder board cells %d,%d' % (M['id'], tx, ty))
        return
    LOG.append('%s: NO PLACE for the ladder board' % M['id'])


def apply(M, SM, keep=(), spots=None):
    mid = M['id']
    fixed = _fixed(M, keep, spots)
    if mid == QUAD:
        quad_fountain(M, SM)
    if mid in FOUNT_REPL:
        swap_fountain(M, SM, FOUNT_REPL[mid][0], spots, FOUNT_REPL[mid][1])
    if mid in WELL_REPL:
        swap_wells(M, SM, WELL_REPL[mid], spots)
    if mid not in TOWN:
        declutter(M, SM, fixed)
    if mid in LANDMARK:
        landmark(M, SM, LANDMARK[mid][0], LANDMARK[mid][1], fixed)
    if mid == 'campus_west':
        ladder(M, fixed)
