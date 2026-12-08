# -*- coding: utf-8 -*-
"""Outdoors, eighth group of sprites (NAMES: numbered after w7_aussen, so no older number moves):

  1. The Duel Terraces (campus_west): retaining walls with a railing (ter_wall, ter_pier), flights of steps (ter_stairs,
     flat), big stone duel tables with two or four play mats and stone benches (duel_slab_*; the *_aw ones stand under a
     striped awning), a results board (ter_board), a row of spectator steps (ter_seats).
  2. The pool (campus_sw): the tiled basin as ONE flat sprite laid over the water cells (pool_basin: coping stones with a
     lit edge, overflow gutter, tiled inner wall, shallow and deep end in dither, lane lines on the floor, lane ropes in
     dorm colours), starting blocks, ladders, the lifeguard's high chair, the diving tower, showers, a life ring, flags,
     and what lies about (swim ring, ball, bag, wet footprints).

Where these stand is laid out in w8_plan.py (not a sprite source: changing a layout there renders nothing anew).
All sizes follow the figure (17 x 31 px)."""
import math
from pal import Img, RAMP, tone

POOL_W, POOL_H = 18, 6                 # water cells of the basin (the sprite adds one cell of coping all round)
AWN = ('red', 'teal', 'blue', 'yellow')
FLAGS = ('red', 'blue', 'yellow', 'teal', 'purple')
NAMES = {'ter_wall', 'ter_pier', 'ter_stairs', 'ter_board', 'ter_seats', 'duel_slab_a', 'duel_slab_b', 'duel_slab_c',
         'pool_basin', 'pool_block', 'pool_ladder', 'pool_guard', 'pool_tower', 'pool_shower', 'pool_ring',
         'swim_ring', 'beach_ball', 'pool_bag', 'wet_steps', 'lawn_a', 'lawn_b', 'lawn_shade', 'lawn_tuft'} \
    | set('duel_slab_a_aw_' + c for c in AWN) | set('duel_slab_b_aw_' + c for c in AWN) | set('pool_flag_' + c for c in FLAGS)


def C(r, i):
    return RAMP[r][max(0, min(len(RAMP[r]) - 1, int(i)))]


def fill(im, x0, y0, w, h, ramp, t, fn=None):
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            im.p(x, y, tone(ramp, t + (fn(x, y) if fn else 0), x, y))


# ───────────────────────── the Duel Terraces ─────────────────────────
def _face(im, x0, y0, w, h, seed=0):
    """A retaining wall's face: coursed stone, darker towards its foot, a dark joint line under the cap."""
    for y in range(h):
        for x in range(w):
            course = y // 5
            joint = (y % 5 == 4) or ((x + seed + (course % 2) * 4) % 8 == 7)
            v = 2.3 - y * 0.07 - (0.9 if joint else 0) + (0.35 if (x * 7 + course * 13 + seed) % 11 == 0 else 0)
            im.p(x0 + x, y0 + y, tone('cobble', v, x0 + x, y0 + y))
    for x in range(w):
        im.p(x0 + x, y0, C('cobble', 0))


FACE = 30                              # height of a retaining wall's face in pixels: it stands on two rows of cells


def ter_wall():
    """One cell of retaining wall under the edge of the terrace above (two rows deep on the map): an iron railing on the
    cap, the lit cap stone, the coursed face, a strip of shade on the pavement at its foot."""
    im = Img(16, 12 + 4 + FACE + 3)
    top = 12
    for x in range(16):                                       # the cap: the edge of the upper terrace catches the light
        im.p(x, top, C('plaza', 3)); im.p(x, top + 1, C('plaza', 3)); im.p(x, top + 2, C('plaza', 2 if x % 8 else 1)); im.p(x, top + 3, C('plaza', 1))
    _face(im, 0, top + 4, 16, FACE)
    for x in range(16):                                       # the shade at its foot
        im.p(x, top + 4 + FACE, C('dark', 3))
        if x % 2:
            im.p(x, top + 5 + FACE, C('dark', 3))
        if x % 4 == 1:
            im.p(x, top + 6 + FACE, C('dark', 3))
    for x in range(16):                                       # the railing: two rails, a baluster every four pixels
        im.p(x, 2, C('slate', 3)); im.p(x, 3, C('slate', 1))
        im.p(x, 8, C('slate', 2))
        if x % 4 == 1:
            for y in range(4, top):
                im.p(x, y, C('slate', 2 if y % 2 else 1))
    for y in range(0, top):                                   # a post
        im.p(7, y, C('slate', 3)); im.p(8, y, C('slate', 0))
    return im


