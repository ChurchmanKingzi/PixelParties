# -*- coding: utf-8 -*-
"""Every place where the game stands a figure must show that a figure stands there.

    python3 verify_figures.py <world.json> [--list] [--json <file>]

A figure may be partly hidden, never wholly. Measured on the built world (world.json and the afternoon sheets obj_<group>.png
beside it), the way engine.js draws: a figure stands on the middle of its cell (x*16+8, y*16+12 is its foot line) and every
standing sprite whose front line lies below that foot line is painted over it (frontY: the sprite's lowest row, the slanted
front of a house m[9]/m[10], the front ellipse of the arena's drum; indoors a piece whose footprint lies BESIDE the figure
in its own rows is painted before it - engine.js `beside`). Flat sprites lie under every figure. The dithered shadow a sprite
casts does not hide anything and is left out.

The figure: the charsets are 14-22 wide and 21-39 tall. Measured are three bodies over the foot line, 14 wide: the smallest
(21 tall), a middle one (30) and the tallest (39) - a place has to show whoever the story stands there. Rules, per figure
cell and for every one of the three:
  * at least SEEN of the body shows,
  * the WHOLE head shows, face and all: the top FACE rows of the figure, over the full width of the head (the box without
    its two outer columns), with no solid pixel painted over them - of the smallest figure as of the tallest. A tuft of
    hair over a hedge, a counter or a rack is no figure one can make out (the game designer: "it may be partly hidden,
    never wholly" - and a place has to show THAT somebody stands there),
  * the dithered shadow of a thing painted over the figure counts as half hiding it, pixel by pixel (SHADE): a figure in
    the shade of a house shows, a head in the shade AND behind a branch may not,
  * a seat on the figure's own cell (a chair, a stool, a bench) does not hide it: the game paints the figure over the
    seat of its cell (engine.js onSeat), so that somebody sitting shows before the stool, not behind it,
  * the cell can be stood on (not closed, not under a pixel rect) and can be walked to (from the map's exits; in a room
    from where one comes in).

Figure cells: data/keep_cells.json (cells the scenes name on outdoor maps), data/room_cells.json (the same in rooms), the
named spots of every map and room (benches, rims, tables: one stands there to look or to talk).
A cell that IS the thing a place is known by (the notice board, the fire ring, the barber chair) is listed in AT_THING: the
game stands the figure beside it (engine.js placeList: the nearest free cell), so one of the four cells around it has to
pass instead. A cell no scene names any more is taken out of keep_cells.json, not excused here.

verify_world.py and build.py run check(); a violation fails the build."""
import sys, os, json, base64
import numpy as np
from PIL import Image

T = 16
FW, FH, UP = 14, 39, 12          # the box measured: 14 wide, as tall as the tallest charset (39) over the foot line; UP: head rows of that one
SHAPES = ((21, 9), (30, 11), (39, 12))   # (height, head rows) of the figures measured: the smallest charset, a middle one, the tallest
SHADE = 0.5                      # what a pixel of cast shadow hides of the figure under it
SEEN, HEAD = 0.40, 0.60          # share of the body, of the head (in shade), that has to show - for EVERY one of the shapes
FACE = 12                        # the top rows of every figure that show whole: the head with its face
SHADOW = (26, 22, 38)
DRUM = (196, 316, 188, 64)       # engine.js DRUM: the arena's drum (top offset, rx, ry, wall)
AT_THING = {                     # (map, x, y): the thing standing on that cell
    ('campus_west', 40, 44): 'notice board', ('commons', 46, 33): 'fire ring', ('town_north__4', 10, 5): 'barber chair',
}


def shares(g, face=True):
    """g: what is painted over the box (FH x FW, True = hidden) -> (largest share of a body hidden, largest share of a head
    hidden) over the SHAPES. The head is what one knows a figure by."""
    a = u = 0.0
    for h, hd in SHAPES:
        b = g[FH - h:]
        a, u = max(a, float(b.mean())), max(u, float(b[:hd, 2:FW - 2].mean()))
        if face and (b[:FACE, 2:FW - 2] >= 1).any():                  # a solid pixel over the head of this figure: the face does not show whole
            u = max(u, 0.5 + 0.5 * float((b[:FACE, 2:FW - 2] >= 1).mean()))
    return a, u


