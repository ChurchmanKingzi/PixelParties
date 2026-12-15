# -*- coding: utf-8 -*-
"""Layouts laid over a built first map (export.py calls them once the map's named spots are taken, so no spot moves):

  duel_tables(M, SM) every map: the big duel table where the small one stood
  terraces(M, SM)   campus_west: the Duel Terraces, lawn terraces down the slope south of the arena
  pool(M, SM)       campus_sw: the tiled fifty-metre basin with its deck
  arena_lawn(M, SM) campus_west: mown stripes, hedges and beds round the arena

Each works in the cells of the BUILT map: it clears what grew or stood in its zone (never a house, the arena, a sign or a
lamp unless named), repaves, sets its pieces and their collision. Cells in KEEP (figures the story stands there, booths,
named spots, the place's own cell) stay open; the function prints a line and leaves the piece out if one would be covered.
This file is not a sprite source (objects.atlas skips it): changing a layout renders nothing anew."""
from tiles import TI

T = 16
# what a zone may clear away
SOFT = ('tree', 'jtree', 'dtree', 'bigtree', 'palm', 'pine', 'fruit', 'bush', 'fern', 'flowers_', 'tallgrass', 'junglegrass', 'rock', 'mushrooms', 'tuft', 'reeds', 'lily',
        'stump', 'log', 'hedge', 'towel_', 'parasol_', 'deckchair', 'duel_table', 'bed_', 'planter_', 'bench', 'bin')


# Cells the story sets figures on (the [map, x, y] triples in academy/src) and the travel booths: they stay open.
KEEP = {
    'campus_west': [(37, 40), (37, 41), (5, 46), (5, 47), (51, 40), (51, 41),   # booths
        (5, 46), (7, 48), (8, 43), (13, 47), (16, 50), (18, 46), (20, 44), (23, 48), (24, 41), (25, 46), (26, 45), (26, 46), (37, 40), (38, 43), (39, 41), (40, 44), (41, 43), (52, 44), (53, 47), (54, 46), (54, 51), (56, 46), (57, 40), (57, 42), (57, 43), (57, 44), (57, 48), (58, 46), (59, 45), (60, 44), (60, 47), (62, 44), (63, 46), (69, 30)],
    'campus_sw': [(12, 11), (12, 12), (41, 11), (41, 12), (61, 34), (61, 35), (61, 15), (61, 16),   # booths
        (12, 11), (20, 18), (30, 25), (39, 14), (40, 12), (41, 11), (41, 15), (42, 15), (42, 16), (46, 17), (56, 17), (57, 35), (58, 16), (59, 15), (61, 15), (61, 34)],
}


PLANTS = ('tree', 'jtree', 'dtree', 'bigtree', 'palm', 'pine', 'fruit', 'bush', 'fern', 'flowers_', 'tallgrass', 'junglegrass', 'mushrooms', 'tuft', 'reeds', 'stump', 'log')      # what a new table may take the place of
TREES = ('tree', 'jtree', 'dtree', 'bigtree', 'palm', 'pine', 'fruit')


