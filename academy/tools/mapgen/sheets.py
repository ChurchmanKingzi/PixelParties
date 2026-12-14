# -*- coding: utf-8 -*-
"""Splits the one big object sheet into several, so that a map loads only what it shows.

    python3 sheets.py <dir>          (after export.py, phases.py and indoor.py; build.py runs it)

In <dir> lie world.json and the seven versions of the whole atlas (objects.png = afternoon, objects_p0/1/3/4.png with the
shadows of the other times of day, objects_in_dusk/night.png for rooms with the lights off). Every sprite is cut out of
each of them and packed again into the sheet of its group; the big files are removed.

Groups (the order below is the sheet number, world.json › sheets):
  natur      what stands on several maps of different districts: trees, rocks, edges, fences, benches, lamps, boats …
  campus_*   the buildings that stand on one campus map only (w: the arena in both states; m: core, east; s: sw, commons, gate)
  stadt_*    the same for the port town (n: north, church hill, terraces, fields; m: market, old lanes; h: harbour, yard, …)
  insel_*    the landmarks of the wild island, west (map column 0–2) and east
  schiff     the ferry
  raum       all furniture that stands in a room of world.json
  raum2      the other furniture (names i_…): pieces only the room builders of the game place (room-builder.js, island.js)
  rest1…     sprites no map shows (other directions of buildings, older pieces). No map needs these sheets, so the game
             never loads them — unless a scene places such a sprite at run time; then its sheet is fetched like any other.
Which group a sprite belongs to follows from the maps alone (objs and states), so a new map needs no entry here unless it
is to join a district (DISTRICT); other new maps fall to insel_w / insel_o (by column) or stadt_h (zone 1).

world.json afterwards:
  maps[…].diag   see diagonals() below (measured on the sprites here, because the game no longer loads them all at its start)
  sheets   [{id, n, size: {version: [w, h]}}]; file of a sheet: obj_<id>.png (afternoon), obj_<id>_<version>.png
           (versions p0, p1, p3, p4, in_dusk, in_night)
  ometa    every row gets the number of its sheet at [11]: [x, y, w, h, footW, footD, flat, door, anchorX, vx, vd, sheet]
           (x, y: on that sheet; the dark-room versions share the afternoon layout). ometaP likewise, per time of day.
           [11] is also where the game puts the canvas of a sprite it makes itself — so [11] is always "where the picture is".
           ometaP rows may carry [12]: rows of shadow below the foot line at that time of day (see split()).
           [13] (ometa and ometaP): [x, y, w, h, dx, dy] - the sprite's CAST SHADOW, cut out of it (round 7): the loose dither
           the sun throws on open ground lies on the sheet as a picture of its own (x, y, w, h), to be painted dx, dy from
           the sprite's top left corner. The game paints all shadows on the ground first, then figures and things in the
           order of their depth - so a shadow never lies over a figure, nor over a thing that stands in front of it
           (engine.js draw). The sprite's own rectangle no longer holds that dither. Flat sprites and furniture (i_) keep
           theirs: they lie on the ground anyway, or stand in rooms.
The sprite numbers (names) never change."""
import sys, os, json
from PIL import Image

ORDER = ['natur', 'campus_w', 'campus_m', 'campus_s', 'stadt_n', 'stadt_m', 'stadt_h', 'insel_w', 'insel_o', 'schiff', 'raum', 'raum2']
DISTRICT = {'campus_w': ['campus_west'], 'campus_m': ['campus_core', 'campus_east'], 'campus_s': ['campus_sw', 'commons', 'gate'],
            'stadt_n': ['town_north', 'church_hill', 'terraces', 'fields'], 'stadt_m': ['market', 'old_lanes'],
            'stadt_h': ['harbour', 'shipyard', 'fishers_row', 'cove_path', 'ferry_bay']}
VERSIONS = ['', 'p0', 'p1', 'p3', 'p4', 'in_dusk', 'in_night']       # '' = afternoon (phase 2)
PHASE_V = ['p0', 'p1', '', 'p3', 'p4']                              # version of each time of day
BIG = {'': 'objects.png', 'p0': 'objects_p0.png', 'p1': 'objects_p1.png', 'p3': 'objects_p3.png', 'p4': 'objects_p4.png',
       'in_dusk': 'objects_in_dusk.png', 'in_night': 'objects_in_night.png'}
