# -*- coding: utf-8 -*-
"""Rule 2d of w10_walk.tidy: no two things on an outdoor map stand in each other (the rule and the pixels of verify_clip.py).

w10_walk.tidy runs unclip(mp) after `figures` and before `masses`. It is not a sprite source (objects.atlas skips it).

Every thing gets the room its picture needs: wherever verify_clip.py would name a pair, one of the two gives way -
  1. wild growth and stones (a bush in a bench, a rock at a parasol's foot, a log under a deck chair) go;
  2. a loose made thing (a planter, a crate, a lamp, a deck chair, a parasol, a bench without a named spot) moves to the
     nearest cell within three where it clips nothing, stands on open ground, keeps doors, steps, kept cells and the
     figures of the story clear and cuts no walk; a strewn thing (w10_walk.DROP) that finds no such cell goes;
  3. a tree goes if the thing it grows into cannot move (a duel table, a house).
What a place is known by (w10_walk.STAY), buildings, fences and walls, the rim of the map and what a state of the map
swaps never move; a pair of those is left and printed - verify_clip.py fails the build on it, the plan has to change.
A thing over a door or on the cell before it, and a small thing half under the corner of a house, give way the same way."""
import numpy as np
import verify_clip as vc
import w10_walk as w10

T = 16
LEFT = []                                                    # (map, kind, thing, thing): what unclip could not part, all maps of this run
NATURE = ('bush', 'fern', 'flowers_', 'tallgrass', 'junglegrass', 'mushrooms', 'tuft', 'reeds', 'lily', 'rock', 'basalt', 'shard', 'lava_rock', 'boulder', 'stump', 'log')
MOVES = ('parasol_', 'torch', 'bollard', 'p4_wagon')                                       # set by a layout, yet free to move a cell: a parasol stands where there is room for its foot


