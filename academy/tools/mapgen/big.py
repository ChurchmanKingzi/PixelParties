# -*- coding: utf-8 -*-
"""Buildings and landmarks at true RPG scale: a door is as tall as a person (16x26 px), a storey is two tiles,
a house is 6-12 tiles wide. Same palette ramps, light from the top left, 2x2 dither and outline as everything else."""
import math
from pal import T, RAMP, tone, vnoise, Img, OUTLINE
import objects as O

_h, _s = vnoise(41)
box, blob, line, icon, ICONS = O.box, O.blob, O.line, O.icon, O.ICONS


def wall_tex(kind):
    def tex(x, y):
        if kind == 'brick':
            return -0.9 if (y % 5 == 0 or (x + (y // 5) * 5) % 10 == 0) else (0.4 if _h(x // 10, y // 5) > 0.8 else 0)
        if kind == 'board':
            return -0.8 if y % 6 == 0 else (0.5 if y % 6 == 1 else (-0.3 if _h(x // 4, y) > 0.9 else 0))
        if kind == 'stone':
            return -0.9 if (y % 8 == 0 or (x + (y // 8) * 7) % 14 == 0) else (0.5 if y % 8 == 1 else (0.4 if _h(x // 14, y // 8) > 0.75 else 0))
        return (0.4 if _h(x // 4, y // 3) > 0.9 else 0) - (0.4 if _h(x // 5 + 9, y // 4) > 0.93 else 0)
    return tex


def win(im, x, y, w=12, h=16, lit=False, shutter=None, arch=False, flowers=None):
    for yy in range(h):
        for xx in range(w):
            if arch and yy < 3 and (xx < 3 - yy or xx > w - 4 + yy):
                continue
            frame = xx in (0, 1, w - 2, w - 1) or yy in (0, 1, h - 2, h - 1) or xx in (w // 2 - 1, w // 2) or yy == h // 2
            if frame:
                c = RAMP['white'][3 if xx < w // 2 else 2]
            elif lit:
                c = tone('yellow', 2.4 + (0.6 if yy < h // 2 else 0), x + xx, y + yy)
            else:
                c = tone('glass', 0.6 + (1.8 if xx + yy < w * 0.7 else 0) + (0.8 if (xx - yy) % 9 == 0 else 0), x + xx, y + yy)
            im.p(x + xx, y + yy, c)
    for xx in range(-1, w + 1):
        im.p(x + xx, y + h, RAMP['white'][2])
        im.p(x + xx, y + h + 1, RAMP['dark'][2])
    if shutter:
        for yy in range(h):
            for k in range(4):
                im.p(x - 5 + k, y + yy, RAMP[shutter][0 if k in (0, 3) else (2 if yy % 3 else 1)])
                im.p(x + w + 1 + k, y + yy, RAMP[shutter][0 if k in (0, 3) else (2 if yy % 3 else 1)])
    if flowers:
        box(im, x - 1, y + h + 1, w + 2, 3, 'tile', 2.0)
        for i in range(w // 2):
            im.p(x + i * 2 + (i % 2), y + h - (i % 2), RAMP[flowers][3])
            im.p(x + i * 2, y + h + 1, RAMP['leaf'][2])


def door(im, x, y, w=16, h=26, ramp='wood', arch=True, double=False):
    for yy in range(-2, h):
        for xx in range(-2, w + 2):
            if arch and yy < 3 and (xx < 3 - yy or xx > w - 4 + yy):
                continue
            if xx < 0 or xx >= w or yy < 0:
                im.p(x + xx, y + yy, RAMP['cream'][3 if xx < w // 2 else 1])       # stone frame
                continue
            t = 2.4 - xx * 0.07
            if xx % (w // 2 if double else 5) == 0 or yy in (4, h - 5) or (yy == h // 2):
                t -= 0.9
            im.p(x + xx, y + yy, tone(ramp, t, x + xx, y + yy))
    for k in ((w // 2 - 2, w // 2 + 1) if double else (w - 4,)):
        im.p(x + k, y + h // 2 + 1, RAMP['gold'][3])
        im.p(x + k, y + h // 2 + 2, RAMP['gold'][1])
    for xx in range(-4, w + 4):
        for k, r in enumerate((3, 2, 1)):
            im.p(x + xx, y + h + k, RAMP['cobble'][r])


def roof(im, x0, y0, w, h, style, ramp, slope=10):
    for y in range(h):
        u = y / max(1, h - 1)
        inset = int((1 - u) * slope) if style != 'flat' else 0
        for x in range(inset, w - inset):
            if style == 'tile':
                row = y // 5
                t = 2.9 - u * 1.0 - (1.0 if y % 5 == 4 else 0) - (0.7 if (x + row * 3) % 6 == 0 else 0) + (0.5 if (x + row * 3) % 6 == 1 and y % 5 == 0 else 0)
            elif style == 'slate':
                row = y // 4
                t = 2.6 - u * 0.9 - (0.9 if y % 4 == 3 else 0) - (0.5 if (x + row * 4) % 8 == 0 else 0)
            elif style == 'thatch':
                t = 2.7 - u * 1.2 + (0.8 if _h(x, y // 2) > 0.72 else 0) - (0.7 if (x + y * 2) % 7 == 0 else 0) - (0.5 if y % 9 == 8 else 0)
            else:
                t = 2.6 if y < 3 else (0.8 if y == 3 else 1.9 - (0.5 if (x // 8 + y // 6) % 2 else 0))
            if x - inset < 3:
                t += 0.5
            if w - inset - 1 - x < 4:
                t -= 0.7
            im.p(x0 + x, y0 + y, tone(ramp, t, x0 + x, y0 + y))
    if style != 'flat':
        for x in range(slope, w - slope):
            im.p(x0 + x, y0, RAMP[ramp][3])
            im.p(x0 + x, y0 + 1, RAMP[ramp][3] if x % 6 else RAMP[ramp][1])
        for x in range(w):
            im.p(x0 + x, y0 + h - 1, RAMP[ramp][0])


def sign(im, x, y, name):
    box(im, x, y, 18, 17, 'plank', 2.6)
    for xx in range(18):
        im.p(x + xx, y, RAMP['wood'][0])
        im.p(x + xx, y + 16, RAMP['wood'][0])
    for j, row in enumerate(ICONS[name]):
        for i, ch in enumerate(row):
            if ch == '#':
                for dx in range(2):
                    for dy in range(2):
                        im.p(x + 2 + i * 2 + dx, y + 2 + j * 2 + dy, RAMP['dark'][0])


def awning(im, x0, y, w, col):
    for yy in range(9):
        for x in range(w):
            stripe = (x // 6) % 2 == 0
            if yy >= 7 and (x // 3) % 2:
                continue
            im.p(x0 + x, y + yy, tone(col if stripe else 'white', 3.0 - yy * 0.22, x0 + x, y + yy))
    for x in range(w):
        im.p(x0 + x, y + 9, RAMP['dark'][2] if x % 2 else None)


def roof3d(im, x0, y0, w, h, style, ramp, hip=True):
    """A roof with volume, seen from the front and above: the lit left hip, the front slope, a strip of the far
    slope behind the ridge and the shaded right hip. With hip=False the ridge runs the full width (gable ends)."""
    back = max(5, h // 5)
    hp_ = int(h * 0.75) if hip else 0
    ridge = y0 + back

    def tiles(x, y, plane):
        if style == 'tile':
            row = y // 5
            return -(1.0 if y % 5 == 4 else 0) - (0.7 if (x + row * 3) % 6 == 0 else 0) + (0.5 if (x + row * 3) % 6 == 1 and y % 5 == 0 else 0)
        if style == 'slate':
            row = y // 4
            return -(0.9 if y % 4 == 3 else 0) - (0.5 if (x + row * 4) % 8 == 0 else 0)
        return (0.8 if _h(x, y // 2) > 0.72 else 0) - (0.7 if (x + y * 2) % 7 == 0 else 0) - (0.5 if y % 9 == 8 else 0)
    for y in range(h):
        for x in range(w):
            yy = y0 + y
            if y < back:                                   # far slope: only a strip, lit from above
                lim = hp_ * (back - y) / back if hip else 0
                if hip and (x < hp_ * (y / back) * 0 + (hp_ - lim) * 0 + hp_ * (1 - y / back) * 0 or False):
                    continue
                edge = hp_ * (y / max(1, back)) if hip else 0
                if hip and (x < edge * 0 or x > w - 1):
                    continue
                # the far eave is the full width; the hips cut into it
                if hip and (x < hp_ * (y / back) or x > w - 1 - hp_ * (y / back)):
                    plane = 'L' if x < w / 2 else 'R'
                else:
                    plane = 'B'
            else:
                u = (y - back) / max(1.0, h - back - 1.0)
                if hip and x < hp_ * (1 - u):
                    plane = 'L'
                elif hip and x > w - 1 - hp_ * (1 - u):
                    plane = 'R'
                else:
                    plane = 'F'
            t = {'B': 3.0, 'F': 2.2, 'L': 2.9, 'R': 1.1}[plane]
            if plane == 'F':
                t -= ((y - back) / max(1.0, h - back)) * 0.7
            t += tiles(x, y if plane in ('F', 'B') else y + x // 2, plane) * (0.7 if plane != 'F' else 1.0)
            im.p(x0 + x, yy, tone(ramp, t, x0 + x, yy))
    for x in range(hp_, w - hp_):                          # ridge cap
        im.p(x0 + x, ridge - 1, RAMP[ramp][3])
        im.p(x0 + x, ridge, RAMP[ramp][3] if x % 6 else RAMP[ramp][1])
        im.p(x0 + x, ridge + 1, RAMP[ramp][0])
    if hip:                                                # hip rafters
        for k in range(h - back):
            u = k / max(1.0, h - back - 1.0)
            xl = int(hp_ * (1 - u))
            im.p(x0 + xl, ridge + k, RAMP[ramp][3])
            im.p(x0 + xl + 1, ridge + k, RAMP[ramp][3])
            im.p(x0 + w - 1 - xl, ridge + k, RAMP[ramp][0])
            im.p(x0 + w - 2 - xl, ridge + k, RAMP[ramp][2])
    else:                                                  # barge boards on the gable ends
        for y in range(h):
            for k in range(2):
                im.p(x0 + k, y0 + y, RAMP['cream'][3])
                im.p(x0 + w - 1 - k, y0 + y, RAMP[ramp][0])
    for x in range(w):                                     # the eave: a lit lip and its underside
        im.p(x0 + x, y0 + h - 2, RAMP[ramp][3 if x < w * 0.6 else 2])
        im.p(x0 + x, y0 + h - 1, RAMP[ramp][0])


def shade_on_roof(im, x, y, w, h):
    for yy in range(h):
        for xx in range(w):
            if (x + xx + y + yy) % 2 == 0 and im.get(x + xx, y + yy)[3]:
                im.p(x + xx, y + yy, RAMP['dark'][2])


def building(wt, wall='cream', rooft='tile', roofr='tile', floors=1, icon_name=None, awn=None, arcade=False, shutter=None, trim=None, lit=False,
             door_ramp='wood', chimney=False, wtex='plaster', flowers=None, dormers=False, double=False, hip=None):
    w = wt * T
    flat = rooft == 'flat'
    hr = (44 + (8 if wt >= 8 else 0)) if not flat else 22
    hg = 46                                             # ground floor
    hf = 30                                             # each upper floor
    hw = hg + (floors - 1) * hf
    top = 12 if chimney else 2
    h = top + hr + hw + 8
    im = Img(w, h)
    base = top + hr + hw
    if hip is None:
        hip = wt >= 8
    wx0, ww = 4, w - 8                                  # the walls stand back under the roof overhang
    box(im, wx0, top + hr, ww, hw, wall, 2.3, tex=wall_tex(wtex))
    for y in range(top + hr, top + hr + 8):               # deep shadow under the eaves
        for x in range(wx0, wx0 + ww):
            k = y - top - hr
            if k < 3:
                im.p(x, y, tone(wall, 0.2, x, y))
            elif k < 5 or (x + y) % 2 == 0:
                im.p(x, y, tone(wall, 0.9, x, y))
    for y in range(base - 6, base):                       # plinth, standing a little proud
        for x in range(wx0 - 1, wx0 + ww + 1):
            im.p(x, y, tone('cobble', (2.6 if y == base - 6 else 1.5) - (0.7 if (x + (y // 3) * 4) % 9 == 0 else 0), x, y))
    for y in range(top + hr + 3, base - 6):               # corner stones: lit on the left, in shade on the right
        for x in list(range(wx0, wx0 + 5)) + list(range(wx0 + ww - 5, wx0 + ww)):
            if (y // 6) % 2 == 0 or x in (wx0, wx0 + 1, wx0 + ww - 1, wx0 + ww - 2):
                im.p(x, y, tone('cream' if wall != 'cream' else 'white', 2.8 if x < w // 2 else 1.0, x, y))
    for y in range(top + hr + 3, base):                   # the right end of the wall turns into shade
        for x in range(wx0 + ww - 12, wx0 + ww - 5):
            if (x + y) % 2 == 0 and im.get(x, y)[3]:
                im.p(x, y, tone(wall, 1.2, x, y))
    if trim:
        for f in range(floors):
            yy = base - hg - f * hf if f else base - 6 - 3
            for x in range(wx0 - 1, wx0 + ww + 1):
                im.p(x, yy - 1, RAMP[trim][3])
                im.p(x, yy, RAMP[trim][2])
                im.p(x, yy + 1, RAMP[trim][0])
                im.p(x, yy + 2, tone(wall, 0.8, x, yy) if (x % 2) else None)
    if flat:                                              # flat roof: a deck seen from above behind a parapet
        for y in range(hr):
            for x in range(w):
                if y < hr - 8:
                    t = 2.0 - (0.6 if (x // 10 + y // 7) % 2 else 0) - (1.2 if x > w - 8 or y < 3 else 0) + (0.8 if x < 4 else 0)
                    im.p(x, top + y, tone(roofr, t, x, y))
                else:
                    im.p(x, top + y, tone(roofr, 3.0 if y == hr - 8 else (2.4 - (y - hr + 8) * 0.25), x, y))
        box(im, 14, top + 5, 14, 9, 'cobble', 2.0)        # a roof hatch and a vent
        shade_on_roof(im, 28, top + 8, 5, 8)
        box(im, w - 34, top + 4, 8, 8, 'slate', 2.2)
        shade_on_roof(im, w - 26, top + 7, 4, 7)
    else:
        roof3d(im, 0, top, w, hr, rooft, roofr, hip)
    if chimney:
        cx0 = w - 40
        box(im, cx0, 2, 10, 24, 'brick', 2.4, tex=wall_tex('brick'))
        box(im, cx0 + 10, 4, 5, 22, 'brick', 1.0)          # its side face
        box(im, cx0 - 2, 0, 19, 4, 'cobble', 2.6)
        shade_on_roof(im, cx0 + 15, 16, 12, 10)
    if dormers and not flat:
        n = max(1, wt // 4)
        for i in range(n):
            dx = int(w * (i + 1) / (n + 1)) - 9
            dy = top + hr - 30
            box(im, dx, dy + 8, 18, 18, wall, 2.5)
            box(im, dx + 18, dy + 10, 4, 16, wall, 1.0)    # side cheek in shade
            win(im, dx + 4, dy + 11, 10, 12, lit)
            for k in range(10):                            # its own little roof
                for xx in range(dx - 2 + k, dx + 20 - k):
                    im.p(xx, dy + 8 - k, RAMP[roofr][3 if xx < dx + 9 else 1])
            shade_on_roof(im, dx + 22, dy + 14, 8, 12)
    dw = 22 if double else 16
    dx = w // 2 - dw // 2
    cols = max(2, (ww - 12) // 26)
    pitch = (ww - 8) / cols
    if arcade:
        aw = int(pitch)
        mid = cols // 2
        for i in range(cols):
            ax = wx0 + 4 + int(i * pitch)
            for yy in range(34):
                for xx in range(3, aw - 3):
                    if yy < 8 and ((xx - aw / 2) / (aw / 2 - 3)) ** 2 + ((8 - yy) / 8.0) ** 2 > 1:
                        continue
                    if xx < 8:
                        c = RAMP['dark'][2] if xx < 6 else RAMP['dark'][3]         # pier side and soffit in shade
                    elif yy > 27:
                        c = tone('plaza', 1.0 + (1.6 if xx > aw // 2 + (yy - 27) else 0), ax + xx, yy)   # walk floor, sun through the opening
                    elif yy < 5:
                        c = RAMP['dark'][2]
                    else:
                        c = tone(wall, 0.6 + (0.5 if xx > aw - 9 else 0), ax + xx, yy)
                    im.p(ax + xx, base - 34 + yy, c)
            for yy in range(34):                           # the lit face of each pier
                im.p(ax + 1, base - 34 + yy, RAMP['white'][3])
                im.p(ax + 2, base - 34 + yy, RAMP['white'][3])
            if i != mid:
                if i % 2:
                    box(im, ax + aw // 2 - 3, base - 24, 8, 17, 'wood', 1.2)
                else:
                    win(im, ax + aw // 2 - 3, base - 26, 8, 10)
        dx = wx0 + 4 + int(mid * pitch) + aw // 2 - dw // 2
        door(im, dx, base - 26, dw, 22, door_ramp, double=double)
    else:
        door(im, dx, base - 30, dw, 26, door_ramp, double=double)
        for k in range(3):                                 # the doorway is set back: shadow at its head
            for xx in range(dw):
                if k < 2 or xx % 2:
                    im.p(dx + xx, base - 30 + k, RAMP['dark'][1])
        for i in range(cols):
            wx = wx0 + 4 + int(i * pitch + pitch / 2) - 6
            if abs(wx + 6 - (dx + dw // 2)) < dw // 2 + 14:
                continue
            win(im, wx, base - 32, 12, 16, lit, shutter, flowers=flowers)
        if double:                                         # a porch on two columns over the main door
            px0, pw = dx - 9, dw + 18
            for cx_ in (px0, px0 + pw - 5):
                for yy in range(base - 40, base - 1):
                    for xx in range(5):
                        im.p(cx_ + xx, yy, tone('white', 3.0 - xx * 0.5, cx_ + xx, yy))
                box(im, cx_ - 1, base - 4, 7, 4, 'cobble', 2.4)
                box(im, cx_ - 1, base - 42, 7, 3, 'cobble', 2.8)
            for k in range(10):
                for xx in range(px0 - 3 + k, px0 + pw + 3 - k):
                    im.p(xx, base - 43 - k, tone(roofr if not flat else 'cobble', 2.9 if xx < px0 + pw // 2 else 1.4, xx, k))
            for xx in range(px0 - 3, px0 + pw + 3):
                im.p(xx, base - 43, RAMP['white'][3])
                im.p(xx, base - 42, RAMP['dark'][2])
            for yy in range(base - 41, base - 34):         # the porch throws shade on the wall behind it
                for xx in range(px0 + 5, px0 + pw - 5):
                    if (xx + yy) % 2 == 0:
                        im.p(xx, yy, RAMP['dark'][2])
    for f in range(1, floors):
        fy = base - hg - f * hf + 6
        for i in range(cols):
            wx = wx0 + 4 + int(i * pitch + pitch / 2) - 6
            win(im, wx, fy, 12, 16, lit and (i + f) % 2 == 0, shutter, arch=True, flowers=flowers if f == 1 else None)
        if f == 1 and wt >= 8 and not awn:                  # a balcony over the door
            bx, bw = w // 2 - 20, 40
            for xx in range(bx, bx + bw):
                im.p(xx, fy + 19, RAMP['white'][3])
                im.p(xx, fy + 20, RAMP['cobble'][2])
                im.p(xx, fy + 21, RAMP['dark'][2])
                if (xx + 1) % 2:
                    im.p(xx, fy + 22, RAMP['dark'][2])
                im.p(xx, fy + 9, RAMP['slate'][1])
                if xx % 4 == 0:
                    for yy in range(fy + 10, fy + 19):
                        im.p(xx, yy, RAMP['slate'][1])
    if awn:
        awning(im, wx0 + 2, base - 44, ww - 4, awn)
        for yy in range(base - 34, base - 30):              # and its shadow on the wall
            for xx in range(wx0 + 6, wx0 + ww):
                if (xx + yy) % 2 == 0 and im.get(xx, yy)[3]:
                    im.p(xx, yy, tone(wall, 0.4, xx, yy))
    if icon_name:
        sy = base - 68 if (awn or arcade or floors > 1 or double) else top + hr + 9
        sign(im, dx + dw // 2 - 9, max(top + 2, sy), icon_name)
    for k in range(2):                                     # steps out in front of the door
        for xx in range(dx - 5 - k * 2, dx + dw + 5 + k * 2):
            im.p(xx, base + k * 3, RAMP['cobble'][3])
            im.p(xx, base + k * 3 + 1, RAMP['cobble'][2])
            im.p(xx, base + k * 3 + 2, RAMP['cobble'][0])
    im.outline()
    return im


def bungalow(col='teal', lit=False):
    w, h = 72, 84
    im = Img(w, h)
    for x in (8, 22, 46, 60):
        box(im, x, 60, 4, 22, 'wood', 1.8)
    for x in range(8, 64):                               # cross braces under the floor
        if (x - 8) % 14 < 2:
            pass
    line(im, 10, 80, 24, 64, RAMP['wood'][0])
    line(im, 48, 64, 62, 80, RAMP['wood'][0])
    box(im, 3, 54, 66, 7, 'plank', 2.2)
    box(im, 6, 28, 60, 27, col, 2.2, tex=wall_tex('board'))
    for i in range(30):                                  # peeling paint shows bare wood
        x, y = 7 + int(_h(i, 11) * 57), 29 + int(_h(i, 12) * 24)
        if _h(i, 13) > 0.5:
            im.p(x, y, RAMP['plank'][2])
            im.p(x + 1, y, RAMP['plank'][1])
    door(im, 28, 31, 14, 23, 'wood', arch=False)
    win(im, 10, 34, 12, 13, lit, shutter='red')
    win(im, 50, 34, 12, 13, lit)
    for x in range(3, 69):                               # porch rail
        im.p(x, 47, RAMP['plank'][3]) if (x < 26 or x > 44) else None
        if (x % 5 == 0) and (x < 26 or x > 44):
            for y in range(48, 54):
                im.p(x, y, RAMP['plank'][1])
    roof3d(im, 0, 2, w, 28, 'thatch', 'thatch', True)
    for y in range(30, 35):
        for x in range(6, 66):
            if y < 32 or (x + y) % 2 == 0:
                im.p(x, y, RAMP['dark'][2])
    for i in range(6):                                   # steps down to the ground
        box(im, 27 + i, 61 + i * 3, 16, 3, 'plank', 2.8 - i * 0.2)
    im.outline()
    return im


def clock_tower():
    w, h = 56, 168
    im = Img(w, h)
    box(im, 10, 52, 36, 112, 'white', 2.3, tex=wall_tex('stone'))
    box(im, 6, 46, 44, 8, 'cream', 2.6)
    for y in range(8, 46):
        u = (y - 8) / 37.0
        hw = int(3 + 20 * u)
        for x in range(28 - hw, 28 + hw + 1):
            im.p(x, y, tone('blue', 2.9 - (x - 28) / max(1, hw) * 1.3 - (0.8 if y % 5 == 4 else 0) - (0.4 if (x + y // 5 * 3) % 6 == 0 else 0), x, y))
    box(im, 27, 0, 2, 9, 'gold', 2.6)
    blob(im, 27.5, 76, 13, 13, 'gold', 1.0, 3.0)
    blob(im, 27.5, 76, 11, 11, 'cream', 2.4, 3.0)
    for a in range(12):
        x, y = 27.5 + 9 * math.sin(a * math.pi / 6), 76 - 9 * math.cos(a * math.pi / 6)
        im.p(int(x), int(y), RAMP['dark'][0])
        if a % 3 == 0:
            im.p(int(x), int(y) + 1, RAMP['dark'][0])
    line(im, 27, 76, 27, 68, RAMP['dark'][0])
    line(im, 28, 76, 28, 68, RAMP['dark'][0])
    line(im, 27, 76, 33, 80, RAMP['dark'][0])
    for yy in (98, 122):
        win(im, 22, yy, 12, 16, arch=True)
    box(im, 6, 92, 44, 3, 'cream', 2.6)
    door(im, 20, 138, 16, 24)
    im.outline()
    return im


def lighthouse():
    w, h = 64, 172
    im = Img(w, h)
    for y in range(40, 168):
        u = (y - 40) / 127.0
        hw = int(13 + 11 * u)
        band = ((y - 40) // 22) % 2 == 0
        for x in range(32 - hw, 32 + hw + 1):
            t = 2.9 - ((x - 32) / hw + 1) * 1.1 - (0.5 if (y - 40) % 22 == 0 else 0)
            im.p(x, y, tone('red' if band else 'white', t, x, y))
    box(im, 12, 32, 40, 8, 'slate', 2.2)                 # gallery
    for x in range(12, 52, 4):
        for y in range(24, 32):
            im.p(x, y, RAMP['slate'][3])
    for x in range(12, 52):
        im.p(x, 24, RAMP['slate'][3])
    box(im, 20, 12, 24, 20, 'yellow', 2.7)               # lantern room
    for x in (20, 26, 32, 38, 43):
        for y in range(12, 32):
            im.p(x, y, RAMP['slate'][1])
    for y in range(0, 12):
        hw = y + 2
        for x in range(32 - hw, 32 + hw):
            im.p(x, y, tone('red', 2.8 - (x - 32) / hw * 1.2, x, y))
    for yy in (70, 104):
        win(im, 26, yy, 12, 16, arch=True)
    door(im, 24, 140, 16, 24)
    im.outline()
    return im


def tower(floors=9, wt=8):
    w = wt * T
    h = 40 + floors * 22 + 40
    im = Img(w, h)
    box(im, 4, 30, w - 8, h - 34, 'white', 2.5, tex=wall_tex('plaster'))
    for f in range(floors):
        y = 40 + f * 22
        for i in range(wt - 1):
            win(im, 12 + i * 16, y, 10, 13, lit=(f * 3 + i) % 7 == 0)
        for x in range(4, w - 4):
            im.p(x, y + 17, RAMP['gold'][2])
            im.p(x, y + 18, RAMP['gold'][0])
        box(im, 6, y + 13, w - 12, 2, 'glass', 2.6)       # balcony glass
    for y in range(18, 30):                               # crown
        for x in range(w):
            im.p(x, y, tone('gold', 3.0 - (y - 18) * 0.15 - (x / w) * 0.9, x, y))
    for i in range(wt):
        box(im, 2 + i * 16, 8, 8, 10, 'gold', 2.5)
        box(im, 4 + i * 16, 2, 4, 6, 'gold', 2.9)
    by = h - 4
    for y in range(by - 34, by):                          # glass lobby
        for x in range(w // 2 - 28, w // 2 + 28):
            fr = (x - w // 2) % 14 == 0 or y in (by - 34, by - 1)
            im.p(x, y, RAMP['gold'][2] if fr else tone('glass', 1.4 + (1.2 if (x + y) % 13 < 4 else 0), x, y))
    door(im, w // 2 - 11, by - 28, 22, 26, 'glass', arch=False, double=True)
    box(im, w // 2 - 34, by - 40, 68, 6, 'gold', 2.6)
    im.outline()
    return im


def arena():
    w, h = 304, 200
    im = Img(w, h)
    cx, cy = w / 2, 92
    rx, ry = w / 2 - 3, 86.0
    for y in range(h):
        for x in range(w):
            dx, dy = (x - cx) / rx, (y - cy) / ry
            d = dx * dx + dy * dy
            if d > 1:
                continue
            if dy > 0.05 and d > 0.5:                     # the outer wall, seen from the front: two rings of arches
                yy = y - cy
                t = 2.6 - dx * 1.0
                bay = int((math.asin(max(-1, min(1, dx))) + 1.6) * 9)
                u = ((math.asin(max(-1, min(1, dx))) + 1.6) * 9) % 1.0
                rim = math.sqrt(max(0, 1 - dx * dx)) * ry
                rel = (yy) / max(1, rim)
                if 0.30 < rel < 0.62 or 0.68 < rel < 0.95:
                    if 0.25 < u < 0.75:
                        t = 0.2 if u < 0.4 else 0.7        # arch opening with a lit far side
                        im.p(x, y, tone('slate', t, x, y))
                        continue
                if abs(rel - 0.65) < 0.02 or abs(rel - 0.28) < 0.02:
                    t += 0.6
                im.p(x, y, tone('white', t, x, y))
            elif d > 0.70:
                im.p(x, y, tone('white', 2.7 - dx * 0.8 - dy * 0.6, x, y))
            elif d > 0.24:                                # seats: rings and aisles
                ring = int(math.sqrt(d) * 26)
                ang = math.atan2(dy, dx)
                t = 1.0 + (ring % 2) * 1.0 - dx * 0.5 - dy * 0.5
                if int((ang + math.pi) * 5) % 4 == 0 and (ang + math.pi) * 5 % 1 < 0.18:
                    im.p(x, y, tone('white', 1.6, x, y))
                else:
                    im.p(x, y, tone('blue', t, x, y))
            else:                                         # the floor and the duel stage
                im.p(x, y, tone('cobble', 2.6 - dx - dy, x, y))
    box(im, int(cx) - 22, int(cy) - 12, 44, 20, 'slate', 1.4)
    for x in range(int(cx) - 22, int(cx) + 22):
        im.p(x, int(cy) - 12, RAMP['teal'][3] if x < cx else RAMP['pink'][3])
    for i in range(11):                                   # roof ribs
        a = math.pi * i / 10.0
        line(im, int(cx - rx * 0.95 * math.cos(a)), int(cy - ry * 0.55 * math.sin(a) - 30 * math.sin(a)), int(cx), 4, RAMP['glass'][3])
    for i, c in enumerate(('gold', 'red', 'blue', 'gold')):
        box(im, int(cx) - 30 + i * 16, 132, 10, 20, c, 2.3)
        for k in range(5):
            im.p(int(cx) - 30 + i * 16 + k, 152 + (k if k < 3 else 4 - k) // 2, None)
    door(im, int(cx) - 14, 160, 28, 30, 'dark', double=True)
    im.outline()
    return im


def dome(ramp='white', wt=5, slit=False):
    w = wt * T
    hb = 30
    h = int(w * 0.62) + hb
    im = Img(w, h)
    r = w / 2 - 3
    box(im, 4, h - hb - 2, w - 8, hb, 'cobble', 2.0, tex=wall_tex('stone'))
    for y in range(h - hb):
        for x in range(w):
            dx, dy = (x - w / 2) / r, (y - (h - hb)) / (h - hb - 3.0)
            if dx * dx + dy * dy <= 1 and dy <= 0:
                t = 3.0 - dx * 1.2 + dy * 0.4
                if (x * 2 + y) % 13 == 0 or (x * 2 - y) % 13 == 0 or y % 11 == 0:
                    t -= 0.7
                im.p(x, y, tone(ramp, t, x, y))
    if slit:
        for y in range(4, h - hb):
            for x in range(w // 2 + 4, w // 2 + 14):
                if im.get(x, y)[3]:
                    im.p(x, y, RAMP['dark'][1 if x > w // 2 + 6 else 0])
    door(im, w // 2 - 8, h - 30, 16, 24)
    for i in range(wt - 2):
        if abs(8 + i * 16 + 8 - w // 2) > 18:
            win(im, 10 + i * 16, h - 24, 8, 10)
    im.outline()
    return im


def greenhouse():
    w, h = 144, 96
    im = Img(w, h)
    for y in range(4, 92):
        for x in range(3, w - 3):
            roofpart = y < 40
            if roofpart and abs(x - w / 2) > (y - 2) * 1.9:
                continue
            frame = x % 12 == 3 or y in (40, 41, 91) or (not roofpart and y % 17 == 6) or (roofpart and abs(abs(x - w / 2) - (y - 2) * 1.9) < 2)
            t = 1.4 + (1.4 if (x + y) % 17 < 5 else 0) - (x / w) * 0.6
            im.p(x, y, RAMP['white'][3 if x < w / 2 else 2] if frame else tone('glass', t, x, y))
    for i in range(11):
        blob(im, 12 + i * 12, 76 - (i % 3) * 4, 5, 7 + (i % 2) * 3, 'leaf' if i % 3 else 'palm', 0.6, 3.0, i, 0.6)
        if i % 2:
            im.p(12 + i * 12, 68, RAMP['pink'][3])
    for y in range(86, 92):
        for x in range(3, w - 3):
            im.p(x, y, tone('brick', 1.8 - (0.8 if (x + y // 3 * 4) % 8 == 0 else 0), x, y))
    door(im, w // 2 - 9, 64, 18, 26, 'glass', arch=False, double=True)
    im.outline()
    return im


def mast():
    w, h = 64, 208
    im = Img(w, h)
    for y in range(4, 180):
        u = y / 180.0
        hw = int(2 + 16 * u)
        red = (y // 22) % 2 == 0
        for k in range(2):
            im.p(32 - hw + k, y, RAMP['red' if red else 'white'][3 if red else 3])
            im.p(32 + hw - k, y, RAMP['red' if red else 'white'][1])
        if y % 11 == 0:
            line(im, 32 - hw, y, 32 + hw, y + 10, RAMP['red' if red else 'white'][2])
            line(im, 32 + hw, y, 32 - hw, y + 10, RAMP['red' if red else 'white'][2])
            line(im, 32 - hw, y, 32 + hw, y, RAMP['red' if red else 'white'][1])
    im.p(32, 2, RAMP['lava'][2])
    im.p(32, 3, RAMP['lava'][1])
    blob(im, 22, 60, 5, 5, 'white', 1.2, 3.0)
    blob(im, 42, 90, 6, 6, 'white', 1.2, 3.0)
    box(im, 10, 168, 44, 36, 'cobble', 2.0, tex=wall_tex('stone'))
    box(im, 8, 164, 48, 5, 'slate', 2.2)
    door(im, 24, 178, 16, 24, 'slate', arch=False)
    win(im, 42, 180, 8, 10, lit=True)
    im.outline()
    return im


def ferry():
    w, h = 336, 132
    im = Img(w, h)
    for y in range(76, 126):
        ins = max(0, (y - 104)) * 2
        for x in range(6 + ins, w - 6 - ins // 3):
            band = 84 <= y < 93
            t = 2.7 - (y - 76) * 0.03 - (0.8 if x % 40 == 0 else 0) - (0.3 if _h(x // 9, y // 5) > 0.88 else 0)
            im.p(x, y, tone('blue' if band else ('red' if y > 116 else 'white'), t, x, y))
    for i in range(14):                                   # portholes and rust
        px = 40 + i * 20
        blob(im, px, 100, 3.5, 3.5, 'gold', 1.0, 3.0)
        blob(im, px, 100, 2, 2, 'glass', 1.0, 2.6)
        for k in range(3 + i % 4):
            im.p(px, 104 + k, RAMP['tile'][1])
    box(im, 50, 42, 220, 34, 'white', 2.6)
    for i in range(16):
        win(im, 58 + i * 13, 50, 9, 12)
    box(im, 84, 16, 120, 26, 'white', 2.5)
    for i in range(9):
        win(im, 90 + i * 12, 22, 9, 11)
    box(im, 216, 0, 28, 42, 'blue', 2.3)
    box(im, 216, 0, 28, 8, 'white', 2.7)
    for x in range(12, w - 12):
        im.p(x, 68, RAMP['white'][3])
        if x % 8 == 0:
            for y in range(69, 76):
                im.p(x, y, RAMP['white'][2])
    for i in range(3):
        blob(im, 30 + i * 130, 82, 6, 6, 'orange', 1.0, 3.0)
        blob(im, 30 + i * 130, 82, 3, 3, 'white', 2.0, 3.0)
    im.outline()
    return im


def works():
    w, h = 208, 128
    im = Img(w, h)
    box(im, 2, 44, w - 4, 80, 'brick', 2.0, tex=wall_tex('brick'))
    for i in range(4):                                    # sawtooth roof with north lights
        for y in range(14, 44):
            for x in range(2 + i * 51, 53 + i * 51):
                lx = x - 2 - i * 51
                if lx > (y - 14) * 1.7:
                    continue
                im.p(x, y, tone('glass' if lx > 8 else 'slate', 2.4 - (y - 14) * 0.04 - (0.8 if lx % 9 == 0 else 0), x, y))
    box(im, 170, 0, 16, 46, 'brick', 1.8, tex=wall_tex('brick'))
    box(im, 168, 0, 20, 5, 'cobble', 2.2)
    for i in range(6):
        if i == 3:
            continue
        wx = 12 + i * 32
        for yy in range(26):
            for xx in range(20):
                fr = xx % 5 == 0 or yy % 9 == 0
                broken = _h(i * 7 + xx // 5, yy // 9) > 0.7
                im.p(wx + xx, 58 + yy, RAMP['slate'][2] if fr else (RAMP['dark'][1] if broken else tone('glass', 1.0 + (1 if (xx + yy) % 7 < 2 else 0), xx, yy)))
    door(im, 104, 92, 28, 30, 'slate', arch=False, double=True)
    for i in range(160):                                  # the jungle is taking it back
        x, y = int(_h(i, 61) * (w - 6)) + 3, 44 + int(_h(i, 62) ** 2 * 78)
        if im.get(x, y)[3]:
            for k in range(2 + int(_h(i, 63) * 5)):
                im.p(x + (k % 3 == 0), y + k, RAMP['leaf'][1 + (i + k) % 3])
    im.outline()
    return im


def ruin_wall(wt=6, mosaic=True, gate=False):
    w, h = wt * T, 56
    im = Img(w, h)
    for y in range(6, 54):
        for x in range(2, w - 2):
            top = 8 + int(8 * _s(x / 14.0, 3 + wt)) + (0 if not gate else int(6 * abs(x - w / 2) / (w / 2)))
            if y < top:
                continue
            t = 1.7 - (0.9 if y % 8 == 0 or (x + (y // 8) * 7) % 14 == 0 else 0) + (0.7 if y == top else 0) - (0.5 if y > 48 else 0)
            c = tone('rock', t, x, y)
            if mosaic and 22 <= y < 42 and (x % 4) and (y % 4):
                r = _h(x // 4, y // 4 + wt)
                ring = (abs(x - w / 2) // 4 + (y - 22) // 4) % 3 == 0
                if r > 0.3:
                    c = RAMP[['teal', 'gold', 'red', 'purple', 'blue', 'cream'][int(r * 97) % 6 if not ring else 1]][2 if (x + y) % 5 else 3]
            im.p(x, y, c)
    if gate:
        for y in range(24, 54):
            for x in range(w // 2 - 10, w // 2 + 10):
                im.p(x, y, RAMP['gold'][2] if x in (w // 2 - 10, w // 2 - 9, w // 2 + 8, w // 2 + 9) or y < 26 else RAMP['dark'][0 if y < 48 else 1])
    for i in range(wt * 5):
        x = int(_h(i, 71 + wt) * (w - 8)) + 3
        for k in range(int(5 + _h(i, 72) * 16)):
            if im.get(x, 8 + k)[3]:
                im.p(x + (k % 4 == 0), 8 + k, RAMP['leaf'][1 + k % 2])
    im.outline()
    return im


def gate():
    w, h = 160, 112
    im = Img(w, h)
    for x0 in (4, 116):
        box(im, x0, 30, 40, 78, 'rock', 1.9, tex=wall_tex('stone'))
        box(im, x0 - 3, 24, 46, 7, 'slate', 2.3)
        box(im, x0 + 14, 8, 12, 16, 'yellow', 2.7)
        box(im, x0 + 12, 4, 16, 4, 'slate', 2.0)
        for y in range(8, 24):
            im.p(x0 + 14, y, RAMP['slate'][1])
            im.p(x0 + 25, y, RAMP['slate'][1])
        win(im, x0 + 15, 50, 10, 14, arch=True)
    box(im, 12, 70, 24, 18, 'gold', 2.2)                  # the bronze charter
    for i in range(5):
        for x in range(15, 33):
            if _h(x, i) > 0.3:
                im.p(x, 73 + i * 3, RAMP['gold'][0])
    cols = ['teal', 'blue', 'purple', 'gold', 'red', 'pink', 'leaf']
    for i in range(7):                                    # a fan of seven cards over the road
        a = math.pi * (0.10 + 0.80 * i / 6.0)
        x, y = int(80 - 46 * math.cos(a)), int(44 - 36 * math.sin(a))
        box(im, x - 7, y - 9, 14, 19, 'white', 2.7)
        blob(im, x, y, 3.5, 4.5, cols[i], 1.2, 3.2)
    for i in range(40):
        a = math.pi * (0.06 + 0.88 * i / 39.0)
        for r in (38, 40):
            im.p(int(80 - r * math.cos(a)), int(54 - (r - 8) * math.sin(a)), RAMP['slate'][1])
    im.outline()
    return im


def cave():
    w, h = 104, 72
    im = Img(w, h)
    for y in range(h - 1):
        for x in range(w):
            top = 8 + 26 * (1 - math.sin(x / (w - 1.0) * math.pi)) ** 1.5 + 5 * _s(x / 9.0, 5)
            if y < top:
                continue
            col = x // 9 + int(_h(x // 9, 3) * 2)
            t = 1.8 - (0.9 if x % 9 == 0 else 0) + (0.7 if y < top + 2 else 0) - (0.6 if (y + col * 5) % 13 == 0 else 0) - (x / w) * 0.6
            im.p(x, y, tone('rock', t, x, y))
    for y in range(24, h - 1):
        for x in range(30, 74):
            if ((x - 52) / 21.0) ** 2 + ((y - (h - 1)) / 46.0) ** 2 <= 1:
                im.p(x, y, RAMP['dark'][0] if y < h - 12 else RAMP['dark'][1])
    for i in range(5):                                    # drip stones at the lip
        x0 = 36 + i * 8
        for k in range(4 + i % 3 * 2):
            im.p(x0, 28 + abs(i - 2) * 3 + k, RAMP['rock'][3 if k < 2 else 1])
    im.outline()
    return im


def fountain():
    w, h = 88, 84
    im = Img(w, h)
    blob(im, 43.5, 62, 41, 19, 'cobble', 0.8, 3.0)
    blob(im, 43.5, 59, 37, 15, 'cobble', 1.8, 3.2)
    blob(im, 43.5, 59, 33, 12, 'sea', 1.0, 3.0)
    box(im, 36, 36, 16, 26, 'cobble', 2.1, tex=wall_tex('stone'))
    box(im, 33, 32, 22, 5, 'cobble', 2.8)
    box(im, 39, 10, 10, 22, 'gold', 1.7)                 # the founder in bronze, fanning a hand of cards
    blob(im, 43.5, 6, 5, 5, 'gold', 1.0, 3.0)
    for x in range(40, 48):
        im.p(x, 8, RAMP['gold'][0])                       # the moustache
    line(im, 49, 14, 58, 6, RAMP['gold'][2])
    line(im, 49, 15, 58, 7, RAMP['gold'][1])
    for i in range(5):
        box(im, 55 + i * 4, 0 + abs(i - 2) * 2, 4, 8, 'white', 2.6)
    for i in range(7):
        a = -0.9 + i * 0.3
        for s in range(26):
            u = s / 25.0
            x = 44 + (s * 1.25) * math.sin(a)
            y = 34 - 10 * u + 30 * u * u
            im.p(int(x), int(y), RAMP['foam'][2 if s % 2 else 1])
    im.outline()
    return im


def stall(col='red'):
    w, h = 56, 56
    im = Img(w, h)
    for x in (4, 49):
        box(im, x, 18, 3, 36, 'wood', 2.0)
    box(im, 4, 34, 48, 18, 'plank', 2.0, tex=wall_tex('board'))
    box(im, 2, 31, 52, 4, 'plank', 2.8)
    for i in range(9):
        blob(im, 8 + i * 5, 28, 3, 3, ['orange', 'red', 'yellow', 'leaf', 'pink', 'blue', 'orange', 'purple', 'red'][i], 1.0, 3.0)
    for y in range(2, 18):
        for x in range(1, 55):
            stripe = ((x - 1) // 6) % 2 == 0
            if y >= 15 and ((x - 1) // 3) % 2:
                continue
            im.p(x, y, tone(col if stripe else 'white', 3.0 - (y - 2) * 0.1 - (x / w) * 0.4, x, y))
    for i in range(4):                                    # hanging wares
        box(im, 10 + i * 11, 18, 4, 6, ['gold', 'teal', 'pink', 'white'][i], 2.4)
    im.outline()
    return im


def tent(col='teal'):
    w, h = 60, 46
    im = Img(w, h)
    for y in range(4, 44):
        u = (y - 4) / 39.0
        hw = int(3 + 26 * u)
        for x in range(30 - hw, 30 + hw + 1):
            t = 2.7 - (x - 30) / max(1, hw) * 1.1 + (0.5 if (x - 30) % 9 == 0 else 0) - (0.4 if y % 12 == 0 else 0)
            im.p(x, y, tone(col, t, x, y))
    for y in range(20, 44):
        hw = int((y - 20) / 2.6)
        for x in range(30 - hw, 30 + hw + 1):
            im.p(x, y, RAMP['dark'][1] if abs(x - 30) < hw - 1 else RAMP[col][0])
    line(im, 30, 4, 30, 0, RAMP['wood'][2])
    for x0, x1 in ((2, 0), (57, 59)):
        line(im, x0, 44, x1, 45, RAMP['wood'][2])
    im.outline()
    return im


def bigtree(variant=0, ramp='leaf'):
    w, h = 80, 96
    im = Img(w, h)
    cx = w // 2
    for y in range(h - 36, h - 3):
        hw = 5 + (3 if y > h - 9 else 0)
        for x in range(cx - hw, cx + hw):
            im.p(x, y, tone('wood', 2.4 - (x - cx + hw) * 0.28 + (0.5 if (y + x * 2) % 7 == 0 else 0), x, y))
    for dx in (-9, 8):
        line(im, cx + dx, h - 3, cx + dx // 2, h - 10, RAMP['wood'][1])
    lobes = [(-22, 8, 17, 14), (21, 10, 18, 14), (0, 16, 22, 13), (-10, -8, 19, 15), (13, -10, 18, 14), (0, -22, 15, 11), (-26, -6, 12, 10), (27, -4, 12, 10)]
    cy = h - 58
    for i, (dx, dy, rx, ry) in enumerate(sorted(lobes, key=lambda l: l[1])):
        blob(im, cx + dx * (1 if variant == 0 else -1), cy + dy, rx, ry, ramp, 0.1, 3.3, seed=i + variant * 9, speck=0.7)
    im.outline()
    O.ground_shadow(im, cx, h - 2, 20, 3)
    return im


def crater_glass():
    w, h = 240, 136
    im = Img(w, h)
    for y in range(h):
        for x in range(w):
            dx, dy = (x - w / 2) / (w / 2 - 2.0), (y - h / 2) / (h / 2 - 2.0)
            d = dx * dx + dy * dy
            if d > 1:
                continue
            if d > 0.88:
                im.p(x, y, tone('ash', 0.8 + (1.4 if dy < 0 else 0) + (0.5 if _h(x // 3, y // 3) > 0.7 else 0), x, y))
            else:
                t = 0.3 + 2.4 * max(0, 1 - abs(d - 0.45) * 4) * (1 if dx + dy < 0 else 0.25)
                if abs((x - w / 2) * 0.5 + (y - h / 2)) < 3 and d < 0.5:
                    t += 1.6
                if int(d * 14) != int((d + 0.012) * 14) and dx + dy < 0.4:
                    t += 0.7
                im.p(x, y, tone('dark', t, x, y))
    for i in range(22):
        a = i / 22.0 * 2 * math.pi
        x, y = int(w / 2 + (w / 2 - 6) * math.cos(a)), int(h / 2 + (h / 2 - 5) * math.sin(a))
        line(im, x, y, int(x + 10 * math.cos(a)), int(y + 6 * math.sin(a)), RAMP['dark'][1])
    return im


def lamp():
    im = Img(16, 52)
    for y in range(16, 49):
        im.p(7, y, RAMP['slate'][3])
        im.p(8, y, RAMP['slate'][1])
        if y in (22, 23, 40, 41):
            im.p(6, y, RAMP['slate'][2])
            im.p(9, y, RAMP['slate'][1])
    box(im, 4, 47, 8, 4, 'slate', 1.6)
    box(im, 5, 44, 6, 3, 'slate', 2.2)
    for y in range(5, 15):                                # the lantern: four panes under a little roof
        for x in range(3, 13):
            fr = x in (3, 7, 8, 12) or y in (5, 14)
            im.p(x, y, RAMP['slate'][1] if fr else tone('yellow', 3.0 - (y - 5) * 0.1, x, y))
    for y in range(1, 5):
        for x in range(8 - (y + 2), 8 + (y + 2)):
            im.p(x, y, tone('slate', 2.6 - (x - 8) * 0.2, x, y))
    im.p(7, 0, RAMP['gold'][3])
    im.p(8, 0, RAMP['gold'][2])
    line(im, 5, 15, 3, 19, RAMP['slate'][2])
    line(im, 10, 15, 12, 19, RAMP['slate'][1])
    im.outline()
    return im


def signpost():
    im = Img(24, 34)
    box(im, 11, 12, 3, 21, 'wood', 1.7)
    box(im, 1, 2, 22, 13, 'plank', 2.5)
    for x in range(1, 23):
        im.p(x, 2, RAMP['plank'][3])
        im.p(x, 14, RAMP['wood'][0])
    for y in (5, 8, 11):
        for x in range(4, 20):
            if _h(x, y) > 0.3:
                im.p(x, y, RAMP['wood'][0])
    im.outline()
    return im


def bench():
    im = Img(34, 20)
    box(im, 1, 2, 32, 7, 'plank', 2.5, tex=lambda x, y: -0.8 if y == 3 else 0)
    box(im, 1, 10, 32, 4, 'plank', 1.9)
    for x in (3, 28):
        box(im, x, 9, 3, 10, 'slate', 1.4)
    im.outline()
    return im


def reeds():
    im = Img(16, 18)
    for i in range(7):
        x = 1 + i * 2 + int(_h(i, 5) * 2)
        hgt = 9 + int(_h(i, 6) * 7)
        for k in range(hgt):
            im.p(x + (1 if k > hgt - 4 and i % 2 else 0), 17 - k, RAMP['palm'][1 + (k * 3 // hgt)])
        if i % 3 == 0:
            for k in range(3):
                im.p(x, 17 - hgt - k + 2, RAMP['wood'][1])
    return im


def lily():
    im = Img(16, 10)
    for cx, cy in ((4, 4), (11, 6)):
        blob(im, cx, cy, 3, 2, 'palm', 1.5, 3.0)
    im.p(5, 3, RAMP['pink'][3])
    im.p(12, 5, RAMP['white'][3])
    return im


def register(reg):
    reg('lamp', lamp())
    reg('sign', signpost())
    reg('bench', bench(), (2, 1))
    reg('reeds', reeds(), (0, 0), flat=True)
    reg('lily', lily(), (0, 0), flat=True)
    reg('crater_glass', crater_glass(), (0, 0), flat=True)
    B = building
    for i, c in enumerate(('pink', 'teal', 'blue', 'cream', 'yellow', 'pink', 'teal', 'blue')):
        reg('bungalow%d' % i, bungalow(c), (4, 2), door=True)
    reg('clock_tower', clock_tower(), (4, 2), door=True)
    reg('lighthouse', lighthouse(), (3, 2), door=True)
    reg('spectral', tower(9, 8), (8, 3), door=True)
    reg('arena', arena(), (0, 0), door=True)
    reg('trial_dome', dome('white', 5), (5, 2), door=True)
    reg('observatory', dome('teal', 8, slit=True), (8, 3), door=True)
    reg('greenhouse', greenhouse(), (9, 4), door=True)
    reg('mast', mast(), (3, 2), door=True)
    reg('ferry', ferry(), (0, 0))
    reg('works', works(), (14, 4), door=True)
    reg('ruin_wall', ruin_wall(8), (8, 2))
    reg('ruin_wall_s', ruin_wall(5, False), (5, 2))
    reg('ruin_gate', ruin_wall(11, True, gate=True), (11, 2), door=True)
    reg('gate', gate(), (0, 0))
    reg('cave', cave(), (6, 3), door=True)
    reg('fountain', fountain(), (5, 2))
    for c in ('red', 'blue', 'teal', 'purple', 'yellow'):
        reg('stall_' + c, stall(c), (3, 1))
    for c in ('teal', 'orange', 'red'):
        reg('tent_' + c, tent(c), (3, 2))
    reg('bigtree0', bigtree(0), (1, 1))
    reg('bigtree1', bigtree(1, 'jungle'), (1, 1))
    # campus: white plaster and stone, red tile, arcades
    reg('b_lecture', B(11, 'white', 'tile', 'tile', 2, 'pen', arcade=True, dormers=True, double=True), (11, 3), door=True)
    reg('b_class', B(9, 'white', 'tile', 'tile', 2, 'book', arcade=True), (9, 3), door=True)
    reg('b_library', B(13, 'cream', 'tile', 'tile', 3, 'book', arcade=True, trim='blue', dormers=True, double=True, wtex='stone'), (13, 3), door=True)
    reg('b_design', B(9, 'white', 'flat', 'white', 2, 'pen', trim='gold'), (9, 3), door=True)
    reg('b_studio', B(8, 'slate', 'flat', 'slate', 2, 'mic', lit=True, wtex='stone'), (8, 3), door=True)
    reg('b_cafeteria', B(11, 'cream', 'tile', 'tile', 1, 'fork', arcade=True, double=True, chimney=True), (11, 3), door=True)
    reg('b_lounge', B(8, 'cream', 'tile', 'tile', 1, 'game', awn='teal', flowers='pink'), (8, 3), door=True)
    reg('b_council', B(8, 'white', 'tile', 'tile', 2, 'star', trim='blue', arcade=True), (8, 3), door=True)
    reg('b_faculty', B(11, 'cream', 'tile', 'tile', 2, 'eye', arcade=True, dormers=True), (11, 3), door=True)
    reg('b_chancellor', B(8, 'white', 'slate', 'slate', 3, 'star', trim='gold', dormers=True, double=True, wtex='stone'), (8, 3), door=True)
    reg('b_workshop', B(8, 'wood', 'thatch', 'thatch', 1, 'gear', wtex='board', chimney=True, double=True), (8, 3), door=True)
    reg('b_infirmary', B(10, 'white', 'tile', 'teal', 1, 'cross', trim='teal', flowers='white'), (10, 3), door=True)
    reg('b_gym', B(11, 'wood', 'tile', 'slate', 2, 'dumb', wtex='board', double=True), (11, 3), door=True)
    reg('b_pool', B(8, 'white', 'flat', 'white', 1, 'drop', awn='blue'), (8, 3), door=True)
    reg('b_spa', B(8, 'wood', 'slate', 'slate', 1, 'drop', wtex='board', trim='gold', chimney=True), (8, 3), door=True)
    reg('b_store', B(8, 'cream', 'tile', 'tile', 1, 'cards', awn='red', flowers='yellow'), (8, 3), door=True)
    reg('b_theatre', B(10, 'red', 'tile', 'slate', 2, 'mask', trim='gold', double=True, wtex='brick'), (10, 3), door=True)
    reg('b_jobs', B(6, 'blue', 'tile', 'tile', 1, 'pen', arcade=True), (6, 3), door=True)
    reg('b_rare', B(13, 'cream', 'tile', 'blue', 3, 'bed', trim='blue', shutter='blue', wtex='stone', dormers=True, double=True, flowers='pink'), (13, 3), door=True)
    reg('b_umbra', B(11, 'rock', 'slate', 'slate', 3, None, shutter='slate', wtex='stone', door_ramp='dark', dormers=True, chimney=True), (11, 3), door=True)
    reg('b_kitchen', B(8, 'wood', 'thatch', 'thatch', 1, 'fork', wtex='board', chimney=True), (8, 3), door=True)
    # town: painted weatherboard, shutters, flower boxes
    reg('b_cardshop', B(8, 'teal', 'tile', 'slate', 2, 'cards', awn='yellow', wtex='board', flowers='yellow'), (8, 3), door=True)
    reg('b_cafe', B(8, 'yellow', 'tile', 'tile', 2, 'cup', awn='blue', wtex='board', shutter='blue', flowers='pink'), (8, 3), door=True)
    reg('b_bar', B(8, 'wood', 'slate', 'slate', 1, 'mug', wtex='board', lit=True, chimney=True), (8, 3), door=True)
    reg('b_arcade', B(9, 'purple', 'flat', 'purple', 1, 'game', awn='pink', lit=True), (9, 3), door=True)
    reg('b_boutique', B(8, 'pink', 'tile', 'slate', 2, 'hat', awn='purple', wtex='board', flowers='white'), (8, 3), door=True)
    reg('b_pawn', B(6, 'orange', 'tile', 'slate', 2, 'coin', wtex='board', shutter='wood'), (6, 3), door=True)
    reg('b_fish', B(10, 'white', 'flat', 'teal', 1, 'fish', awn='teal', double=True), (10, 3), door=True)
    reg('b_boathouse', B(8, 'dark', 'slate', 'slate', 1, 'anchor', wtex='board', door_ramp='plank', double=True), (8, 3), door=True)
    reg('b_inn', B(10, 'cream', 'tile', 'tile', 2, 'bed', shutter='leaf', chimney=True, trim='wood', flowers='pink', dormers=True), (10, 3), door=True)
    for i, c in enumerate(('blue', 'pink', 'yellow', 'teal', 'cream', 'orange')):
        reg('house%d' % i, B(6, c, 'tile', 'tile' if i % 2 else 'slate', 1 + i % 2, wtex='board', shutter='white' if i % 2 else None, flowers='pink' if i % 3 == 0 else None, chimney=i % 2 == 0), (6, 3))
    reg('b_shed', B(6, 'wood', 'tile', 'tile', 1, wtex='board', door_ramp='plank', double=True), (6, 3), door=True)
    reg('b_cottage', B(6, 'white', 'tile', 'tile', 1, flowers='pink', chimney=True, shutter='blue'), (6, 3))


# ───────────────────────────── landmarks with volume (these replace the flat versions above) ─────────────────────────────
def side_face(im, x0, y0, w, h, ramp, rise, tex=None, t=1.0):
    """The right-hand wall of a block, receding: a parallelogram whose far edge sits `rise` pixels higher. In shade."""
    for x in range(w):
        dy = -int(rise * (x + 1) / w)
        for y in range(h):
            tt = t + (tex(x, y) * 0.6 if tex else 0) - (0.3 if x > w - 3 else 0)
            im.p(x0 + x, y0 + y + dy, tone(ramp, tt, x0 + x, y0 + y + dy))


def clock_tower():
    w, h = 68, 176
    im = Img(w, h)
    fx, fw, sw, rise = 8, 36, 14, 8
    stone = wall_tex('stone')
    box(im, fx, 60, fw, 112, 'white', 2.5, tex=stone)
    side_face(im, fx + fw, 60, sw, 112, 'white', rise, stone, 1.0)
    for yy in (56, 100):                                  # cornices that wrap round the corner
        box(im, fx - 3, yy, fw + 3, 6, 'cream', 2.8)
        side_face(im, fx + fw, yy, sw + 2, 6, 'cream', rise, None, 1.4)
        for x in range(fx - 3, fx + fw):
            im.p(x, yy + 6, RAMP['dark'][2])
    apex = (fx + fw // 2 + 6, 6)                          # pyramid roof: lit front plane, dark right plane
    for y in range(6, 56):
        u = (y - 6) / 50.0
        xl = int(apex[0] + (fx - 4 - apex[0]) * u)
        xm = int(apex[0] + (fx + fw + 1 - apex[0]) * u)
        xr = int(apex[0] + (fx + fw + sw + 3 - apex[0]) * u)
        for x in range(xl, xm):
            im.p(x, y, tone('blue', 2.9 - (0.8 if y % 5 == 4 else 0) - (0.4 if (x + y // 5 * 3) % 6 == 0 else 0) - (x - xl) / max(1, xm - xl) * 0.6, x, y))
        for x in range(xm, xr):
            yy = y - int(rise * (x - xm) / max(1, sw))
            im.p(x, yy, tone('blue', 0.9 - (0.5 if y % 5 == 4 else 0), x, yy))
        im.p(xm, y, RAMP['blue'][3])
    box(im, apex[0] - 1, 0, 2, 8, 'gold', 2.6)
    cx, cy = fx + fw / 2 - 0.5, 80
    blob(im, cx, cy, 13, 13, 'gold', 1.0, 3.0)
    blob(im, cx, cy, 11, 11, 'cream', 2.4, 3.0)
    for a in range(12):
        x, y = cx + 9 * math.sin(a * math.pi / 6), cy - 9 * math.cos(a * math.pi / 6)
        im.p(int(x), int(y), RAMP['dark'][0])
    line(im, int(cx), cy, int(cx), cy - 8, RAMP['dark'][0])
    line(im, int(cx), cy, int(cx) + 6, cy + 4, RAMP['dark'][0])
    for yy in range(74, 88):                              # a second, foreshortened clock face on the side
        for x in range(fx + fw + 3, fx + fw + sw - 3):
            dy = -int(rise * (x - fx - fw) / sw)
            if ((x - fx - fw - sw / 2) / 4.0) ** 2 + ((yy - 80) / 7.0) ** 2 <= 1:
                im.p(x, yy + dy, RAMP['cream'][1])
    win(im, fx + 12, 112, 12, 16, arch=True)
    for yy in (116, 142):
        for x in range(fx + fw + 4, fx + fw + sw - 4):
            dy = -int(rise * (x - fx - fw) / sw)
            for k in range(12):
                im.p(x, yy + k + dy, RAMP['slate'][0])
    door(im, fx + 10, 146, 16, 24)
    for k in range(3):
        for x in range(fx + 10, fx + 26):
            im.p(x, 146 + k, RAMP['dark'][1])
    for k in range(2):
        for x in range(fx + 5 - k * 2, fx + 31 + k * 2):
            im.p(x, 172 + k * 2, RAMP['cobble'][3])
            im.p(x, 173 + k * 2, RAMP['cobble'][1])
    im.outline()
    return im


def tower(floors=9, wt=8):
    fw, sw, rise = wt * T - 28, 28, 14
    w = fw + sw + 8
    body = floors * 22 + 44
    h = 40 + body + 12
    im = Img(w, h)
    fx, fy = 4, 40
    plaster = wall_tex('plaster')
    box(im, fx, fy, fw, body, 'white', 2.6, tex=plaster)
    side_face(im, fx + fw, fy, sw, body, 'white', rise, plaster, 1.1)
    for f in range(floors):
        y = fy + 8 + f * 22
        for i in range((fw - 8) // 16):
            win(im, fx + 8 + i * 16, y, 10, 13, lit=(f * 3 + i) % 7 == 0)
        for x in range(fx, fx + fw):                      # balcony slab, its glass front and the shadow under it
            im.p(x, y + 16, RAMP['white'][3])
            im.p(x, y + 17, RAMP['gold'][2])
            im.p(x, y + 18, RAMP['dark'][2])
            if x % 2:
                im.p(x, y + 19, RAMP['dark'][2])
        box(im, fx + 2, y + 11, fw - 4, 5, 'glass', 2.8)
        for i in range(3):                                # windows on the side, foreshortened
            x0 = fx + fw + 4 + i * 8
            dy = -int(rise * (x0 - fx - fw) / sw)
            for yy in range(11):
                for xx in range(4):
                    im.p(x0 + xx, y + yy + dy, RAMP['glass'][1 if yy > 2 else 0])
        for x in range(sw):
            dy = -int(rise * (x + 1) / sw)
            im.p(fx + fw + x, y + 17 + dy, RAMP['gold'][0])
    # the roof terrace seen from above: gold coping, a deck, and the little pool the tower is known for
    for x in range(fw + sw):
        skew = -int(rise * max(0, x - fw) / sw)
        for y in range(-rise, 1):
            pass
    for y in range(rise + 1):
        x0 = fx + int(sw * y / rise) * 0
        for x in range(fw):
            xx = fx + x + int(sw * (rise - y) / rise)
            yy = fy - rise + y - 1
            t = 2.4 - (0.7 if (x // 8 + y // 3) % 2 else 0)
            c = tone('cream', t, xx, yy)
            if 10 < x < fw - 26 and 3 < y < rise - 2:
                c = tone('sea', 2.2 + (0.8 if (x + y) % 5 == 0 else 0), xx, yy)
            if y in (0, rise) or x in (0, 1, fw - 1, fw - 2):
                c = RAMP['gold'][3 if y == 0 or x < 2 else 1]
            im.p(xx, yy, c)
    for i in range(5):                                    # gilded finials along the front edge
        box(im, fx + 2 + i * (fw - 8) // 4, fy - 8, 4, 8, 'gold', 2.7)
    by = fy + body
    for y in range(by - 38, by):                          # glass lobby
        for x in range(fx + fw // 2 - 30, fx + fw // 2 + 30):
            fr = (x - fx - fw // 2) % 15 == 0 or y in (by - 38, by - 1)
            im.p(x, y, RAMP['gold'][2] if fr else tone('glass', 1.2 + (1.4 if (x + y) % 13 < 4 else 0), x, y))
    door(im, fx + fw // 2 - 11, by - 28, 22, 26, 'glass', arch=False, double=True)
    px0 = fx + fw // 2 - 40                               # a canopy standing out over the entrance
    for k in range(8):
        for x in range(px0 + k, px0 + 80 + k):
            im.p(x, by - 46 + k - 8 + 8, tone('gold', 3.0 - k * 0.25, x, k)) if k < 5 else im.p(x, by - 46 + k, RAMP['gold'][0])
    for y in range(by - 38, by - 30):
        for x in range(px0 + 8, px0 + 80):
            if (x + y) % 2 == 0:
                im.p(x, y, RAMP['dark'][2])
    for cx_ in (px0 + 3, px0 + 74):
        box(im, cx_, by - 38, 4, 38, 'gold', 2.4)
    for k in range(3):
        for x in range(fx + fw // 2 - 18 - k * 3, fx + fw // 2 + 18 + k * 3):
            im.p(x, by + k * 3, RAMP['cobble'][3])
            im.p(x, by + k * 3 + 1, RAMP['cobble'][2])
            im.p(x, by + k * 3 + 2, RAMP['cobble'][0])
    im.outline()
    return im


def greenhouse():
    w, h = 152, 104
    im = Img(w, h)
    hr = 46
    for y in range(hr, 96):                               # glass walls on a brick footing
        for x in range(4, w - 4):
            frame = (x - 4) % 12 == 0 or y in (hr, hr + 1) or y % 17 == 6
            t = 1.2 + (1.5 if (x + y) % 17 < 5 else 0) - (x / w) * 0.7
            im.p(x, y, RAMP['white'][3 if x < w * 0.6 else 2] if frame else tone('glass', t, x, y))
    for i in range(11):
        blob(im, 14 + i * 12, 82 - (i % 3) * 4, 5, 7 + (i % 2) * 3, 'leaf' if i % 3 else 'palm', 0.6, 3.0, i, 0.6)
        if i % 2:
            im.p(14 + i * 12, 73, RAMP['pink'][3])
    for y in range(90, 97):
        for x in range(3, w - 3):
            im.p(x, y, tone('brick', (2.8 if y == 90 else 1.8) - (0.8 if (x + y // 3 * 4) % 8 == 0 else 0), x, y))
    back, hp_ = 9, 34                                     # a hipped glass roof: four planes of different brightness
    for y in range(hr):
        for x in range(w):
            if y < back:
                plane = 'B' if hp_ * (y / back) <= x <= w - 1 - hp_ * (y / back) else ('L' if x < w / 2 else 'R')
            else:
                u = (y - back) / (hr - back - 1.0)
                plane = 'L' if x < hp_ * (1 - u) else 'R' if x > w - 1 - hp_ * (1 - u) else 'F'
            t = {'B': 3.0, 'F': 2.1, 'L': 2.8, 'R': 0.9}[plane]
            grid = (x % 12 == 4) or (y % 9 == 0) if plane in ('F', 'B') else ((x + y) % 10 == 0)
            if (x * 2 + y) % 23 < 4 and plane == 'F':
                t += 0.9                                  # reflections
            im.p(x, y, RAMP['white'][3 if plane != 'R' else 1] if grid else tone('glass', t, x, y))
    for x in range(hp_, w - hp_):
        im.p(x, back, RAMP['white'][3])
        im.p(x, back - 1, RAMP['white'][3])
    for y in range(hr, hr + 5):
        for x in range(4, w - 4):
            if y < hr + 2 or (x + y) % 2 == 0:
                im.p(x, y, RAMP['slate'][1])
    door(im, w // 2 - 9, 68, 18, 26, 'glass', arch=False, double=True)
    for k in range(2):
        for x in range(w // 2 - 14 - k * 2, w // 2 + 14 + k * 2):
            im.p(x, 97 + k * 3, RAMP['cobble'][3])
            im.p(x, 98 + k * 3, RAMP['cobble'][1])
    im.outline()
    return im


def works():
    w, h = 224, 150
    im = Img(w, h)
    brick = wall_tex('brick')
    hr, fw = 58, 196
    box(im, 2, hr, fw, 86, 'brick', 2.1, tex=brick)
    side_face(im, 2 + fw, hr, 24, 86, 'brick', 12, brick, 0.9)
    # sawtooth roof seen from above: bands of slate slope and north-light glass, running back from the eaves
    for y in range(8, hr):
        band = (y - 8) % 17
        for x in range(0, fw + 6):
            xx = x + int(24 * (hr - y) / 50.0)            # the roof runs back to the right, like the side wall
            yy = y - int(12 * (hr - y) / 50.0 * 0)
            if band < 5:
                c = RAMP['white'][2] if x % 14 == 0 else tone('glass', 2.2 + (0.8 if (x + y) % 9 < 2 else 0) - (0.9 if _h(x // 14, y // 17) > 0.7 else 0), xx, yy)
            elif band == 5:
                c = RAMP['dark'][1]
            else:
                c = tone('slate', 2.8 - (band - 6) * 0.14 - (0.6 if (x + band * 3) % 9 == 0 else 0), xx, yy)
            im.p(xx, yy, c)
    for x in range(fw + 6):
        im.p(x, hr - 1, RAMP['slate'][0])
        im.p(x, hr - 2, RAMP['slate'][3])
    box(im, 164, 0, 16, 60, 'brick', 2.2, tex=brick)      # the stack, with its side in shade
    side_face(im, 180, 0, 7, 60, 'brick', 3, brick, 0.8)
    box(im, 162, 0, 20, 5, 'cobble', 2.4)
    for y in range(hr, hr + 7):
        for x in range(2, 2 + fw):
            if y < hr + 3 or (x + y) % 2 == 0:
                im.p(x, y, RAMP['dark'][2])
    for i in range(6):
        if i == 3:
            continue
        wx = 12 + i * 31
        for yy in range(30):
            for xx in range(20):
                fr = xx % 5 == 0 or yy % 10 == 0
                broken = _h(i * 7 + xx // 5, yy // 10) > 0.7
                im.p(wx + xx, hr + 16 + yy, RAMP['slate'][2] if fr else (RAMP['dark'][1] if broken else tone('glass', 1.0 + (1 if (xx + yy) % 7 < 2 else 0), xx, yy)))
        for xx in range(-1, 21):
            im.p(wx + xx, hr + 46, RAMP['cream'][2])
            im.p(wx + xx, hr + 47, RAMP['dark'][2])
        for xx in range(20):
            im.p(wx + xx, hr + 16, RAMP['dark'][1])
    door(im, 102, 114, 28, 30, 'slate', arch=False, double=True)
    for i in range(190):                                  # the jungle is taking it back
        x, y = int(_h(i, 61) * (fw - 6)) + 3, hr + int(_h(i, 62) ** 2 * 84)
        if im.get(x, y)[3]:
            for k in range(2 + int(_h(i, 63) * 6)):
                im.p(x + (k % 3 == 0), y + k, RAMP['leaf'][1 + (i + k) % 3])
    im.outline()
    return im


_flat_gate, _flat_ruin, _flat_stall, _flat_dome, _flat_arena, _flat_ferry = gate, ruin_wall, stall, dome, arena, ferry


def gate():
    im = _flat_gate()
    stone = wall_tex('stone')
    for x0 in (4, 116):                                   # each pier gets a shaded side and a lit cap
        for y in range(31, 108):
            for x in range(x0 + 32, x0 + 40):
                im.p(x, y, tone('rock', 0.8 + stone(x, y) * 0.5, x, y))
        for x in range(x0 - 3, x0 + 43):
            im.p(x, 24, RAMP['slate'][3])
            im.p(x, 31, RAMP['dark'][1])
    return im


def ruin_wall(wt=6, mosaic=True, gate=False):
    im = _flat_ruin(wt, mosaic, gate)
    w = im.w
    for x in range(2, w - 2):                             # the top of the wall has thickness: a lit band along the broken edge
        top = next((y for y in range(im.h) if im.get(x, y)[3] and im.get(x, y)[:3] != OUTLINE), None)
        if top is None:
            continue
        for k in range(5):
            im.p(x, top + k, tone('rock', 3.0 - k * 0.15 - (0.6 if (x + k) % 7 == 0 else 0), x, top + k))
        im.p(x, top + 5, RAMP['dark'][1])
        if x % 2:
            im.p(x, top + 6, RAMP['dark'][1])
    for y in range(12, im.h - 2):                         # and its right end is in shade
        for x in range(w - 8, w - 2):
            if im.get(x, y)[3] and im.get(x, y)[:3] != OUTLINE:
                im.p(x, y, tone('rock', 0.6 - (0.4 if y % 8 == 0 else 0), x, y))
    return im


def stall(col='red'):
    w, h = 60, 62
    im = Img(w, h)
    for x in (5, 51):
        box(im, x, 22, 3, 38, 'wood', 2.0)
    box(im, 5, 42, 50, 18, 'plank', 1.9, tex=wall_tex('board'))     # counter front
    for y in range(34, 42):                                           # counter top, seen from above
        for x in range(3, 57):
            im.p(x, y, tone('plank', 3.0 - (0.5 if x % 9 == 0 else 0) - (0.8 if x > 50 else 0), x, y))
    for i in range(9):
        blob(im, 9 + i * 5, 36, 3, 3, ['orange', 'red', 'yellow', 'leaf', 'pink', 'blue', 'orange', 'purple', 'red'][i], 1.0, 3.0)
    for y in range(2, 24):                                # the canopy: its sloping top, then the hanging front edge
        for x in range(0, 60):
            stripe = (x // 6) % 2 == 0
            if y < 16:
                t = 3.1 - y * 0.06 - (x / w) * 0.5
            else:
                t = 1.9 - (x / w) * 0.4
                if y >= 21 and (x // 3) % 2:
                    continue
            im.p(x, y, tone(col if stripe else 'white', t, x, y))
    for x in range(60):
        im.p(x, 16, RAMP['dark'][2] if x % 2 else RAMP[col][0])
    for y in range(24, 30):                               # canopy shade on the back of the stall
        for x in range(8, 52):
            if (x + y) % 2 == 0:
                im.p(x, y, RAMP['dark'][2])
    im.outline()
    return im


def dome(ramp='white', wt=5, slit=False):
    im = _flat_dome(ramp, wt, slit)
    w, h = im.w, im.h
    for y in range(h - 32, h - 2):                        # the drum is round: it turns into shade on the right
        for x in range(4, w - 4):
            c = im.get(x, y)
            if c[3] and c[:3] != OUTLINE:
                u = (x - 4) / (w - 8.0)
                if u > 0.78 or (u > 0.62 and (x + y) % 2 == 0):
                    im.p(x, y, tone('cobble', 0.6, x, y))
                elif u < 0.1:
                    im.p(x, y, tone('cobble', 3.0, x, y))
    for x in range(4, w - 4):                             # a ledge where the dome sits on the drum
        im.p(x, h - 33, RAMP['white'][3 if x < w * 0.6 else 1])
        im.p(x, h - 32, RAMP['dark'][2])
    return im


def arena():
    im = _flat_arena()
    w = im.w
    cx, cy, rx, ry = w / 2, 92, w / 2 - 3, 86.0
    for y in range(im.h):
        for x in range(w):
            dx, dy = (x - cx) / rx, (y - cy) / ry
            d = dx * dx + dy * dy
            c = im.get(x, y)
            if not c[3] or c[:3] == OUTLINE:
                continue
            if 0.24 < d < 0.70 and dx < -0.2 and (dx * dx / 0.5 + (dy + 0.1) ** 2 / 0.6) > 0.55 and (x + y) % 2 == 0:
                im.p(x, y, RAMP['blue'][0])               # the west stand lies in the shadow of its own wall
            if 0.70 <= d < 0.80 and dy < 0.1:
                im.p(x, y, tone('white', 3.0 - (dx + 1) * 0.5, x, y))      # the top of the outer wall, lit
            if 0.80 <= d <= 1.0 and dy < 0.05 and dx > 0.25 and (x + y) % 2 == 0:
                im.p(x, y, RAMP['white'][0])
    return im


def ferry():
    im = _flat_ferry()
    for y0, x0, x1 in ((38, 46, 276), (12, 80, 210)):     # each deck has a floor you can see from above
        for y in range(y0, y0 + 5):
            for x in range(x0, x1):
                im.p(x, y, tone('plank', 2.9 - (0.6 if x % 7 == 0 else 0) - (y - y0) * 0.1, x, y))
        for x in range(x0, x1):
            im.p(x, y0 - 1, RAMP['white'][3])
            if x % 6 == 0:
                im.p(x, y0 - 2, RAMP['white'][3])
                im.p(x, y0 - 3, RAMP['white'][3])
            im.p(x, y0 - 4, RAMP['white'][2])
    for y in range(44, 76):                               # the superstructure turns into shade aft
        for x in range(252, 270):
            c = im.get(x, y)
            if c[3] and (x + y) % 2 == 0 and c[:3] != OUTLINE:
                im.p(x, y, RAMP['white'][1])
    for y in range(4, 42):
        for x in range(236, 244):
            if im.get(x, y)[3]:
                im.p(x, y, RAMP['blue'][0])               # funnel side
    return _gangway(im)


GANGWAY = 14                                               # pixels the gangway reaches out past the bow (areas.py lays its end on the jetty)


def _gangway(ship):
    """Round 7: the ferry lay with open water between her bow and the jetty and no way aboard. Now the last panel of the
    bow rail stands open and a gangway runs from the foredeck out over the bow to the jetty: planks on two bearers, a post
    at either end, a rope between them."""
    im = Img(ship.w + GANGWAY, ship.h)
    im.paste(ship, 0, 0)
    px = im.im.load()
    for y in range(64, 75):                               # the rail's last panel is taken out
        for x in range(313, 327):
            px[x, y] = (0, 0, 0, 0)
    im.px = px
    for y in range(66, 75):                               # the rail ends in a post
        im.p(311, y, OUTLINE); im.p(312, y, RAMP['white'][3]); im.p(313, y, OUTLINE)
    x0, x1 = 315, im.w - 1
    for x in range(x0, x1 + 1):
        im.p(x, 73, OUTLINE if x in (x0, x1) else RAMP['plank'][1] if (x - x0) % 4 == 3 else RAMP['plank'][3])
        im.p(x, 74, OUTLINE if x in (x0, x1) else RAMP['plank'][1] if (x - x0) % 4 == 3 else RAMP['plank'][2])
        im.p(x, 75, RAMP['wood'][0] if x > 329 else OUTLINE)
        if x > 330:
            im.p(x, 76, OUTLINE)
    for xp in (x0 + 2, x1 - 2):                           # the posts and the rope
        for y in range(65, 73):
            im.p(xp, y, RAMP['wood'][2] if y > 65 else RAMP['wood'][3]); im.p(xp + 1, y, RAMP['wood'][0])
    n = (x1 - 2) - (x0 + 4)
    for i in range(n + 1):
        im.p(x0 + 4 + i, 66 + int(round(2.4 * math.sin(math.pi * i / float(n)))), RAMP['cream'][2] if i % 3 else RAMP['cream'][0])
    return im


def arena():
    """The Great Arena at its real size: a stadium that fills most of its map."""
    w, h = 640, 452
    im = Img(w, h)
    cx, cy = w / 2, 196.0
    rx, ry = w / 2 - 4, 188.0
    wallh = 64                                            # height of the outer wall below the rim, in pixels
    for y in range(h):
        for x in range(w):
            dx = (x - cx) / rx
            if abs(dx) > 1:
                continue
            rim = cy + ry * math.sqrt(1 - dx * dx)        # the front rim of the bowl at this column
            dy = (y - cy) / ry
            d = dx * dx + dy * dy
            if d <= 1:
                if d > 0.86:                              # the walkway on top of the outer wall
                    t = 2.9 - (dx + 1) * 0.45 - (0.7 if int(math.atan2(dy, dx) * 40) % 4 == 0 else 0)
                    im.p(x, y, tone('white', t, x, y))
                elif d > 0.80:                            # parapet in shade on the inside
                    im.p(x, y, tone('white', 1.2 - (dx + 1) * 0.3, x, y))
                elif d > 0.20:                            # the stands: rings of seats, aisles, coloured blocks
                    r = math.sqrt(d)
                    ring = int(r * 46)
                    ang = math.atan2(dy, dx)
                    sector = int((ang + math.pi) / (2 * math.pi) * 16)
                    aisle = ((ang + math.pi) / (2 * math.pi) * 16) % 1.0 < 0.06
                    ramp = ('blue', 'blue', 'red', 'blue', 'blue', 'gold', 'blue', 'blue')[sector % 8]
                    t = 0.9 + (ring % 2) * 1.1 - dx * 0.45 - dy * 0.45
                    if aisle:
                        im.p(x, y, tone('white', 1.8 - dx * 0.4, x, y))
                    elif ring % 9 == 0:
                        im.p(x, y, tone('cobble', 2.0 - dx * 0.5, x, y))      # a cross walk
                    else:
                        im.p(x, y, tone(ramp, t, x, y))
                    if dx < -0.15 and r > 0.55 and (dx * dx / 0.62 + (dy + 0.12) ** 2 / 0.7) > 0.62 and (x + y) % 2 == 0:
                        im.p(x, y, RAMP['dark'][3])       # the west stand lies in the shadow of the wall
                elif d > 0.17:
                    im.p(x, y, tone('white', 2.6 - dx - dy, x, y))             # barrier round the floor
                else:                                     # the floor
                    t = 2.5 - dx * 1.2 - dy * 1.2 - (0.5 if (x // 12 + y // 8) % 2 else 0)
                    im.p(x, y, tone('cobble', t, x, y))
            elif y > cy and y < rim + wallh:              # the outer wall, seen from the front
                z = (y - rim) / wallh                     # 0 at the rim, 1 at the ground
                a = math.asin(max(-1, min(1, dx)))
                bay = (a + 1.6) * 16
                u = bay % 1.0
                t = 2.7 - (dx + 1) * 0.7
                if u < 0.12 or u > 0.88:
                    t += 0.5                              # pilasters
                elif (0.10 < z < 0.40 or 0.52 < z < 0.90):
                    top = 0.10 if z < 0.5 else 0.52
                    arch = (z - top) < 0.08 and abs(u - 0.5) > 0.3 - (z - top) * 2
                    if not arch:
                        im.p(x, y, tone('slate', 0.2 if u < 0.42 else 0.9, x, y))   # arch opening, lit on its far reveal
                        continue
                if abs(z - 0.46) < 0.03 or z < 0.05:
                    t += 0.7
                if z > 0.94:
                    t -= 1.0
                im.p(x, y, tone('white', t, x, y))
    # the duel stage in the middle of the floor
    sx, sy = int(cx) - 54, int(cy) - 30
    for y in range(56):
        for x in range(108):
            c = tone('slate', 1.8 - (0.6 if (x // 9 + y // 7) % 2 else 0), x, y)
            if y > 47:
                c = tone('slate', 0.5, x, y)
            if x in (0, 1, 106, 107) or y in (0, 1, 46, 47):
                c = RAMP['teal'][3] if x < 54 else RAMP['pink'][3]
            im.p(sx + x, sy + y, c)
    for k, col in ((0, 'teal'), (1, 'pink')):
        bx = sx + 14 + k * 56
        box(im, bx, sy + 14, 24, 14, col, 2.4)
        for i in range(3):
            box(im, bx + 2 + i * 7, sy + 17, 5, 7, 'white', 2.8)
    line(im, sx + 54, sy + 2, sx + 54, sy + 46, RAMP['white'][3])
    for i in range(4):                                    # light pylons at the corners of the stage
        px_, py_ = sx - 10 + (i % 2) * 124, sy - 14 + (i // 2) * 58
        box(im, px_, py_, 4, 22, 'slate', 2.2)
        box(im, px_ - 2, py_ - 4, 8, 5, 'yellow', 3.0)
    import w7_arena; w7_arena.bowl(im, cx, cy, rx, ry)   # stands, floor and stage in detail (replaces the flat bowl above)
    # banners and flags along the rim
    for i in range(18):
        a = math.pi * (i + 0.5) / 18
        fx_, fy_ = int(cx - rx * 0.97 * math.cos(a)), int(cy - ry * 0.97 * math.sin(a))
        line(im, fx_, fy_, fx_, fy_ - 16, RAMP['slate'][2])   # the mast only: its cloth waves at run time (c5_flags.py, map-anim.js)
    # the grand entrance: a flight of steps, three doors under a pediment, long banners either side
    ex, ey = int(cx), int(cy + ry + wallh)
    for col, bx, by in arena_banners():                   # the rods only, on two brackets: the banners hang free and move (c5_flags.py, map-anim.js)
        for x in range(bx - 2, bx + 16):
            im.p(x, by - 3, RAMP['slate'][3 if x < bx + 9 else 2])
            im.p(x, by - 2, RAMP['slate'][0])
        for x in (bx - 3, bx + 16):
            im.p(x, by - 4, RAMP['gold'][3]); im.p(x, by - 3, RAMP['gold'][2]); im.p(x, by - 2, RAMP['gold'][1])
        for x in (bx + 1, bx + 12):
            im.p(x, by - 5, RAMP['slate'][0]); im.p(x, by - 4, RAMP['slate'][1])
    box(im, ex - 52, ey - 62, 104, 62, 'cream', 2.6, tex=wall_tex('stone'))
    for k in range(18):
        for x in range(ex - 60 + k * 3, ex + 60 - k * 3):
            im.p(x, ey - 63 - k, tone('cream', 3.0 if x < ex else 1.6, x, k))
    for x in range(ex - 60, ex + 60):
        im.p(x, ey - 63, RAMP['white'][3])
        im.p(x, ey - 62, RAMP['dark'][2])
    for i in range(4):
        box(im, ex - 50 + i * 32, ey - 60, 6, 60, 'white', 2.8)
    for i in range(3):
        door(im, ex - 40 + i * 32, ey - 32, 18, 30, 'dark', double=True)
    blob(im, ex, ey - 74, 6, 6, 'gold', 1.4, 3.2)
    for k in range(5):
        for x in range(ex - 62 - k * 5, ex + 62 + k * 5):
            im.p(x, ey + k * 3, RAMP['cobble'][3])
            im.p(x, ey + k * 3 + 1, RAMP['cobble'][2])
            im.p(x, ey + k * 3 + 2, RAMP['cobble'][0])
    im.outline()
    return _arena_shadow(im, cx, cy, rx, ry, wallh)


ARENA_GEO = (320.0, 196.0, 316.0, 188.0, 64)              # cx, cy, rx, ry, height of the wall: as in arena()


def arena_banners():
    """The six banners at the entrance, three either side of the porch (none behind it): -> [(colour, x, y)], the top
    left corner of each cloth (14 x 40) in the arena's own picture. They follow the round of the wall."""
    cx, cy, rx, ry, wallh = ARENA_GEO
    out = []
    for col, dx in zip(('gold', 'red', 'blue', 'blue', 'red', 'gold'), (-162, -118, -74, 60, 104, 148)):
        bx = int(cx) + dx
        out.append((col, bx, int(cy + ry * math.sqrt(1 - ((bx + 7 - cx) / rx) ** 2)) + wallh - 60))
    return out


def _arena_shadow(im, cx, cy, rx, ry, wallh):
    """The shadow of the drum, as SHADOW marker pixels (the atlas dithers them): a cylinder wallh pixels high standing on
    the ground ellipse (cx, cy + wallh, rx, ry), lit as every cast shadow (m3.LIGHT). The generic objects.cast() took each
    pixel's height from its distance to the bottom edge of the sprite, which for a bowl seen from above made the far rim
    400 px tall and threw a shadow far into the grass behind and beside the arena (Befund 7.12.2026). Both sides are padded
    alike, so the anchor (the middle of the sprite) stays on the middle of the arena."""
    import numpy as np
    import m3 as _m3
    lx, ly = _m3.LIGHT
    E = int(math.ceil(abs(lx) * wallh)) + 2
    out = Img(im.w + 2 * E, im.h)
    out.paste(im, E, 0)
    X, Y = np.meshgrid(np.arange(out.w, dtype=float) - E, np.arange(out.h, dtype=float))
    sh = np.zeros(X.shape, dtype=bool)
    for z in range(wallh + 1):
        sh |= ((X - z * lx - cx) / rx) ** 2 + ((Y - z * ly - (cy + wallh)) / ry) ** 2 <= 1
    px = out.im.load()
    for y, x in zip(*np.nonzero(sh)):
        if not px[int(x), int(y)][3]:
            px[int(x), int(y)] = _m3.SHADOW
    out.px = px
    return out
