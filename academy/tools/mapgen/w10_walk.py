# -*- coding: utf-8 -*-
"""What one can walk on must match what one sees. export.py runs tidy(M, ...) over every outdoor map once all layouts are
laid, right before the maps are packed. It is not a sprite source (objects.atlas skips it): changing it renders nothing.

The rules, in the order they are applied (each keeps every cell in `keep` open and never cuts a walk between the exits):

  1. doors        no loose thing stands on the cell before a door, on the one before that, or with its picture over the
                  door; it moves a cell or two along its row, or goes.
  2. edges        no small loose thing is half covered by the corner or roof of a building standing in front of it
                  (a planter under a gable): it moves aside, or goes. Trees, fences, walls and hedges stay.
  2b. apart       no two loose small things stand in each other's picture, none on the cell of a named spot or where a sign is
                  read, no two lamps within three cells (apart()).
  2c. figures     every cell the game stands a figure on (data/keep_cells.json, the named spots) shows that figure: it is open
                  ground (a pond gives the cell back, a loose thing standing on it moves), and nothing drawn in front of it
                  hides more of the figure than verify_figures.py allows - a tree or shrub in front goes, a lamp, a parasol, a
                  planter or a stall moves a cell or two along its row. No rule above or below moves a thing to where it
                  would hide such a cell (_rehome). What is left (a house, a fountain) is printed: the plan has to change.
  2d. clip        no two things stand in each other, by the rule and the pixels of verify_clip.py: growth and stones go, a
                  loose made thing moves to the nearest cell where it has the room its picture needs (w11_clip.py).
  3. masses       a cell on which the figure would vanish behind a thing that is not a tree (the body of a tower, the
                  space under a stall's awning, the basin of a fountain) is closed. Things named in BASIN (low and
                  massive: fountains, wells, basins) close every cell their picture covers by half - a NEW big low
                  sprite needs either a footprint as deep as its picture on the ground or a name starting like these.
                  Passages through houses and the cells under a gate's arch stay open.
  4. rects        collision by the pixel where a picture does not end on a cell (maps[..].rects, engine.js rectHit):
                  the whole washing line between its posts; the players at a duel table, who sit a few pixels past its
                  cells; the jambs of a passage through a house, so that the free lane is exactly the opening one sees
                  (passage()).
  5. ghosts       a closed cell that shows nothing (no footprint, no picture, no cliff or wall tile) is an obstacle
                  nobody can see. In open ground it is opened; in a thicket (boulder field, wood's edge, the border of
                  the map) it gets a small rock or shrub of the kind that grows around it.

tidy() returns counts per rule; export.py prints their sum."""
import numpy as np

T = 16
SHADOW = (26, 22, 38)
TREES = ('tree', 'jtree', 'dtree', 'bigtree', 'palm', 'pine', 'fruit', 'banana', 'p4_lime', 'p4_cypress', 'p4_lemon')
PLANTS = TREES + ('bush', 'fern', 'flowers_', 'tallgrass', 'junglegrass', 'mushrooms', 'tuft', 'reeds', 'lily')
STRUCT = ('fence', 'chainfence', 'hedge', 'rim_', 'ter_', 'ruin_wall', 'wall', 'pool_', 'bridge', 'gate', 'jetty', 'pier', 'arena', 'lamp_glow', 'duel_', 'parasol_',
          'site_', 'rail', 'crop_', 'vine', 'bollard', 'boat_', 'ferry')              # set in rows or by a layout: never moved or dropped by rules 1 and 2
BUILD = ('b_', 'house', 'bungalow', 'tw_', 'dome', 'trial_dome', 'tower', 'arena', 'lighthouse', 'greenhouse', 'clock_tower', 'works', 'spectral', 'chapel', 'observatory',
         'windmill', 'watchtower', 'o4_', 'c4_', 'm4_', 't4_', 's4_', 'f4_', 'h4_', 'sb_', 'q4_', 'y4_')
BASIN = ('fountain', 'well', 'basin', 'trough', 'spring_pool')
OVERHEAD = ('parasol_', 'arena', 'bridge', 'ferry', 'lamp', 'flagpole', 'mast', 'crane', 'p4_gantry', 'p4_boat_mast', 'volley', 'clothesline')   # one stands under or behind these in plain view
_AL = {}


def _alpha(sheet, SM, name):
    """The sprite's solid pixels (its dithered shadow on the ground left out)."""
    if name not in _AL:
        m = SM[name]
        a = np.array(sheet.im.crop((m[0], m[1], m[0] + m[2], m[1] + m[3])).convert('RGBA'))
        op = a[:, :, 3] > 0
        sh = op & (a[:, :, 0] == SHADOW[0]) & (a[:, :, 1] == SHADOW[1]) & (a[:, :, 2] == SHADOW[2])
        p = np.pad(op, 1)
        nb = p[1:-1, :-2] | p[1:-1, 2:] | p[:-2, 1:-1] | p[2:, 1:-1]
        _AL[name] = op & ~(sh & ~nb)
    return _AL[name]


_PT = {}


def _paint(sheet, SM, name):
    """Every painted pixel of the sprite, its shadow included."""
    if name not in _PT:
        m = SM[name]
        _PT[name] = np.array(sheet.im.crop((m[0], m[1], m[0] + m[2], m[1] + m[3])).convert('RGBA'))[:, :, 3] > 0
    return _PT[name]


def _hash(a, b, c=0):
    n = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791)
    n = (n ^ (n >> 13)) * 1274126177 & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff) / 65536.0


