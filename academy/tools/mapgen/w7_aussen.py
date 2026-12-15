# -*- coding: utf-8 -*-
"""Outdoors, seventh group of sprites (NAMES: numbered after everything older, so no older number moves):

  1. Fences seen from the side. `fence` and `chainfence` only existed as a length running across the screen; a run going up
     the screen was the same piece stacked cell on cell. `<fence>_v` is the run seen along its line (posts and rails one
     behind the other, the last post down to the ground), `_vr/_vl` the corner where a run across turns down the screen,
     `_ur/_ul/_ut` the corner where a run coming down meets one across, `chainfence_gl/_gr` the posts of a gate with its
     leaf swung open. fences(M, SM) gives every such piece of a built map its right view, also the walls and fences of
     w3_town that already had a side view (`rim_..._s`) but were stacked in the districts.

  2. Umbra House as a building site (canon: the house is being put back in order). The house itself is b3_buildings
     (`b_umbra`, scaffold=True: scaffolding, net, the roof half stripped); here are the things standing round it (site_*),
     the house as it will look when the work is done (`b_umbra_done`), and umbra(M, SM), which lays out the yard and
     returns what changes when the story sets the flag UMBRA_FLAG:

         world.json  maps.umbra.states = { "<flag>": { drop: [[sprite, x, y] ...], add: [...], free: [[tx, ty] ...], shut: [...] } }

     academy/src/map-states.js applies it while the game runs: as soon as S.flags[<flag>] is true the pieces in `drop`
     leave the map, the ones in `add` appear, the cells in `free` can be walked on and the ones in `shut` cannot; when
     the flag is cleared everything comes back. The house keeps its cells and its door in both states. To switch by
     hand in the browser console:  S.flags.umbra_restored = true   (or  ppMapStates.set('umbra_restored', true)).
     Which point of the story sets the flag is not decided here.

  3. Houses built less deep. Every house of b3_buildings was made deeper (b3_buildings.depth_of); where a lane, water, a
     rock face or a named spot lies right behind one, areas.build_area (step 9) takes `<house>_d<N>` instead: the same
     house N tiles deep. SHALLOW lists the ones the maps need (printed by the build when one is missing).

    python3 w7_aussen.py out.png        contact sheet of the drawn pieces"""
import math
from pal import RAMP, tone, Img
import m3

UMBRA_MAP = 'umbra'
UMBRA_FLAG = 'umbra_restored'          # the story flag that shows the house restored (default: building site). Rename it here only.
UMBRA = 'b_umbra'                      # the building site (b3_buildings.specs)
UMBRA_DONE = 'b_umbra_done'            # the same house when the work is finished
DONE_DIRS = (0, 1, 7)                  # the directions the restored house is rendered in (the map uses one of them)

# (house, depth in tiles, direction 0..7) of every house that stands less deep somewhere than its kind is built
SHALLOW = [
    ('b_arcade', 3, 0), ('b_boatshed', 3, 0), ('b_boutique', 3, 0), ('b_cafe', 4, 1), ('b_cafeteria', 3, 1), ('b_cottage', 3, 7), ('b_faculty', 3, 7), ('b_gym', 3, 0),
    ('b_hut', 3, 0), ('b_inn', 3, 2), ('b_jobs', 3, 7), ('b_kitchen', 4, 1), ('b_library', 3, 0), ('b_lounge', 3, 2), ('b_pawn', 3, 1), ('b_planter', 3, 0), ('b_pool', 4, 7),
    ('b_shed', 3, 0), ('b_studio', 3, 0), ('house2', 3, 0),
    ('b_studio', 4, 0), ('b_gym', 4, 0), ('b_faculty', 4, 7), ('b_cafeteria', 4, 1), ('b_shed', 3, 1), ('b_council', 3, 2),
]

FENCES = ('fence', 'chainfence')
_FSUF = ('_v', '_vr', '_vl', '_ur', '_ul', '_ut')
SITE = ('site_sand', 'site_tub', 'site_barrow', 'site_slates', 'site_mixer', 'site_panel', 'site_panel_v', 'site_sign', 'site_toilet', 'site_wagon', 'site_bags', 'site_rubble')
_sfx = lambda k: '' if k == 0 else '_' + m3.DIRS[k]
NAMES = set(f + s for f in FENCES for s in _FSUF) | {'chainfence_gl', 'chainfence_gr'} | set(SITE) | set(UMBRA_DONE + _sfx(k) for k in DONE_DIRS) \
    | set('%s_d%d%s' % (b, n, _sfx(k)) for b, n, k in SHALLOW)
