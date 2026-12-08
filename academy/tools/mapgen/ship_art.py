# -*- coding: utf-8 -*-
"""The island ferry "Second Chance" as a walkable map: one hand-drawn hull seen from above (bow down the screen) and
the upright pieces that stand on it (deckhouse with wheelhouse, funnel and boats, iron stair, luggage cage, awning,
flagstaff, bow rail, deck gear, bags and boxes).

Camera as everywhere: ground 1:1 from above, heights rise 1:1 up the screen (screen y = plan y - z). Light from the
top left: a point z above the deck shades the spot 0.45 z to the right and 0.25 z up the screen.

register(reg) registers the sprites (all named ship_*), layout() tells export.py where everything goes and which
cells can be walked on. The hull is cut into bands (ship_base_0..) because the engine only looks 30 rows below the
screen for sprites; the bands are flat (drawn under the player)."""
import math
import numpy as np
from pal import RAMP, tone, vnoise, fbm, Img, OUTLINE
import m3

# Painted foam round the hull (bow foam, the two bow crests, the wake astern). OFF since the map animates all of it at
# runtime (academy/src/map-anim.js, drawWake: flowing foam carpet, bow wave, crests); the sprite keeps only the hull and
# its shadow on the water. Do not switch it back on: a still layer under the animation is exactly what was removed.
# After changing this, delete the .atlas_cache*.pkl files before export.py / phases.py (they hold the old sprites).
SEA_FOAM = False

_h, _s = vnoise(57)
_REV = m3._REV
MARK = m3.SHADOW

# ───────────────────────────── geometry (pixels) ─────────────────────────────
W, H = 33, 46                     # map size in cells
PW, PH = W * 16, H * 16
CX = 264                          # centre line (middle of cell 16)
Y0, YM0, YM1, Y1 = 60, 116, 452, 628   # cap rail: stern top, start/end of the parallel body, bow tip
HWM = 128                         # half beam at the cap rail
B, F = 7, 24                      # bulwark height above the deck, freeboard below the deck
BAND = 16                         # rows per base band

HX0, HX1, HY0, HY1, HZ = 176, 352, 208, 416, 28          # lower deckhouse (plan) and its height
WX0, WX1, WY0, WY1, WZ = CX - 52, CX + 52, 356, 400, 50  # wheelhouse on its roof (top at WZ)
FUN = (CX, 296, 15, 46)                                   # funnel: centre x, centre y, radius, height above the roof
STX0, STX1 = 205, 227                                     # iron stair in front of the fore face (cell 13)
HATCH_F = (224, 496, 304, 528, 6)                         # fore hatch (cells 14..18, rows 31..32)
HATCH_S = (240, 144, 288, 176, 6)                         # stern hatch (cells 15..17, rows 9..10)
CAGE = (160, 114, 208, 144, 26)                           # luggage cage (cells 10..12, rows 7..8)
AWN = (304, 118, 368, 144, 26)                            # awning (cells 19..22, rows 7..8)


def hw(y):
    if y < Y0 or y >= Y1:
        return 0.0
    if y < YM0:
        u = (YM0 - y - 0.5) / (YM0 - Y0)
        return HWM * max(0.0, 1 - u ** 2.6) ** (1 / 2.6)
    if y < YM1:
        return float(HWM)
    t = (y + 0.5 - YM1) / (Y1 - YM1)
    return HWM * max(0.0, 1 - t ** 2.3) ** 0.5


def _shift(m, dx, dy):
    o = np.zeros_like(m)
    h, w = m.shape
    ys0, ys1 = max(0, dy), min(h, h + dy)
    xs0, xs1 = max(0, dx), min(w, w + dx)
    o[ys0:ys1, xs0:xs1] = m[ys0 - dy:ys1 - dy, xs0 - dx:xs1 - dx]
    return o


def _erode(m, n):
    for i in range(n):
        a = m & _shift(m, 1, 0) & _shift(m, -1, 0) & _shift(m, 0, 1) & _shift(m, 0, -1)
        if i % 2:
            a = a & _shift(m, 1, 1) & _shift(m, -1, 1) & _shift(m, 1, -1) & _shift(m, -1, -1)
        m = a
    return m


def _dilate(m, n):
    for i in range(n):
        a = m | _shift(m, 1, 0) | _shift(m, -1, 0) | _shift(m, 0, 1) | _shift(m, 0, -1)
        if i % 2:
            a = a | _shift(m, 1, 1) | _shift(m, -1, 1) | _shift(m, 1, -1) | _shift(m, -1, -1)
        m = a
    return m


_G = None


def geom():
    """Pixel masks of the hull: T cap-rail outline, I inside the rail, IF inner bulwark face (stern), DECK, D depth of
    the outer hull face below the rail (0 = none), S silhouette."""
    global _G
    if _G:
        return _G
    T = np.zeros((PH, PW), dtype=bool)
    xs = np.arange(PW) + 0.5
    for y in range(PH):
        h_ = hw(y)
        if h_ > 0:
            T[y] = np.abs(xs - CX) <= h_
    I = _erode(T, 4)
    allk = np.ones_like(I)
    for k in range(1, B + 1):
        allk &= _shift(I, 0, k)
    IF = I & ~allk
    DECK = I & ~IF
    D = np.zeros((PH, PW), dtype=np.int16)
    for k in range(B + F, 0, -1):
        D[_shift(T, 0, k) & ~T] = k
    S = T | (D > 0)
    _G = {'T': T, 'I': I, 'IF': IF, 'DECK': DECK, 'D': D, 'S': S}
    return _G


# ───────────────────────────── drawing helpers ─────────────────────────────
def darker(c):
    k = _REV.get((c[0], c[1], c[2]))
    return RAMP[k[0]][max(0, k[1] - 1)] if k else c


class Pn:
    """Canvas addressed in map pixels (offset ox, oy), with the box-in-projection helpers."""

    def __init__(self, w, h, ox=0, oy=0):
        self.im = Img(w, h)
        self.ox, self.oy = ox, oy

    def c(self, x, y, col):
        self.im.p(x - self.ox, y - self.oy, col)

    def p(self, x, y, ramp, t):
        self.im.p(x - self.ox, y - self.oy, tone(ramp, t, x, y))

    def get(self, x, y):
        return self.im.get(x - self.ox, y - self.oy)

    def put(self, x, y, v):
        if v is None:
            return
        if isinstance(v[0], str):
            self.p(x, y, v[0], v[1])
        else:
            self.c(x, y, v)

    def rect(self, x0, y0, x1, y1, fn):
        for y in range(int(y0), int(y1)):
            for x in range(int(x0), int(x1)):
                self.put(x, y, fn(x - x0, y - y0) if callable(fn) else fn)

    def frame(self, x0, y0, x1, y1, col=OUTLINE):
        for x in range(x0, x1):
            self.c(x, y0, col)
            self.c(x, y1 - 1, col)
        for y in range(y0, y1):
            self.c(x0, y, col)
            self.c(x1 - 1, y, col)

    def solid(self, x0, y0, x1, y1, z0, z1, top, front, edge=None):
        """Box on the plan rectangle from height z0 to z1: outline, top face, face turned to the viewer."""
        self.frame(x0 - 1, y0 - z1 - 1, x1 + 1, y1 - z0 + 1)
        self.rect(x0, y0 - z1, x1, y1 - z1, top)
        self.rect(x0, y1 - z1, x1, y1 - z0, front)
        if edge:
            for x in range(x0, x1):
                self.put(x, y1 - z1, edge)

    def line(self, x0, y0, x1, y1, v):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1):
            t = i / max(1, n)
            self.put(int(round(x0 + (x1 - x0) * t)), int(round(y0 + (y1 - y0) * t)), v)

    def shade(self, x, y):
        c = self.get(x, y)
        if c[3] == 255:
            self.c(x, y, darker(c))

    def shadow(self, x0, y0, x1, y1, h, clip=None, lift=0):
        """Shadow of a box of height h standing on the screen rectangle (already lifted); lift = floating height."""
        seen = set()
        for j in range(lift, lift + h + 1):
            dx, dy = int(j * 0.45), -int(j * 0.25)
            for y in range(y0 + dy, y1 + dy):
                for x in range(x0 + dx, x1 + dx):
                    seen.add((x, y))
        for (x, y) in seen:
            if not lift and x0 <= x < x1 and y0 <= y < y1:
                continue
            if clip and not (clip[0] <= x < clip[2] and clip[1] <= y < clip[3]):
                continue
            self.shade(x, y)

    def shape(self, pts, fn, outline=True):
        """Fills a set of pixels, with the dark line round it."""
        S = set(pts)
        if outline:
            for (x, y) in S:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if (x + dx, y + dy) not in S:
                        self.c(x + dx, y + dy, OUTLINE)
        for (x, y) in S:
            self.put(x, y, fn(x, y))


def finish(im, hmax=0, outline=True):
    """Outline and the sprite's own cast shadow as marker pixels (the atlas dithers them). Pads both sides alike so
    the anchor stays in the middle. hmax = 0: no shadow (it is baked into the hull picture)."""
    if outline:
        im.outline()
    e = int(hmax * 0.45) + 1 if hmax else 0
    out = Img(im.w + 2 * e, im.h)
    out.paste(im, e, 0)
    base = im.h - 1
    px = out.im.load()
    marks = 0
    if hmax:
        seen = set()
        for y in range(im.h):
            z = min(hmax, base - y)
            for x in range(im.w):
                if im.px[x, y][3]:
                    seen.add((x + e + int(z * 0.45), base - int(z * 0.25)))
        for (x, y) in seen:
            if 0 <= x < out.w and 0 <= y < out.h and px[x, y][3] == 0:
                px[x, y] = MARK
                marks += 1
    if not marks:                                          # one marker that dithers away: keeps the atlas from
        for y in range(out.h):                             # guessing a shadow of its own
            for x in range(out.w):
                if px[x, y][3] == 0 and (x + y) % 2 == 1:
                    px[x, y] = MARK
                    out.px = px
                    return out
    out.px = px
    return out


