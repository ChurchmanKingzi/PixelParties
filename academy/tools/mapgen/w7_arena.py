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
  stage    a raised platform with kerb, front face and steps; on it the Pixel Parties board, the two sides left and right:
           per side a column of 3 Hero Zones (purple) each with its Surprise Zone (red), 9 Ability Zones (blue), 9 Support
           Zones (gold), the piles at the ends, Area Zones on the centre line; one HP display per Hero, the scoreboard
           with three HP values a side, the referee's desk, masts with lamps and speakers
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
SW, SH = 136, 79                                           # the stage (top surface)
HP = ((400, 350, 280), (300, 120, 450))                    # HP of the three Heroes of either side, as the displays show them
FONT = {'0': ('###', '# #', '# #', '# #', '###'), '1': (' # ', '## ', ' # ', ' # ', '###'), '2': ('###', '  #', '###', '#  ', '###'),
        '3': ('###', '  #', '###', '  #', '###'), '4': ('# #', '# #', '###', '  #', '  #'), '5': ('###', '#  ', '###', '  #', '###'),
        '6': ('###', '#  ', '###', '# #', '###'), '7': ('###', '  #', '  #', ' # ', ' # '), '8': ('###', '# #', '###', '# #', '###'),
        '9': ('###', '# #', '###', '  #', '###')}