class Zone:
    def __init__(self, M, SM, keep=()):
        self.M, self.SM = M, SM
        self.objs, self.block, self.terr, self.deco = M['objs'], M['block'], M['terr'], M['deco']
        self.W, self.H = M['w'], M['h']
        self.keep = set(keep)
        self.left = []

    def cells(self, o):
        m = self.SM[o[0]]
        fw, fd = m[4], m[5]
        if m[6] or fw <= 0 or fd <= 0:
            return []
        x0 = (o[1] - 8 * fw) // T
        y1 = (o[2] - 1) // T
        return [(x, y) for y in range(y1 - fd + 1, y1 + 1) for x in range(x0, x0 + fw)]

    def at(self, o):
        m = self.SM[o[0]]
        return (o[1] // T, (o[2] - 1) // T)

    def clear(self, inside, also=(), only=None):
        """Removes every soft thing standing in the zone (`inside(x, y)`); its cells are open again. Lamps keep their glow."""
        gone = []
        for o in self.objs:
            if not o[0].startswith(tuple(only) if only else SOFT + tuple(also)):
                continue
            cs = self.cells(o) or [self.at(o)]
            if any(inside(x, y) for x, y in cs):
                gone.append(o)
        ids = set(id(o) for o in gone)
        for o in gone:
            for x, y in self.cells(o):
                if 0 <= x < self.W and 0 <= y < self.H:
                    self.block[y][x] = False
        self.objs[:] = [o for o in self.objs if id(o) not in ids]
        self._own = None
        return len(gone)

    def own(self):
        if getattr(self, '_own', None) is None:
            self._own = set(c for o in self.objs for c in self.cells(o))
        return self._own

    def pave(self, cells, kind='plaza', water=False):
        t = TI[kind]
        for x, y in cells:
            self.terr[y][x] = t
            self.deco[y][x] = 0
            self.block[y][x] = bool(water) or (x, y) in self.own()

    def put(self, name, tx, ty, block=True, dx=0, dy=0, must=True):
        """Sets `name` with its foot's left cell at tx and its front row at ty (dx, dy: pixels off that). -> True if it stands."""
        if name not in self.SM:
            self.left.append((name, tx, ty, 'no sprite'))
            return False
        m = self.SM[name]
        fw, fd = max(1, m[4]), max(1, m[5])
        flat = bool(m[6])
        cs = [] if (flat or not block) else [(x, y) for y in range(ty - fd + 1, ty + 1) for x in range(tx, tx + fw)]
        bad = [c for c in cs if c in self.keep or self.block[c[1]][c[0]] or self.terr[c[1]][c[0]] < 2]
        if bad:
            self.left.append((name, tx, ty, bad[:3]))
            return False
        for x, y in cs:
            self.block[y][x] = True
        self._own = None
        self.objs.append((name, tx * T + 8 * (m[4] if m[4] > 0 else 1) + dx, ty * T + T + dy))
        return True

    def lamp(self, tx, ty):
        if self.put('lamp', tx, ty):
            self.objs.append(('lamp_glow', tx * T + 8, ty * T + T + 20))

    def tryput(self, name, tx, ty):
        """put(), taken back if a walk would be cut by it."""
        before = _reach(self)
        n = len(self.objs)
        if not self.put(name, tx, ty):
            return False
        m = self.SM[name]
        cs = set((x, y) for y in range(ty - max(1, m[5]) + 1, ty + 1) for x in range(tx, tx + max(1, m[4])))
        if (before - _reach(self)) - cs:
            del self.objs[n:]
            if not m[6]:
                for x, y in cs:
                    self.block[y][x] = False
            self._own = None
            self.left.append((name, tx, ty, 'would cut a walk'))
            return False
        return True

    def trylamp(self, tx, ty):
        if self.tryput('lamp', tx, ty):
            self.objs.append(('lamp_glow', tx * T + 8, ty * T + T + 20))

    def report(self, what):
        for l in self.left:
            print('%s: left out %s at %s,%s: %s' % ((what,) + tuple(l)))


TER_MAP = 'campus_west'


# ───────────────────────── duel tables everywhere ─────────────────────────
def _hash(a, b, c=0):
    n = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791)
    n = (n ^ (n >> 13)) * 1274126177 & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff) / 65536.0


def _reach(Z):
    ok = lambda x, y: 0 <= x < Z.W and 0 <= y < Z.H and not Z.block[y][x] and Z.terr[y][x] >= 2
    q = [c for c in [(x, y) for x in range(Z.W) for y in (0, Z.H - 1)] + [(x, y) for y in range(Z.H) for x in (0, Z.W - 1)] if ok(*c)]
    seen = set(q)
    while q:
        x, y = q.pop()
        for c in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if c not in seen and ok(*c):
                seen.add(c)
                q.append(c)
    return seen


