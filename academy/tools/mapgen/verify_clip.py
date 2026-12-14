# -*- coding: utf-8 -*-
"""No two things on a map or in a room stand in each other.

    python3 verify_clip.py <world.json> [--list] [--json <file>]

Measured on the built world (world.json and the afternoon sheets beside it), by the pixel and in the order engine.js
paints: by the cell row of the base line, within a row as listed; a thing before a slanted house front is painted with
the house (engine.js `late`). Flat sprites (rugs, paving, pools of light) lie under everything and are no party here; the
dithered shadow a sprite casts is no part of it.

What a thing is made of, for this check:
  body   every solid pixel of the sprite.
  base   what stands on the ground: the solid pixels of the lowest D rows (D = the depth of its footprint in cells x 16,
         at least one cell), in the columns its foot takes (the lowest rows of the sprite, so the pole and plate of a
         parasol, the trunk of a tree, the legs and box of a piece of furniture - not a crown or a canopy overhead).
         A building: per column, the lowest D rows (its front may run slanted).
  upright  a thing that shows a front face one can stand another thing against: a building, a fence, wall or hedge, and
         every sprite that rises UP rows above its own base (a tree, a lamp, a wardrobe, a shelf). Everything else is LOW:
         one sees it from above (a bed, a table, a chest, a bench, a basin), its whole body is ground it takes.

Rules, for a thing R and a thing F painted after it (F stands before or beside R):
  in     the bases of the two share pixels; two houses: their plans (footprint cells) share a cell; a thing and a house:
         the thing stands inside the plan behind the front line and shows.
  touch  the bases of the two lie side by side with less than GAP pixels of ground between them.
  on     R is low and the lower body of F (its base and the OVER rows above it; all of F if F is low too) lies over the body of R: the chest in
         the foot of the bed, the back of a chair over a bed's footboard, a lamp post across the bench behind it.
  foot   R is low and the base of F ends on the body of R with less than GAP pixels of ground between them.
  hide   F is a tree and covers a quarter or more of a made thing behind it that a place is known by (a lamp, a stall, a
         sign, a parasol, a fountain, a bench ...): a tree does not grow before a stall or over a lamp. Cloth (a parasol,
         a stall, a flag): CANOPY pixels under the tree are enough. A post (lamp,
         flagpole, signpost): CROWN pixels of it under a tree are enough, and it does not stand before a tree with
         two fifths of itself either (a fifth where it stands right before the trunk).
  cross  F is a post (a lamp, a flagpole, a signpost) and stands across cloth behind it (a parasol, a stall's awning, a banner);
         a post and a parasol keep CLEAR pixels of air between their pictures, whichever stands in front.
  before R is upright furniture (a stove, a wardrobe, a shelf, a machine) or a parasol (FOOTED pixels of its foot) and F, standing on a line before it, hides BEFORE of its base.
  pond   outdoors: a cell of an inland pond lies under the picture of a house or on a cell next to it.
  front  F and R are buildings and F hides FRONT pixels or more of the lowest FACE rows of R (a roof before a door).
  edge   F is a building and covers between a fifth and all of a small low thing behind it (a crate under a gable).
  door   a thing stands with its picture over a door, or on the cell one steps out of it.
  wall   in a room: the base of a thing reaches into the wall beside it.
Allowed: whatever F shows overhead (above its lower body) may lie over R (a crown, a canopy, a lamp's head, a tall
cupboard a cell further to the front), and F may stand against an upright R, its base ending on the base line of R (a
barrel against a house, a chair before a shelf).

ENSEMBLE lists the sets that belong together and may touch (each with its reason); nothing else is excused.

check() -> (violations, numbers). verify_world.py and build.py run it; a violation fails the build."""
import sys, os, json, re, base64
import numpy as np
import verify_figures as vf

