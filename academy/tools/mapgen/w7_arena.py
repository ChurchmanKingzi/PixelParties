# -*- coding: utf-8 -*-
"""The inside of the Great Arena (big.arena): stands, floor and duel stage in detail.

big.arena() draws the drum, the rim, the flags and the entrance; bowl() repaints everything inside the parapet
(d <= 0.80 of the rim ellipse) and nothing else, so the outline of the sprite, its anchor, its shadow and the cells
areas.py blocks stay exactly as they were. All of it is blocked ground on the map - nothing here is walked on.

What is drawn (light from the top left, graded with a 4x4 Bayer dither between neighbouring ramp tones, no alpha):
  stands   two tiers of single rows - riser, seat shells, seat backs - with stairways (steps, hand rail in the upper
           tier), a concourse between the tiers with railing, tunnel mouths and block plates, fan blocks in red and
           gold with banners, the shadow of the rim wall across the north-west ranks
  barrier  boards with advertising panels round the floor, two players' tunnels (west and east)
  floor    stone slabs with joints, worn sandy patches, a dashed ring and the marked duel zone, the pools of light and
           the shadows of the four masts, benches
  stage    a raised platform with kerb, front face and steps, two play mats with card zones, decks and discard piles,
           life point displays, the referee's desk, the scoreboard, masts with lamps and speakers
"""
import math
from pal import RAMP

B4 = ((0, 8, 2, 10), (12, 4, 14, 6), (3, 11, 1, 9), (15, 7, 13, 5))


def tn(ramp, t, x, y):
    """Colour of a ramp at the fractional position t, graded with the 4x4 Bayer matrix."""
    r = RAMP[ramp]
    t = max(0.0, min(len(r) - 1.0, t))
    i = int(t)
    if i >= len(r) - 1:
        return r[-1]
    return r[i + 1] if (t - i) > (B4[y & 3][x & 3] + 0.5) / 16.0 else r[i]


def hsh(a, b, s=0):
    n = (a * 374761393 + b * 668265263 + s * 2147483647) & 0xffffffff
    n = (n ^ (n >> 13)) * 1274126177 & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff) / 65535.0


SECT = ('blue', 'blue', 'red', 'blue', 'blue', 'thatch', 'blue', 'blue')   # mustard, not 'gold': gold and yellow stay lit at night (phases.EMIT)
ADS = ('white', 'teal', 'thatch', 'white', 'red', 'pink', 'white', 'blue')
R_FLOOR, R_BARR, R_LOW, R_CONC, R_TOP = 0.410, 0.447, 0.640, 0.688, 0.8945
PITCH = 0.0268