def duel_tables(M, SM, keep=(), spots=()):
    """Every small open-air duel table of old (duel_table, two cells) becomes the big one for two (w9_duel: five cells by
    two), as near to where it stood as there is room: plants in its way go, nothing else is touched (the parasol and
    the bench beside it stay), no
    cell in `keep` is covered and no walk is cut. A table that has a named spot stays free for the player and the spot
    stays a free cell right at it (the table is set so that it is; if there is no such place, the spot goes along); of the others
    about half have a game going on."""
    Z = Zone(M, SM, keep)
    old = [o for o in Z.objs if o[0] == 'duel_table']
    if not old:
        return
    spot_list = [s_ for s_ in spots if isinstance(s_, dict)]
    spots = set((s_['x'], s_['y']) for s_ in spot_list)
    for o in old:
        cs0 = Z.cells(o)
        tx, ty = cs0[0]
        Z.objs[:] = [p for p in Z.objs if p is not o]
        for x, y in cs0:
            Z.block[y][x] = False
        Z._own = None
        before = _reach(Z)
        near_spot = any(abs(sx - tx - 0.5) <= 2.5 and abs(sy - ty) <= 2 for sx, sy in spots)
        name = 'duel_table_big' if near_spot or _hash(tx, ty, len(M['id'])) < 0.45 else 'duel_table_p%d' % (1 + int(_hash(tx, ty, 7) * 6))
        done = False
        mine0 = [s_ for s_ in spot_list if abs(s_['x'] - tx - 0.5) <= 2.5 and abs(s_['y'] - ty) <= 2]
        # its named spot is a free cell one can walk to, right at the table: best in front of it, else at an end or behind
        ring = lambda x0, y1, sx, sy: x0 - 1 <= sx <= x0 + 4 and y1 - 2 <= sy <= y1 + 1 and not (x0 <= sx <= x0 + 3 and y1 - 1 <= sy <= y1)
        off = lambda d: 0 if all(s_['y'] == ty + d[1] + 1 and tx + d[0] <= s_['x'] <= tx + d[0] + 3 for s_ in mine0) else \
            0.5 if all(ring(tx + d[0], ty + d[1], s_['x'], s_['y']) for s_ in mine0) else 1
        cand = sorted(((dx, dy) for dx in range(-10, 9) for dy in range(-7, 8)), key=lambda d: (off(d) if abs(d[0]) + abs(d[1]) <= 6 else 1, abs(d[0] + 1.5) + abs(d[1]) * 1.5))
        for dx, dy in cand:
            x0, y1 = tx + dx, ty + dy
            cs = [(x, y) for y in (y1 - 1, y1) for x in range(x0, x0 + 4)]
            if any(not (1 <= x < Z.W - 1 and 1 <= y < Z.H - 1) or (x, y) in Z.keep or Z.terr[y][x] < 2 for x, y in cs):
                continue
            inside = lambda x, y: (x, y) in cs
            hard = [p for p in Z.objs if any(c in cs for c in (Z.cells(p) or ([Z.at(p)] if not SM[p[0]][6] else []))) and not p[0].startswith(PLANTS)]
            if hard or any(Z.block[y][x] and (x, y) not in Z.own() for x, y in cs):
                continue
            px, py = x0 * T + 32, y1 * T + T                    # no roof or crown of something that stays may stand in front of it
            if any(not SM[p[0]][6] and not (p[0].startswith(PLANTS) and (Z.at(p) in cs or SM[p[0]][3] <= 28)) and p[2] > py and abs(p[1] - px) < SM[p[0]][2] / 2 + 20 and p[2] - SM[p[0]][3] < py + 12 for p in Z.objs):
                continue
            was = [(x, y) for x, y in cs if not Z.block[y][x]]
            for x, y in was:
                Z.block[y][x] = True
            lost = (before - _reach(Z)) - set(cs)
            for x, y in was:
                Z.block[y][x] = False
            if lost:
                continue
            Z.clear(inside, only=PLANTS)
            Z.objs[:] = [p for p in Z.objs if not (SM[p[0]][6] and p[0].startswith(('towel_', 'flowers_', 'tuft', 'mushrooms')) and (p[1] // T, (p[2] - 1) // T) in cs)]
            done = Z.put(name, x0, y1)
            if done:
                for x, y in cs:                               # the ground's own tufts and flowers under it go
                    Z.deco[y][x] = 0
                for s_ in mine0:                              # a spot the table could not stay beside goes along to a free cell at it
                    if not ring(x0, y1, s_['x'], s_['y']):
                        now = _reach(Z)
                        free = sorted((abs(x - x0 - 1.5) + (0 if y == y1 + 1 else 3), x, y) for x in range(x0 - 1, x0 + 5) for y in range(y1 - 2, y1 + 2)
                                      if ring(x0, y1, x, y) and (x, y) in now and ((x, y) not in Z.keep or (x, y) in spots))
                        if not free:
                            print('duel_tables: %s: spot %s at %d,%d has no free cell at its table %d,%d' % (M['id'], s_.get('id'), s_['x'], s_['y'], x0, y1))
                            continue
                        print('duel_tables: %s: spot %s moves %d,%d -> %d,%d' % (M['id'], s_.get('id'), s_['x'], s_['y'], free[0][1], free[0][2]))
                        Z.keep.discard((s_['x'], s_['y']))
                        s_['x'], s_['y'] = free[0][1], free[0][2]
                        Z.keep.add((free[0][1], free[0][2]))
                break
        if not done:
            print('duel_tables: %s: no room for the table of %d,%d' % (M['id'], tx, ty))


# ───────────────────────── the Duel Terraces ─────────────────────────
# South of the arena the ground falls away to the south in three lawn terraces, each held by a low sandstone wall that
# steps a row here and there as the slope does: the upper one with the paved court where people meet, two more below,
# the lowest open to the south over a border of shrubs. The map is ten rows longer to the south for them (extend_south).
TER_ROWS = 10
#           wall: [(row, x from, x to), ...] sections west to east            its flights of steps: [(x from, x to), ...]
# Round 8: nothing stands in the row right above a wall - the wall's picture rises ten pixels over its row and was painted
# over the feet of tables, stools, players and onlookers (verify_clip `crest`). The top wall starts east of the statue.
WALLS = [([(42, 44, 66)], [(54, 59)]),
         ([(49, 35, 46), (48, 47, 59), (49, 60, 68)], [(39, 41), (55, 59)]),
         ([(54, 36, 43), (55, 44, 60), (54, 61, 68)], [(50, 53), (61, 63)])]
TER = dict(court=(53, 43, 63, 47), x0=34, x1=68, top=42)
#          table (left cell, front row, free for the player?)
TABLES = [(44, 44, 0), (49, 46, 1), (64, 44, 0), (65, 47, 0),
          (35, 52, 0), (43, 52, 1), (55, 53, 0), (60, 51, 0),
          (36, 57, 0), (41, 60, 0), (46, 58, 0), (52, 60, 1), (57, 58, 0), (63, 57, 1), (64, 60, 0)]
SHADES = [('parasol_red', 50, 44), ('parasol_blue', 45, 50), ('parasol_teal', 66, 52), ('parasol_yellow', 48, 56), ('parasol_red', 65, 55)]
FANS = [('duel_fan_3', 45, 45), ('duel_fan_3', 67, 45), ('duel_fan_1', 57, 51), ('duel_fan_2', 58, 59), ('duel_fan_4', 42, 61),
        ('duel_fan_1', 37, 58), ('duel_fan_3', 66, 61)]


def extend_south(M, SM, n=TER_ROWS):
    """The map grows n rows to the south. Nothing moves: the old last row keeps its cells, and every cell that was open in
    it (the way over the edge to the map below) is open in each new row under it, on the same ground; the rest of the new
    rows is the wood that stood along the edge."""
    W, H0 = M['w'], M['h']
    last = H0 - 1
    free = [not M['block'][last][x] and M['terr'][last][x] >= 2 for x in range(W)]
    names = [k for k in ('tree0', 'tree1', 'palm0', 'palm1', 'tree0', 'tree1') if k in SM]
    for k in range(n):
        y = H0 + k
        M['terr'].append(list(M['terr'][last]))
        M['deco'].append([0] * W)
        M['block'].append([not f for f in free])
        for x in range(W):
            if not free[x] and M['terr'][last][x] >= 2 and _hash(x, y, 11) < 0.6:
                M['objs'].append((names[int(_hash(x, y, 12) * len(names))], x * T + 8, y * T + T))
    M['h'] = H0 + n
    return H0


def terraces(M, SM, keep=()):
    Z = Zone(M, SM, keep)
    P = TER
    H = M['h']
    x0, x1 = P['x0'], P['x1']
    rim = H - 1                                               # the map's last row: its open cells are the way to the map below
    wall = {}
    for secs, flights in WALLS:
        for wy, a, b in secs:
            for x in range(a, b + 1):
                wall[x] = wall.get(x, []) + [wy]
    zone = set()
    for x in range(x0, x1 + 1):
        top = min(wall.get(x, [H]))
        if x >= 42:
            top = P['top']
        for y in range(top, rim):
            zone.add((x, y))
    zone |= {(41, 42), (67, 42)}
    zone = set(c for c in zone if Z.terr[c[1]][c[0]] >= 2)
    inz = lambda x, y: (x, y) in zone
    loose = [o for o in Z.objs if o[0] in ('bench', 'bike_rack') and any(inz(*c) for c in Z.cells(o))]
    Z.clear(inz, also=('lamp', 'bike_rack'))
    Z.objs[:] = [o for o in Z.objs if not (o[0] == 'lamp_glow' and inz(o[1] // T, (o[2] - 21) // T))]
    Z.objs[:] = [o for o in Z.objs if not (SM[o[0]][6] and inz(o[1] // T, (o[2] - 1) // T))]      # what lay flat on the old ground
    # the wood's last row to the south becomes a border of low shrubs: the terraces look out over it
    row = [o for o in Z.objs if o[0].startswith(TREES) and Z.cells(o) and all(y == rim and x0 <= x <= x1 for x, y in Z.cells(o))]
    ids = set(id(o) for o in row)
    Z.objs[:] = [o for o in Z.objs if id(o) not in ids]
    Z._own = None
    for x in range(x0, x1 + 1):                               # low shrubs: they hide nothing of the tables before them
        if Z.block[rim][x]:
            Z.objs.append((('bush_f', 'bush', 'bush_berry', 'bush2')[int(_hash(x, rim, 3) * 4)], x * T + 8, rim * T + T))
    Z._own = None
    Z.pave(zone, 'grass')
    cx0, cy0, cx1, cy1 = P['court']
    Z.pave([(x, y) for y in range(cy0, cy1 + 1) for x in range(cx0, cx1 + 1)], 'plaza')
    stairs, walls = set(), set()
    for secs, flights in WALLS:
        st = set(x for a, b in flights for x in range(a, b + 1))
        cells = [(x, wy) for wy, a, b in secs for x in range(a, b + 1)]
        # round 7: a free end of the wall is a pier (it used to run out in a slanted cut, one cell beyond the wall), and where
        # the wall steps a row, the section nearer the eye ends in a taller pier that closes the other one too
        pier = {}
        (wy0, a0, _), (wy1, _, b1) = secs[0], secs[-1]
        if inz(a0 - 1, wy0) or a0 - 1 >= 41:
            pier[(a0, wy0)] = 'ter_edge_l0'
        if b1 + 1 < M['w'] - 1:
            pier[(b1, wy1)] = 'ter_edge_r0'
        for (ya, _, ba), (yb, ab, _) in zip(secs, secs[1:]):
            if ya > yb:
                pier[(ba, ya)] = 'ter_edge_r1'
            elif yb > ya:
                pier[(ab, yb)] = 'ter_edge_l1'
        for x, wy in cells:
            walls.add((x, wy))
            if x in st:
                Z.objs.insert(0, ('ter_steps' + ('' if x - 1 in st and x + 1 in st else '_r' if x - 1 in st else '_l'), x * T + 8, wy * T + T + 1))
                stairs.add((x, wy))
                Z.pave([(x, wy - 1), (x, wy), (x, wy + 1), (x, wy + 2)], 'plaza')      # a paved landing at the head and at the foot
            else:
                Z.put(pier.get((x, wy), 'ter_edge'), x, wy)
    # the paved way down the middle: from the court by the middle flights to the lowest terrace
    Z.pave([(x, y) for x in range(55, 60) for y in range(49, 51)] + [(x, y) for x in range(50, 54) for y in range(52, 55)] + [(x, 51) for x in range(50, 60)], 'plaza')
    n = 0
    for tx, ty, free in TABLES:
        n += 1
        name = 'duel_table_big' if free else 'duel_table_p%d' % (1 + (n * 5) % 6)
        cs = [(x, y) for y in (ty - 1, ty) for x in range(tx, tx + 4)]
        if any(c in walls or c in stairs or not inz(*c) for c in cs):
            Z.left.append((name, tx, ty, 'on a wall'))
            continue
        if Z.tryput(name, tx, ty):
            Z.pave([c for c in cs if Z.terr[c[1]][c[0]] != TI['plaza']], 'plaza')
    for name, x, y in SHADES + FANS + [('ter_board', 61, 43), ('planter_pink', 51, 43), ('planter_pink', 60, 43), ('bed_pink', 42, 43), ('bush', 46, 50),
                                       ('planter_yellow', 49, 56), ('planter_yellow', 54, 56), ('bush', 43, 55), ('bed_yellow', 35, 50)]:
        if inz(x, y) and (x, y) not in walls and (x, y) not in stairs:
            Z.tryput(name, x, y)
    for x, y in ((51, 45), (48, 43), (67, 50), (40, 56), (55, 56), (68, 58), (49, 61)):   # (none before the results board, none at the foot of a flight)
        if (x, y) not in walls and (x, y) not in stairs:
            Z.trylamp(x, y)
    for o in loose:                                           # the bench and the bicycle stand that stood here move to the edge of the court
        for x, y in (((61, 47), (58, 44), (50, 44)) if o[0] == 'bench' else ((46, 39), (50, 39), (45, 40), (49, 40))):   # (the bicycle stand: clear of the wall's crest)
            if Z.tryput(o[0], x, y):
                break
        else:
            Z.left.append((o[0], 0, 0, 'no place'))
    foot = set((x, y + 1) for x, y in walls)
    for x, y in sorted(zone):                                 # flowers in the grass at the foot of the walls and along the shrubs
        if Z.terr[y][x] == TI['grass'] and not Z.block[y][x] and (x, y) not in stairs and (x, y) not in walls:
            h = _hash(x, y, 5)
            if (((x, y) in foot or y == rim - 1) and h < 0.22) or h < 0.05:
                Z.objs.insert(0, (('flowers_white', 'flowers_yellow', 'flowers_pink', 'flowers_purple')[int(_hash(x, y, 9) * 4)], x * T + 8, y * T + T))
    Z.report('terraces')
    return stairs | walls


# ───────────────────────── the pool ─────────────────────────
POOL_MAP = 'campus_sw'
POOL = dict(x0=36, y0=19, w=18, h=6, deck=(32, 15, 58, 28))


def pool(M, SM, keep=()):
    Z = Zone(M, SM, keep)
    P = POOL
    wx0, wy0, ww, wh = P['x0'], P['y0'], P['w'], P['h']
    dx0, dy0, dx1, dy1 = P['deck']
    rect = lambda x, y: dx0 <= x <= dx1 and dy0 + 2 <= y <= dy1
    Z.clear(rect)
    Z.clear(lambda x, y: dx0 <= x <= dx1 and dy1 < y <= dy1 + 3, only=TREES)      # no crown hangs over the deck from the south
    Z.pave([(x, y) for y in range(dy0, dy1 + 1) for x in range(dx0, dx1 + 1)], 'plaza')
    Z.pave([(x, y) for y in range(wy0, wy0 + wh) for x in range(wx0, wx0 + ww)], 'sea', water=True)
    Z.objs.insert(0, ('pool_basin', (wx0 - 1) * T + (ww + 2) * 8, (wy0 + wh + 1) * T))
    for i in range(wh):                                       # a starting block at the shallow end of every lane
        Z.put('pool_block', wx0 - 1, wy0 + i, dy=-2)
    Z.objs.append(('pool_ladder', (wx0 + 3) * T + 8, wy0 * T + 6))                       # hand rails over the coping (they block nothing)
    Z.objs.append(('pool_ladder', (wx0 + ww - 4) * T + 8, (wy0 + wh) * T + 8))
    Z.put('pool_tower', wx0 + ww + 1, wy0 + 3)                # the deep end
    Z.put('pool_guard', wx0 + 12, wy0 - 2)
    Z.put('pool_ring', wx0 - 1, wy0 - 2)                      # (round 8: it hung behind the diving tower; the fifth pennant stood in the tower too)
    for i, x in enumerate((wx0 + 1, wx0 + 4, wx0 + 7, wx0 + 15)):
        Z.put('pool_flag_' + ('red', 'blue', 'yellow', 'teal', 'purple')[i], x, wy0 - 2)
    Z.put('pool_shower', dx1 - 1, wy0); Z.put('pool_shower', dx1, wy0)
    cols = ('blue', 'yellow', 'red', 'teal')
    for i, x in enumerate((wx0, wx0 + 4, wx0 + 12, wx0 + 16)):                           # the loungers south of the basin, two under each umbrella
        Z.put('deckchair', x, wy0 + wh + 3); Z.put('parasol_' + cols[i], x + 1, wy0 + wh + 2); Z.put('deckchair', x + 2, wy0 + wh + 3)
    for y in (wy0 + 1, wy0 + 4):                              # ... and west of it
        Z.put('deckchair', dx0, y); Z.put('deckchair', dx0 + 1, y)
    Z.put('parasol_red', dx0, wy0 + 2)
    Z.put('deckchair', dx1 - 1, wy0 + wh + 1); Z.put('deckchair', dx1, wy0 + wh + 1); Z.put('parasol_blue', dx1, wy0 + wh - 1)
    flat = lambda n, x, y, ox=0, oy=0: Z.objs.insert(1, (n, x * T + 8 + ox, y * T + T + oy))
    flat('towel_red', wx0 + 8, wy0 + wh + 3); flat('towel_teal', wx0 + 10, wy0 + wh + 3, 2, -3); flat('towel_yellow', dx0 + 1, wy0 + wh + 1)
    flat('towel_blue', dx1 - 2, wy0 + 3)
    flat('wet_steps', wx0 + 3, wy0 - 1, 6, 4); flat('wet_steps', wx0 + ww - 4, wy0 + wh + 2, -4, 0); flat('wet_steps', wx0 + 9, wy0 + wh + 2, 3, -6)
    flat('swim_ring', wx0 + 6, wy0 + wh + 1, 0, -2); flat('beach_ball', wx0 + 11, wy0 + wh + 2, 4, -4); flat('pool_bag', wx0 + 7, wy0 + wh + 3, 5, -3)
    flat('pool_bag', dx0 + 1, wy0 + 5, 0, 0); flat('beach_ball', dx1 - 1, wy0 + wh + 2, 0, 0); flat('swim_ring', wx0 + ww, wy0 - 1, 0, 0)
    Z.report('pool')
    return Z


# ───────────────────────── the lawn round the arena ─────────────────────────
def arena_lawn(M, SM, skip=()):
    """The plain grass round the arena gets a mown look: light and dark stripes running diagonally in bands two cells wide,
    the arena's shade in dither along its east and south-east foot, tufts and a few flowers at the edges of the lawn.
    Flat decals only: nothing is blocked, no cell changes. `skip`: cells that are something else now (the terraces)."""
    objs, block, terr = M['objs'], M['block'], M['terr']
    W, H = M['w'], min(M['h'], 53)                             # the arena stands where it stood before the map grew to the south
    start = next(((x, y) for d in range(0, 12) for x, y in ((W // 2 + d, H // 2), (W // 2 - d, H // 2), (W // 2, H // 2 - d), (W // 2, H // 2 + d)) if block[y][x]), None)
    if not start or 'lawn_a' not in SM:
        return 0
    arena, q = {start}, [start]
    while q:                                                  # the arena's own cells: the blocked land that hangs together round the middle of the map
        x, y = q.pop()
        for c in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if c not in arena and 0 <= c[0] < W and 0 <= c[1] < H and block[c[1]][c[0]] and terr[c[1]][c[0]] >= 2 and abs(c[0] - W // 2) < 26 and abs(c[1] - H // 2 + 4) < 20:
                arena.add(c); q.append(c)
    g = TI['grass']
    taken = set((o[1] // T, (o[2] - 1) // T) for o in objs)
    lawn = [(x, y) for y in range(2, H - 2) for x in range(2, W - 2)
            if terr[y][x] == g and not block[y][x] and (x, y) not in skip and any((x + dx, y + dy) in arena for dx in range(-7, 8) for dy in range(-7, 8) if dx * dx + dy * dy <= 56)]
    new = []
    for x, y in lawn:
        new.append((('lawn_b', 'lawn_ba', 'lawn_a', 'lawn_ab')[(x + y) % 4] if 'lawn_ab' in SM else ('lawn_a' if ((x + y) // 2) % 2 else 'lawn_b'), x * T + 8, y * T + T))   # stripes two cells wide, their edges straight diagonals
        if any((x + dx, y + dy) in arena for dx, dy in ((-1, 0), (-1, -1), (0, -1), (-2, -1), (-2, 0), (-1, -2))):
            new.append(('lawn_shade', x * T + 8, y * T + T))
        hsh = (x * 73 + y * 151) % 37
        edge = any(terr[y + dy][x + dx] != g for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        if (x, y) not in taken and ((edge and hsh % 5 == 0) or hsh == 3):
            new.append(('lawn_tuft' if hsh % 3 else ('flowers_white', 'flowers_yellow')[hsh % 2], x * T + 8, y * T + T))
    objs[:0] = new                                            # under every other flat thing
    return len(lawn)


# ───────────────────────── round 8: the harbour's lower quay ─────────────────────────
# The cobbled quay above the beach lay empty. Dock things stand on it now, spaced: a crane, fish crates, buoys, nets along
# its land side, bollards along the water side - the lane down its middle and the road to the jetty stay free. Set once the
# map is laid out (export.py), so nothing else on the map shifts; a thing whose cells are taken or kept is left out.
QUAY = {'harbour': (('crane', 17, 31), ('p4_fishcrates', 26, 31), ('p4_buoys', 29, 31), ('crate_ne', 32, 31), ('p4_nets', 42, 31), ('st_crates', 33, 33),
                    ('bollard', 16, 34), ('bollard', 21, 34), ('bollard', 31, 34), ('bollard', 43, 34), ('bollard', 47, 34))}


def quay(M, SM, keep):
    out = []
    for name, x, y in QUAY.get(M['id'], ()):
        if name not in SM:
            continue
        fw = max(1, SM[name][4])
        cs = [(x + i, y) for i in range(fw)]
        if any(not (0 <= cx < M['w'] and 0 <= cy < M['h']) or M['block'][cy][cx] or M['deco'][cy][cx] or (cx, cy) in keep or M['terr'][cy][cx] != M['terr'][y][x] for cx, cy in cs):
            out.append((name, x, y))
            continue
        if any((cx + dx, cy + dy) in keep for cx, cy in cs for dx, dy in ((0, 1), (0, -1))):
            out.append((name, x, y))
            continue
        M['objs'].append((name, x * T + 8 * fw, (y + 1) * T))
        for cx, cy in cs:
            M['block'][cy][cx] = True
    return out