def ter_pier():
    """The end of a run of wall: a stone pier with a ball finial, taller than the railing."""
    hh = 12 + 4 + FACE
    im = Img(16, hh + 9)
    for y in range(8, hh + 8):
        for x in range(2, 14):
            joint = (y - 8) % 6 == 5
            v = 2.7 - (x - 2) * 0.11 - (0.8 if joint else 0) - (y - 8) * 0.014
            im.p(x, y, tone('plaza', v, x, y))
    for x in range(1, 15):
        im.p(x, 7, C('plaza', 3)); im.p(x, 8, C('plaza', 3 if x < 9 else 2)); im.p(x, 9, C('plaza', 0))
        im.p(x, hh + 6, C('plaza', 1)); im.p(x, hh + 7, C('plaza', 0))
    for dy in range(-3, 4):
        for dx in range(-3, 4):
            if dx * dx + dy * dy <= 10:
                im.p(8 + dx, 3 + dy, tone('cobble', 2.6 - dx * 0.35 + (-dy) * 0.25, dx, dy))
    im.outline()
    return im


def ter_stairs():
    """A flight of steps through the wall, three cells wide and as long as the wall is high, seen from above: lit treads,
    dark risers, a cheek stone each side."""
    hh = FACE + 6
    im = Img(48, hh)
    for y in range(hh):
        step = y // 4
        for x in range(48):
            if x < 4 or x > 43:                               # cheeks
                im.p(x, y, tone('plaza', 2.5 - (1.2 if x in (3, 44) else 0) + (0.5 if x in (0, 47) else 0) - y * 0.02, x, y))
            else:
                r = y % 4
                v = (3.0 if r == 0 else 2.6 if r == 1 else 1.7 if r == 2 else 0.2) - step * 0.05
                if (x + step * 5) % 13 == 0 and r < 2:
                    v -= 0.5
                im.p(x, y, tone('plaza', v, x, y))
    for y in range(hh):                                       # a hand rail down the middle
        im.p(23, y, C('slate', 3)); im.p(24, y, C('slate', 1))
    return im


def _mat(im, x0, y0, col, flip=False):
    """A play mat as it lies on a table (13 x 5 px): a coloured cloth with a pale border, card zones marked on it."""
    for y in range(5):
        for x in range(13):
            edge = x in (0, 12) or y in (0, 4)
            zone = (x in (2, 3, 5, 6, 8, 9)) and (y in (1, 2) if not flip else y in (2, 3))
            c = C('white', 3) if edge else C(col, 3) if zone else C(col, 1 if (x + y) % 2 and y == (3 if not flip else 1) else 2)
            im.p(x0 + x, y0 + y, c)
    im.p(x0 + 11, y0 + (1 if not flip else 3), C('gold', 3))  # a die