def unclip(mp, points=(), late=False):
    """late: after w10_walk.ghosts has filled thickets - only growth and stones give way"""
    SP = vc.atlas_sprites(mp.sheet, mp.SM)
    SM = mp.SM
    pts = set(tuple(c) for c in points)
    zones = w10._door_zones(mp)
    builds = [o for o in mp.objs if mp.is_build(o) and SM[o[0]][2] >= 48]
    key = lambda o: (o[2], o[1])
    rim = lambda o: min(o[1] // T, (o[2] - 1) // T, mp.w - 1 - o[1] // T, mp.h - 1 - (o[2] - 1) // T) <= 1
    n = dict(gone=0, moved=0, left=0)

    def kind(o):
        """0 never moves, 1 wild growth or stone, 2 loose made thing, 3 tree, 4 a strewn thing on the map's rim (goes, its cell stays closed)"""
        name = o[0]
        if tuple(o) in mp.fixed or SP(name) is None:
            return 0
        if name.startswith(NATURE):
            return 1
        if name.startswith(w10.TREES):
            return 3
        if mp.is_build(o) and not vc.NOBUILD.search(name):
            return 0
        if rim(o):
            return 4 if name.startswith(w10.DROP) or name.startswith('planter') else 0
        if late:
            return 0
        if name.startswith(MOVES):
            return 2
        if name.startswith(w10.STRUCT) or name.startswith(w10.STAY) or vc.WALLS.search(name):
            return 0
        if set(mp.foot(o)) & pts or (o[1] // T, (o[2] - 1) // T) in pts:   # a bench with a named spot stays where the story knows it
            return 0
        m = SM[name]
        if m[4] > 3 or m[5] > 2:
            return 0
        return 2

    def hits(o, skip=None):
        out = []
        for p in mp.objs:
            if p is o or p is skip or abs(p[2] - o[2]) > 360 or abs(p[1] - o[1]) > 360:
                continue
            R, F = (o, p) if key(o) <= key(p) else (p, o)
            if vc.clip(SP, R, F):
                out.append(p)
        return out

    def door(o):
        sp = SP(o[0])
        if sp is None or sp['build'] or sp['wallish'] or (sp['plant'] and sp['up']):
            return False
        return w10._in_zone(mp, o, zones)

    def gone(o):
        cs = mp.take(o)
        for x, y in cs:                                        # the outermost line stays closed: both sides of an edge open the same cells
            if mp.inb(x, y) and min(x, y, mp.w - 1 - x, mp.h - 1 - y) == 0:
                mp.block[y][x] = True
        n['gone'] += 1

    def move(o):
        name, x, y = o
        cs0 = mp.take(o)
        before = mp.parts()
        cands = sorted((abs(dx) + 1.5 * abs(dy) + (0.2 if dy < 0 else 0), dx, dy) for dx in range(-3, 4) for dy in range(-3, 4) if dx or dy)
        for _, dx, dy in cands:
            cand = (name, x + dx * T, y + dy * T)
            cs = mp.foot(cand) or [(cand[1] // T, (cand[2] - 1) // T)]
            if not all(mp.free(cx, cy) and (cx, cy) not in mp.keep and (cx, cy) not in pts and (cx, cy) not in mp.reserved and mp.deco[cy][cx] not in mp.stairs
                       and min(cx, cy, mp.w - 1 - cx, mp.h - 1 - cy) > 1 for cx, cy in cs):
                continue
            if w10._in_zone(mp, cand, zones) or w10._hidden_share(mp, cand, builds) > 0.05 or w10._hides(mp, cand):
                continue
            if hits(cand):
                continue
            if name in ('lamp', 'st_gaslamp') and any(p[0] == name and abs(p[1] - cand[1]) < 3 * T and abs(p[2] - cand[2]) < 40 for p in mp.objs):
                continue
            was = [c for c in cs if not mp.block[c[1]][c[0]]]
            n0 = len(mp.objs)
            mp.set(*cand)
            if mp.cuts(before):
                del mp.objs[n0:]
                for cx, cy in was:
                    mp.block[cy][cx] = False
                continue
            n['moved'] += 1
            return True
        if name.startswith(w10.DROP) or name.startswith(MOVES) or name.startswith(('planter', 'deckchair', 'towel_', 'c5_planters', 'c5_tubs', 'st_', 'p4_')) and not name.startswith(w10.STAY):
            n['gone'] += 1
            return True
        mp.set(name, x, y)                                     # no room: it stays where it was planned
        return False

    def giveway(a, b):
        ka, kb = kind(a), kind(b)
        for o, k in sorted(((a, ka), (b, kb)), key=lambda t: (t[1] == 0, t[1] != 1, t[1] != 2, SM[t[0][0]][2] * SM[t[0][0]][3])):
            if k == 1 or (k == 3 and (kb if o is a else ka) in (0, 2)):
                if k == 3 and (kb if o is a else ka) == 2 and move(b if o is a else a):   # the made thing moves out of the tree
                    return True
                gone(o)
                return True
            if k == 2 and move(o):
                return True
            if k == 4:
                gone(o)
                return True
        return False

    stuck = set()
    for _ in range(6):
        L = vc.order(lambda i: SM[i], lambda i: i, mp.h, sorted(mp.objs, key=lambda o: (o[0] == 'lamp_glow', o[2], o[1])))
        todo = []
        for i, j in vc.near(SP, L):
            if vc.clip(SP, L[i], L[j]):
                todo.append((L[i], L[j]))
        todo += [(o, None) for o in L if door(o)]
        did = 0
        for a, b in todo:
            if a not in mp.objs or (b is not None and b not in mp.objs) or (tuple(a), b and tuple(b)) in stuck:
                continue
            if b is None:
                k = kind(a)
                ok = k in (1, 3, 4) and (gone(a) or True) or (k == 2 and move(a))
            else:
                if not vc.clip(SP, a, b):                     # already parted by an earlier move
                    continue
                ok = giveway(a, b)
            if ok:
                did += 1
            else:
                stuck.add((tuple(a), b and tuple(b)))
        if not did:
            break
    for a, b in sorted(stuck, key=str):
        if b is None or (a in [tuple(o) for o in mp.objs] and b in [tuple(o) for o in mp.objs]):
            LEFT.append((mp.M.get('id'), a, b, [(tuple(o) in mp.fixed, rim(o), kind(o), bool(set(mp.foot(o)) & pts)) for o in (a, b) if o]))
            n['left'] += 1
    return n
