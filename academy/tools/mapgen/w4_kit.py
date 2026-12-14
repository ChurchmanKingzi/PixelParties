# -*- coding: utf-8 -*-
"""A building kit on top of m3: houses are put together from `units` (one rectangular body with its own facade, roof
and attachments). Several units side by side in one model make a terrace with party walls, staggered fronts and
roofs of different heights; units in separate models, each knowing the others as unseen occluders, make L- and
U-shaped buildings whose wings sort correctly against a figure standing in the yard.

    row([dict(w=3, fl=3, wtex='timber', roof='gy', g='DW'), ...])       -> (model, info)

Units are described by keywords (all optional):
    w        width in tiles            dt     depth in tiles (of the whole row)      set    front set back by n pixels
    fl       floors                    hg/hf  height of the ground / an upper floor
    wall, wtex        colour ramp and material of the walls: plaster brick stone board rubble shingle tin plankv concrete
    wall2, wtex2      the same for the upper floors;  timber=True lays half-timbering over the upper floors (timber=2: all)
    roof     gx (eaves to the street) gy (gable to the street) step (stepped gable) hip mansard pult pultb flat terrace
             saw (north-light sheds) monitor (ridge lantern) battlement none
    rmat, rcol        roof covering (tile slate thatch tin shingle felt) and its ramp;  hr = roof height
    g        ground floor, one letter per bay: W window, D door, d door without a room behind it, S shop window, G hall gate,
             g hall gate (shut), P passage through the house, A arcade bay, N narrow window, I grid window, . blank wall
    up       upper floors (a string for all, or one per floor): W window, B oriel, L balcony door with balcony, H loading
             hatch, O round window, N narrow window, I grid window, . blank
    awn, sign, shutter, flowers, trim, base (plinth ramp), jetty (pixels the upper floors overhang), stilts (height),
    veranda (colour of its roof), stair ('l'/'r': outside stair to the upper floor), dormers, chim, hoist, turret, clock

Only palette ramps (pal.RAMP) are used; window glass uses the 'glass' ramp so the night sheets light it."""
import math
from pal import RAMP, tone, vnoise, Img
import objects as O
import big
import m3
import b3_buildings as B3

_h, _s = vnoise(91)
T = m3.img_tex
HIDE = lambda u, v: None
MARK = lambda u, v: (255, 0, 255)

O.ICONS.update({
    'pretzel': ['.##.##.', '#..#..#', '#..#..#', '.#.#.#.', '..#.#..', '.#.#.#.', '#######'],
    'letter': ['.......', '#######', '##...##', '#.#.#.#', '#..#..#', '#.....#', '#######'],
    'anvil': ['.......', '######.', '.#####.', '..###..', '..###..', '.#####.', '#######'],
    'scale': ['...#...', '#######', '#..#..#', '###.###', '...#...', '...#...', '.#####.'],
    'saw': ['......#', '.....##', '....###', '...####', '..#####', '.######', '##.#.#.'],
    'barrel': ['.#####.', '#######', '#.....#', '#######', '#.....#', '#######', '.#####.'],
    'wheel': ['.#####.', '#..#..#', '#..#..#', '#######', '#..#..#', '#..#..#', '.#####.'],
    'key': ['.###...', '#...#..', '#...#..', '.###...', '..#....', '..###..', '..##...'],
    'shoe': ['.......', '.##....', '.##....', '.###...', '.#####.', '#######', '#######'],
    'loaf': ['.......', '.#####.', '#.#.#.#', '#######', '#######', '.#####.', '.......'],
})


def C(r, i):
    return RAMP[r][i]


class M4(B3.Model3):
    """Model with ghost solids: they hide what lies behind them but are not drawn and throw no shadow of their own
    (the other parts of an L- or U-shaped building, which are sprites of their own)."""

    def __init__(self):
        B3.Model3.__init__(self)
        self.ghost = False
        self.ghosts = set()

    def poly(self, planes, bbox):
        if self.ghost:
            planes = [(a, b, c, d, HIDE) for a, b, c, d, t in planes]
            self.ghosts.add(len(self.prims))
        B3.Model3.poly(self, planes, bbox)

    def _round(self, kind, P, bb):
        if self.ghost:
            P = tuple(HIDE if callable(v) or (i >= 5 and v is None) else v for i, v in enumerate(P))
            self.ghosts.add(len(self.prims))
        self.prims.append((kind, P, bb))

    def cyl(self, cx, cy, z, r, h, tex=None, top=None):
        self._round('cyl', (cx, cy, z, r, h, tex, top or tex), (cx - r, cy - r, z, cx + r, cy + r, z + h))

    def cone(self, cx, cy, z, r, h, tex=None):
        self._round('cone', (cx, cy, z, r, h, tex), (cx - r, cy - r, z, cx + r, cy + r, z + h))

    def dome(self, cx, cy, z, r, h, tex=None):
        self._round('dome', (cx, cy, z, r, h, tex), (cx - r, cy - r, z, cx + r, cy + r, z + h))

    def render(self, k=0, outline=True):
        im, foot = B3.Model3.render(self, k, outline)
        if not self.ghosts:
            return im, foot
        full = self.prims
        # where a ghost is the nearest solid nothing of this sprite may show, least of all a shadow
        swap = []
        for i, (kind, P, bb) in enumerate(full):
            tx = MARK if i in self.ghosts else HIDE
            if kind == 'poly':
                swap.append((kind, [(a, b, c, d, tx) for a, b, c, d, t in P], bb))
            else:
                swap.append((kind, tuple(tx if j >= 5 else v for j, v in enumerate(P)), bb))
        self.prims = swap
        gm, _ = m3.Model.render(self, k, False)
        self.prims = [p for i, p in enumerate(full) if i not in self.ghosts]
        own, _ = m3.Model.render(self, k, False)                 # the part alone: its own shadow
        self.prims = full
        cut = _bottom(full, self.foot, k) - _bottom([p for i, p in enumerate(full) if i not in self.ghosts], self.foot, k)
        if cut > 0:                                             # ghosts in front of the part: the sprite ends at its own front edge
            c2 = Img(im.w, im.h - cut)
            c2.im = im.im.crop((0, 0, im.w, im.h - cut))
            c2.px = c2.im.load()
            im = c2
            g2 = Img(gm.w, gm.h - cut)
            g2.im = gm.im.crop((0, 0, gm.w, gm.h - cut))
            g2.px = g2.im.load()
            gm = g2
        ox, oy = (im.w - own.w) // 2, im.h - own.h
        for y in range(im.h):
            for x in range(im.w):
                c = im.px[x, y]
                if c == m3.SHADOW:
                    im.px[x, y] = (0, 0, 0, 0)
                    c = im.px[x, y]
                if c[3] == 0 and gm.px[x, y][:3] != (255, 0, 255):
                    xx, yy = x - ox, y - oy
                    if 0 <= xx < own.w and 0 <= yy < own.h and own.px[xx, yy] == m3.SHADOW:
                        im.px[x, y] = m3.SHADOW
        return im, foot


def _bottom(prims, foot, k=0):
    """The screen row just below everything, as m3.Model.render counts it (only straight views)."""
    th = k * math.pi / 4
    c, sn = float(round(math.cos(th))), float(round(math.sin(th)))
    v = [sn * x + c * y - p[2][2] for p in prims for x in (p[2][0], p[2][3]) for y in (p[2][1], p[2][4])]
    fy = max(sn * x + c * y for x in (foot[0], foot[2]) for y in (foot[1], foot[3]))
    return int(math.ceil(max(fy, max(v)) - 1e-6)) + 1


