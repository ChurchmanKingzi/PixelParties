# -*- coding: utf-8 -*-
"""Campus pieces and landmarks of round 5 (package C), packed by c5_atlas.extend:

  fount_s0..8      THE fountain of the Quad, the only one with the founder on it: a wide lower basin, a raised second basin on a
                   drum with five bronze spouts, a plinth, and on it Chuck in weathered bronze (drawn after his walking figure:
                   the bald crown with the white hair at the temples, the beard, the card box in the right hand, the left
                   raised) with a fan of bronze cards in his raised fist. The picture is cut into upright slices one cell wide, each
                   standing on its own piece of the front rim, so a figure is covered only where it really stands behind
                   the basin (the engine sorts every slice by its own foot). FOUNT holds the geometry for the layout
                   (c5_plan.py: the cells the basin blocks) and for the moving water (map-anim.js).
  c5_armillary, c5_lilybasin, c5_fishfount, i_c5_prismfount
                   what stands where the founder's fountain stood on other maps (Spectral Point, the South Walk, the
                   market square of Port Mulligan, the atrium of the Spectral Tower)
  c5_birdbath, c5_sundial, c5_planters, c5_urn, c5_tubs
                   in place of the small round well, which was too plain
  c5_<...>         one landmark of its own for every map between the places (c5_plan.LANDMARKS says which stands where;
                   the engine's LOOK texts name them)

Small props are drawn flat like objects.py and w2_sprites.py: palette ramps, light from the top left, the 2x2 dither."""
import math
from pal import RAMP, Img, hx, vnoise
from w2_sprites import sh, tn, C, ball, vcyl, selout, tuft, speck, hgrain, vgrain

_h, _s = vnoise(977)


def _cl(v, a=0.0, b=1.0):
    return a if v < a else b if v > b else v


def lit(u):
    """Light on a round body at u = -1 (left) .. 1 (right): 0..1."""
    return _cl((-0.62 * u + 0.78 * math.sqrt(max(0.0, 1 - u * u)) + 0.55) / 1.55)


