# -*- coding: utf-8 -*-
"""The six districts of Port Mulligan, each laid out by hand: closed rows on winding lanes (old_lanes), the great square
(market), stepped terraces above the town beach (terraces), the church on its knoll (church_hill), sheds, slip and
customs yard (shipyard) and stilt houses on the sand (fishers_row).

areas.build_area hands a map with `district` in its plan to build() here. The coast still comes from build_area (so
the sea meets the neighbouring maps exactly as before); everything on the land is placed by the layouts below with the
small canvas `Cv`: ground and pavings (w4_tiles, drawn as deco over a base terrain), buildings of the kit
(w4_buildings; several doors per row), props, walls, and at the end a walk from the exits to every door, spot and sign.

Doors: the first doors of a map are the ones it always had (same number, same order, same building kind, so the
rooms behind them stay exactly the same); every further door of a row is appended after them (`ndoors` tells export.py
where they start; their rooms get seeds of their own and so never shift a room of another map)."""
import math
import areas, tiles, w4_tiles, w4_buildings
from pal import vnoise

W, H = areas.W, areas.H
TI = tiles.TI
_EH, _EN = vnoise(4242)                                  # the wavy line where the town's paving ends: the same on both maps of an edge
NATURAL = ('tree', 'bigtree', 'palm', 'pine', 'bush', 'rock', 'fern', 'tallgrass', 'junglegrass', 'flowers', 'tuft', 'rim_', 'hedge', 'stump', 'log', 'jtree', 'mushrooms', 'reeds', 'crop_', 'boulder',
           'fruit', 'banana')

# the doors every district always had: (building kind as export.py knows it, place id)
OLD_DOORS = {
    'old_lanes': ['ol_stone', 'ol_low', 'ol_stone', 'ol_stone', 'ol_stone', 'ol_gable', 'b_post', 'ol_stone', 'ol_stone', 'ol_stone', 'ol_stone', 'ol_low', 'ol_board', 'ol_stone', 'ol_stone',
                  'b_tavern', 'b_smithy', 'b_bakery'],
    'church_hill': ['ch_alms', 'ch_cottage', 'ch_brick', 'ch_cottage', 'b_guesthouse', 'ch_stone', 'ch_cottage', 'ch_cottage', ('church', 'w_church'), 'b_school'],
    'terraces': ['te_tower', 'te_cube', 'te_blue', 'te_tower', 'te_cube', 'te_blue', 'te_blue', 'te_hip', 'te_blue', 'te_cube', 'te_cube', 'te_blue', 'te_blue'],
    'market': ['b_grocer', 'b_bakery', 'mk_tall', 'b_post', 'mk_shop', 'mk_shop', 'mk_tall', 'mk_shop', 'mk_tall', 'mk_shop', 'mk_tall', 'b_chandler', 'mk_tall', 'b_tavern', 'mk_shop', 'mk_tall',
               'mk_shop', 'mk_shop', 'mk_tall', ('townhall', 'w_townhall')],
    'shipyard': ['sy_office', 'b_smokehouse', 'sy_brick', 'sy_brick', 'sy_office', 'b_shipwright', ('b_customs', 'w_customs'), 'b_warehouse', 'b_warehouse2', 'b_harbormaster'],
    'fishers_row': ['b_hut', 'fr_blue', 'b_hut', 'b_hut', ('b_smokehouse', 'w_smokehouse')],
}
EXTRA_HOME = {'old_lanes': ('ol_stone', 'ol_low', 'ol_gable', 'ol_board'), 'church_hill': ('ch_cottage', 'ch_brick', 'ch_stone'), 'terraces': ('te_cube', 'te_blue', 'te_hip'),
              'market': ('mk_tall', 'mk_shop'), 'shipyard': ('sy_brick', 'sy_office'), 'fishers_row': ('b_hut', 'fr_blue')}
# The further homes of every district in the order of their room numbers (room <map>__<len(OLD_DOORS) + i>) with the kind of
# room behind each. Fixed here, so that a house may move on the map (or get a wider gateway beside it) and still lead into
# the room it always had: a layout either leaves all its further doors as 'x' (then they are numbered row by row, west to
# east, as before) or gives every one of them its number (len(OLD_DOORS) + i).
XKIND = {
    'old_lanes': ['ol_low', 'ol_stone', 'ol_stone', 'ol_stone', 'ol_board', 'ol_low', 'ol_gable', 'ol_stone', 'ol_gable', 'ol_low', 'ol_gable', 'ol_gable', 'ol_board', 'ol_stone', 'ol_gable',
        'ol_board', 'ol_stone', 'ol_low', 'ol_board', 'ol_gable', 'ol_board', 'ol_gable', 'ol_stone', 'ol_board', 'ol_stone', 'ol_low', 'ol_gable', 'ol_stone', 'ol_gable', 'ol_stone', 'ol_low',
        'ol_board', 'ol_stone', 'ol_gable', 'ol_board', 'ol_gable', 'ol_stone', 'ol_board', 'ol_board', 'ol_stone', 'ol_gable', 'ol_board', 'ol_stone', 'ol_board'],
    'market': ['mk_tall', 'mk_shop', 'mk_shop', 'mk_shop', 'mk_shop', 'mk_shop', 'mk_shop', 'mk_shop', 'mk_tall', 'mk_shop', 'mk_tall', 'mk_shop', 'mk_tall', 'mk_tall', 'mk_tall', 'mk_shop',
        'mk_shop', 'mk_shop', 'mk_shop', 'mk_shop', 'mk_tall', 'mk_shop', 'mk_tall', 'mk_shop', 'mk_shop'],
    'terraces': ['te_cube', 'te_cube', 'te_cube', 'te_blue', 'te_hip', 'te_blue', 'te_cube', 'te_hip', 'te_cube', 'te_cube', 'te_hip', 'te_cube', 'te_blue', 'te_blue', 'te_blue', 'te_hip', 'te_hip',
        'te_blue'],
    'church_hill': ['ch_cottage', 'ch_cottage', 'ch_cottage', 'ch_cottage', 'ch_cottage', 'ch_cottage', 'ch_cottage', 'ch_stone'],
    'shipyard': ['sy_brick', 'sy_brick', 'sy_office', 'sy_brick', 'sy_office', 'sy_brick', 'sy_office'],
    'fishers_row': ['b_hut', 'fr_blue', 'fr_blue', 'b_hut', 'fr_blue', 'fr_blue', 'b_hut', 'fr_blue', 'b_hut', 'b_hut', 'fr_blue', 'b_hut', 'b_hut', 'b_hut', 'b_hut', 'fr_blue', 'fr_blue', 'b_hut'],
}
BASE_OF = {'pv_sett': 'cobble', 'pv_fan': 'cobble', 'pv_brick': 'cobble', 'pv_conc': 'plaza', 'pv_ballast': 'gravel', 'pv_boardv': 'plank', 'pv_slip': 'plaza', 'pv_soil': 'dirt', 'pv_quay': 'plaza',
           'pv_flag_a': 'plaza', 'pv_flag_b': 'plaza', 'pv_band': 'plaza', 'pv_rail_h': 'gravel', 'pv_rail_v': 'gravel', 'pv_hazard': 'plaza', 'pv_flag_d': 'plaza', 'pv_gutter_v': 'cobble',
           'pv_gutter_h': 'cobble', 'pv_drain': 'cobble', 'rw_top': 'cobble', 'rw_base': 'cobble', 'rw_low': 'cobble', 'rw_steps': 'cobble'}


ROADS = ('dirt', 'cobble', 'plaza', 'plank', 'gravel')
# what a footpath from a door to the lane is laid with in each district: (base terrain, paving of w4_tiles or None)
PATH = {'old_lanes': ('cobble', 'pv_sett'), 'market': ('cobble', 'pv_sett'), 'terraces': ('cobble', 'pv_brick'), 'church_hill': ('gravel', None), 'shipyard': ('cobble', 'pv_sett'),
        'fishers_row': ('plank', 'pv_boardv')}


