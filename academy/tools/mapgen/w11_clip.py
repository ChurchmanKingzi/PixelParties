# -*- coding: utf-8 -*-
"""Rule 2d of w10_walk.tidy: no two things on an outdoor map stand in each other (the rule and the pixels of verify_clip.py).

w10_walk.tidy runs unclip(mp) after `figures` and before `masses`. It is not a sprite source (objects.atlas skips it).

Every thing gets the room its picture needs: wherever verify_clip.py would name a pair, one of the two gives way -
  1. wild growth and stones (a bush in a bench, a rock at a parasol's foot, a log under a deck chair) go;
  2. a loose made thing (a planter, a crate, a lamp, a deck chair, a parasol, a bench without a named spot) moves to the
     nearest cell within three where it clips nothing, stands on open ground, keeps doors, steps, kept cells and the
     figures of the story clear and cuts no walk; a strewn thing (w10_walk.DROP) that finds no such cell goes;
  3. a tree goes if the thing it grows into cannot move (a duel table, a house), and whenever it stands before a made
     thing and hides it (a stall, a lamp, a fountain, a bench: verify_clip `hide`).
What a place is known by (w10_walk.STAY), buildings, fences and walls, the rim of the map and what a state of the map
swaps never move; a pair of those is left and printed - verify_clip.py fails the build on it, the plan has to change.
A thing over a door or on the cell before it, and a small thing half under the corner of a house, give way the same way."""
import numpy as np
import verify_clip as vc
import w10_walk as w10

T = 16
LEFT = []                                                    # (map, kind, thing, thing): what unclip could not part, all maps of this run
NATURE = ('bush', 'fern', 'flowers_', 'tallgrass', 'junglegrass', 'mushrooms', 'tuft', 'reeds', 'lily', 'rock', 'basalt', 'shard', 'lava_rock', 'boulder', 'stump', 'log')
MOVES = ('parasol_', 'torch', 'bollard', 'p4_wagon', 'rim_car', 'rim_van', 'rim_truck', 'rim_skip', 'rim_bin', 'rim_boat')   # (round 8: a parked car or a skip is no wall - it moves out of a doorway or from behind a roof)                                       # set by a layout, yet free to move a cell: a parasol stands where there is room for its foot