def _slab(im, x0, y0, w, mats, holo=True):
    """A stone duel table: the slab (9 px of top, 5 of front), stone benches behind and in front. Top left at (x0, y0);
    takes 32 px of height. `mats` = [(x, colour)] pairs of play mats facing each other."""
    for x in range(x0 + 3, x0 + w - 3):                       # the bench behind
        for y in range(y0 + 1, y0 + 7):
            v = 2.6 if y < y0 + 4 else 1.5
            im.p(x, y, tone('cobble', v - (0.8 if (x - x0) % 16 == 15 else 0) - (0.5 if x > x0 + w - 6 else 0), x, y))
    for y in range(y0 + 8, y0 + 20):                          # the slab's top
        for x in range(x0, x0 + w):
            v = 3.0 - (x - x0) * (0.5 / w) - (0.5 if ((x * 5 + y * 3) % 17 == 0) else 0)
            im.p(x, y, tone('plaza', v, x, y))
    for x in range(x0, x0 + w):                               # its front edge and the leg slabs
        im.p(x, y0 + 20, C('plaza', 1))
        for y in range(y0 + 21, y0 + 25):
            leg = (x - x0) < 5 or (x0 + w - 1 - x) < 5 or abs(x - x0 - w // 2) < 2
            im.p(x, y, tone('cobble', (1.9 if leg else 0.6) - (y - y0 - 21) * 0.2, x, y) if leg or y == y0 + 21 else C('dark', 2) if (x + y) % 2 else None)
    for mx, col in mats:
        _mat(im, x0 + mx, y0 + 9, col, False)
        _mat(im, x0 + mx, y0 + 14, col, True)
        if holo:                                              # the small flat holograms over the mats
            for hx_, hc in ((mx + 3, 'sea'), (mx + 8, 'pink')):
                im.p(x0 + hx_, y0 + 11, C(hc, 3)); im.p(x0 + hx_, y0 + 12, C('foam', 2)); im.p(x0 + hx_ + 1, y0 + 12, C(hc, 2))
                im.p(x0 + hx_, y0 + 15, C('foam', 2)); im.p(x0 + hx_ + 1, y0 + 16, C(hc, 3))
    for x in range(x0 + 3, x0 + w - 3):                       # the bench in front
        for y in range(y0 + 26, y0 + 32):
            v = 2.8 if y < y0 + 29 else 1.4
            im.p(x, y, tone('cobble', v - (0.8 if (x - x0) % 16 == 15 else 0) - (0.5 if x > x0 + w - 6 else 0), x, y))


def _awning(im, x0, y0, w, col):
    """A striped awning on four posts over a table: the cloth (14 px, seen from above and in front), a scalloped valance,
    the two front posts down to the ground at y0 + 46 (the rear ones stand behind the cloth)."""
    for y in range(14):
        for x in range(w):
            stripe = ((x + 2) // 6) % 2 == 0
            v = 2.9 - y * 0.09 - x * (0.4 / w)
            im.p(x0 + x, y0 + y, tone(col if stripe else 'white', v if stripe else v + 0.2, x0 + x, y0 + y))
    for x in range(w):
        im.p(x0 + x, y0, C('white', 3))
        stripe = ((x + 2) // 6) % 2 == 0
        for k in range(3 if (x % 6) in (1, 2, 3, 4) else 2):  # the valance
            im.p(x0 + x, y0 + 14 + k, C(col if stripe else 'white', 1 if k else 0 if stripe else 1))
    for px_ in (x0 + 1, x0 + w - 3):
        for y in range(y0 + 16, y0 + 46):
            im.p(px_, y, C('white', 3)); im.p(px_ + 1, y, C('white', 1))
    for x in range(w):                                        # the shade it throws on the table: every other pixel darkened is done by the engine's shadow; here only a dark line under the cloth
        if (x % 2) == 0:
            im.p(x0 + x, y0 + 17, C('dark', 3))


def duel_slab(kind, awn=None):
    """kind 'a': three cells wide, one duel; 'b': four cells, two duels side by side; 'c': two cells, a small table."""
    w = {'a': 44, 'b': 60, 'c': 28}[kind]
    mats = {'a': [(15, 'teal')], 'b': [(7, 'red'), (39, 'blue')], 'c': [(7, 'purple')]}[kind]
    W_ = w + 4
    if awn:
        im = Img(W_ + 4, 34 + 16)
        _slab(im, 4, 17, w, mats)
        _awning(im, 1, 1, w + 6, awn)
    else:
        im = Img(W_, 34)
        _slab(im, 2, 1, w, mats)
    im.outline()
    return im


def ter_board():
    """The results board of the terraces: a slate board in a timber frame under a small roof, chalked ladders of names."""
    im = Img(34, 40)
    for y in range(8, 30):
        for x in range(3, 31):
            edge = x in (3, 4, 29, 30) or y in (8, 9, 28, 29)
            im.p(x, y, tone('plank', 2.6 - (x - 3) * 0.02, x, y) if edge else tone('slate', 1.3 + (0.3 if (x * 3 + y * 5) % 7 == 0 else 0), x, y))
    for row in range(5):                                      # chalk: a rank, a name, a score
        y = 12 + row * 3
        im.p(7, y, C('yellow', 3))
        for x in range(10, 10 + 6 + (row * 5) % 7):
            if (x + row) % 5:
                im.p(x, y, C('white', 3))
        for x in (25, 26):
            im.p(x, y, C('red' if row % 2 else 'sea', 3))
    for x in range(0, 34):                                    # the little roof
        k = abs(x - 16.5)
        y = int(1 + k * 0.32)
        for j in range(3):
            im.p(x, y + j, C('tile', 3 - j if x < 17 else 2 - min(j, 2)))
    for px_ in (5, 28):                                       # the legs
        for y in range(30, 39):
            im.p(px_, y, C('plank', 3)); im.p(px_ + 1, y, C('wood', 1))
    im.outline()
    return im


def ter_seats():
    """Three stone steps to sit on and watch, two cells wide (they rise towards the back)."""
    im = Img(34, 28)
    for i in range(3):
        y0 = 1 + i * 8
        for x in range(1, 33):
            for y in range(y0, y0 + 5):
                im.p(x, y, tone('plaza', 3.0 - (y - y0) * 0.12 - (x - 1) * 0.012 - (0.7 if x % 11 == 10 else 0), x, y))
            for y in range(y0 + 5, y0 + 9):
                im.p(x, y, tone('cobble', 1.9 - (y - y0 - 5) * 0.4 - (0.6 if x % 11 == 10 else 0), x, y))
    im.p(6, 3, C('red', 2)); im.p(7, 3, C('red', 3)); im.p(8, 3, C('red', 2))          # a cushion somebody left
    im.p(6, 4, C('red', 1)); im.p(7, 4, C('red', 2)); im.p(8, 4, C('red', 1))
    im.outline()
    return im


# ───────────────────────── the pool ─────────────────────────
ROPES = ('red', 'blue', 'yellow', 'teal', 'purple')           # the lane ropes are in dorm colours


def pool_basin(wc=POOL_W, hc=POOL_H):
    """The whole basin, flat: one cell of coping round wc x hc cells of water. Shallow at the west end, deep at the east
    (under the diving tower)."""
    W, H = (wc + 2) * 16, (hc + 2) * 16
    im = Img(W, H)
    x0, y0, x1, y1 = 16, 16, W - 16, H - 16                   # the water
    for y in range(H):
        for x in range(W):
            if x0 <= x < x1 and y0 <= y < y1:
                continue
            dx = max(x0 - x, x - (x1 - 1), 0); dy = max(y0 - y, y - (y1 - 1), 0); d = max(dx, dy)       # distance out from the water's edge
            along = x if dy >= dx else y
            if d <= 2:                                        # the bullnose: the lit edge of the coping
                c = C('white', 3) if d == 2 else C('white', 2 if (x < x0 or y < y0) else 3)
                if d == 1:
                    c = C('white', 2) if (y >= y1 or x >= x1) else C('white', 1)
            elif d in (3, 4, 5):                              # the overflow gutter under its grating
                c = C('slate', 1) if d == 4 and along % 3 else C('white', 1) if d == 4 else C('slate', 2) if d == 3 else C('white', 2)
            else:                                             # the coping stones
                joint = (along % 16 == 0) or d == 6
                v = 2.7 + (0.3 if (x * 3 + y * 7) % 19 == 0 else 0) - (1.0 if joint else 0) - (0.5 if d >= 15 else 0)
                c = tone('white', v, x, y)
            im.p(x, y, c)
    for y in range(y0, y1):                                   # the water over the tiled floor
        for x in range(x0, x1):
            f = (x - x0) / float(x1 - x0)                     # 0 shallow .. 1 deep
            dep = 0.25 + 0.75 * (f - 0.3) / 0.7 if f > 0.3 else 0.25 * (f / 0.3) ** 0.5
            v = 3.2 - dep * 2.3
            lane = (y - y0) // 16
            ly = (y - y0) % 16
            wall = y - y0 < 7                                 # the far wall shows under the water: tiles and their joints
            if wall:
                v = 3.4 - (y - y0) * 0.12 - dep * 0.9
                if (x - x0) % 8 == 7 or (y - y0) == 3:
                    v -= 0.7
            elif ly in (7, 8) and 14 < x - x0 < (x1 - x0) - 14 and lane < hc:    # the lane line on the floor, a T at each end
                v -= 1.1
            elif ly in (5, 6, 9, 10) and (x - x0 in (13, 14) or x1 - 1 - x in (13, 14)):
                v -= 1.1
            elif (x - x0) % 16 == 0 or ly == 0:               # floor tile joints, faint
                v -= 0.25
            if x - x0 < 3 or x1 - 1 - x < 3:                  # the side walls
                v = min(v + 0.5, 3.4) - (0.6 if (y - y0) % 8 == 7 else 0)
            rip = math.sin((x * 0.55 + y * 0.9)) + math.sin(x * 0.21 - y * 0.47)
            if rip > 1.55 and not wall:
                v += 0.9
            im.p(x, y, tone('sea', v, x, y) if v >= 0.5 else tone('deep', 2.2 + v, x, y))
    for x in range(x0, x1):                                   # the water line along the far wall and the near edge's shade
        im.p(x, y0, C('foam', 1) if (x // 3) % 3 else C('foam', 2))
        if x % 2:
            im.p(x, y1 - 1, C('deep', 3)); im.p(x, y1 - 2, C('sea', 0) if (x // 2) % 2 else None)
    for i in range(1, hc):                                    # lane ropes: floats in the lane's colour and white, a shade under them
        y = y0 + i * 16
        col = ROPES[(i - 1) % len(ROPES)]
        for x in range(x0 + 2, x1 - 2):
            k = (x - x0) % 8
            im.p(x, y - 1, C(col, 3) if k < 4 else C('white', 3))
            im.p(x, y, C(col, 1) if k < 4 else C('white', 1))
            if (x + y) % 2:
                im.p(x, y + 1, C('deep', 2))
        for x in (x0 + 2, x1 - 3):
            im.p(x, y - 2, C('slate', 3)); im.p(x, y - 1, C('slate', 2))
    for i in range(3):                                        # steps down into the shallow end, in the corner by the wall
        for y in range(y0 + 7 + i * 3, y0 + 10 + i * 3):
            for x in range(x0 + 3, x0 + 13 - i * 3):
                im.p(x, y, tone('sea', 3.6 - i * 0.5 - (0.8 if y == y0 + 9 + i * 3 else 0), x, y))
    cx, cy = x1 - 30, y0 + hc * 8 - 6                         # the shade of the diving board and the tower on the deep end
    for y in range(cy, cy + 12):
        for x in range(cx - 4, x1):
            if (x + y) % 2 == 0 and (y - cy < 6 or x > x1 - 14):
                im.p(x, y, C('deep', 1))
    return im


def pool_block(n=0):
    """A starting block: a white pedestal with a raked top and its lane number."""
    im = Img(16, 14)
    for y in range(3, 13):
        for x in range(3, 13):
            top = y < 3 + 4 + (x - 3) // 4
            im.p(x, y, tone('white', (3.2 - (x - 3) * 0.05) if top else (2.2 - (y - 7) * 0.2 - (0.6 if x > 10 else 0)), x, y))
    for x in range(4, 12):
        im.p(x, 4 + (x - 3) // 4, C('sea', 2) if x % 2 else C('sea', 3))                 # the grip tape
    im.p(7, 10, C('dark', 1)); im.p(8, 10, C('dark', 1)); im.p(8, 9, C('dark', 1)); im.p(8, 11, C('dark', 1))
    im.outline()
    return im


def pool_ladder():
    """Steel hand rails arching from the coping down into the water."""
    im = Img(16, 18)
    for x_ in (4, 11):
        for y in range(4, 17):
            im.p(x_, y, C('white', 3)); im.p(x_ + 1, y, C('white', 0))
        im.p(x_, 3, C('white', 3)); im.p(x_ + 1, 3, C('white', 2)); im.p(x_, 2, C('white', 2)); im.p(x_ + 1, 2, C('white', 3))
    for y in (8, 12, 15):
        for x in range(5, 12):
            im.p(x, y, C('white', 2 if y < 13 else 1))
    im.outline()
    return im


def pool_guard():
    """The lifeguard's high chair: white timber legs with rungs, the seat high up, a red back with a white cross, a sunshade,
    a rescue can hanging from the arm."""
    im = Img(32, 58)
    for y in range(22, 57):                                   # splayed legs
        k = (y - 22) * 0.12
        for xl in (int(9 - k), int(21 + k)):
            im.p(xl, y, C('white', 3)); im.p(xl + 1, y, C('white', 2)); im.p(xl + 2, y, C('white', 0))
    for i, y in enumerate((30, 37, 44, 51)):                  # rungs
        k = (y - 22) * 0.12
        for x in range(int(9 - k) + 2, int(21 + k) + 1):
            im.p(x, y, C('white', 3)); im.p(x, y + 1, C('white', 1))
    for x in range(6, 26):                                    # seat board and foot rest
        im.p(x, 21, C('white', 3)); im.p(x, 22, C('white', 2)); im.p(x, 23, C('white', 0))
    for y in range(9, 21):                                    # the back: red, a white cross
        for x in range(9, 23):
            cross = (14 <= x <= 17 and 11 <= y <= 18) or (11 <= x <= 20 and 13 <= y <= 16)
            im.p(x, y, C('white', 3) if cross else tone('red', 2.7 - (x - 9) * 0.07 - (y - 9) * 0.04, x, y))
    for y in range(14, 22):                                   # arm rests
        im.p(6, y, C('white', 3)); im.p(7, y, C('white', 1)); im.p(24, y, C('white', 2)); im.p(25, y, C('white', 0))
    for x in range(2, 30):                                    # the sunshade
        k = abs(x - 15.5)
        for j in range(3 + (0 if k > 9 else 1)):
            y = int(2 + k * 0.16) + j
            im.p(x, y, tone('red' if (x // 4) % 2 else 'white', 2.8 - j * 0.6 - (0.3 if x > 16 else 0), x, y))
    for y in range(6, 10):
        im.p(15, y, C('white', 2)); im.p(16, y, C('white', 0))
    for y in range(23, 30):                                   # the rescue can
        for x in range(26, 30):
            im.p(x, y, tone('orange', 2.8 - (x - 26) * 0.5, x, y))
    im.p(27, 22, C('white', 2)); im.p(28, 22, C('white', 2))
    im.outline()
    return im


def pool_tower():
    """The diving tower at the deep end: a concrete mast with a ladder, a five-metre platform and a three-metre one with
    railings, a springboard low over the water. The boards reach west (left) over the basin; the foot is the mast."""
    PAD = 46                                                  # the boards stick out this far to the left of the foot (two cells)
    im = Img(PAD * 2 + 32, 92)
    fx = PAD                                                  # left edge of the foot
    for y in range(8, 90):                                    # the mast
        for x in range(fx + 8, fx + 22):
            v = 2.7 - (x - fx - 8) * 0.12 - (0.5 if y % 14 == 13 else 0)
            im.p(x, y, tone('white', v, x, y))
    for y in range(12, 90):                                   # ladder on its face
        im.p(fx + 23, y, C('slate', 3)); im.p(fx + 28, y, C('slate', 2))
        if y % 4 == 0:
            for x in range(fx + 24, fx + 28):
                im.p(x, y, C('slate', 3))
    for (py, reach, rail) in ((10, 38, True), (38, 30, True)):       # the platforms
        for x in range(fx + 22 - reach - 8, fx + 26):
            for j in range(5):
                im.p(x, py + j, tone('white', 3.0 - j * 0.55 - (0.4 if x > fx + 14 else 0), x, py + j))
            if (x % 2) == 0:
                im.p(x, py + 5, C('slate', 1))
        if rail:
            for x in range(fx + 22 - reach - 2, fx + 26):
                im.p(x, py - 8, C('slate', 3))
                im.p(x, py - 4, C('slate', 2) if x % 2 else None)
                if x % 6 == 0:
                    for y in range(py - 8, py):
                        im.p(x, y, C('slate', 3))
        for x in range(fx + 22 - reach - 8, fx + 22 - reach - 2):   # the lip one jumps from: blue grip
            im.p(x, py, C('sea', 2)); im.p(x, py + 1, C('sea', 1))
    for x in range(fx - PAD + 4, fx + 10):                    # the springboard, on its stand
        im.p(x, 70, C('sea', 3)); im.p(x, 71, C('sea', 2) if x % 3 else C('white', 3)); im.p(x, 72, C('sea', 0))
    for y in range(73, 90):
        for x in range(fx + 1, fx + 5):
            im.p(x, y, tone('white', 2.4 - (x - fx - 1) * 0.4, x, y))
        if y % 4 == 0:
            for x in range(fx - 6, fx + 1):
                im.p(x, y, C('slate', 3))
    for y in range(72, 90):
        im.p(fx - 7, y, C('slate', 3))
    for x in range(fx + 4, fx + 30):                          # the plinth
        for y in range(86, 91):
            im.p(x, y, tone('cobble', 2.6 - (y - 86) * 0.4 - (0.5 if x > fx + 24 else 0), x, y))
    im.outline()
    return im


def pool_shower():
    """A shower post on the deck: a steel pipe, the rose at the top, a push button, a wet grating at its foot."""
    im = Img(16, 40)
    for y in range(4, 37):
        im.p(7, y, C('white', 3)); im.p(8, y, C('white', 1))
    for x in range(8, 14):
        im.p(x, 3, C('white', 3)); im.p(x, 4, C('white', 1))
    for x in range(11, 16):
        im.p(x, 5, C('slate', 3)); im.p(x, 6, C('slate', 1))
    for y in range(8, 30, 3):                                 # water coming down
        im.p(12 + (y % 2), y, C('foam', 2)); im.p(14 - (y % 2), y + 1, C('sea', 3))
    im.p(6, 20, C('red', 3)); im.p(6, 21, C('red', 1))
    for y in range(35, 39):
        for x in range(3, 15):
            im.p(x, y, C('slate', 2) if (x + y) % 2 else C('sea', 1))
    im.outline()
    return im


def pool_ring():
    """A life ring on its post, a coil of line under it."""
    im = Img(16, 30)
    for y in range(12, 29):
        im.p(7, y, C('white', 3)); im.p(8, y, C('white', 1))
    for dy in range(-6, 7):
        for dx in range(-6, 7):
            d = dx * dx + dy * dy
            if 7 <= d <= 38:
                seg = (dx > 0) != (dy > 0)
                im.p(8 + dx, 8 + dy, tone('red' if seg else 'white', 2.8 - dx * 0.12 + (-dy) * 0.08 - (0.6 if d > 30 else 0), dx, dy))
    for x in range(5, 12):
        im.p(x, 18 + (x % 2), C('sand', 3)); im.p(x, 20 - (x % 2), C('sand', 1))
    im.outline()
    return im


def pool_flag(col):
    """A flag pole with a pennant snapping in the wind."""
    im = Img(22, 48)
    for y in range(3, 47):
        im.p(4, y, C('white', 3)); im.p(5, y, C('white', 1))
    im.p(4, 2, C('gold', 3)); im.p(5, 2, C('gold', 1)); im.p(4, 1, C('gold', 3))
    for x in range(6, 20):
        wv = int(round(1.4 * math.sin((x - 6) * 0.7)))
        hh = max(1, 9 - (x - 6) // 2)
        for j in range(hh):
            im.p(x, 5 + wv + j + (9 - hh) // 2, tone(col, 2.9 - j * 0.25 - (0.7 if (x - 6) % 5 == 4 else 0), x, j))
    for y in range(44, 47):
        for x in range(2, 8):
            im.p(x, y, C('cobble', 2 if y < 46 else 0))
    im.outline()
    return im


def swim_ring():
    im = Img(16, 13)
    for dy in range(-5, 6):
        for dx in range(-7, 8):
            d = (dx / 7.0) ** 2 + (dy / 5.0) ** 2
            if 0.22 <= d <= 1.0:
                seg = int((math.atan2(dy, dx) + math.pi) / (math.pi / 4)) % 2
                im.p(8 + dx, 6 + dy, tone('orange' if seg else 'white', 2.9 - dx * 0.08 + (-dy) * 0.18 - (0.7 if d > 0.82 else 0), dx, dy))
    im.outline()
    return im


def beach_ball():
    im = Img(13, 13)
    cols = ('red', 'white', 'yellow', 'white', 'blue', 'white')
    for dy in range(-5, 6):
        for dx in range(-5, 6):
            d = dx * dx + dy * dy
            if d <= 27:
                seg = int((math.atan2(dy - 1, dx + 1) + math.pi) / (math.pi / 3)) % 6
                im.p(6 + dx, 6 + dy, tone(cols[seg], 2.9 - (dx + dy) * 0.12 - (0.6 if d > 20 else 0), dx, dy))
    im.p(5, 5, C('white', 3))
    im.outline()
    return im


def pool_bag():
    """A beach bag with a rolled towel sticking out, flip-flops beside it."""
    im = Img(18, 15)
    for y in range(5, 14):
        for x in range(2, 13):
            im.p(x, y, tone('teal' if (y - 5) % 4 < 2 else 'white', 2.8 - (x - 2) * 0.1 - (y - 5) * 0.05, x, y))
    for x in range(4, 11):
        im.p(x, 3, C('plank', 3)) if x in (4, 10) else None
        im.p(x, 2, C('plank', 3)) if 4 < x < 10 else None
    for x in range(6, 12):
        im.p(x, 4, C('yellow', 3)); im.p(x, 5, C('yellow', 1))
    for (x0, y0) in ((14, 9), (15, 12)):
        im.p(x0, y0, C('pink', 3)); im.p(x0 + 1, y0, C('pink', 2)); im.p(x0, y0 + 1, C('pink', 1)); im.p(x0 + 1, y0 + 1, C('pink', 2))
    im.outline()
    return im


def wet_steps():
    """Wet footprints on the deck (flat): pairs of darker prints leading away from the water."""
    im = Img(16, 32)
    for i in range(5):
        y = 2 + i * 6
        x = 4 if i % 2 else 9
        for (dx, dy) in ((0, 0), (1, 0), (0, 1), (1, 1), (0, 2), (1, 3), (0, 3)):
            if (dx + dy + i) % 4 != 3:
                im.p(x + dx, y + dy, C('plaza', 1) if (dx + dy) % 2 == 0 else C('cobble', 2))
    return im


# ───────────────────────── the lawn round the arena ─────────────────────────
def lawn(kind):
    """Flat decals laid on plain grass, mostly holes so the ground's own texture shows through: 'a' and 'b' are the light
    and the dark stripe a mower leaves (they alternate in bands), 'shade' the shade of something tall in dither, 'tuft'
    a few tufts the mower missed."""
    im = Img(16, 16)
    for y in range(16):
        for x in range(16):
            if kind == 'a':
                if (x + y) % 2 == 0 and (x - y) % 4 == 0:
                    im.p(x, y, C('grass', 3))
                elif (x * 7 + y * 3) % 23 == 0:
                    im.p(x, y, C('palm', 3))
            elif kind == 'b':
                if (x + y) % 2 == 0 and (x - y) % 4 == 2:
                    im.p(x, y, C('grass', 1))
                elif (x * 5 + y * 11) % 29 == 0:
                    im.p(x, y, C('grass', 0))
            elif kind == 'shade':
                if (x + y) % 2 == 0:
                    im.p(x, y, C('jungle', 1) if (x // 2 + y // 2) % 2 else C('grass', 0))
    if kind == 'tuft':
        for (bx, by) in ((3, 5), (10, 3), (7, 11), (13, 12)):
            for (dx, dy, t) in ((0, 0, 3), (1, -1, 3), (2, 0, 2), (-1, 1, 1), (1, 1, 0), (3, 1, 1), (2, -2, 3)):
                im.p(bx + dx, by + dy, C('grass', t))
    return im


def sprites():
    """[(name, Img, foot, flat)]"""
    out = [('ter_wall', ter_wall(), (1, 2), False), ('ter_pier', ter_pier(), (1, 2), False), ('ter_stairs', ter_stairs(), (0, 0), True),
           ('ter_board', ter_board(), (2, 1), False), ('ter_seats', ter_seats(), (2, 2), False),
           ('duel_slab_a', duel_slab('a'), (3, 2), False), ('duel_slab_b', duel_slab('b'), (4, 2), False), ('duel_slab_c', duel_slab('c'), (2, 2), False)]
    for c in AWN:
        out.append(('duel_slab_a_aw_' + c, duel_slab('a', c), (3, 2), False))
        out.append(('duel_slab_b_aw_' + c, duel_slab('b', c), (4, 2), False))
    out += [('pool_basin', pool_basin(), (0, 0), True), ('pool_block', pool_block(), (1, 1), False), ('pool_ladder', pool_ladder(), (1, 1), False),
            ('pool_guard', pool_guard(), (2, 1), False), ('pool_tower', pool_tower(), (2, 2), False), ('pool_shower', pool_shower(), (1, 1), False),
            ('pool_ring', pool_ring(), (1, 1), False), ('swim_ring', swim_ring(), (0, 0), True), ('beach_ball', beach_ball(), (0, 0), True),
            ('pool_bag', pool_bag(), (0, 0), True), ('wet_steps', wet_steps(), (0, 0), True)]
    for c in FLAGS:
        out.append(('pool_flag_' + c, pool_flag(c), (1, 1), False))
    out += [('lawn_a', lawn('a'), (0, 0), True), ('lawn_b', lawn('b'), (0, 0), True), ('lawn_shade', lawn('shade'), (0, 0), True), ('lawn_tuft', lawn('tuft'), (0, 0), True)]
    return out


def register(reg0):
    for name, im, foot, flat in sprites():
        assert name in NAMES, name
        reg0(name, im, foot, flat=flat)


if __name__ == '__main__':                                    # contact sheet:  python3 w8_campus.py out.png [scale]
    import sys
    from PIL import Image
    S = sprites()
    sc = int(sys.argv[2]) if len(sys.argv) > 2 else 3
    rows, x, y, rh, W = [], 4, 4, 0, 430
    pos = []
    for name, im, foot, flat in S:
        if x + im.w + 4 > W:
            x, y, rh = 4, y + rh + 6, 0
        pos.append((im, x, y)); x += im.w + 6; rh = max(rh, im.h)
    out = Image.new('RGBA', (W, y + rh + 4), (214, 204, 182, 255))
    for im, x, y in pos:
        out.alpha_composite(im.im, (x, y))
    out.resize((out.width * sc, out.height * sc), Image.NEAREST).save(sys.argv[1])
    print(len(S), 'sprites', sorted(NAMES - set(s[0] for s in S)))