T = 16
GAP = 1                          # pixels of ground that must show between two bases
UP = 24                          # rows a sprite must rise above its base to count as upright
FOOT = 4                         # the lowest rows of a sprite: the columns they take are the foot
OVER = 12                        # rows above its base in which a thing is still body, not overhead
EDGE = (0.20, 0.98)
HIDE = 0.25                      # share of a lamp, stall, sign ... a tree before it may cover
CROWN, BEFORE, FOOTED, CLEAR = 4, 0.15, 6, 3   # (FOOTED: pixels of a parasol's foot a table may hide; CLEAR: pixels of air between a post and cloth)
# CROWN, BEFORE:     # a tree over so many pixels of a post; a thing hiding this share of the base of an upright one behind it
CANOPY = 40                   # a tree over so many pixels of a parasol, a stall or a flag behind it
POND = 220                    # an inland pond: so many cells of water at most, none on the rim of the map
FACE, FRONT = 40, 300        # a house in front of another: so many pixels of the rear one's lowest FACE rows hidden
HERE = os.path.dirname(os.path.abspath(__file__))

BUILD = ('b_', 'house', 'bungalow', 'tw_', 'dome', 'trial_dome', 'tower', 'arena', 'lighthouse', 'greenhouse', 'clock_tower', 'works', 'spectral', 'chapel', 'observatory',
         'windmill', 'watchtower', 'o4_', 'c4_', 'm4_', 't4_', 's4_', 'f4_', 'h4_', 'sb_', 'q4_', 'y4_')
NOBUILD = re.compile(r'^house_plant')
WALLS = re.compile(r'^(fence|chainfence|hedge|rim_|ter_|ruin_wall|wall|lowwall|rail|pool_|site_)')
RELIEF = re.compile(r'^(ter_|rim_bank|rim_scree|rim_reedbelt)')      # steps in the ground: a thing may stand right at their edge
PLANT = re.compile(r'^(tree|jtree|dtree|bigtree|palm|pine|fruit|banana|p4_lime|p4_cypress|p4_lemon|bush|fern|flowers_|tallgrass|junglegrass|mushrooms|tuft|reeds|lily)')
STONE = re.compile(r'^(rock|boulder|basalt|lava_rock|shard|stump|log|spring)')
HUNG = re.compile(r'^(hang_|i_hang|i_win|win_|lamp_glow)')            # on the wall, not on the floor: no party
LOW = re.compile(r'bed|cot$|cradle|sofa|i_yarm|i_ywing|i_yclub|i_yrocker|armchair|tub|pooltable|i_stairs|i_dais|i_stage|i_tier|piano|bench|deckchair|towel_|boat|sarc|grave|tomb')   # seen from above whatever their height
ROWSEAT = re.compile(r'chair|stool|pew|bench|i_seats|schooldesk')
SEAT = re.compile(r'chair|stool|pew|bench|i_seats|i_yarm|i_ywing|i_yclub|i_yrocker|bean|sofa|salon_seat')
TABLE = re.compile(r'table|round|ylong|ycloth|desk|duel|teacher|counter|piano|organ|kcount|kitchen|workbench|sewing|loom|i_bar|chess|coffee|salon_station|altar|lectern|typing|i_ytub')
STACK = re.compile(r'^(i_x(crate|barrel|sack|basket|bucket|waterbarrel)|i_keg|i_sacks|i_coil|crate|barrel|stack|hay|woodpile|planks|p4_fishcrates|p4_drums|p4_timber|p4_buoys|p4_nets|ship_(bag|box|trunk))')
UNIT = re.compile(r'i_ystove|i_ysink|i_ykcount|i_yfridge|i_yicebox|i_kitchen|i_xkcount|i_xrange|i_cupboard|i_xpantry|i_sink|i_cooler')
BED = re.compile(r'bed|cot$')
MARK = re.compile(r'^(lamp|st_gaslamp|stall_|sign|notice|parasol_|flag|c5_|k5_|fount|well|fountain|statue|bench|scope|duel_|p4_kiosk|tent|shrine|milestone|torch|obelisk)')   # what a tree must not grow over
POST = re.compile(r'^(lamp|st_gaslamp|flagpole|signpost|torch)')
CLOTH = re.compile(r'^(parasol_|stall_|c5_flag|c5_banner|flag|tent|p4_kiosk)')
ONTOP = re.compile(r'^i_(stage|dais|tier)')
SICKBED = re.compile(r'i_y?hbed')
BEDSIDE = re.compile(r'i_yside|i_nightstand|i_xlampt|i_xlantern')

