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


def bowl(im, cx, cy, rx, ry, live=False):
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

    def digits(x0, y0, n, col):
        """A three-digit number in the 3x5 segment face."""
        for i, ch in enumerate('%03d' % n):
            for j, row in enumerate(FONT[ch]):
                for q in range(3):
                    if row[q] == '#':
                        im.p(x0 + i * 4 + q, y0 + j, col)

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
            digits(dx0, yy, hp[g], RAMP['gold'][3])
            b0 = bx + 22 if sgn < 0 else bx + 42                          # HP bar in the side's colour
            n = max(1, min(14, hp[g] * 14 // 450))
            rect(b0, yy + 1, 14, 3, col, 0.0)
            rect(b0 if sgn < 0 else b0 + 14 - n, yy + 1, n, 3, col, 3.0)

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
            for i, ch in enumerate('%03d' % hp[g] if live else ''):
                for j, row in enumerate(FONT[ch]):
                    for q in range(3):
                        if row[q] == '#':
                            if sgn < 0:
                                im.p(px0 + 2 + 4 - j, py0 + 2 + i * 4 + q, RAMP['gold'][3])
                            else:
                                im.p(px0 + 2 + j, py0 + 2 + (2 - i) * 4 + 2 - q, RAMP['gold'][3])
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


# ───────────── the arena while a duel is on: a patch over the idle one ─────────────
# big.arena() paints the stadium as it stands when nobody plays (bowl(live=False)): the scoreboard and the six HP displays dark,
# every field of the board marked in its colour but empty, the floodlights off. The sprite LIVE holds exactly the pixels that
# differ while a duel is on (cards, piles, HP values, lamps, pools of light) and is laid over the arena by a map state:
#   world.json  maps.<arena's map>.states = { FLAG: { add: [[LIVE, x, y]], drop: [], free: [], shut: [] } }   (academy/src/map-states.js)
# Default (flag not set) = the empty arena. With S.flags[FLAG] set the duel is shown; nothing else changes (cells, door, spots).
# Which point of the story sets the flag is decided elsewhere - by hand: ppMapStates.set('arena_live', true / false).
FLAG = 'arena_live'
LIVE = 'arena_live'
NAMES = {LIVE}
SIZE, CENTRE = (640, 452), (320.0, 196, 316.0, 188.0)      # big.arena(): w, h and cx, cy, rx, ry


def _patch():
    """(patch image, x0, y0): the pixels of the live bowl that differ from the idle one; the patch reaches down to the
    sprite's lower edge, so that it shares the arena's base line and is drawn after it."""
    from pal import Img
    a, b = Img(*SIZE), Img(*SIZE)
    bowl(a, *CENTRE)
    bowl(b, *CENTRE, live=True)
    diff = [(x, y) for y in range(SIZE[1]) for x in range(SIZE[0]) if a.px[x, y] != b.px[x, y]]
    x0, x1, y0 = min(p[0] for p in diff), max(p[0] for p in diff), min(p[1] for p in diff)
    out = Img(x1 - x0 + 1, SIZE[1] - y0)
    for x, y in diff:
        out.px[x - x0, y - y0] = b.px[x, y]
    return out, x0, y0


def register(reg):
    reg(LIVE, _patch()[0], (0, 0))


def states(M, ometa):
    """The map state of the arena's map (export.py): the patch at the arena's own base line, appended after it."""
    ar = [o for o in M['objs'] if o[0] == 'arena']
    if not ar or LIVE not in ometa:
        return None
    _, x0, y0 = _patch()
    n, ax, ay = ar[0][0], ar[0][1], ar[0][2]
    ma, mp = ometa['arena'], ometa[LIVE]
    assert ma[3] == SIZE[1] and mp[3] == SIZE[1] - y0, (ma[3], mp[3])      # same lower edge: same place in the drawing order
    return {FLAG: {'drop': [], 'add': [(LIVE, ax - ma[8] + x0 + mp[8], ay)], 'free': [], 'shut': []}}