WIDTH = 2048            # of every sheet
HMAX = 4096             # no sheet taller than this; a group that would be is split (rest1, rest2, …). Hard limit: 8192
HARD = 8192


def file_of(sid, version):
    return 'obj_%s%s.png' % (sid, '_' + version if version else '')


def district(mid, M):
    for d, ids in DISTRICT.items():
        if mid in ids:
            return d
    if M.get('zone') == 1:
        return 'stadt_h'
    return 'insel_w' if (M.get('grid') or [9])[0] <= 2 else 'insel_o'


def groups(W):
    """sprite number -> group id"""
    names, maps = W['names'], W['maps']
    use = {}
    for mid, M in maps.items():
        objs = list(M['objs'])
        for st in (M.get('states') or {}).values():
            objs += st.get('drop', []) + st.get('add', [])
        for o in objs:
            use.setdefault(o[0], set()).add(mid)
    g = {}
    for i, n in enumerate(names):
        u = use.get(i, ())
        outd = sorted(set(district(k, maps[k]) for k in u if not maps[k].get('inside')))
        if outd:
            g[i] = outd[0] if len(outd) == 1 else 'natur'
        elif u:
            g[i] = 'schiff' if all(maps[k].get('ship') for k in u) else 'raum'
        else:
            g[i] = 'raum2' if n.startswith('i_') else 'rest'
    ni = {n: i for i, n in enumerate(names)}
    for i, n in enumerate(names):                             # the frames of a sprite's animation (<base>~<x>, c5_atlas.py) lie on its sheet
        if '~' in n and n.split('~')[0] in ni:
            g[i] = g[ni[n.split('~')[0]]]
    return g


def pack(sizes):
    """sizes: [(key, w, h)] -> ({key: (x, y)}, height). Shelves, tallest first, 1 px apart (as the atlas always was)."""
    x = y = rowh = 0
    pos = {}
    for k, w, h in sorted(sizes, key=lambda s: (-s[2], -s[1], s[0])):
        assert w + 1 <= WIDTH, (k, w)
        if x + w + 1 > WIDTH:
            x = 0
            y += rowh + 1
            rowh = 0
        pos[k] = (x, y)
        x += w + 1
        rowh = max(rowh, h)
    return pos, y + rowh + 1