def veil(solid, paint):
    """What hides the figure, per pixel: 1 under a solid pixel, SHADE under a pixel of dithered shadow (one sees through it)."""
    return solid + SHADE * (paint & ~solid)


# Cells that fail and can only be mended by moving the cell itself in the scene that names it (a house or a landmark stands
# before it). They are printed as OPEN, not as errors, so that the build stays usable; every entry is a debt, not an excuse.
OPEN = {}
SEATS = __import__('re').compile(r'chair|stool|bench|pew|ywing|yclub|ybean|xbean|sofa|couch|deckchair')
HERE = os.path.dirname(os.path.abspath(__file__))


def _load(wj):
    W = json.load(open(wj, encoding='utf-8'))
    d = os.path.dirname(os.path.abspath(wj))
    sheets = {}

    def alpha(i):
        m = W['ometa'][i]
        s = m[11] if 'sheets' in W else 'objects'           # straight out of export.py: the one atlas, before sheets.py cuts it
        if s not in sheets:
            sheets[s] = np.array(Image.open(os.path.join(d, 'obj_%s.png' % W['sheets'][s]['id'] if 'sheets' in W else 'objects.png')).convert('RGBA'))
        a = sheets[s][m[1]:m[1] + m[3], m[0]:m[0] + m[2]]
        op = a[:, :, 3] > 0
        full[i] = op                                         # all that is painted, the dithered shadow too (hidden())
        sh = op & (a[:, :, 0] == SHADOW[0]) & (a[:, :, 1] == SHADOW[1]) & (a[:, :, 2] == SHADOW[2])
        p = np.pad(op, 1)
        nb = p[1:-1, :-2] | p[1:-1, 2:] | p[:-2, 1:-1] | p[2:, 1:-1]
        return op & ~(sh & ~nb)
    def rgba(i):
        m = W['ometa'][i]
        W['_alpha'](i)
        return sheets[m[11] if 'sheets' in W else 'objects'][m[1]:m[1] + m[3], m[0]:m[0] + m[2]]
    W['_rgba'] = rgba                                        # the sprite's picture (verify_clip.py: the glass of a house's windows)
    cache, full = {}, {}
    W['_alpha'] = lambda i: cache[i] if i in cache else cache.setdefault(i, alpha(i))   # the solid sprite (verify_clip.py)
    W['_paint'] = lambda i: (W['_alpha'](i), full[i])[1]
    return W


def _closed(M):
    b = base64.b64decode(M['block'])
    t = base64.b64decode(M['terr'])
    w, h = M['w'], M['h']
    R = M.get('rects') or []
    hit = lambda x, y: any(x * 16 + 11 >= r[0] and x * 16 + 5 < r[0] + r[2] and y * 16 + 12 >= r[1] and y * 16 + 8 < r[1] + r[3] for r in R)
    land = 0 if M.get('inside') else 2
    return [[bool(b[y * w + x]) or t[y * w + x] < land or (bool(R) and hit(x, y)) for x in range(w)] for y in range(h)]


def _flood(B, starts):
    h, w = len(B), len(B[0])
    seen = set(s for s in starts if 0 <= s[0] < w and 0 <= s[1] < h and not B[s[1]][s[0]])
    q = list(seen)
    while q:
        x, y = q.pop()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not B[ny][nx] and (nx, ny) not in seen:
                seen.add((nx, ny))
                q.append((nx, ny))
    return seen


