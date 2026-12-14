# -*- coding: utf-8 -*-
"""The open-air duel table and the people at it (registered by w8_campus; laid out by w8_plan):

  duel_table_big        a stone table for two who sit facing each other across it (left and right), a play mat let into
                        the top with the zones of the real field in their colours (per side, from the middle outwards: a
                        column of three Hero Zones purple, their Surprise Zones red, Ability Zones blue, Support Zones
                        mustard; deck and discard pile at the player's edge; the Area Zone on the centre line), a stone
                        stool at each end. Four cells wide, two deep. Nobody sits at it.
  duel_table_p<1..6>    the same table with a game going on: two students on the stools, cards in their hands, cards on
                        the mat, a little hologram over a Hero or two.
  duel_fan_<1..4>       someone standing by and watching (two seen from the front, two from behind).
  ter_edge, _l, _r      the low retaining wall of a lawn terrace seen from the south (one cell), and the two ends where
                        the bank runs out into the slope
  ter_steps, _l, _r     a flight of broad steps through that wall (flat, one cell; set side by side; _l/_r: its first and
                        last cell, with a cheek)
  ter_edge_<l|r><0|1>   a cell of the wall with a pier at its left/right end (0: a free end; 1: the wall steps a row there)
  ter_curb              the same wall where it turns and runs up the screen (flat: only its cap shows)

The people are nobody in particular (older students; c5_people.py draws them in the build of the game's figures)."""
from pal import Img, RAMP, tone

PLAYED = 6
FANS = 4
NEW7 = ('ter_steps_l', 'ter_steps_r', 'ter_edge_l0', 'ter_edge_l1', 'ter_edge_r0', 'ter_edge_r1')     # round 7 (export.py numbers them last)
NAMES = {'duel_table_big', 'ter_edge', 'ter_edge_l', 'ter_edge_r', 'ter_steps', 'ter_curb'} | set(NEW7) | set('duel_table_p%d' % i for i in range(1, PLAYED + 1)) \
    | set('duel_fan_%d' % i for i in range(1, FANS + 1))


def C(r, i):
    return RAMP[r][max(0, min(len(RAMP[r]) - 1, int(i)))]


def hsh(a, b=0, c=0):
    n = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791)
    n = (n ^ (n >> 13)) * 1274126177 & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff) / 65536.0


# ───────────────────────── people ─────────────────────────
# The students at the tables are drawn in c5_people.py, in the build of the game's own figures (the 8-way charsets:
# big head, dark outline, three tones a cloth, the academy's jacket). c5_atlas.extend renders the sprites of this file
# again on every build, so work on the figures never re-renders the older sprites.
from c5_people import sitter, stander, SEAT


# ───────────────────────── the table ─────────────────────────
TW, TH = 74, 54                        # the sprite: it stands on four cells by two (the sitters' backs reach 5 px past them); the top of the slab lies on the upper of its two rows
TX0, TX1 = 15, 58                      # the slab
TOP, APRON = 21, 43                    # first row of the top face, first row of the slab's front edge
ZONES = (('purple', 32, 4), ('red', 28, 4), ('blue', 24, 4), ('thatch', 20, 4))      # Hero, Surprise, Ability, Support: colour, x (left half), width
SLOT_H = 3                             # the zones lie on their side (4 x 3), like the cards on the arena's field: the players sit left and right
ROWS = (TOP + 4, TOP + 10, TOP + 16)    # the three Heroes' rows on the mat
ART = ('red', 'teal', 'orange', 'pink', 'blue', 'grass', 'purple', 'yellow')


def _stool(im, x0):
    for y in range(40, 54):
        for x in range(x0, x0 + 11):
            if y == 40 and x in (x0, x0 + 10):
                continue
            top = y < 45
            v = (3.0 if top else 1.9 - (y - 45) * 0.12) - (0.5 if x >= x0 + 8 else 0) + (0.3 if (x * 5 + y * 3) % 7 == 0 else 0)
            im.p(x, y, tone('plaza', v, x, y))
    for x in range(x0, x0 + 11):
        im.p(x, 45, C('plaza', 0))


def _slot(im, x, y, w, ramp, card=None):
    """One zone of the mat (w x SLOT_H, a card turned by 90 degrees): its frame in the zone's colour; with a card on it, the card's face."""
    for j in range(SLOT_H):
        for i in range(w):
            edge = i in (0, w - 1) or j in (0, SLOT_H - 1)
            if card is None:
                im.p(x + i, y + j, C(ramp, 2 if edge else 0))
            else:
                im.p(x + i, y + j, C('white', 3) if edge else C(card, 2))
    if card is not None:
        im.p(x + w - 1, y + SLOT_H - 1, C(ramp, 2))                    # the zone still shows at the corner