# The sets that belong together and may stand against each other. Nothing else is excused.
#   who                      what is excused                       why
ENSEMBLE = (
    ('seat + table',         'everything',                         'a chair, stool or bench is pushed up to (and under) the table, desk or counter it belongs to'),
    ('seats of one row',     'everything, on one base line or in one column', 'chairs, stools and pews of one row stand shoulder to shoulder (along a long table: one behind the other)'),
    ('seats in file',        'everything, in one column',          'identical seats one behind the other are the rows of a lounge or a hall (the ferry lounge)'),
    ('tables set together',  'everything',                         'plain tables pushed together make one long or U-shaped conference table'),
    ('stack',                'everything',                         'crates, barrels, sacks, baskets, nets and buoys are piled against and on each other'),
    ('kitchen units',        'everything, on one base line',       'stove, sink, counter, fridge and cupboard form one fitted run'),
    ('wall run',             'touch; one shared column of outline', 'upright furniture on one base line (shelves, cupboards, lockers) forms a wall of furniture'),
    ('bed + bedside',        'touch; one shared column of outline', 'the nightstand or bedside lamp stands against its bed'),
    ('stage',                'everything',                         'a stage, a dais and the tiers of a lecture hall are floors: things and seats stand ON them'),
    ('sickbed',              'everything',                         'the drip stand and the folding screen stand at the sickbed they belong to'),
    ('duel table',           'everything',                         'the table, its stone stools, its players and its onlookers are one sprite set'),
    ('fountain',             'everything',                         'the big fountain is cut into slices that are painted in depth order'),
    ('gull',                 'everything',                         'a gull sits on the thing it has landed on'),
    ('ferry deck',           'everything',                         'the deck fittings of the ferry are one hand-laid picture (ship_art.py)'),
    ('fence, wall, hedge',   'everything',                         'the segments of a fence, wall, hedge, bank or pool rim form one run; a house may close it'),
    ('wild growth',          'everything',                         'plants and stones grow and lie in thickets and fields, and up to fences, walls and banks'),
    ('relief',               'all but `in`',                       'a terrace edge or bank is a step in the ground: things stand right at it'),
)
WHY = {e[0]: e[2] for e in ENSEMBLE}


def allowed(r, f, kind, cols, same, line=False):
    """r, f: sprite records; kind/cols: what pair() found; same: on one base line -> name of the ensemble that excuses it, or None"""
    a, b = r['n'], f['n']
    both = lambda rx: bool(rx.search(a) and rx.search(b))
    one = lambda rx, ry: bool((rx.search(a) and ry.search(b)) or (rx.search(b) and ry.search(a)))
    na, nb = bool(PLANT.search(a) or STONE.search(a)), bool(PLANT.search(b) or STONE.search(b))
    if a.startswith('duel_') and b.startswith('duel_'):
        return 'duel table'
    if a.startswith('fount_') and b.startswith('fount_'):
        return 'fountain'
    if a.startswith('gull') or b.startswith('gull'):
        return 'gull'
    if a.startswith('ship_') and b.startswith('ship_'):
        return 'ferry deck'
    if (r['wallish'] and (f['wallish'] or f['build'])) or (f['wallish'] and r['build']):
        return 'fence, wall, hedge'
    if (na and nb) or (na and f['wallish']) or (nb and r['wallish']):
        return 'wild growth'
    if kind != 'in' and (RELIEF.search(a) or RELIEF.search(b)):
        return 'relief'
    if one(SEAT, TABLE) and not both(SEAT):
        return 'seat + table'
    if (same or line) and both(ROWSEAT):
        return 'seats of one row'
    if line and a == b and SEAT.search(a):
        return 'seats in file'
    if a.startswith('i_ytable') and b.startswith('i_ytable'):
        return 'tables set together'
    if both(STACK):
        return 'stack'
    if ONTOP.search(a) or ONTOP.search(b):
        return 'stage'
    if one(SICKBED, re.compile(r'i_iv|i_screen')):
        return 'sickbed'
    if same and both(UNIT):
        return 'kitchen units'
    light = kind in ('touch', 'foot') or cols <= 1
    if light and same and r['up'] and f['up'] and a.startswith('i_') and b.startswith('i_') and not r['plant'] and not f['plant']:
        return 'wall run'
    if light and one(BED, BEDSIDE):
        return 'bed + bedside'
    return None


