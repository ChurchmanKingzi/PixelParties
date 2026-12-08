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
  ter_steps             a flight of four broad steps through that wall (flat, one cell; set side by side)
  ter_curb              the same wall where it turns and runs up the screen (flat: only its cap shows)

The people are nobody in particular: hair, skin and jacket are drawn from small tables. All sizes follow the walking
figure (17 x 31)."""
from pal import Img, RAMP, tone

PLAYED = 6
FANS = 4
NAMES = {'duel_table_big', 'ter_edge', 'ter_edge_l', 'ter_edge_r', 'ter_steps', 'ter_curb'} | set('duel_table_p%d' % i for i in range(1, PLAYED + 1)) \
    | set('duel_fan_%d' % i for i in range(1, FANS + 1))


def C(r, i):
    return RAMP[r][max(0, min(len(RAMP[r]) - 1, int(i)))]


def hsh(a, b=0, c=0):
    n = (a * 73856093) ^ (b * 19349663) ^ (c * 83492791)
    n = (n ^ (n >> 13)) * 1274126177 & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffff) / 65536.0


# ───────────────────────── people ─────────────────────────
SKIN = (('skin', 3, 2, 1), ('skin', 2, 1, 0), ('thatch', 2, 1, 0), ('wood', 2, 1, 0), ('wood', 1, 0, 0))      # ramp, light, mid, shade
HAIR = (('dark', 2, 1), ('wood', 1, 0), ('thatch', 3, 2), ('tile', 2, 1), ('wood', 2, 1), ('slate', 1, 0), ('white', 2, 1), ('pink', 2, 1))
COAT = ('blue', 'red', 'teal', 'purple', 'white', 'slate', 'grass', 'cream')
# the people of the six games (left player, right player) and the four onlookers: (skin, hair, hair cut, coat, legs)
CAST = [((0, 0, 0, 0, 'slate'), (3, 2, 1, 1, 'dark')), ((1, 3, 2, 2, 'dark'), (0, 4, 0, 4, 'slate')), ((4, 5, 1, 3, 'cream'), (1, 1, 2, 0, 'slate')),
        ((2, 6, 0, 5, 'dark'), (0, 7, 1, 2, 'slate')), ((0, 1, 2, 1, 'slate'), (4, 0, 0, 6, 'cream')), ((3, 4, 1, 7, 'dark'), (2, 0, 2, 3, 'slate'))]
FAN_CAST = [(0, 3, 1, 2, 'slate', False), (3, 0, 0, 4, 'dark', False), (1, 2, 2, 0, 'slate', True), (4, 5, 0, 1, 'cream', True)]


def sitter(who, hold=True):
    """A student on a stool seen from the side, facing right: 16 x 32, the seat under the thighs at y 20..23."""
    sk, hr, cut, coat, legs = who
    S, H, K = SKIN[sk], HAIR[hr], COAT[coat]
    im = Img(18, 32)
    for y in range(0, 10):                                    # the head: a round skull, the face to the right
        for x in range(3, 13):
            if (y == 0 and (x < 5 or x > 10)) or (y == 9 and (x < 5 or x > 11)) or (x == 3 and y in (0, 1, 8, 9)):
                continue
            hair = y <= 2 or x <= 5 or (y == 3 and x <= 9) or (y == 4 and x <= 6)
            if hair:
                im.p(x, y, C(H[0], H[1] if (y <= 1 or x >= 5) and y < 6 else H[2]))
            else:
                im.p(x, y, C(S[0], S[1] if y < 8 and x > 7 else S[2]))
    im.p(10, 5, C('dark', 0)); im.p(10, 6, C('dark', 0))      # the eye
    im.p(13, 6, C(S[0], S[2]))                                # the nose
    im.p(11, 8, C(S[0], S[3]))                                # the mouth
    if cut == 1:                                              # long hair down the back
        for y in range(8, 15):
            for x in range(2, 5 if y < 12 else 4):
                im.p(x, y, C(H[0], H[2] if x == 2 else H[1]))
    elif cut == 2:                                            # a pony tail
        for y in range(3, 9):
            im.p(1, y, C(H[0], H[1])); im.p(2, y, C(H[0], H[2]))
        im.p(1, 9, C(H[0], H[2]))
    for x in (7, 8):                                          # the neck
        im.p(x, 10, C(S[0], S[2]))
    for y in range(11, 21):                                   # the trunk, a little bent to the table
        for x in range(4, 11):
            if (y == 11 and x in (4, 10)):
                continue
            v = 2.6 - (10 - x) * 0.0 - (1.2 if x <= 5 else 0) - (0.5 if y >= 18 else 0)
            im.p(x, y, tone(K, v, x, y))
    for y in range(11, 14):                                   # the collar
        im.p(9, y, C('white', 3))
    for x in range(7, 14):                                    # the arm reaching forward
        for y in range(14, 17):
            if x >= 9 or y >= 15:
                im.p(x, y, tone(K, 1.6 if y == 16 else 2.9, x, y))
    for y in (14, 15):                                        # the hand
        im.p(14, y, C(S[0], S[1])); im.p(15, y, C(S[0], S[2]))
    if hold:                                                  # a fan of cards
        for i, x in enumerate((14, 15, 16)):
            for y in range(10 - (i == 1), 14):
                im.p(x, y, C('white', 3 if i != 2 else 2))
        im.p(14, 11, C('red', 2)); im.p(15, 10, C('blue', 2)); im.p(16, 11, C('purple', 2))
    for y in range(20, 24):                                   # the thighs
        for x in range(5, 14):
            im.p(x, y, tone(legs, 2.3 - (1.0 if y == 23 else 0) - (0.6 if x < 7 else 0), x, y))
    for y in range(24, 31):                                   # the shins
        for x in range(11, 14):
            im.p(x, y, tone(legs, 2.1 - (0.9 if x == 11 else 0), x, y))
    for x in range(11, 16):                                   # the shoe
        im.p(x, 31, C('dark', 1)); im.p(x, 30, C('dark', 2) if x >= 13 else C(legs, 1))
    return im


def stander(who):
    """A student standing, seen from the front or from behind: 15 x 31."""
    sk, hr, cut, coat, legs, back = who
    S, H, K = SKIN[sk], HAIR[hr], COAT[coat]
    im = Img(15, 31)
    for y in range(0, 11):                                    # the head
        for x in range(2, 13):
            if (y in (0, 10) and (x < 4 or x > 10)) or (y in (1, 9) and (x < 3 or x > 11)):
                continue
            hair = back or y <= 3 or (x in (2, 12) and y <= 6) or (y == 4 and (x <= 3 or x >= 11))
            if hair:
                im.p(x, y, C(H[0], H[1] if y <= 2 or (back and 4 <= x <= 9 and y < 8) else H[2]))
            else:
                im.p(x, y, C(S[0], S[1] if y < 9 else S[2]))
    if not back:
        im.p(5, 6, C('dark', 0)); im.p(9, 6, C('dark', 0)); im.p(5, 5, C('dark', 0)); im.p(9, 5, C('dark', 0))
        im.p(7, 8, C(S[0], S[3]))
    if cut == 1:                                              # long hair
        for y in range(9, 15):
            for x in ((2, 3, 11, 12) if not back else range(3, 12)):
                im.p(x, y, C(H[0], H[2] if (x + y) % 3 == 0 else H[1]))
    elif cut == 2 and back:                                   # a pony tail
        for y in range(7, 14):
            im.p(7, y, C(H[0], H[1])); im.p(8, y, C(H[0], H[2]))
    for x in (6, 7, 8):
        if im.get(x, 11) is None or not im.get(x, 11)[3]:
            im.p(x, 11, C(S[0], S[2]))
    for y in range(12, 21):                                   # the trunk and the arms
        for x in range(1, 14):
            if y == 12 and x in (1, 13):
                continue
            if cut == 1 and y < 15 and im.get(x, y) is not None and im.get(x, y)[3]:
                continue
            arm = x <= 2 or x >= 12
            v = (1.7 if arm else 2.7) - (0.5 if x >= 9 and not arm else 0) - (0.5 if y >= 19 else 0)
            if x in (3, 11):
                v = 1.0                                       # the line between arm and body
            im.p(x, y, tone(K, v, x, y))
    if not back:                                              # shirt and tie
        for y in range(12, 16):
            im.p(7, y, C('white', 3))
        im.p(7, 14, C('red', 2)); im.p(7, 15, C('red', 1))
    for x in (1, 2, 12, 13):                                  # the hands
        im.p(x, 21, C(S[0], S[2]))
    for y in range(21, 29):                                   # the legs
        for x in (4, 5, 6, 8, 9, 10):
            im.p(x, y, tone(legs, 2.2 - (0.9 if x in (6, 10) else 0) - (0.5 if y == 21 else 0), x, y))
    for x in (3, 4, 5, 6, 8, 9, 10, 11):                      # the shoes
        im.p(x, 29, C('dark', 2)); im.p(x, 30, C('dark', 1))
    im.outline()
    return im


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


def table(game=None):
    """The table. game: None, or the number of a game in play (people, cards and holograms then)."""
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
        a, b = CAST[(game - 1) % len(CAST)]
        L = sitter(a, hold=h(1, 9) < 0.8)
        Rr = sitter(b, hold=h(2, 9) < 0.8)
        L.outline(); Rr.outline()
        im.paste(L, 0, 19)
        fl = Img(Rr.w, Rr.h)
        for y in range(Rr.h):
            for x in range(Rr.w):
                c = Rr.get(x, y)
                if c is not None and c[3]:
                    fl.p(Rr.w - 1 - x, y, c)
        im.paste(fl, TW - Rr.w, 19)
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


def ter_steps():
    """One cell of a flight of four broad steps through the wall, seen from above (flat)."""
    im = Img(16, 18)
    for y in range(18):
        r = y % 4
        for x in range(16):
            v = (3.0 if r == 0 else 2.7 if r == 1 else 2.2 if r == 2 else 0.6) - (y // 4) * 0.08
            if (x + (y // 4) * 5) % 9 == 0 and r in (1, 2):
                v -= 0.5
            im.p(x, y, tone('cream', v, x, y))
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
        out.append(('duel_fan_%d' % i, stander(FAN_CAST[i - 1]), (1, 1), False))
    out += [('ter_edge', ter_edge(), (1, 1), False), ('ter_edge_l', ter_edge('l'), (1, 1), False), ('ter_edge_r', ter_edge('r'), (1, 1), False),
            ('ter_steps', ter_steps(), (0, 0), True), ('ter_curb', ter_curb(), (0, 0), True)]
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