class Map:
    def __init__(self, M, SM, sheet, keep, fixed=(), reserved=()):
        self.M, self.SM, self.sheet = M, SM, sheet
        self.fixed = set(tuple(o) for o in fixed)              # pieces a state of the map takes away by name and place: they stay as they are
        self.reserved = set(tuple(c) for c in reserved)        # cells a state of the map opens or closes: no rule touches them
        self.w, self.h = M['w'], M['h']
        self.block, self.terr, self.deco = M['block'], M['terr'], M['deco']
        self.keep = set(tuple(c) for c in keep)
        self.objs = M['objs']
        self.n = dict(doors=0, edges=0, apart=0, view=0, masses=0, rects=0, opened=0, filled=0)
        self.figs = set()                                      # cells a figure of the story stands on (rule 2c)
        self.left = []                                         # figure cells rule 2c could not bring into view

    def inb(self, x, y):
        return 0 <= x < self.w and 0 <= y < self.h

    def land(self, x, y):
        return self.inb(x, y) and self.terr[y][x] >= 2

    def free(self, x, y):
        return self.land(x, y) and not self.block[y][x]

    def al(self, name):
        return _alpha(self.sheet, self.SM, name)

    def box(self, o):
        m = self.SM[o[0]]
        return o[1] - m[8], o[2] - m[3], m[2], m[3]

    def foot(self, o, wide=0):
        """Cells of the piece's footprint (its middle is the anchor). wide: so many cells more to each side - a piece set by
        the older layouts stands half a cell off its cells when it is an even number of cells wide (houses: areas.put)."""
        m = self.SM[o[0]]
        fw, fd = m[4], m[5]
        if m[6] or fw <= 0 or fd <= 0:
            return []
        x0 = (o[1] - 8 * fw) // T
        y1 = (o[2] - 1) // T
        ex = wide if fw % 2 == 0 or wide > 1 else 0
        return [(x, y) for y in range(y1 - fd + 1, y1 + 1) for x in range(x0 - ex, x0 + fw + ex)]

    def cover(self, skip=None, only=None):
        """Pixels covered by standing sprites, and by flat ones."""
        up = np.zeros((self.h * T, self.w * T), dtype=bool)
        flat = np.zeros((self.h * T, self.w * T), dtype=bool)
        for o in self.objs:
            if o is skip or o[0] == 'lamp_glow' or (only is not None and o is not only):
                continue
            self.stamp(flat if self.SM[o[0]][6] else up, o)
        return up, flat

    def stamp(self, grid, o):
        x0, y0, w, h = self.box(o)
        a = self.al(o[0])
        sx0, sy0, sx1, sy1 = max(0, x0), max(0, y0), min(self.w * T, x0 + w), min(self.h * T, y0 + h)
        if sx1 > sx0 and sy1 > sy0:
            grid[sy0:sy1, sx0:sx1] |= a[sy0 - y0:sy1 - y0, sx0 - x0:sx1 - x0]

    def reach(self):
        ok = self.free
        w, h = self.w, self.h
        q = [c for c in [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)] if ok(*c)]
        seen = set(q)
        while q:
            x, y = q.pop()
            for c in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if c not in seen and ok(*c):
                    seen.add(c)
                    q.append(c)
        return seen

    def parts(self):
        """cell -> the walkable region it lies in"""
        part = {}
        for y0 in range(self.h):
            for x0 in range(self.w):
                if (x0, y0) not in part and self.free(x0, y0):
                    q = [(x0, y0)]
                    part[(x0, y0)] = (x0, y0)
                    while q:
                        cx, cy = q.pop()
                        for c in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                            if c not in part and self.free(*c):
                                part[c] = (x0, y0)
                                q.append(c)
        return part

    def cuts(self, before):
        """True if closing cells since `before` (parts()) has split a walkable region in two, or closed a cell on the map's rim."""
        now = self.parts()
        to = {}
        for c, p in before.items():
            if c in now:
                if to.setdefault(p, now[c]) != now[c]:
                    return True
            elif min(c[0], c[1], self.w - 1 - c[0], self.h - 1 - c[1]) == 0:
                return True
        return False

    def is_build(self, o):
        m = self.SM[o[0]]
        return bool(m[7]) or o[0].startswith(BUILD)

    def loose(self, o, door=False):
        """A thing rule 2 may move or drop; door: rule 1 (before a door a tree or a wagon is in the way as well)."""
        m = self.SM[o[0]]
        if tuple(o) in self.fixed or m[6] or self.is_build(o) or o[0].startswith(STRUCT):
            return False
        ax, ay = o[1] // T, (o[2] - 1) // T
        if min(ax, ay, self.w - 1 - ax, self.h - 1 - ay) <= 1:  # the map's rim is closed on purpose (both sides of an edge open the same cells)
            return False
        if door:
            return m[4] <= 4 and m[5] <= 2
        return not (o[0].startswith(TREES) or m[2] * m[3] > 6000 or m[4] > 2 or m[5] > 1)

    def take(self, o):
        """Removes the piece; its cells open again unless something else stands or shows there."""
        cs = self.foot(o)
        self.objs[:] = [p for p in self.objs if p is not o]
        if o[0] == 'lamp':
            self.objs[:] = [p for p in self.objs if not (p[0] == 'lamp_glow' and p[1] == o[1] and p[2] == o[2] + 20)]
        if cs:
            others = set(c for p in self.objs for c in self.foot(p))
            for x, y in cs:
                if self.inb(x, y) and (x, y) not in others and not self.deco[y][x] and self.shown(x * T, y * T, T, T).mean() < 0.2:
                    self.block[y][x] = False
        return cs

    def shown(self, px, py, w, h, at=None, small=False):
        """What standing sprites cover of the pixel box (px, py, w, h); at: only those standing within a cell of this foot line;
        small: only loose things (no house, no tree, no fence: before those a thing may stand)."""
        g = np.zeros((h, w), dtype=bool)
        for o in self.objs:
            m = self.SM[o[0]]
            if m[6] or o[0] == 'lamp_glow' or (at is not None and abs(o[2] - at) > T):
                continue
            if small and (self.is_build(o) or o[0].startswith(STRUCT) or o[0].startswith(PLANTS) or m[2] * m[3] > 9000):
                continue
            x0, y0 = o[1] - m[8], o[2] - m[3]
            ix0, iy0, ix1, iy1 = max(px, x0), max(py, y0), min(px + w, x0 + m[2]), min(py + h, y0 + m[3])
            if ix1 > ix0 and iy1 > iy0:
                g[iy0 - py:iy1 - py, ix0 - px:ix1 - px] |= self.al(o[0])[iy0 - y0:iy1 - y0, ix0 - x0:ix1 - x0]
        return g

    def set(self, name, x, y):
        o = (name, x, y)
        self.objs.append(o)
        if name == 'lamp' and 'lamp_glow' in self.SM:
            self.objs.append(('lamp_glow', x, y + 20))
        for cx, cy in self.foot(o):
            if self.inb(cx, cy):
                self.block[cy][cx] = True
        return o


# ───────────────────────── 1. doors, 2. edges ─────────────────────────
def _door_zones(mp):
    zones = []
    for d in mp.M.get('doors') or []:
        x, y, dx, dy = d[2], d[3], d[4], d[5]
        px, py = (d[6], d[7]) if len(d) > 7 and d[6] is not None else (x * T + 8 + dx * 8, y * T + 8 + dy * 8)
        zones.append((set([(x, y), (x - dx, y - dy)]), (px - 8, py - 24, 16, 28)))
    return zones


