# -*- coding: utf-8 -*-
"""Layouts laid over a built first map (export.py calls them once the map's named spots are taken, so no spot moves):

  terraces(M, SM)   campus_west: the Duel Terraces, three levels down the slope east of the arena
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
    'campus_west': [(37, 40), (37, 41), (5, 46), (5, 47), (53, 42), (53, 43),   # booths
        (5, 46), (7, 48), (8, 43), (13, 47), (16, 50), (18, 46), (20, 44), (23, 48), (24, 41), (25, 46), (26, 45), (26, 46), (37, 40), (38, 43), (39, 41), (40, 44), (41, 43), (52, 44), (53, 42), (53, 47), (54, 46), (54, 51), (56, 46), (57, 40), (57, 42), (57, 43), (57, 44), (57, 48), (58, 46), (59, 45), (60, 44), (60, 47), (62, 44), (63, 46), (69, 30)],
    'campus_sw': [(12, 11), (12, 12), (41, 11), (41, 12), (61, 34), (61, 35), (61, 15), (61, 16),   # booths
        (12, 11), (20, 18), (30, 25), (39, 14), (40, 12), (41, 11), (41, 15), (42, 15), (42, 16), (46, 17), (56, 17), (57, 35), (58, 16), (59, 15), (61, 15), (61, 34)],
}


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

    def report(self, what):
        for l in self.left:
            print('%s: left out %s at %s,%s: %s' % ((what,) + tuple(l)))


# ───────────────────────── the Duel Terraces ─────────────────────────
TER_MAP = 'campus_west'
TER = dict(x0=50, x1=68, y0=21, y1=48, walls=(28, 37), stairs={28: (60,), 37: (56, 66)}, top_x0=56)      # walls: their front row (they are two rows deep)


def terraces(M, SM, keep=()):
    Z = Zone(M, SM, keep)
    P = TER
    x0, x1, y0, y1 = P['x0'], P['x1'], P['y0'], P['y1']
    edge = {}
    for y in range(y0, y1 + 1):                               # the zone: east of the arena (the blocked run reaching in from the west), one cell clear of it
        x = x0 - 6
        while x <= x1 and Z.block[y][x]:
            x += 1
        edge[y] = max(x + 1 if x > x0 - 6 else x0, x0, P['top_x0'] if y <= P['walls'][0] else x0)
    for wy in P['walls']:
        edge[wy - 1] = edge[wy] = max(edge[wy - 1], edge[wy])
    zone = set((x, y) for y in range(y0, y1 + 1) for x in range(edge[y], x1 + 1))
    inz = lambda x, y: (x, y) in zone
    Z.clear(inz, also=('lamp',))
    Z.objs[:] = [o for o in Z.objs if not (o[0] == 'lamp_glow' and inz(o[1] // T, (o[2] - 21) // T))]
    Z.pave(zone, 'plaza')
    for wy in P['walls']:                                     # the retaining walls and the flights of steps through them
        xs = sorted(x for x, y in zone if y == wy)
        st = set()
        for sx in P['stairs'][wy]:
            st |= {sx, sx + 1, sx + 2}
            Z.objs.insert(0, ('ter_stairs', sx * T + 24, wy * T + T + 4))
        for x in xs:
            if x in st:
                continue
            end = x == xs[0] or (x - 1) in st or (x + 1) in st or (x == xs[-1] and x < x1)
            Z.put('ter_pier' if end else 'ter_wall', x, wy, dy=1 if end else 3)
    # the top terrace
    Z.put('ter_board', 61, 21)
    Z.put('planter_pink', 60, 21); Z.put('planter_pink', 63, 21)
    Z.put('duel_slab_b_aw_red', 56, 23)
    Z.put('duel_slab_b_aw_blue', 64, 23)
    Z.put('ter_seats', 57, 25); Z.put('ter_seats', 65, 25)
    Z.lamp(59, 26); Z.lamp(63, 26)
    # the middle terrace
    Z.put('duel_slab_a_aw_teal', 56, 32)
    Z.put('duel_slab_a_aw_yellow', 64, 32)
    Z.put('duel_slab_b', 53, 34)
    Z.put('duel_slab_c', 59, 34)
    Z.put('duel_slab_a', 62, 34)
    Z.put('planter_yellow', 59, 29); Z.put('planter_yellow', 63, 29)
    Z.lamp(68, 29)
    # the lower terrace: tables round the open floor where people gather
    Z.put('duel_slab_b_aw_teal', 51, 41)
    Z.put('duel_slab_b_aw_red', 60, 41)
    Z.put('duel_slab_c', 50, 44)
    Z.put('duel_slab_c', 66, 42)
    Z.put('ter_seats', 66, 46)
    Z.put('ter_seats', 50, 48)
    Z.put('planter_pink', 55, 38); Z.put('planter_pink', 59, 38); Z.put('planter_pink', 65, 38)
    Z.lamp(49, 39); Z.lamp(68, 44)
    Z.report('terraces')
    return zone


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
    Z.put('pool_ring', wx0 + ww + 1, wy0 - 1)
    for i, x in enumerate((wx0 + 1, wx0 + 4, wx0 + 7, wx0 + 15, wx0 + 18)):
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
    W, H = M['w'], M['h']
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
            if terr[y][x] == g and not block[y][x] and (x, y) not in skip and any((x + dx, y + dy) in arena for dx in range(-7, 8) for dy in range(-7, 8))]
    new = []
    for x, y in lawn:
        band = ((x + y) // 2) % 2
        new.append(('lawn_a' if band else 'lawn_b', x * T + 8, y * T + T))
        if any((x + dx, y + dy) in arena for dx, dy in ((-1, 0), (-1, -1), (0, -1), (-2, -1), (-2, 0), (-1, -2))):
            new.append(('lawn_shade', x * T + 8, y * T + T))
        hsh = (x * 73 + y * 151) % 37
        edge = any(terr[y + dy][x + dx] != g for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        if (x, y) not in taken and ((edge and hsh % 5 == 0) or hsh == 3):
            new.append(('lawn_tuft' if hsh % 3 else ('flowers_white', 'flowers_yellow')[hsh % 2], x * T + 8, y * T + T))
    objs[:0] = new                                            # under every other flat thing
    return len(lawn)