def diagonals(W, big):
    """Per outdoor map the cells a building turned by 45 degrees covers beside its rectangular footprint (maps[…].diag,
    cell numbers y*w + x). island.js blocks them, so that nobody walks into the picture of a slanted wall. A cell counts when
    the sprite is opaque at its middle and 4 px left and right of it; the cells around a door stay free; the stilt bungalows
    are left out (figures stand on the beach behind them). big: the afternoon atlas the rows of ometa point into."""
    import re, base64
    T, diag = 16, re.compile(r'_(ne|nw|se|sw|e|w)$')
    alpha = {}
    for M in W['maps'].values():
        M.pop('diag', None)
        if M.get('inside') or not M.get('objs'):
            continue
        B = bytearray(base64.b64decode(M['block']))
        doors = [(d[5], d[6]) if len(d) > 5 and d[5] is not None else (d[0] * T + 8, d[1] * T + 8) for d in M.get('doors') or []]
        out = []
        for o in M['objs']:
            n, md = W['names'][o[0]], W['ometa'][o[0]]
            if not diag.search(n) or n.startswith('bungalow') or md[2] < 48:
                continue
            w, h = md[2], md[3]
            left, top = o[1] - md[8], o[2] - h
            if o[0] not in alpha:
                alpha[o[0]] = big.crop((md[0], md[1], md[0] + w, md[1] + h)).convert('RGBA').load()
            a = alpha[o[0]]
            op = lambda x, y: 0 <= x < w and 0 <= y < h and a[x, y][3] > 0 and a[x, y][:3] != (26, 22, 38)   # the wall itself, not its dithered shadow on the ground (nobody sees an obstacle there)
            for cy in range(top // T, (o[2] - 1) // T + 1):
                for cx in range(left // T, (left + w - 1) // T + 1):
                    if cx < 0 or cy < 0 or cx >= M['w'] or cy >= M['h']:
                        continue
                    lx, ly = cx * T + 8 - left, cy * T + 10 - top
                    if not (op(lx, ly) and op(lx - 4, ly) and op(lx + 4, ly)):
                        continue
                    if any(abs(dx - (cx * T + 8)) < 24 and abs(dy - (cy * T + 8)) < 24 for dx, dy in doors):
                        continue
                    if B[cy * M['w'] + cx] != 1:
                        B[cy * M['w'] + cx] = 1
                        out.append(cy * M['w'] + cx)
        if out:
            M['diag'] = sorted(out)


SHADOW_V = ('', 'p0', 'p1', 'p3')                                   # versions with cast shadows (the night has none, rooms neither)
SH_KEY = 1 << 20                                                    # packing key of a sprite's shadow picture: SH_KEY + sprite number


def _shadow(crop, col):
    """The cast shadow of a sprite, lifted off it: the pixels of the shadow's colour that touch nothing (the loose dither on
    open ground - the same test phases.recolour uses to take the sun's shadows away at night; what lies against the piece
    stays, as the dark at its foot). -> (sprite without it, shadow picture, dx, dy) or None."""
    import numpy as np
    a = np.array(crop)
    sh = (a[:, :, 0] == col[0]) & (a[:, :, 1] == col[1]) & (a[:, :, 2] == col[2]) & (a[:, :, 3] > 0)
    if not sh.any():
        return None
    op = np.pad(a[:, :, 3] > 0, 1)
    lone = sh & ~op[:-2, 1:-1] & ~op[2:, 1:-1] & ~op[1:-1, :-2] & ~op[1:-1, 2:]
    if not lone.any():
        return None
    ys, xs = np.nonzero(lone)
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
    s = np.zeros((y1 - y0, x1 - x0, 4), np.uint8)
    s[lone[y0:y1, x0:x1]] = (col[0], col[1], col[2], 255)
    a[lone] = 0
    return Image.fromarray(a, 'RGBA'), Image.fromarray(s, 'RGBA'), x0, y0


def _cut(job):
    """One version of the atlas cut into its sheets (a process of its own per version).
    -> {sheet id: ({sprite: (x, y)}, height, {sprite: [x, y, w, h, dx, dy] of its shadow picture})}"""
    d, v, src, mine, col, solid = job
    big = Image.open(os.path.join(d, BIG[v])).convert('RGBA')
    res = {}
    for s, idx in mine.items():
        pics, shd = {}, {}
        for i in idx:
            m = src[i]
            pics[i] = big.crop((m[0], m[1], m[0] + m[2], m[1] + m[3]))
            cut = _shadow(pics[i], col) if col and i in solid else None
            if cut:
                pics[i], pics[SH_KEY + i], dx, dy = cut
                shd[i] = (dx, dy)
        # the sprites first, exactly as without shadows: the rooms' versions with the lights off have none and are read with
        # the afternoon's rows, so a sprite must lie at the same place on all three. The shadow pictures follow below.
        pos, h = pack([(k, p.size[0], p.size[1]) for k, p in pics.items() if k < SH_KEY])
        if shd:
            pos2, h2 = pack([(k, p.size[0], p.size[1]) for k, p in pics.items() if k >= SH_KEY])
            pos.update((k, (x, y + h)) for k, (x, y) in pos2.items())
            h += h2
        assert h <= HARD, (s, v, h)
        im = Image.new('RGBA', (WIDTH, h))
        for k, p in pics.items():
            im.paste(p, pos[k])
        im.save(os.path.join(d, file_of(s, v)))
        res[s] = ({i: pos[i] for i in idx}, h, {i: [pos[SH_KEY + i][0], pos[SH_KEY + i][1], pics[SH_KEY + i].size[0], pics[SH_KEY + i].size[1], dx, dy] for i, (dx, dy) in shd.items()})
    return res


def split(d):
    W = json.load(open(os.path.join(d, 'world.json'), encoding='utf-8'))
    names, om, omP = W['names'], W['ometa'], W['ometaP']
    assert omP[2] == om, 'the afternoon atlas must be phase 2'
    assert all(len(m) == 11 for m in om), 'ometa already has sheets'
    g = groups(W)
    # the sprites nothing shows: as many sheets as the tallest version (evening: the longest shadows) asks for
    rest = sorted((i for i in g if g[i] == 'rest'), key=lambda i: names[i])
    tall = max(range(5), key=lambda p: sum((omP[p][i][2] + 1) * (omP[p][i][3] + 1) for i in rest)) if rest else 2
    parts = 1
    while rest:
        cut = [rest[k * len(rest) // parts:(k + 1) * len(rest) // parts] for k in range(parts)]
        if all(pack([(i, omP[tall][i][2], omP[tall][i][3]) for i in c])[1] <= (HMAX - 64) * 0.8 for c in cut):   # 0.8: room for the shadow pictures (_shadow)
            for k, c in enumerate(cut):
                for i in c:
                    g[i] = 'rest%d' % (k + 1)
            break
        parts += 1
    ids = [s for s in ORDER if s in set(g.values())] + ['rest%d' % (k + 1) for k in range(parts if rest else 0)]
    num = {s: k for k, s in enumerate(ids)}
    sheets = [{'id': s, 'n': sum(1 for i in g if g[i] == s), 'size': {}} for s in ids]
    new_om = [list(m) + [num[g[i]]] for i, m in enumerate(om)]
    new_omP = [[list(m) + [num[g[i]]] for i, m in enumerate(P)] for P in omP]
    for P in new_omP:                                      # [12]: rows of shadow BELOW the sprite's foot line. The morning sun throws the shadows down
        for i, m in enumerate(P):                          # the screen, so those sprites are taller than in the afternoon; the game draws every
            if m[3] - om[i][3] >= 2:                       # sprite with its foot line on the object's y (engine.js drawObj), or the whole thing
                m.append(m[3] - om[i][3])                  # would stand that many pixels too high in the morning
    mine = {s: [i for i in range(len(names)) if g[i] == s] for s in ids}
    cols = W.get('sunshade') or {}                         # colour of the cast shadows' dither per version (phases.py)
    solid = set(i for i, m in enumerate(om) if not m[6] and not names[i].startswith('i_'))
    jobs = [(d, v, omP[PHASE_V.index(v)] if v in PHASE_V else om, mine, cols.get(v) if v in SHADOW_V else None, solid) for v in VERSIONS]   # per version: where the sprites lie on its atlas
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(max_workers=min(len(jobs), os.cpu_count() or 1)) as ex:
        done = list(ex.map(_cut, jobs))
    for v, res in zip(VERSIONS, done):
        rows = [new_omP[PHASE_V.index(v)]] if v in PHASE_V else []     # rows to rewrite (dark rooms: the afternoon layout)
        if v == '':
            rows.append(new_om)
        for s in ids:
            pos, h, shd = res[s]
            sheets[num[s]]['size'][v] = [WIDTH, h]
            for R in rows:
                for i in mine[s]:
                    R[i][0], R[i][1] = pos[i]
                    if i in shd:                           # [13]: the sprite's cast shadow as a picture of its own
                        while len(R[i]) < 13:
                            R[i].append(0)
                        R[i].append(shd[i])
    big = Image.open(os.path.join(d, BIG['']))
    diagonals(W, big.convert('RGBA'))
    big.close()
    for v in VERSIONS:
        os.remove(os.path.join(d, BIG[v]))
    W['ometa'], W['ometaP'], W['sheets'] = new_om, new_omP, sheets
    json.dump(W, open(os.path.join(d, 'world.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return W


def files(W):
    """all sheet files of a world"""
    return [file_of(s['id'], v) for s in W['sheets'] for v in VERSIONS]


def needs(W, mid):
    """the sheets (numbers) a map shows, in either state"""
    M = W['maps'][mid]
    objs = list(M['objs'])
    for st in (M.get('states') or {}).values():
        objs += st.get('drop', []) + st.get('add', [])
    return sorted(set(W['ometa'][o[0]][11] for o in objs))


if __name__ == '__main__':
    W = split(sys.argv[1])
    per = [len(needs(W, k)) for k in W['maps']]
    for s in W['sheets']:
        print('%-9s %4d sprites  afternoon %dx%d  tallest %d' % (s['id'], s['n'], s['size'][''][0], s['size'][''][1], max(v[1] for v in s['size'].values())))
    print('sheets per map: min %d, max %d' % (min(per), max(per)))