def bowl(im, cx, cy, rx, ry):
    w, h = im.w, im.h
    sx, sy = int(cx) - 54, int(cy) - 30                   # the stage, where big.arena had it
    masts = [(sx - 9 + (i % 2) * 125, sy - 2 + (i // 2) * 60) for i in range(4)]   # foot of each mast

    def rimshade(x, y):
        """How deep the point lies in the shadow of the rim wall (0, half, full)."""
        def out(ox, oy):
            return ((x - ox - cx) / rx) ** 2 + ((y - oy - cy) / ry) ** 2 > 0.80
        if out(24, 16):
            return 1.25
        if out(42, 27):
            return 0.6
        return 0.0

    for y in range(h):
        for x in range(w):
            dx, dy = (x - cx) / rx, (y - cy) / ry
            d = dx * dx + dy * dy
            if d > 0.80:
                continue
            r = math.sqrt(d)
            ang = math.atan2(dy, dx)
            lit = 0.7 * (math.cos(ang) + math.sin(ang))   # > 0: the face towards the middle looks at the light
            loc = math.hypot(rx * math.sin(ang), ry * math.cos(ang))          # pixels per radian here
            pr = math.hypot(rx * math.cos(ang), ry * math.sin(ang))           # pixels per unit of r here
            sh = rimshade(x, y)
            a16 = (ang + math.pi) / (2 * math.pi) * 16
            sector = int(a16) % 16
            da = min(a16 % 1.0, 1 - a16 % 1.0) * (2 * math.pi / 16) * r * loc  # px to the nearest stairway
            dm = abs(a16 % 1.0 - 0.5) * (2 * math.pi / 16) * r * loc           # px to the middle of the block
            ramp = SECT[sector % 8]
            if r >= R_BARR:
                # ───────────── stands ─────────────
                if R_LOW <= r < R_CONC:                   # the concourse between the tiers
                    f = (r - R_LOW) / (R_CONC - R_LOW)
                    s = int(ang * r * loc)
                    if f < 0.16:                          # railing towards the lower tier
                        c = tn('white', (3.0 if s % 7 else 1.4) - sh, x, y)
                    elif f > 0.78:                        # the wall of the upper tier, tunnel mouths in every block
                        if dm < 6:
                            c = tn('dark', 1.0 + (1.2 if dm > 4 else 0), x, y)
                        elif dm < 8:
                            c = tn('white', 2.9 - sh, x, y)
                        elif 11 < dm < 17 and 0.82 < f < 0.97:   # block plate
                            c = RAMP['white'][3] if int(dm) % 2 else RAMP[ramp][1]
                        else:
                            c = tn('white', 1.5 + lit * 0.9 - sh, x, y)
                    else:
                        t = 2.2 + lit * 0.35 - (0.9 if f > 0.62 else 0) - sh   # paving, in the shade under the wall
                        if s % 11 == 0:
                            t -= 0.8
                        c = tn('cobble', t, x, y)
                else:
                    base = R_BARR if r < R_LOW else R_CONC
                    upper = r >= R_CONC
                    row = int((r - base) / PITCH)
                    f = (r - base) / PITCH - row
                    rc = base + (row + 0.5) * PITCH
                    grade = (r - R_BARR) / (R_TOP - R_BARR)                   # the ranks rise towards the rim
                    if da < 3.6:                          # a stairway
                        if upper and da < 0.7:
                            c = tn('slate', 1.6 - sh, x, y)                   # hand rail down the middle
                        elif da > 2.8:
                            c = tn('slate', 2.2 + lit * 0.5 - sh, x, y)       # cheek of the stair
                        else:
                            c = tn('white', (3.0 if f > 0.45 else 1.5) + lit * 0.5 - sh, x, y)
                    elif f < 0.26:                        # riser: lit where it looks at the light, else in its own shade
                        c = tn('cobble', 1.5 + lit * 1.4 - sh, x, y)
                    else:
                        s = ang * rc * math.hypot(rx * math.sin(ang), ry * math.cos(ang)) / max(rc, 0.01) * rc
                        k = int(s // 6)
                        m = s - k * 6
                        col = ramp
                        if ramp == 'blue' and upper and row in (3, 4) and 9 < dm:   # a band of white seats in the blue blocks
                            col = 'white'
                        if ramp != 'blue' and (row + k) % 5 == 0:
                            col = 'white' if ramp == 'red' else 'cream'      # the fan blocks carry their colours in the seats
                        t = 1.7 + grade * 0.9 + lit * 0.45 + (hsh(k, row, sector) - 0.5) * 0.3 - sh
                        if f > 0.74:                      # seat backs
                            t -= 0.9 - lit * 0.5
                        elif m < 1.0:                     # gap between two shells
                            t -= 1.3
                        elif m < 2.2 and f < 0.5:
                            t += 0.7                      # shine on the shell
                        if col == 'white':
                            t = min(t + 0.6, 3.0 - sh * 0.8)
                        c = tn(col, t, x, y)
                    if upper and row >= 6 and 4 < dm < 13 and ramp != 'blue' and da >= 3.6:   # fan banners over the top rows
                        u = int(dm) % 4
                        c = tn(('white', 'red') if ramp == 'red' else ('blue', 'yellow'), 0, x, y) if False else \
                            RAMP['white' if u < 2 else ramp][3 if u < 2 else 2]
                    if upper and row >= 7 and ramp == 'blue' and sector % 2 == 0 and dm < 7:   # block flags of the blue ranks
                        c = RAMP['teal'][3] if (int(dm) + row) % 2 else RAMP['white'][3]
                # the players' tunnels cut through the lower tier in the west and the east
                if r < R_LOW and abs(y - cy) < 13:
                    if abs(y - cy) >= 10:
                        c = tn('white', 2.8 - (1.2 if y > cy else 0) - sh, x, y)   # side walls
                    else:
                        g = (r - R_BARR) / (R_LOW - R_BARR)
                        c = tn('cobble', 1.9 - g * 1.9 - (0.7 if (y - cy) < -5 else 0), x, y) if g < 0.8 else RAMP['dark'][1]
                        if abs(y - cy) < 1 and g < 0.8:
                            c = RAMP['cobble'][3] if x % 6 < 3 else c
                im.p(x, y, c)
                continue
            if r >= R_FLOOR:
                # ───────────── barrier with advertising boards ─────────────
                if abs(y - cy) < 10 and abs(dx) > 0.3:    # open at the tunnels
                    im.p(x, y, tn('cobble', 1.9, x, y))
                    continue
                f = (r - R_FLOOR) / (R_BARR - R_FLOOR)
                s = ang * r * loc
                seg = int(s // 30)
                col = ADS[seg % 8]
                m = s - seg * 30
                if f > 0.62:
                    c = tn('white', 3.0 if f < 0.86 else 1.9, x, y)           # the capping, its far edge in shade
                elif m < 1.5:
                    c = RAMP['slate'][1]                                      # post
                elif f < 0.12:
                    c = RAMP['slate'][0]
                else:
                    t = 2.0 + lit * 0.9
                    c = tn(col, t, x, y)
                    if col != 'white' and 6 < m < 24 and 0.3 < f < 0.5 and int(m) % 4 < 2:
                        c = RAMP['white'][3]                                  # lettering
                    if col == 'white' and 8 < m < 22 and 0.25 < f < 0.52 and int(m) % 5 < 3:
                        c = RAMP[ADS[(seg + 3) % 8] if ADS[(seg + 3) % 8] != 'white' else 'red'][2]
                im.p(x, y, c)
                continue
            # ───────────── floor ─────────────
            gy = y // 8
            gx = (x + (7 if gy % 2 else 0)) // 14
            joint = y % 8 == 0 or (x + (7 if gy % 2 else 0)) % 14 == 0
            t = 2.25 + (hsh(gx, gy, 7) - 0.5) * 0.7 - (dx + dy) * 0.55
            cone = 0.0
            for mx, my in masts:                          # pools of light under the lamps
                q = ((x - mx) / 34.0) ** 2 + ((y - my - 4) / 17.0) ** 2
                if q < 1:
                    cone = max(cone, (1 - q) * 0.9)
            t += cone
            if r > R_FLOOR - 0.035 and lit < 0.1:         # the barrier's shadow on the floor
                t -= 0.9
            for mx, my in masts:                          # the masts' shadows
                u = x - mx
                if 0 < u < 26 and abs((y - my) - u * 0.55) < 1.6:
                    t -= 0.8
            wear = hsh(x // 5, y // 3, 11) * 0.5 + hsh(x // 17, y // 9, 12) * 0.5
            rampf = 'plaza'
            if wear > 0.74 and not joint:
                rampf, t = 'sand', t - 0.3                # worn, sandy patches
            if joint:
                t -= 1.1
            c = tn(rampf, t, x, y)
            if abs(r - 0.355) < 0.5 / pr + 0.004 and int(ang * r * loc) % 10 < 6:
                c = RAMP['white'][3]                      # the dashed ring
            if abs(y - cy) < 8 and abs(x - cx) > 62:      # the paved way from the tunnels to the stage
                c = tn('cobble', 2.4 + cone - (0.8 if (x // 6 + y // 4) % 2 else 0) - (1.0 if abs(y - cy) > 6 else 0), x, y)
            zx, zy = abs(x - cx), abs(y - (sy + 27))      # the marked duel zone round the stage
            if (zx == 64 and zy <= 38 or zy == 38 and zx <= 64) and (x + y) % 6 < 4:
                c = RAMP['white'][3]
            im.p(x, y, c)

    def rect(x0, y0, ww, hh, ramp, t):
        for yy in range(y0, y0 + hh):
            for xx in range(x0, x0 + ww):
                im.p(xx, yy, tn(ramp, t, xx, yy))

    def shadow(x0, y0, ww, hh):
        for yy in range(y0, y0 + hh):
            for xx in range(x0, x0 + ww):
                if (xx + yy) % 2 == 0:
                    im.p(xx, yy, RAMP['dark'][3])

    # benches along the long sides of the floor
    for bx, by in ((cx - 96, cy + 46), (cx + 62, cy + 46), (cx - 96, cy - 52), (cx + 62, cy - 52)):
        bx, by = int(bx), int(by)
        shadow(bx + 2, by + 5, 34, 2)
        rect(bx, by, 34, 2, 'wood', 3.0)
        rect(bx, by + 2, 34, 2, 'wood', 1.6)
        for k in (2, 16, 30):
            rect(bx + k, by + 4, 2, 2, 'slate', 1.0)

    # the scoreboard behind the stage, on two posts
    bx, by = int(cx) - 34, sy - 40
    shadow(bx + 6, by + 24, 68, 3)
    for k in (8, 58):
        rect(bx + k, by + 16, 3, 9, 'slate', 2.0)
    rect(bx, by, 68, 18, 'slate', 1.0)
    rect(bx, by, 68, 1, 'slate', 3.0)
    rect(bx + 2, by + 2, 64, 14, 'dark', 0.0)
    for k, col in ((0, 'teal'), (1, 'pink')):
        ox = bx + 5 + k * 36
        rect(ox, by + 4, 22, 2, col, 3.0)                 # name bar
        for dgt in range(4):                              # four digits of life points
            for (px_, py_) in ((0, 0), (1, 0), (2, 0), (0, 1), (2, 1), (0, 2), (1, 2), (2, 2), (0, 3), (2, 3), (0, 4), (1, 4), (2, 4)):
                if not (dgt == 0 and (px_, py_) in ((1, 2),)) and not (dgt and (px_, py_) in ((0, 1), (0, 3)) and (dgt + k) % 2):
                    im.p(ox + dgt * 5 + px_, by + 8 + py_, RAMP['gold'][3])
    rect(bx + 31, by + 5, 6, 8, 'dark', 2.0)
    for py_ in (7, 10):
        im.p(bx + 33, by + py_, RAMP['white'][3]); im.p(bx + 34, by + py_, RAMP['white'][3])

    # ───────────── the duel stage ─────────────
    shadow(sx + 6, sy + 56, 108, 4)
    shadow(sx + 108, sy + 8, 5, 50)
    for yy in range(48):
        for xx in range(108):
            edge = min(xx, yy, 107 - xx, 47 - yy)
            if edge < 3:                                  # stone kerb, lit along the top and the left
                t = 3.0 if (yy < 1 or xx < 1) else 2.4 if (yy < 3 or xx < 3) else 1.7
                c = tn('white', t, sx + xx, sy + yy)
            else:
                c = tn('slate', 2.3 - (0.7 if (xx // 9 + yy // 8) % 2 else 0) - (0.5 if edge < 5 and (yy < 5 or xx < 5) else 0), sx + xx, sy + yy)
            im.p(sx + xx, sy + yy, c)
    for yy in range(48, 56):                              # the front face
        for xx in range(108):
            t = 1.5 - (yy - 48) * 0.12 - (1.0 if xx % 12 == 0 else 0) - (0.9 if yy == 55 else 0) + (0.9 if yy == 48 else 0)
            im.p(sx + xx, sy + yy, tn('white', t, sx + xx, sy + yy))
    for k in range(3):                                    # steps up to it in front, and one flight at either end
        rect(sx + 42 - k * 2, sy + 50 + k * 3, 24 + k * 4, 1, 'white', 3.0)
        rect(sx + 42 - k * 2, sy + 51 + k * 3, 24 + k * 4, 2, 'white', 1.5 - k * 0.2)
    for side in (0, 1):
        for k in range(3):
            ox = sx - 3 - k * 3 if side == 0 else sx + 108 + k * 3
            rect(ox, sy + 16 + k, 3, 18 - k * 2, 'white', 2.8 - k * 0.5 - side * 0.6)
            rect(ox, sy + 34 - k, 3, 2, 'white', 1.0)
    for k, col in ((0, 'teal'), (1, 'pink')):             # the two play mats
        mx0 = sx + 6 + k * 51
        rect(mx0, sy + 6, 45, 36, col, 0.6)
        for xx in range(45):
            for yy in range(36):
                if xx in (0, 44) or yy in (0, 35):
                    im.p(mx0 + xx, sy + 6 + yy, RAMP[col][3])
                elif xx in (1, 43) or yy in (1, 34):
                    im.p(mx0 + xx, sy + 6 + yy, RAMP[col][1])
        for rowi, yy in enumerate((sy + 9, sy + 21)):     # card zones: a row of five, twice
            for i in range(4):
                zx0 = mx0 + (5 if k == 0 else 4) + i * 8 + (0 if k else 0)
                for xx in range(7):
                    for q in range(10):
                        b = xx in (0, 6) or q in (0, 9)
                        im.p(zx0 + xx, yy + q, RAMP[col][2] if b else RAMP[col][0])
                if hsh(i, rowi, 31 + k) > 0.45:           # a card lying in the zone
                    rect(zx0 + 1, yy + 1, 5, 8, 'white', 3.0)
                    rect(zx0 + 2, yy + 2, 3, 4, ('thatch', 'red', 'blue', 'purple')[(i + rowi + k) % 4], 2.0)
                    im.p(zx0 + 5, yy + 8, RAMP['white'][1])
        dxk = mx0 + (37 if k == 0 else 37)                # deck and discard pile at the outer edge of the mat
        for j, (yy, top) in enumerate(((sy + 9, 'blue'), (sy + 23, 'white'))):
            rect(dxk, yy + 2, 6, 9, 'white', 1.0)
            rect(dxk, yy + 1, 6, 9, 'white', 2.0)
            rect(dxk, yy, 6, 9, top, 2.0 if top == 'blue' else 3.0)
            if top == 'blue':
                rect(dxk + 2, yy + 3, 2, 3, 'gold', 3.0)
        for q in range(5):                                # life point marker on the mat
            im.p(mx0 + 4 + q * 2, sy + 37, RAMP['gold'][3])
    for yy in range(4, 44):                               # centre line and emblem
        if yy % 4 < 3:
            im.p(sx + 53, sy + yy, RAMP['white'][3]); im.p(sx + 54, sy + yy, RAMP['white'][2])
    for q in range(-5, 6):
        for p in range(-5, 6):
            if abs(q) + abs(p) <= 5:
                im.p(sx + 53 + p, sy + 24 + q, RAMP['gold'][3 if abs(q) + abs(p) < 2 else 2 if p + q < 1 else 1] if abs(q) + abs(p) < 5 else RAMP['dark'][1])
    # life point displays on the back kerb, the referee's desk between them
    for k, col in ((0, 'teal'), (1, 'pink')):
        ox = sx + 8 + k * 68
        shadow(ox + 2, sy - 2, 24, 2)
        rect(ox, sy - 12, 24, 10, 'slate', 0.6)
        rect(ox, sy - 12, 24, 1, 'slate', 3.0)
        rect(ox + 2, sy - 10, 20, 6, 'dark', 0.0)
        for dgt in range(4):
            for (px_, py_) in ((0, 0), (1, 0), (2, 0), (0, 1), (2, 1), (0, 2), (2, 2), (0, 3), (1, 3), (2, 3)):
                if not (dgt % 2 and px_ == 0 and py_ in (1, 2)):
                    im.p(ox + 3 + dgt * 5 + px_, sy - 9 + py_, RAMP[col][3])
    ox = sx + 43
    shadow(ox + 2, sy - 2, 22, 2)
    rect(ox + 7, sy - 15, 8, 4, 'red', 2.0)               # the referee's chair
    rect(ox + 7, sy - 16, 8, 1, 'red', 3.0)
    rect(ox, sy - 11, 22, 3, 'wood', 3.0)                 # desk top
    rect(ox, sy - 8, 22, 6, 'wood', 1.4)
    rect(ox + 1, sy - 7, 20, 1, 'wood', 0.4)
    rect(ox + 3, sy - 11, 5, 2, 'white', 3.0)             # papers, the bell
    rect(ox + 15, sy - 12, 3, 2, 'gold', 3.0)
    im.p(ox + 16, sy - 13, RAMP['gold'][3])

    # ───────────── masts with lamps and speakers ─────────────
    for i, (mx, my) in enumerate(masts):
        for q in range(-9, 10):                           # glow round the lamp head, dithered
            for p in range(-13, 14):
                dd = (p / 13.0) ** 2 + (q / 9.0) ** 2
                if dd < 1 and B4[(my - 36 + q) & 3][(mx + p) & 3] < (1 - dd) * 9:
                    im.p(mx + 1 + p, my - 36 + q, RAMP['yellow'][3])
        rect(mx - 2, my - 1, 7, 3, 'slate', 1.0)          # foot
        rect(mx - 2, my - 1, 7, 1, 'slate', 2.6)
        for yy in range(my - 34, my):
            im.p(mx, yy, RAMP['slate'][3]); im.p(mx + 1, yy, RAMP['slate'][2]); im.p(mx + 2, yy, RAMP['slate'][0])
        rect(mx - 3, my - 22, 4, 6, 'dark', 2.0)          # speaker
        rect(mx - 2, my - 21, 2, 4, 'slate', 1.0)
        im.p(mx - 2, my - 20, RAMP['slate'][3])
        rect(mx - 6, my - 39, 15, 6, 'slate', 1.0)        # lamp head: a bar of four lamps
        rect(mx - 6, my - 39, 15, 1, 'slate', 3.0)
        for k in range(4):
            rect(mx - 5 + k * 4 - (1 if k > 1 else 0) + (1 if k > 1 else 0), my - 37, 2, 3, 'yellow', 3.0)
            im.p(mx - 5 + k * 4, my - 37, RAMP['white'][3])