class Sprites:
    """name or index -> what the check needs of a sprite. meta(key) -> ometa row, alpha(key) -> solid pixels, name(key)."""
    def __init__(s, meta, alpha, name):
        s.meta, s.alpha, s.name, s.c = meta, alpha, name, {}

    def __call__(s, i):
        if i not in s.c:
            m, n = s.meta(i), s.name(i)
            S = None if m[6] or HUNG.search(n) else s.alpha(i)
            ys = S.nonzero()[0] if S is not None else ()
            if not len(ys):
                s.c[i] = None
                return None
            top, bot = int(ys.min()), int(ys.max())
            D = min(bot - top + 1, max(1, m[5]) * T)
            build = (bool(m[7]) or m[9] is not None or n.startswith(BUILD)) and not NOBUILD.search(n)
            G = np.zeros_like(S)
            cols = S[max(top, bot - FOOT + 1):bot + 1].any(axis=0).nonzero()[0]
            c0, c1 = max(0, int(cols.min()) - 1), min(S.shape[1], int(cols.max()) + 2)
            G[bot - D + 1:bot + 1, c0:c1] = S[bot - D + 1:bot + 1, c0:c1]
            Lw = G.copy()                                     # the lower body: the base and OVER rows of the sprite above it
            Lw[max(0, bot - D + 1 - OVER):bot - D + 1] = S[max(0, bot - D + 1 - OVER):bot - D + 1]
            wallish = bool(WALLS.search(n))
            up = not LOW.search(n) and (build or wallish or (bot - top + 1) >= D + UP)
            xs = S.any(axis=0).nonzero()[0]
            s.c[i] = dict(S=S, G=G, L=Lw, up=up, build=build, n=n, m=m, area=int(S.sum()), plant=bool(PLANT.search(n)), wallish=wallish, bot=bot, x0=int(xs.min()), x1=int(xs.max()))
        return s.c[i]


def world_sprites(W):
    return Sprites(lambda i: W['ometa'][i], W['_alpha'], lambda i: W['names'][i])


_ATLAS = {}


def atlas_sprites(sheet, SM):
    """The sprites straight from the object atlas export.py builds, by name (for the generators: rooms.Room.unclip, w11_clip)."""
    im = getattr(sheet, 'im', sheet)
    if id(im) not in _ATLAS:
        _ATLAS.clear()
        _ATLAS[id(im)] = (np.array(im.convert('RGBA')), {})
    A, done = _ATLAS[id(im)]

    def alpha(n):
        m = SM[n]
        a = A[m[1]:m[1] + m[3], m[0]:m[0] + m[2]]
        op = a[:, :, 3] > 0
        sh = op & (a[:, :, 0] == vf.SHADOW[0]) & (a[:, :, 1] == vf.SHADOW[1]) & (a[:, :, 2] == vf.SHADOW[2])
        p = np.pad(op, 1)
        nb = p[1:-1, :-2] | p[1:-1, 2:] | p[:-2, 1:-1] | p[2:, 1:-1]
        return op & ~(sh & ~nb)
    sp = Sprites(lambda n: SM[n], alpha, lambda n: n)
    sp.c = done                                              # one record per name for the whole run
    return sp