def hidden(W, M, objs, cx, cy, names=None, face=True):
    """-> (share of the body hidden, share of the upper part hidden, [names of what hides it, biggest first], seated)"""
    OM, al = W['ometa'], W['_paint']
    inside = bool(M.get('inside'))
    wx, wy = cx * T + 8, cy * T + 12
    bx, by = wx - FW // 2, wy - FH + 1
    g = np.zeros((FH, FW), dtype=bool)                       # painted over the figure, shadows too
    gs = np.zeros((FH, FW), dtype=bool)                      # ... by solid pixels
    who = []
    seated = False
    for o in objs:
        m = OM[o[0]]
        if m[6]:
            continue
        if m[4] <= 2 and m[5] <= 1 and (o[2] - 1) // T == cy and o[1] // T - ((max(1, m[4]) - 1) >> 1) <= cx < o[1] // T - ((max(1, m[4]) - 1) >> 1) + max(1, m[4]) and SEATS.search(W['names'][o[0]]):
            seated = True                                    # a seat on the figure's own cell: the game paints the figure over it (engine.js onSeat)
            continue
        ox, oy = o[1] - m[8], o[2] - m[3]
        if ox >= bx + FW or ox + m[2] <= bx or oy >= by + FH or oy + m[3] <= by:
            continue
        n = W['names'][o[0]]
        if n == 'lamp_glow':
            continue
        if n in ('arena', 'arena_live', 'arena_crowd'):
            u = (wx - o[1]) / float(DRUM[1])
            front = -1e9 if abs(u) >= 1 else o[2] - m[3] + DRUM[0] + DRUM[3] + DRUM[2] * (1 - u * u) ** 0.5
        elif m[9] is None:
            front = o[2]
            if inside:                                       # engine.js beside(): next to a piece, in a row of its footprint
                fw, fd = max(1, m[4]), max(1, m[5])
                xl, row = o[1] // T - ((fw - 1) >> 1), (o[2] - 1) // T
                if row - fd < cy <= row and (cx < xl or cx >= xl + fw):
                    continue
        else:
            front = o[2] - min(m[10], abs(wx - (o[1] + m[9])))
        if not front > wy:
            continue
        a = al(o[0])
        ix0, iy0, ix1, iy1 = max(bx, ox), max(by, oy), min(bx + FW, ox + m[2]), min(by + FH, oy + m[3])
        part = a[iy0 - oy:iy1 - oy, ix0 - ox:ix1 - ox]
        if part.any():
            new = part & ~g[iy0 - by:iy1 - by, ix0 - bx:ix1 - bx]
            who.append((int(new.sum()), n))
            g[iy0 - by:iy1 - by, ix0 - bx:ix1 - bx] |= part
            gs[iy0 - by:iy1 - by, ix0 - bx:ix1 - bx] |= W['_alpha'](o[0])[iy0 - oy:iy1 - oy, ix0 - ox:ix1 - ox]
    who.sort(reverse=True)
    a, u = shares(veil(gs, g), face)
    return a, u, [n for k, n in who if k], seated


_FINDS = None


def find_cells():
    """Cells where a thing lies to be found, not a figure (the FINDS table of academy/src/48-finds.js: "map", x, y) and that
    no other script names: what lies on the ground has no head - the rule of the whole head (FACE) does not hold there,
    the rest does. Only the triples are read, by pattern."""
    global _FINDS
    if _FINDS is None:
        import re, glob
        src = os.path.join(HERE, '..', '..', 'src')
        pat = re.compile(r'"([a-z_0-9]+)", ?(\d+), ?(\d+)\b')
        seen = {}
        for f in sorted(glob.glob(os.path.join(src, '**', '*.js'), recursive=True)):
            try:
                txt = open(f, encoding='utf-8').read()
            except IOError:
                continue
            for m in pat.finditer(txt):
                seen.setdefault((m.group(1), int(m.group(2)), int(m.group(3))), set()).add(os.path.basename(f))
        _FINDS = set(c for c, fs in seen.items() if fs == {'48-finds.js'})
    return _FINDS


def passes(a, u, seated=False):
    return 1 - a >= SEEN and 1 - u >= HEAD


def figure_cells(W, keep, rooms):
    """map id -> {(x, y): kind}"""
    out = {}
    for k, M in W['maps'].items():
        cs = {}
        for c in (rooms if M.get('inside') else keep).get(k, ()):
            cs[(c[0], c[1])] = 'cell'
        for s in M.get('spots') or ():
            cs.setdefault((s['x'], s['y']), 'spot ' + str(s.get('id', '')))
        for d in M.get('doors') or ():                         # the cell before a door: whoever comes out of the house stands there
            if not M.get('inside') and d[4] == -1:              # (a door in the side of a house: one stands beside its wall, half behind it)
                cs.setdefault((d[0], d[1]), 'door')
        cs = {c: v for c, v in cs.items() if 0 <= c[0] < M['w'] and 0 <= c[1] < M['h']}
        if cs:
            out[k] = cs
    return out


