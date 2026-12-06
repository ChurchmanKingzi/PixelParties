# -*- coding: utf-8 -*-
"""The ferry's deckhouse as a solid model: white cabin with a row of windows, the wheelhouse on top with its iron
stair on the fore side, the funnel behind. The bow of the ship points down the screen, so the fore face (door to the
lounge, stair to the wheelhouse) is the one the player sees."""
from pal import RAMP
import m3


def register(reg):
    M = m3.Model()

    def wall(u, v):
        u, v = int(u), int(v)
        if v < 2:
            return ('white', 3.0)
        if v > 22:
            return ('tile', 1.2)                           # rust-red waterline band
        if 6 <= v < 15 and u % 16 in (4, 5, 6, 7, 8, 9, 10):
            return ('glass', 1.2 + (1.2 if u % 16 < 7 and v < 10 else 0))
        if u % 16 in (3, 11) and 5 <= v < 16 or v in (5, 15) and 3 <= u % 16 <= 11:
            return ('slate', 1.0)
        return ('white', 2.4 - (0.5 if v % 6 == 0 else 0))

    def front(u, v):
        u, v = int(u), int(v)
        if 54 <= u < 72 and v >= 3:                        # the doorway down to the lounge
            if u in (54, 71) or v == 3:
                return ('slate', 0.6)
            return ('dark', 0.4 if v > 8 else 1.2)
        return wall(u, v)
    deck = lambda u, v: ('cobble', 2.6 - (0.6 if int(v) % 8 == 0 or int(u) % 16 == 0 else 0))
    M.box(0, 0, 0, 126, 124, 26, tex=wall, front=front, top=deck)
    # wheelhouse
    def wh(u, v):
        u, v = int(u), int(v)
        if 4 <= v < 12 and u % 12 >= 2 and u % 12 < 10:
            return ('glass', 2.0 if u % 12 < 5 else 1.2)
        return ('white', 2.6 if v < 2 else 2.2)
    M.box(30, 70, 26, 66, 40, 18, tex=wh, top=lambda u, v: ('slate', 1.8))
    # funnel and a vent
    M.cyl(63, 34, 26, 13, 34, tex=lambda u, v: ('tile', 2.0) if int(v) > 8 else ('dark', 1.2), top=lambda u, v: ('dark', 0.3))
    M.box(20, 20, 26, 10, 10, 8, tex=lambda u, v: ('white', 2.0), top=lambda u, v: ('slate', 1.0))
    # iron stair from the fore deck up to the wheelhouse wing (left of the doorway)
    for i in range(8):
        M.box(14, 124 + (7 - i) * 2 - 14, 0, 22, 2 + i * 0, 3 + i * 3, tex=lambda u, v: ('slate', 1.6), top=lambda u, v: ('slate', 2.6))
    M.box(8, 106, 26, 30, 4, 8, tex=lambda u, v: ('slate', 1.4) if int(u) % 4 else ('slate', 2.4))      # wing rail
    M.foot = (0, 0, 126, 124)
    im, foot = M.render(0)
    reg('ferry_cabin', im, (8, 8), door=True)
