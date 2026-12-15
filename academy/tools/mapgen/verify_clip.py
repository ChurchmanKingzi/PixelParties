# -*- coding: utf-8 -*-
"""No two things on a map or in a room stand in each other.

    python3 verify_clip.py <world.json> [--list] [--json <file>]

Measured on the built world (world.json and the afternoon sheets beside it), by the pixel and in the order engine.js
paints: by the cell row of the base line, within a row as listed; a thing before a slanted house front is painted with
the house (engine.js `late`). Flat sprites (rugs, paving, pools of light) lie under everything and are no party here; the
dithered shadow a sprite casts is no part of it.

The rule (the eye is the yardstick): two things share NO pixel and do not touch - between the bodies of two made things
lie at least GAP pixels of ground one can see (a bed: GAP_BED, so nothing stands in its outline or right at its foot;
a duel table with its stools and players: GAP_DUEL). The body is every solid pixel of the sprite; the dithered shadow it
casts is no part of it.

Kinds reported, for a thing R and a thing F painted after it:
  in      the bases share pixels; two houses: their plans share a cell; a thing inside the plan of a house.
  on      the bodies share pixels (the chest in the foot of the bed, the lamp across the bench, a parasol over a table).
  touch   less than the gap between the bodies.
  hide    a tree and a made thing share pixels (a small thing, a post, cloth, a duel table: one pixel is enough; a big
          thing such as a stall or a hall: HIDE of it under the crown) - a crown is no roof for a bench or a café table.
  before  an upright thing stands right before the trunk of a tree.
  front   houses: what is painted over a house (other houses, trees, things - all together) hides more than FRONT of its
          face (the lowest FACE rows) or more than GROUNDALL of its ground floor; a house before a house: also WINDOWS.
  door    more than DOORHID of a door one walks through is painted over, or a thing stands on the cell before it.
  edge    a made thing behind a house shows only in part (its foot on the edge of a roof): wholly behind it, or clear of it.
  pond    a cell of an inland pond lies under the picture of a house or next to it.
  stairs  something stands on steps, on the cell at the head or the three cells at the foot of a flight, in the arch of a
          gate, or a crown or a cloth hangs OVERSTEP pixels over a flight, its cheeks or its foot.
  crest   a thing on the ground above a retaining wall (CREST) stands so near its edge that the wall is painted over it.
  porch   an upright or bulky thing stands on a cell beside the cell before a door (a lamp in a portal, crates at a gate).
  window  what is painted over a house hides more than WINHID of the glass of its ground floor (its lowest GLASSROWS rows).
  flight  a cell of a flight of steps has no step, wall or cheek to its left or right: steps lie in a wall or a bank.
  stub    a single piece of hedge or fence with no other piece and no house beside it.
  top     in a room: a piece (a stove pipe, a canopy) rises over the upper edge of the wall behind it, into the black.
  wall    in a room: the body of a piece (with the cloth of a standing flag) reaches into the wall beside it.
  mat     in a room: a piece stands on the strip of floor beside the door mat.
  lone    in a room: a chair or stool with nothing to sit at (has_mate) - unless the game seats somebody on its cell.
  adrift  in a room: a chest, a trunk or a suitcase out on the floor (not at a wall, not by a bed).

Allowed without being an ensemble: the upper part of a clearly tall thing over open ground or over low wild growth behind
it (a crown, a roof, the head of a lamp) - never over a made thing; wild growth and stones among themselves; flat things
(rugs, towels, paving) under anything.

ENSEMBLE lists the sets that belong together and may touch or overlap (each with its reason); nothing else is excused.

check() -> (violations, numbers). verify_world.py and build.py run it; a violation fails the build."""
import sys, os, json, re, base64
import numpy as np
import verify_figures as vf

T = 16
GAP = 2                          # pixels of ground that must show between the pictures of two things
GAP_BED = 3                      # ... between a bed or a sofa and whatever stands at its foot, before it or beside it
GAP_DUEL = 8                     # ... between a duel table (its stools and players) and any other made thing
UP = 24                          # rows a sprite must rise above its base to count as upright
FOOT = 4                         # the lowest rows of a sprite: the columns they take are the foot
OVER = 12                        # rows above its base in which a thing is still body, not overhead
EDGE = (0.20, 0.98)
HIDE = 0.10                      # share of a made thing (lamp, stall, bench, café table ...) the crown of a tree before it may cover
CROWN, BEFORE, FOOTED, CLEAR = 4, 0.15, 6, 3   # (FOOTED: pixels of a parasol's foot a table may hide; CLEAR: pixels of air between a post and cloth)
# CROWN, BEFORE:     # a tree over so many pixels of a post; a thing hiding this share of the base of an upright one behind it
CANOPY = 40                   # a tree over so many pixels of a parasol, a stall or a flag behind it
POND = 220                    # an inland pond: so many cells of water at most, none on the rim of the map
FACE, FRONT = 40, 1 / 3.0    # a house in front of another: this share of the rear one's face (its lowest FACE rows) hidden at most
GROUNDALL, DOORHID = 0.12, 0.10 # everything painted over a house together: of its ground floor at most; of a door one walks through at most
MAT, NEAR = 14, 6                # pixels beside the door mat nothing stands in; pixels within which a chair has its table, a chest its bed
NOFACE = ('arena', 'gate', 'o4_gate', 'ferry', 'c4_lych', 'watchtower', 'gazebo', 'leanto', 'tent', 'stall')   # no house front
LONE = re.compile(r'^i_(?!salon).*(chair|stool)')
ROWGAP = 22                 # seats of one row: at most one seat missing between two of them
MATE = re.compile(r'^crate$|console|radio|bench|tside|yside|loom|potter|easel|lathe|workbench|sewing|piano|organ|vanity|dresser|spinning|wheel|harp|mirror|salon|typing|drum|cello|guitar')   # what one sits at besides a table
ADRIFT = re.compile(r'(?<!tool)chest|trunk|suitcase')
GROUND, WINDOWS = 26, 0.08   # ... and this share of its ground floor (the lowest GROUND rows: the door, the windows beside it)
HERE = os.path.dirname(os.path.abspath(__file__))

BUILD = ('b_', 'house', 'bungalow', 'tw_', 'dome', 'trial_dome', 'tower', 'arena', 'lighthouse', 'greenhouse', 'clock_tower', 'works', 'spectral', 'chapel', 'observatory',
         'windmill', 'watchtower', 'o4_', 'c4_', 'm4_', 't4_', 's4_', 'f4_', 'h4_', 'sb_', 'q4_', 'y4_')