def check(wj, keep=None, rooms=None):
    """-> (violations [(map, x, y, kind, text)], numbers {..})"""
    W = _load(wj)
    data = os.path.join(HERE, 'data')
    keep = json.load(open(os.path.join(data, 'keep_cells.json'), encoding='utf-8')) if keep is None else keep
    rooms = json.load(open(os.path.join(data, 'room_cells.json'), encoding='utf-8')) if rooms is None else rooms
    bad = []
    num = dict(cells=0, maps=0, hidden=0, head=0, closed=0, unreachable=0, seated=0, worst=0.0)
    for k, cs in sorted(figure_cells(W, keep, rooms).items()):
        M = W['maps'][k]
        num['maps'] += 1
        B = _closed(M)
        w, h = M['w'], M['h']
        if M.get('inside'):
            sp = M.get('spawn') or [w // 2, h - 2]
            R = _flood(B, [tuple(sp)] + [(x, h - 1) for x in range(w)] + [(d[0], d[1]) for d in M.get('doors') or ()])
        else:
            R = _flood(B, [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)] + [(d[0], d[1]) for d in M.get('doors') or ()])
        looks = [('', M['objs'])]
        for f, st in (M.get('states') or {}).items():           # the map as a flag of the story changes it (map-states.js)
            drop = set(tuple(o) for o in st['drop'])
            looks.append((' [state %s]' % f, [o for o in M['objs'] if tuple(o) not in drop] + [list(o) for o in st['add']]))
        for (x, y), kind in sorted(cs.items()):
            num['cells'] += 1
            at = [(x, y)]
            if (k, x, y) in AT_THING:                           # the thing itself: the figure stands on a cell beside it
                at = [c for c in ((x, y + 1), (x - 1, y), (x + 1, y), (x, y - 1)) if c in R]
                at = [c for c in at if all(passes(*hidden(W, M, objs, *c)[:2]) for tag, objs in looks)][:1]
                if not at:
                    num['closed'] += 1
                    bad.append((k, x, y, kind, 'no open cell in view beside the %s' % AT_THING[(k, x, y)]))
                continue
            if B[y][x]:
                num['closed'] += 1
                bad.append((k, x, y, kind, 'closed: nobody can stand there'))
            elif (x, y) not in R:
                num['unreachable'] += 1
                bad.append((k, x, y, kind, 'cannot be walked to'))
            for tag, objs in looks:
                a, u, who, seated = hidden(W, M, objs, x, y, face=(k, x, y) not in find_cells())
                num['worst'] = max(num['worst'], a)
                num['seated'] += 1 if seated and not tag else 0
                if 1 - a < SEEN:
                    num['hidden'] += 1
                    bad.append((k, x, y, kind, '%d%% of the figure shows%s (behind %s)' % (round(100 * (1 - a)), tag, ', '.join(who[:3]))))
                    break
                if 1 - u < HEAD:
                    num['head'] += 1
                    bad.append((k, x, y, kind, 'head hidden, %d%% of it shows%s (behind %s)' % (round(100 * (1 - u)), tag, ', '.join(who[:3]))))
                    break
    num['open'] = sum(1 for b in bad if (b[0], b[1], b[2]) in OPEN)
    OPENED[:] = [b for b in bad if (b[0], b[1], b[2]) in OPEN]
    return [b for b in bad if (b[0], b[1], b[2]) not in OPEN], num


OPENED = []


if __name__ == '__main__':
    bad, num = check(sys.argv[1])
    if '--json' in sys.argv:
        json.dump([list(b) for b in bad], open(sys.argv[sys.argv.index('--json') + 1], 'w', encoding='utf-8'))
    print('figure cells: %(cells)d on %(maps)d maps and rooms; too hidden %(hidden)d, head hidden %(head)d, closed %(closed)d, unreachable %(unreachable)d (seated: %(seated)d, beside their thing: %(at)d, OPEN: %(open)d)' % dict(num, at=len(AT_THING)))
    for b in OPENED:
        print('  OPEN: %s (%d,%d) %s: %s' % b)
    for b in bad:
        print('  ERROR: %s (%d,%d) %s: %s' % b)
    sys.exit(1 if bad else 0)