# a run going up the screen: which piece shows it from the side
SIDE_OF = {'fence': 'fence_v', 'chainfence': 'chainfence_v', 'lowwall': 'rim_fence_drystone_s', 'rim_wall_brick': 'rim_wall_brick_s', 'rim_wall_stone': 'rim_wall_stone_s',
           'rim_wall_plaster': 'rim_wall_plaster_s', 'rim_wall_tin': 'rim_wall_tin_s', 'rim_fence_white': 'rim_fence_white_s', 'rim_fence_plank': 'rim_fence_plank_s',
           'rim_fence_iron': 'rim_fence_iron_s'}


def C(r, i):
    return RAMP[r][max(0, min(len(RAMP[r]) - 1, int(i)))]


# ───────────────────────── fences ─────────────────────────
def _run(kind):
    """A run going up the screen, one cell long. Rows 0..15 show while another piece stands below it; under them the end of
    the run: its last post down to the ground (the convention of w4_edges)."""
    if kind == 'fence':                                       # two rails on posts, every post 8 px behind the next
        im = Img(16, 28)
        for y in range(0, 28):
            if y < 18:
                im.p(7, y, C('plank', 3)); im.p(8, y, C('plank', 2)); im.p(9, y, C('plank', 0))          # the rails, one behind the other
                if y % 8 in (2, 3):                           # a post head
                    for x in (6, 7, 8, 9):
                        im.p(x, y, C('plank', 3) if (y % 8 == 2 and x < 9) else C('plank', 1))
                elif y % 8 == 4:
                    im.p(7, y, C('plank', 1)); im.p(8, y, C('plank', 1))
            else:                                             # the last post from the front
                im.p(7, y, C('plank', 3 if y < 20 else 2)); im.p(8, y, C('plank', 1));
                if y in (20, 21, 24, 25):                     # rail ends
                    im.p(6, y, C('plank', 3 if y % 4 == 0 else 1)); im.p(9, y, C('plank', 0))
        return im
    im = Img(16, 34)                                          # chain link: the top tube, the mesh edge-on, a post every cell
    for y in range(0, 34):
        if y < 17:
            im.p(7, y, C('slate', 3)); im.p(8, y, C('slate', 1))
            if y % 2:
                im.p(9, y, C('cobble', 1))                    # the mesh hanging below the tube, seen along it
            if y in (14, 15, 16):                             # the head of the post this cell ends on
                im.p(6, y, C('slate', 3)); im.p(7, y, C('cobble', 3) if y == 14 else C('slate', 3)); im.p(8, y, C('slate', 2)); im.p(9, y, C('slate', 0))
        else:
            im.p(7, y, C('slate', 3 if y % 6 else 2)); im.p(8, y, C('slate', 1))
            if y % 2 and y < 32:
                im.p(9, y, C('cobble', 2 if y % 4 == 1 else 1))
    im.p(6, 33, C('slate', 0)); im.p(9, 33, C('slate', 0))
    return im


def _fence_set(kind, ew):
    """{suffix: Img} for a fence kind; `ew` is its length across the screen (16 px wide, standing on the bottom row)."""
    run = _run(kind)
    h = ew.h
    post = [run.get(x, run.h - 3) for x in range(16)]

    def across(im, x0, x1, top):
        for y in range(h):
            for x in range(x0, x1):
                c = ew.get(x, y)
                if c[3]:
                    im.p(x, top + y, c)

    def corner_post(im, top):
        for y in range(1, h):
            for x in (7, 8):
                im.p(x, top + y, C('plank', 3 if x == 7 else 1) if kind == 'fence' else C('slate', 3 if x == 7 else 1))
    out = {'_v': run}
    for suf, (x0, x1) in (('_vr', (8, 16)), ('_vl', (0, 8))):
        im = Img(16, h)
        across(im, x0, x1, 0)
        corner_post(im, 0)
        out[suf] = im
    for suf, (x0, x1) in (('_ur', (8, 16)), ('_ul', (0, 8)), ('_ut', (0, 16))):
        im = Img(16, 16 + h)
        for y in range(16):
            for x in range(16):
                c = run.get(x, y)
                if c[3]:
                    im.p(x, y, c)
        across(im, x0, x1, 16)
        corner_post(im, 16)
        out[suf] = im
    if kind == 'chainfence':                                  # gate posts: stouter, capped, the leaf swung open into the yard
        for suf, mirror in (('_gl', False), ('_gr', True)):
            im = Img(16, h + 14)
            top = 14
            X = (lambda x: 15 - x) if mirror else (lambda x: x)
            for y in range(h):
                for x in range(0, 12):
                    c = ew.get(X(x) if not mirror else X(x), y)
                    if c[3] and x < 11:
                        im.p(X(x), top + y, c)
            for y in range(-3, h):                            # the post
                for x in (11, 12, 13):
                    im.p(X(x), top + y, C('slate', 3 if x == 11 else 2 if x == 12 else 0))
            for x in (10, 11, 12, 13, 14):
                im.p(X(x), top - 4, C('cobble', 3)); im.p(X(x), top - 3, C('slate', 1))
            for i in range(11):                               # the open leaf: a frame running back from the post, seen along it
                y = top + 1 - i
                im.p(X(14), y, C('slate', 3)); im.p(X(15), y, C('slate', 1))
                if i % 2:
                    im.p(X(15), y + h - 4, C('cobble', 1))
            for y in range(top - 9, top + h - 12):
                im.p(X(14), y, C('slate', 2))
            out[suf] = im
    return out


