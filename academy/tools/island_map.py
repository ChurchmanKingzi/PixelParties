#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Bakes the geography of the island overview (the map menu, academy/src/map-panel.js) from the walkable world.

    python3 academy/tools/island_map.py            reads public/academy/assets/map/world.json, writes academy/src/map-geo.js
    python3 academy/tools/island_map.py --check    exits 1 if map-geo.js is older than the world (nothing is written)

The painted overview is drawn at run time by map-panel.js; this script only supplies what it paints FROM, so the picture follows
the world whenever the maps change:

    grid      one code per cell (CELL x CELL tiles) of the whole island: ground kind, roads, trails, rivers, piers (run-length coded)
    bld       buildings (cell x, cell y, size) - stamped as little houses
    boats     boats on the water or pulled up on the sand
    coords    where every place of the story lies (units, 0..100 across the picture)
    marks     the plain map places (w_...) and the names of the maps between the old places: small neutral captions
    regl      the big region captions
    views     the four views of the menu (island, campus, town, highlands)
    maps      left top corner of every outdoor map (units) - for the "you are here" flag between places

Units: 100 units span the picture from left to right (the 12 map columns plus a rim of open sea); y runs in the same unit.
The coast is the real one, with its corners rounded and gently displaced so that the island does not read as map rectangles.
"""
import base64, json, math, os, re, struct, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
WORLD = os.path.join(REPO, 'public', 'academy', 'assets', 'map', 'world.json')
OUT = os.path.join(REPO, 'academy', 'src', 'map-geo.js')

CELL = 2                      # tiles per cell
MX, MY = 36, 30               # rim of open sea around the maps, in tiles (left/right, top/bottom)

# cell codes (map-panel.js, GEO_*)
SEA, SAND, GRASS, MEADOW, WOODS, JUNGLE, ROCK, ASH, TRAIL, ROAD, PLAZA, PLANK, WATER, BANK, VOID, LAVA, PIER = range(17)
TERR = {'deep': SEA, 'sea': SEA, 'sand': SAND, 'bank': BANK, 'rock': ROCK, 'ash': ASH, 'dirt': TRAIL, 'grass': GRASS, 'jungle': JUNGLE,
        'cobble': ROAD, 'plaza': PLAZA, 'plank': PLANK, 'meadow': MEADOW, 'shade': WOODS, 'gravel': ROAD, 'void': VOID}
PRIO = [PLANK, ROAD, PLAZA, TRAIL, WATER, LAVA, VOID]          # what must survive when tiles are merged into a cell
BIOME = (SAND, GRASS, MEADOW, WOODS, JUNGLE, ROCK, ASH)
BUILDING = re.compile(r'^(b_|th_|house\d|bungalow\d|church|chapel|townhall|works$|greenhouse|observatory|windmill|spectral$|arena$|lighthouse|'
                      r'clock_tower|trial_dome|watchtower|gazebo|leanto|tent_)')
BIG = re.compile(r'^(b_library|b_rare|b_faculty|b_lecture|b_gym|b_cafeteria|b_umbra|b_warehouse|b_theatre|b_inn|townhall|works$|church|spectral$|arena$|greenhouse)')
SIDE = re.compile(r'_(n|s|e|w|ne|nw|se|sw)$')

# Places of the story that have no spot of their own on a map: where they hang (a place, or tiles relative to a map).
ANCHOR = {'rooftop_garden': 'chancellor_office', 'maintenance_tunnels': 'clock_tower', 'rare_room': 'rare_lobby', 'spectral_suite': 'spectral_lobby',
          'umbra_room9': 'umbra_house', 'mosaic_vault': 'ruin_gate', 'commons_laundry': 'commons_beach'}
FERRY = ('gate', 43, 47)                                        # the Second Chance, moored off the academy jetty
ISLET = ('tide', -22, 40, 9)                                    # Gull Rock: map, tile x, tile y, radius in tiles (off the south-west shore)
ROCKS = [('gull_stacks', -14, 20, 3), ('north_shore', 96, -12, 3), ('lighthouse', 60, 62, 3), ('print_works', 86, 8, 3), ('spit', -16, 30, 3)]

# Region captions: text, views, candidates as (map, tile x, tile y), style ('' big, 's' sea, 'k' land)
REGIONS = [
    ('PIXEL|ACADEMY', 'island', [('campus_core', 35, -14), ('campus_core', 35, 74), ('campus_west', 20, -12)], ''),
    ('PORT|MULLIGAN', 'island', [('town_north', 60, -70), ('harbour', 40, 78), ('terraces', 60, -22)], ''),
    ('CALDERA', 'island', [('caldera', 100, -16), ('caldera', 35, 20), ('fumaroles', 130, 26)], ''),
    ('THE SPLIT', 'island north', [('far_gorge', 36, 40), ('jungle', 36, 8), ('far_gorge', 36, 10)], 'k'),
    ('THE COMMONS', 'island', [('commons', 35, 62), ('commons', 100, 66), ('headland', 35, 62)], 's'),
    ('JUNGLE', 'island north', [('jungle', 35, 34), ('foothills', 35, 10), ('umbra', 50, 44)], 'k'),
    ('WEST CLIFFS', 'island', [('gull_stacks', -4, 62), ('sea_cave', -2, -10), ('spectral', -4, 60)], 's'),
    ('RUINS', 'north', [('ruins', 35, 44), ('ruins', 35, 8)], 'k'),
    ('CALDERA', 'north', [('caldera', 35, 44), ('caldera', 35, 6)], ''),
    ('NORTH SHORE', 'north', [('north_shore', 35, -10), ('north_shore', 120, -8)], 's'),
    ('MULLIGAN BAY', 'town', [('harbour', 20, 64), ('shipyard', 40, 66), ('fishers_row', 30, 66)], 's'),
    ('HARBOR', 'town', [('harbour', 35, 47), ('harbour', 55, 40)], 's'),
    ('MAIN STREET', 'town', [('town_north', 48, 26), ('town_north', 30, 40)], 'k'),
    ('ACADEMY PIER', 'campus town', [('gate', 35, 60), ('gate', 62, 50)], 's'),
    ('THE COMMONS', 'campus', [('commons', 35, 60), ('headland', 35, 60)], 's'),
    ('THE QUAD', 'campus', [('campus_core', 35, 34), ('campus_core', 35, 20)], 'k'),
    ('PORT MULLIGAN', 'town', [('church_hill', 35, -8), ('old_lanes', 35, -8), ('terraces', 30, -8)], ''),
    ('PIXEL ACADEMY', 'campus', [('campus_core', 35, -40), ('foothills', 35, 30)], ''),
]
# The four views: name -> (map, tile x, tile y of the left top corner, width in tiles); the height follows the picture's proportion.
VIEWS = {'campus': ('spectral', -34, -66, 440), 'town': ('toll_bridge', -10, -100, 430), 'north': ('north_shore', -200, -24, 500)}


def noise(x, y):
    def h(i, j):
        n = (i * 374761393 + j * 668265263) & 0xffffffff
        n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
        return ((n ^ (n >> 16)) & 0xffffffff) / 4294967296.0
    xi, yi = math.floor(x), math.floor(y); fx, fy = x - xi, y - yi
    sx, sy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a, b, c, d = h(xi, yi), h(xi + 1, yi), h(xi, yi + 1), h(xi + 1, yi + 1)
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy


def blur(f, W, H, r, passes=3):
    for _ in range(passes):
        for axis in (0, 1):
            g = [0.0] * (W * H)
            if axis == 0:
                for y in range(H):
                    row = f[y * W:(y + 1) * W]; acc = sum(row[max(0, min(W - 1, i))] for i in range(-r, r + 1)); n = 2 * r + 1
                    for x in range(W):
                        g[y * W + x] = acc / n
                        acc += row[min(W - 1, x + r + 1)] - row[max(0, x - r)]
            else:
                for x in range(W):
                    col = f[x::W]; acc = sum(col[max(0, min(H - 1, i))] for i in range(-r, r + 1)); n = 2 * r + 1
                    for y in range(H):
                        g[y * W + x] = acc / n
                        acc += col[min(H - 1, y + r + 1)] - col[max(0, y - r)]
            f = g
    return f


def build():
    world = json.load(open(WORLD, encoding='utf-8'))
    maps, terrs, names, deco_idx = world['maps'], world['terrains'], world['names'], world.get('decoIdx', {})
    cols, rows = world.get('gridSize', (12, 9))
    out_maps = {k: m for k, m in maps.items() if 'grid' in m and not m.get('inside')}
    mw, mh = 70, 53
    for m in out_maps.values():
        if (m['w'], m['h']) != (mw, mh): raise SystemExit('unexpected map size')
    TW, TH = cols * mw + 2 * MX, rows * mh + 2 * MY                         # picture in tiles
    TW += TW % CELL; TH += TH % CELL
    W, H = TW // CELL, TH // CELL
    K = 100.0 / TW                                                           # units per tile
    origin = lambda mid: (MX + out_maps[mid]['grid'][0] * mw, MY + out_maps[mid]['grid'][1] * mh)
    unit = lambda tx, ty: (round((tx + 0.5) * K, 2), round((ty + 0.5) * K, 2))

    # ── tiles ──
    tile = [-1] * (TW * TH)                                                  # -1: no map there (open sea)
    lava0 = deco_idx.get('lava0'); spring0 = deco_idx.get('spring0')
    for mid, m in out_maps.items():
        ox, oy = origin(mid); t = base64.b64decode(m['terr']); d = base64.b64decode(m['deco']); d = struct.unpack('<%dH' % (len(d) // 2), d)
        for y in range(mh):
            for x in range(mw):
                c = TERR[terrs[t[y * mw + x]]]; v = d[y * mw + x]
                if lava0 is not None and lava0 <= v < lava0 + 5 and c in (ROCK, ASH): c = LAVA
                elif spring0 is not None and spring0 <= v < spring0 + 3: c = WATER
                tile[(oy + y) * TW + ox + x] = c
    # open sea: water that is wide (rivers and ponds are not) and reaches the rim
    water = [c in (-1, SEA) for c in tile]
    R = 3
    wide = [False] * (TW * TH)
    acc = [0] * ((TW + 1) * (TH + 1))                                        # summed-area table of water
    for y in range(TH):
        s = 0
        for x in range(TW):
            s += water[y * TW + x]; acc[(y + 1) * (TW + 1) + x + 1] = acc[y * (TW + 1) + x + 1] + s
    def box(x0, y0, x1, y1):
        x0 = max(0, x0); y0 = max(0, y0); x1 = min(TW, x1); y1 = min(TH, y1)
        return acc[y1 * (TW + 1) + x1] - acc[y0 * (TW + 1) + x1] - acc[y1 * (TW + 1) + x0] + acc[y0 * (TW + 1) + x0], (x1 - x0) * (y1 - y0)
    for y in range(TH):
        for x in range(TW):
            if water[y * TW + x]:
                s, n = box(x - R, y - R, x + R + 1, y + R + 1); wide[y * TW + x] = s == n
    seen = [False] * (TW * TH); stack = [0]; seen[0] = True
    while stack:
        i = stack.pop(); x, y = i % TW, i // TW
        for j in ((i - 1) if x else -1, (i + 1) if x < TW - 1 else -1, i - TW if y else -1, i + TW if y < TH - 1 else -1):
            if j >= 0 and wide[j] and not seen[j]: seen[j] = True; stack.append(j)
    acc = [0] * ((TW + 1) * (TH + 1))
    for y in range(TH):
        s = 0
        for x in range(TW):
            s += seen[y * TW + x]; acc[(y + 1) * (TW + 1) + x + 1] = acc[y * (TW + 1) + x + 1] + s
    ocean = [False] * (TW * TH)
    for y in range(TH):
        for x in range(TW):
            if water[y * TW + x]: ocean[y * TW + x] = box(x - R, y - R, x + R + 1, y + R + 1)[0] > 0
    for i in range(TW * TH):
        if tile[i] == SEA and not ocean[i]: tile[i] = WATER
        elif tile[i] == -1 or ocean[i]: tile[i] = SEA

    # ── cells ──
    grid = [SEA] * (W * H); real = [0.0] * (W * H)
    for cy in range(H):
        for cx in range(W):
            cs = [tile[(cy * CELL + j) * TW + cx * CELL + i] for j in range(CELL) for i in range(CELL)]
            land = [c for c in cs if c != SEA]
            real[cy * W + cx] = len(land) / len(cs)
            if not land: continue
            pick = next((p for p in PRIO if p in land), None)
            if pick is None: pick = max(set(land), key=lambda c: (land.count(c), c in BIOME))
            if pick == PLANK and len(land) < len(cs): pick = PIER
            grid[cy * W + cx] = pick
    # a pier is planking with sea on two opposite sides
    for cy in range(1, H - 1):
        for cx in range(1, W - 1):
            i = cy * W + cx
            if grid[i] == PLANK and ((real[i - 1] < .5 and real[i + 1] < .5) or (real[i - W] < .5 and real[i + W] < .5)): grid[i] = PIER

    # ── anchors: buildings, boats, places ──
    bld, boats, anchors = [], [], []
    for mid, m in out_maps.items():
        ox, oy = origin(mid)
        for o in m['objs']:
            nm = SIDE.sub('', names[o[0]]); tx, ty = ox + o[1] / 16.0, oy + o[2] / 16.0 - 1
            if BUILDING.match(nm): bld.append((int(tx / CELL), int(ty / CELL), 1 if BIG.match(nm) else 0))
            elif nm.startswith('boat_'): boats.append((int(tx / CELL), int(ty / CELL)))
    bld.sort(key=lambda b: (b[1], b[0])); boats.sort(key=lambda b: (b[1], b[0]))
    where, marks = {}, []
    for mid, m in out_maps.items():
        ox, oy = origin(mid)
        for p in m.get('places') or []:
            where.setdefault(p['id'], (ox + p['x'], oy + p['y']))
            if p['id'].startswith('w_'): marks.append(['p', p['id'], p['name'], ox + p['x'], oy + p['y']])
    for mid, m in maps.items():                                              # rooms: the door they open from (a room in a room: its house)
        if not m.get('inside'): continue
        o = m.get('out'); hop = 0
        while o and o[0] in maps and maps[o[0]].get('inside') and hop < 4: o = maps[o[0]].get('out'); hop += 1
        if not o or o[0] not in out_maps: continue
        ox, oy = origin(o[0])
        for p in m.get('places') or []: where.setdefault(p['id'], (ox + o[1], oy + o[2]))
    fx, fy = origin(FERRY[0]); ferry = (fx + FERRY[1], fy + FERRY[2])
    for pid in ('ferry_deck', 'ferry_lounge', 'ferry_stern', 'ferry_bridge'): where[pid] = ferry
    ix, iy = origin(ISLET[0]); islet = (ix + ISLET[1], iy + ISLET[2], ISLET[3]); where['islet'] = (islet[0], islet[1])
    for pid, a in ANCHOR.items():
        if pid not in where and a in where: where[pid] = where[a]
    # places that share a tile (rooms of one house) fan out around it so that each can be picked
    by = {}
    for pid in sorted(where): by.setdefault(where[pid], []).append(pid)
    src = open(os.path.join(REPO, 'academy', 'src', 'map-panel.js'), encoding='utf-8').read()
    pm = re.search(r'var PaMapPlaces = (\{.*?\});\n', src, re.S)
    places = json.loads(pm.group(1)) if pm else {}
    coords = {}
    for pos, ids in by.items():
        ids.sort(key=lambda p: (1 if (places.get(p) or {}).get('part') else 0, p))
        for k, pid in enumerate(ids):
            x, y = pos
            if k: a = (k - 1) * 2.4 + 0.6; x += 7.5 * math.cos(a); y += 6 * math.sin(a) + 2
            coords[pid] = unit(x, y)
    coords = {k: list(v) for k, v in coords.items() if not k.startswith('w_')}
    for mid, m in out_maps.items():
        if 'spots' in m and 'signs' in m:                                    # the maps between the first ones carry their name as a caption
            ox, oy = origin(mid); nm = re.sub(r'^Port Mulligan:\s*', '', m['name'])
            marks.append(['a', mid, nm, ox + mw / 2, oy + mh / 2])
    anchors = [(x, y, 6) for x, y in where.values()] + [(b[0] * CELL, b[1] * CELL, 4) for b in bld] + [(m[3], m[4], 4) for m in marks if m[0] == 'p']

    # ── the coast: the real one, corners rounded, gently displaced ──
    soft = blur(real, W, H, 4)
    mask = [False] * (W * H)
    for cy in range(H):
        for cx in range(W):
            dx = (noise(cx * 0.045 + 3.1, cy * 0.045 + 7.7) - 0.5) * 15 + (noise(cx * 0.17 + 40, cy * 0.17) - 0.5) * 4
            dy = (noise(cx * 0.045 + 19.3, cy * 0.045 + 1.2) - 0.5) * 15 + (noise(cx * 0.17, cy * 0.17 + 40) - 0.5) * 4
            sx, sy = max(0, min(W - 1.001, cx + dx)), max(0, min(H - 1.001, cy + dy)); i, j = int(sx), int(sy); a, b = sx - i, sy - j
            v = (soft[j * W + i] * (1 - a) + soft[j * W + i + 1] * a) * (1 - b) + (soft[(j + 1) * W + i] * (1 - a) + soft[(j + 1) * W + i + 1] * a) * b
            mask[cy * W + cx] = v > 0.5
    def disc(tx, ty, r, val=True):
        cx, cy, cr = tx / CELL, ty / CELL, r / CELL
        for y in range(max(0, int(cy - cr)), min(H, int(cy + cr) + 2)):
            for x in range(max(0, int(cx - cr)), min(W, int(cx + cr) + 2)):
                if (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= cr * cr: mask[y * W + x] = val
    for i in range(W * H):                                                   # roads, bridges and inland water are never cut off
        if grid[i] in (TRAIL, ROAD, PLAZA, PLANK, LAVA): mask[i] = True
    # water that lies well inside a map stays water (channels, harbor basins)
    cellmap = {}
    for mid, m in out_maps.items(): cellmap[tuple(m['grid'])] = mid
    for cy in range(H):
        for cx in range(W):
            tx, ty = cx * CELL - MX, cy * CELL - MY
            if 0 <= tx < cols * mw and 0 <= ty < rows * mh and (tx // mw, ty // mh) in cellmap and real[cy * W + cx] == 0 and soft[cy * W + cx] < 0.42:
                mask[cy * W + cx] = False
    for x, y, r in anchors: disc(x, y, r)
    disc(islet[0], islet[1], islet[2])
    rocks = []
    for mid, x, y, r in ROCKS:
        ox, oy = origin(mid); disc(ox + x, oy + y, r); rocks.append((ox + x, oy + y))
    disc(ferry[0], ferry[1], 7, False)
    # ground for land the rounding added: the nearest real ground
    fill = [g if g in BIOME else (GRASS if g not in (SEA, PIER) else None) for g in grid]
    todo = [i for i in range(W * H) if fill[i] is not None]
    k = 0
    while k < len(todo):
        i = todo[k]; k += 1; x, y = i % W, i // W
        for j in ((i - 1) if x else -1, (i + 1) if x < W - 1 else -1, i - W if y else -1, i + W if y < H - 1 else -1):
            if j >= 0 and fill[j] is None: fill[j] = fill[i]; todo.append(j)
    for i in range(W * H):
        if grid[i] == PIER: continue
        if not mask[i]: grid[i] = SEA
        elif grid[i] == SEA: grid[i] = fill[i] if fill[i] is not None else GRASS
    ic, jc = int(islet[0] / CELL), int(islet[1] / CELL)
    for y in range(max(0, jc - 8), min(H, jc + 9)):
        for x in range(max(0, ic - 8), min(W, ic + 9)):
            if grid[y * W + x] not in (SEA, PIER): grid[y * W + x] = ROCK if (x - ic) ** 2 + (y - jc) ** 2 > 5 else GRASS
    for x, y in rocks:
        for j in range(-3, 4):
            for i in range(-3, 4):
                q = (int(y / CELL) + j) * W + int(x / CELL) + i
                if 0 <= q < W * H and grid[q] not in (SEA, PIER): grid[q] = ROCK
    # inlets too narrow to count as open sea belong to it all the same (a river keeps its water further up)
    for _ in range(3):
        wet = [i for i in range(W, W * H - W) if grid[i] == WATER and SEA in (grid[i - 1], grid[i + 1], grid[i - W], grid[i + W])]
        for i in wet: grid[i] = SEA
    # a rim of beach where the rounding cut through grass or wood
    edge = []
    for cy in range(1, H - 1):
        for cx in range(1, W - 1):
            i = cy * W + cx
            if grid[i] in (GRASS, MEADOW, WOODS, JUNGLE) and SEA in (grid[i - 1], grid[i + 1], grid[i - W], grid[i + W]): edge.append(i)
    for i in edge: grid[i] = SAND

    # ── run-length code: (code, run) pairs ──
    rle = bytearray(); i = 0
    while i < W * H:
        c = grid[i]; n = 1
        while i + n < W * H and grid[i + n] == c and n < 255: n += 1
        rle += bytes((c, n)); i += n

    aspect = H / W
    views = {'island': [0, 0, 100]}
    for k2, (mid, x, y, wt) in VIEWS.items():
        ox, oy = origin(mid); views[k2] = [round((ox + x) * K, 2), round((oy + y) * K, 2), round(wt * K, 2)]
    regl = []
    for text, vws, cand, style in REGIONS:
        regl.append([text, vws, [list(unit(origin(m)[0] + x, origin(m)[1] + y)) for m, x, y in cand if m in out_maps], style])
    geo = {
        'v': 1, 'w': W, 'h': H, 'cell': CELL, 'k': round(K, 6), 'aspect': round(aspect, 5), 'grid': base64.b64encode(bytes(rle)).decode(),
        'bld': [v for b in bld for v in b], 'boats': [v for b in boats for v in b],
        'coords': dict(sorted(coords.items())),
        'marks': [[m[0], m[1], m[2]] + list(unit(m[3], m[4])) for m in sorted(marks, key=lambda m: (m[0], m[1]))],
        'regl': regl, 'views': views, 'ferry': list(unit(*ferry)), 'islet': list(unit(islet[0], islet[1])),
        'rocks': [list(unit(x, y)) for x, y in rocks],
        'maps': {mid: [round(origin(mid)[0] * K, 3), round(origin(mid)[1] * K, 3)] for mid in sorted(out_maps)},
    }
    return geo, (W, H, grid)


def main():
    if '--check' in sys.argv:
        ok = os.path.exists(OUT) and os.path.getmtime(OUT) >= os.path.getmtime(WORLD)
        print('map-geo.js is up to date' if ok else 'map-geo.js is older than world.json: python3 academy/tools/island_map.py'); sys.exit(0 if ok else 1)
    geo, (W, H, grid) = build()
    body = json.dumps(geo, separators=(',', ':'), ensure_ascii=False)
    text = ('// GENERATED by academy/tools/island_map.py from public/academy/assets/map/world.json - do not edit by hand.\n'
            '// Geography of the island overview (map-panel.js): ground cells, buildings, place coordinates, captions. Rebuild after the world changes:\n'
            '//   python3 academy/tools/island_map.py\n'
            'var PaMapGeo = ' + body + ';\n')
    open(OUT, 'w', encoding='utf-8').write(text)
    print('map-geo.js: %d x %d cells, %d buildings, %d places, %d captions, %.1f KB' % (W, H, len(geo['bld']) // 3, len(geo['coords']), len(geo['marks']), len(text) / 1024))
    if '--png' in sys.argv:                                                  # a quick look at the cells (needs Pillow)
        from PIL import Image
        pal = [(16, 48, 65), (226, 203, 147), (95, 156, 71), (125, 180, 85), (53, 107, 53), (29, 74, 48), (119, 116, 142), (59, 56, 79), (176, 138, 85), (207, 174, 116),
               (217, 210, 189), (138, 101, 64), (63, 155, 181), (191, 163, 108), (13, 11, 20), (217, 87, 107), (138, 101, 64)]
        im = Image.new('RGB', (W, H)); im.putdata([pal[c] for c in grid]); im.resize((W * 3, H * 3), Image.NEAREST).save(sys.argv[sys.argv.index('--png') + 1])


if __name__ == '__main__':
    main()
