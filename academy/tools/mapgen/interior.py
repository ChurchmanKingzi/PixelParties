# -*- coding: utf-8 -*-
"""Interiors: furniture sprites and one room per enterable building.

Furniture is drawn like everything else (shared ramps, light from the top left, 2x2 dither, outline): each piece shows
its top surface and its front face, so a room reads as seen from above and in front."""
import math
from pal import T, RAMP, tone, vnoise, Img, OUTLINE
import objects as O

_h, _s = vnoise(63)
box, blob, line = O.box, O.blob, O.line


def slab(im, x, y, w, top, front, ramp, tt=2.9, ft=1.7, tex=None):
    """A block seen from above and in front: lit top surface, darker front face."""
    for yy in range(top):
        for xx in range(w):
            im.p(x + xx, y + yy, tone(ramp, tt - (0.6 if xx > w - 3 else 0) + (tex(xx, yy) if tex else 0), x + xx, y + yy))
    for yy in range(front):
        for xx in range(w):
            im.p(x + xx, y + top + yy, tone(ramp, ft - (0.6 if xx > w - 3 else 0) + (0.5 if xx < 2 else 0) - (0.5 if yy == 0 else 0), x + xx, y + top + yy))


def table(w=32, ramp='plank'):
    im = Img(w, 24)
    slab(im, 1, 2, w - 2, 11, 4, ramp, tex=lambda x, y: -0.5 if y % 4 == 0 else 0)
    for x in (2, w - 5):
        box(im, x, 17, 3, 6, 'wood', 1.4)
    im.outline()
    return im


def cards_on(im, x, y):
    for i in range(3):
        box(im, x + i * 5, y, 4, 5, 'white', 2.8)
        im.p(x + i * 5 + 1, y + 2, RAMP[('red', 'blue', 'teal')[i]][2])


def duel_desk():
    im = table(36, 'plank')
    box(im, 4, 4, 28, 7, 'teal', 2.2)
    cards_on(im, 7, 5)
    return im


def chair(ramp='plank'):
    im = Img(12, 18)
    box(im, 2, 1, 8, 8, ramp, 2.4, tex=lambda x, y: -0.6 if x % 3 == 0 else 0)
    slab(im, 1, 9, 10, 4, 2, ramp)
    for x in (2, 8):
        box(im, x, 15, 2, 3, 'wood', 1.2)
    im.outline()
    return im


def desk(pc=False):
    im = Img(34, 30)
    slab(im, 1, 8, 32, 10, 9, 'wood', tt=3.0, ft=1.8)
    box(im, 3, 20, 10, 5, 'wood', 1.0)
    im.p(8, 22, RAMP['gold'][3])
    if pc:
        box(im, 11, 0, 14, 10, 'slate', 1.4)
        box(im, 13, 2, 10, 6, 'glass', 2.6)
        box(im, 16, 10, 4, 2, 'slate', 1.0)
        box(im, 9, 13, 14, 3, 'white', 2.4)
    else:
        box(im, 5, 10, 8, 5, 'white', 2.8)
        box(im, 20, 9, 6, 7, 'red', 2.2)
        im.p(28, 12, RAMP['gold'][3])
    im.outline()
    return im


def bookshelf(ramp='wood', goods=False):
    im = Img(34, 46)
    box(im, 1, 5, 32, 40, ramp, 1.4)
    slab(im, 0, 1, 34, 4, 1, ramp)
    cols = ('red', 'blue', 'teal', 'gold', 'purple', 'cream', 'orange', 'leaf')
    for r in range(4):
        y0 = 8 + r * 9
        for x in range(3, 31):
            if goods:
                k = (x - 3) // 4
                c = RAMP[cols[(k + r * 3) % 8]][2 if (x - 3) % 4 < 3 else 0]
                hgt = 5 + (k + r) % 3
            else:
                k = (x - 3) // 2
                c = RAMP[cols[int(_h(k, r) * 8)]][2 if (x - 3) % 2 == 0 else 1]
                hgt = 5 + int(_h(k + 5, r) * 3)
            for yy in range(7 - hgt, 7):
                im.p(x, y0 + yy, c)
        for x in range(2, 32):
            im.p(x, y0 + 7, RAMP[ramp][3])
    im.outline()
    return im


def bed(col='blue'):
    im = Img(22, 40)
    slab(im, 1, 1, 20, 4, 4, 'wood')                     # head board
    for y in range(9, 34):
        for x in range(2, 20):
            t = 2.6 - (0.5 if x > 16 else 0) - (0.4 if (y - 9) % 7 == 6 else 0)
            im.p(x, y, tone(col if y > 16 else 'white', t, x, y))
    blob(im, 10.5, 12.5, 6, 3, 'white', 2.2, 3.0)
    slab(im, 1, 34, 20, 2, 3, 'wood')
    im.outline()
    return im