def fences(M, SM):
    """Gives every fence and wall piece of the built map M the view that fits its neighbours (see the module text).
    Only names change; cells and collision stay as they are."""
    objs = M['objs']
    at = {}
    for i, (n, x, y) in enumerate(objs):
        if n in SIDE_OF and (x - 8) % 16 == 0 and y % 16 == 0:
            at[(x // 16, y // 16 - 1)] = (i, n)
    done = 0
    for (x, y), (i, n) in at.items():
        same = lambda dx, dy: at.get((x + dx, y + dy), (0, None))[1] == n
        N, S, E, W_ = same(0, -1), same(0, 1), same(1, 0), same(-1, 0)
        new = None
        if (N or S) and not (E or W_):
            new = SIDE_OF[n]
        elif n in FENCES and S and not N and (E != W_):
            new = n + ('_vr' if E else '_vl')
        elif n in FENCES and N and (E or W_):
            new = n + ('_ut' if E and W_ else '_ur' if E else '_ul')
        elif n in FENCES and (E != W_) and not N and not S and (n + '_gl') in SM:      # the end of a run at a gap of up to three cells: a gate
            d = 1 if W_ else -1
            gap = next((g for g in (2, 3, 4) if same(d * g, 0)), None)
            if gap and not any((x + d * g, y) in at for g in range(1, gap)):
                new = n + ('_gl' if d == 1 else '_gr')
        if new and new in SM:
            objs[i] = (new, objs[i][1], objs[i][2])
            done += 1
    return done


# ───────────────────────── the building site ─────────────────────────
def _px(im, rows, x0, y0, pal):
    """Draws rows of characters; pal maps a character to (ramp, tone index)."""
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch in pal:
                im.p(x0 + i, y0 + j, C(*pal[ch]))


def sand():
    """A heap of building sand with a shovel stuck in it."""
    im = Img(30, 18)
    for x in range(1, 29):
        hh = int(round(11 * math.sin(math.pi * (x - 0.5) / 29.0) ** 0.8))
        for k in range(hh):
            y = 16 - k
            lit = (x - 15) * -0.07 + k * 0.13
            im.p(x, y, tone('sand', 1.6 + lit + (0.5 if (x * 7 + y * 3) % 11 == 0 else 0) - (0.5 if (x * 5 + y * 9) % 13 == 0 else 0), x, y))
    for x in range(3, 27):                                    # spilled grains at its foot
        if (x * 5) % 7 < 3:
            im.p(x, 17, C('sand', 1))
    for i in range(9):                                        # the shovel
        im.p(20 + i // 3, 9 - i, C('plank', 3)); im.p(21 + i // 3, 9 - i, C('wood', 1))
    for x in (22, 23, 24):
        im.p(x, 0, C('wood', 2))
    for y in (9, 10, 11):
        for x in (19, 20, 21):
            im.p(x, y, C('slate', 3 if x == 19 else 2))
    im.outline()
    return im


def tub():
    """A rubber mortar tub, half full, a trowel on its rim."""
    im = Img(16, 11)
    for y in range(3, 10):
        k = (y - 3) // 3
        for x in range(1 + k, 15 - k):
            im.p(x, y, tone('dark', 2.8 - (x - 1) * 0.12 - (0.6 if y == 9 else 0), x, y))
    for x in range(1, 15):
        im.p(x, 2, C('dark', 3)); im.p(x, 3, C('cobble', 2 if (x * 3) % 5 else 3) if 2 <= x <= 13 else C('dark', 3))
    for x in range(3, 13):
        im.p(x, 4, C('cobble', 1 if x % 4 else 2))
    for i in range(5):                                        # the trowel
        im.p(9 + i, 2 - i // 2, C('white', 3 if i < 3 else 2))
    im.p(14, 0, C('plank', 2)); im.p(15, 0, C('plank', 1))
    im.outline()
    return im


def barrow():
    """A wheelbarrow with a load of rubble."""
    im = Img(28, 17)
    for x0, y0, w, h, mat in ((6, 1, 5, 4, 'cobble'), (10, 0, 5, 4, 'brick'), (14, 2, 4, 3, 'cobble'), (8, 3, 6, 3, 'rock')):
        for y in range(y0, y0 + h):
            for x in range(x0, x0 + w):
                im.p(x, y, tone(mat, 2.8 - (y - y0) * 0.5 - (0.6 if x == x0 + w - 1 else 0), x, y))
    for y in range(5, 11):                                    # the tray
        k = y - 5
        for x in range(3 + k, 21 - k // 2):
            im.p(x, y, tone('leaf', 2.6 - k * 0.22 + (0.5 if x < 5 + k else 0) - (0.7 if x > 18 - k // 2 else 0), x, y))
    for x in range(2, 22):
        im.p(x, 4, C('leaf', 3)); im.p(x, 5, C('leaf', 1))
    for i in range(9):                                        # the handles
        im.p(19 + i, 8 + i // 4, C('plank', 3)); im.p(19 + i, 9 + i // 4, C('wood', 1))
    for y in range(11, 16):                                   # the legs
        im.p(17, y, C('slate', 2)); im.p(18, y, C('slate', 0))
    for dy in range(-3, 4):                                   # the wheel
        for dx in range(-3, 4):
            d = dx * dx + dy * dy
            if d <= 10:
                im.p(6 + dx, 13 + dy, C('dark', 1) if d > 4 else C('slate', 3 if dx + dy < 0 else 2))
    im.outline()
    return im


def slates():
    """A pallet of new roof slates, strapped, a few leaning against it."""
    im = Img(22, 20)
    for y in range(3, 15):
        for x in range(2, 18):
            im.p(x, y, tone('slate', (3.0 if y % 2 else 1.6) - (x - 2) * 0.05 - (0.8 if x > 15 else 0), x, y))
    for x in range(2, 18):
        im.p(x, 2, C('slate', 3)); im.p(x, 1, C('cobble', 3) if x % 4 else C('slate', 3))
    for x in (6, 13):                                         # straps
        for y in range(1, 15):
            im.p(x, y, C('yellow', 2 if y % 3 else 1))
    for x in range(1, 19):                                    # the pallet
        im.p(x, 15, C('plank', 3)); im.p(x, 16, C('plank', 1) if (x // 5) % 2 else C('dark', 1)); im.p(x, 17, C('plank', 2)); im.p(x, 18, C('wood', 0))
    for i in range(8):                                        # three slates leaning
        for x in (18, 19, 20):
            im.p(x + (0 if i > 3 else 0), 10 + i, C('slate', 3 if x == 18 else 2 if x == 19 else 0))
    im.outline()
    return im


def mixer():
    """A small cement mixer: tilted drum on a tubular frame, two wheels, a motor box."""
    im = Img(26, 26)
    for y in range(2, 16):                                    # the drum, mouth to the upper left
        for x in range(4, 20):
            dx, dy = (x - 11.5) / 8.0, (y - 9) / 7.0
            if dx * dx + dy * dy <= 1:
                l = -(dx * 0.6 + dy * 0.8)
                im.p(x, y, tone('orange', 1.9 + l * 1.4 - (0.7 if (x + y) % 5 == 0 and l < 0 else 0), x, y))
    for y in range(3, 9):                                     # the mouth and the wet mix inside
        for x in range(5, 12):
            dx, dy = (x - 8) / 3.5, (y - 5.5) / 3.0
            if dx * dx + dy * dy <= 1:
                im.p(x, y, C('dark', 1) if dx * dx + dy * dy > 0.45 else C('cobble', 2 if (x + y) % 2 else 1))
    for x in range(4, 20):                                    # the toothed ring round the drum
        y = 11 + (x - 4) // 5
        if 0 <= y < 26:
            im.p(x, y, C('slate', 3 if x % 2 else 1))
    for y in range(13, 22):                                   # the frame and the motor box
        im.p(8, y, C('slate', 3)); im.p(9, y, C('slate', 1)); im.p(16, y, C('slate', 3)); im.p(17, y, C('slate', 1))
    for y in range(14, 21):
        for x in range(18, 24):
            im.p(x, y, tone('yellow' if False else 'gold', 2.6 - (x - 18) * 0.25 - (y - 14) * 0.1, x, y))
    for x in range(19, 23):
        if x % 2:
            im.p(x, 16, C('dark', 1)); im.p(x, 18, C('dark', 1))
    for x in range(4, 22):
        im.p(x, 21, C('slate', 2)); im.p(x, 22, C('slate', 0))
    for cx in (7, 19):                                        # wheels
        for dy in range(-2, 3):
            for dx in range(-2, 3):
                if dx * dx + dy * dy <= 5:
                    im.p(cx + dx, 23 + dy, C('dark', 1) if dx * dx + dy * dy > 1 else C('white', 2))
    im.outline()
    return im


def panel(side=False):
    """A steel site-fence panel on concrete feet: galvanised frame, mesh; `side`: the panel seen along its line."""
    if side:
        im = Img(16, 38)
        for y in range(0, 38):
            if y < 17:
                im.p(7, y, C('white', 3)); im.p(8, y, C('white', 1))
                if y % 2 == 0:
                    im.p(9, y, C('white', 0))
                if y in (15, 16):
                    im.p(6, y, C('white', 3)); im.p(9, y, C('white', 0))
            elif y < 34:
                im.p(7, y, C('white', 3 if y % 5 else 2)); im.p(8, y, C('white', 1))
                if y % 2 == 0:
                    im.p(9, y, C('white', 0))
        for y in range(34, 38):                               # the concrete foot
            for x in range(4, 12):
                im.p(x, y, tone('cobble', 3.0 - (x - 4) * 0.25 - (y - 34) * 0.4, x, y))
        im.outline()
        return im
    im = Img(16, 24)
    for y in range(2, 21):
        for x in range(0, 16):
            frame = x in (0, 15) or y in (2, 3, 20)
            if frame:
                im.p(x, y, C('white', 3 if (x == 0 or y == 2) else 1))
            elif x % 3 == 1:
                im.p(x, y, C('white', 2 if y % 2 else 1))
            elif y % 6 == 5:
                im.p(x, y, C('white', 1))
    for x0 in (0, 11):                                        # feet
        for y in range(20, 24):
            for x in range(x0, x0 + 5):
                im.p(x, y, tone('cobble', 3.0 - (x - x0) * 0.3 - (y - 20) * 0.5, x, y))
    return im


def sitesign():
    """A site-fence panel with the warning board clipped to it (yellow, a black triangle; the paint has run to rust)."""
    im = panel()
    for y in range(6, 16):
        for x in range(2, 14):
            edge = x in (2, 13) or y in (6, 15)
            im.p(x, y, C('dark', 1) if edge else tone('yellow', 2.6 - (y - 6) * 0.06, x, y))
    _px(im, ['...##...', '..#..#..', '..#.##..', '.#..#.#.', '.#....#.', '########'], 4, 8, {'#': ('dark', 0)})
    for x, y in ((3, 14), (11, 13), (12, 14), (5, 7)):        # rust
        im.p(x, y, C('brick', 1))
    return im


def toilet():
    """A portable site toilet."""
    im = Img(18, 34)
    for y in range(5, 32):
        for x in range(1, 17):
            v = 2.6 - (x - 1) * 0.07 + (0.5 if x < 3 else 0) - (0.8 if x > 14 else 0)
            if y in (5, 6):
                v += 0.6
            im.p(x, y, tone('blue', v, x, y))
    for x in range(0, 18):                                    # the roof cap, white, slightly domed
        im.p(x, 4, C('white', 2 if x < 14 else 1)); im.p(x, 3, C('white', 3 if 1 <= x <= 12 else 2))
    for x in range(2, 16):
        im.p(x, 2, C('white', 3 if x < 11 else 2))
    for y in range(9, 30):                                    # the door
        for x in range(4, 13):
            edge = x in (4, 12) or y in (9, 29)
            im.p(x, y, C('blue', 0) if edge else tone('blue', 3.2 - (x - 4) * 0.1 - (0.5 if y > 22 else 0), x, y))
    for x in range(6, 11):                                    # vent slits, the latch (green: free)
        im.p(x, 11, C('blue', 0)); im.p(x, 13, C('blue', 0))
    im.p(11, 19, C('white', 3)); im.p(11, 20, C('leaf', 3)); im.p(10, 20, C('white', 2))
    for x in range(0, 18):                                    # the skid
        im.p(x, 32, C('slate', 2 if x % 5 else 3)); im.p(x, 33, C('dark', 1))
    im.outline()
    return im


def wagon():
    """A builders' site trailer: boarded body under a curved tin roof, a door with steps, a window, a stove pipe, a draw bar."""
    im = Img(60, 44)
    for y in range(10, 34):                                   # the body
        for x in range(8, 54):
            v = 2.5 - (0.9 if (x - 8) % 6 == 5 else 0) + (0.4 if (x - 8) % 6 == 0 else 0) - (y - 10) * 0.015 - (0.7 if x > 50 else 0) + (0.5 if x < 10 else 0)
            im.p(x, y, tone('leaf', v, x, y))
    for x in range(6, 56):                                    # the roof: a shallow barrel
        hh = int(round(5 * math.sin(math.pi * (x - 6) / 49.0) ** 0.6)) + 2
        for k in range(hh):
            im.p(x, 10 - k, tone('white', 2.9 - k * 0.0 - (x - 6) * 0.02 - (1.0 if (x - 6) % 9 == 8 else 0) - (0.9 if k == 0 else 0), x, 10 - k))
    for y in range(1, 6):                                     # stove pipe with a cowl
        im.p(44, y, C('slate', 3)); im.p(45, y, C('slate', 1))
    for x in (43, 44, 45, 46):
        im.p(x, 0, C('slate', 2))
    for y in range(15, 33):                                   # the door
        for x in range(14, 24):
            edge = x in (14, 23) or y == 15
            im.p(x, y, C('wood', 0) if edge else tone('plank', 2.5 - (0.8 if (x - 14) % 3 == 0 else 0) - (0.4 if y > 26 else 0), x, y))
    im.p(21, 24, C('gold', 3)); im.p(21, 25, C('gold', 1))
    for y in range(15, 24):                                   # the window: blue-grey glass (never the `glass` ramp: that lights up at night)
        for x in range(32, 46):
            edge = x in (32, 45, 38, 39) or y in (15, 23)
            im.p(x, y, C('white', 3 if x < 39 else 2) if edge else C('slate', 3 if (x + y) < 60 else 2))
    for x in range(31, 47):
        im.p(x, 24, C('white', 2)); im.p(x, 25, C('leaf', 0))
    for x in range(8, 54):                                    # the chassis
        im.p(x, 34, C('slate', 2)); im.p(x, 35, C('slate', 0))
    for cx in (17, 45):                                       # wheels
        for dy in range(-4, 5):
            for dx in range(-4, 5):
                d = dx * dx + dy * dy
                if d <= 18:
                    im.p(cx + dx, 38 + dy, C('dark', 1 if d > 7 else 2) if d > 4 else C('white', 2 if dx + dy < 0 else 1))
    for i in range(3):                                        # steps under the door
        for x in range(13 + i, 26 - i):
            im.p(x, 34 + i * 3, C('plank', 3)); im.p(x, 35 + i * 3, C('wood', 1))
    for x in range(0, 8):                                     # the draw bar, resting on a block
        im.p(x, 36, C('slate', 3)); im.p(x, 37, C('slate', 1))
    for y in range(38, 43):
        im.p(1, y, C('plank', 2)); im.p(2, y, C('plank', 1)); im.p(3, y, C('wood', 0))
    im.outline()
    return im


def bags():
    """Cement sacks, stacked crosswise."""
    im = Img(18, 13)
    for j, (x0, y0, w) in enumerate(((1, 8, 8), (9, 8, 8), (5, 4, 8), (2, 0, 7))):
        for y in range(y0, y0 + 4):
            for x in range(x0, x0 + w):
                v = (3.0 if y == y0 else 2.2 if y < y0 + 3 else 1.2) - (0.7 if x == x0 + w - 1 else 0) + (0.3 if x == x0 else 0)
                im.p(x, y, tone('plaza', v, x, y))
        for x in range(x0 + 2, x0 + w - 2):
            im.p(x, y0 + 2, C('blue', 1 if (x + j) % 2 else 2))   # the printed band
    im.outline()
    return im


def rubble():
    """Broken slates, old roof timbers and laths thrown down in a heap."""
    im = Img(28, 15)
    for x in range(1, 27):
        hh = int(round(8 * math.sin(math.pi * (x - 0.5) / 27.0) ** 0.7))
        for k in range(hh):
            y = 13 - k
            r = (x * 7 + y * 13) % 17
            mat = 'slate' if r < 8 else 'rock' if r < 12 else 'cobble'
            im.p(x, y, tone(mat, 1.6 + k * 0.16 - (x - 14) * 0.05 + (0.9 if r in (0, 9) else 0) - (0.8 if r in (5, 13) else 0), x, y))
    for (x0, y0, x1, y1) in ((3, 9, 15, 3), (12, 11, 25, 6), (8, 12, 20, 9)):       # timbers sticking out
        n = max(abs(x1 - x0), abs(y1 - y0))
        for i in range(n + 1):
            x, y = int(round(x0 + (x1 - x0) * i / n)), int(round(y0 + (y1 - y0) * i / n))
            im.p(x, y, C('plank', 3)); im.p(x, y + 1, C('wood', 1))
    for x in range(2, 26):
        if (x * 3) % 5 < 2:
            im.p(x, 14, C('slate', 1))
    im.outline()
    return im


def site_sprites():
    """(name, Img, foot in tiles)"""
    return [('site_sand', sand(), (2, 1)), ('site_tub', tub(), (1, 1)), ('site_barrow', barrow(), (2, 1)), ('site_slates', slates(), (1, 1)), ('site_mixer', mixer(), (2, 1)),
            ('site_panel', panel(), (1, 1)), ('site_panel_v', panel(True), (1, 1)), ('site_sign', sitesign(), (1, 1)), ('site_toilet', toilet(), (1, 1)),
            ('site_wagon', wagon(), (4, 2)), ('site_bags', bags(), (1, 1)), ('site_rubble', rubble(), (2, 1))]


# ───────────────────────── house models ─────────────────────────
def ctors():
    """{house: (factory, args, kwargs, door)} for every house built by b3_buildings (its own, w2_sprites', w3_town's)."""
    import b3_buildings as B3, w2_sprites, w3_town
    B3.specs()
    out = {n: (fn, a, k, d) for n, (fn, a, k, d) in B3.ARGS.items()}
    for name, door, dirs, a, k in w2_sprites.house_specs():
        out[name] = (B3.building3, a, k, door)
    for L in w3_town.QUARTER.values():
        for n, w, a, k in L:
            out[n] = (B3.building3, (w,) + tuple(a), k, True)
            out[n + 'x'] = (B3.building3, (w,) + tuple(a), k, False)
    return out


def model_of(base, n, CT=None):
    """The house `base` built n tiles deep (with the plan of its first outline, so the maps place it as they place the house itself)."""
    import b3_buildings as B3
    fn, a, k, door = (CT or ctors())[base]
    if fn is B3.bungalow3:
        M = fn(*a, thin=(n <= 2), **k)
    else:
        M = fn(*a, depth=n * 16 - 4, **{kk: v for kk, v in k.items() if kk != 'depth'})
    if not getattr(M, 'plan', None):                          # as deep as it first was: it is its own plan
        f = ((M.foot[0] + M.foot[2]) / 2.0, M.foot[3])
        M.plan = (M, f, f)
    return M


def umbra_done():
    import b3_buildings as B3
    fn, a, k, door = ctors()[UMBRA]
    return fn(*a, **dict(k, scaffold=False, flowers='white'))


def models():
    """[(name, factory)] of this module's houses, for contact sheets."""
    return [(UMBRA_DONE, umbra_done)] + [('%s_d%d' % (b, n), (lambda b=b, n=n: model_of(b, n))) for b, n in sorted(set((b, n) for b, n, k in SHALLOW))]


def register(reg0):
    import b3_buildings as B3

    def reg(name, im, foot=(1, 1), flat=False, door=False):
        assert name in NAMES, name
        reg0(name, im, foot, flat=flat, door=door)
    CT = ctors()
    spec = [(UMBRA_DONE, UMBRA, umbra_done(), True, DONE_DIRS)]
    for b, n in sorted(set((b, n) for b, n, k in SHALLOW)):
        spec.append(('%s_d%d' % (b, n), b, model_of(b, n, CT), CT[b][3], tuple(sorted(k for b2, n2, k in SHALLOW if (b2, n2) == (b, n)))))
    B3._ONLY = {i: s[4] for i, s in enumerate(spec)}
    done = B3.render_all([s[2] for s in spec])
    B3._ONLY = None
    for i, (name, base, M, door, dirs) in enumerate(spec):
        M.render = (lambda k, outline=True, i=i: done[(i, k)])
        m3.register8(reg, name, M, door=door, dirs=dirs)
        del M.render
        for k in dirs:
            m3.EXTRA[name + _sfx(k)]['base'] = base
    import objects as O
    for kind in FENCES:
        ew = O.SPRITES[kind]['im'] if kind in O.SPRITES else getattr(O, kind)()
        for suf, im in _fence_set(kind, ew).items():
            reg(kind + suf, im)
    for name, im, foot in site_sprites():
        reg(name, im, foot)


# ───────────────────────── the yard of Umbra House ─────────────────────────
# the yard, in cells relative to the house door (the door of the house as the map has turned it: it faces south-west on the
# built map, the lane runs from it down to the gate). (piece, dx, dy) = left cell and the row it stands on.
SITE_YARD = [
    ('site_wagon', -7, 6), ('site_toilet', -7, 2), ('site_sand', -6, -2), ('site_mixer', -6, 0), ('site_tub', -4, -3), ('site_bags', -5, 1), ('site_barrow', -5, 3),
    ('site_slates', -3, -5), ('site_slates', -2, 5), ('planks', -6, -5),
    ('site_panel', -3, 6), ('site_sign', -2, 6), ('site_sign', 5, 6), ('site_panel', 6, 6), ('site_panel', 7, 6),
    ('rim_skip_orange', 8, 4), ('site_rubble', 9, 1), ('site_slates', 9, -2), ('planks', 10, -5), ('site_bags', 10, 3), ('site_tub', 7, 3),
]
# ... and what stands there once the work is done: beds along the lane, tubs by the door, a bench
TIDY_YARD = [
    ('planter_white', -3, 0), ('planter_white', 1, 3),                                              # either side of the door
    ('bed_white', 1, 4), ('bed_purple', 1, 5), ('bed_white', 6, 5),                                  # along the lane down to the gate
    ('bench', -6, 0), ('bed_purple', -5, -3), ('bed_white', -5, 3),                                  # the lawn on the left
    ('bench', 9, 5), ('bed_white', 10, -4), ('bed_purple', 10, 5),                                   # ... and on the right, clear of the house and of its shade
]
# the site fence goes with the site: the restored house stands behind iron railings on a stone kerb (same cells)
TIDY_FENCE = {'chainfence_v': 'rim_fence_iron_s'}
TIDY_FENCE_REST = 'rim_fence_iron'


def umbra(M, SM, reach, keep=()):
    """Lays out the building site on the built map M and returns {UMBRA_FLAG: {'drop', 'add', 'free', 'shut'}} (see the module
    text). Every piece stands on open grass that nothing needs: `keep` (cells of doors, places, named spots) and every cell
    from which something is reached stay open, in both states (checked with `reach`, the walk from the map's edges)."""
    from tiles import TI
    objs, block, terr = M['objs'], M['block'], M['terr']
    W, H = M['w'], M['h']
    hi = next((i for i, o in enumerate(objs) if m3.EXTRA.get(o[0], {}).get('base') == UMBRA), None)
    if hi is None:
        print('umbra: no house on the map')
        return None
    hn, hx, hy = objs[hi]
    k = m3.EXTRA[hn]['dir']
    dn = UMBRA_DONE + _sfx(k)
    if hn != UMBRA + _sfx(k) or dn not in SM:
        print('umbra: no restored house for', hn, '(w7_aussen.DONE_DIRS; the house must stand at its full depth)')
        return None
    d0 = next(d for d in M['doors'] if m3.EXTRA.get(d[0], {}).get('base', d[0]) == UMBRA)
    dx, dy = d0[2], d0[3]
    need = set(keep) | {(dx, dy), (dx - d0[4], dy - d0[5])}
    for xx in range(dx - 2, dx + 2):                          # the doorstep stays clear
        for yy in range(dy - 1, dy + 3):
            need.add((xx, yy))
    lawn = (TI['grass'], TI['meadow'], TI['shade'])
    base = reach(M)

    def lay(plan):
        """-> [(name, x, y, cells)] of the pieces of `plan` that find room; the map is left as it was."""
        out, took = [], set()
        for name, ox, oy in plan:
            if name not in SM:
                continue
            m = SM[name]
            fw, fd = max(1, m[4]), max(1, m[5])
            tx, ty = dx + ox, dy + oy
            cs = [(x, y) for y in range(ty - fd + 1, ty + 1) for x in range(tx, tx + fw)]
            if any(not (0 < x < W - 1 and 0 < y < H - 1) or block[y][x] or terr[y][x] not in lawn or (x, y) in need or (x, y) in took for x, y in cs):
                print('umbra: no room for', name, (tx, ty))
                continue
            for x, y in cs:
                block[y][x] = True
            if (base - reach(M)) - took - set(cs):            # it would shut something in
                for x, y in cs:
                    block[y][x] = False
                print('umbra: would block the way:', name, (tx, ty))
                continue
            took.update(cs)
            out.append((name, tx * 16 + 8 * fw, ty * 16 + 16, cs))
        for x, y in took:
            block[y][x] = False
        return out, took
    tidy, tcells = lay(TIDY_YARD)
    site, scells = lay(SITE_YARD)
    for x, y in scells:                                       # the map as it is built: the building site
        block[y][x] = True
    gone = [o for o in objs if o[0].startswith(('flowers_', 'tallgrass', 'fern', 'mushrooms', 'tuft')) and (o[1] // 16, (o[2] - 1) // 16) in (scells | tcells)]
    objs[:] = [o for o in objs if o not in gone] + [(n, x, y) for n, x, y, cs in site]
    fence = [o for o in objs if o[0].startswith('chainfence') and abs(o[1] // 16 - dx) < 16 and abs(o[2] // 16 - dy) < 12]
    rail = [(TIDY_FENCE.get(n, TIDY_FENCE_REST), x, y) for n, x, y in fence]
    if any(n not in SM for n, x, y in rail):
        fence, rail = [], []
    return {UMBRA_FLAG: {'drop': [(hn, hx, hy)] + [(n, x, y) for n, x, y, cs in site] + fence, 'add': [(dn, hx, hy)] + [(n, x, y) for n, x, y, cs in tidy] + rail,
                         'free': [list(c) for c in sorted(scells)], 'shut': [list(c) for c in sorted(tcells)]}}


if __name__ == '__main__':
    import sys
    import objects as O
    from PIL import Image
    L = site_sprites()
    for kind in FENCES:
        for suf, im in _fence_set(kind, getattr(O, kind)()).items():
            L.append((kind + suf, im, (1, 1)))
    sheet = Image.new('RGBA', (sum(im.w + 8 for _, im, _ in L) + 8, max(im.h for _, im, _ in L) + 16), (98, 168, 74, 255))
    x = 8
    for name, im, foot in L:
        sheet.alpha_composite(im.im, (x, sheet.size[1] - 8 - im.h))
        x += im.w + 8
    sheet.resize((sheet.size[0] * 4, sheet.size[1] * 4), Image.NEAREST).save(sys.argv[1])
    print(len(L), 'sprites')