def ponds(mp, SP):
    """An inland pond keeps a cell of bank between itself and every house: its cells under the picture of a house or next to
    it turn into the ground around them (verify_clip `pond`). -> cells given back"""
    P = vc.ponds(mp.terr, mp.w, mp.h)
    if not P:
        return 0
    take = set()
    for o in mp.objs:
        sp = SP(o[0])
        if sp is not None and sp['build'] and sp['m'][2] >= 48:
            take |= vc.house_cells(sp, (o[0], o[1], o[2]), mp.w, mp.h) & P
    todo = set(take)
    while todo:                                              # from the bank inwards, so every cell finds ground beside it
        step = {}
        for x, y in todo:
            near = [mp.terr[y + dy][x + dx] for dx in (-1, 0, 1) for dy in (-1, 0, 1) if mp.inb(x + dx, y + dy) and mp.terr[y + dy][x + dx] >= 2]
            if near:
                step[(x, y)] = max(set(near), key=near.count)
        if not step:
            break
        for (x, y), t in step.items():
            mp.terr[y][x] = t
            mp.block[y][x] = False
        todo -= set(step)
    mp.objs[:] = [o for o in mp.objs if not (o[0].startswith(('lily', 'reeds', 'p4_lily', 'duck')) and (o[1] // T, (o[2] - 1) // T) in take)]
    return len(take)


def unclip(mp, points=(), late=False):
    """late: after w10_walk.ghosts has filled thickets - only growth and stones give way"""
    SP = vc.atlas_sprites(mp.sheet, mp.SM)
    SM = mp.SM
    pts = set(tuple(c) for c in points)
    zones = w10._door_zones(mp)
    PZ, PB = vc.porch([(d[2], d[3], d[4], d[5]) for d in mp.M.get('doors') or ()])   # the cells before every door and beside them (verify_clip `porch`)
    builds = [o for o in mp.objs if mp.is_build(o) and SM[o[0]][2] >= 48]
    key = lambda o: (o[2], o[1])
    rim = lambda o: min(o[1] // T, (o[2] - 1) // T, mp.w - 1 - o[1] // T, mp.h - 1 - (o[2] - 1) // T) <= 1
    n = dict(gone=0, moved=0, left=0)
    nostair = set()                                            # cells at the head and foot of steps: move() stands nothing there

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
            return 4 if name.startswith(w10.DROP) or name.startswith(('planter', 'lamp')) else 0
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
        return w10._in_zone(mp, o, zones) or bool(vc.at_porch(sp, o, PZ, PB))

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
            if not all(mp.free(cx, cy) and (cx, cy) not in mp.keep and (cx, cy) not in pts and (cx, cy) not in mp.reserved and mp.deco[cy][cx] not in mp.stairs and (cx, cy) not in nostair
                       and min(cx, cy, mp.w - 1 - cx, mp.h - 1 - cy) > 1 for cx, cy in cs):
                continue
            if w10._in_zone(mp, cand, zones) or vc.at_porch(SP(name), cand, PZ, PB) or w10._hidden_share(mp, cand, builds) > 0.05 or w10._hides(mp, cand):
                continue
            if hits(cand) or (nostair and vc.on_stairs(SP(name), cand, *vc.stair_cells(mp.deco, mp.stairs, [o_ for o_ in mp.objs if o_[0].startswith('ter_steps')], SM))):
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
        n['gone'] += 1                                         # no room within three cells: a loose thing (kind 2: no landmark, no named
        return True                                            # spot) goes rather than stand in its neighbour - fewer things, standing clear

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

    if not late:
        n['pond'] = ponds(mp, SP)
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
                c = vc.clip(SP, a, b)
                if not c:                                     # already parted by an earlier move
                    continue
                if c[0] == 'hide' and (kind(b) in (1, 3) or kind(a) in (1, 3)):   # the tree before a stall, over or behind a lamp: it goes
                    gone(b if kind(b) in (1, 3) else a)
                    ok = True
                elif c[0] == 'cross' and kind(b) == 2:        # the lamp across a parasol: it moves
                    ok = move(b) or giveway(a, b)
                else:
                    ok = giveway(a, b)
            if ok:
                did += 1
            else:
                stuck.add((tuple(a), b and tuple(b)))
        if not did:
            break
    # steps stay clear (verify_clip `stairs`): nothing stands on a flight, at its head or at its foot, no crown hangs over it
    for _ in range(6):
        ids = mp.stairs
        Sc, Zc = vc.stair_cells(mp.deco, ids, [o for o in mp.objs if o[0].startswith('ter_steps')], SM)
        Zc |= vc.passage(mp.objs)                              # ... and nothing in the arch of a gate
        did = False
        for o in list(mp.objs):
            if o not in mp.objs or not vc.on_stairs(SP(o[0]), o, Sc, Zc):
                continue
            k = kind(o)
            if tuple(o) in mp.fixed or (mp.is_build(o) and not vc.NOBUILD.search(o[0])) or vc.WALLS.search(o[0]) or o[0].startswith(('duel_', 'lamp_glow', 'ter_', 'rim_')) or o[0] == 'gate':
                continue
            nostair.clear(); nostair.update(Zc)
            if k in (1, 3, 4) or o[0].startswith(w10.SMALL):
                gone(o)
                did = True
            elif not ((set(mp.foot(o)) | {(o[1] // T, (o[2] - 1) // T)}) & pts):   # a sign, a lamp, a bench: beside the flight
                n0 = n['gone']
                move(o)
                did = True
        nostair.clear()
        if not did:
            break
    # the row of small things along the map's rim never stands on a road or path
    road = set(i for i, t_ in enumerate(mp.terrains) if t_ in ('dirt', 'cobble', 'plaza', 'gravel', 'plank')) if getattr(mp, 'terrains', None) else set()
    for o in list(mp.objs):
        c = (o[1] // T, (o[2] - 1) // T)
        if road and o[0].startswith(w10.SMALL) and rim(o) and mp.inb(*c) and mp.terr[c[1]][c[0]] in road and tuple(o) not in mp.fixed:
            gone(o)
    # the face of every house shows (verify_clip `front`, `door`): of the growth that stands before it, the piece that hides most goes
    doors = [(d[6], d[7]) if len(d) > 7 and d[6] is not None else (d[2] * T + 8 + d[4] * 8, d[3] * T + 8 + d[5] * 8) for d in mp.M.get('doors') or ()]
    for _ in range(40):
        L = vc.order(lambda i: SM[i], lambda i: i, mp.h, sorted(mp.objs, key=lambda o: (o[0] == 'lamp_glow', o[2], o[1])))
        det = []
        bad = vc.facades(SP, {o[0]: o[0] for o in L}, mp.M.get('id'), {}, L, doors, det)
        did = False
        for B, each in det:
            for F, px in sorted(each, key=lambda t: -t[1]):
                if px and F in mp.objs and kind(F) in (1, 2, 3, 4):   # growth goes; a loose thing (a strewn bench) moves or goes
                    move(F) if kind(F) == 2 else gone(F)
                    did = True
                    break
        if not did:
            for b_ in bad:
                LEFT.append((mp.M.get('id'), b_[1], b_[2], b_[3], b_[4]))
                n['left'] += 1
            break
    # no single piece of hedge or fence is left standing (verify_clip `stub`): thinning a run for a door, a path or a figure's
    # cell leaves ends behind - a cube of hedge alone on a lawn reads as a fault
    if not late:
        for _ in range(4):
            L = [o for o in mp.objs if SP(o[0]) is not None]
            bad = vc.stubs(SP, {o[0]: o[0] for o in L}, mp.M.get('id'), {'w': mp.w, 'h': mp.h}, L)
            did = False
            for b_ in bad:
                o = next((o for o in mp.objs if o[0] == b_[3] and (o[1], o[2]) == b_[7]), None)
                if o is not None and tuple(o) not in mp.fixed:
                    gone(o)
                    did = True
            if not did:
                break
    # nothing stands or lies on a beach towel (verify_clip `towel`, round 8): the towel is laid a cell or two aside on the same
    # ground, clear of every thing and of the other towels - or it is taken in
    for t in [o for o in mp.objs if vc.TOWEL.search(o[0])]:
        if tuple(t) in mp.fixed:
            continue
        near = lambda c: [o for o in mp.objs if o is not t and abs(o[1] - c[1]) < 80 and abs(o[2] - c[2]) < 120]
        dirty = lambda c: any(vc.on_towel(SP, c, o) for o in near(c) if SP(o[0]) is not None) or any(
            vc.TOWEL.search(o[0]) and abs(o[1] - c[1]) < 20 and abs(o[2] - c[2]) < 32 for o in near(c))
        if not any(vc.on_towel(SP, t, o) for o in near(t) if SP(o[0]) is not None):
            continue
        tx, ty = t[1] // T, (t[2] - 1) // T
        g0 = mp.terr[ty][tx] if mp.inb(tx, ty) else None
        mp.objs[:] = [p for p in mp.objs if p is not t]
        for _, dx, dy in sorted((abs(dx) + abs(dy), dx, dy) for dx in range(-2, 3) for dy in range(-2, 3) if dx or dy):
            x, y = tx + dx, ty + dy
            if not mp.inb(x, y) or not mp.inb(x, y - 1) or mp.terr[y][x] != g0 or mp.terr[y - 1][x] != g0 or mp.block[y][x] or mp.block[y - 1][x] or mp.deco[y][x] or mp.deco[y - 1][x]:
                continue
            if (x, y) in mp.keep or (x, y - 1) in mp.keep or min(x, y, mp.w - 1 - x, mp.h - 1 - y) <= 1:
                continue
            cand = (t[0], t[1] + dx * T, t[2] + dy * T)
            if dirty(cand):
                continue
            mp.objs.append(cand)
            n['moved'] += 1
            break
        else:
            n['gone'] += 1
    for a, b in sorted(stuck, key=str):
        if b is None or (a in [tuple(o) for o in mp.objs] and b in [tuple(o) for o in mp.objs]):
            LEFT.append((mp.M.get('id'), a, b, [(tuple(o) in mp.fixed, rim(o), kind(o), bool(set(mp.foot(o)) & pts)) for o in (a, b) if o]))
            n['left'] += 1
    return n
