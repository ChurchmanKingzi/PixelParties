# -*- coding: utf-8 -*-
"""Checks a built world.json: every exit leads somewhere and back, every door, place and spot can be walked to.

    python3 verify_world.py <world.json> [--cross <file>]

Per outdoor map: the road cells of every exit must be free on both sides of the edge (the game puts the player on
the same tile of the neighbour), all exits must lie in one walkable region, and doors, places and spots must be
reachable from it. Also reports how much free ground cannot be reached at all.
Last: verify_figures.py - every cell the game stands a figure on shows that figure (not hidden behind a house, a tree, a
stall) and can be stood on and walked to; verify_clip.py - no two things stand in each other, none reaches into a wall
or stands in a door.
"""
import sys, json, base64
W = json.load(open(sys.argv[1], encoding='utf-8'))
MAPS = W['maps']
OPP = {'N': 'S', 'S': 'N', 'W': 'E', 'E': 'W'}
DV = {'N': (0, -1), 'S': (0, 1), 'W': (-1, 0), 'E': (1, 0)}


def blk(M):
    b = base64.b64decode(M['block'])
    t = base64.b64decode(M['terr'])
    w, h = M['w'], M['h']
    R = M.get('rects') or []                              # collision by the pixel (w10_walk): a cell counts as the game counts it,
    hit = lambda x, y: any(x * 16 + 11 >= r[0] and x * 16 + 5 < r[0] + r[2] and y * 16 + 12 >= r[1] and y * 16 + 8 < r[1] + r[3] for r in R)   # by the figure's foot box on its middle
    return [[bool(b[y * w + x]) or t[y * w + x] < 2 or (bool(R) and hit(x, y)) for x in range(w)] for y in range(h)]


def flood(B, starts):
    h, w = len(B), len(B[0])
    seen = set(s for s in starts if not B[s[1]][s[0]])
    q = list(seen)
    while q:
        x, y = q.pop()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and not B[ny][nx] and (nx, ny) not in seen:
                seen.add((nx, ny))
                q.append((nx, ny))
    return seen


bad, warn = [], []
# the first maps: built exactly as before, so their edges are what they are
FROZEN = set('north_shore crater radio ruins caldera print_works sea_cave umbra jungle falls orchard spectral campus_west campus_core campus_east town_north tide campus_sw commons gate harbour '
             'lighthouse'.split())
frozen_open, frozen_water = [], []
CROSS = {}                                             # per map and direction: neighbour and one edge cell to cross at (--cross file)
BL = {k: blk(M) for k, M in MAPS.items()}
cells = {}
for k, M in MAPS.items():
    if M.get('inside'):
        continue
    g = tuple(M['grid'])
    if g in cells:
        bad.append('%s and %s share cell %s' % (k, cells[g], g))
    cells[g] = k