def order(OM, name, h, objs):
    """The standing things in the order engine.js paints them. OM(key) -> ometa row."""
    rowof = lambda o: min(h, max(0, (o[2] - 1) // T))
    walls = [b for b in objs if OM(b[0])[9] is not None]
    rows = {}
    late = []
    for o in objs:
        mo = OM(o[0])
        if mo[6] or name(o[0]) == 'lamp_glow':
            continue
        r = rowof(o)
        if mo[9] is None:
            for b in walls:
                mb = OM(b[0])
                bx = b[1] - mb[8]
                if rowof(b) <= r or o[1] - mo[8] >= bx + mb[2] or o[1] - mo[8] + mo[2] <= bx or o[2] <= b[2] - mb[3]:
                    continue
                if o[2] > b[2] - min(mb[10], abs(o[1] - (b[1] + mb[9]))):
                    r = rowof(b)
            if r != rowof(o):
                late.append((r, o))
                continue
        rows.setdefault(r, []).append(o)
    for r, o in late:
        rows.setdefault(r, []).append(o)
    return [o for r in sorted(rows) for o in rows[r]]


def _cut(a, ax, ay, b, bx, by, dx=0, dy=0):
    """The two masks where a (at ax+dx, ay+dy) and b (at bx, by) meet -> (part of a, part of b) or None."""
    ax, ay = ax + dx, ay + dy
    x0, y0, x1, y1 = max(ax, bx), max(ay, by), min(ax + a.shape[1], bx + b.shape[1]), min(ay + a.shape[0], by + b.shape[0])
    if x1 <= x0 or y1 <= y0:
        return None
    return a[y0 - ay:y1 - ay, x0 - ax:x1 - ax], b[y0 - by:y1 - by, x0 - bx:x1 - bx]


def _and(a, ax, ay, b, bx, by, dx=0, dy=0):
    """-> (pixels, columns) the two masks share"""
    c = _cut(a, ax, ay, b, bx, by, dx, dy)
    if c is None:
        return 0, 0
    g = c[0] & c[1]
    n = int(g.sum())
    return (n, int(g.any(axis=0).sum())) if n else (0, 0)


def _plan(b, B):
    """Cells of a building's footprint -> (x0, y0, x1, y1), cells inclusive"""
    m = b['m']
    x0 = (B[1] - 8 * m[4]) // T
    y1 = (B[2] - 1) // T
    return x0, y1 - m[5] + 1, x0 + m[4] - 1, y1


def pair(SP, R, F, gap=GAP):
    """R painted first, F after it -> (kind, pixels, columns) or None. Ensembles are not looked at here."""
    r, f = SP(R[0]), SP(F[0])
    if r is None or f is None:
        return None
    rx, ry = R[1] - r['m'][8], R[2] - r['m'][3]
    fx, fy = F[1] - f['m'][8], F[2] - f['m'][3]
    if fx >= rx + r['S'].shape[1] + gap or fx + f['S'].shape[1] + gap <= rx or fy >= ry + r['S'].shape[0] + gap or fy + f['S'].shape[0] + gap <= ry:
        return None
    if r['build'] and f['build']:                              # two houses: their plans share no cell (wall to wall is a row of houses)
        a, b = _plan(r, R), _plan(f, F)
        w, h = min(a[2], b[2]) - max(a[0], b[0]) + 1, min(a[3], b[3]) - max(a[1], b[1]) + 1
        if w > 0 and h > 0:
            return ('in', w * h * T * T, w * T)
        face = r['S'].copy()                                   # the face of the house behind: its lowest FACE rows (doors, windows)
        face[:max(0, r['bot'] - FACE)] = False
        n = _and(f['S'], fx, fy, face, rx, ry)
        return ('front',) + n if n[0] >= FRONT else None
    if r['plant'] != f['plant'] and (f if f['plant'] else r)['up']:   # a tree and a made thing
        t, o, tx, ty, ox, oy = (f, r, fx, fy, rx, ry) if f['plant'] else (r, f, rx, ry, fx, fy)
        if t is f and not o['build'] and not o['wallish'] and not STONE.search(o['n']) and MARK.search(o['n']):
            n = _and(f['S'], fx, fy, r['S'], rx, ry)
            if n[0] >= (CANOPY if CLOTH.search(o['n']) else HIDE * r['area']):
                return ('hide',) + n
    if r['plant'] != f['plant'] and (f if f['plant'] else r)['up'] and POST.search((r if f['plant'] else f)['n']):   # a lamp in a crown
        n = _and(f['S'], fx, fy, r['S'], rx, ry)
        if n[0] >= (CROWN if f['plant'] else (0.2 if abs(F[1] - R[1]) <= 20 else 0.4) * f['area']):   # (right before the trunk: a fifth)
            return ('hide',) + n
    if POST.search(f['n']) and CLOTH.search(r['n']):
        n = _and(f['S'], fx, fy, r['S'], rx, ry)
        if n[0] >= 12:
            return ('cross',) + n
    if (POST.search(f['n']) and r['n'].startswith('parasol_')) or (POST.search(r['n']) and f['n'].startswith('parasol_')):   # a lamp at the rim of a parasol
        for d in range(-CLEAR, CLEAR + 1):
            n = _and(f['S'], fx, fy, r['S'], rx, ry, d, 0)
            if n[0]:
                return ('cross',) + n
    if r['build'] != f['build']:                               # a thing and a house: by the plan of the house and its front line
        (b, B, bx, by), (t, Tt, tx, ty) = ((r, R, rx, ry), (f, F, fx, fy)) if r['build'] else ((f, F, fx, fy), (r, R, rx, ry))
        if t['wallish']:
            return None
        x0, y0, x1, y1 = _plan(b, B)
        ax, ay = Tt[1] // T, (Tt[2] - 1) // T
        if x0 <= ax <= x1 and y0 <= ay <= y1:
            mb = b['m']
            wall = B[2] if mb[9] is None else B[2] - min(mb[10], abs(Tt[1] - (B[1] + mb[9])))
            n = _and(t['S'], tx, ty, b['S'], bx, by)
            if Tt[2] <= wall and n[0] and t['area'] - n[0] >= 12:   # behind the front line, in the plan, and some of it shows
                return ('in',) + n
        if b is f and not t['up'] and not t['plant']:
            n = _and(f['S'], fx, fy, r['S'], rx, ry)
            if EDGE[0] * r['area'] <= n[0] < EDGE[1] * r['area']:
                return ('edge',) + n
        return None
    n = _and(f['G'], fx, fy, r['G'], rx, ry)
    if n[0]:
        return ('in',) + n
    if not r['up']:
        n = _and(f['L'], fx, fy, r['S'], rx, ry)
        if n[0]:
            return ('on',) + n
    if not r['up'] and not f['up'] and not r['plant'] and not f['plant']:   # two low things: the back of a chair over the foot of a bed
        n = _and(f['S'], fx, fy, r['S'], rx, ry)
        if n[0] >= 4:
            return ('on',) + n
    if r['up'] and r['n'].startswith(('i_', 'parasol_')) and not r['wallish'] and not r['plant'] and not f['plant'] and F[2] > R[2]:   # an armchair before the stove
        n = _and(f['S'], fx, fy, r['G'], rx, ry)
        if n[0] >= (FOOTED if r['n'].startswith('parasol_') else BEFORE * r['G'].sum()):
            return ('before',) + n
    if not f['up'] and R[2] == F[2]:                           # two low things on one base line: body against body
        n = _and(f['S'], fx, fy, r['G'], rx, ry)
        if n[0]:
            return ('on',) + n
    for d in range(1, gap + 1):
        a, b = _and(f['G'], fx, fy, r['G'], rx, ry, d, 0), _and(f['G'], fx, fy, r['G'], rx, ry, -d, 0)
        if a[0] + b[0]:
            return ('touch', a[0] + b[0], 0)
        if not r['up']:
            a, b, c = _and(f['G'], fx, fy, r['S'], rx, ry, d, 0), _and(f['G'], fx, fy, r['S'], rx, ry, -d, 0), _and(f['G'], fx, fy, r['S'], rx, ry, 0, -d)
            if a[0] + b[0] + c[0]:
                return ('foot', a[0] + b[0] + c[0], 0)
    return None


def clip(SP, R, F, gap=GAP):
    """pair() with the ensembles taken out -> (kind, pixels, columns) or None"""
    p = pair(SP, R, F, gap)
    if p is None or allowed(SP(R[0]), SP(F[0]), p[0], p[2], R[2] == F[2], abs(R[1] - F[1]) <= 1):
        return None
    return p


def near(SP, L, cellsize=64):
    """Pairs (i, j), i < j, of things in the painted list L whose pictures come within two pixels of each other."""
    grid = {}
    for idx, o in enumerate(L):
        sp = SP(o[0])
        if sp is None:
            continue
        m = sp['m']
        x0, y0 = o[1] - m[8], o[2] - m[3]
        for gy in range((y0 - 2) // cellsize, (y0 + m[3] + 2) // cellsize + 1):
            for gx in range((x0 - 2) // cellsize, (x0 + m[2] + 2) // cellsize + 1):
                grid.setdefault((gx, gy), []).append(idx)
    seen = set()
    for cell in grid.values():
        for a in range(len(cell)):
            for b in range(a + 1, len(cell)):
                if (cell[a], cell[b]) not in seen:
                    seen.add((cell[a], cell[b]))
                    yield cell[a], cell[b]


def in_wall(sp, o, Fl):
    """A piece in a room: columns of its body that lie over the wall to its left or right -> (columns, wall cell) or None.
    Fl: the floor cells. The floor it stands on is the run of floor cells of its base row."""
    m = sp['m']
    cy = (o[2] - 1) // T
    fw = max(1, m[4])
    c0 = (o[1] - 8 * fw) // T
    cells = [c for c in range(c0, c0 + fw) if (c, cy) in Fl] or [c for c in (c0 - 1, c0 + fw) if (c, cy) in Fl]   # pushed off its cells: the floor beside it
    if not cells:
        return None
    a, b = min(cells), max(cells)
    while (a - 1, cy) in Fl:
        a -= 1
    while (b + 1, cy) in Fl:
        b += 1
    x0 = o[1] - m[8]
    l, r = a * T - (x0 + sp['x0']), (x0 + sp['x1']) - ((b + 1) * T - 1)
    if l > 0 or r > 0:
        return (max(l, 0) + max(r, 0), (a - 1, cy) if l > 0 else (b + 1, cy))
    return None


def floor_cells(W, M):
    ids = set(v for k, v in W['decoIdx'].items() if k.startswith('f_'))
    d = base64.b64decode(M['deco'])
    w, h = M['w'], M['h']
    return set((x, y) for y in range(h) for x in range(w) if (d[2 * (y * w + x)] | d[2 * (y * w + x) + 1] << 8) in ids)


def ponds(terr, w, h):
    """terr[y][x] (water < 2) -> the cells of the inland ponds: water that does not reach the rim, POND cells at most"""
    seen, out = set(), set()
    for y0 in range(h):
        for x0 in range(w):
            if terr[y0][x0] >= 2 or (x0, y0) in seen:
                continue
            comp, todo, rim = [], [(x0, y0)], False
            seen.add((x0, y0))
            while todo:
                x, y = todo.pop()
                comp.append((x, y))
                rim = rim or min(x, y, w - 1 - x, h - 1 - y) == 0
                for c in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if 0 <= c[0] < w and 0 <= c[1] < h and c not in seen and terr[c[1]][c[0]] < 2:
                        seen.add(c); todo.append(c)
            if not rim and len(comp) <= POND:
                out.update(comp)
    return out


def house_cells(sp, o, w, h):
    """The cells the picture of a house lies on, and the cells next to them"""
    m = sp['m']
    x0, y0 = o[1] - m[8], o[2] - m[3]
    S = sp['S']
    out = set()
    for cy in range(max(0, y0 // T), min(h, (y0 + S.shape[0] - 1) // T + 1)):
        for cx in range(max(0, x0 // T), min(w, (x0 + S.shape[1] - 1) // T + 1)):
            if S[max(0, cy * T - y0):(cy + 1) * T - y0, max(0, cx * T - x0):(cx + 1) * T - x0].sum() >= 24:
                out.update((cx + dx, cy + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1))
    return out


def scan(W, SP, k, M, objs, tag=''):
    out = []
    N = W['names']
    L = order(lambda i: W['ometa'][i], lambda i: N[i], M['h'], objs)
    for i, j in near(SP, L):
        R, F = L[i], L[j]
        p = clip(SP, R, F)
        if p is not None:
            out.append((k + tag, p[0], N[R[0]], N[F[0]], (R[1] // T, (R[2] - 1) // T), (F[1] // T, (F[2] - 1) // T), p[1], (R[1], R[2]), (F[1], F[2])))
    # doors
    for d in M.get('doors') or ():
        x, y, dx, dy = d[0], d[1], d[3], d[4]
        px, py = (d[5], d[6]) if len(d) > 6 and d[5] is not None else (x * T + 8 + dx * 8, y * T + 8 + dy * 8)
        bx, by, bw, bh = px - 8, py - 24, 16, 28
        door = np.ones((bh, bw), dtype=bool)
        for o in L:
            sp = SP(o[0])
            if sp is None or sp['build'] or sp['wallish'] or sp['plant'] and sp['up']:
                continue
            m = sp['m']
            if o[2] < by + bh - 6:
                continue
            n = _and(sp['S'], o[1] - m[8], o[2] - m[3], door, bx, by)[0]
            if n >= 20 or (m[4] > 0 and (o[1] // T, (o[2] - 1) // T) == (x, y)):
                out.append((k + tag, 'door', 'door', N[o[0]], (x, y), (o[1] // T, (o[2] - 1) // T), n, (px, py), (o[1], o[2])))
    if not M.get('inside') and not tag:
        w, h = M['w'], M['h']
        t = M['terr']
        if isinstance(t, str):
            import base64
            b = base64.b64decode(t)
            t = [b[y * w:(y + 1) * w] for y in range(h)]
        P = ponds(t, w, h)
        for o in L if P else ():
            sp = SP(o[0])
            if sp is not None and sp['build'] and sp['m'][2] >= 48:
                c = sorted(house_cells(sp, o, w, h) & P)
                if c:
                    out.append((k, 'pond', 'pond', N[o[0]], c[0], (o[1] // T, (o[2] - 1) // T), len(c) * T * T, (c[0][0] * T + 8, c[0][1] * T + 16), (o[1], o[2])))
    if M.get('inside') and not M.get('ship'):
        Fl = floor_cells(W, M)
        for o in L if Fl else ():
            sp = SP(o[0])
            w = None if sp is None else in_wall(sp, o, Fl)
            if w:
                out.append((k + tag, 'wall', 'wall', N[o[0]], w[1], (o[1] // T, (o[2] - 1) // T), w[0], (w[1][0] * T + 8, w[1][1] * T + 16), (o[1], o[2])))
    return out


def check(wj, only=None):
    W = vf._load(wj)
    SP = world_sprites(W)
    bad = []
    for k, M in sorted(W['maps'].items()):
        if only and k not in only:
            continue
        got = scan(W, SP, k, M, M['objs'])
        base = set(g[1:] for g in got)
        for f, st in (M.get('states') or {}).items():
            drop = set(tuple(o) for o in st['drop'])
            for g in scan(W, SP, k, M, [o for o in M['objs'] if tuple(o) not in drop] + [list(o) for o in st['add']], ' [state %s]' % f):
                if g[1:] not in base:
                    got.append(g)
        bad += got
    num = {}
    for b in bad:
        io = 'in' if W['maps'][b[0].split(' ')[0]].get('inside') else 'out'
        num[io + ':' + b[1]] = num.get(io + ':' + b[1], 0) + 1
    num['maps'] = len(set(b[0] for b in bad))
    return bad, num, W


if __name__ == '__main__':
    bad, num, W = check(sys.argv[1])
    if '--json' in sys.argv:
        json.dump([list(b) for b in bad], open(sys.argv[sys.argv.index('--json') + 1], 'w', encoding='utf-8'))
    print('clipping: %d pairs on %d maps and rooms; %s' % (len(bad), num.pop('maps'), ', '.join('%s %d' % kv for kv in sorted(num.items())) or 'none'))
    if '--list' in sys.argv or len(bad) <= 60:
        for b in bad:
            print('  ERROR: %s %s: %s %s / %s %s, %d px' % (b[0], b[1], b[2], b[4], b[3], b[5], b[6]))
    sys.exit(1 if bad else 0)