FONT = {'S': ('111', '100', '111', '001', '111'), 'E': ('111', '100', '110', '100', '111'), 'C': ('111', '100', '100', '100', '111'),
        'O': ('111', '101', '101', '101', '111'), 'N': ('110', '101', '101', '101', '101'), 'D': ('110', '101', '101', '101', '110'),
        'H': ('101', '101', '111', '101', '101'), 'A': ('010', '101', '111', '101', '101'), ' ': ('0', '0', '0', '0', '0')}


def text(put, s, x, y):
    for ch in s:
        g = FONT[ch]
        for j, row in enumerate(g):
            for i, b in enumerate(row):
                if b == '1':
                    put(x + i, y + j)
        x += len(g[0]) + 1
    return x


def text_w(s):
    return sum(len(FONT[ch][0]) + 1 for ch in s) - 1


# ───────────────────────────── the hull from above ─────────────────────────────
def plank(x, y):
    u = x - (CX - 132)
    pi = u // 6
    if u % 6 == 0:
        return ('plank', 0.9 if _h(x, y // 5) > 0.25 else 1.6)
    if (y + (pi * 37) % 72) % 72 == 0:
        return ('plank', 1.0)
    v = _h(pi, (y + (pi * 37) % 72) // 72)
    t = 2.0 if v < 0.5 else 3.0 if v < 0.82 else 1.0 if v > 0.96 else 2.5
    if u % 6 == 1 and t < 3:
        t += 1.0 if t == 2.0 and v < 0.2 else 0.5         # lit edge of a plank
    w = fbm(_s, x / 5.0, y / 46.0, 2)                      # wear runs along the planks
    if y > HY1 + 4:                                        # fore deck: wet, slick with spray
        wet = fbm(_s, x / 9.0 + 50, y / 30.0, 2)
        if wet > 0.56:
            t += 1.0
        elif wet > 0.5:
            t += 0.5
        if wet > 0.6 and _h(x, y) > 0.965:
            return ('glass', 3.0)
    if w < 0.3:
        t -= 0.5
    return ('plank', t)


def base_image():
    g = geom()
    T, I, IF, DECK, D, S = g['T'], g['I'], g['IF'], g['DECK'], g['D'], g['S']
    P = Pn(PW, PH)
    ring = T & ~I
    ring_in = ring & ~_erode(T, 3)                         # innermost line of the cap rail
    ring_out = T & ~_erode(T, 1)
    scup = lambda x, y: (y % 30) < 4                       # where scuppers sit along the sides
    # outer hull faces (bow)
    name_px = {}
    for side, word in ((-1, 'SECOND'), (1, 'CHANCE')):
        x0 = CX - 12 - text_w(word) if side < 0 else CX + 12
        def putn(x, y, _x0=x0):
            name_px[(x, y)] = 1
        text(putn, word, x0, 0)
    ys, xs_ = np.nonzero(D)
    for y, x in zip(ys.tolist(), xs_.tolist()):
        d = int(D[y, x])
        side = (x + 0.5 - CX) / HWM
        adj = -0.6 * side - (0.25 if abs(side) > 0.55 else 0)
        if d <= B:
            t = 2.7 + adj
            if d == 1:
                t = 3.0
            v = ('white', t)
            if d >= B - 1 and x % 26 in (3, 4, 5) and abs(side) > 0.12:
                v = ('dark', 0.5)                          # scupper
        elif d == B + 1:
            v = ('slate', 1.0)
        elif d <= B + 12:
            t = 2.3 + adj - (0.3 if d == B + 12 else 0)
            v = ('white', t)
            if x % 26 in (3, 4, 5) and abs(side) > 0.12 and _h(x, 3) > 0.35 and d < B + 4 + int(_h(x, 9) * 9):
                v = ('tile', 2.4 if (x + d) % 2 else 1.6)  # rust under the scuppers
            elif _h(x // 2, d // 3 + 40) > 0.95:
                v = ('tile', 2.0)
            if (x, d - (B + 4)) in name_px:
                v = ('blue', 0.6)
        elif d <= B + 21:
            t = 1.6 + adj * 0.9 + (0.5 if d == B + 13 else 0) - (0.5 if d >= B + 20 else 0)
            v = ('tile', t)
            if _h(x // 3, d // 2 + 11) > 0.9:
                v = ('brick', 1.0)
        else:
            v = ('tile', 0.0) if d < B + F else ('dark', 1.0)
        if abs(x + 0.5 - CX) < 1.5 and d > 1:              # the stem bar
            v = ('white', 3.0) if d <= B + 12 else ('tile', 2.4)
        P.put(x, y, v)
    # anchors in their hawse pipes
    for sx in (-1, 1):
        ax = CX + sx * 66
        col = np.nonzero(T[:, ax])[0]
        ey = int(col.max())
        for dx in range(-3, 4):
            for dy in range(0, 4):
                if (dx / 3.4) ** 2 + ((dy - 1.5) / 2.2) ** 2 <= 1:
                    P.p(ax + dx, ey + B + 4 + dy, 'dark', 0.0)
        for dy in range(4, 14):
            P.p(ax, ey + B + 3 + dy, 'slate', 1.0)
            P.p(ax + 1, ey + B + 3 + dy, 'slate', 2.2)
        for dx in range(-4, 6):
            yy = ey + B + 17 - (abs(dx - 0.5) > 3)
            P.p(ax + dx, yy, 'slate', 1.0)
            P.p(ax + dx, yy - 1, 'slate', 2.0 if abs(dx - 0.5) < 3 else 1.0)
        for dy in range(18, 23):
            if _h(ax, dy) > 0.3:
                P.p(ax + (dy % 2), ey + B + dy, 'tile', 2.4)
    # deck planking
    ys, xs_ = np.nonzero(DECK)
    for y, x in zip(ys.tolist(), xs_.tolist()):
        P.put(x, y, plank(x, y))
    # waterway and margin plank
    d2, d3 = _erode(DECK, 2), _erode(DECK, 3)
    ys, xs_ = np.nonzero(DECK & ~d3)
    for y, x in zip(ys.tolist(), xs_.tolist()):
        if d2[y, x]:
            P.p(x, y, 'wood', 1.0)
        else:
            P.p(x, y, 'cobble', 1.4 + 0.8 * _h(x // 3, y // 3))
    # inner face of the stern bulwark
    ys, xs_ = np.nonzero(IF)
    for y, x in zip(ys.tolist(), xs_.tolist()):
        k = 1
        while I[y - k, x]:
            k += 1                                         # k = pixels below the rail
        t = 2.3 - 0.12 * k
        v = ('white', t)
        if x % 14 == 3:
            v = ('white', 0.6)                             # bulwark stays
        elif x % 14 == 4:
            v = ('white', 3.0)
        if not I[y + 1, x] or (k >= B - 1 and x % 28 in (10, 11, 12, 13)):
            v = ('dark', 1.0) if k >= B - 1 and x % 28 in (10, 11, 12, 13) else v
        if _h(x, k + 70) > 0.975 and k > 2:
            v = ('tile', 2.2)
        P.put(x, y, v)
    # cap rail
    ys, xs_ = np.nonzero(ring)
    for y, x in zip(ys.tolist(), xs_.tolist()):
        if ring_in[y, x]:
            v = ('white', 0.6) if x < CX or y < YM0 else ('white', 1.4)
        elif ring_out[y, x]:
            v = ('white', 2.0 if x > CX + 60 else 3.0)
        else:
            v = ('white', 3.0)
        if _h(x // 4, y // 5 + 300) > 0.975:
            v = ('tile', 2.2)                              # rust blooms on the rail
        if YM0 < y < YM1 + 60 and scup(x, y) and ring_in[y, x]:
            v = ('dark', 0.6)
        P.put(x, y, v)
    # rust tears below the scuppers of the sides, on the waterway
    for y in range(YM0, YM1 + 60):
        if scup(0, y):
            for x in list(range(CX - 126, CX - 118)) + list(range(CX + 118, CX + 126)):
                if DECK[y, x] and _h(x, y) > 0.45 and abs(abs(x - CX) - 122) < 3:
                    P.p(x, y, 'tile', 1.6)
    # shadow of the port bulwark and of the bow bulwark on the deck
    sh = DECK & ~(_shift(DECK, 1, 0) & _shift(DECK, 2, 0) & _shift(DECK, 3, 0))
    ys, xs_ = np.nonzero(sh)
    for y, x in zip(ys.tolist(), xs_.tolist()):
        P.shade(x, y)
    # painted safety line all round, a few pixels inside the bulwark
    e9, e11 = _erode(DECK, 9), _erode(DECK, 11)
    ys, xs_ = np.nonzero(e9 & ~e11)
    for y, x in zip(ys.tolist(), xs_.tolist()):
        if _h(x // 3, y // 3 + 500) < 0.8:
            P.p(x, y, 'yellow', 1.0 if _h(x // 2, y // 2) > 0.3 else 2.0)
    # walkway marks: door mat line and the foot of the stair
    for x in range(STX0 - 2, STX1 + 2):
        for y in range(446, 450):
            if (x + y) // 3 % 2 == 0:
                P.p(x, y, 'yellow', 1.4)
            else:
                P.p(x, y, 'dark', 2.0)
    for x in range(250, 278):
        for y in range(417, 421):
            P.p(x, y, 'slate', 1.0 if (x + y) % 3 else 2.0)   # steel sill plate at the lounge door
    # muster box on the fore deck (worn white paint)
    for (ax, ay, bx, by) in ((312, 452, 372, 484),):
        for x in range(ax, bx):
            for y in range(ay, by):
                edge = x in (ax, ax + 1, bx - 1, bx - 2) or y in (ay, ay + 1, by - 1, by - 2)
                diag = (x - ax + y - ay) % 12 < 2
                if (edge or diag) and DECK[y, x] and _h(x // 2, y // 2 + 800) < 0.72:
                    P.p(x, y, 'white', 2.0)
    # hatches
    for (x0, y0, x1, y1, hz), kind in ((HATCH_F, 0), (HATCH_S, 1)):
        for x in range(x0 - 3, x1 + 3):                    # hazard border on the deck
            for y in range(y0 - 3, y1 + 3):
                if not (x0 <= x < x1 and y0 <= y < y1) and DECK[y, x]:
                    P.p(x, y, 'yellow', 1.2) if (x + y) // 3 % 2 == 0 else P.p(x, y, 'dark', 2.4)
        P.shadow(x0, y0, x1, y1, hz)

        def tarp(u, v, _w=x1 - x0, _d=y1 - y0):
            if u < 2 or v < 2 or u >= _w - 2 or v >= _d - 2:
                return ('cobble', 3.0 if (u < 2 or v < 2) else 1.0)        # steel coaming edge
            a_ = (u - 2) % 19
            if a_ == 18:
                return ('cobble', 0.6)                     # joints of the pontoons
            if a_ == 0:
                return ('cobble', 3.0)
            if v % 7 == 4:
                return ('cobble', 1.6 if a_ % 2 else 2.0)  # ribs
            if a_ in (8, 9, 10) and v in (_d // 2 - 1, _d // 2):
                return ('dark', 1.0)                       # lifting eye
            if _h(u // 2 + kind * 31, v // 2 + 900) > 0.93:
                return ('tile', 1.6)
            return ('cobble', 2.6 - 0.7 * (u / _w))

        def coam(u, v, _w=x1 - x0):
            if u % 10 == 4:
                return ('gold', 1.0)                       # wedges
            return ('cobble', 1.6 - 0.25 * v - (0.5 if u > _w - 4 else 0))
        P.solid(x0, y0, x1, y1, 0, hz, tarp, coam)
    # anchor chains from the windlass to the spurling pipes, and the pipes
    for sx in (-1, 1):
        x0, y0, x1, y1 = CX + sx * 12, 584, CX + sx * 22, 607
        n = y1 - y0
        for i in range(n + 1):
            x = int(round(x0 + (x1 - x0) * i / n))
            y = y0 + i
            P.p(x, y, 'slate', 0.0 if i % 3 else 3.0)
            P.p(x + 1, y, 'slate', 3.0 if i % 3 == 1 else 1.0)
        for dx in range(-3, 4):
            for dy in range(-2, 3):
                r = (dx / 3.4) ** 2 + (dy / 2.4) ** 2
                if r <= 1 and DECK[y1 + dy, x1 + dx]:
                    P.p(x1 + dx, y1 + dy, 'dark', 0.0) if r < 0.5 else P.p(x1 + dx, y1 + dy, 'slate', 2.0)
    # rope coils lying on the deck
    for (cx, cy, r) in ((200, 582, 7), (330, 92, 7), (206, 94, 6), (346, 520, 6)):
        for y in range(cy - r - 1, cy + r + 2):
            for x in range(cx - r - 1, cx + r + 2):
                dd = math.hypot(x - cx + 0.5, y - cy + 0.5)
                if dd <= r + 0.5 and DECK[y, x]:
                    if dd > r - 0.5:
                        P.c(x, y, OUTLINE)
                    elif dd < 1.2:
                        P.p(x, y, 'wood', 0.0)
                    else:
                        P.p(x, y, 'cream', 3.0 if int(dd) % 2 == 0 else 1.0 if (x - cx) > 1 else 2.0)
    # cleats on the waterway of the side decks
    for y in range(230, 420, 62):
        for x in (CX - 119, CX + 113):
            for i in range(7):
                P.p(x + (0 if x < CX else 2), y + i, 'slate', 0.0)
                P.p(x + 1, y + i, 'slate', 3.0 if 0 < i < 6 else 0.0)
            for i in (1, 5):
                P.p(x + (2 if x < CX else 0), y + i, 'slate', 1.0)
    # puddles on the fore deck
    for (cx, cy, rx, ry) in ((236, 468, 9, 4), (300, 552, 11, 4), (186, 520, 8, 3), (342, 500, 6, 3), (262, 600, 9, 3), (228, 548, 6, 2), (316, 436, 7, 3)):
        for y in range(cy - ry, cy + ry + 1):
            for x in range(cx - rx, cx + rx + 1):
                r = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + 0.5 * (_s(x / 3.0, y / 2.0) - 0.5)
                if r <= 1 and DECK[y, x] and P.get(x, y)[:3] in [tuple(c) for c in RAMP['plank']] + [tuple(RAMP['sand'][3])]:
                    if r < 0.45 and y < cy and (x + y) % 2 == 0:
                        P.p(x, y, 'glass', 3.0)
                    elif (x + y) % 2 == 0 or r < 0.3:
                        P.p(x, y, 'glass', 1.0 if y >= cy else 2.0)
    # shadows of the big upright pieces
    P.shadow(HX0, HY0, HX1, HY1, HZ)
    P.shadow(CAGE[0], CAGE[1], CAGE[2], CAGE[3], CAGE[4])
    P.shadow(AWN[0], AWN[1], AWN[2], AWN[3], 0, lift=AWN[4])
    P.shadow(STX0 + 1, 418, STX1 - 1, 444, 14)
    # silhouette line
    sil = _dilate(S, 1) & ~S
    ys, xs_ = np.nonzero(sil)
    for y, x in zip(ys.tolist(), xs_.tolist()):
        P.c(x, y, OUTLINE)
    S1 = S | sil
    # ── the sea round the hull: foam at the bow and along the sides, the wake astern, the hull's shadow ──
    dist = np.zeros((PH, PW), dtype=np.int16)
    cur = S1.copy()
    for e in range(1, 22):
        nxt = _dilate(cur, 1) if e % 2 else (cur | _shift(cur, 1, 0) | _shift(cur, -1, 0) | _shift(cur, 0, 1) | _shift(cur, 0, -1))
        dist[nxt & ~cur] = e
        cur = nxt
    foam = RAMP['foam']
    ys, xs_ = np.nonzero(dist)
    for y, x in (zip(ys.tolist(), xs_.tolist()) if SEA_FOAM else ()):
        e = int(dist[y, x])
        n = fbm(_s, x / 7.0, y / 11.0, 3)
        bw = min(1.0, max(0.0, (y - 470) / 150.0))
        th = 1.2 + 4.2 * (n - 0.25) + 13.0 * bw ** 1.6
        if y < YM0:
            th = 2.0 + 5.0 * n
        if y > Y1 + B + 8:
            th += 3
        if e <= th * 0.4:
            P.c(x, y, foam[2])
        elif e <= th * 0.72:
            P.c(x, y, foam[1] if (x + y) % 2 or n > 0.55 else foam[2])
        elif e <= th:
            P.c(x, y, foam[0] if (x + y) % 2 or n > 0.5 else foam[1])
        elif e <= th + 3 and (x + y) % 2 == 0:
            P.c(x, y, RAMP['sea'][3] if e <= th + 1.5 else RAMP['sea'][2])
    # the two crests the bow throws off: they leave the shoulders and run aft and outward
    for sx in ((-1, 1) if SEA_FOAM else ()):
        for y in range(566, 150, -1):
            k = (566 - y) / 416.0
            off = 2 + max(0, 548 - y) * 0.3 + 7 * min(1.0, k * 3) * (fbm(_s, y / 31.0, sx * 3.0 + 7, 2) - 0.5)
            thick = 5.0 - 3.5 * k
            n = fbm(_s, y / 8.0, 20 + sx, 2)
            if k > 0.35 and n < 0.1 + 0.42 * k:
                continue
            hwl = HWM if y - B - F < YM1 else hw(y - B - F)
            m = int(round(thick + 1.5 * n))
            for i in range(-3, m + 4):
                x = int(CX + sx * (hwl + off + i))
                if not (0 <= x < PW) or S1[y, x] or P.get(x, y)[3]:
                    continue
                if 0 <= i < m:
                    if i >= m - 2 and k < 0.7:
                        P.c(x, y, foam[2] if (x + y) % 2 or k < 0.3 else foam[1])    # the breaking outer edge
                    elif k < 0.55:
                        P.c(x, y, foam[1] if (x + y) % 2 else foam[0])
                    else:
                        P.c(x, y, foam[0] if (x + y) % 2 else RAMP['sea'][3])
                elif (x + y) % 2 == 0 and k < 0.8:
                    P.c(x, y, RAMP['sea'][3] if i < 0 else RAMP['sea'][2])
    # the wake
    for y in (range(0, Y0 + 40) if SEA_FOAM else ()):
        wv = 58 + (Y0 + 40 - y) * 0.5
        for x in range(PW):
            if S1[y, x] or P.get(x, y)[3]:
                continue
            dx = abs(x + 0.5 - CX) / wv
            if dx >= 1:
                continue
            n = 0.6 * fbm(_s, x / 8.0, y / 19.0 + 40, 3) + 0.4 * fbm(_s, x / 3.0, y / 6.0 + 9, 2)
            streak = 0.12 * math.cos(dx * 3.14159 * 2.5)   # churned lanes behind the screws
            near = max(0.0, 1 - (Y0 + 40 - y) / 110.0) * 0.16
            v = n + streak + near + 0.3 * (1 - dx ** 2.2) - 0.32
            if v > 0.5:
                P.c(x, y, foam[2])
            elif v > 0.44:
                P.c(x, y, foam[2] if (x + y) % 2 else foam[1])
            elif v > 0.37:
                P.c(x, y, foam[1] if (x + y) % 2 else foam[0])
            elif v > 0.3:
                P.c(x, y, foam[0] if (x + y) % 2 else RAMP['sea'][3])
            elif v > 0.2:
                P.c(x, y, RAMP['sea'][3] if (x + y) % 2 else RAMP['sea'][2])
            elif v > 0.12 and (x + y) % 2 == 0:
                P.c(x, y, RAMP['sea'][2])
    # the hull's shadow on the water (to starboard)
    WL = _shift(T, 0, B + F)
    shw = np.zeros_like(T)
    for j in range(0, B + F + 1):
        shw |= _shift(WL, int(j * 0.45), -int(j * 0.25))
    shw &= ~S1
    ys, xs_ = np.nonzero(shw)
    for y, x in zip(ys.tolist(), xs_.tolist()):
        c = P.get(x, y)
        if c[3]:
            k = _REV.get(c[:3])
            if k and k[0] == 'foam':
                P.c(x, y, RAMP['foam'][k[1] - 1] if k[1] else RAMP['sea'][2])
            else:
                P.shade(x, y)
        elif (x + y) % 2 == 0:
            P.c(x, y, RAMP['deep'][0])
    return P.im


# ───────────────────────────── the deckhouse ─────────────────────────────
def deckhouse():
    ox, oy = HX0 - 14, HY0 - HZ - 14
    P = Pn(HX1 - HX0 + 28, HY1 - oy, ox, oy)
    RW = HX1 - HX0

    def roof(u, v):
        d = HY1 - HY0
        if u < 2 or v < 2 or u >= RW - 2 or v >= d - 2:
            return ('white', 3.0 if (u < 2 or v < 2) else 2.0)
        if u in (2, RW - 3) or v in (2, d - 3):
            return ('pine', 1.0)
        t = 2.8 if fbm(_s, u / 14.0, v / 14.0, 2) > 0.42 else 2.5
        if u % 44 == 22 or v % 52 == 30:
            return ('pine', 1.6)                           # plate seams
        if _h(u, v + 77) > 0.975:
            t -= 1.0
        if _h(u // 2, v // 2 + 177) > 0.996:
            return ('tile', 1.6)                           # rust freckles
        return ('pine', t)

    WIN = (6, 56, 116, 134, 152)

    def face(u, v):
        if v < 2:
            return ('white', 3.0) if v == 0 else ('white', 0.8)
        if v >= HZ - 3:
            return ('tile', 1.8 if v == HZ - 3 else 1.0)
        if 80 <= u < 96 and v >= 5:                        # the doorway down to the lounge
            if u in (80, 95) or v == 5:
                return ('slate', 2.4 if u == 80 or v == 5 else 0.8)
            if v == 6 and u in (81, 94):
                return ('slate', 1.0)
            if v >= HZ - 9:                                # the first steps down, lit from the deck
                return ('wood', 2.0 if (v - (HZ - 9)) % 3 == 0 else 0.6)
            return ('dark', 0.0 if u > 84 else 1.4)
        if 84 <= u < 92 and 2 <= v < 5:
            return ('gold', 2.4 if v == 3 and u % 2 else 1.2)   # brass plate over the door
        for w0 in WIN:
            if w0 <= u < w0 + 11 and 6 <= v < 17:
                a, b = u - w0, v - 6
                if (a in (0, 10) and b in (0, 10)):
                    return ('white', 2.2)
                if a in (0, 10) or b in (0, 10):
                    return ('slate', 0.6)
                if a + b in (5, 6) or a + b == 9:
                    return ('glass', 3.0)
                return ('glass', 1.6 if b < 5 else 0.6)
            if w0 <= u < w0 + 11 and v == 17:
                return ('white', 1.0)
            if u in (w0 + 1, w0 + 9) and 18 <= v < 18 + int(_h(u, w0) * 6):
                return ('tile', 2.2)                       # rust tears under the window corners
        if v == 20:
            return ('slate', 2.0)                          # grab rail
        if u % 29 == 14:
            return ('white', 1.4)                          # plate seams
        t = 2.4 - (0.5 if u > RW - 4 else 0)
        if _h(u // 2, v // 2 + 31) > 0.985:
            return ('tile', 2.4)
        return ('white', t)
    P.solid(HX0, HY0, HX1, HY1, 0, HZ, roof, face)
    clip = (HX0, HY0 - HZ, HX1, HY1 - HZ)
    L = lambda y: y - HZ                                   # screen y of a point on the roof
    # shadows of what stands on the roof
    P.shadow(WX0, L(WY0), WX1, L(WY1), WZ - HZ, clip)
    fx, fy, fr, fh = FUN
    P.shadow(fx - fr + 2, L(fy - fr + 3), fx + fr - 2, L(fy + fr - 3), fh, clip)
    P.shadow(CX - 22, L(226), CX + 22, L(250), 7, clip)
    for sx in (-1, 1):
        bx = HX0 + 4 if sx < 0 else HX1 - 4
        P.shadow(bx - 8, L(264), bx + 8, L(322), 6, clip, lift=5)
        P.shadow(CX + sx * 52 - 4, L(232), CX + sx * 52 + 4, L(240), 16, clip)
    # skylight of the engine room
    def sky_top(u, v):
        if u in (0, 43) or v in (0, 23) or u % 11 == 0:
            return ('white', 2.2)
        return ('glass', 2.6 - 0.07 * u + (0.6 if (u + v) % 9 == 0 else 0))
    P.solid(CX - 22, 226, CX + 22, 250, HZ, HZ + 7, sky_top, lambda u, v: ('white', 2.0 - 0.15 * v))
    # cowl ventilators
    for sx in (-1, 1):
        vx, vy = CX + sx * 52, 240
        for z in range(HZ, HZ + 12):
            for dx in range(-2, 2):
                P.p(vx + dx, vy - z, 'white', 2.6 - 0.5 * (dx + 2))
            P.c(vx - 3, vy - z, OUTLINE)
            P.c(vx + 2, vy - z, OUTLINE)
        pts = [(vx + dx, vy - HZ - 14 + dy) for dx in range(-6, 6) for dy in range(-6, 6) if (dx + 0.5) ** 2 + (dy + 0.5) ** 2 <= 30]

        def cowl(x, y, _vx=vx, _vy=vy - HZ - 14):
            dx, dy = x - _vx + 0.5, y - _vy + 0.5
            if (dx / 3.6) ** 2 + ((dy - 1.5) / 3.2) ** 2 <= 1:
                return ('red', 1.6 if dy > 1 else 0.4)     # the mouth, turned forward
            return ('white', 2.6 - 0.25 * dx - 0.15 * dy)
        P.shape(pts, cowl)
    # the funnel
    body, cap = [], []
    for y in range(fy - HZ - fh - fr - 1, fy - HZ + fr + 2):
        for x in range(fx - fr, fx + fr):
            dx = x - fx + 0.5
            ch = math.sqrt(max(0.0, fr * fr - dx * dx))
            yt = y + 0.5 - (fy - HZ - fh)
            if abs(yt) <= ch:
                cap.append((x, y))
            elif -ch < yt and y + 0.5 <= fy - HZ + ch:
                body.append((x, y))

    def fbody(x, y):
        dx = x - fx + 0.5
        z = (fy + math.sqrt(max(0.0, fr * fr - dx * dx))) - (y + 0.5) - HZ       # height on the visible side
        sh_ = 0.9 * (-dx / fr) - (0.5 if dx > fr * 0.55 else 0)
        if z > fh - 9:
            return ('dark', 1.6 + sh_ * 0.8)
        if fh - 22 < z <= fh - 12:
            if fh - 19 < z <= fh - 15:
                return ('blue', 1.6 + sh_)
            return ('white', 2.2 + sh_)
        if z < 2:
            return ('red', 0.6 + sh_)
        if _h(x, int(z) + 40) > 0.95:
            return ('tile', 1.0)
        return ('red', 1.7 + sh_)

    def fcap(x, y):
        dx, dy = x - fx + 0.5, y + 0.5 - (fy - HZ - fh)
        r = math.hypot(dx, dy) / fr
        if r > 0.8:
            return ('slate', 2.2 - 0.9 * (dx + dy) / fr)
        return ('dark', 0.0 if r < 0.6 or dy < 0 else 1.0)
    P.shape(body + cap, lambda x, y: fbody(x, y))
    P.shape(cap, fcap, outline=False)
    for (x, y) in cap:                                     # rim line between cap and body
        if (x, y + 1) not in set(cap) and y + 0.5 > fy - HZ - fh:
            P.p(x, y + 1, 'dark', 0.0)
    # lifeboats on their chocks, under davits
    for sx in (-1, 1):
        bx = HX0 + 4 if sx < 0 else HX1 - 4
        y0, y1, zt = 264, 322, HZ + 11
        yc, hl = (y0 + y1) / 2.0, (y1 - y0) / 2.0
        topp = []
        for y in range(y0, y1):
            b_ = 8.4 * max(0.0, 1 - (abs(y + 0.5 - yc) / hl) ** 2.4) ** 0.6
            for x in range(bx - 9, bx + 9):
                if abs(x + 0.5 - bx) <= b_:
                    topp.append((x, y - zt))
        ts = set(topp)
        side = [(x, y + k) for (x, y) in topp for k in range(1, 7) if (x, y + k) not in ts]

        def bside(x, y, _ts=ts):
            k = 1
            while (x, y - k) not in _ts:
                k += 1
            return ('white', 2.2 - 0.6 * (x - bx) / 8.0) if k < 5 else ('tile', 1.6)

        def btop(x, y, _yc=yc - zt):
            dx = x + 0.5 - bx
            if abs(dx) < 1:
                return ('orange', 3.0)
            if int(y - _yc) % 9 == 0:
                return ('orange', 0.8)
            if (x + 1, y) not in ts or (x - 1, y) not in ts or (x, y - 1) not in ts:
                return ('white', 3.0 if dx < 0 else 2.0)
            return ('orange', 2.3 - 0.16 * dx)
        for cy_ in (y0 + 12, y1 - 12):                     # chocks
            P.solid(bx - 6, cy_ - 2, bx + 6, cy_ + 2, HZ, HZ + 5, ('wood', 1.0), ('wood', 0.6))
        P.shape(set(side) | ts, lambda x, y: btop(x, y) if (x, y) in ts else bside(x, y))
        for dy_ in (y0 + 5, y1 - 6):                       # davits: post inboard, arm over the boat, fall
            xin = bx - sx * 12
            xo = bx + sx * 2
            zt2 = HZ + 22
            for z in range(HZ, zt2):
                P.p(xin, dy_ - z, 'white', 2.6)
                P.p(xin + 1, dy_ - z, 'slate', 1.6)
                P.c(xin - 1, dy_ - z, OUTLINE)
                P.c(xin + 2, dy_ - z, OUTLINE)
            for x in range(min(xin, xo), max(xin, xo) + 2):
                P.c(x, dy_ - zt2 - 2, OUTLINE)
                P.p(x, dy_ - zt2 - 1, 'white', 3.0)
                P.p(x, dy_ - zt2, 'slate', 1.6)
                P.c(x, dy_ - zt2 + 1, OUTLINE) if abs(x - xin) > 1 else None
            for z in range(zt + 1, zt2 - 1):
                if z % 2:
                    P.p(xo, dy_ - z, 'slate', 0.0)
    # rails at the back and the sides of the boat deck
    def rail_h(x0, x1, y, z, gap=None):
        for x in range(x0, x1):
            if gap and gap[0] <= x < gap[1]:
                continue
            P.p(x, y - z - 8, 'white', 3.0)
            P.c(x, y - z - 9, OUTLINE)
            if (x - x0) % 11 == 0 or x == x1 - 1 or (gap and x in (gap[0] - 1, gap[1])):
                for k in range(8):
                    P.p(x, y - z - k, 'white', 2.0 if k % 4 else 1.0)
            elif x % 2 == 0:
                P.p(x, y - z - 4, 'white', 1.0)
    rail_h(HX0, HX1, HY0 + 1, HZ)
    for x in (HX0, HX1 - 1):
        for y in range(HY0 + 1, HY1):
            if (y0 := y) and not (264 - 4 <= y <= 322 + 2):                     # open where the boats hang
                if P.get(x, y - HZ - 8)[3] == 0 or True:
                    P.p(x, y - HZ - 8, 'white', 3.0 if (y - HY0) % 11 else 1.0)
    # wheelhouse
    WW = WX1 - WX0

    def wtop(u, v):
        d = WY1 - WY0
        if u < 2 or v < 2 or u >= WW - 2 or v >= d - 2:
            return ('white', 3.0 if (u < 2 or v < 2) else 1.6)
        t = 2.2 + 0.5 * (fbm(_s, u / 8.0 + 30, v / 8.0, 2) - 0.5) - 0.4 * (u / WW)
        if u % 26 == 13:
            return ('white', 1.0)
        return ('white', t)
    NAME = 'SECOND CHANCE'
    nx0 = (WW - text_w(NAME)) // 2 + 6
    npx = set()
    text(lambda x, y: npx.add((x, y)), NAME, nx0, 15)

    def wface(u, v):
        if v == 0:
            return ('white', 3.0)
        if v < 3:
            return ('slate', 1.0 if v == 1 else 2.0)      # brow over the windows
        if 3 <= u < 13 and v >= 4:                         # wheelhouse door, at the head of the stair
            if u in (3, 12) or v == 4:
                return ('wood', 0.4)
            if 6 <= u < 10 and 7 <= v < 12:
                return ('glass', 2.6 if u + v < 16 else 1.2)
            return ('wood', 2.6 if u < 6 else 1.8)
        if 4 <= v < 13 and u >= 16 and u < WW - 3:
            a = (u - 16) % 12
            if a >= 10:
                return ('white', 2.4)
            if v in (4, 12) or a in (0, 9):
                return ('slate', 0.4)
            if a + (v - 4) in (5, 6) or a + (v - 4) == 10:
                return ('glass', 3.0)
            return ('glass', 2.0 if v < 9 else 1.0)
        if (u, v) in npx:
            return ('blue', 0.4)
        if v >= WZ - HZ - 1:
            return ('white', 1.0)
        return ('white', 2.6 - (0.6 if u > WW - 4 else 0))
    P.solid(WX0, WY0, WX1, WY1, HZ, WZ, wtop, wface)
    T2 = lambda y: y - WZ
    # on the wheelhouse roof: liferaft canisters, searchlight, the mast with radar and flag
    for cx_ in (WX0 + 14, WX1 - 26):
        P.shadow(cx_, T2(366), cx_ + 12, T2(373), 6, (WX0, T2(WY0), WX1, T2(WY1)))
        P.solid(cx_, 366, cx_ + 12, 373, WZ, WZ + 6, lambda u, v: ('orange', 3.0 if v < 3 else 2.2) if u not in (3, 8) else ('white', 3.0),
                lambda u, v: ('orange', 1.6 - 0.2 * v) if u not in (3, 8) else ('white', 2.0))
    mx, my = CX, 380
    P.shadow(mx - 1, T2(my - 1), mx + 1, T2(my + 1), 36, (WX0, T2(WY0), WX1, T2(WY1)))
    P.solid(mx - 4, my - 3, mx + 4, my + 3, WZ, WZ + 3, ('slate', 2.0), ('slate', 1.0))
    mz = WZ + 40
    for z in range(WZ + 3, mz):
        P.c(mx - 2, my - z, OUTLINE)
        P.p(mx - 1, my - z, 'white', 3.0)
        P.p(mx, my - z, 'white', 1.4)
        P.c(mx + 1, my - z, OUTLINE)
    yy = my - (WZ + 30)                                    # yard with the lights
    for x in range(mx - 11, mx + 11):
        P.c(x, yy - 1, OUTLINE)
        P.p(x, yy, 'white', 2.4)
        P.c(x, yy + 1, OUTLINE)
    for x_, r_ in ((mx - 12, 'red'), (mx + 11, 'leaf')):
        P.frame(x_ - 1, yy - 2, x_ + 2, yy + 3)
        P.p(x_, yy - 1, r_, 3.0)
        P.p(x_, yy, r_, 2.0)
        P.p(x_, yy + 1, r_, 2.0)
    yr = my - (WZ + 18)                                    # radar scanner
    P.frame(mx - 10, yr - 3, mx + 10, yr + 2)
    for x in range(mx - 9, mx + 9):
        P.p(x, yr - 2, 'white', 3.0)
        P.p(x, yr - 1, 'white', 2.0 if x < mx + 4 else 1.0)
        P.p(x, yr, 'slate', 2.0)
    P.frame(mx - 3, yr + 1, mx + 3, yr + 5)
    P.rect(mx - 2, yr + 1, mx + 2, yr + 4, ('slate', 1.0))
    ft = my - mz                                           # house flag at the truck
    P.frame(mx, ft - 1, mx + 11, ft + 7)
    for x in range(mx + 1, mx + 10):
        for y in range(ft, ft + 6):
            P.p(x, y + (1 if (x - mx) in (4, 5, 6) else 0) - 1 + 1, 'blue', 2.0 if y - ft in (2, 3) and False else 1.6)
    for x in range(mx + 1, mx + 10):
        P.p(x, ft + 3, 'white', 3.0)
    for y in range(ft, ft + 7):
        P.p(mx + 5, y, 'white', 3.0)
    P.p(mx - 1, ft - 1, 'gold', 3.0)
    P.p(mx, ft - 1, 'gold', 2.0)
    # searchlight
    sx_, sy_ = WX0 + 40, 392
    P.frame(sx_ - 3, T2(sy_) - 9, sx_ + 4, T2(sy_) + 1)
    P.rect(sx_ - 2, T2(sy_) - 8, sx_ + 3, T2(sy_) - 3, lambda u, v: ('slate', 2.6 - 0.4 * u))
    P.rect(sx_ - 1, T2(sy_) - 7, sx_ + 2, T2(sy_) - 4, ('yellow', 3.0))
    P.rect(sx_, T2(sy_) - 3, sx_ + 1, T2(sy_), ('slate', 1.0))
    # the rail of the wing along the fore edge, open at the head of the stair; a lifebuoy on it and one on the wall
    rail_h(HX0, HX1, HY1, HZ, gap=(STX0, STX1))
    for (bx_, by_) in ((HX0 + 106, HY1 - 14), (HX0 + 140, HY1 - HZ - 7)):
        buoy(P, bx_, by_)
    return P.im


def buoy(P, cx, cy):
    """Lifebuoy, 11 px: orange ring with white quarters. cx, cy = its middle (map pixels)."""
    pts, hole = [], set()
    for dy in range(-5, 6):
        for dx in range(-5, 6):
            r = math.hypot(dx, dy)
            if r <= 5.3 and r >= 2.2:
                pts.append((cx + dx, cy + dy))
            elif r < 2.2:
                hole.add((cx + dx, cy + dy))

    def col(x, y):
        dx, dy = x - cx, y - cy
        if abs(dx) <= 1 or abs(dy) <= 1:
            return ('white', 3.0 if dx + dy <= 0 else 2.0)
        return ('orange', 2.6 if dx + dy < 0 else 1.6)
    S = set(pts)
    for (x, y) in S:
        for ddx, ddy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + ddx, y + ddy)
            if q not in S:
                P.c(q[0], q[1], OUTLINE)
    for (x, y) in S:
        P.put(x, y, col(x, y))


def stair():
    """Iron stair from the fore deck up to the wing: 9 open treads between stringers, handrails on both sides."""
    w = STX1 - STX0
    yb, ytop = 444, HY1 - HZ
    P = Pn(w + 2, yb - ytop + 12, STX0 - 1, ytop - 11)
    for i in range(10):
        ty = yb - 6 * i                                    # screen bottom of this step
        for x in range(STX0 + 3, STX1 - 3):
            if i < 9:
                P.p(x, ty - 1, 'dark', 1.0)
                P.p(x, ty - 2, 'dark', 2.0 if x % 2 else 1.0)       # open riser: the dark under the stair
                P.p(x, ty - 3, 'slate', 0.0)
                P.p(x, ty - 4, 'slate', 2.0 if (x + i) % 2 else 3.0)   # tread grating
                P.p(x, ty - 5, 'slate', 3.0)
                P.p(x, ty - 6, 'cobble', 3.0 if x < STX0 + 12 else 2.0)   # worn nosing
    for x in range(STX0 + 3, STX1 - 3):                    # landing plate
        P.p(x, ytop + 1, 'slate', 2.0)
        P.p(x, ytop, 'slate', 3.0)
    for sx, x0 in ((-1, STX0 + 1), (1, STX1 - 3)):
        for y in range(ytop, yb):
            P.p(x0, y, 'slate', 1.0 if sx < 0 else 0.0)
            P.p(x0 + 1, y, 'slate', 2.0 if sx < 0 else 1.0)
            if _h(x0, y) > 0.9:
                P.p(x0 + (y % 2), y, 'tile', 1.6)
        xr = x0 - 1 if sx < 0 else x0 + 2                  # handrail, a pixel outside the stringer
        for y in range(ytop - 9, yb - 8):
            P.p(xr, y, 'white', 3.0 if sx < 0 else 2.0)
        for y in range(yb - 9, yb):
            P.p(xr, y, 'white', 2.0 if sx < 0 else 1.0)    # newel post at the foot
        for y in (ytop - 9, ytop - 10):
            P.p(xr, y, 'white', 3.0)
    return P.im


# ───────────────────────────── smaller upright pieces ─────────────────────────────
def trunk_tex(ramp, band='gold'):
    def top(u, v):
        return (ramp, 2.8 - 0.05 * u) if u % 9 not in (0, 1) else (band, 2.2)

    def front(u, v):
        if u % 9 in (0, 1):
            return (band, 1.4)
        return (ramp, 1.8 - 0.1 * v)
    return top, front


def cage():
    x0, y0, x1, y1, hz = CAGE
    P = Pn(x1 - x0 + 2, (y1 - y0) + hz + 2, x0 - 1, y0 - hz - 1)
    P.rect(x0, y0 - hz + (y1 - y0) - 4, x1, y1, lambda u, v: ('dark', 2.0 if (u + v) % 2 else 1.0))   # floor in shade
    for x in (x0, x1 - 2):                                 # back posts
        P.rect(x, y0 - hz, x + 2, y0, ('slate', 1.0))
    # trunks, back to front
    T_ = [(x0 + 4, y0 + 3, 22, 11, 0, 11, 'wood'), (x0 + 27, y0 + 3, 17, 11, 0, 9, 'blue'), (x0 + 6, y0 + 4, 16, 9, 11, 19, 'red'),
          (x0 + 27, y0 + 4, 14, 9, 9, 16, 'cream'), (x0 + 3, y0 + 16, 18, 11, 0, 10, 'teal'), (x0 + 22, y0 + 16, 23, 11, 0, 12, 'brick'),
          (x0 + 24, y0 + 17, 16, 9, 12, 19, 'wood'), (x0 + 5, y0 + 17, 13, 8, 10, 15, 'purple')]
    for (tx, ty, tw, td, z0, z1, ramp) in T_:
        tp, fr = trunk_tex(ramp)
        P.solid(tx, ty, tx + tw, ty + td, z0, z1, tp, fr)
    # the wire: top and front of the cage
    for y in range(y0 - hz, y1):
        for x in range(x0, x1):
            u, v = x - x0, y - (y0 - hz)
            top = y < y1 - hz
            if u % 4 == 0 and (v % 2 == 0 or not top):
                P.p(x, y, 'cobble', 3.0 if top else 2.0)
            elif v % 4 == (0 if top else 1) and (u % 2 == 0):
                P.p(x, y, 'cobble', 3.0 if top else 2.0)
    # frame
    for x in range(x0, x1):
        for y_, t in ((y0 - hz, 3.0), (y1 - hz - 1, 3.0), (y1 - hz, 1.0), (y1 - 1, 1.0)):
            P.p(x, y_, 'slate', t)
    for x in (x0, x0 + 1, x1 - 2, x1 - 1, x0 + 24):
        for y in range(y0 - hz, y1):
            P.p(x, y, 'slate', 3.0 if x in (x0, x1 - 2) else 1.6 if y >= y1 - hz else 2.4)
    for y in range(y1 - 16, y1 - 12):                      # padlock on the gate
        P.p(x0 + 25, y, 'gold', 2.0)
        P.p(x0 + 26, y, 'gold', 1.0)
    return P.im


def awning():
    x0, y0, x1, y1, hz = AWN
    P = Pn(x1 - x0 + 2, (y1 - y0) + hz + 2, x0 - 1, y0 - hz - 1)
    wv = x1 - x0
    for px_ in (x0 + 1, x1 - 3):                           # front posts
        P.frame(px_ - 1, y1 - hz, px_ + 3, y1 + 1)
        for y in range(y1 - hz, y1):
            P.p(px_, y, 'white', 3.0)
            P.p(px_ + 1, y, 'white', 1.4)
        P.p(px_, y1 - 1, 'slate', 1.0)
        P.p(px_ + 1, y1 - 1, 'slate', 0.0)
    pts = []
    for x in range(x0, x1):
        u = x - x0
        sc = 5 if (u % 8) in (0, 7) else 6 if (u % 8) in (1, 6) else 7
        for y in range(y0 - hz, y1 - hz + sc):
            pts.append((x, y))

    def canvas(x, y):
        u, v = x - x0, y - (y0 - hz)
        d = y1 - y0
        if v >= d:                                         # the valance hanging at the front
            return ('cream', 1.6 if v == d else 1.0 if (u // 8) % 2 else 2.0)
        sag = math.sin(math.pi * ((u % 21) / 21.0))        # the cloth sags between the spars
        t = 3.0 - 0.9 * sag - 0.5 * (u / wv) - 0.3 * (v / d)
        if u % 21 == 0:
            return ('cream', 3.0) if v % 6 else ('wood', 2.0)       # spar with its lacing
        if (u // 21) % 2 and u % 21 > 1:
            return ('tile', t - 0.4 + 0.6) if False else ('cream', t - 0.5)
        if _h(u // 2, v // 2 + 60) > 0.96:
            t -= 0.8
        return ('cream', t)
    P.shape(pts, canvas)
    for x in range(x0, x1):                                # rust-red edge stripe on the valance
        u = x - x0
        sc = 5 if (u % 8) in (0, 7) else 6 if (u % 8) in (1, 6) else 7
        P.p(x, y1 - hz + sc - 1, 'tile', 2.0)
        P.p(x, y1 - hz + 1, 'tile', 2.4)
    return P.im


def bench():
    P = Pn(34, 24, -1, -23)                                # plan: x 0..32, y 0 = front edge of the seat
    for x in (1, 28):                                      # iron ends
        P.solid(x, -9, x + 3, 0, 0, 6, ('slate', 2.0), ('slate', 1.0))
    P.solid(0, -10, 32, -8, 6, 15, ('white', 3.0), lambda u, v: ('white', 2.6 if v % 3 else 1.0) if u % 16 not in (0, 15) else ('slate', 2.0))
    P.solid(0, -8, 32, 0, 5, 7, lambda u, v: ('white', 3.0 if v % 3 else 1.4), ('white', 1.4))
    return finish(P.im, 9, outline=False)


def flagstaff():
    P = Pn(30, 54, -6, -53)
    for z in range(0, 48):
        P.c(-1, -z, OUTLINE)
        P.p(0, -z, 'white', 3.0)
        P.p(1, -z, 'white', 1.4)
        P.c(2, -z, OUTLINE)
    P.frame(-2, -3, 4, 1)
    P.rect(-1, -2, 3, 0, ('slate', 2.0))
    P.frame(-1, -51, 3, -47)
    P.rect(0, -50, 2, -48, ('gold', 3.0))
    pts = []
    for u in range(0, 19):
        wob = int(round(1.6 * math.sin(u / 3.0)))
        for v in range(0, 12):
            pts.append((3 + u, -46 + v + wob + u // 6))

    def fl(x, y):
        u = x - 3
        v = y + 46 - int(round(1.6 * math.sin(u / 3.0))) - u // 6
        sh_ = 0.5 * math.cos(u / 3.0)
        if u < 8 and v < 6:
            if u in (3, 4) or v in (2, 3):
                return ('white', 2.6 + sh_)
            return ('blue', 1.6 + sh_)
        return ('red', 2.0 + sh_)
    P.shape(pts, fl)
    return finish(P.im, 0, outline=False)


def bow_rail():
    """Open rail on stanchions on top of the bow bulwark, and the jackstaff at the stem. Stands in front of anyone
    on the fore deck."""
    g = geom()
    T = g['T']
    ytop, RH = 500, 9
    P = Pn(2 * HWM + 4, Y1 - ytop + RH + 22, CX - HWM - 2, ytop - RH - 20)
    edge = T & ~_erode(T, 1)
    edge[:ytop] = False
    ys, xs_ = np.nonzero(edge)
    pts = list(zip(xs_.tolist(), ys.tolist()))
    es = set(pts)
    # stanchions: every 13 px along the edge
    posts = []
    for sx in (-1, 1):
        last = None
        seq = sorted([p for p in pts if (p[0] - CX + 0.5) * sx > 0], key=lambda p: (p[1], -sx * p[0]))
        for p in seq:
            if abs(p[0] + 0.5 - CX) < 5:
                continue
            if last is None or math.hypot(p[0] - last[0], p[1] - last[1]) >= 13:
                posts.append(p)
                last = p
    for (x, y) in pts:
        P.c(x, y - RH - 1, OUTLINE)
    for (x, y) in pts:
        if (x, y + 1) not in es or True:
            P.c(x, y - RH + 1, OUTLINE) if (x + y) % 2 == 0 and False else None
    for (x, y) in posts:
        for k in range(1, RH + 1):
            P.c(x - 1, y - k, OUTLINE)
            P.c(x + 1, y - k, OUTLINE)
        for k in range(1, RH + 1):
            P.p(x, y - k, 'white', 2.0 if x < CX else 1.0)
    for (x, y) in pts:
        P.p(x, y - RH, 'white', 3.0 if x < CX + 50 else 2.0)
        if (x + y) % 2 == 0 and P.get(x, y - RH + 4)[3] == 0:
            P.p(x, y - RH + 4, 'white', 1.0)               # the lower wire
    # jackstaff with a pennant
    jx, jy = CX, Y1 - 1
    for z in range(1, 26):
        P.c(jx - 2, jy - z, OUTLINE)
        P.p(jx - 1, jy - z, 'white', 3.0)
        P.p(jx, jy - z, 'white', 1.4)
        P.c(jx + 1, jy - z, OUTLINE)
    P.frame(jx - 2, jy - 28, jx + 1, jy - 25)
    P.p(jx - 1, jy - 27, 'gold', 3.0)
    P.p(jx - 1, jy - 26, 'gold', 2.0)
    pen = [(jx + 1 + u, jy - 25 + v) for u in range(0, 11) for v in range(0, 7) if abs(v - 3) <= 3 - u * 3 // 11]
    P.shape(pen, lambda x, y: ('yellow', 2.0) if (x - jx) % 4 < 2 else ('blue', 2.0))
    return finish(P.im, 0, outline=False)


def lifebuoy():
    P = Pn(13, 13, -6, -6)
    buoy(P, 0, 0)
    return finish(P.im, 0, outline=False)


def duffel(ramp, strap='cream'):
    """Duffel bag lying across: a short fat roll."""
    P = Pn(16, 11, 0, 0)
    pts = [(x, y) for x in range(1, 15) for y in range(1, 10) if ((x - 7.5) / 7.0) ** 4 + ((y - 5.0) / 4.4) ** 4 <= 1]

    def c(x, y):
        if x in (4, 11):
            return (strap, 2.0 if y < 5 else 1.0)
        if y == 2 and 5 <= x <= 10:
            return (strap, 3.0)
        t = 2.9 - 0.33 * (y - 1) - 0.06 * x
        return (ramp, t)
    P.shape(pts, c)
    return finish(P.im, 6, outline=False)


def duffel_up(ramp):
    """Duffel bag stood on end, tied at the neck."""
    P = Pn(12, 17, 0, 0)
    pts = [(x, y) for x in range(1, 11) for y in range(1, 16) if (y >= 5 and ((x - 5.5) / 4.6) ** 4 + ((y - 10.0) / 5.6) ** 4 <= 1) or (y < 6 and abs(x - 5.5) <= 1.6 + (0.6 if y < 3 else 0))]

    def c(x, y):
        if y == 5:
            return ('cream', 2.0)
        if y < 5:
            return (ramp, 2.6 - 0.3 * (x - 4))
        return (ramp, 2.8 - 0.32 * (x - 2) - 0.08 * (y - 5))
    P.shape(pts, c)
    return finish(P.im, 12, outline=False)


def bags():
    """A heap of three bags."""
    P = Pn(18, 18, 0, 0)
    a, b, c_ = duffel('blue').im, duffel('pine').im, duffel('tile', 'white').im
    im = Img(22, 20)
    for src, x, y in ((a, 0, 8), (b, 6, 9), (c_, 2, 2)):
        crop = src.crop(src.getbbox())
        im.im.alpha_composite(crop, (x, y))
    im.px = im.im.load()
    for y in range(im.h):                                  # drop the marker pixels of the single bags
        for x in range(im.w):
            if im.px[x, y] == MARK or (im.px[x, y][3] and im.px[x, y][3] != 255):
                im.px[x, y] = (0, 0, 0, 0)
    bb = im.im.getbbox()
    out = Img(bb[2] - bb[0], bb[3] - bb[1])
    out.im.alpha_composite(im.im.crop(bb), (0, 0))
    out.px = out.im.load()
    return finish(out, 9, outline=False)


def deck_box(w=14, ramp='white'):
    """Deck locker with a sloping lid, hasp and rust."""
    P = Pn(w + 2, 21, -1, -20)
    def top(u, v):
        if u % 14 == 13 and w > 16:
            return ('slate', 1.0)
        return (ramp, 3.0 if v < 6 else 2.4) if not (u == 0 or u == w - 1) else (ramp, 2.0)

    def front(u, v):
        if v == 0:
            return ('slate', 1.6)
        if u % 14 == 13 and w > 16:
            return ('slate', 0.6)
        if (u % 14) in (6, 7) and v in (1, 2, 3):
            return ('gold', 2.0 if v < 3 else 1.0)
        if _h(u + w, v) > 0.86 and v > 4:
            return ('tile', 2.0)
        return (ramp, 2.2 - 0.12 * v - (0.5 if u > w - 3 else 0))
    P.solid(0, -10, w, 0, 0, 10, top, front)
    return finish(P.im, 10, outline=False)


def trunk(ramp='wood'):
    P = Pn(18, 21, -1, -20)
    tp, fr = trunk_tex(ramp)
    P.solid(0, -10, 16, 0, 0, 10, tp, fr)
    return finish(P.im, 10, outline=False)


def bitts():
    """Mooring bitts: two short posts on a plate."""
    P = Pn(18, 15, -1, -14)
    P.solid(0, -6, 16, 0, 0, 2, ('slate', 2.0), ('slate', 0.6))
    for x in (2, 10):
        P.solid(x, -5, x + 4, -1, 2, 10, ('slate', 3.0), lambda u, v: ('slate', 2.6 - 0.6 * u) if v not in (1,) else ('slate', 0.4))
        P.solid(x - 1, -6, x + 5, 0, 10, 12, ('cobble', 3.0), lambda u, v: ('slate', 2.4 - 0.3 * u))
    for x in range(3, 13):                                 # a turn of mooring line
        P.p(x, -8, 'cream', 3.0 if x % 2 else 1.6)
        P.p(x, -7, 'cream', 1.6 if x % 2 else 1.0)
    return finish(P.im, 10, outline=False)


def capstan():
    P = Pn(16, 20, -8, -19)
    def drum(x0, x1, yb, z0, z1, fn_top, fn_side, r):
        pts = []
        for y in range(yb - z1 - 2 * r, yb - z0 + 1):
            for x in range(x0, x1):
                dx = x - (x0 + x1) / 2.0 + 0.5
                ch = math.sqrt(max(0, r * r - dx * dx))
                yc_top = yb - r - z1
                if abs(y + 0.5 - yc_top) <= ch or (y + 0.5 > yc_top and y + 0.5 <= yb - r - z0 + ch):
                    pts.append((x, y))
        P.shape(pts, lambda x, y: fn_top(x, y) if abs(y + 0.5 - (yb - r - z1)) <= math.sqrt(max(0, r * r - (x - (x0 + x1) / 2.0 + 0.5) ** 2)) else fn_side(x, y))
    drum(-7, 7, 0, 0, 2, lambda x, y: ('slate', 2.0), lambda x, y: ('slate', 0.6), 7)
    drum(-4, 4, -3, 2, 9, lambda x, y: ('slate', 1.0), lambda x, y: ('tile', 2.2 - 0.4 * x) if (x + 4) % 3 else ('tile', 0.6), 4)
    drum(-6, 6, -1, 9, 11, lambda x, y: ('cobble', 3.0 - 0.15 * (x + y + 16) if (x, y) != (0, -17) else 0.0), lambda x, y: ('slate', 1.6 - 0.2 * x), 6)
    return finish(P.im, 10, outline=False)


def windlass():
    """Anchor windlass: gear case in the middle, a chain wheel and a warping drum on each side."""
    P = Pn(52, 24, -26, -23)
    P.solid(-24, -10, 24, 0, 0, 2, ('slate', 1.6), ('slate', 0.4))                       # bed plate
    for sx in (-1, 1):
        # warping drum (outboard), chain wheel (inboard): cylinders lying across, seen from the front
        for (xa, xb, r, ramp) in ((16, 23, 5, 'cobble'), (7, 15, 7, 'tile')):
            x0, x1 = (xa, xb) if sx > 0 else (-xb, -xa)
            pts = [(x, y) for x in range(x0, x1) for y in range(-2 - 2 * r - (r // 2), -1)]

            def cyl(x, y, _r=r, _ramp=ramp, _x0=x0, _x1=x1):
                v = (y + 2 + 2 * _r + _r // 2) / float(2 * _r + _r // 2)
                t = 3.0 - 2.6 * v
                if _ramp == 'tile':
                    if (x - _x0) in (0, _x1 - _x0 - 1):
                        return ('slate', 2.6 - 1.6 * v)
                    if (y + x) % 3 == 0:
                        return ('slate', 0.4)              # chain lying in the wheel
                    return ('slate', 2.6 - 1.4 * v) if (y + x) % 3 == 1 else ('tile', t)
                if (x - _x0) in (0, _x1 - _x0 - 1):
                    return (_ramp, t + 0.6)
                return (_ramp, t - 0.4)
            P.shape(pts, cyl)
    def gtop(u, v):
        return ('slate', 3.0 if (u < 2 or v < 2) else 2.4)

    def gfront(u, v):
        if 3 <= u < 9 and 3 <= v < 8:
            return ('gold', 2.0) if (u, v) in ((5, 5), (6, 5)) else ('slate', 0.6)       # maker's plate
        if u in (1, 10) and v in (1, 12):
            return ('slate', 3.0)                          # bolts
        return ('slate', 2.0 - 0.06 * v - (0.5 if u > 9 else 0))
    P.solid(-6, -11, 6, -1, 2, 16, gtop, gfront)
    for z in range(16, 22):                                # brake lever
        P.p(-1, -8 - z, 'white', 2.0)
        P.c(-2, -8 - z, OUTLINE)
        P.c(0, -8 - z, OUTLINE)
    P.frame(-3, -33, 2, -29)
    P.rect(-2, -32, 1, -30, ('red', 2.0))
    return finish(P.im, 14, outline=False)


# ───────────────────────────── registration and layout ─────────────────────────────
NBANDS = (H + BAND - 1) // BAND


def register(reg):
    base = base_image()
    for i in range(NBANDS):
        y0, y1 = i * BAND * 16, min(PH, (i + 1) * BAND * 16)
        im = Img(PW, y1 - y0)
        im.im.alpha_composite(base.im.crop((0, y0, PW, y1)), (0, 0))
        im.px = im.im.load()
        reg('ship_base_%d' % i, im, (0, 0), flat=True)
    reg('ship_deckhouse', finish(deckhouse(), 0, outline=False), (0, 0), door=True)
    reg('ship_stair', finish(stair(), 0), (0, 0))
    reg('ship_cage', finish(cage(), 0), (0, 0))
    reg('ship_awning', finish(awning(), 0, outline=False), (0, 0))
    reg('ship_bench', bench(), (0, 0))
    reg('ship_flagstaff', flagstaff(), (0, 0))
    reg('ship_bow_rail', bow_rail(), (0, 0))
    reg('ship_lifebuoy', lifebuoy(), (0, 0))
    reg('ship_bag_green', duffel('pine'), (0, 0))
    reg('ship_bag_blue', duffel('blue'), (0, 0))
    reg('ship_bag_red', duffel_up('tile'), (0, 0))
    reg('ship_bag_sand', duffel_up('thatch'), (0, 0))
    reg('ship_bags', bags(), (0, 0))
    reg('ship_box', deck_box(14), (0, 0))
    reg('ship_box2', deck_box(30), (0, 0))
    reg('ship_trunk', trunk('wood'), (0, 0))
    reg('ship_trunk_blue', trunk('blue'), (0, 0))
    reg('ship_bitts', bitts(), (0, 0))
    reg('ship_capstan', capstan(), (0, 0))
    reg('ship_windlass', windlass(), (0, 0))


# upright pieces: (sprite, anchor x, anchor y) in pixels (bottom centre), and the cells each one blocks
def _cell(n, cx, cy, dy=0):
    return (n, cx * 16 + 8, cy * 16 + 15 + dy, [(cx, cy)])


PIECES = [
    ('ship_deckhouse', CX, HY1, [(x, y) for x in range(11, 22) for y in range(12, 26)]),
    ('ship_stair', (STX0 + STX1) // 2, 445, [(13, 26), (13, 27)]),
    ('ship_cage', (CAGE[0] + CAGE[2]) // 2, CAGE[3] + 1, [(x, y) for x in (10, 11, 12) for y in (7, 8)]),
    ('ship_awning', (AWN[0] + AWN[2]) // 2, AWN[3] + 1, []),
    ('ship_bench', 336, 142, [(20, 8), (21, 8), (19, 7), (20, 7), (21, 7), (22, 7)]),
    ('ship_flagstaff', CX + 9, 76, [(16, 4)]),
    ('ship_lifebuoy', 222, 80, []),
    ('ship_lifebuoy', 306, 80, []),
    ('ship_bow_rail', CX, Y1 + 2, []),
    _cell('ship_capstan', 16, 5),
    _cell('ship_bitts', 12, 5), _cell('ship_bitts', 20, 5),
    _cell('ship_trunk', 13, 8), _cell('ship_bag_sand', 13, 7, -2),
    _cell('ship_trunk_blue', 19, 10), _cell('ship_bag_green', 22, 10, -3),
    # fore deck: boxes against the house, bags everywhere
    ('ship_box2', 320, 432, [(19, 26), (20, 26)]),
    _cell('ship_bags', 18, 26, -1), _cell('ship_bag_red', 21, 26, -1),
    _cell('ship_box', 11, 26), _cell('ship_bag_blue', 12, 26, -3),
    _cell('ship_bags', 10, 29), _cell('ship_bag_green', 11, 29, -4), _cell('ship_box', 9, 29),
    _cell('ship_bag_sand', 22, 28), _cell('ship_box', 23, 29), _cell('ship_bags', 22, 30),
    _cell('ship_bag_blue', 13, 31, -4), _cell('ship_bag_red', 19, 32), _cell('ship_trunk', 20, 31),
    _cell('ship_box', 12, 33), _cell('ship_bag_green', 20, 34, -3),
    _cell('ship_bitts', 11, 34), _cell('ship_bitts', 21, 34),
    ('ship_windlass', CX, 590, [(15, 36), (16, 36), (17, 36)]),
]
SPAWN = (16, 28)
DOOR = (16, 26)
PLACES = {'ferry_deck': (16, 29), 'ferry_bridge': (13, 28), 'ferry_stern': (16, 7)}

_L = None


def layout():
    """Everything export.py needs: map size in cells, base bands and upright pieces as (sprite, x, y) in pixels, the
    walkable mask [y][x], the places (id -> cell), the door cell and the spawn cell."""
    global _L
    if _L:
        return _L
    g = geom()
    deck = g['DECK'].copy()
    for (x0, y0, x1, y1, hz) in (HATCH_F, HATCH_S):
        deck[y0 - hz:y1, x0:x1] = False
    walk = [[bool(deck[y * 16:y * 16 + 16, x * 16:x * 16 + 16].mean() >= 0.97) for x in range(W)] for y in range(H)]
    for (_n, _x, _y, cells) in PIECES:
        for (cx, cy) in cells:
            walk[cy][cx] = False
    seen = {SPAWN}
    todo = [SPAWN]
    while todo:
        x, y = todo.pop()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if 0 <= q[0] < W and 0 <= q[1] < H and walk[q[1]][q[0]] and q not in seen:
                seen.add(q)
                todo.append(q)
    walk = [[(x, y) in seen for x in range(W)] for y in range(H)]
    base = [('ship_base_%d' % i, PW // 2, min(PH, (i + 1) * BAND * 16)) for i in range(NBANDS)]
    _L = {'w': W, 'h': H, 'base': base, 'pieces': [(n, x, y) for (n, x, y, _c) in PIECES], 'walk': walk,
          'places': dict(PLACES), 'door': DOOR, 'spawn': SPAWN}
    return _L