# ───────────────────────── wall materials ─────────────────────────
def mtone(kind):
    """Tone offset of a wall material at (x, y); y counts up from the ground so courses line up between houses."""
    if kind in ('plaster', 'brick', 'board', 'stone'):
        return big.wall_tex(kind)
    if kind == 'rubble':
        def f(x, y):
            r = y // 6
            pw = 7 + (r * 5) % 5
            o = (r * 11) % pw
            if y % 6 == 0 or (x + o) % pw == 0:
                return -1.2
            return (_h((x + o) // pw + r * 31, r) - 0.5) * 1.3 + (0.4 if y % 6 == 5 else 0)
        return f
    if kind == 'shingle':
        def f(x, y):
            r = y // 4
            xx = (x + (r % 2) * 3) % 6
            return -1.0 if xx == 0 else (-0.7 if y % 4 == 0 else 0.5 if y % 4 == 3 else (0.3 if _h(x // 6 + r * 7, r) > 0.7 else 0))
        return f
    if kind == 'tin':
        return lambda x, y: (-0.9 if x % 4 == 0 else 0.5 if x % 4 == 1 else 0) - (0.6 if y % 26 == 0 else 0)
    if kind == 'plankv':
        return lambda x, y: (-0.9 if x % 5 == 0 else 0.4 if x % 5 == 1 else 0) - (0.4 if _h(x // 5, y // 9) > 0.85 and y % 9 == 0 else 0)
    if kind == 'concrete':
        return lambda x, y: (-0.6 if y % 13 == 0 or x % 29 == 0 else 0) - (0.4 if _h(x // 3, y // 6) > 0.9 else 0)
    return big.wall_tex('plaster')


def mat(im, x0, y0, w, h, ramp, kind, base=2.3, hgt=None):
    f = mtone(kind)
    hgt = hgt if hgt is not None else y0 + h
    for y in range(h):
        for x in range(w):
            im.p(x0 + x, y0 + y, tone(ramp, base + f(x0 + x, hgt - (y0 + y)), x0 + x, y0 + y))
    if kind == 'tin':                                          # rust runs
        for i in range(w * h // 90):
            x, y = int(_h(i, w + 3) * w), int(_h(i, h + 5) * h)
            for k in range(1 + int(_h(i, 9) * 4)):
                if y + k < h:
                    im.p(x0 + x, y0 + y + k, tone('tile', 1.4 + k * 0.3, x, y))


def wfn(ramp, kind, base=2.2):
    f = mtone(kind)
    return lambda u, v: (ramp, base + f(int(u), int(v)))


def timbers(im, x0, y0, w, h, posts=None, rail=True, brace=True, col='wood'):
    """Half-timbering over a panel: sill and plate, posts, a rail and braces in the end fields."""
    dk, lt = C(col, 0), C(col, 1)
    posts = posts or [x0 + int(round(i * (w - 2) / max(1, round(w / 13.0)))) for i in range(max(1, int(round(w / 13.0))) + 1)]

    def hb(y):
        for x in range(x0, x0 + w):
            im.p(x, y, lt)
            im.p(x, y + 1, dk)
    hb(y0)
    hb(y0 + h - 2)
    if rail and h > 22:
        hb(y0 + h // 2 - 1)
    for px in posts:
        for y in range(y0, y0 + h):
            im.p(px, y, lt)
            im.p(px + 1, y, dk)
    if brace and len(posts) > 1 and h >= 12:
        for (a, b, sgn) in ((posts[0] + 2, posts[1], 1), (posts[-2] + 2, posts[-1], -1)):
            n = b - a
            y1 = y0 + (h // 2 if rail and h > 22 else 2)
            hh = y0 + h - 2 - y1
            for i in range(hh):
                x = a + (i * n // max(1, hh) if sgn > 0 else n - 1 - i * n // max(1, hh))
                im.p(x, y1 + i, dk)
                im.p(x + 1, y1 + i, lt)
    return posts


def shopwin(im, x, y, w, h=18, frame='white'):
    for yy in range(h):
        for xx in range(w):
            fr = xx in (0, 1, w - 2, w - 1) or yy in (0, 1, h - 1) or (w > 20 and xx in (w // 2 - 1, w // 2)) or yy == 5
            if fr:
                im.p(x + xx, y + yy, C(frame, 3 if xx < w // 2 else 2))
            else:
                im.p(x + xx, y + yy, tone('glass', 0.7 + (1.6 if xx + yy < w * 0.55 else 0) + (0.8 if (xx - yy) % 11 == 0 else 0), x + xx, y + yy))
    for i in range(3, w - 4, 4):                                # what is on show
        c = ('red', 'yellow', 'white', 'orange', 'teal')[(i + x) % 5]
        im.p(x + i, y + h - 3, C(c, 3))
        im.p(x + i + 1, y + h - 3, C(c, 2))
        im.p(x + i, y + h - 2, C(c, 1))
    for xx in range(-1, w + 1):
        im.p(x + xx, y + h, C('cobble', 3))
        im.p(x + xx, y + h + 1, C('cobble', 1))


def gridwin(im, x, y, w, h):
    for yy in range(h):
        for xx in range(w):
            fr = xx in (0, w - 1) or yy in (0, h - 1) or xx % 5 == 0 or yy % 5 == 0
            im.p(x + xx, y + yy, C('slate', 1) if fr else tone('glass', 0.9 + (1.4 if (xx + yy) % 13 < 5 else 0), x + xx, y + yy))
    for xx in range(-1, w + 1):
        im.p(x + xx, y + h, C('cobble', 2))


def roundwin(im, cx, cy, r=4):
    for yy in range(-r - 1, r + 2):
        for xx in range(-r - 1, r + 2):
            q = xx * xx + yy * yy
            if q <= (r + 1) ** 2:
                im.p(cx + xx, cy + yy, C('white', 3 if xx + yy < 0 else 2) if q > (r - 0.5) ** 2 or xx == 0 or yy == 0 else tone('glass', 1.0 + (1.5 if xx + yy < 0 else 0), cx + xx, cy + yy))


def gatedoor(im, x, y, w, h, ramp='plank', open_=False):
    """A hall gate: two leaves of boards with cross braces on a rail; open_ shows the dark inside."""
    for yy in range(h):
        for xx in range(w):
            if open_ and w // 6 < xx < w - w // 6:
                im.p(x + xx, y + yy, tone('dark', 0.6 + (0.8 if yy > h - 6 else 0), x + xx, y + yy))
                continue
            half = w // 2
            lx = xx % half
            t = 2.2 - (0.9 if lx % 5 == 0 else 0) - (0.9 if xx in (half - 1, half) else 0)
            if yy in (2, h - 4) or abs(lx * h // max(1, half) - yy) < 2:
                t = 1.0
            im.p(x + xx, y + yy, tone(ramp, t, x + xx, y + yy))
    for xx in range(-3, w + 3):
        im.p(x + xx, y - 2, C('slate', 3))
        im.p(x + xx, y - 1, C('slate', 1))


def hatch(im, x, y, w=10, h=14, ramp='plank'):
    for yy in range(h):
        for xx in range(w):
            t = 2.0 - (0.9 if xx % 5 == 0 or xx == w - 1 else 0) - (0.6 if yy in (3, h - 4) else 0)
            im.p(x + xx, y + yy, tone(ramp, t, x + xx, y + yy))
    for xx in range(-1, w + 1):
        im.p(x + xx, y - 1, C('dark', 2))
        im.p(x + xx, y + h, C('cobble', 2))


def plaque(im, x, y, icon, board='plank'):
    big.sign(im, x, y, icon)
    if board != 'plank':
        for yy in range(1, 16):
            for xx in range(18):
                c = im.get(x + xx, y + yy)
                if c[:3] != C('dark', 0) and c[:3] != C('wood', 0):
                    im.p(x + xx, y + yy, tone(board, 2.8, x + xx, y + yy))


# ───────────────────────── roof coverings ─────────────────────────
def rfn(style, ramp, length, base=1.75, hip_run=None, hip_len=None, n=(0, 1)):
    if style in ('tile', 'slate', 'thatch'):
        return B3.roof_fn(style, ramp, length, base, hip_run, hip_len, n)

    def tex(u, v):
        d = length - v
        x, yy = int(u), int(d)
        fc = B3.facing(n)
        if d < 1.0:
            return (ramp, 0.0)
        if v < 2.0:
            return (ramp, 3.2)
        if hip_run is not None:
            s = v * hip_run / length
            if min(u - (hip_run - s), (hip_len - hip_run + s) - u) < 2.2:
                return (ramp, 3.2)
        if style == 'tin':
            if _h(x // 3 + 5, yy // 6) > 0.94:
                return ('tile', 1.4 + fc)
            t = (-0.9 if x % 4 == 0 else 0.5 if x % 4 == 1 else 0) - (0.7 if yy % 22 == 0 else 0)
        elif style == 'shingle':
            row = yy // 4
            t = (-1.0 if yy % 4 == 0 else 0.4 if yy % 4 == 1 else 0) - (0.7 if (x + row * 3) % 6 == 0 else 0) + (0.4 if _h(x // 6 + row, row) > 0.8 else 0)
        else:                                               # felt: tarred sheets in lanes
            t = -0.8 if x % 14 == 0 else (0.3 if _h(x // 14, yy // 9) > 0.7 else 0)
        return (ramp, max(0.3, base + fc + t))
    return tex


def gable_tex(st, run, h, kind=None):
    """The wall triangle under a roof whose gable faces the street."""
    wall, wtex = st.get('wall2', st['wall']), st.get('wtex2', st['wtex'])
    f = mtone(wtex)
    board = st.get('barge', 'white' if wall not in ('white', 'cream') else 'wood')
    tim = st.get('timber')
    feat = kind or st.get('gab', 'W' if h >= 16 else 'v')

    def tex(u, v):
        half = v * run / h
        du = abs(u - run)
        if du > half - 2.4:
            return (board, 2.8 if board != 'wood' else 1.6)
        b = h - v                                           # height above the eave line
        if feat == 'W' and du < 5 and 4 <= b < 13:
            if du >= 4 or b in (4, 12) or int(du) == 0 or int(b) == 8:
                return ('white', 2.8)
            return ('glass', 1.2 + (1.4 if (u - run) + (12 - b) < 2 else 0))
        if feat == 'O' and du * du + (b - 8) ** 2 < 14:
            return ('white', 2.8) if du * du + (b - 8) ** 2 > 7 else ('glass', 1.8)
        if feat == 'H' and du < 6 and 0 <= b < 14:
            return ('plank', 2.0 - (0.9 if int(u) % 5 == 0 or du >= 5 else 0) - (0.6 if int(b) in (3, 10) else 0))
        if feat == 'v' and du < 3 and h * 0.35 <= b < h * 0.35 + 6:
            return ('dark', 1.0 + int(v) % 2) if du < 2 and int(b - h * 0.35) not in (0, 5) else ('white', 2.6)
        if tim:
            if int(b) % 11 in (0, 1) or du < 1.2 or abs(du - (b * 0.9 + 5)) < 1.1:
                return ('wood', 1.0 if int(b) % 11 == 1 or du >= 1 else 1.6)
        return (wall, 2.1 + f(int(u), int(b)))
    return tex


# ───────────────────────── one unit ─────────────────────────
DEF = dict(fl=2, hg=40, hf=30, wall='cream', wtex='plaster', roof='gx', rmat='tile', rcol='tile', g='WDW', up='W', set=0, hr=None)


def _bays(Wd, pat, m=4):
    """[(letter, x0, width)] for a pattern string; runs of S, G, g, P, A merge into one wide bay."""
    n = len(pat)
    bw = (Wd - 2 * m) / float(n)
    out = []
    i = 0
    while i < n:
        j = i + 1
        if pat[i] in 'SGgP':
            while j < n and pat[j] == pat[i]:
                j += 1
        out.append((pat[i], int(round(m + i * bw)), int(round((j - i) * bw))))
        i = j
    return out


def paint(Wd, st, side='front'):
    """One wall of a unit as an image (front or back), and what stands in it: doors, passages, 3D attachments."""
    fl, hg, hf = st['fl'], st['hg'], st['hf']
    H = hg + (fl - 1) * hf
    wall, wtex = st['wall'], st['wtex']
    w2, t2 = st.get('wall2', wall), st.get('wtex2', wtex)
    im = Img(Wd, H)
    yg = H - hg
    if fl > 1:
        mat(im, 0, 0, Wd, yg, w2, t2, 2.3, hgt=H)
    mat(im, 0, yg, Wd, hg, wall, wtex, 2.3, hgt=H)
    flat = st['roof'] in ('flat', 'terrace', 'battlement', 'none', 'saw')
    if flat:
        for x in range(Wd):
            im.p(x, 0, C('white', 3))
            im.p(x, 1, C('white', 2))
            im.p(x, 2, tone(w2, 0.6, x, 2))
    else:
        for y in range(0, 9):                                  # shadow under the eaves
            for x in range(Wd):
                if y < 5:
                    im.p(x, y, tone(w2, 0.2, x, y))
                elif y < 7 or (x + y) % 2 == 0:
                    im.p(x, y, tone(w2, 0.9, x, y))
    base = st.get('base', 'cobble')
    if base:
        for y in range(H - 5, H):
            for x in range(Wd):
                im.p(x, y, tone(base, (2.6 if y == H - 5 else 1.5) - (0.7 if (x + (y // 3) * 4) % 9 < 2 else 0), x, y))
    if st.get('quoins'):
        q = st['quoins'] if isinstance(st['quoins'], str) else ('cream' if wall != 'cream' else 'white')
        for y in range(3 if flat else 8, H - 5):
            for x in list(range(0, 4)) + list(range(Wd - 4, Wd)):
                if (y // 5) % 2 == 0 or x in (0, 1, Wd - 1, Wd - 2):
                    im.p(x, y, tone(q, 2.6, x, y))
    tim = st.get('timber')
    info = {'doors': [], 'pass': [], 'att': [], 'arc': []}
    gpat = st['g'] if side == 'front' else st.get('gb', 'W' * max(1, len(st['g']) - 1) + 'b')
    gb = _bays(Wd, gpat)
    ups = st['up'] if isinstance(st['up'], (list, tuple)) else [st['up']] * (fl - 1)
    posts = None
    if tim:
        y1 = 0 if tim == 2 else 0
        hh = (H - 5) if tim == 2 else yg
        if hh > 8:
            for f in range(1, fl):
                posts = timbers(im, 0, H - hg - f * hf, Wd, hf, rail=hf >= 24, brace=True)
            if tim == 2:
                timbers(im, 0, yg, Wd, hg - 5, rail=False, brace=False, posts=posts)
    if st.get('trim'):
        tr = st['trim']
        for f in range(1, fl):
            yy = H - hg - (f - 1) * hf
            for x in range(Wd):
                im.p(x, yy - 1, C(tr, 3))
                im.p(x, yy, C(tr, 2))
                im.p(x, yy + 1, C(tr, 0))
    sh, flw = st.get('shutter'), st.get('flowers')
    # ground floor
    for ch, x0, bw in gb:
        cx = x0 + bw // 2
        if ch in 'W':
            big.win(im, cx - 6, H - 30, 12, 16, False, sh if bw >= 22 else None, flowers=flw)
        elif ch == 'N':
            big.win(im, cx - 4, H - 30, 8, 16, False)
        elif ch == 'I':
            gridwin(im, cx - min(10, bw // 2 - 2), H - 30, 2 * min(10, bw // 2 - 2), 16)
        elif ch in 'Dd':
            dw = st.get('dw') or (16 if bw >= 18 else 14)       # dw, dh: a door sized to the figure (a landmark's portal)
            dh = st.get('dh') or 26
            big.door(im, cx - dw // 2, H - 3 - dh, dw, dh, st.get('door', 'wood'), arch=st.get('arch', True), double=dw >= 20)
            for k in range(2):
                for xx in range(dw):
                    im.p(cx - dw // 2 + xx, H - 3 - dh + k, C('dark', 1))
            if ch == 'D' and side == 'front':
                info['doors'].append(cx)
            info['att'].append(('step', cx, dw))
        elif ch == 'b':
            big.door(im, cx - 6, H - 25, 12, 22, 'plank', arch=False)
        elif ch == 'S':
            ww = min(bw - 4, 40)
            shopwin(im, cx - ww // 2, H - 30, ww, 19, st.get('frame', 'white'))
        elif ch in 'Gg':
            gw, gh = min(bw - 4, 44), min(hg - 6, 34)
            gatedoor(im, cx - gw // 2, H - gh - 1, gw, gh, st.get('door', 'plank'), open_=False)
            if ch == 'G' and side == 'front':
                info['doors'].append(cx)
        elif ch == 'P' and side == 'front':
            info['pass'].append(st['pas'] if st.get('pas') else (x0 + 1, bw - 2))   # pas: (left pixel, width) of the opening, to set it on whole tiles
        elif ch == 'A' and side == 'front':
            info['arc'].append((x0, bw))
    # upper floors
    for f in range(1, fl):
        pat = ups[min(f - 1, len(ups) - 1)] if side == 'front' else 'W' * len(ups[0])
        if len(pat) == 1:
            pat = pat * max(1, int(round((Wd - 6) / float(st.get('pitch', 20)))))
        fy = H - hg - f * hf + (hf - 16) // 2 - 1
        for ch, x0, bw in _bays(Wd, pat):
            cx = x0 + bw // 2
            if posts and tim:                                  # windows sit between the posts
                mids = [(posts[i] + posts[i + 1]) // 2 + 1 for i in range(len(posts) - 1)]
                cx = min(mids, key=lambda m: abs(m - cx))
            if ch == 'W':
                big.win(im, cx - 5, fy, 10 if bw < 20 or tim else 12, 16, False, sh if bw >= 22 and not tim else None, arch=not tim, flowers=flw if f == 1 else None)
            elif ch == 'N':
                big.win(im, cx - 4, fy, 8, 16, False)
            elif ch == 'I':
                gridwin(im, cx - min(10, bw // 2 - 2), fy, 2 * min(10, bw // 2 - 2), 16)
            elif ch == 'O':
                roundwin(im, cx, fy + 8, 4)
            elif ch == 'H':
                hatch(im, cx - 6, fy - 2, 12, 19)
            elif ch == 'L':
                big.door(im, cx - 6, fy - 4, 12, 22, 'white', arch=True)
                if side == 'front':
                    info['att'].append(('balc', cx, f, min(bw + 8, 34)))
            elif ch == 'B' and side == 'front':
                info['att'].append(('oriel', cx, f, min(bw - 2, 20)))
    if st.get('sign') and side == 'front':
        d = [b for b in gb if b[0] in 'DdSG']
        sx = (d[0][1] + d[0][2] // 2) if d else Wd // 2
        if fl > 1 and not st.get('awn'):
            plaque(im, max(1, min(Wd - 19, sx - 9)), H - hg - 20, st['sign'], st.get('board', 'plank'))
        else:
            info['att'].append(('sign', sx))
    if st.get('lantern', True) and side == 'front':
        for ch, x0, bw in gb:
            if ch in 'DG':
                lx = x0 + bw // 2 + (12 if ch == 'D' else bw // 2 + 1)
                if lx + 3 < Wd:
                    for k, c in enumerate((C('dark', 1), C('yellow', 3), C('yellow', 2), C('dark', 1))):
                        im.p(lx, H - 27 + k, c)
                        im.p(lx + 1, H - 27 + k, c if k in (0, 3) else C('yellow', 3))
                    break
    return im, info


def unit(M, x0, y0, w, d, **kw):
    """Adds one unit to the model: x0, y0 = back left corner, w wide, d deep (pixels). -> info with the doors (pixel x)."""
    st = dict(DEF)
    st.update(kw)
    fl, hg, hf = st['fl'], st['hg'], st['hf']
    H = hg + (fl - 1) * hf
    z0 = st.get('stilts', 0)
    sb = st.get('set', 0)
    d = d - sb
    F = y0 + d                                             # the front plane
    fr, info = paint(w, st, 'front')
    bk, _ = paint(w, st, 'back')
    wall, wtex = st['wall'], st['wtex']
    w2, t2 = st.get('wall2', wall), st.get('wtex2', wtex)
    fb = (wall, 2.0)
    side_g, side_u = wfn(wall, wtex, 2.2), wfn(w2, t2, 2.2)
    jet = st.get('jetty', 0) if fl > 1 else 0
    topm = m3.flat(st['rcol'] if st['rcol'] in RAMP else 'slate', 1.2)

    def wbox(x, y, z, ww, dd, hh, upper=False, front=True):
        """A piece of the wall body carrying its share of the painted front and back."""
        M.box(x0 + x, y, z0 + z, ww, dd, hh, tex=side_u if upper else side_g, top=topm,
              front=T(fr, x, H - (z + hh), fb) if front else (side_u if upper else side_g), back=T(bk, w - (x + ww), H - (z + hh), fb))
    # stilts and deck
    if z0:
        post = B3.planks('wood', 1.8, across=False)
        dk = st.get('deck', 10)
        n = max(2, int(round(w / 22.0)) + 1)
        for i in range(n):
            px = x0 + 2 + int(i * (w - 7) / float(n - 1))
            for py in (y0 + 2, F - 5, F + dk - 4):
                M.box(px, py, 0, 3, 3, z0 - 2, tex=post)
        M.box(x0 + 3, F + dk - 3, z0 * 0.45, w - 6, 1.5, 2, tex=m3.flat('wood', 1.2))
        M.box(x0, y0, z0 - 3, w, d + dk, 3, tex=B3.planks('plank', 2.0), top=B3.planks('plank', 2.5, across=False))
        rl = lambda u, v: ('plank', 3.0) if v < 2 else (('plank', 2.2) if int(u) % 4 < 2 else ('wood', 0.6))
        doors = info['doors'] or [w // 2]
        g0, g1 = doors[0] - 9, doors[0] + 9
        if g0 > 2:
            M.box(x0, F + dk - 1.5, z0, g0, 1.5, 7, tex=rl)
        if g1 < w - 2:
            M.box(x0 + g1, F + dk - 1.5, z0, w - g1, 1.5, 7, tex=rl)
        ns = max(3, int(math.ceil(z0 / 3.0)))
        for i in range(ns):                                    # the stair down to the ground
            M.box(x0 + g0 + 1, F + dk + i * 2, 0, g1 - g0 - 2, 2, max(1.5, z0 - 3 - (i + 1) * (z0 - 3) / float(ns)), tex=B3.planks('plank', 2.0), top=m3.flat('plank', 2.9 - i * 0.12))
        info['stair'] = dk + ns * 2
    # wall body
    hgl = hg - 5
    if info['arc']:                                           # an arcade: the ground floor stands back behind piers
        rec = 7
        a0 = min(a[0] for a in info['arc'])
        a1 = max(a[0] + a[1] for a in info['arc'])
        n_ = len(st['g'])
        rim, rinfo = paint(w, dict(st, g=st.get('ga', 'W' * (n_ // 2) + 'D' + 'W' * (n_ - n_ // 2 - 1)), roof='gx', base='cobble', sign=None), 'front')
        rr = Img(w, hg)
        for yy in range(hg):
            for xx in range(w):
                c = rim.get(xx, H - hg + yy)
                key = m3._REV.get(c[:3])
                rr.p(xx, yy, tone(key[0], max(0, key[1] - 1.0), xx, yy) if key and key[0] not in ('glass', 'yellow') else c)
        info['doors'] += rinfo['doors']
        info['att'] += [a for a in rinfo['att'] if a[0] == 'step']
        M.box(x0, y0, z0, w, d - rec, hgl, tex=side_g, front=T(rr, 0, hg - hgl, fb), back=T(bk, 0, H - hgl, fb))
        M.box(x0, F - rec, z0, w, rec, 1.2, tex=lambda u, v: ('plaza', 1.6 + (0.8 if (int(u) // 8 + int(v) // 4) % 2 else 0)), side=B3.stone_fn())
        M.box(x0, y0, z0 + hgl, w, d, H - hgl, tex=side_u, top=topm, front=T(fr, 0, 0, fb), back=T(bk, 0, 0, fb))
        pc = st.get('pier', 'white')
        pier = lambda u, v: (pc, 2.9) if 3 <= v < hgl - 4 else ('cobble', 2.6 if v < 3 else 2.0)
        nb = max(1, int(round((a1 - a0) / 22.0)))
        pxs = [a0 + int(round(i * (a1 - a0 - 4) / float(nb))) for i in range(nb + 1)]
        for px in pxs:
            M.box(x0 + px, F - 4, z0, 4, 4, hgl, tex=pier)
            for dz, grow in ((3, 4), (6, 2)):
                b0, b1 = max(a0, px - grow), min(a1, px + 4 + grow)
                M.box(x0 + b0, F - 3, z0 + hgl - dz, b1 - b0, 3, 3, tex=m3.flat(pc, 2.7))
    elif info['pass']:
        px, pw = info['pass'][0]
        ph = st.get('ph') or min(hg - 8, 30)                    # ph: clear height of the passage (the figure is 28 px tall)
        dark = lambda u, v: (wall, 1.0)
        for (a, b) in ((0, px), (px + pw, w)):
            if b > a:
                wbox(a, y0, 0, b - a, d, hg)
        wbox(px, y0, ph, pw, d, hg - ph)
        for k, grow in (((0, 6), (3, 4), (6, 2)) if pw > 30 else ((0, 4), (3, 2))):   # haunches: the opening reads as an arch
            M.box(x0 + px, F - 2, z0 + ph - 3 - k, grow, 2, 3, tex=m3.flat('cobble', 2.6))
            M.box(x0 + px + pw - grow, F - 2, z0 + ph - 3 - k, grow, 2, 3, tex=m3.flat('cobble', 2.6))
        if pw > 30:                                            # a wide gateway: dressed jambs and a keystone
            for a_ in (px - 3, px + pw):
                M.box(x0 + a_, F - 1, z0, 3, 1.5, ph - 6, tex=lambda u, v: ('cobble', 2.9 if int(v) % 6 else 1.8))
            M.box(x0 + px + pw / 2.0 - 2, F - 1, z0 + ph - 1, 4, 1.5, 5, tex=m3.flat('cobble', 3.0))
        if fl > 1:
            wbox(0, y0, hg, w, d, H - hg, upper=True)
    elif jet:
        M.box(x0, y0, z0, w, d - jet, hg, tex=side_g, front=T(fr, 0, H - hg, fb), back=T(bk, 0, H - hg, fb))
        wbox(0, y0, hg, w, d, H - hg, upper=True)
        for bx_ in range(3, w - 3, 9):                          # beam ends under the overhang
            M.box(x0 + bx_, F - jet, z0 + hg - 3, 3, jet, 3, tex=m3.flat('wood', 1.2))
    else:
        wbox(0, y0, 0, w, d, H)
    # attachments on the front
    for a in info['att']:
        if a[0] == 'step' and not z0:
            cx, dw = a[1], a[2]
            yy = F - (jet if not info['arc'] else 0) - (7 if info['arc'] else 0)
            st_ = B3.stone_fn('cobble', 2.6)
            M.box(x0 + cx - dw // 2 - 3, yy, 0, dw + 6, 3, 2.5, tex=st_, top=m3.flat('cobble', 3.0))
        elif a[0] == 'oriel':
            cx, f, bw = a[1], a[2], a[3]
            zz = z0 + hg + (f - 1) * hf + 4
            oi = Img(bw, hf - 6)
            mat(oi, 0, 0, bw, hf - 6, w2, t2, 2.5)
            big.win(oi, bw // 2 - 5, 3, 10, 15, False)
            if st.get('timber'):
                timbers(oi, 0, 0, bw, hf - 6, posts=[0, bw - 2], rail=False, brace=False)
            M.box(x0 + cx - bw // 2, F, zz, bw, 5, hf - 6, tex=side_u, front=T(oi, 0, 0, fb), top=m3.flat(st['rcol'], 1.4))
            M.shed(x0 + cx - bw // 2 - 1, F, zz + hf - 6, bw + 2, 6, 4, tex=rfn(st['rmat'], st['rcol'], math.hypot(6, 4)), side=m3.flat(st['rcol'], 1.2))
            M.box(x0 + cx - bw // 2 + 2, F, zz - 3, bw - 4, 3, 3, tex=m3.flat('wood' if st.get('timber') else 'cobble', 1.4))
        elif a[0] == 'balc':
            cx, f, bw = a[1], a[2], a[3]
            zz = z0 + hg + (f - 1) * hf
            bx_ = max(0, min(w - bw, cx - bw // 2))
            M.box(x0 + bx_, F, zz - 1.5, bw, 5, 2, tex=m3.flat('cobble', 2.0), top=m3.flat('plaza', 2.4))
            rc = st.get('rail', 'dark')
            rl = B3.rail_fn('white' if rc == 'white' else 'slate', 'dark')
            M.box(x0 + bx_, F + 3.5, zz + 0.5, bw, 1.5, 7, tex=rl)
            for sx in (bx_ + 3, bx_ + bw - 6):
                M.box(x0 + sx, F, zz - 5, 3, 3, 3.5, tex=m3.flat('cobble', 1.6))
            if st.get('flowers'):
                M.box(x0 + bx_ + 2, F + 3, zz + 6, bw - 4, 2, 2, tex=lambda u, v: (st['flowers'], 3) if int(u) % 3 == 0 else ('leaf', 2))
        elif a[0] == 'sign':
            cx = a[1]
            sg = Img(18, 17)
            plaque(sg, 0, 0, st['sign'], st.get('board', 'plank'))
            zb = z0 + (hg + 2 if st.get('awn') and fl == 1 else H)
            M.box(x0 + cx - 10, F - 1, zb, 20, 2, 19, tex=B3.planks('wood', 1.4), front=T(sg, -1, -1, ('wood', 0.6)), top=m3.flat('wood', 2.2))
    if st.get('awn'):
        az, ah, ad = z0 + hg - 4.5, 4.5, 5
        sp = [b for b in _bays(w, st['g']) if b[0] in 'SDd']
        a0 = min(b[1] for b in sp) - 2 if sp else 4
        a1 = max(b[1] + b[2] for b in sp) + 2 if sp else w - 4
        a0, a1 = max(2, a0), min(w - 2, a1)
        M.shed(x0 + a0, F, az, a1 - a0, ad, ah, tex=B3.stripes(st['awn']), side=m3.flat(st['awn'], 1.6))
        M.box(x0 + a0, F + ad - 1.5, az - 2, a1 - a0, 1.5, 2.4, tex=lambda u, v: ((st['awn'] if (int(u) // 6) % 2 == 0 else 'white'), 1.9), top=B3.stripes(st['awn']))
    if st.get('veranda'):
        vd = st.get('vdepth', 10)
        vz = z0 + hg - 7
        vc = st['veranda']
        for i in range(max(2, int(round(w / 26.0)) + 1)):
            px = x0 + 1 + int(i * (w - 5) / float(max(1, int(round(w / 26.0)))))
            M.box(px, F + vd - 3, z0, 3, 3, hg - 7, tex=m3.flat('white' if vc != 'thatch' else 'wood', 2.6))
        M.shed(x0 - 1, F, vz, w + 2, vd, 6, tex=rfn(st.get('vmat', st['rmat']), vc, math.hypot(vd, 6), n=(0, 1)), side=m3.flat(vc, 1.2))
        if not z0:
            M.box(x0, F, 0, w, vd, 1.5, tex=B3.planks('plank', 2.0), top=B3.planks('plank', 2.5, across=False))
    if st.get('stair') and fl > 1:                             # an outside stair along the front up to a door on the first floor
        right = st['stair'] == 'r'
        ns = hg // 4
        sw = 4
        L = ns * sw
        xa = (w - L - 12) if right else 12
        for i in range(ns):
            hx = xa + (i * sw if right else L - (i + 1) * sw)
            M.box(x0 + hx, F, z0, sw, 7, (i + 1) * 4, tex=B3.stone_fn('cobble', 2.2), top=m3.flat('cobble', 2.9))
        lx = xa + L if right else xa - 12
        M.box(x0 + lx, F, z0, 12, 7, hg, tex=B3.stone_fn('cobble', 2.2), top=m3.flat('cobble', 2.9))
        M.box(x0 + lx, F + 5.5, z0 + hg, 12, 1.5, 7, tex=B3.rail_fn('slate', 'dark'))
    # roof
    zt = z0 + H
    rk, rmat_, rcol = st['roof'], st['rmat'], st['rcol']
    ov, ol, orr = st.get('ov', 3), st.get('ovl', 2), st.get('ovr', 2)
    hr = st['hr'] or {'thatch': 20}.get(rmat_, 16)
    rx, ry, rw, rd = x0 - ol, y0 - ov, w + ol + orr, d + 2 * ov
    top = zt
    if rk in ('gx', 'monitor'):
        run = rd / 2.0
        Ls = math.hypot(run, hr)
        M.box(rx, ry, zt - 2, rw, rd, 2, tex=m3.flat(rcol, 0.4), top=m3.flat(rcol, 1.0))
        f = lambda n: rfn(rmat_, rcol, Ls, n=n)
        ge = gable_tex(st, run, hr, 'v')
        M.poly([(0, hr, run, hr * (ry + rd) + run * zt, f((0, 1))), (0, -hr, run, -hr * ry + run * zt, f((0, -1))), (-1, 0, 0, -rx, ge), (1, 0, 0, rx + rw, ge),
                (0, 0, -1, -zt, None)], (rx, ry, zt, rx + rw, ry + rd, zt + hr))
        top = zt + hr
        if rk == 'monitor':                                    # a glazed lantern along the ridge
            mw, md, mh = rw - 24, 14, 7
            mx, my = rx + 12, ry + run - md / 2.0
            gl = lambda u, v: ('glass', 1.4 + (1.2 if int(u) % 9 < 4 else 0)) if int(u) % 9 and 1 <= v < mh - 1 else ('slate', 1.4)
            M.box(mx, my, zt + hr - 5, mw, md, mh + 4, tex=gl)
            L2 = math.hypot(md / 2.0 + 2, 5)
            f2 = lambda n: rfn(rmat_, rcol, L2, n=n)
            r2 = md / 2.0 + 2
            M.poly([(0, 5, r2, 5 * (my + md + 2) + r2 * (zt + hr + mh - 1), f2((0, 1))), (0, -5, r2, -5 * (my - 2) + r2 * (zt + hr + mh - 1), f2((0, -1))),
                    (-1, 0, 0, -(mx - 2), m3.flat(rcol, 1)), (1, 0, 0, mx + mw + 2, m3.flat(rcol, 1)), (0, 0, -1, -(zt + hr + mh - 1), None)],
                   (mx - 2, my - 2, zt + hr + mh - 1, mx + mw + 2, my + md + 2, zt + hr + mh + 4))
            top = zt + hr + mh + 4
    elif rk in ('gy', 'step'):
        step = rk == 'step'
        if step:
            rx, rw = x0, w
            ry, rd = y0, d - 3
        run = rw / 2.0
        hr = st['hr'] or int(min(26, max(12, run * 0.85)))
        Ls = math.hypot(run, hr)
        f = lambda n: rfn(rmat_, rcol, Ls, n=n)
        ge = gable_tex(st, run, hr)
        M.poly([(hr, 0, run, hr * (rx + rw) + run * zt, f((1, 0))), (-hr, 0, run, -hr * rx + run * zt, f((-1, 0))), (0, 1, 0, ry + rd, ge), (0, -1, 0, -ry, ge),
                (0, 0, -1, -zt, None)], (rx, ry, zt, rx + rw, ry + rd, zt + hr))
        top = zt + hr
        if step:                                              # the gable wall rises above the roof in steps
            sh_ = 5
            n = int(math.ceil((hr + 4) / float(sh_)))
            sw_ = max(3, int(w / 2.0 / (n + 0.5)))
            gw = wfn(w2, t2, 2.3)
            for k_ in range(n):
                ww = w - 2 * k_ * sw_
                if ww < 5:
                    ww = 5
                gi = None
                if k_ == 1 and ww > 16:
                    gim = Img(ww, sh_ * 3)
                    mat(gim, 0, 0, ww, sh_ * 3, w2, t2, 2.3)
                    roundwin(gim, ww // 2, 8, 4)
                    gi = T(gim, 0, 0, fb)
                M.box(x0 + (w - ww) / 2.0, F - 3, zt + k_ * sh_, ww, 3, sh_ * (3 if gi else 1), tex=gw, front=gi or gw, top=m3.flat('cobble', 3.0))
            top = max(top, zt + n * sh_)
            if st.get('hoist'):
                M.box(x0 + w / 2.0 - 1, F, zt + 3, 2, 5, 2, tex=m3.flat('wood', 1.2))
    elif rk == 'hip':
        run = min(rw, rd) / 2.0
        hr = st['hr'] or 16
        Ls = math.hypot(run, hr)
        M.box(rx, ry, zt - 2, rw, rd, 2, tex=m3.flat(rcol, 0.4), top=m3.flat(rcol, 1.0))
        f = lambda n, ln: rfn(rmat_, rcol, Ls, hip_run=run, hip_len=ln, n=n)
        M.poly([(0, hr, run, hr * (ry + rd) + run * zt, f((0, 1), rw)), (0, -hr, run, -hr * ry + run * zt, f((0, -1), rw)),
                (hr, 0, run, hr * (rx + rw) + run * zt, f((1, 0), rd)), (-hr, 0, run, -hr * rx + run * zt, f((-1, 0), rd)), (0, 0, -1, -zt, None)],
               (rx, ry, zt, rx + rw, ry + rd, zt + hr))
        top = zt + hr
    elif rk == 'mansard':
        r1, h1 = 7.0, st.get('h1', 15)
        L1 = math.hypot(r1, h1)
        M.box(rx, ry, zt - 2, rw, rd, 2, tex=m3.flat('white', 2.2), top=m3.flat(rcol, 1.0))
        f = lambda n, ln: rfn(rmat_, rcol, L1, base=1.5, hip_run=r1, hip_len=ln, n=n)
        M.poly([(0, h1, r1, h1 * (ry + rd) + r1 * zt, f((0, 1), rw)), (0, -h1, r1, -h1 * ry + r1 * zt, f((0, -1), rw)),
                (h1, 0, r1, h1 * (rx + rw) + r1 * zt, f((1, 0), rd)), (-h1, 0, r1, -h1 * rx + r1 * zt, f((-1, 0), rd)), (0, 0, 1, zt + h1, m3.flat(rcol, 1.2)), (0, 0, -1, -zt, None)],
               (rx, ry, zt, rx + rw, ry + rd, zt + h1))
        ux, uy, uw, ud = rx + r1 - 1, ry + r1 - 1, rw - 2 * r1 + 2, rd - 2 * r1 + 2
        run = min(uw, ud) / 2.0
        h2 = st.get('h2', 7)
        L2 = math.hypot(run, h2)
        f2 = lambda n, ln: rfn(rmat_, rcol, L2, base=2.1, hip_run=run, hip_len=ln, n=n)
        M.poly([(0, h2, run, h2 * (uy + ud) + run * (zt + h1), f2((0, 1), uw)), (0, -h2, run, -h2 * uy + run * (zt + h1), f2((0, -1), uw)),
                (h2, 0, run, h2 * (ux + uw) + run * (zt + h1), f2((1, 0), ud)), (-h2, 0, run, -h2 * ux + run * (zt + h1), f2((-1, 0), ud)), (0, 0, -1, -(zt + h1), None)],
               (ux, uy, zt + h1, ux + uw, uy + ud, zt + h1 + h2))
        nd = st.get('dormers', max(1, w // 26))
        for i in range(nd):                                    # dormer windows in the steep part
            dx = x0 + int(w * (i + 1) / float(nd + 1)) - 6
            di = Img(12, 12)
            mat(di, 0, 0, 12, 12, 'white', 'plaster', 2.6)
            big.win(di, 1, 1, 10, 10, False)
            M.box(dx, F - 5, zt + 1, 12, 8, 12, tex=m3.flat('white', 2.2), front=T(di, 0, 0, fb), top=m3.flat(rcol, 2.4))
        top = zt + h1 + h2
        hr = h1 + h2
    elif rk in ('pult', 'pultb'):
        hr = st['hr'] or 12
        low = 'front' if rk == 'pult' else 'back'
        Ls = math.hypot(rd, hr)
        M.shed(rx, ry, zt, rw, rd, hr, tex=rfn(rmat_, rcol, Ls, n=(0, 1 if low == 'front' else -1)), side=wfn(w2, t2, 2.0), low=low)
        top = zt + hr
    elif rk == 'saw':                                         # north-light sheds: glass faces the viewer, tin runs back
        nt = max(2, int(round(d / 15.0)))
        td = d / float(nt)
        hr = 8
        gl = lambda u, v: ('glass', 1.3 + (1.3 if int(u) % 10 < 5 else 0)) if int(u) % 10 and 1 <= v < hr - 1 else ('slate', 1.6)
        for i in range(nt):
            M.shed(x0, y0 + i * td, zt, w, td, hr, tex=rfn(rmat_, rcol, math.hypot(td, hr), n=(0, -1)), side=gl, low='back')
        top = zt + hr
    elif rk in ('flat', 'terrace'):
        deck = lambda u, v: (rcol, 1.6 - (0.5 if (int(u) // 10 + int(v) // 7) % 2 else 0) - (0.5 if v < 4 else 0))
        M.box(x0 + 2, y0 + 2, zt, w - 4, d - 4, 0.5, tex=deck)
        par = wfn(w2, t2, 2.3)
        cap = m3.flat('white' if w2 != 'white' else 'cobble', 2.9)
        ph = 5
        M.box(x0, y0, zt, w, 3, ph, tex=par, top=cap)
        M.box(x0, y0 + 3, zt, 3, d - 6, ph, tex=par, top=cap)
        M.box(x0 + w - 3, y0 + 3, zt, 3, d - 6, ph, tex=par, top=cap)
        if rk == 'terrace':                                   # a roof terrace: a rail to the street, a pergola, tubs, washing
            rc = st.get('rail', 'white')
            M.box(x0, F - 1.5, zt, w, 1.5, 7, tex=B3.rail_fn('white' if rc == 'white' else 'slate', 'dark'))
            what = st.get('rooftop', 'pergola')
            if what == 'pergola':
                pw = min(w - 10, 30)
                for px in (x0 + 5, x0 + 5 + pw - 2):
                    for py in (y0 + 6, y0 + d - 14):
                        M.box(px, py, zt, 2, 2, 13, tex=m3.flat('wood', 2.0))
                for i in range(0, pw, 5):
                    M.box(x0 + 5 + i, y0 + 5, zt + 13, 2, d - 17, 1.5, tex=m3.flat('wood', 2.6))
                M.box(x0 + 6, y0 + 8, zt + 14, pw - 4, d - 24, 2, tex=lambda u, v: ('leaf', 0.6 + 2.2 * _h(int(u) // 2, int(v) // 2)))
            elif what == 'wash':
                for px in (x0 + 5, x0 + w - 7):
                    M.box(px, y0 + d / 2.0, zt, 2, 2, 12, tex=m3.flat('wood', 2.0))
                cl = ('white', 'blue', 'red', 'white', 'yellow', 'teal')
                for i_ in range(int(w - 16) // 6):
                    M.box(x0 + 8 + i_ * 6, y0 + d / 2.0 + 0.5, zt + 5 + (i_ % 2), 5, 1, 7 - (i_ % 2), tex=m3.flat(cl[i_ % 6], 2.7))
            else:
                M.cyl(x0 + w - 12, y0 + 12, zt, 5, 9, tex=lambda u, v: ('plank', 2.2 - (0.8 if int(v) % 4 == 0 else 0)), top=m3.flat('sea', 2.0))
            for i, px in enumerate((x0 + 5, x0 + w - 9)):
                M.box(px, F - 8, zt, 4, 4, 4, tex=m3.flat('tile', 2.2), top=lambda u, v: (st.get('flowers', 'pink'), 3) if (int(u) + int(v)) % 2 else ('leaf', 2))
        else:
            M.box(x0, F - 3, zt, w, 3, ph, tex=par, top=cap)
            if w > 40:
                M.box(x0 + 9, y0 + 9, zt, 12, 9, 6, tex=B3.stone_fn('cobble', 2.2), top=m3.flat('cobble', 2.7))
            if w > 60:
                M.cyl(x0 + w - 24, y0 + 14, zt, 4, 8, tex=lambda u, v: ('slate', 2.4 - (1.0 if int(v) % 3 == 0 else 0)), top=m3.flat('dark', 1.0))
        top = zt + 7
        hr = 0
    elif rk == 'battlement':
        par = wfn(w2, t2, 2.3)
        M.box(x0 + 2, y0 + 2, zt, w - 4, d - 4, 0.5, tex=m3.flat('cobble', 1.4))
        for (bx_, by_, bw_, bd_) in ((x0, y0, w, 3), (x0, F - 3, w, 3)):
            M.box(bx_, by_, zt, bw_, bd_, 4, tex=par, top=m3.flat('cobble', 2.9))
            for i in range(0, int(bw_) - 3, 8):
                M.box(bx_ + i, by_, zt + 4, 5, bd_, 4, tex=par, top=m3.flat('cobble', 3.0))
        top = zt + 8
        hr = 0
    if st.get('spire'):                                       # a pointed roof on a tower (square, hipped steeply)
        sh_ = st['spire']
        run = w / 2.0 + 2
        Ls = math.hypot(run, sh_)
        f = lambda n, ln: rfn(rmat_, rcol, Ls, hip_run=run, hip_len=ln, n=n)
        sx, sy, sw_ = x0 - 2, y0 - 2, w + 4
        sd_ = d + 4
        run = min(sw_, sd_) / 2.0
        M.poly([(0, sh_, run, sh_ * (sy + sd_) + run * zt, f((0, 1), sw_)), (0, -sh_, run, -sh_ * sy + run * zt, f((0, -1), sw_)),
                (sh_, 0, run, sh_ * (sx + sw_) + run * zt, f((1, 0), sd_)), (-sh_, 0, run, -sh_ * sx + run * zt, f((-1, 0), sd_)), (0, 0, -1, -zt, None)],
               (sx, sy, zt, sx + sw_, sy + sd_, zt + sh_))
        top = zt + sh_
        if st.get('finial'):
            fc_ = st['finial']
            M.box(x0 + w / 2.0 - 0.5, y0 + d / 2.0 - 0.5, zt + sh_ - 1, 1.5, 1.5, 7, tex=m3.flat(fc_, 3))
            if fc_ == 'gold':
                M.box(x0 + w / 2.0 - 2.5, y0 + d / 2.0 - 0.5, zt + sh_ + 2, 5.5, 1.5, 1.5, tex=m3.flat(fc_, 3))
    if st.get('clock'):
        ci = Img(13, 13)
        for yy in range(13):
            for xx in range(13):
                q = (xx - 6) ** 2 + (yy - 6) ** 2
                if q <= 38:
                    ci.p(xx, yy, C('dark', 1) if q > 26 else C('white', 3))
        for k in range(5):
            ci.p(6, 6 - k, C('dark', 0))
        for k in range(4):
            ci.p(6 + k, 6, C('dark', 0))
        M.box(x0 + w / 2.0 - 6.5, F, z0 + H - st['clock'], 13, 1, 13, tex=m3.flat('white', 2), front=T(ci, 0, 0, (w2, 2.2)))
    # things on the roof
    if st.get('dormers') and rk == 'gx':
        n = st['dormers']
        di = Img(14, 12)
        mat(di, 0, 0, 14, 12, w2 if not st.get('timber') else 'cream', 'plaster', 2.5)
        big.win(di, 2, 0, 10, 10, False)
        for i in range(n):
            dx = x0 + int(w * (i + 1) / float(n + 1)) - 7
            M.box(dx, F - 18, zt, 14, 15, 12, tex=m3.flat(w2, 2.0), front=T(di, 0, 0, fb))
            r2 = 9.0
            f2 = lambda n_: rfn(rmat_, rcol, math.hypot(r2, 5), n=n_)
            ge2 = gable_tex(dict(st, timber=False), r2, 5, '.')
            M.poly([(5, 0, r2, 5 * (dx + 16) + r2 * (zt + 12), f2((1, 0))), (-5, 0, r2, -5 * (dx - 2) + r2 * (zt + 12), f2((-1, 0))), (0, 1, 0, F - 2, ge2), (0, -1, 0, -(F - 20), ge2),
                    (0, 0, -1, -(zt + 12), None)], (dx - 2, F - 20, zt + 12, dx + 16, F - 2, zt + 17))
    ch = st.get('chim')
    if ch:
        ch = [(0.7, 0.3)] if ch is True else ch
        for i, (fx, fy) in enumerate(ch):
            cw = st.get('chw', 9)
            cx_, cy_ = x0 + fx * w - cw / 2.0, y0 + fy * d - 4
            ct = (top if rk not in ('flat', 'terrace', 'battlement') else zt) + st.get('chh', 7)
            M.box(cx_, cy_, zt, cw, 8, ct - zt, tex=wfn(st.get('chc', 'brick'), 'brick', 2.3))
            M.box(cx_ - 1, cy_ - 1, ct, cw + 2, 10, 2.5, tex=m3.flat('cobble', 2.4), top=m3.flat('cobble', 2.9))
            for j in range(max(1, int(cw) // 6)):
                M.cyl(cx_ + 3 + j * 5, cy_ + 4, ct + 2.5, 1.8, 3, tex=m3.flat('tile', 2.2), top=m3.flat('dark', 0.8))
            if i == 0:
                info['chim'] = (cx_ + cw / 2.0, cy_ + 4, ct + 5)
    if st.get('turret'):                                      # a little bell or clock turret riding the ridge
        tc = st['turret']
        tx, ty = x0 + w / 2.0 - 5, y0 + d / 2.0 - 5
        tz = top - 4
        M.box(tx, ty, tz, 10, 10, 12, tex=lambda u, v: ('white', 2.8) if int(u) in (0, 1, 8, 9) or v < 2 or v > 9 else ('dark', 1.2))
        f = lambda n: rfn('slate', tc, math.hypot(7, 9), hip_run=7, hip_len=14, n=n)
        M.poly([(0, 9, 7, 9 * (ty + 12) + 7 * (tz + 12), f((0, 1))), (0, -9, 7, -9 * (ty - 2) + 7 * (tz + 12), f((0, -1))), (9, 0, 7, 9 * (tx + 12) + 7 * (tz + 12), f((1, 0))),
                (-9, 0, 7, -9 * (tx - 2) + 7 * (tz + 12), f((-1, 0))), (0, 0, -1, -(tz + 12), None)], (tx - 2, ty - 2, tz + 12, tx + 12, ty + 12, tz + 21))
        M.box(tx + 4.5, ty + 4.5, tz + 20, 1, 1, 6, tex=m3.flat('gold', 3))
    info['top'] = top
    info['front'] = F
    info['doors'] = [x0 + dx for dx in info['doors']]
    info['pass'] = [(x0 + a, b) for a, b in info['pass']]
    return info


def row(units, dt=3, ghost=None, M=None, x0=0, y0=0, foot=True):
    """A terrace of units side by side (widths in tiles). -> (model, info) with wt, dt, doors (pixel x from the left
    edge of the footprint), gaps (tile columns of passages)."""
    M = M or M4()
    Wt = sum(u['w'] for u in units)
    D = dt * 16 - 4
    x = 0
    doors, gaps, chim = [], [], None
    top = 0
    for i, u in enumerate(units):
        u = dict(u)
        w = u.pop('w') * 16 - (1 if i == 0 else 0) - (1 if i == len(units) - 1 else 0)
        if len(units) > 1:                                    # party walls: no roof overhang between neighbours
            u.setdefault('ovl', 2 if i == 0 else 0)
            u.setdefault('ovr', 2 if i == len(units) - 1 else 0)
        ud = u.pop('d', None)
        inf = unit(M, x0 + x, y0 + (D - ud if ud else 0), w, ud or D, **u)
        doors += [(dx - x0 + 1, i) for dx in inf['doors']]
        for a, b in inf['pass']:                              # the tiles that lie wholly inside the opening can be walked
            c0 = -((-(a - x0 + 1)) // 16)
            gaps.append((c0, max(1, (a + b - x0 + 1) // 16 - c0)))
        if inf.get('chim') and chim is None:
            chim = inf['chim']
        top = max(top, inf['top'])
        x += w
    if foot:
        M.foot = (x0, y0, x0 + Wt * 16 - 2, y0 + D)
    if chim:
        M.chim = chim
    return M, {'wt': Wt, 'dt': dt, 'doors': [d for d, _ in doors], 'gaps': gaps, 'top': top}