def link_doors(terr, deco, block, doors, objs, SM, path=None, D=None):
    """Every house door gets a visible way to the roads of its map (Spielgestalter 14.12.2026: no house without a path).
    The roads are the walkable cells of road terrain that hang together with the edge of the map (or, on a map whose roads
    reach no edge, its largest paved area). A door whose cell is not one of them gets a footpath: the shortest walk over free
    cells to the nearest of them, laid with `path` (terrain, paving) or, without one, with the ground of the road it meets.
    Flowers and tufts on the new path are taken away. doors: [(x, y)]. -> the cells laid, per door."""
    Hh, Ww = len(terr), len(terr[0])
    R_ = set(TI[t] for t in ROADS)
    walk = lambda x, y: 0 <= x < Ww and 0 <= y < Hh and not block[y][x] and terr[y][x] >= 2
    road = lambda x, y: walk(x, y) and terr[y][x] in R_

    def flood(starts):
        seen = set(starts)
        q = list(seen)
        while q:
            x, y = q.pop()
            for c in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if c not in seen and road(*c):
                    seen.add(c)
                    q.append(c)
        return seen
    edge = [(x, y) for x in range(Ww) for y in (0, Hh - 1)] + [(x, y) for y in range(Hh) for x in (0, Ww - 1)]
    net = flood([c for c in edge if road(*c)])
    if not net:
        left = set((x, y) for y in range(Hh) for x in range(Ww) if road(x, y))
        while left:
            comp = flood([next(iter(sorted(left)))])
            left -= comp
            if len(comp) > len(net):
                net = comp
    out = []
    for d in doors:
        d = (d[0], d[1])
        if d in net or not net or not walk(*d):
            continue
        prev = {d: None}
        q = [d]
        hit = None
        while q and hit is None:                               # breadth first: straight on before a turn, down the screen first
            nq = []
            for c in q:
                if c in net:
                    hit = c
                    break
                for n_ in ((c[0], c[1] + 1), (c[0] - 1, c[1]), (c[0] + 1, c[1]), (c[0], c[1] - 1)):
                    if n_ not in prev and walk(*n_):
                        prev[n_] = c
                        nq.append(n_)
            q = nq
        if hit is None:
            continue
        cells = []
        c = prev[hit]
        while c is not None:
            cells.append(c)
            c = prev[c]
        for x, y in cells:
            if path:
                terr[y][x] = TI[path[0]]
                deco[y][x] = w4_tiles.at(D, path[1], x, y) if path[1] and D else 0
            else:
                terr[y][x] = terr[hit[1]][hit[0]]
                deco[y][x] = 0
        cs = set(cells)
        objs[:] = [o for o in objs if not (((o[1] // 16, (o[2] - 1) // 16) in cs) and SM[o[0]][6] and o[0].startswith(NATURAL))]
        net |= flood(cells)
        out.append(cells)
    return out


class Cv(object):
    def __init__(s, A0, SM, D, PP):
        s.A, s.SM, s.D, s.PP = A0, SM, D, PP
        s.id = A0['id']
        s.BM = w4_buildings.meta()
        raw = areas.build_area(dict(A0, _raw=1, items=[], extras=[], ridges=[], signs=(), spots=(), fill=None), SM, D, PP)
        s.exits = raw['exits']
        s.epos = {d: v[1] for d, v in A0['links'].items()}
        rt = raw['terr']
        # the sea: every water cell of the island's one water picture (w4_water), whichever side it comes in from, so the
        # shore leaves this map at exactly the cells where the neighbouring maps take it up
        # (water that reaches the edge of the map; the ponds build_area scatters inland are not taken over)
        q = [c for c in [(x, y) for x in range(W) for y in (0, H - 1)] + [(x, y) for y in range(H) for x in (0, W - 1)] if rt[c[1]][c[0]] < 2]
        sea = set(q)
        while q:
            x, y = q.pop()
            for c in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= c[0] < W and 0 <= c[1] < H and c not in sea and rt[c[1]][c[0]] < 2:
                    sea.add(c)
                    q.append(c)
        s.sea = sea
        s.solid = set()                                      # cells under a building: the edge pass (w4_water.seal) never opens them
        base = TI[A0.get('ground', 'cobble')]
        beach = TI[A0.get('beach', 'sand')]
        s.terr = [[base] * W for _ in range(H)]
        s.deco = [[0] * W for _ in range(H)]
        s.block = [[False] * W for _ in range(H)]
        s.lock = [[False] * W for _ in range(H)]             # cells the strewing leaves alone
        s.shore = set()
        for y in range(H):
            for x in range(W):
                if (x, y) in sea:
                    s.terr[y][x] = rt[y][x]
                    s.block[y][x] = True
                elif any((x + dx, y + dy) in sea for dy in (-2, -1, 0, 1, 2) for dx in (-2, -1, 0, 1, 2)):
                    s.terr[y][x] = beach
                    s.shore.add((x, y))
        s.objs, s.places, s.spots, s.signs = [], [], [], []
        s.doors = {}
        s.xdoors = []
        s.gates = []                                         # the cells in front of every gateway through a row
        s.doors2 = []                                        # a second door into a room: (number of the room's door, x, y, dx, dy, px, py)
        s.h, s.n = vnoise(977 + A0['idx'] * 13)
        s.sp_txt = {sp[0]: sp[3] for sp in A0.get('spots', ())}
        s.sg_txt = [sg[2] for sg in A0.get('signs', ())]
        for cs in s.openings().values():
            for x, y in cs:
                s.lock[y][x] = True
        s.kept = [tuple(c_) for c_ in areas._keep_cells().get(s.id, ()) if s.inb(*c_)]   # cells the story sets figures on: nothing is strewn there
        for x, y in s.kept:
            s.lock[y][x] = True

    # ── ground ──
    def inb(s, x, y):
        return 0 <= x < W and 0 <= y < H

    def cells(s, x0, y0, x1, y1):
        return [(x, y) for y in range(max(0, min(y0, y1)), min(H - 1, max(y0, y1)) + 1) for x in range(max(0, min(x0, x1)), min(W - 1, max(x0, x1)) + 1)]

    def fill(s, t, x0, y0, x1, y1, sea=False, clear=True):
        for x, y in s.cells(x0, y0, x1, y1):
            if (x, y) in s.sea and not sea:
                continue
            if (x, y) in s.sea:
                s.sea.discard((x, y))
                s.block[y][x] = False
            s.terr[y][x] = TI[t]
            if clear:
                s.deco[y][x] = 0

    def pave(s, name, x0, y0, x1, y1, sea=False, base=None, only=None):
        for x, y in s.cells(x0, y0, x1, y1):
            if (x, y) in s.sea and not sea:
                continue
            if only is not None and s.terr[y][x] not in [TI[t] for t in only]:
                continue
            if (x, y) in s.sea:
                s.sea.discard((x, y))
                s.block[y][x] = False
            s.terr[y][x] = TI[base or BASE_OF.get(name, 'cobble')]
            s.deco[y][x] = w4_tiles.at(s.D, name, x, y)

    def ground(s, t, shore=False):
        for y in range(H):
            for x in range(W):
                if (x, y) not in s.sea and (shore or (x, y) not in s.shore):
                    s.terr[y][x] = TI[t]

    def rwall(s, y, x0, x1, steps=()):
        """A retaining wall two cells high (rows y and y + 1) from x0 to x1, with flights of steps at the given columns."""
        for x in range(max(0, x0), min(W - 1, x1) + 1):
            if (x, y) in s.sea or (x, y + 1) in s.sea:
                continue
            st = x in steps
            h = ('m' if x - 1 in steps and x + 1 in steps else 'r' if x - 1 in steps else 'l' if x + 1 in steps else 's') if st else ''
            open_ = lambda xx: s.inb(xx, y) and (xx, y) not in s.sea and (xx, y + 1) not in s.sea
            end = '' if st else 'l' if x == x0 and x > 0 and open_(x - 1) else 'r' if x == x1 and x < W - 1 and open_(x + 1) else ''
            for yy, part, v in ((y, 'rw_top', 't'), (y + 1, 'rw_base', 'b')):
                s.terr[yy][x] = TI['cobble']
                # a flight: its own step tiles with a pier either side; a free end of the wall: a pier (w4_tiles, round 7)
                s.deco[yy][x] = s.D['rws_%s%s' % (h, v)] if st else s.D['rwe_%s%s%d' % (end, v, x % 2)] if end else w4_tiles.at(s.D, part, x, yy)
                s.block[yy][x] = not st
                s.lock[yy][x] = True
            if st:                                         # nothing stands at the head or the foot of a flight,
                for yy in (y - 1, y + 2, y + 3):           # and nothing beside its foot leans a crown over it
                    for xx in ((x,) if yy < y else (x - 1, x, x + 1)):
                        if s.inb(xx, yy):
                            s.lock[yy][xx] = True

    def tile(s, name, x, y):
        if s.inb(x, y):
            s.deco[y][x] = s.D[name] if name in s.D else w4_tiles.at(s.D, name, x, y)

    def blk(s, x0, y0, x1, y1, v=True):
        for x, y in s.cells(x0, y0, x1, y1):
            s.block[y][x] = v

    def keep(s, x0, y0, x1, y1):
        for x, y in s.cells(x0, y0, x1, y1):
            s.lock[y][x] = True

    # ── the edge of the town ──
    def depth(s, side, x, y):
        """-> (cells into the map from that side, position along it)."""
        return {'W': (x, y), 'E': (W - 1 - x, y), 'N': (y, x), 'S': (H - 1 - y, x)}[side]

    def wave(s, side, i, amp, bias=0.0, reach=0):
        """Where the town's paving ends at position i of an edge, in cells from the edge line INTO THE TOWN (below 0: the
        paving runs out into the country). Seeded by the pair of maps, so both draw the same line; along the road that
        crosses the edge the paving runs `reach` cells out and narrows."""
        nb = s.exits.get(side) or 'sea'
        k = sum(ord(ch) * (j + 3) for j, ch in enumerate(min(s.id, nb) + '|' + max(s.id, nb)))
        b = bias + amp * (2 * _EN(i / 5.0 + k % 97, k % 13 + 0.5) - 1) + 0.5 * amp * (2 * _EN(i / 2.1 + 7, k % 31 + 0.5) - 1)
        if reach and side in s.epos:
            e = s.epos[side]
            dist = 0 if e - 1 <= i <= e + 3 else min(abs(i - (e - 1)), abs(i - (e + 3)))
            b = min(b, -(reach - 1.3 * dist))
        return b

    def wavy(s, side, town, amp=4.0, bias=0.0, reach=0, tile='pv_sett', green='grass', span=None, base=None, skip=()):
        """The town side of an edge (town=True): `green` comes in from the country as far as the line of wave().
        The country side (town=False): the paving `tile` runs out to that line. -> the cells changed."""
        out = []
        n = int(abs(bias) + 1.5 * amp + reach) + 2
        for y in range(H):
            for x in range(W):
                u, i = s.depth(side, x, y)
                if u > n or (span and not span[0] <= i <= span[1]) or (x, y) in s.sea:
                    continue
                b = s.wave(side, i, amp, bias, reach)
                if town:
                    if u + 0.5 < b and (x, y) not in s.solid:
                        s.terr[y][x] = TI[green]
                        s.deco[y][x] = 0
                        out.append((x, y))
                elif u + 0.5 < -b and (x, y) not in s.solid and not s.lock[y][x] and s.terr[y][x] not in [TI[t] for t in skip]:
                    s.clear([(x, y)])
                    s.terr[y][x] = TI[base or BASE_OF.get(tile, 'cobble')]
                    s.deco[y][x] = w4_tiles.at(s.D, tile, x, y) if tile else 0
                    out.append((x, y))
        return out

    def clear(s, cells):
        """Takes away what grows or lies loose on these cells (trees, bushes, rocks, pieces of a rim) and frees them."""
        cs = set(cells)
        keep = []
        for o in s.objs:
            c = (o[1] // 16, (o[2] - 1) // 16)
            if c in cs and o[0].startswith(NATURAL) and not s.lock[c[1]][c[0]]:
                continue
            keep.append(o)
        gone = len(s.objs) - len(keep)
        s.objs[:] = keep
        left = set((o[1] // 16, (o[2] - 1) // 16) for o in s.objs if not s.SM[o[0]][6])
        for x, y in cs:
            if (x, y) not in s.sea and (x, y) not in s.solid and (x, y) not in left and not s.lock[y][x] and not s.deco[y][x]:
                s.block[y][x] = False
                if s.terr[y][x] == TI['shade']:
                    s.terr[y][x] = TI['grass']
        return gone

    def belt(s, side, d0, d1, trees=('tree0', 'tree1', 'palm0'), span=None, seed=0, big='bigtree0'):
        """A belt of wood along an edge, as the first maps have it on every land side: its depth wanders between d0 and d1."""
        n_ = 0
        for y in range(H):
            for x in range(W):
                u, i = s.depth(side, x, y)
                if (span and not span[0] <= i <= span[1]) or (x, y) in s.sea or s.block[y][x] or s.lock[y][x] or s.deco[y][x] or s.terr[y][x] not in (TI['grass'], TI['sand'], TI['shade'], TI['meadow']):
                    continue
                if u >= d0 + (d1 - d0) * (0.6 * _EN(i / 4.0 + seed, 3.5 + seed) + 0.4 * _EN(i / 1.7 + seed, 9.5)):
                    continue
                if any(abs(dc[0] - x) <= 2 and 0 <= y - dc[1] < 5 for dc in s.fronts()):   # no crown in front of a house door
                    continue
                s.block[y][x] = True
                s.lock[y][x] = True
                s.terr[y][x] = TI['shade']
                if (x + y) % 2 == 0:
                    name = trees[int(s.h(x, y) * 97) % len(trees)]
                    if s.h(x + 9, y) > 0.88 and big in s.SM:
                        name = big
                    s.objs.append((name, x * 16 + 8 + int(s.h(x + 3, y) * 8) - 4, y * 16 + 16 - int(s.h(x, y + 3) * 6)))
                    n_ += 1
        return n_

    # ── the shore ──
    def water(s, x0, y0, x1, y1, deep=False):
        """A basin cut into the land (a dock, the foot of a slip)."""
        for x, y in s.cells(x0, y0, x1, y1):
            s.terr[y][x] = TI['deep' if deep else 'sea']
            s.deco[y][x] = 0
            s.block[y][x] = True
            s.sea.add((x, y))

    def coast(s, r=1):
        """The land cells within r cells of the water, as the shore stands now (after basins and moles)."""
        return [(x, y) for y in range(H) for x in range(W) if (x, y) not in s.sea
                and any((x + dx, y + dy) in s.sea for dy in range(-r, r + 1) for dx in range(-r, r + 1))]

    def depths(s, x0, y0, x1, y1):
        """Deep water again where no land is near, shallows along every shore of the box (after basins and moles)."""
        for x, y in s.cells(x0, y0, x1, y1):
            if (x, y) in s.sea:
                near = any((x + dx, y + dy) not in s.sea for dy in range(-3, 4) for dx in range(-3, 4) if s.inb(x + dx, y + dy) and abs(dx) + abs(dy) < 6)
                s.terr[y][x] = TI['sea' if near else 'deep']

    def afloat(s, name, x, y):
        """A boat lying in the water (pixel position of its keel)."""
        if name in s.SM:
            s.objs.append((name, x, y))

    # ── things ──
    def prop(s, name, x, y, block=True, dx=0, dy=0):
        """A prop on the cell (x, y): the left cell of its footprint, the row it stands on."""
        if name not in s.SM:
            return False
        m = s.SM[name]
        fw, fd = max(1, m[4]), max(1, m[5])
        if name == 'lamp' and 'lamp_glow' in s.SM:
            s.objs.append(('lamp_glow', x * 16 + 8, y * 16 + 36))
        s.objs.append((name, x * 16 + 8 * fw + dx, y * 16 + 16 + dy))
        if not m[6]:
            for cx, cy in s.cells(x, y - fd + 1, x + fw - 1, y):
                if block:
                    s.block[cy][cx] = True
                s.lock[cy][cx] = True
        return True

    def unplug(s, items):
        """Removes props that plug a lane: (name, x, y) as for prop() (left cell of the footprint, the row it stands on). The
        strew check counts cells, but in the game a roof or gable reaching into the next row narrows the lane, so a tub or a
        crate there can close it."""
        for name, x, y in items:
            fw = max(1, s.SM[name][4]) if name in s.SM else 1
            hit = [o for o in s.objs if o[0] == name and o[1] == x * 16 + 8 * fw and o[2] == y * 16 + 16]
            if not hit:
                print('!! unplug: kein', name, 'auf', x, y)
                continue
            for o in hit:
                s.objs.remove(o)
            for cx in range(x, x + fw):
                s.block[y][cx] = False
                s.lock[y][cx] = False

    def line(s, name, x0, y0, x1, y1, skip=()):
        n_ = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n_ + 1):
            x, y = int(round(x0 + (x1 - x0) * i / max(1, n_))), int(round(y0 + (y1 - y0) * i / max(1, n_)))
            if (x, y) not in skip and x not in skip and s.inb(x, y) and not s.block[y][x]:
                s.prop(name[i % len(name)] if isinstance(name, (list, tuple)) else name, x, y)

    def bld(s, name, x0, yb, d=None, yard=None, gap=True):
        """A building of the kit with the left cell of its footprint at x0 and its front row at yb. d: for each of its
        doors the number of an old door of the map, 'x' for a further home, None for a door that stays shut."""
        base = name[:-2] if name.endswith('_n') else name
        bm = s.BM[base]
        m = s.SM[name]
        wt, dt = bm['wt'], bm['dt']
        back = name.endswith('_n')
        s.objs.append((name, x0 * 16 + wt * 8, (yb + 1) * 16 - (0 if back else 6) + (0 if back else bm['by'])))
        gaps = set()
        for gx, gn in bm.get('gaps') or []:
            gaps.update(range(gx, gx + gn))
        hide = int((m[3] - bm['by'] - 6) // 16) - dt if yard is None else yard
        for cx, cy in s.cells(x0, yb - dt + 1 - max(0, hide), x0 + wt - 1, yb):
            if cx - x0 in gaps and not back and gap:
                s.lock[cy][cx] = True
                if cy == yb:
                    s.gates.append((cx, yb + 1))
                    for gy in (yb + 1, yb + 2, yb - dt, yb - dt - 1):   # the way through stays clear on both sides
                        if s.inb(cx, gy):
                            s.lock[gy][cx] = True
                continue
            s.block[cy][cx] = True
            s.lock[cy][cx] = True
            s.solid.add((cx, cy))
            if (cx, cy) in s.sea:
                s.sea.discard((cx, cy))
                s.terr[cy][cx] = TI['plaza']
        if not back:
            for i, dpx in enumerate(bm['doors']):
                k = d[i] if d and i < len(d) else ('x' if d is None else None)
                cell = ((x0 * 16 + dpx) // 16, yb + 1)
                if s.inb(*cell):
                    s.lock[cell[1]][cell[0]] = True
                if k is None:
                    continue
                rec = (cell[0], cell[1], 0, -1, x0 * 16 + dpx, (yb + 1) * 16)
                if k == 'x':
                    if s.inb(*cell) and 0 < cell[0] < W - 1 and cell[1] < H - 1:
                        s.xdoors.append(rec)
                else:
                    assert k not in s.doors, (s.id, 'door twice', k)
                    s.doors[k] = rec
        for pn, pdx, pdy in bm.get('parts') or []:
            s.bld(pn, x0 + pdx, yb + pdy, d=[], yard=0)
        return x0 + wt

    def seq(s, yb, x, *items):
        """Buildings side by side from x on: 'name', ('name', doors), a number (so many cells left open), ('y', n) a
        new front row from here on."""
        for it in items:
            if isinstance(it, int):
                x += it
            elif it[0] == 'y':
                yb = it[1]
            elif isinstance(it, str):
                x = s.bld(it, x, yb)
            else:
                x = s.bld(it[0], x, yb, d=list(it[1]) if it[1] is not None else None, **(it[2] if len(it) > 2 else {}))
        return x

    def spot(s, sid, x, y):
        s.spots.append({'id': sid, 'x': x, 'y': y, 'text': s.sp_txt[sid]})
        s.lock[y][x] = True

    def sign(s, i, x, y, name='signpost'):
        s.prop(name, x, y)
        s.signs.append([x, y, s.sg_txt[i]])

    def place(s, pid, x, y):
        s.places.append({'id': pid, 'name': s.A['pl'][pid][0] if pid in s.A.get('pl', {}) else s.PP[pid]['n'], 'x': x, 'y': y})
        s.lock[y][x] = True

    # ── walking ──
    def openings(s):
        out = {}
        for d, e in s.epos.items():
            if d in 'WE':
                x = 0 if d == 'W' else W - 1
                out[d] = [(x + (i if d == 'W' else -i), y) for y in range(e - 1, e + 4) for i in range(3)]
            else:
                y = 0 if d == 'N' else H - 1
                out[d] = [(x, y + (i if d == 'N' else -i)) for x in range(e - 1, e + 4) for i in range(3)]
        return out

    def free(s, x, y):
        return s.inb(x, y) and not s.block[y][x] and s.terr[y][x] >= 2

    def reach(s, starts):
        seen = set(c for c in starts if s.free(*c))
        q = list(seen)
        while q:
            x, y = q.pop()
            for c in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if c not in seen and s.free(*c):
                    seen.add(c)
                    q.append(c)
        return seen

    def strew(s, names, x0, y0, x1, y1, n, seed=0, on=None, wall=False, deco=None, among=None):
        """Scatters n props over the free cells of a box without ever closing a way: a prop is only kept if every
        free cell can still be reached. wall: only against something that already stands."""
        op = [c for v in s.openings().values() for c in v]
        R0 = len(s.reach(op))
        cand = [c for c in s.cells(x0, y0, x1, y1) if s.free(*c) and not s.lock[c[1]][c[0]] and (on is None or s.terr[c[1]][c[0]] in [TI[t] for t in on])
                and (deco is None or s.deco[c[1]][c[0]] in deco) and (among is None or c in among)]
        cand.sort(key=lambda c: s.h(c[0] * 37 + seed, c[1] * 53 + seed * 2))
        k = 0
        for x, y in cand:
            if k >= n:
                break
            name = names[int(s.h(x + seed * 7, y * 3 + seed) * 997) % len(names)]
            if name not in s.SM:
                continue
            m = s.SM[name]
            fw, fd = max(1, m[4]), max(1, m[5])
            cs = s.cells(x, y - fd + 1, x + fw - 1, y)
            if len(cs) != fw * fd or any(not s.free(*c) or s.lock[c[1]][c[0]] for c in cs):
                continue
            if wall and not any(s.inb(cx + ddx, cy + ddy) and s.block[cy + ddy][cx + ddx] and (cx + ddx, cy + ddy) not in s.sea for cx, cy in cs for ddx, ddy in ((0, -1), (-1, 0), (1, 0))):
                continue
            if s.id in CLEAR_DOORS and name.startswith(TALL):     # no crown in front of a house door, none over a gateway
                rch = 6 if name.startswith('bigtree') else 4
                if any(abs(dc[0] - x) <= 2 and 0 <= y - dc[1] < rch for dc in s.fronts()):
                    continue
            if any(abs(ox - (x * 16 + 8 * fw)) < 24 + 8 * fw and abs(oy - (y * 16 + 16)) < 20 for _, ox, oy in s.objs[-40:]):
                continue
            if not m[6] and any(dc[0] in range(x, x + fw) and 0 <= y - dc[1] <= 2 for dc in s.fronts()):
                continue                                           # nothing stands on the way up to a door
            if not m[6] and (s.crowded(name, x, y) or (not name.startswith(TALL) and any((cx, y + k) in s.solid for cx in range(x, x + fw) for k in (1, 2)))):
                continue                                           # in another thing's picture, or behind a roof that hides it
            if m[6]:
                s.prop(name, x, y)
                k += 1
                continue
            for cx, cy in cs:
                s.block[cy][cx] = True
            R1 = len(s.reach(op))
            if R1 != R0 - len(cs):
                for cx, cy in cs:
                    s.block[cy][cx] = False
                continue
            R0 = R1
            s.prop(name, x, y)
            k += 1
        return k

    def crowded(s, name, x, y):
        """Would this thing stand in the picture of another loose thing (or that in its own)? Every class keeps its distance:
        the pictures (without their shadows) stay GAP pixels apart, a tree counts by its trunk, two lamps keep three cells,
        and nothing is set within a cell of a bench, a sign or a notice board. Houses, walls, fences, hedges and beds do not
        count: things stand in front of them."""
        def box(n, px, py):
            m = s.SM[n]
            if n.startswith(TALL):
                return px - 9, py - 22, px + 9, py
            bw = min(m[2], 2 * m[8] + 1)
            return px - m[8], py - m[3], px - m[8] + bw, py
        m = s.SM[name]
        px, py = x * 16 + 8 * max(1, m[4]), y * 16 + 16
        a = box(name, px, py)
        lamp = name in ('lamp', 'st_gaslamp')
        for n, ox, oy in s.objs:
            mo = s.SM[n]
            if mo[6] or n == 'lamp_glow' or mo[7] or n in s.BM or n.startswith(('rim_', 'hedge', 'crop_', 'fence', 'boat_', 'parasol_')) or (mo[2] * mo[3] > 16000 and not n.startswith(TALL)):
                continue
            if lamp and n in ('lamp', 'st_gaslamp') and abs(ox - px) < 64 and abs(oy - py) < 48:
                return True
            g = 10 if n.startswith(('bench', 'sign', 'notice')) or name.startswith('bench') else 3
            b = box(n, ox, oy)
            if a[0] < b[2] + g and b[0] < a[2] + g and a[1] < b[3] + g and b[1] < a[3] + g:
                return True
        return False

    def fronts(s):
        """The cells in front of every door and gateway."""
        return [r[:2] for r in s.doors.values()] + [r[:2] for r in s.xdoors] + [r[1:3] for r in s.doors2] + s.gates

    def chk(s, ok, msg):
        if not ok:
            import os
            if os.environ.get('W4_SOFT'):
                print('!!', msg)
            else:
                raise AssertionError(msg)

    def finish(s):
        op = s.openings()
        # The edge of the map stays open wherever the layout leaves ground free (a lane, a square, a lawn runs on into the
        # next map); w4_water.seal then makes both maps agree cell by cell. Only a side without a neighbour is closed.
        for d in 'NSWE':
            if d not in s.epos:
                for x, y in {'N': [(x, 0) for x in range(W)], 'S': [(x, H - 1) for x in range(W)], 'W': [(0, y) for y in range(H)], 'E': [(W - 1, y) for y in range(H)]}[d]:
                    s.block[y][x] = True
        for d, cs in op.items():
            for x, y in cs:
                s.chk(s.free(x, y), (s.id, 'crossing blocked', d, x, y))
        R = s.reach([c for v in op.values() for c in v])
        for d, cs in op.items():
            s.chk(any(c in R for c in cs), (s.id, 'crossing cut off', d))
        for y in range(H):                                        # pockets nobody can walk into are closed
            for x in range(W):
                if s.free(x, y) and (x, y) not in R:
                    s.block[y][x] = True
        old = OLD_DOORS[s.id]
        xk = XKIND[s.id]
        num = sorted(k for k in s.doors if k >= len(old))        # further homes the layout has numbered itself
        s.chk(sorted(k for k in s.doors if k < len(old)) == list(range(len(old))), (s.id, 'old doors', sorted(set(range(len(old))) - set(s.doors))))
        doors = []
        for k, o in enumerate(old):
            nm, pid = (o, None) if isinstance(o, str) else o
            r = s.doors.get(k) or (1, 1, 0, -1, 24, 16)
            s.chk((r[0], r[1]) in R, (s.id, 'door cut off', k, r[:2]))
            doors.append((nm, pid) + r)
            if pid:
                s.place(pid, r[0], r[1])
        if num:
            s.chk(not s.xdoors and num == list(range(len(old), len(old) + len(xk))), (s.id, 'further doors', sorted(set(range(len(old), len(old) + len(xk))) - set(num)), len(s.xdoors)))
            more = [s.doors[k] for k in num]
        else:
            more = [r for r in sorted(s.xdoors, key=lambda r: (r[1], r[0])) if (r[0], r[1]) in R]
        s.chk(len(more) == len(xk), (s.id, 'further doors', len(more), 'of', len(xk)))   # no room of the island is lost or renumbered
        for i, r in enumerate(more):
            s.chk((r[0], r[1]) in R, (s.id, 'door cut off', len(old) + i, r[:2]))
            doors.append((xk[i], None) + r)
        for r in s.doors2:
            s.chk((r[1], r[2]) in R, (s.id, 'second door cut off', r[:3]))
        s.linked = link_doors(s.terr, s.deco, s.block, [d[2:4] for d in doors] + [r[1:3] for r in s.doors2], s.objs, s.SM, PATH.get(s.id), s.D)
        for kc in s.kept:
            s.chk(kc in R or kc in s.sea, (s.id, 'cell of the story blocked or cut off', kc))
        for sp in s.spots:
            s.chk((sp['x'], sp['y']) in R, (s.id, 'spot cut off', sp['id'], sp['x'], sp['y']))
        for p in s.places:
            s.chk((p['x'], p['y']) in R, (s.id, 'place cut off', p['id'], p['x'], p['y']))
        for sg in s.signs:
            s.chk(any((sg[0] + dx, sg[1] + dy) in R for dx, dy in ((0, 1), (1, 0), (-1, 0), (0, -1))), (s.id, 'sign cut off', sg[:2]))
        s.chk(len(s.spots) == len(s.A.get('spots', ())), (s.id, 'spots', sorted(set(s.sp_txt) - set(sp['id'] for sp in s.spots))))
        s.chk(len(s.signs) == len(s.sg_txt), (s.id, 'signs'))
        order = [sp[0] for sp in s.A.get('spots', ())]             # spots and signs in the order of the plan
        s.spots.sort(key=lambda sp: order.index(sp['id']))
        s.signs.sort(key=lambda sg: s.sg_txt.index(sg[2]))
        want = set(s.A.get('pl', {}))
        s.chk(want <= set(p['id'] for p in s.places), (s.id, 'places', want - set(p['id'] for p in s.places)))
        return {'id': s.A['id'], 'name': s.A['name'], 'grid': s.A['grid'], 'w': W, 'h': H, 'terr': s.terr, 'deco': s.deco, 'block': s.block, 'objs': s.objs, 'places': s.places,
                'exits': s.exits, 'spots': s.spots, 'signs': s.signs, 'jetty': None, 'doors': doors, 'ndoors': len(old), 'solid': s.solid, 'doors2': list(s.doors2)}


class Post(Cv):
    """The same canvas over a map that areas.build_area has already built: for what the town puts out into the country
    around it (paving that runs out, cottages, gardens, the stump of the town wall). Further doors are appended after the
    map's own (`ndoors`), so no room of the island changes its number."""
    def __init__(s, M, A0, SM, D, PP):
        s.A, s.SM, s.D, s.PP, s.M = A0, SM, D, PP, M
        s.id = A0['id']
        s.BM = w4_buildings.meta()
        s.exits = M['exits']
        s.epos = {d: v[1] for d, v in A0['links'].items()}
        s.terr, s.deco, s.block, s.objs = M['terr'], M['deco'], M['block'], M['objs']
        s.sea = set((x, y) for y in range(H) for x in range(W) if s.terr[y][x] < 2)
        s.solid, s.shore = set(), set()
        s.lock = [[False] * W for _ in range(H)]
        s.places, s.spots, s.signs = M['places'], M['spots'], M['signs']
        s.doors, s.xdoors, s.doors2, s.gates = {}, [], [], []
        s.h, s.n = vnoise(977 + A0['idx'] * 13)
        s.sp_txt, s.sg_txt = {}, []
        for d_ in M['doors']:
            s.lock[d_[3]][d_[2]] = True
        for p_ in list(s.places) + list(s.spots):
            s.lock[p_['y']][p_['x']] = True
        for sg in s.signs:
            s.lock[sg[1]][sg[0]] = True
        for o in s.objs:                                     # whatever the plan itself has put up stays
            if not o[0].startswith(NATURAL) and not SM[o[0]][6]:
                m = SM[o[0]]
                tx, ty = (o[1] - 8 * max(1, m[4])) // 16, (o[2] - 1) // 16
                for cx, cy in s.cells(tx, ty - max(1, m[5]) + 1, tx + max(1, m[4]) - 1, ty):
                    s.lock[cy][cx] = True

    def house(s, name, x0, yb, d=('x',)):
        """A building of the kit on cleared ground; left out (and reported) if the plan of the map has something there."""
        bm = s.BM[name]
        foot = s.cells(x0, yb - bm['dt'] + 1, x0 + bm['wt'] - 1, yb)
        road = (TI['cobble'], TI['dirt'], TI['plaza'], TI['plank'], TI['gravel'])
        if len(foot) != bm['wt'] * bm['dt'] or any(c in s.sea or s.lock[c[1]][c[0]] or (s.terr[c[1]][c[0]] in road and not s.deco[c[1]][c[0]]) for c in foot):
            print('!! %s: no room for %s at %d,%d' % (s.id, name, x0, yb))
            return False
        s.clear(s.cells(x0 - 1, yb - bm['dt'] - 2, x0 + bm['wt'], yb + 2))
        s.bld(name, x0, yb, d=list(d))
        return True

    def done(s, kinds=('sb_cottage',)):
        R = s.reach([c for v in s.openings().values() for c in v])
        s.M['ndoors'] = len(s.M['doors'])
        for r in sorted(s.xdoors, key=lambda r: (r[1], r[0])):
            if (r[0], r[1]) in R:
                s.M['doors'].append((kinds[(r[0] * 7 + r[1] * 3) % len(kinds)], None) + r)
        s.M['solid'] = s.solid
        link_doors(s.terr, s.deco, s.block, [d[2:4] for d in s.M['doors']], s.objs, s.SM, None, s.D)


X = ('x',)
TALL = ('tree', 'bigtree', 'palm', 'pine', 'fruit', 'p4_lime', 'p4_cypress', 'p4_lemon')
CLEAR_DOORS = ('old_lanes', 'market', 'church_hill', 'terraces', 'shipyard', 'fishers_row')        # districts laid out anew on 14.12.2026: their strewn trees keep clear of the doors
GREEN = ('tree0', 'tree1', 'bush', 'bush_f', 'tree0', 'tuft0', 'flowers_white', 'bigtree0', 'fruit')
STREET = ('barrel', 'crate', 'st_tub_red', 'st_tub_yellow', 'st_crates', 'st_bicycle_red', 'st_handcart_red', 'pot', 'st_tubwash', 'bin', 'st_gaslamp', 'planter_pink', 'st_bicycle_blue', 'st_tub_pink',
          'planter_yellow', 'st_handcart_yellow', 'st_hydrant', 'st_pillarbox', 'st_bicycle_leaf', 'woodpile')


def garden(c, x0, y0, x1, y1, crop='crop_cabbage', fence=True):
    """A kitchen garden: beds of soil with a crop, a white fence along its south side."""
    if any(c.lock[y][x] or c.block[y][x] for x, y in c.cells(x0, y0, x1, y1)):
        return
    c.pave('pv_soil', x0, y0, x1, y1)
    for x, y in c.cells(x0, y0, x1, y1):
        c.prop((crop if isinstance(crop, str) else crop[(y - y0) % len(crop)]), x, y)
    if fence and y1 + 1 < H:
        c.line('rim_fence_white', x0, y1 + 1, x1, y1 + 1)


def trees(c, spots, names=('tree0', 'tree1', 'p4_lime', 'fruit')):
    """Trees on the given cells, wherever the cell is still free."""
    for i, (x, y) in enumerate(spots):
        if c.free(x, y) and not c.lock[y][x] and (x, y) not in c.sea and not any(abs(dc[0] - x) <= 2 and 0 <= y - dc[1] < 4 for dc in c.fronts()):
            c.prop(names[i % len(names)], x, y)


def old_lanes(c):
    # Spielgestalter 14.12.2026: the island is a small place. The old quarter is a village now: four short rows on lanes of
    # setts with grass, gardens and trees between and behind them (it was one closed sheet of setts with a row of house backs
    # along the south edge). Every house that could be entered still stands and leads into its old room (the doors carry
    # their numbers); the well court, the boat harbor, the named spots and the cells the story uses are where they were.
    c.ground('grass')
    S = lambda x0, y0, x1, y1: c.pave('pv_sett', x0, y0, x1, y1)
    c.pave('pv_quay', 0, 11, W - 1, 12, only=['grass', 'rock'])              # the sea wall, seen where a lane reaches it
    S(22, 13, 29, 17)                                                          # the harbor front
    S(0, 16, 63, 18); S(11, 15, 15, 15)                                        # the lane under the sea wall
    S(42, 13, 45, 15); S(50, 12, 51, 15)                                       # the back lane and the archway to the sea wall
    S(7, 19, 8, 26); S(43, 19, 45, 27); S(61, 19, 62, 27)                      # down to the long lane: through the gate tower, past the green, through the east archway
    S(0, 28, W - 1, 31); S(0, 27, 20, 27); S(60, 29, W - 1, 33); S(22, 32, 31, 32)                                                # the long lane
    S(22, 39, 29, 40); S(35, 33, 39, H - 1); S(55, 33, 56, 40)                 # the court's south side, the road to the market, the archway of the south row
    S(2, 40, 63, 42)                                                           # the south lane
    S(17, 43, 18, 49); S(46, 43, 47, 49); S(53, 43, 55, 49)                    # through the archways of the last row, and the gap beside them
    S(0, 50, W - 1, H - 1)                                                     # the last lane, on the way to the market
    # R1: the row under the sea wall
    c.seq(15, 1, ('o4_row_d', [0, 1, 18, 19]), 1, ('y', 14), ('o4_kate', [2]), ('o4_tall', [3]), ('y', 15), ('o4_row_c', [20, 4, 21]), 8, ('y', 16), ('o4_row_a', [5, 24, 7, 25, 26]), 4, ('y', 15),
          ('o4_row_b', [22, 8, 23]))
    # R2: the north side of the long lane: the tavern and the gate tower, a cottage in its garden, bakers and smiths, the post
    c.seq(26, 0, ('o4_tavern', [15]), 'o4_gate', 3, ('o4_kate', [42]), 5, ('y', 27), ('o4_bakery', [17]), ('o4_row_c', [33, 34, 11]), 2, ('o4_smithy', [16]), ('o4_tall', [35]), 11, ('y', 28), ('o4_post', [6]),
          ('y', 27), ('o4_row_e', [36, 37, 13, 38]))
    # R3: south of it, around the well court
    c.seq(39, 3, ('o4_row_a', [43, 44, 14, 45, 46]), 4, ('o4_kate', [47]), 8, ('o4_kate', [48]), ('o4_tall', [49]), 6, ('o4_row_c', [51, 52, 53]), 3, ('y', 40), ('o4_row_e', [54, 55, 56, 57]))
    # R4: the last row, where the backs of the next quarter's houses stood
    c.seq(49, 1, ('o4_row_d', [58, 59, 60, 61]), 3, ('o4_row_b', [31, 10, 32]), ('o4_tall', [50]), 14, ('o4_row_e', [9, 28, 29, 30]), 3, ('o4_tall', [27]), ('y', 50), ('o4_row_d', [39, 12, 40, 41]))   # (a row lower: its roof stood over the head of whoever steps out of the door behind it)
    # the well court
    c.pave('pv_fan', 23, 31, 30, 38)
    c.bld('o4_well', 26, 35, yard=0)
    c.place('w_well_court', 27, 36)
    c.spot('well_court', 28, 36)
    c.prop('bigtree0', 29, 33)
    c.prop('bench', 23, 32)
    c.prop('p4_wagon', 46, 31)
    for k_, n_ in ((15, 'tavern_door'), (16, 'smithy_door'), (17, 'bakery_door')):
        c.spot(n_, c.doors[k_][0], c.doors[k_][1])
    # the old boat harbor below the sea wall: a basin between two short moles of dressed stone
    c.water(22, 0, 29, 9)
    c.fill('rock', 20, 4, 21, 10, sea=True); c.fill('rock', 30, 6, 31, 10, sea=True); c.fill('rock', 20, 10, 31, 10, sea=True)
    c.pave('pv_quay', 20, 4, 21, 10); c.pave('pv_quay', 30, 6, 31, 10); c.pave('pv_quay', 20, 10, 31, 10)
    c.blk(20, 4, 31, 10)
    c.depths(14, 0, 38, 10)
    for n_, x, y in (('boat_red_e', 24 * 16, 8 * 16), ('boat_blue_w', 27 * 16 + 8, 9 * 16), ('boat_teal_n', 28 * 16, 6 * 16), ('boat_blue_sw', 25 * 16, 4 * 16)):
        c.afloat(n_, x, y)
    c.prop('bollard', 20, 4); c.prop('bollard', 31, 6)
    c.line('rim_wall_stone', 23, 11, 30, 11)
    for x in (24, 26, 28, 30):
        c.prop('bollard', x, 12)
    c.prop('anchor', 22, 13)
    c.spot('sea_wall', 27, 13)
    c.sign(1, 24, 13)
    for x, y in ((12, 17), (8, 41)):                                           # (the two behind roofs are gone)
        c.prop('clothesline', x, y, block=False)
    c.spot('washing_lane', 13, 18)
    c.spot('back_lane', 44, 17)
    c.sign(0, 34, 31)
    # (round 8: the three short flights 'where a lane drops' are gone - step tiles in the middle of the cobbles, with no wall
    # and no drop beside them, read as a fault. A flight stands only in a wall or a bank: verify_clip `flight`.)
    for x, y in ((40, 32), (20, 29), (60, 31), (34, 44), (10, 18), (52, 20), (53, 44), (30, 51), (62, 51)):
        c.prop('lamp', x, y)
    # gardens in the gaps of the rows and behind them, trees on the greens
    garden(c, 16, 23, 19, 25, 'crop_cabbage'); garden(c, 47, 23, 51, 25, ('crop_vine', 'crop_cabbage')); garden(c, 15, 37, 17, 38, 'crop_vine')
    garden(c, 10, 47, 12, 48, 'crop_cabbage'); garden(c, 28, 46, 33, 48, ('crop_cabbage', 'crop_vine')); garden(c, 64, 37, 67, 39, 'crop_corn')
    trees(c, ((10, 14), (60, 14), (63, 15), (66, 14), (11, 24), (21, 21), (33, 22), (41, 26), (48, 28), (59, 22), (65, 22), (16, 34), (18, 35), (33, 36), (42, 35), (48, 36), (63, 34), (66, 42), (12, 45),
              (27, 49), (34, 49), (40, 48), (54, 46), (68, 48), (2, 22), (4, 35), (2, 46), (66, 18), (68, 21), (47, 38), (49, 39), (20, 46), (41, 22), (26, 22), (36, 23)))
    c.line('rim_fence_white', 10, 26, 12, 26); c.line('rim_fence_white', 16, 26, 20, 26)   # the cottage's garden fence on the lane
    c.prop('pump', 44, 23); c.prop('bench', 46, 26); c.prop('bench', 30, 44)
    # the town's west end: the lanes fray out into the fields; Church Hill's green comes in on the east side
    c.wavy('W', True, amp=3.0, bias=2.0, reach=7)
    c.wavy('E', True, amp=2.5, reach=6)
    c.strew(GREEN, 0, 12, W - 1, H - 1, 46, seed=21, on=['grass'])
    c.strew(('flowers_white', 'flowers_yellow', 'tuft0', 'flowers_pink', 'tuft1', 'tallgrass', 'flowers_purple'), 0, 12, W - 1, H - 1, 90, seed=6, on=['grass'])
    c.strew(STREET, 0, 12, W - 1, H - 1, 34, seed=3, wall=True, on=['cobble'])
    c.strew(('cart', 'st_column', 'pump', 'st_handcart_red', 'barrel', 'st_crates'), 0, 27, W - 1, 46, 5, seed=17, on=['cobble'])


def market(c):
    # Spielgestalter 14.12.2026: a market town, not a city. The square keeps its flags and its fronts; around it the sheet of
    # setts is gone: lanes of setts in front of the houses, gardens and trees behind them and in the gaps of the rows, and a
    # belt of trees where the backs of the next quarter's houses stood along the south edge. Every door leads where it did.
    c.ground('grass')
    S = lambda x0, y0, x1, y1: c.pave('pv_sett', x0, y0, x1, y1)
    S(0, 8, 64, 10); S(35, 0, 39, 19)                                          # the shopping lane and the road from the Old Lanes
    S(0, 20, 66, 22); S(0, 23, W - 1, 27)                                      # along the north front; the road through the town
    S(0, 28, 11, 38); S(58, 28, 67, 38)                                        # the blocks beside the square
    S(10, 39, 59, 40); S(39, 41, 43, H - 1)                                    # the south side of the square, the road to the shipyard
    S(1, 49, 67, 51)                                                           # the south lane
    S(5, 11, 6, 19); S(22, 11, 23, 19); S(24, 0, 25, 7); S(15, 41, 16, 48); S(56, 41, 57, 48)   # footways and the archways of the rows
    # the square: flags in a pattern, bands every few cells, a carpet in the middle
    c.pave('pv_flag_a', 12, 20, 57, 38)
    for x in range(12, 58, 9):
        c.pave('pv_band', x, 20, x, 38)
    for y in (20, 29, 38):
        c.pave('pv_band', 12, y, 57, y)
    c.pave('pv_flag_b', 31, 22, 47, 27)
    for j in range(4):
        for i in range(4):
            c.tile('pv_rose%d%d' % (i, j), 37 + i, 23 + j)
    # north of the square, behind the hall: a shopping lane
    c.seq(7, 1, ('m4_row_a', [20, 2, 21, 4]), 1, ('m4_grocer', [0]), ('m4_bakery', [1]), 1, ('m4_row_b', [22, 5]), 10, ('m4_post', [3]), ('m4_row_a', [6, 23, 7, 24]), ('m4_cafe', [25]), ('m4_burgher', [26]))
    # the north front of the square: guild houses with arcades, the town hall, burghers' houses
    c.seq(19, 1, ('m4_row_b', [27, 8]), 1, ('m4_guild_a', [9, 10, 28]), 2, ('m4_clock', [19]), 2, 5, 2, ('m4_guild_b', [29, 30, 12]), 1, ('m4_burgher2', [31]), 1, ('m4_chandler', [11]), 1,
          ('m4_burgher', [14]))
    # the blocks beside the square
    c.seq(36, 0, ('m4_tavern', [13]), ('m4_burgher', [32]))
    c.seq(36, 58, ('m4_burgher2', [15]), ('m4_cafe', [33]))
    # the south front and the lane behind it
    c.seq(48, 1, ('m4_row_a', [34, 16, 35, 17]), ('m4_row_b', [36, 18]), 2, ('m4_post', [37]), ('m4_guild_a', [38, 39, 40]), 8, ('m4_guild_b', [41, 42, 43]), 2, ('m4_burgher', [44]))
    # on the square
    c.bld('m4_hall', 15, 31, yard=0)
    c.prop('p4_monument', 37, 26, dx=8)
    c.place('w_market', 38, 27)
    c.spot('memorial', 39, 27)
    c.spot('hall_steps', c.doors[19][0], c.doors[19][1])
    c.prop('fountain', 27, 35)
    c.spot('market_fountain', 29, 36)
    c.prop('gazebo', 49, 37)
    c.spot('bandstand', 50, 38)
    for i, (x, y, col) in enumerate(((43, 31, 'red'), (47, 31, 'blue'), (51, 31, 'yellow'), (39, 34, 'purple'), (45, 35, 'teal'), (16, 35, 'yellow'), (20, 35, 'red'), (51, 24, 'blue'), (17, 23, 'teal'))):
        c.prop('stall_' + col, x, y)
    c.spot('red_stall', 44, 32)
    c.spot('teal_stall', 46, 36)
    c.prop('notice', 31, 21); c.spot('town_notices', 31, 22)
    c.prop('pump', 13, 33); c.spot('square_pump', 13, 34)
    c.sign(0, 34, 29)
    c.prop('p4_kiosk', 54, 27); c.prop('p4_kiosk', 24, 24)
    for x, y, col in ((32, 31, 'red'), (35, 32, 'blue'), (32, 34, 'leaf'), (60, 38, 'red'), (63, 38, 'blue'), (31, 9, 'leaf'), (61, 9, 'red'), (23, 21, 'blue')):
        c.prop('p4_cafe_' + col, x, y)
    for x in (28, 37, 55):                                  # none at 31: it stood in the notice board; three cells clear of every door of the row (verify_clip porch)
        c.prop('flagpole', x, 20)
    for x, y in ((14, 21), (33, 21), (41, 21), (56, 21), (14, 38), (26, 38), (36, 38), (46, 38), (56, 38), (9, 29), (5, 21), (64, 21), (20, 9), (50, 9), (10, 49), (55, 49)):
        c.prop('lamp', x, y)
    for x, y in ((24, 33), (33, 37), (41, 37), (56, 33), (22, 27)):
        c.prop('bench', x, y)
    for x, y in ((13, 21), (30, 21), (40, 21), (50, 21)):
        c.prop('planter_pink' if x % 2 else 'planter_yellow', x, y)
    c.prop('cart', 25, 30); c.prop('bike_rack', 53, 21); c.prop('st_column', 44, 26); c.prop('st_handcart_red', 46, 29); c.prop('rim_car_cream', 4, 22); c.prop('rim_truck_blue', 60, 22)
    c.prop('p4_wagon', 8, 27); c.prop('rim_van_white', 44, 12)
    # the west end frays out into the meadows by the toll bridge; on the east side the green of Main Street comes in,
    # with the same belt of trees that closes the old town map
    # limes on the square and along the lanes, fruit trees and a garden behind the fronts; a hedge where the house backs stood
    garden(c, 30, 12, 33, 14, 'crop_vine'); garden(c, 38, 42, 38, 44, 'crop_cabbage', fence=False)
    trees(c, ((11, 6), (12, 7), (20, 6), (21, 7), (33, 6), (46, 7), (58, 6), (9, 13), (19, 13), (22, 15), (34, 13), (41, 14), (51, 13), (55, 15), (64, 13), (66, 16), (2, 14), (12, 44), (16, 43), (30, 43),
              (34, 44), (37, 42), (45, 44), (55, 43), (58, 44), (65, 43), (67, 45), (2, 41), (46, 47), (40, 47), (30, 17), (33, 18), (36, 17)), names=('p4_lime', 'tree0', 'p4_lime', 'tree1', 'fruit'))
    trees(c, ((13, 26), (13, 31), (56, 31), (56, 36), (21, 37), (30, 37), (44, 37), (38, 21)), names=('p4_lime',))
    c.wavy('W', True, amp=3.0, bias=2.0, reach=8)
    c.wavy('E', True, amp=2.5, bias=5.0, reach=5)
    c.fill('cobble', 66, 24, 69, 28)
    c.belt('E', 2.0, 5.5, seed=3)
    c.line('hedge', 2, 52, 36, 52); c.line('hedge', 46, 52, 62, 52)
    c.strew(GREEN, 0, 0, W - 1, H - 1, 44, seed=21, on=['grass'])
    c.strew(('flowers_white', 'flowers_yellow', 'tuft0', 'flowers_pink', 'tuft1', 'flowers_purple'), 0, 0, W - 1, H - 1, 90, seed=6, on=['grass'])
    c.strew(('crate', 'barrel', 'st_crates', 'st_tub_red', 'st_tub_yellow', 'pot'), 40, 29, 56, 37, 10, seed=5)
    c.strew(STREET, 0, 0, W - 1, H - 1, 30, seed=8, wall=True, on=['cobble', 'plaza'])


def terraces(c):
    # Spielgestalter 14.12.2026: too densely built, too urban. The three terraces stay, but as a village on a slope: one
    # footway of brick per terrace instead of a paved street (the road from Church Hill keeps two rows), the houses set back
    # from it by turns behind strips of grass, brick paths from the flights of steps down through the gaps of the rows,
    # gardens and trees in the gaps and on the green towards the point. Half of the bathing cabins are gone. Every house
    # leads into the room it always had (all doors carry their numbers).
    c.ground('grass')
    B = lambda x0, y0, x1, y1: c.pave('pv_brick', x0, y0, x1, y1)
    B(0, 17, 50, 17); B(0, 27, 57, 28); B(0, 38, 57, 38)                        # the three footways
    B(0, 25, 2, 29)
    for x in (17, 30, 47):                                                     # from the upper steps down to the road
        B(x, 20, x, 26); B(x, 20, x + 1, 21)                                   # (a landing as wide as the flight at its foot)
    for x in (5, 22, 40, 53):                                                  # from the lower steps down to the beach walk
        B(x, 31, x, 37); B(x - (x == 5), 31, x + (x != 5), 32)                 # (the first flight lies a cell to the west: a house stands by it)
    c.fill('sand', 0, 39, 69, 52)
    # the top terrace: the tall houses, the sea behind them
    c.seq(15, 2, ('t4_tower', [0]), 1, ('y', 14), ('t4_step', [13, 1, 14]), 1, ('y', 15), ('t4_cube_b', [2]), 2, ('t4_cube_a', [15]), 3, ('y', 14), ('t4_villa', [7]), 1, ('y', 15), ('t4_tower', [3]),
          ('t4_step2', [16, 4, 17]), 3, ('y', 14), ('t4_cube_c', [5]))
    # round 8: both walls run from the west edge to the sea in the east. They used to stop in the grass, and one walked round
    # their ends - a wall that holds a terrace has no end one can walk round. The green towards the point keeps a flight.
    c.rwall(18, 0, 69, steps=(17, 18, 30, 31, 47, 48, 60, 61))
    c.seq(25, 4, ('t4_cube_c', [6]), 2, ('t4_cube_a', [8]), ('t4_cube_b', [18]), 3, ('t4_villa', [9]), 2, ('t4_cube_a', [19]), 5, ('t4_cube_b', [10]), ('t4_cube_c', [20]), 3, ('t4_cube_a', [21]), 2,
          ('t4_villa', [22]))
    c.rwall(30, 0, 2)                                                    # (the road in from the west is a cell wider: the wall steps round it)
    c.rwall(29, 3, 69, steps=(4, 5, 22, 23, 40, 41, 53, 54))             # (the first flight was one cell wide, with the signpost on it)
    c.seq(36, 1, ('t4_cube_a', [11]), 2, ('y', 35), ('t4_villa', [23]), 3, ('y', 36), ('t4_cube_a', [12]), ('t4_cube_a', [24]), 6, ('y', 35), ('t4_villa', [25]), 2, ('y', 36), ('t4_cube_a', [26]),
          ('t4_cube_a', [27]), 9, ('y', 35), ('t4_villa', [28]), 2, ('y', 36), ('t4_cube_a', [29]))
    # the belvedere at the end of the top terrace
    c.pave('pv_flag_b', 51, 13, 57, 17, sea=True)
    c.line('rim_fence_white', 51, 12, 58, 12)
    c.line('rim_fence_white', 58, 13, 58, 17)
    c.prop('scope', 56, 14); c.place('w_terrace_view', 56, 15); c.spot('belvedere', 55, 15)
    c.prop('bench', 52, 14); c.spot('top_bench', 53, 15)
    c.prop('flagpole', 51, 13)                              # left end of the belvedere, clear of the telescope
    c.spot('middle_steps', 30, 20)
    c.spot('lower_steps', 40, 31)
    c.prop('clothesline', 25, 26, block=False); c.spot('washing_line', 26, 27)
    c.prop('clothesline', 20, 16, block=False)             # the line at (45, 37) hung in the roof of the beach pavilion
    c.prop('pump', 8, 26)
    c.sign(0, 1, 24)                                        # at the head of the first flight, on the green beside the road
    # gardens in the gaps and on the green towards the point, trees between the houses
    garden(c, 59, 22, 63, 24, 'crop_vine'); garden(c, 60, 32, 63, 34, 'crop_cabbage'); garden(c, 11, 32, 13, 33, 'crop_cabbage'); garden(c, 23, 32, 25, 34, ('crop_vine', 'crop_cabbage'))
    garden(c, 42, 21, 45, 22, 'crop_cabbage'); garden(c, 20, 11, 22, 12, 'crop_vine')
    trees(c, ((1, 12), (10, 10), (21, 15), (28, 12), (40, 12), (41, 15), (48, 12), (49, 15), (62, 27), (65, 23), (59, 27), (64, 36), (59, 36), (8, 22), (16, 22), (24, 21), (32, 22),
              (54, 22), (56, 25), (12, 35), (20, 33), (31, 33), (37, 34), (46, 33), (54, 35), (58, 33), (66, 30), (1, 21), (1, 33), (33, 12), (12, 12), (57, 22), (36, 37), (21, 37)),
          names=('palm0', 'tree0', 'p4_lime', 'fruit', 'palm1', 'tree1'))
    trees(c, ((9, 16), (22, 16), (40, 16), (10, 26), (33, 26), (48, 26), (13, 37), (31, 37), (54, 37)), names=('p4_lemon',))
    # the town beach
    c.prop('gazebo', 43, 41); c.spot('beach_pavilion', 44, 42)
    c.prop('parasol_blue', 30, 41); c.spot('blue_parasol', 31, 42)
    c.sign(1, 48, 40)
    for x, n_ in ((9, 't4_cabin'), (11, 't4_cabin2'), (13, 't4_cabin')):
        c.bld(n_, x, 39, yard=0)
    c.bld('t4_bath', 51, 41, d=[30], yard=0)
    B(52, 39, 52, 41)
    c.prop('p4_lifeguard', 38, 41)
    c.fill('plank', 47, 44, 48, 50, sea=True); c.pave('pv_boardv', 47, 44, 48, 50)   # the bathing pier
    c.prop('bollard', 47, 50); c.prop('bollard', 48, 50)
    c.afloat('boat_teal_e', 51 * 16, 49 * 16); c.afloat('boat_red_w', 44 * 16, 50 * 16)
    for x, y, n_ in ((24, 41, 'parasol_red'), (35, 41, 'parasol_yellow'), (27, 42, 'deckchair'), (33, 42, 'deckchair'), (37, 43, 'deckchair'), (22, 42, 'towel_teal'), (34, 43, 'towel_red'), (40, 43, 'towel_yellow'),
                     (26, 43, 'towel_blue'), (20, 41, 'parasol_teal'), (5, 41, 'p4_boat_up_teal'), (57, 43, 'p4_boat_up_red')):
        c.prop(n_, x, y)
    c.strew(('planter_pink', 'planter_yellow', 'planter_white', 'st_tub_red', 'pot', 'st_bicycle_blue', 'bench', 'planter_purple', 'st_tub_pink'), 0, 12, 57, 38, 14, seed=4, wall=True, on=['grass'])
    c.strew(('palm0', 'bush', 'palm1', 'bush_f', 'fruit', 'bush', 'tree0'), 0, 9, 66, 38, 40, seed=9, on=['grass'])
    c.strew(('flowers_pink', 'flowers_yellow', 'flowers_white', 'tuft0', 'tuft1', 'flowers_purple'), 0, 9, 66, 38, 80, seed=12, on=['grass'])


def church_hill(c):
    c.ground('grass')
    G = lambda x0, y0, x1, y1: c.fill('gravel', x0, y0, x1, y1)
    G(0, 30, 44, 32); G(42, 26, 69, 28); G(42, 26, 44, 32); G(39, 23, 41, 52); G(38, 50, 42, 52)
    G(32, 25, 48, 27)                                                           # the church square, below the knoll
    # the church on its knoll, the parsonage beside it
    c.bld('c4_church', 34, 21, d=[8])
    G(33, 22, 47, 22)
    c.rwall(23, 32, 48, steps=(39, 40, 41))
    c.keep(32, 22, 48, 29)
    c.spot('church_door', c.doors[8][0], c.doors[8][1])
    c.spot('tower_foot', 35, 22)
    c.prop('p4_cypress', 33, 22); c.prop('p4_cypress', 47, 22)
    c.seq(21, 51, ('c4_parsonage', [5]))
    c.line('hedge', 49, 23, 57, 23, skip=(53,))
    # (round 8: no hedge up the east side - the column ran through the picture of the parsonage and past its roof)
    G(53, 22, 53, 25)
    # the walled churchyard
    c.fill('meadow', 5, 13, 30, 24)
    c.line('rim_wall_stone', 4, 12, 31, 12)
    c.line('rim_wall_stone', 4, 13, 4, 25)
    c.line('rim_wall_stone', 5, 25, 31, 25, skip=(16, 17, 18, 19))
    c.line('rim_wall_stone', 31, 13, 31, 24)
    c.bld('c4_lych', 16, 25, yard=0)                                           # the lychgate: two cells clear between its posts
    G(17, 26, 18, 29); G(17, 14, 18, 24); G(8, 18, 28, 18)
    c.spot('churchyard_gate', 17, 27)
    for i, (x, y) in enumerate([(x, y) for y in (15, 17, 20, 22) for x in range(7, 29, 3) if x not in (16, 19)]):
        if x >= 25 and y <= 17:                                                 # the vault and the path to its door
            continue
        if (x, y) in ((10, 22), (22, 20)):                                       # the two tombs stand there
            continue
        c.prop(('grave0', 'grave1', 'p4_cross', 'grave2', 'grave0')[i * 7 % 5], x, y)
    c.prop('p4_tomb', 10, 23); c.prop('p4_tomb', 21, 20)
    c.spot('oldest_grave', 8, 16)
    c.bld('c4_vault', 26, 16, yard=0)
    G(27, 17, 27, 17)
    c.keep(26, 17, 28, 17); c.gates.append((27, 17))
    c.prop('shrine', 23, 14); c.place('w_graveyard', 24, 14)
    c.prop('bigtree0', 12, 14); c.prop('bigtree1', 28, 23)
    for x, y in ((5, 13), (30, 13), (5, 24), (30, 20), (15, 14), (20, 14)):
        c.prop('p4_cypress', x, y)
    # the avenue down to Main Street
    for y in range(34, 50, 3):
        c.prop('p4_lime', 38, y); c.prop('p4_lime', 42, y)
    for x in range(5, 36, 5):
        c.prop('p4_lime', x, 29)
    c.prop('obelisk', 40, 28); c.spot('memorial', 40, 29)
    c.prop('bench', 34, 25); c.spot('square_bench', 36, 26)
    c.prop('bench', 44, 25)
    c.sign(0, 45, 29)
    # cottages and the almshouses south of the road
    c.seq(40, 3, ('c4_alms', [0, 'x', 'x', 'x']), 1, ('c4_cottage', [1]), 2, ('c4_cottage2', [2]), 2, ('c4_cottage', [3]), 2, ('c4_cottage2', ['x']))
    c.seq(49, 5, ('c4_cottage2', [6]), 3, ('c4_cottage', [7]), 4, ('c4_guest', [4]), 3, ('c4_cottage', ['x']))
    G(3, 41, 36, 42); G(8, 33, 9, 40); G(19, 33, 20, 40); G(25, 33, 26, 40); G(3, 50, 38, 51); G(1, 41, 2, 51)   # the lane through the almshouse gateway (8, 9)
    for x0, x1 in ((3, 6), (11, 17), (21, 24), (27, 30), (32, 35)):
        c.line('rim_fence_white', x0, 35, x1, 35)
    # the school and its yard
    c.bld('c4_school', 49, 40, d=[9])
    wing = c.BM['c4_school_p1']                                                # the door of the wing leads into the same schoolroom
    wx = (49 + 7) * 16 + wing['doors'][0]
    c.doors2.append((9, wx // 16, 43, 0, -1, wx, 43 * 16))
    c.lock[43][wx // 16] = True
    c.spot('school_door', c.doors[9][0], c.doors[9][1])
    c.pave('pv_conc', 47, 41, 62, 46)
    c.line('rim_wall_brick', 46, 47, 63, 47)
    c.line('rim_wall_brick', 46, 36, 46, 46, skip=((46, 43), (46, 44)))
    c.line('rim_wall_brick', 63, 36, 63, 46)
    c.seq(21, 59, ('c4_cottage2', ['x']), 2, ('c4_cottage', ['x']))
    c.seq(40, 65, ('c4_cottage', ['x']))
    G(59, 22, 68, 23); G(62, 24, 63, 25); G(65, 41, 68, 42); G(67, 30, 68, 42)
    c.pave('pv_soil', 58, 33, 62, 35)
    for yy in range(33, 36):
        for xx in range(58, 63):
            c.prop('crop_cabbage' if yy % 2 else 'crop_vine', xx, yy)
    G(42, 43, 46, 44)
    c.prop('flagpole', 48, 42); c.prop('bigtree1', 60, 45); c.prop('bench', 54, 46)
    for x, y in c.shore:                                                       # the cove in the south-east is the town beach's sand
        if y > 38 or x > 56 + 8 * c.n(y / 3.0, 0.5):
            c.terr[y][x] = TI['sand']
    c.wavy('W', False, amp=2.5, reach=6)                                       # the Old Lanes' setts run in a little way
    c.wavy('E', False, amp=0.0, bias=1.0, reach=6, tile='pv_brick')            # and the Terraces' brick lane
    c.fill('cobble', 38, 48, 42, 52)                                           # Main Street begins
    c.belt('S', 1.5, 4.5, seed=5)                                              # the belt of trees of the old town map
    for x, y in ((10, 33), (24, 33), (33, 33), (50, 25), (60, 29), (38, 44), (45, 33)):
        c.prop('lamp', x, y)
    c.strew(('tree0', 'tree1', 'bigtree0', 'bush', 'bush_f', 'fruit', 'pine', 'hedge', 'tree0', 'bigtree1'), 0, 12, W - 1, H - 1, 70, seed=2, on=['grass'])
    c.strew(('flowers_white', 'flowers_yellow', 'tallgrass', 'tuft0', 'tuft1', 'flowers_purple'), 0, 12, W - 1, H - 1, 120, seed=6, on=['grass', 'meadow'])
    c.strew(('bench', 'planter_white', 'pot', 'st_bicycle_leaf', 'planter_white'), 0, 12, W - 1, H - 1, 12, seed=7, on=['gravel'], wall=True)


def shipyard(c):
    # Spielgestalter 14.12.2026: too urban. The yard is no longer one sheet of concrete: grass with trees and a garden
    # around the buildings, concrete only on the quay, at the slip and before the sheds, setts on the road and on the lane
    # before the warehouses. The two big sheds that could not be entered, the tank and the chimney stack are gone. Every
    # house leads into the room it always had (all doors carry their numbers).
    c.ground('grass')
    for x, y in c.shore:
        c.terr[y][x] = TI['plaza']
    c.fill('plaza', 0, 31, 64, 43)                                             # the quay
    c.fill('plaza', 19, 24, 38, 25)                                            # before the shipwright's sheds
    # the harbor front: a straight quay wall with a recess for the boats' steps, a short stub beside the slip, and a
    # mole with an elbow that shelters the basin east of the yard jetty
    c.fill('plaza', 16, 38, 62, 43, sea=True)
    c.water(16, 44, 62, 52)
    c.water(27, 42, 34, 43)
    c.fill('plaza', 16, 44, 18, 47, sea=True)
    c.fill('plaza', 59, 44, 61, 50, sea=True); c.fill('plaza', 50, 49, 61, 50, sea=True)
    c.depths(3, 38, 64, 52)
    c.pave('pv_conc', 0, 0, W - 1, H - 1, only=['plaza'])
    for x, y in c.coast(2):                                                    # the quay's edge of dressed stone
        if c.terr[y][x] in (TI['plaza'], TI['sand'], TI['cobble']):
            c.pave('pv_quay', x, y, x, y)
    c.pave('pv_quay', 59, 44, 61, 50); c.pave('pv_quay', 50, 49, 61, 50); c.pave('pv_quay', 16, 44, 18, 47)
    c.blk(27, 41, 34, 41, False)
    for x, y in ((50, 49), (55, 49), (60, 46), (17, 47), (27, 41), (34, 41), (46, 43), (54, 43)):
        c.prop('bollard', x, y)
    c.prop('st_gaslamp', 53, 50); c.prop('st_gaslamp', 61, 44)
    for n_, x, y in (('boat_red_w', 47 * 16, 46 * 16 + 8), ('boat_blue_e', 54 * 16, 47 * 16), ('boat_teal_n', 57 * 16 + 8, 46 * 16), ('boat_blue_w', 30 * 16, 43 * 16 + 6), ('boat_red_e', 33 * 16, 44 * 16 + 10),
                     ('boat_teal_sw', 22 * 16, 46 * 16), ('boat_red_se', 45 * 16, 51 * 16)):
        c.afloat(n_, x, y)
    c.pave('pv_sett', 0, 26, W - 1, 30)
    c.pave('pv_sett', 39, 0, 43, 26)
    c.pave('pv_sett', 1, 11, 38, 12)                                           # the lane before the warehouses
    # the warehouses on the north side
    c.seq(10, 1, ('s4_store_b', [7]), 1, ('s4_store_a', [2]), 1, ('s4_row', [10, 3, 11, 12]), 3, ('s4_office', [0]))
    # the customs yard: a wall with an open gateway, the customs house and its own store
    c.pave('pv_brick', 46, 2, 62, 21)
    c.seq(11, 47, ('s4_store_a', [8]), 2, ('s4_customs', [6]))
    c.line('rim_wall_brick', 45, 1, 45, 22)
    c.line('rim_wall_brick', 63, 1, 63, 22)
    c.line('rim_wall_brick', 46, 22, 62, 22, skip=(55, 56))
    # kein Gittertor in der Lücke: der Hof ist offen (Zollhaus = Rallye-Station dahinter; ein geschlossen gezeichnetes Tor, durch das man läuft, war verwirrend)
    c.prop('p4_sentry', 57, 23)
    c.spot('customs_door', c.doors[6][0], c.doors[6][1])
    c.sign(1, 53, 23)
    c.prop('flagpole', 61, 13)
    c.prop('p4_timber', 58, 20); c.prop('p4_drums', 47, 16); c.prop('p4_drums', 60, 17)
    c.strew(('crate', 'stack', 'barrel', 'st_crates', 'rim_skip_slate'), 46, 12, 62, 21, 5, seed=4)
    # the shipwright's shop and the yard office
    c.seq(23, 20, ('s4_wright', [5]), 1, ('s4_office', [4]))
    c.spot('shipwright_door', c.doors[5][0], c.doors[5][1])
    c.spot('warehouse_door', c.doors[7][0], c.doors[7][1])
    # the quay: rails, the slip with the hull, cranes, timber
    c.pave('pv_ballast', 17, 32, 62, 34); c.pave('pv_rail_h', 17, 33, 62, 33)
    c.pave('pv_slip', 4, 32, 15, 44, sea=True)
    # Spielgestalter 8.12.2026: der untere Teil der Helling ist als Planken gezeichnet und begehbar (bis ans Wasser), nicht gesperrt
    c.pave('pv_rail_v', 9, 31, 10, 44)
    c.prop('p4_hull', 5, 38); c.place('w_slip', 10, 39); c.spot('slip', 11, 39)
    c.prop('p4_gantry', 16, 37); c.spot('yard_crane', 17, 38)
    c.prop('crane', 2, 35)
    c.prop('p4_trolley', 22, 33); c.prop('p4_trolley', 50, 33)
    c.seq(39, 22, ('s4_shed_c', [None]), 3, ('s4_smoke', [1]), 11, ('s4_harbor', [9]), 3, ('s4_row', [13, 14, 15, 16]))
    c.spot('harbormaster_door', c.doors[9][0], c.doors[9][1])
    c.fill('plank', 39, 40, 42, 50, sea=True)
    c.pave('pv_boardv', 39, 40, 42, 50)
    c.spot('yard_jetty', 41, 45)
    for y in (42, 46, 50):
        c.prop('bollard', 39, y); c.prop('bollard', 42, y)
    c.prop('stack', 36, 36); c.prop('stack', 37, 38); c.spot('quay_stacks', 38, 37)
    c.sign(0, 44, 31)
    for x, y, n_ in ((17, 31, 'p4_timber'), (1, 32, 'p4_timber'), (18, 40, 'log'), (30, 36, 'anchor'), (57, 36, 'rim_truck_orange'), (26, 31, 'cart'), (52, 37, 'flagpole'), (34, 25, 'rim_van_white'),
                     (12, 31, 'p4_drums'), (44, 39, 'p4_drums'), (5, 22, 'p4_timber'), (9, 23, 'woodpile'), (14, 21, 'p4_timber')):
        c.prop(n_, x, y)
    for x, y in ((38, 31), (45, 25), (18, 25), (60, 25), (52, 31), (10, 13), (26, 13)):
        c.prop('lamp', x, y)
    c.line('rim_wall_brick', 0, 0, 38, 0); c.line('rim_wall_brick', 44, 0, 69, 0)       # the yard wall towards the market's back row
    garden(c, 10, 17, 14, 19, ('crop_cabbage', 'crop_vine')); garden(c, 31, 16, 35, 18, 'crop_cabbage')
    trees(c, ((2, 15), (5, 17), (8, 15), (3, 20), (12, 22), (16, 16), (17, 21), (21, 15), (24, 17), (27, 15), (29, 19), (33, 21), (36, 14), (37, 20), (44, 12), (44, 18), (1, 23), (7, 20), (65, 12), (66, 18),
              (65, 24), (32, 2), (36, 4), (20, 2), (11, 2), (2, 3)), names=('tree0', 'p4_lime', 'tree1', 'fruit', 'tree0', 'bigtree0'))
    c.wavy('W', True, amp=3.0, bias=2.0, reach=7)                                       # the yard frays out into the saltings
    c.wavy('E', True, amp=2.5, bias=4.5, reach=5)                                       # the harbor's green and its belt of trees
    c.fill('cobble', 66, 27, 69, 31)
    c.belt('E', 2.0, 5.0, seed=7)
    c.strew(GREEN, 0, 0, W - 1, 40, 36, seed=21, on=['grass'])
    c.strew(('flowers_white', 'flowers_yellow', 'tuft0', 'tuft1', 'tallgrass', 'flowers_purple'), 0, 0, W - 1, 40, 80, seed=6, on=['grass'])
    c.strew(('crate', 'barrel', 'stack', 'st_crates', 'planks', 'log', 'rim_skip_leaf', 'woodpile', 'bin', 'st_handcart_yellow', 'anchor', 'p4_drums'), 0, 0, W - 1, 41, 22, seed=11, wall=True, on=['plaza', 'cobble', 'gravel'])
    c.strew(('crate', 'barrel', 'planks', 'stack', 'bollard'), 14, 35, 62, 41, 6, seed=13, on=['plaza'])


def fishers_row(c):
    # Spielgestalter 14.12.2026: looser. The four huts whose doors led nowhere and the net loft are gone; where they stood,
    # marram grass and palms grow on the sand. Far fewer things lie about. Every house leads into the room it always had.
    c.ground('sand', shore=True)
    # the boardwalk through the row and its side arms
    for x in range(W):
        y = 24 + int(round(1.2 * math.sin(x / 7.0)))
        c.fill('plank', x, y, x, y + 2); c.pave('pv_boardv', x, y, x, y + 2)
    c.fill('plank', 0, 23, 2, 27); c.pave('pv_boardv', 0, 23, 2, 27); c.fill('plank', 67, 23, 69, 27); c.pave('pv_boardv', 67, 23, 69, 27)
    for x0, y0, y1 in ((10, 6, 23), (51, 27, 46), (22, 27, 36), (62, 12, 23)):
        c.fill('plank', x0, y0, x0 + 1, y1, sea=True); c.pave('pv_boardv', x0, y0, x0 + 1, y1)
    for x0, y0, x1, y1 in ((13, 9, 23, 13), (25, 11, 33, 14), (44, 9, 50, 12), (3, 29, 8, 30), (54, 28, 60, 30), (36, 41, 44, 43), (14, 38, 20, 41)):   # greens on the sand
        for x, y in c.cells(x0, y0, x1, y1):
            if c.terr[y][x] == TI['sand'] and (x, y) not in c.shore and c.n(x / 2.5, y / 2.5) > 0.32:
                c.terr[y][x] = TI['grass']
    c.spot('north_steps', 10, 9)
    c.spot('boat_ramp', 51, 40)
    c.sign(1, 50, 35)
    c.sign(0, 42, 27)
    # stilt houses on the north beach
    c.seq(20, 1, ('f4_stilt_a', [0]), 2, ('f4_stilt_c', [6]), 5, ('f4_stilt_b', [1]), 2, ('f4_stilt_d', [7]), 9, ('f4_stilt_e', [8]), 1, ('f4_stilt_a', [9]), 2, ('f4_stilt_c', [10]), 3,
          ('f4_smoke', [4]), 5, ('f4_stilt_b', [11]))
    c.seq(20, 26, ('f4_stilt_a', [5]))                         # (round 8: it stood behind the row, its steps ending on the roof of the hut below; now in the row's gap)
    c.spot('smokehouse_door', c.doors[4][0], c.doors[4][1])
    c.prop('fishrack', 50, 22); c.prop('fishrack', 59, 22); c.spot('drying_racks', 52, 22)
    # huts and sheds on the south beach
    c.seq(33, 2, ('f4_hut_a', [2]), 1, ('f4_hut_b', [12]), 2, ('f4_row', [13, 14, 15, 16]), 22, ('f4_hut_c', [3]), 1, ('f4_boatshed', [None]), 1, ('f4_hut_b', [17]), 3, ('f4_hut_a', [18]), 2, ('f4_hut_c', [19]))
    c.seq(40, 10, ('f4_hut_a', [20]), 20, ('f4_hut_b', [21]), 24, ('f4_hut_a', [22]))
    # the net green
    c.fill('grass', 25, 29, 38, 35)
    for x, y in ((26, 30), (30, 32), (34, 30), (27, 34), (34, 34)):
        c.prop('p4_nets' if (x + y) % 3 else 'net_rack', x, y)
    c.place('w_net_green', 29, 33); c.spot('net_green', 31, 33)
    for x, y in ((38, 36), (39, 36), (39, 37), (40, 36)):
        c.prop('pot', x, y)
    c.spot('lobster_pots', 38, 37)
    c.prop('bench', 40, 28); c.spot('row_bench', 42, 28)
    for x, y, n_ in ((3, 38, 'p4_boat_mast_red'), (13, 43, 'p4_boat_up_blue'), (27, 40, 'p4_boat_mast_teal'), (44, 41, 'p4_boat_up_red'), (53, 39, 'p4_boat_mast_blue'), (60, 44, 'boat_teal'), (17, 11, 'p4_boat_up_teal'),
                     (55, 11, 'p4_boat_up_blue'), (36, 22, 'anchor'), (7, 22, 'woodpile'), (44, 22, 'p4_fishcrates'), (58, 28, 'p4_fishcrates'),
                     (13, 28, 'p4_nets'), (64, 30, 'p4_nets'), (47, 38, 'p4_buoys'), (24, 22, 'p4_buoys'), (65, 21, 'p4_nets')):
        c.prop(n_, x, y)
    trees(c, ((14, 11), (19, 10), (22, 12), (27, 13), (31, 12), (45, 10), (48, 11), (5, 30), (56, 29), (59, 30), (38, 42), (42, 43), (16, 39), (19, 41), (64, 34), (30, 18), (26, 17)),
          names=('palm0', 'palm1', 'palm0', 'bush'))
    gw = set(c.wavy('W', True, amp=2.5, bias=6.0, reach=4))                             # the harbor's green and its belt of trees
    c.belt('W', 1.5, 4.5, trees=('palm0', 'tree0', 'palm1', 'tree1'), seed=9, span=(0, 16)); c.belt('W', 1.5, 4.5, trees=('palm0', 'tree0', 'palm1', 'tree1'), seed=9, span=(29, 52))
    c.strew(('palm0', 'bush', 'palm1', 'tuft0', 'bush_f'), 0, 9, 12, 44, 10, seed=21, among=gw)
    c.strew(('pot', 'barrel', 'crate', 'net_rack', 'fishrack', 'anchor', 'p4_fishcrates', 'woodpile', 'st_tubwash', 'log', 'p4_buoys'), 0, 9, W - 1, 44, 22, seed=5, wall=True)
    c.strew(('rock', 'log', 'gull', 'stump', 'p4_buoys', 'gull'), 0, 9, W - 1, 44, 12, seed=14, on=['sand'])
    c.strew(('tuft0', 'tuft1', 'reeds', 'tallgrass', 'flowers_white', 'tuft0'), 0, 9, W - 1, 44, 80, seed=15, on=['sand', 'grass'])
    c.strew(('bush', 'palm0', 'bush_f', 'palm1'), 0, 9, W - 1, 44, 14, seed=16, on=['grass'])


# Spielgestalter 8.12.2026 (Passierbarkeit): verstreute Dinge, die im Spiel eine Gasse, einen Weg oder eine Haustür zusperren,
# weil Dachüberstände die Nachbarreihe pixelgenau verengen (geprüft mit der Kollision der Engine, CMAP.hitIn)
UNPLUG = {}                                              # (the three districts it listed were laid out anew on 14.12.2026)


def build(A0, SM, D, PP):
    c = Cv(A0, SM, D, PP)
    LAYOUT[A0['id']](c)
    c.unplug(UNPLUG.get(A0['id'], ()))
    return c.finish()


def post(M, A0, SM, D, PP):
    c = Post(M, A0, SM, D, PP)
    LAND[A0['id']](c)
    c.done()


def _fields(c):
    c.clear(c.cells(W - 1, 12, W - 1, H - 1))
    c.wavy('E', False, amp=3.0, bias=2.0, reach=7)
    c.house('c4_cottage', 66, 15)                                              # the last houses of the Old Lanes stand outside the town
    c.house('c4_cottage', 65, 35)
    c.line('rim_wall_stone_s', 62, 32, 62, 34)                                 # a stump of the old town wall


def _toll_bridge(c):
    c.clear(c.cells(W - 1, 0, W - 1, H - 1))
    c.wavy('E', False, amp=3.0, bias=2.0, reach=8)
    c.house('c4_cottage2', 62, 17)
    c.house('o4_kate', 66, 20)
    c.line('rim_wall_stone_s', 61, 19, 61, 22, skip=((61, 20),))               # what is left of the town wall and its west gate
    c.line('rim_wall_stone_s', 61, 28, 61, 29)


def _saltings(c):
    c.clear(c.cells(W - 1, 0, W - 1, 34))
    c.wavy('E', False, amp=3.0, bias=2.0, reach=7)
    c.house('f4_hut_b', 64, 22)
    c.prop('p4_boat_up_blue', 60, 23)
    c.prop('p4_nets', 66, 25)


def _point_road(c):
    c.clear(c.cells(0, 12, 0, 40))
    c.wavy('W', False, amp=3.0, bias=-5.0, tile=None, base='sand', skip=('dirt', 'plank'))     # the sand of Fishermen's Row runs out among the rocks
    c.house('f4_hut_a', 4, 20)
    c.house('f4_hut_c', 3, 32)
    c.prop('p4_boat_up_red', 6, 33); c.prop('p4_nets', 7, 18)


LAND = {'fields': _fields, 'toll_bridge': _toll_bridge, 'saltings': _saltings, 'point_road': _point_road}
LAYOUT = {'old_lanes': old_lanes, 'market': market, 'terraces': terraces, 'church_hill': church_hill, 'shipyard': shipyard, 'fishers_row': fishers_row}


# ───────────────────────── the campus clock tower ─────────────────────────
CLOCK_MAP = 'campus_core'
CLOCK_NORTH = 4                                             # rows the tower stands north of the first one's place (Spielgestalter 14.12.2026)


def campus_clock(M, SM):
    """The clock tower of the quad at the scale of the figure (w4_buildings.CLOCK_TOWER) in place of the first one, after the
    map is built: same centre line, its base one cell wider (five cells). It stands CLOCK_NORTH rows further north, on the
    south bank of the pond: where the first one stood, the tall new tower hid the cell behind it that the story sets a figure
    on (24,22). That cell now lies in plain view before the door; the door, its place and the way to it move along."""
    import w4_buildings
    nm = w4_buildings.CLOCK_TOWER
    old = [o for o in M['objs'] if o[0] == 'clock_tower']
    if not old or nm not in SM:
        return False
    o = old[0]
    bm = w4_buildings.meta()[nm]
    x0, yb0 = (o[1] - bm['wt'] * 8) // 16, o[2] // 16 - 1         # left cell of the footprint, front row of the first tower
    yb = yb0 - CLOCK_NORTH
    was = set((x, y) for x in range(x0, x0 + bm['wt']) for y in range(yb0 - bm['dt'] + 1, yb0 + 1))
    m0 = SM['clock_tower']
    ox0 = (o[1] - 8 * m0[4]) // 16
    was |= set((x, y) for x in range(ox0, ox0 + m0[4]) for y in range(yb0 - m0[5] + 1, yb0 + 1))
    M['objs'][M['objs'].index(o)] = (nm, x0 * 16 + bm['wt'] * 8, (yb + 1) * 16 - 6 + bm['by'])
    foot = set((x, y) for x in range(x0, x0 + bm['wt']) for y in range(yb - bm['dt'] + 1, yb + 1))
    front = set((x, y) for x in range(x0, x0 + bm['wt']) for y in range(yb + 1, yb0 + 1))       # the ground before it, down to the old site
    M['objs'][:] = [q for q in M['objs'] if q[0] == nm or not ((q[1] // 16, (q[2] - 1) // 16) in foot | front and q[0].startswith(NATURAL + ('lily',)))]
    for x, y in was | front:
        if M['terr'][y][x] >= 2 and not any((q[1] // 16, (q[2] - 1) // 16) == (x, y) and not SM[q[0]][6] for q in M['objs'] if q[0] != nm):
            M['block'][y][x] = False
    for x, y in foot:
        M['block'][y][x] = True
        if M['terr'][y][x] < 2:                                # a strip of the pond's south bank is built over
            M['terr'][y][x] = TI['meadow']
            M['deco'][y][x] = 0
    dy = CLOCK_NORTH
    for i, d in enumerate(M['doors']):
        if d[0] == 'clock_tower':
            M['doors'][i] = d[:3] + (d[3] - dy,) + d[4:7] + (d[7] - dy * 16,)
    for p in M['places']:
        if p['id'] == 'clock_tower':
            p['y'] -= dy
    return True


# ───────────────────────── the Quad round its fountain ─────────────────────────
QUAD_ROW = 31                                               # the last row the founder's fountain stands on (its base line: c5_plan.quad_fountain)
QUAD_RING = (9.2, 6.9)                                      # the round paved place round it, in cells (half axes)
QUAD_OUT = (3.0, 2.6)                                       # the lawn that frames it: so much wider than the place
QUAD_WAY = 1                                                # the four ways through the lawn: so many cells to either side of the axis (three wide)
QUAD_SET = (('bed_pink', 23, 23), ('bed_yellow', 46, 23), ('bed_purple', 23, 36), ('bed_white', 46, 36),
            ('towel_red', 23, 38), ('towel_blue', 47, 21))
QUAD_LOOSE = ('lamp', 'bed_', 'towel_', 'bush', 'flowers_', 'tallgrass', 'planter_', 'bench')


def campus_quad(M, SM, keep, sheet=None):
    """Round 5b: the founder's fountain is half as big again (c5_marks.FOUNT: nine cells wide on five rows), so the Quad is
    laid out round it anew. Round 6: the place reads as a ROUND place, framed on every side.

      * a round paved place round the fountain (QUAD_RING), its outermost cells a kerb of cobbles;
      * round that a band of lawn (QUAD_OUT): the wide paving that used to run into the place from all four sides ends at
        the lawn, and only four ways three cells wide cross it, on the axes of the fountain;
      * the furniture mirrored on both axes: a lamp on each diagonal at the kerb, a bench to the west and to the east facing
        the basin (bench_e / bench_w), two benches north and two south of it beside the ways - each set where no figure of
        the story stands and none is hidden by it (keep; w10_walk.fig_hidden), all four (or two) of a set or none;
      * the flower beds and towels on the lawn outside.
    The fountain keeps its centre line; its base line lies on QUAD_ROW. The place of the Quad lies on the cell before the
    basin. The benches lie nearer than twelve cells to the fountain's named spot, so export.auto_spots names none of them."""
    import c5_marks
    old = [o for o in M['objs'] if o[0] == 'fountain']
    if not old:
        return False
    o = old[0]
    F = c5_marks.FOUNT
    M['objs'][M['objs'].index(o)] = ('fountain', o[1], (QUAD_ROW + 1) * 16)
    left = (o[1] - F['cx']) // 16
    mask = set((left + dx, QUAD_ROW + dy) for dx, dy in c5_marks.fountain_cells())
    cx, cy = (o[1] / 16.0), QUAD_ROW - 1.5                     # the middle of the place, in cells
    W_, H_ = M['w'], M['h']
    rr = lambda x, y, ax, ay: ((x + 0.5 - cx) / ax) ** 2 + ((y + 0.5 - cy) / ay) ** 2
    ring = set((x, y) for y in range(H_) for x in range(W_) if rr(x, y, *QUAD_RING) <= 1)
    lawn = set((x, y) for y in range(H_) for x in range(W_) if rr(x, y, QUAD_RING[0] + QUAD_OUT[0], QUAD_RING[1] + QUAD_OUT[1]) <= 1) - ring
    wide = set((x, y) for y in range(H_) for x in range(W_) if rr(x, y, QUAD_RING[0] + 3.5, QUAD_RING[1] + 2.5) <= 1) | lawn
    ax_, ay_ = int(cx), int(cy)                                # the cell column and row of the axes (the fountain is an odd number of cells wide and high)
    ways = set((x, y) for x, y in lawn if abs(x - ax_) <= QUAD_WAY or abs(y - ay_) <= QUAD_WAY)
    cell = lambda q: (q[1] // 16, (q[2] - 1) // 16)

    def foot(n, px, py):
        fw, fd = SM[n][4], SM[n][5]
        l, ty = (px - 8 * fw) // 16, (py - 1) // 16
        return [(x, y) for y in range(ty - fd + 1, ty + 1) for x in range(l, l + fw)]
    for q in list(M['objs']):                                  # what stood loose round the old fountain
        if q[0] == 'lamp_glow' and (q[1] // 16, (q[2] - 21) // 16) in wide or q[0].startswith(QUAD_LOOSE) and cell(q) in wide:
            M['objs'].remove(q)
            if q[0] != 'lamp_glow' and not SM[q[0]][6]:
                for x, y in foot(*q):
                    M['block'][y][x] = False
    place = 'quad_place' in SM                                 # the place as one drawn sprite (w8_campus.quad_place): kerb and paving in a clean curve
    whole = lambda x, y: all(((x + u - cx) / QUAD_RING[0]) ** 2 + ((y + v - cy) / QUAD_RING[1]) ** 2 <= 0.96 for u in (0, 1) for v in (0, 1))
    for x, y in ring:
        if M['terr'][y][x] >= 2:
            if place:                                          # under it: paving where the cell lies wholly inside or a way leaves, lawn under the rim
                M['terr'][y][x] = TI['plaza'] if whole(x, y) or abs(x - ax_) <= QUAD_WAY or abs(y - ay_) <= QUAD_WAY else TI['grass']
            else:
                M['terr'][y][x] = TI['plaza'] if all((x + a, y + b) in ring for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) else TI['cobble']
            M['deco'][y][x] = 0
    if place:
        M['objs'].insert(0, ('quad_place', int(round(cx * 16)), int(round(cy * 16)) + SM['quad_place'][3] // 2))
    for x, y in lawn - ways:                                   # the frame: paving becomes lawn (ponds, beds of earth and the like stay)
        if M['terr'][y][x] == TI['plaza'] and not M['deco'][y][x]:
            M['terr'][y][x] = TI['grass']
    for x, y in ways:
        if M['terr'][y][x] >= 2 and not M['block'][y][x] and not M['deco'][y][x]:
            M['terr'][y][x] = TI['plaza']
    seen = set()                                               # scraps of paving the lawn has cut off from every road: lawn as well
    for c0 in sorted(c for c in wide if M['terr'][c[1]][c[0]] == TI['plaza']):
        if c0 in seen:
            continue
        comp, q = {c0}, [c0]
        while q and len(comp) < 40:
            x, y = q.pop()
            for c in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= c[0] < W_ and 0 <= c[1] < H_ and c not in comp and M['terr'][c[1]][c[0]] in (TI['plaza'], TI['cobble']):
                    comp.add(c)
                    q.append(c)
        seen |= comp
        if len(comp) < 40:
            for x, y in comp:
                M['terr'][y][x] = TI['grass']
    for x, y in mask:
        M['block'][y][x] = True
    taken = set(mask)
    mp = None
    if sheet is not None:
        import w10_walk
        mp = w10_walk.Map(M, SM, sheet, keep)
        mp.figs = set(keep)

    inner = lambda x, y: all(((x + u - cx) / QUAD_RING[0]) ** 2 + ((y + v - cy) / QUAD_RING[1]) ** 2 <= 0.80 for u in (0, 1) for v in (0, 1))

    def stand(n, x, y, paved=False):
        """(sprite, left cell, front row) -> the piece, or None where it may not stand. paved: wholly on the paving, inside the kerb."""
        fw = max(1, SM[n][4])
        q = (n, x * 16 + 8 * fw, (y + 1) * 16)
        cs = foot(*q) or [(x, y)]
        if any(c in keep or c in taken or c not in ring | lawn or c in ways or M['block'][c[1]][c[0]] or M['terr'][c[1]][c[0]] < 2 for c in cs):
            return None
        if paved and not all(inner(*c) for c in cs):
            return None
        if mp is not None and w10_walk._hides(mp, q):
            return None
        return q, cs

    def group(n_of, cells, score, paved=False):
        """Stands the best set: cells(i, j) -> [(sprite key, left cell, front row)] for the offsets i, j; all of a set or none."""
        best = None
        for i in range(-2, 3):
            for j in range(-2, 3):
                got = [stand(n_of(k), x, y, paved) for k, x, y in cells(i, j)]
                if all(got) and len(set(c for g in got for c in g[1])) == sum(len(g[1]) for g in got):
                    sc = score(i, j)
                    if best is None or sc < best[0]:
                        best = (sc, got)
        for q, cs in (best[1] if best else ()):
            M['objs'].append(q)
            if q[0] == 'lamp' and 'lamp_glow' in SM:
                M['objs'].append(('lamp_glow', q[1], q[2] + 20))
            for c in cs:
                taken.add(c)
                M['block'][c[1]][c[0]] = True
        return bool(best)
    mx = lambda x, w=1: 2 * ax_ - x - (w - 1)                  # the mirrored left cell of a piece w cells wide
    my = lambda y: 2 * ay_ - y                                 # the mirrored row
    near = lambda i, j: abs(i) + abs(j) + (0.5 if i < 0 else 0) + (0.25 if j < 0 else 0)
    # a lamp on each diagonal, at the kerb
    group(lambda k: 'lamp', lambda i, j: [(0, 29 + i, 24 + j), (0, mx(29 + i), 24 + j), (0, 29 + i, my(24 + j)), (0, mx(29 + i), my(24 + j))], near)
    # a bench west and east of the basin, turned to it
    group(lambda k: k, lambda i, j: [('bench_e', 28 + i, ay_ + 1 + j), ('bench_w', mx(28 + i), ay_ + 1 + j)], near)
    # two benches north of it and two south, beside the ways
    # (the northern pair stands out at columns 29 and 41, clear of the statue's fan; the southern pair shows its back: all face the basin)
    south = 'bench_n' if 'bench_n' in SM else 'bench'
    # (all four wholly on the paving: none stands across the kerb)
    group(lambda k: 'bench', lambda i, j: [(0, 30 + i, 25 + j), (0, mx(30 + i, 2), 25 + j)], near, paved=True)
    group(lambda k: south, lambda i, j: [(0, 30 + i, my(25) + j), (0, mx(30 + i, 2), my(25) + j)], near, paved=True)
    for n, x0_, y0_ in QUAD_SET:
        fw = max(1, SM[n][4])
        for dx, dy in sorted(((dx, dy) for dx in range(-3, 4) for dy in range(-2, 3)), key=lambda d: (abs(d[0]) + abs(d[1]), d)):
            x, y = x0_ + dx, y0_ + dy
            px, py = x * 16 + 8 * fw, (y + 1) * 16
            cs = foot(n, px, py) or [(x, y)]
            if any(c in keep or c in taken or c in ring or c in ways or M['block'][c[1]][c[0]] or M['terr'][c[1]][c[0]] not in (TI['grass'], TI['meadow']) for c in cs):
                continue
            if any((c[0], c[1] - 1) in keep for c in cs):      # nothing stands right before a cell the story sets a figure on
                continue
            break
        else:
            continue
        M['objs'].append((n, px, py))
        for c in cs:
            taken.add(c)
            if not SM[n][6]:
                M['block'][c[1]][c[0]] = True
    front = (int(cx), QUAD_ROW + 1)
    for p in M['places']:
        if p['id'] == 'quad':
            p['x'], p['y'] = front
    return True


def quad_specks(M):
    """Single cells of lawn left in the paving in and round the Quad's round place: paved."""
    old = [o for o in M['objs'] if o[0].startswith('fount_s')]
    if not old:
        return 0
    cx = (min(o[1] for o in old) + 72 - 8) / 16.0
    cy = QUAD_ROW - 1.5
    n = 0
    for y in range(1, M['h'] - 1):
        for x in range(1, M['w'] - 1):
            if ((x + 0.5 - cx) / (QUAD_RING[0] + 3)) ** 2 + ((y + 0.5 - cy) / (QUAD_RING[1] + 3)) ** 2 <= 1 and M['terr'][y][x] not in (TI['plaza'], TI['cobble']) and M['terr'][y][x] >= 2 \
                    and sum(1 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if M['terr'][y + b][x + a] == TI['plaza']) >= 3:
                M['terr'][y][x] = TI['plaza']
                M['deco'][y][x] = 0
                n += 1
    return n