for k, M in MAPS.items():
    B = BL[k]
    w, h = M['w'], M['h']
    if M.get('inside'):
        sp = M.get('spawn')
        if sp and B[sp[1]][sp[0]]:
            bad.append('%s: spawn blocked' % k)
        continue
    edge = {'N': [(x, 0) for x in range(w)], 'S': [(x, h - 1) for x in range(w)], 'W': [(0, y) for y in range(h)], 'E': [(w - 1, y) for y in range(h)]}
    cross = {}
    for d, t in M['exits'].items():
        N = MAPS.get(t)
        if not N:
            bad.append('%s: exit %s to unknown map %s' % (k, d, t))
            continue
        if N['exits'].get(OPP[d]) != k:
            bad.append('%s: exit %s to %s does not lead back' % (k, d, t))
        if (M['grid'][0] + DV[d][0], M['grid'][1] + DV[d][1]) != tuple(N['grid']):
            bad.append('%s: %s is not the %s neighbour on the grid' % (k, t, d))
        NB = BL[t]
        # maps may differ in height (campus_west is longer): the far edge is the NEIGHBOUR's last row or column, and
        # a west/east edge only pairs the rows both maps have. An open edge cell beyond the neighbour is an error.
        nw, nh = N['w'], N['h']
        opp = {'N': lambda x, y: (x, nh - 1), 'S': lambda x, y: (x, 0), 'W': lambda x, y: (nw - 1, y), 'E': lambda x, y: (0, y)}[d]
        fits = (lambda c: c[0] < nw) if d in 'NS' else (lambda c: c[1] < nh)
        over = [c for c in edge[d] if not fits(c) and not B[c[1]][c[0]]]
        if over:
            bad.append('%s: exit %s to %s is open beyond the neighbour at %s' % (k, d, t, over[:4]))
        ed = [c for c in edge[d] if fits(c)]
        both = [c for c in ed if not B[c[1]][c[0]] and not NB[opp(*c)[1]][opp(*c)[0]]]
        one = [c for c in ed if not B[c[1]][c[0]] and NB[opp(*c)[1]][opp(*c)[0]]]
        if len(both) < 2:
            bad.append('%s: exit %s to %s has %d passable edge cells' % (k, d, t, len(both)))
        # both sides of an edge open the same cells. The first 22 maps are frozen: where one of THEM is open onto
        # a cell the newer neighbour cannot open (water, a cliff, a house), that is a listed exception, not an error.
        if one and k in FROZEN:
            frozen_open.append('%s %s -> %s: %d cells' % (k, d, t, len(one)))
        elif one:
            bad.append('%s: %d open edge cells to the %s are closed in %s (first at %s)' % (k, len(one), d, t, one[0]))
        cross[d] = both
        CROSS.setdefault(k, {})[d] = [t] + list(both[len(both) // 2]) if both else None
    for d in edge:
        if d not in M['exits']:
            fr = [c for c in edge[d] if not B[c[1]][c[0]]]
            if fr:
                warn.append('%s: %d free cells on the %s edge without an exit' % (k, len(fr), d))
    if not cross:
        continue
    d0 = sorted(cross)[0]
    R = flood(B, cross[d0])
    for d, cs in cross.items():
        if cs and not any(c in R for c in cs):
            bad.append('%s: exit %s cannot be reached from exit %s' % (k, d, d0))
    for dd in M.get('doors', []):
        if (dd[0], dd[1]) not in R:
            bad.append('%s: door %s at %d,%d cannot be reached' % (k, dd[2], dd[0], dd[1]))
        if dd[2] not in MAPS:
            bad.append('%s: door to unknown room %s' % (k, dd[2]))
    for p in M.get('places', []):
        if not any((p['x'] + dx, p['y'] + dy) in R for dx in range(-5, 6) for dy in range(-5, 6)):
            bad.append('%s: place %s at %d,%d cannot be reached' % (k, p['id'], p['x'], p['y']))
    for s in M.get('spots', []):
        if (s['x'], s['y']) not in R:
            bad.append('%s: spot %s at %d,%d cannot be reached' % (k, s['id'], s['x'], s['y']))
    for sg in M.get('signs', []):
        if not any((sg[0] + dx, sg[1] + dy) in R for dx in (-1, 0, 1) for dy in (-1, 0, 1)):
            bad.append('%s: sign at %d,%d cannot be reached' % (k, sg[0], sg[1]))
    free = sum(1 for y in range(h) for x in range(w) if not B[y][x])
    lost = free - len(R)
    if lost > 60:
        warn.append('%s: %d of %d free cells cannot be reached' % (k, lost, free))
    if 'zone' in M:
        want = len(next(a for a in __import__('world_plan').NEW if a['id'] == k).get('spots', []))
        if len(M.get('spots', [])) != want:
            bad.append('%s: %d of %d spots placed' % (k, len(M.get('spots', [])), want))
        ws = len(next(a for a in __import__('world_plan').NEW if a['id'] == k).get('signs', []))
        if len(M.get('signs', [])) != ws:
            bad.append('%s: %d of %d signs placed' % (k, len(M.get('signs', [])), ws))
# no water ends at an edge: across every edge between two maps (with a road or without) sea, river and gorge cells
# face water. Two frozen maps that disagree are listed; the corner cell of a map may differ (it has two neighbours).
TR = {k: base64.b64decode(M['terr']) for k, M in MAPS.items() if not M.get('inside')}
for (c, r), k in sorted(cells.items()):
    M = MAPS[k]
    w, h = M['w'], M['h']
    for d, (dc, dr) in (('E', (1, 0)), ('S', (0, 1))):
        t = cells.get((c + dc, r + dr))
        if not t:
            continue
        tw, th = MAPS[t]['w'], MAPS[t]['h']
        pairs = [((w - 1, i), (0, i)) for i in range(min(h, th))] if d == 'E' else [((i, h - 1), (i, 0)) for i in range(min(w, tw))]
        wa = [TR[k][p[1] * w + p[0]] < 2 for p, q in pairs]
        wb = [TR[t][q[1] * tw + q[0]] < 2 for p, q in pairs]
        # a shore or a bank may shift by up to two cells from one column to the next; a water cell facing no water at all has ended
        diff = [i for i in range(1, len(pairs) - 1) if (wa[i] and not any(wb[max(0, i - 2):i + 3])) or (wb[i] and not any(wa[max(0, i - 2):i + 3]))]
        if diff and k in FROZEN and t in FROZEN:
            frozen_water.append('%s %s %s: %d cells' % (k, d, t, len(diff)))
        elif diff:
            bad.append('%s: water ends at the %s edge to %s at %d cells (first at %d)' % (k, d, t, len(diff), diff[0]))
if frozen_open:
    print('  frozen maps open onto a closed cell (exceptions):', '; '.join(frozen_open))
if frozen_water:
    print('  frozen maps whose water does not meet (exceptions):', '; '.join(frozen_water))
if '--cross' in sys.argv:
    json.dump(CROSS, open(sys.argv[sys.argv.index('--cross') + 1], 'w'))
print(len(cells), 'outdoor maps,', len(MAPS) - len(cells), 'interiors')
for l in warn:
    print('  note:', l)
for l in bad:
    print('  ERROR:', l)
# every cell the game stands a figure on shows that figure and can be walked to (verify_figures.py; needs the sheets beside world.json)
import os
if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), 'obj_natur.png')) or os.path.exists(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), 'objects.png')):
    import verify_figures
    fbad, fnum = verify_figures.check(sys.argv[1])
    print('figure cells: %(cells)d on %(maps)d maps and rooms; too hidden %(hidden)d, head hidden %(head)d, closed %(closed)d, unreachable %(unreachable)d (seated: %(seated)d, OPEN: %(open)d)' % fnum)
    for b_ in verify_figures.OPENED:
        print('  OPEN: %s (%d,%d) %s: %s' % b_)
    for b_ in fbad:
        print('  ERROR: %s (%d,%d) %s: %s' % b_)
    bad += fbad
    # no two things stand in each other, nothing reaches into a wall or stands in a door (verify_clip.py)
    import verify_clip
    cbad, cnum, _w = verify_clip.check(sys.argv[1])
    print('clipping: %d pairs on %d maps and rooms%s' % (len(cbad), cnum.pop('maps'), ''.join('; %s %d' % kv for kv in sorted(cnum.items()))))
    for b_ in cbad:
        print('  ERROR: %s %s: %s %s / %s %s, %d px' % (b_[0], b_[1], b_[2], b_[4], b_[3], b_[5], b_[6]))
    bad += cbad
else:
    print('  note: no object sheets beside world.json, figure cells and clipping not checked')
print('OK' if not bad else '%d errors' % len(bad))
sys.exit(1 if bad else 0)