def bowl(im, cx, cy, rx, ry, mode=None):
    mode = mode or MODE
    live = mode != 'idle'                                 # a duel is on: lights, cards, the displays switched on
    crowd = mode == 'crowd'                               # ... before a full house
    cells, cmeta, stairs = {}, {}, {}                     # crowd: the pixels of every seat and of every stair step
    w, h = im.w, im.h
    sx, sy = int(cx) - SW // 2, int(cy) - 40              # the stage: the game's board, wider than high, in the middle of the floor
    masts = [(sx - 8 + (i % 2) * (SW + 13), sy - 1 + (i // 2) * (SH + 7)) for i in range(4)]   # foot of each mast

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
                cell = None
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
                            if crowd and not (r < R_LOW and abs(y - cy) < 13):
                                stairs.setdefault((upper, row, int(a16 + 0.5) % 16), []).append((x, y))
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
                        u = (a16 % 1.0) * (2 * math.pi / 16) * rc * loc      # px along the row from the block's stairway: one spectator every 5
                        if u % 5 >= 1.0:
                            cell = (upper, row, sector * 64 + int(u // 5))
                    if upper and row >= 6 and 4 < dm < 13 and ramp != 'blue' and da >= 3.6:   # fan banners over the top rows
                        cell = None
                        u = int(dm) % 4
                        c = tn(('white', 'red') if ramp == 'red' else ('blue', 'yellow'), 0, x, y) if False else \
                            RAMP['white' if u < 2 else ramp][3 if u < 2 else 2]
                    if upper and row >= 7 and ramp == 'blue' and sector % 2 == 0 and dm < 7:   # block flags of the blue ranks
                        cell = None
                        c = RAMP['teal'][3] if (int(dm) + row) % 2 else RAMP['white'][3]
                # the players' tunnels cut through the lower tier in the west and the east
                if r < R_LOW and abs(y - cy) < 13:
                    cell = None
                    if abs(y - cy) >= 10:
                        c = tn('white', 2.8 - (1.2 if y > cy else 0) - sh, x, y)   # side walls
                    else:
                        g = (r - R_BARR) / (R_LOW - R_BARR)
                        c = tn('cobble', 1.9 - g * 1.9 - (0.7 if (y - cy) < -5 else 0), x, y) if g < 0.8 else RAMP['dark'][1]
                        if abs(y - cy) < 1 and g < 0.8:
                            c = RAMP['cobble'][3] if x % 6 < 3 else c
                im.p(x, y, c)
                if crowd and cell:
                    cells.setdefault(cell, []).append((x, y))
                    cmeta[cell] = (ramp, sh, sector)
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
                if q < 1 and live:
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
            zx, zy = abs(x - cx), abs(y - (sy + SH // 2))      # the marked duel zone round the stage
            if (zx == 82 and zy <= 50 or zy == 50 and zx <= 82) and (x + y) % 6 < 4:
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
    for bx, by in ((cx - 68, cy + 56), (cx + 44, cy + 56), (cx - 68, cy - 56), (cx + 44, cy - 56)):
        bx, by = int(bx), int(by)
        shadow(bx + 2, by + 5, 24, 2)
        rect(bx, by, 24, 2, 'wood', 3.0)
        rect(bx, by + 2, 24, 2, 'wood', 1.6)
        for k in (2, 11, 20):
            rect(bx + k, by + 4, 2, 2, 'slate', 1.0)

    c0 = sx + SW // 2                                     # the centre line lies between c0 - 1 and c0
    SIDES = ((-1, 'teal', HP[0]), (1, 'pink', HP[1]))     # the left and the right player

    # the scoreboard behind the stage, on two posts: three Hero HP values a side (no single score - the game has none)
    bx, by = c0 - 39, sy - 42
    shadow(bx + 6, sy - 3, 78, 3)
    for k in (9, 66):
        rect(bx + k, by + 24, 3, 15, 'slate', 2.0)
        rect(bx + k + 2, by + 24, 1, 15, 'slate', 0.6)
    rect(bx, by, 78, 26, 'slate', 1.0)
    rect(bx, by, 78, 1, 'slate', 3.0)
    rect(bx + 77, by + 1, 1, 25, 'slate', 0.0)
    rect(bx + 2, by + 2, 74, 22, 'dark', 0.0)
    rect(bx + 38, by + 2, 2, 22, 'slate', 2.0)
    for sgn, col, hp in (SIDES if live else ()):          # switched off while nobody plays: a black board
        rect(bx + (2 if sgn < 0 else 40), by + 1, 36, 1, col, 3.0)        # the side's colour along the top
        for g in range(3):
            yy = by + 4 + g * 7
            dx0 = bx + 9 if sgn < 0 else bx + 58
            tx = bx + 4 if sgn < 0 else bx + 72                           # the Hero's mark, purple like its zone
            rect(tx, yy, 2, 5, 'purple', 3.0)
            b0 = bx + 22 if sgn < 0 else bx + 42                          # the trough of the HP bar, in the side's colour
            rect(b0, yy + 1, 14, 3, col, 0.0)                             # (the number and the bar itself: arena-board.js, see board())

    # ───────────── the duel stage: the Pixel Parties board, the two sides left and right ─────────────
    shadow(sx + 6, sy + SH + 7, SW, 4)
    shadow(sx + SW, sy + 8, 5, SH)
    for yy in range(SH):
        for xx in range(SW):
            edge = min(xx, yy, SW - 1 - xx, SH - 1 - yy)
            if edge < 3:                                  # stone kerb, lit along the top and the left
                t = 3.0 if (yy < 1 or xx < 1) else 2.4 if (yy < 3 or xx < 3) else 1.7
                c = tn('white', t, sx + xx, sy + yy)
            else:                                         # the mat: dark felt, shaded under the top and left kerb
                t = 2.2 + (0.5 if (xx // 2 + yy // 2) % 2 else 0) - (1.0 if edge < 5 and (yy < 5 or xx < 5) else 0) - abs(xx - SW / 2.0) / SW * 1.2
                c = tn('dark', t, sx + xx, sy + yy)
            im.p(sx + xx, sy + yy, c)
    for yy in range(SH, SH + 7):                          # the front face
        for xx in range(SW):
            t = 1.5 - (yy - SH) * 0.12 - (1.0 if xx % 12 == 0 else 0) - (0.9 if yy == SH + 6 else 0) + (0.9 if yy == SH else 0)
            im.p(sx + xx, sy + yy, tn('white', t, sx + xx, sy + yy))
    for k in range(3):                                    # steps up to it in front, and one flight at either end
        rect(c0 - 12 - k * 2, sy + SH + 2 + k * 3, 24 + k * 4, 1, 'white', 3.0)
        rect(c0 - 12 - k * 2, sy + SH + 3 + k * 3, 24 + k * 4, 2, 'white', 1.5 - k * 0.2)
    for side in (0, 1):
        for k in range(3):
            ox = sx - 3 - k * 3 if side == 0 else sx + SW + k * 3
            rect(ox, sy + 31 + k, 3, 18 - k * 2, 'white', 2.8 - k * 0.5 - side * 0.6)
            rect(ox, sy + 49 - k, 3, 2, 'white', 1.0)

    ZW, ZH = 8, 6                                         # a zone: a card field lying on its side - the players sit left and right

    def zone(x0, y0, ramp, card=None, art=None, top=1, fill=0):
        """top: +1 the card's upper edge points right (the left player's cards), -1 it points left."""
        for q in range(ZH):
            for p_ in range(ZW):
                b = p_ in (0, ZW - 1) or q in (0, ZH - 1)
                corner = p_ in (0, ZW - 1) and q in (0, ZH - 1)
                im.p(x0 + p_, y0 + q, RAMP[ramp][1] if corner else RAMP[ramp][3] if b else RAMP[ramp][fill])
        if not live:                                      # nobody plays: the fields are marked, nothing lies in them
            return
        if card == 'up':                                  # a card face up: pale frame, its picture at the upper end, text at the lower
            rect(x0 + 1, y0 + 1, 6, 4, 'white', 3.0)
            ax = x0 + 3 if top > 0 else x0 + 1
            rect(ax, y0 + 1, 4, 4, art, 2.0)
            im.p(ax + (2 if top > 0 else 1), y0 + 2, RAMP[art][3]); im.p(ax + (1 if top > 0 else 2), y0 + 3, RAMP[art][0])
            tx = x0 + 1 if top > 0 else x0 + 6
            im.p(tx, y0 + 2, RAMP['white'][1]); im.p(tx, y0 + 3, RAMP['white'][1])
        elif card == 'down':                              # a card back
            rect(x0 + 1, y0 + 1, 6, 4, 'wood', 1.0)
            for p_ in range(1, 7):
                im.p(x0 + p_, y0 + 1, RAMP['wood'][3]); im.p(x0 + p_, y0 + 4, RAMP['wood'][3])
            im.p(x0 + 3, y0 + 2, RAMP['thatch'][3]); im.p(x0 + 4, y0 + 3, RAMP['thatch'][3])

    def slot_y(s):
        return sy + 5 + s * 7 + (s // 3) * 3              # nine fields down a column, in three groups (one a Hero)

    ARTS = ('red', 'teal', 'orange', 'pink', 'blue', 'thatch', 'grass', 'purple')
    for sgn, col, hp in SIDES:
        k = 0 if sgn < 0 else 1
        top = -sgn                                        # upper edges towards the centre line, away from the player

        def X(off, ww=ZW):                                # off: distance of the field's inner edge from the centre line
            return c0 - off - ww if sgn < 0 else c0 + off
        for q in range(SH - 8):                           # the side's colour round its half of the mat
            for p_ in range(60):
                if p_ in (0, 59) or q in (0, SH - 9):
                    xx = (c0 - 64 + p_) if sgn < 0 else (c0 + 4 + p_)
                    im.p(xx, sy + 4 + q, RAMP[col][2 if (p_ + q) % 2 else 1])
        for g in range(3):                                # per Hero: (spacer,) Hero, Surprise - then its 3 Ability and 3 Support Zones
            zone(X(6), slot_y(g * 3 + 1), 'purple', 'up', ARTS[(g * 3 + k * 4) % 8], top)
            for q in range(ZH + 2):                       # the Hero's field stands out: a bright purple rim round it
                for p_ in range(ZW + 2):
                    if (p_ in (0, ZW + 1) or q in (0, ZH + 1)) and not (p_ in (0, ZW + 1) and q in (0, ZH + 1)):
                        im.p(X(6) - 1 + p_, slot_y(g * 3 + 1) - 1 + q, RAMP['purple'][2])
            zone(X(6), slot_y(g * 3 + 2), 'red', 'down' if hsh(g, k, 41) > 0.62 else None, None, top, 2)
            for j in range(3):
                s = g * 3 + j
                zone(X(16), slot_y(s), 'blue', 'up' if hsh(s, k, 42) > 0.4 else None, ARTS[(s + k + 3) % 8], top)
                zone(X(26), slot_y(s), 'thatch', 'up' if hsh(s, k, 43) > 0.62 else None, ARTS[(s * 3 + k) % 8], top)
            # the Hero's HP on a small display at the outer edge, level with its row
            # (turned like the cards: clockwise on the left, counter-clockwise on the right - the digits' tops face the centre line)
            px0, py0 = X(48, 9), slot_y(g * 3) + 2
            rect(px0, py0, 9, 15, 'slate', 1.0)
            rect(px0 + (8 if sgn < 0 else 0), py0, 1, 15, col, 3.0 if live else 1.0)   # the display's upper edge, in the side's colour
            rect(px0 + 1, py0 + 1, 7, 13, 'dark', 0.0)
        # piles at the two ends of the outer column: Discard and Deleted, Deck and Potion deck
        for s, ramp, tp in ((0, 'slate', 'up'), (1, 'wood', None), (7, 'wood', 'down'), (8, 'teal', 'down')):
            zone(X(37), slot_y(s), ramp, tp, 'white' if s == 0 else None, top)
            if tp == 'down' and live:                     # a stack: its lower cards show under the top one
                rect(X(37) + 1, slot_y(s) + 5, 6, 1, 'white', 1.0)
    for yy in range(5, SH - 5):                           # centre line, the two Area Zones on it
        if yy % 4 < 3:
            im.p(c0 - 1, sy + yy, RAMP['white'][3]); im.p(c0, sy + yy, RAMP['white'][2])
    zone(c0 - 4, sy + SH // 2 - 8, 'grass', 'up', 'grass', 1)
    zone(c0 - 4, sy + SH // 2 + 2, 'grass')
    # the referee's desk under the scoreboard
    ox = c0 - 11
    rect(ox + 7, sy - 15, 8, 4, 'red', 2.0)               # the referee's chair
    rect(ox + 7, sy - 16, 8, 1, 'red', 3.0)
    rect(ox, sy - 11, 22, 3, 'wood', 3.0)                 # desk top
    rect(ox, sy - 8, 22, 6, 'wood', 1.4)
    rect(ox, sy - 7, 22, 1, 'wood', 0.4)
    if live:
        rect(ox + 3, sy - 11, 5, 2, 'white', 3.0)         # papers, the bell
        rect(ox + 15, sy - 12, 3, 2, 'gold', 3.0)
        im.p(ox + 16, sy - 13, RAMP['gold'][3])

    if crowd:
        _crowd(im, cells, cmeta, stairs, cx, cy, rx, ry, rimshade)
    # ───────────── masts with lamps and speakers ─────────────
    for i, (mx, my) in enumerate(masts):
        for q in (range(-9, 10) if live else ()):         # glow round the lamp head, dithered (the floodlights are off while nobody plays)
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
            rect(mx - 5 + k * 4, my - 37, 2, 3, 'yellow' if live else 'white', 3.0 if live else 0.0)
            im.p(mx - 5 + k * 4, my - 37, RAMP['white'][3 if live else 1])
    import m3
    if live and m3.PHASE >= 3:                            # dusk and night: what the floodlights reach keeps the day's colours
        _flood(im, cx, cy, rx, ry)


# ───────────── the three arenas ─────────────
# big.arena() paints the stadium in the state MODE names:
#   'idle'   nobody plays (the sprite `arena`, the map's default): scoreboard and the six HP displays dark, every field of the
#            board marked in its colour but empty, the floodlights off
#   'live'   a duel is on (LIVE): cards, piles, lamps and their pools of light, the displays switched on - but without numbers
#   'crowd'  the same before a full house (CROWD): spectators on every rank, flags, signs, stewards on the stairs
# All three go through the same steps, so size, anchor and shadow are the same in every phase of the day. Map states swap them:
#   world.json  maps.<arena's map>.states = { FLAG: { drop: [arena], add: [LIVE] }, FLAG_CROWD: { drop: [arena, LIVE], add: [CROWD] } }
# (academy/src/map-states.js applies the set flags in this order, so the full house wins when both are set.)
# Default (no flag) = the empty arena. Which point of the story sets a flag is decided elsewhere; by hand:
# ppArena.live(true / false), ppArena.crowd(true / false)  (academy/src/arena-board.js).
#
# The HP numbers and bars are not in the sprites: arena-board.js draws them from the game's state (S.vars.arena) at the places
# board() gives it (world.json  maps.<map>.arena), so the campaign can play a duel out on the displays.
#
# Floodlight at dusk and night: phases.py recolours the dusk and night sheets colour by colour and knows nothing of places. While
# the lights are on, bowl() therefore writes every pixel they reach in a marked colour (blue channel with its lowest bit flipped,
# a colour no ramp holds); phases.FLOOD turns the marked colours back into the day's colours instead of darkening them. Only the
# dusk and night renders carry marks (m3.PHASE >= 3), the day sheets hold ramp colours alone.
FLAG = 'arena_live'
FLAG_CROWD = 'arena_crowd'
LIVE = 'arena_live'
CROWD = 'arena_crowd'
NAMES = {LIVE}                                             # numbered where it always was
NAMES2 = {CROWD}                                           # numbered last (export.py)
MODE = 'idle'
SIZE, CENTRE = (640, 452), (320, 196)                      # big.arena(): the canvas and the middle of the bowl


def mark(c):
    return (c[0], c[1], c[2] ^ 1)


def flood_colours():
    """marked colour -> the colour it shows under the floodlight (phases.py)."""
    return {mark(tuple(c)): tuple(c) for k in RAMP for c in RAMP[k]}


def _flood(im, cx, cy, rx, ry):
    for y in range(im.h):
        for x in range(im.w):
            d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
            if d > 0.80 or (d > 0.70 and B4[y & 3][x & 3] < (d - 0.70) * 160):   # the light thins out towards the rim, dithered
                continue
            c = im.px[x, y]
            if c[3]:
                im.px[x, y] = (c[0], c[1], c[2] ^ 1, 255)


SHIRTS = ('white', 'red', 'teal', 'pink', 'orange', 'purple', 'grass', 'cream', 'thatch', 'cobble', 'blue', 'slate')
HAIR = (('dark', 2), ('wood', 1), ('wood', 2), ('thatch', 2), ('red', 0), ('white', 2), ('dark', 3), ('wood', 0))


def _crowd(im, cells, cmeta, stairs, cx, cy, rx, ry, rimshade):
    """A full house: one spectator to a seat (a few stay empty) - head and hair in the upper rows of the seat, the body below in
    the block's colour in the fan blocks, mixed elsewhere; scarves, signs and flags held up; stewards on the stairs; people
    on the concourse. Of a flag only the stick stands in the picture, a knob in the flag's colour on top (drawn last, so
    nobody covers it): its cloth flies at run time from every stick (c5_flags.fan_sticks, map-anim.js)."""
    sticks = []
    del PEOPLE[:]
    for key in sorted(cells):
        pts = cells[key]
        upper, row, k = key
        ramp, sh, sector = cmeta[key]
        h1, h2, h3 = hsh(k, row, 91 + upper), hsh(k, row, 92 + upper), hsh(k, row, 93 + upper)
        if len(pts) < 7 or h1 > 0.95:                     # a free seat now and then
            continue
        y0 = min(p[1] for p in pts)
        xm = sum(p[0] for p in pts) / float(len(pts))
        fan = ramp != 'blue'
        if fan:
            shirt = ramp if h2 < 0.80 else ('white' if ramp == 'red' else 'cream') if h2 < 0.93 else SHIRTS[int(h3 * len(SHIRTS))]
        else:
            shirt = 'blue' if h2 < 0.30 else SHIRTS[int(h3 * len(SHIRTS))]
        hr, ht = HAIR[int(h3 * 977) % len(HAIR)]
        skin = 1 + int(h2 * 991) % 3
        for x, y in pts:
            if y <= y0 + 1 and abs(x + 0.5 - xm) <= 1.3:  # the head: hair on top, the face under it
                c = RAMP[hr][ht] if y == y0 else RAMP['skin'][max(0, skin - (1 if sh > 1 else 0))]
            elif y > y0 + 1 or abs(x + 0.5 - xm) <= 2.4 and y == y0 + 1:   # shoulders and body
                t = 2.3 - sh + (0.6 if x + 0.5 < xm else -0.5) - (0.5 if y > y0 + 3 else 0)
                c = tn(shirt, t, x, y)
                if fan and row % 3 == 1 and y == y0 + 2:  # scarves in the fan blocks
                    c = RAMP['white'][3 if sh < 1 else 2]
            else:
                continue
            im.p(x, y, c)
        xi = int(xm)
        PEOPLE.append((xi, y0))
        if h1 < 0.05:                                     # a sign held up
            for q in range(3):
                for p_ in range(4):
                    im.p(xi - 2 + p_, y0 - 3 + q, RAMP['white'][3] if (q, p_) != (1, 1) and (q, p_) != (1, 2) else RAMP[SHIRTS[1 + int(h3 * 5)]][2])
        elif fan and h1 < 0.11 or h1 < 0.065:             # a flag on a stick
            sticks.append((xi + 1, y0, ramp if fan else 'teal'))
        elif h1 < 0.17:                                   # arms up
            im.p(xi - 2, y0, RAMP['skin'][skin]); im.p(xi + 2, y0, RAMP['skin'][skin])
    for key in sorted(stairs):                            # stewards in orange vests, every third step
        upper, row, st = key
        pts = stairs[key]
        if (row + st) % 3 or len(pts) < 6:
            continue
        xm, ym = int(sum(p[0] for p in pts) / len(pts)), int(sum(p[1] for p in pts) / len(pts))
        im.p(xm, ym - 2, RAMP['dark'][2]); im.p(xm + 1, ym - 2, RAMP['dark'][2])
        im.p(xm, ym - 1, RAMP['skin'][2]); im.p(xm + 1, ym - 1, RAMP['skin'][1])
        for q in range(2):
            im.p(xm, ym + q, RAMP['orange'][2]); im.p(xm + 1, ym + q, RAMP['orange'][1])
        im.p(xm, ym + 2, RAMP['dark'][1]); im.p(xm + 1, ym + 2, RAMP['dark'][1])
    for i in range(190):                                  # people on the concourse
        ang = hsh(i, 5, 71) * 2 * math.pi
        r = R_LOW + (R_CONC - R_LOW) * (0.28 + 0.38 * hsh(i, 6, 72))
        x, y = int(cx + rx * r * math.cos(ang)), int(cy + ry * r * math.sin(ang))
        if abs(y - cy) < 14:
            continue
        sh = rimshade(x, y)
        shirt = SHIRTS[int(hsh(i, 7, 73) * len(SHIRTS))]
        hr, ht = HAIR[i % len(HAIR)]
        im.p(x, y - 4, RAMP[hr][ht]); im.p(x + 1, y - 4, RAMP[hr][ht])
        im.p(x, y - 3, RAMP['skin'][2 if sh < 1 else 1]); im.p(x + 1, y - 3, RAMP['skin'][1])
        for q in (2, 1):
            im.p(x, y - q, tn(shirt, 2.6 - sh, x, y)); im.p(x + 1, y - q, tn(shirt, 1.6 - sh, x, y))
        im.p(x, y, RAMP['dark'][2]); im.p(x + 1, y, RAMP['dark'][1])
        if (x + y) % 2 == 0:
            im.p(x + 2, y, RAMP['dark'][1])               # a scrap of shadow
    wood = RAMP['wood'][3]
    # the sticks of the flags. Round 6: about thirty of them, well apart and on longer sticks - their cloths are 9 x 6 now
    # and outlined (c5_flags.fan_strip); 120 little ones were a flicker over the whole bowl
    far = lambda a, b, d: abs(a[0] - b[0]) >= d or abs(a[1] - b[1]) >= d * 0.6
    chosen = []
    for d in (64, 52, 44):
        for s_ in sorted(sticks, key=lambda s_: hsh(s_[0], s_[1], 97)):
            if len(chosen) < STICKS and s_ not in chosen and all(far(s_, c_, d) for c_ in chosen):
                chosen.append(s_)
    for x, y0, fc in sorted(chosen):
        for q in range(1, 9):
            im.p(x, y0 - q, wood)
        im.p(x, y0 - 9, RAMP[fc][3])


STICKS = 30
PEOPLE = []                                               # the spectators of the full house: (x, y) of the middle of each head's top row, in the arena's own picture


def people():
    """-> PEOPLE, also when the arena's sprite came out of the atlas cache (then the bowl is laid once more, on scrap)."""
    if not PEOPLE:
        import big
        from pal import Img
        cx, cy, rx, ry = big.ARENA_GEO[:4]
        bowl(Img(int(cx * 2), int(cy * 2) + 8), cx, cy, rx, ry, 'crowd')
    return list(PEOPLE)


def ola_boxes(n=14, w=46, h=15):
    """The stretches of the crowd that do the wave now and then (c5_flags.ola, map-anim.js): boxes (x, y, w, h) in the arena's
    own picture, each full of spectators, spread round the bowl."""
    P = people()
    out = []
    for i in range(400):
        if len(out) >= n:
            break
        x, y = P[int(hsh(i, 3, 131) * len(P))]
        bx, by = x - w // 2, y - h // 2
        if any(abs(bx - ox) < w + 30 and abs(by - oy) < h + 14 for ox, oy, _, _ in out):
            continue
        if sum(1 for px_, py_ in P if bx + 3 <= px_ < bx + w - 3 and by + 3 <= py_ < by + h - 3) >= 9:
            out.append((bx, by, w, h))
    return out


def cloths(cx=None, cy=None, rx=None, ry=None):
    """The cloths spread over the top rows of the stands (bowl() paints them: the striped banners of the fan blocks, the
    block flags of the blue ranks), each as the list of its pixels in the arena's own picture.
    -> [(pixels, upright?)]  upright: the ranks rise up the picture there (the wave lifts the cloth up and down)"""
    if cx is None:
        import big
        cx, cy, rx, ry = big.ARENA_GEO[:4]
    out = {}
    for y in range(int(cy - ry), int(cy + ry) + 1):
        for x in range(int(cx - rx), int(cx + rx) + 1):
            dx, dy = (x - cx) / rx, (y - cy) / ry
            d = dx * dx + dy * dy
            if d > 0.80 or d < R_CONC * R_CONC:
                continue
            r = math.sqrt(d)
            ang = math.atan2(dy, dx)
            loc = math.hypot(rx * math.sin(ang), ry * math.cos(ang))
            a16 = (ang + math.pi) / (2 * math.pi) * 16
            sector = int(a16) % 16
            da = min(a16 % 1.0, 1 - a16 % 1.0) * (2 * math.pi / 16) * r * loc
            dm = abs(a16 % 1.0 - 0.5) * (2 * math.pi / 16) * r * loc
            ramp = SECT[sector % 8]
            row = int((r - R_CONC) / PITCH)
            key = None
            if row >= 6 and 4 < dm < 13 and ramp != 'blue' and da >= 3.6:
                key = ('fan', sector, a16 % 1.0 < 0.5)
            if row >= 7 and ramp == 'blue' and sector % 2 == 0 and dm < 7:
                key = ('block', sector, 0)
            if key:
                out.setdefault(key, []).append((x, y))
    res = []
    for key in sorted(out):
        pts = out[key]
        mx, my = sum(p[0] for p in pts) / float(len(pts)) - cx, sum(p[1] for p in pts) / float(len(pts)) - cy
        res.append((pts, abs(my) * rx >= abs(mx) * ry))
    return res


def register(reg):
    global MODE
    import big
    for name, mode in ((LIVE, 'live'), (CROWD, 'crowd')):
        MODE = mode
        try:
            reg(name, big.arena(), (0, 0), door=True)
        finally:
            MODE = 'idle'


def states(M, ometa):
    """The map states of the arena's map (export.py). Order matters: map-states.js applies the set flags in this order."""
    ar = [o for o in M['objs'] if o[0] == 'arena']
    if not ar or LIVE not in ometa or CROWD not in ometa:
        return None
    for n in (LIVE, CROWD):
        assert ometa['arena'][2:4] == ometa[n][2:4] and ometa['arena'][8] == ometa[n][8], (ometa['arena'], ometa[n])
    a = tuple(ar[0][:3])
    return {FLAG: {'drop': [a], 'add': [(LIVE, a[1], a[2])], 'free': [], 'shut': []},
            FLAG_CROWD: {'drop': [a, (LIVE, a[1], a[2])], 'add': [(CROWD, a[1], a[2])], 'free': [], 'shut': []}}


def board():
    """Where arena-board.js writes the HP of the six Heroes (world.json  maps.<map>.arena). All places in pixels of
    big.arena()'s canvas. The sprite's shadow widens that canvas differently in every phase and the atlas keeps the anchor in
    the middle, so the script places them from the anchor: canvas x = `ax` sits on the sprite's anchor (rows are unchanged).
      ax       the canvas column that lies on the sprite's anchor
      sprites  names of the sprites that carry the switched-on displays
      flags    the story flags of the two states: [a duel is on, a full house]
      hp       the values a new game starts with, [left side, right side], three Heroes each (top to bottom)
      font     the digits, 3 x 5, rows of '#'
      big      per side, per Hero: [x, y] of the first digit on the scoreboard (digits 4 px apart, upright)
      bar      per side, per Hero: [x, y, w, h, from] the HP bar's trough; from 0: fills from the left, 1: from the right
      small    per side, per Hero: [x, y, turn] the 5 x 11 field of the display on the stage; turn 1: digits turned clockwise
               and running down, -1: counter-clockwise and running up
      zone     per side, per Hero: [x, y, w, h] the Hero's Zone on the board (crossed out at 0 HP)
      col      on: digits; off: digits of a Hero at 0; bar: per side; out: the cross over a defeated Hero"""
    cx, cy = CENTRE
    sx, sy = cx - SW // 2, cy - 40
    c0 = sx + SW // 2
    bx, by = c0 - 39, sy - 42
    slot_y = lambda s_: sy + 5 + s_ * 7 + (s_ // 3) * 3
    side = lambda L, R: [L, R]
    return {'sprites': [LIVE, CROWD], 'flags': [FLAG, FLAG_CROWD], 'ax': cx, 'hp': [list(HP[0]), list(HP[1])], 'font': {k: list(v) for k, v in FONT.items()},
            'big': side([[bx + 9, by + 4 + g * 7] for g in range(3)], [[bx + 58, by + 4 + g * 7] for g in range(3)]),
            'bar': side([[bx + 22, by + 5 + g * 7, 14, 3, 0] for g in range(3)], [[bx + 42, by + 5 + g * 7, 14, 3, 1] for g in range(3)]),
            'small': side([[c0 - 57 + 2, slot_y(g * 3) + 4, 1] for g in range(3)], [[c0 + 48 + 2, slot_y(g * 3) + 4, -1] for g in range(3)]),
            'zone': side([[c0 - 14, slot_y(g * 3 + 1), 8, 6] for g in range(3)], [[c0 + 6, slot_y(g * 3 + 1), 8, 6] for g in range(3)]),
            'col': {'on': list(RAMP['gold'][3]), 'off': list(RAMP['gold'][0]), 'bar': [list(RAMP['teal'][3]), list(RAMP['pink'][3])],
                    'out': list(RAMP['dark'][0])}}


def export(maps, ni):
    """export.py: the display places go to the map the arena stands on."""
    for M in maps.values():
        if any(o[0] == ni['arena'] for o in M.get('objs', ())):
            M['arena'] = board()