def counter(w=48, ramp='plank', till=True):
    im = Img(w, 30)
    slab(im, 1, 6, w - 2, 9, 13, ramp, tex=lambda x, y: -0.4 if x % 12 == 0 else 0)
    if till:
        box(im, w - 16, 0, 10, 8, 'slate', 2.2)
        box(im, w - 14, 2, 6, 3, 'glass', 2.8)
    for i in range((w - 22) // 8):
        blob(im, 6 + i * 8, 9, 2.5, 2.5, ('orange', 'white', 'red', 'teal')[i % 4], 1.4, 3.0)
    im.outline()
    return im


def display():
    im = Img(34, 28)
    slab(im, 1, 4, 32, 10, 12, 'wood')
    for y in range(5, 13):
        for x in range(3, 31):
            im.p(x, y, tone('glass', 1.6 + (1.2 if (x + y) % 9 < 3 else 0), x, y))
    cards_on(im, 6, 6)
    cards_on(im, 19, 7)
    im.outline()
    return im


def rug(col='red', w=64, h=40):
    im = Img(w, h)
    for y in range(h):
        for x in range(w):
            edge = min(x, y, w - 1 - x, h - 1 - y)
            if edge < 2:
                c = RAMP['gold'][2 if (x + y) % 3 else 1]
            elif edge < 4:
                c = RAMP[col][0]
            else:
                c = tone(col, 1.8 + (0.8 if ((x - w // 2) // 6 + (y - h // 2) // 6) % 2 == 0 and abs(x - w / 2) + abs(y - h / 2) * 1.6 < w * 0.3 else 0), x, y)
            im.p(x, y, c)
    return im


def painting(k=0):
    im = Img(16, 14)
    box(im, 0, 0, 16, 14, 'gold', 2.2)
    for y in range(2, 12):
        for x in range(2, 14):
            c = tone('glass', 2.4, x, y) if y < 7 else tone(('leaf', 'sea', 'sand', 'purple')[k % 4], 2.0, x, y)
            if k % 2 and abs(x - 8) < (y - 3) and y < 8:
                c = RAMP['rock'][2]
            im.p(x, y, c)
    return im


def blackboard():
    im = Img(52, 24)
    box(im, 0, 0, 52, 22, 'wood', 2.2)
    for y in range(2, 19):
        for x in range(2, 50):
            im.p(x, y, tone('pine', 1.2, x, y))
    for i in range(4):
        line(im, 5, 5 + i * 3, 20 + int(_h(i, 1) * 10), 5 + i * 3, RAMP['white'][3])
    line(im, 30, 14, 38, 6, RAMP['white'][3])
    line(im, 38, 6, 46, 12, RAMP['white'][3])
    box(im, 4, 22, 44, 2, 'plank', 2.8)
    return im


def stove():
    im = Img(22, 34)
    box(im, 9, 0, 4, 12, 'slate', 1.6)
    slab(im, 1, 10, 20, 8, 14, 'slate', tt=2.4, ft=1.2)
    blob(im, 7, 13.5, 3, 2, 'dark', 0.5, 2.0)
    blob(im, 15, 13.5, 3, 2, 'lava', 1.0, 3.0)
    box(im, 6, 22, 10, 7, 'lava', 2.2)
    for x in range(6, 16, 2):
        for y in range(22, 29):
            im.p(x, y, RAMP['dark'][1])
    im.outline()
    return im


def kitchen():
    im = Img(50, 32)
    slab(im, 1, 8, 48, 9, 14, 'white', tt=3.0, ft=2.0)
    box(im, 6, 9, 14, 6, 'slate', 2.6)                  # sink
    box(im, 8, 10, 10, 4, 'sea', 2.4)
    box(im, 12, 4, 2, 6, 'slate', 3.0)
    for i in range(3):
        blob(im, 28 + i * 7, 11, 2.5, 2.5, ('red', 'leaf', 'orange')[i], 1.4, 3.0)
    for x in (13, 25, 37):
        for y in range(19, 30):
            im.p(x, y, RAMP['white'][1])
    im.outline()
    return im


def cupboard():
    im = Img(22, 40)
    slab(im, 1, 1, 20, 4, 34, 'wood', ft=1.9)
    for y in range(7, 38):
        im.p(10, y, RAMP['wood'][0])
        im.p(11, y, RAMP['wood'][3])
    im.p(8, 22, RAMP['gold'][3])
    im.p(13, 22, RAMP['gold'][3])
    im.outline()
    return im


def lockers():
    im = Img(34, 42)
    slab(im, 1, 1, 32, 4, 36, 'blue', ft=2.0)
    for i in range(1, 4):
        for y in range(6, 40):
            im.p(1 + i * 8, y, RAMP['blue'][0])
    for i in range(4):
        for k in range(3):
            line(im, 3 + i * 8, 9 + k * 2, 7 + i * 8, 9 + k * 2, RAMP['blue'][0])
        im.p(7 + i * 8, 24, RAMP['white'][3])
    im.outline()
    return im


def barshelf():
    im = Img(50, 44)
    box(im, 1, 4, 48, 39, 'wood', 1.3)
    slab(im, 0, 0, 50, 4, 1, 'wood')
    for r in range(3):
        y0 = 8 + r * 12
        for i in range(11):
            col = ('teal', 'gold', 'red', 'leaf', 'glass', 'orange')[(i + r * 2) % 6]
            box(im, 4 + i * 4, y0 + 2, 3, 7, col, 2.4)
            im.p(5 + i * 4, y0, RAMP[col][3])
            im.p(5 + i * 4, y0 + 1, RAMP[col][2])
        for x in range(2, 48):
            im.p(x, y0 + 9, RAMP['wood'][3])
    im.outline()
    return im


def stool():
    im = Img(10, 14)
    blob(im, 4.5, 4, 4, 2.5, 'red', 1.6, 3.0)
    box(im, 4, 6, 2, 7, 'slate', 1.8)
    box(im, 2, 12, 6, 1, 'slate', 1.2)
    im.outline()
    return im


def cabinet(col='purple'):
    im = Img(18, 38)
    slab(im, 1, 1, 16, 3, 33, col, ft=1.8)
    for y in range(6, 17):
        for x in range(3, 15):
            im.p(x, y, RAMP[('pink', 'teal', 'yellow', 'dark')[int(_h(x // 2, y // 2 + len(col)) * 4)]][3 if (x + y) % 2 else 2])
    box(im, 2, 19, 14, 4, col, 2.8)
    im.p(5, 20, RAMP['red'][3])
    im.p(9, 20, RAMP['yellow'][3])
    box(im, 6, 27, 6, 2, 'dark', 1.0)
    im.outline()
    return im


def hbed():
    im = bed('white')
    for y in range(18, 33):
        for x in range(2, 20):
            im.p(x, y, tone('teal', 2.6 - (0.5 if x > 16 else 0) - (0.4 if y % 7 == 6 else 0), x, y))
    return im


def sofa(col='red'):
    im = Img(42, 26)
    slab(im, 1, 1, 40, 6, 6, col, tt=2.8, ft=2.0)        # back rest
    slab(im, 1, 11, 40, 7, 5, col, tt=2.5, ft=1.3)
    for x in (1, 36):
        slab(im, x, 8, 5, 5, 10, col, tt=3.0, ft=1.6)
    im.p(20, 12, RAMP[col][0])
    im.p(21, 12, RAMP[col][0])
    im.outline()
    return im


def workbench():
    im = Img(44, 30)
    slab(im, 1, 6, 42, 10, 5, 'plank', tex=lambda x, y: -0.5 if x % 9 == 0 else 0)
    for x in (2, 38):
        box(im, x, 21, 4, 8, 'wood', 1.3)
    box(im, 5, 23, 32, 2, 'wood', 1.8)
    box(im, 6, 8, 8, 4, 'slate', 2.6)                    # vice, tools, a half-made card
    line(im, 18, 9, 26, 13, RAMP['slate'][3])
    box(im, 29, 8, 6, 7, 'white', 2.8)
    box(im, 20, 2, 3, 5, 'red', 2.2)
    im.outline()
    return im


def weights():
    im = Img(30, 20)
    box(im, 2, 10, 26, 2, 'slate', 2.8)
    for x in (4, 22):
        for k in range(2):
            blob(im, x + k * 4, 11, 2, 6, 'dark', 1.0, 3.0)
    for x in (9, 20):
        box(im, x, 4, 2, 15, 'slate', 1.8)
    im.outline()
    return im


def mat(col='blue'):
    im = Img(32, 22)
    for y in range(22):
        for x in range(32):
            e = min(x, y, 31 - x, 21 - y)
            im.p(x, y, tone(col, 2.4 if e > 1 else 1.0, x, y) if (x // 8 + y // 11) % 2 == 0 or e <= 1 else tone(col, 2.0, x, y))
    return im


def stage(w=112):
    im = Img(w, 40)
    slab(im, 0, 0, w, 30, 9, 'plank', tt=2.6, ft=1.2, tex=lambda x, y: -0.5 if y % 5 == 0 else 0)
    for x in range(w):
        im.p(x, 29, RAMP['gold'][3])
    return im


def curtain(w=112):
    im = Img(w, 34)
    for y in range(34):
        for x in range(w):
            fold = math.sin(x / 2.6)
            im.p(x, y, tone('red', 1.8 + fold * 1.0 - (0.8 if y < 3 else 0), x, y))
    for x in range(w):
        im.p(x, 0, RAMP['gold'][3])
        im.p(x, 32, RAMP['gold'][2] if (x // 2) % 2 else RAMP['red'][0])
    return im


def telescope():
    im = Img(34, 44)
    line(im, 16, 26, 8, 42, RAMP['wood'][2])
    line(im, 16, 26, 24, 42, RAMP['wood'][1])
    line(im, 16, 26, 16, 42, RAMP['wood'][2])
    for k in range(30):
        u = k / 29.0
        x, y = int(4 + u * 26), int(28 - u * 22)
        for r in range(-2, 3 + int(u * 2)):
            im.p(x, y + r, tone('gold', 3.0 - (r + 2) * 0.45, x, y + r))
    blob(im, 30, 5, 3, 4, 'glass', 1.0, 3.0)
    im.outline()
    return im


def bigplant():
    im = Img(18, 32)
    box(im, 5, 23, 8, 8, 'tile', 2.0)
    box(im, 4, 22, 10, 2, 'tile', 2.8)
    for i, (dx, dy) in enumerate(((-6, -6), (-4, -14), (0, -18), (4, -14), (6, -6), (-2, -9), (2, -9))):
        for s_ in range(10):
            u = s_ / 9.0
            x, y = int(9 + dx * u), int(22 + dy * u + 3 * u * u)
            im.p(x, y, tone('palm', 3.0 - u * 1.2, x, y))
            im.p(x + 1, y, tone('palm', 1.6, x, y))
    im.outline()
    return im


def mailboxes():
    im = Img(50, 34)
    slab(im, 1, 1, 48, 3, 28, 'gold', ft=1.9)
    for r in range(3):
        for c in range(6):
            x, y = 3 + c * 8, 6 + r * 9
            box(im, x, y, 6, 7, 'gold', 2.4)
            im.p(x + 3, y + 3, RAMP['dark'][0])
            if (r + c) % 4 == 0:
                box(im, x + 1, y + 1, 4, 2, 'white', 2.8)
    im.outline()
    return im


def stairs_up():
    im = Img(34, 36)
    for i in range(8):
        slab(im, 1, 2 + i * 4, 32, 3, 1, 'plank', tt=3.0 - i * 0.12, ft=1.2)
    for x in (0, 33):
        for y in range(0, 36):
            im.p(x, y, RAMP['wood'][1])
    im.outline()
    return im


def lectern():
    im = Img(16, 24)
    slab(im, 1, 3, 14, 6, 14, 'wood', tt=3.0, ft=1.8)
    box(im, 4, 4, 8, 4, 'white', 2.8)
    im.outline()
    return im


def fireplace():
    im = Img(36, 40)
    box(im, 1, 4, 34, 35, 'cobble', 2.0, tex=lambda x, y: -0.8 if (y % 6 == 0 or (x + (y // 6) * 5) % 10 == 0) else 0)
    slab(im, 0, 0, 36, 4, 2, 'wood')
    for y in range(18, 38):
        for x in range(8, 28):
            im.p(x, y, RAMP['dark'][0])
    for y in range(24, 38):
        hw = int((y - 24) * 0.6) + 1
        for x in range(18 - hw, 18 + hw):
            im.p(x, y, tone('lava', 3.2 - abs(x - 18) / max(1, hw) * 2.2, x, y))
    im.outline()
    return im


def gears():
    im = Img(40, 40)
    for cx, cy, r in ((14, 16, 12), (29, 28, 9), (30, 10, 6)):
        for a in range(0, 360, 4):
            for rr in range(int(r * 0.45), r + (2 if (a // 20) % 2 else 0)):
                x, y = cx + rr * math.cos(math.radians(a)), cy + rr * math.sin(math.radians(a))
                im.p(int(x), int(y), tone('gold', 2.6 - (x - cx + y - cy) / (r * 2.0), int(x), int(y)))
        blob(im, cx, cy, 2, 2, 'dark', 0.5, 1.5)
    im.outline()
    return im


def pew():
    im = Img(48, 18)
    slab(im, 1, 1, 46, 5, 4, 'wood', tt=2.8, ft=1.9)
    slab(im, 1, 10, 46, 4, 3, 'wood', tt=2.4, ft=1.3)
    im.outline()
    return im


def pillar_in():
    im = Img(16, 44)
    slab(im, 2, 0, 12, 5, 0, 'cobble')
    for y in range(5, 40):
        for x in range(3, 13):
            im.p(x, y, tone('cobble', 3.0 - (x - 3) * 0.26 - (0.4 if x % 3 == 0 else 0), x, y))
    slab(im, 1, 38, 14, 3, 3, 'cobble')
    im.outline()
    return im


def pool_tile_room():
    return None


FURN = {}


def build_furniture(reg):
    reg('i_table', table(), (2, 1))
    reg('i_duel', duel_desk(), (2, 1))
    reg('i_chair', chair(), (0, 0))
    reg('i_desk', desk(), (2, 1))
    reg('i_deskpc', desk(True), (2, 1))
    reg('i_books', bookshelf(), (2, 1))
    reg('i_goods', bookshelf('plank', True), (2, 1))
    for c in ('blue', 'red', 'teal'):
        reg('i_bed_' + c, bed(c), (1, 2))
        reg('i_sofa_' + c, sofa(c), (3, 1))
        reg('i_rug_' + c, rug(c), (0, 0), flat=True)
    reg('i_counter', counter(), (3, 1))
    reg('i_counter_long', counter(80), (5, 1))
    reg('i_display', display(), (2, 1))
    for k in range(4):
        reg('i_painting%d' % k, painting(k), (0, 0), flat=True)
    reg('i_board', blackboard(), (0, 0), flat=True)
    reg('i_stove', stove(), (1, 1))
    reg('i_kitchen', kitchen(), (3, 1))
    reg('i_cupboard', cupboard(), (1, 1))
    reg('i_lockers', lockers(), (2, 1))
    reg('i_barshelf', barshelf(), (3, 1))
    reg('i_stool', stool(), (0, 0))
    for c in ('purple', 'teal', 'red'):
        reg('i_cab_' + c, cabinet(c), (1, 1))
    reg('i_hbed', hbed(), (1, 2))
    reg('i_workbench', workbench(), (3, 1))
    reg('i_weights', weights(), (2, 1))
    reg('i_mat', mat(), (0, 0), flat=True)
    reg('i_stage', stage(), (7, 2))
    reg('i_curtain', curtain(), (0, 0), flat=True)
    reg('i_telescope', telescope(), (2, 1))
    reg('i_plant', bigplant(), (1, 1))
    reg('i_mail', mailboxes(), (3, 1))
    reg('i_stairs', stairs_up(), (2, 2))
    reg('i_lectern', lectern(), (1, 1))
    reg('i_fire', fireplace(), (2, 1))
    reg('i_gears', gears(), (2, 1))
    reg('i_pew', pew(), (3, 1))
    reg('i_pillar', pillar_in(), (1, 1))


# ───────────────────────────── rooms ─────────────────────────────
# kind -> (width, height, wall material, floor tile)
KINDS = {
    'library': (30, 18, 'wood', 'f_wood'), 'hall': (28, 18, 'plaster', 'f_wood'), 'class': (24, 16, 'plaster', 'f_wood'), 'lab': (24, 16, 'white', 'f_check'),
    'studio': (22, 14, 'stone', 'f_carpet_blue'), 'dining': (28, 18, 'plaster', 'f_check'), 'lounge': (24, 16, 'plaster', 'f_wood'), 'council': (24, 16, 'wood', 'f_carpet_blue'),
    'offices': (26, 16, 'plaster', 'f_wood'), 'office': (20, 14, 'wood', 'f_carpet_red'), 'workshop': (24, 16, 'wood', 'f_wood'), 'clinic': (26, 16, 'white', 'f_check'),
    'gym': (28, 18, 'wood', 'f_wood'), 'baths': (24, 16, 'white', 'f_check'), 'shop': (20, 14, 'plaster', 'f_wood'), 'theatre': (28, 20, 'brick', 'f_carpet_red'),
    'dorm': (26, 16, 'stone', 'f_carpet_blue'), 'manor': (24, 16, 'stone', 'f_wood'), 'kitchen': (20, 14, 'wood', 'f_wood'), 'cafe': (22, 14, 'plaster', 'f_check'),
    'bar': (22, 14, 'wood', 'f_wood'), 'arcade': (24, 14, 'brick', 'f_carpet_green'), 'storage': (20, 14, 'wood', 'f_stone'), 'inn': (26, 16, 'plaster', 'f_wood'),
    'bungalow': (14, 11, 'wood', 'f_wood'), 'towerroom': (14, 14, 'stone', 'f_stone'), 'lobby': (28, 18, 'white', 'f_check'), 'arena': (44, 30, 'stone', 'f_stone'),
    'duelroom': (18, 14, 'white', 'f_check'), 'observatory': (20, 16, 'stone', 'f_stone'), 'greenhouse': (26, 14, 'white', 'f_stone'), 'works': (32, 18, 'brick', 'f_stone'),
    'vault': (24, 18, 'stone', 'f_stone'), 'cave': (24, 16, 'rockw', 'f_cave'),
}
KIND_OF = {
    'b_library': 'library', 'b_lecture': 'hall', 'b_class': 'class', 'b_design': 'lab', 'b_studio': 'studio', 'b_cafeteria': 'dining', 'b_lounge': 'lounge', 'b_council': 'council',
    'b_faculty': 'offices', 'b_chancellor': 'office', 'b_workshop': 'workshop', 'b_infirmary': 'clinic', 'b_gym': 'gym', 'b_pool': 'baths', 'b_spa': 'baths', 'b_store': 'shop',
    'b_theatre': 'theatre', 'b_jobs': 'jobs', 'b_rare': 'dorm', 'b_umbra': 'manor', 'b_kitchen': 'kitchen', 'b_cardshop': 'shop', 'b_cafe': 'cafe', 'b_bar': 'bar', 'b_arcade': 'arcade',
    'b_boutique': 'shop', 'b_pawn': 'shop', 'b_fish': 'shop', 'b_boathouse': 'storage', 'b_inn': 'inn', 'b_shed': 'storage', 'clock_tower': 'towerroom', 'lighthouse': 'towerroom',
    'mast': 'towerroom', 'spectral': 'lobby', 'arena': 'arena', 'trial_dome': 'duelroom', 'observatory': 'observatory', 'greenhouse': 'greenhouse', 'works': 'works', 'ruin_gate': 'vault', 'cave': 'cave',
}
for _i in range(8):
    KIND_OF['bungalow%d' % _i] = 'bungalow'
# buildings of the wider island (w2_sprites.py)
KIND_OF.update({
    'church': 'church', 'chapel': 'chapel', 'townhall': 'townhall', 'windmill': 'mill', 'b_bakery': 'bakery', 'b_grocer': 'grocer', 'b_post': 'post', 'b_chandler': 'chandler',
    'b_tavern': 'tavern', 'b_guesthouse': 'guesthouse', 'b_school': 'school', 'b_customs': 'customs', 'b_harbormaster': 'harbormaster', 'b_warehouse': 'warehouse', 'b_warehouse2': 'warehouse',
    'b_shipwright': 'shipwright', 'b_smithy': 'smithy', 'b_smokehouse': 'smokehouse', 'b_farmhouse': 'home', 'b_barn': 'barn', 'b_hut': 'home', 'b_boatshed': 'boatshed',
    'b_lodge': 'home', 'b_planter': 'manor',
})
for _n in ('coral', 'mint', 'sun', 'sky', 'cream', 'lilac', 'peach', 'white'):
    KIND_OF['th_' + _n] = 'home'


def build_room(kind, SM, D, seed=0):
    w, h, mat, floor = KINDS[kind]
    hh, _ = vnoise(200 + seed)
    VOID = 14
    terr = [[VOID] * w for _ in range(h)]
    deco = [[0] * w for _ in range(h)]
    block = [[True] * w for _ in range(h)]
    objs = []
    fl = [D[floor + '0'], D[floor + '1']] if floor + '0' in D else [D[floor]]
    for y in range(h):
        for x in range(w):
            if y == 0 or x in (0, w - 1) or y == h - 1:
                deco[y][x] = D['w_cap']
            elif y == 1:
                deco[y][x] = D['w_window'] if mat in ('plaster', 'white') and x % 5 == 3 and kind not in ('theatre', 'arcade') else D['w_%s_top' % mat]
            elif y == 2:
                deco[y][x] = D['w_%s_base' % mat]
            else:
                deco[y][x] = fl[int(hh(x, y) * len(fl))]
                block[y][x] = False
    ex = w // 2
    for x in (ex - 1, ex):                                # the way out
        deco[h - 1][x] = D['f_mat']
        block[h - 1][x] = False

    def put(name, tx, ty, blockit=True):
        m = SM[name]
        objs.append((name, tx * 16 + (8 if m[4] % 2 or m[4] == 0 else 16), ty * 16 + 16))
        if blockit and m[4]:
            for yy in range(ty - m[5] + 1, ty + 1):
                for xx in range(tx - (m[4] - 1) // 2, tx - (m[4] - 1) // 2 + m[4]):
                    if 0 < xx < w - 1 and 2 < yy < h - 1 and not (yy >= h - 3 and abs(xx - ex) <= 1):
                        block[yy][xx] = True

    def wall(names, step=None):
        """Things that stand against or hang on the back wall, spread evenly."""
        n = len(names)
        for i, name in enumerate(names):
            x = int((i + 0.5) * (w - 2) / n) + 1
            if name:
                m = SM[name]
                put(name, x, 2 if m[6] else 3)

    def rows(name, x0, y0, nx, ny, sx, sy, chairs=False):
        for j in range(ny):
            for i in range(nx):
                x, y = x0 + i * sx, y0 + j * sy
                if 1 < x < w - 2 and 3 < y < h - 2 and not (y >= h - 4 and abs(x - ex) <= 2):
                    put(name, x, y)
                    if chairs:
                        put('i_chair', x, y + 1, blockit=False)
    P4 = ['i_painting0', 'i_painting1', 'i_painting2', 'i_painting3']
    cx = w // 2
    if kind == 'library':
        wall(['i_books'] * 9)
        rows('i_books', 4, 8, 2, 2, 3, 4)
        rows('i_books', w - 8, 8, 2, 2, 3, 4)
        rows('i_table', cx - 3, 8, 2, 2, 5, 4, chairs=True)
        put('i_rug_red', cx, h - 3, False)
        put('i_plant', 2, h - 3)
        put('i_plant', w - 3, h - 3)
        put('i_desk', cx + 6, h - 4)
    elif kind in ('hall', 'class'):
        wall(['i_painting0', 'i_board', 'i_board', 'i_painting1'] if kind == 'hall' else ['i_books', 'i_board', 'i_goods'])
        put('i_lectern', cx, 5)
        rows('i_pew' if kind == 'hall' else 'i_duel', 5, 8, (w - 6) // 6, (h - 10) // 2, 6, 2, chairs=kind == 'class')
    elif kind == 'lab':
        wall(['i_board', 'i_goods', 'i_board', 'i_books'])
        rows('i_deskpc', 4, 7, 4, 2, 5, 4, chairs=True)
        put('i_workbench', w - 5, h - 3)
        put('i_plant', 2, h - 3)
    elif kind == 'studio':
        wall(['i_cab_teal', 'i_deskpc', 'i_deskpc', 'i_cab_teal', 'i_lockers'])
        put('i_counter_long', cx, 9)
        put('i_stool', cx - 2, 10, False)
        put('i_stool', cx + 2, 10, False)
        put('i_rug_blue', cx, h - 2, False)
    elif kind in ('dining', 'cafe', 'inn', 'kitchen'):
        wall(['i_kitchen', 'i_stove', 'i_cupboard', 'i_goods'] if kind != 'inn' else ['i_fire', 'i_painting2', 'i_cupboard', 'i_stairs'])
        if kind != 'kitchen':
            put('i_counter_long', 5, 6)
        rows('i_table', 4 if kind == 'kitchen' else 5, 9, (w - 6) // 6, max(1, (h - 11) // 3), 6, 3, chairs=True)
        put('i_plant', w - 3, h - 3)
    elif kind == 'lounge':
        wall(['i_cab_purple', 'i_cab_teal', 'i_painting1', 'i_goods', 'i_cab_red'])
        put('i_rug_blue', cx, 10, False)
        put('i_sofa_red', cx - 5, 9)
        put('i_sofa_teal', cx + 5, 9)
        put('i_duel', cx, 9)
        rows('i_duel', 4, 12, 3, 1, 7, 1, chairs=True)
        put('i_plant', 2, 5)
    elif kind == 'council':
        wall(['i_painting0', 'i_painting1', 'i_books', 'i_painting2', 'i_painting3'])
        for i in range(-2, 3):
            put('i_table', cx + i * 2, 8)
            put('i_chair', cx + i * 2, 9, False)
        put('i_lectern', cx, 11)
        put('i_plant', 2, h - 3)
        put('i_plant', w - 3, h - 3)
    elif kind == 'offices':
        wall(['i_books', 'i_lockers', 'i_books', 'i_cupboard', 'i_books'])
        rows('i_desk', 4, 7, 4, 2, 6, 4, chairs=True)
        put('i_sofa_blue', w - 5, h - 3)
    elif kind == 'office':
        wall(['i_books', 'i_painting2', 'i_books'])
        put('i_rug_red', cx, 9, False)
        put('i_desk', cx, 6)
        put('i_chair', cx - 2, 8, False)
        put('i_chair', cx + 1, 8, False)
        put('i_plant', 2, h - 3)
        put('i_sofa_red', w - 5, h - 3)
    elif kind in ('workshop', 'storage', 'works'):
        wall(['i_workbench', 'i_goods', 'i_cupboard', 'i_workbench'] if kind != 'storage' else ['i_goods', 'i_cupboard', 'i_goods'])
        rows('i_workbench' if kind != 'storage' else 'crate', 4, 7, (w - 6) // 6, 2, 6, 4)
        for i in range(6):
            put(('crate', 'barrel', 'stack')[i % 3], 2 + i * ((w - 4) // 6), h - 3)
        if kind == 'storage':
            put('boat_blue', cx + 4, 8)
    elif kind == 'clinic':
        wall(['i_cupboard', 'i_goods', 'i_painting0', 'i_cupboard', 'i_lockers'])
        rows('i_hbed', 3, 7, (w - 4) // 4, 1, 4, 1)
        rows('i_hbed', 3, 12, (w - 4) // 4, 1, 4, 1)
        put('i_desk', w - 5, h - 3)
    elif kind == 'gym':
        wall(['i_lockers', 'i_lockers', 'i_painting1', 'i_lockers', 'i_lockers'])
        rows('i_weights', 4, 6, 3, 2, 4, 3)
        for j in range(3):
            for i in range(3):
                put('i_mat', w - 10 + i * 3, 7 + j * 3, False)
        put('i_duel', cx, h - 4)
    elif kind == 'baths':
        wall(['i_lockers', 'i_cupboard', 'i_lockers'])
        for y in range(6, h - 4):
            for x in range(4, w - 4):
                deco[y][x] = D['spring0']
                block[y][x] = True
        put('i_plant', 2, h - 3)
        put('i_plant', w - 3, h - 3)
        put('towel_red', 3, 5, False)
        put('towel_blue', w - 4, 5, False)
    elif kind == 'shop':
        wall(['i_goods', 'i_goods', 'i_goods', 'i_goods'])
        put('i_counter', 4, 6)
        rows('i_display', cx + 1, 7, 2, 2, 4, 3)
        put('i_goods', 3, h - 3)
        put('i_rug_teal', cx, h - 2, False)
    elif kind == 'theatre':
        put('i_curtain', cx, 2, False)
        put('i_stage', cx, 5)
        rows('i_pew', 5, 9, (w - 6) // 6, (h - 11) // 2, 6, 2)
    elif kind in ('dorm', 'lobby', 'manor'):
        wall(['i_mail', 'i_painting0', 'i_stairs', 'i_painting1', 'i_books'] if kind != 'manor' else ['i_fire', 'i_painting3', 'i_stairs', 'i_books'])
        put('i_rug_blue' if kind != 'manor' else 'i_rug_red', cx, 10, False)
        put('i_sofa_blue', cx - 6, 9)
        put('i_sofa_blue', cx + 6, 9)
        put('i_table', cx, 9)
        put('i_counter', 4, 6)
        for x_ in (2, w - 3):
            put('i_plant', x_, h - 3)
        if kind == 'lobby':
            for x_ in (6, w - 7):
                for y_ in (7, 12):
                    put('i_pillar', x_, y_)
    elif kind == 'bar':
        wall(['i_barshelf', 'i_barshelf', 'i_painting2'])
        put('i_counter_long', 6, 6)
        for i in range(5):
            put('i_stool', 3 + i * 2, 7, False)
        rows('i_duel', 5, 10, 3, 1, 6, 1, chairs=True)
        put('i_cab_red', w - 3, 4)
    elif kind == 'arcade':
        wall(['i_cab_purple', 'i_cab_teal', 'i_cab_red', 'i_cab_purple', 'i_cab_teal', 'i_cab_red', 'i_cab_purple', 'i_cab_teal'])
        rows('i_cab_red', 4, 8, 6, 1, 3, 1)
        rows('i_cab_teal', 5, 11, 6, 1, 3, 1)
        put('i_counter', w - 4, h - 3)
    elif kind == 'bungalow':
        wall(['i_cupboard', 'i_painting1', 'i_desk'])
        for i, c in enumerate(('blue', 'red', 'teal')):
            put('i_bed_' + c, 2 + i * 4, 7)
        put('i_rug_red', cx, h - 2, False)
    elif kind == 'towerroom':
        wall(['i_gears', 'i_stairs'])
        put('i_gears', 3, 8)
        put('i_table', w - 4, 8)
        put('crate', 2, h - 3)
        put('barrel', w - 3, h - 3)
    elif kind == 'arena':
        wall(['i_lockers', 'i_painting0', 'i_lockers', 'i_painting1', 'i_lockers', 'i_painting2', 'i_lockers'])
        put('i_rug_red', cx, 14, False)
        put('i_duel', cx, 13)
        for x_ in (cx - 8, cx + 8):
            for y_ in (8, 13, 18):
                put('i_pillar', x_, y_)
        rows('i_pew', 5, 8, 2, 7, 6, 2)
        rows('i_pew', w - 11, 8, 2, 7, 6, 2)
        put('statue', cx - 4, 24)
        put('statue', cx + 4, 24)
    elif kind == 'duelroom':
        wall(['i_painting0', 'i_board', 'i_painting1'])
        put('i_rug_blue', cx, 9, False)
        put('i_duel', cx, 8)
        rows('i_pew', 4, 11, 2, 1, 9, 1)
    elif kind == 'observatory':
        wall(['i_books', 'i_board', 'i_books'])
        put('i_telescope', cx, 9)
        put('i_desk', 4, 8)
        put('i_rug_blue', cx, 12, False)
        put('i_stairs', w - 4, h - 3)
    elif kind == 'greenhouse':
        wall(['i_goods', 'i_cupboard', 'i_goods'])
        for j in range(2):
            for i in range((w - 4) // 2):
                put(('i_plant', 'planter_pink', 'planter_yellow', 'i_plant', 'planter_white')[(i + j) % 5], 2 + i * 2, 6 + j * 4)
        put('i_workbench', cx + 6, h - 3)
    elif kind == 'vault':
        for x_ in (5, w - 6):
            for y_ in (6, 10, 14):
                put('i_pillar', x_, y_)
        put('i_table', cx, 8)
        put('i_pew', cx, 10)
        put('pillar_b', cx - 4, 5)
        put('pillar_b', cx + 4, 5)
    elif kind == 'cave':
        for i in range(10):
            x_, y_ = 2 + int(hh(i, 1) * (w - 4)), 4 + int(hh(i, 2) * (h - 7))
            if abs(x_ - ex) > 2 or y_ < h - 4:
                put(('lava_rock', 'rock', 'rock_big', 'shard')[i % 4], x_, y_)
        put('torch', cx - 3, 4)
        put('torch', cx + 3, 4)
    return {'w': w, 'h': h, 'terr': terr, 'deco': deco, 'block': block, 'objs': objs, 'spawn': (ex, h - 2)}