def _in_zone(mp, o, zones):
    m = mp.SM[o[0]]
    cells = set(mp.foot(o)) | {(o[1] // T, (o[2] - 1) // T)}
    x0, y0, w, h = mp.box(o)
    a = None
    for zc, (bx, by, bw, bh) in zones:
        if cells & zc:
            return True
        ix0, iy0, ix1, iy1 = max(x0, bx), max(y0, by), min(x0 + w, bx + bw), min(y0 + h, by + bh)
        if ix1 > ix0 and iy1 > iy0 and o[2] >= by + bh - 6:            # its picture lies over the door (it stands before it)
            a = mp.al(o[0]) if a is None else a
            if a[iy0 - y0:iy1 - y0, ix0 - x0:ix1 - x0].sum() >= 20:
                return True
    return False


def _hidden_share(mp, o, builds):
    """Share of the piece's pixels a building standing in front of it covers."""
    x0, y0, w, h = mp.box(o)
    a = mp.al(o[0])
    tot = int(a.sum())
    if not tot:
        return 0.0
    worst = 0
    for b in builds:
        if b is o or (b[2], b[1]) <= (o[2], o[1]):             # drawn before it (the game draws by y, then x)
            continue
        bx, by, bw, bh = mp.box(b)
        ix0, iy0, ix1, iy1 = max(x0, bx), max(y0, by), min(x0 + w, bx + bw), min(y0 + h, by + bh)
        if ix1 <= ix0 or iy1 <= iy0:
            continue
        ab = mp.al(b[0])
        worst = max(worst, int((a[iy0 - y0:iy1 - y0, ix0 - x0:ix1 - x0] & ab[iy0 - by:iy1 - by, ix0 - bx:ix1 - bx]).sum()))
    return worst / float(tot)


def _rehome(mp, o, zones, builds, why):
    """Moves a loose piece one to three cells along its row (or the row before it) to where it is in nobody's way. If there is no such place, what stood
    in a doorway is dropped and what stood behind a building's edge stays."""
    name, x, y = o
    cs0 = mp.take(o)
    before = mp.parts()
    for dx, dy in ([(0, 1), (0, 2)] if why == 'view' else []) + [(d, 0) for d in (1, -1, 2, -2, 3, -3)] + [(d, 1) for d in (1, -1, 2, -2, 3, -3)]:   # along its row, else a row nearer (before a figure: first a row or two nearer, so that the seller shows over the stall)
        cand = (name, x + dx * T, y + dy * T)
        cs = mp.foot(cand) or [(cand[1] // T, (cand[2] - 1) // T)]
        if not all(mp.free(cx, cy) and (cx, cy) not in mp.keep and mp.deco[cy][cx] not in mp.stairs for cx, cy in cs):
            continue
        if _in_zone(mp, cand, zones) or _hidden_share(mp, cand, builds) > 0.05:
            continue
        if _hides(mp, cand):                                   # not in front of a cell a figure of the story stands on
            continue
        bx, by, bw, bh = mp.box(cand)                           # not into another thing standing beside it (a house wall
        a = mp.al(name)                                         # behind it is no hindrance: that is where lamps stand)
        if (mp.shown(bx, by, bw, bh, cand[2] if why not in ('apart', 'view') else None, small=why in ('apart', 'view')) & a).sum() > (0.1 if why not in ('apart', 'view') else 0.02) * a.sum():
            continue
        was = [c for c in cs if not mp.block[c[1]][c[0]]]
        n0 = len(mp.objs)
        mp.set(*cand)
        if mp.cuts(before):                                    # it would cut a walk there
            del mp.objs[n0:]
            for cx, cy in was:
                mp.block[cy][cx] = False
            continue
        break
    else:
        if why == 'edges' or (why == 'apart' and not name.startswith(DROP)) or (why == 'view' and name.startswith(STAY)):   # no better place in a narrow lane: a lamp, a washing line or a bench
            mp.set(name, x, y)                                 # behind a roof's corner stays where it was planned (only what
            return False                                       # stands in a doorway has to go; what hides a figure goes too, unless a place is known by it)
    mp.n[why] += 1
    return True


def doors_and_edges(mp, lanes=()):
    zones = _door_zones(mp)
    for o, cols, rows, (xa, xb) in lanes:                      # a passage is a door one walks through: free before it, behind it, and to look at
        cs = set((c, r) for c in range(xa // T, (xb - 1) // T + 1) for r in (max(rows) + 1, max(rows) + 2, min(rows) - 1))
        zones.append((cs, (xa, (max(rows) + 1) * T - 30, xb - xa, 34)))
    builds = [o for o in mp.objs if mp.is_build(o) and mp.SM[o[0]][2] >= 48]
    for o in list(mp.objs):
        if o not in mp.objs:
            continue
        if zones and mp.loose(o, True) and _in_zone(mp, o, zones):
            _rehome(mp, o, zones, builds, 'doors')
        elif not builds or not mp.loose(o) or _hidden_share(mp, o, builds) < 0.2:
            continue
        elif o[0].startswith(PLANTS[len(TREES):] + ('rock', 'stump', 'log')) or (o[0].startswith(DROP) and _hidden_share(mp, o, builds) >= 0.4):   # a shrub, a stone, a strewn thing under a wall: it goes
            mp.take(o)
            mp.n['edges'] += 1
        else:
            _rehome(mp, o, zones, builds, 'edges')


# ───────────────────────── 2b. apart ─────────────────────────
DROP = ('crate', 'barrel', 'pot', 'log', 'stump', 'woodpile', 'planks', 'st_', 'stack', 'planter_', 'bin', 'anchor', 'p4_buoys', 'p4_nets', 'p4_fishcrates', 'p4_drums', 'p4_timber',
        'deckchair', 'cart', 'rock', 'grave', 'net_rack', 'fishrack', 'hay')                 # strewn things: if there is no room for one beside its neighbour, it goes
STAY = ('sign', 'notice', 'scope', 'duel_', 'statue', 'obelisk', 'p4_monument', 'p4_hull', 'crane', 'flagpole', 'p4_boat', 'p4_tomb', 'shrine', 'c5_', 'fount_', 'k5_', 'well', 'fountain',
        'gazebo', 'stall_', 'tent', 'p4_sentry', 'clothesline', 'p4_kiosk', 'p4_lifeguard', 'p4_wagon', 'volley', 'mast', 'milestone', 'torch', 'bonfire', 'pool_')   # what a place is known by: it never gives way
VIEW_MOVES = ('stall_', 'c5_tubs', 'c5_planters', 'c5_birdbath', 'torch', 'milestone', 'tent')   # of these, what hides a figure of the story may move a cell or two along its row (rule 2c)
PAIRS = (('crate', 'crate'), ('barrel', 'barrel'), ('hay', 'hay'), ('deckchair', 'towel_'), ('duel_fan', 'duel_'), ('c5_', 'duel_'), ('c5_', 'c5_'), ('p4_cafe', 'p4_cafe'))   # sets that belong together


def apart(mp, points=()):
    """No two loose small things stand in each other's picture (a planter in a lamp, a log in a deck chair, a tub in a boat),
    none stands on the cell of a named spot or on the cell a sign is read from, and no two lamps stand within three cells:
    the smaller thing moves a cell or two along its row; a strewn one (DROP) goes if there is no room. Rows of fences and
    walls, plants, and what stands under a parasol are layered as they are."""
    small = lambda o: (not mp.SM[o[0]][6] and o[0] != 'lamp_glow' and not mp.is_build(o) and not o[0].startswith(STRUCT) and not o[0].startswith(PLANTS)
                       and not o[0].startswith(('basalt', 'shard', 'lava', 'boulder', 'rock')) and mp.SM[o[0]][2] * mp.SM[o[0]][3] <= 9000)
    movable = lambda o: tuple(o) not in mp.fixed and not o[0].startswith(STAY) and min(o[1] // T, (o[2] - 1) // T, mp.w - 1 - o[1] // T, mp.h - 1 - (o[2] - 1) // T) > 1
    zones = _door_zones(mp) + [({tuple(c)}, (-99, -99, 0, 0)) for c in points]
    builds = [o for o in mp.objs if mp.is_build(o) and mp.SM[o[0]][2] >= 48]
    pts = set(tuple(c) for c in points)
    for o in list(mp.objs):                                    # on a spot, before a sign
        if o in mp.objs and small(o) and movable(o) and not o[0].startswith(('lamp', 'bench')) and (o[1] // T, (o[2] - 1) // T) in pts:
            _rehome(mp, o, zones, builds, 'apart')
    lamps = [o for o in mp.objs if o[0] in ('lamp', 'st_gaslamp')]
    for i, o in enumerate(lamps):                              # two lamps side by side: the second goes
        if o in mp.objs and any(p in mp.objs and abs(o[1] - p[1]) < 3 * T and abs(o[2] - p[2]) < 40 for p in lamps[:i]) and tuple(o) not in mp.fixed:
            mp.take(o)
            mp.n['apart'] += 1
    for _ in range(3):
        S = sorted((o for o in mp.objs if small(o)), key=lambda o: mp.box(o)[0])
        todo = []
        for i, o in enumerate(S):
            x0, y0, w, h = mp.box(o)
            a = mp.al(o[0])
            for p in S[i + 1:]:
                px0, py0, pw, ph = mp.box(p)
                if px0 >= x0 + w:
                    break
                ix0, iy0, ix1, iy1 = max(x0, px0), max(y0, py0), min(x0 + w, px0 + pw), min(y0 + h, py0 + ph)
                if ix1 <= ix0 or iy1 <= iy0 or any(o[0].startswith(s_) and p[0].startswith(t_) or p[0].startswith(s_) and o[0].startswith(t_) for s_, t_ in PAIRS):
                    continue
                ap = mp.al(p[0])
                ov = int((a[iy0 - y0:iy1 - y0, ix0 - x0:ix1 - x0] & ap[iy0 - py0:iy1 - py0, ix0 - px0:ix1 - px0]).sum())
                if ov >= 24 and ov >= 0.2 * min(a.sum(), ap.sum()):
                    todo.append((o, p))
        n = 0
        for o, p in todo:
            if o not in mp.objs or p not in mp.objs:
                continue
            cand = sorted((q for q in (o, p) if movable(q)), key=lambda q: (not q[0].startswith(DROP), q[0] in ('lamp', 'bench'), mp.SM[q[0]][2] * mp.SM[q[0]][3]))
            for q in cand:
                if _rehome(mp, q, zones, builds, 'apart'):
                    n += 1
                    break
        if not n:
            break


# ───────────────────────── 2c. figures ─────────────────────────
def fig_hidden(mp, cx, cy, extra=None, skip=None):
    """What hides a figure standing on the cell, measured as verify_figures.py measures the built world (the game's own
    order of drawing: engine.js frontY). -> (share of the body hidden, share of head and shoulders hidden, [(pixels, piece)]
    biggest first). extra: a piece thought to stand there as well; skip: a piece thought away."""
    import verify_figures as vf
    FW, FH, UP = vf.FW, vf.FH, vf.UP
    wx, wy = cx * T + 8, cy * T + 12
    bx, by = wx - FW // 2, wy - FH + 1
    g = np.zeros((FH, FW), dtype=bool)
    gs = np.zeros((FH, FW), dtype=bool)
    who = []
    for o in (mp.objs if extra is None else list(mp.objs) + [extra]):
        m = mp.SM[o[0]]
        if o is skip or m[6] or o[0] == 'lamp_glow':
            continue
        ox, oy = o[1] - m[8], o[2] - m[3]
        if ox >= bx + FW or ox + m[2] <= bx or oy >= by + FH or oy + m[3] <= by:
            continue
        if o[0] in ('arena', 'arena_live', 'arena_crowd'):
            u = (wx - o[1]) / float(vf.DRUM[1])
            front = -1e9 if abs(u) >= 1 else o[2] - m[3] + vf.DRUM[0] + vf.DRUM[3] + vf.DRUM[2] * (1 - u * u) ** 0.5
        else:
            front = o[2] if m[9] is None else o[2] - min(m[10], abs(wx - (o[1] + m[9])))
        if not front > wy:
            continue
        ix0, iy0, ix1, iy1 = max(bx, ox), max(by, oy), min(bx + FW, ox + m[2]), min(by + FH, oy + m[3])
        part = _paint(mp.sheet, mp.SM, o[0])[iy0 - oy:iy1 - oy, ix0 - ox:ix1 - ox]   # with the shadow it casts: that is painted over the figure too
        if part.any():
            who.append((int((part & ~g[iy0 - by:iy1 - by, ix0 - bx:ix1 - bx]).sum()), o))
            g[iy0 - by:iy1 - by, ix0 - bx:ix1 - bx] |= part
            gs[iy0 - by:iy1 - by, ix0 - bx:ix1 - bx] |= mp.al(o[0])[iy0 - oy:iy1 - oy, ix0 - ox:ix1 - ox]
    who.sort(key=lambda t: -t[0])
    a, u = vf.shares(vf.veil(gs, g))
    return a, u, [t for t in who if t[0]]


def fig_ok(a, u):
    import verify_figures as vf
    return 1 - a >= vf.SEEN and 1 - u >= vf.HEAD


def _hides(mp, cand):
    """True if the piece, standing there, would take a figure of the story out of view (or stand on its cell)."""
    if not mp.figs:
        return False
    x0, y0, w, h = mp.box(cand)
    cells = set(mp.foot(cand)) | {(cand[1] // T, (cand[2] - 1) // T)}
    for cx in range((x0 - 8) // T, (x0 + w + 8) // T + 1):
        for cy in range(y0 // T, (cand[2] + 20) // T + 1):
            if (cx, cy) not in mp.figs:
                continue
            if (cx, cy) in cells:
                return True
            if not fig_ok(*fig_hidden(mp, cx, cy, extra=cand)[:2]) and fig_ok(*fig_hidden(mp, cx, cy)[:2]):
                return True
    return False


def figures(mp, terrains):
    """Rule 2c: see the head of this file."""
    zones = _door_zones(mp)
    builds = [o for o in mp.objs if mp.is_build(o) and mp.SM[o[0]][2] >= 48]
    rim = lambda o: min(o[1] // T, (o[2] - 1) // T, mp.w - 1 - o[1] // T, mp.h - 1 - (o[2] - 1) // T) <= 1

    def gone(o):
        """A plant leaves; on the map's rim its cell stays closed (both sides of an edge open the same cells)."""
        cs = mp.take(o)
        if rim(o):
            for x, y in cs:
                if mp.inb(x, y):
                    mp.block[y][x] = True
        mp.n['view'] += 1

    def respot(cx, cy):
        """Round 8: a named spot (not a cell a script names by its numbers) that a landmark or a table hides, and nothing may
        move: the spot steps to the nearest open cell beside it where the whole figure shows. The game finds it by its name."""
        sp = [s_ for s_ in getattr(mp, 'spots', ()) if (s_['x'], s_['y']) == (cx, cy)]
        if not sp or (cx, cy) in getattr(mp, 'cells', ()):
            return False
        rch = mp.reach()
        for d, x, y in sorted((abs(dx) + abs(dy) + (0.5 if dy < 0 else 0), cx + dx, cy + dy) for dx in (-2, -1, 0, 1, 2) for dy in (-1, 0, 1, 2)):
            if (x, y) == (cx, cy) or not mp.inb(x, y) or mp.block[y][x] or mp.terr[y][x] < 2 or (x, y) in mp.figs or (x, y) not in rch:
                continue
            if fig_ok(*fig_hidden(mp, x, y)[:2]):
                for s_ in sp:
                    s_['x'], s_['y'] = x, y
                mp.figs.discard((cx, cy)); mp.figs.add((x, y))
                mp.keep.add((x, y))
                mp.moved_spots.append((sp[0].get('id'), (cx, cy), (x, y)))
                return True
        return False

    mp.moved_spots = []
    for cx, cy in sorted(mp.figs):
        if not mp.inb(cx, cy) or (cx, cy) in mp.reserved:
            continue
        edge = min(cx, cy, mp.w - 1 - cx, mp.h - 1 - cy) == 0
        # a. the cell is ground one can stand on
        if mp.terr[cy][cx] < 2 and not edge:                   # a pond lies on it: the bank takes the cell back
            near = [mp.terr[cy + dy][cx + dx] for dx in (-1, 0, 1) for dy in (-1, 0, 1) if mp.inb(cx + dx, cy + dy) and mp.terr[cy + dy][cx + dx] >= 2]
            if near:
                mp.terr[cy][cx] = max(set(near), key=near.count)
                mp.block[cy][cx] = False
                mp.n['view'] += 1
        if mp.terr[cy][cx] >= 2 and mp.block[cy][cx] and not edge:
            on = [o for o in mp.objs if (cx, cy) in mp.foot(o)]
            for o in on:                                       # a loose thing stands on it: it moves, a plant goes
                if tuple(o) in mp.fixed or mp.is_build(o) or (o[0].startswith(STAY) and not o[0].startswith(VIEW_MOVES)) or (o[0].startswith(STRUCT) and not o[0].startswith('parasol_')):
                    continue
                if o[0].startswith(PLANTS) or o[0].startswith(('rock', 'basalt', 'shard', 'lava_rock', 'boulder')):
                    gone(o)
                else:
                    _rehome(mp, o, zones, builds, 'view')
            if mp.block[cy][cx] and not mp.deco[cy][cx] and not any((cx, cy) in mp.foot(o) for o in mp.objs):
                mp.block[cy][cx] = False                       # closed by nothing one sees (a thicket's floor): open
                mp.n['view'] += 1
        # b. nothing in front of it hides the figure
        for _ in range(12):
            a, u, who = fig_hidden(mp, cx, cy)
            if fig_ok(a, u):
                break
            for px, o in who:
                if tuple(o) in mp.fixed or mp.is_build(o) or mp.SM[o[0]][2] * mp.SM[o[0]][3] > 12000 and not o[0].startswith(PLANTS):
                    continue
                if o[0].startswith(STRUCT) and not o[0].startswith('parasol_'):
                    continue
                if o[0].startswith(STAY) and not o[0].startswith(VIEW_MOVES):   # a landmark stays: the plan has to change
                    continue
                if o[0].startswith(PLANTS) or o[0].startswith(('rock', 'basalt', 'shard', 'lava_rock', 'boulder')):
                    gone(o)
                    break
                if _rehome(mp, o, zones, builds, 'view'):
                    break
            else:
                if not respot(cx, cy):
                    mp.left.append((cx, cy, round(1 - a, 2), round(1 - u, 2), [o[0] for px, o in who[:3]]))
                break
        else:
            a, u, who = fig_hidden(mp, cx, cy)
            if not respot(cx, cy):
                mp.left.append((cx, cy, round(1 - a, 2), round(1 - u, 2), [o[0] for px, o in who[:3]]))


# ───────────────────────── 3. masses ─────────────────────────
def passages(mp):
    """Passages through the houses of the kit: [(object, [columns], [rows], opening in map pixels (x from, x to))]."""
    try:
        import w4_buildings
        BM = w4_buildings.meta()
    except Exception:
        return []
    out = []
    for o in mp.objs:
        bm = BM.get(o[0])
        if not bm or not bm.get('gaps'):
            continue
        x0 = (o[1] - bm['wt'] * 8) // T
        yb = (o[2] + 6 - bm['by']) // T - 1
        a = mp.al(o[0])
        left, top, w, h = mp.box(o)
        for gx, gn in bm['gaps']:
            cols = list(range(x0 + gx, x0 + gx + gn))
            rows = []
            y = yb
            while mp.inb(cols[0], y) and all(mp.land(c, y) and not mp.block[y][c] for c in cols) and (mp.block[y][cols[0] - 1] or mp.block[y][cols[-1] + 1]):
                rows.append(y)
                y -= 1
            if not rows:
                continue
            # the opening as painted: the run of ground showing through at the wall's foot, around the passage's cells
            band = a[max(0, o[2] - bm['by'] - 5 - top):max(1, o[2] - bm['by'] - 1 - top), :].any(axis=0)
            mid = cols[0] * T + gn * 8 - left
            if not (0 <= mid < w) or band[mid]:
                continue
            xa = xb = mid
            while xa > 0 and not band[xa - 1] and mid - xa < 24:
                xa -= 1
            while xb < w - 1 and not band[xb + 1] and xb - mid < 24:
                xb += 1
            xa, xb = left + xa, left + xb + 1
            # the lane holds the middle of one cell whole (the game thinks in cells too: route(), where people may stand)
            cm = max(cols, key=lambda c: min(xb, c * T + T) - max(xa, c * T))
            out.append((o, cols, rows, (min(xa, cm * T + 4), max(xb, cm * T + 12))))
    return out


def masses(mp, lanes):
    # a passage stays open in its whole length, also where the roof above it hides whoever comes out behind the house
    open_ = set((c, r) for o, cols, rows, px in lanes for r in range(min(rows[-1], mp.box(o)[1] // T), rows[0] + 1)
                for c in range(px[0] // T, (px[1] - 1) // T + 1) if c in cols or min(px[1], c * T + T) - max(px[0], c * T) >= 8)   # not the cell a jamb stands on
    for d in mp.M.get('doors') or []:
        open_ |= {(d[2], d[3]), (d[2] - d[4], d[3] - d[5])}
    shut = {}
    for o in mp.objs:
        name = o[0]
        m = mp.SM[name]
        if m[6] or name.startswith(PLANTS) or name.startswith(OVERHEAD) or name == 'lamp_glow':
            continue
        x0, y0, w, h = mp.box(o)
        if w < 24 and h < 40:
            continue
        a = mp.al(name)
        basin = name.startswith(BASIN)
        for cy in range(max(0, y0 // T), min(mp.h, (o[2] - 1) // T + 1)):
            fy = cy * T + 12
            for cx in range(max(0, x0 // T), min(mp.w, (x0 + w - 1) // T + 1)):
                if not mp.free(cx, cy) or (cx, cy) in mp.keep or (cx, cy) in open_ or (cx, cy) in mp.reserved:
                    continue
                if basin:
                    lx, ly = cx * T - x0, cy * T - y0
                    cell = a[max(0, ly):max(0, ly + T), max(0, lx):max(0, lx + T)]
                    hit = cell.size == T * T and cell.mean() >= 0.5
                else:
                    if not fy < o[2] or (m[9] is not None and not (o[2] - min(m[10], abs(cx * T + 8 - (o[1] + m[9]))) > fy)):
                        continue
                    bx, by = cx * T + 8 - 6 - x0, fy - 25 - y0     # the figure's body over its foot line: 12 x 26
                    body = a[by:by + 26, bx:bx + 12] if bx >= 0 and by >= 0 else a[:0, :0]
                    hit = body.size == 312 and body.mean() >= 0.85
                if hit:
                    shut.setdefault(o, []).append((cx, cy))
    doors = set((d[2], d[3]) for d in mp.M.get('doors') or [])
    for o, cs in shut.items():
        before = mp.parts()
        for cx, cy in cs:
            mp.block[cy][cx] = True
        if mp.cuts(before) and not any(min(c[0], c[1], mp.w - 1 - c[0], mp.h - 1 - c[1]) == 0 for c in cs):
            # only a pocket of bare ground is shut in behind the thing (no cell of the story, no door, not the map's rim): it is closed as well
            now = mp.parts()
            size = {}
            for c, p in now.items():
                size.setdefault(p, []).append(c)
            to = {}
            for c, p in before.items():
                if c in now:
                    to.setdefault(p, set()).add(now[c])
            pockets = [p for v in to.values() if len(v) > 1 for p in sorted(v, key=lambda p: -len(size[p]))[1:]]
            if pockets and all(len(size[p]) <= 14 and not any(c in mp.keep or c in doors or c in mp.reserved or min(c[0], c[1], mp.w - 1 - c[0], mp.h - 1 - c[1]) == 0 for c in size[p]) for p in pockets):
                for p in pockets:
                    for cx, cy in size[p]:
                        mp.block[cy][cx] = True
                mp.n['masses'] += len(cs)
                continue
        if mp.cuts(before):                                    # a walk ran through there: cell by cell, what can be closed
            for cx, cy in cs:
                mp.block[cy][cx] = False
            for cx, cy in cs:
                mp.block[cy][cx] = True
                if mp.cuts(before):
                    mp.block[cy][cx] = False
                else:
                    mp.n['masses'] += 1
        else:
            mp.n['masses'] += len(cs)


# ───────────────────────── 4. rects ─────────────────────────
def rects(mp, lanes):
    R = []
    for o in mp.objs:
        name, x, y = o
        left, top, w, h = mp.box(o)
        if name == 'clothesline':                               # the whole line between its posts, not a cell
            xa, row = left + 1, (y - 3) // T                    # ... except where a figure's place lies under the line
            for xe in [c * T for c in range(xa // T, (xa + 38) // T + 1) if (c, row) in mp.keep] + [xa + 38]:
                if xe - xa >= 3:
                    R.append([xa, y - 5, min(xe, left + 39) - xa, 5])
                xa = max(xa, xe + T)
                if xa >= left + 39:
                    break
        elif name.startswith('duel_table_p'):                   # the players sit past the table's cells
            m = mp.SM[name]
            x0 = x - 8 * m[4]
            R.append([x0 - 4, y - 26, 4, 24])                   # narrow enough that the cell beside them (where the spot to
            R.append([x0 + T * m[4], y - 26, 5, 24])            # watch or challenge lies) still takes a figure on its middle
    for o, cols, rows, (xa, xb) in lanes:
        if xb - xa < 14:
            continue
        ca, cb = xa // T, (xb - 1) // T
        y0, y1 = min(rows) * T, (max(rows) + 1) * T
        ok = all(mp.inb(c, r) and mp.land(c, r) and (c, r) not in mp.keep or c in cols for c in range(ca, cb + 1) for r in rows)
        if not ok:
            continue
        for c in range(ca, cb + 1):                              # every cell the opening reaches is opened ...
            for r in rows:
                mp.block[r][c] = False
        # ... and the jambs are closed by the pixel. A cell the opening reaches by half or more takes a figure on its middle
        # (the game sends people along cell middles, and a cell that is free on the grid but shut on its middle is one more
        # thing in the way that nobody sees): there the jamb gives way by the few pixels that takes.
        if (ca + 1) * T - xa >= 8:
            xa = min(xa, ca * T + 5)
        if xb - cb * T >= 8:
            xb = max(xb, cb * T + 12)
        if xa > ca * T:
            R.append([ca * T, y0, xa - ca * T, y1 - y0])
        if xb < (cb + 1) * T:
            R.append([xb, y0, (cb + 1) * T - xb, y1 - y0])
    mp.n['rects'] = len(R)
    return R


# ───────────────────────── 5. ghosts ─────────────────────────
FILL = {'rock': ('rock', 'rock2', 'rock3'), 'ash': ('rock', 'rock2', 'rock3'), 'bank': ('rock', 'rock2'), 'sand': ('rock', 'rock2'), 'gravel': ('rock', 'rock2'),
        'dirt': ('bush', 'rock'), 'cobble': ('rock',), 'plaza': ('bush',), 'plank': ('rock',)}
FILL_DEF = ('bush', 'fern', 'bush')
STAIRS = ('stairs', 'rws_', 'rw_steps', 'stfoot')            # ground pictures that are steps (verify_clip `stairs`)
SMALL = ('rock', 'rock2', 'rock3', 'basalt', 'bush', 'bush_f', 'fern', 'stump', 'lava_rock3', 'shard', 'tallgrass', 'junglegrass')


def ghosts(mp, terrains):
    up, flat = mp.cover()
    cup = up.reshape(mp.h, T, mp.w, T).mean(axis=(1, 3))
    cfl = flat.reshape(mp.h, T, mp.w, T).mean(axis=(1, 3))
    # what one sees of a closed cell: the footprint of the thing standing on it, a picture over a fifth of it, a cliff or wall
    # tile. (The footprint as the game knows it: a piece of the older layouts that stands half a cell off its cells shows on
    # them anyway; the cell beside it that it only shades is a ghost like any other.)
    own = set(c for o in mp.objs for c in mp.foot(o))
    seen_by = lambda x, y: (x, y) in own or cup[y][x] >= 0.2 or cfl[y][x] >= 0.5 or mp.deco[y][x]
    G = set((x, y) for y in range(mp.h) for x in range(mp.w) if mp.block[y][x] and mp.terr[y][x] >= 2 and not seen_by(x, y))
    if not G:
        return
    G -= mp.reserved
    edge = lambda x, y: min(x, y, mp.w - 1 - x, mp.h - 1 - y) <= 1
    part = mp.parts()                                          # which walkable region a free cell belongs to
    names = {}
    for o in mp.objs:
        if o[0] in SMALL:
            names.setdefault((o[1] // T, (o[2] - 1) // T), o[0])
    nb4 = ((1, 0), (-1, 0), (0, 1), (0, -1))
    size = {}                                                  # ghosts hanging together (a thicket) or standing alone
    for c0 in sorted(G):
        if c0 in size:
            continue
        comp, q = {c0}, [c0]
        while q:
            x, y = q.pop()
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1):
                    c = (x + dx, y + dy)
                    if c in G and c not in comp:
                        comp.add(c)
                        q.append(c)
        for c in comp:
            size[c] = len(comp)
    # in open ground: a ghost cell (or two, three in a row beside a wall) opens, if that joins nothing that was apart and a
    # figure standing there is in plain view
    for x, y in sorted(G):
        if edge(x, y) or (x, y) in mp.keep or size[(x, y)] > 3:
            continue
        fr = [(x + dx, y + dy) for dx, dy in nb4 if mp.free(x + dx, y + dy)]
        if not fr or len(set(part.get(c) for c in fr)) > 1 or body_hidden(mp, x, y, trees=True) >= 0.3:
            continue
        part[(x, y)] = part.get(fr[0])
        mp.block[y][x] = False
        G.discard((x, y))
        mp.n['opened'] += 1
    # in a thicket: what one can walk up to gets something one can see
    for x, y in sorted(G):
        if not any(mp.free(x + dx, y + dy) for dx, dy in nb4):
            continue
        near = [names[c] for c in ((x + dx, y + dy) for dx in range(-3, 4) for dy in range(-3, 4)) if c in names]
        pool = [n for n in (near or FILL.get(terrains[mp.terr[y][x]], FILL_DEF)) if n in mp.SM]
        pool = (sorted(pool) if near else pool) + [n for n in ('bush', 'rock') if n in mp.SM]
        k = int(_hash(x, y, 5) * len(pool)) % max(1, len(pool) - 2)
        for name in pool[k:] + pool[:k]:                       # one whose picture really shows on the cell
            m = mp.SM[name]
            o = (name, x * T + 8, y * T + T - 1)
            g = np.zeros((T, T), dtype=bool)
            bx, by = o[1] - m[8] - x * T, o[2] - m[3] - y * T
            a = mp.al(name)
            ix0, iy0, ix1, iy1 = max(0, bx), max(0, by), min(T, bx + m[2]), min(T, by + m[3])
            if ix1 > ix0 and iy1 > iy0:
                g[iy0:iy1, ix0:ix1] = a[iy0 - by:iy1 - by, ix0 - bx:ix1 - bx]
            if g.mean() >= 0.3:
                mp.objs.append(o)
                mp.n['filled'] += 1
                break


def body_hidden(mp, cx, cy, skip=None, trees=False):
    """Share of the figure's body (12 x 26 over its foot line, standing on the middle of the cell) that a thing drawn in front of it covers.
    Trees and what one plainly stands under (OVERHEAD) do not count."""
    fy = cy * T + 12
    worst = 0.0
    for o in mp.objs:
        m = mp.SM[o[0]]
        if o is skip or m[6] or not fy < o[2] or o[0] == 'lamp_glow' or (not trees and (o[0].startswith(PLANTS) or o[0].startswith(OVERHEAD))):
            continue
        if m[9] is not None and not (o[2] - min(m[10], abs(cx * T + 8 - (o[1] + m[9]))) > fy):
            continue
        x0, y0 = o[1] - m[8], o[2] - m[3]
        bx, by = cx * T + 8 - 6 - x0, fy - 25 - y0
        if bx < 0 or by < 0 or bx + 12 > m[2] or by + 26 > m[3]:
            continue
        worst = max(worst, float(mp.al(o[0])[by:by + 26, bx:bx + 12].mean()))
    return worst


def unhide_spots(M, SM, sheet, keep, spots, log=None):
    """A named spot at a bench that a house built deeper (or the new clock tower) now hides: bench and spot move together to
    the nearest place in plain view - the bench on free ground that no figure of the story stands on, the spot the free cell
    before it, nothing cut off. -> [(spot id, (old cell), (new cell))]"""
    mp = Map(M, SM, sheet, keep)
    mp.stairs = set()
    out = []
    builds = [o for o in mp.objs if mp.is_build(o) and SM[o[0]][2] >= 48]
    zones = _door_zones(mp)
    for sp in spots or ():
        if not isinstance(sp, dict) or not str(sp.get('id', '')).startswith('bench') or body_hidden(mp, sp['x'], sp['y']) < 0.6:
            continue
        near = sorted((abs(o[1] // T - sp['x']) + abs((o[2] - 1) // T - sp['y']), i) for i, o in enumerate(mp.objs) if o[0] == 'bench')
        if not near or near[0][0] > 4:
            continue
        o = mp.objs[near[0][1]]
        cs0 = mp.foot(o)
        was = [c for c in cs0 if mp.block[c[1]][c[0]]]
        mp.objs[:] = [p for p in mp.objs if p is not o]
        for x, y in cs0:
            mp.block[y][x] = False
        before = mp.parts()
        rch = mp.reach()
        fw = SM['bench'][4]
        done = None
        for d, x, y in sorted((abs(x - sp['x']) + abs(y - sp['y']), x, y) for x in range(sp['x'] - 9, sp['x'] + 10) for y in range(sp['y'] - 9, sp['y'] + 10)):
            cs = [(x + i, y - 1) for i in range(fw)]                # the bench, the spot (x, y) before its left half
            if not all(mp.free(*c) and c not in mp.keep and not mp.deco[c[1]][c[0]] for c in cs + [(x, y)]) or (x, y) not in rch:
                continue
            if any((cx + dx, cy) in mp.keep for cx, cy in cs for dx in (-1, 1)) or any(not mp.free(cx + dx, cy + dy) for cx, cy in cs + [(x, y)] for dx, dy in ((-1, 0), (1, 0), (0, 1)) if (cx + dx, cy + dy) not in cs + [(x, y)]):
                continue                                           # open ground around it: not squeezed in beside a wall or another thing
            cand = ('bench', x * T + 8 * fw, y * T)
            if body_hidden(mp, x, y) > 0.1 or _hidden_share(mp, cand, builds) > 0.02 or _in_zone(mp, cand, zones):
                continue
            if any(abs(cx - d[2]) <= 1 and 0 <= cy - d[3] <= 6 for d in mp.M.get('doors') or [] for cx, cy in cs + [(x, y)]):
                continue                                           # not on the way up to a door
            bx, by, bw, bh = mp.box(cand)
            if mp.shown(bx, by, bw, bh).any():                     # in nobody's picture
                continue
            n0 = len(mp.objs)
            mp.set(*cand)
            if mp.cuts(before):
                del mp.objs[n0:]
                for cx, cy in cs:
                    mp.block[cy][cx] = False
                continue
            done = (x, y)
            break
        if done is None:
            mp.objs.append(o)
            for x, y in was:
                mp.block[y][x] = True
            continue
        out.append((sp['id'], (sp['x'], sp['y']), done))
        sp['x'], sp['y'] = done
    return out


def tidy(M, SM, sheet, keep, terrains, states=None, deco=None, points=(), figs=(), spots=(), cells=()):
    fixed, reserved = [], set()
    for st in (states or {}).values():                         # what a state of the map (map-states.js) swaps: hands off
        fixed += [tuple(o) for o in st['drop']]
        reserved |= set(tuple(c) for c in st['free']) | set(tuple(c) for c in st['shut'])
        for n, x, y in list(st['drop']) + list(st['add']):
            m = SM[n]
            reserved |= set((cx, cy) for cy in range((y - m[3]) // T, (y - 1) // T + 1) for cx in range((x - m[8]) // T, (x - m[8] + m[2] - 1) // T + 1))
    mp = Map(M, SM, sheet, keep, fixed, reserved)
    mp.stairs = set(v for k, v in (deco or {}).items() if k.startswith(STAIRS))
    mp.terrains = list(terrains)   # steps stay clear; other ground pictures (paving) carry things
    mp.figs = set(tuple(c) for c in figs)                      # where a figure stands: the story's cells and the named spots
    mp.cells = set(tuple(c) for c in cells or ())
    mp.spots = [s_ for s_ in spots or () if isinstance(s_, dict)]   # the named spots themselves: one a landmark hides may step aside (figures)
    lanes = passages(mp)
    doors_and_edges(mp, lanes)
    apart(mp, points)
    figures(mp, terrains)
    if mp.left:
        M['unseen'] = mp.left
    if mp.moved_spots:
        M['respot'] = mp.moved_spots
    import w11_clip                                            # 2d. no two things stand in each other (verify_clip.py)
    for k_, v_ in w11_clip.unclip(mp, points).items():
        mp.n['clip_' + k_] = v_
    masses(mp, lanes)
    R = rects(mp, lanes)
    if R:
        M['rects'] = R
    ghosts(mp, terrains)
    for k_, v_ in w11_clip.unclip(mp, points, late=True).items():   # a rock or shrub the thicket rule has just set into a thing: it goes again
        mp.n['clip_' + k_] = mp.n.get('clip_' + k_, 0) + v_
    return mp.n