def table(game=None, pose=0):
    """The table. game: None, or the number of a game in play (people, cards and holograms then). pose: 0 both wait,
    1 the left player lays a card, 2 the right one does (the frames of the idle animation, see c5_atlas.ANIM)."""
    im = Img(TW, TH)
    _stool(im, 2); _stool(im, TW - 13)
    for y in range(47, 54):                                   # the plinth: a block under the middle, a foot plate
        for x in range(23, 51):
            if y >= 51 or 27 <= x < 47:
                v = 1.9 - (0.9 if x >= 41 else 0) - (0.5 if y == 47 else 0) + (0.3 if (x * 3 + y * 7) % 9 == 0 else 0)
                im.p(x, y, tone('cobble', v, x, y))
    for y in range(TOP, APRON):                               # the slab's top: pale stone, a lit edge to the north-west
        for x in range(TX0, TX1 + 1):
            if y == TOP and x in (TX0, TX1):
                continue
            v = 2.7 + (0.3 if y == TOP or x == TX0 else 0) - (0.4 if x == TX1 else 0) + (0.25 if (x * 7 + y * 5) % 11 == 0 else 0)
            im.p(x, y, tone('plaza', v, x, y))
    for y in range(APRON, 48):                                # its front edge
        for x in range(TX0, TX1 + 1):
            if y == 47 and x in (TX0, TX1):
                continue
            im.p(x, y, tone('plaza', 1.5 - (y - APRON) * 0.25 - (0.5 if x > TX1 - 6 else 0), x, y))
    for x in range(TX0, TX1 + 1):
        im.p(x, APRON, C('plaza', 0))
    mx0, mx1, my0, my1 = TX0 + 2, TX1 - 2, TOP + 1, APRON - 2      # the mat
    for y in range(my0, my1 + 1):
        for x in range(mx0, mx1 + 1):
            rim = x in (mx0, mx1) or y in (my0, my1)
            im.p(x, y, C('slate', 0) if rim else tone('dark', 1.2 + (0.5 if (x + y) % 2 == 0 and (x // 2 + y // 2) % 3 == 0 else 0), x, y))
    for y in range(my0 + 1, my1):                             # the centre line and the Area Zone on it
        if (y - my0) % 2:
            im.p(36, y, C('slate', 2)); im.p(37, y, C('slate', 2))
    for j in range(5):
        for i in range(2):
            im.p(36 + i, TOP + 9 + j, C('teal', 2 if j in (0, 4) else (1 if game is None else 3)))
    h = lambda k, s: hsh(game or 0, k, s)
    for side in (0, 1):
        fx = (lambda x, w: x) if side == 0 else (lambda x, w: TW - x - w)
        for r, y in enumerate(ROWS):
            for zi, (ramp, x, w) in enumerate(ZONES):
                card = None
                if game is not None:
                    p = (0.9, 0.15, 0.45, 0.3)[zi]
                    if h(side * 40 + r * 4 + zi, 1) < p:
                        card = ART[int(h(side * 40 + r * 4 + zi, 2) * len(ART))]
                _slot(im, fx(x, w), y, w, ramp, card)
        for k, y in enumerate((TOP + 3, TOP + 14)):            # deck (face down) and discard pile at the player's edge
            x = fx(18, 2)
            for j in range(5):
                for i in range(2):
                    im.p(x + i, y + j, C('purple', 1) if k == 0 else (C('white', 2) if game is not None else C('slate', 1)))
            if k == 0:
                im.p(x, y + 5, C('dark', 0)); im.p(x + 1, y + 5, C('dark', 0))
    if game is not None:
        for side in (0, 1):                                   # a hologram stands over a Hero: a few lit pixels in the air
            r = int(h(side, 7) * 3)
            x = 33 if side == 0 else 39
            y = ROWS[r] - 2
            col = ('teal', 'pink')[side]
            for dx, dy, t in ((0, 0, 3), (1, 0, 3), (0, -1, 3), (1, -1, 2), (0, -2, 2), (1, -3, 3), (0, 1, 2), (1, 1, 2)):
                im.p(x + dx, y + dy, C(col, t))
    im.outline()
    if game is not None:
        L = sitter(game * 2 - 1, lay=pose == 1)
        Rr = sitter(game * 2, lay=pose == 2)
        im.paste(L, 0, 42 - SEAT)                            # the thighs' underside on the stool's top
        fl = Img(Rr.w, Rr.h)
        for y in range(Rr.h):
            for x in range(Rr.w):
                c = Rr.get(x, y)
                if c is not None and c[3]:
                    fl.p(Rr.w - 1 - x, y, c)
        im.paste(fl, TW - Rr.w, 42 - SEAT)
    return im


# ───────────────────────── the lawn terraces ─────────────────────────
FACE_H = 17


def _stone(x, y, seed=0):
    course = y // 5
    joint = (y % 5 == 4) or ((x + seed + (course % 2) * 5) % 10 == 9)
    return 2.2 - y * 0.085 - (1.1 if joint else 0) + (0.35 if (x * 7 + course * 13 + seed) % 11 == 0 else 0)


def ter_edge(end=None):
    """The low wall under the edge of a lawn terrace: the grass lip of the terrace above, a pale cap stone, the coursed
    sandstone face getting darker towards its foot, its shade on the lawn below. end 'l'/'r': the bank runs out there, the
    face sinks into the slope."""
    H = 1 + 3 + FACE_H + 5
    im = Img(16, H)
    for x in range(16):
        k = x if end == 'l' else (15 - x) if end == 'r' else 99
        h = 3 + FACE_H if k >= 12 else max(0, int(round((3 + FACE_H) * (k + 1) / 13.0)))
        if h <= 0:
            continue
        y0 = 1 + (3 + FACE_H - h)
        if h >= 5:
            im.p(x, y0 - 1, C('grass', 3) if (x * 3) % 5 else C('grass', 2))          # the lip: lit blades over the cap
            im.p(x, y0, C('cream', 3)); im.p(x, y0 + 1, C('cream', 3)); im.p(x, y0 + 2, C('cream', 2 if x % 8 else 1))
            for y in range(3, h):
                im.p(x, y0 + y, tone('sand', _stone(x, y - 3), x, y))
            im.p(x, y0 + 3, C('sand', 0))                     # the cap's shade on the face
        else:
            for y in range(h):
                im.p(x, y0 + y, C('cream', max(0, 3 - y)))
        for j in range(5):                                    # the shade on the lawn below
            if j < 2 or (x + j) % 2 == 0:
                im.p(x, y0 + h + j, C('grass', 0))
        if k < 12 and (x % 3 == 0):                           # grass grows over the sinking end
            im.p(x, y0 + max(0, h - 1), C('grass', 2))
    return im


def _pier(im, x0, y0, y1, w=5):
    """A sandstone pier in the columns x0..x0+w-1, from row y0 (its cap) down to y1 (its foot on the lawn): a pale cap
    stone like the wall's, coursed face, the right side in shade. Closes a wall's end and stands where a wall steps a row."""
    for y in range(y0, y1 + 1):
        for i in range(w):
            x, k = x0 + i, y - y0
            if k < 4:                                         # the cap, 1 px proud of the wall's own
                c = C('white', 3) if k == 0 else C('sand', 0) if k == 3 else C('cream', 3 if i < w - 1 else 2)
            else:
                joint = (k - 4) % 5 == 4
                c = C('sand', 0) if i == w - 1 or y == y1 else C('sand', 1) if joint else C('cream', 2) if i == 0 else C('sand', 3 if (i + (k - 4) // 5) % 3 else 2)
            if i == 0 and k >= 4:
                c = C('sand', 1) if (k - 4) % 5 == 4 else C('cream', 3)
            im.p(x, y, c)


def ter_edge_pier(side, rise=0):
    """A cell of the terrace wall with a pier at its left or right end. rise 0: the wall's free end (it used to run out in a
    slanted cut). rise n: the wall steps n rows here - the pier stands that much taller and closes the end of the section
    behind it as well, so the two sections are one wall with a corner post, not two that miss each other."""
    base = ter_edge()
    up = 2 + rise * 16
    im = Img(16, base.h + up)
    im.paste(base, 0, up)
    _pier(im, 0 if side == 'l' else 11, 0, up + 1 + 3 + FACE_H - 1)
    return im


def ter_steps(side=None):
    """One cell of a flight of broad steps through the terrace wall, seen from above (flat; set side by side). It runs from
    the wall's cap down to the lawn: a landing slab on the line of the cap, five steps - light nosing, tread, a dark riser
    with its line of shadow -, taller towards the foot, a line of shadow on the paving below. side 'l'/'r': the flight's
    first/last cell, closed by a cheek of the wall's sandstone with a post at head and foot, which meets the wall beside it
    edge to edge (the old flight was a patch of pale courses with no join to the wall)."""
    im = Img(16, 27)
    rows, tread = [C('white', 3), C('cream', 3), C('sand', 1), C('sand', 0)], {}
    for i, n in enumerate((4, 4, 4, 5, 5)):
        for j in range(1, n - 2):
            tread[len(rows) + j] = i
        rows += [C('white', 3)] + [C('cream', 3)] * (n - 3) + [C('sand', 1), C('sand', 0)]
    for y in range(26):
        for x in range(16):
            c = rows[y]
            if y in tread and (x + tread[y] * 5) % 9 == 4:
                c = C('cream', 2)                              # joints between the slabs of a tread
            if side == 'l' and x == 4 and c in (C('white', 3), C('cream', 3)):
                c = C('cream', 2)                              # the cheek's shadow on the steps
            im.p(x, y, c)
    for x in range(16):                                       # the shadow of the last riser on the paving
        if x % 2 == 0:
            im.p(x, 26, C('sand', 0))
    if side:
        x0 = 0 if side == 'l' else 12
        for y in range(26):
            post = y < 5 or y > 20
            for i in range(4):
                if post:
                    k = y if y < 5 else y - 21
                    c = C('sand', 0) if (k == 4 or i == 3) else C('white', 3) if k == 0 else C('cream', 3 if i < 2 else 2)
                else:
                    c = C('sand', 0) if i == 3 else C('sand', 1) if (y - 5) % 5 == 4 else C('cream', 3) if i == 0 else C('cream', 2)
                im.p(x0 + i, y, c)
    return im


def ter_cheek():
    im = Img(4, 20)
    for y in range(20):
        for x in range(4):
            im.p(x, y, tone('sand', 2.4 - (1.0 if x == 3 else 0) + (0.6 if x == 0 else 0) - y * 0.03, x, y))
    return im


def ter_curb():
    """The wall where it runs up the screen: seen from above only its cap, a dark joint, a line of shade (flat)."""
    im = Img(5, 16)
    for y in range(16):
        im.p(0, y, C('cream', 3)); im.p(1, y, C('cream', 2 if y % 6 else 1)); im.p(2, y, C('sand', 1))
        if y % 2 == 0:
            im.p(3, y, C('grass', 0))
    return im


def sprites():
    out = [('duel_table_big', table(), (4, 2), False)]
    for i in range(1, PLAYED + 1):
        out.append(('duel_table_p%d' % i, table(i), (4, 2), False))
    for i in range(1, FANS + 1):
        out.append(('duel_fan_%d' % i, stander(i, back=i > 2), (1, 1), False))
    out += [('ter_edge', ter_edge(), (1, 1), False), ('ter_edge_l', ter_edge('l'), (1, 1), False), ('ter_edge_r', ter_edge('r'), (1, 1), False),
            ('ter_steps', ter_steps(), (0, 0), True), ('ter_curb', ter_curb(), (0, 0), True)]
    out += [('ter_steps_l', ter_steps('l'), (0, 0), True), ('ter_steps_r', ter_steps('r'), (0, 0), True)]
    out += [('ter_edge_%s%d' % (sd, r), ter_edge_pier(sd, r), (1, 1), False) for sd in 'lr' for r in (0, 1)]      # round 7: piers at the walls' ends and corners
    return out


if __name__ == '__main__':                                    # contact sheet:  python3 w9_duel.py out.png [scale]
    import sys
    from PIL import Image
    S = sprites()
    sc = int(sys.argv[2]) if len(sys.argv) > 2 else 4
    x, y, rh, W, pos = 4, 4, 0, 360, []
    for name, im, foot, flat in S:
        if x + im.w + 4 > W:
            x, y, rh = 4, y + rh + 6, 0
        pos.append((im, x, y)); x += im.w + 6; rh = max(rh, im.h)
    out = Image.new('RGBA', (W, y + rh + 4), (104, 168, 80, 255))
    for im, x, y in pos:
        out.alpha_composite(im.im, (x, y))
    out.resize((out.width * sc, out.height * sc), Image.NEAREST).save(sys.argv[1])