def ell(im, cx, cy, rx, ry, f):
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            dx, dy = (x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry
            if dx * dx + dy * dy <= 1:
                c = f(x, y, dx, dy)
                if c is not None:
                    im.p(x, y, c)


def wall(im, cx, cy, rx, ry, h, ramp, lo=0.8, hi=3.0, tex=None):
    """The front of an upright drum whose top is the ellipse (cx, cy, rx, ry), h pixels high."""
    for x in range(int(cx - rx), int(cx + rx) + 1):
        dx = (x + 0.5 - cx) / rx
        if abs(dx) > 1:
            continue
        yb = cy + ry * math.sqrt(1 - dx * dx)
        for y in range(int(yb), int(yb) + h):
            sh(im, x, y, ramp, lo + (hi - lo) * lit(dx) + (tex(x, y, dx, y - int(yb)) if tex else 0))


def ring(im, cx, cy, rx, ry, rx2, ry2, f):
    """The flat top of a rim: inside the outer ellipse, outside the inner one."""
    def g(x, y, dx, dy):
        ex, ey = (x + 0.5 - cx) / rx2, (y + 0.5 - cy) / ry2
        return f(x, y, dx, dy) if ex * ex + ey * ey > 1 else None
    ell(im, cx, cy, rx, ry, g)


def block(im, x, y, w, d, h, ramp, t=2.4, tex=None, top=None):
    """A box seen from the front and a little from above: its top (d rows), its front (h rows), the right edge in shade."""
    for j in range(d):
        for i in range(w):
            sh(im, x + i, y + j, top or ramp, t + 0.7 - (0.3 if i >= w - 1 else 0) + (tex(x + i, y + j) if tex else 0))
    for j in range(h):
        for i in range(w):
            sh(im, x + i, y + d + j, ramp, t - (0.9 if i >= w - 2 else 0) - (0.5 if j == 0 else 0) - j * 0.03 + (tex(x + i, y + d + j) if tex else 0))


def line(im, x0, y0, x1, y1, c):
    dx, dy = abs(x1 - x0), -abs(y1 - y0)
    sx, sy = (1 if x0 < x1 else -1), (1 if y0 < y1 else -1)
    e = dx + dy
    while True:
        im.p(x0, y0, c)
        if x0 == x1 and y0 == y1:
            break
        e2 = 2 * e
        if e2 >= dy:
            e += dy; x0 += sx
        if e2 <= dx:
            e += dx; y0 += sy


def art(im, x0, y0, rows, pal):
    """A small picture from rows of letters; pal: letter -> (ramp, tone) or an RGB triple."""
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch in pal:
                v = pal[ch]
                im.p(x0 + i, y0 + j, C(v[0], v[1]) if isinstance(v[0], str) else v)


def leaves(im, cx, cy, rx, ry, ramp='leaf', seed=0, flowers=None, n=0):
    """A clump of foliage: a rough ball with leaf flecks, and n flowers of a ramp."""
    ball(im, cx, cy, rx, ry, ramp, 0.6, 3.2, wob=0.35, seed=seed, tex=lambda x, y, dx, dy: (0.5 if _h(x * 3 + seed, y * 5) > 0.78 else (-0.5 if _h(x * 7, y * 3 + seed) > 0.82 else 0)))
    for i in range(n):
        fx = int(cx + (_h(i * 13 + seed, 7) - 0.5) * 1.5 * rx)
        fy = int(cy + (_h(i * 17 + seed, 11) - 0.6) * 1.3 * ry)
        if im.get(fx, fy)[3]:
            im.p(fx, fy, C(flowers, 3)); im.p(fx + 1, fy, C(flowers, 2))


def post(im, x, y0, y1, ramp='wood', w=2):
    for y in range(y0, y1 + 1):
        for i in range(w):
            sh(im, x + i, y, ramp, 2.6 - i * 1.2 + vgrain(x + i, y, 2, 0.4))


def stone(im, cx, cy, rx, ry, ramp='rock', seed=0, moss=False):
    ball(im, cx, cy, rx, ry, ramp, 0.5, 3.2, wob=0.25, seed=seed, tex=lambda x, y, dx, dy: speck(x, y, seed, 0.5))
    if moss:
        for x in range(int(cx - rx), int(cx + rx)):
            y = int(cy - ry * math.sqrt(max(0, 1 - ((x - cx) / rx) ** 2)) * 0.9)
            if _h(x, seed) > 0.4 and im.get(x, y + 1)[3]:
                im.p(x, y + 1, C('leaf', 2 if _h(x, 3) > 0.5 else 1))


def grass(im, y, xs, seed=0):
    for x in xs:
        tuft(im, x, y, 'grass', 3, seed + x)


# ───────────────────────── the founder in bronze ─────────────────────────
CHUCK = [
    '......bbbbbb......', '.....bfnnrrfb.....', '....bejhrhhjeb....', '....bfjjhhjrfb....', '....bsfejjefsb....', '....btyzhhyztb....', '...bjtfAnnfAtjb...', '.e.bjshheehhsjb.e.',
    '..f.ieieBueiei.fbb', '...iefefDBfefeibnb', '....bifeffefibbhnb', '.....bieffeib.bjhb', '....aabieeiba.acka', '...akcadiikaaaacka', '..akcdadcccakkacca', '.akcddaadcaccakcca',
    '.acdaackaaadccccda', '.adbbowwwxaadddda.', '.abhobuoExddaaaa..', '.abhobCuuxccdda...', '.abjpbpCoocccka...', '..abbppppadccka...', '...adcdaggadcka...', '...addamggmadca...',
    '...adamggggmada...', '...adamgllgmada...', '....aamgllgmaa....', '....almgllgmla....', '.....lggllggl.....', '....bvqb..bqvb....', '...bvqqb..bqqvb...', '...bbbbb..bbbbb...']
# his colours -> a step of the bronze (0 the darkest; the beard and the box catch the light, the coat lies in the middle)
CH_TONE = dict(a=0, l=0, z=0, b=0, A=0, d=1, c=2, k=3, g=1, m=2, w=1, q=1, v=2, t=1, s=2, r=2, j=3, h=3, n=4, i=4, y=3, p=3, e=5, o=4, f=5, x=5, u=1, B=1, C=2, D=1, E=2)
BRONZE = [hx(c) for c in ('2a2016', '4a3820', '6e5428', '94743a', 'b89a52', 'd8c07a')]
VERDI = [hx('2f5a4c'), hx('4a8270')]


def _scale3(g):
    """Scale3x on a grid of tones (-1: nothing): three times the size, the steps smoothed."""
    H, W = len(g), len(g[0])
    at = lambda x, y: g[y][x] if 0 <= x < W and 0 <= y < H else -1
    out = [[-1] * (W * 3) for _ in range(H * 3)]
    for y in range(H):
        for x in range(W):
            A, B, Cc, D, E, F_, G, Hh, I = at(x - 1, y - 1), at(x, y - 1), at(x + 1, y - 1), at(x - 1, y), at(x, y), at(x + 1, y), at(x - 1, y + 1), at(x, y + 1), at(x + 1, y + 1)
            q = [E] * 9
            if B != Hh and D != F_:
                q[0] = D if D == B else E
                q[1] = B if (D == B and E != Cc) or (B == F_ and E != A) else E
                q[2] = F_ if B == F_ else E
                q[3] = D if (D == B and E != G) or (D == Hh and E != A) else E
                q[5] = F_ if (B == F_ and E != I) or (Hh == F_ and E != Cc) else E
                q[6] = D if D == Hh else E
                q[7] = Hh if (D == Hh and E != I) or (Hh == F_ and E != G) else E
                q[8] = F_ if Hh == F_ else E
            for k, v in enumerate(q):
                out[y * 3 + k // 3][x * 3 + k % 3] = v
    return out


# Round 6: the founder crowns the fountain, he does not bury it - the figure is drawn at five sixths of its first size
# (ST_K; every corner of every plane is set anew on the smaller grid, nothing is resampled but the head's outline, and the
# face is drawn by hand on it).
ST_K = 5 / 6.0
ST_W, ST_AX = 79, 22                                          # the statue's picture: its width, the column of his middle

_poly = _seg = None


def _POLY(g, pts, v, only=None):
    """Fill a polygon (list of corners) on the grid of tones."""
    ys = [p[1] for p in pts]
    n = len(pts)
    for y in range(int(min(ys)), int(max(ys)) + 1):
        xs = []
        for i in range(n):
            (x0, y0), (x1, y1) = pts[i], pts[(i + 1) % n]
            if y0 == y1:
                continue
            if min(y0, y1) <= y + 0.5 < max(y0, y1):
                xs.append(x0 + (y + 0.5 - y0) * (x1 - x0) / float(y1 - y0))
        xs.sort()
        for k in range(0, len(xs) - 1, 2):
            for x in range(int(math.ceil(xs[k] - 0.5)), int(math.floor(xs[k + 1] - 0.5)) + 1):
                if 0 <= y < len(g) and 0 <= x < len(g[0]) and (only is None or g[y][x] in only):
                    g[y][x] = v


def _SEG(g, x0, y0, x1, y1, v, only=None):
    dx, dy = abs(x1 - x0), -abs(y1 - y0)
    sx, sy = (1 if x0 < x1 else -1), (1 if y0 < y1 else -1)
    e = dx + dy
    while True:
        if 0 <= y0 < len(g) and 0 <= x0 < len(g[0]) and (only is None or g[y0][x0] in only):
            g[y0][x0] = v
        if x0 == x1 and y0 == y1:
            break
        e2 = 2 * e
        if e2 >= dy:
            e += dy; x0 += sx
        if e2 <= dx:
            e += dx; y0 += sy


def _rim(g, mask_before):
    """A dark line round everything drawn since mask_before was taken (the parts of the figure stay apart)."""
    H, W = len(g), len(g[0])
    new = [[g[y][x] >= 0 and not mask_before[y][x] for x in range(W)] for y in range(H)]
    for y in range(H):
        for x in range(W):
            if not new[y][x] and any(0 <= x + a < W and 0 <= y + b < H and new[y + b][x + a] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                g[y][x] = 0


def _part(g, fn):
    before = [[v >= 0 for v in row] for row in g]
    fn()
    _rim(g, before)


FAN = (-36, -8, 20, 48)                                       # the four cards in his hand: degrees from upright, drawn left to right
FAN_AT = (67, 33)                                             # where they meet, inside the fist


def _card(g, px_, py_, deg, ln=23, wd=10, face=4):
    """One card of the fan, its back to the viewer: a dark edge round a plain face."""
    a = math.radians(deg)
    ux, uy = math.sin(a), -math.cos(a)                        # along the card, away from the hand
    vx, vy = math.cos(a), math.sin(a)                         # across it
    def at(l, w):
        return (px_ + ux * l + vx * w, py_ + uy * l + vy * w)
    h = wd / 2.0
    _POLY(g, [at(1, -h), at(ln, -h), at(ln, h), at(1, h)], 0)
    _POLY(g, [at(2, -h + 1), at(ln - 1, -h + 1), at(ln - 1, h - 1), at(2, h - 1)], face)
    # round 7: nothing inside a card - the light edge and the lozenge made a tangle of short lines in the fan at this size.
    # Four plain faces between clean dark edges, every other one a step darker.


def statue_chuck():
    """Chuck in bronze, two and a half times his walking figure. The head is his own (Scale3x of the figure, brought to the
    statue's size; the face is drawn out by hand: level brows, eyes, the parted moustache with its long tips, a small warm
    mouth under it, the strands of the beard). From the shoulders down he is drawn for this size: a long coat in a few calm
    planes (lit left, shaded right, three clear folds in the skirt, the lapels, a row of buttons, a belt), the card box held
    at the belt in his right hand, and the left arm raised with a FAN OF CARDS in its fist - the cards grow out of the
    hand, the fingers lie across them. Nothing floats. The coordinates below are those of the first, larger figure; S()
    sets them on this one's grid.
    -> Img ST_W wide; his middle is column ST_AX."""
    K = ST_K
    S = lambda v: int(round(v * K))
    HEAD = set('bfnrejhstyzAiBuD')
    rows = []
    for j, row in enumerate(CHUCK[:14]):
        r = []
        for i, ch in enumerate(row):
            keep = ch in HEAD and not (j >= 8 and i >= 14 and (i, j) != (15, 8)) and not (j >= 12 and (i < 6 or i > 11))
            r.append(CH_TONE[ch] if keep else -1)
        rows.append(r)
    h3 = _scale3(rows)
    hg = [[h3[int((y + 0.5) / K)][int((x + 0.5) / K)] for x in range(S(len(h3[0])))] for y in range(S(len(h3)))]
    W, H = ST_W, 80
    g = [[-1] * W for _ in range(H)]
    _g = g

    def _poly(g, pts, v, only=None):
        _POLY(_g, [(x * K, y * K) for x, y in pts], v, only)

    def _seg(g, x0, y0, x1, y1, v, only=None):
        _SEG(_g, S(x0), S(y0), S(x1), S(y1), v, only)

    def box(x0, y0, x1, y1, v, only=None):
        X0, Y0 = S(x0), S(y0)
        for y in range(Y0, max(Y0, S(y1 + 1) - 1) + 1):
            for x in range(X0, max(X0, S(x1 + 1) - 1) + 1):
                if 0 <= x < W and 0 <= y < H and (only is None or g[y][x] in only):
                    g[y][x] = v

    def dot(x, y, v):
        if 0 <= S(x) < W and 0 <= S(y) < H:
            g[S(y)][S(x)] = v

    # the shoes and the legs in the open coat
    def shoes():
        for x0 in (12, 30):
            _poly(g, [(x0 + 2, 86), (x0 + 10, 86), (x0 + 12, 90), (x0 + 12, 94), (x0, 94), (x0, 90)], 2)
            box(x0 + 2, 88, x0 + 6, 89, 4); box(x0 + 1, 93, x0 + 11, 93, 1)
    _part(g, shoes)

    # the coat: one bell from the shoulders to the hem
    def coat():
        _poly(g, [(17, 34), (38, 34), (45, 40), (46, 62), (48, 87), (7, 87), (9, 62), (10, 40)], 2)
        _poly(g, [(17, 34), (20, 34), (19, 62), (18, 87), (7, 87), (9, 62), (10, 40)], 3)       # the lit side
        _poly(g, [(38, 34), (45, 40), (46, 62), (48, 87), (42, 87), (41, 60), (40, 42)], 1)     # the side in shade
    _part(g, coat)
    # the open front below the belt: trousers
    _poly(g, [(27, 66), (29, 66), (34, 87), (22, 87)], 1)
    _seg(g, 27, 72, 28, 86, 0)
    _seg(g, 26, 67, 21, 86, 0); _seg(g, 30, 67, 35, 86, 0)                                     # the edges of the two fronts
    _seg(g, 25, 67, 20, 86, 4, only=(2, 3)); _seg(g, 31, 67, 36, 86, 3, only=(1, 2))
    # the folds of the skirt: a dark line, light beside it
    for fx_, y0, v in ((14, 70, 4), (40, 69, 2)):
        for y in range(S(y0), S(86)):
            g[y][S(fx_)] = 1 if v == 4 else 0
            g[y][S(fx_) - 1] = v
    for x in range(S(7), S(48) + 1):                                                           # the hem
        if g[S(87) - 2][x] in (2, 3):
            g[S(87) - 2][x] = 1
        if g[S(87) - 1][x] in (1, 2, 3):
            g[S(87) - 1][x] = 0
    # closing line, buttons, belt, lapels
    for y in range(S(44), S(64)):
        g[y][S(27)] = 1
    for by in (47, 53, 59):
        g[S(by)][S(29) + 1] = 5; g[S(by) + 1][S(29) + 1] = 0
    for x in range(S(9), S(46) + 1):                                                           # the belt: a dark line, a band, a dark line
        for dy, v in ((0, 0), (1, 3), (2, 0)):
            if g[S(63) + dy][x] in (1, 2, 3):
                g[S(63) + dy][x] = v if v == 0 else (4 if x <= S(18) else 2 if x >= S(41) else 3)
    for dy in (0, 1, 2):
        for x in (S(27) - 1, S(27), S(27) + 1):                                                # the buckle
            g[S(63) + dy][x] = 5 if dy == 1 and x == S(27) else 0
    _poly(g, [(15, 35), (22, 35), (27, 48), (19, 44)], 4)
    _poly(g, [(39, 35), (32, 35), (27, 48), (35, 44)], 3)
    _seg(g, 15, 35, 19, 44, 0); _seg(g, 19, 44, 27, 48, 0); _seg(g, 39, 35, 35, 44, 0); _seg(g, 35, 44, 27, 48, 0)
    _seg(g, 22, 35, 27, 48, 0); _seg(g, 32, 35, 27, 48, 0)

    # his right arm (on the left): down the side, the forearm in to the box
    def arm_r():
        _poly(g, [(13, 36), (7, 39), (3, 50), (3, 58), (9, 61), (12, 56), (12, 44)], 3)
        _poly(g, [(8, 40), (5, 50), (5, 57), (7, 57), (8, 50), (10, 42)], 4)
        _seg(g, 12, 44, 12, 56, 1)
    _part(g, arm_r)
    # the card box: lid, body, the emblem
    def cardbox():
        box(9, 48, 23, 62, 5)
        box(9, 48, 23, 49, 4); box(21, 50, 23, 62, 4); box(9, 52, 23, 52, 1); box(9, 61, 23, 62, 3)
        _poly(g, [(15, 54), (19, 58), (15, 62), (11, 58)], 1)
        _poly(g, [(15, 56), (17, 58), (15, 60), (13, 58)], 4)
    _part(g, cardbox)
    def hand_r():                                                                              # three fingers over the box's edge
        box(6, 54, 10, 60, 4)
        box(6, 54, 10, 54, 5)
    _part(g, hand_r)
    box(6, 56, 10, 56, 1); box(6, 58, 10, 58, 1)
    box(3, 52, 5, 53, 5, only=(3, 4))                                                          # the cuff

    # his left arm (on the right), raised: upper arm out to the elbow, forearm up, the cuff, the fist with the fan
    fx_, fy_ = FAN_AT
    def arm_l():
        _poly(g, [(38, 34), (44, 35), (57, 44), (61, 50), (56, 55), (49, 52), (43, 47)], 2)
        _poly(g, [(38, 34), (44, 35), (57, 44), (55, 46), (44, 38)], 3)
        _poly(g, [(53, 46), (61, 51), (71, 41), (62, 36)], 2)
        _poly(g, [(53, 46), (56, 48), (65, 38), (62, 36)], 3)
        _seg(g, 49, 52, 56, 55, 1); _seg(g, 57, 55, 61, 51, 1); _seg(g, 62, 50, 70, 42, 1)
    _part(g, arm_l)
    def cuff():
        _poly(g, [(60, 37), (63, 34), (73, 39), (70, 43)], 4)
        _seg(g, 61, 36, 63, 34, 5)
    _part(g, cuff)
    for i, deg in enumerate(FAN):                              # every other card a step darker: four cards, not one shell
        _part(g, lambda deg=deg, i=i: _card(g, fx_ * K, fy_ * K, deg, ln=20, wd=9, face=4 if i % 2 == 0 else 3))
    def fist():                                                                                # the back of the hand, four fingers across the cards
        _poly(g, [(62, 28), (71, 28), (73, 30), (73, 36), (71, 38), (63, 38), (61, 35), (61, 30)], 4)
        box(62, 28, 71, 28, 5)
    _part(g, fist)
    for yk in (30.4, 33, 35.6):                                                                # the gaps between the fingers
        box(63, yk, 72, yk, 1)
    box(62, 29, 62, 35, 5, only=(4,))
    def thumb():                                                                               # the thumb comes round the cards from behind
        _poly(g, [(58, 31), (61, 29), (63, 32), (62, 36), (59, 36)], 5)
    _part(g, thumb)

    # the head over the shoulders
    for y in range(len(hg)):
        for x in range(len(hg[0])):
            if hg[y][x] >= 0:
                g[y][x] = hg[y][x]
    def put(x, y, v, only=None):
        if 0 <= x < W and 0 <= y < H and g[y][x] >= 0 and (only is None or g[y][x] in only):
            g[y][x] = v
    _face(g, put)
    # one line round the whole figure
    im = Img(W, H)
    for y in range(H):
        for x in range(W):
            v = g[y][x]
            if v < 0:
                if any(0 <= x + a < W and 0 <= y + b < H and g[y + b][x + a] >= 0 for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    im.p(x, y, BRONZE[0])
                continue
            c = MOUTH[v - 6] if v >= 6 else BRONZE[v]
            if (x, y) in VERDI_AT:                             # verdigris: a few runs under the shoulders, the belt and the box
                c = VERDI[1 if v >= 3 else 0]
            im.p(x, y, c)
    return im


MOUTH = [hx('b06746'), hx('c7855b')]                          # tones 6, 7: the mouth, a warm reddish bronze
# what phases.py makes of the bronze at night: it keeps a rest of its gold and a light edge (the general night tint turned
# the statue a flat grey-black)
NIGHT = dict(zip([tuple(c) for c in BRONZE + MOUTH], [tuple(hx(c)) for c in ('1a1a2e', '282834', '393123', '6b4a2a', '886c44', 'a89370', '784437', '886c44')]))


def _face(g, put):
    """The face, on the head as it stands in the statue's grid (see statue_chuck): the head is columns 9..36, its middle
    lies between 22 and 23. Level brows as on his figure (they used to slant: a scowl), the eyes turned to the cards."""
    for x in range(15, 31):                                    # the band of the eyes: skin, the shade under the brows
        eye = 15 <= x <= 20 or 25 <= x <= 30
        put(x, 10, 5 if eye else 4)                            # the brows: two level light bars ...
        put(x, 11, 5 if eye else 4)
        put(x, 12, 2 if eye else 4)                            # ... and their shade
        for y in (13, 14, 15, 16):
            put(x, y, 4)
    for x0 in (16, 26):                                        # each eye: the white, the pupil on the side of the cards, the lower lid
        for y in (13, 14, 15):
            put(x0, y, 5); put(x0 + 1, y, 5); put(x0 + 2, y, 0); put(x0 + 3, y, 0)
        put(x0 + 2, 13, 1)
        for x in range(x0, x0 + 4):
            put(x, 16, 3)
    for y in range(12, 19):                                    # the nose between them: a lit ridge, its shaded side, the tip
        put(22, y, 5); put(23, y, 3)
    put(21, 18, 5); put(24, 18, 3); put(21, 19, 3); put(22, 19, 2); put(23, 19, 2); put(24, 19, 2)
    for y in range(20, 26):                                    # the moustache: all light (a dark lozenge sat here and read as a beak)
        for x in range(19, 27):
            put(x, y, 5, only=(1, 2, 3))
    put(22, 20, 4); put(23, 20, 4); put(22, 21, 4)             # its parting
    for x in range(11, 35):                                    # its lower edge: a line of shade that sweeps down from the middle and up to the tips
        d = abs(x - 22.5)
        y = 23 if d < 2 else 24 if d < 7 else 23 if d < 10 else 22
        put(x, y, 3, only=(4, 5))
    for x, y, v in ((21, 24, 6), (22, 24, 7), (23, 24, 6), (24, 24, 6), (21, 25, 6), (22, 25, 6), (23, 25, 6), (24, 25, 6), (22, 26, 3), (23, 26, 3)):
        put(x, y, v)                                           # the mouth: a small warm spot under the moustache, the lip's shade below
    for y in range(25, 33):                                    # the strands of the beard
        for x in range(12, 34):
            if (x, y) in ((21, 25), (22, 25), (23, 25), (24, 25), (22, 26), (23, 26)) or y == 24:
                continue
            if (x + y // 4) % 3 == 1 and y % 4 != 3:
                put(x, y, 4, only=(5,))
            elif (x + y // 4) % 3 == 2 and y % 4 != 3:
                put(x, y, 5, only=(4,))


VERDI_AT = set((int(round(x * ST_K)), y) for x, y0, n in ((11, 44, 5), (17, 67, 6), (23, 50, 3), (37, 67, 5), (43, 48, 6), (34, 50, 4), (53, 53, 3)) for y in range(int(round(y0 * ST_K)), int(round((y0 + n) * ST_K))))


def y_m(x):
    """The lower edge of the moustache at column x of the statue: it sweeps down from the nose and up to the tips."""
    d = abs(x - 26.5)
    return int(round(24.5 + (0.32 * d if d < 12 else 3.8 - 0.55 * (d - 12))))


# the fountain: all numbers in pixels of the uncut picture (origin top left). Round 5b: half as big again - the basin is
# nine cells wide and stands on five rows (c5_plan.FOUNT_CELLS), the founder is three times his walking figure.
FOUNT = dict(W=176, H=192, cx=72, base=186, n=9,
             es=(72, 151, 72, 31), step=4,                               # the step the basin stands on
             e0=(72, 138, 67, 29), e1=(72, 138, 57, 22), wall0=13,       # lower basin: rim outside / inside, height of its wall (round 7: a broader rim)
             e2=(72, 118, 40, 16), e3=(72, 118, 34, 12), wall2=16,       # the second basin on its drum
             e4=(72, 95, 21, 8), wall4=23, e4s=(72, 95, 17, 7),          # the plinth: its foot course (what the water rings run round) and height; its shaft (round 7: taller, in three parts)
             spouts=tuple(math.radians(a) for a in (22, 56, 90, 124, 158)))   # five spouts round the front of the drum (0 = east, 90 = towards the viewer)


def fountain():
    F = FOUNT
    im = Img(F['W'], F['H'])
    cx = F['cx']
    x0, y0, rx0, ry0 = F['e0']
    xs, ys, rxs, rys = F['es']
    ell(im, xs + 7, ys + F['step'] + 3, rxs, rys, lambda x, y, dx, dy: RAMP['dark'][1] if (x + y) % 2 == 0 else None)   # its shade on the paving
    # the step: a low round course of flags, a joint every few pixels
    wall(im, xs, ys, rxs, rys, F['step'], 'cobble', 0.6, 2.2, lambda x, y, dx, k: -0.8 if (x + 3) % 9 == 0 else 0)
    def tread(x, y, dx, dy):
        a = math.atan2(dy, dx)
        return tn('plaza', 2.0 + 0.7 * lit(dx) - (0.9 if int((a + 7) * 14) % 3 == 0 and math.hypot(dx, dy) > 0.9 else 0) + speck(x, y, 3, 0.4), x, y)
    ell(im, xs, ys, rxs, rys, tread)
    # the lower basin: wall (a plinth course, panels, a moulding under the rim), rim, the inner face at the back, the water
    h0 = F['wall0']
    joint = lambda x, y, dx, k: (0.6 if k < 2 else -1.0 if k == 2 or k == h0 - 3 else -0.5 if k >= h0 - 2 else (-0.9 if (x + 4) % 14 == 0 else 0)) + speck(x, y, 5, 0.4)
    wall(im, x0, y0, rx0, ry0, h0, 'plaza', 0.3, 2.4, joint)
    x1, y1, rx1, ry1 = F['e1']

    def rim(x, y, dx, dy):
        a = math.atan2(dy, dx)
        d = math.hypot(dx, dy)
        t = 2.4 + 0.9 * lit(dx) - (0.8 if int((a + 7) * 12) % 4 == 0 and abs(d - 0.95) < 0.05 else 0) + (0.5 if d > 0.97 else 0) + speck(x, y, 9, 0.4)
        return tn('plaza', t, x, y)
    ell(im, x0, y0, rx0, ry0, rim)

    def water(x, y, dx, dy):
        if dy < 0 and y < y1 - ry1 * math.sqrt(max(0, 1 - dx * dx)) + 5:      # the inner face of the far rim
            return tn('cobble', 1.2 + 1.0 * lit(-dx), x, y)
        d = math.hypot(dx, dy)
        t = 1.5 + 0.9 * (1 - d) + (0.5 if d > 0.95 else 0) + (0.5 if (x * 3 + y * 7) % 23 == 0 else 0)
        return tn('sea', t, x, y)
    ell(im, x1, y1, rx1, ry1, water)
    # the second basin on its drum
    x2, y2, rx2, ry2 = F['e2']
    h2 = F['wall2']
    ell(im, x2 + 6, y2 + ry2 + h2 - 4, rx2 + 3, 8, lambda x, y, dx, dy: C('sea', 0) if (x + y) % 2 == 0 and im.get(x, y)[3] else None)   # its shade on the water
    band = lambda x, y, dx, k: (-1.0 if k in (3, h2 - 4) else 0.5 if k in (0, 1, 2) else -0.4 if k > h2 - 4 else 0) + speck(x, y, 2, 0.4)
    wall(im, x2, y2, rx2, ry2, h2, 'cobble', 0.9, 3.2, band)
    ell(im, x2, y2, rx2, ry2, lambda x, y, dx, dy: tn('plaza', 2.5 + 0.8 * lit(dx) + (0.4 if math.hypot(dx, dy) > 0.96 else 0) + speck(x, y, 4, 0.4), x, y))
    x3, y3, rx3, ry3 = F['e3']

    def water2(x, y, dx, dy):
        if dy < 0 and y < y3 - ry3 * math.sqrt(max(0, 1 - dx * dx)) + 4:
            return tn('cobble', 1.0 + 1.0 * lit(-dx), x, y)
        return tn('sea', 2.0 + 0.8 * (1 - math.hypot(dx, dy)), x, y)
    ell(im, x3, y3, rx3, ry3, water2)
    for a in F['spouts']:                                     # bronze lion masks on the drum: mane, brow, a dark mouth each
        sx, sy = int(x2 + rx2 * math.cos(a)), int(y2 + ry2 * math.sin(a)) + 4
        for j in range(7):
            for i in range(-3, 4):
                if abs(i) == 3 and j in (0, 6) or abs(i) + j > 8:
                    continue
                im.p(sx + i, sy + j, BRONZE[1 if abs(i) == 3 or j == 0 else 4 if i < 0 and j < 3 else 3 if j < 4 else 2])
        im.p(sx - 1, sy + 2, BRONZE[0]); im.p(sx + 1, sy + 2, BRONZE[0])
        im.p(sx, sy + 4, BRONZE[0]); im.p(sx - 1, sy + 5, BRONZE[0]); im.p(sx, sy + 5, BRONZE[0]); im.p(sx + 1, sy + 5, BRONZE[0])
    # the plinth with its plaque. Round 7: taller and in three parts - a foot course, the shaft, a cornice -, with a framed
    # inscription tablet, so that basin, plinth and figure read as ONE monument (the figure stood on a stub and looked set
    # down on the fountain rather than part of it).
    x4, y4, rx4, ry4 = F['e4s']
    h4 = F['wall4']
    xb_, yb_, rxb, ryb = F['e4']
    wall(im, xb_, y4 + h4 - 5, rxb, ryb, 5, 'cobble', 1.2, 3.2, lambda x, y, dx, k: (0.4 if k == 0 else -0.6 if k == 4 else 0) + speck(x, y, 6, 0.3))
    ell(im, xb_, y4 + h4 - 5, rxb, ryb, lambda x, y, dx, dy: tn('plaza', 2.6 + 0.5 * lit(dx) - (0.9 if dx * dx + dy * dy > 0.86 else 0), x, y))
    wall(im, x4, y4, rx4, ry4, h4 - 5, 'plaza', 1.0, 3.3, lambda x, y, dx, k: (-1.0 if k in (3, 4) else (-0.7 if abs(abs(dx) - 0.82) < 0.05 and 6 < k < h4 - 8 else 0)) + speck(x, y, 7, 0.3))
    wall(im, x4, y4, rx4 + 2, ry4 + 1, 3, 'plaza', 1.6, 3.6, lambda x, y, dx, k: 0.4 if k == 0 else -0.5 if k == 2 else 0)      # the cornice
    ell(im, x4, y4, rx4 + 2, ry4 + 1, lambda x, y, dx, dy: tn('plaza', 3.0 + 0.4 * lit(dx) - (0.8 if dx * dx + dy * dy > 0.88 else 0), x, y))
    py0 = y4 + ry4 + 6
    for j in range(10):                                       # the tablet: a bronze frame, three lines of lettering
        for i in range(-10, 11):
            fr = j in (0, 9) or abs(i) == 10
            txt = (j == 2 and abs(i) < 7) or (j == 4 and abs(i) < 8) or (j == 6 and abs(i) < 5)
            im.p(x4 + i, py0 + j, BRONZE[0] if fr else BRONZE[4] if j == 1 or abs(i) == 9 and j < 8 else BRONZE[5] if txt else BRONZE[2])
    st = statue_chuck()                                       # the fan of cards is part of the figure: in his raised hand
    # His cast shadow (round 7; it was a faint darkening of the water only, and nobody saw it): thrown the way every other
    # shadow of the hour falls (m3.LIGHT), down the monument's levels - the plinth's top, the upper basin, the lower basin and
    # its rim, the step, the paving - and dithered like the basin's own shade on the paving. On water it is the sea's dark
    # tone, on stone the shadows' dark. Where a level is hidden behind a part standing in front of it, nothing is drawn.
    import m3 as _m3
    lx, ly = min(_m3.LIGHT[0], 0.55), _m3.LIGHT[1]            # (the evening's long shadow would leave the picture: held shorter)
    ox, oy, feet = x4 - ST_AX, y4 + 4 - st.h, st.h - 1
    GY = F['es'][1] + F['step']                               # screen row of the ground under the monument's middle
    gy = GY + (oy + feet - y4)                                # ... and under his feet
    zp = GY - y4
    def inside(e, x, y, grow=0):
        return ((x + 0.5 - e[0]) / (e[2] + grow)) ** 2 + ((y + 0.5 - e[1]) / (e[3] + grow)) ** 2 <= 1
    def drum(e, h, x, y):                                     # the silhouette of a drum: its top and its front
        dx = (x + 0.5 - e[0]) / e[2]
        return abs(dx) < 1 and e[1] - e[3] * math.sqrt(1 - dx * dx) <= y <= e[1] + e[3] * math.sqrt(1 - dx * dx) + h
    top4 = (x4, y4, rx4 + 2, ry4 + 1)
    levels = [(zp, top4, ()), (GY - F['e2'][1], F['e2'], ((top4, h4),)), (GY - F['e0'][1], F['e0'], ((top4, h4), (F['e2'], F['wall2']))),
              (F['step'], F['es'], ((top4, h4), (F['e2'], F['wall2']), (F['e0'], F['wall0']))), (0, None, ())]
    sea = set(tuple(c) for c in RAMP['sea'])
    lies = set()
    for py in range(st.h):
        for px in range(st.w):
            if not st.get(px, py)[3]:
                continue
            Z = zp + feet - py
            for zl, e, front in levels:
                X, Y = int(round(ox + px + lx * (Z - zl))), int(round(gy + ly * (Z - zl) - zl))
                if e is None or inside(e, X, Y):
                    if not any(drum(fe, fh, X, Y) for fe, fh in front):
                        lies.add((X, Y, zl))
                    break
    for X, Y, zl in lies:
        if (X + Y) % 2 or not (0 <= X < F['W'] and 0 <= Y < F['H']):
            continue
        cur = im.get(X, Y)
        if zl == 0:
            if not cur[3]:
                im.p(X, Y, RAMP['dark'][1])
        elif cur[3]:
            im.p(X, Y, RAMP['sea'][0] if tuple(cur[:3]) in sea else RAMP['dark'][1])
    im.paste(st, ox, oy)
    return im


def fountain_cells(threshold=0.4):
    """The cells the fountain stands on, from its picture's ground plan (the step and all above it), relative to the
    cell of the picture's left edge and to the row of its base line: -> [(dx, dy)] with dy <= 0. The picture's left edge
    lies on a cell's edge, its base 2 px below one (c5_plan.quad_fountain)."""
    F = FOUNT
    xs, ys, rxs, rys = F['es']
    x0, y0, rx0, ry0 = F['e0']
    base = F['base'] - 2                                      # the lower edge of the last row
    def solid(x, y):
        dx = (x + 0.5 - xs) / rxs
        if abs(dx) < 1:
            e = rys * math.sqrt(1 - dx * dx)
            if ys - e <= y <= ys + e + F['step']:
                return True
        dx = (x + 0.5 - x0) / rx0
        if abs(dx) < 1:
            e = ry0 * math.sqrt(1 - dx * dx)
            if y0 - e <= y <= y0 + e + F['wall0']:
                return True
        return False
    out = []
    for cy in range(-6, 1):
        for cx_ in range(F['W'] // 16):
            n = sum(1 for y in range(16) for x in range(16) if solid(cx_ * 16 + x, base + (cy - 1) * 16 + y))
            if n >= threshold * 256:
                out.append((cx_, cy))
    return out


def fountain_slices():
    """-> [(name, Img, dy)] : the slices from left to right; dy = how far the slice's foot lies above the picture's base line."""
    F = FOUNT
    im = fountain()
    out = []
    shade = RAMP['dark'][1]
    for i in range(F['n']):
        xa = i * 16
        xb = F['W'] if i == F['n'] - 1 else xa + 16
        ys = [y for y in range(F['H']) for x in range(xa, xb) if im.get(x, y)[3]]
        top, bot_all = min(ys), max(ys)                       # all of the slice, the shade on the paving too (the founder's shadow can lie behind the basin)
        s = Img(xb - xa, bot_all - top + 1)
        s.im.paste(im.im.crop((xa, top, xb, bot_all + 1)), (0, 0))
        s.px = s.im.load()
        out.append(('fount_s%d' % i, s, F['base'] - bot_all - 1, top))
    return out


# ───────────────────────── where the founder's fountain stood ─────────────────────────
def armillary():
    """Spectral Point: an armillary sphere of brass rings on a stone column."""
    im = Img(44, 62)
    block(im, 10, 50, 24, 4, 6, 'plaza', 2.3, tex=lambda x, y: speck(x, y, 3, 0.4))
    vcyl(im, 17, 32, 10, 19, 'plaza', 0.8, 3.2, tex=lambda x, y: -0.8 if y in (33, 48) else speck(x, y, 1, 0.3))
    block(im, 14, 28, 16, 3, 2, 'plaza', 2.6)
    cx, cy = 22, 16
    for k, (rx, ry, tl) in enumerate(((14, 14, 0), (14, 5, 0.0), (6, 14, 0.0), (14, 9, 0.6))):
        for a in range(0, 360, 2):
            t = math.radians(a)
            x, y = rx * math.cos(t), ry * math.sin(t)
            x, y = x + tl * y * 0.0, y + tl * x * 0.5
            im.p(int(round(cx + x)), int(round(cy + y)), BRONZE[5 if x + y < -6 else 4 if x < 4 else 2])
    line(im, cx - 13, cy + 11, cx + 13, cy - 11, BRONZE[3])                       # the axis with its arrow
    im.p(cx + 13, cy - 12, BRONZE[5]); im.p(cx + 14, cy - 11, BRONZE[5]); im.p(cx + 12, cy - 11, BRONZE[5])
    ball(im, cx, cy, 3.2, 3.2, 'blue', 1.0, 3.4, gloss=0.6)
    line(im, 22, 29, 22, 27, BRONZE[2])
    grass(im, 59, (9, 14, 33))
    return selout(im)


def lilybasin():
    """The South Walk: a low round basin, lily pads, a stone frog on the rim spouting into it."""
    im = Img(62, 44)
    wall(im, 30, 20, 29, 13, 8, 'cobble', 0.8, 3.0, lambda x, y, dx, k: (-0.9 if k == 7 or (x + k // 4 * 5) % 9 == 0 and k % 4 == 3 else 0) + speck(x, y, 3, 0.4))
    ell(im, 30, 20, 29, 13, lambda x, y, dx, dy: tn('plaza', 2.3 + 0.9 * lit(dx) + speck(x, y, 8, 0.5), x, y))

    def w(x, y, dx, dy):
        if dy < 0 and y < 20 - 9.5 * math.sqrt(max(0, 1 - dx * dx)) + 3:
            return tn('cobble', 1.0 + lit(-dx), x, y)
        return tn('sea', 1.7 + 0.8 * (1 - math.hypot(dx, dy)) + (0.6 if (x * 5 + y * 3) % 19 == 0 else 0), x, y)
    ell(im, 30, 20, 25, 9.5, w)
    for px_, py_, r in ((21, 21, 3), (36, 24, 3), (40, 18, 2), (27, 25, 2)):
        ell(im, px_, py_, r + 0.5, r * 0.6 + 0.4, lambda x, y, dx, dy: C('leaf', 3 if dx + dy < -0.2 else 2) if not (dx > 0.3 and abs(dy) < 0.3) else None)
    im.p(21, 20, C('pink', 3)); im.p(22, 20, C('white', 3)); im.p(21, 19, C('pink', 2))
    im.p(40, 17, C('yellow', 3))
    art(im, 6, 9, ['..gg.gg.', '.gGGGGGg', 'gGkGGkGg', 'gGGGGGGg', '.gGddGg.', 'ggGGGGgg', 'gg.gg.gg'], {'g': ('pine', 2), 'G': ('leaf', 2), 'k': ('dark', 0), 'd': ('pine', 1)})
    for i in range(6):                                        # its thin jet
        im.p(13 + i, 14 + (i * i) // 5, C('foam', 2 if i % 2 else 1))
    for x in (2, 8, 49, 55):
        tuft(im, x, 41, 'grass', 3, x)
    for x, c in ((5, 'pink'), (52, 'yellow'), (57, 'pink')):
        im.p(x, 37, C(c, 3)); im.p(x, 38, C('leaf', 2))
    return selout(im)


def fishfount():
    """Port Mulligan's market: an eight-sided stone trough, a column in it, a bronze fish on top spitting water."""
    im = Img(60, 66)
    for y in range(38, 64):                                   # the octagon: top face and front faces
        for x in range(2, 58):
            k = y - 38
            cut = max(0, 8 - k) if k < 8 else max(0, k - 20) if k > 20 else 0
            if x < 2 + cut * 2 or x > 57 - cut * 2:
                continue
            front = k >= 16
            t = (1.9 - (x - 30) * 0.03 - (0.9 if (x - 2) % 14 == 0 else 0) - (k - 16) * 0.06) if front else 2.9 - (x - 30) * 0.02
            sh(im, x, y, 'cobble' if front else 'plaza', t + speck(x, y, 2, 0.4))
    ell(im, 30, 47, 22, 7, lambda x, y, dx, dy: tn('sea', 1.6 + 0.9 * (1 - math.hypot(dx, dy)) + (0.6 if (x * 3 + y * 5) % 17 == 0 else 0), x, y))
    vcyl(im, 26, 20, 8, 28, 'cobble', 0.8, 3.3, tex=lambda x, y: -0.9 if y in (22, 34, 45) else speck(x, y, 4, 0.3))
    block(im, 23, 16, 14, 3, 2, 'plaza', 2.6)
    art(im, 20, 3, ['.......ff.......', '......fFFf...ff.', '.....fFFFFf.fFf.', '..fffFFFFFFfFFf.', '.fFFFFkFFFFFFf..', 'fFFFFFFFFFFFf...', '.fFmFFFFFFFf....', '..ffFFFFFFf.....',
                    '....fFFFFf......', '....fFFFf.......', '.....fFFf.......', '.....fFf........', '....fFFFf.......'],
        {'f': BRONZE[1], 'F': BRONZE[3], 'k': BRONZE[0], 'm': BRONZE[0]})
    for i, (x, y) in enumerate(((21, 10), (19, 11), (17, 13), (16, 16), (15, 20), (15, 25), (15, 31), (15, 37), (15, 42))):
        im.p(x, y, C('foam', 2 if i % 2 else 1)); im.p(x + 1, y + 1, C('sea', 3))
    for i in range(4):                                        # four brass taps round the column
        im.p(24 + i * 4 - (1 if i < 2 else -1), 36, BRONZE[4]); im.p(24 + i * 4 - (1 if i < 2 else -1), 37, BRONZE[2])
    return selout(im)


def prismfount():
    """The atrium of the Spectral Tower: a marble bowl on a foot, a tall crystal standing in the water."""
    im = Img(48, 62)
    block(im, 8, 52, 32, 4, 5, 'white', 2.3)
    vcyl(im, 19, 40, 10, 13, 'white', 1.0, 3.4)
    wall(im, 24, 34, 22, 8, 7, 'white', 0.8, 3.2, lambda x, y, dx, k: -0.8 if k == 6 else 0)
    ell(im, 24, 34, 22, 8, lambda x, y, dx, dy: tn('white', 2.6 + 0.6 * lit(dx), x, y))
    ell(im, 24, 34, 19, 6, lambda x, y, dx, dy: tn('glass', 1.4 + 1.2 * (1 - math.hypot(dx, dy)) + (0.8 if (x * 3 + y * 5) % 13 == 0 else 0), x, y))
    for y in range(3, 35):                                    # the crystal: three facets
        hw = min(6, (y - 2) // 2 + 1) if y < 16 else 6 - max(0, (y - 30))
        for x in range(24 - hw, 24 + hw + 1):
            f = (x - 24) / max(1.0, hw)
            ramp, t = ('glass', 3.4 - (y % 7 == 0) * 0.8) if f < -0.3 else ('purple', 2.8) if f < 0.35 else ('blue', 2.0)
            sh(im, x, y, ramp, t - (0.6 if (x + y) % 9 == 0 else 0))
    for x, y, c in ((15, 8, 'pink'), (34, 14, 'yellow'), (12, 22, 'teal'), (36, 5, 'white')):     # sparks of colour it throws
        im.p(x, y, C(c, 3)); im.p(x + 1, y, C(c, 3))
    return selout(im)


# ───────────────────────── in place of the small well ─────────────────────────
def birdbath():
    im = Img(30, 40)
    block(im, 8, 33, 14, 2, 4, 'cobble', 2.2, tex=lambda x, y: speck(x, y, 2, 0.4))
    vcyl(im, 12, 17, 6, 17, 'plaza', 0.8, 3.3, tex=lambda x, y: -0.8 if y in (19, 30) else (0.4 if y in (24, 25) else speck(x, y, 5, 0.3)))
    wall(im, 15, 11, 12, 4.5, 5, 'plaza', 0.8, 3.1, lambda x, y, dx, k: -0.7 if k == 4 else speck(x, y, 1, 0.3))
    ell(im, 15, 11, 12, 4.5, lambda x, y, dx, dy: tn('plaza', 2.7 + 0.6 * lit(dx), x, y))
    ell(im, 15, 11, 9.5, 3, lambda x, y, dx, dy: tn('sea', 2.0 + 0.9 * (1 - math.hypot(dx, dy)), x, y))
    art(im, 17, 3, ['..kk.', '.kBBy', 'kBBB.', 'kWBBk', '.kBk.', '..k..'], {'k': ('slate', 0), 'B': ('blue', 3), 'W': ('white', 3), 'y': ('orange', 3)})     # a bird on the rim
    for i in range(4):                                        # ivy up the stem
        im.p(12 + (i % 2), 30 - i * 3, C('leaf', 3)); im.p(13 - (i % 2), 29 - i * 3, C('leaf', 1))
    grass(im, 38, (6, 23))
    im.p(5, 35, C('pink', 3)); im.p(25, 36, C('yellow', 3))
    return selout(im)


def sundial():
    im = Img(30, 38)
    block(im, 7, 30, 16, 3, 4, 'cobble', 2.2, tex=lambda x, y: speck(x, y, 2, 0.4))
    block(im, 10, 15, 10, 0, 15, 'plaza', 2.5, tex=lambda x, y: (-0.8 if y in (17, 27) else 0) + speck(x, y, 6, 0.3))
    for y in range(19, 26):                                   # a carved panel on the shaft
        im.p(12, y, C('plaza', 0)); im.p(17, y, C('plaza', 3))
    ell(im, 15, 12, 12, 5, lambda x, y, dx, dy: tn('plaza', 2.8 + 0.5 * lit(dx), x, y))
    wall(im, 15, 12, 12, 5, 2, 'plaza', 0.8, 2.6)
    for a in range(12):                                       # the hour marks
        t = math.radians(a * 30)
        im.p(int(round(15 + 9.5 * math.cos(t))), int(round(11.5 + 3.6 * math.sin(t))), C('slate', 1))
    for i in range(7):                                        # the brass gnomon and its shadow
        for j in range(i + 1):
            im.p(13 + i, 11 - j, BRONZE[4 if j == i else 3])
    for i in range(6):
        im.p(20 + i // 2, 12 + i // 3, C('plaza', 0))
    grass(im, 36, (5, 24))
    return selout(im)


def planters():
    """Three terracotta pots of different size, each with its own plant."""
    im = Img(40, 40)

    def pot(x, y, w, h):
        for j in range(h):
            ins = j * (w // 4) // h
            for i in range(ins, w - ins):
                sh(im, x + i, y + j, 'tile', 0.8 + 2.4 * lit((i + 0.5) / w * 2 - 1) + (0.6 if j < 2 else 0) - (0.9 if j == 2 else 0))
    pot(3, 24, 13, 13); pot(18, 20, 15, 17); pot(27, 30, 10, 8)
    leaves(im, 9.5, 17, 7, 7.5, 'leaf', 3, 'pink', 6)
    for y in range(4, 20):                                    # a little bay tree on a stem in the big pot
        im.p(25, y + 2, C('wood', 1 if y % 2 else 2))
    leaves(im, 25.5, 9, 7.5, 7.5, 'pine', 5)
    for i in range(7):                                        # a trailing herb in the small one
        tuft(im, 28 + i, 30, 'palm', 2, i)
    im.p(31, 27, C('yellow', 3)); im.p(34, 28, C('yellow', 3)); im.p(29, 28, C('white', 3))
    return selout(im)


def urn():
    im = Img(30, 44)
    block(im, 7, 34, 16, 3, 6, 'plaza', 2.4, tex=lambda x, y: (-0.8 if y == 39 else 0) + speck(x, y, 3, 0.3))
    for y in range(18, 34):                                   # the urn's belly, neck and foot
        k = y - 18
        hw = (5, 7, 8, 9, 9, 9, 8, 7, 6, 5, 4, 3, 3, 4, 5, 6)[k]
        for x in range(15 - hw, 15 + hw):
            sh(im, x, y, 'plaza', 0.8 + 2.5 * lit((x + 0.5 - 15) / hw) - (0.8 if k in (1, 11) else 0) + (0.3 if k == 0 else 0))
    for x in (6, 23):                                         # two handles
        for y in range(20, 25):
            im.p(x, y, C('plaza', 1 if x > 15 else 3))
    leaves(im, 15, 12, 10, 7.5, 'leaf', 7, 'purple', 9)
    for i in range(6):                                        # trailing ivy
        im.p(7 - (i > 3), 17 + i, C('leaf', 2)); im.p(23 + (i > 2), 16 + i, C('leaf', 1))
    grass(im, 42, (5, 25))
    return selout(im)


def tubs():
    """Two half barrels planted with herbs and flowers, a watering can beside them."""
    im = Img(44, 34)

    def tub(x, y, w, h, seed):
        for j in range(h):
            for i in range(w):
                u = (i + 0.5) / w * 2 - 1
                if j >= h - 2 and abs(u) > 0.85:
                    continue
                band = j in (2, h - 4)
                sh(im, x + i, y + j, 'slate' if band else 'wood', (1.0 + 1.6 * lit(u)) if band else 0.8 + 2.3 * lit(u) - (0.7 if (i + seed) % 4 == 0 else 0))
        ell(im, x + w / 2.0, y, w / 2.0, 2.5, lambda xx, yy, dx, dy: C('dirt', 0 if (xx + yy) % 3 else 1))
    tub(2, 18, 17, 14, 0); tub(21, 14, 19, 18, 1)
    leaves(im, 10.5, 13, 8, 6, 'palm', 2, 'yellow', 7)
    leaves(im, 30.5, 9, 9, 7, 'leaf', 4, 'red', 8)
    for x in (26, 30, 34):                                    # tall stalks
        for y in range(1, 6):
            im.p(x, y + (x % 3), C('leaf', 3))
        im.p(x, 1 + (x % 3), C('pink', 3))
    art(im, 0, 24, ['...ss.....', '..s..s..s.', '.ssssss.s.', '.sSSSSsss.', '.sSSSSss..', '.sSSSSs...', '.sSSSSs...', '.ssssss...'], {'s': ('teal', 1), 'S': ('teal', 3)})
    return selout(im)


# ───────────────────────── a landmark for every map between the places ─────────────────────────
def windharp():
    """cliff_walk: a wind harp, a tall frame strung with wires."""
    im = Img(34, 60)
    block(im, 5, 52, 24, 3, 5, 'cobble', 2.2, tex=lambda x, y: speck(x, y, 1, 0.4))
    post(im, 8, 6, 52, 'wood', 3); post(im, 24, 10, 52, 'wood', 3)
    for i in range(19):
        im.p(8 + i, 6 + i // 5, C('wood', 3)); im.p(8 + i, 7 + i // 5, C('wood', 1))
    for k in range(6):
        x = 12 + k * 2
        for y in range(9 + k // 2, 51):
            if (y + k) % 7:
                im.p(x, y, C('white', 3 if k % 2 else 1))
    for k in range(6):
        im.p(12 + k * 2, 51, BRONZE[4])
    for i, c in enumerate(RIBBONS):                            # the knots of the ribbons tied to the frame; the ribbons fly (CLOTH)
        im.p(27, 14 + i * 6, C(c, 3)); im.p(27, 15 + i * 6, C(c, 2))
    grass(im, 58, (4, 30))
    return selout(im)


RIBBONS = ('red', 'yellow', 'teal')


def waycross():
    """harbor_road: a stone wayside cross on steps, a jar of flowers at its foot."""
    im = Img(34, 58)
    block(im, 4, 48, 26, 3, 6, 'cobble', 2.1, tex=lambda x, y: speck(x, y, 3, 0.5))
    block(im, 9, 42, 16, 2, 5, 'cobble', 2.4, tex=lambda x, y: speck(x, y, 5, 0.5))
    block(im, 14, 6, 6, 0, 37, 'plaza', 2.4, tex=lambda x, y: speck(x, y, 7, 0.4) - (0.5 if y % 11 == 0 else 0))
    block(im, 6, 14, 22, 2, 5, 'plaza', 2.4, tex=lambda x, y: speck(x, y, 8, 0.4))
    ell(im, 17, 17, 5, 5, lambda x, y, dx, dy: C('plaza', 0) if 0.55 < math.hypot(dx, dy) < 0.95 else None)
    for x, y in ((15, 8), (9, 20), (24, 20), (15, 34)):
        im.p(x, y, C('leaf', 2)); im.p(x + 1, y + 1, C('leaf', 1))            # moss
    art(im, 22, 41, ['.p.y.', 'ypgp.', '.ggg.', '.bbb.', '.bBb.', '.bbb.'], {'p': ('pink', 3), 'y': ('yellow', 3), 'g': ('leaf', 2), 'b': ('blue', 1), 'B': ('blue', 3)})
    grass(im, 56, (3, 29))
    return selout(im)


def tollbox():
    """toll_bridge: the old toll keeper's sentry box with its striped bar and an iron coin chest."""
    im = Img(50, 56)
    block(im, 4, 16, 18, 0, 36, 'white', 2.5, tex=lambda x, y: (-0.9 if (x - 4) % 6 == 0 else 0) + (0.3 if y % 9 == 0 else 0))
    for y in range(4, 17):                                    # the pointed roof
        hw = (y - 3)
        for x in range(13 - hw, 13 + hw + 1):
            if 2 <= x <= 24:
                sh(im, x, y, 'red', 2.9 - (x - 13) * 0.12 - (0.8 if y == 16 else 0))
    im.p(13, 2, BRONZE[4]); im.p(13, 3, BRONZE[3])
    for y in range(26, 52):                                   # the door opening and a stool inside
        for x in range(9, 18):
            im.p(x, y, C('dark', 1 if x > 10 else 0))
    art(im, 10, 44, ['wwwwww', '.w..w.', '.w..w.', '.w..w.'], {'w': ('wood', 2)})
    for x in range(22, 48):                                   # the bar, red and white
        for j in range(3):
            im.p(x, 30 + j - (x - 22) // 9, C('red' if (x // 5) % 2 else 'white', 3 - j))
    post(im, 44, 26, 52, 'wood', 3)
    art(im, 28, 42, ['.kkkkkkkk.', 'kSSSSSSSSk', 'kssssssssk', 'kkkkyykkkk', 'kSSSyySSSk', 'kssssssssk', 'kssssssssk', 'kkkkkkkkkk'], {'k': ('slate', 0), 'S': ('slate', 3), 's': ('slate', 2), 'y': ('gold', 2)})
    grass(im, 54, (2, 25, 40))
    return selout(im)


def boatwreck():
    """cove_path: a rowing boat turned keel up, barnacles on its planks, a hole stove in."""
    im = Img(56, 30)
    for x in range(2, 54):
        u = (x - 28) / 26.0
        top = int(22 - 16 * math.sqrt(max(0, 1 - u * u)))
        for y in range(top, 26):
            k = (y - top) / max(1.0, 26 - top)
            sh(im, x, y, 'teal' if y > 20 else 'plank', 3.1 - 2.0 * k - (0.9 if (y - top) % 5 == 4 else 0) - (0.4 if u > 0.4 else 0) + hgrain(x, y, 3, 0.4))
    for x in range(4, 52):                                    # the keel
        im.p(x, int(22 - 16 * math.sqrt(max(0, 1 - ((x - 28) / 26.0) ** 2))) - 1, C('wood', 1))
    ell(im, 36, 16, 4, 3, lambda x, y, dx, dy: C('dark', 0 if dx * dx + dy * dy < 0.5 else 1))
    for i in range(14):                                       # barnacles and weed
        x, y = 6 + int(_h(i, 5) * 44), 14 + int(_h(i, 9) * 10)
        if im.get(x, y)[3]:
            im.p(x, y, C('white', 2 + i % 2)); im.p(x + 1, y, C('white', 1))
    for x in (9, 10, 45, 46, 47):
        im.p(x, 24, C('pine', 2)); im.p(x, 25, C('pine', 1))
    post(im, 50, 20, 27, 'wood', 2)                           # an oar stuck in the sand
    grass(im, 28, (3, 30, 52))
    return selout(im)


def buoys():
    """ferry_bay: channel buoys hauled out for painting, a rusty anchor leaning on them."""
    im = Img(50, 46)

    def buoy(cx, by, col, h=22):
        for y in range(by - h, by):
            k = (y - (by - h)) / float(h)
            hw = 2 + int(7 * math.sin(min(1.0, k * 1.25) * math.pi * 0.62))
            for x in range(cx - hw, cx + hw + 1):
                r = 'white' if 0.42 < k < 0.58 else col
                sh(im, x, y, r, 0.8 + 2.5 * lit((x - cx) / (hw + 0.5)) - (0.5 if (x * 3 + y) % 11 == 0 else 0))
        for y in range(by - h - 6, by - h):
            im.p(cx, y, C('slate', 2)); im.p(cx + 1, y, C('slate', 0))
        for x in range(cx - 2, cx + 3):
            im.p(x, by - h - 7, C('slate', 3))
    buoy(12, 42, 'red'); buoy(30, 44, 'leaf', 26); buoy(22, 36, 'yellow', 18)
    art(im, 34, 20, ['...kk....', '..k..k...', '...kk....', '...kk....', 'kkkkkkkk.', '...kk....', '...kk....', '...kk....', '...kk....', '...kk....', 'k..kk..k.', 'kk.kk.kk.', '.kkkkkk..', '..kkkk...'],
        {'k': ('brick', 1)})
    for x, y in ((38, 24), (37, 31), (36, 33)):
        im.p(x, y, C('brick', 3))
    grass(im, 44, (4, 44))
    return selout(im)


def saltheaps():
    """saltings: raked heaps of sea salt, a wooden rake, a barrow half loaded."""
    im = Img(56, 34)
    for cx, by, r in ((12, 30, 10), (30, 26, 8), (26, 32, 7)):
        for y in range(by - r, by):
            hw = int((y - (by - r)) * 1.05) + 1
            for x in range(cx - hw, cx + hw + 1):
                u = (x - cx) / (hw + 0.5)
                sh(im, x, y, 'white', 3.4 - 1.3 * max(0, u) - (0.6 if _h(x * 3, y * 5) > 0.85 else 0))
    line(im, 2, 12, 20, 29, C('wood', 2)); line(im, 3, 12, 21, 29, C('wood', 0))        # the rake
    for i in range(6):
        im.p(i, 10 + (i % 2), C('wood', 3)); im.p(i, 12, C('wood', 1))
    art(im, 36, 16, ['..............w.', 'pppppppppppp.w..', 'pWWWWWWWWWWpw...', '.pPPPPPPPPpw....', '.pPPPPPPPPp.....', '..pppppppp......', '...kkk..l.......', '..kKKKk.l.......', '..kKkKk.l.......', '..kKKKk.........', '...kkk..........'],
        {'p': ('plank', 0), 'P': ('plank', 2), 'W': ('white', 3), 'w': ('wood', 2), 'k': ('slate', 0), 'K': ('slate', 2), 'l': ('wood', 1)})
    for x in (3, 46, 52):
        tuft(im, x, 32, 'reeds' if 'reeds' in RAMP else 'palm', 3, x)
    return selout(im)


def weatherstation():
    """point_road: a louvred instrument box on legs, a wind pennant and whirling cups above it."""
    im = Img(34, 58)
    for x in (9, 22):
        post(im, x, 34, 54, 'white', 2)
    block(im, 6, 18, 20, 3, 14, 'white', 2.6, tex=lambda x, y: -0.9 if y > 21 and (y - 21) % 3 == 0 and 8 < x < 24 else 0)
    post(im, 15, 4, 18, 'slate', 2)
    for i in range(-7, 8):                                    # the cup arms
        im.p(16 + i, 5, C('slate', 3))
    for cx in (8, 24, 16):
        ell(im, cx, 5 if cx != 16 else 3, 2.2, 2.2, lambda x, y, dx, dy: C('slate', 2 if dx < 0 else 0))
    # (the pennant on the post flies at run time: CLOTH)
    art(im, 26, 30, ['.gg.', 'gGGg', 'gGrg', 'gGGg', '.gg.', '.ww.', '.ww.', '.ww.'], {'g': ('slate', 1), 'G': ('glass', 3), 'r': ('red', 3), 'w': ('white', 2)})   # the rain gauge
    for y in range(38, 55):
        im.p(27, y, C('white', 2)); im.p(28, y, C('white', 0))
    grass(im, 56, (5, 18, 30))
    return selout(im)


def whalebone():
    """spit: the jawbones of a whale set up as an arch."""
    im = Img(46, 62)
    for side in (-1, 1):
        for k in range(120):
            t = k / 119.0
            x = 23 + side * (17 - 15 * t * t)
            y = 58 - 54 * math.sin(t * math.pi / 2)
            w = 4 - 2.5 * t
            for i in range(int(w) + 1):
                xx, yy = int(x + i * (1 if side < 0 else -1)), int(y)
                sh(im, xx, yy, 'cream', (3.4 if (side < 0 and i == 0) else 2.2 - (0.8 if side > 0 and i == 0 else 0)) - (0.6 if _h(xx * 5, yy * 3) > 0.86 else 0))
    for y in range(4, 8):
        for x in range(21, 26):
            im.p(x, y, C('wood', 1 if (x + y) % 2 else 2))      # the lashing at the top
    for side in (6, 38):                                      # stones packed round the feet
        stone(im, side, 57, 4.5, 3, 'cobble', side)
        stone(im, side + 4 if side < 20 else side - 4, 59, 3, 2, 'rock', side + 1)
    for i in range(3):
        im.p(22 + i, 8 + i * 2, C('thatch', 2)); im.p(23, 14 + i, C('thatch', 1))
    grass(im, 60, (14, 30))
    return selout(im)


def lookout():
    """headland: a bench of driftwood facing the sea, a brass spyglass on a post, a cairn."""
    im = Img(56, 40)
    for x in (6, 28):
        post(im, x, 22, 34, 'wood', 3)
    for y in range(20, 24):
        for x in range(3, 34):
            sh(im, x, y, 'plank', 3.0 - (y - 20) * 0.5 + hgrain(x, y, 4, 0.5))
    for y in range(10, 18):
        for x in range(4, 33):
            if y in (13, 14):
                continue
            sh(im, x, y, 'plank', 2.6 - (0.6 if y in (12, 17) else 0) + hgrain(x, y, 6, 0.5))
    post(im, 5, 10, 21, 'wood', 2); post(im, 30, 10, 21, 'wood', 2)
    post(im, 41, 14, 36, 'slate', 2)
    art(im, 35, 8, ['........yy', '.....yyyYy', '..yyyYYYyy', 'yyYYYyyy..', 'yYyyy.....', 'yy........'], {'y': BRONZE[2], 'Y': BRONZE[5]})
    for i, (cx, cy, r) in enumerate(((50, 34, 4.5), (47, 36, 3), (52, 30, 3.5), (50, 26, 2.8), (51, 22, 2))):
        stone(im, cx, cy, r, r * 0.75, 'cobble' if i % 2 else 'rock', i + 3)
    grass(im, 38, (2, 18, 38))
    return selout(im)


def stormbell():
    """breakwater: the storm bell in its timber frame, a rope from the clapper."""
    im = Img(36, 58)
    post(im, 5, 8, 54, 'wood', 3); post(im, 28, 8, 54, 'wood', 3)
    for y in range(5, 10):
        for x in range(2, 34):
            sh(im, x, y, 'wood', 3.0 - (y - 5) * 0.5 + hgrain(x, y, 2, 0.5))
    line(im, 7, 22, 13, 10, C('wood', 1)); line(im, 28, 22, 22, 10, C('wood', 1))
    for y in range(12, 28):                                   # the bell
        k = y - 12
        hw = (2, 3, 4, 5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 9, 10, 10)[k]
        for x in range(18 - hw, 18 + hw):
            im.p(x, y, BRONZE[min(5, max(0, int(1 + 4.2 * lit((x + 0.5 - 18) / hw) - (1 if k in (2, 13) else 0))))])
    im.p(17, 10, BRONZE[2]); im.p(18, 10, BRONZE[2]); im.p(17, 11, BRONZE[1]); im.p(18, 11, BRONZE[1])
    im.p(17, 28, BRONZE[1]); im.p(18, 29, BRONZE[3])
    for y in range(30, 46):
        im.p(18 + (1 if y % 6 < 3 else 0), y, C('thatch', 3 if y % 2 else 1))
    art(im, 9, 44, ['wwwwwww', 'wcccccw', 'wcrrrcw', 'wcccccw', 'wwwwwww'], {'w': ('wood', 1), 'c': ('cream', 3), 'r': ('red', 2)})   # the keeper's notice
    block(im, 1, 52, 34, 2, 3, 'cobble', 2.0, tex=lambda x, y: speck(x, y, 3, 0.5))
    return selout(im)


def beehives():
    """high_meadow: three straw skeps on a plank stand under a little roof."""
    im = Img(52, 46)
    for x in (4, 46):
        post(im, x, 10, 42, 'wood', 2)
    for y in range(4, 11):                                    # the thatched roof
        for x in range(0 + (10 - y) // 2, 52 - (10 - y) // 2):
            sh(im, x, y, 'thatch', 3.2 - (y - 4) * 0.25 - (0.8 if (x + y * 2) % 5 == 0 else 0))
    for y in range(31, 35):
        for x in range(2, 50):
            sh(im, x, y, 'plank', 3.0 - (y - 31) * 0.6 + hgrain(x, y, 2, 0.4))
    for i, cx in enumerate((12, 26, 40)):
        for y in range(15, 31):
            k = (y - 15) / 16.0
            hw = int(2 + 5.5 * math.sin(min(1, k * 1.5) * math.pi / 2))
            for x in range(cx - hw, cx + hw + 1):
                sh(im, x, y, 'thatch', 0.9 + 2.4 * lit((x - cx) / (hw + 0.5)) - (1.0 if (y - 15) % 3 == 2 else 0))
        im.p(cx, 27, C('dark', 0)); im.p(cx + 1, 27, C('dark', 0)); im.p(cx, 28, C('dark', 1))
    for x, y in ((19, 20), (33, 14), (7, 24), (45, 19), (22, 12)):       # bees
        im.p(x, y, C('yellow', 3)); im.p(x + 1, y, C('dark', 0))
    for x, c in ((9, 'pink'), (30, 'yellow'), (44, 'white')):
        tuft(im, x, 44, 'grass', 3, x); im.p(x, 40, C(c, 3))
    return selout(im)


def shrinepost():
    """pine_stair: a little wooden wayside shrine on a post, a candle lantern and a carved card inside."""
    im = Img(30, 58)
    post(im, 13, 28, 54, 'wood', 4)
    block(im, 6, 12, 18, 0, 17, 'plank', 2.5, tex=lambda x, y: vgrain(x, y, 3, 0.5))
    for y in range(15, 27):
        for x in range(9, 21):
            im.p(x, y, C('dark', 1 if (x + y) % 7 else 2))
    for y in range(3, 13):                                    # the shingled gable
        hw = (y - 2) + 2
        for x in range(15 - hw, 15 + hw):
            sh(im, x, y, 'tile', 3.0 - (x - 15) * 0.12 - (0.9 if y % 3 == 0 else 0))
    art(im, 11, 17, ['.wwww.', '.wppw.', '.wpPw.', '.wppw.', '.wwww.', '......', '..yy..', '.yYYy.', '..gg..'], {'w': ('white', 3), 'p': ('purple', 2), 'P': ('purple', 3), 'y': ('yellow', 2), 'Y': ('yellow', 3), 'g': ('gold', 1)})
    for i in range(4):
        im.p(8 + i * 4, 28, C('pink' if i % 2 else 'white', 3))   # a garland under the box
        im.p(9 + i * 4, 29, C('leaf', 2))
    stone(im, 10, 54, 4, 2.5, 'rock', 2, True); stone(im, 21, 55, 3.5, 2.2, 'cobble', 4)
    grass(im, 56, (5, 25))
    return selout(im)


def stonecircle():
    """foothills: a ring of old standing stones, one fallen, moss on their north sides."""
    im = Img(88, 60)
    pts = [(math.radians(a), a) for a in (200, 235, 270, 305, 340, 20, 60, 120, 160)]
    for t, a in sorted(pts, key=lambda p: math.sin(p[0])):
        cx, cy = 44 + 36 * math.cos(t), 38 + 16 * math.sin(t)
        hgt = 20 + int(_h(a, 3) * 10)
        if a == 60:                                           # the fallen one
            stone(im, cx, cy + 4, 9, 3.5, 'cobble', a, True)
            continue
        w = 4 + int(_h(a, 7) * 2.5)
        for y in range(int(cy - hgt), int(cy) + 3):
            k = (y - (cy - hgt)) / float(hgt)
            hw = max(1.5, w * (0.55 + 0.5 * min(1, k * 2)) + (_s(y * 0.3, a) - 0.5) * 2)
            for x in range(int(cx - hw), int(cx + hw) + 1):
                sh(im, x, y, 'cobble' if a % 3 else 'rock', 0.8 + 2.4 * lit((x - cx) / (hw + 0.5)) + speck(x, y, a, 0.6) - (0.5 if k < 0.08 else 0))
        for y in range(int(cy - hgt) + 2, int(cy - hgt) + 9):
            if _h(y, a) > 0.4:
                im.p(int(cx - w * 0.5), y, C('leaf', 2)); im.p(int(cx - w * 0.5) + 1, y + 1, C('leaf', 1))
    ell(im, 44, 42, 6, 3, lambda x, y, dx, dy: C('rock', 1 if (x + y) % 2 else 0))          # an old fire scar in the middle
    for x in (20, 36, 52, 68):
        tuft(im, x, 57, 'grass', 3, x)
    return selout(im)


def millwheel():
    """river_run: the wheel of a vanished mill, still on its axle between two stone piers."""
    im = Img(60, 60)
    for x0 in (2, 46):
        block(im, x0, 34, 12, 3, 20, 'cobble', 2.2, tex=lambda x, y: (-0.9 if y % 6 == 0 or (x + (y // 6) * 4) % 8 == 0 else 0) + speck(x, y, 2, 0.3))
    cx, cy = 30, 30
    for a in range(0, 360):
        t = math.radians(a)
        for r in (24, 23, 19, 18):
            x, y = int(round(cx + r * math.cos(t))), int(round(cy + r * math.sin(t) * 0.94))
            sh(im, x, y, 'wood', 2.9 - 1.6 * (math.cos(t - 2.3) < 0) - (0.5 if r in (23, 18) else 0))
    for k in range(8):
        t = math.radians(k * 45 + 10)
        line(im, cx, cy, int(cx + 22 * math.cos(t)), int(cy + 22 * 0.94 * math.sin(t)), C('wood', 2 if k % 2 else 1))
    for k in range(16):                                       # the paddles
        t = math.radians(k * 22.5)
        x, y = cx + 26 * math.cos(t), cy + 26 * 0.94 * math.sin(t)
        for i in range(-2, 3):
            xx, yy = int(round(x - i * math.sin(t))), int(round(y + i * math.cos(t)))
            im.p(xx, yy, C('plank', 3 if math.cos(t - 2.3) > 0 else 1))
    ball(im, cx, cy, 3.5, 3.5, 'slate', 0.8, 3.2)
    for x in range(12, 48):
        if x % 3:
            im.p(x, 28 + (x % 2), C('wood', 0)) if abs(x - 30) > 25 else None
    for i in range(10):                                       # moss and weed on the lower rim
        a = math.radians(40 + i * 11)
        im.p(int(cx + 24 * math.cos(a)), int(cy + 22.5 * math.sin(a)), C('leaf', 2 if i % 2 else 3))
    for x in (16, 24, 36, 42):
        tuft(im, x, 58, 'palm', 3, x)
    return selout(im)


def honeycart():
    """honey_hollow: a hand cart with honey jars and a board with the price chalked on it."""
    im = Img(54, 42)
    for y in range(18, 26):
        for x in range(8, 44):
            sh(im, x, y, 'plank', 2.8 - (y - 18) * 0.18 - (0.9 if y in (21, 25) else 0) + hgrain(x, y, 5, 0.4))
    line(im, 44, 22, 53, 16, C('wood', 2)); line(im, 44, 23, 53, 17, C('wood', 0))
    for cx in (17, 36):                                       # the wheels
        for a in range(0, 360, 3):
            t = math.radians(a)
            for r in (9, 8):
                im.p(int(round(cx + r * math.cos(t))), int(round(31 + r * math.sin(t))), C('wood', 1 if r == 8 else (3 if math.sin(t) < -0.2 else 2)))
        for k in range(6):
            t = math.radians(k * 60)
            line(im, cx, 31, int(cx + 7 * math.cos(t)), int(31 + 7 * math.sin(t)), C('wood', 2))
        im.p(cx, 31, C('slate', 3))
    for i, x in enumerate((10, 16, 22, 28, 34)):              # jars
        for y in range(11, 18):
            for xx in range(x, x + 5):
                im.p(xx, y, C('gold' if y > 12 else 'cream', (2 if xx == x else 3 if xx < x + 3 else 1) if y > 12 else 3))
        im.p(x + 1, 13, C('yellow', 3))
    art(im, 38, 4, ['kkkkkkkk', 'kddddddk', 'kdwwdwdk', 'kddddddk', 'kdwdwwdk', 'kddddddk', 'kkkkkkkk', '...kk...', '...kk...', '...kk...', '...kk...', '...kk...', '...kk...', '...kk...'],
        {'k': ('wood', 1), 'd': ('slate', 1), 'w': ('white', 3)})
    for x, y in ((6, 8), (26, 6), (33, 9)):
        im.p(x, y, C('yellow', 3)); im.p(x + 1, y, C('dark', 0))
    grass(im, 40, (5, 27, 48))
    return selout(im)


def handcar():
    """works_road: a rusted pump trolley on a few yards of rail, weeds through the sleepers."""
    im = Img(58, 38)
    for x in range(0, 58, 9):                                 # sleepers
        for y in range(28, 36):
            for i in range(4):
                sh(im, x + i, y, 'wood', 1.8 - i * 0.3 + vgrain(x + i, y, 2, 0.4))
    for x in range(0, 58):
        im.p(x, 29, C('slate', 3)); im.p(x, 30, C('slate', 1)); im.p(x, 34, C('slate', 3)); im.p(x, 35, C('slate', 0))
    for y in range(20, 26):
        for x in range(10, 48):
            sh(im, x, y, 'brick', 2.6 - (y - 20) * 0.3 - (0.8 if _h(x * 3, y * 7) > 0.8 else 0))
    for cx in (17, 41):
        ell(im, cx, 29, 5, 5, lambda x, y, dx, dy: C('slate', 0 if dx * dx + dy * dy > 0.6 else 2 if dx + dy < 0 else 1))
    post(im, 28, 8, 20, 'slate', 3)
    line(im, 14, 6, 44, 12, C('brick', 2)); line(im, 14, 7, 44, 13, C('brick', 0))
    for x, y in ((12, 4), (45, 10)):
        for j in range(5):
            im.p(x, y + j, C('wood', 2)); im.p(x + 1, y + j, C('wood', 0))
    for x in (5, 23, 34, 52):
        tuft(im, x, 36, 'palm', 3, x)
    im.p(24, 32, C('yellow', 3)); im.p(53, 31, C('white', 3))
    return selout(im)


def semaphore():
    """signal_ridge: an old signal mast, two wooden arms and a lantern, a ladder up its side."""
    im = Img(40, 64)
    block(im, 12, 56, 16, 3, 4, 'cobble', 2.1, tex=lambda x, y: speck(x, y, 2, 0.5))
    post(im, 18, 4, 56, 'white', 3)
    for y in range(14, 54, 4):
        im.p(21, y, C('slate', 1)); im.p(22, y, C('slate', 2)); im.p(23, y, C('slate', 1))
    for y in range(12, 56):
        im.p(24, y, C('slate', 2))
    for k, (ang, y0) in enumerate(((-35, 12), (25, 24))):     # the arms, red with a white band
        t = math.radians(ang)
        for i in range(0, 17):
            for j in range(-1, 3):
                x, y = 20 + i * math.cos(t) * (1 if k == 0 else -1) - j * math.sin(t), y0 + i * math.sin(t) + j
                im.p(int(round(x)), int(round(y)), C('white' if 9 < i < 13 else 'red', 3 - (j + 1)))
    art(im, 15, 0, ['.kkk.', 'kyYyk', 'kYYYk', 'kyYyk', '.kkk.'], {'k': ('slate', 0), 'y': ('yellow', 2), 'Y': ('yellow', 3)})
    line(im, 19, 30, 6, 58, C('slate', 1)); line(im, 20, 30, 34, 58, C('slate', 1))          # stays
    grass(im, 62, (8, 32))
    return selout(im)


def ropewinch():
    """far_gorge: a windlass over the edge, its rope run out, a bucket standing by."""
    im = Img(48, 44)
    for x0 in (6, 34):
        line(im, x0, 40, x0 + 4, 12, C('wood', 2)); line(im, x0 + 1, 40, x0 + 5, 12, C('wood', 3)); line(im, x0 + 8, 40, x0 + 5, 12, C('wood', 1)); line(im, x0 + 9, 40, x0 + 6, 12, C('wood', 0))
    for y in range(14, 22):                                   # the drum with rope wound on it
        for x in range(10, 40):
            sh(im, x, y, 'thatch', 0.9 + 2.4 * lit((y - 17.5) / 4.0) - (0.9 if x % 3 == 0 else 0))
    for x in (8, 9, 40, 41):
        for y in range(13, 23):
            im.p(x, y, C('wood', 2 if x in (8, 40) else 0))
    art(im, 41, 10, ['..kk', '..kk', '..kk', 'kkkk', 'kk..'], {'k': ('slate', 1)})         # the crank
    for y in range(22, 44):
        im.p(24, y, C('thatch', 3 if y % 2 else 1))
    art(im, 0, 30, ['.s....s.', 's.ssss.s', 'sWWWWWWs', 'swwwwwws', '.swwwws.', '.swwwws.', '.ssssss.'], {'s': ('slate', 1), 'W': ('wood', 3), 'w': ('wood', 2)})
    stone(im, 40, 39, 5, 3.2, 'rock', 4, True)
    grass(im, 42, (14, 30))
    return selout(im)


def ashtree():
    """ash_fields: a tree burned to charcoal, ribbons and luck tokens tied into what is left."""
    im = Img(48, 64)

    def limb(x0, y0, x1, y1, w):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1):
            k = i / float(n)
            x, y, ww = x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, max(1.0, w * (1 - 0.7 * k))
            for j in range(int(ww) + 1):
                xx = int(x + j - ww / 2)
                im.p(xx, int(y), C('dark', 3 if j == 0 else 1) if _h(xx, int(y)) < 0.85 else C('ash', 3))
    limb(24, 60, 23, 30, 7); limb(23, 32, 10, 12, 4); limb(23, 30, 36, 10, 4); limb(14, 18, 4, 14, 2); limb(33, 15, 42, 16, 2); limb(23, 34, 24, 6, 3); limb(30, 20, 30, 6, 2)
    for i, (x, y, c) in enumerate(((10, 13, 'red'), (36, 11, 'yellow'), (5, 15, 'teal'), (41, 17, 'pink'), (24, 8, 'white'), (30, 8, 'purple'))):
        for j in range(5 + i % 3):
            im.p(x + (j // 3) * (1 if i % 2 else -1), y + j, C(c, 3 if j < 3 else 2))
    for x in range(16, 33):                                   # roots and cinders
        if _h(x, 2) > 0.4:
            im.p(x, 60 + (x % 2), C('ash', 1))
    im.p(19, 61, C('lava', 2)); im.p(28, 62, C('lava', 1))
    return selout(im)


def lavabomb():
    """black_flow: a lava bomb the size of a cart, split open; the inside is black glass."""
    im = Img(52, 36)
    stone(im, 17, 20, 15, 12, 'rock', 3)
    stone(im, 37, 23, 12, 9.5, 'rock', 8)
    for y in range(8, 32):                                    # the split faces: glass with bright edges
        for x in range(22, 31):
            if abs(x - (26 + math.sin(y * 0.7) * 2)) < 1.6 + (y - 8) * 0.05:
                im.p(x, y, C('dark', 0))
            elif im.get(x, y)[3] and abs(x - (26 + math.sin(y * 0.7) * 2)) < 3.4:
                im.p(x, y, C('purple', 2 if (x + y) % 3 else 3) if x < 26 else C('slate', 2))
    for x, y in ((12, 13), (9, 22), (40, 18), (44, 26), (19, 27)):     # bubbles in the crust
        im.p(x, y, C('rock', 0)); im.p(x + 1, y, C('rock', 0)); im.p(x, y + 1, C('rock', 3))
    for x, y in ((24, 15), (28, 22), (25, 27)):
        im.p(x, y, C('glass', 3))
    stone(im, 6, 32, 3, 2, 'rock', 5); stone(im, 47, 33, 2.5, 1.8, 'rock', 6)
    return selout(im)


def derrick():
    """quarry: a timber derrick with a block of cut stone hanging in its sling."""
    im = Img(56, 64)
    block(im, 2, 56, 30, 3, 4, 'wood', 2.2, tex=lambda x, y: hgrain(x, y, 2, 0.5))
    post(im, 10, 6, 56, 'wood', 4)
    line(im, 12, 10, 46, 4, C('wood', 3)); line(im, 12, 11, 46, 5, C('wood', 2)); line(im, 12, 12, 46, 6, C('wood', 0))       # the jib
    line(im, 13, 40, 30, 8, C('wood', 1)); line(im, 14, 40, 31, 8, C('wood', 2))                                               # its strut
    line(im, 11, 6, 2, 56, C('slate', 1)); line(im, 46, 4, 12, 4, C('slate', 2))                                               # stays
    for y in range(6, 34):
        im.p(44, y, C('thatch', 3 if y % 2 else 1))
    art(im, 42, 2, ['.kk.', 'kSSk', 'kSSk', '.kk.'], {'k': ('slate', 0), 'S': ('slate', 3)})
    block(im, 35, 34, 18, 5, 12, 'plaza', 2.5, tex=lambda x, y: speck(x, y, 4, 0.5) - (0.6 if y == 44 else 0))
    for x in (38, 49):
        for y in range(33, 52):
            im.p(x, y, C('thatch', 2 if y % 2 else 1))
    line(im, 38, 33, 44, 28, C('thatch', 2)); line(im, 49, 33, 44, 28, C('thatch', 1))
    art(im, 16, 46, ['.kkkk.', 'kSSSSk', 'kSkkSk', 'kSSSSk', '.kkkk.'], {'k': ('slate', 0), 'S': ('slate', 2)})                     # the winch drum
    stone(im, 36, 59, 4, 2.5, 'plaza', 3); stone(im, 46, 60, 3, 2, 'cobble', 5)
    return selout(im)


def totem():
    """pine_cliffs: a driftwood post carved with the faces of three cards' creatures, weathered silver."""
    im = Img(26, 62)
    for y in range(4, 58):
        k = y - 4
        hw = 6 + (1 if (k // 18) * 18 + 2 < k < (k // 18) * 18 + 15 else 0)
        for x in range(13 - hw, 13 + hw):
            sh(im, x, y, 'cobble' if _h(x, y // 4) > 0.3 else 'wood', 0.9 + 2.3 * lit((x + 0.5 - 13) / hw) + vgrain(x, y, 2, 0.5) - (1.0 if k % 18 == 0 else 0))
    faces = (['k.kk.k', '......', 'kWkkWk', '......', '.kkkk.', 'k.kk.k'], ['.kkkk.', 'kWkkWk', '......', '..kk..', 'kkkkkk', '.k..k.'], ['kk..kk', 'kWkkWk', '..kk..', '.kkkk.', 'k....k', '.kkkk.'])
    for i, f in enumerate(faces):
        art(im, 10, 9 + i * 18, f, {'k': ('rock', 0), 'W': ('white', 3)})
    for side in (-1, 1):                                      # wings on the top figure
        for i in range(6):
            for j in range(3):
                im.p(13 + side * (7 + i), 8 + j + i // 2, C('wood', 3 - j))
    for i, c in enumerate(('red', 'teal', 'yellow')):
        im.p(8, 22 + i * 18, C(c, 2)); im.p(17, 22 + i * 18, C(c, 2))
    stone(im, 7, 58, 4, 2.5, 'rock', 1, True); stone(im, 19, 59, 3.5, 2.2, 'rock', 2)
    return selout(im)


def figurehead():
    """gull_stacks: a ship's figurehead wedged upright in the rocks: a woman of painted wood, the paint nearly gone."""
    im = Img(36, 56)
    stone(im, 10, 49, 9, 6, 'rock', 2, True); stone(im, 26, 50, 8, 5, 'rock', 5); stone(im, 18, 52, 6, 3.5, 'cobble', 7)
    art(im, 9, 3, [
        '.....hhhh.......', '....hHHHHh......', '...hHHsssSh.....', '...hHsSSkSs.....', '...hHsSSSSs.....', '...hhHssSs......', '....hhHsss......', '..bbbBBBBbb.....',
        '.bBBBBWWBBBb....', '.bBBBWWWWBBBb...', 'bBBsBBWWBBsBb...', 'bBsSbBBBBbSsb...', '.bsSbBBBBbSs....', '..sSbBBBBbs.....', '...bBBBBBBb.....', '...bBBgBBBb.....', '...bBBgBBBb.....',
        '...bBBBBBBBb....', '..bBBBBgBBBb....', '..bBBBBBBBBb....', '..bBBgBBBBBBb...', '..bBBBBBBBBBb...', '.bBBBBBBgBBBb...', '.bBBBgBBBBBBb...', '.bBBBBBBBBBBBb..', '.bBBBBBgBBBBBb..',
        '.bbBBBBBBBBBbb..', '..bbbBBBBBbbb...', '....bbbbbbb.....', '.....wwwww......', '.....wWWWw......', '.....wWWWw......', '.....wWWWw......', '.....wWWWw......', '.....wWWWw......', '.....wWWWw......',
        '.....wWWWw......', '.....wWWWw......', '.....wWWWw......', '.....wWWWw......', '.....wWWWw......', '.....wWWWw......'],
        {'h': ('thatch', 1), 'H': ('thatch', 3), 's': ('cream', 1), 'S': ('cream', 3), 'k': ('dark', 0), 'b': ('teal', 0), 'B': ('teal', 2), 'W': ('white', 2), 'g': ('gold', 2), 'w': ('wood', 0)})
    art(im, 14, 32, ['WWW', 'WWW', 'WWW', 'WWW', 'WWW', 'WWW', 'WWW', 'WWW', 'WWW', 'WWW', 'WWW', 'WWW', 'WWW'], {'W': ('wood', 2)})
    for x, y in ((12, 14), (21, 22), (11, 27), (17, 36)):     # salt and gull droppings
        im.p(x, y, C('white', 3))
    art(im, 23, 0, ['.ww..', 'wWWy.', '.WWW.', '.gWg.'], {'w': ('white', 1), 'W': ('white', 3), 'y': ('orange', 3), 'g': ('slate', 2)})   # a gull on her shoulder
    return selout(im)


def lightningrod():
    """storm_stair: an iron lightning rod on a cairn, the stones round it fused to glass."""
    im = Img(34, 64)
    for i, (cx, cy, r) in enumerate(((17, 56, 12), (10, 52, 6), (24, 51, 6.5), (17, 47, 7), (14, 42, 4.5), (20, 41, 4))):
        stone(im, cx, cy, r, r * 0.6, 'rock' if i % 2 else 'cobble', i)
    for y in range(3, 42):
        im.p(17, y, C('slate', 3)); im.p(18, y, C('slate', 1))
    art(im, 14, 0, ['..y....', '.yYy...', '..y..y.', '..s.yYy', '..s..y.', '..sss..'], {'y': ('yellow', 2), 'Y': ('yellow', 3), 's': ('slate', 2)})
    for y in range(12, 40, 9):                                # the glass insulators
        im.p(16, y, C('glass', 3)); im.p(19, y, C('glass', 1))
    for x, y in ((11, 49), (22, 46), (16, 44), (25, 55), (8, 56)):     # fused patches
        im.p(x, y, C('glass', 3)); im.p(x + 1, y, C('purple', 3)); im.p(x, y + 1, C('glass', 1))
    line(im, 18, 40, 28, 58, C('brick', 1))                   # the earth strap
    return selout(im)


def gauge():
    """fumaroles: a surveyor's tripod with a brass thermometer hung over a vent, a log book box at its feet."""
    im = Img(40, 54)
    line(im, 20, 6, 6, 50, C('wood', 2)); line(im, 21, 6, 7, 50, C('wood', 0))
    line(im, 20, 6, 34, 50, C('wood', 3)); line(im, 21, 6, 35, 50, C('wood', 1))
    line(im, 20, 6, 22, 44, C('wood', 1))
    art(im, 17, 2, ['.yyyy.', 'yYYYYy', 'yYYYYy', '.yyyy.'], {'y': BRONZE[2], 'Y': BRONZE[4]})
    for y in range(8, 20):
        im.p(20, y, C('slate', 2))
    art(im, 16, 20, ['.yyyyyyy.', 'yWWWWWWWy', 'yWkWrWkWy', 'yWWWrWWWy', 'yWkWrWkWy', 'yWWWrWWWy', 'yWkWrWkWy', 'yWWWrWWWy', 'yWWWRWWWy', 'yWWRRRWWy', '.yyyyyyy.'],
        {'y': BRONZE[3], 'W': ('white', 3), 'k': ('slate', 1), 'r': ('red', 3), 'R': ('red', 2)})
    ell(im, 20, 47, 7, 3, lambda x, y, dx, dy: C('rock', 0) if dx * dx + dy * dy < 0.6 else C('yellow', 1) if (x + y) % 2 else C('ash', 2))   # the vent, sulphur round its lip
    block(im, 28, 42, 10, 3, 6, 'teal', 2.2)
    im.p(32, 47, BRONZE[4]); im.p(33, 47, BRONZE[4])
    return selout(im)


def dryrack():
    """plantation: drying racks, trays of beans and leaves in the sun, a sack against the post."""
    im = Img(58, 42)
    for x in (4, 28, 52):
        post(im, x, 6, 38, 'wood', 2)
    for k, y0 in enumerate((8, 19, 30)):
        for y in range(y0, y0 + 5):
            for x in range(2, 56):
                edge = y in (y0, y0 + 4) or x in (2, 55, 28, 29)
                if edge:
                    sh(im, x, y, 'plank', 2.6 - (0.8 if y == y0 + 4 else 0))
                else:
                    r = ('dirt', 'leaf', 'tile')[k] if x < 28 else ('thatch', 'dirt', 'palm')[k]
                    sh(im, x, y, r, 1.6 + 1.4 * _h(x * 3 + k, y * 5))
    art(im, 8, 30, ['..sss...', '.sSSSs..', 'sSSSSSs.', 'sSSsSSs.', 'sSSSSSSs', 'sSsSSSSs', 'sSSSSSSs', '.ssssss.'], {'s': ('thatch', 1), 'S': ('thatch', 3)})
    grass(im, 40, (20, 40, 54))
    return selout(im)


def scarecrow():
    """fields: a scarecrow in a student's cast-off jacket, a fan of old cards in its glove."""
    im = Img(44, 60)
    post(im, 21, 14, 56, 'wood', 2)
    for x in range(5, 39):
        im.p(x, 23, C('wood', 2)); im.p(x, 24, C('wood', 0))
    for y in range(20, 40):                                   # the jacket
        for x in range(12, 32):
            if y < 28 and (x < 14 or x > 29):
                continue
            c = hx('960c1c') if x < 20 else hx('7d0715') if x < 27 else hx('610003')
            im.p(x, y, hx('f29a3e') if y == 39 or x == 22 else c)
    for y in range(21, 27):                                   # the sleeves along the cross bar
        for x in list(range(5, 14)) + list(range(30, 39)):
            im.p(x, y, hx('7d0715') if y < 25 else hx('610003'))
    for x in (3, 4, 39, 40):                                  # straw hands
        for j in range(4):
            im.p(x, 21 + j * 2 - (x % 2), C('thatch', 3))
    ball(im, 22, 13, 6.5, 6.5, 'cream', 1.2, 3.3)
    im.p(19, 12, C('dark', 0)); im.p(24, 12, C('dark', 0)); im.p(20, 16, C('dark', 1)); im.p(21, 17, C('dark', 1)); im.p(22, 17, C('dark', 1)); im.p(23, 16, C('dark', 1))
    for y in range(3, 9):                                     # a straw hat
        hw = 4 if y < 7 else 10
        for x in range(22 - hw, 22 + hw + 1):
            sh(im, x, y, 'thatch', 3.2 - (x - 22) * 0.12 - (1.0 if y == 6 else 0))
    art(im, 36, 14, ['wwww.ww', 'wrwwwuw', 'wwwwwww', 'wwwwwww', '.www.w.'], {'w': ('white', 3), 'r': ('red', 2), 'u': ('blue', 2)})
    for x in range(14, 30, 3):
        for j in range(4):
            im.p(x + (j % 2), 40 + j, C('thatch', 2 if j % 2 else 3))
    art(im, 27, 5, ['.kk..', 'kkkko', '.kkk.', '.k.k.'], {'k': ('dark', 1), 'o': ('orange', 3)})          # a crow that is not scared
    grass(im, 58, (14, 30))
    return selout(im)


WELLS = {'c5_birdbath': birdbath, 'c5_sundial': sundial, 'c5_planters': planters, 'c5_urn': urn, 'c5_tubs': tubs}
# name -> (maker, foot cells (w, d))
MARKS = {
    'c5_armillary': (armillary, (2, 1)), 'c5_lilybasin': (lilybasin, (4, 2)), 'c5_fishfount': (fishfount, (4, 2)),
    'c5_windharp': (windharp, (2, 1)), 'c5_waycross': (waycross, (2, 1)), 'c5_tollbox': (tollbox, (3, 1)), 'c5_boatwreck': (boatwreck, (3, 1)), 'c5_buoys': (buoys, (3, 1)),
    'c5_saltheaps': (saltheaps, (3, 1)), 'c5_weatherstation': (weatherstation, (2, 1)), 'c5_whalebone': (whalebone, (3, 1)), 'c5_lookout': (lookout, (3, 1)), 'c5_stormbell': (stormbell, (2, 1)),
    'c5_beehives': (beehives, (3, 1)), 'c5_shrinepost': (shrinepost, (1, 1)), 'c5_stonecircle': (stonecircle, (5, 2)), 'c5_millwheel': (millwheel, (4, 1)), 'c5_honeycart': (honeycart, (3, 1)),
    'c5_handcar': (handcar, (3, 1)), 'c5_semaphore': (semaphore, (2, 1)), 'c5_ropewinch': (ropewinch, (3, 1)), 'c5_ashtree': (ashtree, (1, 1)), 'c5_lavabomb': (lavabomb, (3, 1)),
    'c5_derrick': (derrick, (3, 1)), 'c5_totem': (totem, (1, 1)), 'c5_figurehead': (figurehead, (2, 1)), 'c5_lightningrod': (lightningrod, (2, 1)), 'c5_gauge': (gauge, (2, 1)),
    'c5_dryrack': (dryrack, (3, 1)), 'c5_scarecrow': (scarecrow, (1, 1)),
}


def _cloth():
    """What flies on the landmarks: {sprite: [(frames, fw, fh, x, y)]} - x, y from the sprite's left and top edge (c5_atlas
    packs the frames, map-anim.js draws them: a wave runs out along each, as on every flag)."""
    import c5_flags
    out = {'c5_windharp': [], 'c5_weatherstation': []}
    for i, c in enumerate(RIBBONS):
        st, fw, fh, A = c5_flags.strip(8, 2, lambda u, v, c=c: (c, 3.2 - v * 1.2) if v == 0 or u < 3 else None, 1.3, 0.85, sag=4, outline=False)
        out['c5_windharp'].append((st, fw, fh, 27, 14 + i * 6 - A))
    st, fw, fh, A = c5_flags.strip(9, 5, lambda u, v: ('red', 3.0 - v * 0.35) if abs(v - 2) <= 2 - u // 3 else None, 1.2, 0.8)
    out['c5_weatherstation'].append((st, fw, fh, 16, 8 - A))
    return out


CLOTH = _cloth()


def sprites():
    """-> [(name, Img, foot, flat, cast a shadow?)]"""
    out = [(n, f(), (1, 1), False, True) for n, f in WELLS.items()]
    out += [(n, f(), foot, False, True) for n, (f, foot) in MARKS.items()]
    out.append(('i_c5_prismfount', prismfount(), (3, 1), False, False))
    return out


if __name__ == '__main__':                                    # contact sheet:  python3 c5_marks.py out.png [scale] [fountain]
    import sys
    from PIL import Image
    sc = int(sys.argv[2]) if len(sys.argv) > 2 else 3
    if len(sys.argv) > 3:
        im = fountain()
        out = Image.new('RGBA', (im.w + 8, im.h + 8), (188, 176, 156, 255)); out.alpha_composite(im.im, (4, 4))
    else:
        S = sprites()
        x, y, rh, W, pos = 4, 4, 0, 420, []
        for name, im, foot, flat, c in S:
            if x + im.w + 4 > W:
                x, y, rh = 4, y + rh + 6, 0
            pos.append((im, x, y)); x += im.w + 6; rh = max(rh, im.h)
        out = Image.new('RGBA', (W, y + rh + 4), (104, 168, 80, 255))
        for im, x, y in pos:
            out.alpha_composite(im.im, (x, y))
    out.resize((out.width * sc, out.height * sc), Image.NEAREST).save(sys.argv[1])