NOBUILD = re.compile(r'^(house_plant|cart)')
# Round 8: what counts as a run of wall is listed, name by name - no more whole families by their prefix. `rim_` and `ter_`
# used to excuse the delivery trucks, the cars, the skips and the results board of the terraces (a lamp stood across the
# board, crates under a truck), `pool_` and `site_` every piece of the pool and of the building site.
WALLS = re.compile(r'^(fence|chainfence|hedge|lowwall|wall|rail|ruin_wall'
                   r'|rim_(bank|drystone|fence_|firewall|gable_|gate_|pasture|pgate|reedbelt|scree|wall_|crack)'
                   r'|pool_(basin|block|ladder)|site_panel|ter_(edge|steps|curb))')
RELIEF = re.compile(r'^(ter_(edge|steps|curb)|rim_bank|rim_scree|rim_reedbelt)')      # steps in the ground: a thing may stand at their foot
CREST = re.compile(r'^ter_edge')                                    # a retaining wall seen from below: what stands on the ground above it is not painted over by it
# The deck of the ferry (ship_art.py) is one hand-laid picture, but only these pairs of its pieces belong on each other:
SITE_PAIRS = (('site_', 'site_'), ('site_', 'chainfence'), ('site_', 'b_umbra'), ('site_', 'rim_skip'))   # Umbra House under repair (w7_aussen.umbra)
SHIP_PAIRS = (('ship_bench', 'ship_awning'), ('ship_bow_rail', 'ship_windlass'), ('ship_bow_rail', 'ship_bitts'))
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
ROUND = re.compile(r'^i_(yround|xround|roundtable)')   # a table one sits round: never without a seat (round 8)
SOFA = re.compile(r'sofa|couch')
NORUN = re.compile(r'plant|lamp|hatstand|easel|mannequin|i_iv|globe|bust|armor|cello|guitar|statue|candle|torch|brazier|pillar|screen|flowers|vase|coat|harp|flag|banner|stalag')   # upright, but no piece of a wall of furniture
SOLO = re.compile(r'washstand|i_xclock|kachel')
STOVE = re.compile(r'i_ystove|i_stove')
LANDMARK = re.compile(r'^(mast|ruin_|gate|k5_|leanto|c5_stonecircle|crane|p4_gantry|p4_hull)')   # tall or wide landmarks: a crown may hang over HIDE of them
BIGSEAT = re.compile(r'sofa|couch|i_yarm|i_ywing|i_yclub|i_yrocker|armchair|bean')   # no seats one pushes under a table

# The sets that belong together and may stand against each other. Nothing else is excused.
#   who                      what is excused                       why
ENSEMBLE = (
    ('seat + table',         'everything',                         'a chair, stool or bench is pushed up to (and under) the table, desk or counter it belongs to'),
    ('seats of one row',     'everything, on one base line or in one column', 'chairs, stools and pews of one row stand shoulder to shoulder (along a long table: one behind the other)'),
    ('seats in file',        'everything, in one column',          'identical chairs, stools or pews one behind the other along a long table or in a hall (no sofas, nothing outdoors)'),
    ('tables set together',  'everything',                         'plain tables pushed together make one long or U-shaped conference table'),
    ('stack',                'everything',                         'crates, barrels, sacks, baskets, nets and buoys are piled against and on each other'),
    ('kitchen units',        'touch, on one base line',            'stove, sink, counter, fridge and cupboard form one fitted run, edge to edge'),
    ('wall run',             'touch, on one base line',            'shelves, cupboards and lockers form a wall of furniture, edge to edge (no washstand, clock or tiled stove; a range only in its kitchen)'),
    ('stage',                'everything',                         'a stage, a dais and the tiers of a lecture hall are floors: things and seats stand ON them'),
    ('duel table',           'everything',                         'the table, its stone stools, its players and its onlookers are one sprite set'),
    ('fountain',             'everything',                         'the big fountain is cut into slices that are painted in depth order'),
    ('gull',                 'everything',                         'a gull sits on the thing it has landed on'),
    ('ferry deck',           'everything, the pairs in SHIP_PAIRS', 'the bench stands under the awning, the bow rail runs behind the windlass and the bitts'),
    ('building site',        'everything, the pairs in SITE_PAIRS', 'slates, panels, signs and the wagon of the building site lean on each other, on its fence and on the house'),
    ('pool showers',         'touch',                              'the two showers of the pool stand side by side on one base'),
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
    na, nb = r['wild'], f['wild']
    da, db = a.startswith('duel_'), b.startswith('duel_')
    if da and db:
        return 'duel table'
    if (da or db) and kind != 'in' and (RELIEF.search(a) or RELIEF.search(b)):
        return 'relief'
    if da or db:                                              # nothing else belongs to a duel table: not the bench, not the parasol
        return None
    if a.startswith('fount_') and b.startswith('fount_'):
        return 'fountain'
    if a.startswith('gull') or b.startswith('gull'):
        return 'gull'
    if kind in ('crest', 'porch'):                            # painted over by a retaining wall, in a doorway: nothing excuses that
        return None
    if any((a.startswith(p) and b.startswith(q)) or (a.startswith(q) and b.startswith(p)) for p, q in SHIP_PAIRS):
        return 'ferry deck'
    if any((a.startswith(p) and b.startswith(q)) or (a.startswith(q) and b.startswith(p)) for p, q in SITE_PAIRS):
        return 'building site'
    if a == b == 'pool_shower' and kind == 'touch':
        return 'pool showers'
    if (r['wallish'] and (f['wallish'] or f['build'])) or (f['wallish'] and r['build']):
        return 'fence, wall, hedge'
    if (na and nb) or (na and f['wallish']) or (nb and r['wallish']):
        return 'wild growth'
    if kind != 'in' and (RELIEF.search(a) or RELIEF.search(b)):
        return 'relief'
    if one(SEAT, TABLE) and not both(SEAT) and not (BIGSEAT.search(a) or BIGSEAT.search(b)):
        return 'seat + table'
    if (same or line) and both(ROWSEAT) and 'deckchair' not in a + b:   # (sun loungers are no row of seats: each lies clear)
        return 'seats of one row'
    if line and a == b and SEAT.search(a) and a.startswith('i_') and not BIGSEAT.search(a):
        return 'seats in file'
    if a.startswith('i_ytable') and b.startswith('i_ytable'):
        return 'tables set together'
    if both(STACK):
        return 'stack'
    if ONTOP.search(a) or ONTOP.search(b):
        return 'stage'
    if kind == 'touch' and same and both(UNIT):
        return 'kitchen units'
    if kind == 'touch' and same and is_run(r, f):
        return 'wall run'
    return None


def is_run(r, f):
    """Two upright pieces of furniture (cupboards, shelves, a stove, a clock): on one base line they form a wall of furniture"""
    a, b = r['n'], f['n']
    if SOLO.search(a) or SOLO.search(b) or (STOVE.search(a) and not UNIT.search(b)) or (STOVE.search(b) and not UNIT.search(a)):
        return False                                           # a washstand, a clock, a tiled stove stand alone; a range only in its kitchen
    return bool(r['up'] and f['up'] and a.startswith('i_') and b.startswith('i_') and not NORUN.search(a) and not NORUN.search(b))


GLASS = ((58, 106, 138), (90, 154, 180), (140, 200, 212), (200, 238, 240))   # pal.RAMP['glass']: the panes of every window
from pal import RAMP as _RAMP
TIMBER = tuple(tuple(c) for k_ in ('plank', 'wood') for c in _RAMP[k_])
GATE = (0.45, 0.5, 24)       # a gate painted on a house: a column of its ground floor with so much timber; a thing stands before a
                             # gate when so many of its columns are such, its foot at most so many pixels before the house
BASE = (10, 0.2)                  # the base of a house: its lowest rows; share of them that may be hidden
GLASSROWS, WINHID = 46, 0.15      # the ground floor of a house: its lowest rows; share of its glass that may be hidden


class Sprites:
    """name or index -> what the check needs of a sprite. meta(key) -> ometa row, alpha(key) -> solid pixels, name(key);
    rgba(key) -> the sprite's picture (for the glass of a house's windows), or None."""
    def __init__(s, meta, alpha, name, rgba=None):
        s.meta, s.alpha, s.name, s.c, s.rgba, s.g = meta, alpha, name, {}, rgba, {}

    def glass(s, i):
        """The panes of the ground-floor windows of a house: a mask the size of its sprite (None: no picture at hand)"""
        if i not in s.g:
            a = s.rgba(i) if s.rgba else None
            sp = s(i)
            if a is None or sp is None:
                s.g[i] = None
            else:
                g = np.zeros(a.shape[:2], dtype=bool)
                for c in GLASS:
                    g |= (a[:, :, 0] == c[0]) & (a[:, :, 1] == c[1]) & (a[:, :, 2] == c[2]) & (a[:, :, 3] > 0)
                g[:max(0, sp['bot'] - GLASSROWS)] = False
                s.g[i] = g
        return s.g[i]

    def wood(s, i):
        """The timber of gates and doors in the ground floor of a house (the plank and wood ramps): a mask the size of its
        sprite - None without a picture, and for a house whose whole ground floor is timber (a shed, a hut on stilts)."""
        key = ('wood', i)
        if key not in s.g:
            a = s.rgba(i) if s.rgba else None
            sp = s(i)
            if a is None or sp is None:
                s.g[key] = None
            else:
                g = np.zeros(a.shape[:2], dtype=bool)
                for c in TIMBER:
                    g |= (a[:, :, 0] == c[0]) & (a[:, :, 1] == c[1]) & (a[:, :, 2] == c[2]) & (a[:, :, 3] > 0)
                g[:max(0, sp['bot'] - GLASSROWS)] = False
                band = sp['S'][max(0, sp['bot'] - GLASSROWS):sp['bot'] + 1]
                s.g[key] = None if g.sum() > 0.5 * max(1, band.sum()) else g
        return s.g[key]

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
            plant = bool(PLANT.search(n))
            s.c[i] = dict(S=S, G=G, L=Lw, up=up, build=build, n=n, m=m, area=int(S.sum()), plant=plant, wallish=wallish, bot=bot, top=top, x0=int(xs.min()), x1=int(xs.max()),
                          wild=plant or bool(STONE.search(n)), tree=plant and up, bed=bool(BED.search(n)) or bool(SOFA.search(n)), duel=n.startswith('duel_'),
                          post=bool(POST.search(n)), cloth=bool(CLOTH.search(n)))
        return s.c[i]


CLOTH_X = {'i_xflag_': (0, 17)}   # a cloth that waves beside its staff (c5_flags, world.json c5.alt): from the foot point, so wide
_ALT = {}                         # ... as the built world says it (world_sprites); the table above serves the generators


def cloth_span(name):
    """-> (dx, width) of the waving cloth of a standing flag, measured from its foot point, or None"""
    if name in _ALT:
        return _ALT[name]
    return next((v for k, v in CLOTH_X.items() if name.startswith(k)), None)


def world_sprites(W):
    for n_, rows in ((W.get('c5') or {}).get('alt') or {}).items():
        fl = [r for r in rows if r[0] == 'flag']
        if fl and not HUNG.search(n_):
            _ALT[n_] = (min(r[2] for r in fl), max(r[2] + r[4] for r in fl) - min(r[2] for r in fl))
    return Sprites(lambda i: W['ometa'][i], W['_alpha'], lambda i: W['names'][i], W.get('_rgba'))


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
    sp = Sprites(lambda n: SM[n], alpha, lambda n: n, lambda n: A[SM[n][1]:SM[n][1] + SM[n][3], SM[n][0]:SM[n][0] + SM[n][2]])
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


def _within(a, ax, ay, b, bx, by, g):
    """Pixels of b that lie within g pixels (in a square) of a pixel of a -> count. The masks may lie apart."""
    x0, y0 = max(ax - g, bx), max(ay - g, by)
    x1, y1 = min(ax + a.shape[1] + g, bx + b.shape[1]), min(ay + a.shape[0] + g, by + b.shape[0])
    if x1 <= x0 or y1 <= y0:
        return 0
    B = b[y0 - by:y1 - by, x0 - bx:x1 - bx]
    if not B.any():
        return 0
    # a, cut to the window grown by g, then grown by g
    wx0, wy0, wx1, wy1 = x0 - g, y0 - g, x1 + g, y1 + g
    A = np.zeros((wy1 - wy0, wx1 - wx0), dtype=bool)
    sx0, sy0, sx1, sy1 = max(wx0, ax), max(wy0, ay), min(wx1, ax + a.shape[1]), min(wy1, ay + a.shape[0])
    if sx1 <= sx0 or sy1 <= sy0:
        return 0
    A[sy0 - wy0:sy1 - wy0, sx0 - wx0:sx1 - wx0] = a[sy0 - ay:sy1 - ay, sx0 - ax:sx1 - ax]
    if not A.any():
        return 0
    H = A.copy()
    for d in range(1, g + 1):
        H[:, d:] |= A[:, :-d]
        H[:, :-d] |= A[:, d:]
    V = H.copy()
    for d in range(1, g + 1):
        V[d:] |= H[:-d]
        V[:-d] |= H[d:]
    return int((V[g:-g, g:-g] & B).sum()) if g else int((V & B).sum())


SHADED = re.compile(r'^(parasol_|duel_|deckchair|p4_cafe|picnic|st_table|st_stool|c5_|lamp_glow)|table|stool')   # what stands under a parasol by right
SHADE_H = 14                 # the ground under a parasol: so many rows up from its foot, as wide as its cloth less SHADE_IN a side
SHADE_IN = 10
TOWEL = re.compile(r'^towel_')


def under(p, px, py, q, qx, qy):
    """Pixels of the thing q on the ground under the cloth of the parasol p (a rectangle at its foot)"""
    x0, x1 = px + p['x0'] + SHADE_IN, px + p['x1'] + 1 - SHADE_IN
    y1 = py + p['bot'] + 1
    y0 = y1 - SHADE_H
    S = q['S']
    ax0, ay0, ax1, ay1 = max(x0, qx), max(y0, qy + q['bot'] - 5), min(x1, qx + S.shape[1]), min(y1 + 3, qy + S.shape[0])
    if ax0 >= ax1 or ay0 >= ay1:
        return 0
    return int(S[ay0 - qy:ay1 - qy, ax0 - qx:ax1 - qx].sum())


def on_towel(SP, t, o):
    """Pixels of the standing thing o on the towel t (a flat thing: SP.alpha and SP.meta give its picture). A parasol counts
    by its foot only - a towel lies in its shade by right; a deck chair stands on its towel."""
    sp = SP(o[0])
    if sp is None or sp['n'].startswith(('deckchair', 'lamp_glow')):
        return 0
    mt = SP.meta(t[0])
    A = SP.alpha(t[0])
    S = sp['S']
    if sp['n'].startswith('parasol_'):
        S = S.copy()
        S[:max(0, sp['bot'] - 5)] = False
    return _and(A, t[1] - mt[8], t[2] - mt[3], S, o[1] - sp['m'][8], o[2] - sp['m'][3])[0]


def gap_of(r, f):
    """Pixels of ground that must show between the pictures of two things"""
    if r['duel'] != f['duel']:
        return GAP if (r['wild'] or f['wild']) else GAP_DUEL
    if r['bed'] != f['bed'] or (r['bed'] and f['bed']):
        return GAP_BED
    if (r['post'] and f['n'].startswith('parasol_')) or (f['post'] and r['n'].startswith('parasol_')):
        return CLEAR
    return GAP


def _strict(r, f, rx, ry, fx, fy):
    """Two things that are no houses, no fences and not both wild: their pictures share no pixel and keep their gap."""
    n = _and(f['S'], fx, fy, r['S'], rx, ry)
    if n[0]:
        if r['wild'] and not r['up'] and f['up'] and not f['cloth'] and not f['wild'] and not _and(f['L'], fx, fy, r['S'], rx, ry)[0]:
            return None                                        # (a) the head of a lamp, a sign over a shrub or a stone behind it
        return ('in' if _and(f['G'], fx, fy, r['G'], rx, ry)[0] else 'on',) + n
    t = _within(f['S'], fx, fy, r['S'], rx, ry, gap_of(r, f))
    return ('touch', t, 0) if t else None


def pair(SP, R, F, gap=GAP):
    """R painted first, F after it -> (kind, pixels, columns) or None. Ensembles are not looked at here."""
    r, f = SP(R[0]), SP(F[0])
    if r is None or f is None:
        return None
    rx, ry = R[1] - r['m'][8], R[2] - r['m'][3]
    fx, fy = F[1] - f['m'][8], F[2] - f['m'][3]
    reach = GAP_DUEL if r['duel'] != f['duel'] else GAP_BED
    if fx >= rx + r['S'].shape[1] + reach or fx + f['S'].shape[1] + reach <= rx or fy >= ry + r['S'].shape[0] + reach or fy + f['S'].shape[0] + reach <= ry:
        return None
    if r['build'] and f['build']:                              # two houses: their plans share no cell (wall to wall is a row of houses)
        a, b = _plan(r, R), _plan(f, F)
        w, h = min(a[2], b[2]) - max(a[0], b[0]) + 1, min(a[3], b[3]) - max(a[1], b[1]) + 1
        if w > 0 and h > 0:
            return ('in', w * h * T * T, w * T)
        face = r['S'].copy()                                   # the face of the house behind: its lowest FACE rows (doors, windows)
        face[:max(0, r['bot'] - FACE)] = False
        n = _and(f['S'], fx, fy, face, rx, ry)
        ground = r['S'].copy()                                 # its ground floor: the lowest GROUND rows
        ground[:max(0, r['bot'] - GROUND)] = False
        g = _and(f['S'], fx, fy, ground, rx, ry)
        if n[0] > FRONT * face.sum() or g[0] > WINDOWS * ground.sum():
            return ('front',) + n
        return None
    if r['build'] != f['build']:                               # a thing and a house: by the plan of the house and its front line
        (b, B, bx, by), (t, Tt, tx, ty) = ((r, R, rx, ry), (f, F, fx, fy)) if r['build'] else ((f, F, fx, fy), (r, R, rx, ry))
        if t['wallish']:
            return None
        x0, y0, x1, y1 = _plan(b, B)
        ax, ay = Tt[1] // T, (Tt[2] - 1) // T
        n = _and(f['S'], fx, fy, r['S'], rx, ry)
        if x0 <= ax <= x1 and y0 <= ay <= y1:
            mb = b['m']
            wall = B[2] if mb[9] is None else B[2] - min(mb[10], abs(Tt[1] - (B[1] + mb[9])))
            if Tt[2] <= wall and n[0] and t['area'] - n[0] >= 12:   # behind the front line, in the plan, and some of it shows
                return ('in',) + n
        if b is f and not t['wild']:                           # a made thing behind a house: wholly behind it or clear of its roof
            if 0 < (_and(f['S'], fx, fy, r['L'], rx, ry)[0] if t['up'] and not t['cloth'] else n[0]) and n[0] < EDGE[1] * r['area']:
                return ('edge',) + n                           # (round 8: a parasol or a stall reaching into a roof counts whole, not by its foot)
        if b is r and not t['wild'] and b['m'][9] is not None:  # a made thing before a slanted front: its lower body keeps clear of the wall
            g = _and(f['L'], fx, fy, r['S'], rx, ry)
            if g[0] >= 6:
                return ('in',) + g
        if b is f and t['wild'] and not t['up'] and not t['plant']:
            if EDGE[0] * r['area'] <= n[0] < EDGE[1] * r['area']:
                return ('edge',) + n
        return None
    if r['wild'] and f['wild']:
        return None                                            # wild growth (ENSEMBLE)
    if CREST.search(f['n']) and not r['wallish'] and (not r['wild'] or r['tree']):
        n = _and(f['S'], fx, fy, r['S'], rx, ry)               # the wall is painted over the thing that stands on the ground above it
        if n[0]:
            return ('crest',) + n
        if r['duel'] and _within(f['S'], fx, fy, r['S'], rx, ry, GAP):
            return ('crest', 1, 0)
    if r['wallish'] or f['wallish']:
        return _fence(r, f, rx, ry, fx, fy, R, F)
    for p_, q_, px_, py_, qx_, qy_ in ((r, f, rx, ry, fx, fy), (f, r, fx, fy, rx, ry)):
        if p_['n'].startswith('parasol_') and not SHADED.search(q_['n']) and not q_['tree']:
            n = under(p_, px_, py_, q_, qx_, qy_)              # (round 8) a log, a boat, a rock at the foot of a parasol
            if n:
                return ('under', n, 0)
    if f['tree'] and not r['wild']:                            # a tree before a made thing
        n = _and(f['S'], fx, fy, r['S'], rx, ry)
        if n[0] >= (HIDE * r['area'] if LANDMARK.search(r['n']) else 1):   # a crown is no roof for a made thing
            return ('hide',) + n
        g = _and(f['G'], fx, fy, r['G'], rx, ry)
        if g[0]:
            return ('in',) + g
        g = _and(f['L'], fx, fy, r['S'], rx, ry)               # its trunk across the thing
        if g[0]:
            return ('on',) + g
        t = _within(f['G'], fx, fy, r['S'], rx, ry, GAP)
        return ('touch', t, 0) if t else None
    if r['tree'] and not f['wild']:                            # a made thing before a tree
        n = _and(f['S'], fx, fy, r['S'], rx, ry)
        if n[0] and not LANDMARK.search(f['n']):   # a lamp, a parasol, a bench before a crown or a trunk
            return ('hide',) + n
        g = _and(f['G'], fx, fy, r['G'], rx, ry)
        if g[0]:
            return ('in',) + g
        if f['up']:                                            # an upright thing right before the trunk hides it
            g = _and(f['S'], fx, fy, r['G'], rx, ry)
            if g[0] >= BEFORE * r['G'].sum():
                return ('before',) + g
        t = _within(f['G'], fx, fy, r['G'], rx, ry, GAP)
        return ('touch', t, 0) if t else None
    return _strict(r, f, rx, ry, fx, fy)


def _fence(r, f, rx, ry, fx, fy, R, F):
    """A made thing and a fence, a wall, a hedge: it may stand before one and against it, not in it."""
    n = _and(f['G'], fx, fy, r['G'], rx, ry)
    if n[0]:
        return ('in',) + n
    if not r['up']:
        n = _and(f['L'], fx, fy, r['S'], rx, ry)
        if n[0]:
            return ('on',) + n
    if not f['up'] and R[2] == F[2]:
        n = _and(f['S'], fx, fy, r['G'], rx, ry)
        if n[0]:
            return ('on',) + n
    a, b = _and(f['G'], fx, fy, r['G'], rx, ry, 1, 0), _and(f['G'], fx, fy, r['G'], rx, ry, -1, 0)
    if a[0] + b[0]:
        return ('touch', a[0] + b[0], 0)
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
        for gy in range((y0 - 4) // cellsize, (y0 + m[3] + 4) // cellsize + 1):
            for gx in range((x0 - 4) // cellsize, (x0 + m[2] + 4) // cellsize + 1):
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
    xa, xb = sp['x0'], sp['x1']
    cl = cloth_span(sp['n'])
    if cl:                                                     # the cloth of a standing flag waves beside the staff: it is part of the piece
        xa, xb = min(xa, m[8] + cl[0]), max(xb, m[8] + cl[0] + cl[1] - 1)
    l, r = a * T - (x0 + xa), (x0 + xb) - ((b + 1) * T - 1)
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


def facades(SP, N, k, M, L, doors=None, detail=None):
    """front: what is painted over a house (trees, other houses, things) hides more than FRONT of its face or WINDOWS of its
    ground floor - counted over ALL of them together; door: ... hides more than DOORHID of a door one walks through."""
    out = []
    if doors is None:
        doors = [((d[5], d[6]) if len(d) > 6 and d[5] is not None else (d[0] * T + 8 + d[3] * 8, d[1] * T + 8 + d[4] * 8)) for d in M.get('doors') or ()]
    for i, B in enumerate(L):
        b = SP(B[0])
        if b is None or not b['build'] or b['m'][2] < 48 or b['n'].startswith(NOFACE):
            continue
        bx, by = B[1] - b['m'][8], B[2] - b['m'][3]
        H, Wd = b['S'].shape
        cov = np.zeros((H, Wd), dtype=bool)
        who, each = {}, []
        for F in L[i + 1:]:
            f = SP(F[0])
            if f is None or f['wallish']:
                continue
            fx, fy = F[1] - f['m'][8], F[2] - f['m'][3]
            c = _cut(f['S'], fx, fy, b['S'], bx, by)
            if c is None or not c[0].any():
                continue
            x0, y0 = max(fx, bx) - bx, max(fy, by) - by
            cov[y0:y0 + c[0].shape[0], x0:x0 + c[0].shape[1]] |= c[0]
            who[f['n']] = who.get(f['n'], 0) + int((c[0] & c[1]).sum())
            each.append((F, x0, y0, c[0] & c[1]))
        if not who:
            continue
        cov &= b['S']
        face = b['S'].copy(); face[:max(0, b['bot'] - FACE)] = False
        ground = b['S'].copy(); ground[:max(0, b['bot'] - GROUND)] = False
        worst = max(who, key=who.get)
        cell = (B[1] // T, (B[2] - 1) // T)
        nf, ng = int((cov & face).sum()), int((cov & ground).sum())
        n0 = len(out)
        if nf > FRONT * face.sum() or ng > GROUNDALL * ground.sum():
            out.append((k, 'front', N[B[0]], worst, cell, cell, nf, (B[1], B[2]), (B[1], B[2])))
            if detail is not None:                             # who hides how much of the face (for w11_clip)
                detail.append((B, [(F, int(g[max(0, b['bot'] - FACE - y0):].sum())) for F, x0, y0, g in each]))
        gl = SP.glass(B[0])
        if gl is not None and gl.sum() >= 24:                  # the glass of its ground floor shows
            hid = int((cov & gl).sum())
            if hid > WINHID * gl.sum():
                wh = {}
                for F, x0, y0, g in each:
                    wh[SP(F[0])['n']] = wh.get(SP(F[0])['n'], 0) + int((g & gl[y0:y0 + g.shape[0], x0:x0 + g.shape[1]]).sum())
                out.append((k, 'window', N[B[0]], max(wh, key=wh.get), cell, cell, hid, (B[1], B[2]), (B[1], B[2])))
                if detail is not None:
                    detail.append((B, [(F, int((g & gl[y0:y0 + g.shape[0], x0:x0 + g.shape[1]]).sum())) for F, x0, y0, g in each]))
        foot = b['S'].copy(); foot[:max(0, b['bot'] - BASE[0])] = False
        hid = int((cov & foot).sum())
        if hid > BASE[1] * foot.sum() and len(out) == n0:      # foot: the base of a house stands free - crowns of a wood's edge
            out.append((k, 'foot', N[B[0]], worst, cell, cell, hid, (B[1], B[2]), (B[1], B[2])))   # do not swallow it (round 8)
            if detail is not None:
                detail.append((B, [(F, int((g & foot[y0:y0 + g.shape[0], x0:x0 + g.shape[1]]).sum())) for F, x0, y0, g in each]))
        wd = SP.wood(B[0])
        if wd is not None:                                     # gate: a thing before a gate painted on the house (round 8)
            for F, x0, y0, g in each:
                f = SP(F[0])
                if f['build'] or f['wild']:
                    continue
                cols = g.any(axis=0).nonzero()[0]
                if len(cols) < 10:
                    continue
                band = wd[max(0, b['bot'] - GLASSROWS):b['bot'] + 1, x0 + int(cols.min()):x0 + int(cols.max()) + 1]
                hid = int((g & wd[y0:y0 + g.shape[0], x0:x0 + g.shape[1]]).sum())
                gate = band.mean(axis=0) >= GATE[0]            # the columns of a gate: timber for most of the ground floor's height
                if F[2] - B[2] <= GATE[2] and gate.mean() >= GATE[1] and hid:
                    out.append((k, 'gate', N[B[0]], f['n'], cell, (F[1] // T, (F[2] - 1) // T), hid, (B[1], B[2]), (F[1], F[2])))
                    if detail is not None:
                        detail.append((B, [(F, hid)]))
        for px, py in doors:
            dx0, dy0 = px - 7 - bx, py - 22 - by
            if 0 <= dx0 and dx0 + 14 <= Wd and 0 <= dy0 and dy0 + 22 <= H and b['S'][dy0:dy0 + 22, dx0:dx0 + 14].mean() > 0.9:   # a door of THIS house
                hid = int(cov[dy0:dy0 + 22, dx0:dx0 + 14].sum())
                if hid > DOORHID * 14 * 22:
                    out.append((k, 'door', N[B[0]], worst, (px // T, (py - 1) // T), cell, hid, (px, py), (B[1], B[2])))
                    if detail is not None and len(out) == n0 + 1:
                        detail.append((B, [(F, int(g[max(0, dy0 - y0):max(0, dy0 + 22 - y0), max(0, dx0 - x0):max(0, dx0 + 14 - x0)].sum())) for F, x0, y0, g in each]))
    return out


def at_mat(sp, x, y, ex, h):
    """Pixels of the base of a piece (its picture at x, y) on the strip of floor before the door mat and MAT pixels either side"""
    box = np.ones((T, 2 * T + 2 * MAT), dtype=bool)
    return _and(sp['G'], x, y, box, (ex - 1) * T - MAT, (h - 2) * T)[0]


OVERSTEP = 12                # so many pixels of a flight of steps a crown or a cloth may hang over


def stair_cells(deco, ids, flats, meta):
    """-> (cells that are steps, those plus the cell at the head and the cell at the foot of every flight). deco: the map's
    ground pictures, ids: the numbers of the step tiles, flats: flat step sprites (ter_steps*: name/number, x, y), meta: their ometa."""
    S = set()
    ids = set(ids)
    for y, row in enumerate(deco):
        for x, d in enumerate(row):
            if d in ids:
                S.add((x, y))
    for o in flats:
        m = meta[o[0]]
        x0, y0 = o[1] - m[8], o[2] - m[3]
        for cy in range((y0 + T // 2) // T, (y0 + m[3] - T // 2) // T + 1):
            for cx in range((x0 + T // 2) // T, (x0 + m[2] - T // 2) // T + 1):
                S.add((cx, cy))
    Z = set(S)
    for x, y in S:
        Z.add((x, y - 1))
        if (x, y + 1) not in S:                                # the foot: the cell before it and the two beside that one
            Z.update(((x - 1, y + 1), (x, y + 1), (x + 1, y + 1)))
    return S, Z


def passage(objs):
    """The way through the arch of a gate (objs by name): nothing stands in it"""
    out = set()
    for n, x, y in objs:
        if n == 'gate':
            c, r = x // T, (y - 1) // T
            out |= set((cx, cy) for cx in (c - 1, c) for cy in range(r - 4, r + 2))
    return out


def on_stairs(sp, o, S, Z):
    """A standing thing on a flight of steps, at its head or foot (its base cell), or hanging over the steps -> pixels, else 0"""
    if sp is None or sp['m'][6] or not Z:
        return 0
    m = sp['m']
    c = (o[1] // T, (o[2] - 1) // T)
    fw = max(1, m[4])
    l = (o[1] - 8 * fw) // T if fw > 1 else c[0]
    if any((l + i, c[1]) in Z for i in range(fw)):
        return sp['area']
    if not (sp['wild'] or sp['tree'] or sp['cloth']):          # a post, a sign stands beside a flight; a crown or a cloth does not hang over it
        return 0
    x0, y0 = o[1] - m[8], o[2] - m[3]
    n = 0
    wide = set(S) | set((cx + d, cy) for cx, cy in S for d in (-1, 1)) | set((cx, cy + 1) for cx, cy in S)   # with the cheeks and the foot
    for cx, cy in wide:
        if cx * T < x0 + m[2] and cx * T + T > x0 and cy * T < y0 + m[3] and cy * T + T > y0:
            a, b = max(0, cx * T - x0), min(m[2], cx * T + T - x0)
            c_, d = max(0, cy * T - y0), min(m[3], cy * T + T - y0)
            n += int(sp['S'][c_:d, a:b].sum())
    return n if n >= OVERSTEP else 0


def stairs(W, SP, N, k, M, L):
    """stairs: something stands on steps, at the head or foot of a flight, or hangs over them"""
    out = []
    d = base64.b64decode(M['deco'])
    w, h = M['w'], M['h']
    deco = [[d[2 * (y * w + x)] | d[2 * (y * w + x) + 1] << 8 for x in range(w)] for y in range(h)]
    S, Z = stair_cells(deco, W.get('stairIdx') or (), [o for o in M['objs'] if N[o[0]].startswith('ter_steps')], W['ometa'])
    Z |= passage([(N[o[0]], o[1], o[2]) for o in M['objs']])
    if not Z:
        return out
    for o in L:
        sp = SP(o[0])
        if sp is None or sp['build'] or sp['wallish'] or N[o[0]].startswith(('duel_', 'ter_', 'rim_', 'lamp_glow')) or N[o[0]] == 'gate':
            continue
        n = on_stairs(sp, o, S, Z)
        if n:
            c = (o[1] // T, (o[2] - 1) // T)
            out.append((k, 'stairs', 'steps', N[o[0]], c, c, n, (o[1], o[2]), (o[1], o[2])))
    return out


def has_mate(o, sp, recs):
    """A chair or stool has something to sit at: a table, desk or counter, a work piece (MATE), or it is one of a row of
    seats (same base line, at most one seat missing between them; or in file one behind the other)."""
    x, y = o[1] - sp['m'][8], o[2] - sp['m'][3]
    for p, sq in recs:
        if p is o:
            continue
        qx, qy = p[1] - sq['m'][8], p[2] - sq['m'][3]
        row = ROWSEAT.search(sq['n']) and not BIGSEAT.search(sq['n'])
        if row and p[2] == o[2] and _within(sp['S'], x, y, sq['S'], qx, qy, ROWGAP):
            return True
        if (TABLE.search(sq['n']) and not SEAT.search(sq['n'])) or MATE.search(sq['n']) or (row and abs(p[1] - o[1]) <= 1):
            if _and(sp['S'], x, y, sq['S'], qx, qy)[0] or _within(sp['S'], x, y, sq['S'], qx, qy, NEAR):
                return True
    return False


_RESV = {}


def reserved(k):
    """The cells of a room the game stands or seats somebody on (data/room_cells.json): a stool there is somebody's seat."""
    if not _RESV:
        try:
            _RESV.update(json.load(open(os.path.join(HERE, 'data', 'room_cells.json'), encoding='utf-8')))
        except IOError:
            pass
        _RESV[''] = []
    return set(tuple(c) for c in _RESV.get(k.split(' ')[0], ()))


def indoors(W, SP, N, k, M, L):
    """mat: a piece stands right beside the door mat; lone: a chair or stool with no table, desk, counter or bench to sit at;
    adrift: a chest, a trunk or a suitcase out in the room (not at a wall, not by a bed); bare: a round table without a seat."""
    out = []
    w, h = M['w'], M['h']
    sp0 = M.get('spawn')
    Fl = floor_cells(W, M)
    recs = [(o, SP(o[0])) for o in L if SP(o[0]) is not None]
    resv = reserved(k)
    pos = lambda o, sp: (o[1] - sp['m'][8], o[2] - sp['m'][3])
    if sp0 and sp0[1] == h - 2:
        ex = sp0[0]
        for o, sp in recs:
            x, y = pos(o, sp)
            n = at_mat(sp, x, y, ex, h)
            if n:
                out.append((k, 'mat', 'mat', N[o[0]], (ex, h - 2), (o[1] // T, (o[2] - 1) // T), n, (ex * T, (h - 1) * T), (o[1], o[2])))
    for o, sp in recs:
        n = sp['n']
        x, y = pos(o, sp)
        if LONE.search(n) and not BIGSEAT.search(n) and (o[1] // T, (o[2] - 1) // T) not in resv and not has_mate(o, sp, recs):
            out.append((k, 'lone', 'lone', n, (o[1] // T, (o[2] - 1) // T), (o[1] // T, (o[2] - 1) // T), sp['area'], (o[1], o[2]), (o[1], o[2])))
        if ROUND.search(n):                                  # bare: a round table nobody could sit at
            if not any(p is not o and SEAT.search(sq['n']) and _within(sp['S'], x, y, sq['S'], *pos(p, sq), NEAR) for p, sq in recs):
                out.append((k, 'bare', 'bare', n, (o[1] // T, (o[2] - 1) // T), (o[1] // T, (o[2] - 1) // T), sp['area'], (o[1], o[2]), (o[1], o[2])))
        if ADRIFT.search(n) and n.startswith('i_'):
            fw = max(1, sp['m'][4])
            cy = (o[2] - 1) // T
            c0 = (o[1] - 8 * fw) // T
            cells = [(c, cy) for c in range(c0, c0 + fw)]
            ok = any(c_ not in Fl for cx, cy_ in cells for c_ in ((cx - 1, cy_), (cx + 1, cy_), (cx, cy_ - 1), (cx, cy_ + 1)))
            if not ok:
                for p, sq in recs:
                    if p is not o and (sq['bed'] and not SOFA.search(sq['n']) or (ADRIFT.search(sq['n']) and False)):
                        qx, qy = pos(p, sq)
                        if _within(sp['S'], x, y, sq['S'], qx, qy, NEAR):
                            ok = True
                            break
            if not ok:
                out.append((k, 'adrift', 'adrift', n, cells[0], cells[0], sp['area'], (o[1], o[2]), (o[1], o[2])))
    return out


PORCH = 30                   # a thing taller than this (or wider than a cell) does not stand beside the cell before a door
RUN = re.compile(r'^(hedge|fence|chainfence|lowwall|rim_(fence_|wall_|drystone|pasture))')   # pieces that only make sense as a run


def cells_of(sp, o):
    """The cells a standing thing takes (its footprint; a thing without one: its base cell)"""
    m = sp['m'] if isinstance(sp, dict) else sp
    fw, fd = max(1, m[4]), max(1, m[5])
    x0, y1 = (o[1] - 8 * fw) // T if fw > 1 else o[1] // T, (o[2] - 1) // T
    return set((x, y) for x in range(x0, x0 + fw) for y in range(y1 - fd + 1, y1 + 1))


PORTAL = set()               # (porch) the wider zone of the doors last asked about - one map at a time: no upright thing there


def porch(doors):
    """doors: [(x, y, dx, dy)] the cell before a door and where the door lies from it -> (the two cells before every door,
    the cells beside the first of them: the width of the portal)"""
    Z, B, P = set(), set(), set()
    for x, y, dx, dy in doors:
        Z |= {(x, y), (x - dx, y - dy)}
        B |= {(x - 1, y), (x + 1, y)} if dy else {(x, y - 1), (x, y + 1)}
        if dy:                                                 # an upright thing keeps two cells off to either side of the first cell, one of the second
            P.update(((x - 2, y), (x + 2, y), (x - 1, y - dy), (x + 1, y - dy)))
    PORTAL.clear(); PORTAL.update(P - Z)
    return Z, B - Z


def at_porch(sp, o, Z, B):
    """-> 'door' (the thing stands on one of the two cells before a door), 'porch' (an upright or bulky thing beside the
    first of them) or None. Houses, walls, flat things and low growth are no party."""
    if sp is None or sp['build'] or sp['wallish'] or sp['m'][6] or (sp['wild'] and not sp['up']) or sp['n'] == 'lamp_glow':
        return None
    cs = cells_of(sp, o)
    if cs & Z and (sp['m'][4] > 0 or not sp['wild']):
        return 'door'
    if cs & B and (sp['bot'] - sp['top'] + 1 > PORCH or len(cs) > 1):
        return 'porch'
    if cs & PORTAL and sp['bot'] - sp['top'] + 1 > PORCH and not sp['wild'] and len(cs) <= 2:
        return 'porch'
    return None


def flights(W, N, k, M):
    """flight: every cell of a flight of steps has a step, a wall, a cheek or a bank to its left and to its right - steps
    lie IN a wall or a ridge (the game designer: 'the stairs are not joined to the wall sections left and right of them')."""
    d = base64.b64decode(M['deco'])
    b = base64.b64decode(M['block'])
    w, h = M['w'], M['h']
    foot = set(W.get('footIdx') or ())
    ids = set(W.get('stairIdx') or ()) - foot
    S = set((x, y) for y in range(h) for x in range(w) if (d[2 * (y * w + x)] | d[2 * (y * w + x) + 1] << 8) in ids)
    edge = set()
    for o in M['objs']:
        n = N[o[0]]
        if n.startswith('ter_steps'):
            S.add((o[1] // T, (o[2] - 2) // T))
        elif WALLS.search(n) and not W['ometa'][o[0]][6]:
            edge.add((o[1] // T, (o[2] - 1) // T))
    out = []
    for x, y in sorted(S):
        for nx in (x - 1, x + 1):
            if not 0 <= nx < w or (nx, y) in S or (nx, y) in edge or (nx, y + 1) in edge or (nx, y - 1) in edge:   # (a wall that steps a row there: its pier closes the flight)
                continue
            if b[y * w + nx] and (d[2 * (y * w + nx)] | d[2 * (y * w + nx) + 1] << 8):   # closed by a ground picture: wall, cliff
                continue
            out.append((k, 'flight', 'steps', 'open', (x, y), (nx, y), T * T, (x * T + 8, y * T + 16), (nx * T + 8, y * T + 16)))
    return out


def stubs(SP, N, k, M, L):
    """stub: a single piece of hedge or fence: no other piece of a run, no wall and no house on any cell around it (hedge: no other hedge, no house)."""
    w, h = M['w'], M['h']
    runs, solid = {}, set()
    for o in L:
        sp = SP(o[0])
        if sp is None:
            continue
        if RUN.search(sp['n']) or sp['wallish']:
            runs.setdefault((o[1] // T, (o[2] - 1) // T), []).append(o)
        elif sp['build']:
            x0, y0, x1, y1 = _plan(sp, o)
            solid.update((x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1))
    out = []
    for (x, y), os_ in sorted(runs.items()):
        o = os_[0]
        if not RUN.search(N[o[0]]) or min(x, y, w - 1 - x, h - 1 - y) <= 1:
            continue
        hedge = N[o[0]].startswith('hedge')                    # (round 8) a wall beside it does not make a cube of hedge a run:
        if any(((x + dx, y + dy) in runs and (not hedge or any(N[p[0]].startswith('hedge') for p in runs[(x + dx, y + dy)])))   # a hedge needs hedge
               or (x + dx, y + dy) in solid for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy):
            continue
        out.append((k, 'stub', 'alone', N[o[0]], (x, y), (x, y), SP(o[0])['area'], (o[1], o[2]), (o[1], o[2])))
    return out


def tops(W, SP, N, k, M, L, Fl):
    """top: in a room, no piece rises over the upper edge of the wall behind it (a stove pipe, the canopy of a bed, a tall
    cupboard) - above the wall is the black outside the room."""
    ids = set(v for n_, v in W['decoIdx'].items() if n_.startswith('w_') and not n_.startswith('w_cap'))   # the face; its cap is the edge
    d = base64.b64decode(M['deco'])
    w, h = M['w'], M['h']
    deco = lambda x, y: (d[2 * (y * w + x)] | d[2 * (y * w + x) + 1] << 8) if 0 <= x < w and 0 <= y < h else 0
    out = []
    for o in L:
        sp = SP(o[0])
        if sp is None or ONTOP.search(sp['n']):
            continue
        lim = None
        for cx, cy in cells_of(sp, o):
            y = cy
            while (cx, y) in Fl:
                y -= 1
            if y == cy or deco(cx, y) not in ids:
                continue
            while deco(cx, y - 1) in ids:
                y -= 1
            lim = y * T if lim is None else max(lim, y * T)
        if lim is None:
            continue
        over = lim - (o[2] - sp['m'][3] + sp['top'])
        if over > 0:
            c = (o[1] // T, (o[2] - 1) // T)
            out.append((k, 'top', 'wall top', N[o[0]], c, c, over, (o[1], o[2]), (o[1], o[2])))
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
    for t in objs:                                           # towel: nothing stands or lies on a beach towel (round 8)
        if M.get('inside') or not TOWEL.search(N[t[0]]):
            continue
        for o in L:
            if abs(o[1] - t[1]) < 80 and abs(o[2] - t[2]) < 120:
                px = on_towel(SP, t, o)
                if px:
                    out.append((k + tag, 'towel', N[t[0]], N[o[0]], (t[1] // T, (t[2] - 1) // T), (o[1] // T, (o[2] - 1) // T), px, (t[1], t[2]), (o[1], o[2])))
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
    if not M.get('inside') and M.get('doors'):                # nothing on the two cells before a door, nothing upright or bulky beside the first
        Z, Bs = porch([(d[0], d[1], d[3], d[4]) for d in M['doors']])
        seen = set((g[5], g[3]) for g in out if g[1] == 'door')
        for o in L:
            sp = SP(o[0])
            what = at_porch(sp, o, Z, Bs)
            c = (o[1] // T, (o[2] - 1) // T)
            if what and (c, N[o[0]]) not in seen:
                out.append((k + tag, what, 'door', N[o[0]], c, c, sp['area'], (o[1], o[2]), (o[1], o[2])))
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
    if not M.get('inside') and not tag:                          # the face of every house shows: its door, two thirds of its ground floor
        out += facades(SP, N, k, M, L)
        out += stairs(W, SP, N, k, M, L)
        out += flights(W, N, k, M)
        out += stubs(SP, N, k, M, L)
    if M.get('inside') and not M.get('ship'):
        out += indoors(W, SP, N, k + tag, M, L)
    if M.get('inside') and not M.get('ship'):
        Fl = floor_cells(W, M)
        for o in L if Fl else ():
            sp = SP(o[0])
            w = None if sp is None else in_wall(sp, o, Fl)
            if w:
                out.append((k + tag, 'wall', 'wall', N[o[0]], w[1], (o[1] // T, (o[2] - 1) // T), w[0], (w[1][0] * T + 8, w[1][1] * T + 16), (o[1], o[2])))
        out += tops(W, SP, N, k + tag, M, L, Fl)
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
